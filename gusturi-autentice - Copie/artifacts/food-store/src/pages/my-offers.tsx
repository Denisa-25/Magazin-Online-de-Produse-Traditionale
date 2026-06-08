import { useQueryClient } from "@tanstack/react-query";
import {
  useListMyOffers, getListMyOffersQueryKey,
  useBuyProduct, getListProductsQueryKey
} from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShoppingCart, Clock, CheckCircle, XCircle, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";

const statusConfig = {
  PENDING: { label: "In asteptare", icon: Clock, color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  APPROVED: { label: "Aprobata", icon: CheckCircle, color: "bg-green-100 text-green-800 border-green-200" },
  REJECTED: { label: "Respinsa", icon: XCircle, color: "bg-red-100 text-red-800 border-red-200" },
};

export default function MyOffersPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: offers = [], isLoading } = useListMyOffers();
  const buyProduct = useBuyProduct();

  if (!user || user.role !== "buyer") {
    setLocation("/login");
    return null;
  }

  async function handlePurchase(productId: number, offerId: number, productName: string) {
    try {
      await buyProduct.mutateAsync({ id: productId, data: { offerId } });
      await queryClient.invalidateQueries({ queryKey: getListMyOffersQueryKey() });
      await queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      toast({ title: "Cumparatura finalizata!", description: `Ati cumparat "${productName}" cu succes.` });
    } catch (err: any) {
      toast({ title: "Eroare", description: err?.data?.error || "Nu s-a putut finaliza cumparatura.", variant: "destructive" });
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2">Ofertele mele</h1>
        <p className="text-muted-foreground">Urmariti statusul ofertelor dvs. pe produse negociabile</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <Card className="border text-center py-16">
          <MessageCircle className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="font-serif text-xl font-semibold mb-1">Nicio oferta trimisa</p>
          <p className="text-muted-foreground text-sm">Mergeti la piata si trimiteti oferte pe produse negociabile.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {offers.map((offer) => {
            const cfg = statusConfig[offer.status as keyof typeof statusConfig] ?? statusConfig.PENDING;
            const Icon = cfg.icon;
            return (
              <Card key={offer.id} className="border shadow-sm" data-testid={`card-offer-${offer.id}`}>
                <CardContent className="flex items-center justify-between p-5 gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">{offer.productName}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Oferta dvs.: <span className="font-medium text-foreground">{Number(offer.proposedPrice).toFixed(2)} lei</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {offer.createdAt ? new Date(offer.createdAt).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${cfg.color}`} data-testid={`status-offer-${offer.id}`}>
                      <Icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                    {offer.status === "APPROVED" && (
                      <Button
                        size="sm"
                        onClick={() => handlePurchase(offer.productId, offer.id, offer.productName)}
                        disabled={buyProduct.isPending}
                        data-testid={`button-complete-purchase-${offer.id}`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5 mr-1" />
                        Finalizeaza
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
