import { z } from "zod";

export const productSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(2),
  price: z.number().nonnegative(),
  category: z.string().min(1),
});