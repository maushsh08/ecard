import * as ImagePicker from "expo-image-picker";
import { Alert, Platform } from "react-native";

/**
 * カメラロールから画像を選択
 */
export async function pickImageFromLibrary(): Promise<string | null> {
  try {
    // パーミッションチェック
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "パーミッションエラー",
          "写真ライブラリへのアクセス許可が必要です。設定からアクセスを許可してください。"
        );
        return null;
      }
    }

    // 画像を選択
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error) {
    console.error("Failed to pick image:", error);
    Alert.alert("エラー", "画像の選択に失敗しました。");
    return null;
  }
}

/**
 * カメラで写真を撮影
 */
export async function takePictureWithCamera(): Promise<string | null> {
  try {
    // パーミッションチェック
    if (Platform.OS !== "web") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "パーミッションエラー",
          "カメラへのアクセス許可が必要です。設定からアクセスを許可してください。"
        );
        return null;
      }
    }

    // カメラで撮影
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) {
      return null;
    }

    return result.assets[0].uri;
  } catch (error) {
    console.error("Failed to take picture:", error);
    Alert.alert("エラー", "写真の撮影に失敗しました。");
    return null;
  }
}

/**
 * Web版用: HTML input要素で画像を選択
 */
export async function pickImageForWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    
    input.onchange = async (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      
      if (!file) {
        resolve(null);
        return;
      }
      
      // FileReaderでBase64に変換
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => {
        console.error("Failed to read file");
        resolve(null);
      };
      reader.readAsDataURL(file);
    };
    
    input.oncancel = () => {
      resolve(null);
    };
    
    input.click();
  });
}

/**
 * 画像選択方法を選ぶアクションシート
 */
export function showImagePickerOptions(
  onLibraryPick: () => void,
  onCameraPick: () => void
): void {
  if (Platform.OS === "web") {
    // Web版では直接ライブラリ選択のみ
    onLibraryPick();
    return;
  }
  
  Alert.alert(
    "プロフィール写真を選択",
    "写真の選択方法を選んでください",
    [
      {
        text: "カメラロールから選択",
        onPress: onLibraryPick,
      },
      {
        text: "カメラで撮影",
        onPress: onCameraPick,
      },
      {
        text: "キャンセル",
        style: "cancel",
      },
    ]
  );
}
