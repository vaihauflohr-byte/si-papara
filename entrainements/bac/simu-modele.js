/* SI Papara — réservoir de questions « simu-modele » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : simu-modele (séparé de modele_chaines_can.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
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
  Bk.forEach((b,i)=>{ const [x,y]=P[i], l=fx_mod_wrap(b,12);
    s+= o.q===i ? `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" class="v-boxq"/>`+T(x+W/2,y+H/2+6,"?","v-lab c","middle")
      : o.hl===i ? `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" class="v-boxq"/>`+multi(x+W/2,y+H/2-(l.length-1)*6.5+4,l,"v-smb","middle") : rbox(x,y,W,H,l); });
  o.lk.forEach((k,i)=>{ const [a,b,c,d]=SEG[i]; s+=L(a,b,c,d,CL[k],MK[k]); });
  if(o.ll){ const LP=[[148,70,"middle"],[270,70,"middle"],[342,146,"start"],[272,226,"middle"],[150,226,"middle"]], LT={el:"U, I",rot:"C, ω",tr:"F, v",hy:"p, Q"};
    o.lk.forEach((k,i)=>{ const [x,y,a]=LP[i]; s+=T(x,y,LT[k],"v-lab s",a); }); }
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
   FIGURES (préfixe f2_sm_) : objets réels des énoncés, extraits de modèle,
   courbes simulées et relevés de mesure
   ===================================================================== */
const f2_sm_pol=(c,r,a)=>[c[0]+r*Math.cos(rad(a)),c[1]-r*Math.sin(rad(a))];
const f2_sm_xy=p=>`${(+p[0]).toFixed(1)} ${(+p[1]).toFixed(1)}`;
/* arc de centre c (angles en degrés, sens trigonométrique), flèche m au bout */
const f2_sm_arc=(c,r,a0,a1,cls,m)=>`<path d="M${f2_sm_xy(f2_sm_pol(c,r,a0))} A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?0:1} ${f2_sm_xy(f2_sm_pol(c,r,a1))}" class="${cls||"v-cote"}"${m?` marker-end="url(#m-${m})"`:""}/>`;
const f2_sm_vc=(x,y1,y2)=>`<line x1="${(+x).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x).toFixed(1)}" y2="${(+y2).toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
const f2_sm_len=t=>String(t).replace(/<[^>]+>/g,"").replace(/&[a-z#0-9]+;/g,"x").length;
const f2_sm_cw=c=>/v-lab/.test(c)?(/\bs\b/.test(c)?7.6:9.2):/v-smb/.test(c)?6.5:/v-sm/.test(c)?5.9:6.7;
/* texte posé sur un cartouche, lisible par-dessus un dessin */
function f2_sm_tag(x,y,t,c,a){ const cl=c||"v-lab s", al=a||"middle", w=f2_sm_len(t)*f2_sm_cw(cl)+10, x0=al==="middle"?x-w/2:al==="end"?x-w+5:x-5;
  return `<rect x="${x0.toFixed(1)}" y="${(y-13).toFixed(1)}" width="${w.toFixed(1)}" height="18" rx="3" class="v-box"/>`+T(x,y,t,cl,al); }
/* étiquettes en colonne (abscisse x), reliées à leur ancre par un trait fin : it = [[ancre [x, y] ou null, texte ou [lignes], y, classe], …] */
function f2_sm_col(x,it){ let s=""; it.forEach(([a,t,y,c])=>{ const ls=Array.isArray(t)?t:[t];
  if(a) s+=L(x-4,y-4,a[0],a[1],"v-thin"); ls.forEach((l,i)=>{ s+=T(x,y+i*13,l,c||"v-cap"); }); }); return s; }
/* dessin réutilisé en vignette : translation + échelle, épaisseurs de trait conservées */
const f2_sm_sc=(x,y,k,b)=>`<g transform="translate(${x} ${y}) scale(${k})">${b.replace(/<(line|rect|circle|path|polyline|ellipse)\b/g,'<$1 vector-effect="non-scaling-stroke"')}</g>`;
/* pictogrammes : moteur (cercle M), réducteur (deux roues), roue dentée, batterie (niveau de charge 0 à 1) */
const f2_sm_M=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" class="v-box"/>`+T(x,y+4.5,"M","v-lab s","middle");
const f2_sm_Rd=(x,y,r1,r2)=>`<circle cx="${x}" cy="${y}" r="${r1}" class="v-thin"/><circle cx="${x+r1+r2}" cy="${y}" r="${r2}" class="v-thin"/><circle cx="${x}" cy="${y}" r="1.6" class="v-pt"/><circle cx="${x+r1+r2}" cy="${y}" r="1.6" class="v-pt"/>`;
function f2_sm_gear(cx,cy,r,n){
  const ri=r-Math.max(2.5,r*0.2), p=2*Math.PI/n; let d="";
  for(let i=0;i<n;i++){ const a=i*p; [[ri,a-0.3*p],[r,a-0.14*p],[r,a+0.14*p],[ri,a+0.3*p]].forEach(([q,b],j)=>{ d+=`${i||j?"L":"M"}${(cx+q*Math.cos(b)).toFixed(1)} ${(cy+q*Math.sin(b)).toFixed(1)} `; }); }
  return `<path d="${d}Z" class="v-box"/><circle cx="${cx}" cy="${cy}" r="${Math.max(2,r*0.22).toFixed(1)}" class="v-piv"/>`; }
function f2_sm_bat(x,y,w,h,lv){
  let s=`<rect x="${x+w*0.22-5}" y="${y-5}" width="10" height="5" class="v-body"/><rect x="${x+w*0.78-5}" y="${y-5}" width="10" height="5" class="v-body"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="v-box"/>`;
  s+=T(x+w*0.22,y+14,"+","v-lab s","middle")+T(x+w*0.78,y+14,"−","v-lab s","middle");
  if(lv!=null){ const n=5, k=Math.max(1,Math.round(lv*n)), bw=(w-12)/n; for(let i=0;i<n;i++) s+=`<rect x="${(x+6+i*bw+1).toFixed(1)}" y="${(y+h-15).toFixed(1)}" width="${(bw-2).toFixed(1)}" height="9" rx="1" class="${i<k?"m-a":"v-box"}"/>`; }
  return s; }

/* ---------- courbes ---------- */
/* repère gradué (mêmes pas que fx_mod_plot) : renvoie le fond, les échelles X(t) et Y(y) et un traceur de courbe */
function f2_sm_axes(o){
  const X0=o.X0||62, Y0=o.Y0||204, W=o.W||308, H=o.H||160, tm=o.tmax, ym=o.ymax, sx=W/tm, sy=H/ym;
  const lt=fx_mod_SX.find(x=>tm/x<=8+1e-9), ly=fx_mod_SY.find(x=>ym/x<=6+1e-9);
  const mt=W*lt/tm>=60?lt/5:lt/2, my=H*ly/ym>=60?ly/5:ly/2;
  let s="";
  for(let k=0;k*mt<=tm*(1+1e-9);k++) s+=L(X0+k*mt*sx,Y0,X0+k*mt*sx,Y0-H,"v-grid");
  for(let k=0;k*my<=ym*(1+1e-9);k++) s+=L(X0,Y0-k*my*sy,X0+W,Y0-k*my*sy,"v-grid");
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-18,"v-ink","k");
  for(let k=0;k*lt<=tm*(1+1e-9);k++) s+=T(X0+k*lt*sx,Y0+16,nf(k*lt,2),"v-lab s","middle");
  for(let k=0;k*ly<=ym*(1+1e-9);k++) s+=T(X0-6,Y0-k*ly*sy+4,nf(k*ly,3),"v-lab s","end");
  s+=T(X0+W+12,Y0+34,o.xl||"t (s)","v-cap","end")+T(X0+8,Y0-H-8,o.yl,"v-cap");
  const X=t=>X0+t*sx, Y=y=>Y0-y*sy;
  const curve=(f,cls)=>{ const p=[]; for(let i=0;i<=240;i++){ const t=tm*i/240; p.push(`${X(t).toFixed(1)},${Y(Math.max(0,Math.min(f(t),ym))).toFixed(1)}`); } return `<polyline points="${p.join(" ")}" class="${cls||"v-curve"}"/>`; };
  return {s,X,Y,curve,X0,Y0,W,H};
}
/* légende encadrée, coin bas droit en (x, y) : lignes [type, texte], type "sim" (trait), "mes" (points), "q" (inconnue), "" (texte) */
function f2_sm_leg(x,y,rows){
  const px=k=>k==="sim"||k==="mes"?34:8, cl=k=>k==="q"?"v-lab c s":"v-cap";
  const w=Math.max(...rows.map(([k,t])=>px(k)+f2_sm_len(t)*f2_sm_cw(cl(k))))+8, h=rows.length*17+7, x0=x-w, y0=y-h;
  let s=`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="4" class="v-box"/>`;
  rows.forEach(([k,t],i)=>{ const yb=y0+17+i*17;
    if(k==="sim") s+=L(x0+8,yb-4,x0+28,yb-4,"v-curve");
    if(k==="mes") [11,18,25].forEach(d=>{ s+=`<circle cx="${(x0+d).toFixed(1)}" cy="${(yb-4).toFixed(1)}" r="2.8" class="v-dot"/>`; });
    s+=T(x0+px(k),yb,t,cl(k)); });
  return s; }
/* réponse simulée (trait) et relevé de mesures (points), premier ordre : valeurs finales vs et vm, constantes de temps ts et tz */
function f2_sm_simmes(o){
  const tmax=o.tmax||fx_mod_up(5*Math.max(o.ts,o.tz)), ymax=o.ymax||fx_mod_up(1.25*Math.max(o.vs,o.vm));
  const A=f2_sm_axes({tmax,ymax,yl:o.yl}); let s=A.s;
  (o.hl||[]).forEach(h=>{ s+=L(A.X0,A.Y(h.y),A.X0+A.W,A.Y(h.y),"v-dash")+(h.lab?T(A.X0+6,A.Y(h.y)-5,h.lab,"v-cap"):""); });
  (o.vl||[]).forEach(v=>{ s+=L(A.X(v.t),A.Y0,A.X(v.t),A.Y(v.y),"v-dash"); });
  s+=A.curve(t=>o.vs*(1-Math.exp(-t/o.ts)));
  const n=o.n||18, br=o.br==null?0.018:o.br;
  for(let i=1;i<=n;i++){ const t=tmax*(i-0.4)/n, y=o.vm*(1-Math.exp(-t/o.tz))*(1+br*Math.sin(i*2.39+0.7)); s+=`<circle cx="${A.X(t).toFixed(1)}" cy="${A.Y(Math.max(0,y)).toFixed(1)}" r="3" class="v-dot"/>`; }
  s+=f2_sm_leg(A.X0+A.W-4,A.Y0-8,o.leg);
  return svg(244,s,o.alt||"Courbe simulée (trait) et points de mesure");
}
/* réponse simulée avec repères numérotés : o.tx = [{t, n}] (instants sur l'axe), o.pts = [{t, y, n, dx, dy}] (points de la courbe), o.band : bande ± 5 % */
function f2_sm_reperes(o){
  const A=f2_sm_axes({tmax:o.tmax,ymax:o.ymax,yl:o.yl}); let s=A.s;
  if(o.band){ [1.05,0.95].forEach(k=>{ s+=L(A.X0,A.Y(k*o.yf),A.X0+A.W,A.Y(k*o.yf),"v-dash"); }); s+=T(A.X0+A.W-2,A.Y(0.95*o.yf)+14,"bande ± 5 %","v-cap","end"); }
  s+=A.curve(o.f);
  (o.tx||[]).forEach(m=>{ const x=A.X(m.t); s+=L(x,A.Y(o.f(m.t)),x,A.Y0,"v-dash")+`<circle cx="${x.toFixed(1)}" cy="${A.Y(o.f(m.t)).toFixed(1)}" r="3.5" class="v-dot"/>`+numLab(x,A.Y0-14,String(m.n)); });
  (o.pts||[]).forEach(m=>{ const x=A.X(m.t), y=A.Y(m.y); s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="v-dot"/>`+numLab(x+(m.dx||0),y+(m.dy||0),String(m.n)); });
  return svg(244,s,o.alt||"Réponse simulée avec des repères numérotés");
}
/* droite des valeurs graduée en Y (abscisses X0 à X1, plage v0 à v1) : essais (points), bande ± d autour de moy, simulation (trait bleu), moyenne (trait orange) */
function f2_sm_ligne(Y,v0,v1,o){
  const X0=40, X1=318, X=v=>X0+(v-v0)/(v1-v0)*(X1-X0), st=fx_mod_SY.find(x=>(v1-v0)/x<=5+1e-9)||0.01;
  const cl=(x,t,c)=>{ const w=f2_sm_len(t)*f2_sm_cw(c)/2+4; return Math.max(w+2,Math.min(398-w,x)); };
  let s="";
  if(o.d){ const a=X(o.moy*(1-o.d)), b=X(o.moy*(1+o.d)); s+=`<rect x="${a.toFixed(1)}" y="${Y-16}" width="${(b-a).toFixed(1)}" height="24" rx="3" class="v-cone"/>`; }
  s+=L(X0-22,Y,X1+24,Y,"v-ink","k")+T(X1+30,Y+4,o.u||"","v-cap");
  for(let v=Math.ceil(v0/st-1e-9)*st; v<=v1+1e-9; v+=st) s+=L(X(v),Y-4,X(v),Y+4,"v-ink")+T(X(v),Y+20,nf(v,3),"v-lab s","middle");
  o.ess.forEach((e,i)=>{ s+=`<circle cx="${X(e).toFixed(1)}" cy="${Y}" r="5" class="v-dot"/>`; if(o.num) s+=T(X(e),Y-11,String(i+1),"v-lab c s","middle"); });
  if(o.moy!=null&&o.lm) s+=L(X(o.moy),Y-20,X(o.moy),Y+6,"v-t")+T(cl(X(o.moy),o.lm,"v-lab c s"),Y+40,o.lm,"v-lab c s","middle");
  if(o.sim!=null) s+=L(X(o.sim),Y-50,X(o.sim),Y+8,"v-curve")+(o.ls?T(cl(X(o.sim),o.ls,"v-lab a s"),Y-56,o.ls,"v-lab a s","middle"):"");
  if(o.qe){ const a=X(o.sim), b=X(o.moy), w=f2_sm_len(o.qe)*7.6;
    s+=`<line x1="${a.toFixed(1)}" y1="${Y-32}" x2="${b.toFixed(1)}" y2="${Y-32}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
    s+= Math.abs(b-a)>w+16 ? T(cl((a+b)/2,o.qe,"v-lab c s"),Y-37,o.qe,"v-lab c s","middle") : b>a ? T(b+6,Y-28,o.qe,"v-lab c s","start") : T(b-6,Y-28,o.qe,"v-lab c s","end"); }
  return s; }
const f2_sm_plage=(vals,m)=>{ const lo=Math.min(...vals), hi=Math.max(...vals), c=(lo+hi)/2, hs=Math.max((hi-lo)*(m||0.62),c*0.025); return [c-hs,c+hs]; };
/* essais sur le prototype (points), simulation, moyenne, dispersion, écart */
function f2_sm_essais(o){
  const vals=[...o.ess]; if(o.sim!=null) vals.push(o.sim); if(o.moy!=null) vals.push(o.moy); if(o.d) vals.push(o.moy*(1-o.d),o.moy*(1+o.d));
  const [v0,v1]=f2_sm_plage(vals), Y=o.titre?100:86;
  let s=(o.titre?T(8,16,o.titre,"v-cap"):"")+f2_sm_ligne(Y,v0,v1,o);
  if(o.d) s+=T(200,Y+(o.lm?60:40),`bande : dispersion des essais (± ${nf(o.d*100,1)} %)`,"v-cap","middle");
  return svg(Math.max(150,Y+(o.d?68:o.lm?50:30)),s,o.alt||"Essais sur le prototype et valeur simulée");
}
/* deux situations : cinq essais, dispersion et valeur simulée ; o.cas = [{ess, moy, d, sim}] */
function f2_sm_cas(o){
  const vals=[]; o.cas.forEach(c=>vals.push(...c.ess,c.sim,c.moy*(1-c.d),c.moy*(1+c.d)));
  const [v0,v1]=f2_sm_plage(vals,0.58);
  let s="";
  o.cas.forEach((c,i)=>{ const Y=74+i*92; s+=T(8,Y-34,`Cas ${"AB"[i]}`,"v-smb")+f2_sm_ligne(Y,v0,v1,{...c,u:o.u}); });
  s+=L(8,224,26,224,"v-curve")+T(31,228,"simulation","v-cap")+[110,117,124].map(x=>`<circle cx="${x}" cy="224" r="2.8" class="v-dot"/>`).join("")+T(131,228,"essais","v-cap")+`<rect x="186" y="217" width="22" height="14" rx="2" class="v-cone"/>`+T(213,228,"dispersion des essais","v-cap");
  return svg(238,s,"Deux situations : essais, dispersion et valeur simulée");
}
/* ---------- extraits de modèle ---------- */
const f2_sm_CL={el:"v-el",me:"v-me",rot:"v-me",tr:"v-me",hy:"v-vec"}, f2_sm_MK={el:"a",me:"c",rot:"c",tr:"c",hy:"k"};
const f2_sm_NAT={el:"électrique",me:"mécanique",rot:"mécanique",tr:"mécanique",hy:"hydraulique"};
/* deux blocs reliés par un lien de puissance : grandeurs du lien au-dessus et en dessous */
function f2_sm_lien(o){
  let s=rbox(10,48,116,46,fx_mod_wrap(o.a,14))+rbox(274,48,116,46,fx_mod_wrap(o.b,14));
  s+=L(126,71,272,71,f2_sm_CL[o.k],f2_sm_MK[o.k])+T(199,61,o.e,"v-lab s","middle")+T(199,90,o.f,"v-lab s","middle")+T(199,24,`lien ${f2_sm_NAT[o.k]}`,"v-cap","middle");
  s+=f2_sm_tag(199,130,o.q||"P = ?","v-lab c s");
  return svg(150,s,`Extrait de modèle multiphysique : lien ${f2_sm_NAT[o.k]} entre deux blocs`);
}
/* un bloc avec son lien d'entrée (à gauche) et de sortie (à droite) */
function f2_sm_bloc(o){
  let s=L(8,78,136,78,f2_sm_CL[o.ki],f2_sm_MK[o.ki])+T(72,68,o.ei,"v-lab s","middle")+T(72,97,o.fi,"v-lab s","middle")+T(72,32,`entrée ${f2_sm_NAT[o.ki]}`,"v-cap","middle");
  s+=rbox(138,52,124,52,fx_mod_wrap(o.nom,15));
  s+=L(262,78,390,78,f2_sm_CL[o.ko],f2_sm_MK[o.ko])+T(327,68,o.eo,"v-lab s","middle")+T(327,97,o.fo,"v-lab s","middle")+T(327,32,`sortie ${f2_sm_NAT[o.ko]}`,"v-cap","middle");
  s+=f2_sm_tag(200,134,o.q||"η = ?","v-lab c s");
  return svg(152,s,`Bloc « ${o.nom} » avec ses liens d'entrée et de sortie`);
}
/* chaîne de blocs et fenêtre de paramètres du bloc ouvert (o.i) */
function f2_sm_param(o){
  const n=o.ch.length, w=104, g=(392-n*w)/(n-1), X=i=>4+i*(w+g);
  let s="";
  o.ch.forEach((b,i)=>{ const l=fx_mod_wrap(b,13);
    s+= i===o.i ? `<rect x="${X(i)}" y="10" width="${w}" height="40" rx="4" class="v-boxq"/>`+multi(X(i)+w/2,30-(l.length-1)*6.5+4,l,"v-smb","middle") : rbox(X(i),10,w,40,l);
    if(i<n-1) s+=L(X(i)+w,30,X(i+1)-1,30,f2_sm_CL[o.lk[i]],f2_sm_MK[o.lk[i]]); });
  const y0=80, h=36+o.rows.length*24, cx=X(o.i)+w/2;
  s+=L(cx,50,cx,y0,"v-dash")+T(cx+6,68,"bloc ouvert","v-cap");
  s+=`<rect x="34" y="${y0}" width="332" height="${h}" rx="4" class="v-box"/><rect x="34" y="${y0}" width="332" height="24" rx="4" class="v-body"/>`+T(46,y0+16,esc(`Paramètres du bloc « ${o.ch[o.i]} »`),"v-smb");
  o.rows.forEach(([p,v],j)=>{ const y=y0+34+j*24; s+=T(46,y+13,esc(p),"v-sm")+`<rect x="226" y="${y}" width="128" height="18" rx="2" class="v-box"/>`+T(232,y+13,esc(v),"v-sm"); });
  return svg(Math.max(150,y0+h+8),s,`Fenêtre de paramètres du bloc « ${o.ch[o.i]} »`);
}

/* ---------- objets réels ---------- */
/* portail coulissant : vantail à barreaux sur roulettes, crémaillère, motoréducteur au sol et son pignon (géométrie seule) */
function f2_sm_gPortail(){
  let s=ground(4,226,182)+`<rect x="10" y="34" width="196" height="120" rx="2" class="v-box"/>`;
  for(let x=27;x<206;x+=17) s+=L(x,34,x,146,"v-thin");
  s+=`<rect x="10" y="146" width="196" height="10" class="v-body"/>`+L(36,156,36,164)+L(116,156,116,164)+`<circle cx="36" cy="172" r="9" class="v-wheel"/><circle cx="116" cy="172" r="9" class="v-wheel"/>`;
  let d=""; for(let x=12;x<=198;x+=7) d+=`M${x} 119 L${x+1.5} 123 L${x+4} 123 L${x+5.5} 119 `;
  s+=`<rect x="10" y="112" width="196" height="7" class="v-body"/><path d="${d}" class="v-thin"/>`;
  s+=`<rect x="134" y="140" width="84" height="42" rx="4" class="v-box"/>`+f2_sm_gear(156,135,12,10)+f2_sm_Rd(146,164,5,9)+f2_sm_M(198,163,10);
  return s; }
/* o.v : texte de la vitesse (o.vq : cherchée) ; o.m : masse ; o.F, o.fv : effort moteur et frottement ; o.lab : [[ancre, texte, classe], …], ancres van, pig, red, mot ; o.note : lignes en haut à droite */
function f2_sm_portail(o){
  let s=f2_sm_gPortail();
  const A={van:[206,64],pig:[168,132],red:[160,156],mot:[208,163]}, Y={van:68,pig:118,red:146,mot:176};
  if(o.v) s+=L(30,18,120,18,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(126,22,o.v,o.vq?"v-lab c s":"v-lab s");
  if(o.m) s+=f2_sm_tag(108,60,o.m);
  if(o.F) s+=L(150,98,204,98,"v-f","f")+f2_sm_tag(176,88,o.F);
  if(o.fv) s+=L(96,98,42,98,"v-f","f")+f2_sm_tag(68,88,o.fv);
  if(o.lab) s+=f2_sm_col(236,o.lab.map(([k,t,c])=>[A[k],t,Y[k],c]));
  if(o.note) s+=f2_sm_col(236,o.note.map((t,i)=>[null,t,22+i*15,/\?/.test(t)?"v-lab c s":"v-cap"]));
  return svg(196,s,o.alt||"Portail coulissant : vantail, crémaillère et motoréducteur à pignon");
}
/* ascenseur : poulie d'adhérence entraînée par un motoréducteur, cabine et contrepoids ; ancres pou, red, mot, cab, cp */
function f2_sm_ascenseur(o){
  let s=ground(44,250,92)+L(48,102,48,238,"v-thin")+L(246,102,246,238,"v-thin")+ground(44,250,238);
  s+=L(132,50,172,50,"v-ink")+`<circle cx="132" cy="50" r="30" class="v-wheel"/><circle cx="132" cy="50" r="24" class="v-thin"/>`+piv(132,50);
  s+=`<rect x="172" y="36" width="34" height="28" rx="3" class="v-box"/>`+f2_sm_Rd(180,50,4,8)+L(206,50,210,50,"v-ink")+`<rect x="210" y="37" width="46" height="26" rx="5" class="v-body"/>`+f2_sm_M(233,50,9);
  s+=L(102,50,102,128,"v-ink")+L(162,50,162,110,"v-ink");
  s+=`<rect x="62" y="128" width="80" height="94" rx="3" class="v-body"/><rect x="80" y="142" width="44" height="80" class="v-box"/>`+L(102,142,102,222,"v-thin");
  s+=`<rect x="150" y="110" width="24" height="58" rx="2" class="v-block"/>`+[124,138,152].map(y=>L(150,y,174,y,"v-thin")).join("");
  if(o.v) s+=L(28,206,28,150,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(28,142,"v","v-lab"+(o.vq?" c":""),"middle");
  if(o.F) s+=f2_sm_tag(60,24,o.F,"v-lab c s","start")+L(64,30,106,40,"v-thin");
  const A={pou:[156,30],mot:[256,50],red:[189,64],cab:[142,190],cp:[174,140],cab2:[102,128]}, Y={pou:18,mot:54,red:84,cab:186,cp:142,cab2:110};
  if(o.lab) s+=f2_sm_col(264,o.lab.map(([k,t,c,y])=>[A[k],t,y!=null?y:Y[k],c]));
  return svg(250,s,o.alt||"Ascenseur : poulie d'adhérence, motoréducteur, cabine et contrepoids");
}
/* tapis roulant : tambour moteur à droite, motoréducteur, colis (géométrie seule ; o.colis nombre de colis, o.add : colis ajouté) */
function f2_sm_gTapis(o){
  o=o||{};
  let s=o.court?ground(4,236,132)+L(24,104,24,132)+L(176,104,176,132):ground(4,236,180)+L(24,104,24,180)+L(176,104,176,180)+L(24,150,176,150,"v-thin");
  s+=L(24,64,176,64)+L(24,104,176,104)+`<circle cx="24" cy="84" r="20" class="v-wheel"/><circle cx="176" cy="84" r="20" class="v-wheel"/>`+piv(24,84);
  for(let a=0;a<360;a+=60){ const p=f2_sm_pol([176,84],6,a), q=f2_sm_pol([176,84],18,a); s+=L(p[0],p[1],q[0],q[1],"v-thin"); }
  s+=piv(176,84)+L(176,84,196,84,"v-ink")+`<rect x="196" y="70" width="30" height="28" rx="3" class="v-box"/>`+f2_sm_Rd(202,84,4,8)+L(226,84,230,84,"v-ink")+`<rect x="230" y="72" width="46" height="24" rx="5" class="v-body"/>`+f2_sm_M(253,84,9);
  const nc=o.colis==null?2:o.colis;
  if(nc>0) s+=`<rect x="44" y="30" width="40" height="34" rx="2" class="v-block"/>`;
  if(nc>1&&!o.add) s+=`<rect x="98" y="22" width="48" height="42" rx="2" class="v-block"/>`;
  if(o.add) s+=`<rect x="96" y="22" width="62" height="42" rx="2" class="v-boxq"/>`;
  return s; }
/* ancres mot, red, tam ; o.v, o.vq ; o.tags : [[x, y, texte, classe]] posés sur le dessin */
function f2_sm_tapis(o){
  let s=f2_sm_gTapis(o);
  const A={mot:[276,80],red:[211,70],tam:[190,98]}, Y={red:30,mot:84,tam:124};
  if(o.v) s+=L(34,12,124,12,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(130,16,o.v,o.vq?"v-lab c s":"v-lab s");
  (o.tags||[]).forEach(([x,y,t,c])=>{ s+=f2_sm_tag(x,y,t,c||"v-lab s"); });
  if(o.lab) s+=f2_sm_col(292,o.lab.map(([k,t,c])=>[A[k],t,Y[k],c]));
  if(o.note) s+=f2_sm_col(o.noteX||292,o.note.map((t,i)=>[null,t,(o.noteY||150)+i*15,/\?/.test(t)?"v-lab c s":"v-cap"]));
  return svg(192,s,o.alt||"Tapis roulant : tambour moteur, motoréducteur et colis");
}
/* véhicule électrique vu de côté, roulant vers la gauche : roue arrière motrice (à droite) et motoréducteur (géométrie seule) */
function f2_sm_gVehicule(o){
  o=o||{};
  let s=ground(8,382,184);
  s+=`<path d="M24 158 L24 132 Q28 112 62 108 L100 82 Q110 74 126 74 L222 74 Q240 74 254 86 L290 108 Q324 112 330 132 L330 158 Z" class="v-body"/>`;
  s+=`<path d="M110 88 L128 80 L218 80 L242 104 L104 104 Z" class="v-block"/>`;
  s+=`<circle cx="90" cy="160" r="24" class="v-wheel"/><circle cx="262" cy="160" r="24" class="v-wheel"/>`+piv(90,160)+piv(262,160);
  if(!o.nodrive) s+=`<rect x="232" y="114" width="30" height="24" rx="3" class="v-box"/>`+f2_sm_Rd(237,126,4,7)+`<rect x="266" y="115" width="42" height="22" rx="4" class="v-box"/>`+f2_sm_M(287,126,8)+L(262,126,266,126,"v-ink")+L(250,138,260,151,"v-ink");
  return s; }
/* ancres mot, red, roue ; o.v, o.vq ; o.F, o.fv : efforts ; o.m : masse ; o.R : rayon (cote sur la roue arrière) */
function f2_sm_vehicule(o){
  let s=f2_sm_gVehicule(o);
  if(o.R){ const p=f2_sm_pol([262,160],24,-40); s+=L(262,160,p[0],p[1],"v-cote")+T(300,212,o.R,"v-lab s")+L(298,203,p[0]+2,p[1]+2,"v-thin"); }
  if(o.v) s+=L(110,22,20,22,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(116,26,o.v,o.vq?"v-lab c s":"v-lab s");
  if(o.m) s+=f2_sm_tag(172,97,o.m);
  if(o.note) s+=o.note.map((t,i)=>T(392,22+i*15,t,/\?/.test(t)?"v-lab c s":"v-cap","end")).join("");
  if(o.F) s+=L(118,130,44,130,"v-f","f")+f2_sm_tag(82,121,o.F);
  if(o.fv) s+=L(182,130,256,130,"v-f","f")+f2_sm_tag(218,121,o.fv);
  const A={mot:[300,115],red:[247,114]}, Y={red:30,mot:62};
  if(o.lab) s+=f2_sm_col(318,o.lab.map(([k,t,c])=>[A[k],t,Y[k],c]));
  return svg(o.R?222:200,s,o.alt||"Véhicule électrique : roue arrière motrice entraînée par un motoréducteur");
}
/* chariot sur rail : masse, effort moteur F, frottement visqueux ; o.add : charge ajoutée (texte) */
function f2_sm_gChariot(o){
  o=o||{};
  let s=ground(20,380,172)+`<rect x="130" y="96" width="140" height="56" rx="4" class="v-block"/><circle cx="156" cy="160" r="12" class="v-wheel"/><circle cx="244" cy="160" r="12" class="v-wheel"/>`+piv(156,160)+piv(244,160);
  if(o.add) s+=`<rect x="160" y="58" width="80" height="38" rx="2" class="v-boxq"/>`;
  return s; }
function f2_sm_chariot(o){
  let s=f2_sm_gChariot(o);
  if(o.add) s+=T(200,82,o.add,"v-lab c s","middle");
  if(o.m) s+=T(200,130,o.m,"v-lab s","middle");
  if(o.F) s+=L(270,124,340,124,"v-f","f")+T(306,114,o.F,"v-lab s","middle");
  if(o.fv) s+=L(130,124,60,124,"v-f","f")+T(94,114,o.fv,"v-lab s","middle");
  const yv=o.add?36:62;
  if(o.v) s+=L(170,yv,240,yv,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(246,yv+4,o.v,o.vq?"v-lab c s":"v-lab s");
  if(o.note) s+=o.note.map((t,i)=>T(200,206+i*16,t,/\?/.test(t)?"v-lab c s":"v-cap","middle")).join("");
  return svg(o.note?200+o.note.length*16:186,s,o.alt||"Chariot sur rail : effort moteur et frottement visqueux");
}
/* drone quadrirotor vu de face, corps centré en (cx, cy) (géométrie seule) */
function f2_sm_gDrone(cx,cy){
  let s=bar(cx-92,cy-6,cx+92,cy-6);
  [-1,1].forEach(k=>{ s+=`<rect x="${cx+k*92-7}" y="${cy-19}" width="14" height="13" rx="2" class="v-box"/><ellipse cx="${cx+k*92}" cy="${cy-23}" rx="36" ry="4.5" class="v-box"/>`; });
  s+=`<rect x="${cx-32}" y="${cy-15}" width="64" height="28" rx="8" class="v-body"/>`;
  s+=L(cx-20,cy+13,cx-32,cy+36)+L(cx+20,cy+13,cx+32,cy+36)+L(cx-42,cy+36,cx-22,cy+36)+L(cx+22,cy+36,cx+42,cy+36);
  return s; }
/* pompe de relevage : puisard, pompe et moteur, refoulement avec manomètre et débitmètre, alimentation électrique ; o.lab = [[x, y, texte, classe, ancrage]] */
function f2_sm_pompe(o){
  let s=ground(130,392,128)+L(8,128,40,128)+L(40,128,40,214)+L(40,214,130,214)+L(130,214,130,128);
  let w="M44 170"; for(let x=44;x<124;x+=12) w+=` Q${x+3} 166 ${x+6} 170 Q${x+9} 174 ${x+12} 170`; s+=`<path d="${w}" class="v-thin"/>`+T(64,200,"eau","v-cap","middle");
  s+=`<polyline points="86,206 86,100 156,100" class="v-vec"/>`;
  s+=`<rect x="158" y="120" width="96" height="8" class="v-body"/><circle cx="176" cy="100" r="20" class="v-box"/><circle cx="176" cy="100" r="6" class="v-piv"/>`;
  s+=`<rect x="198" y="88" width="54" height="24" rx="5" class="v-body"/>`+f2_sm_M(225,100,9)+L(196,100,198,100,"v-ink");
  s+=`<polyline points="176,80 176,36 368,36" class="v-vec" marker-end="url(#m-k)"/>`;
  s+=L(222,36,222,24)+`<circle cx="222" cy="15" r="9" class="v-box"/>`+L(222,15,227,10,"v-thin");
  s+=`<rect x="282" y="27" width="34" height="18" rx="2" class="v-box"/>`+T(299,40,"Q","v-lab s","middle");
  s+=L(252,100,298,100,"v-el")+`<rect x="298" y="88" width="26" height="24" rx="3" class="v-box"/>`+T(311,105,"W","v-lab s","middle")+L(324,100,386,100,"v-el")+T(364,116,"réseau","v-cap","middle");
  (o.lab||[]).forEach(([x,y,t,c,a])=>{ s+=T(x,y,t,c||"v-cap",a||"start"); });
  return svg(222,s,o.alt||"Pompe de relevage : puisard, pompe et moteur, refoulement avec manomètre et débitmètre");
}
/* motoréducteur et son effecteur en ligne : alimentation, moteur, réducteur, effecteur (treuil, portail ou tapis) ;
   o.mot / o.red / o.eff : lignes d'étiquette (au-dessus du moteur, sous le réducteur, sur l'effecteur), o.I : courant (sous l'alimentation) */
function f2_sm_chaineM(o){
  const lines=(x,y,ls,dir)=>(Array.isArray(ls)?ls:[ls]).map((t,i,a)=>T(x,dir<0?y-(a.length-1-i)*14:y+i*14,t,/\?/.test(t)?"v-lab c s":"v-cap","middle")).join("");
  let s=`<rect x="6" y="74" width="50" height="34" rx="4" class="v-box"/>`+T(31,95,"alim.","v-sm","middle")+L(56,91,90,91,"v-el");
  if(o.I) s+=L(62,102,86,102,"v-t","c")+T(31,128,o.I,"v-lab c s","middle");
  s+=`<rect x="90" y="72" width="62" height="38" rx="6" class="v-body"/>`+f2_sm_M(121,91,10)+L(152,91,170,91,"v-ink");
  s+=`<rect x="170" y="66" width="52" height="50" rx="4" class="v-box"/>`+f2_sm_Rd(180,91,6,12)+L(222,91,244,91,"v-ink");
  let ey=0;
  if(o.eff==="treuil"){ s+=L(250,14,384,14)+[262,276,290,304,318,332,346,360,374].map(x=>L(x,14,x-10,4,"v-hatch")).join("")+L(268,14,268,67,"v-thin");
    s+=`<circle cx="268" cy="91" r="24" class="v-wheel"/>`+piv(268,91)+L(244,91,244,180,"v-ink")+`<rect x="222" y="180" width="44" height="34" rx="2" class="v-block"/>`+T(244,232,"charge","v-cap","middle"); ey=1; }
  else if(o.eff==="portail"){ s+=f2_sm_gear(262,91,14,11); let d=""; for(let x=246;x<=388;x+=7) d+=`M${x} 109 L${x+1.5} 105 L${x+4} 105 L${x+5.5} 109 `;
    s+=`<rect x="240" y="109" width="156" height="7" class="v-body"/><path d="${d}" class="v-thin"/><rect x="240" y="116" width="156" height="78" class="v-box"/>`+[258,276,294,312,330,348,366,384].map(x=>L(x,116,x,194,"v-thin")).join("")+T(318,212,"vantail","v-cap","middle"); }
  else { s+=`<circle cx="266" cy="91" r="22" class="v-wheel"/>`+piv(266,91)+`<circle cx="372" cy="91" r="22" class="v-wheel"/>`+piv(372,91)+L(266,69,372,69)+L(266,113,372,113)+`<rect x="298" y="37" width="44" height="32" rx="2" class="v-block"/>`+T(319,134,"tapis","v-cap","middle"); }
  if(o.mot) s+=lines(121,60,o.mot,-1);
  if(o.red) s+=lines(196,134,o.red,1);
  if(o.eff2) s+=(Array.isArray(o.eff2)?o.eff2:[o.eff2]).map((t,i)=>T(394,(o.eff==="treuil"?30:o.eff==="portail"?24:154)+i*14,t,/\?/.test(t)?"v-lab c s":"v-cap","end")).join("");
  return svg(ey?240:220,s,o.alt||"Alimentation, moteur, réducteur et effecteur");
}
/* vélo à assistance électrique : moteur dans le moyeu arrière, batterie sur le tube diagonal (géométrie seule) ; o.sac : sacoche ajoutée */
function f2_sm_gVelo(o){
  o=o||{};
  let s=ground(14,316,176)+`<circle cx="70" cy="132" r="42" class="v-wheel"/><circle cx="250" cy="132" r="42" class="v-wheel"/>`;
  s+=`<circle cx="70" cy="132" r="11" class="v-body"/>`+T(70,136.5,"M","v-sm","middle")+piv(250,132);
  s+=`<polyline points="70,132 150,136 128,66 70,132" class="v-ink"/>`+L(128,66,222,62)+L(150,136,222,62)+L(222,62,250,132)+L(222,62,218,46)+L(206,46,230,46)+L(128,66,124,54)+L(112,52,140,52);
  s+=`<g transform="rotate(-45.4 186 99)"><rect x="160" y="91" width="52" height="16" rx="4" class="v-box"/></g>`;
  if(o.sac) s+=L(70,96,118,92,"v-thin")+`<rect x="48" y="64" width="70" height="30" rx="4" class="v-boxq"/>`;
  return s; }
/* ventilateur sur pied (géométrie seule, environ 120 × 150) */
function f2_sm_gVentilo(){
  let s=`<circle cx="60" cy="58" r="50" class="v-thin"/><circle cx="60" cy="58" r="44" class="v-thin"/>`;
  [90,210,330].forEach(a=>{ const p=f2_sm_pol([60,58],30,a); s+=`<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="18" ry="9" transform="rotate(${(-a).toFixed(0)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})" class="v-box"/>`; });
  s+=`<circle cx="60" cy="58" r="9" class="v-body"/>`+L(60,108,60,140)+`<rect x="30" y="140" width="60" height="8" rx="3" class="v-body"/>`;
  return s; }
/* deux simulations du même système, une par ligne : alimentation (batterie) puis objet en vignette et vitesse obtenue ;
   o.g : géométrie de l'objet, o.bb = [x, y, l, h] son cadre, o.rows = [{t, U, lv, v, q}] */
function f2_sm_deuxU(o){
  const [bx,by,bw,bh]=o.bb, k=Math.min(196/bw,74/bh);
  let s=L(6,112,394,112,"v-dash");
  o.rows.forEach((r,i)=>{ const y0=i*112;
    s+=T(8,y0+18,r.t,"v-smb")+f2_sm_bat(20,y0+40,46,30,r.lv)+T(43,y0+90,r.U,"v-lab s","middle")+L(66,y0+55,92,y0+55,"v-el","a");
    s+=f2_sm_sc(96-bx*k+(196-bw*k)/2,y0+28-by*k+(74-bh*k)/2,k,o.g);
    s+=f2_sm_tag(340,y0+62,r.v,r.q?"v-lab c s":"v-lab s"); });
  return svg(224,s,o.alt||"Deux simulations du même système sous deux tensions d'alimentation");
}
/* dépassement autorisé : objet à sa consigne (trait plein) et position extrême autorisée (pointillés) ; o.k = "bras" | "axe" | "drone" */
function f2_sm_depas(o){
  let s="";
  if(o.k==="bras"){ const C=[200,170], Lb=128, a=o.th, b=o.th+24, P=f2_sm_pol(C,Lb,a), Q=f2_sm_pol(C,Lb,b);
    s+=ground(110,290,214)+`<rect x="182" y="170" width="36" height="44" rx="3" class="v-body"/>`+L(C[0],C[1],C[0]+150,C[1],"v-dash");
    s+=L(C[0],C[1],Q[0],Q[1],"v-dash")+`<circle cx="${Q[0].toFixed(1)}" cy="${Q[1].toFixed(1)}" r="7" class="v-boxq"/>`;
    s+=bar(C[0],C[1],P[0],P[1])+`<circle cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="7" class="v-box"/>`+piv(C[0],C[1]);
    s+=f2_sm_arc(C,34,0,a,"v-cote")+T(f2_sm_pol(C,46,a/2)[0],f2_sm_pol(C,46,a/2)[1]+4,"θ","v-lab s","middle");
    s+=T(P[0]+14,P[1]-2,"consigne :","v-cap")+T(P[0]+14,P[1]+12,`θ = ${o.X} °`,"v-cap");
    if(b<=120) s+=T(Q[0]-14,Q[1]-2,"maximum","v-lab c s","end")+T(Q[0]-14,Q[1]+12,"autorisé : ?","v-lab c s","end");
    else s+=T(Q[0],Q[1]+24,"maximum","v-lab c s","middle")+T(Q[0],Q[1]+38,"autorisé : ?","v-lab c s","middle"); }
  else if(o.k==="axe"){ const X0=40, sc=200/o.X, xc=X0+o.X*sc, xg=xc+70;
    s+=`<rect x="20" y="132" width="360" height="12" rx="2" class="v-body"/>`+ground(20,380,170)+L(30,144,30,170)+L(370,144,370,170);
    s+=`<rect x="${xg-24}" y="96" width="48" height="36" rx="3" class="v-boxq"/>`+`<rect x="${xc-24}" y="96" width="48" height="36" rx="3" class="v-block"/>`;
    s+=L(X0,92,X0,140,"v-dash")+T(X0,86,"x = 0","v-cap","middle")+L(xc,60,xc,96,"v-dash")+L(xg,30,xg,96,"v-dash");
    s+=`<line x1="${X0}" y1="70" x2="${xc}" y2="70" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((X0+xc)/2,64,`consigne : x = ${o.X} mm`,"v-cap","middle");
    s+=`<line x1="${X0}" y1="40" x2="${xg}" y2="40" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((X0+xg)/2,34,"maximum autorisé : ?","v-lab c s","middle"); }
  else { s+=ground(20,390,214)+f2_sm_gDrone(150,124)+L(20,124,330,124,"v-dash");
    s+=L(58,46,242,46,"v-dash")+`<rect x="118" y="32" width="64" height="26" rx="8" class="v-boxq"/>`+[58,242].map(x=>`<ellipse cx="${x}" cy="40" rx="30" ry="4" class="v-dash"/>`).join("")+L(272,46,366,46,"v-dash");
    s+=`<line x1="330" y1="214" x2="330" y2="124" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(324,166,"consigne :","v-cap","end")+T(324,180,`z = ${o.X} m`,"v-cap","end");
    s+=`<line x1="366" y1="214" x2="366" y2="46" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(358,72,"maximum","v-lab c s","end")+T(358,86,"autorisé : ?","v-lab c s","end"); }
  s+=T(8,16,`Exigence : dépassement inférieur à ${o.D} %`,"v-cap");
  return svg(o.k==="axe"?180:224,s,"Position de consigne et position extrême autorisée");
}
/* système réel (à gauche) et son modèle (à droite) pour une hypothèse simplificatrice ; o.k = route, reduc, batt, colis, guid */
function f2_sm_reelModele(o){
  let s=L(200,6,200,192,"v-dash")+T(100,18,"Système réel","v-smb","middle")+T(300,18,"Modèle","v-smb","middle");
  const two=(g,bb,k,dy)=>[0,200].map(x0=>f2_sm_sc(x0+100-(bb[0]+bb[2]/2)*k,(dy||40)-bb[1]*k,k,g));
  if(o.k==="route"){ const g=f2_sm_gVehicule({nodrive:1}), k=0.42, X=(x0,x)=>x0+x*k, Y=y=>40+(y-74)*k;
    [[26,1],[218,0]].forEach(([x0,re])=>{ s+=f2_sm_sc(x0,40-74*k,k,g)+L(X(x0,170),30,X(x0,80),30,"v-f","f")+T(X(x0,176),34,"v","v-lab s");
      if(re){ s+=L(X(x0,-36),Y(122),X(x0,18),Y(122),"v-t","c")+T(4,Y(104),"traînée","v-cap");
        [90,262].forEach(x=>{ s+=L(X(x0,x)-10,Y(186),X(x0,x)+16,Y(186),"v-t","c"); }); s+=T(100,148,"résistance au roulement","v-cap","middle")+T(100,164,"et traînée de l'air","v-cap","middle"); }
      else s+=T(300,148,"ni résistance au roulement","v-cap","middle")+T(300,164,"ni traînée de l'air","v-cap","middle"); }); }
  else if(o.k==="reduc"){ [0,200].forEach((x0,i)=>{ s+=L(x0+20,96,x0+60,96,"v-ink")+`<rect x="${x0+60}" y="66" width="80" height="60" rx="4" class="v-box"/>`+f2_sm_Rd(x0+76,96,9,18)+L(x0+140,96,x0+180,96,"v-ink");
      s+=T(x0+36,88,"moteur","v-cap","middle")+T(x0+164,88,"sortie","v-cap","middle");
      if(i===0){ [84,100,116].forEach(x=>{ s+=`<path d="M${x0+x} 60 q4 -6 0 -12 q-4 -6 0 -12" class="v-t"/>`; }); s+=T(x0+100,150,"pertes : η < 1","v-lab c s","middle"); }
      else s+=T(x0+100,150,"η = 1","v-lab s","middle"); }); }
  else if(o.k==="batt"){ [0,200].forEach((x0,i)=>{ const cx=x0+46;
      s+=`<circle cx="${cx}" cy="100" r="16" class="v-box"/>`+L(cx,84,cx,116,"v-thin")+T(cx-22,104,"E","v-lab s","end");
      s+=L(cx,84,cx,56)+L(cx,116,cx,150)+L(cx,150,x0+150,150);
      if(i===0) s+=L(cx,56,cx+24,56)+`<rect x="${cx+24}" y="49" width="34" height="14" class="v-box"/>`+T(cx+41,44,"r","v-lab s","middle")+L(cx+58,56,x0+150,56);
      else s+=L(cx,56,x0+150,56);
      s+=`<rect x="${x0+150}" y="70" width="40" height="60" rx="3" class="v-box"/>`+multi(x0+170,96,["varia-","teur"],"v-sm","middle",12)+L(x0+150,56,x0+150,70)+L(x0+150,130,x0+150,150);
      s+=L(x0+132,140,x0+132,66,"v-el","a")+T(x0+128,108,"U","v-lab a s","end")+L(x0+96,56,x0+118,56,"v-t","c")+T(x0+107,48,"I","v-lab c s","middle");
      s+=T(x0+100,178,i?"source parfaite":"résistance interne r",i?"v-cap":"v-lab c s","middle"); }); }
  else if(o.k==="colis"){ const k=0.62, a=f2_sm_sc(100-140*k,40-12*k,k,f2_sm_gTapis({colis:2})), b=f2_sm_sc(300-140*k,40-12*k,k,f2_sm_gTapis({colis:0})); s+=a+b+T(100,178,"tapis chargé de colis","v-cap","middle")+T(300,178,"tapis à vide","v-cap","middle"); }
  else { const k=0.7, X=(x0,x)=>x0+100-115*k+x*k, Y=y=>36-18*k+y*k;
    [0,200].forEach(x0=>{ s+=f2_sm_sc(x0+100-115*k,36-18*k,k,f2_sm_gPortail())+L(X(x0,40),Y(30)-8,X(x0,120),Y(30)-8,"v-f","f"); });
    [36,116].forEach(x=>{ s+=L(X(0,x)+6,Y(184),X(0,x)-20,Y(184),"v-t","c"); });
    s+=T(100,170,"frottements","v-lab c s","middle")+T(100,184,"dans les guidages","v-lab c s","middle")+T(300,170,"aucun frottement","v-cap","middle"); }
  return svg(194,s,"Système réel et modèle simplifié");
}
/* drone chargé : poussée des hélices, charge suspendue ; o.ch : texte de la charge, o.chq : charge cherchée */
function f2_sm_drone(o){
  const cw=f2_sm_len(o.ch)*7.6+18;
  let s=f2_sm_gDrone(132,92)+L(132,105,132,140,"v-thin")+`<rect x="${(132-cw/2).toFixed(1)}" y="140" width="${cw.toFixed(1)}" height="30" rx="3" class="${o.chq?"v-boxq":"v-block"}"/>`+T(132,160,o.ch,o.chq?"v-lab c s":"v-lab s","middle");
  [40,224].forEach(x=>{ s+=L(x,62,x,20,"v-f","f")+T(x+8,30,"T","v-lab"); });
  s+=f2_sm_tag(132,72,o.m)+ground(10,262,212);
  s+=f2_sm_col(276,[[null,"4 hélices",44],[null,"poussée maxi :",64],[null,`${o.T} N chacune`,78],[null,"vol stationnaire :",104],[null,`T ≤ ${o.fr} % du maxi`,118]]);
  if(o.note) s+=o.note.map((t,i)=>T(276,152+i*15,t,/\?/.test(t)?"v-lab c s":"v-cap")).join("");
  return svg(222,s,"Drone quadrirotor en vol stationnaire avec une charge suspendue");
}
/* moteur entraînant une machine par un arbre : couple C et fréquence de rotation N */
function f2_sm_arbre(o){
  let s=`<rect x="40" y="66" width="120" height="68" rx="8" class="v-body"/>`+[80,92,104,116].map(y=>L(52,y,104,y,"v-hatch")).join("")+f2_sm_M(132,100,12)+`<rect x="160" y="88" width="8" height="24" class="v-box"/>`;
  s+=L(168,100,300,100,"v-vec")+`<rect x="300" y="62" width="82" height="76" rx="4" class="v-box"/>`+T(341,104,"machine","v-sm","middle");
  s+=`<path d="M236 80 A10 22 0 1 1 226 120" class="v-n" marker-end="url(#m-a)"/>`+T(232,58,o.C,"v-lab a s","middle")+T(232,154,o.N,"v-lab s","middle");
  s+=ground(20,390,170)+`<rect x="44" y="134" width="112" height="36" class="v-box"/><rect x="304" y="138" width="74" height="32" class="v-box"/>`;
  return svg(196,s,"Moteur entraînant une machine par un arbre");
}
/* vélo à assistance électrique : masse, sacoche ajoutée, notes en haut à droite */
function f2_sm_velo(o){
  let s=f2_sm_gVelo(o);
  if(o.sac) s+=T(83,84,o.sac,"v-lab c s","middle");
  if(o.m) s+=T(8,20,o.m,"v-cap");
  if(o.v) s+=L(170,196,250,196,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(256,200,o.v,o.vq?"v-lab c s":"v-lab s");
  if(o.note) s+=o.note.map((t,i)=>T(392,20+i*15,t,/\?/.test(t)?"v-lab c s":"v-cap","end")).join("");
  return svg(o.v?206:190,s,o.alt||"Vélo à assistance électrique : moteur dans le moyeu arrière, batterie sur le cadre");
}
/* méthode d'un élève : instant où la sortie atteint 5 % de sa valeur finale (réponse en % de la valeur finale) */
function f2_sm_eleve5(){
  const z=0.7, tmax=2, wn=7/tmax, f=fx_mod_so(100,z,wn), A=f2_sm_axes({tmax,ymax:120,yl:"sortie (% de la valeur finale)"});
  let t1=0; for(let i=0;i<=4000;i++){ const t=tmax*i/4000; if(f(t)>=5){ t1=t; break; } }
  const x=A.X(t1), y=A.Y(5);
  return svg(244,A.s+A.curve(f)+L(A.X0,y,A.X0+A.W,y,"v-dash")+T(A.X0+A.W-2,y-5,"5 % de la valeur finale","v-cap","end")+L(x,y,x,A.Y0,"v-t")+`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" class="v-dot"/>`
    +L(x+5,y-8,150,A.Y(48),"v-thin")+T(154,A.Y(48)+4,"instant relevé par l'élève","v-lab c s"),"Réponse simulée et instant relevé par l'élève");
}
/* =====================================================================
   1. MODÈLE MULTIPHYSIQUE — simu-modele
   ===================================================================== */
const MS=[
  {n:"véhicule électrique",de:"d'un véhicule électrique",b:["Batterie","Hacheur","Moteur CC","Réducteur","Roue","Masse du véhicule"],lk:["el","el","rot","rot","tr"],capt:"capteur de vitesse",lc:"le capteur de vitesse",red:3,ch:5},
  {n:"ascenseur",de:"d'un ascenseur",b:["Réseau 400 V","Variateur","Moteur asynchrone","Réducteur","Poulie et câble","Cabine et contrepoids"],lk:["el","el","rot","rot","tr"],capt:"codeur",lc:"le codeur",red:3,ch:5},
  {n:"portail coulissant",de:"d'un portail coulissant",b:["Batterie 24 V","Pont en H","Moteur CC","Réducteur","Pignon-crémaillère","Vantail"],lk:["el","el","rot","rot","tr"],capt:"codeur",lc:"le codeur",red:3,ch:5},
  {n:"drone",de:"d'un drone",b:["Batterie LiPo","Variateur (ESC)","Moteur brushless","Hélice","Masse du drone"],lk:["el","el","rot","tr"],capt:"altimètre",lc:"l'altimètre",red:-1,ch:4},
  {n:"pompe de relevage",de:"d'une pompe de relevage",b:["Réseau 230 V","Variateur","Moteur asynchrone","Pompe centrifuge","Circuit d'eau"],lk:["el","el","rot","hy"],capt:"capteur de pression",lc:"le capteur de pression",red:-1,ch:-1},
  {n:"tapis roulant",de:"d'un tapis roulant",b:["Réseau 230 V","Variateur","Moteur asynchrone","Réducteur","Tambour","Tapis et colis"],lk:["el","el","rot","rot","tr"],capt:"capteur de vitesse",lc:"le capteur de vitesse",red:3,ch:5},
  {n:"volet roulant",de:"d'un volet roulant",b:["Secteur 230 V","Relais","Moteur","Réducteur","Tube d'enroulement","Tablier"],lk:["el","el","rot","rot","tr"],capt:"codeur",lc:"le codeur",red:3,ch:5},
  {n:"vélo à assistance électrique",de:"d'un vélo à assistance électrique",b:["Batterie 36 V","Contrôleur","Moteur brushless","Réducteur","Roue","Vélo et cycliste"],lk:["el","el","rot","rot","tr"],capt:"capteur de vitesse",lc:"le capteur de vitesse",red:3,ch:5}
];
const LKG={el:"Une tension et un courant",rot:"Un couple et une vitesse angulaire",tr:"Une force et une vitesse linéaire",hy:"Une pression et un débit"};
const LKN={el:"électrique",rot:"mécanique de rotation",tr:"mécanique de translation",hy:"hydraulique"};
const LKU={el:"U (V) et I (A)",rot:"C (N·m) et ω (rad/s)",tr:"F (N) et v (m/s)",hy:"p (Pa) et Q (m³/s)"};
const MC=[
  {s:"la vitesse d'un véhicule électrique",yl:"v (m/s)",u:"m/s",vf:[1.5,2,2.5,3],tau:[0.4,0.5,0.6,0.8]},
  {s:"la vitesse d'un tapis roulant",yl:"v (m/s)",u:"m/s",vf:[0.4,0.5,0.6,0.8],tau:[0.2,0.3,0.4]},
  {s:"la vitesse de rotation du moteur d'une pompe",yl:"ω (rad/s)",u:"rad/s",vf:[150,200,250,300],tau:[0.3,0.5,0.6]},
  {s:"la vitesse de montée d'un drone",yl:"v (m/s)",u:"m/s",vf:[1.5,2,2.5,3],tau:[0.3,0.4,0.5]},
  {s:"la vitesse de la cabine d'un ascenseur",yl:"v (m/s)",u:"m/s",vf:[0.6,0.8,1,1.2],tau:[0.5,0.6,0.8]},
  {s:"la vitesse d'un vantail de portail coulissant",yl:"v (m/s)",u:"m/s",vf:[0.15,0.2,0.25,0.3],tau:[0.3,0.4,0.5]}
];
const MC2=[
  {s:"la position angulaire d'un bras de robot",yl:"θ (°)",u:"°",yf:[60,90,120]},
  {s:"la position d'un chariot d'axe linéaire",yl:"x (mm)",u:"mm",yf:[100,150,200]},
  {s:"la vitesse de rotation d'un moteur asservi",yl:"ω (rad/s)",u:"rad/s",yf:[100,150,200]},
  {s:"l'altitude d'un drone",yl:"z (m)",u:"m",yf:[5,10,20]}
];
/* réponse du 2e ordre étiquetée (valeur finale et maximum) */
function mSecond(){
  const C=rnd(MC2), yf=rnd(C.yf), z=rnd([0.35,0.45,0.55,0.65]), tmax=rnd([1,2,4]), wn=7/(z*tmax);
  const D=Math.exp(-Math.PI*z/Math.sqrt(1-z*z)), ymx=Number((yf*(1+D)).toPrecision(3)), f=fx_mod_so(yf,z,wn);
  const t5=fx_mod_t5(f,yf,tmax), Dl=(ymx-yf)/yf*100;
  const fig=fx_mod_plot({tmax,ymax:fx_mod_up(1.12*ymx),yl:C.yl,curves:[{f}],hl:[{y:yf,lab:`valeur finale : ${nf(yf)} ${C.u}`,dy:15},{y:ymx,lab:`maximum : ${nf(ymx,2)} ${C.u}`}]});
  return {C,yf,ymx,D:Dl,t5,fig,tmax};
}
const SM1=[
  /* rôle d'un bloc */
  ()=>{ const S=rnd(MS); const A=[
      ["fournit l'énergie au système",0,"c'est la source (fonction alimenter) : toute l'énergie qui circule vers l'aval en provient."],
      ["module l'énergie électrique selon l'ordre de la commande",1,"il reçoit l'ordre de la commande (lien d'information) et dose l'énergie envoyée au moteur."],
      ["convertit l'énergie électrique en énergie mécanique",2,"il reçoit une tension et un courant et fournit un couple et une vitesse de rotation."]];
    if(S.red>=0) A.push(["adapte le couple et la vitesse de rotation entre le moteur et l'effecteur",S.red,"il transmet l'énergie mécanique en réduisant la vitesse et en augmentant le couple."]);
    if(S.ch>=0) A.push(["porte la masse (ou l'inertie) à mettre en mouvement",S.ch,"c'est dans ce bloc qu'on renseigne la masse : elle fixe la difficulté à accélérer."]);
    const [t,k,e]=rnd(A), ok=S.b[k];
    return {fig:fx_mod_modele(S),q:`Modèle multiphysique ${S.de} : quel bloc ${t} ?`,type:"ch",...mc(esc(ok),pick(S.b.filter(x=>x!==ok),3).map(esc)),expl:`${B(esc(ok))} : ${e}`}; },
  /* grandeurs portées par un lien */
  ()=>{ const S=rnd(MS), i=ri(0,S.lk.length-1), k=S.lk[i], ok=LKG[k];
    const all=[...Object.values(LKG),"Une information (signal)"];
    return {fig:fx_mod_modele({...S,num:{[i]:"1"}}),q:`Quelles grandeurs circulent sur le lien ① entre « ${esc(S.b[i])} » et « ${esc(S.b[i+1])} » ?`,type:"ch",...mc(ok,pick(all.filter(x=>x!==ok),3)),
      expl:`C'est un lien ${LKN[k]} : ${F(LKU[k])}. Dans un modèle multiphysique, le produit de ces deux grandeurs est la puissance qui transite.`}; },
  /* rôle du capteur */
  ()=>{ const S=rnd(MS);
    const m=mc("Mesurer la grandeur de sortie pour que la commande la compare à la consigne",["Fournir un complément d'énergie au moteur","Représenter les pertes mécaniques du système","Régler le rapport de réduction pendant le mouvement"]);
    return {fig:fx_mod_modele(S),q:`Dans ce modèle ${S.de}, à quoi sert ${esc(S.lc)} relié à la commande par un lien d'information ?`,type:"ch",...m,
      expl:"Le capteur renvoie la mesure de la grandeur de sortie à la commande, qui la compare à la consigne : c'est une boucle fermée (asservissement). Ce lien transporte une information, pas de l'énergie."}; },
  /* lire la valeur finale */
  ()=>{ const C=rnd(MC), vf=rnd(C.vf), tau=rnd(C.tau);
    return {fig:fx_mod_c1(C.yl,vf,tau),q:`Cette courbe simule ${C.s} au démarrage. Quelle valeur atteint-elle en régime permanent ?`,type:"num",ans:vf,tolR:0.04,unit:C.u,
      expl:`La courbe se stabilise sur une asymptote horizontale : la valeur finale vaut ${F(`${s3(vf)} ${C.u}`)}.`}; },
  /* lire le temps de réponse à 5 % */
  ()=>{ const C=rnd(MC), vf=rnd(C.vf), tau=rnd(C.tau), t5=3*tau;
    return {fig:fx_mod_c1(C.yl,vf,tau,{hl:[{y:0.95*vf,lab:"95 % de la valeur finale",dy:15}]}),q:`Simulation de ${C.s} : lis le temps de réponse à 5 %.`,type:"num",ans:t5,tolR:0.1,unit:"s",
      expl:`On lit l'instant où la courbe coupe le trait « 95 % » ; sans dépassement, elle reste ensuite dans la bande ± 5 % : ${F(`t5% ≈ ${s3(t5)} s`)}.`}; },
  /* repères sur une réponse simulée : temps de réponse à 5 %, calcul du dépassement, valeur finale */
  ()=>{ const k=ri(0,2), R=n=>CIRC[n-1], num=shuffle([1,2,3]);
    if(k===1){ const r=mSecond(), a=nf(r.ymx,2), b=nf(r.yf), ok=`${FRAC(`${a} − ${b}`,b)} × 100`;
      return {fig:r.fig,q:`Quel calcul donne le dépassement relatif de cette réponse simulée de ${r.C.s}, en % ?`,type:"ch",...mc(ok,[`${FRAC(`${a} − ${b}`,a)} × 100`,`${FRAC(a,b)} × 100`,`${FRAC(`${b} − 0`,b)} × 100`]),
        expl:`Le dépassement se rapporte toujours à la valeur finale : D = ${FRAC("maximum − valeur finale","valeur finale")} × 100 = ${ok} ≈ ${s3(r.D)} %.`}; }
    const C=rnd(MC2), yf=rnd(C.yf), z=rnd([0.3,0.35,0.4]), tmax=rnd([1,2,4]);
    if(k===0){ const f1=fx_mod_so(1,z,1); let t5u=0; for(let i=0;i<=24000;i++){ const t=30*i/24000; if(Math.abs(f1(t)-1)>0.05) t5u=t; }
      const wn=t5u/(0.72*tmax), f=fx_mod_so(yf,z,wn), tpk=Math.PI/(wn*Math.sqrt(1-z*z)), t5=fx_mod_t5(f,yf,tmax);
      let t95=0; for(let i=0;i<=6000;i++){ const t=tmax*i/6000; if(f(t)>=0.95*yf){ t95=t; break; } }
      const fig=f2_sm_reperes({tmax,ymax:fx_mod_up(1.12*f(tpk)),yl:C.yl,f,yf,band:true,tx:[t95,tpk,t5].map((t,i)=>({t,n:num[i]})),alt:"Réponse simulée, bande de ± 5 % et trois instants repérés"});
      return {fig,q:`Quel repère indique le temps de réponse à 5 % de cette réponse simulée de ${C.s} ?`,type:"ch",ch:[1,2,3].map(n=>`Repère ${R(n)}`),ok:num[2]-1,
        expl:`Le temps de réponse à 5 % est l'instant à partir duquel la sortie reste dans la bande ± 5 % autour de sa valeur finale : ${B(`repère ${R(num[2])}`)}. Au repère ${R(num[0])}, la sortie entre dans la bande pour la première fois mais en ressort à cause du dépassement ; le repère ${R(num[1])} est l'instant du maximum.`}; }
    const wn=4/(z*tmax), f=fx_mod_so(yf,z,wn), tpk=Math.PI/(wn*Math.sqrt(1-z*z)), ymx=f(tpk);
    let tr=0; for(let i=0;i<=6000;i++){ const t=tmax*i/6000; if(f(t)>=0.55*yf){ tr=t; break; } }
    const pts=[{t:tr,y:f(tr),dx:-18,dy:0},{t:tpk,y:ymx,dx:0,dy:-18},{t:0.92*tmax,y:f(0.92*tmax),dx:0,dy:-18}].map((p,i)=>({...p,n:num[i]}));
    return {fig:f2_sm_reperes({tmax,ymax:fx_mod_up(1.12*ymx),yl:C.yl,f,yf,pts,alt:"Réponse simulée avec trois points repérés"}),q:`Quel point indique la valeur finale de cette réponse simulée de ${C.s} ?`,type:"ch",ch:[1,2,3].map(n=>`Point ${R(n)}`),ok:num[2]-1,
      expl:`La valeur finale est la valeur atteinte en régime permanent, quand la sortie ne varie plus (asymptote horizontale) : ${B(`point ${R(num[2])}`)}. Le point ${R(num[1])} est le maximum, atteint pendant le régime transitoire ; au point ${R(num[0])}, la sortie varie encore.`}; },
  /* dépassement à partir d'une courbe étiquetée */
  ()=>{ const r=mSecond();
    return {fig:r.fig,q:`Réponse simulée de ${r.C.s} à un échelon de consigne. Calcule le dépassement relatif, en %.`,type:"num",ans:r.D,tolR:0.03,tolA:0.1,unit:"%",
      expl:`D = (max − finale) / finale × 100 = (${nf(r.ymx,2)} − ${nf(r.yf)}) / ${nf(r.yf)} × 100 = ${F(`${s3(r.D)} %`)}.`}; },
  /* puissance transportée par un lien */
  ()=>{ const c=rnd([
      ()=>{ const U=rnd([12,24,36,48]), I=rnd([1.5,2.5,4,6.5]); return {nat:"électrique",k:"el",ab:rnd([["Batterie","Hacheur"],["Hacheur","Moteur CC"]]),e:`U = ${U} V`,fl:`I = ${nf(I,1)} A`,g:`U = ${U} V et I = ${nf(I,1)} A`,P:U*I,f:`P = U·I = ${U} × ${nf(I,1)}`}; },
      ()=>{ const C=rnd([0.4,1.5,2.5,12]), w=rnd([80,150,220,314]); return {nat:"mécanique de rotation",k:"rot",ab:rnd([["Moteur","Réducteur"],["Moteur","Pompe"]]),e:`C = ${nf(C,1)} N·m`,fl:`ω = ${w} rad/s`,g:`C = ${nf(C,1)} N·m et ω = ${w} rad/s`,P:C*w,f:`P = C·ω = ${nf(C,1)} × ${w}`}; },
      ()=>{ const Fv=rnd([120,350,800,1500]), v=rnd([0.5,1.2,2,3.5]); return {nat:"mécanique de translation",k:"tr",ab:rnd([["Roue","Masse du véhicule"],["Poulie et câble","Cabine"]]),e:`F = ${Fv} N`,fl:`v = ${nf(v,1)} m/s`,g:`F = ${Fv} N et v = ${nf(v,1)} m/s`,P:Fv*v,f:`P = F·v = ${Fv} × ${nf(v,1)}`}; }])();
    return {fig:f2_sm_lien({a:c.ab[0],b:c.ab[1],k:c.k,e:c.e,f:c.fl}),q:`Dans un modèle multiphysique, un lien ${c.nat} transporte ${c.g}. Quelle puissance transite par ce lien ?`,type:"num",ans:c.P,tolR:0.02,unit:"W",
      expl:`Sur un lien de puissance, le produit des deux grandeurs donne la puissance : ${F(`${c.f} = ${s3(c.P)} W`)}.`}; },
  /* écart relatif, référence = mesure */
  ()=>{ const c=rnd([{g:"la vitesse finale d'un tapis roulant",u:"m/s",sim:[0.52,0.6,0.75],d:2,k:"v",tau:0.4},{g:"le temps de réponse à 5 % d'un portail",u:"s",sim:[1.8,2.4,3.2],d:2,k:"t5"},{g:"le courant absorbé par le moteur d'un drone",u:"A",sim:[8.5,12,15.5],d:1,k:"I",tau:0.15},{g:"la vitesse de montée d'un ascenseur",u:"m/s",sim:[0.8,1,1.25],d:2,k:"v",tau:0.5}]);
    const sim=rnd(c.sim), mes=Math.round(sim*rnd([0.88,0.93,0.96,1.04,1.07,1.12])*10**c.d)/10**c.d, e=Math.abs(sim-mes)/mes*100;
    const fig=c.k==="t5"?f2_sm_simmes({yl:"v (% de la valeur finale)",vs:100,ts:sim/3,vm:100,tz:mes/3,ymax:120,tmax:fx_mod_up(1.6*Math.max(sim,mes)),hl:[{y:95,lab:"95 %"}],vl:[{t:sim,y:95},{t:mes,y:95}],leg:[["sim",`simulation : t5% = ${nf(sim,c.d)} s`],["mes",`mesure : t5% = ${nf(mes,c.d)} s`],["q","écart relatif : ?"]],alt:"Vitesse du vantail : simulation et mesure"})
      :f2_sm_simmes({yl:c.k==="I"?"I (A)":"v (m/s)",vs:sim,ts:c.tau,vm:mes,tz:c.tau*1.12,br:c.k==="I"?0.04:0.018,leg:[["sim",`simulation : ${nf(sim,c.d)} ${c.u}`],["mes",`mesure : ${nf(mes,c.d)} ${c.u}`],["q","écart relatif : ?"]]});
    return {fig,ctx:`Pour ${c.g}, la simulation donne ${nf(sim,c.d)} ${c.u} et la mesure sur le prototype ${nf(mes,c.d)} ${c.u}.`,q:"Calcule l'écart relatif entre simulation et mesure, en prenant la mesure comme référence.",type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",
      expl:`Écart = |simulation − mesure| / mesure × 100 = |${nf(sim,c.d)} − ${nf(mes,c.d)}| / ${nf(mes,c.d)} × 100 = ${F(`${s3(e)} %`)}. Il est toujours positif.`}; },
  /* hypothèse simplificatrice */
  ()=>{ const H=[
      ["Le bloc « Réducteur » ne contient que le rapport de réduction.","Les pertes dans le réducteur sont négligées (rendement égal à 1)"],
      ["Le bloc « Batterie » est une source de tension constante.","La tension de la batterie ne dépend ni du courant ni de l'état de charge"],
      ["Aucun bloc ne représente la résistance au roulement ni la traînée de l'air.","Les efforts résistants à l'avancement sont négligés"],
      ["Le câble de l'ascenseur est modélisé par une liaison rigide.","L'élasticité du câble est négligée"],
      ["Le modèle du drone ne comporte aucune entrée « vent ».","Les perturbations dues au vent sont négligées"],
      ["Le bloc « Moteur CC » ne contient ni frottement ni inertie du rotor.","Les frottements et l'inertie du rotor sont négligés"]];
    const i=ri(0,H.length-1), [d,ok]=H[i], excl=i===2?4:i===4?2:-1;
    const kr=rnd([10,15,20,25]), U=rnd([12,24,48]), MT=rnd([["2 Ω","2 mH","0,8 N·m/A"],["0,5 Ω","0,3 mH","0,05 N·m/A"],["1,2 Ω","1 mH","0,1 N·m/A"]]);
    const fig=[()=>f2_sm_param({ch:["Moteur CC","Réducteur","Roue"],lk:["rot","rot"],i:1,rows:[["Rapport de réduction",`1/${kr}`]]}),
      ()=>f2_sm_param({ch:["Batterie","Hacheur","Moteur CC"],lk:["el","el"],i:0,rows:[["Type de source","tension constante"],["Tension U",`${U} V`]]}),
      ()=>fx_mod_modele(MS[0]),
      ()=>f2_sm_ascenseur({lab:[["pou","poulie d'adhérence"],["cab2",["modèle du câble :","liaison rigide"]],["cp","contrepoids"],["cab","cabine"]]}),
      ()=>fx_mod_modele(MS[3]),
      ()=>f2_sm_param({ch:["Hacheur","Moteur CC","Réducteur"],lk:["el","rot"],i:1,rows:[["Résistance d'induit R",MT[0]],["Inductance L",MT[1]],["Constante de couple k",MT[2]]]})][i]();
    return {fig,ctx:d,q:"Quelle hypothèse simplificatrice ce choix de modélisation traduit-il ?",type:"ch",...mc(ok,pick(H.filter((_,j)=>j!==i&&j!==excl).map(x=>x[1]),3)),
      expl:`${d} Cela revient à dire : ${B(ok.charAt(0).toLowerCase()+ok.slice(1))}. Chaque hypothèse simplifie le modèle mais crée un écart avec le système réel.`}; },
  /* usage et validation d'un modèle, sur une situation */
  ()=>{ const k=ri(0,2);
    if(k===0){ const vr=rnd([0.2,0.25]), cs=shuffle([{v:vr*0.7,t:0.4},{v:vr*1.2,t:0.6},{v:vr*1.5,t:1.1}]), tm=fx_mod_up(5.5), CLS=["v-curve","v-me","v-ink"];
      const fig=fx_mod_plot({tmax:tm,ymax:fx_mod_up(1.25*vr*1.5),yl:"v (m/s)",hl:[{y:vr,lab:`exigence : au moins ${nf(vr,2)} m/s`,dy:15}],
        curves:cs.map((c,i)=>({f:t=>c.v*(1-Math.exp(-t/c.t)),cls:CLS[i],lab:"ABC"[i],lt:tm,lx:10,ly:5,lc:"v-lab"})),alt:"Vitesse du vantail simulée avec trois moteurs candidats"});
      return {fig,ctx:"Pour motoriser un portail, le bureau d'études compare trois moteurs : il simule la vitesse du vantail avec chacun d'eux (courbes A, B et C).",q:"À quoi sert le modèle multiphysique dans cette démarche ?",type:"ch",
        ...mc("À prévoir les performances et à choisir les composants avant de fabriquer un prototype",["À remplacer définitivement tous les essais sur le système réel","À mesurer les performances du système réel","À programmer le microcontrôleur du système"]),
        expl:"Le modèle permet de tester des choix (moteur, réducteur, batterie…) sans construire le système : ici, on voit quel moteur respecte l'exigence de vitesse. Les essais sur le prototype servent ensuite à valider le modèle."}; }
    if(k===1){ const moy=rnd([1.8,2,2.4]), d=rnd([0.04,0.05]), ess=[-0.9,-0.4,0,0.45,0.85].map(o=>moy*(1+o*d));
      const sIn=moy*(1+rnd([-1,1])*d*0.45), sOut=moy*(1+rnd([-1,1])*d*rnd([2,2.4])), A=Math.random()<0.5;
      return {fig:f2_sm_cas({u:"s",cas:A?[{ess,moy,d,sim:sIn},{ess,moy,d,sim:sOut}]:[{ess,moy,d,sim:sOut},{ess,moy,d,sim:sIn}]}),
        ctx:"Temps de réponse d'un portail : cinq essais sur le prototype (points) et leur dispersion (bande), comparés à la valeur simulée (trait) dans deux situations.",
        q:"Dans quel cas les essais ne mettent-ils pas le modèle en défaut ?",type:"ch",ch:["Cas A","Cas B","Dans les deux cas","Dans aucun des deux cas"],ok:A?0:1,
        expl:`Cas ${A?"A":"B"} : la valeur simulée tombe dans la dispersion des essais (écart inférieur à la dispersion), donc ${B("les essais ne mettent pas le modèle en défaut")}. Cas ${A?"B":"A"} : l'écart dépasse la dispersion ; il vient du modèle, qu'il faut améliorer.`}; }
    const sim=rnd([0.8,1,1.2]), mes=Math.round(sim*rnd([0.78,0.82,0.85])*100)/100, e=Math.abs(sim-mes)/mes*100;
    return {fig:f2_sm_simmes({yl:"v (m/s)",vs:sim,ts:0.4,vm:mes,tz:0.5,leg:[["sim",`simulation : ${nf(sim,2)} m/s`],["mes",`mesure : ${nf(mes,2)} m/s`],["",`écart : ${nf(e,0)} %`]],alt:"Vitesse d'un chariot : simulation et mesure"}),
      ctx:`Vitesse d'un chariot : la simulation et la mesure sur le prototype diffèrent de ${nf(e,0)} %, bien plus que la dispersion des essais.`,q:"L'écart entre simulation et mesure est jugé trop grand. Que faut-il faire ?",type:"ch",
      ...mc("Enrichir le modèle (effets négligés) ou recaler ses paramètres",["Refaire la même simulation sans rien changer","Garder la simulation et écarter les mesures","Augmenter la tolérance acceptée sur l'écart"]),
      expl:"On cherche l'origine de l'écart : effet négligé (frottement, pertes…) ou paramètre mal estimé (masse, rendement…), puis on corrige le modèle."}; },
  /* paramètre à renseigner dans un bloc */
  ()=>{ const P=[["Réducteur","Le rapport de réduction"],["Roue","Le rayon de la roue"],["Batterie","La tension nominale et la capacité"],["Masse du véhicule","La masse, en kg"],["Moteur CC","La résistance d'induit et la constante de couple"],["Pignon-crémaillère","Le rayon primitif du pignon"],["Poulie et câble","Le rayon de la poulie"]];
    const i=ri(0,P.length-1), [b,ok]=P[i], S=rnd(MS.filter(m=>m.b.includes(b)));
    return {fig:fx_mod_modele({...S,hl:S.b.indexOf(b),ll:true}),q:`Quel(s) paramètre(s) faut-il renseigner dans le bloc « ${b} » de ce modèle ${S.de} ?`,type:"ch",...mc(ok,pick(P.filter((_,j)=>j!==i).map(x=>x[1]),3)),
      expl:`Le bloc « ${b} » est caractérisé par : ${B(ok.charAt(0).toLowerCase()+ok.slice(1))}. Les autres paramètres appartiennent à d'autres blocs.`}; }
];
const SM2=[
  /* lecture ω puis conversion en tr/min */
  ()=>{ const s=rnd(["du moteur d'une pompe","de la broche d'une perceuse","du moteur d'un ventilateur"]), wf=rnd([150,200,250,300]), tau=rnd([0.3,0.5,0.6]), N=wf*60/(2*Math.PI);
    return {fig:fx_mod_c1("ω (rad/s)",wf,tau),q:`Cette courbe simule le démarrage ${s}. Donne sa vitesse de rotation en régime permanent, en tr/min.`,type:"num",ans:N,tolR:0.04,unit:"tr/min",
      expl:`Lecture : ω = ${wf} rad/s. N = ω × 60 / (2π) = ${wf} × 60 / (2π) = ${F(`${s3(N)} tr/min`)}.`}; },
  /* chaîne de transmission : vitesse linéaire prévue */
  ()=>{ const c=rnd([
      {fg:"veh",le:"le véhicule",o:"roue",R:[0.2,0.25,0.3],k:[8,10,12],N:[2400,3000,3600]},
      {fg:"por",le:"le vantail du portail",o:"pignon engrenant sur la crémaillère",R:[0.02,0.025,0.03],k:[30,40,50],N:[1500,2000,3000]},
      {fg:"asc",le:"la cabine de l'ascenseur",o:"poulie d'adhérence",R:[0.2,0.25,0.32],k:[20,25,30],N:[1450,1500]},
      {fg:"tap",le:"le tapis roulant",o:"tambour",R:[0.05,0.08,0.1],k:[15,20,25],N:[1400,1450]}]);
    const R=rnd(c.R), k=rnd(c.k), N=rnd(c.N), wm=N*2*Math.PI/60, ws=wm/k, v=R*ws;
    const Rm=nf(R*1000,0), Nn=nf(N,0), fig={
      veh:()=>f2_sm_vehicule({v:"v = ?",vq:true,R:`R = ${Rm} mm`,lab:[["red",["réducteur",`1/${k}`]],["mot",["moteur",`${Nn} tr/min`]]]}),
      por:()=>f2_sm_portail({v:"v = ?",vq:true,lab:[["pig",`pignon : R = ${Rm} mm`],["red",`réducteur : 1/${k}`],["mot",`moteur : ${Nn} tr/min`]]}),
      asc:()=>f2_sm_ascenseur({v:1,vq:true,lab:[["pou",`poulie : R = ${Rm} mm`],["mot",["moteur :",`${Nn} tr/min`]],["red",`réducteur : 1/${k}`],["cab","cabine : v = ?","v-lab c s"]]}),
      tap:()=>f2_sm_tapis({v:"v = ?",vq:true,lab:[["red",["réducteur",`1/${k}`]],["mot",["moteur",`${Nn} tr/min`]],["tam",["tambour",`R = ${Rm} mm`]]]})}[c.fg]();
    return {fig,ctx:`Paramètres du modèle : moteur à N = ${nf(N,0)} tr/min, réducteur de rapport 1/${k}, ${c.o} de rayon R = ${nf(R*1000,0)} mm.`,q:`Quelle vitesse linéaire le modèle prévoit-il pour ${c.le} ?`,type:"num",ans:v,tolR:0.02,unit:"m/s",
      expl:`ω_moteur = ${nf(N,0)} × 2π / 60 = ${nf(wm,1)} rad/s ; ω_sortie = ω_moteur / ${k} = ${nf(ws,3)} rad/s ; ${F(`v = R·ω = ${nf(R,3)} × ${nf(ws,3)} = ${s3(v)} m/s`)}.`}; },
  /* premier ordre m dv/dt = F − f v : valeur finale et t5% */
  ()=>{ const c=rnd([{fg:"cha",s:"d'un chariot de convoyeur",m:[20,40,60]},{fg:"veh",s:"d'un véhicule électrique léger",m:[300,450,600]},{fg:"por",s:"du vantail d'un portail",m:[150,250,400]}]);
    const m=rnd(c.m), f=Math.round(m/rnd([0.5,0.8,1.2,1.5,2])), Fm=Math.round(f*rnd([0.5,1,1.5,2])*10)/10, vf=Fm/f, tau=m/f, t5=3*tau;
    const ctx=`Modèle ${c.s} : m·dv/dt = F − f·v, avec m = ${m} kg, F = ${nf(Fm,1)} N (constante) et f = ${f} N·s/m. Constante de temps : τ = m/f ; t5% = 3τ.`;
    const fig=q=>{ const o={m:`m = ${m} kg`,F:`F = ${nf(Fm,1)} N`,fv:"f·v",v:q?"v":"v finale = ?",vq:!q,note:[`f = ${f} N·s/m`,...(q?["t5% = ?"]:[])]};
      return c.fg==="cha"?f2_sm_chariot(o):c.fg==="veh"?f2_sm_vehicule({...o,nodrive:1}):f2_sm_portail(o); };
    return [{fig:fig(0),ctx,q:"Quelle vitesse le modèle atteint-il en régime permanent ?",type:"num",ans:vf,tolR:0.02,unit:"m/s",expl:`En régime permanent dv/dt = 0, donc F = f·v : ${F(`v = F / f = ${nf(Fm,1)} / ${f} = ${s3(vf)} m/s`)}.`},
      {fig:fig(1),ctx,q:"Quel est son temps de réponse à 5 % ?",type:"num",ans:t5,tolR:0.02,unit:"s",expl:`τ = m / f = ${m} / ${f} = ${nf(tau,3)} s ; ${F(`t5% = 3τ = ${s3(t5)} s`)}.`}]; },
  /* influence de la tension : proportionnalité */
  ()=>{ const c=rnd([{g:"tap",s:"du tapis roulant",u:"m/s",v:[0.5,0.6,0.8],d:2},{g:"veh",s:"du véhicule",u:"m/s",v:[2.5,3,4.5],d:2},{g:"ven",s:"du ventilateur",u:"rad/s",v:[180,240,300],d:0}]);
    const [U1,U2]=rnd([[24,21.6],[24,30],[12,9],[48,40],[36,42]]), v1=rnd(c.v), v2=v1*U2/U1;
    const G={tap:[f2_sm_gTapis({court:1}),[4,12,272,130]],veh:[f2_sm_gVehicule({nodrive:1}),[8,74,374,120]],ven:[f2_sm_gVentilo(),[8,6,104,144]]}[c.g], sy=c.u==="rad/s"?"ω":"v";
    const fig=f2_sm_deuxU({g:G[0],bb:G[1],rows:[{t:"Simulation 1",U:`U = ${nf(U1,1)} V`,v:`${sy} = ${nf(v1,c.d)} ${c.u}`},{t:"Simulation 2",U:`U = ${nf(U2,1)} V`,v:`${sy} = ?`,q:1}]});
    return {fig,ctx:"Dans ce modèle (moteur à courant continu, frottements visqueux), la vitesse en régime permanent est proportionnelle à la tension d'alimentation.",q:`Avec U = ${nf(U1,1)} V, la simulation ${c.s} donne ${nf(v1,c.d)} ${c.u} en régime permanent. Quelle vitesse prévoit-elle pour U = ${nf(U2,1)} V ?`,type:"num",ans:v2,tolR:0.02,unit:c.u,
      expl:`${F(`v₂ = v₁ × U₂ / U₁ = ${nf(v1,c.d)} × ${nf(U2,1)} / ${nf(U1,1)} = ${s3(v2)} ${c.u}`)}.`}; },
  /* dépassement admissible puis vérification */
  ()=>{ const c=rnd([{k:"bras",yl:"θ (°)",de:"du bras de robot",g:"la position angulaire",u:"°",x:[60,90,120]},{k:"axe",yl:"x (mm)",de:"du chariot",g:"la position",u:"mm",x:[150,200,250]},{k:"drone",yl:"z (m)",de:"du drone",g:"l'altitude",u:"m",x:[5,10,20]}]);
    const X=rnd(c.x), D=rnd([8,10,15,20]), Xm=X*(1+D/100), ok=Math.random()<0.5, sim=Number((X*(1+D/100*(ok?rnd([0.3,0.5]):rnd([1.5,1.8])))).toPrecision(3));
    const Ds=sim/X-1, lz=Math.log(Ds), z=-lz/Math.sqrt(Math.PI*Math.PI+lz*lz), tmax=rnd([1,2,4]), f=fx_mod_so(X,z,7/(z*tmax));
    const fig2=fx_mod_plot({tmax,ymax:fx_mod_up(1.12*sim),yl:c.yl,curves:[{f}],hl:[{y:X,lab:`valeur finale : ${nf(X,2)} ${c.u}`,dy:15},{y:sim,lab:`maximum simulé : ${nf(sim,2)} ${c.u}`}],alt:"Réponse simulée : valeur finale et maximum"});
    return [{fig:f2_sm_depas({k:c.k,th:X,X,D}),ctx:`Exigence : dépassement inférieur à ${D} %. La consigne pour ${c.g} ${c.de} vaut ${X} ${c.u}.`,q:"Quelle valeur maximale la sortie a-t-elle le droit d'atteindre pendant le mouvement ?",type:"num",ans:Xm,tolR:0.02,unit:c.u,
        expl:`Le dépassement se compte par rapport à la valeur finale : ${F(`X_max = ${X} × (1 + ${D}/100) = ${s3(Xm)} ${c.u}`)}.`},
      {fig:fig2,ctx:`Valeur maximale autorisée : ${nf(Xm,2)} ${c.u}. La simulation donne un maximum de ${nf(sim,2)} ${c.u}.`,q:"L'exigence de dépassement est-elle satisfaite ?",type:"ch",ch:YN,ok:sim<=Xm?0:1,
        expl:`${nf(sim,2)} ${sim<=Xm?"≤":"&gt;"} ${nf(Xm,2)} ${c.u} : ${sim<=Xm?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite (dépassement de "+nf((sim-X)/X*100,1)+" %)."}`}]; },
  /* moyenne des essais puis écart */
  ()=>{ const c=rnd([{g:"temps de réponse à 5 % du portail",u:"s",sim:[2.2,2.6,3.1],d:2},{g:"vitesse finale du tapis",u:"m/s",sim:[0.62,0.75,0.86],d:2},{g:"courant en vol stationnaire du drone",u:"A",sim:[9.2,11.5,14],d:1}]);
    const sim=rnd(c.sim), base=sim*rnd([0.9,0.93,1.07,1.1]), ess=shuffle([-0.02,0,0.02]).map(e=>Math.round(base*(1+e)*10**c.d)/10**c.d);
    const moy=(ess[0]+ess[1]+ess[2])/3, e=Math.abs(sim-moy)/moy*100;
    const fig1=f2_sm_essais({u:c.u,ess,num:true,titre:`Trois essais : ${c.g}`}), fig2=f2_sm_essais({u:c.u,ess,sim,moy,ls:`simulation : ${nf(sim,c.d)} ${c.u}`,lm:`moyenne : ${nf(moy,3)} ${c.u}`,qe:"écart = ?",titre:`Trois essais : ${c.g}`});
    return [{fig:fig1,data:table(["Essai","1","2","3"],[[`${cap(c.g)} (${c.u})`,...ess.map(x=>nf(x,c.d))]]),q:"Calcule la moyenne des trois essais.",type:"num",ans:moy,tolR:0.01,unit:c.u,expl:`(${ess.map(x=>nf(x,c.d)).join(" + ")}) / 3 = ${F(`${s3(moy)} ${c.u}`)}.`},
      {fig:fig2,ctx:`La simulation donne ${nf(sim,c.d)} ${c.u} ; moyenne des essais : ${nf(moy,3)} ${c.u}.`,q:"Calcule l'écart relatif entre la simulation et cette moyenne, prise comme référence.",type:"num",ans:e,tolR:0.03,tolA:0.1,unit:"%",
        expl:`Écart = |simulation − moyenne| / moyenne × 100 = |${nf(sim,c.d)} − ${nf(moy,3)}| / ${nf(moy,3)} × 100 = ${F(`${s3(e)} %`)}.`}]; },
  /* rendement d'un bloc à partir de ses deux liens */
  ()=>{ const k=rnd(["mot","red","pmp"]); let ctx,q,eta,expl,fig;
    if(k==="mot"){ const U=rnd([24,36,48]), I=rnd([5,8,10]), N=rnd([1500,2000,3000]), w=N*2*Math.PI/60, C=Math.round(rnd([0.75,0.8,0.85,0.9])*U*I/w*100)/100; eta=C*w/(U*I)*100;
      fig=f2_sm_bloc({nom:"Moteur",ki:"el",ko:"rot",ei:`U = ${U} V`,fi:`I = ${I} A`,eo:`C = ${nf(C,2)} N·m`,fo:`N = ${nf(N,0)} tr/min`});
      ctx=`Point de fonctionnement simulé du bloc « Moteur » : entrée U = ${U} V, I = ${I} A ; sortie C = ${nf(C,2)} N·m à N = ${nf(N,0)} tr/min.`; q="Calcule le rendement du moteur, en %.";
      expl=`P_élec = U·I = ${nf(U*I,0)} W ; ω = ${nf(N,0)} × 2π/60 = ${nf(w,1)} rad/s ; P_méca = C·ω = ${nf(C*w,1)} W ; ${F(`η = ${nf(C*w,1)} / ${nf(U*I,0)} = ${s3(eta)} %`)}.`; }
    else if(k==="red"){ const Ci=rnd([0.8,1.2,2,2.5]), kr=rnd([10,15,20,30]), Ni=rnd([1500,3000]), Co=Math.round(rnd([0.85,0.9,0.94])*Ci*kr*10)/10; eta=Co/(Ci*kr)*100;
      fig=f2_sm_bloc({nom:`Réducteur 1/${kr}`,ki:"rot",ko:"rot",ei:`C = ${nf(Ci,1)} N·m`,fi:`N = ${nf(Ni,0)} tr/min`,eo:`C = ${nf(Co,1)} N·m`,fo:`N = ${nf(Ni/kr,1)} tr/min`});
      ctx=`Bloc « Réducteur » de rapport 1/${kr} : entrée C = ${nf(Ci,1)} N·m à ${nf(Ni,0)} tr/min ; sortie C = ${nf(Co,1)} N·m à ${nf(Ni/kr,1)} tr/min.`; q="Calcule le rendement du réducteur, en %.";
      expl=`η = (C_s·ω_s) / (C_e·ω_e) = (C_s / C_e) × (ω_s / ω_e) = (${nf(Co,1)} / ${nf(Ci,1)}) × (1/${kr}) = ${F(`${s3(eta)} %`)}.`; }
    else { const p=rnd([1.5,2,3]), Qv=rnd([60,90,120]), Ph=p*1e5*Qv/60000, N=rnd([1450,2900]), w=N*2*Math.PI/60, C=Math.round(Ph/rnd([0.55,0.6,0.7])/w*100)/100; eta=Ph/(C*w)*100;
      fig=f2_sm_bloc({nom:"Pompe",ki:"rot",ko:"hy",ei:`C = ${nf(C,2)} N·m`,fi:`N = ${nf(N,0)} tr/min`,eo:`p = ${nf(p,1)} bar`,fo:`Q = ${Qv} L/min`});
      ctx=`Bloc « Pompe » : entrée mécanique C = ${nf(C,2)} N·m à ${nf(N,0)} tr/min ; sortie hydraulique p = ${nf(p,1)} bar, Q = ${Qv} L/min. 1 bar = 10⁵ Pa ; 1 L/min = 1/60 000 m³/s.`; q="Calcule le rendement de la pompe, en %.";
      expl=`P_h = p·Q = ${nf(p*1e5,0)} × ${Qv}/60 000 = ${nf(Ph,0)} W ; P_méca = C·ω = ${nf(C,2)} × ${nf(w,1)} = ${nf(C*w,0)} W ; ${F(`η = ${s3(eta)} %`)}.`; }
    return {fig,ctx,q,type:"num",ans:eta,tolR:0.02,unit:"%",expl}; },
  /* tangente à l'origine → τ → t5% */
  ()=>{ const C=rnd(MC), vf=rnd(C.vf), tau=rnd(C.tau), t5=3*tau;
    return {fig:fx_mod_c1(C.yl,vf,tau,{hl:[{y:vf,lab:"asymptote"}],tan:{t:tau,y:vf}}),q:`Simulation de ${C.s}, réponse du premier ordre. Déduis de la tangente à l'origine le temps de réponse à 5 %.`,type:"num",ans:t5,tolR:0.1,unit:"s",
      expl:`La tangente à l'origine coupe l'asymptote à t = τ ≈ ${nf(tau,2)} s. Pour un premier ordre, ${F(`t5% = 3τ ≈ ${s3(t5)} s`)}.`}; },
  /* deux courbes : quel paramètre a changé ? */
  ()=>{ const vf=rnd([1,1.5,2]), tau=rnd([0.3,0.4,0.5]);
    const cs=[{ok:"La masse (ou l'inertie) a été augmentée",v:vf,t:2*tau,e:"même valeur finale, réponse plus lente : τ = m/f a augmenté"},{ok:"La masse (ou l'inertie) a été diminuée",v:vf,t:tau/2,e:"même valeur finale, réponse plus rapide : τ = m/f a diminué"},
      {ok:"La tension d'alimentation a été augmentée",v:vf*1.5,t:tau,e:"valeur finale plus grande (proportionnelle à U), même rapidité"},{ok:"La tension d'alimentation a été diminuée",v:vf*0.6,t:tau,e:"valeur finale plus petite (proportionnelle à U), même rapidité"}];
    const c=rnd(cs), fA=t=>vf*(1-Math.exp(-t/tau)), fB=t=>c.v*(1-Math.exp(-t/c.t)), tl=Math.min(tau,c.t)*1.2, up=fA(tl)>fB(tl);
    const fig=fx_mod_plot({tmax:fx_mod_up(6*Math.max(tau,c.t)),ymax:fx_mod_up(1.2*Math.max(vf,c.v)),yl:"v (m/s)",curves:[{f:fA,lab:"A",lt:tl,lx:up?-12:14,ly:up?-10:20},{f:fB,cls:"v-me",lab:"B",lt:tl,lx:up?14:-12,lc:"v-lab c",ly:up?20:-10}]});
    return {fig,ctx:"Modèle linéaire d'un chariot : m·dv/dt = k·U − f·v, donc valeur finale v = k·U/f et constante de temps τ = m/f. La courbe A est obtenue avec les paramètres nominaux ; pour la courbe B, un seul paramètre a été modifié.",
      q:"Quel paramètre a-t-on modifié pour obtenir la courbe B ?",type:"ch",...mc(c.ok,cs.filter(x=>x!==c).map(x=>x.ok)),expl:`Courbe B : ${c.e}. Réponse : ${B(lc1(c.ok))}.`}; },
  /* hypothèse réducteur parfait : couple et courant réels */
  ()=>{ const s=rnd(["d'un treuil","d'un portail coulissant","d'un tapis roulant"]), Cs=rnd([0.4,0.6,0.8,1.2]), eta=rnd([0.7,0.8,0.85,0.9]), kt=rnd([0.05,0.08,0.1]), Cr=Cs/eta, I=Cr/kt;
    const ctx=`Le modèle ${s} suppose le réducteur parfait (rendement 1) et donne un couple moteur de ${nf(Cs,1)} N·m en régime permanent. Le rendement réel du réducteur vaut ${nf(eta,2)}.`;
    const eff=/treuil/.test(s)?"treuil":/portail/.test(s)?"portail":"tapis", rd=["réducteur réel",`η = ${nf(eta,2)}`];
    return [{fig:f2_sm_chaineM({eff,mot:["moteur","C réel = ?"],red:rd,eff2:["simulation avec","η = 1 :",`C moteur = ${nf(Cs,1)} N·m`]}),ctx,q:"Quel couple le moteur devra-t-il réellement fournir ?",type:"num",ans:Cr,tolR:0.02,unit:"N·m",expl:`Les pertes du réducteur s'ajoutent : ${F(`C_réel = C_simulé / η = ${nf(Cs,1)} / ${nf(eta,2)} = ${s3(Cr)} N·m`)}.`},
      {fig:f2_sm_chaineM({eff,I:"I = ?",mot:["moteur",`C = ${nf(Cr,3)} N·m`,`k = ${nf(kt,2)} N·m/A`],red:rd}),ctx:`Couple réel : ${nf(Cr,3)} N·m. Constante de couple du moteur : k = ${nf(kt,2)} N·m/A (C = k·I).`,q:"Quel courant le moteur absorbera-t-il ?",type:"num",ans:I,tolR:0.02,unit:"A",expl:`${F(`I = C / k = ${nf(Cr,3)} / ${nf(kt,2)} = ${s3(I)} A`)} : plus que le courant simulé ${nf(Cs/kt,2)} A.`}]; },
  /* ascenseur : effort puis couple moteur */
  ()=>{ const Mc=rnd([500,600,750]), Dm=rnd([150,200,250]), Mcp=Mc+Dm, Mch=rnd([400,600,800]), R=rnd([0.2,0.25,0.3]), k=rnd([20,30,40]);
    const Fn=(Mc+Mch-Mcp)*g, Cm=Fn*R/k;
    const ctx=`Modèle d'un ascenseur à vitesse constante (pertes négligées) : cabine ${Mc} kg, charge ${Mch} kg, contrepoids ${Mcp} kg, poulie d'adhérence de rayon ${nf(R*1000,0)} mm, réducteur 1/${k}. g = 9,81 m/s².`;
    const lb=[["pou",`poulie : R = ${nf(R*1000,0)} mm`],["red",`réducteur : 1/${k}`],["cab",[`cabine : ${Mc} kg`,`charge : ${Mch} kg`]],["cp",["contrepoids :",`${Mcp} kg`]]];
    return [{fig:f2_sm_ascenseur({F:"F = ?",lab:[...lb,["mot","moteur"]]}),ctx,q:"Quel effort résultant la poulie doit-elle vaincre (poids cabine chargée − poids du contrepoids) ?",type:"num",ans:Fn,tolR:0.02,unit:"N",expl:`${F(`F = (${Mc} + ${Mch} − ${Mcp}) × 9,81 = ${s3(Fn)} N`)}.`},
      {fig:f2_sm_ascenseur({lab:[...lb,["mot","moteur : C = ?","v-lab c s"]]}),ctx,q:"Quel couple le moteur doit-il fournir ?",type:"num",ans:Cm,tolR:0.02,unit:"N·m",expl:`Couple sur la poulie : F·R = ${nf(Fn*R,0)} N·m ; le réducteur le divise par ${k} : ${F(`C_m = ${s3(Cm)} N·m`)}.`}]; },
  /* recalage d'un frottement */
  ()=>{ const s=rnd(["d'un chariot","d'un tapis roulant","d'un vantail de portail"]), Fm=rnd([60,90,120]), f0=rnd([40,50,60]), vs=Fm/f0, vm=Math.round(vs*rnd([0.85,0.88,0.92])*100)/100, f=Fm/vm;
    const fig=f2_sm_simmes({yl:"v (m/s)",vs,ts:0.5,vm,tz:0.5*f0/f,leg:[["sim",`simulation : ${nf(vs,2)} m/s`],["mes",`mesure : ${nf(vm,2)} m/s`],["q","f à saisir : ?"]],alt:"Vitesse simulée et mesurée"});
    return {fig,ctx:`Modèle ${s} : effort moteur constant F = ${Fm} N et frottement visqueux f, d'où v_finale = F / f. Avec f = ${f0} N·s/m, la simulation donne ${nf(vs,2)} m/s ; la mesure donne ${nf(vm,2)} m/s.`,
      q:"Quelle valeur de f faut-il saisir pour recaler le modèle sur la mesure ?",type:"num",ans:f,tolR:0.02,unit:"N·s/m",expl:`On impose v_finale = mesure : ${F(`f = F / v_mesurée = ${Fm} / ${nf(vm,2)} = ${s3(f)} N·s/m`)}.`}; }
];
const SM3=[
  /* masse ajoutée : nouveau t5% et exigence */
  ()=>{ const c=rnd([{fg:"tap",s:"d'un tapis roulant",m:[40,60],d:[20,30]},{fg:"vel",s:"d'un vélo à assistance électrique",m:[100,110],d:[20,25]},{fg:"cha",s:"d'un chariot de convoyeur",m:[25,50],d:[15,25]}]);
    const m0=rnd(c.m), dm=rnd(c.d), t0=rnd([1.2,1.5,2.4]), t1=t0*(m0+dm)/m0; let Tr; do{ Tr=Math.round(t1*rnd([0.75,0.85,1.15,1.3])*10)/10; }while(gap(t1,Tr)<0.05);
    const ctx=`Modèle m·dv/dt = F − f·v ${c.s} : τ = m/f, t5% = 3τ. Pour m = ${m0} kg, la simulation donne t5% = ${nf(t0,1)} s.`;
    const fig=nt=>c.fg==="tap"?f2_sm_tapis({colis:1,add:1,v:"v",tags:[[100,134,`m = ${m0} kg`],[127,48,`+ ${dm} kg`,"v-lab c s"]],note:nt,noteX:200,noteY:136})
      :c.fg==="vel"?f2_sm_velo({sac:`+ ${dm} kg`,m:`m = ${m0} kg`,note:nt}):f2_sm_chariot({m:`m = ${m0} kg`,add:`+ ${dm} kg`,v:"v",note:nt});
    return [{fig:fig([`sans la charge : t5% = ${nf(t0,1)} s`,"avec la charge : t5% = ?"]),ctx,q:`On ajoute une charge de ${dm} kg (f inchangé). Quel est le nouveau temps de réponse à 5 % ?`,type:"num",ans:t1,tolR:0.02,unit:"s",expl:`t5% est proportionnel à m : ${F(`t5% = ${nf(t0,1)} × ${m0+dm} / ${m0} = ${s3(t1)} s`)}.`},
      {fig:fig([`avec la charge : t5% = ${nf(t1,2)} s`,`exigence : t5% ≤ ${nf(Tr,1)} s`]),ctx:`Nouveau temps de réponse : ${nf(t1,2)} s. L'exigence impose t5% ≤ ${nf(Tr,1)} s.`,q:"L'exigence est-elle respectée avec cette charge ?",type:"ch",ch:YN,ok:t1<=Tr?0:1,expl:`${nf(t1,2)} s ${t1<=Tr?"≤":"&gt;"} ${nf(Tr,1)} s : ${t1<=Tr?"exigence respectée.":"exigence non respectée ; il faut plus de couple ou moins de masse."}`}]; },
  /* écart puis validation au seuil du cahier des charges */
  ()=>{ const g0=rnd([{g:"vitesse",a:"la ",u:"m/s",v:[2.4,2.6,3.1,3.5]},{g:"vitesse de montée",a:"la ",u:"m/s",v:[0.9,1.2,1.6]},{g:"intensité absorbée",a:"l'",u:"A",v:[6.4,8.5,12]}]);
    let sim,mes,e,S; do{ sim=rnd(g0.v); mes=Math.round(sim*rnd([0.9,0.93,0.95,0.97,1.03,1.05,1.08])*100)/100; e=Math.abs(sim-mes)/mes*100; S=rnd([5,8,10]); }while(gap(e,S)<0.1);
    const ctx=`${cap(g0.g)} simulée : ${nf(sim,2)} ${g0.u}. ${cap(g0.g)} mesurée sur le prototype : ${nf(mes,2)} ${g0.u}.`;
    const fig=rows=>f2_sm_simmes({yl:g0.u==="A"?"I (A)":"v (m/s)",vs:sim,ts:0.4,vm:mes,tz:0.46,br:g0.u==="A"?0.035:0.018,leg:[["sim",`simulation : ${nf(sim,2)} ${g0.u}`],["mes",`mesure : ${nf(mes,2)} ${g0.u}`],...rows]});
    return [{fig:fig([["q","écart relatif : ?"]]),ctx,q:`Mesure prise comme référence : quel est l'écart relatif entre ${g0.a}${g0.g} simulée et ${g0.a}${g0.g} mesurée ?`,type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",expl:`|${nf(sim,2)} − ${nf(mes,2)}| / ${nf(mes,2)} × 100 = ${F(`${s3(e)} %`)}.`},
      {fig:fig([["",`écart relatif : ${nf(e,2)} %`],["",`seuil accepté : ${S} %`]]),ctx:`Écart relatif : ${nf(e,2)} %. Le cahier des charges accepte le modèle si l'écart est inférieur à ${S} %.`,q:"Le modèle est-il validé ?",type:"ch",ch:[`Oui, l'écart est inférieur à ${S} %`,`Non, l'écart dépasse ${S} %`],ok:e<S?0:1,
        expl:`${nf(e,2)} % ${e<S?"&lt;":"&gt;"} ${S} % : ${e<S?"le modèle est validé.":"le modèle doit être amélioré (effets négligés, paramètres à recaler)."}`}]; },
  /* effet d'une hypothèse sur une grandeur simulée */
  ()=>{ const H=[
      ["Le modèle néglige la résistance au roulement et la traînée de l'air.","la vitesse simulée en régime permanent",0,"Le modèle oublie des efforts résistants : pour la même commande, le système simulé va plus vite que le vrai."],
      ["Le modèle considère le réducteur comme parfait (rendement 1).","le courant simulé absorbé par le moteur",1,"Les pertes réelles obligent le moteur à fournir plus de couple, donc à absorber plus de courant que prévu."],
      ["Le modèle néglige la résistance interne de la batterie.","la tension simulée aux bornes du variateur quand le moteur tire du courant",0,"En réalité la tension chute de r·I dans la batterie : la tension réelle est plus faible."],
      ["Le modèle oublie la masse des colis posés sur le tapis.","le temps de réponse simulé au démarrage",1,"Avec moins de masse à accélérer, le système simulé démarre plus vite : son temps de réponse est plus court que le vrai."],
      ["Le modèle néglige les frottements dans les guidages du portail.","l'énergie consommée simulée pour une ouverture",1,"Les frottements dissipent de l'énergie que le modèle ne compte pas."]];
    const hi=ri(0,H.length-1), [h,gq,k,e]=H[hi], ch=["Supérieur(e) à la valeur mesurée","Inférieur(e) à la valeur mesurée","Égal(e) à la valeur mesurée","Impossible à prévoir"];
    return {fig:f2_sm_reelModele({k:["route","reduc","batt","colis","guid"][hi]}),ctx:h,q:`Comment sera ${gq} par rapport à la mesure sur le système réel ?`,type:"ch",ch,ok:k,expl:`${e} Réponse : ${B(lc1(ch[k]))}.`}; },
  /* dispersion des essais */
  ()=>{ let sim,moy,e,d; do{ sim=rnd([1.85,2.4,3.15,0.72]); moy=Math.round(sim*rnd([0.9,0.94,0.97,1.03,1.06,1.1])*100)/100; e=Math.abs(sim-moy)/moy*100; d=rnd([4,5,8]); }while(gap(e,d)<0.12);
    const ctx=`Temps de réponse simulé : ${nf(sim,2)} s. Moyenne de cinq essais : ${nf(moy,2)} s ; d'un essai à l'autre, les mesures varient de ± ${d} % autour de cette moyenne.`;
    const fig=qe=>f2_sm_essais({u:"s",ess:[-0.9,-0.4,0,0.45,0.85].map(o=>moy*(1+o*d/100)),moy,d:d/100,sim,ls:`simulation : ${nf(sim,2)} s`,lm:`moyenne : ${nf(moy,2)} s`,qe,titre:"Temps de réponse : essais (points) et simulation (trait)"});
    return [{fig:fig("écart = ?"),ctx,q:"Quel est l'écart relatif entre la simulation et la moyenne des essais, prise comme référence ?",type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",expl:`|${nf(sim,2)} − ${nf(moy,2)}| / ${nf(moy,2)} × 100 = ${F(`${s3(e)} %`)}.`},
      {fig:fig(`écart = ${nf(e,2)} %`),ctx:`Écart : ${nf(e,2)} % ; dispersion des essais : ± ${d} %.`,q:"Que conclure ?",type:"ch",ch:["Les essais ne mettent pas le modèle en défaut","L'écart dépasse la dispersion : le modèle doit être amélioré"],ok:e<d?0:1,
        expl:e<d?`${nf(e,2)} % &lt; ${d} % : l'écart est noyé dans la dispersion des essais, ${B("les essais ne mettent pas le modèle en défaut")}.`:`${nf(e,2)} % &gt; ${d} % : l'écart ne s'explique pas par la dispersion ; il vient du modèle, qu'il faut améliorer.`}]; },
  /* recalage de la masse à partir d'un t5% mesuré */
  ()=>{ const s=rnd(["d'un chariot","d'un tapis chargé","d'un vantail de portail"]), f=rnd([40,60,80,120]), m0=rnd([30,50,80]), tm=Math.round(3*m0/f*rnd([1.15,1.25,1.4])*10)/10, tau=tm/3, m=f*tau;
    const ctx=`Modèle ${s} : m·dv/dt = F − f·v, donc τ = m/f et t5% = 3τ. Paramètres saisis : m = ${m0} kg, f = ${f} N·s/m. La mesure donne t5% = ${nf(tm,1)} s.`;
    const ts=3*m0/f, fig=rows=>f2_sm_simmes({yl:"v (% de la valeur finale)",vs:100,ts:m0/f,vm:100,tz:tau,ymax:120,tmax:fx_mod_up(1.5*Math.max(ts,tm)),hl:[{y:95,lab:"95 %"}],vl:[{t:ts,y:95},{t:tm,y:95}],leg:rows,alt:"Réponse simulée et réponse mesurée"});
    return [{fig:fig([["sim",`simulation : t5% = ${nf(ts,2)} s`],["mes",`mesure : t5% = ${nf(tm,1)} s`],["q","τ = ?"]]),ctx,q:"Quelle constante de temps τ la mesure révèle-t-elle ?",type:"num",ans:tau,tolR:0.02,unit:"s",expl:`${F(`τ = t5% / 3 = ${nf(tm,1)} / 3 = ${s3(tau)} s`)}.`},
      {fig:fig([["sim",`simulation : m = ${m0} kg`],["mes",`mesure : τ = ${nf(tau,3)} s`],["q","m à saisir : ?"]]),ctx,q:"Quelle masse faut-il saisir pour recaler le modèle (f inchangé) ?",type:"num",ans:m,tolR:0.02,unit:"kg",expl:`${F(`m = f·τ = ${f} × ${nf(tau,3)} = ${s3(m)} kg`)} au lieu de ${m0} kg : le modèle oubliait une partie de la masse entraînée.`}]; },
  /* choix du rapport de réduction */
  ()=>{ const c=rnd([{fg:"por",s:"du vantail du portail",o:"pignon",R:[0.02,0.025],N:[2000,3000]},{fg:"asc",s:"de la cabine de l'ascenseur",o:"poulie",R:[0.25,0.3],N:[1450,1500]},{fg:"veh",s:"du véhicule",o:"roue",R:[0.25,0.3],N:[3000,4000]}]);
    const K=[5,8,10,12,15,20,25,30,40,50,60], R=rnd(c.R), N=rnd(c.N), wR=N*2*Math.PI/60*R;
    let kOk,vmin,vmax,others;
    for(let tr=0;tr<200;tr++){ kOk=rnd(K); const v=wR/kOk; vmin=Math.round(v*rnd([0.85,0.9])*100)/100; vmax=Math.round(v*rnd([1.1,1.15])*100)/100;
      others=K.filter(k=>k!==kOk&&(wR/k<vmin*0.97||wR/k>vmax*1.03)); if(v>vmin*1.03&&v<vmax*0.97&&others.length>=3&&vmin>0) break; }
    const pk=pick(others.filter(k=>Math.abs(Math.log(k/kOk))<1.2).length>=3?others.filter(k=>Math.abs(Math.log(k/kOk))<1.2):others,3), ks=[kOk,...pk].sort((a,b)=>a-b);
    const Rm=nf(R*1000,0), Nn=nf(N,0), vt=`v entre ${nf(vmin,2)} et ${nf(vmax,2)} m/s`, fig={
      por:()=>f2_sm_portail({v:vt,lab:[["pig",`pignon : R = ${Rm} mm`],["red","réducteur : 1/k = ?","v-lab c s"],["mot",`moteur : ${Nn} tr/min`]]}),
      asc:()=>f2_sm_ascenseur({v:1,lab:[["pou",`poulie : R = ${Rm} mm`],["mot",["moteur :",`${Nn} tr/min`]],["red",["réducteur :","1/k = ?"],"v-lab c s"],["cab",["cabine : v entre",`${nf(vmin,2)} et ${nf(vmax,2)} m/s`]]]}),
      veh:()=>f2_sm_vehicule({v:vt,R:`R = ${Rm} mm`,lab:[["red",["réducteur","1/k = ?"],"v-lab c s"],["mot",["moteur",`${Nn} tr/min`]]]})}[c.fg]();
    return {fig,ctx:`Moteur : N = ${nf(N,0)} tr/min ; ${c.o} de rayon ${nf(R*1000,0)} mm. Exigence : vitesse ${c.s} comprise entre ${nf(vmin,2)} et ${nf(vmax,2)} m/s.`,q:"Quel réducteur du catalogue faut-il choisir ?",type:"ch",ch:ks.map(k=>`Rapport 1/${k}`),ok:ks.indexOf(kOk),
      expl:`v = (N·2π/60)·R / k = ${nf(wR,3)} / k. ${ks.map(k=>`1/${k} → ${nf(wR/k,3)} m/s`).join(" ; ")}. Seul ${B("1/"+kOk)} donne une vitesse dans l'intervalle.`}; },
  /* tension en fin de décharge et exigence */
  ()=>{ const [U1,U2]=rnd([[25.2,21],[42,33],[12.6,10.5],[54.6,42]]), c=rnd([{g:"vel",s:"du vélo",u:"km/h",v:[25,27,30]},{g:"tap",s:"du tapis",u:"m/s",v:[0.8,1,1.2]}]), v1=rnd(c.v), v2=v1*U2/U1;
    let Vr; do{ Vr=Number((v2*rnd([0.82,0.9,1.1,1.18])).toPrecision(2)); }while(gap(v2,Vr)<0.05);
    const ctx=`Batterie chargée : ${nf(U1,1)} V ; en fin de décharge : ${nf(U2,1)} V. Avec la batterie chargée, la simulation ${c.s} donne ${nf(v1,1)} ${c.u}. Dans ce modèle, la vitesse finale est proportionnelle à la tension.`;
    const G=c.g==="vel"?[f2_sm_gVelo(),[14,40,302,146]]:[f2_sm_gTapis({court:1}),[4,12,272,130]];
    const fig=(t2,v,q)=>f2_sm_deuxU({g:G[0],bb:G[1],rows:[{t:"Batterie chargée",U:`${nf(U1,1)} V`,lv:1,v:`v = ${nf(v1,1)} ${c.u}`},{t:t2,U:`${nf(U2,1)} V`,lv:0.2,v,q}]});
    return [{fig:fig("Fin de décharge","v = ?",1),ctx,q:"Quelle vitesse le modèle prévoit-il en fin de décharge ?",type:"num",ans:v2,tolR:0.02,unit:c.u,expl:`${F(`v = ${nf(v1,1)} × ${nf(U2,1)} / ${nf(U1,1)} = ${s3(v2)} ${c.u}`)}.`},
      {fig:fig(`Fin de décharge (exigence : v ≥ ${nf(Vr,2)} ${c.u})`,`v = ${nf(v2,2)} ${c.u}`,0),ctx:`Vitesse en fin de décharge : ${nf(v2,2)} ${c.u}. Exigence : vitesse d'au moins ${nf(Vr,2)} ${c.u} quel que soit l'état de charge.`,q:"L'exigence est-elle respectée jusqu'en fin de décharge ?",type:"ch",ch:YN,ok:v2>=Vr?0:1,
        expl:`${nf(v2,2)} ${v2>=Vr?"≥":"&lt;"} ${nf(Vr,2)} ${c.u} : ${v2>=Vr?"exigence respectée.":"exigence non respectée en fin de décharge (il faudrait une régulation de vitesse ou une batterie de tension plus élevée)."}`}]; },
  /* deux exigences sur une réponse du 2e ordre */
  ()=>{ const r=mSecond(); let Dr,Tr;
    do{ Dr=rnd([5,10,15,20,25,35]); }while(gap(r.D,Dr)<0.15);
    const t5r=Number(r.t5.toPrecision(2)); do{ Tr=Number((t5r*rnd([0.6,0.75,1.3,1.6])).toPrecision(2)); }while(gap(t5r,Tr)<0.15);
    const okD=r.D<=Dr, okT=t5r<=Tr, ch=["Les deux exigences","Seulement l'exigence de dépassement","Seulement l'exigence de rapidité","Aucune des deux"], k=okD&&okT?0:okD?1:okT?2:3;
    return [{fig:r.fig,ctx:`Réponse simulée de ${r.C.s}. Exigences : dépassement ≤ ${Dr} % et temps de réponse à 5 % ≤ ${nf(Tr,2)} s.`,q:"Calcule d'abord le dépassement relatif de la réponse simulée, en %.",type:"num",ans:r.D,tolR:0.03,tolA:0.1,unit:"%",
        expl:`D = (${nf(r.ymx,2)} − ${nf(r.yf)}) / ${nf(r.yf)} × 100 = ${F(`${s3(r.D)} %`)}.`},
      {fig:r.fig,ctx:`Dépassement : ${nf(r.D,1)} %. Temps de réponse à 5 % relevé sur la simulation : ${nf(t5r,2)} s. Exigences : D ≤ ${Dr} % et t5% ≤ ${nf(Tr,2)} s.`,q:"Quelles exigences la simulation satisfait-elle ?",type:"ch",ch,ok:k,
        expl:`Dépassement : ${nf(r.D,1)} % ${okD?"≤":"&gt;"} ${Dr} %. Rapidité : ${nf(t5r,2)} s ${okT?"≤":"&gt;"} ${nf(Tr,2)} s. Réponse : ${B(lc1(ch[k]))}.`}]; },
  /* drone : charge utile maximale */
  ()=>{ let m,T,fr,mu; do{ m=rnd([1.2,1.5,1.8,2.4]); T=rnd([8,10,12,15]); fr=rnd([0.5,0.6]); mu=4*fr*T/g-m; }while(mu<0.3);
    let X; do{ X=Math.round(mu*rnd([0.7,0.85,1.15,1.3])*10)/10; }while(gap(X,mu)<0.05||X<=0);
    const ctx=`Drone quadrirotor de masse ${nf(m,1)} kg à vide. La simulation d'un ensemble moteur + hélice donne une poussée maximale de ${T} N. Pour garder de la marge de manœuvre, en vol stationnaire chaque moteur ne doit pas dépasser ${nf(fr*100,0)} % de sa poussée maximale. g = 9,81 m/s².`;
    const dr=o=>f2_sm_drone({m:`${nf(m,1)} kg`,T,fr:nf(fr*100,0),...o});
    return [{fig:dr({ch:"charge = ?",chq:1}),ctx,q:"Quelle charge utile maximale le drone peut-il emporter ?",type:"num",ans:mu,tolR:0.02,unit:"kg",expl:`Vol stationnaire : 4 × ${nf(fr,1)} × ${T} = (m + m_c)·g, donc ${F(`m_c = ${nf(4*fr*T,1)} / 9,81 − ${nf(m,1)} = ${s3(mu)} kg`)}.`},
      {fig:dr({ch:`caméra ${nf(X,1)} kg`,note:["charge utile",`maxi : ${nf(mu,2)} kg`]}),ctx:`Charge utile maximale : ${nf(mu,2)} kg.`,q:`Le drone peut-il emporter une caméra de ${nf(X,1)} kg en respectant cette marge ?`,type:"ch",ch:YN,ok:X<=mu?0:1,expl:`${nf(X,1)} kg ${X<=mu?"≤":"&gt;"} ${nf(mu,2)} kg : ${X<=mu?"oui.":"non, la marge de poussée ne serait plus respectée."}`}]; },
  /* pompe : puissance hydraulique, rendement, écart */
  ()=>{ const p=rnd([1.5,2,2.5,3]), Qv=rnd([80,100,120,150]), Ph=p*1e5*Qv/60000, Pe=Math.round(Ph/rnd([0.4,0.45,0.5])/10)*10, eta=Ph/Pe*100;
    let es; do{ es=Math.round(eta*rnd([1.05,1.1,1.15,0.9])); }while(Math.abs(es-eta)<1);
    const etaD=Math.round(eta*10)/10, e=Math.abs(es-etaD)/etaD*100;
    const ctx=`Point de fonctionnement mesuré sur une pompe : pression ${nf(p,1)} bar, débit ${Qv} L/min, puissance électrique absorbée ${nf(Pe,0)} W. 1 bar = 10⁵ Pa ; 1 L/min = 1/60 000 m³/s.`;
    const dat=[[236,19,`p = ${nf(p,1)} bar`],[299,62,`Q = ${Qv} L/min`,"v-cap","middle"],[311,80,`P élec = ${nf(Pe,0)} W`,"v-cap","middle"]];
    return [{fig:f2_sm_pompe({lab:[...dat,[14,30,"P hydraulique = ?","v-lab c s"]]}),ctx,q:"Quelle puissance hydraulique la pompe fournit-elle ?",type:"num",ans:Ph,tolR:0.02,unit:"W",expl:`${F(`P_h = p·Q = ${nf(p*1e5,0)} × ${Qv} / 60 000 = ${s3(Ph)} W`)}.`},
      {fig:f2_sm_pompe({lab:[...dat,[14,30,"rendement global η = ?","v-lab c s"]]}),ctx,q:"Quel est le rendement global mesuré (électrique → hydraulique), en % ?",type:"num",ans:eta,tolR:0.02,unit:"%",expl:`${F(`η = ${nf(Ph,0)} / ${nf(Pe,0)} = ${s3(eta)} %`)}.`},
      {fig:f2_sm_pompe({lab:[...dat,[14,26,`η mesuré : ${nf(etaD,1)} %`],[14,42,`η simulé : ${es} %`],[14,60,"écart = ?","v-lab c s"]]}),ctx:`Rendement global mesuré : ${nf(etaD,1)} %. La simulation prévoyait ${es} %.`,q:"Calcule l'écart relatif entre le rendement simulé et le rendement mesuré (référence : mesure).",type:"num",ans:e,tolR:0.03,tolA:0.1,unit:"%",
        expl:`|${es} − ${nf(etaD,1)}| / ${nf(etaD,1)} × 100 = ${F(`${s3(e)} %`)}.`}]; },
  /* repérer l'erreur classique */
  ()=>{ const C=rnd([1.5,2,2.5]), N=rnd([1200,1500,3000]), sim=rnd([2.5,3.2]), mes=Math.round(sim*rnd([0.9,0.92])*10)/10, yf=rnd([100,200]), ymx=yf+rnd([20,30,40]);
    const V=[
      {ctx:`Un élève calcule la puissance transmise par un arbre : P = C·N = ${nf(C,1)} × ${nf(N,0)} = ${nf(C*N,0)} W.`,ok:"Il faut exprimer la vitesse en rad/s : ω = N·2π/60",w:["Il faut diviser le résultat par le rendement","Il faut exprimer le couple en N·mm","Le calcul est juste"]},
      {ctx:`Simulation : ${nf(sim,1)} m/s ; mesure : ${nf(mes,1)} m/s. Référence : la mesure. Un élève écrit : écart = (${nf(mes,1)} − ${nf(sim,1)}) / ${nf(sim,1)} × 100 = ${nf((mes-sim)/sim*100,1).replace("-","−")} %.`,ok:"Il a divisé par la simulation au lieu de la mesure, et l'écart doit être donné en valeur positive",w:["Il aurait dû multiplier par 1 000 au lieu de 100","Il aurait dû additionner les deux valeurs au numérateur","Le calcul est juste"]},
      {ctx:"Pour trouver le temps de réponse à 5 %, un élève relève l'instant où la sortie atteint 5 % de sa valeur finale.",ok:"Il faut l'instant à partir duquel la sortie reste dans la bande ± 5 % autour de la valeur finale",w:["Il faut l'instant où la sortie atteint son maximum","Il faut l'instant où la sortie atteint 50 % de sa valeur finale","La méthode est juste"]},
      {ctx:`Valeur finale ${yf} mm, maximum ${ymx} mm. Un élève calcule le dépassement : (${ymx} − ${yf}) / ${ymx} × 100 = ${nf((ymx-yf)/ymx*100,1)} %.`,ok:`Il faut diviser par la valeur finale : D = ${nf((ymx-yf)/yf*100,1)} %`,w:["Il faut diviser par la valeur initiale","Il faut diviser par la consigne multipliée par 2","Le calcul est juste"]}];
    const vi=ri(0,V.length-1), c=V[vi];
    const fig=[()=>f2_sm_arbre({C:`C = ${nf(C,1)} N·m`,N:`N = ${nf(N,0)} tr/min`}),
      ()=>f2_sm_simmes({yl:"v (m/s)",vs:sim,ts:0.4,vm:mes,tz:0.46,leg:[["sim",`simulation : ${nf(sim,1)} m/s`],["mes",`mesure : ${nf(mes,1)} m/s`]]}),
      ()=>f2_sm_eleve5(),
      ()=>{ const Dd=(ymx-yf)/yf, lz=Math.log(Dd), z=-lz/Math.sqrt(Math.PI*Math.PI+lz*lz), f=fx_mod_so(yf,z,7/z);
        return fx_mod_plot({tmax:1,ymax:fx_mod_up(1.12*ymx),yl:"x (mm)",curves:[{f}],hl:[{y:yf,lab:`valeur finale : ${yf} mm`,dy:15},{y:ymx,lab:`maximum : ${ymx} mm`}],alt:"Réponse simulée : valeur finale et maximum"}); }][vi]();
    return {fig,ctx:c.ctx,q:"Quelle erreur a-t-il commise ?",type:"ch",...mc(c.ok,c.w),expl:`${B(c.ok)}.`}; },
  /* ascenseur : puissance moteur et choix */
  ()=>{ const Mc=rnd([550,700,850]), Mch=rnd([450,630,800]), Mcp=Mc+Math.round(Mch/2), v=rnd([0.63,1,1.6]), eta=rnd([0.7,0.75,0.8]);
    const P=(Mc+Mch-Mcp)*g*v/eta; let Pn; do{ Pn=rnd([2.2,3,4,5.5,7.5,11])*1000; }while(gap(P,Pn)<0.08);
    const ctx=`Ascenseur à vitesse constante v = ${nf(v,2)} m/s, cabine ${Mc} kg, charge nominale ${Mch} kg, contrepoids ${Mcp} kg, rendement de la transmission ${nf(eta,2)}. g = 9,81 m/s².`;
    const lb=[["cab",[`cabine : ${Mc} kg`,`charge : ${Mch} kg`]],["cp",["contrepoids :",`${Mcp} kg`]],["red",["transmission :",`η = ${nf(eta,2)}`]],["vit",`v = ${nf(v,2)} m/s`,null,118]];
    return [{fig:f2_sm_ascenseur({v:1,lab:[...lb,["mot","moteur : P = ?","v-lab c s"]]}),ctx,q:"Quelle puissance le moteur doit-il fournir en montée, cabine pleine ?",type:"num",ans:P,tolR:0.02,unit:"W",expl:`Effort net : (${Mc} + ${Mch} − ${Mcp}) × 9,81 = ${nf((Mc+Mch-Mcp)*g,0)} N ; ${F(`P = F·v / η = ${nf((Mc+Mch-Mcp)*g,0)} × ${nf(v,2)} / ${nf(eta,2)} = ${s3(P)} W`)}.`},
      {fig:f2_sm_ascenseur({v:1,lab:[...lb,["mot",[`besoin : ${nf(P,0)} W`,`moteur ${nf(Pn/1000,1)} kW ?`],"v-lab c s"]]}),ctx:`Puissance nécessaire : ${nf(P,0)} W.`,q:`Un moteur de puissance utile nominale ${nf(Pn/1000,1)} kW convient-il ?`,type:"ch",ch:YN,ok:P<=Pn?0:1,expl:`${nf(P/1000,2)} kW ${P<=Pn?"≤":"&gt;"} ${nf(Pn/1000,1)} kW : ${P<=Pn?"il convient.":"il est sous-dimensionné."}`}]; }
];
POOLS["simu-modele"]={count:{1:4,2:4,3:3},1:SM1,2:SM2,3:SM3};

})();
