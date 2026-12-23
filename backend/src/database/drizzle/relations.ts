import { relations } from "drizzle-orm";
import { user, service, perfume, transactions, transactionsItem, customer } from "./schema";

export const perfumeRelations = relations(perfume, ({ many }) => ({
    transactionsItem: many(transactionsItem),
}));

export const serviceRelations = relations(service, ({ many }) => ({
    transactionsItem: many(transactionsItem),
}));

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
    customer: one(customer, {
        fields: [transactions.customerId],
        references: [customer.customerId],
    }),
    transactionsItem: many(transactionsItem),
}));

export const transactionsItemRelations = relations(transactionsItem, ({ one }) => ({
    transactions: one(transactions, {
        fields: [transactionsItem.transactionsId],
        references: [transactions.transactionsId],
    }),
    service: one(service, {
        fields: [transactionsItem.serviceId],
        references: [service.serviceId],
    }),
    perfume: one(perfume, {
        fields: [transactionsItem.perfumeId],
        references: [perfume.perfumeId],
    }),
}));