import { CameraView, useCameraPermissions } from "expo-camera";
import { useNavigation } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    BackHandler,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { JobOrder } from "../models/JobOrder";
import { jobOrderService } from "../services/JobOrderService";
import { theme } from "../theme";
import { JobCompletionScreen } from "./JobCompletionScreen";

export const MachineJobsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [scannedMachineId, setScannedMachineId] = useState<string>("");
  const [machineIdInput, setMachineIdInput] = useState<string>("MCH-1001");
  const [locationFilter, setLocationFilter] = useState<string>("");
  const [intervalInput, setIntervalInput] = useState<string>("500");
  const [activeMachineForPlan, setActiveMachineForPlan] =
    useState<string>("MCH-1001");
  const [openJobs, setOpenJobs] = useState<JobOrder[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error" | "info";
    message: string;
  } | null>(null);

  // QR okuma durumu ve yetkileri
  const [isScannerActive, setIsScannerActive] = useState<boolean>(false);
  const [permission, requestPermission] = useCameraPermissions();

  const findMachineById = (machineId: string) =>
    jobOrderService.getMachines().find((machine) => machine.id === machineId);

  const showFeedback = (
    type: "success" | "error" | "info",
    message: string,
  ) => {
    setFeedback({ type, message });
  };

  const openAppSettings = async () => {
    try {
      await Linking.openSettings();
      showFeedback("info", "Uygulama ayarlari acildi.");
    } catch {
      showFeedback("error", "Ayarlar acilamadi.");
      Alert.alert("Hata", "Ayarlar acilamadi. Lutfen manuel olarak acin.");
    }
  };

  const handleResetFilters = () => {
    setLocationFilter("");
    setScannedMachineId("");
    setOpenJobs([]);
    showFeedback("info", "Filtreler temizlendi.");
  };

  const handleFillActiveMachine = () => {
    setMachineIdInput(activeMachineForPlan);
    showFeedback(
      "info",
      `Makine alani ${activeMachineForPlan} ile dolduruldu.`,
    );
  };

  const handleSimulateQRScan = () => {
    const normalizedMachineId = machineIdInput.trim().toUpperCase();
    if (!normalizedMachineId) {
      showFeedback("error", "Lutfen bir makine ID girin.");
      Alert.alert("Hata", "Lütfen bir makine ID girin.");
      return;
    }

    const foundMachine = findMachineById(normalizedMachineId);
    if (!foundMachine) {
      showFeedback("error", "Girilen makine ID bulunamadi.");
      Alert.alert("Hata", "Girilen makine ID bulunamadı.");
      return;
    }

    setScannedMachineId(normalizedMachineId);
    loadJobs(normalizedMachineId);
    setActiveMachineForPlan(normalizedMachineId);
    setIntervalInput(String(foundMachine.maintenanceIntervalHours));
    setLocationFilter("");
    showFeedback(
      "success",
      `${normalizedMachineId} icin is emirleri listelendi.`,
    );
    Alert.alert("Bilgi", `${normalizedMachineId} için iş emirleri listelendi.`);
    setIsScannerActive(false);
  };

  const handleUpdateMaintenancePlan = () => {
    const parsedInterval = parseInt(intervalInput, 10);
    if (Number.isNaN(parsedInterval) || parsedInterval < 50) {
      showFeedback("error", "Bakim periyodu en az 50 saat olmalidir.");
      Alert.alert("Hata", "Bakım periyodu en az 50 saat olmalıdır.");
      return;
    }

    const targetMachineId =
      machineIdInput.trim().toUpperCase() || activeMachineForPlan;
    const machineExists = findMachineById(targetMachineId);
    if (!machineExists) {
      showFeedback("error", "Periyot kaydetmek icin gecerli bir makine secin.");
      Alert.alert("Hata", "Periyot kaydetmek için geçerli bir makine seçin.");
      return;
    }

    const updated = jobOrderService.updateMachineMaintenancePlan(
      targetMachineId,
      parsedInterval,
    );
    if (!updated) {
      showFeedback("error", "Makine bulunamadi.");
      Alert.alert("Hata", "Makine bulunamadı.");
      return;
    }

    setActiveMachineForPlan(targetMachineId);
    setMachineIdInput(targetMachineId);
    showFeedback(
      "success",
      `${targetMachineId} icin periyot ${parsedInterval} saat olarak kaydedildi.`,
    );

    Alert.alert(
      "Başarılı",
      `${targetMachineId} için periyot ${parsedInterval} saat olarak kaydedildi.`,
    );
  };

  const handleRealQRScan = async () => {
    showFeedback("info", "QR okuyucu aciliyor...");

    if (Platform.OS === "web" && !window.isSecureContext) {
      showFeedback(
        "error",
        "Web kamerasi guvenli baglam gerektiriyor. Simulasyon alanini kullanin.",
      );
      Alert.alert(
        "Kamera Kullanilamiyor",
        "Web kamerasi icin guvenli baglam (HTTPS/localhost) gerekir. Simulasyonla devam edin.",
      );
      return;
    }

    if (!permission?.granted) {
      // Ilk tikta (undetermined) mutlaka izin penceresini ac.
      // Daha once reddedildiyse ve tekrar sorulamiyorsa ayarlara yonlendir.
      if (
        permission?.status === "denied" &&
        permission?.canAskAgain === false
      ) {
        showFeedback(
          "error",
          "Kamera izni kalici olarak kapali. Ayarlardan izin verin.",
        );
        Alert.alert(
          "Kamera Izni Gerekli",
          "Kamera izni kapali gorunuyor. Lutfen cihaz ayarlarindan kamera iznini acip tekrar deneyin.",
          [
            { text: "Vazgec", style: "cancel" },
            { text: "Ayarlar", onPress: () => void openAppSettings() },
          ],
        );
        return;
      }

      try {
        const permissionResult = await requestPermission();
        if (!permissionResult.granted) {
          showFeedback("error", "Kamera izni verilmedi.");
          Alert.alert(
            "Kamera Izni Gerekli",
            "QR okutmak icin kamera izni gerekiyor. Isterseniz ayarlardan izin verebilirsiniz.",
            [
              { text: "Vazgec", style: "cancel" },
              { text: "Ayarlar", onPress: () => void openAppSettings() },
            ],
          );
          return;
        }
      } catch {
        showFeedback("error", "Kamera izin istegi basarisiz oldu.");
        Alert.alert(
          "Hata",
          "Kamera acilirken bir sorun olustu. Simulasyonla devam edin.",
        );
        return;
      }
    }

    showFeedback("success", "QR okuyucu acildi. Kodu kameraya gosterin.");
    setIsScannerActive(true);
  };

  const handleBarcodeScanned = (scanningResult: any) => {
    const data = String(scanningResult?.data ?? "")
      .trim()
      .toUpperCase();
    const foundMachine = findMachineById(data);

    if (!data || !foundMachine) {
      showFeedback("error", "Okunan QR kodu gecersiz veya tanimsiz.");
      Alert.alert(
        "Hata",
        "Okunan QR koduna ait makine bulunamadi. Lutfen tekrar deneyin.",
      );
      return;
    }

    setScannedMachineId(data);
    loadJobs(data);
    setIsScannerActive(false);
    showFeedback("success", `${data} icin is emirleri yuklendi.`);
    // Ekranda guncellenmesi icin simulate field'ini da degistirebiliriz
    setMachineIdInput(data);
  };

  const loadJobs = (machineId: string) => {
    const jobs = jobOrderService.getOpenJobsForMachine(machineId);
    setOpenJobs(jobs);
  };

  const loadLocationJobs = (location: string) => {
    const normalized = location.trim();
    if (!normalized) {
      setOpenJobs([]);
      setScannedMachineId("");
      showFeedback("error", "Lutfen lokasyon bilgisi girin.");
      Alert.alert("Hata", "Lütfen lokasyon bilgisi girin.");
      return;
    }

    const jobs = jobOrderService.getOpenJobsForLocation(normalized);
    setOpenJobs(jobs);
    setScannedMachineId("");

    if (jobs.length === 0) {
      const availableLocations = jobOrderService
        .getMachines()
        .map((machine) => machine.location)
        .filter(
          (locationName, index, arr) => arr.indexOf(locationName) === index,
        )
        .join(", ");

      showFeedback("info", `${normalized} icin acik is emri bulunamadi.`);
      Alert.alert(
        "Sonuç Bulunamadı",
        `Bu lokasyon için açık iş emri bulunamadı. Kullanılabilir lokasyonlar: ${availableLocations}`,
      );
      return;
    }

    showFeedback(
      "success",
      `${normalized} lokasyonu icin is emirleri listelendi.`,
    );

    Alert.alert(
      "Bilgi",
      `${normalized} lokasyonu için iş emirleri listelendi.`,
    );
  };

  useEffect(() => {
    // Demo için her makineye takvim bazlı tetik uygula ve en az bir açık iş emri bırak.
    jobOrderService.getMachines().forEach((machine) => {
      const pastDate = new Date();
      pastDate.setDate(
        pastDate.getDate() - (machine.calendarIntervalDays + 10),
      );
      jobOrderService.generateJobsBasedOnCalendar(machine.id, pastDate);

      if (jobOrderService.getOpenJobsForMachine(machine.id).length === 0) {
        jobOrderService.createJobOrder(
          machine.id,
          "Genel Rutin Kontrol",
          `${machine.location} lokasyonu icin sistem baslangic rutin kontrolu.`,
        );
      }
    });
  }, []);

  // Geri tuşu (Hardware Back Button) ve Tarayıcı Geri (Web) yakalama
  useEffect(() => {
    const handleBackPress = () => {
      if (isScannerActive) {
        setIsScannerActive(false);
        return true;
      }
      if (selectedJobId) {
        setSelectedJobId(null);
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      handleBackPress,
    );

    // Web tarayıcısı geri tuşunu veya React Navigation pop olaylarını engellemek için:
    const unsubscribeNav = navigation.addListener("beforeRemove", (e) => {
      if (isScannerActive || selectedJobId) {
        e.preventDefault();
        if (isScannerActive) setIsScannerActive(false);
        if (selectedJobId) setSelectedJobId(null);
      }
    });

    return () => {
      subscription.remove();
      unsubscribeNav();
    };
  }, [isScannerActive, selectedJobId, navigation]);

  // Nếu bir iş seçildiyse JobCompletion modal/ekranını göster
  if (selectedJobId) {
    return (
      <JobCompletionScreen
        jobId={selectedJobId}
        onComplete={() => {
          setSelectedJobId(null);
          loadJobs(scannedMachineId); // Listeyi yenile
        }}
        onCancel={() => setSelectedJobId(null)}
      />
    );
  }

  // Kamera QR ekranı açıksa
  if (isScannerActive) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.cameraContainer}>
          <Text style={styles.cameraTitle}>Makine QR Kodunu Okutun</Text>
          <View style={styles.cameraWrapper}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ["qr"],
              }}
              onBarcodeScanned={handleBarcodeScanned}
            />
          </View>
          <Button
            title="İptal - Geri Dön"
            variant="secondary"
            onPress={() => setIsScannerActive(false)}
            style={{ marginTop: 20 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.containerContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Akıllı İş Emirleri</Text>
          <Text style={styles.subtitle}>
            Makine Listesi / QR Simülasyonu / Lokasyon
          </Text>
        </View>

        {feedback && (
          <View
            style={[
              styles.feedbackBox,
              feedback.type === "success" && styles.feedbackSuccess,
              feedback.type === "error" && styles.feedbackError,
              feedback.type === "info" && styles.feedbackInfo,
            ]}
          >
            <Text style={styles.feedbackText}>{feedback.message}</Text>
          </View>
        )}

        <View style={styles.planSection}>
          <Text style={styles.sectionLabel}>
            Makine Listesi ve Periyot Tanımı
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.machineChipRow}>
              {jobOrderService.getMachines().map((machine) => {
                const active = machine.id === activeMachineForPlan;
                return (
                  <TouchableOpacity
                    key={machine.id}
                    style={[
                      styles.machineChip,
                      active && styles.machineChipActive,
                    ]}
                    onPress={() => {
                      setActiveMachineForPlan(machine.id);
                      setMachineIdInput(machine.id);
                      setIntervalInput(
                        String(machine.maintenanceIntervalHours),
                      );
                    }}
                  >
                    <Text
                      style={[
                        styles.machineChipText,
                        active && styles.machineChipTextActive,
                      ]}
                    >
                      {machine.id} - {machine.location}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
          <Input
            label="Bakım Periyodu (Saat)"
            value={intervalInput}
            onChangeText={setIntervalInput}
            keyboardType="numeric"
          />
          <Button
            title="Periyodu Kaydet"
            variant="secondary"
            onPress={handleUpdateMaintenancePlan}
          />
        </View>

        <View style={styles.scanSection}>
          <Text style={styles.sectionLabel}>QR Simülasyonu (Metin Girişi)</Text>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OPSİYONEL: KAMERA</Text>
            <View style={styles.dividerLine} />
          </View>

          <Button
            title="Gerçek QR Kod Okut (Kamera)"
            onPress={handleRealQRScan}
            style={{ marginBottom: 15 }}
          />

          <Input
            label="Makine ID Elle Girin (Test İçin)"
            placeholder="Örn: MCH-1001"
            value={machineIdInput}
            onChangeText={(value) => setMachineIdInput(value.toUpperCase())}
          />
          <Button
            title="Bul"
            variant="secondary"
            onPress={handleSimulateQRScan}
          />

          <Input
            label="Lokasyona Göre Açık İş Emri Listele"
            placeholder="Örn: Engine Room A"
            value={locationFilter}
            onChangeText={setLocationFilter}
          />
          <Button
            title="Lokasyona Göre Listele"
            variant="secondary"
            onPress={() => loadLocationJobs(locationFilter)}
          />
        </View>

        {scannedMachineId ? (
          <View style={styles.jobsContainer}>
            <Text style={styles.sectionTitle}>
              {scannedMachineId} İçin Açık İş Emirleri
            </Text>

            {openJobs.length === 0 ? (
              <Text style={styles.noJobsText}>
                Bu makine için açık iş emri bulunmuyor.
              </Text>
            ) : (
              openJobs.map((job) => (
                <View key={job.id} style={styles.jobCard}>
                  <View style={styles.jobHeader}>
                    <Text style={styles.jobTitle}>{job.title}</Text>
                    <View style={styles.jobStatus}>
                      <Text style={styles.jobStatusText}>{job.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.jobDescription}>{job.description}</Text>
                  <Text style={styles.jobDate}>
                    Tarih: {job.createdAt.toLocaleDateString()}
                  </Text>

                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => setSelectedJobId(job.id)}
                  >
                    <Text style={styles.actionButtonText}>Bakımı Tamamla</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        ) : locationFilter.trim() ? (
          <View style={styles.jobsContainer}>
            <Text style={styles.sectionTitle}>
              {locationFilter} Lokasyonu İçin Açık İş Emirleri
            </Text>
            {openJobs.length === 0 ? (
              <Text style={styles.noJobsText}>
                Bu lokasyon için açık iş emri bulunmuyor.
              </Text>
            ) : (
              openJobs.map((job) => (
                <View key={job.id} style={styles.jobCard}>
                  <View style={styles.jobHeader}>
                    <Text style={styles.jobTitle}>{job.title}</Text>
                    <View style={styles.jobStatus}>
                      <Text style={styles.jobStatusText}>{job.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.jobDescription}>{job.description}</Text>
                  <Text style={styles.jobDate}>
                    Makine: {job.machineId} | Tarih:{" "}
                    {job.createdAt.toLocaleDateString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              İş emirlerini görmek için lütfen bir makine QR kodunu okutun.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  container: { flex: 1 },
  containerContent: {
    padding: theme.spacing.m,
    paddingBottom: theme.spacing.xl * 3,
  },
  header: {
    alignItems: "center",
    marginBottom: theme.spacing.l,
    marginTop: theme.spacing.m,
  },
  title: { ...theme.typography.header, color: theme.colors.primaryDark },
  subtitle: { ...theme.typography.caption, marginTop: theme.spacing.xs },
  feedbackBox: {
    borderRadius: 10,
    paddingVertical: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    marginBottom: theme.spacing.m,
    borderWidth: 1,
  },
  feedbackSuccess: {
    backgroundColor: "#ECFDF5",
    borderColor: "#86EFAC",
  },
  feedbackError: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
  },
  feedbackInfo: {
    backgroundColor: "#EFF6FF",
    borderColor: "#93C5FD",
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: "700",
    color: theme.colors.text,
  },

  planSection: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius,
    marginBottom: theme.spacing.m,
    ...theme.shadows.subtle,
  },
  sectionLabel: {
    ...theme.typography.body,
    fontWeight: "700",
    marginBottom: theme.spacing.s,
  },
  machineChipRow: {
    flexDirection: "row",
    marginBottom: theme.spacing.m,
    gap: theme.spacing.s,
  },
  machineChip: {
    backgroundColor: "#EEF2FF",
    borderRadius: 999,
    paddingHorizontal: theme.spacing.m,
    paddingVertical: 8,
  },
  machineChipActive: {
    backgroundColor: "#DBEAFE",
  },
  machineChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.text,
  },
  machineChipTextActive: {
    color: theme.colors.primary,
  },

  scanSection: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.subtle,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 15,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#ccc",
  },
  dividerText: {
    marginHorizontal: 10,
    color: "#888",
    fontSize: 12,
  },

  cameraContainer: {
    flex: 1,
    padding: theme.spacing.m,
    justifyContent: "center",
  },
  cameraTitle: {
    ...theme.typography.header,
    textAlign: "center",
    marginBottom: 20,
    color: theme.colors.primaryDark,
  },
  cameraWrapper: {
    aspectRatio: 1,
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
  },
  camera: {
    flex: 1,
  },

  jobsContainer: { flex: 1 },
  sectionTitle: {
    ...theme.typography.body,
    fontWeight: "700",
    marginBottom: theme.spacing.m,
  },

  jobCard: {
    backgroundColor: theme.colors.card,
    padding: theme.spacing.m,
    borderRadius: theme.borderRadius,
    marginBottom: theme.spacing.m,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    ...theme.shadows.subtle,
  },
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing.xs,
  },
  jobTitle: {
    ...theme.typography.body,
    fontWeight: "bold",
    color: theme.colors.text,
  },
  jobStatus: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  jobStatusText: { fontSize: 10, color: "#1976D2", fontWeight: "bold" },
  jobDescription: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.s,
  },
  jobDate: { fontSize: 12, color: "#888", marginBottom: theme.spacing.m },

  actionButton: {
    backgroundColor: theme.colors.primary,
    padding: theme.spacing.s,
    borderRadius: 8,
    alignItems: "center",
  },
  actionButtonText: { color: "white", fontWeight: "bold" },

  noJobsText: {
    textAlign: "center",
    marginTop: theme.spacing.xl,
    color: theme.colors.textSecondary,
  },
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyStateText: {
    ...theme.typography.body,
    color: theme.colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: theme.spacing.xl,
  },
});
