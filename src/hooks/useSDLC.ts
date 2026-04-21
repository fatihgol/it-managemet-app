import { useState, useCallback } from 'react';
import type { SDLCItem, SDLCAttachment } from '../types/sdlc.types';

const STORAGE_KEY = 'ea_sdlc_data';

function generateItemNo(items: SDLCItem[]): string {
  const year = new Date().getFullYear();
  const prefix = `SDLC-${year}-`;
  const existing = items
    .map(i => i.itemNo)
    .filter(n => n.startsWith(prefix))
    .map(n => parseInt(n.replace(prefix, ''), 10))
    .filter(n => !isNaN(n));
  const next = existing.length > 0 ? Math.max(...existing) + 1 : 1;
  return `${prefix}${String(next).padStart(3, '0')}`;
}

function stripAttachments(item: SDLCItem): SDLCItem {
  return {
    ...item,
    attachments: item.attachments.map(a => ({ ...a, fileContent: '' })),
  };
}

function load(): SDLCItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SDLCItem[]) : [];
  } catch {
    return [];
  }
}

function save(items: SDLCItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.map(stripAttachments)));
  } catch {
    // localStorage quota
  }
}

export function useSDLC() {
  const [items, setItems] = useState<SDLCItem[]>(() => load());

  const persist = useCallback((updated: SDLCItem[]) => {
    setItems(updated);
    save(updated);
  }, []);

  const addItem = useCallback(
    (data: Omit<SDLCItem, 'id' | 'itemNo' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const current = load();
      const newItem: SDLCItem = {
        ...data,
        id: crypto.randomUUID(),
        itemNo: generateItemNo(current),
        createdAt: now,
        updatedAt: now,
      };
      persist([newItem, ...current]);
      return newItem;
    },
    [persist],
  );

  const updateItem = useCallback(
    (id: string, data: Partial<SDLCItem>) => {
      const current = load();
      const updated = current.map(i =>
        i.id === id ? { ...i, ...data, updatedAt: new Date().toISOString() } : i,
      );
      persist(updated);
    },
    [persist],
  );

  const deleteItem = useCallback(
    (id: string) => {
      const current = load();
      persist(current.filter(i => i.id !== id));
    },
    [persist],
  );

  const getItemById = useCallback(
    (id: string) => items.find(i => i.id === id),
    [items],
  );

  const getItemsByProject = useCallback(
    (projectId: string) => items.filter(i => i.projectId === projectId),
    [items],
  );

  const getItemsByInventory = useCallback(
    (inventoryId: string) => items.filter(i => i.inventoryId === inventoryId),
    [items],
  );

  const addAttachment = useCallback(
    (itemId: string, attachment: SDLCAttachment) => {
      const current = load();
      const updated = current.map(i =>
        i.id === itemId
          ? { ...i, attachments: [...i.attachments, attachment], updatedAt: new Date().toISOString() }
          : i,
      );
      persist(updated);
    },
    [persist],
  );

  const filterItems = useCallback(
    (filters: {
      search?: string;
      phase?: string;
      type?: string;
      status?: string;
      projectId?: string;
      priority?: string;
    }) => {
      return items.filter(item => {
        if (filters.search) {
          const q = filters.search.toLowerCase();
          if (
            !item.title.toLowerCase().includes(q) &&
            !item.itemNo.toLowerCase().includes(q) &&
            !item.author.toLowerCase().includes(q) &&
            !item.projectName.toLowerCase().includes(q)
          )
            return false;
        }
        if (filters.phase && item.phase !== filters.phase) return false;
        if (filters.type && item.type !== filters.type) return false;
        if (filters.status && item.status !== filters.status) return false;
        if (filters.projectId && item.projectId !== filters.projectId) return false;
        if (filters.priority && item.priority !== filters.priority) return false;
        return true;
      });
    },
    [items],
  );

  return {
    items,
    addItem,
    updateItem,
    deleteItem,
    getItemById,
    getItemsByProject,
    getItemsByInventory,
    addAttachment,
    filterItems,
  };
}
