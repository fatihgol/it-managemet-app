import { useState, useEffect } from 'react';
import type { Release, ReleaseStatus } from '../types/release.types';

const STORAGE_KEY = 'ea_releases_data';

function generateReleaseNo(): string {
  const year = new Date().getFullYear();
  const stored = localStorage.getItem(STORAGE_KEY);
  const items: Release[] = stored ? JSON.parse(stored) : [];
  const yearItems = items.filter(r => r.releaseNo.includes(String(year)));
  const seq = String(yearItems.length + 1).padStart(3, '0');
  return `SRM-${year}-${seq}`;
}

export interface ReleaseFilters {
  search?: string;
  status?: ReleaseStatus | '';
  type?: string;
  inventoryId?: string;
  projectId?: string;
}

export function useReleases(filters?: ReleaseFilters) {
  const [releases, setReleases] = useState<Release[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setReleases(stored ? JSON.parse(stored) : []);
  }, []);

  const persist = (data: Release[]) => {
    const stripped = data.map(r => ({
      ...r,
      activityLog: r.activityLog ?? [],
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stripped));
    setReleases(stripped);
  };

  const addRelease = (data: Omit<Release, 'id' | 'releaseNo' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newRelease: Release = {
      ...data,
      id: crypto.randomUUID(),
      releaseNo: generateReleaseNo(),
      createdAt: now,
      updatedAt: now,
    };
    persist([...releases, newRelease]);
    return newRelease;
  };

  const updateRelease = (id: string, data: Partial<Omit<Release, 'id' | 'releaseNo' | 'createdAt'>>) => {
    persist(releases.map(r => r.id === id ? { ...r, ...data, updatedAt: new Date().toISOString() } : r));
  };

  const deleteRelease = (id: string) => {
    persist(releases.filter(r => r.id !== id));
  };

  const getReleaseById = (id: string) => releases.find(r => r.id === id);

  const getReleasesByProject = (projectId: string) =>
    releases.filter(r => r.projectId === projectId);

  const getReleasesByInventory = (inventoryId: string) =>
    releases.filter(r => r.inventoryId === inventoryId);

  const createChangeFromRelease = (releaseId: string, changeId: string, changeNo: string) => {
    updateRelease(releaseId, { changeId, changeNo });
  };

  const updateStatus = (id: string, newStatus: ReleaseStatus, comment: string, performedBy: string) => {
    const release = releases.find(r => r.id === id);
    if (!release) return;
    const activity = {
      id: crypto.randomUUID(),
      type: 'StatusChange' as const,
      description: `Durum "${release.status}" → "${newStatus}"${comment ? ': ' + comment : ''}`,
      performedBy,
      timestamp: new Date().toISOString(),
    };
    updateRelease(id, {
      status: newStatus,
      activityLog: [...(release.activityLog ?? []), activity],
      ...(newStatus === 'Canlıya Alındı' ? { actualDate: new Date().toISOString().substring(0, 10) } : {}),
    });
  };

  const filteredReleases = releases.filter(r => {
    if (!filters) return true;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!r.releaseNo.toLowerCase().includes(q) &&
          !r.title.toLowerCase().includes(q) &&
          !r.version.toLowerCase().includes(q) &&
          !r.inventoryName.toLowerCase().includes(q)) return false;
    }
    if (filters.status && r.status !== filters.status) return false;
    if (filters.type && r.type !== filters.type) return false;
    if (filters.inventoryId && r.inventoryId !== filters.inventoryId) return false;
    if (filters.projectId && r.projectId !== filters.projectId) return false;
    return true;
  });

  return {
    releases: filteredReleases,
    allReleases: releases,
    addRelease,
    updateRelease,
    deleteRelease,
    getReleaseById,
    getReleasesByProject,
    getReleasesByInventory,
    createChangeFromRelease,
    updateStatus,
  };
}
