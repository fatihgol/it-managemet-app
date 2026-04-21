export type ServiceCategory = 'Training' | 'Consulting' | 'Maintenance';
export type ServiceFrequency = 'OneTime' | 'Periodic' | 'Continuous';
export type ServiceStatus = 'Active' | 'Planned' | 'Completed' | 'Cancelled';

export interface ServiceRecord {
  id: string;
  category: ServiceCategory;
  name: string;
  description: string;
  supplierId: string;
  supplierName: string;
  inventoryId: string;
  inventoryName: string;
  frequency: ServiceFrequency;
  status: ServiceStatus;
  startDate: string;
  endDate: string;
  nextDate: string;
  periodInterval: string;
  participants: string[];
  cost: string;
  currency: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}
