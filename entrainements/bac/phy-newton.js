/* SI Papara — réservoir de questions « phy-newton » de entrainements/bac-si.html, chargé au moment où une série en a besoin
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
   FIGURES « objets réels » de phy-newton (préfixe f2_nw_) : glyphes réutilisables, puis une figure par situation.
   Les valeurs affichées sont celles du tirage ; la grandeur cherchée est toujours notée « ? ».
   Glyphes : (x, y) = milieu du contact avec le sol, k = échelle, gh = silhouette en pointillés (position passée ou future).
   ===================================================================== */
const f2_nw_n=x=>(+x).toFixed(1);
const f2_nw_tr=(x,y,k,d)=>(u,v)=>`${f2_nw_n(x+(d||1)*k*u)},${f2_nw_n(y+k*v)}`;
const f2_nw_circ=(x,y,r,c)=>`<circle cx="${f2_nw_n(x)}" cy="${f2_nw_n(y)}" r="${f2_nw_n(r)}" class="${c}"/>`;
const f2_nw_rect=(x,y,w,h,c,rx)=>`<rect x="${f2_nw_n(x)}" y="${f2_nw_n(y)}" width="${f2_nw_n(w)}" height="${f2_nw_n(h)}"${rx?` rx="${f2_nw_n(rx)}"`:""} class="${c}"/>`;
const f2_nw_vc=(x,y1,y2,t,a)=>`<line x1="${f2_nw_n(x)}" y1="${f2_nw_n(y1)}" x2="${f2_nw_n(x)}" y2="${f2_nw_n(y2)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+(t?T(x+(a==="end"?-6:6),(y1+y2)/2+4,t,"v-cap",a||"start"):"");
/* voiture vue de côté (d = −1 : tournée vers la gauche) */
function f2_nw_car(x,y,k,gh,d){ const p=f2_nw_tr(x,y,k,d), w=gh?"v-dash":"v-wheel";
  let s=`<path d="M${p(-52,-14)} L${p(-52,-34)} Q${p(-48,-44)} ${p(-30,-46)} L${p(-16,-62)} L${p(20,-62)} L${p(34,-46)} Q${p(50,-44)} ${p(52,-30)} L${p(52,-14)} Z" class="${gh?"v-dash":"v-body"}"/>`;
  if(!gh) s+=`<path d="M${p(-14,-58)} L${p(-25,-48)} L${p(-3,-48)} L${p(-3,-58)} Z M${p(1,-58)} L${p(1,-48)} L${p(29,-48)} L${p(19,-58)} Z M${p(44,-36)} L${p(51,-36)} L${p(51,-30)} L${p(44,-30)} Z" class="v-box"/>`;
  [-28,28].forEach(u=>{ s+=f2_nw_circ(x+(d||1)*k*u,y-12*k,12*k,w); if(!gh) s+=f2_nw_circ(x+(d||1)*k*u,y-12*k,4*k,"v-box"); });
  return s; }
/* drone vu de côté : (x, y) = centre du corps */
function f2_nw_drone(x,y,k,gh){ const X=u=>x+k*u, Y=v=>y+k*v;
  let s=L(X(-20),Y(-2),X(-44),Y(-2))+L(X(20),Y(-2),X(44),Y(-2))+L(X(-44),Y(-2),X(-44),Y(-9))+L(X(44),Y(-2),X(44),Y(-9))
    +L(X(-12),Y(6),X(-18),Y(17))+L(X(12),Y(6),X(18),Y(17))+L(X(-25),Y(17),X(-11),Y(17))+L(X(11),Y(17),X(25),Y(17));
  s+=f2_nw_rect(X(-20),Y(-8),40*k,15*k,"v-block",5*k)+f2_nw_circ(X(0),Y(9),3.5*k,"v-box");
  [-44,44].forEach(u=>{ s+=`<ellipse cx="${f2_nw_n(X(u))}" cy="${f2_nw_n(Y(-11))}" rx="${f2_nw_n(17*k)}" ry="${f2_nw_n(2.6*k)}" class="v-box"/>`; });
  return gh?`<g opacity=".35">${s}</g>`:s; }
/* chariot à plateau et poignée, avec ou sans charge */
function f2_nw_chariot(x,y,k,gh,load){ const X=u=>x+k*u, Y=v=>y+k*v, i=gh?"v-dash":"v-ink";
  let s=L(X(-36),Y(-20),X(-44),Y(-66),i)+L(X(-50),Y(-66),X(-40),Y(-66),i)+f2_nw_rect(X(-36),Y(-22),72*k,8*k,gh?"v-dash":"v-body",2*k);
  if(load) s+=f2_nw_rect(X(-28),Y(-50),50*k,28*k,gh?"v-dash":"v-block",2*k);
  [-24,24].forEach(u=>{ s+=f2_nw_circ(X(u),Y(-7),7*k,gh?"v-dash":"v-wheel"); });
  return s; }
/* caisse en bois, colis en carton */
const f2_nw_caisse=(x,y,w,h)=>f2_nw_rect(x-w/2,y-h,w,h,"v-block",2)+f2_nw_rect(x-w/2+5,y-h+5,w-10,h-10,"v-thin",1);
const f2_nw_colis=(x,y,w,h,gh)=>f2_nw_rect(x-w/2,y-h,w,h,gh?"v-dash":"v-block",2)+(gh?"":L(x,y-h,x,y-h*0.55,"v-thin")+L(x-w/2,y-h*0.55,x+w/2,y-h*0.55,"v-thin"));
/* trottinette, scooter électrique, robot aspirateur, robot sumo, kart, vélo à assistance, robot de livraison, wagon de train */
function f2_nw_trott(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v;
  return L(X(26),Y(-11.5),X(30.4),Y(-11.5))+L(X(31),Y(-8),X(22),Y(-70))+L(X(13),Y(-70),X(30),Y(-70))+f2_nw_rect(X(-36),Y(-14),62*k,5*k,"v-body",2*k)
    +f2_nw_circ(X(-30),Y(-8),8*k,"v-wheel")+f2_nw_circ(X(31),Y(-8),8*k,"v-wheel"); }
function f2_nw_scooter(x,y,k){ const p=f2_nw_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  let s=L(X(31),Y(-40),X(36),Y(-13))+`<path d="M${p(-54,-26)} Q${p(-54,-46)} ${p(-30,-46)} L${p(-8,-46)} L${p(-4,-26)} L${p(14,-26)} L${p(24,-60)} L${p(33,-60)} L${p(28,-26)} Q${p(27,-18)} ${p(18,-18)} L${p(-46,-18)} Q${p(-54,-18)} ${p(-54,-26)} Z" class="v-body"/>`;
  s+=f2_nw_rect(X(-46),Y(-53),38*k,7*k,"v-block",3*k)+L(X(20),Y(-66),X(38),Y(-66))+L(X(29),Y(-60),X(29),Y(-66));
  return s+f2_nw_circ(X(-36),Y(-13),13*k,"v-wheel")+f2_nw_circ(X(36),Y(-13),13*k,"v-wheel")+f2_nw_circ(X(-36),Y(-13),4*k,"v-box")+f2_nw_circ(X(36),Y(-13),4*k,"v-box"); }
function f2_nw_aspi(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v;
  return f2_nw_rect(X(-9),Y(-25),18*k,6*k,"v-block",2*k)+f2_nw_rect(X(-36),Y(-20),72*k,15*k,"v-body",7*k)+f2_nw_rect(X(27),Y(-18),9*k,11*k,"v-box",3*k)
    +f2_nw_circ(X(-16),Y(-4),4*k,"v-wheel")+f2_nw_circ(X(14),Y(-4),4*k,"v-wheel"); }
function f2_nw_sumo(x,y,k){ const p=f2_nw_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  return `<path d="M${p(-34,-8)} L${p(-34,-32)} L${p(8,-32)} L${p(36,-2)} L${p(8,-2)} L${p(8,-8)} Z" class="v-body"/>`+f2_nw_circ(X(-18),Y(-11),11*k,"v-wheel")+f2_nw_circ(X(-18),Y(-11),3*k,"v-box")+f2_nw_circ(X(2),Y(-4),4*k,"v-wheel"); }
function f2_nw_kart(x,y,k){ const p=f2_nw_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  let s=`<path d="M${p(-54,-9)} L${p(-52,-22)} L${p(-26,-25)} L${p(34,-25)} L${p(56,-14)} L${p(56,-8)} Z" class="v-body"/>`;
  s+=L(X(-30),Y(-25),X(-36),Y(-50))+L(X(-24),Y(-56),X(-28),Y(-28))+L(X(-22),Y(-48),X(4),Y(-38))+L(X(-28),Y(-28),X(10),Y(-28))+L(X(16),Y(-25),X(8),Y(-40))+L(X(2),Y(-42),X(12),Y(-38));
  return s+f2_nw_circ(X(-22),Y(-65),9*k,"v-block")+f2_nw_circ(X(-34),Y(-11),11*k,"v-wheel")+f2_nw_circ(X(36),Y(-11),11*k,"v-wheel"); }
function f2_nw_velo(x,y,k){ const p=f2_nw_tr(x,y,k), X=u=>x+k*u, Y=v=>y+k*v;
  return f2_nw_circ(X(-30),Y(-16),16*k,"v-wheel")+f2_nw_circ(X(30),Y(-16),16*k,"v-wheel")+f2_nw_rect(X(-36),Y(-40),20*k,7*k,"v-block",2*k)
    +`<path d="M${p(-30,-16)} L${p(-4,-16)} L${p(-12,-42)} Z M${p(-12,-42)} L${p(20,-42)} L${p(-4,-16)} M${p(20,-42)} L${p(30,-16)} M${p(20,-42)} L${p(17,-52)} L${p(26,-52)} M${p(-18,-46)} L${p(-6,-46)}" class="v-ink"/>`; }
function f2_nw_livreur(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v;
  return L(X(22),Y(-46),X(22),Y(-64))+`<path d="M${f2_nw_tr(x,y,k)(22,-64)} L${f2_nw_tr(x,y,k)(36,-60)} L${f2_nw_tr(x,y,k)(22,-56)} Z" class="v-box"/>`+f2_nw_rect(X(-32),Y(-48),64*k,36*k,"v-body",8*k)+L(X(-32),Y(-38),X(32),Y(-38),"v-thin")
    +[-21,0,21].map(u=>f2_nw_circ(X(u),Y(-8),8*k,"v-wheel")).join(""); }
function f2_nw_wagon(x,y,k){ const X=u=>x+k*u, Y=v=>y+k*v; let s=f2_nw_rect(X(-72),Y(-52),144*k,40*k,"v-body",9*k);
  for(let u=-60;u<56;u+=24) s+=f2_nw_rect(X(u),Y(-44),16*k,13*k,"v-box",2*k);
  return s+[-52,-36,36,52].map(u=>f2_nw_circ(X(u),Y(-6),6*k,"v-wheel")).join(""); }
/* chariot de mine (wagonnet) */
const f2_nw_wagonnet=(gh)=>`<path d="M-24 -34 L24 -34 L18 -11 L-18 -11 Z" class="${gh?"v-dash":"v-block"}"/>`+f2_nw_circ(-12,-6,6,gh?"v-dash":"v-wheel")+f2_nw_circ(12,-6,6,gh?"v-dash":"v-wheel");

/* N1 : somme des forces et accélération (caisse ou chariot) ; o.q = "a" ou "m" (grandeur cherchée) */
function f2_nw_dyn(o){
  const yG=178, x=150, ch=o.obj==="chariot"; let s=ground(20,380,yG), G;
  if(ch){ s+=f2_nw_chariot(x,yG,1.25,false,true); G=[x-4,yG-46]; } else { s+=f2_nw_caisse(x,yG,116,80); G=[x,yG-40]; }
  s+=gSym(G[0],G[1])+L(G[0]+9,G[1],334,G[1],"v-f","f")+T(276,G[1]-9,o.Flab,"v-lab s","middle");
  const aq=o.q==="a"; s+=L(x-38,52,x+38,52,aq?"v-t":"v-n",aq?"c":"a")+T(x+46,57,o.alab,aq?"v-lab c":"v-lab a");
  s+=T(x,ch?104:86,o.mlab,o.q==="m"?"v-lab c":"v-lab","middle");
  return svg(200,s,ch?"Chariot chargé soumis à une somme de forces horizontale":"Caisse soumise à une somme de forces horizontale");
}
/* N1 : principe d'inertie, positions successives à intervalles de temps égaux */
function f2_nw_inertie(o){
  const tl=["t0","t0 + Δt","t0 + 2Δt"], cap="positions à intervalles de temps égaux Δt"; let s="", h=214;
  if(o.k==="route"){ const yG=170, xs=[58,168,278]; s+=ground(16,384,yG)+T(16,22,cap,"v-cap");
    xs.forEach((x,i)=>{ s+=f2_nw_car(x,yG,0.62,i<2)+L(x-24,92,x+20,92,"v-n","a")+T(x+26,97,"v","v-lab a")+T(x,64,tl[i],"v-cap","middle"); });
    s+=T(320,140,"ΣF = ?","v-lab c")+T(200,198,"route horizontale, en ligne droite","v-cap","middle"); }
  else if(o.k==="drone"){ const yD=122, xs=[62,180,298]; s+=ground(16,384,196)+T(16,22,cap,"v-cap");
    xs.forEach((x,i)=>{ s+=f2_nw_drone(x,yD,0.62,i<2)+L(x-22,92,x+22,92,"v-n","a")+T(x+28,97,"v","v-lab a")+T(x,66,tl[i],"v-cap","middle"); });
    s+=L(20,yD+20,380,yD+20,"v-dash")+T(298,168,"ΣF = ?","v-lab c","middle")+T(20,yD+36,"altitude constante","v-cap"); }
  else if(o.k==="ascenseur"){ h=268; const ys=[176,116,56];
    s+=L(160,12,160,234)+L(240,12,240,234)+f2_nw_rect(150,8,100,8,"v-box")+ground(140,260,234)+L(200,16,200,ys[2],"v-thin");
    ys.forEach((y,i)=>{ const g=i<2, yc=y+22; s+=f2_nw_rect(170,y,60,44,g?"v-dash":"v-body",3)+(g?"":L(200,y+6,200,y+38,"v-thin"))
      +L(256,yc+18,256,yc-18,"v-n","a")+T(264,yc+5,"v","v-lab a")+T(150,yc+4,tl[i],"v-cap","end"); });
    s+=T(296,82,"ΣF = ?","v-lab c")+T(200,262,cap,"v-cap","middle"); }
  else { const A=[24,92], B=[376,196], ang=Math.atan2(B[1]-A[1],B[0]-A[0]), u=[Math.cos(ang),Math.sin(ang)], nn=[Math.sin(ang),-Math.cos(ang)];
    s+=`<polygon points="${A[0]},${A[1]} ${B[0]},${B[1]} ${A[0]},${B[1]}" class="v-body"/>`+ground(10,390,B[1])+T(200,226,cap,"v-cap","middle");
    [0.2,0.48,0.76].forEach((f,i)=>{ const P=[A[0]+f*(B[0]-A[0]),A[1]+f*(B[1]-A[1])], q=(a,b)=>[P[0]+a*u[0]+b*nn[0],P[1]+a*u[1]+b*nn[1]];
      s+=`<g transform="translate(${f2_nw_n(P[0])} ${f2_nw_n(P[1])}) rotate(${deg(ang).toFixed(2)})">${f2_nw_wagonnet(i<2)}</g>`;
      const a0=q(-20,44), a1=q(22,44), lb=q(30,50), tp=q(0,68); s+=L(a0[0],a0[1],a1[0],a1[1],"v-n","a")+T(lb[0],lb[1]+4,"v","v-lab a")+T(tp[0],tp[1]+4,tl[i],"v-cap","middle");
      if(i===2){ const z=q(0,90); s+=T(z[0],z[1]+4,"ΣF = ?","v-lab c","middle"); } });
    h=236; }
  return svg(h,s,"Positions successives du système à intervalles de temps égaux, avec sa vitesse");
}
/* N1 : quatre flèches candidates pour ΣF, à côté d'un véhicule dont on donne v et a */
function f2_nw_sensF(o){
  const yG=180, x=118; let s=ground(16,232,yG);
  s+=o.veh==="robot"?f2_nw_sumo(x,yG,2):f2_nw_car(x,yG,1.1);
  s+=L(82,44,150,44,"v-f","f")+T(158,49,"v","v-lab")+T(16,30,"sens du mouvement :","v-cap");
  const d=o.frein?-1:1, a0=o.frein?150:82; s+=L(a0,84,a0+d*68,84,"v-n","a")+T(158,89,"a","v-lab a")+T(16,70,"accélération :","v-cap");
  const Q=[314,104], D={av:[1,0],ar:[-1,0],haut:[0,-1],bas:[0,1]};
  o.order.forEach((k,i)=>{ const v=D[k]; s+=L(Q[0]+5*v[0],Q[1]+5*v[1],Q[0]+46*v[0],Q[1]+46*v[1],"v-vec","k")+numLab(Q[0]+62*v[0],Q[1]+62*v[1],String(i+1)); });
  s+=`<circle cx="${Q[0]}" cy="${Q[1]}" r="3" class="v-pt"/>`+T(Q[0],202,"flèches proposées pour ΣF","v-cap","middle");
  return svg(212,s,"Véhicule dont on connaît le sens du mouvement et l'accélération, et quatre flèches proposées pour la somme des forces");
}
/* N1 : deux objets de masses différentes lâchés ensemble */
function f2_nw_chute2(o){
  const yG=222; let s=ground(16,384,yG)+f2_nw_rect(24,40,76,yG-40,"v-body");
  for(let y=58;y<yG-34;y+=42) s+=f2_nw_rect(36,y,18,24,"v-box")+f2_nw_rect(70,y,18,24,"v-box");
  s+=L(100,46,300,46)+L(150,46,150,57,"v-thin")+L(286,46,286,51,"v-thin");
  s+=f2_nw_circ(150,62,5,"v-block")+f2_nw_circ(286,66,15,"v-block")+T(162,67,o.m1lab,"v-lab s")+T(308,71,o.m2lab,"v-lab s");
  s+=L(150,72,150,yG-4,"v-dash")+L(286,86,286,yG-4,"v-dash")+T(158,156,"a1 = ?","v-lab c")+T(294,156,"a2 = ?","v-lab c");
  s+=T(390,22,"lâchés en même temps, sans vitesse initiale","v-cap","end");
  return svg(236,s,"Deux objets de masses différentes lâchés en même temps de la même hauteur");
}
/* N1 : définition du newton, chariot de 1 kg poussé par 1 N, vitesse en fonction du temps */
function f2_nw_unite(){
  const yG=146; let s=ground(12,188,yG)+f2_nw_chariot(80,yG,1,false,true)+T(77,yG-31,"1 kg","v-lab s","middle");
  s+=L(106,yG-36,172,yG-36,"v-f","f")+T(140,yG-46,"ΣF = 1 N","v-lab s","middle");
  s+=T(100,yG+34,"sa vitesse augmente","v-cap","middle")+T(100,yG+48,"de 1 m/s chaque seconde","v-cap","middle");
  const X0=232, Y0=196, sx=46, sy=44;
  for(let k=1;k<=3;k++) s+=L(X0+k*sx,Y0,X0+k*sx,Y0-3*sy,"v-grid")+L(X0,Y0-k*sy,X0+3*sx,Y0-k*sy,"v-grid")+T(X0+k*sx,Y0+16,String(k),"v-lab s","middle")+T(X0-6,Y0-k*sy+4,String(k),"v-lab s","end");
  s+=L(X0,Y0,X0+3*sx+18,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-3*sy-18,"v-ink","k")+T(X0-6,Y0+16,"0","v-lab s","end");
  s+=L(X0,Y0,X0+3*sx,Y0-3*sy,"v-curve");
  for(let k=1;k<=3;k++) s+=`<circle cx="${X0+k*sx}" cy="${Y0-k*sy}" r="4.5" class="v-dot"/>`;
  s+=T(X0+8,Y0-3*sy-10,"v (m/s)","v-cap")+T(390,Y0+34,"t (s)","v-cap","end");
  return svg(236,s,"Chariot de 1 kg poussé par une force de 1 N et graphe de sa vitesse en fonction du temps");
}
/* N1 : chariot qui accélère à partir de v0 */
function f2_nw_mrua(o){
  const yG=168; let s=ground(16,384,yG)+f2_nw_chariot(84,yG,1,false,true)+f2_nw_chariot(304,yG,1,true,true);
  s+=L(60,82,116,82,"v-n","a")+T(88,70,o.v0lab,"v-lab a","middle")+L(272,82,350,82,"v-t","c")+T(311,70,"v = ?","v-lab c","middle");
  s+=L(150,124,222,124,"v-f","f")+T(186,114,o.alab,"v-lab s","middle")+T(186,144,o.tlab,"v-cap","middle");
  s+=T(84,yG+28,"début de la phase","v-cap","middle")+T(304,yG+28,"fin de la phase","v-cap","middle");
  return svg(yG+38,s,"Chariot qui accélère uniformément pendant une durée donnée");
}
/* N1 : poids d'un objet posé au sol */
function f2_nw_poids(o){
  const yG=180, x=170; let s=ground(20,380,yG), G, top;
  if(o.obj==="drone"){ s+=f2_nw_drone(x,yG-27,1.6); G=[x,yG-27]; top=yG-50; }
  else if(o.obj==="aspi"){ s+=f2_nw_aspi(x,yG,1.8); G=[x,yG-22]; top=yG-46; }
  else if(o.obj==="trott"){ s+=f2_nw_trott(x,yG,1.75); G=[x+2,yG-28]; top=yG-122; }
  else if(o.obj==="colis"){ s+=f2_nw_colis(x,yG,96,76); G=[x,yG-38]; top=yG-76; }
  else { s+=f2_nw_scooter(x,yG,1.55); G=[x-6,yG-44]; top=yG-102; }
  s+=gSym(G[0],G[1])+L(G[0],G[1]+8,G[0],G[1]+66,"v-t","c")+T(G[0]+10,G[1]+64,"P = ?","v-lab c")+T(x,top-12,o.mlab,"v-lab","middle");
  return svg(232,s,"Objet posé au sol, de centre de gravité G");
}
/* N1 : trois repères possibles pour étudier un véhicule */
function f2_nw_referentiel(o){
  const yG=190, x=250; let s=ground(16,384,yG), P1, W;
  if(o.veh==="velo"){ s+=f2_nw_velo(x,yG,1.8); P1=[x-21.6,yG-82.8]; W=[x+54,yG-28.8,28.8]; }
  else if(o.veh==="robot"){ s+=f2_nw_livreur(x,yG,1.9); P1=[x-24,yG-91.2]; W=[x+39.9,yG-15.2,15.2]; }
  else if(o.veh==="train"){ s+=L(120,yG-1,384,yG-1,"v-thin")+f2_nw_wagon(x,yG-2,1.3); P1=[x-14,yG-69.6]; W=[x+67.6,yG-9.8,7.8]; }
  else { s+=f2_nw_car(x,yG,1.5); P1=[x-6,yG-93]; W=[x+42,yG-18,18]; }
  const ax=(O,len,la,lb)=>L(O[0],O[1],O[0]+len,O[1],"v-ink","k")+L(O[0],O[1],O[0],O[1]-len,"v-ink","k")+T(O[0]+len-4,O[1]-9,la,"v-lab s","start")+T(O[0]+9,O[1]-len+6,lb,"v-lab s","start");
  s+=ax([40,yG],52,"x0","y0")+T(40,yG+28,"repère lié au sol","v-cap");
  s+=pt(P1[0],P1[1],"",0,0)+ax(P1,32,"x1","y1")+T(x,P1[1]-50,"repère lié au véhicule","v-cap","middle");
  const r=W[2]-1.5, c=Math.cos(rad(30))*r, sn=Math.sin(rad(30))*r;
  s+=f2_nw_circ(W[0],W[1],W[2],"v-box")+L(W[0]-c,W[1]+sn,W[0]+c,W[1]-sn,"v-ink")+L(W[0]-sn,W[1]-c,W[0]+sn,W[1]+c,"v-ink")+f2_nw_circ(W[0],W[1],2.2,"v-pt")+T(W[0],yG+28,"repère lié à une roue","v-cap","middle");
  s+=L(24,62,100,62,"v-f","f")+T(16,46,"sens du mouvement","v-cap");
  return svg(228,s,"Véhicule en mouvement et trois repères : lié au sol, lié au véhicule, lié à une roue");
}
/* N2 : chute libre, positions à intervalles de temps égaux */
function f2_nw_chutelibre(o){
  const yG=232, x=146, y0=58, y4=178; let s=ground(16,384,yG)+f2_nw_rect(20,48,70,yG-48,"v-body")+f2_nw_rect(20,40,112,8,"v-box");
  for(let y=70;y<yG-34;y+=44) s+=f2_nw_rect(32,y,18,24,"v-box")+f2_nw_rect(60,y,18,24,"v-box");
  for(let i=0;i<5;i++){ const y=y0+(y4-y0)*i*i/16; s+=f2_nw_circ(x,y,7,i===4?"v-block":"v-dash"); }
  s+=T(x+14,y0+5,"t = 0 : v = 0","v-lab s")+T(x+14,y4+5,o.tlab,"v-lab s")+L(x,y4+10,x,y4+46,"v-t","c")+T(x-8,y4+42,"v = ?","v-lab c","end");
  s+=L(266,y0,304,y0,"v-dash")+L(240,y4,304,y4,"v-dash")+f2_nw_vc(298,y0,y4,"hauteur = ?","start");
  s+=T(390,22,"positions à intervalles de temps égaux","v-cap","end");
  return svg(246,s,"Objet lâché sans vitesse initiale d'un balcon, positions successives pendant la chute");
}
/* N2 : véhicule électrique de 0 à V km/h */
function f2_nw_zero100(o){
  const yG=164; let s=ground(16,384,yG)+f2_nw_car(86,yG,1)+f2_nw_car(300,yG,1,true);
  s+=`<path d="M86 ${yG-40} L80 ${yG-28} L86 ${yG-28} L82 ${yG-18} L92 ${yG-32} L86 ${yG-32} L90 ${yG-40} Z" class="v-box"/>`;
  s+=T(86,80,"t = 0 : v = 0","v-lab s","middle")+T(300,80,`t = ${o.t} s : v = ${o.V} km/h`,"v-lab s","middle");
  s+=L(152,128,236,128,"v-t","c")+T(194,118,"a = ?","v-lab c","middle")+T(194,yG+28,"ligne droite","v-cap","middle");
  return svg(yG+38,s,"Voiture électrique qui passe de l'arrêt à une vitesse donnée");
}
/* N2 : drone au décollage */
function f2_nw_dronedecol(o){
  const yG=228, C=[200,140]; let s=ground(80,320,yG)+f2_nw_rect(150,yG-6,100,6,"v-box",2);
  s+=f2_nw_drone(C[0],C[1],1.4)+gSym(C[0],C[1]);
  s+=L(C[0],C[1]-22,C[0],C[1]-96,"v-t","c")+T(C[0]+10,C[1]-84,"F = ?","v-lab c")+T(C[0]+10,C[1]-68,"poussée des hélices","v-cap");
  s+=L(C[0],C[1]+8,C[0],C[1]+70,"v-f","f")+T(C[0]+10,C[1]+66,"P","v-lab")+T(296,C[1]+36,o.mlab,"v-lab s");
  s+=L(52,C[1]-6,52,C[1]-62,"v-n","a")+T(60,C[1]-48,o.alab,"v-lab a");
  return svg(244,s,"Drone qui décolle verticalement en accélérant");
}
/* N2 : distance de freinage */
function f2_nw_freinage(o){
  const yG=158; let s=ground(16,384,yG)+f2_nw_car(80,yG,1)+f2_nw_car(300,yG,1,true);
  s+=L(52,60,122,60,"v-n","a")+T(87,48,o.vlab,"v-lab a","middle")+L(112,84,48,84,"v-f","f")+T(120,89,o.alab,"v-lab s")+T(300,60,"arrêt : v = 0","v-cap","middle");
  s+=L(132,yG+4,132,yG+40,"v-dash")+L(352,yG+4,352,yG+40,"v-dash")+cote(132,352,yG+36,"distance de freinage = ?");
  return svg(yG+46,s,"Voiture qui freine jusqu'à l'arrêt");
}
/* N2 : balle lancée verticalement vers le haut */
function f2_nw_lancervert(o){
  const yG=232, O=[200,186], S=[200,44]; let s=ground(60,340,yG)+f2_nw_rect(178,yG-14,44,14,"v-box",2)+f2_nw_rect(192,O[1]+8,16,yG-14-O[1]-8,"v-body",2);
  s+=L(S[0],O[1]-12,S[0],S[1],"v-dash")+pt(S[0],S[1],"",0,0)+T(S[0]+10,S[1]+4,"sommet S","v-lab s");
  s+=f2_nw_circ(O[0],O[1],7,"v-block")+L(O[0],O[1]-10,O[0],O[1]-62,"v-n","a")+T(O[0]+10,O[1]-40,o.v0lab,"v-lab a")+T(O[0]+14,O[1]+8,"O","v-lab s");
  s+=L(150,S[1],192,S[1],"v-dash")+L(150,O[1],190,O[1],"v-dash")+f2_nw_vc(156,S[1],O[1],"h = ?","end")+T(230,yG-4,"lance-balle","v-cap");
  return svg(246,s,"Balle lancée verticalement vers le haut depuis le point O");
}
/* N2 / N3 : véhicule dans un virage, vu de dessus */
function f2_nw_virage(o){
  const O=[60,236], Rc=150, w=40, ang=45, a=rad(ang), c=Math.cos(a), sn=Math.sin(a), C=[O[0]+Rc*c,O[1]-Rc*sn], t=[sn,c], r=[c,-sn];
  const arc=(R,cl)=>`<path d="M${O[0]} ${O[1]-R} A${R} ${R} 0 0 1 ${O[0]+R} ${O[1]}" class="${cl}"/>`;
  let s=arc(Rc-w/2,"v-ink")+arc(Rc+w/2,"v-ink")+arc(Rc,"v-dash");
  const rot=deg(Math.atan2(t[1],t[0])).toFixed(2), nav=o.veh==="navette";
  s+=`<g transform="translate(${f2_nw_n(C[0])} ${f2_nw_n(C[1])}) rotate(${rot})">`+(nav
    ?f2_nw_rect(-26,-13,52,26,"v-body",9)+f2_nw_rect(-21,-9,42,18,"v-box",5)+L(-10,-9,-10,9,"v-thin")+L(4,-9,4,9,"v-thin")
    :[-13,13].map(u=>f2_nw_rect(u-5,-13.5,10,4,"v-block",1)+f2_nw_rect(u-5,9.5,10,4,"v-block",1)).join("")+f2_nw_rect(-22,-11,44,22,"v-body",6)+f2_nw_rect(5,-8,8,16,"v-box",2)+f2_nw_rect(-15,-8,6,16,"v-box",2))+`</g>`;
  const v0=[C[0]+30*t[0],C[1]+30*t[1]], v1=[C[0]+88*t[0],C[1]+88*t[1]]; s+=L(v0[0],v0[1],v1[0],v1[1],"v-n","a")+T(v1[0]+8,v1[1]+6,o.vlab,o.vq?"v-lab c":"v-lab a");
  const r0=[O[0]+5*c,O[1]-5*sn], r1=[C[0]-20*r[0],C[1]-20*r[1]];
  s+=`<line x1="${f2_nw_n(r0[0])}" y1="${f2_nw_n(r0[1])}" x2="${f2_nw_n(r1[0])}" y2="${f2_nw_n(r1[1])}" class="v-cote" marker-end="url(#m-d)"/>`;
  const m=[(r0[0]+r1[0])/2,(r0[1]+r1[1])/2]; s+=T(m[0]-8,m[1]-6,o.Rlab,"v-lab s","end");
  s+=pt(O[0],O[1],"",0,0)+T(O[0]+8,O[1]-8,"O","v-lab s")+T(O[0]+20,O[1]+16,"centre du virage","v-cap");
  if(o.alab){ const q=[C[0]-36*t[0]+42*r[0],C[1]-36*t[1]+42*r[1]]; s+=T(q[0],q[1],o.alab,"v-lab c","middle"); }
  if(o.cap) s+=T(392,22,o.cap,"v-cap","end");
  return svg(262,s,`${nav?"Navette":"Voiture"} dans un virage circulaire, vue de dessus`);
}
/* N2 : véhicule qui part de l'arrêt */
function f2_nw_depart(o){
  const yG=154, xs=[60,192,322], it=o.swap?2:1, iv=o.swap?1:2; let s=ground(16,384,yG)+f2_nw_car(xs[0],yG,0.72)+f2_nw_car(xs[1],yG,0.72,true)+f2_nw_car(xs[2],yG,0.72,true);
  s+=L(28,46,92,46,"v-f","f")+T(100,51,o.alab,"v-lab s")+T(xs[0],86,"t = 0 : v = 0","v-lab s","middle")+T(xs[it],86,o.tlab,"v-lab s","middle")+T(xs[iv],86,o.vlab,"v-lab s","middle")+T(xs[iv],70,"t = ?","v-lab c","middle");
  s+=L(xs[0],yG+4,xs[0],yG+40,"v-dash")+L(xs[it],yG+4,xs[it],yG+40,"v-dash")+cote(xs[0],xs[it],yG+36,"x = ?")+T(200,yG+62,"positions non à l'échelle","v-cap","middle");
  return svg(yG+70,s,"Véhicule qui part de l'arrêt avec une accélération constante");
}
/* N3 : véhicule léger, force motrice et efforts résistants, exigence de temps */
function f2_nw_exigence(o){
  const yG=184, x=196; let s=ground(16,384,yG)+f2_nw_kart(x,yG,1.25);
  s+=rbox(40,10,320,28,[o.req],"v-box");
  s+=L(x+72,yG-22,x+150,yG-22,"v-f","f")+T(x+110,yG-32,o.Fmlab,"v-lab s","middle")+L(x-72,yG-22,x-150,yG-22,"v-f","f")+T(x-110,yG-32,o.frlab,"v-lab s","middle");
  s+=T(x+70,yG-84,o.mlab,"v-lab s")+L(x-36,64,x+36,64,"v-t","c")+T(x+44,69,"a = ?","v-lab c");
  return svg(200,s,"Véhicule léger électrique : force motrice et efforts résistants sur sol horizontal");
}
/* N3 : véhicule autonome, distance d'arrêt ; o.mode "D" (phases) ou "obst" (obstacle) */
function f2_nw_arret(o){
  const yG=138; let s=ground(16,384,yG)+f2_nw_car(62,yG,0.8);
  for(let k=1;k<=3;k++){ const r=8+k*7; s+=`<path d="M${f2_nw_n(104+r*0.6)} ${f2_nw_n(yG-30-r*0.8)} A${r} ${r} 0 0 1 ${f2_nw_n(104+r*0.6)} ${f2_nw_n(yG-30+r*0.8)}" class="v-thin"/>`; }
  s+=L(28,56,94,56,"v-n","a")+T(61,46,o.vlab,"v-lab a","middle");
  if(o.mode==="obst"){ const xo=350; s+=`<path d="M${xo-14} ${yG} L${xo} ${yG-40} L${xo+14} ${yG} Z" class="v-boxq"/>`+L(xo-9,yG-14,xo+9,yG-14,"v-thin")+T(xo,yG-50,"obstacle","v-cap","middle");
    s+=L(104,yG+4,104,yG+40,"v-dash")+L(xo,yG+4,xo,yG+40,"v-dash")+cote(104,xo,yG+36,o.Dolab)+T(200,yG+62,"figure non à l'échelle","v-cap","middle"); }
  else { const x1=210, x2=362; s+=f2_nw_car(x2-33,yG,0.8,true)+T(x2-33,64,"arrêt","v-cap","middle");
    s+=L(104,yG+4,104,yG+82,"v-dash")+L(x1,yG+4,x1,yG+40,"v-dash")+L(x2,yG+4,x2,yG+82,"v-dash");
    s+=cote(104,x1,yG+36,"réaction : ?")+cote(x1,x2,yG+36,"freinage : ?")+T(157,yG+52,o.trlab,"v-cap","middle")+T(286,yG+52,o.alab,"v-cap","middle");
    s+=cote(104,x2,yG+78,"distance d'arrêt D = ?")+T(200,yG+102,"figure non à l'échelle","v-cap","middle"); }
  return svg(o.mode==="obst"?yG+70:yG+110,s,"Véhicule autonome qui détecte un obstacle et freine");
}
/* N3 : colis largué par un drone en vol stationnaire */
function f2_nw_largage(o){
  const yG=232, x=150, yP=86; let s=ground(16,384,yG)+f2_nw_drone(x,48,1.1)+f2_nw_colis(x,yP+11,26,20);
  s+=T(x-20,yP+6,"v0 = 0","v-lab s","end")+L(x,yP+14,x,yG-4,"v-dash");
  s+=L(x+16,yP,310,yP,"v-dash")+f2_nw_vc(304,yP,yG,o.hlab,"start");
  s+=T(x+10,yG-12,o.vlab,o.vq?"v-lab c":"v-lab s")+(o.lim?T(x+10,yG-30,o.lim,"v-cap"):"");
  return svg(246,s,"Drone en vol stationnaire qui largue un colis sans vitesse initiale");
}
/* N3 : allure de la trajectoire d'une balle lancée par un élève (non à l'échelle) */
function f2_nw_equations(o){
  const O=[74,214], L0=[74,172], S=[214,60], k=(L0[1]-S[1])/((L0[0]-S[0])**2), xg=S[0]+Math.sqrt((O[1]-S[1])/k);
  let s=L(16,O[1],388,O[1],"v-ink")+L(O[0],O[1]+6,O[0],22,"v-ink","k")+L(O[0],O[1],386,O[1],"v-ink","k")+T(O[0]+8,30,"z (m)","v-cap")+T(386,O[1]+18,"x (m)","v-cap","end")+T(O[0]-6,O[1]+18,"O","v-lab s","end");
  s+=f2_nw_circ(40,128,8,"v-block")+L(40,136,40,178)+L(40,178,30,O[1])+L(40,178,50,O[1])+L(40,146,O[0]-6,L0[1]+2)+L(40,146,26,166);
  const p=[]; for(let i=0;i<=60;i++){ const x=L0[0]+(xg-L0[0])*i/60; p.push(`${f2_nw_n(x)},${f2_nw_n(S[1]+k*(x-S[0])**2)}`); }
  s+=`<polyline points="${p.join(" ")}" class="v-dash"/>`+f2_nw_circ(L0[0],L0[1],6,"v-block");
  s+=L(O[0]-6,L0[1],O[0]+6,L0[1],"v-ink")+T(O[0]+12,L0[1]+20,o.z0lab,"v-lab s");
  s+=L(O[0],S[1],S[0],S[1],"v-dash")+L(S[0],S[1],S[0],O[1],"v-dash")+pt(S[0],S[1],"",0,0)+T(S[0]+8,S[1]-8,"S : t_S = ?","v-lab c")+T(O[0]+8,S[1]-8,"z max = ?","v-lab c");
  s+=T(392,O[1]+36,"allure de la trajectoire (non à l'échelle)","v-cap","end");
  return svg(256,s,"Trajectoire d'une balle lancée par un élève, de sommet S");
}

/* =====================================================================
   phy-newton : 2e loi de Newton, inertie, chute libre, lancers, MRUA
   ===================================================================== */
const N1=[
/* a = ΣF / m */
()=>{ const m=rnd([2,5,12,25,80]), Fv=rnd([10,24,60,160]), a=Fv/m;
  return {fig:f2_nw_dyn({obj:"caisse",q:"a",mlab:`m = ${m} kg`,Flab:`ΣF = ${Fv} N`,alab:"a = ?"}),q:`Un solide de ${m} kg est soumis à une somme de forces de ${Fv} N. Calcule son accélération.`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
    expl:`2e loi de Newton : ${F("ΣF = m·a")}, donc a = ΣF / m = ${Fv} / ${m} = ${FR(a,"m/s²")}.`}; },
/* principe d'inertie */
()=>{ const [S,k]=rnd([["Un véhicule roule sur une route horizontale","route"],["Un drone se déplace à altitude constante","drone"],["Une cabine d'ascenseur monte","ascenseur"],["Un wagonnet descend une rampe","rampe"]]);
  const m=mc("Elle est nulle",["Elle est égale au poids","Elle est dans le sens du mouvement","Elle est égale à la force motrice"]);
  return {fig:f2_nw_inertie({k}),q:`${S} en ligne droite à vitesse constante. Que vaut la somme des forces qui s'exercent sur ce système ?`,type:"ch",...m,
    expl:`Vitesse constante en ligne droite : a = 0, donc ${F("ΣF = m·a = 0")} (principe d'inertie). Les forces se compensent.`}; },
/* ΣF et a colinéaires et de même sens : choisir la flèche sur la figure */
()=>{ const frein=Math.random()<0.65, veh=rnd(["voiture","robot"]), order=shuffle(["av","ar","haut","bas"]), k=order.indexOf(frein?"ar":"av");
  return {fig:f2_nw_sensF({veh,frein,order}),q:`${veh==="robot"?"Le robot sumo de la classe":"Une voiture"} roule en ligne droite vers la droite et ${frein?"freine":"accélère"}. La figure donne le sens du mouvement et le vecteur accélération a. Quelle flèche peut représenter le vecteur somme des forces ΣF qui s'exercent sur ${veh==="robot"?"lui":"elle"} ?`,type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:k,grid:true,
    expl:`2e loi de Newton : ${F("ΣF = m·a")} avec m > 0, donc ΣF a toujours la même direction et le même sens que l'accélération : c'est la flèche ${k+1}. ${frein?"Ici le véhicule avance mais freine : ΣF est dirigée vers l'arrière. C'est l'accélération, pas la vitesse, qui a le sens de ΣF.":"Ici le véhicule accélère : ΣF est dirigée vers l'avant, comme a."}`}; },
/* chute libre : a indépendante de la masse */
()=>{ const m1=rnd([20,50,100]), m2=rnd([2,5,7]);
  const m=mc("Elles sont égales : a = g pour les deux",["Le boulet a la plus grande accélération","La bille a la plus grande accélération","Elles dépendent de la hauteur de chute"]);
  return {fig:f2_nw_chute2({m1lab:`m1 = ${m1} g`,m2lab:`m2 = ${m2} kg`}),q:`Une bille de ${m1} g et un boulet de ${m2} kg sont lâchés en même temps sans vitesse initiale ; les frottements de l'air sont négligés. Compare leurs accélérations.`,type:"ch",...m,
    expl:`Chute libre : seul le poids agit. ${F("m·a = m·g")}, donc a = g = 9,81 m/s² vers le bas, quelle que soit la masse. Les deux objets touchent le sol en même temps.`}; },
/* unité du newton */
()=>{ const m=mc("kg·m/s²",["kg·m/s","kg·m²/s²","kg/(m·s²)"]);
  return {fig:f2_nw_unite(),ctx:"Sur la figure, la somme des forces qui s'exercent sur un chariot de 1 kg vaut 1 N : sa vitesse augmente de 1 m/s chaque seconde.",q:"La relation ΣF = m·a permet d'exprimer le newton avec les unités de base du SI. Quelle écriture est correcte ?",type:"ch",...m,grid:true,
    expl:`a s'exprime en (m/s) par seconde, soit m/s² : [m·a] = kg × m/s², donc ${F("1 N = 1 kg·m/s²")}. kg·m/s est l'unité d'une quantité de mouvement, kg·m²/s² celle d'une énergie (le joule).`}; },
/* MRUA : v = v0 + a·t */
()=>{ const v0=rnd([1,2,3,5]), a=rnd([0.4,0.5,0.8,1.2]), t=rnd([2,4,5,6]), v=v0+a*t;
  return {fig:f2_nw_mrua({v0lab:`v0 = ${v0} m/s`,alab:`a = ${nf(a,1)} m/s²`,tlab:`pendant ${t} s`}),q:`Un chariot roule en ligne droite à ${v0} m/s, puis accélère uniformément à ${nf(a,1)} m/s² pendant ${t} s. Calcule sa vitesse à la fin de cette phase.`,type:"num",ans:v,tolR:0.02,unit:"m/s",
    expl:`Mouvement rectiligne uniformément accéléré : ${F("v = v0 + a·t")} = ${v0} + ${nf(a,1)} × ${t} = ${FR(v,"m/s")}.`}; },
/* nature du mouvement lue sur v(t) */
()=>{ const k=rnd(["acc","cst","dec"]), v0=k==="acc"?rnd([1,2]):rnd([4,5,6]), v1=k==="acc"?rnd([5,6,7]):k==="cst"?v0:rnd([0,1]);
  const nat={acc:"Rectiligne uniformément accéléré",cst:"Rectiligne uniforme",dec:"Rectiligne uniformément ralenti"};
  const ex={acc:"v(t) est une droite croissante : la vitesse augmente régulièrement, l'accélération est constante et dans le sens du mouvement.",
    cst:"v(t) est une droite horizontale : la vitesse est constante, a = 0 et ΣF = 0 (principe d'inertie).",
    dec:"v(t) est une droite décroissante : la vitesse diminue régulièrement, l'accélération est constante et opposée au mouvement."};
  const m=mc(nat[k],[...Object.keys(nat).filter(x=>x!==k).map(x=>nat[x]),"Le robot est immobile"]);
  return {fig:fx_phy_vt({pts:[[0,v0],[8,v1]],tmax:8,ts:1,vmax:8,vs:1}),q:"Le graphe donne la vitesse d'un robot qui se déplace en ligne droite. Quelle est la nature de son mouvement ?",type:"ch",...m,
    expl:`${ex[k]} Mouvement ${F(nat[k].toLowerCase())}.`}; },
/* poids */
()=>{ const o=rnd([["d'un drone",1.2,"drone"],["d'un robot aspirateur",3.4,"aspi"],["d'une trottinette",12,"trott"],["d'un colis",25,"colis"],["d'un scooter",95,"scooter"]]), P=o[1]*g;
  return {fig:f2_nw_poids({obj:o[2],mlab:`m = ${nf(o[1],1)} kg`}),q:`Calcule le poids ${o[0]} de masse ${nf(o[1],1)} kg (g = 9,81 N/kg).`,type:"num",ans:P,tolR:0.02,unit:"N",
    expl:`${F("P = m·g")} = ${nf(o[1],1)} × 9,81 = ${FR(P,"N")}. Le poids est vertical, vers le bas, appliqué au centre de gravité.`}; },
/* accélération centripète : choisir la flèche */
()=>{ const order=shuffle(["fw","bw","in","out"]), ang=rnd([35,90,145,215,270,320]), k=order.indexOf("in");
  return {fig:fx_phy_circ({ang,order}),q:"Le point M parcourt le cercle de centre O avec une vitesse de valeur constante (mouvement circulaire uniforme). Quelle flèche donne la direction et le sens de son accélération ?",type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:k,grid:true,
    expl:`La valeur de la vitesse est constante mais sa direction change : l'accélération n'est pas nulle. Elle est ${F("centripète")} (dirigée de M vers O), de valeur a = v²/R : c'est la flèche ${k+1}. La vitesse, elle, est tangente au cercle.`}; },
/* masse : calcul inverse */
()=>{ const Fv=rnd([30,45,60,90,120]), a=rnd([0.5,1.5,2,2.5]), m=Fv/a;
  return {fig:f2_nw_dyn({obj:"chariot",q:"m",mlab:"m = ?",Flab:`ΣF = ${Fv} N`,alab:`a = ${nf(a,1)} m/s²`}),q:`Une somme de forces de ${Fv} N communique à un chariot une accélération de ${nf(a,1)} m/s². Quelle est la masse du chariot ?`,type:"num",ans:m,tolR:0.02,unit:"kg",
    expl:`${F("ΣF = m·a")}, donc m = ΣF / a = ${Fv} / ${nf(a,1)} = ${FR(m,"kg")}.`}; },
/* plan incliné : choisir la relation */
()=>{ const th=rnd([15,20,25,30]);
  const m=mc("a = g·sin θ",["a = g·cos θ","a = g·tan θ","a = g"]);
  return {fig:fx_phy_plan({th}),q:"Un palet glisse sans frottement sur un plan incliné d'un angle θ. Quelle expression donne son accélération le long du plan ?",type:"ch",...m,grid:true,
    expl:`Sans frottement, R est perpendiculaire au plan. On projette m·a = P + R sur l'axe du plan : seule la composante du poids m·g·sin θ agit, donc ${F("a = g·sin θ")}. g·cos θ correspond à la projection sur la normale.`}; },
/* référentiel galiléen */
()=>{ const [sys,veh]=rnd([["une voiture","voiture"],["un vélo à assistance","velo"],["un robot de livraison","robot"],["un train","train"]]);
  const m=mc("Le référentiel terrestre, supposé galiléen",["Le référentiel lié au véhicule lui-même","Un référentiel lié à une roue du véhicule","Aucun : la 2e loi de Newton s'applique sans référentiel"]);
  return {fig:f2_nw_referentiel({veh}),q:`Pour appliquer la 2e loi de Newton à ${sys} pendant un trajet de quelques minutes, dans quel référentiel se place-t-on ?`,type:"ch",...m,
    expl:`La 2e loi de Newton ne s'applique que dans un référentiel galiléen. Pour un mouvement court à la surface de la Terre, ${F("le référentiel terrestre est supposé galiléen")}. Le véhicule accélère et la roue tourne : leurs référentiels ne sont pas galiléens.`}; },
/* principe d'inertie : efforts résistants */
()=>{ const Fm=rnd([18,35,48,120,260]), sys=rnd(["robot","chariot filoguidé","fauteuil roulant électrique"]);
  return {fig:fx_phy_forces(),q:`Un ${sys} avance en ligne droite à vitesse constante sur un sol horizontal. Sa force motrice vaut ${Fm} N. Que vaut la résultante des efforts résistants ?`,type:"num",ans:Fm,tolR:0.02,unit:"N",
    expl:`Vitesse constante en ligne droite : ${F("ΣF = 0")} (principe d'inertie). Sur l'axe du mouvement : F_m − F_r = 0, donc F_r = ${FR(Fm,"N")}. Verticalement, P et R se compensent.`}; }
];

const N2=[
/* plan incliné : a = g·sin θ */
()=>{ const th=rnd([10,15,20,30,35]), a=g*Math.sin(rad(th));
  return {fig:fx_phy_plan({th,val:th}),ctx:"Mobile glissant sans frottement sur un plan incliné. g = 9,81 m/s².",q:`Calcule son accélération le long du plan (θ = ${th}°).`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
    expl:`La réaction est normale au plan (pas de frottement). Projection de m·a = P + R sur la pente : ${F("a = g·sin θ")} = 9,81 × sin ${th}° = ${FR(a,"m/s²")}.`}; },
/* chute libre : v puis z */
()=>{ const t=rnd([0.5,0.8,1,1.5,2]), v=g*t, z=0.5*g*t*t, fig=f2_nw_chutelibre({tlab:`t = ${nf(t,1)} s`});
  return [{fig,q:`Un objet est lâché sans vitesse initiale (chute libre). Calcule sa vitesse après ${nf(t,1)} s.`,type:"num",ans:v,tolR:0.02,unit:"m/s",expl:`a = g constante et v0 = 0 : ${F("v = g·t")} = 9,81 × ${nf(t,1)} = ${FR(v,"m/s")}.`},
    {fig,q:`Même chute : quelle hauteur l'objet a-t-il parcourue pendant ces ${nf(t,1)} s ?`,type:"num",ans:z,tolR:0.02,unit:"m",expl:`${F("z = ½·g·t²")} = 0,5 × 9,81 × ${nf(t,1)}² = ${FR(z,"m")}.`}]; },
/* accélération lue sur v(t) */
()=>{ const v0=rnd([0,1,2]), t1=rnd([2,3,4,5]), dv=rnd([3,4,6]), v1=v0+dv, a=dv/t1;
  return {fig:fx_phy_vt({pts:[[0,v0],[t1,v1],[10,v1]],tmax:10,ts:1,vmax:10,vs:1}),q:"Le graphe donne la vitesse d'un chariot en ligne droite. Calcule son accélération pendant la phase de démarrage.",type:"num",ans:a,tolR:0.02,unit:"m/s²",
    expl:`Sur v(t), l'accélération est la pente de la droite : ${F("a = Δv / Δt")} = (${v1} − ${v0}) / (${t1} − 0) = ${FR(a,"m/s²")}.`}; },
/* 0 à V km/h */
()=>{ const V=rnd([50,80,100]), t=rnd([6.5,8,9.5,12]), a=V/3.6/t;
  return {fig:f2_nw_zero100({V,t:nf(t,1)}),q:`Une voiture électrique passe de 0 à ${V} km/h en ${nf(t,1)} s en ligne droite. Calcule son accélération moyenne.`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
    expl:`v = ${V} / 3,6 = ${nf(V/3.6,2)} m/s ; ${F("a = Δv / Δt")} = ${nf(V/3.6,2)} / ${nf(t,1)} = ${FR(a,"m/s²")}.`}; },
/* drone : poussée au décollage */
()=>{ const mg=rnd([800,1200,1500,2400]), a=rnd([1,1.5,2,3]), m=mg/1000, Fp=m*(g+a);
  return {fig:f2_nw_dronedecol({mlab:`m = ${nf(mg,0)} g`,alab:`a = ${nf(a,1)} m/s²`}),q:`Un drone de ${nf(mg,0)} g décolle verticalement avec une accélération de ${nf(a,1)} m/s² (frottements de l'air négligés). Calcule la poussée totale des hélices.`,type:"num",ans:Fp,tolR:0.02,unit:"N",
    expl:`m = ${nf(m,2)} kg. Axe vertical orienté vers le haut : F − m·g = m·a, donc ${F("F = m·(g + a)")} = ${nf(m,2)} × (9,81 + ${nf(a,1)}) = ${FR(Fp,"N")}.`}; },
/* lancer horizontal : équations horaires */
()=>{ const h=rnd([0.8,1,1.25]);
  const m=mc("x(t) = v0·t et z(t) = h − ½·g·t²",["x(t) = v0·t − ½·g·t² et z(t) = h","x(t) = ½·g·t² et z(t) = h − v0·t","x(t) = v0·t et z(t) = h + ½·g·t²"]);
  return {fig:sChute({h}),ctx:"Origine au sol, à la verticale du point de départ ; axe x horizontal, axe z vertical vers le haut. Frottements négligés.",q:"La bille quitte la table horizontalement à la vitesse v0. Quelles sont ses équations horaires ?",type:"ch",...m,
    expl:`Seul le poids agit : a_x = 0 et a_z = −g. Horizontalement, mouvement uniforme : ${F("x(t) = v0·t")} ; verticalement, chute depuis h sans vitesse initiale verticale : ${F("z(t) = h − ½·g·t²")}.`}; },
/* distance de freinage */
()=>{ const V=rnd([30,50,70,90]), d=rnd([4,5,6,7]), v=V/3.6, D=v*v/(2*d);
  return {fig:f2_nw_freinage({vlab:`v0 = ${V} km/h`,alab:`décélération : ${d} m/s²`}),q:`Un véhicule roule à ${V} km/h et freine en ligne droite avec une décélération constante de ${d} m/s². Calcule sa distance de freinage.`,type:"num",ans:D,tolR:0.02,unit:"m",
    expl:`v0 = ${V} / 3,6 = ${nf(v,2)} m/s. MRUA jusqu'à l'arrêt : ${F("v0² = 2·a·d")}, donc d = v0² / (2a) = ${nf(v,2)}² / (2 × ${d}) = ${FR(D,"m")}.`}; },
/* lancer vertical : hauteur max */
()=>{ const v0=rnd([5,8,10,12,15]), h=v0*v0/(2*g);
  return {fig:f2_nw_lancervert({v0lab:`v0 = ${v0} m/s`}),q:`Une balle est lancée verticalement vers le haut à ${v0} m/s (frottements négligés). Calcule la hauteur maximale atteinte au-dessus du point de lancement.`,type:"num",ans:h,tolR:0.02,unit:"m",
    expl:`Au sommet v = 0. La décélération vaut g : ${F("h = v0² / (2g)")} = ${v0}² / (2 × 9,81) = ${FR(h,"m")}.`}; },
/* réaction normale du plan incliné */
()=>{ const m=rnd([2,5,8,12]), th=rnd([15,20,30,40]), R=m*g*Math.cos(rad(th));
  return {fig:fx_phy_plan({th,val:th,axes:true}),q:`Un colis de ${m} kg glisse sans frottement sur un plan incliné de ${th}°. Calcule la valeur de la réaction du plan sur le colis.`,type:"num",ans:R,tolR:0.02,unit:"N",
    expl:`Pas de mouvement selon la normale y : a_y = 0, donc R − m·g·cos θ = 0 et ${F("R = m·g·cos θ")} = ${m} × 9,81 × cos ${th}° = ${FR(R,"N")}.`}; },
/* force motrice avec efforts résistants */
()=>{ const m=rnd([200,460,1200]), a=rnd([0.5,1,1.5]), fr=rnd([50,120,200]), Fm=m*a+fr;
  return {fig:fx_phy_forces(),q:`Un véhicule de ${nf(m,0)} kg accélère à ${nf(a,1)} m/s² en ligne droite sur un sol horizontal. Les efforts résistants valent ${fr} N. Calcule la force motrice nécessaire.`,type:"num",ans:Fm,tolR:0.02,unit:"N",
    expl:`Projection de ΣF = m·a sur l'axe du mouvement : ${F("F_m − F_r = m·a")}, donc F_m = ${nf(m,0)} × ${nf(a,1)} + ${fr} = ${FR(Fm,"N")}.`}; },
/* virage : a = v²/R */
()=>{ const R=rnd([30,50,80,120]), V=rnd([36,50,72]), v=V/3.6, a=v*v/R;
  return {fig:f2_nw_virage({veh:"voiture",Rlab:`R = ${R} m`,vlab:`v = ${V} km/h`,alab:"a = ?"}),q:`Une voiture aborde un virage de rayon ${R} m à la vitesse constante de ${V} km/h. Calcule la valeur de son accélération.`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
    expl:`Mouvement circulaire uniforme : l'accélération est centripète, ${F("a = v² / R")}. v = ${V} / 3,6 = ${nf(v,2)} m/s, donc a = ${nf(v,2)}² / ${R} = ${FR(a,"m/s²")}.`}; },
/* départ arrêté : distance puis durée */
()=>{ let a,t,v; do{ a=rnd([0.5,1.2,2,3]); t=rnd([2,3,4,5]); v=rnd([5,8,10]); }while(Math.abs(v/a-t)<0.5);
  const x=0.5*a*t*t, t2=v/a, fig=f2_nw_depart({alab:`a = ${nf(a,1)} m/s²`,tlab:`t = ${t} s`,vlab:`v = ${v} m/s`,swap:t2<t});
  return [{fig,q:`Un véhicule part à l'arrêt avec une accélération constante a = ${nf(a,1)} m/s². Calcule la distance parcourue après ${t} s.`,type:"num",ans:x,tolR:0.02,unit:"m",expl:`${F("x(t) = ½·a·t²")} = 0,5 × ${nf(a,1)} × ${t}² = ${FR(x,"m")}.`},
    {fig,q:`Même mouvement : au bout de combien de temps atteint-il ${v} m/s ?`,type:"num",ans:t2,tolR:0.02,unit:"s",expl:`${F("v = a·t")}, donc t = v / a = ${v} / ${nf(a,1)} = ${FR(t2,"s")}.`}]; },
/* trapèze de vitesse : signe de ΣF */
()=>{ const t1=rnd([2,3]), t2=t1+rnd([3,4,5]), t3=t2+rnd([2,3]), v=rnd([1.2,1.5,2,2.5]);
  const k=rnd([0,1,2]), what=["dans le sens du mouvement","nulle","opposée au mouvement"][k];
  const ch=[`De 0 à ${t1} s`,`De ${t1} à ${t2} s`,`De ${t2} à ${t3} s`];
  return {fig:sTrap({v,t1,t2,t3}),q:`Le graphe donne la vitesse d'un chariot en ligne droite. Pendant quelle phase la somme des forces qui s'exercent sur lui est-elle ${what} ?`,type:"ch",ch,ok:k,
    expl:`ΣF = m·a et a est la pente de v(t). De 0 à ${t1} s, la vitesse augmente : ΣF est dans le sens du mouvement. De ${t1} à ${t2} s, v est constante : ΣF = 0. De ${t2} à ${t3} s, v diminue : ΣF est opposée au mouvement. Réponse : ${F(ch[k])}.`}; }
];

const N3=[
/* lancer horizontal : durée, portée, bac */
()=>{ const h=rnd([0.8,1,1.25,1.5]), v0=rnd([1.5,2,2.5,3]), t=Math.sqrt(2*h/g), x=v0*t;
  let xa,xb,k,w; do{ k=rnd([0,1,2]); w=rnd([0.15,0.2,0.25]);
    if(k===0){ xa=Math.round((x-w*rnd([0.3,0.5,0.7]))*100)/100; xb=Math.round((xa+w)*100)/100; }
    else if(k===1){ xa=Math.round(x*rnd([1.08,1.12,1.15])*100)/100; xb=Math.round((xa+w)*100)/100; }
    else { xb=Math.round(x*rnd([0.85,0.88,0.92])*100)/100; xa=Math.round((xb-w)*100)/100; }
  }while(xa<=0.05||(k===0&&(!far(x,xa,0.03)||!far(x,xb,0.03)))||(k===1&&!far(x,xa,0.05))||(k===2&&!far(x,xb,0.05)));
  const fig=sChute({h}), ctx=`La bille quitte la table avec une vitesse horizontale v0 = ${nf(v0,1)} m/s. Frottements de l'air négligés.`;
  const res=["Oui, elle tombe dans le bac","Non, elle tombe avant le bac","Non, elle tombe au-delà du bac"];
  return [{fig,ctx,q:"Calcule la durée de sa chute jusqu'au sol.",type:"num",ans:t,tolR:0.02,unit:"s",expl:`Verticalement, c'est une chute libre sans vitesse initiale verticale : h = ½·g·t², donc ${F("t = √(2h/g)")} = √(2 × ${nf(h,2)} / 9,81) = ${FR(t,"s")}. v0 n'intervient pas.`},
    {fig,ctx,q:"À quelle distance horizontale du point de départ touche-t-elle le sol ?",type:"num",ans:x,tolR:0.02,unit:"m",expl:`Horizontalement, mouvement uniforme : ${F("x = v0·t")} = ${nf(v0,1)} × ${nf(t,4)} = ${FR(x,"m")}.`},
    {fig,ctx,q:`Un bac de réception s'étend de ${nfd(xa,2)} m à ${nfd(xb,2)} m (distances horizontales comptées depuis le point de départ). La bille tombe-t-elle dans le bac ?`,type:"ch",ch:res,ok:k,expl:`x = ${nfd(x,2)} m. ${k===0?`${nfd(xa,2)} < ${nfd(x,2)} < ${nfd(xb,2)} : `:k===1?`${nfd(x,2)} < ${nfd(xa,2)} : `:`${nfd(x,2)} > ${nfd(xb,2)} : `}${F(res[k])}.`}]; },
/* lancer oblique : hauteur max et portée */
()=>{ const v0=rnd([6,8,10,12,15]), al=rnd([30,40,45,50,60]), a=rad(al), vz=v0*Math.sin(a), H=vz*vz/(2*g), D=v0*v0*Math.sin(2*a)/g, ts=vz/g;
  const fig=fx_phy_tir({v0,al}), ctx=`Balle lancée depuis le sol à v0 = ${v0} m/s, avec un angle α = ${al}° au-dessus de l'horizontale. Frottements négligés. Équations horaires : x(t) = v0·cos α·t ; z(t) = v0·sin α·t − ½·g·t².`;
  return [{fig,ctx,q:"Calcule la hauteur maximale atteinte par la balle.",type:"num",ans:H,tolR:0.02,unit:"m",expl:`Au sommet, v_z = v0·sin α − g·t = 0, donc t_S = ${nf(vz,3)} / 9,81 = ${nf(ts,3)} s. ${F("h_max = (v0·sin α)² / (2g)")} = ${nf(vz,3)}² / 19,62 = ${FR(H,"m")}.`},
    {fig,ctx,q:"Calcule la portée du lancer (distance horizontale au retour au sol).",type:"num",ans:D,tolR:0.02,unit:"m",expl:`La balle retombe à t = 2·t_S = ${nf(2*ts,3)} s. x = v0·cos α × 2·t_S, soit ${F("D = v0²·sin(2α) / g")} = ${v0}² × sin ${2*al}° / 9,81 = ${FR(D,"m")}.`}]; },
/* sommet d'un lancer : vitesse et accélération (pièges) */
()=>{ const v0=rnd([8,10,12,15]), al=rnd([30,35,55,60]), a=rad(al), vx=v0*Math.cos(a), vz=v0*Math.sin(a);
  const fig=fx_phy_tir({v0,al}), ctx=`Balle lancée depuis le sol à v0 = ${v0} m/s, avec un angle α = ${al}° au-dessus de l'horizontale. Frottements négligés.`;
  const m1=mcu(`${nf(vx,2)} m/s, horizontale`,["0 m/s",`${nf(v0,2)} m/s, horizontale`,`${nf(vz,2)} m/s, horizontale`]);
  const m2=mc("g = 9,81 m/s², verticale vers le bas",["Nulle, puisque la balle cesse de monter","g, horizontale dans le sens du mouvement","Elle dépend de v0 et de α"]);
  return [{fig,ctx,q:"Que vaut la vitesse de la balle au sommet S de sa trajectoire ?",type:"ch",...m1,expl:`Horizontalement a_x = 0 : v_x = v0·cos α reste constante. Au sommet, seule v_z s'annule : ${F("v_S = v0·cos α")} = ${v0} × cos ${al}° = ${nf(vx,2)} m/s. Piège : la vitesse n'est pas nulle au sommet.`},
    {fig,ctx,q:"Et son accélération au sommet S ?",type:"ch",...m2,expl:`Seul le poids agit pendant tout le vol : ${F("a = g")}, verticale vers le bas, y compris au sommet.`}]; },
/* décélération lue sur v(t), puis force de freinage */
()=>{ const v1=rnd([6,8,10]), t1=rnd([2,3,4]), dt=rnd([2,4,5]), t2=t1+dt, m=rnd([120,150,200,250]), fr=rnd([40,60,80]), a=v1/dt, Ff=m*a-fr;
  const fig=fx_phy_vt({pts:[[0,v1],[t1,v1],[t2,0],[10,0]],tmax:10,ts:1,vmax:10,vs:1});
  return [{fig,q:"Le graphe donne la vitesse d'un scooter électrique en ligne droite. Calcule la valeur de sa décélération pendant le freinage.",type:"num",ans:a,tolR:0.02,unit:"m/s²",expl:`Pente de v(t) entre ${t1} s et ${t2} s : (0 − ${v1}) / (${t2} − ${t1}) = −${nf(a,2)} m/s². Valeur de la décélération : ${FR(a,"m/s²")}.`},
    {fig,ctx:`Masse du scooter avec son pilote : ${m} kg. Efforts résistants (air, roulement) supposés constants : ${fr} N.`,q:"Calcule la force que doivent exercer les freins pendant cette phase.",type:"num",ans:Ff,tolR:0.02,unit:"N",expl:`Axe dans le sens du mouvement : −F_frein − F_r = m·a avec a = −${nf(a,2)} m/s². ${F("F_frein = m·|a| − F_r")} = ${m} × ${nf(a,2)} − ${fr} = ${FR(Ff,"N")}. Les efforts résistants aident au freinage.`}]; },
/* montée : force motrice, puis accélération sur le plat */
()=>{ const m=rnd([40,60,80]), al=rnd([5,8,10,12]), a=rnd([0.3,0.5,0.8]), fr=rnd([15,20,30]), Px=m*g*Math.sin(rad(al)), Fm=m*a+Px+fr, a2=(Fm-fr)/m;
  const fig=fx_phy_plan({th:al,val:al,sym:"α",F:"F_m",Fr:"F_r"});
  return [{fig,q:`Un robot de ${m} kg démarre en montée sur une pente α = ${al}° avec une accélération de ${nf(a,1)} m/s². Les efforts résistants, parallèles à la pente, valent ${fr} N. Calcule la force motrice.`,type:"num",ans:Fm,tolR:0.02,unit:"N",expl:`Axe x le long de la pente, vers le haut : ${F("F_m − m·g·sin α − F_r = m·a")}. F_m = ${nf(m*a,1)} + ${nf(Px,1)} + ${fr} = ${FR(Fm,"N")}.`},
    {fig,q:`Avec la même force motrice (${nf(Fm,1)} N) et les mêmes efforts résistants, quelle serait son accélération sur un sol horizontal ?`,type:"num",ans:a2,tolR:0.02,unit:"m/s²",expl:`Sur le plat, le poids n'a plus de composante selon le mouvement : a = (F_m − F_r) / m = (${nf(Fm,1)} − ${fr}) / ${m} = ${FR(a2,"m/s²")}.`}]; },
/* exigence de temps d'accélération */
()=>{ let m,Fm,fr,V,a,t,tx; do{ m=rnd([90,120,150]); Fm=rnd([150,200,250]); fr=rnd([30,40,50]); V=rnd([20,25,30]); a=(Fm-fr)/m; t=V/3.6/a; tx=Math.round(t*rnd([0.8,0.88,1.12,1.25])); }while(tx<2||!far(t,tx,0.05));
  const ctx=`Exigence : « atteindre ${V} km/h en moins de ${tx} s depuis l'arrêt ». Masse ${m} kg, force motrice constante ${Fm} N, efforts résistants constants ${fr} N, sol horizontal.`;
  const fig=f2_nw_exigence({req:`Exigence : atteindre ${V} km/h en moins de ${tx} s`,mlab:`m = ${m} kg`,Fmlab:`F_m = ${Fm} N`,frlab:`F_r = ${fr} N`});
  return [{fig,ctx,q:"Calcule l'accélération du véhicule.",type:"num",ans:a,tolR:0.02,unit:"m/s²",expl:`${F("F_m − F_r = m·a")}, donc a = (${Fm} − ${fr}) / ${m} = ${FR(a,"m/s²")}.`},
    {fig,ctx,q:`Calcule la durée nécessaire pour atteindre ${V} km/h.`,type:"num",ans:t,tolR:0.02,unit:"s",expl:`v = ${V} / 3,6 = ${nf(V/3.6,3)} m/s ; ${F("t = v / a")} = ${nf(V/3.6,3)} / ${nf(a,4)} = ${FR(t,"s")}.`},
    {fig,ctx,q:"L'exigence est-elle satisfaite ?",type:"ch",ch:OUINON,ok:t<tx?0:1,expl:`${nf(t,1)} s ${t<tx?"<":">"} ${tx} s : ${t<tx?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* v0 doublée : pièges du lancer horizontal */
()=>{ const h=rnd([0.8,1,1.25]), fig=sChute({h}), ctx="Une bille quitte la table horizontalement à la vitesse v0. Frottements négligés.";
  const m1=mc("Elle ne change pas",["Elle double","Elle est divisée par 2","Elle est multipliée par 4"]);
  const m2=mc("Elle double",["Elle ne change pas","Elle est multipliée par 4","Elle est divisée par 2"]);
  return [{fig,ctx,q:"On double v0 sans changer la table. Que devient la durée de la chute ?",type:"ch",...m1,expl:`Verticalement, c'est une chute libre sans vitesse initiale verticale : ${F("t = √(2h/g)")} ne dépend pas de v0. La durée ne change pas.`},
    {fig,ctx,q:"Et la distance horizontale parcourue jusqu'au sol ?",type:"ch",...m2,expl:`Horizontalement, le mouvement est uniforme : ${F("x = v0·t")}. t ne change pas et v0 double : la distance double.`}]; },
/* virage : vitesse maximale pour le confort */
()=>{ let am,R,v,V,lim; do{ am=rnd([1.5,2,2.5,3]); R=rnd([40,60,90,150]); v=Math.sqrt(am*R); V=v*3.6; lim=rnd([30,40,50,60,70,80,90]); }while(!far(V,lim,0.05));
  const cap=`confort : a ≤ ${nf(am,1)} m/s²`;
  return [{fig:f2_nw_virage({veh:"navette",Rlab:`R = ${R} m`,vlab:"v max = ?",vq:true,alab:"",cap}),q:`Pour le confort des passagers d'une navette autonome, l'accélération centripète ne doit pas dépasser ${nf(am,1)} m/s². Quelle vitesse maximale, en km/h, peut-elle avoir dans un virage de rayon ${R} m ?`,type:"num",ans:V,tolR:0.02,unit:"km/h",expl:`${F("a = v² / R")} ≤ a_max, donc v_max = √(a_max·R) = √(${nf(am,1)} × ${R}) = ${nf(v,2)} m/s, soit × 3,6 : ${FR(V,"km/h")}.`},
    {fig:f2_nw_virage({veh:"navette",Rlab:`R = ${R} m`,vlab:`v = ${lim} km/h`,alab:"a = ?",cap}),q:`La navette aborde ce virage (rayon ${R} m) à ${lim} km/h. Le critère de confort est-il respecté ?`,type:"ch",ch:OUINON,ok:lim<V?0:1,expl:`${lim} km/h ${lim<V?"<":">"} ${nf(V,1)} km/h : ${lim<V?`l'accélération centripète reste inférieure à ${nf(am,1)} m/s², le confort est respecté.`:`l'accélération centripète dépasse ${nf(am,1)} m/s², le confort n'est pas respecté.`}`}]; },
/* distance d'arrêt et obstacle */
()=>{ let V,tr,d,v,D,Do; do{ V=rnd([30,40,50]); tr=rnd([0.5,0.8,1]); d=rnd([5,6,7]); v=V/3.6; D=v*tr+v*v/(2*d); Do=Math.round(D*rnd([0.8,0.9,1.1,1.2])); }while(!far(D,Do,0.05));
  const ctx=`Un véhicule autonome roule à ${V} km/h. Temps de réaction du système de détection : ${nf(tr,1)} s. Décélération de freinage constante : ${d} m/s².`;
  return [{fig:f2_nw_arret({mode:"D",vlab:`v = ${V} km/h`,trlab:`t_r = ${nf(tr,1)} s`,alab:`décélération ${d} m/s²`}),ctx,q:"Calcule sa distance d'arrêt (réaction + freinage).",type:"num",ans:D,tolR:0.02,unit:"m",expl:`v = ${nf(v,2)} m/s. Pendant la réaction, mouvement uniforme : d1 = v·t_r = ${nf(v*tr,2)} m. Freinage : d2 = v² / (2a) = ${nf(v*v/(2*d),2)} m. ${F("D = v·t_r + v² / (2a)")} = ${FR(D,"m")}.`},
    {fig:f2_nw_arret({mode:"obst",vlab:`v = ${V} km/h`,Dolab:`obstacle à ${Do} m`}),ctx,q:`Un obstacle immobile est détecté à ${Do} m. Le véhicule s'arrête-t-il avant l'obstacle ?`,type:"ch",ch:OUINON,ok:D<Do?0:1,expl:`D = ${nf(D,1)} m ${D<Do?"<":">"} ${Do} m : ${D<Do?"il s'arrête avant l'obstacle.":"il ne s'arrête pas à temps : il faut réduire la vitesse ou le temps de réaction."}`}]; },
/* colis largué par un drone */
()=>{ let vl,h,H,vi; do{ vl=rnd([6,7,8,10]); h=vl*vl/(2*g); H=Math.round(h*rnd([0.7,0.8,1.2,1.35])*10)/10; vi=Math.sqrt(2*g*H); }while(!far(vi,vl,0.04));
  const ctx=`Un drone en vol stationnaire largue un colis sans vitesse initiale. Pour ne pas l'abîmer, le colis doit toucher le sol à ${vl} m/s au plus. Frottements de l'air négligés.`;
  return [{fig:f2_nw_largage({hlab:"h max = ?",vlab:`v ≤ ${vl} m/s au sol`}),ctx,q:"Calcule la hauteur maximale de largage.",type:"num",ans:h,tolR:0.02,unit:"m",expl:`Chute libre sans vitesse initiale : ${F("v² = 2·g·h")}, donc h_max = v² / (2g) = ${vl}² / 19,62 = ${FR(h,"m")}.`},
    {fig:f2_nw_largage({hlab:`H = ${nf(H,1)} m`,vlab:"v au sol = ?",vq:true,lim:`limite : ${vl} m/s`}),ctx,q:`À cause d'un obstacle, le drone doit larguer le colis depuis ${nf(H,1)} m. Le colis arrive-t-il intact ?`,type:"ch",ch:[`Oui : il touche le sol à moins de ${vl} m/s`,"Non : il touche le sol trop vite"],ok:vi<vl?0:1,
      expl:`${F("v = √(2·g·h)")} = √(2 × 9,81 × ${nf(H,1)}) = ${nf(vi,2)} m/s ${vi<vl?"<":">"} ${vl} m/s : ${vi<vl?"le colis arrive intact.":"le colis risque d'être abîmé."} On peut aussi comparer ${nf(H,1)} m à h_max = ${nf(h,2)} m.`}]; },
/* monte-charge : tension et phases */
()=>{ const m=rnd([300,450,600,800]), a=rnd([0.5,0.8,1,1.2]), Tn=m*(g+a), fig=fx_phy_lift({lab:"cabine"});
  const ctx=`Un monte-charge de masse totale ${m} kg monte en trois phases : démarrage (a = ${nf(a,1)} m/s² vers le haut), vitesse constante, puis arrêt progressif.`;
  return [{fig,ctx,q:"Calcule la tension du câble pendant le démarrage.",type:"num",ans:Tn,tolR:0.02,unit:"N",expl:`Axe vertical vers le haut : ${F("T − m·g = m·a")}, donc T = m·(g + a) = ${m} × (9,81 + ${nf(a,1)}) = ${FR(Tn,"N")}.`},
    {fig,ctx,q:"Pendant quelle phase la tension du câble est-elle inférieure au poids ?",type:"ch",ch:["Le démarrage","La phase à vitesse constante","L'arrêt progressif"],ok:2,expl:`T − m·g = m·a. À vitesse constante, a = 0 et T = P. Pendant l'arrêt progressif en montée, l'accélération est dirigée vers le bas : ${F("T < P")}.`}]; },
/* équations horaires fournies : sommet */
()=>{ const vx=rnd([3,4,5,6]), vz=rnd([6,8,9,12]), z0=rnd([1.2,1.5,2]), ts=vz/g, zm=z0+vz*vz/(2*g);
  const ctx=`Les équations horaires d'une balle lancée par un élève sont (unités SI) : x(t) = ${vx}·t et z(t) = −4,905·t² + ${vz}·t + ${nf(z0,1)}.`, fig=f2_nw_equations({z0lab:`z0 = ${nf(z0,1)} m`});
  return [{fig,ctx,q:"À quel instant la balle atteint-elle le sommet de sa trajectoire ?",type:"num",ans:ts,tolR:0.02,unit:"s",expl:`v_z(t) = dz/dt = −9,81·t + ${vz}. Au sommet ${F("v_z = 0")}, donc t_S = ${vz} / 9,81 = ${FR(ts,"s")}.`},
    {fig,ctx,q:"Quelle est l'altitude maximale atteinte ?",type:"num",ans:zm,tolR:0.02,unit:"m",expl:`z(t_S) = −4,905 × ${nf(ts,3)}² + ${vz} × ${nf(ts,3)} + ${nf(z0,1)} = ${FR(zm,"m")} (c'est aussi z0 + v0z² / (2g)).`}]; }
];

POOLS["phy-newton"]={count:{1:4,2:4,3:3},1:N1,2:N2,3:N3};

/* ======================================================================
   v2 · 2e loi de Newton (phy-newton) : bilan des forces à lire sur un schéma, documents, conclusions rédigées.
   Les questions de cours sans calcul (somme des forces nulle, sens de l'accélération, unité, référentiel…) sont gardées au niveau 1.
   ====================================================================== */
{
const sb=(b,i)=>`${b}<sub>${i}</sub>`, G0=9.81, sat=b=>b?"est satisfaite":"n'est pas satisfaite", U=(x,u)=>F(`${S3(x)}${u?" "+u:""}`);
const tirer=(gen,ok)=>{ for(let i=0;i<2000;i++){ const v=gen(); if(ok(v)) return v; } throw new Error("tirage impossible"); };
const loin=(x,ref,r)=>Math.abs(x-ref)/Math.abs(ref)>=r;
const trou=(ok,wrong,m)=>{ const o=shuffle([...new Set([ok,...wrong])]); return {o,ok:o.indexOf(ok),m}; };
const dgs=(ans,l)=>l.filter((d,i)=>d.v>0&&Math.abs(d.v-ans)>0.03*Math.abs(ans)&&l.findIndex(e=>Math.abs(e.v-d.v)<=1e-9*Math.abs(d.v))===i);
const GTXT="On prend g = 9,81 N/kg.";
/* flèche de force avec sa pointe, dans une couleur du thème (accent, coulomb, ink-2) */
const fl=(x1,y1,x2,y2,c)=>{ const a=Math.atan2(y2-y1,x2-x1), h=10, bx=x2-h*Math.cos(a), by=y2-h*Math.sin(a), p=s=>`${(bx+s*4.5*Math.sin(a)).toFixed(1)},${(by-s*4.5*Math.cos(a)).toFixed(1)}`;
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" style="stroke:var(--${c});stroke-width:2.6;fill:none"/><polygon points="${x2.toFixed(1)},${y2.toFixed(1)} ${p(1)} ${p(-1)}" style="fill:var(--${c})"/>`; };
/* Schéma des forces sur un chariot, sur le plat ou sur une pente (dessin sans échelle).
   o.F, o.R, o.P, o.N : textes des étiquettes (rien = force non dessinée) ; o.pente : texte de l'angle ; o.mv : flèche « sens du mouvement » */
function d2Forces(o){
  const al=o.pente?14*Math.PI/180:0, O=[46,o.pente?176:150], u=[Math.cos(al),-Math.sin(al)], n=[-Math.sin(al),-Math.cos(al)], pt=(s,h)=>[O[0]+s*u[0]+h*n[0],O[1]+s*u[1]+h*n[1]], G=pt(168,30);
  let s=L(O[0],O[1],...pt(322,0),"v-ink");
  if(o.pente){ s+=L(O[0],O[1],O[0]+312,O[1],"v-dash")+`<path d="M${O[0]+70} ${O[1]} A70 70 0 0 0 ${(O[0]+70*u[0]).toFixed(1)} ${(O[1]+70*u[1]).toFixed(1)}" class="v-cote"/>`+T(O[0]+78,O[1]-6,o.pente,"v-lab s"); }
  s+=`<g transform="translate(${G[0].toFixed(1)},${G[1].toFixed(1)}) rotate(${(-al*180/Math.PI).toFixed(1)})"><rect x="-46" y="-18" width="92" height="36" rx="5" class="v-block"/><circle cx="-27" cy="20" r="10" class="v-wheel"/><circle cx="27" cy="20" r="10" class="v-wheel"/><circle cx="0" cy="0" r="2.6" class="v-pt"/></g>`+T(G[0]-8,G[1]-5,"G","v-cap","end");
  if(o.F){ const a=pt(216,30), b=pt(286,30); s+=fl(a[0],a[1],b[0],b[1],"accent")+T(a[0]+4,a[1]-12,o.F,"v-lab a","start"); }
  if(o.R){ const a=pt(120,30), b=pt(62,30); s+=fl(a[0],a[1],b[0],b[1],"coulomb")+T(a[0]-4,a[1]-12,o.R,"v-lab c","end"); }
  if(o.P){ s+=fl(G[0],G[1],G[0],G[1]+(o.pente?58:52),"ink-2")+T(G[0]+8,G[1]+(o.pente?56:50),o.P,"v-lab s"); }
  if(o.N){ const b=pt(168,92); s+=fl(G[0],G[1],b[0],b[1],"ink-2")+T(b[0]+8,b[1]+8,o.N,"v-lab s"); }
  if(o.mv){ const a=pt(140,o.pente?-16:-22), b=pt(210,o.pente?-16:-22); s+=L(a[0],a[1],b[0],b[1],"v-cote","d")+T(b[0]+6,b[1]+4,"sens du mouvement","v-cap"); }
  return svg(o.pente?210:196,s,o.label||"Schéma des forces sur le chariot");
}
/* Cabine suspendue à un câble : tension vers le haut, poids vers le bas */
function d2Cabine(o){
  let s=hatch(150,14,100)+L(200,14,200,70,"v-ink")+`<rect x="165" y="70" width="70" height="78" rx="4" class="v-block"/><circle cx="200" cy="109" r="2.6" class="v-pt"/>`+T(192,106,"G","v-cap","end");
  s+=fl(200,70,200,24,"accent")+T(210,40,o.T,"v-lab a")+fl(200,109,200,186,"ink-2")+T(210,182,o.P,"v-lab s");
  if(o.a) s+=fl(120,140,120,90,"coulomb")+T(112,118,o.a,"v-lab c","end");
  return svg(200,s,"Cabine suspendue à un câble : tension du câble vers le haut, poids vers le bas");
}
function hatch(x,y,w){ let s=L(x,y,x+w,y,"v-ink"); for(let k=6;k<w;k+=10) s+=L(x+k,y,x+k+7,y-8,"v-hatch"); return s; }
const figF=(n,titre,o)=>DOC(n,titre,d2Forces(o));
/* conclusion rédigée d'une étude, sur une exigence « au plus » : satisfaite si val ≤ lim */
const conclure=o=>{ const phm=o.ph.charAt(0).toLowerCase()+o.ph.slice(1), oui=o.val<=o.lim, mot=oui?"inférieur":"supérieur", V=`${S3(o.val)} ${o.u}`, Lm=`${nf(o.lim,3)} ${o.u}`, pg=oui?"plus petit":"plus grand";
  return {q:o.q,type:"red",don:o.don,
    ...mcw(`L'exigence ${o.exi} ${sat(oui)} : ${phm} ${V}, ${oui?"moins":"plus"} que la limite de ${Lm}.`,[
      [`L'exigence ${o.exi} ${sat(!oui)} : ${phm} ${V}, ${oui?"plus":"moins"} que la limite de ${Lm}.`,`compare les nombres : ${S3(o.val)} est ${pg} que ${nf(o.lim,3)}.`],
      [`L'exigence ${o.exi} ${sat(oui)}, car ${o.faux}.`,o.fauxW],
      [`On ne peut pas conclure : il manque une donnée.`,`les deux valeurs à comparer sont connues : ${V} (calculé) et ${Lm} (${o.ou}).`]]),
    elements:[{t:`Donne ${o.quoi} (environ ${V})`,p:1},{t:`Donne la valeur limite (${o.limTxt})`,p:1},{t:`Compare les deux valeurs`,p:1},{t:`Conclut que l'exigence ${o.exi} ${sat(oui)}`,p:2}],
    modele:`${o.ph} ${V}. C'est ${mot} ${o.aux||"à la limite de "+Lm} : l'exigence ${o.exi} ${sat(oui)}.`,
    iaPlus:`Résultat des questions précédentes : ${o.quoi} = ${V}. Valeur limite : ${o.limTxt}.`,
    expl:`${V} est ${mot} à ${Lm} : l'exigence ${o.exi} ${sat(oui)}.`,
    lire:o.lire,
    met:[`Une conclusion complète donne la valeur trouvée, la valeur limite, la comparaison, puis la réponse.`,`Valeur trouvée : ${F(V)}. Valeur limite : ${F(Lm)}.`,`${S3(o.val)} est ${pg} que ${nf(o.lim,3)} : l'exigence ${o.exi} ${sat(oui)}${oui?"":". "+o.remede}.`],
    piege:`Conclure sans citer les deux valeurs, ou comparer deux grandeurs qui n'ont pas la même unité.`,
    ret:`Conclure = la valeur trouvée, la valeur limite, la comparaison, la réponse.`}; };
const SYSN=[{n:"chariot de manutention",a:"Le chariot",le:"du chariot"},{n:"robot de livraison",a:"Le robot",le:"du robot"},{n:"fauteuil roulant électrique",a:"Le fauteuil",le:"du fauteuil"},{n:"kart électrique",a:"Le kart",le:"du kart"}];
const tirFR=()=>tirer(()=>{ const Fm=rnd([200,250,300,400,500,600,800]), R=rnd([40,50,60,80,100,120,150]), m=rnd([80,100,120,150,200,250,300,400]); return {Fm,R,m,a:(Fm-R)/m}; },o=>o.Fm-o.R>=0.25*o.Fm&&o.a>=0.3&&o.a<=3);

const N2N1=[
  /* n0 · somme des forces dans la direction du mouvement, lue sur le schéma */
  ()=>{ const {Fm,R}=tirFR(), s=rnd(SYSN), S=Fm-R, don=`schéma : F = ${Fm} N vers l'avant ; R = ${R} N vers l'arrière`;
    return {fig:figF(1,`forces exercées sur le ${s.n}, en ligne droite sur le plat`,{F:`F = ${Fm} N`,R:`R = ${R} N`,P:"P",N:"N",mv:1}),don,
      q:`Sur la figure 1, F est la force motrice et R la somme des résistances. Détermine la somme des forces dans la direction du mouvement.`,type:"num",ans:S,tolR:0.005,unit:"N",
      expl:`F et R sont de sens contraires : ${F(`ΣF = F − R = ${Fm} − ${R}`)} = ${U(S,"N")}.`,
      lire:`Figure 1 : F = ${Fm} N vers l'avant, R = ${R} N vers l'arrière. P et N sont verticales : elles se compensent.`,
      met:[`On choisit le sens du mouvement comme sens positif.`,`F est dans ce sens (on la compte +), R est dans l'autre sens (on la compte −).`,`${F(`ΣF = F − R = ${Fm} − ${R} = ${S} N`)}.`],
      piege:`Ajouter les deux valeurs : deux forces de sens contraires se retranchent.`,
      ret:`Sur un axe, une force dans le sens positif se compte +, une force dans l'autre sens se compte −.`,
      diag:dgs(S,[{v:Fm+R,m:`tu as ajouté les deux forces. Elles sont de sens contraires : on retranche R.`},{v:Fm,m:`tu as oublié les résistances R : elles s'opposent au mouvement.`},{v:R,m:`tu as donné R seule. La somme des forces vaut F − R.`}])}; },
  /* n1 · poids à partir de la masse lue dans les caractéristiques */
  ()=>{ const s=rnd(SYSN), mv=rnd([35,48,60,75,90,110]), ch=rnd([20,40,60,80,100,120]), m=mv+ch, P=m*G0;
    return {fig:DOC(1,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse à vide",`${mv} kg`],["Charge transportée",`${ch} kg`],["Vitesse maximale",`${rnd([6,8,10,12])} km/h`]]})),don:`masse à vide ${mv} kg ; charge ${ch} kg ; g = 9,81 N/kg`,
      q:`À l'aide de la figure 1, détermine le poids ${s.le} chargé. ${GTXT}`,type:"num",ans:P,tolR:0.005,unit:"N",
      expl:`${F(`m = ${mv} + ${ch} = ${m} kg`)} ; ${F("P = m·g")} = ${m} × 9,81 = ${U(P,"N")}.`,
      lire:`Figure 1 : masse à vide ${mv} kg et charge ${ch} kg. La vitesse ne sert pas ici.`,
      met:[`Masse totale : ${F(`m = ${mv} + ${ch} = ${m} kg`)}.`,`Le poids est une force, en newtons : ${F("P = m·g")}.`,`${F(`P = ${m} × 9,81 = ${S3(P)} N`)}.`],
      piege:`Donner la masse en kilogrammes : le poids est une force, en newtons.`,
      ret:`${F("P = m·g")} : m en kg, g en N/kg, P en N.`,
      diag:dgs(P,[{v:m,m:`tu as donné la masse, en kilogrammes. Le poids vaut m × g, en newtons.`},{v:mv*G0,m:`tu as oublié la charge transportée : le véhicule est chargé.`},{v:m/G0,m:`tu as divisé par g. Le poids vaut m × g.`},{v:m*10,m:`tu as pris g = 10 N/kg. L'énoncé demande 9,81 N/kg.`}])}; },
  /* n2 · le schéma des forces donne la nature du mouvement */
  ()=>{ const k=rnd([0,1,2]), s=rnd(SYSN), R=rnd([60,80,100,120,150]), Fm=k===0?R+rnd([60,100,150,200]):k===1?R-rnd([20,30,40]):R;
    const C=[{t:`${s.a} accélère : la somme des forces est dans le sens du mouvement.`,w:`F et R n'ont pas des valeurs qui donnent une somme vers l'avant : compare F et R.`},{t:`${s.a} ralentit : la somme des forces est opposée au mouvement.`,w:`R n'est pas plus grande que F sur ce schéma : compare les deux valeurs.`},{t:`${s.a} garde une vitesse constante : la somme des forces est nulle.`,w:`F et R n'ont pas la même valeur : la somme des forces n'est pas nulle.`},{t:`${s.a} s'arrête tout de suite : une résistance s'exerce sur lui.`,w:`une résistance ne stoppe pas un véhicule d'un coup : elle modifie sa vitesse peu à peu, selon la somme des forces.`}];
    return {fig:figF(1,`forces exercées sur le ${s.n}, qui roule en ligne droite sur le plat`,{F:`F = ${Fm} N`,R:`R = ${R} N`,P:"P",N:"N",mv:1}),don:`schéma : F = ${Fm} N vers l'avant ; R = ${R} N vers l'arrière`,
      q:`À l'aide de la figure 1, que peut-on dire du mouvement ${s.le} ? Justifie.`,type:"ch",...mcw(C[k].t,C.filter((x,i)=>i!==k).map(x=>[x.t,x.w])),
      expl:`${F(`ΣF = F − R = ${Fm} − ${R} = ${Fm-R} N`)} : la somme des forces est ${k===0?"dans le sens du mouvement, le véhicule accélère":k===1?"opposée au mouvement, le véhicule ralentit":"nulle, la vitesse ne change pas"}.`,
      lire:`Figure 1 : F = ${Fm} N vers l'avant, R = ${R} N vers l'arrière.`,
      met:[`Calcule la somme des forces dans la direction du mouvement : ${F(`ΣF = F − R = ${Fm-R} N`)}.`,`2e loi de Newton : ${F("ΣF = m·a")}. L'accélération a le sens de la somme des forces.`,k===0?`ΣF est dans le sens du mouvement : la vitesse augmente.`:k===1?`ΣF est opposée au mouvement : la vitesse diminue.`:`ΣF = 0 donc a = 0 : la vitesse reste constante.`],
      piege:`Croire qu'il faut une force vers l'avant pour avancer à vitesse constante : à vitesse constante, la somme des forces est nulle.`,
      ret:`${F("ΣF = m·a")} : somme nulle = vitesse constante ; somme vers l'avant = accélération ; somme vers l'arrière = ralentissement.`}; },
  /* n3 · somme des forces nécessaire : masse dans les caractéristiques, accélération dans l'exigence */
  ()=>{ const s=rnd(SYSN), a=rnd([0.5,0.8,1,1.2,1.5,2]), m=rnd([60,80,100,120,150,200]), S=m*a;
    return {fig:DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Démarrage",txt:`${s.a} doit démarrer avec une accélération de ${nf(a)} m/s².`}]}))+DOC(2,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Tension de la batterie",`${rnd([24,36,48])} V`]]})),
      don:`exigence 1.1 : accélération ${nf(a)} m/s² ; masse ${m} kg`,q:`À l'aide des figures 1 et 2, détermine la somme des forces nécessaire pour obtenir l'accélération exigée.`,type:"num",ans:S,tolR:0.005,unit:"N",
      expl:`${F("ΣF = m·a")} = ${m} × ${nf(a)} = ${U(S,"N")}.`,
      lire:`Figure 1, exigence 1.1 : ${nf(a)} m/s². Figure 2 : masse ${m} kg. La tension ne sert pas ici.`,
      met:[`2e loi de Newton : ${F("ΣF = m·a")}.`,`${F(`ΣF = ${m} × ${nf(a)} = ${S3(S)} N`)}.`],
      piege:`Diviser la masse par l'accélération, ou utiliser le poids à la place de la masse.`,
      ret:`${F("ΣF = m·a")} : m en kg, a en m/s², ΣF en N.`,
      diag:dgs(S,[{v:m/a,m:`tu as divisé la masse par l'accélération. La 2e loi de Newton donne ΣF = m × a.`},{v:m*G0,m:`tu as calculé le poids (m × g). La question demande la somme des forces qui donne l'accélération : m × a.`},{v:m*G0*a,m:`tu as utilisé le poids à la place de la masse. Dans ΣF = m·a, m est en kilogrammes.`}])}; },
  /* n4 · reconnaître une conclusion complète */
  ()=>{ const c=rnd([{d:"du diagramme des exigences d'un monte-charge",nom:"Sécurité du câble",ex:x=>`La tension du câble ne doit pas dépasser ${x} N.`,g:"Tension calculée au démarrage",u:"N",L:[5000,6000,8000,10000],ph:v=>`Au démarrage, la tension du câble vaut ${v} N`},
      {d:"du diagramme des exigences d'un robot de livraison",nom:"Motorisation",ex:x=>`La force motrice nécessaire ne doit pas dépasser ${x} N.`,g:"Force motrice calculée dans la pente",u:"N",L:[150,200,250,300],ph:v=>`Dans la pente, il faut une force motrice de ${v} N`},
      {d:"du diagramme des exigences d'une navette autonome",nom:"Freinage d'urgence",ex:x=>`La navette doit s'arrêter sur moins de ${x} m.`,g:"Distance de freinage calculée",u:"m",L:[6,8,10,12],ph:v=>`La navette s'arrête sur ${v} m`}]);
    const X=rnd(c.L), oui=Math.random()<.5, val=Number((X*(oui?rnd([.72,.8,.86]):rnd([1.14,1.22,1.3]))).toPrecision(3)), v=nf(val,3), x=nf(X,0), mot=oui?"inférieur":"supérieur";
    return {fig:DOC(1,`extrait ${c.d}`,d2Exig({reqs:[{id:"1.1",nom:c.nom,txt:c.ex(x)}]}))+DOC(2,"résultat de l'étude",d2Fiche({lignes:[[c.g,`${v} ${c.u}`]]})),
      q:`Quatre élèves concluent sur l'exigence 1.1. Quelle copie donne une conclusion complète et juste ?`,type:"ch",
      ...mcw(`« ${c.ph(v)}. C'est ${mot} à la limite de ${x} ${c.u} : l'exigence 1.1 ${sat(oui)}. »`,[
        [`« L'exigence 1.1 ${sat(oui)}. »`,`la réponse est juste, mais aucune valeur ne la justifie. À l'écrit, une conclusion sans nombres ne rapporte pas tous les points.`],
        [`« ${c.ph(v)} et l'exigence 1.1 fixe la limite à ${x} ${c.u}. »`,`les deux valeurs sont citées, mais la copie ne les compare pas et ne dit pas si l'exigence est satisfaite.`],
        [`« ${c.ph(v)}. C'est ${mot} à la limite de ${x} ${c.u} : l'exigence 1.1 ${sat(!oui)}. »`,`la comparaison est juste, mais la réponse la contredit : ${v} ${c.u} ${oui?"reste sous":"dépasse"} la limite de ${x} ${c.u}.`]]),
      don:`exigence 1.1 : ${X} ${c.u} au plus ; valeur calculée ${v} ${c.u}`,
      expl:`${v} ${c.u} est ${mot} à ${x} ${c.u} : l'exigence 1.1 ${sat(oui)}. La bonne copie donne les deux valeurs, les compare et répond.`,
      lire:`Figure 1, exigence 1.1 : ${x} ${c.u} au plus. Figure 2 : valeur calculée, ${v} ${c.u}.`,
      met:[`Une conclusion complète contient quatre choses : la valeur trouvée, la valeur exigée, la comparaison, la réponse.`,`Valeur trouvée : ${F(`${v} ${c.u}`)}. Valeur exigée : ${F(`${x} ${c.u}`)} au plus.`,`${v} est ${oui?"plus petit":"plus grand"} que ${x} : l'exigence 1.1 ${sat(oui)}.`],
      piege:`Répondre « oui » ou « non » sans les nombres : la réponse peut être juste, elle n'est pas justifiée.`,
      ret:`Conclure = la valeur trouvée, la valeur exigée, la comparaison, la réponse.`}; }
];

const N2N2=[
  /* m0 · sur le plat : somme des forces lue sur le schéma, puis accélération */
  ()=>{ const {Fm,R,m,a}=tirFR(), s=rnd(SYSN), S=Fm-R, don=`schéma : F = ${Fm} N vers l'avant ; R = ${R} N vers l'arrière ; masse ${m} kg`;
    const fig=figF(1,`forces exercées sur le ${s.n} au démarrage, sur le plat`,{F:`F = ${Fm} N`,R:`R = ${R} N`,P:"P",N:"N",mv:1})+DOC(2,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Diamètre des roues",`${rnd([200,250,300])} mm`]]}));
    return [{fig,don,q:`Sur la figure 1, F est la force motrice et R la somme des résistances. Détermine la somme des forces ΣF dans la direction du mouvement.`,nom:"ΣF",type:"num",ans:S,tolR:0.005,unit:"N",
        expl:`${F(`ΣF = F − R = ${Fm} − ${R}`)} = ${U(S,"N")}.`,
        lire:`Figure 1 : F = ${Fm} N vers l'avant, R = ${R} N vers l'arrière. P et N sont verticales : elles se compensent.`,
        met:[`On choisit le sens du mouvement comme sens positif : F se compte +, R se compte −.`,`${F(`ΣF = F − R = ${Fm} − ${R} = ${S} N`)}.`],
        piege:`Ajouter les deux valeurs : deux forces de sens contraires se retranchent.`,
        ret:`Sur un axe, une force dans le sens positif se compte +, une force dans l'autre sens se compte −.`,
        diag:dgs(S,[{v:Fm+R,m:`tu as ajouté les deux forces. Elles sont de sens contraires : on retranche R.`},{v:Fm,m:`tu as oublié les résistances R : elles s'opposent au mouvement.`}])},
      {q:`À l'aide de la figure 2, déduis-en l'accélération a ${s.le}.`,nom:"a",type:"num",ans:a,tolR:0.01,unit:"m/s²",don,
        expl:`${F(`a = ${FRAC("ΣF","m")}`)} = ${FRAC(S,m)} = ${U(a,"m/s²")}.`,
        lire:`Figure 2 : masse en charge ${m} kg. Question précédente : ${F(`ΣF = ${S} N`)}.`,
        met:[`2e loi de Newton : ${F("ΣF = m·a")}, donc ${F(`a = ${FRAC("ΣF","m")}`)}.`,`${F(`a = ${FRAC(S,m)} = ${S3(a)} m/s²`)}.`],
        piege:`Diviser la force motrice seule par la masse : c'est la somme des forces qui donne l'accélération.`,
        ret:`${F(`a = ${FRAC("ΣF","m")}`)} : ΣF en N, m en kg, a en m/s².`,
        diag:dgs(a,[{v:Fm/m,m:`tu as divisé la force motrice seule par la masse. C'est la somme des forces (F − R) qui donne l'accélération.`},{v:S*m,m:`tu as multiplié par la masse. On isole a : on divise la somme des forces par la masse.`},{v:m/S,m:`tu as divisé la masse par la somme des forces. C'est l'inverse.`},{v:S/(m*G0),m:`tu as divisé par le poids. Dans ΣF = m·a, m est la masse, en kilogrammes.`}])}]; },
  /* m1 · accélération exigée : somme des forces, force motrice nécessaire, puis conclusion à compléter sur le moteur */
  ()=>{ const o=tirer(()=>{ const a=rnd([0.5,0.8,1,1.2,1.5,2]), m=rnd([60,80,100,120,150,200]), R=rnd([20,30,40,50,60,80]), S=m*a, Fn=S+R, Fx=rnd([80,100,120,150,200,250,300,400,500]); return {a,m,R,S,Fn,Fx}; },o=>loin(o.Fn,o.Fx,0.1)&&o.Fn<1.8*o.Fx&&o.Fn>o.Fx/1.8);
    const {a,m,R,S,Fn,Fx}=o, s=rnd(SYSN), oui=Fn<=Fx;
    const fig=DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Démarrage",txt:`${s.a} doit démarrer avec une accélération de ${nf(a)} m/s².`}]}))+
      figF(2,`forces exercées sur le ${s.n} au démarrage, sur le plat`,{F:"F = ?",R:`R = ${R} N`,P:"P",N:"N",mv:1})+
      DOC(3,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Force motrice maximale aux roues",`${Fx} N`]]}));
    const don=`exigence 1.1 : accélération ${nf(a)} m/s² ; masse ${m} kg ; schéma : R = ${R} N vers l'arrière ; force motrice maximale ${Fx} N`;
    return [{fig,don,q:`À l'aide des figures 1 et 3, détermine la somme des forces ΣF nécessaire pour obtenir l'accélération exigée.`,nom:"ΣF",type:"num",ans:S,tolR:0.005,unit:"N",
        expl:`${F("ΣF = m·a")} = ${m} × ${nf(a)} = ${U(S,"N")}.`,
        lire:`Figure 1, exigence 1.1 : ${nf(a)} m/s². Figure 3 : masse en charge ${m} kg.`,
        met:[`2e loi de Newton : ${F("ΣF = m·a")}.`,`${F(`ΣF = ${m} × ${nf(a)} = ${S3(S)} N`)}.`],
        piege:`Utiliser le poids à la place de la masse.`,
        ret:`${F("ΣF = m·a")} : m en kg, a en m/s², ΣF en N.`,
        diag:dgs(S,[{v:m/a,m:`tu as divisé la masse par l'accélération. La 2e loi de Newton donne ΣF = m × a.`},{v:m*G0,m:`tu as calculé le poids. La somme des forces qui donne l'accélération vaut m × a.`},{v:Fx,m:`tu as recopié la force motrice maximale. La question demande la somme des forces nécessaire : m × a.`}])},
      {q:`À l'aide de la figure 2, déduis-en la force motrice F nécessaire.`,nom:"F",type:"num",ans:Fn,tolR:0.005,unit:"N",don,
        expl:`${F("ΣF = F − R")}, donc ${F(`F = ΣF + R = ${S3(S)} + ${R}`)} = ${U(Fn,"N")}.`,
        lire:`Figure 2 : R = ${R} N, opposée au mouvement. Question précédente : ${F(`ΣF = ${S3(S)} N`)}.`,
        met:[`Dans la direction du mouvement : ${F("ΣF = F − R")}.`,`On isole F : ${F("F = ΣF + R")}. Le moteur doit vaincre les résistances et, en plus, accélérer le véhicule.`,`${F(`F = ${S3(S)} + ${R} = ${S3(Fn)} N`)}.`],
        piege:`Retrancher R : les résistances s'ajoutent à ce que le moteur doit fournir.`,
        ret:`Pour accélérer : ${F("F = m·a + R")}.`,
        diag:dgs(Fn,[{v:S,m:`tu as oublié les résistances. Le moteur doit fournir m·a et, en plus, vaincre R.`},{v:S-R,m:`tu as retranché R. Les résistances s'opposent au mouvement : le moteur doit fournir ΣF + R.`},{v:R,m:`tu as donné R seule. La force motrice vaut ΣF + R.`}])},
      {q:`À l'aide de la figure 3, complète la conclusion sur le choix du moteur.`,type:"trous",don,
        phr:[`Pour démarrer avec l'accélération exigée, il faut une force motrice de `,trou(`${S3(Fn)} N`,[`${S3(S)} N`,`${R} N`],`La valeur à citer est la force motrice que tu viens de calculer : ${S3(Fn)} N.`),`. C'est `,
          trou(oui?"inférieur":"supérieur",[oui?"supérieur":"inférieur"],`Compare les deux valeurs : ${S3(Fn)} est ${oui?"plus petit":"plus grand"} que ${Fx}.`),` à la force motrice maximale (${Fx} N) : l'exigence 1.1 `,
          trou(oui?"est":"n'est pas",[oui?"n'est pas":"est"],`Le moteur fournit au plus ${Fx} N : avec ${S3(Fn)} N à fournir, l'exigence 1.1 ${sat(oui)}.`),` satisfaite.`],
        expl:`${S3(Fn)} N est ${oui?"inférieur":"supérieur"} à ${Fx} N : l'exigence 1.1 ${sat(oui)}.`,
        lire:`Figure 3 : force motrice maximale ${Fx} N. Question précédente : ${S3(Fn)} N.`,
        met:[`Une conclusion complète donne la valeur trouvée, la valeur limite, la comparaison, puis la réponse.`,`Force nécessaire : ${F(`${S3(Fn)} N`)}. Force maximale : ${F(`${Fx} N`)}.`,`${S3(Fn)} est ${oui?"plus petit":"plus grand"} que ${Fx} : l'exigence 1.1 ${sat(oui)}${oui?"":". Il faudrait un moteur plus fort, ou un véhicule plus léger"}.`],
        piege:`Comparer la somme des forces (m·a) à la force maximale : c'est la force motrice, résistances comprises, qu'il faut comparer.`,
        ret:`Conclure = la valeur trouvée, la valeur limite, la comparaison, la réponse.`}]; },
  /* m2 · pente à vitesse constante : composante du poids le long de la pente, puis force motrice */
  ()=>{ const al=rnd([3,4,5,6,8,10,12]), m=rnd([60,80,100,120,150,200,250]), R=rnd([15,20,30,40,50]), s=rnd(SYSN), Px=m*G0*Math.sin(al*Math.PI/180), Fn=Px+R;
    const fig=figF(1,`forces exercées sur le ${s.n}, qui monte la pente à vitesse constante`,{F:"F",R:`R = ${R} N`,P:"P",N:"N",pente:`α = ${al}°`,mv:1})+DOC(2,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Vitesse dans la pente",`${rnd([3,4,5,6])} km/h`]]}));
    const don=`pente α = ${al}° ; masse ${m} kg ; R = ${R} N ; g = 9,81 N/kg`;
    return [{fig,don,q:`À l'aide des figures 1 et 2, détermine la composante du poids parallèle à la pente, notée ${sb("P","x")}. ${GTXT}`,nom:sb("P","x"),type:"num",ans:Px,tolR:0.01,unit:"N",
        expl:`${F("P<sub>x</sub> = m·g·sin α")} = ${m} × 9,81 × sin ${al}° = ${U(Px,"N")}.`,
        lire:`Figure 1 : pente d'angle α = ${al}°. Figure 2 : masse en charge ${m} kg.`,
        met:[`Le poids est vertical : ${F(`P = m·g = ${m} × 9,81 = ${S3(m*G0)} N`)}.`,`Sur une pente d'angle α, la part du poids qui tire le véhicule vers le bas de la pente vaut ${F("P<sub>x</sub> = m·g·sin α")}.`,`${F(`P<sub>x</sub> = ${S3(m*G0)} × sin ${al}° = ${S3(Px)} N`)}.`],
        piege:`Prendre le cosinus : m·g·cos α est la part du poids qui appuie sur la pente, pas celle qui retient le véhicule.`,
        ret:`Sur une pente d'angle α : ${F("P<sub>x</sub> = m·g·sin α")} le long de la pente.`,
        diag:dgs(Px,[{v:m*G0*Math.cos(al*Math.PI/180),m:`tu as pris le cosinus : c'est la part du poids perpendiculaire à la pente. Le long de la pente, on prend le sinus.`},{v:m*G0,m:`tu as donné le poids entier. Seule une part du poids agit le long de la pente : multiplie par sin α.`},{v:m*Math.sin(al*Math.PI/180),m:`tu as oublié g : le poids vaut m × g.`},{v:Math.abs(m*G0*Math.sin(al)),m:`ta calculatrice est en radians. Mets-la en degrés pour calculer sin ${al}°.`}])},
      {q:`Le véhicule monte à vitesse constante. Déduis-en la force motrice F nécessaire.`,nom:"F",type:"num",ans:Fn,tolR:0.01,unit:"N",don,
        expl:`Vitesse constante : ΣF = 0, donc ${F(`F = P<sub>x</sub> + R = ${S3(Px)} + ${R}`)} = ${U(Fn,"N")}.`,
        lire:`Figure 1 : R = ${R} N, opposée au mouvement. Question précédente : ${F(`P<sub>x</sub> = ${S3(Px)} N`)}.`,
        met:[`À vitesse constante, l'accélération est nulle : la somme des forces le long de la pente est nulle.`,`Vers le haut de la pente : F. Vers le bas : ${sb("P","x")} et R. Donc ${F("F − P<sub>x</sub> − R = 0")}.`,`${F(`F = P<sub>x</sub> + R = ${S3(Px)} + ${R} = ${S3(Fn)} N`)}.`],
        piege:`Oublier les résistances R, ou croire qu'à vitesse constante il ne faut aucune force.`,
        ret:`Vitesse constante : ΣF = 0. Les forces qui poussent compensent celles qui retiennent.`,
        diag:dgs(Fn,[{v:Px,m:`tu as oublié les résistances R : elles s'opposent aussi à la montée.`},{v:Px-R,m:`tu as retranché R. Dans la montée, R et la composante du poids retiennent toutes les deux le véhicule : elles s'ajoutent.`},{v:m*G0+R,m:`tu as pris le poids entier. Le long de la pente, seule la composante m·g·sin α compte.`}])}]; },
  /* m3 · courbe v(t) d'un démarrage : accélération, somme des forces, puis phase à vitesse constante */
  ()=>{ const t1=rnd([2,3,4,5]), t2=t1+rnd([3,4,5]), pet=Math.random()<.5, V=pet?rnd([0.4,0.6,0.8,1,1.2]):rnd([1.5,2,2.5,3]), ys=pet?0.2:0.5, m=rnd([80,100,150,200,300,500]), a=V/t1, S=m*a, s=rnd(SYSN);
    const fig=DOC(1,`vitesse ${s.le} pendant un démarrage en ligne droite`,d2Courbe({pts:[[0,0],[t1,V],[t2,V]],xm:t2+1,ym:Number((V+ys).toFixed(1)),xs:1,ys,xl:"t (s)",yl:"v (m/s)",label:"Vitesse en fonction du temps : une montée puis un palier"}))+DOC(2,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Autonomie",`${rnd([2,4,6,8])} h`]]}));
    const don=`courbe v(t) : départ arrêté ; ${nf(V)} m/s à ${t1} s, puis vitesse constante jusqu'à ${t2} s ; masse ${m} kg`;
    return [{fig,don,q:`À l'aide de la figure 1, détermine l'accélération a ${s.le} pendant le démarrage.`,nom:"a",type:"num",ans:a,tolR:0.015,unit:"m/s²",
        expl:`${F(`a = ${FRAC("Δv","Δt")}`)} = ${FRAC(nf(V),t1)} = ${U(a,"m/s²")}.`,
        lire:`Figure 1 : pendant le démarrage, la vitesse passe de 0 à ${nf(V)} m/s en ${t1} s.`,
        met:[`L'accélération est la pente de la courbe v(t) : ${F(`a = ${FRAC("Δv","Δt")}`)}.`,`${F(`a = ${FRAC(nf(V),t1)} = ${S3(a)} m/s²`)}.`],
        piege:`Diviser par la durée de toute la mesure : seule la durée du démarrage compte.`,
        ret:`Accélération = pente de v(t).`,
        diag:dgs(a,[{v:V/t2,m:`tu as divisé par ${t2} s, la durée de toute la mesure. Le démarrage ne dure que ${t1} s.`},{v:V*t1,m:`tu as multiplié la vitesse par la durée. L'accélération est une pente : on divise.`},{v:V,m:`tu as donné la vitesse atteinte. L'accélération est la variation de vitesse divisée par la durée.`}])},
      {q:`À l'aide de la figure 2, déduis-en la somme des forces ΣF exercées sur le véhicule pendant le démarrage.`,nom:"ΣF",type:"num",ans:S,tolR:0.015,unit:"N",don,
        expl:`${F("ΣF = m·a")} = ${m} × ${S3(a)} = ${U(S,"N")}.`,
        lire:`Figure 2 : masse en charge ${m} kg. Question précédente : ${F(`a = ${S3(a)} m/s²`)}.`,
        met:[`2e loi de Newton : ${F("ΣF = m·a")}.`,`${F(`ΣF = ${m} × ${S3(a)} = ${S3(S)} N`)}.`],
        piege:`Calculer le poids (m × g) : la question demande la somme des forces, m × a.`,
        ret:`${F("ΣF = m·a")}.`,
        diag:dgs(S,[{v:m*G0,m:`tu as calculé le poids. La somme des forces vaut m × a.`},{v:m*V,m:`tu as multiplié la masse par la vitesse. Dans la 2e loi de Newton, c'est l'accélération qui compte.`},{v:m/a,m:`tu as divisé la masse par l'accélération. ΣF = m × a.`}])},
      {q:`Entre ${t1} s et ${t2} s, que vaut la somme des forces exercées sur le véhicule ? Justifie avec la figure 1.`,type:"ch",don,
        ...mcw(`Elle est nulle : la vitesse est constante, donc l'accélération est nulle.`,[[`Elle vaut encore ${S3(S)} N : le véhicule avance toujours.`,`avancer ne demande pas une somme des forces non nulle. Entre ${t1} s et ${t2} s la vitesse ne change pas : a = 0, donc ΣF = 0.`],
          [`Elle est égale au poids du véhicule.`,`le poids est vertical et compensé par la réaction du sol. Dans la direction du mouvement, la vitesse ne change pas : ΣF = 0.`],
          [`Elle est dirigée vers l'arrière : le véhicule n'accélère plus.`,`une somme des forces vers l'arrière ferait ralentir le véhicule. Ici la vitesse reste constante.`]]),
        expl:`Entre ${t1} s et ${t2} s, la courbe est horizontale : a = 0, donc ΣF = m·a = 0. La force motrice compense exactement les résistances.`,
        lire:`Figure 1 : entre ${t1} s et ${t2} s, la courbe est horizontale.`,
        met:[`Courbe horizontale : la vitesse est constante, l'accélération est nulle.`,`2e loi de Newton : ${F("ΣF = m·a = 0")}.`,`Le moteur pousse encore, mais sa force compense exactement les résistances.`],
        piege:`Croire qu'il faut une somme des forces vers l'avant pour avancer. Elle ne sert qu'à changer la vitesse.`,
        ret:`Vitesse constante en ligne droite : ΣF = 0.`}]; },
  /* m4 · freinage : décélération nécessaire, puis force de freinage */
  ()=>{ const Vk=rnd([18,27,36,45,54]), t=rnd([2,2.5,3,4,5]), m=rnd([300,500,800,1200,1500,2800]), v=Vk/3.6, a=v/t, Ff=m*a, s=rnd([{n:"navette autonome",a:"La navette"},{n:"voiturette électrique",a:"La voiturette"},{n:"chariot de golf",a:"Le chariot"}]);
    const fig=DOC(1,`extrait du diagramme des exigences (${s.n})`,d2Exig({reqs:[{id:"1.1",nom:"Freinage",txt:`${s.a} doit pouvoir s'arrêter en ${nf(t)} s lorsqu'elle roule à ${Vk} km/h.`.replace("elle roule",s.a.startsWith("Le")?"il roule":"elle roule")}]}))+DOC(2,`caractéristiques (${s.n})`,d2Fiche({lignes:[["Masse en charge",`${nf(m,0)} kg`],["Nombre de places",`${rnd([2,4,6])}`]]}));
    const don=`exigence 1.1 : arrêt en ${nf(t)} s depuis ${Vk} km/h ; masse ${m} kg`;
    return [{fig,don,q:`À l'aide de la figure 1, détermine la décélération nécessaire pour respecter l'exigence 1.1. Donne une valeur positive.`,nom:"décélération",type:"num",ans:a,tolR:0.01,unit:"m/s²",
        expl:`${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)} ; ${FRAC("Δv","Δt")} = ${FRAC(S3(v),nf(t))} = ${U(a,"m/s²")}.`,
        lire:`Figure 1, exigence 1.1 : passer de ${Vk} km/h à l'arrêt en ${nf(t)} s.`,
        met:[`Convertis la vitesse en m/s : ${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`,`La vitesse passe de v à 0 en ${nf(t)} s : la décélération vaut ${FRAC("Δv","Δt")}.`,`${F(`${FRAC(S3(v),nf(t))} = ${S3(a)} m/s²`)}.`],
        piege:`Garder la vitesse en km/h.`,
        ret:`Décélération = variation de vitesse divisée par la durée, avec la vitesse en m/s.`,
        diag:dgs(a,[{v:Vk/t,m:`tu as gardé la vitesse en km/h. Convertis-la en m/s (divise par 3,6).`},{v:v*t,m:`tu as multiplié la vitesse par la durée. On divise la variation de vitesse par la durée.`},{v:t/v,m:`tu as divisé la durée par la vitesse. C'est l'inverse.`}])},
      {q:`À l'aide de la figure 2, déduis-en la force de freinage nécessaire. On néglige les autres résistances.`,nom:"force de freinage",type:"num",ans:Ff,tolR:0.01,unit:"N",don,
        expl:`${F("F = m·a")} = ${nf(m,0)} × ${S3(a)} = ${U(Ff,"N")}.`,
        lire:`Figure 2 : masse en charge ${nf(m,0)} kg. Question précédente : ${S3(a)} m/s².`,
        met:[`Pendant le freinage, la seule force dans la direction du mouvement est la force de freinage.`,`2e loi de Newton : ${F("F = m·a")}.`,`${F(`F = ${nf(m,0)} × ${S3(a)} = ${S3(Ff)} N`)}.`],
        piege:`Utiliser le poids à la place de la masse.`,
        ret:`${F("ΣF = m·a")} : pour freiner plus fort ou un véhicule plus lourd, il faut plus de force.`,
        diag:dgs(Ff,[{v:m*G0,m:`tu as calculé le poids. La force de freinage vaut m × a.`},{v:m*v,m:`tu as multiplié la masse par la vitesse. Dans la 2e loi de Newton, c'est la décélération qui compte.`},{v:m/a,m:`tu as divisé la masse par la décélération. F = m × a.`}])}]; },
  /* m5 · cabine suspendue : poids, puis tension du câble au démarrage en montée */
  ()=>{ const m=rnd([400,500,630,800,1000,1200]), a=rnd([0.5,0.8,1,1.2,1.5]), P=m*G0, Tn=m*(G0+a);
    const fig=DOC(1,"forces exercées sur la cabine du monte-charge, au démarrage en montée",d2Cabine({T:"T",P:"P",a:"a"}))+DOC(2,"extrait du diagramme des exigences du monte-charge",d2Exig({reqs:[{id:"1.1",nom:"Démarrage",txt:`La cabine doit démarrer en montée avec une accélération de ${nf(a)} m/s².`}]}))+DOC(3,"caractéristiques du monte-charge",d2Fiche({lignes:[["Masse de la cabine chargée",`${nf(m,0)} kg`],["Course",`${rnd([6,9,12])} m`]]}));
    const don=`masse ${m} kg ; exigence 1.1 : accélération ${nf(a)} m/s² ; g = 9,81 N/kg`;
    return [{fig,don,q:`À l'aide de la figure 3, détermine le poids P de la cabine chargée. ${GTXT}`,nom:"P",type:"num",ans:P,tolR:0.005,unit:"N",
        expl:`${F("P = m·g")} = ${nf(m,0)} × 9,81 = ${U(P,"N")}.`,
        lire:`Figure 3 : masse de la cabine chargée ${nf(m,0)} kg.`,
        met:[`${F("P = m·g")}.`,`${F(`P = ${nf(m,0)} × 9,81 = ${S3(P)} N`)}.`],
        piege:`Donner la masse en kilogrammes : le poids est une force, en newtons.`,
        ret:`${F("P = m·g")}.`,
        diag:dgs(P,[{v:m,m:`tu as donné la masse, en kilogrammes. Le poids vaut m × g.`},{v:m/G0,m:`tu as divisé par g. Le poids vaut m × g.`},{v:m*10,m:`tu as pris g = 10 N/kg. L'énoncé demande 9,81 N/kg.`}])},
      {q:`À l'aide des figures 1 et 2, détermine la tension T du câble pendant le démarrage en montée.`,nom:"T",type:"num",ans:Tn,tolR:0.005,unit:"N",don,
        expl:`${F("T − P = m·a")}, donc ${F(`T = P + m·a = ${S3(P)} + ${nf(m,0)} × ${nf(a)}`)} = ${U(Tn,"N")}.`,
        lire:`Figure 1 : T vers le haut, P vers le bas, accélération vers le haut. Figure 2 : ${nf(a)} m/s².`,
        met:[`On choisit le sens positif vers le haut, celui de l'accélération : T se compte +, P se compte −.`,`2e loi de Newton : ${F("T − P = m·a")}, donc ${F("T = P + m·a")}.`,`${F(`T = ${S3(P)} + ${nf(m,0)} × ${nf(a)} = ${S3(Tn)} N`)}.`],
        piege:`Écrire T = P : c'est vrai à l'arrêt ou à vitesse constante, pas pendant le démarrage.`,
        ret:`Pour accélérer vers le haut, le câble doit tirer plus fort que le poids : ${F("T = m·(g + a)")}.`,
        diag:dgs(Tn,[{v:P,m:`tu as donné le poids. Pendant le démarrage, le câble doit en plus accélérer la cabine : T = P + m·a.`},{v:m*a,m:`tu as donné m·a seul : c'est la somme des forces. La tension vaut P + m·a.`},{v:m*(G0-a),m:`tu as retranché m·a. L'accélération est vers le haut : le câble tire plus fort que le poids.`}])}]; }
];

const N2N3=[
  /* Étude A · montée d'une pente à vitesse constante : angle, composante du poids, force motrice, exigence */
  ()=>{ const o=tirer(()=>{ const p=rnd([5,8,10,12,15,18,20]), m=rnd([90,110,120,140,160,180]), R=rnd([15,20,25,30,40]), al=Math.atan(p/100), Px=m*G0*Math.sin(al), Fn=Px+R, Fx=rnd([80,100,120,150,180,200,250,300,350,400]); return {p,m,R,al,Px,Fn,Fx}; },o=>loin(o.Fn,o.Fx,0.08)&&o.Fn<1.7*o.Fx&&o.Fn>o.Fx/1.7);
    const {p,m,R,al,Px,Fn,Fx}=o, ad=al*180/Math.PI, s=rnd([{n:"fauteuil roulant électrique",a:"Le fauteuil"},{n:"robot de livraison",a:"Le robot"},{n:"vélo cargo à assistance électrique",a:"Le vélo"}]);
    const fig=DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Franchissement",txt:`${s.a} doit monter une pente de ${p} % à vitesse constante.`}]}))+
      DOC(2,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Résistance au roulement R",`${R} N`],["Force motrice maximale aux roues",`${Fx} N`]]}))+
      figF(3,`forces exercées sur le ${s.n} dans la pente`,{F:"F",R:"R",P:"P",N:"N",pente:"α",mv:1});
    const don=`exigence 1.1 : pente de ${p} % ; masse ${m} kg ; R = ${R} N ; force motrice maximale ${Fx} N ; g = 9,81 N/kg`;
    return [{fig,don,ctx0:`Étude d'un ${s.n} : on vérifie que le moteur permet de monter la pente exigée.`,q:`À l'aide de la figure 1, détermine l'angle α de la pente, en degrés. Une pente de ${p} % monte de ${p} m pour 100 m parcourus à l'horizontale.`,nom:"α",type:"num",ans:ad,tolR:0.01,unit:"°",
        expl:`${F(`tan α = ${FRAC(p,100)}`)}, donc ${F(`α = arctan(${nf(p/100)})`)} = ${U(ad,"°")}.`,
        lire:`Figure 1, exigence 1.1 : pente de ${p} %.`,
        met:[`Une pente de ${p} % : on monte de ${p} m pour 100 m à l'horizontale. C'est la tangente de l'angle : ${F(`tan α = ${FRAC(p,100)} = ${nf(p/100)}`)}.`,`${F(`α = arctan(${nf(p/100)}) = ${S3(ad)}°`)}, calculatrice en degrés.`],
        piege:`Lire ${p} % comme un angle de ${p}°.`,
        ret:`Pente en % : ${F(`tan α = ${FRAC("pente","100")}`)}.`,
        diag:dgs(ad,[{v:p,m:`tu as pris ${p} % pour ${p}°. Le pourcentage est la tangente de l'angle : α = arctan(${nf(p/100)}).`},{v:Math.atan(p)*180/Math.PI,m:`tu as calculé arctan(${p}). Il faut diviser le pourcentage par 100 : arctan(${nf(p/100)}).`},{v:al,m:`ta calculatrice est en radians. Mets-la en degrés.`},{v:p/100,m:`tu as donné la tangente de l'angle. Il reste à calculer l'angle : α = arctan(${nf(p/100)}).`}])},
      {q:`À l'aide des figures 2 et 3, détermine la composante du poids parallèle à la pente, notée ${sb("P","x")}. ${GTXT}`,nom:sb("P","x"),type:"num",ans:Px,tolR:0.01,unit:"N",don,
        expl:`${F("P<sub>x</sub> = m·g·sin α")} = ${m} × 9,81 × sin ${S3(ad)}° = ${U(Px,"N")}.`,
        lire:`Figure 2 : masse en charge ${m} kg. Question précédente : α = ${S3(ad)}°.`,
        met:[`Le poids est vertical : ${F(`P = m·g = ${m} × 9,81 = ${S3(m*G0)} N`)}.`,`La part du poids qui retient le véhicule le long de la pente vaut ${F("P<sub>x</sub> = m·g·sin α")}.`,`${F(`P<sub>x</sub> = ${S3(m*G0)} × sin ${S3(ad)}° = ${S3(Px)} N`)}.`],
        piege:`Prendre le cosinus : m·g·cos α est la part du poids qui appuie sur la pente.`,
        ret:`Sur une pente d'angle α : ${F("P<sub>x</sub> = m·g·sin α")} le long de la pente.`,
        diag:dgs(Px,[{v:m*G0*Math.cos(al),m:`tu as pris le cosinus : c'est la part du poids perpendiculaire à la pente. Le long de la pente, on prend le sinus.`},{v:m*G0,m:`tu as donné le poids entier. Seule une part du poids agit le long de la pente : multiplie par sin α.`},{v:m*Math.sin(al),m:`tu as oublié g : le poids vaut m × g.`}])},
      {q:`Le véhicule monte à vitesse constante. Détermine la force motrice F nécessaire.`,nom:"F",type:"num",ans:Fn,tolR:0.01,unit:"N",don,
        expl:`Vitesse constante : ΣF = 0, donc ${F(`F = P<sub>x</sub> + R = ${S3(Px)} + ${R}`)} = ${U(Fn,"N")}.`,
        lire:`Figure 2 : R = ${R} N. Figure 3 : F vers le haut de la pente, R vers le bas. Question précédente : ${F(`P<sub>x</sub> = ${S3(Px)} N`)}.`,
        met:[`À vitesse constante, la somme des forces le long de la pente est nulle.`,`Vers le haut : F. Vers le bas : ${sb("P","x")} et R. Donc ${F("F − P<sub>x</sub> − R = 0")}.`,`${F(`F = ${S3(Px)} + ${R} = ${S3(Fn)} N`)}.`],
        piege:`Oublier la résistance au roulement, ou la retrancher.`,
        ret:`Vitesse constante : ΣF = 0.`,
        diag:dgs(Fn,[{v:Px,m:`tu as oublié la résistance au roulement R : elle s'oppose aussi à la montée.`},{v:Px-R,m:`tu as retranché R. Dans la montée, R et la composante du poids retiennent toutes les deux le véhicule : elles s'ajoutent.`},{v:m*G0+R,m:`tu as pris le poids entier. Le long de la pente, seule la composante m·g·sin α compte.`}])},
      conclure({q:`À l'aide de la figure 2, conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,don,exi:"1.1",quoi:"la force motrice nécessaire dans la pente",val:Fn,u:"N",lim:Fx,limTxt:`${Fx} N, force motrice maximale`,ou:"force motrice maximale, figure 2",aux:`à la force motrice maximale du moteur (${Fx} N)`,ph:"Pour monter la pente, il faut une force motrice de",
        lire:`Figure 2 : force motrice maximale ${Fx} N. Question précédente : ${S3(Fn)} N.`,faux:`la résistance au roulement ne vaut que ${R} N`,fauxW:`la résistance au roulement seule ne répond pas à l'exigence : on compare la force motrice nécessaire (${S3(Fn)} N) à la force motrice maximale (${Fx} N).`,remede:`Il faudrait un moteur plus fort, ou un véhicule plus léger`})]; },
  /* Étude B · démarrage sur le plat : somme des forces, accélération, durée pour atteindre la vitesse, exigence */
  ()=>{ const o=tirer(()=>{ const f=tirFR(), V=rnd([1,1.5,2,2.5,3]), t=V/f.a, Tx=rnd([1,1.5,2,3,4,5,6,8,10]); return {...f,V,t,Tx}; },o=>loin(o.t,o.Tx,0.08)&&o.t<1.8*o.Tx&&o.t>o.Tx/1.8);
    const {Fm,R,m,a,V,t,Tx}=o, S=Fm-R, s=rnd(SYSN);
    const fig=DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Démarrage",txt:`${s.a} doit atteindre ${nf(V)} m/s en moins de ${nf(Tx)} s, départ arrêté.`}]}))+
      figF(2,`forces exercées sur le ${s.n} pendant le démarrage, sur le plat`,{F:`F = ${Fm} N`,R:`R = ${R} N`,P:"P",N:"N",mv:1})+DOC(3,`caractéristiques du ${s.n}`,d2Fiche({lignes:[["Masse en charge",`${m} kg`],["Tension de la batterie",`${rnd([24,36,48])} V`]]}));
    const don=`exigence 1.1 : ${nf(V)} m/s en moins de ${nf(Tx)} s ; schéma : F = ${Fm} N vers l'avant ; R = ${R} N vers l'arrière ; masse ${m} kg`;
    return [{fig,don,ctx0:`Étude du démarrage d'un ${s.n} : on vérifie qu'il atteint sa vitesse assez vite.`,q:`Sur la figure 2, F est la force motrice et R la somme des résistances. Détermine la somme des forces ΣF dans la direction du mouvement.`,nom:"ΣF",type:"num",ans:S,tolR:0.005,unit:"N",
        expl:`${F(`ΣF = F − R = ${Fm} − ${R}`)} = ${U(S,"N")}.`,
        lire:`Figure 2 : F = ${Fm} N vers l'avant, R = ${R} N vers l'arrière.`,
        met:[`On choisit le sens du mouvement comme sens positif : F se compte +, R se compte −.`,`${F(`ΣF = ${Fm} − ${R} = ${S} N`)}.`],
        piege:`Ajouter les deux valeurs : deux forces de sens contraires se retranchent.`,
        ret:`Sur un axe : une force dans le sens positif se compte +, dans l'autre sens −.`,
        diag:dgs(S,[{v:Fm+R,m:`tu as ajouté les deux forces. Elles sont de sens contraires : on retranche R.`},{v:Fm,m:`tu as oublié les résistances R.`}])},
      {q:`À l'aide de la figure 3, déduis-en l'accélération a pendant le démarrage.`,nom:"a",type:"num",ans:a,tolR:0.01,unit:"m/s²",don,
        expl:`${F(`a = ${FRAC("ΣF","m")}`)} = ${FRAC(S,m)} = ${U(a,"m/s²")}.`,
        lire:`Figure 3 : masse en charge ${m} kg. Question précédente : ${F(`ΣF = ${S} N`)}.`,
        met:[`2e loi de Newton : ${F("ΣF = m·a")}, donc ${F(`a = ${FRAC("ΣF","m")}`)}.`,`${F(`a = ${FRAC(S,m)} = ${S3(a)} m/s²`)}.`],
        piege:`Diviser la force motrice seule par la masse.`,
        ret:`${F(`a = ${FRAC("ΣF","m")}`)}.`,
        diag:dgs(a,[{v:Fm/m,m:`tu as divisé la force motrice seule par la masse. C'est la somme des forces (F − R) qui donne l'accélération.`},{v:S*m,m:`tu as multiplié par la masse. On divise la somme des forces par la masse.`},{v:m/S,m:`tu as divisé la masse par la somme des forces. C'est l'inverse.`}])},
      {q:`L'accélération reste constante. Détermine la durée t nécessaire pour atteindre la vitesse de l'exigence 1.1, départ arrêté.`,nom:"t",type:"num",ans:t,tolR:0.01,unit:"s",don,
        expl:`${F(`t = ${FRAC("v","a")}`)} = ${FRAC(nf(V),S3(a))} = ${U(t,"s")}.`,
        lire:`Figure 1, exigence 1.1 : vitesse à atteindre ${nf(V)} m/s. Question précédente : ${F(`a = ${S3(a)} m/s²`)}.`,
        met:[`Départ arrêté, accélération constante : ${F("v = a·t")}, donc ${F(`t = ${FRAC("v","a")}`)}.`,`${F(`t = ${FRAC(nf(V),S3(a))} = ${S3(t)} s`)}.`],
        piege:`Multiplier la vitesse par l'accélération au lieu de diviser.`,
        ret:`Départ arrêté, accélération constante : ${F("v = a·t")}.`,
        diag:dgs(t,[{v:V*a,m:`tu as multiplié la vitesse par l'accélération. On isole la durée : on divise la vitesse par l'accélération.`},{v:a/V,m:`tu as divisé l'accélération par la vitesse. C'est l'inverse.`},{v:Tx,m:`tu as recopié la durée de l'exigence. Calcule la durée réelle avec l'accélération trouvée.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,don,exi:"1.1",quoi:`la durée pour atteindre ${nf(V)} m/s`,val:t,u:"s",lim:Tx,limTxt:`moins de ${nf(Tx)} s`,ou:"exigence 1.1",ph:`${s.a} atteint ${nf(V)} m/s en`,
        lire:`Figure 1, exigence 1.1 : moins de ${nf(Tx)} s. Question précédente : ${S3(t)} s.`,faux:`la force motrice vaut ${Fm} N`,fauxW:`la force motrice seule ne répond pas à l'exigence : on compare la durée du démarrage (${S3(t)} s) à la durée exigée (${nf(Tx)} s).`,remede:`Il faudrait une force motrice plus grande, ou un véhicule plus léger`})]; },
  /* Étude C · freinage d'urgence : vitesse, décélération donnée par la force de freinage, distance, exigence */
  ()=>{ const o=tirer(()=>{ const Vk=rnd([18,27,36,45,54]), m=rnd([500,800,1000,1200,1500]), Ff=rnd([1500,2000,2500,3000,4000,5000,6000]), v=Vk/3.6, a=Ff/m, d=v*v/(2*a), Dx=rnd([3,4,5,6,8,10,12,15,20,25,30,40]); return {Vk,m,Ff,v,a,d,Dx}; },o=>o.a>=1.5&&o.a<=8&&loin(o.d,o.Dx,0.08)&&o.d<1.7*o.Dx&&o.d>o.Dx/1.7);
    const {Vk,m,Ff,v,a,d,Dx}=o, tf=v/a;
    const fig=DOC(1,"extrait du diagramme des exigences d'une navette autonome",d2Exig({reqs:[{id:"1.1",nom:"Freinage d'urgence",txt:`La navette doit s'arrêter sur moins de ${Dx} m après le début du freinage.`}]}))+
      DOC(2,"caractéristiques de la navette",d2Fiche({lignes:[["Vitesse de circulation",`${Vk} km/h`],["Masse en charge",`${nf(m,0)} kg`],["Force de freinage",`${nf(Ff,0)} N`],["Nombre de places",`${rnd([6,8,12])}`]]}))+
      figF(3,"forces exercées sur la navette pendant le freinage",{R:"force de freinage",P:"P",N:"N",mv:1});
    const don=`exigence 1.1 : arrêt sur moins de ${Dx} m ; vitesse ${Vk} km/h ; masse ${m} kg ; force de freinage ${Ff} N`;
    return [{fig,don,ctx0:`Étude du freinage d'urgence d'une navette autonome : on vérifie la distance de freinage.`,q:`À l'aide de la figure 2, exprime la vitesse de circulation v en m/s.`,nom:"v",type:"num",ans:v,tolR:0.01,unit:"m/s",
        expl:`${F(`v = ${FRAC(Vk,"3,6")}`)} = ${U(v,"m/s")}.`,
        lire:`Figure 2, ligne « Vitesse de circulation » : ${Vk} km/h.`,
        met:[`Pour passer des km/h aux m/s, on divise par 3,6.`,`${F(`v = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`],
        piege:`Multiplier par 3,6 : c'est pour passer des m/s aux km/h.`,
        ret:`km/h → m/s : on divise par 3,6.`,
        diag:dgs(v,[{v:Vk*3.6,m:`tu as multiplié par 3,6. Pour passer des km/h aux m/s, on divise par 3,6.`},{v:Vk,m:`tu as recopié la valeur en km/h. Divise par 3,6.`}])},
      {q:`Pendant le freinage, la force de freinage est la seule force dans la direction du mouvement (figure 3). Détermine la décélération de la navette. Donne une valeur positive.`,nom:"décélération",type:"num",ans:a,tolR:0.01,unit:"m/s²",don,
        expl:`${F(`a = ${FRAC("F","m")}`)} = ${FRAC(nf(Ff,0),nf(m,0))} = ${U(a,"m/s²")}.`,
        lire:`Figure 2 : force de freinage ${nf(Ff,0)} N, masse en charge ${nf(m,0)} kg.`,
        met:[`2e loi de Newton dans la direction du mouvement : ${F("F = m·a")}, donc ${F(`a = ${FRAC("F","m")}`)}.`,`${F(`a = ${FRAC(nf(Ff,0),nf(m,0))} = ${S3(a)} m/s²`)}.`],
        piege:`Diviser par le poids au lieu de la masse.`,
        ret:`${F(`a = ${FRAC("ΣF","m")}`)}.`,
        diag:dgs(a,[{v:Ff/(m*G0),m:`tu as divisé par le poids. Dans ΣF = m·a, m est la masse, en kilogrammes.`},{v:m/Ff,m:`tu as divisé la masse par la force. C'est l'inverse.`},{v:Ff*m,m:`tu as multiplié la force par la masse. On divise la force par la masse.`}])},
      {q:`Détermine la distance d parcourue pendant le freinage, jusqu'à l'arrêt.`,nom:"d",type:"num",ans:d,tolR:0.015,unit:"m",don,
        expl:`Durée du freinage ${F(`t = ${FRAC("v","a")} = ${S3(tf)} s`)} ; ${F(`d = ${FRAC("v·t","2")}`)} = ${FRAC(`${S3(v)} × ${S3(tf)}`,2)} = ${U(d,"m")}.`,
        lire:`Questions précédentes : ${F(`v = ${S3(v)} m/s`)} et décélération ${S3(a)} m/s².`,
        met:[`Durée du freinage : la vitesse passe de v à 0, ${F(`t = ${FRAC("v","a")} = ${FRAC(S3(v),S3(a))} = ${S3(tf)} s`)}.`,`La vitesse diminue régulièrement : la distance est l'aire du triangle sous v(t), ${F(`d = ${FRAC("v·t","2")}`)}.`,`${F(`d = ${FRAC(`${S3(v)} × ${S3(tf)}`,2)} = ${S3(d)} m`)}.`],
        piege:`Calculer v × t : pendant le freinage, la vitesse moyenne n'est que la moitié de v.`,
        ret:`Freinage jusqu'à l'arrêt : ${F(`d = ${FRAC("v·t","2")} = ${FRAC("v²","2·a")}`)}.`,
        diag:dgs(d,[{v:v*tf,m:`tu as calculé v × t, comme si la navette roulait à vitesse constante. Pendant le freinage, la distance est la moitié : divise par 2.`},{v:tf,m:`tu as donné la durée du freinage, en secondes. La distance vaut v × t divisé par 2.`},{v:Vk*Vk/(2*a),m:`tu as utilisé la vitesse en km/h. Prends la vitesse en m/s.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,don,exi:"1.1",quoi:"la distance de freinage",val:d,u:"m",lim:Dx,limTxt:`moins de ${Dx} m`,ou:"exigence 1.1",ph:"La navette s'arrête sur",
        lire:`Figure 1, exigence 1.1 : moins de ${Dx} m. Question précédente : ${S3(d)} m.`,faux:`la décélération vaut ${S3(a)} m/s²`,fauxW:`la décélération seule ne répond pas à l'exigence : on compare la distance de freinage (${S3(d)} m) à la distance exigée (${Dx} m).`,remede:`Il faudrait une force de freinage plus grande, ou une vitesse de circulation plus faible`})]; },
  /* Étude D · monte-charge : poids, somme des forces au démarrage, tension du câble, exigence de sécurité */
  ()=>{ const o=tirer(()=>{ const m=rnd([400,500,630,800,1000]), a=rnd([0.5,0.8,1,1.2,1.5]), P=m*G0, S=m*a, Tn=P+S, Tx=rnd([4000,5000,6000,8000,10000,12000,15000]); return {m,a,P,S,Tn,Tx}; },o=>loin(o.Tn,o.Tx,0.08)&&o.Tn<1.6*o.Tx&&o.Tn>o.Tx/1.6);
    const {m,a,P,S,Tn,Tx}=o;
    const fig=DOC(1,"extrait du diagramme des exigences du monte-charge",d2Exig({reqs:[{id:"1.1",nom:"Démarrage",txt:`La cabine doit démarrer en montée avec une accélération de ${nf(a)} m/s².`},{id:"1.2",nom:"Sécurité du câble",txt:`La tension du câble ne doit pas dépasser ${nf(Tx,0)} N.`}]}))+
      DOC(2,"forces exercées sur la cabine, au démarrage en montée",d2Cabine({T:"T",P:"P",a:"a"}))+DOC(3,"caractéristiques du monte-charge",d2Fiche({lignes:[["Masse de la cabine chargée",`${nf(m,0)} kg`],["Course",`${rnd([6,9,12])} m`]]}));
    const don=`exigence 1.1 : accélération ${nf(a)} m/s² ; exigence 1.2 : tension ${Tx} N au plus ; masse ${m} kg ; g = 9,81 N/kg`;
    return [{fig,don,ctx0:`Étude d'un monte-charge : on vérifie que le câble supporte le démarrage en montée.`,q:`À l'aide de la figure 3, détermine le poids P de la cabine chargée. ${GTXT}`,nom:"P",type:"num",ans:P,tolR:0.005,unit:"N",
        expl:`${F("P = m·g")} = ${nf(m,0)} × 9,81 = ${U(P,"N")}.`,
        lire:`Figure 3 : masse de la cabine chargée ${nf(m,0)} kg.`,
        met:[`${F("P = m·g")}.`,`${F(`P = ${nf(m,0)} × 9,81 = ${S3(P)} N`)}.`],
        piege:`Donner la masse en kilogrammes : le poids est une force, en newtons.`,
        ret:`${F("P = m·g")}.`,
        diag:dgs(P,[{v:m,m:`tu as donné la masse, en kilogrammes. Le poids vaut m × g.`},{v:m/G0,m:`tu as divisé par g. Le poids vaut m × g.`},{v:m*10,m:`tu as pris g = 10 N/kg. L'énoncé demande 9,81 N/kg.`}])},
      {q:`À l'aide de la figure 1, détermine la somme des forces ΣF nécessaire pour obtenir l'accélération de l'exigence 1.1.`,nom:"ΣF",type:"num",ans:S,tolR:0.005,unit:"N",don,
        expl:`${F("ΣF = m·a")} = ${nf(m,0)} × ${nf(a)} = ${U(S,"N")}.`,
        lire:`Figure 1, exigence 1.1 : ${nf(a)} m/s². Figure 3 : masse ${nf(m,0)} kg.`,
        met:[`2e loi de Newton : ${F("ΣF = m·a")}.`,`${F(`ΣF = ${nf(m,0)} × ${nf(a)} = ${S3(S)} N`)}.`],
        piege:`Utiliser le poids à la place de la masse.`,
        ret:`${F("ΣF = m·a")}.`,
        diag:dgs(S,[{v:P*a,m:`tu as utilisé le poids à la place de la masse. Dans ΣF = m·a, m est en kilogrammes.`},{v:m/a,m:`tu as divisé la masse par l'accélération. ΣF = m × a.`},{v:P,m:`tu as redonné le poids. La somme des forces vaut m × a.`}])},
      {q:`À l'aide de la figure 2, déduis-en la tension T du câble pendant le démarrage.`,nom:"T",type:"num",ans:Tn,tolR:0.005,unit:"N",don,
        expl:`${F("T − P = ΣF")}, donc ${F(`T = P + ΣF = ${S3(P)} + ${S3(S)}`)} = ${U(Tn,"N")}.`,
        lire:`Figure 2 : T vers le haut, P vers le bas, accélération vers le haut. Questions précédentes : ${F(`P = ${S3(P)} N`)} et ${F(`ΣF = ${S3(S)} N`)}.`,
        met:[`On choisit le sens positif vers le haut, celui de l'accélération : T se compte +, P se compte −.`,`${F("ΣF = T − P")}, donc ${F("T = P + ΣF")}.`,`${F(`T = ${S3(P)} + ${S3(S)} = ${S3(Tn)} N`)}.`],
        piege:`Écrire T = P : c'est vrai à l'arrêt ou à vitesse constante, pas pendant le démarrage.`,
        ret:`Pour accélérer vers le haut, le câble doit tirer plus fort que le poids : ${F("T = m·(g + a)")}.`,
        diag:dgs(Tn,[{v:P,m:`tu as donné le poids. Pendant le démarrage, le câble doit en plus accélérer la cabine : T = P + ΣF.`},{v:P-S,m:`tu as retranché ΣF. L'accélération est vers le haut : le câble tire plus fort que le poids.`},{v:S,m:`tu as redonné la somme des forces. La tension vaut P + ΣF.`}])},
      conclure({q:`Conclus vis-à-vis de l'exigence 1.2. Rédige ta réponse.`,don,exi:"1.2",quoi:"la tension du câble au démarrage",val:Tn,u:"N",lim:Tx,limTxt:`${nf(Tx,0)} N au plus`,ou:"exigence 1.2",ph:"Au démarrage, la tension du câble vaut",
        lire:`Figure 1, exigence 1.2 : ${nf(Tx,0)} N au plus. Question précédente : ${S3(Tn)} N.`,faux:`le poids de la cabine vaut ${S3(P)} N`,fauxW:`le poids seul ne répond pas à l'exigence : au démarrage, la tension est plus grande que le poids. On compare la tension (${S3(Tn)} N) à la limite (${nf(Tx,0)} N).`,remede:`Il faudrait un câble plus résistant, ou un démarrage plus doux`})]; }
];

/* Le réservoir : les questions de cours sans calcul d'avant (niveau 1) et les nouvelles questions. */
{ const A=POOLS["phy-newton"]; POOLS["phy-newton"]={v2:true,count:{1:4,2:4,3:4},1:[...[1,2,3,4,6,8,10,11].map(i=>A[1][i]),...N2N1],2:N2N2,3:N2N3}; }
}

})();
