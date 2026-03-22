import React, { useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, Pressable, SafeAreaView, Platform, Alert } from 'react-native';
import { useInventoryStore, InventoryItem } from '@/src/store/inventoryStore';
import { theme } from '@/src/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function InventoryScreen() {
    const { items, searchQuery, setSearchQuery, createRequisition } = useInventoryStore();

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.partNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreateRequisition = (item: InventoryItem) => {
        Alert.alert(
            "Talep Oluştur",
            `${item.name} için acil satın alma talebi oluşturulsun mu?`,
            [
                { text: "İptal", style: "cancel" },
                {
                    text: "Oluştur",
                    onPress: () => {
                        createRequisition(item.id, Math.max(item.minQuantity * 2, 5));
                        Alert.alert("Başarılı", "Talep başarıyla oluşturuldu.");
                    }
                }
            ]
        );
    };

    const renderItem = useCallback(({ item }: { item: InventoryItem }) => {
        const isCritical = item.quantity <= item.minQuantity;

        return (
            <View style={[styles.card, isCritical && styles.cardCritical]}>
                <View style={styles.cardHeader}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <View style={[styles.badge, isCritical ? styles.badgeDanger : styles.badgeSuccess]}>
                        <Text style={styles.badgeText}>{isCritical ? 'Kritik' : 'Stokta'}</Text>
                    </View>
                </View>

                <Text style={styles.itemRef}>PN: {item.partNumber} | Konum: {item.location}</Text>

                <View style={styles.quantityRow}>
                    <Text style={styles.quantityText}>Mevcut: <Text style={isCritical ? styles.textDanger : undefined}>{item.quantity}</Text></Text>
                    <Text style={styles.quantityText}>Min: {item.minQuantity}</Text>
                </View>

                {isCritical && (
                    <Pressable
                        style={[styles.actionBtn, Platform.OS === 'web' && { cursor: 'pointer' } as any]}
                        onPress={() => handleCreateRequisition(item)}
                    >
                        <IconSymbol name="cart.badge.plus" size={18} color="#fff" />
                        <Text style={styles.actionBtnText}>Yeni Talep Yarat</Text>
                    </Pressable>
                )}
            </View>
        );
    }, [handleCreateRequisition]);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Stok Yönetimi</Text>
            </View>

            <View style={styles.searchBar}>
                <IconSymbol name="magnifyingglass" size={20} color={theme.colors.textSecondary} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Parça adı veya numarası ara..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <Pressable style={[styles.qrBtn, Platform.OS === 'web' && { cursor: 'pointer' } as any]} onPress={() => Alert.alert('Gelişmiş Kamera', 'QR okuma daha sonra aktif edilecektir.')}>
                    <IconSymbol name="qrcode.viewfinder" size={20} color="#fff" />
                </Pressable>
            </View>

            <FlatList
                data={filteredItems}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: { padding: theme.spacing.m, paddingTop: Platform.OS === 'android' ? 40 : theme.spacing.m },
    title: { ...theme.typography.header, color: theme.colors.primaryDark },
    searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.colors.card, margin: theme.spacing.m, paddingHorizontal: theme.spacing.m, borderRadius: 12, ...theme.shadows.subtle, height: 50 },
    searchInput: { flex: 1, marginLeft: theme.spacing.s, fontSize: 16 },
    qrBtn: { backgroundColor: theme.colors.primary, padding: 8, borderRadius: 8 },
    list: { padding: theme.spacing.m, paddingBottom: 100 },
    card: { backgroundColor: theme.colors.card, borderRadius: 12, padding: theme.spacing.m, marginBottom: theme.spacing.m, ...theme.shadows.medium, borderLeftWidth: 4, borderLeftColor: theme.colors.success },
    cardCritical: { borderLeftColor: theme.colors.danger },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    itemName: { ...theme.typography.body, fontWeight: '700', fontSize: 16, flex: 1 },
    itemRef: { color: theme.colors.textSecondary, marginBottom: 10, fontSize: 13 },
    quantityRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, backgroundColor: '#f5f5f5', padding: 8, borderRadius: 6 },
    quantityText: { fontWeight: '600' },
    badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
    badgeDanger: { backgroundColor: '#ffebee' },
    badgeSuccess: { backgroundColor: '#e8f5e9' },
    badgeText: { fontSize: 12, fontWeight: 'bold' },
    textDanger: { color: theme.colors.danger },
    actionBtn: { flexDirection: 'row', backgroundColor: theme.colors.primary, padding: 10, borderRadius: 8, alignItems: 'center', justifyContent: 'center', gap: 8 },
    actionBtnText: { color: '#fff', fontWeight: 'bold' }
});
