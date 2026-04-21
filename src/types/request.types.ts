export type RequestStatus =
  | 'Yeni' | 'İnceleniyor' | 'Onay Bekliyor' | 'Onaylandı'
  | 'Reddedildi' | 'İşlemde' | 'Tamamlandı' | 'İptal';

export type RequestPriority = 'Düşük' | 'Orta' | 'Yüksek' | 'Acil';
export type RequestCategoryType = 'Software' | 'Hardware' | 'Access' | 'ITService' | 'Other';

export interface RequestSubCategory {
  id: string;
  name: string;
  description: string;
  approvalRequired: boolean;
  slaHours: number;
  active: boolean;
}

export interface RequestCategory {
  id: string;
  type: RequestCategoryType;
  name: string;
  description: string;
  icon: string;
  color: string;
  subCategories: RequestSubCategory[];
  defaultAssignee: string;
  defaultDepartment: string;
  active: boolean;
}

export interface RequestAttachment {
  id: string;
  fileName: string;
  fileContent: string; // base64 — localStorage'a yazılmaz
  fileType: string;
  uploadedAt: string;
}

export interface RequestActivity {
  id: string;
  type: 'StatusChange' | 'Assignment' | 'Approval' | 'Note' | 'LinkedRecord';
  description: string;
  performedBy: string;
  timestamp: string;
}

export interface ServiceRequest {
  id: string;
  requestNo: string; // REQ-YYYY-NNN

  // Kategori
  categoryId: string;
  categoryName: string;
  subCategoryId: string;
  subCategoryName: string;

  // Talep eden
  requesterName: string;
  requesterEmail: string;
  requesterDepartment: string;
  requesterPhone: string;

  // Detay
  title: string;
  description: string;
  priority: RequestPriority;
  status: RequestStatus;
  justification: string;

  // İlgili sistem
  inventoryId: string;
  inventoryName: string;

  // İşleme
  assignedTo: string;
  assignedDepartment: string;

  // Onay
  requiresApproval: boolean;
  approvalNote: string;
  approvedBy: string;
  approvedAt: string;
  rejectionReason: string;

  // Çözüm
  resolutionNote: string;
  resolvedAt: string;
  slaDeadline: string;

  // Modüller arası çapraz bağlantılar
  changeId: string;
  changeNo: string;
  projectId: string;
  projectNo: string;
  incidentId: string;
  incidentNo: string;

  attachments: RequestAttachment[];
  activityLog: RequestActivity[];
  createdAt: string;
  updatedAt: string;
}
