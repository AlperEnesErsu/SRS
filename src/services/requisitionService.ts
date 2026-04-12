import { InventoryItem } from "../types/inventory.types";
import { Requisition } from "../types/procurement.types";

export const requisitionService = {
  checkCriticalStock: (item: InventoryItem): boolean => {
    return item.quantity < item.criticalLevel;
  },

  createRequisitionDraft: (item: InventoryItem): Requisition => {
    return {
      id: `REQ-${Date.now()}`,
      partId: item.id,
      partName: item.name,
      partNumber: item.partNumber,
      // Order enough to get above minimum stock by a safe buffer.
      quantity: Math.max(5, item.criticalLevel - item.quantity + 3),
      reason: "Otomatik: Kritik stok seviyesinin altına düşüldü.",
      status: "DRAFT",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncStatus: "PENDING_SYNC",
    };
  },
};
