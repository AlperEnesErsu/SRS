import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { mockRequisitions } from "../data/mockRequisitions";
import { Requisition, RequisitionStatus } from "../types/procurement.types";

const requisitionStatusSequence: RequisitionStatus[] = [
  "DRAFT",
  "PENDING",
  "OFFICE_REVIEWING",
  "APPROVED",
  "ORDERED",
  "IN_TRANSIT",
  "DELIVERED",
];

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
  advanceStatus: (id: string) => void;
}

// Web ve native için platform'a göre storage seç
const getStorage = () => {
  if (Platform.OS === "web") {
    return createJSONStorage(() => localStorage);
  }
  return createJSONStorage(() => AsyncStorage);
};

export const useRequisitionStore = create<RequisitionState>()(
  persist(
    (set) => ({
      requisitions: [...mockRequisitions],
      addRequisition: (req) =>
        set((state) => ({
          requisitions: [
            { ...req, updatedAt: req.updatedAt ?? new Date().toISOString() },
            ...state.requisitions,
          ],
        })),
      updateStatus: (id, status, approvedBy) =>
        set((state) => ({
          requisitions: state.requisitions.map((req) =>
            req.id === id
              ? {
                  ...req,
                  status,
                  approvedBy,
                  updatedAt: new Date().toISOString(),
                  syncStatus:
                    req.syncStatus === "PENDING_SYNC"
                      ? "PENDING_SYNC"
                      : "SYNCED",
                }
              : req,
          ),
        })),
      advanceStatus: (id) =>
        set((state) => ({
          requisitions: state.requisitions.map((req) => {
            if (req.id !== id) return req;

            const currentIndex = requisitionStatusSequence.indexOf(req.status);
            if (
              currentIndex === -1 ||
              currentIndex === requisitionStatusSequence.length - 1
            ) {
              return req;
            }

            return {
              ...req,
              status: requisitionStatusSequence[currentIndex + 1],
              updatedAt: new Date().toISOString(),
              syncStatus: "PENDING_SYNC",
            };
          }),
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
