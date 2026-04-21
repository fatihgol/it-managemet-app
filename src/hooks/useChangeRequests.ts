import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { ChangeRequest } from '../types/changeRequest.types';
import type { ChangeStatus, ChangeType, Priority } from '../types/common.types';
import { changeRequestsData } from '../data/changeRequests.data';
import { isThisWeek, isLastWeek } from '../utils/dateUtils';

interface ChangeFilters {
  search: string;
  durum: ChangeStatus | '';
  degisiklikTipi: ChangeType | '';
  oncelik: Priority | '';
  etkilenenSistemId: string;
}

const DEFAULT_FILTERS: ChangeFilters = {
  search: '',
  durum: '',
  degisiklikTipi: '',
  oncelik: '',
  etkilenenSistemId: '',
};

let counter = changeRequestsData.length + 1;

export function useChangeRequests() {
  const [requests, setRequests] = useState<ChangeRequest[]>(changeRequestsData);
  const [filters, setFiltersState] = useState<ChangeFilters>(DEFAULT_FILTERS);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          r.changeNo.toLowerCase().includes(q) ||
          r.baslik.toLowerCase().includes(q) ||
          r.talepEden.toLowerCase().includes(q) ||
          r.etkilenenSistemlerAd.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (filters.durum && r.durum !== filters.durum) return false;
      if (filters.degisiklikTipi && r.degisiklikTipi !== filters.degisiklikTipi) return false;
      if (filters.oncelik && r.oncelik !== filters.oncelik) return false;
      if (filters.etkilenenSistemId && !r.etkilenenSistemler.includes(filters.etkilenenSistemId)) return false;
      return true;
    });
  }, [requests, filters]);

  const setFilters = useCallback((f: Partial<ChangeFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...f }));
  }, []);

  const addRequest = useCallback((data: Omit<ChangeRequest, 'id' | 'changeNo' | 'olusturmaTarihi' | 'guncellenmeTarihi'>) => {
    const now = new Date().toISOString();
    const year = new Date().getFullYear();
    const num = String(counter++).padStart(3, '0');
    const changeNo = `DEG-${year}-${num}`;
    const newRequest: ChangeRequest = { ...data, id: uuidv4(), changeNo, olusturmaTarihi: now, guncellenmeTarihi: now };
    setRequests((prev) => [newRequest, ...prev]);
    return newRequest;
  }, []);

  const updateRequest = useCallback((id: string, data: Partial<ChangeRequest>) => {
    setRequests((prev) =>
      prev.map((r) => r.id === id ? { ...r, ...data, guncellenmeTarihi: new Date().toISOString() } : r)
    );
  }, []);

  const deleteRequest = useCallback((id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const getRequestById = useCallback((id: string) => {
    return requests.find((r) => r.id === id);
  }, [requests]);

  const updateStatus = useCallback((id: string, durum: ChangeStatus, yorum?: string) => {
    setRequests((prev) =>
      prev.map((r) => r.id === id ? {
        ...r,
        durum,
        guncellenmeTarihi: new Date().toISOString(),
        ...(yorum ? { sonuc: yorum } : {}),
      } : r)
    );
  }, []);

  const getApprovedThisWeek = useCallback(() => {
    return requests.filter((r) => r.durum === 'Onaylandı' && r.onayZinciri.some(
      (a) => a.durum === 'Onaylandı' && a.adim === 'Değişiklik Komitesi Onayı' && a.tarih && isThisWeek(a.tarih)
    ));
  }, [requests]);

  const getApprovedLastWeek = useCallback(() => {
    return requests.filter((r) => r.durum === 'Onaylandı' && r.onayZinciri.some(
      (a) => a.durum === 'Onaylandı' && a.adim === 'Değişiklik Komitesi Onayı' && a.tarih && isLastWeek(a.tarih)
    ));
  }, [requests]);

  const getPostponed = useCallback(() => {
    return requests.filter((r) => r.durum === 'Ertelendi');
  }, [requests]);

  return {
    requests: filteredRequests,
    allRequests: requests,
    loading: false,
    total: filteredRequests.length,
    filters,
    setFilters,
    addRequest,
    updateRequest,
    deleteRequest,
    getRequestById,
    updateStatus,
    getApprovedThisWeek,
    getApprovedLastWeek,
    getPostponed,
  };
}
