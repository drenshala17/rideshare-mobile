# RideShare Mobile — Java 11

## Njoftimet personale

Gjatë Javës 11 kemi implementuar sistemin e njoftimeve personale në aplikacionin RideShare Mobile.

Qëllimi i këtij funksionaliteti ka qenë që udhëtari të njoftohet automatikisht kur shoferi e pranon kërkesën e tij për udhëtim.

## 1. Implementimi i njoftimeve personale

Kemi implementuar funksionalitetin që krijon automatikisht një njoftim për udhëtarin kur shoferi e pranon kërkesën për udhëtim.

Gjatë pranimit të kërkesës, sistemi ka kryer në të njëjtën transaksion në Neon PostgreSQL:

- Përditësimin e statusit të kërkesës.
- Zvogëlimin e numrit të vendeve të lira në udhëtim.
- Krijimin e njoftimit për udhëtarin përkatës.

Në këtë mënyrë, të gjitha ndryshimet janë ruajtur në mënyrë të koordinuar në databazë.

## 2. Parandalimi i njoftimeve të dyfishta

Kemi implementuar kufizimin unik në tabelën `njoftimet`, mbi kombinimin e kolonave:

- `kerkesa_id`
- `marresi_id`
- `lloji_pergjigjes`

Ky kufizim ka parandaluar krijimin e njoftimeve të dyfishta për të njëjtën përgjigje të kërkesës.

## 3. Shfaqja dhe rifreskimi i njoftimeve

Në panelin e përdoruesit kemi implementuar:

- Listën e njoftimeve personale.
- Numërimin e njoftimeve të palexuara.
- Rifreskimin automatik të njoftimeve çdo 5 sekonda.
- Sinkronizimin e njoftimeve pas rilidhjes me internet.
- Shfaqjen e njoftimit kur shoferi e pranon kërkesën.

Gjithashtu, kemi implementuar ruajtjen e gjendjes së njoftimeve në mënyrë që përdoruesi të mund t'i kontrollojë edhe pas rifreskimit të faqes.

## 4. Hapja dhe leximi i njoftimeve

Kemi implementuar hapjen e secilit njoftim përmes ID-së së tij.

Serveri ka verifikuar nëse përdoruesi është marrësi i njoftimit dhe nëse njoftimi lidhet me kërkesën përkatëse.

Pas hapjes së njoftimit, kolona `read_at` është përditësuar në databazë.

Këto kontrolle kanë siguruar që përdoruesit të mos kenë qasje në njoftimet e përdoruesve të tjerë.

## 5. Përgatitja e databazës në Neon PostgreSQL

Për realizimin e këtij funksionaliteti kemi krijuar skedarin:

`aplikacioni/schema-java11.sql`

Kemi ekzekutuar skemën në Neon PostgreSQL, pas skemave të Javës 5 dhe Javës 10.

Skema ka krijuar tabelën `njoftimet` dhe indeksin për leximin e njoftimeve sipas marrësit.

Tabela `njoftimet` përmban këto kolona:

| Kolona             | Përshkrimi                     |
| ------------------ | ------------------------------ |
| `id`               | Identifikuesi unik i njoftimit |
| `kerkesa_id`       | Identifikuesi i kërkesës       |
| `marresi_id`       | Identifikuesi i marrësit       |
| `lloji_pergjigjes` | Lloji i përgjigjes së shoferit |
| `created_at`       | Data dhe koha e krijimit       |
| `read_at`          | Data dhe koha e leximit        |

## 6. Verifikimi në databazë

Për kontrollimin e të dhënave të tabelës `njoftimet` në Neon PostgreSQL kemi përgatitur dhe përdorur këtë query:

```sql
SELECT
    id,
    kerkesa_id,
    marresi_id,
    lloji_pergjigjes,
    created_at,
    read_at
FROM njoftimet
ORDER BY created_at DESC;
```

Përmes këtij query kemi pasur mundësi të kontrollojmë njoftimet e ruajtura, marrësit dhe gjendjen e leximit të tyre.

## 7. Testimi

Gjatë zhvillimit kemi kontrolluar implementimin teknik dhe kemi marrë konfirmimin se build dhe lint kanë përfunduar me sukses.

Testimi i plotë funksional me dy llogari të ndryshme GitHub nuk është përfunduar ende dhe është lënë për t'u realizuar.

Testimi praktik i planifikuar përfshin:

1. Hyrjen me dy llogari të ndryshme GitHub, njëra me rolin `shofer` dhe tjetra me rolin `udhetar`.
2. Dërgimin e kërkesës nga udhëtari dhe pranimin e saj nga shoferi.
3. Kontrollimin e shfaqjes automatike të njoftimit pa rifreskuar faqen, brenda 5 sekondave.
4. Kontrollimin e numrit të njoftimeve të palexuara dhe zvogëlimin e vendeve të lira vetëm një herë.
5. Hapjen e njoftimit dhe kontrollimin e kolonës `read_at`.
6. Rifreskimin e faqes dhe kontrollimin nëse njoftimi mbetet në histori.
7. Kontrollimin e parandalimit të njoftimeve të dyfishta dhe sinkronizimit pas rilidhjes me internet.

## 8. Përfundimi

Gjatë Javës 11 kemi përfunduar implementimin teknik të sistemit të njoftimeve personale në RideShare Mobile.

Kemi realizuar integrimin me Neon PostgreSQL, krijimin automatik të njoftimeve pas pranimit të kërkesave, rifreskimin automatik çdo 5 sekonda, numërimin e njoftimeve të palexuara dhe kontrollin e sigurisë gjatë hapjes së tyre.

Me këtë implementim, aplikacioni ka fituar një funksionalitet të ri që përmirëson komunikimin ndërmjet shoferit dhe udhëtarit.

Testimi i plotë praktik me dy llogari ka mbetur për t'u përfunduar.
