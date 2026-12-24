/* SI Papara — réservoir de questions « meca-actions », « meca-cinematique » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* Réservoirs : actions mécaniques (meca-actions) et cinématique (meca-cinematique).
   Tout est encapsulé : seules les entrées de POOLS sont ajoutées. */
(function(){
"use strict";

/* ===== outils locaux ===== */
/* affichage à 3 chiffres significatifs, identique au contrôle de la page */
const S3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:6}); };
const U=(x,u)=>F(`${S3(x)}${u?" "+u:""}`);
/* tirage avec condition (évite les conclusions à la limite) */
const draw=(gen,ok)=>{ for(let i=0;i<1000;i++){ const v=gen(); if(ok(v)) return v; } throw new Error("tirage impossible"); };
const far=(x,ref,r)=>Math.abs(x-ref)/Math.abs(ref)>=(r||0.05);
/* moments : le sens trigonométrique est positif, le signe se lit sur la figure */
const SENS=(pos)=>pos?"dans le sens trigonométrique autour de O : le moment est positif":"dans le sens horaire autour de O : le moment est négatif";
const CONV="Le sens trigonométrique est positif.";
const P2=p=>`${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const pol=(c,r,a)=>[c[0]+r*Math.cos(rad(a)),c[1]-r*Math.sin(rad(a))];            /* a en degrés, sens trigo, y écran vers le bas */
const add=(p,d,k)=>[p[0]+k*d[0],p[1]+k*d[1]];
const arcP=(c,r,a0,a1,cls,m)=>{ const p0=pol(c,r,a0), p1=pol(c,r,a1); return `<path d="M${P2(p0)} A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?0:1} ${P2(p1)}" class="${cls||"v-cote"}"${m?` marker-end="url(#m-${m})"`:""}/>`; };
const vec=(p,q,c,m)=>L(p[0],p[1],q[0],q[1],c||"v-t",m||"c");
const vcote=(x,y1,y2,t,a)=>`<line x1="${x}" y1="${y1.toFixed(1)}" x2="${x}" y2="${y2.toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(x+(a==="end"?-6:6),(y1+y2)/2+4,t,"v-cap",a||"start");
function spring(x,y0,y1,n,w){ n=n||6; w=w||12; const lead=8, st=(y0-y1-2*lead)/(2*n); const p=[[x,y0],[x,y0-lead]];
  for(let i=0;i<2*n;i++) p.push([x+(i%2?-w:w),y0-lead-st*(i+0.5)]);
  p.push([x,y1+lead],[x,y1]); return `<polyline points="${p.map(P2).join(" ")}" class="v-ink"/>`; }
function hatchBox(x,y,w,h){ let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="v-box"/>`; for(let k=6;k<w+h;k+=7){ const x1=x+Math.min(k,w), y1=y+Math.max(0,k-w), x2=x+Math.max(0,k-h), y2=y+Math.min(k,h); s+=L(x1,y1,x2,y2,"v-hatch"); } return s; }
const YN=["Oui","Non"];
const CTXM="Choisis la réponse la plus précise. Les pièces sont numérotées ; 0 est le bâti.";
/* paire « mouvement + trajectoire » sur une même figure */
const duo=(fig,ctx,A,B)=>[rnd(A),rnd(B)].map(x=>({fig,ctx,type:"ch",grid:true,q:x.q,ch:x.t?TRAJ:MOUV,ok:x.ok,expl:x.e}));

/* ===== figures : actions mécaniques ===== */
/* galet sur plan incliné, 4 flèches numérotées au contact */
function fx_act_galet(o){
  const a=o.a, x0=34, y0=226, t=[Math.cos(rad(a)),-Math.sin(rad(a))], n=[-Math.sin(rad(a)),-Math.cos(rad(a))];
  const I=add([x0,y0],t,86/Math.sin(rad(a))), C=add(I,n,32), E=add([x0,y0],t,370);
  let s=`<path d="M${x0} ${y0} L${P2(E)} L${E[0].toFixed(1)} ${y0} Z" class="v-body"/>`+ground(20,E[0]+14,y0);
  s+=`<circle cx="${C[0].toFixed(1)}" cy="${C[1].toFixed(1)}" r="32" class="v-wheel"/>`+piv(C[0],C[1]);
  const dirs=[n,[0,-1],t,[-n[0],-n[1]]];
  dirs.forEach((d,k)=>{ s+=vec(I,add(I,d,70)); const lp=k===3?add(add(I,d,66),t,22):add(I,d,90); s+=numLab(lp[0],lp[1],String(o.nums[k])); });
  s+=pt(I[0],I[1],"I",-18,18)+T(x0+4,y0+28,"plan incliné : bâti","v-cap")+T(C[0]-40,C[1]+20,"galet","v-cap","end");
  return svg(258,s,"Galet en appui sur un plan incliné, quatre flèches candidates au point de contact I");
}
/* biellette AB entre deux pivots, 4 flèches en A */
function fx_act_biellette(o){
  const b=o.b, A=[110,196], u=[Math.cos(rad(b)),-Math.sin(rad(b))], B=add(A,u,210), Cq=[B[0]+76,B[1]+64];
  let s=fixe(A[0],A[1]+7)+fixe(Cq[0],Cq[1]+7)+bar(B[0],B[1],Cq[0],Cq[1])+bar(A[0],A[1],B[0],B[1]);
  s+=piv(A[0],A[1])+piv(B[0],B[1])+piv(Cq[0],Cq[1]);
  const dirs=[u,[0,-1],[-Math.sin(rad(b)),-Math.cos(rad(b))],[1,0]];
  dirs.forEach((d,k)=>{ s+=vec(A,add(A,d,72)); const lp=add(A,d,90); s+=numLab(lp[0],lp[1],String(o.nums[k])); });
  s+=T(A[0]-12,A[1]+4,"A","v-lab","end")+T(B[0]-4,B[1]-14,"B","v-lab","end");
  const M=add(A,u,150); s+=T(M[0]+10,M[1]+22,"biellette","v-cap")+T(Cq[0]-16,Cq[1]+6,"levier","v-cap","end");
  return svg(240,s,"Biellette AB articulée par deux pivots, quatre flèches candidates en A");
}
/* barre à pivot central, deux forces verticales */
function fx_act_deux(o){
  const O=[200,118], sc=300, x1=O[0]-o.d1*sc, x2=O[0]+o.d2*sc;
  let s=`<rect x="${(x1-16).toFixed(1)}" y="${O[1]-7}" width="${(x2-x1+32).toFixed(1)}" height="14" rx="5" class="v-body"/>`+piv(O[0],O[1])+fixe(O[0],O[1]+8)+T(O[0]+14,O[1]-12,"O","v-lab");
  const fv=(x,up,lab,a)=>up? vec([x,196],[x,127])+T(x+(a==="end"?-8:8),190,lab,"v-lab c",a) : vec([x,40],[x,109])+T(x+(a==="end"?-8:8),52,lab,"v-lab c",a);
  s+=fv(x1,o.up1,"F1","end")+fv(x2,o.up2,"F2","start");
  s+=cote(x1,O[0],216,`d1 = ${nf(o.d1*1000,0)} mm`)+cote(O[0],x2,216,`d2 = ${nf(o.d2*1000,0)} mm`);
  s+=`<path d="M218 30 A18 18 0 1 0 200 48" class="v-n" marker-end="url(#m-a)"/>`+T(224,56,"sens +","v-cap");
  return svg(232,s,"Barre articulée en O soumise à deux forces verticales");
}
/* force oblique : bras de levier b = OH */
function fx_act_bras(o){
  const O=[46,196], ap=o.a*0.75, A=[O[0]+ap,O[1]], th=o.th, u=[-Math.cos(rad(th)),-Math.sin(rad(th))];
  const H=add(A,u,ap*Math.cos(rad(th))), tip=add(A,u,Math.min(62,ap*Math.cos(rad(th))-26));
  let s=`<rect x="${O[0]-10}" y="${O[1]-7}" width="${(ap+34).toFixed(1)}" height="14" rx="5" class="v-body"/>`+piv(O[0],O[1])+fixe(O[0],O[1]+8);
  s+=L(tip[0],tip[1],H[0],H[1],"v-dash")+L(O[0],O[1],H[0],H[1],"v-dash");
  const k1=add(H,u,-12), n=[-u[1],u[0]], ndir=(O[0]-H[0])*n[0]+(O[1]-H[1])*n[1]>0?1:-1, k2=add(k1,n,12*ndir), k3=add(H,n,12*ndir);
  s+=`<polyline points="${P2(k1)} ${P2(k2)} ${P2(k3)}" class="v-thin"/>`;
  s+=vec(A,tip)+T(tip[0]-6,tip[1]-6,"F","v-lab c","end");
  s+=arcP(A,30,180-th,180,"v-cote")+T(A[0]-40,A[1]-6,"θ","v-lab s","end");
  const mb=[(O[0]+H[0])/2,(O[1]+H[1])/2]; s+=T(mb[0]+8,mb[1]+4,"b","v-lab a");
  s+=pt(A[0],A[1],"A",4,20)+T(O[0]-6,O[1]-12,"O","v-lab","end")+pt(H[0],H[1],"H",-16,-8);
  s+=cote(O[0],A[0],232,"a = OA");
  return svg(244,s,"Levier articulé en O, force F oblique appliquée en A, H pied de la perpendiculaire issue de O");
}
/* treuil : tambour et charge suspendue */
function fx_act_treuil(o){
  const C=[170,86], r=40;
  let s=L(40,20,360,20,"v-ink"); for(let x=52;x<=360;x+=14) s+=L(x,20,x-10,10,"v-hatch");
  s+=`<path d="M${C[0]-14} 20 L${C[0]-6} ${C[1]} L${C[0]+6} ${C[1]} L${C[0]+14} 20 Z" class="v-box"/>`;
  s+=`<circle cx="${C[0]}" cy="${C[1]}" r="${r}" class="v-wheel"/>`+piv(C[0],C[1]);
  s+=L(C[0]-r,C[1],C[0]-r,C[1]+r+18,"v-dash")+`<line x1="${C[0]-r}" y1="${C[1]+r+14}" x2="${C[0]+r}" y2="${C[1]+r+14}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(C[0]-r-6,C[1]+r+18,`D = ${o.D} mm`,"v-cap","end");
  s+=L(C[0]+r,C[1],C[0]+r,168,"v-ink")+`<rect x="${C[0]+r-32}" y="168" width="64" height="46" rx="3" class="v-block"/>`+T(C[0]+r,196,`${o.m} kg`,"v-smb","middle");
  s+=arcP(C,r+16,140,200,"v-n","a")+T(C[0]-r-24,C[1]-34,"C","v-lab a","end");
  s+=T(C[0]+r+12,130,"câble","v-cap");
  return svg(228,s,"Treuil : tambour de diamètre D retenant une charge suspendue");
}
/* pédalier : manivelle inclinée, force verticale */
function fx_act_pedalier(o){
  const O=[150,158], Lp=108, P=pol(O,Lp,o.a);
  let s=`<circle cx="${O[0]}" cy="${O[1]}" r="46" class="v-wheel"/>`+L(O[0],O[1]-46,20,O[1]-46,"v-ink")+L(O[0],O[1]+46,20,O[1]+46,"v-ink");
  s+=T(30,O[1]-54,"chaîne","v-cap")+T(O[0]-8,O[1]+64,"plateau","v-cap","middle");
  s+=L(O[0],O[1],O[0]+170,O[1],"v-dash")+L(P[0],P[1],P[0],O[1]+30,"v-dash");
  s+=bar(O[0],O[1],P[0],P[1])+piv(O[0],O[1])+`<rect x="${(P[0]-14).toFixed(1)}" y="${(P[1]-4).toFixed(1)}" width="28" height="8" rx="2" class="v-box"/>`;
  s+=vec([P[0],P[1]-64],[P[0],P[1]-6])+T(P[0]+8,P[1]-48,"F","v-lab c");
  s+=arcP(O,62,0,o.a,"v-cote")+T(pol(O,74,o.a/2)[0],pol(O,74,o.a/2)[1]+4,"α","v-lab s");
  const m=pol(O,Lp/2,o.a); s+=T(m[0]-8,m[1]-12,"L","v-lab","end");
  s+=T(O[0]-10,O[1]-10,"O","v-lab s","end")+T(P[0]+16,P[1]+4,"pédale","v-cap");
  return svg(232,s,"Pédalier : manivelle inclinée d'un angle alpha, force verticale sur la pédale");
}
/* barrière levante : lisse, centre de gravité, contrepoids éventuel */
function fx_act_barriere(o){
  const O=[118,104], sc=100, xG=O[0]+o.d*sc;
  let s=ground(40,380,226)+`<rect x="104" y="${O[1]+8}" width="28" height="${226-O[1]-8}" class="v-box"/>`;
  s+=`<rect x="44" y="${O[1]-6}" width="342" height="12" rx="4" class="v-body"/>`+piv(O[0],O[1])+T(O[0]-2,O[1]-14,"O","v-lab","end");
  s+=gSym(xG,O[1])+T(xG+10,O[1]-12,"G","v-lab")+L(xG,O[1]+8,xG,O[1]+66,"v-f","f")+T(xG+8,O[1]+62,"P","v-lab");
  s+=L(xG,O[1]+68,xG,O[1]+96,"v-dash")+cote(O[0],xG,O[1]+92,`d = ${nf(o.d,2)} m`);
  if(o.cp!=null){ const xc=O[0]-o.dc*sc; s+=`<rect x="${(xc-10).toFixed(1)}" y="${O[1]-18}" width="20" height="36" rx="2" class="v-block"/>`+T(xc-14,O[1]+34,"contrepoids","v-cap","middle")+cote(xc,O[0],O[1]-44,`${nf(o.dc,2)} m`); }
  s+=arcP(O,26,-150,-60,"v-n","a")+T(O[0]+24,O[1]+36,"C","v-lab a");
  return svg(236,s,"Barrière levante : lisse articulée en O, centre de gravité G");
}
/* charge uniformément répartie */
function fx_act_repartie(o){
  const cons=o.type==="console", x0=cons?70:60, x1=340, y=132;
  let s=`<rect x="${x0}" y="${y}" width="${x1-x0}" height="12" rx="2" class="v-body"/>`;
  if(cons) s+=hatchBox(40,60,30,150)+T(55,228,"mur","v-cap","middle");
  else s+=`<path d="M${x0+14} ${y+12} L${x0} ${y+34} L${x0+28} ${y+34} Z" class="v-box"/>`+ground(x0-8,x0+36,y+34)+`<path d="M${x1-14} ${y+12} L${x1-28} ${y+34} L${x1} ${y+34} Z" class="v-box"/>`+ground(x1-36,x1+8,y+34);
  s+=L(x0,82,x1,82,"v-thin");
  for(let x=x0+6;x<=x1-4;x+=(x1-x0-10)/10) s+=L(x,82,x,y-2,"v-f","f");
  s+=T((x0+x1)/2,72,`q = ${o.q} N/m`,"v-lab s","middle");
  s+=cote(x0,x1,y+62,`L = ${nf(o.L,2)} m`)+L(x0,y+14,x0,y+68,"v-dash")+L(x1,y+14,x1,y+68,"v-dash");
  if(cons) s+=T(x0-6,y+30,"O","v-lab","end");
  return svg(cons?236:214,s,cons?"Étagère en console encastrée dans un mur, charge répartie":"Étagère sur deux appuis, charge répartie");
}
/* ressort à vide et chargé */
function fx_act_ressort(o){
  const sc=1.4, y0=214, xa=140, xb=268, ya=y0-o.L0*sc, yb=y0-o.L*sc;
  let s=ground(40,370,y0);
  s+=spring(xa,y0,ya,7,12)+`<rect x="${xa-26}" y="${(ya-8).toFixed(1)}" width="52" height="8" rx="2" class="v-box"/>`;
  s+=spring(xb,y0,yb,7,14)+`<rect x="${xb-26}" y="${(yb-8).toFixed(1)}" width="52" height="8" rx="2" class="v-box"/>`;
  s+=vec([xb,Math.max(6,yb-78)],[xb,yb-10])+T(xb+8,Math.max(20,yb-60),`F = ${o.F} N`,"v-lab c s");
  s+=vcote(xa-40,y0,ya,`L0 = ${o.L0} mm`,"end")+vcote(xb+40,y0,yb,`L = ${o.L} mm`);
  s+=T(xa,y0+28,"à vide","v-cap","middle")+T(xb,y0+28,"chargé","v-cap","middle");
  return svg(250,s,"Ressort à vide et ressort comprimé par un effort F");
}
/* levier retenu par un ressort */
function fx_act_levressort(o){
  const O=[60,110], sc=o.sc, x1=O[0]+o.d1*sc, x2=O[0]+o.d2*sc;
  let s=`<rect x="${O[0]-12}" y="${O[1]-7}" width="${(x1-O[0]+30).toFixed(1)}" height="14" rx="5" class="v-body"/>`+piv(O[0],O[1])+fixe(O[0],O[1]+8);
  s+=spring(x2,222,O[1]+7,6,11)+ground(x2-30,x2+30,222)+T(x2+18,180,"ressort","v-cap");
  s+=vec([x1,30],[x1,101])+T(x1-8,40,"F1","v-lab c","end");
  s+=cote(O[0],x2,64,`d2 = ${nf(o.d2*1000,0)} mm`)+cote(O[0],x1,22,`d1 = ${nf(o.d1*1000,0)} mm`);
  s+=L(x2,O[1]-8,x2,58,"v-dash")+T(O[0]-6,O[1]-12,"O","v-lab","end");
  return svg(238,s,"Levier articulé en O, chargé par F1 et retenu par un ressort");
}
/* cric hydraulique : deux pistons */
function fx_act_cric(o){
  const xs=[70,110], xb=[210,340], yt=96, yb=196;
  let s=`<path d="M${xs[0]} ${yt} L${xs[0]} ${yb+22} L${xb[1]} ${yb+22} L${xb[1]} ${yt} L${xb[0]} ${yt} L${xb[0]} ${yb} L${xs[1]} ${yb} L${xs[1]} ${yt} Z" class="v-cone"/>`;
  s+=L(xs[0],60,xs[0],yb+22)+L(xs[1],60,xs[1],yb)+L(xs[1],yb,xb[0],yb)+L(xb[0],60,xb[0],yb)+L(xb[1],60,xb[1],yb+22)+L(xs[0],yb+22,xb[1],yb+22);
  s+=`<rect x="${xs[0]+2}" y="${yt-12}" width="${xs[1]-xs[0]-4}" height="12" class="v-block"/><rect x="${xb[0]+2}" y="${yt-12}" width="${xb[1]-xb[0]-4}" height="12" class="v-block"/>`;
  s+=vec([(xs[0]+xs[1])/2,14],[(xs[0]+xs[1])/2,80])+T((xs[0]+xs[1])/2+10,24,"F1","v-lab c");
  s+=vec([(xb[0]+xb[1])/2,82],[(xb[0]+xb[1])/2,20])+T((xb[0]+xb[1])/2+10,34,"F2","v-lab c");
  s+=cote(xs[0],xs[1],yb+42,`d1 = ${o.d1} mm`)+cote(xb[0],xb[1],yb+42,`d2 = ${o.d2} mm`);
  s+=T(160,150,"huile","v-cap","middle");
  return svg(250,s,"Cric hydraulique : petit piston de diamètre d1, grand piston de diamètre d2");
}
/* panneau soumis au vent */
function fx_act_panneau(){
  const x=262, yg=228, yc=76;
  let s=ground(150,380,yg)+`<rect x="${x-4}" y="96" width="8" height="${yg-96}" class="v-box"/>`+`<rect x="${x-7}" y="36" width="14" height="80" class="v-body"/>`;
  for(let y=44;y<=108;y+=16) s+=L(170,y,x-10,y,"v-f","f");
  s+=T(160,34,"vent","v-cap","middle")+vec([150,yc],[x-10,yc])+T(150,yc-8,"F","v-lab c");
  s+=L(x+10,yc,338,yc,"v-dash")+vcote(334,yg,yc,"h","end")+pt(x,yg,"",0,0)+T(x+10,yg-6,"pied du mât","v-cap");
  s+=T(x-18,30,"panneau","v-cap","end");
  return svg(246,s,"Panneau sur un mât soumis au vent, force équivalente F à la hauteur h");
}

/* ===== figures : actions mécaniques (suite, préfixe fxa_) ===== */
/* polygone aux coins arrondis : points [x, y, rayon] (rayon 0 = coin vif, par exemple un point de contact) */
function fxa_rpoly(p){ const n=p.length; let d="";
  for(let i=0;i<n;i++){ const a=p[(i-1+n)%n], b=p[i], c=p[(i+1)%n], r=b[2]||0;
    const la=Math.hypot(a[0]-b[0],a[1]-b[1]), lc=Math.hypot(c[0]-b[0],c[1]-b[1]), ra=Math.min(r,la/2), rc=Math.min(r,lc/2);
    const p1=[b[0]+(a[0]-b[0])*ra/la,b[1]+(a[1]-b[1])*ra/la], p2=[b[0]+(c[0]-b[0])*rc/lc,b[1]+(c[1]-b[1])*rc/lc];
    d+=(i?" L":"M")+P2(p1)+(r?` Q${P2(b)} ${P2(p2)}`:""); }
  return d+" Z"; }
/* frontière d'isolement (pointillés) */
const fxa_front=p=>`<path d="${fxa_rpoly(p)}" class="v-inf" style="stroke-width:2"/>`;
/* bande d'épaisseur 2w le long d'une ligne brisée (branches de pince) */
function fxa_ruban(p,w){ const n=p.length, nl=(a,b)=>{ const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy); return [-dy/l,dx/l]; }, A=[], B=[];
  for(let i=0;i<n;i++){ let v;
    if(i===0) v=nl(p[0],p[1]); else if(i===n-1) v=nl(p[n-2],p[n-1]);
    else { const n1=nl(p[i-1],p[i]), n2=nl(p[i],p[i+1]), s=[n1[0]+n2[0],n1[1]+n2[1]], k=s[0]*n1[0]+s[1]*n1[1]; v=[s[0]/k,s[1]/k]; }
    A.push([p[i][0]+w*v[0],p[i][1]+w*v[1]]); B.push([p[i][0]-w*v[0],p[i][1]-w*v[1]]); }
  return `<polygon points="${A.concat(B.reverse()).map(P2).join(" ")}" class="v-body"/>`; }
/* ressort horizontal entre x0 et x1 */
function fxa_springH(x0,x1,y,n,w){ n=n||7; w=w||11; const lead=8, st=(x1-x0-2*lead)/(2*n), p=[[x0,y],[x0+lead,y]];
  for(let i=0;i<2*n;i++) p.push([x0+lead+st*(i+0.5),y+(i%2?w:-w)]);
  p.push([x1-lead,y],[x1,y]); return `<polyline points="${p.map(P2).join(" ")}" class="v-ink"/>`; }
/* membre de personnage : ligne brisée épaisse (contour sombre, intérieur clair) */
const fxa_limb=(p,w)=>{ const pts=p.map(P2).join(" "); return `<polyline points="${pts}" class="v-barO" style="stroke-width:${w};stroke-linejoin:round"/><polyline points="${pts}" class="v-barI" style="stroke-width:${w-3};stroke-linejoin:round"/>`; };
/* silhouettes réutilisées */
function fxa_dDrone(cx,cy,nolegs){   /* drone vu de face, corps centré en (cx, cy) */
  let s=`<ellipse cx="${cx-80}" cy="${cy-20}" rx="40" ry="6" class="v-box"/><ellipse cx="${cx+80}" cy="${cy-20}" rx="40" ry="6" class="v-box"/>`;
  s+=L(cx-80,cy-8,cx-80,cy-20)+L(cx+80,cy-8,cx+80,cy-20)+bar(cx-80,cy-6,cx+80,cy-6);
  s+=`<rect x="${cx-32}" y="${cy-16}" width="64" height="30" rx="8" class="v-body"/>`;
  if(!nolegs) s+=L(cx-22,cy+14,cx-34,cy+38)+L(cx+22,cy+14,cx+34,cy+38)+L(cx-44,cy+38,cx-24,cy+38)+L(cx+24,cy+38,cx+44,cy+38);
  return s; }
function fxa_dVoiture(dx,dy){  /* voiture vers la droite ; roues en (100+dx, 202+dy) et (274+dx, 202+dy), r = 24 */
  const P=(x,y)=>`${x+dx} ${y+dy}`;
  let s=`<path d="M${P(40,202)} L${P(40,164)} Q${P(48,140)} ${P(90,136)} L${P(132,108)} Q${P(142,100)} ${P(158,100)} L${P(234,100)} Q${P(250,100)} ${P(264,112)} L${P(294,136)} Q${P(328,140)} ${P(330,164)} L${P(330,202)} Z" class="v-body"/>`;
  s+=`<circle cx="${100+dx}" cy="${202+dy}" r="24" class="v-wheel"/><circle cx="${274+dx}" cy="${202+dy}" r="24" class="v-wheel"/>`;
  return s; }

/* poids d'un objet : P appliqué en G, intensité cherchée */
function fxa_poids(o){
  let s="", G, h=236, yg=null, mx, my, ma="start", al=54;
  if(o.k==="drone"){ s+=fxa_dDrone(200,102); s+=`<circle cx="218" cy="124" r="6" class="v-wheel"/>`; G=[200,101]; mx=300; my=148; ma="middle"; h=196; }
  else if(o.k==="tondeuse"){ yg=200; s+=`<path d="M108 186 Q110 120 200 116 Q290 120 292 186 Z" class="v-body"/><circle cx="132" cy="186" r="14" class="v-wheel"/><circle cx="268" cy="186" r="14" class="v-wheel"/>`;
    s+=`<rect x="232" y="136" width="30" height="8" rx="3" class="v-box"/>`; G=[200,146]; mx=300; my=104; al=36; h=226; }
  else if(o.k==="scooter"){ yg=210; s+=`<path d="M78 170 L78 150 Q80 130 104 128 L196 128 Q206 128 206 138 L206 170 Z" class="v-body"/><rect x="200" y="162" width="62" height="8" rx="2" class="v-body"/>`;
    s+=`<path d="M254 170 L270 104 L286 104 L272 170 Z" class="v-body"/>`+L(278,104,270,88)+L(256,88,284,88)+L(279,130,302,188);
    s+=`<rect x="98" y="120" width="88" height="10" rx="5" class="v-block"/><circle cx="108" cy="188" r="22" class="v-wheel"/><circle cx="302" cy="188" r="22" class="v-wheel"/>`;
    G=[164,148]; mx=316; my=64; ma="middle"; al=56; h=236; }
  else if(o.k==="ascenseur"){ s+=L(132,8,132,226,"v-thin")+L(268,8,268,226,"v-thin")+L(200,8,200,54);
    s+=`<rect x="146" y="54" width="108" height="152" rx="3" class="v-block"/><rect x="186" y="50" width="28" height="6" class="v-box"/>`;
    G=[200,128]; mx=278; my=96; al=60; h=232; }
  else if(o.k==="voiture"){ yg=226; s+=fxa_dVoiture(0,0)+`<path d="M144 114 L158 108 L230 108 L254 130 L132 130 Z" class="v-block"/>`; G=[192,166]; mx=192; my=80; ma="middle"; al=46; h=244; }
  else { yg=204; s+=`<rect x="140" y="98" width="120" height="106" rx="2" class="v-block"/>`+L(140,116,260,116,"v-thin")+`<rect x="150" y="128" width="30" height="20" class="v-box"/>`;
    G=[200,152]; mx=272; my=104; al=40; h=232; }
  if(yg!=null) s+=ground(30,370,yg);
  s+=gSym(G[0],G[1])+T(G[0]+(o.k==="drone"?10:12),G[1]+(o.k==="drone"?12:-8),"G","v-lab");
  s+=L(G[0],G[1]+8,G[0],G[1]+8+al,"v-t","c")+T(G[0]+9,G[1]+(o.k==="tondeuse"?30:4+al),"P = ?","v-lab c");
  s+=T(mx,my,`m = ${nf(o.m,1)} kg`,"v-lab s",ma);
  return svg(h,s,"Objet de masse m ; son poids P, appliqué au centre de gravité G, est à calculer");
}
/* objet suspendu à un peson */
function fxa_peson(o){
  let s=L(110,16,290,16); for(let x=122;x<=290;x+=14) s+=L(x,16,x-10,6,"v-hatch");
  s+=L(200,16,200,30)+`<circle cx="200" cy="34" r="4" class="v-wheel" style="stroke-width:1.4"/>`;
  s+=`<rect x="186" y="38" width="28" height="86" rx="6" class="v-box"/><rect x="193" y="46" width="14" height="68" rx="2" class="v-body"/>`;
  for(let y=50;y<=110;y+=8) s+=L(193,y,199,y,"v-thin");
  s+=L(189,86,211,86,"v-ink");
  s+=T(222,74,"peson","v-cap")+T(222,94,`${o.F} N`,"v-lab");
  s+=L(200,124,200,o.k===2?162:148);
  let G;
  if(o.k===0){ s+=L(200,148,170,158,"v-thin")+L(200,148,230,158,"v-thin")+`<rect x="160" y="158" width="80" height="56" rx="2" class="v-block"/>`+L(160,174,240,174,"v-thin"); G=[200,190]; }
  else if(o.k===1){ s+=`<path d="M190 156 Q160 168 162 200 Q164 220 200 220 Q236 220 238 200 Q240 168 210 156 Z" class="v-block"/>`+`<path d="M190 156 L200 148 L210 156" class="v-thin"/>`; G=[200,192]; }
  else if(o.k===2){ s+=`<path d="M164 156 L236 156 L236 182 L218 182 L218 216 L182 216 L182 182 L164 182 Z" class="v-block"/><circle cx="200" cy="164" r="4.5" class="v-wheel" style="stroke-width:1.4"/>`; G=[200,186]; }
  else { s+=`<path d="M186 160 L190 148 L210 148 L214 160" class="v-ink"/><rect x="166" y="158" width="68" height="60" rx="6" class="v-block"/>`+L(224,158,230,150,"v-ink")+L(176,176,224,176,"v-thin"); G=[200,192]; }
  s+=gSym(G[0],G[1])+L(G[0],G[1]+8,G[0],G[1]+44,"v-f","f")+T(G[0]+8,G[1]+40,"P","v-lab");
  s+=T(252,196,"m = ?","v-lab c");
  return svg(246,s,"Objet suspendu à un peson qui indique la valeur du poids");
}
/* liaisons usuelles, schéma plan */
function fxa_liaison(k){
  const ax=36, ay=212;
  let s=L(ax,ay,ax+44,ay,"v-thin","k")+T(ax+48,ay+4,"x","v-lab s")+L(ax,ay,ax,ay-44,"v-thin","k")+T(ax+6,ay-40,"y","v-lab s");
  s+=`<circle cx="${ax}" cy="${ay}" r="5" class="v-wheel" style="stroke-width:1.3"/><circle cx="${ax}" cy="${ay}" r="1.6" class="v-pt"/>`+T(ax-8,ay+16,"z","v-lab s","end");
  if(k===0){ const O=[200,128];
    s+=fixe(O[0],O[1]+8)+bar(O[0],O[1],330,94)+piv(O[0],O[1]);
    s+=T(O[0]-12,O[1]-10,"O","v-lab","end")+numLab(270,92,"1")+numLab(238,156,"2");
    s+=T(200,28,"Liaison pivot d'axe (O, z)","v-smb","middle")+T(200,46,"l'axe z est perpendiculaire au plan de la figure","v-cap","middle"); }
  else if(k===1){ const I=[220,176];
    s+=ground(110,330,I[1])+L(I[0],I[1],I[0],70,"v-dash")+`<circle cx="${I[0]}" cy="${I[1]-36}" r="36" class="v-wheel"/>`+pt(I[0],I[1]-36,"");
    s+=T(I[0]+17,I[1]-3,"I","v-lab s")+T(I[0]+8,78,"normale (I, y)","v-cap")+numLab(I[0]-50,I[1]-62,"1")+numLab(300,I[1]-16,"2");
    s+=T(200,28,"Liaison ponctuelle (sphère-plan) de normale (I, y)","v-smb","middle"); }
  else { const y=132;
    s+=wall(90,y-20,y+20)+L(330,y-20,330,y+20); for(let yy=y-8;yy<=y+20;yy+=14) s+=L(330,yy,340,yy-10,"v-hatch");
    s+=L(90,y,330,y)+`<rect x="176" y="${y-16}" width="72" height="32" class="v-body"/>`+L(170,y,254,y);
    s+=numLab(212,y-36,"1")+numLab(130,y-22,"2")+T(200,28,"Liaison glissière de direction x","v-smb","middle"); }
  return svg(236,s,["Schéma d'une liaison pivot d'axe (O, z)","Schéma d'une liaison ponctuelle de normale (I, y)","Schéma d'une liaison glissière de direction x"][k]);
}
/* ressort déformé : action du ressort sur la plaque */
function fxa_ressort(o){
  const x0=244, sc=2.2, xe=o.comp?x0-o.x*sc:x0+o.x*sc, y=118, x1=Math.min(x0,xe), x2=Math.max(x0,xe);
  let s=wall(50,74,162)+fxa_springH(50,xe,y,8,12)+`<rect x="${xe.toFixed(1)}" y="${y-30}" width="8" height="60" rx="2" class="v-box"/>`;
  s+=L(x0,66,x0,y-26,"v-dash")+L(x0,y+26,x0,182,"v-dash")+T(x0,58,"longueur à vide","v-cap","middle");
  s+=L(xe,y+32,xe,182,"v-dash")+`<line x1="${x1.toFixed(1)}" y1="176" x2="${x2.toFixed(1)}" y2="176" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((x1+x2)/2,196,`x = ${o.x} mm`,"v-cap","middle");
  s+=T((50+xe)/2,88,`k = ${nf(o.k,1)} N/mm`,"v-lab s","middle");
  const xa=xe+8; s+=(o.comp?L(xa,y,xa+64,y,"v-t","c"):L(xa+66,y,xa+2,y,"v-t","c"))+T(xa+34,y-12,"F = ?","v-lab c","middle");
  s+=T(200,218,`ressort ${o.comp?"comprimé":"étiré"} ; F : action du ressort sur la plaque`,"v-cap","middle");
  return svg(228,s,`Ressort ${o.comp?"comprimé":"étiré"} de x par rapport à sa longueur à vide`);
}
/* bras de levier : trois segments [OA], [OH], [AH] */
function fxa_brasLevier(o){
  const X=x=>o.mir?400-x:x, an=a=>o.mir?(a==="end"?"start":a==="start"?"end":a):a;
  const O=[70,160], A=[300,160], c=Math.cos(rad(o.al)), sn=Math.sin(rad(o.al)), la=A[0]-O[0];
  const H=[A[0]-la*c*c, A[1]-la*c*sn], tip=[A[0]+56*c,A[1]+56*sn];
  const Xp=p=>[X(p[0]),p[1]];
  let s=`<rect x="${(o.mir?400-(A[0]+18):O[0]-12)}" y="${O[1]-8}" width="${A[0]-O[0]+30}" height="16" rx="6" class="v-body"/>`;
  s+=fixe(X(O[0]),O[1]+8)+piv(X(O[0]),O[1]);
  [[O,A],[O,H],[A,H]].forEach(([p,q])=>{ const a=Xp(p), b=Xp(q); s+=L(a[0],a[1],b[0],b[1],"v-inf"); });
  const hu=[(O[0]-H[0])/Math.hypot(O[0]-H[0],O[1]-H[1]),(O[1]-H[1])/Math.hypot(O[0]-H[0],O[1]-H[1])], hv=[(A[0]-H[0])/Math.hypot(A[0]-H[0],A[1]-H[1]),(A[1]-H[1])/Math.hypot(A[0]-H[0],A[1]-H[1])];
  const k1=add(H,hu,11), k2=add(k1,hv,11), k3=add(H,hv,11);
  s+=`<polyline points="${[k1,k2,k3].map(p=>P2(Xp(p))).join(" ")}" class="v-thin"/>`;
  s+=L(X(A[0]),A[1],X(tip[0]),tip[1],"v-t","c")+T(X(tip[0]+8),tip[1]+4,"F","v-lab c",an("start"));
  s+=pt(X(A[0]),A[1],"")+pt(X(H[0]),H[1],"")+pt(X(O[0]),O[1],"");
  s+=T(X(O[0]-12),O[1]-12,"O","v-lab",an("end"))+T(X(A[0]-6),A[1]+24,"A","v-lab",an("end"))+T(X(H[0]),H[1]-10,"H","v-lab","middle");
  return svg(232,s,"Solide articulé en O ; force F appliquée en A ; trois segments [OA], [OH] et [AH]");
}
/* moment nul : quatre forces sur une barre articulée en O */
function fxa_momentNul(o){
  const X=x=>o.mir?400-x:x, an=a=>o.mir?(a==="end"?"start":a==="start"?"end":a):a;
  const O=[70,150], b=rad(o.beta), e=[Math.cos(b),-Math.sin(b)], n=[-Math.sin(b),-Math.cos(b)], P=s=>add(O,e,s);
  const rot=(v,a)=>[v[0]*Math.cos(rad(a))+v[1]*Math.sin(rad(a)),-v[0]*Math.sin(rad(a))+v[1]*Math.cos(rad(a))];
  const E0=P(-14), E1=P(240);
  let s=bar(X(E0[0]),E0[1],X(E1[0]),E1[1])+fixe(X(O[0]),O[1]+8)+piv(X(O[0]),O[1]);
  s+=T(X(O[0]-14),O[1]-8,"O","v-lab",an("end"));
  const F=[];
  /* 0 : droite d'action passant par O (portée par la barre) */
  if(o.push){ const a=P(304), z=P(247); F.push([a,z,add(a,n,14)]); } else { const a=P(244), z=P(300); F.push([a,z,add(z,n,14)]); }
  /* 1 : perpendiculaire à la barre */
  { const a=add(P(110),n,62), z=add(P(110),n,9); F.push([a,z,add(a,n,9)]); }
  /* 2 : appliquée loin de O, oblique */
  { const d=rot(e,55), a=add(P(180),n,8), z=add(a,d,60); F.push([a,z,add(z,d,14)]); }
  /* 3 : faible intensité */
  { const a=add(P(46),n,-9), z=add(a,n,-28); F.push([a,z,add(z,n,-16)]); }
  F.forEach((f,i)=>{ s+=L(X(f[0][0]),f[0][1],X(f[1][0]),f[1][1],"v-t","c")+T(X(f[2][0]),f[2][1]+5,`F${o.nums[i]}`,"v-lab c","middle"); });
  return svg(232,s,"Barre articulée en O soumise à quatre forces F1 à F4");
}
/* pignon arrière et chaîne */
function fxa_pignon(o){
  const O=[180,124], rr=58, N=18, yt=O[1]-rr, yb=O[1]+rr, xr=388;
  let s="", pts=[];
  for(let i=0;i<2*N;i++){ const a=i*Math.PI/N, r=i%2?rr+4:rr-4; pts.push([O[0]+r*Math.cos(a),O[1]-r*Math.sin(a)]); }
  s+=`<polygon points="${pts.map(P2).join(" ")}" class="v-wheel" style="stroke-width:1.5"/>`;
  s+=`<circle cx="${O[0]}" cy="${O[1]}" r="16" class="v-box"/>`+piv(O[0],O[1]);
  const ro=rr+5, ri=rr-3;
  s+=`<path d="M${xr} ${yt-5} L${O[0]} ${yt-5} A${ro} ${ro} 0 0 0 ${O[0]} ${yb+5} L${xr} ${yb+17} L${xr} ${yb+9} L${O[0]} ${yb-3} A${ri} ${ri} 0 0 1 ${O[0]} ${yt+3} L${xr} ${yt+3} Z" class="v-box"/>`;
  s+=L(O[0],yt-1,O[0]+100,yt-1,"v-f","f")+T(O[0]+52,yt-13,"F","v-lab","middle");
  s+=`<line x1="${O[0]}" y1="${O[1]}" x2="${O[0]}" y2="${yt+3}" class="v-cote" marker-end="url(#m-d)"/>`+T(O[0]+8,(O[1]+yt)/2+10,"R","v-lab s");
  s+=arcP(O,rr+26,215,145,"v-t","c")+T(O[0]-rr-34,O[1]+5,"C = ?","v-lab c","end");
  s+=T(xr,yt+22,"chaîne : brin tendu","v-cap","end")+T(xr,yt+36,"(vers le plateau)","v-cap","end");
  s+=T(O[0],yb+36,"pignon arrière, solidaire de la roue","v-cap","middle");
  s+=T(14,20,`F = ${nf(o.F,0)} N · R = ${nf(o.R,3)} m`,"v-lab s");
  return svg(232,s,"Pignon arrière de rayon R entraîné par la chaîne : effort tangentiel F");
}
/* action à distance : quatre actions numérotées (même style) */
function fxa_distance(o){
  const nb=o.nums; let s="", A=[];
  if(o.v===0){ /* vélo */
    const yg=212, B=[88,168], Af=[308,168], C=[188,172], S=[170,100], H=[278,96];
    s+=ground(30,370,yg)+`<circle cx="${B[0]}" cy="${B[1]}" r="44" class="v-wheel"/><circle cx="${Af[0]}" cy="${Af[1]}" r="44" class="v-wheel"/>`;
    s+=L(B[0],B[1],C[0],C[1])+L(C[0],C[1],S[0],S[1])+L(S[0],S[1],B[0],B[1])+L(S[0],S[1],H[0],H[1])+L(C[0],C[1],H[0],H[1])+L(H[0],H[1],Af[0],Af[1]);
    s+=L(S[0]-14,S[1]-4,S[0]+12,S[1]-4)+L(H[0],H[1],H[0]+3,H[1]-14)+L(H[0]-8,H[1]-14,H[0]+14,H[1]-14);
    s+=`<circle cx="${C[0]}" cy="${C[1]}" r="12" class="v-thin"/>`+L(C[0],C[1],C[0]-14,C[1]+18)+`<rect x="${C[0]-23}" y="${C[1]+16}" width="18" height="5" rx="2" class="v-box"/>`;
    s+=gSym(226,124)+T(240,120,"G","v-lab s");
    s+=L(292,24,364,24,"v-f","f")+T(328,40,"sens de marche","v-cap","middle");
    A=[ [[226,132],[226,180],[240,170]], [[Af[0],yg],[Af[0],yg-40],[Af[0]+18,yg-22]], [[C[0]-14,C[1]-22],[C[0]-14,C[1]+12],[C[0]-34,C[1]-14]], [[360,104],[282,104],[372,86]] ];
  } else if(o.v===1){ /* caisse tirée par un câble */
    const yg=200; s+=ground(24,376,yg)+`<rect x="136" y="118" width="120" height="82" rx="2" class="v-block"/>`+L(256,150,380,96);
    s+=gSym(206,156)+T(218,150,"G","v-lab s");
    A=[ [[206,164],[206,198],[224,184]], [[256,150],[311,126],[318,148]], [[166,yg],[166,yg-40],[150,yg-24]], [[136,150],[76,150],[96,134]] ];
    s+=T(380,86,"câble","v-cap","end");
  } else { /* drone */
    s+=fxa_dDrone(200,110,true)+L(214,124,214,150,"v-thin")+`<rect x="198" y="150" width="32" height="26" rx="2" class="v-block"/>`;
    s+=gSym(186,109)+T(200,114,"G","v-lab s");
    A=[ [[186,117],[186,174],[166,166]], [[120,84],[120,40],[100,52]], [[214,124],[214,146],[238,136]], [[40,120],[166,120],[56,104]] ];
    s+=L(280,84,280,40,"v-n","a")+numLab(300,52,String(nb[1]));
  }
  A.forEach((a,i)=>{ s+=L(a[0][0],a[0][1],a[1][0],a[1][1],"v-n","a")+numLab(a[2][0],a[2][1],String(nb[i])); });
  return svg(o.v===2?206:236,s,["Vélo qui roule : quatre actions numérotées","Caisse tirée par un câble : quatre actions numérotées","Drone en vol stationnaire : quatre actions numérotées"][o.v]);
}
/* ensemble isolé : frontière en pointillés et quatre actions numérotées (même style) */
function fxa_isole(o){
  const nb=o.nums; let s="", A=[];
  if(o.v===0){ /* {vélo + cycliste} */
    const yg=238, B=[88,192], Af=[300,192], C=[180,198], S=[156,118], H=[268,112];
    s+=ground(20,380,yg)+`<circle cx="${B[0]}" cy="${B[1]}" r="46" class="v-wheel"/><circle cx="${Af[0]}" cy="${Af[1]}" r="46" class="v-wheel"/>`;
    s+=L(B[0],B[1],C[0],C[1])+L(C[0],C[1],S[0],S[1])+L(S[0],S[1],B[0],B[1])+L(S[0],S[1],H[0],H[1])+L(C[0],C[1],H[0],H[1])+L(H[0],H[1],Af[0],Af[1]);
    s+=L(S[0]-14,S[1]-5,S[0]+14,S[1]-5)+L(H[0],H[1],H[0]+4,H[1]-14)+L(H[0]-6,H[1]-14,H[0]+16,H[1]-14);
    s+=`<circle cx="${B[0]}" cy="${B[1]}" r="8" class="v-thin"/><circle cx="${C[0]}" cy="${C[1]}" r="14" class="v-thin"/>`+L(B[0],B[1]-8,C[0],C[1]-14,"v-thin")+L(B[0],B[1]+8,C[0],C[1]+14,"v-thin");
    s+=L(C[0],C[1],192,214)+`<rect x="183" y="212" width="18" height="5" rx="2" class="v-box"/>`;
    /* cycliste */
    s+=fxa_limb([[164,112],[214,150],[194,210]],9)+fxa_limb([[164,112],[206,68]],12)+`<circle cx="214" cy="52" r="12" class="v-body"/>`+fxa_limb([[206,70],[236,90],[264,98]],7);
    s+=gSym(196,124)+T(206,130,"G","v-lab s");
    s+=fxa_front([[B[0],yg,0],[30,226,14],[30,148,26],[118,98,26],[184,22,22],[248,22,22],[302,84,22],[356,140,22],[356,226,14],[Af[0],yg,0],[194,230,10]]);
    s+=L(334,12,390,12,"v-f","f")+T(328,16,"sens de marche","v-cap","end")+T(200,258,"sol","v-cap","middle")+T(334,80,"air","v-cap");
    s+=T(14,14,"frontière d'isolement","v-cap");
    A=[ [[B[0],B[1]-8],[B[0]+46,B[1]-8],[68,180]], [[196,132],[196,176],[180,151]], [[B[0],yg],[B[0],yg-38],[110,224]], [[328,56],[228,56],[342,58]] ];
  } else if(o.v===1){ /* {bras de robot + objet saisi} */
    const yg=214;
    s+=ground(24,210,yg)+`<rect x="64" y="186" width="60" height="28" rx="2" class="v-box"/>`;
    s+=bar(94,180,186,92)+bar(186,92,286,114)+piv(94,180)+piv(186,92);
    s+=`<rect x="262" y="116" width="48" height="8" rx="2" class="v-body"/><rect x="262" y="124" width="7" height="48" rx="2" class="v-body"/><rect x="303" y="124" width="7" height="48" rx="2" class="v-body"/>`+piv(286,114);
    s+=`<rect x="269" y="136" width="34" height="34" rx="2" class="v-block"/>`;
    s+=gSym(286,153);
    s+=fxa_front([[60,yg,0],[34,196,16],[34,150,22],[160,52,26],[216,52,24],[330,100,22],[330,206,16],[142,206,10],[128,yg,0]]);
    s+=T(116,240,"bâti","v-cap","middle")+T(232,22,"frontière d'isolement","v-cap","middle");
    A=[ [[236,153],[267,153],[236,134]], [[286,161],[286,198],[304,190]], [[80,yg],[80,yg-38],[60,170]], [[34,128],[138,128],[40,108]] ];
  } else { /* {voiture + passagers} */
    const yg=226;
    s+=ground(20,380,yg)+fxa_dVoiture(-6,0);
    s+=`<path d="M138 114 L152 108 L224 108 L248 130 L126 130 Z" class="v-box"/>`;
    s+=`<path d="M128 184 L118 128 L130 126 L142 172 L192 172 L192 184 Z" class="v-block"/>`;
    s+=fxa_limb([[158,166],[196,164],[204,194]],8)+fxa_limb([[158,166],[148,126]],10)+`<circle cx="150" cy="115" r="9" class="v-body"/>`+L(222,130,206,152)+fxa_limb([[150,134],[180,146],[204,148]],6);
    s+=gSym(218,176)+T(232,172,"G","v-lab s");
    s+=fxa_front([[94,yg,0],[24,214,14],[24,140,24],[120,88,24],[258,88,24],[336,134,20],[336,214,14],[268,yg,0],[182,214,10]]);
    s+=L(300,24,370,24,"v-f","f")+T(335,40,"sens de marche","v-cap","middle")+T(182,246,"route","v-cap","middle")+T(392,156,"air","v-cap","end");
    s+=T(24,78,"frontière d'isolement","v-cap");
    A=[ [[170,198],[170,172],[154,198]], [[268,yg],[268,yg-40],[288,206]], [[218,184],[218,222],[200,212]], [[392,176],[328,176],[362,192]] ];
  }
  A.forEach((a,i)=>{ s+=L(a[0][0],a[0][1],a[1][0],a[1][1],"v-n","a")+numLab(a[2][0],a[2][1],String(nb[i])); });
  return svg(o.v===0?264:o.v===1?246:252,s,["Ensemble {vélo + cycliste} isolé : frontière en pointillés, quatre actions numérotées","Ensemble {bras de robot + objet saisi} isolé : frontière en pointillés, quatre actions numérotées","Ensemble {voiture + passagers} isolé : frontière en pointillés, quatre actions numérotées"][o.v]);
}
/* câble tendu entre un objet (A) et son point d'attache (B) */
function fxa_cable(v){
  let s="";
  if(v===0){ s+=`<rect x="40" y="18" width="330" height="10" rx="2" class="v-body"/><rect x="214" y="28" width="32" height="10" rx="2" class="v-box"/>`+L(230,38,230,62);
    s+=`<rect x="222" y="62" width="16" height="12" rx="2" class="v-box"/>`+L(230,74,230,150)+`<rect x="174" y="150" width="112" height="56" rx="2" class="v-block"/>`;
    s+=pt(230,74,"")+pt(230,150,"")+T(222,90,"B","v-lab","end")+T(222,146,"A","v-lab","end")+T(240,144,"?","v-lab c")+T(240,114,"élingue (câble tendu)","v-cap")+T(48,44,"flèche de la grue","v-cap")+T(230,184,"charge","v-cap","middle");
    return svg(220,s,"Charge suspendue à une grue par une élingue verticale, entre A (charge) et B (crochet)"); }
  if(v===1){ s+=ground(30,370,214)+`<rect x="112" y="40" width="12" height="174" rx="2" class="v-body"/>`+`<rect x="322" y="204" width="24" height="10" class="v-box"/>`+L(124,54,334,204);
    s+=pt(124,54,"")+pt(334,204,"")+T(132,48,"A","v-lab")+T(338,196,"B","v-lab")+T(132,80,"?","v-lab c")+T(238,122,"hauban (câble tendu)","v-cap")+T(106,150,"mât","v-cap","end");
    return svg(236,s,"Mât retenu par un hauban incliné, entre A (haut du mât) et B (ancrage au sol)"); }
  s+=hatchBox(300,120,90,118)+`<rect x="314" y="102" width="14" height="18" rx="2" class="v-box"/>`;
  s+=`<path d="M40 150 L218 150 L198 188 L60 188 Z" class="v-body"/><rect x="88" y="126" width="62" height="24" rx="2" class="v-box"/>`;
  s+=`<path d="M20 176 Q30 170 40 176 T54 176 M202 176 Q214 170 226 176 T250 176 T274 176 T298 176" class="v-thin"/>`;
  s+=L(212,152,321,110)+pt(212,152,"")+pt(321,110,"")+T(206,168,"A","v-lab","end")+T(314,98,"B","v-lab","end")+T(220,140,"?","v-lab c","start");
  s+=T(196,116,"aussière (câble tendu)","v-cap","middle")+T(345,96,"quai","v-cap","start")+T(120,206,"bateau","v-cap","middle");
  return svg(240,s,"Bateau amarré au quai par une aussière inclinée, entre A (bateau) et B (bitte d'amarrage)");
}
/* vérin : valeurs données ou « ? » */
function fxa_verin(o){
  const q=o.q, c=k=>q===k;
  let s=`<rect x="40" y="80" width="210" height="70" rx="4" class="v-body"/><rect x="196" y="88" width="16" height="54" class="v-box"/><rect x="212" y="108" width="148" height="14" rx="2" class="v-box"/>`;
  s+=T(118,120,"chambre sous pression","v-cap","middle");
  s+=L(80,192,80,152,"v-el","a")+T(90,186,o.p,c("p")?"v-lab c":"v-lab a s");
  s+=`<line x1="230" y1="80" x2="230" y2="150" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(236,72,o.D,c("D")?"v-lab c":"v-cap");
  s+=(c("F")?L(362,115,396,115,"v-t","c"):L(362,115,396,115,"v-f","f"))+T(396,100,o.F,c("F")?"v-lab c":"v-lab s","end");
  return svg(204,s,"Vérin : pression p dans la chambre, diamètre D du piston, effort F sur la tige");
}
/* treuil : tambour, couple disponible et charge */
function fxa_treuil(o){
  const C=[200,92], r=44;
  let s=L(60,22,340,22); for(let x=72;x<=340;x+=14) s+=L(x,22,x-10,12,"v-hatch");
  s+=`<path d="M${C[0]-14} 22 L${C[0]-6} ${C[1]} L${C[0]+6} ${C[1]} L${C[0]+14} 22 Z" class="v-box"/><circle cx="${C[0]}" cy="${C[1]}" r="${r}" class="v-wheel"/>`+piv(C[0],C[1]);
  s+=L(C[0]+r,C[1],C[0]+r,184)+`<rect x="${C[0]+r-34}" y="184" width="68" height="44" rx="3" class="v-block"/>`+T(C[0]+r,211,`${o.m} kg`,"v-smb","middle");
  s+=arcP(C,r+16,140,205,"v-n","a")+T(C[0]-r-24,C[1]-44,`C max = ${o.Cmax} N·m`,"v-lab a s","end")+T(C[0]-r-24,C[1]-28,"(motoréducteur)","v-cap","end");
  s+=L(C[0]-r,C[1],C[0]-r,164,"v-dash")+`<line x1="${C[0]-r}" y1="160" x2="${C[0]+r}" y2="160" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(C[0]-r-6,164,`D = ${o.D} mm`,"v-cap","end");
  s+=T(C[0]+r+10,150,"câble","v-cap");
  return svg(238,s,"Treuil : tambour de diamètre D entraîné par un motoréducteur, charge suspendue");
}
/* roue : diamètre D et effort tangentiel au contact */
function fxa_roue(o){
  const O=[180,128], R=82, yg=O[1]+R;
  let s=ground(40,360,yg)+`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="v-wheel"/>`+piv(O[0],O[1]);
  s+=L(O[0],O[1]-R,306,O[1]-R,"v-dash")+`<line x1="300" y1="${O[1]-R}" x2="300" y2="${yg}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(306,O[1]+4,`D = ${o.D} mm`,"v-cap");
  s+=L(O[0],yg,O[0]+80,yg,"v-f","f")+T(O[0]+40,yg+30,`F = ${o.F} N`,"v-lab s","middle");
  s+=arcP(O,R+16,120,60,"v-t","c")+T(O[0],O[1]-R-24,"C = ?","v-lab c","middle");
  s+=pt(O[0],yg,"")+T(O[0]-8,yg-8,"I","v-lab s","end");
  return svg(244,s,"Roue de diamètre D soumise à un effort tangentiel F au contact avec le sol");
}
/* bras horizontal portant une pièce à son extrémité */
function fxa_brasm(o){
  const O=[96,104], xm=320;
  let s=`<rect x="${O[0]-12}" y="${O[1]-7}" width="${xm-O[0]+14}" height="14" rx="5" class="v-body"/>`+fixe(O[0],O[1]+8)+piv(O[0],O[1]);
  s+=`<rect x="${xm-18}" y="${O[1]-18}" width="36" height="36" rx="2" class="v-block"/>`+T(xm,O[1]-28,`m = ${o.mg} g`,"v-lab s","middle");
  s+=L(xm,O[1]+20,xm,O[1]+78,"v-f","f")+T(xm+8,O[1]+72,"P","v-lab");
  s+=L(xm,O[1]+80,xm,214,"v-dash")+L(O[0],O[1]+40,O[0],214,"v-dash")+cote(O[0],xm,208,`d = ${nf(o.d,1)} m`);
  s+=arcP(O,30,150,60,"v-t","c")+T(O[0]-6,O[1]-40,"M = ?","v-lab c","middle");
  s+=T(O[0]-16,O[1]+5,"O","v-lab","end");
  return svg(222,s,"Bras horizontal articulé en O, pièce de masse m à son extrémité");
}
/* levier horizontal, force inclinée d'un angle θ sur le levier en A (bras de levier non dessiné) */
function fxa_levier(o){
  const O=[74,128], A=[O[0]+o.d*600,128], u=[Math.cos(rad(o.th)),Math.sin(rad(o.th))], t=add(A,u,-78);
  let s=`<rect x="${O[0]-12}" y="${O[1]-7}" width="${(A[0]-O[0]+28).toFixed(1)}" height="14" rx="5" class="v-body"/>`+fixe(O[0],O[1]+8)+piv(O[0],O[1]);
  s+=L(t[0],t[1],A[0]-u[0]*8,A[1]-u[1]*8-7,"v-t","c")+T(t[0]-6,t[1]-4,`F = ${o.F} N`,"v-lab c s","end");
  s+=arcP(A,46,180-o.th,180,"v-cote")+T(pol(A,58,180-o.th/2)[0],pol(A,58,180-o.th/2)[1]+5,"θ","v-lab","middle");
  s+=pt(A[0],A[1],"")+T(A[0]+8,A[1]+24,"A","v-lab")+T(O[0]-12,O[1]-12,"O","v-lab","end");
  s+=L(A[0],A[1]+10,A[0],186,"v-dash")+L(O[0],172,O[0],186,"v-dash")+`<line x1="${O[0]}" y1="182" x2="${A[0].toFixed(1)}" y2="182" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((O[0]+A[0])/2,200,`OA = ${nf(o.d,1)} m`,"v-cap","middle");
  s+=T(A[0]+30,O[1]-46,`θ = ${o.th}°`,"v-lab s");
  return svg(212,s,"Levier articulé en O ; force F appliquée en A, inclinée d'un angle θ sur le levier");
}
/* pince coupante : deux branches croisées articulées en O */
function fxa_pince(o){
  const O=[128,118], k=1.3, xw=O[0]-o.d2*k, xh=O[0]+o.d1*k, xt=xw-14, xe=390, sl=32/(xe-O[0]);
  const yu=O[1]-sl*(xh-O[0]), yl=O[1]+sl*(xh-O[0]);
  let s=fxa_ruban([[xt,O[1]-9],O],3.5)+fxa_ruban([O,[xe,O[1]+32]],5)+fxa_ruban([[xt,O[1]+9],O],3.5)+fxa_ruban([O,[xe,O[1]-32]],5)+piv(O[0],O[1]);
  s+=`<circle cx="${xw.toFixed(1)}" cy="${O[1]}" r="3" class="v-pt"/>`;
  s+=L(xw,O[1]-10,xw,O[1]-46,"v-f","f")+L(xw,O[1]+10,xw,O[1]+46,"v-f","f")+T(xw-8,O[1]-30,`${nf(o.Fc,0)} N`,"v-lab s","end");
  s+=L(xh,yu-50,xh,yu-7,"v-t","c")+L(xh,yl+50,xh,yl+7,"v-t","c")+T(xh-8,yu-34,"F main = ?","v-lab c","end");
  s+=T(O[0],O[1]-14,"O","v-lab s","middle")+T(xt-4,O[1]+4,"fil","v-cap","end");
  s+=L(xw,O[1]+50,xw,192,"v-dash")+L(O[0],O[1]+12,O[0],220,"v-dash")+L(xh,yl+54,xh,220,"v-dash");
  s+=`<line x1="${xw.toFixed(1)}" y1="186" x2="${O[0]}" y2="186" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(xw-6,190,`d2 = ${o.d2} mm`,"v-cap","end")+cote(O[0],xh,214,`d1 = ${o.d1} mm`);
  return svg(228,s,"Pince coupante : fil serré à la distance d2 de l'articulation O, main à la distance d1");
}

/* ===== figures : cinématique ===== */
/* roue d'un véhicule qui roule sans glisser */
function fx_cine_roue(){
  const O=[200,146], R=74, yg=O[1]+R, P=pol(O,R,142);
  let s=ground(24,380,yg)+T(40,yg+24,"sol 0","v-cap");
  s+=`<rect x="96" y="22" width="220" height="34" rx="6" class="v-body"/>`+bar(O[0],56,O[0],O[1]);
  s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="v-wheel"/>`;
  for(let k=0;k<6;k++){ const a=30+k*60; const p1=pol(O,12,a), p2=pol(O,R-6,a); s+=L(p1[0],p1[1],p2[0],p2[1],"v-dash"); }
  s+=piv(O[0],O[1])+T(O[0]+12,O[1]+18,"O","v-lab s");
  s+=`<circle cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="4" class="v-dot"/>`+T(P[0]-8,P[1]-6,"P","v-lab c","end");
  s+=pt(O[0],yg,"I",8,-6);
  s+=arcP(O,R+14,40,-20,"v-n","a")+T(O[0]+R+22,O[1]-40,"ω","v-lab a");
  s+=L(326,39,386,39,"v-f","f")+T(356,72,"v","v-lab","middle");
  s+=numLab(130,39,"2")+numLab(O[0]-44,O[1]+30,"1");
  return svg(250,s,"Roue 1 d'un véhicule roulant sans glisser sur le sol 0, châssis 2");
}
/* porte de garage basculante */
function fx_cine_garage(o){
  const yr=64, O=[250,119], rho=Math.hypot(50,55), c=110, H=175;
  const C=pol(O,rho,o.psi), dy=C[1]-yr, A=[C[0]-Math.sqrt(c*c-dy*dy),yr], B=[A[0]+(C[0]-A[0])*H/c,A[1]+(C[1]-A[1])*H/c];
  let s=ground(20,390,240)+hatchBox(300,10,30,46)+L(118,yr-6,306,yr-6,"v-thin")+L(118,yr+6,306,yr+6,"v-thin")+T(122,yr-12,"rail (bâti 0)","v-cap");
  s+=L(300,yr,300,239,"v-dash")+T(294,200,"porte fermée","v-cap","end");
  const u=[(B[0]-A[0])/H,(B[1]-A[1])/H], n=[-u[1]*5,u[0]*5];
  s+=`<polygon points="${P2([A[0]+n[0],A[1]+n[1]])} ${P2([B[0]+n[0],B[1]+n[1]])} ${P2([B[0]-n[0],B[1]-n[1]])} ${P2([A[0]-n[0],A[1]-n[1]])}" class="v-body"/>`;
  s+=hatchBox(O[0]-10,O[1]-10,20,20)+bar(O[0],O[1],C[0],C[1])+piv(O[0],O[1])+piv(C[0],C[1]);
  s+=`<circle cx="${A[0].toFixed(1)}" cy="${yr}" r="5.5" class="v-wheel"/>`;
  s+=T(O[0]-14,O[1]+4,"O","v-lab s","end")+T(C[0]+10,C[1]+16,"C","v-lab s")+T(A[0]-10,A[1]+18,"A","v-lab s","end")+T(B[0]-10,B[1]+4,"B","v-lab s","end");
  if(o.M){ const M=[(A[0]+C[0])/2,(A[1]+C[1])/2]; s+=`<circle cx="${M[0].toFixed(1)}" cy="${M[1].toFixed(1)}" r="4" class="v-dot"/>`+T(M[0]+u[1]*16+2,M[1]-u[0]*16+2,"M","v-lab c"); }
  const mo=[(O[0]+C[0])/2,(O[1]+C[1])/2]; s+=numLab(mo[0]-4,mo[1]+22,"1");
  const md=[A[0]+u[0]*140,A[1]+u[1]*140]; s+=numLab(md[0]+22,md[1]+4,"2")+numLab(315,33,"0");
  s+=T(60,100,"intérieur","v-cap")+T(386,100,"extérieur","v-cap","end");
  return svg(250,s,"Porte de garage basculante : galet de centre A dans un rail, bras 1 articulé en O et en C");
}
/* essuie-glace : simple ou à pantographe */
function fx_cine_essuie(o){
  const yb=222; let s=`<path d="M44 ${yb} L86 40 L314 40 L356 ${yb}" class="v-dash"/>`+ground(24,380,yb)+T(324,58,"pare-brise","v-cap")+T(380,yb+24,"caisse : bâti 0","v-cap","end");
  if(o.type==="simple"){
    const O=[200,yb-8], R=160, E=pol(O,R,o.beta);
    if(o.sweep){ const a0=90-o.sweep/2, a1=90+o.sweep/2; s+=arcP(O,R,a0,a1,"v-dash"); const q0=pol(O,R+6,a0), q1=pol(O,R+6,a1);
      s+=L(O[0],O[1],pol(O,R,a0)[0],pol(O,R,a0)[1],"v-thin")+L(O[0],O[1],pol(O,R,a1)[0],pol(O,R,a1)[1],"v-thin")+arcP(O,44,a0,a1,"v-cote")+T(O[0],O[1]-52,"θ","v-lab","middle"); }
    const n=[Math.sin(rad(o.beta))*9,Math.cos(rad(o.beta))*9], b0=pol(O,R*0.35,o.beta);
    s+=bar(O[0],O[1],E[0],E[1])+L(b0[0]+n[0],b0[1]+n[1],E[0]+n[0],E[1]+n[1],"v-ink")+piv(O[0],O[1]);
    s+=pt(E[0],E[1],"",0,0)+T(E[0]+(o.beta>90?-10:10),E[1]-8,"E","v-lab",o.beta>90?"end":"start")+T(O[0]+10,O[1]+2,"O","v-lab s");
    const m=pol(O,R*0.6,o.beta); s+=numLab(m[0]-n[0]*2.4,m[1]-n[1]*2.4,"1");
    return svg(250,s,"Essuie-glace à un bras articulé en O, extrémité E");
  }
  const O1=[160,yb-8], O2=[240,yb-8], Lb=96, A1=pol(O1,Lb,o.beta), A2=pol(O2,Lb,o.beta), Am=[(A1[0]+A2[0])/2,A1[1]];
  s+=`<rect x="${(Am[0]-4).toFixed(1)}" y="${(Am[1]-84).toFixed(1)}" width="8" height="100" rx="3" class="v-body"/>`;
  s+=bar(O1[0],O1[1],A1[0],A1[1])+bar(O2[0],O2[1],A2[0],A2[1])+bar(A1[0]-8,A1[1],A2[0]+8,A2[1]);
  [O1,O2,A1,A2].forEach(p=>s+=piv(p[0],p[1]));
  const E=[Am[0],Am[1]-84]; s+=pt(E[0],E[1],"",0,0)+T(E[0]-10,E[1]+6,"E","v-lab","end");
  s+=T(O1[0]-10,O1[1]+4,"O1","v-lab s","end")+T(O2[0]+10,O2[1]+4,"O2","v-lab s")+T(A1[0]-10,A1[1]-8,"A1","v-lab s","end")+T(A2[0]+10,A2[1]-8,"A2","v-lab s");
  const m1=[(O1[0]+A1[0])/2,(O1[1]+A1[1])/2], m2=[(O2[0]+A2[0])/2,(O2[1]+A2[1])/2];
  s+=numLab(m1[0]-22,m1[1],"1")+numLab(m2[0]+22,m2[1],"2")+numLab(E[0]+22,E[1]+30,"3");
  return svg(250,s,"Essuie-glace à pantographe : bras 1 et 2 de même longueur, porte-balai 3");
}
/* grande roue et nacelles */
function fx_cine_granderoue(){
  const O=[200,122], R=80, yg=236;
  let s=ground(40,360,yg)+L(O[0],O[1],122,yg,"v-ink")+L(O[0],O[1],278,yg,"v-ink");
  s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="v-wheel"/>`;
  let lab="";
  for(let k=0;k<8;k++){ const a=22.5+45*k, p=pol(O,R,a); s+=L(O[0],O[1],p[0],p[1],"v-thin");
    const hi=k===7; s+=L(p[0],p[1],p[0],p[1]+8,"v-ink")+`<rect x="${(p[0]-12).toFixed(1)}" y="${(p[1]+8).toFixed(1)}" width="24" height="18" rx="4" class="${hi?"v-block":"v-box"}"/>`+piv(p[0],p[1]);
    if(hi) lab=`<circle cx="${(p[0]+8).toFixed(1)}" cy="${(p[1]+26).toFixed(1)}" r="3.5" class="v-dot"/>`+T(p[0]+20,p[1]+34,"N","v-lab c")+numLab(p[0]+36,p[1]+10,"2"); }
  s+=lab+piv(O[0],O[1])+T(O[0]+10,O[1]-8,"O","v-lab s")+numLab(pol(O,R*0.55,112)[0],pol(O,R*0.55,112)[1],"1");
  s+=arcP(O,R+14,60,120,"v-n","a")+T(O[0]-66,O[1]-R-10,"rotation","v-cap","end")+T(300,yg+2-8,"sol : bâti 0","v-cap");
  return svg(250,s,"Grande roue 1 et nacelles suspendues, nacelle 2 et son point N");
}

/* ===== figures ajoutées : cinématique (préfixe f2_cin_) ===== */
/* texte avec indice : f2_cin_sub("ω", "avant") */
const f2_cin_sub=(b,i,r)=>`${b}<tspan dy="4" font-size="10.5">${i}</tspan><tspan dy="-4">${r||""}</tspan>`;
/* flèche de rotation autour d'un arbre horizontal vu de côté, centrée en (x, y) */
const f2_cin_rotArbre=(x,y,ry)=>`<path d="M${x-3} ${y-ry} A${(ry*0.4).toFixed(1)} ${ry} 0 1 1 ${x-8} ${y+ry-2}" class="v-n" marker-end="url(#m-a)"/>`;
/* cote horizontale, texte au-dessus (classe au choix : grandeur cherchée en orange) */
const f2_cin_cote=(x1,x2,y,t,c)=>`<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((x1+x2)/2,y-6,t,c||"v-lab s","middle");
/* flèche à deux pointes */
const f2_cin_dbl=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="v-n" marker-start="url(#m-a)" marker-end="url(#m-a)"/>`;
/* repère d'un objet : texte et trait de rappel vers le point visé */
const f2_cin_rep=(x,y,px,py,t,a)=>L(x+(a==="end"?4:-4),y-4,px,py,"v-thin")+T(x,y,t,"v-cap",a||"start");
/* pièce rectangulaire de p à q, demi-épaisseur w */
const f2_cin_slab=(p,q,w)=>{ const d=Math.hypot(q[0]-p[0],q[1]-p[1]), n=[-(q[1]-p[1])/d*w,(q[0]-p[0])/d*w]; return `<polygon points="${P2([p[0]+n[0],p[1]+n[1]])} ${P2([q[0]+n[0],q[1]+n[1]])} ${P2([q[0]-n[0],q[1]-n[1]])} ${P2([p[0]-n[0],p[1]-n[1]])}" class="v-block"/>`; };
/* roue de vélo vue de côté : pneu, jante, rayons */
function f2_cin_roueVelo(c,r){
  let s=`<circle cx="${c[0]}" cy="${c[1]}" r="${r}" class="v-wheel"/><circle cx="${c[0]}" cy="${c[1]}" r="${r-6}" class="v-thin"/>`;
  for(let a=0;a<360;a+=45){ const p=pol(c,4,a), q=pol(c,r-6,a); s+=L(p[0],p[1],q[0],q[1],"v-thin"); }
  return s+`<circle cx="${c[0]}" cy="${c[1]}" r="4" class="v-box"/>`; }
/* vélo et cycliste, sol en y = 238 (même dessin que l'ensemble isolé des actions mécaniques) */
function f2_cin_veloDessin(){
  const B=[88,192], A=[300,192], C=[180,198], S=[156,118], H=[268,112];
  let s=f2_cin_roueVelo(B,46)+f2_cin_roueVelo(A,46);
  s+=L(B[0],B[1],C[0],C[1])+L(C[0],C[1],S[0],S[1])+L(S[0],S[1],B[0],B[1])+L(S[0],S[1],H[0],H[1])+L(C[0],C[1],H[0],H[1])+L(H[0],H[1],A[0],A[1]);
  s+=L(S[0]-14,S[1]-5,S[0]+14,S[1]-5)+L(H[0],H[1],H[0]+4,H[1]-14)+L(H[0]-6,H[1]-14,H[0]+16,H[1]-14);
  s+=`<circle cx="${C[0]}" cy="${C[1]}" r="12" class="v-thin"/>`+L(C[0],C[1],192,214)+`<rect x="183" y="212" width="18" height="5" rx="2" class="v-box"/>`;
  s+=fxa_limb([[164,112],[214,150],[194,210]],9)+fxa_limb([[164,112],[206,68]],12)+`<circle cx="214" cy="52" r="12" class="v-body"/>`+fxa_limb([[206,70],[236,90],[264,98]],7);
  return s; }
/* navette autonome vue de côté (avant à droite), arrière en x, sol en yg ; g : position fantôme (pointillés) */
function f2_cin_navette(x,yg,g){
  const c=g?"v-dash":"v-body", w=g?"v-dash":"v-wheel";
  let s=`<path d="M${x} ${yg-14} L${x} ${yg-56} Q${x} ${yg-64} ${x+8} ${yg-64} L${x+84} ${yg-64} Q${x+96} ${yg-64} ${x+98} ${yg-50} L${x+100} ${yg-14} Z" class="${c}"/>`;
  s+=`<rect x="${x+42}" y="${yg-72}" width="16" height="8" rx="3" class="${g?"v-dash":"v-box"}"/>`;
  if(!g) s+=`<rect x="${x+8}" y="${yg-56}" width="26" height="20" rx="2" class="v-box"/><rect x="${x+38}" y="${yg-56}" width="26" height="20" rx="2" class="v-box"/><rect x="${x+68}" y="${yg-56}" width="24" height="20" rx="2" class="v-box"/>`;
  return s+`<circle cx="${x+22}" cy="${yg-11}" r="11" class="${w}"/><circle cx="${x+78}" cy="${yg-11}" r="11" class="${w}"/>`; }

/* objets courants : leur mouvement est à reconnaître (k = rang dans la table OBJ) */
function f2_cin_objet(k){
  let s="", h=214, alt="";
  if(k===0){ /* cabine d'ascenseur dans sa cage */
    s+=wall(110,12,204); for(let y=24;y<=204;y+=14) s+=L(290,y,300,y-10,"v-hatch"); s+=L(290,12,290,204)+ground(110,290,204);
    s+=L(126,12,126,204,"v-ink")+L(274,12,274,204,"v-ink")+`<rect x="180" y="12" width="40" height="14" class="v-box"/>`+L(200,26,200,70);
    s+=`<rect x="134" y="70" width="132" height="104" rx="3" class="v-block"/><rect x="158" y="86" width="84" height="88" class="v-box"/>`+L(200,86,200,174,"v-thin");
    [[126,76],[126,156],[266,76],[266,156]].forEach(p=>s+=`<rect x="${p[0]}" y="${p[1]}" width="8" height="14" class="v-box"/>`);
    s+=f2_cin_dbl(326,160,326,84)+f2_cin_rep(318,48,268,74,"cabine","start")+T(300,226,"cage (guides verticaux)","v-cap","end");
    h=234; alt="Cabine d'ascenseur guidée par les rails verticaux de la cage"; }
  else if(k===1){ /* tiroir et meuble */
    s+=ground(20,380,184)+`<rect x="30" y="34" width="212" height="12" rx="2" class="v-body"/><rect x="40" y="46" width="192" height="130" class="v-box"/>`+L(48,176,48,184)+L(224,176,224,184);
    s+=L(48,136,232,136,"v-thin")+`<rect x="150" y="70" width="168" height="60" class="v-block"/><rect x="318" y="62" width="12" height="76" rx="2" class="v-body"/><rect x="330" y="92" width="8" height="16" rx="2" class="v-box"/>`;
    s+=f2_cin_dbl(262,48,340,48)+T(96,104,"meuble","v-cap","middle")+T(284,104,"tiroir","v-cap","middle")+T(150,154,"glissières","v-cap","middle");
    h=196; alt="Tiroir à moitié sorti d'un meuble, guidé par des glissières"; }
  else if(k===2){ /* plateau d'une imprimante 3D */
    s+=ground(20,380,206)+`<rect x="40" y="176" width="320" height="14" rx="2" class="v-body"/>`+L(52,190,52,206)+L(348,190,348,206);
    s+=`<rect x="192" y="22" width="16" height="154" class="v-body"/><rect x="176" y="70" width="48" height="30" rx="3" class="v-box"/>`+`<path d="M194 100 L206 100 L200 112 Z" class="v-box"/>`;
    s+=L(60,168,340,168,"v-ink")+`<rect x="110" y="152" width="180" height="12" rx="2" class="v-block"/><rect x="186" y="128" width="30" height="24" class="v-box"/>`;
    s+=f2_cin_dbl(240,140,322,140)+f2_cin_rep(108,116,140,152,"plateau","end")+f2_cin_rep(284,56,222,80,"tête d'impression","start")+T(56,234,"bâti de l'imprimante","v-cap");
    h=242; alt="Imprimante 3D vue de côté : le plateau avance et recule sous la tête d'impression"; }
  else if(k===3){ /* vantail de porte, vu de dessus */
    const O=[112,150], E=pol(O,150,52);
    s+=hatchBox(20,150,92,26)+hatchBox(290,150,90,26)+L(O[0],O[1],288,O[1],"v-dash");
    s+=f2_cin_slab(O,E,5)+piv(O[0],O[1])+arcP(O,128,8,44,"v-n","a");
    s+=T(O[0]-6,O[1]-10,"gonds","v-cap","end")+T(E[0]+10,E[1]+6,"vantail","v-cap")+T(200,198,"mur (vue de dessus)","v-cap","middle")+T(284,166,"porte fermée","v-cap","end");
    h=210; alt="Porte vue de dessus : le vantail est articulé sur le mur par ses gonds"; }
  else if(k===4){ /* rotor et stator */
    const C=[170,112];
    s+=ground(60,280,212)+`<rect x="96" y="190" width="148" height="22" rx="3" class="v-box"/>`+`<circle cx="${C[0]}" cy="${C[1]}" r="92" class="v-body"/><circle cx="${C[0]}" cy="${C[1]}" r="62" class="v-box"/>`;
    for(let a=0;a<360;a+=30){ const p=pol(C,62,a), q=pol(C,78,a); s+=L(p[0],p[1],q[0],q[1],"v-thin"); }
    s+=`<circle cx="${C[0]}" cy="${C[1]}" r="52" class="v-block"/>`; for(let a=22.5;a<360;a+=45){ const p=pol(C,40,a); s+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" class="v-thin"/>`; }
    s+=`<circle cx="${C[0]}" cy="${C[1]}" r="12" class="v-box"/>`+piv(C[0],C[1])+arcP(C,28,150,30,"v-n","a");
    s+=f2_cin_rep(302,40,232,52,"stator","start")+f2_cin_rep(302,112,214,126,"rotor","start")+T(276,206,"moteur vu en coupe","v-cap");
    h=224; alt="Moteur électrique vu en coupe : rotor au centre, stator autour"; }
  else if(k===5){ /* benne de camion qui bascule */
    const P=[334,150];
    s+=ground(14,386,198)+`<rect x="24" y="96" width="70" height="56" rx="8" class="v-body"/><rect x="34" y="104" width="34" height="22" rx="3" class="v-box"/>`;
    s+=`<rect x="24" y="150" width="318" height="14" rx="2" class="v-body"/>`+`<circle cx="76" cy="178" r="20" class="v-wheel"/><circle cx="290" cy="178" r="20" class="v-wheel"/>`;
    s+=bar(206,150,240,116)+`<g transform="rotate(20 ${P[0]} ${P[1]})"><rect x="114" y="100" width="220" height="50" rx="2" class="v-block"/></g>`+piv(P[0],P[1]);
    s+=arcP(P,226,184,166,"v-n","a")+f2_cin_rep(122,50,172,66,"benne","end")+f2_cin_rep(322,195,332,156,"articulation","start")+f2_cin_rep(166,190,166,164,"châssis","end");
    h=208; alt="Camion benne : la benne bascule autour de l'articulation arrière du châssis"; }
  else if(k===6) return fx_cine_granderoue();
  else { /* vélo : roue par rapport à la route, ou roue avant par rapport à la fourche */
    s+=ground(20,380,238)+f2_cin_veloDessin();
    if(k===7){ s+=L(292,24,364,24,"v-f","f")+T(328,40,"sens de marche","v-cap","middle")+f2_cin_rep(360,140,330,160,"roue","start")+T(380,258,"route","v-cap","end"); alt="Vélo qui roule en ligne droite sur la route"; }
    else { s+=f2_cin_rep(332,92,282,140,"fourche","start")+f2_cin_rep(334,116,328,158,"roue avant","start"); alt="Roue avant d'un vélo montée dans la fourche"; }
    h=262; }
  return svg(h,s,alt);
}
/* définitions sur un objet : 0 colis déplacé en translation, 1 barrière en rotation, 2 nacelle en translation circulaire */
function f2_cin_def(v){
  let s="";
  if(v===0){ const p0=[86,178], p1=[200,90], p2=[314,168], B=t=>[(1-t)*(1-t)*p0[0]+2*t*(1-t)*200+t*t*p2[0],(1-t)*(1-t)*p0[1]+2*t*(1-t)*2+t*t*p2[1]];
    s+=`<rect x="20" y="198" width="132" height="12" rx="6" class="v-box"/><rect x="270" y="188" width="96" height="12" class="v-body"/>`+L(282,200,282,214)+L(354,200,354,214)+ground(10,390,214);
    s+=`<path d="M${p0[0]} ${p0[1]} Q200 2 ${p2[0]} ${p2[1]}" class="v-dash"/>`;
    [0,0.5,1].forEach((t,i)=>{ const c=B(t); s+=`<rect x="${(c[0]-30).toFixed(1)}" y="${(c[1]-20).toFixed(1)}" width="60" height="40" rx="2" class="${i===2?"v-block":"v-box"}"/>`+L(c[0]-30,c[1]-20,c[0]+30,c[1]-20,"v-n")+pt(c[0]-30,c[1]-20,"")+pt(c[0]+30,c[1]-20,"");
      s+=T(c[0]-34,c[1]-24,"A","v-lab s","end")+T(c[0]+34,c[1]-24,"B","v-lab s")+numLab(c[0],c[1]+4,String(i+1)); });
    s+=T(86,240,"tapis roulant","v-cap","middle")+T(318,240,"palette","v-cap","middle");
    return svg(248,s,"Colis déplacé par un robot sans tourner : trois positions successives, segment AB marqué"); }
  if(v===1){ const O=[66,172], c=pol(O,250,34), a=pol(O,125,34);
    s+=ground(14,386,226)+`<rect x="48" y="${O[1]-14}" width="36" height="${226-O[1]+14}" rx="3" class="v-box"/>`;
    s+=L(O[0],O[1],O[0]+258,O[1],"v-dash")+pt(O[0]+125,O[1],"")+pt(O[0]+250,O[1],"")+T(O[0]+258,O[1]+20,"barrière fermée","v-cap","end");
    s+=bar(O[0],O[1],c[0],c[1])+piv(O[0],O[1])+pt(a[0],a[1],"")+pt(c[0],c[1],"");
    s+=T(a[0]-8,a[1]-10,"A","v-lab","end")+T(c[0]-8,c[1]-10,"B","v-lab","end")+T(O[0],O[1]-22,"O","v-lab","middle")+arcP(O,80,4,30,"v-n","a");
    return svg(236,s,"Barrière levante articulée en O : position fermée en pointillés, position en cours d'ouverture"); }
  const O=[200,120], R=84;
  s+=ground(60,340,236)+L(O[0],O[1],136,236)+L(O[0],O[1],264,236)+`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="v-wheel"/>`;
  for(let a=0;a<360;a+=45) { const p=pol(O,R,a); s+=L(O[0],O[1],p[0],p[1],"v-thin"); }
  [160,90,20].forEach((a,i)=>{ const p=pol(O,R,a); s+=L(p[0],p[1],p[0],p[1]+10)+`<rect x="${(p[0]-15).toFixed(1)}" y="${(p[1]+10).toFixed(1)}" width="30" height="22" rx="4" class="v-block"/>`+piv(p[0],p[1])+numLab(p[0]+(a<90?28:-28),p[1]+20,String(i+1));
    if(i===0) s+=T(p[0]-8,p[1]-6,"A","v-lab s","end")+pt(p[0],p[1]+32,"")+T(p[0]-8,p[1]+46,"N","v-lab s","end"); });
  s+=piv(O[0],O[1])+T(O[0]+22,O[1]-6,"O","v-lab s")+arcP(O,R+16,62,118,"v-n","a")+T(330,226,"sol","v-cap");
  return svg(248,s,"Grande roue : une nacelle qui reste verticale, montrée en trois positions ; points A et N de la nacelle");
}
/* moteur électrique vu de côté ; o.N : fréquence de rotation (texte) ; o.q : grandeur cherchée */
function f2_cin_moteur(o){
  let s=`<rect x="40" y="66" width="176" height="90" rx="12" class="v-body"/>`;
  for(let x=64;x<=196;x+=22) s+=L(x,76,x,146,"v-thin");
  s+=`<rect x="26" y="78" width="16" height="66" rx="4" class="v-box"/><rect x="214" y="58" width="16" height="106" rx="3" class="v-box"/><rect x="230" y="104" width="104" height="14" rx="2" class="v-box"/>`;
  s+=`<path d="M26 111 Q8 116 10 150 L10 186" class="v-ink"/>`+f2_cin_rotArbre(300,111,30);
  s+=T(300,48,o.N,"v-lab a s","middle")+T(300,174,o.q,"v-lab c","middle")+T(128,180,"moteur","v-cap","middle");
  return svg(192,s,"Moteur électrique vu de côté : son arbre tourne à la fréquence de rotation N");
}
/* motoréducteur, capteur de vitesse sur l'arbre de sortie et afficheur ; o.w : valeur affichée */
function f2_cin_capteur(o){
  let s=`<rect x="16" y="102" width="118" height="62" rx="10" class="v-body"/>`+T(75,139,"M","v-lab","middle");
  s+=`<rect x="134" y="90" width="78" height="86" rx="4" class="v-block"/>`+T(173,137,"réducteur","v-cap","middle");
  s+=`<rect x="212" y="126" width="130" height="14" rx="2" class="v-box"/><rect x="252" y="100" width="8" height="66" rx="3" class="v-box"/><rect x="244" y="90" width="24" height="16" rx="3" class="v-block"/>`+L(256,90,256,72);
  s+=`<rect x="196" y="18" width="194" height="54" rx="6" class="v-box"/>`+T(293,38,"afficheur du capteur","v-cap","middle")+T(293,61,`ω = ${o.w} rad/s`,"v-lab s","middle");
  s+=f2_cin_rotArbre(316,133,28)+T(316,194,"N = ? tr/min","v-lab c","middle");
  return svg(204,s,"Motoréducteur : un capteur de vitesse monté sur l'arbre de sortie affiche la vitesse angulaire");
}
/* mouvement rectiligne uniforme : départ et position atteinte (pointillés) ; o.k : 0 colis sur un tapis, 1 robot de nettoyage, 2 chariot filoguidé */
function f2_cin_mru(o){
  const k=o.k, xs=94, xe=304, yg=k===0?148:160;
  const obj=(cx,g)=>{ const c=g?"v-dash":"v-block", b=g?"v-dash":"v-body", w=g?"v-dash":"v-wheel";
    if(k===0) return `<rect x="${cx-30}" y="${yg-46}" width="60" height="46" rx="2" class="${c}"/>`+(g?"":`<rect x="${cx-7}" y="${yg-46}" width="14" height="46" class="v-box"/>`);
    if(k===1) return `<rect x="${cx-42}" y="${yg-30}" width="84" height="22" rx="11" class="${b}"/>`+(g?"":L(cx-36,yg-19,cx+36,yg-19,"v-thin")+`<rect x="${cx-8}" y="${yg-35}" width="16" height="5" rx="2" class="v-box"/>`)+`<circle cx="${cx-22}" cy="${yg-5}" r="5" class="${w}"/><circle cx="${cx+22}" cy="${yg-5}" r="5" class="${w}"/>`;
    return `<rect x="${cx-34}" y="${yg-64}" width="58" height="32" rx="2" class="${c}"/><rect x="${cx-46}" y="${yg-32}" width="92" height="16" rx="3" class="${b}"/><rect x="${cx+30}" y="${yg-44}" width="10" height="12" rx="2" class="${b}"/>`+`<circle cx="${cx-30}" cy="${yg-8}" r="8" class="${w}"/><circle cx="${cx+30}" cy="${yg-8}" r="8" class="${w}"/>`; };
  const top=yg-[46,35,64][k], yv=Math.round((top+yg)/2)-2, ycote=k===0?226:190;
  let s=k===0?`<rect x="14" y="${yg}" width="372" height="14" rx="7" class="v-box"/><circle cx="21" cy="${yg+7}" r="5" class="v-wheel"/><circle cx="379" cy="${yg+7}" r="5" class="v-wheel"/>`+L(56,yg+14,56,196)+L(344,yg+14,344,196)+ground(20,380,196)+T(200,186,"tapis de convoyage","v-cap","middle"):ground(20,380,yg);
  s+=obj(xs,0)+obj(xe,1)+T(xs,top-10,"t = 0 s","v-lab s","middle")+T(xe,top-10,`t = ${o.t} s`,"v-lab s","middle");
  s+=L(150,yv,246,yv,"v-f","f")+T(198,yv-9,`v = ${o.v} m/s`,"v-lab s","middle");
  s+=L(xs,yg+2,xs,ycote+4,"v-dash")+L(xe,yg+2,xe,ycote+4,"v-dash")+f2_cin_cote(xs,xe,ycote,"d = ?","v-lab c");
  return svg(ycote+10,s,["Colis posé sur un tapis de convoyage","Robot de nettoyage","Chariot filoguidé"][k]+" : position au départ et position atteinte, distance parcourue cherchée");
}
/* roue d'un véhicule qui roule sans glisser ; textes o.D, o.R (facultatif), o.w, o.v */
function f2_cin_roueV(o){
  const O=[200,150], R=80, yg=O[1]+R, xd=O[0]-R-22;
  let s=ground(24,376,yg)+`<rect x="100" y="26" width="200" height="30" rx="7" class="v-body"/>`+bar(O[0],56,O[0],O[1]);
  s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="v-wheel"/><circle cx="${O[0]}" cy="${O[1]}" r="${R-8}" class="v-thin"/>`;
  for(let a=0;a<360;a+=60){ const p=pol(O,12,a), q=pol(O,R-8,a); s+=L(p[0],p[1],q[0],q[1],"v-dash"); }
  s+=piv(O[0],O[1])+T(O[0]+16,O[1]-10,"O","v-lab s")+pt(O[0],yg,"")+T(O[0]+8,yg-7,"I","v-lab s");
  if(o.R) s+=`<line x1="${O[0]}" y1="${O[1]+6}" x2="${O[0]}" y2="${yg}" class="v-cote" marker-end="url(#m-d)"/>`+T(O[0]-8,O[1]+48,o.R,"v-lab s","end");
  s+=L(O[0]-12,O[1]-R,xd-6,O[1]-R,"v-dash")+`<line x1="${xd}" y1="${O[1]-R}" x2="${xd}" y2="${yg}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(xd-6,O[1]+5,o.D,"v-lab s","end");
  s+=arcP(O,R+14,40,-20,"v-n","a")+T(O[0]+R+20,O[1]-20,o.w,"v-lab a s");
  s+=L(306,41,376,41,"v-t","c")+T(341,30,o.v,"v-lab c","middle");
  return svg(yg+14,s,"Roue de diamètre D qui roule sans glisser ; vitesse angulaire ω de la roue, vitesse v du véhicule");
}
/* roue qui roule : position de départ et position d'arrivée (pointillés) ; o.D (mm), o.d (m) */
function f2_cin_tours(o){
  const yg=196, r=50, A=[78,yg-r], B=[322,yg-r];
  let s=ground(20,380,yg)+f2_cin_roueVelo(A,r)+`<circle cx="${B[0]}" cy="${B[1]}" r="${r}" class="v-dash"/><circle cx="${B[0]}" cy="${B[1]}" r="4" class="v-dash"/>`;
  s+=L(A[0]+r+14,A[1],B[0]-r-16,A[1],"v-dash","k")+arcP(A,r+12,58,4,"v-n","a")+T(212,A[1]-12,"n = ? tours","v-lab c","middle");
  s+=L(A[0]-r,A[1]-4,A[0]-r,A[1]-r-18,"v-dash")+L(A[0]+r,A[1]-4,A[0]+r,A[1]-r-18,"v-dash")+f2_cin_cote(A[0]-r,A[0]+r,A[1]-r-12,`D = ${o.D} mm`);
  s+=L(A[0],yg+2,A[0],yg+38,"v-dash")+L(B[0],yg+2,B[0],yg+38,"v-dash")+f2_cin_cote(A[0],B[0],yg+32,`d = ${nf(o.d,0)} m`);
  s+=T(A[0],yg+52,"départ","v-cap","middle")+T(B[0],yg+52,"arrivée","v-cap","middle");
  return svg(yg+58,s,"Roue de diamètre D qui roule sans glisser sur la distance d");
}
/* vélo : roue arrière à N tr/min, diamètre D ; vitesse cherchée */
function f2_cin_velo(o){
  let s=ground(20,380,238)+f2_cin_veloDessin();
  s+=arcP([88,192],58,168,108,"v-n","a")+T(16,124,`N = ${o.N} tr/min`,"v-lab a s");
  s+=L(308,146,368,146,"v-dash")+`<line x1="362" y1="146" x2="362" y2="238" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(304,134,`D = ${o.D} mm`,"v-lab s");
  s+=L(296,30,366,30,"v-t","c")+T(331,20,"v = ? km/h","v-lab c","middle");
  return svg(250,s,"Vélo : la roue arrière, de diamètre D, tourne à N tr/min ; vitesse du vélo cherchée");
}
/* trottinette : vitesse donnée, diamètre des roues, fréquence de rotation cherchée */
function f2_cin_trott(o){
  const yg=222, Bw=[70,202], Aw=[256,202];
  let s=ground(16,384,yg)+`<circle cx="${Bw[0]}" cy="${Bw[1]}" r="20" class="v-wheel"/><circle cx="${Aw[0]}" cy="${Aw[1]}" r="20" class="v-wheel"/>`+piv(Bw[0],Bw[1])+piv(Aw[0],Aw[1]);
  s+=`<rect x="64" y="184" width="168" height="9" rx="3" class="v-body"/>`+`<path d="M${Bw[0]-24} ${Bw[1]-6} A26 26 0 0 1 ${Bw[0]+20} ${Bw[1]-18}" class="v-ink"/>`;
  s+=`<line x1="${Aw[0]}" y1="${Aw[1]}" x2="240" y2="62" class="v-ink" style="stroke-width:4"/><line x1="224" y1="62" x2="256" y2="62" class="v-ink" style="stroke-width:4"/>`+L(232,184,247,150);
  s+=fxa_limb([[166,112],[150,148],[138,184]],9)+fxa_limb([[166,112],[186,148],[188,184]],9)+fxa_limb([[166,112],[184,68]],12)+`<circle cx="190" cy="52" r="11" class="v-body"/>`+fxa_limb([[184,70],[212,78],[230,66]],7);
  s+=arcP(Bw,32,165,100,"v-n","a")+T(30,158,"N = ?","v-lab c","middle");
  s+=L(Aw[0]+4,182,296,182,"v-dash")+`<line x1="290" y1="182" x2="290" y2="${yg}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(296,206,`D = ${o.D} mm`,"v-lab s");
  s+=L(296,30,366,30,"v-f","f")+T(331,20,`v = ${o.v} km/h`,"v-lab s","middle");
  return svg(232,s,"Trottinette roulant sans glisser à la vitesse v sur des roues de diamètre D");
}
/* véhicule autonome qui démarre : départ arrêté, accélération a, vitesse atteinte ; o.ask = "t" ou "x" */
function f2_cin_demarrage(o){
  const yg=168; let s=ground(14,386,yg)+f2_cin_navette(20,yg,0)+f2_cin_navette(276,yg,1);
  s+=T(70,84,"v = 0","v-lab s","middle")+T(326,84,`v = ${o.v} km/h`,"v-lab s","middle");
  if(o.ask==="t") s+=T(70,64,"t = 0","v-lab s","middle")+T(326,64,"t = ?","v-lab c","middle");
  s+=L(136,128,252,128,"v-f","f")+T(194,118,`a = ${o.a} m/s²`,"v-lab s","middle");
  if(o.ask==="x") s+=L(120,yg-12,120,yg+32,"v-dash")+L(376,yg-12,376,yg+32,"v-dash")+f2_cin_cote(120,376,yg+28,"x = ?","v-lab c");
  return svg(o.ask==="x"?yg+38:yg+16,s,"Véhicule autonome qui démarre arrêté avec une accélération constante jusqu'à la vitesse v");
}
/* drone de livraison : du dépôt au client en ligne droite */
function f2_cin_livraison(o){
  const yg=196, dc=[150,100];
  let s=ground(10,390,yg)+`<path d="M18 ${yg} L18 ${yg-46} L58 ${yg-70} L98 ${yg-46} L98 ${yg} Z" class="v-body"/><rect x="44" y="${yg-28}" width="28" height="28" class="v-box"/>`+T(58,yg-34,"dépôt","v-cap","middle");
  s+=`<path d="M308 ${yg} L308 ${yg-44} L342 ${yg-72} L376 ${yg-44} L376 ${yg} Z" class="v-body"/><rect x="352" y="${yg-26}" width="16" height="26" class="v-box"/>`+T(342,yg-34,"client","v-cap","middle");
  s+=L(58,dc[1],342,dc[1],"v-dash");
  s+=`<ellipse cx="${dc[0]-30}" cy="${dc[1]-14}" rx="16" ry="3" class="v-box"/><ellipse cx="${dc[0]+30}" cy="${dc[1]-14}" rx="16" ry="3" class="v-box"/>`+L(dc[0]-30,dc[1]-11,dc[0]-30,dc[1]-4)+L(dc[0]+30,dc[1]-11,dc[0]+30,dc[1]-4)+L(dc[0]-30,dc[1]-4,dc[0]+30,dc[1]-4);
  s+=`<rect x="${dc[0]-16}" y="${dc[1]-8}" width="32" height="14" rx="4" class="v-body"/>`+L(dc[0]-7,dc[1]+6,dc[0]-7,dc[1]+14,"v-thin")+L(dc[0]+7,dc[1]+6,dc[0]+7,dc[1]+14,"v-thin")+`<rect x="${dc[0]-11}" y="${dc[1]+14}" width="22" height="16" rx="1" class="v-block"/>`;
  s+=L(192,74,262,74,"v-f","f")+T(227,64,`v = ${o.v} km/h`,"v-lab s","middle")+T(58,90,"t = 0","v-lab s","middle")+T(342,90,"t = ?","v-lab c","middle");
  s+=L(58,yg+2,58,yg+36,"v-dash")+L(342,yg+2,342,yg+36,"v-dash")+f2_cin_cote(58,342,yg+30,`d = ${nf(o.d,1)} km`);
  return svg(yg+40,s,"Drone de livraison qui vole en ligne droite du dépôt jusqu'au client");
}
/* tapis roulant d'aéroport et voyageur qui marche dessus */
function f2_cin_tapis(o){
  const yb=150;
  let s=`<rect x="10" y="${yb+12}" width="380" height="20" rx="3" class="v-body"/><rect x="14" y="${yb}" width="372" height="12" rx="6" class="v-box"/>`+`<circle cx="21" cy="${yb+6}" r="4" class="v-wheel"/><circle cx="379" cy="${yb+6}" r="4" class="v-wheel"/>`+ground(10,390,yb+32);
  for(let x=120;x<=360;x+=40) s+=`<path d="M${x} ${yb+3} L${x+5} ${yb+6} L${x} ${yb+9}" class="v-thin"/>`;
  s+=`<rect x="22" y="112" width="24" height="34" rx="3" class="v-block"/><circle cx="27" cy="147" r="3" class="v-wheel"/><circle cx="41" cy="147" r="3" class="v-wheel"/>`+L(42,112,58,96,"v-ink");
  s+=fxa_limb([[80,104],[72,128],[62,yb]],8)+fxa_limb([[80,104],[94,126],[100,yb]],8)+fxa_limb([[80,104],[84,64]],11)+`<circle cx="86" cy="50" r="11" class="v-body"/>`+fxa_limb([[84,68],[70,86],[60,96]],6)+fxa_limb([[84,68],[98,84],[108,90]],6);
  s+=L(118,42,184,42,"v-t","c")+T(190,47,"V(voyageur/sol) = ?","v-lab c s");
  s+=L(118,84,168,84,"v-f","f")+T(174,89,`V(voyageur/tapis) = ${o.vm} m/s`,"v-lab s");
  s+=L(118,yb+22,168,yb+22,"v-f","f")+T(174,yb+27,`V(tapis/sol) = ${o.vt} m/s`,"v-lab s");
  s+=f2_cin_cote(14,386,yb+64,`L = ${o.L} m`);
  return svg(yb+72,s,"Voyageur qui marche sur un tapis roulant, dans le sens du tapis");
}
/* tracteur : petites roues avant, grandes roues arrière (diamètres en mm) */
function f2_cin_tracteur(o){
  const yg=226, R2=70, R1=Math.max(27,R2*o.D1/o.D2), B=[118,yg-R2], A=[322,yg-R1];
  let s=ground(14,386,yg)+arcP(B,80,166,14,"v-ink");
  s+=`<rect x="176" y="112" width="182" height="38" rx="6" class="v-body"/>`+L(348,118,348,144,"v-thin")+L(352,118,352,144,"v-thin")+`<line x1="214" y1="112" x2="214" y2="74" class="v-ink" style="stroke-width:5"/>`;
  s+=`<rect x="74" y="24" width="112" height="90" rx="6" class="v-block"/><rect x="88" y="36" width="84" height="44" rx="3" class="v-box"/>`+bar(A[0],150,A[0],A[1]);
  s+=`<circle cx="${B[0]}" cy="${B[1]}" r="${R2}" class="v-wheel"/><circle cx="${B[0]}" cy="${B[1]}" r="${R2-14}" class="v-thin"/><circle cx="${B[0]}" cy="${B[1]}" r="18" class="v-box"/>`+piv(B[0],B[1]);
  s+=`<circle cx="${A[0]}" cy="${A[1].toFixed(1)}" r="${R1.toFixed(1)}" class="v-wheel"/><circle cx="${A[0]}" cy="${A[1].toFixed(1)}" r="${(R1-9).toFixed(1)}" class="v-thin"/>`+piv(A[0],A[1]);
  s+=arcP(B,R2+10,24,-36,"v-n","a")+arcP(A,R1+10,214,156,"v-n","a")+T(B[0]+R2+16,B[1]+16,f2_cin_sub("ω","arrière"),"v-lab a s");
  s+=T(A[0]-R1-16,A[1]+16,f2_cin_sub("ω","avant"),"v-lab a s","end");
  s+=L(296,40,366,40,"v-f","f")+T(331,30,"v","v-lab","middle");
  s+=T(B[0],yg+28,f2_cin_sub("D","arrière",` = ${nf(o.D2,0)} mm`),"v-lab s","middle")+T(A[0],yg+28,f2_cin_sub("D","avant",` = ${nf(o.D1,0)} mm`),"v-lab s","middle");
  return svg(yg+36,s,"Tracteur : petites roues avant et grandes roues arrière, qui roulent toutes sans glisser");
}
/* ascenseur : course d et loi de vitesse en trapèze (allure) */
function f2_cin_ascenseur(o){
  let s=wall(40,12,252); for(let y=24;y<=252;y+=14) s+=L(150,y,160,y-10,"v-hatch"); s+=L(150,12,150,252)+ground(40,150,252);
  s+=`<rect x="76" y="12" width="38" height="12" class="v-box"/>`+L(95,24,95,192)+`<rect x="52" y="192" width="86" height="58" rx="3" class="v-block"/>`+L(95,200,95,250,"v-thin")+`<rect x="52" y="52" width="86" height="58" rx="3" class="v-dash"/>`;
  s+=L(140,250,180,250,"v-dash")+L(140,110,180,110,"v-dash")+`<line x1="172" y1="250" x2="172" y2="110" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(178,184,`d = ${o.d} m`,"v-lab s");
  const X0=244, Y0=214;
  s+=L(X0,Y0,392,Y0,"v-ink","k")+L(X0,Y0,X0,66,"v-ink","k")+`<polyline points="${X0},${Y0} ${X0+30},120 ${X0+100},120 ${X0+130},${Y0}" class="v-curve"/>`;
  s+=T(X0+65,110,`v max = ${o.v} m/s`,"v-lab s","middle")+T(X0+24,174,"a","v-lab s")+T(X0+104,174,"−a","v-lab s","end");
  s+=T(X0+6,72,"v (m/s)","v-cap")+T(392,206,"t","v-cap","end")+T(X0,Y0+18,"0","v-lab s","middle")+T(X0+130,Y0+18,"T = ?","v-lab c","middle");
  s+=T(184,114,"arrivée","v-cap")+T(184,246,"départ","v-cap");
  return svg(278,s,"Cabine d'ascenseur qui monte de d ; allure de la loi de vitesse en trapèze");
}
/* axe linéaire : chariot qui accélère puis freine ; o.a, o.v, o.cote (texte), o.q (cote cherchée) */
function f2_cin_axe(o){
  let s=`<rect x="14" y="150" width="372" height="14" rx="2" class="v-box"/>`+ground(14,386,176)+L(30,164,30,176)+L(370,164,370,176);
  s+=`<rect x="10" y="98" width="34" height="46" rx="4" class="v-body"/>`+T(27,126,"M","v-lab s","middle")+`<circle cx="52" cy="121" r="9" class="v-wheel"/><circle cx="364" cy="121" r="9" class="v-wheel"/>`+L(52,112,364,112,"v-ink")+L(52,130,364,130,"v-ink");
  s+=`<rect x="92" y="102" width="70" height="48" rx="3" class="v-block"/><rect x="274" y="102" width="70" height="48" rx="3" class="v-dash"/>`;
  s+=T(127,92,"départ (v = 0)","v-cap","middle")+T(309,92,"arrêt (v = 0)","v-cap","middle");
  s+=T(200,36,`a = ${o.a} m/s² (accélération et freinage)`,"v-lab s","middle")+T(200,60,`v max = ${o.v} m/s`,"v-lab s","middle");
  s+=L(127,166,127,212,"v-dash")+L(309,166,309,212,"v-dash")+f2_cin_cote(127,309,206,o.cote,o.q?"v-lab c":"v-lab s");
  return svg(218,s,"Axe linéaire : le chariot part à l'arrêt, accélère, puis freine jusqu'à l'arrêt");
}
/* robot en virage, vu de dessus ; o.R, o.e, o.v (textes) ; o.ask = "w" ou "ve" */
function f2_cin_virage(o){
  const C=[52,246], Rp=176, th=48, M=pol(C,Rp,th), u=[Math.cos(rad(th)),-Math.sin(rad(th))], t=[-Math.sin(rad(th)),-Math.cos(rad(th))];
  const P=(a,b)=>[M[0]+a*u[0]+b*t[0],M[1]+a*u[1]+b*t[1]], poly=pts=>`<polygon points="${pts.map(P2).join(" ")}" class="v-body"/>`;
  let s=arcP(C,Rp,2,66,"v-dash")+pt(C[0],C[1],"");
  const pR=pol(C,Rp,16); s+=`<line x1="${C[0]}" y1="${C[1]}" x2="${pR[0].toFixed(1)}" y2="${pR[1].toFixed(1)}" class="v-cote" marker-end="url(#m-d)"/>`+T((C[0]+pR[0])/2+6,(C[1]+pR[1])/2+20,`R = ${o.R}`,"v-lab s","middle");
  s+=poly([P(-26,-22),P(26,-22),P(26,24),P(-26,24)]);
  [[-38,1],[38,1]].forEach(([a])=>{ s+=`<polygon points="${[P(a-5,-14),P(a+5,-14),P(a+5,14),P(a-5,14)].map(P2).join(" ")}" class="v-wheel"/>`; });
  const rf=P(0,18); s+=`<circle cx="${rf[0].toFixed(1)}" cy="${rf[1].toFixed(1)}" r="4" class="v-box"/>`+pt(M[0],M[1],"");
  const ve=P(0,64); s+=vec(M,ve,"v-f","f")+T(ve[0]-10,ve[1]+6,`v = ${o.v}`,"v-lab s","end");
  const e1=P(-38,-34), e2=P(38,-34); s+=`<line x1="${e1[0].toFixed(1)}" y1="${e1[1].toFixed(1)}" x2="${e2[0].toFixed(1)}" y2="${e2[1].toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(P(48,-40)[0],P(48,-40)[1]+4,`e = ${o.e}`,"v-lab s");
  s+=arcP(C,46,14,76,"v-n","a")+T(pol(C,60,46)[0]+4,pol(C,60,46)[1]+4,o.ask==="w"?"ω = ?":"ω","v-lab a s");
  if(o.ask==="ve"){ const W=P(38,0), W2=P(38,70); s+=vec(W,W2,"v-t","c")+T(W2[0]+2,W2[1]-8,"v ext = ?","v-lab c","end"); }
  s+=T(C[0]+10,C[1]+18,"C : centre du virage","v-cap");
  return svg(270,s,"Robot à deux roues motrices en virage, vu de dessus, autour du centre C");
}
/* chaîne de transmission d'un robot : moteur, réducteur, roue ; textes o.Nm, o.r, o.D, o.v */
function f2_cin_robotTr(o){
  const yg=206, W=[308,156], r=50;
  let s=ground(14,386,yg)+`<rect x="44" y="94" width="196" height="14" rx="3" class="v-body"/>`+L(60,108,60,186)+`<circle cx="60" cy="196" r="10" class="v-wheel"/>`+T(60,232,"roue folle","v-cap","middle");
  s+=`<rect x="84" y="128" width="104" height="54" rx="9" class="v-body"/>`+T(136,160,"M","v-lab","middle")+L(110,108,110,128)+L(160,108,160,128);
  s+=`<rect x="192" y="122" width="60" height="68" rx="4" class="v-block"/>`+L(222,108,222,122)+`<rect x="188" y="151" width="4" height="10" class="v-box"/><rect x="252" y="150" width="${W[0]-252}" height="12" class="v-box"/>`+T(222,160,o.r,"v-smb","middle");
  s+=`<circle cx="${W[0]}" cy="${W[1]}" r="${r}" class="v-wheel"/><circle cx="${W[0]}" cy="${W[1]}" r="${r-9}" class="v-thin"/><circle cx="${W[0]}" cy="${W[1]}" r="10" class="v-box"/>`;
  s+=L(W[0]-r,W[1]-4,W[0]-r,92,"v-dash")+L(W[0]+r,W[1]-4,W[0]+r,92,"v-dash")+f2_cin_cote(W[0]-r,W[0]+r,96,o.D);
  s+=T(120,84,o.Nm,"v-lab s","middle");
  s+=L(290,36,360,36,"v-t","c")+T(325,26,o.v,"v-lab c","middle");
  return svg(240,s,"Robot : moteur, réducteur et roue motrice ; vitesse du robot cherchée");
}
/* distance d'arrêt d'un véhicule autonome ; o.mode : "d" (phases, distance cherchée) ou "obs" (obstacle) */
function f2_cin_freinage(o){
  const yg=150; let s=ground(10,390,yg)+f2_cin_navette(10,yg,0);
  for(let r=10;r<=26;r+=8) s+=arcP([112,yg-40],r,-30,30,"v-thin");
  s+=T(60,64,`v = ${o.v} km/h`,"v-lab s","middle");
  if(o.mode==="d"){ s+=f2_cin_navette(284,yg,1)+T(334,64,"v = 0","v-lab s","middle");
    s+=L(110,yg+2,110,yg+68,"v-dash")+L(222,yg+2,222,yg+38,"v-dash")+L(384,yg+2,384,yg+68,"v-dash");
    s+=f2_cin_cote(110,222,yg+32,`réaction : ${o.tr} s`,"v-cap")+f2_cin_cote(222,384,yg+32,`freinage : ${o.a} m/s²`,"v-cap")+f2_cin_cote(110,384,yg+62,"d = ?","v-lab c");
    return svg(yg+72,s,"Véhicule autonome : temps de réaction à vitesse constante, puis freinage jusqu'à l'arrêt"); }
  s+=`<path d="M340 ${yg} L372 ${yg} L360 ${yg-44} L352 ${yg-44} Z" class="v-block"/>`+L(345,yg-14,367,yg-14,"v-thin")+L(349,yg-28,363,yg-28,"v-thin")+T(356,yg-54,"obstacle","v-cap","middle");
  s+=L(110,yg+2,110,yg+38,"v-dash")+L(356,yg+2,356,yg+38,"v-dash")+f2_cin_cote(110,356,yg+32,`D = ${o.D} m`);
  return svg(yg+44,s,"Véhicule autonome et obstacle détecté devant lui");
}
/* drone et vent latéral, vu de dessus ; o.va, o.vw (m/s) ; o.ask = "v" ou "a" */
function f2_cin_vent(o){
  const O=[176,232], k=10, Ta=[O[0],O[1]-k*o.va], Tw=[O[0]+k*o.vw,O[1]], R=[Tw[0],Ta[1]];
  let s=L(40,92,40,44,"v-thin","k")+T(40,36,"N","v-lab s","middle")+L(40,92,88,92,"v-thin","k")+T(96,96,"E","v-lab s");
  for(let y=30;y<=58;y+=14) s+=L(300,y,348,y,"v-f","f"); s+=T(324,18,"vent d'ouest","v-cap","middle");
  s+=L(Ta[0],Ta[1],R[0],R[1],"v-dash")+L(Tw[0],Tw[1],R[0],R[1],"v-dash");
  s+=L(O[0]-15,O[1]-15,O[0]+15,O[1]+15,"v-ink")+L(O[0]-15,O[1]+15,O[0]+15,O[1]-15,"v-ink");
  [[-15,-15],[15,-15],[-15,15],[15,15]].forEach(d=>s+=`<circle cx="${O[0]+d[0]}" cy="${O[1]+d[1]}" r="7" class="v-box"/>`);
  s+=`<rect x="${O[0]-6}" y="${O[1]-6}" width="12" height="12" rx="2" class="v-body"/>`;
  s+=L(O[0],O[1],Ta[0],Ta[1],"v-f","f")+T(Ta[0]-8,(O[1]+Ta[1])/2,f2_cin_sub("V","drone/air",` = ${o.va} m/s`),"v-lab s","end");
  s+=L(O[0],O[1],Tw[0],Tw[1],"v-f","f")+T(Tw[0]+8,O[1]+5,f2_cin_sub("V","air/sol",` = ${o.vw} m/s`),"v-lab s");
  s+=L(O[0],O[1],R[0],R[1],"v-t","c")+T(R[0]+8,R[1]+4,f2_cin_sub("V","drone/sol",o.ask==="v"?" = ?":""),"v-lab c");
  if(o.ask==="a"){ const al=deg(Math.atan(o.vw/o.va)), ra=Math.min(64,0.55*k*o.va), q=pol(O,ra+14,90-al/2); s+=arcP(O,ra,90,90-al,"v-cote")+T(q[0],q[1]+5,"α","v-lab c","middle"); }
  return svg(256,s,"Drone vu de dessus : sa vitesse par rapport à l'air, la vitesse du vent, et sa vitesse par rapport au sol");
}

/* ===== tables ===== */
const LIA=[
  {n:"pivot d'axe (O, z)",a:"Seulement une force passant par le centre O, de direction inconnue a priori ; aucun moment autour de l'axe",e:"La rotation autour de z est libre : la pivot parfaite ne transmet aucun moment autour de z, seulement une force dont la droite d'action passe par O."},
  {n:"ponctuelle (sphère-plan) de normale y",a:"Seulement une force perpendiculaire au plan de contact, qui pousse le solide",e:"Sans frottement, l'action est portée par la normale au contact et ne peut que pousser : pas de composante tangentielle."},
  {n:"glissière de direction x",a:"Une force perpendiculaire à x et un moment ; aucune force selon x",e:"La translation selon x est libre : aucune force selon x. La rotation est bloquée : un moment peut être transmis."}
];
const OBJ=[
  ["La cabine d'un ascenseur par rapport à la cage",0,"La cabine glisse le long de guides verticaux sans changer d'orientation : translation rectiligne."],
  ["Le tiroir d'un meuble par rapport au meuble",0,"Le tiroir coulisse sur des glissières rectilignes sans tourner : translation rectiligne."],
  ["Le plateau (axe Y) d'une imprimante 3D par rapport au bâti",0,"Le plateau est guidé par des rails rectilignes : translation rectiligne."],
  ["Le vantail d'une porte par rapport au mur",3,"Le vantail tourne autour de l'axe fixe des gonds : rotation."],
  ["Le rotor d'un moteur électrique par rapport au stator",3,"Le rotor tourne autour de l'axe fixe des roulements : rotation."],
  ["La benne d'un camion qui bascule, par rapport au châssis",3,"La benne tourne autour de l'articulation arrière, fixe sur le châssis : rotation."],
  ["Une nacelle de grande roue, qui reste verticale, par rapport au sol",2,"La nacelle garde la même orientation et chacun de ses points décrit un cercle : translation circulaire."],
  ["La roue d'un vélo qui roule en ligne droite, par rapport à la route",4,"La roue tourne et avance : aucun point fixe, orientation variable. C'est un mouvement plan général."],
  ["La roue avant d'un vélo par rapport à la fourche",3,"Par rapport à la fourche, la roue tourne autour de son axe fixe : rotation."]
];

/* ======================================================================
   ACTIONS MÉCANIQUES
   ====================================================================== */
POOLS["meca-actions"]={
  count:{1:4,2:4,3:3},
  1:[
    /* poids */
    ()=>{ const [o,ms,k]=rnd([["d'un drone de prise de vue",[1.2,2.5,3.8],"drone"],["d'un robot tondeuse",[9,12,14.5],"tondeuse"],["d'un scooter électrique",[68,75,92],"scooter"],["d'une cabine d'ascenseur vide",[380,460,520],"ascenseur"],["d'une voiture électrique",[1350,1468,1720],"voiture"],["d'un colis",[0.8,3.2,6.5],"colis"]]), m=rnd(ms), P=m*g;
      return {fig:fxa_poids({k,m}),q:`Calcule le poids ${o} de masse ${nf(m,1)} kg (g = 9,81 m/s²).`,type:"num",ans:P,tolR:0.02,unit:"N",
        expl:`${F("P = m·g")} = ${nf(m,1)} × 9,81 = ${U(P,"N")}. Le poids est une force (en N) ; la masse (en kg) ne dépend pas du lieu.`}; },
    /* masse à partir d'un peson */
    ()=>{ const Fm=rnd([15,24,35,50,68,85,120]), m=Fm/g, k=Math.floor(Math.random()*4), o=["un colis","un sac de sable","une pièce moulée","un bidon"][k];
      return {fig:fxa_peson({F:Fm,k}),q:`On suspend ${o} à un peson (dynamomètre) : il indique ${Fm} N à l'équilibre. Quelle est la masse de l'objet (g = 9,81 m/s²) ?`,type:"num",ans:m,tolR:0.02,unit:"kg",
        expl:`À l'équilibre, le peson compense exactement le poids : P = ${Fm} N. ${F("m = P / g")} = ${Fm} / 9,81 = ${U(m,"kg")}.`}; },
    /* bilan : nombre d'actions extérieures (reprise) */
    ()=>{ const poids=Math.random()<0.5, xc=rnd([140,180,240,270]), n=poids?4:3;
      const m=mc(String(n),["2","3","4","5"].filter(x=>x!==String(n)));
      return {fig:sPoutre({xc,poids}),q:"On isole la poutre. Combien d'actions mécaniques extérieures s'exercent sur elle ?",type:"ch",...m,
        expl:`Appui en A, appui en B, effort F en C${poids?", et le poids de la poutre en G":""} : ${F(n)} actions. ${poids?"":"Le poids est négligé ici, on ne le compte pas."}`}; },
    /* appui ponctuel sans frottement : lire la bonne flèche */
    ()=>{ const a=rnd([22,26,30,34]), nums=shuffle([1,2,3,4]);
      return {fig:fx_act_galet({a,nums}),q:"Le galet est en appui ponctuel, sans frottement, sur le plan incliné. Quelle flèche peut représenter l'action du plan sur le galet ?",type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:nums[0]-1,
        expl:`Sans frottement, l'action d'un appui est ${F("perpendiculaire au plan de contact")} et dirigée vers le solide qu'elle pousse : flèche ${nums[0]}. La flèche ${nums[1]} est verticale, pas perpendiculaire au plan incliné ; la flèche ${nums[2]}, parallèle au plan, serait un frottement ; la flèche ${nums[3]} tirerait le galet vers le plan, ce qu'un appui ne peut pas faire.`}; },
    /* liaisons usuelles : action transmissible */
    ()=>{ const k=Math.floor(Math.random()*3), l=LIA[k];
      const m=mc(l.a,LIA.filter((_,i)=>i!==k).map(x=>x.a).concat(["Aucune action : une liaison parfaite ne transmet aucun effort"]));
      return {fig:fxa_liaison(k),ctx:"Problème plan (x, y). Liaison parfaite : sans frottement.",q:`Quelles actions mécaniques une liaison ${l.n} parfaite peut-elle transmettre ?`,type:"ch",...m,expl:l.e+" Une liaison parfaite supprime les frottements, pas les actions dans les directions bloquées."}; },
    /* vérin F = p·S (reprise) */
    ()=>{ const p=rnd([4,6,8,10]), D=rnd([25,32,40,50]), S=Math.PI*(D/1000)**2/4, Fv=p*1e5*S;
      return {fig:sVerin({p,D}),ctx:"1 bar = 10⁵ Pa. Surface du piston : S = π·D²/4.",q:`Quel effort F développe le vérin (pression ${p} bar, diamètre ${D} mm) ?`,type:"num",ans:Fv,tolR:0.02,unit:"N",
        expl:`S = π × ${nf(D/1000,3)}² / 4 = ${nf(S*1e4,2)} cm², soit ${nf(S,6)} m². ${F("F = p·S")} = ${nf(p*1e5,0)} × ${nf(S,6)} = ${U(Fv,"N")}.`}; },
    /* ressort F = k·x */
    ()=>{ const k=rnd([1.5,2,3.5,5,8,12]), x=rnd([8,12,15,20,25,30]), Fr=k*x, comp=Math.random()<0.5;
      return {fig:fxa_ressort({k,x,comp}),q:`Un ressort de raideur k = ${nf(k,1)} N/mm est ${comp?"comprimé":"étiré"} de ${x} mm par rapport à sa longueur à vide. Quel effort exerce-t-il à ses extrémités ?`,type:"num",ans:Fr,tolR:0.02,unit:"N",
        expl:`${F("F = k·x")} où x est la déformation par rapport à la longueur à vide : F = ${nf(k,1)} × ${x} = ${U(Fr,"N")}. Avec k en N/mm, x s'exprime en mm.`}; },
    /* signe du moment (reprise) */
    ()=>{ const side=rnd([1,-1]), up=Math.random()<0.5, pos=side*(up?1:-1)>0;
      return {fig:sRotation({side,up}),q:"Le sens trigonométrique est positif. Quel est le signe du moment de F par rapport à O ?",type:"ch",ch:["Positif","Négatif"],ok:pos?0:1,
        expl:`Seule, F ferait tourner la barre dans le sens ${pos?"trigonométrique (anti-horaire)":"horaire"} autour de O : moment ${pos?"positif":"négatif"}.`}; },
    /* bras de levier, moment nul : questions sur figure */
    ()=>{ if(Math.random()<0.5){ const fig=fxa_brasLevier({al:rnd([35,45,55]),mir:Math.random()<0.5});
        const m=mc("[OH]",["[OA]","[AH]","La longueur de la flèche F"]);
        return {fig,q:"La force F s'applique en A. Sur la figure, quel segment représente le bras de levier de F par rapport à O ?",type:"ch",...m,
          expl:`Le bras de levier est la distance de O à la droite d'action de F, mesurée perpendiculairement à celle-ci : c'est ${F("[OH]")}, d'où M = F·OH. [OA] ne conviendrait que si F était perpendiculaire à (OA) ; [AH] est la projection de OA sur la direction de F ; la longueur de la flèche représente l'intensité de F, pas une distance.`}; }
      const nums=shuffle([1,2,3,4]), fig=fxa_momentNul({beta:rnd([0,10,18]),mir:Math.random()<0.5,push:Math.random()<0.5,nums});
      return {fig,q:"La barre est articulée en O. Sur la figure, laquelle des quatre forces a un moment nul par rapport à O ?",type:"ch",ch:["F1","F2","F3","F4"],ok:nums[0]-1,
        expl:`F${nums[0]} est portée par la barre : sa droite d'action passe par O, son bras de levier est nul, donc ${F(`M = F${nums[0]} × 0 = 0`)}. F${nums[1]}, perpendiculaire à la barre, a au contraire le plus grand moment possible pour son point d'application ; F${nums[2]}, appliquée loin de O, et F${nums[3]}, de faible intensité, ont un bras de levier non nul : leur moment n'est pas nul.`}; },
    /* couple sur un pignon C = F·R */
    ()=>{ const Fv=rnd([400,600,800,1000]), R=rnd([0.035,0.04,0.05,0.06]), C=Fv*R;
      return {fig:fxa_pignon({F:Fv,R}),q:`La chaîne d'un vélo exerce un effort tangentiel F = ${nf(Fv,0)} N sur le pignon arrière, de rayon R = ${nf(R,3)} m. Quel couple reçoit la roue arrière ?`,type:"num",ans:C,tolR:0.02,unit:"N·m",
        expl:`L'effort est tangent au pignon : le bras de levier est le rayon. ${F("C = F·R")} = ${nf(Fv,0)} × ${nf(R,3)} = ${U(C,"N·m")}.`}; },
    /* action à distance */
    ()=>{ const v=Math.floor(Math.random()*3), [sys,w]=[["un vélo qui roule sur une route",["L'action de la route sur la roue avant","L'action du cycliste sur les pédales","L'action de l'air sur le cadre"]],["une caisse tirée par un câble sur le sol",["L'action du câble sur la caisse","L'action du sol sur la caisse","L'action d'un opérateur qui retient la caisse"]],["un drone en vol stationnaire",["L'action de l'air sur les hélices","L'action d'un colis accroché sous le drone","L'action de l'air sur le châssis"]]][v];
      const ok="Le poids (action de la Terre)", m=mc(ok,w), nums=[ok,...w].map(x=>m.ch.indexOf(x)+1);
      return {fig:fxa_distance({v,nums}),q:`Parmi ces actions exercées sur ${sys}, laquelle est une action à distance ? Sur la figure, chaque action porte le numéro de la réponse correspondante.`,type:"ch",...m,expl:"Le poids est la seule action qui s'exerce sans contact. Toutes les autres sont des actions de contact (air, câble, sol, pièce en appui)."}; },
    /* action intérieure / extérieure */
    ()=>{ const v=Math.floor(Math.random()*3), [iso,inn,ext]=[
        ["{vélo + cycliste}","L'action de la chaîne sur le pignon arrière",["Le poids de l'ensemble","L'action du sol sur la roue arrière","L'action de l'air sur le cycliste"]],
        ["{bras de robot + objet saisi}","L'action de la pince sur l'objet saisi",["Le poids de l'objet saisi","L'action du bâti sur la base du bras","L'action d'un opérateur qui pousse le bras"]],
        ["{voiture + passagers}","L'action du siège sur un passager",["L'action de la route sur les pneus","Le poids de l'ensemble","L'action de l'air sur la carrosserie"]]][v];
      const m=mc(inn,ext), nums=[inn,...ext].map(x=>m.ch.indexOf(x)+1);
      return {fig:fxa_isole({v,nums}),q:`On isole l'ensemble ${iso} : la frontière d'isolement est en pointillés. Laquelle de ces actions est une action intérieure, à ne pas compter dans le bilan ? Sur la figure, chaque action porte le numéro de la réponse correspondante.`,type:"ch",...m,expl:`« ${inn} » s'exerce entre deux éléments qui font tous les deux partie de l'ensemble isolé : c'est une action intérieure. Le bilan ne compte que les actions exercées par l'extérieur (sol, air, Terre, bâti, opérateur…).`}; },
    /* charge répartie ramenée à une force */
    ()=>{ const q=rnd([150,200,250,300,400]), Lg=rnd([0.8,1,1.2,1.5,2]), Fq=q*Lg, fig=fx_act_repartie({type:"appuis",q,L:Lg});
      const m=mc("Au milieu de la longueur chargée",["Sur l'appui de gauche","Au tiers de la longueur","À l'extrémité droite"]);
      return [{fig,q:`Une étagère de longueur ${nf(Lg,2)} m, sur deux appuis, supporte une charge uniformément répartie q = ${q} N/m. Quelle est l'intensité de la force unique équivalente ?`,type:"num",ans:Fq,tolR:0.02,unit:"N",
          expl:`La charge totale est ${F("F = q·L")} = ${q} × ${nf(Lg,2)} = ${U(Fq,"N")}.`},
        {fig,q:"Où faut-il appliquer cette force équivalente ?",type:"ch",...m,expl:`Pour une charge uniformément répartie, la force équivalente s'applique au centre de la zone chargée : ici au milieu, à ${nf(Lg/2,2)} m de chaque extrémité.`}]; },
    /* action d'un câble */
    ()=>{ const v=Math.floor(Math.random()*3), [ctx,cible,de,w3]=[["Une charge est suspendue à une grue par une élingue (câble) tendue.","la charge","de la charge","Une force verticale vers le bas, comme le poids de la charge"],["Un mât est retenu par un hauban : un câble tendu, incliné, fixé au sol.","le mât","du mât","Une force verticale vers le haut, quelle que soit l'inclinaison du câble"],["Un bateau est amarré au quai par une aussière (cordage) tendue.","le bateau","du bateau","Une force verticale vers le haut, quelle que soit l'inclinaison du câble"]][v];
      const m=mc(`Une force portée par le câble, dirigée ${de} vers l'autre extrémité du câble : le câble tire`,["Une force portée par le câble, dirigée vers "+cible+" : le câble pousse",w3,"Une force perpendiculaire au câble"]);
      return {fig:fxa_cable(v),ctx:ctx+" Sa masse est négligée.",q:`Quelle est l'action du câble sur ${cible}, au point A ?`,type:"ch",...m,expl:"Un câble tendu, de masse négligée, n'est soumis qu'à deux actions à ses extrémités : elles sont portées par le câble lui-même. Un câble ne peut que tirer, jamais pousser : en A, l'action est dirigée de A vers B."}; }
  ],
  2:[
    /* moment, force perpendiculaire (reprise) */
    ()=>{ const Fv=rnd([20,40,60,80,120,150]), d=rnd([0.15,0.2,0.3,0.4,0.5]), up=Math.random()<0.5, M=(up?1:-1)*Fv*d;
      return {fig:sLevier({d,up}),ctx:`F = ${Fv} N, perpendiculaire au levier. ${CONV}`,q:"Calcule le moment de F par rapport au point O, avec son signe.",type:"num",ans:M,tolR:0.02,unit:"N·m",
        expl:`F est perpendiculaire au levier : le bras de levier vaut d = ${nf(d,2)} m. F pousse l'extrémité du levier vers le ${up?"haut":"bas"}, donc ${SENS(up)}. ${F("M = "+(up?"+":"−")+"F·d")} = ${up?"":"−"}${Fv} × ${nf(d,2)} = ${U(M,"N·m")}.`}; },
    /* moment, force oblique (reprise) */
    ()=>{ const Fv=rnd([50,80,100,150]), up=Math.random()<0.5, d=rnd(up?[0.3,0.4]:[0.2,0.3,0.4]), th=rnd([30,45,60]), M=(up?1:-1)*Fv*d*Math.sin(rad(th));
      return {fig:sLevier({d,ang:th,up}),ctx:`F = ${Fv} N fait un angle θ = ${th}° avec le levier. ${CONV}`,q:"Calcule le moment de F par rapport à O, avec son signe (force inclinée).",type:"num",ans:M,tolR:0.02,unit:"N·m",
        expl:`Seule la composante de F perpendiculaire au levier fait tourner, et elle pousse A vers le ${up?"haut":"bas"}, donc ${SENS(up)}. ${F("M = "+(up?"+":"−")+"F·OA·sin θ")} = ${up?"":"−"}${Fv} × ${nf(d,2)} × sin ${th}° = ${U(M,"N·m")}. (Le bras de levier est d = OA·sin θ.)`}; },
    /* couple sur une roue (reprise) */
    ()=>{ const Fv=rnd([150,300,450,600]), D=rnd([500,600,700]), C=Fv*D/2000;
      return {fig:sRoueF({R:D/2000,dir:1}),ctx:`Roue de diamètre ${D} mm. Le sol exerce un effort tangentiel F = ${Fv} N au contact.`,q:"Quel couple C faut-il appliquer à la roue pour équilibrer cet effort ?",type:"num",ans:C,tolR:0.02,unit:"N·m",
        expl:`${F("C = F·R")} avec R = ${D}/2 = ${D/2} mm = ${nf(D/2000,3)} m : C = ${Fv} × ${nf(D/2000,3)} = ${U(C,"N·m")}. Attention au rayon, pas au diamètre.`}; },
    /* pédalier, manivelle horizontale (reprise) */
    ()=>{ const m=rnd([60,70,80]), Lm=rnd([165,170,175]), C=m*g*Lm/1000;
      return {fig:sLevier({d:Lm/1000,sc:1000,up:false,lab:"Manivelle de pédalier horizontale"}),ctx:`Un cycliste de ${m} kg appuie de tout son poids sur la pédale, manivelle horizontale de longueur ${Lm} mm.`,q:"Quel couple exerce-t-il sur le pédalier ?",type:"num",ans:C,tolR:0.02,unit:"N·m",
        expl:`F = m·g = ${m} × 9,81 = ${nf(m*g,1)} N, verticale donc perpendiculaire à la manivelle horizontale : C = F × ${nf(Lm/1000,3)} = ${U(C,"N·m")}.`}; },
    /* treuil */
    ()=>{ const D=rnd([120,160,200,250]), m=rnd([50,80,120,200,250]), P=m*g, C=P*D/2000;
      return {fig:fx_act_treuil({D,m}),q:`Le tambour d'un treuil retient une charge de ${m} kg immobile. Quel couple le moteur doit-il exercer sur le tambour ?`,type:"num",ans:C,tolR:0.02,unit:"N·m",
        expl:`Tension du câble = poids de la charge : P = m·g = ${m} × 9,81 = ${nf(P,0)} N. Le câble est tangent au tambour : bras de levier R = D/2 = ${nf(D/2000,3)} m. ${F("C = P·R")} = ${U(C,"N·m")}.`}; },
    /* clé de serrage : calcul inverse */
    ()=>{ const C=rnd([25,40,50,60,90]), Lm=rnd([200,250,300,350]), Fv=C/(Lm/1000);
      return {fig:sLevier({d:Lm/1000,up:false,lab:"Clé de serrage, écrou en O"}),q:`Un écrou doit être serré à ${C} N·m. Quel effort faut-il exercer perpendiculairement au manche de la clé, à ${Lm} mm de l'axe de l'écrou ?`,type:"num",ans:Fv,tolR:0.02,unit:"N",
        expl:`${F("C = F·d")} donc F = C / d = ${C} / ${nf(Lm/1000,3)} = ${U(Fv,"N")}. Plus le manche est long, plus l'effort nécessaire est faible.`}; },
    /* raideur d'un ressort à partir de deux longueurs */
    ()=>{ const L0=rnd([60,80,100,120]), x=rnd([12,15,18,24,30]), Lr=L0-x, Fv=rnd([30,45,60,90,120]), k=Fv/x;
      return {fig:fx_act_ressort({L0,L:Lr,F:Fv}),q:`Un ressort mesure ${L0} mm à vide et ${Lr} mm lorsqu'il est comprimé par un effort de ${Fv} N. Calcule sa raideur k.`,type:"num",ans:k,tolR:0.02,unit:"N/mm",
        expl:`Déformation : x = L0 − L = ${L0} − ${Lr} = ${x} mm. ${F("k = F / x")} = ${Fv} / ${x} = ${U(k,"N/mm")}. On divise par la déformation, pas par la longueur du ressort.`}; },
    /* vérin : pression nécessaire */
    ()=>{ const D=rnd([32,40,50,63]), Fv=rnd([400,600,800,1200,1500]), S=Math.PI*(D/1000)**2/4, pb=Fv/S/1e5;
      return {fig:fxa_verin({D:`D = ${D} mm`,F:`F = ${nf(Fv,0)} N`,p:"p = ?",q:"p"}),ctx:"1 bar = 10⁵ Pa. Surface du piston : S = π·D²/4.",q:`Un vérin de diamètre ${D} mm doit exercer un effort de ${nf(Fv,0)} N. Quelle pression faut-il dans la chambre ? Donne-la en bar.`,type:"num",ans:pb,tolR:0.02,unit:"bar",
        expl:`S = π × ${nf(D/1000,3)}² / 4 = ${nf(S,6)} m². ${F("p = F / S")} = ${nf(Fv,0)} / ${nf(S,6)} = ${nf(Fv/S,0)} Pa, soit ${U(pb,"bar")}.`}; },
    /* vent sur un panneau : force équivalente puis moment */
    ()=>{ const a=rnd([1.2,1.5,2,2.5]), b=rnd([0.8,1,1.2]), p=rnd([300,400,500,650]), h=rnd([2,2.5,3,3.5]), Fv=p*a*b, M=Fv*h, fig=fN(fx_act_panneau(),[`p = ${p} Pa`,`panneau : ${nf(a,1)} m × ${nf(b,1)} m`,`h = ${nf(h,1)} m`]);
      return [{fig,q:`Le vent exerce une pression uniforme de ${p} Pa sur un panneau de ${nf(a,1)} m × ${nf(b,1)} m. Calcule la force équivalente F exercée par le vent.`,type:"num",ans:Fv,tolR:0.02,unit:"N",
          expl:`Action répartie ramenée à une force : ${F("F = p·S")} = ${p} × (${nf(a,1)} × ${nf(b,1)}) = ${p} × ${nf(a*b,2)} = ${U(Fv,"N")}, appliquée au centre du panneau.`},
        {fig,q:`F est horizontale et s'applique au centre du panneau, à h = ${nf(h,1)} m du pied du mât. ${CONV} Calcule le moment de F au pied du mât, avec son signe.`,type:"num",ans:-M,tolR:0.02,unit:"N·m",
          expl:`F est horizontale : le bras de levier est la hauteur h. F pousse le haut du mât vers la droite, donc elle le fait tourner dans le sens horaire autour de son pied : le moment est négatif. ${F("M = −F·h")} = −${nf(Fv,0)} × ${nf(h,1)} = ${U(-M,"N·m")}.`}]; },
    /* moment résultant de deux forces, puis sens */
    ()=>{ const o=draw(()=>({F1:rnd([40,60,80,100,150]),F2:rnd([40,60,80,100,150]),d1:rnd([0.2,0.3,0.4,0.5]),d2:rnd([0.2,0.3,0.4,0.5]),up1:Math.random()<0.5,up2:Math.random()<0.5}),
          o=>{ const M1=o.F1*o.d1*(o.up1?-1:1), M2=o.F2*o.d2*(o.up2?1:-1); return Math.abs(M1+M2)>=0.15*Math.max(Math.abs(M1),Math.abs(M2)); });
      const M1=o.F1*o.d1*(o.up1?-1:1), M2=o.F2*o.d2*(o.up2?1:-1), M=M1+M2, fig=fx_act_deux(o);
      const sg=x=>x>0?"+":"−";
      const data=`F1 = ${o.F1} N · F2 = ${o.F2} N`;
      return [{fig,data,q:"Calcule la valeur absolue du moment résultant en O des forces F1 et F2 (sens trigonométrique positif).",type:"num",ans:Math.abs(M),tolR:0.02,unit:"N·m",
          expl:`M(F1) = ${sg(M1)}${o.F1} × ${nf(o.d1,2)} = ${sg(M1)}${nf(Math.abs(M1),1)} N·m (F1, à gauche, ${o.up1?"vers le haut : sens horaire":"vers le bas : sens trigonométrique"}). M(F2) = ${sg(M2)}${o.F2} × ${nf(o.d2,2)} = ${sg(M2)}${nf(Math.abs(M2),1)} N·m (F2, à droite, ${o.up2?"vers le haut : sens trigonométrique":"vers le bas : sens horaire"}). Somme : ${nf(M,1)} N·m, soit ${U(Math.abs(M),"N·m")} en valeur absolue.`},
        {fig,data,q:"Si on la libère, dans quel sens la barre commence-t-elle à tourner ?",type:"ch",ch:["Sens trigonométrique (anti-horaire)","Sens horaire"],ok:M>0?0:1,
          expl:`Le moment résultant vaut ${nf(M,1)} N·m : il est ${M>0?"positif, la barre tourne dans le sens trigonométrique":"négatif, la barre tourne dans le sens horaire"}.`}]; },
    /* bras de levier lu sur la figure */
    ()=>{ const a=rnd([200,250,300,360]), th=rnd([30,40,50,60]), b=Math.round(a*Math.sin(rad(th))), Fv=rnd([60,80,120,150,200]), M=Fv*b/1000;
      return {fig:fx_act_bras({a,th}),data:`F = ${Fv} N · OA = a = ${a} mm · OH = b = ${b} mm`,ctx:CONV,q:"Calcule le moment de F par rapport à O, avec son signe.",type:"num",ans:M,tolR:0.02,unit:"N·m",
        expl:`Le bras de levier est la distance de O à la droite d'action de F, soit OH = b = ${b} mm (et non OA). F tire A vers le haut, donc ${SENS(true)}. ${F("M = +F·b")} = ${Fv} × ${nf(b/1000,3)} = ${U(M,"N·m")}.`}; },
    /* solide soumis à deux forces : direction en A */
    ()=>{ const b=rnd([26,32,38]), nums=shuffle([1,2,3,4]);
      return {fig:fx_act_biellette({b,nums}),q:"La biellette AB, de masse négligée, est articulée en A et en B par deux pivots sans frottement et n'est soumise qu'à ces deux actions. Quelle flèche peut représenter l'action exercée sur elle en A ?",type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:nums[0]-1,
        expl:`Un solide soumis à deux forces est en équilibre si elles sont directement opposées : même droite d'action, ici la droite (AB), même intensité, sens opposés. En A, l'action est donc portée par (AB) : flèche ${nums[0]}.`}; },
    /* barrière : moment du poids de la lisse */
    ()=>{ const m=rnd([8,10,12,15]), d=rnd([1.5,1.8,2,2.2]), M=-m*g*d;
      return {fig:fx_act_barriere({d}),ctx:CONV,q:`La lisse d'une barrière de parking a une masse de ${m} kg ; son centre de gravité G est à ${nf(d,1)} m de l'axe O. Calcule le moment du poids par rapport à O, avec son signe, lisse horizontale.`,type:"num",ans:M,tolR:0.02,unit:"N·m",
        expl:`P = m·g = ${m} × 9,81 = ${nf(m*g,1)} N. P est verticale et la lisse horizontale : bras de levier d = ${nf(d,1)} m. P tire G vers le bas, à droite de O, donc ${SENS(false)}. ${F("M = −P·d")} = −${nf(m*g,1)} × ${nf(d,1)} = ${U(M,"N·m")}.`}; }
  ],
  3:[
    /* levier en équilibre (reprise) */
    ()=>{ const F1=rnd([100,200,300]), d1=rnd([0.3,0.4,0.5]), d2=rnd([0.1,0.15,0.2]), F2=F1*d1/d2;
      return {fig:sBalance({F1,d1,d2,sc:260/(d1+d2)}),q:"Le levier est en équilibre. Quelle force F2 exerce-t-on ?",type:"num",ans:F2,tolR:0.02,unit:"N",
        expl:`Équilibre des moments en O : ${F("F1·d1 = F2·d2")}, donc F2 = ${F1} × ${nf(d1,2)} / ${nf(d2,2)} = ${U(F2,"N")}.`}; },
    /* pédalier incliné, puis tension de chaîne */
    ()=>{ const Fv=rnd([300,400,500,600]), Lm=rnd([165,170,175]), a=rnd([20,30,40,50]), r=rnd([80,90,100]), C=Fv*Lm/1000*Math.cos(rad(a)), Tc=C/(r/1000), fig=fN(fx_act_pedalier({a}),[`L = ${Lm} mm`,`α = ${a}°`,`F = ${Fv} N`,`plateau : r = ${r} mm`]);
      return [{fig,ctx:`Manivelle de longueur L = ${Lm} mm, inclinée de α = ${a}° au-dessus de l'horizontale. Force verticale sur la pédale : F = ${Fv} N.`,q:"Calcule le couple exercé par F sur le pédalier (axe O).",type:"num",ans:C,tolR:0.02,unit:"N·m",
          expl:`F est verticale : le bras de levier est la distance horizontale entre O et la droite d'action de F, d = L·cos α = ${nf(Lm/1000,3)} × cos ${a}° = ${nf(Lm/1000*Math.cos(rad(a)),4)} m. ${F("C = F·L·cos α")} = ${U(C,"N·m")}.`},
        {fig,q:`Le plateau a un rayon de ${r} mm. En régime permanent, quelle est la tension du brin tendu de la chaîne (brin mou non tendu) ?`,type:"num",ans:Tc,tolR:0.02,unit:"N",
          expl:`Équilibre du pédalier : le couple de F est équilibré par celui de la chaîne, tangente au plateau : C = T·r. T = C / r = ${nf(C,1)} / ${nf(r/1000,3)} = ${U(Tc,"N")}.`}]; },
    /* vérin : choix d'un diamètre normalisé */
    ()=>{ const DN=[20,25,32,40,50,63,80,100,125];
      const o=draw(()=>{ const p=rnd([4,6,8]), Fv=rnd([300,450,600,800,1000,1500,2000,2500,3000,4000]), Dm=Math.sqrt(4*Fv/(Math.PI*p*1e5))*1000; return {p,Fv,Dm}; },
        o=>o.Dm>21&&o.Dm<120&&DN.every(d=>far(d,o.Dm,0.04)));
      const i=DN.findIndex(d=>d>=o.Dm), Dok=DN[i], Fok=o.p*1e5*Math.PI*(Dok/1000)**2/4, Flow=o.p*1e5*Math.PI*(DN[i-1]/1000)**2/4;
      const w=[DN[i-1],DN[i+1],i>=2?DN[i-2]:DN[i+2]].filter((x,k,arr)=>x!=null&&arr.indexOf(x)===k);
      const m=mc(`${Dok} mm`,w.map(x=>`${x} mm`));
      return {fig:fxa_verin({D:"D = ?",F:`F ≥ ${nf(o.Fv,0)} N`,p:`p = ${o.p} bar`,q:"D"}),data:"Diamètres normalisés (mm) : 20 · 25 · 32 · 40 · 50 · 63 · 80 · 100 · 125",ctx:"1 bar = 10⁵ Pa ; S = π·D²/4 ; frottements et contre-pression négligés.",
        q:`Un vérin alimenté sous ${o.p} bar doit exercer un effort d'au moins ${nf(o.Fv,0)} N. Quel est le plus petit diamètre normalisé qui convient ?`,type:"ch",...m,
        expl:`S min = F / p = ${nf(o.Fv,0)} / ${nf(o.p*1e5,0)} = ${nf(o.Fv/(o.p*1e5)*1e4,2)} cm², d'où D min = √(4·S/π) = ${nf(o.Dm,1)} mm. On prend le diamètre normalisé juste au-dessus : ${F(`${Dok} mm`)} (F = ${nf(Fok,0)} N ≥ ${nf(o.Fv,0)} N). Avec ${DN[i-1]} mm, on n'aurait que ${nf(Flow,0)} N.`}; },
    /* barrière : contrepoids, puis couple moteur */
    ()=>{ const m=rnd([8,10,12,15]), d=rnd([1.5,1.8,2,2.2]), dc=rnd([0.3,0.4,0.5]), mid=m*d/dc, mc0=Math.round(mid*rnd([0.5,0.6,0.7])), Cm=(m*d-mc0*dc)*g, fig=fx_act_barriere({d,dc,cp:1});
      return [{fig,q:`La lisse (${m} kg, G à ${nf(d,1)} m de O) doit être équilibrée par un contrepoids placé à ${nf(dc,1)} m de O, de l'autre côté. Quelle masse de contrepoids faut-il pour que la lisse reste horizontale sans action du moteur ?`,type:"num",ans:mid,tolR:0.02,unit:"kg",
          expl:`Équilibre des moments en O : m·g·d = mc·g·dc, donc ${F("mc = m·d / dc")} = ${m} × ${nf(d,1)} / ${nf(dc,1)} = ${U(mid,"kg")}.`},
        {fig,q:`Pour limiter l'encombrement, on n'installe qu'un contrepoids de ${mc0} kg. Quel couple le moteur doit-il fournir en O pour maintenir la lisse horizontale ?`,type:"num",ans:Cm,tolR:0.02,unit:"N·m",
          expl:`Moment du poids de la lisse : ${nf(m*g*d,1)} N·m (sens horaire). Moment du contrepoids : ${mc0} × 9,81 × ${nf(dc,1)} = ${nf(mc0*g*dc,1)} N·m (sens trigonométrique). Le moteur compense la différence : C = ${U(Cm,"N·m")}.`}]; },
    /* treuil : exigence de charge */
    ()=>{ const o=draw(()=>{ const m=rnd([150,200,250,300,400]), D=rnd([160,200,250]), Cn=m*g*D/2000, Cmax=Math.round(Cn*rnd([0.7,0.85,1.15,1.3,1.6,1.8])); return {m,D,Cn,Cmax}; }, o=>far(o.Cmax,o.Cn,0.05)&&far(o.Cmax,2*o.Cn,0.05));
      const ok=o.Cmax>=o.Cn;
      return {fig:fxa_treuil({D:o.D,m:o.m,Cmax:o.Cmax}),q:`Exigence : « soulever une charge de ${o.m} kg ». Le motoréducteur fournit au plus ${o.Cmax} N·m sur le tambour de diamètre ${o.D} mm. L'exigence est-elle satisfaite ?`,type:"ch",ch:["Oui, le couple disponible suffit","Non, le couple disponible est insuffisant"],ok:ok?0:1,
        expl:`Couple nécessaire : C = m·g·R = ${o.m} × 9,81 × ${nf(o.D/2000,3)} = ${nf(o.Cn,1)} N·m (R = D/2 !). ${o.Cmax} N·m ${ok?"≥":"<"} ${nf(o.Cn,1)} N·m : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}; },
    /* clé : force oblique et couple exigé */
    ()=>{ const o=draw(()=>{ const Fv=rnd([120,150,180,200,250]), d=rnd([0.25,0.3,0.35,0.4]), th=rnd([40,50,60,70]), C=Fv*d*Math.sin(rad(th)), Creq=rnd([25,30,40,50,60,70]); return {Fv,d,th,C,Creq}; },
        o=>far(o.C,o.Creq,0.05)&&o.Fv*o.d>o.Creq*1.05);
      const ok=o.C>=o.Creq;
      return {fig:sLevier({d:o.d,ang:o.th,up:false,lab:"Clé de serrage, écrou en O"}),q:`Couple de serrage exigé : ${o.Creq} N·m. L'opérateur exerce F = ${o.Fv} N à ${nf(o.d*1000,0)} mm de l'axe, avec un angle θ = ${o.th}° par rapport au manche. Le couple exigé est-il atteint ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`${F("C = F·OA·sin θ")} = ${o.Fv} × ${nf(o.d,2)} × sin ${o.th}° = ${nf(o.C,1)} N·m ${ok?"≥":"<"} ${o.Creq} N·m : ${ok?"le couple est atteint.":"le couple n'est pas atteint."} Piège : F·OA = ${nf(o.Fv*o.d,1)} N·m ne tient pas compte de l'inclinaison.`}; },
    /* levier retenu par un ressort */
    ()=>{ const o=draw(()=>({F1:rnd([40,60,80,100]),d1:rnd([0.3,0.4,0.5]),d2:rnd([0.1,0.15,0.2]),k:rnd([5,8,10,12,15])}),o=>{ const x=o.F1*o.d1/o.d2/o.k; return x>=5&&x<=40; });
      const Fr=o.F1*o.d1/o.d2, x=Fr/o.k, fig=fx_act_levressort({...o,sc:280/o.d1});
      return [{fig,ctx:`F1 = ${o.F1} N. Le poids du levier est négligé.`,q:"Le levier est en équilibre horizontal. Quel effort le ressort exerce-t-il sur le levier ?",type:"num",ans:Fr,tolR:0.02,unit:"N",
          expl:`Équilibre des moments en O : ${F("F1·d1 = Fr·d2")}, donc Fr = ${o.F1} × ${nf(o.d1,2)} / ${nf(o.d2,2)} = ${U(Fr,"N")}. Le ressort, plus près de O, doit fournir un effort plus grand que F1.`},
        {fig,q:`La raideur du ressort est k = ${o.k} N/mm. De combien est-il comprimé ?`,type:"num",ans:x,tolR:0.02,unit:"mm",
          expl:`${F("x = Fr / k")} = ${nf(Fr,1)} / ${o.k} = ${U(x,"mm")}.`}]; },
    /* poutre sur deux appuis : actions en B puis en A */
    ()=>{ const Lg=rnd([2,3,4,5]), r=rnd([0.25,0.4,0.6,0.75]), a=Lg*r, Fv=rnd([500,800,1200,1500,2000]), poids=Math.random()<0.5, mp=rnd([20,30,40,50]), P=poids?mp*g:0;
      const RB=(Fv*a+P*Lg/2)/Lg, RA=Fv+P-RB, fig=sPoutre({xc:80+240*r,poids});
      const dat=`AB = ${Lg} m · AC = ${nf(a,2)} m · F = ${nf(Fv,0)} N${poids?` · masse de la poutre ${mp} kg (G au milieu)`:""}`;
      return [{fig,data:dat,q:"On isole la poutre. En écrivant l'équilibre des moments en A, calcule l'action verticale de l'appui B.",type:"num",ans:RB,tolR:0.02,unit:"N",
          expl:`Moments en A : B·AB − F·AC${poids?" − P·AB/2":""} = 0, donc B = (${nf(Fv,0)} × ${nf(a,2)}${poids?` + ${nf(P,1)} × ${nf(Lg/2,1)}`:""}) / ${Lg} = ${U(RB,"N")}.`},
        {fig,data:dat,q:"En déduis l'action verticale de l'appui A.",type:"num",ans:RA,tolR:0.02,unit:"N",
          expl:`Équilibre des forces verticales : A + B = F${poids?" + P":""}, donc A = ${nf(Fv,0)}${poids?` + ${nf(P,1)}`:""} − ${nf(RB,1)} = ${U(RA,"N")}. ${r<0.5?"F est plus près de A : c'est A qui reprend le plus.":"F est plus près de B : c'est B qui reprend le plus."}`}]; },
    /* repérer l'erreur dans une résolution */
    ()=>{ const v=rnd([0,1,2,3,4]); let ctx, st, bad, why, fig;
      if(v===0){ const D=rnd([32,40,50]), p=rnd([4,6,8]), Smm=Math.PI*D*D/4, Fw=p*1e3*Smm*1e-6; fig=fxa_verin({D:`D = ${D} mm`,F:"F = ?",p:`p = ${p} bar`,q:"F"});
        ctx=`Effort d'un vérin de diamètre ${D} mm sous ${p} bar.`; st=[`S = π·D²/4 = π × ${D}² / 4 = ${nf(Smm,0)} mm²`,`S = ${nf(Smm,0)} × 10⁻⁶ m² = ${nf(Smm*1e-6,6)} m²`,`p = ${p} bar = ${p} × 10³ Pa`,`F = p·S = ${nf(Fw,1)} N`]; bad=2; why=`1 bar = 10⁵ Pa : p = ${nf(p*1e5,0)} Pa, et F = ${nf(p*1e5*Smm*1e-6,0)} N.`; }
      else if(v===1){ const D=rnd([500,600,700]), Fv=rnd([200,300,400]); fig=fxa_roue({D,F:Fv});
        ctx=`Couple à appliquer à une roue de diamètre ${D} mm, effort tangentiel au sol ${Fv} N.`; st=[`Le rayon de la roue vaut R = D = ${nf(D/1000,2)} m`,"Le bras de levier de l'effort tangentiel par rapport à l'axe est R",`C = F·R = ${Fv} × ${nf(D/1000,2)} = ${nf(Fv*D/1000,0)} N·m`]; bad=0; why=`R = D/2 = ${nf(D/2000,3)} m, d'où C = ${nf(Fv*D/2000,0)} N·m.`; }
      else if(v===2){ const mg=rnd([250,400,600]), d=rnd([0.3,0.4,0.5]); fig=fxa_brasm({mg,d});
        ctx=`Moment, par rapport à O, du poids d'une pièce de ${mg} g placée au bout d'un bras horizontal de ${nf(d,1)} m.`; st=[`m = ${mg} g`,`P = m·g = ${mg} × 9,81 = ${nf(mg*g,0)} N`,`M = P·d = ${nf(mg*g,0)} × ${nf(d,1)} = ${nf(mg*g*d,0)} N·m`]; bad=1; why=`La masse doit être en kg : P = ${nf(mg/1000,2)} × 9,81 = ${nf(mg/1000*g,2)} N, d'où M = ${nf(mg/1000*g*d,2)} N·m.`; }
      else if(v===3){ const Fv=rnd([80,100,150]), d=rnd([0.3,0.4]), th=rnd([30,40]); fig=fxa_levier({d,th,F:Fv});
        ctx=`Moment par rapport à O d'une force de ${Fv} N appliquée à ${nf(d,1)} m de O, inclinée de ${th}° par rapport au levier.`; st=[`F fait un angle θ = ${th}° avec le levier`,`Le bras de levier de F par rapport à O vaut d = OA = ${nf(d,1)} m`,`M = F·d = ${Fv} × ${nf(d,1)} = ${nf(Fv*d,0)} N·m`]; bad=1; why=`Le bras de levier vaut d = OA·sin θ = ${nf(d*Math.sin(rad(th)),3)} m, d'où M = ${nf(Fv*d*Math.sin(rad(th)),1)} N·m.`; }
      else { const L0=rnd([80,100]), x=rnd([15,20,25]), Fv=rnd([45,60,90]); fig=fx_act_ressort({L0,L:L0-x,F:Fv});
        ctx=`Raideur d'un ressort de ${L0} mm à vide, qui mesure ${L0-x} mm sous ${Fv} N.`; st=[`Déformation : x = L = ${L0-x} mm`,`k = F / x = ${Fv} / ${L0-x} = ${nf(Fv/(L0-x),2)} N/mm`,`Le ressort est donc assez souple`]; bad=0; why=`La déformation est x = L0 − L = ${x} mm, d'où k = ${nf(Fv/x,2)} N/mm.`; }
      const ch=st.map((_,i)=>`Étape ${i+1}`);
      return {fig,ctx,data:`<ol style="margin:0;padding-left:1.4em">${st.map(x=>`<li>${x}</li>`).join("")}</ol>`,q:"Un élève a rédigé ce calcul. À quelle étape se trouve la première erreur ?",type:"ch",ch,ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
    /* étagère en console : moment d'encastrement, puis conclusion */
    ()=>{ const o=draw(()=>{ const Lg=rnd([0.6,0.8,1,1.2]), q=rnd([300,400,500,600,800]), M=q*Lg*Lg/2, Madm=rnd([100,150,200,250,300,400]); return {Lg,q,M,Madm}; }, o=>far(o.M,o.Madm,0.08));
      const fig=fx_act_repartie({type:"console",q:o.q,L:o.Lg}), ok=o.M<=o.Madm;
      return [{fig,ctx:CONV,q:`L'étagère en console (encastrée dans le mur en O, longueur ${nf(o.Lg,1)} m) supporte une charge uniformément répartie q = ${o.q} N/m. Calcule le moment de cette charge par rapport à O, avec son signe.`,type:"num",ans:-o.M,tolR:0.02,unit:"N·m",
          expl:`Force équivalente : F = q·L = ${o.q} × ${nf(o.Lg,1)} = ${nf(o.q*o.Lg,0)} N, appliquée au milieu, à L/2 = ${nf(o.Lg/2,2)} m de O. Elle tire l'étagère vers le bas, à droite de O, donc ${SENS(false)}. ${F("M = −F·L/2 = −q·L²/2")} = ${U(-o.M,"N·m")}.`},
        {fig,q:`La fixation de l'étagère supporte au plus ${o.Madm} N·m. Est-elle suffisante ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`En valeur absolue, ${nf(o.M,1)} N·m ${ok?"≤":">"} ${o.Madm} N·m : ${ok?"la fixation est suffisante.":"la fixation est insuffisante."}`}]; },
    /* cric hydraulique : pression puis effort */
    ()=>{ const d1=rnd([10,12,15,20]), d2=rnd([40,50,60,80]), F1=rnd([100,150,200,250]), S1=Math.PI*(d1/1000)**2/4, p=F1/S1, F2=F1*(d2/d1)**2, fig=fx_act_cric({d1,d2});
      return [{fig,ctx:"1 bar = 10⁵ Pa. Le fluide est au repos ; frottements négligés.",q:`On exerce F1 = ${F1} N sur le petit piston (diamètre ${d1} mm). Quelle est la pression dans l'huile ? Donne-la en bar.`,type:"num",ans:p/1e5,tolR:0.02,unit:"bar",
          expl:`S1 = π × ${nf(d1/1000,3)}² / 4 = ${nf(S1,7)} m². ${F("p = F1 / S1")} = ${nf(p,0)} Pa, soit ${U(p/1e5,"bar")}.`},
        {fig,q:`Quel effort F2 le grand piston (diamètre ${d2} mm) peut-il exercer ?`,type:"num",ans:F2,tolR:0.02,unit:"N",
          expl:`La pression est la même dans tout le fluide : ${F("F2 = p·S2 = F1·(d2/d1)²")} = ${F1} × (${d2}/${d1})² = ${U(F2,"N")}. Les efforts sont dans le rapport des surfaces, c'est-à-dire du carré des diamètres (×${nf((d2/d1)**2,2)}, pas ×${nf(d2/d1,2)}).`}]; },
    /* pince coupante : exigence d'effort de la main */
    ()=>{ const o=draw(()=>({Fc:rnd([600,800,1000,1200,1500]),d2:rnd([15,20,25]),d1:rnd([120,150,180]),Fmax:rnd([100,120,150])}),o=>far(o.Fc*o.d2/o.d1,o.Fmax,0.06));
      const Fm=o.Fc*o.d2/o.d1, ok=Fm<=o.Fmax;
      return {fig:fxa_pince(o),q:`Une pince coupante doit exercer ${nf(o.Fc,0)} N sur un fil placé à ${o.d2} mm de l'articulation. La main agit à ${o.d1} mm de l'articulation. Exigence : « effort de la main inférieur à ${o.Fmax} N ». Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`On isole une branche et on écrit l'équilibre des moments à l'articulation : F_main·${o.d1} = ${nf(o.Fc,0)} × ${o.d2}, donc F_main = ${nf(Fm,1)} N ${ok?"≤":">"} ${o.Fmax} N : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."} Le fil près de l'articulation démultiplie l'effort.`}; }
  ]
};

/* ======================================================================
   CINÉMATIQUE
   ====================================================================== */
POOLS["meca-cinematique"]={
  count:{1:4,2:4,3:3},
  1:[
    /* parallélogramme (reprise) */
    ()=>duo(sParallelo({th:rnd([55,62,70,110,118])}),CTXM,[
        {q:"Dans le mécanisme à parallélogramme, quel est le mouvement de la barre 1 par rapport au bâti 0 ?",ok:3,e:"La barre 1 est liée au bâti par une seule liaison pivot en O1 : elle tourne autour de O1. C'est une rotation."},
        {q:"Dans le mécanisme à parallélogramme, quel est le mouvement de la plaque 3 par rapport au bâti 0 ?",ok:2,e:"O1ABO2 reste un parallélogramme : la plaque 3 garde la même orientation (translation). Chacun de ses points décrit un arc de cercle de même rayon que les barres : c'est une translation circulaire."},
        {q:"Dans le mécanisme à parallélogramme, quel est le mouvement de la barre 2 par rapport au bâti 0 ?",ok:3,e:"La barre 2 n'est liée au bâti que par la pivot en O2 : rotation autour de O2."}],[
        {t:1,q:"Quelle est la trajectoire du point M de la plaque 3 par rapport au bâti 0 ?",ok:1,e:"En translation circulaire, tous les points ont des trajectoires identiques à celle de A : un arc de cercle (même rayon, centre décalé)."},
        {t:1,q:"Quelle est la trajectoire du point A par rapport au bâti 0 ?",ok:1,e:"A appartient à la barre 1, en rotation autour de O1 : A décrit un arc de cercle de centre O1 et de rayon O1A."},
        {t:1,q:"Quelle est la trajectoire du point B par rapport au bâti 0 ?",ok:1,e:"B appartient à la barre 2, en rotation autour de O2 : arc de cercle de centre O2 et de rayon O2B."}]),
    /* bielle-manivelle (reprise) */
    ()=>duo(sBielle({ph:rnd([40,60,120,140])}),CTXM,[
        {q:"Dans le système bielle-manivelle, quel est le mouvement du piston 3 par rapport au bâti 0 ?",ok:0,e:"Le piston est guidé par la glissière horizontale : translation rectiligne."},
        {q:"Dans le système bielle-manivelle, quel est le mouvement de la bielle 2 par rapport au bâti 0 ?",ok:4,e:"La bielle n'a ni point fixe ni orientation constante : A tourne autour de O, B va et vient en ligne droite. C'est un mouvement plan général."},
        {q:"Dans le système bielle-manivelle, quel est le mouvement de la manivelle 1 par rapport au bâti 0 ?",ok:3,e:"La manivelle 1 est liée au bâti par la pivot en O : rotation autour de O."}],[
        {t:1,q:"Quelle est la trajectoire du point A par rapport au bâti 0 ?",ok:1,e:"A appartient à la manivelle 1, en rotation autour de O : A décrit un cercle de centre O et de rayon OA."},
        {t:1,q:"Quelle est la trajectoire du point B par rapport au bâti 0 ?",ok:0,e:"B appartient au piston, en translation rectiligne : B décrit un segment."}]),
    /* échelle (reprise) */
    ()=>duo(sEchelle({th:rnd([40,50,58])}),CTXM,[
        {q:"L'échelle glisse contre le mur. Quel est le mouvement de l'échelle 1 par rapport au bâti 0 ?",ok:4,e:"A glisse sur le sol, B sur le mur, et l'échelle change d'orientation : mouvement plan général."}],[
        {t:1,q:"Quelle est la trajectoire du point A par rapport au bâti 0 ?",ok:0,e:"A reste en contact avec le sol : il décrit un segment horizontal."},
        {t:1,q:"Quelle est la trajectoire du point B par rapport au bâti 0 ?",ok:0,e:"B reste en contact avec le mur : il décrit un segment vertical."},
        {t:1,q:"Quelle est la trajectoire du point M, milieu de l'échelle, par rapport au bâti 0 ?",ok:1,e:"Le milieu M reste toujours à la même distance (AB/2) du coin entre mur et sol : il décrit un arc de cercle. C'est un résultat classique."},
        {t:1,q:"Quelle est la trajectoire du point P (au quart de l'échelle, côté A) par rapport au bâti 0 ?",ok:2,e:"Un point de l'échelle autre que le milieu et les extrémités A et B décrit un arc d'ellipse (principe du compas elliptique)."}]),
    /* porte de garage basculante */
    ()=>duo(fx_cine_garage({psi:rnd([-38,-28,-18,-6])}),CTXM+" Le galet de centre A roule dans le rail horizontal.",[
        {q:"Porte de garage basculante : quel est le mouvement de la porte 2 par rapport au bâti 0 ?",ok:4,e:"La porte n'a aucun point fixe et change d'orientation (verticale fermée, horizontale ouverte) : mouvement plan général."},
        {q:"Porte de garage basculante : quel est le mouvement du bras 1 par rapport au bâti 0 ?",ok:3,e:"Le bras 1 n'est lié au bâti que par la pivot en O : rotation autour de O."}],[
        {t:1,q:"Quelle est la trajectoire du centre A du galet par rapport au bâti 0 ?",ok:0,e:"Le galet roule dans le rail horizontal : son centre A reste à hauteur constante et décrit un segment."}]),
    /* essuie-glace simple ou à pantographe */
    ()=>{ if(Math.random()<0.5) return duo(fx_cine_essuie({type:"simple",beta:rnd([35,55,125,145])}),CTXM,[
          {q:"Essuie-glace à un bras : quel est le mouvement de l'ensemble bras + balai 1 par rapport à la caisse 0 ?",ok:3,e:"Le bras 1 est articulé sur la caisse en O : il tourne autour de O. Rotation."}],[
          {t:1,q:"Quelle est la trajectoire de l'extrémité E du balai par rapport à la caisse 0 ?",ok:1,e:"E appartient au bras 1, en rotation autour de O : E décrit un arc de cercle de centre O et de rayon OE."}]);
      return duo(fx_cine_essuie({type:"panto",beta:rnd([60,72,108,120])}),CTXM+" O1O2A2A1 est un parallélogramme.",[
          {q:"Essuie-glace à pantographe : quel est le mouvement du porte-balai 3 par rapport à la caisse 0 ?",ok:2,e:"O1A1A2O2 reste un parallélogramme : le porte-balai 3 garde son orientation (le balai reste vertical) et ses points décrivent des arcs de cercle. Translation circulaire."},
          {q:"Essuie-glace à pantographe : quel est le mouvement du bras 1 par rapport à la caisse 0 ?",ok:3,e:"Le bras 1 est articulé sur la caisse en O1 : rotation autour de O1."}],[
          {t:1,q:"Quelle est la trajectoire du point E du balai par rapport à la caisse 0 ?",ok:1,e:"3 est en translation circulaire : tous ses points, dont E, décrivent des arcs de cercle de même rayon que les bras (O1A1), de centres décalés."}]); },
    /* roue qui roule sans glisser */
    ()=>duo(fx_cine_roue(),"Choisis la réponse la plus précise. La roue 1 roule sans glisser sur le sol 0 ; le châssis 2 avance en ligne droite.",[
        {q:"Roue qui roule : quel est le mouvement de la roue 1 par rapport au sol 0 ?",ok:4,e:"La roue tourne et avance en même temps : aucun point fixe, orientation variable. Mouvement plan général."},
        {q:"Roue qui roule : quel est le mouvement du châssis 2 par rapport au sol 0 ?",ok:0,e:"Le châssis avance en ligne droite sans tourner : translation rectiligne."},
        {q:"Roue qui roule : quel est le mouvement de la roue 1 par rapport au châssis 2 ?",ok:3,e:"Par rapport au châssis, l'axe O est fixe : la roue tourne autour de O. Rotation."}],[
        {t:1,q:"Quelle est la trajectoire du centre O de la roue par rapport au sol 0 ?",ok:0,e:"O appartient au châssis, en translation rectiligne : O décrit un segment parallèle au sol."},
        {t:1,q:"Quelle est la trajectoire du point P de la roue par rapport au châssis 2 ?",ok:1,e:"Par rapport au châssis, la roue est en rotation autour de O : P décrit un cercle de centre O et de rayon OP."}]),
    /* grande roue */
    ()=>duo(fx_cine_granderoue(),CTXM+" Chaque nacelle, articulée sur la roue, reste verticale.",[
        {q:"Grande roue : quel est le mouvement de la nacelle 2 par rapport au sol 0 ?",ok:2,e:"La nacelle reste verticale (orientation constante) : c'est une translation. Ses points décrivent des cercles de même rayon que la roue : translation circulaire."},
        {q:"Grande roue : quel est le mouvement de la roue 1 par rapport au sol 0 ?",ok:3,e:"La roue tourne autour de son axe fixe O : rotation."}],[
        {t:1,q:"Quelle est la trajectoire du point N de la nacelle 2 par rapport au sol 0 ?",ok:1,e:"La nacelle est en translation circulaire : N décrit un cercle de même rayon que le cercle des articulations, de centre décalé par rapport à O."}]),
    /* mouvements d'objets courants */
    ()=>{ const i=Math.floor(Math.random()*OBJ.length), o=OBJ[i];
      return {fig:f2_cin_objet(i),type:"ch",grid:true,q:`Choisis le mouvement : « ${o[0]} ».`,ch:MOUV,ok:o[1],expl:o[2]}; },
    /* définitions, sur un objet concret */
    ()=>{ const v=rnd([0,1,2]);
      if(v===0){ const m=mc("Le segment AB garde la même direction",["A et B décrivent des segments de droite","Le point A reste fixe","A et B décrivent des cercles de même centre"]);
        return {fig:f2_cin_def(0),ctx:"Un robot déplace un colis sans le faire tourner : le colis est en translation par rapport au sol. La figure montre trois positions successives du colis.",q:"Pour les points A et B du colis, quelle affirmation est toujours vraie ?",type:"ch",...m,
          expl:"Translation : l'orientation du colis ne change pas, donc le segment AB reste parallèle à lui-même (positions 1, 2 et 3). A et B décrivent des courbes identiques, décalées : ce ne sont pas des droites (la translation n'est pas rectiligne), et aucun point ne reste fixe."}; }
      if(v===1){ const m=mc("A et B décrivent des arcs de cercle de centre O",["A et B ont la même vitesse","La barrière garde la même orientation","A et B décrivent des segments de droite"]);
        return {fig:f2_cin_def(1),ctx:"La barrière tourne autour de l'axe fixe O : elle est en rotation par rapport au sol. A est au milieu de la barrière, B à son extrémité.",q:"Quelle affirmation est toujours vraie pour les points A et B de la barrière ?",type:"ch",...m,
          expl:"En rotation, chaque point décrit un arc de cercle centré sur l'axe : de rayon OA pour A, de rayon OB pour B. Dans le même temps, B parcourt un arc deux fois plus long que A : avec v = r·ω, B va deux fois plus vite. L'orientation de la barrière change."}; }
      const m=mc("A et N décrivent des cercles de même rayon, de centres différents",["A et N décrivent des cercles de même centre O","La nacelle tourne sur elle-même","A et N décrivent des segments parallèles"]);
      return {fig:f2_cin_def(2),ctx:"La nacelle reste verticale pendant que la grande roue tourne : elle est en translation circulaire par rapport au sol. La figure la montre en trois positions ; A est son articulation sur la roue, N un point de son plancher.",q:"Quelle affirmation sur les points A et N de la nacelle est vraie ?",type:"ch",...m,
        expl:"La nacelle ne tourne pas sur elle-même (translation) : N reste toujours à la même distance sous A. A décrit le cercle de centre O ; N décrit un cercle de même rayon, dont le centre est décalé d'autant sous O. Mêmes rayons, centres différents."}; },
    /* ω = 2πN/60 (reprise) */
    ()=>{ const N=rnd([300,750,1500,2800,3000]), w=N*2*Math.PI/60;
      return {fig:f2_cin_moteur({N:`N = ${nf(N,0)} tr/min`,q:"ω = ? rad/s"}),q:`Un moteur tourne à ${nf(N,0)} tr/min. Quelle est sa vitesse angulaire ω ?`,type:"num",ans:w,tolR:0.02,unit:"rad/s",expl:`${F("ω = 2π·N / 60")} = ${nf(N,0)} × 2π / 60 = ${U(w,"rad/s")}. Un tour vaut 2π rad et une minute 60 s.`}; },
    /* MRU : d = v·t */
    ()=>{ const [sys,vs,k]=rnd([["Un colis posé sur un tapis de convoyage",[0.25,0.4,0.5],0],["Un robot de nettoyage",[0.3,0.35,0.6],1],["Un chariot filoguidé",[0.8,1.2,1.5],2]]), v=rnd(vs), t=rnd([8,12,15,20,30]), d=v*t;
      return {fig:f2_cin_mru({k,v:nf(v,2),t}),q:`${sys} avance en ligne droite à la vitesse constante v = ${nf(v,2)} m/s. Quelle distance parcourt-il en ${t} s ?`,type:"num",ans:d,tolR:0.02,unit:"m",expl:`Mouvement rectiligne uniforme : ${F("d = v·t")} = ${nf(v,2)} × ${t} = ${U(d,"m")}.`}; },
    /* lecture d'un graphe v(t) */
    ()=>{ const t1=rnd([1,2]), t2=t1+rnd([2,3,4]), t3=t2+rnd([1,2]), vv=rnd([0.5,1,1.5,2]), fig=sTrap({t1,t2,t3,v:vv}), k=rnd([0,1,2]);
      if(k===0) return {fig,q:"Sur le graphe, pendant combien de temps le mobile se déplace-t-il à vitesse constante ?",type:"num",ans:t2-t1,tolA:0,unit:"s",expl:`La vitesse est constante sur le palier horizontal, de ${t1} s à ${t2} s : durée ${F(`${t2-t1} s`)}.`};
      if(k===1) return {fig,q:"Sur le graphe, combien de temps dure la phase de freinage ?",type:"num",ans:t3-t2,tolA:0,unit:"s",expl:`La vitesse diminue de ${t2} s à ${t3} s : durée ${F(`${t3-t2} s`)}.`};
      return {fig,q:"Sur le graphe, à quel instant le mobile atteint-il sa vitesse maximale ?",type:"num",ans:t1,tolA:0,unit:"s",expl:`La vitesse cesse d'augmenter à la fin de la première phase : t = ${F(`${t1} s`)}, où v = ${nf(vv,2)} m/s.`}; },
    /* nature du mouvement sur une phase du graphe */
    ()=>{ const t1=rnd([1,2]), t2=t1+rnd([2,3,4]), t3=t2+rnd([1,2]), vv=rnd([0.5,1,1.5,2]), k=rnd([0,1,2]), iv=[[0,t1],[t1,t2],[t2,t3]][k];
      const ch=["Rectiligne uniformément accéléré","Rectiligne uniforme","Rectiligne uniformément décéléré (freinage)","Immobile"];
      return {fig:sTrap({t1,t2,t3,v:vv}),ctx:"Le mobile se déplace en ligne droite.",q:`Entre t = ${iv[0]} s et t = ${iv[1]} s, quel est le mouvement du mobile ?`,type:"ch",ch,ok:k,
        expl:["La vitesse augmente linéairement (droite qui monte) : l'accélération est constante et positive, mouvement uniformément accéléré.","La vitesse est constante et non nulle (palier) : mouvement rectiligne uniforme. Le mobile n'est pas immobile !","La vitesse diminue linéairement : décélération constante, mouvement uniformément décéléré."][k]}; },
    /* relation vitesse roue / véhicule */
    ()=>{ const m=mc("v = R·ω",["v = ω / R","v = D·ω","v = 2π·R·ω"]);
      return {fig:f2_cin_roueV({D:"D",R:"R",w:"ω",v:"v = ?"}),ctx:"Une roue de rayon R (diamètre D) roule sans glisser ; ω est sa vitesse angulaire en rad/s.",q:"Quelle relation donne la vitesse v du véhicule ?",type:"ch",...m,expl:`Sans glissement, le véhicule avance à la vitesse d'un point de la périphérie de la roue par rapport à son axe : ${F("v = R·ω")}, avec R en m, ω en rad/s et v en m/s. D·ω donnerait le double.`}; }
  ],
  2:[
    /* v = R·ω (reprise) */
    ()=>{ const D=rnd([400,500,600,700]), w=rnd([10,15,20,25]), v=w*D/2000;
      return {fig:f2_cin_roueV({D:`D = ${D} mm`,w:`ω = ${w} rad/s`,v:"v = ?"}),q:`Une roue de diamètre ${D} mm tourne à ω = ${w} rad/s sans glisser. Quelle est la vitesse du véhicule ?`,type:"num",ans:v,tolR:0.02,unit:"m/s",expl:`${F("v = R·ω")} = ${nf(D/2000,3)} × ${w} = ${U(v,"m/s")} (R = D/2, en mètres).`}; },
    /* vélo : tr/min → km/h (reprise) */
    ()=>{ const D=rnd([600,650,700]), N=rnd([100,150,200]), w=N*2*Math.PI/60, v=w*D/2000*3.6;
      return {fig:f2_cin_velo({D,N}),q:`Une roue de vélo de diamètre ${D} mm tourne à ${N} tr/min. Quelle est la vitesse du vélo en km/h ?`,type:"num",ans:v,tolR:0.02,unit:"km/h",expl:`ω = ${N} × 2π/60 = ${nf(w,2)} rad/s ; v = R·ω = ${nf(D/2000,3)} × ${nf(w,2)} = ${nf(v/3.6,2)} m/s = ${U(v,"km/h")}.`}; },
    /* calcul inverse : fréquence de rotation des roues */
    ()=>{ const v=rnd([12,15,20,25]), D=rnd([200,250,280]), w=v/3.6/(D/2000), N=w*60/(2*Math.PI);
      return {fig:f2_cin_trott({v,D}),q:`Une trottinette roule à ${v} km/h sur des roues de ${D} mm de diamètre, sans glisser. Quelle est la fréquence de rotation des roues en tr/min ?`,type:"num",ans:N,tolR:0.02,unit:"tr/min",
        expl:`v = ${v} / 3,6 = ${nf(v/3.6,3)} m/s ; ω = v / R = ${nf(v/3.6,3)} / ${nf(D/2000,3)} = ${nf(w,1)} rad/s ; ${F("N = 60·ω / 2π")} = ${U(N,"tr/min")}.`}; },
    /* conversion inverse rad/s → tr/min */
    ()=>{ const w=rnd([52.4,104.7,157,209.4,314.2]), N=w*60/(2*Math.PI);
      return {fig:f2_cin_capteur({w:nf(w,1)}),q:`Le capteur d'un motoréducteur indique ω = ${nf(w,1)} rad/s. Convertis cette vitesse en tr/min.`,type:"num",ans:N,tolR:0.02,unit:"tr/min",expl:`${F("N = 60·ω / 2π")} = ${nf(w,1)} × 60 / 2π = ${U(N,"tr/min")}.`}; },
    /* MRUA depuis l'arrêt : durée puis distance */
    ()=>{ const a=rnd([1,1.5,2,2.5]), vk=rnd([18,30,36,50]), v=vk/3.6, t=v/a, x=0.5*a*t*t;
      return [{fig:f2_cin_demarrage({a:nf(a,1),v:vk,ask:"t"}),ctx:`Un véhicule autonome démarre de l'arrêt avec une accélération constante a = ${nf(a,1)} m/s², jusqu'à ${vk} km/h.`,q:"Combien de temps dure la phase d'accélération ?",type:"num",ans:t,tolR:0.02,unit:"s",
          expl:`v = ${vk} / 3,6 = ${nf(v,2)} m/s. ${F("v = a·t")} donc t = v / a = ${nf(v,2)} / ${nf(a,1)} = ${U(t,"s")}.`},
        {fig:f2_cin_demarrage({a:nf(a,1),v:vk,ask:"x"}),q:"Quelle distance parcourt-il pendant cette phase ?",type:"num",ans:x,tolR:0.02,unit:"m",
          expl:`${F("x = ½·a·t²")} = 0,5 × ${nf(a,1)} × ${nf(t,2)}² = ${U(x,"m")} (ou x = v²/(2a)).`}]; },
    /* trapèze : distance pendant l'accélération */
    ()=>{ const t1=rnd([1,2,3]), t2=t1+rnd([2,3,4]), t3=t2+rnd([1,2]), vv=rnd([0.5,0.8,1.2,1.5]), d=vv*t1/2;
      return {fig:sTrap({t1,t2,t3,v:vv}),ctx:"Loi de vitesse de l'axe Y d'une machine, en ligne droite.",q:"Quelle distance l'axe parcourt-il pendant la phase d'accélération ?",type:"num",ans:d,tolR:0.02,unit:"m",
        expl:`La distance est l'aire sous v(t) : triangle de base ${t1} s et de hauteur ${nf(vv,2)} m/s. d = ½ × ${t1} × ${nf(vv,2)} = ${U(d,"m")}.`}; },
    /* MRU avec conversion : durée */
    ()=>{ const d=rnd([1.2,1.5,2.4,3]), v=rnd([36,45,54,72]), t=d/v*3600;
      return {fig:f2_cin_livraison({d,v}),q:`Un drone de livraison parcourt ${nf(d,1)} km en ligne droite, à la vitesse constante de ${v} km/h. Quelle est la durée du trajet en secondes ?`,type:"num",ans:t,tolR:0.02,unit:"s",
        expl:`v = ${v} / 3,6 = ${nf(v/3.6,2)} m/s et d = ${nf(d*1000,0)} m. ${F("t = d / v")} = ${nf(d*1000,0)} / ${nf(v/3.6,2)} = ${U(t,"s")}.`}; },
    /* composition de vitesses colinéaires : tapis roulant */
    ()=>{ const vt=rnd([0.5,0.6,0.75]), vm=rnd([1,1.2,1.4]), Lt=rnd([40,60,80]), v=vt+vm, t=Lt/v;
      return [{fig:f2_cin_tapis({vt:nf(vt,2),vm:nf(vm,1),L:Lt}),ctx:`Dans un aéroport, un tapis roulant avance à ${nf(vt,2)} m/s par rapport au sol. Un voyageur marche dessus, dans le même sens, à ${nf(vm,1)} m/s par rapport au tapis.`,q:"Quelle est la vitesse du voyageur par rapport au sol ?",type:"num",ans:v,tolR:0.02,unit:"m/s",
          expl:`Composition des vitesses (même direction, même sens) : ${F("V(voyageur/sol) = V(voyageur/tapis) + V(tapis/sol)")} = ${nf(vm,1)} + ${nf(vt,2)} = ${U(v,"m/s")}.`},
        {q:`Le tapis mesure ${Lt} m. Combien de temps le voyageur met-il pour le parcourir ?`,type:"num",ans:t,tolR:0.02,unit:"s",expl:`t = L / v = ${Lt} / ${nf(v,2)} = ${U(t,"s")}.`}]; },
    /* nombre de tours d'une roue */
    ()=>{ const D=rnd([500,600,650,700]), d=rnd([100,250,500,1000]), n=d/(Math.PI*D/1000);
      return {fig:f2_cin_tours({D,d}),q:`Combien de tours effectue une roue de diamètre ${D} mm pour parcourir ${nf(d,0)} m sans glisser ?`,type:"num",ans:n,tolR:0.02,unit:"tours",
        expl:`À chaque tour, la roue avance de son périmètre : π·D = π × ${nf(D/1000,2)} = ${nf(Math.PI*D/1000,3)} m. n = ${nf(d,0)} / ${nf(Math.PI*D/1000,3)} = ${U(n,"tours")}.`}; },
    /* essuie-glace : longueur d'arc, puis vitesse moyenne */
    ()=>{ const R=rnd([0.45,0.5,0.55,0.6]), th=rnd([90,100,110,120]), t=rnd([0.5,0.6,0.75]), s=R*rad(th), fig=fx_cine_essuie({type:"simple",beta:90-th/2+th*0.3,sweep:th});
      return [{fig,ctx:`L'essuie-glace balaie un angle θ = ${th}° ; l'extrémité E du balai est à OE = ${nf(R,2)} m de l'axe O.`,q:"Quelle longueur d'arc l'extrémité E parcourt-elle pendant un aller ?",type:"num",ans:s,tolR:0.02,unit:"m",
          expl:`L'angle doit être en radians : θ = ${th} × π / 180 = ${nf(rad(th),3)} rad. ${F("s = R·θ")} = ${nf(R,2)} × ${nf(rad(th),3)} = ${U(s,"m")}.`},
        {fig,q:`Un aller dure ${nf(t,2)} s. Quelle est la vitesse moyenne de E pendant un aller ?`,type:"num",ans:s/t,tolR:0.02,unit:"m/s",expl:`v moy = s / t = ${nf(s,3)} / ${nf(t,2)} = ${U(s/t,"m/s")}.`}]; },
    /* bielle-manivelle : course, puis vitesse de A */
    ()=>{ const r=rnd([30,40,50,60]), l=rnd([150,180,200]), N=rnd([600,900,1200,1500]), vA=r/1000*N*2*Math.PI/60, fig=sBielle({ph:rnd([40,60,120,140])});
      return [{fig,data:`OA = ${r} mm · AB = ${l} mm`,q:"Quelle est la course du piston 3 (distance entre ses deux positions extrêmes) ?",type:"num",ans:2*r,tolA:0,unit:"mm",
          expl:`Piston le plus loin : A sur l'axe, du côté du piston, OB = OA + AB. Le plus près : OB = AB − OA. Course = ${F("2·OA")} = ${U(2*r,"mm")} ; elle ne dépend pas de la longueur de la bielle.`},
        {fig,q:`La manivelle tourne à ${nf(N,0)} tr/min. Quelle est la vitesse du point A ?`,type:"num",ans:vA,tolR:0.02,unit:"m/s",expl:`ω = ${nf(N,0)} × 2π/60 = ${nf(N*2*Math.PI/60,1)} rad/s. A est en rotation autour de O : v = OA·ω = ${nf(r/1000,3)} × ${nf(N*2*Math.PI/60,1)} = ${U(vA,"m/s")}.`}]; },
    /* graphe x(t) : vitesse = pente */
    ()=>{ const a=rnd([0.4,0.5,0.8,1.2,1.5]), b=rnd([0,1,2,3]), ta=rnd([1,2]), tb=rnd([7,8]), ymax=Math.ceil((b+a*10)/5)*5, pts=[[ta,b+a*ta],[tb,b+a*tb]];
      return {fig:sDroite({xmax:10,ymax,a,b,pts,xl:"t (s)",yl:"x (m)"}),q:"Le graphe donne la position x d'un chariot en fonction du temps. Quelle est sa vitesse ?",type:"num",ans:a,tolR:0.02,unit:"m/s",
        expl:`x(t) est une droite : mouvement rectiligne uniforme, et la vitesse est la pente. ${F("v = Δx / Δt")} = (${nf(pts[1][1],2)} − ${nf(pts[0][1],2)}) / (${tb} − ${ta}) = ${U(a,"m/s")}.`}; },
    /* rapport des vitesses angulaires de deux roues */
    ()=>{ const D1=rnd([700,800,900]), D2=rnd([1400,1500,1600,1800]), k=D2/D1;
      return {fig:f2_cin_tracteur({D1,D2}),q:`Un tracteur a des roues avant de ${D1} mm et des roues arrière de ${nf(D2,0)} mm de diamètre ; toutes roulent sans glisser. Calcule le rapport ω_avant / ω_arrière.`,type:"num",ans:k,tolR:0.02,unit:"",
        expl:`Toutes les roues avancent à la même vitesse v = R·ω, donc ω = v / R : la plus petite roue tourne plus vite. ω_avant / ω_arrière = R_arrière / R_avant = ${nf(D2,0)} / ${D1} = ${U(k,"")}.`}; }
  ],
  3:[
    /* trapèze (reprise) : accélération, distance, décélération */
    ()=>{ const t1=rnd([1,2]), t2=t1+rnd([2,3,4]), t3=t2+rnd([1,2]), vv=rnd([0.5,1,1.5,2]), a=vv/t1, d=vv*((t2-t1)+(t1+(t3-t2))/2), fig=sTrap({t1,t2,t3,v:vv});
      return [{fig,q:"Quelle est l'accélération pendant la première phase ?",type:"num",ans:a,tolR:0.02,unit:"m/s²",expl:`${F("a = Δv / Δt")} = ${nf(vv,2)} / ${t1} = ${U(a,"m/s²")} : c'est la pente du graphe.`},
        {fig,q:"Quelle distance le mobile parcourt-il au total ?",type:"num",ans:d,tolR:0.02,unit:"m",expl:`La distance est l'aire sous la courbe v(t) : trapèze = ${nf(vv,2)} × [(${t2} − ${t1}) + (${t1} + ${t3-t2})/2] = ${U(d,"m")}.`},
        {fig,q:"Quelle est la décélération pendant la dernière phase (valeur positive) ?",type:"num",ans:vv/(t3-t2),tolR:0.02,unit:"m/s²",expl:`|a| = ${nf(vv,2)} / (${t3} − ${t2}) = ${U(vv/(t3-t2),"m/s²")}.`}]; },
    /* trapèze inverse : durée d'un trajet d'ascenseur, puis exigence */
    ()=>{ const o=draw(()=>{ const d=rnd([9,12,15,18,21]), v=rnd([1,1.6,2]), a=rnd([0.8,1,1.2]), ta=v/a, T=2*ta+(d-v*v/a)/v, Tmax=rnd([8,10,12,14,16]); return {d,v,a,ta,T,Tmax}; }, o=>far(o.T,o.Tmax,0.05));
      const da=o.v*o.v/(2*o.a), tc=(o.d-2*da)/o.v, ok=o.T<=o.Tmax;
      return [{fig:f2_cin_ascenseur({d:o.d,v:nf(o.v,1)}),ctx:`Une cabine d'ascenseur doit monter de ${o.d} m. Loi en trapèze : accélération ${nf(o.a,1)} m/s², vitesse maximale ${nf(o.v,1)} m/s, décélération ${nf(o.a,1)} m/s².`,q:"Calcule la durée totale du déplacement.",type:"num",ans:o.T,tolR:0.02,unit:"s",
          expl:`Accélération : t = v/a = ${nf(o.ta,2)} s, distance v²/(2a) = ${nf(da,3)} m ; idem pour le freinage. Palier : ${nf(o.d,0)} − 2 × ${nf(da,3)} = ${nf(o.d-2*da,2)} m à ${nf(o.v,1)} m/s, soit ${nf(tc,2)} s. Total : ${U(o.T,"s")}.`},
        {q:`Exigence : « trajet de ${o.d} m en moins de ${o.Tmax} s ». Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,expl:`${nf(o.T,2)} s ${ok?"≤":">"} ${o.Tmax} s : l'exigence ${ok?"est":"n'est pas"} satisfaite.`}]; },
    /* profil triangle ou trapèze */
    ()=>{ const o=draw(()=>({v:rnd([0.3,0.4,0.5,0.6]),a:rnd([0.5,0.8,1,1.5]),d:rnd([0.1,0.15,0.2,0.25,0.3,0.4,0.5])}),o=>far(o.d,o.v*o.v/o.a,0.1));
      const dm=o.v*o.v/o.a, ok=o.d>=dm;
      return [{fig:f2_cin_axe({a:nf(o.a,1),v:nf(o.v,1),cote:"d min = ?",q:1}),ctx:`Le chariot d'un axe linéaire accélère et freine à ${nf(o.a,1)} m/s² ; sa vitesse maximale est ${nf(o.v,1)} m/s.`,q:"Quelle distance minimale faut-il pour atteindre la vitesse maximale puis s'arrêter ?",type:"num",ans:dm,tolR:0.02,unit:"m",
          expl:`Accélération de 0 à v : d = v²/(2a) = ${nf(dm/2,4)} m ; freinage : la même distance. Total ${F("d = v²/a")} = ${nf(o.v,1)}² / ${nf(o.a,1)} = ${U(dm,"m")}.`},
        {fig:f2_cin_axe({a:nf(o.a,1),v:nf(o.v,1),cote:`d = ${nf(o.d*1000,0)} mm`}),q:`Pour un déplacement de ${nf(o.d*1000,0)} mm, le chariot atteint-il sa vitesse maximale ?`,type:"ch",ch:["Oui : profil en trapèze","Non : profil en triangle"],ok:ok?0:1,
          expl:`${nf(o.d,2)} m ${ok?"≥":"<"} ${nf(dm,3)} m : ${ok?"il reste un palier à vitesse maximale, profil en trapèze.":"le chariot doit freiner avant d'atteindre la vitesse maximale : profil en triangle."}`}]; },
    /* roue : cycloïde et point haut */
    ()=>{ const vk=rnd([30,50,72,90]), fig=fx_cine_roue();
      return [{fig,ctx:"Choisis la réponse la plus précise. La roue 1 roule sans glisser sur le sol 0.",q:"Quelle est la trajectoire du point P, sur la périphérie de la roue, par rapport au sol 0 ?",type:"ch",grid:true,ch:TRAJ,ok:3,
          expl:"P tourne autour de O pendant que O avance : par rapport au sol, P décrit une cycloïde, suite d'arches qui touchent le sol à chaque tour. Ce n'est ni un cercle ni une ellipse : « Quelconque ». (Par rapport au châssis, P décrit un cercle.)"},
        {fig,q:`Le véhicule roule à ${vk} km/h. Quelle est la vitesse, par rapport au sol, du point de la roue situé tout en haut ?`,type:"num",ans:2*vk,tolR:0.02,unit:"km/h",
          expl:`Composition : V(haut/sol) = V(haut/châssis) + V(châssis/sol). Le point haut va vers l'avant à R·ω = v par rapport au châssis, et le châssis avance à v : ${F("2·v")} = ${U(2*vk,"km/h")}. Au contraire, le point de contact I a une vitesse nulle (roulement sans glissement).`}]; },
    /* bielle-manivelle : position du piston */
    ()=>{ const r=rnd([40,50,60]), l=rnd([150,180,200]), OB=Math.sqrt(l*l-r*r), dp=r+l-OB, fig=sBielle({ph:90});
      return [{fig,data:`OA = ${r} mm · AB = ${l} mm · manivelle verticale (φ = 90°)`,q:"Quelle est la distance OB lorsque la manivelle est verticale ?",type:"num",ans:OB,tolR:0.02,unit:"mm",
          expl:`A est à la verticale de O, B sur l'axe horizontal du piston : le triangle OAB est rectangle en O. ${F("OB = √(AB² − OA²)")} = √(${l}² − ${r}²) = ${U(OB,"mm")}.`},
        {fig,q:"De combien le piston a-t-il reculé entre φ = 0° (A sur l'axe, du côté du piston) et φ = 90° ?",type:"num",ans:dp,tolR:0.02,unit:"mm",
          expl:`À φ = 0°, OB = OA + AB = ${r+l} mm. Déplacement : ${r+l} − ${nf(OB,1)} = ${U(dp,"mm")}. C'est plus que OA = ${r} mm (la moitié de la course) : l'inclinaison de la bielle ajoute un recul.`}]; },
    /* échelle : hauteur de B, puis ellipse de P */
    ()=>{ const Lg=rnd([3,4,5,6]), x=Lg*rnd([0.4,0.5,0.6,0.7]), h=Math.sqrt(Lg*Lg-x*x), fig=sEchelle({th:deg(Math.acos(x/Lg))});
      const q4=nf(Lg/4,2), q34=nf(3*Lg/4,2);
      const m=mc(`Demi-axe horizontal ${q34} m, demi-axe vertical ${q4} m`,[`Demi-axe horizontal ${q4} m, demi-axe vertical ${q34} m`,`Cercle de rayon ${nf(Lg/2,1)} m`,`Demi-axe horizontal ${nf(Lg,0)} m, demi-axe vertical ${nf(Lg/2,1)} m`]);
      return [{fig,ctx:`L'échelle AB mesure ${Lg} m ; A glisse sur le sol, B contre le mur.`,q:`Le pied A est à ${nf(x,2)} m du mur. À quelle hauteur se trouve le point B ?`,type:"num",ans:h,tolR:0.02,unit:"m",
          expl:`Le coin mur-sol et A, B forment un triangle rectangle d'hypoténuse AB : ${F("h = √(AB² − x²)")} = √(${Lg}² − ${nf(x,2)}²) = ${U(h,"m")}.`},
        {fig,q:"Le point P est à L/4 de A. Sa trajectoire est un arc d'ellipse centré sur le coin mur-sol : quels sont ses demi-axes ?",type:"ch",...m,
          expl:`Coordonnées de P : x = ¾·L·cos θ et y = ¼·L·sin θ, donc (x/(¾L))² + (y/(¼L))² = 1. Demi-axe horizontal = PB = ${q34} m, demi-axe vertical = PA = ${q4} m.`}]; },
    /* robot en virage */
    ()=>{ const e=rnd([0.3,0.4,0.5]), R=rnd([1,1.5,2]), v=rnd([0.5,0.8,1.2]), w=v/R, ve=w*(R+e/2);
      return [{fig:f2_cin_virage({R:`${nf(R,1)} m`,e:`${nf(e,1)} m`,v:`${nf(v,1)} m/s`,ask:"w"}),ctx:`Un robot à deux roues motrices (écart entre les roues e = ${nf(e,1)} m) décrit un cercle de rayon R = ${nf(R,1)} m, mesuré au milieu de l'essieu, à la vitesse v = ${nf(v,1)} m/s.`,q:"Quelle est la vitesse angulaire ω du robot autour du centre du virage ?",type:"num",ans:w,tolR:0.02,unit:"rad/s",
          expl:`Le robot tourne autour du centre fixe du virage : c'est une rotation. ${F("v = R·ω")} donc ω = ${nf(v,1)} / ${nf(R,1)} = ${U(w,"rad/s")}.`},
        {fig:f2_cin_virage({R:`${nf(R,1)} m`,e:`${nf(e,1)} m`,v:`${nf(v,1)} m/s`,ask:"ve"}),q:"Quelle est la vitesse du point de contact de la roue extérieure, à R + e/2 du centre ?",type:"num",ans:ve,tolR:0.02,unit:"m/s",
          expl:`En rotation, la vitesse est proportionnelle à la distance au centre : v_ext = ω·(R + e/2) = ${nf(w,3)} × ${nf(R+e/2,2)} = ${U(ve,"m/s")}. La roue intérieure va moins vite : ${nf(w*(R-e/2),3)} m/s.`}]; },
    /* motoréducteur + roue : vitesse, puis exigence */
    ()=>{ const o=draw(()=>{ const Nm=rnd([3000,4500,6000]), k=rnd([15,20,25,30]), D=rnd([120,150,200,250]), v=Nm/k*2*Math.PI/60*D/2000*3.6, vr=rnd([4,5,6,8,10]); return {Nm,k,D,v,vr}; }, o=>far(o.v,o.vr,0.05));
      const ok=o.v>=o.vr;
      return [{fig:f2_cin_robotTr({Nm:`N = ${nf(o.Nm,0)} tr/min`,r:`r = 1/${o.k}`,D:`D = ${o.D} mm`,v:"v = ? km/h"}),ctx:`Un robot est entraîné par un moteur tournant à ${nf(o.Nm,0)} tr/min, suivi d'un réducteur de rapport 1/${o.k}, puis de roues de diamètre ${o.D} mm (sans glissement).`,q:"Quelle est la vitesse du robot en km/h ?",type:"num",ans:o.v,tolR:0.02,unit:"km/h",
          expl:`Roue : ${nf(o.Nm,0)} / ${o.k} = ${nf(o.Nm/o.k,1)} tr/min, soit ω = ${nf(o.Nm/o.k*2*Math.PI/60,2)} rad/s. v = R·ω = ${nf(o.D/2000,3)} × ${nf(o.Nm/o.k*2*Math.PI/60,2)} = ${nf(o.v/3.6,3)} m/s = ${U(o.v,"km/h")}.`},
        {q:`Exigence : « vitesse d'au moins ${o.vr} km/h ». Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,expl:`${nf(o.v,2)} km/h ${ok?"≥":"<"} ${o.vr} km/h : l'exigence ${ok?"est":"n'est pas"} satisfaite.`}]; },
    /* distance d'arrêt d'un véhicule autonome */
    ()=>{ const o=draw(()=>{ const vk=rnd([30,50,70,90]), tr=rnd([0.5,0.8,1]), a=rnd([5,6,7]), Dob=rnd([15,20,30,40,50,60,70,80]); const v=vk/3.6; return {vk,tr,a,Dob,d:v*tr+v*v/(2*a)}; }, o=>far(o.d,o.Dob,0.08));
      const v=o.vk/3.6, ok=o.d<=o.Dob;
      return [{fig:f2_cin_freinage({v:o.vk,tr:nf(o.tr,1),a:o.a,mode:"d"}),ctx:`Un véhicule autonome roule à ${o.vk} km/h. Entre la détection d'un obstacle et le début du freinage, il s'écoule ${nf(o.tr,1)} s ; il freine ensuite avec une décélération constante de ${o.a} m/s².`,q:"Calcule la distance d'arrêt, depuis la détection.",type:"num",ans:o.d,tolR:0.02,unit:"m",
          expl:`v = ${nf(v,2)} m/s. Pendant le délai (vitesse constante) : ${nf(v,2)} × ${nf(o.tr,1)} = ${nf(v*o.tr,2)} m. Freinage : ${F("v²/(2a)")} = ${nf(v*v/(2*o.a),2)} m. Total : ${U(o.d,"m")}.`},
        {fig:f2_cin_freinage({v:o.vk,D:o.Dob,mode:"obs"}),q:`L'obstacle est détecté à ${o.Dob} m. Le véhicule s'arrête-t-il avant ?`,type:"ch",ch:YN,ok:ok?0:1,expl:`${nf(o.d,1)} m ${ok?"≤":">"} ${o.Dob} m : ${ok?"le véhicule s'arrête avant l'obstacle.":"le véhicule ne s'arrête pas à temps."}`}]; },
    /* parallélogramme : vitesse et rayon de trajectoire de M */
    ()=>{ const th=rnd([55,62,70]), R=rnd([0.3,0.4,0.5]), w=rnd([0.8,1.2,1.5,2]), s=R/120, A=[120*Math.cos(rad(th)),-120*Math.sin(rad(th))], O1M=Math.hypot(A[0]-4,A[1]-58)*s, fig=sParallelo({th});
      return [{fig,data:`O1A = O2B = ${nf(R,2)} m · à cet instant O1M = ${nf(O1M,2)} m · ω(1/0) = ${nf(w,1)} rad/s`,q:"Quelle est la vitesse du point M de la plaque 3 par rapport au bâti 0 ?",type:"num",ans:R*w,tolR:0.02,unit:"m/s",
          expl:`La plaque 3 est en translation : tous ses points ont la même vitesse, celle de A. A est en rotation autour de O1 : ${F("v = O1A·ω")} = ${nf(R,2)} × ${nf(w,1)} = ${U(R*w,"m/s")}. Piège : O1M ne sert à rien, M ne tourne pas autour de O1.`},
        {fig,q:"Quel est le rayon de l'arc de cercle décrit par M ?",type:"num",ans:R,tolR:0.02,unit:"m",expl:`En translation circulaire, tous les points décrivent des cercles de même rayon que celui de A : ${U(R,"m")} (= O1A), de centre décalé par rapport à O1.`}]; },
    /* drone et vent latéral */
    ()=>{ const va=rnd([8,10,12,15]), vw=rnd([3,4,5,6]), v=Math.hypot(va,vw), al=deg(Math.atan(vw/va));
      return [{fig:f2_cin_vent({va,vw,ask:"v"}),ctx:`Un drone vole vers le nord à ${va} m/s par rapport à l'air. Un vent d'ouest (qui souffle vers l'est) fait avancer l'air à ${vw} m/s par rapport au sol.`,q:"Quelle est la vitesse du drone par rapport au sol ?",type:"num",ans:v,tolR:0.02,unit:"m/s",
          expl:`${F("V(drone/sol) = V(drone/air) + V(air/sol)")} : les deux vecteurs sont perpendiculaires, donc v = √(${va}² + ${vw}²) = ${U(v,"m/s")}.`},
        {fig:f2_cin_vent({va,vw,ask:"a"}),q:"De quel angle, en degrés, sa trajectoire est-elle déviée vers l'est par rapport au nord ?",type:"num",ans:al,tolR:0.02,unit:"°",expl:`tan α = ${vw} / ${va}, donc α = arctan(${nf(vw/va,3)}) = ${U(al,"°")}.`}]; },
    /* vitesse moyenne sur un trapèze */
    ()=>{ const t1=rnd([2,3]), t2=t1+rnd([4,5,6]), t3=t2+rnd([2,3]), vv=rnd([0.2,0.25,0.3]), d=vv*(t3+t2-t1)/2, vm=d/t3;
      return {fig:sTrap({t1,t2,t3,v:vv}),ctx:"Loi de vitesse d'un portail coulissant, de l'ouverture à l'arrêt.",q:"Quelle est la vitesse moyenne du portail sur l'ensemble du mouvement ?",type:"num",ans:vm,tolR:0.02,unit:"m/s",
        expl:`Distance = aire du trapèze = ${nf(vv,2)} × (${t3} + ${t2} − ${t1}) / 2 = ${nf(d,3)} m. ${F("v moy = d / durée")} = ${nf(d,3)} / ${t3} = ${U(vm,"m/s")}. Ce n'est ni v max (${nf(vv,2)}) ni v max / 2.`}; },
    /* porte de garage : points B et C */
    ()=>{ const fig=fx_cine_garage({psi:rnd([-38,-28,-18,-6]),M:1}), ctx=CTXM+" Le galet de centre A roule dans le rail horizontal ; M est le milieu du segment [AC] de la porte.";
      return [{fig,ctx,type:"ch",grid:true,ch:TRAJ,ok:3,q:"Porte de garage basculante : quelle est la trajectoire du point M, milieu de [AC], par rapport au bâti 0 ?",
          expl:"M n'appartient qu'à la porte 2, en mouvement plan général, mais cela ne suffit pas pour conclure : un point d'un solide en mouvement plan général peut avoir une trajectoire simple (le milieu de l'échelle décrit un arc de cercle, cela se démontre). Ici on construit la trajectoire de M point par point : partant de la porte fermée, M part presque horizontalement puis remonte, sa courbure varie et change même de sens (forme en S). Ce n'est ni un segment, ni un arc de cercle, ni une ellipse : quelconque."},
        {fig,ctx,type:"ch",grid:true,ch:TRAJ,ok:1,q:"Quelle est la trajectoire du point C, articulation entre le bras 1 et la porte 2, par rapport au bâti 0 ?",
          expl:"C appartient aussi au bras 1, en rotation autour de O : C décrit un arc de cercle de centre O et de rayon OC. Pour un point commun à deux pièces, on raisonne sur la pièce dont le mouvement est simple."}]; }
  ]
};
/* ======================================================================
   v2 · Cinématique (meca-cinematique) : courbes et documents à lire, verbes de l'épreuve, conclusions rédigées.
   Les questions de reconnaissance des mouvements et des trajectoires sur les schémas de mécanismes (déjà sans
   données dans l'énoncé) sont gardées au niveau 1.
   ====================================================================== */
{
const sb=(b,i)=>`${b}<sub>${i}</sub>`, TPI=2*Math.PI, sat=b=>b?"est satisfaite":"n'est pas satisfaite";
const trou=(ok,wrong,m)=>{ const o=shuffle([...new Set([ok,...wrong])]); return {o,ok:o.indexOf(ok),m}; };
/* réponses fausses typiques : on retire celles qui tombent sur la bonne réponse, et les doublons */
const dgs=(ans,l)=>l.filter((d,i)=>d.v>0&&Math.abs(d.v-ans)>0.03*Math.abs(ans)&&l.findIndex(e=>Math.abs(e.v-d.v)<=1e-9*Math.abs(d.v))===i);
const SYSC=[{n:"chariot de transfert",a:"Le chariot",le:"du chariot"},{n:"ascenseur",a:"La cabine",le:"de la cabine"},{n:"navette autonome",a:"La navette",le:"de la navette"},{n:"axe linéaire de machine",a:"Le chariot",le:"du chariot"}];
/* profil de vitesse en trapèze, lisible sur le quadrillage : t1 fin de l'accélération, t2 début du freinage, t3 arrêt, V palier */
const trap=()=>{ const t1=rnd([2,3,4]), tp=rnd([3,4,5,6,8]), td=rnd([2,3,4]), t2=t1+tp, t3=t2+td, pet=Math.random()<.5, V=pet?rnd([0.4,0.6,0.8,1,1.2]):rnd([1.5,2,2.5,3]), ys=pet?0.2:0.5, xs=t3<=10?1:2;
  return {t1,t2,t3,tp,td,V,ys,xs,xm:Math.ceil((t3+0.5)/xs)*xs,ym:Number((V+ys).toFixed(1))}; };
const figTrap=(p,n,titre)=>DOC(n,titre,d2Courbe({pts:[[0,0],[p.t1,p.V],[p.t2,p.V],[p.t3,0]],xm:p.xm,ym:p.ym,xs:p.xs,ys:p.ys,sub:p.xs===2?2:1,xl:"t (s)",yl:"v (m/s)",label:"Vitesse en fonction du temps : une montée, un palier, une descente jusqu'à l'arrêt"}));
const donTrap=p=>`courbe v(t) : départ arrêté ; ${nf(p.V)} m/s de ${p.t1} s à ${p.t2} s ; arrêt à ${p.t3} s`;
/* conclusion rédigée d'une étude, sur une exigence « au plus » : satisfaite si val ≤ lim */
const conclure=o=>{ const phm=o.ph.charAt(0).toLowerCase()+o.ph.slice(1), oui=o.val<=o.lim, mot=oui?"inférieur":"supérieur", V=`${S3(o.val)} ${o.u}`, Lm=`${nf(o.lim,3)} ${o.u}`, pg=oui?"plus petit":"plus grand";
  return {q:o.q,type:"red",don:o.don,
    ...mcw(`L'exigence ${o.exi} ${sat(oui)} : ${phm} ${V}, ${oui?"moins":"plus"} que la limite de ${Lm}.`,[
      [`L'exigence ${o.exi} ${sat(!oui)} : ${phm} ${V}, ${oui?"plus":"moins"} que la limite de ${Lm}.`,`compare les nombres : ${S3(o.val)} est ${pg} que ${nf(o.lim,3)}.`],
      [`L'exigence ${o.exi} ${sat(oui)}, car ${o.faux}.`,o.fauxW],
      [`On ne peut pas conclure : il manque une donnée.`,`les deux valeurs à comparer sont connues : ${V} (calculé) et ${Lm} (exigence ${o.exi}).`]]),
    elements:[{t:`Donne ${o.quoi} (environ ${V})`,p:1},{t:`Donne la valeur exigée (${o.limTxt})`,p:1},{t:`Compare les deux valeurs`,p:1},{t:`Conclut que l'exigence ${o.exi} ${sat(oui)}`,p:2}],
    modele:`${o.ph} ${V}. C'est ${mot} à la limite de ${Lm} : l'exigence ${o.exi} ${sat(oui)}.`,
    iaPlus:`Résultat des questions précédentes : ${o.quoi} = ${V}. Exigence ${o.exi} : ${o.limTxt}.`,
    expl:`${V} est ${mot} à ${Lm} : l'exigence ${o.exi} ${sat(oui)}.`,
    lire:o.lire,
    met:[`Une conclusion complète donne la valeur trouvée, la valeur exigée, la comparaison, puis la réponse.`,`Valeur trouvée : ${F(V)}. Valeur exigée : ${F(Lm)} au plus.`,`${S3(o.val)} est ${pg} que ${nf(o.lim,3)} : l'exigence ${o.exi} ${sat(oui)}${oui?"":". "+o.remede}.`],
    piege:`Conclure sans citer les deux valeurs, ou comparer deux grandeurs qui n'ont pas la même unité.`,
    ret:`Conclure = la valeur trouvée, la valeur exigée, la comparaison, la réponse.`}; };

const C2N1=[
  /* c0 · relever la vitesse du palier sur la courbe v(t) */
  ()=>{ const p=trap(), s=rnd(SYSC), don=donTrap(p);
    return {fig:figTrap(p,1,`vitesse ${s.le} pendant un déplacement (${s.n})`),don,q:`À l'aide de la figure 1, relève la vitesse ${s.le} pendant la phase à vitesse constante.`,type:"num",ans:p.V,tolR:0.02,unit:"m/s",
      expl:`Entre ${p.t1} s et ${p.t2} s, la courbe est horizontale : ${F(`v = ${nf(p.V)} m/s`)}.`,
      lire:`Figure 1 : le palier horizontal, entre ${p.t1} s et ${p.t2} s. Sa hauteur se lit sur l'axe vertical.`,
      met:[`Repère la partie horizontale de la courbe : la vitesse n'y change pas.`,`Lis sa hauteur sur l'axe vertical : ${F(`v = ${nf(p.V)} m/s`)}.`],
      piege:`Lire une valeur sur l'axe horizontal : c'est un temps, pas une vitesse.`,
      ret:`Sur une courbe v(t), une partie horizontale est une phase à vitesse constante.`,
      diag:dgs(p.V,[{v:p.t1,m:`tu as lu ${p.t1} sur l'axe horizontal : c'est l'instant où le palier commence, en secondes. La vitesse se lit sur l'axe vertical.`},{v:p.t2,m:`tu as lu ${p.t2} sur l'axe horizontal : c'est l'instant où le palier finit, en secondes. La vitesse se lit sur l'axe vertical.`},{v:p.tp,m:`tu as donné la durée du palier. La question demande la vitesse : elle se lit sur l'axe vertical.`},{v:p.ym,m:`tu as lu le haut de l'axe vertical. Lis la hauteur du palier.`}])}; },
  /* c1 · relever la durée d'une phase */
  ()=>{ const p=trap(), s=rnd(SYSC), k=rnd([0,1,2]), don=donTrap(p), PH=[["d'accélération",0,p.t1],["à vitesse constante",p.t1,p.t2],["de freinage",p.t2,p.t3]][k], d=PH[2]-PH[1];
    return {fig:figTrap(p,1,`vitesse ${s.le} pendant un déplacement (${s.n})`),don,q:`À l'aide de la figure 1, relève la durée de la phase ${PH[0]}.`,type:"num",ans:d,tolR:0.02,unit:"s",
      expl:`La phase ${PH[0]} va de ${PH[1]} s à ${PH[2]} s : elle dure ${F(`${PH[2]} − ${PH[1]} = ${d} s`)}.`,
      lire:`Figure 1 : la phase ${PH[0]} est la partie ${["qui monte","horizontale","qui descend"][k]} de la courbe, de ${PH[1]} s à ${PH[2]} s.`,
      met:[`Repère la partie ${["qui monte","horizontale","qui descend"][k]} de la courbe.`,`Lis l'instant où elle commence (${PH[1]} s) et l'instant où elle finit (${PH[2]} s) sur l'axe horizontal.`,`Durée : ${F(`${PH[2]} − ${PH[1]} = ${d} s`)}.`],
      piege:`Donner l'instant de fin de la phase. Une durée est la différence entre deux instants.`,
      ret:`Durée d'une phase = instant de fin − instant de début.`,
      diag:dgs(d,[{v:PH[2],m:`tu as donné l'instant où la phase finit (${PH[2]} s). La durée est la différence entre la fin et le début.`},{v:PH[1],m:`tu as donné l'instant où la phase commence. La durée est la différence entre la fin et le début.`},{v:p.V,m:`tu as lu une vitesse, sur l'axe vertical. Une durée se lit sur l'axe horizontal.`},{v:p.t3,m:`tu as donné la durée de tout le déplacement. La question porte sur une seule phase.`}])}; },
  /* c2 · nature du mouvement sur une phase */
  ()=>{ const p=trap(), s=rnd(SYSC), k=rnd([0,1,2]), don=donTrap(p), I=[[0,p.t1],[p.t1,p.t2],[p.t2,p.t3]][k];
    const NAT=[{t:"Uniformément accéléré : la vitesse augmente régulièrement.",w:"sur cet intervalle, la courbe ne monte pas."},{t:"Uniforme : la vitesse reste constante.",w:"sur cet intervalle, la courbe n'est pas horizontale : la vitesse change."},{t:"Uniformément décéléré : la vitesse diminue régulièrement.",w:"sur cet intervalle, la courbe ne descend pas."},{t:"À l'arrêt : la vitesse reste nulle.",w:"sur cet intervalle, la courbe n'est pas posée sur l'axe horizontal : la vitesse n'est pas nulle."}];
    return {fig:figTrap(p,1,`vitesse ${s.le} pendant un déplacement en ligne droite (${s.n})`),don,q:`Entre ${I[0]} s et ${I[1]} s, quel est le mouvement ${s.le} ? Justifie avec la figure 1.`,type:"ch",
      ...mcw(NAT[k].t,NAT.filter((x,i)=>i!==k).map(x=>[x.t,x.w])),
      expl:`Entre ${I[0]} s et ${I[1]} s, la courbe ${["monte en ligne droite : la vitesse augmente régulièrement","est horizontale : la vitesse ne change pas","descend en ligne droite : la vitesse diminue régulièrement"][k]}.`,
      lire:`Figure 1 : la partie de la courbe comprise entre ${I[0]} s et ${I[1]} s.`,
      met:[`Repère l'intervalle sur l'axe horizontal, puis regarde la forme de la courbe au-dessus.`,`Droite qui monte : la vitesse augmente régulièrement. Droite horizontale : vitesse constante. Droite qui descend : la vitesse diminue régulièrement.`,`Ici la courbe ${["monte","est horizontale","descend"][k]} : le mouvement est ${["uniformément accéléré","uniforme","uniformément décéléré"][k]}.`],
      piege:`Confondre la courbe v(t) avec la trajectoire : une courbe qui monte ne veut pas dire que l'objet monte.`,
      ret:`Sur v(t) : droite inclinée = accélération constante ; droite horizontale = vitesse constante.`}; },
  /* c3 · relever une vitesse dans le diagramme des exigences et la convertir en m/s */
  ()=>{ const s=rnd([{n:"fauteuil roulant électrique",a:"Le fauteuil",V:[6,8,10]},{n:"trottinette électrique",a:"La trottinette",V:[20,25]},{n:"robot de livraison",a:"Le robot",V:[6,9,12]},{n:"scooter électrique",a:"Le scooter",V:[45,50]},{n:"vélo à assistance électrique",a:"Le vélo",V:[25,27]}]), Vk=rnd(s.V), v=Vk/3.6, au=rnd([15,20,30,40]);
    return {fig:DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Vitesse",txt:`${s.a} doit atteindre ${Vk} km/h sur le plat.`},{id:"1.2",nom:"Autonomie",txt:`${s.a} doit parcourir ${au} km sans recharge.`}]})),
      don:`exigence 1.1 : ${Vk} km/h ; exigence 1.2 : ${au} km`,q:`À l'aide de la figure 1, relève la vitesse exigée et exprime-la en m/s.`,type:"num",ans:v,tolR:0.01,unit:"m/s",
      expl:`Exigence 1.1 : ${Vk} km/h, soit ${FRAC(Vk,"3,6")} = ${U(v,"m/s")}.`,
      lire:`Figure 1, exigence 1.1 « Vitesse » : ${Vk} km/h. L'exigence 1.2 donne une distance : elle ne sert pas ici.`,
      met:[`Relève la vitesse dans l'exigence 1.1 : ${F(`${Vk} km/h`)}.`,`1 km = 1 000 m et 1 h = 3 600 s : pour passer des km/h aux m/s, on divise par 3,6.`,`${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`],
      piege:`Multiplier par 3,6 : c'est pour passer des m/s aux km/h.`,
      ret:`km/h → m/s : on divise par 3,6. m/s → km/h : on multiplie par 3,6.`,
      diag:dgs(v,[{v:Vk*3.6,m:`tu as multiplié par 3,6. Pour passer des km/h aux m/s, on divise par 3,6.`},{v:Vk,m:`tu as recopié la valeur en km/h. La question demande des m/s : divise par 3,6.`},{v:au,m:`tu as relevé l'exigence 1.2 : c'est une distance. La vitesse est dans l'exigence 1.1.`},{v:Vk/60,m:`tu as divisé par 60. Une heure vaut 3 600 s et un kilomètre 1 000 m : on divise par 3,6.`}])}; },
  /* c4 · vitesse angulaire à partir de la fréquence de rotation lue dans les caractéristiques */
  ()=>{ const N=rnd([750,1000,1450,1500,2800,3000]), Un=rnd([12,24,48]), P=rnd([90,120,180,250]), w=TPI*N/60;
    return {fig:DOC(1,"caractéristiques du moteur",d2Fiche({lignes:[["Tension nominale",`${Un} V`],["Puissance utile",`${P} W`],["Fréquence de rotation nominale",`${nf(N,0)} tr/min`]]})),
      don:`moteur : ${N} tr/min ; ${Un} V ; ${P} W`,q:`À l'aide de la figure 1, détermine la vitesse angulaire ω du moteur, en rad/s, à sa fréquence de rotation nominale.`,type:"num",ans:w,tolR:0.01,unit:"rad/s",
      expl:`${F(`ω = ${FRAC("2π·N","60")}`)} = ${FRAC(`2π × ${nf(N,0)}`,"60")} = ${U(w,"rad/s")}.`,
      lire:`Figure 1, ligne « Fréquence de rotation nominale » : ${nf(N,0)} tr/min. La tension et la puissance ne servent pas ici.`,
      met:[`Relève la fréquence de rotation : ${F(`N = ${nf(N,0)} tr/min`)}.`,`Un tour vaut 2π radians et une minute vaut 60 secondes : ${F(`ω = ${FRAC("2π·N","60")}`)}.`,`${F(`ω = ${FRAC(`2π × ${nf(N,0)}`,"60")} = ${S3(w)} rad/s`)}.`],
      piege:`Diviser seulement par 60 : on obtient des tours par seconde, pas des radians par seconde.`,
      ret:`${F(`ω = ${FRAC("2π·N","60")}`)} (N en tr/min, ω en rad/s).`,
      diag:dgs(w,[{v:N/60,m:`tu as divisé par 60 : ta valeur est en tours par seconde. Multiplie encore par 2π pour avoir des rad/s.`},{v:N*TPI,m:`tu as multiplié par 2π sans diviser par 60 : ta valeur est en radians par minute.`},{v:N,m:`tu as recopié la valeur en tr/min. La question demande des rad/s.`},{v:N*60/TPI,m:`tu as fait la conversion à l'envers. Des tr/min aux rad/s, on multiplie par 2π et on divise par 60.`}])}; },
  /* c5 · reconnaître une conclusion complète : valeur trouvée, valeur exigée, comparaison, réponse */
  ()=>{ const c=rnd([{d:"du diagramme des exigences d'un ascenseur",nom:"Confort",ex:x=>`L'accélération de la cabine ne doit pas dépasser ${x} m/s².`,g:"Accélération calculée",u:"m/s²",L:[0.8,1,1.2,1.5],ph:v=>`L'accélération de la cabine vaut ${v} m/s²`},
      {d:"du diagramme des exigences d'un chariot autonome",nom:"Arrêt d'urgence",ex:x=>`Le chariot doit s'arrêter en moins de ${x} m.`,g:"Distance d'arrêt calculée",u:"m",L:[1.5,2,2.5,3],ph:v=>`Le chariot s'arrête en ${v} m`},
      {d:"du diagramme des exigences d'une barrière levante",nom:"Durée d'ouverture",ex:x=>`La lisse doit s'ouvrir en moins de ${x} s.`,g:"Durée d'ouverture calculée",u:"s",L:[3,4,5,6],ph:v=>`La lisse s'ouvre en ${v} s`}]);
    const X=rnd(c.L), oui=Math.random()<.5, val=Number((X*(oui?rnd([.72,.8,.86]):rnd([1.14,1.22,1.3]))).toPrecision(3)), v=nf(val,3), x=nf(X), mot=oui?"inférieur":"supérieur";
    return {fig:DOC(1,`extrait ${c.d}`,d2Exig({reqs:[{id:"1.1",nom:c.nom,txt:c.ex(x)}]}))+DOC(2,"résultat de l'étude",d2Fiche({lignes:[[c.g,`${v} ${c.u}`]]})),
      q:`Quatre élèves concluent sur l'exigence 1.1. Quelle copie donne une conclusion complète et juste ?`,type:"ch",
      ...mcw(`« ${c.ph(v)}. C'est ${mot} à la limite de ${x} ${c.u} : l'exigence 1.1 ${sat(oui)}. »`,[
        [`« L'exigence 1.1 ${sat(oui)}. »`,`la réponse est juste, mais aucune valeur ne la justifie. À l'écrit, une conclusion sans nombres ne rapporte pas tous les points.`],
        [`« ${c.ph(v)} et l'exigence 1.1 fixe la limite à ${x} ${c.u}. »`,`les deux valeurs sont citées, mais la copie ne les compare pas et ne dit pas si l'exigence est satisfaite.`],
        [`« ${c.ph(v)}. C'est ${mot} à la limite de ${x} ${c.u} : l'exigence 1.1 ${sat(!oui)}. »`,`la comparaison est juste, mais la réponse la contredit : ${v} ${c.u} ${oui?"reste sous":"dépasse"} la limite de ${x} ${c.u}.`]]),
      don:`exigence 1.1 : ${x} ${c.u} au plus ; valeur calculée ${v} ${c.u}`,
      expl:`${v} ${c.u} est ${mot} à ${x} ${c.u} : l'exigence 1.1 ${sat(oui)}. La bonne copie donne les deux valeurs, les compare et répond.`,
      lire:`Figure 1, exigence 1.1 : ${x} ${c.u} au plus. Figure 2 : valeur calculée, ${v} ${c.u}.`,
      met:[`Une conclusion complète contient quatre choses : la valeur trouvée, la valeur exigée, la comparaison, la réponse.`,`Valeur trouvée : ${F(`${v} ${c.u}`)}. Valeur exigée : ${F(`${x} ${c.u}`)} au plus.`,`${v} est ${oui?"plus petit":"plus grand"} que ${x} : l'exigence 1.1 ${sat(oui)}.`],
      piege:`Répondre « oui » ou « non » sans les nombres : la réponse peut être juste, elle n'est pas justifiée.`,
      ret:`Conclure = la valeur trouvée, la valeur exigée, la comparaison, la réponse.`}; }
];

const C2N2=[
  /* d0 · accélération = pente de v(t), puis conclusion à compléter sur une exigence */
  ()=>{ const o=draw(()=>{ const p=trap(), a=p.V/p.t1, Ax=rnd([0.2,0.3,0.4,0.5,0.6,0.8,1,1.2,1.5]); return {p,a,Ax}; },o=>far(o.a,o.Ax,0.1)&&o.a<2.2*o.Ax&&o.a>o.Ax/2.2);
    const {p,a,Ax}=o, s=rnd(SYSC), oui=a<=Ax, don=`${donTrap(p)} ; exigence 1.2 : ${nf(Ax)} m/s² au plus`;
    const fig=figTrap(p,1,`vitesse ${s.le} pendant un déplacement (${s.n})`)+DOC(2,`extrait du diagramme des exigences (${s.n})`,d2Exig({reqs:[{id:"1.2",nom:"Démarrage en douceur",txt:`L'accélération ${s.le} ne doit pas dépasser ${nf(Ax)} m/s².`}]}));
    return [{fig,don,q:`À l'aide de la figure 1, détermine l'accélération ${s.le} pendant la phase de démarrage.`,nom:"a",type:"num",ans:a,tolR:0.015,unit:"m/s²",
        expl:`${F(`a = ${FRAC("Δv","Δt")}`)} = ${FRAC(nf(p.V),p.t1)} = ${U(a,"m/s²")}.`,
        lire:`Figure 1 : pendant le démarrage, la vitesse passe de 0 à ${nf(p.V)} m/s en ${p.t1} s.`,
        met:[`L'accélération est la pente de la courbe v(t) : ${F(`a = ${FRAC("Δv","Δt")}`)}.`,`Pendant le démarrage : ${F(`Δv = ${nf(p.V)} m/s`)} et ${F(`Δt = ${p.t1} s`)}.`,`${F(`a = ${FRAC(nf(p.V),p.t1)} = ${S3(a)} m/s²`)}.`],
        piege:`Diviser par la durée de tout le déplacement : seule la durée du démarrage compte.`,
        ret:`Accélération = pente de v(t) : ${F(`a = ${FRAC("Δv","Δt")}`)}, en m/s².`,
        diag:dgs(a,[{v:p.V*p.t1,m:`tu as multiplié la vitesse par la durée. L'accélération est une pente : on divise la variation de vitesse par la durée.`},{v:p.V/p.t3,m:`tu as divisé par la durée de tout le déplacement (${p.t3} s). Le démarrage ne dure que ${p.t1} s.`},{v:p.V/p.t2,m:`tu as divisé par ${p.t2} s. Le démarrage finit à ${p.t1} s.`},{v:p.t1/p.V,m:`tu as divisé la durée par la vitesse. C'est l'inverse : on divise la variation de vitesse par la durée.`},{v:p.V,m:`tu as donné la vitesse atteinte. L'accélération est la variation de vitesse divisée par la durée.`}])},
      {q:`Complète la conclusion sur l'exigence 1.2 (figure 2).`,type:"trous",don,
        phr:[`Pendant le démarrage, l'accélération ${s.le} vaut `,trou(`${S3(a)} m/s²`,[`${nf(p.V)} m/s²`,`${S3(p.V*p.t1)} m/s²`],`La valeur à citer est l'accélération que tu viens de calculer : ${S3(a)} m/s².`),`. C'est `,
          trou(oui?"inférieur":"supérieur",[oui?"supérieur":"inférieur"],`Compare les deux valeurs : ${S3(a)} est ${oui?"plus petit":"plus grand"} que ${nf(Ax)}.`),` à la limite de ${nf(Ax)} m/s² : l'exigence 1.2 `,
          trou(oui?"est":"n'est pas",[oui?"n'est pas":"est"],`L'accélération ne doit pas dépasser ${nf(Ax)} m/s² : avec ${S3(a)} m/s², l'exigence 1.2 ${sat(oui)}.`),` satisfaite.`],
        expl:`${S3(a)} m/s² est ${oui?"inférieur":"supérieur"} à ${nf(Ax)} m/s² : l'exigence 1.2 ${sat(oui)}.`,
        lire:`Figure 2, exigence 1.2 : ${nf(Ax)} m/s² au plus. Question précédente : ${S3(a)} m/s².`,
        met:[`Une conclusion complète donne la valeur trouvée, la valeur exigée, la comparaison, puis la réponse.`,`Valeur trouvée : ${F(`${S3(a)} m/s²`)}. Valeur exigée : ${F(`${nf(Ax)} m/s²`)} au plus.`,`${S3(a)} est ${oui?"plus petit":"plus grand"} que ${nf(Ax)} : l'exigence 1.2 ${sat(oui)}${oui?"":". Il faudrait démarrer plus lentement : une phase d'accélération plus longue"}.`],
        piege:`Citer la vitesse à la place de l'accélération : l'exigence porte sur une accélération, en m/s².`,
        ret:`Conclure = la valeur trouvée, la valeur exigée, la comparaison, la réponse.`}]; },
  /* d1 · distance = aire sous v(t) : triangle de l'accélération, puis trapèze entier */
  ()=>{ const p=trap(), s=rnd(SYSC), don=donTrap(p), d1=p.V*p.t1/2, d2=p.V*p.tp, d3=p.V*p.td/2, D=d1+d2+d3;
    return [{fig:figTrap(p,1,`vitesse ${s.le} pendant un déplacement (${s.n})`),don,q:`À l'aide de la figure 1, détermine la distance ${sb("d","1")} parcourue pendant la phase d'accélération.`,nom:sb("d","1"),type:"num",ans:d1,tolR:0.015,unit:"m",
        expl:`Aire du triangle sous la courbe : ${F(`d<sub>1</sub> = ${FRAC(`${p.t1} × ${nf(p.V)}`,2)}`)} = ${U(d1,"m")}.`,
        lire:`Figure 1 : pendant l'accélération, de 0 s à ${p.t1} s, la vitesse monte de 0 à ${nf(p.V)} m/s.`,
        met:[`La distance parcourue est l'aire sous la courbe v(t).`,`Pendant l'accélération, cette aire est un triangle de base ${p.t1} s et de hauteur ${nf(p.V)} m/s.`,`${F(`d<sub>1</sub> = ${FRAC(`${p.t1} × ${nf(p.V)}`,2)} = ${S3(d1)} m`)}.`],
        piege:`Oublier de diviser par 2 : on calcule alors l'aire d'un rectangle, comme si la vitesse était maximale dès le départ.`,
        ret:`Distance parcourue = aire sous la courbe v(t).`,
        diag:dgs(d1,[{v:p.V*p.t1,m:`tu as calculé v × t, l'aire d'un rectangle. Pendant l'accélération, l'aire est un triangle : divise par 2.`},{v:p.V/p.t1,m:`tu as calculé la pente de la courbe : c'est l'accélération. La distance est l'aire sous la courbe.`},{v:p.V*p.t3/2,m:`tu as pris la durée de tout le déplacement. L'accélération finit à ${p.t1} s.`}])},
      {q:`Déduis-en la distance totale D parcourue pendant tout le déplacement.`,nom:"D",type:"num",ans:D,tolR:0.015,unit:"m",don,
        expl:`${S3(d1)} + ${nf(p.V)} × ${p.tp} + ${FRAC(`${p.td} × ${nf(p.V)}`,2)} = ${U(D,"m")}.`,
        lire:`Figure 1 : vitesse constante de ${p.t1} s à ${p.t2} s (${p.tp} s), freinage de ${p.t2} s à ${p.t3} s (${p.td} s).`,
        met:[`On ajoute les aires des trois phases.`,`Vitesse constante : un rectangle, ${F(`${nf(p.V)} × ${p.tp} = ${S3(d2)} m`)}.`,`Freinage : un triangle, ${F(`${FRAC(`${p.td} × ${nf(p.V)}`,2)} = ${S3(d3)} m`)}.`,`${F(`D = ${S3(d1)} + ${S3(d2)} + ${S3(d3)} = ${S3(D)} m`)}.`],
        piege:`Multiplier la vitesse maximale par la durée totale : pendant l'accélération et le freinage, la vitesse est plus petite.`,
        ret:`Trapèze de vitesse : distance = triangle + rectangle + triangle.`,
        diag:dgs(D,[{v:p.V*p.t3,m:`tu as multiplié la vitesse maximale par la durée totale. Pendant l'accélération et le freinage, la vitesse est plus petite : ces deux aires sont des triangles.`},{v:d2,m:`tu as compté seulement la phase à vitesse constante. Ajoute les distances de l'accélération et du freinage.`},{v:d1+d2,m:`tu as oublié la distance parcourue pendant le freinage.`},{v:2*d1+d2,m:`tu as compté le freinage comme l'accélération. Ici le freinage dure ${p.td} s.`}])}]; },
  /* d2 · vitesse exigée et diamètre de roue : vitesse angulaire, puis fréquence de rotation */
  ()=>{ const s=rnd([{n:"robot de livraison",a:"Le robot",V:[6,9,12],D:[200,250,300]},{n:"trottinette électrique",a:"La trottinette",V:[20,25],D:[200,250]},{n:"fauteuil roulant électrique",a:"Le fauteuil",V:[6,8,10],D:[300,320,350]},{n:"vélo à assistance électrique",a:"Le vélo",V:[25],D:[650,700]}]), Vk=rnd(s.V), D=rnd(s.D), v=Vk/3.6, R=D/2000, w=v/R, N=w*60/TPI;
    const fig=DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Vitesse",txt:`${s.a} doit rouler à ${Vk} km/h sur le plat.`}]}))+DOC(2,"caractéristiques d'une roue",d2Fiche({lignes:[["Diamètre",`${D} mm`],["Largeur",`${rnd([40,50,60])} mm`],["Masse",`${nf(rnd([1.2,1.8,2.5]))} kg`]]}));
    const don=`exigence 1.1 : ${Vk} km/h ; roue de diamètre ${D} mm`;
    return [{fig,don,q:`À l'aide des figures 1 et 2, détermine la vitesse angulaire ${sb("ω","r")} des roues, en rad/s, à la vitesse exigée. Les roues roulent sans glisser.`,nom:sb("ω","r"),type:"num",ans:w,tolR:0.01,unit:"rad/s",
        expl:`${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)} ; ${F(`ω<sub>r</sub> = ${FRAC("v","R")}`)} = ${FRAC(S3(v),nf(R,3))} = ${U(w,"rad/s")}.`,
        lire:`Figure 1, exigence 1.1 : ${Vk} km/h. Figure 2 : diamètre ${D} mm, donc ${F(`R = ${nf(R,3)} m`)}.`,
        met:[`Convertis la vitesse en m/s : ${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`,`Roulement sans glissement : ${F("v = R·ω<sub>r</sub>")}, donc ${F(`ω<sub>r</sub> = ${FRAC("v","R")}`)}, avec R en mètres.`,`${F(`ω<sub>r</sub> = ${FRAC(S3(v),nf(R,3))} = ${S3(w)} rad/s`)}.`],
        piege:`Garder la vitesse en km/h, ou prendre le diamètre à la place du rayon.`,
        ret:`${F("v = R·ω")} : v en m/s, R en m, ω en rad/s.`,
        diag:dgs(w,[{v:Vk/R,m:`tu as gardé la vitesse en km/h. Convertis-la en m/s avant de diviser par le rayon.`},{v:v/(2*R),m:`tu as divisé par le diamètre. Dans v = R·ω, R est le rayon.`},{v:v*R,m:`tu as multiplié la vitesse par le rayon. On isole ω : on divise la vitesse par le rayon.`},{v:v/(R*1000),m:`tu as laissé le rayon en millimètres. Convertis-le en mètres.`}])},
      {q:`Déduis-en la fréquence de rotation ${sb("N","r")} des roues, en tr/min.`,nom:sb("N","r"),type:"num",ans:N,tolR:0.01,unit:"tr/min",don,
        expl:`${F(`N<sub>r</sub> = ${FRAC("60·ω<sub>r</sub>","2π")}`)} = ${FRAC(`60 × ${S3(w)}`,"2π")} = ${U(N,"tr/min")}.`,
        lire:`Question précédente : ${F(`ω<sub>r</sub> = ${S3(w)} rad/s`)}.`,
        met:[`Un tour vaut 2π radians : en une seconde, la roue fait ${FRAC("ω<sub>r</sub>","2π")} tours.`,`En une minute, elle en fait 60 fois plus : ${F(`N<sub>r</sub> = ${FRAC("60·ω<sub>r</sub>","2π")}`)}.`,`${F(`N<sub>r</sub> = ${FRAC(`60 × ${S3(w)}`,"2π")} = ${S3(N)} tr/min`)}.`],
        piege:`Faire la conversion dans l'autre sens : multiplier par 2π et diviser par 60.`,
        ret:`${F(`N = ${FRAC("60·ω","2π")}`)} (ω en rad/s, N en tr/min).`,
        diag:dgs(N,[{v:w*TPI/60,m:`tu as fait la conversion à l'envers. Des rad/s aux tr/min, on multiplie par 60 et on divise par 2π.`},{v:w/TPI,m:`ta valeur est en tours par seconde. Multiplie par 60 pour avoir des tr/min.`},{v:w*60,m:`tu as multiplié par 60 sans diviser par 2π : ta valeur est en radians par minute.`}])}]; },
  /* d3 · courbe x(t) : vitesse = pente, puis durée d'un parcours */
  ()=>{ const ys=rnd([0.5,1,2]), X=rnd([3,4,5])*ys, T=rnd([4,5,6,8,10]), v=X/T, Lc=rnd([12,15,18,24,30]), xs=T<=6?1:2, t=Lc/v;
    const fig=DOC(1,"position d'un colis sur le convoyeur, relevée par un capteur",d2Courbe({pts:[[0,0],[T,X]],xm:T+xs,ym:X+ys,xs,ys,sub:xs===2?2:1,xl:"t (s)",yl:"x (m)",label:"Position en fonction du temps : une droite qui part de l'origine"}))+DOC(2,"caractéristiques du convoyeur",d2Fiche({lignes:[["Longueur",`${Lc} m`],["Largeur de la bande",`${rnd([400,500,600])} mm`],["Charge maximale",`${rnd([30,50,80])} kg`]]}));
    const don=`courbe x(t) : droite de 0 m à 0 s jusqu'à ${nf(X)} m à ${T} s ; convoyeur de longueur ${Lc} m`;
    return [{fig,don,q:`À l'aide de la figure 1, détermine la vitesse v du colis.`,nom:"v",type:"num",ans:v,tolR:0.015,unit:"m/s",
        expl:`${F(`v = ${FRAC("Δx","Δt")}`)} = ${FRAC(nf(X),T)} = ${U(v,"m/s")}.`,
        lire:`Figure 1 : la droite passe par l'origine et par le point (${T} s ; ${nf(X)} m).`,
        met:[`La courbe x(t) est une droite : la vitesse est constante, c'est la pente de la droite.`,`Lis un point de la droite : à ${F(`t = ${T} s`)}, ${F(`x = ${nf(X)} m`)}.`,`${F(`v = ${FRAC("Δx","Δt")} = ${FRAC(nf(X),T)} = ${S3(v)} m/s`)}.`],
        piege:`Donner la position lue sur la courbe : une position est en mètres, la vitesse est une pente, en m/s.`,
        ret:`Sur une courbe x(t), la vitesse est la pente : ${F(`v = ${FRAC("Δx","Δt")}`)}.`,
        diag:dgs(v,[{v:X*T,m:`tu as multiplié la position par la durée. La vitesse est une pente : on divise la distance par la durée.`},{v:T/X,m:`tu as divisé la durée par la distance. C'est l'inverse : on divise la distance par la durée.`},{v:X,m:`tu as donné la position lue sur la courbe, en mètres. La vitesse est la pente de la droite.`}])},
      {q:`Déduis-en la durée nécessaire pour qu'un colis parcoure toute la longueur du convoyeur (figure 2).`,type:"num",ans:t,tolR:0.015,unit:"s",don,
        expl:`${F(`t = ${FRAC("L","v")}`)} = ${FRAC(Lc,S3(v))} = ${U(t,"s")}.`,
        lire:`Figure 2, ligne « Longueur » : ${Lc} m. Question précédente : ${F(`v = ${S3(v)} m/s`)}.`,
        met:[`À vitesse constante : ${F("L = v·t")}, donc ${F(`t = ${FRAC("L","v")}`)}.`,`${F(`t = ${FRAC(Lc,S3(v))} = ${S3(t)} s`)}.`],
        piege:`Multiplier la longueur par la vitesse au lieu de diviser.`,
        ret:`Mouvement uniforme : ${F("d = v·t")}.`,
        diag:dgs(t,[{v:Lc*v,m:`tu as multiplié la longueur par la vitesse. On isole la durée : on divise la longueur par la vitesse.`},{v:v/Lc,m:`tu as divisé la vitesse par la longueur. C'est l'inverse : on divise la longueur par la vitesse.`},{v:T,m:`tu as relu la durée de la mesure sur la figure 1. Le convoyeur mesure ${Lc} m : calcule la durée avec la vitesse.`}])}]; },
  /* d4 · démarrage à accélération constante : durée pour atteindre la vitesse, puis distance */
  ()=>{ const s=rnd([{n:"tramway",a:"Le tramway",m:[38000,42000]},{n:"navette autonome",a:"La navette",m:[2800,3200]},{n:"bus électrique",a:"Le bus",m:[16000,18000]}]), Vk=rnd([18,27,36,45,54,72]), a=rnd([0.5,0.8,1,1.2,1.5]), v=Vk/3.6, t=v/a, d=a*t*t/2;
    const fig=DOC(1,`caractéristiques du véhicule (${s.n})`,d2Fiche({lignes:[["Vitesse de croisière",`${Vk} km/h`],["Accélération au démarrage",`${nf(a)} m/s²`],["Masse en charge",`${nf(rnd(s.m),0)} kg`]]}));
    const don=`vitesse de croisière ${Vk} km/h ; accélération ${nf(a)} m/s²`;
    return [{fig,don,q:`${s.a} démarre, à l'arrêt, avec une accélération constante. À l'aide de la figure 1, détermine la durée t nécessaire pour atteindre la vitesse de croisière.`,nom:"t",type:"num",ans:t,tolR:0.01,unit:"s",
        expl:`${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)} ; ${F(`t = ${FRAC("v","a")}`)} = ${FRAC(S3(v),nf(a))} = ${U(t,"s")}.`,
        lire:`Figure 1 : vitesse de croisière ${Vk} km/h, accélération ${nf(a)} m/s². La masse ne sert pas ici.`,
        met:[`Convertis la vitesse en m/s : ${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`,`Départ arrêté, accélération constante : ${F("v = a·t")}, donc ${F(`t = ${FRAC("v","a")}`)}.`,`${F(`t = ${FRAC(S3(v),nf(a))} = ${S3(t)} s`)}.`],
        piege:`Garder la vitesse en km/h : l'accélération est en m/s², il faut des m/s.`,
        ret:`Départ arrêté, accélération constante : ${F("v = a·t")}.`,
        diag:dgs(t,[{v:Vk/a,m:`tu as gardé la vitesse en km/h. Convertis-la en m/s (divise par 3,6) avant de diviser par l'accélération.`},{v:v*a,m:`tu as multiplié la vitesse par l'accélération. On isole la durée : on divise la vitesse par l'accélération.`},{v:a/v,m:`tu as divisé l'accélération par la vitesse. C'est l'inverse.`}])},
      {q:`Déduis-en la distance d parcourue pendant ce démarrage.`,nom:"d",type:"num",ans:d,tolR:0.015,unit:"m",don,
        expl:`${F(`d = ${FRAC("a·t²","2")}`)} = ${FRAC(`${nf(a)} × ${S3(t)}²`,2)} = ${U(d,"m")}.`,
        lire:`Figure 1 : accélération ${nf(a)} m/s². Question précédente : ${F(`t = ${S3(t)} s`)}.`,
        met:[`Départ arrêté, accélération constante : ${F(`d = ${FRAC("a·t²","2")}`)}.`,`${F(`d = ${FRAC(`${nf(a)} × ${S3(t)}²`,2)} = ${S3(d)} m`)}.`,`Autre façon : c'est l'aire du triangle sous v(t), ${F(`${FRAC("v·t","2")} = ${FRAC(`${S3(v)} × ${S3(t)}`,2)} = ${S3(d)} m`)}.`],
        piege:`Calculer v × t : c'est la distance à vitesse constante. Pendant le démarrage, la vitesse moyenne est la moitié de v.`,
        ret:`Départ arrêté : ${F(`d = ${FRAC("a·t²","2")}`)}.`,
        diag:dgs(d,[{v:v*t,m:`tu as calculé v × t, comme si la vitesse de croisière était atteinte dès le départ. Pendant le démarrage, la distance est la moitié : divise par 2.`},{v:a*t/2,m:`tu as oublié le carré : la durée est au carré dans la relation.`},{v:Vk*Vk/(2*a),m:`tu as utilisé la vitesse en km/h. Prends la durée de la question précédente, ou la vitesse en m/s.`}])}]; },
  /* d5 · rotation : vitesse angulaire moyenne (degrés → radians), puis vitesse de l'extrémité */
  ()=>{ const th=rnd([90,100,110,120]), t=rnd([0.5,0.6,0.8,1]), Lb=rnd([40,45,50,55,60]), w=th*Math.PI/180/t, v=w*Lb/100;
    const fig=DOC(1,"caractéristiques d'un essuie-glace",d2Fiche({lignes:[["Angle balayé pendant un aller",`${th}°`],["Durée d'un aller",`${nf(t)} s`],["Longueur du balai, de l'axe à l'extrémité",`${Lb} cm`],["Tension d'alimentation","12 V"]]}));
    const don=`angle balayé ${th}° ; durée d'un aller ${nf(t)} s ; balai de longueur ${Lb} cm`;
    return [{fig,don,q:`À l'aide de la figure 1, détermine la vitesse angulaire moyenne ω du balai pendant un aller, en rad/s.`,nom:"ω",type:"num",ans:w,tolR:0.01,unit:"rad/s",
        expl:`${F(`θ = ${FRAC(`${th} × π`,180)} = ${S3(th*Math.PI/180)} rad`)} ; ${F(`ω = ${FRAC("θ","t")}`)} = ${FRAC(S3(th*Math.PI/180),nf(t))} = ${U(w,"rad/s")}.`,
        lire:`Figure 1 : angle balayé ${th}°, durée d'un aller ${nf(t)} s. La tension ne sert pas ici.`,
        met:[`Convertis l'angle en radians : ${F(`θ = ${FRAC(`${th} × π`,180)} = ${S3(th*Math.PI/180)} rad`)}.`,`Vitesse angulaire moyenne : ${F(`ω = ${FRAC("θ","t")}`)}.`,`${F(`ω = ${FRAC(S3(th*Math.PI/180),nf(t))} = ${S3(w)} rad/s`)}.`],
        piege:`Laisser l'angle en degrés : on obtient des degrés par seconde.`,
        ret:`180° = π rad ; ${F(`ω = ${FRAC("θ","t")}`)} avec θ en radians.`,
        diag:dgs(w,[{v:th/t,m:`tu as laissé l'angle en degrés : ta valeur est en degrés par seconde. Convertis l'angle en radians (multiplie par π, divise par 180).`},{v:th*Math.PI/180*t,m:`tu as multiplié l'angle par la durée. On divise l'angle par la durée.`},{v:th*Math.PI/180,m:`tu as donné l'angle en radians. Divise-le par la durée d'un aller.`}])},
      {q:`Déduis-en la vitesse moyenne v de l'extrémité du balai, en m/s.`,nom:"v",type:"num",ans:v,tolR:0.01,unit:"m/s",don,
        expl:`${F("v = R·ω")} = ${nf(Lb/100)} × ${S3(w)} = ${U(v,"m/s")}.`,
        lire:`Figure 1 : longueur du balai ${Lb} cm, soit ${F(`R = ${nf(Lb/100)} m`)}. Question précédente : ${F(`ω = ${S3(w)} rad/s`)}.`,
        met:[`L'extrémité du balai décrit un arc de cercle de rayon ${F(`R = ${nf(Lb/100)} m`)}.`,`${F("v = R·ω")}, avec R en mètres.`,`${F(`v = ${nf(Lb/100)} × ${S3(w)} = ${S3(v)} m/s`)}.`],
        piege:`Laisser la longueur en centimètres : la vitesse sortirait en cm/s.`,
        ret:`Point d'un solide en rotation : ${F("v = R·ω")}.`,
        diag:dgs(v,[{v:w*Lb,m:`tu as laissé la longueur en centimètres : ta valeur est en cm/s. Convertis la longueur en mètres.`},{v:w/(Lb/100),m:`tu as divisé par le rayon. La vitesse de l'extrémité vaut R·ω : on multiplie.`},{v:w*Lb/200,m:`tu as pris la moitié de la longueur. Le rayon de la trajectoire de l'extrémité est la longueur entière du balai.`}])}]; }
];

const C2N3=[
  /* Étude A · ascenseur : durée d'un trajet (accélération, vitesse constante, freinage) et exigence de durée */
  ()=>{ const o=draw(()=>{ const H=rnd([6,9,12,15,18,24]), V=rnd([1,1.5,2,2.5]), a=rnd([0.5,0.8,1,1.25]), t1=V/a, d1=V*t1/2, T=2*t1+(H-2*d1)/V, Tx=rnd([6,8,10,12,15,18,20,25]); return {H,V,a,t1,d1,T,Tx}; },o=>o.H-2*o.d1>=0.25*o.H&&far(o.T,o.Tx,0.08)&&o.T<1.7*o.Tx&&o.T>o.Tx/1.7);
    const {H,V,a,t1,d1,T,Tx}=o, tc=(H-2*d1)/V;
    const fig=DOC(1,"extrait du diagramme des exigences de l'ascenseur",d2Exig({reqs:[{id:"1.1",nom:"Durée du trajet",txt:`La cabine doit relier les deux niveaux en moins de ${Tx} s.`},{id:"1.2",nom:"Course",txt:`La distance entre les deux niveaux est de ${H} m.`}]}))+
      DOC(2,"caractéristiques données par le constructeur",d2Fiche({lignes:[["Vitesse nominale de la cabine",`${nf(V)} m/s`],["Accélération au démarrage, décélération au freinage",`${nf(a)} m/s²`],["Charge utile",`${rnd([630,800,1000])} kg`]]}))+
      DOC(3,"allure de la vitesse de la cabine pendant un trajet",d2Courbe({pts:[[0,0],[2,3],[7,3],[9,0]],xm:10,ym:4,xl:"t",yl:"v",xt:[[2,"t₁",3],[7,"t₂",3],[9,"T",0]],yt:[[3,"V",2]],h:190,label:"Trapèze de vitesse : accélération jusqu'à t1, vitesse constante V jusqu'à t2, arrêt à T"}));
    const don=`exigence 1.1 : moins de ${Tx} s ; course ${H} m ; vitesse nominale ${nf(V)} m/s ; accélération ${nf(a)} m/s²`;
    return [{fig,don,ctx0:`Étude d'un ascenseur : on vérifie la durée d'un trajet entre deux niveaux.`,q:`À l'aide de la figure 2, détermine la durée ${sb("t","1")} de la phase d'accélération : la cabine démarre, à l'arrêt, et atteint sa vitesse nominale (figure 3).`,nom:sb("t","1"),type:"num",ans:t1,tolR:0.01,unit:"s",
        expl:`${F(`t<sub>1</sub> = ${FRAC("V","a")}`)} = ${FRAC(nf(V),nf(a))} = ${U(t1,"s")}.`,
        lire:`Figure 2 : vitesse nominale ${nf(V)} m/s, accélération ${nf(a)} m/s². La charge utile ne sert pas ici.`,
        met:[`Départ arrêté, accélération constante : ${F("V = a·t<sub>1</sub>")}.`,`On isole la durée : ${F(`t<sub>1</sub> = ${FRAC("V","a")}`)}.`,`${F(`t<sub>1</sub> = ${FRAC(nf(V),nf(a))} = ${S3(t1)} s`)}.`],
        piege:`Multiplier la vitesse par l'accélération au lieu de diviser.`,
        ret:`Départ arrêté, accélération constante : ${F("v = a·t")}.`,
        diag:dgs(t1,[{v:V*a,m:`tu as multiplié la vitesse par l'accélération. On isole la durée : on divise la vitesse par l'accélération.`},{v:a/V,m:`tu as divisé l'accélération par la vitesse. C'est l'inverse.`},{v:H/V,m:`tu as calculé la durée de toute la course à la vitesse nominale. La question porte sur la phase d'accélération.`}])},
      {q:`Détermine la distance ${sb("d","1")} parcourue par la cabine pendant cette phase d'accélération.`,nom:sb("d","1"),type:"num",ans:d1,tolR:0.015,unit:"m",don,
        expl:`Aire du triangle sous v(t) : ${F(`d<sub>1</sub> = ${FRAC("V·t<sub>1</sub>","2")}`)} = ${FRAC(`${nf(V)} × ${S3(t1)}`,2)} = ${U(d1,"m")}.`,
        lire:`Figure 3 : pendant l'accélération, l'aire sous la courbe est un triangle. Question précédente : ${F(`t<sub>1</sub> = ${S3(t1)} s`)}.`,
        met:[`La distance parcourue est l'aire sous la courbe v(t).`,`Pendant l'accélération, c'est un triangle de base ${sb("t","1")} et de hauteur V : ${F(`d<sub>1</sub> = ${FRAC("V·t<sub>1</sub>","2")}`)}.`,`${F(`d<sub>1</sub> = ${FRAC(`${nf(V)} × ${S3(t1)}`,2)} = ${S3(d1)} m`)}.`],
        piege:`Calculer V × t₁ : pendant l'accélération, la vitesse moyenne n'est que la moitié de V.`,
        ret:`Départ arrêté : ${F(`d = ${FRAC("v·t","2")} = ${FRAC("a·t²","2")}`)}.`,
        diag:dgs(d1,[{v:V*t1,m:`tu as calculé V × t₁, l'aire d'un rectangle. Pendant l'accélération, l'aire est un triangle : divise par 2.`},{v:a*t1/2,m:`tu as oublié le carré de la durée, ou utilisé l'accélération à la place de la vitesse.`},{v:H/2,m:`tu as pris la moitié de la course. La distance d'accélération se calcule avec la vitesse et la durée.`}])},
      {q:`Le freinage dure autant que l'accélération et couvre la même distance. Détermine la durée totale T du trajet entre les deux niveaux.`,nom:"T",type:"num",ans:T,tolR:0.015,unit:"s",don,
        expl:`Vitesse constante sur ${H} − 2 × ${S3(d1)} = ${S3(H-2*d1)} m, soit ${S3(tc)} s ; ${F(`T = 2 × ${S3(t1)} + ${S3(tc)}`)} = ${U(T,"s")}.`,
        lire:`Figure 1, exigence 1.2 : course de ${H} m. Questions précédentes : ${F(`t<sub>1</sub> = ${S3(t1)} s`)} et ${F(`d<sub>1</sub> = ${S3(d1)} m`)}.`,
        met:[`Accélération et freinage : ${F(`2 × ${S3(t1)} = ${S3(2*t1)} s`)} pour ${F(`2 × ${S3(d1)} = ${S3(2*d1)} m`)}.`,`Il reste ${F(`${H} − ${S3(2*d1)} = ${S3(H-2*d1)} m`)} à vitesse constante : ${F(`${FRAC(S3(H-2*d1),nf(V))} = ${S3(tc)} s`)}.`,`${F(`T = ${S3(2*t1)} + ${S3(tc)} = ${S3(T)} s`)}.`],
        piege:`Diviser toute la course par la vitesse nominale : la cabine ne roule pas à cette vitesse pendant l'accélération et le freinage.`,
        ret:`Trapèze de vitesse : on traite les trois phases l'une après l'autre.`,
        diag:dgs(T,[{v:H/V,m:`tu as divisé toute la course par la vitesse nominale. Pendant l'accélération et le freinage, la cabine va moins vite : le trajet dure plus longtemps.`},{v:2*t1+H/V,m:`tu as compté toute la course à vitesse constante. Retire d'abord les distances parcourues pendant l'accélération et le freinage.`},{v:t1+(H-d1)/V,m:`tu as oublié la phase de freinage.`},{v:tc,m:`tu as donné la durée de la phase à vitesse constante. Ajoute les durées de l'accélération et du freinage.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,don,exi:"1.1",quoi:"la durée du trajet",val:T,u:"s",lim:Tx,limTxt:`moins de ${Tx} s`,ph:"La cabine relie les deux niveaux en",
        lire:`Figure 1, exigence 1.1 : moins de ${Tx} s. Question précédente : ${S3(T)} s.`,faux:`la vitesse nominale de la cabine vaut ${nf(V)} m/s`,fauxW:`la vitesse nominale ne répond pas à l'exigence : on compare la durée du trajet (${S3(T)} s) à la durée exigée (${Tx} s).`,remede:`Il faudrait une vitesse nominale plus grande, ou une accélération plus forte`})]; },
  /* Étude B · courbe de vitesse mesurée : vitesse, distance, décélération, exigence de freinage */
  ()=>{ const o=draw(()=>{ const p=trap(), ad=p.V/p.td, Ax=rnd([0.2,0.3,0.4,0.5,0.6,0.8,1,1.2,1.5]); return {p,ad,Ax}; },o=>far(o.ad,o.Ax,0.1)&&o.ad<2.2*o.Ax&&o.ad>o.Ax/2.2);
    const {p,ad,Ax}=o, D=p.V*(p.t3+p.tp)/2, s=rnd([{n:"chariot de transfert",le:"du chariot",c:"les pièces posées sur le chariot ne doivent pas glisser"},{n:"navette autonome",le:"de la navette",c:"les passagers debout ne doivent pas être déséquilibrés"},{n:"convoyeur à bande",le:"de la bande",c:"les colis ne doivent pas basculer"}]);
    const fig=figTrap(p,1,`vitesse ${s.le} mesurée pendant un déplacement (${s.n})`)+DOC(2,`extrait du diagramme des exigences (${s.n})`,d2Exig({reqs:[{id:"1.1",nom:"Freinage",txt:`La décélération ${s.le} ne doit pas dépasser ${nf(Ax)} m/s² : ${s.c}.`}]}));
    const don=`${donTrap(p)} ; exigence 1.1 : ${nf(Ax)} m/s² au plus`;
    return [{fig,don,ctx0:`Étude d'un déplacement mesuré (${s.n}) : on vérifie que le freinage respecte l'exigence.`,q:`À l'aide de la figure 1, relève la vitesse maximale V ${s.le}.`,nom:"V",type:"num",ans:p.V,tolR:0.02,unit:"m/s",
        expl:`Le palier de la courbe est à ${F(`V = ${nf(p.V)} m/s`)}.`,
        lire:`Figure 1 : le palier horizontal, entre ${p.t1} s et ${p.t2} s.`,
        met:[`La vitesse maximale est la hauteur du palier de la courbe.`,`On la lit sur l'axe vertical : ${F(`V = ${nf(p.V)} m/s`)}.`],
        piege:`Lire une valeur sur l'axe horizontal : c'est un temps.`,
        ret:`Sur v(t), la vitesse se lit sur l'axe vertical.`,
        diag:dgs(p.V,[{v:p.t1,m:`tu as lu ${p.t1} sur l'axe horizontal : c'est un instant, en secondes. La vitesse se lit sur l'axe vertical.`},{v:p.t3,m:`tu as lu la durée du déplacement. La vitesse se lit sur l'axe vertical.`},{v:p.ym,m:`tu as lu le haut de l'axe vertical. Lis la hauteur du palier.`}])},
      {q:`Détermine la distance totale D parcourue pendant ce déplacement.`,nom:"D",type:"num",ans:D,tolR:0.015,unit:"m",don,
        expl:`Aire sous la courbe : ${FRAC(`${p.t1} × ${nf(p.V)}`,2)} + ${nf(p.V)} × ${p.tp} + ${FRAC(`${p.td} × ${nf(p.V)}`,2)} = ${U(D,"m")}.`,
        lire:`Figure 1 : accélération de 0 s à ${p.t1} s, vitesse constante jusqu'à ${p.t2} s, freinage jusqu'à ${p.t3} s.`,
        met:[`La distance parcourue est l'aire sous la courbe v(t) : un triangle, un rectangle, un triangle.`,`Accélération : ${F(`${FRAC(`${p.t1} × ${nf(p.V)}`,2)} = ${S3(p.V*p.t1/2)} m`)}. Vitesse constante : ${F(`${nf(p.V)} × ${p.tp} = ${S3(p.V*p.tp)} m`)}. Freinage : ${F(`${FRAC(`${p.td} × ${nf(p.V)}`,2)} = ${S3(p.V*p.td/2)} m`)}.`,`${F(`D = ${S3(p.V*p.t1/2)} + ${S3(p.V*p.tp)} + ${S3(p.V*p.td/2)} = ${S3(D)} m`)}.`],
        piege:`Multiplier la vitesse maximale par la durée totale : pendant l'accélération et le freinage, la vitesse est plus petite.`,
        ret:`Distance parcourue = aire sous la courbe v(t).`,
        diag:dgs(D,[{v:p.V*p.t3,m:`tu as multiplié la vitesse maximale par la durée totale. Pendant l'accélération et le freinage, la vitesse est plus petite : ces deux aires sont des triangles.`},{v:p.V*p.tp,m:`tu as compté seulement la phase à vitesse constante. Ajoute les distances de l'accélération et du freinage.`},{v:p.V*p.t1/2+p.V*p.tp,m:`tu as oublié la distance parcourue pendant le freinage.`}])},
      {q:`Détermine la décélération ${s.le} pendant le freinage. Donne une valeur positive.`,nom:"décélération",type:"num",ans:ad,tolR:0.015,unit:"m/s²",don,
        expl:`Pendant le freinage, la vitesse passe de ${nf(p.V)} m/s à 0 en ${p.td} s : ${FRAC(nf(p.V),p.td)} = ${U(ad,"m/s²")}.`,
        lire:`Figure 1 : le freinage va de ${p.t2} s à ${p.t3} s, il dure ${p.td} s. La vitesse passe de ${nf(p.V)} m/s à 0.`,
        met:[`La décélération est la pente de la courbe pendant le freinage : ${FRAC("Δv","Δt")}, sans le signe.`,`${F(`Δv = ${nf(p.V)} m/s`)} et ${F(`Δt = ${p.t3} − ${p.t2} = ${p.td} s`)}.`,`${F(`${FRAC(nf(p.V),p.td)} = ${S3(ad)} m/s²`)}.`],
        piege:`Diviser par l'instant de fin (${p.t3} s) au lieu de la durée du freinage (${p.td} s).`,
        ret:`Accélération ou décélération = pente de v(t).`,
        diag:dgs(ad,[{v:p.V/p.t3,m:`tu as divisé par l'instant de fin du freinage (${p.t3} s). Il faut la durée du freinage : ${p.t3} − ${p.t2} = ${p.td} s.`},{v:p.V/p.t1,m:`tu as calculé la pente de la phase d'accélération. Le freinage va de ${p.t2} s à ${p.t3} s.`},{v:p.V*p.td,m:`tu as multiplié la vitesse par la durée. Une décélération est une pente : on divise.`},{v:p.V/p.t2,m:`tu as divisé par ${p.t2} s, l'instant où le freinage commence. Il faut la durée du freinage : ${p.td} s.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.1 (figure 2). Rédige ta réponse.`,don,exi:"1.1",quoi:"la décélération pendant le freinage",val:ad,u:"m/s²",lim:Ax,limTxt:`${nf(Ax)} m/s² au plus`,ph:`Pendant le freinage, la décélération ${s.le} vaut`,
        lire:`Figure 2, exigence 1.1 : ${nf(Ax)} m/s² au plus. Question précédente : ${S3(ad)} m/s².`,faux:`la vitesse maximale vaut ${nf(p.V)} m/s`,fauxW:`la vitesse maximale ne répond pas à l'exigence : on compare la décélération (${S3(ad)} m/s²) à la limite (${nf(Ax)} m/s²).`,remede:`Il faudrait freiner plus longtemps, pour la même vitesse`})]; },
  /* Étude C · barrière levante : vitesse angulaire, vitesse de l'extrémité, durée d'ouverture, exigence */
  ()=>{ const o=draw(()=>{ const N=rnd([2,2.5,3,4,5,6]), Lg=rnd([3,4,5,6]), w=TPI*N/60, v=w*Lg, t=(Math.PI/2)/w, Tx=rnd([2,3,4,5,6,8,10]); return {N,Lg,w,v,t,Tx}; },o=>far(o.t,o.Tx,0.08)&&o.t<1.8*o.Tx&&o.t>o.Tx/1.8);
    const {N,Lg,w,v,t,Tx}=o;
    const fig=DOC(1,"extrait du diagramme des exigences d'une barrière levante de parking",d2Exig({reqs:[{id:"1.1",nom:"Durée d'ouverture",txt:`La lisse doit s'ouvrir de 90° en moins de ${Tx} s.`},{id:"1.2",nom:"Largeur de passage",txt:`La lisse barre une voie de ${Lg} m.`}]}))+
      DOC(2,"caractéristiques du motoréducteur et de la lisse",d2Fiche({lignes:[["Fréquence de rotation de la lisse",`${nf(N)} tr/min`],["Longueur de la lisse",`${Lg} m`],["Tension d'alimentation","230 V"]]}));
    const don=`exigence 1.1 : 90° en moins de ${Tx} s ; lisse : ${nf(N)} tr/min, longueur ${Lg} m`;
    return [{fig,don,ctx0:`Étude d'une barrière levante : la lisse tourne autour de son axe pour s'ouvrir. On vérifie la durée d'ouverture.`,q:`À l'aide de la figure 2, détermine la vitesse angulaire ω de la lisse, en rad/s.`,nom:"ω",type:"num",ans:w,tolR:0.01,unit:"rad/s",
        expl:`${F(`ω = ${FRAC("2π·N","60")}`)} = ${FRAC(`2π × ${nf(N)}`,"60")} = ${U(w,"rad/s")}.`,
        lire:`Figure 2, ligne « Fréquence de rotation de la lisse » : ${nf(N)} tr/min.`,
        met:[`Un tour vaut 2π radians et une minute vaut 60 secondes : ${F(`ω = ${FRAC("2π·N","60")}`)}.`,`${F(`ω = ${FRAC(`2π × ${nf(N)}`,"60")} = ${S3(w)} rad/s`)}.`],
        piege:`Diviser seulement par 60 : on obtient des tours par seconde.`,
        ret:`${F(`ω = ${FRAC("2π·N","60")}`)} (N en tr/min, ω en rad/s).`,
        diag:dgs(w,[{v:N/60,m:`tu as divisé par 60 : ta valeur est en tours par seconde. Multiplie encore par 2π.`},{v:N*TPI,m:`tu as multiplié par 2π sans diviser par 60 : ta valeur est en radians par minute.`},{v:N,m:`tu as recopié la valeur en tr/min. La question demande des rad/s.`}])},
      {q:`Détermine la vitesse v de l'extrémité de la lisse pendant l'ouverture.`,nom:"v",type:"num",ans:v,tolR:0.01,unit:"m/s",don,
        expl:`${F("v = R·ω")} = ${Lg} × ${S3(w)} = ${U(v,"m/s")}.`,
        lire:`Figure 2 : longueur de la lisse ${Lg} m. Question précédente : ${F(`ω = ${S3(w)} rad/s`)}.`,
        met:[`L'extrémité de la lisse décrit un arc de cercle de rayon ${F(`R = ${Lg} m`)}.`,`${F(`v = R·ω = ${Lg} × ${S3(w)} = ${S3(v)} m/s`)}.`],
        piege:`Utiliser la fréquence de rotation en tr/min : dans v = R·ω, ω est en rad/s.`,
        ret:`Point d'un solide en rotation : ${F("v = R·ω")}.`,
        diag:dgs(v,[{v:N*Lg,m:`tu as utilisé la fréquence de rotation en tr/min. Dans v = R·ω, il faut ω en rad/s.`},{v:w/Lg,m:`tu as divisé par la longueur. La vitesse de l'extrémité vaut R·ω : on multiplie.`},{v:w*Lg/2,m:`tu as pris la moitié de la longueur : c'est la vitesse du milieu de la lisse. L'extrémité est à ${Lg} m de l'axe.`}])},
      {q:`Détermine la durée t nécessaire pour ouvrir la lisse de 90°.`,nom:"t",type:"num",ans:t,tolR:0.01,unit:"s",don,
        expl:`${F(`90° = ${FRAC("π","2")} rad`)} ; ${F(`t = ${FRAC("θ","ω")}`)} = ${FRAC("1,57",S3(w))} = ${U(t,"s")}.`,
        lire:`Figure 1, exigence 1.1 : ouverture de 90°. Première question : ${F(`ω = ${S3(w)} rad/s`)}.`,
        met:[`Convertis l'angle en radians : ${F(`90° = ${FRAC("π","2")} = 1,57 rad`)}.`,`À vitesse angulaire constante : ${F("θ = ω·t")}, donc ${F(`t = ${FRAC("θ","ω")}`)}.`,`${F(`t = ${FRAC("1,57",S3(w))} = ${S3(t)} s`)}.`],
        piege:`Laisser l'angle en degrés alors que ω est en rad/s.`,
        ret:`Rotation uniforme : ${F("θ = ω·t")}, avec θ en radians.`,
        diag:dgs(t,[{v:90/w,m:`tu as laissé l'angle en degrés. Avec ω en rad/s, l'angle doit être en radians : 90° = π/2 rad.`},{v:(Math.PI/2)*w,m:`tu as multiplié l'angle par la vitesse angulaire. On isole la durée : on divise l'angle par ω.`},{v:TPI/w,m:`tu as pris un tour complet (2π rad). La lisse ne tourne que d'un quart de tour : π/2 rad.`},{v:Math.PI/w,m:`tu as pris un demi-tour (π rad). 90° est un quart de tour : π/2 rad.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,don,exi:"1.1",quoi:"la durée d'ouverture",val:t,u:"s",lim:Tx,limTxt:`moins de ${Tx} s`,ph:"La lisse s'ouvre de 90° en",
        lire:`Figure 1, exigence 1.1 : moins de ${Tx} s. Question précédente : ${S3(t)} s.`,faux:`l'extrémité de la lisse se déplace à ${S3(v)} m/s`,fauxW:`la vitesse de l'extrémité ne répond pas à l'exigence : on compare la durée d'ouverture (${S3(t)} s) à la durée exigée (${Tx} s).`,remede:`Il faudrait un motoréducteur qui fait tourner la lisse plus vite`})]; },
  /* Étude D · navette autonome : distance d'arrêt (temps de réaction, puis freinage) et exigence de sécurité */
  ()=>{ const o=draw(()=>{ const Vk=rnd([18,27,36,45,54]), tr=rnd([0.2,0.3,0.5,0.8]), a=rnd([2,3,4,5,6]), v=Vk/3.6, d1=v*tr, d2=v*v/(2*a), D=d1+d2, Dx=rnd([5,8,10,12,15,20,25,30,40,50]); return {Vk,tr,a,v,d1,d2,D,Dx}; },o=>far(o.D,o.Dx,0.08)&&o.D<1.7*o.Dx&&o.D>o.Dx/1.7);
    const {Vk,tr,a,v,d1,d2,D,Dx}=o, tf=v/a;
    const fig=DOC(1,"extrait du diagramme des exigences d'une navette autonome",d2Exig({reqs:[{id:"1.1",nom:"Arrêt d'urgence",txt:`La navette doit s'arrêter en moins de ${Dx} m après la détection d'un obstacle.`}]}))+
      DOC(2,"caractéristiques de la navette",d2Fiche({lignes:[["Vitesse de circulation",`${Vk} km/h`],["Temps de réaction du système",`${nf(tr)} s`],["Décélération au freinage",`${a} m/s²`],["Masse en charge",`${nf(rnd([2800,3200,3500]),0)} kg`]]}));
    const don=`exigence 1.1 : arrêt en moins de ${Dx} m ; vitesse ${Vk} km/h ; temps de réaction ${nf(tr)} s ; décélération ${a} m/s²`;
    return [{fig,don,ctx0:`Étude d'une navette autonome : un capteur détecte un obstacle. On vérifie la distance d'arrêt.`,q:`À l'aide de la figure 2, exprime la vitesse de circulation v de la navette en m/s.`,nom:"v",type:"num",ans:v,tolR:0.01,unit:"m/s",
        expl:`${F(`v = ${FRAC(Vk,"3,6")}`)} = ${U(v,"m/s")}.`,
        lire:`Figure 2, ligne « Vitesse de circulation » : ${Vk} km/h.`,
        met:[`Pour passer des km/h aux m/s, on divise par 3,6.`,`${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`],
        piege:`Multiplier par 3,6 : c'est pour passer des m/s aux km/h.`,
        ret:`km/h → m/s : on divise par 3,6.`,
        diag:dgs(v,[{v:Vk*3.6,m:`tu as multiplié par 3,6. Pour passer des km/h aux m/s, on divise par 3,6.`},{v:Vk,m:`tu as recopié la valeur en km/h. Divise par 3,6.`},{v:Vk/60,m:`tu as divisé par 60. Une heure vaut 3 600 s et un kilomètre 1 000 m : on divise par 3,6.`}])},
      {q:`Pendant le temps de réaction, la navette roule encore à cette vitesse. Détermine la distance ${sb("d","1")} parcourue pendant ce temps.`,nom:sb("d","1"),type:"num",ans:d1,tolR:0.015,unit:"m",don,
        expl:`${F("d<sub>1</sub> = v·t")} = ${S3(v)} × ${nf(tr)} = ${U(d1,"m")}.`,
        lire:`Figure 2 : temps de réaction ${nf(tr)} s. Question précédente : ${F(`v = ${S3(v)} m/s`)}.`,
        met:[`Pendant le temps de réaction, la vitesse est constante : ${F("d<sub>1</sub> = v·t")}.`,`${F(`d<sub>1</sub> = ${S3(v)} × ${nf(tr)} = ${S3(d1)} m`)}.`],
        piege:`Utiliser la vitesse en km/h : la distance sortirait fausse.`,
        ret:`Mouvement uniforme : ${F("d = v·t")}.`,
        diag:dgs(d1,[{v:Vk*tr,m:`tu as utilisé la vitesse en km/h. Prends la vitesse en m/s.`},{v:v/tr,m:`tu as divisé la vitesse par la durée. À vitesse constante, la distance vaut v × t.`},{v:v*tr/2,m:`tu as divisé par 2. Pendant le temps de réaction, la vitesse ne diminue pas encore : la distance vaut v × t.`}])},
      {q:`La navette freine ensuite avec la décélération de la figure 2. Détermine la distance d'arrêt totale D, depuis la détection de l'obstacle.`,nom:"D",type:"num",ans:D,tolR:0.015,unit:"m",don,
        expl:`Freinage : ${F(`t<sub>f</sub> = ${FRAC("v","a")} = ${S3(tf)} s`)}, ${F(`d<sub>2</sub> = ${FRAC("v·t<sub>f</sub>","2")} = ${S3(d2)} m`)} ; ${F(`D = ${S3(d1)} + ${S3(d2)}`)} = ${U(D,"m")}.`,
        lire:`Figure 2 : décélération ${a} m/s². Questions précédentes : ${F(`v = ${S3(v)} m/s`)} et ${F(`d<sub>1</sub> = ${S3(d1)} m`)}.`,
        met:[`Durée du freinage : la vitesse passe de v à 0, ${F(`t<sub>f</sub> = ${FRAC("v","a")} = ${FRAC(S3(v),a)} = ${S3(tf)} s`)}.`,`Distance de freinage, aire du triangle sous v(t) : ${F(`d<sub>2</sub> = ${FRAC("v·t<sub>f</sub>","2")} = ${FRAC(`${S3(v)} × ${S3(tf)}`,2)} = ${S3(d2)} m`)}.`,`Distance d'arrêt : ${F(`D = d<sub>1</sub> + d<sub>2</sub> = ${S3(d1)} + ${S3(d2)} = ${S3(D)} m`)}.`],
        piege:`Oublier la distance parcourue pendant le temps de réaction : la navette avance avant de freiner.`,
        ret:`Distance d'arrêt = distance de réaction + distance de freinage.`,
        diag:dgs(D,[{v:d2,m:`tu as donné la distance de freinage seule. Ajoute la distance parcourue pendant le temps de réaction (${S3(d1)} m).`},{v:d1+2*d2,m:`tu as calculé v × t pour le freinage. Pendant le freinage, la vitesse diminue : l'aire est un triangle, divise par 2.`},{v:d1+tf,m:`tu as ajouté une durée à une distance. Calcule la distance de freinage, en mètres, puis ajoute-la.`},{v:d1,m:`tu as donné la distance de réaction seule. Ajoute la distance de freinage.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,don,exi:"1.1",quoi:"la distance d'arrêt",val:D,u:"m",lim:Dx,limTxt:`moins de ${Dx} m`,ph:"La navette s'arrête en",
        lire:`Figure 1, exigence 1.1 : moins de ${Dx} m. Question précédente : ${S3(D)} m.`,faux:`le temps de réaction ne dure que ${nf(tr)} s`,fauxW:`le temps de réaction ne répond pas à l'exigence : on compare la distance d'arrêt (${S3(D)} m) à la distance exigée (${Dx} m).`,remede:`Il faudrait rouler moins vite, ou freiner plus fort`})]; }
];

/* Le réservoir : les reconnaissances de mouvements et de trajectoires d'avant (niveau 1, générateurs 0 à 8 ; niveau 3, générateur 12)
   et les nouvelles questions. */
{ const A=POOLS["meca-cinematique"]; POOLS["meca-cinematique"]={v2:true,count:{1:4,2:4,3:4},1:[...A[1].slice(0,9),...C2N1],2:[...C2N2,A[3][12]],3:C2N3}; }
}

})();
