import { z } from "zod";

export const orderStatusSchema = z.enum([
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);
