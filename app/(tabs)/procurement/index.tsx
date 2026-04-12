import { IconSymbol } from "@/components/ui/icon-symbol";
import { useRequisitionStore } from "@/src/store/requisitionStore";
import { theme } from "@/src/theme";
import { Requisition } from "@/src/types/procurement.types";
import { useRouter } from "expo-router";
import React from "react";
import {
    FlatList,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProcurementScreen() {
  const router = useRouter();
  const requisitions = useRequisitionStore((state) => state.requisitions);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "#6b7280";
      case "PENDING":
        return "#f59e0b";
      case "OFFICE_REVIEWING":
        return "#3b82f6";
      case "APPROVED":
        return "#3b82f6";
      case "ORDERED":
        return "#8b5cf6";
      case "IN_TRANSIT":
        return "#6366f1";
      case "DELIVERED":
        return "#10b981";
      default:
        return "#000";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "DRAFT":
        return "Taslak";
      case "PENDING":
        return "Beklemede";
      case "OFFICE_REVIEWING":
        return "Ofis İncelemesinde";
      case "APPROVED":
        return "Onaylandı";
      case "ORDERED":
        return "Sipariş Verildi";
      case "IN_TRANSIT":
        return "Yolda";
      case "DELIVERED":
        return "Teslim Alındı";
      default:
        return status;
    }
  };

  const renderItem = React.useCallback(
    ({ item }: { item: Requisition }) => (
      <Pressable
        style={[
          styles.card,
          Platform.OS === "web" && ({ cursor: "pointer" } as any),
        ]}
        onPress={() => router.push(`/procurement/${item.id}` as any)}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.reqId}>{item.id}</Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) + "20" },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: getStatusColor(item.status) },
              ]}
            >
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        <Text style={styles.partName}>{item.partName}</Text>
        <Text style={styles.qty}>İstenen Miktar: {item.quantity} Adet</Text>
        <Text style={styles.qty}>PN: {item.partNumber}</Text>

        <View style={styles.footer}>
          <Text style={styles.date}>
            Oluşturulma: {new Date(item.createdAt).toLocaleDateString()}
          </Text>
          <IconSymbol
            name="chevron.right"
            size={20}
            color={theme.colors.textSecondary}
          />
        </View>
      </Pressable>
    ),
    [router],
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Satın Alma Takibi</Text>
      </View>

      <FlatList
        data={requisitions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 50 }}>
            Aktif satın alma talebi yok.
          </Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    padding: theme.spacing.m,
    paddingTop: Platform.OS === "android" ? 40 : theme.spacing.m,
  },
  title: { ...theme.typography.header, color: theme.colors.primaryDark },
  list: { padding: theme.spacing.m, paddingBottom: 100 },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: 12,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.m,
    ...theme.shadows.medium,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  reqId: { fontWeight: "bold", color: theme.colors.primary },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: "700" },
  partName: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  qty: { fontSize: 13, color: theme.colors.textSecondary, marginBottom: 12 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  },
  date: { fontSize: 12, color: theme.colors.textSecondary },
});
