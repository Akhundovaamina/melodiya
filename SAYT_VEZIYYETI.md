# Sayt vəziyyəti
Sayt adı: Melodiya
Tip: kurs/təhsil — musiqi məktəbi (Bakı)
Cari mərhələ: 6 (Frontend, mock data) — istifadəçi təsdiqini gözləyir
Son addım: Frontend qurulub, yoxlanılıb, baxış linki verilib
Növbəti addım: İstifadəçi frontend-i təsdiqləyəndən sonra Mərhələ 7 (admin + Supabase)

## Cavablar
- Məqsəd / auditoriya: ilk addımın qorxusunu azaltmaq → pulsuz sınaq dərsi; 7+ yaş, yuxarı hədd yoxdur (bax Melodiya_design.md)
- Funksiyalar: alətlər, İlk notunu çal, konsert qeydiyyatı + bilet + gözləmə siyahısı, Duet, müəllimlər + "Müəllimə yaz", qiymət kalkulyatoru, rəylər, FAQ, sınaq dərsi forması
- Səhifələr: bir səhifə (12 bölmə) + 404; admin yalnız /admin (hələ qurulmayıb)
- Dizayn: Melodiya_design.md (yenilənmiş, 'Qrafit və köz' palitrası) bölmə 4–7; rəng token-ləri və bölmə temaları (theme-dark / theme-light / theme-tint) app/globals.css-də. Şriftlər: Bodoni Moda / Hanken Grotesk / IBM Plex Mono; kiril üçün ehtiyat şriftlər Playfair Display (başlıq) və Manrope (mətn)
- Qərarlar (bölmə 16): Bodoni Moda qalır · CTA: hero "İlk dərsə yazıl", header "Pulsuz sınaq dərsi" · Loqo: vinil "o" · Anatomiya: bütün 7 alət · Video: hazır olan əlavə olunacaq, hələlik səhnə işığı posteri · Valideyn otaqda qala bilər: bəli
- Şəkillər: real alət şəkilləri (piano, skripka, tar, nağara, kamança — fonu təmizlənib, public/instruments); gitara və vokal üçün xətli SVG; 5 müəllim fotosu (public/teachers) — müəllim alətləri: piano, kamança, skripka, vokal, nağara
- Biletlər: konsert bileti və qiymət kartları glass effektlə (istifadəçi istəyi)
- Texnologiya: Next.js 15 + TypeScript + Tailwind CSS v4
- Admin giriş üsulu: email + parol (Supabase Auth) — admin email-i hələ soruşulmayıb
- Ziyarətçi qeydiyyatı: xeyr

## Qapılar
frontend_tesdiq: xeyr
admin_tesdiq: xeyr

## Texniki
Supabase layihəsi: —
Baxış linki (artifact, statik): https://claude.ai/artifact/1cUbbn92GZLsTC1JnkD26U
Production link: —
