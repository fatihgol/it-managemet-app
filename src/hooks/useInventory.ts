import { useCallback, useMemo } from 'react';
import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { InventoryItem, InventoryType } from '../types/inventory.types';
import type { DeploymentType, LicenseStatus, UsageStatus } from '../types/common.types';
import { useInventoryStorage } from './useInventoryStorage';

interface InventoryFilters {
  search: string;
  deploymentType: DeploymentType | '';
  usageStatus: UsageStatus | '';
  inventoryType: InventoryType | '';
  itDepartment: string;
  supplierId: string;
  licenseStatus: LicenseStatus | '';
}

const DEFAULT_FILTERS: InventoryFilters = {
  search: '',
  deploymentType: '',
  usageStatus: '',
  inventoryType: '',
  itDepartment: '',
  supplierId: '',
  licenseStatus: '',
};

export function useInventory() {
  const storage = useInventoryStorage();
  const [filters, setFiltersState] = useState<InventoryFilters>(DEFAULT_FILTERS);

  const filteredItems = useMemo(() => {
    return storage.items.filter((item) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.supplierName.toLowerCase().includes(q) ||
          item.itSystemOwner.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filters.deploymentType && item.deploymentType !== filters.deploymentType) return false;
      if (filters.usageStatus && item.usageStatus !== filters.usageStatus) return false;
      if (filters.inventoryType && item.inventoryType !== filters.inventoryType) return false;
      if (filters.itDepartment && item.itDepartment !== filters.itDepartment) return false;
      if (filters.supplierId && item.supplierId !== filters.supplierId) return false;
      if (filters.licenseStatus && item.licenseStatus !== filters.licenseStatus) return false;
      return true;
    });
  }, [storage.items, filters]);

  const setFilters = useCallback((f: Partial<InventoryFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...f }));
  }, []);

  const addItem = useCallback((data: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newItem: InventoryItem = { ...data, id: uuidv4(), createdAt: now, updatedAt: now };
    storage.addItem(newItem);
    return newItem;
  }, [storage]);

  const updateItem = useCallback((id: string, data: Partial<InventoryItem>) => {
    const existing = storage.items.find((i) => i.id === id);
    if (!existing) return;
    storage.updateItem({ ...existing, ...data, updatedAt: new Date().toISOString() });
  }, [storage]);

  const deleteItem = useCallback((id: string) => {
    storage.deleteItem(id);
  }, [storage]);

  const getItemById = useCallback((id: string) => {
    return storage.items.find((item) => item.id === id);
  }, [storage.items]);

  const getItemsBySupplier = useCallback((supplierId: string) => {
    return storage.items.filter((item) => item.supplierId === supplierId);
  }, [storage.items]);

  return {
    items: filteredItems,
    allItems: storage.items,
    loading: false,
    total: filteredItems.length,
    filters,
    setFilters,
    addItem,
    updateItem,
    deleteItem,
    getItemById,
    getItemsBySupplier,
    resetToDefaults: storage.resetToDefaults,
  };
}
