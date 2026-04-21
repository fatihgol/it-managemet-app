export type IncidentRecordType = 'Olay' | 'Problem' | 'Bilinen Hata';

export type IncidentStatus =
  | 'Yeni' | 'Atandı' | 'İnceleniyor' | 'Çözüldü' | 'Kapatıldı' | 'Yeniden Açıldı';

export type IncidentUrgency = 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';
export type IncidentImpact = 'Bireysel' | 'Takım' | 'Departman' | 'Kurumsal';
export type IncidentPriority = 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';

export type IncidentCategory =
  | 'Erişim Hatası' | 'Performans' | 'Kesinti' | 'Güvenlik'
  | 'Veri' | 'Yazılım Hatası' | 'Donanım' | 'Ağ' | 'Diğer';

export interface IncidentAttachment {
  id: string;
  fileName: string;
  fileContent: string; // base64 — localStorage'a yazılmaz
  fileType: string;
  uploadedAt: string;
}

export interface IncidentActivity {
  id: string;
  type: 'StatusChange' | 'Assignment' | 'Note' | 'Resolution' | 'LinkedRecord';
  description: string;
  performedBy: string;
  timestamp: string;
}

export interface IncidentRecord {
  id: string;
  incidentNo: string; // INC-YYYY-NNN | PRB-YYYY-NNN | KNE-YYYY-NNN

  recordType: IncidentRecordType;

  // Bildiren
  reporterName: string;
  reporterEmail: string;
  reporterPhone: string;
  reporterDepartment: string;
  reporterLocation: string;
  reporterIpAddress: string;

  // Detaylar
  title: string;
  description: string;
  category: IncidentCategory;
  urgency: IncidentUrgency;
  impact: IncidentImpact;
  priority: IncidentPriority;

  // Ortam
  inventoryId: string;
  inventoryName: string;

  // Önceki bildirim
  isPreviouslyReported: boolean;
  relatedIncidentId: string;
  relatedIncidentNo: string;

  // Yeniden üretim adımları
  hasReproductionSteps: boolean;
  reproductionSteps: string;

  // İşleme
  status: IncidentStatus;
  assignedTo: string;
  assignedDepartment: string;

  // Çözüm
  resolutionNote: string;
  workaround: string;
  resolvedAt: string;
  closedAt: string;
  rootCause: string;

  // Problem bağlantıları (Problem kaydında bağlı olay ID'leri)
  linkedIncidentIds: string[];

  // Modüller arası çapraz bağlantılar
  problemId: string;
  problemNo: string;
  changeId: string;
  changeNo: string;
  requestId: string;
  requestNo: string;
  sdlcItemId: string;
  sdlcItemNo: string;

  attachments: IncidentAttachment[];
  activityLog: IncidentActivity[];
  createdAt: string;
  updatedAt: string;
}
