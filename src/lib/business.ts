export interface Business {
  name: string;
  method: "till" | "paybill";
  /** The till number, or the paybill short code. */
  number: string;
  /** Paybill only. */
  account: string;
  vatPercent: number;
}

/** Returns what is wrong, or undefined when the details are usable. */
export function checkBusiness(b: Business) {
  if (!b.name.trim()) return "Enter your business name.";
  if (!/^\d{5,7}$/.test(b.number))
    return b.method === "till"
      ? "Enter your till number (5 to 7 digits)."
      : "Enter your paybill short code (5 to 7 digits).";
  if (b.method === "paybill" && !b.account.trim())
    return "Enter the account number customers should use.";
  if (!(b.vatPercent >= 0 && b.vatPercent <= 100)) return "VAT must be between 0 and 100.";
}
