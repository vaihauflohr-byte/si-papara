/* SI Papara — réservoir de questions « phy-mesure » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
(function(){
"use strict";

/* ---------- outils locaux ---------- */
/* affichage d'une réponse à 3 chiffres significatifs, identique à celui de la page */
const S3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:4}); };
const FR=(x,u)=>F(`${S3(x)}${u?" "+u:""}`);
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const far=(x,ref,m=0.03)=>Math.abs(x-ref)/Math.abs(ref)>=m;
const noTag=s=>String(s).replace(/<[^>]+>/g,"").trim();
function mcu(ok,wrong){ const seen=new Set([noTag(ok)]), w=[]; wrong.forEach(x=>{ const k=noTag(x); if(!seen.has(k)){ seen.add(k); w.push(x); } }); return mc(ok,w.slice(0,4)); }
const OUINON=["Oui","Non"];
const pct=x=>Math.round(x*100);
/* entier « net » : pas de réponse à la limite quand on arrondit à l'entier supérieur */
const netCeil=(r,m=0.1)=>r-Math.floor(r)>=Math.max(m,0.03*r)&&Math.ceil(r)-r>=Math.max(m,0.03*r);

/* ---------- figures ---------- */
/* graphe v(t) par morceaux */
function fx_phy_vt(o){
  const X0=56,Y0=206,W=310,H=160,sx=W/o.tmax,sy=H/o.vmax; let s="";
  for(let k=0;k*o.ts<=o.tmax+1e-9;k++){ const t=k*o.ts; s+=L(X0+t*sx,Y0,X0+t*sx,Y0-H,"v-grid")+T(X0+t*sx,Y0+16,nf(t,1),"v-lab s","middle"); }
  for(let k=1;k*o.vs<=o.vmax+1e-9;k++){ const v=k*o.vs; s+=L(X0,Y0-v*sy,X0+W,Y0-v*sy,"v-grid")+T(X0-6,Y0-v*sy+4,nf(v,1),"v-lab s","end"); }
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-18,"v-ink","k");
  s+=`<polyline points="${o.pts.map(p=>(X0+p[0]*sx).toFixed(1)+","+(Y0-p[1]*sy).toFixed(1)).join(" ")}" class="v-curve"/>`;
  s+=T(X0+W+12,Y0+32,"t (s)","v-cap","end")+T(X0+8,Y0-H-8,o.yl||"v (m/s)","v-cap");
  return svg(244,s,"Vitesse en fonction du temps");
}
/* mouvement circulaire : quatre flèches candidates en M */
function fx_phy_circ(o){
  const cx=200,cy=150,R=72,f=rad(o.ang),c=Math.cos(f),sn=Math.sin(f),Mx=cx+R*c,My=cy-R*sn,Lr=46;
  const dirs={fw:[-sn,-c],bw:[sn,c],in:[-c,sn],out:[c,-sn]};
  let s=`<circle cx="${cx}" cy="${cy}" r="${R}" class="v-dash"/><circle cx="${cx}" cy="${cy}" r="3" class="v-pt"/>`+T(cx-17*c,cy+17*sn+5,"O","v-lab s","middle");
  o.order.forEach((k,i)=>{ const d=dirs[k]; s+=L(Mx,My,Mx+Lr*d[0],My+Lr*d[1],"v-vec","k")+numLab(Mx+(Lr+16)*d[0],My+(Lr+16)*d[1],String(i+1)); });
  const lx=(dirs.out[0]+dirs.bw[0])/Math.SQRT2, ly=(dirs.out[1]+dirs.bw[1])/Math.SQRT2;
  s+=`<circle cx="${Mx.toFixed(1)}" cy="${My.toFixed(1)}" r="3.5" class="v-pt"/>`+T(Mx+17*lx,My+17*ly+5,"M","v-lab","middle");
  const g=f+Math.PI,a1=g-0.4,a2=g+0.4,r2=R+12,ca=Math.cos(g),sa=Math.sin(g);
  s+=`<path d="M${(cx+r2*Math.cos(a1)).toFixed(1)} ${(cy-r2*Math.sin(a1)).toFixed(1)} A${r2} ${r2} 0 0 0 ${(cx+r2*Math.cos(a2)).toFixed(1)} ${(cy-r2*Math.sin(a2)).toFixed(1)}" class="v-n" marker-end="url(#m-a)"/>`;
  const an=ca<-0.3?"end":ca>0.3?"start":"middle", rt=an==="middle"?R+30:R+24;
  s+=T(cx+rt*ca,cy-rt*sa+(an==="middle"?(sa>0?0:8):4),"sens de parcours","v-cap",an);
  return svg(300,s,"Point M en mouvement circulaire uniforme autour de O");
}
/* lancer oblique depuis le sol */
function fx_phy_tir(o){
  const a=rad(o.al), vx=o.v0*Math.cos(a), vz=o.v0*Math.sin(a), D=2*vx*vz/g, Hm=vz*vz/(2*g);
  const X0=40,Y0=214,k=Math.min(320/D,150/Hm); let s=ground(20,385,Y0);
  s+=L(X0,Y0,X0,34,"v-thin","k")+T(X0+8,42,"z","v-lab s")+T(388,Y0-8,"x","v-lab s","end");
  const p=[]; for(let i=0;i<=60;i++){ const x=D*i/60, t=x/vx, z=vz*t-0.5*g*t*t; p.push(`${(X0+x*k).toFixed(1)},${(Y0-z*k).toFixed(1)}`); }
  s+=`<polyline points="${p.join(" ")}" class="v-dash"/>`;
  s+=L(X0,Y0,X0+64*Math.cos(a),Y0-64*Math.sin(a),"v-t","c")+T(X0+70*Math.cos(a)+4,Y0-70*Math.sin(a),"v0","v-lab c");
  s+=`<path d="M${X0+34} ${Y0} A34 34 0 0 0 ${(X0+34*Math.cos(a)).toFixed(1)} ${(Y0-34*Math.sin(a)).toFixed(1)}" class="v-cote"/>`+T(X0+44*Math.cos(a/2)+2,Y0-44*Math.sin(a/2)+5,"α","v-lab s");
  const xs=X0+D/2*k, ys=Y0-Hm*k;
  s+=L(xs,ys+4,xs,Y0,"v-dash")+pt(xs,ys,"S",6,-6)+T(xs+6,(ys+Y0)/2,"h max","v-cap");
  s+=cote(X0,X0+D*k,Y0+36,"portée");
  s+=pt(X0,Y0,"O",-16,16);
  return svg(258,s,"Trajectoire d'un lancer oblique depuis le sol");
}
/* solide sur un plan incliné sans frottement : P, R (et T) */
function fx_phy_plan(o){
  const thd=Math.max(o.th,14), th=rad(thd), A=[30,222], Lp=300, c=Math.cos(th), sn=Math.sin(th), B=[A[0]+Lp*c,A[1]-Lp*sn], n=[-sn,-c], sym=o.sym||"θ";
  let s=`<polygon points="${A[0]},${A[1]} ${B[0].toFixed(1)},${B[1].toFixed(1)} ${B[0].toFixed(1)},${A[1]}" class="v-body"/>`+ground(10,390,A[1]);
  const C=[A[0]+175*c,A[1]-175*sn];
  s+=`<g transform="rotate(${(-thd).toFixed(2)} ${C[0].toFixed(1)} ${C[1].toFixed(1)})"><rect x="${(C[0]-26).toFixed(1)}" y="${(C[1]-34).toFixed(1)}" width="52" height="34" rx="3" class="v-block"/></g>`;
  const G=[C[0]+17*n[0],C[1]+17*n[1]];
  s+=L(G[0]+10*n[0],G[1]+10*n[1],G[0]+76*n[0],G[1]+76*n[1],"v-n","a")+T(G[0]+86*n[0],G[1]+86*n[1]+5,"R","v-lab a","middle");
  s+=gSym(G[0],G[1])+L(G[0],G[1]+8,G[0],G[1]+60,"v-f","f")+T(G[0]+10,G[1]+56,"P","v-lab");
  if(o.F){ const x1=C[0]+28*c+17*n[0], y1=C[1]-28*sn+17*n[1]; s+=L(x1,y1,x1+60*c,y1-60*sn,"v-t","c")+T(x1+68*c,y1-68*sn-6,o.F,"v-lab c"); }
  if(o.Fr){ const x1=C[0]-28*c+17*n[0], y1=C[1]+28*sn+17*n[1]; s+=L(x1,y1,x1-52*c,y1+52*sn,"v-t","c")+T(x1-58*c-2,y1+58*sn-10,o.Fr,"v-lab c","end"); }
  s+=`<path d="M${A[0]+62} ${A[1]} A62 62 0 0 0 ${(A[0]+62*c).toFixed(1)} ${(A[1]-62*sn).toFixed(1)}" class="v-cote"/>`+T(A[0]+74*Math.cos(th/2),A[1]-74*Math.sin(th/2)+5,sym,"v-lab s","middle");
  if(o.val!=null) s+=T(A[0]+4,A[1]+30,`${sym} = ${o.val}°${thd>o.th?" (figure non à l'échelle)":""}`,"v-cap");
  if(o.axes){ const O=[338,150]; s+=L(O[0],O[1],O[0]+40*c,O[1]-40*sn,"v-thin","k")+T(O[0]+49*c,O[1]-49*sn+4,"x","v-lab s","middle")+L(O[0],O[1],O[0]+40*n[0],O[1]+40*n[1],"v-thin","k")+T(O[0]+49*n[0],O[1]+49*n[1]+4,"y","v-lab s","middle"); }
  return svg(254,s,"Solide sur un plan incliné sans frottement");
}
/* véhicule sur sol horizontal : P, R, force motrice, efforts résistants */
function fx_phy_forces(){
  let s=ground(20,380,204);
  s+=`<rect x="130" y="116" width="140" height="64" rx="8" class="v-body"/><circle cx="162" cy="188" r="16" class="v-wheel"/><circle cx="238" cy="188" r="16" class="v-wheel"/>`;
  s+=gSym(200,146)+T(190,140,"G","v-lab s","end");
  s+=L(200,154,200,246,"v-f","f")+T(208,244,"P","v-lab");
  s+=L(226,204,226,96,"v-n","a")+T(234,104,"R","v-lab a");
  s+=L(270,148,348,148,"v-t","c")+T(352,153,"F_m","v-lab c");
  s+=L(130,166,58,166,"v-t","c")+T(54,158,"F_r","v-lab c","end");
  s+=L(292,44,370,44,"v-f","f")+T(331,34,"sens du mouvement","v-cap","middle");
  return svg(262,s,"Véhicule sur sol horizontal : poids, réaction, force motrice et efforts résistants");
}
/* charge suspendue à un câble */
function fx_phy_lift(o){
  o=o||{};
  let s=`<rect x="130" y="12" width="140" height="18" rx="3" class="v-box"/>`+T(278,26,o.top||"treuil","v-cap");
  s+=L(200,30,200,98,"v-thin");
  s+=`<rect x="150" y="98" width="100" height="84" rx="4" class="v-body"/>`+T(156,176,o.lab||"cabine","v-cap");
  s+=gSym(200,138)+T(190,134,"G","v-lab s","end");
  s+=L(214,96,214,42,"v-t","c")+T(222,56,"T","v-lab c");
  s+=L(200,146,200,226,"v-f","f")+T(208,222,"P","v-lab");
  s+=L(318,176,318,112,"v-n","a")+T(328,140,"sens du","v-cap")+T(328,154,"mouvement","v-cap");
  return svg(236,s,"Charge suspendue à un câble et tirée vers le haut");
}
/* droite de modélisation sur grille (lecture graphique) */
function fx_phy_lin(o){
  const X0=62,Y0=206,W=300,H=160,sx=W/o.xmax,sy=H/o.ymax; let s="";
  for(let i=0;i<=o.nx;i++){ const x=o.xmax*i/o.nx; s+=L(X0+x*sx,Y0,X0+x*sx,Y0-H,"v-grid")+T(X0+x*sx,Y0+16,nf(x,2),"v-lab s","middle"); }
  for(let j=1;j<=o.ny;j++){ const y=o.ymax*j/o.ny; s+=L(X0,Y0-y*sy,X0+W,Y0-y*sy,"v-grid")+T(X0-6,Y0-y*sy+4,nf(y,2),"v-lab s","end"); }
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-18,"v-ink","k");
  const x2=Math.min(o.xmax,(o.ymax-o.b)/o.a);
  s+=L(X0,Y0-o.b*sy,X0+x2*sx,Y0-(o.b+o.a*x2)*sy,"v-curve");
  (o.pts||[]).forEach(p=>{ const x=X0+p[0]*sx, y=Y0-p[1]*sy; s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" class="v-dot"/>`+T(x+8,y+18,`(${nf(p[0],2)} ; ${nf(p[1],2)})`,"v-lab s"); });
  s+=T(X0+W+12,Y0+32,o.xl,"v-cap","end")+T(X0+8,Y0-H-8,o.yl,"v-cap");
  return svg(244,s,"Droite de modélisation");
}
/* série de mesures répétées et valeur de référence */
function fx_phy_series(o){
  const X0=62,Y0=206,W=300,H=160,n=o.vals.length,sy=H/(o.y1-o.y0),Y=v=>Y0-(v-o.y0)*sy,dx=W/(n+1); let s="";
  for(let k=0;o.y0+k*o.ys<=o.y1+1e-9;k++){ const v=o.y0+k*o.ys; s+=L(X0,Y(v),X0+W,Y(v),"v-grid")+T(X0-6,Y(v)+4,nf(v,1),"v-lab s","end"); }
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-18,"v-ink","k");
  s+=L(X0,Y(o.ref),X0+W,Y(o.ref),"v-dash")+T(X0+W,Y(o.ref)+(o.vals[0]>o.ref?16:-6),"référence","v-cap","end");
  o.vals.forEach((v,i)=>{ const x=X0+(i+1)*dx; s+=`<circle cx="${x.toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" class="v-dot"/>`+T(x,Y0+16,String(i+1),"v-lab s","middle"); });
  s+=T(X0+W+12,Y0+32,"n° de l'essai","v-cap","end")+T(X0+8,Y0-H-8,o.yl,"v-cap");
  return svg(244,s,"Résultats des essais comparés à la valeur de référence");
}
/* profil de puissance sur un cycle (paliers) */
function fx_phy_cycle(o){
  const T0=o.ph.reduce((a,p)=>a+p[1],0), X0=62,Y0=206,W=300,H=150,sx=W/T0,sy=H/o.Pmax; let s="";
  for(let k=1;k*o.Ps<=o.Pmax+1e-9;k++){ const P=k*o.Ps; s+=L(X0,Y0-P*sy,X0+W,Y0-P*sy,"v-grid")+T(X0-6,Y0-P*sy+4,nf(P,0),"v-lab s","end"); }
  let t=0; const pts=[[0,0]];
  s+=T(X0,Y0+16,"0","v-lab s","middle");
  o.ph.forEach(p=>{ pts.push([t,p[0]]); t+=p[1]; pts.push([t,p[0]]); s+=L(X0+t*sx,Y0,X0+t*sx,Y0-H,"v-grid")+T(X0+t*sx,Y0+16,nf(t,0),"v-lab s","middle"); });
  pts.push([T0,0]);
  s+=L(X0,Y0,X0+W+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-24,"v-ink","k");
  s+=`<polyline points="${pts.map(q=>(X0+q[0]*sx).toFixed(1)+","+(Y0-q[1]*sy).toFixed(1)).join(" ")}" class="v-curve"/>`;
  s+=T(X0+W+12,Y0+32,"t (s)","v-cap","end")+T(X0+8,Y0-H-14,"P (W)","v-cap");
  return svg(244,s,"Puissance absorbée pendant un cycle");
}
/* profil d'un trajet : montée puis plat */
function fx_phy_trajet(o){
  let s=`<polygon points="30,196 190,86 370,86 370,196" class="v-body"/>`;
  s+=L(30,196,190,86,"v-ink")+L(190,86,370,86,"v-ink");
  s+=pt(30,196,"A",-18,4)+pt(190,86,"B",-6,-10)+pt(370,86,"C",-16,-10);
  s+=`<line x1="206" y1="196" x2="206" y2="86" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(212,146,`dénivelé ${nf(o.h,0)} m`,"v-cap");
  s+=cote(30,190,220,`montée : ${nf(o.d1,1)} km`)+cote(190,370,220,`plat : ${nf(o.d2,1)} km`);
  return svg(232,s,"Profil du trajet : montée puis plat");
}

/* =====================================================================
   Figures ajoutées pour illustrer phy-mesure (préfixe f2_mes_) : appareils de mesure, objets mesurés,
   séries de mesures, comparaison à une référence. Elles reprennent les valeurs tirées par le générateur
   et ne montrent jamais la réponse cherchée.
   ===================================================================== */
const f2_mes_rect=(x,y,w,h,c="v-box",rx=4)=>`<rect x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" width="${(+w).toFixed(1)}" height="${(+h).toFixed(1)}" rx="${rx}" class="${c}"/>`;
const f2_mes_circ=(x,y,r,c="v-box")=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="${r}" class="${c}"/>`;
const f2_mes_path=(d,c="v-ink")=>`<path d="${d}" class="${c}"/>`;
const f2_mes_len=t=>String(t).replace(/<[^>]+>/g,"").length;
/* crochet horizontal de x1 à x2 à la hauteur y, pattes de longueur d (vers le bas si d > 0) */
const f2_mes_croch=(x1,x2,y,d=5,c="v-thin")=>f2_mes_path(`M${(+x1).toFixed(1)} ${(y+d).toFixed(1)}V${(+y).toFixed(1)}H${(+x2).toFixed(1)}V${(y+d).toFixed(1)}`,c);
/* cote quelconque, flèches aux deux bouts */
const f2_mes_cote=(x1,y1,x2,y2)=>`<line x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
/* fil souple de (x1, y1) à (x2, y2) ; d1, d2 : décalages verticaux des points de contrôle */
const f2_mes_fil=(x1,y1,x2,y2,d1=40,d2=-40)=>f2_mes_path(`M${(+x1).toFixed(1)} ${(+y1).toFixed(1)}C${(+x1).toFixed(1)} ${(y1+d1).toFixed(1)} ${(+x2).toFixed(1)} ${(y2+d2).toFixed(1)} ${(+x2).toFixed(1)} ${(+y2).toFixed(1)}`,"v-thin");
/* étiquette encadrée, lignes alignées à gauche (une classe par ligne possible) */
function f2_mes_note(x,y,w,lines,c="v-sm",box="v-box"){ return f2_mes_rect(x,y,w,10+16*lines.length,box,4)+lines.map((l,i)=>T(x+8,y+20+16*i,l,Array.isArray(c)?c[i]:c)).join(""); }
/* graduations « rondes » d'un axe entre a et b (environ n intervalles) : [[valeur, texte]] */
function f2_mes_grad(a,b,n){ const raw=(b-a)/n, p=10**Math.floor(Math.log10(raw)); let st=10*p; for(const m of [1,2,2.5,5]) if(m*p>=raw*(1-1e-9)){ st=m*p; break; }
  st=+st.toPrecision(6); const ss=String(st), d=ss.includes(".")?ss.length-ss.indexOf(".")-1:0, out=[];
  for(let k=Math.ceil(a/st-1e-9);k*st<=b+1e-9;k++) out.push([k*st,nfd(k*st,d)]); return out; }
/* n valeurs de moyenne m et d'écart-type s exacts (s calculé avec n − 1) : sert seulement à dessiner un nuage de mesures */
function f2_mes_tirage(n,m,s){ let z=Array.from({length:n},()=>Math.random()+Math.random()+Math.random()+Math.random()-2);
  const mz=z.reduce((a,b)=>a+b,0)/n; z=z.map(v=>v-mz); const sz=Math.sqrt(z.reduce((a,b)=>a+b*b,0)/(n-1))||1; return z.map(v=>m+s*v/sz); }

/* ---------- appareils et objets ---------- */
/* écran d'appareil : valeur alignée à droite, comme sur un afficheur */
function f2_mes_ecran(x,y,w,h,txt,c){ return f2_mes_rect(x,y,w,h,"v-box",3)+T(x+w-8,y+h/2+5,txt,c||(f2_mes_len(txt)*9.1>w-14?"v-lab s":"v-lab"),"end"); }
/* multimètre numérique, coin haut gauche (x, y), 112 × 160 ; bornes COM en (x+32, y+146) et V ou A en (x+80, y+146) */
function f2_mes_multi(x,y,val,mode){
  const kx=x+56, ky=y+96, a=rad(mode==="A"?-40:-140);
  let s=f2_mes_rect(x,y,112,160,"v-body",10)+f2_mes_ecran(x+9,y+10,94,38,val);
  s+=T(x+24,y+80,"V","v-smb","middle")+T(kx,y+70,"Ω","v-smb","middle")+T(x+88,y+80,"A","v-smb","middle");
  s+=f2_mes_circ(kx,ky,19)+L(kx+4*Math.cos(a),ky+4*Math.sin(a),kx+16*Math.cos(a),ky+16*Math.sin(a),"v-vec");
  s+=T(x+32,y+134,"COM","v-ster","middle")+T(x+80,y+134,mode,"v-ster","middle")+f2_mes_circ(x+32,y+146,5.5)+f2_mes_circ(x+80,y+146,5.5);
  return s;
}
/* batterie (x, y, w, h) : borne + à gauche, borne − à droite, sur le dessus */
function f2_mes_batt(x,y,w,h,lines){
  let s=f2_mes_rect(x+w*0.22-9,y-9,18,10,"v-box",2)+f2_mes_rect(x+w*0.78-9,y-9,18,10,"v-box",2)+f2_mes_rect(x,y,w,h,"v-body",6);
  s+=T(x+w*0.22,y+21,"+","v-lab","middle")+T(x+w*0.78,y+21,"−","v-lab","middle");
  if(lines) s+=multi(x+w/2,y+h/2+12-(lines.length-1)*7,lines,"v-smb","middle",14);
  return s;
}
/* flèche tension sous la batterie, dirigée vers la borne + */
const f2_mes_tension=(x,y,w,h,lab)=>L(x+w*0.78,y+h+14,x+w*0.22,y+h+14,"v-n","a")+T(x+w/2,y+h+32,lab||"U","v-lab a","middle");
/* chronomètre de centre (cx, cy), rayon r ; txt : affichage (sinon une aiguille) */
function f2_mes_chrono(cx,cy,r,txt){
  const bx=cx+(r+3)*Math.cos(rad(-45)), by=cy+(r+3)*Math.sin(rad(-45));
  let s=f2_mes_rect(cx-4,cy-r-8,8,9,"v-box",1)+f2_mes_rect(cx-11,cy-r-15,22,8,"v-box",3);
  s+=`<g transform="rotate(45 ${bx.toFixed(1)} ${by.toFixed(1)})">${f2_mes_rect(bx-7,by-4,14,8,"v-box",2)}</g>`;
  s+=f2_mes_circ(cx,cy,r,"v-body")+f2_mes_circ(cx,cy,r-6,"v-box");
  for(let k=0;k<12;k++){ const b=k*Math.PI/6; s+=L(cx+(r-13)*Math.cos(b),cy+(r-13)*Math.sin(b),cx+(r-9)*Math.cos(b),cy+(r-9)*Math.sin(b),"v-thin"); }
  if(txt!=null) s+=f2_mes_ecran(cx-r*0.68,cy-r*0.2,r*1.36,Math.max(20,r*0.4),txt);
  else s+=L(cx,cy,cx+(r-17)*Math.cos(rad(-60)),cy+(r-17)*Math.sin(rad(-60)),"v-vec")+f2_mes_circ(cx,cy,3,"v-pt");
  return s;
}
/* calculatrice (x, y, w, h) : lignes d'écran [étiquette, valeur], grande écriture s'il n'y a qu'une ligne */
function f2_mes_calc(x,y,w,h,lines){
  const one=lines.length===1, lh=one?24:17, sh=lh*lines.length+12;
  let s=f2_mes_rect(x,y,w,h,"v-body",10)+f2_mes_rect(x+9,y+11,w-18,sh,"v-box",3);
  lines.forEach((l,i)=>{ const yy=y+11+(one?25:19)+lh*i; if(l[0]) s+=T(x+17,yy,l[0],"v-lab s"); s+=T(x+w-17,yy,l[1],one?"v-lab":"v-lab s","end"); });
  const ky=y+11+sh+14, kw=(w-18-3*8)/4;
  for(let r=0;ky+r*19+12<=y+h-8;r++) for(let c=0;c<4;c++) s+=f2_mes_rect(x+9+c*(kw+8),ky+r*19,kw,12,"v-box",3);
  return s;
}
/* trottinette électrique posée au sol en y, roue arrière en x, avant vers la droite (≈ 165 × 130) */
function f2_mes_trott(x,y){
  let s=`<polygon points="${x+139},${y-15} ${x+146},${y-15} ${x+133},${y-122} ${x+126},${y-122}" class="v-body"/>`;
  s+=f2_mes_rect(x+112,y-129,38,7,"v-body",3)+f2_mes_rect(x-4,y-32,142,9,"v-body",4);
  s+=f2_mes_circ(x+6,y-15,15,"v-wheel")+f2_mes_circ(x+142,y-15,15,"v-wheel")+f2_mes_circ(x+6,y-15,3,"v-pt")+f2_mes_circ(x+142,y-15,3,"v-pt");
  return s;
}
/* moteur électrique posé sur ses pattes en y : carter de x à x+120, arbre jusqu'à x+160 (axe à y−40) */
function f2_mes_moteur(x,y){
  let s=f2_mes_rect(x+14,y-10,22,10,"v-box",1)+f2_mes_rect(x+84,y-10,22,10,"v-box",1);
  s+=f2_mes_rect(x+120,y-46,40,12,"v-box",2)+f2_mes_rect(x+116,y-62,12,44,"v-box",2)+f2_mes_rect(x,y-72,120,64,"v-body",9);
  for(let k=1;k<=4;k++) s+=L(x+10,y-72+k*12.8,x+58,y-72+k*12.8,"v-thin");
  return s;
}
/* petites icônes d'appareils (pour le bord gauche d'un nuage de mesures) */
function f2_mes_icone(k,cx,cy){
  if(k==="chrono") return f2_mes_chrono(cx,cy+4,20,null);
  if(k==="regle"){ let s=f2_mes_rect(cx-34,cy-9,68,18,"v-box",2); for(let i=0;i<=12;i++) s+=L(cx-30+5*i,cy-9,cx-30+5*i,cy-9+(i%2?5:9),"v-thin"); return s; }
  return f2_mes_rect(cx-20,cy-27,40,54,"v-body",6)+f2_mes_rect(cx-14,cy-21,28,13,"v-box",2)+f2_mes_circ(cx,cy+8,8)+L(cx,cy+8,cx-5,cy+2,"v-ink");
}

/* ---------- séries de mesures et comparaisons ---------- */
/* nuage de mesures sur un axe horizontal.
   o.rows : [{v:[valeurs], lab:[lignes] ou icon:(cx, cy)=>svg, m?:moyenne tracée, mlab?, ulab?, s?:écart-type (crochet de m à m+s), slab?}]
   o.a, o.b : bornes de l'axe ; o.ticks : [[valeur, texte]] (sinon axe non gradué) ; o.xl : légende ; o.ref : {v, lab} ; o.pile : valeurs égales empilées */
function f2_mes_nuage(o){
  const X0=o.X0||96, X1=380, rh=o.rh||60, top=o.ref?44:14, Yax=top+o.rows.length*rh+4, X=v=>X0+(v-o.a)/(o.b-o.a)*(X1-X0);
  const LT=o.rows.some(r=>r.mlab||r.ulab)?24:8;
  let s="";
  (o.ticks||[]).forEach(t=>{ s+=L(X(t[0]),top,X(t[0]),Yax,"v-grid")+L(X(t[0]),Yax,X(t[0]),Yax+5,"v-ink")+(t[1]?T(X(t[0]),Yax+19,t[1],"v-lab s","middle"):""); });
  s+=L(X0-10,Yax,X1+12,Yax,"v-ink","k")+T(X1+12,Yax+(o.ticks?36:18),o.xl,"v-cap","end");
  if(o.ref) s+=L(X(o.ref.v),top-10,X(o.ref.v),Yax,"v-dash")+T(X(o.ref.v),top-16,o.ref.lab,"v-lab s","middle");
  o.rows.forEach((r,ri)=>{
    const y0=top+ri*rh, ya=y0+LT, yb=y0+rh-(r.s?20:6), yc=(ya+yb)/2, amp=Math.max(0,(yb-ya)/2-5), cnt={};
    if(ri) s+=L(X0-10,y0,X1,y0,"v-dash");
    if(r.icon) s+=r.icon(X0/2-2,y0+rh/2); else s+=multi(X0-16,y0+rh/2+4-(r.lab.length-1)*6.5,r.lab,"v-smb","end",13);
    if(r.m!=null){ const xm=X(r.m); s+=L(xm,ya-6,xm,r.s?y0+rh-7:yb+4,"v-n");
      if(r.mlab){ const right=r.mside!=="left"&&xm+6+f2_mes_len(r.mlab)*7.6<=396; s+=T(right?xm+6:xm-6,y0+16,r.mlab,"v-lab s a",right?"start":"end"); }
      if(r.ulab) s+=T(xm-6,y0+16,r.ulab,"v-lab s c","end"); }
    r.v.forEach((v,i)=>{ let y; if(o.pile){ const k=v.toFixed(6); cnt[k]=(cnt[k]||0)+1; y=yb-5-(cnt[k]-1)*11; } else y=yc+(((i*0.618034+0.29)%1)*2-1)*amp; s+=f2_mes_circ(X(v),y,o.pr||4.5,"v-dot"); });
    if(r.s){ const yy=y0+rh-7, sd=r.sdir||1, x2=X(r.m+sd*r.s), lab=r.slab||"s", right=sd>0&&x2+7+f2_mes_len(lab)*6.3<=396; s+=f2_mes_croch(X(r.m),x2,yy,-6,"v-ink")+T(right?x2+7:Math.min(x2,X(r.m))-7,yy+4,lab,"v-cap",right?"start":"end"); }
  });
  return svg(Math.max(150,o.h||Yax+(o.ticks?42:24)),s,o.alt||"Série de mesures répétées");
}
/* résultat x (point) avec sa barre ± u(x), comparé à la valeur de référence sur un axe gradué */
function f2_mes_compat(o){
  const lo=Math.min(o.x-o.u,o.ref), hi=Math.max(o.x+o.u,o.ref), pad=(hi-lo)*0.3, a=lo-pad, b=hi+pad, X0=26, X1=374, X=v=>X0+(v-a)/(b-a)*(X1-X0), Yax=152;
  let s="";
  f2_mes_grad(a,b,5).forEach(t=>{ s+=L(X(t[0]),Yax,X(t[0]),Yax+5,"v-ink")+T(X(t[0]),Yax+19,t[1],"v-lab s","middle"); });
  s+=L(X0-12,Yax,X1+14,Yax,"v-ink","k")+T(X1+14,Yax+36,o.xl,"v-cap","end");
  const xr=X(o.ref), xm=X(o.x), xl=X(o.x-o.u), xh=X(o.x+o.u), ym=104;
  s+=L(xr,38,xr,Yax,"v-dash")+T(xr,30,o.lref,"v-lab s","middle");
  s+=f2_mes_croch(Math.min(xm,xr),Math.max(xm,xr),62,6)+T((xm+xr)/2,56,"|x − x_ref|","v-cap","middle");
  s+=L(xl,ym,xh,ym,"v-ink")+L(xl,ym-7,xl,ym+7,"v-ink")+L(xh,ym-7,xh,ym+7,"v-ink")+f2_mes_circ(xm,ym,5,"v-dot")+T(xm,ym-13,o.lx,"v-lab s c","middle");
  s+=f2_mes_croch(xm,xh,ym+17,-6)+T((xm+xh)/2,ym+33,"u(x)","v-cap","middle");
  return svg(198,s,o.alt||"Résultat de mesure avec son incertitude-type, comparé à la valeur de référence");
}
/* deux valeurs comparées par des barres issues de 0 ; le crochet repère l'écart, sans sa valeur */
function f2_mes_barres(o){
  const X0=104, k=264/Math.max(o.ref,o.mes), xr=X0+o.ref*k, xm=X0+o.mes*k, lo=Math.min(xr,xm), hi=Math.max(xr,xm);
  let s=f2_mes_rect(X0,30,o.ref*k,34,"v-body",0)+f2_mes_rect(X0,84,o.mes*k,34,"v-box",0);
  s+=T(X0-10,52,"référence","v-smb","end")+T(X0-10,106,"mesure","v-smb","end");
  if(o.lref) s+=T(X0+10,52,o.lref,"v-lab s")+T(X0+10,106,o.lmes,"v-lab s");
  s+=L(X0,20,X0,136,"v-ink")+T(X0,152,"0","v-lab s","middle");
  s+=L(xr,22,xr,136,"v-dash")+L(xm,76,xm,136,"v-dash");
  s+=f2_mes_croch(lo,hi,136,-6,"v-ink")+T((lo+hi)/2,152,"écart","v-cap","middle");
  if(o.note) s+=f2_mes_note(X0,170,264,[o.note],"v-smb","v-boxq");
  return svg(o.note?210:164,s,o.alt||"Valeur mesurée comparée à la valeur de référence");
}
/* zone d'acceptation ± p % autour de la valeur du modèle (référence) ; la borne cherchée est marquée « ? » */
function f2_mes_bande(o){
  const C=200, w=56+5*o.p, Y=124, xq=C+o.up*w;
  let s=f2_mes_rect(C-w,84,2*w,40,"v-cone",0)+T(C,109,"zone acceptable","v-cap","middle");
  s+=L(14,Y,384,Y,"v-ink","k")+T(384,Y+38,o.xl,"v-cap","end");
  s+=L(C,58,C,90,"v-ink")+L(C,Y-6,C,Y+6,"v-ink")+T(C,30,"modèle (référence)","v-cap","middle")+T(C,48,o.lref,"v-lab s","middle");
  [-1,1].forEach(sg=>{ const x=C+sg*w; s+=L(x,76,x,Y+6,"v-ink")+T(x,Y+21,(sg>0?"+ ":"− ")+o.p+" %","v-lab s","middle"); });
  s+=T(xq+o.up*5,78,"?","v-q",o.up>0?"start":"end")+multi(xq+o.up*25,60,["valeur",o.up>0?"maximale":"minimale"],"v-cap",o.up>0?"start":"end",13);
  return svg(170,s,"Zone où l'écart relatif au modèle reste acceptable");
}

/* ---------- scènes concrètes ---------- */
/* appareil seul, en gros plan : multimètre (avec pointes de touche), chronomètre ou calculatrice */
function f2_mes_appareil(o){
  let s="";
  if(o.kind==="multi"){ s+=f2_mes_fil(176,156,80,206,46,-14)+f2_mes_fil(224,156,320,206,46,-14)+bar(80,206,34,220)+L(34,220,16,225,"v-ink")+bar(320,206,366,220)+L(366,220,384,225,"v-ink")+f2_mes_multi(144,8,o.val,o.mode); return svg(236,s,"Multimètre et son affichage"); }
  if(o.kind==="chrono"){ s+=f2_mes_chrono(200,118,80,o.val); return svg(212,s,"Chronomètre et son affichage"); }
  s+=f2_mes_calc(125,8,150,212,[["",o.val]]); return svg(228,s,"Calculatrice et son affichage");
}
/* conversion : même valeur sur deux afficheurs, dans deux unités */
function f2_mes_conv(o){
  let s=T(100,26,"valeur relevée","v-cap","middle")+f2_mes_rect(20,36,160,58,"v-body",8)+f2_mes_ecran(30,46,140,38,o.v);
  s+=T(300,26,`valeur en ${o.u}`,"v-cap","middle")+f2_mes_rect(220,36,160,58,"v-body",8)+f2_mes_ecran(230,46,140,38,`? ${o.u}`);
  s+=L(184,65,214,65,"v-n","a")+T(200,130,"même grandeur, même précision : seule l'unité change","v-cap","middle");
  return svg(150,s,"Une valeur relevée à convertir dans une autre unité");
}
/* deux sources de valeurs à comparer ; l'une est la référence */
function f2_mes_duo(o){
  const ic={
    trott:cx=>f2_mes_trott(cx-72,132),
    fiche:cx=>{ let s=f2_mes_path(`M${cx-46} 16H${cx+30}L${cx+46} 32V126H${cx-46}Z`,"v-box")+f2_mes_path(`M${cx+30} 16V32H${cx+46}`,"v-thin")+T(cx-4,38,"fiche","v-ster","middle")+T(cx,50,"technique","v-ster","middle"); for(let y=64;y<=116;y+=13) s+=L(cx-34,y,cx+(y%26?20:34),y,"v-hatch"); return s; },
    ecran:cx=>{ let s=f2_mes_rect(cx-58,22,116,80,"v-body",5)+f2_mes_rect(cx-50,30,100,64,"v-box",2)+f2_mes_rect(cx-6,102,12,14,"v-body",0)+f2_mes_rect(cx-28,116,56,7,"v-body",3), p=[]; for(let i=0;i<=24;i++){ const t=i/24; p.push(`${(cx-44+88*t).toFixed(1)},${(88-48*(1-Math.exp(-4*t))).toFixed(1)}`); } return s+`<polyline points="${p.join(" ")}" class="v-curve"/>`; },
    banc:cx=>f2_mes_moteur(cx-80,124)+f2_mes_rect(cx-86,124,172,6,"v-body",2),
    chrono:cx=>f2_mes_chrono(cx,78,42,null)
  };
  let s="";
  [["g",100],["d",300]].forEach(([k,cx])=>{ const p=o[k]; s+=ic[p.ic](cx)+T(cx,156,p.sym,"v-lab","middle")+T(cx,174,p.lab,"v-cap","middle");
    if(o.ref===k) s+=f2_mes_rect(cx-42,184,84,22,"v-boxq",11)+T(cx,199,"référence","v-smb","middle"); });
  s+=f2_mes_cote(150,151,250,151)+T(200,143,"comparaison","v-cap","middle");
  return svg(214,s,"Valeur comparée et valeur de référence");
}
/* erreur systématique ou aléatoire : quatre situations concrètes */
function f2_mes_erreur(k){
  let s="";
  if(k===0){ s+=ground(60,340,198)+`<polygon points="112,198 288,198 276,152 124,152" class="v-body"/>`+f2_mes_ecran(162,162,76,28,"520 g","v-lab s");
    s+=f2_mes_rect(194,142,12,10,"v-box",1)+f2_mes_rect(128,134,144,8,"v-box",3)+f2_mes_rect(190,72,20,13,"v-block",3)+f2_mes_rect(174,84,52,50,"v-block",6)+T(200,114,"500 g","v-smb","middle");
    s+=L(232,100,286,92,"v-thin")+T(290,96,"masse marquée","v-cap")+L(242,176,300,176,"v-thin")+T(304,180,"affichage","v-cap");
    return svg(170,`<g transform="translate(0 -46)">${s}</g>`,"Balance : une masse marquée de 500 g est posée sur le plateau, l'écran affiche 520 g"); }
  if(k===1){ s+=ground(20,380,196)+L(70,112,70,196,"v-dash")+T(70,104,"départ","v-cap","middle")+L(340,112,340,196,"v-dash")+T(340,104,"arrivée","v-cap","middle");
    s+=f2_mes_rect(80,152,64,32,"v-body",5)+`<polygon points="144,156 160,194 144,194" class="v-block"/>`+f2_mes_circ(96,187,9,"v-wheel")+f2_mes_circ(130,187,9,"v-wheel")+T(112,173,"robot","v-sm","middle");
    s+=L(176,170,232,170,"v-f","f")+f2_mes_chrono(196,62,34,null)+T(242,58,"chronomètre","v-cap")+T(242,72,"déclenché à la main","v-cap");
    return svg(212,s,"Robot chronométré à la main entre le départ et l'arrivée"); }
  if(k===2){ s+=ground(20,380,202)+L(340,56,340,202,"v-ink"); for(let y=66;y<=200;y+=14) s+=L(340,y,352,y-12,"v-hatch");
    s+=L(52,166,52,202,"v-ink")+f2_mes_rect(40,108,24,58,"v-body",3)+f2_mes_circ(72,124,9)+f2_mes_circ(72,150,9);
    s+=f2_mes_path("M92 116 A28 28 0 0 1 92 158","v-dash")+f2_mes_path("M106 104 A44 44 0 0 1 106 170","v-dash")+T(338,48,"obstacle","v-cap","end");
    s+=f2_mes_cote(82,188,340,188)+T(211,182,"distance réelle : 2,00 m","v-cap","middle");
    s+=T(84,26,"affichage du capteur","v-cap","middle")+f2_mes_rect(24,34,120,46,"v-body",6)+f2_mes_ecran(32,42,104,30,"2,04 m");
    return svg(218,s,"Capteur de distance face à un obstacle placé à 2,00 m ; il affiche 2,04 m"); }
  const cx=200, cy=160, R=94, P=a=>[cx+R*Math.cos(rad(a)),cy-R*Math.sin(rad(a))];
  s+=f2_mes_rect(84,22,232,176,"v-body",10)+f2_mes_rect(98,36,204,140,"v-box",6);
  const A=P(140), B=P(40); s+=f2_mes_path(`M${A[0].toFixed(1)} ${A[1].toFixed(1)} A${R} ${R} 0 0 1 ${B[0].toFixed(1)} ${B[1].toFixed(1)}`,"v-thin");
  for(let a=40;a<=140;a+=10) s+=L(cx+R*Math.cos(rad(a)),cy-R*Math.sin(rad(a)),cx+(R-(a%50?7:12))*Math.cos(rad(a)),cy-(R-(a%50?7:12))*Math.sin(rad(a)),"v-thin");
  [68,88].forEach(a=>s+=L(cx,cy,cx+(R-14)*Math.cos(rad(a)),cy-(R-14)*Math.sin(rad(a)),"v-dash"));
  s+=L(cx,cy,cx+(R-14)*Math.cos(rad(78)),cy-(R-14)*Math.sin(rad(78)),"v-vec")+f2_mes_circ(cx,cy,5,"v-pt");
  const r2=R+12, a1=P(64), a2=P(92); s+=`<path d="M${(cx+r2*Math.cos(rad(66))).toFixed(1)} ${(cy-r2*Math.sin(rad(66))).toFixed(1)} A${r2} ${r2} 0 0 0 ${(cx+r2*Math.cos(rad(90))).toFixed(1)} ${(cy-r2*Math.sin(rad(90))).toFixed(1)}" class="v-n" marker-start="url(#m-a)" marker-end="url(#m-a)"/>`;
  s+=T(cx-62,cy-6,"V","v-lab","middle")+T(cx,214,"l'aiguille ne s'immobilise pas","v-cap","middle");
  return svg(222,s,"Appareil à aiguille : l'aiguille oscille autour d'une position");
}
/* circuit : générateur, ampèremètre en série, voltmètre aux bornes de R */
function f2_mes_circuit(o){
  let s=L(60,70,60,116)+L(42,116,78,116,"v-vec")+L(51,126,69,126,"v-vec")+L(60,126,60,200)+T(86,114,"+","v-lab s")+T(28,126,"G","v-lab","end");
  s+=L(60,70,132,70)+L(168,70,350,70)+L(350,70,350,105)+L(350,165,350,200)+L(350,200,60,200);
  s+=f2_mes_circ(150,70,18)+T(150,75.5,"A","v-lab","middle")+f2_mes_ecran(108,14,84,30,o.I,"v-lab s")+L(150,44,150,52,"v-thin");
  s+=f2_mes_rect(340,105,20,60,"v-box",1)+T(334,140,"R = ?","v-lab c","end");
  s+=L(250,117,250,90)+L(250,90,350,90)+L(250,153,250,180)+L(250,180,350,180)+f2_mes_circ(350,90,3,"v-pt")+f2_mes_circ(350,180,3,"v-pt");
  s+=f2_mes_circ(250,135,18)+T(250,140.5,"V","v-lab","middle")+f2_mes_ecran(144,120,86,30,o.U,"v-lab s")+L(230,135,232,135,"v-thin");
  return svg(214,s,"Circuit : générateur, ampèremètre en série avec le résistor R, voltmètre à ses bornes");
}
/* trottinette sur la piste d'essai */
function f2_mes_piste(o){
  let s=ground(10,390,198)+T(16,190,"piste d'essai","v-cap")+f2_mes_trott(176,198);
  s+=L(214,52,302,52,"v-f","f")+T(258,42,`v mesurée = ${nf(o.vm,2)} m/s`,"v-lab s","middle");
  s+=f2_mes_note(14,12,152,["constructeur (référence) :",`v max = ${o.V} km/h`],["v-sm","v-smb"]);
  return svg(214,s,"Trottinette électrique sur la piste d'essai");
}
/* portail coulissant : position fermée, position ouverte en pointillés */
function f2_mes_portail(o){
  let s=ground(10,390,210)+f2_mes_rect(10,202,360,6,"v-box",1);
  s+=f2_mes_rect(10,112,176,84,"v-dash",2)+T(98,150,"portail ouvert","v-cap","middle");
  s+=f2_mes_rect(190,112,180,84,"v-box",2); for(let x=205;x<370;x+=15) s+=L(x,114,x,194,"v-thin");
  s+=f2_mes_circ(212,200,6,"v-wheel")+f2_mes_circ(348,200,6,"v-wheel");
  s+=f2_mes_rect(168,92,20,118,"v-body",2)+f2_mes_rect(370,92,20,118,"v-body",2)+f2_mes_rect(134,178,32,24,"v-body",3)+T(150,195,"M","v-smb","middle");
  s+=L(330,82,214,82,"v-n","a")+T(272,74,"ouverture","v-lab s a","middle");
  s+=f2_mes_note(10,14,172,["modèle : durée d'ouverture",`t = ${nf(o.tm,1)} s`],["v-sm","v-smb"])+f2_mes_chrono(356,44,26,null);
  return svg(222,s,"Portail coulissant motorisé : position fermée et position ouverte");
}
/* calculatrice et légendes de ses lignes */
function f2_mes_calc2(o){
  let s=f2_mes_calc(214,8,164,214,o.lines);
  o.caps.forEach((c,i)=>{ const y=8+11+19+17*i; s+=T(194,y,c,"v-cap","end")+L(198,y-4,222,y-4,"v-thin"); });
  return svg(230,s,"Écran de la calculatrice");
}
/* bain d'eau : thermomètre testé et sonde de référence */
function f2_mes_bain(){
  let s=ground(70,330,214)+f2_mes_rect(104,198,192,16,"v-body",3)+T(200,236,"plaque chauffante","v-cap","middle");
  s+=f2_mes_rect(132,118,136,78,"v-block",0)+f2_mes_path("M130 82 L130 192 Q130 197 135 197 L265 197 Q270 197 270 192 L270 82","v-ink")+T(200,186,"eau","v-cap","middle");
  s+=f2_mes_rect(168,22,14,156,"v-box",7)+f2_mes_circ(175,180,10,"v-body"); for(let y=36;y<=150;y+=12) s+=L(168,y,175,y,"v-thin");
  s+=T(158,40,"thermomètre","v-cap","end")+T(158,54,"testé","v-cap","end");
  s+=f2_mes_rect(226,54,8,128,"v-body",3)+f2_mes_fil(230,54,316,74,-36,-24)+f2_mes_rect(300,74,90,40,"v-body",6)+f2_mes_ecran(306,80,78,28,"°C","v-lab s")+T(345,128,"sonde de","v-cap","middle")+T(345,142,"référence","v-cap","middle");
  return svg(244,s,"Bain d'eau chauffé : thermomètre testé et sonde de référence plongés ensemble");
}
/* batterie en charge : prise, chargeur, batterie, durée */
function f2_mes_charge(){
  let s=f2_mes_rect(14,34,40,50,"v-box",4)+f2_mes_circ(28,59,3.5,"v-pt")+f2_mes_circ(40,59,3.5,"v-pt")+T(34,102,"prise","v-cap","middle");
  s+=f2_mes_fil(54,59,104,59,0,0)+f2_mes_rect(104,38,80,42,"v-body",6)+T(144,64,"chargeur","v-smb","middle")+f2_mes_fil(184,59,232,59,0,0);
  s+=f2_mes_rect(232,28,140,64,"v-body",6)+f2_mes_rect(372,46,8,28,"v-box",2)+f2_mes_path("M342 36 L322 62 L336 62 L328 84 L352 54 L338 54 Z","v-box")+T(277,66,"batterie","v-smb","middle");
  s+=f2_mes_chrono(160,154,34,null)+T(206,148,"durée de charge t","v-cap")+T(206,162,"mesurée pour 5 essais","v-cap");
  return svg(202,s,"Batterie en charge sur son chargeur, durée de charge chronométrée");
}
/* tapis roulant : charge m, moteur, wattmètre */
function f2_mes_tapis(){
  let s=ground(20,380,226)+L(80,166,80,226)+L(300,166,300,226);
  s+=f2_mes_path("M60 132 L320 132 A17 17 0 0 1 320 166 L60 166 A17 17 0 0 1 60 132 Z","v-ink")+f2_mes_circ(60,149,13,"v-wheel")+f2_mes_circ(320,149,13,"v-wheel")+piv(60,149)+piv(320,149);
  s+=f2_mes_rect(146,88,66,44,"v-block",3)+T(179,116,"m","v-lab","middle")+T(179,80,"charge","v-cap","middle");
  s+=L(232,122,286,122,"v-f","f")+f2_mes_rect(330,166,52,34,"v-body",4)+T(356,188,"moteur","v-sm","middle")+L(330,170,322,160,"v-thin");
  s+=f2_mes_fil(356,166,330,64,-30,40)+f2_mes_rect(286,22,100,42,"v-body",6)+f2_mes_ecran(292,28,88,30,"P (W)","v-lab s")+T(282,40,"wattmètre","v-cap","end");
  return svg(240,s,"Tapis roulant : charge transportée m, moteur, wattmètre mesurant la puissance absorbée");
}
/* chute libre : bille, deux cellules photoélectriques, chronomètre */
function f2_mes_chute(o){
  let s=ground(20,380,238)+f2_mes_rect(36,226,64,12,"v-body",2)+f2_mes_rect(64,22,8,204,"v-body",1)+f2_mes_rect(72,24,124,8,"v-body",1)+f2_mes_rect(180,32,24,14,"v-box",2)+f2_mes_circ(192,56,9,"v-wheel");
  s+=T(210,44,"électroaimant","v-cap");
  [72,212].forEach((y,i)=>{ s+=f2_mes_rect(166,y-8,10,16,"v-body",2)+f2_mes_rect(208,y-8,10,16,"v-body",2)+L(176,y,208,y,"v-dash")+L(72,y,166,y,"v-thin")+T(226,y-6,`cellule ${i+1}`,"v-cap"); });
  s+=L(192,80,192,198,"v-dash","d");
  s+=f2_mes_cote(150,72,150,212)+T(144,146,`h = ${nf(o.h,2)} m`,"v-cap","end");
  s+=`<polyline points="218,72 330,72 330,112" class="v-inf"/><polyline points="218,212 330,212 330,174" class="v-inf"/>`;
  s+=f2_mes_rect(276,112,108,62,"v-body",6)+f2_mes_ecran(284,120,92,30,`${nf(o.t,3)} s`)+T(330,166,"chronomètre","v-sm","middle");
  return svg(250,s,"Chute libre d'une bille entre deux cellules photoélectriques reliées à un chronomètre");
}
/* moteur sur son banc d'essai : plaque constructeur, frein, wattmètre */
function f2_mes_banc(o){
  let s=ground(10,390,234)+f2_mes_rect(20,170,330,10,"v-body",2)+L(40,180,40,234)+L(330,180,330,234);
  s+=f2_mes_moteur(40,170)+f2_mes_rect(102,108,52,32,"v-box",2)+T(128,121,"plaque","v-ster","middle")+T(128,135,`${o.Pr} W`,"v-smb","middle");
  s+=f2_mes_rect(200,102,56,68,"v-body",5)+T(228,132,"frein","v-sm","middle")+T(228,146,"(charge)","v-sm","middle");
  s+=L(65,64,65,98,"v-thin")+f2_mes_rect(10,14,110,50,"v-body",6)+f2_mes_ecran(18,20,94,30,`${o.Pm} W`)+T(128,44,"wattmètre","v-cap");
  s+=L(150,108,196,64,"v-thin")+T(200,58,"donnée constructeur","v-cap");
  return svg(244,s,"Moteur sur un banc d'essai : plaque constructeur, frein de charge et wattmètre");
}
/* objet de l'essai (N3) : moteur à vide, volet roulant, moteur et ampèremètre, trottinette */
function f2_mes_objet(k,x){
  if(k===0) return f2_mes_moteur(x,190)+`<path d="M${x+152} 128 A16 22 0 1 1 ${x+152} 172" class="v-n" marker-end="url(#m-a)"/>`+T(x+162,124,"n","v-lab a")+T(x+60,214,"moteur à vide","v-cap","middle");
  if(k===1){ let s=f2_mes_rect(x+20,52,150,150,"v-box",2)+f2_mes_rect(x+12,34,166,24,"v-body",4); for(let y=58;y<130;y+=12) s+=f2_mes_rect(x+22,y,146,12,"v-body",1);
    return s+L(x+190,150,x+190,70,"v-n","a")+T(x+95,226,"volet roulant","v-cap","middle"); }
  if(k===2) return L(x+4,52,x+64,52)+f2_mes_circ(x+80,52,16)+T(x+80,57.5,"A","v-lab","middle")+L(x+96,52,x+130,52)+L(x+130,52,x+130,118)+L(x+12,36,x+50,36,"v-n","a")+T(x+31,28,"I","v-lab a","middle")+T(x+4,88,"alimentation","v-cap")+f2_mes_moteur(x+20,190)+T(x+80,214,"moteur alimenté","v-cap","middle");
  return ground(x,x+196,190)+f2_mes_trott(x+14,190)+f2_mes_cote(x+4,214,x+184,214)+T(x+94,230,"autonomie","v-cap","middle");
}
/* pendule pesant */
function f2_mes_pendule(cx){
  let s=L(cx-60,26,cx+60,26); for(let x=cx-54;x<=cx+60;x+=12) s+=L(x,26,x-8,18,"v-hatch");
  const a=rad(16), Lp=128, bx=cx+Lp*Math.sin(a), by=26+Lp*Math.cos(a);
  s+=L(cx,26,cx,170,"v-dash")+f2_mes_path(`M${(cx-Lp*Math.sin(a)).toFixed(1)} ${by.toFixed(1)} A${Lp} ${Lp} 0 0 0 ${bx.toFixed(1)} ${by.toFixed(1)}`,"v-dash");
  s+=L(cx,26,bx,by,"v-ink")+f2_mes_circ(bx,by,11,"v-wheel")+piv(cx,26);
  return s+T(cx,200,"pendule : période T","v-cap","middle");
}
/* essais comparés au modèle : objet à gauche, valeurs de l'énoncé à droite */
function f2_mes_essai(o){
  let s=f2_mes_objet(o.k,8)+f2_mes_note(224,30,166,["modèle :",o.mod],["v-sm","v-smb"]);
  s+=f2_mes_note(224,96,166,["essais : moyenne",o.M,`dispersion : ± ${o.d} %`],["v-sm","v-smb","v-sm"]);
  return svg(236,s,"Système essayé et valeurs comparées : modèle et moyenne des essais");
}
/* objet mesuré à gauche (pendule, batterie, trottinette), calculatrice en mode statistique à droite */
function f2_mes_stat(o){
  let s="";
  if(o.obj==="pendule") s+=f2_mes_pendule(112);
  else if(o.obj==="trott") s+=ground(14,206,176)+f2_mes_trott(34,176)+L(60,30,140,30,"v-n","a")+T(148,35,"v","v-lab a");
  else s+=f2_mes_batt(28,60,164,78,o.batt||["batterie"])+f2_mes_tension(28,60,164,78,"U");
  s+=f2_mes_calc(228,8,158,o.h-16,o.lines);
  if(o.note) s+=f2_mes_note(14,o.h-14-10-16*o.note.length,200,o.note,"v-smb",o.noteBox||"v-box");
  return svg(o.h,s,o.alt||"Objet mesuré et écran de la calculatrice en mode statistique");
}

/* =====================================================================
   phy-mesure : écart relatif, incertitudes, chiffres significatifs, modèles
   ===================================================================== */
const M1=[
/* écart relatif */
()=>{ const ref=rnd([1.5,4.92,9.81,12,230]), f=rnd([0.93,0.96,1.03,1.08]), mes=Math.round(ref*f*100)/100, e=Math.abs(mes-ref)/ref*100;
  return {fig:f2_mes_barres({ref,mes,lref:nf(ref,2),lmes:nf(mes,2)}),q:`Valeur de référence : ${nf(ref,2)}. Valeur mesurée : ${nf(mes,2)}. Calcule l'écart relatif en % (à 0,1 % près).`,type:"num",ans:e,tolA:0.06,unit:"%",
    expl:`${F("écart relatif = |mesure − référence| / référence × 100")} = |${nf(mes,2)} − ${nf(ref,2)}| / ${nf(ref,2)} × 100 = ${FR(e,"%")}. Il s'exprime toujours en valeur positive.`}; },
/* moyenne */
()=>{ const L0=[rnd([4.8,4.9]),rnd([5.0,5.1]),rnd([4.9,5.2]),rnd([5.0,5.3]),rnd([4.7,5.0])], S=L0.reduce((a,b)=>a+b,0), m=S/5;
  const fig=f2_mes_nuage({rows:[{v:L0,icon:(cx,cy)=>f2_mes_icone("chrono",cx,cy)}],a:4.5,b:5.5,ticks:f2_mes_grad(4.5,5.5,10).map((t,i)=>[t[0],i%2?"":t[1]]),xl:"durée d'un cycle t (s)",pile:true,rh:90,alt:"Les cinq durées mesurées placées sur un axe gradué"});
  return {fig,data:`Mesures de la durée d'un cycle (en s) : ${L0.map(x=>nfd(x,1)).join(" ; ")}`,q:"Calcule la valeur moyenne de ces mesures.",type:"num",ans:m,tolA:0.05,unit:"s",
    expl:`${F("moyenne = somme / n")} = ${nf(S,1)} / 5 = ${FR(m,"s")}.`}; },
/* chiffres significatifs */
()=>{ const c=rnd([["0,0450",3,"A"],["1,20",3,"V"],["3,050",4,"V"],["0,006",1,"A"],["12,05",4,"V"],["0,10",2,"s"],["2,00 × 10³",3,""],["0,0301",3,"A"],["9,810",4,"V"],["7,5",2,"V"]]);
  const opts=[c[1],...shuffle([1,2,3,4,5].filter(x=>x!==c[1])).slice(0,3)].sort((a,b)=>a-b), kind=c[2]==="s"?"chrono":c[2]?"multi":"calc", val=c[0]+(c[2]?" "+c[2]:"");
  return {fig:f2_mes_appareil({kind,val,mode:c[2]}),q:`${{multi:"Un multimètre affiche",chrono:"Un chronomètre affiche",calc:"La calculatrice affiche"}[kind]} ${val}. Combien de chiffres significatifs compte cette valeur ?`,type:"ch",ch:opts.map(String),ok:opts.indexOf(c[1]),grid:true,
    expl:`Les zéros placés avant le premier chiffre non nul ne comptent pas ; tous les chiffres suivants comptent, zéros compris : un zéro affiché à droite indique la précision de la mesure. ${c[0]} compte ${F(String(c[1]))} chiffre${c[1]>1?"s":""} significatif${c[1]>1?"s":""}.`}; },
/* choisir l'expression de l'écart relatif */
()=>{ const S=rnd([{A:"v_mes",R:"v_cons",t:"On compare une vitesse mesurée v_mes à la vitesse annoncée par le constructeur v_cons, prise comme référence.",a:{ic:"trott",lab:"mesurée sur piste"},r:{ic:"fiche",lab:"annoncée par le constructeur"}},
    {A:"P_sim",R:"P_mes",t:"On compare une puissance simulée P_sim à la puissance mesurée au banc P_mes, prise comme référence.",a:{ic:"ecran",lab:"simulée"},r:{ic:"banc",lab:"mesurée au banc"}},
    {A:"t_mes",R:"t_mod",t:"On compare une durée mesurée t_mes à la durée prévue par le modèle t_mod, prise comme référence.",a:{ic:"chrono",lab:"mesurée"},r:{ic:"ecran",lab:"prévue par le modèle"}}]);
  const A={...S.a,sym:S.A}, R={...S.r,sym:S.R}, gauche=Math.random()<0.5, fig=f2_mes_duo(gauche?{g:R,d:A,ref:"g"}:{g:A,d:R,ref:"d"});
  const m=mc(`|${S.A} − ${S.R}| / ${S.R} × 100`,[`|${S.A} − ${S.R}| / ${S.A} × 100`,`(${S.A} − ${S.R}) × 100`,`${S.R} / ${S.A} × 100`]);
  return {fig,ctx:S.t,q:"Quelle expression donne l'écart relatif, en % ?",type:"ch",...m,
    expl:`${F("écart relatif = |valeur comparée − référence| / référence × 100")} : on divise toujours par la référence, ici ${S.R}, et la valeur absolue rend le résultat positif.`}; },
/* sens de l'écart-type : comparer la dispersion de deux séries sur la figure (la plus dispersée a la plus petite moyenne : piège) */
()=>{ const big=rnd([0,1]), sD=rnd([0.06,0.07,0.08]), sS=rnd([0.015,0.02,0.025]), mD=rnd([1.98,2,2.02]), mS=mD+rnd([0.06,0.08,0.1]);
  const rows=[0,1].map(i=>{ const d=i===big, m=d?mD:mS; return {v:f2_mes_tirage(8,m,d?sD:sS),m,lab:["série "+"AB"[i]]}; });
  const all=rows[0].v.concat(rows[1].v), a=Math.min(...all)-0.03, b=Math.max(...all)+0.03;
  const fig=f2_mes_nuage({rows,a,b,ticks:f2_mes_grad(a,b,6),xl:"durée de parcours t (s)",alt:"Deux séries de huit durées mesurées, avec leur moyenne"});
  return {fig,ctx:"Deux groupes ont chronométré chacun huit fois la durée de parcours du robot sur la même piste. Chaque point est une mesure ; le trait vertical marque la moyenne de la série.",q:"Quelle série a le plus grand écart-type s ?",type:"ch",ch:["La série A","La série B","Les deux séries ont le même écart-type","On ne peut pas savoir sans valeur de référence"],ok:big,
    expl:`L'écart-type chiffre ${F("la dispersion des mesures autour de leur moyenne")} : les points de la série ${"AB"[big]} sont les plus étalés, son écart-type est le plus grand. Peu importe que sa moyenne soit plus petite, et aucune référence n'est nécessaire. L'incertitude-type sur la moyenne vaut ensuite u = s/√n.`}; },
/* arrondir à 3 chiffres significatifs */
()=>{ const c=rnd([["0,045678","0,0457",["0,046","0,0456","0,045"]],["12,3456","12,3",["12,35","12","12,4"]],["3 456,7","3,46 × 10³",["3 457","3,45 × 10³","346"]],["0,99951","1,00",["0,999","1,0","0,100"]],["284,49","284",["285","284,5","28,4"]]]);
  const m=mc(c[1],c[2]);
  return {fig:f2_mes_appareil({kind:"calc",val:c[0].replace(/\s/g,"")}),q:`La calculatrice affiche ${c[0]}. Arrondis ce résultat à 3 chiffres significatifs.`,type:"ch",...m,grid:true,
    expl:`On garde 3 chiffres à partir du premier chiffre non nul, puis on arrondit selon le chiffre suivant : ${c[0]} → ${F(c[1])}.`}; },
/* lecture graphique directe */
()=>{ const S=rnd([
    {a:0.025,b:0.5,xmax:100,ymax:3,nx:5,ny:6,xs:[20,40,60,80],xl:"θ (°C)",yl:"U (V)",gx:"θ",gy:"U",ux:"°C",uy:"V",nm:"d'un capteur de température"},
    {a:2,b:0,xmax:50,ymax:120,nx:5,ny:6,xs:[10,20,30,40],xl:"F (N)",yl:"Δl (mm)",gx:"F",gy:"Δl",ux:"N",uy:"mm",nm:"d'un ressort"},
    {a:4.5,b:0,xmax:5,ymax:27,nx:5,ny:6,xs:[1,2,3,4],xl:"I (A)",yl:"U (V)",gx:"I",gy:"U",ux:"A",uy:"V",nm:"d'un résistor"}]);
  const x=rnd(S.xs), y=S.a*x+S.b;
  return {fig:fx_phy_lin(S),q:`Le graphe donne la caractéristique ${S.nm}. Lis la valeur de ${S.gy} pour ${S.gx} = ${nf(x,2)} ${S.ux}.`,type:"num",ans:y,tolR:0.05,unit:S.uy,
    expl:`On part de ${S.gx} = ${nf(x,2)} ${S.ux} sur l'axe horizontal, on monte jusqu'à la droite, puis on lit sur l'axe vertical : ${S.gy} ≈ ${FR(y,S.uy)}.`}; },
/* règle de compatibilité */
()=>{ const C=rnd([{xl:"g (m/s²)",ref:9.81,x:[9.72,9.76,9.86,9.9],u:[0.03,0.04,0.05]},{xl:"durée t (s)",ref:2,x:[1.95,2.04,2.06],u:[0.02,0.03]},{xl:"tension U (V)",ref:1.5,x:[1.47,1.52,1.53],u:[0.01,0.02]}]), x=rnd(C.x), u=rnd(C.u);
  const fig=f2_mes_compat({x,u,ref:C.ref,xl:C.xl,lx:`x = ${nfd(x,2)}`,lref:`x_ref = ${nfd(C.ref,2)}`});
  const m=mc("|x − x_ref| / u(x) < 2",["|x − x_ref| / x_ref < 2 %","x = x_ref exactement","|x − x_ref| / u(x) > 2"]);
  return {fig,q:"On compare un résultat de mesure x, d'incertitude-type u(x), à une valeur de référence x_ref (exemple sur la figure). À quelle condition juge-t-on la mesure compatible avec la référence ?",type:"ch",...m,
    expl:`On compare l'écart à l'incertitude-type : la mesure est jugée compatible si ${F("|x − x_ref| / u(x) < 2")}. Un écart relatif faible ne suffit pas : tout dépend de l'incertitude.`}; },
/* erreur systématique ou aléatoire */
()=>{ const k=ri(0,3), c=[
    ["Une balance mal tarée affiche 20 g de trop à chaque pesée.",0,"le décalage est toujours le même, dans le même sens"],
    ["Un chronomètre déclenché à la main démarre tantôt un peu trop tôt, tantôt un peu trop tard.",1,"les écarts changent d'un essai à l'autre, dans les deux sens"],
    ["Un capteur de distance mal étalonné indique toujours 2 % de plus que la distance réelle.",0,"toutes les mesures sont décalées dans le même sens"],
    ["L'aiguille d'un appareil oscille : la lecture donne une valeur un peu différente à chaque essai.",1,"les valeurs fluctuent au hasard autour d'une moyenne"]][k];
  return {fig:f2_mes_erreur(k),q:`${c[0]} De quel type d'erreur s'agit-il ?`,type:"ch",ch:["Une erreur systématique","Une erreur aléatoire"],ok:c[1],
    expl:`Ici ${c[2]} : c'est ${F(c[1]?"une erreur aléatoire":"une erreur systématique")}. ${c[1]?"Répéter les mesures et en faire la moyenne réduit son effet.":"Répéter les mesures ne la réduit pas : il faut corriger l'appareil (tare, étalonnage)."}`}; },
/* conversion sans changer les chiffres significatifs */
()=>{ const c=rnd([["0,00250 A","mA","2,50 mA",["2,5 mA","250 mA","0,250 mA"]],["0,0340 m","mm","34,0 mm",["34 mm","3,40 mm","340 mm"]],["4,50 kW","W","4,50 × 10³ W",["4,5 × 10³ W","450 W","4,50 × 10² W"]],["12,0 ms","s","0,0120 s",["0,012 s","0,120 s","1,20 s"]]]);
  const m=mc(c[2],c[3]);
  return {fig:f2_mes_conv({v:c[0],u:c[1]}),q:`Convertis ${c[0]} en ${c[1]} sans changer le nombre de chiffres significatifs.`,type:"ch",...m,grid:true,
    expl:`${c[0]} compte 3 chiffres significatifs ; la conversion ne change que la puissance de 10 : ${F(c[2])}.`}; },
/* résolution d'un affichage */
()=>{ const c=rnd([["12,37 V","0,01 V",["0,1 V","1 V","0,001 V"]],["3,254 A","0,001 A",["0,01 A","0,1 A","1 A"]],["230,4 V","0,1 V",["1 V","0,01 V","10 V"]],["0,85 s","0,01 s",["0,1 s","0,001 s","1 s"]]]);
  const m=mc(c[1],c[2]), un=c[0].slice(-1);
  return {fig:f2_mes_appareil({kind:un==="s"?"chrono":"multi",val:c[0],mode:un}),q:`Un appareil numérique affiche ${c[0]}. Quelle est la résolution de l'affichage (plus petite variation affichable) ?`,type:"ch",...m,grid:true,
    expl:`La résolution correspond à une unité du dernier chiffre affiché : ${c[0]} → ${F(c[1])}.`}; },
/* écart relatif négatif : repérer l'erreur */
()=>{ const e=rnd([3,4,6,8]);
  const m=mc(`Écrire ${e} % : avec la valeur absolue, l'écart relatif est toujours positif`,[`Garder −${e} % : le signe indique que la mesure est trop faible`,`Écrire ${100-e} %`,"Diviser par la mesure au lieu de la référence"]);
  return {fig:f2_mes_barres({ref:100,mes:100-e,note:`Copie d'un élève : écart relatif = −${e} %`,alt:"Mesure inférieure à la référence et résultat annoncé par un élève"}),q:`Avec la convention du cours (écart relatif = |mesure − référence| / référence × 100), un élève annonce un écart relatif de −${e} %. Que faut-il corriger ?`,type:"ch",...m,
    expl:`La convention utilise la valeur absolue : l'écart relatif est ${F("toujours positif")}. On écrit ${e} % et on précise en mots si la mesure est au-dessus ou au-dessous de la référence.`}; }
];

const M2=[
/* incertitude-type sur la moyenne */
()=>{ const G=rnd([["tension","V",[0.08,0.12,0.2],"multi"],["durée","s",[0.05,0.09,0.15],"chrono"],["longueur","mm",[0.4,0.6,1.2],"regle"]]), s=rnd(G[2]), n=rnd([4,9,10,16,25]), u=s/Math.sqrt(n);
  const v=f2_mes_tirage(n,0,s), ext=Math.max(3*s,...v.map(Math.abs))+0.4*s;
  const fig=f2_mes_nuage({rows:[{v,m:0,mlab:"moyenne",ulab:"u = ?",s,slab:`s = ${nf(s,2)} ${G[1]}`,icon:(cx,cy)=>f2_mes_icone(G[3],cx,cy)}],a:-ext,b:ext,xl:`${G[0]} mesurée (${G[1]})`,rh:104,alt:`Les ${n} mesures et leur dispersion s autour de la moyenne`});
  return {fig,ctx:`Série de ${n} mesures d'une ${G[0]}, écart-type expérimental s = ${nf(s,2)} ${G[1]}.`,q:"Calcule l'incertitude-type sur la moyenne.",type:"num",ans:u,tolR:0.03,unit:G[1],
    expl:`${F("u = s / √n")} = ${nf(s,2)} / √${n} = ${nf(s,2)} / ${nf(Math.sqrt(n),3)} = ${FR(u,G[1])}.`}; },
/* compatibilité : quotient puis conclusion */
()=>{ const C=rnd([{ref:9.81,nm:"de l'intensité de la pesanteur",U:"m/s²",xl:"g (m/s²)"},{ref:1.5,nm:"de la tension d'une pile neuve",U:"V",xl:"U (V)"},{ref:340,nm:"de la célérité du son dans l'air",U:"m/s",xl:"c (m/s)"},{ref:4.7,nm:"de la résistance d'un conducteur ohmique",U:"kΩ",xl:"R (kΩ)"}]);
  const xref=C.ref; let u,x,z; do{ u=Math.round(xref*rnd([0.01,0.02])*1000)/1000; x=Math.round((xref+u*rnd([0.6,1.4,2.6,3.2])*rnd([1,-1]))*1000)/1000; z=Math.abs(x-xref)/u; }while(!far(z,2,0.05));
  const ctx=`Mesure ${C.nm} : valeur mesurée x = ${nf(x,3)} ${C.U}, incertitude-type u(x) = ${nf(u,3)} ${C.U}, valeur de référence x_ref = ${nf(xref,3)} ${C.U}.`;
  const fig=f2_mes_compat({x,u,ref:xref,xl:C.xl,lx:`x = ${nf(x,3)}`,lref:`x_ref = ${nf(xref,3)}`});
  return [{fig,ctx,q:"Calcule le quotient |x − x_ref| / u(x).",type:"num",ans:z,tolA:0.08,tolR:0.02,unit:"",expl:`|${nf(x,3)} − ${nf(xref,3)}| / ${nf(u,3)} = ${FR(z)}.`},
    {fig,ctx,q:"La mesure est-elle compatible avec la valeur de référence ?",type:"ch",ch:["Oui (quotient inférieur à 2)","Non (quotient supérieur à 2)"],ok:z<2?0:1,expl:`On juge la mesure compatible si ${F("|x − x_ref| / u(x) < 2")}. Ici ${nf(z,2)} ${z<2?"< 2 : compatible.":"> 2 : non compatible, il faut chercher une erreur systématique."}`}]; },
/* écart relatif avec conversion d'unité */
()=>{ let V,vm,e; do{ V=rnd([20,25,32,45]); vm=Math.round(V/3.6*rnd([0.9,0.94,1.05,1.1])*100)/100; e=Math.abs(vm*3.6-V)/V*100; }while(e<1);
  return {fig:f2_mes_piste({vm,V}),q:`Le constructeur d'un véhicule annonce une vitesse maximale de ${V} km/h. Sur piste, on mesure ${nf(vm,2)} m/s. Calcule l'écart relatif, en %, en prenant la valeur du constructeur comme référence.`,type:"num",ans:e,tolA:0.1,tolR:0.02,unit:"%",
    expl:`Même unité d'abord : ${nf(vm,2)} × 3,6 = ${nf(vm*3.6,3)} km/h. ${F("écart relatif = |mesure − référence| / référence × 100")} = |${nf(vm*3.6,3)} − ${V}| / ${V} × 100 = ${FR(e,"%")}.`}; },
/* moyenne puis écart relatif au modèle */
()=>{ const tm=rnd([2.4,3.2,4.5,6]), f=rnd([0.9,0.94,1.06,1.1]), ks=shuffle([-0.02,-0.01,0,0.01,0.02]), vals=ks.map(k=>Math.round(tm*f*(1+k)*100)/100), mean=vals.reduce((a,b)=>a+b,0)/5, e=Math.abs(tm-mean)/mean*100;
  const data=table(["Essai","1","2","3","4","5"],[["Durée (s)",...vals.map(x=>nfd(x,2))]]), ctx=`Le modèle d'un portail motorisé prévoit une durée d'ouverture de ${nf(tm,1)} s. Cinq essais ont été réalisés.`, fig=f2_mes_portail({tm});
  return [{fig,data,ctx,q:"Calcule la durée d'ouverture moyenne mesurée sur les cinq essais.",type:"num",ans:mean,tolR:0.01,unit:"s",expl:`moyenne = (${vals.map(x=>nfd(x,2)).join(" + ")}) / 5 = ${FR(mean,"s")}.`},
    {fig,data,ctx,q:"Calcule l'écart relatif entre le modèle et la moyenne des essais (référence : la moyenne des essais).",type:"num",ans:e,tolA:0.1,tolR:0.02,unit:"%",expl:`${F("écart relatif = |modèle − référence| / référence × 100")} = |${nf(tm,1)} − ${nf(mean,3)}| / ${nf(mean,3)} × 100 = ${FR(e,"%")}.`}]; },
/* coefficient directeur et ordonnée à l'origine */
()=>{ const S=rnd([
    {a:[0.01,0.02],b:[0.4,0.5],xmax:100,ymax:3,nx:5,ny:6,x1:20,x2:80,xl:"θ (°C)",yl:"U (V)",ua:"V/°C",ub:"V",t:"Caractéristique d'un capteur de température : U = a·θ + b.",bs:"la tension délivrée à 0 °C"},
    {a:[0.4,0.5,0.8],b:[2,3,4],xmax:20,ymax:25,nx:5,ny:5,x1:4,x2:16,xl:"t (s)",yl:"v (m/s)",ua:"m/s²",ub:"m/s",t:"Vitesse d'un véhicule qui accélère : v = a·t + b.",bs:"la vitesse initiale"},
    {a:[1.2,1.5,2],b:[50,60],xmax:40,ymax:150,nx:4,ny:5,x1:10,x2:30,xl:"F (N)",yl:"L (mm)",ua:"mm/N",ub:"mm",t:"Longueur d'un ressort en fonction de la force : L = a·F + b.",bs:"la longueur à vide"}]);
  const a=rnd(S.a), b=rnd(S.b), p=[[S.x1,a*S.x1+b],[S.x2,a*S.x2+b]];
  const fig=fx_phy_lin({a,b,xmax:S.xmax,ymax:S.ymax,nx:S.nx,ny:S.ny,pts:p,xl:S.xl,yl:S.yl});
  return [{fig,ctx:S.t,q:"Calcule le coefficient directeur a de la droite de modélisation.",type:"num",ans:a,tolR:0.02,unit:S.ua,expl:`${F("a = Δy / Δx")} = (${nf(p[1][1],2)} − ${nf(p[0][1],2)}) / (${nf(S.x2,2)} − ${nf(S.x1,2)}) = ${FR(a,S.ua)}.`},
    {fig,ctx:S.t,q:"Déduis-en l'ordonnée à l'origine b.",type:"num",ans:b,tolR:0.02,unit:S.ub,expl:`Le point (${nf(S.x1,2)} ; ${nf(p[0][1],2)}) est sur la droite : ${F("b = y1 − a·x1")} = ${nf(p[0][1],2)} − ${nf(a,2)} × ${nf(S.x1,2)} = ${FR(b,S.ub)}. C'est ${S.bs}.`}]; },
/* écriture d'un résultat */
()=>{ const c=rnd([
    {q:"U = 12,4612 V",u:"0,0513 V",ur:"0,05 V",ok:"U = 12,46 V ± 0,05 V",w:["U = 12,4612 V ± 0,05 V","U = 12 V ± 0,05 V","U = 12,46 V ± 0,0513 V"]},
    {q:"g = 9,7863 m/s²",u:"0,0237 m/s²",ur:"0,02 m/s²",ok:"g = 9,79 m/s² ± 0,02 m/s²",w:["g = 9,7863 m/s² ± 0,02 m/s²","g = 9,8 m/s² ± 0,02 m/s²","g = 9,79 m/s² ± 0,0237 m/s²"]},
    {q:"t = 1,53218 s",u:"0,00842 s",ur:"0,008 s",ok:"t = 1,532 s ± 0,008 s",w:["t = 1,53 s ± 0,008 s","t = 1,53218 s ± 0,008 s","t = 1,532 s ± 0,00842 s"]},
    {q:"P = 248,61 W",u:"3,27 W",ur:"3 W",ok:"P = 249 W ± 3 W",w:["P = 248,61 W ± 3 W","P = 248,6 W ± 3,27 W","P = 250 W ± 3 W"]},
    {q:"I = 0,35742 A",u:"0,0126 A",ur:"0,01 A",ok:"I = 0,36 A ± 0,01 A",w:["I = 0,35742 A ± 0,01 A","I = 0,357 A ± 0,01 A","I = 0,36 A ± 0,0126 A"]}]);
  const [sym,rest]=c.q.split(" = "), val=rest.split(" ")[0], un=rest.slice(val.length+1);
  const fig=f2_mes_calc2({lines:[["",val],["",c.u.split(" ")[0]]],caps:[`résultat brut : ${sym} (${un})`,`incertitude-type (${un})`]});
  return {fig,ctx:`Résultat brut : ${c.q}. Incertitude-type calculée : ${c.u}.`,q:"Quelle écriture du résultat est correcte ?",type:"ch",...mc(c.ok,c.w),
    expl:`On arrondit l'incertitude-type (ici à 1 chiffre significatif : ${c.ur}), puis la valeur à la même décimale : ${F(c.ok)}.`}; },
/* effet du nombre de mesures sur u */
()=>{ const k=rnd([4,9,16,25]), r=Math.sqrt(k);
  const m=mcu(`Par ${r}`,[`Par ${k}`,`Par ${k*k}`,"Elle ne change pas"]);
  const rows=[4,4*k].map(n=>({v:f2_mes_tirage(n,0,1),m:0,s:1,slab:"s",lab:[`${n} mesures`]})), ext=Math.max(3.2,...rows[1].v.map(Math.abs),...rows[0].v.map(Math.abs))+0.3;
  rows[0].mlab="moyenne";
  const fig=f2_mes_nuage({rows,a:-ext,b:ext,xl:"valeur mesurée",rh:84,pr:3.2,alt:`Même dispersion s pour 4 mesures et pour ${4*k} mesures`});
  return {fig,q:`L'écart-type s des mesures reste le même. Par combien l'incertitude-type sur la moyenne est-elle divisée si l'on fait ${k} fois plus de mesures ?`,type:"ch",...m,grid:true,
    expl:`${F("u = s / √n")} : si n est multiplié par ${k}, √n est multiplié par √${k} = ${r}. u est divisée par ${r}, pas par ${k}.`}; },
/* chiffres significatifs d'un résultat calculé */
()=>{ const Us=rnd([["12,0",12],["24,0",24],["9,00",9],["5,00",5]]), Is=rnd([["0,35",0.35],["0,42",0.42],["0,27",0.27],["0,64",0.64]]), R=Us[1]/Is[1];
  const p=n=>Number(R.toPrecision(n)), ok=`R = ${nf(p(2),4)} Ω`;
  const m=mcu(ok,[`R = ${nf(p(3),4)} Ω`,`R = ${nf(R,4)} Ω`,`R = ${nf(p(1),4)} Ω`]);
  return {fig:f2_mes_circuit({U:`${Us[0]} V`,I:`${Is[0]} A`}),q:`On calcule R = U / I avec U = ${Us[0]} V et I = ${Is[0]} A. Quelle écriture du résultat respecte les chiffres significatifs ?`,type:"ch",...m,grid:true,
    expl:`Un produit ou un quotient garde autant de chiffres significatifs que la donnée la moins précise : I = ${Is[0]} A en compte 2. R = ${nf(R,4)} Ω s'écrit donc ${F(ok)}.`}; },
/* lecture graphique inverse */
()=>{ const S=rnd([
    {a:0.025,b:0.5,xmax:100,ymax:3,nx:10,ny:6,xl:"θ (°C)",yl:"U (V)",ys:[1.25,1.75,2.25],gx:"θ",gy:"U",ux:"°C",uy:"V",t:"Un capteur de température délivre une tension U qui dépend de la température θ"},
    {a:40,b:0,xmax:5,ymax:250,nx:10,ny:5,xl:"I (A)",yl:"C (mN·m)",ys:[60,100,140],gx:"I",gy:"C",ux:"A",uy:"mN·m",t:"Le couple C d'un moteur à courant continu est proportionnel au courant I"},
    {a:0.04,b:0.2,xmax:100,ymax:5,nx:10,ny:5,xl:"p (kPa)",yl:"U (V)",ys:[1.4,2.2,3],gx:"p",gy:"U",ux:"kPa",uy:"V",t:"Un capteur de pression délivre une tension U qui dépend de la pression p"}]);
  const y=rnd(S.ys), x=(y-S.b)/S.a;
  return {fig:fx_phy_lin(S),q:`${S.t}. Par lecture graphique, quelle valeur de ${S.gx} correspond à ${S.gy} = ${nf(y,2)} ${S.uy} ?`,type:"num",ans:x,tolR:0.05,unit:S.ux,
    expl:`On part de ${S.gy} = ${nf(y,2)} ${S.uy} sur l'axe vertical, on rejoint la droite, puis on lit l'abscisse : ${S.gx} ≈ ${FR(x,S.ux)}. Par le calcul : ${S.gx} = (${S.gy} − b) / a = (${nf(y,2)} − ${nf(S.b,2)}) / ${nf(S.a,3)} = ${nf(x,2)} ${S.ux}.`}; },
/* décalage systématique d'un thermomètre */
()=>{ const off=rnd([0.4,0.6,0.8,1.2]), refs=rnd([[20,40,60,80],[10,30,50,70],[25,45,65,85]]), noise=shuffle([-0.1,0,0.1,0]), mes=refs.map((r,i)=>Math.round((r+off+noise[i])*10)/10), d=mes.map((m,i)=>Math.round((m-refs[i])*10)/10), dm=d.reduce((a,b)=>a+b,0)/4;
  return {fig:f2_mes_bain(),data:table(["Référence (°C)",...refs.map(String)],[["Thermomètre (°C)",...mes.map(x=>nfd(x,1))]]),q:"On compare un thermomètre à une sonde de référence. Estime son décalage systématique moyen (mesure − référence).",type:"num",ans:dm,tolA:0.03,tolR:0.03,unit:"°C",
    expl:`Écarts mesure − référence : ${d.map(x=>nfd(x,1)).join(" ; ")} °C. Ils sont tous de même signe : c'est une erreur systématique. Décalage moyen = ${FR(dm,"°C")}. On corrige les mesures en le retranchant.`}; },
/* écart relatif maximal toléré : calcul inverse */
()=>{ const X=rnd([[250,"W","puissance"],[18,"km","autonomie"],[4.5,"s","durée"],[1.2,"m/s","vitesse"]]), p=rnd([3,5,8,10]), up=rnd([1,-1]), v=X[0]*(1+up*p/100);
  return {fig:f2_mes_bande({p,up,lref:`${nf(X[0],2)} ${X[1]}`,xl:`${X[2]} (${X[1]})`}),q:`Le modèle d'un système prévoit une ${X[2]} de ${nf(X[0],2)} ${X[1]}. Le modèle est jugé satisfaisant si l'écart relatif avec la mesure (référence : le modèle) ne dépasse pas ${p} %. Quelle est la ${up>0?"plus grande":"plus petite"} valeur mesurée acceptable ?`,type:"num",ans:v,tolR:0.01,unit:X[1],
    expl:`|mesure − référence| / référence ≤ ${p} % ⇒ mesure ${up>0?"≤":"≥"} ${nf(X[0],2)} × (1 ${up>0?"+":"−"} ${nf(p/100,2)}) = ${FR(v,X[1])}.`}; },
/* valeur aberrante puis moyenne */
()=>{ const base=rnd([2.4,3.6,5.2]), ks=shuffle([-0.03,-0.01,0.01,0.03]), vals=ks.map(k=>Math.round(base*(1+k)*100)/100), bad=Math.round(base*rnd([1.35,0.65,1.5])*100)/100, pos=ri(0,4), all=vals.slice();
  all.splice(pos,0,bad); const m=vals.reduce((a,b)=>a+b,0)/4;
  const data=table(["Essai","1","2","3","4","5"],[["Durée de charge (h)",...all.map(x=>nfd(x,2))]]), fig=f2_mes_charge();
  return [{fig,data,q:"Cinq essais de recharge d'une batterie ont été réalisés. Quel essai donne une valeur aberrante ?",type:"ch",ch:["Essai 1","Essai 2","Essai 3","Essai 4","Essai 5"],ok:pos,grid:true,
      expl:`Les autres valeurs sont groupées à ± 3 % environ ; l'essai ${pos+1} (${nfd(bad,2)} h) s'en écarte d'environ ${nf(Math.abs(bad-base)/base*100,0)} % : c'est ${F("une valeur aberrante")} (erreur de manipulation ou de lecture). On l'écarte en le signalant.`},
    {fig,data,q:"Calcule la durée moyenne sans la valeur aberrante.",type:"num",ans:m,tolR:0.01,unit:"h",expl:`moyenne = (${vals.map(x=>nfd(x,2)).join(" + ")}) / 4 = ${FR(m,"h")}.`}]; }
];

const M3=[
/* écart modèle–essais comparé à la dispersion */
()=>{ const gk=ri(0,3), G=[["la vitesse de rotation à vide","tr/min",[1460,2850,3120]],["la durée de montée du volet","s",[9.8,12.4,18.6]],["le courant absorbé en régime permanent","A",[2.35,4.8,7.6]],["l'autonomie","km",[23.5,31.2,42.8]]][gk];
  let M,mod,e,d; do{ M=rnd(G[2]); mod=Math.round(M*(1+rnd([1,-1])*rnd([1.5,2,3,6,8,10])/100)*100)/100; e=Math.abs(mod-M)/M*100; d=rnd([2,4,5,7]); }while(Math.abs(e-d)<1||!far(e,d,0.2));
  const ctx=`On compare le modèle aux essais pour ${G[0]}. Modèle : ${nf(mod,2)} ${G[1]}. Moyenne des essais : ${nf(M,2)} ${G[1]}. D'un essai à l'autre, les résultats varient de ± ${d} % autour de la moyenne.`;
  const A="Les essais ne mettent pas le modèle en défaut", B="L'écart dépasse la dispersion des essais : il est significatif, le modèle néglige sans doute un phénomène";
  const m=mc(e<d?A:B,[e<d?B:A,"Le modèle est exact : l'écart est nul","Il faut refaire les essais jusqu'à retrouver la valeur du modèle"]);
  const fig=f2_mes_essai({k:gk,mod:`${nf(mod,2)} ${G[1]}`,M:`${nf(M,2)} ${G[1]}`,d});
  return [{fig,ctx,q:"Calcule l'écart relatif entre le modèle et les essais, en prenant la moyenne des essais comme référence.",type:"num",ans:e,tolA:0.1,tolR:0.02,unit:"%",expl:`${F("écart relatif = |modèle − référence| / référence × 100")} = |${nf(mod,2)} − ${nf(M,2)}| / ${nf(M,2)} × 100 = ${FR(e,"%")}.`},
    {fig,ctx,q:"Que conclure sur le modèle ?",type:"ch",...m,expl:e<d?`Écart ${nf(e,1)} % < dispersion ± ${d} % : l'écart peut venir de la seule variabilité des essais. ${F(A)} (on ne dit pas pour autant qu'il est exact).`:`Écart ${nf(e,1)} % > dispersion ± ${d} % : la variabilité des essais ne suffit pas à l'expliquer, ${F("l'écart est significatif")}. On cherche ce que le modèle néglige (frottements, pertes, inertie…).`}]; },
/* incertitude-type puis écriture du résultat */
()=>{ const G=rnd([{nm:"de la période d'un pendule",y:"T",U:"s",m:[1.4,2.2],s:[0.012,0.02,0.03]},{nm:"d'une tension",y:"U",U:"V",m:[4,13],s:[0.05,0.08,0.12]},{nm:"d'une vitesse",y:"v",U:"m/s",m:[2,9],s:[0.06,0.1,0.15]}]);
  let m,s,n,u,ur,d,sr,ds,ok,W; do{ m=Math.round((G.m[0]+Math.random()*(G.m[1]-G.m[0]))*1e5)/1e5+0.00037; s=rnd(G.s); n=rnd([9,10,12,16,20]); u=s/Math.sqrt(n); ur=Number(u.toPrecision(1)); d=Math.max(0,-Math.floor(Math.log10(ur)+1e-9)); sr=Number(s.toPrecision(1)); ds=Math.max(0,-Math.floor(Math.log10(sr)+1e-9));
    ok=`${G.y} = ${nfd(m,d)} ${G.U} ± ${nfd(ur,d)} ${G.U}`;
    W=[`${G.y} = ${nfd(m,d)} ${G.U} ± ${nfd(sr,ds)} ${G.U}`,`${G.y} = ${nf(m,5)} ${G.U} ± ${nfd(ur,d)} ${G.U}`,`${G.y} = ${nfd(m,d)} ${G.U} ± ${nf(u,5)} ${G.U}`,`${G.y} = ${nfd(m,Math.max(0,d-1))} ${G.U} ± ${nfd(ur,d)} ${G.U}`];
  }while(sr===ur||nf(u,5)===nfd(ur,d)||Math.abs((m*10**d)%1-0.5)<0.03);
  const ctx=`n = ${n} mesures ${G.nm} : moyenne ${nf(m,5)} ${G.U}, écart-type s = ${nf(s,3)} ${G.U}.`;
  const fig=f2_mes_stat({obj:{T:"pendule",U:"batt",v:"trott"}[G.y],h:232,lines:[["n",String(n)],["x̄",nf(m,5)],["s",nf(s,3)]],alt:`Mesures ${G.nm} et écran de la calculatrice en mode statistique`});
  return [{fig,ctx,q:"Calcule d'abord l'incertitude-type u sur la moyenne.",type:"num",ans:u,tolR:0.03,unit:G.U,expl:`${F("u = s / √n")} = ${nf(s,3)} / √${n} = ${FR(u,G.U)}.`},
    {fig,ctx,q:"Quelle écriture du résultat final est correcte ?",type:"ch",...mcu(ok,W),expl:`u = ${nf(u,5)} ${G.U}, arrondie à 1 chiffre significatif : ${nfd(ur,d)} ${G.U}. La moyenne est arrondie à la même décimale : ${F(ok)}. Piège : l'écart-type s n'est pas l'incertitude sur la moyenne.`}]; },
/* chaîne complète : u, quotient, compatibilité */
()=>{ const S=rnd([{nm:"de la célérité du son dans l'air à 20 °C",U:"m/s",sy:"c",ref:343,ms:[336.5,338.2,346.1,349.6],ss:[3,4,5]},
    {nm:"de la capacité d'un condensateur de valeur nominale 470 µF",U:"µF",sy:"C",ref:470,ms:[455.2,462.5,478.3,489],ss:[6,8,10]},
    {nm:"de l'intensité de la pesanteur",U:"m/s²",sy:"g",ref:9.81,ms:[9.71,9.74,9.86,9.93],ss:[0.08,0.1,0.12]}]);
  let m,s,n,u,z; do{ m=rnd(S.ms); s=rnd(S.ss); n=rnd([6,8,10,12]); u=s/Math.sqrt(n); z=Math.abs(m-S.ref)/u; }while(!far(z,2,0.05));
  const ctx=`Mesure ${S.nm} : n = ${n} essais, moyenne ${nf(m,2)} ${S.U}, écart-type s = ${nf(s,2)} ${S.U}. Valeur de référence : ${nf(S.ref,2)} ${S.U}.`;
  const v=f2_mes_tirage(n,m,s), a=Math.min(S.ref,...v)-0.7*s, b=Math.max(S.ref,...v)+0.7*s;
  const fig=f2_mes_nuage({rows:[{v,m,mlab:`moyenne ${nf(m,2)}`,s,slab:`s = ${nf(s,2)}`,lab:[`${n} essais`],mside:S.ref>m?"left":"right",sdir:S.ref>m?-1:1}],a,b,ticks:f2_mes_grad(a,b,5),xl:`${S.sy} (${S.U})`,ref:{v:S.ref,lab:`référence ${nf(S.ref,2)}`},rh:92,alt:`Les ${n} essais, leur moyenne et la valeur de référence`});
  return [{fig,ctx,q:"Calcule l'incertitude-type u = s / √n associée à la moyenne.",type:"num",ans:u,tolR:0.03,unit:S.U,expl:`u = ${nf(s,2)} / √${n} = ${FR(u,S.U)}.`},
    {fig,ctx,q:"Calcule le quotient |moyenne − référence| / u.",type:"num",ans:z,tolA:0.05,tolR:0.02,unit:"",expl:`|${nf(m,2)} − ${nf(S.ref,2)}| / ${nf(u,5)} = ${FR(z)}.`},
    {fig,ctx,q:"La mesure est-elle compatible avec la valeur de référence ?",type:"ch",ch:["Oui (quotient inférieur à 2)","Non (quotient supérieur à 2)"],ok:z<2?0:1,expl:`Critère : ${F("|x − x_ref| / u < 2")}. ${nf(z,2)} ${z<2?"< 2 : la mesure est compatible avec la référence.":"> 2 : la mesure n'est pas compatible ; on recherche une erreur systématique."}`}]; },
/* erreur systématique lue sur une figure */
()=>{ const ref=rnd([50,100,200]), off=ref*rnd([0.04,0.05,0.06])*rnd([1,-1]), vals=Array.from({length:6},()=>Math.round((ref+off+ref*0.008*(2*Math.random()-1))*10)/10);
  const fig=fx_phy_series({vals,ref,y0:ref*0.9,y1:ref*1.1,ys:ref*0.04,yl:"masse lue (g)"}), ctx=`Six pesées successives d'une masse étalon de ${ref} g (valeur de référence) avec la même balance.`;
  const m1=mc("Une erreur systématique : toutes les mesures sont décalées du même côté de la référence",["Seulement des erreurs aléatoires : les mesures sont dispersées autour de la référence","Une seule valeur aberrante, à écarter","Aucune erreur : les mesures sont compatibles avec la référence"]);
  const m2=mc("Un mauvais réglage du zéro (tare) ou de l'étalonnage de la balance",["Un nombre de pesées insuffisant","La variabilité naturelle d'une pesée à l'autre","L'arrondi de l'affichage au dixième de gramme"]);
  return [{fig,ctx,q:"Que montre la figure ?",type:"ch",...m1,expl:`Les six points sont tous ${off>0?"au-dessus":"au-dessous"} de la référence, d'environ ${nf(Math.abs(off)/ref*100,0)} %, alors que leur dispersion est bien plus faible : c'est la signature d'${F("une erreur systématique")}.`},
    {fig,ctx,q:"Quelle en est la cause la plus plausible ?",type:"ch",...m2,expl:`Un décalage constant, dans le même sens, vient de l'appareil ou de la méthode : ${F("tare ou étalonnage")}. Répéter les pesées ne le corrige pas.`}]; },
/* modèle proportionnel ou affine */
()=>{ const a=rnd([1.5,2,2.5]), b=rnd([40,60,80]), ms=[10,20,30,40], Ps=ms.map(m=>a*m+b);
  const data=table(["Charge m (kg)",...ms.map(String)],[["Puissance P (W)",...Ps.map(x=>nf(x,1))]]), ctx="Puissance absorbée par un tapis roulant en fonction de la charge transportée.";
  const m1=mc("Non : P/m n'est pas constant, la droite ne passe pas par l'origine",["Oui : P augmente quand m augmente","Oui : les points sont alignés","Non : les points ne sont pas alignés"]);
  const fig=f2_mes_tapis();
  return [{fig,data,ctx,q:"Le modèle proportionnel P = k·m est-il adapté à ces mesures ?",type:"ch",...m1,expl:`P/m vaut ${Ps.map((P,i)=>nf(P/ms[i],2)).join(" ; ")} W/kg : pas constant. Les points sont alignés, mais la droite coupe l'axe à P ≠ 0 : le modèle est ${F("affine")}, P = a·m + b.`},
    {fig,data,ctx,q:"Calcule le coefficient directeur a du modèle affine P = a·m + b (utilise le premier et le dernier point).",type:"num",ans:a,tolR:0.02,unit:"W/kg",expl:`${F("a = ΔP / Δm")} = (${nf(Ps[3],1)} − ${nf(Ps[0],1)}) / (40 − 10) = ${FR(a,"W/kg")}.`},
    {fig,data,ctx,q:"Déduis-en b, la puissance absorbée à vide.",type:"num",ans:b,tolR:0.02,unit:"W",expl:`${F("b = P1 − a·m1")} = ${nf(Ps[0],1)} − ${nf(a,1)} × 10 = ${FR(b,"W")}.`}]; },
/* comparer deux méthodes */
()=>{ let sA,nA,sB,nB,uA,uB,r,sw,ub; do{ sA=rnd([0.02,0.03,0.04]); nA=rnd([4,5,6]); sB=rnd([0.06,0.08,0.1]); nB=rnd([20,25,30,40]); uA=sA/Math.sqrt(nA); uB=sB/Math.sqrt(nB); [sw,ub]=uA>uB?[sA,uB]:[sB,uA]; r=(sw/ub)**2; }while(!far(uA,uB,0.1)||!netCeil(r));
  const best=uA<uB?"A":"B", worst=best==="A"?"B":"A", nmin=Math.ceil(r);
  const ctx=`Deux méthodes pour mesurer la durée d'un cycle. Méthode A (capteur) : ${nA} essais, écart-type ${nf(sA,2)} s. Méthode B (chronomètre manuel) : ${nB} essais, écart-type ${nf(sB,2)} s.`;
  const vA=f2_mes_tirage(nA,0,sA), vB=f2_mes_tirage(nB,0,sB), ext=Math.max(3.4*sB,...vA.map(Math.abs),...vB.map(Math.abs))+0.3*sA;
  const fig=f2_mes_nuage({rows:[{v:vA,m:0,s:sA,slab:`s = ${nf(sA,2)} s`,lab:["A : capteur",`${nA} essais`]},{v:vB,m:0,s:sB,slab:`s = ${nf(sB,2)} s`,lab:["B : chrono",`${nB} essais`]}],a:-ext,b:ext,xl:"durée d'un cycle (s)",X0:106,rh:68,pr:3.6,alt:"Durées mesurées par les deux méthodes, autour de leur moyenne"});
  return [{fig,ctx,q:"Quelle méthode donne la plus petite incertitude-type sur la moyenne ?",type:"ch",ch:["La méthode A","La méthode B"],ok:best==="A"?0:1,expl:`u = s/√n : u_A = ${nf(sA,2)} / √${nA} = ${nf(uA,5)} s ; u_B = ${nf(sB,2)} / √${nB} = ${nf(uB,5)} s. ${F("Méthode "+best)}. ${best==="B"?"Beaucoup d'essais compensent une dispersion plus grande.":"La faible dispersion l'emporte malgré le petit nombre d'essais."}`},
    {fig,ctx,q:`Combien d'essais faudrait-il au minimum avec la méthode ${worst} pour atteindre l'incertitude-type de la méthode ${best} ?`,type:"num",ans:nmin,tolA:0,unit:"essais",expl:`${F("n ≥ (s / u_visée)²")} = (${nf(sw,2)} / ${nf(ub,5)})² = ${nf(r,2)}, donc au minimum ${FR(nmin,"essais")}.`}]; },
/* piège : mauvaise référence au dénominateur */
()=>{ let Pr,Pm,wr,e; do{ Pr=rnd([250,350,500,750]); Pm=Math.round(Pr*rnd([0.82,0.86,0.9,0.93])); wr=(Pr-Pm)/Pm*100; e=(Pr-Pm)/Pr*100; }while(Math.abs(wr-e)<0.3);
  const ctx=`Puissance annoncée par le constructeur (référence) : ${Pr} W. Puissance mesurée au banc : ${Pm} W. Un élève écrit : écart relatif = (${Pr} − ${Pm}) / ${Pm} × 100 = ${nf(wr,1)} %.`;
  const m=mc("Il a divisé par la mesure au lieu de la référence",["Il a fait la soustraction dans le mauvais ordre","Il aurait dû multiplier par 1 000 et non par 100","Aucune : son calcul est correct"]);
  const fig=f2_mes_banc({Pr,Pm});
  return [{fig,ctx,q:"Quelle erreur l'élève a-t-il commise ?",type:"ch",...m,expl:`${F("écart relatif = |mesure − référence| / référence × 100")} : on divise par la référence (${Pr} W), pas par la mesure. L'ordre de la soustraction n'a pas d'importance grâce à la valeur absolue.`},
    {fig,ctx,q:"Calcule l'écart relatif correct.",type:"num",ans:e,tolA:0.06,tolR:0.02,unit:"%",expl:`|${Pm} − ${Pr}| / ${Pr} × 100 = ${FR(e,"%")}.`}]; },
/* mesure de g par chute libre */
()=>{ let h,t,gm,e,d; do{ h=rnd([0.8,1,1.2,1.5]); t=Math.round(Math.sqrt(2*h/g)*rnd([0.985,0.99,1.01,1.015,1.03,1.04])*1000)/1000; gm=2*h/t/t; e=Math.abs(gm-g)/g*100; d=rnd([3,4,5]); }while(Math.abs(e-d)<0.8||!far(e,d,0.2));
  const ctx=`Une bille est lâchée sans vitesse initiale d'une hauteur h = ${nf(h,2)} m. La durée moyenne de chute mesurée par cellules photoélectriques vaut t = ${nf(t,3)} s.`;
  const ctx3=ctx+` D'un essai à l'autre, la valeur de g obtenue varie de ± ${d} %.`;
  const A="Les essais ne mettent pas le modèle en défaut", B="L'écart dépasse la dispersion : il est significatif (frottements ou erreur systématique à rechercher)";
  const m=mc(e<d?A:B,[e<d?B:A,"Le modèle est exact : l'écart est nul","La valeur de référence de g est fausse"]);
  const fig=f2_mes_chute({h,t});
  return [{fig,ctx,q:"Déduis-en la valeur expérimentale de g (modèle de la chute libre).",type:"num",ans:gm,tolR:0.02,unit:"m/s²",expl:`h = ½·g·t², donc ${F("g = 2h / t²")} = 2 × ${nf(h,2)} / ${nf(t,3)}² = ${FR(gm,"m/s²")}.`},
    {fig,ctx,q:"Calcule l'écart relatif avec la valeur de référence g = 9,81 m/s².",type:"num",ans:e,tolA:0.1,tolR:0.03,unit:"%",expl:`|${nf(gm,4)} − 9,81| / 9,81 × 100 = ${FR(e,"%")}.`},
    {fig,ctx:ctx3,q:"Que conclure sur le modèle de la chute libre (frottements négligés) ?",type:"ch",...m,expl:e<d?`${nf(e,1)} % < ± ${d} % : l'écart reste dans la dispersion des essais. ${F(A)}.`:`${nf(e,1)} % > ± ${d} % : ${F("l'écart est significatif")} ; il faut chercher sa cause (frottements, déclenchement des cellules…).`}]; },
/* nombre minimal de mesures */
()=>{ let s,u0,r; do{ s=rnd([0.05,0.08,0.12,0.15,0.2]); u0=rnd([0.02,0.03,0.04,0.05]); r=(s/u0)**2; }while(r<2||!netCeil(r,0.08));
  const n=Math.ceil(r), fig=f2_mes_stat({obj:"batt",h:236,lines:[["s",nf(s,2)]],note:[`objectif : u ≤ ${nf(u0,2)} V`,"nombre de mesures n = ?"],alt:"Tension mesurée aux bornes d'une batterie ; écart-type affiché par la calculatrice"});
  return {fig,q:`L'écart-type d'une série de mesures de tension vaut s = ${nf(s,2)} V. On veut une incertitude-type sur la moyenne au plus égale à ${nf(u0,2)} V. Combien de mesures faut-il au minimum ?`,type:"num",ans:n,tolA:0,unit:"mesures",
    expl:`${F("u = s / √n ≤ u_max")} ⇒ n ≥ (s / u_max)² = (${nf(s,2)} / ${nf(u0,2)})² = ${nf(r,2)}. n est entier : au minimum ${FR(n,"mesures")}.`}; },
/* pente expérimentale contre modèle g·sin θ */
()=>{ const th=rnd([6,8,10,12]), am=g*Math.sin(rad(th)), f=rnd([0.8,0.84,0.88]), ae=Math.round(am*f*100)/100, e=Math.abs(am-ae)/ae*100, ymax=Math.ceil(ae*2.5*2)/2;
  const fig=fx_phy_lin({a:ae,b:0,xmax:2.5,nx:5,ymax,ny:Math.round(ymax*2),pts:[[1,ae],[2,2*ae]],xl:"t (s)",yl:"v (m/s)"}), ctx=`Un chariot descend sans vitesse initiale une rampe inclinée de θ = ${th}°. On relève sa vitesse et on modélise v(t) par une droite.`;
  const m=mc("Il est significatif : le modèle néglige les frottements, qui réduisent l'accélération réelle",["Il vient de la masse du chariot, oubliée dans a = g·sin θ","Il est dû à la dispersion des essais : le modèle n'est pas mis en défaut","Il vient de l'absence de vitesse initiale"]);
  return [{fig,ctx,q:"Calcule l'accélération mesurée, coefficient directeur de la droite.",type:"num",ans:ae,tolR:0.02,unit:"m/s²",expl:`${F("a = Δv / Δt")} = (${nf(2*ae,2)} − ${nf(ae,2)}) / (2 − 1) = ${FR(ae,"m/s²")}.`},
    {fig,ctx,q:"Le modèle sans frottement prévoit a = g·sin θ. Calcule l'écart relatif entre ce modèle et la mesure (référence : la mesure).",type:"num",ans:e,tolA:0.1,tolR:0.02,unit:"%",expl:`a_modèle = 9,81 × sin ${th}° = ${nf(am,4)} m/s². |${nf(am,4)} − ${nf(ae,2)}| / ${nf(ae,2)} × 100 = ${FR(e,"%")}.`},
    {fig,ctx:ctx+" Les essais sont reproductibles à ± 3 % près.",q:"Comment interpréter cet écart ?",type:"ch",...m,expl:`${nf(e,1)} % > ± 3 % : l'écart est significatif. Le modèle surestime l'accélération car il ${F("néglige les frottements")}. La masse n'intervient pas dans a = g·sin θ.`}]; },
/* piège : s utilisé à la place de u */
()=>{ let ref,m,s,n,u,zw,z; do{ ref=rnd([12,24,48]); s=Number((ref*rnd([0.01,0.015,0.02])).toFixed(2)); n=rnd([9,16,25]); u=s/Math.sqrt(n); m=Math.round((ref+rnd([1,-1])*u*rnd([2.6,3,3.5,4]))*100)/100; z=Math.abs(m-ref)/u; zw=Math.abs(m-ref)/s; }while(z<2||!far(z,2,0.1)||zw>=1.9);
  const ctx=`Tension nominale d'une batterie : ${ref} V. ${n} mesures : moyenne ${nf(m,2)} V, écart-type s = ${nf(s,2)} V. Un élève calcule |U − U_nom| / s = ${nf(zw,2)} et conclut que la mesure est compatible.`;
  const fig=f2_mes_stat({obj:"batt",batt:["batterie",`U_nom = ${ref} V`],h:236,lines:[["n",String(n)],["x̄",nf(m,2)],["s",nf(s,2)]],note:[`élève : |U − U_nom| / s = ${nf(zw,2)}`],noteBox:"v-boxq",alt:"Batterie, écran de la calculatrice et calcul de l'élève"});
  return [{fig,ctx,q:"Refais le calcul avec l'incertitude-type sur la moyenne u = s / √n : que vaut |U − U_nom| / u ?",type:"num",ans:z,tolA:0.08,tolR:0.02,unit:"",expl:`u = ${nf(s,2)} / √${n} = ${nf(u,4)} V. |${nf(m,2)} − ${ref}| / ${nf(u,4)} = ${FR(z)}.`},
    {fig,ctx,q:"Que faut-il conclure ?",type:"ch",ch:["La mesure n'est pas compatible avec la valeur nominale","La mesure est compatible avec la valeur nominale"],ok:0,expl:`${nf(z,2)} > 2 : ${F("non compatible")}. L'élève a divisé par s (dispersion d'une mesure) au lieu de u (incertitude sur la moyenne de ${n} mesures), ${nf(Math.sqrt(n),0)} fois plus petite.`}]; }
];

POOLS["phy-mesure"]={count:{1:4,2:4,3:3},1:M1,2:M2,3:M3};

})();
