import { useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListProducts, getListProductsQueryKey,
  useBuyProduct, useCreateOffer
} from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, ShoppingCart, Tag, MessageCircle, Leaf, Package, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function HomePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [offerDialog, setOfferDialog] = useState<{ open: boolean; productId: number; productName: string } | null>(null);
  const [offerPrice, setOfferPrice] = useState("");

  const params = useMemo(() => {
    const p: Record<string, string> = {};
    if (search) p.search = search;
    if (typeFilter !== "all") p.type = typeFilter;
    return p;
  }, [search, typeFilter]);

  const { data, isLoading, isFetching } = useListProducts(
    Object.keys(params).length > 0 ? params : undefined,
    {
      placeholderData: (previousData: any) => previousData,
    }
  );
  
  const products = Array.isArray(data) ? data : [];

  const buyProduct = useBuyProduct();
  const createOffer = useCreateOffer();

  async function handleBuy(productId: number, productName: string) {
    if (!user) return;
    try {
      await buyProduct.mutateAsync({ id: productId });
      await queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      toast({ title: "Cumparatura efectuata!", description: `Ati cumparat "${productName}" cu succes.` });
    } catch (err: any) {
      toast({ title: "Eroare", description: err?.response?.data?.error || "Nu s-a putut finaliza cumparatura.", variant: "destructive" });
    }
  }

  async function handleOffer() {
    if (!offerDialog || !offerPrice) return;
    const price = parseFloat(offerPrice);
    if (isNaN(price) || price <= 0) {
      toast({ title: "Pret invalid", description: "Introduceti un pret valid.", variant: "destructive" });
      return;
    }
    try {
      await createOffer.mutateAsync({ id: offerDialog.productId, data: { proposedPrice: price } });
      setOfferDialog(null);
      setOfferPrice("");
      toast({ title: "Oferta trimisa!", description: "Vanzatorul va analiza oferta dvs." });
    } catch (err: any) {
      toast({ title: "Eroare", description: err?.response?.data?.error || "Nu s-a putut trimite oferta.", variant: "destructive" });
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground mb-2">Piata de Produse Traditionale</h1>
          <p className="text-muted-foreground">Produse autentice direct de la producatori locali</p>
        </div>
        {isFetching && <Loader2 className="w-6 h-6 animate-spin text-primary" />}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input type="search" placeholder="Cauta produse..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Tip vanzare" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toate tipurile</SelectItem>
            <SelectItem value="FIXED">Pret fix</SelectItem>
            <SelectItem value="NEGOTIABLE">Pret negociabil</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && products.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-64 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-serif text-xl font-semibold mb-2">Niciun produs gasit</h3>
        </div>
      ) : (
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
          {products.map((product) => (
            <Card key={product.id} className="flex flex-col border shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="font-serif text-lg leading-snug">{product.name}</CardTitle>
                  <Badge variant={product.saleType === "FIXED" ? "default" : "secondary"} className="shrink-0 text-xs">
                    {product.saleType === "FIXED" ? <><Tag className="w-3 h-3 mr-1" />Pret fix</> : <><MessageCircle className="w-3 h-3 mr-1" />Negociabil</>}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Leaf className="w-3 h-3" /> {product.sellerName}</p>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">{product.description}</p>
              </CardContent>
              <CardFooter className="flex items-center justify-between pt-3 border-t border-border">
                <span className="font-bold text-lg text-primary">{Number(product.price || 0).toFixed(2)} lei</span>
                <div className="flex gap-2">
                  {!user && <Link href="/login"><Button size="sm" variant="outline">Autentificati-va</Button></Link>}
                  {user && user.role === "buyer" && product.saleType === "FIXED" && (
                    <Button size="sm" onClick={() => handleBuy(product.id, product.name)} disabled={buyProduct.isPending}>
                      <ShoppingCart className="w-3.5 h-3.5 mr-1" /> Cumpara
                    </Button>
                  )}
                  {user && user.role === "buyer" && product.saleType === "NEGOTIABLE" && (
                    <Button size="sm" variant="secondary" onClick={() => setOfferDialog({ open: true, productId: product.id, productName: product.name })}>
                      <MessageCircle className="w-3.5 h-3.5 mr-1" /> Oferta
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!offerDialog?.open} onOpenChange={(open) => !open && setOfferDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-serif">Trimite Oferta</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{offerDialog?.productName}</p>
          <div className="space-y-2 mt-2">
            <Label>Pretul dvs. propus (lei)</Label>
            <Input type="number" value={offerPrice} onChange={(e) => setOfferPrice(e.target.value)} placeholder="0.00" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOfferDialog(null)}>Anuleaza</Button>
            <Button onClick={handleOffer} disabled={createOffer.isPending}>Trimite Oferta</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}