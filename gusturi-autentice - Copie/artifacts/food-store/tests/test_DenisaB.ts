import { filterProducts } from "../src/utils/filterProducts.ts";

const products = [
  { id: 1, name: "Mici", category: "carne", price: 20 },
  { id: 2, name: "Sarmale", category: "carne", price: 35 },
  { id: 3, name: "Papanași", category: "desert", price: 18 },
  { id: 4, name: "Ciorbă", category: "supe", price: 15 },
  { id: 5, name: "Plăcintă", category: "desert", price: 12 }
];

function test(name: string, fn: () => boolean) {
  try {
    const result = fn();
    console.log(`${name}: ${result ? "OK" : "FAIL"}`);
  } catch {
    console.log(`${name}: ERROR`);
  }
}

// 1
test("Filtrare după categorie", () => {
  const result = filterProducts(products, { category: "carne" });
  return result.length === 2;
});

// 2
test("Fără filtru → toate produsele", () => {
  const result = filterProducts(products, {});
  return result.length === 5;
});

// 3
test("Filtrare după preț minim", () => {
  const result = filterProducts(products, { minPrice: 20 });
  return result.every(p => p.price >= 20);
});

// 4
test("Filtrare după preț maxim", () => {
  const result = filterProducts(products, { maxPrice: 20 });
  return result.every(p => p.price <= 20);
});

// 5
test("Interval de preț", () => {
  const result = filterProducts(products, { minPrice: 15, maxPrice: 20 });
  return result.length === 3;
});

// 6
test("Căutare după nume", () => {
  const result = filterProducts(products, { search: "pa" });
  return result.some(p => p.name === "Papanași");
});

// 7
test("Căutare case-insensitive", () => {
  const result = filterProducts(products, { search: "SAR" });
  return result.some(p => p.name === "Sarmale");
});

// 8
test("Căutare fără rezultate", () => {
  const result = filterProducts(products, { search: "xyz" });
  return result.length === 0;
});

// 9
test("Combinare filtre", () => {
  const result = filterProducts(products, {
    category: "desert",
    minPrice: 10,
    maxPrice: 20,
    search: "p"
  });
  return result.length === 2;
});

// 10
test("Nu modifică lista originală", () => {
  const copy = JSON.stringify(products);
  filterProducts(products, { category: "carne" });
  return JSON.stringify(products) === copy;
});