import { useState, useRef, useEffect } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  Image,
  ActivityIndicator,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { ECardPreview } from "@/components/ecard-preview";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import type { ECardFormData, ECardData } from "@/types/ecard";
import { captureAndSaveECard } from "@/lib/image-export";
import { pickImageFromLibrary, takePictureWithCamera, showImagePickerOptions, pickImageForWeb } from "@/lib/image-picker-utils";
import { trpc } from "@/lib/trpc";
import { useRouter } from "expo-router";

/**
 * ホーム画面 - 電子名刺作成
 */
export default function HomeScreen() {
  const colors = useColors();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [formData, setFormData] = useState<ECardFormData>({
    name: "",
    title: "",
    company: "",
    email: "",
    phone: "",
    linkedin: "",
    portfolio: "",
    skills: "",
    photoUri: "",
  });

  const previewRef = useRef<View>(null);
  const createMutation = trpc.ecards.create.useMutation();
  const utils = trpc.useUtils();

  // ログアウト処理
  const handleLogout = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    Alert.alert(
      "ログアウト",
      "ログアウトしますか?",
      [
        { text: "キャンセル", style: "cancel" },
        {
          text: "ログアウト",
          style: "destructive",
          onPress: async () => {
            await logout();
            // ログアウト後にログイン画面にリダイレクト
            router.replace("/login");
          },
        },
      ]
    );
  };

  const handleInputChange = (field: keyof ECardFormData, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const handlePickImage = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    if (Platform.OS === "web") {
      // Web版: HTML inputで画像選択
      const uri = await pickImageForWeb();
      if (uri) {
        setFormData({ ...formData, photoUri: uri });
      }
    } else {
      // Native版: アクションシートで選択
      showImagePickerOptions(
        async () => {
          const uri = await pickImageFromLibrary();
          if (uri) {
            setFormData({ ...formData, photoUri: uri });
          }
        },
        async () => {
          const uri = await takePictureWithCamera();
          if (uri) {
            setFormData({ ...formData, photoUri: uri });
          }
        }
      );
    }
  };

  const handleRemovePhoto = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setFormData({ ...formData, photoUri: "" });
  };

  const handleSaveImage = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    // 必須フィールドのチェック
    if (!formData.name || !formData.title || !formData.company || !formData.email) {
      Alert.alert("入力エラー", "氏名、役職、会社名、メールアドレスは必須項目です。");
      return;
    }

    try {
      // データベースに保存
      await createMutation.mutateAsync({
        name: formData.name,
        title: formData.title,
        company: formData.company,
        email: formData.email,
        phone: formData.phone || undefined,
        linkedin: formData.linkedin || undefined,
        portfolio: formData.portfolio || undefined,
        skills: formData.skills || undefined,
        photoUri: formData.photoUri || undefined,
      });

      // 電子名刺データを作成
      const cardData: ECardData = {
        id: Date.now().toString(),
        ...formData,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      // 画像をキャプチャして保存
      const success = await captureAndSaveECard(previewRef, cardData);
      
      if (success) {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        
        // キャッシュを無効化して最新データを取得
        utils.ecards.list.invalidate();
        
        // 保存後に共有オプションを表示
        Alert.alert(
          "保存完了",
          "電子名刺が画像として保存されました。\n「保存済み」タブで確認できます。",
          [
            {
              text: "閉じる",
              style: "cancel",
            },
            {
              text: "共有する",
              onPress: () => {
                Alert.alert(
                  "共有方法",
                  "「保存済み」タブから名刺を選択して共有ボタンをタップしてください。"
                );
              },
            },
          ]
        );

        // フォームをリセット
        setFormData({
          name: "",
          title: "",
          company: "",
          email: "",
          phone: "",
          linkedin: "",
          portfolio: "",
          skills: "",
          photoUri: "",
        });
      }
    } catch (error) {
      console.error("Failed to save card:", error);
      Alert.alert("エラー", "名刺の保存に失敗しました。");
    }
  };

  if (!user) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 24 }}>
        {/* ヘッダー */}
        <View style={{ gap: 8, marginBottom: 24 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 28, fontWeight: "bold", color: colors.text }}>
              電子名刺を作成
            </Text>
            <TouchableOpacity
              onPress={handleLogout}
              style={{
                backgroundColor: colors.surface,
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 8,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                ログアウト
              </Text>
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 14, color: colors.muted }}>
            職務経歴を入力すると、自動的に電子名刺が生成されます
          </Text>
        </View>

        {/* 名刺プレビュー */}
        <View style={{ alignItems: "center", marginBottom: 24 }}>
          <ECardPreview ref={previewRef} data={formData} />
        </View>

        {/* 入力フォーム */}
        <View style={{ gap: 16 }}>
          {/* プロフィール写真 */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 18, fontWeight: "600", color: colors.text }}>
              プロフィール写真
            </Text>
            <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
              {formData.photoUri ? (
                <>
                  <View
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: 40,
                      overflow: "hidden",
                      borderWidth: 2,
                      borderColor: colors.primary,
                    }}
                  >
                    <Image
                      source={{ uri: formData.photoUri }}
                      style={{ width: "100%", height: "100%" }}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 8 }}>
                    <TouchableOpacity
                      onPress={handlePickImage}
                      style={{
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.border,
                        paddingVertical: 10,
                        paddingHorizontal: 16,
                        borderRadius: 8,
                        alignItems: "center",
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                        写真を変更
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleRemovePhoto}
                      style={{
                        backgroundColor: colors.surface,
                        borderWidth: 1,
                        borderColor: colors.error,
                        paddingVertical: 10,
                        paddingHorizontal: 16,
                        borderRadius: 8,
                        alignItems: "center",
                      }}
                      activeOpacity={0.8}
                    >
                      <Text style={{ fontSize: 14, fontWeight: "500", color: colors.error }}>
                        写真を削除
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <TouchableOpacity
                  onPress={handlePickImage}
                  style={{
                    flex: 1,
                    backgroundColor: colors.surface,
                    borderWidth: 2,
                    borderStyle: "dashed",
                    borderColor: colors.border,
                    paddingVertical: 32,
                    paddingHorizontal: 16,
                    borderRadius: 12,
                    alignItems: "center",
                    gap: 8,
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize: 40, color: colors.muted }}>📷</Text>
                  <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                    写真を選択
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}>
                    カメラロールから選択またはカメラで撮影
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* 基本情報 */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 18, fontWeight: "600", color: colors.text }}>
              基本情報
            </Text>
            
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                氏名 *
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="山田 太郎"
                placeholderTextColor={colors.muted}
                value={formData.name}
                onChangeText={(text) => handleInputChange("name", text)}
              />
            </View>

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                役職 *
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="シニアエンジニア"
                placeholderTextColor={colors.muted}
                value={formData.title}
                onChangeText={(text) => handleInputChange("title", text)}
              />
            </View>

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                会社名 *
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="株式会社サンプル"
                placeholderTextColor={colors.muted}
                value={formData.company}
                onChangeText={(text) => handleInputChange("company", text)}
              />
            </View>
          </View>

          {/* 連絡先 */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 18, fontWeight: "600", color: colors.text }}>
              連絡先
            </Text>
            
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                メールアドレス *
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="taro@example.com"
                placeholderTextColor={colors.muted}
                value={formData.email}
                onChangeText={(text) => handleInputChange("email", text)}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                電話番号
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="090-1234-5678"
                placeholderTextColor={colors.muted}
                value={formData.phone}
                onChangeText={(text) => handleInputChange("phone", text)}
                keyboardType="phone-pad"
              />
            </View>

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                LinkedIn
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="linkedin.com/in/yourname"
                placeholderTextColor={colors.muted}
                value={formData.linkedin}
                onChangeText={(text) => handleInputChange("linkedin", text)}
                autoCapitalize="none"
              />
            </View>

            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text }}>
                ポートフォリオ
              </Text>
              <TextInput
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="https://yourportfolio.com"
                placeholderTextColor={colors.muted}
                value={formData.portfolio}
                onChangeText={(text) => handleInputChange("portfolio", text)}
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* スキル */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 18, fontWeight: "600", color: colors.text }}>
              スキル
            </Text>
            <TextInput
              style={{
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 16,
                fontSize: 16,
                color: colors.text,
                minHeight: 80,
              }}
              placeholder="React, TypeScript, Node.js"
              placeholderTextColor={colors.muted}
              value={formData.skills}
              onChangeText={(text) => handleInputChange("skills", text)}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* 保存ボタン */}
          <TouchableOpacity
            onPress={handleSaveImage}
            style={{
              backgroundColor: colors.primary,
              paddingVertical: 16,
              borderRadius: 12,
              alignItems: "center",
              marginTop: 8,
            }}
            activeOpacity={0.8}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ fontSize: 16, fontWeight: "600", color: "#FFFFFF" }}>
                画像として保存
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
