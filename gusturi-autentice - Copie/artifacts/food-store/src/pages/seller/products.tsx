import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListProducts, getListProductsQueryKey,
  useCreateProduct, useCancelProduct
} from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Tag, MessageCircle, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

export default function SellerProductsPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [addDialog, setAddDialog] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", price: "", saleType: "FIXED", minimumPrice: "" });

  const { data: allProducts = [], isLoading } = useListProducts();
  const createProduct = useCreateProduct();
  const cancelProduct = useCancelProduct();

  if (!user || user.role !== "seller") { setLocation("/login"); return null; }

  const myProducts = allProducts.filter((p) => p.sellerId === user.id);

  async function handleCreate() {
    const price = parseFloat(form.price);
    if (!form.name || !form.description || isNaN(price) || price <= 0) {
      toast({ title: "Date incomplete", description: "Completati toate campurile obligatorii.", variant: "destructive" });
      return;
    }
    if (form.saleType === "NEGOTIABLE" && (!form.minimumPrice || isNaN(parseFloat(form.minimumPrice)))) {
      toast({ title: "Pret minim obligatoriu", description: "Introduceti pretul minim pentru produsele negociabile.", variant: "destructive" });
      return;
    }
    try {
      await createProduct.mutateAsync({
        data: {
          name: form.name,
          description: form.description,
          price,
          saleType: form.saleType as "FIXED" | "NEGOTIABLE",
          minimumPrice: form.saleType === "NEGOTIABLE" ? parseFloat(form.minimumPrice) : undefined,
        }
      });
      await queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      setAddDialog(false);
      setForm({ name: "", description: "", price: "", saleType: "FIXED", minimumPrice: "" });
      toast({ title: "Produs adaugat!", description: "Produsul dvs. este acum disponibil in piata." });
    } catch (err: any) {
      toast({ title: "Eroare", description: err?.data?.error || "Nu s-a putut adauga produsul.", variant: "destructive" });
    }
  }

  async function handleCancel(productId: number, productName: string) {
    if (!confirm(`Sigur doriti sa anulati "${productName}"?`)) return;
    try {
      await cancelProduct.mutateAsync({ id: productId });
      await queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
      toast({ title: "Produs anulat", description: "Produsul a fost eliminat din piata." });
    } catch (err: any) {
      toast({ title: "Eroare", description: err?.data?.error || "Nu s-a putut anula produsul.", variant: "destructive" });
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold mb-1">Produsele mele</h1>
          <p className="text-muted-foreground">Gestionati produsele dvs. din piata</p>
        </div>
        <Button onClick={() => setAddDialog(true)} data-testid="button-add-product">
          <Plus className="w-4 h-4 mr-2" />
          Adauga produs
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />)}
        </div>
      ) : myProducts.length === 0 ? (
        <Card className="border text-center py-16">
          <Package className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
          <p className="font-serif text-xl font-semibold mb-1">Niciun produs adaugat</p>
          <p className="text-muted-foreground text-sm mb-4">Adaugati primul dvs. produs pentru a incepe vanzarile.</p>
          <Button onClick={() => setAddDialog(true)}><Plus className="w-4 h-4 mr-2" />Adauga produs</Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {myProducts.map((product) => (
            <Card key={product.id} className="border shadow-sm" data-testid={`card-product-${product.id}`}>
              <CardContent className="flex items-center justify-between p-5 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-foreground">{product.name}</span>
                    <Badge variant={product.saleType === "FIXED" ? "default" : "secondary"} className="text-xs">
                      {product.saleType === "FIXED" ? <><Tag className="w-3 h-3 mr-1" />Pret fix</> : <><MessageCircle className="w-3 h-3 mr-1" />Negociabil</>}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{product.description}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="font-bold text-primary text-lg">{Number(product.price).toFixed(2)} lei</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => handleCancel(product.id, product.name)}
                    data-testid={`button-cancel-product-${product.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={addDialog} onOpenChange={setAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Adauga Produs</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Denumire produs</Label>
              <Input id="prod-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="ex: Miere de salcam" data-testid="input-product-name" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-desc">Descriere</Label>
              <Textarea id="prod-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Descrieti produsul dvs..." rows={3} data-testid="input-product-description" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prod-price">Pret (lei)</Label>
                <Input id="prod-price" type="number" min="0.01" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" data-testid="input-product-price" />
              </div>
              <div className="space-y-1.5">
                <Label>Tip vanzare</Label>
                <Select value={form.saleType} onValueChange={(v) => setForm({ ...form, saleType: v, minimumPrice: "" })}>
                  <SelectTrigger data-testid="select-sale-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FIXED">Pret fix</SelectItem>
                    <SelectItem value="NEGOTIABLE">Negociabil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {form.saleType === "NEGOTIABLE" && (
              <div className="space-y-1.5">
                <Label htmlFor="prod-min">Pret minim (lei) - confidential</Label>
                <Input id="prod-min" type="number" min="0.01" step="0.01" value={form.minimumPrice} onChange={(e) => setForm({ ...form, minimumPrice: e.target.value })} placeholder="0.00" data-testid="input-minimum-price" />
                <p className="text-xs text-muted-foreground">Ofertele sub acest pret vor fi respinse automat.</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialog(false)}>Anuleaza</Button>
            <Button onClick={handleCreate} disabled={createProduct.isPending} data-testid="button-submit-product">
              {createProduct.isPending ? "Se adauga..." : "Adauga produs"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
