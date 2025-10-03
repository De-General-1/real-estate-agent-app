import { Request, Response, NextFunction } from "express";
import { userService } from "../services/user.service";

export class AdminController {
  async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.getAllUsers();
      res.json(users);
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();