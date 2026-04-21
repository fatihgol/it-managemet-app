# IT Yönetim Platformu

Kurumsal IT servis yönetimi (ITSM) ve yazılım geliştirme yaşam döngüsü (SDLC) süreçlerini tek çatı altında toplayan, **ITIL v4** uyumlu web tabanlı yönetim platformu.

![Değişiklik Yönetimi](docs/screenshots/change-management.png)

---

## Özellikler

| Modül | Açıklama |
|---|---|
| **Envanter Yönetimi** | Uygulama, servis ve altyapı bileşenlerinin kayıt ve takibi |
| **Tedarikçi Yönetimi** | Tedarikçi sözleşme, iletişim ve hizmet takibi |
| **Hizmet Yönetimi** | IT hizmet kataloğu ve SLA yönetimi |
| **Değişiklik Yönetimi** | ITIL Change Enablement — onay zinciri, CAB komitesi, kategori ve model bazlı akış |
| **Komite (CAB)** | Change Advisory Board toplantı kayıtları ve haftalık onay listeleri |
| **Olaylar & Problemler** | Olay kayıt, eskalasyon, kök neden analizi ve problem yönetimi |
| **Talepler** | Self-servis IT talep yönetimi |
| **Proje Yönetimi** | Waterfall/Agile proje takibi, sprint planlama, risk kaydı |
| **SDLC** | Yazılım geliştirme iş kalemlerinin yaşam döngüsü yönetimi |
| **Sürüm Yönetimi** | ITIL Release Management — SDLC'den Değişiklik'e köprü katman |
| **Bulgular** | Güvenlik ve denetim bulgu takibi, düzeltici aksiyon yönetimi |

---

## Ekran Görüntüleri

### Değişiklik Yönetimi
![Değişiklik Yönetimi](docs/screenshots/change-management.png)

---

## Teknoloji Yığını

| Katman | Teknoloji |
|---|---|
| Framework | React 18 + TypeScript |
| Build | Vite 5 |
| UI Kütüphanesi | Material UI (MUI) v7 |
| Routing | React Router v7 |
| State / Kalıcılık | React Context + localStorage |

> Backend gerektirmez. Uygulama ilk açılışta `localStorage`'a örnek veri yükler.

---

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev

# Üretim build
npm run build
```

Tarayıcıda `http://localhost:5173` adresini açın.

---

## ITIL v4 Uyum Modeli

```
[Olay / Problem] ──────────────────────────────────► [Değişiklik Yönetimi]
                                                                ▲
[Talep] ──► [SDLC] ──► [Sürüm Yönetimi (iç yazılım)] ─────────┤
                                                                │
[Proje Sprint] ──► [SDLC Kalemleri] ──► [Sürüm] ──────────────┤
                                                                │
[Bulgular] ─────────────────────────────────────────────────── ┘
```

**Change Model** (Standart / Normal / Acil) → onay hızını ve sürecini belirler  
**Change Category** (Konfigürasyon / Yazılım İç / Yazılım Dış / Donanım / Ağ / Veri / Süreç) → değişikliğin içeriğini tanımlar  
**Release Management** → yazılım iç geliştirme kategorisinde SDLC ile Değişiklik arasında köprü katman

---

## Lisans

MIT
