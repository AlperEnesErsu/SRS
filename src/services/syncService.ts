import NetInfo from "@react-native-community/netinfo";
import { useRequisitionStore } from "../store/requisitionStore";

export const syncService = {
  getNetworkStatus: async () => {
    const state = await NetInfo.fetch();
    return state.isConnected;
  },

  syncRequisitions: async () => {
    const isConnected = await syncService.getNetworkStatus();
    if (!isConnected) return;

    const store = useRequisitionStore.getState();
    const pendingRequisitions = store.requisitions.filter(
      (req) => req.syncStatus === "PENDING_SYNC",
    );

    if (pendingRequisitions.length === 0) return;

    // Simulate network delay
    setTimeout(() => {
      pendingRequisitions.forEach((req) => {
        if (req.status === "PENDING") {
          store.updateStatus(req.id, "OFFICE_REVIEWING");
        }
        store.updateSyncStatus(req.id, "SYNCED");
      });
      console.log(`${pendingRequisitions.length} öğe senkronize edildi.`);
    }, 1500);
  },
};
