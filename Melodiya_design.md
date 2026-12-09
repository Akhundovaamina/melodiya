# MELODIYA — Yekun Dizayn və Layihə Brifi (design.md)

> **Agentlik:** Cmd+vibe · **Komanda:** Leyla, Əminə, Fatimə · **Sifariş № 2**
> Bu fayl sayt-qurucusu skill-inə verilir. Burada yazılanlar **təsdiqlənmiş qərarlardır**. `❓` işarəli yerlər hələ açıqdır (bölmə 16).
> Referans şəkillər `referanslar/` qovluğundadır.

---

## 0. Bir cümlədə

**Melodiya** — Bakıda musiqi məktəbi. Sayt ziyarətçiyə **ilk notu saytda çaldırır**, onu **"musiqi yaşa baxmır"** fikri ilə ruhlandırır və **pulsuz sınaq dərsinə** gətirir. Üslub: **müasir Dieter Rams** (təmiz, funksional, "az, amma yaxşı") + **neytral** qrafit-kağız tonları və köz narıncısı vurğusu + ölçülü **interaktivlik, animasiya, glassmorphism və noise**.

---

## 1. Tapşırıq

| | |
|---|---|
| Müştəri | Melodiya, musiqi məktəbi, Bakı |
| Müştərinin istəyi | *"Sayt ilk dərsə cəsarət versin."* |
| Qısa məlumat | Uşaqlar və böyüklər üçün dərslər. Saytda alətlər və sınaq dərsinə yazılma olmalıdır. |
| Qurulacaq | Public sayt + ayrıca parollu `/admin` (Supabase) + Vercel-də canlı link + GitHub |
| Qiymətləndirmə | İdeya 20 · Yaradıcılıq 25 · Dizayn 25 · Texniki 20 · Komanda/təqdimat 10 |
| Təhvil | Agentlik adı və rollar · canlı link · GitHub linki · Brend pasportu · AI-a yazılmış ən yaxşı 3 mesaj |

---

## 2. Brend pasportu

| Sahə | Qərar |
|---|---|
| Brend | **Melodiya** |
| Nə edir | Bir neçə alət üzrə fərdi, qrup və duet dərsləri; tələbə konsertləri |
| Kimin üçün | **7 yaşdan yuxarı hər kəs.** Yuxarı yaş həddi yoxdur. |
| Xarakter | **İsti · Cəsarətləndirici · Klassik** |
| Böyük ideya | **"İlk not səndən."** Sayt ilk addımın qorxusunu oyuna, konsert isə həvəsə çevirir. |
| Hero başlığı | **İlk not *səndən*** ("səndən" italic) |
| İkinci sloqan (əyri xətt üzərində) | **"Hər yaşın öz melodiyası var"** |
| Üçüncü mesaj (Duet bölməsi) | **"Musiqi yaşa baxmır"** |
| Ton | İsti, sakit, ruhlandırıcı. "Sən" deyə müraciət. Konservatoriya ciddiliyi yox. |
| Gizli sürpriz | **"İlk notunu çal"**: seçilən alət vinilin etiketinə və sınaq dərsi formasına düşür |
| Dillər | **AZ / EN / RU** (brauzer dilinə görə avtomatik seçilir, header-də əl ilə dəyişir) |

---

## 3. Auditoriya və qorxular

| Kim | Qorxusu | Saytın cavabı |
|---|---|---|
| **Valideyn** | Uşağım utanacaq; müəllim etibarlıdırmı; pul boşa getməsin | Müəllim profilləri, sınaq dərsində valideyn otaqda qala bilər, konsertdə uşaqların çıxışı |
| **Böyük** | "Yaşım çoxdur", "not bilmirəm", "utanacağam", "alətim yoxdur" | "Hər yaşın öz melodiyası var", 40–60 yaşlı tələbələrin konsert çıxışları, alət dərsdə verilir |
| **Uşaq** | Darıxdırıcı, sərt dərs | Hərəkətli notlar, səs, "ilk notunu çal" |
| **Milli alət həvəskarı** (tar, kamança) | Alət baha və nadirdir, mürəkkəb görünür | "Alət almağa tələsmə" + alətin anatomiyası |

**Əsas fikir:** ən böyük maneə bacarıq deyil, **ilk addımın qorxusudur**. Hər bölmə bu qorxunu bir az azaltmalıdır.

**Bakı konteksti:** kurs telefondan axtarılır (kurslar.az, xidmet.az, Instagram). Özəl kursların çoxunun öz saytı yoxdur. Qiymət açıq olmalıdır (bazar ~60–120 AZN/ay). WhatsApp və bir toxunuşla zəng vacibdir. Email tələb etmə.

**Cəsarət yolu (saytın məntiqi):** saytda ilk notunu çal → açıq konsertə gəl → müəllimlə tanış ol → pulsuz sınaq dərsi → başla.

---

## 4. Stilistika

### 4.1 Formula
**Rams strukturu** (grid, boş sahə, hairline xətlər, mono etiketlər, "№ 03" nömrələri)
\+ **MusicNest-in editorial zərifliyi** (böyük serif başlıq, bir söz italic, text on path, ✦ parıltılar)
\+ **ARCHIVE 001-in motion-u** (hover ilə açılan siyahı, text reveal)
\+ **"Qrafit və köz" palitrası** (neytral qrafit və kağız, köz narıncısı ailəsi, alət rəngləri)
\+ **ölçülü glass + noise**.

### 4.2 Ümumi qaydalar
- Referanslardan **stil** götürürük (tipoqrafiya, motion, interaction). **Rəngləri götürmürük.**
- Bölmələri nazik **hairline** xətlər ayırır. Kiçik **mono etiketlər** muzey kataloqu hissi verir: `FIG. 01`, `01 / 06`, `[ TAR ]`.
- Vurğu rəngi (narıncı) yalnız **əsas CTA, nömrələr və interaction anlarında** (hover, aktiv filtr, işıqlanan not) görünür.
- **Yumşaqlıq:** saf qara və saf ağ yoxdur; kölgələr qrafit tonlu, çox yumşaq və yayılmış; künclər 20–28px; animasiyalar yavaş (0.8–1.2 san, ease-out); çoxlu boş sahə.
- Hər bölmənin bir işi var. Effekt yalnız mənası olan yerdə.

---

## 5. Rəng sistemi (yekun: "Qrafit və köz")

Dieter Rams məntiqi: neytral qrafit və kağız tonları + **bir vurğu ailəsi** (köz narıncısı). Narıncı tək qalmır: onun 5 tonu və hər alətin öz rəngi var. Bütün rənglər CSS dəyişənləri (design tokens) kimi bir yerdə təyin olunur.

**Neytrallar**
| Token | HEX | Harada |
|---|---|---|
| `--graphite` | `#121212` | Dark bölmə fonu, CTA üstündə mətn |
| `--graphite-2` | `#1F1E1C` | Dark üzərində kartlar |
| `--paper` | `#EEECE8` | Açıq bölmə fonu, dark üzərində mətn |
| `--stone` | `#B8B5AE` | Hairline, kiçik detallar |
| `--slate` | `#5E5D59` | Köməkçi mətn, mono etiketlər (açıqda) |
| `--ash` | `#8A8A86` | Mono etiketlər (dark-da) |

**Köz ailəsi (vurğu)**
| Token | HEX | Harada |
|---|---|---|
| `--ember-900` | `#7A2A0C` | Tint fon üzərində mətn və etiketlər |
| `--ember-700` | `#C2410C` | Nömrələr, hover, aktiv hal (açıqda); italic söz (açıqda) |
| `--ember-500` | `#FF5A1F` | **Əsas CTA** |
| `--ember-300` | `#FF9A62` | Italic vurğu sözü (dark-da), işıltı |
| `--ember-100` | `#FBE3D6` | İsti tint bölmə fonu (yalnız Duet) |

**Alət rəngləri** (vinil etiketi, alət siyahısındakı nöqtələr, admin nöqtələri)
Piano `#EEECE8` (kənarı `#B8B5AE`) · Gitara `#E8A54B` · Tar `#FF5A1F` · Kamança `#A3322A` · Skripka `#9C6B4A` · Nağara `#5E5D59` · Vokal `#FF9A62`

**Bölmə fonları:**
- **Dark (`--graphite`):** Hero, İlk notunu çal, Açıq konsert günü, Müəllimlər, Forma, Footer
- **Açıq (`--paper`):** Alətlər, İlk dərs necə keçir, Qiymətlər, Rəylər, FAQ
- **İsti tint (`--ember-100`):** yalnız Duet / "Musiqi yaşa baxmır"

**Qaydalar:**
- **CTA:** `--ember-500` fon + `--graphite` mətn, bold.
- Başlıqdakı italic söz: dark-da `--ember-300`, açıqda `--ember-700`.
- Hero-da vinilin arxasında radial glow: `--ember-300 → --ember-500 → --ember-700 → şəffaf`. Qradiyent yalnız işıltı kimi, düymə fonu kimi yox.
- "İlk notunu çal"-da alət seçiləndə vinilin etiketi həmin alətin rənginə yumşaq keçidlə boyanır.
- Kiçik mətn `--ember-500` rəngində yazılmır.
- Hairline: açıqda `#D6D3CD`, dark-da `#2E2C29`.
- Saf `#000` və `#FFF` istifadə olunmur. Noise 3–5%.

**Admin:** açıq rejim, `--paper` fon, `--graphite` mətn, `--ember-500` düymələr, alət nöqtələri, effektsiz.

---

## 6. Tipoqrafiya (3 şrift, hər birinin bir işi var)

| Rol | Şrift | Harada |
|---|---|---|
| Display | **Bodoni Moda** (high-contrast Didone, italic ilə) | Başlıqlar, alət adları, müəllim adları, böyük rəqəmlər |
| Body | **Hanken Grotesk** | Mətn, qiymətlər, düymələr, forma |
| Data | **IBM Plex Mono** | Nömrələr, etiketlər (`FIG. 01`, `01 / 06`, `№ 03 — Tar`) |

- Başlıqda **bir söz italic**: "İlk not *səndən*".
- Bölmə başlığı üslubu: başlıq + arxasında **nəhəng, solğun təkrarı** + nazik `--ember-700` hairline (referans 06).
- **Dil yoxlaması:** hər üç şrifti "Əminə, ağ, ılıq, ğ, ş, ç, ö, ü" və "Привет, ёжик" ilə yoxla. Hamısında kiril dəstəyi var, amma Azərbaycan "ə" hərfinin italic variantda düzgün göründüyünə əmin ol.
- Minimum mətn ölçüsü **16–18px** (60+ yaş üçün).

---

## 7. Effektlər

| Effekt | Harada | Necə |
|---|---|---|
| **Glassmorphism** | Sticky header, sınaq dərsi forma kartı, konsert bileti, alət hover kartı | dark üzərində `rgba(238,236,232,.06)` + 1px `rgba(238,236,232,.12)` border; açıqda `rgba(238,236,232,.6)`, `backdrop-filter: blur(16px)`, yumşaq qrafit kölgə |
| **Noise / grain** | Bütün sayt | 3–5% şəffaflıq. Vinil və not kağızı hissi verir, hər şeyi bir üslubda birləşdirir |
| **Video** | Yalnız Konsert bölməsi | Tələbə ifasından yaxın plan, 6–10 san, `autoplay muted loop playsinline`, < 4 MB, poster şəkli, üstündə qrafit gradient overlay |
| **Səs** | "İlk notunu çal", hero notları, alət hover | Avtomatik **çalmır**. Hero-da **"🔊 Səsli təcrübəni aç"**, küncdə səsi söndürmə düyməsi |

**Mobil:** blur və hərəkət yüngülləşdirilir, notların sayı azalır, video poster şəkli ilə başlayır.
**Reduced motion:** `prefers-reduced-motion` aktivdirsə, animasiyalar sadə fade-ə keçir.

---

## 8. Saytın quruluşu

Bir səhifə, header-də bölmələrə keçid. Ayrıca səhifələr yalnız **`/admin`** və **404**.

| # | Bölmə | Fon |
|---|---|---|
| 1 | Hero | **Dark** |
| 2 | Alətlər | Light |
| 3 | İlk notunu çal (sürpriz) | **Dark** |
| 4 | İlk dərs necə keçir | Light |
| 5 | Açıq konsert günü | **Dark** |
| 6 | Hər yaşın öz melodiyası / Duet paketi | **İsti tint** |
| 7 | Müəllimlər | **Dark** |
| 8 | Qiymətlər | Light |
| 9 | Rəylər | Light |
| 10 | FAQ | Light |
| 11 | Sınaq dərsinə yazıl (forma) | **Dark** + glass kart |
| 12 | Footer | **Dark** |

**Header (sticky, glass):** loqo · Alətlər · Konsertlər · Müəllimlər · Qiymətlər · FAQ · AZ/EN/RU · 🔊 · CTA "Pulsuz sınaq dərsi".
**Mobil:** aşağıda sabit panel — *Sınaq dərsi · WhatsApp · Zəng*.

---

## 9. Bölmələr, animasiya və interaction-lar

### 9.1 Hero (şəkilsiz)
*Referans: 01 (MusicNest), 12 (LAUD disk)*
- **Başlıq:** böyük Bodoni Moda, **"İlk not *səndən*"**. Altında qısa mətn və bir aydın CTA: **"İlk dərsə yazıl"**. Yanında kənarı xətli ikinci düymə: "Konsertlərə bax".
- **Text on path:** fonda yumşaq dalğalı xətt; onun üzərində kiçik hərflərlə təkrarlanan **"hər yaşın öz melodiyası var · hər yaşın öz melodiyası var ·"** yavaş axır.
- **Vinil:** ekranın sağ kənarından **yarısı kəsilmiş** halda; yavaş fırlanır (1 dövrə ≈ 20 san). Mərkəzdəki etiket `--ember-500` (alət seçiləndə alətin rənginə keçir), üzərində Melodiya loqosu. Yivləri çox incə **səs dalğası** kimi çəkilib. Hover-də bir az sürətlənir.
- **Fonda notlar:** not xətləri (5 nazik `#2E2C29` xətt) yavaş axır, not işarələri onların üzərində sürüşür (10–15% görünən `--paper`).
  - Mouse yaxınlaşanda notlar yumşaq kənara çəkilir və **köz işıltısı (`--ember-300`) ilə işıqlanır**.
  - Nota klik → səs açıqdırsa qısa ton.
- **✦ parıltılar:** ətrafda 4–6 kiçik ulduz yavaş yanıb-sönür.
- Hərəkət sakitdir: fon diqqəti başlıqdan oğurlamamalıdır.
- **Mobil:** vinil başlığın arxasına keçir, kiçilir, 30% şəffaf olur.

### 9.2 Alətlər — hover ilə alət görünür
*Referans: 03 (ARCHIVE 001 siyahısı), 08 (Zildjian, alət qəhrəman kimi)*
- Alət adları böyük Bodoni Moda ilə **sətir-sətir**, aralarında hairline.
- Solda mono nömrə (`01`, `02`, `03`…), sağda qısa mono təsvir (`7+ yaş · fərdi / qrup`).
- **Hover:** aktiv ad tünd qəhvə olur və bir az sağa sürüşür, qalanları solğunlaşır. Kursorun yanında **alətin şəkli glass kartda** açılır və kursoru yumşaq izləyir; kartın ortasında narıncı **"BAX"** nöqtəsi. Səs açıqdırsa, alətin qısa səsi.
- **Klik:** sətir aşağı açılır (accordion). İçində: alətin şəkli, **anatomiyası** (incə xətlərlə hissə adları: məsələn tar üçün çanaq, qol, simlər, pərdələr, mizrab), kimin üçün, "Sınaq dərsinə yazıl" düyməsi.
- Bölmənin altında: **"Alət almağa tələsmə. Əvvəlcə bizimlə çal, sevdiyini hiss et, sonra qərar ver."**
- **Mobil:** hover yoxdur; sətrə toxunanda şəkil və məzmun sətrin altında açılır.
- **Alətlər (təsdiq):** Piano · Gitara · Tar · Kamança · Skripka · Nağara · Vokal. "İlk notunu çal"-da 4 alət: piano, gitara, tar, kamança.

### 9.3 İlk notunu çal (gizli sürpriz)
*Referans: 10–11 (Kiln: animasiya seçim alətidir)*
1. **Scroll ilə səhnə açılır (Kiln kimi, scroll-scrubbed):** bölmə qısa müddət ekrana "bərkiyir" (pinned, ~1 ekran hündürlüyü). Scroll etdikcə alət görünür, sim gərilir, not xətləri yaranır, mono etiket dəyişir (`01 Hazırlıq → 02 Sim gərilir → 03 Çal!`). Scroll-u bloklamır, istifadəçi istədiyi an keçib gedə bilər.
2. Ziyarətçi aləti seçir (piano, gitara, tar, kamança). Simli alətlərdə **simi mouse ilə çəkir və ya klikləyir**, pianoda düyməyə basır. Not yaranır, sim titrəyir, **"cəsarət" göstəricisi** dolur.
3. 3 notdan sonra: **"Bax, artıq çalırsan ♪"** və **"Bu səsi bəyəndim"** düyməsi.
4. Basanda:
   - Hero-dakı **vinilin etiketi** həmin alətə dəyişir: `№ 03 — Tar`.
   - Sınaq dərsi formasında **alət avtomatik seçilir** və səhifə formaya yumşaq sürüşür.
- **Desktop:** scroll səhnəni açır, çalmaq isə klik/çəkmə ilədir. **Mobil:** pinned scroll söndürülür, səhnə adi bölmə kimi görünür, çalmaq toxunma ilədir.
- Səs bağlıdırsa, səhnə vizual işləyir və kiçik "🔊 səsi aç" təklifi göstərilir.

### 9.4 İlk dərs necə keçir
- 3 addım (stepper timeline, mono nömrələrlə): **Gəlirsən → Aləti tutursan → İlk melodiyanı çalırsan.**
- Etiketlər: `Təcrübə lazım deyil` · `30 dəqiqə` · `Pulsuz` · `Valideyn otaqda qala bilər`.
- Scroll-da addımlar bir-bir görünür (split-line text reveal, referans 05).

### 9.5 Açıq konsert günü (dark bölmə)
*Referans: 02 (bilet UI), 06 (kart üslubu)*
- **Məqsəd:** ruhu doyurmaq və "hər yaşın öz melodiyası var" fikrini canlı göstərmək. Pulsuzdur.
- **İfaçılar:** əsasən müəllimin nəzarəti ilə seçilmiş ən yaxşı tələbələr (+ müəllimlər).
- **Video loop** (tələbə ifası) + üstündə glass kartda yaxınlaşan konsert: tarix, məkan, **geri sayım** ("12 gün qaldı"), **"Qalan yer: 12"**.
- **Proqram trek siyahısı kimi:** `Trek 01 · Leyla, 42 yaş · Tar · 8 aydır oxuyur`.
- **Qeydiyyat:** ad, telefon, neçə nəfər (1–4).
- **Nəticə: ştrix-kodlu konsert bileti** (glass kart): ad, tarix, məkan, yer sayı, bilet nömrəsi. Endirim kodu **yoxdur**, bu əsl giriş biletidir.
- **Yer dolanda:** düymə avtomatik **"Yer qalmadı, gözləmə siyahısına yazıl"** olur.
- Keçmiş konsertlərdən kiçik foto qalereyası.
- Konsert yoxdursa: *"Növbəti konsert tezliklə elan olunacaq."*

### 9.6 Hər yaşın öz melodiyası — Duet paketi
- Başlıq: **"Musiqi yaşa baxmır"**.
- Cütlük kartları: Ana + bala · Nənə + nəvə · Ata + oğul · İki dost.
- **Duet paketi: ikiniz birlikdə, 30% endirim.** Faiz admindən dəyişir.

### 9.7 Müəllimlər — not xətləri üzərində loop
*Referans: 06 (başlıq + solğun təkrar + hairline)*
- Ekranın enində 5 nazik paralel xətt (nota cədvəli, yumşaq dalğalı).
- Müəllim kartları xətlərin üzərində **fərqli hündürlükdə**, notlar kimi durur və yavaş sola sürüşür (infinite marquee).
- **Hover:** kart dayanır və böyüyür; ad Bodoni Moda ilə, alət mono etiketlə.
- **Klik:** qısa bio + **"Müəllimə yaz"** (kiçik forma → admindəki Mesajlar).
- Mobil: kartlar barmaqla sürüşdürülür.

### 9.8 Qiymətlər
*Referans: 02 (barkodlu bilet kimi qiymət kartları)*
- 3 kart, bilet üslubunda: **Fərdi 120 AZN/ay · Qrup 70 AZN/ay · Duet (−30%)**. Həftədə 2 dərs. İlk sınaq dərsi **pulsuzdur**.
- **Qiymət kalkulyatoru** (Mütləq): ziyarətçi alət, həftədə dərs sayı (1/2/3) və formatı (Fərdi/Qrup/Duet) seçir, aylıq qiyməti dərhal görür. Duet seçiləndə "ikinizə cəmi X AZN, qənaət Y AZN" yazılır. Qiymətlər və faiz admindən gəlir, admində dəyişəndə kalkulyator da yenilənir. Altında düymə: "Bu paketlə sınaq dərsinə yazıl" → seçimlər formaya düşür.

### 9.9 Rəylər
- Valideynlərdən və böyük yaşlı tələbələrdən. Sitat Bodoni italic, ad və yaş mono etiketlə.
- Saytda yalnız admin təsdiqləyən rəylər görünür.

### 9.10 FAQ (qorxu sualları, accordion)
- Yaşım çoxdur, gec deyil? · Not bilmirəm · Alətim yoxdur · Utanıram · Uşağım neçə yaşdan qəbul olunur? (7+) · Sınaq dərsində valideyn otaqda qala bilərmi? · Dərs nə qədər çəkir? · Konsertdə çıxış etmək məcburidir?

### 9.11 Sınaq dərsinə yazıl (forma, glass kart)
- **"Kimin üçün?"** → *Özüm üçün* / *Uşağım üçün*
  - Uşağım üçün: uşağın adı və yaşı + valideynin adı və telefonu
  - Özüm üçün: ad, telefon, yaş qrupu
- **Alət** ("İlk notunu çal"-dan avtomatik gəlir) · **Yaş qrupu:** 7–12 · 13–17 · 18–59 · 60+ · **Uyğun vaxt**
- Şəxsi məlumatların işlənməsinə razılıq qutusu.
- Email **soruşulmur**.
- **Uğur ekranı:** **"Qeydiyyat tamamdır. Notlar artıq səni gözləyir ♪"**
- Xəta halları yumşaq izahla.

### 9.12 Footer (dark)
- Ünvan, xəritə, iş saatları, WhatsApp, telefon, Instagram, dil seçimi. Böyük Bodoni "Melodiya" yazısı.

### 9.13 404 — oyunlu
*Referans: 09 (Zildjian 404)*
- "404"-ün ortasındakı **"0"** — alət: tarın çanağı və ya gitaranın səs dəliyi. Yavaş fırlanır, hover-də titrəyir.
- Mətn: **"Bu not tapılmadı."** · Düymə: **"Ana səhifəyə qayıt"**.

---

## 10. Admin panel (`/admin`)

**Təhlükəsizlik qaydaları:**
- Admin hissəsi public saytda **heç bir yerdə** görünmür və linki yoxdur. Yalnız `/admin`.
- Giriş: **email + şifrə** (Supabase Auth). Çıxış düyməsi.
- Ziyarətçi məlumat **göndərə** bilər, **oxuya** bilməz (Supabase RLS).
- API açarları və sirlər public koda düşmür.

**Dizayn:** light rejim, eyni palitra, glass, noise və video yoxdur. Admin iş alətidir.

**Olmazsa olmaz:**
- **Dashboard (3 kart):** bugünkü yeni müraciətlər · konsertdə dolan yerlər (28/40) · oxunmamış mesajlar.
- **Müraciətlər:** status *Yeni → Zəng edildi → Dərs təyin olundu → Qeydiyyatdan keçdi*; alət və yaş qrupuna görə filtr; alətin rəngli nöqtəsi.
- **Konsertlər:** əlavə et / redaktə et / sil; tarix, məkan, ifaçılar (trek siyahısı), **yer limiti**; saytda göstər/gizlət; qonaq siyahısı və gözləmə siyahısı.
- **Məzmun:** alətlər, müəllimlər, qiymətlər, **Duet endirim faizi**, rəylər (təsdiq/rədd).
- **Mesajlar:** "Müəllimə yaz"-dan gələnlər.

**Əlavələr:** müraciətləri CSV kimi yükləmək · "Bu ay N nəfər ilk addımı atdı" sayğacı.

**Admin dili:** AZ. Admindən əlavə olunan məzmun bir dildə saxlanılır.

### Məlumat modeli (təklif)
`instruments` · `teachers` · `trial_requests` · `concerts` · `concert_registrations` · `teacher_messages` · `reviews` · `settings` (qiymətlər, duet faizi)

---

## 11. Dil, əlçatanlıq, performans
- **AZ / EN / RU:** UI mətnləri 3 dildə hazır fayllarda; brauzer dilinə görə avtomatik seçim; tanınmasa **AZ**.
- Mətn min 16–18px, böyük düymələr, klaviatura ilə naviqasiya, şəkillərdə `alt`.
- `prefers-reduced-motion` dəstəyi.
- Mobile first: yoxlama hər mərhələdə telefonda.
- Video < 4 MB, şəkillər sıxılmış.

---

## 12. Mock data
- **Alətlər:** 6–7 (bax 9.2).
- **Müəllimlər:** 5 nəfər (ad, alət, təcrübə, qısa bio; AI ilə real görünüşlü foto, stok üslubundan qaç).
- **Konsertlər:** 1 yaxınlaşan (limit 40, 28 qeydiyyat) + 2 keçmiş.
- **Qiymətlər:** Fərdi 120 AZN/ay · Qrup 70 AZN/ay · Duet −30% (həftədə 2 dərs əsasında).
- **Rəylər:** 4 (2 valideyn, 2 böyük tələbə: 42 və 63 yaş).
- **Admin:** 1 test hesabı.

---

## 13. Prioritet

**Mütləq:** hero (başlıq, text on path, vinil, notlar) · alətlər siyahısı (hover) · İlk notunu çal · İlk dərs necə keçir · konsert (qeydiyyat, limit, bilet) · Duet 30% · müəllimlər · qiymətlər + kalkulyator · FAQ · forma · AZ/EN/RU · səs düyməsi · admin panel.

**Vaxt qalsa:** müəllimlər üçün not xətti loop-u (əvəzində sadə kartlar) · alət anatomiyası (bütün alətlər üçün) · 404 animasiyası · konsert videosu (əvəzində poster) · CSV export.

**Ləğv olunub:** uşaq oyunu, sertifikat, endirim bileti, auditoriyaya görə dəyişən sayt, scroll-u bloklayan animasiya.

---

## 14. Təqdimat ssenarisi (3 dəqiqə)
1. **30 san:** Müştəri ilk dərsdən qorxanlara cəsarət istəyirdi. Bizim cavabımız: "İlk not səndən" və "Hər yaşın öz melodiyası var".
2. **2 dəq, canlı:** səsi aç → "İlk notunu çal"-da tarı seç, simi çək → vinilin etiketi "Tar" olur → forma (alət avtomatik) → göndər → `/admin`-də müraciət görünür → admində konsert limitini dəyiş → saytda "Yer qalmadı" → Duet faizini dəyiş → saytda və kalkulyatorda yenilənir.
3. **30 san:** ən çətin an və onu necə aşdıq.

---

## 15. Referanslar

| # | Fayl | Layihə | Nə götürürük | Link |
|---|---|---|---|---|
| 01 | `referanslar/01_musicnest_hero.jpg` | School of Music (MusicNest) | Hero vibe, italic söz, text on path, ✦ | behance.net/gallery/232008395 |
| 02 | `referanslar/02_musicnest_mobil_qiymet_bilet.jpg` | MusicNest | Barkodlu bilet kartları, accordion | eyni |
| 03 | `referanslar/03_archive001_alet_siyahisi_hover.jpg` | ARCHIVE 001 | Hover ilə açılan alət siyahısı | behance.net/gallery/258970425 |
| 04 | `referanslar/04_archive001_hero.jpg` | ARCHIVE 001 | Didone tipoqrafiya, mono etiketlər | eyni |
| 05 | `referanslar/05_archive001_text_reveal.jpg` | ARCHIVE 001 | Scroll ilə mətn görünməsi | eyni |
| 06 | `referanslar/06_rus_landing_basliq_hairline.jpg` | Landing Page for Music School | Başlıq + solğun təkrar + hairline, kartlar | behance.net/gallery/155505287 |
| 07 | `referanslar/07_zildjian_umumi.jpg` | Zildjian konsepti | Light/dark ritmi, alət qəhrəman kimi | behance.net/gallery/208574817 |
| 08 | `referanslar/08_zildjian_slider.jpg` | Zildjian | Alət kartları, slider + progress | eyni |
| 09 | `referanslar/09_zildjian_404.jpg` | Zildjian | 404-də "0" alət kimi | eyni |
| 10 | `referanslar/10_kiln_hero.jpg` | Kiln | Animasiya = seçim alətidir | behance.net/gallery/258010061 |
| 11 | `referanslar/11_kiln_scroll_secim.jpg` | Kiln | Seçim formaya keçir | eyni |
| 12 | `referanslar/12_laud_disk.jpg` | LAUD. | Səhnə arxasında parlayan disk (vinil ideyası) | behance.net/gallery/258295621 |
| 13 | `referanslar/13_laud_grain.jpg` | LAUD. | Grain teksturası | eyni |

**Əlavə (yalnız detal):** History of Muse Group (kartlar simlər arasında, behance.net/gallery/257168491) · Carpetman (`[ mötərizəli ]` etiketlər, behance.net/gallery/244960289) · ÉCART (glass-ın "real" variantı, behance.net/gallery/258102275) · DJ press kit (noise, behance.net/gallery/258168065) · SONDER (anatomiya xətləri) · Chrome Music Lab (heç nə bilmədən çalmaq).

---

## 16. Açıq suallar `❓`

Faylı yığarkən bunları tapdım:

1. ~~Alətlər~~ — təsdiqləndi.
2. ~~Mock qiymətlər~~ — təsdiqləndi (Fərdi 120, Qrup 70, Duet −30%).
3. ~~Kalkulyator~~ — təsdiqləndi, Mütləq siyahısındadır.
4. **Şrift:** PDF-də "sıx (condensed) serif" yazılıb, amma Bodoni Moda condensed deyil. Bodoni Moda ilə davam edək, yoxsa daha dar serif axtaraq?
5. **Hero CTA mətni:** "İlk dərsə yazıl" (PDF) və header-də "Pulsuz sınaq dərsi". İkisi də qalsın, yoxsa hər yerdə eyni mətn olsun? *(Tövsiyə: hər yerdə eyni — "Pulsuz sınaq dərsi".)*
6. **Alət anatomiyası:** yalnız tar üçün, yoxsa bütün alətlər üçün?
7. **Konsert videosu:** kim hazırlayır? AI (Veo, Kling, Runway), yoxsa telefonla çəkiliş? Yoxdursa, poster şəkli ilə başlayırıq.
8. **Sınaq dərsində valideynin otaqda qalması** müştəri üçün doğrudurmu? (Saytda vəd kimi yazılır.)
9. **Loqo:** Bodoni "Melodiya" yazısı kifayətdir, yoxsa ayrıca işarə (məsələn vinil "o") lazımdır?
