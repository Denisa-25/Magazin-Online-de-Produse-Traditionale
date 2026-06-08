import { productSchema } from "../schemas/productSchema.ts";

function test(name: string, fn: () => boolean) {
  try {
    const result = fn();
    console.log(`${name}: ${result ? "OK" : "FAIL"}`);
  } catch {
    console.log(`${name}: ERROR`);
  }
}

// 1
test("Produs valid", () => {
  return productSchema.safeParse({
    id: 1, name: "Mici", price: 20, category: "carne"
  }).success;
});

// 2
test("Nume lipsă", () => {
  return !productSchema.safeParse({
    id: 1, price: 20, category: "carne"
  }).success;
});

// 3
test("Preț negativ", () => {
  return !productSchema.safeParse({
    id: 1, name: "Mici", price: -5, category: "carne"
  }).success;
});

// 4
test("Categorie lipsă", () => {
  return !productSchema.safeParse({
    id: 1, name: "Mici", price: 20
  }).success;
});

// 5
test("Nume prea scurt", () => {
  return !productSchema.safeParse({
    id: 1, name: "A", price: 20, category: "carne"
  }).success;
});

// 6
test("Preț lipsă", () => {
  return !productSchema.safeParse({
    id: 1, name: "Mici", category: "carne"
  }).success;
});

// 7
test("Categorie invalidă", () => {
  return !productSchema.safeParse({
    id: 1, name: "Mici", price: 20, category: 123
  }).success;
});

// 8
test("ID invalid", () => {
  return !productSchema.safeParse({
    id: "abc", name: "Mici", price: 20, category: "carne"
  }).success;
});

// 9
test("Preț mare valid", () => {
  return productSchema.safeParse({
    id: 1, name: "Trufe", price: 9999, category: "lux"
  }).success;
});

// 10
test("Erori multiple", () => {
  return !productSchema.safeParse({
    id: null, name: "", price: -10, category: 5
  }).success;
});