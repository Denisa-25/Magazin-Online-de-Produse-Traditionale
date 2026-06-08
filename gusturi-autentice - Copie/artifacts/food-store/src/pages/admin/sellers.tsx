import { useQueryClient } from "@tanstack/react-query";
import {
  useListSellers, getListSellersQueryKey,
  useApproveSeller, useDisableSeller
} from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Clock, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

const statusConfig = {
  active: { label: "Activ", color: "bg-green-100 text-green-800 border-green-200" },
  pending: { label: "In asteptare", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  disabled: { label: "Dezactivat", color: "bg-red-100 text-red-800 border-red-200" },
};

export default function AdminSellersPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: sellers = [], isLoading } = useListSellers();
  const approveSeller = useApproveSeller();
  const disableSeller = useDisableSeller();

  if (!user || user.role !== "admin") { setLocation("/login"); return null; }

  async function handleApprove(id: number, name: string) {
    try {
      await approveSeller.mutateAsync({ id });
      await queryClient.invalidateQueries({ queryKey: getListSellersQueryKey() });
      toast({ title: "Vanzator aprobat!", description: `${name} poate acum sa se autentifice si sa vanda.` });
    } catch {
      toast({ title: "Eroare", description: "Nu s-a putut aproba vanzatorul.", variant: "destructive" });
    }
  }

  async function handleDisable(id: number, name: string) {
    if (!confirm(`Sigur doriti sa dezactivati contul lui "${name}"?`)) return;
    try {
      await disableSeller.mutateAsync({ id });
      await queryClient.invalidateQueries({ queryKey: getListSellersQueryKey() });
      toast({ title: "Cont dezactivat", description: `${name} nu mai poate sa se autentifice.` });
    } catch {
      toast({ title: "Eroare", description: "Nu s-a putut dezactiva contul.", variant: "destructive" });
    }
  }

  const pending = sellers.filter((s) => s.status === "pending");
  const active = sellers.filter((s) => s.status === "active");
  const disabled = sellers.filter((s) => s.status === "disabled");

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-1">Gestionare Vanzatori</h1>
        <p className="text-muted-foreground">Aprobati sau dezactivati conturile de vanzator</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : sellers.length === 0 ? (
        <Card className="border text-center py-16">
          <Users className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="font-serif text-xl font-semibold mb-1">Niciun vanzator inregistrat</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {pending.length > 0 && (
            <section>
              <h2 className="font-serif text-lg font-semibold mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-yellow-600" />
                In asteptare ({pending.length})
              </h2>
              <div className="space-y-2">
                {pending.map((seller) => (
                  <Card key={seller.id} className="border shadow-sm border-yellow-200/70" data-testid={`card-seller-${seller.id}`}>
                    <CardContent className="flex items-center justify-between p-4 gap-4">
                      <div>
                        <p className="font-semibold">{seller.name}</p>
                        <p className="text-sm text-muted-foreground">{seller.email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusConfig.pending.color}`}>
                          {statusConfig.pending.label}
                        </span>
                        <Button size="sm" onClick={() => handleApprove(seller.id, seller.name)} disabled={approveSeller.isPending} data-testid={`button-approve-seller-${seller.id}`}>
                          <CheckCircle className="w-3.5 h-3.5 mr-1" />Aproba
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {active.length > 0 && (
            <section>
              <h2 className="font-serif text-lg font-semibold mb-3 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                Activi ({active.length})
              </h2>
              <div className="space-y-2">
                {active.map((seller) => (
                  <Card key={seller.id} className="border shadow-sm" data-testid={`card-seller-${seller.id}`}>
                    <CardContent className="flex items-center justify-between p-4 gap-4">
                      <div>
                        <p className="font-semibold">{seller.name}</p>
                        <p className="text-sm text-muted-foreground">{seller.email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusConfig.active.color}`}>
                          {statusConfig.active.label}
                        </span>
                        <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => handleDisable(seller.id, seller.name)} disabled={disableSeller.isPending} data-testid={`button-disable-seller-${seller.id}`}>
                          <XCircle className="w-3.5 h-3.5 mr-1" />Dezactiveaza
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {disabled.length > 0 && (
            <section>
              <h2 className="font-serif text-lg font-semibold mb-3 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-600" />
                Dezactivati ({disabled.length})
              </h2>
              <div className="space-y-2">
                {disabled.map((seller) => (
                  <Card key={seller.id} className="border shadow-sm opacity-70" data-testid={`card-seller-${seller.id}`}>
                    <CardContent className="flex items-center justify-between p-4 gap-4">
                      <div>
                        <p className="font-semibold">{seller.name}</p>
                        <p className="text-sm text-muted-foreground">{seller.email}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${statusConfig.disabled.color}`}>
                          {statusConfig.disabled.label}
                        </span>
                        <Button size="sm" onClick={() => handleApprove(seller.id, seller.name)} disabled={approveSeller.isPending} data-testid={`button-reactivate-seller-${seller.id}`}>
                          Reactiveaza
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
