import { useState, useCallback } from 'react';
import type { InventoryItem } from '../types/inventory.types';
import { inventoryData } from '../data/inventory.data';

const STORAGE_KEY = 'ea_inventory_data';

/** Strip binary fileContent before writing to localStorage to avoid quota errors.
 *  File metadata (name, type, dates) is preserved; content is only kept in memory. */
function stripFileContents(items: InventoryItem[]): InventoryItem[] {
  return items.map(item => ({
    ...item,
    contracts: (item.contracts ?? []).map(c =>
      c.fileContent ? { ...c, fileContent: '' } : c
    ),
  }));
}

function loadFromStorage(): InventoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as InventoryItem[];
  } catch {
    // ignore parse errors
  }
  // Seed with default data
  const seed = [...inventoryData];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stripFileContents(seed)));
  } catch {
    // ignore quota errors on seed
  }
  return seed;
}

function safePersist(items: InventoryItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stripFileContents(items)));
  } catch {
    // Quota exceeded — silently ignore; in-memory state is still updated
  }
}

export function useInventoryStorage() {
  const [items, setItems] = useState<InventoryItem[]>(loadFromStorage);

  const persist = useCallback((updated: InventoryItem[]) => {
    setItems(updated);
    safePersist(updated);
  }, []);

  const addItem = useCallback((item: InventoryItem) => {
    setItems((prev) => {
      const updated = [item, ...prev];
      safePersist(updated);
      return updated;
    });
  }, []);

  const updateItem = useCallback((item: InventoryItem) => {
    setItems((prev) => {
      const updated = prev.map((i) => (i.id === item.id ? item : i));
      safePersist(updated);
      return updated;
    });
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      safePersist(updated);
      return updated;
    });
  }, []);

  const resetToDefaults = useCallback(() => {
    persist([...inventoryData]);
  }, [persist]);

  return { items, addItem, updateItem, deleteItem, resetToDefaults };
}
