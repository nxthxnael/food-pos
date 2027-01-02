import { useEffect, useRef, useState } from "react";
import { Smartphone } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import type { Transaction } from "../App";
import type { Business } from "../lib/business";
import { askRelay, type PromptKeys, sendPrompt, settle } from "../lib/prompt";

interface PromptPanelProps {
  sale: Transaction;
  business: Business;
  keys: PromptKeys;
  saveSale: (sale: Transaction) => Promise<void>;
  onPaid: (sale: Transaction) => void;
  /** Sends the prompt as soon as the panel opens. */
  startNow?: boolean;
  /** The manual form, hidden while a prompt is running so the two cannot overwrite each other. */
  children?: (current: Transaction) => React.ReactNode;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function PromptPanel({
  sale,
  business,
  keys,
  saveSale,
  onPaid,
  startNow = false,
  children,
}: PromptPanelProps) {
  const [current, setCurrent] = useState(sale);
  const [waiting, setWaiting] = useState(startNow);
  const [message, setMessage] = useState("");
  const closed = useRef(false);

  const waitForAnswer = async (prompted: Transaction) => {
    const deadline = Date.now() + 90_000;
    while (Date.now() < deadline && !closed.current) {
      const answer = await askRelay(prompted.promptId!).catch(() => undefined);
      if (closed.current) return;
      if (answer && answer.status !== "waiting") {
        const settled = settle(prompted, answer);
        await saveSale(settled);
        setCurrent(settled);
        if (answer.status === "paid") return onPaid(settled);
        setMessage(
          answer.status === "failed"
            ? answer.reason
            : "There is no record of this prompt. Check your M-Pesa messages before sending another.",
        );
        return;
      }
      await pause(3000);
    }
    setMessage("No answer yet. Check again, or look for the payment in your M-Pesa messages.");
  };

  const run = async (work: () => Promise<void>) => {
    setWaiting(true);
    setMessage("");
    try {
      await work();
    } catch {
      setMessage("Could not save this sale. Free some space on this device, then try again.");
    }
    setWaiting(false);
  };

  const send = () =>
    run(async () => {
      // saved before sending, so a payment is never left without a sale
      const prompted: Transaction = { ...sale, status: "Pending", promptId: crypto.randomUUID() };
      await saveSale(prompted);
      setCurrent(prompted);
      // on a network error the prompt may still have gone out, so ask the relay
      const refusal = await sendPrompt(prompted, business, keys).catch(() => undefined);
      if (closed.current) return; // the seller may have recorded the payment by hand since
      if (refusal) {
        const unsent = { ...prompted, promptId: undefined };
        await saveSale(unsent);
        setCurrent(unsent);
        setMessage(refusal);
        return;
      }
      await waitForAnswer(prompted);
    });

  useEffect(() => {
    closed.current = false;
    if (startNow) send();
    return () => {
      closed.current = true;
    };
  }, []);

  return (
    <div className="space-y-4">
      <div role="status" className="space-y-4">
        {waiting && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="w-16 h-16 border-4 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
            <p>Waiting for the customer to enter their M-Pesa PIN on {sale.phoneNumber}</p>
          </div>
        )}
        {message && (
          <Alert>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
      </div>
      {!waiting && (
        <>
          <Button
            className="w-full bg-green-600 hover:bg-green-700 text-white"
            onClick={current.promptId ? () => run(() => waitForAnswer(current)) : send}
          >
            <Smartphone className="w-4 h-4 mr-2" />
            {current.promptId
              ? "Check payment again"
              : `Send ${keys.live ? "M-Pesa" : "TEST"} prompt`}
          </Button>
          {children?.(current)}
        </>
      )}
    </div>
  );
}
