export interface InventoryItem {
  id: string;
  partNumber: string;
  name: string;
  description: string;
  category: string;
  quantity: number;
  criticalLevel: number;
  location: string;
  qrCode: string;
  imageUri?: string;
  tags: string[];
}
