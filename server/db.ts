import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// 電子名刺関連のクエリ

import { and } from "drizzle-orm";
import { ecards, type InsertECard, type ECard } from "../drizzle/schema";

/**
 * ユーザーの電子名刺を全て取得
 */
export async function getUserECards(userId: number): Promise<ECard[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(ecards).where(eq(ecards.userId, userId));
}

/**
 * 電子名刺を作成
 */
export async function createECard(data: InsertECard): Promise<ECard | null> {
  const db = await getDb();
  if (!db) return null;
  
  const [card] = await db.insert(ecards).values(data).$returningId();
  const [created] = await db.select().from(ecards).where(eq(ecards.id, card.id));
  return created || null;
}

/**
 * 電子名刺を削除
 */
export async function deleteECard(cardId: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;
  
  await db
    .delete(ecards)
    .where(and(eq(ecards.id, cardId), eq(ecards.userId, userId)));
  return true;
}

/**
 * 電子名刺を更新
 */
export async function updateECard(
  cardId: number,
  userId: number,
  data: Partial<InsertECard>
): Promise<ECard | null> {
  const db = await getDb();
  if (!db) return null;
  
  await db
    .update(ecards)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(ecards.id, cardId), eq(ecards.userId, userId)));
  
  const [updated] = await db
    .select()
    .from(ecards)
    .where(and(eq(ecards.id, cardId), eq(ecards.userId, userId)));
  
  return updated || null;
}
