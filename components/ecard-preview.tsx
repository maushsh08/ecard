import { View, Text, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import QRCode from "react-native-qrcode-svg";
import type { ECardFormData } from "@/types/ecard";
import { forwardRef } from "react";
import { generateVCard, calculateQRCodeSize } from "@/lib/qrcode-utils";

interface ECardPreviewProps {
  data: ECardFormData;
}

/**
 * 電子名刺プレビューコンポーネント
 * 375x667ptのスマートフォンサイズで表示
 */
export const ECardPreview = forwardRef<View, ECardPreviewProps>(({ data }, ref) => {
  return (
    <View ref={ref} style={styles.container}>
      <LinearGradient
        colors={["#2563EB", "#1E40AF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {/* プロフィール写真 */}
        {data.photoUri && (
          <View style={styles.photoContainer}>
            <Image source={{ uri: data.photoUri }} style={styles.photo} />
          </View>
        )}

        <View style={styles.content}>
          {/* 名前 */}
          <Text style={styles.name}>{data.name || "氏名"}</Text>
          
          {/* 役職・会社 */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{data.title || "役職"}</Text>
            <Text style={styles.company}>{data.company || "会社名"}</Text>
          </View>

          {/* 区切り線 */}
          <View style={styles.divider} />

          {/* 連絡先情報 */}
          <View style={styles.contactSection}>
            {data.email && (
              <View style={styles.contactRow}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>{data.email}</Text>
              </View>
            )}
            
            {data.phone && (
              <View style={styles.contactRow}>
                <Text style={styles.contactLabel}>Phone</Text>
                <Text style={styles.contactValue}>{data.phone}</Text>
              </View>
            )}
            
            {data.linkedin && (
              <View style={styles.contactRow}>
                <Text style={styles.contactLabel}>LinkedIn</Text>
                <Text style={styles.contactValue} numberOfLines={1}>
                  {data.linkedin}
                </Text>
              </View>
            )}
            
            {data.portfolio && (
              <View style={styles.contactRow}>
                <Text style={styles.contactLabel}>Portfolio</Text>
                <Text style={styles.contactValue} numberOfLines={1}>
                  {data.portfolio}
                </Text>
              </View>
            )}
          </View>

          {/* スキル */}
          {data.skills && (
            <View style={styles.skillsSection}>
              <Text style={styles.skillsLabel}>Skills</Text>
              <Text style={styles.skillsText}>{data.skills}</Text>
            </View>
          )}
        </View>

        {/* QRコード */}
        {data.name && data.email && (
          <View style={styles.qrCodeContainer}>
            <QRCode
              value={generateVCard(data)}
              size={calculateQRCodeSize(375)}
              backgroundColor="white"
              color="#2563EB"
            />
          </View>
        )}
      </LinearGradient>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: 375,
    height: 667,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  gradient: {
    flex: 1,
    padding: 32,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  name: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  titleSection: {
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#F59E0B",
    marginBottom: 4,
  },
  company: {
    fontSize: 18,
    color: "#E0E7FF",
  },
  divider: {
    height: 2,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    marginBottom: 24,
  },
  contactSection: {
    gap: 12,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  contactLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F59E0B",
    width: 80,
  },
  contactValue: {
    fontSize: 14,
    color: "#FFFFFF",
    flex: 1,
  },
  skillsSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 2,
    borderTopColor: "rgba(255, 255, 255, 0.3)",
  },
  skillsLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#F59E0B",
    marginBottom: 8,
  },
  skillsText: {
    fontSize: 14,
    color: "#FFFFFF",
    lineHeight: 20,
  },
  qrCodeContainer: {
    position: "absolute",
    bottom: 24,
    right: 24,
    padding: 8,
    backgroundColor: "white",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  photoContainer: {
    position: "absolute",
    top: 24,
    left: 24,
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    backgroundColor: "white",
    borderWidth: 3,
    borderColor: "#F59E0B",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  photo: {
    width: "100%",
    height: "100%",
  },
});
