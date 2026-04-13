import { IconSymbol } from "@/components/ui/icon-symbol";
import { mockInventory } from "@/src/data/mockInventory";
import { theme } from "@/src/theme";
import { InventoryItem } from "@/src/types/inventory.types";
import { useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InventoryScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [qrInput, setQrInput] = useState("");

  const totalParts = mockInventory.length;
  const criticalParts = useMemo(
    () =>
      mockInventory.filter((item) => item.quantity <= item.criticalLevel)
        .length,
    [],
  );

  const filteredItems = useMemo(
    () =>
      mockInventory.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [searchQuery],
  );

  const getItemLayout = (_data: unknown, index: number) => ({
    length: 170,
    offset: 170 * index,
    index,
  });

  const handleOpenByQr = () => {
    const normalized = qrInput.trim().toUpperCase();
    if (!normalized) {
      Alert.alert("Hata", "Lütfen QR kodu giriniz.");
      return;
    }

    const found = mockInventory.find(
      (item) =>
        item.qrCode.toUpperCase() === normalized ||
        item.partNumber.toUpperCase() === normalized,
    );

    if (!found) {
      Alert.alert("Bulunamadı", "Bu QR / seri koduna ait parça bulunamadı.");
      return;
    }

    router.push(`/inventory/${found.id}` as any);
  };

  const renderItem = useCallback(
    ({ item }: { item: InventoryItem }) => {
      const isCritical = item.quantity <= item.criticalLevel;

      return (
        <Pressable
          style={[
            styles.card,
            isCritical && styles.cardCritical,
            Platform.OS === "web" && ({ cursor: "pointer" } as any),
          ]}
          onPress={() => router.push(`/inventory/${item.id}` as any)}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.itemName}>{item.name}</Text>
            <View
              style={[
                styles.badge,
                isCritical ? styles.badgeDanger : styles.badgeSuccess,
              ]}
            >
              <Text style={styles.badgeText}>
                {isCritical ? "Kritik" : "Stokta"}
              </Text>
            </View>
          </View>

          <Text style={styles.itemRef}>
            PN: {item.partNumber} | Konum: {item.location}
          </Text>

          <View style={styles.quantityRow}>
            <Text style={styles.quantityText}>
              Mevcut:{" "}
              <Text style={isCritical ? styles.textDanger : undefined}>
                {item.quantity}
              </Text>
            </Text>
            <Text style={styles.quantityText}>Min: {item.criticalLevel}</Text>
          </View>

          <View style={styles.actionBtn}>
            <IconSymbol name="arrow.right" size={18} color="#fff" />
            <Text style={styles.actionBtnText}>Detayı Aç</Text>
          </View>
        </Pressable>
      );
    },
    [router],
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Depo Modulu</Text>
        <Text style={styles.title}>Stok Yönetimi</Text>
        <Text style={styles.subtitle}>
          Canli stok gorunumu ve hizli parca erisimi
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, styles.statCardPrimary]}>
          <Text style={styles.statValue}>{totalParts}</Text>
          <Text style={styles.statLabel}>Toplam Parca</Text>
        </View>
        <View style={[styles.statCard, styles.statCardDanger]}>
          <Text style={styles.statValue}>{criticalParts}</Text>
          <Text style={styles.statLabel}>Kritik Parca</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{filteredItems.length}</Text>
          <Text style={styles.statLabel}>Filtre Sonucu</Text>
        </View>
      </View>

      <View style={styles.searchBar}>
        <IconSymbol
          name="magnifyingglass"
          size={20}
          color={theme.colors.textSecondary}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Parça adına göre hızlı filtrele..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.qrRow}>
        <TextInput
          style={styles.qrInput}
          placeholder="QR veya Seri No girin (simülasyon)"
          placeholderTextColor={theme.colors.textSecondary}
          value={qrInput}
          onChangeText={setQrInput}
          autoCapitalize="characters"
        />
        <Pressable
          style={[
            styles.qrBtn,
            Platform.OS === "web" && ({ cursor: "pointer" } as any),
          ]}
          onPress={handleOpenByQr}
        >
          <IconSymbol name="qrcode.viewfinder" size={20} color="#fff" />
        </Pressable>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        initialNumToRender={10}
        maxToRenderPerBatch={8}
        windowSize={7}
        updateCellsBatchingPeriod={60}
        removeClippedSubviews={Platform.OS === "android"}
        getItemLayout={getItemLayout}
        ListHeaderComponent={
          <Text style={styles.resultsTitle}>Parca Listesi</Text>
        }
        contentContainerStyle={styles.list}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  header: {
    paddingHorizontal: theme.spacing.m,
    paddingTop: Platform.OS === "android" ? 36 : theme.spacing.m,
    paddingBottom: theme.spacing.s,
  },
  eyebrow: {
    color: theme.colors.textSecondary,
    fontSize: 12,
    letterSpacing: 1.1,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  subtitle: {
    color: theme.colors.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.m,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.subtle,
  },
  statCardPrimary: {
    borderColor: "#B7E6E1",
    backgroundColor: "#ECFDF5",
  },
  statCardDanger: {
    borderColor: "#FBCACA",
    backgroundColor: "#FEF2F2",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: theme.colors.text,
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontWeight: "600",
  },
  title: { ...theme.typography.header, color: theme.colors.primaryDark },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    marginHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.subtle,
    height: 52,
  },
  searchInput: {
    flex: 1,
    marginLeft: theme.spacing.s,
    fontSize: 15,
    color: theme.colors.text,
  },
  qrRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.s,
    gap: 8,
  },
  qrInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    height: 48,
    paddingHorizontal: 14,
    color: theme.colors.text,
  },
  qrBtn: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    ...theme.shadows.subtle,
  },
  resultsTitle: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: theme.spacing.s,
  },
  list: { padding: theme.spacing.m, paddingBottom: 120 },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: theme.spacing.m,
    marginBottom: 12,
    ...(Platform.OS === "android" ? { elevation: 2 } : theme.shadows.medium),
    borderLeftWidth: 5,
    borderLeftColor: theme.colors.success,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cardCritical: { borderLeftColor: theme.colors.danger },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  itemName: {
    ...theme.typography.body,
    fontWeight: "700",
    fontSize: 16,
    flex: 1,
  },
  itemRef: {
    color: theme.colors.textSecondary,
    marginBottom: 10,
    fontSize: 13,
  },
  quantityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    backgroundColor: theme.colors.surfaceMuted,
    padding: 8,
    borderRadius: 8,
  },
  quantityText: { fontWeight: "600" },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeDanger: { backgroundColor: "#ffebee" },
  badgeSuccess: { backgroundColor: "#e8f5e9" },
  badgeText: { fontSize: 12, fontWeight: "bold" },
  textDanger: { color: theme.colors.danger },
  actionBtn: {
    flexDirection: "row",
    backgroundColor: theme.colors.primary,
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnText: { color: "#fff", fontWeight: "bold" },
});
