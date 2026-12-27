import { useEffect, useState } from 'react';
import { DOWNLOAD_URL, GITHUB_DOWNLOAD_URL, LINUX_DOWNLOAD_URL, LINUX_GITHUB_DOWNLOAD_URL, LINUX_INSTALL_COMMAND, LINUX_SETUP_FILE, asset, isLinuxDesktop, latestRelease } from '../api.js';
import { ReleaseNotes, formatDate } from '../components.jsx';
import Icon from '../icons.jsx';
import { PRODUCTS } from '../products.js';
import { TemaGorsel, TemaKahraman } from '../tema.jsx';
import AracKarti from '../AracKarti.jsx';
import Wordmark from '../Wordmark.jsx';

/** Launcher sayfası: indirme, son sürüm notları ve diğer araçlar. Arka plan o an açık olan temadan gelir. */
export default function Launcher() {
    const [release, setRelease] = useState(null);
    useEffect(() => { latestRelease().then(setRelease); }, []);
    // Önce Windows gösterilir (sayfa sunucuda da aynı çıksın), tarayıcı Linux derse düğme değişir
    const [linux, setLinux] = useState(false);
    useEffect(() => { setLinux(isLinuxDesktop()); }, []);
    const tag = release ? <span>{release.tag}</span> : 'Son sürüm';

    return (
        <>
            <TemaKahraman
                sol={<>
                    <h1 className="t-logo"><Wordmark parca="tam" /><span className="sr-only">vulu Launcher</span></h1>
                    <p className="t-giris">Minecraft'ı modlu ya da modsuz oynamak için.</p>
                    {linux ? <>
                        <a className="btn-altin" href={LINUX_DOWNLOAD_URL}><Icon name="download" size={20} /> Linux için indir</a>
                        <p className="t-meta">{tag} · Linux (x86_64)</p>
                        <p className="t-not">Terminalde tek satırla kur: <code>{LINUX_INSTALL_COMMAND}</code></p>
                        <p className="t-not">Ya da indirilen dosyayı çalıştırılabilir yapıp (<code>chmod +x {LINUX_SETUP_FILE}</code>) aç; kurulum penceresi açılır.</p>
                        <p className="t-not">İndirme takılırsa <a href={LINUX_GITHUB_DOWNLOAD_URL}>GitHub</a> · <a href={DOWNLOAD_URL}>Windows için indir</a></p>
                    </> : <>
                        <a className="btn-altin" href={DOWNLOAD_URL}><Icon name="windows" size={20} /> Windows için indir</a>
                        <p className="t-meta">{tag} · Windows 10 ve 11</p>
                        <p className="t-not">SmartScreen uyarırsa Ek bilgi → Yine de çalıştır · İndirme takılırsa <a href={GITHUB_DOWNLOAD_URL}>GitHub</a> · <a href={LINUX_DOWNLOAD_URL}>Linux için indir</a></p>
                    </>}
                </>}
                sag={<TemaGorsel src={asset('img/launcher-0.32.webp')} alt="vulu Launcher'ın Oyna ekranı" width="1280" height="800" yazi={release ? `Oyna ekranı, ${release.tag}` : 'Oyna ekranı'} />}
            />
            <div className="t-govde">
                {release?.notes && (
                    <section className="t-blok">
                        <h2>Son sürüm</h2>
                        <div>
                            <p className="t-meta"><span>{release.tag}</span> · {formatDate(release.publishedAt)}</p>
                            <ReleaseNotes text={release.notes} />
                        </div>
                    </section>
                )}
                <section className="t-araclar t-araclar-govde" aria-label="Diğer araçlar">
                    {PRODUCTS.filter(p => p.repo).map(p => <AracKarti key={p.slug} product={p} />)}
                </section>
            </div>
        </>
    );
}
