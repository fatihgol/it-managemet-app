export type ProjectMethodology =
  | 'Waterfall' | 'Agile' | 'Scrum' | 'Kanban' | 'Scrumban'
  | 'Prince2' | 'PMBoK' | 'Hybrid' | 'Custom';

export type ProjectStatus = 'Planlama' | 'Aktif' | 'Beklemede' | 'Tamamlandı' | 'İptal';
export type TaskStatus = 'Yapılacak' | 'Devam Ediyor' | 'İnceleme' | 'Test' | 'Tamamlandı' | 'İptal';
export type TaskType = 'Epic' | 'Story' | 'Task' | 'Bug' | 'SubTask';
export type TaskPriority = 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';
export type PhaseStatus = 'Planlandı' | 'Devam Ediyor' | 'Tamamlandı' | 'Beklemede' | 'Engellendi';
export type RiskLevel = 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  storyPoints: number;
  estimatedHours: number;
  actualHours: number;
  phaseId: string;
  sprintId: string;
  columnId: string;
  epicId: string;
  tags: string[];
  dueDate: string;
  completedAt: string;
  createdAt: string;
}

export interface WaterfallPhase {
  id: string;
  name: string;
  order: number;
  status: PhaseStatus;
  startDate: string;
  endDate: string;
  actualStartDate: string;
  actualEndDate: string;
  deliverables: string;
  completionPercentage: number;
  taskIds: string[];
}

export interface Sprint {
  id: string;
  sprintNo: number;
  name: string;
  goal: string;
  status: 'Planlandı' | 'Aktif' | 'Tamamlandı';
  startDate: string;
  endDate: string;
  storyPoints: number;
  completedPoints: number;
  taskIds: string[];
  retrospectiveNote: string;
  reviewNote: string;
}

export interface KanbanColumn {
  id: string;
  name: string;
  order: number;
  wipLimit: number;
  color: string;
}

export interface ProjectMember {
  id: string;
  name: string;
  role: string;
  email: string;
  department: string;
}

export interface ProjectRisk {
  id: string;
  title: string;
  description: string;
  probability: RiskLevel;
  impact: RiskLevel;
  score: number;
  status: 'Açık' | 'İzleniyor' | 'Azaltıldı' | 'Kapatıldı';
  mitigation: string;
  owner: string;
  dueDate: string;
}

export interface ProjectMilestone {
  id: string;
  name: string;
  targetDate: string;
  completedDate: string;
  status: 'Planlandı' | 'Tamamlandı' | 'Kaçırıldı';
  description: string;
}

export interface Project {
  id: string;
  projectNo: string; // PRJ-YYYY-NNN
  name: string;
  description: string;
  methodology: ProjectMethodology;
  status: ProjectStatus;
  priority: TaskPriority;

  // Ekip
  projectManager: string;
  sponsor: string;
  members: ProjectMember[];

  // Tarihler
  startDate: string;
  targetEndDate: string;
  actualEndDate: string;

  // Bütçe
  budget: string;
  currency: string;

  // Sistem ilişkileri
  supplierId: string;
  supplierName: string;
  inventoryIds: string[];
  inventoryNames: string[];

  // Waterfall
  phases: WaterfallPhase[];

  // Agile/Scrum
  sprints: Sprint[];
  sprintDuration: number;
  backlogIds: string[];

  // Kanban
  kanbanColumns: KanbanColumn[];

  // Tüm görevler
  tasks: ProjectTask[];

  // Ortak
  risks: ProjectRisk[];
  milestones: ProjectMilestone[];
  goals: string;
  scope: string;
  outOfScope: string;
  successCriteria: string;
  completionPercentage: number;

  // Modüller arası çapraz bağlantılar
  sourceRequestId: string;
  sourceRequestNo: string;
  changeIds: string[];
  changeNos: string[];
  relatedIncidentIds: string[];

  createdAt: string;
  updatedAt: string;
}
