import { Requisition } from '../types/procurement.types';

export const mockRequisitions: Requisition[] = [
    {
        id: 'REQ-001',
        partId: 'INV-0001',
        partName: 'Engine Part 1',
        partNumber: 'PN-123456',
        quantity: 2,
        reason: 'Routine replacement',
        status: 'PENDING_APPROVAL',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        syncStatus: 'SYNCED',
    },
    {
        id: 'REQ-002',
        partId: 'INV-0005',
        partName: 'Safety Part 5',
        partNumber: 'PN-654321',
        quantity: 5,
        reason: 'Low stock',
        status: 'APPROVED',
        createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        approvedBy: 'Chief Engineer',
        syncStatus: 'SYNCED',
    },
    {
        id: 'REQ-003',
        partId: 'INV-0012',
        partName: 'HVAC Part 12',
        partNumber: 'PN-987654',
        quantity: 1,
        reason: 'Damaged item',
        status: 'REJECTED',
        createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
        approvedBy: 'Chief Engineer',
        syncStatus: 'SYNCED',
    }
];
