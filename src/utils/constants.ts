import type { ChangeStatus, ChangeType, ChangeCategory, DeploymentType, LicenseStatus, Priority, UsageStatus } from '../types/common.types';
import type { ReleaseType, ReleaseStatus } from '../types/release.types';
import type { InventoryType, IntegrationProtocol, IntegrationDirection } from '../types/inventory.types';
import type {
  IncidentRecordType, IncidentStatus, IncidentUrgency, IncidentImpact,
  IncidentPriority, IncidentCategory,
} from '../types/incident.types';
import type { RequestStatus, RequestPriority, RequestCategoryType } from '../types/request.types';
import type { ProjectMethodology, ProjectStatus, TaskStatus, TaskType, TaskPriority } from '../types/project.types';
import type { SDLCPhase, SDLCItemType, SDLCItemStatus } from '../types/sdlc.types';
import type { FindingType, FindingSeverity, FindingStatus, FindingSource, ComplianceStandard } from '../types/finding.types';

export const INVENTORY_TYPES: { value: InventoryType; label: string }[] = [
  { value: 'Application', label: 'Uygulama' },
  { value: 'WebService', label: 'Web Servis' },
  { value: 'Integration', label: 'Entegrasyon' },
  { value: 'Device', label: 'Cihaz' },
  { value: 'Database', label: 'Veritabanı' },
  { value: 'Infrastructure', label: 'Altyapı' },
  { value: 'Platform', label: 'Platform' },
];

export const INTEGRATION_PROTOCOLS: IntegrationProtocol[] = [
  'REST', 'SOAP', 'AMQP', 'Kafka', 'JDBC', 'FTP', 'SFTP', 'MQ', 'GraphQL', 'gRPC', 'Other',
];

export const INTEGRATION_DIRECTIONS: { value: IntegrationDirection; label: string }[] = [
  { value: 'inbound', label: 'Gelen (Inbound)' },
  { value: 'outbound', label: 'Giden (Outbound)' },
  { value: 'bidirectional', label: 'Çift Yönlü (Bidirectional)' },
];

export const DEPLOYMENT_TYPES: DeploymentType[] = ['On-Premise', 'Cloud', 'Hybrid', '-'];

export const LICENSE_STATUSES: LicenseStatus[] = [
  'Enterprise',
  'Bireysel',
  'Açık Kaynak',
  'Belirlenecek',
  '-',
];

export const USAGE_STATUSES: UsageStatus[] = ['Aktif', 'Pasif', 'Emekli', 'Test'];

export const CHANGE_STATUSES: ChangeStatus[] = [
  'Taslak',
  'Onay Bekliyor',
  'Onaylandı',
  'Reddedildi',
  'Ertelendi',
  'Tamamlandı',
  'İptal Edildi',
];

export const CHANGE_TYPES: ChangeType[] = ['Standart', 'Acil', 'Normal'];

export const CHANGE_CATEGORIES: ChangeCategory[] = [
  'Konfigürasyon', 'YazılımİçGeliştirme', 'YazılımDışAlım', 'Donanım', 'Ağ', 'Veri', 'Süreç',
];

export const CHANGE_CATEGORY_LABELS: Record<ChangeCategory, string> = {
  'Konfigürasyon': 'Konfigürasyon',
  'YazılımİçGeliştirme': 'Yazılım (İç Geliştirme)',
  'YazılımDışAlım': 'Yazılım (Dış Alım / Patch)',
  'Donanım': 'Donanım',
  'Ağ': 'Ağ / Network',
  'Veri': 'Veri / Veritabanı',
  'Süreç': 'Süreç / Prosedür',
};

export const CHANGE_CATEGORY_COLORS: Record<ChangeCategory, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Konfigürasyon': 'default',
  'YazılımİçGeliştirme': 'primary',
  'YazılımDışAlım': 'info',
  'Donanım': 'warning',
  'Ağ': 'secondary',
  'Veri': 'error',
  'Süreç': 'default',
};

export const PRIORITIES: Priority[] = ['Düşük', 'Orta', 'Yüksek', 'Kritik'];

export const SERVICE_TYPES = [
  'Geliştirme',
  'Bakım',
  'Danışmanlık',
  'Yönetim',
  'Destek',
  'Entegrasyon',
  'Altyapı',
  'Güvenlik',
];

export const IT_DEPARTMENTS = [
  'Uygulama Geliştirme',
  'Altyapı',
  'Güvenlik',
  'Veri & Analitik',
  'ERP & İş Uygulamaları',
  'Servis Masası',
  'Proje Yönetimi',
];

export const STATUS_COLORS: Record<ChangeStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Taslak': 'default',
  'Onay Bekliyor': 'info',
  'Onaylandı': 'success',
  'Reddedildi': 'error',
  'Ertelendi': 'warning',
  'Tamamlandı': 'success',
  'İptal Edildi': 'default',
};

export const PRIORITY_COLORS: Record<Priority, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Düşük': 'default',
  'Orta': 'info',
  'Yüksek': 'warning',
  'Kritik': 'error',
};

// ─── Incident / Problem ───────────────────────────────────────────────────────

export const INCIDENT_RECORD_TYPES: IncidentRecordType[] = ['Olay', 'Problem', 'Bilinen Hata'];

export const INCIDENT_CATEGORIES: IncidentCategory[] = [
  'Erişim Hatası', 'Performans', 'Kesinti', 'Güvenlik',
  'Veri', 'Yazılım Hatası', 'Donanım', 'Ağ', 'Diğer',
];

export const INCIDENT_STATUSES: IncidentStatus[] = [
  'Yeni', 'Atandı', 'İnceleniyor', 'Çözüldü', 'Kapatıldı', 'Yeniden Açıldı',
];

export const INCIDENT_URGENCIES: IncidentUrgency[] = ['Düşük', 'Orta', 'Yüksek', 'Kritik'];
export const INCIDENT_IMPACTS: IncidentImpact[] = ['Bireysel', 'Takım', 'Departman', 'Kurumsal'];
export const INCIDENT_PRIORITIES: IncidentPriority[] = ['Düşük', 'Orta', 'Yüksek', 'Kritik'];

export const INCIDENT_STATUS_COLORS: Record<IncidentStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Yeni': 'error',
  'Atandı': 'warning',
  'İnceleniyor': 'info',
  'Çözüldü': 'success',
  'Kapatıldı': 'default',
  'Yeniden Açıldı': 'secondary',
};

export const INCIDENT_TYPE_COLORS: Record<IncidentRecordType, 'error' | 'warning' | 'secondary'> = {
  'Olay': 'error',
  'Problem': 'warning',
  'Bilinen Hata': 'secondary',
};

// ─── Request / Talep ─────────────────────────────────────────────────────────

export const REQUEST_STATUSES: RequestStatus[] = [
  'Yeni', 'İnceleniyor', 'Onay Bekliyor', 'Onaylandı',
  'Reddedildi', 'İşlemde', 'Tamamlandı', 'İptal',
];

export const REQUEST_PRIORITIES: RequestPriority[] = ['Düşük', 'Orta', 'Yüksek', 'Acil'];

export const REQUEST_CATEGORY_TYPES: { value: RequestCategoryType; label: string }[] = [
  { value: 'Hardware', label: 'Donanım' },
  { value: 'Software', label: 'Yazılım' },
  { value: 'Access', label: 'Erişim Yönetimi' },
  { value: 'ITService', label: 'IT Hizmetleri' },
  { value: 'Other', label: 'Diğer' },
];

export const REQUEST_PRIORITY_COLORS: Record<RequestPriority, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Düşük': 'default',
  'Orta': 'info',
  'Yüksek': 'warning',
  'Acil': 'error',
};

export const REQUEST_STATUS_COLORS: Record<RequestStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Yeni': 'info',
  'İnceleniyor': 'primary',
  'Onay Bekliyor': 'warning',
  'Onaylandı': 'success',
  'Reddedildi': 'error',
  'İşlemde': 'primary',
  'Tamamlandı': 'success',
  'İptal': 'default',
};

// ─── Project / Proje ──────────────────────────────────────────────────────────

export const PROJECT_METHODOLOGIES: ProjectMethodology[] = [
  'Waterfall', 'Agile', 'Scrum', 'Kanban', 'Scrumban',
  'Prince2', 'PMBoK', 'Hybrid', 'Custom',
];

export const PROJECT_METHODOLOGY_LABELS: Record<ProjectMethodology, string> = {
  'Waterfall': '🌊 Waterfall',
  'Agile': '⚡ Agile',
  'Scrum': '🔄 Scrum',
  'Kanban': '📋 Kanban',
  'Scrumban': '🔀 Scrumban',
  'Prince2': '👑 PRINCE2',
  'PMBoK': '📘 PMBoK',
  'Hybrid': '🔗 Hybrid',
  'Custom': '⚙️ Custom',
};

export const PROJECT_STATUSES: ProjectStatus[] = ['Planlama', 'Aktif', 'Beklemede', 'Tamamlandı', 'İptal'];

export const TASK_STATUSES: TaskStatus[] = [
  'Yapılacak', 'Devam Ediyor', 'İnceleme', 'Test', 'Tamamlandı', 'İptal',
];

export const TASK_TYPES: TaskType[] = ['Epic', 'Story', 'Task', 'Bug', 'SubTask'];

export const TASK_PRIORITIES: TaskPriority[] = ['Düşük', 'Orta', 'Yüksek', 'Kritik'];

export const PROJECT_STATUS_COLORS: Record<ProjectStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Planlama': 'info',
  'Aktif': 'success',
  'Beklemede': 'warning',
  'Tamamlandı': 'default',
  'İptal': 'error',
};

// ─── SDLC ─────────────────────────────────────────────────────────────────────

export const SDLC_PHASES: SDLCPhase[] = [
  'Requirements', 'Design', 'Development', 'Testing', 'Deployment', 'Maintenance',
];

export const SDLC_PHASE_LABELS: Record<SDLCPhase, string> = {
  'Requirements': 'Gereksinim',
  'Design': 'Tasarım',
  'Development': 'Geliştirme',
  'Testing': 'Test',
  'Deployment': 'Deployment',
  'Maintenance': 'Bakım',
};

export const SDLC_ITEM_TYPES: SDLCItemType[] = [
  'FunctionalReq', 'NonFunctionalReq', 'UseCase', 'DesignDoc',
  'TechSpec', 'APISpec', 'TestCase', 'TestReport', 'DeploymentPlan',
  'ReleaseNote', 'UserManual', 'BugReport',
];

export const SDLC_ITEM_TYPE_LABELS: Record<SDLCItemType, string> = {
  'FunctionalReq': 'Fonksiyonel Gereksinim',
  'NonFunctionalReq': 'Fonksiyonel Olmayan Gereksinim',
  'UseCase': 'Kullanım Senaryosu',
  'DesignDoc': 'Tasarım Dokümanı',
  'TechSpec': 'Teknik Spesifikasyon',
  'APISpec': 'API Spesifikasyonu',
  'TestCase': 'Test Senaryosu',
  'TestReport': 'Test Raporu',
  'DeploymentPlan': 'Deployment Planı',
  'ReleaseNote': 'Sürüm Notu',
  'UserManual': 'Kullanıcı Kılavuzu',
  'BugReport': 'Hata Raporu',
};

export const SDLC_STATUSES: SDLCItemStatus[] = [
  'Taslak', 'İnceleniyor', 'Onaylandı', 'Reddedildi', 'Revize Edildi', 'Tamamlandı',
];

export const SDLC_STATUS_COLORS: Record<SDLCItemStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Taslak': 'default',
  'İnceleniyor': 'info',
  'Onaylandı': 'success',
  'Reddedildi': 'error',
  'Revize Edildi': 'warning',
  'Tamamlandı': 'success',
};

// ─── Bulgular (Findings) ──────────────────────────────────────────────────────

export const FINDING_TYPES: FindingType[] = [
  'GüvenlikTaraması', 'SızmaTesti', 'DenetimBulgusu', 'UyumAçığı', 'Zafiyet', 'KodAnalizi',
];

export const FINDING_TYPE_LABELS: Record<FindingType, string> = {
  'GüvenlikTaraması': 'Güvenlik Taraması',
  'SızmaTesti': 'Sızma Testi',
  'DenetimBulgusu': 'Denetim Bulgusu',
  'UyumAçığı': 'Uyum Açığı',
  'Zafiyet': 'Zafiyet (CVE)',
  'KodAnalizi': 'Kod Analizi',
};

export const FINDING_SEVERITIES: FindingSeverity[] = ['Kritik', 'Yüksek', 'Orta', 'Düşük', 'Bilgi'];

export const FINDING_SEVERITY_COLORS: Record<FindingSeverity, 'error' | 'warning' | 'info' | 'default' | 'success'> = {
  'Kritik': 'error',
  'Yüksek': 'warning',
  'Orta': 'info',
  'Düşük': 'default',
  'Bilgi': 'success',
};

export const FINDING_STATUSES: FindingStatus[] = [
  'Yeni', 'İnceleniyor', 'Giderim Planlandı', 'Giderim Yapıldı',
  'Doğrulandı', 'Kapatıldı', 'Kabul Edildi', 'Yanlış Pozitif',
];

export const FINDING_STATUS_COLORS: Record<FindingStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Yeni': 'error',
  'İnceleniyor': 'warning',
  'Giderim Planlandı': 'info',
  'Giderim Yapıldı': 'primary',
  'Doğrulandı': 'success',
  'Kapatıldı': 'default',
  'Kabul Edildi': 'secondary',
  'Yanlış Pozitif': 'default',
};

export const FINDING_SOURCES: FindingSource[] = [
  'Otomatik Tarama', 'Manuel Denetim', 'Sızma Testi', 'Kod İncelemesi',
  'Tehdit İstihbaratı', 'Dahili Bildirim',
];

export const COMPLIANCE_STANDARDS: ComplianceStandard[] = [
  'ISO 27001', 'PCI-DSS', 'KVKK', 'SOC 2', 'NIST CSF', 'CIS Controls', 'OWASP Top 10', 'Diğer',
];

// ─── Sürüm Yönetimi (Release Management) ─────────────────────────────────────

export const RELEASE_TYPES: ReleaseType[] = ['Major', 'Minor', 'Patch', 'Hotfix', 'Emergency'];

export const RELEASE_TYPE_LABELS: Record<ReleaseType, string> = {
  'Major': 'Major (Büyük)',
  'Minor': 'Minor (Küçük)',
  'Patch': 'Patch (Yama)',
  'Hotfix': 'Hotfix (Acil Düzeltme)',
  'Emergency': 'Emergency (Acil Sürüm)',
};

export const RELEASE_STATUSES: ReleaseStatus[] = [
  'Planlama', 'Geliştirme', 'Test', 'UAT',
  'Onay Bekliyor', 'Onaylandı', 'Canlıya Alındı', 'Geri Alındı', 'İptal',
];

export const RELEASE_STATUS_COLORS: Record<ReleaseStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Planlama': 'default',
  'Geliştirme': 'info',
  'Test': 'warning',
  'UAT': 'secondary',
  'Onay Bekliyor': 'warning',
  'Onaylandı': 'primary',
  'Canlıya Alındı': 'success',
  'Geri Alındı': 'error',
  'İptal': 'default',
};

export const RELEASE_TYPE_COLORS: Record<ReleaseType, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
  'Major': 'error',
  'Minor': 'primary',
  'Patch': 'info',
  'Hotfix': 'warning',
  'Emergency': 'error',
};
