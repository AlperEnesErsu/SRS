import { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { inventorySearch } from '@/src/services/inventorySearch';
import { InventoryItem } from '@/src/types/inventory.types';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function InventoryScreen() {
    const router = useRouter();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [scanning, setScanning] = useState(false);
    const [permission, requestPermission] = useCameraPermissions();

    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        try {
            inventorySearch.searchByText('').then(items => {
                setResults(items);
                setLoading(false);
            }).catch(e => {
                setErrorMsg('Promise Error: ' + e?.message);
                setLoading(false);
            });
        } catch (e: any) {
            setErrorMsg('Sync Error: ' + e?.message);
            setLoading(false);
        }
    }, []);

    const handleSearch = async (text: string) => {
        setQuery(text);
        try {
            setLoading(true);
            const items = await inventorySearch.searchByText(text || '');
            setResults(items);
            setLoading(false);
        } catch (e: any) {
            setErrorMsg('Search Error: ' + e?.message);
            setLoading(false);
        }
    };

    const handleBarcodeScanned = async ({ data }: { data: string }) => {
        setScanning(false);
        setLoading(true);
        const item = await inventorySearch.searchByQR(data);
        setLoading(false);
        if (item) {
            router.push(`/inventory/${item.id}` as any);
        } else {
            Alert.alert('Hata', 'Barkodla eşleşen parça bulunamadı.');
        }
    };

    const handleImageSearch = async () => {
        setLoading(true);
        const items = await inventorySearch.searchByImage('mock_uri');
        setResults(items);
        setQuery(''); // Clear text query
        setLoading(false);
    };

    const startScan = async () => {
        if (!permission?.granted) {
            const { granted } = await requestPermission();
            if (!granted) {
                Alert.alert('Hata', 'Kamera izni gerekli.');
                return;
            }
        }
        setScanning(true);
    };

    const renderItem = ({ item }: { item: InventoryItem }) => {
        const isCritical = item.quantity < item.criticalLevel;
        return (
            <TouchableOpacity
                style={[styles.card, isCritical && styles.cardCritical]}
                onPress={() => router.push(`/inventory/${item.id}` as any)}
            >
                <Image source={{ uri: item.imageUri }} style={styles.image} contentFit="cover" />
                <View style={styles.cardInfo}>
                    <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.partNumber}>{item.partNumber}</Text>
                    <Text style={styles.location}>Konum: {item.location}</Text>
                </View>
                <View style={styles.quantityContainer}>
                    <Text style={[styles.quantity, isCritical && styles.quantityCritical]}>{item.quantity}</Text>
                    <Text style={styles.quantityLabel}>Stok</Text>
                    {isCritical && <IconSymbol name="exclamationmark.triangle.fill" size={16} color={Colors.light.error} />}
                </View>
            </TouchableOpacity>
        );
    };

    if (scanning) {
        return (
            <View style={styles.container}>
                <CameraView
                    style={StyleSheet.absoluteFillObject}
                    facing="back"
                    onBarcodeScanned={handleBarcodeScanned}
                    barcodeScannerSettings={{
                        barcodeTypes: ['qr', 'ean13', 'ean8', 'code128'],
                    }}
                />
                <TouchableOpacity style={styles.closeButton} onPress={() => setScanning(false)}>
                    <Text style={styles.closeText}>İptal</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.searchContainer}>
                <IconSymbol name="magnifyingglass" size={20} color={Colors.light.icon} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Parça ara..."
                    value={query}
                    onChangeText={handleSearch}
                />
            </View>

            <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.actionButton} onPress={startScan}>
                    <IconSymbol name="qrcode.viewfinder" size={24} color="#fff" />
                    <Text style={styles.actionText}>QR Tara</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionButton, styles.photoButton]} onPress={handleImageSearch}>
                    <IconSymbol name="camera.fill" size={24} color="#fff" />
                    <Text style={styles.actionText}>Fotoğrafla Bul</Text>
                </TouchableOpacity>
            </View>

            {errorMsg ? (
                <View style={{ padding: 20 }}>
                    <Text style={{ color: 'red', fontSize: 16 }}>{errorMsg}</Text>
                </View>
            ) : loading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.light.tint} />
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
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        margin: 16,
        marginTop: 60, // For top safe area roughly
        borderRadius: 8,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#e1e1e1'
    },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, height: 48, fontSize: 16 },
    actionButtons: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 16, gap: 12 },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: Colors.light.tint,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8
    },
    photoButton: { backgroundColor: '#4b5563' },
    actionText: { color: '#fff', fontSize: 16, fontWeight: '600' },
    list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: 'transparent'
    },
    cardCritical: { borderColor: Colors.light.error },
    image: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#f3f4f6' },
    cardInfo: { flex: 1, marginLeft: 12 },
    name: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
    partNumber: { fontSize: 14, color: '#6b7280', marginTop: 4 },
    location: { fontSize: 12, color: '#9ca3af', marginTop: 4 },
    quantityContainer: { alignItems: 'center', justifyContent: 'center', minWidth: 50 },
    quantity: { fontSize: 20, fontWeight: 'bold', color: Colors.light.tint },
    quantityCritical: { color: Colors.light.error },
    quantityLabel: { fontSize: 12, color: '#6b7280' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    closeButton: {
        position: 'absolute',
        bottom: 40,
        alignSelf: 'center',
        backgroundColor: '#000',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24
    },
    closeText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
