import { useState } from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { checkPromptKeys, type PromptKeys } from "../lib/prompt";

interface PromptFormProps {
  keys?: PromptKeys;
  saveKeys: (keys?: PromptKeys) => Promise<void>;
}

const empty: PromptKeys = {
  live: false,
  shortCode: "",
  consumerKey: "",
  consumerSecret: "",
  passkey: "",
};

const fields = [
  ["shortCode", "Short code (for a till, the store or head office number)", "text"],
  ["consumerKey", "Consumer key", "password"],
  ["consumerSecret", "Consumer secret", "password"],
  ["passkey", "Passkey", "password"],
] as const;

export function PromptForm({ keys, saveKeys }: PromptFormProps) {
  const [draft, setDraft] = useState(keys ?? empty);
  const [message, setMessage] = useState("");

  const save = async (changed?: PromptKeys) => {
    try {
      await saveKeys(changed);
      setDraft(changed ?? empty);
      setMessage(changed ? "Saved. Checkout can now send prompts." : "Prompts are off.");
    } catch {
      setMessage("Could not save. Check that this device has free space.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = checkPromptKeys(draft);
    if (problem) setMessage(problem);
    else save(draft);
  };

  return (
    <Card className="border-2 border-gray-200">
      <CardHeader>
        <CardTitle style={{ color: "#333333" }}>M-Pesa prompts (optional)</CardTitle>
        <CardDescription>
          Ask for payment directly on the customer's phone. You need your own keys from
          Safaricom's Daraja portal.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {message && (
            <Alert>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}
          <RadioGroup
            aria-label="Daraja environment"
            className="flex gap-6"
            value={draft.live ? "live" : "test"}
            onValueChange={(value) => setDraft({ ...draft, live: value === "live" })}
          >
            <Label>
              <RadioGroupItem value="test" /> Test (sandbox)
            </Label>
            <Label>
              <RadioGroupItem value="live" /> Live (real money)
            </Label>
          </RadioGroup>
          {fields.map(([name, label, type]) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={name}>{label}</Label>
              <Input
                id={name}
                type={type}
                autoComplete="off"
                value={draft[name]}
                onChange={(e) => setDraft({ ...draft, [name]: e.target.value.trim() })}
              />
            </div>
          ))}
          <p className="text-sm text-gray-500">
            The keys are saved on this device without encryption and are left out of backups. Each
            prompt sends them, the phone number and the amount through our relay to Safaricom. The
            relay does not keep the keys.
          </p>
          <div className="flex gap-3">
            <Button type="submit">Save keys</Button>
            {keys && (
              <Button type="button" variant="outline" onClick={() => save()}>
                Turn off prompts
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
