import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Supplier } from '../types/supplier.types';
import { suppliersData } from '../data/suppliers.data';

interface SupplierFilters {
  search: string;
  aktif: '' | 'true' | 'false';
  hizmetTuru: string;
}

const DEFAULT_FILTERS: SupplierFilters = { search: '', aktif: '', hizmetTuru: '' };

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(suppliersData);
  const [filters, setFiltersState] = useState<SupplierFilters>(DEFAULT_FILTERS);

  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match = s.ad.toLowerCase().includes(q) ||
          (s.aciklama?.toLowerCase().includes(q) ?? false) ||
          (s.iletisimKisi?.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      if (filters.aktif !== '') {
        const aktifBool = filters.aktif === 'true';
        if (s.aktif !== aktifBool) return false;
      }
      if (filters.hizmetTuru) {
        if (!s.hizmetTuru.includes(filters.hizmetTuru)) return false;
      }
      return true;
    });
  }, [suppliers, filters]);

  const setFilters = useCallback((f: Partial<SupplierFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...f }));
  }, []);

  const addSupplier = useCallback((data: Omit<Supplier, 'id' | 'olusturmaTarihi' | 'guncellenmeTarihi'>) => {
    const now = new Date().toISOString();
    const newSupplier: Supplier = { ...data, id: uuidv4(), olusturmaTarihi: now, guncellenmeTarihi: now };
    setSuppliers((prev) => [newSupplier, ...prev]);
    return newSupplier;
  }, []);

  const updateSupplier = useCallback((id: string, data: Partial<Supplier>) => {
    setSuppliers((prev) =>
      prev.map((s) => s.id === id ? { ...s, ...data, guncellenmeTarihi: new Date().toISOString() } : s)
    );
  }, []);

  const deleteSupplier = useCallback((id: string) => {
    setSuppliers((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const getSupplierById = useCallback((id: string) => {
    return suppliers.find((s) => s.id === id);
  }, [suppliers]);

  const searchSuppliers = useCallback((term: string) => {
    const q = term.toLowerCase();
    return suppliers.filter((s) => s.ad.toLowerCase().includes(q) || (s.kisaAd?.toLowerCase().includes(q) ?? false));
  }, [suppliers]);

  return {
    suppliers: filteredSuppliers,
    allSuppliers: suppliers,
    loading: false,
    filters,
    setFilters,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    getSupplierById,
    searchSuppliers,
  };
}
