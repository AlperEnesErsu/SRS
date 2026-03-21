import { mockInventory } from '../data/mockInventory';
import { InventoryItem } from '../types/inventory.types';

export const inventorySearch = {
    searchByText: async (query: string): Promise<InventoryItem[]> => {
        return new Promise((resolve) => {
            if (!query.trim()) {
                resolve(mockInventory);
                return;
            }
            const lowerQuery = query.toLowerCase();
            const results = mockInventory.filter(item =>
                item.name.toLowerCase().includes(lowerQuery) ||
                item.partNumber.toLowerCase().includes(lowerQuery) ||
                item.description.toLowerCase().includes(lowerQuery) ||
                item.category.toLowerCase().includes(lowerQuery)
            );
            resolve(results);
        });
    },

    searchByQR: async (code: string): Promise<InventoryItem | null> => {
        return new Promise((resolve) => {
            const result = mockInventory.find(item => item.qrCode === code) || null;
            resolve(result);
        });
    },

    searchByImage: async (imageUri: string): Promise<InventoryItem[]> => {
        // MOCK implementation: Simulate a mock vision API matching
        return new Promise((resolve) => {
            setTimeout(() => {
                // Return a random subset simulating a visual match
                const shuffled = [...mockInventory].sort(() => 0.5 - Math.random());
                resolve(shuffled.slice(0, 5));
            }, 500); // simulate network delay
        });
    }
};
