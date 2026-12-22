/* SI Papara — réservoir de questions « phy-energie-meca » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : phy-energie-meca (séparé de energie_ecarts.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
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
  (o.vl||[]).forEach(v=>{ const x=fr.X(v.t); s+=L(x,fr.Y0,x,fr.Y(v.y),"v-dash")+T(x+(v.a==="end"?-4:4),fr.Y0-(v.dy||7),v.lab,"v-cap",v.a||"start"); });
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
   FIGURES « objets réels » de phy-energie-meca (préfixe f2_em_) : glyphes réutilisables, puis une figure par situation.
   Valeurs du tirage affichées ; la grandeur cherchée est notée « ? ». Glyphes : (x, y) = milieu du contact avec le sol,
   k = échelle, gh = position passée ou future (pointillés ou estompée).
   ====================================================================== */
const f2_em_n=x=>(+x).toFixed(1);
const f2_em_tr=(x,y,k,d)=>(u,v)=>`${f2_em_n(x+(d||1)*k*u)},${f2_em_n(y+k*v)}`;
const f2_em_c=(x,y,r,c)=>`<circle cx="${f2_em_n(x)}" cy="${f2_em_n(y)}" r="${f2_em_n(r)}" class="${c}"/>`;
const f2_em_r=(x,y,w,h,c,rx)=>`<rect x="${f2_em_n(x)}" y="${f2_em_n(y)}" width="${f2_em_n(w)}" height="${f2_em_n(h)}"${rx?` rx="${f2_em_n(rx)}"`:""} class="${c}"/>`;
const f2_em_ghost=s=>`<g opacity=".38">${s}</g>`;
const f2_em_g=(x,y,ang,s)=>`<g transform="translate(${f2_em_n(x)} ${f2_em_n(y)}) rotate(${(+ang).toFixed(2)})">${s}</g>`;   /* glyphe dessiné autour de (0, 0), posé en (x, y) et tourné de ang degrés */
const f2_em_frac=(x,y,nu,de,c)=>T(x,y-5,nu,c||"v-lab s","middle")+L(x-11,y-1,x+11,y-1,"v-thin")+T(x,y+12,de,c||"v-lab s","middle");   /* fraction empilée */
/* --- glyphes --- */
function f2_em_car(x,y,k,gh){ const p=f2_em_tr(x,y,k), w=gh?"v-dash":"v-wheel";
  let s=`<path d="M${p(-52,-14)} L${p(-52,-34)} Q${p(-48,-44)} ${p(-30,-46)} L${p(-16,-62)} L${p(20,-62)} L${p(34,-46)} Q${p(50,-44)} ${p(52,-30)} L${p(52,-14)} Z" class="${gh?"v-dash":"v-body"}"/>`;
  if(!gh) s+=`<path d="M${p(-14,-58)} L${p(-25,-48)} L${p(-3,-48)} L${p(-3,-58)} Z M${p(1,-58)} L${p(1,-48)} L${p(29,-48)} L${p(19,-58)} Z M${p(44,-36)} L${p(51,-36)} L${p(51,-30)} L${p(44,-30)} Z" class="v-box"/>`;
  [-28,28].forEach(u=>{ s+=f2_em_c(x+k*u,y-12*k,12*k,w); if(!gh) s+=f2_em_c(x+k*u,y-12*k,4*k,"v-box"); });
  return s; }
function f2_em_drone(x,y,k,gh){ const X=u=>x+k*u, Y=v=>y+k*v;
  let s=L(X(-20),Y(-2),X(-44),Y(-2))+L(X(20),Y(-2),X(44),Y(-2))+L(X(-44),Y(-2),X(-44),Y(-9))+L(X(44),Y(-2),X(44),Y(-9))
    +L(X(-12),Y(6),X(-18),Y(17))+L(X(12),Y(6),X(18),Y(17))+L(X(-25),Y(17),X(-11),Y(17))+L(X(11),Y(17),X(25),Y(17));
  s+=f2_em_r(X(-20),Y(-8),40*k,15*k,"v-block",5*k)+f2_em_c(X(0),Y(9),3.5*k,"v-box");
  [-44,44].forEach(u=>{ s+=`<ellipse cx="${f2_em_n(X(u))}" cy="${f2_em_n(Y(-11))}" rx="${f2_em_n(17*k)}" ry="${f2_em_n(2.6*k)}" class="v-box"/>`; });
  return gh?f2_em_ghost(s):s; }
function f2_em_pers(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v;
  return L(X(-6),Y(0),X(0),Y(-26))+L(X(6),Y(0),X(0),Y(-26))+L(X(0),Y(-26),X(0),Y(-50))+L(X(0),Y(-46),X(-11),Y(-31))+L(X(0),Y(-46),X(11),Y(-31))+f2_em_c(X(0),Y(-58),7*k,"v-block"); }
function f2_em_skieur(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v;
  return L(X(-24),Y(0),X(22),Y(0))+L(X(22),Y(0),X(28),Y(-4))+L(X(0),Y(-2),X(8),Y(-15))+L(X(8),Y(-15),X(-4),Y(-25))+L(X(-4),Y(-25),X(9),Y(-40))+L(X(8),Y(-38),X(18),Y(-27))+L(X(18),Y(-27),X(4),Y(-1),"v-thin")+f2_em_c(X(14),Y(-46),6*k,"v-block"); }
function f2_em_cycliste(x,y,k,cargo){ const p=f2_em_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  let s=f2_em_c(X(-30),Y(-16),16*k,"v-wheel")+f2_em_c(X(30),Y(-16),16*k,"v-wheel");
  if(cargo) s+=f2_em_r(X(26),Y(-50),30*k,16*k,"v-block",2*k);
  s+=`<path d="M${p(-30,-16)} L${p(-4,-16)} L${p(-12,-42)} Z M${p(-12,-42)} L${p(20,-42)} L${p(-4,-16)} M${p(20,-42)} L${p(30,-16)} M${p(20,-42)} L${p(17,-50)} L${p(25,-50)} M${p(-17,-45)} L${p(-6,-45)}" class="v-ink"/>`;
  return s+L(X(-10),Y(-46),X(8),Y(-66))+L(X(8),Y(-64),X(24),Y(-51))+L(X(-10),Y(-46),X(2),Y(-32))+L(X(2),Y(-32),X(-4),Y(-16))+f2_em_c(X(13),Y(-72),6*k,"v-block"); }
function f2_em_train(x,y,k){ const p=f2_em_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  return L(X(-86),Y(0),X(92),Y(0),"v-thin")+`<path d="M${p(-80,-9)} L${p(-80,-42)} L${p(36,-42)} Q${p(76,-42)} ${p(88,-9)} Z" class="v-body"/>`+f2_em_r(X(-72),Y(-36),100*k,9*k,"v-box",2*k)
    +[-66,-52,28,42].map(u=>f2_em_c(X(u),Y(-5),5*k,"v-wheel")).join(""); }
function f2_em_trott(x,y,k,rider){ const X=u=>x+k*u, Y=v=>y+k*v;
  let s=L(X(26),Y(-11.5),X(30.4),Y(-11.5))+L(X(31),Y(-8),X(22),Y(-70))+L(X(13),Y(-70),X(30),Y(-70))+f2_em_r(X(-36),Y(-14),62*k,5*k,"v-body",2*k)+f2_em_c(X(-30),Y(-8),8*k,"v-wheel")+f2_em_c(X(31),Y(-8),8*k,"v-wheel");
  if(rider) s+=L(X(-14),Y(-14),X(-6),Y(-42))+L(X(-2),Y(-14),X(-6),Y(-42))+L(X(-6),Y(-42),X(0),Y(-68))+L(X(0),Y(-64),X(16),Y(-69))+f2_em_c(X(3),Y(-77),7*k,"v-block");
  return s; }
const f2_em_balle=(x,y,r,tennis,gh)=>f2_em_c(x,y,r,gh?"v-dash":"v-block")+(tennis&&!gh?`<path d="M${f2_em_n(x-r*0.7)} ${f2_em_n(y-r*0.7)} Q${f2_em_n(x-r*0.1)} ${f2_em_n(y)} ${f2_em_n(x-r*0.7)} ${f2_em_n(y+r*0.7)} M${f2_em_n(x+r*0.7)} ${f2_em_n(y-r*0.7)} Q${f2_em_n(x+r*0.1)} ${f2_em_n(y)} ${f2_em_n(x+r*0.7)} ${f2_em_n(y+r*0.7)}" class="v-thin"/>`:"");
const f2_em_caisse=(x,y,w,h,gh)=>f2_em_r(x-w/2,y-h,w,h,gh?"v-dash":"v-block",2)+(gh?"":f2_em_r(x-w/2+4,y-h+4,w-8,h-8,"v-thin",1));
function f2_em_chariot(x,y,k,gh){ const X=u=>x+k*u, Y=v=>y+k*v;
  return f2_em_r(X(-26),Y(-36),52*k,22*k,gh?"v-dash":"v-block",3*k)+f2_em_r(X(-30),Y(-14),60*k,5*k,gh?"v-dash":"v-body",2*k)+[-20,20].map(u=>f2_em_c(X(u),Y(-5),5*k,gh?"v-dash":"v-wheel")).join(""); }
function f2_em_robot(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v;
  return f2_em_r(X(-5),Y(-46),10*k,8*k,"v-box",2*k)+f2_em_r(X(-28),Y(-38),56*k,26*k,"v-body",6*k)+f2_em_c(X(-14),Y(-11),11*k,"v-wheel")+f2_em_c(X(-14),Y(-11),3*k,"v-box")+f2_em_c(X(18),Y(-4),4*k,"v-wheel"); }
function f2_em_luge(x,y,k,pass,gh){ const p=f2_em_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v, i=gh?"v-dash":"v-ink";
  let s=`<path d="M${p(-34,-2)} L${p(24,-2)} Q${p(38,-2)} ${p(38,-14)}" class="${i}" style="stroke-width:2.4"/>`+L(X(-18),Y(-10),X(-18),Y(-2),i)+L(X(12),Y(-10),X(12),Y(-2),i)+f2_em_r(X(-28),Y(-20),50*k,10*k,gh?"v-dash":"v-block",2*k);
  if(pass&&!gh) s+=L(X(-12),Y(-21),X(-8),Y(-46))+L(X(-12),Y(-21),X(18),Y(-23))+L(X(-8),Y(-42),X(10),Y(-29))+f2_em_c(X(-6),Y(-54),7*k,"v-block");
  return s; }
function f2_em_curling(x,y,k,gh){ const p=f2_em_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v, i=gh?"v-dash":"v-ink";
  return `<path d="M${p(-20,-1)} Q${p(-25,-1)} ${p(-25,-7)} L${p(-25,-15)} Q${p(-25,-21)} ${p(-19,-21)} L${p(19,-21)} Q${p(25,-21)} ${p(25,-15)} L${p(25,-7)} Q${p(25,-1)} ${p(20,-1)} Z" class="${gh?"v-dash":"v-block"}"/>`
    +L(X(-25),Y(-11),X(25),Y(-11),gh?"v-dash":"v-thin")+`<polyline points="${p(-6,-21)} ${p(-6,-30)} ${p(16,-30)}" class="${i}" style="stroke-width:3"/>`; }
function f2_em_para(x,y,k,gh){ const p=f2_em_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  const s=`<path d="M${p(-36,-84)} Q${p(0,-122)} ${p(36,-84)} Q${p(0,-96)} ${p(-36,-84)} Z" class="v-box"/>`+[-36,-12,12,36].map(u=>L(X(u),Y(u*u>500?-84:-91),X(0),Y(-44),"v-thin")).join("")
    +L(X(0),Y(-44),X(0),Y(-20))+L(X(0),Y(-20),X(-5),Y(0))+L(X(0),Y(-20),X(5),Y(0))+L(X(0),Y(-40),X(-9),Y(-30))+L(X(0),Y(-40),X(9),Y(-30))+f2_em_c(X(0),Y(-50),6*k,"v-block");
  return gh?f2_em_ghost(s):s; }
const f2_em_cab=(x,y,w,h,gh)=>f2_em_r(x,y,w,h,gh?"v-dash":"v-body",3)+(gh?"":L(x+w/2,y+5,x+w/2,y+h-5,"v-thin"));
/* tramway, bobsleigh, wagon de montagnes russes : dessinés autour de (0, 0) pour être posés et tournés avec f2_em_g */
const f2_em_tramG=gh=>{ const s=f2_em_r(-66,-46,132,38,"v-body",7)+[-56,-36,-16,4,24,44].map(u=>f2_em_r(u,-40,14,12,"v-box",2)).join("")+`<polyline points="-14,-46 0,-62 14,-46" class="v-ink"/>`+L(-10,-64,10,-64)
    +[-48,-36,36,48].map(u=>f2_em_c(u,-5,5,"v-wheel")).join(""); return gh?f2_em_ghost(s):s; };
const f2_em_bobG=gh=>{ const s=`<path d="M-34 -6 L-30 -21 L18 -23 Q36 -23 40 -9 L36 -6 Z" class="v-block"/>`+L(-38,0,34,0)+L(-26,0,-26,-6)+L(26,0,26,-6)+f2_em_c(-16,-27,5.5,"v-box")+f2_em_c(-2,-28,5.5,"v-box"); return gh?f2_em_ghost(s):s; };
const f2_em_wagonG=gh=>{ const s=f2_em_r(-16,-21,32,13,"v-block",3)+f2_em_c(-8,-5,4.5,"v-wheel")+f2_em_c(8,-5,4.5,"v-wheel"); return gh?f2_em_ghost(s):s; };
/* nacelle élévatrice à ciseaux : plateau à H pixels au-dessus du sol */
function f2_em_ciseaux(x,y,H){ let s=f2_em_r(x-40,y-20,80,12,"v-body",3)+f2_em_c(x-26,y-6,6,"v-wheel")+f2_em_c(x+26,y-6,6,"v-wheel");
  const y0=y-20, hs=(H-20)/3; for(let i=0;i<3;i++){ const a=y0-i*hs, b=a-hs; s+=L(x-30,a,x+30,b)+L(x+30,a,x-30,b); }
  s+=f2_em_r(x-38,y-H-8,76,8,"v-body",2)+L(x-38,y-H-8,x-38,y-H-32)+L(x+38,y-H-8,x+38,y-H-32)+L(x-38,y-H-32,x+38,y-H-32)+L(x-38,y-H-20,x+38,y-H-20,"v-thin")+f2_em_pers(x+12,y-H-8,0.62);
  return s; }

/* --- figures --- */
/* N1 cours : drone de masse m, vitesse v, altitude z */
function f2_em_cours(){
  const yG=212, D=[232,92]; let s=ground(16,384,yG)+f2_em_drone(D[0],D[1],1.15);
  s+=L(D[0]+72,D[1],D[0]+134,D[1],"v-n","a")+T(D[0]+103,D[1]-10,"v","v-lab a","middle")+T(D[0],D[1]-30,"masse m","v-lab s","middle");
  s+=L(110,D[1],D[0]-74,D[1],"v-dash")+vcote(118,D[1],yG,"z","end")+T(384,yG+24,"origine : z = 0 et Ep = 0 au sol","v-cap","end");
  return svg(yG+32,s,"Drone de masse m qui vole à la vitesse v, à l'altitude z au-dessus du sol");
}
/* N1 : énergie mécanique à un instant (drone, skieur, nacelle de grande roue, balle de tennis) */
function f2_em_instant(o){
  let s=T(384,26,"Em = ?","v-lab c","end")+T(16,26,o.mlab,"v-lab s"), h=244;
  if(o.k==="drone"){ const yG=214, D=[214,104]; s+=ground(16,384,yG)+f2_em_drone(D[0],D[1],1.05);
    s+=L(D[0]+70,D[1],D[0]+128,D[1],"v-n","a")+T(D[0]+99,D[1]-26,o.vlab,"v-lab a","middle");
    s+=L(96,D[1],D[0]-70,D[1],"v-dash")+vcote(104,D[1],yG,o.zlab,"end")+T(384,yG+22,"origine de Ep : le sol","v-cap","end"); h=yG+30; }
  else if(o.k==="skieur"){ const A=[16,62], B=[292,206], a=Math.atan2(B[1]-A[1],B[0]-A[0]), u=[Math.cos(a),Math.sin(a)], n=[Math.sin(a),-Math.cos(a)], P=[A[0]+0.42*(B[0]-A[0]),A[1]+0.42*(B[1]-A[1])];
    const q=(d,e)=>[P[0]+d*u[0]+e*n[0],P[1]+d*u[1]+e*n[1]];
    s+=`<polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${A[0]},${B[1]}" class="v-body"/>`+ground(16,384,B[1])+f2_em_g(P[0],P[1],deg(a),f2_em_skieur(0,0,1.1));
    const v0=q(26,22), v1=q(82,22), lv=q(70,40); s+=L(v0[0],v0[1],v1[0],v1[1],"v-n","a")+T(lv[0],lv[1],o.vlab,"v-lab a");
    s+=L(P[0]+22,P[1]-24,350,P[1]-24,"v-dash")+vcote(342,P[1]-24,B[1],o.zlab,"end")+T(384,B[1]+24,"origine de Ep : bas de la piste","v-cap","end"); h=B[1]+32; }
  else if(o.k==="nacelle"){ const C=[146,114], R=84, yQ=222; s+=ground(16,384,yQ+14)+f2_em_r(100,yQ,92,14,"v-box",2)+T(146,yQ+11,"quai","v-cap","middle");
    s+=L(C[0],C[1],C[0]-52,yQ)+L(C[0],C[1],C[0]+52,yQ)+`<circle cx="${C[0]}" cy="${C[1]}" r="${R}" class="v-ink"/>`;
    for(let i=0;i<8;i++){ const an=rad(i*45), p=[C[0]+R*Math.cos(an),C[1]-R*Math.sin(an)], b=i===0; s+=L(C[0],C[1],p[0],p[1],"v-thin")+L(p[0],p[1],p[0],p[1]+5,"v-thin")+f2_em_r(p[0]-(b?12:9),p[1]+5,b?24:18,b?17:13,b?"v-block":"v-box",3); }
    s+=piv(C[0],C[1])+L(C[0]+R+24,C[1]+24,C[0]+R+24,C[1]-28,"v-n","a")+T(C[0]+R+32,C[1]-20,o.vlab,"v-lab a");
    s+=L(C[0]+R+14,C[1]+13,C[0]+R+20,C[1]+13,"v-dash")+L(C[0]+R+30,C[1]+13,348,C[1]+13,"v-dash")+vcote(342,C[1]+13,yQ,o.zlab,"end"); h=yQ+24; }
  else { const yG=214, Bc=[150,104]; s+=ground(16,384,yG)+L(300,yG,300,yG-38)+L(294,yG-36,306,yG-36)+T(300,yG-46,"filet","v-cap","middle");
    s+=f2_em_balle(Bc[0],Bc[1],8,true)+L(Bc[0]+12,Bc[1],Bc[0]+74,Bc[1],"v-n","a")+T(Bc[0]+43,Bc[1]-12,o.vlab,"v-lab a","middle");
    s+=L(84,Bc[1],Bc[0]-12,Bc[1],"v-dash")+vcote(92,Bc[1],yG,o.zlab,"end")+T(384,yG+22,"origine de Ep : le sol","v-cap","end"); h=yG+30; }
  return svg(h,s,"Système en mouvement à une altitude donnée au-dessus de l'origine de l'énergie potentielle");
}
/* N1 : effet d'un facteur (vitesse × k, masse × k, hauteur × k) */
function f2_em_facteur(o){
  let s="";
  if(o.v===0){ [106,214].forEach((y,i)=>{ const x=96; s+=ground(16,384,y);
      s+=o.veh==="voiture"?f2_em_car(x,y,0.78):o.veh==="cycliste"?f2_em_cycliste(x,y,0.95):o.veh==="train"?f2_em_train(x,y,0.8):f2_em_trott(x,y,0.95,true);
      const len=i?40*o.k:40; s+=L(186,y-30,186+len,y-30,"v-n","a")+T(192+len,y-25,i?`${o.k}·v`:"v","v-lab a")+T(384,y-58,i?"Ec' = ?":"Ec",i?"v-lab c":"v-lab","end"); });
    return svg(226,s,"Le même véhicule à la vitesse v puis à une vitesse plus grande"); }
  if(o.v===1){ const yG=220, yT=46, hU=96, yb=yG-hU; s+=ground(16,384,yG)+f2_em_r(36,yT-12,328,12,"v-box",2)+L(48,yT,48,yG)+L(352,yT,352,yG)+T(200,24,o.dev,"v-cap","middle");
    [[130,0],[270,1]].forEach(([x,i])=>{ const w=i?(o.k===2?50:60):34, hb=i?(o.k===2?40:46):28;
      s+=f2_em_c(x,yT+8,9,"v-wheel")+L(x,yT+17,x,yb-hb)+f2_em_caisse(x,yb,w,hb)+f2_em_r(x-w/2,yG-hb,w,hb,"v-dash",2)+T(x,yb-hb/2+5,i?`${o.k}·m`:"m","v-lab","middle")+T(x,yG+22,i?"ΔEp' = ?":"ΔEp",i?"v-lab c":"v-lab","middle"); });
    s+=L(62,yb,330,yb,"v-dash")+vcote(326,yb,yG,"h","start");
    return svg(yG+30,s,"Deux charges levées de la même hauteur, la seconde plus lourde"); }
  const yG=222, hp=o.k===4?40:20; s+=ground(16,384,yG)+T(200,24,"lâchés sans vitesse initiale","v-cap","middle");
  [[130,1],[290,o.k]].forEach(([x,f],i)=>{ const y=yG-hp*f; s+=f2_em_balle(x,y,7)+L(x,y+10,x,yG-2,"v-dash")+L(x-34,y,x-12,y,"v-dash")+vcote(x-26,y,yG,i?`${o.k}·h`:"h","end");
    s+=T(x+14,yG-10,i?"v' = ?":"v",i?"v-lab c":"v-lab a"); });
  return svg(yG+16,s,"Même objet lâché de deux hauteurs différentes");
}
/* N1 : signe du travail d'une force (force étudiée en orange, déplacement en bleu) */
function f2_em_signe(o){
  let s=""; const lab=(x,y,t,a)=>T(x,y,t,"v-lab c",a||"start"), dep=(x1,y1,x2,y2,lx,ly,a)=>L(x1,y1,x2,y2,"v-n","a")+T(lx,ly,"déplacement","v-lab a s",a||"start");
  const pente=(A,B,up)=>{ const a=Math.atan2(B[1]-A[1],B[0]-A[0]); return {a,u:[Math.cos(a),Math.sin(a)],n:[Math.sin(a),-Math.cos(a)],poly:`<polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${up?B[0]:A[0]},${up?A[1]:B[1]}" class="v-body"/>`}; };
  switch(o.c){
    case 0: { const A=[16,58], B=[330,200], p=pente(A,B), P=[A[0]+0.42*(B[0]-A[0]),A[1]+0.42*(B[1]-A[1])], q=(d,e)=>[P[0]+d*p.u[0]+e*p.n[0],P[1]+d*p.u[1]+e*p.n[1]];
      s+=p.poly+ground(16,384,B[1])+f2_em_g(P[0],P[1],deg(p.a),f2_em_skieur(0,0,1.2));
      const G=q(4,28), d0=q(-30,78), d1=q(60,78), dl=q(66,84); s+=dep(d0[0],d0[1],d1[0],d1[1],dl[0],dl[1])+L(G[0],G[1],G[0],G[1]+66,"v-t","c")+lab(G[0]+8,G[1]+62,"P"); break; }
    case 1: { let st="M40 206"; for(let i=0;i<6;i++) st+=` L${40+i*48} ${206-i*26} L${40+(i+1)*48} ${206-i*26} L${40+(i+1)*48} ${206-(i+1)*26}`;
      s+=`<path d="${st} L${40+6*48} 206 Z" class="v-body"/>`+ground(16,384,206);
      const x=170, yb=206-2*26; s+=f2_em_r(x-16,yb-26,32,26,"v-block",4)+L(x-6,yb-26,x-6,yb-32)+L(x+6,yb-26,x+6,yb-32)+L(x-6,yb-32,x+6,yb-32);
      s+=dep(126,96,236,36,240,36)+L(x,yb-13,x,yb+52,"v-t","c")+lab(x+8,yb+48,"P")+T(30,30,"valise montée à l'étage","v-cap"); break; }
    case 2: case 6: { const yG=190, x=180; s+=ground(16,384,yG)+f2_em_car(x,yG,1.1)+dep(130,44,236,44,244,49);
      if(o.c===2) s+=L(x,yG,x,yG-104,"v-t","c")+lab(x+8,yG-92,"R (action normale)");
      else s+=L(x-31,yG-2,x-104,yG-2,"v-t","c")+lab(x-72,yG+24,"F (freinage)","middle"); break; }
    case 3: { const yG=196, x=180; s+=ground(16,384,yG)+f2_em_cycliste(x,yG,1.25)+dep(150,50,250,50,258,55)+L(x-12,yG-60,x-92,yG-60,"v-t","c")+lab(x-96,yG-70,"f (air)","end"); break; }
    case 4: { const A=[16,206], B=[372,72], p=pente(A,B,true), P=[A[0]+0.45*(B[0]-A[0]),A[1]+0.45*(B[1]-A[1])], q=(d,e)=>[P[0]+d*p.u[0]+e*p.n[0],P[1]+d*p.u[1]+e*p.n[1]];
      s+=`<polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${B[0]},${A[1]}" class="v-body"/>`+ground(16,384,A[1])+f2_em_g(P[0],P[1],deg(p.a),f2_em_skieur(0,0,1.2));
      const H=q(18,34), tn=rad(deg(-p.a)+22), T1=[H[0]+92*Math.cos(tn),H[1]-92*Math.sin(tn)], T2=[H[0]+66*Math.cos(tn),H[1]-66*Math.sin(tn)];
      s+=L(H[0],H[1],T1[0],T1[1],"v-thin")+L(H[0],H[1],T2[0],T2[1],"v-t","c")+lab(T2[0]-6,T2[1]-10,"T (perche)","end");
      const d0=q(-10,-18), d1=q(80,-18), dl=q(30,-40); s+=dep(d0[0],d0[1],d1[0],d1[1],dl[0],dl[1]+4,"middle"); break; }
    case 5: { const yG=190, x=170; s+=ground(16,384,yG)+f2_em_chariot(x,yG,1.8)+dep(126,70,226,70,234,75)+gSym(x,yG-43)+L(x,yG-35,x,yG+28,"v-t","c")+lab(x+8,yG+24,"P"); break; }
    default: { const yG=214, D=[170,124]; s+=ground(16,384,yG)+f2_em_drone(D[0],D[1],1.2)+L(D[0],D[1]-16,D[0],D[1]-86,"v-t","c")+lab(D[0]+8,D[1]-74,"F (hélices)")+dep(300,170,300,96,308,134); }
  }
  return svg(o.c===3||o.c===6||o.c===2||o.c===5?222:o.c===7?226:224,s,"Force étudiée (orange) et déplacement de son point d'application (bleu)");
}
/* N1 : l'énergie mécanique se conserve-t-elle ? Deux positions A puis B, avec la vitesse */
function f2_em_bilan(o){
  let s="", h=232; const AB=(x,y,t,a)=>T(x,y,t,"v-lab",a||"middle");
  switch(o.c){
    case 0: { s+=L(176,26,176,216)+L(224,26,224,216)+L(176,216,224,216)+T(232,38,"tube vidé de son air","v-cap");
      s+=f2_em_ghost(f2_em_balle(200,64,8))+f2_em_balle(200,170,8)+L(244,52,244,72,"v-n","a")+L(244,150,244,196,"v-n","a")+T(252,66,"v","v-lab a")+T(252,178,"v","v-lab a")+AB(160,68,"A","end")+AB(160,174,"B","end"); break; }
    case 1: { const yG=180; s+=f2_em_r(16,yG,368,14,"v-box")+T(24,yG+30,"glace (frottements négligés)","v-cap");
      [[86,1],[290,0]].forEach(([x,gh])=>{ const p=f2_em_r(x-20,yG-10,40,10,"v-block",3); s+=(gh?f2_em_ghost(p):p)+L(x-20,yG-40,x+30,yG-40,"v-n","a")+T(x+36,yG-35,"v","v-lab a")+AB(x,yG-56,gh?"A":"B"); }); h=yG+40; break; }
    case 2: { s+=f2_em_para(120,128,0.8,true)+f2_em_para(270,236,0.8)+L(166,84,166,124,"v-n","a")+L(316,192,316,232,"v-n","a")+T(174,108,"v","v-lab a")+T(324,216,"v","v-lab a")+AB(92,112,"A")+AB(242,220,"B"); h=244; break; }
    case 3: { const yG=176; s+=ground(16,384,yG)+f2_em_ghost(f2_em_car(86,yG,0.85))+f2_em_car(290,yG,0.85)+L(56,82,136,82,"v-n","a")+L(276,82,300,82,"v-n","a")+T(142,87,"v","v-lab a")+T(306,87,"v","v-lab a")+AB(86,60,"A")+AB(290,60,"B")+T(200,yG+30,"freinage","v-cap","middle"); h=yG+38; break; }
    case 4: { s+=L(160,14,160,230)+L(240,14,240,230)+ground(140,260,230)+f2_em_r(150,8,100,8,"v-box")+L(200,16,200,52,"v-thin")+f2_em_ghost(f2_em_cab(170,160,60,46))+f2_em_cab(170,52,60,46);
      s+=L(256,206,256,166,"v-n","a")+L(256,98,256,58,"v-n","a")+T(264,190,"v","v-lab a")+T(264,82,"v","v-lab a")+AB(146,188,"A","end")+AB(146,80,"B","end")+T(276,124,"vitesse constante","v-cap"); h=246; break; }
    case 5: { const yG=214; s+=ground(16,384,yG)+`<path d="M70 52 L70 ${yG-8} Q130 ${yG-260} 190 ${yG-8} Q230 ${yG-150} 270 ${yG-8}" class="v-dash"/>`+L(80,52,250,52,"v-thin")+T(258,56,"hauteur de départ","v-cap");
      s+=f2_em_balle(70,52,8)+f2_em_balle(130,yG-134,8)+AB(52,56,"A","end")+AB(130,yG-148,"B")+T(384,yG-124,"B : sommet après le rebond","v-cap","end"); h=yG+16; break; }
    case 6: { const yG=230; s+=ground(16,384,yG)+f2_em_drone(150,176,0.9,true)+f2_em_drone(250,70,0.9)+L(204,196,204,170,"v-n","a")+L(304,108,304,40,"v-n","a")+T(212,186,"v","v-lab a")+T(312,78,"v","v-lab a")+AB(150,212,"A")+AB(250,108,"B"); h=242; break; }
    default: { const yG=222, yR=200, pts=[]; for(let i=0;i<=40;i++){ const t=i/40; pts.push([20+250*t,60+(yR-60)*(1-Math.cos(Math.PI*t))/2]); } pts.push([384,yR]);
      s+=ground(16,384,yG)+`<polyline points="${pts.map(P2).join(" ")}" class="v-ink" style="stroke-width:3"/>`;
      for(let x=34;x<384;x+=24){ const j=pts.findIndex(p=>p[0]>=x); if(j>0) s+=L(x,pts[j][1]+3,x,yG,"v-hatch"); }
      const At=pts[4], an=deg(Math.atan2(pts[5][1]-pts[3][1],pts[5][0]-pts[3][0])); s+=f2_em_g(At[0],At[1],an,f2_em_wagonG(true))+f2_em_g(320,yR,0,f2_em_wagonG(false));
      s+=L(At[0]+4,At[1]-34,At[0]+26,At[1]-29,"v-n","a")+L(296,yR-36,370,yR-36,"v-n","a")+T(376,yR-31,"v","v-lab a")+AB(At[0]-6,At[1]-40,"A")+AB(320,yR-50,"B")+T(16,yG+22,"rails, frottements négligés","v-cap"); h=yG+30; }
  }
  return svg(h,s,"Système en deux positions successives A puis B, avec sa vitesse");
}
/* N1 : vitesse déduite d'une énergie cinétique mesurée sur banc d'essai */
function f2_em_banc(o){
  const yG=196, x=104; let s=ground(16,384,yG);
  s+=o.obj==="robot"?f2_em_robot(x,yG,1.6):o.obj==="trott"?f2_em_trott(x,yG,1.25,true):f2_em_chariot(x,yG,1.8);
  [236,300].forEach(xb=>{ s+=f2_em_r(xb-4,yG-64,8,64,"v-box",2)+f2_em_c(xb,yG-54,3,"v-pt"); });
  s+=L(236,yG-64,236,106,"v-dash")+L(300,yG-64,300,106,"v-dash")+L(236,106,300,106,"v-dash")+rbox(214,52,108,40,["Ec mesurée :",o.Eclab])+L(268,92,268,106,"v-dash");
  s+=T(268,yG+24,"capteurs de passage","v-cap","middle")+L(x-36,40,x+34,40,"v-t","c")+T(x+40,45,"v = ?","v-lab c")+T(x,64,o.mlab,"v-lab s","middle");
  return svg(yG+32,s,"Mobile sur un banc d'essai équipé d'un capteur qui mesure son énergie cinétique");
}
/* N1 : altitude déduite d'une énergie potentielle (nacelle élévatrice, drone, benne de grue) */
function f2_em_hauteur(o){
  const yG=228; let s=ground(16,384,yG), zt, xc=300;
  if(o.obj==="nacelle"){ const H=128; s+=f2_em_ciseaux(150,yG,H); zt=yG-H; s+=L(192,zt,xc+6,zt,"v-dash"); }
  else if(o.obj==="drone"){ zt=92; s+=f2_em_drone(150,zt,1.2)+L(226,zt,xc+6,zt,"v-dash"); }
  else { s+=L(52,yG,52,30)+L(68,yG,68,30); for(let y=yG;y>40;y-=22) s+=L(52,y,68,y-22,"v-thin");
    s+=f2_em_r(20,24,290,8,"v-box")+L(60,24,60,10)+L(60,10,20,24,"v-thin")+L(60,10,300,24,"v-thin")+f2_em_r(228,32,24,8,"v-block")+L(240,40,240,104,"v-thin")+`<path d="M222 104 L258 104 L252 130 L228 130 Z" class="v-block"/>`;
    zt=130; s+=L(256,zt,xc+6,zt,"v-dash"); }
  const yl=o.obj==="grue"?66:26; s+=vcote(xc,zt,yG,"z = ?","start")+T(384,yl,o.mlab,"v-lab s","end")+T(384,yl+20,o.Eplab,"v-lab s","end")+T(384,yG+22,"origine de Ep : le sol","v-cap","end");
  return svg(yG+30,s,"Système à une hauteur inconnue au-dessus du sol");
}
/* N1 cours : luge qui descend de A à B, forces appliquées */
function f2_em_AB(){
  const A=[24,58], B=[364,196], a=Math.atan2(B[1]-A[1],B[0]-A[0]), u=[Math.cos(a),Math.sin(a)], n=[Math.sin(a),-Math.cos(a)], P=[A[0]+0.46*(B[0]-A[0]),A[1]+0.46*(B[1]-A[1])];
  const q=(d,e)=>[P[0]+d*u[0]+e*n[0],P[1]+d*u[1]+e*n[1]], G=q(-6,20);
  let s=`<polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${A[0]},${B[1]}" class="v-body"/>`+ground(16,384,B[1])+f2_em_g(P[0],P[1],deg(a),f2_em_luge(0,0,1.15,true));
  const R0=q(-34,2), R1=q(-34,74), F0=q(-40,10), F1=q(-104,10); s+=gSym(G[0],G[1])+L(G[0],G[1]+8,G[0],G[1]+70,"v-f","f")+T(G[0]+8,G[1]+66,"P","v-lab")+L(R0[0],R0[1],R1[0],R1[1],"v-f","f")+T(R1[0]-8,R1[1]+2,"R","v-lab","end")+L(F0[0],F0[1],F1[0],F1[1],"v-t","c")+T(F1[0]+16,F1[1]-12,"f","v-lab c","middle");
  s+=pt(A[0],A[1],"",0,0)+T(A[0]+6,A[1]-10,"A","v-lab")+pt(B[0],B[1],"",0,0)+T(B[0]-4,B[1]-12,"B","v-lab","end")+T(384,B[1]+24,"exemple : une luge descend de A à B","v-cap","end");
  return svg(B[1]+32,s,"Luge qui descend une pente de A à B : poids, action normale et frottement");
}
/* N2 : objet lancé qui glisse jusqu'à l'arrêt (pierre de curling, caisse, luge) */
function f2_em_glisse(o){
  const yG=156, x0=118, x1=318; let s=ground(16,384,yG);
  if(o.obj==="curling") s+=f2_em_r(16,yG-3,368,3,"v-box")+f2_em_curling(x0,yG-3,1.25)+f2_em_curling(x1,yG-3,1.25,true)+T(16,yG+26,"piste glacée","v-cap");
  else if(o.obj==="caisse") s+=f2_em_caisse(x0,yG,52,40)+f2_em_caisse(x1,yG,52,40,true);
  else s+=f2_em_luge(x0,yG,1.15,true)+f2_em_luge(x1,yG,1.15,false,true);
  s+=L(x0-22,62,x0+42,62,"v-n","a")+T(x0+10,52,o.v0lab,"v-lab a","middle")+T(x1,62,"arrêt : v = 0","v-cap","middle");
  s+=L(x0-34,yG-16,x0-86,yG-16,"v-t","c")+T(x0-60,yG-28,"f = ?","v-lab c","middle");
  s+=L(x0,yG+6,x0,yG+40,"v-dash")+L(x1,yG+6,x1,yG+40,"v-dash")+cote(x0,x1,yG+36,o.dlab);
  return svg(yG+46,s,"Objet lancé qui glisse sur un sol horizontal jusqu'à l'arrêt");
}
/* N2 : balle lancée vers le haut, point où la vitesse est divisée par deux */
function f2_em_vdemi(o){
  const yG=232, O=[200,198], M=[200,90]; let s=ground(80,320,yG)+f2_em_r(178,yG-14,44,14,"v-box",2)+f2_em_r(192,O[1]+8,16,yG-14-O[1]-8,"v-body",2);
  s+=L(O[0],O[1]-80,O[0],M[1]+10,"v-dash")+f2_em_balle(O[0],O[1],7)+L(O[0],O[1]-10,O[0],O[1]-74,"v-n","a")+T(O[0]+10,O[1]-40,o.v0lab,"v-lab a")+T(O[0]+14,O[1]+6,"O","v-lab s");
  s+=f2_em_balle(M[0],M[1],7)+L(M[0],M[1]-10,M[0],M[1]-42,"v-n","a")+T(M[0]+10,M[1]-24,"v =","v-lab a")+f2_em_frac(M[0]+60,M[1]-24,"v0","2","v-lab a s")+T(M[0]+14,M[1]+12,"M","v-lab s");
  s+=L(150,M[1],190,M[1],"v-dash")+L(150,O[1],190,O[1],"v-dash")+vcote(156,M[1],O[1],"z = ?","end")+T(392,24,"figure non à l'échelle","v-cap","end");
  return svg(246,s,"Balle lancée vers le haut depuis O ; en M, sa vitesse est divisée par deux");
}
/* N2 : choc contre un obstacle et chute équivalente */
function f2_em_crash(o){
  const yG=206; let s=ground(16,384,yG)+T(200,22,"même vitesse à l'impact","v-cap","middle");
  s+=f2_em_r(170,yG-62,14,62,"v-block")+f2_em_car(100,yG,0.75)+L(70,yG-78,134,yG-78,"v-n","a")+T(102,yG-88,o.vlab,"v-lab a","middle")+T(100,yG+26,"choc contre un obstacle fixe","v-cap","middle");
  s+=L(196,30,196,yG+30,"v-thin");
  s+=f2_em_r(318,56,60,yG-56,"v-body"); for(let y=72;y<yG-30;y+=40) s+=f2_em_r(330,y,14,20,"v-box")+f2_em_r(352,y,14,20,"v-box");
  s+=f2_em_car(272,72,0.45)+L(272,76,272,yG-4,"v-dash")+L(238,72,250,72,"v-dash")+vcote(244,72,yG,"h = ?","end")+T(300,yG+26,"chute sans vitesse initiale","v-cap","middle");
  return svg(yG+34,s,"Voiture qui heurte un obstacle, comparée à une voiture qui tombe d'une hauteur h");
}
/* N3 : colis lâché par un drone qui descend ; o.q = 1 (h max) ou 2 (h imposée) */
function f2_em_dronecolis(o){
  const yG=232, x=150, yP=94; let s=ground(16,384,yG)+f2_em_drone(x,46,1.1)+L(x+80,26,x+80,72,"v-n","a")+T(x+88,52,o.v0lab,"v-lab a");
  s+=f2_em_caisse(x,yP+20,26,20)+T(x-20,yP+15,o.mlab,"v-lab s","end")+L(x,yP+24,x,yG-4,"v-dash")+L(x+16,yP+10,316,yP+10,"v-dash")+vcote(310,yP+10,yG,o.hlab,"start");
  s+=T(x+10,yG-12,o.solab,o.q===2?"v-lab c":"v-lab s")+(o.lim?T(x+10,yG-30,o.lim,"v-cap"):"");
  return svg(246,s,"Drone qui descend verticalement et lâche un colis");
}
/* N3 : véhicule (balle, voiture, vélo cargo) avec sa vitesse et, si o.F, une force opposée au mouvement */
function f2_em_mobile(o){
  const yG=180; let s=ground(16,384,yG), x=150;
  if(o.obj==="balle"){ s+=f2_em_balle(x,yG-70,9,true)+L(x+14,yG-70,x+82,yG-70,"v-n","a")+T(x+48,yG-82,o.vlab,"v-lab a","middle")+T(x,yG-44,o.mlab,"v-lab s","middle"); }
  else { s+=o.obj==="voiture"?f2_em_car(x,yG,1.1):f2_em_cycliste(x,yG,1.3,true); s+=L(x-40,52,x+40,52,"v-n","a")+T(x+48,57,o.vlab,"v-lab a")+T(x,30,o.mlab,"v-lab s","middle");
    if(o.F) s+=L(x-58,yG-40,x-124,yG-40,"v-t","c")+T(x-90,yG-52,o.F,"v-lab c","middle"); }
  return svg(yG+18,s,"Mobile en mouvement sur un sol horizontal");
}
/* N3 : caisse montée de A à B */
function f2_em_monte(o){
  const yG=222, yB=110; let s=ground(16,384,yG)+f2_em_r(220,yB,164,yG-yB,"v-body")+L(220,yB,384,yB);
  s+=f2_em_ghost(f2_em_caisse(120,yG,46,34))+f2_em_caisse(290,yB,46,34)+`<path d="M120 ${yG-40} Q140 ${yB-70} 270 ${yB-44}" class="v-dash" marker-end="url(#m-d)"/>`;
  s+=T(120,yG+22,"A","v-lab","middle")+T(290,yB-44,"B","v-lab","middle")+L(170,yB,214,yB,"v-dash")+vcote(178,yB,yG,o.hlab,"end")+T(16,24,o.lab,"v-cap");
  return svg(yG+30,s,"Caisse montée d'un point A à un point B plus haut");
}
/* N3 : rebonds successifs d'une balle (figure non à l'échelle) */
function f2_em_rebonds(o){
  const yG=214, H0=168, r=0.62, x0=112; let s=ground(16,384,yG)+L(x0,yG-H0,x0,yG,"v-dash")+f2_em_balle(x0,yG-H0,8,true);
  s+=L(x0-34,yG-H0,x0-10,yG-H0,"v-dash")+vcote(x0-26,yG-H0,yG,o.h0lab,"end");
  let x=x0, hh=H0; for(let i=1;i<=4;i++){ hh*=r; const w=14+7*Math.sqrt(hh); s+=`<path d="M${f2_em_n(x)} ${yG} Q${f2_em_n(x+w/2)} ${f2_em_n(yG-2*hh)} ${f2_em_n(x+w)} ${yG}" class="v-dash"/>`;
    const q=i===o.n; s+=T(x+w/2,yG-hh-8,q?`h${i} = ?`:`h${i}`,q?"v-lab c":"v-lab s","middle"); x+=w; }
  s+=T(392,24,o.cap,"v-cap","end")+T(392,42,"figure non à l'échelle","v-cap","end");
  return svg(yG+16,s,"Balle lâchée sans vitesse qui rebondit plusieurs fois en remontant de moins en moins haut");
}
/* N3 : tramway qui descend une rampe à vitesse constante (pente exagérée) */
function f2_em_tram(o){
  const A=[24,78], B=[376,196], a=Math.atan2(B[1]-A[1],B[0]-A[0]), u=[Math.cos(a),Math.sin(a)], n=[Math.sin(a),-Math.cos(a)], at=(f,e)=>[A[0]+f*(B[0]-A[0])+e*n[0],A[1]+f*(B[1]-A[1])+e*n[1]];
  let s=`<polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${A[0]},${B[1]}" class="v-body"/>`+ground(16,384,B[1]);
  const c0=at(0,50), c1=at(1,50); s+=L(c0[0],c0[1],c1[0],c1[1],"v-thin"); [0.04,0.5,0.96].forEach(f=>{ const p0=at(f,0), p1=at(f,56); s+=L(p0[0],p0[1],p1[0],p1[1],"v-thin"); });
  [[0.24,true],[0.72,false]].forEach(([f,gh])=>{ const P=at(f,0); s+=f2_em_g(P[0],P[1],deg(a),`<g transform="scale(.75)">${f2_em_tramG(gh)}</g>`); const v0=at(f-0.07,70), v1=at(f+0.05,70); s+=L(v0[0],v0[1],v1[0],v1[1],"v-n","a")+T(v1[0]+6,v1[1]+4,"v","v-lab a"); });
  s+=rotT(at(0.48,-14)[0],at(0.48,-14)[1],o.Llab,deg(a),"v-cap","middle")+vcote(16,A[1],B[1])+T(30,(A[1]+B[1])/2+24,o.hlab,"v-cap")+T(384,24,"vitesse constante · pente exagérée","v-cap","end");
  s+=T(384,B[1]+24,`résistance à l'avancement : ${o.flab}`,"v-cap","end");
  return svg(B[1]+32,s,"Tramway qui descend une rampe à vitesse constante, alimenté par une ligne aérienne");
}
/* N3 : descente (bobsleigh, skieur, cycliste) d'un dénivelé h, vitesse mesurée en bas */
function f2_em_descente(o){
  const yB=214, xA=62, xB=300, yA=88, pts=[]; for(let i=0;i<=50;i++){ const t=i/50; pts.push([xA+(xB-xA)*t,yA+(yB-yA)*(1-Math.cos(Math.PI*t))/2]); }
  let s=`<polygon points="${pts.map(P2).join(" ")} ${xB},${yB} ${xA},${yB}" class="v-body"/>`+ground(16,384,yB)+`<polyline points="${pts.map(P2).join(" ")}" class="v-ink"/>`;
  const gl=k=>o.obj==="bob"?f2_em_bobG(k):o.obj==="skieur"?f2_em_skieur(0,0,1):f2_em_cycliste(0,0,0.8);
  s+=f2_em_g(xA+18,yA,0,o.obj==="bob"?f2_em_bobG(true):f2_em_ghost(gl()))+T(xA+68,yA-10,"départ : v ≈ 0","v-cap");
  s+=f2_em_g(340,yB,0,gl(false))+L(306,yB-86,370,yB-86,"v-n","a")+T(384,yB-118,o.vlab,"v-lab a s","end")+T(384,yB-100,"v sans frottement = ?","v-lab c s","end");
  s+=vcote(30,yA,yB)+L(24,yA,xA-4,yA,"v-dash")+T(70,(yA+yB)/2+18,o.hlab,"v-cap");
  return svg(yB+16,s,"Descente d'un dénivelé h depuis l'arrêt, vitesse mesurée en bas");
}

/* ======================================================================
   ÉNERGIE MÉCANIQUE ET TRAVAIL — phy-energie-meca
   ====================================================================== */
const EM1=[
  /* cours : expressions et unité des énergies */
  ()=>{ const K=[
      ["Quelle expression donne l'énergie mécanique d'un solide de masse m, de vitesse v, à l'altitude z (axe vertical vers le haut, Ep = 0 en z = 0) ?","Em = ½·m·v² + m·g·z",["Em = m·v² + m·g·z","Em = ½·m·v² − m·g·z","Em = ½·m·v + m·g·z"],"L'énergie mécanique est la somme de l'énergie cinétique ½·m·v² et de l'énergie potentielle de pesanteur m·g·z."],
      ["Quelle expression donne l'énergie cinétique d'un solide de masse m en translation à la vitesse v ?","Ec = ½·m·v²",["Ec = m·v²","Ec = ½·m·v","Ec = ½·m²·v"],"Ec est proportionnelle à la masse et au carré de la vitesse ; elle est en joules si m est en kg et v en m/s."],
      ["Quelle expression donne l'énergie potentielle de pesanteur d'un solide de masse m situé à l'altitude z au-dessus de l'origine choisie ?","Ep = m·g·z",["Ep = ½·m·g·z","Ep = m·z",`Ep = ${FRAC("m·g","z")}`],"z est mesurée verticalement, vers le haut, depuis l'origine choisie, où Ep = 0."],
      ["Dans quelle unité du Système international s'exprime une énergie mécanique ?","Le joule (J)",["Le watt (W)","Le newton (N)","Le kilogramme mètre par seconde (kg·m/s)"],"Énergies et travaux s'expriment en joules : 1 J = 1 N·m. Le watt (1 W = 1 J/s) est une unité de puissance."]];
    const [q,ok,w,e]=rnd(K); return {fig:f2_em_cours(),ctx:"Exemple (figure) : un drone de masse m vole à la vitesse v, à l'altitude z au-dessus du sol, pris comme origine de l'énergie potentielle de pesanteur.",q,type:"ch",...mc(ok,w),expl:`${HL(ok)}. ${e}`}; },
  /* énergie mécanique à un instant, origine précisée */
  ()=>{ const S=rnd([
      {n:"Un drone de livraison",m:[1.5,2.4,3.2,4.5],z:[12,15,20,25,30],v:[4,5,6,8,10],o:"au-dessus du sol",r:"au niveau du sol",k:1,f:"drone"},
      {n:"Un skieur",m:[60,70,75,85],z:[20,30,40,50],v:[6,8,10,12,15],o:"au-dessus du bas de la piste",r:"au bas de la piste",k:1000,f:"skieur"},
      {n:"Une nacelle de grande roue",m:[400,500,600],z:[15,20,25,30],v:[0.4,0.5,0.6],o:"au-dessus du quai d'embarquement",r:"au niveau du quai",k:1000,f:"nacelle"},
      {n:"Une balle de tennis",m:[0.058],z:[1.2,1.8,2.5],v:[15,20,25,30],o:"au-dessus du sol",r:"au niveau du sol",k:1,f:"balle"}]);
    const m=rnd(S.m), z=rnd(S.z), v=rnd(S.v), Ec=0.5*m*v*v, Ep=m*g*z, Em=(Ec+Ep)/S.k, u=S.k>1?"kJ":"J";
    return {fig:f2_em_instant({k:S.f,mlab:`m = ${nf(m,3)} kg`,vlab:`v = ${nf(v,1)} m/s`,zlab:`z = ${nf(z,1)} m`}),ctx:`${S.n} de masse m = ${nf(m,3)} kg se déplace à v = ${nf(v,1)} m/s, à l'altitude z = ${nf(z,1)} m ${S.o}. L'origine de l'énergie potentielle de pesanteur est prise ${S.r}. g = 9,81 m/s².`,
      q:`Calcule son énergie mécanique Em${S.k>1?", en kJ":""}.`,type:"num",ans:Em,tolR:0.02,unit:u,
      expl:`Ec = ½·m·v² = 0,5 × ${nf(m,3)} × ${nf(v,1)}² = ${nf(Ec,2)} J ; Ep = m·g·z = ${nf(m,3)} × 9,81 × ${nf(z,1)} = ${nf(Ep,2)} J. ${F("Em = Ec + Ep")} = ${S.k>1?`${nf(Ec+Ep,0)} J, soit ${U(Em,"kJ")}`:U(Em,"J")}.`}; },
  /* effet d'un facteur sur Ec, Ep ou la vitesse d'arrivée */
  ()=>{ const v=rnd([0,1,2]), uq=a=>[...new Set(a)];
    if(v===0){ const k=rnd([2,3]), [sys,veh]=rnd([["Une voiture","voiture"],["Un cycliste","cycliste"],["Un train","train"],["Une trottinette","trottinette"]]);
      return {fig:f2_em_facteur({v:0,k,veh}),q:`${sys} passe d'une vitesse v à une vitesse ${k}·v. Par combien son énergie cinétique est-elle multipliée ?`,type:"ch",...mc(`Par ${k*k}`,uq([`Par ${k}`,`Par ${2*k}`,`Par ${k**3}`]).filter(x=>x!==`Par ${k*k}`)),grid:true,
        expl:`${F("Ec = ½·m·v²")} : Ec est proportionnelle au carré de la vitesse. Vitesse × ${k} ⇒ Ec × ${k}² = ${k*k}. C'est pour cela que la distance de freinage augmente très vite avec la vitesse.`}; }
    if(v===1){ const k=rnd([2,3]), sys=rnd(["Un monte-charge","Une grue","Un treuil"]);
      return {fig:f2_em_facteur({v:1,k,dev:`${sys} : deux charges levées de la même hauteur h`}),q:`${sys} soulève deux charges à la même hauteur ; la seconde a une masse ${k} fois plus grande que la première. Par combien le gain d'énergie potentielle de pesanteur est-il multiplié ?`,type:"ch",...mc(`Par ${k}`,uq([`Par ${k*k}`,`Par ${2*k}`,"Il ne change pas"]).filter(x=>x!==`Par ${k}`)),grid:true,
        expl:`${F("ΔEp = m·g·Δz")} : à même hauteur, ΔEp est proportionnelle à la masse. Masse × ${k} ⇒ ΔEp × ${k}.`}; }
    const k=rnd([4,9]), r=Math.sqrt(k);
    return {fig:f2_em_facteur({v:2,k}),q:`Un objet est lâché sans vitesse initiale, frottements négligés. On multiplie sa hauteur de chute par ${k}. Par combien sa vitesse d'arrivée au sol est-elle multipliée ?`,type:"ch",...mc(`Par ${r}`,[`Par ${k}`,`Par ${k*k}`,`Par ${2*k}`]),grid:true,
      expl:`Conservation de l'énergie mécanique : ½·m·v² = m·g·h, donc ${F("v = √(2·g·h)")}. La vitesse est proportionnelle à √h : hauteur × ${k} ⇒ vitesse × √${k} = ${r}.`}; },
  /* travail d'une force constante inclinée */
  ()=>{ const S=rnd([{n:"Un employé tire une caisse",k:"caisse",F:[80,100,120,150,180]},{n:"Un enfant tire sa luge",k:"luge",F:[20,25,30,40]},{n:"Un robot de manutention tire un chariot",k:"chariot",F:[60,90,120,150]}]);
    const Fv=rnd(S.F), al=rnd([20,25,30,35,40,45,50,60]), d=rnd([5,6,8,10,12,15,20]), W=Fv*d*Math.cos(rad(al));
    return {fig:fx_emeca_force({al,kind:S.k,Flab:`F = ${Fv} N`,dlab:`AB = ${d} m`}),ctx:`${S.n} avec une corde : la force F exercée par la corde est constante et fait un angle α = ${al}° avec l'horizontale. Le déplacement AB est horizontal.`,
      q:"Calcule le travail de la force F sur le déplacement AB.",type:"num",ans:W,tolR:0.02,unit:"J",
      expl:`${F("W = F·AB·cos α")} = ${Fv} × ${d} × cos ${al}° = ${U(W,"J")}. Seule la composante de F parallèle au déplacement, F·cos α, travaille.`}; },
  /* signe du travail : moteur, résistant ou nul */
  ()=>{ const C=[
      ["du poids d'un skieur qui descend une piste",0,"le poids est vertical vers le bas et le skieur descend : l'angle entre le poids et le déplacement est inférieur à 90°"],
      ["du poids d'une valise que l'on monte à l'étage",1,"le poids est dirigé vers le bas alors que la valise monte : l'angle dépasse 90°"],
      ["de l'action normale d'une route horizontale sur une voiture qui roule",2,"l'action normale est perpendiculaire au déplacement : cos 90° = 0"],
      ["de la force de frottement de l'air sur un cycliste",1,"la force de frottement est opposée au mouvement : cos 180° = −1"],
      ["de la force exercée par la perche d'un téléski sur un skieur qui monte",0,"la perche tire le skieur dans le sens de son déplacement"],
      ["du poids d'un chariot qui roule sur un sol horizontal",2,"le poids est vertical et le déplacement horizontal : ils sont perpendiculaires"],
      ["de la force de freinage exercée par la route sur une voiture qui ralentit",1,"la force de freinage est opposée au déplacement"],
      ["de la poussée des hélices d'un drone qui monte verticalement",0,"la poussée est dirigée vers le haut, dans le sens du déplacement"]];
    const ci=ri(0,C.length-1), [t,k,e]=C[ci], ch=["Moteur (W > 0)","Résistant (W < 0)","Nul (W = 0)"];
    return {fig:f2_em_signe({c:ci}),q:`Le travail ${t} est-il moteur, résistant ou nul ?`,type:"ch",ch,ok:k,expl:`${cap(e)}. Avec ${F("W = F·AB·cos α")}, le travail est ${F(["moteur","résistant","nul"][k])}.`}; },
  /* travail du poids en descente : la longueur de la pente n'intervient pas */
  ()=>{ const S=rnd([{n:"Un colis",v:"glisse sur un toboggan de livraison",m:[5,8,12,15]},{n:"Une luge et son passager",v:"descendent une piste",m:[40,55,70]},{n:"Un wagonnet",v:"descend une rampe",m:[120,150,200]}]);
    const m=rnd(S.m), h=rnd([2,3,4,5,6,8,10,12]), al=rnd([15,20,25,30]), Lg=r2(h/Math.sin(rad(al)),1), W=m*g*h;
    return {fig:fx_emeca_pente({al,hlab:`h = ${nf(h,1)} m`,Llab:`L = ${nf(Lg,1)} m`,alab:false,obj:"bloc"}),ctx:`${S.n} (masse m = ${m} kg) ${S.v} de A à B. A est à h = ${nf(h,1)} m au-dessus de B ; la longueur de la pente vaut L = ${nf(Lg,1)} m. g = 9,81 m/s².`,
      q:"Calcule le travail du poids entre A et B.",type:"num",ans:W,tolR:0.02,unit:"J",
      expl:`${F("W(P) = m·g·(zA − zB)")} = ${m} × 9,81 × ${nf(h,1)} = ${U(W,"J")}. Le travail du poids ne dépend que de la différence d'altitude, pas du chemin suivi : la longueur L n'intervient pas. Il est moteur, car le système descend.`}; },
  /* identifier Ec, Ep et Em sur une simulation de chute libre */
  ()=>{ const m=rnd([0.2,0.45,0.5,0.6]), h=rnd([5,8,10,12,15,20]), tf=Math.sqrt(2*h/g), Em=m*g*h;
    const fs={Ec:t=>0.5*m*(g*t)**2,Ep:t=>m*g*(h-0.5*g*t*t),Em:()=>Em}, P={Ec:[0.5,-16,-10],Ep:[0.25,0,20],Em:[0.85,0,-14]}, keys=shuffle(["Ec","Ep","Em"]);
    const fig=fx_emeca_graph({xmax:tf*1.04,ymax:Em*1.15,xl:"t (s)",yl:"E (J)",curves:keys.map((k,i)=>({f:fs[k],x1:tf,cls:["v-curve","v-me","v-vec"][i],lab:String(i+1),num:1,lx:P[k][0]*tf,dx:P[k][1],dy:P[k][2]}))});
    const tg=rnd(["Ec","Ep","Em"]), nm={Ec:"l'énergie cinétique Ec",Ep:"l'énergie potentielle de pesanteur Ep",Em:"l'énergie mécanique Em"};
    const why={Ec:"elle part de 0 (balle lâchée sans vitesse) et augmente, car la vitesse augmente",Ep:"elle diminue, car l'altitude diminue, et s'annule au sol (origine de Ep)",Em:"elle reste constante : sans frottement, l'énergie mécanique se conserve"};
    return {fig,ctx:`Simulation de la chute d'une balle de ${nf(m,2)} kg lâchée sans vitesse initiale d'une hauteur de ${h} m, frottements de l'air négligés. Les trois courbes représentent Ec, Ep (origine au sol) et Em en fonction du temps.`,
      q:`Quelle courbe représente ${nm[tg]} ?`,type:"ch",ch:["Courbe 1","Courbe 2","Courbe 3"],ok:keys.indexOf(tg),
      expl:`Courbe ${keys.indexOf(tg)+1} : ${why[tg]}. ${keys.filter(k=>k!==tg).map(k=>`Courbe ${keys.indexOf(k)+1} : ${k}`).join(" ; ")}.`}; },
  /* l'énergie mécanique se conserve-t-elle ? */
  ()=>{ const C=[
      ["Une bille tombe dans un tube où l'on a fait le vide.",0,"seul le poids travaille, il n'y a aucun frottement : Em se conserve"],
      ["Un palet glisse sur une patinoire ; les frottements sont négligés.",0,"le poids et l'action normale de la glace sont perpendiculaires au déplacement et il n'y a pas de frottement : Em se conserve"],
      ["Un parachutiste descend à vitesse constante.",1,"Ec est constante mais Ep diminue : les frottements de l'air font diminuer Em"],
      ["Une voiture freine jusqu'à l'arrêt sur une route horizontale.",1,"Ep ne change pas et Ec diminue : la force de freinage, non conservative, a un travail résistant"],
      ["Un ascenseur monte à vitesse constante, tiré par son câble.",2,"Ec est constante et Ep augmente : la tension du câble, force non conservative, a un travail moteur"],
      ["Une balle rebondit sur le sol et remonte moins haut qu'au départ.",1,"à chaque rebond, une partie de l'énergie est dissipée (déformation, échauffement) : Em diminue"],
      ["Un drone monte verticalement en accélérant.",2,"Ec et Ep augmentent toutes les deux : la poussée des hélices apporte de l'énergie"],
      ["Un wagon de montagnes russes roule sur ses rails, frottements négligés.",0,"l'action des rails est perpendiculaire au déplacement et le poids est conservatif : Em se conserve"]];
    const ci=ri(0,C.length-1), [t,k,e]=C[ci];
    return {fig:f2_em_bilan({c:ci}),ctx:`${t} La figure montre deux positions successives, A puis B.`,q:"Comment évolue l'énergie mécanique du système au cours du mouvement ?",type:"ch",ch:["Elle se conserve","Elle diminue","Elle augmente"],ok:k,
      expl:`${cap(e)}. ${F("ΔEm = somme des travaux des forces non conservatives")}.`}; },
  /* vitesse à partir de l'énergie cinétique */
  ()=>{ const S=rnd([{n:"un chariot de convoyeur",m:[20,30,40,50],f:"chariot"},{n:"un robot mobile",m:[8,12,15,25],f:"robot"},{n:"une trottinette et son utilisateur",m:[80,90,95,100],f:"trott"}]);
    const m=rnd(S.m), v0=rnd([1.2,1.5,2,2.5,3,4,5]), Ec=Math.round(0.5*m*v0*v0), v=Math.sqrt(2*Ec/m);
    return {fig:f2_em_banc({obj:S.f,mlab:`m = ${m} kg`,Eclab:`${nf(Ec,0)} J`}),ctx:`Sur un banc d'essai, on mesure l'énergie cinétique d'${S.n} de masse m = ${m} kg : Ec = ${nf(Ec,0)} J.`,q:"Quelle est sa vitesse ?",type:"num",ans:v,tolR:0.02,unit:"m/s",
      expl:`${F("Ec = ½·m·v²")}, donc ${F(`v = √(${FRAC("2·Ec","m")})`)} = √(2 × ${FRAC(nf(Ec,0),m)}) = ${U(v,"m/s")}.`}; },
  /* altitude à partir de l'énergie potentielle */
  ()=>{ const S=rnd([{n:"Une nacelle élévatrice avec son opérateur",e:"elle",m:[250,300,350,400],z:[4,6,8,10,12],u:"kJ",k:1000,f:"nacelle"},{n:"Un drone",e:"il",m:[1.2,1.8,2.5,3.5],z:[15,20,30,45,60],u:"J",k:1,f:"drone"},{n:"Une benne de grue chargée",e:"elle",m:[800,1000,1500,2000],z:[10,15,20,25],u:"kJ",k:1000,f:"grue"}]);
    const m=rnd(S.m), z0=rnd(S.z), Epd=Number((m*g*z0/S.k).toPrecision(3)), z=Epd*S.k/(m*g);
    return {fig:f2_em_hauteur({obj:S.f,mlab:`m = ${nf(m,1)} kg`,Eplab:`Ep = ${nf(Epd,2)} ${S.u}`}),ctx:`${S.n} (masse totale m = ${nf(m,1)} kg) possède une énergie potentielle de pesanteur Ep = ${nf(Epd,2)} ${S.u}, l'origine étant prise au sol. g = 9,81 m/s².`,q:`À quelle hauteur au-dessus du sol se trouve-t-${S.e} ?`,type:"num",ans:z,tolR:0.02,unit:"m",
      expl:`${F("Ep = m·g·z")}, donc ${F(`z = ${FRAC("Ep","m·g")}`)} = ${FRAC(nf(Epd*S.k,0),`${nf(m,1)} × 9,81`)} = ${U(z,"m")}.`}; },
  /* la valeur de Ep dépend de l'origine choisie */
  ()=>{ const m=rnd([5,8,10,12,15,20]), h1=rnd([1.2,1.5,1.8,2]), h2=rnd([2.5,3,3.5,4]), oS=Math.random()<0.5, z=oS?h1+h2:h1, Ep=m*g*z;
    return {fig:fx_emeca_niveaux({h1lab:`h1 = ${nf(h1,1)} m`,h2lab:`h2 = ${nf(h2,1)} m`}),ctx:`Un colis de ${m} kg est posé sur une étagère, à h1 = ${nf(h1,1)} m au-dessus du plancher d'une mezzanine ; ce plancher est à h2 = ${nf(h2,1)} m au-dessus du sol de l'entrepôt. g = 9,81 m/s².`,
      q:`On prend l'origine de l'énergie potentielle de pesanteur ${oS?"au sol de l'entrepôt":"au niveau du plancher de la mezzanine"}. Calcule l'énergie potentielle de pesanteur du colis.`,type:"num",ans:Ep,tolR:0.02,unit:"J",
      expl:`z est l'altitude du colis au-dessus de l'origine choisie : z = ${oS?`h1 + h2 = ${nf(z,1)} m`:`h1 = ${nf(z,1)} m`}. ${F("Ep = m·g·z")} = ${m} × 9,81 × ${nf(z,1)} = ${U(Ep,"J")}. La valeur de Ep dépend de l'origine choisie ; ses variations, elles, n'en dépendent pas.`}; },
  /* cours : théorème de l'énergie cinétique, variation de Em, force conservative */
  ()=>{ const K=[
      ["Que dit le théorème de l'énergie cinétique appliqué à un solide entre deux positions A et B ?","La variation d'énergie cinétique entre A et B est égale à la somme des travaux des forces appliquées entre A et B",["L'énergie cinétique en B est égale à la somme des travaux des forces entre A et B","La variation d'énergie mécanique est égale à la somme des travaux de toutes les forces","L'énergie cinétique se conserve entre A et B"],"On écrit Ec(B) − Ec(A) = ΣW(A→B), en comptant le travail de toutes les forces, poids compris."],
      ["À quoi est égale la variation d'énergie mécanique d'un système entre deux positions A et B ?","À la somme des travaux des forces non conservatives (frottements, force motrice…)",["À la somme des travaux de toutes les forces, poids compris","Au travail du poids","Elle est toujours nulle"],"Le travail du poids est déjà compté dans la variation de Ep : ΔEm = ΣW(forces non conservatives). Sans frottement ni force motrice, Em se conserve."],
      ["Parmi ces forces, laquelle est conservative ?","Le poids",["La force de frottement de l'air","La force de freinage d'une voiture","La force motrice d'un moteur"],"Le travail du poids ne dépend que des altitudes de départ et d'arrivée, pas du chemin : le poids est conservatif, son travail est pris en compte par l'énergie potentielle de pesanteur."]];
    const [q,ok,w,e]=rnd(K); return {fig:f2_em_AB(),ctx:"Exemple (figure) : une luge et son passager descendent une pente de A à B ; ils sont soumis à leur poids P, à l'action normale R de la neige et à une force de frottement f.",q,type:"ch",...mc(ok,w),expl:`${HL(ok)}. ${e}`}; },
  /* lire un graphe des énergies en fonction de la position */
  ()=>{ const ys=rnd([100,200,250,500]), Em=5*ys, Lx=rnd([5,10,20,25]), xs=Lx/5, fB=rnd([0,0,0.2,0.4]), EpB=fB*Em, sys=rnd(["un chariot","une caisse sur rouleaux","une luge"]), k=ri(1,4);
    const fEp=x=>Em-(Em-EpB)*x/Lx, fEc=x=>(Em-EpB)*x/Lx;
    const fig=fx_emeca_graph({xmax:Lx,ymax:6*ys,xs,ys,xl:"x (m)",yl:"E (J)",curves:[{f:()=>Em,cls:"v-vec",lab:"Em",lx:0.7*Lx,dy:-12},{f:fEp,cls:"v-me",lab:"Ep",lx:0.3*Lx,dy:16},{f:fEc,cls:"v-curve",lab:"Ec",lx:0.3*Lx,dy:-12}]});
    const tg=rnd(fB===0?["Em","EcB","Eck"]:["Em","EcB","EpB"]);
    const T0={Em:["Lis la valeur de l'énergie mécanique.",Em,"Em est la droite horizontale : sans frottement, elle ne varie pas."],
      EcB:[`Lis l'énergie cinétique en B (x = ${nf(Lx,1)} m).`,Em-EpB,`Ec part de 0 en A et augmente. On vérifie : Ec(B) = Em − Ep(B) = ${nf(Em,0)} − ${nf(EpB,0)}.`],
      Eck:[`Lis l'énergie cinétique à x = ${nf(k*xs,1)} m.`,fEc(k*xs),`Ec part de 0 en A et augmente ; on vérifie que Ec + Ep = Em = ${nf(Em,0)} J.`],
      EpB:[`Lis l'énergie potentielle de pesanteur en B (x = ${nf(Lx,1)} m).`,EpB,"Ep diminue de A à B ; elle n'est pas nulle en B, qui est au-dessus du sol."]}[tg];
    return {fig,ctx:`Le graphe donne les énergies d'${sys} qui descend une pente sans frottement, de A (x = 0) à B (x = ${nf(Lx,1)} m). L'origine de Ep est prise au sol.`,q:T0[0],type:"num",ans:T0[1],tolR:0.04,unit:"J",
      expl:`Lecture : ${U(T0[1],"J")}. ${T0[2]}`}; }
];
const EM2=[
  /* vitesse en bas d'une rampe sans frottement */
  ()=>{ const S=rnd([{n:"Un chariot de manutention",e:"du chariot"},{n:"Une luge d'été",e:"de la luge"},{n:"Une caisse posée sur des rouleaux",e:"de la caisse"}]);
    const Lg=rnd([4,5,6,8,10,12,15]), al=rnd([10,12,15,20,25,30]), h=Lg*Math.sin(rad(al)), v=Math.sqrt(2*g*h);
    const fig=fx_emeca_pente({al,hlab:"h = ?",Llab:`L = ${nf(Lg,1)} m`,alab:`α = ${al}°`,obj:"chariot"});
    const ctx=`${S.n} part sans vitesse de A et descend une rampe de longueur L = ${nf(Lg,1)} m, inclinée de α = ${al}° sur l'horizontale. Frottements négligés, g = 9,81 m/s².`;
    return [{fig,ctx,q:"Calcule la hauteur h de A au-dessus de B.",type:"num",ans:h,tolR:0.02,unit:"m",expl:`Dans le triangle rectangle, ${F("h = L·sin α")} = ${nf(Lg,1)} × sin ${al}° = ${U(h,"m")}.`},
      {fig,ctx,q:`Par la conservation de l'énergie mécanique, calcule la vitesse ${S.e} en B.`,type:"num",ans:v,tolR:0.02,unit:"m/s",
        expl:`Em(A) = Em(B), avec Ec(A) = 0 et Ep(B) = 0 (origine en B) : m·g·h = ½·m·vB², donc ${F("vB = √(2·g·h)")} = √(2 × 9,81 × ${nf(h,3)}) = ${U(v,"m/s")}. La masse se simplifie.`}]; },
  /* chute avec une vitesse initiale verticale */
  ()=>{ const S=rnd([{n:"Depuis une passerelle",k:"pont",o:"une pierre",le:"la pierre"},{n:"Depuis le toit d'un immeuble",k:"toit",o:"une balle",le:"la balle"}]);
    const h=rnd([8,10,12,15,20,25,30]), v0=rnd([3,4,5,6,8]), dn=Math.random()<0.5, v=Math.sqrt(v0*v0+2*g*h);
    const fig=fx_emeca_chute({kind:S.k,hlab:`h = ${h} m`,v0:dn?-1:1,q:1});
    const ctx=`${S.n}, à h = ${h} m au-dessus du sol, on lance ${S.o} verticalement vers ${dn?"le bas":"le haut"} avec une vitesse v0 = ${v0} m/s. Frottements de l'air négligés, origine de Ep au sol, g = 9,81 m/s².`;
    return [{fig,ctx,q:`Calcule la vitesse de ${S.le} juste avant qu'elle touche le sol.`,type:"num",ans:v,tolR:0.02,unit:"m/s",
        expl:`Conservation de l'énergie mécanique entre le lancer et le sol : ½·m·v0² + m·g·h = ½·m·v², donc ${F("v = √(v0² + 2·g·h)")} = √(${v0}² + 2 × 9,81 × ${h}) = ${U(v,"m/s")}.`},
      {fig,ctx,q:`On lance ${S.le} du même point, avec la même vitesse v0, mais vers ${dn?"le haut":"le bas"}. Sa vitesse en arrivant au sol est :`,type:"ch",...mc("La même",["Plus grande","Plus petite"]),
        expl:`L'énergie cinétique initiale ½·m·v0² ne dépend pas du sens de la vitesse : l'énergie mécanique au départ est la même, donc la vitesse au sol aussi (${nf(v,2)} m/s). Seule la durée de la chute change.`}]; },
  /* distance de freinage par le théorème de l'énergie cinétique */
  ()=>{ const S=rnd([{n:"Une voiture",e:"Elle",m:[1100,1300,1500,1800],V:[50,70,90,110],a:[6,7,8]},{n:"Un vélo cargo chargé",e:"Il",m:[150,180,220],V:[20,25,30],a:[3,4,5]},{n:"Un tramway",e:"Il",m:[40000,45000,55000],V:[40,50,60,70],a:[1.2,1.5,2]}]);
    const m=rnd(S.m), V=rnd(S.V), Fb=Number((m*rnd(S.a)).toPrecision(2)), v=V/3.6, Ec=0.5*m*v*v, d=Ec/Fb;
    const fig=fx_emeca_route({dlab:"d = ?"}), ctx=`${S.n} de masse m = ${nf(m,0)} kg roule à ${V} km/h sur une route horizontale. ${S.e} freine avec un effort de freinage constant F = ${nf(Fb,0)} N ; les autres actions résistantes sont négligées.`;
    return [{fig,ctx,q:"Calcule l'énergie cinétique du véhicule au début du freinage.",type:"num",ans:Ec,tolR:0.02,unit:"J",expl:`v = ${FRAC(V,"3,6")} = ${nf(v,2)} m/s ; ${F("Ec = ½·m·v²")} = 0,5 × ${nf(m,0)} × ${nf(v,2)}² = ${U(Ec,"J")}.`},
      {fig,ctx,q:"Avec le théorème de l'énergie cinétique, calcule la distance de freinage d.",type:"num",ans:d,tolR:0.02,unit:"m",
        expl:`Entre le début du freinage et l'arrêt, seule F travaille (le poids et l'action normale sont perpendiculaires au déplacement) : ${F("0 − Ec = −F·d")}, donc ${F(`d = ${FRAC("Ec","F")}`)} = ${FRAC(nf(Ec,0),nf(Fb,0))} = ${U(d,"m")}.`}]; },
  /* force de frottement déduite d'une distance d'arrêt */
  ()=>{ const S=rnd([{n:"Une pierre de curling",m:[19.5,20],v:[2,2.5,3],d:[25,30,35,40],f:"curling"},{n:"Une caisse poussée puis lâchée",m:[20,30,40],v:[1.5,2,2.5],d:[1.5,2,2.5,3],f:"caisse"},{n:"Une luge portant son passager",m:[45,60,75],v:[3,4,5],d:[8,10,12,15],f:"luge"}]);
    const m=rnd(S.m), v0=rnd(S.v), d=rnd(S.d), f=m*v0*v0/(2*d);
    return {fig:f2_em_glisse({obj:S.f,v0lab:`v0 = ${nf(v0,1)} m/s`,dlab:`d = ${nf(d,1)} m`}),ctx:`${S.n} (m = ${nf(m,1)} kg) glisse sur un sol horizontal. Lancée à v0 = ${nf(v0,1)} m/s, elle s'arrête après une distance d = ${nf(d,1)} m. On modélise les frottements par une force constante f, opposée au mouvement.`,
      q:"Calcule l'intensité de la force de frottement f.",type:"num",ans:f,tolR:0.02,unit:"N",
      expl:`Théorème de l'énergie cinétique entre le lâcher et l'arrêt (le poids et l'action normale ne travaillent pas) : ${F("0 − ½·m·v0² = −f·d")}, donc ${F(`f = ${FRAC("m·v0²","2·d")}`)} = ${FRAC(`${nf(m,1)} × ${nf(v0,1)}²`,`2 × ${nf(d,1)}`)} = ${U(f,"N")}.`}; },
  /* énergie dissipée sur une pente réelle, puis force de frottement moyenne */
  ()=>{ const S=rnd([{n:"Un skieur",m:[65,75,85]},{n:"Un enfant sur un toboggan",m:[25,30,35,40]},{n:"Un colis sur une goulotte",m:[8,10,15,20]}]);
    const m=rnd(S.m), h=rnd([3,4,5,6,8,10,15,20,25]), al=rnd([15,20,25,30]), Lg=r2(h/Math.sin(rad(al)),1), vB=r2(Math.sqrt(2*g*h)*rnd([0.6,0.65,0.7,0.75,0.8]),1);
    const Ed=m*g*h-0.5*m*vB*vB, f=Ed/Lg;
    const fig=fx_emeca_pente({al,hlab:`h = ${nf(h,1)} m`,Llab:`L = ${nf(Lg,1)} m`,alab:false,obj:"bloc",fr:"f"});
    const ctx=`${S.n} (m = ${m} kg) part sans vitesse du point A, situé h = ${nf(h,1)} m au-dessus de B, et parcourt L = ${nf(Lg,1)} m jusqu'en B, où sa vitesse mesurée vaut vB = ${nf(vB,1)} m/s. Origine de Ep en B, g = 9,81 m/s².`;
    return [{fig,ctx,q:"Calcule l'énergie dissipée par les frottements entre A et B (diminution de l'énergie mécanique).",type:"num",ans:Ed,tolR:0.02,unit:"J",
        expl:`Em(A) = m·g·h = ${m} × 9,81 × ${nf(h,1)} = ${nf(m*g*h,1)} J ; Em(B) = ½·m·vB² = 0,5 × ${m} × ${nf(vB,1)}² = ${nf(0.5*m*vB*vB,1)} J. Énergie dissipée : ${F("Em(A) − Em(B)")} = ${U(Ed,"J")}.`},
      {fig,ctx,q:"En supposant la force de frottement constante et parallèle à la pente, calcule son intensité f.",type:"num",ans:f,tolR:0.02,unit:"N",
        expl:`${F("ΔEm = W(f) = −f·L")}, donc f = ${FRAC(nf(Ed,1),nf(Lg,1))} = ${U(f,"N")}.`}]; },
  /* lire Ec sur un graphe (pente avec frottements), puis la vitesse */
  ()=>{ const ys=rnd([50,100,200]), Lx=rnd([5,10,20,25]), xs=Lx/5, m=rnd(ys===50?[5,8,10]:ys===100?[10,15,20,25]:[25,40,50]), k=ri(1,4), Ec=k*ys, v=Math.sqrt(2*Ec/m), Em0=6*ys, EmB=5*ys;
    const fig=fx_emeca_graph({xmax:Lx,ymax:7*ys,xs,ys,xl:"x (m)",yl:"E (J)",curves:[{f:x=>Em0-(Em0-EmB)*x/Lx,cls:"v-vec",lab:"Em",lx:0.62*Lx,dy:-12},{f:x=>Em0*(1-x/Lx),cls:"v-me",lab:"Ep",lx:0.3*Lx,dy:16},{f:x=>EmB*x/Lx,cls:"v-curve",lab:"Ec",lx:0.3*Lx,dy:-12}]});
    return {fig,ctx:`Le graphe donne les énergies d'un chariot de masse m = ${m} kg qui descend une rampe avec frottements, de A (x = 0) à B (x = ${nf(Lx,1)} m). Origine de Ep en B.`,
      q:`Lis l'énergie cinétique du chariot à x = ${nf(k*xs,1)} m, puis déduis-en sa vitesse en ce point.`,type:"num",ans:v,tolR:0.03,unit:"m/s",
      expl:`Lecture : Ec = ${nf(Ec,0)} J (courbe qui part de 0 en A). ${F(`v = √(${FRAC("2·Ec","m")})`)} = √(2 × ${FRAC(nf(Ec,0),m)}) = ${U(v,"m/s")}. Em diminue : les frottements dissipent de l'énergie.`}; },
  /* théorème de l'énergie cinétique : force de traction inclinée et frottements */
  ()=>{ const o=draw(()=>({m:rnd([20,30,40,60,80]),Fv:rnd([60,80,100,120,150]),al:rnd([20,25,30,35,40]),d:rnd([5,8,10,12,15]),f:rnd([20,25,30,40,50])}),o=>o.Fv*Math.cos(rad(o.al))>=1.3*o.f);
    const S=rnd([{k:"chariot",n:"Un chariot",p:"tiré"},{k:"luge",n:"Une luge",p:"tirée"},{k:"caisse",n:"Une caisse",p:"tirée"}]);
    const WF=o.Fv*o.d*Math.cos(rad(o.al)), SW=WF-o.f*o.d, v=Math.sqrt(2*SW/o.m);
    const fig=fx_emeca_force({al:o.al,kind:S.k,Flab:`F = ${o.Fv} N`,dlab:`AB = ${o.d} m`,fr:"f"});
    const ctx=`${S.n} de masse m = ${o.m} kg, immobile en A, est ${S.p} sur un sol horizontal par une force constante F = ${o.Fv} N inclinée de α = ${o.al}° au-dessus de l'horizontale, jusqu'en B (AB = ${o.d} m). Les frottements équivalent à une force constante f = ${o.f} N, opposée au mouvement.`;
    return [{fig,ctx,q:"Calcule la somme des travaux des forces appliquées entre A et B.",type:"num",ans:SW,tolR:0.02,unit:"J",
        expl:`${F("W(F) = F·AB·cos α")} = ${o.Fv} × ${o.d} × cos ${o.al}° = ${nf(WF,1)} J ; ${F("W(f) = −f·AB")} = −${nf(o.f*o.d,0)} J ; le poids et l'action normale du sol, perpendiculaires au déplacement, ne travaillent pas. ΣW = ${U(SW,"J")}.`},
      {fig,ctx,q:"Avec le théorème de l'énergie cinétique, déduis-en la vitesse en B.",type:"num",ans:v,tolR:0.02,unit:"m/s",
        expl:`${F("½·m·vB² − 0 = ΣW")}, donc vB = √(2 × ${FRAC(nf(SW,1),o.m)}) = ${U(v,"m/s")}.`}]; },
  /* téléski : travail de la traction, puis puissance moyenne */
  ()=>{ const m=rnd([55,65,75,85]), Lg=rnd([300,400,500,600,800]), v=rnd([2,2.5,3,3.5]), Tt=rnd([150,180,200,250,300]), be=rnd([20,25,30,35,40]), al=rnd([14,16,18,20]);
    const W=Tt*Lg*Math.cos(rad(be)), dt=Lg/v, P=W/dt;
    const fig=fx_emeca_pente({al,Llab:`L = ${Lg} m`,alab:false,obj:"bloc",T:{lab:"T",be}});
    const ctx=`Un téléski tire un skieur de ${m} kg à vitesse constante v = ${nf(v,1)} m/s sur une piste de longueur L = ${Lg} m, de B vers A. La perche exerce une force constante T = ${Tt} N, inclinée de β = ${be}° par rapport à la piste.`;
    return [{fig,ctx,q:"Calcule le travail de la force T sur toute la montée.",type:"num",ans:W,tolR:0.02,unit:"J",expl:`${F("W(T) = T·L·cos β")} = ${Tt} × ${Lg} × cos ${be}° = ${U(W,"J")}. Il est moteur : T tire le skieur dans le sens de son déplacement.`},
      {fig,ctx,q:"Calcule la puissance moyenne de cette force pendant la montée.",type:"num",ans:P,tolR:0.02,unit:"W",
        expl:`Durée de la montée : Δt = ${FRAC("L","v")} = ${FRAC(Lg,nf(v,1))} = ${nf(dt,1)} s. ${F(`P = ${FRAC("W","Δt")}`)} = ${FRAC(nf(W,0),nf(dt,1))} = ${U(P,"W")} (c'est aussi T·v·cos β).`}]; },
  /* pendule : hauteur de descente, puis vitesse au point bas */
  ()=>{ const S=rnd([{n:"une balançoire (siège et enfant)",p:"la",e:"de la balançoire",Lg:[2,2.5,3]},{n:"une boule de démolition suspendue à sa chaîne",p:"la",e:"de la boule",Lg:[6,8,10,12]},{n:"un pendule de démonstration",p:"le",e:"du pendule",Lg:[0.8,1,1.2,1.5]}]);
    const Lg=rnd(S.Lg), th=rnd([35,40,45,50,55,60]), h=Lg*(1-Math.cos(rad(th))), v=Math.sqrt(2*g*h);
    const fig=fx_emeca_pendule({th,Llab:`L = ${nf(Lg,1)} m`}), ctx=`On écarte ${S.n}, de longueur L = ${nf(Lg,1)} m, d'un angle θ = ${th}° par rapport à la verticale, puis on ${S.p} lâche sans vitesse. Frottements négligés, g = 9,81 m/s².`;
    return [{fig,ctx,q:"Calcule la hauteur h dont la masse descend entre la position de départ A et le point le plus bas B.",type:"num",ans:h,tolR:0.02,unit:"m",
        expl:`B est à L sous le point d'attache O, et A à L·cos θ sous O : ${F("h = L·(1 − cos θ)")} = ${nf(Lg,1)} × (1 − cos ${th}°) = ${U(h,"m")}.`},
      {fig,ctx,q:`Déduis-en la vitesse ${S.e} au point le plus bas.`,type:"num",ans:v,tolR:0.02,unit:"m/s",
        expl:`L'action du fil (ou de la chaîne) est perpendiculaire au déplacement : elle ne travaille pas, et Em se conserve. ${F("v = √(2·g·h)")} = √(2 × 9,81 × ${nf(h,3)}) = ${U(v,"m/s")}.`}]; },
  /* montagnes russes : vitesse en un point */
  ()=>{ const o=draw(()=>({zA:rnd([20,25,30,35,40]),vA:rnd([0,2,3,4,5]),zB:rnd([2,3,4,5]),zC:rnd([12,15,18,20,22,25]),zD:rnd([2,3,4,5]),m:rnd([400,500,600,800])}),o=>o.zC<=o.zA-5);
    const tB=Math.random()<0.5, z=tB?o.zB:o.zC, v=Math.sqrt(o.vA*o.vA+2*g*(o.zA-z));
    const fig=fx_emeca_profil({zmax:niceUp(o.zA*1.25),pts:[{x:0.05,z:o.zA,lab:"A"},{x:0.36,z:o.zB,lab:"B"},{x:0.66,z:o.zC,lab:"C"},{x:0.95,z:o.zD,lab:"D"}]});
    return {fig,ctx:`Un wagon de montagnes russes (m = ${o.m} kg) ${o.vA?`passe au point A à la vitesse vA = ${o.vA} m/s`:"part sans vitesse du point A"}. Frottements négligés, origine de Ep au sol, g = 9,81 m/s².`,
      q:`Calcule la vitesse du wagon ${tB?"au point bas B":"au sommet C"}.`,type:"num",ans:v,tolR:0.02,unit:"m/s",
      expl:`Conservation de Em entre A et ${tB?"B":"C"} : ½·m·vA² + m·g·zA = ½·m·v² + m·g·z, donc ${F("v = √(vA² + 2·g·(zA − z))")} = √(${o.vA}² + 2 × 9,81 × (${o.zA} − ${z})) = ${U(v,"m/s")}. La masse se simplifie.`}; },
  /* diagramme en barres des énergies */
  ()=>{ const o=draw(()=>{ const EpA=rnd([600,800,1000,1200]), EcA=rnd([100,200,300]), EpB=rnd([100,200,300,400]), EpC=rnd([400,500,600,700,800]); return {EpA,EcA,EpB,EpC,Em:EpA+EcA}; },o=>o.EpB<o.EpA-200&&o.EpC<o.Em-100&&o.EpC>o.EpB);
    const EcB=o.Em-o.EpB, EcC=o.Em-o.EpC, m=rnd([20,25,40,50]), v=Math.sqrt(2*EcB/m);
    const fig=fx_emeca_barres({ymax:niceUp(1.15*Math.max(o.EpA,EcB,EcC,o.EpC)),pos:[{lab:"A",Ec:o.EcA,Ep:o.EpA},{lab:"B",Ec:null,Ep:o.EpB},{lab:"C",Ec:EcC,Ep:o.EpC}]});
    const ctx=`Le diagramme donne les énergies cinétique et potentielle de pesanteur d'un chariot (m = ${m} kg) qui roule sans frottement sur un parcours passant par A, B puis C.`;
    return [{fig,ctx,q:"Quelle est l'énergie cinétique du chariot au point B ?",type:"num",ans:EcB,tolR:0.02,unit:"J",
        expl:`Sans frottement, Em se conserve : Em = Ec(A) + Ep(A) = ${nf(o.EcA,0)} + ${nf(o.EpA,0)} = ${nf(o.Em,0)} J (on retrouve la même somme en C). ${F("Ec(B) = Em − Ep(B)")} = ${nf(o.Em,0)} − ${nf(o.EpB,0)} = ${U(EcB,"J")}.`},
      {fig,ctx,q:"Calcule la vitesse du chariot au point B.",type:"num",ans:v,tolR:0.02,unit:"m/s",expl:`${F(`v = √(${FRAC("2·Ec","m")})`)} = √(2 × ${FRAC(EcB,m)}) = ${U(v,"m/s")}.`}]; },
  /* lancer vertical : altitude où la vitesse est divisée par deux */
  ()=>{ const v0=rnd([6,8,10,12,14,15,16,20]), zmax=v0*v0/(2*g), z=3*v0*v0/(8*g);
    return {fig:f2_em_vdemi({v0lab:`v0 = ${v0} m/s`}),ctx:`Une balle est lancée verticalement vers le haut depuis le point O avec une vitesse v0 = ${v0} m/s. Frottements de l'air négligés, origine de Ep en O, g = 9,81 m/s².`,
      q:"À quelle altitude au-dessus de O la vitesse de la balle est-elle divisée par 2 ?",type:"num",ans:z,tolR:0.02,unit:"m",
      expl:`Si v = ${FRAC("v0","2")}, alors Ec = ¼·Ec0 : les trois quarts de l'énergie cinétique initiale sont devenus énergie potentielle. ${F("m·g·z = ¾ × ½·m·v0²")}, donc ${F(`z = ${FRAC("3·v0²","8·g")}`)} = ${FRAC(`3 × ${v0}²`,"8 × 9,81")} = ${U(z,"m")}, soit les ¾ de la hauteur maximale (${nf(zmax,2)} m), et non la moitié.`}; },
  /* hauteur de chute équivalente à une vitesse de choc */
  ()=>{ const V=rnd([20,25,30,40,50,70,90]), v=V/3.6, h=v*v/(2*g);
    return {fig:f2_em_crash({vlab:`v = ${V} km/h`}),ctx:`Une campagne de sécurité routière compare un choc à ${V} km/h contre un obstacle fixe à une chute sans vitesse initiale.`,
      q:"De quelle hauteur faut-il tomber (frottements négligés) pour arriver au sol à la même vitesse ?",type:"num",ans:h,tolR:0.02,unit:"m",
      expl:`Même énergie cinétique à l'impact : m·g·h = ½·m·v², donc ${F(`h = ${FRAC("v²","2·g")}`)}, avec v = ${FRAC(V,"3,6")} = ${nf(v,2)} m/s : h = ${FRAC(`${nf(v,2)}²`,"2 × 9,81")} = ${U(h,"m")}. La masse n'intervient pas.`}; }
];
const EM3=[
  /* chute freinée par l'air : courbe de Em, énergie dissipée, puissance moyenne */
  ()=>{ const o=draw(()=>{ const m=rnd([0.8,1,1.5,2]), h=rnd([20,30,40,50]), tau=rnd([1.5,2,2.5,3]), vl=g*tau, z=t=>h-vl*(t-tau*(1-Math.exp(-t/tau)));
        let a=0, b=60; for(let i=0;i<60;i++){ const c=(a+b)/2; if(z(c)>0) a=c; else b=c; }
        const tf=(a+b)/2, vf=vl*(1-Math.exp(-tf/tau)), Em0=m*g*h, Emf=0.5*m*vf*vf; return {m,h,tau,vl,z,tf,Em0,Emf}; },o=>o.Emf/o.Em0>0.3&&o.Emf/o.Em0<0.8);
    const v=t=>o.vl*(1-Math.exp(-t/o.tau)), fs={Ec:t=>0.5*o.m*v(t)**2,Ep:t=>o.m*g*o.z(t),Em:t=>0.5*o.m*v(t)**2+o.m*g*o.z(t)}, P={Ec:[0.5,-16,-10],Ep:[0.25,0,20],Em:[0.55,0,-14]}, keys=shuffle(["Ec","Ep","Em"]);
    const fig=fx_emeca_graph({xmax:o.tf*1.04,ymax:o.Em0*1.15,xl:"t (s)",yl:"E (J)",curves:keys.map((k,i)=>({f:fs[k],x1:o.tf,cls:["v-curve","v-me","v-vec"][i],lab:String(i+1),num:1,lx:P[k][0]*o.tf,dx:P[k][1],dy:P[k][2]}))});
    const E0=Number(o.Em0.toPrecision(3)), E1=Number(o.Emf.toPrecision(3)), tf=r2(o.tf,2), Ed=E0-E1, Pm=Ed/tf, k=keys.indexOf("Em")+1;
    const base=`Un capteur météo de ${nf(o.m,1)} kg est lâché sans vitesse d'une hauteur de ${o.h} m. Le graphe donne, en fonction du temps, son énergie cinétique, son énergie potentielle de pesanteur (origine au sol) et son énergie mécanique.`, rel=` Relevés : Em = ${nf(E0,1)} J au lâcher et Em = ${nf(E1,1)} J juste avant l'impact.`;
    return [{fig,ctx:base,q:"Identifie la courbe de l'énergie mécanique, qui n'est pas constante ici.",type:"ch",ch:["Courbe 1","Courbe 2","Courbe 3"],ok:k-1,
        expl:`Courbe ${k} : Em = Ec + Ep est toujours au-dessus des deux autres courbes. Elle part de la même valeur que Ep (Ec = 0 au lâcher) et arrive à la même valeur que Ec (Ep = 0 au sol). Elle diminue : les frottements de l'air dissipent de l'énergie.`},
      {fig,ctx:base+rel,q:"Calcule l'énergie dissipée par les frottements de l'air pendant la chute.",type:"num",ans:Ed,tolR:0.02,unit:"J",
        expl:`${F("ΔEm = W(frottements)")} : l'énergie dissipée vaut Em(lâcher) − Em(impact) = ${nf(E0,1)} − ${nf(E1,1)} = ${U(Ed,"J")}.`},
      {fig,ctx:base+rel+` La chute dure ${nf(tf,2)} s.`,q:"Calcule la puissance moyenne dissipée par les frottements de l'air pendant la chute.",type:"num",ans:Pm,tolR:0.02,unit:"W",
        expl:`${F(`P = ${FRAC("E","Δt")}`)} = ${FRAC(nf(Ed,1),nf(tf,2))} = ${U(Pm,"W")}.`}]; },
  /* freinage en descente et obstacle */
  ()=>{ const o=draw(()=>{ const m=rnd([1200,1400,1600,1800]), V=rnd([50,60,70,80,90]), al=rnd([3,4,5,6,8]), Fb=Number((m*rnd([4,5,6,7])).toPrecision(2)), v=V/3.6, d=0.5*m*v*v/(Fb-m*g*Math.sin(rad(al))), D=Math.round(d*rnd([0.75,0.85,1.15,1.3])); return {m,V,al,Fb,v,d,D}; },
        o=>far(o.d,o.D,0.06)&&o.Fb>1.5*o.m*g*Math.sin(rad(o.al)));
    const Wp=o.m*g*Math.sin(rad(o.al)), ok=o.d<o.D, Ec=0.5*o.m*o.v*o.v;
    const fig=fx_emeca_pente({al:o.al,Llab:"d = ?",alab:`α = ${o.al}°`,obj:"chariot",fr:"F",v:"v0",cap:"pente exagérée sur la figure"});
    const ctx=`Une voiture de ${nf(o.m,0)} kg descend à ${o.V} km/h une route inclinée de α = ${o.al}°. Le conducteur freine : l'effort de freinage, constant et parallèle à la route, vaut F = ${nf(o.Fb,0)} N ; les autres actions résistantes sont négligées. g = 9,81 m/s².`;
    return [{fig,ctx,q:"Avec le théorème de l'énergie cinétique, calcule la distance de freinage d.",type:"num",ans:o.d,tolR:0.02,unit:"m",
        expl:`Sur la distance d, la voiture descend de d·sin α : ${F("W(P) = +m·g·d·sin α")} (moteur) ; ${F("W(F) = −F·d")} ; l'action normale ne travaille pas. ${F("0 − ½·m·v0² = m·g·d·sin α − F·d")}, donc ${F(`d = ${FRAC("½·m·v0²","F − m·g·sin α")}`)} = ${FRAC(nf(Ec,0),`${nf(o.Fb,0)} − ${nf(Wp,0)}`)} = ${U(o.d,"m")}.`},
      {fig,ctx,q:`Un obstacle immobile se trouve à ${o.D} m devant la voiture au début du freinage. S'arrête-t-elle avant l'obstacle ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`${nf(o.d,1)} m ${ok?"<":">"} ${o.D} m : ${ok?"la voiture s'arrête avant l'obstacle.":"la voiture ne s'arrête pas à temps."} En descente, le travail moteur du poids allonge la distance de freinage : sur le plat, on trouverait ${nf(Ec/o.Fb,1)} m.`}]; },
  /* montagnes russes avec frottements : le wagon franchit-il la bosse ? */
  ()=>{ const want=Math.random()<0.5;
    const o=draw(()=>{ const m=rnd([400,500,600,800]), zA=rnd([30,35,40,45]), vA=rnd([0,2,4,5]), zC=zA-rnd([3,4,5,6,8,10]), f=rnd([150,200,300,400,500]), l=rnd([80,100,120,150]); const EmA=0.5*m*vA*vA+m*g*zA, EmC=EmA-f*l, EpC=m*g*zC; return {m,zA,vA,zC,f,l,EmA,EmC,EpC}; },
        o=>far(o.EmC,o.EpC,0.05)&&o.EmC>0&&(o.EmC>o.EpC)===want);
    const ok=o.EmC>o.EpC, zB=rnd([3,4,5]);
    const fig=fx_emeca_profil({zmax:niceUp(o.zA*1.25),pts:[{x:0.05,z:o.zA,lab:"A"},{x:0.36,z:zB,lab:"B"},{x:0.66,z:o.zC,lab:"C"},{x:0.95,z:zB,lab:"D"}]});
    const ctx=`Un wagon de montagnes russes (m = ${o.m} kg) ${o.vA?`passe en A à vA = ${o.vA} m/s`:"part sans vitesse de A"}. Entre A et le sommet C, il parcourt ℓ = ${o.l} m de rails ; les frottements équivalent à une force constante f = ${o.f} N, opposée au mouvement. Origine de Ep au sol, g = 9,81 m/s².`;
    return [{fig,ctx,q:"Calcule l'énergie mécanique du wagon en A.",type:"num",ans:o.EmA,tolR:0.02,unit:"J",
        expl:`${F("Em(A) = ½·m·vA² + m·g·zA")} = ${nf(0.5*o.m*o.vA*o.vA,0)} + ${nf(o.m*g*o.zA,0)} = ${U(o.EmA,"J")}.`},
      {fig,ctx,q:"Le wagon atteint-il le sommet C ?",type:"ch",ch:["Oui, il franchit le sommet C","Non, il redescend avant d'atteindre C"],ok:ok?0:1,
        expl:`${F("ΔEm = W(f) = −f·ℓ")} = −${nf(o.f*o.l,0)} J : il arriverait en C avec Em = ${nf(o.EmC,0)} J. Pour atteindre C, il faut Em ≥ m·g·zC = ${nf(o.EpC,0)} J. ${ok?`${nf(o.EmC,0)} J > ${nf(o.EpC,0)} J : il franchit C, avec Ec = ${nf(o.EmC-o.EpC,0)} J.`:`${nf(o.EmC,0)} J < ${nf(o.EpC,0)} J : il s'arrête avant C et redescend.`}`}]; },
  /* colis fragile lâché par un drone : hauteur maximale de largage */
  ()=>{ const o=draw(()=>{ const m=rnd([0.5,0.8,1,1.2,1.5,2]), v0=rnd([1,1.5,2,2.5,3]), Emax=rnd([20,30,40,50,60,80,100]), h=rnd([2,3,4,5,6,8]); return {m,v0,Emax,h,hmax:(Emax-0.5*m*v0*v0)/(m*g)}; },o=>o.hmax>0.8&&far(o.h,o.hmax,0.06));
    const ok=o.h<=o.hmax, Ec0=0.5*o.m*o.v0*o.v0;
    const ctx=`Un drone de livraison descend verticalement à v0 = ${nf(o.v0,1)} m/s quand il lâche un colis de ${nf(o.m,1)} kg. Le colis ne casse pas si son énergie cinétique à l'impact reste inférieure à ${o.Emax} J. Frottements de l'air négligés, g = 9,81 m/s².`;
    const fb={v0lab:`v0 = ${nf(o.v0,1)} m/s`,mlab:`m = ${nf(o.m,1)} kg`};
    return [{fig:f2_em_dronecolis({...fb,q:1,hlab:"h max = ?",solab:`Ec ≤ ${o.Emax} J au sol`}),ctx,q:"Calcule la hauteur maximale de largage.",type:"num",ans:o.hmax,tolR:0.02,unit:"m",
        expl:`Conservation de Em entre le largage (hauteur h, vitesse v0) et le sol : ${F("Ec(sol) = ½·m·v0² + m·g·h")}. Avec Ec(sol) = ${o.Emax} J : ${F(`h_max = ${FRAC("Ec(sol) − ½·m·v0²","m·g")}`)} = ${FRAC(`${o.Emax} − ${nf(Ec0,3)}`,`${nf(o.m,1)} × 9,81`)} = ${U(o.hmax,"m")}.`},
      {fig:f2_em_dronecolis({...fb,q:2,hlab:`h = ${o.h} m`,solab:"Ec au sol = ?",lim:`limite : ${o.Emax} J`}),ctx,q:`Le drone prévoit de lâcher le colis à ${o.h} m du sol. L'exigence de non-casse est-elle respectée ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`${o.h} m ${ok?"≤":">"} ${nf(o.hmax,2)} m : ${ok?"le colis arrive au sol sans casser":"le colis casserait ; il faut le lâcher plus bas ou ralentir la descente"}. Énergie cinétique à l'impact : ${nf(Ec0+o.m*g*o.h,1)} J.`}]; },
  /* repérer l'erreur dans une résolution */
  ()=>{ const v=ri(0,10); let ctx, st, bad, why, fig;
    if(v===8){ const mg=rnd([45,57,60]), vv=rnd([20,25,30]);
      ctx=`Énergie cinétique d'une balle de ${mg} g lancée à ${vv} m/s.`; fig=f2_em_mobile({obj:"balle",mlab:`m = ${mg} g`,vlab:`v = ${vv} m/s`});
      st=[`m = ${mg} kg`,`Ec = ½·m·v² = 0,5 × ${mg} × ${vv}²`,`Ec = ${nf(0.5*mg*vv*vv,0)} J`]; bad=0;
      why=`La masse doit être exprimée en kg : m = ${nf(mg/1000,3)} kg, d'où Ec = ${nf(0.5*mg/1000*vv*vv,1)} J.`; }
    else if(v===9){ const Tt=rnd([150,200,250]), be=rnd([25,30,35]), Lg=rnd([400,500,600]), vv=rnd([2,2.5]), W=Tt*Lg*Math.cos(rad(be)), dt=Lg/vv;
      ctx=`Puissance moyenne de la force de traction T = ${Tt} N d'un téléski, inclinée de ${be}° sur la piste, sur L = ${Lg} m parcourus à ${nf(vv,1)} m/s.`; fig=fx_emeca_pente({al:16,Llab:`L = ${Lg} m`,alab:false,obj:"bloc",T:{lab:`T = ${Tt} N`,be}});
      st=[`W = T·L·cos β = ${Tt} × ${Lg} × cos ${be}° = ${nf(W,0)} J`,`Δt = ${FRAC("L","v")} = ${FRAC(Lg,nf(vv,1))} = ${nf(dt,0)} s`,`P = W × Δt = ${nf(W*dt,0)} W`]; bad=2;
      why=`La puissance moyenne est le travail divisé par la durée : P = ${FRAC("W","Δt")} = ${FRAC(nf(W,0),nf(dt,0))} = ${nf(W/dt,0)} W.`; }
    else if(v===10){ const m=rnd([8,10,12]), h1=rnd([1.5,2]), h2=rnd([3,3.5]);
      ctx=`Énergie potentielle d'un colis de ${m} kg posé à ${nf(h1,1)} m au-dessus du plancher d'une mezzanine, elle-même à ${nf(h2,1)} m au-dessus du sol ; origine de Ep au sol.`; fig=fx_emeca_niveaux({h1lab:`h1 = ${nf(h1,1)} m`,h2lab:`h2 = ${nf(h2,1)} m`});
      st=[`Altitude du colis : z = ${nf(h1,1)} m`,`Ep = m·g·z = ${m} × 9,81 × ${nf(h1,1)}`,`Ep = ${nf(m*g*h1,0)} J`]; bad=0;
      why=`z se mesure depuis l'origine choisie, le sol : z = ${nf(h1,1)} + ${nf(h2,1)} = ${nf(h1+h2,1)} m, d'où Ep = ${nf(m*g*(h1+h2),0)} J.`; }
    else if(v===0){ const Lg=rnd([6,8,10]), al=rnd([20,25,30]), h=Lg*Math.sin(rad(al));
      ctx=`Vitesse en bas d'une rampe sans frottement de longueur L = ${Lg} m, inclinée de ${al}° sur l'horizontale, départ au repos.`; fig=fx_emeca_pente({al,Llab:`L = ${Lg} m`,alab:`α = ${al}°`,obj:"chariot"});
      st=["L'énergie mécanique se conserve entre le haut et le bas de la rampe.","½·m·v² = m·g·L",`v = √(2 × 9,81 × ${Lg}) = ${nf(Math.sqrt(2*g*Lg),2)} m/s`]; bad=1;
      why=`La hauteur de chute n'est pas L mais h = L·sin α = ${nf(h,2)} m : v = √(2·g·h) = ${nf(Math.sqrt(2*g*h),2)} m/s.`; }
    else if(v===1){ const m=rnd([1000,1200,1500]), V=rnd([72,90,108]);
      ctx=`Énergie cinétique d'une voiture de ${nf(m,0)} kg qui roule à ${V} km/h.`; fig=f2_em_mobile({obj:"voiture",mlab:`m = ${nf(m,0)} kg`,vlab:`v = ${V} km/h`});
      st=["Ec = ½·m·v²",`Ec = 0,5 × ${nf(m,0)} × ${V}² = ${nf(0.5*m*V*V,0)} J`,`soit ${nf(0.5*m*V*V/1e6,2)} MJ.`]; bad=1;
      why=`La vitesse doit être en m/s : v = ${FRAC(V,"3,6")} = ${nf(V/3.6,0)} m/s, d'où Ec = ${nf(0.5*m*(V/3.6)**2,0)} J.`; }
    else if(v===2){ const m=rnd([150,200]), v0=rnd([5,7.5,10]), Fb=rnd([400,500,600]);
      ctx=`Distance de freinage d'un vélo cargo de ${m} kg roulant à ${nf(v0,1)} m/s sur le plat, freiné par une force constante F = ${Fb} N.`; fig=f2_em_mobile({obj:"cargo",mlab:`m = ${m} kg`,vlab:`v = ${nf(v0,1)} m/s`,F:`F = ${Fb} N`});
      st=["Théorème de l'énergie cinétique : 0 − ½·m·v² = W(F)","La force F est parallèle au déplacement, donc W(F) = +F·d",`d = −${FRAC("½·m·v²","F")} : la distance est négative, le vélo recule.`]; bad=1;
      why=`F est opposée au déplacement : W(F) = −F·d, travail résistant. On obtient d = ${FRAC("½·m·v²","F")} = ${FRAC(`0,5 × ${m} × ${nf(v0,1)}²`,Fb)} = ${nf(0.5*m*v0*v0/Fb,2)} m.`; }
    else if(v===3){ const h=rnd([5,10,20]);
      ctx=`Vitesse d'une bille lâchée sans vitesse d'une hauteur de ${h} m, frottements négligés.`; fig=fx_emeca_chute({kind:"toit",hlab:`h = ${h} m`});
      st=["Conservation de l'énergie mécanique : m·g·h = ½·m·v²","La masse se simplifie : v² = 2·g·h",`v = 2 × 9,81 × ${h} = ${nf(2*g*h,1)} m/s`]; bad=2;
      why=`Il faut prendre la racine carrée : v = √(2·g·h) = ${nf(Math.sqrt(2*g*h),2)} m/s.`; }
    else if(v===4){ const Fv=rnd([100,150,200]), d=rnd([10,20]), al=rnd([20,30,40]);
      ctx=`Travail d'une force F = ${Fv} N inclinée de α = ${al}° sur l'horizontale, pour un déplacement horizontal de ${d} m.`; fig=fx_emeca_force({al,kind:"caisse",Flab:`F = ${Fv} N`,dlab:`AB = ${d} m`});
      st=["Seule la composante de F parallèle au déplacement travaille.",`W = F·AB·sin α = ${Fv} × ${d} × sin ${al}°`,`W = ${nf(Fv*d*Math.sin(rad(al)),0)} J`]; bad=1;
      why=`La composante parallèle au déplacement est F·cos α : W = F·AB·cos α = ${nf(Fv*d*Math.cos(rad(al)),0)} J.`; }
    else if(v===5){ ctx="Bilan énergétique d'un parachutiste qui descend à vitesse constante."; fig=f2_em_bilan({c:2});
      st=["La vitesse est constante, donc l'énergie cinétique est constante.","L'énergie mécanique se conserve donc pendant la descente.","Les frottements de l'air ont donc un travail nul."]; bad=1;
      why="Ec est constante mais Ep diminue (le parachutiste descend) : Em diminue. Les frottements de l'air ont un travail résistant, égal à la diminution de Ep."; }
    else if(v===6){ const m=rnd([20,40,60]), h=rnd([2,3,4]);
      ctx=`Travail du poids d'une caisse de ${m} kg montée de A à B, B étant ${h} m plus haut que A.`; fig=f2_em_monte({hlab:`h = ${h} m`,lab:`caisse de ${m} kg montée de A à B`});
      st=["W(P) = m·g·(zA − zB) = +m·g·h",`W(P) = ${m} × 9,81 × ${h} = +${nf(m*g*h,0)} J`,"Le poids a donc un travail moteur pendant la montée."]; bad=0;
      why=`zA − zB = −${h} m, donc W(P) = −m·g·h = −${nf(m*g*h,0)} J. Pendant une montée, le travail du poids est résistant.`; }
    else { const m=rnd([60,70,80]), EmA=rnd([6000,8000,9000]), f=rnd([40,50]), Lg=rnd([40,60]);
      ctx=`Skieur de ${m} kg : Em(A) = ${nf(EmA,0)} J ; frottements constants f = ${f} N sur L = ${Lg} m de piste entre A et B.`; fig=fx_emeca_pente({al:20,Llab:`L = ${Lg} m`,alab:false,obj:"bloc",fr:"f"});
      st=["ΔEm = W(f)",`W(f) = −f·L = −${nf(f*Lg,0)} J`,`Em(B) = Em(A) + ${nf(f*Lg,0)} = ${nf(EmA+f*Lg,0)} J`]; bad=2;
      why=`ΔEm = Em(B) − Em(A) = −${nf(f*Lg,0)} J, donc Em(B) = ${nf(EmA,0)} − ${nf(f*Lg,0)} = ${nf(EmA-f*Lg,0)} J : les frottements font diminuer Em.`; }
    return {fig,ctx,data:OL(st),q:"Un élève a rédigé cette résolution. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
  /* pente avec frottements : vitesse en bas et exigence de sécurité */
  ()=>{ const want=Math.random()<0.5;
    const o=draw(()=>{ const S=rnd([{n:"Un enfant sur un toboggan aquatique",m:[25,30,35,45]},{n:"Une luge d'été avec son passager",m:[60,75,90]},{n:"Un colis sur une goulotte de tri",m:[5,8,10,15]}]); const m=rnd(S.m), h=rnd([3,4,5,6,8,10]), al=rnd([20,25,30,35]), Lg=r2(h/Math.sin(rad(al)),1), f=Number((rnd([0.1,0.15,0.2,0.25,0.3])*m*g*Math.sin(rad(al))).toPrecision(2)), vB=Math.sqrt(2*(m*g*h-f*Lg)/m), vm=rnd([4,5,6,7,8,9,10]); return {S,m,h,al,Lg,f,vB,vm}; },
        o=>far(o.vB,o.vm,0.06)&&o.vB>1&&(o.vB<=o.vm)===want);
    const ok=o.vB<=o.vm, E=o.m*g*o.h-o.f*o.Lg, fig=fx_emeca_pente({al:o.al,hlab:`h = ${nf(o.h,1)} m`,Llab:`L = ${nf(o.Lg,1)} m`,alab:false,obj:"bloc",fr:"f"});
    const ctx=`${o.S.n} (m = ${o.m} kg) part sans vitesse du point A, situé h = ${nf(o.h,1)} m au-dessus de B, et parcourt L = ${nf(o.Lg,1)} m de pente jusqu'en B. Les frottements équivalent à une force constante f = ${nf(o.f,1)} N, parallèle à la pente. g = 9,81 m/s².`;
    return [{fig,ctx,q:"Avec le théorème de l'énergie cinétique entre A et B, calcule la vitesse en B.",type:"num",ans:o.vB,tolR:0.02,unit:"m/s",
        expl:`${F("½·m·vB² − 0 = W(P) + W(f)")} = m·g·h − f·L = ${nf(o.m*g*o.h,1)} − ${nf(o.f*o.Lg,1)} = ${nf(E,1)} J (l'action normale ne travaille pas). vB = √(2 × ${FRAC(nf(E,1),o.m)}) = ${U(o.vB,"m/s")}.`},
      {fig,ctx,q:`Exigence de sécurité : la vitesse en B ne doit pas dépasser ${o.vm} m/s. Est-elle respectée ?`,type:"ch",ch:YN,ok:ok?0:1,
        expl:`${nf(o.vB,2)} m/s ${ok?"≤":">"} ${o.vm} m/s : ${ok?"l'exigence est respectée.":"l'exigence n'est pas respectée ; il faut diminuer la hauteur ou augmenter le freinage."} Sans frottement, on aurait √(2·g·h) = ${nf(Math.sqrt(2*g*o.h),2)} m/s.`}]; },
  /* graphe Em(x) décroissant : force de frottement, puis point d'arrêt */
  ()=>{ const ys=rnd([50,100,200]), xs=rnd([0.5,1,2]), nf1=rnd([1,1,2]), n1=nf1===2?2:rnd([2,3]), x1=4*xs, Ec0=6*ys, f=nf1*ys/x1, xst=6*x1/(6-n1);
    const fEm=x=>Ec0-f*x, fEc=x=>Ec0-(6-n1)*ys*x/x1, fEp=x=>fEm(x)-fEc(x);
    const fig=fx_emeca_graph({xmax:5*xs,ymax:7*ys,xs,ys,xl:"x (m)",yl:"E (J)",curves:[{f:fEm,cls:"v-vec",lab:"Em",lx:3*xs,dy:-12},{f:fEc,cls:"v-curve",lab:"Ec",lx:1.5*xs,dy:16},{f:fEp,cls:"v-me",lab:"Ep",lx:1*xs,dy:-12}]});
    const ctx=`Un chariot est lancé vers le haut d'une rampe ; x est la distance parcourue le long de la rampe depuis le bas (x = 0). Le graphe donne Ec, Ep (origine au bas de la rampe) et Em pour 0 ≤ x ≤ ${nf(5*xs,1)} m.`;
    return [{fig,ctx,q:"Déduis du graphe l'intensité de la force de frottement, supposée constante.",type:"num",ans:f,tolR:0.03,unit:"N",
        expl:`${F("ΔEm = W(f) = −f·Δx")}. Lecture : Em passe de ${nf(Ec0,0)} J à x = 0 à ${nf(fEm(x1),0)} J à x = ${nf(x1,1)} m. f = ${FRAC(`${nf(Ec0,0)} − ${nf(fEm(x1),0)}`,nf(x1,1))} = ${U(f,"N")}.`},
      {fig,ctx,q:"Le chariot s'arrête quand son énergie cinétique s'annule. À quelle distance x s'arrête-t-il ?",type:"num",ans:xst,tolR:0.03,unit:"m",
        expl:`Ec diminue linéairement : de ${nf(Ec0,0)} J à x = 0 à ${nf(n1*ys,0)} J à x = ${nf(x1,1)} m, soit une perte de ${nf((6-n1)*ys/x1,1)} J par mètre. Ec s'annule pour x = ${FRAC(nf(Ec0,0),nf((6-n1)*ys/x1,1))} = ${U(xst,"m")}, au-delà de la partie tracée.`}]; },
  /* rebonds successifs */
  ()=>{ const o=draw(()=>{ const h0=rnd([1,1.5,2,2.5,3]), p=rnd([15,20,25,30,35,40]), n=rnd([2,3,4]), hl=rnd([0.2,0.25,0.3,0.4,0.5]), r=1-p/100; let k=1; while(h0*r**k>=hl) k++; return {h0,p,n,hl,r,k,hn:h0*r**n}; },
        o=>o.k>=2&&o.k<=9&&far(o.h0*o.r**o.k,o.hl,0.05)&&far(o.h0*o.r**(o.k-1),o.hl,0.05));
    const S=rnd(["Une balle de tennis","Une balle en caoutchouc","Une balle de squash"]);
    const ctx=`${S} est lâchée sans vitesse d'une hauteur h0 = ${nf(o.h0,1)} m. À chaque rebond, elle perd ${o.p} % de son énergie mécanique ; frottements de l'air négligés, origine de Ep au sol.`;
    const cap=`à chaque rebond : − ${o.p} % d'énergie mécanique`;
    return [{fig:f2_em_rebonds({h0lab:`h0 = ${nf(o.h0,1)} m`,n:o.n,cap}),ctx,q:`À quelle hauteur la balle remonte-t-elle après le ${o.n}e rebond ?`,type:"num",ans:o.hn,tolR:0.02,unit:"m",
        expl:`Au sommet d'une remontée, Ec = 0 et Em = m·g·h : la hauteur est proportionnelle à Em. Chaque rebond multiplie Em, donc la hauteur, par ${nf(o.r,2)}. ${F(`h${o.n} = h0 × ${nf(o.r,2)}${SUP[o.n]}`)} = ${nf(o.h0,1)} × ${nf(o.r**o.n,4)} = ${U(o.hn,"m")}.`},
      {fig:f2_em_rebonds({h0lab:`h0 = ${nf(o.h0,1)} m`,n:0,cap}),ctx,q:`Après combien de rebonds la balle remonte-t-elle, pour la première fois, à moins de ${nf(o.hl*100,0)} cm ?`,type:"num",ans:o.k,tolA:0,unit:"rebonds",
        expl:`${[...Array(o.k).keys()].map(i=>`h${i+1} = ${nf(o.h0*o.r**(i+1),3)} m`).join(" ; ")}. La hauteur passe sous ${nf(o.hl,2)} m au rebond n° ${U(o.k,"")}.`}]; },
  /* descente à vitesse constante : Em, travail du freinage, énergie récupérée */
  ()=>{ const o=draw(()=>({m:rnd([35,40,45,50]),h:rnd([20,25,30,40]),Lg:rnd([500,600,800,1000]),f:rnd([1.5,2,2.5,3]),eta:rnd([0.6,0.7,0.75,0.8])}),o=>o.m*g*o.h>2*o.f*o.Lg);
    const WP=o.m*g*o.h, Wf=o.f*o.Lg, WF=WP-Wf, E=o.eta*WF/3600;
    const ctx=`Un tramway de ${o.m} t descend une rampe de L = ${nf(o.Lg,0)} m (dénivelé h = ${o.h} m) à vitesse constante. La résistance à l'avancement équivaut à une force constante f = ${nf(o.f,1)} kN ; le reste du freinage est assuré par les moteurs, qui fonctionnent en génératrices. g = 9,81 m/s².`;
    const fig=f2_em_tram({flab:`f = ${nf(o.f,1)} kN`,Llab:`L = ${nf(o.Lg,0)} m`,hlab:`h = ${o.h} m`});
    return [{fig,ctx,q:"L'énergie mécanique du tramway se conserve-t-elle pendant la descente ?",type:"ch",...mc("Non : Ec est constante mais Ep diminue, donc Em diminue",["Oui : la vitesse est constante","Oui : le poids est une force conservative","Non : Ec diminue pendant la descente"]),
        expl:"Vitesse constante : Ec ne varie pas. L'altitude diminue : Ep diminue. Donc Em = Ec + Ep diminue : les forces de freinage et de résistance, non conservatives, ont un travail résistant."},
      {fig,ctx,q:"Avec le théorème de l'énergie cinétique, calcule, en kJ, la valeur absolue du travail de la force de freinage exercée par les moteurs sur la descente.",type:"num",ans:WF,tolR:0.02,unit:"kJ",
        expl:`${F("ΔEc = 0 = W(P) + W(f) + W(F)")} (l'action normale ne travaille pas). W(P) = m·g·h = ${nf(o.m*1000,0)} × 9,81 × ${o.h} = ${nf(WP*1000,0)} J, soit ${nf(WP,0)} kJ ; W(f) = −f·L = −${nf(o.f,1)} kN × ${nf(o.Lg,0)} m = −${nf(Wf,0)} kJ. Donc W(F) = −(${nf(WP,0)} − ${nf(Wf,0)}) : sa valeur absolue vaut ${U(WF,"kJ")}.`},
      {fig,ctx,q:`Les moteurs renvoient ${Math.round(o.eta*100)} % de cette énergie à la ligne d'alimentation. Quelle énergie est récupérée, en kWh ?`,type:"num",ans:E,tolR:0.02,unit:"kWh",
        expl:`E = ${nf(o.eta,2)} × ${nf(WF,0)} = ${nf(o.eta*WF,0)} kJ ; 1 kWh = 3 600 kJ, donc E = ${FRAC(nf(o.eta*WF,0),"3 600")} = ${U(E,"kWh")}.`}]; },
  /* deux toboggans de même hauteur */
  ()=>{ const o=draw(()=>({h:rnd([3,4,5,6]),L1:rnd([6,7,8]),k:rnd([1.5,1.8,2,2.5]),m:rnd([25,30,35,40]),f:rnd([10,15,20,25,30])}),o=>o.m*g*o.h-o.f*r2(o.L1*o.k,1)>0.3*o.m*g*o.h);
    const L2=r2(o.L1*o.k,1), v2=Math.sqrt(2*(o.m*g*o.h-o.f*L2)/o.m), v1=Math.sqrt(2*(o.m*g*o.h-o.f*o.L1)/o.m), v0=Math.sqrt(2*g*o.h);
    const fig=fx_emeca_toboggans({hlab:`h = ${o.h} m`}), ctx=`Deux toboggans partent du même point A, situé h = ${o.h} m au-dessus des arrivées B1 et B2 : le toboggan 1 est droit (longueur L1 = ${nf(o.L1,1)} m), le toboggan 2 est sinueux (L2 = ${nf(L2,1)} m). Un enfant de ${o.m} kg part sans vitesse. g = 9,81 m/s².`;
    return [{fig,ctx,q:"Frottements négligés, sur quel toboggan l'enfant arrive-t-il en bas avec la plus grande vitesse ?",type:"ch",...mc("La vitesse est la même sur les deux",["Sur le toboggan 1 (droit)","Sur le toboggan 2 (sinueux)"]),
        expl:`Sans frottement, Em se conserve et ${F("v = √(2·g·h)")} = ${nf(v0,2)} m/s dans les deux cas : la vitesse d'arrivée ne dépend que du dénivelé, pas de la forme du toboggan (l'action du toboggan, perpendiculaire au déplacement, ne travaille pas).`},
      {fig,ctx,q:`En réalité, une force de frottement constante f = ${o.f} N s'exerce sur l'enfant, le long des deux toboggans. Calcule sa vitesse d'arrivée en bas du toboggan 2.`,type:"num",ans:v2,tolR:0.02,unit:"m/s",
        expl:`Théorème de l'énergie cinétique : ${F("½·m·v² = m·g·h − f·L2")} = ${nf(o.m*g*o.h,1)} − ${nf(o.f*L2,1)} = ${nf(o.m*g*o.h-o.f*L2,1)} J, donc v = ${U(v2,"m/s")}. Sur le toboggan 1, plus court, on trouverait ${nf(v1,2)} m/s : le trajet le plus long dissipe davantage d'énergie.`}]; },
  /* le modèle sans frottement confronté à une vitesse mesurée */
  ()=>{ const S=rnd([{n:"Un bobsleigh",h:[100,110,120,130],r:[0.7,0.75,0.8],f:"bob"},{n:"Un skieur de vitesse",h:[200,250,300],r:[0.75,0.8,0.85],f:"skieur"},{n:"Un cycliste qui ne pédale pas",h:[40,60,80],r:[0.5,0.55,0.6],f:"cycliste"}]);
    const h=rnd(S.h), vth=Math.sqrt(2*g*h), Vth=vth*3.6, Vm=Math.round(Vth*rnd(S.r)), vm=Vm/3.6, pd=(1-vm*vm/(vth*vth))*100;
    const ctx=`${S.n} part quasiment à l'arrêt et descend un dénivelé de ${h} m. En bas, sa vitesse mesurée vaut ${Vm} km/h. g = 9,81 m/s².`;
    const fig=f2_em_descente({obj:S.f,hlab:`h = ${h} m`,vlab:`v mesurée = ${Vm} km/h`});
    return [{fig,ctx,q:"Quelle vitesse, en km/h, aurait-il en bas si les frottements étaient négligeables ?",type:"num",ans:Vth,tolR:0.02,unit:"km/h",
        expl:`Conservation de Em : ${F("v = √(2·g·h)")} = √(2 × 9,81 × ${h}) = ${nf(vth,2)} m/s, soit × 3,6 : ${U(Vth,"km/h")}. La vitesse mesurée est bien plus faible : le modèle sans frottement n'est pas pertinent ici.`},
      {fig,ctx,q:"Quel pourcentage de son énergie mécanique initiale (origine de Ep en bas) a été dissipé par les frottements ?",type:"num",ans:pd,tolR:0.02,unit:"%",
        expl:`Em initiale = m·g·h = ½·m·v_th² ; Em finale = ½·m·v_mes², avec v_mes = ${FRAC(Vm,"3,6")} = ${nf(vm,2)} m/s. Part dissipée : ${F(`1 − ${FRAC("v_mes²","v_th²")}`)} = 1 − (${FRAC(nf(vm,2),nf(vth,2))})² = ${U(pd,"%")}. La masse n'est pas nécessaire.`}]; },
  /* graphe Ep(z) et Ec(z) d'un lancer vertical : masse, puis vitesse de lancement */
  ()=>{ const m=rnd([0.2,0.25,0.4,0.5,0.6]), v0=rnd([8,10,12,14]), Ec0=0.5*m*v0*v0, zmax=v0*v0/(2*g), xs=niceStep(zmax*1.1,5), z1=Math.max(xs,xs*Math.round(0.5*zmax/xs));
    const E1=Number((m*g*z1).toPrecision(3)), E0=Number(Ec0.toPrecision(3)), mm=E1/(g*z1), vv=Math.sqrt(2*E0/mm);
    const fig=fx_emeca_graph({xmax:zmax*1.1,xs,ymax:E0*1.3,xl:"z (m)",yl:"E (J)",curves:[{f:()=>E0,cls:"v-vec",lab:"Em",lx:0.8*zmax,dy:-12},{f:z=>Math.max(0,E0-mm*g*z),x1:zmax,cls:"v-curve",lab:"Ec",lx:0.25*zmax,dy:16},{f:z=>mm*g*z,x1:zmax,cls:"v-me",lab:"Ep",lx:0.2*zmax,dy:-12}],
      pts:[{x:z1,y:E1,lab:`(${nf(z1,2)} m ; ${nf(E1,2)} J)`,dx:10,dy:14},{x:0,y:E0,lab:`Ec = ${nf(E0,2)} J`,dx:10,dy:-10}]});
    const ctx="Une balle est lancée verticalement vers le haut depuis le point O. Le graphe donne son énergie cinétique Ec, son énergie potentielle de pesanteur Ep (origine en O) et son énergie mécanique Em en fonction de l'altitude z. Frottements négligés, g = 9,81 m/s².";
    return [{fig,ctx,q:"Déduis de la droite Ep(z) la masse de la balle.",type:"num",ans:mm,tolR:0.02,unit:"kg",
        expl:`${F("Ep = m·g·z")} : le point repéré donne Ep = ${nf(E1,2)} J à z = ${nf(z1,2)} m, donc ${F(`m = ${FRAC("Ep","g·z")}`)} = ${FRAC(nf(E1,2),`9,81 × ${nf(z1,2)}`)} = ${U(mm,"kg")}.`},
      {fig,ctx,q:"Déduis du graphe la vitesse de lancement v0 de la balle.",type:"num",ans:vv,tolR:0.02,unit:"m/s",
        expl:`En z = 0, Ec = ${nf(E0,2)} J. ${F(`v0 = √(${FRAC("2·Ec","m")})`)} = √(2 × ${FRAC(nf(E0,2),nf(mm,3))}) = ${U(vv,"m/s")}. Ec s'annule au sommet, pour z = ${nf(E0/(mm*g),2)} m.`}]; }
];
POOLS["phy-energie-meca"]={
  titre:"Énergie mécanique et travail",
  fiche:{t:"Énergie mécanique et travail",l:[
    `${F("Ec = ½·m·v²")} · ${F("Ep = m·g·z")} (z vers le haut, origine à préciser) · ${F("Em = Ec + Ep")}, en joules.`,
    `Travail d'une force constante : ${F("W = F·AB·cos α")} ; poids : ${F("W(P) = m·g·(zA − zB)")} ; frottement constant : ${F("W(f) = −f·AB")}.`,
    `Théorème de l'énergie cinétique : ${F("Ec(B) − Ec(A) = ΣW(A→B)")}, toutes les forces comptées, poids compris.`,
    `Sans frottement, Em se conserve : chute de h depuis le repos, ${F("v = √(2·g·h)")}. Sinon ${F("ΔEm = W(forces non conservatives)")} ; puissance moyenne ${F(`P = ${FRAC("W","Δt")}`)}.`,
    "Pièges : km/h → m/s, le carré de v, la hauteur h (et non la longueur de la pente), le signe du travail (résistant si la force s'oppose au déplacement)."]},
  count:{1:4,2:4,3:3},1:EM1,2:EM2,3:EM3};

})();
