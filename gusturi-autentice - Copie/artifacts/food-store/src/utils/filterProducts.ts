export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
};

export type ProductFilter = {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
};

export function filterProducts(
  products: Product[],
  filter: ProductFilter = {}
): Product[] {
  return products.filter((product) => {
    if (filter.category && product.category !== filter.category) {
      return false;
    }

    if (
      filter.minPrice !== undefined &&
      product.price < filter.minPrice
    ) {
      return false;
    }

    if (
      filter.maxPrice !== undefined &&
      product.price > filter.maxPrice
    ) {
      return false;
    }

    if (
      filter.search &&
      !product.name.toLowerCase().includes(filter.search.toLowerCase())
    ) {
      return false;
    }

    return true;
  });
}