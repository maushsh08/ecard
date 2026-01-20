import { useState } from "react";
import { ScrollView, Text, View, TouchableOpacity, Alert, Platform, ActivityIndicator } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { ECardPreview } from "@/components/ecard-preview";
import { useColors } from "@/hooks/use-colors";
import { shareECardImage } from "@/lib/share-utils";
import { trpc } from "@/lib/trpc";

/**
 * プロフィール画面 - 保存済み名刺一覧
 */
export default function ProfileScreen() {
  const colors = useColors();
  const { data: cards, isLoading } = trpc.ecards.list.useQuery();
  const deleteMutation = trpc.ecards.delete.useMutation();
  const utils = trpc.useUtils();

  const handleDelete = (cardId: number, cardName: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    Alert.alert(
      "名刺を削除",
      `「${cardName}」の名刺を削除しますか?`,
      [
        { text: "キャンセル", style: "cancel" },
        {
          text: "削除",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteMutation.mutateAsync({ id: cardId });
              
              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
              
              // キャッシュを無効化して最新データを取得
              utils.ecards.list.invalidate();
              
              Alert.alert("削除完了", "名刺を削除しました。");
            } catch (error) {
              console.error("Failed to delete card:", error);
              Alert.alert("エラー", "名刺の削除に失敗しました。");
            }
          },
        },
      ]
    );
  };

  const handleShare = async (card: any) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      await shareECardImage(card);
    } catch (error) {
      console.error("Failed to share card:", error);
      Alert.alert("エラー", "名刺の共有に失敗しました。");
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 16, fontSize: 14, color: colors.muted }}>
            読み込み中...
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 24 }}>
        {/* ヘッダー */}
        <View style={{ gap: 8, marginBottom: 24 }}>
          <Text style={{ fontSize: 28, fontWeight: "bold", color: colors.text }}>
            保存済み名刺
          </Text>
          <Text style={{ fontSize: 14, color: colors.muted }}>
            作成した電子名刺の一覧です
          </Text>
        </View>

        {/* 名刺一覧 */}
        {!cards || cards.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 64,
              gap: 16,
            }}
          >
            <Text style={{ fontSize: 48 }}>📇</Text>
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
              まだ名刺がありません
            </Text>
            <Text style={{ fontSize: 14, color: colors.muted, textAlign: "center" }}>
              「作成」タブから電子名刺を作成してください
            </Text>
          </View>
        ) : (
          <View style={{ gap: 24 }}>
            {cards.map((card) => (
              <View
                key={card.id}
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 16,
                  padding: 16,
                  gap: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                {/* 名刺プレビュー */}
                <View style={{ alignItems: "center" }}>
                  <ECardPreview
                    data={{
                      name: card.name,
                      title: card.title,
                      company: card.company,
                      email: card.email,
                      phone: card.phone || "",
                      linkedin: card.linkedin || "",
                      portfolio: card.portfolio || "",
                      skills: card.skills || "",
                      photoUri: card.photoUri || "",
                    }}
                  />
                </View>

                {/* 名刺情報 */}
                <View style={{ gap: 4 }}>
                  <Text style={{ fontSize: 18, fontWeight: "600", color: colors.text }}>
                    {card.name}
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.muted }}>
                    {card.title} @ {card.company}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.muted }}>
                    作成日: {new Date(card.createdAt).toLocaleDateString("ja-JP")}
                  </Text>
                </View>

                {/* アクションボタン */}
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleShare(card)}
                    style={{
                      flex: 1,
                      backgroundColor: colors.primary,
                      paddingVertical: 12,
                      borderRadius: 8,
                      alignItems: "center",
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={{ fontSize: 14, fontWeight: "600", color: "#FFFFFF" }}>
                      共有
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDelete(card.id, card.name)}
                    style={{
                      flex: 1,
                      backgroundColor: colors.surface,
                      borderWidth: 1,
                      borderColor: colors.error,
                      paddingVertical: 12,
                      borderRadius: 8,
                      alignItems: "center",
                    }}
                    activeOpacity={0.8}
                    disabled={deleteMutation.isPending}
                  >
                    {deleteMutation.isPending ? (
                      <ActivityIndicator size="small" color={colors.error} />
                    ) : (
                      <Text style={{ fontSize: 14, fontWeight: "600", color: colors.error }}>
                        削除
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
