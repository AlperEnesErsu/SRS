export type RequisitionStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'ORDERED' | 'SHIPPED' | 'DELIVERED';

export interface Requisition {
    id: string;
    partId: string;
    partName: string;
    partNumber: string;
    quantity: number;
    reason: string;
    status: RequisitionStatus;
    createdAt: string;
    approvedBy?: string;
    trackingNumber?: string;
    carrier?: string;
    estimatedDelivery?: string;
    supplier?: string;
    lastLocation?: string;
    syncStatus?: 'SYNCED' | 'PENDING_SYNC';
}
