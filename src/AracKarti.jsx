import { Link } from 'react-router-dom';
import { asset } from './api.js';

/** Launcher ve araç sayfalarının altında öteki araçlara götüren kart. */
export default function AracKarti({ product: p }) {
    return (
        <Link to={'/' + p.slug} className="t-arac">
            <img src={asset(p.shot[0])} alt="" width="160" height="100" loading="lazy" style={{ objectPosition: p.slug === 'server-panel' ? 'left top' : 'center top' }} />
            <span className="t-arac-ad">
                <b>{p.short || p.name}</b>
                <span className="mono">{p.platforms}</span>
            </span>
            <span className="t-ok" aria-hidden="true">→</span>
        </Link>
    );
}
