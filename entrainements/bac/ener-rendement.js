/* SI Papara — réservoir de questions « ener-rendement » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : ener-rendement (séparé de rendement_thermo.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
   Tout est encapsulé : seule l'entrée de POOLS est publiée. */
(function(){
"use strict";

/* ===== outils locaux ===== */
/* affichage à 3 chiffres significatifs, identique au contrôle de la page */
const S3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:6}); };
const U=(x,u)=>F(`${S3(x)}${u?" "+u:""}`);
/* tirage avec condition (évite les conclusions à la limite) */
const draw=(gen,ok)=>{ for(let i=0;i<5000;i++){ const v=gen(); if(ok(v)) return v; } throw new Error("tirage impossible"); };
const far=(x,ref,r)=>Math.abs(x-ref)/Math.abs(ref)>=(r||0.05);
const YN=["Oui","Non"];
const OL=st=>`<ol style="margin:0;padding-left:1.4em">${st.map(x=>`<li>${x}</li>`).join("")}</ol>`;
const P2=p=>`${(+p[0]).toFixed(1)},${(+p[1]).toFixed(1)}`;
const e2=x=>nf(x,2);
const pc=(x,d)=>`${nf(x*100,d==null?1:d)} %`;
/* graduation « ronde » : plus petit pas de la liste donnant au plus n intervalles */
const STEPS=[0.1,0.2,0.25,0.5,1,2,2.5,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000,10000];
const niceStep=(m,n)=>STEPS.find(s=>m/s<=n+1e-9)||m/n;
/* texte avec un liseré couleur papier (lisible par-dessus une courbe) */
const Th=(x,y,t,c,a)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" class="${c}" text-anchor="${a||"start"}" style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${t}</text>`;

/* ===== figures : rendement ===== */
const KL={el:["v-el","a","v-lab s a","var(--accent)"],me:["v-me","c","v-lab s c","var(--coulomb)"],hy:["v-vec","k","v-lab s","var(--ink-2)"]};
/* chaîne de puissance en blocs, flèches de puissance et flèches de pertes.
   o.b = [{t:[lignes], e:"η = 0,9", f:"Alimenter", l:"25 W", q}] ; o.p = [[nom, valeur] | null] pour les n + 1 flèches (entrée, entre blocs, sortie) ;
   o.k = nature de chaque flèche ("el" | "me" | "hy") ; o.cap : légende */
function fx_rend_chaine(o){
  const b=o.b, n=b.length, p=o.p||[], k=o.k||[], hin=p[0]!=null, hout=p[n]!=null, A=38, G=n>=5?22:30;
  const W=Math.min(96,(392-(n-1)*G-(hin?A:0)-(hout?A:0))/n), tot=n*W+(n-1)*G+(hin?A:0)+(hout?A:0), x0=(400-tot)/2+(hin?A:0);
  const hasF=b.some(x=>x.f), hasL=b.some(x=>x.l!=null), yB=hasF?64:42, H=b.some(x=>x.e)?48:40, ym=yB+H/2, cl=W>=66?"v-smb":"v-sm";
  const X=i=>x0+i*(W+G);
  let s="";
  b.forEach((bk,i)=>{ const x=X(i), cx=x+W/2, nl=bk.t.length+(bk.e?1:0), y0=ym-(nl-1)*6.5+4;
    if(bk.f) s+=T(cx,16,esc(bk.f.toUpperCase()),"v-ster","middle");
    s+=`<rect x="${x.toFixed(1)}" y="${yB}" width="${W.toFixed(1)}" height="${H}" rx="4" class="${bk.q?"v-boxq":"v-box"}"/>`;
    s+=multi(cx,y0,bk.t,cl,"middle");
    if(bk.e) s+=T(cx,y0+bk.t.length*13,esc(bk.e),"v-sm","middle");
    if(bk.l!=null) s+=L(cx,yB+H+2,cx,yB+H+26,"v-f","f")+T(cx,yB+H+42,esc(bk.l),"v-lab s","middle");
  });
  for(let j=0;j<=n;j++){ if(p[j]==null) continue; const kk=KL[k[j]||"el"]; let x1,x2,xl,an;
    if(j===0){ x1=x0-A; x2=x0-1; xl=x1; an="start"; }
    else if(j===n){ x1=X(n-1)+W; x2=x1+A-1; xl=x2; an="end"; }
    else { x1=X(j-1)+W; x2=X(j)-1; xl=(x1+x2)/2; an="middle"; }
    s+=L(x1,ym,x2,ym,kk[0],kk[1]);
    s+=T(xl,yB-20,esc(p[j][0]),kk[2],an)+T(xl,yB-6,esc(p[j][1]),p[j][1]==="?"?"v-lab s c":kk[2],an);
  }
  let h=yB+H+(hasL?52:12);
  if(hasL&&o.lcap!==false){ const i0=b.findIndex(x=>x.l!=null), xf=X(i0)+W/2; s+=xf-8>=44?T(xf-8,yB+H+18,"pertes","v-cap","end"):T(xf+8,yB+H+18,"pertes","v-cap"); }
  if(o.cap){ s+=T(200,h+2,esc(o.cap),"v-cap","middle"); h+=14; }
  return svg(h,s,o.alt||"Chaîne de puissance : constituants, puissances transmises et pertes");
}
/* diagramme des flux de puissance : bande de largeur proportionnelle à la puissance, une branche de pertes par constituant.
   o.nm = noms des constituants (3 ou 4) ; o.P = [P0, P1, …, Pn] (entrée puis sortie de chaque constituant) ; o.u : unité ; o.k : nature de chaque bande */
function fx_rend_flux(o){
  const n=o.nm.length, Pw=o.P, sc=62/Math.max(...Pw), yT=50, W=64, G=(392-n*W)/(n+1), k=o.k||[];
  const X=i=>4+G+i*(W+G), fill=(c,a)=>`style="fill:${c};fill-opacity:${a};stroke:none"`, yL=yT+62+30;
  let s="";
  for(let j=0;j<=n;j++){ const h=Pw[j]*sc, x1=j===0?4:X(j-1)+W, x2=j===n?396:X(j), c=KL[k[j]||"el"];
    s+=`<rect x="${x1.toFixed(1)}" y="${yT}" width="${(x2-x1).toFixed(1)}" height="${h.toFixed(1)}" ${fill(c[3],0.3)}/>`;
    const lb=o.lab&&o.lab[j]!=null?o.lab[j]:`${nf(Pw[j],0)} ${o.u||"W"}`;
    s+=T(j===0?4:j===n?396:(x1+x2)/2,yT-8,esc(lb),lb==="?"?"v-lab s c":c[2],j===0?"start":j===n?"end":"middle");
  }
  o.nm.forEach((nm,i)=>{ const x=X(i), hi=Pw[i]*sc, ho=Pw[i+1]*sc, wl=Math.max(2.5,hi-ho), xc=x+W/2, c=KL[k[i+1]||"el"];
    s+=`<rect x="${x.toFixed(1)}" y="${yT}" width="${W}" height="${ho.toFixed(1)}" ${fill(c[3],0.3)}/>`;
    const yb=yT+Math.max(hi,ho+2.5);
    s+=`<polygon points="${P2([x,yT+ho])} ${P2([xc+wl/2,yT+ho])} ${P2([xc+wl/2,yL])} ${P2([xc-wl/2,yL])} ${P2([xc-wl/2,yb])} ${P2([x,yb])}" ${fill("var(--ink-3)",0.45)}/>`;
    s+=`<polygon points="${P2([xc-wl/2-6,yL])} ${P2([xc+wl/2+6,yL])} ${P2([xc,yL+11])}" ${fill("var(--ink-3)",0.8)}/>`;
    s+=`<rect x="${x.toFixed(1)}" y="${yT-4}" width="${W}" height="${(yb-yT+8).toFixed(1)}" rx="3" class="v-thin"/>`;
    s+=T(xc,22,esc(nm),"v-smb","middle");
    const ll=o.ll&&o.ll[i]!=null?o.ll[i]:`${nf(Pw[i]-Pw[i+1],0)} ${o.u||"W"}`;
    s+=T(xc,yL+28,esc(ll),ll==="?"?"v-lab s c":"v-lab s","middle");
  });
  s+=T(4,yL+6,"pertes","v-cap");
  return svg(yL+40,s,o.alt||"Diagramme des flux de puissance : largeur des bandes proportionnelle à la puissance");
}
/* courbe(s) de rendement : o.c = [{f:x→η, lab, lx, pts:[{x, t, dx, dy, a}]}] ; o.xm, o.xs (pas), o.xl (titre de l'axe), o.ymin (%), o.mx : repère du maximum de la courbe 0 */
function fx_rend_courbe(o){
  const X0=58, Y0=204, W=304, H=164, y0=o.ymin==null?50:o.ymin, sx=W/o.xm, sy=H/(100-y0), xs=o.xs||niceStep(o.xm,8);
  const px=x=>X0+x*sx, py=v=>Y0-(v*100-y0)*sy;
  let s="";
  for(let x=0;x<=o.xm+1e-9;x+=xs/2) s+=L(px(x),Y0,px(x),Y0-H,"v-grid");
  for(let v=y0;v<=100+1e-9;v+=5) s+=L(X0,Y0-(v-y0)*sy,X0+W,Y0-(v-y0)*sy,"v-grid");
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k");
  for(let x=0;x<=o.xm+1e-9;x+=xs) s+=T(px(x),Y0+16,nf(x,2),"v-lab s","middle");
  for(let v=y0;v<=100+1e-9;v+=10) s+=T(X0-6,Y0-(v-y0)*sy+4,`${v} %`,"v-lab s","end");
  o.c.forEach((c,ci)=>{ const pts=[]; for(let i=1;i<=240;i++){ const x=o.xm*i/240, v=c.f(x); if(v*100>=y0) pts.push(P2([px(x),py(v)])); }
    s+=`<polyline points="${pts.join(" ")}" class="v-curve"${ci?' style="stroke:var(--coulomb)"':""}/>`;
    if(c.lab) s+=Th(px(c.lx),py(c.f(c.lx))+(c.ly||-10),esc(c.lab),ci?"v-lab s c":"v-lab s a","middle");
    (c.pts||[]).forEach(p=>{ const v=c.f(p.x); s+=L(px(p.x),py(v),px(p.x),Y0,"v-dash")+`<circle cx="${px(p.x).toFixed(1)}" cy="${py(v).toFixed(1)}" r="4" class="v-dot"/>`;
      if(p.t) s+=Th(px(p.x)+(p.dx==null?8:p.dx),py(v)+(p.dy==null?-8:p.dy),esc(p.t),"v-lab s",p.a||"start"); });
  });
  if(o.mx){ const f=o.c[0].f; let xb=0, vb=0; for(let i=1;i<=4000;i++){ const x=o.xm*i/4000, v=f(x); if(v>vb){ vb=v; xb=x; } }
    s+=L(px(xb),py(vb),px(xb),Y0,"v-dash")+L(X0,py(vb),px(xb),py(vb),"v-dash")+`<circle cx="${px(xb).toFixed(1)}" cy="${py(vb).toFixed(1)}" r="4" class="v-dot"/>`;
    if(o.mx!==true) s+=Th(px(xb)+8,py(vb)-8,esc(o.mx),"v-lab s"); }
  s+=T(X0+W+12,Y0+34,esc(o.xl),"v-cap","end")+T(X0+8,Y0-H-6,"rendement η","v-cap");
  return svg(244,s,o.alt||"Rendement en fonction de la puissance fournie");
}
/* profil de puissance sur un cycle : o.ph = [{d, P, n}] (durées, puissances) ; o.u : unité ; o.tu : unité de temps ; o.pm : haut de l'axe */
function fx_rend_profil(o){
  const X0=62, Y0=196, W=300, H=146, tot=o.ph.reduce((a,p)=>a+p.d,0), sx=W/tot, pm=o.pm, sy=H/pm, ys=niceStep(pm,5);
  let s="", t=0, pts=[`${X0},${Y0}`];
  for(let v=0;v<=pm+1e-9;v+=ys) s+=L(X0,Y0-v*sy,X0+W,Y0-v*sy,"v-grid")+T(X0-6,Y0-v*sy+4,nf(v,2),"v-lab s","end");
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k")+T(X0,Y0+16,"0","v-lab s","middle");
  o.ph.forEach(p=>{ const x1=X0+t*sx, x2=X0+(t+p.d)*sx, y=Y0-p.P*sy; pts.push(P2([x1,y]),P2([x2,y]));
    s+=`<rect x="${x1.toFixed(1)}" y="${y.toFixed(1)}" width="${(x2-x1).toFixed(1)}" height="${(Y0-y).toFixed(1)}" style="fill:var(--accent);fill-opacity:.12;stroke:none"/>`;
    s+=T((x1+x2)/2,y-7,nf(p.P,2),"v-lab s a","middle");
    if(p.n&&x2-x1>=p.n.length*6.4+8) s+=T((x1+x2)/2,Y0-y>=34?Y0-10:y-24,esc(p.n),"v-cap","middle");
    t+=p.d; s+=L(x2,Y0,x2,Y0-H,"v-dash")+T(x2,Y0+16,nf(t,1),"v-lab s","middle"); });
  pts.push(`${X0+W},${Y0}`);
  s+=`<polyline points="${pts.join(" ")}" class="v-curve"/>`;
  s+=T(X0+W+12,Y0+34,`t (${o.tu||"s"})`,"v-cap","end")+T(X0+8,Y0-H-6,`puissance absorbée (${o.u||"W"})`,"v-cap");
  return svg(236,s,o.alt||"Puissance absorbée au cours d'un cycle de fonctionnement");
}

/* ===== figures ajoutées : les objets réels des énoncés (préfixe f2_rdt_) ===== */
/* zone d'eau : remplissage léger, comme fx_thermo_ballon */
function f2_rdt_eau(x,y,w,h){ return `<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${(+w).toFixed(1)}" height="${(+h).toFixed(1)}" style="fill:var(--accent);fill-opacity:.16;stroke:none"/>`; }
/* roue dentée : rayon primitif r, n dents */
function f2_rdt_gear(cx,cy,r,n,cls){ const p=2*Math.PI/n, a1=r+2.6, a0=r-1.6, pts=[];
  for(let k=0;k<n;k++){ const a=k*p; pts.push([a0,a],[a1,a+0.2*p],[a1,a+0.5*p],[a0,a+0.7*p]); }
  return `<polygon points="${pts.map(([q,a])=>P2([cx+q*Math.cos(a),cy+q*Math.sin(a)])).join(" ")}" class="${cls||"v-body"}"/><circle cx="${(+cx).toFixed(1)}" cy="${(+cy).toFixed(1)}" r="${Math.max(2.2,r*0.28).toFixed(1)}" class="v-box"/>`; }
/* pictogramme d'un constituant ou d'un objet, centré en (cx, cy), environ 84 × 60 ; sc : échelle, fl : retourné gauche-droite */
function f2_rdt_ic(k,cx,cy,sc,fl){
  let s="";
  if(k==="moteur"){ /* moteur électrique vu de côté, arbre à droite */
    s=`<path d="M-31 18 L-35 27 L14 27 L10 18" class="v-box"/><rect x="-36" y="-19" width="54" height="38" rx="5" class="v-body"/>`;
    for(let x=-28;x<=12;x+=8) s+=L(x,-13,x,13,"v-thin");
    s+=`<rect x="18" y="-15" width="8" height="30" rx="2" class="v-box"/><rect x="26" y="-3.5" width="16" height="7" class="v-block"/><rect x="-20" y="-27" width="18" height="8" rx="1.5" class="v-box"/>`; }
  else if(k==="reducteur"){ /* carter : arbre d'entrée en haut à gauche, arbre de sortie en bas à droite, engrenages visibles */
    s=`<rect x="-42" y="-15" width="18" height="6" class="v-block"/><rect x="24" y="1.5" width="18" height="8" class="v-block"/><rect x="-26" y="-26" width="52" height="52" rx="5" class="v-body"/>`;
    s+=f2_rdt_gear(-10,-12,7,9,"v-box")+f2_rdt_gear(4.6,5.2,14,16,"v-box"); }
  else if(k==="engrenages"){ s=f2_rdt_gear(-12,0,18,18,"v-body")+f2_rdt_gear(17.4,0,10,10,"v-body"); }
  else if(k==="courroie"){ s=`<circle cx="-20" cy="0" r="17" class="v-wheel"/><circle cx="24" cy="0" r="10" class="v-wheel"/>`+L(-20,-17,24,-10,"v-ink")+L(-20,17,24,10,"v-ink")+piv(-20,0)+piv(24,0); }
  else if(k==="visfin"){ s=f2_rdt_gear(0,-9,16,16,"v-body")+`<rect x="-26" y="11" width="52" height="13" rx="6" class="v-block"/>`;
    for(let x=-19;x<=20;x+=6.3) s+=L(x-3,23,x+3,12,"v-thin");
    s+=L(-38,17.5,-26,17.5,"v-ink")+L(26,17.5,38,17.5,"v-ink"); }
  else if(k==="variateur"){ /* électronique de puissance : afficheur et signal découpé */
    s=`<rect x="-26" y="-26" width="52" height="52" rx="4" class="v-box"/><rect x="-17" y="-18" width="34" height="13" rx="2" class="v-block"/><polyline points="-17,15 -12,15 -12,5 -5,5 -5,15 0,15 0,5 9,5 9,15 13,15 13,5 17,5" class="v-thin"/>`; }
  else if(k==="chargeur"){ s=`<rect x="-26" y="-20" width="52" height="40" rx="7" class="v-box"/><polygon points="5,-14 -9,3 -1,3 -5,14 9,-3 1,-3" class="m-a"/>`; }
  else if(k==="onduleur"){ s=`<rect x="-24" y="-24" width="48" height="48" rx="3" class="v-box"/>`+L(-24,24,24,-24,"v-thin")+L(-17,-14,-5,-14,"v-ink")+L(-17,-8,-5,-8,"v-ink")+`<path d="M4 11 q 3.5 -6 7 0 t 7 0" class="v-ink"/>`; }
  else if(k==="pompe"){ /* pompe centrifuge : volute, refoulement à droite */
    s=`<path d="M-15 20 L-19 28 L19 28 L15 20" class="v-box"/><path d="M38 -20 L0 -20 A22 22 0 1 0 19.6 -8 L38 -8 Z" class="v-body"/>`+L(38,-24,38,-4,"v-ink")+`<circle cx="0" cy="2" r="11" class="v-thin"/>`;
    for(let i=0;i<4;i++){ const a=i*Math.PI/2; s+=`<path d="M${P2([3*Math.cos(a),2+3*Math.sin(a)])} Q${P2([9*Math.cos(a+0.9),2+9*Math.sin(a+0.9)])} ${P2([10.5*Math.cos(a+0.25),2+10.5*Math.sin(a+0.25)])}" class="v-thin"/>`; } }
  else if(k==="batterie"){ s=`<rect x="-19" y="-21" width="8" height="5" class="v-box"/><rect x="11" y="-21" width="8" height="5" class="v-box"/><rect x="-27" y="-16" width="54" height="33" rx="3" class="v-body"/>`+L(-19,-5,-11,-5,"v-ink")+L(-15,-9,-15,-1,"v-ink")+L(11,-5,19,-5,"v-ink"); }
  else if(k==="prise"){ s=`<rect x="-19" y="-19" width="38" height="38" rx="9" class="v-box"/><circle cx="0" cy="0" r="12.5" class="v-thin"/><circle cx="-5.5" cy="0" r="2.6" class="v-pt"/><circle cx="5.5" cy="0" r="2.6" class="v-pt"/>`; }
  else if(k==="reseau"){ /* pylône électrique */
    s=L(-15,28,-4,-26,"v-thin")+L(15,28,4,-26,"v-thin")+L(-4,-26,4,-26,"v-thin")+L(-25,-15,25,-15,"v-ink")+L(-19,-3,19,-3,"v-ink")+L(-11.3,10,11.3,10,"v-thin");
    s+=L(-11.3,10,14.2,24,"v-thin")+L(11.3,10,-14.2,24,"v-thin")+L(-8.7,-3,11.3,10,"v-thin")+L(8.7,-3,-11.3,10,"v-thin");
    [-25,25].forEach(x=>s+=L(x,-15,x,-9,"v-thin")); [-19,19].forEach(x=>s+=L(x,-3,x,3,"v-thin")); }
  else if(k==="pv"){ /* panneau photovoltaïque incliné sur son support */
    const A=[-32,10],B=[20,10],C=[32,-16],D=[-20,-16];
    s=L(0,10,0,25,"v-ink")+L(-11,25,11,25,"v-ink")+`<polygon points="${[A,B,C,D].map(P2).join(" ")}" class="v-box"/>`;
    for(let i=1;i<4;i++){ const t=i/4; s+=L(A[0]+t*52,10,D[0]+t*52,-16,"v-thin"); }
    for(let j=1;j<3;j++){ const t=j/3; s+=L(-32+t*12,10-t*26,20+t*12,10-t*26,"v-thin"); } }
  else if(k==="soleil"){ s=`<circle cx="0" cy="0" r="11" class="v-box"/>`; for(let i=0;i<8;i++){ const a=i*Math.PI/4; s+=L(15*Math.cos(a),15*Math.sin(a),21*Math.cos(a),21*Math.sin(a),"v-ink"); } }
  else if(k==="maison"){ s=`<path d="M-26 26 L-26 -4 L0 -26 L26 -4 L26 26 Z" class="v-body"/><rect x="-7" y="8" width="14" height="18" class="v-box"/><rect x="10" y="-2" width="10" height="9" class="v-box"/>`; }
  else if(k==="helice"){ /* hélice vue de face (deux pales) et son sens de rotation */
    s=`<g transform="rotate(25)"><ellipse cx="0" cy="-15" rx="5.5" ry="15" class="v-block"/><ellipse cx="0" cy="15" rx="5.5" ry="15" class="v-block"/></g><circle cx="0" cy="0" r="4.5" class="v-box"/><path d="M26 -14 A30 30 0 0 1 26 14" class="v-thin" marker-end="url(#m-k)"/>`; }
  else if(k==="tapis"){ /* convoyeur à bande et carton transporté */
    s=L(-30,10,-34,28,"v-thin")+L(30,10,34,28,"v-thin")+`<circle cx="-30" cy="4" r="7" class="v-wheel"/><circle cx="30" cy="4" r="7" class="v-wheel"/>`+L(-30,-3,30,-3,"v-ink")+L(-30,11,30,11,"v-ink");
    s+=`<rect x="-12" y="-23" width="24" height="20" class="v-block"/>`+L(-10,-30,14,-30,"v-thin","k"); }
  else if(k==="arroseur"){ s=L(-36,26,36,26,"v-ink")+`<rect x="-3" y="-2" width="6" height="28" class="v-block"/><circle cx="0" cy="-5" r="5" class="v-box"/>`;
    [[-3,-18,-32,-38,6],[3,18,-32,38,6],[-2,-9,-28,-21,-2],[2,9,-28,21,-2]].forEach(([x0,qx,qy,x1,y1])=>s+=`<path d="M${x0} -8 Q${qx} ${qy} ${x1} ${y1}" class="v-dash"/>`); }
  else if(k==="portail"){ /* portail coulissant : crémaillère entraînée par le pignon du motoréducteur */
    s=`<rect x="-40" y="-28" width="80" height="34" class="v-box"/>`; for(let x=-30;x<=30;x+=10) s+=L(x,-28,x,6,"v-thin");
    s+=`<rect x="-40" y="6" width="80" height="6" class="v-block"/>`; for(let x=-38;x<=34;x+=5) s+=`<path d="M${x} 12 L${x+2.5} 15.5 L${x+5} 12" class="v-thin"/>`;
    s+=f2_rdt_gear(-16,25,8,10,"v-body")+L(-12,-34,16,-34,"v-thin","k"); }
  else if(k==="ventilateur"){ s=`<circle cx="0" cy="0" r="24" class="v-box"/>`;
    for(let i=0;i<3;i++){ const a=i*2*Math.PI/3; s+=`<path d="M${P2([4*Math.cos(a),4*Math.sin(a)])} Q${P2([21*Math.cos(a-0.55),21*Math.sin(a-0.55)])} ${P2([20*Math.cos(a+0.4),20*Math.sin(a+0.4)])} Z" class="v-block"/>`; }
    s+=`<circle cx="0" cy="0" r="4.5" class="v-box"/>`; }
  else if(k==="piscine"){ s=f2_rdt_eau(-33,-2,66,24)+`<path d="M-40 -10 L-36 -10 L-36 24 L36 24 L36 -10 L40 -10" class="v-ink"/><path d="M-33 -2 q 5.5 -4 11 0 t 11 0 t 11 0 t 11 0 t 11 0 t 11 0" class="v-thin"/>`; }
  else if(k==="cuve"){ s=L(-18,8,-22,28,"v-ink")+L(18,8,22,28,"v-ink")+`<rect x="-24" y="-28" width="48" height="38" rx="4" class="v-box"/>`+f2_rdt_eau(-22,-10,44,18)+L(-22,-10,22,-10,"v-thin"); }
  else if(k==="vmc"){ /* logement : l'air vicié circule vers la bouche d'extraction puis sort par la gaine */
    s=`<path d="M-32 26 L-32 -2 L-6 -24 L20 -2 L20 26 Z" class="v-body"/><rect x="5" y="-34" width="10" height="44" class="v-box"/>`;
    [8,-4,16].forEach((y,i)=>s+=`<path d="M-26 ${y} q 4 -4 8 0 t 8 0 t 8 0" class="v-thin" marker-end="url(#m-k)"/>`);
    s+=L(10,-36,10,-48,"v-thin","k"); }
  else if(k==="radiateur"){ s=L(-36,-24,-28,-24,"v-ink")+L(28,22,36,22,"v-ink")+`<rect x="-28" y="-26" width="56" height="50" rx="3" class="v-box"/>`; for(let x=-20;x<=20;x+=8) s+=L(x,-20,x,18,"v-thin"); }
  else if(k==="carte"){ /* carte électronique de commande */
    s=`<rect x="-28" y="-20" width="56" height="40" rx="3" class="v-block"/><rect x="-19" y="-11" width="20" height="20" class="v-box"/><rect x="7" y="-12" width="14" height="8" class="v-box"/><rect x="7" y="2" width="14" height="8" class="v-box"/>`;
    for(let y=-8;y<=6;y+=4.5){ s+=L(-23,y,-19,y,"v-thin")+L(1,y,5,y,"v-thin"); } }
  else if(k==="roue"){ s=`<circle cx="0" cy="0" r="22" class="v-wheel"/>`; for(let i=0;i<5;i++){ const a=i*2*Math.PI/5-Math.PI/2; s+=L(5*Math.cos(a),5*Math.sin(a),19*Math.cos(a),19*Math.sin(a),"v-thin"); } s+=`<circle cx="0" cy="0" r="5" class="v-box"/>`; }
  else if(k==="cable"){ s=`<path d="M-38 6 C -24 -24, -6 26, 8 0 S 22 -14, 28 -4" class="v-vec"/><rect x="28" y="-10" width="11" height="12" rx="2" class="v-body"/>`+L(39,-7,44,-7,"v-ink")+L(39,-1,44,-1,"v-ink"); }
  else if(k==="vanne"){ s=`<path d="M-11 -8 L11 8 L11 -8 L-11 8 Z" class="v-box"/>`+L(0,0,0,-17,"v-ink")+L(-7,-17,7,-17,"v-ink"); }
  const tr=`translate(${(+cx).toFixed(1)} ${(+cy).toFixed(1)})`+(sc&&sc!==1?` scale(${fl?-sc:sc} ${sc})`:fl?" scale(-1 1)":"");
  return `<g transform="${tr}">${s}</g>`;
}
/* véhicules vus de côté, roulant vers la droite : origine (x0, yg) = bas gauche, au sol ; renvoie {s, b : position de la batterie, p : prise de recharge} */
function f2_rdt_veh(k,x0,yg){
  let s="", b=[60,-20], p=null;
  const W=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" class="v-wheel"/>`+piv(x,y);
  if(k==="trott"){
    s=W(16,-13,13)+W(124,-13,13)+`<rect x="12" y="-29" width="100" height="8" rx="3" class="v-body"/><rect x="38" y="-21" width="48" height="8" rx="2" class="v-block"/>`;
    s+=L(124,-13,111,-100,"v-vec")+L(98,-100,125,-100,"v-vec")+L(108,-28,118,-46,"v-vec"); b=[62,-17]; }
  else if(k==="velo"){
    const C=[72,-28], H=[114,-74], S=[62,-78], B=[26,-25], F=[130,-25], P=t=>[C[0]+t*(H[0]-C[0]),C[1]+t*(H[1]-C[1])], n=[0.74*4.8,0.67*4.8];
    s=W(B[0],B[1],25)+W(F[0],F[1],25);
    s+=[[B,C],[C,S],[S,B],[S,H],[C,H],[H,F]].map(([u,v])=>L(u[0],u[1],v[0],v[1],"v-vec")).join("");
    const p1=P(0.22), p2=P(0.72); s+=`<polygon points="${[[p1[0]+n[0],p1[1]+n[1]],[p2[0]+n[0],p2[1]+n[1]],[p2[0]-n[0],p2[1]-n[1]],[p1[0]-n[0],p1[1]-n[1]]].map(P2).join(" ")}" class="v-block"/>`;
    s+=L(52,-82,72,-82,"v-vec")+L(62,-82,S[0],S[1],"v-vec")+L(H[0],H[1],117,-88,"v-vec")+L(108,-88,126,-88,"v-vec")+`<circle cx="${C[0]}" cy="${C[1]}" r="6" class="v-box"/>`;
    b=P(0.47); }
  else if(k==="voiture"){
    s=`<path d="M4 -13 L4 -33 Q7 -44 26 -46 L48 -62 Q54 -66 62 -66 L106 -66 Q114 -66 120 -61 L136 -47 Q152 -45 154 -33 L154 -13 Z" class="v-body"/><path d="M57 -59 L63 -61 L104 -61 L116 -50 L51 -50 Z" class="v-block"/>`;
    s+=`<rect x="52" y="-24" width="56" height="8" rx="2" class="v-block"/>`+W(36,-13,13)+W(124,-13,13)+`<rect x="7" y="-40" width="7" height="6" rx="1" class="v-box"/>`; b=[80,-20]; p=[10,-37]; }
  else if(k==="tondeuse"){
    s=`<path d="M6 -16 Q8 -54 62 -56 Q114 -54 118 -16 Z" class="v-body"/><rect x="54" y="-63" width="16" height="7" rx="3" class="v-box"/><rect x="44" y="-40" width="36" height="10" rx="2" class="v-block"/>`+W(30,-15,15)+W(104,-8,8); b=[62,-35]; }
  else if(k==="scooter"){
    s=W(24,-15,15)+W(128,-15,15)+`<path d="M6 -27 Q4 -56 32 -58 L68 -58 Q76 -58 76 -48 L76 -34 L46 -34 Q36 -26 6 -27 Z" class="v-body"/>`;
    s+=`<rect x="44" y="-35" width="62" height="7" rx="2" class="v-body"/><path d="M100 -35 L106 -28 L120 -78 L112 -82 Z" class="v-body"/><rect x="24" y="-65" width="48" height="7" rx="3" class="v-block"/>`;
    s+=L(128,-15,117,-94,"v-vec")+L(106,-94,129,-94,"v-vec")+`<rect x="52" y="-28" width="44" height="7" rx="2" class="v-block"/>`; b=[74,-24]; }
  else if(k==="fauteuil"){
    s=W(44,-34,34)+`<circle cx="44" cy="-34" r="28" class="v-thin"/>`+W(104,-9,9)+L(30,-62,96,-62,"v-vec")+L(30,-62,22,-114,"v-vec")+L(22,-114,8,-114,"v-vec");
    s+=L(96,-62,100,-26,"v-vec")+L(100,-26,104,-9,"v-thin")+L(96,-26,114,-26,"v-vec")+`<rect x="50" y="-56" width="34" height="13" rx="2" class="v-block"/>`; b=[67,-49]; }
  else if(k==="robot"){
    s=`<rect x="6" y="-52" width="112" height="32" rx="5" class="v-body"/><rect x="84" y="-64" width="22" height="12" rx="2" class="v-box"/><rect x="26" y="-46" width="40" height="13" rx="2" class="v-block"/>`+W(30,-17,17)+W(94,-17,17); b=[46,-40]; }
  return {s:`<g transform="translate(${(+x0).toFixed(1)} ${(+yg).toFixed(1)})">${s}</g>`, b:[x0+b[0],yg+b[1]], p:p?[x0+p[0],yg+p[1]]:null};
}
/* flèche de puissance horizontale (nature k : "el", "me", "hy") ; au-dessus : nom puis valeur (« ? » en orange) */
function f2_rdt_fl(x1,x2,y,k,nm,val){ const c=KL[k||"el"], xm=(x1+x2)/2; let s=L(x1,y,x2,y,c[0],c[1]);
  if(nm) s+=T(xm,y-(val?23:9),esc(nm),c[2],"middle");
  if(val) s+=T(xm,y-9,esc(val),/\?/.test(val)?"v-lab s c":c[2],"middle");
  return s; }
/* pertes : flèche ondulée vers le bas (chaleur dissipée) et son étiquette */
function f2_rdt_pp(x,y,lab){ return `<path d="M${(+x).toFixed(1)} ${(+y).toFixed(1)} q 6 6 0 12 t 0 12 l 0 6" class="v-f" marker-end="url(#m-f)"/>`+(lab?T(x,y+46,esc(lab),/\?/.test(lab)?"v-lab s c":"v-lab s","middle"):""); }
/* horloge et texte à sa droite */
function f2_rdt_horloge(x,y,txt){ const t=[].concat(txt||[]); return `<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="11" class="v-box"/>`+L(x,y,x,y-7,"v-ink")+L(x,y,x+5,y+3,"v-ink")+t.map((l,i)=>T(x+17,y+4.5+i*16,esc(l),/\?/.test(l)?"v-lab s c":"v-lab s")).join(""); }
/* abscisse du centre d'une légende (v-cap), recalée pour qu'elle reste dans le cadre de 400 */
function f2_rdt_cx(x,t){ const w=String(t).length*3.5+4; return Math.max(w,Math.min(400-w,x)); }
/* texte de rendement : orange s'il contient « ? » */
function f2_rdt_et(x,y,t,a){ return T(x,y,esc(t),/\?/.test(t)?"v-lab s c":"v-lab s",a||"middle"); }
/* un constituant seul : puissance absorbée à gauche, utile à droite, pertes en bas.
   o.ic : pictogramme ; o.nm : nom ; o.eta : texte du rendement ; o.a, o.u = [nom, valeur, nature] ; o.na, o.nu : natures en clair ;
   o.p : étiquette des pertes (absente : pas de flèche) ; o.q : légende d'un « ? » à la place des pertes ; o.clk : horloge */
function f2_rdt_conv(o){
  const y=92; let s=T(200,20,esc(o.nm),"v-cap","middle"), h=y+44;
  if(o.eta) s+=f2_rdt_et(200,40,o.eta);
  s+=f2_rdt_ic(o.ic,200,y)+f2_rdt_fl(28,148,y,o.a[2],o.a[0],o.a[1])+f2_rdt_fl(254,374,y,o.u[2],o.u[0],o.u[1]);
  if(o.na) s+=T(88,y+20,esc(o.na),"v-cap","middle");
  if(o.nu) s+=T(314,y+20,esc(o.nu),"v-cap","middle");
  if(o.p!=null){ s+=f2_rdt_pp(200,y+34,o.p); h=y+92; }
  else if(o.q){ s+=T(200,y+68,"?","v-q","middle")+T(200,y+90,esc(o.q),"v-cap","middle"); h=y+100; }
  if(o.clk) s+=f2_rdt_horloge(26,y+52,o.clk);
  return svg(h,s,o.alt||`${o.nm} : puissance absorbée, puissance utile et pertes`);
}
/* scène source → constituant → objet entraîné. o.s, o.c, o.e = [pictogramme, nom] ; o.a, o.u = [nom, valeur, nature] ; o.eta ; o.p : pertes ; o.clk : horloge */
function f2_rdt_scene(o){
  const y=90, X=[56,200,344]; let s="", h=y+44;
  [o.s,o.c,o.e].forEach((it,i)=>{ s+=T(f2_rdt_cx(X[i],it[1]),22,esc(it[1]),"v-cap","middle")+f2_rdt_ic(it[0],X[i],y); });
  if(o.eta) s+=f2_rdt_et(200,40,o.eta);
  s+=f2_rdt_fl(100,156,y,o.a[2],o.a[0],o.a[1])+f2_rdt_fl(246,300,y,o.u[2],o.u[0],o.u[1]);
  if(o.p!=null){ s+=f2_rdt_pp(200,y+34,o.p); h=y+92; }
  if(o.clk) s+=f2_rdt_horloge(26,h-18,o.clk);
  return svg(h,s,o.alt||`${o.s[1]}, ${o.c[1]} et ${o.e[1]} : puissances transmises`);
}
/* banc d'essai d'un moteur : alimentation, appareils de mesure, moteur, couplemètre, frein.
   o.U, o.I : voltmètre et ampèremètre (sinon o.Pa : wattmètre) ; o.C, o.N : couple et vitesse (sinon o.Pu) ; o.plaque : rendement annoncé */
function f2_rdt_banc(o){
  let s=T(46,142,"alimentation","v-cap","middle")+`<rect x="10" y="68" width="62" height="58" rx="4" class="v-box"/><circle cx="32" cy="97" r="9" class="v-box"/>`+L(32,97,37,90,"v-ink")+`<circle cx="60" cy="84" r="2.6" class="v-pt"/><circle cx="60" cy="110" r="2.6" class="v-pt"/>`;
  if(o.U!=null){
    s+=L(60,84,94,84,"v-ink")+L(114,84,162,84,"v-ink")+L(60,110,162,110,"v-ink")+`<circle cx="104" cy="84" r="10" class="v-box"/>`+T(104,88.5,"A","v-lab s","middle");
    s+=L(136,84,136,87,"v-ink")+L(136,107,136,110,"v-ink")+`<circle cx="136" cy="97" r="10" class="v-box"/>`+T(136,101.5,"V","v-lab s","middle")+`<circle cx="136" cy="84" r="2.2" class="v-pt"/><circle cx="136" cy="110" r="2.2" class="v-pt"/>`;
    s+=T(104,68,`I = ${esc(o.I)}`,"v-lab s a","middle")+T(128,130,`U = ${esc(o.U)}`,"v-lab s a","middle");
  } else {
    s+=L(60,84,96,84,"v-ink")+L(136,84,162,84,"v-ink")+L(60,110,162,110,"v-ink")+`<rect x="96" y="74" width="40" height="20" rx="3" class="v-box"/>`+T(116,88.5,"W","v-lab s","middle")+T(116,66,`Pa = ${esc(o.Pa)}`,"v-lab s a","middle")+T(116,128,"wattmètre","v-cap","middle");
  }
  s+=f2_rdt_ic("moteur",198,97)+`<rect x="240" y="93.5" width="78" height="7" class="v-block"/>`;
  s+=T(273,74,"couplemètre","v-cap","middle")+`<rect x="258" y="82" width="30" height="30" rx="3" class="v-box"/>`+L(258,97,288,97,"v-thin");
  s+=`<path d="M298 88 A6 11 0 1 0 306 88" class="v-thin" marker-end="url(#m-k)"/>`;
  s+=T(351,64,"frein","v-cap","middle")+`<rect x="318" y="72" width="66" height="50" rx="6" class="v-body"/>`; for(let x=330;x<=372;x+=8) s+=L(x,76,x,118,"v-thin");
  if(o.C!=null) s+=T(273,132,`C = ${esc(o.C)}`,"v-lab s c","middle")+T(273,148,`N = ${esc(o.N)}`,"v-lab s c","middle");
  else s+=T(273,132,`Pu = ${esc(o.Pu)}`,"v-lab s c","middle");
  s+=f2_rdt_pp(198,128,"pertes");
  if(o.plaque) s=f2_rdt_et(198,32,o.plaque)+s; else s=`<g transform="translate(0 -26)">${s}</g>`;
  return svg(o.plaque?184:158,s,o.alt||"Banc d'essai : alimentation et appareils de mesure, moteur, couplemètre et frein");
}
/* recharge d'une batterie : compteur (énergie prélevée sur le réseau) → chargeur → batterie du véhicule.
   o.veh ; o.cpt : affichage du compteur ; o.eta : rendement près du chargeur ; o.bat = [titre, valeur] ; o.titre : ligne du haut */
function f2_rdt_recharge(o){
  let s=T(48,52,"compteur","v-cap","middle")+`<rect x="12" y="60" width="72" height="58" rx="5" class="v-box"/><rect x="19" y="67" width="58" height="23" rx="2" class="v-block"/>`;
  s+=T(48,83.5,esc(o.cpt),/\?/.test(o.cpt)?"v-lab s c":"v-lab s","middle")+`<circle cx="48" cy="104" r="6" class="v-thin"/>`+L(48,104,52,100,"v-thin");
  s+=L(86,92,142,92,"v-el","a")+T(114,82,"réseau","v-cap","middle");
  s+=T(172,48,"chargeur","v-cap","middle")+f2_rdt_ic("chargeur",172,92);
  if(o.eta) s+=f2_rdt_et(172,66,o.eta);
  s+=f2_rdt_pp(172,116,"pertes");
  const v=f2_rdt_veh(o.veh,232,192); s+=ground(224,394,192)+v.s;
  s+=`<path d="M200 92 C 226 92, ${(v.b[0]-24).toFixed(1)} ${(v.b[1]-40).toFixed(1)}, ${v.b[0].toFixed(1)} ${(v.b[1]-7).toFixed(1)}" class="v-el" marker-end="url(#m-a)"/>`;
  s+=`<rect x="262" y="16" width="134" height="44" rx="5" class="v-box"/>`+T(329,33,esc(o.bat[0]),"v-cap","middle")+T(329,51,esc(o.bat[1]),/\?/.test(o.bat[1])?"v-lab s c":"v-lab s","middle");
  s+=`<line x1="329" y1="60" x2="${v.b[0].toFixed(1)}" y2="${(v.b[1]-4).toFixed(1)}" class="v-dash"/>`;
  if(o.titre) s+=f2_rdt_et(14,22,o.titre,"start");
  return svg(204,s,o.alt||"Recharge d'une batterie : compteur, chargeur et batterie du véhicule");
}
/* voiture électrique branchée sur une borne : jauge de charge de la batterie (de a % à b %) */
function f2_rdt_borne(o){
  let s=ground(14,390,196)+T(52,40,"borne","v-cap","middle")+`<rect x="20" y="48" width="64" height="148" rx="6" class="v-body"/><rect x="26" y="58" width="52" height="24" rx="2" class="v-block"/>`;
  s+=T(52,74.5,esc(o.P),"v-lab s a","middle")+`<rect x="46" y="96" width="12" height="18" rx="3" class="v-box"/>`;
  const v=f2_rdt_veh("voiture",222,196); s+=v.s;
  s+=`<path d="M58 112 C 110 176, 170 168, ${(v.p[0]-4).toFixed(1)} ${(v.p[1]+2).toFixed(1)}" class="v-el" marker-end="url(#m-a)"/>`;
  const gx=222, gw=154, gy=62, X=p=>gx+gw*p/100;
  s+=T(gx+gw/2,24,esc(o.bat),"v-cap","middle")+`<rect x="${gx}" y="${gy-24}" width="${gw}" height="16" rx="2" class="v-box"/>`;
  s+=`<rect x="${gx}" y="${gy-24}" width="${(gw*o.a/100).toFixed(1)}" height="16" class="m-d" style="opacity:.55"/>`;
  s+=`<rect x="${X(o.a).toFixed(1)}" y="${gy-24}" width="${(X(o.b)-X(o.a)).toFixed(1)}" height="16" class="v-boxq"/>`;
  for(let p=10;p<100;p+=10) s+=L(X(p),gy-24,X(p),gy-20,"v-thin");
  s+=T(X(o.a),gy+6,`${o.a} %`,"v-lab s","middle")+T(X(o.b),gy+6,`${o.b} %`,"v-lab s","middle")+L(X(o.a),gy-8,X(o.a),gy-4,"v-ink")+L(X(o.b),gy-8,X(o.b),gy-4,"v-ink");
  if(o.eta) s+=f2_rdt_et(gx+gw/2,gy+30,o.eta);
  if(o.t) s+=f2_rdt_horloge(108,56,o.t);
  return svg(206,s,o.alt||"Voiture électrique en recharge sur une borne, jauge de la batterie");
}
/* panneau photovoltaïque en perspective, cotes, éclairement et puissance électrique fournie */
function f2_rdt_pv(o){
  const k=92, A=[66,204], len=o.L*k, dp=[o.l*k*0.46,-o.l*k*0.6], B=[A[0]+len,A[1]], C=[B[0]+dp[0],B[1]+dp[1]], D=[A[0]+dp[0],A[1]+dp[1]];
  let s=f2_rdt_ic("soleil",36,40)+T(64,32,`éclairement E = ${nf(o.E,0)} W/m²`,"v-lab s");
  s+=`<polygon points="${[A,B,C,D].map(P2).join(" ")}" class="v-box"/>`;
  for(let i=1;i<10;i++){ const t=i/10; s+=L(A[0]+t*len,A[1],D[0]+t*len,D[1],"v-thin"); }
  for(let j=1;j<6;j++){ const t=j/6; s+=L(A[0]+t*dp[0],A[1]+t*dp[1],B[0]+t*dp[0],B[1]+t*dp[1],"v-thin"); }
  [[0.32,0.2],[0.4,0.9],[0.88,0.32]].forEach(([u,w])=>{ const x=A[0]+u*len+w*dp[0], y=A[1]+w*dp[1]; s+=L(x-50,y-92,x-3,y-6,"v-f","f"); });
  s+=cote(A[0],B[0],A[1]+24,`${nf(o.L,2)} m`);
  s+=`<line x1="${A[0]-14}" y1="${A[1]}" x2="${(D[0]-14).toFixed(1)}" y2="${D[1].toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((A[0]+D[0])/2-20,(A[1]+D[1])/2+4,`${nf(o.l,2)} m`,"v-cap","end");
  const M=[(B[0]+C[0])/2,(B[1]+C[1])/2];
  s+=`<rect x="${(M[0]-3).toFixed(1)}" y="${(M[1]-7).toFixed(1)}" width="12" height="14" rx="2" class="v-body"/>`+L(M[0]+12,M[1],392,M[1],"v-el","a")+T(392,M[1]-23,"P électrique","v-lab s a","end")+T(392,M[1]-9,`${nf(o.P,0)} W`,"v-lab s a","end");
  if(o.eta){ const cx=(A[0]+B[0]+C[0]+D[0])/4, cy=(A[1]+C[1])/2; s+=`<rect x="${(cx-30).toFixed(1)}" y="${(cy-12).toFixed(1)}" width="60" height="21" rx="4" style="fill:var(--paper);stroke:none"/>`+T(cx,cy+4,esc(o.eta),/\?/.test(o.eta)?"v-lab c":"v-lab","middle"); }
  return svg(238,s,o.alt||"Panneau photovoltaïque éclairé par le soleil");
}
/* pompe de relevage : puisard, pompe immergée, conduite de refoulement, bassin haut ; hauteur H et débit */
function f2_rdt_relevage(o){
  let s=ground(14,46,140)+ground(164,390,140)+`<path d="M50 140 L50 232 L160 232 L160 140" class="v-ink"/>`+f2_rdt_eau(51,186,108,45)+`<path d="M51 186 q 6.75 -4 13.5 0 t 13.5 0 t 13.5 0 t 13.5 0 t 13.5 0 t 13.5 0 t 13.5 0 t 13.5 0" class="v-thin"/>`;
  s+=f2_rdt_ic("pompe",96,206,0.72);
  s+=`<polyline points="123,195.5 150,195.5 150,52 300,52 300,68" class="v-barO"/><polyline points="123,195.5 150,195.5 150,52 300,52 300,68" class="v-barI"/>`;
  s+=L(276,60,276,124,"v-ink")+L(276,124,384,124,"v-ink")+L(384,60,384,124,"v-ink")+L(286,124,286,140,"v-ink")+L(374,124,374,140,"v-ink")+f2_rdt_eau(277,92,106,31)+`<path d="M277 92 q 6.6 -4 13.25 0 t 13.25 0 t 13.25 0 t 13.25 0 t 13.25 0 t 13.25 0 t 13.25 0 t 13.25 0" class="v-thin"/>`;
  s+=L(166,128,166,92,"v-vec","k")+T(174,114,`Qv = ${esc(o.Q)}`,"v-lab s");
  s+=L(160,186,272,186,"v-dash")+L(254,70,294,70,"v-dash")+`<line x1="264" y1="186" x2="264" y2="70" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+Th(270,162,`H = ${esc(o.H)}`,"v-lab s");
  s+=`<rect x="10" y="34" width="40" height="34" rx="3" class="v-box"/>`+L(18,44,42,44,"v-thin")+L(18,52,42,52,"v-thin")+`<path d="M50 52 L66 52 L66 200 L76 200" class="v-el" marker-end="url(#m-a)"/>`+T(58,30,`Pa = ${esc(o.Pa)}`,"v-lab s a");
  if(o.eta) s+=f2_rdt_et(104,172,o.eta);
  s+=T(346,52,"bassin haut","v-cap","middle")+T(105,156,"puisard","v-cap","middle");
  return svg(244,s,o.alt||"Pompe de relevage : l'eau du puisard est refoulée vers le bassin haut");
}
/* monte-charge : treuil entraîné par un moteur, cabine chargée qui monte à vitesse constante */
function f2_rdt_monte(o){
  let s=ground(20,380,236)+L(150,64,150,236,"v-thin")+L(250,64,250,236,"v-thin")+`<rect x="140" y="58" width="120" height="8" class="v-body"/>`;
  s+=`<rect x="185" y="41" width="80" height="6" class="v-block"/><circle cx="185" cy="44" r="15" class="v-wheel"/>`+piv(185,44)+L(200,44,200,118,"v-ink");
  s+=f2_rdt_ic("moteur",290,44,0.85,true)+T(290,84,"moteur","v-cap","middle")+T(185,20,"treuil","v-cap","middle");
  s+=`<rect x="160" y="118" width="80" height="82" class="v-box"/><rect x="170" y="166" width="60" height="34" class="v-block"/>`+T(200,188,esc(o.m),"v-lab s","middle");
  s+=L(266,190,266,136,"v-f","f")+T(274,166,`v = ${esc(o.v)}`,"v-lab s");
  s+=L(394,44,328,44,"v-el","a")+T(394,28,`U = ${esc(o.U)}`,"v-lab s a","end")+T(394,64,`I = ${esc(o.I)}`,/\?/.test(o.I)?"v-lab s c":"v-lab s a","end");
  if(o.eta) s+=f2_rdt_et(158,48,o.eta,"end")+T(158,30,"rendement global","v-cap","end");
  return svg(248,s,o.alt||"Monte-charge : treuil entraîné par un moteur, cabine chargée en montée");
}
/* réducteur sur banc d'essai : arbre d'entrée en haut à gauche, arbre de sortie en bas à droite */
function f2_rdt_reduc(o){
  let s=`<rect x="40" y="61" width="112" height="10" class="v-block"/><rect x="248" y="103" width="110" height="14" class="v-block"/><rect x="150" y="34" width="100" height="122" rx="8" class="v-body"/>`;
  s+=f2_rdt_gear(178,66,12,12,"v-box")+f2_rdt_gear(188,110.3,32,30,"v-box")+L(188,110,250,110,"v-dash");
  s+=`<path d="M106 58 A5 11 0 1 0 112 58" class="v-thin" marker-end="url(#m-k)"/><path d="M300 98 A6 15 0 1 0 307 98" class="v-thin" marker-end="url(#m-k)"/>`;
  s+=T(10,26,"arbre d'entrée","v-cap")+T(10,46,`Ce = ${esc(o.Ce)}`,"v-lab s c")+T(10,92,`Ne = ${esc(o.Ne)}`,"v-lab s c");
  s+=T(392,74,"arbre de sortie","v-cap","end")+T(392,92,`Cs = ${esc(o.Cs)}`,"v-lab s c","end")+T(392,140,`Ns = ${esc(o.Ns)}`,"v-lab s c","end");
  s+=T(200,24,"réducteur","v-cap","middle")+f2_rdt_pp(200,160,"pertes");
  return svg(216,s,o.alt||"Réducteur sur banc d'essai : couples et vitesses des arbres d'entrée et de sortie");
}
/* deux solutions comparées (A en haut, B en bas) : prise → solution → objet entraîné.
   o.r = [{ic, nm, eta, x1 (fin de la flèche d'entrée), x2 (début de la flèche de sortie), plus(y)}] ; o.k : nature de la sortie ; o.pu ; o.eff = [pictogramme, nom] */
function f2_rdt_cmp(o){
  let s="";
  o.r.forEach((r,i)=>{ const y=70+i*112;
    s+=numLab(14,y,"AB"[i])+f2_rdt_ic("prise",52,y)+f2_rdt_fl(74,r.x1||146,y,"el","Pa","?");
    s+=T(196,y-44,esc(r.nm),"v-cap","middle")+f2_rdt_ic(r.ic,196,y)+f2_rdt_et(196,y+46,r.eta);
    if(r.plus) s+=r.plus(y);
    s+=f2_rdt_fl(r.x2||244,300,y,o.k,"Pu",o.pu)+f2_rdt_ic(o.eff[0],346,y)+multi(346,y+42,[].concat(o.eff[1]),"v-cap","middle",13);
  });
  return svg(244,s,o.alt||"Deux solutions comparées pour la même puissance utile");
}
/* journée d'un automatisme : manœuvres du moteur et veille permanente de l'électronique (portail, volet roulant ou barrière levante) */
function f2_rdt_veille(o){
  let s=f2_rdt_horloge(22,20,o.E);
  const man=`${o.n} manœuvres de ${o.tc} s par jour`, mot=[`moteur : Pu = ${o.Pu} W`,`η = ${o.eta}`], vei=[`veille : ${o.Pv} W`,"en permanence"];
  if(o.k==="portail"){
    s+=ground(10,390,214)+`<rect x="14" y="84" width="16" height="130" class="v-body"/><rect x="36" y="98" width="180" height="82" class="v-box"/>`;
    for(let x=54;x<216;x+=18) s+=L(x,98,x,180,"v-thin");
    s+=`<rect x="36" y="180" width="180" height="6" class="v-block"/>`; for(let x=38;x<212;x+=5) s+=`<path d="M${x} 186 L${x+2.5} 189.5 L${x+5} 186" class="v-thin"/>`;
    s+=`<rect x="170" y="192" width="56" height="22" rx="2" class="v-body"/>`+f2_rdt_gear(186,196,6,9,"v-body");
    s+=`<line x1="70" y1="84" x2="182" y2="84" class="v-thin" marker-start="url(#m-k)" marker-end="url(#m-k)"/>`+T(124,70,esc(man),"v-lab s","middle");
    s+=T(232,146,"moteur","v-cap")+multi(232,162,mot.map(t=>t.replace("moteur : ","")),"v-lab s","start",15)+L(230,186,222,196,"v-thin");
    s+=`<rect x="338" y="104" width="44" height="32" rx="3" class="v-box"/>`+L(360,136,360,214,"v-ink")+L(374,104,374,90,"v-thin")+`<circle cx="374" cy="88" r="2.5" class="v-pt"/>`+multi(396,54,vei,"v-lab s","end",15);
  } else if(o.k==="volet"){
    s+=`<rect x="84" y="38" width="200" height="180" class="v-block"/><rect x="108" y="70" width="152" height="136" class="v-box"/>`+f2_rdt_eau(109,150,150,55)+L(184,150,184,206,"v-thin")+L(109,178,259,178,"v-thin");
    s+=`<rect x="102" y="46" width="164" height="26" rx="3" class="v-body"/><rect x="120" y="53" width="128" height="12" rx="6" class="v-dash"/>`;
    s+=`<rect x="110" y="72" width="148" height="78" class="v-box"/>`; for(let y=80;y<150;y+=8) s+=L(110,y,258,y,"v-thin");
    s+=`<line x1="96" y1="84" x2="96" y2="146" class="v-thin" marker-start="url(#m-k)" marker-end="url(#m-k)"/>`+T(184,236,esc(man),"v-lab s","middle");
    s+=T(292,50,"moteur","v-cap")+multi(292,68,[`Pu = ${o.Pu} W`,`η = ${o.eta}`],"v-lab s","start",15)+L(290,62,248,59,"v-thin");
    s+=`<rect x="306" y="128" width="40" height="28" rx="3" class="v-box"/>`+L(336,128,336,114,"v-thin")+`<circle cx="336" cy="112" r="2.5" class="v-pt"/>`+L(306,142,284,142,"v-thin")+multi(396,178,vei,"v-lab s","end",15);
  } else {
    s+=ground(10,390,210)+`<rect x="40" y="104" width="56" height="106" rx="4" class="v-body"/><rect x="48" y="136" width="40" height="26" rx="2" class="v-dash"/><rect x="48" y="170" width="40" height="24" rx="2" class="v-dash"/>`;
    s+=`<rect x="84" y="108" width="290" height="12" rx="3" class="v-box"/>`; for(let x=120;x<370;x+=48) s+=`<rect x="${x}" y="108" width="22" height="12" class="m-d" style="opacity:.5"/>`;
    s+=piv(90,114)+`<path d="M384 102 A140 140 0 0 0 330 40" class="v-thin" marker-end="url(#m-k)"/>`+T(250,80,esc(man),"v-lab s","middle");
    s+=multi(106,148,mot,"v-lab s")+L(104,144,88,148,"v-thin")+multi(106,184,vei,"v-lab s","start",15)+L(104,180,88,182,"v-thin");
  }
  return svg(o.k==="volet"?242:222,s,o.alt||"Automatisme : manœuvres du moteur et consommation de veille");
}
/* site isolé : soleil → panneau → régulateur → onduleur → logement */
function f2_rdt_site(o){
  let s=f2_rdt_ic("soleil",30,36)+T(58,40,esc(o.H),"v-lab s")+L(48,56,66,86,"v-f","f")+L(30,62,44,90,"v-f","f");
  const y=114, X=[82,172,252,350];
  s+=f2_rdt_ic("pv",X[0],y)+f2_rdt_ic("variateur",X[1],y,0.85)+f2_rdt_ic("onduleur",X[2],y,0.85)+f2_rdt_ic("maison",X[3],y);
  s+=L(118,y,146,y,"v-el","a")+L(198,y,228,y,"v-el","a")+f2_rdt_fl(276,322,y,"el","E","?");
  [["panneau",o.S,o.ep],["régulateur",o.er],["onduleur",o.eo],["logement",o.B,"par jour"]].forEach((l,i)=>{ s+=T(X[i],y+42,l[0],"v-cap","middle"); l.slice(1).forEach((t,j)=>s+=T(X[i],y+58+j*16,esc(t),"v-lab s","middle")); });
  if(o.n) s+=T(X[0]+8,y-34,esc(o.n),"v-lab s c","start");
  return svg(214,s,o.alt||"Site isolé : panneaux, régulateur, onduleur et logement");
}
/* robot mobile : la batterie alimente deux branches en parallèle (propulsion et commande) */
function f2_rdt_para(o){
  let s=T(14,22,"robot mobile","v-cap")+`<rect x="6" y="30" width="388" height="180" rx="14" class="v-inf"/>`+`<circle cx="74" cy="214" r="14" class="v-wheel"/><circle cx="326" cy="214" r="14" class="v-wheel"/>`+piv(74,214)+piv(326,214);
  s+=T(48,92,"batterie","v-cap","middle")+f2_rdt_ic("batterie",48,120,0.85)+f2_rdt_et(48,156,o.pb);
  s+=L(72,120,100,120,"v-el")+L(100,74,100,166,"v-el")+`<circle cx="100" cy="120" r="3" class="v-pt"/>`+L(100,74,136,74,"v-el","a")+L(100,166,136,166,"v-el","a");
  s+=T(160,48,"variateur","v-cap","middle")+f2_rdt_ic("variateur",160,74,0.8)+f2_rdt_et(160,110,o.e1)+L(184,74,212,74,"v-el","a");
  s+=T(246,48,"moteurs","v-cap","middle")+f2_rdt_ic("moteur",242,74,0.75)+f2_rdt_et(246,110,o.e2)+f2_rdt_fl(280,322,74,"me","Pu",o.pu);
  s+=T(352,48,"roues","v-cap","middle")+f2_rdt_ic("roue",352,74,0.8);
  s+=T(160,140,"convertisseur","v-cap","middle")+f2_rdt_ic("variateur",160,166,0.8)+f2_rdt_et(160,202,o.e3)+f2_rdt_fl(184,270,166,"el","Pe",o.pe);
  s+=T(302,140,"électronique","v-cap","middle")+f2_rdt_ic("carte",302,166,0.9);
  return svg(232,s,o.alt||"Robot mobile : la batterie alimente en parallèle la propulsion et la commande");
}
/* chaîne de trois constituants en série, avec leurs pictogrammes. o.b = [[pictogramme, nom, texte η]] ; o.k : natures des 4 flèches ; o.a, o.u = [nom, valeur] ; o.bas */
function f2_rdt_ch3(o){
  const X=[100,200,300], y=92; let s="";
  o.b.forEach((b,i)=>{ s+=T(X[i],22,esc(b[1]),"v-cap","middle")+f2_rdt_et(X[i],40,b[2])+f2_rdt_ic(b[0],X[i],y,0.75); });
  s+=f2_rdt_fl(10,64,y,o.k[0],o.a[0],o.a[1]);
  [1,2].forEach(j=>{ const c=KL[o.k[j]]; s+=L(X[j-1]+34,y,X[j]-34,y,c[0],c[1]); });
  s+=f2_rdt_fl(336,390,y,o.k[3],o.u[0],o.u[1]);
  if(o.bas) s+=f2_rdt_et(200,148,o.bas);
  return svg(o.bas?158:150,s,o.alt||"Chaîne de puissance de trois constituants en série");
}
/* trottinette en mouvement : effort résistant, vitesse, batterie */
function f2_rdt_trott(o){
  const v=f2_rdt_veh("trott",200,196);
  let s=ground(20,380,196)+v.s+L(196,168,124,168,"v-f","f")+T(116,172,`F = ${esc(o.F)}`,"v-lab s","end")+T(116,188,"effort résistant","v-cap","end");
  s+=L(300,46,372,46,"v-f","f")+T(336,36,`v = ${esc(o.v)}`,"v-lab s","middle");
  s+=`<line x1="${v.b[0]}" y1="${v.b[1]+4}" x2="${v.b[0]-20}" y2="214" class="v-dash"/>`+T(v.b[0]-24,226,`batterie : ${o.pb}`,/\?/.test(o.pb)?"v-lab s c":"v-lab s","end");
  if(o.eta) s+=f2_rdt_et(14,30,o.eta,"start");
  return svg(234,s,o.alt||"Trottinette électrique en mouvement");
}

/* ===== figures : thermodynamique ===== */
/* hachures à 45° limitées au rectangle (x, y, w, h) */
function fx_thermo_hatch(x,y,w,h,st,cls){ let s=""; for(let a=-h+st/2;a<w;a+=st){ let x1=x+a, y1=y+h, x2=x+a+h, y2=y; if(a<0){ x1=x; y1=y+h+a; } if(a+h>w){ x2=x+w; y2=y+(a+h-w); } s+=L(x1,y1,x2,y2,cls||"v-hatch"); } return s; }
/* une couche de paroi (matériau m) dans le rectangle (x, y, w, h) */
function fx_thermo_couche(x,y,w,h,m){
  const R=c=>`<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" class="${c}"/>`;
  if(m==="isolant"){ let p=[]; for(let yy=y+4,i=0;yy<=y+h-4;yy+=7,i++) p.push(P2([i%2?x+w-4:x+4,yy])); return R("v-box")+`<polyline points="${p.join(" ")}" class="v-thin"/>`; }
  if(m==="brique"){ let s=R("v-body"); for(let yy=y+16,i=0;yy<y+h;yy+=16,i++){ s+=L(x,yy,x+w,yy,"v-thin"); } for(let yy=y,i=0;yy<y+h-2;yy+=16,i++){ const xm=x+w*(i%2?0.3:0.7); s+=L(xm,yy,xm,Math.min(yy+16,y+h),"v-thin"); } return s; }
  if(m==="beton"){ let s=R("v-body"); for(let yy=y+9,i=0;yy<y+h-4;yy+=13,i++) for(let xx=x+5+(i%2?5:0);xx<x+w-3;xx+=10) s+=`<circle cx="${xx.toFixed(1)}" cy="${yy}" r="1.3" class="v-pt"/>`; return s; }
  if(m==="bois"){ let s=R("v-block"); for(let xx=x+5;xx<x+w-2;xx+=6) s+=L(xx,y+3,xx,y+h-3,"v-hatch"); return s; }
  if(m==="platre") return R("v-block")+fx_thermo_hatch(x,y,w,h,11,"v-hatch");
  if(m==="metal") return R("v-body")+fx_thermo_hatch(x,y,w,h,5,"v-hatch");
  if(m==="verre") return `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" class="v-box" style="fill:var(--accent);fill-opacity:.14"/>`;
  return `<rect x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" class="v-thin"/>`;
}
/* paroi plane multicouche vue en coupe : o.e = épaisseurs (m), o.m = matériaux ("beton","brique","isolant","platre","bois","verre","air","metal") ;
   o.ti, o.te : températures affichées à gauche (intérieur) et à droite (extérieur) ; o.dir = +1 (flux vers la droite), −1 (vers la gauche), 0 (« ? »), null (pas de flèche) ;
   o.num : numéroter les couches ; o.lg, o.ld : légendes des deux côtés */
function fx_thermo_paroi(o){
  const tot=o.e.reduce((a,b)=>a+b,0), Wt=o.wt||150, w=o.e.map(e=>Math.max(30,e/tot*Wt)), Wp=w.reduce((a,b)=>a+b,0), x0=200-Wp/2, y1=46, y2=176;
  let s="", x=x0;
  o.e.forEach((e,i)=>{ s+=fx_thermo_couche(x,y1,w[i],y2-y1,o.m[i]); if(o.num) s+=numLab(x+w[i]/2,y2+20,String(i+1)); x+=w[i]; });
  s+=L(x0,y1-8,x0,y2+8,"v-ink")+L(x0+Wp,y1-8,x0+Wp,y2+8,"v-ink");
  s+=T(x0-10,y1+14,esc(o.lg||"intérieur"),"v-cap","end")+T(x0+Wp+10,y1+14,esc(o.ld||"extérieur"),"v-cap");
  if(o.ti) s+=T(x0-10,(y1+y2)/2+5,esc(o.ti),"v-lab s","end");
  if(o.te) s+=T(x0+Wp+10,(y1+y2)/2+5,esc(o.te),"v-lab s");
  if(o.dir) s+=(o.dir>0?L(x0-44,24,x0+Wp+44,24,"v-t","c"):L(x0+Wp+44,24,x0-44,24,"v-t","c"))+T(200,16,"Φ","v-lab c","middle");
  else if(o.dir===0) s+=L(x0-44,24,x0+Wp+44,24,"v-dash")+T(200,32,"?","v-q","middle");
  return svg(y2+(o.num?40:16),s,o.alt||"Paroi plane multicouche vue en coupe");
}
/* ballon d'eau chaude : cuve isolée, résistance chauffante, arrivée d'eau froide, départ d'eau chaude, pertes vers l'air ambiant.
   o.v, o.th, o.p, o.tf, o.ta : étiquettes (volume, température de l'eau, puissance, eau froide, air ambiant) ; o.pertes : flèches de pertes */
function fx_thermo_ballon(o){
  const x1=138, x2=262, y1=34, y2=226, ep=10, yr=y2-44;
  let s=`<rect x="${x1}" y="${y1}" width="${x2-x1}" height="${y2-y1}" rx="22" class="v-body"/>`;
  s+=`<rect x="${x1+ep}" y="${y1+ep}" width="${x2-x1-2*ep}" height="${y2-y1-2*ep}" rx="14" class="v-box" style="fill:var(--accent);fill-opacity:.1"/>`;
  let p=[]; for(let i=0;i<=10;i++) p.push(P2([166+i*6.8,yr+(i%2?-6:6)]));
  s+=`<polyline points="${p.join(" ")}" class="v-t"/>`+L(166,yr+6,166,y2+8,"v-ink")+L(234,yr+6,234,y2+8,"v-ink");
  s+=T(200,yr-14,"résistance","v-cap","middle");
  if(o.p) s+=T(244,y2+22,esc(o.p),"v-lab s");
  s+=L(58,y2-24,x1+ep+2,y2-24,"v-el","a")+T(58,y2-32,"eau froide","v-cap");
  if(o.tf) s+=T(58,y2-6,esc(o.tf),"v-lab s");
  s+=L(x2-ep-2,y1+30,374,y1+30,"v-t","c")+T(374,y1+20,"eau chaude","v-cap","end");
  if(o.v) s+=T(200,y1+72,esc(o.v),"v-lab s","middle");
  if(o.th) s+=T(200,y1+96,esc(o.th),"v-lab s","middle");
  s+=L(x2-3,y1+118,x2+16,y1+118,"v-thin")+T(x2+20,y1+122,"isolant","v-cap");
  if(o.pertes){ s+=L(x1-2,y1+118,x1-40,y1+118,"v-f","f")+T(x1-46,y1+122,"Φ","v-lab","end")+L(x2+2,y1+146,x2+40,y1+146,"v-f","f")+T(x2+46,y1+150,"Φ","v-lab"); }
  if(o.ta) s+=T(8,y2+22,esc(o.ta),"v-lab s");
  return svg(y2+32,s,o.alt||"Ballon d'eau chaude : cuve isolée chauffée par une résistance électrique");
}
/* composant électronique monté sur un dissipateur à ailettes, refroidi par l'air ambiant */
function fx_thermo_dissip(o){
  const xb=110, wb=180, yb=108;
  let s=`<rect x="${xb}" y="${yb}" width="${wb}" height="12" class="v-body"/>`;
  for(let i=0;i<10;i++){ const x=xb+4+i*(wb-12)/9; s+=`<rect x="${x.toFixed(1)}" y="${yb+12}" width="4" height="76" class="v-body"/>`; }
  s+=`<rect x="170" y="${yb-3}" width="60" height="3" style="fill:var(--coulomb);fill-opacity:.7;stroke:none"/>`;
  s+=`<rect x="172" y="${yb-25}" width="56" height="22" rx="2" class="v-block"/>`+L(172,yb-18,146,yb-18,"v-ink")+L(172,yb-14,146,yb-14,"v-ink")+L(172,yb-10,146,yb-10,"v-ink");
  s+=T(200,yb-32,esc(o.c||"composant"),"v-cap","middle");
  s+=L(250,yb-38,226,yb-4,"v-thin")+T(252,yb-42,"pâte thermique","v-cap");
  s+=T(xb+wb+10,yb+34,"dissipateur","v-cap")+T(xb+wb+10,yb+48,"à ailettes","v-cap");
  s+=L(xb-4,yb+66,xb-44,yb+66,"v-t","c")+T(xb-48,yb+70,"Φ","v-lab c","end")+L(xb+wb+4,yb+72,xb+wb+44,yb+72,"v-t","c")+T(xb+wb+48,yb+76,"Φ","v-lab c");
  s+=L(xb-30,yb+104,xb+wb+30,yb+104,"v-n","a")+T(200,yb+122,esc(o.a||"air ambiant"),"v-cap","middle");
  if(o.p) s+=T(8,20,esc(o.p),"v-lab s");
  return svg(yb+132,s,o.alt||"Composant électronique fixé sur un dissipateur à ailettes, refroidi par l'air");
}
/* schéma thermique équivalent : résistances thermiques en série entre des nœuds de température.
   o.n = étiquettes des nœuds (k + 1) ; o.r = [[nom, valeur]] (k résistances, k ≤ 4) ; o.phi : étiquette du flux ; o.cap : légende */
function fx_thermo_rth(o){
  const k=o.r.length, x0=60, x1=340, dx=(x1-x0)/k, y=86, w=Math.min(64,dx-30);
  let s=L(x0,y,x1,y,"v-ink")+L(x0+6,y-44,x1-6,y-44,"v-t","c")+T(200,y-52,esc(o.phi||"Φ"),"v-lab s c","middle");
  o.r.forEach((r,i)=>{ const cx=x0+dx*(i+0.5); s+=`<rect x="${(cx-w/2).toFixed(1)}" y="${y-10}" width="${w.toFixed(1)}" height="20" class="v-box"/>`+T(cx,y-17,esc(r[0]),"v-lab s","middle")+T(cx,y+26,esc(r[1]),"v-sm","middle"); });
  o.n.forEach((nm,i)=>{ const x=x0+dx*i; s+=`<circle cx="${x.toFixed(1)}" cy="${y}" r="4" class="v-pt"/>`+T(x,y+48,esc(nm),"v-lab s","middle"); });
  let h=y+62; if(o.cap){ s+=T(200,h+4,esc(o.cap),"v-cap","middle"); h+=16; }
  return svg(h,s,o.alt||"Schéma thermique équivalent : résistances thermiques en série");
}
/* température en fonction du temps : o.pts = [[t, θ], …] ; o.tm, o.ts (pas en t), o.y0, o.y1, o.ys (pas en θ) ; o.tl ; o.hl = [{y, lab}] ; o.vl = [{t, lab}] */
function fx_thermo_courbe(o){
  const X0=58, Y0=204, W=306, H=162, sx=W/o.tm, sy=H/(o.y1-o.y0), px=t=>X0+t*sx, py=v=>Y0-(v-o.y0)*sy;
  let s="";
  for(let t=0;t<=o.tm+1e-9;t+=o.ts) s+=L(px(t),Y0,px(t),Y0-H,"v-grid")+T(px(t),Y0+16,nf(t,2),"v-lab s","middle");
  for(let v=o.y0;v<=o.y1+1e-9;v+=o.ys) s+=L(X0,py(v),X0+W,py(v),"v-grid")+T(X0-6,py(v)+4,nf(v,1),"v-lab s","end");
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k");
  (o.hl||[]).forEach(h=>{ s+=L(X0,py(h.y),X0+W,py(h.y),"v-dash"); if(h.lab) s+=T(h.x==null?X0+W-2:px(h.x),py(h.y)+(h.dy||-6),esc(h.lab),"v-cap",h.a||"end"); });
  (o.vl||[]).forEach(v=>{ s+=L(px(v.t),Y0,px(v.t),Y0-H,"v-dash"); if(v.lab) s+=T(px(v.t)+(v.dx||4),Y0-H+(v.dy||12),esc(v.lab),"v-cap",v.a||"start"); });
  s+=`<polyline points="${o.pts.map(p=>P2([px(p[0]),py(p[1])])).join(" ")}" class="v-curve"/>`;
  s+=T(X0+W+12,Y0+34,esc(o.tl||"t (min)"),"v-cap","end")+T(X0+8,Y0-H-6,"θ (°C)","v-cap");
  return svg(244,s,o.alt||"Température en fonction du temps");
}
/* casserole d'eau sur une plaque chauffante : o.nums = numéros des flèches [conduction, convection, rayonnement] */
function fx_thermo_modes(o){
  const nb=o.nums;
  let s=`<rect x="96" y="194" width="208" height="16" rx="3" class="v-body"/>`+L(110,193,290,193,"v-t")+T(200,232,"plaque chauffante","v-cap","middle");
  s+=`<path d="M122 108 L126 188 L274 188 L278 108" class="v-ink" style="stroke-width:3"/>`+L(278,114,352,106,"v-ink")+L(278,122,352,114,"v-ink");
  s+=`<path d="M126 128 L274 128 L272 186 L128 186 Z" style="fill:var(--accent);fill-opacity:.12;stroke:none"/>`+L(125,128,275,128,"v-thin");
  s+=T(200,120,"eau","v-cap","middle");
  s+=L(160,206,160,172,"v-t","c")+numLab(142,168,String(nb[0]));
  s+=`<path d="M236 176 C 268 172 268 142 236 140 C 210 138 206 170 226 174" class="v-n" marker-end="url(#m-a)"/>`+numLab(304,150,String(nb[1]));
  s+=`<path d="M92 196 q -6 -8 -12 -4 t -12 -4 t -12 -4 t -12 -4" class="v-t" marker-end="url(#m-c)"/>`+numLab(40,158,String(nb[2]));
  return svg(242,s,"Casserole d'eau posée sur une plaque chauffante, trois flèches numérotées");
}

/* ======================================================================
   RENDEMENT, PERTES, FLUX DE PUISSANCE
   ====================================================================== */
/* constituants : article, nom, « du … », nature des puissances absorbée et utile, plage de rendement, puissances absorbées possibles */
const CONST=[
  {un:"Un",nm:"moteur électrique",de:"du moteur",pa:"électrique",pu:"mécanique sur son arbre",e:[0.78,0.92],P:[400,750,1100,1500,2200,3000],ic:"moteur",k:["el","me"],n:["électrique","mécanique"]},
  {un:"Un",nm:"réducteur à engrenages",de:"du réducteur",pa:"mécanique sur l'arbre d'entrée",pu:"mécanique sur l'arbre de sortie",e:[0.6,0.97],P:[200,350,500,800,1200],ic:"reducteur",k:["me","me"],n:["arbre d'entrée","arbre de sortie"]},
  {un:"Un",nm:"chargeur de batterie",de:"du chargeur",pa:"électrique sur le réseau",pu:"électrique à la batterie",e:[0.82,0.94],P:[300,600,1200,2300,3600],ic:"chargeur",k:["el","el"],n:["réseau","vers la batterie"]},
  {un:"Un",nm:"onduleur photovoltaïque",de:"de l'onduleur",pa:"électrique continue",pu:"électrique alternative",e:[0.9,0.98],P:[1500,2500,3000,5000],ic:"onduleur",k:["el","el"],n:["continu","alternatif"]},
  {un:"Une",nm:"pompe centrifuge",de:"de la pompe",pa:"mécanique sur son arbre",pu:"hydraulique",e:[0.55,0.8],P:[500,750,1100,1500,2200],ic:"pompe",k:["me","hy"],n:["arbre","eau"]},
  {un:"Un",nm:"variateur de vitesse",de:"du variateur",pa:"électrique sur le réseau",pu:"électrique au moteur",e:[0.94,0.98],P:[750,1500,2200,4000],ic:"variateur",k:["el","el"],n:["réseau","vers le moteur"]}
];
const etaIn=r=>Math.round((r[0]+Math.random()*(r[1]-r[0]))*100)/100;
/* figure d'un constituant de CONST : o.eta, o.a (valeur absorbée), o.u (valeur utile), o.p (pertes) */
const f2_rdt_cfig=(c,o)=>f2_rdt_conv({ic:c.ic,nm:c.nm,eta:o.eta,a:["Pa",o.a,c.k[0]],u:["Pu",o.u,c.k[1]],na:c.n[0],nu:c.n[1],p:o.p});
/* chaînes types : blocs (source, 3 constituants, charge), rendements possibles, nature des 4 flèches */
const CHN=[
  {nm:"d'un vélo à assistance électrique",b:[["Batterie"],["Contrôleur"],["Moteur"],["Réducteur"],["Roue"]],e:[[0.9,0.97],[0.75,0.88],[0.85,0.95]],k:["el","el","me","me"],f:1},
  {nm:"d'un robot mobile",b:[["Batterie"],["Hacheur"],["Moteur"],["Engrenages"],["Roues"]],e:[[0.92,0.98],[0.7,0.85],[0.8,0.92]],k:["el","el","me","me"],f:1},
  {nm:"d'un portail automatique",b:[["Réseau"],["Variateur"],["Moteur"],["Réducteur"],["Pignon"]],e:[[0.94,0.98],[0.75,0.85],[0.55,0.75]],k:["el","el","me","me"],f:1},
  {nm:"d'une pompe de relevage",b:[["Réseau"],["Variateur"],["Moteur"],["Pompe"],["Eau"]],e:[[0.94,0.98],[0.8,0.9],[0.55,0.75]],k:["el","el","me","hy"],f:0},
  {nm:"d'une éolienne",b:[["Rotor"],["Multipli-","cateur"],["Généra-","trice"],["Onduleur"],["Réseau"]],e:[[0.9,0.97],[0.88,0.95],[0.94,0.98]],k:["me","me","el","el"],f:0}
];
const FN=["Alimenter","Moduler","Convertir","Transmettre","Agir"];
/* figure d'une chaîne type : o.p = étiquettes des 4 flèches, o.eta = textes des 3 rendements, o.l = pertes */
const chFig=(c,o)=>fx_rend_chaine({b:c.b.map((t,i)=>({t,f:c.f?FN[i]:null,e:i&&i<4?o.eta[i-1]:null,l:o.l&&i&&i<4?o.l[i-1]:null})),p:[null,...o.p,null],k:[null,...c.k,null]});
const EMPTY=["",""];
const bn=(c,i)=>c.b[i].join(" ").replace(/- /g,"");
/* courbe de rendement d'un moteur : pertes constantes a + pertes variables b·P² ; maximum en P* = √(a/b) */
const etaCurve=(Pm,em)=>{ const k=(1/em-1)/2, a=k*Pm, b=k/Pm; return P=>P/(P+a+b*P*P); };

POOLS["ener-rendement"]={
  titre:"Rendements et flux de puissance",
  fiche:{t:"Rendement et pertes",l:[
    `${F(`η = ${FRAC("Pu","Pa")}`)} (sans unité, inférieur à 1) ; pertes ${F("Pp = Pa − Pu")}, dissipées en chaleur.`,
    `Puissance à fournir en entrée : ${F(`Pa = ${FRAC("Pu","η")}`)} (on divise : l'amont fournit aussi les pertes).`,
    `Constituants en série : ${F("η = η1·η2·η3…")} ; la puissance de sortie d'un bloc est la puissance d'entrée du suivant.`,
    `Sur un cycle ou une journée : ${F(`η = ${FRAC("Eu","Ea")}`)} avec ${F("E = P·t")} pour chaque phase ; les consommations à l'arrêt font chuter ce rendement.`,
    "Pièges : multiplier par η au lieu de diviser, additionner les rendements, confondre le plus faible rendement et les plus grandes pertes (en W)."]},
  count:{1:4,2:4,3:3},
  1:[
    /* rendement à partir de Pa et Pu */
    ()=>{ const c=rnd(CONST), eta=etaIn(c.e), Pa=rnd(c.P), Pu=Math.round(Pa*eta), inP=Math.random()<0.5, r=Pu/Pa;
      return {fig:f2_rdt_cfig(c,{eta:"η = ?",a:`${nf(Pa,0)} W`,u:`${nf(Pu,0)} W`,p:"pertes"}),ctx:`Au point de fonctionnement nominal, ${c.un.toLowerCase()} ${c.nm} absorbe une puissance ${c.pa} Pa = ${nf(Pa,0)} W et fournit une puissance ${c.pu} Pu = ${nf(Pu,0)} W.`,
        q:`Calcule le rendement ${c.de}${inP?", en %":" (valeur décimale)"}.`,type:"num",ans:inP?r*100:r,tolA:inP?0.6:0.006,unit:inP?"%":"",
        expl:`${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(Pu,0),nf(Pa,0))} = ${inP?`${nf(r,4)}, soit ${U(r*100,"%")}`:U(r,"")}. Le rendement est sans unité et inférieur à 1 : ${nf(Pa-Pu,0)} W sont perdus.`}; },
    /* pertes à partir de Pa et η, ou rendement à partir des pertes */
    ()=>{ const c=rnd(CONST), eta=etaIn(c.e), Pa=rnd(c.P);
      if(Math.random()<0.5){ const Pp=Pa*(1-eta);
        return {fig:f2_rdt_cfig(c,{eta:`η = ${e2(eta)}`,a:`${nf(Pa,0)} W`,u:"",p:"Pp = ?"}),ctx:`${c.un} ${c.nm} absorbe Pa = ${nf(Pa,0)} W ; son rendement vaut η = ${e2(eta)}.`,q:"Quelle puissance ce constituant perd-il ?",type:"num",ans:Pp,tolR:0.02,unit:"W",
          expl:`Puissance utile : Pu = η·Pa = ${e2(eta)} × ${nf(Pa,0)} = ${nf(eta*Pa,1)} W. ${F("Pp = Pa − Pu = Pa·(1 − η)")} = ${nf(Pa,0)} × ${e2(1-eta)} = ${U(Pp,"W")}, dissipés en chaleur.`}; }
      const Pp=Math.round(Pa*(1-eta)), r=(Pa-Pp)/Pa;
      return {fig:f2_rdt_cfig(c,{eta:"η = ?",a:`${nf(Pa,0)} W`,u:"",p:`Pp = ${nf(Pp,0)} W`}),ctx:`${c.un} ${c.nm} absorbe Pa = ${nf(Pa,0)} W ; un essai montre que ses pertes valent ${nf(Pp,0)} W.`,q:"À partir des pertes mesurées, calcule le rendement de ce constituant (valeur décimale).",type:"num",ans:r,tolA:0.006,unit:"",
        expl:`Pu = Pa − Pp = ${nf(Pa,0)} − ${nf(Pp,0)} = ${nf(Pa-Pp,0)} W. ${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(Pa-Pp,0),nf(Pa,0))} = ${U(r,"")}.`}; },
    /* puissance absorbée à partir de la puissance utile */
    ()=>{ const s=rnd([["Le moteur d'un tapis de convoyage","fournir une puissance mécanique",[0.8,0.9],[550,750,1100,1500],{s:["prise","réseau"],c:["moteur","moteur"],e:["tapis","tapis"],k:["el","me"]}],
          ["La pompe d'un arrosage automatique","fournir une puissance hydraulique",[0.55,0.75],[300,450,600,900],{s:["prise","réseau"],c:["pompe","pompe"],e:["arroseur","arroseurs"],k:["el","hy"]}],
          ["Le moteur de propulsion d'un drone","fournir une puissance mécanique à l'hélice",[0.8,0.9],[120,180,250,400],{s:["batterie","batterie"],c:["moteur","moteur"],e:["helice","hélice"],k:["el","me"]}],
          ["L'onduleur d'une installation photovoltaïque","délivrer une puissance électrique au réseau",[0.94,0.98],[1800,2400,3000,4500],{s:["pv","panneaux"],c:["onduleur","onduleur"],e:["reseau","réseau"],k:["el","el"]}],
          ["Le réducteur d'un portail coulissant","fournir une puissance mécanique au pignon",[0.5,0.75],[60,90,120,150],{s:["moteur","moteur"],c:["reducteur","réducteur"],e:["portail","pignon et portail"],k:["me","me"]}]]);
      const eta=etaIn(s[2]), Pu=rnd(s[3]), Pa=Pu/eta;
      return {fig:f2_rdt_scene({...s[4],a:["Pa","?",s[4].k[0]],u:["Pu",`${nf(Pu,0)} W`,s[4].k[1]],eta:`η = ${e2(eta)}`,p:"pertes"}),ctx:`${s[0]} doit ${s[1]} Pu = ${nf(Pu,0)} W. Son rendement vaut η = ${e2(eta)}.`,q:"Quelle puissance absorbée Pa faut-il lui fournir en entrée ?",type:"num",ans:Pa,tolR:0.02,unit:"W",
        expl:`${F(`η = ${FRAC("Pu","Pa")}`)}, donc ${F(`Pa = ${FRAC("Pu","η")}`)} = ${FRAC(nf(Pu,0),e2(eta))} = ${U(Pa,"W")}. On divise par η : l'entrée fournit la puissance utile et les pertes (${nf(Pa-Pu,0)} W).`}; },
    /* choisir la bonne relation */
    ()=>{ const ex=rnd([{ic:"moteur",nm:"exemple : un moteur électrique",k:["el","me"],n:["électrique","mécanique"]},{ic:"pompe",nm:"exemple : une pompe centrifuge",k:["me","hy"],n:["mécanique","hydraulique"]},{ic:"reducteur",nm:"exemple : un réducteur",k:["me","me"],n:["arbre d'entrée","arbre de sortie"]}]);
      const fg=(a,pp)=>f2_rdt_conv({ic:ex.ic,nm:ex.nm,eta:"rendement η",a:["Pa",a,ex.k[0]],u:["Pu","",ex.k[1]],na:ex.n[0],nu:ex.n[1],p:pp});
      if(Math.random()<0.5){ const m=mc(`Pa = ${FRAC("Pu","η")}`,["Pa = Pu × η","Pa = Pu − η",`Pa = ${FRAC("η","Pu")}`]);
        return {fig:fg("?","pertes Pp"),q:"Quelle relation donne la puissance absorbée Pa d'un constituant à partir de sa puissance utile Pu et de son rendement η ?",type:"ch",...m,
          expl:`${F(`η = ${FRAC("Pu","Pa")}`)}, donc ${F(`Pa = ${FRAC("Pu","η")}`)}. Contrôle : η < 1, donc Pa > Pu, ce qui est cohérent (l'entrée fournit aussi les pertes). Multiplier par η donnerait Pa < Pu, ce qui est impossible.`}; }
      const m=mc(`Pp = ${FRAC("Pu·(1 − η)","η")}`,["Pp = Pu·(1 − η)",`Pp = ${FRAC("Pu","η")}`,"Pp = Pu·η"]);
      return {fig:fg("","Pp = ?"),q:"Un constituant de rendement η fournit la puissance utile Pu. Quelle relation donne ses pertes Pp ?",type:"ch",...m,
        expl:`${F("Pp = Pa − Pu")} avec ${F(`Pa = ${FRAC("Pu","η")}`)} : Pp = ${FRAC("Pu","η")} − Pu = ${F(FRAC("Pu·(1 − η)","η"))}. Piège : Pu·(1 − η) serait juste si l'on partait de Pa (Pp = Pa·(1 − η)).`}; },
    /* rendement global d'une chaîne (figure) */
    ()=>{ const c=rnd(CHN), es=c.e.map(etaIn), eg=es[0]*es[1]*es[2];
      return {fig:chFig(c,{p:[EMPTY,EMPTY,EMPTY,EMPTY],eta:es.map(e=>`η = ${e2(e)}`)}),ctx:`Chaîne de puissance ${c.nm} : les rendements des trois constituants intermédiaires sont indiqués sur la figure.`,
        q:`Calcule le rendement global de la chaîne, de « ${bn(c,0)} » à « ${bn(c,4)} » (valeur décimale).`,type:"num",ans:eg,tolA:0.006,unit:"",
        expl:`Pour des constituants en série, les rendements se multiplient : ${F("η = η1·η2·η3")} = ${es.map(e2).join(" × ")} = ${U(eg,"")}. Il est plus petit que chacun des trois rendements.`}; },
    /* compléter une valeur d'un flux de puissance */
    ()=>{ const c=rnd(CHN), es=c.e.map(etaIn), k=rnd([0,1,2]), P0=rnd([400,500,600,800,1000,1200,1500,2000]);
      const Pw=[P0]; for(let i=0;i<3;i++) Pw.push(i<k?Math.round(Pw[i]*es[i]):Pw[i]*es[i]);
      const ans=Pw[k]*es[k], nm=bn(c,k+1).toLowerCase(), lab=Pw.map((p,i)=>i<=k?[`P${i}`,`${nf(p,0)} W`]:[`P${i}`,i===k+1?"?":""]);
      return {fig:chFig(c,{p:lab,eta:es.map(e=>`η = ${e2(e)}`)}),ctx:`Flux de puissance ${c.nm} : Pi désigne la puissance transmise par la flèche i.`,
        q:`Quelle puissance P${k+1} sort du bloc « ${nm} » ?`,type:"num",ans,tolR:0.02,unit:"W",
        expl:`La puissance de sortie d'un bloc vaut η fois sa puissance d'entrée : ${F(`P${k+1} = η${k+1}·P${k}`)} = ${e2(es[k])} × ${nf(Pw[k],0)} = ${U(ans,"W")}.`}; },
    /* rendement énergétique d'une recharge */
    ()=>{ const s=rnd([["d'une trottinette électrique",[0.4,0.5,0.6],"trott"],["d'un vélo à assistance électrique",[0.5,0.6,0.7],"velo"],["d'une voiture électrique",[45,52,60,75],"voiture"],["d'un robot de tonte",[0.3,0.4,0.5],"tondeuse"],["d'un scooter électrique",[1.8,2.4,3],"scooter"]]);
      const eta=etaIn([0.8,0.93]), Ea=rnd(s[1]), d=Ea<10?3:1, Eu=Math.round(Ea*eta*10**d)/10**d, r=Eu/Ea;
      return {fig:f2_rdt_recharge({veh:s[2],cpt:`${nf(Ea,d)} kWh`,bat:["énergie stockée",`${nf(Eu,d)} kWh`],titre:"rendement de la recharge : ?"}),ctx:`Pendant une recharge complète de la batterie ${s[0]}, le compteur indique ${nf(Ea,d)} kWh prélevés sur le réseau ; la batterie a stocké ${nf(Eu,d)} kWh.`,
        q:"Calcule le rendement énergétique de cette recharge, en %.",type:"num",ans:r*100,tolA:0.6,unit:"%",
        expl:`Sur une durée, ${F(`η = ${FRAC("Eu","Ea")}`)} (comme avec les puissances) = ${FRAC(nf(Eu,d),nf(Ea,d))} = ${nf(r,4)}, soit ${U(r*100,"%")}. Les ${nf(Ea-Eu,d)} kWh restants ont chauffé le chargeur et la batterie.`}; },
    /* repérer un résultat impossible */
    ()=>{ const Pa=rnd([400,600,800,1200,1500]), eta=etaIn([0.7,0.9]), Pu=Math.round(Pa*eta), wr=Pa/Pu;
      const m=mc("Il est faux : un rendement ne peut pas dépasser 1, l'élève a inversé Pu et Pa",["Il est juste : le moteur fournit plus de puissance qu'il n'en reçoit",`Il est juste, mais il faut l'écrire en % : ${nf(wr*100,0)} %`,"Il est faux : le rendement se calcule par Pa − Pu"]);
      return {fig:f2_rdt_banc({Pa:`${nf(Pa,0)} W`,Pu:`${nf(Pu,0)} W`}),ctx:`Essai d'un moteur : puissance électrique absorbée ${nf(Pa,0)} W, puissance mécanique fournie ${nf(Pu,0)} W. Un élève écrit : η = ${FRAC(nf(Pa,0),nf(Pu,0))} = ${nf(wr,2)}.`,
        q:"Que penses-tu du rendement calculé par l'élève ?",type:"ch",...m,
        expl:`${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(Pu,0),nf(Pa,0))} = ${nf(Pu/Pa,2)}. Un constituant ne crée pas d'énergie : Pu < Pa, donc η < 1. La différence Pa − Pu = ${nf(Pa-Pu,0)} W représente les pertes, pas le rendement.`}; },
    /* que deviennent les pertes ? */
    ()=>{ const [nm,cause,er,ic,kk]=rnd([["moteur électrique","à l'effet Joule dans les bobinages, aux pertes dans le fer et aux frottements",[0.75,0.92],"moteur",["el","me"]],["réducteur à engrenages","aux frottements entre les dents et dans les roulements",[0.7,0.95],"reducteur",["me","me"]],
          ["variateur électronique","à la conduction et aux commutations des transistors",[0.94,0.98],"variateur",["el","el"]],["câble d'alimentation","à l'effet Joule dans les conducteurs",[0.95,0.99],"cable",["el","el"]],["chargeur de batterie","aux composants électroniques (transistors, transformateur)",[0.8,0.93],"chargeur",["el","el"]]]);
      const eta=etaIn(er), m=mc("Elle est dissipée sous forme de chaleur : le constituant s'échauffe",["Elle est stockée dans le constituant et restituée à l'arrêt","Elle est renvoyée vers la source d'énergie","Elle est transmise au constituant suivant de la chaîne"]);
      return {fig:f2_rdt_conv({ic,nm,eta:`η = ${e2(eta)}`,a:["Pa","100 %",kk[0]],u:["Pu",`${nf(eta*100,0)} %`,kk[1]],q:`${nf((1-eta)*100,0)} % de Pa : que deviennent-ils ?`}),q:`Le rendement d'un ${nm} vaut ${e2(eta)}. Que devient la puissance qui n'est pas transmise en sortie ?`,type:"ch",...m,
        expl:`${F("Pp = Pa − Pu")} représente ${nf((1-eta)*100,0)} % de la puissance absorbée. Ces pertes sont dues ${cause} : elles sont converties en chaleur, d'où l'échauffement (et parfois un refroidissement nécessaire).`}; },
    /* rendement global et plus petit rendement */
    ()=>{ const C=rnd([{s:"d'un tapis de convoyage",b:[["moteur","moteur"],["reducteur","réducteur"],["courroie","courroie"]],r:[[0.7,0.84],[0.85,0.89],[0.9,0.98]],k:["el","me","me","me"]},
          {s:"du robot sumo de la classe",b:[["variateur","hacheur"],["moteur","moteur"],["reducteur","réducteur"]],r:[[0.9,0.98],[0.7,0.84],[0.85,0.89]],k:["el","el","me","me"]},
          {s:"d'un portail coulissant",b:[["variateur","variateur"],["moteur","moteur"],["visfin","roue et vis","roue et vis sans fin"]],r:[[0.9,0.98],[0.85,0.89],[0.7,0.84]],k:["el","el","me","me"]}]);
      const es=C.r.map(etaIn), eg=es[0]*es[1]*es[2], mn=Math.min(...es), mx=Math.max(...es), mean=(es[0]+es[1]+es[2])/3;
      const m=mc(`Il vaut ${nf(eg,2)} : il est inférieur au plus petit des rendements`,[`Il vaut ${e2(mn)} : c'est le rendement du constituant le moins bon`,`Il vaut ${nf(mean,2)} : c'est la moyenne des trois rendements`,`Il vaut ${e2(mx)} : c'est le rendement du meilleur constituant`]);
      return {fig:f2_rdt_ch3({b:C.b.map((b,i)=>[b[0],b[1],`η${i+1} = ${e2(es[i])}`]),k:C.k,a:["Pa",""],u:["Pu",""],bas:"rendement global de la chaîne : ?"}),
        q:`La chaîne de puissance ${C.s} comporte trois constituants en série (${C.b.map(b=>b[2]||b[1]).join(", ")}), de rendements ${es.map(e2).join(" ; ")}. Que peut-on dire de son rendement global ?`,type:"ch",...m,
        expl:`${F("η = η1·η2·η3")} = ${es.map(e2).join(" × ")} = ${nf(eg,3)}. Multiplier par des nombres inférieurs à 1 fait diminuer le résultat : le rendement global est toujours inférieur au plus petit des rendements (${e2(mn)}).`}; },
    /* lire le point de rendement maximal */
    ()=>{ const o=rnd([{xm:2,xs:0.25,v:[0.5,0.75,1,1.25]},{xm:4,xs:0.5,v:[1,1.5,2,2.5]},{xm:5,xs:0.5,v:[1.5,2,2.5,3]},{xm:10,xs:1,v:[3,4,5,6,7]}]);
      const Pm=rnd(o.v), em=etaIn([0.84,0.93]), f=etaCurve(Pm,em);
      const opts=[0.1*o.xm,0.3*o.xm,0.5*o.xm,0.7*o.xm,o.xm].map(x=>Math.round(x/o.xs)*o.xs).filter(x=>Math.abs(x-Pm)>=0.18*o.xm), wr=shuffle(opts).slice(0,3);
      const m=mc(`${nf(Pm,2)} kW`,wr.map(x=>`${nf(x,2)} kW`));
      return {fig:fx_rend_courbe({c:[{f,lab:"moteur",lx:o.xm*0.84,ly:-12}],xm:o.xm,xs:o.xs,xl:"Pu (kW)",mx:true,ymin:40}),ctx:"La courbe donne le rendement d'un moteur en fonction de la puissance mécanique utile qu'il fournit.",
        q:"Pour quelle puissance utile le rendement du moteur est-il maximal ?",type:"ch",...m,
        expl:`On lit l'abscisse du sommet de la courbe : ${F(`Pu = ${nf(Pm,2)} kW`)}, où η ≈ ${pc(em,0)}. À faible charge, les pertes constantes (fer, ventilation) pèsent lourd ; à forte charge, les pertes par effet Joule augmentent : le rendement est maximal entre les deux.`}; }
  ],
  2:[
    /* puissance utile F·v puis puissance de la batterie */
    ()=>{ const s=rnd([["Vélo à assistance électrique : le moteur doit vaincre un effort résistant",[25,30,35,40,45],[20,22,25]],["Trottinette électrique : les roues doivent vaincre un effort résistant",[30,40,50,60],[15,18,20,25]],
          ["Fauteuil roulant électrique : les roues doivent vaincre un effort résistant",[40,50,60,80],[4,5,6]],["Robot de livraison : les roues doivent vaincre un effort résistant",[60,80,100,120],[5,6,7]],["Chariot de golf électrique : les roues doivent vaincre un effort résistant",[50,70,90,110],[5,6,8]]]);
      const Fr=rnd(s[1]), vk=rnd(s[2]), v=vk/3.6, e1=etaIn([0.94,0.98]), e2_=etaIn([0.75,0.88]), e3=etaIn([0.85,0.95]), Pu=Fr*v, eg=e1*e2_*e3, Pb=Pu/eg;
      const fig=fx_rend_chaine({b:[{t:["Batterie"],f:"Alimenter"},{t:["Contrôleur"],e:`η1 = ${e2(e1)}`,f:"Moduler"},{t:["Moteur"],e:`η2 = ${e2(e2_)}`,f:"Convertir"},{t:["Réducteur"],e:`η3 = ${e2(e3)}`,f:"Transmettre"},{t:["Roues"],f:"Agir"}],
        p:[null,["Pbat","?"],EMPTY,EMPTY,["Pu","?"],null],k:[null,"el","el","me","me",null]});
      const ctx=`${s[0]} F = ${Fr} N à la vitesse constante v = ${vk} km/h.`;
      return [{fig,ctx,q:"Calcule la puissance utile Pu que la chaîne de puissance doit fournir aux roues.",type:"num",ans:Pu,tolR:0.02,unit:"W",
          expl:`v = ${FRAC(vk,"3,6")} = ${nf(v,3)} m/s. ${F("Pu = F·v")} = ${Fr} × ${nf(v,3)} = ${U(Pu,"W")}.`},
        {fig,ctx,q:"Quelle puissance la batterie doit-elle fournir ?",type:"num",ans:Pb,tolR:0.02,unit:"W",
          expl:`${F("η = η1·η2·η3")} = ${e2(e1)} × ${e2(e2_)} × ${e2(e3)} = ${nf(eg,4)}. ${F(`Pbat = ${FRAC("Pu","η")}`)} = ${FRAC(nf(Pu,1),nf(eg,4))} = ${U(Pb,"W")}.`}]; },
    /* flux de puissance : deux valeurs à compléter */
    ()=>{ const c=rnd(CHN), es=c.e.map(etaIn), P0=rnd([500,800,1000,1200,1500,2000,2500,3000]), P2=P0*es[0]*es[1], Pp=P2*(1-es[2]);
      const fig=chFig(c,{p:[["P0",`${nf(P0,0)} W`],["P1",""],["P2","?"],["P3",""]],eta:es.map(e=>`η = ${e2(e)}`),l:[null,null,"?"]});
      const b3=bn(c,3).toLowerCase(), ctx=`Flux de puissance ${c.nm} : la puissance P0 fournie par « ${bn(c,0)} » et les rendements des trois constituants sont connus.`;
      return [{fig,ctx,q:"Complète le flux de puissance : calcule la puissance P2.",type:"num",ans:P2,tolR:0.02,unit:"W",
          expl:`P1 = η1·P0 = ${e2(es[0])} × ${nf(P0,0)} = ${nf(P0*es[0],1)} W, puis ${F("P2 = η2·P1")} = ${e2(es[1])} × ${nf(P0*es[0],1)} = ${U(P2,"W")} (ou directement P2 = η1·η2·P0).`},
        {fig,ctx,q:`Quelle puissance le bloc « ${b3} » dissipe-t-il (flèche « ? » vers le bas) ?`,type:"num",ans:Pp,tolR:0.02,unit:"W",
          expl:`Le bloc reçoit P2 = ${nf(P2,1)} W et fournit P3 = η3·P2 = ${nf(P2*es[2],1)} W. ${F("Pp = P2 − P3 = P2·(1 − η3)")} = ${nf(P2,1)} × ${e2(1-es[2])} = ${U(Pp,"W")}.`}]; },
    /* diagramme des flux : constituant qui dissipe le plus */
    ()=>{ const FL=[{nm:["Variateur","Moteur","Réducteur"],e:[[0.88,0.98],[0.75,0.92],[0.6,0.92]],k:["el","el","me","me"],s:"d'un convoyeur"},{nm:["Hacheur","Moteur","Réducteur"],e:[[0.85,0.97],[0.7,0.88],[0.72,0.95]],k:["el","el","me","me"],s:"d'un robot mobile"},
          {nm:["Chargeur","Batterie","Onduleur","Moteur"],e:[[0.85,0.94],[0.88,0.96],[0.94,0.98],[0.85,0.94]],k:["el","el","el","el","me"],s:"d'un véhicule électrique, de la prise à l'arbre du moteur"},{nm:["Moteur","Pompe","Conduite"],e:[[0.75,0.92],[0.55,0.85],[0.7,0.95]],k:["el","me","hy","hy"],s:"d'une station de pompage"}];
      const o=draw(()=>{ const c=rnd(FL), t=Math.floor(Math.random()*c.nm.length), es=c.e.map(etaIn), P=[rnd([800,1000,1200,1500,2000,2500,3000])]; es.forEach(e=>P.push(Math.round(P[P.length-1]*e))); const ls=es.map((_,i)=>P[i]-P[i+1]), srt=ls.slice().sort((a,b)=>b-a); return {c,es,P,ls,ok:srt[0]>=1.15*srt[1]&&ls.indexOf(srt[0])===t}; },o=>o.ok);
      const i=o.ls.indexOf(Math.max(...o.ls)), r=o.P[i+1]/o.P[i], fig=fx_rend_flux({nm:o.c.nm,P:o.P,k:o.c.k});
      return [{fig,ctx:`Diagramme des flux de puissance ${o.c.s} : la largeur de chaque bande est proportionnelle à la puissance, les branches vers le bas représentent les pertes.`,
          q:"Quel constituant dissipe la plus grande puissance ?",type:"ch",ch:o.c.nm,ok:i,
          expl:`Pertes : ${o.c.nm.map((n,j)=>`${n.toLowerCase()} ${nf(o.P[j],0)} − ${nf(o.P[j+1],0)} = ${nf(o.ls[j],0)} W`).join(" ; ")}. La plus grande perte est celle du bloc ${F(o.c.nm[i].toLowerCase())} (la branche la plus large).`},
        {fig,q:`Calcule le rendement du bloc « ${o.c.nm[i].toLowerCase()} » (valeur décimale).`,type:"num",ans:r,tolA:0.006,unit:"",
          expl:`${F(`η = ${FRAC("Ps","Pe")}`)} = ${FRAC(nf(o.P[i+1],0),nf(o.P[i],0))} = ${U(r,"")}.`}]; },
    /* moteur à courant continu : mesures électriques et mécaniques */
    ()=>{ const o=draw(()=>{ const Uu=rnd([12,24,36,48]), I=rnd([2,3,4,5,6,8,10,12]), N=rnd([1500,2000,2500,3000,3600]), eta=etaIn([0.65,0.88]); const w=N*2*Math.PI/60, C=Math.round(eta*Uu*I/w*1000)/1000; return {Uu,I,N,w,C,Pa:Uu*I,Pu:C*w}; },o=>o.Pa>=40&&o.C>=0.05);
      const r=o.Pu/o.Pa, ctx=`Essai d'un moteur à courant continu : tension U = ${o.Uu} V, courant I = ${nf(o.I,0)} A ; sur l'arbre, couple C = ${nf(o.C,3)} N·m à N = ${nf(o.N,0)} tr/min.`, fig=f2_rdt_banc({U:`${o.Uu} V`,I:`${nf(o.I,0)} A`,C:`${nf(o.C,3)} N·m`,N:`${nf(o.N,0)} tr/min`});
      return [{fig,ctx,q:"Calcule la puissance mécanique fournie par le moteur.",type:"num",ans:o.Pu,tolR:0.02,unit:"W",
          expl:`${F(`ω = ${FRAC("2π·N","60")}`)} = ${FRAC(`2π × ${nf(o.N,0)}`,"60")} = ${nf(o.w,1)} rad/s. ${F("Pu = C·ω")} = ${nf(o.C,3)} × ${nf(o.w,1)} = ${U(o.Pu,"W")}.`},
        {fig,ctx,q:"Déduis-en le rendement du moteur (valeur décimale).",type:"num",ans:r,tolA:0.006,unit:"",
          expl:`${F("Pa = U·I")} = ${o.Uu} × ${nf(o.I,0)} = ${nf(o.Pa,0)} W. ${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(o.Pu,1),nf(o.Pa,0))} = ${U(r,"")}.`}]; },
    /* énergie consommée par jour */
    ()=>{ const s=rnd([["La pompe d'une piscine fournit une puissance hydraulique",[400,550,750],[0.45,0.6],[6,8,10],{c:["pompe","pompe"],e:["piscine","piscine"],k:["el","hy"]}],
          ["Le ventilateur d'une ventilation mécanique fournit une puissance aéraulique",[40,60,80],[0.35,0.5],[24],{c:["ventilateur","ventilateur"],e:["vmc","air extrait"],k:["el","hy"]}],
          ["Le moteur d'un tapis de convoyage fournit une puissance mécanique",[750,1100,1500],[0.75,0.88],[7,8,10],{c:["moteur","moteur"],e:["tapis","tapis"],k:["el","me"]}],
          ["La pompe d'un puits fournit une puissance hydraulique",[250,370,550],[0.4,0.6],[3,4,5],{c:["pompe","pompe"],e:["cuve","réservoir"],k:["el","hy"]}]]);
      const Pu=rnd(s[1]), eta=etaIn(s[2]), h=rnd(s[3]), Pa=Pu/eta, E=Pa*h/1000, ctx=`${s[0]} Pu = ${nf(Pu,0)} W pendant ${h} h par jour. Rendement global de l'ensemble (électrique → utile) : η = ${e2(eta)}.`;
      const fig=f2_rdt_scene({s:["prise","réseau"],c:s[4].c,e:s[4].e,a:["Pa","?",s[4].k[0]],u:["Pu",`${nf(Pu,0)} W`,s[4].k[1]],eta:`η = ${e2(eta)}`,p:"pertes",clk:`${h} h par jour`});
      return [{fig,ctx,q:"Quelle puissance électrique l'ensemble absorbe-t-il ?",type:"num",ans:Pa,tolR:0.02,unit:"W",expl:`${F(`Pa = ${FRAC("Pu","η")}`)} = ${FRAC(nf(Pu,0),e2(eta))} = ${U(Pa,"W")}.`},
        {fig,ctx,q:"Quelle énergie électrique consomme-t-il par jour, en kWh ?",type:"num",ans:E,tolR:0.02,unit:"kWh",
          expl:`${F("E = Pa·t")} = ${nf(Pa,1)} W × ${h} h = ${nf(Pa*h,0)} Wh, soit ${U(E,"kWh")}.`}]; },
    /* lire le rendement sur une courbe puis calculer la puissance absorbée */
    ()=>{ const o=draw(()=>{ const g0=rnd([{xm:4,xs:0.5},{xm:5,xs:0.5},{xm:10,xs:1},{xm:2,xs:0.25}]), PA=g0.xs*rnd([2,3,4,5,6,7]), Pm=g0.xs*rnd([3,4,5,6]), eA=rnd([0.75,0.8,0.85,0.9]);
          const q=1/eA-1, b=q/(Pm*Pm/PA+PA), a=b*Pm*Pm, em=1/(1+2*b*Pm); return {...g0,PA,Pm,eA,a,b,em}; },o=>o.PA<=o.xm*0.8&&Math.abs(o.PA-o.Pm)>=o.xs&&o.em<=0.95&&o.em-o.eA>=0.012);
      const f=P=>P/(P+o.a+o.b*P*P), Pa=o.PA/o.eA;
      const fig=fx_rend_courbe({c:[{f,lab:"moteur",lx:o.xm*0.9,ly:-12,pts:[{x:o.PA,t:"A",dx:-8,dy:-10,a:"end"}]}],xm:o.xm,xs:o.xs,xl:"Pu (kW)",ymin:40});
      const ctx=`Rendement d'un moteur en fonction de la puissance utile. Au point de fonctionnement A, il fournit Pu = ${nf(o.PA,2)} kW.`;
      return [{fig,ctx,q:"Lis sur la courbe le rendement du moteur au point A.",type:"num",ans:o.eA*100,tolA:1.1,unit:"%",
          expl:`À l'abscisse ${nf(o.PA,2)} kW, la courbe passe par la graduation ${U(o.eA*100,"%")}, soit η = ${e2(o.eA)}.`},
        {fig,ctx,q:"Calcule la puissance électrique absorbée par le moteur au point A.",type:"num",ans:Pa,tolR:0.02,unit:"kW",
          expl:`${F(`Pa = ${FRAC("Pu","η")}`)} = ${FRAC(nf(o.PA,2),e2(o.eA))} = ${U(Pa,"kW")} ; les pertes valent ${nf(Pa-o.PA,3)} kW.`}]; },
    /* comparer deux solutions : puissance puis énergie économisées */
    ()=>{ const s=rnd([["un convoyeur","motoréducteur à roue et vis sans fin","motoréducteur à engrenages hélicoïdaux",[0.5,0.62],[0.8,0.9],[750,1100,1500],
            {A:{ic:"visfin",nm:"motoréducteur à roue et vis sans fin"},B:{ic:"engrenages",nm:"motoréducteur à engrenages hélicoïdaux"},k:"me",eff:["tapis","convoyeur"]}],
          ["une pompe de circulation","pompe à vitesse fixe et vanne de réglage","pompe à vitesse variable",[0.3,0.4],[0.5,0.6],[150,250,400],
            {A:{ic:"pompe",nm:"pompe à vitesse fixe et vanne",x2:258,plus:y=>f2_rdt_ic("vanne",247,y,0.8)},B:{ic:"pompe",nm:"pompe à vitesse variable",x1:128,plus:y=>f2_rdt_ic("variateur",146,y,0.5)+L(160,y,173,y,"v-el","a")},k:"hy",eff:["radiateur",["circuit de","chauffage"]]}],
          ["un ventilateur","moteur asynchrone standard","moteur à haut rendement",[0.72,0.8],[0.86,0.92],[1100,1500,2200],
            {A:{ic:"moteur",nm:"moteur asynchrone standard"},B:{ic:"moteur",nm:"moteur à haut rendement"},k:"me",eff:["ventilateur","ventilateur"]}]]);
      const eA=etaIn(s[3]), eB=etaIn(s[4]), Pu=rnd(s[5]), h=rnd([1500,2000,3000,4000]), dP=Pu/eA-Pu/eB, dE=dP*h/1000;
      const data=table(["Solution","Rendement global"],[[`A : ${s[1]}`,e2(eA)],[`B : ${s[2]}`,e2(eB)]]), ctx=`Pour entraîner ${s[0]}, qui demande une puissance utile Pu = ${nf(Pu,0)} W, on compare deux solutions.`;
      const fig=f2_rdt_cmp({r:[{...s[6].A,eta:`η = ${e2(eA)}`},{...s[6].B,eta:`η = ${e2(eB)}`}],k:s[6].k,pu:`${nf(Pu,0)} W`,eff:s[6].eff});
      return [{fig,data,ctx,q:"Quelle puissance électrique la solution B permet-elle d'économiser par rapport à la solution A ?",type:"num",ans:dP,tolR:0.02,unit:"W",
          expl:`${F(`Pa = ${FRAC("Pu","η")}`)} : A absorbe ${FRAC(nf(Pu,0),e2(eA))} = ${nf(Pu/eA,1)} W, B absorbe ${FRAC(nf(Pu,0),e2(eB))} = ${nf(Pu/eB,1)} W. Économie : ${U(dP,"W")}.`},
        {fig,data,ctx,q:`L'installation fonctionne ${nf(h,0)} h par an. Quelle énergie la solution B économise-t-elle par an, en kWh ?`,type:"num",ans:dE,tolR:0.02,unit:"kWh",
          expl:`${F("ΔE = ΔP·t")} = ${nf(dP/1000,4)} kW × ${nf(h,0)} h = ${U(dE,"kWh")}.`}]; },
    /* réducteur : couples et vitesses mesurés */
    ()=>{ const o=draw(()=>{ const Ce=rnd([0.8,1.2,1.5,2,2.5,3]), Ne=rnd([1400,1500,2800,3000]), k=rnd([5,8,10,12,15,20,25]), eta=etaIn([0.6,0.95]); const Cs=Math.round(Ce*k*eta*10)/10; return {Ce,Ne,k,Cs,Ns:Ne/k}; },o=>o.Cs/(o.Ce*o.k)<0.97);
      const we=o.Ne*2*Math.PI/60, ws=we/o.k, Pe=o.Ce*we, Ps=o.Cs*ws, r=Ps/Pe, ctx=`Banc d'essai d'un réducteur : arbre d'entrée ${nf(o.Ce,1)} N·m à ${nf(o.Ne,0)} tr/min ; arbre de sortie ${nf(o.Cs,1)} N·m à ${nf(o.Ns,1)} tr/min.`, fig=f2_rdt_reduc({Ce:`${nf(o.Ce,1)} N·m`,Ne:`${nf(o.Ne,0)} tr/min`,Cs:`${nf(o.Cs,1)} N·m`,Ns:`${nf(o.Ns,1)} tr/min`});
      return [{fig,ctx,q:"Calcule la puissance mécanique reçue par le réducteur sur son arbre d'entrée.",type:"num",ans:Pe,tolR:0.02,unit:"W",
          expl:`${F(`ωe = ${FRAC("2π·Ne","60")}`)} = ${FRAC(`2π × ${nf(o.Ne,0)}`,"60")} = ${nf(we,1)} rad/s. ${F("Pe = Ce·ωe")} = ${nf(o.Ce,1)} × ${nf(we,1)} = ${U(Pe,"W")}.`},
        {fig,ctx,q:"Calcule le rendement du réducteur (valeur décimale).",type:"num",ans:r,tolA:0.006,unit:"",
          expl:`ωs = ${FRAC(`2π × ${nf(o.Ns,1)}`,"60")} = ${nf(ws,2)} rad/s ; Ps = Cs·ωs = ${nf(o.Cs,1)} × ${nf(ws,2)} = ${nf(Ps,1)} W. ${F(`η = ${FRAC("Ps","Pe")}`)} = ${FRAC(nf(Ps,1),nf(Pe,1))} = ${U(r,"")}. Le couple est multiplié par ${nf(o.Cs/o.Ce,2)} seulement, et non par ${o.k} : c'est l'effet des pertes.`}]; },
    /* panneau photovoltaïque : puissance reçue et rendement */
    ()=>{ const Lp=rnd([1.65,1.72,1.76,2.0]), lp=rnd([0.99,1.0,1.13]), Gs=rnd([800,900,1000]), eta=etaIn([0.16,0.22]), S=Lp*lp, Pr=Gs*S, Pe=Math.round(Pr*eta), r=Pe/Pr;
      const ctx=`Un panneau photovoltaïque de ${nf(Lp,2)} m × ${nf(lp,2)} m reçoit un éclairement solaire de ${nf(Gs,0)} W/m². Il fournit alors une puissance électrique de ${nf(Pe,0)} W.`, fig=f2_rdt_pv({L:Lp,l:lp,E:Gs,P:Pe,eta:"η = ?"});
      return [{fig,ctx,q:"Quelle puissance lumineuse le panneau reçoit-il ?",type:"num",ans:Pr,tolR:0.02,unit:"W",
          expl:`Surface : S = ${nf(Lp,2)} × ${nf(lp,2)} = ${nf(S,4)} m². ${F("P_reçue = E·S")} = ${nf(Gs,0)} × ${nf(S,4)} = ${U(Pr,"W")}.`},
        {fig,ctx,q:"Calcule le rendement du panneau, en %.",type:"num",ans:r*100,tolA:0.3,unit:"%",
          expl:`${F(`η = ${FRAC("P_élec","P_reçue")}`)} = ${FRAC(nf(Pe,0),nf(Pr,1))} = ${nf(r,4)}, soit ${U(r*100,"%")}. Environ ${pc(1-r,0)} de la lumière reçue n'est pas convertie en électricité.`}]; },
    /* énergie prélevée au réseau pour recharger une batterie */
    ()=>{ const s=rnd([["d'un vélo à assistance électrique",36,[11,14,17],"velo"],["d'une trottinette électrique",48,[10,12,15],"trott"],["d'un robot de tonte",25.2,[5,6,7.5],"tondeuse"],["d'un scooter électrique",72,[30,40,50],"scooter"],["d'un fauteuil roulant électrique",24,[40,50,60,75],"fauteuil"]]);
      const Q=rnd(s[2]), eta=etaIn([0.8,0.92]), Eb=s[1]*Q, Ew=Eb/eta, kw=Ew>=1000;
      return {fig:f2_rdt_recharge({veh:s[3],cpt:`? ${kw?"kWh":"Wh"}`,eta:`η = ${e2(eta)}`,bat:["batterie déchargée",`${nf(s[1],1)} V · ${nf(Q,1)} Ah`]}),ctx:`La batterie ${s[0]} (tension ${nf(s[1],1)} V, capacité ${nf(Q,1)} Ah) est entièrement déchargée. Le chargeur a un rendement de ${e2(eta)}.`,
        q:`Quelle énergie faut-il prélever sur le réseau pour la recharger complètement, en ${kw?"kWh":"Wh"} ?`,type:"num",ans:kw?Ew/1000:Ew,tolR:0.02,unit:kw?"kWh":"Wh",
        expl:`Énergie stockée : ${F("E = U·Q")} = ${nf(s[1],1)} × ${nf(Q,1)} = ${nf(Eb,1)} Wh. Énergie prélevée : ${F(`E_réseau = ${FRAC("E","η")}`)} = ${FRAC(nf(Eb,1),e2(eta))} = ${kw?`${nf(Ew,1)} Wh, soit ${U(Ew/1000,"kWh")}`:U(Ew,"Wh")}.`}; },
    /* pompe de relevage : puissance hydraulique et rendement global */
    ()=>{ const H=rnd([6,8,10,12,15,20]), Qh=rnd([2,3,4,5,6,8,10]), eta=etaIn([0.35,0.6]), Qv=Qh/3600, Pu=1000*g*H*Qv, Pa=Math.round(Pu/eta), r=Pu/Pa;
      const ctx=`Une pompe de relevage élève de l'eau (ρ = 1 000 kg/m³) sur une hauteur H = ${H} m avec un débit Qv = ${Qh} m³/h. Elle absorbe une puissance électrique de ${nf(Pa,0)} W. g = 9,81 m/s².`, fig=f2_rdt_relevage({H:`${H} m`,Q:`${Qh} m³/h`,Pa:`${nf(Pa,0)} W`,eta:"η = ?"});
      return [{fig,ctx,q:"Calcule la puissance hydraulique utile Pu = ρ·g·H·Qv fournie à l'eau.",type:"num",ans:Pu,tolR:0.02,unit:"W",
          expl:`Qv = ${FRAC(`${Qh} m³`,"3 600 s")} = ${nf(Qv,6)} m³/s. ${F("Pu = ρ·g·H·Qv")} = 1 000 × 9,81 × ${H} × ${nf(Qv,6)} = ${U(Pu,"W")}.`},
        {fig,ctx,q:"Calcule le rendement global de la pompe (électrique → hydraulique), valeur décimale.",type:"num",ans:r,tolA:0.006,unit:"",
          expl:`${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(Pu,1),nf(Pa,0))} = ${U(r,"")}.`}]; },
    /* monte-charge : courant absorbé par le moteur */
    ()=>{ const m=rnd([150,200,250,300,400,500]), v=rnd([0.2,0.25,0.3,0.4,0.5]), Uu=rnd([220,240]), eta=etaIn([0.55,0.75]), Pu=m*g*v, I=Pu/(eta*Uu);
      return {fig:f2_rdt_monte({m:`${m} kg`,v:`${nf(v,2)} m/s`,U:`${Uu} V`,I:"?",eta:`η = ${e2(eta)}`}),ctx:`Un monte-charge élève une charge totale de ${m} kg à la vitesse constante de ${nf(v,2)} m/s. Le rendement global (électrique → levage) vaut ${e2(eta)} ; le moteur, à courant continu, est alimenté sous une tension continue U = ${Uu} V. g = 9,81 m/s².`,
        q:"Quel courant le moteur absorbe-t-il pendant la montée ?",type:"num",ans:I,tolR:0.02,unit:"A",
        expl:`Puissance utile de levage : ${F("Pu = m·g·v")} = ${m} × 9,81 × ${nf(v,2)} = ${nf(Pu,1)} W. ${F(`Pa = ${FRAC("Pu","η")}`)} = ${FRAC(nf(Pu,1),e2(eta))} = ${nf(Pu/eta,1)} W. En continu ${F("Pa = U·I")}, donc ${F(`I = ${FRAC("Pa","U")}`)} = ${FRAC(nf(Pu/eta,1),Uu)} = ${U(I,"A")}.`}; }
  ],
  3:[
    /* exigence de rendement global et choix du constituant à remplacer */
    ()=>{ const SY=[{s:"d'un convoyeur",nm:["Variateur","Moteur","Réducteur","Courroie"],e:[[0.94,0.96],[0.78,0.9],[0.6,0.85],[0.88,0.95]],k:["el","el","me","me","me"]},
          {s:"d'un véhicule électrique, de la prise aux roues",nm:["Chargeur","Batterie","Onduleur","Moteur"],e:[[0.78,0.93],[0.8,0.95],[0.9,0.96],[0.78,0.93]],k:["el","el","el","el","me"]},
          {s:"d'une presse hydraulique",nm:["Moteur","Pompe","Distributeur","Vérin"],e:[[0.8,0.93],[0.62,0.9],[0.8,0.95],[0.72,0.95]],k:["el","me","hy","hy","me"]},
          {s:"d'un ascenseur",nm:["Variateur","Moteur","Réducteur","Poulie"],e:[[0.94,0.96],[0.82,0.92],[0.55,0.75],[0.9,0.96]],k:["el","el","me","me","me"]}];
      const cas=Math.random()<0.6?"A":"B";
      const o=draw(()=>{ const c=rnd(SY), es=c.e.map(etaIn), eg=es.reduce((a,b)=>a*b,1), sr=es.slice().sort((a,b)=>a-b), G1=eg*0.97/sr[0], G2=eg*0.97/sr[1];
          const X=cas==="A"?Math.round((G1+G2)/2*100)/100:Math.round(G1*(1.05+Math.random()*0.06)*100)/100; return {c,es,eg,G1,G2,X}; },
        o=>new Set(o.es).size===4&&(cas==="A"?far(o.X,o.G1,0.03)&&far(o.X,o.G2,0.03)&&o.X<o.G1:o.X<0.95));
      const i=o.es.indexOf(Math.min(...o.es)), ok=cas==="A"?i:4, Gk=o.es.map(e=>o.eg*0.97/e);
      const fig=fx_rend_chaine({b:o.c.nm.map((t,j)=>({t:[t],e:`η = ${e2(o.es[j])}`})),p:[["Pa",""],EMPTY,EMPTY,EMPTY,["Pu",""]],k:o.c.k});
      const ctx=`Chaîne de puissance ${o.c.s}. Exigence du cahier des charges : rendement global au moins égal à ${e2(o.X)}.`;
      return [{fig,ctx,q:"Calcule le rendement global actuel de la chaîne (valeur décimale).",type:"num",ans:o.eg,tolA:0.006,unit:"",
          expl:`${F("η = η1·η2·η3·η4")} = ${o.es.map(e2).join(" × ")} = ${U(o.eg,"")} < ${e2(o.X)} : l'exigence n'est pas satisfaite.`},
        {fig,ctx,q:"On ne peut remplacer qu'un seul constituant, par un modèle de rendement 0,97. Lequel faut-il remplacer pour satisfaire l'exigence ?",type:"ch",ch:[...o.c.nm,"Aucun : un seul remplacement ne suffit pas"],ok,
          expl:`En remplaçant le constituant k : ${F(`η' = ${FRAC("η × 0,97","ηk")}`)}. ${o.c.nm.map((n,j)=>`${n.toLowerCase()} : ${nf(Gk[j],3)}`).join(" ; ")}. Le gain est le plus grand pour le plus faible rendement (${o.c.nm[i].toLowerCase()}), quelle que soit sa place dans la chaîne. ${cas==="A"?`Seul ce remplacement donne η' ≥ ${e2(o.X)}.`:`Même ce remplacement ne donne que ${nf(o.G1,3)} < ${e2(o.X)} : il faudrait remplacer au moins deux constituants.`}`}]; },
    /* consommation journalière avec veille et exigence */
    ()=>{ const s=rnd([["Portail automatique","manœuvres (ouverture ou fermeture)","l'électronique de commande et le récepteur radio","portail"],["Volet roulant motorisé","manœuvres (montée ou descente)","le récepteur radio et l'alimentation","volet"],["Barrière levante de parking","manœuvres (levée ou baisse)","l'automate et les détecteurs","barriere"]]);
      const o=draw(()=>{ const n=rnd([10,15,20,25,30,40]), tc=rnd([15,20,30,40,50]), Pu=rnd([60,80,100,120,150,200]), eta=etaIn([0.35,0.55]), Pv=rnd([2,3,4,5,6,8]), Emax=rnd([100,150,200,250,300,400]);
          const Em=Pu/eta*tc*n/3600, Ev=Pv*24; return {n,tc,Pu,eta,Pv,Emax,Em,Ev,E:Em+Ev}; },o=>far(o.E,o.Emax,0.06));
      const ok=o.E<=o.Emax, ctx=`${s[0]} : ${o.n} ${s[1]} par jour, de ${o.tc} s chacune, pendant lesquelles le moteur fournit Pu = ${o.Pu} W avec un rendement global de ${e2(o.eta)} (du réseau à la charge). En permanence, ${s[2]} consomment ${o.Pv} W (veille).`, fig=f2_rdt_veille({k:s[3],n:o.n,tc:o.tc,Pu:o.Pu,eta:e2(o.eta),Pv:o.Pv,E:"E = ? Wh par jour"});
      return [{fig,ctx,q:"Calcule l'énergie électrique consommée par jour, en Wh.",type:"num",ans:o.E,tolR:0.02,unit:"Wh",
          expl:`Manœuvres : ${F(`Pa = ${FRAC("Pu","η")}`)} = ${FRAC(o.Pu,e2(o.eta))} = ${nf(o.Pu/o.eta,1)} W pendant ${o.n} × ${o.tc} = ${nf(o.n*o.tc,0)} s, soit ${FRAC(`${nf(o.Pu/o.eta,1)} × ${nf(o.n*o.tc,0)}`,"3 600")} = ${nf(o.Em,1)} Wh. Veille : ${o.Pv} W × 24 h = ${o.Ev} Wh. ${F("E = Σ P·t")} = ${U(o.E,"Wh")}.`},
        {fig,ctx,q:`Exigence : consommation journalière au plus ${o.Emax} Wh. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.E,0)} Wh ${ok?"≤":">"} ${o.Emax} Wh : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."} La veille représente ${pc(o.Ev/o.E,0)} de la consommation : ${o.Ev>o.Em?"c'est le premier poste à réduire, bien avant le rendement du moteur.":"le rendement des manœuvres reste le premier levier."}`}]; },
    /* rendement énergétique d'un cycle (profil de puissance) */
    ()=>{ const o=draw(()=>{ const m=rnd([200,300,400,500]), v=rnd([0.4,0.5,0.6]), t1=rnd([15,20,25]), eta=etaIn([0.55,0.72]), P2=rnd([100,150,200]), t2=rnd([30,40,50,60]), P3=rnd([400,500,600,800]);
          const Pu=m*g*v, P1=Math.round(Pu/eta/50)*50; return {m,v,t1,P1,P2,t2,P3,Pu}; },o=>o.P1>=1.5*o.P3);
      const h=o.v*o.t1, Eu=o.m*g*h, Ea=o.P1*o.t1+o.P2*o.t2+o.P3*o.t1, ec=Eu/Ea, em=Eu/(o.P1*o.t1), st=niceStep(o.P1*1.3,5), pm=Math.ceil(o.P1*1.3/st)*st;
      const fig=fx_rend_profil({ph:[{d:o.t1,P:o.P1,n:"montée"},{d:o.t2,P:o.P2,n:"attente"},{d:o.t1,P:o.P3,n:"descente"}],pm,u:"W"});
      const ctx=`Cycle d'un monte-charge : montée d'une charge de ${o.m} kg à ${nf(o.v,1)} m/s pendant ${o.t1} s, attente en haut, puis descente à vide. La figure donne la puissance électrique absorbée. g = 9,81 m/s².`;
      return [{fig,ctx,q:"Calcule l'énergie électrique absorbée sur un cycle complet, en kJ.",type:"num",ans:Ea/1000,tolR:0.02,unit:"kJ",
          expl:`Aire sous la courbe : ${F("Ea = Σ P·t")} = ${nf(o.P1,0)} × ${o.t1} + ${o.P2} × ${o.t2} + ${o.P3} × ${o.t1} = ${nf(Ea,0)} J, soit ${U(Ea/1000,"kJ")}.`},
        {fig,ctx,q:"L'énergie utile du cycle est l'énergie potentielle gagnée par la charge. Calcule le rendement énergétique du cycle, en %.",type:"num",ans:ec*100,tolA:0.6,unit:"%",
          expl:`h = v·t = ${nf(o.v,1)} × ${o.t1} = ${nf(h,1)} m ; ${F("Eu = m·g·h")} = ${o.m} × 9,81 × ${nf(h,1)} = ${nf(Eu,0)} J. ${F(`η = ${FRAC("Eu","Ea")}`)} = ${FRAC(nf(Eu,0),nf(Ea,0))} = ${nf(ec,4)}, soit ${U(ec*100,"%")}. Pendant la montée seule, η = ${pc(em,0)} : l'attente et la descente consomment sans fournir d'énergie utile.`}]; },
    /* piège : pertes les plus grandes et constituant à remplacer */
    ()=>{ const nm=["Moteur","Pompe","Vérin"], NA=["Le moteur","La pompe","Le vérin"];
      const pat=rnd([[0,1],[0,2],[1,2]]);
      const o=draw(()=>{ const es=[etaIn([0.78,0.95]),etaIn([0.72,0.93]),etaIn([0.72,0.95])], P0=rnd([1000,1500,2000,2500,3000,4000]); const P=[P0,P0*es[0],P0*es[0]*es[1],P0*es[0]*es[1]*es[2]], ls=[0,1,2].map(i=>P[i]-P[i+1]);
          const iL=ls.indexOf(Math.max(...ls)), iE=es.indexOf(Math.min(...es)), se=es.slice().sort((a,b)=>a-b), sl=ls.slice().sort((a,b)=>b-a); return {es,P0,P,ls,iL,iE,ok:iL===pat[0]&&iE===pat[1]&&se[1]-se[0]>=0.02&&sl[0]>=1.08*sl[1]}; },o=>o.ok);
      const fig=fx_rend_chaine({b:[{t:["Réseau"]},...nm.map((t,j)=>({t:[t],e:`η = ${e2(o.es[j])}`})),{t:["Charge"]}],p:[null,["P0",`${nf(o.P0,0)} W`],EMPTY,EMPTY,EMPTY,null],k:[null,"el","me","hy","me",null]});
      const ctx="Groupe hydraulique : le moteur entraîne la pompe, qui alimente le vérin. La puissance absorbée P0 et les rendements sont indiqués.";
      return [{fig,ctx,q:"Calcule les pertes de chacun des trois constituants : lequel dissipe la plus grande puissance ?",type:"ch",ch:nm,ok:o.iL,
          expl:`Pertes : ${nm.map((n,j)=>`${n.toLowerCase()} ${nf(o.P[j],0)} × ${e2(1-o.es[j])} = ${nf(o.ls[j],0)} W`).join(" ; ")}. ${NA[o.iL]} perd le plus, bien que son rendement ne soit pas le plus faible : placé en amont, il traite une puissance plus grande.`},
        {fig,ctx,q:"Pour améliorer le plus possible le rendement global, on remplace un seul constituant par un modèle de rendement 0,97. Lequel faut-il remplacer ?",type:"ch",ch:nm,ok:o.iE,
          expl:`${F(`η' = ${FRAC("η × 0,97","ηk")}`)} : le gain est d'autant plus grand que ηk est petit. Il faut remplacer le constituant de plus faible rendement, ${F(NA[o.iE].toLowerCase())} (η = ${e2(o.es[o.iE])}), et non celui qui perd le plus de watts.`}]; },
    /* deux moteurs : lecture des rendements puis énergie annuelle */
    ()=>{ const o=draw(()=>{ const PmA=rnd([1,1.25,1.5,1.75,2]), PmB=rnd([2.75,3,3.25,3.5]), eA=etaIn([0.84,0.9]), eB=etaIn([0.87,0.93]), X=Math.random()<0.5?rnd([0.75,1,1.25,1.5]):rnd([2.5,2.75,3,3.25]);
          const fA=etaCurve(PmA,eA), fB=etaCurve(PmB,eB); return {X,fA,fB,a:Math.round(fA(X)*100)/100,b:Math.round(fB(X)*100)/100,ok:fB(3.7)>fA(3.7)+0.015}; },o=>o.ok&&Math.abs(o.a-o.b)>=0.03);
      const hi=o.a>o.b?0:1, h=rnd([2000,3000,4000,6000]), lo=Math.min(o.a,o.b), up=Math.max(o.a,o.b), dE=o.X*(1/lo-1/up)*h, R=o.X<=1.5, top=o.a>o.b;
      const lab=(t,isTop)=>({x:o.X,t,dx:R?8:-8,dy:isTop?-10:18,a:R?"start":"end"});
      const fig=fx_rend_courbe({c:[{f:o.fA,lab:"moteur A",lx:3.7,ly:18,pts:[lab(`ηA = ${e2(o.a)}`,top)]},{f:o.fB,lab:"moteur B",lx:3.7,ly:-10,pts:[lab(`ηB = ${e2(o.b)}`,!top)]}],xm:4,xs:0.5,xl:"Pu (kW)",ymin:40});
      const ctx=`Une pompe demande en permanence Pu = ${nf(o.X,2)} kW. On hésite entre deux moteurs dont les courbes de rendement sont données.`;
      return [{fig,ctx,q:"Quel moteur absorbe le moins de puissance électrique à ce point de fonctionnement ?",type:"ch",ch:["Le moteur A","Le moteur B"],ok:hi,
          expl:`À Pu = ${nf(o.X,2)} kW, ηA = ${e2(o.a)} et ηB = ${e2(o.b)}. ${F(`Pa = ${FRAC("Pu","η")}`)} : A absorbe ${FRAC(nf(o.X,2),e2(o.a))} = ${nf(o.X/o.a,3)} kW, B absorbe ${FRAC(nf(o.X,2),e2(o.b))} = ${nf(o.X/o.b,3)} kW. À ce point de fonctionnement, le moteur ${hi?"B":"A"} a le meilleur rendement : pour la même puissance utile, il absorbe moins.`},
        {fig,ctx,q:`La pompe fonctionne ${nf(h,0)} h par an. Quelle énergie le meilleur choix économise-t-il par an, en kWh ?`,type:"num",ans:dE,tolR:0.02,unit:"kWh",
          expl:`${F(`ΔE = Pu·(${FRAC("1",`η${hi?"A":"B"}`)} − ${FRAC("1",`η${hi?"B":"A"}`)})·t`)} = ${nf(o.X,2)} × (${FRAC("1",e2(lo))} − ${FRAC("1",e2(up))}) × ${nf(h,0)} = ${U(dE,"kWh")}.`}]; },
    /* repérer l'erreur dans une résolution */
    ()=>{ const v=rnd([0,1,2,3,4,5]); let ctx, st, bad, why, fig;
      if(v===0){ const Pu=rnd([600,800,1200]), eta=rnd([0.75,0.8,0.85]);
        ctx=`Puissance électrique absorbée par un moteur qui fournit ${Pu} W avec un rendement de ${e2(eta)}.`;
        fig=f2_rdt_conv({ic:"moteur",nm:"moteur",eta:`η = ${e2(eta)}`,a:["Pa","?","el"],u:["Pu",`${nf(Pu,0)} W`,"me"],na:"électrique",nu:"mécanique",p:"pertes"});
        st=[`η = ${FRAC("Pu","Pa")}`,`Pa = Pu × η = ${nf(Pu,0)} × ${e2(eta)} = ${nf(Pu*eta,0)} W`,`Les pertes valent ${nf(Pu,0)} − ${nf(Pu*eta,0)} = ${nf(Pu-Pu*eta,0)} W.`]; bad=1;
        why=`De η = ${FRAC("Pu","Pa")}, on tire Pa = ${FRAC("Pu","η")} = ${FRAC(nf(Pu,0),e2(eta))} = ${nf(Pu/eta,0)} W. Un résultat Pa < Pu est impossible.`; }
      else if(v===1){ const es=[rnd([0.95,0.96]),rnd([0.85,0.88]),rnd([0.9,0.92])], Pa=rnd([1000,1500,2000]), mean=(es[0]+es[1]+es[2])/3;
        ctx=`Puissance utile d'une chaîne de trois constituants (variateur, moteur, réducteur : ${es.map(e2).join(" ; ")}) qui absorbe ${nf(Pa,0)} W.`;
        fig=f2_rdt_ch3({b:[["variateur","variateur",`η1 = ${e2(es[0])}`],["moteur","moteur",`η2 = ${e2(es[1])}`],["reducteur","réducteur",`η3 = ${e2(es[2])}`]],k:["el","el","me","me"],a:["Pa",`${nf(Pa,0)} W`],u:["Pu","?"]});
        st=[`Rendement global : η = ${FRAC(es.map(e2).join(" + "),"3")} = ${nf(mean,3)}`,`Pu = η × Pa = ${nf(mean*Pa,0)} W`,`Pertes : Pa − Pu = ${nf(Pa-mean*Pa,0)} W`]; bad=0;
        why=`Les rendements en série se multiplient : η = ${es.map(e2).join(" × ")} = ${nf(es[0]*es[1]*es[2],3)}, d'où Pu = ${nf(es[0]*es[1]*es[2]*Pa,0)} W.`; }
      else if(v===2){ const Pu=rnd([900,1200,1500]), eta=rnd([0.6,0.75,0.8]);
        ctx=`Pertes d'un réducteur qui fournit ${nf(Pu,0)} W avec un rendement de ${e2(eta)}.`;
        fig=f2_rdt_conv({ic:"reducteur",nm:"réducteur",eta:`η = ${e2(eta)}`,a:["Pa","","me"],u:["Pu",`${nf(Pu,0)} W`,"me"],na:"arbre d'entrée",nu:"arbre de sortie",p:"Pp = ?"});
        st=[`Le réducteur perd la fraction 1 − η = ${e2(1-eta)}`,`Pp = Pu × (1 − η) = ${nf(Pu*(1-eta),0)} W`,`Il reçoit donc Pa = Pu + Pp = ${nf(Pu+Pu*(1-eta),0)} W.`]; bad=1;
        why=`La fraction 1 − η s'applique à la puissance absorbée : Pa = ${FRAC("Pu","η")} = ${FRAC(nf(Pu,0),e2(eta))} = ${nf(Pu/eta,0)} W, puis Pp = Pa − Pu = ${nf(Pu/eta-Pu,0)} W.`; }
      else if(v===3){ const Pu=rnd([400,500,750]), eta=rnd([80,85,90]);
        ctx=`Puissance absorbée par un moteur de rendement ${eta} % qui fournit ${Pu} W.`;
        fig=f2_rdt_conv({ic:"moteur",nm:"moteur",eta:`η = ${eta} %`,a:["Pa","?","el"],u:["Pu",`${Pu} W`,"me"],na:"électrique",nu:"mécanique",p:"pertes"});
        st=[`η = ${eta} %`,`Pa = ${FRAC("Pu","η")} = ${FRAC(Pu,eta)} = ${nf(Pu/eta,2)} W`,`Le moteur absorbe ${nf(Pu/eta,2)} W.`]; bad=1;
        why=`Le rendement doit être utilisé en valeur décimale : η = ${nf(eta/100,2)}, d'où Pa = ${FRAC(Pu,nf(eta/100,2))} = ${nf(Pu/(eta/100),0)} W.`; }
      else if(v===4){ const Fr=rnd([30,40,50]), vk=rnd([18,20,25]), eta=rnd([0.7,0.75]);
        ctx=`Puissance de la batterie d'une trottinette : effort résistant ${Fr} N à ${vk} km/h, rendement global ${e2(eta)}.`;
        fig=f2_rdt_trott({F:`${Fr} N`,v:`${vk} km/h`,pb:"Pbat = ?",eta:`rendement global : ${e2(eta)}`});
        st=[`Pu = F × v = ${Fr} × ${vk} = ${nf(Fr*vk,0)} W`,`Pbat = ${FRAC("Pu","η")} = ${nf(Fr*vk/eta,0)} W`,`La batterie fournit ${nf(Fr*vk/eta,0)} W.`]; bad=0;
        why=`La vitesse doit être en m/s : v = ${FRAC(vk,"3,6")} = ${nf(vk/3.6,2)} m/s, d'où Pu = ${nf(Fr*vk/3.6,1)} W et Pbat = ${nf(Fr*vk/3.6/eta,0)} W.`; }
      else { const P=rnd([2,3,4]), h=rnd([5,6,8]), eta=rnd([0.8,0.85]);
        ctx=`Énergie consommée en une journée par une machine qui fournit ${P} kW pendant ${h} h avec un rendement de ${e2(eta)}.`;
        fig=f2_rdt_conv({ic:"moteur",nm:"machine",eta:`η = ${e2(eta)}`,a:["Pa","","el"],u:["Pu",`${P} kW`,"me"],na:"électrique",nu:"utile",p:"pertes",clk:[`${h} h par jour`,"E consommée = ?"]});
        st=[`Pa = ${FRAC("Pu","η")} = ${FRAC(P,e2(eta))} = ${nf(P/eta,2)} kW`,`E = ${FRAC("Pa","t")} = ${FRAC(nf(P/eta,2),h)} = ${nf(P/eta/h,3)} kWh`,`La machine consomme ${nf(P/eta/h,3)} kWh par jour.`]; bad=1;
        why=`L'énergie est le produit de la puissance par la durée : E = Pa × t = ${nf(P/eta,2)} × ${h} = ${nf(P/eta*h,1)} kWh.`; }
      return {fig,ctx,data:OL(st),q:"Un élève a rédigé cette résolution. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
    /* durée de recharge et exigence */
    ()=>{ const o=draw(()=>{ const Eb=rnd([40,50,60,64,77,82]), eta=etaIn([0.85,0.93]), P=rnd([3.7,7.4,11]), tmax=rnd([2,3,4,5,6,8,10]); const dE=0.6*Eb, Er=dE/eta, t=Er/P; return {Eb,eta,P,tmax,dE,Er,t}; },o=>far(o.t,o.tmax,0.06));
      const ok=o.t<=o.tmax, ctx=`Voiture électrique : batterie de ${o.Eb} kWh utiles, rechargée de 20 % à 80 % sur une borne qui délivre ${nf(o.P,1)} kW côté réseau. Rendement de la recharge (chargeur embarqué et batterie) : ${e2(o.eta)}.`, fig=f2_rdt_borne({P:`${nf(o.P,1)} kW`,bat:`batterie : ${o.Eb} kWh utiles`,a:20,b:80,eta:`η de la recharge = ${e2(o.eta)}`,t:"t = ?"});
      return [{fig,ctx,q:"Combien de temps dure cette recharge, en heures ?",type:"num",ans:o.t,tolR:0.02,unit:"h",
          expl:`Énergie à stocker : 60 % × ${o.Eb} = ${nf(o.dE,1)} kWh. Énergie prélevée : ${F(`E = ${FRAC("E_stockée","η")}`)} = ${FRAC(nf(o.dE,1),e2(o.eta))} = ${nf(o.Er,2)} kWh. ${F(`t = ${FRAC("E","P")}`)} = ${FRAC(nf(o.Er,2),nf(o.P,1))} = ${U(o.t,"h")}.`},
        {fig,ctx,q:`Exigence : recharger de 20 % à 80 % en moins de ${o.tmax} h. Est-elle satisfaite avec cette borne ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.t,2)} h ${ok?"≤":">"} ${o.tmax} h : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faut une borne plus puissante."} Sans tenir compte du rendement, on aurait trouvé ${nf(o.dE/o.P,2)} h.`}]; },
    /* banc d'essai : rendement mesuré et valeur annoncée */
    ()=>{ const wantIn=Math.random()<0.5, o=draw(()=>{ const Uu=rnd([24,48]), I=rnd([4,5,6,8,10]), N=rnd([1500,2000,2500,3000]), em=etaIn([0.7,0.86]), ec=etaIn([0.72,0.9]), disp=rnd([2,3,4,5]);
          const w=N*2*Math.PI/60, C=Math.round(em*Uu*I/w*100)/100, eta=C*w/(Uu*I), er=Math.abs(eta-ec)/ec*100; return {Uu,I,N,w,C,eta,ec,disp,er}; },o=>far(o.er,o.disp,0.2)&&o.er>=0.3&&o.C>=0.2&&(o.er<o.disp)===wantIn);
      const inside=o.er<o.disp, ctx=`Banc d'essai d'un moteur, moyennes de plusieurs essais : U = ${o.Uu} V, I = ${o.I} A, C = ${nf(o.C,2)} N·m, N = ${nf(o.N,0)} tr/min. Le constructeur annonce un rendement de ${e2(o.ec)}. Dispersion des essais : ± ${o.disp} %.`, fig=f2_rdt_banc({U:`${o.Uu} V`,I:`${o.I} A`,C:`${nf(o.C,2)} N·m`,N:`${nf(o.N,0)} tr/min`,plaque:`constructeur : η = ${e2(o.ec)}`});
      return [{fig,ctx,q:"Calcule le rendement mesuré du moteur (valeur décimale).",type:"num",ans:o.eta,tolA:0.006,unit:"",
          expl:`Pa = U·I = ${o.Uu} × ${o.I} = ${nf(o.Uu*o.I,0)} W ; ω = ${FRAC(`2π × ${nf(o.N,0)}`,"60")} = ${nf(o.w,1)} rad/s ; Pu = C·ω = ${nf(o.C,2)} × ${nf(o.w,1)} = ${nf(o.C*o.w,1)} W. ${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(o.C*o.w,1),nf(o.Uu*o.I,0))} = ${U(o.eta,"")}.`},
        {fig,ctx,q:"Calcule l'écart relatif entre le rendement mesuré et le rendement annoncé, en % (référence : valeur du constructeur).",type:"num",ans:o.er,tolR:0.03,tolA:0.15,unit:"%",
          expl:`${F(`écart = ${FRAC("|η_mesuré − η_annoncé|","η_annoncé")} × 100`)} = ${FRAC(`|${nf(o.eta,4)} − ${e2(o.ec)}|`,e2(o.ec))} × 100 = ${U(o.er,"%")}.`},
        {fig,ctx,q:"Que peut-on conclure ?",type:"ch",ch:["Les essais ne mettent pas en défaut la valeur annoncée par le constructeur","La valeur annoncée par le constructeur est mise en défaut par les essais"],ok:inside?0:1,
          expl:inside?`L'écart (${nf(o.er,2)} %) est inférieur à la dispersion des essais (${o.disp} %) : les essais ne mettent pas en défaut la valeur annoncée.`:`L'écart (${nf(o.er,2)} %) dépasse la dispersion des essais (${o.disp} %) : la valeur annoncée est mise en défaut (conditions d'essai différentes, moteur défectueux…).`}]; },
    /* installation photovoltaïque : énergie par panneau et nombre de panneaux */
    ()=>{ const o=draw(()=>{ const Ec=rnd([2500,3200,4000,5500,6800,8000,9600]), H=rnd([4.5,5,5.5,6]), S=rnd([1.7,1.95,2]), ep=etaIn([0.18,0.22]), er=etaIn([0.94,0.98]), eo=etaIn([0.94,0.97]);
          const Ep=H*S*ep*er*eo*1000, n=Ec/Ep; return {Ec,H,S,ep,er,eo,Ep,n}; },o=>{ const fr=o.n-Math.floor(o.n); return fr>0.12&&fr<0.88&&o.n>=2&&o.n<=30; });
      const N=Math.ceil(o.n), ctx=`Site isolé : besoin électrique de ${nf(o.Ec,0)} Wh par jour. Énergie solaire reçue : ${nf(o.H,1)} kWh par m² et par jour. Chaque panneau (${nf(o.S,2)} m², rendement ${e2(o.ep)}) alimente un régulateur de charge (rendement ${e2(o.er)}) puis un onduleur (rendement ${e2(o.eo)}).`, fig=f2_rdt_site({H:`${nf(o.H,1)} kWh par m² et par jour`,S:`S = ${nf(o.S,2)} m²`,ep:`ηp = ${e2(o.ep)}`,er:`ηr = ${e2(o.er)}`,eo:`ηo = ${e2(o.eo)}`,B:`${nf(o.Ec,0)} Wh`,n:"nombre de panneaux : ?"});
      return [{fig,ctx,q:"Quelle énergie électrique un panneau fournit-il par jour à la sortie de l'onduleur, en Wh ?",type:"num",ans:o.Ep,tolR:0.02,unit:"Wh",
          expl:`Énergie reçue : ${nf(o.H,1)} × ${nf(o.S,2)} = ${nf(o.H*o.S,2)} kWh. ${F("E = E_reçue·ηp·ηr·ηo")} = ${nf(o.H*o.S*1000,0)} × ${e2(o.ep)} × ${e2(o.er)} × ${e2(o.eo)} = ${U(o.Ep,"Wh")}.`},
        {fig,ctx,q:"Combien de panneaux faut-il installer au minimum pour couvrir le besoin journalier ?",type:"num",ans:N,tolA:0,unit:"panneaux",
          expl:`${F(`n = ${FRAC("E_besoin","E_panneau")}`)} = ${FRAC(nf(o.Ec,0),nf(o.Ep,1))} = ${nf(o.n,2)} : il faut arrondir à l'entier supérieur, soit ${U(N,"panneaux")}.`}]; },
    /* freinage récupératif : énergie stockée et exigence */
    ()=>{ const o=draw(()=>{ const m=rnd([900,1200,1500,1800]), vk=rnd([50,70,90,110]), er=etaIn([0.9,0.97]), em=etaIn([0.82,0.92]), eo=etaIn([0.93,0.97]), eb=etaIn([0.88,0.95]), req=rnd([60,65,70,75,80]);
          const v=vk/3.6, Ec=0.5*m*v*v, eg=er*em*eo*eb; return {m,vk,v,er,em,eo,eb,req,Ec,eg,Er:Ec*eg}; },o=>far(o.eg*100,o.req,0.05));
      const ok=o.eg*100>=o.req;
      const fig=fx_rend_chaine({b:[{t:["Roues"]},{t:["Réducteur"],e:`η = ${e2(o.er)}`},{t:["Machine","électrique"],e:`η = ${e2(o.em)}`},{t:["Onduleur"],e:`η = ${e2(o.eo)}`},{t:["Batterie"],e:`η = ${e2(o.eb)}`}],p:[null,EMPTY,EMPTY,EMPTY,EMPTY,null],k:[null,"me","me","el","el",null],cap:"Chaîne de puissance parcourue à l'envers pendant le freinage"});
      const ctx=`Freinage récupératif d'un véhicule de ${nf(o.m,0)} kg qui s'arrête depuis ${o.vk} km/h. On néglige les frottements : toute l'énergie cinétique traverse la chaîne, la machine électrique fonctionnant en génératrice.`;
      return [{fig,ctx,q:"Quelle énergie est stockée dans la batterie pendant ce freinage, en kJ ?",type:"num",ans:o.Er/1000,tolR:0.02,unit:"kJ",
          expl:`v = ${FRAC(o.vk,"3,6")} = ${nf(o.v,2)} m/s ; ${F("Ec = ½·m·v²")} = 0,5 × ${nf(o.m,0)} × ${nf(o.v,2)}² = ${nf(o.Ec/1000,1)} kJ. Rendement de la chaîne inversée : ${e2(o.er)} × ${e2(o.em)} × ${e2(o.eo)} × ${e2(o.eb)} = ${nf(o.eg,3)}. E = ${nf(o.Ec/1000,1)} × ${nf(o.eg,3)} = ${U(o.Er/1000,"kJ")}.`},
        {fig,ctx,q:`Exigence : stocker au moins ${o.req} % de l'énergie cinétique au freinage. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`La part stockée est le rendement de la chaîne inversée : ${pc(o.eg,1)} ${ok?"≥":"<"} ${o.req} % : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
    /* branches en parallèle : puissance de la batterie */
    ()=>{ const Pu=rnd([60,80,100,120,150]), e1=etaIn([0.9,0.96]), e2_=etaIn([0.7,0.85]), Pe=rnd([5,8,10,12,15]), e3=etaIn([0.8,0.9]), P1=Pu/(e1*e2_), P2=Pe/e3, Pb=P1+P2, wr=(Pu+Pe)/(e1*e2_*e3);
      const data=table(["Branche","Constituants","Puissance fournie"],[["Propulsion",`variateur (η1 = ${e2(e1)}) puis moteurs (η2 = ${e2(e2_)})`,`Pu = ${Pu} W aux roues`],["Commande",`convertisseur (η3 = ${e2(e3)})`,`Pe = ${Pe} W à l'électronique`]]);
      const ctx="Robot mobile : la batterie alimente en parallèle deux branches, la propulsion et la commande.";
      const fig=f2_rdt_para({pb:"Pbat = ?",e1:`η1 = ${e2(e1)}`,e2:`η2 = ${e2(e2_)}`,e3:`η3 = ${e2(e3)}`,pu:`${Pu} W`,pe:`${Pe} W`});
      return [{fig,data,ctx,q:"Quelle puissance la batterie fournit-elle au total ?",type:"num",ans:Pb,tolR:0.02,unit:"W",
          expl:`Chaque branche a son propre rendement. Propulsion : ${F(`P1 = ${FRAC("Pu","η1·η2")}`)} = ${FRAC(Pu,`${e2(e1)} × ${e2(e2_)}`)} = ${nf(P1,1)} W. Commande : ${F(`P2 = ${FRAC("Pe","η3")}`)} = ${FRAC(Pe,e2(e3))} = ${nf(P2,1)} W. Pbat = P1 + P2 = ${U(Pb,"W")}.`},
        {fig,data,ctx,q:`Un élève calcule : Pbat = ${FRAC("Pu + Pe","η1·η2·η3")} = ${nf(wr,0)} W. Que penses-tu de sa méthode ?`,type:"ch",...mc("Elle est fausse : les branches sont en parallèle, on additionne les puissances absorbées par chaque branche",["Elle est juste : les rendements se multiplient toujours","Elle est fausse : il fallait additionner les trois rendements","Elle est juste, à condition d'exprimer les puissances en kW"]),
          expl:`Le produit des rendements ne vaut que pour des constituants traversés l'un après l'autre par la même puissance. Ici, la puissance de la propulsion ne traverse pas le convertisseur η3 : la méthode de l'élève surestime Pbat (${nf(wr,0)} W au lieu de ${nf(Pb,0)} W).`}]; }
  ]
};

})();
