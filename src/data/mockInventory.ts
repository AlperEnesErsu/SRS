import { InventoryItem } from "../types/inventory.types";

const categories = [
  "Engine",
  "Electrical",
  "Hydraulics",
  "Deck",
  "Safety",
  "HVAC",
];
const locations = [
  "Engine Room A",
  "Storage B",
  "Bridge Locker",
  "Workshop",
  "Pump Room",
];

export const mockInventory: InventoryItem[] = Array.from({ length: 400 }).map(
  (_, i) => {
    const isCritical = i < 10;
    // If critical, quantity is strictly less than criticalLevel
    const quantity = isCritical
      ? Math.floor(Math.random() * 4)
      : Math.floor(Math.random() * 50) + 10;
    const criticalLevel = isCritical
      ? quantity + Math.floor(Math.random() * 5) + 1
      : 5;
    const category = categories[i % categories.length];

    return {
      id: `INV-${String(i + 1).padStart(4, "0")}`,
      partNumber: `PN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      name: `${category} Part ${i + 1}`,
      description: `A necessary replacement part for ${category.toLowerCase()} systems.`,
      category,
      quantity,
      criticalLevel,
      location: locations[i % locations.length],
      qrCode: `QR-INV-${String(i + 1).padStart(4, "0")}`,
      imageUri: `https://picsum.photos/seed/part${i}/200`,
      tags: [category.toLowerCase(), "spare", `part${i + 1}`],
    };
  },
);
