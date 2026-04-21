import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  IncidentRecord,
  IncidentRecordType,
  IncidentStatus,
  IncidentUrgency,
  IncidentImpact,
  IncidentPriority,
  IncidentCategory,
  IncidentActivity,
  IncidentAttachment,
} from '../types/incident.types';

const STORAGE_KEY = 'ea_incidents_data';

interface IncidentFilters {
  search: string;
  recordType: IncidentRecordType | '';
  status: IncidentStatus | '';
  category: IncidentCategory | '';
  priority: IncidentPriority | '';
  urgency: IncidentUrgency | '';
  inventoryId: string;
}

const DEFAULT_FILTERS: IncidentFilters = {
  search: '',
  recordType: '',
  status: '',
  category: '',
  priority: '',
  urgency: '',
  inventoryId: '',
};

// urgency × impact → priority matrix
const PRIORITY_MATRIX: Record<IncidentUrgency, Record<IncidentImpact, IncidentPriority>> = {
  'Düşük':   { 'Bireysel': 'Düşük',   'Takım': 'Düşük',   'Departman': 'Orta',    'Kurumsal': 'Yüksek' },
  'Orta':    { 'Bireysel': 'Düşük',   'Takım': 'Orta',    'Departman': 'Yüksek',  'Kurumsal': 'Yüksek' },
  'Yüksek':  { 'Bireysel': 'Orta',    'Takım': 'Yüksek',  'Departman': 'Yüksek',  'Kurumsal': 'Kritik' },
  'Kritik':  { 'Bireysel': 'Yüksek',  'Takım': 'Yüksek',  'Departman': 'Kritik',  'Kurumsal': 'Kritik' },
};

export function calculatePriority(urgency: IncidentUrgency, impact: IncidentImpact): IncidentPriority {
  return PRIORITY_MATRIX[urgency]?.[impact] ?? 'Orta';
}

function stripAttachments(records: IncidentRecord[]): IncidentRecord[] {
  return records.map(r => ({
    ...r,
    attachments: r.attachments.map(a => a.fileContent ? { ...a, fileContent: '' } : a),
  }));
}

function loadFromStorage(): IncidentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as IncidentRecord[];
  } catch {
    // ignore
  }
  return [];
}

function safePersist(records: IncidentRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stripAttachments(records)));
  } catch {
    // ignore quota errors
  }
}

let counters: Record<string, number> = {};

function generateNo(records: IncidentRecord[], type: IncidentRecordType): string {
  const year = new Date().getFullYear();
  const prefix = type === 'Olay' ? 'INC' : type === 'Problem' ? 'PRB' : 'KNE';
  const key = `${prefix}-${year}`;
  if (!counters[key]) {
    const existing = records.filter(r => r.incidentNo.startsWith(`${prefix}-${year}`));
    counters[key] = existing.length + 1;
  } else {
    counters[key]++;
  }
  return `${prefix}-${year}-${String(counters[key]).padStart(3, '0')}`;
}

export function useIncidents() {
  const [allRecords, setAllRecords] = useState<IncidentRecord[]>(loadFromStorage);
  const [filters, setFiltersState] = useState<IncidentFilters>(DEFAULT_FILTERS);

  const records = useMemo(() => {
    return allRecords.filter(r => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          r.incidentNo.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.reporterName.toLowerCase().includes(q) ||
          r.inventoryName.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filters.recordType && r.recordType !== filters.recordType) return false;
      if (filters.status && r.status !== filters.status) return false;
      if (filters.category && r.category !== filters.category) return false;
      if (filters.priority && r.priority !== filters.priority) return false;
      if (filters.urgency && r.urgency !== filters.urgency) return false;
      if (filters.inventoryId && r.inventoryId !== filters.inventoryId) return false;
      return true;
    });
  }, [allRecords, filters]);

  const setFilters = useCallback((f: Partial<IncidentFilters>) => {
    setFiltersState(prev => ({ ...prev, ...f }));
  }, []);

  const addIncident = useCallback((data: Omit<IncidentRecord, 'id' | 'incidentNo' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    setAllRecords(prev => {
      const incidentNo = generateNo(prev, data.recordType);
      const newRecord: IncidentRecord = { ...data, id: uuidv4(), incidentNo, createdAt: now, updatedAt: now };
      const updated = [newRecord, ...prev];
      safePersist(updated);
      return updated;
    });
  }, []);

  const updateIncident = useCallback((id: string, data: Partial<IncidentRecord>) => {
    setAllRecords(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString() } : r);
      safePersist(updated);
      return updated;
    });
  }, []);

  const deleteIncident = useCallback((id: string) => {
    setAllRecords(prev => {
      const updated = prev.filter(r => r.id !== id);
      safePersist(updated);
      return updated;
    });
  }, []);

  const getIncidentById = useCallback((id: string) => allRecords.find(r => r.id === id), [allRecords]);

  const updateStatus = useCallback((id: string, newStatus: IncidentStatus, comment: string, performedBy: string) => {
    setAllRecords(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        const activity: IncidentActivity = {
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
          ...(newStatus === 'Çözüldü' ? { resolvedAt: new Date().toISOString() } : {}),
          ...(newStatus === 'Kapatıldı' ? { closedAt: new Date().toISOString() } : {}),
        };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  const addActivity = useCallback((id: string, activity: Omit<IncidentActivity, 'id' | 'timestamp'>) => {
    setAllRecords(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        const newActivity: IncidentActivity = {
          ...activity,
          id: uuidv4(),
          timestamp: new Date().toISOString(),
        };
        return { ...r, activityLog: [newActivity, ...r.activityLog], updatedAt: new Date().toISOString() };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  const addAttachment = useCallback((id: string, attachment: Omit<IncidentAttachment, 'id' | 'uploadedAt'>) => {
    setAllRecords(prev => {
      const updated = prev.map(r => {
        if (r.id !== id) return r;
        const newAtt: IncidentAttachment = { ...attachment, id: uuidv4(), uploadedAt: new Date().toISOString() };
        return { ...r, attachments: [...r.attachments, newAtt], updatedAt: new Date().toISOString() };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  return {
    records,
    allRecords,
    filters,
    setFilters,
    addIncident,
    updateIncident,
    deleteIncident,
    getIncidentById,
    updateStatus,
    addActivity,
    addAttachment,
    calculatePriority,
  };
}
