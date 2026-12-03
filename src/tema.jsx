// Herkese açık sayfaların teması. Her sayfa yüklenişinde temalardan biri rastgele seçilir (bir önceki ziyarettekinden
// farklı); site içinde gezinirken değişmez. Temalar aynı "afiş" iskeletini (ana sayfadaki Afis, uygulama sayfalarındaki
// TemaKahraman) farklı basılı işler gibi giydirir:
//   serigrafi: turuncu baskı bloğu, bantla yapıştırılmış fotoğraf (varsayılan; sunucuda hazırlanan HTML de bunu gösterir)
//   gazete:    mürekkep rengi logo, çift çizgiler, sütunlar
//   duvar:     beton duvara yapıştırılmış, kenarları yırtık afişler
//
// Seçim index.html'deki küçük betikte, sayfa çizilmeden önce yapılır ve kökteki data-tema'ya yazılır; temaların bütün
// biçimi (renkler dahil) styles.css'te html[data-tema=...] altındadır. Böylece sunucunun hazırladığı HTML bile ilk
// karede doğru temayla görünür, tema için ayrıca dosya yüklenmez. Bu listeyi değiştirirsen index.html'dekini de değiştir.
// Denemek için: ?tema=gazete
export const TEMALAR = ['serigrafi', 'gazete', 'duvar'];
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
 * Temanın arka planı. Her temada aynı süs öğeleri vardır; neye dönüşecekleri (baskı bloğu, gazete çizgisi, eski afiş
 * parçası...) temanın CSS'inden gelir.
 */
export function TemaArkaPlan({ karartma = true }) {
    return (
        <>
            <div className="tema-arka" aria-hidden="true"><i className="s1" /><i className="s2" /><i className="s3" /><i className="kagit" /></div>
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
