# Tactical Duck Hunt: Modern Warfare

Sebuah imajinasi ulang taktis dengan kesetiaan tinggi dari game klasik arcade Duck Hunt. Dibuat menggunakan React dan HTML5 Canvas, versi ini menampilkan HUD (Heads-Up Display) bergaya militer yang elegan, sistem cuaca dinamis, dan gameplay berbasis presisi yang intens.

![Pratinjau Game](https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1000)

## 🎯 Ikhtisar Permainan

Dalam **Tactical Duck Hunt**, Anda berperan sebagai penembak jitu elit yang bertugas mempertahankan wilayah udara dari kawanan bebek yang telah ditandai sebagai target operasional. Alami "HUD Taktis Modern" yang menyediakan data waktu nyata mengenai skor, rangkaian kombo, dan status persenjataan Anda.

### 🌟 Fitur Utama

- **HUD Canggih**: Tampilan data taktis real-time yang mencakup skor, pengganda kombo, dan *Damage Threshold* (Ambang Kerusakan).
- **Lingkungan Dinamis**: Alami perubahan cuaca seperti hujan fungsional dan kilatan petir yang mempengaruhi visibilitas medan tempur.
- **Keragaman Target**: 
  - 🦆 **Mallard (Standar)**: Target umum untuk latihan awal.
  - 💠 **Teal (Cepat)**: Kecepatan tinggi, membutuhkan presisi ekstra.
  - 🏆 **Golden (Elite)**: Target langka dengan nilai poin sangat tinggi.
  - 🛸 **Recon Drone (Rahasia)**: Target teknologi rahasia yang muncul sangat jarang.
- **Sistem Senjata**: Bidikan presisi dengan fitur isi ulang cepat (tombol R) untuk memastikan tidak ada celah dalam serangan.
- **Latar Belakang Paralaks**: Lapisan visual mendalam dengan pegunungan, pepohonan, dan efek daratan yang bergerak sesuai perspektif.
- **Optimasi Performa**: Logika permainan yang tidak bergantung pada frame (frame-independent) untuk memastikan gameplay 60FPS yang mulus di berbagai ukuran layar.
- **Jeda & Mulai Ulang**: Kontrol misi penuh dengan kemampuan untuk menjeda (*pause*) atau memulai ulang (*restart*) operasi kapan saja.

## ⌨️ Kontrol Operasional

| Aksi | Kontrol |
| :--- | :--- |
| **Membidik** | Pergerakan Mouse |
| **Menembak** | Klik Kiri / Spasi |
| **Isi Ulang (Reload)** | Tombol R |
| **Jeda (Pause)** | Tombol ESC / P |
| **Mulai Ulang (Restart)** | Tombol HUD / Menu Jeda |

## 🛠️ Detail Teknis

- **Framework**: React 18+
- **Rendering**: HTML5 Canvas API
- **Styling**: Tailwind CSS
- **Animasi**: Fisika independen-frame dengan normalisasi delta-time.

## 📜 Lisensi

Proyek ini dilisensikan di bawah Lisensi MIT - lihat berkas [LICENSE](LICENSE) untuk detail lebih lanjut.

---
*Status operasional: HIJAU. Semoga berhasil, Hunter.*
