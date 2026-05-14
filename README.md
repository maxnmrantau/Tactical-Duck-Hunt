<img width="1347" height="721" alt="image" src="https://github.com/user-attachments/assets/06bcf479-87d3-40f8-9815-20bc94928c94" />

# 🦆 TACTICAL DUCK HUNT: REFACTOR V2.04

**Tactical Duck Hunt** adalah sebuah reimajinasi modern dari game klasik "Duck Hunt". Dibangun dengan nuansa militer/teknologi masa depan (Cyberpunk-esque), game ini menawarkan tantangan menembak bebek yang lebih dinamis, visual yang tajam, dan antarmuka yang sangat responsif.

---

## 🌟 Fitur Utama

- **🚀 Sistem Adaptif (Mobile Hybrid)**: Ukuran dan kecepatan bebek secara otomatis menyesuaikan dengan dimensi layar Anda. Bermain di HP, Tablet, atau PC akan memberikan pengalaman yang tetap seimbang.
- **🎨 Visual Taktis & Modern**: HUD (Heads-Up Display) bergaya militer dengan efek blur kaca (backdrop blur), animasi halus menggunakan `motion/react`, dan efek hujan yang memberikan atmosfer mendalam.
- **🎯 Sistem Target Canggih**: Cursor crosshair dilengkapi dengan sistem "Scanning" yang dapat mengenali tipe bebek, jarak, dan ID target secara real-time.
- **🦆 Beragam Jenis Target**:
  - **Mallard (Cokelat)**: Bebek standar, kecepatan normal.
  - **Teal (Biru)**: Bebek lebih cepat, nilai poin lebih tinggi.
  - **Golden (Emas)**: Bebek langka berkecepatan tinggi dengan poin bonus besar.
  - **Drone (Merah)**: Target robotik rahasia yang sulit dijatuhkan.
- **📊 Indikator Status Lengkap**:
  - **Ammunition (Amunisi)**: Monitor sisa peluru (Maksimal 10).
  - **Threshold (Batas Kerusakan)**: Melacak berapa banyak bebek yang lolos.
  - **Stability Index**: Status kesehatan Anda; jika indikator ini habis (10 bebek lolos), operasi dinyatakan gagal (Game Over).

---

## 🎮 Panduan Bermain

### **Desktop (PC/Laptop)**
| Aksi | Kontrol |
| :--- | :--- |
| **Membidik & Menembak** | Gunakan **Mouse** dan **Klik Kiri** |
| **Isi Peluru (Reload)** | Tekan tombol **R** pada keyboard |
| **Jeda (Pause)** | Tekan **ESC** atau **P** |

### **Mobile (Smartphone/Tablet)**
| Aksi | Kontrol |
| :--- | :--- |
| **Menembak** | Langsung **Ketuk (Tap)** pada posisi bebek |
| **Isi Peluru (Reload)** | **Ketuk (Tap)** pada kotak **AMMO STATUS** di bagian bawah layar |
| **Menu Jeda** | Gunakan tombol **Pause** berbentuk garis dua di kanan atas |

---

## ⚡ Mekanisme Game

1. **Efek Combo**: Tembakan beruntun meningkatkan pengali skor. Jangan biarkan bebek lolos untuk menjaga combo tetap aktif!
2. **Level Progression**: Setiap kenaikan level meningkatkan tantangan. Bebek akan terbang lebih cepat dan muncul lebih sering.
3. **Responsive Design**: Game ini mendukung sepenuhnya tampilan **Landscape** dan **Portrait**. Karakter dan teks akan mengecil secara otomatis pada layar yang sempit untuk memastikan visibilitas tetap terjaga tanpa perlu scroll.

---

## 🛠️ Detail Teknis

Game ini dibangun menggunakan teknologi web modern untuk performa terbaik:
- **Framework**: [React 18+](https://reactjs.org/)
- **Graphics Engine**: [HTML5 Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Motion/React (Framer Motion)](https://motion.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)

---

## 🚀 Cara Menjalankan Project

Jika Anda ingin menjalankan game ini secara lokal:

1. Pastikan Anda memiliki **Node.js** terinstal.
2. Instal semua dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
4. Buka browser dan akses ke `http://localhost:3000`.

---

**Selamat Berburu, Prajurit!**  
*Ingat: Ketepatan adalah segalanya dalam Tactical Duck Hunt.* 🦆🔫

