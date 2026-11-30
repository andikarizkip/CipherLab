CIPHERLAB — PRAKTIKUM KRIPTOGRAFI KLASIK
======================================

CipherLab adalah aplikasi praktikum berbasis web yang dapat digunakan di
Windows dan Android. Aplikasi menyediakan:
- Caesar Cipher (enkripsi/dekripsi)
- Vigenere Cipher (enkripsi/dekripsi)
- Rail Fence Cipher (enkripsi/dekripsi)
- Antarmuka responsif untuk desktop dan ponsel
- Mode offline setelah kunjungan pertama melalui HTTPS (PWA)
- Tanpa akun, backend, atau library tambahan

PILIHAN A — WINDOWS, LANGSUNG DIBUKA
1. Ekstrak ZIP.
2. Buka file CipherLab-Standalone.html yang berada di root ZIP, atau buka
   cipherlab-pwa/index.html.
3. File akan berjalan di browser Windows. Tidak perlu instalasi Python.
Catatan: pembukaan file lokal berfungsi untuk praktikum, tetapi pemasangan PWA
dan cache offline service worker memerlukan HTTPS atau localhost.

PILIHAN B — PASANG SEBAGAI APLIKASI DI WINDOWS DAN ANDROID
PWA perlu disajikan melalui HTTPS. Cara sederhana adalah GitHub Pages:
1. Buat repository GitHub baru.
2. Unggah seluruh ISI folder cipherlab-pwa ke root repository: index.html,
   app.js, styles.css, manifest.webmanifest, sw.js, README-ID.txt, dan folder
   icons. Jangan unggah hanya file index.html.
3. Buka Settings > Pages pada repository.
4. Pada Build and deployment, pilih Deploy from a branch.
5. Pilih branch main dan folder /(root), lalu Save.
6. Buka URL HTTPS GitHub Pages yang diberikan GitHub.

Windows:
- Buka URL HTTPS menggunakan Microsoft Edge atau Google Chrome.
- Pilih ikon Install di address bar atau tombol "Pasang aplikasi" jika muncul.

Android:
- Buka URL HTTPS menggunakan Google Chrome.
- Buka menu tiga titik dan pilih Install app / Tambahkan ke layar utama.
- Setelah dipasang, CipherLab dapat dibuka dari layar utama seperti aplikasi.

PENGGUNAAN
1. Pilih Vigenere, Caesar, atau Rail Fence.
2. Pilih Enkripsi atau Dekripsi.
3. Masukkan key yang sesuai.
4. Masukkan pesan.
5. Tekan Enkripsi pesan / Dekripsi pesan.
6. Gunakan tombol Salin hasil untuk menyalin hasil.
7. Tombol "Gunakan untuk proses berikutnya" memindahkan hasil ke input dan
   mengganti operasi. Periksa kembali key sebelum memproses.

ATURAN INPUT
Sesuai program Python sebelumnya, hanya huruf A-Z yang diproses. Spasi,
angka, dan tanda baca dihapus; huruf diubah menjadi kapital. Untuk Vigenere,
key juga dinormalisasi menjadi huruf A-Z. Rail Fence memerlukan jumlah rail
minimal 2. Caesar menerima bilangan bulat positif maupun negatif.

CATATAN KEAMANAN
Caesar, Vigenere, dan Rail Fence adalah cipher klasik untuk pembelajaran,
bukan untuk melindungi informasi sensitif. Pemrosesan pesan berjalan di
browser/perangkat; teks pesan tidak dikirim ke server oleh aplikasi ini.
Jangan gunakan metode tersebut untuk password, data pribadi, atau rahasia penting.
