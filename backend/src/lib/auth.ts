import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireStaff(req: Request, res: Response, next: NextFunction) {
    try {
        const token = req.headers.authorization?.replace("Bearer ", "") ?? "";
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number; role: number };
        if (payload.role === 2) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        res.locals.userId = payload.userId;
        next();
    } catch {
        res.status(401).json({ message: "Please log in" });
    }
}