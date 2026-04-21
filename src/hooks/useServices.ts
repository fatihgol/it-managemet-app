import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { ServiceRecord, ServiceCategory, ServiceStatus } from '../types/service.types';

const STORAGE_KEY = 'ea_services_data';

interface ServiceFilters {
  search: string;
  category: '' | ServiceCategory;
  status: '' | ServiceStatus;
  supplierId: string;
}

const DEFAULT_FILTERS: ServiceFilters = {
  search: '',
  category: '',
  status: '',
  supplierId: '',
};

function migrateRecord(r: ServiceRecord): ServiceRecord {
  // participants was previously a string, migrate to string[]
  if (!Array.isArray(r.participants)) {
    const s = r.participants as unknown as string;
    r.participants = s ? s.split(/[;,]/).map(p => p.trim()).filter(Boolean) : [];
  }
  return r;
}

function loadFromStorage(): ServiceRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return (JSON.parse(raw) as ServiceRecord[]).map(migrateRecord);
  } catch {
    // ignore parse errors
  }
  return [];
}

function safePersist(records: ServiceRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // ignore quota errors
  }
}

export function useServices() {
  const [allRecords, setAllRecords] = useState<ServiceRecord[]>(loadFromStorage);
  const [filters, setFiltersState] = useState<ServiceFilters>(DEFAULT_FILTERS);

  const records = useMemo(() => {
    return allRecords.filter((r) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          r.name.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.supplierName.toLowerCase().includes(q) ||
          r.inventoryName.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filters.category && r.category !== filters.category) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.supplierId && r.supplierId !== filters.supplierId) return false;
      return true;
    });
  }, [allRecords, filters]);

  const setFilters = useCallback((f: Partial<ServiceFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...f }));
  }, []);

  const addRecord = useCallback((data: Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newRecord: ServiceRecord = { ...data, id: uuidv4(), createdAt: now, updatedAt: now };
    setAllRecords((prev) => {
      const updated = [newRecord, ...prev];
      safePersist(updated);
      return updated;
    });
  }, []);

  const updateRecord = useCallback((id: string, data: Partial<ServiceRecord>) => {
    setAllRecords((prev) => {
      const updated = prev.map((r) =>
        r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString() } : r
      );
      safePersist(updated);
      return updated;
    });
  }, []);

  const deleteRecord = useCallback((id: string) => {
    setAllRecords((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      safePersist(updated);
      return updated;
    });
  }, []);

  const getRecordById = useCallback(
    (id: string) => allRecords.find((r) => r.id === id),
    [allRecords]
  );

  return {
    records,
    allRecords,
    filters,
    setFilters,
    addRecord,
    updateRecord,
    deleteRecord,
    getRecordById,
  };
}
