/* SI Papara — réservoir de questions « meca-frottement#3 », « meca-frottement#4 » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* Réservoirs « Adhérence, frottement (lois de Coulomb) »
   série 3 : Calculer N, puis la limite (PFS) · série 4 : Freinage et report de charge (PFD) */
(function(){
"use strict";

/* ===== outils locaux ===== */
/* affichage à 3 chiffres significatifs, identique à la correction automatique */
const s3=x=>nf(Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)),4);
const gap=(x,ref)=>Math.abs(x-ref)/Math.abs(ref);
function tirer(gen,ok){ for(let k=0;k<5000;k++){ const v=gen(); if(ok(v)) return v; } throw new Error("tirage impossible"); }
/* texte avec halo (lisible sur les traits) */
const TH=(x,y,t,c="v-cap",a="start")=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" class="${c}" text-anchor="${a}" style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round">${t}</text>`;
const vcote=(x,y1,y2)=>`<line x1="${(+x).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x).toFixed(1)}" y2="${(+y2).toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
const ct=(x1,x2,y,t)=>`<line x1="${(+x1).toFixed(1)}" y1="${y}" x2="${(+x2).toFixed(1)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+(Math.abs(x2-x1)<4.5*t.length?TH(Math.max(x1,x2)+5,y+4,t,"v-cap"):TH((x1+x2)/2,y-5,t,"v-cap","middle"));
const arc=(cx,cy,r,a1,a2,cls="v-cote",m)=>{ const p=a=>[cx+r*Math.cos(rad(a)),cy-r*Math.sin(rad(a))], [x1,y1]=p(a1), [x2,y2]=p(a2);
  return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 0 ${a2<a1?1:0} ${x2.toFixed(1)} ${y2.toFixed(1)}" class="${cls}"${m?` marker-end="url(#m-${m})"`:""}/>`; };
const SOLS=[{f:0.9,s:"route sèche"},{f:0.7,s:"route humide"},{f:0.5,s:"route mouillée"}];

/* ===== figures ===== */
/* véhicule à deux essieux dessiné entre Bx (arrière, contact B) et Ax (avant, contact A), sol en yg */
function fx_adh34_veh(o,Bx,Ax,yg){
  const k=o.kind||"robot", Lp=Ax-Bx, r={voiture:22,kart:13,chariot:15,robot:18}[k], yc=yg-r;
  const hp=o.hr!=null?Math.max(30,Math.min(130,o.hr*Lp)):{voiture:50,kart:30,chariot:25,robot:46}[k];
  const Gx=Bx+o.fr*Lp, Gy=k==="chariot"?yc-10:yg-hp;
  let s="";
  if(k==="voiture"){
    s+=`<path d="M${Bx-40} ${yc+6} L${Bx-40} ${yc-26} Q${Bx-38} ${yc-36} ${Bx-20} ${yc-38} L${Bx+14} ${yc-40} L${Bx+44} ${yc-74} L${Ax-44} ${yc-74} L${Ax-6} ${yc-40} L${Ax+30} ${yc-36} Q${Ax+40} ${yc-32} ${Ax+40} ${yc-20} L${Ax+40} ${yc+6} Z" class="v-body"/>`;
    s+=`<path d="M${Bx+24} ${yc-43} L${Bx+48} ${yc-68} L${Ax-48} ${yc-68} L${Ax-16} ${yc-43} Z" class="v-block"/>`;
  } else if(k==="kart"){
    s+=`<rect x="${Bx-22}" y="${yc-6}" width="${Lp+48}" height="10" rx="3" class="v-body"/>`;
    s+=`<rect x="${Bx+10}" y="${yc-44}" width="34" height="40" rx="6" class="v-body"/><circle cx="${Bx+34}" cy="${yc-60}" r="11" class="v-body"/>`;
    s+=L(Bx+40,yc-36,Ax-34,yc-28,"v-ink")+L(Ax-34,yc-40,Ax-34,yc-16,"v-ink");
  } else if(k==="chariot"){
    s+=`<rect x="${Bx-24}" y="${yc-16}" width="${Lp+48}" height="12" rx="3" class="v-body"/>`+L(Bx-24,yc-16,Bx-40,yc-86,"v-ink")+L(Bx-50,yc-86,Bx-32,yc-86,"v-ink");
  } else {
    const top=Math.min(Gy-26,yc-44);
    s+=`<rect x="${Bx-26}" y="${top.toFixed(1)}" width="${Lp+52}" height="${(yc+6-top).toFixed(1)}" rx="8" class="v-body"/>`;
  }
  s+=`<circle cx="${Bx}" cy="${yc}" r="${r}" class="v-wheel"/><circle cx="${Ax}" cy="${yc}" r="${r}" class="v-wheel"/>`;
  s+=`<circle cx="${Bx}" cy="${yc}" r="3" class="v-wheel"/><circle cx="${Ax}" cy="${yc}" r="3" class="v-wheel"/>`;
  return {s,Gx,Gy,yc,r,Lp};
}
/* o : kind, fr (position de G depuis B, en fraction de AB), hr (h/AB), cotes [[u1,u2,rang,texte]], h (texte), load {fr}, acc "frein"|"accel", arrow */
function fx_adh34_axles(o){
  const Bx=90, Ax=300, yg=196, V=fx_adh34_veh(o,Bx,Ax,yg), X=u=>Bx+u*V.Lp;
  let s=ground(20,380,yg)+V.s, Lx=null, Ly=null;
  if(o.load){ Lx=X(o.load.fr); Ly=V.yc-41; s+=`<rect x="${(Lx-30).toFixed(1)}" y="${V.yc-66}" width="60" height="50" rx="3" class="v-block"/>`+gSym(Lx,Ly)+TH(Lx+10,Ly-10,"G2","v-lab s")+anc(Lx,Ly-52,"m2|m_2","v-lab s","middle")+anc(V.Gx,V.Gy,"m1|m_1","v-lab s","start",12); }
  s+=gSym(V.Gx,V.Gy)+TH(V.Gx+10,V.Gy-9,o.load?"G1":"G","v-lab");
  s+=pt(Bx,yg,"",0,0)+TH(Bx-V.r-6,yg-5,"B","v-lab s","end")+pt(Ax,yg,"",0,0)+TH(Ax+V.r+6,yg-5,"A","v-lab s");
  (o.cotes||[]).forEach(([u1,u2,row,t])=>{ const yr=yg+8+row*22;
    [u1,u2].forEach(u=>{ const x=X(u), y0=Math.abs(x-V.Gx)<1?V.Gy+8:(Lx!=null&&Math.abs(x-Lx)<1?Ly+8:yg+2); s+=L(x,y0,x,yr+4,"v-dash"); });
    s+=ct(X(u1),X(u2),yr,t); });
  if(o.h) s+=vcote(V.Gx,V.Gy+7,yg)+(o.fr>0.5?TH(V.Gx-6,V.Gy+24,o.h,"v-cap","end"):TH(V.Gx+6,V.Gy+24,o.h,"v-cap"));
  if(o.acc==="frein") s+=L(V.Gx-12,V.Gy,V.Gx-62,V.Gy,"v-t","c")+TH(V.Gx-66,V.Gy+5,"a","v-lab c","end");
  if(o.acc==="accel") s+=L(V.Gx+12,V.Gy+4,V.Gx+58,V.Gy+4,"v-t","c")+TH(V.Gx+46,V.Gy-6,"a","v-lab c");
  if(o.arrow!==false) s+=L(300,22,370,22,"v-f","f")+T(335,14,"sens de marche","v-cap","middle");
  s+=anc(22,yg+25,A_F);
  return svg(yg+64,s,o.lab||"Véhicule à deux essieux : contact arrière B, contact avant A, centre de gravité G");
}
/* robot sur une rampe (propulsion arrière) */
function fx_adh34_rampe(o){
  const a=o.a, th=rad(a), cx=20, cy=286, Bx=160, Ax=324;
  const rot=(x,y)=>{ const dx=x-cx, dy=y-cy; return [cx+dx*Math.cos(th)+dy*Math.sin(th), cy-dx*Math.sin(th)+dy*Math.cos(th)]; };
  const V=fx_adh34_veh({kind:"robot",fr:o.fr,hr:o.hr},Bx,Ax,cy);
  let s=`<g transform="rotate(${(-a).toFixed(2)} ${cx} ${cy})">`+ground(cx,396,cy)+V.s+gSym(V.Gx,V.Gy);
  s+=L(Bx,cy+2,Bx,cy+50,"v-dash")+L(Ax,cy+2,Ax,cy+50,"v-dash")+L(V.Gx,cy+2,V.Gx,cy+28,"v-dash");
  s+=ct(Bx,V.Gx,cy+24,"b")+ct(Bx,Ax,cy+46,"L")+vcote(V.Gx+0.1,V.Gy+7,cy)+TH(V.Gx+6,(cy+V.Gy)/2+4,"h","v-lab s");
  s+=pt(Bx,cy,"",0,0)+pt(Ax,cy,"",0,0)+`</g>`;
  const [bx,by]=rot(Bx-V.r-8,cy-4), [ax,ay]=rot(Ax+V.r+8,cy-4), [gx,gy]=rot(V.Gx,V.Gy), [lx,ly]=rot(V.Gx+12,V.Gy-10);
  s+=TH(bx,by,"B","v-lab s","end")+TH(ax,ay,"A","v-lab s")+TH(lx,ly,"G","v-lab");
  s+=L(gx-3,gy+8,gx-3,gy+58,"v-f","f")+TH(gx-9,gy+54,"P","v-lab","end");
  s+=L(cx,cy,cx+120,cy,"v-dash")+arc(cx,cy,90,0,a)+TH(cx+70,cy+16,`α = ${a}°`,"v-cap");
  return svg(304,s,"Robot à propulsion arrière montant une rampe");
}
/* pince à deux mâchoires */
function fx_adh34_pince(o){
  o=o||{};
  let s=`<rect x="112" y="8" width="76" height="26" rx="4" class="v-box"/><rect x="212" y="8" width="76" height="26" rx="4" class="v-box"/>`+T(150,25,"servomoteur","v-sm","middle")+T(250,25,"servomoteur","v-sm","middle");
  s+=bar(150,40,150,96)+bar(250,40,250,96)+piv(150,40)+piv(250,40);
  s+=`<rect x="134" y="94" width="32" height="84" rx="3" class="v-body"/><rect x="234" y="94" width="32" height="84" rx="3" class="v-body"/>`;
  s+=T(150,196,"mâchoire","v-cap","middle")+T(250,196,"mâchoire","v-cap","middle");
  s+=`<rect x="166" y="84" width="68" height="104" rx="4" class="v-block"/>`;
  s+=gSym(200,124)+T(190,118,"G","v-lab s","end")+L(200,132,200,214,"v-f","f")+T(208,212,"P","v-lab");
  s+=L(106,136,162,136,"v-n","a")+T(110,128,"N","v-lab a")+L(294,136,238,136,"v-n","a")+T(290,128,"N","v-lab a","end");
  s+=L(172,176,172,104,"v-t","c")+T(160,110,"T","v-lab c","end")+L(228,176,228,104,"v-t","c")+T(240,110,"T","v-lab c");
  if(o.d) s+=L(144,40,86,40,"v-dash")+L(106,136,86,136,"v-dash")+vcote(92,40,136)+TH(86,92,"d","v-lab s","end");
  s+=anc(150,212,A_F,"v-lab s","middle")+anc(224,213,A_M)+anc(106,25,"C","v-lab s","end");
  return svg(224,s,"Objet serré entre deux mâchoires, chacune actionnée par son servomoteur");
}
/* frein à sabot ; o.treuil : tambour de câble + charge ; o.levier : sabot porté par un levier articulé en O */
function fx_adh34_sabot(o){
  const cx=148, cy=116, R=80, dir=o.treuil?1:-1; let s="";
  s+=`<circle cx="${cx}" cy="${cy}" r="${R}" class="v-wheel"/>`;
  if(o.treuil){
    s+=`<circle cx="${cx}" cy="${cy}" r="36" class="v-wheel"/>`+L(cx-36,cy,cx-36,200,"v-ink");
    s+=`<rect x="${cx-62}" y="200" width="52" height="38" rx="3" class="v-block"/>`+T(cx-36,224,"m","v-lab","middle")+anc(cx-2,224,A_M+"|charge");
    s+=L(cx,cy,cx-36*Math.cos(rad(60)),cy-36*Math.sin(rad(60)),"v-cote","d")+TH(cx-24,cy-34,"R_t","v-lab s","end");
    s+=L(cx,cy,cx+R*Math.cos(rad(235)),cy-R*Math.sin(rad(235)),"v-cote","d")+TH(cx-50,cy+44,"r_f","v-lab s","end");
  } else {
    s+=L(cx,cy,cx+R*Math.cos(rad(225)),cy-R*Math.sin(rad(225)),"v-cote","d")+TH(cx-42,cy+30,o.r||"r","v-cap","end");
    s+=arc(cx,cy,R+14,160,112,"v-thin","k")+T(cx-70,cy-76,"ω","v-lab","end");
  }
  s+=piv(cx,cy);
  s+=`<rect x="${cx+R+1}" y="${cy-32}" width="16" height="64" rx="2" class="v-body"/>`+(o.levier?T(cx+R+36,cy-44,"sabot","v-cap"):T(cx+R+22,cy+4,"sabot","v-cap"));
  s+=L(cx+R-2,cy,cx+R-56,cy,"v-n","a")+TH(cx+R-36,cy+22*(dir>0?-1:1)+4,"N","v-lab a","middle");
  s+=L(cx+R-7,cy,cx+R-7,cy+dir*56,"v-t","c")+TH(cx+R-12,cy+dir*50+4,"T","v-lab c","end");
  s+=pt(cx+R,cy,"",0,0)+anc(cx+R-18,o.treuil?cy-36:cy+44,A_F,"v-lab s","end");
  if(o.levier){
    const xl=cx+R+25;
    s+=bar(xl,214,xl,34)+piv(xl,214)+fixe(xl,220)+T(xl+12,212,"O","v-lab s");
    s+=L(xl+72,34,xl+6,34,"v-f","f")+T(xl+74,30,"F","v-lab");
    s+=vcote(xl+30,cy,214)+TH(xl+36,170,"a","v-lab s")+vcote(xl+54,34,214)+TH(xl+60,110,"b","v-lab s");
    s+=L(xl+4,cy,xl+34,cy,"v-dash");
  }
  return svg(o.treuil||o.levier?248:212,s,o.treuil?"Treuil retenu par un frein à sabot":"Frein à sabot sur un tambour");
}
/* frein à disque : vue de face et vue de côté */
function fx_adh34_disque(o){
  const cx=116, cy=122, R=92; let s=`<circle cx="${cx}" cy="${cy}" r="${R}" class="v-wheel"/>`;
  for(let k=0;k<6;k++){ const a=k*Math.PI/3+0.5; s+=`<circle cx="${(cx+44*Math.cos(a)).toFixed(1)}" cy="${(cy+44*Math.sin(a)).toFixed(1)}" r="6" class="v-box"/>`; }
  s+=`<circle cx="${cx}" cy="${cy}" r="22" class="v-box"/>`+piv(cx,cy);
  s+=`<rect x="${cx-26}" y="${cy-76}" width="52" height="28" rx="7" class="v-block"/>`+TH(cx-30,cy-56,"plaquette","v-cap","end");
  s+=L(cx+28,cy-62,cx+62,cy-62,"v-dash")+L(cx+24,cy,cx+62,cy,"v-dash")+vcote(cx+56,cy-62,cy)+TH(cx+62,cy-26,o.r||"r","v-cap");
  if(o.omega!==false) s+=arc(cx,cy,R+12,205,160,"v-thin","k")+T(cx-R-12,cy-40,"ω","v-lab","end");
  const x=300; s+=`<rect x="${x-4}" y="${cy-R}" width="8" height="${2*R}" class="v-body"/>`+L(x-40,cy,x+40,cy,"v-dash");
  s+=`<rect x="${x-18}" y="${cy-76}" width="13" height="28" rx="2" class="v-block"/><rect x="${x+5}" y="${cy-76}" width="13" height="28" rx="2" class="v-block"/>`;
  s+=L(x-66,cy-62,x-21,cy-62,"v-n","a")+T(x-62,cy-70,"N","v-lab a")+L(x+66,cy-62,x+21,cy-62,"v-n","a")+T(x+62,cy-70,"N","v-lab a","end");
  s+=T(cx,cy+R+22,"vue de face","v-cap","middle")+T(x,cy+R+22,"vue de côté : 2 plaquettes","v-cap","middle");
  return svg(cy+R+30,s,"Frein à disque : deux plaquettes serrent le disque");
}
/* caisse et effort incliné : o.mode "pousse" (vers le bas) ou "tire" (vers le haut) */
function fx_adh34_caisse(o){
  const b=rad(o.b); let s=ground(20,380,200)+`<rect x="150" y="110" width="110" height="90" class="v-block"/>`+T(205,160,`m = ${o.m} kg`,"v-cap","middle");
  if(o.mode==="tire"){
    const x0=260, y0=132, x1=x0+120*Math.cos(b), y1=y0-120*Math.sin(b);
    s+=L(x0,y0,x0+104,y0,"v-dash")+L(x0,y0,x1,y1,"v-f","f")+T(x1-6,y1-4,"F","v-lab","end");
    s+=arc(x0,y0,48,0,o.b)+T(x0+62*Math.cos(b/2),y0-62*Math.sin(b/2)+5,"β","v-lab");
    s+=T(330,190,"corde","v-cap","middle");
  } else {
    const x0=148, y0=140, x1=x0-124*Math.cos(b), y1=y0-124*Math.sin(b);
    s+=L(x0,y0,x0-110,y0,"v-dash")+L(x1,y1,x0,y0,"v-f","f")+T(x1+4,y1-6,"F","v-lab");
    s+=arc(x0,y0,48,180,180-o.b)+T(x0-62*Math.cos(b/2),y0-62*Math.sin(b/2)+5,"β","v-lab","end");
    s+=T(70,190,"manche","v-cap","middle");
  }
  return svg(222,s,o.mode==="tire"?"Caisse tirée par une corde inclinée":"Caisse poussée par un manche incliné");
}
/* robot sumo (o.duel : deux robots face à face) */
function fx_adh34_sumo(o){
  const y=192; let s=`<rect x="14" y="${y}" width="372" height="10" class="v-body"/>`;
  const robot=(x,d,H)=>{ const X=v=>x+d*v, W=H>80?130:104, E=H>80?50:46, w2=H>80?128:114;
    return `<path d="M${X(0)} ${y-4} L${X(0)} ${y-H} L${X(W)} ${y-H} L${X(W+E)} ${y-4} Z" class="v-body"/><circle cx="${X(22)}" cy="${y-12}" r="10" class="v-wheel"/><circle cx="${X(w2)}" cy="${y-12}" r="10" class="v-wheel"/>`; };
  if(o.duel){
    s+=T(200,y+28,"plateau en acier","v-cap","middle");
    s+=robot(48,1,58)+robot(352,-1,58)+T(100,y-68,"Robot 1","v-smb","middle")+T(300,y-68,"Robot 2","v-smb","middle");
    s+=L(120,y-90,176,y-90,"v-f","f")+L(280,y-90,224,y-90,"v-f","f")+T(200,y-104,"chacun pousse l'autre","v-cap","middle");
  } else {
    s+=T(330,y+28,"plateau en acier","v-cap","middle")+anc(330,y+44,A_F,"v-lab s","middle");
    s+=robot(30,1,104)+`<rect x="64" y="${y-15}" width="70" height="10" class="v-block"/>`+T(99,y-22,"aimants","v-sm","middle");
    s+=gSym(80,y-78)+T(92,y-82,"G","v-lab s")+L(80,y-70,80,y-36,"v-f","f")+T(74,y-42,"P","v-lab","end");
    s+=L(118,y-4,118,y+40,"v-f","f")+T(124,y+38,"F_aimant","v-lab s");
    s+=L(200,y-40,262,y-40,"v-t","c")+T(231,y-50,"poussée","v-cap","middle");
    s+=`<rect x="272" y="${y-58}" width="100" height="54" rx="4" class="v-box" style="stroke-dasharray:5 4"/>`+T(322,y-26,"adversaire","v-cap","middle");
  }
  return svg(y+50,s,o.duel?"Deux robots sumo face à face":"Robot sumo à aimants poussant un adversaire");
}
/* tapis convoyeur incliné */
function fx_adh34_convoyeur(o){
  const a=o.a, th=rad(a), cx=40, cy=230, x2=320;
  const rot=(x,y)=>{ const dx=x-cx, dy=y-cy; return [cx+dx*Math.cos(th)+dy*Math.sin(th), cy-dx*Math.sin(th)+dy*Math.cos(th)]; };
  let s=ground(14,386,244);
  const [rx,ry]=rot(x2,cy+12); s+=L(rx,ry,rx,244,"v-ink");
  s+=`<g transform="rotate(${(-a).toFixed(2)} ${cx} ${cy})">`;
  s+=`<circle cx="${cx}" cy="${cy-12}" r="12" class="v-wheel"/><circle cx="${x2}" cy="${cy-12}" r="12" class="v-wheel"/>`+L(cx,cy-24,x2,cy-24,"v-ink")+L(cx,cy,x2,cy,"v-ink");
  s+=`<rect x="160" y="${cy-80}" width="66" height="56" rx="3" class="v-block"/>`+T(193,cy-48,"colis","v-cap","middle");
  s+=L(150,cy+16,220,cy+16,"v-f","f")+T(236,cy+20,"v","v-lab");
  s+=`</g>`+L(cx,cy,cx+190,cy,"v-dash")+arc(cx,cy,130,0,a)+TH(cx+136,cy-6,"α","v-lab");
  return svg(254,s,"Colis sur un tapis convoyeur incliné");
}
/* distance d'arrêt (schéma, pas à l'échelle) */
function fx_adh34_stop(o){
  const y=150, x0=90, x1=176, x2=o.obst?296:318; let s=ground(10,390,y);
  s+=`<path d="M18 ${y-9} L18 ${y-26} L34 ${y-29} L46 ${y-42} L72 ${y-42} L82 ${y-29} L90 ${y-26} L90 ${y-9} Z" class="v-body"/><circle cx="36" cy="${y-9}" r="9" class="v-wheel"/><circle cx="72" cy="${y-9}" r="9" class="v-wheel"/>`;
  s+=L(26,y-74,86,y-74,"v-f","f")+T(56,y-82,"v","v-lab","middle");
  [x0,x1,x2].forEach(x=>s+=L(x,y-44,x,y+(o.obst?60:36),"v-dash"));
  s+=T(x0+4,y-50,"danger perçu","v-cap","end")+T(x1+4,y-50,"début du freinage","v-cap")+T(x2,y-66,"arrêt","v-cap","middle");
  s+=ct(x0,x1,y+28,o.dr||"d_r")+ct(x1,x2,y+28,o.df||"d_f");
  if(o.obst) s+=`<rect x="336" y="${y-40}" width="24" height="40" class="v-boxq"/>`+T(348,y-48,"obstacle","v-cap","middle")+L(336,y+2,336,y+60,"v-dash")+ct(x0,336,y+56,o.D||"D");
  s+=anc(12,y+25,A_F)+anc((x0+x1)/2,y+45,"t_r|tr","v-cap","middle");
  return svg(y+(o.obst?72:54),s,"Distance d'arrêt : distance de réaction puis distance de freinage");
}

/* ===================================================================
   SÉRIE 3 — Calculer N, puis la limite (PFS)
   =================================================================== */
const S3_1=[
  /* vélo : N_B par le moment statique, puis T_lim (repris) */
  ()=>{ const m=rnd([85,90,100,110]), D1=rnd([380,400,420,450]), sf=rnd([{f:0.8,s:"route sèche"},{f:0.6,s:"route humide"},{f:0.4,s:"route mouillée"}]);
    const NB=m*g*(1070-D1)/1070, Tl=sf.f*NB, fig=sVelo({D1});
    const ctx=`Vélo + cycliste : m = ${m} kg, g = 9,81 m/s². A : contact roue avant ; B : contact roue arrière motrice. Modèle plan, statique.`;
    return [
      {fig,ctx,q:"Écris le théorème du moment statique en A pour {vélo + cycliste}, puis calcule la composante normale ‖N_B‖ du sol sur la roue arrière.",type:"num",ans:NB,tolR:0.02,unit:"N",
       expl:`En A, le moment de N_A est nul : ‖N_B‖ × 1 070 − m·g × (1 070 − ${D1}) = 0, d'où ${F(`‖N_B‖ = ${m} × 9,81 × ${1070-D1} / 1 070 = ${s3(NB)} N`)}.`},
      {fig,ctx:ctx+` ‖N_B‖ = ${nf(NB,0)} N.`,q:`Sur ${sf.s}, f = ${nf(sf.f)}. Calcule l'effort tangentiel maximal T_lim que le sol peut exercer en B.`,type:"num",ans:Tl,tolR:0.02,unit:"N",
       expl:`À la limite du glissement : ${F(`T_lim = f·‖N_B‖ = ${nf(sf.f)} × ${nf(NB,0)} = ${s3(Tl)} N`)}. Au-delà, la roue arrière patine.`}]; },
  /* lecture du tableau, puis T_lim = f·N */
  ()=>{ const [row,etat,f]=rnd([["Carrelage","sec",0.8],["Carrelage","mouillé",0.4],["Linoléum","sec",0.7],["Linoléum","mouillé",0.3],["Parquet","sec",0.6],["Parquet","mouillé",0.2]]);
    const N=rnd([60,75,90,110,120,150]), Tl=f*N;
    return {fig:sRoue({mode:"motrice"}),data:TAB_ROBOT,ctx:`Robot de service à roues caoutchouc : chaque roue motrice appuie sur le sol avec ‖N‖ = ${N} N.`,
      q:`Le robot roule sur du ${row.toLowerCase()} ${etat}. Lis f dans le tableau, puis calcule l'effort tangentiel maximal T_lim qu'une roue motrice peut transmettre.`,type:"num",ans:Tl,tolR:0.02,unit:"N",
      expl:`Ligne « ${row} », colonne « f ${etat} » : f = ${nf(f)}. ${F(`T_lim = f·‖N‖ = ${nf(f)} × ${N} = ${s3(Tl)} N`)}. Si la roue doit transmettre plus, elle patine.`}; },
  /* caisse : N = m·g, puis effort de démarrage */
  ()=>{ const m=rnd([25,30,40,45,50,60,75]), f=rnd([0.3,0.35,0.4,0.45,0.5]), N=m*g, Fm=f*N;
    const fig=sBloc({push:1,mass:`m = ${m} kg`}), ctx=`Caisse de ${m} kg posée sur un sol horizontal, f = ${nf(f)}, g = 9,81 m/s². On la pousse horizontalement avec un effort F.`;
    return [
      {fig,ctx,q:"Écris le PFS en projection verticale et calcule la composante normale ‖N‖ de l'action du sol sur la caisse.",type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`Verticalement, seuls agissent le poids et N : ‖N‖ − m·g = 0, donc ${F(`‖N‖ = ${m} × 9,81 = ${s3(N)} N`)}. F, horizontale, ne modifie pas N.`},
      {fig,ctx:ctx+` ‖N‖ = ${nf(N,0)} N.`,q:"Quel effort horizontal minimal F faut-il exercer pour que la caisse commence à glisser ?",type:"num",ans:Fm,tolR:0.02,unit:"N",
       expl:`Le glissement commence quand ‖T‖ atteint f·‖N‖. PFS horizontal : ‖F‖ = ‖T‖, donc ${F(`F_min = f·‖N‖ = ${nf(f)} × ${nf(N,0)} = ${s3(Fm)} N`)}.`}]; },
  /* question de cours : N et T sur une pente */
  ()=>{ const k=rnd(["N","T"]), a=rnd([10,12,15,18]);
    const good=k==="N"?"m·g·cos α":"m·g·sin α", m=mc(good,[k==="N"?"m·g·sin α":"m·g·cos α","m·g·tan α","m·g"]);
    return {fig:sPente({th:rad(a),lab:"angle α"}),ctx:"Un chariot de masse m est immobile sur une pente d'angle α, roues bloquées. Seuls agissent son poids et l'action du sol.",
      q:`Avec le PFS, quelle expression donne ${k==="N"?"la composante normale ‖N‖":"la composante tangentielle ‖T‖"} de l'action du sol ?`,type:"ch",...m,
      expl:`On projette le PFS dans le repère lié à la pente. Perpendiculairement : ‖N‖ − m·g·cos α = 0. Parallèlement : ‖T‖ − m·g·sin α = 0. Donc ${F(k==="N"?"‖N‖ = m·g·cos α":"‖T‖ = m·g·sin α")}${k==="T"?", dirigée vers le haut de la pente":""}.`}; },
  /* frein à sabot : C_f = f·N·r */
  ()=>{ const N=rnd([200,250,300,400,500,600]), f=rnd([0.3,0.35,0.4,0.45]), r=rnd([120,150,180,200,250]), C=f*N*r/1000;
    return {fig:fx_adh34_sabot({r:`r = ${r} mm`}),ctx:`Frein à sabot : le sabot appuie sur le tambour avec ‖N‖ = ${N} N, à r = ${r} mm de l'axe. Le tambour tourne et frotte sur le sabot : f = ${nf(f)}.`,
      q:"Calcule le couple de freinage C_f que le sabot exerce sur le tambour.",type:"num",ans:C,tolR:0.02,unit:"N·m",
      expl:`Il y a glissement, donc ‖T‖ = f·‖N‖ = ${nf(f)} × ${N} = ${nf(f*N,1)} N. Cet effort tangentiel agit à r = ${nf(r/1000,3)} m de l'axe : ${F(`C_f = f·‖N‖·r = ${nf(f*N,1)} × ${nf(r/1000,3)} = ${s3(C)} N·m`)}.`}; },
  /* effort moteur au sol : F = C / R */
  ()=>{ const sys=rnd([{n:"d'un robot mobile",C:[1.5,2,2.4,3],R:[40,50,60]},{n:"d'une trottinette électrique (moteur-roue)",C:[18,24,30,36],R:[100,110,125]},{n:"d'un fauteuil roulant motorisé",C:[20,25,30,40],R:[160,170,180]}]);
    const C=rnd(sys.C), R=rnd(sys.R), Fm=C/(R/1000);
    return {fig:sRoueF({R:R/1000,dir:1}),ctx:`Roue motrice ${sys.n} : couple moteur C = ${nf(C,1)} N·m, rayon R = ${R} mm. La roue roule sans glisser ; son inertie est négligée.`,
      q:"Écris le moment en O (centre de la roue) et calcule l'effort tangentiel ‖F‖ que le sol exerce sur la roue.",type:"num",ans:Fm,tolR:0.02,unit:"N",
      expl:`Équilibre de la roue autour de O : C − ‖F‖·R = 0 (N passe par O). ${F(`‖F‖ = C / R = ${nf(C,1)} / ${nf(R/1000,3)} = ${s3(Fm)} N`)}. C'est l'effort moteur que le sol doit pouvoir fournir sans que la roue patine.`}; },
  /* pince : 2·f·N, puis conclusion */
  ()=>{ const v=tirer(()=>({N:rnd([4,5,6,8,10,12]),f:rnd([0.3,0.4,0.5,0.6]),m:rnd([200,300,400,500,600,800,1000])}),o=>gap(o.m/1000*g,2*o.f*o.N)>=0.05);
    const {N,f,m}=v, Tm=2*f*N, P=m/1000*g, ok=Tm>=P, fig=fN(fx_adh34_pince({}),[`‖N‖ = ${N} N`,`f = ${nf(f)}`]);
    const ctx=`Pince d'un bras robotisé : chaque mâchoire serre l'objet avec ‖N‖ = ${N} N. Coefficient d'adhérence mâchoire/objet : f = ${nf(f)}. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Calcule l'effort tangentiel maximal total que les deux mâchoires peuvent exercer vers le haut sur l'objet.",type:"num",ans:Tm,tolR:0.02,unit:"N",
       expl:`Chaque contact peut transmettre au plus f·‖N‖. Deux contacts : ${F(`T_max = 2·f·‖N‖ = 2 × ${nf(f)} × ${N} = ${s3(Tm)} N`)}.`},
      {fig,ctx:ctx+` T_max = ${nf(Tm,1)} N.`,q:`L'objet a une masse m = ${m} g. Reste-t-il maintenu dans la pince ?`,type:"ch",ch:["Oui : m·g ≤ 2·f·‖N‖","Non : m·g > 2·f·‖N‖, il glisse"],ok:ok?0:1,
       expl:`m·g = ${nf(m/1000,3)} × 9,81 = ${nf(P,2)} N. `+(ok?`${nf(P,2)} N ≤ ${nf(Tm,1)} N : les mâchoires peuvent équilibrer le poids, l'objet est maintenu.`:`${nf(P,2)} N > ${nf(Tm,1)} N : les mâchoires ne peuvent pas équilibrer le poids, l'objet glisse. Il faut serrer plus fort ou choisir un revêtement plus adhérent.`)}]; },
  /* robot à deux essieux : N_A par le moment, N_B par la résultante */
  ()=>{ const L0=rnd([300,360,400,450,500]), b=Math.round(rnd([0.35,0.4,0.45,0.55,0.6])*L0/10)*10, m=rnd([4,5,6,8,12]);
    const P=m*g, NA=P*b/L0, NB=P-NA, fig=fx_adh34_axles({kind:"robot",fr:b/L0,cotes:[[0,b/L0,1,`b = ${b} mm`],[0,1,2,`L = ${L0} mm`]],arrow:false});
    const ctx=`Robot à deux essieux immobile sur un sol horizontal : m = ${m} kg, g = 9,81 m/s². B : contact des roues arrière ; A : contact des roues avant.`;
    return [
      {fig,ctx,q:"Écris le théorème du moment statique en B, puis calcule l'effort normal ‖N_A‖ du sol sur les roues avant.",type:"num",ans:NA,tolR:0.02,unit:"N",
       expl:`En B, le moment de N_B est nul : ‖N_A‖ × L − m·g × b = 0, d'où ${F(`‖N_A‖ = m·g·b / L = ${nf(P,1)} × ${b} / ${L0} = ${s3(NA)} N`)}.`},
      {fig,ctx:ctx+` ‖N_A‖ = ${nf(NA,1)} N.`,q:"Avec le théorème de la résultante statique (projection verticale), déduis ‖N_B‖.",type:"num",ans:NB,tolR:0.02,unit:"N",
       expl:`‖N_A‖ + ‖N_B‖ − m·g = 0, donc ${F(`‖N_B‖ = ${nf(P,1)} − ${nf(NA,1)} = ${s3(NB)} N`)}.`}]; },
  /* piège : T ne vaut pas f·N en adhérence */
  ()=>{ const s=rnd([{t:"Une caisse est poussée horizontalement mais ne bouge pas.",f:()=>sBloc({push:rnd([1,-1])})},{t:"Un robot freiné reste immobile sur une rampe.",f:()=>sPente({p:12})},{t:"Une voiture est garée, frein à main serré, dans une rue en pente.",f:()=>sPente({p:8})}]);
    const m=mc("Par le PFS : ‖T‖ est l'effort qui assure l'équilibre, puis on vérifie ‖T‖ ≤ f·‖N‖",["‖T‖ = f·‖N‖, dans tous les cas","‖T‖ = ‖N‖ / f","‖T‖ = 0, car rien ne bouge"]);
    return {fig:s.f(),ctx:s.t+" Le contact adhère.",q:"Comment calcule-t-on la composante tangentielle ‖T‖ de l'action du sol ?",type:"ch",...m,
      expl:`En adhérence, f·‖N‖ n'est que la valeur maximale que ‖T‖ peut atteindre. La vraie valeur de ‖T‖ vient de l'équilibre (${F("PFS")}) ; on écrit ‖T‖ = f·‖N‖ seulement à la limite du glissement ou pendant le glissement.`}; },
  /* f minimal sur une pente */
  ()=>{ const a=rnd([5,8,10,12,15,18,20,25]), sys=rnd(["le chariot aux roues bloquées","le robot freiné","le fauteuil roulant freiné"]), t=Math.tan(rad(a));
    return {fig:sPente({th:rad(a),lab:`α = ${a}°`}),ctx:`Pente d'angle α = ${a}°. PFS : ‖N‖ = m·g·cos α et ‖T‖ = m·g·sin α.`,
      q:`Calcule le coefficient d'adhérence minimal f_min pour que ${sys} reste immobile.`,type:"num",ans:t,tolA:0.006,unit:"",
      expl:`Il faut ‖T‖ ≤ f·‖N‖, soit f ≥ ‖T‖/‖N‖ = sin α / cos α = tan α. ${F(`f_min = tan ${a}° = ${s3(t)}`)}. La masse n'intervient pas.`}; },
  /* influence de la charge sur T_lim */
  ()=>{ const k=rnd([2,3]), sys=rnd(["robot","chariot motorisé","tracteur de jardin"]);
    const m=mc(`Il est multiplié par ${k}`,["Il ne change pas : f ne dépend que des matériaux",`Il est divisé par ${k}`,`Il est multiplié par ${k*k}`]);
    return {fig:sRoue({mode:"motrice"}),ctx:`Sur sol horizontal, ‖N‖ = m·g. On charge le ${sys} : sa masse est multipliée par ${k} (même sol, mêmes pneus).`,
      q:"Que devient l'effort tangentiel maximal T_lim que le sol peut transmettre aux roues ?",type:"ch",...m,
      expl:`${F("T_lim = f·‖N‖ = f·m·g")} : f ne change pas, mais ‖N‖ est multipliée par ${k}, donc T_lim aussi. C'est pour cela qu'on leste les engins de traction.`}; }
];

const S3_2=[
  /* vélo : effort moteur C/R comparé à T_lim (repris) */
  ()=>{ const R=0.349; const v=tirer(()=>{ const m=rnd([85,90,100,110]), D1=rnd([380,400,420,450]), sf=rnd([{f:0.8,s:"route sèche"},{f:0.4,s:"route mouillée"}]), C=rnd([110,125,137,150]);
      const NB=m*g*(1070-D1)/1070; return {m,D1,sf,C,NB,Tl:sf.f*NB,TB:C/R}; },o=>gap(o.TB,o.Tl)>=0.03);
    const {m,D1,sf,C,NB,Tl,TB}=v, fig=sVelo({D1}), adh=TB<=Tl;
    const ctx=`Vélo + cycliste : m = ${m} kg. B : contact roue arrière motrice. Sur ${sf.s} : ‖N_B‖ = ${nf(NB,0)} N et f = ${nf(sf.f)}, donc T_lim = f·‖N_B‖ = ${nf(Tl,0)} N.`;
    return [
      {fig,ctx,q:`Au démarrage, le cycliste exerce sur la roue arrière un couple C = ${C} N·m. Le rayon de la roue vaut R = 0,349 m. Calcule l'effort moteur au sol ‖T_B‖ = C / R.`,type:"num",ans:TB,tolR:0.02,unit:"N",
       expl:`${F(`‖T_B‖ = ${C} / 0,349 = ${s3(TB)} N`)}.`},
      {fig,ctx:ctx+` ‖T_B‖ = ${nf(TB,0)} N.`,q:"Compare ‖T_B‖ à T_lim et conclus.",type:"ch",ch:["‖T_B‖ ≤ T_lim : la roue adhère, le vélo démarre","‖T_B‖ > T_lim : la roue arrière patine"],ok:adh?0:1,
       expl:adh?`${nf(TB,0)} N ≤ ${nf(Tl,0)} N : l'inégalité ‖T‖ ≤ f·‖N‖ est vérifiée.`:`${nf(TB,0)} N > ${nf(Tl,0)} N : le sol ne peut pas fournir cet effort, la roue patine. Il faut doser l'effort sur la pédale (ou l'assistance).`}]; },
  /* pente en degrés : N et T (repris) */
  ()=>{ const v=rnd([{n:"fauteuil roulant motorisé",M:200},{n:"robot chenillé d'inspection",M:390},{n:"chariot de manutention chargé",M:450}]), a=rnd([8,11.3,15,20]);
    const N=v.M*g*Math.cos(rad(a)), Tn=v.M*g*Math.sin(rad(a));
    const ctx=`Le ${v.n} (M = ${nf(v.M,0)} kg) est immobile sur une pente d'angle α = ${nf(a,1)}°. g = 9,81 m/s².`, fig=sPente({th:rad(a),lab:`α = ${nf(a,1)}°`});
    return [
      {fig,ctx,q:"Par le PFS, en projection perpendiculaire à la pente, calcule la composante normale ‖N‖ de l'action du sol.",type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`${F(`‖N‖ = M·g·cos α = ${nf(v.M,0)} × 9,81 × cos ${nf(a,1)}° = ${s3(N)} N`)}.`},
      {fig,ctx,q:"En projection parallèle à la pente, calcule la composante tangentielle ‖T‖ nécessaire à l'équilibre.",type:"num",ans:Tn,tolR:0.02,unit:"N",
       expl:`${F(`‖T‖ = M·g·sin α = ${nf(v.M,0)} × 9,81 × sin ${nf(a,1)}° = ${s3(Tn)} N`)}, dirigée vers le haut de la pente.`}]; },
  /* pente en % : angle, puis T */
  ()=>{ const sys=rnd([{n:"Un chariot de golf électrique",m:rnd([120,150,180])},{n:"Un diable chargé",m:rnd([60,80,100])},{n:"Une voiturette électrique",m:rnd([450,500,550])}]), p=rnd([6,8,10,12,15,18,20]);
    const a=deg(Math.atan(p/100)), Tn=sys.m*g*Math.sin(rad(a)), fig=sPente({p});
    const ctx=`${sys.n} (m = ${sys.m} kg) est immobile sur une rampe de ${p} %, freins serrés. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Une pente de p % vérifie tan α = p / 100. Calcule l'angle α de la rampe, en degrés.",type:"num",ans:a,tolR:0.02,unit:"°",
       expl:`${F(`α = arctan(${nf(p/100,2)}) = ${s3(a)}°`)}.`},
      {fig,ctx:ctx+` α = ${nf(a,2)}°.`,q:"Calcule l'effort tangentiel ‖T‖ que le sol doit exercer pour maintenir l'engin immobile.",type:"num",ans:Tn,tolR:0.02,unit:"N",
       expl:`PFS parallèlement à la pente : ${F(`‖T‖ = m·g·sin α = ${sys.m} × 9,81 × sin ${nf(a,2)}° = ${s3(Tn)} N`)}.`}]; },
  /* caisse poussée par un manche incliné vers le bas */
  ()=>{ const m=rnd([30,40,50,60]), Fv=rnd([100,120,150,180,200]), b=rnd([20,25,30,35]), f=rnd([0.3,0.4,0.5]);
    const N=m*g+Fv*Math.sin(rad(b)), Tl=f*N, fig=fx_adh34_caisse({mode:"pousse",b,m});
    const ctx=`Caisse de ${m} kg sur sol horizontal, f = ${nf(f)}, g = 9,81 m/s². On la pousse avec un manche : effort F = ${Fv} N incliné de β = ${b}° vers le bas.`;
    return [
      {fig,ctx,q:"Le manche appuie la caisse contre le sol. Écris le PFS en projection verticale et calcule ‖N‖.",type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`Verticalement : ‖N‖ − m·g − F·sin β = 0, donc ${F(`‖N‖ = ${m} × 9,81 + ${Fv} × sin ${b}° = ${s3(N)} N`)}. Pousser vers le bas augmente N.`},
      {fig,ctx:ctx+` ‖N‖ = ${nf(N,0)} N.`,q:"Calcule l'effort tangentiel maximal T_lim que le sol peut opposer au glissement.",type:"num",ans:Tl,tolR:0.02,unit:"N",
       expl:`${F(`T_lim = f·‖N‖ = ${nf(f)} × ${nf(N,0)} = ${s3(Tl)} N`)}. On le compare ensuite à la composante horizontale F·cos β.`}]; },
  /* pince : effort de serrage minimal */
  ()=>{ const o=rnd([{n:"une canette pleine",m:[350,400]},{n:"un colis léger",m:[500,600,800]},{n:"une pièce usinée",m:[250,300,450]},{n:"une bouteille d'eau",m:[550,1000]}]), m=rnd(o.m), f=rnd([0.3,0.4,0.5,0.6,0.8]);
    const P=m/1000*g, N=P/(2*f);
    return {fig:fN(fx_adh34_pince({}),[`m = ${m} g`,`f = ${nf(f)}`]),ctx:`Le préhenseur d'un robot saisit ${o.n} de masse m = ${m} g entre deux mâchoires verticales. f = ${nf(f)} au contact mâchoire/objet. g = 9,81 m/s².`,
      q:"Calcule l'effort de serrage minimal ‖N_min‖ que chaque mâchoire doit exercer pour que l'objet ne glisse pas.",type:"num",ans:N,tolR:0.02,unit:"N",
      expl:`PFS vertical : ‖T1‖ + ‖T2‖ = m·g = ${nf(P,2)} N. Chaque contact donne au plus f·‖N‖, donc 2·f·‖N‖ ≥ m·g : ${F(`‖N_min‖ = m·g / (2·f) = ${nf(P,2)} / (2 × ${nf(f)}) = ${s3(N)} N`)}.`}; },
  /* frein à disque : couple, puis effort au sol */
  ()=>{ const N=rnd([600,800,1000,1200,1500]), f=rnd([0.35,0.4,0.45,0.5]), r=rnd([60,70,80,90]), R=rnd([300,330,350]);
    const C=2*f*N*r/1000, T=C/(R/1000), fig=fx_adh34_disque({r:`r = ${r} mm`});
    const ctx=`Frein à disque d'un vélo cargo : deux plaquettes serrent le disque, chacune avec ‖N‖ = ${nf(N,0)} N, au rayon moyen r = ${r} mm. f = ${nf(f)} (plaquette/disque, le disque tourne).`;
    return [
      {fig,ctx,q:"Calcule le couple de freinage C_f exercé par les deux plaquettes sur le disque.",type:"num",ans:C,tolR:0.02,unit:"N·m",
       expl:`Chaque plaquette glisse sur le disque : ‖T‖ = f·‖N‖ = ${nf(f*N,0)} N, à r = ${nf(r/1000,3)} m. Deux plaquettes : ${F(`C_f = 2·f·‖N‖·r = 2 × ${nf(f*N,0)} × ${nf(r/1000,3)} = ${s3(C)} N·m`)}.`},
      {fig,ctx:ctx+` C_f = ${nf(C,1)} N·m.`,q:`La roue, de rayon R = ${R} mm, roule sans glisser ; son inertie est négligée. Calcule l'effort de freinage ‖T_sol‖ au contact roue/sol.`,type:"num",ans:T,tolR:0.02,unit:"N",
       expl:`Moment sur la roue autour de son axe : C_f = ‖T_sol‖·R, d'où ${F(`‖T_sol‖ = ${nf(C,1)} / ${nf(R/1000,3)} = ${s3(T)} N`)}.`}]; },
  /* frein à sabot : calcul inverse de N */
  ()=>{ const s=rnd([{n:"arrêter la meule d'un touret",C:[8,10,12,15]},{n:"retenir le tambour d'un monte-charge",C:[40,60,80]},{n:"freiner le volant d'inertie d'un banc d'essai",C:[20,25,30]}]);
    const C=rnd(s.C), r=rnd([100,125,150,200]), f=rnd([0.3,0.35,0.4,0.45]), N=C/(f*r/1000);
    return {fig:fx_adh34_sabot({r:`r = ${r} mm`}),ctx:`Un frein à sabot doit ${s.n} : couple de freinage voulu C_f = ${C} N·m. Le sabot agit à r = ${r} mm de l'axe, f = ${nf(f)}.`,
      q:"Calcule l'effort normal ‖N‖ que le sabot doit exercer pour obtenir ce couple.",type:"num",ans:N,tolR:0.02,unit:"N",
      expl:`C_f = f·‖N‖·r, donc ${F(`‖N‖ = C_f / (f·r) = ${C} / (${nf(f)} × ${nf(r/1000,3)}) = ${s3(N)} N`)}.`}; },
  /* chariot + charge : moment avec deux poids, puis traction maximale */
  ()=>{ const L0=rnd([600,800,1000]), m1=rnd([20,30,40]), m2=rnd([15,20,25,30,40]), x2=Math.round(rnd([0.2,0.25,0.3,0.7,0.75,0.8])*L0/10)*10, f=rnd([0.5,0.6,0.7]);
    const NB=g*(m1*0.5+m2*(L0-x2)/L0), Tl=f*NB;
    const fig=fx_adh34_axles({kind:"chariot",fr:0.5,load:{fr:x2/L0},cotes:[[0,x2/L0,1,`x2 = ${x2} mm`],[0,1,2,`L = ${L0} mm`]],arrow:false,lab:"Chariot porte-charge : G1 au milieu de AB, charge en G2"});
    const ctx=`Chariot porte-charge immobile sur sol horizontal : roues arrière motrices (contact B), roues avant libres (contact A). Chariot : m1 = ${m1} kg, G1 au milieu de AB. Charge : m2 = ${m2} kg en G2. Modèle statique : report de charge et inertie des roues négligés. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Écris le moment statique en A pour {chariot + charge}, puis calcule ‖N_B‖.",type:"num",ans:NB,tolR:0.02,unit:"N",
       expl:`En A : ‖N_B‖ × L − m1·g × L/2 − m2·g × (L − x2) = 0. ${F(`‖N_B‖ = (${m1} × 9,81 × ${L0/2} + ${m2} × 9,81 × ${L0-x2}) / ${L0} = ${s3(NB)} N`)}.`},
      {fig,ctx:ctx+` ‖N_B‖ = ${nf(NB,0)} N.`,q:`Sol de l'atelier : f = ${nf(f)}. Calcule l'effort de traction maximal que les roues motrices peuvent transmettre au sol.`,type:"num",ans:Tl,tolR:0.02,unit:"N",
       expl:`Seules les roues B sont motrices : ${F(`T_lim = f·‖N_B‖ = ${nf(f)} × ${nf(NB,0)} = ${s3(Tl)} N`)}. Placer la charge au-dessus des roues motrices augmente cette limite.`}]; },
  /* robot sumo à aimants : N modifié par un effort vertical */
  ()=>{ const m=rnd([1.5,2,2.5,3]), Fa=rnd([30,40,60,80]), f=rnd([0.8,0.9,1,1.1]), N=m*g+Fa, Tl=f*N;
    return {fig:fN(fx_adh34_sumo({}),[`m = ${nf(m,1)} kg`,`F_aimant = ${Fa} N`,`f = ${nf(f)}`]),ctx:`Robot sumo de masse m = ${nf(m,1)} kg sur un plateau en acier. Des aimants sous le châssis l'attirent vers le plateau avec un effort vertical F_aimant = ${Fa} N. Pneus en silicone : f = ${nf(f,1)}. Toutes les roues sont motrices (même f) ; l'adversaire n'exerce pas d'effort vertical. Le robot avance à vitesse constante. g = 9,81 m/s².`,
      q:"Calcule la poussée horizontale maximale que le robot peut exercer sur un adversaire sans que ses roues patinent.",type:"num",ans:Tl,tolR:0.02,unit:"N",
      expl:`PFS vertical : ‖N‖ = m·g + F_aimant = ${nf(m*g,1)} + ${Fa} = ${nf(N,1)} N. À vitesse constante, la poussée est équilibrée par l'action tangentielle totale du sol. Toutes les roues étant motrices, elle vaut au plus f·(somme des N) = f·‖N‖, quel que soit le report de charge entre les roues : ${F(`poussée max = f·‖N‖ = ${nf(f,1)} × ${nf(N,1)} = ${s3(Tl)} N`)}. Les aimants augmentent N, donc l'adhérence disponible.`}; },
  /* mesure de f au dynamomètre (calcul inverse) */
  ()=>{ const m=rnd([20,25,30,40]), ft=rnd([0.28,0.32,0.36,0.42,0.47,0.55]), Fv=Math.round(ft*m*g), f=Fv/(m*g);
    return {fig:sBloc({push:1,mass:`m = ${m} kg`,Flab:`F = ${Fv} N`}),ctx:`Pour mesurer f, on pousse horizontalement une caisse de m = ${m} kg avec un dynamomètre. La caisse commence à glisser quand le dynamomètre indique F = ${Fv} N. g = 9,81 m/s².`,
      q:"Calcule le coefficient d'adhérence f entre la caisse et le sol.",type:"num",ans:f,tolA:0.006,unit:"",
      expl:`Juste avant le glissement, le contact est à la limite : ‖T‖ = f·‖N‖. PFS : ‖T‖ = F = ${Fv} N et ‖N‖ = m·g = ${nf(m*g,1)} N. ${F(`f = F / (m·g) = ${Fv} / ${nf(m*g,1)} = ${s3(f)}`)}.`}; },
  /* tapis convoyeur : angle maximal */
  ()=>{ const f=rnd([0.3,0.35,0.4,0.5,0.6]), a=deg(Math.atan(f)), c=rnd(["des colis en carton","des caisses en plastique","des sacs de granulés"]);
    return {fig:fx_adh34_convoyeur({a:Math.min(Math.round(a),28)}),ctx:`Un tapis roulant incliné monte ${c} à vitesse constante. f = ${nf(f)} entre la charge et la bande.`,
      q:"Quel angle d'inclinaison maximal α_max peut-on donner au tapis sans que la charge glisse sur la bande ?",type:"num",ans:a,tolR:0.02,unit:"°",
      expl:`Vitesse constante : le PFS s'applique. ‖T‖ = m·g·sin α et ‖N‖ = m·g·cos α. Adhérence : tan α ≤ f. ${F(`α_max = arctan ${nf(f)} = ${s3(a)}°`)}. La masse n'intervient pas.`}; }
];

const S3_3=[
  /* pente : f_min puis conclusion (repris) */
  ()=>{ const v=rnd([{n:"fauteuil roulant motorisé",M:200},{n:"robot chenillé d'inspection",M:390}]);
    const {a,f}=tirer(()=>({a:rnd([8,11.3,15,20,25]),f:rnd([0.25,0.3,0.4,0.5])}),o=>gap(o.f,Math.tan(rad(o.a)))>=0.05);
    const N=v.M*g*Math.cos(rad(a)), Tn=v.M*g*Math.sin(rad(a)), t=Math.tan(rad(a)), ok=f>=t;
    const ctx=`Le ${v.n} (M = ${nf(v.M,0)} kg) est immobile sur une pente d'angle α = ${nf(a,1)}°. g = 9,81 m/s².`, fig=sPente({th:rad(a),lab:`α = ${nf(a,1)}°`});
    return [
      {fig,ctx:ctx+` ‖N‖ = ${nf(N,0)} N et ‖T‖ = ${nf(Tn,0)} N.`,q:"Quel coefficient d'adhérence minimal f_min faut-il pour que le véhicule ne glisse pas ?",type:"num",ans:t,tolA:0.006,unit:"",
       expl:`Il faut ‖T‖ ≤ f·‖N‖, soit f ≥ ‖T‖/‖N‖ = tan α : ${F(`f_min = ${nf(Tn,0)} / ${nf(N,0)} = ${s3(t)}`)}. La masse ne compte pas.`},
      {fig,ctx:ctx+` f_min = ${nfd(t,3)}.`,q:`Le sol offre f = ${nf(f)}. Le véhicule tient-il sur la pente ?`,type:"ch",ch:["Oui : f ≥ f_min","Non : f < f_min, il glisse"],ok:ok?0:1,
       expl:ok?`${nf(f)} ≥ ${nfd(t,3)} : l'adhérence est suffisante.`:`${nf(f)} < ${nfd(t,3)} : le sol ne peut pas fournir T, le véhicule glisse.`}]; },
  /* piège : caisse immobile, T = F ; puis effort supplémentaire */
  ()=>{ const m=rnd([30,40,50,60]), f=rnd([0.3,0.4,0.5]), N=m*g, Fl=f*N, Fv=Math.round(rnd([0.4,0.5,0.6,0.7])*Fl/5)*5;
    const fig=sBloc({push:1,mass:`m = ${m} kg`,Flab:`F = ${Fv} N`}), ctx=`Caisse de ${m} kg sur sol horizontal, f = ${nf(f)}, g = 9,81 m/s². On la pousse horizontalement avec F = ${Fv} N : elle ne bouge pas.`;
    const mm=mc(`${Fv} N`,[`${nf(Fl,0)} N`,`${nf(N,0)} N`,"0 N"]);
    return [
      {fig,ctx,q:"Que vaut la composante tangentielle ‖T‖ de l'action du sol sur la caisse ?",type:"ch",...mm,
       expl:`La caisse est immobile : PFS horizontal, ${F(`‖T‖ = ‖F‖ = ${Fv} N`)}. f·‖N‖ = ${nf(f)} × ${nf(N,0)} = ${nf(Fl,0)} N est seulement la valeur maximale : on n'écrit pas T = f·N quand le contact adhère.`},
      {fig,ctx:ctx+` ‖T‖ = ${Fv} N ; f·‖N‖ = ${nf(Fl,0)} N.`,q:"Quel effort horizontal supplémentaire ΔF faut-il ajouter pour que la caisse commence à glisser ?",type:"num",ans:Fl-Fv,tolR:0.02,unit:"N",
       expl:`Le glissement commence quand ‖T‖ = f·‖N‖, c'est-à-dire pour F = ${nf(Fl,1)} N. ${F(`ΔF = ${nf(Fl,1)} − ${Fv} = ${s3(Fl-Fv)} N`)}.`}]; },
  /* caisse tirée par une corde inclinée : N diminue, conclusion */
  ()=>{ const v=tirer(()=>{ const m=rnd([40,50,60,80]), f=rnd([0.4,0.5,0.6]), b=rnd([20,25,30,35,40]), Fv=rnd([150,180,200,220,250,280,300]);
      const N=m*g-Fv*Math.sin(rad(b)), H=Fv*Math.cos(rad(b)); return {m,f,b,Fv,N,H,Tl:f*N}; },o=>gap(o.H,o.Tl)>=0.05);
    const {m,f,b,Fv,N,H,Tl}=v, glisse=H>Tl, fig=fx_adh34_caisse({mode:"tire",b,m});
    const ctx=`Caisse de ${m} kg sur sol horizontal, f = ${nf(f)}, g = 9,81 m/s². On la tire avec une corde : F = ${Fv} N, inclinée de β = ${b}° au-dessus de l'horizontale.`;
    return [
      {fig,ctx,q:"La corde soulage la caisse. Écris le PFS en projection verticale et calcule ‖N‖.",type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`Verticalement : ‖N‖ + F·sin β − m·g = 0, donc ${F(`‖N‖ = ${m} × 9,81 − ${Fv} × sin ${b}° = ${s3(N)} N`)}.`},
      {fig,ctx:ctx+` ‖N‖ = ${nf(N,0)} N.`,q:"La caisse démarre-t-elle ? Compare la composante horizontale de F à la limite f·‖N‖.",type:"ch",ch:["Non : F·cos β ≤ f·‖N‖, la caisse reste immobile","Oui : F·cos β > f·‖N‖, la caisse glisse"],ok:glisse?1:0,
       expl:`F·cos β = ${Fv} × cos ${b}° = ${nf(H,0)} N et f·‖N‖ = ${nf(f)} × ${nf(N,0)} = ${nf(Tl,0)} N. `+(glisse?`${nf(H,0)} N > ${nf(Tl,0)} N : le sol ne peut pas équilibrer F·cos β, la caisse glisse.`:`${nf(H,0)} N ≤ ${nf(Tl,0)} N : le sol équilibre F·cos β (‖T‖ = ${nf(H,0)} N), la caisse reste immobile.`)}]; },
  /* tirer ou pousser : question de raisonnement */
  ()=>{ const m=rnd([40,50,60]), Fv=rnd([150,200,250]), b=rnd([25,30,35]), sb=Math.sin(rad(b)), Np=m*g+Fv*sb, Nt=m*g-Fv*sb;
    const mm=mc("En tirant vers le haut, ‖N‖ diminue, donc la limite f·‖N‖ aussi ; en poussant vers le bas, ‖N‖ augmente",["Tirer vers le haut diminue le coefficient f","Pousser vers le bas diminue le poids de la caisse","Aucune différence : seule la composante horizontale F·cos β compte"]);
    return {fig:fx_adh34_caisse({mode:"tire",b,m}),ctx:`Caisse de ${m} kg. Même effort F = ${Fv} N, même angle β = ${b}° : on peut la tirer avec une corde inclinée vers le haut, ou la pousser avec un manche incliné vers le bas.`,
      q:"Pourquoi est-il plus facile de mettre la caisse en mouvement en la tirant qu'en la poussant ?",type:"ch",...mm,
      expl:`PFS vertical : en tirant, ${F(`‖N‖ = m·g − F·sin β = ${nf(Nt,0)} N`)} ; en poussant, ‖N‖ = m·g + F·sin β = ${nf(Np,0)} N. La composante horizontale F·cos β est la même, mais la limite f·‖N‖ est plus petite quand on tire. f ne dépend que des matériaux en contact.`}; },
  /* erreur classique : T = f·N sur une pente */
  ()=>{ const m=rnd([20,30,40,60]), a=rnd([12,15,18]), f=rnd([0.6,0.7,0.8]), N=m*g*Math.cos(rad(a)), Tn=m*g*Math.sin(rad(a));
    const mm=mc(`${nf(Tn,0)} N`,[`${nf(f*N,0)} N`,`${nf(N,0)} N`,`${nf(m*g,0)} N`]);
    return {fig:sPente({th:rad(a),lab:`α = ${a}°`}),ctx:`Robot de ${m} kg immobile sur une rampe d'angle α = ${a}°, roues freinées. f = ${nf(f)} (pneus/sol), g = 9,81 m/s². Un élève écrit ‖T‖ = f·‖N‖ = ${nf(f*N,0)} N.`,
      q:"L'élève se trompe. Quelle est la vraie valeur de ‖T‖, action tangentielle du sol sur le robot ?",type:"ch",...mm,
      expl:`Le robot ne glisse pas : ‖T‖ vient du PFS parallèlement à la pente, ${F(`‖T‖ = m·g·sin α = ${nf(Tn,0)} N`)}. f·‖N‖ = f·m·g·cos α = ${nf(f*N,0)} N est la limite, pas la valeur de T : ${nf(Tn,0)} N < ${nf(f*N,0)} N, le contact adhère avec de la marge.`}; },
  /* pince pilotée par un servomoteur : N par le moment, puis conclusion */
  ()=>{ const v=tirer(()=>{ const C=rnd([0.3,0.4,0.5,0.6]), d=rnd([25,30,40,50]), f=rnd([0.3,0.4,0.5,0.6]), m=rnd([200,300,500,800,1000,1200,1500,2000]);
      const N=C/(d/1000); return {C,d,f,m,N,Tm:2*f*N,P:m/1000*g}; },o=>gap(o.P,o.Tm)>=0.05);
    const {C,d,f,m,N,Tm,P}=v, ok=Tm>=P, fig=fN(fx_adh34_pince({d:true}),[`C = ${nf(C)} N·m`,`d = ${d} mm`,`f = ${nf(f)}`]);
    const ctx=`Pince de robot : chaque mâchoire est actionnée par son propre servomoteur, de couple C = ${nf(C,1)} N·m, au bout d'un bras de longueur d = ${d} mm (N perpendiculaire au bras). f = ${nf(f)} au contact mâchoire/objet. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Écris le moment sur l'axe du servomoteur et calcule l'effort de serrage ‖N‖ de chaque mâchoire.",type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`C = ‖N‖·d, donc ${F(`‖N‖ = C / d = ${nf(C,1)} / ${nf(d/1000,3)} = ${s3(N)} N`)}.`},
      {fig,ctx:ctx+` ‖N‖ = ${nf(N,1)} N.`,q:`La pince peut-elle soulever un objet de masse m = ${m} g sans qu'il glisse ?`,type:"ch",ch:["Oui : 2·f·‖N‖ ≥ m·g","Non : 2·f·‖N‖ < m·g"],ok:ok?0:1,
       expl:`2·f·‖N‖ = 2 × ${nf(f)} × ${nf(N,1)} = ${nf(Tm,1)} N et m·g = ${nf(P,2)} N. `+(ok?"Les deux contacts peuvent équilibrer le poids : l'objet est maintenu.":"Les deux contacts ne peuvent pas équilibrer le poids : l'objet glisse entre les mâchoires.")}]; },
  /* vélo cargo retenu sur une pente par un frein à disque */
  ()=>{ const M=rnd([120,150,180,200]), a=rnd([6,8,10,12]), r=rnd([70,80,90]), f=rnd([0.35,0.4,0.45]);
    const T=M*g*Math.sin(rad(a)), C=T*0.33, N=C/(2*f*r/1000);
    const ctx=`Vélo cargo chargé (M = ${M} kg) à l'arrêt sur une pente d'angle α = ${a}°. Seul le frein arrière est serré ; la roue avant, libre, ne reçoit pas d'effort tangentiel. Rayon des roues R = 330 mm. g = 9,81 m/s².`;
    return [
      {fig:sPente({th:rad(a),lab:`α = ${a}°`}),ctx,q:"Calcule le couple de freinage C_f que le frein doit exercer sur la roue arrière pour maintenir le vélo immobile.",type:"num",ans:C,tolR:0.02,unit:"N·m",
       expl:`PFS sur {vélo}, parallèlement à la pente : ‖T_B‖ = M·g·sin α = ${nf(T,1)} N. Moment sur la roue arrière autour de son axe : ${F(`C_f = ‖T_B‖·R = ${nf(T,1)} × 0,33 = ${s3(C)} N·m`)}.`},
      {fig:fx_adh34_disque({r:`r = ${r} mm`,omega:false}),ctx:ctx+` C_f = ${nf(C,1)} N·m.`,q:`Le frein est à disque : deux plaquettes, rayon moyen r = ${r} mm, f = ${nf(f)}. Calcule l'effort de serrage minimal ‖N_min‖ de chaque plaquette.`,type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`Disque immobile : il faut 2·f·‖N‖·r ≥ C_f. ${F(`‖N_min‖ = C_f / (2·f·r) = ${nf(C,1)} / (2 × ${nf(f)} × ${nf(r/1000,3)}) = ${s3(N)} N`)}.`}]; },
  /* treuil retenu par un frein à sabot et un levier */
  ()=>{ const m=rnd([50,80,100,120]), Rt=rnd([80,100,120]), rf=rnd([200,250,300]), f=rnd([0.3,0.35,0.4,0.45]), a=rnd([100,120,150]), b=rnd([800,1000,1200]);
    const N=m*g*Rt/(f*rf), Fh=N*a/b, fig=fN(fx_adh34_sabot({treuil:true,levier:true}),[`m = ${m} kg`,`R_t = ${Rt} mm`,`r_f = ${rf} mm`,`f = ${nf(f)}`,`a = ${a} mm`,`b = ${nf(b,0)} mm`]);
    const ctx=`Treuil manuel : la charge m = ${m} kg pend au bout d'un câble enroulé sur un tambour de rayon R_t = ${Rt} mm. Un frein à sabot agit sur une jante de rayon r_f = ${rf} mm, f = ${nf(f)}. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Écris le moment sur l'axe du treuil et calcule l'effort normal minimal ‖N_min‖ du sabot sur la jante pour retenir la charge.",type:"num",ans:N,tolR:0.02,unit:"N",
       expl:`Moment sur l'axe : m·g·R_t = ‖T‖·r_f avec ‖T‖ ≤ f·‖N‖. À la limite : ${F(`‖N_min‖ = m·g·R_t / (f·r_f) = ${nf(m*g,1)} × ${nf(Rt/1000,3)} / (${nf(f)} × ${nf(rf/1000,3)}) = ${s3(N)} N`)}.`},
      {fig,ctx:ctx+` ‖N_min‖ = ${nf(N,0)} N.`,q:`Le sabot est porté par un levier articulé en O. Moment en O (celui de T est négligé) : ‖F‖·b = ‖N‖·a, avec a = ${a} mm et b = ${nf(b,0)} mm. Calcule l'effort ‖F‖ à exercer au bout du levier.`,type:"num",ans:Fh,tolR:0.02,unit:"N",
       expl:`${F(`‖F‖ = ‖N‖·a / b = ${nf(N,0)} × ${a} / ${nf(b,0)} = ${s3(Fh)} N`)}. Le levier divise l'effort par b/a = ${nf(b/a,2)}.`}]; },
  /* robot à propulsion arrière sur une rampe */
  ()=>{ const v=tirer(()=>{ const m=rnd([20,30,40]), L0=0.5, b=rnd([0.2,0.25,0.3]), h=rnd([0.15,0.2,0.25]), a=rnd([8,10,12,15,18,20]), f=rnd([0.4,0.5,0.6,0.7]);
      const NB=m*g*((L0-b)*Math.cos(rad(a))+h*Math.sin(rad(a)))/L0, T=m*g*Math.sin(rad(a)); return {m,L0,b,h,a,f,NB,T,Tl:f*NB}; },o=>gap(o.T,o.Tl)>=0.05);
    const {m,b,h,a,f,NB,T,Tl}=v, ok=T<=Tl, fig=fx_adh34_rampe({a,fr:b/0.5,hr:h/0.5});
    const ctx=`Robot de livraison (m = ${m} kg) sur une rampe d'angle α = ${a}°. Roues arrière motrices (contact B), roues avant libres (contact A). L = 500 mm ; G à b = ${nf(b*1000,0)} mm de B parallèlement à la rampe et à h = ${nf(h*1000,0)} mm de la rampe. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Le moment statique en A donne ‖N_B‖ = m·g·[(L − b)·cos α + h·sin α] / L. Calcule ‖N_B‖.",type:"num",ans:NB,tolR:0.02,unit:"N",
       expl:`${F(`‖N_B‖ = ${m} × 9,81 × [${nf(0.5-b,2)} × cos ${a}° + ${nf(h,2)} × sin ${a}°] / 0,5 = ${s3(NB)} N`)}. Sur la pente, la charge se reporte sur l'essieu le plus bas.`},
      {fig,ctx:ctx+` ‖N_B‖ = ${nf(NB,0)} N ; sol : f = ${nf(f)}.`,q:"À vitesse constante (T_A = 0), les roues arrière peuvent-elles faire monter le robot sans patiner ?",type:"ch",ch:["Oui : m·g·sin α ≤ f·‖N_B‖","Non : m·g·sin α > f·‖N_B‖, les roues arrière patinent"],ok:ok?0:1,
       expl:`PFS parallèlement à la rampe : ‖T_B‖ = m·g·sin α = ${nf(T,1)} N. Limite : f·‖N_B‖ = ${nf(f)} × ${nf(NB,0)} = ${nf(Tl,1)} N. `+(ok?"La roue arrière peut fournir l'effort : le robot monte.":"L'effort nécessaire dépasse la limite : les roues arrière patinent, le robot ne monte pas.")}]; },
  /* duel de robots sumo */
  ()=>{ const v=tirer(()=>{ const mk=()=>{ const r={m:rnd([2,2.5,3]),Fa:rnd([0,40,60]),f:rnd([0.7,0.9,1.1])}; r.N=r.m*g+r.Fa; r.T=r.f*r.N; return r; }; return {r1:mk(),r2:mk()}; },o=>gap(o.r1.T,o.r2.T)>=0.05);
    const {r1,r2}=v, w=r1.T>r2.T?1:2, l=3-w;
    const data=table(["","Robot 1","Robot 2"],[["Masse m",`${nf(r1.m,1)} kg`,`${nf(r2.m,1)} kg`],["Aimants F_aimant",`${r1.Fa} N`,`${r2.Fa} N`],["Coefficient f",nf(r1.f,1),nf(r2.f,1)]]);
    return {fig:fx_adh34_sumo({duel:true}),data,ctx:"Deux robots sumo se poussent face à face sur un plateau en acier. Leurs moteurs sont assez puissants pour amener les roues à la limite d'adhérence. Sur chaque robot, toutes les roues sont motrices (même f) ; l'adversaire n'exerce pas d'effort vertical. g = 9,81 m/s².",
      q:"Lequel des deux robots recule ?",type:"ch",ch:["Le robot 1","Le robot 2","Aucun : les deux poussées sont égales (actions réciproques)"],ok:l-1,
      expl:`Toutes les roues étant motrices, chaque robot ne peut recevoir du sol qu'un effort tangentiel total f·‖N‖, avec ‖N‖ = m·g + F_aimant (le report de charge entre ses roues ne change pas cette limite). Robot 1 : ${nf(r1.f,1)} × ${nf(r1.N,1)} = ${nf(r1.T,1)} N. Robot 2 : ${nf(r2.f,1)} × ${nf(r2.N,1)} = ${nf(r2.T,1)} N. Les efforts entre les robots sont égaux et opposés, mais le robot ${l} ne peut pas y résister au-delà de sa limite : ${F(`le robot ${l} recule`)}.`}; },
  /* choix du matériau des roues */
  ()=>{ const TAB=[["PLA lisse",0.25],["TPU",0.55],["Caoutchouc",0.8],["Silicone",1.1]];
    const v=tirer(()=>{ const m=rnd([1.5,2,3,4]), fr=rnd([0.18,0.35,0.45,0.62,0.7,0.9,1]), T=Math.round(fr*m*g); return {m,T,fmin:T/(m*g)}; },o=>TAB.every(([,f])=>gap(o.fmin,f)>=0.05));
    const {m,T,fmin}=v, okM=TAB.filter(([,f])=>f>=fmin), k=okM.length;
    const data=table(["Bande de roulement","f sur le plateau"],TAB.map(([n,f])=>[n,nf(f,2)]));
    return {fig:sRoue({mode:"motrice"}),data,ctx:`Robot pousseur de masse m = ${nf(m,1)} kg, quatre roues motrices, sol horizontal. Il doit exercer une poussée de ${T} N à vitesse constante. g = 9,81 m/s².`,
      q:"Quels matériaux de bande de roulement permettent d'exercer cette poussée sans patiner ?",type:"ch",ch:["Les quatre matériaux","TPU, caoutchouc et silicone","Caoutchouc et silicone seulement","Silicone seulement"],ok:4-k,
      expl:`Toutes les roues sont motrices : T_max = f·(somme des N) = f·m·g. Il faut ${F(`f ≥ f_min = ${T} / (${nf(m,1)} × 9,81) = ${nfd(fmin,2)}`)}. Conviennent : ${okM.map(x=>`${x[0]} (${nf(x[1],2)})`).join(", ")}.`}; },
  /* vélo : couple maximal sans patinage */
  ()=>{ const m=rnd([85,90,100,110]), D1=rnd([380,400,420,450]), sf=rnd([{f:0.4,s:"route mouillée"},{f:0.3,s:"gravillons"},{f:0.6,s:"route humide"}]);
    const NB=m*g*(1070-D1)/1070, C=sf.f*NB*0.349;
    return {fig:sVelo({D1}),ctx:`Vélo + cycliste : m = ${m} kg, g = 9,81 m/s². Roue arrière motrice (contact B), rayon R = 349 mm. Sur ${sf.s}, f = ${nf(sf.f)}. Modèle statique : report de charge et inertie de la roue négligés.`,
      q:"Calcule le couple maximal C_max que le cycliste peut appliquer sur la roue arrière sans la faire patiner.",type:"num",ans:C,tolR:0.02,unit:"N·m",
      expl:`1) Moment statique en A : ‖N_B‖ = m·g·(1 070 − ${D1}) / 1 070 = ${nf(NB,0)} N. 2) Limite : T_lim = f·‖N_B‖ = ${nf(sf.f*NB,0)} N. 3) Roue : C = T·R, donc ${F(`C_max = f·‖N_B‖·R = ${nf(sf.f*NB,0)} × 0,349 = ${s3(C)} N·m`)}.`}; }
];

/* ===================================================================
   SÉRIE 4 — Freinage et report de charge (PFD)
   =================================================================== */
const TROT="Trottinette + utilisateur : M = 89,2 kg, g = 9,81 m/s². Cotes en mm.";
const S4_1=[
  /* trottinette : effort total, puis part de la roue avant (repris) */
  ()=>{ const M=89.2, a=rnd([2,2.5,3,3.5,4,4.5]), k=rnd([0.75,0.8,0.86]), Tt=M*a, TA=k*Tt, fig=sTrott();
    const ctx=`Trottinette + utilisateur : M = 89,2 kg. Freinage en ligne droite, décélération |a| = ${nf(a)} m/s². Résistances à l'avancement (air, roulement) négligées. Le frein avant assure ${nf(k*100,0)} % de l'effort de freinage.`;
    return [
      {fig,ctx,q:"Théorème de la résultante dynamique, projection horizontale : calcule l'effort total de freinage au sol ‖T_A‖ + ‖T_B‖.",type:"num",ans:Tt,tolR:0.02,unit:"N",
       expl:`Résistances à l'avancement négligées : seuls les efforts tangentiels du sol sont horizontaux, donc ${F(`‖T_A‖ + ‖T_B‖ = M·|a| = 89,2 × ${nf(a)} = ${s3(Tt)} N`)}.`},
      {fig,ctx:ctx+` ‖T_A‖ + ‖T_B‖ = ${nf(Tt,0)} N.`,q:"Calcule l'effort de freinage ‖T_A‖ sur la roue avant.",type:"num",ans:TA,tolR:0.02,unit:"N",
       expl:`${F(`‖T_A‖ = ${nf(k,2)} × ${nf(Tt,0)} = ${s3(TA)} N`)}.`}]; },
  /* décélération maximale |a| = f·g (repris) */
  ()=>{ const sf=rnd([...SOLS,{f:0.1,s:"route verglacée"}]), a=sf.f*g;
    return {fig:sVoiture(),ctx:"Voiture freinant avec ABS : les quatre roues restent à la limite du glissement. Traînée de l'air négligée. g = 9,81 m/s².",
      q:`Sur ${sf.s} (f = ${nf(sf.f)}), calcule la décélération maximale |a|.`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
      expl:`À la limite : ‖T_avant‖ + ‖T_arrière‖ = f·(‖N_avant‖ + ‖N_arrière‖) = f·m·g. Le TRD donne m·|a| = f·m·g, d'où ${F(`|a| = f·g = ${nf(sf.f)} × 9,81 = ${s3(a)} m/s²`)}. La masse se simplifie.`}; },
  /* distance de freinage, décélération donnée */
  ()=>{ const v=rnd([30,50,70,90,110,130]), a=rnd([4,5,6,7,8]), vs=v/3.6, d=vs*vs/(2*a);
    return {fig:fN(sVoiture(),[`v = ${v} km/h`,`|a| = ${a} m/s²`]),ctx:`Une voiture roule à ${v} km/h et freine avec une décélération constante |a| = ${a} m/s² jusqu'à l'arrêt.`,
      q:"Convertis la vitesse en m/s, puis calcule la distance de freinage d = v² / (2·|a|).",type:"num",ans:d,tolR:0.02,unit:"m",
      expl:`v = ${v} / 3,6 = ${nf(vs,2)} m/s. ${F(`d = ${nf(vs,2)}² / (2 × ${a}) = ${s3(d)} m`)}.`}; },
  /* distance de réaction */
  ()=>{ const v=rnd([30,50,80,90,110,130]), tr=rnd([0.8,1,1.2,1.5,2]), vs=v/3.6, dr=vs*tr;
    return {fig:fN(fx_adh34_stop({}),[`v = ${v} km/h`,`t_r = ${nf(tr,1)} s`]),ctx:`Un conducteur roule à ${v} km/h. Entre le moment où il perçoit le danger et le début du freinage, il s'écoule le temps de réaction t_r = ${nf(tr,1)} s.`,
      q:"Calcule la distance de réaction d_r parcourue à vitesse constante pendant t_r.",type:"num",ans:dr,tolR:0.02,unit:"m",
      expl:`v = ${v} / 3,6 = ${nf(vs,2)} m/s. ${F(`d_r = v·t_r = ${nf(vs,2)} × ${nf(tr,1)} = ${s3(dr)} m`)}. Pendant ce temps, rien ne freine le véhicule.`}; },
  /* question de cours : sens du report de charge */
  ()=>{ const s=rnd([{n:"une trottinette",f:()=>sTrott()},{n:"une voiture",f:()=>sVoiture()},{n:"un vélo",f:()=>sVelo({D1:420})}]);
    const m=mc("Vers l'avant : ‖N_avant‖ augmente et ‖N_arrière‖ diminue",["Vers l'arrière : ‖N_arrière‖ augmente et ‖N_avant‖ diminue","Elle ne change pas : les efforts normaux restent ceux de l'arrêt","Vers l'avant, et la somme ‖N_avant‖ + ‖N_arrière‖ augmente"]);
    return {fig:s.f(),ctx:`On freine fort avec ${s.n} sur une route horizontale.`,q:"Pendant le freinage, comment se répartit la charge sur les roues (report de charge) ?",type:"ch",...m,
      expl:`Les efforts de freinage agissent au sol, sous G. Le théorème du moment dynamique en G montre qu'ils font « piquer » le véhicule vers l'avant : ${F("‖N_avant‖ augmente, ‖N_arrière‖ diminue")}. La somme reste égale à m·g (pas de mouvement vertical).`}; },
  /* influence de la vitesse */
  ()=>{ const k=rnd([2,3]), v1=k===2?rnd([30,40,50,60]):rnd([30,40]);
    const m=mc(`Multipliée par ${k*k}`,[`Multipliée par ${k}`,`Multipliée par ${k*k*k}`,"Inchangée : |a| = f·g ne dépend pas de v"]);
    return {fig:fN(sVoiture(),[`v : ${v1} km/h → ${k*v1} km/h`]),ctx:`Même voiture, même route (|a| = f·g identique). On passe de ${v1} km/h à ${k*v1} km/h.`,
      q:"Que devient la distance de freinage quand la vitesse augmente ainsi ?",type:"ch",...m,
      expl:`${F("d = v² / (2·|a|)")} : la distance est proportionnelle au carré de la vitesse. Vitesse × ${k} ⇒ distance × ${k}² = ${k*k}.`}; },
  /* influence de f (repris) */
  ()=>{ const k=rnd([2,3]), txt=k===2?"deux":"trois";
    const m=mc(`Elle est multipliée par ${k}`,[`Elle est divisée par ${k}`,`Elle est multipliée par ${k*k}`,"Elle ne change pas"]);
    return {fig:sVoiture(),ctx:"Freinage avec ABS : |a| = f·g.",q:`Sur une route où f est ${txt} fois plus petit, que devient la distance de freinage (même vitesse) ?`,type:"ch",...m,
      expl:`|a| = f·g est divisée par ${k} et ${F("d = v² / (2·|a|)")} : la distance est multipliée par ${k}.`}; },
  /* décélération à partir de l'effort de freinage */
  ()=>{ const s=rnd([{n:"Un vélo avec son cycliste",M:95,T:[300,380,450,520],f:()=>sVelo({D1:420})},{n:"Une voiture",M:1300,T:[5200,6500,7800,9100],f:()=>sVoiture()},{n:"Un kart avec son pilote",M:160,T:[640,800,960,1120],f:()=>fx_adh34_axles({kind:"kart",fr:0.42,acc:"frein"})}]);
    const T=rnd(s.T), a=T/s.M;
    return {fig:fN(s.f(),[`M = ${nf(s.M,0)} kg`,`‖T‖ = ${nf(T,0)} N`]),ctx:`${s.n} (M = ${nf(s.M,0)} kg) freine en ligne droite sur route horizontale. Air négligé.`,
      q:`Le sol exerce sur l'ensemble un effort de freinage total ‖T‖ = ${nf(T,0)} N. Avec le théorème de la résultante dynamique, calcule la décélération |a|.`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
      expl:`Projection horizontale : M·|a| = ‖T‖, donc ${F(`|a| = ‖T‖ / M = ${nf(T,0)} / ${nf(s.M,0)} = ${s3(a)} m/s²`)}.`}; },
  /* report de charge ΔN (formule donnée) */
  ()=>{ const m=rnd([1100,1300,1500]), h=rnd([0.5,0.55,0.6]), L0=rnd([2.5,2.6,2.7]), a=rnd([4,6,8]), dN=m*h*a/L0;
    return {fig:fx_adh34_axles({kind:"voiture",fr:0.55,hr:h/L0,cotes:[[0,1,1,`L = ${nf(L0,2)} m`]],h:`h = ${nf(h,2)} m`,acc:"frein"}),ctx:`Voiture de masse m = ${nf(m,0)} kg, empattement L = ${nf(L0,2)} m, centre de gravité à h = ${nf(h,2)} m du sol. Décélération |a| = ${a} m/s².`,
      q:"Le report de charge sur l'essieu avant vaut ΔN = m·h·|a| / L. Calcule ΔN.",type:"num",ans:dN,tolR:0.02,unit:"N",
      expl:`${F(`ΔN = ${nf(m,0)} × ${nf(h,2)} × ${a} / ${nf(L0,2)} = ${s3(dN)} N`)}. L'essieu avant gagne ΔN, l'essieu arrière perd ΔN. Plus G est haut et plus on freine fort, plus le report est grand.`}; },
  /* rapport T/N à la roue avant, puis conclusion */
  ()=>{ const v=tirer(()=>{ const T=rnd([250,300,350,400,450,500]), N=rnd([700,800,900,1000]), f=rnd([0.3,0.4,0.6,0.8]); return {T,N,f,r:T/N}; },o=>gap(o.r,o.f)>=0.05);
    const {T,N,f,r}=v, glisse=r>f, fig=sVelo({D1:420});
    const ctx=`Vélo en freinage d'urgence. Au contact de la roue avant : ‖T_A‖ = ${T} N et ‖N_A‖ = ${nf(N,0)} N.`;
    return [
      {fig,ctx,q:"Calcule le rapport ‖T_A‖ / ‖N_A‖ pour la roue avant.",type:"num",ans:r,tolA:0.006,unit:"",expl:`${F(`‖T_A‖/‖N_A‖ = ${T} / ${nf(N,0)} = ${s3(r)}`)}.`},
      {fig,ctx:ctx+` ‖T_A‖/‖N_A‖ = ${nfd(r,3)}.`,q:`Avec f = ${nf(f)}, la roue avant se bloque-t-elle ?`,type:"ch",ch:["Non : ‖T_A‖/‖N_A‖ < f, elle roule sans glisser","Oui : ‖T_A‖/‖N_A‖ > f, elle se bloque et glisse"],ok:glisse?1:0,
       expl:glisse?`${nfd(r,3)} > ${nf(f)} : il faudrait ‖T_A‖ > f·‖N_A‖, c'est impossible. La roue se bloque : il faut freiner moins fort.`:`${nfd(r,3)} < ${nf(f)} : ‖T_A‖ ≤ f·‖N_A‖, la roue adhère.`}]; },
  /* durée du freinage */
  ()=>{ const v=rnd([30,50,70,90,110]), a=rnd([3,4,5,6,7,8]), vs=v/3.6, t=vs/a;
    return {fig:fN(sVoiture(),[`v = ${v} km/h`,`|a| = ${a} m/s²`]),ctx:`Voiture à ${v} km/h freinant jusqu'à l'arrêt avec une décélération constante |a| = ${a} m/s².`,
      q:"Calcule la durée t_f du freinage.",type:"num",ans:t,tolR:0.02,unit:"s",
      expl:`Mouvement uniformément décéléré : v = |a|·t_f. v = ${v} / 3,6 = ${nf(vs,2)} m/s, donc ${F(`t_f = v / |a| = ${nf(vs,2)} / ${a} = ${s3(t)} s`)}.`}; },
  /* TRD vertical : N_B = P − N_A */
  ()=>{ const M=89.2, P=M*g, a=rnd([2,2.5,3,3.5,4]), NA=Math.round((P*0.42+M*0.9*a)/0.81), NB=P-NA;
    return {fig:sTrott(),ctx:`${TROT} Freinage avec |a| = ${nf(a)} m/s² : on a trouvé ‖N_A‖ = ${nf(NA,0)} N sur la roue avant.`,
      q:"Pas de mouvement vertical : écris le théorème de la résultante dynamique en projection verticale et calcule ‖N_B‖.",type:"num",ans:NB,tolR:0.02,unit:"N",
      expl:`Verticalement, l'accélération est nulle : ‖N_A‖ + ‖N_B‖ − M·g = 0. ${F(`‖N_B‖ = ${nf(P,1)} − ${nf(NA,0)} = ${s3(NB)} N`)}. À l'arrêt, on aurait ‖N_B‖ = P·l1/(l1 + l2) = ${nf(P*0.39/0.81,0)} N : la roue arrière est délestée.`}; }
];

const S4_2=[
  /* trottinette : N_A avec report de charge (repris) */
  ()=>{ const M=89.2, P=M*g, a=rnd([2,2.5,3,3.5,4,4.5]), NA=(P*0.42+M*0.9*a)/0.81, NA0=P*0.42/0.81;
    return {fig:sTrott(),ctx:`${TROT} Freinage en ligne droite, |a| = ${nf(a)} m/s².`,
      q:"Le théorème du moment dynamique en G donne ‖N_A‖ = (P·l2 + M·h·|a|) / (l1 + l2). Calcule ‖N_A‖.",type:"num",ans:NA,tolR:0.02,unit:"N",
      expl:`${F(`‖N_A‖ = (${nf(P,1)} × 0,42 + 89,2 × 0,9 × ${nf(a)}) / 0,81 = ${s3(NA)} N`)}. À l'arrêt, ‖N_A‖ = P·l2/(l1 + l2) = ${nf(NA0,0)} N : le freinage reporte ${nf(NA-NA0,0)} N sur la roue avant.`}; },
  /* voiture ABS : distance de freinage minimale (repris) */
  ()=>{ const sf=rnd(SOLS), v=rnd([30,50,70,90]), a=sf.f*g, vs=v/3.6, d=vs*vs/(2*a);
    return {fig:fN(sVoiture(),[`v = ${v} km/h`,`${sf.s} : f = ${nf(sf.f)}`]),ctx:`Voiture freinant avec ABS (roues à la limite du glissement), sur ${sf.s} : f = ${nf(sf.f)}. g = 9,81 m/s².`,
      q:`La voiture roule à ${v} km/h. Calcule sa distance de freinage minimale.`,type:"num",ans:d,tolR:0.03,unit:"m",
      expl:`1) TRD : |a| = f·g = ${nf(a,2)} m/s². 2) v = ${v} / 3,6 = ${nf(vs,2)} m/s. 3) ${F(`d = v² / (2·|a|) = ${nf(vs,2)}² / (2 × ${nf(a,2)}) = ${s3(d)} m`)}.`}; },
  /* distance d'arrêt totale */
  ()=>{ const sf=rnd(SOLS), v=rnd([50,70,90,110,130]), tr=rnd([1,1.5,2]), vs=v/3.6, dr=vs*tr, df=vs*vs/(2*sf.f*g), d=dr+df;
    return {fig:fN(fx_adh34_stop({}),[`v = ${v} km/h`,`f = ${nf(sf.f)}`,`t_r = ${nf(tr,1)} s`]),ctx:`Voiture à ${v} km/h sur ${sf.s} (f = ${nf(sf.f)}), freinage ABS. Temps de réaction du conducteur : t_r = ${nf(tr,1)} s. g = 9,81 m/s².`,
      q:"Calcule la distance d'arrêt totale : distance de réaction + distance de freinage.",type:"num",ans:d,tolR:0.02,unit:"m",
      expl:`v = ${nf(vs,2)} m/s. d_r = v·t_r = ${nf(dr,1)} m. d_f = v² / (2·f·g) = ${nf(df,1)} m. ${F(`d = ${nf(dr,1)} + ${nf(df,1)} = ${s3(d)} m`)}.`}; },
  /* lecture d'un graphe v(t) : décélération, puis effort de freinage */
  ()=>{ const M=rnd([40,60,80,120]), v=rnd([1,1.2,1.5,2]), t1=rnd([1,1.5,2]), t2=t1+rnd([2,3,4]), t3=t2+rnd([0.5,1,1.5]), a=v/(t3-t2), T=M*a;
    const fig=sTrap({v,t1,t2,t3}), ctx=`Robot de livraison (M = ${M} kg) en ligne droite sur sol horizontal ; résistances à l'avancement négligées. Le graphe donne sa vitesse mesurée v(t).`;
    return [
      {fig,ctx,q:"Lis la phase de freinage sur le graphe et calcule la décélération |a|.",type:"num",ans:a,tolR:0.02,unit:"m/s²",
       expl:`Freinage entre t = ${nf(t2,1)} s et t = ${nf(t3,1)} s : ${F(`|a| = Δv / Δt = ${nf(v,2)} / ${nf(t3-t2,1)} = ${s3(a)} m/s²`)}.`},
      {fig,ctx:ctx+` |a| = ${nf(a,2)} m/s².`,q:"Calcule l'effort total de freinage que le sol exerce sur les roues pendant cette phase.",type:"num",ans:T,tolR:0.02,unit:"N",
       expl:`TRD horizontal, résistances à l'avancement négligées : ${F(`‖T‖ = M·|a| = ${M} × ${nf(a,2)} = ${s3(T)} N`)}.`}]; },
  /* influence de f : distance sur route glissante */
  ()=>{ const v=rnd([50,70,90]), f1=rnd([0.8,0.9]), s2=rnd([{f:0.5,s:"route mouillée"},{f:0.4,s:"route très mouillée"},{f:0.3,s:"neige tassée"},{f:0.1,s:"verglas"}]);
    const d1=Math.round(Math.pow(v/3.6,2)/(2*f1*g)), d2=d1*f1/s2.f;
    return {fig:fN(fx_adh34_stop({df:`d = ?`}),[`v = ${v} km/h`,`route sèche (f = ${nf(f1)}) : d1 = ${d1} m`,`${s2.s} : f = ${nf(s2.f)}`]),ctx:`Sur route sèche (f = ${nf(f1)}), une voiture lancée à ${v} km/h s'arrête en d1 = ${d1} m (freinage seul, ABS).`,
      q:`Calcule sa distance de freinage sur ${s2.s} (f = ${nf(s2.f)}), à la même vitesse.`,type:"num",ans:d2,tolR:0.02,unit:"m",
      expl:`d = v² / (2·f·g) : à vitesse égale, d est inversement proportionnelle à f. ${F(`d2 = d1 × f1 / f2 = ${d1} × ${nf(f1)} / ${nf(s2.f)} = ${s3(d2)} m`)}.`}; },
  /* influence de v : distance à une autre vitesse */
  ()=>{ const v1=rnd([30,40,50]), v2=v1+rnd([10,20,30,40]), f=rnd([0.7,0.8]), d1=Math.round(Math.pow(v1/3.6,2)/(2*f*g)*10)/10, d2=d1*Math.pow(v2/v1,2);
    return {fig:fN(sVoiture(),[`à ${v1} km/h : d1 = ${nf(d1,1)} m`,`à ${v2} km/h : d2 = ?`]),ctx:`Sur une route donnée, une voiture lancée à ${v1} km/h s'arrête en d1 = ${nf(d1,1)} m (freinage seul, même décélération à toute vitesse).`,
      q:`Calcule sa distance de freinage si elle roule à ${v2} km/h sur la même route.`,type:"num",ans:d2,tolR:0.02,unit:"m",
      expl:`d = v² / (2·|a|) avec |a| inchangée : ${F(`d2 = d1 × (v2 / v1)² = ${nf(d1,1)} × (${v2} / ${v1})² = ${s3(d2)} m`)}.`}; },
  /* voiture : délestage de l'essieu arrière */
  ()=>{ const m=rnd([1100,1250,1400]), L0=rnd([2.5,2.6,2.7]), lav=rnd([1,1.1,1.2]), h=rnd([0.5,0.55,0.6]), a=rnd([5,6,7,8]);
    const N0=m*g*lav/L0, NAR=(m*g*lav-m*h*a)/L0, pc=(N0-NAR)/N0*100, u=(L0-lav)/L0;
    const fig=fx_adh34_axles({kind:"voiture",fr:u,hr:h/L0,cotes:[[0,u,1,`l_AR = ${nf(L0-lav,2)} m`],[u,1,1,`l_AV = ${nf(lav,2)} m`]],h:`h = ${nf(h,2)} m`,acc:"frein"});
    const ctx=`Voiture : m = ${nf(m,0)} kg, empattement L = ${nf(L0,2)} m, G à l_AV = ${nf(lav,2)} m de l'essieu avant et à h = ${nf(h,2)} m du sol. Freinage |a| = ${a} m/s². g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Pendant le freinage, ‖N_AR‖ = m·(g·l_AV − h·|a|) / L. Calcule l'effort normal ‖N_AR‖ sur l'essieu arrière.",type:"num",ans:NAR,tolR:0.02,unit:"N",
       expl:`${F(`‖N_AR‖ = ${nf(m,0)} × (9,81 × ${nf(lav,2)} − ${nf(h,2)} × ${a}) / ${nf(L0,2)} = ${s3(NAR)} N`)}.`},
      {fig,ctx:ctx+` À l'arrêt, ‖N_AR0‖ = m·g·l_AV / L = ${nf(N0,0)} N ; au freinage, ‖N_AR‖ = ${nf(NAR,0)} N.`,q:"De quel pourcentage l'effort normal sur l'essieu arrière diminue-t-il (référence : la valeur à l'arrêt) ?",type:"num",ans:pc,tolR:0.02,tolA:0.3,unit:"%",
       expl:`${F(`(${nf(N0,0)} − ${nf(NAR,0)}) / ${nf(N0,0)} × 100 = ${s3(pc)} %`)}. C'est le délestage de l'arrière : ses roues se bloquent plus facilement, d'où des freins arrière moins puissants.`}]; },
  /* vitesse maximale pour s'arrêter sur une distance donnée */
  ()=>{ const sf=rnd(SOLS), D=rnd([20,25,30,40,50]), vs=Math.sqrt(2*sf.f*g*D), v=vs*3.6;
    return {fig:fx_adh34_stop({df:`D = ${D} m`}),ctx:`Freinage ABS sur ${sf.s} (f = ${nf(sf.f)}). On ne compte ici que la distance de freinage. g = 9,81 m/s².`,
      q:`Quelle vitesse maximale, en km/h, permet de s'arrêter sur une distance de freinage D = ${D} m ?`,type:"num",ans:v,tolR:0.02,unit:"km/h",
      expl:`D = v² / (2·f·g), donc v = √(2·f·g·D) = √(2 × ${nf(sf.f)} × 9,81 × ${D}) = ${nf(vs,2)} m/s, soit ${F(`v = ${nf(vs,2)} × 3,6 = ${s3(v)} km/h`)}.`}; },
  /* propulsion arrière : accélération maximale sans report de charge */
  ()=>{ const s=rnd([{n:"Kart électrique + pilote",m:rnd([150,160,170]),L:1.05,lav:rnd([0.6,0.63,0.66]),k:"kart"},{n:"Robot de course",m:rnd([3,4,5]),L:0.25,lav:rnd([0.14,0.15,0.16]),k:"robot"}]), f=rnd([0.6,0.7,0.8,0.9]);
    const NB=s.m*g*s.lav/s.L, a=f*NB/s.m, u=(s.L-s.lav)/s.L;
    const fig=fx_adh34_axles({kind:s.k,fr:u,cotes:[[0,u,1,`l_AR = ${nf((s.L-s.lav)*1000,0)} mm`],[u,1,1,`l_AV = ${nf(s.lav*1000,0)} mm`]]});
    const ctx=`${s.n} : m = ${nf(s.m,0)} kg, roues motrices à l'arrière (contact B), empattement L = ${nf(s.L*1000,0)} mm. f = ${nf(f)}. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Moment statique au contact avant A : calcule l'effort normal ‖N_B‖ sur les roues arrière motrices (véhicule à l'arrêt).",type:"num",ans:NB,tolR:0.02,unit:"N",
       expl:`En A : ‖N_B‖ × L − m·g × l_AV = 0, donc ${F(`‖N_B‖ = m·g·l_AV / L = ${nf(s.m*g,1)} × ${nf(s.lav*1000,0)} / ${nf(s.L*1000,0)} = ${s3(NB)} N`)}.`},
      {fig,ctx:ctx+` ‖N_B‖ = ${nf(NB,1)} N.`,q:"En négligeant le report de charge, calcule l'accélération maximale au démarrage sans patinage.",type:"num",ans:a,tolR:0.02,unit:"m/s²",
       expl:`TRD horizontal : m·a = ‖T_B‖ ≤ f·‖N_B‖. ${F(`a_max = f·‖N_B‖ / m = ${nf(f)} × ${nf(NB,1)} / ${nf(s.m,0)} = ${s3(a)} m/s²`)}. En réalité, le report de charge vers l'arrière augmente un peu N_B.`}]; },
  /* distance de freinage à partir de l'effort de freinage */
  ()=>{ const s=rnd([{n:"Un kart avec son pilote",M:160,T:[800,960,1120],v:[40,50,60],f:()=>fx_adh34_axles({kind:"kart",fr:0.42,acc:"frein"})},{n:"Une voiturette",M:450,T:[1800,2250,2700],v:[30,40,45],f:()=>sVoiture()},{n:"Un vélo avec son cycliste",M:95,T:[380,475,570],v:[20,25,30],f:()=>sVelo({D1:420})}]);
    const T=rnd(s.T), v=rnd(s.v), a=T/s.M, vs=v/3.6, d=vs*vs/(2*a);
    return {fig:fN(s.f(),[`M = ${s.M} kg`,`v = ${v} km/h`,`‖T‖ = ${nf(T,0)} N`]),ctx:`${s.n} (M = ${s.M} kg) roule à ${v} km/h. Au freinage, le sol exerce un effort de freinage total constant ‖T‖ = ${nf(T,0)} N. Air négligé.`,
      q:"Calcule la distance de freinage jusqu'à l'arrêt.",type:"num",ans:d,tolR:0.02,unit:"m",
      expl:`1) TRD : |a| = ‖T‖ / M = ${nf(T,0)} / ${s.M} = ${nf(a,2)} m/s². 2) v = ${v} / 3,6 = ${nf(vs,2)} m/s. 3) ${F(`d = v² / (2·|a|) = ${s3(d)} m`)}.`}; },
  /* freinage en descente */
  ()=>{ const f=rnd([0.5,0.7,0.9]), a=rnd([4,6,8,10]), am=g*(f*Math.cos(rad(a))-Math.sin(rad(a)));
    return {fig:sPente({th:rad(a),lab:`α = ${a}°`}),ctx:`Voiture freinant avec ABS dans une descente d'angle α = ${a}°, f = ${nf(f)}. g = 9,81 m/s².`,
      q:"Le TRD, projeté sur la pente et sur sa normale, donne |a|max = g·(f·cos α − sin α). Calcule |a|max.",type:"num",ans:am,tolR:0.02,unit:"m/s²",
      expl:`${F(`|a|max = 9,81 × (${nf(f)} × cos ${a}° − sin ${a}°) = ${s3(am)} m/s²`)}. Sur route plate, on aurait f·g = ${nf(f*g,2)} m/s² : en descente, le poids entraîne le véhicule vers l'avant et la distance de freinage augmente.`}; }
];

const S4_3=[
  /* trottinette : rapport T_A/N_A calculé, puis conclusion (repris) */
  ()=>{ const M=89.2, P=M*g; const v=tirer(()=>{ const a=rnd([2,2.5,3,3.5,4,4.5]), wet=rnd([{f:0.4,s:"asphalte mouillé"},{f:0.3,s:"sol boueux"}]);
      const TA=0.86*M*a, NA=(P*0.42+M*0.9*a)/0.81; return {a,wet,TA,NA,r:TA/NA}; },o=>gap(o.r,o.wet.f)>=0.03&&gap(o.r,0.8)>=0.03);
    const {a,wet,TA,NA,r}=v, fig=sTrott(), st=r<wet.f?0:r<0.8?1:2;
    const ctx=`${TROT} Freinage |a| = ${nf(a)} m/s² ; le frein avant assure 86 % de l'effort de freinage. Report de charge : ‖N_A‖ = (P·l2 + M·h·|a|) / (l1 + l2).`;
    return [
      {fig,ctx,q:"Calcule ‖T_A‖ puis ‖N_A‖, et déduis le rapport ‖T_A‖ / ‖N_A‖ à la roue avant.",type:"num",ans:r,tolA:0.006,unit:"",
       expl:`‖T_A‖ = 0,86 × 89,2 × ${nf(a)} = ${nf(TA,0)} N. ‖N_A‖ = (${nf(P,1)} × 0,42 + 89,2 × 0,9 × ${nf(a)}) / 0,81 = ${nf(NA,0)} N. ${F(`‖T_A‖/‖N_A‖ = ${s3(r)}`)}.`},
      {fig,ctx:`‖T_A‖/‖N_A‖ = ${nfd(r,3)}.`,q:`Conclure avec f = 0,8 sur route sèche et f = ${nf(wet.f)} sur ${wet.s}.`,type:"ch",
       ch:["La roue avant adhère dans les deux cas",`Elle adhère sur route sèche mais glisse sur ${wet.s}`,"Elle glisse dans les deux cas"],ok:st,
       expl:`Condition d'adhérence : ‖T_A‖/‖N_A‖ ≤ f. ${nfd(r,3)} `+(st===0?`< ${nf(wet.f)} < 0,8 : la roue adhère partout.`:st===1?`< 0,8 mais > ${nf(wet.f)} : la roue avant se bloque sur ${wet.s}, il faut freiner moins fort.`:"> 0,8 : glissement partout.")}]; },
  /* pourquoi freiner surtout à l'avant (repris) */
  ()=>{ const M=89.2, P=M*g, a=rnd([2.5,3,3.5,4]), NA=(P*0.42+M*0.9*a)/0.81, NA0=P*0.42/0.81, NB=P-NA, NB0=P-NA0;
    const m2=mc("Le report de charge augmente ‖N_A‖, donc la limite f·‖N_A‖",["La roue avant est plus grande","Le coefficient f est plus grand à l'avant","La roue arrière quitte toujours le sol"]);
    return {fig:sTrott(),ctx:`Trottinette freinée à |a| = ${nf(a)} m/s² : ‖N_A‖ passe de ${nf(NA0,0)} N (arrêt) à ${nf(NA,0)} N, et ‖N_B‖ de ${nf(NB0,0)} N à ${nf(NB,0)} N.`,
      q:"Pourquoi confie-t-on l'essentiel du freinage à la roue avant ?",type:"ch",...m2,
      expl:`Au freinage, la charge se reporte vers l'avant. L'effort de freinage maximal f·‖N_A‖ augmente, alors que la roue arrière, délestée (‖N_B‖ = ${nf(NB,0)} N), se bloquerait vite.`}; },
  /* basculement ou glissement */
  ()=>{ const S=[{n:"La trottinette",l1:0.39,l2:0.42,h:0.9,f:()=>sTrott()},{n:"Le vélo",l1:0.65,l2:0.42,h:1.05,f:()=>sVelo({D1:420})},
      {n:"La voiture",l1:1.15,l2:1.45,h:0.55,f:()=>fx_adh34_axles({kind:"voiture",fr:1.45/2.6,hr:0.55/2.6,cotes:[[0,1.45/2.6,1,"l2 = 1,45 m"],[1.45/2.6,1,1,"l1 = 1,15 m"]],h:"h = 0,55 m",acc:"frein"})},
      {n:"Le robot mobile haut",l1:0.12,l2:0.12,h:0.35,f:()=>fx_adh34_axles({kind:"robot",fr:0.5,hr:0.35/0.24,cotes:[[0,0.5,1,"l2 = 120 mm"],[0.5,1,1,"l1 = 120 mm"]],h:"h = 350 mm",acc:"frein"})}];
    const {s,f}=tirer(()=>({s:rnd(S),f:rnd([0.3,0.4,0.5,0.6,0.8,0.9])}),o=>gap(o.f,o.s.l1/o.s.h)>=0.05);
    const ab=g*s.l1/s.h, afg=f*g, bascule=ab<afg;
    const ctx=`${s.n} freine de plus en plus fort sur sol horizontal. l1 = ${nf(s.l1,2)} m (de G au contact avant A), l2 = ${nf(s.l2,2)} m (de G au contact arrière B), h = ${nf(s.h,2)} m. g = 9,81 m/s².`;
    return [
      {fig:s.f(),ctx,q:"La roue arrière décolle quand ‖N_B‖ = (P·l1 − M·h·|a|) / (l1 + l2) s'annule. Calcule la décélération |a_b| qui provoque le basculement vers l'avant.",type:"num",ans:ab,tolR:0.02,unit:"m/s²",
       expl:`‖N_B‖ = 0 ⇔ P·l1 = M·h·|a|, avec P = M·g : ${F(`|a_b| = g·l1 / h = 9,81 × ${nf(s.l1,2)} / ${nf(s.h,2)} = ${s3(ab)} m/s²`)}.`},
      {fig:s.f(),ctx:ctx+` |a_b| = ${nf(ab,2)} m/s².`,q:`Sur ce sol, f = ${nf(f)} : l'adhérence limite la décélération à f·g. En freinant de plus en plus fort, que se passe-t-il en premier ?`,type:"ch",
       ch:["Le véhicule bascule vers l'avant (la roue arrière décolle)","Les roues glissent (blocage) avant tout basculement"],ok:bascule?0:1,
       expl:`f·g = ${nf(f)} × 9,81 = ${nf(afg,2)} m/s² et |a_b| = ${nf(ab,2)} m/s². `+(bascule?`|a_b| < f·g : la décélération de basculement est atteinte avant la limite d'adhérence, ${F("le véhicule bascule")}. Il faut doser le frein avant.`:`f·g < |a_b| : la limite d'adhérence est atteinte avant le basculement, ${F("les roues glissent")}.`)}]; },
  /* propulsion ou traction : accélération maximale avec report de charge */
  ()=>{ const v=tirer(()=>{ const L0=rnd([2.4,2.5,2.6,2.7]), q=rnd([0.4,0.45,0.5,0.55]), h=rnd([0.5,0.55,0.6]), f=rnd([0.5,0.7,0.9]);
      const lav=Math.round(q*L0*100)/100, lar=L0-lav; return {L0,lav,lar,h,f,ap:f*g*lav/(L0-f*h),at:f*g*lar/(L0+f*h)}; },o=>gap(o.ap,o.at)>=0.05);
    const {L0,lav,lar,h,f,ap,at}=v, u=lar/L0;
    const fig=fx_adh34_axles({kind:"voiture",fr:u,hr:h/L0,cotes:[[0,u,1,`l_AR = ${nf(lar,2)} m`],[u,1,1,`l_AV = ${nf(lav,2)} m`]],h:`h = ${nf(h,2)} m`,acc:"accel"});
    const ctx=`Voiture au démarrage : empattement L = ${nf(L0,2)} m, G à l_AV = ${nf(lav,2)} m de l'essieu avant et à h = ${nf(h,2)} m du sol. f = ${nf(f)}. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Propulsion (roues motrices arrière) : avec le report de charge, a_max = f·g·l_AV / (L − f·h). Calcule a_max.",type:"num",ans:ap,tolR:0.02,unit:"m/s²",
       expl:`${F(`a_max = ${nf(f)} × 9,81 × ${nf(lav,2)} / (${nf(L0,2)} − ${nf(f)} × ${nf(h,2)}) = ${s3(ap)} m/s²`)}.`},
      {fig,ctx:ctx+` Propulsion : a_max = ${nf(ap,2)} m/s².`,q:"En traction (roues motrices avant), a_max = f·g·l_AR / (L + f·h). Quelle architecture accélère le plus fort sans patinage ?",type:"ch",
       ch:["La propulsion (roues arrière motrices)","La traction (roues avant motrices)","Aucune différence : a_max = f·g dans les deux cas"],ok:ap>at?0:1,
       expl:`Traction : a_max = ${nf(f)} × 9,81 × ${nf(lar,2)} / (${nf(L0,2)} + ${nf(f)} × ${nf(h,2)}) = ${nf(at,2)} m/s², contre ${nf(ap,2)} m/s² en propulsion. À l'accélération, la charge se reporte vers l'arrière : elle charge les roues motrices d'une propulsion et déleste celles d'une traction. `+(ap>at?"Ici, la propulsion l'emporte.":"Ici, G est assez en avant pour que la traction l'emporte malgré le report.")}]; },
  /* obstacle : décélération nécessaire comparée à f·g */
  ()=>{ const v=tirer(()=>{ const sf=rnd(SOLS), V=rnd([50,70,90]), tr=rnd([1,1.5]), D=rnd([30,40,50,60,70,80,100,120]);
      const vs=V/3.6, dr=vs*tr, db=D-dr; return {sf,V,tr,D,vs,dr,db,areq:db>5?vs*vs/(2*db):0}; },o=>o.db>5&&gap(o.areq,o.sf.f*g)>=0.05);
    const {sf,V,tr,D,vs,dr,db,areq}=v, ok=areq<=sf.f*g, fig=fx_adh34_stop({obst:true,D:`D = ${D} m`});
    const ctx=`Une voiture roule à ${V} km/h. Le conducteur voit un obstacle à D = ${D} m ; son temps de réaction vaut t_r = ${nf(tr,1)} s.`;
    return [
      {fig,ctx,q:"Calcule la décélération constante |a| nécessaire pour s'arrêter juste devant l'obstacle.",type:"num",ans:areq,tolR:0.02,unit:"m/s²",
       expl:`v = ${nf(vs,2)} m/s ; d_r = v·t_r = ${nf(dr,1)} m. Il reste D − d_r = ${nf(db,1)} m pour freiner. v² = 2·|a|·(D − d_r), donc ${F(`|a| = ${nf(vs,2)}² / (2 × ${nf(db,1)}) = ${s3(areq)} m/s²`)}.`},
      {fig,ctx:ctx+` |a| nécessaire = ${nf(areq,2)} m/s².`,q:`Sur ${sf.s} (f = ${nf(sf.f)}), freinage ABS. La voiture s'arrête-t-elle avant l'obstacle ?`,type:"ch",ch:["Oui : |a| nécessaire ≤ f·g","Non : |a| nécessaire > f·g, le choc est inévitable"],ok:ok?0:1,
       expl:`Décélération maximale : f·g = ${nf(sf.f)} × 9,81 = ${nf(sf.f*g,2)} m/s². `+(ok?`${nf(areq,2)} ≤ ${nf(sf.f*g,2)} : la voiture peut s'arrêter à temps.`:`${nf(areq,2)} > ${nf(sf.f*g,2)} : l'adhérence ne permet pas de freiner assez, le choc est inévitable.`)}]; },
  /* capsule sur rail : seule la roue arrière freine (délestage) */
  ()=>{ const m=rnd([380,460,540]), L0=1.2, lB=0.65, h=0.5;
    const {a}=tirer(()=>({a:rnd([1.2,1.5,1.8,2,2.2,2.5,2.8])}),o=>{ const r=m*o.a/(m*(g*lB-h*o.a)/L0); return gap(r,0.4)>=0.03&&gap(r,0.5)>=0.03; });
    const NA=m*(g*lB-h*a)/L0, T=m*a, r=T/NA, st=r<0.4?0:r<0.5?1:2, fig=sCapsule();
    const ctx=`Capsule sur rail (m = ${m} kg avec passagers) en freinage d'urgence, |a| = ${nf(a,1)} m/s². Seules les roues arrière (contact A) freinent. Empattement L = 1,2 m ; G à l_B = 0,65 m de l'essieu avant (contact B) et à h = 0,5 m du rail. g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Avec le report de charge, ‖N_A‖ = m·(g·l_B − h·|a|) / L. Calcule l'effort normal ‖N_A‖ du rail sur les roues arrière.",type:"num",ans:NA,tolR:0.02,unit:"N",
       expl:`${F(`‖N_A‖ = ${m} × (9,81 × 0,65 − 0,5 × ${nf(a,1)}) / 1,2 = ${s3(NA)} N`)}. À l'arrêt, on aurait ${nf(m*g*lB/L0,0)} N : l'arrière est délesté.`},
      {fig,data:TAB_URBAN,ctx:ctx+` ‖N_A‖ = ${nf(NA,0)} N ; effort de freinage ‖T_A‖ = m·|a| = ${nf(T,0)} N.`,q:"Les roues ont un pneumatique et roulent sur un rail en acier. L'arrêt sans glissement est-il possible ?",type:"ch",
       ch:["Oui, sur rail sec et sur rail humide","Sur rail sec seulement","Ni sur rail sec, ni sur rail humide"],ok:st,
       expl:`‖T_A‖/‖N_A‖ = ${nf(T,0)} / ${nf(NA,0)} = ${nfd(r,3)}. Ligne « pneu sur acier » : f = 0,5 (sec) et 0,4 (humide). `+["Le rapport est inférieur aux deux valeurs : l'arrêt est possible dans les deux cas.","Le rapport est entre 0,4 et 0,5 : l'arrêt est possible sur rail sec seulement.","Le rapport dépasse 0,5 : les roues glissent même sur rail sec."][st]+" Piège : ne pas prendre la ligne « acier sur acier »."}]; },
  /* piège : la masse n'influence pas la distance de freinage */
  ()=>{ const v=rnd([50,70,90]), f=rnd([0.7,0.8]), m1=rnd([3500,7500,12000]), m2=rnd([950,1100,1250]), d=Math.pow(v/3.6,2)/(2*f*g);
    const mm=mc("Ils s'arrêtent sur la même distance : |a| = f·g ne dépend pas de la masse",["Le camion s'arrête plus loin : plus lourd, il freine moins bien","Le camion s'arrête plus court : ‖N‖ est plus grande, donc ‖T‖ aussi","La voiture s'arrête plus loin : elle appuie moins sur la route"]);
    return {fig:fN(fx_adh34_stop({}),[`camion : ${nf(m1,0)} kg`,`voiture : ${nf(m2,0)} kg`,`v = ${v} km/h`,`f = ${nf(f)}`]),ctx:`Un camion (${nf(m1,0)} kg) et une voiture (${nf(m2,0)} kg) roulent à ${v} km/h sur la même route. Tous deux freinent avec ABS, roues à la limite du glissement. Modèle de Coulomb avec le même f = ${nf(f)} pour les deux.`,
      q:"Dans ce modèle, lequel s'arrête sur la plus courte distance ?",type:"ch",...mm,
      expl:`‖T‖ = f·m·g est bien plus grand pour le camion, mais sa masse aussi : le TRD donne m·|a| = f·m·g, donc ${F("|a| = f·g")} pour les deux. d = v²/(2·f·g) = ${nf(d,1)} m dans les deux cas.`}; },
  /* le report de charge change-t-il la décélération maximale ? */
  ()=>{ const M=rnd([1100,1300,1500]), f=rnd([0.5,0.7,0.9]), a=f*g;
    const mm=mc("Non : ‖N_avant‖ + ‖N_arrière‖ reste égale à M·g, donc T_max = f·M·g",["Oui : ‖N_avant‖ augmente, donc la décélération maximale augmente","Oui : ‖N_arrière‖ diminue, donc la décélération maximale diminue","Oui : il faut remplacer g par g·h/L"]);
    return {fig:fN(sVoiture(),[`M = ${nf(M,0)} kg`,`f = ${nf(f)}`]),ctx:`Voiture de ${nf(M,0)} kg, f = ${nf(f)}. Un répartiteur idéal freine chaque roue exactement à sa limite f·‖N‖.`,
      q:"Le report de charge modifie-t-il la décélération maximale de la voiture ?",type:"ch",...mm,
      expl:`Chaque roue donne f·‖N‖ : au total f·(‖N_avant‖ + ‖N_arrière‖) = f·M·g (TRD vertical). Donc ${F(`|a|max = f·g = ${nf(a,2)} m/s²`)}, quel que soit le report. Le report change seulement la répartition : les freins avant doivent fournir plus que les freins arrière.`}; },
  /* frein avant en panne : seule la roue arrière freine */
  ()=>{ const f=rnd([0.5,0.6,0.7,0.8]), v=rnd([15,20,25]), a=f*g*0.39/(0.81+f*0.9), vs=v/3.6, d=vs*vs/(2*a), fig=sTrott();
    const ctx=`${TROT} Frein avant en panne : seul le frein arrière agit. f = ${nf(f)}.`;
    return [
      {fig,ctx,q:"À la limite d'adhérence de la roue arrière, le PFD donne |a|max = f·g·l1 / (l1 + l2 + f·h). Calcule |a|max.",type:"num",ans:a,tolR:0.02,unit:"m/s²",
       expl:`${F(`|a|max = ${nf(f)} × 9,81 × 0,39 / (0,81 + ${nf(f)} × 0,9) = ${s3(a)} m/s²`)}. C'est bien moins que f·g = ${nf(f*g,2)} m/s² : la roue arrière, délestée au freinage, transmet peu d'effort.`},
      {fig,ctx:ctx+` |a|max = ${nf(a,2)} m/s².`,q:`L'utilisateur roule à ${v} km/h. Calcule la distance de freinage minimale avec le seul frein arrière.`,type:"num",ans:d,tolR:0.02,unit:"m",
       expl:`v = ${nf(vs,2)} m/s ; ${F(`d = v² / (2·|a|max) = ${nf(vs,2)}² / (2 × ${nf(a,2)}) = ${s3(d)} m`)}.`}]; },
  /* essais de freinage : écart relatif et conclusion */
  ()=>{ const v=tirer(()=>{ const V=rnd([30,40,50]), f=rnd([0.7,0.8]), disp=rnd([5,8,10]), e=rnd([-12,-9,-6,-4,-2,3,5,7,11,14]);
      const dm=Math.pow(V/3.6,2)/(2*f*g), dmes=Math.round(dm*(1+e/100)*10)/10, ec=Math.abs(dmes-dm)/dm*100; return {V,f,disp,dm,dmes,ec}; },o=>Math.abs(o.ec-o.disp)>=Math.max(1,0.03*o.disp));
    const {V,f,disp,dm,dmes,ec}=v, ok=ec<disp, fig=fN(fx_adh34_stop({}),[`v = ${V} km/h`,`f = ${nf(f)}`,`d_mes = ${nf(dmes,1)} m`,`dispersion : ± ${disp} %`]);
    const ctx=`Essais de freinage d'un véhicule lancé à ${V} km/h, roues à la limite du glissement. Modèle : d = v² / (2·f·g) avec f = ${nf(f)}, g = 9,81 m/s². Moyenne de 5 essais : d_mes = ${nf(dmes,1)} m ; dispersion des essais : ± ${disp} %.`;
    return [
      {fig,ctx,q:"Calcule la distance de freinage d_mod prévue par le modèle.",type:"num",ans:dm,tolR:0.02,unit:"m",
       expl:`v = ${nf(V/3.6,2)} m/s ; ${F(`d_mod = ${nf(V/3.6,2)}² / (2 × ${nf(f)} × 9,81) = ${s3(dm)} m`)}.`},
      {fig,ctx:ctx+` d_mod = ${nf(dm,2)} m.`,q:"Calcule l'écart relatif entre la mesure et le modèle, en prenant le modèle comme référence.",type:"num",ans:ec,tolR:0.03,tolA:0.3,unit:"%",
       expl:`${F(`écart = |d_mes − d_mod| / d_mod × 100 = |${nf(dmes,1)} − ${nf(dm,2)}| / ${nf(dm,2)} × 100 = ${s3(ec)} %`)}.`},
      {fig,ctx:ctx+` Écart relatif : ${nf(ec,1)} %.`,q:"Que peut-on conclure sur le modèle ?",type:"ch",
       ch:["L'écart est inférieur à la dispersion : les essais ne mettent pas le modèle en défaut","L'écart dépasse la dispersion : les essais mettent le modèle en défaut"],ok:ok?0:1,
       expl:ok?`${nf(ec,1)} % < ${disp} % : l'écart peut s'expliquer par la dispersion des essais, ${F("les essais ne mettent pas le modèle en défaut")}.`:`${nf(ec,1)} % > ${disp} % : l'écart ne s'explique pas par la dispersion des essais, ${F("le modèle est mis en défaut")} (f mal estimé, temps de montée du freinage, etc.).`}]; },
  /* répartiteur fixe : quelles roues se bloquent ? */
  ()=>{ const v=tirer(()=>{ const m=rnd([1200,1400]), L0=2.6, lav=rnd([1,1.1,1.2]), h=rnd([0.5,0.55,0.6]), k=rnd([0.6,0.65,0.7,0.75,0.8]), a=rnd([4,5,6,7]), sf=rnd(SOLS);
      const lar=L0-lav, NAV=m*(g*lar+h*a)/L0, NAR=m*(g*lav-h*a)/L0; return {m,L0,lav,h,k,a,sf,NAV,NAR,rAV:k*m*a/NAV,rAR:(1-k)*m*a/NAR}; },o=>gap(o.rAV,o.sf.f)>=0.04&&gap(o.rAR,o.sf.f)>=0.04);
    const {m,lav,h,k,a,sf,NAV,NAR,rAV,rAR}=v, f=sf.f, st=(rAV>f?1:0)+(rAR>f?2:0), u=(2.6-lav)/2.6;
    const fig=fx_adh34_axles({kind:"voiture",fr:u,hr:h/2.6,cotes:[[0,u,1,`l_AR = ${nf(2.6-lav,2)} m`],[u,1,1,`l_AV = ${nf(lav,2)} m`]],h:`h = ${nf(h,2)} m`,acc:"frein"});
    const ctx=`Voiture : m = ${nf(m,0)} kg, L = 2,6 m, G à l_AV = ${nf(lav,2)} m de l'essieu avant, h = ${nf(h,2)} m. Répartiteur fixe : l'avant assure ${nf(k*100,0)} % de l'effort de freinage. Décélération demandée |a| = ${a} m/s². g = 9,81 m/s².`;
    return [
      {fig,ctx,q:"Calcule le rapport ‖T_AR‖ / ‖N_AR‖ à l'essieu arrière, avec ‖T_AR‖ = (1 − part avant)·m·|a| et ‖N_AR‖ = m·(g·l_AV − h·|a|) / L.",type:"num",ans:rAR,tolA:0.006,unit:"",
       expl:`‖T_AR‖ = ${nf(1-k,2)} × ${nf(m,0)} × ${a} = ${nf((1-k)*m*a,0)} N ; ‖N_AR‖ = ${nf(NAR,0)} N. ${F(`‖T_AR‖/‖N_AR‖ = ${s3(rAR)}`)}.`},
      {fig,ctx:ctx+` À l'avant : ‖T_AV‖/‖N_AV‖ = ${nfd(rAV,3)} ; à l'arrière : ‖T_AR‖/‖N_AR‖ = ${nfd(rAR,3)}.`,q:`Sur ${sf.s} (f = ${nf(f)}), que se passe-t-il à cette décélération ?`,type:"ch",
       ch:["Aucune roue ne se bloque","Seules les roues avant se bloquent","Seules les roues arrière se bloquent","Les quatre roues se bloquent"],ok:st,
       expl:`On compare chaque rapport T/N à f = ${nf(f)}. Avant : ${nfd(rAV,3)} ${rAV>f?">":"<"} ${nf(f)} ; arrière : ${nfd(rAR,3)} ${rAR>f?">":"<"} ${nf(f)}. `+["Les deux essieux adhèrent.","Seul l'essieu avant dépasse la limite : ses roues se bloquent (la voiture n'est plus dirigeable).","Seul l'essieu arrière dépasse la limite : ses roues se bloquent (risque de tête-à-queue).","Les deux essieux dépassent la limite : toutes les roues se bloquent."][st]}]; }
];

POOLS["meca-frottement#3"]={count:{1:4,2:4,3:3},1:S3_1,2:S3_2,3:S3_3};
POOLS["meca-frottement#4"]={count:{1:4,2:4,3:3},1:S4_1,2:S4_2,3:S4_3};
})();
