export interface PushRequest {
  /** Chosen by the app, so a repeated request cannot prompt the customer twice. */
  id: string;
  live: boolean;
  method: "till" | "paybill";
  /** The store or head office number for a till, the paybill itself for a paybill. */
  shortCode: string;
  /** The till or paybill that receives the money. */
  number: string;
  account: string;
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
  phone: string;
  amount: number;
}

export type Result =
  | { status: "waiting" }
  | { status: "paid"; receipt: string }
  | { status: "failed"; reason: string };

export const isId = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id);

const isText = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() !== "" && value.length <= max;
const isShortCode = (value: unknown) => typeof value === "string" && /^\d{5,7}$/.test(value);

export function isPushRequest(r: PushRequest): r is PushRequest {
  return (
    isId(r?.id) &&
    typeof r.live === "boolean" &&
    ["till", "paybill"].includes(r.method) &&
    isShortCode(r.shortCode) &&
    isShortCode(r.number) &&
    (r.method === "till" || isText(r.account, 12)) &&
    isText(r.consumerKey, 200) &&
    isText(r.consumerSecret, 200) &&
    isText(r.passkey, 200) &&
    /^\+254[17]\d{8}$/.test(r.phone) &&
    Number.isInteger(r.amount) &&
    r.amount >= 1 &&
    r.amount <= 250_000
  );
}

export function buildPush(r: PushRequest, callbackUrl: string, now: Date) {
  // yyyymmddhhmmss in kenyan time, which is utc+3 all year
  const timestamp = new Date(now.getTime() + 3 * 3_600_000)
    .toISOString()
    .replace(/\D/g, "")
    .slice(0, 14);
  const phone = r.phone.slice(1);
  return {
    BusinessShortCode: r.shortCode,
    Password: btoa(r.shortCode + r.passkey + timestamp),
    Timestamp: timestamp,
    TransactionType: r.method === "till" ? "CustomerBuyGoodsOnline" : "CustomerPayBillOnline",
    Amount: r.amount,
    PartyA: phone,
    PartyB: r.number,
    PhoneNumber: phone,
    CallBackURL: callbackUrl,
    AccountReference: r.method === "till" ? "Food POS" : r.account,
    TransactionDesc: "Food order",
  };
}

const reasons: Record<number, string> = {
  1: "The customer does not have enough money in M-Pesa.",
  17: "M-Pesa blocks the same amount to the same customer within 2 minutes. Wait, then try again.",
  1019: "The prompt expired before the customer answered.",
  1032: "The customer cancelled the prompt.",
  1037: "The customer's phone could not be reached.",
  2001: "The customer entered a wrong M-Pesa PIN.",
};

interface Callback {
  Body?: {
    stkCallback?: {
      ResultCode?: number | string;
      ResultDesc?: string;
      CallbackMetadata?: { Item?: { Name: string; Value?: unknown }[] };
    };
  };
}

/** Returns undefined when the body is not a payment result. */
export function readCallback(body: Callback | null): Result | undefined {
  const callback = body?.Body?.stkCallback;
  if (callback?.ResultCode === undefined) return;
  const code = Number(callback.ResultCode);
  if (code !== 0)
    return {
      status: "failed",
      reason: reasons[code] ?? callback.ResultDesc ?? "M-Pesa refused the payment.",
    };
  const receipt = callback.CallbackMetadata?.Item?.find(
    (item) => item.Name === "MpesaReceiptNumber",
  )?.Value;
  if (typeof receipt === "string") return { status: "paid", receipt };
}
