// OTOMATİK ÜRETİLİR: scripts/gen-guide-index.ts (pnpm dev / pnpm build çalıştırır). Elle düzenlemeyin.
import type { GuideMeta } from './guideIndex'

export const GUIDE_INDEX: GuideMeta[] = [
  {
    "slug": "tahmin-stratejileri",
    "title": "Tahmin Etme Stratejileri: Yuvarlama, Uyumlu Sayılar ve Referans Noktası",
    "seoTitle": "Tahmin Etme Stratejileri: İşlem Sonucunu Tahmin",
    "description": "Tahmin etme stratejileri nelerdir? Yuvarlama, uyumlu sayılar, en büyük basamağa göre tahmin ve referans noktası. 3–5. sınıf örnekleri ve interaktif tahmin etkinlikleri.",
    "grades": [
      1,
      2,
      3,
      4,
      5
    ],
    "outcomes": [
      "MAT.1.1.7",
      "MAT.2.1.6",
      "MAT.3.1.8",
      "MAT.3.2.1",
      "MAT.4.2.1",
      "MAT.4.2.3",
      "MAT.5.1.2"
    ],
    "summary": "Tahmin, işlemi tam yapmadan sonucun yaklaşık ne olacağını kestirmektir. En sık kullanılan stratejiler yuvarlama, uyumlu sayılar, en büyük basamağa göre tahmin ve bilinen bir referans miktarla karşılaştırmadır. İyi bir tahmin hem işlemi kont",
    "tools": [
      "numberline",
      "noktakartlari"
    ],
    "games": [
      "tahmin",
      "kasa",
      "sayi-konusmalari"
    ],
    "interactions": [
      "hangisi-mantikli",
      "hizli-noktalar"
    ]
  },
  {
    "slug": "ritmik-sayma",
    "title": "Ritmik Sayma Nedir? 2’şer, 3’er, 5’er ve 10’ar Sayma",
    "seoTitle": "Ritmik Sayma Nedir? 2’şer, 5’er, 10’ar İleri ve Geri Sayma",
    "description": "Ritmik sayma nedir? 2’şer, 3’er, 5’er, 10’ar ileri ve geri sayma örnekleri, yüzlük tablo ve sayı doğrusuyla anlatım. 1–4. sınıf ritmik sayma etkinlikleri.",
    "grades": [
      1,
      2,
      3,
      4
    ],
    "outcomes": [
      "MAT.1.1.5",
      "MAT.2.1.4",
      "MAT.3.1.4",
      "MAT.4.1.4"
    ],
    "summary": "Ritmik sayma, sayıları birer birer değil eşit adımlarla saymaktır: 2’şer sayarken 2, 4, 6, 8; 5’er sayarken 5, 10, 15, 20 deriz. İleri ritmik saymada sayılar düzenli artar, geri ritmik saymada düzenli azalır. Ritmik sayma çarpım tablosunun ",
    "tools": [
      "yuzluk",
      "numberline",
      "rekenrek"
    ],
    "games": [
      "kurbaga",
      "sayi-treni",
      "matematik-bahcem"
    ],
    "interactions": [
      "yuzluk-gizem",
      "oruntu-tasarimcisi"
    ]
  },
  {
    "slug": "geometrik-cisimler-ve-sekiller",
    "title": "Geometrik Cisimler ve Şekiller Nelerdir? Küp, Prizma, Silindir, Koni, Küre",
    "seoTitle": "Geometrik Cisimler ve Şekiller: Küp, Silindir, Koni, Küre",
    "description": "Geometrik cisimler ve şekiller nelerdir? Küp, prizma, silindir, koni, küre; kare, dikdörtgen, üçgen, daire. Yüz, kenar ve köşe sayıları. 1–3. sınıf.",
    "grades": [
      1,
      2,
      3
    ],
    "outcomes": [
      "MAT.1.3.3",
      "MAT.1.3.4",
      "MAT.1.3.5",
      "MAT.2.3.1",
      "MAT.2.3.3",
      "MAT.3.3.1"
    ],
    "summary": "Geometrik cisimler üç boyutludur, yer kaplar ve elimize alabiliriz: küp, dikdörtgenler prizması, üçgen prizma, silindir, koni ve küre. Geometrik şekiller ise düzdür, iki boyutludur: kare, dikdörtgen, üçgen ve daire. Bir cismin yüzeyini kâğı",
    "tools": [
      "geoboard",
      "nets",
      "oruntubloklari",
      "tangram"
    ],
    "games": [
      "mozaik-ustasi",
      "balon"
    ],
    "interactions": [
      "sekil-insa-et",
      "tangram-studyosu",
      "katla-ac"
    ]
  },
  {
    "slug": "oruntu-nedir",
    "title": "Örüntü Nedir? Sayı ve Şekil Örüntüleri, Örüntü Kuralı",
    "seoTitle": "Örüntü Nedir? Sayı ve Şekil Örüntüleri, Örüntü Kuralı",
    "description": "Örüntü nedir, kuralı nasıl bulunur? Artan ve azalan sayı örüntüleri, şekil örüntüleri, tekrar eden kısım ve eksik terim bulma örnekleri. 1–4. sınıf.",
    "grades": [
      1,
      2,
      3,
      4
    ],
    "outcomes": [
      "MAT.1.1.6",
      "MAT.2.1.5",
      "MAT.3.1.7",
      "MAT.4.1.5"
    ],
    "summary": "Örüntü, belli bir kurala göre devam eden sayı, şekil ya da nesne dizisidir. 3, 6, 9, 12 örüntüsünün kuralı “3 ekle”dir; ■ ● ● ■ ● ● örüntüsünde ise “kare, daire, daire” kısmı tekrar eder. Kuralı bulan, örüntüyü istediği kadar devam ettirebi",
    "tools": [
      "oruntubloklari",
      "yuzluk",
      "numberline"
    ],
    "games": [
      "matematik-bahcem",
      "balon",
      "makine"
    ],
    "interactions": [
      "oruntu-tasarimcisi",
      "oruntuden-kurala",
      "yuzluk-gizem"
    ]
  },
  {
    "slug": "zihinden-toplama-cikarma",
    "title": "Zihinden Toplama ve Çıkarma Nasıl Yapılır? 5 Strateji",
    "seoTitle": "Zihinden Toplama ve Çıkarma Stratejileri: Örneklerle",
    "description": "Zihinden toplama ve çıkarma nasıl yapılır? Onluğa tamamlama, ikiye katlama, ayırarak toplama, dengeleme ve sayı doğrusunda zıplama. 1–2. sınıf etkinlikleri.",
    "grades": [
      1,
      2
    ],
    "outcomes": [
      "MAT.1.2.2",
      "MAT.2.2.2",
      "MAT.1.2.4",
      "MAT.2.2.3"
    ],
    "summary": "Zihinden toplama ve çıkarmada sayılar kolay hesaplanan parçalara ayrılır. En çok kullanılan stratejiler onluğa tamamlama (8 + 5 = 8 + 2 + 3), ikiye katlama (6 + 7 = 6 + 6 + 1), basamaklara ayırma (34 + 25 = 50 + 9), dengeleme (29 + 16 = 30 ",
    "tools": [
      "tenframe",
      "numberline",
      "rekenrek"
    ],
    "games": [
      "sayi-konusmalari",
      "sayi-adalari",
      "kurbaga"
    ],
    "interactions": [
      "zihinden-toplama-cikarma",
      "islem-ailesi",
      "sayiyi-parcala",
      "toplama-cikarma-hikayeleri"
    ]
  },
  {
    "slug": "paralarimiz",
    "title": "Paralarımız: Lira ve Kuruş, Para Hesaplama ve Para Üstü",
    "seoTitle": "Paralarımız: Lira ve Kuruş, Para Üstü Hesaplama",
    "description": "Paralarımız konusu: madeni ve kâğıt paralar, 1 lira kaç kuruş, lira-kuruş dönüşümleri, alışverişte para hesaplama ve para üstü örnekleri. 1–3. sınıf.",
    "grades": [
      1,
      2,
      3
    ],
    "outcomes": [
      "MAT.1.1.9",
      "MAT.2.1.8",
      "MAT.3.1.16"
    ],
    "summary": "Türkiye’nin para birimi Türk lirasıdır (₺) ve 1 lira 100 kuruştur. Madeni paralar kuruşları ve 1 lirayı, kâğıt paralar 5, 10, 20, 50, 100, 200 lira gibi daha büyük değerleri gösterir. Para hesaplarken liraları ve kuruşları ayrı ayrı toplar,",
    "tools": [
      "money"
    ],
    "games": [
      "kasa"
    ],
    "interactions": [
      "hangisi-mantikli"
    ]
  },
  {
    "slug": "simetri",
    "title": "Simetri Nedir? Simetri Doğrusu Nasıl Bulunur?",
    "seoTitle": "Simetri Nedir? Simetri Doğrusu ve Örnekler",
    "description": "Simetri ve simetri doğrusu nedir? Karenin, dikdörtgenin, eşkenar üçgenin kaç simetri doğrusu var? Simetrik şekli tamamlama. 2–4. sınıf interaktif simetri etkinlikleri.",
    "grades": [
      2,
      3,
      4,
      7
    ],
    "outcomes": [
      "MAT.2.3.7",
      "MAT.3.3.6",
      "MAT.3.3.7",
      "MAT.4.3.8",
      "MAT.4.3.9",
      "MAT.7.3.1"
    ],
    "summary": "Bir şekli bir doğru boyunca katladığımızda iki yarısı tam olarak üst üste geliyorsa şekil simetriktir ve bu doğruya simetri doğrusu denir. Kelebek, kalp ve kare simetrik şekillerdir.",
    "tools": [
      "symmetry",
      "donusum"
    ],
    "games": [
      "mozaik-ustasi",
      "lazer-lab"
    ],
    "interactions": [
      "aynadaki-sekil",
      "katla-ac",
      "donusum-studyosu"
    ]
  },
  {
    "slug": "carpim-tablosu",
    "title": "Çarpım Tablosu Nasıl Ezberlenir? Kolay Ezberleme Yolları",
    "seoTitle": "Çarpım Tablosu Nasıl Ezberlenir? Kolay Ezberleme Yolları",
    "description": "Çarpım tablosu nasıl kolay ezberlenir? 1–10 çarpım tablosu, ikiye katlama, 5’ler ve 9’ların parmak yöntemi, değişme özelliği. 2–3. sınıf için etkinlikler.",
    "grades": [
      2,
      3
    ],
    "outcomes": [
      "MAT.2.2.4",
      "MAT.2.2.5",
      "MAT.3.2.3",
      "MAT.3.2.4"
    ],
    "summary": "Çarpım tablosu ezberlenecek 100 ayrı bilgi değil, birbirine bağlı birkaç stratejidir. Önce 1’ler, 2’ler, 5’ler ve 10’lar öğrenilir; sonra ikiye katlama, değişme özelliği ve bilinen bir çarpımdan yola çıkma ile kalan çarpımlar kolayca bulunu",
    "tools": [
      "dizilim",
      "yuzluk"
    ],
    "games": [
      "kurabiye-fabrikasi",
      "lunapark"
    ],
    "interactions": [
      "parcala-birlestir-dizisi",
      "carpmaya-giris",
      "carpma-dikdortgeni",
      "carpim-dikdortgenleri",
      "sepetlere-grupla"
    ]
  },
  {
    "slug": "basamak-degeri",
    "title": "Basamak Değeri ve Sayı Değeri Nedir? Birlik, Onluk, Yüzlük",
    "seoTitle": "Basamak Değeri ve Sayı Değeri Nedir? Örneklerle",
    "description": "Basamak değeri ve sayı değeri arasındaki fark nedir? Birlik, onluk, yüzlük, sayıların çözümlenmesi ve onluk taban bloklarıyla örnekler. 2–3. sınıf.",
    "grades": [
      2,
      3
    ],
    "outcomes": [
      "MAT.2.1.1",
      "MAT.2.1.2",
      "MAT.3.1.1",
      "MAT.3.1.2"
    ],
    "summary": "Bir rakamın sayı değeri rakamın kendisidir; basamak değeri ise rakamın bulunduğu yere göre gösterdiği miktardır. 352 sayısında 5’in sayı değeri 5, basamak değeri 50’dir, çünkü 5 onlar basamağındadır ve 5 onluk gösterir.",
    "tools": [
      "base10",
      "sayikartlari",
      "yuzluk"
    ],
    "games": [
      "sayi-adalari",
      "gizli-sayi"
    ],
    "interactions": [
      "basamak-laboratuvari",
      "sayilari-karsilastir",
      "farkli-cozumleme",
      "blok-birlestirme"
    ]
  },
  {
    "slug": "saat-okuma",
    "title": "Saat Nasıl Okunur? Tam, Yarım ve Çeyrek Saat",
    "seoTitle": "Saat Nasıl Okunur? Tam, Yarım ve Çeyrek Saat",
    "description": "Saat nasıl okunur? Akrep ve yelkovan, tam, yarım ve çeyrek saat, dakika okuma, saat-dakika-gün dönüşümleri ve süre hesaplama. 2–3. sınıf saat etkinlikleri.",
    "grades": [
      2,
      3
    ],
    "outcomes": [
      "MAT.2.1.9",
      "MAT.3.1.12",
      "MAT.3.1.13",
      "MAT.3.1.14"
    ],
    "summary": "Analog saatte kısa ibre (akrep) saati, uzun ibre (yelkovan) dakikayı gösterir. Yelkovan 12’deyse saat tamdır, 6’daysa buçuktur; 3’teyse çeyrek geçiyordur, 9’daysa bir sonraki saate çeyrek vardır. Yelkovan bir rakamdan diğerine geçince 5 dak",
    "tools": [
      "clock",
      "numberline"
    ]
  },
  {
    "slug": "bolme-islemi",
    "title": "Bölme İşlemi Nasıl Yapılır? Bölünen, Bölen, Bölüm ve Kalan",
    "seoTitle": "Bölme İşlemi Nasıl Yapılır? Bölünen, Bölen, Bölüm, Kalan",
    "description": "Bölme işlemi nasıl yapılır? Bölünen, bölen, bölüm ve kalan nedir, bölme nasıl kontrol edilir? Eşit paylaştırma ve kalanlı bölme örnekleri. 2–4. sınıf.",
    "grades": [
      2,
      3,
      4
    ],
    "outcomes": [
      "MAT.2.2.4",
      "MAT.3.2.4",
      "MAT.4.2.4",
      "MAT.4.2.5"
    ],
    "summary": "Bölme, bir çokluğu eşit gruplara ayırma işlemidir. 17 ÷ 5 işleminde 17 bölünen, 5 bölen, 3 bölüm ve 2 kalandır; çünkü 5 × 3 = 15 ve 17 − 15 = 2’dir. Bölmenin doğru olup olmadığı “bölen × bölüm + kalan = bölünen” ile kontrol edilir.",
    "tools": [
      "dizilim",
      "base10"
    ],
    "games": [
      "lunapark",
      "kurabiye-fabrikasi"
    ],
    "interactions": [
      "bolmeye-giris",
      "kalani-yorumla",
      "pasta-paylasimi",
      "sepetlere-grupla"
    ]
  },
  {
    "slug": "sutun-grafigi",
    "title": "Sütun Grafiği Nasıl Çizilir ve Yorumlanır?",
    "seoTitle": "Sütun Grafiği Nasıl Çizilir? Çetele ve Sıklık Tablosu",
    "description": "Çetele tablosu, sıklık tablosu ve sütun grafiği nedir, nasıl çizilir ve yorumlanır? Ölçek seçimi, yanıltıcı grafikler ve 2–6. sınıf veri soruları örneklerle.",
    "grades": [
      2,
      3,
      4,
      5,
      6
    ],
    "outcomes": [
      "MAT.2.4.1",
      "MAT.3.4.1",
      "MAT.4.4.2",
      "MAT.5.5.1",
      "MAT.5.5.2",
      "MAT.6.5.2"
    ],
    "summary": "Sütun grafiği, verileri yüksekliği değerle orantılı sütunlarla gösteren grafiktir. Önce veriler çetele ya da sıklık tablosunda sayılır, sonra her kategori için uygun ölçekte bir sütun çizilir.",
    "tools": [
      "bargraph",
      "grafiklab"
    ],
    "games": [
      "veri-dedektifleri",
      "lunapark"
    ],
    "interactions": [
      "veri-toplama",
      "grafik-hikayeleri",
      "yaniltici-grafikler"
    ]
  },
  {
    "slug": "kesir-nedir",
    "title": "Kesir Nedir? Pay, Payda ve Kesir Çeşitleri",
    "seoTitle": "Kesir Nedir? Pay, Payda ve Kesir Çeşitleri",
    "description": "Kesir nedir, pay ve payda ne anlatır? Birim kesir, basit, bileşik ve tam sayılı kesir örneklerle. 3–5. sınıf için interaktif kesir etkinlikleri ve oyunları.",
    "grades": [
      3,
      4,
      5
    ],
    "outcomes": [
      "MAT.2.1.7",
      "MAT.3.1.9",
      "MAT.3.1.10",
      "MAT.3.1.11",
      "MAT.4.1.6",
      "MAT.5.1.3"
    ],
    "summary": "Kesir, bir bütünün eş parçalarından kaç tanesinin alındığını gösteren sayıdır. 3/4 kesrinde payda (4) bütünün kaç eş parçaya bölündüğünü, pay (3) bu parçalardan kaç tanesinin alındığını söyler.",
    "tools": [
      "fractions",
      "kesirdaireleri",
      "kesirdogrusu"
    ],
    "games": [
      "pizza",
      "kesir-takimadalari"
    ],
    "interactions": [
      "kesir-duvari",
      "butunu-degistir",
      "kesir-tahmincisi"
    ]
  },
  {
    "slug": "alan-ve-cevre",
    "title": "Alan ve Çevre Arasındaki Fark Nedir? Dikdörtgen ve Kare",
    "seoTitle": "Alan ve Çevre Farkı Nedir? Dikdörtgenin Alanı",
    "description": "Alan ile çevre arasındaki fark, dikdörtgen ve karenin alanı ve çevresi nasıl hesaplanır? Aynı alanlı farklı çevreli şekiller. 3–6. sınıf interaktif alan-çevre etkinlikleri.",
    "grades": [
      3,
      4,
      5,
      6
    ],
    "outcomes": [
      "MAT.3.3.4",
      "MAT.4.3.3",
      "MAT.4.3.4",
      "MAT.5.4.1",
      "MAT.5.4.2",
      "MAT.5.4.3",
      "MAT.5.4.4"
    ],
    "summary": "Çevre, bir şeklin etrafının uzunluğudur ve cm, m gibi uzunluk birimleriyle ölçülür. Alan ise şeklin kapladığı yüzeyin büyüklüğüdür ve cm², m² gibi kare birimlerle ölçülür. 6 cm × 4 cm’lik dikdörtgenin çevresi 20 cm, alanı 24 cm²’dir.",
    "tools": [
      "alancevre",
      "geoboard"
    ],
    "games": [
      "matematik-sehri",
      "mozaik-ustasi"
    ],
    "interactions": [
      "alani-kesfet",
      "cevre-tuzagi"
    ]
  },
  {
    "slug": "eldeli-toplama-onluk-bozma",
    "title": "Eldeli Toplama ve Onluk Bozarak Çıkarma Nasıl Öğretilir?",
    "seoTitle": "Eldeli Toplama ve Onluk Bozma: Taban Bloklarıyla",
    "description": "Eldeli toplama ve onluk bozarak çıkarmayı ezberletmeden, taban bloklarıyla öğretmek: Polypad tuval yerleşimi, 137 + 145 ve 252 − 138 adımları, rehber sorular.",
    "grades": [
      3,
      4,
      5
    ],
    "outcomes": [
      "MAT.3.2.2",
      "MAT.5.1.2"
    ],
    "summary": "Eldeli toplamada bir basamakta 10 ya da daha fazla birim biriktiğinde 10 tanesi bir büyük birime dönüştürülüp sola taşınır (10 birlik → 1 onluk). Onluk bozarak çıkarmada ise yetmeyen basamak için soldaki 1 birim 10 küçük birime bozulur (1 o",
    "tools": [
      "base10"
    ],
    "games": [
      "kasa"
    ],
    "interactions": [
      "elde-ve-bozma",
      "blok-birlestirme",
      "basamak-laboratuvari"
    ]
  },
  {
    "slug": "tek-ve-cift-sayilar",
    "title": "Tek ve Çift Sayılar Nedir? 0 Çift mi? Toplam Kuralları",
    "seoTitle": "Tek ve Çift Sayılar Nedir? 0 Çift Sayı mı?",
    "description": "Tek ve çift sayılar nedir, nasıl anlaşılır? 0 çift sayı mı? Tek ve çift sayıların toplamı kuralları ve nokta modeliyle açıklama. 3. sınıf etkinlikleri.",
    "grades": [
      3
    ],
    "outcomes": [
      "MAT.3.1.5",
      "MAT.3.1.6"
    ],
    "summary": "2’ye kalansız bölünebilen sayılar çift, bölünemeyen sayılar tek sayıdır. Bir sayının tek mi çift mi olduğunu birler basamağı söyler: 0, 2, 4, 6 ya da 8 ile biten sayılar çift; 1, 3, 5, 7 ya da 9 ile biten sayılar tektir. 0 da bir çift sayıd",
    "tools": [
      "yuzluk",
      "tenframe"
    ],
    "games": [
      "balon",
      "gizli-sayi"
    ],
    "interactions": [
      "yuzluk-gizem",
      "sayiyi-parcala"
    ]
  },
  {
    "slug": "uzunluk-olcu-birimleri",
    "title": "Uzunluk Ölçü Birimleri: km, m, cm, mm Dönüşümleri",
    "seoTitle": "Uzunluk Ölçü Birimleri ve Dönüşümleri (km, m, cm)",
    "description": "Uzunluk ölçü birimleri nelerdir? km, m, dm, cm, mm dönüşümü nasıl yapılır? Kütle birimleri (ton, kg, g), 10, 100, 1000 ile çarpma ve 3–6. sınıf örnek sorular.",
    "grades": [
      3,
      4,
      6
    ],
    "outcomes": [
      "MAT.3.1.15",
      "MAT.4.1.13",
      "MAT.6.1.8"
    ],
    "summary": "Uzunluk ölçü birimleri büyükten küçüğe kilometre (km), metre (m), desimetre (dm), santimetre (cm) ve milimetredir (mm). 1 km = 1000 m, 1 m = 100 cm, 1 cm = 10 mm’dir; büyük birimden küçüğe geçerken çarpılır, küçükten büyüğe geçerken bölünür",
    "tools": [
      "numberline"
    ],
    "games": [
      "su-muhendisi",
      "kargo-rotasi"
    ],
    "interactions": [
      "hangisi-mantikli"
    ]
  },
  {
    "slug": "denk-kesirler",
    "title": "Denk Kesir Nedir, Nasıl Bulunur?",
    "seoTitle": "Denk Kesir Nedir, Nasıl Bulunur? Örneklerle",
    "description": "Denk kesir nedir ve nasıl bulunur? Genişletme ve sadeleştirme, iki kesrin denk olup olmadığını anlama. Kesir duvarıyla interaktif denk kesirler etkinlikleri.",
    "grades": [
      4,
      5,
      6
    ],
    "outcomes": [
      "MAT.4.1.7",
      "MAT.5.1.3"
    ],
    "summary": "Aynı miktarı gösteren kesirlere denk kesir denir. 1/2, 2/4, 3/6 ve 4/8 aynı uzunluktaki parçayı gösterir. Bir kesrin payını ve paydasını 0 olmayan aynı sayıyla çarparak ya da bölerek ona denk kesirler elde edilir.",
    "tools": [
      "fractions",
      "kesirdaireleri"
    ],
    "games": [
      "kesir-takimadalari",
      "pizza"
    ],
    "interactions": [
      "kesir-duvari",
      "kesir-yanilgilari"
    ]
  },
  {
    "slug": "kesirleri-karsilastirma",
    "title": "Kesirler Nasıl Karşılaştırılır? 5 Kolay Strateji",
    "seoTitle": "Kesirler Nasıl Karşılaştırılır? 5 Kolay Strateji",
    "description": "Kesirleri karşılaştırma yolları: paydaları eşit, payları eşit, yarıma ve bire göre karşılaştırma, ortak payda. 4–5. sınıf örnekleri ve interaktif etkinlikler.",
    "grades": [
      4,
      5,
      6
    ],
    "outcomes": [
      "MAT.4.1.8",
      "MAT.4.1.9",
      "MAT.5.1.4"
    ],
    "summary": "Kesirleri karşılaştırmak için çoğu zaman ortak payda bulmak gerekmez. Paydalar eşitse payı büyük olan, paylar eşitse paydası küçük olan kesir daha büyüktür. Yarıma ya da bire uzaklık da hızlı bir karşılaştırma yoludur.",
    "tools": [
      "fractions",
      "kesirdogrusu",
      "kesirdaireleri"
    ],
    "games": [
      "pizza",
      "tahmin"
    ],
    "interactions": [
      "kesirleri-karsilastir",
      "kesir-tahmincisi",
      "kesir-yanilgilari"
    ]
  },
  {
    "slug": "buyuk-sayilarin-okunusu",
    "title": "Büyük Sayılar Nasıl Okunur ve Yazılır? Basamak ve Bölükler",
    "seoTitle": "Büyük Sayıların Okunuşu ve Yazılışı: Bölükler",
    "description": "4. ve 5. sınıf büyük sayıların okunuşu ve yazılışı: basamak, basamak değeri ve bölükler (birler, binler, milyonlar, milyarlar). Örnekler ve interaktif etkinlikler.",
    "grades": [
      4,
      5
    ],
    "outcomes": [
      "MAT.4.1.1",
      "MAT.4.1.2",
      "MAT.5.1.1"
    ],
    "summary": "Büyük sayılar sağdan sola üçerli gruplara, yani bölüklere ayrılarak okunur: birler, binler, milyonlar, milyarlar. Her bölük kendi içinde “yüzler-onlar-birler” gibi okunur ve sonuna bölüğün adı eklenir: 45 307 210 → kırk beş milyon üç yüz ye",
    "tools": [
      "sayikartlari",
      "base10"
    ],
    "games": [
      "gizli-sayi",
      "tahmin"
    ],
    "interactions": [
      "basamak-laboratuvari",
      "sayilari-karsilastir",
      "farkli-cozumleme"
    ]
  },
  {
    "slug": "aci-cesitleri",
    "title": "Açı Çeşitleri: Dar, Dik, Geniş ve Doğru Açı Kaç Derece?",
    "seoTitle": "Açı Çeşitleri: Dar, Dik, Geniş Açı Kaç Derece?",
    "description": "Dar açı, dik açı, geniş açı ve doğru açı kaç derece? İletkiyle açı ölçme, komşu ve ters açılar. 4. ve 5. sınıf için online açı ölçer ve açı oyunları.",
    "grades": [
      4,
      5,
      6
    ],
    "outcomes": [
      "MAT.4.3.5",
      "MAT.4.3.6",
      "MAT.4.3.7",
      "MAT.5.3.3",
      "MAT.5.3.4"
    ],
    "summary": "Açılar ölçülerine göre adlandırılır: 0° ile 90° arası dar açı, tam 90° dik açı, 90° ile 180° arası geniş açı, 180° doğru açı ve 360° tam açıdır.",
    "tools": [
      "angle",
      "dinamikucgen"
    ],
    "games": [
      "aci",
      "lazer-lab"
    ],
    "interactions": [
      "aciyi-olustur"
    ]
  },
  {
    "slug": "olasilik",
    "title": "Olasılık Nasıl Hesaplanır? Örnek Uzay, Olay ve Adil Oyun",
    "seoTitle": "Olasılık Nasıl Hesaplanır? Örnek Uzay ve Olay",
    "description": "Olasılık nedir, nasıl hesaplanır? Örnek uzay, olay, tümleyen, eş olasılık, deneysel ve teorik olasılık, adil oyun. Zar ve çarkla interaktif olasılık deneyleri.",
    "grades": [
      4,
      5,
      6,
      7,
      8
    ],
    "outcomes": [
      "MAT.4.4.1",
      "MAT.5.6.1",
      "MAT.5.6.2",
      "MAT.6.6.1",
      "MAT.7.7.1",
      "MAT.7.7.2",
      "MAT.7.7.3",
      "MAT.8.7.1"
    ],
    "summary": "Bütün çıktıların eşit şansa sahip olduğu bir deneyde bir olayın olasılığı = istenen çıktı sayısı ÷ tüm çıktı sayısıdır. Bir zarda çift sayı gelme olasılığı 3/6 = 1/2’dir. Olasılık 0 (imkânsız) ile 1 (kesin) arasında bir sayıdır.",
    "tools": [
      "probability",
      "rastgeledeney"
    ],
    "games": [
      "at-yarisi"
    ],
    "interactions": [
      "olasilik-simulatoru",
      "adil-mi",
      "tahmin-test-acikla"
    ]
  },
  {
    "slug": "kesirlerle-toplama-cikarma",
    "title": "Kesirlerle Toplama ve Çıkarma Nasıl Yapılır?",
    "seoTitle": "Kesirlerle Toplama ve Çıkarma Nasıl Yapılır?",
    "description": "Kesirlerle toplama ve çıkarma: paydaları eşit ve farklı kesirler, tam sayılı kesirler, bir çokluğun kesri ve kesir problemleri. 4–5. sınıf çözümlü sorular.",
    "grades": [
      4,
      5
    ],
    "outcomes": [
      "MAT.4.1.10",
      "MAT.4.1.11",
      "MAT.4.1.12"
    ],
    "summary": "Paydaları eşit kesirlerle toplama ve çıkarmada paylar toplanır ya da çıkarılır, payda aynen yazılır: 2/7 + 3/7 = 5/7. Paydalar farklıysa önce kesirler genişletilerek paydalar eşitlenir.",
    "tools": [
      "fractions",
      "kesirdaireleri",
      "kesirdogrusu"
    ],
    "games": [
      "pizza",
      "kesir-takimadalari"
    ],
    "interactions": [
      "kesir-duvari",
      "butunu-degistir",
      "kesir-yanilgilari"
    ]
  },
  {
    "slug": "bolunebilme-kurallari",
    "title": "Bölünebilme Kuralları: 2, 3, 4, 5, 6, 9 ve 10",
    "seoTitle": "Bölünebilme Kuralları (2, 3, 4, 5, 6, 9, 10)",
    "description": "2, 3, 4, 5, 6, 9 ve 10 ile bölünebilme kuralları örneklerle. Rakamlar toplamı neden işe yarar? 5. ve 6. sınıf için interaktif bölünebilme etkinlikleri ve oyunları.",
    "grades": [
      5,
      6
    ],
    "outcomes": [
      "MAT.6.1.2"
    ],
    "summary": "Bölünebilme kuralları bir sayının bölme işlemi yapmadan başka bir sayıya kalansız bölünüp bölünmediğini anlamamızı sağlar. Örneğin rakamları toplamı 3’ün katı olan sayılar 3’e, son rakamı 0 ya da 5 olan sayılar 5’e tam bölünür.",
    "tools": [
      "yuzluk",
      "kalbur"
    ],
    "games": [
      "balon",
      "labirent",
      "gizli-sayi"
    ],
    "interactions": [
      "her-zaman-mi",
      "karsi-ornek"
    ]
  },
  {
    "slug": "cokgenler",
    "title": "Çokgen Nedir? Hangi Şekiller Çokgendir?",
    "seoTitle": "Çokgen Nedir? Çokgen mi, Değil mi? Örneklerle",
    "description": "Çokgen nedir, bir şeklin çokgen olup olmadığı nasıl anlaşılır? Daire çokgen mi? Kenar, köşe, iç açı ve düzgün çokgenler. 5. sınıf çokgenler interaktif etkinlikleri.",
    "grades": [
      5,
      6
    ],
    "outcomes": [
      "MAT.5.3.5",
      "MAT.5.3.6",
      "MAT.3.3.2"
    ],
    "summary": "Çokgen, en az üç doğru parçasının uç uca birleşmesiyle oluşan, kendini kesmeyen kapalı düzlemsel şekildir. Üçgen, kare, beşgen ve altıgen çokgendir; daire ve açık şekiller çokgen değildir.",
    "tools": [
      "geoboard",
      "oruntubloklari",
      "tangram"
    ],
    "games": [
      "mozaik-ustasi",
      "balon"
    ],
    "interactions": [
      "sekil-insa-et",
      "hangisi-farkli-2"
    ]
  },
  {
    "slug": "islem-onceligi",
    "title": "İşlem Önceliği Nedir? Sıra Kuralı ve Örnekler",
    "seoTitle": "İşlem Önceliği Nedir? Parantez, Çarpma, Toplama",
    "description": "İşlem önceliği kuralı: önce parantez, sonra üs, sonra çarpma-bölme, en son toplama-çıkarma. Soldan sağa kuralı ve sık yapılan hatalar. 5. sınıf örnekleri ve etkinlikler.",
    "grades": [
      5,
      6,
      7
    ],
    "outcomes": [
      "MAT.5.2.1",
      "MAT.5.2.2"
    ],
    "summary": "Birden çok işlem içeren bir ifadede işlemler şu sırayla yapılır: önce parantez içi, sonra üslü ifadeler, sonra çarpma ve bölme (soldan sağa), en son toplama ve çıkarma (soldan sağa). Bu yüzden 8 + 4 × 3 = 8 + 12 = 20’dir, 36 değil.",
    "tools": [
      "balance"
    ],
    "games": [
      "bir-islem",
      "sayi-konusmalari",
      "hata-avcisi"
    ],
    "interactions": [
      "islem-zinciri",
      "islem-dogru-mu",
      "sonsuz-cozum"
    ]
  },
  {
    "slug": "asal-sayilar",
    "title": "Asal Sayı Nedir? 1 Asal mı, 2 Asal mı?",
    "seoTitle": "Asal Sayı Nedir? 1 Asal mı? 1–100 Asal Sayılar",
    "description": "Asal sayı nedir, nasıl bulunur? 1 neden asal değil, 2 neden tek çift asal sayı? 1–100 arası asal sayılar, asal çarpanlara ayırma ve Eratosthenes kalburu.",
    "grades": [
      6,
      8
    ],
    "outcomes": [
      "MAT.6.1.1",
      "MAT.6.1.3"
    ],
    "summary": "Asal sayı, 1’den büyük olan ve yalnızca 1’e ve kendisine bölünebilen doğal sayıdır. 2, 3, 5, 7, 11 ve 13 asal sayılardır. 1 asal değildir, çünkü yalnızca bir böleni vardır.",
    "tools": [
      "kalbur",
      "carpanagaci",
      "dizilim"
    ],
    "games": [
      "asal-agaci",
      "bolen-merdiveni",
      "asal-bekci",
      "carpan-fabrikasi"
    ],
    "interactions": [
      "carpan-kutulari",
      "dikdortgen-alanlari"
    ]
  },
  {
    "slug": "ebob-ekok",
    "title": "EBOB ve EKOK Nasıl Bulunur? Örnek Problemlerle",
    "seoTitle": "EBOB ve EKOK Nasıl Bulunur? Örnek Problemler",
    "description": "EBOB (en büyük ortak bölen) ve EKOK (en küçük ortak kat) nedir, nasıl bulunur? Bölen listesi, asal çarpanlar, bölme yöntemi ve hangi problemde hangisinin kullanılacağı.",
    "grades": [
      6,
      8
    ],
    "outcomes": [
      "MAT.6.1.4"
    ],
    "summary": "EBOB, iki ya da daha fazla sayıyı aynı anda tam bölen en büyük sayıdır; EKOK ise bu sayıların hepsinin katı olan en küçük sayıdır. 12 ve 18 için EBOB 6, EKOK 36’dır.",
    "tools": [
      "carpanagaci",
      "kalbur"
    ],
    "games": [
      "carpan-fabrikasi",
      "asal-agaci",
      "bolen-merdiveni"
    ],
    "interactions": [
      "ebob-tiyatrosu",
      "ekok-tiyatrosu",
      "ebob-simulasyonu",
      "ekok-simulasyonu"
    ]
  },
  {
    "slug": "denklem-cozme",
    "title": "Denklem Nasıl Çözülür? Terazi Yöntemiyle Adım Adım",
    "seoTitle": "Denklem Nasıl Çözülür? Terazi Yöntemi ve Örnekler",
    "description": "Birinci dereceden bir bilinmeyenli denklemler nasıl çözülür? Eşitliğin korunumu, terazi modeli, adım adım örnekler ve kontrol. 6–8. sınıf interaktif denklem etkinlikleri.",
    "grades": [
      6,
      7,
      8
    ],
    "outcomes": [
      "MAT.6.2.1",
      "MAT.7.2.1",
      "MAT.7.2.2"
    ],
    "summary": "Bir denklemi çözmek, eşitliği doğru yapan bilinmeyen değeri bulmaktır. Denklemi dengedeki bir terazi gibi düşün: iki tarafa da aynı işlemi yaparsan denge bozulmaz. 3x + 5 = 20 için önce iki taraftan 5 çıkar (3x = 15), sonra iki tarafı 3’e b",
    "tools": [
      "balance",
      "algebra"
    ],
    "games": [
      "denklem-kapilari",
      "denge-kulesi",
      "makine"
    ],
    "interactions": [
      "esitligi-koru",
      "cebir-karolari"
    ]
  },
  {
    "slug": "ondalik-gosterim",
    "title": "Ondalık Gösterim Nedir? Kesirleri Ondalığa Çevirme",
    "seoTitle": "Ondalık Gösterim Nedir? 6. Sınıf Konu Anlatımı",
    "description": "Ondalık gösterim nedir, nasıl okunur? Kesri ondalık gösterime çevirme, onda bir ve yüzde bir basamakları, sonlu ve devirli ondalıklar; 6. sınıf örnek sorular.",
    "grades": [
      6
    ],
    "outcomes": [
      "MAT.6.1.5",
      "MAT.6.1.6"
    ],
    "summary": "Ondalık gösterim, paydası 10, 100, 1000 gibi olan kesirlerin virgül kullanılarak yazılmasıdır: 3/10 = 0,3 ve 25/100 = 0,25. Virgülün solunda tam kısım, sağında ondalık kısım bulunur.",
    "tools": [
      "yuzdeizgarasi",
      "kesirdogrusu",
      "numberline"
    ],
    "games": [
      "kesir-takimadalari",
      "tahmin",
      "gizli-sayi"
    ],
    "interactions": [
      "virgul-nereden-geliyor",
      "butunu-onda-birlere-kir",
      "kalanin-yanina-sifir",
      "ondalik-yakinlastirici",
      "kesir-tahmincisi",
      "kesir-yanilgilari"
    ]
  },
  {
    "slug": "yuzde-hesaplama",
    "title": "Yüzde Nasıl Hesaplanır? Bir Sayının Yüzdesi ve İndirim",
    "seoTitle": "Yüzde Nasıl Hesaplanır? Örneklerle Yüzde Hesabı",
    "description": "Yüzde nedir, nasıl hesaplanır? Bir sayının yüzdesini bulma, kesir-ondalık-yüzde dönüşümü, indirim ve zam hesabı; 6. sınıf yüzde örnek soruları, etkinlikler.",
    "grades": [
      6
    ],
    "outcomes": [
      "MAT.6.1.7"
    ],
    "summary": "Yüzde, paydası 100 olan bir kesirdir: %25 = 25/100 = 0,25. Bir sayının yüzdesi, sayı yüzde değeriyle çarpılıp 100’e bölünerek bulunur; 240’ın %15’i 240 × 15 ÷ 100 = 36’dır.",
    "tools": [
      "yuzdeizgarasi",
      "ciftdogru"
    ],
    "games": [
      "kesir-takimadalari",
      "uzay-kolonisi"
    ],
    "interactions": [
      "yuzde-boyama",
      "indirim-arastirmacisi",
      "butunu-degistir"
    ]
  },
  {
    "slug": "aritmetik-ortalama",
    "title": "Aritmetik Ortalama Nasıl Bulunur? Ortanca ve Tepe Değer",
    "seoTitle": "Aritmetik Ortalama Nasıl Bulunur? Ortanca, Tepe Değer",
    "description": "Aritmetik ortalama nasıl hesaplanır? Ortanca ve tepe değer nedir, hangisi ne zaman kullanılır? Açıklık, eksik değer soruları ve 6–7. sınıf örnek soruları.",
    "grades": [
      6,
      7
    ],
    "outcomes": [
      "MAT.6.5.1",
      "MAT.7.6.1"
    ],
    "summary": "Aritmetik ortalama, verilerin toplamının veri sayısına bölünmesiyle bulunur. 7, 9, 6, 10 ve 8 puanlarının ortalaması (7 + 9 + 6 + 10 + 8) ÷ 5 = 40 ÷ 5 = 8’dir.",
    "tools": [
      "bargraph",
      "grafiklab"
    ],
    "games": [
      "veri-dedektifleri",
      "iklim-istasyonu"
    ],
    "interactions": [
      "veri-toplama",
      "grafik-ciz-anlat",
      "eksik-bilgi"
    ]
  },
  {
    "slug": "cebirsel-ifadeler",
    "title": "Cebirsel İfade Nedir? Terim, Katsayı ve Değişken",
    "seoTitle": "Cebirsel İfade Nedir? Terim, Katsayı, Sabit Terim",
    "description": "Cebirsel ifade nedir? Değişken, terim, katsayı, sabit terim; sözel ifadeyi cebirsel yazma, örüntü kuralı, benzer terimlerle toplama. 6–7. sınıf örnekler.",
    "grades": [
      6,
      7
    ],
    "outcomes": [
      "MAT.6.2.2",
      "MAT.6.2.3",
      "MAT.7.2.1"
    ],
    "summary": "Cebirsel ifade, içinde en az bir bilinmeyen (değişken) ve işlem bulunan ifadedir: 3x + 5 gibi. Bu ifadede x değişken, 3 katsayı, 5 sabit terim; 3x ve 5 ise ifadenin terimleridir.",
    "tools": [
      "algebra",
      "balance"
    ],
    "games": [
      "makine",
      "denklem-kapilari"
    ],
    "interactions": [
      "cebir-karolari",
      "oruntuden-kurala",
      "oruntu-tasarimcisi"
    ]
  },
  {
    "slug": "cemberin-cevresi-ve-pi",
    "title": "Pi Sayısı Nedir? Çemberin Çevresi Nasıl Hesaplanır?",
    "seoTitle": "Çemberin Çevresi Nasıl Hesaplanır? Pi Sayısı",
    "description": "Pi sayısı nedir, nereden gelir? Çemberin çevresi formülü 2πr, çap ve yarıçap, merkez açı ve yay uzunluğu; 6. sınıf çember örnek soruları ve çözümleri.",
    "grades": [
      6
    ],
    "outcomes": [
      "MAT.6.4.4",
      "MAT.6.4.5",
      "MAT.6.4.6"
    ],
    "summary": "Her çemberde çevrenin çapa oranı aynıdır ve bu sabit sayıya pi (π) denir; π ≈ 3,14’tür. Bu yüzden çemberin çevresi Ç = 2 × π × r (ya da π × çap) formülüyle hesaplanır.",
    "tools": [
      "angle",
      "numberline"
    ],
    "games": [
      "aci"
    ],
    "interactions": [
      "tahmin-test-acikla"
    ]
  },
  {
    "slug": "ucgenin-alani",
    "title": "Üçgenin ve Paralelkenarın Alanı Nasıl Bulunur?",
    "seoTitle": "Üçgenin ve Paralelkenarın Alanı Nasıl Bulunur?",
    "description": "Paralelkenarın alanı taban × yükseklik, üçgenin alanı taban × yükseklik ÷ 2 neden? Alan ölçü birimleri (m², cm², dekar) dönüşümü ve 6. sınıf alan problemleri.",
    "grades": [
      6
    ],
    "outcomes": [
      "MAT.6.4.1",
      "MAT.6.4.2",
      "MAT.6.4.3"
    ],
    "summary": "Paralelkenarın alanı taban uzunluğu ile o tabana ait yüksekliğin çarpımıdır. Üçgenin alanı bunun yarısıdır: Alan = taban × yükseklik ÷ 2. Tabanı 10 cm, yüksekliği 6 cm olan üçgenin alanı 30 cm²’dir.",
    "tools": [
      "geoboard",
      "alancevre"
    ],
    "games": [
      "mozaik-ustasi"
    ],
    "interactions": [
      "alani-kesfet",
      "tangram-studyosu",
      "cevre-tuzagi"
    ]
  },
  {
    "slug": "dortgenler",
    "title": "Dörtgen Çeşitleri: Yamuk, Paralelkenar, Eşkenar Dörtgen",
    "seoTitle": "Dörtgen Çeşitleri ve Özellikleri: Yamuk, Paralelkenar",
    "description": "Yamuk, paralelkenar, eşkenar dörtgen, dikdörtgen ve kare özellikleri; köşegenler, iç açılar toplamı ve paralel doğrularda açılar. 6. sınıf örnek sorular.",
    "grades": [
      6
    ],
    "outcomes": [
      "MAT.6.3.1",
      "MAT.6.3.2",
      "MAT.6.3.3",
      "MAT.6.3.4"
    ],
    "summary": "Dörtgenler kenarlarının paralelliğine ve uzunluğuna göre sınıflandırılır: Yamukta en az bir çift, paralelkenarda iki çift karşılıklı kenar paraleldir. Her dörtgenin iç açıları toplamı 360°’dir.",
    "tools": [
      "geoboard",
      "angle",
      "dinamikucgen"
    ],
    "games": [
      "aci",
      "lazer-lab"
    ],
    "interactions": [
      "aciyi-olustur",
      "katla-ac",
      "ucgen-olusturucu"
    ]
  },
  {
    "slug": "carpanlar-ve-katlar",
    "title": "Çarpanlar ve Katlar Nedir? Bir Sayının Çarpanları Nasıl Bulunur?",
    "seoTitle": "Çarpanlar ve Katlar: Çarpan Ağacı ve Örnekler",
    "description": "Bir sayının çarpanları ve katları nasıl bulunur? Çarpan ağacı, bölen merdiveni, asal çarpanlara ayırma ve bölen sayısı. 6. ve 8. sınıf LGS soruları çözümlü.",
    "grades": [
      6,
      8
    ],
    "outcomes": [
      "MAT.6.1.1",
      "MAT.6.1.3"
    ],
    "summary": "Bir sayıyı kalansız bölen doğal sayılar o sayının çarpanlarıdır; bir sayının doğal sayılarla çarpımları ise o sayının katlarıdır. 36’nın çarpanları 1, 2, 3, 4, 6, 9, 12, 18, 36’dır; 6’nın katları 6, 12, 18, 24, … diye sonsuza kadar sürer.",
    "tools": [
      "carpanagaci",
      "kalbur"
    ],
    "games": [
      "gokkusagi-carpanlar",
      "asal-agaci",
      "bolen-merdiveni",
      "carpan-fabrikasi"
    ],
    "interactions": [
      "carpan-kutulari",
      "dikdortgen-alanlari"
    ]
  },
  {
    "slug": "rasyonel-sayilar",
    "title": "Rasyonel Sayı Nedir? −2, 0, √2 ve π Rasyonel mi?",
    "seoTitle": "Rasyonel Sayı Nedir? −2, 0, √2 ve π Rasyonel mi?",
    "description": "Rasyonel sayı nedir, nasıl anlaşılır? −1, −2, −3, 0, 0,333…, √2 ve π rasyonel mi? Örneklerle açıklama ve interaktif 7–8. sınıf etkinlikleri.",
    "grades": [
      7,
      8
    ],
    "outcomes": [
      "MAT.7.1.1",
      "MAT.7.1.2",
      "MAT.8.1.3",
      "MAT.8.1.4"
    ],
    "summary": "a ve b tam sayı, b ≠ 0 olmak üzere a/b biçiminde yazılabilen her sayı rasyonel sayıdır. Bu yüzden −2, −3, 0, 5, 3/4 ve 0,333… rasyoneldir; √2 ve π ise kesir olarak yazılamadığı için irrasyoneldir.",
    "tools": [
      "numberline",
      "kesirdogrusu"
    ],
    "games": [
      "kok-dukkani",
      "tahmin"
    ],
    "interactions": [
      "her-zaman-mi",
      "karsi-ornek"
    ]
  },
  {
    "slug": "tam-sayilarla-islemler",
    "title": "Tam Sayılarla İşlemler Nasıl Yapılır? İşaret Kuralları",
    "seoTitle": "Tam Sayılarla İşlemler: Toplama, Çıkarma, Çarpma",
    "description": "Tam sayılarla toplama, çıkarma, çarpma ve bölme nasıl yapılır? Negatif sayılar, sayı doğrusu, mutlak değer ve işaret kuralları. 7. sınıf çözümlü örnekler.",
    "grades": [
      7
    ],
    "outcomes": [
      "MAT.7.1.1",
      "MAT.7.1.3",
      "MAT.7.1.4"
    ],
    "summary": "Aynı işaretli tam sayılar toplanırken mutlak değerler toplanır ve ortak işaret yazılır; farklı işaretlilerde büyük mutlak değerden küçük olan çıkarılır ve büyüğün işareti yazılır. Çarpma ve bölmede aynı işaretler sonucu pozitif (+), farklı ",
    "tools": [
      "numberline"
    ],
    "games": [
      "tahmin",
      "bir-islem",
      "hata-avcisi"
    ],
    "interactions": [
      "islem-dogru-mu",
      "hangisi-mantikli",
      "her-zaman-mi"
    ]
  },
  {
    "slug": "oran-oranti",
    "title": "Oran ve Orantı Nedir? Doğru Orantı Nasıl Kurulur?",
    "seoTitle": "Oran ve Orantı Nedir? 7. Sınıf Doğru Orantı",
    "description": "Oran ve orantı nedir, farkı ne? İçler dışlar çarpımı, doğru orantı, birim oran ve orantı sabiti. 7. sınıf oran orantı problemleri çözümlü örneklerle.",
    "grades": [
      7
    ],
    "outcomes": [
      "MAT.7.1.5",
      "MAT.7.1.6",
      "MAT.7.1.7"
    ],
    "summary": "Oran, iki çokluğun bölme yoluyla karşılaştırılmasıdır: 12 kıza 18 erkek varsa kızların erkeklere oranı 12/18 = 2/3’tür. Orantı ise iki oranın eşitliğidir: 3/4 = 15/20; orantıda içler çarpımı dışlar çarpımına eşittir (4 × 15 = 3 × 20).",
    "tools": [
      "orantablosu",
      "ciftdogru"
    ],
    "games": [
      "uzay-kolonisi",
      "kopru-muhendisi"
    ],
    "interactions": [
      "oran-karistirici",
      "tarif-olcekleyici",
      "indirim-arastirmacisi"
    ]
  },
  {
    "slug": "prizmanin-hacmi",
    "title": "Prizmanın Hacmi ve Yüzey Alanı Nasıl Hesaplanır?",
    "seoTitle": "Prizmanın Hacmi ve Yüzey Alanı Nasıl Bulunur?",
    "description": "Dikdörtgenler prizması ve küpün hacmi, yüzey alanı formülü, birim küplerle hacim, cm³, dm³ ve litre dönüşümü. 7. sınıf prizma problemleri çözümlü.",
    "grades": [
      7
    ],
    "outcomes": [
      "MAT.7.4.1",
      "MAT.7.4.2",
      "MAT.7.4.3",
      "MAT.7.4.4",
      "MAT.7.4.5",
      "MAT.7.4.6"
    ],
    "summary": "Bir prizmanın hacmi taban alanı ile yüksekliğin çarpımıdır; dikdörtgenler prizmasında V = a × b × c olur: 5 cm × 3 cm × 4 cm’lik kutunun hacmi 60 cm³’tür. Yüzey alanı ise tüm yüzlerin alanları toplamıdır: aynı kutu için 2 × (15 + 20 + 12) =",
    "tools": [
      "nets",
      "izometrik"
    ],
    "games": [
      "kristal-magarasi"
    ],
    "interactions": [
      "kup-yapi-gorunumleri",
      "prizma-acinim-yuzey-alani",
      "hacim-insaati",
      "acinim-bulmacasi"
    ]
  },
  {
    "slug": "dairenin-alani",
    "title": "Dairenin Alanı Nasıl Hesaplanır? Formül ve Örnekler",
    "seoTitle": "Dairenin Alanı Formülü: πr² ve Daire Dilimi",
    "description": "Dairenin alanı formülü πr² nereden gelir? Daire diliminin alanı, eşkenar dörtgen ve yamuğun alanı. 7. sınıf alan problemleri çözümlü örneklerle.",
    "grades": [
      7
    ],
    "outcomes": [
      "MAT.7.4.7",
      "MAT.7.4.8",
      "MAT.7.4.9",
      "MAT.7.4.10"
    ],
    "summary": "Dairenin alanı, π ile yarıçapın karesinin çarpımıdır: A = π × r². Yarıçapı 5 cm olan dairenin alanı π = 3 alınırsa 3 × 25 = 75 cm², π = 3,14 alınırsa 78,5 cm²’dir.",
    "tools": [
      "alancevre"
    ],
    "games": [
      "hata-avcisi"
    ],
    "interactions": [
      "tahmin-test-acikla",
      "eksik-bilgi"
    ]
  },
  {
    "slug": "donusum-geometrisi",
    "title": "Öteleme ve Yansıma Nedir? Koordinat Düzleminde Dönüşümler",
    "seoTitle": "Öteleme ve Yansıma: Dönüşüm Geometrisi (7–8. Sınıf)",
    "description": "Öteleme ve yansıma nedir, koordinat düzleminde nasıl yapılır? x ve y eksenine göre yansıma, ardışık dönüşümler. 7–8. sınıf dönüşüm geometrisi LGS soruları.",
    "grades": [
      7,
      8
    ],
    "outcomes": [
      "MAT.7.3.1",
      "MAT.8.5.1",
      "MAT.8.5.2",
      "MAT.8.5.3"
    ],
    "summary": "Öteleme, bir şekli döndürmeden belirli bir yönde ve uzaklıkta kaydırmaktır; yansıma ise şeklin bir doğruya göre ayna görüntüsünü almaktır. Koordinat düzleminde x eksenine göre yansımada (x, y) noktası (x, −y), y eksenine göre yansımada (−x,",
    "tools": [
      "donusum",
      "coordinate"
    ],
    "games": [
      "lazer-lab",
      "gemiler"
    ],
    "interactions": [
      "donusum-studyosu",
      "aynadaki-sekil",
      "katla-ac"
    ]
  },
  {
    "slug": "veri-analizi-ve-grafikler",
    "title": "Hangi Veri İçin Hangi Grafik? Daire, Sütun ve Çizgi Grafiği",
    "seoTitle": "Veri Analizi: Daire, Sütun ve Çizgi Grafiği (8. Sınıf)",
    "description": "Daire grafiği, sütun ve çizgi grafiği ne zaman kullanılır? Daire grafiğinde merkez açı hesaplama, grafikler arası dönüşüm. 7–8. sınıf LGS soruları.",
    "grades": [
      7,
      8
    ],
    "outcomes": [
      "MAT.7.6.2",
      "MAT.8.6.1",
      "MAT.8.6.2"
    ],
    "summary": "Kategorileri karşılaştırmak için sütun grafiği, zaman içindeki değişimi göstermek için çizgi grafiği, bir bütünün parçalarını göstermek için daire grafiği kullanılır. Daire grafiğinde her dilimin merkez açısı (değer ÷ toplam) × 360° ile bul",
    "tools": [
      "bargraph",
      "grafiklab"
    ],
    "games": [
      "veri-dedektifleri",
      "iklim-istasyonu"
    ],
    "interactions": [
      "grafik-hikayeleri",
      "grafik-ciz-anlat",
      "yaniltici-grafikler",
      "veri-toplama"
    ]
  },
  {
    "slug": "egim",
    "title": "Eğim Nedir, Nasıl Hesaplanır? Doğrunun Eğimi",
    "seoTitle": "Eğim Nedir, Nasıl Hesaplanır? 8. Sınıf Doğrunun Eğimi",
    "description": "Eğim nedir, nasıl hesaplanır? Dikey uzunluk / yatay uzunluk, iki noktadan eğim, y = mx + n’de eğim, pozitif, negatif ve sıfır eğim. 8. sınıf LGS interaktif eğim aracı.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.2.2",
      "MAT.8.2.3",
      "MAT.8.2.4"
    ],
    "summary": "Eğim, bir doğrunun ne kadar dik olduğunu gösteren sayıdır ve dikey uzunluğun yatay uzunluğa oranıyla bulunur. (x₁, y₁) ve (x₂, y₂) noktalarından geçen doğrunun eğimi m = (y₂ − y₁) / (x₂ − x₁)’dir. y = 2x + 1 doğrusunun eğimi 2’dir.",
    "tools": [
      "egim",
      "coordinate"
    ],
    "games": [
      "egim-parkuru",
      "trafik-simulatoru"
    ],
    "interactions": [
      "dogrusal-iliski",
      "grafik-hikayeleri"
    ]
  },
  {
    "slug": "karekok",
    "title": "Karekök Nedir? Tam Kare Sayılar ve Karekök Tahmini",
    "seoTitle": "Karekök Nedir? Tam Kareler ve Karekök Tahmini",
    "description": "Karekök nedir, nasıl bulunur? 1–20 tam kare sayılar, tam kare olmayan sayıların karekökünü tahmin etme, a√b biçimi ve kareköklü ifadelerle işlemler. 8. sınıf LGS.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.1.2",
      "MAT.8.1.3"
    ],
    "summary": "Bir sayının karekökü, kendisiyle çarpıldığında o sayıyı veren negatif olmayan sayıdır. 7 × 7 = 49 olduğu için √49 = 7’dir. Karekökü tam sayı olan sayılara tam kare sayılar denir: 1, 4, 9, 16, 25, 36…",
    "tools": [
      "geoboard",
      "numberline"
    ],
    "games": [
      "kok-dukkani",
      "tahmin"
    ],
    "interactions": [
      "hangisi-mantikli",
      "her-zaman-mi"
    ]
  },
  {
    "slug": "uslu-ifadeler",
    "title": "Üslü İfadeler: Sıfırıncı ve Negatif Kuvvet Neden Böyle?",
    "seoTitle": "Üslü İfadeler: Sıfırıncı ve Negatif Kuvvet Kuralları",
    "description": "Üslü ifadeler nedir? Bir sayının sıfırıncı kuvveti neden 1, negatif kuvvet ne demek? Üslü ifadelerle çarpma, bölme ve bilimsel gösterim. 8. sınıf LGS örnekleri.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.1.1"
    ],
    "summary": "Üslü ifade, aynı sayının tekrarlı çarpımının kısa yazılışıdır: 2⁴ = 2 × 2 × 2 × 2 = 16. Sıfırdan farklı her sayının sıfırıncı kuvveti 1’dir (5⁰ = 1) ve negatif kuvvet çarpmaya göre tersi gösterir: 2⁻³ = 1/2³ = 1/8.",
    "tools": [
      "carpanagaci"
    ],
    "games": [
      "kristal-magarasi",
      "bir-islem"
    ],
    "interactions": [
      "us-oruntu-tablosu",
      "oruntu-tasarimcisi",
      "islem-dogru-mu"
    ]
  },
  {
    "slug": "pisagor-bagintisi",
    "title": "Pisagor Bağıntısı Nedir? Dik Üçgende Kenar Bulma",
    "seoTitle": "Pisagor Bağıntısı Nedir? Örneklerle Dik Üçgen",
    "description": "Pisagor bağıntısı (teoremi) nedir, nasıl kullanılır? a² + b² = c², hipotenüs bulma, 3-4-5 ve 5-12-13 üçgenleri. 8. sınıf LGS örnekleri ve interaktif Pisagor keşfi.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.3.5",
      "MAT.8.3.6"
    ],
    "summary": "Pisagor bağıntısına göre bir dik üçgende dik kenarların karelerinin toplamı hipotenüsün karesine eşittir: a² + b² = c². Dik kenarları 3 cm ve 4 cm olan üçgenin hipotenüsü 5 cm’dir, çünkü 9 + 16 = 25.",
    "tools": [
      "dinamikucgen",
      "geoboard"
    ],
    "games": [
      "kopru-muhendisi",
      "hata-avcisi"
    ],
    "interactions": [
      "pisagor-kesif",
      "ucgen-olusturucu"
    ]
  },
  {
    "slug": "ucgen-esitsizligi",
    "title": "Üçgen Eşitsizliği Nedir? Üçüncü Kenar Nasıl Bulunur?",
    "seoTitle": "Üçgen Eşitsizliği ve Açı-Kenar İlişkisi (8. Sınıf)",
    "description": "Üçgen eşitsizliği nedir, üçüncü kenar hangi aralıkta olur? Üçgende büyük açının karşısındaki kenar. 8. sınıf LGS soruları çözümlü, interaktif etkinlik.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.3.1",
      "MAT.8.3.2"
    ],
    "summary": "Bir üçgende herhangi bir kenarın uzunluğu, diğer iki kenarın farkından büyük, toplamından küçüktür: |a − b| < c < a + b. Kenarları 5 cm ve 8 cm olan bir üçgenin üçüncü kenarı 3 cm’den uzun, 13 cm’den kısadır.",
    "tools": [
      "dinamikucgen"
    ],
    "games": [
      "kopru-muhendisi",
      "hata-avcisi"
    ],
    "interactions": [
      "ucgen-olusturucu",
      "karsi-ornek"
    ]
  },
  {
    "slug": "es-ve-benzer-ucgenler",
    "title": "Eş ve Benzer Üçgenler Nedir? Benzerlik Oranı Nasıl Bulunur?",
    "seoTitle": "Eş ve Benzer Üçgenler: Benzerlik Oranı (8. Sınıf)",
    "description": "Eş üçgen ile benzer üçgen arasındaki fark nedir? Benzerlik oranı, eksik kenar bulma, çevre ve alan oranı, gölge problemleri. 8. sınıf LGS soruları çözümlü.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.3.3",
      "MAT.8.3.4"
    ],
    "summary": "Karşılıklı bütün kenarları ve açıları eşit olan üçgenler eştir (≅). Karşılıklı açıları eşit, karşılıklı kenarları orantılı olan üçgenler ise benzerdir (∼); kenarların oranına benzerlik oranı denir. Eş üçgenler, benzerlik oranı 1 olan benzer",
    "tools": [
      "dinamikucgen"
    ],
    "games": [
      "kopru-muhendisi"
    ],
    "interactions": [
      "ucgen-olusturucu",
      "karsi-ornek"
    ]
  },
  {
    "slug": "silindir",
    "title": "Silindirin Yüzey Alanı ve Hacmi Nasıl Hesaplanır?",
    "seoTitle": "Silindirin Hacmi ve Yüzey Alanı Formülü (8. Sınıf)",
    "description": "Silindirin açınımı, yüzey alanı (2πr² + 2πrh) ve hacmi (πr²h) nasıl bulunur? Prizma, piramit ve koni açınımları. 8. sınıf LGS silindir soruları çözümlü.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.4.1",
      "MAT.8.4.2",
      "MAT.8.4.3"
    ],
    "summary": "Silindirin hacmi taban alanı ile yüksekliğin çarpımıdır: V = π × r² × h. Yüzey alanı iki taban dairesi ile yanal yüzün toplamıdır: A = 2πr² + 2πrh. Yarıçapı 3 cm, yüksekliği 10 cm olan silindirin hacmi π = 3 için 270 cm³, yüzey alanı 234 cm",
    "tools": [
      "nets"
    ],
    "games": [
      "kristal-magarasi"
    ],
    "interactions": [
      "acinim-bulmacasi",
      "hacim-insaati"
    ]
  },
  {
    "slug": "koordinat-sistemi",
    "title": "Koordinat Sistemi Nedir? Nokta Nasıl Gösterilir?",
    "seoTitle": "Koordinat Sistemi: Eksenler, Sıralı İkili, Bölgeler",
    "description": "Koordinat sistemi nedir? x ve y ekseni, orijin, sıralı ikili, bölgeler ve doğrusal ilişkilerin tablo ile grafiği. 8. sınıf LGS soruları çözümlü.",
    "grades": [
      8
    ],
    "outcomes": [
      "MAT.8.2.1",
      "MAT.8.2.2"
    ],
    "summary": "Koordinat sistemi, birbirini 0 noktasında dik kesen iki sayı doğrusundan oluşur: yatay olan x ekseni, dikey olan y eksenidir. Düzlemdeki her nokta (x, y) sıralı ikilisiyle gösterilir; A(3, −2) noktası orijinden 3 birim sağda ve 2 birim aşağ",
    "tools": [
      "coordinate",
      "grafiklab"
    ],
    "games": [
      "gemiler",
      "trafik-simulatoru",
      "makine"
    ],
    "interactions": [
      "dogrusal-iliski"
    ]
  }
]
