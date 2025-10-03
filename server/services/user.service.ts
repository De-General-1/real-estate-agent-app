import { userRepository } from "../repositories/user.repository";
import { type User } from "@shared/schema";

export class UserService {
  async getUserById(id: string): Promise<User | undefined> {
    return await userRepository.findById(id);
  }

  async getAllUsers(): Promise<User[]> {
    return await userRepository.findAll();
  }
}

export const userService = new UserService();