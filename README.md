# Ayam Nekat

<p align="center">
  <img src="public/assets/ayam.png" alt="Maskot Ayam Nekat" width="280" />
</p>

**Ayam Nekat** adalah game web arcade berbasis road-crossing multiplier dengan kearifan lokal Indonesia. Pemain menyeberangkan seekor ayam melintasi jalan raya yang dipadati kendaraan khas Indonesia (Angkot, Bajaj, Taksi, Busway) untuk melipatgandakan nilai taruhan (multiplier) secara real-time.

Game web **seberang jalan / crash-multiplier**: pemain menyuruh ayam maju per lajur. Setiap langkah aman menaikkan multiplier; tertabrak = modal ronde hilang. Cashout mengunci kemenangan sebelum crash.

Proyek ini **bukan open source**. Lihat [LICENSE](./LICENSE) — dilarang diperjualbelikan atau dipublikasikan tanpa izin tertulis.

---

## Konsep permainan

Ayam berdiri di trotoar kiri, di samping lajur merah **BUS WAY**. Di kanan ada **15 lajur** dengan lingkaran multiplier. Pemain memilih **Modal Tempur** (taruhan koin) dan tingkat **Seberani Apa?**, lalu:

1. **Start Game!** — server memotong saldo, membuat ronde, mengunci crash point (provably fair).
2. **Maju »** — minta server menilai langkah berikutnya: `safe` atau `crashed`.
3. **Cashout** — cairkan `modal × multiplier lajur saat ini` ke saldo.

PixiJS hanya menganimasikan ayam, mobil, dan jalan. **Keputusan menang/kalah ada di API**, bukan di klien.

### Tingkat risiko (`Seberani Apa?`)

| Level | Lajur | Peluang bertahan / langkah | House edge |
| --- | ---: | ---: | ---: |
| Easy | 15 | 93% | 3% |
| Medium | 15 | 88% | 4% |
| Hard | 15 | 80% | 5% |
| Nekat Parah | 15 | 70% | 6% |

Multiplier per lajur dihitung di server: makin berani, angka naik lebih cepat, risiko tertabrak lebih besar.

### Fitur UI

- Arena: grid lajur, BUS WAY, overlay multiplier, ayam, kendaraan (visual)
- Modal Tempur: input koin, `‹ ›`, `1/2`, `2x`, `MAX`
- Riwayat ronde (crash / cashout)
- **Ubah Seed** (client seed) + hash server seed setelah ronde selesai
- Tombol **?** — cara bermain
- Saldo demo dari `INITIAL_BALANCE` (default 10.000 koin; tersimpan di memori proses, hilang saat server restart)

---

## Stack

| Lapisan | Teknologi | Peran |
| --- | --- | --- |
| Kerangka app | **Next.js 15** (App Router, React 19) | Halaman, routing, API Routes |
| UI kontrol | **Tailwind CSS 3** + komponen React | Panel kaca, tombol, modal |
| State klien | **Zustand 5** | Saldo, taruhan, status ronde |
| Renderer | **PixiJS 8** (Canvas / WebGL) | Jalan, sprite ayam, rintangan |
| Bahasa | **TypeScript** | Tipe ketat di UI, engine, API |
| Fairness | **Node crypto** (HMAC-SHA256, SHA-256) | Crash point di server |
| Deploy | **Docker** (multi-stage, `output: standalone`) | Image produksi |

Paket terkait: `eslint` / `eslint-config-next`, `postcss`. Engine Pixi (`src/core/pixi`) terpisah dari komponen React agar logika render tidak campur dengan panel taruhan.

---

## Arsitektur

```
Presentation (Tailwind)  →  Zustand / hooks
        ↓ event (start, maju, cashout)
Next.js API              →  source of truth (saldo, crash, payout)
        ↓ status ronde
PixiJS GameApp           →  animasi saja
```

Struktur utama:

```text
src/
  app/                 # layout, page, API routes
  components/ui/       # Button, GlassPanel, Modal
  components/game/     # GameCanvas, GameShell
  components/controls/ # taruhan, risiko, aksi, footer
  core/pixi/           # GameApp, Road, Chicken, Obstacle
  hooks/               # useGameEngine, useWallet
  store/               # Zustand
  lib/                 # config risiko, format, provably fair, store server
```

Canvas di-load dengan **dynamic import** (`ssr: false`) karena PixiJS butuh `window`.

---

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Default: [http://localhost:3000](http://localhost:3000). Port lain:

```bash
npm run dev -- --port 3005
```

Variabel lingkungan (lihat `.env.example`):

| Variabel | Fungsi |
| --- | --- |
| `INITIAL_BALANCE` | Saldo awal sesi demo |
| `NEXT_PUBLIC_APP_NAME` | Nama aplikasi |

Skrip lain: `npm run build`, `npm start`, `npm run lint`.

### Docker

```bash
docker build -t ayam-nekat .
docker run -p 3000:3000 -e INITIAL_BALANCE=10000 ayam-nekat
```

---

## API (sumber kebenaran)

| Method | Path | Body | Keterangan |
| --- | --- | --- | --- |
| GET | `/api/session` | — | Saldo, seed, riwayat, ronde aktif |
| POST | `/api/game/start` | `{ bet, risk }` | Mulai ronde, potong saldo |
| POST | `/api/game/move` | `{ gameId }` | Maju satu lajur |
| POST | `/api/game/cashout` | `{ gameId }` | Kunci kemenangan |
| POST | `/api/seed` | `{ clientSeed }` | Ganti client seed (saat tidak bermain) |

`risk`: `easy` \| `medium` \| `hard` \| `nekat`.

Sesi memakai cookie httpOnly. Store game/saldo **in-memory** (cocok demo, bukan cluster produksi).

### Provably fair (ringkas)

1. Server membuat `serverSeed`, klien hanya melihat `sha256(serverSeed)` selama ronde.
2. Crash step dihitung HMAC-SHA256(`serverSeed`, `clientSeed:nonce:risk` + langkah).
3. Setelah crash atau cashout, `serverSeed` diungkap; klien bisa verifikasi hash.

---

## Catatan

- Ini prototipe permainan dengan koin virtual. Bukan lisensi operator judi, bukan produk yang boleh di-deploy publik tanpa izin (lihat LICENSE).
- Aset sprite produksi bisa diletakkan di `public/assets` (saat ini grafis digambar di PixiJS).

## Lisensi

Lisensi proprietary (bukan MIT), **bahasa Inggris**, di [LICENSE](./LICENSE).

- Developer / pemegang hak cipta kode: **ayamnekat.dev**
- Pembeli lisensi: **ayamnekat.id**

Tanpa izin tertulis dari developer, dilarang dijual ke pihak ketiga, di-fork publik, atau diubah menjadi open source.
