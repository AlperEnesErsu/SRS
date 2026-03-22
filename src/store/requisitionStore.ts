import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Requisition, RequisitionStatus } from '../types/procurement.types';
import { mockRequisitions } from '../data/mockRequisitions';

interface RequisitionState {
    requisitions: Requisition[];
    addRequisition: (req: Requisition) => void;
    updateStatus: (id: string, status: RequisitionStatus, approvedBy?: string) => void;
    deleteRequisition: (id: string) => void;
    updateSyncStatus: (id: string, syncStatus: 'SYNCED' | 'PENDING_SYNC') => void;
}

export const useRequisitionStore = create<RequisitionState>()(
    persist(
        (set) => ({
            requisitions: [...mockRequisitions],
            addRequisition: (req) =>
                set((state) => ({ requisitions: [req, ...state.requisitions] })),
            updateStatus: (id, status, approvedBy) =>
                set((state) => ({
                    requisitions: state.requisitions.map((req) =>
                        req.id === id ? { ...req, status, approvedBy } : req
                    ),
                })),
            deleteRequisition: (id) =>
                set((state) => ({
                    requisitions: state.requisitions.filter((req) => req.id !== id),
                })),
            updateSyncStatus: (id, syncStatus) =>
                set((state) => ({
                    requisitions: state.requisitions.map((req) =>
                        req.id === id ? { ...req, syncStatus } : req
                    ),
                })),
        }),
        {
            name: 'requisition-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
