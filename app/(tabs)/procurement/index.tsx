import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useRequisitionStore } from '@/src/store/requisitionStore';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Requisition } from '@/src/types/procurement.types';
import OfflineBanner from '@/components/OfflineBanner';

export default function ProcurementScreen() {
    const router = useRouter();
    const requisitions = useRequisitionStore(state => state.requisitions);

    const activeOrders = requisitions.filter(req =>
        ['APPROVED', 'ORDER_PLACED', 'SHIPPED', 'DELIVERED'].includes(req.status)
    );

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'APPROVED': return 'checkmark.circle.fill';
            case 'ORDER_PLACED': return 'cart.fill';
            case 'SHIPPED': return 'shippingbox.fill';
            case 'DELIVERED': return 'house.fill';
            default: return 'circle';
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return '#10b981';
            case 'ORDER_PLACED': return '#3b82f6';
            case 'SHIPPED': return '#6366f1';
            case 'DELIVERED': return '#8b5cf6';
            default: return '#9ca3af';
        }
    };

    const renderItem = ({ item }: { item: Requisition }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/procurement/${item.id}` as any)}
        >
            <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.partName}>{item.partName}</Text>
                    <Text style={styles.partNumber}>PN: {item.partNumber} • {item.quantity} Adet</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color="#9ca3af" />
            </View>

            <View style={styles.statusContainer}>
                <IconSymbol name={getStatusIcon(item.status)} size={20} color={getStatusColor(item.status)} />
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                    {item.status.replace('_', ' ')}
                </Text>
            </View>

            {item.supplier && (
                <Text style={styles.supplierText}>Tedarikçi: {item.supplier}</Text>
            )}

            {item.estimatedDelivery && (
                <Text style={styles.dateText}>
                    Tahmini Teslimat: {new Date(item.estimatedDelivery).toLocaleDateString()}
                </Text>
            )}
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <OfflineBanner />
            <View style={styles.header}>
                <Text style={styles.title}>Aktif Siparişler</Text>
            </View>
            <FlatList
                data={activeOrders}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.light.background },
    header: { padding: 16, paddingTop: 60, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
    title: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
    list: { padding: 16, gap: 12 },
    card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#e5e7eb', elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    partName: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
    partNumber: { fontSize: 14, color: '#6b7280', marginTop: 2 },
    statusContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, backgroundColor: '#f9fafb', padding: 8, borderRadius: 8 },
    statusText: { fontWeight: '600', fontSize: 14 },
    supplierText: { fontSize: 14, color: '#4b5563', marginBottom: 4 },
    dateText: { fontSize: 13, color: '#6b7280' }
});
