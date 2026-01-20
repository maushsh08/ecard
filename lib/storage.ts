import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ECardData } from "@/types/ecard";

const STORAGE_KEY = "@ecard_data";
const CURRENT_CARD_KEY = "@current_ecard";

/**
 * すべての保存済み電子名刺を取得
 */
export async function getAllECards(): Promise<ECardData[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load e-cards:", error);
    return [];
  }
}

/**
 * 電子名刺を保存
 */
export async function saveECard(card: ECardData): Promise<void> {
  try {
    const cards = await getAllECards();
    const existingIndex = cards.findIndex((c) => c.id === card.id);
    
    if (existingIndex >= 0) {
      cards[existingIndex] = card;
    } else {
      cards.unshift(card);
    }
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch (error) {
    console.error("Failed to save e-card:", error);
    throw error;
  }
}

/**
 * 電子名刺を削除
 */
export async function deleteECard(id: string): Promise<void> {
  try {
    const cards = await getAllECards();
    const filtered = cards.filter((c) => c.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Failed to delete e-card:", error);
    throw error;
  }
}

/**
 * 現在編集中の電子名刺データを保存
 */
export async function saveCurrentECard(card: Partial<ECardData>): Promise<void> {
  try {
    await AsyncStorage.setItem(CURRENT_CARD_KEY, JSON.stringify(card));
  } catch (error) {
    console.error("Failed to save current e-card:", error);
  }
}

/**
 * 現在編集中の電子名刺データを取得
 */
export async function getCurrentECard(): Promise<Partial<ECardData> | null> {
  try {
    const data = await AsyncStorage.getItem(CURRENT_CARD_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error("Failed to load current e-card:", error);
    return null;
  }
}

/**
 * 現在編集中の電子名刺データをクリア
 */
export async function clearCurrentECard(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CURRENT_CARD_KEY);
  } catch (error) {
    console.error("Failed to clear current e-card:", error);
  }
}
