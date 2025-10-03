import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roleEnum = pgEnum("role", ["agent", "client", "admin"]);
export const licenseStatusEnum = pgEnum("license_status", ["pending", "approved", "rejected"]);
export const appointmentStatusEnum = pgEnum("appointment_status", ["scheduled", "completed", "cancelled"]);
export const propertyStatusEnum = pgEnum("property_status", ["draft", "active", "pending", "sold", "withdrawn"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: roleEnum("role").notNull().default("client"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const licenses = pgTable("licenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull().references(() => users.id),
  licenseNumber: text("license_number").notNull().unique(),
  issuingAuthority: text("issuing_authority").notNull(),
  issueDate: timestamp("issue_date").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  status: licenseStatusEnum("status").notNull().default("pending"),
  documentPath: text("document_path"),
  rejectionReason: text("rejection_reason"),
  submissionCount: integer("submission_count").default(1).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const properties = pgTable("properties", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  address: text("address").notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  squareFootage: integer("square_footage"),
  imageUrl: text("image_url"),
  status: propertyStatusEnum("status").notNull().default("draft"),
  statusChangedAt: timestamp("status_changed_at").defaultNow().notNull(),
  statusChangedBy: varchar("status_changed_by").references(() => users.id),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const availability = pgTable("availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agentId: varchar("agent_id").notNull().references(() => users.id),
  propertyId: varchar("property_id").notNull().references(() => properties.id),
  datetimeSlot: timestamp("datetime_slot").notNull(),
  isAvailable: boolean("is_available").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const propertyImages = pgTable("property_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  altText: text("alt_text"),
  displayOrder: integer("display_order").default(0).notNull(),
  isPrimary: boolean("is_primary").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const propertyStatusHistory = pgTable("property_status_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  propertyId: varchar("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  oldStatus: propertyStatusEnum("old_status"),
  newStatus: propertyStatusEnum("new_status").notNull(),
  changedBy: varchar("changed_by").notNull().references(() => users.id),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => users.id),
  propertyId: varchar("property_id").notNull().references(() => properties.id),
  agentId: varchar("agent_id").notNull().references(() => users.id),
  scheduledTime: timestamp("scheduled_time").notNull(),
  status: appointmentStatusEnum("status").notNull().default("scheduled"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  licenses: many(licenses),
  properties: many(properties),
  availability: many(availability),
  clientAppointments: many(appointments, { relationName: "clientAppointments" }),
  agentAppointments: many(appointments, { relationName: "agentAppointments" }),
}));

export const licensesRelations = relations(licenses, ({ one }) => ({
  agent: one(users, {
    fields: [licenses.agentId],
    references: [users.id],
  }),
}));

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  agent: one(users, {
    fields: [properties.agentId],
    references: [users.id],
  }),
  statusChangedByUser: one(users, {
    fields: [properties.statusChangedBy],
    references: [users.id],
  }),
  images: many(propertyImages),
  availability: many(availability),
  appointments: many(appointments),
  statusHistory: many(propertyStatusHistory),
}));

export const propertyStatusHistoryRelations = relations(propertyStatusHistory, ({ one }) => ({
  property: one(properties, {
    fields: [propertyStatusHistory.propertyId],
    references: [properties.id],
  }),
  changedByUser: one(users, {
    fields: [propertyStatusHistory.changedBy],
    references: [users.id],
  }),
}));

export const propertyImagesRelations = relations(propertyImages, ({ one }) => ({
  property: one(properties, {
    fields: [propertyImages.propertyId],
    references: [properties.id],
  }),
}));

export const availabilityRelations = relations(availability, ({ one }) => ({
  agent: one(users, {
    fields: [availability.agentId],
    references: [users.id],
  }),
  property: one(properties, {
    fields: [availability.propertyId],
    references: [properties.id],
  }),
}));

export const appointmentsRelations = relations(appointments, ({ one }) => ({
  client: one(users, {
    fields: [appointments.clientId],
    references: [users.id],
    relationName: "clientAppointments",
  }),
  agent: one(users, {
    fields: [appointments.agentId],
    references: [users.id],
    relationName: "agentAppointments",
  }),
  property: one(properties, {
    fields: [appointments.propertyId],
    references: [properties.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertLicenseSchema = createInsertSchema(licenses).omit({
  id: true,
  createdAt: true,
});

// License submission schema for API (excludes agentId, handles date strings)
export const licenseSubmissionSchema = createInsertSchema(licenses).omit({
  id: true,
  agentId: true,
  createdAt: true,
  status: true,
  submissionCount: true,
}).extend({
  issueDate: z.string().transform(str => new Date(str)),
  expiryDate: z.string().transform(str => new Date(str)),
  documentPath: z.string().nullable().optional(),
});

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  createdAt: true,
});

export const insertAvailabilitySchema = createInsertSchema(availability).omit({
  id: true,
  createdAt: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
});

export const insertPropertyImageSchema = createInsertSchema(propertyImages).omit({
  id: true,
  createdAt: true,
});

export const insertPropertyStatusHistorySchema = createInsertSchema(propertyStatusHistory).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type License = typeof licenses.$inferSelect;
export type InsertLicense = z.infer<typeof insertLicenseSchema>;
export type LicenseSubmission = z.infer<typeof licenseSubmissionSchema>;
export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Availability = typeof availability.$inferSelect;
export type InsertAvailability = z.infer<typeof insertAvailabilitySchema>;
export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type PropertyImage = typeof propertyImages.$inferSelect;
export type InsertPropertyImage = z.infer<typeof insertPropertyImageSchema>;
export type PropertyStatusHistory = typeof propertyStatusHistory.$inferSelect;
export type InsertPropertyStatusHistory = z.infer<typeof insertPropertyStatusHistorySchema>;
export type PropertyStatus = typeof propertyStatusEnum.enumValues[number];
