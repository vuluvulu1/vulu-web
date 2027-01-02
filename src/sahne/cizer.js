// Sahneleri çizen döngü (sahneler.js). Yavaş ekran kartında çözünürlük kendiliğinden düşer.
import { SAHNELER } from './sahneler.js';

const ORTAK = `precision highp float;
uniform vec2 boyut, fare; uniform float t, giris, isik; 
#define en (boyut.x/boyut.y)
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
float h2(vec2 p){ p = fract(p*vec2(.1031,.1130)); p += dot(p, p.yx+33.33); return fract((p.x+p.y)*p.x*7.31+p.y*3.17); }
float gur(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
mat2 don(float a){ float c = cos(a), s = sin(a); return mat2(c,-s,s,c); }
vec3 don3(float a, vec3 v){ v.xy = don(a)*v.xy; return v; }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a*gur(p); p = mat2(1.6,1.2,-1.2,1.6)*p+3.1; a *= .5; } return s; }
float sivri(float x){ float i = floor(x), f = fract(x); return mix(h1(i),h1(i+1.),f); }
float kutu(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
vec3 renk3(float h, vec3 a, vec3 b, vec3 c){ return h < .34 ? a : (h < .67 ? b : c); }
vec3 yildiz(vec2 p, float esik){ vec2 q = p*46.+200., i = floor(q), f = fract(q)-.5; float h = h2(i); vec2 o = (vec2(h2(i+5.),h2(i+11.))-.5)*.7; float d = length(f-o); return vec3(.85,.90,1.)*step(esik-.06,h)*smoothstep(.10,.0,d)*(.55+.45*sin(t*(1.+2.*h2(i+2.))+h*700.)); }
`;
const SON = `
void main(){
    vec2 p = (2.*gl_FragCoord.xy-boyut)/boyut.y;
    vec3 c = max(sahne(p + fare*vec2(.02,.014)), 0.);
    // Yazının ve formun arkası sakinleşir; yazdıkça ve girişte sahne aydınlanır
    float dar = smoothstep(1.3,.7,en);
    float yazi = exp(-dot((p-vec2(0.,.28))*vec2(mix(1.05,.9,dar),2.2),(p-vec2(0.,.28))*vec2(mix(1.05,.9,dar),2.2)));
    float form = smoothstep(1.25,.45,length((p-vec2(0.,mix(-.42,-.30,dar)))*vec2(mix(1.05,.5,dar),mix(1.75,1.45,dar))));
    c *= (1.-mix(.30,.0,giris)*yazi)*(1.-mix(.40,.05,giris)*form);
    c *= 1.-.55*smoothstep(-.80,-.95,p.y)*(1.-giris);   // alt satır
    c *= .90+.14*isik+.30*giris;
    c = pow(c, vec3(.80))*1.08; c = c*(1.+c*.18)/(1.+c*.36);
    c *= 1.-.22*smoothstep(.9,2.2,length(p*vec2(.75,1.)));
    c += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.;
    gl_FragColor = vec4(c,1.);
}`;

/** Sahneyi tuvale çizmeye başlar. WebGL yoksa null döner; arkadaki düz renk kalır. resim: sahnenin dokusu (yalnızca şato). */
export function sahneCiz(tuval, ad, resimYolu) {
    const gl = tuval.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl || !SAHNELER[ad]) return null;
    const program = gl.createProgram();
    for (const [tur, kod] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, ORTAK + SAHNELER[ad] + SON]]) {
        const s = gl.createShader(tur);
        gl.shaderSource(s, kod);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(`${ad}: ${gl.getShaderInfoLog(s)}`); return null; }
        gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(`${ad}: ${gl.getProgramInfoLog(program)}`); return null; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(['boyut', 'fare', 't', 'giris', 'isik', 'resimBoy'].map(k => [k, gl.getUniformLocation(program, k)]));

    let hareketsiz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let kare = 0, olcek = 1, son = 0, yavas = 0, sure = 6 + Math.random() * 20, hazir = !resimYolu, kapali = false;
    const hedef = { giris: 0, isik: 0, x: 0, y: 0 }, simdi = { ...hedef };

    function boyutla() {
        const uzun = Math.max(tuval.clientWidth, tuval.clientHeight, 1);
        const k = Math.min(window.devicePixelRatio || 1, 1600 / uzun, 1.5) * olcek;
        tuval.width = Math.max(1, Math.round(tuval.clientWidth * k));
        tuval.height = Math.max(1, Math.round(tuval.clientHeight * k));
        gl.viewport(0, 0, tuval.width, tuval.height);
    }
    function boya() {
        if (!hazir) return;
        gl.uniform2f(u.boyut, tuval.width, tuval.height);
        gl.uniform2f(u.fare, simdi.x, simdi.y);
        gl.uniform1f(u.t, sure);
        gl.uniform1f(u.giris, simdi.giris);
        gl.uniform1f(u.isik, simdi.isik);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        tuval.dataset.hazir = '';
    }
    function dongu(ms) {
        if (kapali) return;
        kare = requestAnimationFrame(dongu);
        const gecen = ms - son;
        if (gecen < 14) return;
        son = ms;
        const dt = Math.min(gecen, 60) / 1000;
        // Kareler gecikiyorsa önce çözünürlük düşer; en düşükte bile ağırsa sahne tek kare olarak durur
        yavas = gecen > 36 && gecen < 2000 ? yavas + (gecen > 120 ? 5 : 1) : Math.max(0, yavas - .5);
        if (yavas > 20) {
            yavas = 0;
            if (olcek > .42) { olcek *= gecen > 120 ? .55 : .78; boyutla(); }
            else if (gecen > 90) { hareketsiz = true; cancelAnimationFrame(kare); boya(); return; }
        }
        for (const k in hedef) simdi[k] += (hedef[k] - simdi[k]) * Math.min(1, dt * (k === 'giris' ? 1.8 : 3));
        sure += dt * (1 + simdi.giris * 3.5);   // girişte sahne hızlanır
        boya();
    }
    const olc = new ResizeObserver(() => { boyutla(); boya(); });
    olc.observe(tuval);
    if (resimYolu) {
        const img = new Image();
        img.onload = () => {
            if (kapali) return;
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
            gl.uniform2f(u.resimBoy, img.width, img.height);
            hazir = true;
            boya();
        };
        img.src = resimYolu;
    }
    // Telefonda arka plana geçince ekran kartı bağlamı düşebilir: tuval gizlenir, düz zemin kalır
    tuval.addEventListener('webglcontextlost', () => { delete tuval.dataset.hazir; kapali = true; cancelAnimationFrame(kare); });
    const izle = e => { hedef.x = e.clientX / window.innerWidth * 2 - 1; hedef.y = 1 - e.clientY / window.innerHeight * 2; };
    if (!hareketsiz) {
        window.addEventListener('pointermove', izle, { passive: true });
        kare = requestAnimationFrame(dongu);
    }
    return {
        isik: v => { hedef.isik = v; if (hareketsiz) { simdi.isik = v; boya(); } },
        gir: () => { hedef.giris = 1; if (hareketsiz) { simdi.giris = 1; boya(); } },
        kapat: () => { kapali = true; cancelAnimationFrame(kare); olc.disconnect(); window.removeEventListener('pointermove', izle); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
    };
}
