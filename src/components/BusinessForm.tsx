import { useState } from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { type Business, checkBusiness } from "../lib/business";
import { isPin } from "../lib/pin";

interface BusinessFormProps {
  initial?: Business;
  hasPin: boolean;
  onSave: (business: Business, pin?: string) => Promise<void>;
}

const empty: Business = { name: "", method: "till", number: "", account: "", vatPercent: 0 };

export function BusinessForm({ initial = empty, hasPin, onSave }: BusinessFormProps) {
  const [business, setBusiness] = useState(initial);
  const [pin, setPin] = useState("");
  const [repeatedPin, setRepeatedPin] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const change = (changes: Partial<Business>) => setBusiness({ ...business, ...changes });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(false);
    const problem =
      checkBusiness(business) ??
      (hasPin && !pin && !repeatedPin
        ? undefined
        : !isPin(pin)
          ? "Choose a PIN of 4 to 6 digits."
          : pin !== repeatedPin
            ? "The two PINs are different."
            : undefined);
    setError(problem ?? "");
    if (problem) return;
    try {
      await onSave(business, pin || undefined);
      setPin("");
      setRepeatedPin("");
      setSaved(true);
    } catch {
      setError("Could not save. Check that this device has free space.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {saved && (
        <Alert>
          <AlertDescription>Saved.</AlertDescription>
        </Alert>
      )}
      <div className="space-y-2">
        <Label htmlFor="business-name">Business name</Label>
        <Input
          id="business-name"
          value={business.name}
          onChange={(e) => change({ name: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label id="method">Customers pay to a</Label>
        <RadioGroup
          aria-labelledby="method"
          className="flex gap-6"
          value={business.method}
          onValueChange={(method) => change({ method: method as Business["method"] })}
        >
          <Label>
            <RadioGroupItem value="till" /> Till (Buy Goods)
          </Label>
          <Label>
            <RadioGroupItem value="paybill" /> Paybill
          </Label>
        </RadioGroup>
      </div>
      <div className="space-y-2">
        <Label htmlFor="number">
          {business.method === "till" ? "Till number" : "Paybill short code"}
        </Label>
        <Input
          id="number"
          inputMode="numeric"
          value={business.number}
          onChange={(e) => change({ number: e.target.value.trim() })}
        />
      </div>
      {business.method === "paybill" && (
        <div className="space-y-2">
          <Label htmlFor="account">Account number</Label>
          <Input
            id="account"
            value={business.account}
            onChange={(e) => change({ account: e.target.value })}
          />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="vat">VAT added to each sale (%)</Label>
        <Input
          id="vat"
          type="number"
          min={0}
          max={100}
          step="any"
          value={business.vatPercent || ""}
          placeholder="0"
          onChange={(e) => change({ vatPercent: Number(e.target.value) })}
        />
        <p className="text-sm text-gray-500">
          Leave at 0 if you do not charge VAT or your prices already include it.
        </p>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="pin">{hasPin ? "New PIN (optional)" : "Choose a PIN"}</Label>
          <Input
            id="pin"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="repeated-pin">Repeat the PIN</Label>
          <Input
            id="repeated-pin"
            type="password"
            inputMode="numeric"
            autoComplete="new-password"
            maxLength={6}
            value={repeatedPin}
            onChange={(e) => setRepeatedPin(e.target.value)}
          />
        </div>
      </div>
      <p className="text-sm text-gray-500">
        The PIN locks this screen. It cannot be recovered, so keep it somewhere safe.
      </p>
      <Button type="submit" className="w-full">
        Save
      </Button>
    </form>
  );
}
