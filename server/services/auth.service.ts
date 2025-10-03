import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { userRepository } from "../repositories/user.repository";
import { type InsertUser, type User } from "@shared/schema";

const scryptAsync = promisify(scrypt);

export class AuthService {
  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${buf.toString("hex")}.${salt}`;
  }

  async comparePasswords(supplied: string, stored: string): Promise<boolean> {
    const [hashed, salt] = stored.split(".");
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
    return timingSafeEqual(hashedBuf, suppliedBuf);
  }

  async register(userData: InsertUser): Promise<User> {
    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error("User already exists");
    }

    if (userData.role === "admin") {
      throw new Error("Admin registration not allowed");
    }

    const hashedPassword = await this.hashPassword(userData.password);
    return await userRepository.create({
      ...userData,
      password: hashedPassword,
    });
  }

  async authenticate(email: string, password: string): Promise<User | null> {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await this.comparePasswords(password, user.password))) {
      return null;
    }
    return user;
  }
}

export const authService = new AuthService();