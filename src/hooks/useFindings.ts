import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  Finding, FindingType, FindingSeverity, FindingStatus,
  FindingSource, FindingActivity,
} from '../types/finding.types';

const STORAGE_KEY = 'ea_findings_data';

interface FindingFilters {
  search: string;
  type: FindingType | '';
  severity: FindingSeverity | '';
  status: FindingStatus | '';
  source: FindingSource | '';
  inventoryId: string;
  onlyOpen: boolean;
  onlyOverdue: boolean;
}

export const DEFAULT_FINDING_FILTERS: FindingFilters = {
  search: '',
  type: '',
  severity: '',
  status: '',
  source: '',
  inventoryId: '',
  onlyOpen: false,
  onlyOverdue: false,
};

const OPEN_STATUSES: FindingStatus[] = ['Yeni', 'İnceleniyor', 'Giderim Planlandı', 'Giderim Yapıldı'];

function stripAttachments(findings: Finding[]): Finding[] {
  return findings.map(f => ({
    ...f,
    attachments: f.attachments.map(a => ({ ...a, fileContent: '' })),
  }));
}

function loadFromStorage(): Finding[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Finding[];
  } catch { /* ignore */ }
  return [];
}

function safePersist(findings: Finding[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stripAttachments(findings)));
  } catch { /* quota */ }
}

function generateNo(existing: Finding[]): string {
  const year = new Date().getFullYear();
  const prefix = `FND-${year}-`;
  const nums = existing
    .map(f => f.findingNo)
    .filter(n => n.startsWith(prefix))
    .map(n => parseInt(n.slice(prefix.length), 10))
    .filter(n => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `${prefix}${String(next).padStart(3, '0')}`;
}

export function isOverdue(finding: Finding): boolean {
  if (!finding.remediationDueDate) return false;
  if (['Kapatıldı', 'Doğrulandı', 'Kabul Edildi', 'Yanlış Pozitif'].includes(finding.status)) return false;
  return new Date(finding.remediationDueDate) < new Date();
}

export function useFindings() {
  const [allFindings, setAllFindings] = useState<Finding[]>(loadFromStorage);
  const [filters, setFiltersState] = useState<FindingFilters>(DEFAULT_FINDING_FILTERS);

  const findings = useMemo(() => {
    return allFindings.filter(f => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !f.findingNo.toLowerCase().includes(q) &&
          !f.title.toLowerCase().includes(q) &&
          !f.inventoryName.toLowerCase().includes(q) &&
          !f.cveId.toLowerCase().includes(q) &&
          !f.assignedTo.toLowerCase().includes(q)
        ) return false;
      }
      if (filters.type && f.type !== filters.type) return false;
      if (filters.severity && f.severity !== filters.severity) return false;
      if (filters.status && f.status !== filters.status) return false;
      if (filters.source && f.source !== filters.source) return false;
      if (filters.inventoryId && f.inventoryId !== filters.inventoryId) return false;
      if (filters.onlyOpen && !OPEN_STATUSES.includes(f.status)) return false;
      if (filters.onlyOverdue && !isOverdue(f)) return false;
      return true;
    });
  }, [allFindings, filters]);

  const setFilters = useCallback((f: Partial<FindingFilters>) => {
    setFiltersState(prev => ({ ...prev, ...f }));
  }, []);

  const addFinding = useCallback(
    (data: Omit<Finding, 'id' | 'findingNo' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      setAllFindings(prev => {
        const findingNo = generateNo(prev);
        const newFinding: Finding = { ...data, id: uuidv4(), findingNo, createdAt: now, updatedAt: now };
        const updated = [newFinding, ...prev];
        safePersist(updated);
        return updated;
      });
    },
    [],
  );

  const updateFinding = useCallback((id: string, data: Partial<Finding>) => {
    setAllFindings(prev => {
      const updated = prev.map(f =>
        f.id === id ? { ...f, ...data, updatedAt: new Date().toISOString() } : f,
      );
      safePersist(updated);
      return updated;
    });
  }, []);

  const deleteFinding = useCallback((id: string) => {
    setAllFindings(prev => {
      const updated = prev.filter(f => f.id !== id);
      safePersist(updated);
      return updated;
    });
  }, []);

  const getFindingById = useCallback(
    (id: string) => allFindings.find(f => f.id === id),
    [allFindings],
  );

  const updateStatus = useCallback(
    (id: string, newStatus: FindingStatus, comment: string, performedBy: string) => {
      setAllFindings(prev => {
        const updated = prev.map(f => {
          if (f.id !== id) return f;
          const activity: FindingActivity = {
            id: uuidv4(),
            type: 'StatusChange',
            description: `Durum: ${f.status} → ${newStatus}${comment ? '. ' + comment : ''}`,
            performedBy,
            timestamp: new Date().toISOString(),
          };
          return {
            ...f,
            status: newStatus,
            activityLog: [activity, ...f.activityLog],
            updatedAt: new Date().toISOString(),
            ...(newStatus === 'Giderim Yapıldı' ? { remediationNote: comment || f.remediationNote } : {}),
            ...(newStatus === 'Doğrulandı' ? { verifiedAt: new Date().toISOString(), verifiedBy: performedBy } : {}),
          };
        });
        safePersist(updated);
        return updated;
      });
    },
    [],
  );

  const addActivity = useCallback(
    (id: string, activity: Omit<FindingActivity, 'id' | 'timestamp'>) => {
      setAllFindings(prev => {
        const updated = prev.map(f => {
          if (f.id !== id) return f;
          const newAct: FindingActivity = { ...activity, id: uuidv4(), timestamp: new Date().toISOString() };
          return { ...f, activityLog: [newAct, ...f.activityLog], updatedAt: new Date().toISOString() };
        });
        safePersist(updated);
        return updated;
      });
    },
    [],
  );

  // Summary stats
  const stats = useMemo(() => {
    const open = allFindings.filter(f => OPEN_STATUSES.includes(f.status));
    return {
      total: allFindings.length,
      open: open.length,
      critical: allFindings.filter(f => f.severity === 'Kritik' && OPEN_STATUSES.includes(f.status)).length,
      high: allFindings.filter(f => f.severity === 'Yüksek' && OPEN_STATUSES.includes(f.status)).length,
      overdue: allFindings.filter(isOverdue).length,
      closedThisMonth: allFindings.filter(f => {
        if (f.status !== 'Kapatıldı' && f.status !== 'Doğrulandı') return false;
        const d = new Date(f.updatedAt);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length,
      bySeverity: (['Kritik', 'Yüksek', 'Orta', 'Düşük', 'Bilgi'] as FindingSeverity[]).reduce(
        (acc, sev) => ({ ...acc, [sev]: allFindings.filter(f => f.severity === sev).length }),
        {} as Record<FindingSeverity, number>,
      ),
      byType: allFindings.reduce((acc, f) => {
        acc[f.type] = (acc[f.type] ?? 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    };
  }, [allFindings]);

  return {
    findings,
    allFindings,
    filters,
    setFilters,
    addFinding,
    updateFinding,
    deleteFinding,
    getFindingById,
    updateStatus,
    addActivity,
    stats,
    isOverdue,
  };
}
