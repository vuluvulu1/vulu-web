import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GITHUB_DOWNLOAD_URL, LINUX_INSTALL_COMMAND, LINUX_SETUP_FILE, asset, isLinuxDesktop, latestRelease } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ReleaseNotes, formatDate } from '../components.jsx';
import { GirisFormu, useGiris } from '../Giris.jsx';
import { useIndir } from '../Indir.jsx';
import Icon from '../icons.jsx';
import { TemaGorsel, TemaKahraman } from '../tema.jsx';
import Wordmark from '../Wordmark.jsx';

/** Launcher sayfası: herkes görür; indirme ve sürüm notları yalnızca üyeye açılır, ziyaretçi aynı yerde giriş yapar. Arka plan o an açık olan temadan gelir. */
export default function Launcher() {
    const uye = useAuth().status === 'in';
    const giris = useGiris();
    const { indir, busy, hata } = useIndir();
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
                    {!uye ? <>
                        <p className="t-meta">Windows ve Linux · İndirmek için giriş yap</p>
                        <GirisFormu giris={giris} />
                        <p className={'t-not' + (giris.msg?.error ? ' hata' : '')} role={giris.msg?.error ? 'alert' : 'status'}>
                            {giris.msg?.text || <>Yalnızca vulu üyelerine açık. <Link to="/kayit">Katılma isteği gönder</Link></>}
                        </p>
                    </> : linux ? <>
                        <button type="button" className="btn-altin" onClick={() => indir('linux')} disabled={busy}><Icon name="download" size={20} /> Linux için indir</button>
                        <p className="t-meta">{tag} · Linux (x86_64)</p>
                        <p className="t-not">Terminalde tek satırla kur: <code>{LINUX_INSTALL_COMMAND}</code></p>
                        <p className="t-not">Ya da indirilen dosyayı çalıştırılabilir yapıp (<code>chmod +x {LINUX_SETUP_FILE}</code>) aç; kurulum penceresi açılır.</p>
                        <p className="t-not">İndirme takılırsa <a href={GITHUB_DOWNLOAD_URL}>GitHub</a> · <button type="button" className="t-link" onClick={() => indir('windows')} disabled={busy}>Windows için indir</button></p>
                    </> : <>
                        <button type="button" className="btn-altin" onClick={() => indir('windows')} disabled={busy}><Icon name="windows" size={20} /> Windows için indir</button>
                        <p className="t-meta">{tag} · Windows 10 ve 11</p>
                        <p className="t-not">SmartScreen uyarırsa Ek bilgi → Yine de çalıştır · İndirme takılırsa <a href={GITHUB_DOWNLOAD_URL}>GitHub</a> · <button type="button" className="t-link" onClick={() => indir('linux')} disabled={busy}>Linux için indir</button></p>
                    </>}
                    {hata && <p className="status error" role="alert">{hata}</p>}
                </>}
                sag={<TemaGorsel src={asset('img/launcher-0.32.webp')} alt="vulu Launcher'ın Oyna ekranı" width="1280" height="800" yazi={release ? `Oyna ekranı, ${release.tag}` : 'Oyna ekranı'} />}
            />
            {uye && release?.notes && (
                <div className="t-govde">
                    <section className="t-blok">
                        <h2>Son sürüm</h2>
                        <div>
                            <p className="t-meta"><span>{release.tag}</span> · {formatDate(release.publishedAt)}</p>
                            <ReleaseNotes text={release.notes} />
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}
