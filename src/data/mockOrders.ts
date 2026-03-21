import { Requisition } from '../types/procurement.types';

export const mockOrders: Requisition[] = [
    {
        id: 'ORD-101',
        partId: 'INV-0020',
        partName: 'Hydraulic Pump C',
        partNumber: 'PN-998877',
        quantity: 1,
        reason: 'Emergency replacement',
        status: 'ORDER_PLACED',
        createdAt: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
        approvedBy: 'Chief Engineer',
        supplier: 'Marine Spares Int.',
        estimatedDelivery: new Date(Date.now() + 172800000).toISOString(), // 2 days from now
        syncStatus: 'SYNCED',
    },
    {
        id: 'ORD-102',
        partId: 'INV-0035',
        partName: 'Navigation Display',
        partNumber: 'PN-112233',
        quantity: 1,
        reason: 'Screen failure',
        status: 'SHIPPED',
        createdAt: new Date(Date.now() - 604800000).toISOString(), // 7 days ago
        approvedBy: 'Captain',
        supplier: 'Electronics Ship Co.',
        trackingNumber: 'TRK-987654321',
        carrier: 'DHL Marine',
        lastLocation: 'Rotterdam Port',
        estimatedDelivery: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
        syncStatus: 'SYNCED',
    },
    {
        id: 'ORD-103',
        partId: 'INV-0042',
        partName: 'Bearing Set XL',
        partNumber: 'PN-445566',
        quantity: 10,
        reason: 'Stock replenishment',
        status: 'DELIVERED',
        createdAt: new Date(Date.now() - 1209600000).toISOString(), // 14 days ago
        approvedBy: 'Chief Engineer',
        supplier: 'Global Bearings Ltd.',
        trackingNumber: 'TRK-123456789',
        carrier: 'FedEx',
        lastLocation: 'Ship Received',
        estimatedDelivery: new Date(Date.now() - 86400000).toISOString(), // Yesterday
        syncStatus: 'SYNCED',
    }
];
