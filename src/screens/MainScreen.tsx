import React, { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { theme } from "../theme";
// import { validateMachineHoursWithGemini } from '../services/gemini';
import { mockMachines } from "../data/mockMachines";
import { MachineCounter } from "../models/MachineCounter";
import { jobOrderService } from "../services/JobOrderService";

const machineCounters = new Map(
  mockMachines.map((machine) => [
    machine.id,
    new MachineCounter(
      `CNT-${machine.id}`,
      machine.id,
      machine.currentHours,
      new Date(machine.lastReportedAt),
    ),
  ]),
);

const defaultMachineId = mockMachines[0]?.id ?? "MCH-1001";

export const MainScreen: React.FC = () => {
  const [selectedMachineId, setSelectedMachineId] =
    useState<string>(defaultMachineId);
  const [hoursInput, setHoursInput] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | undefined>(undefined);
  const [successText, setSuccessText] = useState<string | undefined>(undefined);
  const [currentHours, setCurrentHours] = useState<number>(
    machineCounters.get(defaultMachineId)?.currentHours ?? 0,
  );
  const [lastReportedAt, setLastReportedAt] = useState<Date>(
    machineCounters.get(defaultMachineId)?.reportedAt ?? new Date(),
  );

  const selectedMachine = mockMachines.find(
    (machine) => machine.id === selectedMachineId,
  );

  const getCounter = () => {
    const found = machineCounters.get(selectedMachineId);
    if (!found) {
      throw new Error("Seçili makine için sayaç bulunamadı.");
    }
    return found;
  };

  const handleMachineSelect = (machineId: string) => {
    setSelectedMachineId(machineId);
    const counter = machineCounters.get(machineId);
    if (!counter) return;

    setCurrentHours(counter.currentHours);
    setLastReportedAt(counter.reportedAt);
    setHoursInput("");
    setErrorText(undefined);
    setSuccessText(undefined);
  };

  const handleValidate = () => {
    const newHours = parseFloat(hoursInput);
    if (isNaN(newHours)) {
      setErrorText("Lütfen geçerli bir sayı giriniz.");
      setSuccessText(undefined);
      return;
    }

    const counter = getCounter();
    const localValidation = counter.validateNewHoursLocal(newHours);
    if (!localValidation.isValid) {
      setErrorText(localValidation.message);
      setSuccessText(undefined);
      return;
    }

    setIsLoading(true);
    setErrorText(undefined);
    setSuccessText(undefined);

    // Simulate small delay for UX
    setTimeout(() => {
      setIsLoading(false);
      setSuccessText("Sayaç başarıyla güncellendi.");
      setCurrentHours(newHours);
      counter.updateHours(newHours);
      setLastReportedAt(counter.reportedAt);

      // FR-PMS-01: Otomatik iş emri kontrolü
      jobOrderService.generateJobsBasedOnHours(selectedMachineId, newHours);

      setHoursInput(""); // Inputu temizle
    }, 500);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Makine Bakım Takibi</Text>
            <Text style={styles.subtitle}>Sayaç Güncelleme</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.machineListTitle}>Makine Listesi</Text>
            <View style={styles.machineListRow}>
              {jobOrderService.getMachines().map((machine) => {
                const active = machine.id === selectedMachineId;
                return (
                  <Pressable
                    key={machine.id}
                    style={[
                      styles.machineChip,
                      active && styles.machineChipActive,
                    ]}
                    onPress={() => handleMachineSelect(machine.id)}
                  >
                    <Text
                      style={[
                        styles.machineChipText,
                        active && styles.machineChipTextActive,
                      ]}
                    >
                      {machine.id}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Makine ID:</Text>
              <Text style={styles.value}>{selectedMachineId}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Lokasyon:</Text>
              <Text style={styles.value}>
                {selectedMachine?.location ?? "-"}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Mevcut Çalışma Saati:</Text>
              <Text style={styles.value}>{currentHours} saat</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Son Giriş Zamanı:</Text>
              <Text style={styles.value}>
                {lastReportedAt.toLocaleString("tr-TR")}
              </Text>
            </View>
          </View>

          <View style={styles.formContext}>
            <Input
              label="Yeni Makine Saati"
              placeholder="Örn: 12050"
              keyboardType="numeric"
              value={hoursInput}
              onChangeText={setHoursInput}
              error={errorText}
              success={!!successText}
            />
            {successText && (
              <View style={styles.successContainer}>
                <Text style={styles.successMessage}>{successText}</Text>
              </View>
            )}

            <Button
              title="Doğrula ve Kaydet"
              onPress={handleValidate}
              isLoading={isLoading}
              style={styles.submitButton}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.m,
  },
  header: {
    marginTop: theme.spacing.xl,
    marginBottom: theme.spacing.l,
    alignItems: "center",
  },
  title: {
    ...theme.typography.header,
    color: theme.colors.primaryDark,
  },
  subtitle: {
    ...theme.typography.caption,
    marginTop: theme.spacing.xs,
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius,
    padding: theme.spacing.m,
    marginBottom: theme.spacing.xl,
    ...theme.shadows.medium,
  },
  machineListTitle: {
    ...theme.typography.body,
    fontWeight: "700",
    marginBottom: theme.spacing.s,
  },
  machineListRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.m,
  },
  machineChip: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 999,
    paddingHorizontal: theme.spacing.s,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  machineChipActive: {
    borderColor: theme.colors.primary,
    backgroundColor: "#e3f2fd",
  },
  machineChipText: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: "600",
  },
  machineChipTextActive: {
    color: theme.colors.primary,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: theme.spacing.xs,
  },
  label: {
    ...theme.typography.body,
    fontWeight: "600",
    color: theme.colors.textSecondary,
  },
  value: {
    ...theme.typography.body,
    fontWeight: "700",
  },
  formContext: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius,
    padding: theme.spacing.m,
    ...theme.shadows.subtle,
  },
  submitButton: {
    marginTop: theme.spacing.l,
  },
  successContainer: {
    backgroundColor: "#E8F5E9",
    padding: theme.spacing.s,
    borderRadius: theme.borderRadius,
    marginTop: theme.spacing.s,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.success,
  },
  successMessage: {
    ...theme.typography.body,
    color: theme.colors.success,
    fontWeight: "500",
  },
});
