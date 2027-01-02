import type { Transaction } from "../App";
import type { Business } from "./business";

/** Daraja keys for prompts. They stay on this device and are left out of backups. */
export interface PromptKeys {
  live: boolean;
  shortCode: string;
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
}

type Answer =
  | { status: "waiting" | "unknown" }
  | { status: "paid"; receipt: string }
  | { status: "failed"; reason: string };

/** Set by whoever publishes the app. Without it the app only records payments by hand. */
export const relayUrl: string | undefined = import.meta.env?.VITE_RELAY_URL?.replace(
  /\/+$/,
  "",
);

export function checkPromptKeys(keys: PromptKeys) {
  if (!/^\d{5,7}$/.test(keys.shortCode)) return "Enter the short code from Daraja (5 to 7 digits).";
  // plain characters only, because a copied key can carry an invisible one that breaks the prompt
  if (![keys.consumerKey, keys.consumerSecret, keys.passkey].every((key) => /^[!-~]+$/.test(key)))
    return "Enter the consumer key, consumer secret and passkey, without spaces or hidden characters.";
}

/** Returns why the relay refused, or undefined when the prompt was passed on. */
export async function sendPrompt(sale: Transaction, business: Business, keys: PromptKeys) {
  const response = await fetch(`${relayUrl}/push`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...keys,
      id: sale.promptId,
      method: business.method,
      number: business.number,
      account: business.account,
      phone: sale.phoneNumber,
      amount: sale.total,
    }),
    signal: AbortSignal.timeout(45_000),
  });
  if (!response.ok) return ((await response.json()) as { error: string }).error;
}

export async function askRelay(promptId: string): Promise<Answer> {
  const response = await fetch(`${relayUrl}/result/${promptId}`, {
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 404) return { status: "unknown" };
  if (!response.ok) throw new Error(`The relay answered ${response.status}`);
  return response.json();
}

/** What the sale becomes once the relay has answered. A failed sale may be prompted again. */
export function settle(sale: Transaction, answer: Answer): Transaction {
  if (answer.status === "paid") return { ...sale, status: "Paid", mpesaCode: answer.receipt };
  if (answer.status === "waiting") return sale;
  return { ...sale, promptId: undefined };
}
