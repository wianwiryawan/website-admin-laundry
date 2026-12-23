import { z } from "zod";

export const addTransactionSchema = z.object({
    customerId: z.number().int(),
    isPaid: z.boolean().default(false),
    items: z.array(z.object({
        serviceId: z.number().int(),
        quantity: z.number().positive().max(9999).multipleOf(0.01),
    })).min(1),
});

export const updateStatusSchema = z.object({
    progress: z.number().int().min(0).max(3).optional(),
    isPaid: z.boolean().optional(),
    status: z.literal(2).optional(), // 2 = cancelled
});