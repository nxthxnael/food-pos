import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
<<<<<<< Updated upstream
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";

interface UnlockPageProps {
  businessName: string;
  onUnlock: (pin: string) => Promise<boolean>;
}

export function UnlockPage({ businessName, onUnlock }: UnlockPageProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await onUnlock(pin)) return;
    setError("Wrong PIN. Please try again.");
    setPin("");
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "linear-gradient(135deg, #FFF9E6 0%, #FFFFFF 100%)" }}
    >
      <Card className="w-full max-w-md border-2" style={{ borderColor: "#FFD700" }}>
        <CardHeader className="text-center space-y-2">
          <div
            className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
          >
            <ShoppingBag className="w-10 h-10 text-white" strokeWidth={2.5} />
          </div>
          <CardTitle className="text-3xl" style={{ color: "#333333" }}>
            {businessName}
          </CardTitle>
=======
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Alert, AlertDescription } from "./ui/alert";

interface LoginPageProps {
  onLogin: (username: string, password: string) => boolean;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Please enter both username and password");
      return;
    }

    const success = onLogin(username, password);
    if (!success) {
      setError("Invalid credentials. Please try again.");
      setPassword("");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: "linear-gradient(135deg, #FFF9E6 0%, #FFFFFF 100%)",
      }}
    >
      <Card
        className="w-full max-w-md border-2"
        style={{ borderColor: "#FFD700" }}
      >
        <CardHeader className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
              }}
            >
              <ShoppingBag className="w-10 h-10 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <CardTitle className="text-3xl" style={{ color: "#333333" }}>
            Food POS
          </CardTitle>
          <CardDescription>Sign in to manage your sales</CardDescription>
>>>>>>> Stashed changes
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="space-y-2">
<<<<<<< Updated upstream
              <Label htmlFor="pin">Enter your PIN</Label>
              <Input
                id="pin"
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                maxLength={6}
                autoFocus
                value={pin}
                onChange={(e) => setPin(e.target.value)}
=======
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="border-gray-300"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border-gray-300"
>>>>>>> Stashed changes
              />
            </div>
            <Button
              type="submit"
              className="w-full text-white"
<<<<<<< Updated upstream
              style={{ background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)" }}
            >
              Unlock
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
=======
              style={{
                background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
              }}
            >
              Sign In
            </Button>
            <p className="text-sm text-center text-gray-500 mt-4">
              Demo: admin / admin123
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
>>>>>>> Stashed changes
  );
}
