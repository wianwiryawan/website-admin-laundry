import { eq, inArray, desc, and, ne } from "drizzle-orm";
import { db } from "@/database/drizzle/db";
import { service, transactions, transactionsItem } from "@/database/drizzle/schema";
import { AppError } from "@/api/api.global";
import { addTransactionSchema, updateStatusSchema, updateReceiptSchema } from "./validation";

const details = { customer: true, transactionsItem: { with: { service: { with: { category: true } } } } } as const;

export const getTransactions = () =>
    db.query.transactions.findMany({
        with: details,
        where: ne(transactions.status, 2),
        orderBy: desc(transactions.transactionsId),
    });

export const getTransaction = (id: number) =>
    db.query.transactions.findFirst({
        with: details,
        where: and(eq(transactions.transactionsId, id), ne(transactions.status, 2)),
    });

export const addTransaction = async (body: unknown, adminId: number) => {
    const data = addTransactionSchema.parse(body);
    const services = await db.select().from(service)
        .where(inArray(service.serviceId, data.items.map((i) => i.serviceId)));

    let total = 0;
    let hours = 0;
    const items = data.items.map((item) => {
        const found = services.find((s) => s.serviceId === item.serviceId && s.status === 1);
        if (!found?.price) throw new AppError(400, "Unknown service");
        const subtotal = Math.round(Number(found.price) * item.quantity);
        total += subtotal;
        hours = Math.max(hours, found.duration);
        return {
            serviceId: item.serviceId,
            quantity: String(item.quantity),
            unitPrice: found.price,
            subtotal: String(subtotal),
            createdBy: adminId,
        };
    });

    const now = data.transactionDate ?? new Date();

    return db.transaction(async (tx) => {
        const [created] = await tx.insert(transactions).values({
            customerId: data.customerId,
            isPaid: data.isPaid,
            paidDate: data.isPaid ? now : null,
            totalPrice: String(total),
            transactionDate: now,
            dueDate: new Date(now.getTime() + hours * 3_600_000),
            createdBy: adminId,
        }).returning();
        await tx.insert(transactionsItem)
            .values(items.map((i) => ({ ...i, transactionsId: created.transactionsId })));
        return created;
    });
};

export const updateStatus = async (id: number, body: unknown, adminId: number) => {
    const { transactionDate, ...data } = updateStatusSchema.parse(body);
    let dates = {};
    if (transactionDate) {
        const [order] = await db.select().from(transactions).where(eq(transactions.transactionsId, id));
        if (!order) throw new AppError(404, "Data not found");
        const duration = order.dueDate.getTime() - order.transactionDate.getTime();
        dates = { transactionDate, dueDate: new Date(transactionDate.getTime() + duration) };
    }

    const [updated] = await db.update(transactions)
        .set({
            ...data,
            ...dates,
            ...(data.isPaid !== undefined ? { paidDate: data.isPaid ? new Date() : null } : {}),
            updatedBy: adminId,
            updatedDate: new Date(),
            ...(data.status === 2 ? { deletedBy: adminId, deletedDate: new Date() } : {}),
        })
        .where(eq(transactions.transactionsId, id))
        .returning();
    if (!updated) throw new AppError(404, "Data not found");
    return updated;
};

export const updateReceipt = async (id: number, body: unknown, adminId: number) => {
    const data = updateReceiptSchema.parse(body);
    const order = await getTransaction(id);
    if (!order) throw new AppError(404, "Data not found");

    const subtotal = order.transactionsItem.reduce((sum, i) => sum + Number(i.subtotal), 0);
    if (data.discount > subtotal) throw new AppError(400, "Discount is higher than the sub total");

    const total = subtotal - data.discount;
    const isPaid = data.paidAmount >= total;

    await db.update(transactions)
        .set({
            discount: String(data.discount),
            totalPrice: String(total),
            note: data.note || null,
            isPaid,
            paidDate: isPaid ? order.paidDate ?? new Date() : null,
            ...(isPaid ? {} : { paidAmount: String(data.paidAmount) }),
            updatedBy: adminId,
            updatedDate: new Date(),
        })
        .where(eq(transactions.transactionsId, id));

    return getTransaction(id);
};