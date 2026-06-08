import { calculateTotal } from "../utils/calculateTotal.ts";

function test(name: string, fn: () => boolean) {
  try {
    const result = fn();
    console.log(`${name}: ${result ? "OK" : "FAIL"}`);
  } catch {
    console.log(`${name}: ERROR`);
  }
}

// 1
test("Total simplu", () => {
  return calculateTotal([10, 20, 30]) === 60;
});

// 2
test("Total cu un singur element", () => {
  return calculateTotal([50]) === 50;
});

// 3
test("Total cu valori zero", () => {
  return calculateTotal([0, 0, 0]) === 0;
});

// 4
test("Total cu numere mari", () => {
  return calculateTotal([1000, 2000, 3000]) === 6000;
});

// 5
test("Total cu numere negative", () => {
  return calculateTotal([-10, 20]) === 10;
});

// 6
test("Listă goală", () => {
  return calculateTotal([]) === 0;
});

// 7
test("Valori float", () => {
  return calculateTotal([1.5, 2.5]) === 4;
});

// 8
test("Total cu multe elemente", () => {
  return calculateTotal(Array(100).fill(1)) === 100;
});

// 9
test("Nu modifică lista originală", () => {
  const arr = [10, 20, 30];
  calculateTotal(arr);
  return JSON.stringify(arr) === "[10,20,30]";
});

// 10
test("Total mixt (pozitive + negative + zero)", () => {
  return calculateTotal([10, -5, 0, 20]) === 25;
});