// Giriş ekranının hareketli sahneleri: her tema, ekran kartında çizilen kısa bir gölgelendirici.
// Hepsi aynı imzayı kullanır: vec3 sahne(vec2 p); p.y -1..1, p.x en-boy oranına göre, t saniye.
// Ortak yardımcılar ve çizim döngüsü cizer.js'te. Denemek için: ?tema=neon

// Zeminli ya da duvarlı sahnelerde kullanılan kısa kalıplar:
// kat(...)  ufuk çizgisinin altındaki noktayı yere izdüşürür → (x, derinlik)
export const SAHNELER = {
    // Islak bir geçitte art arda uzayan neon kapılar
    neon: `
vec3 sahne(vec2 p){
    vec3 c = vec3(.018,.006,.030); float yer = -.62;
    float ay = p.y < yer ? 1. : 0.;
    vec2 q = p; if (ay > .5) { q.y = 2.*yer - p.y; q.x += .018*sin(p.y*90.+t*2.)*(yer-p.y); }
    q -= vec2(0.,.06);
    for (int i = 0; i < 12; i++) {
        float z = mod(float(i)*1.0 - t*.35, 12.) + .25, n = floor((float(i)*1.0 - t*.35)/12.);
        float id = float(i) + n*12., s = 1.55/z;
        vec2 b = vec2(1.15,.78)*s; float w = .010*s+.0012;
        float d = abs(kutu(q - vec2(.10*sin(z*.6+t*.15)*(1.-1./z), .02), b, .10*s)) ;
        vec3 r = renk3(h1(id*1.7+.3), vec3(1.,.10,.55), vec3(.10,.75,1.), vec3(.55,.18,1.));
        float tit = h1(id+3.) > .82 ? .55+.45*step(.12, fract(t*1.7+h1(id))*.9) : 1.;
        float sol = exp(-z*.10)*1.15*smoothstep(.25,.9,z)*smoothstep(12.2,10.,z);
        c += r*tit*sol*(1.1*smoothstep(w*1.6, w*.3, d) + .020*s/(d+.016*s) + .03*exp(-d*3.));
        c += vec3(1.)*tit*sol*.7*smoothstep(w*.7, 0., d);
    }
    float sis = fbm(vec2(p.x*1.4+t*.05, p.y*2.-t*.03));
    c += vec3(.16,.03,.20)*sis*exp(-abs(p.y-yer)*2.2);
    if (ay > .5) c *= .42*(.75+.5*gur(vec2(p.x*9./(yer-p.y+.2), 3./(yer-p.y+.02))));
    return c;
}`,
    // Gün batımında akan ızgara, dilimli güneş, dağlar
    synthwave: `
vec3 sahne(vec2 p){
    float u = -.28; vec3 c;
    if (p.y > u) {
        float y = (p.y-u)/1.28;
        c = mix(vec3(.62,.10,.30), vec3(.20,.03,.26), smoothstep(0.,.42,y)); c = mix(c, vec3(.025,.008,.075), smoothstep(.3,1.,y));
        c += yildiz(p*1.1, .985)*smoothstep(.25,.9,y);
        vec2 g = p - vec2(0.,.20); float r = length(g), R = .60;
        float dil = smoothstep(-.02,.02, sin((g.y*26.) - t*1.1) + .35 + g.y*3.4);
        vec3 s = mix(vec3(1.,.12,.46), vec3(1.,.74,.28), smoothstep(-.5,.55,g.y));
        c = mix(c, s, smoothstep(R,R-.008,r)*max(dil, step(.28,g.y)));
        c += vec3(1.,.20,.45)*.30*exp(-max(r-R,0.)*3.4);
        for (int i = 0; i < 2; i++) { float f = float(i); float x = p.x*(1.3+f*.9)+f*7.+t*.006*(1.+f);
            float h = (.10+.34*pow(smoothstep(.15,1.9,abs(p.x)),1.2)*(1.-f*.35))*(.35+1.1*sivri(x*2.2)+.35*sivri(x*6.)); float d = u+h-p.y;
            c = mix(c, mix(vec3(.16,.03,.24),vec3(.055,.012,.12),f) + vec3(.9,.12,.55)*.35*smoothstep(.02,0.,d), smoothstep(0.,.004,d)); }
        c += vec3(1.,.25,.55)*.28*exp(-(p.y-u)*9.);
    } else {
        float z = .34/(u-p.y); vec2 g = vec2(p.x*z*1.25, z + t*.55); vec2 k = abs(fract(g)-.5); float kl = .012+.016*z;
        float l = max(smoothstep(.5-kl*1.6,.5,k.x), smoothstep(.5-kl*2.4,.5,k.y));
        c = mix(vec3(.030,.006,.070), vec3(.42,.06,.26), exp(-(u-p.y)*5.));
        c += vec3(1.,.14,.66)*l*exp(-z*.085)*1.05;
        c += vec3(1.,.45,.30)*.34*exp(-abs(p.x)*2.4)*exp(-(u-p.y)*2.)*(.55+.45*sin(z*16.+t*5.));
    }
    return c;
}`,
    // Kuantum alanı: dalgalanan nokta denizi, ortasında olasılık bulutu ve yörüngeler
    gelecek: `
float dalga(vec2 g){ float a = length(g-vec2(-2.2,5.)), b = length(g-vec2(2.4,6.5)); return (sin(a*2.6-t*1.6)/(1.+a*.35) + sin(b*3.1-t*1.9)/(1.+b*.35))*.5; }
vec3 sahne(vec2 p){
    vec3 c = mix(vec3(.004,.020,.050), vec3(.012,.008,.040), p.y*.5+.5);
    for (int k = 0; k < 2; k++) { float yon = k == 0 ? -1. : 1.; float yy = yon*p.y;
        for (int i = 0; i < 26; i++) {
            float z = 1.3 + float(i)*.36 - mod(t*.16,.36), s = 1./z;
            float cx = p.x/s*1.05, ix = floor(cx/.30+.5), gx = ix*.30;
            float h = dalga(vec2(gx, z+t*.16))*.34; float y = (1.20 - h)*s;
            vec2 d = vec2((cx-gx)*s, yy - y); float r = .0062*s*(1.4+h*3.) + .0012;
            float a = smoothstep(r*1.5, r*.4, length(d)) + .10*r/(length(d)+.004);
            c += mix(vec3(.10,.30,1.), vec3(.25,1.,.95), smoothstep(-.2,.3,h))*a*exp(-z*.16)*(k == 0 ? 1.1 : .55);
        } }
    vec2 q = p - vec2(0.,.12); float r = length(q), a = atan(q.y,q.x);
    float psi = pow(abs(cos(a*2.+t*.25)*sin(r*7.-t*.7)),2.)*exp(-r*2.2)*r*2.4;
    c += mix(vec3(.35,.20,1.),vec3(.1,.8,1.),sin(r*5.-t)*.5+.5)*psi*.75;
    for (int i = 0; i < 4; i++) { float f = float(i); vec2 w = don(f*.79+t*.05)*q; w.y *= 3.1; float d = abs(length(w)-.82)/2.0;
        c += vec3(.30,.75,1.)*(.0016/(d+.0020)); vec2 e = .82*vec2(cos(t*(.7+f*.13)+f*2.), sin(t*(.7+f*.13)+f*2.)/3.1); e = e*don(f*.79+t*.05); c += vec3(.75,.95,1.)*.0006/(dot(q-e,q-e)+.00022); }
    c += vec3(.16,.32,1.)*.10*exp(-r*2.);
    return c;
}`,
    // İki yanında kod akan uzun koridor
    matrix: `
float harf(vec2 g, float s){ vec2 i = floor(g*vec2(5.,7.)), f = fract(g*vec2(5.,7.)); if (i.x < 1. || i.y < 1. || i.x > 3. || i.y > 5.) return 0.; i.x = abs(i.x-2.); float b = step(.42, h2(i+s*17.3)); return b*smoothstep(.0,.16,f.x)*smoothstep(1.,.84,f.x)*smoothstep(0.,.16,f.y)*smoothstep(1.,.84,f.y); }
vec3 kod(vec2 g, float kenar){ vec2 i = floor(g), f = fract(g); float h = h1(i.x*1.31+kenar*9.); float v = 3.+7.*h, L = 16.+18.*h1(i.x+4.); float b = mod(i.y + t*v + h*90., L);
    float a = pow(1.-b/L, 2.2), bas = smoothstep(1.2,0.,b); float s = h2(i+floor(t*(1.+4.*h2(i)))*.37); return (vec3(.08,.95,.30)*a + vec3(.65,1.,.80)*bas*1.3)*harf(f,s) + vec3(.03,.35,.10)*a*.10; }
vec3 sahne(vec2 p){
    p.x += .03*sin(t*.2); vec2 q = p-vec2(0.,-.08); float gen = 1.25, boy = 1.9;
    float zx = gen/max(abs(q.x),.001), zy = (q.y < 0. ? .62 : boy)/max(abs(q.y),.001); float z = min(zx,zy); vec3 c = vec3(0.);
    if (zx < zy) { float n = 7.; vec2 g = vec2((z+t*.35)*n*.8, q.y*z*n*.62); c = kod(g, sign(q.x)); float dik = abs(fract((z+t*.35)*.5)-.5); c *= smoothstep(.0,.05,dik); c += vec3(.05,.5,.18)*smoothstep(.035,.0,dik)*.5; }
    else if (q.y < 0.) { float x = q.x*z, zw = z+t*.35; float yan = (gen-abs(x)); vec2 g = vec2(zw*5.6, -yan*4.4); c = kod(g, sign(x))*.40*exp(-yan*1.1)*(.6+.6*gur(vec2(x*6.,zw*3.))); c += vec3(.02,.20,.07)*.35; c += vec3(.10,.9,.35)*.25*smoothstep(.02,.0,abs(abs(x)-.42)); }
    c *= exp(-z*.13); c += vec3(.05,.55,.20)*.55*exp(-length(q*vec2(1.3,1.))*4.2);
    c += kod(vec2(p.x*26., p.y*15.), 5.)*.05;
    return c*1.15;
}`,
    // Yağmurlu gecede gökdelen kanyonu, asit sarısı ışıklar, hava trafiği
    siber: `
vec3 sahne(vec2 p){
    vec3 sis = mix(vec3(.40,.36,.07), vec3(.050,.050,.075), smoothstep(-.55,.75,p.y)); vec3 c = sis + vec3(.55,.48,.06)*.5*exp(-length(p-vec2(0.,-.25))*2.1);
    for (int i = 11; i >= 0; i--) {
        float k = float(i) - fract(t*.10), id = float(i) + floor(t*.10); if (k < .15) continue;
        float z = .75 + k*.62, s = 1./z; float gor = exp(-k*.20);
        for (int j = 0; j < 2; j++) { float yon = j == 0 ? -1. : 1.; float a = h2(vec2(id,yon)), b = h2(vec2(id+7.,yon)); vec2 q = vec2(p.x*yon, p.y+.12)/s;
            float x0 = .66+.34*a, ust = .75+1.9*b+k*.13; if (q.x < x0 || q.y > ust) continue;
            vec2 g = (q-vec2(x0,0.))*vec2(13.,15.); vec2 hc = floor(g), f = fract(g); float on = step(.74, h2(hc+id*3.1+yon)) ; on *= step(.2, h1(hc.y*1.7+id));
            float pen = smoothstep(.12,.22,f.x)*smoothstep(.88,.78,f.x)*smoothstep(.2,.3,f.y)*smoothstep(.85,.75,f.y); float par = .35+.65*h2(hc+2.3);
            vec3 m = vec3(.020,.022,.032) + mix(vec3(1.,.78,.28),vec3(.45,.85,1.),step(.82,h2(hc*1.3+id)))*on*pen*par*mix(.34,.95,smoothstep(1.,3.2,z));
            float ken = smoothstep(.030,.0,q.x-x0); m += renk3(a, vec3(.95,1.,.10), vec3(1.,.12,.35), vec3(.10,.85,1.))*ken*(step(.45,b))*1.2;
            vec2 r = q - vec2(x0+.16, .35+.7*a); float tb = step(abs(r.x),.075)*step(abs(r.y),.30); float yz = step(.35,h2(vec2(floor(r.x*26.),floor(r.y*22.+floor(t*.7)))+id)); if (b > .35) m = mix(m, renk3(b, vec3(.95,1.,.10), vec3(1.,.10,.40), vec3(.95,1.,.10))*(.25+1.0*yz), tb);
            c = mix(sis, m, gor)*1.; }
        if (i > 1) for (int j = 0; j < 2; j++) { float f = float(j); float x = (fract(h1(id+f*3.)+t*(f<.5?.09:-.07))*2.-1.)*1.5; vec2 q = p - vec2(x*s*1.5, (-.05+.9*h1(id*2.+f))*s-.05); float d = length(q*vec2(.45,1.)); c += (f<.5?vec3(1.,.95,.75):vec3(1.,.12,.10))*(.0028*s/(d+.0035))*gor; }
    }
    if (p.y < -.58) { float d = -.58-p.y; float su = gur(vec2(p.x*5.,p.y*46.+t*1.4)); c = mix(c, c*.30 + mix(vec3(.60,.55,.08),vec3(.75,.08,.28),smoothstep(.2,1.1,p.x))*(.18+.55*su*su)*exp(-d*2.) + vec3(.06,.35,.45)*su*smoothstep(-.3,-1.2,p.x)*.6, smoothstep(0.,.03,d)); }
    vec2 y = vec2(p.x*42.+p.y*3., p.y*2.2+t*3.2); c += vec3(.75,.80,.55)*.16*step(.965,h1(floor(y.x)))*smoothstep(.75,1.,fract(y.y+h1(floor(y.x)*1.7)*9.));
    return c;
}`,
    // Ağır ağır dönen halkalı gezegen, bulutsu, akan yıldızlar
    uzay: `
vec3 sahne(vec2 p){
    vec3 c = vec3(.006,.008,.022); float n = fbm(p*1.1+vec2(t*.008,0.)), m = fbm(p*2.1-vec2(t*.011,3.)+n*1.4);
    c += vec3(.20,.10,.42)*pow(m,2.4)*.95 + vec3(.05,.22,.42)*pow(n,3.)*.95 + vec3(.55,.20,.10)*pow(max(m*n*1.9-.25,0.),2.);
    for (int i = 0; i < 3; i++) { float f = float(i); c += yildiz(p*(1.+f*.7)+vec2(t*.006*(1.+f),f*3.), .975+.007*f)*(1.-f*.22); }
    vec2 o = vec2(.62*min(1.,en/1.5), -.34); vec2 q = don(.38)*(p-o); float R = .62, r = length(q); vec3 L = normalize(vec3(-.75,.50,.38));
    vec2 h = vec2(q.x, q.y*4.2); float hr = length(h); float halka = smoothstep(.80,.83,hr)*smoothstep(1.34,1.30,hr)*(.35+.65*gur(vec2(hr*46.,1.)))*(1.-.85*smoothstep(.012,.0,abs(hr-1.13)-.012));
    vec3 hc = vec3(.95,.74,.52)*halka; hc *= 1.-.9*smoothstep(R,R-.05,length(q-vec2(.45,-.10)))*step(0.,q.y*-1.+.2);
    if (r < R) { vec3 N = vec3(q, sqrt(R*R-r*r))/R; float d = max(dot(N,don3(.38,L)),0.); float y = N.y*6.; float b = fbm(vec2(y*1.3+.35*fbm(vec2(N.x*2.+t*.05,y*1.4)), 2.)); vec3 g = mix(vec3(.62,.24,.10), vec3(1.,.74,.45), smoothstep(.25,.75,b)); g = mix(g, vec3(.80,.42,.22), smoothstep(.4,.6,gur(vec2(y*3.,7.)))*.5);
        c = g*(d*1.15+.012) + vec3(.35,.55,1.)*.30*pow(1.-N.z,3.)*(d+.1); c *= smoothstep(R,R-.006,r)*.999+.001; if (q.y < 0.) c = mix(c, hc, halka*.92); }
    else { c += vec3(1.,.55,.28)*.09*exp(-(r-R)*7.)*max(0.,dot(normalize(q),vec2(-.6,.6))+.3); c = mix(c, hc, halka*.92); }
    return c;
}`,
    // Fosforlu ekranda akan sırtlar
    terminal: `
vec3 sahne(vec2 p){
    vec3 c = vec3(.004,.018,.008); float ust = -9.;
    for (int i = 0; i < 22; i++) { float k = float(i) + fract(t*.35), id = float(i) - floor(t*.35); float f = k/22.; float y0 = mix(-1.15,.46,pow(f,.72)); float s = mix(1.,.34,f);
        float x = p.x/s; float zarf = exp(-x*x*.55); float h = (fbm(vec2(x*2.6+id*5.3, id*1.7+t*.05))*.9 + .25*gur(vec2(x*11.,id*3.)))*zarf*.62*s + .012*sin(x*30.+t*3.+id)*s;
        float y = y0+h; float d = p.y-y; float l = (.0028*s+.0012)/(abs(d)+.0016); if (p.y > ust) c += vec3(.16,1.,.38)*min(l,1.5)*mix(1.05,.22,f)*smoothstep(0.,.1,1.-f)*step(ust,p.y); ust = max(ust,y); }
    float tar = .86+.14*sin(p.y*540.); c *= tar; c += vec3(.05,.45,.16)*.10*exp(-abs(fract(p.y*.5+.5+t*.07)-.5)*26.);
    c += vec3(.04,.30,.12)*.28*exp(-length(p)*1.3); return c;
}`,
    // Kuzey ışığı altında karlı çam ormanı
    kar: `
float cam(vec2 q, float h){ float y = q.y/h; if (y < 0. || y > 1.) return 0.; float w = (1.-y)*.30*(.55+.45*fract(-y*6.+.02))*h; return smoothstep(.006,0.,abs(q.x)-w); }
vec3 sahne(vec2 p){
    vec3 c = mix(vec3(.10,.17,.36), vec3(.012,.022,.075), smoothstep(-.5,.9,p.y)); c += yildiz(p*1.2,.982)*smoothstep(-.1,.6,p.y);
    for (int i = 0; i < 3; i++) { float f = float(i); float x = p.x*.9+f*1.7; float y = .34+.16*f+.20*sin(x*1.1+t*.07+f)+.10*fbm(vec2(x*2.2-t*.05,f*4.)); float d = p.y-y; float per = .45+.55*gur(vec2(x*16.+t*.3,f)); c += mix(vec3(.10,.95,.55),vec3(.45,.30,1.),smoothstep(0.,.5,d))*smoothstep(-.03,.03,d)*exp(-max(d,0.)*4.2)*per*.42; }
    vec2 a = p-vec2(-en*.58,.60); c += vec3(.85,.92,1.)*(smoothstep(.095,.088,length(a))*(.85+.15*fbm(p*14.)) + .05/(length(a)+.16));
    for (int i = 0; i < 5; i++) { float f = float(i); float s = 1.+f*.55, x = p.x/s*3.2+t*.010*(5.-f)*0.+f*3.7; float yer = -.16-f*.155+.07*sin(p.x*1.3/s*2.+f*2.); vec3 m = mix(vec3(.085,.15,.32), vec3(.012,.025,.065), f/4.);
        float g = 0.; for (int j = -1; j < 2; j++) { float id = floor(x)+float(j); float h = (.42+.38*h1(id+f*11.)); g = max(g, cam(vec2(x-id-.5-.25*h1(id*3.+f), (p.y-yer)/s*3.2/1.15+.02), h*1.6)); }
        vec3 kr = mix(m, vec3(.62,.75,1.)*(.22+.16*(4.-f)/4.), smoothstep(.02,-.02,p.y-yer)); c = mix(c, m, g*step(yer-.02,p.y)); c = mix(c, kr*(1.-.25*smoothstep(0.,-.5,p.y-yer)), smoothstep(.003,-.003,p.y-yer)); }
    for (int i = 0; i < 6; i++) { float f = float(i), s = 3.5+f*2.2; vec2 q = p*s*.8+vec2(t*.10*(f-2.)+.25*sin(t*.5+p.y*2.+f), t*(.95+.10*f)); vec2 id = floor(q), g = fract(q)-.5; vec2 o = .32*(vec2(h2(id),h2(id+9.))-.5); c += vec3(.9,.95,1.)*smoothstep(.055,.01,length(g-o))*step(.45,h2(id+3.))*(.95-f*.10); }
    return c;
}`,
    // Yükseklik eğrileriyle yaşayan bir arazi
    harita: `
float yuk(vec2 q){ return fbm(q*.55+vec2(0.,t*.02))*1.25+.25*fbm(q*1.7+4.); }
vec3 sahne(vec2 p){
    float u = .52; vec3 c = mix(vec3(.20,.10,.035),vec3(.030,.018,.012),smoothstep(.0,.6,p.y-u+.1)); 
    if (p.y < u+.16) { float z0 = 0.; float h = 0.; vec2 q = vec2(0.); float y = u-p.y;
        float z = .95/(max(y,-.1)+.16); for (int i = 0; i < 5; i++) { q = vec2(p.x*z*1.1, z*1.7+t*.10); h = yuk(q); z = (.95-.55*(h-.6))/(max(y,-.1)+.16); }
        float e = h*13.; float fw = .035+.018*z; float l = smoothstep(fw,0.,abs(fract(e)-.5)-.5+fw*1.); l = smoothstep(.5-fw*2.,.5,abs(fract(e)-.5)); float kal = step(.9,fract(e/5.+.1)); float eg = yuk(q+vec2(.06,.05))-h;
        vec3 z1 = mix(vec3(.045,.058,.040), vec3(.24,.145,.060), smoothstep(.45,1.15,h)); z1 = mix(vec3(.018,.050,.062), z1, smoothstep(.44,.47,h)); z1 *= 1.-eg*6.; z1 += vec3(1.,.72,.32)*l*(.30+.45*kal);
        vec2 g = abs(fract(q*.5)-.5); z1 += vec3(.8,.6,.35)*.10*max(smoothstep(.49,.5,g.x),smoothstep(.485,.5,g.y)); 
        float rx = .55*sin(q.y*.9)+.25*sin(q.y*2.1+1.); float d = abs(q.x-rx); z1 += vec3(1.,.28,.06)*smoothstep(.045,.020,d)*step(.35,fract(q.y*3.-t*.5))*1.3; c = mix(z1, c, smoothstep(2.6,6.2,z)); }
    vec2 w = p-vec2(en*.70,.56); float r = length(w), a = atan(w.y,w.x)+.25*sin(t*.3); vec2 pw = abs(don(.25*sin(t*.3))*w); float yl = smoothstep(.0,.005,.21-pw.x*6.-pw.y)+smoothstep(.0,.005,.21-pw.y*6.-pw.x); vec2 pk = abs(don(.785)*pw); yl = max(min(yl,1.), .5*(smoothstep(0.,.005,.125-pk.x*4.-pk.y)+smoothstep(0.,.005,.125-pk.y*4.-pk.x))); c += vec3(.95,.66,.30)*(smoothstep(.004,0.,abs(r-.23))+smoothstep(.003,0.,abs(r-.25))+yl*.75*step(r,.235))*.8;
    return c;
}`,
    // Baskı noktalarından dalgalar: dönen merdaneden çıkan gazete kâğıdı
    gazete: `
vec3 sahne(vec2 p){
    float k = p.x*.5+.35*sin(p.y*1.4+t*.22)+.22*sin(p.x*1.7-t*.17); float y = p.y*1.3+.5*sin(p.x*1.1+t*.2); float h = .5+.5*sin(y*3.+k*2.5+.8*sin(k*3.+t*.15)); float gol = pow(h,1.5)*.9+.04; gol *= .62+.38*smoothstep(1.7,.2,length(p*vec2(.7,1.)));
    vec2 q = don(.42)*p*44.; vec2 f = fract(q)-.5; float r = sqrt(gol)*.72; float n = smoothstep(r,r-.13,length(f)); 
    vec3 kag = vec3(.74,.68,.57), mur = vec3(.030,.027,.025); vec3 c = mix(mur, kag, n*.80); c *= .55+.5*h; 
    float su = p.x*3.2+.25*sin(y*2.); float sut = abs(fract(su)-.5); float sat = step(.35,fract(y*17.+t*.35)); float met = step(.10,sut*1.)*step(.20,h2(vec2(floor(su*9.),floor(y*17.+t*.35)))); c = mix(c, mur*1.3, .34*sat*met*smoothstep(.35,.8,h)*step(.0,1.));
    c = mix(c, vec3(.92,.42,.10)*(.35+.6*h), smoothstep(.012,.006,abs(p.y-.62-.06*sin(p.x*1.1+t*.2)))*.0);
    return c*.95;
}`,
    // Kara tahtada tebeşirle kendini çizen geometri
    tebesir: `
vec3 sahne(vec2 p){
    float toz = fbm(p*vec2(1.3,3.)+vec2(t*.01,0.)); vec3 c = vec3(.050,.098,.078)*(.70+.75*toz); c += vec3(.20,.26,.22)*.22*pow(fbm(p*vec2(.9,5.)+9.),2.);
    float gr = .45+.75*h2(floor(p*340.)); float gz = gur(p*120.); float T = 0.; vec3 R = vec3(0.);
    for (int i = 0; i < 3; i++) { float f = float(i); vec2 o = i == 0 ? vec2(0.,.12) : (i == 1 ? vec2(-en*.72,-.42) : vec2(en*.74,.34)); float s = i == 0 ? .92 : .46; vec2 q = (p-o)/s; float r = length(q), a = atan(q.y,q.x); float n = 5.+f*2., dv = t*(.06+.03*f)*(f == 1. ? -1. : 1.); float l = 0.; float w = .006/s;
        l += smoothstep(w*1.6,w*.3,abs(r-1.)); l += smoothstep(w*1.6,w*.3,abs(r-.965))*.5; for (int j = 0; j < 3; j++) { float g = float(j); float k = cos(floor(.5+(a+dv+g*.4)/(6.2832/n))*(6.2832/n)-(a+dv+g*.4))*r; l += smoothstep(w*1.5,w*.3,abs(k-cos(3.1416/n)*(.98-g*.17))); } l += smoothstep(w*1.5,w*.3,abs(r-.45-.10*cos((a-dv*2.)*n))); l += .6*smoothstep(w*1.3,w*.3,abs(sin((a+dv)*n*.5))*r)*step(r,.96)*step(.32,r);
        float ciz = smoothstep(.0,.06,fract(t*.030+f*.37)*1.5-fract((a+3.1416)/6.2832+.1*f)); vec3 rk = i == 0 ? vec3(.90,.93,.88) : (i == 1 ? vec3(.96,.82,.36) : vec3(.96,.62,.68)); R += rk*min(l,1.2)*(.22+.78*ciz)*(i == 0 ? .50 : .72); }
    c += R*gr*smoothstep(.12,.55,gz+.22);
    for (int i = 0; i < 4; i++) { float f = float(i); float y = -.78+.0*f; float x = p.x*3.+f*2.; float d = abs(p.y-(-.72+.05*f*0.)-.16*sin(x*1.3+t*.5+f*1.57)*exp(-abs(p.x)*.3)); c += vec3(.55,.72,.68)*smoothstep(.006,.001,d)*gr*.42*(1.-f*.15); }
    for (int i = 0; i < 24; i++) { float f = float(i); vec2 o = vec2((h1(f*1.3)*2.-1.)*en+.05*sin(t*.4+f), 1.-2.*fract(h1(f*2.1)+t*.018*(1.+h1(f)))); float d = length(p-o); c += vec3(.8,.9,.85)*.00008/(d*d+.00012); }
    return c;
}`,
    // Mavi planda dönerek yükselen tel kafes kule
    plan: `
float cizgi(vec2 p, vec2 a, vec2 b){ vec2 q = p-a, d = b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)); }
vec2 izd(vec3 q){ float z = 4.6+q.z; return vec2(q.x, q.y-.35)*2.35/z; }
vec3 sahne(vec2 p){
    vec3 c = mix(vec3(.030,.135,.31),vec3(.012,.060,.165),smoothstep(0.,1.7,length(p-vec2(0.,.1)))); vec2 g = abs(fract(p*5.)-.5), k = abs(fract(p*25.)-.5); c += vec3(.35,.60,.95)*(.10*max(smoothstep(.485,.5,g.x),smoothstep(.485,.5,g.y))+.045*max(smoothstep(.45,.5,k.x),smoothstep(.45,.5,k.y)));
    float L = 0., M = 0.; for (int i = 0; i < 9; i++) { float f = float(i); float y = -2.0+f*.55, s = 1.25-.085*f+.10*sin(f*1.3+t*.3), a = t*.14+f*.10; float y2 = y+.55, s2 = 1.25-.085*(f+1.)+.10*sin((f+1.)*1.3+t*.3), a2 = a+.10;
        for (int j = 0; j < 4; j++) { float w = float(j)*1.5708; vec3 A = vec3(s*cos(a+w),y,s*sin(a+w)), B = vec3(s*cos(a+w+1.5708),y,s*sin(a+w+1.5708)), D = vec3(s2*cos(a2+w),y2,s2*sin(a2+w)); float on = .45+.55*smoothstep(1.,-1.,A.z+B.z); vec2 pa = izd(A), pb = izd(B), pd = izd(D); float d = cizgi(p,pa,pb); L = max(L, smoothstep(.0052,.0014,d)*on); if (i < 8) { d = cizgi(p,pa,pd); L = max(L, smoothstep(.0052,.0014,d)*on); d = cizgi(p,pb,pd); M = max(M, smoothstep(.0035,.0008,d)*on); } } }
    c += vec3(.82,.92,1.)*L*.80 + vec3(.55,.78,1.)*M*.34;
    for (int i = 0; i < 2; i++) { float s = i == 0 ? -1. : 1.; vec2 q = (p-vec2(s*en*.72,i == 0 ? -.38 : .42)); float r = length(q), a = atan(q.y,q.x)+t*.18*s; float dis = .25+.022*smoothstep(-.25,.25,sin(a*14.)); float l = smoothstep(.0045,.001,abs(r-dis))+smoothstep(.004,.001,abs(r-.17))+smoothstep(.004,.001,abs(r-.055)); l += smoothstep(.003,.0008,min(abs(q.x),abs(q.y)))*step(r,.36)*step(.3,fract(r*26.)); c += vec3(.80,.92,1.)*l*.55; }
    vec2 o = vec2(.0,.0); c += vec3(1.,.80,.36)*(smoothstep(.0035,.001,abs(p.y+.80))*step(abs(p.x),.95*min(1.,en))*.6); return c;
}`,
    // Yağmurlu camın ardında şehrin sıcak ışıkları
    vitrin: `
vec3 bokeh(vec2 p){ vec3 c = mix(vec3(.060,.026,.012),vec3(.012,.008,.012),smoothstep(-.8,.9,p.y)); for (int i = 0; i < 34; i++) { float f = float(i); float s = .045+.13*pow(h1(f*1.9),2.); vec2 o = vec2(mod(h1(f)*5.+t*.022*(h1(f*5.)-.5)*3.,2.)-1., (h1(f*2.7)*1.5-.85)); o.x *= en*1.1; float d = length(p-o); vec3 r = renk3(h1(f*3.3), vec3(1.,.55,.16), vec3(1.,.78,.40), vec3(.95,.22,.10)); if (h1(f*9.1) > .86) r = vec3(.25,.60,.75); float par = .55+.45*sin(t*(.3+h1(f)*.6)+f*2.); c += r*(smoothstep(s,s*.90,d)*(.16+.20*smoothstep(s*.55,s,d))+.02*exp(-d*6.))*par; } return c; }
vec3 sahne(vec2 p){
    vec2 ofs = vec2(0.); float iz = 0.; for (int i = 0; i < 3; i++) { float f = float(i), s = 5.+f*4.; vec2 q = p*s*vec2(1.,.55); float id = floor(q.x); q.y += t*(.12+.16*h1(id+f*7.))*(1.+.3*f)+h1(id*3.+f)*9.; float iy = floor(q.y); vec2 g = vec2(fract(q.x)-.5, fract(q.y)-.5); float h = h2(vec2(id,iy)+f*13.); g.x -= (h-.5)*.5+.05*sin(p.y*30.+h*9.); float yy = g.y+.25*sin(t*(1.+h)+h*20.)*.5; float d = length(vec2(g.x,yy*1.3)); float R = .07+.12*h; float dam = smoothstep(R,R*.35,d)*step(.35,h); ofs += -vec2(g.x,yy)*dam*3.6/s*2.2; float kuy = smoothstep(R*.55,0.,abs(g.x))*step(yy,.5)*step(0.,yy)*(1.-yy*2.)*step(.35,h); iz = max(iz,kuy*.5); iz = max(iz,dam); }
    vec3 c = bokeh(p+ofs); c = mix(c, c*1.30+vec3(.02), iz); c += vec3(1.,.85,.6)*.12*smoothstep(.02,.10,length(ofs))*smoothstep(0.,.3,ofs.y); return c*1.9;
}`,
    // Emaye tabladaki gibi parlak, dönen ışınlar
    emaye: `
vec3 sahne(vec2 p){
    vec2 q = p-vec2(0.,-.30); float r = length(q), a = atan(q.y,q.x); float n = 16.; float k = a*n/6.2832+t*.10; float id = floor(k), f = fract(k); float w = min(f,1.-f)/n*6.2832*r; float tek = mod(id,2.);
    vec3 A = vec3(.48,.055,.035), B = vec3(.045,.16,.17); vec3 c = mix(A,B,tek); float pah = smoothstep(0.,.045,w); float par = pow(.5+.5*cos(a*2.-1.9+.7*sin(t*.2)),6.); c *= .55+.45*pah; c += vec3(1.,.86,.62)*(1.-smoothstep(.0,.007,w))*.75; c += vec3(1.,.92,.80)*par*.20*smoothstep(.01,.05,w)*(.6+.4*sin(r*9.-t*.4)); c *= 1.05-.42*r*.7;
    for (int i = 0; i < 3; i++) { float R = .50+.52*float(i); float d = abs(r-R-.0); float hal = smoothstep(.045,.040,d); vec3 h = mix(vec3(.90,.72,.42),vec3(.98,.90,.72),.5+.5*sin(a*3.+t*.3+float(i)))*(.45+.4*smoothstep(.045,-.02,r-R)); c = mix(c, h*.85, hal*(i == 0 ? 1. : .9)); c *= 1.-.4*smoothstep(.10,.045,d)*(1.-hal); }
    if (r < .455) { vec3 m = vec3(.62,.30,.07); m *= .75+.55*pow(.5+.5*cos(a-2.2),3.); m += vec3(1.,.9,.7)*.28*smoothstep(.30,.0,length(q-vec2(-.12+.03*sin(t*.4),.17))); c = m; }
    float ciz = smoothstep(.70,.80,fbm(p*9.))*.5; c *= 1.-ciz*.25; return c*.86;
}`,
    // Kat kat kesilmiş kâğıt; içinden ışık sızar
    katman: `
vec3 sahne(vec2 p){
    vec3 c = vec3(1.,.74,.42); c = mix(c, vec3(1.,.52,.34), smoothstep(0.,.9,length(p-vec2(0.,.08)))); 
    for (int i = 0; i < 8; i++) { float f = float(i)/7.; vec2 q = p+fare*.05*f; float a = atan(q.y-.05,q.x); float r = length((q-vec2(0.,.05))*vec2(.82,1.05)); float n = .16*sin(a*3.+f*5.+t*(.10+.05*f))+.09*sin(a*5.-f*9.-t*.13)+.10*(fbm(vec2(cos(a),sin(a))*1.6+f*7.+t*.03)-.5); float R = .17+f*1.12+n*(.7+f*.7); float d = r-R; 
        c *= 1.-.55*smoothstep(-.14,.015,d+.03*sin(a)); vec3 k = mix(vec3(.98,.46,.30),vec3(.62,.16,.34),smoothstep(0.,.45,f)); k = mix(k, vec3(.13,.07,.24), smoothstep(.35,1.,f)); k *= .93+.10*gur(p*210.); k += vec3(1.,.75,.6)*.30*smoothstep(.010,.0,abs(d-.004)); c = mix(c, k, smoothstep(0.,.004,d)); }
    return c*.92;
}`,
    // Küp küp bir gece: kare ay, bloklu tepeler, meşaleler
    piksel: `
vec3 sahne(vec2 p){
    float P = .0165; vec2 q = (floor(p/P)+.5)*P; vec3 c = mix(vec3(.30,.16,.42),vec3(.040,.035,.14),smoothstep(-.5,.75,floor(q.y*14.)/14.)); float y = h2(floor(p/P)); c += step(.9965,y)*(.45+.55*sin(t*2.+y*900.))*smoothstep(-.1,.5,q.y);
    vec2 a = q-vec2(en*.56,.60); float kar = max(abs(a.x),abs(a.y)); c = mix(c, vec3(.98,.95,.82)-.16*step(.55,h2(floor(a/(P*3.)))), step(kar,.115)); c += vec3(.6,.55,.8)*.13*exp(-max(kar-.115,0.)*6.);
    for (int i = 0; i < 2; i++) { float f = float(i), s = P*6.; vec2 g = vec2(q.x+t*.018*(1.+f),q.y-.44-.30*f); vec2 b = floor(g/vec2(s,s*.8)); float bu = step(.60,gur(b*vec2(.22,1.)+f*20.))*step(abs(g.y),s*1.3); c = mix(c, vec3(.62,.50,.78), bu*.38); }
    for (int i = 0; i < 4; i++) { float f = float(i), B = P*(4.+f*3.); float x = q.x+t*.010*(f+1.)*(f+1.)*.6; float cx = floor(x/B); float h = -.30-f*.155+B*floor((fbm(vec2(cx*B*(1.5-.2*f)+f*9.,f))-.5)*(.95/B)*(1.-.12*f)); if (q.y < h) { float cy = floor((h-q.y)/B); vec2 ic = vec2(fract(x/B),fract((h-q.y)/B)); vec3 ot = mix(vec3(.20,.24,.46),vec3(.10,.42,.24),f/3.), tp = mix(vec3(.15,.15,.34),vec3(.26,.15,.11),f/3.), ts = mix(vec3(.13,.13,.30),vec3(.16,.15,.19),f/3.); vec3 m = cy < .5 ? mix(ot, tp, step(.38+.2*step(.5,h1(floor(x/P))),ic.y)) : (cy < 2.5 ? tp : ts); m *= .82+.30*h2(floor(vec2(x,q.y)/P)+f); m *= .78+.22*step(.07,ic.x)*step(.07,ic.y); m *= 1.-.055*min(cy,7.); if (cy > 2.5 && h2(vec2(cx,cy)+f) > .93) m = mix(m, vec3(.30,.95,.90)*(.7+.3*sin(t*1.5+cx)), step(.55,h2(floor(ic*5.)+cx))); c = m; } 
        if (f > 1.5) { float aralik = 9.; float mc = floor(cx/aralik)*aralik+4.; float mh = -.30-f*.155+B*floor((fbm(vec2(mc*B*(1.5-.2*f)+f*9.,f))-.5)*(.95/B)*(1.-.12*f)); vec2 o = vec2(x-(mc+.5)*B, q.y-mh); float sap = step(abs(o.x),P*.6)*step(0.,o.y)*step(o.y,P*5.); c = mix(c, vec3(.42,.26,.13), sap); float al = step(abs(o.x),P*1.1)*step(P*5.,o.y)*step(o.y,P*(7.4+step(.5,fract(t*3.+mc)))); c = mix(c, vec3(1.,.80,.30), al); c += vec3(1.,.50,.14)*.34*exp(-length(o-vec2(0.,P*6.))*6.5)*(.85+.15*sin(t*9.+mc)); } }
    return c;
}`,
    // Kaset kapağı şeritleri: derinliğe akan renk bantları, izleme çizgileri
    vhs: `
vec3 serit(vec2 p){ vec3 c = mix(vec3(.150,.045,.085),vec3(.040,.022,.060),p.y*.5+.5); for (int i = 0; i < 5; i++) { float f = float(i); float x = p.x*.9; float y = -.66+f*.145+.34*sin(x*1.25+t*.35+f*.09)+.16*sin(x*2.3-t*.22+f*.13); float w = .064*(1.+.45*sin(x*1.25+t*.35+1.)); float d = p.y-y; vec3 r = i == 0 ? vec3(.10,.52,.56) : (i == 1 ? vec3(.95,.74,.26) : (i == 2 ? vec3(.96,.48,.13) : (i == 3 ? vec3(.88,.20,.13) : vec3(.50,.08,.24)))); float ic = smoothstep(w,w-.006,abs(d)); c *= 1.-.45*smoothstep(.10,.0,abs(d+.05))*(1.-ic); c = mix(c, r*(.62+.38*cos(x*1.25+t*.35+2.2)+.22*smoothstep(w*.4,w,d)), ic); } return c; }
vec3 sahne(vec2 p){
    float bant = smoothstep(.10,.0,abs(fract(p.y*.5+.5-t*.045)-.5)); float bz = (h2(vec2(floor(p.y*190.),floor(t*24.)))-.5); p.x += .0035*sin(p.y*34.+t*6.)+bant*bz*.10; float k = .007+.02*bant; vec3 c = vec3(serit(p+vec2(k,0.)).r, serit(p).g, serit(p-vec2(k,0.)).b); c += bant*.20*step(.62,h2(vec2(floor(p.x*60.),floor(p.y*190.)+floor(t*24.)))); c *= .84+.16*sin(p.y*620.); c += (h2(p*410.+fract(t))-.5)*.055; return c;
}`,
    // Beton duvar, üstünde gezen ışık ve sprey boyalar
    duvar: `
vec3 sahne(vec2 p){
    float n = fbm(p*2.2), m = fbm(p*9.+3.), b = gur(p*60.); vec2 g = p*vec2(.95,1.15)+vec2(.5,.35); vec2 f = abs(fract(g)-.5); float derz = smoothstep(.494,.499,max(f.x,f.y)); float del = smoothstep(.030,.024,length(abs(fract(g)-.5)-vec2(.36,.34))); float y = .30+.20*n+.10*m+.05*b; y *= 1.-.55*derz; y *= 1.-.72*del; y -= .10*smoothstep(.62,.72,gur(p*26.));
    vec3 c = vec3(.92,.88,.82)*y; vec3 bo = vec3(0.); float al = 0.;
    for (int i = 0; i < 4; i++) { float fi = float(i); vec2 o = i == 0 ? vec2(-.78*en*.8,.38) : (i == 1 ? vec2(.74*en*.8,.22) : (i == 2 ? vec2(-.55*en*.8,-.52) : vec2(.62*en*.8,-.58))); vec2 q = p-o; float r = length(q*vec2(1.,1.1))+.10*(fbm(q*3.+fi*5.+t*.03)-.5); float s = smoothstep(.46,.06,r)+.30*step(.80-.5*smoothstep(.62,.3,r),h2(floor(p*230.)))*smoothstep(.66,.34,r); float ak = 0.; for (int j = 0; j < 4; j++) { float h = h1(fi*7.+float(j)); float dx = abs(q.x-(h-.5)*.5); float ln = .25+.45*h1(h*91.); float uz = ln*(.75+.25*sin(t*.12+h*6.)); ak = max(ak, smoothstep(.011,.006,dx)*step(-uz-.1,q.y)*step(q.y,0.)); } s = clamp(max(s,ak*.9),0.,1.); vec3 r3 = i == 0 ? vec3(1.,.52,.08) : (i == 1 ? vec3(.90,.13,.12) : (i == 2 ? vec3(.08,.46,.50) : vec3(.96,.74,.22))); c = mix(c, r3*(.35+1.1*y), s*.88); }
    float a = .55+.12*sin(t*.11); vec2 d = vec2(cos(a),sin(a)); float u = dot(p,vec2(-d.y,d.x))+.12*sin(t*.16); float hz = 0.; for (int i = 0; i < 4; i++) hz += smoothstep(.095,.070,abs(u-.60+float(i)*.34)); float ya = smoothstep(.35,.65,fbm(p*2.6+vec2(t*.10,sin(t*.3)*.15))); float is = hz*(.45+.55*ya); c *= mix(vec3(.42,.43,.52), vec3(1.55,1.25,.90), is); return c*.92;
}`,
    // Gece treni: raylar altından akar, direkler ve ışıklar yanından geçer
    bilet: `
vec3 sahne(vec2 p){
    float u = -.06; vec3 c = mix(vec3(.50,.20,.065),vec3(.030,.020,.042),smoothstep(-.04,.60,p.y-u)); c += yildiz(p*1.1,.984)*smoothstep(.25,.9,p.y); c += vec3(1.,.50,.16)*.55*exp(-length((p-vec2(0.,u))*vec2(1.,2.2))*3.4);
    for (int i = 0; i < 3; i++) { float f = float(i); float h = u+.05-.02*f+(.20-.05*f)*fbm(vec2(p.x*(1.2+f)+f*5.,f))*smoothstep(.05,.9,abs(p.x)); c = mix(c, mix(vec3(.24,.095,.050),vec3(.040,.020,.022),f/2.), smoothstep(.003,-.003,p.y-h)); }
    if (p.y < u) { float d = u-p.y, z = .42/d; float zz = z+t*3.2; float x = p.x*z; vec3 y = vec3(.060,.034,.024)*(.55+.9*gur(vec2(x*14.,zz*9.))); float tr = smoothstep(.20,.15,abs(fract(zz*1.15)-.5))*smoothstep(.72,.70,abs(x)); y = mix(y, vec3(.17,.090,.050)*(.7+.4*gur(vec2(x*3.,zz*40.))), tr*exp(-z*.10)); float ry = smoothstep(.040,.028,abs(abs(x)-.46)); y = mix(y, mix(vec3(.30,.15,.09),vec3(1.,.66,.32),.35+.65*exp(-d*1.6)), ry); c = mix(y, c, smoothstep(3.,20.,z)); c += vec3(1.,.50,.18)*.10*exp(-abs(p.x)*3.)*exp(-d*3.); }
    for (int i = 0; i < 9; i++) { float k = float(i)*1.5-mod(t*3.2,1.5)+.30; float s = .42/k; for (int j = 0; j < 2; j++) { float yn = j == 0 ? -1. : 1.; float X = yn*1.55*s, ust = u+1.9*s, alt = u-s; vec2 q = p-vec2(X,0.); float w = .020*s; float dr = smoothstep(w,w*.6,abs(q.x))*step(alt,p.y)*step(p.y,ust); float kol = smoothstep(w,w*.6,abs(p.y-ust+.15*s))*step(abs(q.x+yn*.20*s),.24*s); float g = exp(-k*.16); c = mix(c, vec3(.022,.013,.013), max(dr,kol)*g); vec2 L = p-vec2(X-yn*.40*s,ust-.22*s); c += vec3(1.,.62,.24)*g*(.014*s/(length(L)+.008*s+.002)); } }
    for (int i = 0; i < 2; i++) { float yn = i == 0 ? -1. : 1.; float e = abs(p.x); if (p.x*yn > 0.) { float z = 1.25/max(e,.02); float y = u+(1.72+.06*cos((z+t*3.2)*4.19))/max(z*2.38,.02); c = mix(c, vec3(.02,.012,.012), smoothstep(.004,.001,abs(p.y-y))*.7*exp(-z*.10)); } }
    return c;
}`,
    // Pul ve senet gravürü: iç içe dönen ince guilloche çizgileri
    pul: `
vec3 sahne(vec2 p){
    vec3 c = mix(vec3(.15,.030,.028),vec3(.045,.016,.016),smoothstep(.1,1.6,length(p))); vec2 q = p-vec2(0.,.06); float r = length(q), a = atan(q.y,q.x); float L = 0.;
    for (int i = 0; i < 7; i++) { float f = float(i); float n = 12., fa = f*.8976; float w = .20+.045*sin(t*.20+f*.3); for (int j = 0; j < 2; j++) { float s = j == 0 ? 1. : -1.; float R = .88+w*.55*sin(a*n*s+fa+t*.22*s)*(.72+.28*cos(a*3.+t*.1)); L += .0019/(abs(r-R)*(.55+.1*f)+.0019)*.34; R = .47+w*.50*sin(a*8.*s+fa-t*.18*s); L += .0017/(abs(r-R)+.0019)*.20; R = 1.48+.17*sin(a*24.*s+fa+t*.12); L += .0019/(abs(r-R)+.0022)*.26; } }
    c += vec3(.96,.70,.36)*L*.62; float y = p.y*46.+3.2*sin(p.x*3.+t*.35)+1.2*sin(p.x*7.-t*.2); float ince = smoothstep(.16,.03,abs(fract(y)-.5)-.0)*smoothstep(1.12,1.5,r); c += vec3(.80,.38,.22)*ince*.20; c += vec3(1.,.72,.38)*.10*exp(-abs(r-.88)*5.); return c;
}`,
    // Siyah mermerde akan altın damarlar
    varak: `
vec3 sahne(vec2 p){
    vec2 q = p*.95+vec2(.3,0.); vec2 w = vec2(fbm(q*1.15+t*.018),fbm(q*1.15+5.2-t*.014)); vec2 v = vec2(fbm(q*1.3+2.8*w+1.7+t*.012),fbm(q*1.3+2.8*w+8.3)); float f = fbm(q*1.1+2.6*v); float e = .004; float d1 = abs(f-.50), d2 = abs(v.x-.52); float dm = smoothstep(.016,.002,d1)+.55*smoothstep(.009,.001,d2); float lv = smoothstep(.60,.72,v.y)*smoothstep(.45,.62,f);
    vec3 c = mix(vec3(.010,.009,.010),vec3(.120,.096,.082),smoothstep(.25,.8,f)); c += vec3(.16,.13,.11)*.35*pow(w.x,3.); float isk = .5+.5*sin(p.x*1.6+p.y*1.1-t*.45+f*7.); float zer = gur(p*70.)*.5+.5*h2(floor(p*260.)); vec3 al = mix(vec3(.38,.20,.05),vec3(1.,.80,.42),pow(isk,1.6)*.75+.25*zer); al += vec3(1.,.95,.75)*step(.988,h2(floor(p*260.)+floor(t*1.5)*.0))*pow(.5+.5*sin(t*1.6+h2(floor(p*260.))*900.),6.)*1.2; c = mix(c, al, clamp(max(dm,lv),0.,1.)*.95); c += vec3(1.,.65,.25)*.07*smoothstep(.09,.0,d1); return c;
}`,
    // Fotokopi fanzini: sahne ışıkları, zıplayan kalabalık, kaba noktalar
    fanzin: `
vec3 sahne(vec2 p){
    float vur = pow(.5+.5*cos(t*6.2),6.); float g = .05+.07*fbm(p*2.+vec2(0.,-t*.15)); vec3 rk = vec3(0.); float top = 0.;
    for (int i = 0; i < 6; i++) { float f = float(i); vec2 o = vec2((f-2.5)*.56*min(1.2,en/1.3),1.12); float a = .62*sin(t*(.42+.07*f)+f*1.3); vec2 d = vec2(sin(a),-cos(a)), q = p-o; float u = dot(q,d), v = abs(d.x*q.y-d.y*q.x); float h = smoothstep(.16*u+.03,.05*u,v)*step(0.,u)*exp(-u*.42)*(.65+.5*fbm(p*3.+vec2(t*.2,-t*.3))); g += h*.62; rk += (mod(f,2.) < .5 ? vec3(1.,.50,.10) : vec3(1.,.16,.42))*h; top += h; }
    float kal = -9.; for (int i = 0; i < 3; i++) { float f = float(i), s = .17+.07*f; float x = p.x/s+f*3.3; float id = floor(x); float h = h1(id+f*17.); float zp = .05*abs(sin(t*3.1+h*6.))*(1.+f*.4); vec2 q = vec2((fract(x)-.5-(h-.5)*.3)*s, p.y-(-.56-.15*f+zp+.06*h)); float ks = length(q*vec2(1.,.86))-.055*(1.+f*.42); float om = max(abs(q.x)-.088*(1.+f*.42), q.y+.050+abs(q.x)*.35); float m = min(ks,om); if (m < 0.) { g = .012+.02*f; rk *= 0.; top = 0.; } }
    vec2 f2 = fract(don(.78)*p*58.)-.5; float n = smoothstep(.05,-.10,length(f2)-sqrt(clamp(g*1.15,0.,1.))*.70); float leke = step(.994,h2(floor(p*170.)))*.35; vec3 mr = vec3(.045,.045,.046), bk = vec3(.90,.88,.82); vec3 c = mix(mr, mix(bk, rk/max(top,.05)*1.05, .74*step(.03,top)), n*.90)+leke*.3; c += rk*.10; c *= .92+.10*vur; return c*.86;
}`,
    // Gotik katedral: art arda sivri kemerler, dipte dönen gül pencere, yere düşen renkli ışık
    katedral: `
vec3 vitray(float h){ return h < .25 ? vec3(.95,.12,.10) : (h < .5 ? vec3(.12,.28,1.) : (h < .75 ? vec3(1.,.62,.14) : vec3(.42,.12,.85))); }
vec3 gul(vec2 q, float R){ float r = length(q)/R, a = atan(q.y,q.x)+t*.03; if (r > 1.) return vec3(0.); float n = r < .30 ? 8. : (r < .66 ? 16. : 32.); float k = a*n/6.2832, f = abs(fract(k)-.5); float w = (.5-f)/n*6.2832*r; float cer = min(w, min(abs(r-.30), min(abs(r-.66), min(1.-r, abs(r-.10))))); float yap = r < .30 ? 1. : smoothstep(-.01,.02,(r < .66 ? .62 : .96)-r-f*f*.34); vec3 c = vitray(h2(vec2(floor(k)+.5,n)*1.7))*(.75+.5*gur(q*40./R)); c = mix(vec3(1.,.82,.45), c, smoothstep(.06,.16,r)); return c*smoothstep(.006,.022,cer)*mix(.15,1.,yap)*(1.35-.45*r); }
float kemer(vec2 q, float w, float h){ q.x = abs(q.x); return q.y < h ? q.x-w : length(vec2(q.x+w*.9,q.y-h))-w*1.9; }
vec3 sahne(vec2 p){
    vec2 m = vec2(0.,.24); vec3 c = vec3(.030,.018,.045); vec2 g = p-m; float par = .90+.10*sin(t*.5);
    c += gul(g,.40)*1.25*par + vec3(.55,.24,.50)*.30*exp(-length(g)*2.6);
    float yer = -.16;
    if (p.y < yer) { float d = yer-p.y, z = .46/d; float x = p.x*z, zz = z+t*.10; vec2 k = vec2(x*2.2,zz*2.2); float ta = mod(floor(k.x)+floor(k.y),2.); vec2 f = abs(fract(k)-.5); c = mix(vec3(.045,.028,.050),vec3(.095,.060,.075),ta)*(1.-.5*smoothstep(.47,.5,max(f.x,f.y))); vec2 yq = vec2(p.x*1.05, (d-.34)*1.25+.02*sin(p.x*9.+t*.5)); c += gul(yq,.52)*.34*par*(.65+.35*ta)*(.6+.8*gur(p*vec2(9.,26.))); c += vec3(.8,.35,.3)*.07*exp(-abs(p.x)*3.); }
    for (int i = 4; i >= 0; i--) { float z = .62+float(i)*.62-fract(t*.07)*.62, id = float(i)+floor(t*.07), s = .74/z; if (z < .25) continue; vec2 q = (p-vec2(0.,yer))/s; float ze = -.62; if (q.y < ze) continue;
        float d = kemer(q,.92,.62); float gor = exp(-z*.18); if (d > 0.) { float x = abs(q.x); vec3 tas = vec3(.20,.135,.155)*(.75+.35*fbm(q*5.+id*3.)); float sut = .5+.5*cos((x-.92)*52.); tas *= x < 1.34 && q.y < .80 ? .45+.75*sut : .72; vec2 tq = abs(fract(vec2(x*3.+.5*mod(floor(q.y*6.),2.),q.y*6.))-.5); tas *= 1.-.28*smoothstep(.45,.5,max(tq.x*.98,tq.y))*step(1.34,x);
            vec2 pq = vec2(x-1.78,q.y); float pd = kemer(pq,.25,.72); if (pd < 0. && q.y > -.22) { vec2 h = vec2(pq.x*9.,q.y*6.); h.x += .5*mod(floor(h.y),2.); vec2 hf = abs(fract(h)-.5); tas = vitray(h2(floor(h)+id*3.))*(.55+.5*gur(q*14.))*smoothstep(.49,.40,max(hf.x,hf.y))*smoothstep(0.,-.03,pd)*par; }
            float ken = exp(-d*16.); vec3 is = mix(vec3(1.,.55,.22),vec3(.55,.30,1.),.5+.5*sin(q.y*3.+id)); tas += is*ken*.42*(.4+z*.20) + vec3(1.,.75,.42)*smoothstep(.022,.0,abs(d-.055))*.20; tas *= .55+.45*smoothstep(-.62,.3,q.y); c = mix(c, mix(vec3(.075,.035,.070), tas, gor), smoothstep(3.08,2.6,z)); } }
    for (int i = 0; i < 5; i++) { float f = float(i); float a = (f-2.)*.30+.05*sin(t*.11+f); vec2 d = vec2(sin(a),-cos(a)), q = p-m; float u = dot(q,d), v = abs(d.x*q.y-d.y*q.x); c += vitray(fract(f*.27+.1))*.11*smoothstep(.16*u+.07,.02,v)*smoothstep(0.,.3,u)*exp(-u*1.1)*(.5+.8*fbm(p*2.5+vec2(t*.06,-t*.04))); }
    for (int i = 0; i < 22; i++) { float f = float(i); vec2 o = vec2((h1(f*1.7)*2.-1.)*en*.8+.08*sin(t*.2+f*2.), fract(h1(f*3.1)+t*.008*(1.+h1(f*5.)))*2.-1.); c += vec3(1.,.78,.55)*smoothstep(.006,.001,length(p-o))*(.3+.3*sin(t*.8+f*3.)); }
    return c*1.25;
}`,
    // Derin deniz: yüzeyden süzülen ışık, nabız gibi atan denizanaları, salınan yosunlar
    okyanus: `
vec3 deniz(vec2 p, vec2 o, float s, float f, vec3 r){ float nb = sin(t*1.3+f*2.1); vec2 q = don(.16*sin(t*.3+f))*(p-o)/s; float gn = 1.+.10*nb; vec2 e = q/vec2(.50*gn,.42*(1.-.10*nb)); float d = length(e); vec3 c = r*.16*exp(-length(q)*2.3);
    if (q.y > -.03+.03*cos(q.x*26.)) { float ic = smoothstep(1.02,.97,d); c += r*ic*(.13+.85*pow(min(d,1.),5.)) + r*ic*.22*pow(.5+.5*cos(atan(e.x,e.y+.25)*15.),4.) + mix(r,vec3(1.),.6)*ic*.30*exp(-length(q-vec2(0.,.10))*9.); }
    else { float y = -q.y; for (int j = 0; j < 7; j++) { float g = float(j)-3.; float x = g*.13*gn*(1.-y*.10)+.07*sin(y*5.-t*1.5+g*.9+f)*y*1.3; float uz = 1.5+.5*h1(f*3.+g); float w = (mod(float(j),2.) < .5 ? .008 : .020)+.004*y; c += r*(smoothstep(w*2.2,0.,abs(q.x-x)))*smoothstep(uz,.0,y)*.62; } }
    return c; }
vec3 sahne(vec2 p){
    float y = p.y*.5+.5; vec3 c = mix(vec3(.002,.014,.045),vec3(.008,.155,.235),pow(y,1.6)); vec2 k = vec2(.25*sin(t*.05),1.55); vec2 v = p-k; float a = atan(v.x,-v.y); float is = pow(gur(vec2(a*9.+t*.10,t*.13)),2.)+.6*pow(gur(vec2(a*21.-t*.16,t*.2+5.)),2.); c += vec3(.20,.85,.85)*is*.42*smoothstep(2.7,.3,length(v))*smoothstep(1.25,.2,abs(a));
    float ca = pow(1.-abs(fbm(vec2(p.x*3.+t*.1,(p.y-1.)*9.-t*.12))*2.-1.),7.); c += vec3(.5,1.,.95)*ca*.55*smoothstep(.62,1.1,p.y);
    for (int i = 0; i < 4; i++) { float f = float(i); float x = p.x*(1.1-.1*f)+f*3.1; float h = -.50-.14*f+.34*(fbm(vec2(x*1.3,f*7.))-.5)+.22*smoothstep(.5,1.7,abs(p.x))*(1.-.1*f); vec3 m = mix(vec3(.008,.075,.125),vec3(.002,.010,.026),f/3.); float ys = 0.; float yx = x*7.; for (int j = -1; j < 2; j++) { float id = floor(yx)+float(j); float hh = h1(id+f*13.); if (hh < .42) continue; float boy = (.16+.42*h1(id*2.3+f))*smoothstep(.25,1.1,abs(p.x)); float yy = p.y-h; float cx = id+.5+.9*sin(yy*6.-t*.9+id)*yy*2.2; ys = max(ys, smoothstep(.12,.06,abs(yx-cx)-.13*sin(yy*34.+id)*.6)*step(yy,boy)*step(-.05,yy)); } c = mix(c, m, max(ys,smoothstep(.006,-.006,p.y-h))); c += vec3(.15,.75,.75)*.05*smoothstep(.0,-.10,p.y-h)*smoothstep(-.3,0.,p.y-h)*ca*(3.-f); }
    for (int i = 0; i < 7; i++) { float f = float(i); float s = mix(.13,.42,pow(h1(f*2.7+1.),1.6)); float yan = mod(f,2.) < .5 ? -1. : 1.; vec2 o = vec2(yan*en*(.34+.58*h1(f*5.1))+.10*sin(t*.13+f*2.), mod(h1(f*3.3)*2.9+t*(.022+.02*h1(f))+.03*sin(t*1.3+f*2.1),2.9)-1.45); c += deniz(p,o,s,f,renk3(h1(f*7.7),vec3(.20,.85,1.),vec3(1.,.38,.72),vec3(.55,.45,1.)))*mix(.45,1.,smoothstep(.13,.40,s)); }
    for (int i = 0; i < 26; i++) { float f = float(i); float s = .004+.012*pow(h1(f*4.1),3.); vec2 o = vec2((h1(f*1.3)*2.-1.)*en+.03*sin(t*1.4+f*3.), fract(h1(f*2.9)+t*.03*(1.+h1(f*6.)))*2.2-1.1); float d = length(p-o); c += vec3(.55,.95,1.)*(smoothstep(s,s*.8,d)*smoothstep(s*.4,s,d)*.5+smoothstep(s*.35,0.,length(p-o-s*.35))*.5); }
    return c*1.5;
}`,
    // Lav mağarası: sarkıtların arasından akan lav ırmağı, dipte lav şelalesi, uçuşan korlar
    lav: `
vec3 sicak(float h){ return vec3(1.25,.05,.01)*smoothstep(-.05,.55,h)+vec3(.15,.60,.03)*smoothstep(.22,.95,h)+vec3(0.,.35,.30)*smoothstep(.75,1.25,h); }
vec3 sahne(vec2 p){
    float u = -.10; vec3 c = mix(vec3(.30,.065,.018),vec3(.050,.014,.016),smoothstep(.0,.95,length((p-vec2(0.,.05))*vec2(.72,1.)))); c += vec3(.9,.25,.04)*.35*fbm(vec2(p.x*2.,p.y*2.-t*.14))*exp(-length(p-vec2(0.,u))*1.9);
    float se = .13+.05*smoothstep(.1,-.1,p.y)+.03*(gur(vec2(p.y*7.,2.))-.5); if (p.y > u-.01) { float ak = fbm(vec2(p.x*15.,p.y*2.4+t*.75)); float m = smoothstep(se,se-.05,abs(p.x))*smoothstep(.62,.50,p.y); c = mix(c, sicak(.30+ak*1.25-abs(p.x)*1.8), m); c += vec3(1.,.34,.06)*.30*exp(-max(abs(p.x)-se,0.)*7.)*smoothstep(.8,.2,p.y); }
    if (p.y < u) { float d = u-p.y, z = .40/(d+.012); float zz = z+t*.30; float x = p.x*z; float kiy = .62+.26*sin(zz*.8)*smoothstep(.5,3.,z)+.22*(gur(vec2(zz*1.7,p.x > 0. ? 3. : 9.))-.5)+.9*smoothstep(1.2,.3,z)*0.; float ab = abs(x); vec2 q = vec2(x*1.5,zz*1.1); float n = fbm(q*1.4+1.6*vec2(fbm(q+t*.05),fbm(q+4.))); float cat = 1.-smoothstep(.0,.10,abs(n-.5)); float ada = smoothstep(.50,.60,fbm(q*1.1+7.)); vec3 l = sicak(.34+.72*cat+.28*(fbm(q*3.-t*.1)-.5)-ada*.34*(1.-cat)); vec3 ka = vec3(.050,.022,.020)*(.5+1.1*fbm(vec2(x*5.,zz*5.))); ka += vec3(1.,.27,.04)*(.60*exp(-(ab-kiy)*5.)*(.4+.6*fbm(vec2(x*9.,zz*9.)))); c = mix(l, ka, smoothstep(-.015,.02,ab-kiy)); float ys = .35+.65*exp(-abs(p.x)*2.6); c = mix(c, vec3(.36,.090,.024)*ys, smoothstep(2.5,13.,z)); c += vec3(1.,.36,.08)*.035*ys*exp(-d*10.); }
    for (int i = 0; i < 4; i++) { float f = float(i); float s = 1.+f*.45; vec2 q = vec2(p.x/s+f*5.3,p.y); float x = q.x*4.2; float dis = 0.; for (int j = -1; j < 2; j++) { float id = floor(x)+float(j); float h = h1(id*1.3+f*9.); float w = .32+.34*h; float dx = abs(x-id-.5-(h-.5)*.5)/w; dis = max(dis,(1.-smoothstep(0.,1.,pow(dx,.62)))*(.16+.50*h*h)*(1.+f*.16)); } float yan = smoothstep(.45+.10*f,1.75,abs(p.x)); float tav = .90-.09*f-dis*(.42+.75*yan)-.95*yan*yan*(.55+.12*f)-.07*fbm(q*6.)+.10*(3.-f)*.35; float dy = p.y-tav; vec3 k = mix(vec3(.26,.075,.040),vec3(.060,.024,.024),f/3.); k *= .65+.7*fbm(vec2(p.x*9.,p.y*4.)+f*3.); k += vec3(1.,.30,.06)*(.62-.10*f)*exp(-max(dy,0.)*9.)*smoothstep(.9,-.5,p.y); c = mix(c, k, smoothstep(-.003,.004,dy));
        float yk = -.99+.07*f*0.+(.62+.05*f)*yan*yan+.15*yan*fbm(vec2(p.x*5.+f*4.,f))-(3.-f)*.0; float db = yk-p.y; if (f > 1.5) { vec3 b = vec3(.022,.011,.013)*(.6+.9*fbm(p*9.+f)); b += vec3(1.,.32,.06)*.30*exp(-max(db,0.)*9.); c = mix(c, b, smoothstep(-.003,.004,db)); } }
    for (int i = 0; i < 34; i++) { float f = float(i); float hz = .05+.09*h1(f*5.); float yy = fract(h1(f*3.7)+t*hz); vec2 o = vec2((h1(f*1.9)*2.-1.)*en*.85+.10*sin(t*.8+f*2.+yy*5.), yy*2.2-1.1); float d = length(p-o), b = .0028+.0045*h1(f*8.); c += vec3(1.,.48,.12)*(smoothstep(b,b*.2,d)*1.3+.00005/(d*d+.0002))*(1.-yy)*(.6+.4*sin(t*7.+f*5.)); }
    return c;
}`,
    // Fırtınalı deniz: kabaran dalgalar, kayalıktaki fenerin dönen ışığı, uzakta yavaş şimşek
    firtina: `
float dal(float x, float f){ return .060*sin(x*2.1+t*(.55+.08*f)+f*2.)+.035*sin(x*4.7-t*.8+f*5.)+.045*(gur(vec2(x*3.+t*.5,f*9.))-.5); }
vec3 sahne(vec2 p){
    float u = -.14; float ds = floor(t/8.), ft = fract(t/8.)*8.; float cak = (smoothstep(0.,.10,ft)*exp(-ft*2.4))*step(.25,h1(ds*3.1)); float sx = (h1(ds*1.7)*2.-1.)*en*.72;
    vec2 q = vec2(p.x*.8+t*.022,p.y*1.5-t*.008); float b = fbm(q*1.25+1.3*vec2(fbm(q+t*.02),fbm(q+3.7))); float b2 = fbm(q*2.6+vec2(t*.04,1.)+b*1.5); vec3 c = mix(vec3(.016,.030,.052),vec3(.125,.190,.235),smoothstep(.28,.80,b)); c *= .62+.75*b2; c = mix(c, vec3(.25,.33,.34), .55*exp(-abs(p.y-u)*5.)); c += vec3(.50,.55,.95)*cak*.75*exp(-length((p-vec2(sx,.55))*vec2(.9,1.1))*1.25)*smoothstep(.2,.8,b2+.15);
    if (cak > .002 && p.y > u) { float yy = p.y; float bx = sx+.16*(gur(vec2(yy*5.,ds))-.5)+.07*(gur(vec2(yy*17.,ds+3.))-.5)+.02*(gur(vec2(yy*50.,ds))-.5); float d = abs(p.x-bx); float kl = sx+(yy-.35)*-.55+.10*(gur(vec2(yy*13.,ds+8.))-.5); c += vec3(.80,.84,1.)*cak*(.0035/(d+.0025)+.0012/(abs(p.x-kl)+.002)*step(yy,.35)*step(.0,yy))*smoothstep(.95,.6,yy); }
    vec2 fo = vec2(min(en*.66,1.18),-.16); float sc = mix(.62,1.,smoothstep(.5,1.4,en)); vec2 L = fo+vec2(0.,.70*sc); float w = t*.42; float ca = cos(w), sa = sin(w);
    for (int i = 0; i < 2; i++) { float yn = i == 0 ? 1. : -1.; float cx = ca*yn; vec2 dr = normalize(vec2(cx,-.05-.05*sa*yn)); vec2 v = p-L; float a = dot(v,dr), y = abs(dr.x*v.y-dr.y*v.x); float gn = .020+a*(.10+.20*(1.-abs(cx))); c += vec3(1.,.80,.46)*smoothstep(gn,gn*.15,y)*step(0.,a)*exp(-a*.62)*(.20+.42*abs(cx))*(.55+.8*fbm(p*2.6+vec2(t*.25,t*.1))); }
    { vec2 v = (p-fo)/sc; float ax = abs(v.x); vec3 k = vec3(0.); float m = 0.; float gov = .075-.030*clamp(v.y/.62,0.,1.); if (v.y > -.1 && v.y < .62 && ax < gov) { m = 1.; float se = step(.5,fract(v.y*4.2+.1)); k = mix(vec3(.30,.055,.045),vec3(.40,.38,.34),se)*(.25+.55*smoothstep(gov,-gov,v.x)); k += vec3(1.,.8,.4)*.5*step(abs(v.x),.008)*step(abs(fract(v.y*4.2+.1)-.25),.09); } if (v.y > .62 && v.y < .645 && ax < .066) { m = 1.; k = vec3(.11,.105,.10); } if (v.y >= .645 && v.y < .75 && ax < .036) { m = 1.; k = vec3(1.,.82,.45)*1.5; k *= step(.006,abs(abs(v.x)-.018)); } if (v.y >= .75 && v.y < .82 && ax < .050*(1.-(v.y-.75)/.075)) { m = 1.; k = vec3(.16,.035,.03); } c = mix(c,k,m);
      float ky = .07+.20*(fbm(vec2(v.x*4.,3.))-.4)-max(ax-.20,0.)*1.1; vec3 kr = vec3(.030,.034,.040)*(.6+1.3*fbm(v*11.)); kr += vec3(.5,.6,.65)*.10*smoothstep(.03,0.,ky-v.y); c = mix(c,kr,smoothstep(.006,-.006,v.y-ky)); }
    c += vec3(1.,.80,.46)*(.016/(length(p-L)+.030))*(.55+.45*abs(sa));
    for (int i = 0; i < 9; i++) { float f = float(i), k = f/8.; float s = mix(.42,2.1,k*k); float yb = mix(u-.02,-1.06,pow(k,1.25)); float h = yb+dal(p.x/s+f*3.7,f)*s*1.15; float d = h-p.y; if (d > 0.) { vec3 m = mix(vec3(.110,.185,.205),vec3(.010,.030,.046),k); float kp = smoothstep(.055*s,.0,d); m += vec3(.10,.28,.28)*kp*.55; m += vec3(.72,.85,.86)*smoothstep(.016*s,.0,d+.022*s*(gur(vec2(p.x/s*16.+t,f))-.35))*(.28+.5*gur(vec2(p.x/s*5.-t*.4,f*3.))); m += vec3(.55,.7,.72)*.16*smoothstep(.62,.80,fbm(vec2(p.x/s*5.,d/s*16.-t*.3)+f*4.)); m += vec3(1.,.72,.36)*.30*exp(-abs(p.x-L.x)*3.2)*gur(vec2(p.x*20./s,d*46./s))*(1.-k*.7)*(.4+.6*abs(sa)); m += vec3(.4,.45,.8)*cak*.22*exp(-abs(p.x-sx)*1.4); c = mix(c,m,smoothstep(0.,.004,d)); } }
    for (int i = 0; i < 2; i++) { float f = float(i); vec2 r = vec2(p.x*(34.+26.*f)+p.y*(8.+5.*f),p.y*(1.6+.6*f)+t*(3.6-f)); c += vec3(.62,.74,.82)*(.11-.035*f)*step(.90,h1(floor(r.x)+f*50.))*smoothstep(.72,1.,fract(r.y+h1(floor(r.x)*1.9)*9.))*smoothstep(.5,.2,abs(fract(r.x)-.5)); }
    return c*1.45;
}`,
    // Şato salonu: hazır görsel yumuşatılır; mumlar titrer, havada toz uçuşur
    sato: `
uniform sampler2D resim; uniform vec2 resimBoy;
vec3 al(vec2 u){ vec3 c = texture2D(resim, u).rgb; return c*c; }
vec3 sahne(vec2 p){
    float ro = resimBoy.x/resimBoy.y; vec2 u = p*vec2(1./max(en,ro), 1./max(1.,en/ro))*.5*vec2(1., 1.); u = en > ro ? vec2(p.x/en, p.y/en*ro)*.5 : vec2(p.x/ro, p.y)*.5; float yk = .955-.02*sin(t*.10)-.30*giris*giris; vec2 od = vec2(0.,-.30); u = (u-od)*yk+od + fare*.006 + .5;
    vec2 e = 1./resimBoy; vec3 o = vec3(0.); float mn = 9.; /* yağlıboya gibi: en sakin komşu bölgenin ortalaması */
    for (int k = 0; k < 4; k++) { vec2 s = vec2(k == 0 || k == 3 ? -1. : 1., k < 2 ? -1. : 1.); vec3 m = vec3(0.), v = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = al(u+s*vec2(float(i),float(j))*e*1.35); m += c; v += c*c; } m /= 16.; v = abs(v/16.-m*m); float g = v.r+v.g+v.b; if (g < mn) { mn = g; o = m; } }
    float pr = max(o.r,max(o.g,o.b)); float tit = .84+.16*gur(vec2(t*3.2+floor(u.x*9.)*7., floor(u.y*7.)*3.))+.05*sin(t*1.3); vec3 c = o*mix(1.02, tit*1.5, smoothstep(.20,.75,pr)); c += vec3(1.,.42,.12)*.10*smoothstep(.25,.9,pr)*tit; c = mix(vec3(dot(c,vec3(.3,.5,.2))), c, 1.16); c = pow(max(c,0.),vec3(.52));
    float hz = smoothstep(.10,.0,abs(fract((p.x-p.y*.62)*1.15+.15)-.5)-.18)*smoothstep(.9,-.6,p.y)*(.5+.5*fbm(p*1.7+vec2(t*.05,-t*.03))); c += vec3(1.,.55,.22)*.075*hz;
    for (int i = 0; i < 26; i++) { float f = float(i); vec2 q = vec2((h1(f*1.7)*2.-1.)*en+.10*sin(t*.23+f*2.), fract(h1(f*3.1)+t*.010*(1.+h1(f*5.)))*2.1-1.05); float d = length(p-q), b = .0025+.006*h1(f*9.); c += vec3(1.,.70,.36)*smoothstep(b,b*.2,d)*(.35+.35*sin(t*.9+f*3.)); }
    return c;
}`,
};
