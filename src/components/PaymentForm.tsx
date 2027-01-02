import { useState } from "react";
import { CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { checkMpesaCode, toMpesaCode } from "../lib/payment";
import type { Transaction } from "../App";

interface PaymentFormProps {
  /** The sale being paid, without its payment yet. */
  sale: Transaction;
  sales: Transaction[];
  saveSale: (sale: Transaction) => Promise<void>;
  /** The status to record when the customer does not pay now. */
  unpaid: "Pending" | "Failed";
  onSaved: (sale: Transaction) => void;
}

export function PaymentForm({ sale, sales, saveSale, unpaid, onSaved }: PaymentFormProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const record = async (changes: Pick<Transaction, "status" | "mpesaCode">) => {
    const updated = { ...sale, ...changes };
    setSaving(true);
    try {
      await saveSale(updated);
      onSaved(updated);
    } catch {
      setError("Could not save this sale. Write it down, then free some space on this device.");
    }
    setSaving(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mpesaCode = toMpesaCode(code);
    const problem = checkMpesaCode(mpesaCode, sale.id, sales);
    setError(problem ?? "");
    if (!problem) record({ status: "Paid", mpesaCode });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className="space-y-2">
        <Label htmlFor="mpesa-code">M-Pesa code</Label>
        <Input
          id="mpesa-code"
          className="uppercase"
          autoComplete="off"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <p className="text-sm text-gray-500">
          Copy it from your own M-Pesa message, and check the amount there. The app cannot see
          your M-Pesa account.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button type="submit" disabled={saving} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
          <CheckCircle className="w-4 h-4 mr-2" />
          Confirm payment
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          className="flex-1 border-gray-300"
          onClick={() => record({ status: unpaid })}
        >
          {unpaid === "Failed" ? "Mark as not paid" : "Save as pending"}
        </Button>
      </div>
    </form>
  );
}
