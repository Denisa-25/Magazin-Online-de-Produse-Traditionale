import { useListSales } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Tag, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function SalesPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: sales = [], isLoading } = useListSales();

  if (!user) { setLocation("/login"); return null; }

  const title = user.role === "admin" ? "Toate Vanzarile" : user.role === "seller" ? "Vanzarile mele" : "Cumparaturile mele";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-1">{title}</h1>
        <p className="text-muted-foreground">Istoricul complet al tranzactiilor</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : sales.length === 0 ? (
        <Card className="border text-center py-16">
          <ShoppingBag className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="font-serif text-xl font-semibold mb-1">Nicio tranzactie inregistrata</p>
          <p className="text-muted-foreground text-sm">Tranzactiile finalizate vor aparea aici.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {sales.map((sale) => (
            <Card key={sale.id} className="border shadow-sm" data-testid={`card-sale-${sale.id}`}>
              <CardContent className="flex items-center justify-between p-5 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold">{sale.productName}</span>
                    <Badge variant={sale.saleType === "FIXED" ? "default" : "secondary"} className="text-xs">
                      {sale.saleType === "FIXED"
                        ? <><Tag className="w-3 h-3 mr-1" />Pret fix</>
                        : <><MessageCircle className="w-3 h-3 mr-1" />Negociat</>
                      }
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Vanzator: <span className="text-foreground font-medium">{sale.sellerName}</span>
                    {" · "}
                    Cumparator: <span className="text-foreground font-medium">{sale.buyerName}</span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-primary text-lg">{Number(sale.finalPrice).toFixed(2)} lei</p>
                  <p className="text-xs text-muted-foreground">
                    {sale.soldAt
                      ? new Date(sale.soldAt).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" })
                      : ""}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
