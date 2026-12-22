/* SI Papara — réservoir de questions « ana-structure » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : ana-structure (séparé de modele_chaines_can.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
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
const fx_mod_HY={"Microcontrôleur":"Micro-|contrôleur","Alimentation":"Alimen-|tation","photovoltaïques":"photo-|voltaïques","photovoltaïque":"photo-|voltaïque","périphérique":"périphé-|rique","d'enroulement":"d'enrou-|lement","Accouplement":"Accouple-|ment","Entraînement":"Entraîne-|ment","d'adhérence":"d'adhé-|rence","asynchrone":"asyn-|chrone","commande":"com-|mande","périmétrique":"périmé-|trique","Potentiomètre":"Potentio-|mètre","Thermistance":"Thermis-|tance","Accéléromètre":"Accéléro-|mètre","programmable":"program-|mable"};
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
   FIGURES (préfixe f2_ch_) : constituants réels, systèmes, situations
   ===================================================================== */
const f2_ch_n=v=>(+v).toFixed(1).replace(/\.0$/,"");
const f2_ch_R=(x,y,w,h,c,rx)=>`<rect x="${f2_ch_n(x)}" y="${f2_ch_n(y)}" width="${f2_ch_n(w)}" height="${f2_ch_n(h)}"${rx?` rx="${rx}"`:""} class="${c}"/>`;
const f2_ch_C=(x,y,r,c)=>`<circle cx="${f2_ch_n(x)}" cy="${f2_ch_n(y)}" r="${f2_ch_n(r)}" class="${c}"/>`;
const f2_ch_E=(x,y,rx,ry,c,rot)=>`<ellipse cx="${f2_ch_n(x)}" cy="${f2_ch_n(y)}" rx="${rx}" ry="${ry}" class="${c}"${rot?` transform="rotate(${rot} ${f2_ch_n(x)} ${f2_ch_n(y)})"`:""}/>`;
const f2_ch_D=(d,c,st)=>`<path d="${d}" class="${c}"${st?` style="${st}"`:""}/>`;
const f2_ch_G=(x,y,k,s)=>`<g transform="translate(${f2_ch_n(x)} ${f2_ch_n(y)})${k&&k!==1?` scale(${k})`:""}">${s}</g>`;
/* roue dentée : n dents, rayon de pied r */
function f2_ch_gear(cx,cy,r,n,c){
  let d=""; for(let i=0;i<2*n;i++){ const a0=Math.PI*i/n, a1=Math.PI*(i+1)/n, rr=i%2?r:r+3.2; d+=`${i?"L":"M"}${f2_ch_n(cx+rr*Math.cos(a0))} ${f2_ch_n(cy+rr*Math.sin(a0))} L${f2_ch_n(cx+rr*Math.cos(a1))} ${f2_ch_n(cy+rr*Math.sin(a1))} `; }
  return f2_ch_D(d+"Z",c)+f2_ch_C(cx,cy,Math.max(2.2,r*0.22),"v-box");
}
/* arcs d'ondes radio centrés en (x, y), vers le haut (dir = "h") ou vers la droite (dir = "d") */
function f2_ch_ondes(x,y,dir,n){ let s=""; for(let i=1;i<=(n||3);i++){ const r=4+5*i, a=0.72*r;
  s+= dir==="d" ? f2_ch_D(`M${f2_ch_n(x+a)} ${f2_ch_n(y-a)} A${r} ${r} 0 0 1 ${f2_ch_n(x+a)} ${f2_ch_n(y+a)}`,"v-thin")
               : f2_ch_D(`M${f2_ch_n(x-a)} ${f2_ch_n(y-a)} A${r} ${r} 0 0 1 ${f2_ch_n(x+a)} ${f2_ch_n(y-a)}`,"v-thin"); } return s; }
/* pictogrammes dessinés autour de (0, 0), dans un cadre d'environ 64 × 50 */
const f2_ch_PIC={
  bat:()=>f2_ch_R(-27,-15,50,30,"v-body",3)+f2_ch_R(23,-6,5,12,"v-box",1)+L(-2,-15,-2,15,"v-thin")+T(11,5,"+","v-smb","middle")+T(-15,5,"−","v-smb","middle"),
  pile:()=>f2_ch_R(-24,-9,42,18,"v-body",4)+f2_ch_R(18,-4,5,8,"v-box",1)+L(4,-9,4,9,"v-thin")+T(11,4,"+","v-smb","middle"),
  pv:()=>{ let s=f2_ch_D("M-30 10 L-18 -18 L30 -18 L18 10 Z","v-body"); for(let i=1;i<4;i++) s+=L(-30+12*i,10,-18+12*i,-18,"v-thin");
    [-8.7,0.7].forEach(y=>{ const t=(10-y)/28*12; s+=L(-30+t,y,18+t,y,"v-thin"); }); return s+L(0,10,0,22)+L(-10,22,10,22); },
  reseau:()=>f2_ch_R(-20,-20,40,40,"v-box",8)+f2_ch_C(0,0,14,"v-body")+f2_ch_C(-6,1,2.6,"m-k")+f2_ch_C(6,1,2.6,"m-k")+f2_ch_C(0,-9,1.8,"v-box"),
  alim:()=>{ let s=f2_ch_R(-26,-16,52,32,"v-body",2); for(let i=0;i<6;i++) s+=L(-20+5*i,-10,-20+5*i,8,"v-thin");
    return s+f2_ch_C(15,-6,3.5,"v-box")+f2_ch_C(15,6,3.5,"v-box")+f2_ch_C(15,-6,1,"m-k")+f2_ch_C(15,6,1,"m-k"); },
  carte:()=>{ let s=f2_ch_R(-28,-14,56,30,"v-block",2)+f2_ch_R(-22,-24,26,10,"v-box");
    for(let i=1;i<5;i++) s+=L(-22+5.2*i,-24,-22+5.2*i,-14,"v-thin");
    [-19,-11,-3].forEach(x=>s+=f2_ch_R(x,-13,5,8,"m-k"));
    s+=f2_ch_C(15,-3,6,"v-box")+f2_ch_C(15,-3,2,"v-thin")+f2_ch_R(-10,4,10,6,"v-box");
    return s+f2_ch_R(-33,0,6,11,"v-box")+f2_ch_R(27,0,6,11,"v-box")+f2_ch_C(-30,5.5,1.6,"m-k")+f2_ch_C(30,5.5,1.6,"m-k"); },
  variateur:()=>f2_ch_R(-18,-24,36,48,"v-body",3)+f2_ch_R(-12,-18,24,10,"v-box",1)+L(-8,-13,8,-13,"v-thin")+f2_ch_C(-7,0,3,"v-box")+f2_ch_C(0,0,3,"v-box")+f2_ch_C(7,0,3,"v-box")+L(-11,10,11,10,"v-thin")+L(-11,14,11,14,"v-thin")+L(-11,18,11,18,"v-thin"),
  relais:()=>f2_ch_R(-18,-19,36,33,"v-body",2)+f2_ch_R(-13,-12,8,14,"v-box")+L(-13,2,-5,-12,"v-thin")+L(5,6,5,0,"v-thin")+L(5,0,12,-8,"v-thin")+L(14,-12,14,-5,"v-thin")+L(-5,-5,8,-5,"v-dash")
    +L(-12,14,-12,21)+L(-4,14,-4,21)+L(4,14,4,21)+L(12,14,12,21),
  moteur:o=>f2_ch_R(-16,-21,12,6,"v-box",1)+f2_ch_R(-26,-15,34,30,"v-body",5)+f2_ch_R(8,-12,5,24,"v-box",1)+f2_ch_R(13,-2.5,15,5,"v-box")+(o&&o.lab?T(-9,4.5,o.lab,"v-smb","middle"):L(-19,-15,-19,15,"v-thin")+L(-12,-15,-12,15,"v-thin")+L(-5,-15,-5,15,"v-thin")),
  mas:o=>{ let s=f2_ch_R(-14,-21,14,7,"v-box",1)+f2_ch_R(-24,14,8,5,"v-box")+f2_ch_R(-2,14,8,5,"v-box")+f2_ch_R(-26,-14,36,28,"v-body",3)+f2_ch_R(-31,-11,5,22,"v-box",2)+f2_ch_R(10,-2.5,17,5,"v-box");
    [-8,-2,4,10].forEach(y=>s+=L(-24,y,8,y,"v-thin")); return s+(o&&o.lab?f2_ch_R(-17,-7,18,14,"v-box",2)+T(-8,4,o.lab,"v-smb","middle"):""); },
  mpp:o=>f2_ch_R(-18,-18,36,36,"v-body",3)+f2_ch_C(0,0,8,"v-box")+f2_ch_C(0,0,3,"m-k")+[[-12,-12],[12,-12],[-12,12],[12,12]].map(p=>f2_ch_C(p[0],p[1],2.2,"v-box")).join(""),
  mbl:()=>f2_ch_R(-2.5,-24,5,9,"v-box")+f2_ch_R(-10,-17,20,4,"v-box",2)+f2_ch_R(-16,-13,32,20,"v-body",4)+L(-10,-8,-6,3,"v-thin")+L(-2,-8,2,3,"v-thin")+L(6,-8,10,3,"v-thin")+f2_ch_R(-11,7,22,4,"v-box")+f2_ch_R(-19,11,38,4,"v-box",1),
  soleil:()=>{ let s=f2_ch_C(0,0,9,"v-box"); for(let i=0;i<8;i++){ const a=Math.PI*i/4; s+=L(13*Math.cos(a),13*Math.sin(a),19*Math.cos(a),19*Math.sin(a)); } return s; },
  dynamo:()=>{ let s=f2_ch_C(-13,2,19,"v-wheel")+f2_ch_C(-13,2,14,"v-thin"); for(let i=0;i<6;i++){ const a=Math.PI*i/3; s+=L(-13+3*Math.cos(a),2+3*Math.sin(a),-13+14*Math.cos(a),2+14*Math.sin(a),"v-thin"); }
    return s+f2_ch_C(-13,2,3,"v-box")+f2_ch_R(6,-4,6,10,"v-box",2)+f2_ch_R(12,-8,20,16,"v-body",5)+L(32,0,36,0)+L(36,0,36,12); },
  verin:()=>f2_ch_R(-26,-15,6,5,"v-box")+f2_ch_R(-2,-15,6,5,"v-box")+f2_ch_R(-30,-10,38,20,"v-body",2)+L(-25,-10,-25,10,"v-thin")+L(3,-10,3,10,"v-thin")+f2_ch_R(8,-3,22,6,"v-box")+f2_ch_C(31,0,3.5,"v-box"),
  reducteur:()=>f2_ch_gear(8,3,14,12,"v-body")+f2_ch_gear(-18,-9,7,8,"v-box"),
  visfin:()=>{ let s=f2_ch_gear(0,7,12,12,"v-body")+f2_ch_R(-28,-21,56,9,"v-box",2); for(let x=-24;x<=22;x+=5) s+=L(x,-12,x+4,-21,"v-thin"); return s; },
  poulies:o=>f2_ch_C(-18,0,13,"v-wheel")+f2_ch_C(-18,0,3,"v-box")+f2_ch_C(20,0,8,"v-wheel")+f2_ch_C(20,0,2.5,"v-box")+L(-18,-13,20,-8)+L(-18,13,20,8)+(o&&o.crante?[-10,-2,6,14].map(x=>L(x,-12+(x+18)*5/38,x,-9.5+(x+18)*5/38,"v-thin")).join(""):""),
  visecrou:()=>{ let s=f2_ch_R(-34,-7,5,14,"v-box")+f2_ch_R(29,-7,5,14,"v-box")+f2_ch_R(-29,-4,58,8,"v-box"); for(let x=-27;x<=25;x+=5) s+=L(x,4,x+4,-4,"v-thin"); return s+f2_ch_R(-4,-12,14,24,"v-body",1); },
  pignoncrem:()=>{ let s=f2_ch_R(-30,8,60,9,"v-body"); for(let x=-28;x<=26;x+=6) s+=f2_ch_R(x,4.5,3,3.5,"v-body"); return s+f2_ch_gear(1,-9,11,10,"v-box"); },
  accouplement:()=>f2_ch_R(-30,-3,22,6,"v-box")+f2_ch_R(8,-3,22,6,"v-box")+f2_ch_R(-11,-10,10,20,"v-body",2)+f2_ch_R(1,-10,10,20,"v-body",2)+f2_ch_R(-2,-7,4,14,"v-block"),
  helice:()=>f2_ch_E(-15,0,15,4.5,"v-body",-8)+f2_ch_E(15,0,15,4.5,"v-body",-8)+f2_ch_C(0,0,4,"v-box"),
  roue:()=>f2_ch_C(0,-3,18,"v-wheel")+f2_ch_C(0,-3,10,"v-body")+f2_ch_C(0,-3,3,"v-box")+ground(-26,26,15),
  pince:()=>f2_ch_R(-5,-25,10,11,"v-box")+f2_ch_R(-18,-14,36,7,"v-body",2)+f2_ch_R(-18,-7,7,23,"v-body",1)+f2_ch_R(11,-7,7,23,"v-body",1)+f2_ch_R(-11,1,22,14,"v-block",1),
  lame:()=>f2_ch_D("M-31 -1 L-22 -6 L27 -3 L31 1 L22 6 L-27 3 Z","v-body")+f2_ch_C(0,0,4,"v-box")+f2_ch_C(0,0,1.5,"m-k"),
  pales:()=>[90,210,330].map(a=>f2_ch_E(16*Math.cos(rad(a)),16*Math.sin(rad(a)),14,5,"v-body",a)).join("")+f2_ch_C(0,0,7,"v-box")+f2_ch_C(0,0,3,"v-thin"),
  tambour:()=>f2_ch_C(-20,0,9,"v-body")+f2_ch_C(20,0,9,"v-wheel")+L(-20,-9,20,-9)+L(-20,9,20,9)+f2_ch_C(-20,0,2.5,"v-box")+f2_ch_C(20,0,2.5,"v-box")+f2_ch_R(-6,-20,14,11,"v-block",1),
  tube:()=>f2_ch_R(-12,-3,24,25,"v-box")+[2,7,12,17].map(y=>L(-12,y,12,y,"v-thin")).join("")+f2_ch_C(0,-14,11,"v-body")+f2_ch_C(0,-14,4,"v-box"),
  poulieadh:()=>L(-12,-14,-12,8)+L(12,-14,12,10)+f2_ch_C(0,-14,12,"v-wheel")+f2_ch_C(0,-14,7,"v-thin")+f2_ch_C(0,-14,2.5,"v-box")+f2_ch_R(-22,8,20,16,"v-body",1)+f2_ch_R(6,10,12,12,"v-block"),
  pompe:()=>f2_ch_R(0,-23,9,16,"v-box")+f2_ch_R(-31,0,15,8,"v-box")+f2_ch_R(-18,16,30,4,"v-box")+f2_ch_C(-4,3,13,"v-body")+f2_ch_C(-4,3,4,"v-box"),
  chariot:()=>f2_ch_R(-30,-19,60,5,"v-box")+L(-30,-24,30,-24,"v-thin")+f2_ch_R(-13,-14,26,18,"v-body",2)+f2_ch_D("M-5 4 L5 4 L1.5 13 L-1.5 13 Z","v-box")+f2_ch_R(-12,17,24,4,"v-block"),
  rail:()=>f2_ch_R(-30,-2,60,8,"v-box")+f2_ch_R(-12,-12,24,10,"v-body",2)+f2_ch_C(-20,2,1.6,"m-k")+f2_ch_C(20,2,1.6,"m-k"),
  codeur:()=>{ let s=f2_ch_C(-6,0,19,"v-box"); for(let i=0;i<16;i++){ const a=2*Math.PI*i/16; s+=L(-6+13.5*Math.cos(a),13.5*Math.sin(a),-6+17*Math.cos(a),17*Math.sin(a),"v-vec"); }
    return s+f2_ch_C(-6,0,4,"v-body")+f2_ch_R(8,-6,18,12,"v-body",2)+L(26,0,32,0); },
  ultrason:()=>f2_ch_R(-29,-14,58,26,"v-block",2)+f2_ch_C(-14,-1,10,"v-body")+f2_ch_C(-14,-1,6,"v-box")+f2_ch_C(14,-1,10,"v-body")+f2_ch_C(14,-1,6,"v-box")+f2_ch_R(-3,4,6,4,"v-box")+L(-6,12,-6,19)+L(-2,12,-2,19)+L(2,12,2,19)+L(6,12,6,19),
  findecourse:()=>f2_ch_R(-6,-11,12,6,"v-box")+f2_ch_R(-14,-5,28,26,"v-body",2)+L(0,-8,18,-21,"v-vec")+f2_ch_C(18,-21,5,"v-wheel")+f2_ch_C(0,-8,2.5,"v-box")+L(-8,21,-8,27)+L(8,21,8,27),
  ctn:()=>L(-3,-2,-6,20)+L(3,-2,6,20)+f2_ch_E(0,-11,8,10,"v-body"),
  potar:()=>f2_ch_R(-4,-24,8,14,"v-box")+L(0,-24,0,-17,"v-thin")+f2_ch_R(-7,-11,14,5,"v-box")+f2_ch_C(0,6,13,"v-body")+L(-8,18,-8,25)+L(0,19,0,25)+L(8,18,8,25),
  accelero:()=>f2_ch_R(-22,-12,40,26,"v-block",2)+f2_ch_R(-7,-5,12,12,"m-k")+[-18,-13,-8,-3,2,7,12].map(x=>f2_ch_C(x,10,1.3,"v-box")).join("")+L(5,1,22,1,"v-thin","k")+L(-1,-5,-1,-22,"v-thin","k")+L(-7,7,-18,-4,"v-thin","k")+T(26,5,"x","v-sm","start")+T(3,-19,"z","v-sm","start")+T(-24,-4,"y","v-sm","end"),
  mcu:()=>{ let s=f2_ch_R(-28,-18,56,36,"v-block",2)+f2_ch_R(-24,-15,48,4,"v-box"); for(let x=-8;x<=8;x+=4) s+=L(x,-10,x,-6,"v-thin")+L(x,6,x,10,"v-thin");
    return s+f2_ch_R(-11,-6,22,12,"m-k")+f2_ch_R(-33,-1,9,9,"v-box")+f2_ch_E(18,11,3.5,2,"v-box"); },
  api:()=>{ let s=f2_ch_R(-26,-20,52,40,"v-body",2); for(let x=-20;x<=20;x+=8) s+=f2_ch_C(x,-14,2.4,"v-box")+f2_ch_C(x,14,2.4,"v-box"); return s+f2_ch_R(-20,-6,40,11,"v-box",1)+T(0,3,"API","v-sm","middle"); },
  wifi:()=>f2_ch_R(-16,-4,32,20,"v-block",2)+f2_ch_R(-8,0,16,10,"m-k")+f2_ch_ondes(0,-8,"h",3)+f2_ch_C(0,-8,1.8,"m-k"),
  bt:()=>f2_ch_R(-16,-4,32,20,"v-block",2)+f2_ch_R(-8,0,16,10,"m-k")+f2_ch_E(0,-17,8,11,"v-body")+f2_ch_D("M-4 -20 L4 -13 L0 -9 L0 -25 L4 -21 L-4 -14","v-thin"),
  radio:()=>f2_ch_R(-16,-4,32,20,"v-block",2)+f2_ch_R(-8,0,16,10,"m-k")+L(10,-4,10,-24)+f2_ch_C(10,-25,2,"m-k")+f2_ch_ondes(10,-20,"d",2),
  lcd:()=>f2_ch_R(-28,-16,56,32,"v-body",2)+f2_ch_R(-22,-10,44,20,"v-box",1)+L(-17,-4,12,-4,"v-thin")+L(-17,4,4,4,"v-thin"),
  buzzer:()=>L(-5,9,-5,22)+L(5,9,5,22)+f2_ch_C(0,-4,14,"v-body")+f2_ch_C(0,-4,5,"v-box")+f2_ch_C(0,-4,1.8,"m-k"),
  voyant:()=>L(-3,6,-3,22)+L(3,6,3,18)+f2_ch_D("M-7 4 L-7 -10 A7 7 0 0 1 7 -10 L7 4 Z","v-box")+f2_ch_R(-9,3,18,3.5,"v-box"),
  phone:()=>f2_ch_R(-11,-20,22,40,"v-body",4)+f2_ch_R(-8,-15,16,27,"v-box",1)+f2_ch_C(0,16,2,"v-box"),
  remote:()=>f2_ch_R(-3,-23,6,3,"v-box")+f2_ch_R(-10,-20,20,40,"v-body",6)+f2_ch_C(0,-10,3.5,"v-box")+[[-4,0],[4,0],[-4,8],[4,8]].map(p=>f2_ch_C(p[0],p[1],2.4,"v-box")).join(""),
  radiocde:()=>L(18,-12,24,-27)+f2_ch_R(-26,-14,52,28,"v-body",8)+f2_ch_C(-12,0,6,"v-box")+L(-12,0,-9,-6,"v-ink")+f2_ch_C(12,0,6,"v-box")+L(12,0,16,-5,"v-ink"),
  pc:()=>f2_ch_R(-22,-20,44,27,"v-body",2)+f2_ch_R(-18,-16,36,19,"v-box")+f2_ch_D("M-28 8 L28 8 L24 14 L-24 14 Z","v-body"),
  user:()=>f2_ch_C(0,-17,6,"v-box")+L(0,-11,0,6)+L(0,-5,-10,3)+L(0,-5,10,3)+L(0,6,-7,21)+L(0,6,7,21),
  pedalage:()=>{ let s=f2_ch_C(-6,0,16,"v-box"); for(let i=0;i<8;i++){ const a=2*Math.PI*i/8; s+=f2_ch_R(-6+12*Math.cos(a)-1.8,12*Math.sin(a)-1.8,3.6,3.6,"m-k"); }
    return s+f2_ch_C(-6,0,4,"v-body")+f2_ch_R(12,-6,12,12,"v-body",2)+L(24,0,31,0); },
  niveau:()=>f2_ch_R(-24,0,48,20,"v-block")+f2_ch_D("M-24 -20 L-24 20 L24 20 L24 -20","v-ink")+f2_ch_R(-1,-27,14,6,"v-box")+L(6,-21,6,-4,"v-thin")+f2_ch_E(6,-1,7,4,"v-body"),
  capteur:()=>{ let s=f2_ch_R(-7,-20,14,30,"v-body",2); for(let y=-14;y<=6;y+=4) s+=L(-7,y,7,y,"v-thin"); return s+f2_ch_R(-7,-24,14,4,"v-box")+L(0,10,0,24); },
  camera:()=>f2_ch_R(2,-16,9,4,"v-box")+f2_ch_R(-20,-12,32,24,"v-body",3)+f2_ch_C(-4,0,8,"v-box")+f2_ch_C(-4,0,4,"v-thin"),
  interrupteur:()=>f2_ch_R(-16,-16,32,32,"v-box",3)+f2_ch_R(-8,-11,16,22,"v-body",2)+L(-8,0,8,0,"v-thin"),
  boutons:()=>f2_ch_R(-14,-22,28,44,"v-body",2)+f2_ch_C(0,-12,4,"v-box")+f2_ch_C(0,0,4,"v-box")+f2_ch_C(0,12,4,"v-box"),
  servo:()=>f2_ch_R(-22,-4,4,8,"v-box")+f2_ch_R(12,-4,4,8,"v-box")+f2_ch_R(-18,-10,30,20,"v-body",2)+f2_ch_C(4,-12,4,"v-box")+f2_ch_R(-6,-16,20,5,"v-box",2.5)+L(-18,6,-28,6),
  hall:()=>L(-31,0,-14,0)+L(14,0,31,0)+f2_ch_C(0,0,14,"v-body")+f2_ch_C(0,0,7,"v-box")+L(-7,0,7,0)+L(0,-14,0,-20)+f2_ch_R(-6,-26,12,6,"v-box"),
  arbre:()=>f2_ch_R(-28,-3,56,6,"v-box")+f2_ch_R(-20,-7,4,14,"v-body")+f2_ch_R(16,-7,4,14,"v-body")
};
/* constituant (nom) → pictogramme */
function f2_ch_key(nom){
  const n=String(nom).toLowerCase(), K=[
    [/driver|variateur \(esc\)|hacheur|pont en h|onduleur|contrôleur \(|carte électronique de puissance/,"carte"],
    [/^pile/,"pile"],[/batterie/,"bat"],[/photovolta/,"pv"],[/réseau|secteur/,"reseau"],[/alimentation/,"alim"],[/relais/,"relais"],[/variateur/,"variateur"],
    [/génératrice|dynamo/,"dynamo"],[/servomoteur/,"servo"],[/pas-à-pas/,"mpp"],[/asynchrone/,"mas"],[/brushless/,"mbl"],[/moteur/,"moteur"],[/vérin/,"verin"],
    [/vis sans fin/,"visfin"],[/réducteur/,"reducteur"],[/poulie d'adhérence/,"poulieadh"],[/crantée/,"poulies"],[/poulie|courroie/,"poulies"],[/vis-écrou/,"visecrou"],[/crémaillère/,"pignoncrem"],
    [/accouplement/,"accouplement"],[/entraînement direct/,"arbre"],[/hélice/,"helice"],[/roue/,"roue"],[/pince/,"pince"],[/lame/,"lame"],[/pales/,"pales"],[/tambour/,"tambour"],
    [/tube d'enroulement/,"tube"],[/pompe/,"pompe"],[/chariot/,"chariot"],[/rail/,"rail"],[/codeur/,"codeur"],[/ultrasons/,"ultrason"],[/fin de course/,"findecourse"],
    [/thermistance|ctn/,"ctn"],[/potentiomètre/,"potar"],[/accéléromètre|centrale inertielle/,"accelero"],[/automate/,"api"],[/microcontrôleur|carte de|contrôleur de vol/,"mcu"],
    [/wi-fi/,"wifi"],[/bluetooth/,"bt"],[/radiocommande/,"radiocde"],[/télécommande/,"remote"],[/lora|radio/,"radio"],[/écran|afficheur/,"lcd"],[/buzzer/,"buzzer"],[/voyant/,"voyant"],[/smartphone/,"phone"],
    [/pédalage/,"pedalage"],[/niveau/,"niveau"],[/effet hall|courant/,"hall"],[/caméra/,"camera"],[/interrupteur/,"interrupteur"],
    [/boutons/,"boutons"],[/ordinateur/,"pc"],[/utilisateur/,"user"],[/capteur|détecteur/,"capteur"]];
  const f=K.find(k=>k[0].test(n)); return f?f[1]:"capteur";
}
const f2_ch_pic=(nom,x,y,k,o)=>f2_ch_G(x,y,k,f2_ch_PIC[f2_ch_PIC[nom]?nom:f2_ch_key(nom)](o));

/* fiche d'un constituant : cadre, pictogramme, nom ; o.num = pastille (numéro du choix) */
function f2_ch_fiche(nom,cx,y,w,h,k,o){
  o=o||{}; const tc=o.tc||"v-smb", l=fx_mod_wrap(nom,o.max||Math.floor((w-8)/(tc==="v-sm"?6.4:7.4))).slice(0,3), n=l.length, ly=y+h-7-(n-1)*12;
  return f2_ch_R(cx-w/2,y,w,h,o.cls||"v-box",5)+f2_ch_pic(nom,cx+(o.num?6:0),(y+ly-10)/2,k)+multi(cx,ly,l,tc,"middle",12)+(o.num?numLab(cx-w/2+13,y+13,String(o.num)):"");
}
const f2_ch_FPW=["Alimenter","Moduler","Convertir","Transmettre","Agir"], f2_ch_FIN=["Acquérir","Traiter","Communiquer"];
/* rangée de cases d'une chaîne (noms des fonctions) ; hi = case surlignée ; y = haut des cases */
function f2_ch_cases(pw,y,hi,h){
  const ch=pw?f2_ch_FPW:f2_ch_FIN, W=pw?70:96, X=i=>pw?3+i*81:24+i*128; h=h||24; let s="";
  ch.forEach((t,i)=>{ const x=X(i);
    s+=`<rect x="${x}" y="${y}" width="${W}" height="${h}" rx="4" class="${i===hi?"v-boxq":"v-box"}"${i===hi?"":' style="stroke-dasharray:4 3"'}/>`+T(x+W/2,y+h/2+4,t,"v-sm","middle");
    if(i<ch.length-1) s+=pw?L(x+W,y+h/2,X(i+1),y+h/2,i<2?"v-el":"v-me",i<2?"a":"c"):L(x+W,y+h/2,X(i+1),y+h/2,"v-inf","d"); });
  return s;
}
/* N1 : dans quelle case (fonction) ranger ce constituant ? */
function f2_ch_fct(nom){
  let s=f2_ch_fiche(nom,200,4,156,114,1.35);
  s+=T(200,136,"Dans quelle case ranger ce constituant ?","v-cap","middle");
  s+=T(4,152,"Chaîne d'information","v-cap")+f2_ch_cases(false,158,-1);
  s+=T(4,200,"Chaîne de puissance","v-cap")+f2_ch_cases(true,206,-1);
  return svg(236,s,`Constituant « ${nom} » à ranger dans une case de la chaîne d'information ou de la chaîne de puissance`);
}
/* N1 : à quelle chaîne appartient ce constituant ? */
function f2_ch_quelle(nom){
  let s=f2_ch_fiche(nom,74,34,140,128,1.3);
  const lane=(y,t,l1,l2)=>f2_ch_R(176,y,220,80,"v-box",6)+T(286,y+20,t,"v-smb","middle")+T(286,y+44,l1,"v-ster","middle")+(l2?T(286,y+62,l2,"v-ster","middle"):"");
  s+=lane(10,"Chaîne d'information","ACQUÉRIR → TRAITER → COMMUNIQUER")+lane(108,"Chaîne de puissance","ALIMENTER → MODULER → CONVERTIR","→ TRANSMETTRE → AGIR");
  s+=L(146,84,172,54,"v-dash","d")+L(146,112,172,144,"v-dash","d")+T(160,104,"?","v-lab c","middle");
  return svg(196,s,`Constituant « ${nom} » : chaîne d'information ou chaîne de puissance ?`);
}
/* N1 : quel constituant assure la fonction f ? (case surlignée + 4 fiches numérotées dans l'ordre des choix) */
function f2_ch_quatre(f,noms){
  const pw=f2_ch_FPW.includes(f), i=(pw?f2_ch_FPW:f2_ch_FIN).indexOf(f), cx=pw?38+i*81:72+i*128;
  let s=f2_ch_cases(pw,6,i,28);
  s+=L(cx,64,cx,38,"v-t","c")+T(cx+8,56,"?","v-lab c");
  noms.forEach((n,j)=>s+=f2_ch_fiche(n,52+j*98,68,92,108,0.88,{num:j+1}));
  return svg(182,s,`Fonction « ${f} » et quatre constituants candidats`);
}
/* N1 : ordre des fonctions sur la chaîne d'un système réel ; iref = fonction donnée, iask = fonction cherchée */
function f2_ch_ordre(S,pw,iref,iask){
  const comp=pw?S.pw:S.inf, fn=pw?f2_ch_FPW:f2_ch_FIN, n=comp.length, W=pw?72:96, H=pw?56:48, X=i=>pw?4+i*80:24+i*128, y=34;
  let s="";
  comp.forEach((c,i)=>{ const x=X(i), l=fx_mod_wrap(c,11).slice(0,3);
    s+=`<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" class="${i===iask?"v-boxq":"v-box"}"/>`+multi(x+W/2,y+H/2-(l.length-1)*6+4,l,"v-sm","middle",12);
    if(i===iref) s+=T(x+W/2,26,fn[i],"v-smb","middle");
    if(i===iask) s+=T(x+W/2,27,"?","v-lab c","middle");
    if(i<n-1) s+=L(x+W,y+H/2,X(i+1),y+H/2,"v-ink","k"); });
  s+=T(200,y+H+24,`Chaîne ${pw?"de puissance":"d'information"} ${S.de}`,"v-cap","middle");
  return svg(y+H+32,s,`Chaîne ${pw?"de puissance":"d'information"} ${S.de}`);
}
/* N1 : quelle énergie sort de ce constituant ? (source à gauche, sortie inconnue à droite) */
const f2_ch_SORT={"Batterie":null,"Panneau photovoltaïque":["soleil","lumière du soleil"],"Onduleur":["bat","batterie"],"Moteur à courant continu":["bat","batterie"],"Moteur asynchrone":["reseau","réseau 400 V"],
  "Réducteur à engrenages":["moteur","moteur"],"Vérin pneumatique":[null,"air comprimé"],"Système vis-écrou (côté écrou)":["moteur","moteur"],"Pignon-crémaillère (côté crémaillère)":["moteur","moteur"]};
function f2_ch_boiteC(nom){ return f2_ch_R(136,14,128,106,"v-box",6)+f2_ch_pic(nom,200,64,1.4)+multi(200,140,fx_mod_wrap(nom,30).slice(0,2),"v-smb","middle",13); }
function f2_ch_sortie(c){
  const src=f2_ch_SORT[c]; let s=f2_ch_boiteC(c);
  if(src){ if(src[0]) s+=f2_ch_pic(src[0],50,62,0.9)+T(50,106,src[1],"v-cap","middle")+L(88,66,132,66,"v-f","f");
    else s+=T(66,56,src[1],"v-cap","middle")+L(20,66,132,66,"v-f","f"); }
  s+=L(268,66,336,66,"v-t","c")+T(302,56,"sortie","v-cap","middle")+T(362,76,"?","v-q","middle");
  return svg(162,s,`Constituant « ${c} » : énergie en sortie inconnue`);
}
/* N3 : quelle transformation d'énergie ? (entrée et sortie inconnues) */
function f2_ch_conv(c){
  let s=f2_ch_boiteC(c);
  s+=L(28,66,132,66,"v-f","f")+T(80,56,"entrée","v-cap","middle")+T(80,98,"?","v-q","middle");
  s+=L(268,66,372,66,"v-f","f")+T(320,56,"sortie","v-cap","middle")+T(320,98,"?","v-q","middle");
  return svg(162,s,`Constituant « ${c} » : énergie d'entrée et de sortie inconnues`);
}
/* masse électrique (trois traits) sous (x, y) */
const f2_ch_masse=(x,y)=>L(x-11,y,x+11,y)+L(x-7,y+4,x+7,y+4)+L(x-3,y+8,x+3,y+8);
/* flèche de rotation autour d'un arbre horizontal (x, y) : arc devant l'arbre ; deux = double sens */
const f2_ch_rot=(x,y,r,deux,cls)=>`<path d="M${f2_ch_n(x-3)} ${f2_ch_n(y-r)} A${f2_ch_n(r*0.55)} ${r} 0 0 1 ${f2_ch_n(x-3)} ${f2_ch_n(y+r)}" class="${cls||"v-n"}" marker-end="url(#m-${cls==="v-f"?"f":"a"})"${deux?` marker-start="url(#m-${cls==="v-f"?"f":"a"})"`:""}/>`;
/* N1 : nature du signal délivré par un capteur câblé sur un microcontrôleur */
function f2_ch_signal(c){
  const pins=[], mcu=()=>f2_ch_R(292,30,100,128,"v-block",4)+T(342,52,"Micro-","v-smb","middle")+T(342,65,"contrôleur","v-smb","middle")+f2_ch_R(318,100,48,28,"m-k")+pins.map(y=>f2_ch_R(287,y-3,6,6,"v-box")).join("");
  let s="", lab="";
  if(/potentiomètre/.test(c)){ pins.push(90);
    s+=T(111,26,"+5 V","v-lab s","middle")+L(111,32,111,52)+f2_ch_R(104,52,14,76,"v-box")+L(111,128,111,146)+f2_ch_masse(111,146)+T(126,152,"0 V","v-lab s");
    s+=L(150,90,121,90,"v-ink","k")+L(150,90,287,90)+T(96,94,"potentiomètre","v-cap","end")+T(130,110,"curseur","v-cap"); }
  else if(/fin de course/.test(c)){ pins.push(140);
    s+=f2_ch_R(150,32,80,16,"v-body",3)+L(232,22,182,22,"v-f","f")+T(236,26,"pièce mobile","v-cap");
    s+=f2_ch_pic("findecourse",100,90,1.6)+L(87,133,87,146)+T(87,160,"+5 V","v-lab s","middle")+L(113,133,113,140)+L(113,140,287,140)+T(40,104,"fin de","v-cap","middle")+T(40,118,"course","v-cap","middle"); }
  else if(/LM35/.test(c)){ pins.push(152);
    s+=f2_ch_D("M74 106 L74 80 A17 17 0 0 1 108 80 L108 106 Z","v-body")+T(91,98,"LM35","v-sm","middle");
    s+=L(81,106,81,124)+L(81,124,60,124)+L(60,124,60,40)+T(60,32,"+5 V","v-lab s","middle");
    s+=L(101,106,101,120)+f2_ch_masse(101,120)+T(116,128,"0 V","v-lab s");
    s+=L(91,106,91,152)+L(91,152,287,152)+T(190,146,"sortie","v-cap","middle")+T(124,62,"capteur de température","v-cap"); }
  else if(/accéléromètre/.test(c)){ pins.push(84,104);
    s+=f2_ch_R(64,64,72,64,"v-block",3)+f2_ch_R(86,82,24,24,"m-k")+L(110,94,128,94,"v-thin","k")+L(98,82,98,70,"v-thin","k")+T(130,90,"x","v-sm")+T(102,72,"z","v-sm");
    s+=L(136,84,287,84)+L(136,104,287,104)+T(212,79,"SDA","v-sm","middle")+T(212,99,"SCL","v-sm","middle")+T(212,126,"bus I2C","v-cap","middle")+T(100,146,"accéléromètre","v-cap","middle"); }
  else if(/infrarouge/.test(c)){ pins.push(100);
    s+=f2_ch_pic("user",30,92,1.4)+L(48,76,104,84,"v-dash")+L(48,96,104,92,"v-dash");
    s+=f2_ch_R(100,92,56,20,"v-block",2)+f2_ch_D("M104 92 A24 24 0 0 1 152 92 Z","v-box")+L(116,92,118,72,"v-thin")+L(140,92,138,72,"v-thin");
    s+=L(156,100,287,100)+T(222,94,"sortie","v-cap","middle")+T(128,132,"détecteur","v-cap","middle")+T(128,145,"de présence","v-cap","middle"); }
  else if(/pression/.test(c)){ pins.push(66,84,102,120);
    s+=f2_ch_R(92,38,18,22,"v-box")+f2_ch_R(66,58,74,70,"v-block",3)+f2_ch_R(90,82,26,22,"m-k");
    ["SCK","MISO","MOSI","CS"].forEach((t,i)=>{ const y=66+18*i; s+=L(140,y,287,y)+T(214,y-4,t,"v-sm","middle"); });
    s+=T(103,144,"capteur de pression","v-cap","middle"); }
  else { pins.push(100);
    s+=T(150,26,"+5 V","v-lab s","middle")+L(150,32,150,48)+f2_ch_C(150,68,20,"v-thin")+f2_ch_R(143,52,14,32,"v-box")+L(150,84,150,114);
    s+=f2_ch_pic("soleil",70,40,0.8)+L(92,48,124,60,"v-ink","k")+L(88,62,122,72,"v-ink","k");
    s+=f2_ch_R(143,114,14,30,"v-box")+T(136,134,"R","v-lab s","end")+L(150,144,150,152)+f2_ch_masse(150,152)+`<circle cx="150" cy="100" r="3" class="v-pt"/>`+L(150,100,287,100);
    s+=T(176,64,"photo-","v-cap")+T(176,77,"résistance","v-cap"); }
  return svg(170,s+mcu(),"Capteur câblé sur une entrée du microcontrôleur");
}
/* boîte « ? » entre une source et un actionneur, ordre venu du microcontrôleur (modulateur à choisir) */
function f2_ch_boite(o){
  let s=f2_ch_pic("mcu",200,22,0.72)+T(228,26,"microcontrôleur","v-cap")+L(200,36,200,74,"v-inf","d")+T(206,60,o.ordre||"ordres","v-cap");
  s+=f2_ch_pic(o.src[0],52,112,1)+multi(52,150,fx_mod_wrap(o.src[1],13),"v-cap","middle",13);
  s+=`<rect x="150" y="78" width="100" height="66" rx="5" class="v-boxq"/>`+T(200,122,"?","v-q","middle");
  s+=L(88,112,146,112,"v-el","a")+L(254,112,300,112,"v-el","a");
  s+=f2_ch_pic(o.load[0],340,112,1,{lab:o.load[2]})+multi(340,150,fx_mod_wrap(o.load[1],15),"v-cap","middle",13);
  const g=(x0,y0)=>L(x0,y0,x0+40,y0,"v-grid");
  if(o.inW==="cont") s+=g(96,104)+L(96,96,136,96,"v-curve")+T(116,90,"continu","v-cap","middle");
  if(o.outW==="tri"){ let p=["","",""]; for(let i=0;i<=40;i++) for(let k=0;k<3;k++) p[k]+=`${i?"L":"M"}${f2_ch_n(258+i)} ${f2_ch_n(95-8*Math.sin(i/40*2*Math.PI-k*2.094))} `; s+=p.map(d=>f2_ch_D(d,"v-curve","stroke-width:1.3")).join("")+T(278,79,"3 phases","v-cap","middle"); }
  if(o.outW==="mli"){ let d="M258 104"; for(let k=0;k<3;k++){ const x=258+k*14; d+=` L${x} 90 L${x+8} 90 L${x+8} 104 L${x+14} 104`; } s+=f2_ch_D(d,"v-curve","stroke-width:1.6")+L(258,98,300,98,"v-dash")+T(280,82,"découpé","v-cap","middle"); }
  if(o.outW==="tor") s+=T(278,88,"marche /","v-cap","middle")+T(278,101,"arrêt","v-cap","middle");
  if(o.sens) s+=f2_ch_rot(362,112,15,o.sens===2)+T(362,86,o.sens===2?"2 sens":"1 seul sens","v-cap","middle");
  return svg(178,s,o.alt||"Source, modulateur à choisir et actionneur");
}
/* N1 : constituant de transmission à choisir : entrée et sortie du mouvement */
function f2_ch_transm(ok){
  let s="";
  const q=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="v-boxq"/>`+T(x+w/2,y+h/2+9,"?","v-q","middle");
  if(ok==="Système vis-écrou"){
    s+=f2_ch_pic("moteur",56,96,1.1)+f2_ch_rot(91,96,14)+T(86,70,"ω","v-lab a","middle");
    s+=f2_ch_R(108,78,196,36,"v-body",4)+q(140,82,132,28)+f2_ch_R(304,90,62,12,"v-box")+f2_ch_C(370,96,5,"v-box");
    s+=L(316,72,366,72,"v-n","a")+T(341,62,"translation","v-cap","middle")+T(206,140,"vérin électrique : moteur, mécanisme, tige","v-cap","middle"); }
  else if(ok==="Réducteur à engrenages"){
    s+=f2_ch_pic("moteur",56,96,1.1)+L(88,96,150,96,"v-vec")+f2_ch_rot(118,96,15)+q(150,66,100,60)+L(250,96,330,96,"v-barO")+L(250,96,330,96,"v-barI")+f2_ch_rot(298,96,15);
    s+=T(112,136,"rapide,","v-cap","middle")+T(112,149,"couple faible","v-cap","middle")+T(298,136,"lent,","v-cap","middle")+T(298,149,"couple élevé","v-cap","middle"); }
  else if(ok==="Poulies-courroie"){
    s+=f2_ch_C(70,92,24,"v-body")+f2_ch_C(70,92,5,"m-k")+T(70,136,"arbre moteur","v-cap","middle")+f2_ch_C(330,92,20,"v-body")+f2_ch_C(330,92,5,"m-k")+T(330,136,"arbre récepteur","v-cap","middle");
    s+=`<path d="M48 62 A34 34 0 0 1 92 62" class="v-n" marker-end="url(#m-a)"/><path d="M310 64 A30 30 0 0 1 350 64" class="v-n" marker-end="url(#m-a)"/>`;
    s+=q(150,66,100,52)+cote(70,330,162,"grand entraxe : arbres parallèles éloignés"); }
  else if(ok==="Accouplement élastique"){
    s+=f2_ch_pic("moteur",62,96,1.1)+L(94,96,174,96,"v-vec")+f2_ch_rot(132,96,15)+T(132,72,"N","v-lab a","middle");
    s+=q(174,74,52,44)+L(226,96,290,96,"v-vec")+f2_ch_rot(262,96,15)+T(262,72,"N","v-lab a","middle")+f2_ch_pic("pompe",330,94,1.2);
    s+=L(94,134,330,134,"v-dash")+T(200,152,"deux arbres alignés, même vitesse N","v-cap","middle"); }
  else { s+=f2_ch_pic("moteur",56,96,1.1)+L(88,96,150,96,"v-vec")+f2_ch_rot(118,96,15)+q(150,70,96,52);
    let r=f2_ch_R(254,104,124,12,"v-body"); for(let x=258;x<372;x+=8) r+=f2_ch_R(x,100,4,4,"v-body"); s+=r+L(300,84,360,84,"v-n","a")+T(330,74,"translation","v-cap","middle")+T(316,136,"barre dentée","v-cap","middle"); }
  return svg(172,s,"Mouvement d'entrée et de sortie du constituant de transmission à choisir");
}
/* N1 : constituant de communication à choisir : vers qui part l'information ? */
function f2_ch_comm(ok){
  let s="";
  const q=`<rect x="140" y="62" width="84" height="56" rx="5" class="v-boxq"/>`+T(182,99,"?","v-q","middle");
  if(ok==="Module Bluetooth"){ s+=f2_ch_pic("mcu",62,90,1.1)+T(62,134,"carte (mesures)","v-cap","middle")+L(98,90,136,90,"v-inf","d")+q+f2_ch_pic("phone",340,88,1.3)+T(340,134,"smartphone","v-cap","middle")+cote(226,318,62,"quelques mètres"); }
  else if(ok==="Écran LCD"){ s+=f2_ch_pic("bat",48,70,0.8)+f2_ch_pic("mcu",62,112,0.9)+L(48,84,48,94,"v-thin")+T(62,146,"carte","v-cap","middle")+L(94,104,136,94,"v-inf","d")+q+f2_ch_pic("user",340,92,1.4);
    s+=L(330,70,230,84,"v-dash")+T(340,136,"l'utilisateur","v-cap","middle")+T(250,48,"il lit l'état de charge","v-cap","middle"); }
  else if(ok==="Module LoRa"){ s+=f2_ch_pic("capteur",36,92,1)+f2_ch_pic("mcu",88,92,0.8)+T(62,138,"station de mesure","v-cap","middle")+L(112,92,136,92,"v-inf","d")+q;
    s+=f2_ch_pic("radio",352,98,1.2)+T(352,138,"passerelle","v-cap","middle")+cote(228,330,56,"5 km")+L(244,50,252,62,"v-ink")+L(250,50,258,62,"v-ink")+T(200,156,"quelques mesures par jour, très faible consommation","v-cap","middle"); }
  else { s+=f2_ch_pic("mcu",62,90,1.1)+T(62,134,"carte (alarme)","v-cap","middle")+L(98,90,136,90,"v-inf","d")+q+f2_ch_pic("user",340,92,1.4)+T(340,136,"l'utilisateur","v-cap","middle")+T(250,48,"il doit être alerté","v-cap","middle"); }
  return svg(162,s,"Information à transmettre par le constituant à choisir");
}
/* légende reliée à un point : texte (x, y, ancrage) et trait de rappel de (x1, y1) à (x2, y2) */
const f2_ch_leg=(t,x,y,a,x1,y1,x2,y2)=>L(x1,y1,x2,y2,"v-thin")+`<circle cx="${f2_ch_n(x2)}" cy="${f2_ch_n(y2)}" r="2.2" class="v-pt"/>`+T(x,y,esc(t),"v-smb",a);
/* herbe : petites touffes sur le sol y */
const f2_ch_herbe=(x1,x2,y)=>{ let s=""; for(let x=x1;x<=x2;x+=13) s+=L(x,y,x-3,y-7,"v-thin")+L(x,y,x+1,y-9,"v-thin")+L(x,y,x+4,y-6,"v-thin"); return s; };
/* N1 : quel constituant agit sur la matière d'œuvre ? système réel, constituants légendés */
function f2_ch_agir(sys){
  let s="";
  if(/drone/.test(sys)){
    s+=bar(96,106,304,106)+L(176,124,166,152)+L(224,124,234,152)+L(150,152,182,152)+L(218,152,250,152);
    [96,304].forEach(x=>s+=L(x,92,x,78)+f2_ch_R(x-12,86,24,14,"v-body",3)+f2_ch_E(x,76,46,5,"v-body",0)+f2_ch_C(x,76,3.5,"v-box"));
    s+=f2_ch_R(128,99,24,14,"v-box",2)+f2_ch_R(166,94,68,30,"v-body",8)+f2_ch_R(176,124,48,16,"v-block",2);
    s+=f2_ch_leg("Hélice",16,40,"start",44,46,66,74)+f2_ch_leg("Moteur brushless",392,146,"end",340,136,310,98)+f2_ch_leg("Variateur (ESC)",16,182,"start",62,172,138,112)+f2_ch_leg("Batterie LiPo",200,186,"middle",200,174,200,140); }
  else if(/tondeuse/.test(sys)){
    s+=ground(20,380,190)+f2_ch_herbe(26,378,190);
    s+=f2_ch_D("M64 168 Q72 104 200 96 Q328 104 336 168 Z","v-body")+f2_ch_C(108,166,24,"v-wheel")+f2_ch_C(108,166,5,"v-box")+f2_ch_C(306,176,14,"v-wheel")+f2_ch_C(306,176,4,"v-box");
    s+=f2_ch_R(118,116,52,22,"v-block",2)+T(144,131,"+  −","v-sm","middle")+f2_ch_R(236,116,42,20,"v-box",2)+[244,252,260,268].map(x=>L(x,116,x,108,"v-thin")).join("");
    s+=f2_ch_R(190,140,30,26,"v-box",3)+L(205,166,205,178,"v-vec")+f2_ch_D("M160 180 L168 176 L242 176 L250 180 L242 184 L168 184 Z","v-body");
    s+=f2_ch_leg("Batterie Li-ion",12,56,"start",58,62,132,118)+f2_ch_leg("Pont en H",392,56,"end",350,62,262,112)+f2_ch_leg("Moteur CC",392,122,"end",336,118,222,152)+f2_ch_leg("Lame de coupe",205,224,"middle",205,212,205,186); }
  else if(/trottinette/.test(sys)){
    s+=ground(20,380,204);
    s+=bar(292,170,282,40)+bar(264,40,300,40)+f2_ch_R(84,162,214,10,"v-body",4)+f2_ch_R(124,172,124,12,"v-block",2)+f2_ch_R(262,146,30,16,"v-box",2);
    s+=f2_ch_C(82,182,22,"v-wheel")+f2_ch_C(82,182,11,"v-body")+f2_ch_C(82,182,3,"v-box")+f2_ch_C(300,182,22,"v-wheel")+f2_ch_C(300,182,4,"v-box");
    s+=f2_ch_leg("Roue motrice",12,112,"start",50,118,70,163)+f2_ch_leg("Moteur brushless",12,236,"start",56,226,82,190)+f2_ch_leg("Batterie Li-ion",186,236,"middle",186,224,186,182)+f2_ch_leg("Contrôleur",392,112,"end",340,118,280,148); }
  else if(/robot de tri/.test(sys)){
    s+=f2_ch_R(30,176,340,10,"v-box",5)+f2_ch_C(36,181,7,"v-wheel")+f2_ch_C(364,181,7,"v-wheel")+f2_ch_R(250,160,22,16,"v-block",2)+f2_ch_R(310,162,18,14,"v-block",2);
    s+=f2_ch_R(64,118,40,58,"v-body",3)+f2_ch_R(72,138,24,16,"v-box",2)+bar(84,112,150,64)+bar(150,64,214,92)+piv(84,112)+f2_ch_R(136,50,28,26,"v-box",3)+piv(150,64);
    s+=f2_ch_pic("pince",216,116,0.8)+L(352,176,352,52)+f2_ch_pic("camera",350,40,0.7)+L(338,48,262,156,"v-dash")+L(356,52,330,156,"v-dash");
    s+=f2_ch_leg("Pince de préhension",216,222,"middle",216,210,216,128)+f2_ch_leg("Servomoteur",16,36,"start",72,42,138,58)+f2_ch_leg("Microcontrôleur",12,214,"start",60,204,84,150)+f2_ch_leg("Caméra",268,22,"middle",290,28,334,38); }
  else {
    s+=L(30,20,330,20); for(let x=40;x<=330;x+=14) s+=L(x,20,x+10,10,"v-hatch"); s+=L(350,20,350,220); for(let y=30;y<=220;y+=14) s+=L(350,y,360,y-10,"v-hatch");
    s+=L(170,20,170,70,"v-vec")+f2_ch_E(106,100,62,5,"v-body",-3)+f2_ch_E(234,100,62,5,"v-body",3)+f2_ch_R(146,68,48,30,"v-body",10)+f2_ch_C(170,102,6,"v-box");
    s+=L(330,20,330,78)+L(330,96,330,132)+f2_ch_R(316,78,30,18,"v-box",3)+f2_ch_C(331,87,5,"v-box")+f2_ch_R(318,132,26,26,"v-box",3)+f2_ch_R(325,137,12,16,"v-body",2);
    s+=f2_ch_leg("Pales",30,150,"start",54,140,60,103)+f2_ch_leg("Moteur",100,48,"middle",112,52,148,74)+f2_ch_leg("Variateur",296,62,"end",270,66,316,84)+f2_ch_leg("Interrupteur",296,180,"end",280,170,318,148); }
  return svg(sys.includes("drone")?196:240,s,`Constituants ${sys}`);
}
/* N1 : liaisons d'un robot ; num[k] = numéro affiché sur la liaison k (0..7) */
function f2_ch_liaisons(num){
  let s="";
  /* constituants de la chaîne de puissance (en bas) */
  s+=f2_ch_pic("bat",36,186,0.8)+T(36,214,"batterie","v-cap","middle");
  s+=f2_ch_pic("carte",124,186,0.72)+T(124,214,"variateur","v-cap","middle")+T(124,227,"(pont en H)","v-cap","middle");
  s+=f2_ch_pic("moteur",204,186,0.8,{lab:"M"})+T(198,214,"moteur","v-cap","middle");
  s+=L(227,186,246,186,"v-vec")+f2_ch_R(246,170,40,32,"v-body",3)+f2_ch_gear(260,180,5,7,"v-box")+f2_ch_gear(274,190,6,8,"v-box")+T(266,214,"réducteur","v-cap","middle");
  s+=L(286,190,312,190,"v-vec")+f2_ch_C(312,190,6,"v-wheel")+f2_ch_C(360,190,24,"v-wheel")+f2_ch_C(360,190,13,"v-wheel")+L(312,184,360,177)+L(312,196,360,203)+T(360,230,"roue","v-cap","middle");
  /* constituants de la chaîne d'information (en haut) */
  s+=f2_ch_pic("accelero",46,64,0.8)+T(46,98,"accéléromètre","v-cap","middle");
  s+=f2_ch_pic("mcu",130,64,0.95)+T(130,28,"carte (microcontrôleur)","v-cap","middle");
  s+=L(157,66,171,66)+f2_ch_pic("bt",186,64,0.8)+T(186,98,"module","v-cap","middle")+T(186,111,"Bluetooth","v-cap","middle");
  s+=f2_ch_pic("phone",312,60,0.9)+T(312,98,"smartphone","v-cap","middle");
  s+=f2_ch_pic("findecourse",290,124,0.7)+T(314,136,"fin de course","v-cap");
  /* liaisons numérotées */
  s+=L(58,182,99,182)+L(58,190,99,190);                                   /* 0 batterie → variateur */
  s+=L(148,182,183,182)+L(148,190,183,190);                               /* 1 variateur → moteur */
  /* 2 arbre moteur → réducteur et 3 courroie : dessinés avec les pièces */
  s+=L(124,81,124,166);                                                   /* 4 fil MLI carte → variateur */
  s+=L(70,60,98,60)+L(70,68,98,68);                                       /* 5 I2C accéléromètre → carte */
  s+=f2_ch_ondes(204,56,"d",3);                                           /* 6 Bluetooth → smartphone */
  s+=L(284,143,284,150)+L(284,150,144,150)+L(144,150,144,81);              /* 7 fin de course → carte */
  const P=[[78,168],[166,168],[237,168],[336,166],[108,126],[84,44],[252,40],[218,136]];
  P.forEach((p,k)=>s+=numLab(p[0],p[1],String(num[k])));
  return svg(240,s,"Robot : liaisons numérotées entre ses constituants");
}
/* N2 / N3 : constituants en vrac (cartes), dans l'ordre donné */
function f2_ch_vrac(noms,cap,x0,w,y){
  x0=x0==null?4:x0; w=w||74; y=y||8; let s="";
  noms.forEach((n,i)=>s+=f2_ch_fiche(n,x0+w/2+i*(w+5),y,w,106,0.78,{max:11,tc:"v-sm"}));
  return s+(cap?multi(200,y+124,cap,"v-cap","middle",14):"");
}
/* N3 : trajet d'un ordre : utilisateur et télécommande à gauche, moteur à droite, trois constituants en vrac au milieu */
function f2_ch_trajet(dep,mil,mot){
  let s=f2_ch_pic("user",18,96,1.2)+f2_ch_pic(dep,52,90,0.75)+multi(44,140,dep.replace(/^la |^le /,"").replace(/^(télé|radio)/,"$1-|").split("|"),"v-cap","middle",13);
  s+=f2_ch_vrac(mil,"",94,70,40);
  s+=f2_ch_fiche(mot,358,40,74,106,0.7,{max:11,tc:"v-sm"});
  s+=T(200,170,"constituants dans le désordre","v-cap","middle");
  return svg(180,s,"Constituants traversés par l'ordre de l'utilisateur, dans le désordre");
}
/* lignes de texte (avec indices) : en orange si la ligne contient « ? » */
const f2_ch_txt=(x,y,ls,a,lh)=>ls.map((l,i)=>T(x,y+i*(lh||18),l,l.includes("?")?"v-lab c s":"v-lab s",a)).join("");
/* indice : P_a, P_u… dans un texte SVG */
const f2_ch_sub=(b,i)=>`${b}<tspan dy="4" font-size="10">${i}</tspan><tspan dy="-4"> </tspan>`;
/* vantail de portail (barreaux) entre x1 et x2, de y1 à y2 */
function f2_ch_vantail(x1,x2,y1,y2){ let s=f2_ch_R(x1,y1,x2-x1,y2-y1,"v-body",2); for(let x=x1+18;x<x2-8;x+=22) s+=L(x,y1+6,x,y2-6,"v-thin"); return s+L(x1+4,(y1+y2)/2,x2-4,(y1+y2)/2,"v-thin"); }
/* crémaillère (dents vers le bas) */
function f2_ch_crem(x1,x2,y){ let s=f2_ch_R(x1,y,x2-x1,8,"v-body"); for(let x=x1+3;x<x2-4;x+=8) s+=f2_ch_R(x,y+8,4,4,"v-body"); return s; }
/* N2 : grandeurs du flux d'énergie entre deux objets (zone étudiée surlignée) */
function f2_ch_flux(k){
  let s="", zz=""; const z=(x,y,rx,ry,dessous)=>{ zz=f2_ch_E(x,y,rx,ry,"v-cone")+T(x,dessous?y+ry+26:y-ry-8,"?","v-q","middle"); return ""; };
  if(k===0){ s+=z(200,80,46,20)+f2_ch_pic("bat",70,80,1.3)+f2_ch_pic("carte",330,80,1.2)+L(106,74,292,74)+L(106,86,292,86)+T(70,124,"batterie","v-cap","middle")+T(330,124,"variateur","v-cap","middle"); }
  else if(k===1){ s+=z(218,94,40,18)+f2_ch_pic("reducteur",86,90,1.4)+L(118,94,296,94,"v-barO")+L(118,94,296,94,"v-barI")+f2_ch_pic("roue",318,98,1.4)+T(86,136,"réducteur","v-cap","middle")+T(318,152,"roue","v-cap","middle"); }
  else if(k===2){ s+=f2_ch_R(30,64,214,52,"v-body",4)+f2_ch_R(50,84,184,12,"v-box"); for(let x=54;x<230;x+=6) s+=L(x,96,x+5,84,"v-thin");
    s+=z(180,90,30,28)+f2_ch_R(150,72,26,36,"v-box",2)+f2_ch_R(176,82,190,16,"v-box")+f2_ch_C(370,90,6,"v-box")+T(110,134,"vis","v-cap","middle")+T(163,134,"écrou","v-cap","middle")+T(300,124,"tige","v-cap","middle"); }
  else if(k===3){ s+=f2_ch_pic("pompe",80,124,1.6)+f2_ch_R(83,46,11,42,"v-box")+f2_ch_R(83,40,292,11,"v-box")+z(170,46,34,17,1)+L(250,66,320,66,"v-n","a")+T(285,84,"eau","v-cap","middle")+T(80,172,"pompe","v-cap","middle")+T(380,30,"canalisation","v-cap","end"); }
  else if(k===4){ s+=z(196,90,38,18)+f2_ch_pic("moteur",80,90,1.4)+L(120,90,262,90,"v-vec")+f2_ch_R(262,58,86,64,"v-body",4)+f2_ch_gear(290,80,9,10,"v-box")+f2_ch_gear(320,100,12,12,"v-box")+L(348,104,384,104,"v-vec")+T(80,136,"moteur","v-cap","middle")+T(305,140,"réducteur","v-cap","middle")+T(196,128,"arbre d'entrée","v-cap","middle"); }
  else { s+=z(120,106,40,16,1)+f2_ch_vantail(40,360,34,104)+f2_ch_crem(40,360,104)+f2_ch_gear(250,132,12,10,"v-box")+T(200,24,"vantail","v-cap","middle")+T(330,134,"crémaillère","v-cap","middle")+T(250,164,"pignon","v-cap","middle"); }
  return svg(k===5?170:k===3?180:156,s+zz,"Liaison entre deux constituants : flux d'énergie étudié");
}
/* bloc au style du professeur : bandeau de fonction, constituant, rendement */
function f2_ch_bloc(x,y,w,fn,nom,eta){
  return f2_ch_R(x,y,w,16,"v-box",2)+T(x+5,y+12,fn,"v-ster")+f2_ch_R(x,y+16,w,44,"v-body",2)+T(x+w/2,y+36,esc(nom),nom.length>10?"v-sm":"v-smb","middle")+(eta!=null?T(x+w/2,y+53,`η = ${nf(eta,2)}`,"v-lab s","middle"):"");
}
/* N2 : rendement global d'une chaîne de trois blocs (o.b noms, o.fn fonctions, o.e rendements, o.pin / o.pout / o.bas textes) */
function f2_ch_rend(o){
  const X=[52,160,268], W=88, y=34; let s="";
  X.forEach((x,i)=>{ s+=f2_ch_bloc(x,y,W,o.fn[i],o.b[i],o.e[i]); if(i<2) s+=L(x+W,y+38,X[i+1]-2,y+38,i===0?"v-el":"v-me",i===0?"a":"c"); });
  s+=L(6,y+38,50,y+38,"v-el","a")+L(356,y+38,396,y+38,"v-me","c");
  s+=T(6,22,o.pin,o.pin.includes("?")?"v-lab c s":"v-lab s")+T(396,22,o.pout,o.pout.includes("?")?"v-lab c s":"v-lab s","end");
  s+=T(200,y+92,o.bas,o.bas.includes("?")?"v-lab c":"v-lab s","middle")+T(200,y+114,o.cap,"v-cap","middle");
  return svg(156,s,`Chaîne de puissance ${o.cap}`);
}
/* N2 / N3 : chaîne chiffrée : source à gauche, trois blocs, effecteur à droite */
function f2_ch_chiffre(o){
  const X=[70,166,262], W=82, y=40; let s=f2_ch_pic("bat",30,y+38,0.72)+f2_ch_txt(4,y+80,o.src,"start");
  X.forEach((x,i)=>{ s+=f2_ch_bloc(x,y,W,o.fn[i],o.b[i],o.e[i]); if(i<2) s+=L(x+W,y+38,X[i+1]-2,y+38,i===0?"v-el":"v-me",i===0?"a":"c"); });
  s+=L(52,y+38,68,y+38,"v-el","a")+L(344,y+38,356,y+38,"v-me","c")+f2_ch_pic("roue",376,y+38,0.62);
  s+=f2_ch_txt(396,y-24,o.out,"end")+T(200,y+122,o.cap,"v-cap","middle");
  return svg(170,s,`Chaîne de puissance ${o.cap}`);
}
/* robot sumo de la classe vu de côté, roue avant en (x, y) */
function f2_ch_sumo(x,y){ return f2_ch_R(x-92,y-34,96,30,"v-body",5)+f2_ch_D(`M${x+4} ${y-30} L${x+18} ${y+8} L${x+4} ${y+8} Z`,"v-block")+f2_ch_C(x-70,y-2,10,"v-wheel")+f2_ch_C(x-22,y-2,10,"v-wheel")+f2_ch_C(x-70,y-2,3,"v-box")+f2_ch_C(x-22,y-2,3,"v-box"); }
/* N2 : choisir le capteur : situation réelle, emplacement du capteur « ? » */
function f2_ch_capt(k){
  let s=""; const q=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="v-boxq"/>`+T(x+w/2,y+h/2+6,"?","v-lab c","middle");
  if(k===0){ s+=f2_ch_pic("moteur",200,90,1.8)+q(108,72,42,36)+L(150,90,154,90)+f2_ch_rot(236,90,22)+T(250,60,"θ","v-lab a")+T(200,148,"position angulaire θ de l'arbre du moteur","v-cap","middle"); }
  else if(k===1){ s+=ground(20,380,150)+f2_ch_R(24,56,22,94,"v-body",2)+f2_ch_vantail(150,370,70,138)+L(140,58,92,58,"v-n","a")+T(118,48,"ouverture","v-cap","middle")+q(52,124,34,26)+L(86,104,86,150,"v-dash")+T(70,174,"position ouverte : capteur ?","v-cap","start"); }
  else if(k===2){ s+=ground(20,380,150)+f2_ch_sumo(150,142)+q(124,82,28,24)+f2_ch_R(330,44,22,106,"v-block",2)+cote(168,330,72,"distance d")+L(168,76,168,140,"v-dash")+T(341,36,"obstacle","v-cap","middle"); }
  else if(k===3){ s+=f2_ch_pic("bat",200,96,2.4)+q(176,40,48,30)+T(200,160,"température de la batterie","v-cap","middle"); }
  else if(k===4){ s+=f2_ch_pic("bat",54,90,1)+f2_ch_pic("moteur",338,90,1.1,{lab:"M"})+L(84,84,306,84)+L(84,96,306,96)+q(176,62,48,44)+L(110,74,160,74,"v-el","a")+T(124,66,"I","v-lab a")+T(200,140,"courant absorbé I","v-cap","middle"); }
  else { s+=L(60,120,340,120,"v-dash")+`<g transform="rotate(-14 200 112)">`+bar(110,112,290,112)+f2_ch_R(170,98,60,26,"v-body",8)+f2_ch_E(110,92,40,5,"v-body",0)+f2_ch_E(290,92,40,5,"v-body",0)+L(110,104,110,96)+L(290,104,290,96)+q(184,74,32,24)+`</g>`;
    s+=f2_ch_D("M320 120 A120 120 0 0 0 316.4 91","v-cote")+T(330,108,"α","v-lab")+T(200,160,"inclinaison α du drone","v-cap","middle"); }
  return svg(180,s,"Grandeur à mesurer : où placer le capteur à choisir ?");
}
/* N2 : quel module interne du microcontrôleur ? */
function f2_ch_mcu(i){
  let s=f2_ch_R(100,30,162,112,"v-block",5)+T(181,48,"microcontrôleur","v-smb","middle");
  const q=(x)=>`<rect x="${x}" y="70" width="58" height="44" rx="4" class="v-boxq"/>`+T(x+29,99,"?","v-lab c","middle");
  const prog=(x,t)=>rbox(x,70,70,44,t||["programme"],"v-box","v-sm"), pin=(x)=>f2_ch_R(x-3,89,6,6,"v-box");
  if(i===0){ s+=f2_ch_pic("potar",44,88,1.1)+T(44,134,"0 à 5 V","v-lab s","middle")+L(58,92,97,92)+pin(100)+q(112)+L(170,92,182,92,"v-inf","d")+prog(184); }
  else if(i===1){ s+=prog(110)+L(180,92,192,92,"v-inf","d")+q(194)+L(252,92,259,92)+pin(262)+L(265,92,286,92)+f2_ch_pic("carte",306,92,0.62)+T(306,128,"hacheur","v-cap","middle")+L(326,92,342,92)+f2_ch_pic("moteur",362,92,0.62)+T(362,128,"moteur","v-cap","middle"); }
  else if(i===2){ s+=prog(110,["nombre","10110010"])+L(180,92,192,92,"v-inf","d")+q(194)+L(252,92,259,92)+pin(262)+L(265,92,300,92)+T(306,80,"tension","v-cap")+T(306,93,"analogique","v-cap")+T(306,106,"en sortie","v-cap"); }
  else { s+=prog(110)+L(180,92,192,92,"v-inf","d")+q(194)+f2_ch_R(258,84,10,16,"v-box")+f2_ch_D("M268 92 C296 92 290 118 318 114","v-ink","stroke-width:3")+T(312,142,"câble USB","v-cap","middle")+f2_ch_pic("pc",354,106,0.8)+T(354,80,"ordinateur","v-cap","middle"); }
  return svg(156,s,"Microcontrôleur : module interne à identifier");
}
/* N2 : transformation de mouvement : vis-écrou (vérin électrique) ou pignon-crémaillère (portail) */
function f2_ch_mouv(o){
  let s="";
  if(o.vis){ s+=f2_ch_pic("moteur",48,92,1.1)+f2_ch_rot(84,92,15)+T(8,56,`N = ${nf(o.N,0)} tr/min`,"v-lab s");
    s+=f2_ch_R(94,86,240,12,"v-box"); for(let x=98;x<330;x+=12) s+=L(x,98,x+8,86,"v-thin");
    s+=f2_ch_R(214,72,24,40,"v-body",2)+f2_ch_R(238,84,140,16,"v-box")+f2_ch_C(380,92,6,"v-box")+L(300,64,370,64,"v-t","c")+T(335,54,"v = ?","v-lab c","middle");
    s+=cote(110,134,124,"")+L(110,100,110,128,"v-dash")+L(134,100,134,128,"v-dash")+T(122,146,`p = ${o.p} mm`,"v-lab s","middle")+T(226,136,"écrou","v-cap","middle")+T(306,120,"tige","v-cap","middle"); }
  else { s+=f2_ch_vantail(30,370,18,74)+f2_ch_crem(30,370,74)+f2_ch_gear(150,112,26,18,"v-body")+f2_ch_C(150,112,4,"m-k")+L(150,112,150+26*Math.cos(rad(30)),112+26*Math.sin(rad(30)),"v-cote","d");
    s+=T(186,140,`R = ${o.R} mm`,"v-lab s")+`<path d="M108 128 A46 46 0 0 0 112 88" class="v-n" marker-end="url(#m-a)"/>`+T(6,148,`N = ${o.N} tr/min`,"v-lab s")+L(280,96,350,96,"v-t","c")+T(315,118,"v = ?","v-lab c","middle")+T(380,14,"vantail","v-cap","end"); }
  return svg(o.vis?156:160,s,o.vis?"Vérin électrique : moteur, vis et écrou":"Portail : pignon et crémaillère");
}
/* N2 : courant débité par la batterie (puissance et tension connues) */
function f2_ch_courant(P,U){
  let s=f2_ch_pic("bat",66,92,1.5)+L(104,74,290,74)+L(104,110,290,110)+rbox(290,62,96,60,["Modulateur"]);
  s+=L(200,106,200,78,"v-el","a")+T(208,97,`U = ${U} V`,"v-lab a s")+L(124,66,170,66,"v-t","c")+T(130,56,"I = ?","v-lab c s");
  s+=T(250,56,`P = ${P} W`,"v-lab s","middle")+T(66,140,"batterie","v-cap","middle");
  return svg(156,s,"Batterie qui alimente le modulateur");
}
/* vélo à assistance vu de côté, centré en (x, y) (axe des roues) */
function f2_ch_velo(x,y,k){ k=k||1;
  return f2_ch_G(x,y,k,f2_ch_C(-30,0,17,"v-wheel")+f2_ch_C(30,0,17,"v-wheel")+f2_ch_C(-30,0,6,"v-body")+f2_ch_C(30,0,2.5,"v-box")
    +L(-30,0,-4,0)+L(-4,0,-12,-24)+L(-12,-24,20,-24)+L(20,-24,30,0)+L(-4,0,20,-24)+L(-30,0,-12,-24)+L(-18,-28,-6,-28)+L(20,-24,22,-33)+L(16,-33,27,-33)+f2_ch_R(0,-16,10,6,"v-block",1)); }
/* N3 : autonomie : batterie, puissance fournie, durée inconnue */
function f2_ch_autonomie(Q,P){
  let s=f2_ch_pic("bat",70,84,1.6)+T(70,138,`36 V · ${Q} Ah`,"v-lab s","middle")+L(116,84,236,84,"v-el","a")+T(176,72,`P = ${P} W`,"v-lab s","middle");
  s+=f2_ch_velo(300,96,1.1)+f2_ch_C(354,40,14,"v-box")+L(354,40,354,30)+L(354,40,362,44)+T(332,30,"t = ?","v-lab c","end");
  return svg(156,s,"Batterie du vélo : durée de décharge à puissance constante");
}
/* N3 : exigence de distance : parcours à comparer */
function f2_ch_route(t,v,D){
  let s=ground(20,380,128)+f2_ch_velo(56,111,1)+L(360,128,360,70)+f2_ch_D("M360 70 L388 78 L360 86 Z","v-block");
  s+=cote(40,360,150,"")+T(200,170,`exigence : au moins ${D} km`,"v-lab s","middle")+T(200,40,`autonomie : ${nf(t,2)} h à ${v} km/h`,"v-lab s","middle")+T(200,60,"distance parcourue : ?","v-lab c s","middle");
  return svg(180,s,"Vélo : distance parcourue avec une charge et exigence de distance");
}
/* voiture et trottinette vues de côté, centrées en (x, y) (axe des roues) */
function f2_ch_voiture(x,y,k){ return f2_ch_G(x,y,k||1,f2_ch_D("M-46 4 L-46 -14 Q-42 -24 -24 -26 L-10 -40 L22 -40 L36 -26 Q50 -24 50 -12 L50 4 Z","v-body")+f2_ch_D("M-6 -36 L18 -36 L28 -26 L-14 -26 Z","v-block")+f2_ch_C(-28,4,11,"v-wheel")+f2_ch_C(32,4,11,"v-wheel")+f2_ch_C(-28,4,3,"v-box")+f2_ch_C(32,4,3,"v-box")); }
function f2_ch_trott(x,y,k){ return f2_ch_G(x,y,k||1,bar(30,-6,24,-56)+bar(16,-56,32,-56)+f2_ch_R(-30,-10,60,6,"v-body",3)+f2_ch_C(-32,0,10,"v-wheel")+f2_ch_C(-32,0,5,"v-body")+f2_ch_C(32,0,10,"v-wheel")+f2_ch_C(32,0,2.5,"v-box")); }
/* N3 : freinage récupératif : véhicule en descente et sa chaîne de puissance */
function f2_ch_revers(veh,q2){
  const tr=/trottinette/.test(veh), b=tr?["Batterie","Contrôleur","Moteur","Roue"]:["Batterie",/véhicule/.test(veh)?"Variateur":"Contrôleur","Moteur","Réducteur","Roue"];
  const th=deg(Math.atan(56/340)); let s=L(30,40,370,96);
  for(let x=44;x<=370;x+=16){ const y=40+(x-30)*56/340; s+=L(x,y,x-9,y+10,"v-hatch"); }
  const cx=190, cy=40+(cx-30)*56/340;
  s+=`<g transform="rotate(${th.toFixed(2)} ${cx} ${f2_ch_n(cy)})">`+(tr?f2_ch_trott(cx,cy-10,1):/véhicule/.test(veh)?f2_ch_voiture(cx,cy-15,1):f2_ch_velo(cx,cy-17,1))+L(cx+56,cy-44,cx+104,cy-44,"v-n","a")+T(cx+80,cy-52,"v","v-lab a","middle")+`</g>`;
  s+=T(384,120,"descente : le moteur freine","v-cap","end");
  const n=b.length, W=64, X=i=>(400-(n*W+(n-1)*18))/2+i*(W+18), y=150;
  b.forEach((t,i)=>{ const x=X(i); s+=`<rect x="${f2_ch_n(x)}" y="${y}" width="${W}" height="34" rx="4" class="${q2&&i===1?"v-boxq":"v-box"}"/>`+T(x+W/2,y+21,t,"v-sm","middle");
    if(i<n-1) s+= q2 ? L(X(i+1),y+17,x+W,y+17,i===0?"v-el":"v-me",i===0?"a":"c") : L(x+W,y+17,X(i+1),y+17,"v-ink"); });
  s+= q2 ? T(X(1)+W/2,y-8,"condition ?","v-lab c s","middle")+T(200,y+56,"énergie : de la roue vers la batterie","v-cap","middle") : T(200,y-10,"sens de l'énergie : ?","v-lab c s","middle")+T(200,y+56,"chaîne de puissance du véhicule","v-cap","middle");
  return svg(216,s,"Véhicule électrique en descente et sa chaîne de puissance");
}
/* N3 : portail coulissant : moteur (codeur éventuel), réducteur, pignon, crémaillère, vantail */
function f2_ch_portail(o){
  let s=f2_ch_vantail(150,392,18,70)+f2_ch_crem(150,392,70)+f2_ch_R(196,128,72,46,"v-body",4)+T(232,148,"réducteur","v-sm","middle")+T(232,164,`1/${o.k}`,"v-lab s","middle");
  s+=L(232,106,232,128,"v-vec")+f2_ch_gear(232,106,19,16,"v-box")+f2_ch_C(232,106,3,"m-k")+L(232,106,232+19*Math.cos(rad(200)),106-19*Math.sin(rad(200)),"v-cote","d")+T(196,94,`R = ${o.R} mm`,"v-lab s","end");
  s+=f2_ch_pic("moteur",136,151,1.1,{lab:"M"})+L(167,151,196,151,"v-vec")+T(136,190,o.N?`N = ${nf(o.N,0)} tr/min`:"moteur","v-lab s","middle");
  if(o.n) s+=f2_ch_pic("codeur",62,151,0.85)+L(93,151,107,151)+T(58,116,"codeur","v-cap","middle")+T(58,190,`${o.n} imp./tr`,"v-lab s","middle");
  s+=L(300,98,372,98,o.vq?"v-t":"v-n",o.vq?"c":"a")+f2_ch_txt(392,120,o.out,"end");
  return svg(206,s,"Portail coulissant : moteur, réducteur, pignon et crémaillère");
}
/* drone vu de face (corps centré en x, y) ; lab = étiquette des moteurs */
function f2_ch_drone(x,y,lab){ let s=bar(x-104,y,x+104,y)+L(x-24,y+18,x-34,y+44)+L(x+24,y+18,x+34,y+44)+L(x-50,y+44,x-18,y+44)+L(x+18,y+44,x+50,y+44);
  [x-104,x+104].forEach(m=>s+=L(m,y-14,m,y-28)+f2_ch_R(m-14,y-20,28,18,"v-body",3)+(lab?T(m,y-7,lab,"v-smb","middle"):"")+f2_ch_E(m,y-30,48,5,"v-body",0)+f2_ch_C(m,y-30,3.5,"v-box"));
  return s+f2_ch_R(x-34,y-12,68,30,"v-body",8); }
/* N3 : choix du type de moteur : l'application, moteur « M ? » */
function f2_ch_appli(i){
  let s=""; const M=(x,y,k)=>f2_ch_pic("moteur",x,y,k||1,{lab:"M ?"});
  if(i===0){ s+=L(60,30,60,190)+L(340,30,340,190)+L(52,30,348,30)+ground(40,360,190);
    s+=f2_ch_R(120,150,160,10,"v-body",2)+f2_ch_R(176,132,48,18,"v-block",2)+L(80,168,320,168)+L(80,178,320,178)+f2_ch_C(80,173,5,"v-wheel")+f2_ch_C(320,173,5,"v-wheel")+L(200,160,200,168);
    s+=f2_ch_D("M190 60 L210 60 L204 76 L196 76 Z","v-box")+f2_ch_R(176,44,48,16,"v-body",2)+M(370,173,0.7)+L(326,173,346,173)+T(216,70,"buse","v-cap");
    s+=T(286,148,"plateau","v-cap")+`<line x1="150" y1="124" x2="250" y2="124" class="v-n" marker-start="url(#m-a)" marker-end="url(#m-a)"/>`+T(200,212,"aucun capteur de position","v-cap","middle"); }
  else if(i===1){ s+=f2_ch_drone(200,92,"M ?")+T(200,196,"forte puissance massique, longue durée de vie","v-cap","middle"); }
  else if(i===2){ s+=f2_ch_pic("reseau",44,96,1)+T(44,138,"réseau","v-cap","middle")+T(44,152,"triphasé 400 V","v-cap","middle")+L(66,92,104,92)+L(66,100,104,100)+M(140,96,1.2)+f2_ch_pic("pompe",252,100,1.3)+L(173,96,214,100,"v-vec");
    s+=f2_ch_D("M262 70 L262 52 L330 52 L330 86","v-ink","stroke-width:3")+f2_ch_R(300,96,90,40,"v-block",2)+T(345,152,"piscine","v-cap","middle")+T(200,190,"vitesse quasi constante","v-cap","middle"); }
  else { s+=ground(30,370,170)+f2_ch_voiture(200,148,2)+f2_ch_pic("pile",150,106,0.8)+f2_ch_pic("pile",150,126,0.8)+M(246,116,0.8)+L(112,76,136,98,"v-thin")+T(108,72,"piles","v-cap","end")+T(200,200,"petit jouet : commande très simple","v-cap","middle"); }
  return svg(i===1?208:222,s,"Application à motoriser : type de moteur à choisir");
}
/* N3 : où la rotation devient-elle translation ? système réel, constituants légendés */
function f2_ch_rt(i,c){
  let s=""; const lg=(t,x,y,a,x1,y1,x2,y2)=>L(x1,y1,x2,y2,"v-thin")+`<circle cx="${f2_ch_n(x2)}" cy="${f2_ch_n(y2)}" r="2.2" class="v-pt"/>`+(Array.isArray(t)?t:[t]).map((l,k)=>T(x,y+k*13,esc(l),"v-smb",a)).join("");
  if(i===0){ s+=ground(12,392,222)+f2_ch_vantail(196,392,46,112)+f2_ch_crem(196,392,112)+L(300,30,370,30,"v-n","a")+T(335,22,"vantail","v-cap","middle");
    s+=f2_ch_R(20,126,206,90,"v-thin")+f2_ch_pic("carte",110,168,0.65)+L(132,168,147,168)+f2_ch_pic("moteur",166,168,0.75,{lab:"M"});
    s+=L(208,148,208,186,"v-vec")+f2_ch_pic("visfin",208,181,0.75)+f2_ch_gear(208,138,10,10,"v-box");
    s+=lg(c[0],12,40,"start",40,46,104,158)+lg(c[1],160,76,"middle",160,82,166,158)+lg(c[2],12,242,"start",60,230,200,194)+lg(c[3],392,150,"end",310,146,214,132); }
  else if(i===1){ s+=f2_ch_R(70,60,250,46,"v-body",4)+f2_ch_R(90,78,200,10,"v-box"); for(let x=94;x<288;x+=7) s+=L(x,88,x+6,78,"v-thin");
    s+=f2_ch_R(196,66,22,34,"v-box",2)+f2_ch_R(218,74,160,18,"v-box")+f2_ch_C(380,83,6,"v-box")+f2_ch_R(30,64,40,90,"v-block",3)+f2_ch_C(50,83,13,"v-wheel")+f2_ch_C(50,134,9,"v-wheel")+L(42,71,46,126)+L(58,71,56,126)+L(64,83,90,83,"v-vec");
    s+=f2_ch_pic("moteur",116,134,1,{lab:"M"})+L(72,134,90,134,"v-vec")+f2_ch_pic("carte",200,150,0.6)+L(330,46,378,46,"v-n","a")+T(354,36,"tige","v-cap","middle");
    s+=lg(c[0],392,196,"end",250,186,206,158)+lg(c[1],120,196,"middle",120,184,116,152)+lg(c[2],12,30,"start",34,36,46,66)+lg(c[3],196,30,"middle",200,36,206,66); }
  else if(i===2){ s+=f2_ch_R(40,124,320,8,"v-box",2)+f2_ch_R(36,118,8,20,"v-body")+f2_ch_R(356,118,8,20,"v-body");
    s+=f2_ch_pic("mpp",62,96,0.9)+f2_ch_C(62,96,12,"v-wheel")+f2_ch_C(62,96,3,"v-box")+f2_ch_C(338,96,12,"v-wheel")+f2_ch_C(338,96,3,"v-box")+L(62,84,338,84)+L(62,108,338,108);
    for(let x=80;x<330;x+=9) s+=L(x,84,x,88,"v-thin");
    s+=f2_ch_R(178,74,52,48,"v-body",3)+f2_ch_pic("carte",62,180,0.6)+L(62,142,62,166);
    s+=L(176,158,232,158,"v-n","a")+T(204,176,"chariot","v-cap","middle");
    s+=lg(c[0],12,226,"start",50,214,58,190)+lg(c[1],12,34,"start",40,40,48,82)+lg(c[2],226,34,"middle",250,40,280,84)+lg(c[3],392,168,"end",350,156,330,130); }
  else if(i===3){ s+=f2_ch_R(16,14,300,74,"v-thin")+T(22,30,"salle des machines","v-cap");
    s+=f2_ch_pic("variateur",50,56,0.55)+f2_ch_pic("mas",114,58,0.7)+L(133,58,150,58,"v-vec")+f2_ch_R(150,42,40,32,"v-body",3)+f2_ch_gear(162,52,4,6,"v-box")+f2_ch_gear(176,64,5,7,"v-box")+L(190,58,214,58,"v-vec");
    s+=L(214,58,214,152)+L(258,58,258,126)+f2_ch_C(236,58,22,"v-wheel")+f2_ch_C(236,58,15,"v-thin")+f2_ch_C(236,58,3,"v-box");
    s+=f2_ch_R(188,152,52,64,"v-body",3)+L(214,160,214,210,"v-thin")+f2_ch_R(250,126,16,40,"v-block",2)+L(168,212,168,166,"v-n","a")+T(160,196,"cabine","v-cap","end")+T(272,150,"contrepoids","v-cap");
    s+=lg(c[0],50,110,"middle",50,98,50,70)+lg(c[1],116,136,"middle",116,124,114,70)+lg(c[2],170,110,"middle",170,98,170,74)+lg(["Poulie d'adhérence","et câbles"],392,104,"end",330,96,258,62); }
  else { s+=f2_ch_R(70,40,190,48,"v-body",4)+f2_ch_R(80,50,170,28,"v-box",12)+f2_ch_R(86,54,58,20,"v-dash")+T(115,68,"M","v-sm","middle")+f2_ch_R(146,54,30,20,"v-dash")+f2_ch_gear(161,64,4,6,"v-thin");
    s+=f2_ch_R(80,88,170,138,"v-thin")+f2_ch_R(84,88,162,78,"v-box"); for(let y=96;y<166;y+=8) s+=L(84,y,246,y,"v-thin");
    s+=f2_ch_R(16,128,40,30,"v-box",3)+L(36,128,36,64)+L(36,64,70,64)+L(165,176,165,214,"v-n","a")+T(174,206,"descente","v-cap");
    s+=lg(c[0],36,178,"middle",36,166,36,158)+lg(c[1],115,24,"middle",115,28,115,56)+lg(c[2],196,24,"middle",190,28,166,56)+lg(["Tube","d'enroulement","et tablier"],392,94,"end",320,90,244,70); }
  return svg(i===1?204:i===2?236:i===3?224:248,s,"Système réel : constituants de la chaîne de puissance");
}
/* N3 : hacheur commandé en MLI : batterie, hacheur, moteur, microcontrôleur */
function f2_ch_hacheur(o){
  let s=f2_ch_pic("mcu",200,26,0.7)+T(226,30,"microcontrôleur","v-cap")+L(200,40,200,74,"v-inf","d")+T(206,62,"MLI","v-cap");
  s+=f2_ch_pic("bat",54,106,1.1)+L(86,100,154,100)+L(86,112,154,112)+rbox(154,76,92,60,["Hacheur"])+L(246,100,300,100)+L(246,112,300,112)+f2_ch_pic("moteur",336,106,1.1,{lab:"M"});
  s+=f2_ch_txt(62,152,o.bat,"middle")+f2_ch_txt(200,152,o.alpha,"middle")+f2_ch_txt(336,152,o.mot,"middle");
  return svg(o.h||176,s,"Batterie, hacheur commandé en MLI et moteur");
}
/* N3 : relais entre le microcontrôleur et un moteur de forte puissance (schéma) */
function f2_ch_relais(Uo,Io,Um,Im){
  let s=f2_ch_pic("mcu",50,70,1)+T(6,150,"sortie du microcontrôleur :","v-cap")+T(6,168,`${Uo}, ${Io} au plus`,"v-lab s");
  s+=`<rect x="122" y="36" width="130" height="92" rx="6" class="v-dash"/>`+T(187,30,"relais","v-cap","middle");
  s+=L(80,70,108,70)+L(108,70,108,46)+L(108,46,150,46)+L(150,46,150,54)+f2_ch_R(140,54,20,30,"v-box")+L(140,84,160,54,"v-thin")+L(150,84,150,104)+f2_ch_masse(150,104);
  s+=L(226,20,226,58)+L(226,94,226,190)+L(226,94,240,62)+f2_ch_C(226,58,2.5,"v-pt")+f2_ch_C(226,94,2.5,"v-pt")+L(160,70,232,78,"v-dash");
  s+=L(226,20,380,20)+L(380,20,380,54)+f2_ch_C(380,70,16,"v-box")+T(380,75,"M","v-smb","middle")+L(380,86,380,190);
  s+=L(226,190,286,190)+L(314,190,380,190)+(/230/.test(Um)?f2_ch_C(300,190,14,"v-box")+f2_ch_D("M292 190 Q296 182 300 190 T308 190","v-thin"):L(294,178,294,202)+L(306,184,306,196,"v-vec")+L(286,190,294,190)+L(306,190,314,190));
  s+=T(300,218,Um,"v-lab s","middle")+L(272,32,330,32,"v-el","a")+T(301,48,`I = ${Im}`,"v-lab a s","middle")+T(372,112,"moteur","v-cap","end");
  return svg(226,s,"Microcontrôleur, relais et moteur");
}
/* =====================================================================
   2. CHAÎNES DE PUISSANCE ET D'INFORMATION — ana-structure
   ===================================================================== */
const FPW=["Alimenter","Moduler","Convertir","Transmettre","Agir"], FIN=["Acquérir","Traiter","Communiquer"], FALL=[...FPW,...FIN];
const CMP=[["Batterie Li-ion","Alimenter"],["Panneau photovoltaïque","Alimenter"],["Réseau électrique 230 V","Alimenter"],["Pile saline","Alimenter"],
  ["Hacheur","Moduler"],["Pont en H","Moduler"],["Onduleur","Moduler"],["Relais","Moduler"],["Variateur de vitesse","Moduler"],
  ["Moteur à courant continu","Convertir"],["Moteur brushless","Convertir"],["Moteur pas-à-pas","Convertir"],["Moteur asynchrone","Convertir"],["Vérin pneumatique","Convertir"],
  ["Réducteur à engrenages","Transmettre"],["Système poulies-courroie","Transmettre"],["Système vis-écrou","Transmettre"],["Pignon-crémaillère","Transmettre"],
  ["Hélice","Agir"],["Roue motrice","Agir"],["Pince de préhension","Agir"],["Lame de coupe","Agir"],
  ["Codeur incrémental","Acquérir"],["Capteur à ultrasons","Acquérir"],["Capteur fin de course","Acquérir"],["Thermistance CTN","Acquérir"],["Potentiomètre angulaire","Acquérir"],["Accéléromètre","Acquérir"],
  ["Microcontrôleur","Traiter"],["Automate programmable","Traiter"],
  ["Module Wi-Fi","Communiquer"],["Module Bluetooth","Communiquer"],["Module LoRa","Communiquer"],["Écran LCD","Communiquer"],["Buzzer","Communiquer"]];
const SYS=[
  {n:"vélo à assistance électrique",de:"du vélo à assistance électrique",pw:["Batterie 36 V","Contrôleur (onduleur)","Moteur brushless","Réducteur","Roue motrice"],inf:["Capteur de pédalage","Microcontrôleur","Écran au guidon"],ask:[1,2,3]},
  {n:"ascenseur",de:"de l'ascenseur",pw:["Réseau 400 V","Variateur","Moteur asynchrone","Réducteur","Poulie d'adhérence"],inf:["Codeur","Automate","Afficheur d'étage"],ask:[1,2,3]},
  {n:"pompe solaire",de:"de la pompe solaire",pw:["Panneaux photovoltaïques","Onduleur","Moteur asynchrone","Accouplement","Pompe centrifuge"],inf:["Capteur de niveau","Carte de régulation","Module LoRa"],ask:[0,1,2,3]},
  {n:"volet roulant",de:"du volet roulant",pw:["Secteur 230 V","Relais","Moteur","Réducteur","Tube d'enroulement"],inf:["Codeur","Microcontrôleur","Voyant LED"],ask:[1,2,3]},
  {n:"robot tondeuse",de:"du robot tondeuse",pw:["Batterie Li-ion","Pont en H","Moteur CC","Réducteur","Roue motrice"],inf:["Capteur périmétrique","Microcontrôleur","Module Wi-Fi"],ask:[1,2,3]},
  {n:"axe d'imprimante 3D",de:"de l'axe d'imprimante 3D",pw:["Alimentation 24 V","Driver pas-à-pas","Moteur pas-à-pas","Poulies-courroie","Chariot porte-buse"],inf:["Capteur fin de course","Microcontrôleur","Écran LCD"],ask:[1,2,3]},
  {n:"tapis roulant",de:"du tapis roulant",pw:["Réseau 230 V","Variateur","Moteur asynchrone","Réducteur","Tambour"],inf:["Capteur de présence","Automate","Voyant"],ask:[1,2,3]},
  {n:"drone",de:"du drone",pw:["Batterie LiPo","Variateur (ESC)","Moteur brushless","Entraînement direct","Hélice"],inf:["Centrale inertielle","Contrôleur de vol","Module radio"],ask:[0,1,2]}
];
const IBD=[
  {t:"Portail",bot:["bat : Batterie 24 V","ph : Pont en H","mot : Moteur CC","red : Réducteur"],top:["rec : Récepteur radio","µc : Carte de commande","cod : Codeur"]},
  {t:"Drone",bot:["bat : Batterie LiPo","esc : Variateur ESC","mot : Moteur brushless","hel : Hélice"],top:["rec : Récepteur radio","fc : Contrôleur de vol","imu : Centrale inertielle"]},
  {t:"PompeSolaire",bot:["pv : Panneaux PV","ond : Onduleur","mas : Moteur asynchrone","pmp : Pompe"],top:[null,"reg : Carte de régulation","niv : Capteur de niveau"]},
  {t:"VoletRoulant",bot:["sec : Secteur 230 V","rel : Relais","mot : Moteur","red : Réducteur"],top:["rec : Récepteur radio","µc : Microcontrôleur","cod : Codeur"]},
  {t:"Ascenseur",bot:["res : Réseau 400 V","var : Variateur","mot : Moteur asynchrone","tr : Treuil"],top:["bab : Boîte à boutons","api : Automate","cod : Codeur"]},
  {t:"Ventilateur",bot:["alim : Alimentation 12 V","hach : Hacheur","mot : Moteur CC"],top:[null,"µc : Microcontrôleur","tmp : Capteur de température"]}
];
const chainTxt=f=>FPW.includes(f)?"de puissance (Alimenter → Moduler → Convertir → Transmettre → Agir)":"d'information (Acquérir → Traiter → Communiquer)";
const SA1=[
  /* fonction d'un constituant */
  ()=>{ const [c,f]=rnd(CMP);
    return {fig:f2_ch_fct(c),q:`Quelle fonction assure le constituant « ${esc(c)} » ?`,type:"ch",...mc(f,pick(FALL.filter(x=>x!==f),3)),expl:`${esc(c)} : ${B(f)}, dans la chaîne ${chainTxt(f)}.`}; },
  /* chaîne d'appartenance */
  ()=>{ const [c,f]=rnd(CMP), inf=FIN.includes(f);
    return {fig:f2_ch_quelle(c),q:`À quelle chaîne appartient le constituant « ${esc(c)} » ?`,type:"ch",ch:["Chaîne de puissance","Chaîne d'information"],ok:inf?1:0,
      expl:inf?`« ${esc(c)} » manipule de l'information (fonction ${f.toLowerCase()}) : ${B("chaîne d'information")}.`:`« ${esc(c)} » fait passer l'énergie vers l'effecteur (fonction ${f.toLowerCase()}) : ${B("chaîne de puissance")}.`}; },
  /* constituant pour une fonction donnée */
  ()=>{ const f=rnd(FALL), ok=rnd(CMP.filter(x=>x[1]===f))[0], others=pick(FALL.filter(x=>x!==f),3).map(h=>rnd(CMP.filter(x=>x[1]===h))[0]), m=mc(ok,others);
    return {fig:f2_ch_quatre(f,m.ch),q:`Parmi ces constituants, lequel assure la fonction « ${f} » ?`,type:"ch",ch:m.ch.map(esc),ok:m.ok,expl:`${B(esc(ok))} assure « ${f} » dans la chaîne ${chainTxt(f)}. Les autres : ${others.map(o=>`${esc(o)} (${CMP.find(x=>x[0]===o)[1].toLowerCase()})`).join(", ")}.`}; },
  /* ordre des fonctions */
  ()=>{ const pw=Math.random()<0.65, chn=pw?FPW:FIN, i=ri(0,chn.length-2), after=Math.random()<0.5, ref=after?chn[i]:chn[i+1], ans=after?chn[i+1]:chn[i], S=rnd(SYS);
    return {fig:f2_ch_ordre(S,pw,chn.indexOf(ref),chn.indexOf(ans)),q:`Dans la chaîne ${pw?"de puissance":"d'information"} ${S.de}, quelle fonction vient juste ${after?"après":"avant"} « ${ref} » ?`,type:"ch",...mc(ans,pick(FALL.filter(x=>x!==ans&&x!==ref),3)),
      expl:`Ordre : ${chn.join(" → ")}. ${after?"Après":"Avant"} « ${ref} » vient ${B(ans)}.`}; },
  /* énergie en sortie d'un constituant */
  ()=>{ const O=[["Batterie","Énergie électrique continue"],["Panneau photovoltaïque","Énergie électrique continue"],["Onduleur","Énergie électrique alternative"],["Moteur à courant continu","Énergie mécanique de rotation"],["Moteur asynchrone","Énergie mécanique de rotation"],["Réducteur à engrenages","Énergie mécanique de rotation"],["Vérin pneumatique","Énergie mécanique de translation"],["Système vis-écrou (côté écrou)","Énergie mécanique de translation"],["Pignon-crémaillère (côté crémaillère)","Énergie mécanique de translation"]];
    const OC=["Énergie électrique continue","Énergie électrique alternative","Énergie mécanique de rotation","Énergie mécanique de translation","Information"], [c,ok]=rnd(O);
    return {fig:f2_ch_sortie(c),q:`Quelle forme d'énergie sort du constituant « ${esc(c)} » ?`,type:"ch",...mc(ok,pick(OC.filter(x=>x!==ok),3)),expl:`« ${esc(c)} » délivre de l'${B(lc1(ok))}.`}; },
  /* nature du signal d'un capteur */
  ()=>{ const S=[["un potentiomètre de position alimenté en 5 V","Analogique","sa tension varie continûment avec l'angle"],["un capteur fin de course à contact","Logique (tout ou rien)","il n'a que deux états : actionné ou non"],["un capteur de température LM35 (10 mV/°C)","Analogique","sa tension est proportionnelle à la température"],["un accéléromètre relié au microcontrôleur par un bus I2C","Numérique (valeur codée transmise sur un bus)","il envoie des nombres binaires sur le bus"],["un détecteur de présence infrarouge à sortie 0 V / 5 V","Logique (tout ou rien)","présence ou absence : deux états"],["un capteur de pression à sortie SPI","Numérique (valeur codée transmise sur un bus)","la mesure est transmise sous forme de nombres binaires"],["une photorésistance montée dans un pont diviseur","Analogique","la tension du pont varie continûment avec l'éclairement"]];
    const [c,ok,why]=rnd(S), ch=["Analogique","Logique (tout ou rien)","Numérique (valeur codée transmise sur un bus)"];
    return {fig:f2_ch_signal(c),q:`De quelle nature est le signal délivré par ${c} ?`,type:"ch",ch,ok:ch.indexOf(ok),expl:`${B(ok)} : ${why}.`}; },
  /* quel modulateur ? */
  ()=>{ const M=[["inverse le sens de rotation d'un moteur à courant continu et règle sa vitesse","Pont en H"],["produit des tensions alternatives triphasées à partir d'une source continue","Onduleur triphasé"],["règle la tension moyenne appliquée à un moteur CC par découpage, sans pouvoir inverser son sens de rotation","Hacheur série"],["ouvre ou ferme un circuit de puissance en tout ou rien grâce à un contact commandé par une bobine","Relais"]];
    const [d,ok]=rnd(M), BX={"Pont en H":{src:["bat","batterie"],load:["moteur","moteur à courant continu","M"],inW:"cont",sens:2},
      "Onduleur triphasé":{src:["bat","batterie"],load:["mas","moteur triphasé","3~"],inW:"cont",outW:"tri"},
      "Hacheur série":{src:["bat","batterie"],load:["moteur","moteur à courant continu","M"],inW:"cont",outW:"mli",sens:1},
      "Relais":{src:["reseau","réseau 230 V"],load:["moteur","moteur","M"],outW:"tor",ordre:"ordre 0 ou 1"}};
    return {fig:f2_ch_boite(BX[ok]),q:`Quel modulateur ${d} ?`,type:"ch",...mc(ok,M.map(x=>x[1]).filter(x=>x!==ok)),expl:`${B(ok)} : ${d}. Tous ces constituants assurent la fonction « Moduler ».`}; },
  /* quel constituant de transmission ? */
  ()=>{ const TR=[["transforme la rotation du moteur en translation de la tige d'un vérin électrique","Système vis-écrou",["Réducteur à engrenages","Poulies-courroie","Accouplement élastique"]],
      ["réduit la vitesse de rotation et augmente le couple entre deux arbres proches","Réducteur à engrenages",["Système vis-écrou","Pignon-crémaillère","Accouplement élastique"]],
      ["transmet une rotation entre deux arbres parallèles éloignés","Poulies-courroie",["Système vis-écrou","Pignon-crémaillère","Accouplement élastique"]],
      ["relie deux arbres alignés sans modifier la vitesse de rotation","Accouplement élastique",["Réducteur à engrenages","Système vis-écrou","Pignon-crémaillère"]],
      ["transforme la rotation d'un pignon en translation d'une barre dentée","Pignon-crémaillère",["Réducteur à engrenages","Poulies-courroie","Accouplement élastique"]]];
    const [d,ok,w]=rnd(TR);
    return {fig:f2_ch_transm(ok),q:`Quel constituant de transmission ${d} ?`,type:"ch",...mc(ok,w),expl:`${B(ok)} ${d}.`}; },
  /* quel constituant pour communiquer ? */
  ()=>{ const CO=[["envoie les mesures à un smartphone situé à quelques mètres","Module Bluetooth",["Écran LCD","Codeur incrémental","Pont en H"]],
      ["affiche l'état de charge de la batterie à l'utilisateur","Écran LCD",["Module LoRa","Thermistance CTN","Hacheur"]],
      ["transmet quelques mesures par jour à plusieurs kilomètres en consommant très peu","Module LoRa",["Écran LCD","Voyant LED","Capteur à ultrasons"]],
      ["signale une alarme sonore à l'utilisateur","Buzzer",["Module Wi-Fi","Microcontrôleur","Capteur fin de course"]]];
    const [d,ok,w]=rnd(CO);
    return {fig:f2_ch_comm(ok),q:`Quel constituant ${d} ?`,type:"ch",...mc(ok,w),expl:`${B(ok)} : il assure la fonction « Communiquer » (vers l'utilisateur ou vers un autre système).`}; },
  /* nature du flux entre deux fonctions */
  ()=>{ const S=rnd(SYS), P=[["Alimenter","Moduler",0],["Moduler","Convertir",0],["Convertir","Transmettre",1],["Transmettre","Agir",1],["Traiter","Moduler",2],["Acquérir","Traiter",2]], [a,b,k]=rnd(P), ch=["Énergie électrique","Énergie mécanique","Information"];
    const why=["l'énergie reste électrique tant qu'elle n'a pas été convertie par le moteur","après le moteur, l'énergie est mécanique (couple et vitesse)","entre fonctions de la chaîne d'information, ou vers le modulateur, circulent des informations (mesures, ordres)"][k];
    return {fig:fx_mod_chaine(S),q:`Chaîne ${S.de} : quelle est la nature du flux entre les fonctions ${a.toUpperCase()} et ${b.toUpperCase()} ?`,type:"ch",ch,ok:k,expl:`${B(ch[k])} : ${why}.`}; },
  /* effecteur d'un système */
  ()=>{ const E=[["d'un drone","Hélice",["Moteur brushless","Variateur (ESC)","Batterie LiPo"]],["d'un robot tondeuse (fonction de coupe)","Lame de coupe",["Moteur CC","Pont en H","Batterie Li-ion"]],["d'une trottinette électrique","Roue motrice",["Moteur brushless","Contrôleur","Batterie Li-ion"]],["d'un robot de tri","Pince de préhension",["Servomoteur","Microcontrôleur","Caméra"]],["d'un ventilateur de plafond","Pales",["Moteur","Variateur","Interrupteur"]]];
    const [s,ok,w]=rnd(E);
    return {fig:f2_ch_agir(s),q:`Quel constituant assure la fonction « Agir » ${s} ?`,type:"ch",...mc(ok,w),expl:`L'effecteur agit directement sur la matière d'œuvre (air, herbe, sol, objet…) : ${B(ok)}. Le moteur convertit, le variateur module, la batterie alimente.`}; },
  /* énergie ou information ? */
  ()=>{ const EN=["Le câble entre la batterie et le variateur","Les fils entre le pont en H et le moteur","L'arbre entre le moteur et le réducteur","La courroie entre les deux poulies"],
      IN=["Le fil du signal MLI entre la carte et le variateur","La liaison I2C entre l'accéléromètre et la carte","La liaison Bluetooth vers le smartphone","Le fil entre le capteur fin de course et le microcontrôleur"];
    const ALL=[...EN,...IN], num=shuffle([1,2,3,4,5,6,7,8]), lab=t=>`${CIRC[num[ALL.indexOf(t)]-1]} ${t}`;
    const en=Math.random()<0.5, ok=en?rnd(EN):rnd(IN), m=mc(ok,pick(en?IN:EN,3));
    return {fig:f2_ch_liaisons(num),q:`Parmi ces liaisons du robot, laquelle transporte ${en?"de l'énergie destinée à l'effecteur":"uniquement de l'information"} ?`,type:"ch",ch:m.ch.map(lab),ok:m.ok,
      expl:`${B(lab(ok))}. ${en?"Les autres liaisons ne transportent que des signaux (ordres, mesures, données) : chaîne d'information.":"Les autres liaisons transportent de l'énergie électrique ou mécanique : chaîne de puissance."}`}; }
];
const SA2=[
  /* chaîne de puissance à compléter */
  ()=>{ const S=rnd(SYS), miss=rnd(S.ask), f=FPW[miss], ok=S.pw[miss], wrong=pick([...S.inf,...S.pw.filter((_,j)=>j!==miss)],3);
    return {fig:fx_mod_chaine({pw:S.pw,q:miss}),q:`Chaîne de puissance ${S.de} : quel constituant manque ?`,type:"ch",...mc(esc(ok),wrong.map(esc)),expl:`Fonction « ${f} » : ${B(esc(ok))}.`}; },
  /* chaîne d'information à compléter */
  ()=>{ const S=rnd(SYS), k=ri(0,2), ok=S.inf[k], wrong=pick([...S.pw.slice(0,3),...S.inf.filter((_,j)=>j!==k)],3);
    return {fig:fx_mod_chaine({...S,q:5+k}),q:`Chaîne d'information ${S.de} : quel constituant manque ?`,type:"ch",...mc(esc(ok),wrong.map(esc)),expl:`Fonction « ${FIN[k]} » : ${B(esc(ok))}.`}; },
  /* ordre des constituants */
  ()=>{ const S=rnd(SYS.filter(s=>s.n!=="drone")), p=S.pw, sw=(i,j)=>{ const b=p.slice(); [b[i],b[j]]=[b[j],b[i]]; return b.join(" → "); };
    const bad=[p.join(" → "),sw(1,2),sw(2,3),sw(0,1)]; let v; do{ v=shuffle(p); }while(bad.includes(v.join(" → ")));
    return {fig:svg(152,f2_ch_vrac(v,["Constituants en vrac",`chaîne de puissance ${S.de}`]),`Constituants ${S.de} dans le désordre`),q:`Dans quel ordre l'énergie traverse-t-elle les constituants ${S.de} ?`,type:"ch",...mc(esc(p.join(" → ")),[sw(1,2),sw(2,3),sw(0,1)].map(esc)),expl:`Alimenter → Moduler → Convertir → Transmettre → Agir : ${B(esc(p.join(" → ")))}.`}; },
  /* grandeurs d'un flux d'énergie */
  ()=>{ const G=[["entre la batterie et le variateur",0],["entre le réducteur et la roue",1],["entre l'écrou et la tige d'un vérin électrique",2],["entre la pompe et la canalisation",3],["entre le moteur et l'arbre d'entrée du réducteur",1],["entre la crémaillère et le vantail du portail",2]];
    const ch=["Une tension (V) et un courant (A)","Un couple (N·m) et une vitesse angulaire (rad/s)","Une force (N) et une vitesse linéaire (m/s)","Une pression (Pa) et un débit (m³/s)"], gi=ri(0,G.length-1), [w,k]=G[gi];
    return {fig:f2_ch_flux(gi),q:`Quelles grandeurs caractérisent le flux d'énergie ${w} ?`,type:"ch",ch,ok:k,expl:`${B(ch[k])} ; leur produit est la puissance transmise (W).`}; },
  /* ibd : nature du flux d'un connecteur */
  ()=>{ const D=fx_mod_ibdBuild(rnd(IBD)), c=rnd(D.cons), ch=["Énergie électrique","Énergie mécanique","Information"], k={el:0,me:1,inf:2}[c.k];
    return {fig:D.fig,q:`Diagramme de blocs internes : quelle est la nature du flux porté par le connecteur ${CIRC[c.num-1]} ?`,type:"ch",ch,ok:k,expl:`Le connecteur ${CIRC[c.num-1]} va de « ${esc(c.fa)} » vers « ${esc(c.fb)} » : ${B(lc1(ch[k]))}${c.k==="inf"?` (${c.lab})`:""}.`}; },
  /* ibd : quelle partie ? */
  ()=>{ const S=rnd(IBD), D=fx_mod_ibdBuild(S), t=D.typ, parts=[...S.bot,...S.top.filter(x=>x)].map(t);
    const Q=[[`Quelle partie reçoit les ordres de « ${t(S.top[1])} » ?`,t(S.bot[1]),"le connecteur vertical part de la partie de traitement et arrive au modulateur"],
      [`Quelle partie traite les informations de « ${t(S.top[2])} » ?`,t(S.top[1]),"la mesure arrive à la partie de traitement, qui décide des ordres"],
      ["Quelle partie convertit l'énergie électrique en énergie mécanique ?",t(S.bot[2]),"c'est le moteur : il reçoit l'énergie électrique modulée"],
      ["Quelle partie module l'énergie électrique ?",t(S.bot[1]),"elle reçoit l'énergie de la source et les ordres de la commande"]];
    const [q,ok,e]=rnd(Q);
    return {fig:D.fig,q:`Diagramme de blocs internes : ${q.charAt(0).toLowerCase()+q.slice(1)}`,type:"ch",...mc(esc(ok),pick(parts.filter(x=>x!==ok),3).map(esc)),expl:`${B(esc(ok))} : ${e}.`}; },
  /* rendement global */
  ()=>{ const c=rnd([{s:"d'un vélo à assistance",b:["contrôleur","moteur","réducteur"]},{s:"d'un tapis roulant",b:["variateur","moteur","réducteur"]},{s:"d'une pompe solaire",b:["onduleur","moteur","accouplement"]}]);
    const e=[rnd([0.92,0.95,0.97]),rnd([0.75,0.8,0.85,0.9]),rnd([0.85,0.9,0.95])], eta=e[0]*e[1]*e[2], Pa=rnd([250,400,600,1500]), Pu=eta*Pa;
    const ctx=`Chaîne de puissance ${c.s} : rendements ${c.b.map((b,i)=>`${b} ${nf(e[i],2)}`).join(", ")}.`, R=o=>f2_ch_rend(Object.assign({b:c.b.map(cap),fn:["Moduler","Convertir","Transmettre"],e,cap:`Chaîne de puissance ${c.s}`},o));
    return [{fig:R({pin:f2_ch_sub("P","a"),pout:f2_ch_sub("P","u"),bas:"η global = ?"}),ctx,q:"Quel est le rendement global de ces trois constituants, en % ?",type:"num",ans:eta*100,tolR:0.02,unit:"%",expl:`Les rendements en série se multiplient : ${F(`η = ${e.map(x=>nf(x,2)).join(" × ")} = ${s3(eta*100)} %`)}.`},
      {fig:R({pin:`${f2_ch_sub("P","a")}= ${nf(Pa,0)} W`,pout:`${f2_ch_sub("P","u")}= ?`,bas:`η global = ${nf(eta*100,1)} %`}),ctx:`Rendement global : ${nf(eta*100,1)} %. Puissance absorbée en entrée de la chaîne : ${Pa} W.`,q:"Quelle puissance utile sort de la chaîne ?",type:"num",ans:Pu,tolR:0.02,unit:"W",expl:`${F(`P_u = η·P_a = ${nf(eta,3)} × ${Pa} = ${s3(Pu)} W`)}.`}]; },
  /* puissance absorbée puis courant batterie */
  ()=>{ const Pu=rnd([120,180,250,350]), e=[rnd([0.95,0.97]),rnd([0.8,0.85,0.88]),rnd([0.9,0.95])], eta=e[0]*e[1]*e[2], Pb=Pu/eta, U=rnd([24,36,48]), Pr=Math.round(Pb), I=Pr/U;
    const ctx=`Un robot doit fournir ${Pu} W utiles à ses roues. Rendements : modulateur ${nf(e[0],2)}, moteur ${nf(e[1],2)}, réducteur ${nf(e[2],2)}. Batterie de ${U} V.`;
    const fg=f2_ch_chiffre({src:[`U = ${U} V`,`${f2_ch_sub("P","bat")}= ?`],b:["Modulateur","Moteur","Réducteur"],fn:["Moduler","Convertir","Transmettre"],e,out:[`${f2_ch_sub("P","u")}= ${Pu} W`],cap:"Robot : chaîne de puissance jusqu'aux roues"});
    return [{fig:fg,ctx,q:"Quelle puissance la batterie doit-elle fournir ?",type:"num",ans:Pb,tolR:0.02,unit:"W",expl:`η = ${e.map(x=>nf(x,2)).join(" × ")} = ${nf(eta,3)} ; ${F(`P_bat = P_u / η = ${Pu} / ${nf(eta,3)} = ${s3(Pb)} W`)}.`},
      {fig:f2_ch_courant(Pr,U),ctx:`Puissance fournie par la batterie : ${Pr} W, sous ${U} V.`,q:"Quel courant la batterie débite-t-elle ?",type:"num",ans:I,tolR:0.02,unit:"A",expl:`${F(`I = P / U = ${Pr} / ${U} = ${s3(I)} A`)}.`}]; },
  /* choisir un modulateur adapté */
  ()=>{ const M=[["Le moteur à courant continu d'un portail doit tourner dans les deux sens, à vitesse réglable.","Pont en H",["Hacheur série (un seul sens)","Relais simple","Onduleur triphasé"]],
      ["Le moteur asynchrone triphasé d'une pompe est alimenté par des panneaux photovoltaïques (source continue).","Onduleur triphasé",["Hacheur série (un seul sens)","Relais simple","Pont de diodes (redresseur)"]],
      ["Le moteur pas-à-pas d'une imprimante 3D doit avancer d'un nombre précis de pas.","Driver de moteur pas-à-pas",["Relais simple","Pont de diodes (redresseur)","Onduleur triphasé"]],
      ["Une pompe de piscine 230 V doit être mise en marche ou arrêtée par un microcontrôleur, sans réglage de vitesse.","Relais",["Pont en H","Hacheur série (un seul sens)","Driver de moteur pas-à-pas"]],
      ["Le ventilateur à moteur CC d'un boîtier électronique tourne toujours dans le même sens, à vitesse réglable.","Hacheur série",["Relais simple","Onduleur triphasé","Driver de moteur pas-à-pas"]]];
    const i=ri(0,M.length-1), [c,ok,w]=M[i], BX=[{src:["bat","batterie 24 V"],load:["moteur","moteur CC du portail","M"],sens:2},{src:["pv","panneaux PV"],load:["mas","moteur triphasé de la pompe","3~"]},
      {src:["alim","alimentation 24 V"],load:["mpp","moteur pas-à-pas"]},{src:["reseau","secteur 230 V"],load:["pompe","pompe de piscine"],ordre:"marche / arrêt"},{src:["alim","alimentation 12 V"],load:["moteur","ventilateur (moteur CC)","M"],sens:1}];
    return {fig:f2_ch_boite(BX[i]),ctx:c,q:"Quel modulateur faut-il choisir ?",type:"ch",...mc(ok,w),expl:`${B(ok)} : c'est le seul qui répond au besoin décrit (sens de rotation, type de source et de moteur, réglage ou non de la vitesse).`}; },
  /* choisir un capteur */
  ()=>{ const C=[["mesurer la position angulaire de l'arbre d'un moteur","Codeur incrémental",["Capteur fin de course","Thermistance CTN","Capteur de courant à effet Hall"]],
      ["détecter que le portail est arrivé en position ouverte","Capteur fin de course",["Thermistance CTN","Capteur de pression","Microphone"]],
      ["mesurer la distance à un obstacle devant un robot","Capteur à ultrasons",["Thermistance CTN","Codeur incrémental","Capteur fin de course"]],
      ["surveiller la température d'une batterie","Thermistance CTN",["Capteur à ultrasons","Codeur incrémental","Capteur fin de course"]],
      ["mesurer le courant absorbé par un moteur","Capteur de courant à effet Hall",["Capteur à ultrasons","Thermistance CTN","Capteur fin de course"]],
      ["mesurer l'inclinaison d'un drone","Centrale inertielle (accéléromètre + gyromètre)",["Capteur à ultrasons","Codeur incrémental","Capteur fin de course"]]];
    const ci=ri(0,C.length-1), [d,ok,w]=C[ci];
    return {fig:f2_ch_capt(ci),q:`Quel capteur choisir pour ${d} ?`,type:"ch",...mc(ok,w),expl:`${B(ok)} assure la fonction « Acquérir » pour cette grandeur.`}; },
  /* module interne du microcontrôleur */
  ()=>{ const U=[["Un potentiomètre délivre une tension de 0 à 5 V au microcontrôleur. Quel module interne rend cette tension exploitable par le programme ?","Le convertisseur analogique-numérique (CAN)"],
      ["Le microcontrôleur doit régler la vitesse d'un moteur CC par l'intermédiaire d'un hacheur. Quel type de sortie utilise-t-il ?","Une sortie MLI (modulation de largeur d'impulsion)"],
      ["Quel module interne d'un microcontrôleur transforme un nombre binaire en tension analogique ?","Le convertisseur numérique-analogique (CNA)"],
      ["Le microcontrôleur envoie ses mesures à un ordinateur par un câble USB. Quel module interne utilise-t-il ?","Une liaison série (UART)"]];
    const i=ri(0,3), [q,ok]=U[i];
    return {fig:f2_ch_mcu(i),q,type:"ch",...mc(ok,U.filter((_,j)=>j!==i).map(x=>x[1])),expl:`${B(ok)}.`}; },
  /* ibd : compter les connecteurs */
  ()=>{ const D=fx_mod_ibdBuild(rnd(IBD)), en=Math.random()<0.5, L1=D.cons.filter(c=>en?c.k!=="inf":c.k==="inf"), n=L1.length;
    return {fig:D.fig,q:`Combien de connecteurs de ce diagramme de blocs internes transportent ${en?"de l'énergie":"de l'information"} ?`,type:"num",ans:n,tolA:0,unit:"",
      expl:`Connecteurs ${L1.map(c=>CIRC[c.num-1]).sort().join(" ")} (${L1.map(c=>`${esc(c.fa)} → ${esc(c.fb)}`).join(" ; ")}) : ${F(n)}.`}; },
  /* transformation de mouvement : vitesse de sortie */
  ()=>{ if(Math.random()<0.5){ const p=rnd([2,4,5,8]), N=rnd([600,900,1200,1500]), v=p*N/60;
      return {fig:f2_ch_mouv({vis:1,p,N}),ctx:`Vérin électrique : le moteur entraîne une vis de pas p = ${p} mm à N = ${nf(N,0)} tr/min.`,q:"Quelle est la vitesse de translation de la tige ?",type:"num",ans:v,tolR:0.02,unit:"mm/s",expl:`À chaque tour, l'écrou avance d'un pas : ${F(`v = p·N/60 = ${p} × ${nf(N,0)} / 60 = ${s3(v)} mm/s`)}.`}; }
    const R=rnd([15,20,25,30]), N=rnd([40,60,80,100]), w=N*2*Math.PI/60, v=R*w/1000;
    return {fig:f2_ch_mouv({R,N}),ctx:`Portail : le pignon de sortie, de rayon primitif R = ${R} mm, tourne à N = ${N} tr/min et engrène sur la crémaillère fixée au vantail.`,q:"À quelle vitesse le vantail se déplace-t-il ?",type:"num",ans:v,tolR:0.02,unit:"m/s",expl:`ω = ${N} × 2π/60 = ${nf(w,3)} rad/s ; ${F(`v = R·ω = ${nf(R/1000,3)} × ${nf(w,3)} = ${s3(v)} m/s`)}.`}; }
];
const SA3=[
  /* réversibilité */
  ()=>{ const s=rnd([["du vélo à assistance","de la roue vers la batterie, à travers le réducteur, le moteur et le contrôleur"],["du véhicule électrique","de la roue vers la batterie, à travers le réducteur, le moteur et le variateur"],["de la trottinette électrique","de la roue vers la batterie, à travers le moteur et le contrôleur"]]);
    const q1={fig:f2_ch_revers(s[0],false),ctx:`Dans une descente, le moteur ${s[0]} freine en fonctionnant en génératrice pour recharger la batterie.`,q:"Dans quel sens l'énergie circule-t-elle alors ?",type:"ch",...mc(`De la roue vers la batterie, à travers la chaîne de puissance parcourue à l'envers`,["De la batterie vers la roue, comme en traction","Du microcontrôleur vers la batterie","Du capteur de vitesse vers le moteur"]),
      expl:`En freinage récupératif, l'énergie cinétique du véhicule remonte la chaîne : ${s[1]}.`};
    const q2={fig:f2_ch_revers(s[0],true),ctx:"Freinage récupératif : l'énergie remonte de la roue vers la batterie.",q:"Quelle condition le modulateur doit-il remplir ?",type:"ch",...mc("Être réversible : laisser passer l'énergie dans les deux sens",["Être un relais tout ou rien","Être placé après le moteur dans la chaîne","Recevoir directement la mesure du capteur de vitesse"]),
      expl:"Un modulateur réversible (réversible en courant) permet au courant de revenir vers la batterie : c'est indispensable pour récupérer l'énergie."};
    return [q1,q2]; },
  /* erreur dans une chaîne */
  ()=>{ const S=rnd(SYS.filter(s=>s.n!=="drone")), i=rnd([0,1,2,3]), comp=S.pw.slice(); [comp[i],comp[i+1]]=[comp[i+1],comp[i]];
    const lab=j=>`« ${S.pw[j]} » et « ${S.pw[j+1]} » sont inversés`;
    return {fig:fx_mod_chaine({pw:comp}),q:`Un élève a rempli la chaîne de puissance ${S.de}. Quelle erreur a-t-il commise ?`,type:"ch",...mc(esc(lab(i)),[0,1,2,3].filter(j=>j!==i).map(j=>esc(lab(j)))),
      expl:`Ordre correct : ${esc(S.pw.join(" → "))}. ${B(esc(lab(i)))} : « ${esc(S.pw[i])} » assure « ${FPW[i]} » et « ${esc(S.pw[i+1])} » assure « ${FPW[i+1]} ».`}; },
  /* puissance, autonomie, exigence de distance */
  ()=>{ let Pu,v,e,Q,eta,Pb,E,t,d,D; do{ Pu=rnd([150,200,250]); v=rnd([20,22,25]); e=[0.95,rnd([0.8,0.85]),rnd([0.9,0.95])]; Q=rnd([10,12,14]); eta=e[0]*e[1]*e[2]; Pb=Pu/eta; E=36*Q; t=E/Math.round(Pb); d=t*v; D=Math.round(d*rnd([0.7,0.85,1.15,1.3])/5)*5; }while(gap(d,D)<0.06);
    const ctx=`Vélo à assistance : puissance utile à la roue ${Pu} W à ${v} km/h. Rendements : contrôleur ${nf(e[0],2)}, moteur ${nf(e[1],2)}, réducteur ${nf(e[2],2)}. Batterie 36 V, ${Q} Ah.`;
    return [{fig:f2_ch_chiffre({src:[`36 V · ${Q} Ah`,`${f2_ch_sub("P","bat")}= ?`],b:["Contrôleur","Moteur","Réducteur"],fn:["Moduler","Convertir","Transmettre"],e,out:[`${f2_ch_sub("P","u")}= ${Pu} W`,`à ${v} km/h`],cap:"Vélo à assistance électrique : chaîne de puissance"}),ctx,q:"Quelle puissance la batterie fournit-elle ?",type:"num",ans:Pb,tolR:0.02,unit:"W",expl:`η = ${e.map(x=>nf(x,2)).join(" × ")} = ${nf(eta,3)} ; ${F(`P_bat = ${Pu} / ${nf(eta,3)} = ${s3(Pb)} W`)}.`},
      {fig:f2_ch_autonomie(Q,Math.round(Pb)),ctx:`Puissance fournie par la batterie : ${Math.round(Pb)} W. Batterie 36 V, ${Q} Ah.`,q:"Quelle est l'autonomie, en heures ?",type:"num",ans:t,tolR:0.02,unit:"h",expl:`E = U·Q = 36 × ${Q} = ${36*Q} Wh ; ${F(`t = E / P = ${36*Q} / ${Math.round(Pb)} = ${s3(t)} h`)}.`},
      {fig:f2_ch_route(t,v,D),ctx:`Autonomie : ${nf(t,2)} h à ${v} km/h. Exigence : parcourir au moins ${D} km avec une charge.`,q:"L'exigence d'autonomie est-elle satisfaite ?",type:"ch",ch:YN,ok:d>=D?0:1,expl:`Distance = ${nf(t,2)} × ${v} = ${nf(d,1)} km ${d>=D?"≥":"&lt;"} ${D} km : ${d>=D?"satisfaite.":"non satisfaite."}`}]; },
  /* résolution d'un codeur ramenée au vantail */
  ()=>{ const n=rnd([100,200,500]), k=rnd([30,40,50]), R=rnd([20,25,30]), d=2*Math.PI*R/k, r=d/n*1000;
    const ctx=`Portail : codeur de ${n} impulsions par tour monté sur l'arbre du moteur, réducteur 1/${k}, pignon de rayon ${R} mm engrenant sur la crémaillère du vantail.`;
    return [{fig:f2_ch_portail({n,k,R,out:["d = ?","pour 1 tour","du moteur"],vq:1}),ctx,q:"De combien le vantail avance-t-il pour un tour du moteur ?",type:"num",ans:d,tolR:0.02,unit:"mm",expl:`Un tour moteur = 1/${k} tour de pignon : ${F(`d = 2π·R / ${k} = 2π × ${R} / ${k} = ${s3(d)} mm`)}.`},
      {fig:f2_ch_portail({n,k,R,out:["1 tour moteur :",`d = ${nf(d,3)} mm`,"résolution = ?"]}),ctx:`Un tour moteur fait avancer le vantail de ${nf(d,3)} mm ; le codeur donne ${n} impulsions par tour moteur.`,q:"Quelle est la résolution de la mesure de position du vantail, en µm par impulsion ?",type:"num",ans:r,tolR:0.02,unit:"µm",expl:`${F(`${nf(d,3)} mm / ${n} = ${s3(r)} µm`)} par impulsion. Placer le codeur avant le réducteur améliore la résolution.`}]; },
  /* choix du type de moteur */
  ()=>{ const M=[["positionner le plateau d'une imprimante 3D sans capteur de position","Moteur pas-à-pas : sa position se déduit du nombre de pas commandés"],
      ["entraîner les hélices d'un drone, avec une forte puissance massique et une longue durée de vie","Moteur brushless : sans balais, léger et puissant"],
      ["entraîner une pompe de piscine branchée sur le réseau triphasé, à vitesse quasi constante","Moteur asynchrone : robuste et alimenté directement par le réseau alternatif"],
      ["animer un petit jouet alimenté par piles, avec une commande très simple","Moteur à courant continu à balais : simple et peu coûteux sous faible tension continue"]];
    const i=ri(0,3), [d,ok]=M[i];
    return {fig:f2_ch_appli(i),q:`Quel moteur choisir pour ${d} ?`,type:"ch",...mc(ok,M.filter((_,j)=>j!==i).map(x=>x[1])),expl:`${B(ok)}.`}; },
  /* trajet d'un ordre de l'utilisateur */
  ()=>{ const T=[{s:"portail",de:"de la télécommande",e:["la télécommande","récepteur radio","microcontrôleur","pont en H","moteur CC"]},{s:"drone",de:"de la radiocommande",e:["la radiocommande","récepteur radio","contrôleur de vol","variateur (ESC)","moteur brushless"]},{s:"volet roulant",de:"du smartphone",e:["le smartphone","module Wi-Fi","microcontrôleur","relais","moteur"]}];
    const c=rnd(T), [u,a,t,m,v]=c.e, seq=a=>cap(u)+" → "+a.join(" → ");
    let mil; do{ mil=shuffle([a,t,m]); }while([[a,t,m],[t,a,m],[a,m,t]].some(o=>o.join("|")===mil.join("|")));
    return {fig:f2_ch_trajet(u,mil.map(cap),cap(v)),q:`L'ordre de l'utilisateur d'un ${c.s} part ${c.de}. Quel est son trajet jusqu'au moteur ?`,type:"ch",...mc(esc(seq([a,t,m,v])),[seq([t,a,m,v]),seq([a,m,t,v]),seq([m,t,v])].map(esc)),
      expl:`Le ${a} acquiert l'ordre, le ${t} le traite et commande le ${m}, qui module l'énergie envoyée au ${v} : ${B(esc(seq([a,t,m,v])))}.`}; },
  /* où la rotation devient-elle translation ? */
  ()=>{ const R=[{s:"d'un portail coulissant",c:["Pont en H","Moteur CC","Réducteur à roue et vis sans fin","Pignon-crémaillère"],ok:3},
      {s:"d'un vérin électrique",c:["Hacheur","Moteur CC","Poulies-courroie","Système vis-écrou"],ok:3},
      {s:"d'un axe d'imprimante 3D",c:["Driver pas-à-pas","Moteur pas-à-pas","Poulie et courroie crantée","Rail de guidage"],ok:2},
      {s:"d'un ascenseur",c:["Variateur","Moteur asynchrone","Réducteur","Poulie d'adhérence et câbles"],ok:3},
      {s:"d'un volet roulant",c:["Relais","Moteur","Réducteur","Tube d'enroulement et tablier"],ok:3}];
    const k=ri(0,R.length-1), r=R[k], ok=r.c[r.ok];
    return {fig:f2_ch_rt(k,r.c),ctx:`Chaîne de puissance ${r.s} : ${r.c.join(" → ")}.`,q:"Dans quel constituant l'énergie mécanique de rotation devient-elle énergie mécanique de translation ?",type:"ch",...mc(esc(ok),r.c.filter(x=>x!==ok).map(esc)),
      expl:`${B(esc(ok))} : il reçoit une rotation et entraîne un élément en translation. Avant lui, l'énergie est électrique puis mécanique de rotation.`}; },
  /* conversion d'énergie d'un constituant */
  ()=>{ const IO=[["Onduleur","Électrique continue → électrique alternative"],["Moteur électrique","Électrique → mécanique de rotation"],["Vérin pneumatique","Pneumatique → mécanique de translation"],["Panneau photovoltaïque","Rayonnement lumineux → électrique continue"],["Pompe","Mécanique de rotation → hydraulique"],["Système vis-écrou","Mécanique de rotation → mécanique de translation"],["Génératrice (dynamo)","Mécanique de rotation → électrique"]];
    const i=ri(0,IO.length-1), [c,ok]=IO[i];
    return {fig:f2_ch_conv(c),q:`Quelle transformation d'énergie réalise le constituant « ${c} » (entrée → sortie) ?`,type:"ch",...mc(ok,pick(IO.filter((_,j)=>j!==i).map(x=>x[1]),3)),expl:`${c} : ${B(lc1(ok))}.`}; },
  /* rapport cyclique du hacheur */
  ()=>{ const [U1,U2]=rnd([[24,21],[25.2,21],[36,31],[12.6,10.5]]), X=Math.round(U1*rnd([0.5,0.6,0.75]));
    const a=X/U1, U3=a*U2;
    const ctx="Le microcontrôleur commande un hacheur par un signal MLI de rapport cyclique α. Tension moyenne appliquée au moteur : U_moy = α·U_bat.";
    const Ub=f2_ch_sub("U","bat"), Um=f2_ch_sub("U","moy");
    return [{fig:f2_ch_hacheur({bat:[`${Ub}= ${nf(U1,1)} V`],alpha:["α = ?"],mot:[`${Um}= ${X} V`]}),ctx,q:`Batterie à ${nf(U1,1)} V : quel rapport cyclique faut-il pour obtenir U_moy = ${X} V ?`,type:"num",ans:a,tolA:0.006,tolR:0.01,unit:"",expl:`${F(`α = U_moy / U_bat = ${X} / ${nf(U1,1)} = ${s3(a)}`)}.`},
      {fig:f2_ch_hacheur({bat:[`${Ub}= ${nf(U2,1)} V`],alpha:[`α = ${nf(a,3)}`],mot:[`${Um}= ?`]}),ctx:`${ctx} α = ${nf(a,3)}.`,q:`En fin de décharge, U_bat = ${nf(U2,1)} V. Avec le même α, quelle tension moyenne le moteur reçoit-il ?`,type:"num",ans:U3,tolR:0.02,unit:"V",expl:`${F(`U_moy = ${nf(a,3)} × ${nf(U2,1)} = ${s3(U3)} V`)} : le moteur ralentit.`},
      {fig:f2_ch_hacheur({bat:[`${Ub}:`,`${nf(U1,1)} V → ${nf(U2,1)} V`],alpha:[`α = ${nf(a,3)}`],mot:[`${Um}:`,`${X} V → ${nf(U3,1)} V`],h:190}),ctx:`U_moy passe de ${X} V à ${nf(U3,1)} V quand la batterie se décharge.`,q:"Comment garder la même vitesse du moteur ?",type:"ch",...mc("Mesurer la vitesse et augmenter α en boucle fermée",["Diminuer α pour économiser la batterie","Remplacer le hacheur par un relais","Ne rien faire : la vitesse ne dépend pas de la tension"]),
        expl:"Le microcontrôleur compare la vitesse mesurée à la consigne et augmente α pour compenser la baisse de tension : c'est l'intérêt de la chaîne d'information (asservissement)."}]; },
  /* ibd : élément de flux à inscrire */
  ()=>{ const D=fx_mod_ibdBuild(rnd(IBD)), c=rnd(D.cons);
    const IT={el:"Énergie électrique (tension et courant)",me:"Énergie mécanique (couple et vitesse de rotation)","ordre de l'utilisateur":"Information : ordre de l'utilisateur",mesure:"Information : grandeur mesurée","ordres de commande":"Information : ordres de commande (MLI, sens…)"};
    const ok=c.k==="inf"?IT[c.lab]:IT[c.k], all=Object.values(IT);
    return {fig:D.fig,q:`Quel élément de flux faut-il inscrire sur le connecteur ${CIRC[c.num-1]}, de « ${esc(c.fa)} » vers « ${esc(c.fb)} » ?`,type:"ch",...mc(ok,pick(all.filter(x=>x!==ok),3)),
      expl:`De « ${esc(c.fa)} » vers « ${esc(c.fb)} » circule : ${B(lc1(ok))}.`}; },
  /* vitesse du vantail et exigence de sécurité */
  ()=>{ let N,k,R,v,Vm; do{ N=rnd([1500,2000,2800,3000]); k=rnd([30,40,50,60]); R=rnd([0.02,0.025,0.03]); v=N*2*Math.PI/60/k*R; Vm=rnd([0.12,0.15,0.2,0.25]); }while(gap(v,Vm)<0.05);
    const ctx=`Portail coulissant : moteur à ${nf(N,0)} tr/min, réducteur 1/${k}, pignon de rayon ${nf(R*1000,0)} mm sur la crémaillère.`, P=out=>f2_ch_portail({k,R:nf(R*1000,0),N,out,vq:out[0].includes("?")});
    return [{fig:P(["v = ?"]),ctx,q:"Calcule la vitesse de translation du vantail en régime établi.",type:"num",ans:v,tolR:0.02,unit:"m/s",expl:`ω_pignon = ${nf(N,0)} × 2π / 60 / ${k} = ${nf(N*2*Math.PI/60/k,3)} rad/s ; ${F(`v = R·ω = ${s3(v)} m/s`)}.`},
      {fig:P([`v = ${nf(v,3)} m/s`,"exigence :",`v ≤ ${nf(Vm,2)} m/s`,"respectée ?"]),ctx:`Vitesse du vantail : ${nf(v,3)} m/s. Exigence de sécurité : vitesse inférieure ou égale à ${nf(Vm,2)} m/s.`,q:"L'exigence de sécurité est-elle respectée ?",type:"ch",ch:YN,ok:v<=Vm?0:1,expl:`${nf(v,3)} ${v<=Vm?"≤":"&gt;"} ${nf(Vm,2)} m/s : ${v<=Vm?"respectée.":"non respectée ; il faut un rapport de réduction plus grand ou un pignon plus petit."}`}]; },
  /* pourquoi un relais ? */
  ()=>{ const [Uo,Io]=rnd([["5 V","20 mA"],["3,3 V","12 mA"]]), [Um,Im]=rnd([["230 V","3 A"],["230 V","6 A"],["24 V","8 A"]]);
    return {fig:f2_ch_relais(Uo,Io,Um,Im),ctx:`La sortie du microcontrôleur délivre ${Uo} et ${Io} au plus. Elle doit mettre en marche un moteur ${Um} qui absorbe ${Im}.`,q:"Pourquoi place-t-on un relais entre le microcontrôleur et le moteur ?",type:"ch",
      ...mc("La sortie ne délivre qu'une information : le relais module l'énergie de la source sur son ordre",[`Pour abaisser la tension de ${Um} à ${Uo}`,"Pour mesurer le courant absorbé par le moteur","Pour transformer l'énergie électrique en énergie mécanique"]),
      expl:"Le microcontrôleur appartient à la chaîne d'information : il donne un ordre, sans pouvoir fournir la puissance du moteur. Le relais (fonction « Moduler ») laisse passer ou coupe l'énergie de la source."}; }
];
POOLS["ana-structure"]={count:{1:4,2:4,3:3},1:SA1,2:SA2,3:SA3};

})();
