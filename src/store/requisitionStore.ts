import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { mockRequisitions } from "../data/mockRequisitions";
import { Requisition, RequisitionStatus } from "../types/procurement.types";

interface RequisitionState {
  requisitions: Requisition[];
  addRequisition: (req: Requisition) => void;
  updateStatus: (
    id: string,
    status: RequisitionStatus,
    approvedBy?: string,
  ) => void;
  deleteRequisition: (id: string) => void;
  updateSyncStatus: (id: string, syncStatus: "SYNCED" | "PENDING_SYNC") => void;
}

// Web ve native için platform'a göre storage seç
const getStorage = () => {
  if (Platform.OS === "web") {
    return createJSONStorage(() => localStorage);
  }
  // Native: AsyncStorage lazy import (web bundle'a girmesin)
  const AsyncStorage =
    require("@react-native-async-storage/async-storage").default;
  return createJSONStorage(() => AsyncStorage);
};

export const useRequisitionStore = create<RequisitionState>()(
  persist(
    (set) => ({
      requisitions: [...mockRequisitions],
      addRequisition: (req) =>
        set((state) => ({ requisitions: [req, ...state.requisitions] })),
      updateStatus: (id, status, approvedBy) =>
        set((state) => ({
          requisitions: state.requisitions.map((req) =>
            req.id === id ? { ...req, status, approvedBy } : req,
          ),
        })),
      deleteRequisition: (id) =>
        set((state) => ({
          requisitions: state.requisitions.filter((req) => req.id !== id),
        })),
      updateSyncStatus: (id, syncStatus) =>
        set((state) => ({
          requisitions: state.requisitions.map((req) =>
            req.id === id ? { ...req, syncStatus } : req,
          ),
        })),
    }),
    {
      name: "requisition-storage",
      storage: getStorage(),
    },
  ),
);
