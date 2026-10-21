export type User = { id: string; name: string; email: string; role: 'CS' | 'WAREHOUSE' | 'TECHNICIAN' | 'ADMIN' };
export type Product = { id: string; sku: string; name: string; category: string; stock: number; serialNumbers: { id: string; serial: string }[] };
export type ReturnItem = {
  id: string; code: string; customerName: string; customerPhone: string; reason: string; symptom: string;
  status: string; resolutionNote?: string; technicianNote?: string; dueAt: string; createdAt: string; updatedAt: string;
  product: Product; serialNumber: { id: string; serial: string }; createdBy: { name: string; role: string };
  photos: { id: string; url: string; caption?: string }[];
  activities: { id: string; action: string; note?: string; fromStatus?: string; toStatus?: string; createdAt: string; user: { name: string; role: string } }[];
  allowedTransitions?: string[];
};
