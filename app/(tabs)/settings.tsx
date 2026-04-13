import { useCameraPermissions } from "expo-camera";
import React, { useMemo, useState } from "react";
import { Alert, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/src/components/Button";
import { theme } from "@/src/theme";

export default function SettingsTabScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [statusText, setStatusText] = useState("Durum bilinmiyor");

  const cameraStatus = useMemo(() => {
    if (!permission) return "Bilinmiyor";
    if (permission.granted) return "Verildi";
    if (permission.status === "denied") return "Reddedildi";
    return "Beklemede";
  }, [permission]);

  const openAppSettings = async () => {
    try {
      await Linking.openSettings();
      setStatusText("Uygulama ayarları açıldı.");
    } catch {
      Alert.alert("Hata", "Ayarlar açılamadı. Lütfen cihazdan manuel açın.");
      setStatusText("Ayarlar açılamadı.");
    }
  };

  const askCameraPermission = async () => {
    if (Platform.OS === "web" && !window.isSecureContext) {
      Alert.alert(
        "Bilgi",
        "Web kamera izni için güvenli bağlam gerekir (HTTPS/localhost).",
      );
      setStatusText("Web güvenli bağlam bekleniyor.");
      return;
    }

    try {
      const result = await requestPermission();
      if (result.granted) {
        setStatusText("Kamera izni verildi.");
        return;
      }
      setStatusText("Kamera izni verilmedi.");
      Alert.alert("Kamera İzni", "Kamera izni olmadan QR okutma çalışmaz.", [
        { text: "Tamam", style: "cancel" },
        { text: "Ayarlar", onPress: () => void openAppSettings() },
      ]);
    } catch {
      setStatusText("Kamera izin isteği başarısız.");
      Alert.alert("Hata", "Kamera izin isteği başarısız oldu.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Hızlı Ayarlar</Text>
        <Text style={styles.caption}>
          Kamera ve uygulama izinlerini buradan yönetebilirsiniz.
        </Text>

        <View style={styles.statusBox}>
          <Text style={styles.statusLabel}>Kamera İzni: {cameraStatus}</Text>
          <Text style={styles.statusText}>{statusText}</Text>
        </View>

        <Button
          title="Kamera İzni İste"
          onPress={() => void askCameraPermission()}
          style={styles.btn}
        />
        <Button
          title="Uygulama Ayarlarını Aç"
          variant="secondary"
          onPress={() => void openAppSettings()}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.m,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius,
    padding: theme.spacing.m,
    ...theme.shadows.subtle,
  },
  title: {
    ...theme.typography.title,
    marginBottom: theme.spacing.xs,
  },
  caption: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.m,
  },
  statusBox: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: 10,
    padding: theme.spacing.s,
    marginBottom: theme.spacing.m,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.text,
  },
  statusText: {
    marginTop: 4,
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  btn: {
    marginBottom: theme.spacing.s,
  },
});
