import { BusinessForm } from "./BusinessForm";
import { RestoreField } from "./BackupCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import type { Backup } from "../lib/backup";
import type { Business } from "../lib/business";

interface SetupPageProps {
  business?: Business;
  onSave: (business: Business, pin?: string) => Promise<void>;
  restore: (backup: Backup) => Promise<void>;
}

export function SetupPage({ business, onSave, restore }: SetupPageProps) {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <Card className="w-full max-w-md border-2" style={{ borderColor: "#FFD700" }}>
        <CardHeader>
          <CardTitle className="text-2xl">Set up Food POS</CardTitle>
          <CardDescription>
            Everything you enter stays on this device. No account is needed.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* the key refills the form when a backup brings its own business details */}
          <BusinessForm
            key={JSON.stringify(business)}
            initial={business}
            hasPin={false}
            onSave={onSave}
          />
          <div className="pt-4 border-t border-gray-200">
            <RestoreField restore={restore} />
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
