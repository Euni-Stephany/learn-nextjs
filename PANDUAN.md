# Panduan Belajar CRUD Next.js — Notes App

Tujuan: kamu menulis semua kode. Dokumen ini penunjuk arah, bukan jawaban.

## Aturan main

- Tulis sendiri tiap file. Jangan copy dari internet/AI.
- Setelah tiap langkah: **cek di browser** dan **`npm run build`**. Jangan lanjut sebelum hijau.
- Kalau error: baca pesannya penuh, tempel ke sini. Kita bahas penyebabnya dulu, kode belakangan.

## Cara pakai dokumen ini

Tiap langkah punya 4 bagian:

1. **Tujuan** — apa yang harus tercapai.
2. **Baca** — materi singkat, cukup untuk langkah itu.
3. **Kerjakan** — file apa, isi apa (dalam bahasa manusia, bukan kode).
4. **Cek** — bukti bahwa langkah benar.

Kalau macet >15 menit: berhenti, tanya. Itu bukan gagal, itu bagian belajar.

---

# Langkah 0 — Kenali kondisi awal (10 menit)

**Tujuan:** paham apa yang sudah ada dan apa yang belum.

Yang sudah disiapkan untukmu:

| File | Isi |
| --- | --- |
| `prisma/schema.prisma` | Model `Note`: `id`, `title`, `content`, `createdAt`, `updatedAt` |
| `prisma/dev.db` | Database SQLite, tabelnya sudah dibuat |
| `prisma.config.ts` | Lokasi DB: `file:./prisma/dev.db` |
| `app/page.tsx` | Redirect ke `/notes` (belum ada) |
| `app/layout.tsx` | Kerangka HTML, sudah dari template |

**Kerjakan:**
```bash
npm run dev
```
Buka `http://localhost:3000` → kamu akan diarahkan ke `/notes` dan dapat **404**. Itu benar. Itu yang kita bangun.

**Cek:** kamu melihat 404 dan tahu itu bukan bug.

> Istilah yang akan sering muncul:
> - **Server Component** = komponen yang jalan di server. Boleh `await`, boleh akses DB, tidak bisa `useState`/`onClick`.
> - **Client Component** = komponen browser, harus diawali `"use client"`. Boleh interaktif.
> - **Server Action** = fungsi server yang dipanggil dari form/klien. Ditandai `"use server"`.
> - **Route / file routing** = folder = URL. `app/notes/page.tsx` → `/notes`. `app/notes/[id]/page.tsx` → `/notes/123`.

---

# Hari 1 — Halaman pertama: "Hello Notes" (45 menit)

**Tujuan:** `/notes` bisa dibuka, isinya statis dulu.

**Baca (5 menit):** file routing itu folder-based. Satu folder butuh `page.tsx` supaya jadi halaman. `export default function` = komponen halaman.

**Kerjakan:**
1. Buat folder `app/notes/`.
2. Di dalamnya buat `page.tsx`.
3. Isinya: satu komponen (boleh `async` atau tidak) yang me-return `<main><h1>Notes</h1></main>`.

**Cek:**
- `http://localhost:3000/notes` menampilkan tulisan Notes.
- `npm run build` sukses.

**Pertanyaan untuk dirimu:** kenapa `app/page.tsx` (root) bisa redirect, padahal `/notes` belum ada? (Petunjuk: file mana yang kamu pakai.)

---

# Hari 2 — Baca data dari DB (60 menit)

**Tujuan:** halaman menampilkan note yang benar-benar ada di database.

**Baca (10 menit):**
- Prisma adalah "penerjemah": kamu tulis `prisma.note.findMany()`, dia yang bikin SQL.
- Prisma 7 butuh **adapter** untuk konek ke SQLite. Adapter yang dipakai: `PrismaBetterSqlite3` dari paket `@prisma/adapter-better-sqlite3`.
- URL DB: `file:./prisma/dev.db` (lihat `prisma.config.ts`).
- Next.js dev melakukan hot reload, jadi kalau client dibuat ulang terus tiap reload → koneksi menumpuk. Solusi standar: simpan client di `globalThis` saat development (namanya "singleton pattern").

**Kerjakan:**
1. Buat folder `lib/`.
2. Buat `lib/prisma.ts` — ekspor satu instance Prisma Client. Ingat: adapter wajib, dan singleton untuk dev.
3. Di `app/notes/page.tsx`, import client itu, query semua note (urutkan misalnya dari `createdAt` terbaru), lalu render `<ul>` berisi `title` tiap note.
4. Tambahkan teks "No notes yet." kalau list kosong.
5. Isi 1–2 baris data. Cara termudah: Prisma Studio.
   ```bash
   npx prisma studio
   ```
   Buka browser yang muncul, tambah baris di tabel `Note`, Save.

**Cek:**
- Notes yang kamu isi di Studio muncul di `/notes`.
- `npm run build` sukses.

**Jebakan yang sengaja kamu temui (penting!):**
Setelah build + `npm run start`, list bisa jadi **tidak ikut berubah** walau DB kamu ubah. Itu karena Next melakukan caching/prerender halaman. Di Next 16, tambahkan di file halaman:
```ts
export const dynamic = "force-dynamic";
```
Ini memberitahu Next: "halaman ini jangan di-cache, selalu render ulang".
**Tugas:** coba dulu TANPA baris itu, amati bedanya, baru tambahkan. Kamu baru paham caching kalau pernah kena cache-nya.

---

# Hari 3 — Create: form pertama (60 menit)

**Tujuan:** bisa menambah note dari UI, bukan dari Studio.

**Baca (10 menit):**
- `<form action={...}>` di Next App Router bisa langsung menerima **Server Action**. Tidak perlu `fetch`, tidak perlu `onSubmit`, tidak perlu API route.
- Server Action menerima satu argumen `FormData`. Ambil isi field dengan `fd.get("title")`.
- Setelah DB berubah, halaman list perlu tahu. Dua fungsi:
  - `revalidatePath("/notes")` → tandai cache halaman itu basi.
  - `redirect("/notes")` → pindah halaman setelah simpan.
- **Validasi tetap wajib** walaupun input ada `required` di HTML. HTML bisa dilewati; server tidak boleh percaya input.

**Kerjakan:**
1. Buat `app/actions.ts`. Baris pertama file: `"use server";`.
2. Di dalamnya tulis fungsi `createNote`:
   - terima `FormData`,
   - ambil `title` dan `content`, `trim()`,
   - kalau `title` kosong → berhenti (return, jangan simpan),
   - `await prisma.note.create(...)`,
   - `revalidatePath("/notes")`, lalu `redirect("/notes")`.
   - Perhatikan: `prisma` diimpor dari `lib/prisma.ts`.
3. Buat `app/notes/new/page.tsx` — form dengan input `title`, `textarea` `content`, tombol submit. `action={createNote}`.
4. Di `app/notes/page.tsx`, tambahkan link `<Link href="/notes/new">+ New note</Link>`.

**Cek urutan:**
- Buka `/notes` → klik "New note" → isi → Save → kembali ke `/notes` → note baru ada.
- Coba submit dengan judul kosong (hapus `required` sementara) → tidak tersimpan.

**Pertanyaan untuk dirimu:** kenapa `revalidatePath` masih perlu kalau kita sudah `redirect`? (Petunjuk: apa yang di-cache.)

---

# Hari 4 — Dynamic route & Update (75 menit)

**Tujuan:** bisa mengedit note tertentu lewat `/notes/1/edit`.

**Baca (15 menit):**
- Folder `[id]` artinya segmen dinamis. Di Next 16, `params` adalah **Promise**, jadi harus `await params`.
- `id` dari URL selalu **string**, DB butuh **number**. Konversi + cek valid.
- Kalau note tidak ada → `notFound()` dari `next/navigation` (memunculkan halaman 404 bawaan), jangan crash.
- Update butuh `id` + data form. Server Action yang "diikat" ke id: `updateNote.bind(null, note.id)`.

**Kerjakan:**
1. Di `app/actions.ts`, tambah `updateNote(id: number, fd: FormData)`: ambil field, validasi title, `prisma.note.update({ where: { id }, data })`, `revalidatePath`, `redirect`.
2. Buat `app/notes/[id]/edit/page.tsx`:
   - `async` komponen, `const { id } = await params`,
   - `Number(id)`, kalau bukan bilangan bulat → `notFound()`,
   - ambil note, kalau null → `notFound()`,
   - render form mirip form new, tapi `defaultValue` diisi data note, dan `action={updateNote.bind(null, note.id)}`.
3. Di list, tambahkan link Edit per note ke `/notes/${n.id}/edit`.

**Cek:**
- `/notes/1/edit` menampilkan data note 1 dan bisa disimpan.
- `/notes/99999/edit` → 404, bukan error merah.
- `/notes/abc/edit` → 404 juga.

---

# Hari 5 — Delete & refactor (45 menit)

**Tujuan:** CRUD lengkap, kode rapi.

**Baca (10 menit):**
- Tombol hapus juga bisa pakai `<form action={...}>` — tidak butuh JavaScript. Ini "progressive enhancement", form tetap jalan walau JS mati.
- `deleteNote.bind(null, n.id)` "mengunci" id ke dalam action.
- Delete **tidak** melakukan `redirect` karena kita sudah di halaman list; cukup `revalidatePath`.

**Kerjakan:**
1. `deleteNote(id: number)` di `app/actions.ts` → `prisma.note.delete`, `revalidatePath("/notes")`.
2. Di list, tiap note punya `<form action={deleteNote.bind(null, n.id)}>` berisi `<button>Delete</button>`.
3. Rapikan: kalau ada tombol/field yang tadinya kamu copy-paste di 2 form (new & edit), boleh dijadikan komponen kecil. Jangan berlebihan — 2 pemakaian belum wajib abstraksi.

**Cek:**
- Klik Delete → note hilang, tetap di halaman list.
- `npm run build` sukses, tidak ada warning besar.
- Semua jalur: list → new → save; list → edit → save; list → delete; URL ngawur → 404.

---

# Hari 6 — Soal lanjutan (pilih 2–3, 90 menit)

Ini yang membedakan "bisa ikut tutorial" dan "paham". Kerjakan sendiri, tanya kalau mentok.

1. **Total catatan** di atas list: "3 notes".
2. **Search**: input `q` di URL (`/notes?q=abc`), filter pakai `contains`. Kenapa harus lewat URL, bukan `useState`?
3. **Validasi lebih tegas**: judul minimal 3 karakter, maksimal 100. Tampilkan pesan error di form (petunjuk: `useActionState` butuh Client Component).
4. **Halaman detail** `/notes/[id]` (read satu data, bukan list).
5. **API route** `app/api/notes/route.ts` → `GET` mengembalikan JSON semua note. Bandingkan: kapan pakai Server Action, kapan pakai Route Handler?
6. **Konfirmasi hapus** tanpa JavaScript? (Sulit tapi instruktif. Petunjuk: halaman konfirmasi terpisah.)

---

# Hari 7 — Dari nol, tanpa panduan (2 jam)

**Tujuan:** buktikan bahwa kamu bisa, bukan bahwa kode kamu masih ada.

1. Buat project baru di folder lain:
   ```bash
   npx create-next-app@latest latihan-mandiri
   ```
2. Ulangi CRUD dengan entitas berbeda (misal `Task`: `title`, `done`). Tanpa buka folder `notes-crud`.
3. Kalau mentok, baru bandingkan dengan kode lamamu — setelah kamu coba sendiri 20 menit.

Kalau ini selesai, kamu bukan "tahu CRUD Next.js", kamu **bisa** CRUD Next.js.

---

# Cheat sheet error yang hampir pasti kamu temui

| Gejala | Penyebab umum | Arah perbaikan |
| --- | --- | --- |
| `params` undefined / bukan string | lupa `await params` (Next 16) | `const { id } = await params` |
| Data lama tetap muncul setelah edit | halaman ter-prerender | `export const dynamic = "force-dynamic"` |
| Perubahan DB tidak muncul di dev | client lama / cache dev | restart `npm run dev` |
| `PrismaClientInitializationError` | adapter tidak dipasang | `new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: "file:./prisma/dev.db" }) })` |
| `PrismaClient is unable to run in this browser environment` | Prisma dipanggil di Client Component | pindahkan ke Server Component / Server Action |
| `useState`/`onClick` error di komponen | pakai hook di Server Component | tambah `"use client"` atau pindahkan interaksi |
| Redirect setelah action tidak jalan | `redirect()` di dalam `try/catch` | panggil `redirect` **di luar** try/catch (`redirect` melempar error khusus) |
| Halaman 500 saat note tidak ada | tidak cek null | `if (!note) notFound()` |
| Form tidak melakukan apa-apa | lupa `"use server"` di file action | tambahkan di baris pertama `app/actions.ts` |
| `Cannot find module '@/lib/prisma'` | folder/alias salah | path alias `@/*` = root project |

---

# Checklist akhir

- [ ] `/notes` menampilkan data dari SQLite
- [ ] Create dari form, tersimpan
- [ ] Update lewat `/notes/[id]/edit`
- [ ] Delete dari list
- [ ] ID ngawur / note hilang → 404 rapi
- [ ] Judul kosong ditolak server
- [ ] `npm run build` hijau
- [ ] Bisa menjelaskan: beda Server Component vs Client Component, kenapa `revalidatePath` perlu, kenapa validasi server wajib
- [ ] Project baru hari 7 selesai tanpa panduan

Kalau kamu bisa centang semua, seminggu itu cukup.
