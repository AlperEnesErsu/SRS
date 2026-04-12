import { IconSymbol } from "@/components/ui/icon-symbol";
import { useRequisitionStore } from "@/src/store/requisitionStore";
import { theme } from "@/src/theme";
import { RequisitionStatus } from "@/src/types/procurement.types";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProcurementDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const requisitionId = Array.isArray(id) ? id[0] : id;

  const { requisitions, updateStatus } = useRequisitionStore();
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const requisition = requisitions.find((r) => r.id === requisitionId);

  if (!requisition) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <IconSymbol
              name="chevron.left"
              size={24}
              color={theme.colors.primary}
            />
            <Text style={styles.backText}>Geri</Text>
          </Pressable>
        </View>
        <Text style={styles.errorText}>Talep bulunamadı.</Text>
      </SafeAreaView>
    );
  }

  const steps: { status: RequisitionStatus; label: string; action: string }[] =
    [
      { status: "DRAFT", label: "Taslak", action: "Onaya Gönder" },
      { status: "PENDING", label: "Beklemede", action: "Ofis İncelemesine Al" },
      {
        status: "OFFICE_REVIEWING",
        label: "Ofis İncelemesinde",
        action: "Onayla",
      },
      { status: "APPROVED", label: "Onaylandı", action: "Siparişe Çevir" },
      {
        status: "ORDERED",
        label: "Sipariş Verildi",
        action: "Yolda Olarak İşaretle",
      },
      {
        status: "IN_TRANSIT",
        label: "Yolda",
        action: "Teslim Edildi Olarak İşaretle",
      },
      { status: "DELIVERED", label: "Teslim Alındı", action: "" },
    ];

  const currentStepIndex = steps.findIndex(
    (s) => s.status === requisition.status,
  );
  const isCompleted = currentStepIndex === steps.length - 1;

  const handleNextStep = () => {
    if (isCompleted || isUpdatingStatus) return;

    const nextStep = steps[currentStepIndex + 1];
    const confirmMessage = `Talebi '${nextStep.label}' aşamasına geçirmek istiyor musunuz?`;

    const applyStatusUpdate = () => {
      setIsUpdatingStatus(true);
      updateStatus(requisition.id, nextStep.status);
      Alert.alert("Başarılı", `Durum ${nextStep.label} olarak güncellendi.`);
      setIsUpdatingStatus(false);
    };

    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        const approved = window.confirm(confirmMessage);
        if (!approved) return;
      }
      applyStatusUpdate();
      return;
    }

    Alert.alert("Durum Güncelleme", confirmMessage, [
      { text: "İptal", style: "cancel" },
      {
        text: "Evet, İlerlet",
        onPress: applyStatusUpdate,
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <IconSymbol
            name="chevron.left"
            size={24}
            color={theme.colors.primary}
          />
          <Text style={styles.backText}>Geri Dön</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <Text style={styles.reqId}>{requisition.id}</Text>
          <Text style={styles.title}>{requisition.partName}</Text>
          <View style={styles.detailRow}>
            <Text style={styles.label}>İstenen Miktar:</Text>
            <Text style={styles.value}>{requisition.quantity} Adet</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Oluşturulma:</Text>
            <Text style={styles.value}>
              {new Date(requisition.createdAt).toLocaleString()}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Son Güncelleme:</Text>
            <Text style={styles.value}>
              {new Date(
                requisition.updatedAt ?? requisition.createdAt,
              ).toLocaleString()}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>İlerleme Durumu</Text>
        <View style={styles.progressContainer}>
          {steps.map((step, index) => {
            const isPassed = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            return (
              <View key={step.status} style={styles.stepRow}>
                <View
                  style={[
                    styles.dot,
                    isPassed && styles.dotPassed,
                    isCurrent && styles.dotCurrent,
                  ]}
                />
                <Text
                  style={[
                    styles.stepText,
                    isPassed && styles.stepTextPassed,
                    isCurrent && styles.stepTextCurrent,
                  ]}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
          {/* Timeline Line */}
          <View style={styles.timelineLine} />
        </View>

        {!isCompleted && (
          <Pressable
            style={[
              styles.actionBtn,
              isUpdatingStatus && styles.actionBtnDisabled,
              Platform.OS === "web" && ({ cursor: "pointer" } as any),
            ]}
            onPress={handleNextStep}
            disabled={isUpdatingStatus}
          >
            <Text style={styles.actionBtnText}>
              {isUpdatingStatus
                ? "Güncelleniyor..."
                : steps[currentStepIndex].action}
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    padding: theme.spacing.m,
    paddingTop: Platform.OS === "android" ? 40 : theme.spacing.m,
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backBtn: { flexDirection: "row", alignItems: "center" },
  backText: {
    color: theme.colors.primary,
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 4,
  },
  errorText: {
    textAlign: "center",
    marginTop: 50,
    color: theme.colors.textSecondary,
  },
  content: { padding: theme.spacing.m },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.medium,
  },
  reqId: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 4 },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: theme.colors.text,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f5f5f5",
  },
  label: { color: theme.colors.textSecondary, fontWeight: "500" },
  value: { fontWeight: "600", color: theme.colors.text },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    color: theme.colors.text,
  },
  progressContainer: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: 12,
    marginBottom: 24,
    paddingLeft: 30,
    position: "relative",
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    zIndex: 2,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#ddd",
    marginRight: 12,
    borderWidth: 2,
    borderColor: "#fff",
  },
  dotPassed: { backgroundColor: theme.colors.success },
  dotCurrent: {
    backgroundColor: theme.colors.primary,
    width: 18,
    height: 18,
    borderRadius: 9,
    marginLeft: -2,
    marginRight: 10,
  },
  stepText: { fontSize: 15, color: "#999" },
  stepTextPassed: { color: theme.colors.text, fontWeight: "500" },
  stepTextCurrent: {
    color: theme.colors.primary,
    fontWeight: "bold",
    fontSize: 16,
  },
  timelineLine: {
    position: "absolute",
    left: 36,
    top: 20,
    bottom: 40,
    width: 2,
    backgroundColor: "#eee",
    zIndex: 1,
  },
  actionBtn: {
    backgroundColor: theme.colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    ...theme.shadows.medium,
  },
  actionBtnDisabled: {
    opacity: 0.7,
  },
  actionBtnText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
