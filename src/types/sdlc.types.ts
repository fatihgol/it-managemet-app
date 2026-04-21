export type SDLCPhase =
  | 'Requirements' | 'Design' | 'Development' | 'Testing' | 'Deployment' | 'Maintenance';

export type SDLCItemType =
  | 'FunctionalReq' | 'NonFunctionalReq' | 'UseCase' | 'DesignDoc'
  | 'TechSpec' | 'APISpec' | 'TestCase' | 'TestReport' | 'DeploymentPlan'
  | 'ReleaseNote' | 'UserManual' | 'BugReport';

export type SDLCItemStatus =
  | 'Taslak' | 'İnceleniyor' | 'Onaylandı' | 'Reddedildi' | 'Revize Edildi' | 'Tamamlandı';

export type SDLCItemPriority = 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';

export interface SDLCAttachment {
  id: string;
  fileName: string;
  fileContent: string; // base64 — localStorage'a yazılmaz
  fileType: string;
  uploadedAt: string;
}

export interface SDLCItem {
  id: string;
  itemNo: string; // SDLC-YYYY-NNN

  // Bağlantılar
  projectId: string;
  projectName: string;
  inventoryId: string;
  inventoryName: string;

  // Sınıflandırma
  phase: SDLCPhase;
  type: SDLCItemType;
  title: string;
  description: string;
  status: SDLCItemStatus;
  priority: SDLCItemPriority;
  version: string;

  // Kişiler
  author: string;
  reviewer: string;
  approver: string;

  // İnceleme
  reviewNote: string;
  approvalDate: string;
  rejectionReason: string;

  // İlişkiler
  relatedItemIds: string[];
  tags: string[];

  // Test alanları
  testSteps: string;
  expectedResult: string;
  actualResult: string;
  testResult: 'Geçti' | 'Başarısız' | 'Engellendi' | '';

  // Bug alanları
  severity: 'Minör' | 'Orta' | 'Majör' | 'Kritik' | '';
  reproducible: boolean;
  environment: string;

  // Modüller arası çapraz bağlantılar
  incidentId: string;
  incidentNo: string;
  changeId: string;
  changeNo: string;

  attachments: SDLCAttachment[];
  createdAt: string;
  updatedAt: string;
}
