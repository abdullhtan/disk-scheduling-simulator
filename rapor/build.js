const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, ImageRun, BorderStyle, LevelFormat, PageBreak, Footer, PageNumber, TableOfContents,
} = require('docx');

const SRC = 'C:/Users/abdul/OneDrive/Desktop/isletim sistemi proje/disk_scheduling.c';
const OUT_DIR = process.argv[2];
const NAME = process.argv[3] || 'GrupX Rapor';
const srcLines = fs.readFileSync(SRC, 'utf8').replace(/\r/g, '').split('\n');
const lines = (a, b) => srcLines.slice(a - 1, b).map((t, i) => ({ n: a + i, t }));

// ---------------- CONTENT ----------------
const C = [];
const h1 = t => C.push({ k: 'h1', t });
const h2 = t => C.push({ k: 'h2', t });
const p = (...runs) => C.push({ k: 'p', runs });
const code = (a, b) => C.push({ k: 'code', l: lines(a, b) });
const raw = (arr) => C.push({ k: 'code', l: arr.map(t => ({ n: null, t })) });
const ul = items => C.push({ k: 'ul', items });
const table = (head, rows, widths) => C.push({ k: 'table', head, rows, widths });
const cap = t => C.push({ k: 'cap', t });
const B = t => ({ b: true, t });
const M = t => ({ m: true, t });

h1('1. Giriş');
h2('1.1 Disk Sisteminin Mantığı');
p('Sabit disk (HDD), üst üste dizilmiş ve sürekli dönen manyetik plakalardan oluşur. Her plakanın yüzeyi iç içe halkalara, yani ', B('izlere (track)'), ' ayrılır. Bütün plakalarda aynı hizada bulunan izlerin oluşturduğu yapıya ', B('silindir (cylinder)'), ' denir. Veri, bir kola bağlı ', B('okuma/yazma kafası'), ' ile okunur; kafa diskin dışından içine doğru ileri geri hareket ederek istenen silindire gider.');
p('Bir disk isteğinin karşılanma süresi üç parçadan oluşur:');
ul([
  [B('Arama süresi (seek time): '), 'Kafanın istenen silindire gitmesi için geçen süre.'],
  [B('Dönme gecikmesi (rotational latency): '), 'İstenen sektörün dönerek kafanın altına gelmesi için geçen süre.'],
  [B('Aktarım süresi (transfer time): '), 'Verinin okunması veya yazılması için geçen süre.'],
]);
p('Bu üçü içinde en uzun süren genellikle arama süresidir. Arama süresi de kafanın kaç silindir yol aldığıyla doğru orantılıdır.');
h2('1.2 Disk Zamanlama Neden Gerekli?');
p('Çok programlı bir sistemde aynı anda birçok süreç diske erişmek ister. İşletim sistemi bu istekleri bir ', B('kuyrukta'), ' bekletir ve hangisinin önce karşılanacağına karar verir. Bu kararı veren yönteme ', B('disk zamanlama algoritması'), ' denir. Amaç, kafanın toplam hareket miktarını (toplam arama mesafesini) azaltmak, böylece ortalama bekleme süresini düşürüp diskten alınan verimi artırmaktır.');

h1('2. Projenin Amacı ve Kapsamı');
p('Bu projede, en çok bilinen üç disk zamanlama algoritmasını aynı istek kuyruğu üzerinde çalıştıran ve sonuçlarını karşılaştıran bir simülatör C dilinde yazılmıştır. Program:');
ul([
  ['Kullanıcıdan disk boyutunu, istek sayısını, istekleri, kafanın başlangıç konumunu ve SCAN yönünü alır,'],
  ['FCFS, SSTF ve SCAN algoritmalarını sırayla çalıştırır,'],
  ['Her algoritma için kafanın gittiği silindir sırasını ve toplam kafa hareketini ekrana yazar,'],
  ['En az kafa hareketi yapan algoritmayı “en iyi” olarak gösterir.'],
]);
p('Proje dosyaları: ', M('disk_scheduling.c'), ' (programın kaynak kodu), ', M('derle_calistir.bat'), ' (Windows’ta derleyip çalıştıran betik) ve ', M('README.md'), ' (kısa açıklama).');

h1('3. Kullanılan Algoritmalar');
h2('3.1 FCFS (First Come First Served – İlk Gelen İlk Hizmet Alır)');
p('İstekler kuyruğa geliş sırasına göre karşılanır. Uygulaması en kolay ve en adil algoritmadır; hiçbir istek sonsuza kadar beklemez. Ancak kafanın konumu hiç dikkate alınmadığı için kafa diskin bir ucundan öbür ucuna gereksiz yere gidip gelebilir ve toplam hareket büyük olur.');
h2('3.2 SSTF (Shortest Seek Time First – En Kısa Arama Süresi Önce)');
p('Her adımda, kafanın o anki konumuna en yakın bekleyen istek seçilir. Toplam hareket genellikle FCFS’ten çok daha azdır. Dezavantajı, kafaya uzak kalan isteklerin yakına sürekli yeni istek gelirse uzun süre bekleyebilmesidir. Bu duruma ', B('açlık (starvation)'), ' denir.');
h2('3.3 SCAN (Asansör Algoritması)');
p('Kafa seçilen yönde diskin sonuna kadar ilerler ve yol üzerindeki bütün istekleri karşılar. Sona ulaşınca yön değiştirir ve geri dönerken kalan istekleri karşılar. Bir binada katlar arasında gidip gelen asansöre benzediği için bu adı almıştır. Her istek en geç iki geçişte karşılandığından açlık oluşmaz ve bekleme süreleri daha dengelidir.');

h1('4. Kodların Açıklanması');
p('Bu bölümde ', M('disk_scheduling.c'), ' dosyası baştan sona bloklar halinde verilmiş ve her bloğun ne yaptığı açıklanmıştır. Kodun solundaki sayılar dosyadaki satır numaralarıdır.');

h2('4.1 Kütüphaneler ve Global Değişkenler');
code(1, 5);
p(M('stdio.h'), ' ekrana yazma (', M('printf'), ') ve klavyeden okuma (', M('scanf'), ') için; ', M('stdlib.h'), ' ise mutlak değer (', M('abs'), ') ve ', M('system'), ' fonksiyonları için eklenmiştir. Değişkenler global tanımlanmıştır; böylece bütün fonksiyonlar parametre almadan bu verilere ulaşabilir:');
table(['Değişken', 'Anlamı'], [
  ['istek[100]', 'Kullanıcının girdiği istekler (en fazla 100 tane)'],
  ['n', 'İstek sayısı'],
  ['bas', 'Kafanın başlangıç konumu'],
  ['disk', 'Disk boyutu (silindirler 0 ile disk-1 arasıdır)'],
  ['yon', 'SCAN yönü: 1 = yukarı, 0 = aşağı'],
  ['sira[110]', 'Kafanın gittiği konumların sırası (sonuç dizisi)'],
  ['k', 'sira dizisindeki eleman sayısı'],
], [2400, 6626]);
p(M('sira'), ' dizisi 110 elemanlıdır, çünkü 100 isteğin yanında başlangıç konumu ve SCAN’de eklenen disk ucu da bu diziye yazılır.');

h2('4.2 Toplam Kafa Hareketinin Hesaplanması');
code(7, 13);
p(M('mesafe_hesapla'), ' fonksiyonu ', M('sira'), ' dizisindeki ardışık iki konum arasındaki farkın mutlak değerini alır ve bunları toplar. Örneğin kafa 53’ten 98’e giderse |98 − 53| = 45 silindir yol almış olur. Üç algoritma da sonucunu ', M('sira'), ' dizisine yazdığı için hepsinin toplam hareketi bu tek fonksiyonla hesaplanır.');

h2('4.3 Sonuçların Ekrana Yazdırılması');
code(15, 25);
p(M('yazdir'), ' fonksiyonu parametre olarak algoritmanın adını alır. Önce adı, ardından kafanın gittiği konumları aralarına “->” koyarak yazar. Son elemandan sonra ok konmaması için ', M('i != k - 1'), ' kontrolü yapılır. En sonda ', M('mesafe_hesapla'), ' çağrılarak toplam hareket gösterilir.');

h2('4.4 FCFS Fonksiyonu');
code(27, 34);
p('FCFS’te herhangi bir seçim yapılmaz. ', M('k'), ' sıfırlanır, dizinin ilk elemanına başlangıç konumu yazılır, ardından istekler girildikleri sırayla ', M('sira'), ' dizisine kopyalanır. ', M('sira[k++] = ...'), ' ifadesi değeri dizinin ', M('k'), '. hücresine yazar ve ', M('k'), '’yı bir artırır; bu kalıp diğer fonksiyonlarda da kullanılmıştır.');

h2('4.5 SSTF Fonksiyonu');
code(36, 54);
p('SSTF’te hangi isteğin daha önce karşılandığını tutmak için ', M('bitti'), ' dizisi kullanılır; başta bütün elemanları 0’dır. ', M('konum'), ' değişkeni kafanın o anki yerini gösterir.');
ul([
  ['Dıştaki döngü ', M('n'), ' kez döner; her turda bir istek karşılanır.'],
  ['İçteki döngü karşılanmamış (', M('bitti[i] == 0'), ') istekleri tek tek gezer ve ', M('konum'), '’a en yakın olanın indisini ', M('secilen'), ' değişkenine kaydeder. ', M('secilen == -1'), ' kontrolü, ilk bulunan isteğin karşılaştırma yapılmadan seçilmesini sağlar.'],
  ['Seçilen istek “bitti” olarak işaretlenir, kafa oraya taşınır (', M('konum = istek[secilen]'), ') ve konum ', M('sira'), ' dizisine eklenir.'],
]);
p('Karşılaştırmada ', M('<'), ' kullanıldığı için iki istek eşit uzaklıktaysa listede önce gelen seçilir.');

h2('4.6 SCAN Fonksiyonu');
p('SCAN fonksiyonu üç adımda çalışır: istekleri sıralama, başlangıç noktasını bulma ve seçilen yönde tarama.');
p(B('a) İsteklerin kopyalanması ve sıralanması:'));
code(56, 71);
p('Orijinal ', M('istek'), ' dizisi bozulmasın diye istekler önce ', M('s'), ' dizisine kopyalanır. Ardından bu dizi ', B('kabarcık sıralaması (bubble sort)'), ' ile küçükten büyüğe sıralanır: yan yana iki eleman yanlış sıradaysa ', M('t'), ' geçici değişkeni yardımıyla yer değiştirilir. Kafa diski sırayla taradığı için isteklerin sıralı olması gerekir.');
p(B('b) Başlangıç noktasının bulunması:'));
code(73, 75);
p(M('orta'), ', sıralı dizide başlangıç konumundan küçük olmayan ilk isteğin indisidir. Böylece dizi iki parçaya ayrılır: ', M('orta'), '’nın solundakiler kafanın altında (küçük silindirler), ', M('orta'), ' ve sağındakiler kafanın üstünde (büyük silindirler) kalır.');
p(B('c) Seçilen yönde tarama:'));
code(77, 97);
p('Önce başlangıç konumu ', M('sira'), '’ya eklenir. Sonra yöne göre iki durum vardır:');
ul([
  [B('Yukarı (yon = 1): '), 'Kafa önce ', M('orta'), '’dan başlayarak büyük istekleri artan sırada karşılar. Altta bekleyen istek varsa (', M('orta > 0'), ') diskin sonu olan ', M('disk - 1'), ' silindirine kadar gider, sonra geri dönerek küçük istekleri azalan sırada karşılar.'],
  [B('Aşağı (yon = 0): '), 'Kafa önce küçük istekleri azalan sırada karşılar. Üstte istek kaldıysa diskin başı olan 0. silindire kadar iner, ardından büyük istekleri artan sırada karşılar.'],
]);
p('Son karşılanan istek zaten diskin ucundaysa (', M('sira[k - 1] != disk - 1'), ' veya ', M('!= 0'), ' kontrolü) uç ikinci kez eklenmez. Dönüş yönünde hiç istek yoksa kafa ucuna kadar gitmez; bu da gereksiz hareketi önler.');

h2('4.7 Main Fonksiyonu');
p(B('a) Kullanıcıdan verilerin alınması:'));
code(99, 119);
p('Program sırasıyla disk boyutunu, istek sayısını, istekleri, başlangıç konumunu ve SCAN yönünü ister. İstek sayısı 1–100 aralığında değilse hata mesajı verilip program sonlandırılır; böylece 100 elemanlı dizilerin dışına taşılması engellenir.');
p(B('b) Algoritmaların çalıştırılması:'));
code(121, 131);
p('Her algoritma çalıştırılınca ', M('sira'), ' dizisini kendi sonucuyla doldurur. Hemen ardından ', M('yazdir'), ' ile sonuç ekrana basılır ve toplam hareket ', M('m1'), ', ', M('m2'), ', ', M('m3'), ' değişkenlerine kaydedilir. Kaydetmek gerekir, çünkü bir sonraki algoritma ', M('sira'), ' dizisinin üzerine yazar.');
p(B('c) Karşılaştırma ve en iyi algoritmanın seçilmesi:'));
code(133, 143);
p('Üç toplam hareket yan yana yazdırılır ve en küçüğü bulunur. Önce FCFS’in diğer ikisinden küçük veya eşit olup olmadığına bakılır; değilse SSTF ile SCAN karşılaştırılır. Eşitlik durumunda listede önce gelen algoritma seçilir. ', M('system("pause")'), ' komutu Windows’ta konsol penceresinin hemen kapanmasını önler.');

h2('4.8 Derleme Betiği (derle_calistir.bat)');
p('Program Dev-C++ ile birlikte gelen GCC derleyicisiyle derlenir. ', M('derle_calistir.bat'), ' dosyası önce ', M('gcc -c'), ' ile kaynak kodu nesne dosyasına (', M('.o'), ') çevirir, ardından bağlayıcıyı (', M('ld.exe'), ') doğrudan çağırarak ', M('disk_scheduling.exe'), ' dosyasını oluşturur ve programı çalıştırır. Bağlayıcının doğrudan çağrılmasının sebebi, eski Dev-C++ sürümündeki ', M('collect2'), ' aracının Windows 11’de çökmesidir. GCC kurulu herhangi bir sistemde program şu komutla da derlenebilir:');
raw(['gcc disk_scheduling.c -o disk_scheduling']);

h1('5. Örnek Çalıştırma');
p('Program aşağıdaki girdilerle çalıştırılmıştır:');
table(['Girdi', 'Değer'], [
  ['Disk boyutu', '200 (silindirler 0–199)'],
  ['İstek sayısı', '8'],
  ['İstekler', '98, 183, 37, 122, 14, 124, 65, 67'],
  ['Başlangıç konumu', '53'],
  ['SCAN yönü', '1 (yukarı)'],
], [3000, 6026]);
p('Programın ürettiği çıktı:');
raw([
  'FCFS: 53 -> 98 -> 183 -> 37 -> 122 -> 14 -> 124 -> 65 -> 67',
  'Toplam hareket: 640',
  '',
  'SSTF: 53 -> 65 -> 67 -> 37 -> 14 -> 98 -> 122 -> 124 -> 183',
  'Toplam hareket: 236',
  '',
  'SCAN: 53 -> 65 -> 67 -> 98 -> 122 -> 124 -> 183 -> 199 -> 37 -> 14',
  'Toplam hareket: 331',
  '',
  'FCFS: 640  SSTF: 236  SCAN: 331',
  'En iyi: SSTF',
]);
p('Sonuçların elle doğrulanması:');
table(['Algoritma', 'Adım adım hareket', 'Toplam'], [
  ['FCFS', '45 + 85 + 146 + 85 + 108 + 110 + 59 + 2', '640'],
  ['SSTF', '12 + 2 + 30 + 23 + 84 + 24 + 2 + 59', '236'],
  ['SCAN', '12 + 2 + 31 + 24 + 2 + 59 + 16 + 162 + 23', '331'],
], [1600, 6026, 1400]);
p('Elle yapılan hesap programın çıktısıyla aynıdır. FCFS’te kafa 183’ten 37’ye, 122’den 14’e gibi uzun sıçramalar yaptığı için toplam hareket en yüksektir. SSTF her adımda en yakın isteği seçtiğinden en iyi sonucu vermiştir. SCAN ise yukarı yönde diskin sonu olan 199’a kadar gidip geri döndüğü için SSTF’ten biraz daha fazla hareket etmiş, ancak FCFS’e göre yaklaşık yarı yarıya iyileşme sağlamıştır.');

h1('6. Sonuç');
p('Bu projede FCFS, SSTF ve SCAN disk zamanlama algoritmaları C dilinde gerçeklenmiş ve aynı istek kuyruğu üzerinde karşılaştırılmıştır. Örnek çalıştırmada SSTF 236, SCAN 331, FCFS ise 640 silindirlik toplam kafa hareketi yapmıştır. Buna göre:');
ul([
  [B('FCFS'), ' basit ve adildir, ancak kafa konumunu dikkate almadığı için en verimsiz algoritmadır.'],
  [B('SSTF'), ' toplam hareketi en aza indirmeye en yakın sonucu verir, fakat uzaktaki istekler açlık yaşayabilir.'],
  [B('SCAN'), ' SSTF’e yakın bir performans gösterirken her isteğin belirli bir süre içinde karşılanmasını garanti eder. Bu yüzden gerçek sistemlerde SCAN ve türevleri (C-SCAN, LOOK) sıkça tercih edilir.'],
]);
p('Simülatör, girdiler değiştirilerek farklı senaryoların denenmesine imkân verir ve hangi algoritmanın hangi durumda daha iyi olduğunu somut olarak gösterir.');

h1('Kaynaklar');
ul([
  ['Silberschatz, A., Galvin, P. B., Gagne, G. ', { i: true, t: 'Operating System Concepts' }, ', 10th Edition, Wiley, 2018. (Bölüm 11: Mass-Storage Structure)'],
  ['Tanenbaum, A. S., Bos, H. ', { i: true, t: 'Modern Operating Systems' }, ', 4th Edition, Pearson, 2014.'],
]);

// ---------------- COVER ----------------
const cover = {
  uni: 'MARMARA ÜNİVERSİTESİ',
  fac: '',
  course: 'İŞLETİM SİSTEMLERİ',
  kind: 'DÖNEM PROJESİ RAPORU',
  title: 'Disk Zamanlama Algoritmaları Simülatörü',
  sub: '(FCFS, SSTF ve SCAN)',
  group: 'Grup No: 3',
  members: [['Abdullah Tan', '170424031'], ['Ömer Kerem Çataklı', '170424015'], ['Muhammet Ali Yalçın', '170424048']],
  teacher: '',
  date: 'Aralık 2026',
};

// ---------------- DOCX ----------------
const FONT = 'Times New Roman', MONO = 'Consolas';
const runOf = (r, extra = {}) => typeof r === 'string'
  ? new TextRun({ text: r, font: FONT, size: 24, ...extra })
  : new TextRun({ text: r.t, bold: r.b, italics: r.i, font: r.m ? MONO : FONT, size: r.m ? 21 : 24, ...extra });
const border = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const borders = { top: border, bottom: border, left: border, right: border };
const TW = 9026;
const cellP = (t, bold) => new Paragraph({ spacing: { before: 40, after: 40, line: 276 }, children: [new TextRun({ text: t, font: FONT, size: 22, bold })] });

const docChildren = [];
const ctr = (t, size, bold, after = 120) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after, line: 276 }, children: [new TextRun({ text: t, font: FONT, size, bold })] });
docChildren.push(
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new ImageRun({ type: 'png', data: fs.readFileSync(path.join(__dirname, 'logo_seal.png')), transformation: { width: 130, height: 130 } })] }),
  ctr('T.C.', 28, true), ctr(cover.uni, 28, true), ctr(' ', 26, false, 1600),
  ctr(cover.course, 32, true), ctr(cover.kind, 28, true, 800),
  ctr(cover.title, 36, true), ctr(cover.sub, 28, false, 1200),
  ctr(cover.group, 26, true, 240),
  new Table({
    width: { size: 6000, type: WidthType.DXA }, columnWidths: [3600, 2400], alignment: AlignmentType.CENTER,
    rows: [['Ad Soyad', 'Öğrenci No'], ...cover.members].map((r, i) => new TableRow({
      children: r.map((t, j) => new TableCell({
        borders, width: { size: j ? 2400 : 3600, type: WidthType.DXA },
        shading: i === 0 ? { fill: 'D9D9D9', type: ShadingType.CLEAR, color: 'auto' } : undefined,
        margins: { left: 120, right: 120 },
        children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 60 }, children: [new TextRun({ text: t, font: FONT, size: 24, bold: i === 0 })] })],
      })),
    })),
  }),
  new Paragraph({ children: [new PageBreak()] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 }, children: [new TextRun({ text: 'İÇİNDEKİLER', font: FONT, size: 28, bold: true })] }),
  new TableOfContents('İçindekiler', { hyperlink: true, headingStyleRange: '1-2' }),
  new Paragraph({ children: [new PageBreak()] }),
);

let firstH1 = true;
for (const it of C) {
  if (it.k === 'h1') {
    docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: !firstH1 && (it.t === 'Kaynaklar') , children: [new TextRun(it.t)] }));
    firstH1 = false;
  } else if (it.k === 'h2') docChildren.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(it.t)] }));
  else if (it.k === 'p') docChildren.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 360 }, keepNext: (it.runs.length === 1 && (it.runs[0].b || String(it.runs[0]).endsWith(':'))), children: it.runs.map(r => runOf(r)) }));
  else if (it.k === 'ul') for (const item of it.items) docChildren.push(new Paragraph({ numbering: { reference: 'bul', level: 0 }, alignment: AlignmentType.JUSTIFIED, spacing: { after: 60, line: 360 }, children: item.map(r => runOf(r)) }));
  else if (it.k === 'code') {
    const w = Math.max(...it.l.map(x => (x.n ? 4 : 0) + x.t.length));
    it.l.forEach((x, i) => docChildren.push(new Paragraph({
      shading: { fill: 'F2F2F2', type: ShadingType.CLEAR, color: 'auto' },
      border: { left: { style: BorderStyle.SINGLE, size: 18, color: '7F7F7F', space: 6 } },
      indent: { left: 200 }, keepLines: true, keepNext: i < it.l.length - 1,
      spacing: { before: i === 0 ? 120 : 0, after: i === it.l.length - 1 ? 200 : 0, line: 240 },
      children: [
        ...(x.n ? [new TextRun({ text: String(x.n).padStart(3, ' ') + '  ', font: MONO, size: 18, color: '808080' })] : []),
        new TextRun({ text: x.t || ' ', font: MONO, size: 19 }),
      ],
    })));
  } else if (it.k === 'table') {
    docChildren.push(new Table({
      width: { size: it.widths.reduce((a, b) => a + b), type: WidthType.DXA }, columnWidths: it.widths,
      rows: [it.head, ...it.rows].map((r, i) => new TableRow({
        cantSplit: true,
        children: r.map((t, j) => new TableCell({
          borders, width: { size: it.widths[j], type: WidthType.DXA }, margins: { left: 100, right: 100 },
          shading: i === 0 ? { fill: 'D9D9D9', type: ShadingType.CLEAR, color: 'auto' } : undefined,
          children: [cellP(t, i === 0)],
        })),
      })),
    }));
    docChildren.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
  }
}

const doc = new Document({
  creator: 'Grup 3', title: 'Disk Zamanlama Algoritmaları Simülatörü',
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 28, bold: true }, paragraph: { spacing: { before: 360, after: 180 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [{ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1418, bottom: 1418, left: 1418, right: 1418 } }, titlePage: true },
    footers: {
      default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 22 })] })] }),
      first: new Footer({ children: [] }),
    },
    children: docChildren,
  }],
});

// ---------------- HTML (for PDF) ----------------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const hrun = r => typeof r === 'string' ? esc(r) : (r.m ? `<code>${esc(r.t)}</code>` : r.b ? `<b>${esc(r.t)}</b>` : r.i ? `<i>${esc(r.t)}</i>` : esc(r.t));
const slug = t => 'h' + t.replace(/[^0-9a-zA-Z]/g, '');
let body = `<section class="cover">
<img class="logo" src="data:image/png;base64,${fs.readFileSync(path.join(__dirname, 'logo_seal.png')).toString('base64')}">
<div class="c28 b">T.C.</div><div class="c28 b">${cover.uni}</div><div class="c26">${cover.fac}</div>
<div class="gap"></div><div class="c32 b">${cover.course}</div><div class="c28 b">${cover.kind}</div>
<div class="gap2"></div><div class="c36 b">${cover.title}</div><div class="c28">${cover.sub}</div>
<div class="gap2"></div><div class="c26 b">${cover.group}</div>
<table class="mem"><tr><th>Ad Soyad</th><th>Öğrenci No</th></tr>${cover.members.map(m => `<tr><td>${m[0]}</td><td>${m[1]}</td></tr>`).join('')}</table>
<div class="gap"></div></section>
<section class="toc"><h1 class="tc">İÇİNDEKİLER</h1>${C.filter(x => x.k === 'h1' || x.k === 'h2').map(x => `<div class="${x.k === 'h1' ? 't1' : 't2'}"><span>${esc(x.t)}</span><span class="dots"></span><span class="pg" data-for="${slug(x.t)}"></span></div>`).join('')}</section>`;
firstH1 = true;
for (const it of C) {
  if (it.k === 'h1') { body += `<h1 id="${slug(it.t)}" class="${!firstH1 && (it.t === 'Kaynaklar') ? 'pb' : ''}">${esc(it.t)}</h1>`; firstH1 = false; }
  else if (it.k === 'h2') body += `<h2 id="${slug(it.t)}">${esc(it.t)}</h2>`;
  else if (it.k === 'p') body += `<p class="${(it.runs.length === 1 && (it.runs[0].b || String(it.runs[0]).endsWith(':'))) ? 'kn' : ''}">${it.runs.map(hrun).join('')}</p>`;
  else if (it.k === 'ul') body += `<ul>${it.items.map(i => `<li>${i.map(hrun).join('')}</li>`).join('')}</ul>`;
  else if (it.k === 'code') body += `<pre>${it.l.map(x => (x.n ? `<span class="ln">${String(x.n).padStart(3, ' ')}  </span>` : '') + esc(x.t)).join('\n')}</pre>`;
  else if (it.k === 'table') body += `<table class="t"><tr>${it.head.map((h, j) => `<th style="width:${(it.widths[j] / 9026 * 100).toFixed(1)}%">${esc(h)}</th>`).join('')}</tr>${it.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
}
const html = `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>${NAME}</title><style>
@page{size:A4;margin:2.5cm}
body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.5;margin:0;color:#000}
.cover{text-align:center;line-height:1.3;break-after:page;padding-top:0.3cm}
.c28{font-size:14pt;margin-bottom:6pt}.c26{font-size:13pt}.c32{font-size:16pt;margin-bottom:6pt}.c36{font-size:18pt;margin-bottom:6pt}.b{font-weight:bold}
.logo{width:3.4cm;height:3.4cm;margin-bottom:10pt}.gap{height:2.2cm}.gap2{height:1.6cm}
.mem{margin:12pt auto 0;border-collapse:collapse;width:10.6cm}.mem th,.mem td{border:1px solid #808080;padding:3pt 6pt;text-align:center}.mem th{background:#d9d9d9}
.toc{break-after:page}.tc{text-align:center;font-size:14pt}
.t1,.t2{display:flex;align-items:baseline;line-height:1.7}.t1{font-weight:bold}.t2{padding-left:1.2em}.dots{flex:1;border-bottom:1px dotted #000;margin:0 4pt}
h1{font-size:14pt;margin:18pt 0 9pt;break-after:avoid}h1.pb{break-before:page}
h2{font-size:12pt;margin:12pt 0 6pt;break-after:avoid}
p{text-align:justify;margin:0 0 6pt}p.kn{break-after:avoid;margin-bottom:0}
ul{margin:0 0 6pt;padding-left:36pt}li{text-align:justify;margin-bottom:3pt}
code{font-family:Consolas,monospace;font-size:10.5pt}
pre{font-family:Consolas,monospace;font-size:9.5pt;line-height:1.2;background:#f2f2f2;border-left:3px solid #7f7f7f;padding:6pt 8pt;margin:6pt 0 10pt 0;break-inside:avoid;white-space:pre-wrap}
.ln{color:#808080;font-size:9pt}
table.t{border-collapse:collapse;width:100%;margin:6pt 0 10pt;font-size:11pt;line-height:1.3;break-inside:avoid}table.t th,table.t td{border:1px solid #808080;padding:3pt 5pt;text-align:left}table.t th{background:#d9d9d9}
</style></head><body>${body}</body></html>`;

fs.writeFileSync(path.join(OUT_DIR, 'rapor.html'), html);
Packer.toBuffer(doc).then(buf => { fs.writeFileSync(path.join(OUT_DIR, NAME + '.docx'), buf); console.log('ok'); });
