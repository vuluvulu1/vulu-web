import { useState } from 'react';
import Icon from './icons.jsx';

/** Bana ulaşmak için Discord kullanıcı adı; Discord'da adla açılan bir profil bağlantısı olmadığı için tıklayınca kopyalanır. */
const DISCORD_NAME = 'vuluvulu';

function DiscordContact() {
    const [copied, setCopied] = useState(false);
    async function copy() {
        try { await navigator.clipboard.writeText(DISCORD_NAME); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* izin yok */ }
    }
    return (
        <button type="button" onClick={copy} title="Discord kullanıcı adını kopyala">
            Discord: <b>{DISCORD_NAME}</b>
            <Icon name={copied ? 'check' : 'copy'} size={13} />
            {copied && <span className="sr-only" role="status">Kopyalandı</span>}
        </button>
    );
}

/** Herkese açık sayfaların en altındaki tek satır. */
export function AltSatir() {
    return (
        <footer className="alt-satir">
            <span>© {new Date().getFullYear()} vulu</span>
            <a href="https://github.com/vuluvulu1" target="_blank" rel="noreferrer">GitHub</a>
            <DiscordContact />
            <span>Mojang ya da Microsoft ile bağlantılı değildir.</span>
        </footer>
    );
}
