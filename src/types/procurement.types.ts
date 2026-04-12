export type RequisitionStatus =
  | "DRAFT"
  | "PENDING"
  | "OFFICE_REVIEWING"
  | "APPROVED"
  | "ORDERED"
  | "IN_TRANSIT"
  | "DELIVERED";

export interface Requisition {
  id: string;
  partId: string;
  partName: string;
  partNumber: string;
  quantity: number;
  reason: string;
  status: RequisitionStatus;
  createdAt: string;
  updatedAt?: string;
  approvedBy?: string;
  trackingNumber?: string;
  carrier?: string;
  estimatedDelivery?: string;
  supplier?: string;
  lastLocation?: string;
  syncStatus?: "SYNCED" | "PENDING_SYNC";
}
