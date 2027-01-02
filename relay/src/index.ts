import { DurableObject } from "cloudflare:workers";
import { buildPush, isId, isPushRequest, type PushRequest, readCallback, type Result } from "./daraja.ts";

const DAY = 24 * 3_600_000;

/** Holds the result of one prompt until the app collects it, for at most a day. */
export class Payment extends DurableObject<Env> {
  /** Returns false when this prompt was already sent. */
  async begin() {
    if (await this.ctx.storage.get("result")) return false;
    this.ctx.storage.put<Result>("result", { status: "waiting" });
    await this.ctx.storage.setAlarm(Date.now() + DAY);
    return true;
  }

  /** Keeps the first result only, and ignores callbacks for prompts never sent. */
  async finish(result: Result) {
    const current = await this.ctx.storage.get<Result>("result");
    if (current?.status === "waiting") await this.ctx.storage.put<Result>("result", result);
  }

  result() {
    return this.ctx.storage.get<Result>("result");
  }

  alarm() {
    return this.ctx.storage.deleteAll();
  }
}

/** Returns why daraja refused the prompt, or undefined when it was sent or its fate is unknown. */
async function sendPush(r: PushRequest, callbackUrl: string, daraja: string) {
  let token: string | undefined;
  try {
    const response = await fetch(`${daraja}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: `Basic ${btoa(`${r.consumerKey}:${r.consumerSecret}`)}` },
      signal: AbortSignal.timeout(15_000),
    });
    if (response.status >= 500) throw new Error("Daraja is down");
    if (response.ok) token = (await response.json<{ access_token?: string }>()).access_token;
  } catch {
    return "M-Pesa is not answering. Try again in a moment.";
  }
  if (!token) return "M-Pesa did not accept the consumer key and secret. Check them in Settings.";

  try {
    const response = await fetch(`${daraja}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(buildPush(r, callbackUrl, new Date())),
      signal: AbortSignal.timeout(20_000),
    });
    const answer = await response.json<{ ResponseCode?: string; errorMessage?: string }>();
    if (answer.ResponseCode === "0") return;
    if (answer.errorMessage || answer.ResponseCode)
      return `M-Pesa refused the request: ${answer.errorMessage ?? answer.ResponseCode}`;
  } catch {
    // the customer may still get the prompt, so the app keeps waiting for the callback
  }
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    const [, route, id] = url.pathname.split("/");

    if (route === "callback" && request.method === "POST" && isId(id)) {
      const result = readCallback(await request.json<never>().catch(() => null));
      if (result) await env.PAYMENTS.getByName(id).finish(result);
      return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const headers = {
      "Access-Control-Allow-Origin": env.APP_ORIGIN,
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
    };
    const reply = (body: object, status = 200) => Response.json(body, { status, headers });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.headers.get("Origin") !== env.APP_ORIGIN)
      return reply({ error: "This relay only serves its own app." }, 403);

    if (route === "result" && request.method === "GET" && isId(id)) {
      const result = await env.PAYMENTS.getByName(id).result();
      return result ? reply(result) : reply({ error: "Unknown prompt." }, 404);
    }

    if (route === "push" && request.method === "POST") {
      const { success } = await env.PUSH_LIMIT.limit({
        key: request.headers.get("CF-Connecting-IP") ?? "unknown",
      });
      if (!success) return reply({ error: "Too many requests. Wait a minute." }, 429);

      const push = await request.json<PushRequest>().catch(() => null as never);
      if (!isPushRequest(push)) return reply({ error: "Some payment details are wrong. The most for one prompt is KSH 250,000, and a paybill account can have up to 12 characters." }, 400);

      const payment = env.PAYMENTS.getByName(push.id);
      if (await payment.begin()) {
        const daraja = push.live ? env.DARAJA_LIVE : env.DARAJA_SANDBOX;
        const reason = await sendPush(push, `${url.origin}/callback/${push.id}`, daraja);
        if (reason) await payment.finish({ status: "failed", reason });
      }
      return reply({}, 202);
    }

    return reply({ error: "Not found." }, 404);
  },
} satisfies ExportedHandler<Env>;
