/* SI Papara — réservoir de questions « phy-thermo » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : phy-thermo (séparé de rendement_thermo.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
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

const etaIn=r=>Math.round((r[0]+Math.random()*(r[1]-r[0]))*100)/100;   /* repris de la partie rendement */
/* ======================================================================
   THERMODYNAMIQUE (sciences physiques)
   ====================================================================== */
const tC=(x,d)=>(x<0?"−":"")+nf(Math.abs(x),d==null?1:d);          /* température signée, signe moins typographique */
const dur=h=>{ const H=Math.floor(h+1e-9), M=Math.round((h-H)*60); return M?`${H} h ${M} min`:`${H} h`; };
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1), lc1=t=>t.charAt(0).toLowerCase()+t.slice(1);
const tP=x=>x<0?`(${tC(x,0)})`:tC(x,0);                                /* température dans une différence : −5 → (−5) */
const DE=x=>x.startsWith("le ")?"Du "+x.slice(3):x.startsWith("un ")?"D'un "+x.slice(3):x.startsWith("une ")?"D'une "+x.slice(4):"De "+x;
/* matériaux : nom, λ (W·m⁻¹·K⁻¹), type de dessin */
const MAT={platre:["plâtre",0.25,"platre"],laine:["laine de verre",0.035,"isolant"],polys:["polystyrène",0.038,"isolant"],beton:["béton",1.75,"beton"],brique:["brique",0.69,"brique"],bois:["bois",0.15,"bois"],verre:["verre",1.0,"verre"],air:["lame d'air immobile",0.025,"air"],alu:["aluminium",237,"metal"],acier:["acier",50,"metal"]};

/* ======================================================================
   FIGURES DES QUESTIONS (préfixe f2_th_) : l'objet réel de l'énoncé et ses données ; ce qui est cherché est noté « ? ».
   Couleurs : classes de la page et variables du thème uniquement (mode sombre).
   ====================================================================== */
const f2_th_eau='style="fill:var(--accent);fill-opacity:.16;stroke:none"';      /* eau, lait, boisson */
const f2_th_feu='style="fill:var(--coulomb);fill-opacity:.2;stroke:none"';      /* huile chaude, métal ou cire fondus */
const f2_th_deg=t=>`${tC(t,0)} °C`;
/* texte de donnée suivi d'un « ? » orange (valeur ou unité cherchée) */
const f2_th_unk=(x,y,t,a)=>T(x,y,`${t}<tspan class="v-lab c">?</tspan>`,"v-lab s",a);
/* thermomètre : axe x, haut du tube y, longueur h ; f = hauteur de la colonne entre 0 et 1 */
function f2_th_therm(x,y,h,f){
  const yb=y+h+7, k=6.6;
  let s=`<path d="M${x-4.5} ${y+4.5} A4.5 4.5 0 0 1 ${x+4.5} ${y+4.5} L${x+4.5} ${(yb-k).toFixed(1)} A8 8 0 1 1 ${x-4.5} ${(yb-k).toFixed(1)} Z" class="v-box"/>`;
  for(let i=1;i<=4;i++){ const yy=y+6+(h-6)*i/5; s+=L(x+4.5,yy,x+8.5,yy,"v-thin"); }
  s+=`<circle cx="${x}" cy="${yb}" r="5" class="v-dot"/>`;
  if(f==null) return s;   /* température cherchée : colonne non dessinée */
  const yc=y+5+(h-5)*(1-Math.max(0.04,Math.min(1,f)));
  return s+`<rect x="${x-2}" y="${yc.toFixed(1)}" width="4" height="${(yb-yc).toFixed(1)}" class="v-dot"/>`;
}
/* chronomètre (durée) : centre (x, y), rayon r */
function f2_th_chrono(x,y,r){
  const a=2.2, hx=x+(r-6)*Math.sin(a), hy=y-(r-6)*Math.cos(a);
  let s=`<rect x="${x-5}" y="${y-r-9}" width="10" height="7" rx="1.5" class="v-box"/>`+L(x+r*0.7,y-r*0.7,x+r*0.86,y-r*0.86,"v-ink")+`<circle cx="${x}" cy="${y}" r="${r}" class="v-wheel"/>`;
  s+=`<path d="M${x} ${y} L${x} ${y-r+6} A${r-6} ${r-6} 0 0 1 ${hx.toFixed(1)} ${hy.toFixed(1)} Z" style="fill:var(--accent);fill-opacity:.18;stroke:none"/>`;
  for(let k=0;k<12;k++){ const b=k*Math.PI/6; s+=L(x+(r-5)*Math.sin(b),y-(r-5)*Math.cos(b),x+(r-2)*Math.sin(b),y-(r-2)*Math.cos(b),"v-thin"); }
  return s+L(x,y,hx,hy,"v-ink")+`<circle cx="${x}" cy="${y}" r="2.2" class="v-pt"/>`;
}
/* plaque chauffante (dessus en y) ; résistance en zigzag ; système étudié (contour pointillé) */
const f2_th_plaque=(x1,x2,y)=>`<rect x="${x1}" y="${y}" width="${x2-x1}" height="14" rx="3" class="v-body"/>`+L(x1+14,y-1,x2-14,y-1,"v-t");
function f2_th_resist(x1,x2,y,a){ a=a||5; const n=2*Math.max(2,Math.round((x2-x1)/14)), p=[]; for(let i=0;i<=n;i++) p.push(P2([x1+(x2-x1)*i/n,y+(i===0||i===n?0:i%2?-a:a)])); return `<polyline points="${p.join(" ")}" class="v-t"/>`; }
const f2_th_sys=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="v-dash" style="stroke-width:1.6"/>`;
/* échange dont le sens est cherché : trait pointillé à deux pointes, « ? » au milieu */
function f2_th_sensq(x1,y1,x2,y2){ const mx=(x1+x2)/2, my=(y1+y2)/2;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="v-dash" style="stroke-width:1.6" marker-start="url(#m-d)" marker-end="url(#m-d)"/><circle cx="${mx}" cy="${my}" r="10.5" class="v-boxq"/>`+T(mx,my+5.5,"?","v-lab c","middle"); }
/* casserole : bords x1, x2, haut y1, fond y2 ; contenu jusqu'au niveau yw (null : vide) ; anse à droite */
function f2_th_casserole(x1,x2,y1,y2,yw,fill){
  let s="";
  if(yw!=null) s+=`<path d="M${x1+2.5} ${yw} L${x2-2.5} ${yw} L${x2-3.5} ${y2-1.5} L${x1+3.5} ${y2-1.5} Z" ${fill||f2_th_eau}/>`+L(x1+2.5,yw,x2-2.5,yw,"v-thin");
  s+=`<path d="M${x1} ${y1} L${x1+3} ${y2} L${x2-3} ${y2} L${x2} ${y1}" class="v-ink" style="stroke-width:3"/>`;
  return s+`<path d="M${x2} ${y1+8} L${x2+54} ${y1} L${x2+54} ${y1+7} L${x2} ${y1+15}" class="v-body"/>`;
}
/* bouilloire sur son socle : axe cx, haut du corps yt ; o.yw : niveau de l'eau ; o.res : "eau" (résistance immergée), "socle" ou rien */
function f2_th_bouilloire(cx,yt,o){
  o=o||{}; const hb=104, hw=y=>30+12*(y-yt)/hb, yw=o.yw==null?yt+28:o.yw, yf=yt+hb-3, body=`M${cx-30} ${yt} L${cx+30} ${yt} L${cx+42} ${yt+hb} L${cx-42} ${yt+hb} Z`;
  let s=`<path d="M${cx-33} ${yt+24} L${cx-60} ${yt+2} L${cx-54} ${yt-4} L${cx-31} ${yt+12} Z" class="v-body"/>`;
  s+=`<path d="M${cx+31} ${yt+10} C${cx+74} ${yt+6} ${cx+74} ${yt+96} ${cx+40} ${yt+92}" class="v-ink" style="stroke-width:5"/>`;
  s+=`<path d="${body}" class="v-box"/><path d="M${(cx-hw(yw)+2).toFixed(1)} ${yw} L${(cx+hw(yw)-2).toFixed(1)} ${yw} L${(cx+hw(yf)-2).toFixed(1)} ${yf} L${(cx-hw(yf)+2).toFixed(1)} ${yf} Z" ${f2_th_eau}/>`+L(cx-hw(yw)+2,yw,cx+hw(yw)-2,yw,"v-thin");
  if(o.res==="eau") s+=f2_th_resist(cx-28,cx+28,yt+hb-12,4);
  s+=`<path d="${body}" class="v-ink"/><path d="M${cx-30} ${yt} Q${cx} ${yt-16} ${cx+30} ${yt} Z" class="v-body"/><rect x="${cx-6}" y="${yt-14}" width="12" height="6" rx="2" class="v-body"/>`;
  s+=`<rect x="${cx-52}" y="${yt+hb}" width="104" height="11" rx="3" class="v-body"/>`;
  if(o.res==="socle") s+=f2_th_resist(cx-36,cx+36,yt+hb+5.5,3);
  return s;
}
/* four électrique en coupe : résistances en haut et en bas, grille au niveau ys */
function f2_th_four(x1,y1,x2,y2,ys){
  return `<rect x="${x1}" y="${y1}" width="${x2-x1}" height="${y2-y1}" rx="8" class="v-body"/><rect x="${x1+12}" y="${y1+12}" width="${x2-x1-24}" height="${y2-y1-24}" rx="3" class="v-box"/>`
    +f2_th_resist(x1+24,x2-24,y1+22,4)+f2_th_resist(x1+24,x2-24,y2-22,4)+L(x1+12,ys,x2-12,ys,"v-thin")+L(x1+12,ys+3,x2-12,ys+3,"v-thin");
}
/* pignon (pièce d'acier) */
function f2_th_pignon(cx,cy,r,n){ const p=[]; for(let i=0;i<n;i++) [[-0.3,r],[-0.17,r+6],[0.17,r+6],[0.3,r]].forEach(([d,rr])=>{ const a=(i+d)*2*Math.PI/n; p.push(P2([cx+rr*Math.cos(a),cy+rr*Math.sin(a)])); });
  return `<polygon points="${p.join(" ")}" class="v-body"/><circle cx="${cx}" cy="${cy}" r="${(r*0.3).toFixed(1)}" class="v-box"/>`; }
/* glaçon (cube arrondi, légèrement bleuté) */
const f2_th_glacon=(cx,cy,c,rot)=>`<g transform="translate(${cx} ${cy}) rotate(${rot||0})"><rect x="${-c/2}" y="${-c/2}" width="${c}" height="${c}" rx="${(c*0.18).toFixed(1)}" class="v-box"/><rect x="${-c/2}" y="${-c/2}" width="${c}" height="${c}" rx="${(c*0.18).toFixed(1)}" style="fill:var(--accent);fill-opacity:.1;stroke:none"/>${L(-c/2+5,-c/2+9,-c/2+9,-c/2+5,"v-thin")}</g>`;
/* bloc ou plaque métallique en perspective : face avant (x, y, w, h), profondeur d */
const f2_th_bloc=(x,y,w,h,d)=>`<polygon points="${P2([x,y])} ${P2([x+w,y])} ${P2([x+w+d,y-d*0.8])} ${P2([x+d,y-d*0.8])}" class="v-body"/><polygon points="${P2([x+w,y])} ${P2([x+w+d,y-d*0.8])} ${P2([x+w+d,y+h-d*0.8])} ${P2([x+w,y+h])}" class="v-block"/>`+fx_thermo_couche(x,y,w,h,"metal");

/* N1#0 : objet chauffé sans changement d'état ; o.k = "alu" | "huile" | "acier" | "cuivre" | "eau" ; thermomètres avant / après ; Q cherché */
function f2_th_chauffe(o){
  const tm=Math.max(100,o.tf*1.12);
  let s=f2_th_therm(44,44,112,o.ti/tm)+T(44,190,"avant","v-cap","middle")+T(44,206,`θi = ${o.ti} °C`,"v-lab s","middle");
  s+=f2_th_therm(356,44,112,o.tf/tm)+T(356,190,"après","v-cap","middle")+T(356,206,`θf = ${o.tf} °C`,"v-lab s","middle");
  let ya;
  if(o.k==="eau"){ s+=f2_th_plaque(118,282,170)+f2_th_casserole(130,262,94,168,112)+T(166,140,"eau","v-cap","middle")+T(200,202,"plaque chauffante","v-cap","middle"); ya=[182,124]; }
  else if(o.k==="huile"){ s+=`<rect x="122" y="66" width="156" height="118" rx="6" class="v-body"/><rect x="134" y="76" width="132" height="98" rx="3" class="v-box"/><rect x="135" y="98" width="130" height="75" ${f2_th_feu}/>`;
    s+=L(135,98,265,98,"v-thin")+f2_th_resist(146,254,160,4)+T(160,126,"huile","v-cap","middle")+T(200,202,"friteuse","v-cap","middle"); ya=[168,110]; }
  else { s+=f2_th_four(116,30,284,190,136)+T(200,206,"four électrique","v-cap","middle");
    if(o.k==="alu") s+=f2_th_bloc(172,102,48,34,13)+T(200,82,"bloc d'aluminium","v-cap","middle");
    else if(o.k==="acier") s+=f2_th_pignon(200,110,20,12)+T(200,76,"pièce d'acier","v-cap","middle");
    else s+=f2_th_bloc(158,126,80,10,13)+T(200,100,"plaque de cuivre","v-cap","middle");
    ya=[172,124]; }
  s+=L(200,ya[0],200,ya[1],"v-t","c")+Th(208,(ya[0]+ya[1])/2+5,"Q = ?","v-lab c");
  s+=T(200,228,esc(`${o.m} · c = ${o.c}`),"v-cap","middle");
  return svg(236,s,`${o.nom} chauffé de ${o.ti} à ${o.tf} °C : énergie Q à trouver`);
}
/* N1#1 : deux milieux à des températures différentes, sens du transfert cherché.
   o.sc = "hiver" | "ete" | "cpu" | "glacon" | "congel" | "robot" | "ballon" ; o.la, o.ta (milieu A) ; o.lb, o.tb (milieu B) */
function f2_th_sens(o){
  const dA=f2_th_deg(o.ta), dB=f2_th_deg(o.tb);
  let s="";
  if(o.sc==="hiver"||o.sc==="ete"){
    const lo=Math.min(o.ta,o.tb)-12, hi=Math.max(o.ta,o.tb)+12, f=t=>(t-lo)/(hi-lo);
    s+=fx_thermo_couche(184,36,32,152,"brique")+L(184,30,184,194,"v-ink")+L(216,30,216,194,"v-ink")+T(200,212,"mur","v-cap","middle");
    s+=T(96,26,esc(o.la),"v-cap","middle")+f2_th_therm(96,44,104,f(o.ta))+T(96,186,dA,"v-lab s","middle");
    s+=T(304,26,esc(o.lb),"v-cap","middle")+f2_th_therm(304,44,104,f(o.tb))+T(304,186,dB,"v-lab s","middle");
    if(o.sc==="ete"){ s+=`<circle cx="364" cy="70" r="10" class="v-me"/>`; for(let k=0;k<8;k++){ const a=k*Math.PI/4; s+=L(364+15*Math.cos(a),70+15*Math.sin(a),364+21*Math.cos(a),70+21*Math.sin(a),"v-me"); } }
    else for(let k=0;k<6;k++){ const a=k*Math.PI/3, c=Math.cos(a), d=Math.sin(a); s+=L(364,70,364+16*c,70+16*d,"v-el");
      [1,-1].forEach(e=>{ s+=L(364+10*c,70+10*d,364+10*c+5*Math.cos(a+e*1.05),70+10*d+5*Math.sin(a+e*1.05),"v-el"); }); }
    s+=f2_th_sensq(128,110,272,110);
  }
  else if(o.sc==="cpu"){
    s+=`<rect x="110" y="186" width="180" height="8" rx="2" class="v-body"/><rect x="160" y="164" width="80" height="22" rx="2" class="v-block"/>`;
    s+=`<rect x="162" y="160" width="76" height="4" style="fill:var(--coulomb);fill-opacity:.7;stroke:none"/><rect x="122" y="148" width="156" height="12" class="v-body"/>`;
    [-72,-56,-40,-24,-8,8,24,40,56,72].forEach(d=>{ s+=`<rect x="${200+d-2.5}" y="64" width="5" height="84" class="v-body"/>`; });
    s+=T(200,52,`${cap1(o.lb)} : ${dB}`,"v-lab s","middle")+T(200,214,`${cap1(o.la)} : ${dA}`,"v-lab s","middle");
    s+=L(242,162,282,162,"v-thin")+T(286,166,"pâte thermique","v-cap");
    s+=f2_th_sensq(200,182,200,126);
  }
  else if(o.sc==="glacon"){
    const wl=y=>146+12*(y-56)/138, wr=y=>254-12*(y-56)/138, ys=88;
    s+=f2_th_glacon(184,84,32,14);
    s+=`<path d="M${wl(ys).toFixed(1)} ${ys} L${wr(ys).toFixed(1)} ${ys} L${wr(192).toFixed(1)} 192 L${wl(192).toFixed(1)} 192 Z" ${f2_th_eau}/>`+L(wl(ys),ys,wr(ys),ys,"v-thin");
    s+=`<path d="M146 56 L158 194 L242 194 L254 56" class="v-ink" style="stroke-width:2.2"/>`;
    s+=L(166,74,126,60,"v-thin")+T(122,64,`${cap1(o.la)} : ${dA}`,"v-lab s","end");
    s+=L(236,150,268,140,"v-thin")+T(272,144,`${cap1(o.lb)} : ${dB}`,"v-lab s");
    s+=f2_th_sensq(190,94,190,170)+T(200,214,"verre","v-cap","middle");
  }
  else if(o.sc==="congel"){
    s+=`<rect x="132" y="26" width="136" height="172" rx="7" class="v-body"/><rect x="146" y="40" width="108" height="144" rx="3" class="v-box"/>`+L(146,88,254,88,"v-thin")+L(146,134,254,134,"v-thin");
    s+=`<rect x="156" y="66" width="30" height="22" rx="2" class="v-block"/><rect x="194" y="72" width="46" height="16" rx="2" class="v-block"/><rect x="160" y="114" width="40" height="20" rx="2" class="v-block"/>`;
    s+=T(200,156,"intérieur","v-cap","middle")+T(200,174,dA,"v-lab s","middle")+T(330,56,esc(o.lb),"v-cap","middle")+T(330,74,dB,"v-lab s","middle");
    s+=T(200,216,"parois isolantes","v-cap","middle")+f2_th_sensq(222,108,302,108);
  }
  else if(o.sc==="robot"){
    s+=ground(24,376,178)+`<path d="M58 178 q9 -11 20 0 M318 178 q6 -7 13 0" class="v-thin"/>`;
    [164,208,252].forEach(x=>{ s+=`<circle cx="${x}" cy="164" r="13" class="v-wheel"/><circle cx="${x}" cy="164" r="3" class="v-pt"/>`; });
    s+=L(164,164,184,144,"v-ink")+L(208,164,198,144,"v-ink")+L(252,164,240,144,"v-ink");
    s+=`<rect x="142" y="108" width="128" height="36" rx="4" class="v-body"/><rect x="134" y="100" width="144" height="7" class="v-box"/>`;
    for(let x=150;x<278;x+=16) s+=L(x,100,x,107,"v-thin");
    s+=L(258,100,258,64,"v-ink")+`<rect x="246" y="50" width="26" height="14" rx="2" class="v-block"/><circle cx="266" cy="57" r="3.2" class="v-box"/>`+L(152,100,152,84,"v-thin")+`<circle cx="152" cy="81" r="3" class="v-box"/>`;
    s+=T(82,44,esc(o.lb),"v-cap","middle")+T(82,62,dB,"v-lab s","middle");
    s+=L(272,126,290,126,"v-thin")+T(294,122,"intérieur","v-cap")+T(294,140,dA,"v-lab s");
    s+=T(200,206,"robot d'exploration sur Mars","v-cap","middle")+f2_th_sensq(182,126,102,126);
  }
  else {
    s+=`<rect x="146" y="26" width="108" height="172" rx="22" class="v-body"/><rect x="158" y="38" width="84" height="148" rx="14" class="v-box"/><rect x="158" y="38" width="84" height="148" rx="14" ${f2_th_eau}/>`;
    s+=T(200,100,"eau","v-cap","middle")+T(200,118,dA,"v-lab s","middle")+T(322,56,esc(o.lb),"v-cap","middle")+T(322,74,dB,"v-lab s","middle");
    s+=L(250,176,292,186,"v-thin")+T(296,190,"isolant","v-cap")+T(200,216,"ballon d'eau chaude","v-cap","middle")+f2_th_sensq(212,144,292,144);
  }
  return svg(224,s,`${cap1(o.la)} à ${dA} et ${o.lb} à ${dB} : sens du transfert thermique à trouver`);
}
/* N1#4, N1#5, N3#5 : plaque vue en perspective ; face coupée (épaisseur e, texture du matériau) et grande face S.
   o.tex : texture (fx_thermo_couche) ; o.we : épaisseur dessinée ; o.nom ; o.e, o.S, o.lam, o.q : étiquettes (absentes si null) */
function f2_th_dalle(o){
  const we=o.we, x0=136-we/2, y1=76, y2=196, dx=124, dy=-50, xr=x0+we;
  let s=`<polygon points="${P2([x0,y1])} ${P2([xr,y1])} ${P2([xr+dx,y1+dy])} ${P2([x0+dx,y1+dy])}" class="v-body"/>`;
  s+=`<polygon points="${P2([xr,y1])} ${P2([xr+dx,y1+dy])} ${P2([xr+dx,y2+dy])} ${P2([xr,y2])}" class="v-block"/>`;
  s+=fx_thermo_couche(x0,y1,we,y2-y1,o.tex)+`<rect x="${x0.toFixed(1)}" y="${y1}" width="${we}" height="${y2-y1}" class="v-thin"/>`;
  s+=T(x0-12,(y1+y2)/2+4,esc(o.nom),"v-cap","end");
  if(o.S) s+=Th(xr+dx/2,(y1+y2+dy)/2+5,o.S,"v-lab s","middle");
  if(o.e) s+=`<line x1="${x0.toFixed(1)}" y1="206" x2="${xr.toFixed(1)}" y2="206" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+L(x0,198,x0,212,"v-thin")+L(xr,198,xr,212,"v-thin")+T((x0+xr)/2,226,o.e,"v-lab s","middle");
  if(o.lam) s+=T(xr+58,198,o.lam,"v-lab s");
  if(o.q) s+=T(16,40,o.q,"v-lab c");
  return svg(234,s,o.alt||`Plaque de ${o.nom} : épaisseur e et surface S`);
}
/* N1#5 : une grandeur en situation, sa valeur écrite sans unité (« ? ») ; i = 0 λ, 1 R_th, 2 c, 3 L, 4 Φ, 5 Q */
function f2_th_unite(i,o){
  const alt="Grandeur thermique en situation, unité effacée";
  if(i===0) return f2_th_dalle({tex:o.tex,we:o.we,nom:o.nom,S:null,e:null,lam:`λ = ${nf(o.v,3)} <tspan class="v-lab c">?</tspan>`,alt});
  let s="";
  if(i===1||i===4){
    s+=fx_thermo_couche(180,46,40,140,"beton")+L(180,40,180,192,"v-ink")+L(220,40,220,192,"v-ink");
    s+=T(166,62,"intérieur","v-cap","end")+T(166,122,`θi = ${o.ti} °C`,"v-lab s","end")+T(234,62,"extérieur","v-cap")+T(234,122,`θe = ${o.te} °C`,"v-lab s");
    s+=L(108,30,292,30,"v-t","c")+(i===4?f2_th_unk(200,22,`Φ = ${nf(o.phi,0)} `,"middle"):T(200,22,`Φ = ${nf(o.phi,0)} W`,"v-lab s","middle"));
    s+=i===1?f2_th_unk(200,212,`R_th = ${nf(o.R,3)} `,"middle"):T(200,212,`R_th = ${nf(o.R,3)} K/W`,"v-lab s","middle");
    return svg(222,s,alt);
  }
  if(i===2){ s+=f2_th_plaque(108,292,178)+f2_th_casserole(122,268,100,176,120)+T(156,146,"eau","v-cap","middle")+f2_th_unk(200,62,"c = 4 180 ","middle")+T(200,44,"capacité thermique massique de l'eau","v-cap","middle"); return svg(206,s,alt); }
  if(i===3){ s+=`<path d="M120 104 Q124 190 200 190 Q276 190 280 104" class="v-box"/>`;
    s+=f2_th_glacon(166,128,28,-12)+f2_th_glacon(200,122,30,9)+f2_th_glacon(236,130,26,20)+f2_th_glacon(184,150,26,4);
    s+=`<path d="M128 156 Q140 186 200 186 Q260 186 272 156 Z" ${f2_th_eau}/>`+`<path d="M120 104 Q124 190 200 190 Q276 190 280 104" class="v-ink" style="stroke-width:2.2"/>`;
    s+=T(200,44,"fusion de la glace (0 °C)","v-cap","middle")+f2_th_unk(200,68,"L = 334 000 ","middle"); return svg(206,s,alt); }
  s+=f2_th_bouilloire(196,70,{yw:96,res:"eau"})+L(196,164,196,112,"v-t","c")+T(196,48,"bouilloire","v-cap","middle");
  s+=L(188,140,130,134,"v-thin")+f2_th_unk(124,138,`Q = ${nf(o.Q,0)} `,"end")+T(124,156,"reçu par l'eau","v-cap","end");
  return svg(198,s,alt);
}
/* N1#6 : changement d'état à température constante ; o.sc = "glace" | "vapeur" | "paraffine" | "etain" ; o.m, o.nm, o.t : étiquettes */
function f2_th_etat(o){
  let s=f2_th_plaque(104,276,178)+T(190,210,"plaque chauffante","v-cap","middle");
  if(o.sc==="etain"){ s+=`<path d="M150 106 L230 106 L222 176 L158 176 Z" class="v-box"/>`+f2_th_bloc(166,126,34,22,10);
    s+=`<path d="M154 140 L226 140 L222 174 L158 174 Z" ${f2_th_feu}/>`+L(154,140,226,140,"v-thin")+`<path d="M150 106 L158 176 L222 176 L230 106" class="v-ink" style="stroke-width:5"/>`; }
  else if(o.sc==="glace"){ s+=f2_th_glacon(150,148,26,10)+f2_th_glacon(212,138,26,-8)+f2_th_glacon(242,150,22,16)+f2_th_glacon(176,124,24,4)+f2_th_casserole(124,256,100,176,152); }
  else if(o.sc==="paraffine"){ s+=`<rect x="150" y="110" width="58" height="40" rx="3" class="v-block"/>`+f2_th_casserole(124,256,100,176,132,f2_th_feu); }
  else { s+=f2_th_casserole(124,256,100,176,118);
    [[146,160,3],[160,134,2.5],[138,142,2],[240,132,2.5],[220,138,3],[166,164,2],[248,150,2],[200,126,2]].forEach(([x,y,r])=>{ s+=`<circle cx="${x}" cy="${y}" r="${r}" class="v-thin"/>`; });
    [150,190,230].forEach(x=>{ s+=`<path d="M${x} 94 q-6 -8 0 -16 t0 -16 t0 -16" class="v-f"/>`; }); s+=T(250,52,"vapeur","v-cap"); }
  s+=L(178,190,178,132,"v-t","c")+Th(186,168,"Q = ?","v-lab c");
  s+=T(110,104,o.m,"v-lab s","end")+T(110,122,o.nm,"v-cap","end");
  s+=f2_th_therm(338,40,104,0.5)+T(338,176,o.t,"v-lab s","middle")+T(338,192,"constante","v-cap","middle");
  return svg(220,s,`Changement d'état à température constante : énergie Q à trouver`);
}
/* N1#7 : système et échanges, signe cherché ; v = 0 eau d'une bouilloire, 1 résistance en régime permanent, 2 café, 3 centre de données */
function f2_th_signe(v,o){
  let s="";
  if(v===0){
    s+=f2_th_bouilloire(150,64,{yw:92,res:"socle"})+`<path d="M119 88 L181 88 L189 163 L111 163 Z" class="v-dash" style="stroke-width:1.6"/>`;
    s+=L(228,98,184,108,"v-thin")+T(232,102,"système : l'eau","v-lab s")+T(232,128,"W = 0","v-lab s")+T(232,144,"(aucun travail)","v-cap")+T(232,172,"signe de ΔU : ?","v-lab c");
    s+=L(150,192,150,174,"v-thin")+T(150,206,"résistance (sous le fond)","v-cap","middle");
    return svg(214,s,"Eau d'une bouilloire chauffée par la résistance : signe de la variation d'énergie interne à trouver");
  }
  if(v===1){
    s+=`<circle cx="52" cy="110" r="17" class="v-box"/><path d="M42 110 q5 -9 10 0 t10 0" class="v-thin"/>`+T(52,158,"source","v-cap","middle");
    s+=L(52,93,52,82,"v-ink")+L(52,82,150,82,"v-ink")+L(150,82,150,100,"v-ink")+L(52,127,52,138,"v-ink")+L(52,138,250,138,"v-ink")+L(250,138,250,120,"v-ink");
    s+=`<rect x="150" y="98" width="100" height="24" rx="11" class="v-body"/>`+f2_th_resist(160,240,110,6);
    s+=f2_th_sys(138,88,124,44)+T(200,68,"système : la résistance","v-cap","middle");
    s+=L(84,104,134,104,"v-el","a")+T(84,120,"W reçu","v-lab s a");
    s+=f2_th_sensq(264,110,344,110)+T(304,90,"Q = ?","v-lab c","middle")+T(358,146,"air ambiant","v-cap","end");
    s+=T(200,176,"régime permanent : température constante","v-cap","middle");
    return svg(188,s,"Résistance chauffante en régime permanent : transfert thermique à trouver");
  }
  if(v===2){
    s+=`<path d="M150 82 q-6 -8 0 -15 t0 -15 M182 82 q-6 -8 0 -15 t0 -15" class="v-f"/>`;
    s+=`<path d="M220 106 C250 104 250 148 214 148" class="v-ink" style="stroke-width:4"/><rect x="100" y="172" width="140" height="8" rx="4" class="v-body"/>`;
    s+=`<path d="M120 92 L220 92 L212 160 Q210 172 194 172 L146 172 Q130 172 128 160 Z" class="v-box"/>`;
    s+=`<path d="M121.4 104 L218.6 104 L211 160 Q209 170 194 170 L146 170 Q131 170 129 160 Z" style="fill:var(--coulomb);fill-opacity:.32;stroke:none"/>`+L(121.4,104,218.6,104,"v-thin");
    s+=`<path d="M120 92 L220 92 L212 160 Q210 172 194 172 L146 172 Q130 172 128 160 Z" class="v-ink"/><path d="M127 99 L213 99 L206 164 L134 164 Z" class="v-dash" style="stroke-width:1.6"/>`;
    s+=f2_th_therm(44,60,92,0.62)+L(66,74,66,134,"v-f","f")+T(48,190,"θ diminue","v-cap","middle");
    s+=L(252,92,214,104,"v-thin")+T(256,96,"système : le café","v-lab s")+T(256,124,"W = 0","v-lab s")+T(256,152,"Q : signe ?","v-lab c");
    s+=T(170,200,"tasse de café","v-cap","middle");
    return svg(210,s,"Café qui refroidit dans sa tasse : signe du transfert thermique à trouver");
  }
  s+=`<rect x="150" y="80" width="140" height="104" class="v-body"/>`+L(144,80,296,80,"v-ink");
  for(let i=0;i<4;i++){ const x=162+i*31; s+=`<rect x="${x}" y="104" width="23" height="76" class="v-box"/>`; for(let y=112;y<176;y+=10) s+=L(x+3,y,x+20,y,"v-thin")+`<circle cx="${x+18}" cy="${y-3}" r="1.4" class="v-dot"/>`; }
  s+=f2_th_sys(138,66,164,128)+T(220,54,"système : le centre de données","v-cap","middle");
  s+=L(22,150,134,150,"v-el","a")+T(22,140,`W = ${o.E} MWh`,"v-lab s a")+T(22,168,"par jour","v-cap");
  s+=f2_th_sensq(304,124,380,124)+T(342,104,"Q = ?","v-lab c","middle")+T(220,212,"température constante","v-cap","middle");
  return svg(220,s,"Centre de données à température constante : transfert thermique journalier à trouver");
}
/* N1#8 : radiateur électrique branché au compteur ; durée de fonctionnement ; énergie cherchée */
function f2_th_radiateur(o){
  let s=T(68,34,"énergie consommée","v-cap","middle")+`<rect x="24" y="44" width="88" height="106" rx="6" class="v-body"/><rect x="33" y="60" width="70" height="32" rx="3" class="v-box"/>`;
  s+=T(68,82,`<tspan class="v-lab c">?</tspan> ${o.u}`,"v-lab s","middle")+`<circle cx="68" cy="122" r="12" class="v-box"/>`+L(68,122,75,115,"v-thin")+T(68,170,"compteur","v-cap","middle");
  s+=`<path d="M112 128 C134 128 132 150 150 150" class="v-ink"/><rect x="150" y="70" width="124" height="100" rx="8" class="v-body"/>`;
  for(let x=162;x<=262;x+=10) s+=L(x,82,x,158,"v-thin");
  s+=`<rect x="160" y="170" width="10" height="12" class="v-box"/><rect x="254" y="170" width="10" height="12" class="v-box"/>`+ground(136,288,182);
  [182,212,242].forEach(x=>{ s+=`<path d="M${x} 62 q-6 -8 0 -15 t0 -15" class="v-me"/>`; });
  s+=T(212,210,`radiateur : P = ${nf(o.P,0)} W`,"v-lab s","middle")+f2_th_chrono(340,98,26)+T(340,148,`Δt = ${o.dur}`,"v-lab s","middle");
  return svg(218,s,"Radiateur électrique branché au compteur, durée de fonctionnement : énergie consommée à trouver");
}
/* N1#10 : isolation ; v = 0 quatre matériaux, 1 isolant d'épaisseur e puis 2·e, 2 vitrages de 1 m² et 2 m² */
function f2_th_isol(v,o){
  let s="";
  if(v===0){ s+=T(200,24,"quatre plaques de même épaisseur et de même surface","v-cap","middle");
    o.ks.forEach((k,i)=>{ const x=38+i*88; s+=fx_thermo_couche(x,40,52,112,MAT[k][2])+`<rect x="${x}" y="40" width="52" height="112" class="v-thin"/>`+multi(x+26,172,wrapTxt(MAT[k][0],12),"v-cap","middle",15); });
    return svg(200,s,"Quatre plaques de matériaux différents, de même épaisseur et de même surface"); }
  if(v===1){ const pan=(cx,ei,lab,q)=>{ const xb=cx-(30+ei)/2; return T(cx,32,lab,"v-smb","middle")+fx_thermo_couche(xb,46,30,112,"beton")+fx_thermo_couche(xb+30,46,ei,112,"isolant")+`<rect x="${xb}" y="46" width="${30+ei}" height="112" class="v-thin"/>`+cote(xb+30,xb+30+ei,180,ei>40?"2·e":"e")+q; };
    s+=pan(100,28,"avant",T(100,206,"R_th ; Φ","v-lab s","middle"))+pan(300,56,"après",T(300,206,"R_th = ? ; Φ = ?","v-lab c","middle"));
    s+=T(200,230,"même matériau, même surface, mêmes températures","v-cap","middle")+T(62,104,"béton","v-cap","end")+T(350,104,"isolant","v-cap");
    return svg(238,s,"Paroi isolée : isolant d'épaisseur e, puis d'épaisseur 2e"); }
  const win=(x,w)=>`<rect x="${x}" y="58" width="${w}" height="86" rx="2" class="v-body"/>`+fx_thermo_couche(x+7,65,w-14,72,"verre")+L(x+16,82,x+30,70,"v-thin")+L(x+16,96,x+40,74,"v-thin");
  s+=win(56,84)+win(216,168)+T(98,40,"R1 ; Φ1","v-lab s","middle")+T(300,40,"R2 = ? ; Φ2 = ?","v-lab c","middle");
  s+=T(98,166,"S = 1 m²","v-lab s","middle")+T(300,166,"S = 2 m²","v-lab s","middle")+T(200,198,"même verre, même épaisseur, même écart de température","v-cap","middle");
  return svg(208,s,"Deux vitrages de même composition, de 1 m² et de 2 m²");
}
/* N1#11 : thermomètre gradué en °C et en K ; températures initiale et finale de l'eau ; écart cherché */
function f2_th_dT(o){
  const X=212, y0=176, sc=1.4, Y=t=>y0-t*sc, yb=y0+20, yi=Y(o.ti), yf=Y(o.tf);
  let s=`<rect x="22" y="58" width="62" height="118" rx="14" class="v-body"/><rect x="31" y="67" width="44" height="100" rx="9" ${f2_th_eau}/>`+T(53,196,"chauffe-eau","v-cap","middle");
  s+=`<path d="M${X-7} 25 A7 7 0 0 1 ${X+7} 25 L${X+7} ${(yb-10.95).toFixed(1)} A13 13 0 1 1 ${X-7} ${(yb-10.95).toFixed(1)} Z" class="v-box"/>`;
  s+=`<circle cx="${X}" cy="${yb}" r="9" class="v-dot"/><rect x="${X-3}" y="${yf.toFixed(1)}" width="6" height="${(yb-yf).toFixed(1)}" class="v-dot"/>`;
  for(let t=0;t<=100;t+=10){ const y=Y(t), big=t%20===0; s+=L(X-7-(big?9:5),y,X-7,y,"v-thin")+L(X+7,y,X+7+(big?9:5),y,"v-thin");
    if(big&&Math.abs(y-yi)>14&&Math.abs(y-yf)>14) s+=T(X-20,y+4,String(t),"v-lab s","end")+(t===0||t===100?T(X+20,y+4,String(t+273),"v-lab s"):""); }
  s+=T(X-20,16,"°C","v-cap","end")+T(X+20,16,"K","v-cap");
  s+=T(X-20,yi+4,`θi = ${o.ti} °C`,"v-lab s","end")+T(X-20,yf+4,`θf = ${o.tf} °C`,"v-lab s","end");
  s+=L(X+9,yi,302,yi,"v-dash")+L(X+9,yf,302,yf,"v-dash")+`<line x1="296" y1="${yi.toFixed(1)}" x2="296" y2="${yf.toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
  s+=T(304,(yi+yf)/2+5,"ΔT = ?","v-lab c");
  return svg(222,s,"Thermomètre gradué en degrés Celsius et en kelvins : écart de température à trouver");
}
/* résistance chauffante verticale (zigzag) de y1 à y2 en x */
function f2_th_resistV(x,y1,y2,a){ a=a||4; const n=2*Math.max(2,Math.round((y2-y1)/14)), p=[]; for(let i=0;i<=n;i++) p.push(P2([x+(i===0||i===n?0:i%2?-a:a),y1+(y2-y1)*i/n])); return `<polyline points="${p.join(" ")}" class="v-t"/>`; }
/* bande d'isolant (paroi) : rectangle et zigzag dans le sens de la longueur */
function f2_th_bande(x,y,w,h){ const p=[], hor=w>h; if(hor){ for(let xx=x+3,i=0;xx<=x+w-3;xx+=6,i++) p.push(P2([xx,i%2?y+3:y+h-3])); } else { for(let yy=y+3,i=0;yy<=y+h-3;yy+=6,i++) p.push(P2([i%2?x+3:x+w-3,yy])); }
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="v-box"/><polyline points="${p.join(" ")}" class="v-thin"/>`; }
/* creuset (fond y2) avec métal : solide (lingot) et/ou liquide jusqu'au niveau yl */
function f2_th_creuset(cx,y1,y2,yl,lingot){
  const w1=34, w2=26, xa=y=>cx-w1+(w1-w2)*(y-y1)/(y2-y1), xb=y=>cx+w1-(w1-w2)*(y-y1)/(y2-y1);
  let s=`<path d="M${cx-w1} ${y1} L${cx+w1} ${y1} L${cx+w2} ${y2} L${cx-w2} ${y2} Z" class="v-box"/>`;
  if(lingot) s+=f2_th_bloc(cx-20,y2-32,30,22,9)+f2_th_bloc(cx-12,y2-52,26,18,8);
  if(yl!=null) s+=`<path d="M${xa(yl).toFixed(1)} ${yl} L${xb(yl).toFixed(1)} ${yl} L${cx+w2-1} ${y2-1} L${cx-w2+1} ${y2-1} Z" ${f2_th_feu}/>`+L(xa(yl),yl,xb(yl),yl,"v-thin");
  return s+`<path d="M${cx-w1} ${y1} L${cx-w2} ${y2} L${cx+w2} ${y2} L${cx+w1} ${y1}" class="v-ink" style="stroke-width:4.5"/>`;
}
/* flammes d'un brûleur, centrées en cx, base en y */
function f2_th_flammes(cx,y){ let s=`<rect x="${cx-44}" y="${y}" width="88" height="10" rx="3" class="v-body"/>`; [-26,0,26].forEach(d=>{ const x=cx+d; s+=`<path d="M${x-7} ${y} Q${x-9} ${y-12} ${x} ${y-24} Q${x+9} ${y-12} ${x+7} ${y} Z" class="v-me" style="fill:var(--coulomb);fill-opacity:.2;stroke-width:1.6"/>`; }); return s; }

/* N2#0 : appareil qui chauffe un liquide ; durée cherchée ; o.k = "bouilloire" | "biberon" | "induction" */
function f2_th_appareil(o){
  let s="";
  if(o.k==="bouilloire"){ s+=f2_th_bouilloire(140,66,{yw:94,res:"socle"})+T(140,204,`P = ${nf(o.P,0)} W`,"v-lab s","middle"); }
  else if(o.k==="biberon"){
    s+=`<path d="M124 52 Q124 30 140 24 Q156 30 156 52 Z" class="v-box"/><rect x="116" y="50" width="48" height="11" rx="3" class="v-block"/><rect x="118" y="61" width="44" height="124" rx="8" class="v-box"/>`;
    s+=`<rect x="119" y="88" width="42" height="96" rx="6" style="fill:var(--ink-3);fill-opacity:.14;stroke:none"/>`+L(119,88,161,88,"v-thin");
    [100,112,124].forEach(y=>{ s+=L(150,y,160,y,"v-thin"); });
    s+=`<rect x="98" y="112" width="84" height="80" rx="8" class="v-body"/><circle cx="140" cy="176" r="6" class="v-box"/>`+L(140,176,143,171,"v-thin");
    s+=T(140,146,`P = ${nf(o.P,0)} W`,"v-lab s","middle")+T(140,212,"chauffe-biberon","v-cap","middle"); }
  else { s+=`<rect x="54" y="172" width="172" height="14" rx="3" class="v-body"/>`+L(66,171,214,171,"v-thin")+f2_th_casserole(72,208,98,170,118);
    s+=T(140,204,`plaque à induction : P = ${nf(o.P,0)} W`,"v-lab s","middle"); }
  s+=f2_th_chrono(326,72,28)+T(326,124,"Δt = ?","v-lab c","middle")+T(326,156,esc(`${nf(o.V,2)} L ${o.k==="biberon"?"de lait":"d'eau"}`),"v-lab s","middle")+T(326,176,`${o.ti} °C → ${o.tf} °C`,"v-lab s","middle");
  return svg(222,s,"Appareil qui chauffe un liquide : durée de chauffe à trouver");
}
/* N2#4 : bouilloire ; énergie électrique reçue, énergie reçue par l'eau, pertes */
function f2_th_bouilloire2(o){
  let s=f2_th_bouilloire(190,72,{yw:100,res:"eau"})+`<path d="M138 182 L58 182" class="v-ink"/><rect x="40" y="176" width="18" height="12" rx="2" class="v-body"/>`;
  s+=L(66,200,132,200,"v-el","a")+T(99,220,"E = ?","v-lab c","middle")+T(99,236,"énergie électrique","v-cap","middle");
  s+=L(172,170,172,118,"v-t","c")+Th(180,150,"Q = ?","v-lab c");
  s+=L(147,122,107,112,"v-f","f")+L(145,148,105,148,"v-f","f")+T(100,134,"pertes","v-cap","end");
  s+=T(272,40,`P = ${nf(o.P,0)} W`,"v-lab s")+T(272,60,`Δt = ${o.t} s`,"v-lab s")+T(272,80,esc(`${nf(o.V,1)} L d'eau`),"v-lab s")+T(272,100,`${o.ti} °C → 100 °C`,"v-lab s");
  return svg(244,s,"Bouilloire : énergie électrique reçue, énergie reçue par l'eau et pertes");
}
/* N2#7 : mélange dans une baignoire (o.k = "bain") ou trempe d'une pièce d'acier dans l'eau (o.k = "trempe") ; température finale cherchée */
function f2_th_melange(o){
  let s="";
  if(o.k==="bain"){
    const tap=(x,cl)=>`<rect x="${x-4}" y="14" width="8" height="30" class="v-body"/><path d="M${x-4} 44 L${x+18} 44 L${x+18} 52 L${x-4} 52 Z" class="v-body"/><circle cx="${x}" cy="24" r="6" class="v-box"/>`+`<path d="M${x+11} 54 Q${x+13} 90 ${x+11} 126 M${x+16} 54 Q${x+15} 90 ${x+17} 126" class="${cl}"/>`;
    s+=tap(116,"v-me")+tap(212,"v-el");
    s+=`<path d="M60 104 L340 104 L330 176 Q326 192 306 192 L94 192 Q74 192 70 176 Z" class="v-box"/><path d="M63 124 L337 124 L330.5 174 Q326 189 306 189 L94 189 Q75 189 70 176 Z" ${f2_th_eau}/>`+L(63,124,337,124,"v-thin");
    s+=`<path d="M60 104 L340 104 L330 176 Q326 192 306 192 L94 192 Q74 192 70 176 Z" class="v-ink" style="stroke-width:2"/><circle cx="104" cy="198" r="6" class="v-wheel"/><circle cx="296" cy="198" r="6" class="v-wheel"/>`;
    s+=T(100,24,"eau chaude","v-cap","end")+T(100,42,esc(`${o.V1} L à ${o.T1} °C`),"v-lab s","end")+T(238,24,"eau froide","v-cap")+T(238,42,esc(`${o.V2} L à ${o.T2} °C`),"v-lab s");
    s+=f2_th_therm(312,74,80,null)+T(312,64,"θf = ?","v-lab c","middle")+T(200,220,"baignoire","v-cap","middle");
    return svg(228,s,"Bain : eau chaude et eau froide mélangées dans une baignoire, température finale à trouver");
  }
  s+=`<path d="M196 98 L344 98 L330 196 L210 196 Z" class="v-box"/><path d="M198.5 116 L341.5 116 L330.5 194.5 L209.5 194.5 Z" ${f2_th_eau}/>`+L(198.5,116,341.5,116,"v-thin");
  s+=`<rect x="236" y="74" width="54" height="34" rx="2" class="v-body"/><rect x="236" y="74" width="54" height="34" rx="2" ${f2_th_feu}/>`+L(236,116,290,116,"v-thin");
  s+=L(132,34,244,82,"v-ink")+L(138,26,252,76,"v-ink")+`<circle cx="186" cy="56" r="3.5" class="v-box"/>`;
  [262,286,310].forEach(x=>{ s+=`<path d="M${x} 112 q-5 -6 0 -12 t0 -12" class="v-f"/>`; });
  s+=`<path d="M196 98 L210 196 L330 196 L344 98" class="v-ink" style="stroke-width:2.5"/>`+ground(150,390,196);
  s+=T(130,106,"pièce d'acier","v-cap","end")+T(130,124,esc(`${nf(o.ma,1)} kg à ${o.Ta} °C`),"v-lab s","end");
  s+=f2_th_therm(322,124,46,null)+T(366,92,"θf = ?","v-lab c","middle")+T(270,218,esc(`${o.me} L d'eau à ${o.Te} °C`),"v-lab s","middle");
  return svg(228,s,"Trempe : pièce d'acier chaude plongée dans un seau d'eau, température finale à trouver");
}
/* N2#8 : solide chauffé jusqu'à sa fusion puis fondu ; étapes sur un graphe θ(énergie reçue) sans valeurs d'énergie */
function f2_th_fonte(o){
  let s=f2_th_creuset(100,110,176,null,true)+(o.nm==="paraffine"?f2_th_plaque(40,160,178)+T(100,212,"plaque chauffante","v-cap","middle"):f2_th_flammes(100,198)+T(100,224,"brûleur","v-cap","middle"));
  s+=T(100,74,esc(`m = ${nf(o.m,1)} kg`),"v-lab s","middle")+T(100,92,esc(`${o.nm} solide à ${o.ti} °C`),"v-cap","middle");
  const X0=236, Y0=200, yi=176, yf=90;
  s+=L(X0,Y0,392,Y0,"v-ink","k")+L(X0,Y0,X0,34,"v-ink","k")+L(X0,yf,300,yf,"v-dash");
  s+=`<polyline points="${X0},${yi} 300,${yf} 384,${yf}" class="v-curve"/>`;
  s+=T(X0-6,yi+4,`${o.ti} °C`,"v-lab s","end")+T(X0-6,yf+4,`${o.tf} °C`,"v-lab s","end");
  s+=T(276,148,"échauffement","v-cap")+T(276,166,"Q1 = ?","v-lab c")+T(342,80,"fusion","v-cap","middle")+T(342,62,"Q2 = ?","v-lab c","middle");
  s+=T(X0+8,32,"θ (°C)","v-cap")+T(392,218,"énergie reçue","v-cap","end");
  return svg(232,s,"Solide chauffé jusqu'à sa température de fusion puis fondu : énergies à trouver");
}
/* N2#9 : chambre froide aux parois isolées ; épaisseur d'isolant cherchée */
function f2_th_chambre(o){
  let s=ground(30,370,196)+f2_th_bande(110,64,180,16)+f2_th_bande(110,80,16,116)+f2_th_bande(274,80,16,116);
  s+=`<rect x="126" y="80" width="148" height="116" class="v-box"/><rect x="142" y="150" width="40" height="46" rx="2" class="v-block"/><rect x="188" y="164" width="34" height="32" rx="2" class="v-block"/>`;
  s+=`<rect x="214" y="36" width="52" height="28" rx="3" class="v-body"/><circle cx="240" cy="50" r="9" class="v-box"/>`+L(232,50,248,50,"v-thin")+L(240,42,240,58,"v-thin")+T(208,32,"groupe frigorifique","v-cap","end");
  s+=T(200,110,"intérieur","v-cap","middle")+T(200,128,`θi = ${tC(o.ti,0)} °C`,"v-lab s","middle")+T(60,88,"extérieur","v-cap","middle")+T(60,106,`θe = ${o.te} °C`,"v-lab s","middle");
  s+=L(34,150,138,150,"v-f","f")+T(34,140,`Φ ≤ ${o.pm} W`,"v-lab s");
  s+=L(290,104,304,96,"v-thin")+T(308,98,"polyuréthane","v-cap")+L(252,170,273,170,"v-cote","d")+L(312,170,291,170,"v-cote","d")+T(316,175,"e = ?","v-lab c");
  s+=T(200,222,esc(`S = ${o.S} m² de parois · λ = ${nf(o.lam,3)} W·m⁻¹·K⁻¹`),"v-cap","middle");
  return svg(230,s,"Chambre froide aux parois isolées : épaisseur d'isolant à trouver");
}
/* N2#11 : pièce (pavé L × l × 2,5 m) chauffée par un radiateur soufflant ; énergie et durée cherchées */
function f2_th_piece(o){
  const x0=72, y0=206, w=o.L*30, H=90, dx=o.l*12, dy=-o.l*8, A=[x0,y0], B=[x0+w,y0], C=[x0+w+dx,y0+dy], D=[x0+dx,y0+dy];
  const up=p=>[p[0],p[1]-H];
  let s=`<polygon points="${[A,B,C,D].map(P2).join(" ")}" class="v-block"/>`;
  s+=L(D[0],D[1],up(D)[0],up(D)[1],"v-dash")+L(A[0],A[1],D[0],D[1],"v-dash")+L(D[0],D[1],C[0],C[1],"v-dash");
  s+=`<rect x="80" y="178" width="26" height="24" rx="3" class="v-body"/>`+L(85,185,101,185,"v-thin")+L(85,190,101,190,"v-thin")+L(85,195,101,195,"v-thin");
  s+=`<path d="M110 186 q8 -6 16 0 t16 0 t16 0 M110 196 q8 -6 16 0 t16 0 t16 0" class="v-me"/>`;
  s+=`<polygon points="${[A,B,up(B),up(A)].map(P2).join(" ")}" class="v-ink" style="fill:none"/>`+`<polyline points="${[up(A),up(D),up(C),up(B)].map(P2).join(" ")}" class="v-ink"/>`+`<polyline points="${[B,C,up(C)].map(P2).join(" ")}" class="v-ink"/>`;
  s+=Th(x0+dx+6,y0+dy-4,"Q = ?","v-lab c");   /* au-dessus de l'arête arrière du sol, par-dessus les arêtes */
  s+=cote(x0,x0+w,224,`${o.L} m`)+`<line x1="${x0-12}" y1="${y0-H}" x2="${x0-12}" y2="${y0}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(x0-16,y0-H/2+4,"2,5 m","v-cap","end");
  s+=T((B[0]+C[0])/2+8,(B[1]+C[1])/2+14,`${o.l} m`,"v-cap");
  s+=T(16,24,`air de la pièce : ${o.ti} °C → ${o.tf} °C`,"v-lab s")+T(16,44,`radiateur soufflant : P = ${nf(o.P,0)} W`,"v-lab s");
  s+=f2_th_chrono(354,126,24)+T(354,170,"Δt = ?","v-lab c","middle");
  return svg(232,s,"Pièce chauffée par un radiateur soufflant : énergie et durée à trouver");
}
/* N3#1 : composant monté sur un dissipateur ; résistance thermique maximale du dissipateur cherchée */
function f2_th_compo(o){
  let s=`<rect x="84" y="120" width="160" height="12" class="v-body"/>`;
  for(let i=0;i<9;i++) s+=`<rect x="${(87+i*19).toFixed(1)}" y="132" width="5" height="64" class="v-body"/>`;
  s+=`<rect x="136" y="117" width="60" height="3" style="fill:var(--coulomb);fill-opacity:.7;stroke:none"/><rect x="138" y="82" width="56" height="10" rx="1" class="v-body"/><circle cx="166" cy="87" r="3" class="v-box"/><rect x="134" y="92" width="64" height="25" rx="2" class="v-block"/>`;
  s+=L(134,99,106,99,"v-ink")+L(134,105,106,105,"v-ink")+L(134,111,106,111,"v-ink")+`<circle cx="166" cy="106" r="3.5" class="v-dot"/>`;
  s+=L(166,48,166,102,"v-thin")+T(166,42,`jonction : θj ≤ ${o.tjm} °C`,"v-lab s","middle")+T(14,20,`P = ${o.P} W dissipés`,"v-lab s");
  s+=L(258,80,198,100,"v-thin")+T(262,80,`Rjb = ${nf(o.rjb,1)} K/W`,"v-lab s")+T(262,94,"jonction → boîtier","v-cap");
  s+=L(258,122,197,118,"v-thin")+T(262,126,`Rbd = ${nf(o.rbd,1)} K/W`,"v-lab s")+T(262,140,"pâte thermique","v-cap");
  s+=L(258,170,240,166,"v-thin")+T(262,174,"Rd = ?","v-lab c")+T(262,192,"dissipateur → air","v-cap");
  s+=L(70,212,258,212,"v-n","a")+T(164,232,`air ambiant : θa = ${o.ta} °C`,"v-lab s","middle");
  return svg(240,s,"Composant monté sur un dissipateur à ailettes : résistance thermique du dissipateur à trouver");
}
/* N3#3 : pièce chauffée, pertes par les murs et le plafond et par les fenêtres ; flux total cherché */
function f2_th_maison(o){
  let s=ground(20,380,200)+fx_thermo_couche(40,44,250,14,"beton")+fx_thermo_couche(40,58,14,142,"beton")+fx_thermo_couche(276,58,14,42,"beton")+fx_thermo_couche(276,150,14,50,"beton")+fx_thermo_couche(276,100,14,50,"verre");
  s+=`<rect x="40" y="44" width="250" height="156" class="v-thin"/><rect x="66" y="152" width="28" height="42" rx="3" class="v-body"/>`;
  for(let x=71;x<92;x+=5) s+=L(x,158,x,188,"v-thin");
  s+=L(130,96,130,14,"v-f","f")+T(140,22,`murs et plafond : ${nf(o.Rw,3)} K/W`,"v-lab s")+L(226,126,336,126,"v-f","f")+T(220,116,`fenêtres : ${nf(o.Rf,2)} K/W`,"v-lab s","end");
  s+=T(166,148,`θi = ${o.ti} °C`,"v-lab s","middle")+T(170,180,"pertes : Φ = ?","v-lab c","middle");
  s+=T(346,164,"extérieur","v-cap","middle")+T(346,182,`θe = ${tC(o.te,0)} °C`,"v-lab s","middle")+T(166,224,`radiateur : au plus ${nf(o.pr,0)} W`,"v-lab s","middle");
  return svg(232,s,"Pièce chauffée : pertes par les murs et le plafond et par les fenêtres");
}
/* N3#4 : four de fonderie (creuset, résistances), coulée dans un moule ; énergie et durée cherchées */
function f2_th_fonderie(o){
  let s=ground(20,380,214)+`<rect x="40" y="86" width="128" height="128" rx="6" class="v-body"/><rect x="56" y="98" width="96" height="104" class="v-box"/><rect x="34" y="74" width="140" height="12" rx="3" class="v-block"/>`;
  s+=f2_th_resistV(64,108,194)+f2_th_resistV(144,108,194)+f2_th_creuset(104,112,196,136,false)+Th(104,128,"Q = ?","v-lab c","middle");
  s+=`<rect x="232" y="196" width="76" height="18" rx="2" class="v-body"/><rect x="242" y="196" width="56" height="10" class="v-box"/>`+T(314,210,"moule","v-cap");
  s+=`<path d="M176 100 Q236 92 262 184" class="v-dash" style="stroke-width:1.6" marker-end="url(#m-d)"/>`+T(262,140,"coulée","v-cap");
  s+=T(16,24,`four : P = ${o.P} kW ; η = ${e2(o.eta)}`,"v-lab s")+T(16,44,esc(`${o.m} kg ${o.nm} : 20 °C → ${o.tc} °C`),"v-lab s");
  s+=f2_th_chrono(346,104,24)+T(346,148,"Δt = ?","v-lab c","middle");
  return svg(240,s,"Four de fonderie : métal fondu puis coulé, énergie et durée à trouver");
}
/* N3#5 : situations des calculs d'élève (v = variante du générateur) */
function f2_th_erreur(v,o){
  if(v===0) return f2_th_dalle({tex:"platre",we:22,nom:"plâtre",e:`e = ${o.e} mm`,S:`S = ${o.S} m²`,lam:"λ = 0,25 W·m⁻¹·K⁻¹"});
  if(v===1) return fx_thermo_ballon({v:`V = ${o.V} L`,th:`θf = ${o.Tf} °C`,tf:`θi = ${o.Ti} °C`,alt:`Chauffe-eau : ${o.V} L d'eau chauffés de ${o.Ti} °C à ${o.Tf} °C`});
  if(v===5) return fx_thermo_paroi({e:[0.2],m:["beton"],ti:`θi = ${o.Ti} °C`,te:`θe = ${tC(o.Te,0)} °C`,dir:0,alt:"Mur entre l'intérieur et l'extérieur : sens du flux à trouver"});
  let s="";
  if(v===2){ const w=[24,64,48], tx=["platre","isolant","beton"], x0=50; let x=x0;
    w.forEach((wi,i)=>{ s+=fx_thermo_couche(x,50,wi,130,tx[i])+numLab(x+wi/2,200,String(i+1)); x+=wi; });
    s+=L(x0,44,x0,186,"v-ink")+L(x,44,x,186,"v-ink")+L(x0-26,30,x+26,30,"v-f","f")+T((x0+x)/2,22,"Φ","v-lab s","middle");
    o.R.forEach((r,i)=>{ s+=T(236,82+i*36,`R${i+1} = ${nf(r,3)} K/W`,"v-lab s"); });
    s+=T(236,190,"couches accolées","v-cap");
    return svg(216,s,"Mur à trois couches accolées et leurs résistances thermiques"); }
  if(v===3){ s+=`<polygon points="110,70 270,70 306,42 146,42" class="v-body"/><polygon points="270,70 306,42 306,152 270,180" class="v-block"/><rect x="110" y="70" width="160" height="110" class="v-box"/>`;
    s+=`<rect x="111" y="96" width="158" height="83" ${f2_th_eau}/>`+L(111,96,269,96,"v-thin")+`<polygon points="270,96 305,68.8 305,151.5 270,179" ${f2_th_eau}/>`;
    s+=T(190,142,esc(`V = ${nf(o.V,2)} m³ d'eau`),"v-lab s","middle")+T(190,206,"ρ = 1 000 kg·m⁻³","v-lab s","middle")+T(190,224,`${o.Ti} °C → ${o.Tf} °C`,"v-cap","middle");
    return svg(232,s,"Cuve d'eau à chauffer"); }
  s+=`<rect x="146" y="26" width="108" height="172" rx="22" class="v-body"/><rect x="158" y="38" width="84" height="148" rx="14" class="v-box"/><rect x="158" y="38" width="84" height="148" rx="14" ${f2_th_eau}/>`;
  s+=T(200,110,"eau chaude","v-cap","middle")+L(140,90,96,80,"v-f","f")+L(260,130,304,140,"v-f","f")+T(92,76,`Φ = ${o.Phi} W`,"v-lab s","end")+T(306,156,"pertes","v-cap");
  s+=f2_th_chrono(340,64,24)+T(340,108,"Δt = 24 h","v-lab s","middle")+T(200,216,"ballon d'eau chaude","v-cap","middle");
  return svg(224,s,"Ballon d'eau chaude : pertes pendant une journée");
}
/* N3#6 : ballon d'eau chaude, mitigeur et douche ; volume d'eau chaude cherché */
function f2_th_douche(o){
  let s=`<rect x="14" y="34" width="70" height="156" rx="14" class="v-body"/><rect x="24" y="44" width="50" height="136" rx="9" ${f2_th_eau}/>`;
  s+=T(49,96,"ballon","v-cap","middle")+T(49,116,`${o.V} L`,"v-lab s","middle")+T(49,136,`${o.Th} °C`,"v-lab s","middle");
  s+=`<path d="M84 56 L236 56 L236 108" class="v-t" marker-end="url(#m-c)"/><path d="M30 214 L236 214 L236 158" class="v-n" marker-end="url(#m-a)"/>`;
  s+=`<rect x="224" y="112" width="24" height="40" rx="4" class="v-body"/>`+L(248,118,262,108,"v-ink")+T(212,136,"mitigeur","v-cap","end");
  s+=`<path d="M248 132 L312 132 L312 44 L326 44" class="v-ink" style="stroke-width:2.4"/><path d="M322 38 L356 38 L352 50 L326 50 Z" class="v-body"/>`;
  s+=`<path d="M330 56 L326 184 M339 56 L339 184 M348 56 L352 184" class="v-n" style="stroke-dasharray:3 7"/>`;
  s+=T(160,48,`eau chaude : ${o.Th} °C`,"v-lab s","middle")+T(160,78,"Vc = ?","v-lab c","middle")+T(140,206,`eau froide : ${o.Tc} °C`,"v-lab s","middle");
  s+=T(322,206,`douche : ${o.Td} °C`,"v-lab s","middle")+T(324,224,`débit : ${o.D} L/min`,"v-cap","middle")+T(324,240,`durée : ${o.tm} min`,"v-cap","middle");
  return svg(248,s,"Douche alimentée par un mitigeur : volume d'eau chaude du ballon à trouver");
}
/* N3#7 : équipement refroidi par circulation d'eau ; température de sortie cherchée ; o.k = "rack" | "onduleur" | "moteur" */
function f2_th_refroid(o){
  let s="", xin, yin, out;
  if(o.k==="rack"){ s+=`<rect x="148" y="40" width="104" height="164" rx="3" class="v-body"/>`;
    for(let y=50;y<192;y+=16) s+=`<rect x="156" y="${y}" width="88" height="11" rx="1.5" class="v-box"/><circle cx="236" cy="${y+5.5}" r="1.8" class="v-dot"/>`+L(162,y+5.5,200,y+5.5,"v-thin");
    xin=148; yin=188; out=`M252 58 L376 58`; }
  else if(o.k==="onduleur"){ s+=`<rect x="140" y="58" width="120" height="146" rx="6" class="v-body"/><rect x="176" y="84" width="48" height="48" class="v-box"/>`+L(176,132,224,84,"v-thin")+L(182,96,196,96,"v-thin")+L(182,101,196,101,"v-thin")+`<path d="M204 118 q4 -6 8 0 t8 0" class="v-thin"/>`;
    for(let y=156;y<=190;y+=7) s+=L(158,y,242,y,"v-thin");
    xin=140; yin=188; out=`M260 76 L376 76`; }
  else { s+=ground(110,320,196)+`<rect x="148" y="176" width="22" height="20" class="v-body"/><rect x="214" y="176" width="22" height="20" class="v-body"/><rect x="136" y="92" width="114" height="84" rx="12" class="v-body"/>`;
    for(let x=150;x<=238;x+=11) s+=L(x,98,x,170,"v-thin");
    s+=`<rect x="250" y="106" width="12" height="56" class="v-block"/><rect x="262" y="128" width="40" height="12" class="v-box"/>`;
    xin=136; yin=160; out=`M226 92 L226 58 L376 58`; }
  s+=L(12,yin,xin-2,yin,"v-n","a")+T(12,yin-30,`débit : ${nf(o.Dv,2)} L/s`,"v-lab s")+T(12,yin-11,`entrée : ${o.te} °C`,"v-lab s");
  const yo=o.k==="onduleur"?76:58;
  s+=`<path d="${out}" class="v-t" marker-end="url(#m-c)"/>`+T(322,yo-28,"sortie","v-cap","middle")+T(322,yo-10,"θs = ?","v-lab c","middle");
  s+=T(200,226,`puissance évacuée par l'eau : P = ${o.P} kW`,"v-lab s","middle");
  return svg(234,s,"Équipement refroidi par une circulation d'eau : température de sortie à trouver");
}
/* N3#9 : stockage thermique, paraffine comparée à l'eau ; masse d'eau cherchée */
function f2_th_stock(o){
  let s=T(200,22,`même énergie stockée entre ${o.T1} °C et ${o.T2} °C`,"v-cap","middle")+`<rect x="40" y="44" width="120" height="132" rx="4" class="v-box"/>`;
  for(let i=0;i<5;i++) s+=`<rect x="50" y="${54+i*24}" width="100" height="16" rx="2" class="v-block"/>`+L(56,62+i*24,144,62+i*24,"v-hatch");
  s+=L(186,104,214,104,"v-ink")+L(186,116,214,116,"v-ink");
  s+=`<rect x="240" y="44" width="120" height="132" rx="8" class="v-box"/><rect x="241" y="62" width="118" height="113" rx="7" ${f2_th_eau}/>`+L(241,62,359,62,"v-thin");
  s+=T(100,196,`paraffine : ${o.m} kg`,"v-lab s","middle")+T(100,214,`fond à ${o.Tf} °C`,"v-cap","middle")+T(300,196,`eau : m = <tspan class="v-lab c">?</tspan>`,"v-lab s","middle")+T(300,214,"sans changement d'état","v-cap","middle");
  return svg(222,s,"Stockage thermique : paraffine à changement d'état et eau, masse d'eau à trouver");
}
/* N3#10 : armoire électrique fermée ; température intérieure cherchée */
function f2_th_armoire(o){
  let s=ground(60,320,206)+`<g transform="translate(-10 0)"><rect x="130" y="30" width="140" height="176" rx="4" class="v-body"/><rect x="142" y="42" width="116" height="152" class="v-box"/>`+L(148,66,252,66,"v-thin");
  for(let i=0;i<8;i++) s+=`<rect x="${152+i*12}" y="54" width="9" height="24" rx="1" class="v-block"/>`;
  s+=`<rect x="150" y="132" width="46" height="54" rx="2" class="v-block"/><rect x="156" y="140" width="34" height="13" class="v-box"/><rect x="206" y="142" width="44" height="44" rx="2" class="v-block"/>`;
  s+=T(200,100,`${o.P} W dissipés`,"v-lab s","middle")+T(200,120,"θi = ?","v-lab c","middle");
  s+=L(136,170,86,170,"v-f","f")+L(264,170,314,170,"v-f","f")+`</g>`;
  s+=T(62,70,"air ambiant","v-cap","middle")+T(62,88,`θa = ${o.Te} °C`,"v-lab s","middle");
  s+=T(336,70,"parois","v-cap","middle")+T(336,88,`S = ${nf(o.S,1)} m²`,"v-lab s","middle")+T(336,106,`h = ${nf(o.h,1)} W·m⁻²·K⁻¹`,"v-lab s","middle");
  s+=T(190,232,"armoire électrique fermée","v-cap","middle");
  return svg(240,s,"Armoire électrique fermée : température intérieure à trouver");
}
/* N3#11 : eau mise à congeler ; étapes sur un graphe θ(t) sans graduation de temps */
function f2_th_congel(o){
  let s=`<rect x="20" y="40" width="130" height="156" rx="6" class="v-body"/><rect x="32" y="52" width="106" height="132" class="v-box"/>`+f2_th_resist(40,130,64,4).replace('class="v-t"','class="v-el"')+L(32,130,138,130,"v-thin");
  s+=`<path d="M48 106 L52 129 L118 129 L122 106" class="v-ink"/><path d="M49.2 112 L120.8 112 L118 128 L52 128 Z" ${f2_th_eau}/>`+L(85,104,85,76,"v-f","f")+T(92,94,`${o.Pf} W`,"v-lab s");
  s+=T(85,30,"congélateur","v-cap","middle")+T(85,216,esc(`${nf(o.m,1)} kg d'eau à ${o.Ti} °C`),"v-lab s","middle");
  const X0=214, Y0=196, y=t=>120-t*1.8;
  s+=L(X0,Y0,392,Y0,"v-ink","k")+L(X0,Y0,X0,34,"v-ink","k")+L(X0,120,252,120,"v-dash")+L(X0,y(o.Tf),384,y(o.Tf),"v-dash");
  s+=`<polyline points="${X0},${y(o.Ti).toFixed(1)} 252,120 336,120 384,${y(o.Tf).toFixed(1)}" class="v-curve"/>`;
  s+=T(X0-6,y(o.Ti)+4,`${o.Ti} °C`,"v-lab s","end")+T(X0-6,124,"0 °C","v-lab s","end")+T(X0-6,y(o.Tf)+4,`${tC(o.Tf,0)} °C`,"v-lab s","end");
  s+=T(240,y(o.Ti)-2,"eau liquide","v-cap")+T(294,112,"solidification","v-cap","middle")+T(360,130,"glace","v-cap");
  s+=T(X0+8,32,"θ (°C)","v-cap")+T(392,214,"t","v-cap","end");
  return svg(226,s,"Eau mise à congeler : refroidissement, solidification puis refroidissement de la glace");
}

POOLS["phy-thermo"]={
  titre:"Transferts thermiques et bilans",
  fiche:{t:"Thermodynamique",l:[
    `Premier principe, système incompressible au repos : ${F("ΔU = W + Q")} ; W et Q sont comptés positivement quand le système les reçoit.`,
    `Échauffement : ${F("Q = m·c·ΔT")} ; changement d'état à température constante : ${F("Q = m·L")} ; énergie d'un appareil : ${F("E = P·Δt")}.`,
    `Transfert spontané du chaud vers le froid (conduction, convection, rayonnement) : ${F(`Φ = ${FRAC("θ1 − θ2","R_th")}`)}, en W.`,
    `Paroi plane : ${F(`R_th = ${FRAC("e","λ·S")}`)} en K/W ; parois en série : ${F("R_th = R1 + R2 + …")} ; convection : ${F(`R = ${FRAC("1","h·S")}`)}.`,
    "Pièges : ΔT a la même valeur en K et en °C, e en m, S en m², 1 L d'eau ↔ 1 kg, 1 kWh = 3,6·10⁶ J, un flux (W) n'est pas une énergie (J)."]},
  count:{1:4,2:4,3:3},
  1:[
    /* Q = m·c·ΔT */
    ()=>{ const M=[[m=>`un bloc d'aluminium de ${nf(m,1)} kg`,900,[1.5,2,2.5,4],[150,180,200,250],"alu","Bloc d'aluminium"],[m=>`${nf(m,1)} kg d'huile de friteuse`,2000,[2,3,4],[160,170,180],"huile","Huile"],[m=>`une pièce d'acier de ${nf(m,0)} kg`,460,[5,8,12,20],[400,600,850],"acier","Pièce d'acier"],
          [m=>`une plaque de cuivre de ${nf(m,1)} kg`,385,[0.5,0.8,1.2],[100,150,200],"cuivre","Plaque de cuivre"],[m=>`${nf(m,1)} L d'eau (masse 1 kg par litre)`,4180,[1.5,2,4,10],[60,80,90],"eau","Eau"]];
      const [ds,c,ms,Tfs,k,nom]=rnd(M), m=rnd(ms), Ti=rnd([15,18,20,22]), Tf=rnd(Tfs), Q=m*c*(Tf-Ti)/1000;
      return {fig:f2_th_chauffe({k,nom,ti:Ti,tf:Tf,m:k==="eau"?`${nf(m,1)} L d'eau`:`m = ${nf(m,1)} kg`,c:`${nf(c,0)} J·kg⁻¹·K⁻¹`}),
        ctx:`On chauffe ${ds(m)} de ${Ti} °C à ${Tf} °C, sans changement d'état. Capacité thermique massique : c = ${nf(c,0)} J·kg⁻¹·K⁻¹.`,
        q:"Quelle énergie thermique Q faut-il lui transférer, en kJ ?",type:"num",ans:Q,tolR:0.02,unit:"kJ",
        expl:`${F("Q = m·c·ΔT")} = ${nf(m,1)} × ${nf(c,0)} × (${Tf} − ${Ti}) = ${nf(Q*1000,0)} J, soit ${U(Q,"kJ")}. Un écart de température a la même valeur en K et en °C.`}; },
    /* sens spontané du transfert */
    ()=>{ const S=[["l'air de la pièce (19 °C)","l'air extérieur (5 °C)",0,"à travers un mur, un jour d'hiver",["hiver","air de la pièce",19,"air extérieur",5]],["l'air de la pièce (22 °C)","l'air extérieur (35 °C)",1,"à travers un mur, un jour de forte chaleur",["ete","air de la pièce",22,"air extérieur",35]],["le processeur (72 °C)","le dissipateur (58 °C)",0,"à travers la pâte thermique",["cpu","processeur",72,"dissipateur",58]],
          ["un glaçon (0 °C)","la boisson (20 °C)",1,"dans un verre",["glacon","glaçon",0,"boisson",20]],["l'intérieur du congélateur (−18 °C)","l'air de la cuisine (22 °C)",1,"à travers les parois",["congel","intérieur du congélateur",-18,"air de la cuisine",22]],["l'intérieur d'un robot d'exploration (10 °C)","l'atmosphère martienne (−53 °C)",0,"à travers la coque",["robot","intérieur du robot",10,"atmosphère martienne",-53]],["l'eau du ballon (60 °C)","l'air de la buanderie (18 °C)",0,"à travers l'isolant",["ballon","eau du ballon",60,"air de la buanderie",18]]];
      const [A,B,k,wh,[sc,la,ta,lb,tb]]=rnd(S);
      return {fig:f2_th_sens({sc,la,ta,lb,tb}),q:`Dans quel sens se fait spontanément le transfert thermique entre ${A} et ${B}, ${wh} ?`,type:"ch",ch:[`${DE(A)} vers ${B}`,`${DE(B)} vers ${A}`,"Aucun transfert : une paroi sépare les deux milieux"],ok:k,
        expl:`Un transfert thermique spontané se fait toujours du corps le plus chaud vers le corps le plus froid : ici ${k?`${lc1(DE(B))} vers ${A}`:`${lc1(DE(A))} vers ${B}`}. Une paroi le ralentit mais ne l'arrête pas ; il cesse quand les températures sont égales.`}; },
    /* modes de transfert sur une figure */
    ()=>{ const nums=shuffle([1,2,3]), md=rnd([0,1,2]), NM=["conduction","convection","rayonnement"];
      return {fig:fx_thermo_modes({nums}),ctx:"De l'eau chauffe dans une casserole posée sur une plaque électrique.",q:`Quelle flèche représente le transfert thermique par ${NM[md]} ?`,type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3"],ok:nums[md]-1,
        expl:`Flèche ${nums[0]} : ${F("conduction")} à travers le fond métallique (transfert de proche en proche, sans déplacement de matière). Flèche ${nums[1]} : ${F("convection")} dans l'eau (l'eau chaude, moins dense, monte et l'eau froide descend). Flèche ${nums[2]} : ${F("rayonnement")} émis par la plaque chaude (ondes électromagnétiques, sans support matériel).`}; },
    /* flux à travers une paroi de résistance connue, ou résistance à partir du flux */
    ()=>{ const Ti=rnd([18,19,20,21]), Te=rnd([-5,-2,0,2,5,8,10]), R=rnd([0.02,0.035,0.05,0.08,0.12,0.25,0.4]), dT=Ti-Te, m=rnd(["beton","brique"]);
      const fig=fx_thermo_paroi({e:[0.2],m:[m],ti:`θi = ${Ti} °C`,te:`θe = ${tC(Te,0)} °C`,dir:1});
      if(Math.random()<0.6){ const Phi=dT/R;
        return {fig,ctx:`Un mur de résistance thermique R_th = ${nf(R,3)} K/W sépare une pièce à ${Ti} °C de l'air extérieur à ${tC(Te,0)} °C.`,q:"Quel flux thermique traverse le mur ?",type:"num",ans:Phi,tolR:0.02,unit:"W",
          expl:`${F(`Φ = ${FRAC("θi − θe","R_th")}`)} = ${FRAC(`${Ti} − ${tP(Te)}`,nf(R,3))} = ${FRAC(dT,nf(R,3))} = ${U(Phi,"W")}, de l'intérieur (chaud) vers l'extérieur (froid).`}; }
      const Pm=Math.round(dT/R), Rr=dT/Pm;
      return {fig,ctx:`Un fluxmètre mesure un flux thermique Φ = ${nf(Pm,0)} W à travers un mur dont les deux faces sont à ${Ti} °C et ${tC(Te,0)} °C.`,q:"Calcule la résistance thermique de ce mur.",type:"num",ans:Rr,tolR:0.02,unit:"K/W",
        expl:`ΔT = ${Ti} − ${tP(Te)} = ${dT} K. ${F(`Φ = ${FRAC("ΔT","R_th")}`)}, donc ${F(`R_th = ${FRAC("ΔT","Φ")}`)} = ${FRAC(dT,nf(Pm,0))} = ${U(Rr,"K/W")}.`}; },
    /* résistance thermique d'une paroi : R = e / (λ·S) */
    ()=>{ const M=[["une plaque de polystyrène",0.038,[40,60,80,100],"mm",[1.5,2,2.5,4,6],["isolant",46,"polystyrène"]],["un panneau de laine de verre",0.035,[100,120,160,200],"mm",[2,4,6,8,10,12],["isolant",52,"laine de verre"]],["un mur de béton",1.75,[15,18,20,25],"cm",[1.5,2,3,4,5],["beton",44,"béton"]],
          ["une vitre",1.0,[6,8,10],"mm",[0.25,0.3,0.4,0.5],["verre",16,"verre"]],["une plaque de plâtre",0.25,[10,13,18],"mm",[1,1.5,2,2.5],["platre",22,"plâtre"]],["un mur en brique",0.69,[15,20,25],"cm",[2,3,4,6,8],["brique",44,"brique"]]];
      const [nm,lam,es,u,Ss,[tex,we,nom]]=rnd(M), [e0,S]=draw(()=>[rnd(es),rnd(Ss)],([a,b])=>(u==="mm"?a/1000:a/100)/(lam*b)>=0.012), e=u==="mm"?e0/1000:e0/100, R=e/(lam*S);
      return {fig:f2_th_dalle({tex,we,nom,e:`e = ${e0} ${u}`,S:`S = ${nf(S,1)} m²`,lam:`λ = ${nf(lam,3)} W·m⁻¹·K⁻¹`,q:"R_th = ?"}),
        ctx:`${cap1(nm)} a une épaisseur e = ${e0} ${u} et une surface S = ${nf(S,1)} m². Conductivité thermique du matériau : λ = ${nf(lam,3)} W·m⁻¹·K⁻¹.`,
        q:`Calcule sa résistance thermique de conduction R_th = ${FRAC("e","λ·S")}.`,type:"num",ans:R,tolR:0.02,unit:"K/W",
        expl:`L'épaisseur doit être en mètres : e = ${nf(e,3)} m. ${F(`R_th = ${FRAC("e","λ·S")}`)} = ${FRAC(nf(e,3),`${nf(lam,3)} × ${nf(S,1)}`)} = ${U(R,"K/W")}.`}; },
    /* unités */
    ()=>{ const V=[["la conductivité thermique λ d'un matériau","W·m⁻¹·K⁻¹",`R_th = ${FRAC("e","λ·S")}, donc λ = ${FRAC("e","R_th·S")} : ${FRAC("m","K·W⁻¹ × m²")} = W·m⁻¹·K⁻¹.`],["la résistance thermique R_th d'une paroi","K·W⁻¹",`Φ = ${FRAC("ΔT","R_th")}, donc R_th = ${FRAC("ΔT","Φ")} : des kelvins par watt.`],
          ["la capacité thermique massique c","J·kg⁻¹·K⁻¹",`Q = m·c·ΔT, donc c = ${FRAC("Q","m·ΔT")} : des joules par kilogramme et par kelvin.`],["l'énergie massique de changement d'état L","J·kg⁻¹",`Q = m·L, donc L = ${FRAC("Q","m")} : des joules par kilogramme.`],
          ["le flux thermique Φ","W","Un flux thermique est une puissance : une énergie transférée par seconde, en watts (J/s)."],["le transfert thermique Q","J","Q est une énergie, en joules (un flux, lui, est en watts)."]];
      const i=Math.floor(Math.random()*V.length), all=V.map(v=>v[1]), m=mc(V[i][1],shuffle(all.filter(u=>u!==V[i][1])).slice(0,3));
      /* situation dessinée : valeur de la grandeur, unité effacée */
      const ma=rnd([["laine de verre",0.035,"isolant",52],["polystyrène",0.038,"isolant",46],["béton",1.75,"beton",44],["brique",0.69,"brique",44]]), [Te,phi]=rnd([[0,250],[0,400],[0,500],[5,250],[5,300],[5,500]]), V0=rnd([1,1.2,1.5]), dT=rnd([80,85]);
      const o={nom:ma[0],v:ma[1],tex:ma[2],we:ma[3],ti:20,te:Te,phi,R:(20-Te)/phi,Q:V0*4180*dT}, sym=["λ","R_th","c","L","Φ","Q"][i];
      const val=[`λ = ${nf(o.v,3)} W·m⁻¹·K⁻¹ (${o.nom})`,`R_th = ${nf(o.R,3)} K·W⁻¹`,"c = 4 180 J·kg⁻¹·K⁻¹ (eau)","L = 334 000 J·kg⁻¹ (fusion de la glace)",`Φ = ${nf(phi,0)} W`,`Q = ${nf(o.Q,0)} J`][i];
      return {fig:f2_th_unite(i,o),q:`Sur la figure, l'unité de ${sym} est remplacée par « ? ». Quelle est l'unité SI ${V[i][0].startsWith("le ")?"du "+V[i][0].slice(3):"de "+V[i][0]} ?`,type:"ch",...m,expl:`${V[i][2]} Réponse : ${F(V[i][1])} ; sur la figure, ${val}.`}; },
    /* changement d'état : Q = m·L */
    ()=>{ const V=[["faire fondre","de glace à 0 °C",334,[0.5,1.2,2.5,4],"fusion de la glace",["glace","glace à 0 °C","θ = 0 °C"]],["vaporiser","d'eau à 100 °C",2260,[0.2,0.4,0.5,1],"vaporisation de l'eau",["vapeur","eau à 100 °C","θ = 100 °C"]],["faire fondre","de paraffine à sa température de fusion",210,[0.8,1.5,3],"fusion de la paraffine",["paraffine","paraffine","θ = θ fusion"]],["faire fondre","d'étain à 232 °C (sa température de fusion)",59,[0.5,1,2],"fusion de l'étain",["etain","étain à 232 °C","θ = 232 °C"]]];
      const [act,sub,Lk,ms,typ,[sc,nm,tt]]=rnd(V), m=rnd(ms), Q=m*Lk;
      return {fig:f2_th_etat({sc,nm,t:tt,m:`m = ${nf(m,1)} kg`}),ctx:`Énergie massique de ${typ} : L = ${nf(Lk,0)} kJ·kg⁻¹.`,q:`Quelle énergie faut-il fournir pour ${act} ${nf(m,1)} kg ${sub} ?`,type:"num",ans:Q,tolR:0.02,unit:"kJ",
        expl:`Pendant le changement d'état, la température reste constante : ${F("Q = m·L")} = ${nf(m,1)} × ${nf(Lk,0)} = ${U(Q,"kJ")}.`}; },
    /* signes dans le premier principe */
    ()=>{ const v=rnd([0,1,2,3]);
      if(v===0) return {fig:f2_th_signe(0),q:"Système : l'eau d'une bouilloire, chauffée par la résistance (elle ne reçoit aucun travail). Quel est le signe de sa variation d'énergie interne ΔU ?",type:"ch",...mc("ΔU > 0 : l'eau reçoit un transfert thermique Q > 0",["ΔU < 0 : l'eau cède de l'énergie à la résistance","ΔU = 0 : l'eau ne reçoit aucun travail"]),
        expl:`${F("ΔU = W + Q")} avec W = 0 et Q > 0 (reçu de la résistance, plus chaude) : ΔU > 0, la température de l'eau augmente.`};
      if(v===1) return {fig:f2_th_signe(1),q:"Système : une résistance chauffante en régime permanent (sa température ne varie plus). Elle reçoit un travail électrique W. Que vaut le transfert thermique Q qu'elle reçoit ?",type:"ch",...mc("Q = −W : elle cède sous forme de chaleur toute l'énergie électrique reçue",["Q = W : elle reçoit autant de chaleur que de travail","Q = 0 : sa température est constante, elle n'échange pas de chaleur"]),
        expl:`Température constante : ${F("ΔU = 0")}, donc ${F("W + Q = 0")} et Q = −W < 0. Toute l'énergie électrique reçue est cédée au milieu extérieur par transfert thermique.`};
      if(v===2) return {fig:f2_th_signe(2),q:"Système : un café qui refroidit dans sa tasse (aucun travail échangé). Quel est le signe du transfert thermique Q reçu par le café ?",type:"ch",...mc("Q < 0 : le café cède de l'énergie à la tasse et à l'air",["Q > 0 : le café reçoit du froid de l'air","Q = 0 : sans travail, il n'y a pas d'échange d'énergie"]),
        expl:`La température du café baisse : ΔU < 0. Avec W = 0, ${F("ΔU = Q")} < 0 : le café cède de l'énergie thermique. Le « froid » n'est pas une énergie : c'est le chaud qui cède au froid.`};
      const E=rnd([20,35,50,80]);
      return {fig:f2_th_signe(3,{E}),q:`Système : un centre de données dont la température reste constante. Il reçoit chaque jour ${E} MWh d'énergie électrique. Quel transfert thermique Q reçoit-il par jour ?`,type:"ch",...mc(`Q = −${E} MWh : toute l'énergie électrique est évacuée sous forme de chaleur`,[`Q = +${E} MWh : il reçoit autant de chaleur que d'électricité`,"Q = 0 MWh : sa température ne varie pas"]),
        expl:`Température constante : ΔU = 0, donc ${F("Q = −W")} = −${E} MWh. Cette chaleur évacuée peut être récupérée (chauffage urbain).`}; },
    /* énergie consommée par un appareil : E = P·Δt */
    ()=>{ const P=rnd([750,1000,1500,2000,2500,3000]), h=rnd([1.5,2,2.5,3,4,6]), inJ=Math.random()<0.5, Ek=P*h/1000, Ej=P*h*3600/1e6;
      return {fig:f2_th_radiateur({P,dur:dur(h),u:inJ?"MJ":"kWh"}),q:`Un radiateur électrique de ${nf(P,0)} W fonctionne pendant ${dur(h)}. Quelle énergie consomme-t-il, en ${inJ?"MJ":"kWh"} ?`,type:"num",ans:inJ?Ej:Ek,tolR:0.02,unit:inJ?"MJ":"kWh",
        expl:inJ?`${F("E = P·Δt")} avec Δt en secondes : ${nf(P,0)} × ${nf(h*3600,0)} = ${nf(P*h*3600,0)} J, soit ${U(Ej,"MJ")}.`:`${F("E = P·Δt")} = ${nf(P/1000,2)} kW × ${nf(h,1)} h = ${U(Ek,"kWh")} (1 kWh = 3,6·10⁶ J).`}; },
    /* parois en série : somme des résistances */
    ()=>{ const S=rnd([8,10,12,15]), L3=[["platre",0.013],[rnd(["laine","polys"]),rnd([0.1,0.12,0.14,0.16])],[rnd(["beton","brique"]),rnd([0.15,0.2])]], Rs=L3.map(([k,e])=>e/(MAT[k][1]*S)), Rr=Rs.map(r=>Number(r.toPrecision(2))), Rt=Rr.reduce((a,b)=>a+b,0);
      const fig=fx_thermo_paroi({e:L3.map(x=>x[1]),m:L3.map(x=>MAT[x[0]][2]),num:1,dir:1});
      return {fig,data:table(["Couche","Matériau","R_th"],L3.map((x,i)=>[String(i+1),MAT[x[0]][0],`${nf(Rr[i],4)} K/W`])),ctx:`Mur de ${S} m² formé de trois couches accolées.`,
        q:"Calcule la résistance thermique totale du mur.",type:"num",ans:Rt,tolR:0.02,unit:"K/W",
        expl:`Les couches sont traversées l'une après l'autre par le même flux : les résistances s'ajoutent. ${F("R_th = R1 + R2 + R3")} = ${Rr.map(r=>nf(r,4)).join(" + ")} = ${U(Rt,"K/W")}. L'isolant apporte l'essentiel de la résistance.`}; },
    /* isolation : questions qualitatives */
    ()=>{ const v=rnd([0,1,2]);
      if(v===0){ const pool=shuffle(["beton","brique","bois","verre","acier"]).slice(0,3), best=rnd(["laine","polys","air"]), ks=shuffle([...pool,best]);
        return {fig:f2_th_isol(0,{ks}),data:table(["Matériau","λ (W·m⁻¹·K⁻¹)"],ks.map(k=>[MAT[k][0],nf(MAT[k][1],3)])),q:"Quel matériau du tableau est le meilleur isolant thermique ?",type:"ch",ch:ks.map(k=>cap1(MAT[k][0])),ok:ks.indexOf(best),
          expl:`À épaisseur et surface égales, ${F(`R_th = ${FRAC("e","λ·S")}`)} est d'autant plus grande que λ est petite : le meilleur isolant a la plus petite conductivité, ici ${MAT[best][0]} (λ = ${nf(MAT[best][1],3)} W·m⁻¹·K⁻¹).`}; }
      if(v===1) return {fig:f2_th_isol(1),q:"On double l'épaisseur de l'isolant d'une paroi (même matériau, même surface, mêmes températures). Que deviennent sa résistance thermique et le flux qui la traverse ?",type:"ch",...mc("R_th double et le flux est divisé par 2",["R_th est divisée par 2 et le flux double","R_th double et le flux double aussi","Rien ne change : seul le matériau compte"]),
        expl:`${F(`R_th = ${FRAC("e","λ·S")}`)} est proportionnelle à e : elle double. ${F(`Φ = ${FRAC("ΔT","R_th")}`)} : à ΔT fixé, le flux est divisé par 2.`};
      return {fig:f2_th_isol(2),q:"On compare deux vitrages de même composition (même verre, même épaisseur), l'un de 1 m², l'autre de 2 m², soumis au même écart de température. Comment se comparent leurs résistances thermiques et leurs flux ?",type:"ch",...mc("Le grand vitrage a une résistance deux fois plus petite et laisse passer un flux deux fois plus grand",["Le grand vitrage a une résistance deux fois plus grande","Les deux vitrages ont la même résistance et le même flux","Le grand vitrage a une résistance deux fois plus petite et laisse passer un flux deux fois plus petit"]),
        expl:`${F(`R_th = ${FRAC("e","λ·S")}`)} est inversement proportionnelle à S : elle est divisée par 2. ${F(`Φ = ${FRAC("ΔT","R_th")}`)} : le flux double. On raisonne souvent sur un mètre carré de paroi.`}; },
    /* écart de température en K et en °C */
    ()=>{ const Ti=rnd([10,12,15,18,20]), Tf=rnd([45,55,60,65,80]), d=Tf-Ti;
      return {fig:f2_th_dT({ti:Ti,tf:Tf}),q:`L'eau d'un chauffe-eau passe de ${Ti} °C à ${Tf} °C. Quelle valeur de ΔT faut-il utiliser dans Q = m·c·ΔT, avec c en J·kg⁻¹·K⁻¹ ?`,type:"ch",...mc(`${d} K`,[`${d+273} K`,`${Tf+273} K`,`−${d} K`]),
        expl:`Un écart de température a la même valeur en kelvins et en degrés Celsius : ${F(`ΔT = ${Tf} − ${Ti} = ${d} °C = ${d} K`)}. Ajouter 273 ne sert qu'à convertir une température, pas un écart ; ΔT est positif car l'eau s'échauffe.`}; }
  ],
  2:[
    /* durée de chauffe d'un liquide */
    ()=>{ const s=rnd([["Une bouilloire","d'eau",[1,1.5,1.7],[1800,2000,2200,2400],[15,18,20],100,"bouilloire"],["Un chauffe-biberon","de lait (assimilé à de l'eau)",[0.15,0.24,0.3],[300,400,500],[5,8,10],37,"biberon"],["Une plaque à induction","d'eau dans une casserole",[1.5,2,3],[1500,2000,2800],[15,18,20],100,"induction"]]);
      const V=rnd(s[2]), P=rnd(s[3]), Ti=rnd(s[4]), Tf=s[5], Q=V*4180*(Tf-Ti), t=Q/P;
      return {fig:f2_th_appareil({k:s[6],V,P,ti:Ti,tf:Tf}),ctx:`${s[0]} de ${nf(P,0)} W chauffe ${nf(V,2)} L ${s[1]} de ${Ti} °C à ${Tf} °C. On suppose que toute l'énergie électrique est transférée au liquide. c = 4 180 J·kg⁻¹·K⁻¹ ; 1 L a une masse de 1 kg.`,
        q:"Quelle est la durée de chauffe, en minutes ?",type:"num",ans:t/60,tolR:0.02,unit:"min",
        expl:`${F("Q = m·c·ΔT")} = ${nf(V,2)} × 4 180 × ${Tf-Ti} = ${nf(Q,0)} J. ${F(`Δt = ${FRAC("Q","P")}`)} = ${FRAC(nf(Q,0),nf(P,0))} = ${nf(t,0)} s, soit ${U(t/60,"min")}.`}; },
    /* paroi multicouche : résistance totale puis flux */
    ()=>{ const S=rnd([8,10,12,15]), lay=[["platre",rnd([0.013,0.018])],[rnd(["laine","polys"]),rnd([0.08,0.1,0.12,0.14])],[rnd(["beton","brique"]),rnd([0.15,0.2,0.25])]], Ti=rnd([19,20,21]), Te=rnd([-5,0,3,5,8]);
      const Rs=lay.map(([k,e])=>e/(MAT[k][1]*S)), Rt=Rs.reduce((a,b)=>a+b,0), Phi=(Ti-Te)/Rt, fe=e=>e<0.05?`${nf(e*1000,0)} mm`:`${nf(e*100,0)} cm`;
      const fig=fx_thermo_paroi({e:lay.map(x=>x[1]),m:lay.map(x=>MAT[x[0]][2]),ti:`θi = ${Ti} °C`,te:`θe = ${tC(Te,0)} °C`,num:1,dir:1});
      const data=table(["Couche","Matériau","e","λ (W·m⁻¹·K⁻¹)"],lay.map((x,i)=>[String(i+1),MAT[x[0]][0],fe(x[1]),nf(MAT[x[0]][1],3)])), ctx=`Mur extérieur de ${S} m² formé de trois couches accolées (conduction seule).`;
      return [{fig,data,ctx,q:"À partir des épaisseurs et des conductivités, calcule la résistance thermique totale du mur.",type:"num",ans:Rt,tolR:0.02,unit:"K/W",
          expl:`Pour chaque couche ${F(`R = ${FRAC("e","λ·S")}`)} : ${Rs.map(r=>nf(r,4)).join(" ; ")} K/W. Couches en série : ${F("R_th = R1 + R2 + R3")} = ${U(Rt,"K/W")}.`},
        {fig,data,ctx,q:"Quel flux thermique traverse le mur ?",type:"num",ans:Phi,tolR:0.02,unit:"W",
          expl:`${F(`Φ = ${FRAC("θi − θe","R_th")}`)} = ${FRAC(`${Ti} − ${tP(Te)}`,nf(Rt,4))} = ${U(Phi,"W")}, de l'intérieur vers l'extérieur.`}]; },
    /* composant sur dissipateur : températures du dissipateur et de la jonction */
    ()=>{ const P=rnd([8,10,12,15,20,25,30]), Rjb=rnd([0.5,0.8,1,1.2,1.5]), Rbd=rnd([0.2,0.3,0.4,0.5]), Rda=rnd([1.2,1.5,2,2.5,3]), Ta=rnd([25,30,35,40]), Rt=Rjb+Rbd+Rda, Tj=Ta+P*Rt, Td=Ta+P*Rda;
      const fig=fx_thermo_rth({n:["θj","θb","θd",`θa = ${Ta} °C`],r:[["Rjb",`${nf(Rjb,1)} K/W`],["Rbd",`${nf(Rbd,1)} K/W`],["Rda",`${nf(Rda,1)} K/W`]],phi:`Φ = P = ${P} W`,cap:"jonction → boîtier → dissipateur → air ambiant"});
      const ctx=`Un transistor dissipe P = ${P} W, entièrement évacués vers l'air ambiant à ${Ta} °C à travers le boîtier, la pâte thermique et le dissipateur (régime permanent).`;
      return [{fig,ctx,q:"Calcule la température θd du dissipateur.",type:"num",ans:Td,tolR:0.02,unit:"°C",
          expl:`Entre le dissipateur et l'air : ${F("θd − θa = Rda·Φ")}, donc θd = ${Ta} + ${nf(Rda,1)} × ${P} = ${U(Td,"°C")}.`},
        {fig,ctx,q:"Calcule la température θj de la jonction du transistor.",type:"num",ans:Tj,tolR:0.02,unit:"°C",
          expl:`Le même flux traverse les trois résistances en série : ${F("θj = θa + (Rjb + Rbd + Rda)·Φ")} = ${Ta} + ${nf(Rt,1)} × ${P} = ${U(Tj,"°C")}.`}]; },
    /* courbe d'échauffement avec palier : énergie massique de fusion */
    ()=>{ const V=rnd([{nm:"de glace",Tf:0,T0:-20,T3:30,Lr:334,y0:-20,y1:40,ys:10,cs:[2,4],cl:[4,6]},{nm:"de paraffine",Tf:54,T0:20,T3:80,Lr:210,y0:20,y1:90,ys:10,cs:[4,6],cl:[4,6]},{nm:"d'étain",Tf:232,T0:180,T3:280,Lr:59,y0:175,y1:300,ys:25,cs:[2,4],cl:[2,4]}]);
      const P=rnd([200,250,300,400,500]), dt=rnd([6,8,10,12,14]), Lt=V.Lr*(0.95+Math.random()*0.1), m=Number((P*dt*60/(Lt*1000)).toPrecision(2)), Le=P*dt*60/m/1000;
      const t1=rnd(V.cs), t3=rnd(V.cl), tot=t1+dt+t3, tm=Math.ceil((tot+1)/2)*2;
      const fig=fx_thermo_courbe({pts:[[0,V.T0],[t1,V.Tf],[t1+dt,V.Tf],[tot,V.T3]],tm,ts:2,y0:V.y0,y1:V.y1,ys:V.ys,hl:[{y:V.Tf,lab:`fusion : ${V.Tf} °C`,x:t1+dt/2,a:"middle"}]});
      const ctx=`Une résistance de ${P} W chauffe ${nf(m,2)} kg ${V.nm} solide dans un récipient isolé. On suppose que toute l'énergie électrique est reçue par le corps. La figure donne l'évolution de sa température.`;
      return [{fig,ctx,q:"Lis sur le graphe la durée du palier de fusion, en minutes.",type:"num",ans:dt,tolA:0.5,unit:"min",
          expl:`Le palier horizontal va de t = ${t1} min à t = ${t1+dt} min : ${U(dt,"min")}. Pendant la fusion, la température reste constante alors que le corps reçoit de l'énergie.`},
        {fig,ctx,q:"Déduis-en l'énergie massique de fusion L de ce corps, en kJ/kg.",type:"num",ans:Le,tolR:0.02,unit:"kJ/kg",
          expl:`Énergie reçue pendant le palier : ${F("Q = P·Δt")} = ${P} × ${dt*60} = ${nf(P*dt*60,0)} J. ${F(`L = ${FRAC("Q","m")}`)} = ${FRAC(nf(P*dt*60,0),nf(m,2))} = ${nf(Le*1000,0)} J/kg, soit ${U(Le,"kJ/kg")} (valeur de référence : ${V.Lr} kJ/kg).`}]; },
    /* bouilloire : énergie électrique et part utile */
    ()=>{ const V=rnd([1,1.2,1.5,1.7]), P=rnd([1800,2000,2200,2400]), Ti=rnd([12,15,18,20]), eta=etaIn([0.75,0.9]), Q=V*4180*(100-Ti), t=Math.round(Q/(eta*P)), E=P*t, r=Q/E;
      const ctx=`Une bouilloire de ${nf(P,0)} W porte ${nf(V,1)} L d'eau de ${Ti} °C à 100 °C en ${t} s (mesure). c = 4 180 J·kg⁻¹·K⁻¹ ; 1 L d'eau a une masse de 1 kg.`, fig=f2_th_bouilloire2({P,V,ti:Ti,t});
      return [{fig,ctx,q:"Quelle énergie électrique la bouilloire a-t-elle reçue pendant la chauffe, en kJ ?",type:"num",ans:E/1000,tolR:0.02,unit:"kJ",
          expl:`${F("E = P·Δt")} = ${nf(P,0)} × ${t} = ${nf(E,0)} J, soit ${U(E/1000,"kJ")}.`},
        {fig,ctx,q:"Quelle part de cette énergie a servi à chauffer l'eau, en % ?",type:"num",ans:r*100,tolA:0.6,unit:"%",
          expl:`${F("Q = m·c·ΔT")} = ${nf(V,1)} × 4 180 × ${100-Ti} = ${nf(Q,0)} J. Part utile : ${FRAC(nf(Q,0),nf(E,0))} = ${nf(r,4)}, soit ${U(r*100,"%")}. Le reste a chauffé la bouilloire et l'air ambiant.`}]; },
    /* ballon d'eau chaude : énergie de chauffe puis durée */
    ()=>{ const V=rnd([100,150,200,300]), Tf=rnd([10,12,15,18]), Th=rnd([55,60,65]), P=rnd([1.5,2,2.4,3]), Q=V*4180*(Th-Tf), Ek=Q/3.6e6, t=Q/(P*1000)/3600;
      const fig=fx_thermo_ballon({v:`V = ${V} L`,th:`θ = ${Th} °C`,p:`P = ${nf(P,1)} kW`,tf:`θf = ${Tf} °C`});
      const ctx=`Le ballon est rempli d'eau froide à ${Tf} °C, que la résistance porte à ${Th} °C. c = 4 180 J·kg⁻¹·K⁻¹ ; 1 L d'eau a une masse de 1 kg ; 1 kWh = 3,6·10⁶ J.`;
      return [{fig,ctx,q:"Quelle énergie faut-il transférer à l'eau, en kWh ?",type:"num",ans:Ek,tolR:0.02,unit:"kWh",
          expl:`${F("Q = m·c·ΔT")} = ${V} × 4 180 × ${Th-Tf} = ${nf(Q,0)} J, soit ${FRAC(nf(Q,0),"3,6·10⁶")} = ${U(Ek,"kWh")}.`},
        {fig,ctx,q:"Combien de temps dure la chauffe, en heures (pertes négligées) ?",type:"num",ans:t,tolR:0.02,unit:"h",
          expl:`${F(`Δt = ${FRAC("Q","P")}`)} = ${FRAC(`${nf(Ek,2)} kWh`,`${nf(P,1)} kW`)} = ${U(t,"h")}.`}]; },
    /* ballon d'eau chaude : pertes à travers l'enveloppe */
    ()=>{ const R=rnd([0.5,0.6,0.624,0.75,0.9]), Th=rnd([55,60,65]), Ta=rnd([15,18,20]), Phi=(Th-Ta)/R, E=Phi*24/1000;
      const fig=fx_thermo_ballon({v:"eau chaude",th:`θ = ${Th} °C`,ta:`air ambiant : ${Ta} °C`,pertes:1});
      const ctx=`L'eau du ballon est maintenue à ${Th} °C ; l'air de la pièce est à ${Ta} °C. Résistance thermique de l'enveloppe isolante : R_th = ${nf(R,3)} K/W.`;
      return [{fig,ctx,q:"Quel flux thermique l'eau perd-elle à travers l'enveloppe ?",type:"num",ans:Phi,tolR:0.02,unit:"W",
          expl:`${F(`Φ = ${FRAC("θ − θa","R_th")}`)} = ${FRAC(`${Th} − ${Ta}`,nf(R,3))} = ${U(Phi,"W")}, de l'eau vers l'air de la pièce.`},
        {fig,ctx,q:"Quelle énergie ces pertes représentent-elles en une journée, en kWh ?",type:"num",ans:E,tolR:0.02,unit:"kWh",
          expl:`${F("E = Φ·Δt")} = ${nf(Phi,1)} W × 24 h = ${nf(Phi*24,0)} Wh, soit ${U(E,"kWh")} : la résistance doit les compenser chaque jour.`}]; },
    /* mélange ou trempe : température finale */
    ()=>{ if(Math.random()<0.5){ const V1=rnd([30,40,50,60]), T1=rnd([55,60,65]), V2=rnd([40,50,60,80]), T2=rnd([12,15,18]), Tf=(V1*T1+V2*T2)/(V1+V2);
        return {fig:f2_th_melange({k:"bain",V1,T1,V2,T2}),ctx:`Pour un bain, on mélange ${V1} L d'eau chaude à ${T1} °C et ${V2} L d'eau froide à ${T2} °C. On néglige les échanges avec la baignoire et l'air.`,
          q:"Quelle est la température finale du bain ?",type:"num",ans:Tf,tolR:0.02,unit:"°C",
          expl:`Système isolé : l'énergie cédée par l'eau chaude est reçue par l'eau froide : ${F("m1·c·(θf − θ1) + m2·c·(θf − θ2) = 0")}. c se simplifie et les masses sont proportionnelles aux volumes : ${F(`θf = ${FRAC("V1·θ1 + V2·θ2","V1 + V2")}`)} = ${FRAC(`${V1} × ${T1} + ${V2} × ${T2}`,`${V1} + ${V2}`)} = ${U(Tf,"°C")}.`}; }
      const ma=rnd([0.5,0.8,1,1.5,2]), Ta=rnd([750,800,850,900]), me=rnd([10,15,20,25]), Te=rnd([15,18,20]), ca=460, ce=4180, Tf=(ma*ca*Ta+me*ce*Te)/(ma*ca+me*ce);
      return {fig:f2_th_melange({k:"trempe",ma,Ta,me,Te}),ctx:`Trempe : une pièce d'acier de ${nf(ma,1)} kg à ${Ta} °C (c = 460 J·kg⁻¹·K⁻¹) est plongée dans ${me} L d'eau à ${Te} °C (c = 4 180 J·kg⁻¹·K⁻¹ ; 1 L d'eau a une masse de 1 kg). On néglige les pertes et la vaporisation.`,
        q:"Quelle est la température finale commune de la pièce et de l'eau ?",type:"num",ans:Tf,tolR:0.02,unit:"°C",
        expl:`${F("ma·ca·(θf − θa) + me·ce·(θf − θe) = 0")}, d'où ${F(`θf = ${FRAC("ma·ca·θa + me·ce·θe","ma·ca + me·ce")}`)} = ${FRAC(`${nf(ma*ca*Ta,0)} + ${nf(me*ce*Te,0)}`,`${nf(ma*ca,0)} + ${nf(me*ce,0)}`)} = ${U(Tf,"°C")}.`}; },
    /* échauffement puis fusion d'un métal ou d'une cire */
    ()=>{ const V=rnd([{nm:"d'étain",c:228,Lf:59,Tf:232,m:[0.5,1,2]},{nm:"d'aluminium",c:900,Lf:397,Tf:660,m:[0.5,1,2,5]},{nm:"de paraffine",c:2100,Lf:210,Tf:54,m:[1,2,3,5]},{nm:"de plomb",c:130,Lf:23,Tf:327,m:[2,5,10]}]);
      const m=rnd(V.m), Ti=rnd([18,20,22]), Q1=m*V.c*(V.Tf-Ti)/1000, Q2=m*V.Lf, Qt=Q1+Q2;
      const ctx=`On veut faire fondre ${nf(m,1)} kg ${V.nm} solide, initialement à ${Ti} °C. Température de fusion : ${V.Tf} °C ; c (solide) = ${V.c} J·kg⁻¹·K⁻¹ ; énergie massique de fusion L = ${V.Lf} kJ·kg⁻¹.`;
      const fig=f2_th_fonte({nm:V.nm.replace(/^d'|^de /,""),m,ti:Ti,tf:V.Tf});
      return [{fig,ctx,q:"Quelle énergie faut-il pour amener le solide jusqu'à sa température de fusion, en kJ ?",type:"num",ans:Q1,tolR:0.02,unit:"kJ",
          expl:`${F("Q1 = m·c·(θfus − θi)")} = ${nf(m,1)} × ${V.c} × ${V.Tf-Ti} = ${nf(Q1*1000,0)} J, soit ${U(Q1,"kJ")}.`},
        {fig,ctx,q:"Quelle énergie totale faut-il pour le fondre entièrement, en kJ ?",type:"num",ans:Qt,tolR:0.02,unit:"kJ",
          expl:`Fusion à température constante : ${F("Q2 = m·L")} = ${nf(m,1)} × ${V.Lf} = ${nf(Q2,1)} kJ. Total : Q1 + Q2 = ${nf(Q1,1)} + ${nf(Q2,1)} = ${U(Qt,"kJ")}.`}]; },
    /* épaisseur d'isolant d'une chambre froide */
    ()=>{ const S=rnd([20,25,30,40,50]), Ti=rnd([-25,-20,-18]), Te=rnd([20,25,30]), Pm=rnd([150,200,250,300,400]), lam=rnd([0.022,0.025,0.03]), dT=Te-Ti, Rm=dT/Pm, e=Rm*lam*S;
      return {fig:f2_th_chambre({S,lam,ti:Ti,te:Te,pm:Pm}),ctx:`Chambre froide : ${S} m² de parois en mousse de polyuréthane (λ = ${nf(lam,3)} W·m⁻¹·K⁻¹). Intérieur à ${tC(Ti,0)} °C, extérieur à ${Te} °C. Le groupe frigorifique peut évacuer au plus ${Pm} W entrant par les parois (convection négligée).`,
        q:"Quelle épaisseur minimale d'isolant faut-il, en cm ?",type:"num",ans:e*100,tolR:0.02,unit:"cm",
        expl:`${F(`R_th ≥ ${FRAC("ΔT","Φmax")}`)} = ${FRAC(dT,Pm)} = ${nf(Rm,4)} K/W. ${F("e = R_th·λ·S")} = ${nf(Rm,4)} × ${nf(lam,3)} × ${S} = ${nf(e,4)} m, soit ${U(e*100,"cm")}.`}; },
    /* vitrage : convection et conduction en série */
    ()=>{ const S=rnd([1,1.5,2,2.5]), e=rnd([4,6,8,10])/1000, hi=rnd([7,8,10]), he=rnd([15,20,25]), Ti=rnd([19,20,21]), Te=rnd([-2,0,3,5]);
      const Rci=1/(hi*S), Rv=e/(1.0*S), Rce=1/(he*S), Rt=Rci+Rv+Rce, Phi=(Ti-Te)/Rt;
      const fig=fx_thermo_rth({n:[`θi = ${Ti} °C`,"θsi","θse",`θe = ${tC(Te,0)} °C`],r:[["Rci",""],["Rv",""],["Rce",""]],phi:"Φ",cap:"air intérieur → vitre → air extérieur"});
      const ctx=`Simple vitrage de ${nf(S,1)} m², épaisseur ${nf(e*1000,0)} mm, λ = 1,0 W·m⁻¹·K⁻¹. Coefficients de convection : hi = ${hi} W·m⁻²·K⁻¹ (intérieur), he = ${he} W·m⁻²·K⁻¹ (extérieur). Résistances thermiques : Rci = ${FRAC("1","hi·S")}, Rv = ${FRAC("e","λ·S")}, Rce = ${FRAC("1","he·S")}.`;
      return [{fig,ctx,q:"Calcule la résistance thermique totale entre l'air intérieur et l'air extérieur.",type:"num",ans:Rt,tolR:0.02,unit:"K/W",
          expl:`Rci = ${FRAC("1",`${hi} × ${nf(S,1)}`)} = ${nf(Rci,4)} K/W ; Rv = ${FRAC(nf(e,3),`1,0 × ${nf(S,1)}`)} = ${nf(Rv,4)} K/W ; Rce = ${FRAC("1",`${he} × ${nf(S,1)}`)} = ${nf(Rce,4)} K/W. En série : ${F("R = Rci + Rv + Rce")} = ${U(Rt,"K/W")}.`},
        {fig,ctx,q:"Quel flux thermique traverse le vitrage ?",type:"num",ans:Phi,tolR:0.02,unit:"W",
          expl:`${F(`Φ = ${FRAC("θi − θe","R")}`)} = ${FRAC(Ti-Te,nf(Rt,4))} = ${U(Phi,"W")}. La vitre elle-même ne compte que pour ${pc(Rv/Rt,0)} de la résistance : ce sont les couches d'air au contact qui isolent le plus.`}]; },
    /* chauffage de l'air d'une pièce */
    ()=>{ const Lr=rnd([3,4,5,6]), lr=rnd([3,4,5]), Ti=rnd([10,12,14]), Tf=rnd([19,20,21]), P=rnd([1000,1500,2000]), Vo=Lr*lr*2.5, m=1.2*Vo, Q=m*1000*(Tf-Ti), t=Q/P;
      const ctx=`Un radiateur soufflant de ${nf(P,0)} W chauffe l'air d'une pièce de ${Lr} m × ${lr} m × 2,5 m de ${Ti} °C à ${Tf} °C. Air : ρ = 1,2 kg·m⁻³, c = 1 000 J·kg⁻¹·K⁻¹. On néglige les pertes et l'échauffement des murs.`, fig=f2_th_piece({L:Lr,l:lr,P,ti:Ti,tf:Tf});
      return [{fig,ctx,q:"Quelle énergie faut-il transférer à l'air de la pièce, en kJ ?",type:"num",ans:Q/1000,tolR:0.02,unit:"kJ",
          expl:`V = ${Lr} × ${lr} × 2,5 = ${nf(Vo,1)} m³ ; m = ρ·V = ${nf(m,1)} kg. ${F("Q = m·c·ΔT")} = ${nf(m,1)} × 1 000 × ${Tf-Ti} = ${nf(Q,0)} J, soit ${U(Q/1000,"kJ")}.`},
        {fig,ctx,q:"Combien de temps faut-il, en minutes ?",type:"num",ans:t/60,tolR:0.02,unit:"min",
          expl:`${F(`Δt = ${FRAC("Q","P")}`)} = ${FRAC(nf(Q,0),nf(P,0))} = ${nf(t,0)} s, soit ${U(t/60,"min")}. En réalité les murs, bien plus lourds que l'air, absorbent l'essentiel de l'énergie : la montée en température est beaucoup plus lente.`}]; }
  ],
  3:[
    /* chauffe-eau : énergie de chauffe, pertes journalières, exigence de consommation */
    ()=>{ const o=draw(()=>{ const V=rnd([150,200,250,300]), Tf=rnd([12,15]), Th=rnd([55,60,65]), R=rnd([0.5,0.6,0.7,0.8]), Ta=rnd([15,18,20]), Em=rnd([8,10,12,14,16,18]);
          const Qc=V*4180*(Th-Tf), Phi=(Th-Ta)/R, Qp=Phi*86400; return {V,Tf,Th,R,Ta,Em,Qc,Phi,Qp,Et:(Qc+Qp)/3.6e6}; },o=>far(o.Et,o.Em,0.06));
      const ok=o.Et<=o.Em, fig=fx_thermo_ballon({v:`V = ${o.V} L`,th:`θ = ${o.Th} °C`,tf:`θf = ${o.Tf} °C`,ta:`air ambiant : ${o.Ta} °C`,pertes:1});
      const ctx=`Chaque jour, les ${o.V} L du ballon sont consommés puis remplacés par de l'eau froide à ${o.Tf} °C, réchauffée à ${o.Th} °C. L'eau est maintenue à ${o.Th} °C ; l'enveloppe a une résistance thermique de ${nf(o.R,2)} K/W. c = 4 180 J·kg⁻¹·K⁻¹ ; 1 L d'eau a une masse de 1 kg.`;
      return [{fig,ctx,q:"Quelle énergie faut-il chaque jour pour réchauffer l'eau froide, en MJ ?",type:"num",ans:o.Qc/1e6,tolR:0.02,unit:"MJ",
          expl:`${F("Q = m·c·ΔT")} = ${o.V} × 4 180 × ${o.Th-o.Tf} = ${nf(o.Qc,0)} J, soit ${U(o.Qc/1e6,"MJ")}.`},
        {fig,ctx,q:"Quelle énergie l'eau perd-elle en 24 h à travers l'enveloppe, en MJ ?",type:"num",ans:o.Qp/1e6,tolR:0.02,unit:"MJ",
          expl:`${F(`Φ = ${FRAC("θ − θa","R_th")}`)} = ${FRAC(`${o.Th} − ${o.Ta}`,nf(o.R,2))} = ${nf(o.Phi,1)} W. Sur 24 h = 86 400 s : ${F("Q = Φ·Δt")} = ${nf(o.Qp,0)} J, soit ${U(o.Qp/1e6,"MJ")}.`},
        {fig,ctx,q:`Exigence : consommation électrique journalière au plus ${o.Em} kWh. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`Premier principe sur une journée (l'eau retrouve le même état) : l'énergie électrique compense la chauffe et les pertes. W = ${nf(o.Qc/1e6,2)} + ${nf(o.Qp/1e6,2)} = ${nf((o.Qc+o.Qp)/1e6,2)} MJ, soit ${FRAC(`${nf((o.Qc+o.Qp)/1e6,2)}·10⁶`,"3,6·10⁶")} = ${nf(o.Et,2)} kWh ${ok?"≤":">"} ${o.Em} kWh : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
    /* choix d'un dissipateur dans un catalogue */
    ()=>{ const CAT=[["D1",4.5],["D2",3.2],["D3",2.4],["D4",1.6],["D5",1.1],["D6",0.7]];
      const o=draw(()=>{ const P=rnd([10,12,15,18,20,25,30,40]), Tjm=rnd([125,150,175]), Ta=rnd([35,40,45,50]), Rjb=rnd([0.5,0.8,1,1.5]), Rbd=rnd([0.3,0.4,0.5]), Rm=(Tjm-Ta)/P-Rjb-Rbd, i=CAT.findIndex(c=>c[1]<=Rm);
          return {P,Tjm,Ta,Rjb,Rbd,Rm,i}; },o=>o.i>=1&&far(CAT[o.i][1],o.Rm,0.06)&&far(CAT[o.i-1][1],o.Rm,0.06));
      const lo=Math.max(0,o.i-3), hi=Math.min(o.i-1,CAT.length-4), j0=lo+Math.floor(Math.random()*(hi-lo+1)), opts=CAT.slice(j0,j0+4);
      const data=table(["Dissipateur",...CAT.map(c=>c[0])],[["R (embase → air)",...CAT.map(c=>`${nf(c[1],1)} K/W`)]]);
      const ctx=`Un composant dissipe P = ${o.P} W. Sa jonction ne doit pas dépasser ${o.Tjm} °C quand l'air ambiant est à ${o.Ta} °C. Résistances thermiques : jonction → boîtier ${nf(o.Rjb,1)} K/W ; boîtier → dissipateur (pâte thermique) ${nf(o.Rbd,1)} K/W. Plus un dissipateur est grand, plus sa résistance thermique est petite.`;
      const fig=f2_th_compo({P:o.P,tjm:o.Tjm,ta:o.Ta,rjb:o.Rjb,rbd:o.Rbd});
      return [{fig,data,ctx,q:"Quelle résistance thermique maximale le dissipateur (de son embase à l'air) peut-il avoir ?",type:"num",ans:o.Rm,tolR:0.02,unit:"K/W",
          expl:`Résistance totale maximale : ${F(`R_tot = ${FRAC("θj,max − θa","P")}`)} = ${FRAC(`${o.Tjm} − ${o.Ta}`,o.P)} = ${nf((o.Tjm-o.Ta)/o.P,3)} K/W. On retire les résistances en série : ${F("Rd ≤ R_tot − Rjb − Rbd")} = ${U(o.Rm,"K/W")}.`},
        {fig,data,ctx,q:"Quel est le plus petit dissipateur du catalogue qui convient ?",type:"ch",ch:opts.map(c=>`${c[0]} (${nf(c[1],1)} K/W)`),ok:o.i-j0,
          expl:`Il faut Rd ≤ ${nf(o.Rm,2)} K/W. ${CAT[o.i-1][0]} (${nf(CAT[o.i-1][1],1)} K/W) ne convient pas : la jonction dépasserait ${o.Tjm} °C. ${F(CAT[o.i][0])} (${nf(CAT[o.i][1],1)} K/W) convient et c'est le plus petit ; les suivants conviennent aussi mais sont plus encombrants.`}]; },
    /* isolation d'un mur : exigence de résistance, puis énergie perdue sur une saison */
    ()=>{ const o=draw(()=>{ const S=rnd([10,12,15,20]), ei=rnd([0.06,0.08,0.1,0.12,0.14]), k=rnd(["laine","polys"]), eb=rnd([0.15,0.2]), kb=rnd(["beton","brique"]), Rsm=rnd([2,2.5,3,3.5,4]);
          const Rs=[0.013/(0.25*S),ei/(MAT[k][1]*S),eb/(MAT[kb][1]*S)], R=Rs[0]+Rs[1]+Rs[2], Rmin=Math.round(Rsm/S*1000)/1000; return {S,ei,k,eb,kb,Rs,R,Rmin}; },o=>far(o.R,o.Rmin,0.06));
      const ok=o.R>=o.Rmin, dT=rnd([10,12,14]), days=rnd([150,180,210]), E=dT/o.R*days*24/1000, lay=[["platre",0.013],[o.k,o.ei],[o.kb,o.eb]];
      const fig=fx_thermo_paroi({e:lay.map(x=>x[1]),m:lay.map(x=>MAT[x[0]][2]),num:1,dir:1});
      const data=table(["Couche","Matériau","e","λ (W·m⁻¹·K⁻¹)"],lay.map((x,i)=>[String(i+1),MAT[x[0]][0],x[1]<0.05?`${nf(x[1]*1000,0)} mm`:`${nf(x[1]*100,0)} cm`,nf(MAT[x[0]][1],3)]));
      const ctx=`Mur extérieur de ${o.S} m² (conduction seule). Exigence de la réglementation pour ce mur : R_th ≥ ${nf(o.Rmin,3)} K/W.`;
      return [{fig,data,ctx,q:"Calcule la résistance thermique de ce mur isolé.",type:"num",ans:o.R,tolR:0.02,unit:"K/W",
          expl:`${F(`R = ${FRAC("e","λ·S")}`)} pour chaque couche : ${o.Rs.map(r=>nf(r,4)).join(" ; ")} K/W. En série : ${U(o.R,"K/W")}.`},
        {fig,data,ctx,q:"Le mur respecte-t-il l'exigence ?",type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.R,3)} K/W ${ok?"≥":"<"} ${nf(o.Rmin,3)} K/W : ${ok?"l'exigence est respectée.":"l'exigence n'est pas respectée, il faut épaissir l'isolant."}`},
        {fig,data,ctx,q:`Sur une saison de chauffe de ${days} jours, l'écart moyen entre l'intérieur et l'extérieur est de ${dT} K. Quelle énergie traverse le mur, en kWh ?`,type:"num",ans:E,tolR:0.02,unit:"kWh",
          expl:`${F(`Φ = ${FRAC("ΔT","R_th")}`)} = ${FRAC(dT,nf(o.R,4))} = ${nf(dT/o.R,1)} W. ${F("E = Φ·Δt")} = ${nf(dT/o.R,1)} W × ${nf(days*24,0)} h, soit ${U(E,"kWh")}.`}]; },
    /* chauffage d'une pièce : parois en parallèle, régime permanent */
    ()=>{ const o=draw(()=>{ const Rw=rnd([0.015,0.02,0.025,0.03,0.04]), Rf=rnd([0.06,0.08,0.1,0.12]), Ti=rnd([19,20]), Te=rnd([-5,-2,0,2,5]), Pr=rnd([500,750,1000,1500,2000]); const Phi=(Ti-Te)*(1/Rw+1/Rf); return {Rw,Rf,Ti,Te,Pr,Phi}; },o=>far(o.Phi,o.Pr,0.06));
      const ok=o.Pr>=o.Phi, dT=o.Ti-o.Te, ctx=`Une pièce perd de la chaleur par ses murs et son plafond (résistance thermique globale ${nf(o.Rw,3)} K/W) et par ses fenêtres (${nf(o.Rf,2)} K/W). Température intérieure visée : ${o.Ti} °C ; extérieure : ${tC(o.Te,0)} °C.`;
      const fig=f2_th_maison({Rw:o.Rw,Rf:o.Rf,ti:o.Ti,te:o.Te,pr:o.Pr});
      return [{fig,ctx,q:"Quel flux thermique total la pièce perd-elle ?",type:"num",ans:o.Phi,tolR:0.02,unit:"W",
          expl:`Murs et fenêtres sont deux chemins en parallèle soumis au même écart ΔT = ${dT} K : les flux s'additionnent. Murs : ${FRAC(dT,nf(o.Rw,3))} = ${nf(dT/o.Rw,0)} W ; fenêtres : ${FRAC(dT,nf(o.Rf,2))} = ${nf(dT/o.Rf,0)} W. ${F(`Φ = ${FRAC("ΔT","R1")} + ${FRAC("ΔT","R2")}`)} = ${U(o.Phi,"W")}.`},
        {fig,ctx,q:`Le radiateur fournit au plus ${nf(o.Pr,0)} W. Peut-il maintenir la pièce à ${o.Ti} °C ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`En régime permanent, l'énergie interne de l'air ne varie pas : ${F("ΔU = 0")}, donc la puissance du radiateur doit compenser les pertes. ${nf(o.Pr,0)} W ${ok?"≥":"<"} ${nf(o.Phi,0)} W : ${ok?"le radiateur suffit.":"le radiateur ne suffit pas, la température baissera jusqu'à un nouvel équilibre."}`}]; },
    /* fonderie : énergie du cycle, durée, exigence */
    ()=>{ const MT=[{nm:"d'aluminium",c:900,L:397,Tf:660,Tc:720},{nm:"de zinc",c:390,L:112,Tf:420,Tc:460},{nm:"d'étain",c:228,L:59,Tf:232,Tc:280}];
      const o=draw(()=>{ const M=rnd(MT), m=rnd([2,5,10,20]), P=rnd([2,3,5,8,10]), eta=etaIn([0.5,0.8]), tm=rnd([10,15,20,30,45,60,90]); const Q=m*M.c*(M.Tc-20)+m*M.L*1000, t=Q/(eta*P*1000)/60; return {M,m,P,eta,tm,Q,t}; },o=>far(o.t,o.tm,0.06)&&o.t>3&&o.t<150);
      const ok=o.t<=o.tm, M=o.M, ctx=`Un four électrique de ${o.P} kW fond ${o.m} kg ${M.nm} initialement à 20 °C, puis porte le métal liquide à ${M.Tc} °C pour la coulée. Température de fusion ${M.Tf} °C, c = ${M.c} J·kg⁻¹·K⁻¹ (solide et liquide), L = ${M.L} kJ·kg⁻¹. Seule une part η = ${e2(o.eta)} de la puissance du four est reçue par le métal.`;
      const fig=f2_th_fonderie({P:o.P,eta:o.eta,m:o.m,nm:M.nm,tc:M.Tc});
      return [{fig,ctx,q:"Quelle énergie le métal doit-il recevoir, en MJ ?",type:"num",ans:o.Q/1e6,tolR:0.02,unit:"MJ",
          expl:`Échauffement du solide puis du liquide (même c) : m·c·(${M.Tc} − 20) = ${nf(o.m*M.c*(M.Tc-20),0)} J ; fusion : ${F("m·L")} = ${nf(o.m*M.L*1000,0)} J. ${F("Q = m·c·ΔT + m·L")} = ${nf(o.Q,0)} J, soit ${U(o.Q/1e6,"MJ")}.`},
        {fig,ctx,q:"Combien de temps dure ce cycle de chauffe, en minutes ?",type:"num",ans:o.t,tolR:0.02,unit:"min",
          expl:`Puissance reçue par le métal : ${e2(o.eta)} × ${o.P} = ${nf(o.eta*o.P,2)} kW. ${F(`Δt = ${FRAC("Q","η·P")}`)} = ${FRAC(nf(o.Q,0),nf(o.eta*o.P*1000,0))} = ${nf(o.t*60,0)} s, soit ${U(o.t,"min")}.`},
        {fig,ctx,q:`Exigence : une coulée toutes les ${o.tm} minutes au plus. Le four permet-il de la respecter ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.t,1)} min ${ok?"≤":">"} ${o.tm} min : ${ok?"l'exigence est respectée.":"l'exigence n'est pas respectée : il faut un four plus puissant ou mieux isolé (η plus grand)."}`}]; },
    /* repérer l'erreur dans une résolution */
    ()=>{ const v=rnd([0,1,2,3,4,5]); let ctx, st, bad, why, fo;
      if(v===0){ const e=rnd([10,13,18]), S=rnd([8,10,12]);
        ctx=`Résistance thermique d'une plaque de plâtre de ${e} mm (λ = 0,25 W·m⁻¹·K⁻¹) et de ${S} m².`;
        st=[`R_th = ${FRAC("e","λ·S")}`,`R_th = ${FRAC(e,`0,25 × ${S}`)}`,`R_th = ${nf(e/(0.25*S),2)} K/W`]; bad=1;
        why=`L'épaisseur doit être en mètres : e = ${nf(e/1000,3)} m, d'où R_th = ${nf(e/1000/(0.25*S),4)} K/W, mille fois moins.`; fo={e,S}; }
      else if(v===1){ const V=rnd([100,150,200]), Ti=rnd([15,18]), Tf=rnd([55,60]);
        ctx=`Énergie pour chauffer ${V} L d'eau de ${Ti} °C à ${Tf} °C (c = 4 180 J·kg⁻¹·K⁻¹).`;
        st=[`m = ${V} kg`,`ΔT = (${Tf} + 273) − ${Ti} = ${Tf+273-Ti} K`,`Q = m·c·ΔT = ${nf(V*4180*(Tf+273-Ti)/1e6,1)} MJ`]; bad=1;
        why=`Les deux températures doivent être dans la même unité : ΔT = ${Tf} − ${Ti} = ${Tf-Ti} K, d'où Q = ${nf(V*4180*(Tf-Ti)/1e6,1)} MJ.`; fo={V,Ti,Tf}; }
      else if(v===2){ const R=[rnd([0.005,0.006]),rnd([0.3,0.35,0.4]),rnd([0.01,0.012])];
        ctx=`Résistance d'un mur à trois couches accolées : ${R.map(r=>nf(r,3)).join(" K/W ; ")} K/W.`;
        st=["Les trois couches sont traversées par le même flux.",`${FRAC("1","R")} = ${FRAC("1",nf(R[0],3))} + ${FRAC("1",nf(R[1],3))} + ${FRAC("1",nf(R[2],3))}`,`R = ${nf(1/(1/R[0]+1/R[1]+1/R[2]),4)} K/W`]; bad=1;
        why=`Des couches traversées par le même flux sont en série : les résistances s'ajoutent, R = ${nf(R[0]+R[1]+R[2],3)} K/W. La formule en ${FRAC("1","R")} vaut pour des parois en parallèle.`; fo={R}; }
      else if(v===3){ const V=rnd([0.15,0.2,0.3]), Ti=rnd([15,20]), Tf=rnd([50,60]);
        ctx=`Énergie pour chauffer ${nf(V,2)} m³ d'eau de ${Ti} °C à ${Tf} °C (ρ = 1 000 kg·m⁻³, c = 4 180 J·kg⁻¹·K⁻¹).`;
        st=[`m = ${nf(V,2)} kg`,`ΔT = ${Tf-Ti} K`,`Q = m·c·ΔT = ${nf(V*4180*(Tf-Ti),0)} J`]; bad=0;
        why=`m = ρ·V = 1 000 × ${nf(V,2)} = ${nf(V*1000,0)} kg, d'où Q = ${nf(V*1000*4180*(Tf-Ti)/1e6,1)} MJ.`; fo={V,Ti,Tf}; }
      else if(v===4){ const Phi=rnd([120,150,200]);
        ctx=`Énergie perdue en une journée par un ballon dont les pertes valent Φ = ${Phi} W.`;
        st=["Φ est une puissance : E = Φ·Δt",`E = ${Phi} × 24 = ${nf(Phi*24,0)} J`,`Les pertes valent donc ${nf(Phi*24/1000,1)} kJ par jour.`]; bad=1;
        why=`Avec Δt en heures, on obtient des wattheures : ${nf(Phi*24,0)} Wh ; en joules, Δt = 86 400 s et E = ${nf(Phi*86400/1e6,2)} MJ.`; fo={Phi}; }
      else { const Ti=rnd([19,20]), Te=rnd([-5,-2]);
        ctx=`Sens et valeur du flux à travers un mur (R = 0,05 K/W), intérieur ${Ti} °C, extérieur ${tC(Te,0)} °C.`;
        st=[`ΔT = ${Ti} − (${tC(Te,0)}) = ${Ti-Te} K`,`Φ = ${FRAC("ΔT","R")} = ${FRAC(Ti-Te,"0,05")} = ${nf((Ti-Te)/0.05,0)} W`,"Le froid extérieur entre dans la maison : le transfert va de l'extérieur vers l'intérieur."]; bad=2;
        why="Le transfert thermique spontané va du chaud vers le froid : ici de l'intérieur vers l'extérieur. Le froid n'est pas une énergie qui se déplace."; fo={Ti,Te}; }
      return {fig:f2_th_erreur(v,fo),ctx,data:OL(st),q:"Un élève a rédigé ce calcul. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
    /* douches : mélange d'eau chaude et d'eau froide */
    ()=>{ const o=draw(()=>{ const Th=rnd([55,60,65]), Tc=rnd([12,15,18]), Td=rnd([37,38,40]), D=rnd([6,8,10,12]), tm=rnd([5,6,8,10]), V=rnd([100,150,200,300]); const x=(Td-Tc)/(Th-Tc), Vh=x*D*tm, n=V/Vh; return {Th,Tc,Td,D,tm,V,x,Vh,n}; },
        o=>{ const fr=o.n-Math.floor(o.n); return fr>0.1&&fr<0.9&&o.n>=1.2; });
      const N=Math.floor(o.n), ctx=`Une douche à ${o.Td} °C dure ${o.tm} min avec un débit de ${o.D} L/min. Le mitigeur mélange l'eau chaude du ballon (${o.Th} °C) et l'eau froide du réseau (${o.Tc} °C). Mélange sans pertes ; on suppose que l'eau froide qui entre dans le ballon ne se mélange pas à l'eau chaude.`;
      const fig=f2_th_douche({Th:o.Th,Tc:o.Tc,Td:o.Td,D:o.D,tm:o.tm,V:o.V});
      return [{fig,ctx,q:"Quel volume d'eau chaude du ballon une douche consomme-t-elle, en L ?",type:"num",ans:o.Vh,tolR:0.02,unit:"L",
          expl:`Bilan du mélange (énergie cédée par l'eau chaude = énergie reçue par l'eau froide) : ${F("Vc·(θc − θd) = Vf·(θd − θf)")}, donc la part d'eau chaude est ${F(`x = ${FRAC("θd − θf","θc − θf")}`)} = ${FRAC(`${o.Td} − ${o.Tc}`,`${o.Th} − ${o.Tc}`)} = ${nf(o.x,3)}. Volume de la douche : ${o.D} × ${o.tm} = ${o.D*o.tm} L ; eau chaude : ${nf(o.x,3)} × ${o.D*o.tm} = ${U(o.Vh,"L")}.`},
        {fig,ctx,q:`Combien de douches complètes un ballon de ${o.V} L permet-il ?`,type:"num",ans:N,tolA:0,unit:"douches",
          expl:`${FRAC(o.V,nf(o.Vh,1))} = ${nf(o.n,2)} : on arrondit à l'entier inférieur, soit ${U(N,N>1?"douches":"douche")} complète${N>1?"s":""}.`}]; },
    /* refroidissement par circulation d'eau */
    ()=>{ const s=rnd([["une baie de serveurs",[5,8,12,20],"rack"],["un onduleur de forte puissance",[2,3,5,8],"onduleur"],["un moteur électrique refroidi par eau",[3,5,8,12],"moteur"]]);
      const o=draw(()=>{ const P=rnd(s[1]), Dv=rnd([0.05,0.08,0.1,0.15,0.2,0.3]), Te=rnd([15,18,20,25]), Tm=rnd([30,35,40,45]); const Ts=Te+P*1000/(Dv*4180); return {P,Dv,Te,Tm,Ts}; },o=>far(o.Ts-o.Te,o.Tm-o.Te,0.06)&&Math.abs(o.Ts-o.Tm)>=0.05*o.Tm&&o.Ts<90);
      const ok=o.Ts<=o.Tm, Dmin=o.P*1000/(4180*(o.Tm-o.Te)), ctx=`Toute la puissance dissipée par ${s[0]}, P = ${o.P} kW, est emportée par de l'eau qui entre à ${o.Te} °C avec un débit de ${nf(o.Dv,2)} L/s (1 L d'eau : 1 kg ; c = 4 180 J·kg⁻¹·K⁻¹). Régime permanent.`, fig=f2_th_refroid({k:s[2],P:o.P,Dv:o.Dv,te:o.Te});
      return [{fig,ctx,q:"À quelle température l'eau ressort-elle ?",type:"num",ans:o.Ts,tolR:0.02,unit:"°C",
          expl:`Chaque seconde, ${nf(o.Dv,2)} kg d'eau reçoivent ${nf(o.P*1000,0)} J : ${F("P = Dm·c·(θs − θe)")}, donc ${F(`θs = θe + ${FRAC("P","Dm·c")}`)} = ${o.Te} + ${FRAC(nf(o.P*1000,0),`${nf(o.Dv,2)} × 4 180`)} = ${U(o.Ts,"°C")}.`},
        {fig,ctx,q:`Pour protéger l'installation, l'eau ne doit pas ressortir à plus de ${o.Tm} °C. Cette exigence est-elle respectée ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.Ts,1)} °C ${ok?"≤":">"} ${o.Tm} °C : ${ok?"l'exigence est respectée.":"l'exigence n'est pas respectée."} Débit minimal pour la respecter : ${F(`Dm = ${FRAC("P","c·(θmax − θe)")}`)} = ${FRAC(nf(o.P*1000,0),`4 180 × ${o.Tm-o.Te}`)} = ${nf(Dmin,3)} L/s.`}]; },
    /* simple ou double vitrage */
    ()=>{ const S=rnd([1,1.5,2]), ea=rnd([12,16,20]), Ti=rnd([19,20]), Te=rnd([-2,0,3,5]), hi=8, he=20, lv=1.0, la=0.025, ev=0.004;
      const Rc=1/(hi*S)+1/(he*S), R1=Rc+ev/(lv*S), Ra=ea/1000/(la*S), R2=Rc+2*ev/(lv*S)+Ra, dT=Ti-Te, P1=dT/R1, P2=dT/R2;
      const fig=fx_thermo_paroi({e:[0.004,ea/1000,0.004],m:["verre","air","verre"],ti:`θi = ${Ti} °C`,te:`θe = ${tC(Te,0)} °C`,num:1,dir:1});
      const ctx=`Fenêtre de ${nf(S,1)} m². Simple vitrage : une vitre de 4 mm. Double vitrage (figure) : deux vitres de 4 mm séparées par ${ea} mm d'air immobile. λ verre = 1,0 et λ air = 0,025 W·m⁻¹·K⁻¹ ; convection : hi = 8 et he = 20 W·m⁻²·K⁻¹ (R = ${FRAC("1","h·S")}).`;
      return [{fig,ctx,q:"Quel flux thermique traverse le simple vitrage ?",type:"num",ans:P1,tolR:0.02,unit:"W",
          expl:`R = ${FRAC("1","hi·S")} + ${FRAC("e","λ·S")} + ${FRAC("1","he·S")} = ${nf(1/(hi*S),4)} + ${nf(ev/(lv*S),4)} + ${nf(1/(he*S),4)} = ${nf(R1,4)} K/W. ${F(`Φ = ${FRAC("ΔT","R")}`)} = ${FRAC(dT,nf(R1,4))} = ${U(P1,"W")}.`},
        {fig,ctx,q:"Quel flux thermique traverse le double vitrage ?",type:"num",ans:P2,tolR:0.02,unit:"W",
          expl:`Lame d'air : ${FRAC(nf(ea/1000,3),`0,025 × ${nf(S,1)}`)} = ${nf(Ra,4)} K/W. R = ${nf(Rc,4)} + 2 × ${nf(ev/(lv*S),4)} + ${nf(Ra,4)} = ${nf(R2,4)} K/W ; Φ = ${FRAC(dT,nf(R2,4))} = ${U(P2,"W")}, soit ${nf(P1/P2,1)} fois moins.`},
        {fig,ctx,q:"Quelle couche apporte l'essentiel de la résistance thermique du double vitrage ?",type:"ch",...mc("La lame d'air immobile entre les vitres",["Les deux vitres en verre","La couche d'air au contact de la face extérieure","Le cadre de la fenêtre"]),
          expl:`La lame d'air représente ${pc(Ra/R2,0)} de la résistance totale : l'air immobile conduit très mal la chaleur (λ = 0,025), alors que le verre (λ = 1,0) isole peu.`}]; },
    /* stockage par matériau à changement de phase */
    ()=>{ const T1=rnd([15,18,20]), T2=rnd([30,32,35]), Tf=rnd([24,25,26,27]), L=rnd([180,200,220]), m=rnd([10,20,50,100]), cs=2000, cl=2200;
      const E=m*(cs*(Tf-T1)+L*1000+cl*(T2-Tf)), mw=E/(4180*(T2-T1));
      const ctx=`Stockage thermique d'un bâtiment entre ${T1} °C et ${T2} °C. On compare ${m} kg d'une paraffine qui fond à ${Tf} °C (c solide = 2 000, c liquide = 2 200 J·kg⁻¹·K⁻¹, L = ${L} kJ·kg⁻¹) et de l'eau (c = 4 180 J·kg⁻¹·K⁻¹, sans changement d'état).`, fig=f2_th_stock({m,Tf,T1,T2});
      return [{fig,ctx,q:`Quelle énergie la paraffine stocke-t-elle en passant de ${T1} °C à ${T2} °C, en kJ ?`,type:"num",ans:E/1000,tolR:0.02,unit:"kJ",
          expl:`Trois étapes : m·cs·(${Tf} − ${T1}) = ${nf(m*cs*(Tf-T1),0)} J ; fusion ${F("m·L")} = ${nf(m*L*1000,0)} J ; m·cl·(${T2} − ${Tf}) = ${nf(m*cl*(T2-Tf),0)} J. Total : ${nf(E,0)} J, soit ${U(E/1000,"kJ")}.`},
        {fig,ctx,q:"Quelle masse d'eau stockerait la même énergie entre les mêmes températures ?",type:"num",ans:mw,tolR:0.02,unit:"kg",
          expl:`${F(`m_eau = ${FRAC("E","c·ΔT")}`)} = ${FRAC(nf(E,0),`4 180 × ${T2-T1}`)} = ${U(mw,"kg")}, soit ${nf(mw/m,1)} fois la masse de paraffine : le changement d'état stocke beaucoup d'énergie sur un faible écart de température.`}]; },
    /* armoire électrique : température intérieure en régime permanent */
    ()=>{ const o=draw(()=>{ const S=rnd([1.5,2,2.5,3,4]), h=rnd([4.5,5,5.5,6]), P=rnd([80,100,150,200,250,300]), Te=rnd([25,30,35]), Tm=rnd([40,45,50]); const Ti=Te+P/(h*S); return {S,h,P,Te,Tm,Ti}; },o=>far(o.Ti-o.Te,o.Tm-o.Te,0.08)&&Math.abs(o.Ti-o.Tm)>=0.03*o.Tm);
      const ok=o.Ti<=o.Tm, Pmax=o.h*o.S*(o.Tm-o.Te), ctx=`Armoire électrique fermée : les appareils dissipent ${o.P} W. L'armoire échange avec l'air ambiant (${o.Te} °C) par ses parois de surface ${nf(o.S,1)} m², avec un coefficient global h = ${nf(o.h,1)} W·m⁻²·K⁻¹ (R_th = ${FRAC("1","h·S")}).`, fig=f2_th_armoire({P:o.P,S:o.S,h:o.h,Te:o.Te});
      return [{fig,ctx,q:"Quelle température l'air intérieur atteint-il en régime permanent ?",type:"num",ans:o.Ti,tolR:0.02,unit:"°C",
          expl:`Régime permanent : ${F("ΔU = 0")}, la puissance dissipée est entièrement évacuée : ${F(`P = ${FRAC("θi − θa","R_th")} = h·S·(θi − θa)`)}, donc ${F(`θi = θa + ${FRAC("P","h·S")}`)} = ${o.Te} + ${FRAC(o.P,`${nf(o.h,1)} × ${nf(o.S,1)}`)} = ${U(o.Ti,"°C")}.`},
        {fig,ctx,q:`Les appareils supportent au plus ${o.Tm} °C. L'armoire peut-elle fonctionner sans ventilation ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.Ti,1)} °C ${ok?"≤":">"} ${o.Tm} °C : ${ok?"oui, sans ventilation.":"non, il faut une ventilation ou une armoire plus grande."} Puissance maximale évacuable sans ventilation : h·S·(θmax − θa) = ${nf(Pmax,0)} W.`}]; },
    /* congélation de l'eau : trois étapes, puis durée */
    ()=>{ const m=rnd([0.5,1,2,3,5]), Ti=rnd([15,20,25]), Tf=rnd([-18,-20,-24]), Pf=rnd([30,50,80,100,150]);
      const Q1=m*4180*Ti, Q2=m*334000, Q3=m*2100*(0-Tf), Q=Q1+Q2+Q3, t=Q/Pf/3600;
      const ctx=`On place ${nf(m,1)} kg d'eau à ${Ti} °C dans un congélateur qui en extrait ${Pf} W, jusqu'à obtenir de la glace à ${tC(Tf,0)} °C. c eau = 4 180, c glace = 2 100 J·kg⁻¹·K⁻¹ ; énergie massique de fusion de la glace : 334 kJ·kg⁻¹.`, fig=f2_th_congel({m,Ti,Tf,Pf});
      return [{fig,ctx,q:"Quelle énergie faut-il extraire de l'eau, en kJ ?",type:"num",ans:Q/1000,tolR:0.02,unit:"kJ",
          expl:`Refroidir l'eau jusqu'à 0 °C : ${F("Q1 = m·c_eau·(θi − 0)")} = ${nf(m,1)} × 4 180 × ${Ti} = ${nf(Q1,0)} J ; solidifier : ${F("Q2 = m·L")} = ${nf(m,1)} × 334 000 = ${nf(Q2,0)} J ; refroidir la glace jusqu'à ${tC(Tf,0)} °C : ${F("Q3 = m·c_glace·(0 − θf)")} = ${nf(m,1)} × 2 100 × ${-Tf} = ${nf(Q3,0)} J. Total : ${nf(Q,0)} J, soit ${U(Q/1000,"kJ")}. La solidification représente ${pc(Q2/Q,0)} du total.`},
        {fig,ctx,q:"Combien de temps faut-il, en heures ?",type:"num",ans:t,tolR:0.02,unit:"h",
          expl:`${F(`Δt = ${FRAC("Q","P")}`)} = ${FRAC(nf(Q,0),Pf)} = ${nf(Q/Pf,0)} s, soit ${U(t,"h")}.`}]; }
  ]
};
})();
