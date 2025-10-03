import { db } from "../configuration/db";
import { users, type User, type InsertUser } from "@shared/schema";
import { eq, asc } from "drizzle-orm";

export class UserRepository {
  async findById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async create(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async findAll(): Promise<User[]> {
    return await db.select().from(users).orderBy(asc(users.createdAt));
  }
}

export const userRepository = new UserRepository();