/* SI Papara — réservoir de questions « info-numerisation » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : info-numerisation (séparé de modele_chaines_can.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
   Tout est encapsulé : seule l'entrée de POOLS est publiée. */
(function(){
"use strict";

/* ---------- outils locaux ---------- */
const s3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:4}); };
const pick=(a,k)=>shuffle(a).slice(0,k);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const B=t=>`<b>${t}</b>`;
const CIRC=["①","②","③","④","⑤","⑥","⑦","⑧"];
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const lc1=t=>t.charAt(0).toLowerCase()+t.slice(1);
const gap=(a,ref)=>Math.abs(a-ref)/Math.abs(ref);       /* écart relatif au seuil */
const YN=["Oui","Non"];

/* =====================================================================
   FIGURES (préfixe fx_mod_)
   ===================================================================== */
/* découpe d'un libellé en lignes, avec coupure des mots trop longs */
const fx_mod_HY={"Microcontrôleur":"Micro-|contrôleur","Alimentation":"Alimen-|tation","photovoltaïques":"photo-|voltaïques","photovoltaïque":"photo-|voltaïque","périphérique":"périphé-|rique","d'enroulement":"d'enrou-|lement","Accouplement":"Accouple-|ment","Entraînement":"Entraîne-|ment","d'adhérence":"d'adhé-|rence","asynchrone":"asyn-|chrone","commande":"com-|mande"};
function fx_mod_wrap(t,max){
  const out=[]; let cur="";
  const push=(w,brk)=>{ if(cur&&(cur+" "+w).length>max){ out.push(cur); cur=w; } else cur=cur?cur+" "+w:w; if(brk){ out.push(cur); cur=""; } };
  String(t).replace(/(\d) (V|Ah|W|kW|A)\b/g,"$1\u00a0$2").split(" ").forEach(w=>{ if(w.length<=max) return push(w);
    const h=w.indexOf("-"), parts=fx_mod_HY[w]?fx_mod_HY[w].split("|"):h>0&&h<w.length-1?[w.slice(0,h+1),w.slice(h+1)]:[w];
    parts.forEach((p,i)=>push(p,i<parts.length-1)); });
  if(cur) out.push(cur); return out;
}
/* modèle multiphysique paramétrable : blocs en serpentin, liens colorés selon leur nature */
function fx_mod_modele(o){
  const Bk=o.b, n=Bk.length, W=96, H=40, P=[[40,76],[162,76],[284,76],[284,170],[162,170],[40,170]];
  const CL={el:"v-el",rot:"v-me",tr:"v-me",hy:"v-vec"}, MK={el:"a",rot:"c",tr:"c",hy:"k"};
  const SEG=[[136,96,160,96],[258,96,282,96],[332,116,332,168],[284,190,260,190],[162,190,138,190]];
  const NUM=[[148,78],[270,78],[354,142],[272,212],[150,212]];
  let s=rbox(162,6,96,40,["Commande"]);
  s+=L(394,26,262,26,"v-inf","d")+T(392,18,"consigne","v-cap","end");
  s+=L(210,46,210,74,"v-inf","d");
  Bk.forEach((b,i)=>{ const [x,y]=P[i];
    s+= o.q===i ? `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" class="v-boxq"/>`+T(x+W/2,y+H/2+6,"?","v-lab c","middle") : rbox(x,y,W,H,fx_mod_wrap(b,12)); });
  o.lk.forEach((k,i)=>{ const [a,b,c,d]=SEG[i]; s+=L(a,b,c,d,CL[k],MK[k]); });
  const [lx,ly]=P[n-1];
  s+=`<polyline points="${lx},${ly+20} 16,${ly+20} 16,26 160,26" class="v-inf" marker-end="url(#m-d)"/>`;
  s+=`<text x="11" y="112" class="v-cap" text-anchor="middle" transform="rotate(-90 11 112)">${esc(o.capt)}</text>`;
  if(o.num) Object.keys(o.num).forEach(i=>{ const p=NUM[+i]; s+=numLab(p[0],p[1],o.num[i]); });
  const leg=[["v-el","électrique"],["v-me","mécanique"]]; if(o.lk.includes("hy")) leg.push(["v-vec","hydraulique"]); leg.push(["v-inf","information"]);
  let lx0=6; leg.forEach(([c,t])=>{ s+=L(lx0,238,lx0+16,238,c)+T(lx0+20,242,t,"v-cap"); lx0+=30+t.length*6.8; });
  return svg(250,s,`Modèle multiphysique ${o.de}`);
}
/* courbes de réponse (1er ou 2e ordre), traits horizontaux, tangente */
const fx_mod_SX=[0.05,0.1,0.2,0.5,1,2,5,10,20,50];
const fx_mod_SY=[0.01,0.02,0.025,0.05,0.1,0.2,0.25,0.5,1,2,2.5,5,10,20,25,50,100,200,250,500,1000];
function fx_mod_up(x){ const p=10**Math.floor(Math.log10(x)); for(const m of [1,1.2,1.5,2,2.5,3,4,5,6,8,10]) if(m*p>=x*(1-1e-9)) return +(m*p).toPrecision(6); return 10*p; }
function fx_mod_plot(o){
  const X0=62,Y0=204,W=308,H=160,tm=o.tmax,ym=o.ymax,sx=W/tm,sy=H/ym;
  const lt=fx_mod_SX.find(x=>tm/x<=8+1e-9), ly=fx_mod_SY.find(x=>ym/x<=6+1e-9);
  const mt=W*lt/tm>=60?lt/5:lt/2, my=H*ly/ym>=60?ly/5:ly/2;
  let s="";
  for(let k=0;k*mt<=tm*(1+1e-9);k++) s+=L(X0+k*mt*sx,Y0,X0+k*mt*sx,Y0-H,"v-grid");
  for(let k=0;k*my<=ym*(1+1e-9);k++) s+=L(X0,Y0-k*my*sy,X0+W,Y0-k*my*sy,"v-grid");
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-18,"v-ink","k");
  for(let k=0;k*lt<=tm*(1+1e-9);k++) s+=T(X0+k*lt*sx,Y0+16,nf(k*lt,2),"v-lab s","middle");
  for(let k=0;k*ly<=ym*(1+1e-9);k++) s+=T(X0-6,Y0-k*ly*sy+4,nf(k*ly,3),"v-lab s","end");
  (o.hl||[]).forEach(h=>{ const y=Y0-h.y*sy; s+=L(X0,y,X0+W,y,"v-dash"); if(h.lab) s+=T(X0+W-2,y+(h.dy||-5),h.lab,"v-cap","end"); });
  if(o.tan){ s+=L(X0,Y0,X0+o.tan.t*sx,Y0-o.tan.y*sy,"v-dash")+T(X0+o.tan.t*sx+4,Y0-o.tan.y*sy-7,"tangente à l'origine","v-cap"); }
  (o.curves||[]).forEach(c=>{ const pts=[]; for(let i=0;i<=240;i++){ const t=tm*i/240, y=Math.max(0,Math.min(c.f(t),ym)); pts.push(`${(X0+t*sx).toFixed(1)},${(Y0-y*sy).toFixed(1)}`); }
    s+=`<polyline points="${pts.join(" ")}" class="${c.cls||"v-curve"}"/>`;
    if(c.lab) s+=T(X0+c.lt*sx+(c.lx||6),Y0-c.f(c.lt)*sy+(c.ly||-8),c.lab,c.lc||"v-lab","middle"); });
  s+=T(X0+W+12,Y0+34,o.xl||"t (s)","v-cap","end")+T(X0+8,Y0-H-8,o.yl,"v-cap");
  return svg(244,s,o.alt||"Réponse simulée en fonction du temps");
}
function fx_mod_c1(yl,vf,tau,extra){ return fx_mod_plot(Object.assign({tmax:fx_mod_up(6*tau),ymax:fx_mod_up(1.2*vf),yl,curves:[{f:t=>vf*(1-Math.exp(-t/tau))}]},extra||{})); }
function fx_mod_so(K,z,wn){ const wd=wn*Math.sqrt(1-z*z), c=z/Math.sqrt(1-z*z); return t=>K*(1-Math.exp(-z*wn*t)*(Math.cos(wd*t)+c*Math.sin(wd*t))); }
function fx_mod_t5(f,K,tmax){ let last=0; const n=8000; for(let i=0;i<=n;i++){ const t=tmax*i/n; if(Math.abs(f(t)-K)>0.05*K) last=t; } return last; }
/* chaîne d'information (haut) + chaîne de puissance (bas) ; o.q = 0..4 (puissance) ou 5..7 (information) remplacé par « ? » */
function fx_mod_chaine(o){
  const PF=["Alimenter","Moduler","Convertir","Transmettre","Agir"], IF=["Acquérir","Traiter","Communiquer"], bx=i=>4+i*80;
  const box=(x,y,w,h,t,q)=>{ if(q) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="v-boxq"/>`+T(x+w/2,y+h/2+6,"?","v-lab c","middle");
    const l=fx_mod_wrap(t,11).slice(0,3); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="v-box"/>`+multi(x+w/2,y+h/2-(l.length-1)*6+4,l,"v-sm","middle",12); };
  let s="";
  if(!o.inf){ PF.forEach((f,i)=>{ const x=bx(i); s+=T(x+36,26,f.toUpperCase(),"v-ster","middle")+box(x,34,72,56,o.pw[i],o.q===i); if(i<4) s+=L(x+72,62,x+80,62,i<2?"v-el":"v-me",i<2?"a":"c"); });
    return svg(122,s+T(200,114,"Chaîne de puissance","v-cap","middle"),"Chaîne de puissance"); }
  IF.forEach((f,i)=>{ const x=bx(i); s+=T(x+36,34,f.toUpperCase(),"v-ster","middle")+box(x,40,72,44,o.inf[i],o.q===5+i); if(i<2) s+=L(x+72,62,x+80,62,"v-inf","d"); });
  s+=L(236,62,262,62,"v-inf","d")+T(266,66,"vers l'utilisateur","v-cap");
  PF.forEach((f,i)=>{ const x=bx(i); s+=T(x+36,194,f.toUpperCase(),"v-ster","middle")+box(x,128,72,52,o.pw[i],o.q===i); if(i<4) s+=L(x+72,154,x+80,154,i<2?"v-el":"v-me",i<2?"a":"c"); });
  s+=L(120,84,120,126,"v-inf","d")+T(126,112,"ordres","v-cap");
  s+=`<polyline points="386,128 386,12 70,12 70,38" class="v-inf" marker-end="url(#m-d)"/>`+T(300,28,"grandeur mesurée","v-cap","middle");
  s+=T(200,214,"Chaîne d'information (en haut) et chaîne de puissance (en bas)","v-cap","middle");
  return svg(220,s,"Chaîne d'information et chaîne de puissance");
}
/* diagramme de blocs internes (ibd) : parties du bas (énergie), parties du haut (information), connecteurs numérotés */
function fx_mod_ibd(S,cons){
  const X=i=>14+i*100, W=72, yT=40, yB=150, H=50;
  const typ=nm=>nm.split(" : ");
  const part=(x,y,nm)=>{ const [a,b]=typ(nm), l=fx_mod_wrap(b,11).slice(0,2);
    return `<rect x="${x}" y="${y}" width="${W}" height="${H}" class="v-box"/>`+T(x+W/2,y+13,esc(a+" :"),"v-ster","middle")+multi(x+W/2,y+(l.length>1?28:34),l,"v-sm","middle",12); };
  const tl=`ibd [bloc] ${S.t}`, tw=Math.round(18+tl.length*6.2);
  let s=`<rect x="4" y="4" width="392" height="206" rx="2" class="v-thin"/><path d="M4 26 H${tw-8} L${tw} 18 V4" class="v-thin"/>`+T(10,19,esc(tl),"v-smb");
  S.bot.forEach((nm,i)=>s+=part(X(i),yB,nm));
  S.top.forEach((nm,i)=>{ if(nm) s+=part(X(i),yT,nm); });
  cons.forEach(c=>{ let x1,y1,x2,y2,nx,ny;
    if(c.a[0]==="b"){ x1=X(c.a[1])+W; x2=X(c.b[1]); y1=y2=yB+25; nx=(x1+x2)/2; ny=yB+8; }
    else if(c.b[0]==="b"){ x1=x2=X(1)+W/2; y1=yT+H; y2=yB; nx=x1+16; ny=(y1+y2)/2; }
    else if(c.a[1]===0){ x1=X(0)+W; x2=X(1); y1=y2=yT+25; nx=(x1+x2)/2; ny=yT+8; }
    else { x1=X(2); x2=X(1)+W; y1=y2=yT+25; nx=(x1+x2)/2; ny=yT+8; }
    s+=L(x1,y1,x2,y2,"v-thin","k")+numLab(nx,ny,String(c.num)); });
  return svg(214,s,`Diagramme de blocs internes : ${S.t}`);
}
function fx_mod_ibdBuild(S){
  const cons=[], nb=S.bot.length, typ=nm=>nm.split(" : ")[1];
  for(let i=0;i<nb-1;i++) cons.push({a:["b",i],b:["b",i+1],k:i<2?"el":"me"});
  if(S.top[0]) cons.push({a:["t",0],b:["t",1],k:"inf",lab:"ordre de l'utilisateur"});
  if(S.top[2]) cons.push({a:["t",2],b:["t",1],k:"inf",lab:"mesure"});
  cons.push({a:["t",1],b:["b",1],k:"inf",lab:"ordres de commande"});
  const nums=shuffle(cons.map((_,i)=>i+1)), get=p=>p[0]==="b"?S.bot[p[1]]:S.top[p[1]];
  cons.forEach((c,i)=>{ c.num=nums[i]; c.fa=typ(get(c.a)); c.fb=typ(get(c.b)); if(!c.lab) c.lab=c.k==="el"?"énergie électrique":"énergie mécanique (couple, vitesse)"; });
  return {cons,fig:fx_mod_ibd(S,cons),typ};
}
/* caractéristique en escalier d'un CAN (N = partie entière de U/q) */
function fx_mod_esc(o){
  const M=2**o.n, q=o.V/M, X0=62, Y0=206, W=300, H=164, sx=W/o.V, sy=H/M;
  let s="";
  for(let k=0;k<=M;k++) s+=L(X0+k*q*sx,Y0,X0+k*q*sx,Y0-H,"v-grid")+L(X0,Y0-k*sy,X0+W,Y0-k*sy,"v-grid");
  s+=L(X0,Y0,X0+W+14,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k");
  let d=""; for(let k=0;k<M;k++){ const x1=X0+k*q*sx, x2=X0+(k+1)*q*sx, y=Y0-k*sy; d+=`${k?"L":"M"}${x1.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y.toFixed(1)} `; }
  s+=`<path d="${d.trim()}" class="v-curve"/>`;
  for(let k=0;k<M;k++) s+=T(X0-6,Y0-k*sy+4,String(k),"v-lab s","end");
  if(o.lab==="all") for(let k=0;k<=M;k++) s+=T(X0+k*q*sx,Y0+16,nf(k*q,3),"v-lab s","middle");
  else s+=T(X0,Y0+16,"0","v-lab s","middle")+T(X0+W,Y0+16,nf(o.V,2),"v-lab s","middle")+T(X0+W,Y0+30,"(Vref)","v-cap","middle");
  s+=T(X0+W+14,Y0+(o.lab==="all"?32:44),"U (V)","v-cap","end")+T(X0+8,Y0-H-6,"N","v-lab s");
  return svg(o.lab==="all"?244:256,s,"Caractéristique de transfert d'un convertisseur analogique-numérique");
}
/* pont diviseur vers l'entrée d'un CAN */
function fx_mod_pont(o){
  let s=L(96,40,96,112)+L(78,112,114,112)+L(87,122,105,122)+L(96,122,96,210)+T(72,106,"+","v-lab");
  s+=L(96,40,200,40)+L(96,210,300,210);
  s+=L(200,40,200,56)+`<rect x="190" y="56" width="20" height="44" class="v-box"/>`+L(200,100,200,140)+`<rect x="190" y="140" width="20" height="44" class="v-box"/>`+L(200,184,200,210);
  s+=T(182,82,`R1 = ${o.R1}`,"v-lab s","end")+T(182,166,`R2 = ${o.R2}`,"v-lab s","end");
  s+=`<circle cx="200" cy="120" r="3" class="v-pt"/>`+L(200,120,300,120)+rbox(300,98,92,44,["Entrée CAN",o.cib||"du microcontrôleur"]);
  s+=L(300,210,300,222)+L(286,222,314,222)+L(291,227,309,227)+L(296,232,304,232);
  s+=L(58,200,58,52,"v-el","a")+T(52,130,"U_BAT","v-lab a s","end");
  s+=L(276,204,276,126,"v-el","a")+T(282,176,"U_CAN","v-lab a s");
  return svg(240,s,"Pont diviseur entre la batterie et l'entrée du CAN");
}
/* =====================================================================
   FIGURES (préfixe f2_can_) : objets réels de la chaîne de mesure (capteur, pont diviseur, amplificateur, CAN,
   microcontrôleur), escalier du CAN à axes coupés, registre de sortie à LED, échantillonnage.
   Les valeurs tirées de l'énoncé sont posées sur la figure ; la grandeur cherchée est toujours « ? ».
   ===================================================================== */
const f2_can_n=v=>{ const r=(+v).toFixed(1).replace(/\.0$/,""); return r==="-0"?"0":r; };
const f2_can_R=(x,y,w,h,c,rx)=>`<rect x="${f2_can_n(x)}" y="${f2_can_n(y)}" width="${f2_can_n(w)}" height="${f2_can_n(h)}"${rx?` rx="${rx}"`:""} class="${c}"/>`;
const f2_can_C=(x,y,r,c)=>`<circle cx="${f2_can_n(x)}" cy="${f2_can_n(y)}" r="${f2_can_n(r)}" class="${c}"/>`;
const f2_can_D=(d,c,m)=>`<path d="${d}" class="${c}"${m?` marker-end="url(#m-${m})"`:""}/>`;
const f2_can_G=(x,y,s,k)=>`<g transform="translate(${f2_can_n(x)} ${f2_can_n(y)})${k&&k!==1?` scale(${k})`:""}">${s}</g>`;
const f2_can_sup=k=>String(k).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
/* largeur approximative d'un texte selon sa classe (police à chasse fixe pour v-lab) */
const f2_can_cw=c=>{ const t=String(c).split(" "); return t.includes("v-lab")?(t.includes("s")?7.6:9.1):t.includes("v-smb")?7.2:t.includes("v-sm")?6.4:7; };
const f2_can_tw=(t,c)=>String(t).replace(/<[^>]+>/g,"").replace(/&[a-z]+;/g,"x").length*f2_can_cw(c);
const f2_can_nm=(...l)=>l.map(t=>({t,c:"v-smb"}));
const f2_can_MCU=f2_can_nm("micro-","contrôleur");
/* étiquette d'une grandeur : cadre arrondi centré en cx, haut en y ; q = grandeur cherchée (cadre orange pointillé) */
function f2_can_tag(cx,y,t,q){ const w=f2_can_tw(t,"v-lab s")+14; return f2_can_R(cx-w/2,y,w,21,q?"v-boxq":"v-box",4)+T(cx,y+15,t,q?"v-lab s c":"v-lab s","middle"); }
/* cote horizontale à double flèche ; texte au-dessus (dy < 0) ou dessous (dy > 0) */
const f2_can_cote=(x1,x2,y,t,c,dy)=>`<line x1="${f2_can_n(x1)}" y1="${f2_can_n(y)}" x2="${f2_can_n(x2)}" y2="${f2_can_n(y)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+(t?T((x1+x2)/2,y+(dy||-5),t,c||"v-cap","middle"):"");
/* pictogrammes centrés en (0, 0), tenant dans la boîte d'un étage (o.w × o.h, environ 62 × 52) */
const f2_can_PIC={
  thermo:()=>f2_can_R(-5,-20,10,30,"v-box",5)+f2_can_C(0,12,7.5,"v-box")+f2_can_R(-2,-9,4,20,"m-c",1)+f2_can_C(0,12,4.6,"m-c")+[-15,-10,-5,0].map(y=>L(7,y,11,y,"v-thin")).join(""),
  mano:()=>{ let s=f2_can_R(-4,13,8,7,"v-box")+L(-16,20,16,20)+f2_can_C(0,-3,15,"v-wheel");
    for(let i=0;i<=6;i++){ const a=rad(225-45*i); s+=L(10.5*Math.cos(a),-3-10.5*Math.sin(a),13.5*Math.cos(a),-3-13.5*Math.sin(a),"v-thin"); }
    const a=rad(225-45*3.7); return s+L(0,-3,10*Math.cos(a),-3-10*Math.sin(a),"v-t")+f2_can_C(0,-3,2,"v-pt"); },
  force:()=>f2_can_R(-26,-14,6,28,"v-block")+f2_can_R(-20,-5,38,10,"v-body",2)+f2_can_D("M-12 -5 l2.5 -4 l2.5 4 l2.5 -4 l2.5 4 l2.5 -4 l2.5 4","v-thin")+L(13,-23,13,-7,"v-thin","k")+T(17,-15,"F","v-sm"),
  ir:()=>f2_can_R(-25,-13,19,26,"v-body",3)+f2_can_C(-15.5,-5.5,4,"v-box")+f2_can_C(-15.5,5.5,4,"v-box")+L(-11,-5.5,13,-5.5,"v-dash")+L(13,5.5,-11,5.5,"v-dash")+f2_can_R(15,-17,7,34,"v-block"),
  hall:()=>L(-27,9,27,9,"v-ink")+f2_can_D("M10 4.5 L18 9 L10 13.5 Z","m-c")+f2_can_R(-14,-17,28,17,"v-body",2)+T(0,-5,"Hall","v-sm","middle")+[-8,0,8].map(x=>L(x,0,x,5,"v-thin")).join("")+T(14,23,"I","v-sm","middle"),
  potar:()=>{ const a=rad(130); return f2_can_C(0,0,13,"v-wheel")+f2_can_C(0,0,4,"v-body")+L(0,0,11*Math.cos(a),-11*Math.sin(a),"v-ink")+f2_can_D("M-13.4 13.4 A19 19 0 1 1 19 -1","v-n")+f2_can_D("M15 -2 L23 -2 L19 5 Z","m-a"); },
  niveau:()=>f2_can_D("M-21 -19 L-21 19 L21 19 L21 -19","v-ink")+f2_can_D("M-21 -1 q5.25 -3 10.5 0 t10.5 0 t10.5 0 t10.5 0","v-n")+[5,10,15].map(y=>L(-18,y,18,y,"v-hatch")).join("")+L(11,-23,11,15,"v-thin")+f2_can_R(6,-4,10,6,"v-body",2),
  lin:()=>f2_can_R(-25,4,50,8,"v-body",2)+f2_can_R(-7,-7,14,11,"v-block",2)+`<line x1="-17" y1="-15" x2="17" y2="-15" class="v-thin" marker-start="url(#m-k)" marker-end="url(#m-k)"/>`,
  bat:()=>f2_can_R(-23,-13,42,26,"v-body",3)+f2_can_R(19,-5,5,10,"v-box",1)+L(-9,-13,-9,13,"v-thin")+L(5,-13,5,13,"v-thin")+T(12,4,"+","v-smb","middle")+T(-16,4,"−","v-smb","middle"),
  capt:()=>f2_can_R(-21,-13,42,26,"v-body",4)+f2_can_D("M-15 1 q3.75 -11 7.5 0 t7.5 0 t7.5 0 t7.5 0","v-n"),
  pont:o=>{ const e=o.w/2; return L(-e,0,-19,0)+L(-19,0,-19,-19)+L(-19,-19,-4,-19)+L(-4,-19,-4,-16)+f2_can_R(-8,-16,8,12,"v-box")+L(-4,-4,-4,4)+f2_can_R(-8,4,8,12,"v-box")+L(-4,16,-4,19)
    +L(-10,19,2,19)+L(-7,22,-1,22)+f2_can_C(-4,0,2,"v-pt")+L(-4,0,e,0)+T(5,-8,"R1","v-sm")+T(5,15,"R2","v-sm"); },
  ampli:o=>L(-o.w/2,0,-14,0)+f2_can_D("M-14 -16 L-14 16 L16 0 Z","v-box")+L(16,0,o.w/2,0)+T(-4,4.5,"G","v-smb","middle"),
  shunt:o=>L(-12,-26,-12,-19)+f2_can_D("M-15.5 -25 L-8.5 -25 L-12 -19.5 Z","m-c")+T(-5,-19,"I","v-sm")+f2_can_C(-12,-11,8,"v-wheel")+T(-12,-7,"M","v-smb","middle")+L(-12,-3,-12,3)
    +f2_can_R(-16,3,8,12,"v-box")+L(-12,15,-12,19)+L(-18,19,-6,19)+L(-15,22,-9,22)+f2_can_C(-12,0,2,"v-pt")+L(-12,0,o.w/2,0)+T(-4,14,"Rs","v-sm"),
  can:o=>L(-o.w/2,o.h/2,o.w/2,-o.h/2,"v-thin")+f2_can_D(`M${-o.w/2+6} -12 q3.5 -7 7 0 t7 0`,"v-n")+T(o.w/2-6,o.h/2-6,"01","v-smb","end"),
  cna:o=>L(-o.w/2,o.h/2,o.w/2,-o.h/2,"v-thin")+T(-o.w/2+6,-o.h/2+15,"01","v-smb")+f2_can_D(`M${o.w/2-20} 15 q3.5 -7 7 0 t7 0`,"v-n"),
  mcu:()=>{ let s=f2_can_R(-16,-12,32,24,"v-body",2); for(let i=0;i<4;i++){ const x=-10.5+7*i; s+=L(x,-12,x,-17)+L(x,12,x,17); } return s+T(0,4,"µC","v-smb","middle"); },
  radio:()=>{ let s=f2_can_R(-20,0,30,16,"v-body",2)+L(4,0,4,-13)+f2_can_C(4,-14,1.8,"v-pt"); for(let i=1;i<=3;i++){ const r=2+3.5*i, a=0.7*r; s+=f2_can_D(`M${f2_can_n(4+a)} ${f2_can_n(-14-a)} A${r} ${r} 0 0 1 ${f2_can_n(4+a)} ${f2_can_n(-14+a)}`,"v-thin"); } return s; },
  volt:()=>f2_can_C(0,-3,15,"v-wheel")+T(0,3,"V","v-lab","middle")+L(-8,10,-8,20)+L(8,10,8,20),
  ventilo:()=>f2_can_R(-25,-9,20,18,"v-body",4)+f2_can_R(-5,-2,8,4,"v-box")+[90,210,330].map(a=>{ const cx=13+7*Math.cos(rad(a)), cy=-7*Math.sin(rad(a));
    return `<ellipse cx="${f2_can_n(cx)}" cy="${f2_can_n(cy)}" rx="7.5" ry="3" class="v-body" transform="rotate(${-a} ${f2_can_n(cx)} ${f2_can_n(cy)})"/>`; }).join("")+f2_can_C(13,0,2.5,"v-box")
};
/* chaîne de mesure en ligne : o.st = étages [{pic, cap: [lignes | {t, c}], q (étage inconnu), num, mult (étages empilés), o}],
   o.lk = liens [{t, q, d}] (d : liaison numérique, trait d'information), o.top = {t, q} grandeur physique au-dessus du 1er étage,
   o.in / o.out = flèche d'entrée / de sortie avec étiquette. Étiquettes réparties sur deux rangées sans chevauchement. Renvoie {s, h}. */
function f2_can_chB(o){
  const st=o.st, k=st.length, W=o.W||62, H=52, xa=o.in?58:6, xb=o.out?342:394, G=k>1?(xb-xa-k*W)/(k-1):0, X=i=>xa+i*(W+G), tags=[];
  if(o.in&&o.in.t) tags.push({x:(6+xa)/2,t:o.in.t,q:o.in.q,lk:1});
  (o.lk||[]).forEach((l,i)=>{ if(l&&l.t&&i<k-1) tags.push({x:X(i)+W+G/2,t:l.t,q:l.q,lk:1}); });
  if(o.out&&o.out.t) tags.push({x:(X(k-1)+W+394)/2,t:o.out.t,q:o.out.q,lk:1});
  if(o.top) tags.push({x:X(0)+W/2,t:o.top.t,q:o.top.q,lk:0});
  const R=[[],[]];
  tags.sort((a,b)=>a.x-b.x).forEach(g=>{ g.w=f2_can_tw(g.t,"v-lab s")+14; g.cx=Math.min(396-g.w/2,Math.max(4+g.w/2,g.x));
    const ok0=R[0].every(h=>Math.abs(h.cx-g.cx)>(h.w+g.w)/2+6)&&R[1].every(h=>Math.abs(g.x-h.cx)>h.w/2+4);
    const ok1=R[1].every(h=>Math.abs(h.cx-g.cx)>(h.w+g.w)/2+6)&&R[0].every(h=>Math.abs(h.x-g.cx)>g.w/2+4);
    g.r=ok0?0:ok1?1:1; R[g.r].push(g); });
  const ty=4, Y=ty+(R[1].length?56:R[0].length?30:0)+8, ym=Y+H/2;
  let s="";
  const arrow=(x1,x2,d)=>L(x1,ym,x2,ym,d?"v-inf":"v-el",d?"d":"a");
  if(o.in) s+=arrow(6,xa-2,o.in.d);
  for(let i=0;i<k-1;i++) s+=arrow(X(i)+W+1,X(i+1)-2,((o.lk||[])[i]||{}).d);
  if(o.out) s+=arrow(X(k-1)+W+1,394,o.out.d);
  tags.forEach(g=>{ const ry=ty+g.r*27; s+=L(g.x,ry+21,g.x,(g.lk?ym:Y)-2,"v-dash"); });
  st.forEach((e,i)=>{ const x=X(i);
    for(let m=(e.mult||1)-1;m>0;m--) s+=f2_can_R(x+4*m,Y-4*m,W,H,"v-box",5);
    if(e.q) s+=f2_can_R(x,Y,W,H,"v-boxq",5)+T(x+W/2,Y+H/2+9,"?","v-q","middle");
    else s+=f2_can_R(x,Y,W,H,"v-box",5)+(e.pic?f2_can_G(x+W/2,Y+H/2,f2_can_PIC[e.pic](Object.assign({w:W,h:H},e.o||{}))):"");
    if(e.num) s+=numLab(x+3,Y+3,e.num);
    (e.cap||[]).forEach((c,j)=>{ const t=typeof c==="string"?c:c.t, cl=typeof c==="string"?(j?"v-lab s":"v-smb"):c.c, hw=f2_can_tw(t,cl)/2;
      s+=T(Math.min(398-hw,Math.max(2+hw,x+W/2)),Y+H+15+j*14,esc(t),cl,"middle"); }); });
  tags.forEach(g=>{ s+=f2_can_tag(g.cx,ty+g.r*27,g.t,g.q); });
  const nc=Math.max(0,...st.map(e=>(e.cap||[]).length));
  return {s,h:Y+H+nc*14+8};
}
function f2_can_chaine(o){ const b=f2_can_chB(o); return svg(Math.max(150,Math.ceil(b.h)),b.s,o.alt||"Chaîne de mesure : capteur, CAN, microcontrôleur"); }
/* escalier N(U) d'un CAN qui tronque, axes coupés (⫽) : seuls les paliers de o.k sont tracés, les autres sont résumés en pointillé.
   o.M = 2ⁿ ; o.b = {x, y, w, h} zone du tracé ; o.yl = {k: texte | {t, c, p}} étiquettes de N (rappel pointillé sauf p:false) ;
   o.xl = {j: texte | {t, c, a, p, r}} étiquettes sous l'axe à la frontière U = j·q (p : rappel vertical ; r : 2e rangée) ;
   o.u = {x: U/q, t, q} tension d'entrée repérée ; o.q = {k, t, c} largeur d'un palier (texte à droite de la marche) ;
   o.hl = palier surligné en orange ; o.ex(G) = ajouts libres (G : géométrie). Renvoie le corps SVG. */
function f2_can_escB(o){
  const b=o.b, X0=b.x, Y0=b.y+b.h, M=o.M, BW=o.bw||20, BH=14;
  const ks=[...new Set(o.k.filter(k=>k>=0&&k<M))].sort((p,q)=>p-q), grp=[];
  ks.forEach(k=>{ const g=grp[grp.length-1]; if(g&&k-g[g.length-1]<=2){ for(let j=g[g.length-1]+1;j<=k;j++) g.push(j); } else grp.push([k]); });
  const nS=grp.reduce((a,g)=>a+g.length,0), nB=grp.length-1;
  const w=(b.w-10-nB*BW)/nS, h=Math.min(o.hm||36,(b.h-4-nB*BH)/Math.max(1,nS-1));
  const P={}; let sl=0; grp.forEach((g,gi)=>g.forEach(k=>{ P[k]={x:X0+sl*w+gi*BW,y:Y0-sl*h-gi*BH}; sl++; }));
  const bx=j=>P[j]?P[j].x:P[j-1]?P[j-1].x+w:null, by=j=>P[j]?P[j].y:P[j-1]?P[j-1].y:Y0;
  let s="";
  const xB=[], yB=[]; for(let gi=0;gi<nB;gi++){ const a=P[grp[gi][grp[gi].length-1]], c=P[grp[gi+1][0]]; xB.push(a.x+w+BW/2); yB.push((a.y+c.y)/2); }
  let x1=X0; xB.forEach(x=>{ s+=L(x1,Y0,x-4,Y0)+L(x-7,Y0+5,x-1,Y0-5)+L(x+1,Y0+5,x+7,Y0-5); x1=x+4; }); s+=L(x1,Y0,X0+b.w,Y0,"v-ink","k");
  let y1=Y0; yB.forEach(y=>{ s+=L(X0,y1,X0,y+4)+L(X0-5,y+7,X0+5,y+1)+L(X0-5,y-1,X0+5,y-7); y1=y-4; }); s+=L(X0,y1,X0,b.y-14,"v-ink","k");
  s+=T(X0+8,b.y-8,o.yt||"N","v-lab s")+T(X0+b.w+4,Y0+4,o.xt||"U (V)","v-cap");
  Object.keys(o.yl||{}).forEach(k=>{ const p=P[k]; if(p&&+k>0&&o.yl[k].p!==false) s+=L(X0,p.y,p.x,p.y,"v-dash"); });
  Object.keys(o.xl||{}).forEach(j=>{ const v=o.xl[j], x=bx(+j); if(x!=null&&v.p) s+=L(x,Y0,x,by(+j),"v-dash"); });
  grp.forEach((g,gi)=>{ let d=""; g.forEach((k,j)=>{ const p=P[k]; d+=(j?`V${f2_can_n(p.y)} `:`M${f2_can_n(p.x)} ${f2_can_n(p.y)} `)+`H${f2_can_n(p.x+w)} `; });
    s+=`<path d="${d.trim()}" class="v-curve"/>`;
    if(gi<nB){ const a=P[g[g.length-1]], c=P[grp[gi+1][0]]; s+=L(a.x+w,a.y,c.x,c.y,"v-dash"); } });
  if(o.hl!=null&&P[o.hl]) s+=L(P[o.hl].x,P[o.hl].y,P[o.hl].x+w,P[o.hl].y,"v-t");
  Object.keys(o.yl||{}).forEach(k=>{ const p=P[k]; if(!p) return; const v=o.yl[k]; s+=T(X0-7,p.y+4,v.t!=null?v.t:v,v.c||"v-lab s","end"); });
  Object.keys(o.xl||{}).forEach(j=>{ const v=o.xl[j], x=bx(+j); if(x==null) return; s+=T(x,Y0+17+(v.r?15:0),v.t!=null?v.t:v,v.c||"v-lab s",v.a||"middle"); });
  if(o.u){ const k=Math.floor(o.u.x), p=P[k]; if(p){ const x=p.x+(o.u.x-k)*w; s+=L(x,Y0,x,p.y,"v-dash")+f2_can_C(x,p.y,3.5,o.u.q?"v-dot":"m-a")+T(x,Y0+17,o.u.t,o.u.q?"v-lab s c":"v-lab s a","middle"); } }
  if(o.q){ const p=P[o.q.k]; if(p){ const yc=p.y-Math.min(13,h*0.5); s+=f2_can_cote(p.x,p.x+w,yc,"")+T(p.x+w+5,yc+4,o.q.t,o.q.c||"v-lab s"); } }
  if(o.ex) s+=o.ex({P,w,h,X0,Y0,bx,by});
  return s;
}
function f2_can_esc(o){ const H=o.H||230;
  return svg(H,f2_can_escB(o)+(o.tag?f2_can_tag(o.tag.x||230,4,o.tag.t,o.tag.q):"")+(o.cap?T(200,H-7,o.cap,"v-cap","middle"):""),o.alt||"Caractéristique en escalier d'un convertisseur analogique-numérique"); }
/* N1 : effet du nombre de bits ou de Vref sur le quantum — deux escaliers « avant » et « après » (axes coupés) */
function f2_can_paire(o){
  const one=(x0,n,vl,ql,qc,ti,st)=>{ const M=2**n; return T(x0+62,16,ti,"v-smb","middle")+(st?T(x0+62,31,st,"v-cap","middle"):"")
    +f2_can_escB({M,b:{x:x0,y:56,w:128,h:116},k:[0,1,2,M-1],yl:{0:"0",[M-1]:nf(M-1,0)},xl:{0:"0",[M]:{t:vl,a:"end"}},q:{k:1,t:ql,c:qc},xt:"U",bw:18}); };
  const s=one(46,o.n1,"Vref","q","v-lab s","Avant : CAN "+o.n1+" bits","tension de référence Vref")+L(200,8,200,200,"v-dash")
    +one(250,o.n2,o.kV>1?"2 × Vref":"Vref","q' = ?","v-lab s c","Après : CAN "+o.n2+" bits",o.kV>1?"tension de référence doublée":"même tension de référence");
  return svg(206,s,"Escaliers d'un CAN avant et après la modification");
}
/* registre de sortie d'un convertisseur : une LED et une case par bit (poids fort à gauche, groupes de 4 bits) ;
   o.bits = "0110…" (null : bits inconnus « ? ») ; o.pw = "pow" (2⁷…) | "val" (128…) | absent ; o.top = titre ; o.tag = {t, q} */
function f2_can_regB(o){
  const n=o.n, gg=n>8?5:7, ng=Math.floor((n-1)/4), cw=Math.min(34,(352-ng*gg)/n), x0=200-(n*cw+ng*gg)/2, X=i=>x0+i*cw+(ng-Math.floor((n-1-i)/4))*gg;
  let s=o.top?T(200,16,o.top,"v-cap","middle"):""; const y=o.top?24:4;
  for(let i=0;i<n;i++){ const x=X(i), cx=x+cw/2, p=n-1-i, b=o.bits?o.bits[i]:null, r=Math.min(8,cw/2-4);
    if(o.pw) s+=T(cx,y+12,o.pw==="pow"?`2${f2_can_sup(p)}`:nf(2**p,0),"v-lab s","middle");
    s+=f2_can_C(cx,y+28,r,b==null?"v-boxq":b==="1"?"m-a":"v-wheel");
    s+=f2_can_R(x+2,y+41,cw-4,28,b==null?"v-boxq":"v-box",3)+T(cx,y+60,b==null?"?":b,b==null?"v-lab c":"v-lab","middle");
    s+=T(cx,y+84,`b${p}`,"v-sm","middle"); }
  let h=y+92; if(o.tag){ s+=f2_can_tag(200,h,o.tag.t,o.tag.q); h+=27; }
  return {s,h:h+4};
}
function f2_can_reg(o){ const b=f2_can_regB(o); return svg(Math.max(150,b.h),b.s,o.alt||"Registre de sortie du convertisseur, une LED par bit"); }
/* N2 : registre lu en hexadécimal, un chiffre par groupe de 4 bits */
function f2_can_hex(o){
  const d=o.h.split(""), m=d.length, cw=66, x0=210-m*cw/2;
  let s=T(200,16,`Registre du CAN ${o.n} bits, affiché en hexadécimal`,"v-cap","middle")+T(x0-8,80,"0x","v-lab","end");
  d.forEach((c,i)=>{ const x=x0+i*cw, p=m-1-i; s+=T(x+cw/2,44,`16${f2_can_sup(p)}`,"v-lab s","middle")+f2_can_R(x+5,54,cw-10,38,"v-box",4)+T(x+cw/2,79,c,"v-lab","middle"); });
  return svg(150,s+f2_can_tag(200,110,"N = ?",true),`Registre hexadécimal 0x${o.h}`);
}
/* N1 : combien de bits pour M valeurs ? CAN, bus de n fils (n inconnu), liste des codes de 0 à M − 1 */
function f2_can_val(o){
  const M=o.M; let s=L(6,84,40,84,"v-el","a")+T(22,74,"U","v-lab s","middle");
  s+=f2_can_R(42,58,62,52,"v-box",5)+f2_can_G(73,84,f2_can_PIC.can({w:62,h:52}))+T(73,128,"CAN","v-smb","middle");
  s+=L(104,84,152,84,"v-vec","k")+L(123,94,133,74)+L(128,72,128,49,"v-dash")+f2_can_tag(124,26,"n = ?",true);
  [["000…000","0"],["000…001","1"],["000…010","2"],null,["111…111",nf(M-1,0)]].forEach((r,i)=>{ const y=40+i*24;
    s+=r?T(162,y,r[0],"v-lab s")+T(220,y,"→ N =","v-lab s")+T(264,y,r[1],"v-lab s"):T(190,y-2,"⋮","v-lab","middle"); });
  s+=f2_can_D("M318 28 q8 0 8 8 V76 q0 8 8 8 q-8 0 -8 8 V132 q0 8 -8 8","v-thin")+T(338,82,nf(M,0),"v-lab s")+T(338,98,"valeurs","v-cap");
  return svg(160,s,`Convertisseur sur n bits : ${nf(M,0)} codes différents`);
}
/* N2 : échantillonnage d'un signal à fe pendant une durée d, chaque échantillon rangé sur 2 octets */
function f2_can_ech(o){
  const X0=36, Y0=130, H=74, xb=250, f=x=>Y0-H*(0.52+0.26*Math.sin((x-X0)/34)+0.12*Math.sin((x-X0)/11+1));
  let s=L(X0,Y0,X0,Y0-H-14,"v-ink","k")+T(X0+8,Y0-H-8,"U","v-lab s");
  s+=L(X0,Y0,xb-4,Y0)+L(xb-7,Y0+5,xb-1,Y0-5)+L(xb+1,Y0+5,xb+7,Y0-5)+L(xb+4,Y0,362,Y0,"v-ink","k")+T(366,Y0+4,"t","v-lab s");
  let d1="", d2=""; for(let x=X0;x<=xb-8;x+=2) d1+=`${d1?"L":"M"}${f2_can_n(x)} ${f2_can_n(f(x))} `; for(let x=xb+10;x<=350;x+=2) d2+=`${d2?"L":"M"}${f2_can_n(x)} ${f2_can_n(f(x))} `;
  s+=`<path d="${d1.trim()}" class="v-dash"/><path d="${d2.trim()}" class="v-dash"/>`;
  const xs=[]; for(let i=0;i<9;i++) xs.push(X0+12+i*24); for(let i=0;i<4;i++) xs.push(xb+16+i*24);
  xs.forEach(x=>{ s+=L(x,Y0,x,f(x),"v-thin")+f2_can_C(x,f(x),3.4,"m-a"); });
  s+=f2_can_cote(xs[0],xs[1],Y0+12,"Te","v-lab s",15)+f2_can_cote(xs[0],xs[xs.length-1],Y0+38,`durée = ${nf(o.d,0)} s`,"v-lab s",15);
  const ym=Y0+66, blk=(x,l)=>f2_can_R(x,ym,14,15,"v-box",2)+f2_can_R(x+14,ym,14,15,"v-box",2)+T(x+14,ym+28,l,"v-sm","middle");
  s+=T(X0,ym+12,"mémoire :","v-cap"); let xm=100; ["1","2","3"].forEach(l=>{ s+=blk(xm,`éch. ${l}`); xm+=38; }); s+=T(xm+8,ym+11,"…","v-lab s","middle"); xm+=24; s+=blk(xm,"dernier");
  s+=T(xm+40,ym+12,"1 éch. = 2 octets","v-cap");
  s+=f2_can_tag(104,4,`fe = ${nf(o.fe,0)} Hz`)+f2_can_tag(o.ask==="mem"?300:282,4,o.ask==="mem"?"mémoire = ? ko":"nombre d'échantillons = ?",true);
  return svg(236,s,`Signal échantillonné à ${nf(o.fe,0)} Hz pendant ${nf(o.d,0)} s, échantillons rangés en mémoire`);
}
/* N3 : deux CAN possibles pour un même signal ; mode 2 : plages 0 → Vref comparées à la plage du signal (même échelle) */
function f2_can_deux(o){
  const Ys=[50,138], sx=34, x0=174;
  let s=f2_can_R(6,68,58,52,"v-box",5)+f2_can_G(35,94,f2_can_PIC.capt({w:58,h:52}))+T(35,135,"signal","v-smb","middle")+T(35,149,`0 à ${nf(o.Um,1)} V`,"v-lab s","middle");
  s+=L(64,94,80,94,"v-el")+L(80,Ys[0],80,Ys[1],"v-el")+f2_can_C(80,94,2.5,"v-pt");
  [["A",10,5],["B",12,3.3]].forEach(([nm,n,V],i)=>{ const y=Ys[i];
    s+=L(80,y,96,y,"v-el","a")+f2_can_R(98,y-24,54,48,"v-box",5)+f2_can_G(125,y,f2_can_PIC.can({w:54,h:48}))+T(125,y-30,`CAN ${nm}`,"v-smb","middle");
    if(o.mode===1){ s+=T(166,y-4,`${n} bits`,"v-lab s")+T(166,y+13,`Vref = ${nf(V,1)} V`,"v-lab s"); if(nm==="B") s+=f2_can_tag(330,y-11,"q_B = ?",true); }
    else s+=f2_can_R(x0,y-21,sx*V,17,"v-box",2)+T(x0+sx*V/2,y-8,`0 à ${nf(V,1)} V`,"v-lab s","middle")+f2_can_R(x0,y+2,sx*o.Um,15,"v-cone",2)+T(x0+sx*o.Um+5,y+14,`${nf(o.Um,1)} V`,"v-lab s"); });
  if(o.mode!==1) s+=f2_can_R(x0-6,178,18,10,"v-box",2)+T(x0+18,187,"plage du CAN (0 à Vref)","v-cap")+f2_can_R(x0+6,194,18,10,"v-cone",2)+T(x0+30,203,"signal à mesurer","v-cap");
  s+=T(o.mode===1?240:96,o.mode===1?194:194,`résolution exigée : ${nf(o.r,0)} mV`,"v-cap","middle");
  return svg(212,s,"Un signal et deux convertisseurs possibles");
}
/* N3 : caractéristique U = f(grandeur) d'un capteur à décalage ; aucun point de fonctionnement n'est placé */
function f2_can_loi(o){
  const t=o.tmp, xmin=t?-10:0, xmax=t?50:10, ym=t?1.25:5, X0=62, X1=346, Yb=200, Yt=58, px=x=>X0+(x-xmin)/(xmax-xmin)*(X1-X0), py=u=>Yb-u/ym*(Yb-Yt), U=x=>t?0.5+0.01*x:0.5+0.4*x;
  let s="";
  (t?[-10,0,10,20,30,40,50]:[0,2,4,6,8,10]).forEach(x=>{ s+=L(px(x),Yb,px(x),Yt,"v-grid")+T(px(x),Yb+16,nf(x,0),"v-lab s","middle"); });
  (t?[0,0.25,0.5,0.75,1,1.25]:[0,1,2,3,4,5]).forEach(u=>{ s+=L(X0,py(u),X1,py(u),"v-grid")+T(X0-6,py(u)+4,nf(u,2),"v-lab s","end"); });
  s+=L(X0,Yb,X1+14,Yb,"v-ink","k")+L(X0,Yb,X0,Yt-16,"v-ink","k")+T(X0+8,Yt-10,"U (V)","v-cap")+T(X1+14,Yb+32,t?"θ (°C)":"p (bar)","v-cap","end");
  s+=L(px(xmin),py(U(xmin)),px(xmax),py(U(xmax)),"v-curve")+f2_can_C(px(0),py(0.5),4,"m-a")+f2_can_C(px(xmax),py(U(xmax)),4,"m-a");
  s+=T(px(0)+8,py(0.5)+18,t?"0,5 V à 0 °C":"0,5 V à 0 bar","v-lab s a")+T(px(xmax)-8,py(U(xmax))-10,t?"1 V à 50 °C":"4,5 V à 10 bar","v-lab s a","end");
  return svg(240,s+f2_can_tag(204,4,`tension lue : ${o.Ut} V → ${t?"θ":"p"} = ?`,true),`Caractéristique du capteur : ${t?"0,5 V à 0 °C":"0,5 V à 0 bar"}`);
}
/* N3 : repérer l'erreur d'un élève — en haut la situation (corps SVG de hauteur th), en bas sa copie */
function f2_can_copie(top,th,lines,alt){
  const y=th+6, hh=32+lines.length*19;
  let s=top+`<path d="M24 ${y} H360 L376 ${y+16} V${y+hh} H24 Z" class="v-box"/><path d="M360 ${y} V${y+16} H376" class="v-thin"/>`+T(36,y+17,"Copie de l'élève","v-cap");
  lines.forEach((l,i)=>{ s+=T(36,y+38+i*19,esc(l),"v-lab s"); });
  return svg(Math.min(280,Math.max(150,y+hh+6)),s,alt);
}
/* =====================================================================
   3. NUMÉRISATION : CAN, CNA — info-numerisation
   ===================================================================== */
const QC="(convention q = Vref / 2ⁿ)";
const bin=(N,n)=>N.toString(2).padStart(n,"0").replace(/(?=(\d{4})+$)/g," ").trim();
const SN1=[
  /* quantum */
  ()=>{ const V=rnd([3.3,5,2.5,4.096]), n=rnd([8,10,12]), q=V/2**n*1000, M=2**n;
    const fig=f2_can_esc({M,b:{x:64,y:30,w:286,h:150},k:[0,1,2,M-2,M-1],yl:{0:"0",1:"1",2:"2",[M-1]:nf(M-1,0)},xl:{0:"0",[M]:{t:`Vref = ${nf(V,3)} V`,p:1,a:"end"}},
      q:{k:1,t:"q = ?",c:"v-lab s c"},cap:`CAN ${n} bits : 2${f2_can_sup(n)} paliers de même largeur q, de 0 à Vref`,alt:`Escalier d'un CAN ${n} bits entre 0 et Vref`});
    return {fig,q:`Un CAN de ${n} bits a une tension de référence Vref = ${nf(V,3)} V. Avec la convention q = Vref / 2ⁿ, quel est son quantum en mV ?`,type:"num",ans:q,tolR:0.02,unit:"mV",expl:`${F(`q = Vref / 2ⁿ = ${nf(V,3)} / ${nf(2**n,0)} = ${s3(q)} mV`)}.`}; },
  /* N maximal */
  ()=>{ const n=rnd([6,8,10,12,14,16]), N=2**n-1;
    return {fig:f2_can_reg({n,bits:"1".repeat(n),top:`Sortie d'un CAN ${n} bits : tous les bits à 1`,tag:{t:"N max = ?",q:1},alt:`Registre de sortie d'un CAN ${n} bits, tous les bits à 1`}),q:`Quelle est la plus grande valeur numérique N que peut renvoyer un CAN de ${n} bits ?`,type:"num",ans:N,tolA:0,unit:"",expl:`Sur ${n} bits on code 2^${n} = ${nf(2**n,0)} valeurs, de 0 à 2ⁿ − 1 = ${F(nf(N,0))}.`}; },
  /* nombre de bits à partir du nombre de valeurs */
  ()=>{ const n=rnd([4,6,8,10,12,16]);
    return {fig:f2_can_val({M:2**n}),q:`Un convertisseur peut coder ${nf(2**n,0)} valeurs différentes. Sur combien de bits travaille-t-il ?`,type:"num",ans:n,tolA:0,unit:"bits",expl:`2ⁿ = ${nf(2**n,0)} donne ${F(`n = ${n} bits`)}.`}; },
  /* U = N·q, q donné */
  ()=>{ const [n,V]=rnd([[10,5],[10,3.3],[8,5],[12,3.3]]), q=V/2**n, N=ri(Math.round(0.1*2**n),Math.round(0.9*2**n)), U=N*q, M=2**n;
    const fig=f2_can_esc({M,b:{x:84,y:30,w:266,h:150},k:[0,1,N-1,N,N+1,M-1],yl:{0:"0",1:"1",[N]:`N = ${nf(N,0)}`},xl:{0:"0",[N]:{t:"U = ?",c:"v-lab s c",p:1},[M]:"Vref"},
      q:{k:N,t:`q = ${nf(q*1000,3)} mV`},hl:N,cap:`CAN ${n} bits · axes coupés (paliers non dessinés)`,alt:`Escalier d'un CAN ${n} bits : palier N = ${nf(N,0)}`});
    return {fig,ctx:`CAN ${n} bits de quantum q = ${nf(q*1000,3)} mV ${QC}.`,q:`Le code de sortie vaut N = ${nf(N,0)}. Quelle tension d'entrée cela représente-t-il ?`,type:"num",ans:U,tolR:0.02,unit:"V",expl:`${F(`U = N·q = ${nf(N,0)} × ${nf(q*1000,3)} mV = ${s3(U)} V`)}.`}; },
  /* N = partie entière de U/q, q donné */
  ()=>{ const [n,V]=rnd([[10,5],[10,3.3],[8,5],[8,3.3]]), q=V/2**n, M=2**n; let U,N; do{ U=Math.round(V*(0.1+0.8*Math.random())*100)/100; N=Math.floor(U/q); }while(U/q-N<0.15||U/q-N>0.85);
    const fig=f2_can_esc({M,b:{x:84,y:30,w:266,h:150},k:[0,1,N-1,N,N+1,M-1],yl:{0:"0",1:"1",[N]:{t:"N = ?",c:"v-lab s c"}},xl:{0:"0",[M]:"Vref"},u:{x:U/q,t:`U = ${nf(U,2)} V`},
      q:{k:N,t:`q = ${nf(q*1000,3)} mV`},hl:N,cap:`CAN ${n} bits · axes coupés (paliers non dessinés)`,alt:`Escalier d'un CAN ${n} bits et tension d'entrée U = ${nf(U,2)} V`});
    return {fig,ctx:`CAN ${n} bits de quantum q = ${nf(q*1000,3)} mV ${QC}.`,q:`La tension d'entrée vaut ${nf(U,2)} V. Quelle valeur N le CAN renvoie-t-il (partie entière de U/q) ?`,type:"num",ans:N,tolA:0,unit:"",expl:`U / q = ${nf(U,2)} / ${nf(q,6)} = ${nf(U/q,2)} ; partie entière : ${F(`N = ${nf(N,0)}`)}.`}; },
  /* effet du nombre de bits ou de Vref sur q */
  ()=>{ const S=rnd([["On passe d'un CAN 8 bits à un CAN 10 bits, avec la même Vref.","Il est divisé par 4","2¹⁰ / 2⁸ = 4 : il y a 4 fois plus de niveaux sur la même plage",8,10,1],["On passe d'un CAN 10 bits à un CAN 11 bits, avec la même Vref.","Il est divisé par 2","un bit de plus double le nombre de niveaux",10,11,1],["On garde 10 bits mais on double la tension de référence Vref.","Il est multiplié par 2","q = Vref / 2ⁿ est proportionnel à Vref",10,10,2],["On passe d'un CAN 12 bits à un CAN 10 bits, avec la même Vref.","Il est multiplié par 4","2¹² / 2¹⁰ = 4 : il y a 4 fois moins de niveaux",12,10,1]]);
    const all=["Il est divisé par 2","Il est divisé par 4","Il est multiplié par 2","Il est multiplié par 4","Il ne change pas"];
    return {fig:f2_can_paire({n1:S[3],n2:S[4],kV:S[5]}),ctx:S[0],q:"Que devient le quantum q = Vref / 2ⁿ ?",type:"ch",...mc(S[1],pick(all.filter(x=>x!==S[1]),3)),expl:`${B(S[1])} : ${S[2]}.`}; },
  /* binaire → décimal */
  ()=>{ const n=rnd([8,8,10]), N=ri(20,2**n-20), b=N.toString(2).padStart(n,"0"), terms=[];
    for(let i=0;i<n;i++) if(b[i]==="1") terms.push(nf(2**(n-1-i),0));
    return {fig:f2_can_reg({n,bits:b,pw:"pow",top:`Mot renvoyé par le CAN ${n} bits (une LED allumée par bit à 1)`,tag:{t:"N = ?",q:1},alt:`Mot binaire ${bin(N,n)} affiché sur ${n} LED`}),q:`Un CAN de ${n} bits renvoie le mot binaire ${bin(N,n)}. Quelle est la valeur décimale de N ?`,type:"num",ans:N,tolA:0,unit:"",expl:`On additionne les poids des bits à 1 : ${terms.join(" + ")} = ${F(nf(N,0))}.`}; },
  /* décimal → binaire */
  ()=>{ const N=ri(17,250), ok=bin(N,8), w=new Set(); let tr=0;
    while(w.size<3&&tr<50){ tr++; const c=rnd([N^(1<<ri(0,7)),N+1,N-1,parseInt(N.toString(2).padStart(8,"0").split("").reverse().join(""),2)]); if(c>=0&&c<256&&c!==N) w.add(bin(c,8)); }
    return {fig:f2_can_reg({n:8,bits:null,pw:"val",top:`N = ${N} à écrire sur 8 bits (poids de chaque bit au-dessus)`,alt:`Huit bits à trouver pour écrire N = ${N}`}),q:`Quelle est l'écriture binaire sur 8 bits de N = ${N} ?`,type:"ch",...mc(ok,[...w]),expl:`${N} = ${N.toString(2).split("").map((x,i,a)=>x==="1"?2**(a.length-1-i):0).filter(x=>x).join(" + ")} : ${B(ok)}.`}; },
  /* cours sur figure : rôle du CAN et du CNA dans une chaîne réelle, sens du quantum sur la caractéristique */
  ()=>{ const K=[["Sur cette chaîne, que réalise le bloc ① placé entre le capteur et le microcontrôleur ?","Il transforme une tension analogique en un nombre binaire",["Il transforme un nombre binaire en une tension analogique","Il amplifie la tension délivrée par le capteur","Il transforme une tension continue en tension alternative"],"c'est un convertisseur analogique-numérique (CAN)"],
      ["Sur cette chaîne, que réalise le bloc ② placé entre le microcontrôleur et le ventilateur ?","Il transforme un nombre binaire en une tension analogique",["Il transforme une tension analogique en un nombre binaire","Il mesure la fréquence d'un signal","Il stocke les valeurs mesurées en mémoire"],"c'est un convertisseur numérique-analogique (CNA)"],
      ["Sur la caractéristique de ce CAN, que représente la largeur q d'une marche (le quantum) ?","La plus petite variation de tension qui fait changer N d'une unité",["La plus grande tension que le CAN peut convertir","Le nombre de bits du convertisseur","La durée d'une conversion"],"c'est le quantum"]];
    const i=ri(0,2), [q,ok,w,qui]=K[i]; let fig;
    if(i<2){ const qq=5/256, u1=Math.round((0.6+1.8*Math.random())*100)/100, N1=Math.floor(u1/qq), N2=ri(60,220);
      fig=f2_can_chaine({W:56,st:[{pic:"thermo",cap:f2_can_nm("capteur de","température")},{q:1,num:"1"},{pic:"mcu",cap:f2_can_MCU},{q:1,num:"2"},{pic:"ventilo",cap:f2_can_nm("ventilateur")}],
        lk:[{t:`U = ${nf(u1,2)} V`},{t:`N = ${bin(N1,8)}`,d:1},{t:`N = ${bin(N2,8)}`,d:1},{t:`U = ${nf(N2*qq,2)} V`}],alt:"Chaîne : capteur de température, bloc 1, microcontrôleur, bloc 2, ventilateur"}); }
    else fig=f2_can_esc({M:8,b:{x:56,y:30,w:290,h:150},k:[0,1,2,3,4,5,6,7],yl:{0:"000",1:"001",2:"010",3:"011",4:"100",5:"101",6:"110",7:"111"},xl:{0:"0",8:{t:"Vref",p:1}},q:{k:2,t:"q",c:"v-lab s c"},hl:2,
      cap:"Caractéristique d'un CAN 3 bits : N en fonction de U",alt:"Caractéristique en escalier d'un CAN 3 bits, largeur q d'une marche"});
    return {fig,q,type:"ch",...mc(ok,w),expl:`${B(ok)} : ${qui}.`}; },
  /* lecture de la caractéristique en escalier */
  ()=>{ const [n,V]=rnd([[3,2],[3,4],[3,8],[3,3.2],[2,2],[2,4]]), M=2**n, q=V/M, k=ri(1,M-2), U=Number(((k+rnd([0.3,0.5,0.7]))*q).toFixed(3));
    return {fig:fx_mod_esc({n,V,lab:"all"}),q:`Caractéristique d'un CAN ${n} bits (N = partie entière de U/q). Quelle valeur N obtient-on pour U = ${nf(U,3)} V ?`,type:"num",ans:k,tolA:0,unit:"",
      expl:`q = ${nf(q,3)} V ; U / q = ${nf(U,3)} / ${nf(q,3)} = ${nf(U/q,2)} : on est sur le palier ${F(`N = ${k}`)}.`}; },
  /* tension donnant le code maximal */
  ()=>{ const n=rnd([3,4,6]), V=rnd([5,3.3,4]), q=V/2**n, U=(2**n-1)*q, M=2**n, ks=M<=8?[0,1,2,3,4,5,6,7]:[0,1,2,M-3,M-2,M-1], yl={};
    ks.forEach(k=>{ if(M<=8||k<3||k===M-1) yl[k]=nf(k,0); });
    const fig=f2_can_esc({M,b:{x:60,y:30,w:290,h:150},k:ks,yl,xl:{0:"0",[M-1]:{t:"U = ?",c:"v-lab s c",p:1},[M]:{t:`Vref = ${nf(V,1)} V`,p:1,a:"end",r:1}},hl:M-1,
      cap:`CAN ${n} bits${M>8?" · axes coupés (paliers non dessinés)":" : tous les paliers"}`,H:240,alt:`Escalier d'un CAN ${n} bits jusqu'à Vref = ${nf(V,1)} V`});
    return {fig,q:`Un CAN de ${n} bits (Vref = ${nf(V,1)} V, convention q = Vref / 2ⁿ) renvoie sa valeur maximale. À partir de quelle tension d'entrée cela se produit-il ?`,type:"num",ans:U,tolR:0.02,unit:"V",
      expl:`N max = 2ⁿ − 1 = ${2**n-1} ; q = ${nf(q,4)} V ; ${F(`U = ${2**n-1} × ${nf(q,4)} = ${s3(U)} V`)}, un quantum en dessous de Vref.`}; },
  /* résolution relative */
  ()=>{ const n=rnd([6,8,10,12]), r=100/2**n, M=2**n;
    const fig=f2_can_esc({M,b:{x:64,y:30,w:286,h:150},k:[0,1,2,M-2,M-1],yl:{0:"0",1:"1",2:"2",[M-1]:nf(M-1,0)},xl:{0:"0 %",[M]:{t:"Vref = 100 %",p:1,a:"end"}},
      q:{k:1,t:"q = ? % de Vref",c:"v-lab s c"},xt:"U",cap:`CAN ${n} bits : tension d'entrée en % de la pleine échelle Vref`,alt:`Escalier d'un CAN ${n} bits, tension en pourcentage de Vref`});
    return {fig,q:`Quelle est la résolution d'un CAN de ${n} bits, exprimée en pourcentage de la pleine échelle (q / Vref × 100, avec la convention q = Vref / 2ⁿ) ?`,type:"num",ans:r,tolR:0.02,unit:"%",expl:`q / Vref = 1 / 2ⁿ = 1 / ${nf(2**n,0)}, soit ${F(`${s3(r)} %`)}.`}; }
];
const CAPT=[{c:"Capteur de température",s:10,su:"mV/°C",u:"°C",k:1,pic:"thermo",sym:"θ",cn:"capteur de température"},{c:"Capteur de pression",s:45,su:"mV/kPa",u:"kPa",k:1,pic:"mano",sym:"p",cn:"capteur de pression"},
  {c:"Capteur de force (jauge et amplificateur)",s:2,su:"mV/N",u:"N",k:1,pic:"force",sym:"F",cn:"capteur de force"},{c:"Capteur de distance infrarouge (zone linéaire)",s:25,su:"mV/cm",u:"cm",k:1,pic:"ir",sym:"d",cn:"capteur de distance IR"},
  {c:"Capteur de courant à effet Hall",s:100,su:"mV/A",u:"mA",k:1000,pic:"hall",sym:"I",cn:"capteur de courant"},{c:"Potentiomètre angulaire",s:15,su:"mV/°",u:"°",k:1,pic:"potar",sym:"θ",cn:"potentiomètre"}];
const SN2=[
  /* U → N, q à calculer */
  ()=>{ const V=rnd([3.3,5]), n=rnd([8,10,12]), q=V/2**n, M=2**n; let U,N,tr=0; do{ U=Math.round(V*(0.15+0.75*Math.random())*100)/100; N=Math.floor(U/q); tr++; }while((U/q-N<0.2||U/q-N>0.8)&&tr<200);
    const fig=f2_can_esc({M,b:{x:84,y:30,w:266,h:150},k:[0,1,N-1,N,N+1,M-1],yl:{0:"0",1:"1",[N]:{t:"N = ?",c:"v-lab s c"}},xl:{0:"0",[M]:`Vref = ${nf(V,1)} V`},u:{x:U/q,t:`U = ${nf(U,2)} V`},
      q:{k:N,t:"q"},hl:N,cap:`CAN ${n} bits · axes coupés (paliers non dessinés)`,alt:`Escalier d'un CAN ${n} bits et tension d'entrée U = ${nf(U,2)} V`});
    return {fig,ctx:`CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:`Calcule le quantum, puis la valeur N renvoyée pour une tension d'entrée de ${nf(U,2)} V (partie entière de U/q, en gardant q non arrondi).`,type:"num",ans:N,tolA:0,unit:"",
      expl:`q = ${nf(V,1)} / ${nf(2**n,0)} = ${nf(q*1000,3)} mV ; U / q = ${nf(U/q,2)} ; ${F(`N = ${nf(N,0)}`)}.`}; },
  /* N → U, q à calculer */
  ()=>{ const V=rnd([3.3,5]), n=rnd([8,10,12]), q=V/2**n, N=Math.floor(2**n*rnd([0.2,0.45,0.7,0.9])), U=N*q, M=2**n;
    const fig=f2_can_esc({M,b:{x:84,y:30,w:266,h:150},k:[0,1,N-1,N,N+1,M-1],yl:{0:"0",1:"1",[N]:`N = ${nf(N,0)}`},xl:{0:"0",[N]:{t:"U = ?",c:"v-lab s c",p:1},[M]:`Vref = ${nf(V,1)} V`},
      q:{k:N,t:"q"},hl:N,cap:`CAN ${n} bits · axes coupés (paliers non dessinés)`,alt:`Escalier d'un CAN ${n} bits : palier N = ${nf(N,0)}`});
    return {fig,ctx:`CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:`Le programme lit le code N = ${nf(N,0)}. Quelle tension d'entrée le CAN a-t-il mesurée ?`,type:"num",ans:U,tolR:0.02,unit:"V",
      expl:`q = ${nf(V,1)} / ${nf(2**n,0)} = ${nf(q*1000,3)} mV ; ${F(`U = N·q = ${nf(N,0)} × ${nf(q*1000,3)} mV = ${s3(U)} V`)}.`}; },
  /* résolution en grandeur physique */
  ()=>{ const C=rnd(CAPT), V=rnd([3.3,5]), n=rnd([8,10,12]), q=V/2**n*1000, r=q/C.s*C.k;
    const fig=f2_can_chaine({st:[{pic:C.pic,cap:[{t:C.cn,c:"v-smb"},`${C.s} ${C.su}`]},{pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]},{pic:"mcu",cap:f2_can_MCU}],
      top:{t:`Δ${C.sym} = ? ${C.u}`,q:1},lk:[{t:"ΔU = q"},{t:"ΔN = 1",d:1}],alt:`Chaîne de mesure : ${lc1(C.c)}, CAN ${n} bits, microcontrôleur`});
    return {fig,ctx:`${C.c} de sensibilité ${C.s} ${C.su}, relié à un CAN ${n} bits de référence ${nf(V,1)} V ${QC}.`,q:`Quelle est la résolution de la mesure, exprimée en ${C.u} ?`,type:"num",ans:r,tolR:0.03,unit:C.u,
      expl:`q = ${nf(V,1)} / ${nf(2**n,0)} = ${nf(q,3)} mV. Un quantum correspond à q / s : ${F(`${nf(q,3)} / ${C.s}${C.k>1?" × 1 000":""} = ${s3(r)} ${C.u}`)}.`}; },
  /* grandeur physique → N */
  ()=>{ const C=rnd([{c:"Capteur de température LM35",s:10,su:"mV/°C",u:"°C",x:[18.5,23.5,37,62.5],pic:"thermo",sym:"θ",cn:"capteur LM35"},{c:"Capteur de pression",s:40,su:"mV/kPa",u:"kPa",x:[25,40,55,70],pic:"mano",sym:"p",cn:"capteur de pression"},{c:"Capteur de distance",s:20,su:"mV/cm",u:"cm",x:[35,60,90,120],pic:"ir",sym:"d",cn:"capteur de distance"}]);
    const V=rnd([3.3,5]), n=rnd([10,12]), q=V/2**n; let x,U,N,tr=0; do{ x=rnd(C.x); U=C.s*x/1000; N=Math.floor(U/q); tr++; }while((U>0.95*V||U/q-N<0.1||U/q-N>0.9)&&tr<50);
    if(U>0.95*V){ x=C.x[0]; U=C.s*x/1000; N=Math.floor(U/q); }
    const fig=f2_can_chaine({st:[{pic:C.pic,cap:[{t:C.cn,c:"v-smb"},`${C.s} ${C.su}`]},{pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]},{pic:"mcu",cap:f2_can_MCU}],
      top:{t:`${C.sym} = ${nf(x,1)} ${C.u}`},lk:[{t:"U"},{t:"N = ?",q:1,d:1}],alt:`Chaîne de mesure : ${lc1(C.c)}, CAN ${n} bits, microcontrôleur`});
    return {fig,ctx:`${C.c} : ${C.s} ${C.su}. CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:`La grandeur mesurée vaut ${nf(x,1)} ${C.u}. Quelle valeur N le CAN renvoie-t-il ?`,type:"num",ans:N,tolA:1,unit:"",
      expl:`U = ${C.s} mV × ${nf(x,1)} = ${nf(U,3)} V ; q = ${nf(q*1000,3)} mV ; U / q = ${nf(U/q,2)} ; ${F(`N = ${nf(N,0)}`)}.`}; },
  /* N → grandeur physique */
  ()=>{ const C=rnd([{c:"Potentiomètre angulaire",r:[270,300],u:"°",pic:"potar",sym:"θ",cn:"potentiomètre"},{c:"Capteur de niveau d'eau",r:[1.5,2,3],u:"m",pic:"niveau",sym:"h",cn:"capteur de niveau"},{c:"Capteur de position linéaire",r:[100,150,200],u:"mm",pic:"lin",sym:"x",cn:"capteur de position"}]);
    const Rg=rnd(C.r), V=rnd([3.3,5]), n=rnd([10,12]), N=ri(Math.round(0.15*2**n),Math.round(0.85*2**n)), x=N/2**n*Rg;
    const fig=f2_can_chaine({st:[{pic:C.pic,cap:[{t:C.cn,c:"v-smb"},`0 V → 0 ${C.u}`,`${nf(V,1)} V → ${nf(Rg,1)} ${C.u}`]},{pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]},{pic:"mcu",cap:f2_can_MCU}],
      top:{t:`${C.sym} = ? ${C.u}`,q:1},lk:[{t:"U"},{t:`N = ${nf(N,0)}`,d:1}],alt:`Chaîne de mesure : ${lc1(C.c)}, CAN ${n} bits, microcontrôleur`});
    return {fig,ctx:`${C.c} : 0 V pour 0 ${C.u}, ${nf(V,1)} V pour ${nf(Rg,1)} ${C.u} (variation linéaire). CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:`Le programme lit N = ${nf(N,0)}. Quelle est la valeur de la grandeur mesurée ?`,type:"num",ans:x,tolR:0.02,unit:C.u,
      expl:`U = N·q = ${nf(N,0)} × ${nf(V,1)} / ${nf(2**n,0)} = ${nf(N*V/2**n,3)} V ; la pleine échelle ${nf(V,1)} V correspond à ${nf(Rg,1)} ${C.u} : ${F(`x = ${nf(N*V/2**n,3)} / ${nf(V,1)} × ${nf(Rg,1)} = ${s3(x)} ${C.u}`)}.`}; },
  /* pont diviseur puis N */
  ()=>{ const [U,R1,R2,V]=rnd([[12,10,4.7,5],[12.6,22,10,5],[7.4,22,10,3.3],[24,47,10,5],[16.8,47,10,3.3],[11.1,33,10,3.3]]), Uc=U*R2/(R1+R2), n=10, q=V/2**n, N=Math.floor(Uc/q);
    const fig=fx_mod_pont({R1:`${nf(R1,1)} kΩ`,R2:`${nf(R2,1)} kΩ`,cib:`(Vref = ${nf(V,1)} V)`});
    return [{fig,ctx:`Batterie : U_BAT = ${nf(U,1)} V. Pont diviseur R1 = ${nf(R1,1)} kΩ, R2 = ${nf(R2,1)} kΩ (courant d'entrée du CAN négligeable).`,q:"Quelle tension U_CAN arrive sur l'entrée du CAN ?",type:"num",ans:Uc,tolR:0.02,unit:"V",
        expl:`${F(`U_CAN = U_BAT × R2 / (R1 + R2) = ${nf(U,1)} × ${nf(R2,1)} / ${nf(R1+R2,1)} = ${s3(Uc)} V`)}, bien inférieure à Vref = ${nf(V,1)} V.`},
      {fig,ctx:`U_CAN = ${nf(Uc,3)} V ; CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:"Quelle valeur N le CAN renvoie-t-il ?",type:"num",ans:N,tolA:1,unit:"",expl:`q = ${nf(q*1000,3)} mV ; U_CAN / q = ${nf(Uc/q,2)} ; ${F(`N = ${nf(N,0)}`)}.`}]; },
  /* erreur de quantification relative */
  ()=>{ const V=rnd([3.3,5]), n=rnd([8,10]), q=V/2**n, U=rnd([0.25,0.5,1.2,2.5]), e=q/U*100, M=2**n, N=Math.floor(U/q);
    const fig=f2_can_esc({M,b:{x:84,y:52,w:266,h:134},k:[0,1,N-1,N,N+1,M-1],yl:{0:"0",1:"1",[N]:"N"},xl:{0:"0",[M]:`Vref = ${nf(V,1)} V`},u:{x:U/q,t:`U = ${nf(U,2)} V`},
      q:{k:N,t:"erreur ≤ q"},hl:N,tag:{t:"erreur relative maximale = ?",q:1,x:200},cap:`CAN ${n} bits qui tronque · axes coupés (paliers non dessinés)`,H:244,alt:`Escalier d'un CAN ${n} bits : la tension U = ${nf(U,2)} V tombe dans un palier de largeur q`});
    return {fig,ctx:`CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}. Le CAN tronque : l'erreur de quantification peut atteindre un quantum.`,q:`Quelle erreur relative maximale (en %) cela représente-t-il pour une tension mesurée de ${nf(U,2)} V ?`,type:"num",ans:e,tolR:0.02,unit:"%",
      expl:`q = ${nf(q*1000,3)} mV ; ${F(`erreur = q / U × 100 = ${nf(q*1000,3)} / ${nf(U*1000,0)} × 100 = ${s3(e)} %`)}. Plus la tension est faible, plus l'erreur relative est grande.`}; },
  /* codage puis conversion inverse */
  ()=>{ const V=rnd([3.3,5]), n=rnd([8,10]), q=V/2**n; let U,N; do{ U=Math.round(V*(0.15+0.7*Math.random())*1000)/1000; N=Math.floor(U/q); }while(U/q-N<0.2||U/q-N>0.8);
    const Up=N*q, d=(U-Up)*1000, M=2**n, fu=U/q;
    const fig1=f2_can_esc({M,b:{x:84,y:30,w:266,h:150},k:[0,1,N-1,N,N+1,M-1],yl:{0:"0",1:"1",[N]:{t:"N = ?",c:"v-lab s c"}},xl:{0:"0",[M]:`Vref = ${nf(V,1)} V`},u:{x:fu,t:`U = ${nf(U,3)} V`},
      q:{k:N,t:"q"},hl:N,cap:`CAN ${n} bits · axes coupés (paliers non dessinés)`,alt:`Escalier d'un CAN ${n} bits et tension U = ${nf(U,3)} V`});
    const fig2=f2_can_esc({M,b:{x:84,y:30,w:280,h:150},k:[0,N-1,N,N+1],yl:{0:"0",[N]:`N = ${nf(N,0)}`},xl:{0:"0"},u:{x:fu,t:`U = ${nf(U,3)} V`},hl:N,
      ex:G=>{ const xa=G.bx(N), xu=G.P[N].x+(fu-N)*G.w; return L(xa,G.Y0,xa,G.P[N].y,"v-dash")+T(xa-5,G.Y0-6,"U'","v-lab s","end")+f2_can_cote(xa,xu,G.Y0-17,"")+T(xu+6,G.Y0-12,"U − U' = ?","v-lab s c"); },
      cap:"U' = N·q : tension du début du palier N (axes coupés)",alt:`Palier N = ${nf(N,0)} : écart entre U et U'`});
    return [{fig:fig1,ctx:`CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:`On numérise U = ${nf(U,3)} V. Quel code N sort du CAN (partie entière de U/q) ?`,type:"num",ans:N,tolA:0,unit:"",expl:`q = ${nf(q*1000,3)} mV ; U / q = ${nf(U/q,2)} ; ${F(`N = ${nf(N,0)}`)}.`},
      {fig:fig2,ctx:`Code obtenu : N = ${nf(N,0)}. Le programme reconvertit ce code en tension : U' = N·q.`,q:`Quel écart U − U' (en mV) la numérisation a-t-elle introduit pour U = ${nf(U,3)} V ?`,type:"num",ans:d,tolR:0.03,unit:"mV",
        expl:`U' = ${nf(N,0)} × ${nf(q*1000,4)} mV = ${nf(Up,4)} V ; ${F(`U − U' = ${s3(d)} mV`)}, toujours inférieur à un quantum.`}]; },
  /* CNA direct et inverse */
  ()=>{ const V=rnd([5,3.3,2.56]), n=rnd([8,10]), q=V/2**n, N=ri(Math.round(0.2*2**n),Math.round(0.8*2**n)), U=N*q; let Ut,N2,tr=0; do{ N2=ri(Math.round(0.2*2**n),Math.round(0.8*2**n)); Ut=Math.round((N2+0.15+0.2*Math.random())*q*1000)/1000; tr++; }while((Ut/q-N2<0.1||Ut/q-N2>0.4)&&tr<100); N2=Math.round(Ut/q);
    const ctx=`CNA de ${n} bits, Vref = ${nf(V,2)} V : U_s = N·q ${QC}.`, st=[{pic:"mcu",cap:f2_can_MCU},{pic:"cna",cap:[{t:`CNA ${n} bits`,c:"v-smb"},`Vref = ${nf(V,2)} V`]},{pic:"volt",cap:f2_can_nm("voltmètre")}];
    const fig1=f2_can_chaine({st,lk:[{t:`N = ${nf(N,0)}`,d:1},{t:"U_s = ?",q:1}],alt:`Microcontrôleur, CNA ${n} bits et voltmètre`}), fig2=f2_can_chaine({st,lk:[{t:"N = ?",q:1,d:1},{t:`U_s visée : ${nf(Ut,3)} V`}],alt:`Microcontrôleur, CNA ${n} bits et voltmètre`});
    return [{fig:fig1,ctx,q:`Le microcontrôleur écrit N = ${nf(N,0)} dans le CNA. Quelle tension de sortie obtient-on ?`,type:"num",ans:U,tolR:0.02,unit:"V",expl:`q = ${nf(q*1000,3)} mV ; ${F(`U_s = ${nf(N,0)} × ${nf(q*1000,3)} mV = ${s3(U)} V`)}.`},
      {fig:fig2,ctx,q:`Quel nombre N faut-il écrire pour obtenir la tension la plus proche possible de ${nf(Ut,3)} V ?`,type:"num",ans:N2,tolA:0,unit:"",expl:`Ut / q = ${nf(Ut,3)} / ${nf(q,6)} = ${nf(Ut/q,2)} ; entier le plus proche : ${F(`N = ${nf(N2,0)}`)}.`}]; },
  /* échantillonnage : nombre d'échantillons et mémoire */
  ()=>{ const fe=rnd([100,200,500,1000,2000]), d=rnd([5,10,30,60]), n=rnd([10,12,16]), Ne=fe*d, ko=Ne*2/1000;
    const ctx=`Un capteur est échantillonné à fe = ${nf(fe,0)} Hz pendant ${d} s. Chaque échantillon (CAN ${n} bits) est stocké sur 2 octets.`;
    return [{fig:f2_can_ech({fe,d,ask:"n"}),ctx,q:"Combien d'échantillons sont enregistrés ?",type:"num",ans:Ne,tolA:0,unit:"",expl:`Te = 1/fe = ${nf(1000/fe,2)} ms ; ${F(`N = fe × durée = ${nf(fe,0)} × ${d} = ${nf(Ne,0)}`)}.`},
      {fig:f2_can_ech({fe,d,ask:"mem"}),ctx,q:"Quelle place mémoire occupent-ils, en ko (1 ko = 1 000 octets) ?",type:"num",ans:ko,tolR:0.02,unit:"ko",expl:`${nf(Ne,0)} × 2 octets = ${nf(Ne*2,0)} octets, soit ${F(`${s3(ko)} ko`)}.`}]; },
  /* registre hexadécimal */
  ()=>{ const n=rnd([10,12]), V=rnd([3.3,5]), N=ri(256,2**n-64), h=N.toString(16).toUpperCase(), q=V/2**n, U=N*q;
    const dec=h.split("").map((c,i)=>`${parseInt(c,16)} × 16${["⁰","¹","²"][h.length-1-i]}`).join(" + ");
    const fig2=f2_can_chaine({in:{t:"U = ?",q:1},st:[{pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]},{pic:"mcu",cap:f2_can_MCU}],lk:[{t:`N = ${nf(N,0)} (0x${h})`,d:1}],alt:`CAN ${n} bits et microcontrôleur qui lit N = ${nf(N,0)}`});
    return [{fig:f2_can_hex({h,n}),q:`Le registre d'un CAN de ${n} bits contient la valeur hexadécimale 0x${h}. Quelle est la valeur décimale de N ?`,type:"num",ans:N,tolA:0,unit:"",expl:`${dec} = ${F(nf(N,0))}.`},
      {fig:fig2,ctx:`N = ${nf(N,0)} ; CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:"Quelle tension d'entrée ce code représente-t-il ?",type:"num",ans:U,tolR:0.02,unit:"V",expl:`q = ${nf(q*1000,3)} mV ; ${F(`U = ${nf(N,0)} × ${nf(q*1000,3)} mV = ${s3(U)} V`)}.`}]; },
  /* caractéristique : nombre de bits puis quantum */
  ()=>{ const n=rnd([2,3]), V=rnd([2,4,5,3.2,8]), M=2**n, q=V/M, fig=fx_mod_esc({n,V,lab:"ends"});
    return [{fig,q:"Combien de bits ce convertisseur utilise-t-il ?",type:"num",ans:n,tolA:0,unit:"bits",expl:`On compte ${M} paliers (N = 0 à ${M-1}) : 2ⁿ = ${M}, donc ${F(`n = ${n} bits`)}.`},
      {fig,q:`Quel est son quantum q = Vref / 2ⁿ ?`,type:"num",ans:q,tolR:0.02,unit:"V",expl:`${F(`q = ${nf(V,2)} / ${M} = ${s3(q)} V`)} : c'est la largeur d'une marche.`}]; }
];
const SN3=[
  /* nombre de bits pour un quantum donné */
  ()=>{ let Vr,r,nb; do{ Vr=rnd([3.3,5,10,2.5]); r=rnd([0.5,1,2,5,10]); nb=Math.ceil(Math.log2(Vr*1000/r)); }while(2**nb<1.03*Vr*1000/r||2**(nb-1)>0.97*Vr*1000/r);
    const M=1024, fig=f2_can_esc({M,b:{x:64,y:52,w:286,h:134},k:[0,1,2,M-2,M-1],yl:{0:"0",1:"1",2:"2",[M-1]:"2ⁿ − 1"},xl:{0:"0",[M]:{t:`${nf(Vr,1)} V`,p:1,a:"end"}},
      q:{k:1,t:`q ≤ ${nf(r,1)} mV`},tag:{t:"n = ? bits",q:1,x:200},cap:`0 à ${nf(Vr,1)} V découpés en 2ⁿ paliers de largeur q (axes coupés)`,H:240,alt:`Plage de 0 à ${nf(Vr,1)} V découpée en 2 puissance n paliers`});
    return {fig,q:`On veut mesurer une tension de 0 à ${nf(Vr,1)} V avec un quantum inférieur ou égal à ${nf(r,1)} mV ${QC}. Combien de bits faut-il au minimum ?`,type:"num",ans:nb,tolA:0,unit:"bits",
      expl:`Il faut 2ⁿ ≥ ${nf(Vr,1)} / ${nf(r/1000,4)} = ${nf(Vr*1000/r,0)}. 2^${nb-1} = ${nf(2**(nb-1),0)} ne suffit pas, 2^${nb} = ${nf(2**nb,0)} convient : ${F(`${nb} bits`)}.`}; },
  /* pont diviseur + CAN : aller et retour */
  ()=>{ const k=rnd([0.083,0.09,0.0625]), Ub=rnd([36,42,48,52]), Uc=k*Ub, q=5/1024, N=Math.floor(Uc/q), Ub2=rnd([38,44,50]), N2=Math.floor(k*Ub2/q), U2=N2*q/k;
    const st=[{pic:"bat",cap:f2_can_nm("batterie")},{pic:"pont",cap:[{t:"pont diviseur",c:"v-smb"},`× ${nf(k,4)}`]},{pic:"can",cap:[{t:"CAN 10 bits",c:"v-smb"},"Vref = 5 V"]},{pic:"mcu",cap:f2_can_MCU}];
    const fig1=f2_can_chaine({st,top:{t:`U_BAT = ${Ub} V`},lk:[{t:""},{t:"U_CAN"},{t:"N = ?",q:1,d:1}],alt:"Batterie, pont diviseur, CAN 10 bits et microcontrôleur"});
    const fig2=f2_can_chaine({st,top:{t:"U_BAT = ?",q:1},lk:[{t:""},{t:"U_CAN"},{t:`N = ${N2}`,d:1}],alt:"Batterie, pont diviseur, CAN 10 bits et microcontrôleur"});
    return [{fig:fig1,ctx:`La tension batterie U_BAT passe par un pont diviseur (U_CAN = ${nf(k,4)} × U_BAT) puis par un CAN 10 bits de référence 5 V ${QC}.`,q:`U_BAT = ${Ub} V. Quelle valeur N le CAN renvoie-t-il ?`,type:"num",ans:N,tolA:2,unit:"",
        expl:`U_CAN = ${nf(k,4)} × ${Ub} = ${nf(Uc,3)} V (inférieure à 5 V) ; q = 4,883 mV ; ${F(`N = ${nf(Uc,3)} / 0,004883 ≈ ${nf(N,0)}`)}.`},
      {fig:fig2,ctx:`Même chaîne : U_CAN = ${nf(k,4)} × U_BAT, CAN 10 bits, Vref = 5 V.`,q:`Le CAN renvoie N = ${N2}. Quelle est la tension de la batterie ?`,type:"num",ans:U2,tolR:0.02,unit:"V",
        expl:`U_CAN = ${N2} × 5 / 1 024 = ${nf(N2*q,3)} V ; ${F(`U_BAT = U_CAN / ${nf(k,4)} = ${s3(U2)} V`)}.`}]; },
  /* bits nécessaires via la sensibilité d'un capteur */
  ()=>{ const C=[{c:"Capteur de température",s:10,su:"mV/°C",u:"°C",r:[0.1,0.2,0.05],pic:"thermo",sym:"θ"},{c:"Capteur de pression",s:20,su:"mV/kPa",u:"kPa",r:[0.1,0.25,0.5],pic:"mano",sym:"p"},{c:"Capteur de position",s:50,su:"mV/mm",u:"mm",r:[0.01,0.02,0.05],pic:"lin",sym:"x"}];
    let c,r,V,qm,nb; do{ c=rnd(C); r=rnd(c.r); V=rnd([3.3,5]); qm=c.s*r; nb=Math.ceil(Math.log2(V*1000/qm)); }while(2**nb<1.03*V*1000/qm||2**(nb-1)>0.97*V*1000/qm);
    const ctx=`${c.c} de sensibilité ${c.s} ${c.su}. On veut une résolution de ${nf(r,2)} ${c.u}. CAN de référence Vref = ${nf(V,1)} V ${QC}.`, ok10=nb<=10;
    const sc={pic:c.pic,cap:[{t:lc1(c.c),c:"v-smb"},`${c.s} ${c.su}`]}, top={t:`Δ${c.sym} = ${nf(r,2)} ${c.u}`}, cn={pic:"can",cap:[{t:"CAN",c:"v-smb"},`Vref = ${nf(V,1)} V`]}, alt=`${c.c}, CAN et microcontrôleur`;
    const fig1=f2_can_chaine({st:[sc,cn,{pic:"mcu",cap:f2_can_MCU}],top,lk:[{t:"q max = ?",q:1},{t:"ΔN = 1",d:1}],alt});
    const fig2=f2_can_chaine({st:[sc,cn,{pic:"mcu",cap:f2_can_MCU}],top,lk:[{t:"ΔU = q"},{t:"n = ? bits",q:1,d:1}],alt});
    const fig3=f2_can_chaine({st:[sc,{pic:"can",cap:[{t:"CAN intégré",c:"v-smb"},"10 bits"]},{pic:"mcu",cap:f2_can_MCU}],top,lk:[{t:""},{t:`besoin : n ≥ ${nb} bits`,d:1}],alt});
    return [{fig:fig1,ctx,q:"Quel quantum maximal le CAN doit-il avoir, en mV ?",type:"num",ans:qm,tolR:0.02,unit:"mV",expl:`Un quantum doit correspondre à au plus ${nf(r,2)} ${c.u} : ${F(`q ≤ ${c.s} × ${nf(r,2)} = ${s3(qm)} mV`)}.`},
      {fig:fig2,ctx,q:"Combien de bits faut-il au minimum ?",type:"num",ans:nb,tolA:0,unit:"bits",expl:`2ⁿ ≥ ${nf(V*1000,0)} / ${nf(qm,2)} = ${nf(V*1000/qm,0)} ; 2^${nb} = ${nf(2**nb,0)} : ${F(`n = ${nb} bits`)}.`},
      {fig:fig3,ctx:`Il faut au moins ${nb} bits.`,q:"Le CAN 10 bits intégré au microcontrôleur suffit-il ?",type:"ch",ch:YN,ok:ok10?0:1,expl:ok10?`${nb} ≤ 10 : oui, il suffit.`:`${nb} &gt; 10 : non, il faut un CAN externe plus précis ou amplifier le signal.`}]; },
  /* pont diviseur et Vref : piège */
  ()=>{ let U,lab,R1,R2,V,Uc,tr=0; do{ [U,lab]=rnd([[12.6,"batterie LiPo 3S chargée"],[16.8,"batterie LiPo 4S chargée"],[25.2,"batterie LiPo 6S chargée"],[14.4,"batterie au plomb 12 V en charge"]]); R1=rnd([10,22,33,39,47,68]); R2=rnd([3.3,4.7,10]); V=rnd([3.3,5]); Uc=U*R2/(R1+R2); tr++; }while((gap(Uc,V)<0.04||Uc<0.5*V||Uc>1.6*V)&&tr<500);
    const fig=fx_mod_pont({R1:`${nf(R1,1)} kΩ`,R2:`${nf(R2,1)} kΩ`,cib:`(Vref = ${nf(V,1)} V)`}), ok=Uc<V;
    return [{fig,ctx:`Tension maximale de la source : ${nf(U,1)} V (${lab}). R1 = ${nf(R1,1)} kΩ, R2 = ${nf(R2,1)} kΩ. Microcontrôleur de référence Vref = ${nf(V,1)} V.`,q:"Quelle tension maximale U_CAN arrive sur l'entrée du CAN ?",type:"num",ans:Uc,tolR:0.02,unit:"V",
        expl:`${F(`U_CAN = ${nf(U,1)} × ${nf(R2,1)} / (${nf(R1,1)} + ${nf(R2,1)}) = ${s3(Uc)} V`)}.`},
      {fig,ctx:`U_CAN max = ${nf(Uc,2)} V ; Vref = ${nf(V,1)} V.`,q:"Ce pont diviseur convient-il pour l'entrée du CAN ?",type:"ch",ch:["Oui, U_CAN reste inférieure à Vref","Non, U_CAN dépasse Vref : le CAN sature et l'entrée risque d'être détruite"],ok:ok?0:1,
        expl:ok?`${nf(Uc,2)} V &lt; ${nf(V,1)} V : toute la plage de la batterie est mesurable.`:`${nf(Uc,2)} V &gt; ${nf(V,1)} V : il faut augmenter R1 ou diminuer R2 pour que U_CAN reste sous Vref.`}]; },
  /* résolution ramenée à la batterie */
  ()=>{ const [R1,R2]=rnd([[22,10],[47,10],[33,10],[39,10]]), V=rnd([3.3,5]), n=rnd([10,12]), q=V/2**n*1000, dU=q*(R1+R2)/R2; let X; do{ X=rnd([5,10,20,30,50]); }while(gap(dU,X)<0.1);
    const ctx=`Pont diviseur R1 = ${R1} kΩ, R2 = ${R2} kΩ entre la batterie et un CAN ${n} bits de référence ${nf(V,1)} V ${QC}.`;
    const st=[{pic:"bat",cap:f2_can_nm("batterie")},{pic:"pont",cap:[{t:"pont",c:"v-smb"},`R1 = ${R1} kΩ`,`R2 = ${R2} kΩ`]},{pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]},{pic:"mcu",cap:f2_can_MCU}];
    const fig1=f2_can_chaine({st,top:{t:"ΔU_BAT = ? mV",q:1},lk:[{t:""},{t:"ΔU_CAN = q"},{t:"ΔN = 1",d:1}],alt:"Batterie, pont diviseur, CAN et microcontrôleur"});
    const fig2=f2_can_chaine({st,top:{t:`ΔU_BAT = ${X} mV`},lk:[{t:""},{t:""},{t:"ΔN ≥ 1 ?",q:1,d:1}],alt:"Batterie, pont diviseur, CAN et microcontrôleur"});
    return [{fig:fig1,ctx,q:"À quelle variation de la tension batterie correspond un quantum du CAN, en mV ?",type:"num",ans:dU,tolR:0.02,unit:"mV",expl:`q = ${nf(q,3)} mV sur U_CAN ; le pont divise par (R1 + R2) / R2 = ${nf((R1+R2)/R2,2)} : ${F(`ΔU_BAT = ${nf(q,3)} × ${nf((R1+R2)/R2,2)} = ${s3(dU)} mV`)}.`},
      {fig:fig2,ctx:`Un quantum correspond à ${nf(dU,2)} mV sur la batterie.`,q:`Le système doit détecter une variation de ${X} mV de la tension batterie. Est-ce possible ?`,type:"ch",ch:YN,ok:dU<=X?0:1,expl:`${nf(dU,2)} mV ${dU<=X?"≤":"&gt;"} ${X} mV : ${dU<=X?"oui, une telle variation change N d'au moins une unité.":"non, la variation reste inférieure à un quantum."}`}]; },
  /* choix entre deux CAN */
  ()=>{ let Um,r,okA,okB; do{ Um=rnd([2.5,3,4.2,4.5]); r=rnd([1,2,6,8,10]); okA=Um<=5&&5/1024*1000<=r; okB=Um<=3.3&&3.3/4096*1000<=r; }while(false);
    const ch=["Les deux","Seulement le CAN A","Seulement le CAN B","Aucun des deux"], k=okA&&okB?0:okA?1:okB?2:3;
    const ctx=`Signal de 0 à ${nf(Um,1)} V ; résolution exigée : ${r} mV ${QC}. CAN A : 10 bits, Vref = 5 V. CAN B : 12 bits, Vref = 3,3 V.`;
    return [{fig:f2_can_deux({Um,r,mode:1}),ctx,q:"Calcule le quantum du CAN B, en mV.",type:"num",ans:3.3/4096*1000,tolR:0.02,unit:"mV",expl:`${F(`q_B = 3,3 / 4 096 = ${s3(3.3/4096*1000)} mV`)} (et q_A = 5 / 1 024 = 4,88 mV).`},
      {fig:f2_can_deux({Um,r,mode:2}),ctx,q:"Quel(s) CAN conviennent sans adapter le signal ?",type:"ch",ch,ok:k,
        expl:`CAN A : q = 4,88 mV ${4.883<=r?"≤":"&gt;"} ${r} mV${Um<=5?"":" ; plage insuffisante"}. CAN B : q = 0,806 mV ${0.806<=r?"≤":"&gt;"} ${r} mV, ${Um<=3.3?"et":"mais"} Vref = 3,3 V ${Um<=3.3?"≥":"&lt;"} ${nf(Um,1)} V${Um<=3.3?"":" : le signal dépasserait Vref"}. Réponse : ${B(lc1(ch[k]))}.`}]; },
  /* capteur avec décalage (offset) */
  ()=>{ const S=rnd([{c:"Capteur de température TMP36",rel:"U = 0,5 V + 0,01 V/°C × θ",u:"°C",x:[-5,12,21,35,48],U:x=>0.5+0.01*x,inv:U=>(U-0.5)/0.01,f:"θ = (U − 0,5) / 0,01",tmp:1,pic:"thermo",cn:"capteur TMP36",z:"0,5 V à 0 °C"},
      {c:"Capteur de pression",rel:"0,5 V à 0 bar et 4,5 V à 10 bar, variation linéaire : U = 0,5 + 0,4 × p",u:"bar",x:[1.5,3,4.5,6,7.5],U:x=>0.5+0.4*x,inv:U=>(U-0.5)/0.4,f:"p = (U − 0,5) / 0,4",tmp:0,pic:"mano",cn:"capteur de pression",z:"0,5 V à 0 bar"}]);
    const q=5/1024, x=rnd(S.x), N=Math.floor(S.U(x)/q), U=N*q, xm=S.inv(U);
    const ctx=`${S.c} : ${S.rel}. CAN 10 bits, Vref = 5 V ${QC}.`;
    const fig1=f2_can_chaine({st:[{pic:S.pic,cap:[{t:S.cn,c:"v-smb"},S.z]},{pic:"can",cap:[{t:"CAN 10 bits",c:"v-smb"},"Vref = 5 V"]},{pic:"mcu",cap:f2_can_MCU}],lk:[{t:"U = ?",q:1},{t:`N = ${N}`,d:1}],alt:`${S.c}, CAN 10 bits et microcontrôleur`});
    return [{fig:fig1,ctx,q:`Le programme lit N = ${N}. Quelle tension délivre le capteur ?`,type:"num",ans:U,tolR:0.02,unit:"V",expl:`${F(`U = N·q = ${N} × 5 / 1 024 = ${s3(U)} V`)}.`},
      {fig:f2_can_loi({tmp:S.tmp,Ut:nf(U,4)}),ctx:`${ctx} Tension lue : ${nf(U,4)} V.`,q:"Quelle est la valeur de la grandeur mesurée ?",type:"num",ans:xm,tolR:0.02,tolA:0.1,unit:S.u,expl:`On inverse la relation du capteur (sans oublier le décalage de 0,5 V) : ${F(`${S.f} = ${s3(xm)} ${S.u}`)}.`}]; },
  /* saturation */
  ()=>{ const [V,Uin,Umax]=rnd([[5,5.6,6],[5,5.4,6],[3.3,3.9,4.5],[3.3,4.2,5]]), n=10, q=V/2**n, Nw=Math.floor(Uin/q), k=V/Umax;
    const sf={pic:"force",cap:[{t:"capteur d'effort",c:"v-smb"},`0 à ${nf(Umax,1)} V`]}, sc={pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]}, alt="Capteur d'effort relié au CAN d'un microcontrôleur";
    const fig1=f2_can_chaine({st:[sf,sc,{pic:"mcu",cap:f2_can_MCU}],lk:[{t:`U = ${nf(Uin,1)} V`},{t:"N = ?",q:1,d:1}],alt});
    const fig2=f2_can_chaine({st:[sf,{pic:"pont",cap:[{t:"pont diviseur",c:"v-smb"},{t:"k = ?",c:"v-lab s c"}]},sc,{pic:"mcu",cap:f2_can_MCU}],lk:[{t:`U ≤ ${nf(Umax,1)} V`},{t:`U_CAN ≤ ${nf(V,1)} V`}],alt});
    return [{fig:fig1,ctx:`Un capteur d'effort délivre de 0 à ${nf(Umax,1)} V selon la charge. Il est relié directement à un CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`,q:`Le capteur délivre ${nf(Uin,1)} V. Que renvoie le CAN ?`,type:"ch",
        ...mc(`${nf(2**n-1,0)} : la tension dépasse Vref, le CAN sature (et l'entrée risque d'être endommagée)`,[`${nf(Nw,0)} (partie entière de U / q)`,`${nf(2**n,0)}`,"0 : le CAN repart de zéro"]),
        expl:`U / q donnerait ≈ ${nf(Uin/q,1)}, soit N = ${nf(Nw,0)}, impossible sur ${n} bits : le code reste bloqué à ${B(nf(2**n-1,0))}. Il faut adapter la tension (pont diviseur) avant le CAN.`},
      {fig:fig2,ctx:`On place un pont diviseur de rapport k = U_CAN / U_capteur.`,q:`Quel rapport k maximal faut-il pour que ${nf(Umax,1)} V donnent au plus Vref = ${nf(V,1)} V ?`,type:"num",ans:k,tolA:0.006,tolR:0.01,unit:"",expl:`${F(`k = Vref / U_max = ${nf(V,1)} / ${nf(Umax,1)} = ${s3(k)}`)}.`}]; },
  /* débit de données et module radio */
  ()=>{ let v,fe,D,deb; do{ v=rnd([1,2,3]); fe=rnd([50,100,200,500]); D=rnd([5470,9600,19200,250000]); deb=v*fe*16; }while(gap(deb,D)<0.1);
    const ctx=`${v>1?`${v} voies de mesure, chacune échantillonnée`:"Une voie de mesure échantillonnée"} à ${fe} Hz par un CAN 12 bits ; chaque échantillon est envoyé sur 2 octets (16 bits).`;
    const st=r=>[{pic:"capt",mult:v,cap:[{t:v>1?`${v} voies`:"1 voie",c:"v-smb"},"de mesure"]},{pic:"can",cap:[{t:"CAN 12 bits",c:"v-smb"},`fe = ${fe} Hz`]},{pic:"mcu",cap:[...f2_can_MCU,"2 octets/éch."]},{pic:"radio",cap:[{t:"module radio",c:"v-smb"},...(r?[`≤ ${nf(D,0)} bit/s`]:[])]}];
    const fig1=f2_can_chaine({st:st(0),lk:[{t:"U"},{t:"N",d:1},{t:"débit = ? bit/s",q:1,d:1}],alt:"Voies de mesure, CAN, microcontrôleur et module radio"});
    const fig2=f2_can_chaine({st:st(1),lk:[{t:"U"},{t:"N",d:1},{t:`${nf(deb,0)} bit/s`,d:1}],alt:"Voies de mesure, CAN, microcontrôleur et module radio"});
    return [{fig:fig1,ctx,q:"Quel débit de données faut-il transmettre, en bit/s ?",type:"num",ans:deb,tolA:0,unit:"bit/s",expl:`${F(`débit = ${v} × ${fe} × 16 = ${nf(deb,0)} bit/s`)}.`},
      {fig:fig2,ctx:`Débit nécessaire : ${nf(deb,0)} bit/s.`,q:`Le module radio transmet au plus ${nf(D,0)} bit/s. Suffit-il ?`,type:"ch",ch:YN,ok:deb<=D?0:1,expl:`${nf(deb,0)} ${deb<=D?"≤":"&gt;"} ${nf(D,0)} bit/s : ${deb<=D?"oui.":"non : il faut réduire fe, le nombre de voies, ou choisir un module plus rapide."}`}]; },
  /* gain d'amplification pour atteindre une résolution */
  ()=>{ let V,n,r,th,q,r0,G,Gi,Um; do{ V=rnd([3.3,5]); n=10; r=rnd([0.1,0.2,0.25]); th=rnd([40,60,80,100]); q=V/1024*1000; r0=q/10; G=r0/r; Gi=Math.ceil(G-1e-9); Um=Gi*0.01*th; }while(G<1.1||gap(Um,V)<0.05||Gi-G<0.03&&Gi!==G);
    const ctx=`Capteur de température : 10 mV/°C, mesures de 0 à ${th} °C. CAN 10 bits, Vref = ${nf(V,1)} V ${QC}. Exigence : résolution de ${nf(r,2)} °C.`, ok=Um<V;
    const sth={pic:"thermo",cap:[{t:"capteur",c:"v-smb"},"10 mV/°C",`0 à ${th} °C`]}, sc={pic:"can",cap:[{t:"CAN 10 bits",c:"v-smb"},`Vref = ${nf(V,1)} V`]}, mcu={pic:"mcu",cap:f2_can_MCU}, alt="Capteur de température, amplificateur, CAN et microcontrôleur";
    const fig1=f2_can_chaine({st:[sth,sc,mcu],top:{t:"Δθ = ? °C",q:1},lk:[{t:"ΔU = q"},{t:"ΔN = 1",d:1}],alt:"Capteur de température relié directement au CAN"});
    const fig2=f2_can_chaine({st:[sth,{pic:"ampli",cap:[{t:"amplificateur",c:"v-smb"},{t:"G = ?",c:"v-lab s c"}]},sc,mcu],top:{t:`Δθ = ${nf(r,2)} °C`},lk:[{t:""},{t:"ΔU = q"},{t:"ΔN = 1",d:1}],alt});
    const fig3=f2_can_chaine({st:[sth,{pic:"ampli",cap:[{t:"amplificateur",c:"v-smb"},`G = ${Gi}`]},sc,mcu],top:{t:`θ = ${th} °C`},lk:[{t:""},{t:"U = ?",q:1},{t:"N",d:1}],alt});
    return [{fig:fig1,ctx,q:"Quelle résolution obtient-on sans amplification, en °C ?",type:"num",ans:r0,tolR:0.02,unit:"°C",expl:`q = ${nf(q,3)} mV ; ${F(`résolution = ${nf(q,3)} / 10 = ${s3(r0)} °C`)} : trop grossier.`},
      {fig:fig2,ctx,q:"Quel gain minimal G faut-il donner à un amplificateur placé avant le CAN ?",type:"num",ans:G,tolR:0.02,unit:"",expl:`${F(`G = ${nf(r0,3)} / ${nf(r,2)} = ${s3(G)}`)}.`},
      {fig:fig3,ctx:`On retient G = ${Gi}.`,q:`À ${th} °C, la tension amplifiée reste-t-elle inférieure à Vref ?`,type:"ch",ch:YN,ok:ok?0:1,expl:`U = ${Gi} × 0,01 × ${th} = ${nf(Um,2)} V ${ok?"&lt;":"&gt;"} ${nf(V,1)} V : ${ok?"oui, pas de saturation.":"non : le CAN saturerait en haut de plage ; il faut réduire la plage ou choisir un compromis."}`}]; },
  /* mesure de courant par shunt */
  ()=>{ let Rs,G,I,V,Us,n=10,q,N,N2,I2,tr=0; do{ Rs=rnd([10,20,50]); G=rnd([10,20,50]); I=rnd([2,3.5,5,8]); V=rnd([3.3,5]); Us=I*Rs/1000*G; tr++; }while((Us>0.9*V||Us<0.2*V)&&tr<200);
    q=V/2**n; N=Math.floor(Us/q); N2=Math.round(N*rnd([0.6,0.75,1.2])); if(N2>2**n-1) N2=Math.round(N*0.6); I2=N2*q/(Rs/1000*G);
    const ctx=`Courant moteur mesuré par un shunt de ${Rs} mΩ, suivi d'un amplificateur de gain ${G}, puis d'un CAN ${n} bits, Vref = ${nf(V,1)} V ${QC}.`;
    const st=[{pic:"shunt",cap:[{t:"moteur + shunt",c:"v-smb"},`Rs = ${Rs} mΩ`]},{pic:"ampli",cap:[{t:"amplificateur",c:"v-smb"},`G = ${G}`]},{pic:"can",cap:[{t:`CAN ${n} bits`,c:"v-smb"},`Vref = ${nf(V,1)} V`]},{pic:"mcu",cap:f2_can_MCU}], alt="Moteur et shunt, amplificateur, CAN et microcontrôleur";
    const fig1=f2_can_chaine({st,top:{t:`I = ${nf(I,1)} A`},lk:[{t:"U_shunt"},{t:"U"},{t:"N = ?",q:1,d:1}],alt});
    const fig2=f2_can_chaine({st,top:{t:"I = ? A",q:1},lk:[{t:"U_shunt"},{t:"U"},{t:`N = ${nf(N2,0)}`,d:1}],alt});
    return [{fig:fig1,ctx,q:`Le moteur absorbe ${nf(I,1)} A. Quelle valeur N le CAN renvoie-t-il ?`,type:"num",ans:N,tolA:1,unit:"",expl:`U_shunt = ${nf(I,1)} × ${nf(Rs/1000,3)} = ${nf(I*Rs,0)} mV ; après amplification : ${nf(Us,3)} V ; ${F(`N = ${nf(Us,3)} / ${nf(q*1000,3)} mV = ${nf(N,0)}`)}.`},
      {fig:fig2,ctx,q:`Plus tard, le CAN renvoie N = ${nf(N2,0)}. Quel courant le moteur absorbe-t-il ?`,type:"num",ans:I2,tolR:0.02,unit:"A",expl:`U = ${nf(N2,0)} × ${nf(q*1000,3)} mV = ${nf(N2*q,3)} V ; ${F(`I = U / (G·R_s) = ${nf(N2*q,3)} / (${G} × ${nf(Rs/1000,3)}) = ${s3(I2)} A`)}.`}]; },
  /* erreur classique */
  ()=>{ const N=rnd([520,600,640]), qq=5/1024, Ucan=N*qq, div=rnd([3,4,5]);
    const V=[
      {ctx:"CAN 10 bits d'une carte alimentée en 3,3 V, avec Vref = 3,3 V (convention q = Vref / 2ⁿ). Un élève calcule q = 5 / 1 024 = 4,88 mV.",ok:"Il a pris 5 V au lieu de la tension de référence réelle, 3,3 V : q = 3,22 mV",w:["Il aurait dû diviser par 10, le nombre de bits","Il aurait dû multiplier par 1 024","Son calcul est juste"],
        f:()=>{ const b=f2_can_chB({in:{t:"U"},st:[{pic:"can",cap:[{t:"CAN 10 bits",c:"v-smb"},"Vref = 3,3 V"]},{pic:"mcu",cap:[{t:"carte",c:"v-smb"},"alimentée en 3,3 V"]}],lk:[{t:"N",d:1}]}); return f2_can_copie(b.s,b.h,["q = 5 / 1 024 = 4,88 mV"],"Carte 3,3 V et calcul du quantum par un élève"); }},
      {ctx:`Pont diviseur (U_CAN = U_BAT / ${div}) puis CAN 10 bits, Vref = 5 V (convention q = Vref / 2ⁿ). Le CAN renvoie N = ${N}. Un élève annonce U_BAT = ${N} × 4,88 mV = ${nf(Ucan,2)} V.`,ok:`Il a oublié le pont diviseur : U_BAT = ${div} × ${nf(Ucan,2)} = ${nf(div*Ucan,1)} V`,w:["Il aurait dû diviser par 1 023 au lieu de 1 024","Il aurait dû prendre q = 5 / 10","Son calcul est juste"],
        f:()=>{ const b=f2_can_chB({st:[{pic:"bat",cap:f2_can_nm("batterie")},{pic:"pont",cap:[{t:"pont",c:"v-smb"},`U_BAT / ${div}`]},{pic:"can",cap:[{t:"CAN 10 bits",c:"v-smb"},"Vref = 5 V"]},{pic:"mcu",cap:f2_can_MCU}],lk:[{t:"U_BAT"},{t:"U_CAN"},{t:`N = ${N}`,d:1}]});
          return f2_can_copie(b.s,b.h,[`U_BAT = ${N} × 4,88 mV = ${nf(Ucan,2)} V`],"Batterie, pont diviseur, CAN et calcul d'un élève"); }},
      {ctx:"Un élève affirme qu'un CAN 8 bits peut renvoyer la valeur N = 256.",ok:"C'est impossible : sur 8 bits, N va de 0 à 255",w:["C'est possible si la tension d'entrée est égale à Vref","C'est possible si Vref vaut 5 V","C'est juste : 2⁸ = 256"],
        f:()=>{ const b=f2_can_regB({n:8,bits:null,pw:"pow",top:"Sortie d'un CAN 8 bits"}); return f2_can_copie(b.s,b.h,["« Mon CAN 8 bits peut renvoyer N = 256. »"],"Registre de 8 bits et affirmation d'un élève"); }},
      {ctx:"Convention : q = Vref / 2ⁿ. Un élève calcule le quantum d'un CAN 12 bits de référence 5 V : q = 5 / 12 = 0,417 V.",ok:"Il faut diviser par 2¹² = 4 096 et non par 12 : q = 1,22 mV",w:["Il faut diviser par 12 × 8 = 96","Il faut multiplier 5 par 12","Son calcul est juste"],
        f:()=>{ const b=f2_can_chB({in:{t:"U"},st:[{pic:"can",cap:[{t:"CAN 12 bits",c:"v-smb"},"Vref = 5 V"]},{pic:"mcu",cap:f2_can_MCU}],lk:[{t:"N",d:1}]}); return f2_can_copie(b.s,b.h,["q = 5 / 12 = 0,417 V"],"CAN 12 bits et calcul du quantum par un élève"); }}];
    const c=rnd(V); return {fig:c.f(),ctx:c.ctx,q:"Quelle erreur a-t-il commise ?",type:"ch",...mc(c.ok,c.w),expl:`${B(c.ok)}.`}; }
];
POOLS["info-numerisation"]={count:{1:4,2:4,3:3},1:SN1,2:SN2,3:SN3};
})();
