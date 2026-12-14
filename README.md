# Disk Scheduling Simulator

FCFS, SSTF ve SCAN disk zamanlama algoritmalarını karşılaştıran C programı (İşletim Sistemleri dersi projesi).

## Özellikler
- **FCFS** (First Come First Served)
- **SSTF** (Shortest Seek Time First)
- **SCAN** (Asansör algoritması, yukarı/aşağı yön seçimi)
- Her algoritma için kafa hareket sırası ve toplam hareket miktarı
- En iyi sonucu veren algoritmanın belirlenmesi

## Derleme ve Çalıştırma
Windows'ta Dev-C++ (`C:\Dev-Cpp`) kuruluysa:
```
derle_calistir.bat
```
Herhangi bir GCC ile:
```
gcc disk_scheduling.c -o disk_scheduling
./disk_scheduling
```

## Kullanım
Program sırasıyla şunları ister: disk boyutu, istek sayısı (1-100), istekler, başlangıç konumu ve SCAN yönü (1: yukarı, 0: aşağı).
