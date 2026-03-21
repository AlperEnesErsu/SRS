import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRequisitionStore } from '@/src/store/requisitionStore';
import { procurementFlow } from '@/src/services/procurementFlow';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { USER_ROLE } from '@/constants/roles';

export default function OrderDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const requisitions = useRequisitionStore(state => state.requisitions);
    const updateStatus = useRequisitionStore(state => state.updateStatus);
    const updateSyncStatus = useRequisitionStore(state => state.updateSyncStatus);

    const order = requisitions.find(r => r.id === id);

    if (!order) {
        return (
            <View style={styles.center}>
                <Text>Sipariş bulunamadı.</Text>
            </View>
        );
    }

    const handleUpdateStatus = () => {
        try {
            const updatedReq = procurementFlow.advanceStatus(order, USER_ROLE);
            if (updatedReq.status !== order.status) {
                updateStatus(updatedReq.id, updatedReq.status, updatedReq.approvedBy);
                updateSyncStatus(updatedReq.id, 'PENDING_SYNC');
                Alert.alert('Başarılı', `Sipariş durumu güncellendi: ${updatedReq.status}`);
            } else {
                Alert.alert('Bilgi', 'Durum zaten son aşamada.');
            }
        } catch (error: any) {
            Alert.alert('Hata', error.message);
        }
    };

    const steps = [
        { key: 'DRAFT', label: 'Taslak' },
        { key: 'PENDING_APPROVAL', label: 'Onay Bekliyor' },
        { key: 'APPROVED', label: 'Onaylandı' },
        { key: 'ORDER_PLACED', label: 'Sipariş Verildi' },
        { key: 'SHIPPED', label: 'Kargoya Verildi' },
        { key: 'DELIVERED', label: 'Teslim Edildi' }
    ];

    const currentIndex = steps.findIndex(s => s.key === order.status);

    return (
        <ScrollView style={styles.container}>
            {order.syncStatus === 'PENDING_SYNC' && (
                <View style={styles.syncBanner}>
                    <IconSymbol name="wifi.slash" size={16} color="#92400e" />
                    <Text style={styles.syncText}>Bu güncelleme senkronize edilmeyi bekliyor (Cihaz çevrimdışı).</Text>
                </View>
            )}

            <View style={styles.header}>
                <Text style={styles.partName}>{order.partName}</Text>
                <Text style={styles.partNumber}>PN: {order.partNumber} • {order.quantity} Adet</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Sipariş Durumu</Text>
                <View style={styles.timeline}>
                    {steps.map((step, index) => {
                        const isCompleted = index < currentIndex;
                        const isActive = index === currentIndex;

                        return (
                            <View key={step.key} style={styles.timelineStep}>
                                <View style={styles.timelineIconContainer}>
                                    {index < steps.length - 1 && (
                                        <View style={[styles.timelineLine, (isCompleted) && styles.timelineLineActive]} />
                                    )}
                                    <View style={[
                                        styles.timelineDot,
                                        isCompleted && styles.timelineDotCompleted,
                                        isActive && styles.timelineDotActive
                                    ]}>
                                        {isCompleted && <IconSymbol name="checkmark" size={12} color="#fff" />}
                                        {isActive && <IconSymbol name="clock.fill" size={12} color="#fff" />}
                                    </View>
                                </View>
                                <Text style={[
                                    styles.timelineText,
                                    isCompleted && styles.timelineTextCompleted,
                                    isActive && styles.timelineTextActive
                                ]}>
                                    {step.label}
                                </Text>
                            </View>
                        );
                    })}
                </View>

                <TouchableOpacity style={styles.updateBtn} onPress={handleUpdateStatus}>
                    <Text style={styles.updateBtnText}>Durumu İlerlet</Text>
                </TouchableOpacity>
                <Text style={styles.roleInfo}>Mevcut Rol: {USER_ROLE}</Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Kargo & Tedarik Bilgileri</Text>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Tedarikçi:</Text>
                    <Text style={styles.infoValue}>{order.supplier || 'Belirlenmedi'}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Kargo Firması:</Text>
                    <Text style={styles.infoValue}>{order.carrier || 'Belirlenmedi'}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Takip No:</Text>
                    <Text style={styles.infoValue}>{order.trackingNumber || 'Yok'}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Son Konum:</Text>
                    <Text style={styles.infoValue}>{order.lastLocation || '-'}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Tahmini Teslimat:</Text>
                    <Text style={styles.infoValue}>
                        {order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'Bilinmiyor'}
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.light.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    syncBanner: { flexDirection: 'row', backgroundColor: '#fef3c7', padding: 12, alignItems: 'center', justifyContent: 'center', gap: 8 },
    syncText: { color: '#92400e', fontSize: 13, fontWeight: '500' },
    header: { padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
    partName: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
    partNumber: { fontSize: 16, color: '#6b7280', marginTop: 4 },
    card: { backgroundColor: '#fff', margin: 16, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e5e7eb' },
    cardTitle: { fontSize: 18, fontWeight: '600', color: '#111827', marginBottom: 16 },
    timeline: { paddingLeft: 8, marginBottom: 24 },
    timelineStep: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 },
    timelineIconContainer: { alignItems: 'center', marginRight: 16, width: 24 },
    timelineLine: { position: 'absolute', top: 24, bottom: -20, width: 2, backgroundColor: '#e5e7eb', left: 11 },
    timelineLineActive: { backgroundColor: '#10b981' },
    timelineDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center', zIndex: 1 },
    timelineDotCompleted: { backgroundColor: '#10b981' },
    timelineDotActive: { backgroundColor: Colors.light.tint },
    timelineText: { fontSize: 15, color: '#9ca3af', marginTop: 2 },
    timelineTextCompleted: { color: '#111827', fontWeight: '500' },
    timelineTextActive: { color: Colors.light.tint, fontWeight: 'bold' },
    updateBtn: { backgroundColor: Colors.light.tint, paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
    updateBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    roleInfo: { textAlign: 'center', marginTop: 8, fontSize: 12, color: '#6b7280' },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
    infoLabel: { fontSize: 14, color: '#6b7280' },
    infoValue: { fontSize: 14, fontWeight: '500', color: '#111827' }
});
