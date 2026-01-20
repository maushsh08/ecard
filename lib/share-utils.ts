import * as Sharing from "expo-sharing";
import { Alert, Platform } from "react-native";

/**
 * 画像ファイルを共有
 * @param uri 共有する画像のURI
 * @param dialogTitle 共有ダイアログのタイトル
 */
export async function shareImage(uri: string, dialogTitle?: string): Promise<boolean> {
  try {
    // Web環境では共有機能が利用できない
    if (Platform.OS === "web") {
      Alert.alert(
        "共有機能について",
        "Web版では共有機能が利用できません。画像を保存してから手動で共有してください。"
      );
      return false;
    }

    // 共有機能が利用可能かチェック
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert("エラー", "このデバイスでは共有機能が利用できません。");
      return false;
    }

    // 画像を共有
    await Sharing.shareAsync(uri, {
      mimeType: "image/png",
      dialogTitle: dialogTitle || "電子名刺を共有",
      UTI: "public.png",
    });

    return true;
  } catch (error) {
    console.error("Failed to share image:", error);
    Alert.alert("エラー", "画像の共有に失敗しました。");
    return false;
  }
}

/**
 * 名刺画像を共有（保存済みファイルパスから）
 * @param filePath 保存済み画像のファイルパス
 */
export async function shareECardImage(filePath: string): Promise<boolean> {
  return shareImage(filePath, "電子名刺を共有");
}
