export type ReleaseType = 'Major' | 'Minor' | 'Patch' | 'Hotfix' | 'Emergency';

export type ReleaseStatus =
  | 'Planlama'
  | 'Geliştirme'
  | 'Test'
  | 'UAT'
  | 'Onay Bekliyor'
  | 'Onaylandı'
  | 'Canlıya Alındı'
  | 'Geri Alındı'
  | 'İptal';

export interface ReleaseActivity {
  id: string;
  type: 'StatusChange' | 'Note' | 'LinkedRecord' | 'Deployment';
  description: string;
  performedBy: string;
  timestamp: string;
}

export interface Release {
  id: string;
  releaseNo: string;

  title: string;
  description: string;
  version: string;
  type: ReleaseType;
  status: ReleaseStatus;

  inventoryId: string;
  inventoryName: string;

  releaseManager: string;
  releaseOwner: string;

  plannedDate: string;
  actualDate: string;
  testStartDate: string;
  uatStartDate: string;

  sdlcItemIds: string[];
  sdlcItemNos: string[];

  projectId: string;
  projectNo: string;
  sprintId: string;
  sprintName: string;

  changeId: string;
  changeNo: string;

  sourceIncidentIds: string[];
  sourceIncidentNos: string[];
  sourceFindingIds: string[];
  sourceFindingNos: string[];

  rollbackPlan: string;
  releaseNotes: string;
  testSummary: string;
  uatSummary: string;

  activityLog: ReleaseActivity[];
  createdAt: string;
  updatedAt: string;
}
