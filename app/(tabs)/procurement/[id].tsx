import React from 'react';
import { View, Text, StyleSheet, Pressable, SafeAreaView, Platform, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useInventoryStore, RequisitionStatus } from '@/src/store/inventoryStore';
import { theme } from '@/src/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ProcurementDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();

    const { requisitions, updateRequisitionStatus, receiveOrder } = useInventoryStore();
    const requisition = requisitions.find(r => r.id === id);

    if (!requisition) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Pressable onPress={() => router.back()} style={styles.backBtn}>
                        <IconSymbol name="chevron.left" size={24} color={theme.colors.primary} />
                        <Text style={styles.backText}>Geri</Text>
                    </Pressable>
                </View>
                <Text style={styles.errorText}>Talep bulunamadı.</Text>
            </SafeAreaView>
        );
    }

    const steps: { status: RequisitionStatus; label: string; action: string }[] = [
        { status: 'DRAFT', label: 'Taslak', action: 'Onaya Gönder' },
        { status: 'APPROVED', label: 'Onaylandı', action: 'Siparişi Ver' },
        { status: 'ORDER_PLACED', label: 'Sipariş Geçildi', action: 'Kargoya Verildi İşaretle' },
        { status: 'SHIPPED', label: 'Kargoda', action: 'Teslim Al ve Stoka Ekle' },
        { status: 'DELIVERED', label: 'Teslim Alındı', action: '' },
    ];

    const currentStepIndex = steps.findIndex(s => s.status === requisition.status);
    const isCompleted = currentStepIndex === steps.length - 1;

    const handleNextStep = () => {
        if (isCompleted) return;

        const nextStep = steps[currentStepIndex + 1];

        Alert.alert(
            "Durum Güncelleme",
            `Talebi '${nextStep.label}' aşamasına geçirmek istiyor musunuz?`,
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Evet, İlerlet",
                    onPress: () => {
                        if (nextStep.status === 'DELIVERED') {
                            receiveOrder(requisition.id);
                            Alert.alert('Başarılı', 'Ürünler stoka eklendi!');
                            router.back();
                        } else {
                            updateRequisitionStatus(requisition.id, nextStep.status);
                        }
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Pressable onPress={() => router.back()} style={styles.backBtn}>
                    <IconSymbol name="chevron.left" size={24} color={theme.colors.primary} />
                    <Text style={styles.backText}>Geri Dön</Text>
                </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <Text style={styles.reqId}>{requisition.id}</Text>
                    <Text style={styles.title}>{requisition.partName}</Text>
                    <View style={styles.detailRow}>
                        <Text style={styles.label}>İstenen Miktar:</Text>
                        <Text style={styles.value}>{requisition.quantityRequested} Adet</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.label}>Oluşturulma:</Text>
                        <Text style={styles.value}>{new Date(requisition.createdAt).toLocaleString()}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.label}>Son Güncelleme:</Text>
                        <Text style={styles.value}>{new Date(requisition.updatedAt).toLocaleString()}</Text>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>İlerleme Durumu</Text>
                <View style={styles.progressContainer}>
                    {steps.map((step, index) => {
                        const isPassed = index <= currentStepIndex;
                        const isCurrent = index === currentStepIndex;
                        return (
                            <View key={step.status} style={styles.stepRow}>
                                <View style={[styles.dot, isPassed && styles.dotPassed, isCurrent && styles.dotCurrent]} />
                                <Text style={[styles.stepText, isPassed && styles.stepTextPassed, isCurrent && styles.stepTextCurrent]}>
                                    {step.label}
                                </Text>
                            </View>
                        );
                    })}
                    {/* Timeline Line */}
                    <View style={styles.timelineLine} />
                </View>

                {!isCompleted && (
                    <Pressable style={[styles.actionBtn, Platform.OS === 'web' && { cursor: 'pointer' } as any]} onPress={handleNextStep}>
                        <Text style={styles.actionBtnText}>{steps[currentStepIndex].action}</Text>
                    </Pressable>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: { padding: theme.spacing.m, paddingTop: Platform.OS === 'android' ? 40 : theme.spacing.m, backgroundColor: theme.colors.card, borderBottomWidth: 1, borderBottomColor: '#eee' },
    backBtn: { flexDirection: 'row', alignItems: 'center' },
    backText: { color: theme.colors.primary, fontSize: 16, fontWeight: '600', marginLeft: 4 },
    errorText: { textAlign: 'center', marginTop: 50, color: theme.colors.textSecondary },
    content: { padding: theme.spacing.m },
    card: { backgroundColor: theme.colors.card, borderRadius: 12, padding: theme.spacing.m, marginBottom: theme.spacing.xl, ...theme.shadows.medium },
    reqId: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 4 },
    title: { fontSize: 20, fontWeight: 'bold', color: theme.colors.text, marginBottom: 16 },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
    label: { color: theme.colors.textSecondary, fontWeight: '500' },
    value: { fontWeight: '600', color: theme.colors.text },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: theme.colors.text },
    progressContainer: { backgroundColor: theme.colors.card, padding: theme.spacing.m, borderRadius: 12, marginBottom: 24, paddingLeft: 30, position: 'relative' },
    stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, zIndex: 2 },
    dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#ddd', marginRight: 12, borderWidth: 2, borderColor: '#fff' },
    dotPassed: { backgroundColor: theme.colors.success },
    dotCurrent: { backgroundColor: theme.colors.primary, width: 18, height: 18, borderRadius: 9, marginLeft: -2, marginRight: 10 },
    stepText: { fontSize: 15, color: '#999' },
    stepTextPassed: { color: theme.colors.text, fontWeight: '500' },
    stepTextCurrent: { color: theme.colors.primary, fontWeight: 'bold', fontSize: 16 },
    timelineLine: { position: 'absolute', left: 36, top: 20, bottom: 40, width: 2, backgroundColor: '#eee', zIndex: 1 },
    actionBtn: { backgroundColor: theme.colors.primary, padding: 16, borderRadius: 12, alignItems: 'center', ...theme.shadows.medium },
    actionBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
