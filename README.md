# Itachi Crow Vanish (Google Meet)

Chrome Extension (Manifest V3) untuk menyimpan latar belakang ruangan kosong (**B**) dan memicu efek menghilang dengan animasi partikel gagak (**G**) pada stream kamera Google Meet.

## Cara Kerja Singkat

Extension ini menyuntikkan skrip ke halaman `meet.google.com` pada `MAIN` world untuk mencegat `navigator.mediaDevices.getUserMedia` dan `RTCPeerConnection.prototype.addTrack`. Frame dari kamera asli dibaca ke `<canvas>`, lalu dikirim sebagai stream video baru ke Google Meet dan peserta rapat.

## Struktur Folder

Buat folder `itachi-crow-meet` dengan struktur berikut:

```text
itachi-crow-meet/
├── manifest.json
├── inject.js
├── content.js
└── README.md
```

## Cara Instalasi (`Load Unpacked`)

1. Pastikan file extension (`manifest.json`, `inject.js`, `content.js`) berada di dalam satu folder yang sama (`itachi-crow-meet`).
2. Buka Google Chrome dan akses `chrome://extensions`.
3. Aktifkan **Developer mode** di pojok kanan atas.
4. Klik tombol **Load unpacked**, lalu pilih folder `itachi-crow-meet`.
5. Buka atau *refresh* halaman **Google Meet** (`meet.google.com`) dan nyalakan kamera.

## Cara Penggunaan di Google Meet

1. **Kosongkan kursi / area kamera** sebentar agar tidak ada orang di dalam *frame*.
2. **Klik 1 kali di area kosong** halaman Google Meet (pastikan kursor tidak berada di kolom chat atau input teks).
3. **Tekan `B`** untuk menyimpan *snapshot* latar belakang ruangan kosong.
   * Cek DevTools Console (`F12` / `Ctrl + Shift + J`) untuk memastikan muncul log:
     `[Itachi Crow] Background kosong tersimpan (tekan G untuk aktifkan).`
4. **Duduk kembali** di depan kamera.
5. **Tekan `G`** sambil menunduk atau keluar dari *frame* untuk mengaktifkan efek background kosong + kawanan gagak.
6. **Tekan `G` lagi** untuk menonaktifkan efek dan kembali ke tampilan kamera normal.

## Kustomisasi & Mengganti Animasi (`inject.js`)

Seluruh logika visual berada di dalam file `inject.js`. Kamu bisa memodifikasi tampilan efek sesuai kebutuhan dengan dua cara berikut:

### 1. Mengubah Parameter Partikel Gagak Bawaan (Canvas)

Buka `inject.js` dan sesuaikan nilai di dalam fungsi `spawnCrows()`, `drawCrow()`, dan `renderLoop()`:

* **Jumlah, kecepatan, dan ukuran gagak** (di `spawnCrows`):
  ```javascript
  crows = Array.from({ length: 32 }, (_, i) => ({
    x: WIDTH * 0.5 + (Math.random() - 0.5) * WIDTH * 0.55,
    y: HEIGHT * 0.45 + (Math.random() - 0.5) * HEIGHT * 0.4,
    vx: 6 + Math.random() * 10,   // Kecepatan horizontal
    vy: -2 - Math.random() * 6,   // Kecepatan vertikal
    size: 14 + Math.random() * 18 // Ukuran siluet gagak
  }));
  ```
* **Warna siluet & kilatan genjutsu** (di `drawCrow` & `renderLoop`):
  * Ubah `ctx.fillStyle = '#09090b'` di `drawCrow` untuk mengganti warna partikel.
  * Ubah `rgba(185, 28, 28, ...)` di `renderLoop` untuk mengganti warna kilatan layar saat transisi dimulai (atau hapus blok `if (age < 260)` jika tidak ingin efek kilatan).

### 2. Mengganti dengan Video Animasi Transparan (`.webm` Alpha)

Jika ingin menggunakan video efek khusus (misalnya asap ninja, daun, atau gagak realistis berlatar transparan):

1. Siapkan file video format **`.webm` (VP8/VP9 dengan alpha channel)**, misalnya `efek.webm`, lalu simpan ke dalam folder `itachi-crow-meet/`.
2. Daftarkan file video tersebut di `manifest.json` agar dapat diakses oleh halaman Google Meet:
   ```json
   "web_accessible_resources": [
     {
       "resources": ["efek.webm"],
       "matches": ["https://meet.google.com/*"]
     }
   ]
   ```
3. Di `inject.js`, buat elemen `<video>` untuk memuat `efek.webm`, putar video saat tombol `G` ditekan, lalu gambar langsung ke canvas di dalam `renderLoop()` menggantikan `drawCrow()`:
   ```javascript
   // Di dalam renderLoop() saat active && hasBg:
   ctx.drawImage(bgCanvas, 0, 0, WIDTH, HEIGHT);
   if (effectVideo.readyState >= 2) {
     ctx.drawImage(effectVideo, 0, 0, WIDTH, HEIGHT);
   }
   ```
4. Setelah mengubah `manifest.json` atau `inject.js`, buka `chrome://extensions`, klik tombol **Reload** pada kartu extension, lalu *refresh* tab Google Meet.

## Troubleshooting & Catatan Teknis

* **Muncul peringatan `Simpan background dulu dengan menekan B saat kursi kosong`**: Tombol `G` ditekan sebelum background disimpan dengan `B`. Kosongkan kursi, klik area halaman Meet, lalu tekan `B` terlebih dahulu.
* **Tombol `B` atau `G` tidak merespons**: Pastikan kamu tidak sedang mengetik di kolom chat/input, tidak menekan tombol `Ctrl`/`Alt`/`Shift` bersamaan, dan kamera Meet sudah aktif.
* **Efek tidak terkirim atau tersendat setelah *toggle* mic/kamera di tengah meeting**: Google Meet dapat memperbarui track WebRTC saat status perangkat berubah. Jika terjadi, klik **Reload** pada extension di `chrome://extensions`, *refresh* tab Meet, lalu ulangi tekan `B` dan `G`.
* **Penggunaan**: Dibuat untuk keperluan hiburan/eksperimen di lingkungan rapat atau sesi pengujian yang sesuai.