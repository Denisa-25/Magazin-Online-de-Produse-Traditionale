import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useRegisterBuyer, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, AlertCircle, CheckCircle } from "lucide-react";

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const registerBuyer = useRegisterBuyer();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await registerBuyer.mutateAsync({ data: form });
      await queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      setLocation("/");
    } catch (err: any) {
      setError(err?.data?.error || "Inregistrarea a esuat. Incercati din nou.");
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
        </div>

        <Card className="border shadow-md">
          <CardHeader>
            <CardTitle className="font-serif text-xl">Inregistrare Cumparator</CardTitle>
            <CardDescription>Cont aprobat instant. Puteti cumpara imediat dupa inregistrare.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm" data-testid="error-register">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div className="space-y-1.5">
                <Label htmlFor="name">Nume complet</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Ion Popescu"
                  required
                  data-testid="input-name"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minim 6 caractere"
                  required
                  minLength={6}
                  data-testid="input-password"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground p-2 rounded-md bg-muted">
                <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                <span>Contul de cumparator este aprobat instant</span>
              </div>
              <Button type="submit" className="w-full" disabled={registerBuyer.isPending} data-testid="button-submit-register">
                {registerBuyer.isPending ? "Se inregistreaza..." : "Creeaza cont"}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-muted-foreground">
              Aveti deja cont?{" "}
              <Link href="/login" className="text-primary hover:underline font-medium">
                Autentificati-va
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
