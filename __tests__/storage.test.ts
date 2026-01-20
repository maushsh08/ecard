import { describe, it, expect, beforeEach, vi } from "vitest";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ECardData } from "@/types/ecard";
import {
  getAllECards,
  saveECard,
  deleteECard,
  saveCurrentECard,
  getCurrentECard,
  clearCurrentECard,
} from "@/lib/storage";

// AsyncStorageをモック
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe("Storage Functions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllECards", () => {
    it("should return empty array when no data exists", async () => {
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);
      const result = await getAllECards();
      expect(result).toEqual([]);
    });

    it("should return parsed e-cards data", async () => {
      const mockData: ECardData[] = [
        {
          id: "1",
          name: "Test User",
          title: "Engineer",
          company: "Test Corp",
          email: "test@example.com",
          phone: "123-456-7890",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockData));
      const result = await getAllECards();
      expect(result).toEqual(mockData);
    });
  });

  describe("saveECard", () => {
    it("should add new card to storage", async () => {
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);
      const newCard: ECardData = {
        id: "1",
        name: "Test User",
        title: "Engineer",
        company: "Test Corp",
        email: "test@example.com",
        phone: "123-456-7890",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      await saveECard(newCard);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "@ecard_data",
        JSON.stringify([newCard])
      );
    });

    it("should update existing card in storage", async () => {
      const existingCard: ECardData = {
        id: "1",
        name: "Old Name",
        title: "Engineer",
        company: "Test Corp",
        email: "test@example.com",
        phone: "123-456-7890",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(
        JSON.stringify([existingCard])
      );

      const updatedCard: ECardData = {
        ...existingCard,
        name: "New Name",
        updatedAt: Date.now(),
      };

      await saveECard(updatedCard);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "@ecard_data",
        JSON.stringify([updatedCard])
      );
    });
  });

  describe("deleteECard", () => {
    it("should remove card from storage", async () => {
      const cards: ECardData[] = [
        {
          id: "1",
          name: "Test User 1",
          title: "Engineer",
          company: "Test Corp",
          email: "test1@example.com",
          phone: "123-456-7890",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
        {
          id: "2",
          name: "Test User 2",
          title: "Designer",
          company: "Test Corp",
          email: "test2@example.com",
          phone: "123-456-7891",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(cards));

      await deleteECard("1");

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "@ecard_data",
        JSON.stringify([cards[1]])
      );
    });
  });

  describe("getCurrentECard", () => {
    it("should return null when no current card exists", async () => {
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);
      const result = await getCurrentECard();
      expect(result).toBeNull();
    });

    it("should return current card data", async () => {
      const mockData = {
        name: "Test User",
        title: "Engineer",
        company: "Test Corp",
        email: "test@example.com",
      };
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(JSON.stringify(mockData));
      const result = await getCurrentECard();
      expect(result).toEqual(mockData);
    });
  });

  describe("saveCurrentECard", () => {
    it("should save current card data", async () => {
      const cardData = {
        name: "Test User",
        title: "Engineer",
      };

      await saveCurrentECard(cardData);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        "@current_ecard",
        JSON.stringify(cardData)
      );
    });
  });

  describe("clearCurrentECard", () => {
    it("should remove current card data", async () => {
      await clearCurrentECard();
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith("@current_ecard");
    });
  });
});
