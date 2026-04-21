export type FindingType =
  | 'GüvenlikTaraması'   // SAST / DAST / SCA otomatik tarama
  | 'SızmaTesti'          // Manuel pen-test bulgusu
  | 'DenetimBulgusu'      // İç/dış denetim bulgusu
  | 'UyumAçığı'           // Compliance gap
  | 'Zafiyet'             // CVE tabanlı açık
  | 'KodAnalizi';         // Kod incelemesi / SAST

export type FindingSeverity = 'Bilgi' | 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';

export type FindingStatus =
  | 'Yeni'
  | 'İnceleniyor'
  | 'Giderim Planlandı'
  | 'Giderim Yapıldı'
  | 'Doğrulandı'
  | 'Kapatıldı'
  | 'Kabul Edildi'      // Risk kabul — geçici yönetim kararı
  | 'Yanlış Pozitif';   // False positive

export type FindingSource =
  | 'Otomatik Tarama'
  | 'Manuel Denetim'
  | 'Sızma Testi'
  | 'Kod İncelemesi'
  | 'Tehdit İstihbaratı'
  | 'Dahili Bildirim';

export type ComplianceStandard =
  | 'ISO 27001'
  | 'PCI-DSS'
  | 'KVKK'
  | 'SOC 2'
  | 'NIST CSF'
  | 'CIS Controls'
  | 'OWASP Top 10'
  | 'Diğer';

export interface FindingActivity {
  id: string;
  type: 'StatusChange' | 'Assignment' | 'Note' | 'Remediation' | 'Verification';
  description: string;
  performedBy: string;
  timestamp: string;
}

export interface FindingAttachment {
  id: string;
  fileName: string;
  fileContent: string; // base64 — localStorage'a yazılmaz
  fileType: string;
  uploadedAt: string;
}

export interface Finding {
  id: string;
  findingNo: string; // FND-YYYY-NNN

  // Sınıflandırma
  type: FindingType;
  source: FindingSource;
  severity: FindingSeverity;
  status: FindingStatus;

  // Ana bilgiler
  title: string;
  description: string;
  evidence: string;         // Teknik kanıt / PoC adımları
  affectedComponent: string; // Etkilenen bileşen / endpoint / fonksiyon

  // CVE / Teknik alanlar (Zafiyet ve GüvenlikTaraması için)
  cveId: string;        // CVE-YYYY-NNNNN
  cvssScore: number;    // 0.0 – 10.0
  cvssVector: string;   // AV:N/AC:L/... kısaltılmış vector
  cweId: string;        // CWE-NNN
  tool: string;         // Tarama aracı / kaynağı (Nessus, Burp Suite, SonarQube vb.)

  // Uyum alanları (DenetimBulgusu / UyumAçığı için)
  complianceStandard: ComplianceStandard | '';
  complianceClause: string;  // Madde no: "A.9.2.1", "Req 8.3.6" vb.
  auditPeriod: string;       // Denetim dönemi: "2026 Q1"
  auditor: string;           // Denetçi / firma

  // Etkilenen varlık
  inventoryId: string;
  inventoryName: string;

  // Atama & Giderim
  assignedTo: string;
  assignedDepartment: string;
  remediationOwner: string;
  remediationDueDate: string;
  remediationNote: string;
  verifiedBy: string;
  verifiedAt: string;
  riskAcceptanceReason: string; // status = 'Kabul Edildi' ise gerekçe

  // Modüller arası çapraz bağlantılar
  incidentId: string;
  incidentNo: string;
  changeId: string;
  changeNo: string;
  projectId: string;
  projectNo: string;
  sdlcItemId: string;
  sdlcItemNo: string;

  attachments: FindingAttachment[];
  activityLog: FindingActivity[];
  createdAt: string;
  updatedAt: string;
}
