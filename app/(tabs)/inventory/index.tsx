import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { inventorySearch } from "@/src/services/inventorySearch";
import { InventoryItem } from "@/src/types/inventory.types";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

function PlatformButton({
  onPress,
  style,
  children,
}: {
  onPress: () => void | Promise<void>;
  style?: any;
  children: React.ReactNode;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[style, Platform.OS === "web" && ({ cursor: "pointer" } as any)]}
      activeOpacity={0.7}
    >
      {children}
    </TouchableOpacity>
  );
}

export default function InventoryScreen() {
  const DEBUG_TOUCH = false; // Disable for now due to bundling issues
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<InventoryItem[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [manualQRVisible, setManualQRVisible] = useState(false);
  const [manualQR, setManualQR] = useState("");
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [permission, requestPermission] = useCameraPermissions();
  const initializedRef = useRef(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const logEvent = (message: string) => {
    if (!DEBUG_TOUCH) {
      return;
    }

    const timestamp = new Date().toLocaleTimeString();
    const payload = `${timestamp} - ${message}`;
    setEventLog((prev) => [payload, ...prev].slice(0, 8));
    console.log(payload);
  };

  useEffect(() => {
    let isCancelled = false;

    const initializeInventory = async () => {
      setIsInitialLoading(true);
      setErrorMsg(null);

      try {
        const items = await Promise.race([
          inventorySearch.searchByText(""),
          new Promise<InventoryItem[]>((_, reject) => {
            setTimeout(
              () => reject(new Error("Initial inventory load timed out.")),
              3000,
            );
          }),
        ]);

        if (!isCancelled) {
          setResults(items);
          initializedRef.current = true;
        }
      } catch (e: any) {
        if (!isCancelled) {
          setResults([]);
          setErrorMsg("Init Error: " + (e?.message || "Bilinmeyen hata"));
        }
      } finally {
        if (!isCancelled) {
          setIsInitialLoading(false);
        }
      }
    };

    initializeInventory();

    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!initializedRef.current) {
      return;
    }

    let isCancelled = false;
    const timeoutId = setTimeout(async () => {
      setErrorMsg(null);
      setIsSearching(true);
      try {
        const items = await inventorySearch.searchByText(query || "");
        if (!isCancelled) {
          setResults(items);
        }
      } catch (e: any) {
        if (!isCancelled) {
          setErrorMsg("Search Error: " + (e?.message || "Bilinmeyen hata"));
        }
      } finally {
        if (!isCancelled) {
          setIsSearching(false);
        }
      }
    }, 220);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [query]);

  useEffect(() => {
    if (!isActionLoading) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setIsActionLoading(false);
    }, 5000);

    return () => clearTimeout(timeoutId);
  }, [isActionLoading]);

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    logEvent(`barcode scanned: ${data}`);
    console.log("[QR] Scanned data:", data);
    try {
      setScanning(false);
      setIsActionLoading(true);
      console.log("[QR] Searching for:", data);
      const item = await inventorySearch.searchByQR(data);
      console.log("[QR] Search result:", item);
      if (item) {
        console.log("[QR] Navigating to item:", item.id);
        router.push(`/inventory/${item.id}` as any);
      } else {
        Alert.alert("Hata", "Barkodla eşleşen parça bulunamadı.");
      }
    } catch (e: any) {
      console.error("[QR] Error:", e);
      Alert.alert("Hata", e?.message || "QR tarama sırasında hata oluştu.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleManualQRSearch = async () => {
    logEvent("tap: manual QR search");
    const trimmed = manualQR.trim();
    console.log("[Manual QR] Input:", trimmed);
    if (!trimmed) {
      Alert.alert("Bilgi", "Lütfen bir QR/seri kodu girin.");
      return;
    }

    try {
      setManualQRVisible(false);
      setIsActionLoading(true);
      console.log("[Manual QR] Searching for:", trimmed);
      const item = await inventorySearch.searchByQR(trimmed);
      console.log("[Manual QR] Search result:", item);
      if (item) {
        setManualQR("");
        console.log("[Manual QR] Navigating to item:", item.id);
        router.push(`/inventory/${item.id}` as any);
      } else {
        Alert.alert("Bulunamadı", `${trimmed} koduna ait parça bulunamadı.`);
      }
    } catch (e: any) {
      console.error("[Manual QR] Error:", e);
      Alert.alert("Hata", e?.message || "Manuel QR araması başarısız oldu.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleImageSearch = async () => {
    logEvent("tap: Fotoğrafla Bul");
    console.log("[Image Search] Starting...");

    if (Platform.OS === "web") {
      Alert.alert(
        "Bilgi",
        "Fotoğraf araması sadece mobil cihazlarda destekleniyor.",
      );
      return;
    }

    try {
      console.log("[Image Search] Requesting permissions...");
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log("[Image Search] Permission result:", permissionResult);
      if (!permissionResult.granted) {
        Alert.alert("Hata", "Fotoğraf seçebilmek için galeri izni gerekli.");
        return;
      }

      console.log("[Image Search] Launching image picker...");
      const imageResult = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.8,
      });

      console.log("[Image Search] Image picker result:", {
        canceled: imageResult.canceled,
        assetCount: imageResult.assets?.length,
      });

      if (imageResult.canceled || !imageResult.assets?.length) {
        console.log("[Image Search] Image selection canceled or empty");
        return;
      }

      setIsActionLoading(true);
      const selectedUri = imageResult.assets[0].uri;
      console.log("[Image Search] Selected image URI:", selectedUri);
      const items = await inventorySearch.searchByImage(selectedUri);
      console.log("[Image Search] Found items:", items.length);
      setResults(items);
      setQuery("");

      if (items.length === 0) {
        Alert.alert("Bilgi", "Seçilen fotoğrafla eşleşen parça bulunamadı.");
      }
    } catch (e: any) {
      console.error("[Image Search] Error:", e);
      Alert.alert("Hata", e?.message || "Fotoğrafla arama başarısız oldu.");
    } finally {
      setIsActionLoading(false);
    }
  };

  const openCameraScan = async () => {
    logEvent("open camera scan");
    console.log("[Camera] Opening camera scan...");

    if (Platform.OS === "web") {
      console.log("[Camera] Web platform - showing manual QR panel instead");
      setManualQRVisible(true);
      return;
    }

    setManualQRVisible(false);
    if (!permission?.granted) {
      console.log("[Camera] Requesting permission...");
      const { granted } = await requestPermission();
      console.log("[Camera] Permission granted:", granted);
      if (!granted) {
        Alert.alert("Hata", "Kamera izni gerekli.");
        return;
      }
    }
    console.log("[Camera] Starting camera...");
    setScanning(true);
  };

  const startScan = async () => {
    logEvent("tap: QR Tara");
    console.log("[Scan] Start scan called, Platform:", Platform.OS);
    if (Platform.OS === "web") {
      console.log("[Scan] Web platform detected, opening manual QR panel");
      setManualQRVisible(true);
      logEvent("web fallback: open manual QR panel");
      return;
    }
    console.log("[Scan] Opening camera scan...");
    await openCameraScan();
  };

  const renderItem = ({ item }: { item: InventoryItem }) => {
    const isCritical = item.quantity < item.criticalLevel;
    return (
      <PlatformButton
        style={[styles.card, isCritical && styles.cardCritical]}
        onPress={() => {
          console.log("[Item Press] Clicked item:", item.id, item.name);
          logEvent(`tap: item ${item.id}`);
          router.push(`/inventory/${item.id}` as any);
        }}
      >
        <Image
          source={{ uri: item.imageUri }}
          style={styles.image}
          contentFit="cover"
        />
        <View style={styles.cardInfo}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.partNumber}>{item.partNumber}</Text>
          <Text style={styles.location}>Konum: {item.location}</Text>
        </View>
        <View style={styles.quantityContainer}>
          <Text
            style={[styles.quantity, isCritical && styles.quantityCritical]}
          >
            {item.quantity}
          </Text>
          <Text style={styles.quantityLabel}>Stok</Text>
          {isCritical && (
            <IconSymbol
              name="exclamationmark.triangle.fill"
              size={16}
              color={Colors.light.error}
            />
          )}
        </View>
      </PlatformButton>
    );
  };

  if (scanning) {
    console.log("[Render] Camera scanning mode");
    return (
      <View style={styles.container}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          facing="back"
          onBarcodeScanned={handleBarcodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr", "ean13", "ean8", "code128"],
          }}
        />
        <PlatformButton
          style={styles.closeButton}
          onPress={() => {
            logEvent("tap: camera close");
            console.log("[Camera] Closing camera scan");
            setScanning(false);
          }}
        >
          <Text style={styles.closeText}>İptal</Text>
        </PlatformButton>
      </View>
    );
  }

  console.log("[Render] Main inventory screen - buttons should be visible");
  console.log("[Render] isInitialLoading:", isInitialLoading);
  console.log("[Render] results length:", results.length);
  console.log("[Render] manualQRVisible:", manualQRVisible);

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <IconSymbol
          name="magnifyingglass"
          size={20}
          color={Colors.light.icon}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Parça ara..."
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <View style={styles.actionButtons}>
        <PlatformButton
          onPress={() => {
            startScan();
          }}
          style={[
            styles.actionButton,
            isActionLoading && styles.actionButtonDisabled,
          ]}
        >
          <IconSymbol name="qrcode.viewfinder" size={24} color="#fff" />
          <Text style={styles.actionText}>QR Tara</Text>
        </PlatformButton>
        <PlatformButton
          onPress={() => {
            handleImageSearch();
          }}
          style={[
            styles.actionButton,
            styles.photoButton,
            isActionLoading && styles.actionButtonDisabled,
          ]}
        >
          <IconSymbol name="camera.fill" size={24} color="#fff" />
          <Text style={styles.actionText}>Fotoğrafla Bul</Text>
        </PlatformButton>
      </View>

      {(isSearching || isActionLoading) && (
        <View style={styles.inlineLoader}>
          <ActivityIndicator size="small" color={Colors.light.tint} />
          <Text style={styles.inlineLoaderText}>Aranıyor...</Text>
        </View>
      )}

      {manualQRVisible && (
        <View style={styles.manualPanelOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>QR / Seri Kod</Text>
            <TextInput
              value={manualQR}
              onChangeText={(val) => {
                console.log("[Manual QR Input] Changed to:", val);
                setManualQR(val);
              }}
              placeholder="Örn: QR-INV-0001"
              autoCapitalize="characters"
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <PlatformButton
                style={styles.modalSecondaryBtn}
                onPress={() => {
                  logEvent("tap: manual panel close");
                  console.log("[Manual Panel] Closing");
                  setManualQRVisible(false);
                }}
              >
                <Text style={styles.modalSecondaryText}>Vazgeç</Text>
              </PlatformButton>
              <PlatformButton
                style={styles.modalPrimaryBtn}
                onPress={() => {
                  console.log("[Manual Panel] Search button clicked");
                  handleManualQRSearch();
                }}
              >
                <Text style={styles.modalPrimaryText}>Ara</Text>
              </PlatformButton>
            </View>
            {Platform.OS !== "web" && (
              <PlatformButton
                style={styles.cameraFallbackBtn}
                onPress={() => {
                  logEvent("tap: manual panel camera fallback");
                  console.log("[Manual Panel] Camera fallback clicked");
                  openCameraScan();
                }}
              >
                <Text style={styles.cameraFallbackText}>Kamera ile tara</Text>
              </PlatformButton>
            )}
          </View>
        </View>
      )}

      {DEBUG_TOUCH && (
        <View style={styles.debugPanel} pointerEvents="none">
          <Text style={styles.debugTitle}>Touch Debug</Text>
          {eventLog.length === 0 ? (
            <Text style={styles.debugLine}>No touch events yet.</Text>
          ) : (
            eventLog.map((line, idx) => (
              <Text
                key={`${line}-${idx}`}
                style={styles.debugLine}
                numberOfLines={1}
              >
                {line}
              </Text>
            ))
          )}
        </View>
      )}

      {isInitialLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.tint} />
          <Text style={styles.loadingText}>Stok listesi hazırlanıyor...</Text>
        </View>
      ) : errorMsg ? (
        <View style={{ padding: 20 }}>
          <Text style={{ color: "red", fontSize: 16 }}>{errorMsg}</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    margin: 16,
    marginTop: 60, // For top safe area roughly
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#e1e1e1",
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, height: 48, fontSize: 16 },
  actionButtons: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: Colors.light.tint,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionButtonDisabled: { opacity: 0.6 },
  photoButton: { backgroundColor: "#4b5563" },
  actionText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  inlineLoader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 8,
  },
  inlineLoaderText: { color: "#4b5563", fontSize: 13 },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "transparent",
  },
  cardCritical: { borderColor: Colors.light.error },
  image: { width: 64, height: 64, borderRadius: 8, backgroundColor: "#f3f4f6" },
  cardInfo: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  partNumber: { fontSize: 14, color: "#6b7280", marginTop: 4 },
  location: { fontSize: 12, color: "#9ca3af", marginTop: 4 },
  quantityContainer: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 50,
  },
  quantity: { fontSize: 20, fontWeight: "bold", color: Colors.light.tint },
  quantityCritical: { color: Colors.light.error },
  quantityLabel: { fontSize: 12, color: "#6b7280" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  loadingText: { color: "#4b5563", fontSize: 14 },
  closeButton: {
    position: "absolute",
    bottom: 40,
    alignSelf: "center",
    backgroundColor: "#000",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  closeText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  manualPanelOverlay: {
    position: "absolute",
    left: 16,
    right: 16,
    top: 140,
    zIndex: 20,
    backgroundColor: "rgba(0,0,0,0.15)",
    borderRadius: 12,
    padding: 8,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 12,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalSecondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
  },
  modalSecondaryText: {
    color: "#374151",
    fontWeight: "600",
  },
  modalPrimaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.light.tint,
  },
  modalPrimaryText: {
    color: "#fff",
    fontWeight: "700",
  },
  cameraFallbackBtn: {
    marginTop: 12,
    alignItems: "center",
  },
  cameraFallbackText: {
    color: Colors.light.tint,
    fontWeight: "600",
  },
  debugPanel: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 86,
    backgroundColor: "rgba(17,24,39,0.86)",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  debugTitle: {
    color: "#93c5fd",
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 2,
  },
  debugLine: {
    color: "#e5e7eb",
    fontSize: 10,
  },
});
