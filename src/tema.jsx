// Herkese açık sayfaların teması. Her sayfa yüklenişinde temalardan biri rastgele seçilir (bir önceki ziyarettekinden
// farklı); site içinde gezinirken değişmez. Giriş ekranında temanın hareketli sahnesi oynar (src/sahne, renkleri kapi.css);
// öteki sayfalarda temalar aynı iskeleti (TemaKahraman, TemaKutu, üye penceresi) farklı malzemeler gibi giydirir. Her
// temanın biçimi src/temalar/<ad>.css'te, ortak iskelet styles.css'te:
//   katedral: renkli camlı gotik katedral                            okyanus: derin deniz, denizanaları
//   lav:      lav ırmaklı mağara                                     firtina: fırtınalı denizde fener
//   sato:     mum ışıklı şato salonu (bu beşinin ortak biçimi temalar/dunyalar.css'te)
//   gazete:   mürekkep logo, çift çizgiler, sütunlar                 duvar:   beton duvarda yırtık afişler
//   bilet:    delikli, koçanlı bilet
//   pul:      zarf, posta pulu, damga                                varak:   siyah karton üstünde altın yaldız
//   harita:    eş yükselti çizgileri, rota, iğne                    vhs:    kaset kapağı şeritleri, ekran çizgileri
//   fanzin:    fotokopi, fosforlu kalem, zımba                       emaye:  vidalı emaye tabela
//   vitrin:    camda altın varak yazı, yansıma
//   neon:      ıslak tuğla duvarda neon tabela                      piksel: 8-bit oyun ekranı, köşeli bulutlar
//   plan:      mavi teknik çizim, ölçü okları, antet                tebesir: ahşap çerçeveli kara tahta
//   terminal:  yeşil fosforlu ekran, tarama çizgileri
//   uzay:   yıldızlar, halkalı gezegen, gemi ekranı
//   katman: kat kat kesilmiş kâğıt manzara
//   kar:    kış gecesi, yağan kar, karlı pencere
//   synthwave: dilimli güneş, neon ızgara                           matrix: kod yağmuru
//   siber:     yağmurlu neon şehir, asit sarısı                     gelecek: hologram halkaları, petek ızgara
// Bütün temalar koyudur: açık zeminli tema eklenmez (beyaz ekran istenmiyor).
//
// Seçim index.html'deki küçük betikte, sayfa çizilmeden önce yapılır ve kökteki data-tema'ya yazılır; temaların bütün
// biçimi (renkler dahil) html[data-tema=...] altındadır ve tek CSS paketinde gelir. Böylece sunucunun hazırladığı HTML
// bile ilk karede doğru temayla görünür. Bu listeyi değiştirirsen index.html'dekini de değiştir.
// Denemek için: ?tema=gazete
export const TEMALAR = ['katedral', 'okyanus', 'lav', 'firtina', 'sato', 'gazete', 'duvar', 'bilet', 'pul', 'varak', 'harita', 'vhs', 'fanzin', 'emaye', 'vitrin', 'neon', 'piksel', 'plan', 'tebesir', 'terminal', 'uzay', 'katman', 'kar', 'synthwave', 'matrix', 'siber', 'gelecek'];
const SON = 'vulu.tema.son';

/** index.html'deki betik çalışmadıysa (ör. engellendiyse) seçimi burada yapar. */
export function temaHazirla() {
    const kok = document.documentElement;
    if (TEMALAR.includes(kok.dataset.tema)) return;
    let son = null;
    try { son = localStorage.getItem(SON); } catch { /* gizli pencere */ }
    const adaylar = TEMALAR.filter(t => t !== son);
    const secim = adaylar[Math.floor(Math.random() * adaylar.length)];
    try { localStorage.setItem(SON, secim); } catch { /* gizli pencere */ }
    kok.dataset.tema = secim;
}

/** Eski çağrılar için: renkler artık CSS'te (html[data-tema]) tanımlı, satır içi değişken gerekmez. */
export function temaDegiskenleri() {
    return undefined;
}

/**
 * Temanın arka planı. Her temada aynı süs öğeleri vardır (s1–s5 ve kâğıt dokusu); neye dönüşecekleri (baskı bloğu, gazete çizgisi, eski afiş
 * parçası...) temanın CSS'inden gelir.
 */
export function TemaArkaPlan({ karartma = true }) {
    return (
        <>
            <div className="tema-arka" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="s4" /><i className="s5" /><i className="kagit" /></div>
            {karartma && <div className="tema-karartma" aria-hidden="true" />}
        </>
    );
}

/** Uygulama sayfalarının üst bölümü: arka plan temadan, solda başlık ve indirme, sağda görsel. */
export function TemaKahraman({ sol, sag }) {
    return (
        <section className="tema-kahraman">
            <TemaArkaPlan />
            <div className="tema-ust" aria-hidden="true" />
            <div className="tema-kahraman-ic">
                <div className="tema-kahraman-sol">{sol}</div>
                <div className="tema-kahraman-sag">{sag}</div>
            </div>
        </section>
    );
}

/** Giriş, kayıt, doğrulama ve 404: temanın arka planı üstünde ortalanmış bir kart. */
export function TemaKutu({ children }) {
    return (
        <section className="tema-kutu">
            <TemaArkaPlan karartma={false} />
            <div className="tema-ust" aria-hidden="true" />
            <div className="wrap auth">{children}</div>
        </section>
    );
}

/** Temanın çerçevesinde (fotoğraf, baskı, afiş) bir ekran görüntüsü; yazi verilirse altına not düşülür. */
export function TemaGorsel({ src, alt, width, height, yazi }) {
    return (
        <figure className="tema-gorsel foto">
            <img src={src} alt={alt} width={width} height={height} />
            {yazi && <figcaption>{yazi}</figcaption>}
        </figure>
    );
}
