import { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import { useAuth } from "@/hooks/use-auth";
import { View, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/use-colors";

/**
 * 認証ガード
 * 未ログインユーザーをログイン画面にリダイレクト
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const colors = useColors();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === "(tabs)";
    const inPublicPage = segments[0] === "login" || segments[0] === "signup";

    if (!isAuthenticated && inAuthGroup) {
      // 未ログインでタブ画面にいる場合、ログイン画面にリダイレクト
      router.replace("/login");
    } else if (isAuthenticated && inPublicPage) {
      // ログイン済みでログイン/会員登録画面にいる場合、ホーム画面にリダイレクト
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, loading, segments, router]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return <>{children}</>;
}
