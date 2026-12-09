# Melodiya — "İlk not səndən"

Bakıda musiqi məktəbi üçün sayt. Agentlik: **Cmd+vibe** (Leyla, Əminə, Fatimə).

- **Public sayt:** bir səhifə, 12 bölmə, AZ / EN / RU. "İlk notunu çal" oyunu, konsert qeydiyyatı və bilet, qiymət kalkulyatoru, sınaq dərsi forması.
- **Admin panel:** ayrıca `/admin` (email + şifrə, Supabase Auth). Public saytda linki yoxdur.
- **Texnologiya:** Next.js 15, TypeScript, Tailwind CSS v4, Supabase (Postgres + RLS + Auth + Storage), Vercel.

## Lokal işə salmaq
```bash
npm install
npm run dev
# http://localhost:3000        — sayt
# http://localhost:3000/admin  — admin
```

## Təhlükəsizlik
- Hər cədvəldə RLS aktivdir: ziyarətçi yalnız dərc olunmuş məzmunu oxuyur və formaları göndərir; müraciətləri yalnız admin görür.
- Konsert qeydiyyatı limit yoxlayan server funksiyası ilə keçir (eyni anda son yeri iki nəfər ala bilməz).
- Repoda yalnız public Supabase URL və publishable açar var. `service_role` açarı istifadə olunmur.

Dizayn brifi: `Melodiya_design.md`.
