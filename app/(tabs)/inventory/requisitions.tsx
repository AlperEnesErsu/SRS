import { Platform,  View, Text, StyleSheet, FlatList, Pressable  } from 'react-native';
import { useState, useCallback } from 'react';
import { useRequisitionStore } from '@/src/store/requisitionStore';
import { Requisition, RequisitionStatus } from '@/src/types/procurement.types';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { USER_ROLE } from '@/constants/roles';

type Tab = 'PENDING' | 'APPROVED' | 'REJECTED';

export default function RequisitionsScreen() {
    const [activeTab, setActiveTab] = useState<Tab>('PENDING');
    const requisitions = useRequisitionStore(state => state.requisitions);
    const updateStatus = useRequisitionStore(state => state.updateStatus);
    const isChief = USER_ROLE === 'CHIEF_ENGINEER'; // Mock feature constraint

    const filtered = requisitions.filter(req => {
        if (activeTab === 'PENDING') return req.status === 'PENDING_APPROVAL' || req.status === 'DRAFT';
        if (activeTab === 'APPROVED') return req.status === 'APPROVED' || req.status === 'ORDERED' || req.status === 'SHIPPED' || req.status === 'DELIVERED';
        if (activeTab === 'REJECTED') return req.status === 'REJECTED';
        return true;
    });

    const handleApprove = (id: string) => {
        updateStatus(id, 'APPROVED', 'Chief Engineer');
    };

    const handleReject = (id: string) => {
        updateStatus(id, 'REJECTED', 'Chief Engineer');
    };

    const handleSendApproval = (id: string) => {
        updateStatus(id, 'PENDING_APPROVAL');
    };

    const renderItem = useCallback(({ item }: { item: Requisition }) => {
        return (
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.partName}>{item.partName}</Text>
                    <View style={[styles.badge, styles[`badge_${item.status}`]]}>
                        <Text style={styles.badgeText}>{item.status.replace('_', ' ')}</Text>
                    </View>
                </View>
                <Text style={styles.partNumber}>PN: {item.partNumber}</Text>
                <Text style={styles.quantity}>Talep Edilen: {item.quantity} Adet</Text>
                <Text style={styles.reason}>Sebep: {item.reason}</Text>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>

                <View style={styles.actions}>
                    {item.status === 'DRAFT' && (
                        <Pressable style={[styles.primaryBtn, Platform.OS === 'web' && { cursor: 'pointer' } as any]} onPress={() => handleSendApproval(item.id)}>
                            <Text style={styles.btnText}>Onaya Gönder</Text>
                        </Pressable>
                    )}

                    {isChief && item.status === 'PENDING_APPROVAL' && (
                        <>
                            <Pressable style={[styles.approveBtn, Platform.OS === 'web' && { cursor: 'pointer' } as any]} onPress={() => handleApprove(item.id)}>
                                <IconSymbol name="checkmark" size={16} color="#fff" />
                                <Text style={styles.btnText}>Onayla</Text>
                            </Pressable>
                            <Pressable style={[styles.rejectBtn, Platform.OS === 'web' && { cursor: 'pointer' } as any]} onPress={() => handleReject(item.id)}>
                                <IconSymbol name="xmark" size={16} color="#fff" />
                                <Text style={styles.btnText}>Reddet</Text>
                            </Pressable>
                        </>
                    )}
                </View>

                {item.syncStatus === 'PENDING_SYNC' && (
                    <View style={styles.offlineWarning}>
                        <IconSymbol name="wifi.slash" size={12} color="#f59e0b" />
                        <Text style={styles.offlineText}>Senkronizasyon Bekliyor</Text>
                    </View>
                )}
            </View>
        );
    }, [activeTab, requisitions, isChief]);

    return (
        <View style={styles.container}>
            <View style={styles.tabs}>
                <Pressable
                    style={[[styles.tab, activeTab === 'PENDING' && styles.activeTab], Platform.OS === 'web' && { cursor: 'pointer' } as any]}
                    onPress={() => setActiveTab('PENDING')}
                >
                    <Text style={[styles.tabText, activeTab === 'PENDING' && styles.activeTabText]}>Bekleyen</Text>
                </Pressable>
                <Pressable
                    style={[[styles.tab, activeTab === 'APPROVED' && styles.activeTab], Platform.OS === 'web' && { cursor: 'pointer' } as any]}
                    onPress={() => setActiveTab('APPROVED')}
                >
                    <Text style={[styles.tabText, activeTab === 'APPROVED' && styles.activeTabText]}>Onaylananlar</Text>
                </Pressable>
                <Pressable
                    style={[[styles.tab, activeTab === 'REJECTED' && styles.activeTab], Platform.OS === 'web' && { cursor: 'pointer' } as any]}
                    onPress={() => setActiveTab('REJECTED')}
                >
                    <Text style={[styles.tabText, activeTab === 'REJECTED' && styles.activeTabText]}>Reddedilenler</Text>
                </Pressable>
            </View>

            <FlatList
                data={filtered}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.emptyText}>Kayıt bulunamadı.</Text>}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.light.background },
    tabs: { flexDirection: 'row', padding: 16, paddingTop: 60, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
    tab: { flex: 1, alignItems: 'center', paddingVertical: 12 },
    activeTab: { borderBottomWidth: 2, borderBottomColor: Colors.light.tint },
    tabText: { color: '#6b7280', fontWeight: '500' },
    activeTabText: { color: Colors.light.tint, fontWeight: 'bold' },
    list: { padding: 16, gap: 16 },
    card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
    partName: { fontSize: 18, fontWeight: 'bold', color: '#111827', flex: 1 },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
    badgeText: { fontSize: 10, fontWeight: 'bold', color: '#fff' },
    badge_DRAFT: { backgroundColor: '#9ca3af' },
    badge_PENDING_APPROVAL: { backgroundColor: '#f59e0b' },
    badge_APPROVED: { backgroundColor: '#10b981' },
    badge_REJECTED: { backgroundColor: '#ef4444' },
    badge_ORDERED: { backgroundColor: '#3b82f6' },
    badge_SHIPPED: { backgroundColor: '#6366f1' },
    badge_DELIVERED: { backgroundColor: '#8b5cf6' },
    partNumber: { fontSize: 14, color: '#6b7280', marginBottom: 4 },
    quantity: { fontSize: 14, fontWeight: '500', color: '#374151', marginBottom: 4 },
    reason: { fontSize: 14, color: '#4b5563', marginBottom: 8 },
    date: { fontSize: 12, color: '#9ca3af', marginBottom: 12 },
    actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
    primaryBtn: { flex: 1, backgroundColor: Colors.light.tint, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
    approveBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#10b981', paddingVertical: 10, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 6 },
    rejectBtn: { flex: 1, flexDirection: 'row', backgroundColor: '#ef4444', paddingVertical: 10, borderRadius: 8, justifyContent: 'center', alignItems: 'center', gap: 6 },
    btnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
    emptyText: { textAlign: 'center', marginTop: 40, color: '#6b7280' },
    offlineWarning: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
    offlineText: { fontSize: 12, color: '#f59e0b' }
});
