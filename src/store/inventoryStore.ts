import { create } from 'zustand';

export type PartStatus = 'IN_STOCK' | 'LOW_STOCK' | 'CRITICAL';
export type RequisitionStatus = 'DRAFT' | 'APPROVED' | 'ORDER_PLACED' | 'SHIPPED' | 'DELIVERED';

export interface InventoryItem {
    id: string;
    partNumber: string;
    name: string;
    quantity: number;
    minQuantity: number;
    location: string;
    status: PartStatus;
}

export interface Requisition {
    id: string;
    partId: string;
    partName: string;
    quantityRequested: number;
    status: RequisitionStatus;
    createdAt: string;
    updatedAt: string;
}

interface InventoryState {
    items: InventoryItem[];
    requisitions: Requisition[];
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    createRequisition: (partId: string, quantityRequested: number) => void;
    updateRequisitionStatus: (reqId: string, newStatus: RequisitionStatus) => void;
    receiveOrder: (reqId: string) => void;
}

// Mock Data
const initialItems: InventoryItem[] = [
    { id: 'PART-001', partNumber: 'PN-1001', name: 'Yağ Filtresi (Ana Motor)', quantity: 4, minQuantity: 5, location: 'Raf A2', status: 'LOW_STOCK' },
    { id: 'PART-002', partNumber: 'PN-1002', name: 'Yakıt Pompası Contası', quantity: 2, minQuantity: 10, location: 'Dolap C', status: 'CRITICAL' },
    { id: 'PART-003', partNumber: 'PN-1003', name: 'Soğutma Suyu Valfi', quantity: 15, minQuantity: 3, location: 'Raf B1', status: 'IN_STOCK' },
    { id: 'PART-004', partNumber: 'PN-1004', name: 'Piston Segman Seti', quantity: 0, minQuantity: 2, location: 'Ana Depo', status: 'CRITICAL' },
];

const initialRequisitions: Requisition[] = [
    { id: 'REQ-1001', partId: 'PART-004', partName: 'Piston Segman Seti', quantityRequested: 5, status: 'ORDER_PLACED', createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date().toISOString() },
    { id: 'REQ-1002', partId: 'PART-002', partName: 'Yakıt Pompası Contası', quantityRequested: 20, status: 'APPROVED', createdAt: new Date(Date.now() - 3600000).toISOString(), updatedAt: new Date().toISOString() },
];

export const useInventoryStore = create<InventoryState>((set, get) => ({
    items: initialItems,
    requisitions: initialRequisitions,
    searchQuery: '',
    setSearchQuery: (query) => set({ searchQuery: query }),

    createRequisition: (partId, quantityRequested) => {
        const part = get().items.find(i => i.id === partId);
        if (!part) return;

        const newReq: Requisition = {
            id: `REQ-${Math.floor(Math.random() * 9000) + 1000}`,
            partId: part.id,
            partName: part.name,
            quantityRequested,
            status: 'DRAFT',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        set((state) => ({
            requisitions: [newReq, ...state.requisitions]
        }));
    },

    updateRequisitionStatus: (reqId, newStatus) => {
        set((state) => ({
            requisitions: state.requisitions.map(req =>
                req.id === reqId
                    ? { ...req, status: newStatus, updatedAt: new Date().toISOString() }
                    : req
            )
        }));
    },

    receiveOrder: (reqId) => {
        const req = get().requisitions.find(r => r.id === reqId);
        if (!req || req.status === 'DELIVERED') return;

        set((state) => ({
            requisitions: state.requisitions.map(r =>
                r.id === reqId
                    ? { ...r, status: 'DELIVERED', updatedAt: new Date().toISOString() }
                    : r
            ),
            items: state.items.map(item =>
                item.id === req.partId
                    ? {
                        ...item,
                        quantity: item.quantity + req.quantityRequested,
                        status: (item.quantity + req.quantityRequested) > item.minQuantity ? 'IN_STOCK' : 'CRITICAL'
                    }
                    : item
            )
        }));
    }
}));
