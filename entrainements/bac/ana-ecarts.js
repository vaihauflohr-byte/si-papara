/* SI Papara — réservoir de questions « ana-ecarts » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : ana-ecarts (séparé de energie_ecarts.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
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
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1), lc=t=>t.charAt(0).toLowerCase()+t.slice(1);
const HL=t=>String(t).replace(/<[^>]*>/g,"").length>40?`<b>${t}</b>`:F(t);   /* réponse mise en valeur : F (insécable) si courte, gras sinon */
const r2=(x,d)=>Math.round(x*10**d)/10**d;                       /* valeur affichée = valeur de calcul */
const ecart=(x,ref)=>Math.abs(x-ref)/Math.abs(ref)*100;
const YN=["Oui","Non"];
const SUP=["⁰","¹","²","³","⁴","⁵","⁶","⁷","⁸","⁹"];
const OL=st=>`<ol style="margin:0;padding-left:1.4em">${st.map(x=>`<li>${x}</li>`).join("")}</ol>`;

/* ===== outils de dessin ===== */
const P2=p=>`${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const add=(p,d,k)=>[p[0]+k*d[0],p[1]+k*d[1]];
const pol=(c,r,a)=>[c[0]+r*Math.cos(rad(a)),c[1]-r*Math.sin(rad(a))];            /* a en degrés, sens trigo, y écran vers le bas */
const arcP=(c,r,a0,a1,cls,m)=>{ const p0=pol(c,r,a0), p1=pol(c,r,a1); return `<path d="M${P2(p0)} A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?0:1} ${P2(p1)}" class="${cls||"v-cote"}"${m?` marker-end="url(#m-${m})"`:""}/>`; };
const vec=(p,q,c,m)=>L(p[0],p[1],q[0],q[1],c||"v-t",m||"c");
const vcote=(x,y1,y2,t,a)=>`<line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y2.toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+(t?T(x+(a==="end"?-6:6),(y1+y2)/2+4,t,"v-cap",a||"start"):"");
const rotT=(x,y,t,ang,c,a)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c||"v-cap"}" text-anchor="${a||"middle"}" transform="rotate(${ang.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})">${t}</text>`;
function plafond(x1,x2,y){ let s=L(x1,y,x2,y,"v-ink"); for(let x=x1+4;x<=x2-10;x+=14) s+=L(x,y,x+10,y-10,"v-hatch"); return s; }
const angOf=d=>deg(Math.atan2(-d[1],d[0]));                                         /* angle trigo d'un vecteur écran */
/* graduations « rondes » */
function niceUp(x){ const p=10**Math.floor(Math.log10(x)); for(const m of [1,1.2,1.5,2,2.5,3,4,5,6,8,10]) if(m*p>=x*(1-1e-9)) return +(m*p).toPrecision(6); return 10*p; }
function niceStep(max,n){ const raw=max/n, p=10**Math.floor(Math.log10(raw)); for(const m of [1,2,2.5,5,10]) if(m*p>=raw*(1-1e-9)) return +(m*p).toPrecision(6); return 10*p; }
const decOf=st=>{ const s=String(+st.toPrecision(6)); const i=s.indexOf("."); return i<0?0:s.length-i-1; };
/* repère gradué : o.xmax, o.ymax, o.xs, o.ys (pas), o.xl, o.yl ; renvoie les fonctions d'échelle */
function frame(o){
  const X0=o.X0||62, Y0=o.Y0||204, W=o.W||300, H=o.H||160;
  const xs=o.xs||niceStep(o.xmax,6), ys=o.ys||niceStep(o.ymax,5), xmax=Math.ceil(o.xmax/xs-1e-9)*xs, ymax=Math.ceil(o.ymax/ys-1e-9)*ys, sx=W/xmax, sy=H/ymax;
  const X=x=>X0+x*sx, Y=y=>Y0-y*sy, dx=decOf(xs), dy=decOf(ys);
  let s="";
  for(let k=0;k*xs<=xmax*(1+1e-9);k++) s+=L(X(k*xs),Y0,X(k*xs),Y0-H,"v-grid");
  for(let k=0;k*ys<=ymax*(1+1e-9);k++) s+=L(X0,Y(k*ys),X0+W,Y(k*ys),"v-grid");
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-18,"v-ink","k");
  for(let k=0;k*xs<=xmax*(1+1e-9);k++) s+=T(X(k*xs),Y0+16,nf(k*xs,dx),"v-lab s","middle");
  for(let k=0;k*ys<=ymax*(1+1e-9);k++) s+=T(X0-6,Y(k*ys)+4,nf(k*ys,dy),"v-lab s","end");
  s+=T(X0+W+12,Y0+34,o.xl||"t (s)","v-cap","end")+T(X0+8,Y0-H-8,o.yl||"","v-cap");
  return {s,X,Y,X0,Y0,W,H,xmax,ymax};
}
/* courbe échantillonnée, écrêtée au cadre */
function curvePts(fr,f,x0,x1,n){ const pts=[]; n=n||160; for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n, y=Math.max(0,Math.min(f(x),fr.ymax)); pts.push(`${fr.X(x).toFixed(1)},${fr.Y(y).toFixed(1)}`); } return pts.join(" "); }
const EC_ST="fill:var(--accent);fill-opacity:.28;stroke:var(--accent);stroke-width:1.5", EP_ST="fill:var(--coulomb);fill-opacity:.25;stroke:var(--coulomb);stroke-width:1.5";

/* ======================================================================
   FIGURES : ÉNERGIE MÉCANIQUE (préfixe fx_emeca_)
   ====================================================================== */
/* énergies en fonction du temps, de la position ou de l'altitude ; o.curves = [{f, cls, lab, num, lx, dx, dy, x0, x1}], o.pts = [{x, y, lab, dx, dy, a}], o.hl */
function fx_emeca_graph(o){
  const fr=frame(o); let s=fr.s;
  (o.hl||[]).forEach(h=>{ const y=fr.Y(h.y); s+=L(fr.X0,y,fr.X0+fr.W,y,"v-dash"); if(h.lab) s+=T(fr.X0+fr.W-2,y+(h.dy||-5),h.lab,"v-cap","end"); });
  (o.curves||[]).forEach(c=>{ s+=`<polyline points="${curvePts(fr,c.f,c.x0||0,c.x1!=null?c.x1:fr.xmax)}" class="${c.cls||"v-curve"}"/>`; });
  (o.pts||[]).forEach(p=>{ s+=`<circle cx="${fr.X(p.x).toFixed(1)}" cy="${fr.Y(p.y).toFixed(1)}" r="4" class="v-dot"/>`+(p.lab?T(fr.X(p.x)+(p.dx!=null?p.dx:8),fr.Y(p.y)+(p.dy!=null?p.dy:-8),p.lab,"v-lab s",p.a||"start"):""); });
  (o.curves||[]).forEach(c=>{ if(c.lab==null) return; const x=fr.X(c.lx)+(c.dx||0), y=fr.Y(c.f(c.lx))+(c.dy||0);
    s+=c.num?numLab(x,y,c.lab):T(x,y+4,c.lab,"v-lab s","middle"); });
  return svg(248,s,o.alt||"Énergies du système");
}
/* pente AB descendant vers la droite ; o.al (°), o.hlab, o.Llab (texte le long de la pente), o.alab (false : pas d'angle), o.obj "chariot"|"bloc",
   o.pos (fraction de AB), o.fr (flèche de frottement, vers le haut de la pente), o.v (flèche de vitesse, vers le bas), o.T {lab, be} (traction vers le haut, inclinée de be sur la pente),
   o.flat + o.dlab (piste horizontale après B), o.cap (légende) */
function fx_emeca_pente(o){
  const al=Math.max(12,Math.min(o.al,34)), th=rad(al), c=Math.cos(th), sn=Math.sin(th);
  const yB=190, flat=o.flat?124:0, xB=378-flat, Lp=Math.min((xB-(o.flat?96:104))/c,150/sn), A=[xB-Lp*c,yB-Lp*sn], B=[xB,yB];
  const u=[c,sn], n=[sn,-c], at=d=>add(A,u,d);
  let s=`<polygon points="${P2(A)} ${P2(B)} ${A[0].toFixed(1)},${yB}" class="v-body"/>`+ground(16,392,yB);
  if(o.hlab) s+=L(A[0]-24,A[1],A[0]-2,A[1],"v-dash")+vcote(A[0]-16,A[1],yB,o.hlab,"end");
  if(o.alab!==false){ s+=arcP(B,46,180-al,180);
    const lab=o.alab||"α", q=al<24&&lab.length>1?[B[0]-Math.max(64,28+15/Math.tan(th)),yB-3]:[pol(B,60,180-al/2)[0],pol(B,60,180-al/2)[1]+5];
    s+=T(q[0],q[1],lab,"v-lab s","middle"); }
  const pos=o.pos!=null?o.pos:(o.fr||o.v?0.36:o.T?0.5:0.17), P=at(Lp*pos), ch=o.obj==="chariot", hc=ch?18:12, Cm=add(P,n,hc);
  const rot=`transform="rotate(${al.toFixed(2)} ${P[0].toFixed(1)} ${P[1].toFixed(1)})"`;
  s+=ch?`<g ${rot}><rect x="${(P[0]-22).toFixed(1)}" y="${(P[1]-30).toFixed(1)}" width="44" height="20" rx="4" class="v-block"/><circle cx="${(P[0]-12).toFixed(1)}" cy="${(P[1]-6).toFixed(1)}" r="6" class="v-wheel"/><circle cx="${(P[0]+12).toFixed(1)}" cy="${(P[1]-6).toFixed(1)}" r="6" class="v-wheel"/></g>`
    :`<g ${rot}><rect x="${(P[0]-20).toFixed(1)}" y="${(P[1]-24).toFixed(1)}" width="40" height="24" rx="3" class="v-block"/></g>`;
  s+=anc(Cm[0],Cm[1],A_M,"v-lab s","start",22)+(o.flat?anc(B[0]+8,yB-8,"vB|v_B"):"");
  if(o.Llab){ const M=add(at(Lp*(o.lpos||(o.T?0.82:pos>0.45?0.25:0.66))),n,10); s+=rotT(M[0],M[1],o.Llab,al,"v-cap","middle"); }
  if(o.fr){ const t0=add(Cm,u,-24), t1=add(t0,u,-42), lp=add(t1,n,12); s+=vec(t0,t1,"v-t","c")+T(lp[0],lp[1]+4,o.fr,"v-lab c","middle"); }
  if(o.v){ const b=add(Cm,n,hc+16), t0=add(b,u,-16), t1=add(b,u,34), lp=add(t1,n,10); s+=vec(t0,t1,"v-n","a")+T(lp[0]+4,lp[1]+2,o.v,"v-lab a","start"); }
  if(o.T){ const mu=[-c,-sn], d=add([0,0],mu,Math.cos(rad(o.T.be))).map((x,i)=>x+n[i]*Math.sin(rad(o.T.be))), O=add(Cm,mu,20), t1=add(O,d,66), r0=add(O,mu,58);
    s+=L(O[0],O[1],r0[0],r0[1],"v-dash")+vec(O,t1,"v-t","c")+T(t1[0]-4,t1[1]-6,o.T.lab,"v-lab c","end");
    const a0=angOf(mu), a1=angOf(d), q=pol(O,50,(a0+a1)/2); s+=arcP(O,38,a1,a0)+T(q[0],q[1]+5,"β","v-lab s","middle"); }
  s+=pt(A[0],A[1],"",0,0)+T(A[0]+2,A[1]-10,"A","v-lab","middle")+pt(B[0],B[1],"",0,0)+T(B[0]+(o.flat?-2:8),B[1]-8,"B","v-lab",o.flat?"end":"start");
  if(o.flat){ const xe=B[0]+flat-24; s+=L(B[0],yB+4,B[0],yB+34,"v-dash")+L(xe,yB-18,xe,yB+34,"v-dash")+cote(B[0],xe,yB+30,o.dlab||"")+T(xe,yB-24,"arrêt","v-cap","middle"); }
  if(o.cap) s+=T(16,yB+(o.flat?52:34),o.cap,"v-cap");
  return svg(yB+(o.flat||o.cap?60:26),s,o.alt||"Mobile sur une pente inclinée d'un angle alpha, de A (en haut) à B (en bas)");
}
/* chute verticale depuis A (hauteur h au-dessus du sol B) ; o.kind "pont"|"toit" ; o.hlab ; o.v0 (+1 vers le haut, −1 vers le bas) ; o.q : « ? » près de B */
function fx_emeca_chute(o){
  const yG=214, yA=66, x=200; let s=ground(20,386,yG);
  if(o.kind==="pont"){ s+=`<rect x="20" y="${yA+10}" width="${x-30}" height="14" class="v-body"/><rect x="70" y="${yA+24}" width="20" height="${yG-yA-24}" class="v-box"/>`+L(24,yA-6,x-30,yA-6,"v-thin");
    for(let xp=30;xp<=x-30;xp+=24) s+=L(xp,yA-6,xp,yA+10,"v-thin"); s+=T(40,yA+46,"pont","v-cap"); }
  else { s+=`<rect x="34" y="${yA+10}" width="${x-44}" height="${yG-yA-10}" class="v-body"/>`;
    for(let yy=yA+28;yy<yG-24;yy+=38) for(let xx=50;xx<x-30;xx+=40) s+=`<rect x="${xx}" y="${yy}" width="20" height="20" class="v-box"/>`; }
  s+=`<circle cx="${x}" cy="${yA}" r="8" class="v-block"/>`+L(x,yA+12,x,yG-3,"v-dash");
  s+=T(x-14,yA+4,"A","v-lab","end")+pt(x,yG,"",0,0)+T(x-10,yG-8,"B","v-lab","end");
  s+=L(x+36,yA,x+106,yA,"v-dash")+vcote(x+100,yA,yG,o.hlab||"h","start");
  if(o.v0){ const xa=x+24; s+=o.v0>0?vec([xa,yA-4],[xa,yA-46],"v-n","a"):vec([xa,yA+4],[xa,yA+46],"v-n","a"); s+=T(xa+8,o.v0>0?yA-22:yA+30,o.v0lab||"v0","v-lab a","start"); }
  if(o.q) s+=T(x+14,yG-18,"?","v-q");
  return svg(yG+18,s,"Objet lancé verticalement depuis le point A, à la hauteur h au-dessus du sol");
}
/* force F inclinée de α sur l'horizontale ; solide déplacé de A vers B sur un sol horizontal ; o.kind "caisse"|"luge"|"chariot" ; o.Flab, o.dlab, o.fr */
function fx_emeca_force(o){
  const yG=172, xA=96, xB=300, al=Math.max(18,Math.min(o.al,62)), k=o.kind||"caisse";
  const body=(x,ghost)=>{ const cl=ghost?"v-dash":"v-block";
    if(k==="luge") return `<path d="M${x-34} ${yG-2} L${x+24} ${yG-2} Q${x+38} ${yG-2} ${x+38} ${yG-14}" class="${ghost?"v-dash":"v-ink"}" style="stroke-width:${ghost?1.2:2.4}"/><rect x="${x-28}" y="${yG-20}" width="50" height="10" rx="2" class="${cl}"/>`+L(x-18,yG-10,x-18,yG-2,ghost?"v-dash":"v-ink")+L(x+12,yG-10,x+12,yG-2,ghost?"v-dash":"v-ink");
    if(k==="chariot") return `<rect x="${x-30}" y="${yG-40}" width="60" height="28" rx="3" class="${cl}"/><circle cx="${x-18}" cy="${yG-6}" r="6" class="${ghost?"v-dash":"v-wheel"}"/><circle cx="${x+18}" cy="${yG-6}" r="6" class="${ghost?"v-dash":"v-wheel"}"/>`;
    return `<rect x="${x-30}" y="${yG-40}" width="60" height="40" rx="3" class="${cl}"/>`; };
  let s=ground(16,392,yG)+body(xB,1)+body(xA,0);
  const P0=k==="luge"?[xA+26,yG-15]:[xA+30,yG-26], P1=pol(P0,94,al);
  s+=L(P0[0],P0[1],P0[0]+66,P0[1],"v-dash")+vec(P0,P1,"v-t","c")+T(P1[0]+6,P1[1]-2,o.Flab||"F","v-lab c");
  const q=pol(P0,54,al/2); s+=arcP(P0,38,0,al)+T(q[0],q[1]+5,"α","v-lab s","middle");
  if(o.fr){ const y=k==="luge"?yG-8:yG-12; s+=vec([xA-32,y],[xA-78,y],"v-t","c")+T(xA-66,y-9,o.fr,"v-lab c","middle"); }
  s+=pt(xA,yG,"",0,0)+pt(xB,yG,"",0,0)+T(xA,yG+26,"A","v-lab","middle")+T(xB,yG+26,"B","v-lab","middle")+anc(xA-14,yG+26,A_M,"v-lab s","end")+(o.fr?anc(16,yG-50,o.fr,"v-lab c s"):"");
  s+=L(xA,yG+30,xA,yG+50,"v-dash")+L(xB,yG+30,xB,yG+50,"v-dash")+cote(xA,xB,yG+46,o.dlab||"AB");
  return svg(yG+56,s,"Solide tiré par une force F inclinée d'un angle alpha sur l'horizontale, déplacé de A à B");
}
/* véhicule qui freine sur une route horizontale : début du freinage (plein) et arrêt (pointillés) ; o.dlab */
function fx_emeca_route(o){
  const yG=170; let s=ground(16,392,yG);
  const car=(x,g)=>`<path d="M${x} ${yG-14} L${x} ${yG-34} Q${x+4} ${yG-44} ${x+22} ${yG-46} L${x+36} ${yG-62} L${x+72} ${yG-62} L${x+86} ${yG-46} Q${x+102} ${yG-44} ${x+104} ${yG-30} L${x+104} ${yG-14} Z" class="${g?"v-dash":"v-body"}"/>`
    +`<circle cx="${x+24}" cy="${yG-12}" r="12" class="${g?"v-dash":"v-wheel"}"/><circle cx="${x+80}" cy="${yG-12}" r="12" class="${g?"v-dash":"v-wheel"}"/>`;
  s+=car(262,1)+car(62,0);
  s+=vec([76,yG-80],[152,yG-80],"v-n","a")+T(114,yG-88,"v0","v-lab a","middle")+T(314,yG-74,"arrêt : v = 0","v-cap","middle");
  s+=vec([72,yG-4],[26,yG-4],"v-t","c")+T(40,yG-12,"F","v-lab c","middle")+anc(60,yG+25,A_M);
  s+=L(166,yG+4,166,yG+34,"v-dash")+L(366,yG+4,366,yG+34,"v-dash")+cote(166,366,yG+30,o.dlab||"d");
  return svg(yG+40,s,"Véhicule qui freine sur une route horizontale jusqu'à l'arrêt, sur la distance d");
}
/* pendule écarté de θ : point d'attache O, départ A, point bas B, hauteur h */
function fx_emeca_pendule(o){
  const th=Math.max(30,Math.min(o.th,60)), O=[176,30], Lp=150, A=[O[0]-Lp*Math.sin(rad(th)),O[1]+Lp*Math.cos(rad(th))], B=[O[0],O[1]+Lp];
  let s=plafond(118,236,O[1])+L(O[0],O[1],B[0],B[1]-12,"v-dash")+`<circle cx="${B[0]}" cy="${B[1]}" r="11" class="v-dash"/>`;
  s+=L(O[0],O[1],A[0],A[1],"v-ink")+`<circle cx="${A[0].toFixed(1)}" cy="${A[1].toFixed(1)}" r="11" class="v-block"/>`+piv(O[0],O[1]);
  const q=pol(O,64,-90-th/2); s+=arcP(O,48,-90-th,-90)+T(q[0],q[1]+5,"θ","v-lab s","middle");
  const xc=O[0]+80; s+=L(A[0]+14,A[1],xc+6,A[1],"v-dash")+L(B[0]+14,B[1],xc+6,B[1],"v-dash")+vcote(xc,A[1],B[1],o.hlab||"h","start");
  const Mi=[(O[0]+A[0])/2,(O[1]+A[1])/2]; s+=T(Mi[0]-10,Mi[1],o.Llab||"L","v-lab s","end");
  s+=T(O[0]+10,O[1]+18,"O","v-lab")+T(A[0]-15,A[1]+5,"A","v-lab","end")+T(B[0]-15,B[1]+20,"B","v-lab","end");
  return svg(B[1]+28,s,"Pendule écarté d'un angle thêta de la verticale puis lâché");
}
/* profil de montagnes russes : o.pts = [{x (0 à 1), z (m), lab}], o.zmax ; wagon au point o.w ; interpolation en cosinus (tangente horizontale aux points repérés) */
function fx_emeca_profil(o){
  const X0=34, X1=372, Y0=200, H=148, Z=z=>Y0-z/o.zmax*H, Xp=x=>X0+x*(X1-X0), P=o.pts, w=o.w==null?0:o.w;
  const pts=[[Xp(P[0].x),Z(P[0].z)]];
  for(let i=0;i<P.length-1;i++) for(let k=1;k<=30;k++){ const t=k/30; pts.push([Xp(P[i].x+(P[i+1].x-P[i].x)*t),Z(P[i].z+(P[i+1].z-P[i].z)*(1-Math.cos(Math.PI*t))/2)]); }
  let s=ground(16,392,Y0);
  for(let x=Xp(P[0].x)+8;x<Xp(P[P.length-1].x)-4;x+=22){ const j=pts.findIndex(p=>p[0]>=x); if(j>0) s+=L(x,pts[j][1]+2,x,Y0,"v-hatch"); }
  s+=`<polyline points="${pts.map(P2).join(" ")}" class="v-ink" style="stroke-width:3"/>`;
  P.forEach((p,i)=>{ const x=Xp(p.x), y=Z(p.z), val=i>0&&i<P.length-1&&p.z<P[i-1].z&&p.z<P[i+1].z, up=i===w?22:val?14:0;
    s+=pt(x,y,"",0,0)+T(x,y-32-up,p.lab,"v-lab","middle")+T(x,y-13-up,`z = ${nf(p.z,1)} m`,"v-cap","middle"); });
  const xw=Xp(P[w].x), yw=Z(P[w].z);
  s+=`<rect x="${(xw-15).toFixed(1)}" y="${(yw-20).toFixed(1)}" width="30" height="12" rx="3" class="v-block"/><circle cx="${(xw-8).toFixed(1)}" cy="${(yw-5).toFixed(1)}" r="4" class="v-wheel"/><circle cx="${(xw+8).toFixed(1)}" cy="${(yw-5).toFixed(1)}" r="4" class="v-wheel"/>`;
  s+=T(16,Y0+26,"altitudes z mesurées depuis le sol (z = 0)","v-cap");
  return svg(Y0+34,s,"Profil d'un parcours de montagnes russes avec les points repérés et leurs altitudes");
}
/* diagramme en barres : o.pos = [{lab, Ec, Ep}] (J ; null : « ? ») ; o.ymax, o.ys */
function fx_emeca_barres(o){
  const X0=62, Y0=196, W=300, H=150, n=o.pos.length, ys=o.ys||niceStep(o.ymax,5), ymax=Math.ceil(o.ymax/ys-1e-9)*ys, Y=v=>Y0-v/ymax*H, gw=W/n, bw=34;
  let s="";
  for(let k=0;k*ys<=ymax+1e-9;k++) s+=L(X0,Y(k*ys),X0+W,Y(k*ys),"v-grid")+T(X0-6,Y(k*ys)+4,nf(k*ys,decOf(ys)),"v-lab s","end");
  s+=L(X0,Y0,X0+W+8,Y0,"v-ink")+L(X0,Y0,X0,Y0-H-18,"v-ink","k")+T(X0+8,Y0-H-8,o.yl||"E (J)","v-cap");
  o.pos.forEach((p,i)=>{ const xc=X0+gw*(i+0.5);
    [[p.Ec,EC_ST,-1],[p.Ep,EP_ST,1]].forEach(([v,st,sd])=>{ const x=xc+sd*(bw/2+4)-bw/2;
      if(v==null){ const hq=H*0.3; s+=`<rect x="${x.toFixed(1)}" y="${(Y0-hq).toFixed(1)}" width="${bw}" height="${hq.toFixed(1)}" class="v-boxq"/>`+T(x+bw/2,Y0-hq/2+6,"?","v-lab c","middle"); }
      else s+=`<rect x="${x.toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw}" height="${(Y0-Y(v)).toFixed(1)}" style="${st}"/>`+T(x+bw/2,Y(v)-5,nf(v,0),"v-lab s","middle"); });
    s+=T(xc,Y0+18,`point ${p.lab}`,"v-cap","middle"); });
  const lx=X0+W-86, ly=Y0-H-6;
  s+=`<rect x="${lx}" y="${ly-9}" width="12" height="12" style="${EC_ST}"/>`+T(lx+17,ly+2,"Ec","v-lab s")+`<rect x="${lx+46}" y="${ly-9}" width="12" height="12" style="${EP_ST}"/>`+T(lx+63,ly+2,"Ep","v-lab s");
  return svg(Y0+26,s,"Diagramme en barres des énergies cinétique et potentielle en plusieurs points du parcours");
}
/* entrepôt : sol, plancher de mezzanine (h2) et étagère (h1 au-dessus du plancher) */
function fx_emeca_niveaux(o){
  const yG=226, yM=136, yS=80; let s=ground(16,392,yG);
  s+=`<rect x="170" y="${yM}" width="222" height="10" class="v-body"/><rect x="180" y="${yM+10}" width="12" height="${yG-yM-10}" class="v-box"/>`;
  s+=`<rect x="262" y="${yS}" width="96" height="6" class="v-body"/>`+L(268,yS+6,268,yM,"v-ink")+L(352,yS+6,352,yM,"v-ink");
  s+=`<rect x="290" y="${yS-30}" width="40" height="30" rx="2" class="v-block"/>`+T(310,yS-37,"colis","v-cap","middle");
  s+=L(144,yM,170,yM,"v-dash")+vcote(150,yM,yG,o.h2lab,"end")+L(234,yS,262,yS,"v-dash")+vcote(240,yS,yM,o.h1lab,"end");
  s+=T(24,yG-8,"sol de l'entrepôt","v-cap")+T(388,yM+26,"plancher de la mezzanine","v-cap","end");
  return svg(yG+16,s,"Colis posé sur une étagère, sur le plancher d'une mezzanine au-dessus du sol de l'entrepôt");
}
/* deux toboggans partant du même point A : 1 droit, 2 sinueux, arrivées B1 et B2 au même niveau */
function fx_emeca_toboggans(o){
  const yG=206, A=[124,56], B1=[270,yG-8], B2=[378,yG-8]; let s=ground(16,392,yG);
  s+=`<rect x="96" y="${A[1]}" width="28" height="${yG-A[1]}" class="v-box"/>`+L(88,A[1],124,A[1],"v-ink");
  s+=L(A[0],A[1],B1[0],B1[1],"v-ink").replace("/>",' style="stroke-width:3.2"/>');
  const p2=[]; for(let i=0;i<=80;i++){ const t=i/80, x=A[0]+(B2[0]-A[0])*t, y=A[1]+(B2[1]-A[1])*(t*t*(3-2*t))-10*Math.sin(3*Math.PI*t)*t*(1-t)*4; p2.push([x,y]); }
  s+=`<polyline points="${p2.map(P2).join(" ")}" class="v-ink" style="stroke-width:3.2"/>`;
  s+=numLab((A[0]+B1[0])/2-14,(A[1]+B1[1])/2+14,"1")+numLab(p2[40][0]+4,p2[40][1]-18,"2");
  s+=pt(A[0],A[1],"",0,0)+T(A[0]+8,A[1]-8,"A","v-lab")+T(B1[0],yG+24,"B1","v-lab s","middle")+T(B2[0],yG+24,"B2","v-lab s","middle");
  s+=vcote(82,A[1],yG,o.hlab||"h","end");
  return svg(yG+32,s,"Deux toboggans partant du même point A : le toboggan 1 est droit, le toboggan 2 est sinueux et plus long");
}

/* ======================================================================
   FIGURES : ÉCARTS (préfixe fx_ecart_)
   ====================================================================== */
/* triangle attendu / mesuré / simulé ; o.num = {AM, MS, AS} (étiquettes des côtés) ; o.q : côté marqué « ? » ; o.vals = {A, M, S} */
function fx_ecart_triangle(o){
  const bw=156, bh=o.vals?64:48, PA=[122,8], PM=[6,176], PS=[238,176];
  const box=(p,t1,t2,v)=>`<rect x="${p[0]}" y="${p[1]}" width="${bw}" height="${bh}" rx="5" class="v-box"/>`+T(p[0]+bw/2,p[1]+18,t1,"v-smb","middle")+T(p[0]+bw/2,p[1]+34,t2,"v-cap","middle")+(v?T(p[0]+bw/2,p[1]+54,v,"v-lab s","middle"):"");
  const E={AM:[[PA[0]+30,PA[1]+bh],[PM[0]+bw/2,PM[1]]],AS:[[PA[0]+bw-30,PA[1]+bh],[PS[0]+bw/2,PS[1]]],MS:[[PM[0]+bw,PM[1]+bh/2],[PS[0],PS[1]+bh/2]]};
  let s="";
  Object.values(E).forEach(e=>s+=L(e[0][0],e[0][1],e[1][0],e[1][1],"v-thin"));
  if(o.num) Object.keys(E).forEach(k=>{ const e=E[k], m=[(e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2];
    s+=o.q===k?`<circle cx="${m[0]}" cy="${m[1]}" r="12" class="v-boxq"/>`+T(m[0],m[1]+5,"?","v-lab c","middle"):numLab(m[0],m[1],o.num[k]); });
  s+=box(PA,"Performances attendues","cahier des charges",o.vals&&o.vals.A)+box(PM,"Performances mesurées","système réel (essais)",o.vals&&o.vals.M)+box(PS,"Performances simulées","modèle (simulation)",o.vals&&o.vals.S);
  return svg(PM[1]+bh+6,s,"Triangle des écarts entre performances attendues, mesurées et simulées");
}
/* réponses simulée (trait plein) et mesurée (bruitée) ; o.fs, o.fm, o.tmax, o.ymax, o.yl ; o.hl = [{y, lab, below}] ; o.vl = [{t, y, lab, a, dy}] ; o.leg "tl"|"br" */
function fx_ecart_courbes(o){
  const fr=frame({xmax:o.tmax,ymax:o.ymax,xs:o.xs,ys:o.ys,xl:o.xl||"t (s)",yl:o.yl}); let s=fr.s;
  (o.hl||[]).forEach(h=>{ const y=fr.Y(h.y); s+=L(fr.X0,y,fr.X0+fr.W,y,"v-dash"); if(h.lab) s+=T(fr.X0+fr.W-3,y+(h.below?16:-6),h.lab,"v-cap","end"); });
  (o.vl||[]).forEach(v=>{ const x=fr.X(v.t), xt=(v.lx!=null?fr.X(v.lx):x)+(v.a==="end"?-4:4); s+=L(x,fr.Y0,x,fr.Y(v.y),"v-dash")+T(xt,fr.Y0-(v.dy||7),v.lab,"v-cap",v.a||"start")+(v.lab2?T(xt,fr.Y0-(v.dy||7)+14,v.lab2,"v-cap",v.a||"start"):""); });
  s+=`<polyline points="${curvePts(fr,o.fm,0,fr.xmax,220)}" class="v-me"/><polyline points="${curvePts(fr,o.fs,0,fr.xmax,220)}" class="v-curve"/>`;
  const br=o.leg==="br", lx=br?fr.X0+fr.W-116:fr.X0+12, ly=br?fr.Y0-58:fr.Y0-fr.H+14;
  s+=`<rect x="${lx-6}" y="${ly-11}" width="114" height="40" rx="3" class="v-box"/>`+L(lx,ly-3,lx+22,ly-3,"v-curve")+T(lx+28,ly+1,"simulation","v-cap")+L(lx,ly+15,lx+22,ly+15,"v-me")+T(lx+28,ly+19,"mesure","v-cap");
  return svg(248,s,o.alt||"Réponses simulée et mesurée en fonction du temps");
}
/* mesures (points) et modèle (courbe) en fonction d'une grandeur ; o.f, o.pts = [[x, y]], o.xmax, o.ymax, o.xl, o.yl */
function fx_ecart_nuage(o){
  const fr=frame({xmax:o.xmax,ymax:o.ymax,xs:o.xs,ys:o.ys,xl:o.xl,yl:o.yl}); let s=fr.s;
  s+=`<polyline points="${curvePts(fr,o.f,0,fr.xmax,120)}" class="v-curve"/>`;
  o.pts.forEach(p=>s+=`<circle cx="${fr.X(p[0]).toFixed(1)}" cy="${fr.Y(p[1]).toFixed(1)}" r="4.5" class="v-dot"/>`);
  const lx=fr.X0+12, ly=fr.Y0-fr.H+14;
  s+=`<rect x="${lx-6}" y="${ly-11}" width="124" height="40" rx="3" class="v-box"/>`+L(lx,ly-3,lx+22,ly-3,"v-curve")+T(lx+28,ly+1,"simulation","v-cap")+`<circle cx="${lx+11}" cy="${ly+15}" r="4.5" class="v-dot"/>`+T(lx+28,ly+19,"mesures","v-cap");
  return svg(248,s,o.alt||"Mesures et simulation en fonction de la vitesse");
}

/* ======================================================================
   FIGURES AJOUTÉES : ÉCARTS (préfixe f2_ec_)
   ====================================================================== */
const f2_ec_n=v=>(+v).toFixed(1);
const f2_ec_R=(x,y,w,h,c,rx)=>`<rect x="${f2_ec_n(x)}" y="${f2_ec_n(y)}" width="${f2_ec_n(w)}" height="${f2_ec_n(h)}"${rx?` rx="${rx}"`:""} class="${c}"/>`;
const f2_ec_C=(x,y,r,c)=>`<circle cx="${f2_ec_n(x)}" cy="${f2_ec_n(y)}" r="${r}" class="${c}"/>`;
const f2_ec_W=(x1,y1,x2,y2,w,c)=>`<line x1="${f2_ec_n(x1)}" y1="${f2_ec_n(y1)}" x2="${f2_ec_n(x2)}" y2="${f2_ec_n(y2)}" class="${c||"v-ink"}" style="stroke-width:${w};stroke-linecap:round"/>`;
const f2_ec_PL=(pts,c,w)=>`<polyline points="${pts}" class="${c||"v-ink"}"${w?` style="stroke-width:${w};stroke-linejoin:round;stroke-linecap:round"`:""}/>`;
/* objets réels, dessinés dans un repère local : origine au pied de l'objet (milieu du sol), y vers le bas, environ 120 × 100 */
const F2_EC_OBJ={
  velo:(G)=>{ let s=G(-62,62,0)+f2_ec_C(-38,-22,21,"v-wheel")+f2_ec_C(38,-22,21,"v-wheel")+f2_ec_C(-38,-22,6,"v-block")+f2_ec_C(38,-22,2.5,"v-pt");
    s+=f2_ec_PL("-38,-22 -4,-22 -14,-58 -38,-22","v-ink",2.4)+f2_ec_W(-12,-54,26,-58,2.4)+f2_ec_W(-4,-22,29,-50,2.4)+f2_ec_W(26,-60,30,-48,2.6)+f2_ec_W(30,-48,38,-22,2.4);
    s+=f2_ec_W(-14,-58,-16,-66,2.4)+f2_ec_W(-25,-67,-8,-67,3.4)+f2_ec_W(26,-60,23,-70,2.4)+f2_ec_W(21,-71,35,-71,3);
    s+=`<polygon points="2.6,-27.6 22.4,-44.4 17.9,-49.7 -1.9,-32.9" class="v-block"/>`+f2_ec_C(-4,-22,5,"v-wheel")+f2_ec_W(-4,-22,2,-12,2);
    return s; },
  drone:(G)=>{ let s=f2_ec_W(-16,-30,-46,-36,3)+f2_ec_W(16,-30,46,-36,3)+f2_ec_R(-52,-44,12,8,"v-block",2)+f2_ec_R(40,-44,12,8,"v-block",2);
    s+=`<ellipse cx="-46" cy="-47" rx="22" ry="3.5" class="v-box"/><ellipse cx="46" cy="-47" rx="22" ry="3.5" class="v-box"/>`;
    s+=f2_ec_W(-12,-20,-20,0,2)+f2_ec_W(12,-20,20,0,2)+f2_ec_W(-27,0,-13,0,2.4)+f2_ec_W(13,0,27,0,2.4);
    s+=f2_ec_R(-20,-38,40,20,"v-body",6)+f2_ec_C(0,-12,6,"v-block")+f2_ec_C(0,-12,2.5,"v-pt");
    return s; },
  portail:(G)=>{ let s=G(-64,64,0)+f2_ec_R(52,-80,10,80,"v-body")+f2_ec_R(-58,-64,96,54,"v-box");
    for(let x=-46;x<=26;x+=12) s+=L(x,-64,x,-10,"v-thin");
    s+=L(-58,-37,38,-37,"v-thin")+f2_ec_C(-44,-5,5,"v-wheel")+f2_ec_C(24,-5,5,"v-wheel")+f2_ec_R(38,-26,14,26,"v-block",2);
    return s; },
  aspirateur:(G)=>{ let s=G(-64,64,0)+`<path d="M-54 -26 L-54 -13 A54 11 0 0 0 54 -13 L54 -26" class="v-body"/>`;
    s+=`<ellipse cx="0" cy="-26" rx="54" ry="12" class="v-box"/>`+f2_ec_R(-9,-38,22,11,"v-block",3)+`<ellipse cx="2" cy="-38" rx="11" ry="3" class="v-block"/>`;
    s+=`<path d="M-54 -20 A54 12 0 0 0 -10 -8.2" class="v-thin"/>`;
    return s; },
  montecharge:(G)=>{ let s=G(-52,52,0)+f2_ec_R(-44,-108,88,8,"v-body")+L(-36,-100,-36,0,"v-ink")+L(36,-100,36,0,"v-ink");
    s+=L(0,-82,0,-66,"v-thin")+f2_ec_C(0,-90,8,"v-wheel")+f2_ec_C(0,-90,2.5,"v-pt");
    s+=f2_ec_R(-28,-66,56,42,"v-body",2)+f2_ec_R(-12,-46,24,22,"v-block")+f2_ec_R(-34,-62,6,10,"v-block")+f2_ec_R(28,-62,6,10,"v-block");
    return s; },
  volet:(G)=>{ let s=f2_ec_R(-44,-84,88,78,"v-box")+L(0,-84,0,-6,"v-thin")+f2_ec_R(-44,-84,88,42,"v-block");
    for(let y=-78;y<-42;y+=6) s+=L(-44,y,44,y,"v-thin");
    s+=f2_ec_R(-44,-44,88,4,"v-body")+f2_ec_R(-50,-100,100,16,"v-body",3)+f2_ec_R(-52,-6,104,6,"v-body");
    return s; },
  trott:(G)=>{ let s=G(-62,62,0)+f2_ec_C(-42,-11,11,"v-wheel")+f2_ec_C(-42,-11,5,"v-block")+f2_ec_C(44,-11,11,"v-wheel")+f2_ec_C(44,-11,2.5,"v-pt");
    s+=f2_ec_R(-42,-24,74,8,"v-body",3)+f2_ec_W(30,-18,44,-11,3)+f2_ec_W(32,-20,24,-90,3.4)+f2_ec_W(12,-90,36,-90,3.6);
    return s; },
  pompe:(G)=>{ let s=G(-62,62,0)+f2_ec_PL("-56,-74 -56,0 8,0 8,-74","v-ink",2.2);
    s+=`<path d="M-55 -46 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0" class="v-n" style="stroke-width:1.6"/>`;
    s+=f2_ec_R(-42,-26,28,24,"v-block",4)+f2_ec_R(-36,-34,16,8,"v-body",2)+f2_ec_PL("-28,-34 -28,-90 46,-90 46,-72","v-ink",4)+L(46,-66,46,-42,"v-n","a");
    return s; },
  bras:(G)=>{ let s=G(-62,62,0)+f2_ec_R(-46,-10,44,10,"v-body",2)+f2_ec_R(-36,-24,24,14,"v-block",2);
    s+=bar(-24,-26,-8,-76)+bar(-8,-76,40,-62)+piv(-24,-26)+piv(-8,-76)+piv(40,-62);
    s+=f2_ec_W(43,-64,54,-71,3)+f2_ec_W(43,-60,54,-53,3)+f2_ec_W(54,-71,60,-66,3)+f2_ec_W(54,-53,60,-58,3);
    return s; },
  chauffe:(G)=>{ let s=G(-56,56,0)+f2_ec_W(-14,-14,-18,0,2.4)+f2_ec_W(14,-14,18,0,2.4);
    s+=f2_ec_PL("-8,-12 -8,-6 -46,-6","v-ink",3)+f2_ec_PL("8,-12 8,-6 46,-6","v-ink",3)+f2_ec_R(-24,-106,48,94,"v-body",16);
    s+=f2_ec_PL("-6,-24 -6,-30 6,-34 -6,-38 6,-42 -6,-46 6,-50 -6,-54","v-thin")+f2_ec_R(-10,-88,20,10,"v-block",2);
    return s; },
  moteur:(G)=>{ let s=G(-62,62,0)+f2_ec_R(-56,-8,112,8,"v-body")+f2_ec_R(-38,-18,14,10,"v-body")+f2_ec_R(0,-18,14,10,"v-body");
    s+=f2_ec_R(-44,-62,58,46,"v-body",6); for(let x=-36;x<=6;x+=7) s+=L(x,-60,x,-18,"v-thin");
    s+=f2_ec_R(14,-52,8,26,"v-block",2)+f2_ec_W(22,-39,48,-39,4.5)+f2_ec_R(-24,-72,20,10,"v-block",2);
    return s; },
  tapis:(G)=>{ let s=G(-62,62,0)+L(-40,-28,-40,0,"v-ink")+L(40,-28,40,0,"v-ink");
    s+=`<path d="M-46 -48 L46 -48 A10 10 0 0 1 46 -28 L-46 -28 A10 10 0 0 1 -46 -48 Z" class="v-box"/>`;
    s+=f2_ec_C(-46,-38,7,"v-wheel")+f2_ec_C(46,-38,7,"v-wheel")+f2_ec_C(-46,-38,2.5,"v-pt")+f2_ec_C(46,-38,2.5,"v-pt")+f2_ec_R(-16,-70,30,22,"v-block",2);
    return s; },
  robot:(G)=>{ let s=G(-62,62,0)+f2_ec_R(-46,-42,70,30,"v-body",5)+`<path d="M24 -38 L48 -4 L24 -4 Z" class="v-block"/>`+f2_ec_R(-40,-50,16,8,"v-block",2);
    s+=f2_ec_C(-28,-12,12,"v-wheel")+f2_ec_C(-28,-12,2.5,"v-pt")+f2_ec_C(8,-12,12,"v-wheel")+f2_ec_C(8,-12,2.5,"v-pt");
    return s; },
  porte:(G)=>{ let s=G(-62,62,0)+f2_ec_R(-56,-104,112,104,"v-ink")+f2_ec_R(-14,-112,28,8,"v-block",2);
    s+=f2_ec_R(-52,-100,44,100,"v-box")+f2_ec_R(8,-100,44,100,"v-box");
    s+=L(-44,-58,-28,-74,"v-thin")+L(-40,-46,-20,-66,"v-thin")+L(16,-58,32,-74,"v-thin")+L(20,-46,40,-66,"v-thin");
    s+=L(-12,-88,-30,-88,"v-n","a")+L(12,-88,30,-88,"v-n","a");
    return s; },
  store:(G)=>{ let s=wall(-46,-110,0)+G(-46,62,0)+f2_ec_R(-46,-102,16,14,"v-body",2);
    s+=`<polygon points="-30,-100 56,-72 56,-64 -30,-92" class="v-block"/>`+f2_ec_R(50,-68,8,16,"v-body",1);
    s+=f2_ec_W(-44,-62,8,-78,2.4)+f2_ec_W(8,-78,52,-68,2.4)+f2_ec_C(8,-78,3,"v-wheel");
    return s; },
  treuil:(G)=>{ let s=plafond(-56,56,-84)+f2_ec_R(-6,-84,12,16,"v-body")+f2_ec_R(-44,-70,24,20,"v-body",3)+f2_ec_W(-20,-60,0,-60,3);
    s+=f2_ec_C(0,-60,13,"v-wheel")+f2_ec_C(0,-60,2.5,"v-pt")+L(13,-60,13,-24,"v-thin")+f2_ec_R(0,-24,26,24,"v-block",2);
    return s; },
  chargeur:(G)=>{ let s=f2_ec_R(-60,-64,14,22,"v-box",2)+f2_ec_C(-53,-58,1.6,"v-pt")+f2_ec_C(-53,-48,1.6,"v-pt");
    s+=f2_ec_PL("-46,-53 -38,-53 -38,-34 -28,-34","v-ink",2)+f2_ec_R(-28,-52,38,34,"v-body",4)+`<path d="M-6 -46 L-13 -35 L-6 -35 L-12 -24" class="v-n" style="stroke-width:2"/>`;
    s+=f2_ec_PL("10,-34 22,-34","v-ink",2)+f2_ec_R(22,-46,34,28,"v-block",3)+f2_ec_R(28,-50,6,4,"v-body")+f2_ec_R(44,-50,6,4,"v-body");
    return s+G(-62,62,0)+L(-60,-14,60,-14,"v-thin"); },
  onduleur:(G)=>{ let s=G(-62,62,0)+`<polygon points="-62,-46 -42,-94 -10,-94 -30,-46" class="v-block"/>`;
    s+=L(-52,-70,-20,-70,"v-thin")+L(-46,-46,-26,-94,"v-thin")+L(-34,-58,-34,0,"v-ink")+f2_ec_PL("-24,-56 4,-56 4,-40","v-ink",2);
    s+=f2_ec_R(4,-46,46,36,"v-body",4)+`<path d="M12 -28 q6 -12 12 0 t12 0 t12 0" class="v-thin"/>`+L(27,-10,27,0,"v-ink");
    return s; },
  motored:(G)=>{ let s=G(-62,62,0)+f2_ec_R(-56,-8,112,8,"v-body")+f2_ec_R(-54,-50,46,36,"v-body",6);
    for(let x=-46;x<=-16;x+=7) s+=L(x,-48,x,-16,"v-thin");
    s+=f2_ec_R(-8,-58,34,50,"v-block",3)+f2_ec_W(26,-30,50,-30,4.5)+f2_ec_R(-40,-58,18,8,"v-block",2);
    return s; },
  batterie:(G)=>{ let s=f2_ec_R(-30,-66,14,8,"v-block",1)+f2_ec_R(16,-66,14,8,"v-block",1)+f2_ec_R(-44,-58,88,54,"v-body",5);
    for(let x=-22;x<=22;x+=22) s+=L(x,-50,x,-12,"v-thin");
    return s+T(-23,-72,"+","v-smb","middle")+T(23,-72,"−","v-smb","middle"); }
};
/* hauteur visible de chaque objet au-dessus de son pied (pour le centrer) */
const F2_EC_H={velo:72,drone:51,portail:80,aspirateur:41,montecharge:108,volet:100,trott:90,pompe:90,bras:76,chauffe:106,moteur:72,tapis:70,robot:50,porte:112,store:110,treuil:94,chargeur:64,onduleur:94,motored:58,batterie:82};
function f2_ec_obj(k,x,y,sc,ng){ return `<g transform="translate(${f2_ec_n(x)} ${f2_ec_n(y)}) scale(${sc||1})">${F2_EC_OBJ[k](ng?()=>"":ground)}</g>`; }
/* pictogrammes de source (environ 34 × 34), centrés en (x, y) */
const F2_EC_ICO={
  doc:(x,y)=>`<path d="M${x-12} ${y-16} L${x+6} ${y-16} L${x+12} ${y-10} L${x+12} ${y+16} L${x-12} ${y+16} Z" class="v-box"/><path d="M${x+6} ${y-16} L${x+6} ${y-10} L${x+12} ${y-10}" class="v-thin"/>`+[-5,1,7].map(d=>L(x-7,y+d,x+7,y+d,"v-thin")).join(""),
  chrono:(x,y)=>f2_ec_R(x-3,y-17,6,5,"v-block",1)+f2_ec_C(x,y+2,13,"v-box")+L(x,y+2,x,y-7,"v-ink")+L(x,y+2,x+6,y+5,"v-ink")+f2_ec_C(x,y+2,1.8,"v-pt"),
  meter:(x,y)=>f2_ec_R(x-15,y-13,30,26,"v-box",3)+`<path d="M${x-10} ${y+3} A10 10 0 0 1 ${x+10} ${y+3}" class="v-thin"/>`+L(x,y+3,x+6,y-5,"v-ink")+f2_ec_C(x,y+3,1.8,"v-pt"),
  pc:(x,y)=>f2_ec_R(x-16,y-15,32,22,"v-box",2)+`<path d="M${x-21} ${y+12} L${x+21} ${y+12} L${x+17} ${y+7} L${x-17} ${y+7} Z" class="v-body"/>`+`<polyline points="${x-12},${y+3} ${x-6},${y-5} ${x},${y-8} ${x+6},${y-9} ${x+12},${y-9.5}" class="v-curve" style="stroke-width:1.6"/>`,
  client:(x,y)=>f2_ec_C(x,y-8,6.5,"v-box")+`<path d="M${x-12} ${y+15} Q${x-12} ${y+1} ${x} ${y+1} Q${x+12} ${y+1} ${x+12} ${y+15} Z" class="v-box"/>`,
  balance:(x,y)=>f2_ec_R(x-15,y+6,30,7,"v-body",2)+f2_ec_R(x-9,y-12,18,10,"v-box",2)+L(x,y-2,x,y+6,"v-ink"),
  thermo:(x,y)=>f2_ec_R(x-4,y-17,8,26,"v-box",4)+f2_ec_C(x,y+11,6,"v-dot")+f2_ec_W(x,y+8,x,y-2,3,"v-t")
};
/* carte d'une valeur : pictogramme, titre, sous-titre, valeur ; o.q : valeur cherchée (cadre en pointillés, « ? ») ; lignes coupées à la largeur */
function f2_ec_cl(c,w){ const mw=w-(c.ico?56:18), out=[];
  const add=(t,cls)=>{ if(t==null) return; wrapTxt(String(t),Math.max(8,Math.floor(mw/(F2_EC_CW[cls]||7)))).forEach(l=>out.push([l,cls])); };
  add(c.t,"v-smb"); add(c.st,"v-cap"); if(c.v!=null) out.push([c.v,c.q?"v-lab c":(c.big?"v-lab":"v-lab s")]); add(c.v2,"v-cap");
  return out; }
const f2_ec_ch=(c,w)=>f2_ec_cl(c,w).reduce((a,l)=>a+(l[1].startsWith("v-lab")?18:15),0)+14;
function f2_ec_card(x,y,w,h,c){
  let s=f2_ec_R(x,y,w,h,c.q?"v-boxq":"v-box",5); const tx=x+(c.ico?48:10), ls=f2_ec_cl(c,w);
  if(c.ico) s+=F2_EC_ICO[c.ico](x+22,y+h/2);
  const tot=ls.reduce((a,l)=>a+(l[1].startsWith("v-lab")?18:15),0); let yy=y+h/2-tot/2+11;
  ls.forEach(l=>{ s+=T(tx,yy+(l[1].startsWith("v-lab")?2:0),l[0],l[1]); yy+=l[1].startsWith("v-lab")?18:15; });
  return s;
}
/* largeur approximative d'un texte (police de repli la plus large) ; texte gardé dans le cadre (6 ≤ x ≤ 394) */
const F2_EC_CW={"v-lab":9.1,"v-lab s":7.6,"v-lab a s":7.6,"v-lab c s":7.6,"v-lab a":9.1,"v-lab c":9.1,"v-cap":6.7,"v-smb":7,"v-sm":5.9};
const f2_ec_tw=(t,c)=>String(t).replace(/<[^>]+>/g,"").length*(F2_EC_CW[c]||7);
function f2_ec_Tc(x,y,t,c,a){ const w=f2_ec_tw(t,c), x1=a==="end"?x-w:a==="middle"?x-w/2:x; const dx=x1<6?6-x1:x1+w>394?394-x1-w:0; return T(x+dx,y,t,c,a||"start"); }
/* en-tête : l'objet (petit, à gauche) et des lignes [texte, classe] à droite ; renvoie {s, h} */
function f2_ec_head(obj,lines,y0){ y0=y0||6; const hv=F2_EC_H[obj], sc=Math.min(0.8,74/hv), by=y0+hv*sc+2;
  lines=lines.flatMap(l=>wrapTxt(l[0],Math.floor(254/(F2_EC_CW[l[1]||"v-cap"]||7))).map(t=>[t,l[1]]));
  let s=f2_ec_obj(obj,62,by,sc); const n=lines.length, ly=Math.max(y0+14,y0+(by-y0)/2-(n-1)*10+5);
  lines.forEach((l,i)=>s+=T(136,ly+i*20,l[0],l[1]||"v-cap"));
  return {s,h:Math.max(by+12,ly+(n-1)*20+14)};
}
/* axe gradué horizontal de lo à hi, à la hauteur ya ; o.u : unité (écrite après la dernière graduation) ;
   o.A = {v, dir, lab} : seuil de l'exigence (trait épais) et flèche vers le côté où l'exigence est satisfaite ;
   o.marks = [{v, k:"S"|"M"|"q", lab, side}] : simulation (losange bleu) au-dessus, mesure (point orange) au-dessous, « ? » ;
   o.cotes = [{a, b, lab, y}] */
function f2_ec_axe(o){
  const X0=o.X0||40, X1=o.X1||366, ya=o.ya, X=v=>X0+(v-o.lo)/(o.hi-o.lo)*(X1-X0);
  const st=o.st||niceStep(o.hi-o.lo,6), d=decOf(st); let s=L(X0-8,ya,X1+12,ya,"v-ink","k"); const tk=[];
  for(let v=Math.ceil(o.lo/st-1e-9)*st; v<=o.hi+1e-9; v+=st) tk.push(+v.toFixed(6));
  tk.forEach((v,i)=>{ const x=X(v); s+=L(x,ya-4,x,ya+4,"v-ink")+f2_ec_Tc(x,ya+19,nf(v,d)+(i===tk.length-1&&o.u?" "+o.u:""),"v-lab s","middle"); });
  if(o.A){ const x=X(o.A.v); s+=f2_ec_W(x,ya-34,x,ya+7,2.6)+L(x,ya-34,x+o.A.dir*86,ya-34,"v-n","a")+f2_ec_Tc(x,ya-64,o.A.lab,"v-lab a s","middle")+f2_ec_Tc(x+o.A.dir*43,ya-44,"exigence satisfaite","v-cap","middle"); }
  (o.cotes||[]).forEach(c=>{ const y=c.y||ya-16, xa=X(c.a), xb=X(c.b); s+=`<line x1="${f2_ec_n(xa)}" y1="${y}" x2="${f2_ec_n(xb)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((xa+xb)/2,y-5,c.lab,"v-cap","middle"); });
  let row=ya+40;   /* étiquettes sous l'axe, une rangée par repère, centrées sur leur repère */
  (o.marks||[]).forEach(m=>{ const x=X(m.v);
    if(m.k==="S"){ s+=`<path d="M${f2_ec_n(x)} ${ya-8} L${f2_ec_n(x+7)} ${ya} L${f2_ec_n(x)} ${ya+8} L${f2_ec_n(x-7)} ${ya} Z" class="m-a"/>`; if(m.lab){ s+=f2_ec_Tc(x,row,m.lab,"v-lab a s","middle"); row+=18; } }
    else if(m.k==="M"){ s+=f2_ec_C(x,ya,5.5,"v-dot"); if(m.lab){ s+=f2_ec_Tc(x,row,m.lab,"v-lab c s","middle"); row+=18; } }
    else { s+=f2_ec_C(x,ya,9,"v-boxq")+T(x,ya+4.5,"?","v-lab c s","middle"); } });
  return s;
}
/* jauge de batterie (x, y, w, h) remplie à pct % */
function f2_ec_gauge(x,y,w,h,pct){ return f2_ec_R(x+w,y+h/2-7,6,14,"v-block",2)+f2_ec_R(x,y,w,h,"v-box",4)+f2_ec_R(x+4,y+4,(w-8)*pct/100,h-8,"m-a",2); }
/* thermomètre gradué de 0 à 30 °C, pied en (x, y), niveau t */
function f2_ec_thermo(x,y,t){ const H=96, Y=v=>y-14-v/30*H; let s=f2_ec_R(x-8,y-H-24,16,H+20,"v-box",8)+f2_ec_C(x,y,13,"v-dot")+f2_ec_W(x,y-8,x,Y(t),5,"v-t");
  [0,10,20,30].forEach(v=>s+=L(x+8,Y(v),x+14,Y(v),"v-thin")+T(x+18,Y(v)+4,`${v} °C`,"v-cap")); return s; }
/* familles de causes d'écart : la situation, sans nommer la famille ; k = 0 à 7 */
function f2_ec_cause(k){
  let s="", H=206; const two=k<4||k===6, ttl=(x,t)=>T(x,22,t,"v-smb","middle");
  if(two) s+=L(200,10,200,H-10,"v-dash");
  const pc=(lines)=>f2_ec_laptop(22,44,156,84)+multi(100,lines.length>2?72:80,lines,"v-cap","middle",17);
  if(k===0){ s+=ttl(100,"dans le modèle")+pc(["guidages :","aucun frottement"])+ttl(300,"vitesse, essai par essai");
    const X0=226, Y0=160, sx=30, sim=88; s+=L(X0,Y0,X0+168,Y0,"v-ink","k")+L(X0,Y0,X0,52,"v-ink","k")+T(X0+8,58,"v","v-cap");
    s+=L(X0,sim,X0+160,sim,"v-curve")+T(X0+160,sim-8,"simulation","v-lab a s","end");
    [0.8,0.55,0.95,0.7,0.6].forEach((dv,i)=>{ const x=X0+18+i*sx, y=sim+10+dv*12; s+=f2_ec_C(x,y,5,"v-dot")+T(x,Y0+16,String(i+1),"v-lab s","middle"); });
    s+=T(X0+84,Y0+34,"essai n°","v-cap","middle")+T(X0+8,sim+44,"mesures","v-lab c s"); }
  else if(k===1){ s+=ttl(100,"dans le modèle")+pc(["résistance de l'air :","négligée"])+ttl(300,"écart simulation – mesure");
    const X0=226, Y0=164; s+=L(X0,Y0,X0+168,Y0,"v-ink","k")+L(X0,Y0,X0,52,"v-ink","k");
    [10,22,40,66,98].forEach((h,i)=>{ const x=X0+16+i*30; s+=f2_ec_R(x,Y0-h,20,h,"v-cone"); });
    s+=T(X0+166,Y0+18,"vitesse","v-cap","end")+T(X0+6,58,"écart","v-cap"); }
  else if(k===2){ s+=ttl(100,"dans le modèle")+pc(["masse :","12 kg"])+ttl(300,"prototype");
    s+=f2_ec_obj("robot",300,128,1,1)+f2_ec_R(232,128,136,10,"v-body",2)+f2_ec_R(276,140,48,10,"v-body")+f2_ec_R(258,154,84,30,"v-box",4)+T(300,175,"14,5 kg","v-lab","middle")+T(380,196,"balance","v-cap","end"); }
  else if(k===3){ s+=ttl(100,"dans le modèle")+pc(["rendement","du moteur : catalogue","d'un autre moteur"])+ttl(300,"prototype");
    s+=f2_ec_obj("moteur",300,158,1.1)+T(300,190,"moteur monté sur le prototype","v-cap","middle"); }
  else if(k===4){ s+=f2_ec_obj("portail",86,128,1)+T(86,156,"cinq essais","v-cap","middle")+T(86,172,"identiques","v-cap","middle");
    const X0=176, X1=380, ya=128, X=v=>X0+(v-12)/(1)*(X1-X0-20); s+=T(282,30,"durée mesurée à chaque essai","v-smb","middle")+L(X0-6,ya,X1+6,ya,"v-ink","k");
    [12,12.25,12.5,12.75,13].forEach(v=>s+=L(X(v),ya-4,X(v),ya+4,"v-ink")+(v%0.5===0?T(X(v),ya+20,nf(v,1)+(v===13?" s":""),"v-lab s","middle"):""));
    [12.1,12.4,12.9,12.6,12.3].forEach((v,i)=>s+=f2_ec_C(X(v),ya-16-(i%2)*18,5.5,"v-dot")+T(X(v),ya-28-(i%2)*18,String(i+1),"v-cap","middle")+L(X(v),ya-10-(i%2)*18,X(v),ya-2,"v-thin"));
    s+=T(282,ya+50,"de 12,1 s à 12,9 s","v-lab c s","middle"); }
  else if(k===5){ s+=f2_ec_R(110,40,20,12,"v-block",2)+f2_ec_C(120,112,58,"v-box"); for(let a=0;a<360;a+=30){ const p0=pol([120,112],50,a), p1=pol([120,112],56,a); s+=L(p0[0],p0[1],p1[0],p1[1],"v-thin"); }
    s+=L(120,112,120,66,"v-ink")+f2_ec_C(120,112,3,"v-pt")+L(150,14,126,36,"v-f","f")+T(156,22,"déclenché à la main","v-cap");
    s+=T(296,70,"durée relevée","v-smb","middle")+[["essai 1","12,4 s"],["essai 2","12,7 s"],["essai 3","12,5 s"]].map((r,i)=>T(232,100+i*26,r[0],"v-cap")+T(360,100+i*26,r[1],"v-lab s","end")).join(""); }
  else if(k===6){ s+=ttl(100,"prévu")+`<path d="M34 40 L154 40 L168 54 L168 176 L34 176 Z" class="v-box"/><path d="M154 40 L154 54 L168 54" class="v-thin"/>`;
    s+=T(100,64,"Cahier des charges","v-smb","middle")+L(46,74,156,74,"v-thin")+T(48,100,"essai d'autonomie","v-cap")+T(48,124,"à 20 °C","v-lab s")+L(48,146,150,146,"v-grid")+L(48,160,130,160,"v-grid")+ttl(300,"pendant l'essai");
    s+=f2_ec_obj("velo",262,178,0.85)+f2_ec_thermo(340,170,5); }
  else { s+=f2_ec_obj("velo",104,170,1.1)+T(104,196,"essai d'autonomie","v-cap","middle");
    s+=T(296,58,"charge de la batterie","v-smb","middle")+T(296,74,"au départ de l'essai","v-cap","middle")+f2_ec_gauge(226,90,132,54,80)+T(292,170,"80 %","v-lab","middle"); }
  return svg(H,s,"Situation à l'origine de l'écart");
}
/* écart et dispersion, en % de la moyenne des essais : bande de dispersion ± d (essais : points), simulation (losange) à sg·e ;
   o.tr : positions des essais en fraction de d (l'un vaut ±1) ; renvoie le contenu à placer, axe à la hauteur o.ya */
function f2_ec_disp(o){
  const ya=o.ya, m=Math.max(o.d,o.e)*1.45, X=v=>200+v/m*170, st=niceStep(2*m,5), dd=decOf(st);
  let s=f2_ec_R(X(-o.d),ya-22,X(o.d)-X(-o.d),44,"v-cone")+L(22,ya,384,ya,"v-ink","k");
  for(let v=-Math.floor(m/st+1e-9)*st; v<=m+1e-9; v+=st){ const r=+v.toFixed(6); s+=L(X(r),ya-4,X(r),ya+4,"v-ink")+(r===0?T(200,ya+38,"moyenne","v-cap","middle"):T(X(r),ya+38,(r>0?"+":"−")+nf(Math.abs(r),dd),"v-lab s","middle")); }
  s+=T(392,ya+58,"position par rapport à la moyenne des essais (%)","v-cap","end");
  s+=T(200-o.sg*(X(o.d)-200)/2,ya-30,`dispersion ± ${nf(o.d,1)} %`,"v-lab c s","middle");
  o.tr.forEach((v,i)=>s+=f2_ec_C(X(v*o.d),ya+(i%2?9:-9),4.5,"v-dot"));
  const xs=X(o.sg*o.e); s+=`<path d="M${f2_ec_n(xs)} ${ya-10} L${f2_ec_n(xs+8)} ${ya} L${f2_ec_n(xs)} ${ya+10} L${f2_ec_n(xs-8)} ${ya} Z" class="m-a"/>`;
  s+=f2_ec_Tc(xs,ya-56,`simulation : écart ${nf(o.e,1)} %`,"v-lab a s","middle")+L(xs,ya-50,xs,ya-12,"v-thin");
  return s;
}
/* étapes d'un projet : 0 cahier des charges, 1 conception (modèle), 2 prototype (essais), 3 série ; o.cur : étape en cours, o.from : première étape pas encore atteinte */
function f2_ec_projet(o){
  const W=86, gap=12, x0=7, y=58, h=134, st=[["Besoin du client","cahier des charges","doc"],["Conception","modèle, simulation","pc"],["Prototype","essais","chrono"],["Série","contrôle qualité","meter"]];
  let s="";
  st.forEach((e,i)=>{ const x=x0+i*(W+gap), fut=o.from!=null&&i>=o.from;
    s+=`<rect x="${x}" y="${y}" width="${W}" height="${h}" rx="6" class="${fut?"v-dash":i===o.cur?"v-boxq":"v-box"}"/>`;
    const t1=wrapTxt(e[0],12), t2=wrapTxt(e[1],13);
    s+=T(x+W/2,y+19,`${i+1}`,"v-lab s","middle")+F2_EC_ICO[e[2]](x+W/2,y+46)+multi(x+W/2,y+82,t1,"v-smb","middle",13)+multi(x+W/2,y+84+13*t1.length,t2,"v-cap","middle",13);
    if(fut) s+=T(x+W/2,y+h+16,"pas encore","v-cap","middle");
    if(i<3) s+=L(x+W+1,y+h/2,x+W+gap-1,y+h/2,"v-thin","k"); });
  const xc=x0+o.cur*(W+gap)+W/2; s+=`<path d="M${xc} ${y-4} L${xc-9} ${y-18} L${xc+9} ${y-18} Z" class="v-dot"/>`+f2_ec_Tc(xc,y-26,"on en est ici","v-lab c s","middle");
  return svg(y+h+24,s,"Étapes du projet : cahier des charges, conception, prototype, série ; repère sur l'étape en cours");
}
/* recalage : la valeur dans le modèle (à gauche) et sur le prototype (à droite) ; o.k "masse" | "rendement" | "tambour" */
function f2_ec_recal(o){
  let s=L(200,10,200,196,"v-dash")+T(100,22,"dans le modèle","v-smb","middle")+T(300,22,"sur le prototype","v-smb","middle");
  s+=f2_ec_laptop(22,44,156,84)+multi(100,o.pl.length>1?70:78,o.pl,"v-cap","middle",15)+T(100,o.pl.length>1?108:104,o.pv,"v-lab","middle");
  if(o.k==="masse") s+=f2_ec_obj("robot",300,128,1,1)+f2_ec_R(232,128,136,10,"v-body",2)+f2_ec_R(276,140,48,10,"v-body")+f2_ec_R(258,154,84,30,"v-box",4)+T(300,175,o.v,"v-lab","middle")+T(380,196,"pesée","v-cap","end");
  else if(o.k==="rendement") s+=f2_ec_obj("moteur",264,150,0.9)+f2_ec_R(312,56,78,58,"v-box",5)+T(351,78,"rendement","v-cap","middle")+T(351,100,o.v,"v-lab","middle")+T(300,184,"moteur au banc d'essai","v-cap","middle");
  else { const c=[300,114], r=50; s+=f2_ec_C(c[0],c[1],r,"v-wheel")+f2_ec_C(c[0],c[1],6,"v-block");
    s+=`<line x1="${c[0]}" y1="${c[1]-6}" x2="${c[0]}" y2="${c[1]-r}" class="v-cote" marker-end="url(#m-d)"/>`+T(c[0],c[1]-r-9,`R = ${o.v}`,"v-lab s","middle")+T(300,186,"tambour du tapis roulant","v-cap","middle"); }
  return svg(204,s,"Valeur du paramètre dans le modèle et sur le prototype");
}
/* étiquette d'exigence (Id + nom) reliée par un trait fin à un point (ax, ay) de l'objet */
function f2_ec_pill(x,y,w,id,nm,ax,ay){ const ls=wrapTxt(nm,Math.floor((w-14)/6.7)), h=22+14*ls.length, right=ax>x+w/2, px=right?x+w:x;
  return L(px,y+h/2,ax,ay,"v-thin")+f2_ec_C(ax,ay,2.6,"v-pt")+f2_ec_R(x,y,w,h,"v-box",6)+T(x+8,y+15,id,"v-smb")+multi(x+8,y+30,ls,"v-cap","start",14); }
/* le système du tableau de synthèse, avec ses quatre exigences repérées dessus (sans valeurs) ; k : 0 drone, 1 vélo, 2 robot aspirateur ; R = [[id, nom], …] */
function f2_ec_exig(k,R){
  let s="", H=226;
  if(k===0){ const c=[200,196], sc=1.45, G=(x,y)=>[c[0]+x*sc,c[1]+y*sc];
    s+=f2_ec_obj("drone",c[0],c[1],sc)+f2_ec_W(...G(14,-38),...G(20,-58),2)+f2_ec_C(...G(20,-58),2.5,"v-pt");
    [8,14].forEach(r=>{ const a=G(20,-58); s+=`<path d="M${f2_ec_n(a[0]+r*0.5)} ${f2_ec_n(a[1]-r*0.87)} A${r} ${r} 0 0 1 ${f2_ec_n(a[0]+r)} ${f2_ec_n(a[1])}" class="v-thin"/>`; });
    s+=L(200,112,200,60,"v-n","a");
    const P=[[6,24,R[1],200,86],[6,132,R[2],...G(0,-12)],[278,22,R[3],...G(26,-62)],[278,132,R[0],...G(8,-30)]];
    P.forEach(q=>s+=f2_ec_pill(q[0],q[1],116,`Id ${q[2][0]}`,q[2][1],q[3],q[4])); }
  else if(k===1){ const c=[200,212], sc=1.2, G=(x,y)=>[c[0]+x*sc,c[1]+y*sc];
    s+=f2_ec_obj("velo",c[0],c[1],sc);
    const P=[[6,14,R[2],...G(7,-56)],[6,110,R[3],...G(8,-33)],[278,14,R[0],...G(17,-43)],[278,110,R[1],...G(38,-22)]];
    P.forEach(q=>s+=f2_ec_pill(q[0],q[1],116,`Id ${q[2][0]}`,q[2][1],q[3],q[4])); }
  else { const c=[208,196], sc=1.25, G=(x,y)=>[c[0]+x*sc,c[1]+y*sc];
    s+=ground(112,392,c[1])+f2_ec_obj("aspirateur",c[0],c[1],sc,1)+f2_ec_R(132,c[1]-62,16,62,"v-body",3)+f2_ec_R(148,c[1]-20,6,8,"v-block");
    s+=f2_ec_R(296,c[1]-18,40,18,"v-block")+`<line x1="346" y1="${c[1]}" x2="346" y2="${c[1]-18}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
    [10,18,26].forEach(r=>{ const a=G(4,-50); s+=`<path d="M${f2_ec_n(a[0]-r*0.6)} ${f2_ec_n(a[1]-r*0.8)} A${r} ${r} 0 0 1 ${f2_ec_n(a[0]+r*0.6)} ${f2_ec_n(a[1]-r*0.8)}" class="v-thin"/>`; });
    const P=[[6,40,R[0],...G(-20,-26)],[278,14,R[1],...G(4,-72)],[278,104,R[2],316,c[1]-18],[6,124,R[3],140,c[1]-50]];
    P.forEach(q=>s+=f2_ec_pill(q[0],q[1],116,`Id ${q[2][0]}`,q[2][1],q[3],q[4])); }
  return svg(H,s,"Système étudié et ses quatre exigences");
}
/* série d'essais sur un axe gradué : un point par essai, numéroté (sans moyenne ni dispersion) ; o.obj, o.title, o.v, o.u, o.d */
function f2_ec_essais(o){
  const hd=f2_ec_head(o.obj,o.lines||[[o.title,"v-smb"],[o.sub||`${o.v.length} essais identiques (numérotés)`,"v-cap"]]), ya=hd.h+72, mn=Math.min(...o.v), mx=Math.max(...o.v), sp=mx-mn;
  const lo=mn-0.4*sp, hi=mx+0.4*sp; let s=hd.s+f2_ec_axe({lo,hi,ya,u:o.u});
  const X=v=>40+(v-lo)/(hi-lo)*326, ord=o.v.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]); let px=-99, lv=0;
  ord.forEach(([v,i],k)=>{ const x=X(v), serre=k+1<ord.length&&X(ord[k+1][0])-x<21; lv=x-px<26?(lv+1)%3:0; px=x; const y=ya-18-lv*20;   // un voisin tout près à droite : le numéro passe à gauche
    s+=L(x,y+5,x,ya-1,"v-thin")+f2_ec_C(x,y,5.5,"v-dot")+T(serre?x-9:x+9,y-4,String(i+1),"v-lab s",serre?"end":"start"); });
  return svg(ya+40,s,o.alt||`${o.title} : ${o.v.length} essais placés sur un axe gradué`);
}
/* même écart absolu sur deux systèmes : durées simulée et mesurée sur un axe du temps commun ; o.rows = [{obj, nom, S, M}], o.D */
function f2_ec_deux(o){
  const tm=niceUp(1.08*Math.max(...o.rows.map(r=>Math.max(r.S,r.M)))), x0=132, x1=384, X=t=>x0+t/tm*(x1-x0); let s="";
  o.rows.forEach((r,i)=>{ const y=30+i*92;
    s+=f2_ec_obj(r.obj,62,y+62,Math.min(0.6,62/F2_EC_H[r.obj]))+T(62,y+80,r.nom,"v-cap","middle");
    s+=f2_ec_W(x0,y+18,X(r.S),y+18,5,"v-curve")+f2_ec_W(x0,y+44,X(r.M),y+44,5,"v-me");
    s+=T(x0,y+8,`simulée : ${nf(r.S,1)} s`,"v-lab a s")+T(x0,y+64,`mesurée : ${nf(r.M,1)} s`,"v-lab c s");
    const a=X(Math.min(r.S,r.M)), b=X(Math.max(r.S,r.M)); s+=L(a,y+20,a,y+44,"v-dash")+L(b,y+18,b,y+42,"v-dash");
    s+=f2_ec_Tc(b+6,y+35,`${nf(o.D,1)} s`,"v-cap","start"); });
  const ya=212; s+=L(x0,ya,x1+8,ya,"v-ink","k"); const st=niceStep(tm,5);
  for(let t=0;t<=tm+1e-9;t+=st) s+=L(X(t),ya-4,X(t),ya+4,"v-ink")+T(X(t),ya+18,nf(t,0)+(t+st>tm+1e-9?" s":""),"v-lab s","middle");
  return svg(ya+26,s,`Deux systèmes, même écart absolu de ${nf(o.D,1)} s entre durée simulée et durée mesurée`);
}
/* chaîne alimentation – ampèremètre – moteur – réducteur – charge ; o.obj (charge), o.nom, o.Is, o.Im, o.e0 */
function f2_ec_chaineI(o){
  let s=f2_ec_R(8,30,52,40,"v-body",4)+T(34,55,"=","v-lab","middle")+f2_ec_Tc(34,90,"alimentation","v-cap","middle");
  s+=L(60,42,82,42,"v-ink")+f2_ec_C(96,42,14,"v-box")+T(96,47,"A","v-smb","middle")+L(110,42,146,42,"v-ink")+L(60,60,142,60,"v-ink");
  s+=f2_ec_C(160,50,20,"v-box")+T(160,55,"M","v-smb","middle")+T(160,90,"moteur","v-cap","middle")+f2_ec_W(180,50,206,50,4);
  s+=f2_ec_R(206,28,62,44,"v-block",4)+f2_ec_C(228,52,12,"v-wheel")+f2_ec_C(250,43,8,"v-wheel")+T(237,90,"réducteur","v-cap","middle")+f2_ec_W(268,50,290,50,4);
  s+=f2_ec_obj(o.obj,342,72,Math.min(0.6,62/F2_EC_H[o.obj]))+T(342,94,o.nom,"v-cap","middle");
  s+=T(8,124,`courant simulé : ${nf(o.Is,1)} A`,"v-lab a s")+T(8,146,`courant mesuré : ${nf(o.Im,1)} A`,"v-lab c s");
  s+=T(392,124,`η dans le modèle : ${nf(o.e0,2)}`,"v-lab a s","end")+T(392,146,"η à saisir : ?","v-lab c s","end");
  return svg(158,s,"Chaîne de puissance : alimentation, ampèremètre, moteur, réducteur de rendement η et charge entraînée");
}
/* batterie modélisée (source E et résistance interne r) alimentant les moteurs du robot ; o.E, o.Ilab, o.Ulab (mesure), o.note */
function f2_ec_batt(o){
  let s=`<rect x="16" y="32" width="160" height="150" rx="6" class="v-dash"/>`+T(22,24,"batterie (modèle)","v-cap");
  s+=L(64,60,64,90,"v-ink")+f2_ec_C(64,105,15,"v-box")+L(64,90,64,120,"v-ink")+L(64,120,64,150,"v-ink")+L(38,122,38,86,"v-n","a")+T(38,78,"E","v-lab a s","middle");
  s+=L(64,60,98,60,"v-ink")+f2_ec_R(98,51,46,18,"v-box",2)+L(144,60,176,60,"v-ink")+T(121,44,"r = ?","v-lab c s","middle")+L(64,150,176,150,"v-ink")+T(96,172,`E = ${o.E}`,"v-lab a s","middle");
  s+=f2_ec_C(176,60,3.5,"v-box")+f2_ec_C(176,150,3.5,"v-box")+L(180,60,340,60,"v-ink")+L(180,150,340,150,"v-ink");
  s+=L(194,50,236,50,"v-n","a")+T(215,42,o.Ilab,"v-lab a s","middle");
  s+=L(250,60,250,90,"v-ink")+L(250,120,250,150,"v-ink")+f2_ec_C(250,105,15,"v-box")+T(250,110,"V","v-smb","middle")+L(278,140,278,72,"v-t","c")+T(286,110,"U","v-lab c s");
  s+=L(340,60,340,85,"v-ink")+L(340,125,340,150,"v-ink")+f2_ec_C(340,105,20,"v-box")+T(340,110,"M","v-smb","middle")+T(340,174,"moteurs du robot","v-cap","middle")+T(250,174,"voltmètre","v-cap","middle");
  s+=T(16,206,o.Ulab,"v-lab c s")+(o.note?T(16,226,o.note,"v-cap"):"");
  return svg(o.note?236:216,s,"Batterie modélisée par une source de tension E en série avec sa résistance interne r, alimentant les moteurs du robot ; voltmètre aux bornes");
}
/* rendements attendu et mesuré en jauges de 0 à 100 % ; o.obj, o.nom, o.eA, o.eM */
function f2_ec_rdt(o){
  let s=f2_ec_obj(o.obj,70,120,Math.min(0.8,84/F2_EC_H[o.obj]))+T(70,142,o.nom,"v-cap","middle");
  const x0=152, x1=344, X=v=>x0+v/100*(x1-x0);
  [[o.eA,"rendement attendu","cahier des charges","m-a","v-lab a s",22],[o.eM,"rendement mesuré","banc d'essai","v-dot","v-lab c s",86]].forEach(([v,t,st,c,tc,y])=>{
    s+=T(x0,y,t,"v-smb")+T(x0,y+15,st,"v-cap")+f2_ec_R(x0,y+22,x1-x0,22,"v-box",3)+f2_ec_R(x0+2,y+24,X(v)-x0-2,18,c,2)+T(x1+6,y+38,`${v} %`,tc); });
  [0,50,100].forEach(v=>s+=L(X(v),136,X(v),142,"v-ink")+T(X(v),156,`${v} %`,"v-cap","middle"));
  s+=L(x0,136,x1,136,"v-thin")+T(200,184,"écart relatif (référence : attendu) = ?","v-lab c s","middle");
  return svg(194,s,`Rendement attendu ${o.eA} % et rendement mesuré ${o.eM} %`);
}
/* robot (vitesse cherchée) et détail d'une roue (diamètre D, fréquence de rotation N) ; o.D, o.N, o.VA */
function f2_ec_robotv(o){
  let s=T(8,22,`Exigence : v ≥ ${o.VA} km/h`,"v-lab a s")+f2_ec_obj("robot",104,170,1.25)+L(48,98,150,98,"v-t","c")+T(100,90,"v = ?","v-lab c s","middle");
  const c=[300,104], r=52; s+=ground(236,372,c[1]+r)+f2_ec_C(c[0],c[1],r,"v-wheel")+f2_ec_C(c[0],c[1],5,"v-block");
  s+=`<line x1="${c[0]-r+2}" y1="${c[1]}" x2="${c[0]+r-2}" y2="${c[1]}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(c[0],c[1]-8,`D = ${o.D} mm`,"v-lab s","middle");
  s+=arcP(c,r+12,150,40,"v-n","a")+T(c[0],c[1]-r-24,`N = ${o.N} tr/min`,"v-lab a s","middle")+T(c[0],c[1]+r+30,"roue (détail), sans glissement","v-cap","middle");
  return svg(c[1]+r+40,s,`Robot mobile et détail d'une roue de diamètre ${o.D} mm tournant à ${o.N} tr/min ; vitesse du robot cherchée`);
}
/* barres sans graduation : simulation (valeur donnée) et mesure (« ? »), écart relatif annoncé ; o.obj, o.cap, o.S, o.Mr (rapport M/S), o.lab, o.Sv */
function f2_ec_barSM(o){
  const y0=176, hS=112, hM=hS*o.Mr, xs=198, xm=300, w=56; let s=f2_ec_obj(o.obj,74,120,Math.min(0.8,84/F2_EC_H[o.obj]))+multi(74,140,o.cap,"v-cap","middle",15);
  s+=L(170,y0,384,y0,"v-ink")+f2_ec_R(xs,y0-hS,w,hS,"m-a",2)+T(xs+w/2,y0-hS-8,o.Sv,"v-lab a s","middle")+T(xs+w/2,y0+18,"simulation","v-cap","middle");
  s+=`<rect x="${xm}" y="${f2_ec_n(y0-hM)}" width="${w}" height="${f2_ec_n(hM)}" rx="2" class="v-boxq"/>`+T(xm+w/2,y0-hM/2+8,"?","v-q","middle")+T(xm+w/2,y0+18,"mesure","v-cap","middle");
  s+=L(xs+w,y0-hS,xm+w+10,y0-hS,"v-dash")+f2_ec_Tc(xm+w/2,y0-Math.max(hS,hM)-24,o.lab,"v-lab c s","middle");
  return svg(y0+28,s,"Valeur simulée connue et valeur mesurée cherchée, reliées par un écart relatif donné");
}
/* points de fonctionnement : mesure (points) et simulation (losanges) ; o.xs, o.M, o.S, o.xl, o.yl, o.obj */
function f2_ec_points(o){
  const fr=frame({xmax:o.xmax,ymax:niceUp(1.12*Math.max(...o.M,...o.S)),xl:o.xl,yl:o.yl}); let s=fr.s;
  o.xs.forEach((x,i)=>{ const X=fr.X(x), ys=fr.Y(o.S[i]), ym=fr.Y(o.M[i]); s+=L(X,ys,X,ym,"v-dash")+`<path d="M${f2_ec_n(X)} ${f2_ec_n(ys-7)} L${f2_ec_n(X+7)} ${f2_ec_n(ys)} L${f2_ec_n(X)} ${f2_ec_n(ys+7)} L${f2_ec_n(X-7)} ${f2_ec_n(ys)} Z" class="m-a"/>`+f2_ec_C(X,ym,5,"v-dot"); });
  const lx=fr.X0+12, ly=fr.Y0-fr.H+14;
  s+=`<rect x="${lx-6}" y="${ly-11}" width="112" height="40" rx="3" class="v-box"/><path d="M${lx+11} ${ly-10} L${lx+17} ${ly-4} L${lx+11} ${ly+2} L${lx+5} ${ly-4} Z" class="m-a"/>`+T(lx+28,ly,"simulation","v-cap")+f2_ec_C(lx+11,ly+15,4.5,"v-dot")+T(lx+28,ly+19,"mesure","v-cap");
  return svg(248,s,o.alt||"Mesures et simulation en plusieurs points de fonctionnement");
}
/* hypothèses du modèle repérées sur le système (k : 0 drone, 1 portail coulissant, 2 vélo) et écart observé (simulée en bleu, mesurée en orange) */
function f2_ec_hyp(k){
  let s="", H; const pill=(x,y,id,nm,ax,ay)=>f2_ec_pill(x,y,112,id,nm,ax,ay);
  const bars=(y,lab,ls,lm)=>T(16,y+11,lab,"v-cap")+f2_ec_W(150,y,150+ls,y,5,"v-curve")+f2_ec_W(150,y+16,150+lm,y+16,5,"v-me")+T(156+ls,y+4,"simulée","v-lab a s")+T(156+lm,y+20,"mesurée","v-lab c s");
  if(k===0){ H=236; const c=[150,214], sc=1.3, G=(x,y)=>[c[0]+x*sc,c[1]+y*sc];
    s+=f2_ec_obj("drone",c[0],c[1],sc)+[0,1,2].map(i=>`<path d="M${244+i*6} ${72+i*14} q10 -6 20 0 t20 0" class="v-dash"/>`).join("");
    s+=L(326,214,326,124,"v-n","a")+L(342,214,342,162,"v-t","c")+T(318,136,"simulée","v-lab a s","end")+T(318,176,"mesurée","v-lab c s","end")+T(334,230,"vitesse de montée","v-cap","middle");
    s+=pill(6,14,"H1","batterie pleine",...G(10,-30))+pill(140,14,"H2","poussée des hélices",...G(46,-47))+pill(274,14,"H4","air calme",270,92)+pill(6,72,"H3","masse du drone équipé",...G(0,-12)); }
  else if(k===1){ H=250; const c=[180,200], sc=1.3, G=(x,y)=>[c[0]+x*sc,c[1]+y*sc];
    s+=f2_ec_obj("portail",c[0],c[1],sc);
    s+=bars(222,"durée d'ouverture",110,150);
    s+=pill(6,14,"H2","masse du vantail",...G(-30,-50))+pill(6,132,"H3","frottements sur le rail",...G(-44,-2))+pill(276,14,"H1","tension du moteur",...G(45,-24))+pill(276,104,"H4","rendement du réducteur",...G(45,-10)); }
  else { H=240; const c=[200,178], sc=1.2, G=(x,y)=>[c[0]+x*sc,c[1]+y*sc];
    s+=f2_ec_obj("velo",c[0],c[1],sc)+f2_ec_R(344,66,16,58,"v-box",8)+f2_ec_C(352,128,10,"v-dot")+f2_ec_W(352,122,352,86,5,"v-t");
    s+=bars(204,"autonomie",140,98);
    s+=pill(6,14,"H1","énergie de la batterie",...G(16,-42))+pill(6,100,"H2","masse du vélo et du cycliste",...G(-16,-67))+pill(276,14,"H4","température",352,66)+pill(276,148,"H3","parcours plat",...G(50,0)); }
  return svg(H,s,"Système étudié avec les hypothèses H1 à H4 du modèle repérées, et l'écart observé entre simulation et mesure");
}
/* trottinette : énergie fournie par la batterie (mesurée), énergie mécanique à la roue (modèle), rendement global à recaler */
function f2_ec_trottE(o){
  return f2_ec_fiche({obj:"trott",cap:["Trottinette","parcours d'essai"],cards:[{ico:"meter",t:"Batterie",st:"énergie fournie (essai)",v:`${o.Emes} Wh`},{t:"Chaîne de puissance",st:"rendement global à recaler",v:"η = ?",q:true,v2:`valeur actuelle du modèle : ${nf(o.e0,2)}`},{ico:"pc",t:"Roue",st:"énergie mécanique (modèle)",v:`${o.Wt} Wh`}],
    alt:`Trottinette : la batterie a fourni ${o.Emes} Wh, le modèle calcule ${o.Wt} Wh à la roue ; rendement global à recaler`});
}
/* fiche d'un système : l'objet réel à gauche (avec sa légende), les valeurs de l'énoncé dans des cartes à droite ;
   o.obj, o.sc, o.cap = [ligne 1, ligne 2], o.cards = [{ico, t, st, v, v2, q, big}], o.note (texte sous l'objet) */
function f2_ec_fiche(o){
  const n=o.cards.length, gap=7, hs=o.cards.map(c=>c.h||f2_ec_ch(c,234)), Hc=hs.reduce((a,b)=>a+b,0)+gap*(n-1);
  const sc=o.sc||1, hv=F2_EC_H[o.obj]*sc, c1=o.cap?wrapTxt(o.cap[0],21):[], c2=o.cap&&o.cap[1]?wrapTxt(o.cap[1],22):[], capH=(o.cap?20+15*(c1.length-1)+15*c2.length:0)+(o.note?16*o.note.length+4:0), blk=hv+10+capH, H=Math.max(150,Math.min(280,Math.max(Hc,blk)+16));
  let s="", y=(H-Hc)/2;
  o.cards.forEach((c,i)=>{ s+=f2_ec_card(160,y,234,hs[i],c); y+=hs[i]+gap; });
  const by=(H-blk)/2+hv;
  s+=f2_ec_obj(o.obj,78,by,sc);
  let yc=by+24;
  if(o.cap){ c1.forEach((l,i)=>{ if(i) yc+=15; s+=T(78,yc,l,"v-smb","middle"); }); c2.forEach(l=>{ yc+=15; s+=T(78,yc,l,"v-cap","middle"); }); yc+=4; }
  (o.note||[]).forEach(l=>{ yc+=16; s+=T(78,yc,l,"v-lab c s","middle"); });
  return svg(H,s,o.alt||"Système étudié et valeurs de l'énoncé");
}

/* bulle de dialogue (x, y, w, h) dont la pointe va vers (px, py), partant du bas entre x+a et x+a+20 */
function f2_ec_bulle(x,y,w,h,px,py,a){ const r=10, x1=x+w, y1=y+h;
  return `<path d="M${x+r} ${y} H${x1-r} Q${x1} ${y} ${x1} ${y+r} V${y1-r} Q${x1} ${y1} ${x1-r} ${y1} H${x+a+20} L${px} ${py} L${x+a} ${y1} H${x+r} Q${x} ${y1} ${x} ${y1-r} V${y+r} Q${x} ${y} ${x+r} ${y} Z" class="v-box"/>`; }
/* écran d'ordinateur portable (logiciel de simulation) : cadre (x, y, w, h), contenu libre */
function f2_ec_laptop(x,y,w,h,inner){
  return f2_ec_R(x,y,w,h,"v-box",5)+f2_ec_R(x+7,y+7,w-14,h-14,"v-block",2)+`<path d="M${x-10} ${y+h+12} L${x+w+10} ${y+h+12} L${x+w-2} ${y+h} L${x+2} ${y+h} Z" class="v-body"/>`+(inner||"");
}
/* d'où vient la valeur ? l'objet à gauche, la source à droite (sans dire de quel type de performance il s'agit)
   o.obj, o.cap, o.k : "req" | "client" | "cdc" | "chrono" | "piste" | "watt" | "pc" | "pcc" ; o.lines, o.val, o.title */
function f2_ec_source(o){
  let s="", H=200;
  if(o.k==="piste"){ H=196; const y=146;
    s+=ground(10,392,y)+f2_ec_obj("velo",74,y,0.95,1)+L(356,y,356,82,"v-ink")+`<path d="M356 82 L388 92 L356 102 Z" class="v-block"/>`;
    s+=T(74,y-82,"départ : batterie pleine","v-cap","middle")+T(380,y-72,"arrêt : batterie vide","v-cap","end");
    s+=L(74,y+16,74,y+42,"v-dash")+L(356,y+16,356,y+42,"v-dash")+`<line x1="74" y1="${y+36}" x2="356" y2="${y+36}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(215,y+30,o.val,"v-lab s","middle");
    return svg(H,s,`Vélo à assistance électrique sur une piste d'essai : il parcourt ${o.val} entre le départ, batterie pleine, et l'arrêt, batterie vide`); }
  const by=o.obj==="drone"?150:166; s+=f2_ec_obj(o.obj,90,by,o.sc||1.1)+T(90,by+(o.obj==="drone"?26:30),o.cap,"v-cap","middle");
  if(o.k==="req"){ s+=T(296,36,"diagramme des exigences","v-cap","middle")+f2_ec_R(206,46,180,96,"v-box",3)+T(296,63,"«requirement»","v-ster","middle")+T(296,81,"Autonomie","v-smb","middle");
    s+=L(206,90,386,90,"v-thin")+T(216,108,'Id = "1.1"',"v-sm")+T(216,126,`Text = "${o.txt}"`,"v-sm"); }
  else if(o.k==="client"){ s+=`<g transform="translate(226 136) scale(2.2)">${F2_EC_ICO.client(0,0)}</g>`+T(226,190,"le client","v-cap","middle");
    s+=f2_ec_bulle(250,22,142,66,240,104,22)+multi(321,45,o.lines,"v-smb","middle",16); }
  else if(o.k==="cdc"){ s+=`<path d="M208 20 L376 20 L392 36 L392 176 L208 176 Z" class="v-box"/><path d="M376 20 L376 36 L392 36" class="v-thin"/>`;
    s+=T(300,44,"Cahier des charges","v-smb","middle")+L(222,54,378,54,"v-thin")+T(222,76,o.title,"v-cap")+multi(222,102,o.lines,"v-lab s","start",20);
    for(let yy=146;yy<=162;yy+=16) s+=L(222,yy,360-(yy-146)*3,yy,"v-grid"); }
  else if(o.k==="chrono"){ s+=f2_ec_R(290,26,20,12,"v-block",2)+f2_ec_C(300,98,58,"v-box");
    for(let a=0;a<360;a+=30){ const p0=pol([300,98],50,a), p1=pol([300,98],56,a); s+=L(p0[0],p0[1],p1[0],p1[1],"v-thin"); }
    s+=f2_ec_R(254,84,92,32,"v-block",4)+T(300,107,o.val,"v-lab","middle")+T(300,178,"chronomètre","v-cap","middle"); }
  else if(o.k==="watt"){ s+=f2_ec_R(238,44,136,72,"v-box",6)+f2_ec_R(252,58,108,44,"v-block",3)+T(306,87,o.val,"v-lab","middle")+T(306,138,"wattmètre","v-cap","middle");
    s+=f2_ec_PL(`238,64 72,64 72,${by-79}`,"v-thin")+f2_ec_PL(`238,76 80,76 80,${by-79}`,"v-thin"); }
  else if(o.k==="pc"){ s+=f2_ec_laptop(210,26,172,112)+T(296,56,o.title,"v-cap","middle")+L(232,66,360,66,"v-grid")+T(296,90,o.lines[0],"v-cap","middle")+T(296,116,o.lines[1],"v-lab","middle")+T(296,178,"logiciel de simulation","v-cap","middle"); }
  else if(o.k==="pcc"){ s+=f2_ec_laptop(210,26,172,112);
    const X0=228, Y0=124, Wd=136, Hd=78, vf=0.86/1.15; s+=L(X0,Y0,X0+Wd,Y0,"v-thin","k")+L(X0,Y0,X0,Y0-Hd,"v-thin","k");
    const pts=[]; for(let i=0;i<=40;i++){ const t=i/40; pts.push(`${f2_ec_n(X0+t*(Wd-8))},${f2_ec_n(Y0-Hd*vf*(1-Math.exp(-5*t)))}`); }
    s+=`<polyline points="${pts.join(" ")}" class="v-curve" style="stroke-width:2"/>`+L(X0,Y0-Hd*vf,X0+Wd-8,Y0-Hd*vf,"v-dash")+T(X0+Wd-10,Y0-Hd*vf-6,o.val,"v-lab s","end")+T(X0+4,Y0-Hd+6,"v","v-cap")+T(X0+Wd-2,Y0-6,"t","v-cap","end");
    s+=T(296,178,"logiciel de simulation","v-cap","middle"); }
  return svg(H,s,o.alt||"Système étudié et origine de la valeur");
}

/* ======================================================================
   ÉCARTS ATTENDU / MESURÉ / SIMULÉ — ana-ecarts
   ====================================================================== */
/* performances : s (système), g (grandeur), a (article), f (féminin), u (unité), d (décimales affichées), dir (+1 : « au moins », −1 : « au plus »), A (valeurs attendues) */
const PERF=[
  {o:"velo",s:"un vélo à assistance électrique",g:"autonomie",a:"l'",f:1,u:"km",d:1,dir:1,A:[40,50,60,70]},
  {o:"drone",s:"un drone de surveillance",g:"durée de vol",a:"la ",f:1,u:"min",d:1,dir:1,A:[20,25,30]},
  {o:"portail",s:"un portail motorisé",g:"durée d'ouverture",a:"la ",f:1,u:"s",d:1,dir:-1,A:[12,15,18,20]},
  {o:"aspirateur",s:"un robot aspirateur",g:"autonomie",a:"l'",f:1,u:"min",d:0,dir:1,A:[60,90,120]},
  {o:"montecharge",s:"un monte-charge",g:"vitesse de montée",a:"la ",f:1,u:"m/s",d:2,dir:1,A:[0.5,0.6,0.8,1]},
  {o:"volet",s:"un volet roulant",g:"durée de fermeture",a:"la ",f:1,u:"s",d:1,dir:-1,A:[20,25,30]},
  {o:"trott",s:"une trottinette électrique",g:"consommation",a:"la ",f:1,u:"Wh/km",d:1,dir:-1,A:[12,15,18]},
  {o:"pompe",s:"une pompe de relevage",g:"débit",a:"le ",f:0,u:"L/min",d:1,dir:1,A:[40,60,80]},
  {o:"bras",s:"un bras robotisé",g:"erreur de positionnement",a:"l'",f:1,u:"mm",d:2,dir:-1,A:[0.5,1,2]},
  {o:"chauffe",s:"un chauffe-eau",g:"durée de chauffe",a:"la ",f:1,u:"min",d:0,dir:-1,A:[90,120,150]}];
const dirT=p=>p.dir>0?"au moins":"au plus";
/* figures : nom du système sans article, pictogramme de la mesure, cartes attendue / mesurée / simulée */
const f2_ec_sys=p=>p.s.replace(/^une? /,""), f2_ec_mi=p=>/^(s|min)$/.test(p.u)?"chrono":"meter";
const f2_ec_cA=(v,st)=>({ico:"doc",t:"Attendue",st:st||"cahier des charges",v}), f2_ec_cM=(p,v,st)=>({ico:f2_ec_mi(p),t:"Mesurée",st:st||"essai du prototype",v}), f2_ec_cS=(v,st)=>({ico:"pc",t:"Simulée",st:st||"modèle (simulation)",v});
const pv=(p,x)=>`${nf(x,p.d)} ${p.u}`;
const agr=(p,w)=>w+(p.f?"e":"");
const okDir=(p,x,A)=>p.dir>0?x>=A:x<=A;
const cmpS=(p,x,A)=>okDir(p,x,A)?(p.dir>0?"≥":"≤"):(p.dir>0?"<":">");
const QAMS={AM:"le système réel satisfait le cahier des charges",MS:"le modèle est fidèle au système réel",AS:"le modèle prévoit le respect du cahier des charges"};
const QQ={AM:"Le système réel satisfait-il le cahier des charges ?",MS:"Le modèle est-il fidèle au système réel ?",AS:"Le modèle prévoit-il le respect du cahier des charges ?"};
const PAIR={AM:"mesurée et attendue",MS:"simulée et mesurée",AS:"simulée et attendue"};
const RECAP="Attendu–mesuré : le système réel satisfait-il le cahier des charges ? Mesuré–simulé : le modèle est-il fidèle au système réel ? Attendu–simulé : le modèle prévoit-il le respect du cahier des charges ?";
const NDEF="Les essais ne mettent pas le modèle en défaut", DEF="Les essais mettent le modèle en défaut : l'écart dépasse la dispersion des essais";
/* réponses indicielles */
const CURV=[
  {s:"la vitesse d'un tapis roulant",yl:"v (m/s)",u:"m/s",d:2,vf:[0.5,0.6,0.8],tau:[0.2,0.3,0.4]},
  {s:"la vitesse de rotation d'un moteur",yl:"ω (rad/s)",u:"rad/s",d:0,vf:[150,200,250],tau:[0.1,0.15,0.2]},
  {s:"la vitesse d'un robot mobile",yl:"v (m/s)",u:"m/s",d:2,vf:[1,1.2,1.5],tau:[0.3,0.4,0.5]},
  {s:"la vitesse de montée d'une cabine d'ascenseur",yl:"v (m/s)",u:"m/s",d:2,vf:[0.8,1,1.2],tau:[0.4,0.5,0.6]}];
const CURV2=[{s:"la position angulaire d'un bras de robot",yl:"θ (°)",u:"°",yf:[60,90,120]},{s:"la position d'un chariot d'axe linéaire",yl:"x (mm)",u:"mm",yf:[100,150,200]},{s:"l'altitude d'un drone",yl:"z (m)",u:"m",yf:[5,10,20]}];
const wu=(x,u,d)=>`${nf(x,d==null?2:d)}${u==="°"?"":" "}${u}`;
const ord1=(v,tau)=>t=>v*(1-Math.exp(-t/tau));
const ord2=(K,z,wn)=>{ const wd=wn*Math.sqrt(1-z*z), c=z/Math.sqrt(1-z*z); return t=>K*(1-Math.exp(-z*wn*t)*(Math.cos(wd*t)+c*Math.sin(wd*t))); };
/* bruit de mesure (nul au départ) */
function noisy(f,A,tm){ const p1=Math.random()*6.28, p2=Math.random()*6.28, w1=2*Math.PI*7.3/tm, w2=2*Math.PI*12.7/tm; return t=>f(t)+A*(Math.sin(w1*t+p1)+0.5*Math.sin(w2*t+p2))*(1-Math.exp(-t/(0.06*tm))); }
/* n essais autour d'une valeur de base, moyenne exacte à d décimales */
function trials(b,d,n){ for(let k=0;k<200;k++){ const e=shuffle([-0.04,-0.03,-0.015,0,0.01,0.025,0.035]).slice(0,n), v=e.map(x=>r2(b*(1+x),d)), m=r2(v.reduce((a,c)=>a+c,0)/n,d); v[n-1]=r2(n*m-v.slice(0,n-1).reduce((a,c)=>a+c,0),d);
    const mean=v.reduce((a,c)=>a+c,0)/n, dev=Math.max(...v.map(x=>Math.abs(x-mean)))/mean; if(Math.abs(mean-m)<1e-9&&dev>0.01&&dev<0.06&&new Set(v).size===n) return v; } throw new Error("essais"); }
const moy=v=>v.reduce((a,c)=>a+c,0)/v.length;
const disp=v=>{ const m=moy(v); return Math.max(...v.map(x=>Math.abs(x-m)))/m*100; };

const EC1=[
  /* triangle : quel écart pour quelle question */
  ()=>{ const nums=shuffle(["1","2","3"]), E={AM:nums[0],MS:nums[1],AS:nums[2]}, fig=fx_ecart_triangle({num:E}), k=rnd(["AM","MS","AS"]);
    const W={AM:"entre performances attendues et mesurées",MS:"entre performances mesurées et simulées",AS:"entre performances attendues et simulées"};
    if(Math.random()<0.5) return {fig,q:`À quelle question l'écart ${E[k]} permet-il de répondre ?`,type:"ch",...mc(QQ[k],[...["AM","MS","AS"].filter(x=>x!==k).map(x=>QQ[x]),"Les mesures sont-elles reproductibles d'un essai à l'autre ?"]),
      expl:`L'écart ${E[k]} se calcule ${W[k]} : il répond à la question « ${QQ[k]} ». ${RECAP}`};
    return {fig,q:`Pour savoir si ${QAMS[k]}, quel écart faut-il évaluer ?`,type:"ch",ch:["Écart 1","Écart 2","Écart 3"],ok:+E[k]-1,
      expl:`Il faut comparer les performances ${W[k].replace("entre performances ","")} : c'est l'${F("écart "+E[k])}. ${RECAP}`}; },
  /* nature d'une performance : attendue, mesurée ou simulée */
  ()=>{ const C=[
      ["Le diagramme des exigences d'un vélo à assistance électrique indique « autonomie ≥ 40 km ».",0,{obj:"velo",k:"req",cap:"vélo à assistance électrique",txt:"autonomie ≥ 40 km"}],
      ["Le client impose que le portail s'ouvre en moins de 15 s.",0,{obj:"portail",k:"client",cap:"portail motorisé",lines:["Le portail doit","s'ouvrir en moins","de 15 s !"]}],
      ["Le cahier des charges fixe une vitesse de montée d'au moins 0,8 m/s pour le monte-charge.",0,{obj:"montecharge",sc:1,k:"cdc",cap:"monte-charge",title:"Monte-charge",lines:["vitesse de montée :","au moins 0,8 m/s"]}],
      ["Sur le prototype du portail, un chronomètre relève 13,2 s pour une ouverture complète.",1,{obj:"portail",k:"chrono",cap:"prototype du portail",val:"13,2 s"}],
      ["Un essai sur piste donne 43 km d'autonomie au vélo, parti batterie pleine.",1,{k:"piste",val:"43 km"}],
      ["Au banc d'essai, un wattmètre indique que le moteur absorbe 245 W.",1,{obj:"moteur",k:"watt",cap:"moteur au banc d'essai",val:"245 W"}],
      ["Le logiciel de simulation multiphysique prévoit une ouverture du portail en 14,1 s.",2,{obj:"portail",k:"pc",cap:"portail motorisé",title:"simulation multiphysique",lines:["ouverture du portail :","14,1 s"]}],
      ["Une fois lancé, le modèle du drone calcule une durée de vol de 27 min.",2,{obj:"drone",k:"pc",cap:"drone de surveillance",title:"modèle du drone",lines:["durée de vol :","27 min"]}],
      ["La courbe obtenue en faisant tourner le modèle du monte-charge se stabilise à 0,86 m/s.",2,{obj:"montecharge",sc:1,k:"pcc",cap:"monte-charge",val:"0,86 m/s"}]];
    const [t,k,fo]=rnd(C), ch=["Une performance attendue","Une performance mesurée","Une performance simulée"];
    const why=["elle est fixée par le client, dans le cahier des charges (diagramme des exigences)","elle est relevée lors d'un essai sur le système réel ou sur un prototype","elle est calculée par un modèle du système"];
    return {fig:f2_ec_source(fo),ctx:t,q:"De quel type de performance s'agit-il ?",type:"ch",ch,ok:k,expl:`${HL(ch[k])} : ${why[k]}.`}; },
  /* choisir le bon écart (valeurs sur la fiche du système), puis le calculer */
  ()=>{ const p=rnd(PERF);
    const o=draw(()=>{ const A=rnd(p.A), M=r2(A*(1+rnd([1,-1])*rnd([3,5,6,8,10,12])/100),p.d), S=r2(M*(1+rnd([1,-1])*rnd([4,6,8,10,15])/100),p.d); return {A,M,S}; },
      o=>{ const e=[ecart(o.M,o.A),ecart(o.S,o.M),ecart(o.S,o.A),ecart(o.M,o.S),ecart(o.A,o.M),ecart(o.A,o.S)]; return e.every(x=>x>0.5)&&new Set(e.map(x=>x.toFixed(1))).size===6; });
    const k=rnd(["AM","MS","AS"]), [x,r,rn]={AM:[o.M,o.A,"la performance attendue"],MS:[o.S,o.M,"la performance mesurée"],AS:[o.S,o.A,"la performance attendue"]}[k], e=ecart(x,r);
    const fig=f2_ec_fiche({obj:p.o,cap:[cap(p.g),f2_ec_sys(p)],cards:[f2_ec_cA(`${dirT(p)} ${pv(p,o.A)}`),f2_ec_cM(p,pv(p,o.M)),f2_ec_cS(pv(p,o.S))],alt:`${cap(p.g)} d'${p.s} : attendue ${dirT(p)} ${pv(p,o.A)}, mesurée ${pv(p,o.M)}, simulée ${pv(p,o.S)}`});
    return {fig,ctx:`Étude d'${p.s}.`,q:`Calcule l'écart relatif qui permet de savoir si ${QAMS[k]}, en prenant ${rn} comme référence.`,type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",
      expl:`Pour savoir si ${QAMS[k]}, on compare les performances ${PAIR[k]}. ${F(`écart = ${FRAC("|valeur − référence|","référence")} × 100`)} = ${FRAC(`|${nf(x,p.d)} − ${nf(r,p.d)}|`,nf(r,p.d))} × 100 = ${U(e,"%")}.`}; },
  /* un écart ne dit pas si l'exigence est satisfaite : regarder le sens */
  ()=>{ const p=rnd(PERF), A=rnd(p.A), o=draw(()=>{ const M=r2(A*(1+rnd([1,-1])*rnd([4,5,6,8,10,12])/100),p.d); return {M,e:ecart(M,A)}; },o=>o.e>=3), ok=okDir(p,o.M,A);
    const hd=f2_ec_head(p.o,[[`Exigence : ${dirT(p)} ${pv(p,A)}`,"v-lab a s"],[`Essai : ${pv(p,o.M)}`,"v-lab s"],[`écart relatif avec l'attendu : ${nf(o.e,1)} %`,"v-cap"]]), ya=hd.h+74, k=o.e/100, lo=A*(1-1.75*k), hi=A*(1+1.75*k);
    const fig=svg(ya+52,hd.s+f2_ec_axe({lo,hi,ya,u:p.u,A:{v:A,dir:p.dir,lab:`seuil : ${pv(p,A)}`},marks:[{v:A*(1-k),k:"q"},{v:A*(1+k),k:"q"}],cotes:[{a:A*(1-k),b:A,lab:`${nf(o.e,1)} %`},{a:A,b:A*(1+k),lab:`${nf(o.e,1)} %`}]})
      +T(200,ya+44,`Un écart de ${nf(o.e,1)} % : de quel côté du seuil est l'essai ?`,"v-cap","middle"),`${cap(p.g)} d'${p.s} : seuil de l'exigence et deux positions possibles de l'essai, à ${nf(o.e,1)} % de part et d'autre du seuil`);
    return {fig,ctx:`Exigence pour ${p.s} : ${p.a}${p.g} doit être d'${dirT(p)} ${pv(p,A)}. Essai sur le système réel : ${pv(p,o.M)}, soit un écart relatif de ${nf(o.e,1)} % avec la valeur attendue.`,
      q:"L'exigence est-elle satisfaite par le système réel ?",type:"ch",ch:YN,ok:ok?0:1,
      expl:`L'écart relatif, toujours positif, ne dit pas de quel côté du seuil se trouve la mesure : il faut comparer la mesure au seuil, dans le sens de l'exigence (« ${dirT(p)} »). ${pv(p,o.M)} ${cmpS(p,o.M,A)} ${pv(p,A)} : ${ok?`l'exigence est satisfaite, avec une marge de ${nf(o.e,1)} %.`:"l'exigence n'est pas satisfaite."}`}; },
  /* famille de causes d'un écart */
  ()=>{ const C=[
      ["Le modèle ne contient aucun frottement dans les guidages ; la vitesse simulée est un peu supérieure à la vitesse mesurée, à chaque essai.",0],
      ["Le modèle néglige la résistance de l'air ; l'écart entre simulation et mesure augmente avec la vitesse.",0],
      ["La masse saisie dans le modèle (12 kg) est celle de l'ancienne version ; le prototype pèse 14,5 kg.",1],
      ["Le rendement du moteur saisi dans le modèle provient du catalogue d'un autre moteur.",1],
      ["Cinq essais identiques donnent des durées différentes, comprises entre 12,1 s et 12,9 s.",2],
      ["Le chronomètre est déclenché à la main : la durée relevée varie de quelques dixièmes de seconde d'un essai à l'autre.",2],
      ["L'essai d'autonomie a été réalisé par 5 °C, alors que le cahier des charges suppose 20 °C : à froid, la batterie délivre moins d'énergie.",3],
      ["L'essai d'autonomie a été réalisé avec une batterie chargée à 80 % seulement.",3]];
    const j=ri(0,C.length-1), [t,k]=C[j], ch=["Une hypothèse simplificatrice du modèle","Un paramètre du modèle mal identifié","La dispersion des mesures","Des conditions d'essai différentes de celles prévues"];
    const why=["le modèle néglige volontairement un phénomène ; il faudra l'enrichir si l'écart est trop grand","le phénomène est bien modélisé, mais avec une mauvaise valeur : il faut recaler ce paramètre","les résultats varient d'un essai à l'autre ; on la réduit en répétant les essais et en travaillant sur leur moyenne","le modèle n'est pas en cause : l'essai n'a pas été fait dans les conditions prévues, il faut le refaire ou simuler ses conditions réelles"];
    return {fig:f2_ec_cause(j),ctx:t,q:"À quelle famille de causes d'écart cette situation appartient-elle ?",type:"ch",ch,ok:k,expl:`${HL(ch[k])} : ${why[k]}.`}; },
  /* courbes : le modèle surestime-t-il ou sous-estime-t-il ? */
  ()=>{ const c=rnd(CURV), vf=rnd(c.vf), tau=rnd(c.tau), rap=Math.random()<0.5, up=Math.random()<0.5;
    let fs, ts=tau, ch, q, expl;
    if(!rap){ const vs=vf*(up?rnd([1.12,1.15,1.2]):rnd([0.8,0.85,0.88])); fs=ord1(vs,tau);
      q="Comment le modèle évalue-t-il la valeur atteinte en régime permanent ?"; ch=["Il la surestime : la valeur finale simulée est plus grande que la valeur mesurée","Il la sous-estime : la valeur finale simulée est plus petite que la valeur mesurée","Il la prévoit exactement"];
      expl=`En régime permanent, la courbe simulée se stabilise ${up?"au-dessus":"au-dessous"} de la courbe mesurée : le modèle ${F(up?"surestime":"sous-estime")} ${c.s}.`; }
    else { ts=tau*(up?rnd([0.45,0.55]):rnd([1.7,2])); fs=ord1(vf,ts);
      q="Le modèle prévoit-il une réponse plus rapide ou plus lente que celle du système réel ?"; ch=["Plus rapide : la courbe simulée se stabilise plus tôt que la courbe mesurée","Plus lente : la courbe simulée se stabilise plus tard que la courbe mesurée","Aussi rapide que celle du système réel"];
      expl=`Les deux courbes ont la même valeur finale, mais la courbe simulée l'atteint ${up?"plus tôt":"plus tard"} : le modèle prévoit une réponse ${F(up?"plus rapide":"plus lente")} que celle du système réel.`; }
    const tm=niceUp(5*Math.max(tau,ts)), fig=fx_ecart_courbes({fs,fm:noisy(ord1(vf,tau),0.012*vf,tm),tmax:tm,ymax:niceUp(1.3*vf*(up&&!rap?1.2:1)),yl:c.yl,leg:"br"});
    return {fig,ctx:`Réponses simulée et mesurée pour ${c.s} au démarrage.`,q,type:"ch",ch,ok:up?0:1,expl}; },
  /* rédiger la conclusion : la convention du professeur */
  ()=>{ const lo=Math.random()<0.6, d=rnd([3,4,5,6]), e=lo?r2(d*rnd([0.3,0.45,0.6]),1):r2(d*rnd([1.6,2,2.5]),1), p=rnd(PERF), sg=rnd([1,-1]);
    const hd=f2_ec_head(p.o,[[`${cap(p.g)} d'${p.s}`,"v-smb"],["essais (points), simulation (losange)","v-cap"]]), ya=hd.h+70;
    const fig=svg(ya+66,hd.s+f2_ec_disp({ya,d,e,sg,tr:shuffle([1,-0.7,-0.25,0.15,0.55]).map((v,i)=>i===0?(rnd([1,-1])*1):v)}),`${cap(p.g)} d'${p.s} : bande de dispersion des essais à plus ou moins ${nf(d,1)} % de leur moyenne, simulation à ${nf(e,1)} % de la moyenne`);
    const bad=lo?rnd(["l'écart est inférieur à la dispersion, donc le modèle est exact","l'écart est inférieur à la dispersion, donc le modèle est parfait","l'écart est inférieur à la dispersion, donc le système réel satisfait le cahier des charges"]):rnd(["l'écart s'explique par la dispersion des essais, donc le modèle convient","l'écart est faible, donc le modèle est validé"]);
    return {fig,ctx:`Étude ${p.a==="le "?"du ":"de "+p.a}${p.g} d'${p.s}. Écart relatif entre la simulation et la moyenne des essais : ${nf(e,1)} % ; dispersion des essais : ${d} %. Un élève conclut : « ${bad} ».`,
      q:"Quelle conclusion faut-il écrire ?",type:"ch",...mc(lo?NDEF:DEF,[lo?DEF:NDEF,"Le modèle est exact","Le système réel satisfait le cahier des charges"]),
      expl:lo?`${nf(e,1)} % < ${d} % : l'écart peut venir de la seule dispersion des essais. On écrit : ${F(lc(NDEF))}. Cela ne prouve pas que le modèle est exact, et un écart simulation–mesure ne dit rien du cahier des charges.`
        :`${nf(e,1)} % > ${d} % : la dispersion ne suffit pas à expliquer l'écart ; ${F("les essais mettent le modèle en défaut")}. Il faut l'améliorer (effet négligé, paramètre à recaler).`}; },
  /* étape du projet : quel écart évaluer */
  ()=>{ const C=[
      ["En phase de conception, le prototype n'existe pas encore. On veut savoir si les solutions choisies permettront de respecter le cahier des charges.",0,[1,2]],
      ["On lance la simulation avec le moteur envisagé pour vérifier qu'il permettra d'atteindre la vitesse exigée par le client.",0,[1,2]],
      ["Le prototype vient d'être testé ; le client veut savoir si le produit répond à son besoin.",1,[2,3]],
      ["Le service qualité vérifie, sur un produit de série, les valeurs promises au client.",1,[3,null]],
      ["Avant d'utiliser le modèle pour tester une nouvelle batterie, on veut vérifier qu'il reproduit bien le comportement du prototype.",2,[2,3]],
      ["Le bureau d'études compare les résultats de son logiciel de simulation aux relevés effectués sur le système réel.",2,[2,3]]];
    const [t,k,st]=rnd(C), ch=["Entre performances attendues et simulées","Entre performances attendues et mesurées","Entre performances mesurées et simulées"];
    const why=["seul le modèle permet de prévoir les performances avant la fabrication : on compare le simulé à l'attendu","on compare ce que fait le système réel (mesuré) à ce que demande le client (attendu)","on compare le modèle (simulé) au système réel (mesuré) pour juger la fidélité du modèle"];
    return {fig:f2_ec_projet({cur:st[0],from:st[1]}),ctx:t,q:"Quel écart faut-il évaluer dans cette situation ?",type:"ch",ch,ok:k,expl:`${HL(ch[k])} : ${why[k]}.`}; },
  /* recalage : que faire d'un paramètre mal identifié ? */
  ()=>{ const c=rnd([{t:"Le modèle d'un robot mobile utilise une masse de 12 kg ; la pesée du prototype donne 13,4 kg.",v:"13,4 kg",f:{k:"masse",pl:["masse du robot :"],pv:"12 kg"}},{t:"Le modèle d'une trottinette utilise un rendement de moteur de 0,90 ; un essai au banc donne 0,82.",v:"0,82",f:{k:"rendement",pl:["rendement","du moteur :"],pv:"0,90"}},{t:"Le modèle d'un tapis roulant utilise un tambour de 100 mm de rayon ; le tambour monté mesure 90 mm de rayon.",v:"90 mm",f:{k:"tambour",pl:["rayon du tambour :"],pv:"100 mm"}}]);
    return {fig:f2_ec_recal({...c.f,v:c.v}),ctx:c.t,q:"Que faut-il faire pour rendre le modèle plus fidèle au système réel ?",type:"ch",...mc(`Saisir ${c.v} dans le modèle : recaler le paramètre sur la valeur mesurée`,["Modifier le cahier des charges pour qu'il corresponde au modèle","Garder la valeur du modèle et refaire les essais jusqu'à la retrouver","Ne rien changer : un paramètre ne peut pas créer d'écart entre simulation et mesure"]),
      expl:`Le paramètre est mal identifié : on le ${F("recale")} sur la valeur mesurée (${c.v}), on relance la simulation, puis on compare de nouveau aux essais. Le cahier des charges exprime le besoin du client : on ne le modifie pas pour l'adapter au modèle.`}; },
  /* modèle optimiste ou pessimiste */
  ()=>{ const p=rnd(PERF), o=draw(()=>{ const A=rnd(p.A), M=r2(A*(1+rnd([-6,-3,3,6,9])/100),p.d), S=r2(M*(1+rnd([1,-1])*rnd([6,8,10,15])/100),p.d); return {A,M,S}; },o=>far(o.S,o.M,0.05));
    const better=p.dir>0?o.S>o.M:o.S<o.M, ch=["Optimiste : il prévoit une meilleure performance que celle mesurée","Pessimiste : il prévoit une moins bonne performance que celle mesurée","Ni l'un ni l'autre : simulation et mesure sont égales"];
    const hd=f2_ec_head(p.o,[[`Exigence : ${dirT(p)} ${pv(p,o.A)}`,"v-lab a s"],[`${cap(p.g)} · ${f2_ec_sys(p)}`,"v-cap"]]), ya=hd.h+76, vs=[o.A,o.M,o.S], mn=Math.min(...vs), mx=Math.max(...vs), pad=0.22*(mx-mn);
    const fig=svg(ya+66,hd.s+f2_ec_axe({lo:mn-pad,hi:mx+pad,ya,u:p.u,A:{v:o.A,dir:p.dir,lab:`seuil : ${pv(p,o.A)}`},marks:[{v:o.S,k:"S",lab:`simulation : ${pv(p,o.S)}`},{v:o.M,k:"M",lab:`mesure : ${pv(p,o.M)}`}]}),`${cap(p.g)} d'${p.s} sur un axe gradué : seuil de l'exigence, simulation et mesure`);
    return {fig,ctx:`Pour ${p.s}, ${p.a}${p.g} ${agr(p,"attendu")} est d'${dirT(p)} ${pv(p,o.A)}. Simulation : ${pv(p,o.S)} ; mesure sur le prototype : ${pv(p,o.M)}.`,
      q:"Par rapport au système réel, le modèle est-il optimiste ou pessimiste ?",type:"ch",ch,ok:better?0:1,
      expl:`Pour ${p.a}${p.g}, ${p.dir>0?"une valeur plus grande":"une valeur plus petite"} est meilleure (exigence « ${dirT(p)} »). Simulation ${pv(p,o.S)} ${o.S>o.M?">":"<"} mesure ${pv(p,o.M)} : le modèle est ${F(better?"optimiste":"pessimiste")}.`}; },
  /* tableau de synthèse : quelle exigence le système réel ne satisfait-il pas ? */
  ()=>{ const SYN=[
      {s:"un drone de surveillance",r:[["1.1","Durée de vol","min",1,[20,25],1],["1.2","Vitesse de montée","m/s",1,[3,4],1],["1.3","Masse en ordre de vol","kg",-1,[2.5,3],2],["1.4","Portée de la liaison radio","m",1,[500,800],0]]},
      {s:"un vélo à assistance électrique",r:[["2.1","Autonomie","km",1,[40,50],1],["2.2","Vitesse maximale assistée","km/h",-1,[25],1],["2.3","Masse du vélo","kg",-1,[22,25],1],["2.4","Durée de recharge","h",-1,[4,5],1]]},
      {s:"un robot aspirateur",r:[["3.1","Autonomie","min",1,[90,120],0],["3.2","Niveau sonore","dB",-1,[65,70],0],["3.3","Hauteur d'obstacle franchie","mm",1,[15,20],0],["3.4","Durée de recharge","min",-1,[180,240],0]]}];
    const S=rnd(SYN), j=ri(0,3), jt=rnd([0,1,2,3].filter(i=>i!==j));
    const R=draw(()=>S.r.map((r,i)=>{ const [id,nm,u,dir,Ac,d]=r, A=rnd(Ac), bad=i===j, M=r2(A*(1+dir*(bad?-1:1)*rnd([0.05,0.08,0.1,0.12])),d), trap=i===jt&&Math.random()<0.6, Sv=r2(A*(1+dir*(bad?1:(trap?-1:1))*rnd([0.04,0.06,0.09])),d); return {id,nm,u,dir,A,d,M,S:Sv}; }),
      R=>R.every((r,i)=>(i===j)!==(r.dir>0?r.M>=r.A:r.M<=r.A)&&far(r.M,r.A,0.03)&&far(r.S,r.A,0.03)));
    const cm=r=>(r.dir>0?r.M>=r.A:r.M<=r.A)?(r.dir>0?"≥":"≤"):(r.dir>0?"<":">");
    return {fig:f2_ec_exig(SYN.indexOf(S),R.map(r=>[r.id,r.nm])),data:table(["Exigence","Attendu","Mesuré","Simulé"],R.map(r=>[`Id ${r.id} · ${r.nm}`,`${r.dir>0?"≥":"≤"} ${nf(r.A,r.d)} ${r.u}`,`${nf(r.M,r.d)} ${r.u}`,`${nf(r.S,r.d)} ${r.u}`])),
      ctx:`Tableau de synthèse des essais d'${S.s}.`,q:"Quelle exigence le système réel ne satisfait-il pas ?",type:"ch",ch:R.map(r=>`Id ${r.id} (${r.nm.toLowerCase()})`),ok:j,
      expl:`On compare la colonne « Mesuré » (système réel) à la colonne « Attendu » : ${R.map(r=>`Id ${r.id} : ${nf(r.M,r.d)} ${cm(r)} ${nf(r.A,r.d)} ${r.u}`).join(" ; ")}. Seule ${F("l'exigence Id "+R[j].id)} n'est pas satisfaite. La colonne « Simulé » renseigne sur le modèle, pas sur le système réel.`}; },
  /* choisir l'expression de l'écart qui répond à une question */
  ()=>{ const k=rnd(["AM","MS","AS"]), [x,r]={AM:["M","A"],MS:rnd([["S","M"],["M","S"]]),AS:["S","A"]}[k], other=["A","M","S"].find(y=>y!==x&&y!==r);
    const nm={A:"la performance attendue A",M:"la performance mesurée M",S:"la performance simulée S"}, ok=`${FRAC(`|${x} − ${r}|`,r)} × 100`, p=rnd(PERF);
    const fig=f2_ec_fiche({obj:p.o,cap:["Par exemple :",`${p.g} d'${p.s}`],cards:[{...f2_ec_cA("A"),big:1},{...f2_ec_cM(p,"M","système réel (essais)"),big:1},{...f2_ec_cS("S"),big:1}],alt:`Notations A, M et S, par exemple pour ${p.a}${p.g} d'${p.s}`});
    return {fig,ctx:"Notations : A performance attendue (cahier des charges), M performance mesurée (système réel), S performance simulée (modèle).",
      q:`Quelle expression de l'écart relatif permet de savoir si ${QAMS[k]}, avec ${nm[r]} comme référence ?`,type:"ch",...mc(ok,[`${FRAC(`|${x} − ${r}|`,x)} × 100`,`${FRAC(`${x} − ${r}`,r)} × 100`,`${FRAC(`|${other} − ${r}|`,r)} × 100`]),grid:true,
      expl:`On compare les performances ${PAIR[k]} : ${F(ok)}. On divise par la référence (${r}), et la valeur absolue rend l'écart toujours positif.`}; }
];
const EC2=[
  /* moyenne et dispersion des essais */
  ()=>{ const c=rnd([{g:"Durée d'ouverture d'un portail",o:"portail",u:"s",b:[12,14.5,16],d:1},{g:"Vitesse d'un tapis roulant",o:"tapis",u:"m/s",b:[0.62,0.75,0.88],d:2},{g:"Courant absorbé par un moteur",o:"moteur",u:"A",b:[3.4,5.2,7.8],d:2},{g:"Autonomie d'un robot",o:"robot",u:"min",b:[84,96,110],d:0},{g:"Durée de montée d'un monte-charge",o:"montecharge",u:"s",b:[8.5,10.2,12.4],d:1}]);
    const v=trials(rnd(c.b),c.d,5), m=moy(v), D=disp(v), far1=v.reduce((a,x)=>Math.abs(x-m)>Math.abs(a-m)?x:a,v[0]);
    const data=table(["Essai","1","2","3","4","5"],[[`${c.g} (${c.u})`,...v.map(x=>nfd(x,c.d))]]), fig=f2_ec_essais({obj:c.o,title:c.g,v,u:c.u,d:c.d});
    return [{fig,data,q:"Calcule la moyenne des cinq essais.",type:"num",ans:m,tolR:0.01,unit:c.u,expl:`${F(`moyenne = ${FRAC("somme","5")}`)} = ${FRAC(v.map(x=>nf(x,c.d)).join(" + "),"5")} = ${U(m,c.u)}.`},
      {fig,data,q:"Calcule la dispersion des essais, définie ici comme le plus grand écart relatif entre un essai et la moyenne, en %.",type:"num",ans:D,tolR:0.03,tolA:0.05,unit:"%",
        expl:`L'essai le plus éloigné de la moyenne (${nf(m,c.d+1)} ${c.u}) est ${nf(far1,c.d)} ${c.u} : ${F(`dispersion = ${FRAC("|essai − moyenne|","moyenne")} × 100`)} = ${FRAC(`|${nf(far1,c.d)} − ${nf(m,c.d+1)}|`,nf(m,c.d+1))} × 100 = ${U(D,"%")}.`}]; },
  /* triangle chiffré : écart attendu–mesuré, écart mesuré–simulé, conclusion */
  ()=>{ const p=rnd(PERF), o=draw(()=>{ const A=rnd(p.A), M=r2(A*(1+rnd([1,-1])*rnd([3,5,6,8,10,12])/100),p.d), S=r2(M*(1+rnd([1,-1])*rnd([4,6,8,10,15])/100),p.d); return {A,M,S}; },o=>ecart(o.M,o.A)>=3&&ecart(o.S,o.M)>=2&&far(ecart(o.M,o.A),ecart(o.S,o.M),0.1));
    const e1=ecart(o.M,o.A), e2=ecart(o.S,o.M), ok=okDir(p,o.M,o.A);
    const fig=fx_ecart_triangle({num:{AM:"1",MS:"2",AS:"3"},vals:{A:`${dirT(p)} ${pv(p,o.A)}`,M:pv(p,o.M),S:pv(p,o.S)}}), ctx=`Étude d'${p.s} : la figure donne ${p.a}${p.g} ${agr(p,"attendu")}, ${agr(p,"mesuré")} et ${agr(p,"simulé")}.`;
    return [{fig,ctx,q:"Calcule l'écart 1, entre les performances mesurée et attendue (référence : performance attendue).",type:"num",ans:e1,tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${nf(o.M,p.d)} − ${nf(o.A,p.d)}|`,nf(o.A,p.d))} × 100 = ${U(e1,"%")}.`},
      {fig,ctx,q:"Calcule l'écart 2, entre les performances simulée et mesurée (référence : performance mesurée).",type:"num",ans:e2,tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${nf(o.S,p.d)} − ${nf(o.M,p.d)}|`,nf(o.M,p.d))} × 100 = ${U(e2,"%")}.`},
      {fig,ctx,q:"Le système réel satisfait-il l'exigence ?",type:"ch",ch:YN,ok:ok?0:1,
        expl:`C'est l'écart 1 (attendu–mesuré) qui répond, en regardant le sens de l'exigence : ${pv(p,o.M)} ${cmpS(p,o.M,o.A)} ${pv(p,o.A)}, ${ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}. L'écart 2 juge la fidélité du modèle.`}]; },
  /* courbes : écart sur les valeurs finales */
  ()=>{ const c=rnd(CURV), vf=rnd(c.vf), tau=rnd(c.tau), vm=r2(vf,c.d), vs=r2(vf*rnd([1.06,1.08,1.1,1.12,1.15,0.88,0.9,0.92,0.94]),c.d), refS=Math.random()<0.4, e=refS?ecart(vm,vs):ecart(vs,vm), up=vs>vm, tm=niceUp(6*tau);
    const fig=fx_ecart_courbes({fs:ord1(vs,tau),fm:noisy(ord1(vm,tau*rnd([0.9,1,1.1])),0.012*vm,tm),tmax:tm,ymax:niceUp(1.3*Math.max(vm,vs)),yl:c.yl,hl:[{y:vs,lab:`simulation : ${nf(vs,c.d)} ${c.u}`,below:!up},{y:vm,lab:`mesure : ${nf(vm,c.d)} ${c.u}`,below:up}]});
    return {fig,ctx:`Réponses simulée et mesurée pour ${c.s} ; les valeurs finales sont indiquées.`,q:`Calcule l'écart relatif entre les valeurs finales simulée et mesurée, en prenant ${refS?"la valeur simulée":"la valeur mesurée"} comme référence.`,type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",
      expl:`${refS?`${FRAC(`|${nf(vm,c.d)} − ${nf(vs,c.d)}|`,nf(vs,c.d))}`:`${FRAC(`|${nf(vs,c.d)} − ${nf(vm,c.d)}|`,nf(vm,c.d))}`} × 100 = ${U(e,"%")}. On divise toujours par la référence imposée.`}; },
  /* écart absolu ou écart relatif ? */
  ()=>{ const D=rnd([1,1.5,2,3]), [n1,de1,g1,o1]=rnd([["porte automatique","de la porte automatique","durée d'ouverture","porte"],["portail","du portail","durée d'ouverture","portail"]]), [n2,g2,o2]=rnd([["volet roulant","durée de fermeture","volet"],["store banne","durée de déroulement","store"]]);
    const M1=rnd([8,10,12]), M2=rnd([40,50,60]), S1=M1+rnd([1,-1])*D, S2=M2+rnd([1,-1])*D, e1=D/M1*100, e2=D/M2*100;
    const fig=f2_ec_deux({D,rows:[{obj:o1,nom:n1,S:S1,M:M1},{obj:o2,nom:n2,S:S2,M:M2}]});
    const ctx=`Deux modèles sont confrontés à leur système. ${cap(n1)} : ${g1} simulée ${nf(S1,1)} s, mesurée ${nf(M1,1)} s. ${cap(n2)} : ${g2} simulée ${nf(S2,1)} s, mesurée ${nf(M2,1)} s. Dans les deux cas, l'écart absolu vaut ${nf(D,1)} s.`;
    return [{fig,ctx,q:`Calcule l'écart relatif pour le ${n2} (référence : durée mesurée).`,type:"num",ans:e2,tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${nf(S2,1)} − ${nf(M2,1)}|`,nf(M2,1))} × 100 = ${U(e2,"%")}.`},
      {fig,ctx,q:"Quel modèle est le plus fidèle à son système ?",type:"ch",...mc(`Le modèle du ${n2} : son écart relatif est le plus petit`,[`Le modèle ${de1}`,"Ils sont aussi fidèles l'un que l'autre, puisque l'écart absolu est le même"]),
        expl:`${cap(n1)} : ${FRAC(nf(D,1),nf(M1,1))} × 100 = ${nf(e1,1)} % ; ${n2} : ${nf(e2,1)} %. Le même écart absolu pèse beaucoup moins sur une grande valeur : pour juger la fidélité, on compare les écarts relatifs.`}]; },
  /* courbes : dépassement mesuré et exigence */
  ()=>{ const c=rnd(CURV2), yf=rnd(c.yf), zm=rnd([0.35,0.4,0.45,0.5]), zs=rnd([0.65,0.75,0.85]), tm=rnd([1,2,4]), wn=4/(0.55*zm*tm);
    const ymx=Number((yf*(1+Math.exp(-Math.PI*zm/Math.sqrt(1-zm*zm)))).toPrecision(3)), D=(ymx-yf)/yf*100, Dr=draw(()=>rnd([10,15,20,25,30,35]),x=>Math.abs(x-D)>=3), ok=D<=Dr;
    const fig=fx_ecart_courbes({fs:ord2(yf,zs,wn),fm:noisy(ord2(yf,zm,wn),0.008*yf,tm),tmax:tm,ymax:niceUp(1.12*ymx),yl:c.yl,leg:"br",hl:[{y:ymx,lab:`maximum mesuré : ${wu(ymx,c.u)}`},{y:yf,lab:`valeur finale : ${wu(yf,c.u)}`,below:1}]});
    const ctx=`Réponses simulée et mesurée pour ${c.s}, à un échelon de consigne.`;
    return [{fig,ctx,q:"Calcule le dépassement relatif de la réponse mesurée, en %.",type:"num",ans:D,tolR:0.02,tolA:0.1,unit:"%",
        expl:`${F(`D = ${FRAC("maximum − valeur finale","valeur finale")} × 100`)} = ${FRAC(`${nf(ymx,2)} − ${nf(yf,2)}`,nf(yf,2))} × 100 = ${U(D,"%")}.`},
      {fig,ctx,q:`Exigence : dépassement d'au plus ${Dr} %. Le système réel la satisfait-il ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`On juge le système réel sur la réponse mesurée : ${nf(D,1)} % ${ok?"≤":">"} ${Dr} %, ${ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}. Le modèle, moins oscillant, sous-estime le dépassement réel.`}]; },
  /* recalage d'un rendement à partir du courant */
  ()=>{ const j=ri(0,3), s=["d'un tapis roulant","d'un portail coulissant","d'un monte-charge","d'un treuil"][j], e0=rnd([1,0.95,0.9]), Is=rnd([3.2,4.5,5.6,6.8,8.4]), Im=r2(Is*rnd([1.08,1.12,1.18,1.25,1.3]),1), eta=e0*Is/Im;
    return {fig:f2_ec_chaineI({obj:["tapis","portail","montecharge","treuil"][j],nom:["tapis roulant","portail","monte-charge","treuil"][j],Is,Im,e0}),ctx:`Le modèle ${s} suppose un réducteur de rendement η = ${nf(e0,2)} et prévoit un courant moteur de ${nf(Is,1)} A en régime permanent. La mesure donne ${nf(Im,1)} A. Dans ce modèle, à charge et tension fixées, le courant est inversement proportionnel au rendement du réducteur.`,
      q:"Quelle valeur du rendement faut-il saisir pour recaler le modèle sur la mesure ?",type:"num",ans:eta,tolA:0.006,unit:"",
      expl:`${F("I·η = constante")} : η = ${nf(e0,2)} × ${FRAC(nf(Is,1),nf(Im,1))} = ${U(eta,"")}. Le modèle surestimait le rendement : le moteur fournit en réalité plus de couple, donc absorbe plus de courant.`}; },
  /* recalage de la résistance interne d'une batterie */
  ()=>{ const E=rnd([12.6,25.2,36,48]), I=rnd([10,20,30,40,50]), r0=rnd([20,30,40,50]), Us=E-r0*I/1000, Um=r2(E-r0*rnd([1.3,1.5,1.8,2])*I/1000,2), r=(E-Um)/I*1000;
    return {fig:f2_ec_batt({E:`${nf(E,1)} V`,Ilab:`I = ${I} A`,Ulab:`Mesure : U = ${nf(Um,2)} V`,note:`Simulation avec r = ${r0} mΩ : U = ${nf(Us,2)} V`}),ctx:`Modèle de la batterie d'un robot : U = E − r·I, avec E = ${nf(E,1)} V et r = ${r0} mΩ. Pour I = ${I} A, la simulation donne U = ${nf(Us,2)} V ; la mesure donne ${nf(Um,2)} V.`,
      q:"Quelle résistance interne r faut-il saisir pour que le modèle donne la tension mesurée ?",type:"num",ans:r,tolR:0.02,unit:"mΩ",
      expl:`${F(`r = ${FRAC("E − U_mes","I")}`)} = ${FRAC(`${nf(E,1)} − ${nf(Um,2)}`,I)} = ${nf((E-Um)/I,5)} Ω, soit ${U(r,"mΩ")}.`}; },
  /* marge exigée par le bureau d'études : écart attendu–simulé */
  ()=>{ const p=rnd(PERF), want=rnd([0,0,1,2]), mr=rnd([5,8,10,15]);
    const o=draw(()=>{ const A=rnd(p.A), x=rnd([2,3,4,5,6,8,10,12,15,18,20,25]), sg=want===2?-1:1, S=r2(A*(1+p.dir*sg*x/100),p.d), e=ecart(S,A), good=okDir(p,S,A), ret=good&&e>=mr; return {A,S,e,good,ret}; },
      o=>o.e>=3&&(want===0?o.ret:want===1?o.good&&!o.ret:!o.good)&&(!o.good||(Math.abs(o.e-mr)>=1.5&&far(o.e,mr,0.15))));
    const ctx=`Exigence pour ${p.s} : ${p.a}${p.g} doit être d'${dirT(p)} ${pv(p,o.A)}. Le bureau d'études ne retient une solution que si le modèle prévoit une performance meilleure que l'exigence, avec un écart relatif d'au moins ${mr} % (référence : performance attendue). Pour la solution étudiée, le modèle prévoit ${pv(p,o.S)}.`;
    const fig=f2_ec_fiche({obj:p.o,cap:[cap(p.g),f2_ec_sys(p)],cards:[f2_ec_cA(`${dirT(p)} ${pv(p,o.A)}`),f2_ec_cS(pv(p,o.S),"solution étudiée (modèle)"),{ico:"doc",t:"Marge exigée",st:"référence : attendue",v:`au moins ${mr} %`}],alt:`${cap(p.g)} d'${p.s} : exigence ${dirT(p)} ${pv(p,o.A)}, simulation ${pv(p,o.S)}, marge exigée ${mr} %`});
    return [{fig,ctx,q:"Calcule l'écart relatif entre la performance simulée et la performance attendue (référence : attendue).",type:"num",ans:o.e,tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${nf(o.S,p.d)} − ${nf(o.A,p.d)}|`,nf(o.A,p.d))} × 100 = ${U(o.e,"%")}.`},
      {fig,ctx,q:"La solution est-elle retenue ?",type:"ch",ch:YN,ok:o.ret?0:1,
        expl:o.good?`La performance simulée est du bon côté de l'exigence (${pv(p,o.S)} ${cmpS(p,o.S,o.A)} ${pv(p,o.A)}) ; la marge vaut ${nf(o.e,1)} % ${o.ret?"≥":"<"} ${mr} % : ${o.ret?"la solution est retenue.":"la marge est insuffisante, la solution n'est pas retenue."}`
          :`La performance simulée est du mauvais côté de l'exigence (${pv(p,o.S)} ${cmpS(p,o.S,o.A)} ${pv(p,o.A)}) : le modèle prévoit que l'exigence ne sera pas respectée, la solution n'est pas retenue, quel que soit l'écart.`}]; },
  /* rendements : écart relatif et non différence de pourcentages */
  ()=>{ const j=ri(0,3), s=["d'un motoréducteur","d'un chargeur de batterie","d'un onduleur photovoltaïque","d'une pompe"][j], eA=rnd([80,85,88,90,92]), eM=eA-rnd([3,4,5,6,8]), e=(eA-eM)/eA*100;
    return {fig:f2_ec_rdt({obj:["motored","chargeur","onduleur","pompe"][j],nom:["motoréducteur","chargeur","onduleur","pompe"][j],eA,eM}),ctx:`Rendement ${s} : attendu ${eA} % (cahier des charges), mesuré ${eM} % au banc d'essai.`,q:"Calcule l'écart relatif entre les rendements mesuré et attendu (référence : rendement attendu), en %.",type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",
      expl:`${F(`écart = ${FRAC("|η_mes − η_att|","η_att")} × 100`)} = ${FRAC(`|${eM} − ${eA}|`,eA)} × 100 = ${U(e,"%")}, et non ${eA-eM} % : la différence de deux pourcentages (en points) n'est pas un écart relatif.`}; },
  /* conversion : vitesse d'un robot à partir de la rotation des roues, puis écart */
  ()=>{ const VA=rnd([3,4,5,6]), D=rnd([100,120,150,200]), N=Math.round(VA/3.6/(Math.PI*D/1000)*60*rnd([0.88,0.92,0.95,1.05,1.08,1.12])), v=Math.PI*D/1000*N/60*3.6, e=ecart(v,VA);
    const ctx=`Exigence : le robot doit rouler à au moins ${VA} km/h. Lors d'un essai, ses roues, de diamètre D = ${D} mm, tournent à N = ${N} tr/min, sans glisser.`, fig=f2_ec_robotv({D,N,VA});
    return [{fig,ctx,q:"Calcule la vitesse mesurée du robot, en km/h.",type:"num",ans:v,tolR:0.02,unit:"km/h",expl:`À chaque tour, le robot avance de π·D = ${nf(Math.PI*D/1000,4)} m. ${F(`v = ${FRAC("π·D·N","60")}`)} = ${FRAC(`π × ${nf(D/1000,3)} × ${N}`,"60")} = ${nf(Math.PI*D/1000*N/60,3)} m/s, soit × 3,6 : ${U(v,"km/h")}.`},
      {fig,ctx,q:"Calcule l'écart relatif entre la vitesse mesurée et la vitesse attendue (référence : vitesse attendue).",type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",
        expl:`Même unité d'abord. ${FRAC(`|${nf(v,3)} − ${VA}|`,VA)} × 100 = ${U(e,"%")} ; la vitesse mesurée est ${v>=VA?"au-dessus":"au-dessous"} du minimum exigé.`}]; },
  /* calcul inverse : valeur mesurée à partir d'un écart annoncé, puis exigence */
  ()=>{ const p=rnd(PERF.filter(q=>q.d>0)), want=Math.random()<0.5;
    const o=draw(()=>{ const S=r2(rnd(p.A)*rnd([0.95,1,1.05,1.1]),p.d), pc=rnd([4,5,6,8,10,12]), sup=Math.random()<0.5, M=S*(1+(sup?1:-1)*pc/100), A=rnd(p.A); return {S,pc,sup,M,A,ok:okDir(p,M,A)}; },o=>far(o.M,o.A,0.03)&&o.ok===want);
    const ctx=`Pour ${p.s}, ${p.a}${p.g} ${agr(p,"mesuré")} est ${o.sup?agr(p,"supérieur"):agr(p,"inférieur")} de ${o.pc} % ${p.a==="le "?"au ":`à ${p.a}`}${p.g} ${agr(p,"simulé")} (écart relatif, référence : simulation), qui vaut ${pv(p,o.S)}.`;
    const fig=f2_ec_barSM({obj:p.o,cap:[...wrapTxt(cap(p.g),20),...wrapTxt(f2_ec_sys(p),20)],Mr:1+(o.sup?1:-1)*o.pc/100,Sv:pv(p,o.S),lab:`mesure ${o.sup?"supérieure":"inférieure"} de ${o.pc} %`});
    return [{fig,ctx,q:`Calcule ${p.a}${p.g} ${agr(p,"mesuré")}.`,type:"num",ans:o.M,tolR:0.01,unit:p.u,expl:`${F(`M = S × (1 ${o.sup?"+":"−"} ${nf(o.pc/100,2)})`)} = ${nf(o.S,p.d)} × ${nf(1+(o.sup?1:-1)*o.pc/100,2)} = ${U(o.M,p.u)}.`},
      {fig,ctx,q:`Exigence : ${p.a}${p.g} doit être d'${dirT(p)} ${pv(p,o.A)}. Le système réel la satisfait-il ?`,type:"ch",ch:YN,ok:o.ok?0:1,
        expl:`On compare la valeur mesurée au seuil : ${nf(o.M,p.d+1)} ${p.u} ${cmpS(p,o.M,o.A)} ${pv(p,o.A)}, ${o.ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}.`}]; },
  /* écart maximal sur plusieurs points de fonctionnement */
  ()=>{ const want=Math.random()<0.5, C=rnd([{t:"Consommation d'un vélo à assistance électrique",o:"velo",x:"Vitesse (km/h)",xl:"v (km/h)",yl:"consommation (Wh/km)",xm:30,xu:"km/h",xs:[10,15,20,25],y:"Consommation",e:"e",u:"Wh/km",f:x=>3.2+0.011*x*x,d:1},{t:"Courant absorbé par le moteur d'un monte-charge",o:"montecharge",x:"Charge (kg)",xl:"charge (kg)",yl:"I (A)",xm:250,xu:"kg",xs:[50,100,150,200],y:"Courant",e:"",u:"A",f:x=>2.4+0.035*x,d:2},{t:"Puissance absorbée par une pompe",o:"pompe",x:"Débit (L/min)",xl:"débit (L/min)",yl:"P (W)",xm:100,xu:"L/min",xs:[20,40,60,80],y:"Puissance",e:"e",u:"W",f:x=>120+0.06*x*x,d:0}]);
    const o=draw(()=>{ const j=ri(0,3), M=C.xs.map(x=>r2(C.f(x)*rnd([0.98,0.99,1,1.01,1.02]),C.d)), S=M.map((m,i)=>r2(m*(1+rnd([1,-1])*(i===j?rnd([6,8,10,12,14]):rnd([0.5,1,2,3]))/100),C.d)), e=M.map((m,i)=>ecart(S[i],m)), T=rnd([5,8,10,12]); return {j,M,S,e,T,emax:Math.max(...e)}; },
      o=>o.e.filter(x=>x>o.emax-0.8).length===1&&Math.abs(o.emax-o.T)>=1&&far(o.emax,o.T,0.1)&&(o.emax<o.T)===want);
    const ok=o.emax<o.T, data=table([C.x,...C.xs.map(String)],[[`${C.y} mesuré${C.e} (${C.u})`,...o.M.map(x=>nfd(x,C.d))],[`${C.y} simulé${C.e} (${C.u})`,...o.S.map(x=>nfd(x,C.d))]]);
    const ctx=`${C.t} : mesures et simulation en plusieurs points de fonctionnement.`, fig=f2_ec_points({obj:C.o,xs:C.xs,M:o.M,S:o.S,xmax:C.xm,xl:C.xl,yl:C.yl,alt:`${C.t} : mesures (points) et simulation (losanges) en ${C.xs.length} points de fonctionnement`});
    return [{fig,data,ctx,q:"Calcule l'écart relatif maximal entre la simulation et la mesure sur ces points (référence : mesure).",type:"num",ans:o.emax,tolR:0.02,tolA:0.05,unit:"%",
        expl:`Écarts relatifs : ${o.e.map((x,i)=>`${nf(x,2)} %`).join(" ; ")}. Le plus grand, au point ${C.xs[o.j]} ${C.xu}, vaut ${FRAC(`|${nf(o.S[o.j],C.d)} − ${nf(o.M[o.j],C.d)}|`,nf(o.M[o.j],C.d))} × 100 = ${U(o.emax,"%")}.`},
      {fig,data,ctx,q:`Le modèle est jugé valide si l'écart reste inférieur à ${o.T} % sur toute la plage. Est-il valide ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`L'écart maximal vaut ${nf(o.emax,1)} % ${ok?"<":">"} ${o.T} % : ${ok?"le modèle est valide sur toute la plage.":"le modèle n'est pas valide sur toute la plage ; il faut l'améliorer près du point "+C.xs[o.j]+" "+C.xu+"."}`}]; }
];
const EC3=[
  /* raisonnement complet : fidélité du modèle, puis cahier des charges */
  ()=>{ const p=rnd(PERF);
    const o=draw(()=>{ const A=rnd(p.A), M=r2(A*(1+rnd([-12,-9,-6,-4,4,6,9,12])/100),p.d), d=rnd([2,3,4,5]), S=r2(M*(1+rnd([1,-1])*rnd([0.3,0.5,0.7,1.5,2,2.5])*d/100),p.d), refS=Math.random()<0.5; return {A,M,d,S,refS,e:refS?ecart(M,S):ecart(S,M)}; },
      o=>far(o.M,o.A,0.03)&&o.e>0.2&&Math.abs(o.e-o.d)>=0.5&&far(o.e,o.d,0.2));
    const lo=o.e<o.d, ok=okDir(p,o.M,o.A);
    const ctx=`Étude d'${p.s}. Exigence : ${p.a}${p.g} doit être d'${dirT(p)} ${pv(p,o.A)}. Simulation : ${pv(p,o.S)}. Moyenne de cinq essais : ${pv(p,o.M)} ; dispersion des essais (plus grand écart relatif à la moyenne) : ${o.d} %.`;
    const fig=f2_ec_fiche({obj:p.o,cap:[cap(p.g),f2_ec_sys(p)],cards:[f2_ec_cA(`${dirT(p)} ${pv(p,o.A)}`),f2_ec_cS(pv(p,o.S)),{...f2_ec_cM(p,pv(p,o.M),"moyenne de cinq essais"),v2:`dispersion : ${o.d}\u00a0%`}],alt:`${cap(p.g)} d'${p.s} : exigence ${dirT(p)} ${pv(p,o.A)}, simulation ${pv(p,o.S)}, moyenne des essais ${pv(p,o.M)}, dispersion ${o.d} %`});
    return [{fig,ctx,q:`Calcule l'écart relatif entre la simulation et la moyenne des essais, en prenant ${o.refS?"la simulation":"la moyenne des essais"} comme référence.`,type:"num",ans:o.e,tolR:0.02,tolA:0.05,unit:"%",
        expl:`${o.refS?`${FRAC(`|${nf(o.M,p.d)} − ${nf(o.S,p.d)}|`,nf(o.S,p.d))}`:`${FRAC(`|${nf(o.S,p.d)} − ${nf(o.M,p.d)}|`,nf(o.M,p.d))}`} × 100 = ${U(o.e,"%")}.`},
      {fig,ctx,q:"Que conclure sur le modèle ?",type:"ch",...mc(lo?NDEF:DEF,[lo?DEF:NDEF,"Le modèle est exact","On ne peut rien conclure sans le cahier des charges"]),
        expl:`${nf(o.e,1)} % ${lo?"<":">"} ${o.d} % : ${lo?`l'écart est inférieur à la dispersion des essais, donc ${F(lc(NDEF))}.`:`l'écart dépasse la dispersion, ${F("les essais mettent le modèle en défaut")} ; il faut chercher ce qu'il néglige ou le recaler.`}`},
      {fig,ctx,q:"Le système réel satisfait-il l'exigence ?",type:"ch",ch:YN,ok:ok?0:1,
        expl:`On compare la performance mesurée (moyenne des essais) à l'exigence : ${pv(p,o.M)} ${cmpS(p,o.M,o.A)} ${pv(p,o.A)}, ${ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}. La simulation n'intervient pas dans cette conclusion.`}]; },
  /* recalage d'une résistance interne, puis vérification sur un autre point */
  ()=>{ const want=Math.random()<0.5;
    const o=draw(()=>{ const E=rnd([12.6,25.2,36,48]), I1=rnd([10,15,20]), I2=I1*rnd([2,3]), rt=rnd([40,50,60,80,100]), d=rnd([0.5,1,1.5,2]); const U1=r2(E-rt*I1/1000,2), r=(E-U1)/I1*1000, U2s=E-r*I2/1000, del=want?rnd([0.2,0.3,0.4])*d:rnd([2,2.5,3])*d, U2m=r2(U2s*(1-rnd([1,-1])*del/100),2); return {E,I1,I2,d,U1,r,U2s,U2m,e:ecart(U2s,U2m)}; },
      o=>o.U2m>0.5*o.E&&far(o.e,o.d,0.2)&&(o.e<o.d)===want);
    const ctx=`Batterie d'un robot : tension à vide mesurée E = ${nf(o.E,1)} V. Modèle : U = E − r·I. Un essai à I1 = ${o.I1} A donne U1 = ${nf(o.U1,2)} V.`;
    const fig=f2_ec_batt({E:`${nf(o.E,1)} V`,Ilab:`I1 = ${o.I1} A`,Ulab:`Essai 1 : U1 = ${nf(o.U1,2)} V`,note:"E : tension à vide mesurée"});
    return [{fig,ctx,q:"Calcule la résistance interne r à saisir dans le modèle pour qu'il reproduise cet essai, en mΩ.",type:"num",ans:o.r,tolR:0.02,unit:"mΩ",
        expl:`${F(`r = ${FRAC("E − U1","I1")}`)} = ${FRAC(`${nf(o.E,1)} − ${nf(o.U1,2)}`,o.I1)} = ${nf(o.r/1000,5)} Ω = ${U(o.r,"mΩ")}.`},
      {fig,ctx,q:`Avec ce modèle recalé, quelle tension prévois-tu pour I2 = ${o.I2} A ?`,type:"num",ans:o.U2s,tolR:0.02,unit:"V",
        expl:`${F("U2 = E − r·I2")} = ${nf(o.E,1)} − ${nf(o.r/1000,5)} × ${o.I2} = ${U(o.U2s,"V")}.`},
      {fig,ctx:ctx+` Un second essai, à I2 = ${o.I2} A, donne U2 = ${nf(o.U2m,2)} V ; d'un essai à l'autre, les mesures de tension varient de ± ${nf(o.d,1)} %.`,q:"Que conclure sur le modèle recalé ?",type:"ch",
        ...mc(want?"Les essais ne mettent pas le modèle recalé en défaut":"Les essais mettent le modèle recalé en défaut : l'écart dépasse la dispersion des mesures",[want?"Les essais mettent le modèle recalé en défaut : l'écart dépasse la dispersion des mesures":"Les essais ne mettent pas le modèle recalé en défaut","Le modèle recalé est exact","On ne peut pas conclure, car r a été recalé sur un autre essai"]),
        expl:`Écart (référence : mesure) : ${FRAC(`|${nf(o.U2s,3)} − ${nf(o.U2m,2)}|`,nf(o.U2m,2))} × 100 = ${nf(o.e,2)} % ${want?"<":">"} ${nf(o.d,1)} % : ${want?F("les essais ne mettent pas le modèle recalé en défaut"):F("les essais mettent le modèle recalé en défaut")}. Vérifier le modèle sur un point qui n'a pas servi au recalage est justement la bonne méthode.`}]; },
  /* hypothèse à remettre en cause, puis action */
  ()=>{ const HYP=[
      {s:"Modèle de la montée d'un drone",obs:"La vitesse de montée mesurée est nettement inférieure à la vitesse simulée.",
        H:["la batterie est pleine : sa tension reste égale à 22,2 V","la poussée maximale d'un ensemble moteur-hélice vaut 15 N (catalogue)","la masse du drone équipé vaut 2,4 kg","l'air est calme"],
        ok:["essais réalisés batterie pleine","poussée maximale mesurée au banc : 15,1 N par ensemble moteur-hélice","drone équipé pesé : 2,4 kg","essais réalisés par vent nul"],
        ko:["essais réalisés avec une batterie chargée à 60 %","poussée maximale mesurée au banc : 13,2 N par ensemble moteur-hélice","drone équipé de sa nouvelle caméra pesé : 2,7 kg",null],
        act:["Refaire l'essai batterie pleine, conformément à l'hypothèse (ou simuler la tension réelle)","Saisir dans le modèle la poussée mesurée au banc, 13,2 N","Saisir dans le modèle la masse mesurée, 2,7 kg",null]},
      {s:"Modèle d'un portail coulissant",obs:"La durée d'ouverture mesurée est nettement plus longue que la durée simulée.",
        H:["la tension d'alimentation du moteur vaut 24 V","la masse du vantail vaut 250 kg","les frottements du chariot sur le rail sont négligés","le rendement du réducteur vaut 0,90 (catalogue)"],
        ok:["tension mesurée pendant l'essai : 24,1 V","vantail pesé : 250 kg","effort mesuré pour faire rouler le vantail à la main : 3 N, les frottements sont négligeables","rendement du réducteur mesuré au banc : 0,89"],
        ko:[null,"vantail habillé de lames de bois, pesé : 310 kg","effort mesuré pour faire rouler le vantail à la main : 120 N, les frottements du chariot sur le rail ne sont pas négligeables","rendement du réducteur mesuré au banc : 0,72"],
        act:[null,"Saisir dans le modèle la masse mesurée, 310 kg","Ajouter au modèle les frottements du rail, négligés jusque-là","Saisir dans le modèle le rendement mesuré, 0,72"]},
      {s:"Modèle de l'autonomie d'un vélo à assistance électrique",obs:"L'autonomie mesurée est nettement inférieure à l'autonomie simulée.",
        H:["la batterie fournit 500 Wh","la masse du vélo et du cycliste vaut 100 kg","le parcours est plat","la température extérieure est de 20 °C"],
        ok:["batterie neuve, chargée complètement","vélo et cycliste pesés : 100 kg","parcours d'essai plat","température pendant l'essai : 21 °C"],
        ko:[null,"vélo équipé (porte-bagages, antivol, garde-boue) et cycliste pesés : 125 kg","parcours d'essai comportant 350 m de dénivelé positif","température pendant l'essai : 3 °C, la batterie délivre moins d'énergie à froid"],
        act:[null,"Saisir dans le modèle la masse réelle, 125 kg","Refaire l'essai sur un parcours plat, conforme à l'hypothèse (ou simuler le parcours réel)","Refaire l'essai à 20 °C, conformément à l'hypothèse (ou simuler la température réelle)"]}];
    const S=rnd(HYP), j=rnd([0,1,2,3].filter(i=>S.ko[i]!=null)), cond=S.H.map((_,i)=>i===j?S.ko[i]:S.ok[i]), fig=f2_ec_hyp(HYP.indexOf(S));
    const data=`<b>Hypothèses du modèle</b>${OL(S.H.map((h,i)=>`H${i+1} : ${h}`))}<b>Conditions et relevés de l'essai</b>${OL(shuffle(cond).map(cap))}`;
    const wr=S.act.filter((a,i)=>a!=null&&i!==j).concat(["Modifier le cahier des charges pour qu'il corresponde à la mesure"]).slice(0,3);
    return [{fig,data,ctx:`${S.s}. ${S.obs}`,q:"Quelle hypothèse faut-il remettre en cause ?",type:"ch",ch:S.H.map((h,i)=>`H${i+1}`),ok:j,grid:true,
        expl:`Les conditions d'essai confirment les autres hypothèses ; seule ${F("H"+(j+1))} est contredite : ${S.ko[j]}. Cela va dans le sens de l'écart observé.`},
      {fig,data,ctx:`${S.s}. ${S.obs}`,q:"Que faut-il faire ?",type:"ch",...mc(S.act[j],wr),
        expl:`${HL(S.act[j])}. ${j===0||/Refaire/.test(S.act[j])?"Ici, c'est l'essai qui ne respecte pas les conditions prévues : le modèle n'est pas en cause.":"Ici, c'est le modèle qui ne représente pas bien le système réel : on le corrige, puis on compare de nouveau aux essais."}`}]; },
  /* rapport d'essais : retrouver la nature d'un écart (valeurs sur la fiche du système) */
  ()=>{ const p=rnd(PERF);
    const q=draw(()=>{ const A=rnd(p.A), M=r2(A*(1+rnd([-12,-8,-5,5,8,12])/100),p.d), S=r2(M*(1+rnd([1,-1])*rnd([4,6,9,12,15])/100),p.d), E=[ecart(M,A),ecart(S,M),ecart(M,S),ecart(S,A)]; return {A,M,S,E}; },
      q=>q.E.every(x=>x>=1)&&q.E.every((x,i)=>q.E.every((y,k)=>k===i||Math.abs(x-y)>=0.4)));
    const lab=["Entre les performances mesurée et attendue (référence : attendue)","Entre les performances simulée et mesurée (référence : mesurée)","Entre les performances simulée et mesurée (référence : simulée)","Entre les performances simulée et attendue (référence : attendue)"], ty=["AM","MS","MS","AS"], j=ri(0,3), e=r2(q.E[j],1);
    const ctx=`Dans le rapport d'essais d'${p.s}, on lit : « écart relatif de ${nf(e,1)} % », sans autre précision.`;
    const fig=f2_ec_fiche({obj:p.o,cap:[cap(p.g),f2_ec_sys(p)],cards:[f2_ec_cA(`${dirT(p)} ${pv(p,q.A)}`),f2_ec_cM(p,pv(p,q.M)),f2_ec_cS(pv(p,q.S)),{ico:"doc",q:true,t:"Rapport d'essais",st:`«\u00a0écart relatif de ${nf(e,1)}\u00a0%\u00a0»`}],alt:`${cap(p.g)} d'${p.s} : attendue ${dirT(p)} ${pv(p,q.A)}, mesurée ${pv(p,q.M)}, simulée ${pv(p,q.S)} ; le rapport annonce un écart relatif de ${nf(e,1)} %`});
    return [{fig,ctx,q:"Entre quelles performances cet écart a-t-il été calculé ?",type:"ch",ch:lab,ok:j,
        expl:`On calcule les quatre possibilités : ${q.E.map((x,i)=>`${["M par rapport à A","S par rapport à M","M par rapport à S","S par rapport à A"][i]} : ${nf(x,1)} %`).join(" ; ")}. Seul l'écart ${lc(lab[j])} donne ${nf(e,1)} %. D'où l'intérêt de toujours préciser la référence.`},
      {fig,ctx,q:"À quelle question cet écart permet-il de répondre ?",type:"ch",ch:[QQ.AM,QQ.MS,QQ.AS],ok:["AM","MS","AS"].indexOf(ty[j]),
        expl:`C'est un écart entre performances ${PAIR[ty[j]]} : il répond à la question « ${QQ[ty[j]]} ». ${RECAP}`}]; },
  /* courbes, temps de réponse et exigence : quatre cas */
  ()=>{ const c=rnd(CURV), vf=rnd(c.vf), want=ri(0,3), rOK=want<2, sOK=want===0||want===2;
    const o=draw(()=>{ const t5m=r2(3*rnd(c.tau)*rnd([0.9,1,1.1]),2), t5s=r2(t5m*rnd([0.65,0.75,0.8,1.2,1.3,1.4]),2), T=r2(rnd([t5m,t5s])*rnd([0.8,0.85,0.9,1.1,1.15,1.2]),2); return {t5m,t5s,T}; },
      o=>(o.t5m<=o.T)===rOK&&(o.t5s<=o.T)===sOK&&far(o.t5m,o.T,0.05)&&far(o.t5s,o.T,0.05)&&far(o.t5s,o.t5m,0.1));
    const e=ecart(o.t5s,o.t5m), tm=niceUp(2.2*Math.max(o.t5m,o.t5s)), lsm=o.t5s<o.t5m, tr=Math.max(o.t5s,o.t5m), fitL=Math.min(o.t5s,o.t5m)/tm*300>=90;   /* étiquette de gauche trop près de l'axe : les deux à droite */
    const fig=fx_ecart_courbes({fs:ord1(vf,o.t5s/3),fm:noisy(ord1(vf,o.t5m/3),0.012*vf,tm),tmax:tm,ymax:niceUp(1.3*vf),yl:c.yl,
      vl:fitL?[{t:o.t5s,y:0.95*vf,lab:"t5% simulé",lab2:`${nf(o.t5s,2)} s`,a:lsm?"end":"start",dy:30},{t:o.t5m,y:0.95*vf,lab:"t5% mesuré",lab2:`${nf(o.t5m,2)} s`,a:lsm?"start":"end",dy:30}]
        :[{t:o.t5s,lx:tr,y:0.95*vf,lab:"t5% simulé",lab2:`${nf(o.t5s,2)} s`,a:"start",dy:lsm?62:30},{t:o.t5m,lx:tr,y:0.95*vf,lab:"t5% mesuré",lab2:`${nf(o.t5m,2)} s`,a:"start",dy:lsm?30:62}]});
    const ch=["Le système réel respecte l'exigence, et le modèle le prévoyait","Le système réel respecte l'exigence, mais le modèle ne le prévoyait pas","Le système réel ne respecte pas l'exigence, alors que le modèle prévoyait qu'il la respecterait","Le système réel ne respecte pas l'exigence, et le modèle le prévoyait"];
    const k=rOK?(sOK?0:1):(sOK?2:3), ctx=`Réponses simulée et mesurée pour ${c.s} ; les temps de réponse à 5 % sont indiqués.`;
    return [{fig,ctx,q:"Calcule l'écart relatif entre les temps de réponse simulé et mesuré (référence : mesure).",type:"num",ans:e,tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${nf(o.t5s,2)} − ${nf(o.t5m,2)}|`,nf(o.t5m,2))} × 100 = ${U(e,"%")}.`},
      {fig,ctx,q:`Exigence : temps de réponse à 5 % d'au plus ${nf(o.T,2)} s. Quelle conclusion est juste ?`,type:"ch",ch,ok:k,
        expl:`Système réel (écart attendu–mesuré) : ${nf(o.t5m,2)} s ${rOK?"≤":">"} ${nf(o.T,2)} s. Modèle (écart attendu–simulé) : ${nf(o.t5s,2)} s ${sOK?"≤":">"} ${nf(o.T,2)} s. Réponse : ${HL(lc(ch[k]))}.`}]; },
  /* écart qui augmente avec la vitesse : cause la plus plausible */
  ()=>{ const m=rnd([95,100,110,120]), Crr=rnd([0.005,0.006,0.007]), SCx=rnd([0.35,0.4,0.45,0.5]), vs=[10,15,20,25], Ps=v=>m*g*Crr*v/3.6, Pd=v=>0.6*SCx*(v/3.6)**3;
    const M=vs.map(v=>Math.round(Ps(v)+Pd(v))), S=vs.map(v=>Math.round(Ps(v))), E=vs.map((_,i)=>ecart(S[i],M[i]));
    const data=table(["Vitesse (km/h)",...vs.map(String)],[["Puissance mesurée (W)",...M.map(String)],["Puissance simulée (W)",...S.map(String)]]);
    const fig=fx_ecart_nuage({f:Ps,pts:vs.map((v,i)=>[v,M[i]]),xmax:30,ymax:niceUp(1.15*M[3]),xl:"v (km/h)",yl:"P (W)"});
    const ctx="Vélo à assistance électrique roulant à vitesse constante sur le plat : puissance mécanique nécessaire à la roue, mesurée et simulée par le modèle de la chaîne de puissance.";
    return [{fig,data,ctx,q:"Calcule l'écart relatif entre simulation et mesure à 25 km/h (référence : mesure).",type:"num",ans:E[3],tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${S[3]} − ${M[3]}|`,M[3])} × 100 = ${U(E[3],"%")}.`},
      {fig,data,ctx,q:"L'écart relatif augmente nettement avec la vitesse. Quelle est la cause la plus plausible ?",type:"ch",...mc("Le modèle néglige la traînée aérodynamique, qui croît très vite avec la vitesse",["La masse saisie dans le modèle est trop faible (l'écart relatif serait alors le même à toutes les vitesses)","La dispersion des mesures, plus forte à grande vitesse","Le capteur de puissance a un décalage constant (l'écart relatif serait alors plus grand aux faibles puissances)"]),
        expl:`Écarts relatifs : ${E.map((x,i)=>`${nf(x,0)} % à ${vs[i]} km/h`).join(" ; ")}. La simulation est proportionnelle à la vitesse (résistance au roulement seule) ; la traînée de l'air, proportionnelle au carré de la vitesse, demande une puissance en v³ : si le modèle la néglige, l'écart croît fortement avec la vitesse.`}]; },
  /* modèle connu pour être optimiste : prévision corrigée et exigence */
  ()=>{ const p=rnd(PERF.filter(q=>q.d>0)), cs=ri(0,2);
    const o=draw(()=>{ const pc=rnd([5,6,8,10,12]), A=rnd(p.A), S=r2(A*(1+p.dir*rnd([-8,-4,2,4,6,8,10,14,18])/100),p.d), Mp=S*(1-p.dir*pc/100); return {pc,A,S,Mp,sOK:okDir(p,S,A),mOK:okDir(p,Mp,A)}; },
      o=>far(o.S,o.A,0.03)&&far(o.Mp,o.A,0.03)&&(cs===0?o.sOK&&o.mOK:cs===1?o.sOK&&!o.mOK:!o.sOK));
    const CH=["Oui, même en tenant compte de l'écart habituel entre le modèle et le système réel","Oui, puisque la valeur simulée satisfait l'exigence","Non : la valeur simulée satisfait l'exigence, mais pas la valeur corrigée","Non : même la valeur simulée ne satisfait pas l'exigence"];
    const idx=cs===0?[0,2,3]:[0,1,2,3], ch=idx.map(i=>CH[i]), okI=idx.indexOf(cs===0?0:cs===1?2:3);
    const fig=f2_ec_fiche({obj:p.o,cap:[cap(p.g),f2_ec_sys(p)],cards:[f2_ec_cA(`${dirT(p)} ${pv(p,o.A)}`),f2_ec_cS(pv(p,o.S),"nouvelle version (modèle)"),{ico:"chrono",t:"Essais précédents",st:`mesure ${p.dir>0?"inférieure":"supérieure"} de ${o.pc} % à la simulation`},{ico:f2_ec_mi(p),t:"Mesurée",st:"nouvelle version",v:"?",q:true}],alt:`${cap(p.g)} d'${p.s} : exigence, simulation de la nouvelle version, défaut connu du modèle ; valeur réelle cherchée`});
    const ctx=`Lors des essais d'${p.s}, le modèle s'est montré optimiste : ${p.a}${p.g} ${agr(p,"mesuré")} était ${p.dir>0?"inférieur":"supérieur"}${p.f?"e":""} de ${o.pc} % ${p.a==="le "?"au ":`à ${p.a}`}${p.g} ${agr(p,"simulé")} (référence : simulation). Pour une nouvelle version, le modèle prévoit ${pv(p,o.S)}. Exigence : ${dirT(p)} ${pv(p,o.A)}.`;
    return [{fig,ctx,q:`Quelle valeur ${p.a==="le "?"du ":"de "+p.a}${p.g} peut-on raisonnablement attendre du système réel, si le modèle garde le même défaut ?`,type:"num",ans:o.Mp,tolR:0.01,unit:p.u,
        expl:`${F(`M ≈ S × (1 ${p.dir>0?"−":"+"} ${nf(o.pc/100,2)})`)} = ${nf(o.S,p.d)} × ${nf(1-p.dir*o.pc/100,2)} = ${U(o.Mp,p.u)}.`},
      {fig,ctx,q:"L'exigence sera-t-elle vraisemblablement satisfaite par la nouvelle version ?",type:"ch",ch,ok:okI,
        expl:`Valeur simulée : ${pv(p,o.S)} ${cmpS(p,o.S,o.A)} ${pv(p,o.A)} ; valeur corrigée : ${nf(o.Mp,p.d+1)} ${p.u} ${cmpS(p,o.Mp,o.A)} ${pv(p,o.A)}. Réponse : ${HL(CH[cs===0?0:cs===1?2:3])}. Un modèle dont on connaît le défaut doit être utilisé en le corrigeant.`}]; },
  /* repérer l'erreur dans une analyse d'écart */
  ()=>{ const v=ri(0,8); let ctx, st, bad, why, fig;
    const fi=(obj,c0,c1,cards)=>f2_ec_fiche({obj,cap:[c0,c1],cards}), dsp=(e,d)=>svg(162,T(200,22,"Confrontation d'un modèle aux essais","v-smb","middle")+f2_ec_disp({ya:96,d,e,sg:rnd([1,-1]),tr:shuffle([1,-0.65,-0.2,0.25,0.6]).map((x,i)=>i===0?rnd([1,-1]):x)}),`Bande de dispersion des essais à plus ou moins ${nf(d,1)} %, simulation à ${nf(e,1)} % de leur moyenne`);
    if(v===0){ const M=rnd([2.4,3.2,4.5]), S=r2(M*rnd([1.06,1.08,1.1]),2), w=Math.abs(S-M)/S*100;
      ctx=`Fidélité du modèle d'un tapis roulant : vitesse mesurée ${nf(M,2)} m/s, simulée ${nf(S,2)} m/s, référence : la mesure.`;
      st=[`On compare la vitesse simulée à la vitesse mesurée.`,`Écart = ${FRAC(`|${nf(S,2)} − ${nf(M,2)}|`,nf(S,2))} × 100 = ${nf(w,2)} %`,"L'écart est inférieur à 15 % : le critère de fidélité fixé est respecté."]; bad=1;
      fig=fi("tapis","Vitesse","tapis roulant",[{ico:"meter",t:"Mesurée",st:"essai (référence choisie)",v:`${nf(M,2)} m/s`},f2_ec_cS(`${nf(S,2)} m/s`)]);
      why=`La référence est la mesure : on divise par ${nf(M,2)}, d'où ${nf(ecart(S,M),2)} %.`; }
    else if(v===1){ const A=rnd([48,50,60]), M=r2(A*rnd([0.92,0.95]),1);
      ctx=`Autonomie d'un drone : attendue ${A} min, mesurée ${nf(M,1)} min.`;
      st=[`Écart = ${FRAC("|M − A|","A")} × 100 (référence : attendue)`,`Écart = ${FRAC(`|${nf(M,1)} − ${A}|`,A)} × 100`,`Écart = −${nf(ecart(M,A),2)} % : l'écart est négatif.`]; bad=2;
      fig=fi("drone","Autonomie","drone",[f2_ec_cA(`${A} min`),{ico:"chrono",t:"Mesurée",st:"essai du drone",v:`${nf(M,1)} min`}]);
      why=`Avec la valeur absolue, l'écart relatif est toujours positif : ${nf(ecart(M,A),2)} %. On précise en mots que la mesure est au-dessous de la valeur attendue.`; }
    else if(v===2){ const e=rnd([1.2,1.8,2.4]), d=rnd([3,4,5]);
      ctx="Confrontation d'un modèle aux essais.";
      st=[`Écart entre la simulation et la moyenne des essais : ${nf(e,1)} %.`,`Dispersion des essais : ${d} %.`,"L'écart est inférieur à la dispersion : le modèle est exact."]; bad=2; fig=dsp(e,d);
      why=`La conclusion correcte est : « les essais ne mettent pas le modèle en défaut ». Un écart plus petit que la dispersion ne prouve pas que le modèle est exact.`; }
    else if(v===3){ ctx="Le client veut savoir si le système réel satisfait l'exigence de vitesse.";
      st=["On compare la performance simulée à la performance attendue.","Écart simulé–attendu = 4,2 %, du bon côté du seuil.","Conclusion : le système réel satisfait l'exigence."]; bad=0;
      fig=fi("robot","Vitesse","système étudié",[{ico:"doc",t:"Attendue",st:"cahier des charges (client)"},{ico:"meter",t:"Mesurée",st:"essais du système réel"},{ico:"pc",t:"Simulée",st:"modèle (simulation)"}]);
      why="Pour juger le système réel, il faut comparer la performance mesurée (essais) à la performance attendue. L'écart simulé–attendu dit seulement ce que prévoit le modèle."; }
    else if(v===4){ const eA=rnd([85,90]), eM=eA-rnd([4,5,6]);
      ctx=`Rendement d'un chargeur : attendu ${eA} %, mesuré ${eM} %.`;
      st=[`Référence : le rendement attendu, ${eA} %.`,`Écart relatif = ${eA} − ${eM} = ${eA-eM} %`,`${eA-eM} % < 8 % : écart acceptable.`]; bad=1;
      fig=fi("chargeur","Rendement","chargeur",[{ico:"doc",t:"Attendu",st:"cahier des charges",v:`${eA} %`},{ico:"meter",t:"Mesuré",st:"banc d'essai",v:`${eM} %`}]);
      why=`Écart relatif = ${FRAC(`|${eM} − ${eA}|`,eA)} × 100 = ${nf((eA-eM)/eA*100,2)} % : la différence de deux pourcentages n'est pas un écart relatif.`; }
    else if(v===5){ const VA=rnd([5,6]), vm=r2(VA/3.6*rnd([0.93,0.96]),2);
      ctx=`Vitesse d'un robot : attendue ${VA} km/h, mesurée ${nf(vm,2)} m/s.`;
      st=["Référence : la vitesse attendue.",`Écart = ${FRAC(`|${nf(vm,2)} − ${VA}|`,VA)} × 100 = ${nf(Math.abs(vm-VA)/VA*100,1)} %`,"L'écart est énorme : le robot est beaucoup trop lent."]; bad=1;
      fig=fi("robot","Vitesse","robot",[f2_ec_cA(`${VA} km/h`),{ico:"meter",t:"Mesurée",st:"essai du robot",v:`${nf(vm,2)} m/s`}]);
      why=`Il faut d'abord la même unité : ${nf(vm,2)} m/s = ${nf(vm*3.6,2)} km/h, d'où un écart de ${nf(ecart(vm*3.6,VA),2)} %.`; }
    else if(v===6){ const e=rnd([8,9,12]), d=rnd([2,3]);
      ctx="Confrontation d'un modèle aux essais.";
      st=[`Écart entre la simulation et la moyenne des essais : ${e} %.`,`Dispersion des essais : ${d} %.`,"L'écart s'explique par la dispersion des essais : les essais ne mettent pas le modèle en défaut."]; bad=2; fig=dsp(e,d);
      why=`${e} % > ${d} % : la dispersion ne suffit pas à expliquer l'écart. Les essais mettent le modèle en défaut ; il faut l'améliorer.`; }
    else if(v===7){ ctx="Le modèle d'un monte-charge surestime la vitesse de montée de 10 % par rapport aux essais.";
      st=["L'écart simulé–mesuré dépasse nettement la dispersion des essais.","Pour recaler, on baisse de 10 % la vitesse exigée dans le cahier des charges.","On relance ensuite la simulation."]; bad=1;
      fig=fi("montecharge","Vitesse de montée","monte-charge",[{ico:"doc",t:"Attendue",st:"vitesse exigée par le client"},{ico:"meter",t:"Mesurée",st:"essais du monte-charge"},{ico:"pc",t:"Simulée",st:"10 % au-dessus des essais"}]);
      why="Recaler consiste à corriger un paramètre du modèle (frottement, rendement, masse…) pour qu'il reproduise les essais. Le cahier des charges exprime le besoin du client : on ne le modifie pas."; }
    else { ctx="On veut savoir si le modèle d'un portail est fidèle au système réel.";
      st=["On compare la durée simulée à la durée exigée par le cahier des charges.","Écart = 3,5 %, inférieur à la dispersion des essais (4 %).","Les essais ne mettent donc pas le modèle en défaut."]; bad=0;
      fig=fi("portail","Durée d'ouverture","portail",[{ico:"doc",t:"Attendue",st:"durée exigée"},{ico:"chrono",t:"Mesurée",st:"essais du portail"},{ico:"pc",t:"Simulée",st:"modèle (simulation)"}]);
      why="La fidélité du modèle se juge par l'écart entre la simulation et la mesure (système réel), pas avec le cahier des charges."; }
    return {fig,ctx,data:OL(st),q:"Un élève a rédigé cette analyse. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
  /* recalage d'un rendement global, énergie nécessaire pour un trajet, exigence */
  ()=>{ const want=Math.random()<0.5;
    const o=draw(()=>{ const e0=rnd([0.8,0.85,0.9]), Wt=rnd([120,150,180,200]), Es=Wt/e0, Emes=Math.round(Es*rnd([1.1,1.15,1.2,1.25])), eta=Wt/Emes, Wtr=rnd([90,110,130,150]), Eb=rnd([360,420,460,500,540]), need=2*Wtr/eta; return {e0,Wt,Es,Emes,eta,Wtr,Eb,need}; },o=>far(o.need,o.Eb,0.05)&&(o.need<=o.Eb)===want&&far(o.Wtr/o.eta,o.Emes,0.05)&&far(o.Wtr/o.eta,o.Wt,0.05));
    const fig=f2_ec_trottE(o);
    const ctx=`Modèle d'une trottinette : sur le parcours d'essai, il calcule une énergie mécanique à fournir à la roue de ${o.Wt} Wh et, avec un rendement global de ${nf(o.e0,2)}, une énergie prélevée à la batterie de ${nf(o.Es,0)} Wh. La batterie a réellement fourni ${o.Emes} Wh.`;
    return [{fig,ctx,q:"Quel rendement global faut-il saisir pour recaler le modèle sur l'essai ?",type:"num",ans:o.eta,tolA:0.006,unit:"",
        expl:`${F(`η = ${FRAC("E_méca","E_batterie")}`)} = ${FRAC(o.Wt,o.Emes)} = ${U(o.eta,"")} (au lieu de ${nf(o.e0,2)} : le modèle surestimait le rendement).`},
      {fig,ctx,q:`Pour le trajet domicile–lycée, le modèle recalé calcule une énergie mécanique de ${o.Wtr} Wh. Quelle énergie la batterie doit-elle fournir pour un aller ?`,type:"num",ans:o.Wtr/o.eta,tolR:0.02,unit:"Wh",
        expl:`${F(`E_batterie = ${FRAC("E_méca","η")}`)} = ${FRAC(o.Wtr,nf(o.eta,4))} = ${U(o.Wtr/o.eta,"Wh")}.`},
      {fig,ctx,q:`Exigence : faire l'aller-retour avec les ${o.Eb} Wh utilisables de la batterie. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:want?0:1,
        expl:`Aller-retour : 2 × ${nf(o.Wtr/o.eta,1)} = ${nf(o.need,0)} Wh ${want?"≤":">"} ${o.Eb} Wh : ${want?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."} Avec le modèle non recalé, on aurait trouvé ${nf(2*o.Wtr/o.e0,0)} Wh.`}]; },
  /* deux modèles face aux essais */
  ()=>{ const cs=ri(0,2);
    const o=draw(()=>{ const M=r2(rnd([18,21,24,27,30])*rnd([0.97,1,1.03]),1), d=rnd([2,3,4]), e1=cs===1?rnd([0.5,0.65,0.8]):rnd([2,2.5,3,4]), e2=cs===2?rnd([1.5,2,2.5]):rnd([0.15,0.3,0.45]), S1=r2(M*(1-e1*d/100),1), S2=r2(M*(1+rnd([1,-1])*e2*d/100),1); return {M,d,S1,S2,E1:ecart(S1,M),E2:ecart(S2,M)}; },
      o=>o.E2>0.1&&Math.abs(o.E1-o.d)>=0.5&&Math.abs(o.E2-o.d)>=0.5&&far(o.E1,o.d,0.2)&&far(o.E2,o.d,0.2)&&(cs===0?o.E1>o.d&&o.E2<o.d:cs===1?o.E1<o.d&&o.E2<o.d:o.E1>o.d&&o.E2>o.d));
    const ch=["Seulement le modèle 2","Seulement le modèle 1","Les deux modèles","Aucun des deux"], k=[0,2,3][cs];
    const fig=f2_ec_fiche({obj:"montecharge",cap:["Durée de montée","monte-charge"],cards:[{ico:"pc",t:"Modèle 1",st:"frottements des guidages négligés",v:`${nf(o.S1,1)} s`},{ico:"pc",t:"Modèle 2",st:"frottements pris en compte",v:`${nf(o.S2,1)} s`},{ico:"chrono",t:"Essais (système réel)",st:"moyenne des essais",v:`${nf(o.M,1)} s`,v2:`dispersion : ${o.d}\u00a0%`}],alt:`Durée de montée d'un monte-charge : modèle 1 ${nf(o.S1,1)} s, modèle 2 ${nf(o.S2,1)} s, essais ${nf(o.M,1)} s en moyenne, dispersion ${o.d} %`});
    const ctx=`Durée de montée d'un monte-charge. Modèle 1 (frottements des guidages négligés) : ${nf(o.S1,1)} s. Modèle 2 (frottements pris en compte) : ${nf(o.S2,1)} s. Essais : moyenne ${nf(o.M,1)} s, dispersion (plus grand écart relatif à la moyenne) ${o.d} %.`;
    return [{fig,ctx,q:"Calcule l'écart relatif entre le modèle 2 et la moyenne des essais (référence : moyenne des essais).",type:"num",ans:o.E2,tolR:0.02,tolA:0.05,unit:"%",expl:`${FRAC(`|${nf(o.S2,1)} − ${nf(o.M,1)}|`,nf(o.M,1))} × 100 = ${U(o.E2,"%")}.`},
      {fig,ctx,q:"Quels modèles les essais ne mettent-ils pas en défaut ?",type:"ch",ch,ok:k,
        expl:`Modèle 1 : écart ${nf(o.E1,2)} % ${o.E1<o.d?"<":">"} ${o.d} % ; modèle 2 : ${nf(o.E2,2)} % ${o.E2<o.d?"<":">"} ${o.d} %. Un modèle n'est pas mis en défaut si son écart avec les essais est inférieur à leur dispersion : ${HL(ch[k].toLowerCase())}.`}]; },
  /* conditions d'essai à corriger avant de conclure */
  ()=>{ const v=rnd([0,1]), want=Math.random()<0.5, trap=Math.random()<0.6;
    if(v===0){ const cs=want?(trap?0:1):2;   /* 0 : brut non conforme, corrigé conforme ; 1 : les deux conformes ; 2 : corrigé non conforme */
      const o=draw(()=>{ const x=rnd([80,85,90,95]), A=rnd([40,50,60]), Mr=r2(A*rnd([0.8,0.85,0.9,0.95,1.02,1.05,1.1]),1), Mc=Mr/(x/100); return {x,A,Mr,Mc}; },
        o=>far(o.Mr,o.A,0.03)&&far(o.Mc,o.A,0.03)&&(cs===0?o.Mr<o.A&&o.Mc>=o.A:cs===1?o.Mr>=o.A:o.Mc<o.A));
      const fig=f2_ec_fiche({obj:"velo",cap:["Autonomie","vélo à assistance électrique"],cards:[{ico:"doc",t:"Exigence",st:"batterie pleine",v:`au moins ${o.A} km`},{ico:"meter",t:"Essai",st:`batterie chargée à ${o.x} %`,v:`${nf(o.Mr,1)} km`},{t:"Batterie pleine",st:"autonomie à prévoir",v:"?",q:true}],alt:`Vélo à assistance électrique : exigence d'au moins ${o.A} km batterie pleine ; essai à ${o.x} % de charge : ${nf(o.Mr,1)} km`});
      const ok=o.Mc>=o.A, ctx=`Exigence : autonomie d'au moins ${o.A} km pour un vélo à assistance électrique, batterie pleine. L'essai a été réalisé avec une batterie chargée à ${o.x} % seulement : le vélo a parcouru ${nf(o.Mr,1)} km. On admet que l'autonomie est proportionnelle à l'énergie disponible.`;
      return [{fig,ctx,q:"Quelle autonomie le vélo aurait-il eue batterie pleine ?",type:"num",ans:o.Mc,tolR:0.01,unit:"km",expl:`${F(`d = ${FRAC("d_essai","taux de charge")}`)} = ${FRAC(nf(o.Mr,1),nf(o.x/100,2))} = ${U(o.Mc,"km")}.`},
        {fig,ctx,q:"L'exigence d'autonomie est-elle satisfaite par le système réel ?",type:"ch",ch:YN,ok:ok?0:1,
          expl:`On compare la valeur corrigée à l'exigence : ${nf(o.Mc,1)} km ${ok?"≥":"<"} ${o.A} km, ${ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}. ${cs===0?"Conclure sur la valeur brute, obtenue hors des conditions prévues, aurait conduit à tort à un refus.":"Il faut toujours ramener l'essai aux conditions prévues avant de conclure."}`}]; }
    const sg=want?1:(trap?-1:rnd([1,-1]));   /* +1 : le wattmètre surestime ; −1 : il sous-estime */
    const o=draw(()=>{ const p=rnd([3,4,5,6,8,10]), C=rnd([12,15,18]), Cr=r2(C*rnd([0.9,0.94,0.97,1.03,1.06,1.1]),1), Cc=Cr/(1+sg*p/100); return {p,C,Cr,Cc}; },
      o=>{ if(!far(o.Cr,o.C,0.03)||!far(o.Cc,o.C,0.03)) return false; const okC=o.Cc<=o.C, okR=o.Cr<=o.C; if(okC!==want) return false; return want?(trap?!okR:okR):(sg<0&&trap?okR:!okR); });
    const ok=o.Cc<=o.C, mis=(o.Cr<=o.C)!==ok, fac=nf(1+sg*o.p/100,2);
    const fig=f2_ec_fiche({obj:"trott",cap:["Consommation","trottinette électrique"],cards:[{ico:"doc",t:"Exigence",st:"cahier des charges",v:`au plus ${o.C} Wh/km`},{ico:"meter",t:"Valeur lue",st:`wattmètre qui ${sg>0?"surestime":"sous-estime"} de ${o.p} %`,v:`${nf(o.Cr,1)} Wh/km`},{t:"Consommation réelle",v:"?",q:true}],alt:`Trottinette électrique : exigence d'au plus ${o.C} Wh/km ; valeur lue ${nf(o.Cr,1)} Wh/km avec un wattmètre faussé de ${o.p} %`});
    const ctx=`Exigence : consommation d'au plus ${o.C} Wh/km pour une trottinette électrique. L'essai donne ${nf(o.Cr,1)} Wh/km, mais on découvre ensuite que le wattmètre utilisé ${sg>0?"surestime":"sous-estime"} toutes les énergies de ${o.p} % (erreur systématique).`;
    return [{fig,ctx,q:"Quelle est la consommation réelle de la trottinette ?",type:"num",ans:o.Cc,tolR:0.01,unit:"Wh/km",expl:`La valeur lue vaut ${fac} fois la valeur réelle : ${F(`C = ${FRAC("C_lue",fac)}`)} = ${FRAC(nf(o.Cr,1),fac)} = ${U(o.Cc,"Wh/km")}.`},
      {fig,ctx,q:"L'exigence de consommation est-elle satisfaite par le système réel ?",type:"ch",ch:YN,ok:ok?0:1,
        expl:`Valeur corrigée : ${nf(o.Cc,2)} Wh/km ${ok?"≤":">"} ${o.C} Wh/km, ${ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}. ${mis?`Sans corriger l'erreur systématique, on aurait conclu à tort que l'exigence ${ok?"n'était pas":"était"} satisfaite.`:"L'erreur systématique doit être corrigée avant de conclure."}`}]; },
  /* un seul essai ne suffit pas */
  ()=>{ const want=Math.random()<0.65, c=rnd([{g:"Durée de fermeture d'un volet roulant",o:"volet",u:"s",b:[18,22,26],d:1},{g:"Courant absorbé par un moteur",o:"moteur",u:"A",b:[3.6,4.8,6.2],d:2},{g:"Vitesse de montée d'un monte-charge",o:"montecharge",u:"m/s",b:[0.72,0.85,0.96],d:3}]);
    const o=draw(()=>{ const v=trials(rnd(c.b),c.d,5), m=moy(v), D=disp(v), S=r2(m*(1+rnd([1,-1])*(want?rnd([0.15,0.3,0.45]):rnd([1.7,2.2,2.8]))*D/100),c.d), e=ecart(S,m);
        const x1=v.reduce((a,x)=>Math.abs(x-S)>Math.abs(a-S)?x:a,v[0]), rest=v.slice(); rest.splice(rest.indexOf(x1),1); return {v:[x1,...shuffle(rest)],m,D,S,e,e1:ecart(S,x1)}; },
      o=>o.e>0.05&&Math.abs(o.e-o.D)>=0.4&&far(o.e,o.D,0.25)&&(o.e<o.D)===want&&o.e1>=1);
    const data=table(["Essai","1","2","3","4","5"],[[`${c.g} (${c.u})`,...o.v.map(x=>nfd(x,c.d))]]);
    const fig=f2_ec_essais({obj:c.o,lines:[[c.g,"v-smb"],[`simulation : ${nf(o.S,c.d)} ${c.u}`,"v-lab a s"],["5 essais (numérotés)","v-cap"]],title:c.g,v:o.v,u:c.u});
    const ctx=`${c.g} : la simulation prévoit ${nf(o.S,c.d)} ${c.u}. Le premier essai donne ${nf(o.v[0],c.d)} ${c.u}, soit un écart relatif de ${nf(o.e1,1)} % (référence : essai) ; un élève conclut aussitôt que le modèle est mis en défaut. Quatre essais de plus sont réalisés.`;
    const A="Les essais ne mettent pas le modèle en défaut : la conclusion tirée d'un seul essai était hâtive", B="Les essais mettent le modèle en défaut : l'écart avec la moyenne dépasse la dispersion";
    return [{fig,data,ctx,q:"Calcule la moyenne de la série complète des cinq essais.",type:"num",ans:o.m,tolR:0.01,unit:c.u,expl:`${F(`moyenne = ${FRAC("somme","5")}`)} = ${FRAC(o.v.map(x=>nf(x,c.d)).join(" + "),"5")} = ${U(o.m,c.u)}.`},
      {fig,data,ctx,q:"Calcule l'écart relatif entre la simulation et cette moyenne (référence : moyenne des essais).",type:"num",ans:o.e,tolR:0.03,tolA:0.03,unit:"%",expl:`${FRAC(`|${nf(o.S,c.d)} − ${nf(o.m,c.d)}|`,nf(o.m,c.d))} × 100 = ${U(o.e,"%")}.`},
      {fig,data,ctx:ctx+` Dispersion des cinq essais (plus grand écart relatif à la moyenne) : ${nf(o.D,1)} %.`,q:"Que conclure ?",type:"ch",...mc(want?A:B,[want?B:A,"Le modèle est exact","Il suffit de garder le premier essai : les autres sont inutiles"]),
        expl:`Écart avec la moyenne : ${nf(o.e,2)} % ${want?"<":">"} dispersion ${nf(o.D,1)} %. ${want?"Les essais ne mettent pas le modèle en défaut. Un essai isolé ne dit rien de la dispersion : il faut répéter les essais avant de juger un modèle.":"L'écart dépasse la dispersion : les essais mettent bien le modèle en défaut, mais c'est la série d'essais, et non un essai isolé, qui permet de l'affirmer."}`}]; }
];
POOLS["ana-ecarts"]={
  titre:"Attendu, mesuré, simulé",
  fiche:{t:"Écarts entre performances attendues, mesurées et simulées",l:[
    "Attendu : cahier des charges (client) · mesuré : système réel ou prototype (essais) · simulé : modèle (simulation).",
    `Écart relatif : ${F(`${FRAC("|valeur − référence|","référence")} × 100`)}, toujours positif ; toujours préciser la référence.`,
    "Attendu–mesuré : le système réel satisfait-il le besoin ? Mesuré–simulé : le modèle est-il fidèle ? Attendu–simulé : le modèle prévoit-il le respect du cahier des charges ?",
    "Causes d'écart : hypothèse simplificatrice (frottements, pertes négligés), paramètre mal identifié, dispersion des mesures, conditions d'essai. Remède : enrichir le modèle ou recaler un paramètre.",
    "Écart simulé–mesuré inférieur à la dispersion des essais : « les essais ne mettent pas le modèle en défaut » (jamais « le modèle est exact »). Pour l'exigence, regarder le sens (au moins, au plus)."]},
  count:{1:4,2:4,3:3},1:EC1,2:EC2,3:EC3};
})();
