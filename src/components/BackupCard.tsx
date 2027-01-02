import { useState } from "react";
import { Download } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { type Backup, createBackup, parseBackup } from "../lib/backup";
import { download, localDay } from "../lib/download";

interface BackupCardProps {
  backup: Backup;
  restore: (backup: Backup) => Promise<void>;
}

export function RestoreField({ restore }: Pick<BackupCardProps, "restore">) {
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const restored = parseBackup(await file.text());
      await restore(restored);
      setFailed(false);
      setMessage(`Restored ${restored.sales.length} sales and ${restored.products.length} products.`);
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : "Could not restore the backup.");
    }
    input.value = ""; // lets the same file be picked again
  };

  return (
    <div className="space-y-2">
      {message && (
        <Alert variant={failed ? "destructive" : "default"}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <Label htmlFor="restore">Restore from a backup file</Label>
      <Input id="restore" type="file" accept=".json,application/json" onChange={handleRestore} />
      <p className="text-sm text-gray-500">
        Restoring adds the saved records to the ones already here, and replaces the business name
        and payment number. The file holds customer phone numbers, so keep it private.
      </p>
    </div>
  );
}

export function BackupCard({ backup, restore }: BackupCardProps) {
  return (
    <Card className="border-2 border-gray-200">
      <CardHeader>
        <CardTitle style={{ color: "#333333" }}>Backup</CardTitle>
        <CardDescription>
          Your records live only on this device. Clearing browser data or losing the device
          deletes them, so download a backup often.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Button
          onClick={() =>
            download(
              `food-pos-backup-${localDay(new Date())}.json`,
              "application/json",
              createBackup(backup),
            )
          }
        >
          <Download className="w-4 h-4 mr-2" />
          Download backup
        </Button>
        <RestoreField restore={restore} />
      </CardContent>
    </Card>
  );
}
