#include <stdio.h>
#include <stdlib.h>

int istek[100], n, bas, disk, yon;   // istekler, istek sayisi, baslangic, disk boyutu, yon
int sira[110], k;                    // kafanin gittigi sira ve eleman sayisi

// min-max arasinda gecerli bir tam sayi girilene kadar tekrar sorar
int sayi_oku(char *mesaj, int min, int max)
{
    int x, sonuc, c;
    while (1) {
        printf("%s", mesaj);
        sonuc = scanf("%d", &x);
        if (sonuc == EOF) {
            printf("\nGiris sona erdi.\n");
            exit(1);
        }
        // satirin geri kalanini temizle (harf vs. girildiyse)
        while ((c = getchar()) != '\n' && c != EOF)
            ;
        if (sonuc != 1)
            printf("Gecersiz giris, sayi girin.\n");
        else if (x < min || x > max)
            printf("Deger %d-%d arasinda olmali.\n", min, max);
        else
            return x;
    }
}

// siradaki ardisik konumlar arasindaki farklari toplar
int mesafe_hesapla()
{
    int i, toplam = 0;
    for (i = 0; i < k - 1; i++)
        toplam += abs(sira[i + 1] - sira[i]);
    return toplam;
}

// algoritmanin sirasini ve toplam hareketi ekrana basar
void yazdir(char *ad)
{
    int i;
    printf("\n%s: ", ad);
    for (i = 0; i < k; i++) {
        printf("%d", sira[i]);
        if (i != k - 1)
            printf(" -> ");
    }
    printf("\nToplam hareket: %d\n", mesafe_hesapla());
}

// FCFS: istekler geldigi sirayla karsilanir
void fcfs()
{
    int i;
    k = 0;
    sira[k++] = bas;
    for (i = 0; i < n; i++)
        sira[k++] = istek[i];
}

// SSTF: her adimda kafaya en yakin istek secilir
void sstf()
{
    int bitti[100] = {0};
    int i, j, secilen, konum = bas;
    k = 0;
    sira[k++] = bas;
    for (j = 0; j < n; j++) {
        // bitmemis istekler icinde en yakini bul
        secilen = -1;
        for (i = 0; i < n; i++) {
            if (bitti[i] == 1)
                continue;
            if (secilen == -1 || abs(istek[i] - konum) < abs(istek[secilen] - konum))
                secilen = i;
        }
        // secileni bitti isaretle, kafayi oraya tasi
        bitti[secilen] = 1;
        konum = istek[secilen];
        sira[k++] = konum;
    }
}

// SCAN: kafa bir yone gidip o taraftakileri bitirir,
// diger tarafta istek varsa diskin ucuna gidip geri doner
void scan()
{
    int s[100], i, j, t, orta, ust;
    k = 0;

    // orijinal diziyi bozmamak icin kopyasini al
    for (i = 0; i < n; i++)
        s[i] = istek[i];

    // istekleri kucukten buyuge sirala (bubble sort)
    for (i = 0; i < n - 1; i++)
        for (j = 0; j < n - 1 - i; j++)
            if (s[j] > s[j + 1]) {
                t = s[j];
                s[j] = s[j + 1];
                s[j + 1] = t;
            }

    // orta: bas'tan kucuk istek sayisi, ust: bas'tan buyuk ilk istek
    orta = 0;
    while (orta < n && s[orta] < bas)
        orta++;
    ust = orta;

    sira[k++] = bas;
    // bas ile ayni konumdaki istekler hareketsiz, hemen karsilanir
    while (ust < n && s[ust] == bas)
        sira[k++] = s[ust++];

    if (yon == 1) {
        // yukari: once bas'tan buyukler
        for (i = ust; i < n; i++)
            sira[k++] = s[i];
        // asagida istek kaldiysa uca git, sonra geri donup onlari al
        if (orta > 0) {
            if (sira[k - 1] != disk - 1)
                sira[k++] = disk - 1;
            for (i = orta - 1; i >= 0; i--)
                sira[k++] = s[i];
        }
    } else {
        // asagi: once bas'tan kucukler, buyukten kucuge
        for (i = orta - 1; i >= 0; i--)
            sira[k++] = s[i];
        // yukarida istek kaldiysa 0'a in, sonra yukari cik
        if (ust < n) {
            if (sira[k - 1] != 0)
                sira[k++] = 0;
            for (i = ust; i < n; i++)
                sira[k++] = s[i];
        }
    }
}

int main()
{
    int i, m1, m2, m3, enkucuk;
    char mesaj[50];

    disk = sayi_oku("Disk boyutu: ", 1, 1000000);
    n = sayi_oku("Istek sayisi: ", 1, 100);

    for (i = 0; i < n; i++) {
        sprintf(mesaj, "%d. istek: ", i + 1);
        istek[i] = sayi_oku(mesaj, 0, disk - 1);
    }
    bas = sayi_oku("Baslangic konumu: ", 0, disk - 1);
    yon = sayi_oku("SCAN yonu (1: yukari, 0: asagi): ", 0, 1);

    // uc algoritmayi sirayla calistir, mesafeleri sakla
    fcfs();
    yazdir("FCFS");
    m1 = mesafe_hesapla();

    sstf();
    yazdir("SSTF");
    m2 = mesafe_hesapla();

    scan();
    yazdir("SCAN");
    m3 = mesafe_hesapla();

    printf("\nFCFS: %d  SSTF: %d  SCAN: %d\n", m1, m2, m3);
    // esitlik varsa hepsini yaz
    enkucuk = m1;
    if (m2 < enkucuk)
        enkucuk = m2;
    if (m3 < enkucuk)
        enkucuk = m3;
    printf("En iyi:");
    if (m1 == enkucuk)
        printf(" FCFS");
    if (m2 == enkucuk)
        printf(" SSTF");
    if (m3 == enkucuk)
        printf(" SCAN");
    printf(" (%d)\n", enkucuk);

    system("pause");
    return 0;
}
