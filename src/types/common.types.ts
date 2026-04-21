export type DeploymentType = 'On-Premise' | 'Cloud' | 'Hybrid' | '-';

export type LicenseStatus =
  | 'Enterprise'
  | 'Bireysel'
  | 'Açık Kaynak'
  | 'Belirlenecek'
  | '-'
  | '';

export type UsageStatus = 'Aktif' | 'Pasif' | 'Emekli' | 'Test';

export type ChangeStatus =
  | 'Taslak'
  | 'Onay Bekliyor'
  | 'Onaylandı'
  | 'Reddedildi'
  | 'Ertelendi'
  | 'Tamamlandı'
  | 'İptal Edildi';

export type ChangeType = 'Standart' | 'Acil' | 'Normal';

export type ChangeCategory =
  | 'Konfigürasyon'
  | 'YazılımİçGeliştirme'
  | 'YazılımDışAlım'
  | 'Donanım'
  | 'Ağ'
  | 'Veri'
  | 'Süreç';

export type Priority = 'Düşük' | 'Orta' | 'Yüksek' | 'Kritik';

export type ApprovalStepType =
  | 'Değişiklik Komitesi Onayı'
  | 'IT Sistem Sahibi Onayı'
  | 'İş Birimi Onayı'
  | 'Bilgilendirme';
