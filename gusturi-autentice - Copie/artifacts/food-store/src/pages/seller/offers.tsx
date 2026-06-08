import { useQueryClient } from "@tanstack/react-query";
import {
  useListProducts,
  useListProductOffers, getListProductOffersQueryKey,
  useApproveOffer, useRejectOffer
} from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

function ProductOffers({ productId, productName }: { productId: number; productName: string }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: offers = [], isLoading } = useListProductOffers(productId, {
    query: { enabled: true, queryKey: getListProductOffersQueryKey(productId) }
  });
  const approveOffer = useApproveOffer();
  const rejectOffer = useRejectOffer();

  const pendingOffers = offers.filter((o) => o.status === "PENDING");
  if (isLoading || pendingOffers.length === 0) return null;

  async function handleApprove(offerId: number) {
    try {
      await approveOffer.mutateAsync({ id: offerId });
      await queryClient.invalidateQueries({ queryKey: getListProductOffersQueryKey(productId) });
      toast({ title: "Oferta aprobata!", description: "Cumparatorul poate acum finaliza achizitia." });
    } catch {
      toast({ title: "Eroare", description: "Nu s-a putut aproba oferta.", variant: "destructive" });
    }
  }

  async function handleReject(offerId: number) {
    try {
      await rejectOffer.mutateAsync({ id: offerId });
      await queryClient.invalidateQueries({ queryKey: getListProductOffersQueryKey(productId) });
      toast({ title: "Oferta respinsa" });
    } catch {
      toast({ title: "Eroare", description: "Nu s-a putut respinge oferta.", variant: "destructive" });
    }
  }

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="font-serif text-lg">{productName}</CardTitle>
        <p className="text-xs text-muted-foreground">{pendingOffers.length} ofert{pendingOffers.length === 1 ? "a" : "e"} in asteptare</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {pendingOffers.map((offer) => (
          <div key={offer.id} className="flex items-center justify-between gap-3 p-3 rounded-md bg-muted/50 border" data-testid={`card-offer-${offer.id}`}>
            <div>
              <p className="font-medium text-sm">{offer.buyerName}</p>
              <p className="text-primary font-bold">{Number(offer.proposedPrice).toFixed(2)} lei</p>
              <p className="text-xs text-muted-foreground">{offer.createdAt ? new Date(offer.createdAt).toLocaleDateString("ro-RO") : ""}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                className="text-destructive border-destructive/30 hover:bg-destructive/10"
                onClick={() => handleReject(offer.id)}
                disabled={rejectOffer.isPending}
                data-testid={`button-reject-offer-${offer.id}`}
              >
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Respinge
              </Button>
              <Button
                size="sm"
                onClick={() => handleApprove(offer.id)}
                disabled={approveOffer.isPending}
                data-testid={`button-approve-offer-${offer.id}`}
              >
                <CheckCircle className="w-3.5 h-3.5 mr-1" />
                Aproba
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export default function SellerOffersPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: allProducts = [], isLoading } = useListProducts();

  if (!user || user.role !== "seller") { setLocation("/login"); return null; }

  const myNegotiableProducts = allProducts.filter(
    (p) => p.sellerId === user.id && p.saleType === "NEGOTIABLE"
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-1">Oferte primite</h1>
        <p className="text-muted-foreground">Gestionati ofertele cumparatorilor pe produsele dvs. negociabile</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-32 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : myNegotiableProducts.length === 0 ? (
        <Card className="border text-center py-16">
          <MessageCircle className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="font-serif text-xl font-semibold mb-1">Niciun produs negociabil</p>
          <p className="text-muted-foreground text-sm">Adaugati produse negociabile pentru a primi oferte.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {myNegotiableProducts.map((product) => (
            <ProductOffers key={product.id} productId={product.id} productName={product.name} />
          ))}
        </div>
      )}
    </div>
  );
}
