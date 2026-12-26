import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "@/database/drizzle/db";
import { user } from "@/database/drizzle/schema";
import { handleError } from "@/api/api.global";

export async function requireStaff(req: Request, res: Response, next: NextFunction) {
    let userId: number;
    try {
        const token = req.headers.authorization?.replace("Bearer ", "") ?? "";
        userId = (jwt.verify(token, process.env.JWT_SECRET!) as { userId: number }).userId;
    } catch {
        res.status(401).json({ message: "Please log in" });
        return;
    }

    try {
        // Ask the database, because the token may be days old
        const [account] = await db
            .select({ role: user.role, status: user.status })
            .from(user)
            .where(eq(user.userId, userId));

        if (!account || account.status !== 1) {
            res.status(401).json({ message: "Please log in" });
            return;
        }
        if (account.role === 2) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        res.locals.userId = userId;
        res.locals.role = account.role;
    } catch (error) {
        handleError(res, error);
        return;
    }
    next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
    if (res.locals.role !== 0) {
        res.status(403).json({ message: "Admins only" });
        return;
    }
    next();
}