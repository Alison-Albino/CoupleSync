import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  date,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for express sessions
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Groups table - each couple/family has a group
export const groups = pgTable("groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  anniversaryDate: date("anniversary_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User accounts for login
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: varchar("password").notNull(),
  groupId: varchar("group_id").references(() => groups.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User profiles within a group (like Netflix profiles)
export const profiles = pgTable("profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name").notNull(),
  avatar: varchar("avatar").default("👤"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Events table for calendar functionality
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  profileId: varchar("profile_id").references(() => profiles.id, { onDelete: "set null" }),
  title: varchar("title").notNull(),
  description: text("description"),
  date: date("date").notNull(),
  time: varchar("time"),
  category: varchar("category").notNull().default("anniversary"), // anniversary, date-night, special-moment, travel
  isRecurring: boolean("is_recurring").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Lists table for shared lists
export const lists = pgTable("lists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  profileId: varchar("profile_id").references(() => profiles.id, { onDelete: "set null" }),
  title: varchar("title").notNull(),
  description: text("description"),
  category: varchar("category").notNull().default("custom"), // travel, date-ideas, goals, shopping, custom
  createdAt: timestamp("created_at").defaultNow(),
});

// List items table
export const listItems = pgTable("list_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  listId: varchar("list_id").notNull().references(() => lists.id, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  description: text("description"),
  isCompleted: boolean("is_completed").default(false),
  targetValue: varchar("target_value"), // for goals like "$50,000"
  currentValue: varchar("current_value"), // for tracking progress
  createdAt: timestamp("created_at").defaultNow(),
});

// Messages table for chat functionality
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  profileId: varchar("profile_id").references(() => profiles.id, { onDelete: "set null" }),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const groupsRelations = relations(groups, ({ many }) => ({
  users: many(users),
  profiles: many(profiles),
  events: many(events),
  lists: many(lists),
  messages: many(messages),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  group: one(groups, {
    fields: [users.groupId],
    references: [groups.id],
  }),
  profiles: many(profiles),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  group: one(groups, {
    fields: [profiles.groupId],
    references: [groups.id],
  }),
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
  events: many(events),
  lists: many(lists),
  messages: many(messages),
}));

export const eventsRelations = relations(events, ({ one }) => ({
  group: one(groups, {
    fields: [events.groupId],
    references: [groups.id],
  }),
  profile: one(profiles, {
    fields: [events.profileId],
    references: [profiles.id],
  }),
}));

export const listsRelations = relations(lists, ({ one, many }) => ({
  group: one(groups, {
    fields: [lists.groupId],
    references: [groups.id],
  }),
  profile: one(profiles, {
    fields: [lists.profileId],
    references: [profiles.id],
  }),
  items: many(listItems),
}));

export const listItemsRelations = relations(listItems, ({ one }) => ({
  list: one(lists, {
    fields: [listItems.listId],
    references: [lists.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  group: one(groups, {
    fields: [messages.groupId],
    references: [groups.id],
  }),
  profile: one(profiles, {
    fields: [messages.profileId],
    references: [profiles.id],
  }),
}));

// Schema types
export type Group = typeof groups.$inferSelect;
export type InsertGroup = typeof groups.$inferInsert;

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  groupId: true,
  profileId: true,
  createdAt: true,
});
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type Event = typeof events.$inferSelect;

export const insertListSchema = createInsertSchema(lists).omit({
  id: true,
  groupId: true,
  profileId: true,
  createdAt: true,
});
export type InsertList = z.infer<typeof insertListSchema>;
export type List = typeof lists.$inferSelect;

export const insertListItemSchema = createInsertSchema(listItems).omit({
  id: true,
  listId: true,
  createdAt: true,
});
export type InsertListItem = z.infer<typeof insertListItemSchema>;
export type ListItem = typeof listItems.$inferSelect;

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  groupId: true,
  profileId: true,
  createdAt: true,
});
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type Message = typeof messages.$inferSelect;

// Login and registration schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});
export type LoginData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  groupName: z.string().min(1),
  profileName: z.string().min(1),
  avatar: z.string().optional(),
});
export type RegisterData = z.infer<typeof registerSchema>;

export const profileSchema = z.object({
  name: z.string().min(1),
  avatar: z.string().optional(),
});
export type ProfileData = z.infer<typeof profileSchema>;
