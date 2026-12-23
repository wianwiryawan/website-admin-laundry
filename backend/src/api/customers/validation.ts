import { z } from "zod";

export const addCustomerSchema = z.object({
    name: z.string().trim().min(1).max(100),
    phoneNumber: z.string()
        .transform((v) => v.replace(/\D/g, "").replace(/^0/, "62"))
        .pipe(z.string().min(9).max(25)),
    address: z.string().max(150).optional(),
});