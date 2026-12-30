import { z } from "zod";

// Not in the future (5 minutes allowed for clock differences)
const arrivalDate = z.coerce.date()
    .refine((d) => d.getTime() <= Date.now() + 5 * 60_000)
    .optional();

export const addTransactionSchema = z.object({
    customerId: z.number().int(),
    transactionDate: arrivalDate,
    isPaid: z.boolean().default(false),
    items: z.array(z.object({
        serviceId: z.number().int(),
        quantity: z.number().positive().max(9999).multipleOf(0.01),
    })).min(1),
});

export const updateStatusSchema = z.object({
    transactionDate: arrivalDate,
    progress: z.number().int().min(0).max(3).optional(),
    isPaid: z.boolean().optional(),
    status: z.literal(2).optional(), // 2 = cancelled
});

export const updateReceiptSchema = z.object({
    discount: z.number().int().min(0).max(99_999_999),
    paidAmount: z.number().int().min(0).max(99_999_999),
    note: z.string().trim().max(200),
});