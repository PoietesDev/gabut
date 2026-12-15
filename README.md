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
   - Cek DevTools Console (`F12` / `Ctrl + Shift + J`) untuk memastikan muncul log:
     `[Itachi Crow] Background kosong tersimpan (tekan G untuk aktifkan).`
4. **Duduk kembali** di depan kamera.
5. **Tekan `G`** sambil menunduk atau keluar dari *frame* untuk mengaktifkan efek background kosong + kawanan gagak.
6. **Tekan `G` lagi** untuk menonaktifkan efek dan kembali ke tampilan kamera normal.

## Troubleshooting & Catatan Teknis

- **Muncul peringatan `Simpan background dulu dengan menekan B saat kursi kosong`**: Tombol `G` ditekan sebelum background disimpan dengan `B`. Kosongkan kursi, klik area halaman Meet, lalu tekan `B` terlebih dahulu.
- **Tombol `B` atau `G` tidak merespons**: Pastikan kamu tidak sedang mengetik di kolom chat/input, tidak menekan tombol `Ctrl`/`Alt`/`Shift` bersamaan, dan kamera Meet sudah aktif.
- **Efek tidak terkirim atau tersendat setelah *toggle* mic/kamera di tengah meeting**: Google Meet dapat memperbarui track WebRTC saat status perangkat berubah. Jika terjadi, klik **Reload** pada extension di `chrome://extensions`, *refresh* tab Meet, lalu ulangi tekan `B` dan `G`.
- **Penggunaan**: Dibuat untuk keperluan hiburan/eksperimen di lingkungan rapat atau sesi pengujian yang sesuai.