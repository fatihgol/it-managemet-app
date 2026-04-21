import { useState, useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type {
  Project, ProjectTask, ProjectMethodology, ProjectStatus, TaskPriority,
  KanbanColumn, WaterfallPhase, Sprint,
} from '../types/project.types';

const STORAGE_KEY = 'ea_projects_data';

interface ProjectFilters {
  search: string;
  status: ProjectStatus | '';
  methodology: ProjectMethodology | '';
  priority: TaskPriority | '';
}

const DEFAULT_FILTERS: ProjectFilters = {
  search: '',
  status: '',
  methodology: '',
  priority: '',
};

const DEFAULT_KANBAN_COLUMNS: Omit<KanbanColumn, 'id'>[] = [
  { name: 'Yapılacak', order: 0, wipLimit: 0, color: '#1976d2' },
  { name: 'Devam Ediyor', order: 1, wipLimit: 3, color: '#ed6c02' },
  { name: 'İnceleme', order: 2, wipLimit: 2, color: '#9c27b0' },
  { name: 'Tamamlandı', order: 3, wipLimit: 0, color: '#2e7d32' },
];

const DEFAULT_WATERFALL_PHASES: Omit<WaterfallPhase, 'id'>[] = [
  { name: 'Gereksinim Analizi', order: 0, status: 'Planlandı', startDate: '', endDate: '', actualStartDate: '', actualEndDate: '', deliverables: '', completionPercentage: 0, taskIds: [] },
  { name: 'Tasarım', order: 1, status: 'Planlandı', startDate: '', endDate: '', actualStartDate: '', actualEndDate: '', deliverables: '', completionPercentage: 0, taskIds: [] },
  { name: 'Geliştirme', order: 2, status: 'Planlandı', startDate: '', endDate: '', actualStartDate: '', actualEndDate: '', deliverables: '', completionPercentage: 0, taskIds: [] },
  { name: 'Test', order: 3, status: 'Planlandı', startDate: '', endDate: '', actualStartDate: '', actualEndDate: '', deliverables: '', completionPercentage: 0, taskIds: [] },
  { name: 'Deployment', order: 4, status: 'Planlandı', startDate: '', endDate: '', actualStartDate: '', actualEndDate: '', deliverables: '', completionPercentage: 0, taskIds: [] },
];

export function buildDefaultColumns(): KanbanColumn[] {
  return DEFAULT_KANBAN_COLUMNS.map(c => ({ ...c, id: uuidv4() }));
}

export function buildDefaultPhases(): WaterfallPhase[] {
  return DEFAULT_WATERFALL_PHASES.map(p => ({ ...p, id: uuidv4() }));
}

function loadFromStorage(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Project[];
  } catch {
    // ignore
  }
  return [];
}

function safePersist(projects: Project[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // ignore quota errors
  }
}

let projCounter: Record<string, number> = {};

function generateProjectNo(projects: Project[]): string {
  const year = new Date().getFullYear();
  const key = `PRJ-${year}`;
  if (!projCounter[key]) {
    projCounter[key] = projects.filter(p => p.projectNo.startsWith(`PRJ-${year}`)).length + 1;
  } else {
    projCounter[key]++;
  }
  return `PRJ-${year}-${String(projCounter[key]).padStart(3, '0')}`;
}

export function useProjects() {
  const [allProjects, setAllProjects] = useState<Project[]>(loadFromStorage);
  const [filters, setFiltersState] = useState<ProjectFilters>(DEFAULT_FILTERS);

  const projects = useMemo(() => {
    return allProjects.filter(p => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const match =
          p.projectNo.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.projectManager.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (filters.status && p.status !== filters.status) return false;
      if (filters.methodology && p.methodology !== filters.methodology) return false;
      if (filters.priority && p.priority !== filters.priority) return false;
      return true;
    });
  }, [allProjects, filters]);

  const setFilters = useCallback((f: Partial<ProjectFilters>) => {
    setFiltersState(prev => ({ ...prev, ...f }));
  }, []);

  const addProject = useCallback((data: Omit<Project, 'id' | 'projectNo' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    setAllProjects(prev => {
      const projectNo = generateProjectNo(prev);
      const newProject: Project = { ...data, id: uuidv4(), projectNo, createdAt: now, updatedAt: now };
      const updated = [newProject, ...prev];
      safePersist(updated);
      return updated;
    });
  }, []);

  const updateProject = useCallback((id: string, data: Partial<Project>) => {
    setAllProjects(prev => {
      const updated = prev.map(p => p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p);
      safePersist(updated);
      return updated;
    });
  }, []);

  const deleteProject = useCallback((id: string) => {
    setAllProjects(prev => {
      const updated = prev.filter(p => p.id !== id);
      safePersist(updated);
      return updated;
    });
  }, []);

  const getProjectById = useCallback((id: string) => allProjects.find(p => p.id === id), [allProjects]);

  // Task helpers
  const addTask = useCallback((projectId: string, task: Omit<ProjectTask, 'id' | 'createdAt'>) => {
    setAllProjects(prev => {
      const updated = prev.map(p => {
        if (p.id !== projectId) return p;
        const newTask: ProjectTask = { ...task, id: uuidv4(), createdAt: new Date().toISOString() };
        return { ...p, tasks: [...p.tasks, newTask], updatedAt: new Date().toISOString() };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  const updateTask = useCallback((projectId: string, taskId: string, data: Partial<ProjectTask>) => {
    setAllProjects(prev => {
      const updated = prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          tasks: p.tasks.map(t => t.id === taskId ? { ...t, ...data } : t),
          updatedAt: new Date().toISOString(),
        };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  const moveTask = useCallback((projectId: string, taskId: string, updates: Partial<ProjectTask>) => {
    updateTask(projectId, taskId, updates);
  }, [updateTask]);

  // Sprint helpers
  const addSprint = useCallback((projectId: string, sprint: Omit<Sprint, 'id'>) => {
    setAllProjects(prev => {
      const updated = prev.map(p => {
        if (p.id !== projectId) return p;
        const newSprint: Sprint = { ...sprint, id: uuidv4() };
        return { ...p, sprints: [...p.sprints, newSprint], updatedAt: new Date().toISOString() };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  const updateSprint = useCallback((projectId: string, sprintId: string, data: Partial<Sprint>) => {
    setAllProjects(prev => {
      const updated = prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          sprints: p.sprints.map(s => s.id === sprintId ? { ...s, ...data } : s),
          updatedAt: new Date().toISOString(),
        };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  const activateSprint = useCallback((projectId: string, sprintId: string) => {
    setAllProjects(prev => {
      const updated = prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          sprints: p.sprints.map(s => ({
            ...s,
            status: s.id === sprintId ? ('Aktif' as const) : s.status === 'Aktif' ? ('Tamamlandı' as const) : s.status,
          })),
          updatedAt: new Date().toISOString(),
        };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  // Phase helpers
  const updatePhase = useCallback((projectId: string, phaseId: string, data: Partial<WaterfallPhase>) => {
    setAllProjects(prev => {
      const updated = prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          phases: p.phases.map(ph => ph.id === phaseId ? { ...ph, ...data } : ph),
          updatedAt: new Date().toISOString(),
        };
      });
      safePersist(updated);
      return updated;
    });
  }, []);

  return {
    projects,
    allProjects,
    filters,
    setFilters,
    addProject,
    updateProject,
    deleteProject,
    getProjectById,
    addTask,
    updateTask,
    moveTask,
    addSprint,
    updateSprint,
    activateSprint,
    updatePhase,
  };
}
