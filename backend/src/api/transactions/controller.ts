import { Request, Response } from "express";
import * as service from "./service";
import { handleError } from "@/api/api.global";

export const list = async (req: Request, res: Response) => {
    try { res.json(await service.getTransactions()); }
    catch (error) { handleError(res, error); }
};

export const getOne = async (req: Request, res: Response) => {
    try {
        const found = await service.getTransaction(Number(req.params.id));
        if (!found) { res.status(404).json({ message: "Data not found" }); return; }
        res.json(found);
    } catch (error) { handleError(res, error); }
};

export const add = async (req: Request, res: Response) => {
    try { res.status(201).json(await service.addTransaction(req.body, res.locals.userId)); }
    catch (error) { handleError(res, error); }
};

export const status = async (req: Request, res: Response) => {
    try { res.json(await service.updateStatus(Number(req.params.id), req.body, res.locals.userId)); }
    catch (error) { handleError(res, error); }
};

export const receipt = async (req: Request, res: Response) => {
    try { res.json(await service.updateReceipt(Number(req.params.id), req.body, res.locals.userId)); }
    catch (error) { handleError(res, error); }
};