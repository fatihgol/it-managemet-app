export interface Supplier {
  id: string;
  ad: string;
  kisaAd?: string;
  aciklama?: string;
  iletisimKisi?: string;
  email?: string;
  telefon?: string;
  website?: string;
  hizmetTuru: string[];
  aktif: boolean;
  olusturmaTarihi: string;
  guncellenmeTarihi: string;
}
