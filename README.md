# nexxam

Latihan IELTS Academic dengan Listening, Reading, Writing, dan Speaking. Ekspor ini berasal dari versi terbit v15.

## Masukkan ke repo GitHub

Ekstrak ZIP, lalu salin **isi** hasil ekstrak ke root repositori. Pastikan `index.html`, `style.css`, `audio/`, dan `fonts/` berada pada level yang sama. Commit dan push seperti biasa. Bila menggunakan hosting statis, arahkan folder publikasi ke root yang berisi `index.html`.

## Jalankan secara lokal

Buka folder hasil ekstrak di VS Code dan gunakan Live Server dari `index.html`, atau jalankan perintah berikut dari folder tersebut:

```sh
python -m http.server 8000
```

Lalu buka http://localhost:8000 di browser. Speaking memerlukan izin mikrofon. Browser mengunduh model transkripsi pada pemuatan awal, lalu memproses rekaman di perangkat.

## Jalankan tes penilaian

```sh
node checks/scoring.test.cjs
```
