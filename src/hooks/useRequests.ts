import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  ServiceRequest, RequestCategory, RequestStatus, RequestPriority,
  RequestActivity, RequestAttachment,
} from '../types/request.types';

const STORAGE_KEY_REQUESTS = 'ea_requests_data';
const STORAGE_KEY_CATEGORIES = 'ea_request_categories';

interface RequestFilters {
  search: string;
  categoryId: string;
  status: RequestStatus | '';
  priority: RequestPriority | '';
}

const DEFAULT_FILTERS: RequestFilters = {
  search: '',
  categoryId: '',
  status: '',
  priority: '',
};

// Seed kategoriler
const SEED_CATEGORIES: RequestCategory[] = [
  {
    id: 'cat-hardware',
    type: 'Hardware',
    name: 'Donanım',
    description: 'Bilgisayar, çevre birimi ve donanım ekipman talepleri',
    icon: '💻',
    color: 'primary',
    defaultAssignee: '',
    defaultDepartment: 'Altyapı',
    active: true,
    subCategories: [
      { id: 'hw-1', name: 'Klavye', description: '', approvalRequired: false, slaHours: 48, active: true },
      { id: 'hw-2', name: 'Mouse', description: '', approvalRequired: false, slaHours: 48, active: true },
      { id: 'hw-3', name: 'Monitör', description: '', approvalRequired: true, slaHours: 72, active: true },
      { id: 'hw-4', name: 'Laptop', description: '', approvalRequired: true, slaHours: 120, active: true },
      { id: 'hw-5', name: 'Telefon', description: '', approvalRequired: true, slaHours: 120, active: true },
      { id: 'hw-6', name: 'Yazıcı', description: '', approvalRequired: true, slaHours: 72, active: true },
      { id: 'hw-7', name: 'Diğer Donanım', description: '', approvalRequired: false, slaHours: 48, active: true },
    ],
  },
  {
    id: 'cat-software',
    type: 'Software',
    name: 'Yazılım',
    description: 'Yazılım lisansı, kurulum ve güncelleme talepleri',
    icon: '📦',
    color: 'success',
    defaultAssignee: '',
    defaultDepartment: 'Uygulama Geliştirme',
    active: true,
    subCategories: [
      { id: 'sw-1', name: 'Yeni Yazılım Talebi', description: '', approvalRequired: true, slaHours: 96, active: true },
      { id: 'sw-2', name: 'Yazılım Erişimi', description: '', approvalRequired: false, slaHours: 24, active: true },
      { id: 'sw-3', name: 'Lisans Yenileme', description: '', approvalRequired: true, slaHours: 72, active: true },
      { id: 'sw-4', name: 'Güncelleme Talebi', description: '', approvalRequired: false, slaHours: 72, active: true },
    ],
  },
  {
    id: 'cat-access',
    type: 'Access',
    name: 'Erişim Yönetimi',
    description: 'Sistem erişimi, yetki ve kimlik yönetimi talepleri',
    icon: '🔑',
    color: 'warning',
    defaultAssignee: '',
    defaultDepartment: 'Güvenlik',
    active: true,
    subCategories: [
      { id: 'acc-1', name: 'Sistem Erişimi', description: '', approvalRequired: true, slaHours: 24, active: true },
      { id: 'acc-2', name: 'VPN Erişimi', description: '', approvalRequired: true, slaHours: 48, active: true },
      { id: 'acc-3', name: 'Yetki Artırımı', description: '', approvalRequired: true, slaHours: 48, active: true },
      { id: 'acc-4', name: 'Yeni Kullanıcı Oluşturma', description: '', approvalRequired: true, slaHours: 24, active: true },
      { id: 'acc-5', name: 'Şifre Sıfırlama', description: '', approvalRequired: false, slaHours: 4, active: true },
    ],
  },
  {
    id: 'cat-itservice',
    type: 'ITService',
    name: 'IT Hizmetleri',
    description: 'Genel IT hizmet ve kurulum talepleri',
    icon: '🛠',
    color: 'info',
    defaultAssignee: '',
    defaultDepartment: 'Servis Masası',
    active: true,
    subCategories: [
      { id: 'its-1', name: 'Email Kurulumu', description: '', approvalRequired: false, slaHours: 8, active: true },
      { id: 'its-2', name: 'Ağ Yapılandırma', description: '', approvalRequired: false, slaHours: 24, active: true },
      { id: 'its-3', name: 'Yazıcı Kurulumu', description: '', approvalRequired: false, slaHours: 24, active: true },
      { id: 'its-4', name: 'Yedekleme Talebi', description: '', approvalRequired: false, slaHours: 48, active: true },
    ],
  },
];

function loadCategories(): RequestCategory[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (raw) return JSON.parse(raw) as RequestCategory[];
  } catch {
    // ignore
  }
  localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(SEED_CATEGORIES));
  return SEED_CATEGORIES;
}

function stripAttachments(requests: ServiceRequest[]): ServiceRequest[] {
  return requests.map(r => ({
    ...r,
    attachments: r.attachments.map(a => a.fileContent ? { ...a, fileContent: '' } : a),
  }));
}

function loadRequests(): ServiceRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REQUESTS);
    if (raw) return JSON.parse(raw) as ServiceRequest[];
  } catch {
    // ignore
  }
  return [];
}

function safePersistRequests(requests: ServiceRequest[]) {
  try {
    localStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(stripAttachments(requests)));
  } catch {
    // ignore quota errors
  }
}

function safePersistCategories(cats: RequestCategory[]) {
  try {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(cats));
  } catch {
    // ignore
  }
}

let reqCounter: Record<string, number> = {};

function generateRequestNo(requests: ServiceRequest[]): string {
  const year = new Date().getFullYear();
  const key = `REQ-${year}`;
  if (!reqCounter[key]) {
    reqCounter[key] = requests.filter(r => r.requestNo.startsWith(`REQ-${year}`)).length + 1;
  } else {
    reqCounter[key]++;
  }
  return `REQ-${year}-${String(reqCounter[key]).padStart(3, '0')}`;
}

export function useRequests() {
  const [allRequests, setAllRequests] = useState<ServiceRequest[]>(loadRequests);
  const [categories, setCategories] = useState<RequestCategory[]>(loadCategories);
  const [filters, setFiltersState] = useState<RequestFilters>(DEFAULT_FILTERS);

  const requests = useMemo(() => {
    return allRequests.filter(r => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          r.requestNo.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.requesterName.toLowerCase().includes(q) ||
          r.categoryName.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filters.categoryId && r.categoryId !== filters.categoryId) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.priority && r.priority !== filters.priority) return false;
      return true;
    });
  }, [allRequests, filters]);

  const setFilters = useCallback((f: Partial<RequestFilters>) => {
    setFiltersState(prev => ({ ...prev, ...f }));
  }, []);

  const addRequest = useCallback((data: Omit<ServiceRequest, 'id' | 'requestNo' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    setAllRequests(prev => {
      const requestNo = generateRequestNo(prev);
      const newReq: ServiceRequest = { ...data, id: uuidv4(), requestNo, createdAt: now, updatedAt: now };
      const updated = [newReq, ...prev];
      safePersistRequests(updated);
      return updated;
    });
  }, []);

  const updateRequest = useCallback((id: string, data: Partial<ServiceRequest>) => {
    setAllRequests(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString() } : r);
      safePersistRequests(updated);
      return updated;
    });
  }, []);

  const deleteRequest = useCallback((id: string) => {
    setAllRequests(prev => {
      const updated = prev.filter(r => r.id !== id);
      safePersistRequests(updated);
      return updated;
    });
  }, []);

  const getRequestById = useCallback((id: string) => allRequests.find(r => r.id === id), [allRequests]);

  const updateStatus = useCallback((id: string, newStatus: RequestStatus, comment: string, performedBy: string) => {
    setAllRequests(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        const activity: RequestActivity = {
          id: uuidv4(),
          type: 'StatusChange',
          description: `Durum değiştirildi: ${r.status} → ${newStatus}${comment ? '. ' + comment : ''}`,
          performedBy,
          timestamp: new Date().toISOString(),
        };
        return {
          ...r,
          status: newStatus,
          activityLog: [activity, ...r.activityLog],
          updatedAt: new Date().toISOString(),
          ...(newStatus === 'Tamamlandı' ? { resolvedAt: new Date().toISOString() } : {}),
        };
      });
      safePersistRequests(updated);
      return updated;
    });
  }, []);

  const addActivity = useCallback((id: string, activity: Omit<RequestActivity, 'id' | 'timestamp'>) => {
    setAllRequests(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        const newAct: RequestActivity = { ...activity, id: uuidv4(), timestamp: new Date().toISOString() };
        return { ...r, activityLog: [newAct, ...r.activityLog], updatedAt: new Date().toISOString() };
      });
      safePersistRequests(updated);
      return updated;
    });
  }, []);

  const addAttachment = useCallback((id: string, attachment: Omit<RequestAttachment, 'id' | 'uploadedAt'>) => {
    setAllRequests(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        const newAtt: RequestAttachment = { ...attachment, id: uuidv4(), uploadedAt: new Date().toISOString() };
        return { ...r, attachments: [...r.attachments, newAtt], updatedAt: new Date().toISOString() };
      });
      safePersistRequests(updated);
      return updated;
    });
  }, []);

  // Category CRUD
  const addCategory = useCallback((data: Omit<RequestCategory, 'id'>) => {
    const newCat: RequestCategory = { ...data, id: uuidv4() };
    setCategories(prev => {
      const updated = [...prev, newCat];
      safePersistCategories(updated);
      return updated;
    });
  }, []);

  const updateCategory = useCallback((id: string, data: Partial<RequestCategory>) => {
    setCategories(prev => {
      const updated = prev.map(c => c.id === id ? { ...c, ...data } : c);
      safePersistCategories(updated);
      return updated;
    });
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => {
      const updated = prev.filter(c => c.id !== id);
      safePersistCategories(updated);
      return updated;
    });
  }, []);

  return {
    requests,
    allRequests,
    categories,
    filters,
    setFilters,
    addRequest,
    updateRequest,
    deleteRequest,
    getRequestById,
    updateStatus,
    addActivity,
    addAttachment,
    addCategory,
    updateCategory,
    deleteCategory,
  };
}
