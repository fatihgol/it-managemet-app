export interface CommitteeParticipant {
  ad: string;
  unvan: string;
  departman: string;
  katilimDurumu: 'Katıldı' | 'Özürlü' | 'Davetli';
}

export interface CommitteeMeeting {
  id: string;
  toplantıNo: string;
  tarih: string;
  baslamaSaati: string;
  bitisSaati: string;
  yer?: string;
  katilimcilar: CommitteeParticipant[];
  buHaftaOnaylanan: string[];
  gecenHaftaOnaylanan: string[];
  gecmisHaftalarErtelenen: string[];
  genelNotlar?: string;
  olusturmaTarihi: string;
  guncellenmeTarihi: string;
}
