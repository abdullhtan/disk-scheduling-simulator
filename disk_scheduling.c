#include <stdio.h>
#include <stdlib.h>

int istek[100], n, bas, disk, yon;
int sira[110], k;

int mesafe_hesapla()
{
    int i, toplam = 0;
    for (i = 0; i < k - 1; i++)
        toplam += abs(sira[i + 1] - sira[i]);
    return toplam;
}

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

void fcfs()
{
    int i;
    k = 0;
    sira[k++] = bas;
    for (i = 0; i < n; i++)
        sira[k++] = istek[i];
}

void sstf()
{
    int bitti[100] = {0};
    int i, j, secilen, konum = bas;
    k = 0;
    sira[k++] = bas;
    for (j = 0; j < n; j++) {
        secilen = -1;
        for (i = 0; i < n; i++) {
            if (bitti[i] == 1)
                continue;
            if (secilen == -1 || abs(istek[i] - konum) < abs(istek[secilen] - konum))
                secilen = i;
        }
        bitti[secilen] = 1;
        konum = istek[secilen];
        sira[k++] = konum;
    }
}

void scan()
{
    int s[100], i, j, t, orta;
    k = 0;

    for (i = 0; i < n; i++)
        s[i] = istek[i];

    // bubble sort
    for (i = 0; i < n - 1; i++)
        for (j = 0; j < n - 1 - i; j++)
            if (s[j] > s[j + 1]) {
                t = s[j];
                s[j] = s[j + 1];
                s[j + 1] = t;
            }

    orta = 0;
    while (orta < n && s[orta] < bas)
        orta++;

    sira[k++] = bas;
    if (yon == 1) {
        for (i = orta; i < n; i++)
            sira[k++] = s[i];
        if (orta > 0) {
            if (sira[k - 1] != disk - 1)
                sira[k++] = disk - 1;
            for (i = orta - 1; i >= 0; i--)
                sira[k++] = s[i];
        }
    } else {
        for (i = orta - 1; i >= 0; i--)
            sira[k++] = s[i];
        if (orta < n) {
            if (sira[k - 1] != 0)
                sira[k++] = 0;
            for (i = orta; i < n; i++)
                sira[k++] = s[i];
        }
    }
}

int main()
{
    int i, m1, m2, m3;

    printf("Disk boyutu: ");
    scanf("%d", &disk);
    printf("Istek sayisi: ");
    scanf("%d", &n);
    if (n < 1 || n > 100) {
        printf("Istek sayisi 1-100 arasi olmali\n");
        return 0;
    }

    for (i = 0; i < n; i++) {
        printf("%d. istek: ", i + 1);
        scanf("%d", &istek[i]);
    }
    printf("Baslangic konumu: ");
    scanf("%d", &bas);
    printf("SCAN yonu (1: yukari, 0: asagi): ");
    scanf("%d", &yon);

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
    if (m1 <= m2 && m1 <= m3)
        printf("En iyi: FCFS\n");
    else if (m2 <= m3)
        printf("En iyi: SSTF\n");
    else
        printf("En iyi: SCAN\n");

    system("pause");
    return 0;
}
