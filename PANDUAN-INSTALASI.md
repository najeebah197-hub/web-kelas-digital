# Panduan Pasang — Web Kelas Digital (GAS + GitHub Pages)

Pecahan baharu:
- **Backend** = Google Apps Script (fail `1 Kode.txt`) — projek Apps Script cikgu yang sedia ada. **Data lama kekal** (Sheet, Drive sama).
- **Frontend** = folder `web-kelas-digital` (dalam ZIP) — dihoskan percuma di GitHub Pages.

Log masuk Google/Google Cloud **tidak diperlukan lagi**. Guru dan pelajar log masuk dengan ID nombor.

---

## BAHAGIAN A — Backend (Apps Script), ± 5 minit

1. Buka projek Apps Script web kelas cikgu yang sedia ada.
2. Buka **Kode.gs** → tekan **Ctrl+A** → tampal isi **"1 Kode.txt"** → **Save** (ikon disket).
3. (Pilihan) Padam fail lama **Index**, **Stylesheet**, **JavaScript** (tidak digunakan lagi).
4. Klik ⚙️ **Project Settings** → **Script Properties**. Pastikan ada:
   - `GURU_ID` = nombor 8–12 digit pilihan cikgu (contoh `48271956`). Jangan kongsi.
   - (Property lama `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `WEB_APP_URL` boleh dipadam.)
5. **Deploy → Manage deployments → ✏️ (edit) → Version: New version → Deploy.**
   Pastikan: **Execute as: Me** dan **Who has access: Anyone**.
6. **Salin "Web app URL"** (berakhir dengan `/exec`).
7. Uji: tampal URL itu di pelayar dan tambah `?action=boot` di hujung. Mesti keluar tulisan seperti
   `{"ok":true,"data":{"bahasa":"bm","font":"","idGuru":true}}`
   - `"idGuru":true` = GURU_ID sudah dibaca. Jika `false`, semak Script Properties.

> Jika ini projek **baharu** (bukan yang lama): jalankan `setupAppEnvironment` **sekali sahaja** (pilih fungsi → ▶ Run → beri kebenaran), kemudian buat langkah 4–7.

---

## BAHAGIAN B — Isi URL dalam Frontend

1. Ekstrak ZIP. Anda akan dapat folder **web-kelas-digital**.
2. Buka `web-kelas-digital\js\config.js` dengan Notepad.
3. Gantikan `https://script.google.com/macros/s/XXXX/exec` dengan URL `/exec` cikgu (langkah A6). Simpan.

---

## BAHAGIAN C — Hantar ke GitHub Pages

**Cara visual (paling mudah): GitHub Desktop**
1. Pasang https://desktop.github.com dan log masuk.
2. **File → Add local repository** → pilih folder `web-kelas-digital` (jika diminta "create a repository", tekan itu).
3. Tekan **Publish repository** → nama `web-kelas-digital` → **buang tanda "Keep this code private"** → Publish.

**Cara terminal (Git)**
1. Buka folder `web-kelas-digital` dalam File Explorer → klik address bar → taip `powershell` → Enter.
2. Pastikan `dir` menunjukkan `index.html` di senarai teratas. Jika tidak, anda di folder yang salah.
3. Jalankan satu demi satu:
   ```
   git init
   git add .
   git commit -m "Upload pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/web-kelas-digital.git
   git push -u origin main
   ```
   (Gantikan USERNAME. Password = **Personal Access Token**, bukan password akaun: https://github.com/settings/tokens → Generate new token (classic) → tanda **repo**. Semasa paste token, skrin nampak kosong — itu normal.)

Pada github.com, buat repo baharu dahulu: **+ → New repository** → nama `web-kelas-digital` → **Public** → jangan tanda README.

**Aktifkan Pages**
1. Repo → **Settings → Pages**.
2. Source: **Deploy from a branch**; Branch: **main**, folder **/ (root)** → **Save**.
3. Tunggu 1–2 minit. Pautan: `https://USERNAME.github.io/web-kelas-digital/`

---

## BAHAGIAN D — Letak dalam Google Sites

1. Edit halaman Sites → **Insert → Embed** → tab **By URL**.
2. Tampal pautan GitHub Pages (`https://USERNAME.github.io/web-kelas-digital/`) → **Insert** → besarkan kotak → **Publish**.
3. Pelajar boleh juga buka pautan GitHub Pages terus (tidak perlu Google Sites).

## Log masuk
- **Guru**: tekan kad **Guru** → taip `GURU_ID` → Mula.
- **Pelajar**: tekan kad **Pelajar** → ID 6 digit.

## Kemaskini kemudian
- Ubah fail frontend → `git add .` → `git commit -m "kemaskini"` → `git push` (atau tekan **Commit** + **Push origin** di GitHub Desktop). Tekan **Ctrl+Shift+R** untuk muat semula.
- Ubah backend → tampal Kode.gs → **Deploy → Manage deployments → ✏️ → New version → Deploy** (URL `/exec` kekal sama).

## Masalah biasa
| Masalah | Penyelesaian |
|---|---|
| Halaman 404 di GitHub Pages | `index.html` mesti di root repo. Semak `dir`; push semula dari folder `web-kelas-digital` |
| Halaman tanpa warna | Folder `css/` dan `js/` tiada di repo. Jangan guna "Upload files" di web GitHub |
| "GAS_URL belum diisi" | Edit `js/config.js` (Bahagian B), push semula |
| Tidak boleh log masuk / ralat rangkaian | Semak URL `/exec?action=boot` keluar JSON; semak Deploy: Execute as **Me**, access **Anyone**; deploy **New version** |
| Selepas ubah backend tiada perubahan | Mesti Deploy **New version** (bukan hanya Save) |
