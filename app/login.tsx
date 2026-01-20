import { View, Text, TouchableOpacity, ActivityIndicator, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { getLoginUrl } from "@/constants/oauth";
import { useEffect } from "react";

/**
 * ログイン画面
 */
export default function LoginScreen() {
  const colors = useColors();
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  // 既にログイン済みの場合はホーム画面にリダイレクト
  useEffect(() => {
    if (isAuthenticated && !loading) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, loading, router]);

  const handleLogin = async () => {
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
      console.error("Login failed:", error);
    }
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
            職務経歴から電子名刺を自動生成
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
            ログインして始める
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted, lineHeight: 20 }}>
            ログインすると、あなた専用の電子名刺を作成・保存・共有できます。作成した名刺はクラウドに保存され、どのデバイスからでもアクセス可能です。
          </Text>
        </View>

        {/* ログインボタン */}
        <TouchableOpacity
          onPress={handleLogin}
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
            ログイン
          </Text>
        </TouchableOpacity>

        {/* 会員登録リンク */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontSize: 14, color: colors.muted }}>
            まだ会員登録していない方は
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/signup")}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: colors.primary }}>
              会員登録はこちら
            </Text>
          </TouchableOpacity>
        </View>

        {/* フッター */}
        <Text style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}>
          ログインすることで、利用規約とプライバシーポリシーに同意したものとみなされます
        </Text>
      </View>
    </ScreenContainer>
  );
}
