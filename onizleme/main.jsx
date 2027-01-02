// Önizlemenin girişi: önce sunucunun yerine uydurma veri konur, sonra sitenin kendisi olduğu gibi açılır.
import './sahte.js';
import './serit.css';
import '../src/main.jsx';

const serit = document.createElement('p');
serit.className = 'onizleme-serit';
serit.setAttribute('role', 'note');
document.body.append(serit);

let onceki = null;
function yaz() {
    let girisli = false;
    try { girisli = !!localStorage.getItem('vulu.token'); } catch { /* gizli pencere */ }
    if (girisli === onceki) return;
    onceki = girisli;
    serit.classList.toggle('girisli', girisli);
    const ayrinti = document.createElement('span');
    ayrinti.textContent = girisli ? ': kişiler ve veriler uydurma' : ': herhangi bir ad ve şifreyle gir, gerçek şifreni yazma';
    serit.replaceChildren('Önizleme', ayrinti);
}
yaz();
setInterval(yaz, 500);
