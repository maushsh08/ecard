/**
 * 電子名刺データの型定義
 */
export interface ECardData {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  linkedin?: string;
  portfolio?: string;
  skills?: string;
  photoUri?: string;
  createdAt: number;
  updatedAt: number;
}

/**
 * 電子名刺入力フォームの型定義
 */
export interface ECardFormData {
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  linkedin?: string;
  portfolio?: string;
  skills?: string;
  photoUri?: string;
}
