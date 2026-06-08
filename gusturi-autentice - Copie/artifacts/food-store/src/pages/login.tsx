import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      setLocation("/");
    } catch (err: any) {
      const msg = err?.data?.error || err?.message || "Date de autentificare incorecte";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <ShoppingBag className="w-8 h-8 text-primary" />
            <span className="font-serif text-2xl font-bold">Gusturi Autentice</span>
          </div>
          <p className="text-muted-foreground text-sm">Piata traditionala romaneasca</p>
        </div>

        <Card className="border shadow-md">
          <CardHeader>
            <CardTitle className="font-serif text-xl">Autentificare</CardTitle>
            <CardDescription>Introduceti datele contului dvs.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm" data-testid="error-login">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplu@email.com"
                  required
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Parola</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Introduceti parola"
                  required
                  data-testid="input-password"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading} data-testid="button-submit-login">
                {loading ? "Se incarca..." : "Autentificare"}
              </Button>
            </form>

            <div className="mt-6 space-y-2 text-center text-sm">
              <p className="text-muted-foreground">
                Nu aveti cont?{" "}
                <Link href="/register" className="text-primary hover:underline font-medium">
                  Inregistrati-va ca Cumparator
                </Link>
              </p>
              <p className="text-muted-foreground">
                Vreti sa vindeti?{" "}
                <Link href="/seller-register" className="text-primary hover:underline font-medium">
                  Solicitati cont de Vanzator
                </Link>
              </p>
            </div>

            <div className="mt-6 p-3 rounded-md bg-muted text-muted-foreground text-xs space-y-1">
              <p className="font-medium text-foreground">Conturi demo:</p>
              <p>Admin: admin@email.com / admin</p>
              <p>Vanzator: maria@email.com / maria123</p>
              <p>Cumparator: ion@email.com / ion123</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
