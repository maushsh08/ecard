import { View, Text, TouchableOpacity, ActivityIndicator, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { getLoginUrl } from "@/constants/oauth";
import { useEffect } from "react";

/**
 * 会員登録画面
 */
export default function SignupScreen() {
  const colors = useColors();
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  // 既にログイン済みの場合はホーム画面にリダイレクト
  useEffect(() => {
    if (isAuthenticated && !loading) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, loading, router]);

  const handleSignup = async () => {
    try {
      const loginUrl = getLoginUrl();
      
      if (Platform.OS === "web") {
        // Web: OAuth URLにリダイレクト
        window.location.href = loginUrl;
      } else {
        // Native: WebBrowserでOAuth認証
        const result = await WebBrowser.openAuthSessionAsync(
          loginUrl,
          `${process.env.EXPO_PUBLIC_SCHEME}://oauth/callback`
        );

        if (result.type === "success") {
          // 認証成功後、ホーム画面にリダイレクト
          router.replace("/(tabs)");
        }
      }
    } catch (error) {
      console.error("Signup failed:", error);
    }
  };

  const handleBackToLogin = () => {
    router.back();
  };

  if (loading) {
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
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 32,
          gap: 32,
        }}
      >
        {/* ロゴ・タイトル */}
        <View style={{ alignItems: "center", gap: 16 }}>
          <Text style={{ fontSize: 48 }}>💼</Text>
          <Text style={{ fontSize: 32, fontWeight: "bold", color: colors.text }}>
            E-Card
          </Text>
          <Text style={{ fontSize: 16, color: colors.muted, textAlign: "center" }}>
            アカウントを作成して始める
          </Text>
        </View>

        {/* 説明 */}
        <View
          style={{
            backgroundColor: colors.surface,
            padding: 24,
            borderRadius: 16,
            gap: 12,
            width: "100%",
            maxWidth: 400,
          }}
        >
          <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
            会員登録のメリット
          </Text>
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Text style={{ fontSize: 14, color: colors.text }}>✓</Text>
              <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 20, flex: 1 }}>
                無制限に電子名刺を作成・保存
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Text style={{ fontSize: 14, color: colors.text }}>✓</Text>
              <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 20, flex: 1 }}>
                クラウド同期で複数デバイスからアクセス
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Text style={{ fontSize: 14, color: colors.text }}>✓</Text>
              <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 20, flex: 1 }}>
                QRコード付き名刺で簡単に連絡先交換
              </Text>
            </View>
            <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
              <Text style={{ fontSize: 14, color: colors.text }}>✓</Text>
              <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 20, flex: 1 }}>
                プロフィール写真でパーソナルな名刺を作成
              </Text>
            </View>
          </View>
        </View>

        {/* 会員登録ボタン */}
        <TouchableOpacity
          onPress={handleSignup}
          style={{
            backgroundColor: colors.primary,
            paddingVertical: 16,
            paddingHorizontal: 48,
            borderRadius: 12,
            width: "100%",
            maxWidth: 400,
            alignItems: "center",
          }}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: 16, fontWeight: "600", color: "#FFFFFF" }}>
            無料で会員登録
          </Text>
        </TouchableOpacity>

        {/* ログインリンク */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 14, color: colors.muted }}>
            すでにアカウントをお持ちですか?
          </Text>
          <TouchableOpacity onPress={handleBackToLogin} activeOpacity={0.7}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: colors.primary }}>
              ログイン
            </Text>
          </TouchableOpacity>
        </View>

        {/* フッター */}
        <Text style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}>
          会員登録することで、利用規約とプライバシーポリシーに同意したものとみなされます
        </Text>
      </View>
    </ScreenContainer>
  );
}
