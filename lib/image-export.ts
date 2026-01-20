import { Platform, Alert } from "react-native";
import { captureRef } from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import type { ECardData } from "@/types/ecard";
import { saveECard } from "./storage";

/**
 * 電子名刺をキャプチャして画像として保存
 */
export async function captureAndSaveECard(
  viewRef: any,
  cardData: ECardData
): Promise<boolean> {
  try {
    // パーミッションチェック
    if (Platform.OS !== "web") {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "パーミッションエラー",
          "画像を保存するには、写真ライブラリへのアクセス許可が必要です。"
        );
        return false;
      }
    }

    // Viewをキャプチャ
    const uri = await captureRef(viewRef, {
      format: "png",
      quality: 1,
      result: "tmpfile",
    });

    // プラットフォーム別の保存処理
    if (Platform.OS === "web") {
      // Web: ダウンロード
      const link = document.createElement("a");
      link.href = uri;
      link.download = `ecard_${cardData.name}_${Date.now()}.png`;
      link.click();
    } else {
      // iOS/Android: メディアライブラリに保存
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync("E-Cards", asset, false);
    }

    // データベースに保存
    await saveECard(cardData);

    return true;
  } catch (error) {
    console.error("Failed to capture and save e-card:", error);
    Alert.alert("保存エラー", "画像の保存に失敗しました。もう一度お試しください。");
    return false;
  }
}

/**
 * 電子名刺を共有
 */
export async function shareECard(viewRef: any): Promise<void> {
  try {
    // Viewをキャプチャ
    const uri = await captureRef(viewRef, {
      format: "png",
      quality: 1,
      result: "tmpfile",
    });

    // 共有可能かチェック
    const isAvailable = await Sharing.isAvailableAsync();
    if (!isAvailable) {
      Alert.alert("共有エラー", "このデバイスでは共有機能が利用できません。");
      return;
    }

    // 共有
    await Sharing.shareAsync(uri, {
      mimeType: "image/png",
      dialogTitle: "電子名刺を共有",
    });
  } catch (error) {
    console.error("Failed to share e-card:", error);
    Alert.alert("共有エラー", "画像の共有に失敗しました。");
  }
}
