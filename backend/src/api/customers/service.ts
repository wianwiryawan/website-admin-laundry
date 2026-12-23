import { db } from "@/database/drizzle/db";
import { customer } from "@/database/drizzle/schema";
import { addCustomerSchema } from "./validation";

export const getCustomers = () => db.select().from(customer);

export const addCustomer = async (body: unknown, adminId: number) => {
    const data = addCustomerSchema.parse(body);
    const [created] = await db.insert(customer).values({ ...data, createdBy: adminId }).returning();
    return created;
};