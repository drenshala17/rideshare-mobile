# RideShare — Java 11

## Njoftimet personale

Kur shoferi pranon kërkesën, statusi i kërkesës, zvogëlimi i vendeve dhe
njoftimi për udhëtarin ruhen në të njëjtën transaksion në Neon PostgreSQL.
Një kufizim unik parandalon njoftimet e dyfishta. Udhëtari i sheh njoftimet
dhe numrin e të palexuarave në panel; lista rifreskohet çdo 5 sekonda dhe
vazhdon sinkronizimin pas rilidhjes me internet.

Çdo njoftim hapet përmes ID-së së vet. Serveri verifikon marrësin dhe
kërkesën përkatëse para se të shënojë `read_at`, prandaj përdoruesit nuk mund
të lexojnë ose ndryshojnë njoftimet e njëri-tjetrit.

## Përgatitja e databazës

Ekzekuto `aplikacioni/schema-java11.sql` në Neon, pasi të jenë ekzekutuar
skemat e Javës 5 dhe Javës 10. Skema e re krijon tabelën `njoftimet` dhe
indeksin për leximin e njoftimeve sipas marrësit.

## Testimi me dy llogari

1. Hyr me dy llogari të ndryshme GitHub dhe shëno ID-të e tyre nga paneli.
   Llogaria e shoferit duhet të ketë rolin `shofer` dhe udhëtimi i provës duhet
   t'i përkasë asaj. Nëse duhet, përshtati të dhënat e laboratorit në Neon:

   ```sql
   UPDATE profilet SET roli = 'shofer' WHERE github_id = '<ID_SHOFERIT>';
   UPDATE profilet SET roli = 'udhetar' WHERE github_id = '<ID_UDHETARIT>';
   UPDATE udhetimet SET shofer_id = '<ID_SHOFERIT>' WHERE id = '<ID_UDHETIMIT>';
   ```

2. Si udhëtar, dërgo kërkesë për udhëtimin e provës. Si shofer, hape panelin
   dhe pranoje kërkesën.
3. Pa rifreskuar panelin e udhëtarit, prit polling-un (deri në 5 sekonda).
   Duhet të shfaqet njoftimi/toast-i, numri i palexuar duhet të rritet dhe
   vendet e lira të ulen vetëm një herë.
4. Kliko njoftimin. Duhet të hapet detaji që tregon ID-në dhe udhëtimin e
   kërkesës, ndërsa `read_at` ruhet. Kthehu te paneli: numri i palexuar duhet
   të jetë zvogëluar.
5. Rifresko faqen dhe verifiko që njoftimi mbetet në histori. Përsërit pranimin
   ose rilidhu pas shkëputjes së internetit: nuk duhet të krijohet rresht i
   dytë për të njëjtën përgjigje dhe toast-i nuk duhet të përsëritet gjatë
   sesionit.

Për verifikim në Neon:

```sql
SELECT id, kerkesa_id, marresi_id, lloji_pergjigjes, created_at, read_at
FROM njoftimet
ORDER BY created_at DESC;
```
