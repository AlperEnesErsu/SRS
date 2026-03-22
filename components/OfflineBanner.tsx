import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { IconSymbol } from './ui/icon-symbol';
import { syncService } from '@/src/services/syncService';

export default function OfflineBanner() {
    const [isConnected, setIsConnected] = useState<boolean | null>(true);
    const [showRestored, setShowRestored] = useState(false);
    const opacity = useState(new Animated.Value(0))[0];

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            const currentlyConnected = state.isConnected;

            if (isConnected === false && currentlyConnected === true) {
                // Just reconnected
                setShowRestored(true);
                Animated.sequence([
                    Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
                    Animated.delay(2000),
                    Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true })
                ]).start(() => setShowRestored(false));

                // Trigger sync
                syncService.syncRequisitions();
            }

            setIsConnected(currentlyConnected);
        });

        return unsubscribe;
    }, [isConnected, opacity]);

    if (isConnected === null) return null;

    if (!isConnected) {
        return (
            <View style={styles.offlineContainer}>
                <IconSymbol name="wifi.slash" size={16} color="#92400e" />
                <Text style={styles.offlineText}>
                    ⚠️ Çevrimdışı mod — değişiklikler senkronize edilecek
                </Text>
            </View>
        );
    }

    if (showRestored) {
        return (
            <Animated.View style={[styles.restoredContainer, { opacity }]}>
                <IconSymbol name="checkmark.circle.fill" size={16} color="#065f46" />
                <Text style={styles.restoredText}>
                    ✅ Bağlantı kuruldu, senkronize ediliyor...
                </Text>
            </Animated.View>
        );
    }

    return null;
}

const styles = StyleSheet.create({
    offlineContainer: {
        flexDirection: 'row',
        backgroundColor: '#fef3c7',
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        paddingTop: 50
    },
    offlineText: { color: '#92400e', fontSize: 13, fontWeight: '500' },
    restoredContainer: {
        flexDirection: 'row',
        backgroundColor: '#d1fae5',
        padding: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        paddingTop: 50
    },
    restoredText: { color: '#065f46', fontSize: 13, fontWeight: '500' }
});
