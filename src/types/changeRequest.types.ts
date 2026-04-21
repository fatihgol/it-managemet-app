import type { ChangeStatus, ChangeType, ChangeCategory, Priority, ApprovalStepType } from './common.types';

export interface ApprovalRecord {
  adim: ApprovalStepType;
  onaylayan?: string;
  tarih?: string;
  durum: 'Bekliyor' | 'Onaylandı' | 'Reddedildi';
  yorum?: string;
}

export interface ChangeRequest {
  id: string;
  changeNo: string;
  baslik: string;
  aciklama: string;
  degisiklikTipi: ChangeType;
  degisiklikKategorisi?: ChangeCategory;
  oncelik: Priority;
  durum: ChangeStatus;
  etkilenenSistemler: string[];
  etkilenenSistemlerAd: string[];
  talepEden: string;
  talepEdenDepartman: string;
  itSorumlusu: string;
  onayZinciri: ApprovalRecord[];
  talepTarihi: string;
  planlanenBaslangic?: string;
  planlanenBitis?: string;
  gercekBaslangic?: string;
  gercekBitis?: string;
  komiteToplantisiId?: string;
  komiteToplantisiNo?: string;
  geriAlmaPlan?: string;
  testNot?: string;
  sonuc?: string;
  olusturmaTarihi: string;
  guncellenmeTarihi: string;

  // Kaynak bağlantılar (nereden tetiklendi)
  sourceIncidentId?: string;
  sourceIncidentNo?: string;
  sourceRequestId?: string;
  sourceRequestNo?: string;
  projectId?: string;
  projectNo?: string;
  sdlcItemId?: string;
  sdlcItemNo?: string;
  sourceReleaseId?: string;
  sourceReleaseNo?: string;
  sourceFindingId?: string;
  sourceFindingNo?: string;
}
