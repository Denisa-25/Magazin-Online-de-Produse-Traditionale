import { useState } from "react";
import { Link } from "wouter";
import { useRegisterSeller } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingBag, AlertCircle, Clock } from "lucide-react";

export default function SellerRegisterPage() {
  const registerSeller = useRegisterSeller();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await registerSeller.mutateAsync({ data: form });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.data?.error || "Inregistrarea a esuat. Incercati din nou.");
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md border shadow-md text-center p-8">
          <Clock className="w-12 h-12 text-primary mx-auto mb-4" />
          <h2 className="font-serif text-2xl font-bold mb-2">Cerere trimisa!</h2>
          <p className="text-muted-foreground mb-6">
            Cererea dvs. de cont de vanzator a fost inregistrata. Un administrator va revizui si aproba contul dvs. in cel mai scurt timp.
          </p>
          <Link href="/login">
            <Button variant="outline" className="w-full">Inapoi la Autentificare</Button>
          </Link>
        </Card>
      </div>
    );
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
            <CardTitle className="font-serif text-xl">Cerere Cont Vanzator</CardTitle>
            <CardDescription>
              Contul de vanzator necesita aprobarea unui administrator inainte de activare.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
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
                  placeholder="Maria Ionescu"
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
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span>Contul va fi activat dupa aprobarea administratorului</span>
              </div>
              <Button type="submit" className="w-full" disabled={registerSeller.isPending} data-testid="button-submit-seller-register">
                {registerSeller.isPending ? "Se trimite..." : "Trimite cererea"}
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
