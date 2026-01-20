import { describe, it, expect } from "vitest";
import { generateVCard, calculateQRCodeSize } from "@/lib/qrcode-utils";
import type { ECardFormData } from "@/types/ecard";

describe("QRCode Utils", () => {
  describe("generateVCard", () => {
    it("should generate valid vCard with all fields", () => {
      const data: ECardFormData = {
        name: "山田 太郎",
        title: "シニアエンジニア",
        company: "株式会社サンプル",
        email: "taro.yamada@example.com",
        phone: "090-1234-5678",
        linkedin: "https://linkedin.com/in/taroyamada",
        portfolio: "https://taroyamada.com",
        skills: "React Native, TypeScript, UI/UX Design",
      };

      const vcard = generateVCard(data);

      expect(vcard).toContain("BEGIN:VCARD");
      expect(vcard).toContain("VERSION:3.0");
      expect(vcard).toContain("FN:山田 太郎");
      expect(vcard).toContain("N:山田 太郎;;;;");
      expect(vcard).toContain("TITLE:シニアエンジニア");
      expect(vcard).toContain("ORG:株式会社サンプル");
      expect(vcard).toContain("EMAIL;TYPE=INTERNET,WORK:taro.yamada@example.com");
      expect(vcard).toContain("TEL;TYPE=WORK,VOICE:09012345678");
      expect(vcard).toContain("URL;TYPE=LinkedIn:https://linkedin.com/in/taroyamada");
      expect(vcard).toContain("URL;TYPE=Portfolio:https://taroyamada.com");
      expect(vcard).toContain("NOTE:Skills: React Native, TypeScript, UI/UX Design");
      expect(vcard).toContain("END:VCARD");
    });

    it("should generate vCard with required fields only", () => {
      const data: ECardFormData = {
        name: "山田 太郎",
        title: "エンジニア",
        company: "テスト株式会社",
        email: "test@example.com",
        phone: "",
      };

      const vcard = generateVCard(data);

      expect(vcard).toContain("BEGIN:VCARD");
      expect(vcard).toContain("FN:山田 太郎");
      expect(vcard).toContain("EMAIL;TYPE=INTERNET,WORK:test@example.com");
      expect(vcard).not.toContain("TEL");
      expect(vcard).not.toContain("URL;TYPE=LinkedIn");
      expect(vcard).not.toContain("URL;TYPE=Portfolio");
      expect(vcard).not.toContain("NOTE");
      expect(vcard).toContain("END:VCARD");
    });

    it("should clean phone number format", () => {
      const data: ECardFormData = {
        name: "Test User",
        title: "Engineer",
        company: "Test Corp",
        email: "test@example.com",
        phone: "090-1234-5678",
      };

      const vcard = generateVCard(data);

      expect(vcard).toContain("TEL;TYPE=WORK,VOICE:09012345678");
      expect(vcard).not.toContain("090-1234-5678");
    });

    it("should handle international phone numbers", () => {
      const data: ECardFormData = {
        name: "Test User",
        title: "Engineer",
        company: "Test Corp",
        email: "test@example.com",
        phone: "+81-90-1234-5678",
      };

      const vcard = generateVCard(data);

      expect(vcard).toContain("TEL;TYPE=WORK,VOICE:+819012345678");
    });
  });

  describe("calculateQRCodeSize", () => {
    it("should calculate QR code size as 20% of card width", () => {
      expect(calculateQRCodeSize(375)).toBe(75);
      expect(calculateQRCodeSize(500)).toBe(100);
      expect(calculateQRCodeSize(300)).toBe(60);
    });

    it("should return integer values", () => {
      const size = calculateQRCodeSize(377);
      expect(Number.isInteger(size)).toBe(true);
    });
  });
});
