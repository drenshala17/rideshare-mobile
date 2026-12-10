# RideShare — Java 12 · Validimi dhe siguria mobile

## Çfarë ndërtova

Në Java 12 përmirësova sigurinë e pranimit të kërkesave për udhëtim në projektin RideShare Mobile.

Pranimi realizohet përmes endpoint-it `PATCH /api/kerkesa/[id]` dhe funksionit `pranoKerkese` në `aplikacioni/src/lib/kerkesat.ts`.

Serveri kontrollon sesionin dhe rolin e përdoruesit. Vetëm shoferi që është pronar i udhëtimit mund ta pranojë kërkesën. Nuk mbështetet te të dhënat që dërgon klienti, si roli, pronari apo numri i vendeve.

Përditësimi i kërkesës dhe zbritja e vendeve mbrohen brenda një transaksioni. Para pranimit kontrollohet që kërkesa të jetë në pritje dhe udhëtimi të ketë vende të lira. Përditësimi i vendeve kontrollon përsëri kushtin `vende > 0`.

Nëse i njëjti ID dërgohet përsëri, vendi nuk zbritet për herë të dytë dhe nuk krijohet njoftim i dyfishtë.

Vetëm fshehja e butonit në frontend nuk mjafton, sepse përdoruesi mund ta thërrasë endpoint-in drejtpërdrejt. Prandaj autorizimi kontrollohet në server.

## Përgatitja

Për testimet automatike u përdorën të dhëna të simuluara në memorie. Nuk u përdor databaza reale Neon dhe nuk u ndryshuan udhëtime apo kërkesa reale.

Nuk u gjet databazë e veçantë testuese në projekt. Vlera e `POSTGRES_URL` në `.env.local` nuk u shfaq dhe nuk u përdor.

## Provat që bëra

Testimet u kryen me endpoint-in dhe funksionin real, duke zëvendësuar databazën me mock në memorie.

1. **Rasti 1 – Pranimi i vlefshëm: PASS**

   Kërkesa u pranua me përgjigje HTTP `200`. Statusi ndryshoi nga `Në pritje` në `E pranuar`, ndërsa vendet ndryshuan nga 2 në 1. Gjendja u verifikua në mock.

2. **Rasti 2 – Përsëritja e të njëjtit ID: PASS**

   Përsëritja e kërkesës ktheu HTTP `200`. Numri i vendeve mbeti 1 dhe numri i njoftimeve mbeti 1. Nuk pati zbritje të dytë të vendit.

3. **Rasti 3 – Kërkesa pa sesion: PASS**

   Endpoint-i ktheu HTTP `401`. Transaksioni nuk u thirr dhe gjendja nuk ndryshoi.

4. **Rasti 4 – ID të pavlefshme: PASS**

   ID-të `0`, `-1`, tekst, numër dhjetor dhe numër mbi kufirin e sigurt kthyen HTTP `400`. Transaksioni nuk u thirr dhe gjendja nuk ndryshoi.

5. **Rasti 5 – Udhëtari provon të pranojë kërkesën: PASS**

   Endpoint-i ktheu HTTP `403`. Udhëtari nuk mundi ta pranonte kërkesën dhe gjendja nuk ndryshoi.

6. **Rasti 6 – Shoferi nuk është pronar i udhëtimit: PASS**

   Endpoint-i ktheu HTTP `404`. Kërkesa nuk u pranua dhe gjendja nuk ndryshoi.

7. **Rasti 7 – Dy kërkesa paralele dhe një vend i lirë: PASS (simulim)**

   U simulua rasti me dy kërkesa paralele për një udhëtim me vetëm një vend të lirë. Njëra kërkesë ktheu HTTP `200`, ndërsa tjetra HTTP `409`. Vetëm një kërkesë u pranua, tjetra mbeti `Në pritje`, vendet përfunduan në 0 dhe nuk pati njoftim të dyfishtë.

   Ky test u krye me mutex në memorie dhe nuk përfaqëson testim real të konkurrencës në PostgreSQL.

8. **Rasti 8 – Njoftimet e Java 11: PASS (mock/kontroll i SQL-së)**

   U kontrollua që logjika SQL për krijimin e njoftimeve dhe `ON CONFLICT` të ishte ende e pranishme. Në gjendjen e simuluar u krijua vetëm një njoftim për pranimin.

## Ku gjendet puna

Ndryshimet kryesore janë në:

- `aplikacioni/src/lib/kerkesat.ts` – funksioni `pranoKerkese` dhe logjika e sigurt e pranimit.
- `aplikacioni/src/app/api/kerkesa/[id]/route.ts` – endpoint-i PATCH dhe validimi i ID-së.
- `aplikacioni/src/lib/auth.ts` – logjika e sesionit dhe autentikimit.
- `aplikacioni/schema-java10.sql` – struktura e databazës për kërkesat.
- `aplikacioni/schema-java11.sql` – struktura e databazës për njoftimet.
- `java-12.md` – raporti i Java 12.

Projekti është i publikuar në Vercel:

https://rideshare-mobile-tojj.vercel.app/

Kodi burimor gjendet në GitHub:

https://github.com/drenshala17/rideshare-mobile

## Prova me kolegun

**NOT TESTED.**

Nuk u krye testim praktik me koleg dhe me dy llogari të ndryshme. Kjo provë mbetet për t'u realizuar.

## Kufizimi dhe përmirësimi

Testimet automatike kaluan me mock në memorie, por nuk u kryen kundër një databaze reale PostgreSQL ose Neon.

Nuk u verifikua në praktikë sjellja e bllokimeve të transaksioneve në PostgreSQL gjatë dy kërkesave paralele. Për këtë nevojitet një databazë e veçantë testuese.

Prova me kolegun gjithashtu nuk u realizua.

Kontrollet teknike të kryera më herët:

- `npm run lint` – kaloi me sukses.
- `npm run build` – kaloi me sukses.
- `git diff --check` – kaloi me sukses.

## Ndihma nga AI

Gjatë realizimit të Java 12 përdora GitHub Copilot dhe ChatGPT për analizimin e kodit, përmirësimin e sigurisë së pranimit dhe krijimin e testeve automatike.

Rezultatet u kontrolluan përmes kodit, përgjigjeve HTTP dhe gjendjes së simuluar në memorie. Testet që nuk u kryen në databazë reale ose me koleg u shënuan si kufizime.

## Pas dorëzimit të parë

Ky seksion do të plotësohet pas dorëzimit të parë dhe kontrollit të detyrës.
