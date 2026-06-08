import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import SellerRegisterPage from "@/pages/seller-register";
import MyOffersPage from "@/pages/my-offers";
import SellerProductsPage from "@/pages/seller/products";
import SellerOffersPage from "@/pages/seller/offers";
import AdminDashboardPage from "@/pages/admin/index";
import AdminSellersPage from "@/pages/admin/sellers";
import SalesPage from "@/pages/sales";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={HomePage} />
          <Route path="/login" component={LoginPage} />
          <Route path="/register" component={RegisterPage} />
          <Route path="/seller-register" component={SellerRegisterPage} />
          <Route path="/my-offers" component={MyOffersPage} />
          <Route path="/seller/products" component={SellerProductsPage} />
          <Route path="/seller/offers" component={SellerOffersPage} />
          <Route path="/admin" component={AdminDashboardPage} />
          <Route path="/admin/sellers" component={AdminSellersPage} />
          <Route path="/sales" component={SalesPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
