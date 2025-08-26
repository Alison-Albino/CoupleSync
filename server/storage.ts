import {
  users,
  groups,
  profiles,
  events,
  lists,
  listItems,
  messages,
  type User,
  type InsertUser,
  type Group,
  type InsertGroup,
  type Profile,
  type InsertProfile,
  type Event,
  type InsertEvent,
  type List,
  type InsertList,
  type ListItem,
  type InsertListItem,
  type Message,
  type InsertMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUser(id: string): Promise<User | undefined>;
  
  // Group operations
  createGroup(group: InsertGroup): Promise<Group>;
  getGroup(id: string): Promise<Group | undefined>;
  
  // Profile operations
  getProfiles(groupId: string): Promise<Profile[]>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  getProfile(id: string): Promise<Profile | undefined>;
  updateProfile(profileId: string, profile: Partial<InsertProfile>): Promise<Profile | undefined>;
  
  // Event operations
  getEvents(groupId: string): Promise<Event[]>;
  createEvent(groupId: string, profileId: string | null, event: InsertEvent): Promise<Event>;
  updateEvent(eventId: string, groupId: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(eventId: string, groupId: string): Promise<boolean>;
  
  // List operations
  getLists(groupId: string): Promise<(List & { items: ListItem[] })[]>;
  createList(groupId: string, profileId: string | null, list: InsertList): Promise<List>;
  updateList(listId: string, groupId: string, list: Partial<InsertList>): Promise<List | undefined>;
  deleteList(listId: string, groupId: string): Promise<boolean>;
  
  // List item operations
  getListItems(listId: string): Promise<ListItem[]>;
  createListItem(listId: string, item: InsertListItem): Promise<ListItem>;
  updateListItem(itemId: string, item: Partial<InsertListItem>): Promise<ListItem | undefined>;
  deleteListItem(itemId: string): Promise<boolean>;
  
  // Message operations
  getMessages(groupId: string): Promise<Message[]>;
  createMessage(groupId: string, profileId: string | null, message: InsertMessage): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db
      .insert(users)
      .values(user)
      .returning();
    return newUser;
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  // Group operations
  async createGroup(group: InsertGroup): Promise<Group> {
    const [newGroup] = await db
      .insert(groups)
      .values(group)
      .returning();
    return newGroup;
  }

  async getGroup(id: string): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group;
  }

  // Profile operations
  async getProfiles(groupId: string): Promise<Profile[]> {
    return await db
      .select()
      .from(profiles)
      .where(eq(profiles.groupId, groupId))
      .orderBy(desc(profiles.createdAt));
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const [newProfile] = await db
      .insert(profiles)
      .values(profile)
      .returning();
    return newProfile;
  }

  async getProfile(id: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, id));
    return profile;
  }

  async updateProfile(profileId: string, profile: Partial<InsertProfile>): Promise<Profile | undefined> {
    const [updatedProfile] = await db
      .update(profiles)
      .set(profile)
      .where(eq(profiles.id, profileId))
      .returning();
    return updatedProfile;
  }

  // Event operations
  async getEvents(groupId: string): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.groupId, groupId))
      .orderBy(desc(events.date));
  }

  async createEvent(groupId: string, profileId: string | null, event: InsertEvent): Promise<Event> {
    const [newEvent] = await db
      .insert(events)
      .values({ ...event, groupId, profileId })
      .returning();
    return newEvent;
  }

  async updateEvent(eventId: string, groupId: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updatedEvent] = await db
      .update(events)
      .set(event)
      .where(and(eq(events.id, eventId), eq(events.groupId, groupId)))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(eventId: string, groupId: string): Promise<boolean> {
    const result = await db
      .delete(events)
      .where(and(eq(events.id, eventId), eq(events.groupId, groupId)));
    return (result.rowCount ?? 0) > 0;
  }

  // List operations
  async getLists(groupId: string): Promise<(List & { items: ListItem[] })[]> {
    const groupLists = await db
      .select()
      .from(lists)
      .where(eq(lists.groupId, groupId))
      .orderBy(desc(lists.createdAt));

    const listsWithItems = await Promise.all(
      groupLists.map(async (list) => {
        const items = await this.getListItems(list.id);
        return { ...list, items };
      })
    );

    return listsWithItems;
  }

  async createList(groupId: string, profileId: string | null, list: InsertList): Promise<List> {
    const [newList] = await db
      .insert(lists)
      .values({ ...list, groupId, profileId })
      .returning();
    return newList;
  }

  async updateList(listId: string, groupId: string, list: Partial<InsertList>): Promise<List | undefined> {
    const [updatedList] = await db
      .update(lists)
      .set(list)
      .where(and(eq(lists.id, listId), eq(lists.groupId, groupId)))
      .returning();
    return updatedList;
  }

  async deleteList(listId: string, groupId: string): Promise<boolean> {
    const result = await db
      .delete(lists)
      .where(and(eq(lists.id, listId), eq(lists.groupId, groupId)));
    return (result.rowCount ?? 0) > 0;
  }

  // List item operations
  async getListItems(listId: string): Promise<ListItem[]> {
    return await db
      .select()
      .from(listItems)
      .where(eq(listItems.listId, listId))
      .orderBy(desc(listItems.createdAt));
  }

  async createListItem(listId: string, item: InsertListItem): Promise<ListItem> {
    const [newItem] = await db
      .insert(listItems)
      .values({ ...item, listId })
      .returning();
    return newItem;
  }

  async updateListItem(itemId: string, item: Partial<InsertListItem>): Promise<ListItem | undefined> {
    const [updatedItem] = await db
      .update(listItems)
      .set(item)
      .where(eq(listItems.id, itemId))
      .returning();
    return updatedItem;
  }

  async deleteListItem(itemId: string): Promise<boolean> {
    const result = await db
      .delete(listItems)
      .where(eq(listItems.id, itemId));
    return (result.rowCount ?? 0) > 0;
  }

  // Message operations
  async getMessages(groupId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.groupId, groupId))
      .orderBy(desc(messages.createdAt));
  }

  async createMessage(groupId: string, profileId: string | null, message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values({ ...message, groupId, profileId })
      .returning();
    return newMessage;
  }
}

export const storage = new DatabaseStorage();
