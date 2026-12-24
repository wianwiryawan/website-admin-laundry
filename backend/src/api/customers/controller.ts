import { Request, Response } from "express";
import * as service from "./service";
import { handleError } from "@/api/api.global";

export const list = async (req: Request, res: Response) => {
    try { res.json(await service.getCustomers()); }
    catch (error) { handleError(res, error); }
};

export const add = async (req: Request, res: Response) => {
    try { res.status(201).json(await service.addCustomer(req.body, res.locals.userId)); }
    catch (error) { handleError(res, error); }
};

export const edit = async (req: Request, res: Response) => {
    try { res.json(await service.updateCustomer(Number(req.params.id), req.body)); }
    catch (error) { handleError(res, error); }
};