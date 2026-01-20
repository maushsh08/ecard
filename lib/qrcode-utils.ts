import type { ECardFormData } from "@/types/ecard";

/**
 * vCard形式の連絡先データを生成
 * vCard 3.0仕様に準拠
 */
export function generateVCard(data: ECardFormData): string {
  const lines: string[] = [
    "BEGIN:VCARD",
    "VERSION:3.0",
  ];

  // 氏名 (必須)
  if (data.name) {
    // FN: フルネーム
    lines.push(`FN:${data.name}`);
    // N: 姓;名;ミドルネーム;プレフィックス;サフィックス
    lines.push(`N:${data.name};;;;`);
  }

  // 役職
  if (data.title) {
    lines.push(`TITLE:${data.title}`);
  }

  // 会社名
  if (data.company) {
    lines.push(`ORG:${data.company}`);
  }

  // メールアドレス
  if (data.email) {
    lines.push(`EMAIL;TYPE=INTERNET,WORK:${data.email}`);
  }

  // 電話番号
  if (data.phone) {
    // 電話番号から記号を除去
    const cleanPhone = data.phone.replace(/[^0-9+]/g, "");
    lines.push(`TEL;TYPE=WORK,VOICE:${cleanPhone}`);
  }

  // LinkedIn URL
  if (data.linkedin) {
    lines.push(`URL;TYPE=LinkedIn:${data.linkedin}`);
  }

  // ポートフォリオ URL
  if (data.portfolio) {
    lines.push(`URL;TYPE=Portfolio:${data.portfolio}`);
  }

  // スキル・専門分野 (ノート欄に記載)
  if (data.skills) {
    lines.push(`NOTE:Skills: ${data.skills}`);
  }

  lines.push("END:VCARD");

  return lines.join("\n");
}

/**
 * QRコードのサイズを計算
 * 名刺のサイズに応じて適切なQRコードサイズを返す
 */
export function calculateQRCodeSize(cardWidth: number): number {
  // 名刺幅の約20%をQRコードサイズとする
  return Math.floor(cardWidth * 0.2);
}
