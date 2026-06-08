import { useGetDashboardStats } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingBag, TrendingUp, Clock, MessageCircle } from "lucide-react";
import { useLocation, Link } from "wouter";

function StatCard({ title, value, icon: Icon, description }: { title: string; value: string | number; icon: any; description?: string }) {
  return (
    <Card className="border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-serif">{value}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats, isLoading } = useGetDashboardStats();

  if (!user || user.role !== "admin") { setLocation("/login"); return null; }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-1">Panou Administrare</h1>
        <p className="text-muted-foreground">Rezumatul activitatii platformei</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <StatCard title="Produse active" value={stats?.totalProducts ?? 0} icon={Package} />
          <StatCard title="Total vanzari" value={stats?.totalSales ?? 0} icon={ShoppingBag} />
          <StatCard title="Venituri totale" value={`${Number(stats?.totalRevenue ?? 0).toFixed(2)} lei`} icon={TrendingUp} />
          <StatCard title="Vanzatori in asteptare" value={stats?.pendingSellers ?? 0} icon={Clock} description="Necesita aprobare" />
          <StatCard title="Oferte in asteptare" value={stats?.pendingOffers ?? 0} icon={MessageCircle} />
        </div>
      )}

      <div>
        <h2 className="font-serif text-xl font-bold mb-4">Vanzari recente</h2>
        {!stats?.recentSales || stats.recentSales.length === 0 ? (
          <Card className="border text-center py-10">
            <p className="text-muted-foreground">Nicio vanzare inregistrata inca.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {stats.recentSales.map((sale) => (
              <Card key={sale.id} className="border shadow-sm" data-testid={`card-sale-${sale.id}`}>
                <CardContent className="flex items-center justify-between p-4 gap-4">
                  <div>
                    <p className="font-semibold">{sale.productName}</p>
                    <p className="text-sm text-muted-foreground">
                      {sale.sellerName} → {sale.buyerName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-primary">{Number(sale.finalPrice).toFixed(2)} lei</p>
                    <p className="text-xs text-muted-foreground">{sale.soldAt ? new Date(sale.soldAt).toLocaleDateString("ro-RO") : ""}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 flex gap-3">
        <Link href="/admin/sellers">
          <button className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            Gestioneaza Vanzatorii
          </button>
        </Link>
        <Link href="/sales">
          <button className="px-4 py-2 rounded-md bg-secondary text-secondary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
            Toate Vanzarile
          </button>
        </Link>
      </div>
    </div>
  );
}
