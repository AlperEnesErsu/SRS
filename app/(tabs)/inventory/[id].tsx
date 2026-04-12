import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { mockInventory } from "@/src/data/mockInventory";
import { requisitionService } from "@/src/services/requisitionService";
import { useRequisitionStore } from "@/src/store/requisitionStore";
import { InventoryItem } from "@/src/types/inventory.types";
import { Requisition } from "@/src/types/procurement.types";
import NetInfo from "@react-native-community/netinfo";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function PartDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<InventoryItem | null>(null);
  const [isCreatingRequest, setIsCreatingRequest] = useState(false);
  const addRequisition = useRequisitionStore((state) => state.addRequisition);

  const createProcurementDraft = async (
    sourceItem: InventoryItem,
    reason: string,
  ) => {
    if (isCreatingRequest) return;
    setIsCreatingRequest(true);

    try {
      const draft = requisitionService.createRequisitionDraft(sourceItem);
      let isOnline = true;
      try {
        const net = await NetInfo.fetch();
        isOnline = !!net.isConnected;
      } catch {
        // Web veya geçici ağ hatalarında akışı kesme; varsayılanı online kabul et.
        isOnline = true;
      }

      const createdRequisition: Requisition = {
        ...draft,
        reason,
        status: isOnline ? "DRAFT" : "PENDING",
        syncStatus: isOnline ? "SYNCED" : "PENDING_SYNC",
      };

      addRequisition(createdRequisition);

      Alert.alert(
        "Talep Oluşturuldu",
        isOnline
          ? "Talep taslak olarak satın alma listesine düştü."
          : "Çevrimdışı modda talep Beklemede olarak kaydedildi. Çevrimiçi olunca senkronize edilecek.",
      );

      router.push(`/procurement/${createdRequisition.id}` as any);
    } catch {
      Alert.alert("Hata", "Talep oluşturulurken bir sorun oluştu.");
    } finally {
      setIsCreatingRequest(false);
    }
  };

  useEffect(() => {
    const found = mockInventory.find((i) => i.id === id);
    if (found) setItem({ ...found }); // Clone to trigger re-renders if needed
  }, [id]);

  if (!item) {
    return (
      <View style={styles.center}>
        <Text>Parça bulunamadı.</Text>
      </View>
    );
  }

  const isCritical = item.quantity < item.criticalLevel;

  const updateQuantity = (amount: number) => {
    const newQuantity = Math.max(0, item.quantity + amount);
    // Mutate mock for session persistence
    const index = mockInventory.findIndex((i) => i.id === item.id);
    if (index > -1) {
      mockInventory[index].quantity = newQuantity;
    }

    const updatedItem = { ...item, quantity: newQuantity };
    setItem(updatedItem);

    if (
      amount < 0 &&
      requisitionService.checkCriticalStock(updatedItem) &&
      !isCritical
    ) {
      createProcurementDraft(
        updatedItem,
        "Otomatik: Stok minimum seviyenin altına düştü.",
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: item.imageUri }}
        style={styles.image}
        contentFit="cover"
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.partNumber}>{item.partNumber}</Text>
          </View>
          {isCritical && (
            <View style={styles.criticalBadge}>
              <IconSymbol
                name="exclamationmark.triangle.fill"
                size={12}
                color="#fff"
              />
              <Text style={styles.criticalText}>KRİTİK</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Detaylar</Text>
          <Text style={styles.description}>{item.description}</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kategori:</Text>
            <Text style={styles.infoValue}>{item.category}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Konum:</Text>
            <Text style={styles.infoValue}>{item.location}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Kritik Seviye:</Text>
            <Text style={styles.infoValue}>{item.criticalLevel}</Text>
          </View>
        </View>

        <View style={styles.stockSection}>
          <Text style={styles.sectionTitle}>Stok Yönetimi</Text>
          <View style={styles.stockControls}>
            <Pressable
              style={[
                styles.stockButton,
                Platform.OS === "web" && ({ cursor: "pointer" } as any),
              ]}
              onPress={() => updateQuantity(-1)}
            >
              <IconSymbol name="minus" size={24} color={Colors.light.tint} />
            </Pressable>

            <View style={styles.quantityDisplay}>
              <Text
                style={[
                  styles.currentQuantity,
                  isCritical && { color: Colors.light.error },
                ]}
              >
                {item.quantity}
              </Text>
              <Text style={styles.quantityLabel}>Mevcut Stok</Text>
            </View>

            <Pressable
              style={[
                styles.stockButton,
                Platform.OS === "web" && ({ cursor: "pointer" } as any),
              ]}
              onPress={() => updateQuantity(1)}
            >
              <IconSymbol name="plus" size={24} color={Colors.light.tint} />
            </Pressable>
          </View>
        </View>

        <Pressable
          style={[
            styles.requisitionButton,
            isCreatingRequest && styles.requisitionButtonDisabled,
            Platform.OS === "web" && ({ cursor: "pointer" } as any),
          ]}
          onPress={() => createProcurementDraft(item, "Manuel talep oluşturma")}
          disabled={isCreatingRequest}
        >
          <IconSymbol name="cart.fill.badge.plus" size={20} color="#fff" />
          <Text style={styles.requisitionButtonText}>
            {isCreatingRequest ? "Talep Oluşturuluyor..." : "Talep Oluştur"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: 250, backgroundColor: "#e5e7eb" },
  content: { padding: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111827",
    flexShrink: 1,
    paddingRight: 8,
  },
  partNumber: { fontSize: 16, color: "#6b7280", marginTop: 4 },
  criticalBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.error,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  criticalText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  section: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: "#4b5563",
    marginBottom: 16,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  infoLabel: { fontSize: 15, color: "#6b7280" },
  infoValue: { fontSize: 15, fontWeight: "500", color: "#111827" },
  stockSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  stockControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stockButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#eff6ff",
    justifyContent: "center",
    alignItems: "center",
  },
  quantityDisplay: { alignItems: "center" },
  currentQuantity: {
    fontSize: 36,
    fontWeight: "bold",
    color: Colors.light.tint,
  },
  quantityLabel: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  requisitionButton: {
    flexDirection: "row",
    backgroundColor: Colors.light.tint,
    padding: 16,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 40,
  },
  requisitionButtonDisabled: {
    opacity: 0.7,
  },
  requisitionButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
