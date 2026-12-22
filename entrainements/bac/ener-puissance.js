/* SI Papara — réservoir de questions « ener-puissance » de entrainements/bac-si.html, chargé au moment où une série en a besoin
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
  return svg(258,s,"Solide sur un plan incliné sans frottement");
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
  s+=`<rect x="150" y="98" width="100" height="84" rx="4" class="v-body"/>`+T(246,176,o.lab||"cabine","v-cap","end");
  s+=gSym(200,138)+T(190,134,"G","v-lab s","end");
  s+=L(214,96,214,42,"v-t","c")+T(222,56,"T","v-lab c");
  s+=L(200,146,200,226,"v-f","f")+T(208,222,"P","v-lab");
  s+=L(310,176,310,112,"v-n","a")+T(320,140,"sens du","v-cap")+T(320,154,"mouvement","v-cap");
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

/* ---------- figures ajoutées (préfixe f2_pui_) : l'objet réel de l'énoncé, les valeurs tirées, « ? » à la place de la réponse ---------- */
/* outils de dessin */
const f2_pui_g=(dx,dy,s,op)=>`<g transform="translate(${(+dx).toFixed(1)} ${(+dy).toFixed(1)})"${op?` opacity="${op}"`:""}>${s}</g>`;
const f2_pui_W=(x1,y1,x2,y2,w=3)=>`<line x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" class="v-ink" style="stroke-width:${w};stroke-linecap:round"/>`;
/* « nom = valeur » : valeur connue (encre), ou cherchée si v est null (« nom = ? » en orange) */
const f2_pui_lab=(x,y,n,v,a="start",c="v-lab s")=>v==null?T(x,y,`${n} = ?`,"v-lab c",a):T(x,y,`${n} = ${v}`,c,a);
/* cote horizontale dont le texte est une donnée de l'énoncé */
const f2_pui_cote=(x1,x2,y,t)=>`<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((x1+x2)/2,y-6,t,"v-lab s","middle");
/* cote verticale (x, de y1 à y2), texte à droite */
const f2_pui_coteV=(x,y1,y2,t,a="start")=>`<line x1="${x}" y1="${y1.toFixed(1)}" x2="${x}" y2="${y2.toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(a==="end"?x-6:x+6,(y1+y2)/2+4,t,"v-lab s",a);
/* arc d'ellipse fléché (rotation autour d'un arbre vu de côté) ; angles en degrés croissant dans le sens horaire de l'écran */
function f2_pui_arc(cx,cy,rx,ry,a1,a2,cls,mk){
  const p=a=>[cx+rx*Math.cos(rad(a)),cy+ry*Math.sin(rad(a))], [x1,y1]=p(a1), [x2,y2]=p(a2);
  return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${rx} ${ry} 0 ${a2-a1>180?1:0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" class="${cls}"${mk?` marker-end="url(#m-${mk})"`:""}/>`;
}
/* rectangle hachuré (aire, réserve d'une batterie) */
function f2_pui_hach(x,y,w,h,st=8){
  let s=""; for(let c=st;c<w+h;c+=st){ const xa=Math.max(0,c-h), xb=Math.min(w,c); if(xb>xa+0.5) s+=L(x+xa,y+h-(c-xa),x+xb,y+h-(c-xb),"v-hatch"); }
  return s;
}
/* moteur électrique vu de côté : carcasse (x, y, 84 × 54), flasque, arbre de longueur la vers la droite (axe en y + 27) */
function f2_pui_mot(x,y,la=30,lab="M"){
  let s=`<rect x="${x}" y="${y}" width="84" height="54" rx="7" class="v-body"/>`;
  [11,20,34,43].forEach(d=>s+=L(x+8,y+d,x+76,y+d,"v-hatch"));
  s+=`<rect x="${x+84}" y="${y-4}" width="7" height="62" rx="2" class="v-box"/>`;
  if(la>0) s+=`<rect x="${x+91}" y="${y+23}" width="${la}" height="8" class="v-box"/>`;
  return s+`<circle cx="${x+42}" cy="${y+27}" r="12" class="v-box"/>`+T(x+42,y+32,lab,"v-lab","middle");
}
/* batterie (icône) : boîtier (x, y, w, h) et borne à droite ; lev = part chargée ou utilisable (remplie), res = part de réserve (hachurée, à droite) */
function f2_pui_batt(x,y,w,h,lev,res){
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="v-box"/><rect x="${x+w}" y="${(y+h*0.3).toFixed(1)}" width="6" height="${(h*0.4).toFixed(1)}" rx="1.5" class="v-box"/>`;
  const iw=w-8;
  if(lev) s+=`<rect x="${x+4}" y="${y+4}" width="${(iw*lev).toFixed(1)}" height="${h-8}" rx="2" class="m-a" fill-opacity=".3"/>`;
  if(res) s+=f2_pui_hach(x+4+iw*(1-res),y+4,iw*res,h-8,7);
  return s;
}
/* chronomètre */
function f2_pui_chrono(cx,cy,r){
  let s=`<rect x="${cx-5}" y="${cy-r-8}" width="10" height="6" rx="2" class="v-box"/>`+L(cx,cy-r-2,cx,cy-r,"v-ink")+`<circle cx="${cx}" cy="${cy}" r="${r}" class="v-wheel"/>`;
  for(let k=0;k<12;k++){ const a=k*Math.PI/6; s+=L(cx+(r-5)*Math.cos(a),cy+(r-5)*Math.sin(a),cx+(r-2)*Math.cos(a),cy+(r-2)*Math.sin(a),"v-thin"); }
  return s+L(cx,cy,cx+(r-7)*Math.sin(rad(125)),cy-(r-7)*Math.cos(rad(125)),"v-ink")+`<circle cx="${cx}" cy="${cy}" r="2.2" class="v-pt"/>`;
}
/* objets vus de côté, tournés vers la droite, sol en y = 0 (à placer avec f2_pui_g) */
function f2_pui_robot(){      /* robot mobile : roue motrice r = 17 en (24, −17), roue folle en (82, −7) */
  let s=`<rect x="0" y="-62" width="100" height="44" rx="9" class="v-body"/><rect x="72" y="-55" width="24" height="15" rx="3" class="v-box"/>`;
  s+=`<circle cx="80" cy="-47.5" r="3" class="v-pt"/><circle cx="89" cy="-47.5" r="3" class="v-pt"/>`;
  s+=L(82,-18,82,-13,"v-ink")+`<circle cx="82" cy="-7" r="7" class="v-wheel"/>`;
  return s+`<circle cx="24" cy="-17" r="17" class="v-wheel"/><circle cx="24" cy="-17" r="3.5" class="v-pt"/>`;
}
function f2_pui_trott(user){  /* trottinette électrique (batterie dans le plateau) : roues r = 13 en (14, −13) et (128, −13) */
  let s=`<rect x="10" y="-29" width="104" height="11" rx="4" class="v-body"/>`+f2_pui_W(128,-13,115,-104)+f2_pui_W(104,-104,126,-104)+L(14,-13,22,-22,"v-ink");
  s+=`<circle cx="14" cy="-13" r="13" class="v-wheel"/><circle cx="128" cy="-13" r="13" class="v-wheel"/>`;
  if(user) s+=f2_pui_W(52,-30,64,-72)+f2_pui_W(76,-30,64,-72)+f2_pui_W(64,-72,70,-108)+f2_pui_W(70,-106,108,-104)+`<circle cx="73" cy="-121" r="10" class="v-wheel"/>`;
  return s;
}
function f2_pui_velo(bcls="v-block"){  /* vélo à assistance : roues r = 26 en (26, −26) et (128, −26), batterie sur le tube oblique (centre (88, −51)) */
  const A=[26,-26], B=[66,-24], S=[54,-74], H=[110,-78], Fr=[128,-26];
  let s=`<circle cx="26" cy="-26" r="26" class="v-wheel"/><circle cx="128" cy="-26" r="26" class="v-wheel"/>`;
  [[A,B],[B,S],[S,A],[S,H],[B,H],[H,Fr]].forEach(([p,q])=>s+=f2_pui_W(p[0],p[1],q[0],q[1],2.6));
  const an=deg(Math.atan2(H[1]-B[1],H[0]-B[0])), mx=(B[0]+H[0])/2, my=(B[1]+H[1])/2;
  s+=`<rect x="${mx-19}" y="${my-7}" width="38" height="14" rx="3" class="${bcls}" transform="rotate(${an.toFixed(1)} ${mx} ${my})"/>`;
  s+=f2_pui_W(S[0],S[1],S[0]-3,S[1]-9,2.6)+f2_pui_W(S[0]-15,S[1]-10,S[0]+8,S[1]-10,4.5);
  s+=f2_pui_W(H[0],H[1],H[0]-2,H[1]-11,2.6)+f2_pui_W(H[0]-4,H[1]-11,H[0]+12,H[1]-13,3);
  return s+`<circle cx="${B[0]}" cy="${B[1]}" r="6" class="v-box"/>`;
}
function f2_pui_voiture(){    /* voiture, longueur 184 : roues r = 17 en (42, −17) et (144, −17) */
  let s=`<path d="M2 -16 L2 -44 Q6 -56 30 -58 L56 -80 Q62 -84 72 -84 L122 -84 Q132 -84 140 -76 L160 -58 Q180 -56 184 -44 L184 -16 Z" class="v-body"/>`;
  s+=`<path d="M64 -62 L76 -76 L95 -76 L95 -62 Z M101 -62 L101 -76 L124 -76 L138 -62 Z" class="v-block"/>`;
  return s+`<circle cx="42" cy="-17" r="17" class="v-wheel"/><circle cx="144" cy="-17" r="17" class="v-wheel"/><circle cx="42" cy="-17" r="4" class="v-pt"/><circle cx="144" cy="-17" r="4" class="v-pt"/>`;
}
function f2_pui_scooter(){    /* scooter électrique et son pilote : roues r = 15 en (22, −15) et (112, −15) */
  let s=`<path d="M4 -22 L4 -40 Q6 -54 26 -54 L66 -54 Q72 -54 72 -46 L72 -32 L92 -32 L98 -80 L108 -80 L116 -22 Z" class="v-body"/>`;
  s+=`<rect x="18" y="-62" width="46" height="8" rx="4" class="v-box"/>`+f2_pui_W(103,-80,103,-88)+f2_pui_W(94,-88,112,-88);
  s+=f2_pui_W(40,-62,52,-100)+f2_pui_W(52,-98,100,-88)+f2_pui_W(40,-62,70,-64)+f2_pui_W(70,-64,80,-34)+`<circle cx="56" cy="-112" r="9" class="v-wheel"/>`;
  return s+`<circle cx="22" cy="-15" r="15" class="v-wheel"/><circle cx="112" cy="-15" r="15" class="v-wheel"/>`;
}
function f2_pui_drone(){      /* drone vu de face, corps centré en (0, 0), largeur ± 92 */
  let s=`<ellipse cx="-62" cy="-18" rx="30" ry="5" class="v-box"/><ellipse cx="62" cy="-18" rx="30" ry="5" class="v-box"/>`;
  s+=L(-62,-13,-62,-6,"v-ink")+L(62,-13,62,-6,"v-ink")+f2_pui_W(-64,-4,64,-4,5);
  s+=`<rect x="-26" y="-14" width="52" height="26" rx="7" class="v-body"/>`;
  return s+L(-18,12,-30,34,"v-ink")+L(18,12,30,34,"v-ink")+L(-40,34,-20,34,"v-ink")+L(20,34,40,34,"v-ink");
}
function f2_pui_chariot(){    /* chariot chargé, poignée à l'arrière : roues r = 10 en (20, −10) et (100, −10) */
  let s=`<rect x="0" y="-30" width="120" height="10" rx="2" class="v-body"/><rect x="14" y="-66" width="56" height="36" class="v-block"/><rect x="74" y="-54" width="38" height="24" class="v-block"/>`;
  s+=f2_pui_W(2,-30,-10,-92)+f2_pui_W(-18,-92,-4,-92);
  return s+`<circle cx="20" cy="-10" r="10" class="v-wheel"/><circle cx="100" cy="-10" r="10" class="v-wheel"/>`;
}
/* place un objet : centre horizontal, haut, milieu (pour la flèche v), point de la batterie (local) */
const F2_PUI_OBJ={
  robot:  {f:()=>f2_pui_robot(),      x0:0,  x1:100, top:-62,  mid:-40, bat:[50,-40]},
  trott:  {f:()=>f2_pui_trott(true),  x0:1,  x1:141, top:-131, mid:-70, bat:[62,-24]},
  trott0: {f:()=>f2_pui_trott(false), x0:1,  x1:141, top:-104, mid:-60, bat:[62,-24]},
  chariot:{f:()=>f2_pui_chariot(),    x0:-18,x1:120, top:-92,  mid:-44, bat:[60,-25]},
  velo:   {f:()=>f2_pui_velo(),       x0:0,  x1:154, top:-91,  mid:-50, bat:[88,-51]},
  voiture:{f:()=>f2_pui_voiture(),    x0:2,  x1:184, top:-84,  mid:-34, bat:[92,-30]},
  scooter:{f:()=>f2_pui_scooter(),    x0:4,  x1:127, top:-121, mid:-48, bat:[40,-38]}
};

/* N1 : moteur alimenté par une batterie, ampèremètre et voltmètre (U, I, P ; null = cherchée) */
function f2_pui_circuit(o){
  let s=`<rect x="22" y="78" width="60" height="104" rx="6" class="v-body"/><rect x="82" y="92" width="8" height="12" rx="1.5" class="v-box"/><rect x="82" y="156" width="8" height="12" rx="1.5" class="v-box"/>`;
  s+=T(68,103,"+","v-lab","middle")+T(68,167,"−","v-lab","middle")+T(52,200,"batterie","v-cap","middle");
  s+=`<polyline points="90,98 236,98 236,116 252,116" class="v-thin"/><polyline points="90,162 236,162 236,144 252,144" class="v-thin"/>`;
  s+=`<circle cx="142" cy="98" r="16" class="v-box"/>`+T(142,103,"A","v-lab","middle")+f2_pui_lab(142,72,"I",o.I,"middle");
  s+=L(198,98,198,162,"v-thin")+`<circle cx="198" cy="98" r="2.5" class="v-pt"/><circle cx="198" cy="162" r="2.5" class="v-pt"/>`;
  s+=`<circle cx="198" cy="130" r="16" class="v-box"/>`+T(198,135,"V","v-lab","middle")+f2_pui_lab(174,135,"U",o.U,"end");
  s+=f2_pui_mot(252,103,26)+f2_pui_lab(296,82,"P",o.P,"middle")+T(296,180,"moteur","v-cap","middle");
  return svg(210,s,"Moteur alimenté par une batterie, avec un ampèremètre en série et un voltmètre à ses bornes");
}
/* N1 : arbre entraîné par un moteur (couple C, fréquence de rotation N, puissance P ; null = cherchée) */
function f2_pui_arbre(o){
  let s=f2_pui_mot(24,74,214)+`<rect x="329" y="60" width="16" height="82" rx="4" class="v-block"/>`;
  s+=T(66,152,"moteur","v-cap","middle")+T(337,160,"poulie","v-cap","middle");
  s+=f2_pui_arc(178,101,9,24,-70,235,o.N==null?"v-t":"v-f",o.N==null?"c":"f")+f2_pui_lab(178,66,"N",o.N,"middle");
  s+=f2_pui_arc(262,101,9,24,-70,235,"v-n","a")+f2_pui_lab(262,146,"C",o.C,"middle","v-lab a s");
  s+=f2_pui_lab(200,30,"P",o.P,"middle")+T(200,46,"puissance mécanique sur l'arbre","v-cap","middle");
  return svg(172,s,"Moteur entraînant un arbre : couple et fréquence de rotation");
}
/* N1 : véhicule, force motrice et vitesse */
function f2_pui_vehF(o){
  let s=ground(16,384,180)+f2_pui_g(64,180,f2_pui_voiture());
  s+=L(256,148,332,148,"v-f","f")+T(294,136,`F = ${o.F}`,"v-lab s","middle")+T(294,168,"force motrice","v-cap","middle");
  s+=L(104,58,204,58,"v-f","f")+T(154,48,`v = ${o.v}`,"v-lab s","middle");
  s+=T(262,40,"P = ?","v-lab c")+T(262,58,"puissance développée","v-cap");
  return svg(200,s,"Véhicule poussé par sa force motrice, qui avance à la vitesse v");
}
/* N1 : puissance constante pendant une durée (en min) ; l'énergie est l'aire */
function f2_pui_Pt(o){
  const X0=62,Y0=186,W=290,H=140,tm=o.t+15,sx=W/tm,sy=H/(o.P*1.35); let s="";
  for(let t=0;t<=tm;t+=15){ const x=X0+t*sx; s+=L(x,Y0,x,Y0-H,"v-grid")+T(x,Y0+16,String(t),"v-lab s","middle"); }
  const yP=Y0-o.P*sy, xt=X0+o.t*sx;
  s+=`<rect x="${X0}" y="${yP.toFixed(1)}" width="${(o.t*sx).toFixed(1)}" height="${(o.P*sy).toFixed(1)}" class="v-cone"/>`;
  s+=L(X0,Y0,X0+W+14,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k");
  s+=`<polyline points="${X0},${yP.toFixed(1)} ${xt.toFixed(1)},${yP.toFixed(1)} ${xt.toFixed(1)},${Y0}" class="v-curve"/>`;
  s+=T(X0-6,yP+4,nf(o.P,0),"v-lab s","end")+T((X0+xt)/2,(yP+Y0)/2+6,"E = ?","v-lab c","middle");
  s+=T(X0+W+14,Y0+34,"t (min)","v-cap","end")+T(X0+8,Y0-H-6,"P (W)","v-cap")+T(X0+W,Y0-H-6,"appareil en marche","v-cap","end");
  return svg(230,s,"Puissance constante de l'appareil pendant sa durée de fonctionnement");
}
/* N1 : fiche technique d'une trottinette, valeurs avec leur unité ; la valeur interrogée est encadrée */
function f2_pui_unites(o){
  let s=ground(226,392,172)+f2_pui_g(246,172,f2_pui_trott(false))+`<circle cx="260" cy="159" r="6" class="v-body"/>`;
  s+=T(12,20,"Fiche technique","v-smb");
  o.rows.forEach((r,i)=>{ const y=48+i*72; s+=T(12,y-8,r[0],"v-cap");
    r[1].forEach((v,j)=>{ const x=12+j*62, q=o.ask[0]===i&&o.ask[1]===j;
      s+=`<rect x="${x}" y="${y}" width="58" height="26" rx="4" class="${q?"v-boxq":"v-box"}"/>`+T(x+29,y+17.5,v,"v-smb","middle");
      if(q) s+=T(x+29,y+44,"?","v-lab c","middle"); }); });
  s+=L(198,61,300,143,"v-thin")+L(198,133,254,156,"v-thin")+`<circle cx="300" cy="143" r="2.5" class="v-pt"/><circle cx="254" cy="156" r="2.5" class="v-pt"/>`;
  return svg(196,s,"Fiche technique d'une trottinette électrique : batterie et moteur dans la roue arrière");
}
/* N1 : convoyeur alimenté par une batterie ; trois repères (câble, arbre de sortie du réducteur, tapis) */
function f2_pui_convoyeur(o){
  let s=ground(8,392,186);
  s+=`<rect x="12" y="128" width="46" height="58" rx="5" class="v-body"/><rect x="18" y="122" width="9" height="6" class="v-box"/><rect x="43" y="122" width="9" height="6" class="v-box"/>`+T(35,212,"batterie","v-cap","middle");
  s+=`<polyline points="22.5,122 22.5,94 132,94 132,113" class="v-thin"/><polyline points="47.5,122 47.5,102 120,102 120,113" class="v-thin"/>`;
  s+=`<rect x="110" y="177" width="14" height="9" class="v-body"/><rect x="160" y="177" width="14" height="9" class="v-body"/>`+f2_pui_mot(100,123,9)+`<rect x="113" y="113" width="26" height="10" rx="2" class="v-box"/>`+T(142,212,"moteur","v-cap","middle");
  s+=`<rect x="200" y="116" width="44" height="70" rx="4" class="v-box"/>`+T(222,212,"réducteur","v-cap","middle");
  s+=`<rect x="244" y="146" width="24" height="8" class="v-box"/>`+f2_pui_arc(256,150,6,16,-70,235,"v-f","f");
  s+=L(280,164,280,186,"v-ink")+L(372,164,372,186,"v-ink");
  s+=`<path d="M280 136 L372 136 A14 14 0 0 1 372 164 L280 164 A14 14 0 0 1 280 136 Z" class="v-box"/><circle cx="280" cy="150" r="10" class="v-wheel"/><circle cx="372" cy="150" r="10" class="v-wheel"/>`;
  s+=`<rect x="304" y="104" width="46" height="32" class="v-block"/>`+L(304,92,350,92,"v-f","f")+T(326,212,"tapis","v-cap","middle");
  s+=numLab(80,80,o.n.el)+numLab(256,112,o.n.rot)+numLab(372,92,o.n.tr);
  return svg(220,s,"Convoyeur : batterie, moteur, réducteur et tapis qui déplace une charge");
}
/* N1 et N2 : objet en mouvement (énergie cinétique) */
function f2_pui_Ec(o){
  let s=ground(16,384,176);
  if(o.k==="drone"){
    s+=f2_pui_g(176,84,f2_pui_drone())+L(278,80,350,80,"v-f","f")+T(314,68,`v = ${o.v}`,"v-lab s","middle");
    s+=T(176,142,`m = ${o.m}`,"v-lab s","middle");
  } else {
    const b=F2_PUI_OBJ[o.k], w=b.x1-b.x0, dx=176-(b.x0+w/2), xr=dx+b.x1;
    s+=f2_pui_g(dx,176,b.f())+L(xr+12,176+b.mid,xr+86,176+b.mid,"v-f","f")+T(xr+49,176+b.mid-12,`v = ${o.v}`,"v-lab s","middle");
    s+=T(dx+b.x0+w/2,176+b.top-10,`m = ${o.m}`,"v-lab s","middle");
  }
  s+=T(20,34,"Ec = ?","v-lab c");
  return svg(200,s,"Objet en mouvement : masse m et vitesse v");
}
/* N1 : potence de levage ; charge au départ (pointillés) et à l'arrivée */
function f2_pui_levage(o){
  let s=ground(16,384,200)+`<rect x="44" y="192" width="46" height="8" class="v-body"/><rect x="60" y="20" width="14" height="172" class="v-body"/>`;
  s+=`<rect x="60" y="40" width="246" height="10" class="v-body"/>`+L(67,22,296,40,"v-thin");
  s+=`<rect x="222" y="50" width="26" height="14" rx="2" class="v-box"/>`+L(235,64,235,96,"v-ink")+T(254,61,"treuil","v-cap");
  s+=`<rect x="209" y="96" width="52" height="40" rx="2" class="v-block"/><rect x="209" y="160" width="52" height="40" rx="2" class="v-dash"/>`;
  s+=L(261,136,336,136,"v-dash")+f2_pui_coteV(326,200,136,`h = ${o.h}`);
  s+=T(201,120,`m = ${o.m}`,"v-lab s","end")+T(201,184,"départ","v-cap","end")+T(201,102,"arrivée","v-cap","end");
  s+=T(296,96,"ΔEp = ?","v-lab c");
  return svg(214,s,"Charge levée d'une hauteur h par une potence");
}
/* N1 : courant constant pendant t heures ; la charge électrique est l'aire hachurée */
function f2_pui_It(o){
  const X0=62,Y0=180,W=290,H=130,tm=o.t+1,sx=W/tm,sy=H/(o.I*1.4); let s="";
  for(let t=0;t<=tm;t++){ const x=X0+t*sx; s+=L(x,Y0,x,Y0-H,"v-grid")+T(x,Y0+16,String(t),"v-lab s","middle"); }
  const yI=Y0-o.I*sy, xt=X0+o.t*sx;
  s+=f2_pui_hach(X0,yI,o.t*sx,o.I*sy,9)+L(X0,Y0,X0+W+14,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k");
  s+=`<polyline points="${X0},${yI.toFixed(1)} ${xt.toFixed(1)},${yI.toFixed(1)} ${xt.toFixed(1)},${Y0}" class="v-curve"/>`+T(X0-6,yI+4,nf(o.I,1),"v-lab s","end");
  const cx=(X0+xt)/2, cy=(yI+Y0)/2; s+=`<rect x="${(cx-36).toFixed(1)}" y="${(cy-14).toFixed(1)}" width="72" height="26" rx="4" class="v-box"/>`+T(cx,cy+5,"Q = ?","v-lab c","middle");
  s+=T(X0+W+14,Y0+34,"t (h)","v-cap","end")+T(X0+8,Y0-H-6,"I (A)","v-cap")+T(X0+W,Y0-H-6,"courant absorbé par le moteur","v-cap","end");
  return svg(224,s,"Courant constant absorbé par le moteur en fonction du temps");
}
/* N1 : vélo à assistance sur un trajet de d km */
function f2_pui_vae(o){
  let s=ground(16,384,160)+f2_pui_g(24,160,f2_pui_velo("v-boxq"));
  s+=L(360,160,360,96,"v-ink")+`<path d="M360 96 L384 104 L360 112 Z" class="v-block"/>`;
  s+=L(50,164,50,196,"v-dash")+L(360,164,360,196,"v-dash")+f2_pui_cote(50,360,190,`d = ${o.d}`);
  s+=L(120,104,178,70,"v-thin")+T(182,62,`consommation : ${o.c}`,"v-lab s")+T(182,88,"E prélevée = ?","v-lab c");
  return svg(204,s,"Vélo à assistance électrique sur un trajet de longueur d");
}
/* N1 : moteur qui fournit une énergie E pendant une durée t */
function f2_pui_Et(o){
  let s=f2_pui_mot(30,76,34)+T(72,152,"moteur","v-cap","middle");
  s+=L(170,103,330,103,"v-f","f")+T(250,126,`E = ${o.E}`,"v-lab s","middle")+T(250,142,"énergie fournie","v-cap","middle");
  s+=f2_pui_chrono(222,54,18)+T(250,59,`t = ${o.t}`,"v-lab s");
  s+=T(30,40,"P moyenne = ?","v-lab c");
  return svg(160,s,"Moteur qui fournit une énergie E pendant une durée t");
}
/* N1 : convertisseur d'énergie : entrée ? → objet → sortie ? */
function f2_pui_conv(k){
  let s=L(292,110,382,110,"v-t","c")+T(337,96,"énergie ?","v-lab c","middle")+T(337,132,"sortie","v-cap","middle");
  if(k!==2) s+=L(18,110,108,110,"v-t","c")+T(63,96,"énergie ?","v-lab c","middle")+T(63,132,"entrée","v-cap","middle");
  const cap=["moteur électrique","panneau photovoltaïque","batterie qui se décharge","génératrice","résistance chauffante"][k];
  if(k===0) s+=L(112,104,140,104,"v-thin")+L(112,116,140,116,"v-thin")+f2_pui_mot(140,83,40);
  else if(k===1){ s+=`<circle cx="44" cy="40" r="13" class="v-box"/>`;
    for(let a=0;a<8;a++){ const c=Math.cos(a*Math.PI/4), n=Math.sin(a*Math.PI/4); s+=L(44+18*c,40+18*n,44+25*c,40+25*n,"v-thin"); }
    s+=`<polygon points="132,140 236,140 262,76 158,76" class="v-body"/>`;
    for(let i=1;i<4;i++) s+=L(132+26*i,140,158+26*i,76,"v-thin");
    s+=L(144.2,110,248.2,110,"v-thin")+L(197,140,197,176,"v-ink")+L(180,176,214,176,"v-ink")+L(248.2,110,288,110,"v-thin"); }
  else if(k===2) s+=f2_pui_batt(110,72,170,76)+T(195,108,"énergie ?","v-lab c","middle")+T(195,128,"stockée","v-cap","middle")+L(286,104,290,104,"v-thin")+L(286,116,290,116,"v-thin");
  else if(k===3){ s+=f2_pui_mot(180,83,0,"G")+`<rect x="146" y="106" width="34" height="8" class="v-box"/>`+f2_pui_W(146,110,146,78,6)+f2_pui_W(146,78,128,78,5)+f2_pui_arc(166,110,6,16,-70,235,"v-f","f");
    s+=L(271,104,290,104,"v-thin")+L(271,116,290,116,"v-thin"); }
  else { s+=`<rect x="150" y="74" width="100" height="72" rx="6" class="v-body"/>`+`<polyline points="112,100 164,100 169,90 179,110 189,90 199,110 209,90 219,110 229,90 234,100 238,100 238,120 112,120" class="v-ink"/>`; }
  s+=T(200,200,cap,"v-cap","middle");
  return svg(212,s,`Conversion d'énergie réalisée par : ${cap}`);
}
/* N2 : batterie d'un objet, énergie en Wh à convertir (vélo et trottinette tournés vers la gauche : le trait de rappel ne croise rien) */
function f2_pui_battE(o){
  let s=ground(10,200,166);
  if(o.k==="drone") s+=f2_pui_g(100,96,f2_pui_drone())+`<rect x="88" y="72" width="24" height="10" rx="2" class="v-boxq"/>`;
  else { const b=F2_PUI_OBJ[o.k], inv=o.k!=="robot", dx=inv?104+(b.x0+b.x1)/2:104-(b.x0+b.x1)/2;
    const d=o.k==="velo"?f2_pui_velo("v-boxq"):b.f(), P=inv?[dx-b.bat[0],166+b.bat[1]]:[dx+74,135], ty=inv?93:118;
    s+=inv?`<g transform="translate(${dx.toFixed(1)} 166) scale(-1 1)">${d}</g>`:f2_pui_g(dx,166,d)+`<rect x="${dx+46}" y="130" width="28" height="10" rx="2" class="v-boxq"/>`;
    s+=L(P[0],P[1],222,ty,"v-thin")+`<circle cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="2.5" class="v-pt"/>`; }
  s+=f2_pui_batt(222,58,140,70)+`<rect x="238" y="70" width="108" height="46" rx="3" class="v-block"/>`+T(292,99,o.E,"v-lab","middle");
  s+=T(292,46,"batterie","v-cap","middle")+T(292,154,"E = ? J","v-lab c","middle");
  return svg(186,s,`Batterie ${o.obj} : énergie stockée en Wh`);
}
/* N2 : batterie, tension et capacité sur l'étiquette */
function f2_pui_battUQ(o){
  let s=`<rect x="90" y="44" width="210" height="96" rx="9" class="v-box"/><rect x="300" y="74" width="10" height="36" rx="2" class="v-box"/>`+T(318,82,"+","v-lab s");
  s+=`<rect x="112" y="58" width="166" height="68" rx="4" class="v-block"/>`+T(195,87,o.U,"v-lab","middle")+T(195,113,o.Q,"v-lab","middle");
  s+=T(195,32,"batterie","v-cap","middle")+T(195,168,"énergie stockée : E = ?","v-lab c","middle");
  return svg(182,s,"Batterie : tension et capacité indiquées sur l'étiquette");
}
/* N2 : batterie et profondeur de décharge, système alimenté */
function f2_pui_dod(o){
  const x=20,y=64,w=226,h=58,iw=w-8,xu=x+4+iw*o.p/100;
  let s=f2_pui_batt(x,y,w,h,o.p/100,1-o.p/100)+T(x,y-14,`batterie : E = ${o.E}`,"v-lab s");
  s+=T((x+4+xu)/2,y+h/2+5,`${o.p} % utilisables`,"v-smb","middle")+T((xu+x+w-4)/2,y+h+18,"réserve","v-cap","middle");
  s+=L(x+w+10,y+h/2,298,y+h/2,"v-thin","k")+rbox(300,y+6,88,h-12,["système"])+T(344,y+h+20,`P = ${o.P}`,"v-lab s","middle");
  s+=T(200,180,"autonomie : t = ?","v-lab c","middle");
  return svg(194,s,"Batterie dont seule une partie de l'énergie est utilisable, qui alimente un système");
}
/* N2 : trottinette qui vide sa batterie sur d km */
function f2_pui_trottD(o){
  let s=ground(16,384,168)+f2_pui_g(24,168,f2_pui_trott(true));
  s+=L(360,168,360,108,"v-ink")+`<path d="M360 108 L384 116 L360 124 Z" class="v-block"/>`;
  s+=L(38,172,38,204,"v-dash")+L(360,172,360,204,"v-dash")+f2_pui_cote(38,360,198,`d = ${o.d}`);
  s+=T(186,36,`batterie : ${o.U} · ${o.Q}`,"v-lab s");
  s+=f2_pui_batt(186,50,40,18,1)+T(240,64,"pleine au départ","v-cap")+f2_pui_batt(186,76,40,18)+T(240,90,"vide à l'arrivée","v-cap");
  s+=T(186,132,"consommation = ?","v-lab c");
  return svg(210,s,"Trottinette électrique qui vide entièrement sa batterie sur un trajet de longueur d");
}
/* N2 : recharge d'une batterie à courant constant */
function f2_pui_charge(o){
  const x=16,y=58,w=190,h=64,iw=w-8,xf=x+4+iw*o.soc/100;
  let s=f2_pui_batt(x,y,w,h,o.soc/100)+`<rect x="${(xf+2).toFixed(1)}" y="${y+4}" width="${(x+w-4-xf-2).toFixed(1)}" height="${h-8}" rx="2" class="v-boxq"/>`;
  s+=T((xf+x+w-4)/2,y+h/2+5,"à recharger","v-smb","middle")+T(x,y-14,`capacité : Q = ${o.Q}`,"v-lab s")+T(x,y+h+20,`chargée à ${o.soc} %`,"v-lab s");
  s+=rbox(300,y+6,88,h-12,["chargeur"])+L(298,y+h/2,218,y+h/2,"v-el","a")+T(258,y+h/2-10,`I = ${o.I}`,"v-lab a s","middle");
  s+=T(200,178,"durée de charge : t = ?","v-lab c","middle");
  return svg(192,s,"Batterie partiellement chargée, rechargée à courant constant");
}
/* N2 : ascenseur, cabine chargée qui monte de h */
function f2_pui_ascenseur(o){
  const yg=232,H=150,n=Math.round(o.h/3),sp=H/n,yb=yg-H; let s=ground(16,384,yg);
  s+=`<rect x="100" y="26" width="190" height="${yg-26}" class="v-body"/><rect x="166" y="26" width="58" height="${yg-26}" class="v-box"/>`;
  for(let k=1;k<=n;k++){ const y=yg-k*sp; s+=L(100,y,166,y,"v-thin")+L(224,y,290,y,"v-thin"); }
  s+=`<rect x="160" y="8" width="70" height="18" rx="2" class="v-box"/>`+T(195,21,"treuil","v-cap","middle");
  s+=L(195,26,195,yb-44,"v-ink")+`<rect x="173" y="${yb-44}" width="44" height="44" rx="2" class="v-block"/><rect x="173" y="${yg-44}" width="44" height="44" rx="2" class="v-dash"/>`;
  s+=L(217,yb,340,yb,"v-dash")+f2_pui_coteV(332,yg,yb,`h = ${o.h} m`);
  s+=T(94,yb-16,"arrivée","v-cap","end")+T(94,yg-16,"départ","v-cap","end");
  s+=T(298,40,"ΔEp = ?","v-lab c")+T(298,64,`m = ${o.m}`,"v-lab s");
  return svg(250,s,"Cabine d'ascenseur chargée qui monte d'une hauteur h");
}
/* N2 : bilan de puissance d'un moteur */
function f2_pui_bilan(o){
  let s=f2_pui_mot(150,72,30)+T(192,58,`η = ${o.eta}`,"v-lab s","middle");
  s+=L(16,99,146,99,"v-t","c")+T(16,86,"P absorbée = ?","v-lab c")+T(16,122,`U = ${o.U}`,"v-lab s")+T(94,122,"I = ?","v-lab c");
  s+=L(276,99,384,99,"v-f","f")+T(384,86,`P utile = ${o.Pu}`,"v-lab s","end")+T(384,122,"mécanique","v-cap","end");
  s+=L(192,130,192,172,"v-f","f")+T(200,168,"pertes","v-cap");
  return svg(184,s,"Bilan de puissance du moteur : puissance absorbée, puissance utile, pertes");
}
/* N3 : vélo à assistance, batterie, consommation et exigence d'autonomie */
function f2_pui_vaeAuto(o){
  let s=ground(16,384,166)+f2_pui_g(16,166,f2_pui_velo("v-boxq"));
  s+=L(360,166,360,108,"v-ink")+`<path d="M360 108 L384 116 L360 124 Z" class="v-block"/>`;
  s+=L(42,170,42,206,"v-dash")+L(360,170,360,206,"v-dash")+f2_pui_cote(42,360,200,`exigence : au moins ${o.Dx} km`);
  s+=L(110,108,180,42,"v-thin")+f2_pui_batt(184,26,62,24,o.dod/100,1-o.dod/100)+T(260,36,`${o.U} V · ${o.Q} Ah`,"v-lab s")+T(260,52,`${o.dod} % utilisables`,"v-cap");
  s+=T(184,82,`consommation : ${o.c} Wh/km`,"v-lab s")+T(184,106,"autonomie : d = ?","v-lab c");
  return svg(214,s,"Vélo à assistance : batterie, consommation et exigence d'autonomie");
}
/* N3 : voiture qui freine, énergie renvoyée à la batterie */
function f2_pui_recup(o){
  let s=ground(10,206,170)+f2_pui_g(12,170,f2_pui_voiture());
  s+=L(34,52,154,52,"v-f","f")+T(94,40,`v : ${o.V} → 0`,"v-lab s","middle")+T(105,76,`m = ${o.m}`,"v-lab s","middle");
  s+=rbox(226,22,162,38,["énergie cinétique Ec"])+L(307,60,307,124,"v-el","a")+T(314,96,`${o.p} % de Ec`,"v-lab a s");
  s+=rbox(226,126,162,38,["batterie"])+T(307,192,"E récupérée = ?","v-lab c","middle");
  return svg(206,s,"Voiture électrique qui freine : une partie de l'énergie cinétique revient à la batterie");
}
/* N3 : drone en vol stationnaire */
function f2_pui_droneVol(o){
  let s=f2_pui_g(108,84,f2_pui_drone())+`<rect x="95" y="60" width="26" height="10" rx="2" class="v-boxq"/>`+T(108,142,"vol stationnaire","v-cap","middle");
  s+=L(121,62,206,38,"v-thin")+T(212,32,"batterie","v-cap")+T(212,50,`${o.U} V · ${o.Q} Ah`,"v-lab s");
  s+=f2_pui_batt(212,60,44,16,0.8,0.2)+T(270,73,"80 % utilisables","v-cap");
  s+=T(212,104,`I = ${o.I}`,"v-lab s")+T(212,120,"courant absorbé","v-cap");
  s+=T(212,146,"exigence : vol stationnaire","v-cap")+T(212,162,`d'au moins ${o.tx} min`,"v-lab s");
  s+=T(16,180,"P = ?","v-lab c")+T(16,204,"durée de vol = ?","v-lab c");
  return svg(214,s,"Drone en vol stationnaire alimenté par sa batterie");
}
/* N3 : scooter qui accélère depuis l'arrêt */
function f2_pui_accel(o){
  let s=ground(16,384,160)+f2_pui_g(14,160,f2_pui_scooter(),".45")+f2_pui_g(250,160,f2_pui_scooter());
  s+=L(156,100,234,100,"v-f","f")+T(195,90,`Δt = ${o.t}`,"v-lab s","middle");
  s+=T(80,186,"départ : v = 0","v-lab s","middle")+T(312,186,`v = ${o.V}`,"v-lab s","middle");
  s+=T(16,24,`m = ${o.m} (avec le pilote)`,"v-lab s")+T(384,24,"Ec = ?","v-lab c","end");
  return svg(198,s,"Scooter électrique qui accélère depuis l'arrêt");
}
/* N3 : plateforme élévatrice à ciseaux */
function f2_pui_ciseaux(o){
  const yg=246; let s=ground(16,384,yg);
  s+=`<rect x="104" y="214" width="236" height="16" rx="3" class="v-body"/><circle cx="126" cy="237" r="9" class="v-wheel"/><circle cx="318" cy="237" r="9" class="v-wheel"/>`;
  s+=`<rect x="300" y="196" width="34" height="18" rx="2" class="v-box"/>`+T(317,209.5,"M","v-lab s","middle");
  [[128,214,292,165],[292,214,128,165],[128,165,292,116],[292,165,128,116]].forEach(b=>s+=f2_pui_W(b[0],b[1],b[2],b[3],3.5));
  s+=piv(210,189.5)+piv(210,140.5);
  s+=`<rect x="110" y="104" width="200" height="12" rx="2" class="v-body"/>`+L(116,104,116,70,"v-ink")+L(304,104,304,70,"v-ink")+L(116,70,304,70,"v-ink")+L(116,87,304,87,"v-thin");
  s+=`<rect x="180" y="74" width="60" height="30" class="v-block"/>`;
  s+=L(104,116,86,116,"v-dash")+L(110,214,86,214,"v-dash")+f2_pui_coteV(92,214,116,`h = ${o.h}`,"end");
  s+=T(16,24,`m = ${o.m} (chargée)`,"v-lab s")+T(384,24,`P utile = ${o.P}`,"v-lab s","end")+T(384,48,"durée de montée : t = ?","v-lab c","end");
  return svg(262,s,"Plateforme élévatrice à ciseaux qui s'élève d'une hauteur h");
}
/* N3 : robot qui monte une pente à vitesse constante (roue motrice de rayon R) */
function f2_pui_pente(o){
  const thd=Math.max(o.al,14), th=rad(thd), A=[24,214], c=Math.cos(th), sn=Math.sin(th);
  const rot=(x,y)=>{ const dx=x-A[0], dy=y-A[1]; return [A[0]+dx*c+dy*sn, A[1]-dx*sn+dy*c]; };
  let s=`<polygon points="${A[0]},${A[1]} 384,${A[1]} 384,${(A[1]-360*Math.tan(th)).toFixed(1)}" class="v-body"/>`+ground(10,390,A[1]);
  let g=`<rect x="180" y="134" width="130" height="50" rx="9" class="v-body"/><rect x="282" y="142" width="22" height="14" rx="3" class="v-box"/>`;
  g+=L(290,184,290,198,"v-ink")+`<circle cx="290" cy="206" r="8" class="v-wheel"/><circle cx="206" cy="188" r="26" class="v-wheel"/><circle cx="206" cy="188" r="4" class="v-pt"/>`;
  g+=`<line x1="206" y1="188" x2="206" y2="213" class="v-cote" marker-end="url(#m-d)"/>`;
  g+=`<path d="M${(206+36*Math.cos(rad(140))).toFixed(1)} ${(188+36*Math.sin(rad(140))).toFixed(1)} A36 36 0 0 1 ${(206+36*Math.cos(rad(235))).toFixed(1)} ${(188+36*Math.sin(rad(235))).toFixed(1)}" class="v-t" marker-end="url(#m-c)"/>`;
  g+=L(214,118,300,118,"v-f","f");
  s+=`<g transform="rotate(${(-thd).toFixed(2)} ${A[0]} ${A[1]})">${g}</g>`;
  const pv=rot(206,122), pm=rot(245,163), pr=rot(164,202), pc=rot(160,150);
  s+=T(pv[0],pv[1],`v = ${o.v}`,"v-lab s","end")+T(pm[0],pm[1],`m = ${o.m}`,"v-lab s","middle")+T(pr[0],pr[1],`R = ${o.R}`,"v-lab s","end")+T(pc[0],pc[1],"C = ?","v-lab c","end");
  s+=`<path d="M${A[0]+70} ${A[1]} A70 70 0 0 0 ${(A[0]+70*c).toFixed(1)} ${(A[1]-70*sn).toFixed(1)}" class="v-cote"/>`+T(A[0]+82,A[1]-8,"α","v-lab s");
  s+=T(A[0],A[1]+30,`α = ${o.al}°${thd>o.al?" (figure non à l'échelle)":""}`,"v-cap");
  return svg(250,s,"Robot qui monte une pente à vitesse constante");
}
/* N3 : borne de recharge autonome alimentée par des panneaux photovoltaïques */
function f2_pui_borne(o){
  let s=`<circle cx="34" cy="32" r="12" class="v-box"/>`;
  for(let a=0;a<8;a++){ const c=Math.cos(a*Math.PI/4), n=Math.sin(a*Math.PI/4); s+=L(34+16*c,32+16*n,34+22*c,32+22*n,"v-thin"); }
  s+=`<polygon points="36,150 140,150 164,94 60,94" class="v-body"/>`;
  for(let i=1;i<4;i++) s+=L(36+26*i,150,60+26*i,94,"v-thin");
  s+=L(48,122,152,122,"v-thin")+L(100,150,100,176,"v-ink")+L(82,176,118,176,"v-ink");
  s+=T(192,32,"nombre de panneaux : n = ?","v-lab c","middle")+T(100,198,`1 panneau : ${o.Pc}`,"v-lab s","middle")+T(100,216,`pendant ${o.h} par jour`,"v-cap","middle");
  s+=L(160,124,214,124,"v-el","a")+f2_pui_batt(218,106,58,36)+T(250,96,"stockage","v-cap","middle")+T(250,166,`η = ${o.eta}`,"v-lab s","middle");
  s+=L(290,124,318,124,"v-el","a")+`<rect x="322" y="74" width="42" height="102" rx="6" class="v-body"/><rect x="330" y="86" width="26" height="18" rx="2" class="v-box"/>`;
  s+=`<path d="M364 128 Q384 134 380 160" class="v-ink"/>`+`<rect x="374" y="160" width="12" height="10" rx="2" class="v-box"/>`+L(310,176,390,176,"v-ink");
  s+=T(343,42,"besoin","v-cap","middle")+T(343,60,`${o.Ej}/jour`,"v-lab s","middle");
  return svg(224,s,"Borne de recharge autonome : panneaux photovoltaïques, stockage, borne");
}

/* =====================================================================
   ener-puissance : puissances, énergies, batteries, bilans
   ===================================================================== */
const E1=[
/* P = U·I */
()=>{ const U=rnd([12,24,36,48]), I=rnd([2.5,5,8,12]), P=U*I;
  return {fig:f2_pui_circuit({U:`${U} V`,I:`${nf(I,1)} A`,P:null}),q:`Un moteur est alimenté sous ${U} V et absorbe ${nf(I,1)} A. Calcule la puissance électrique qu'il reçoit.`,type:"num",ans:P,tolR:0.02,unit:"W",
    expl:`${F("P = U·I")} = ${U} × ${nf(I,1)} = ${FR(P,"W")}.`}; },
/* P = C·ω */
()=>{ const C=rnd([0.5,1.2,2,5,12]), N=rnd([900,1500,2800,3000]), w=N*2*Math.PI/60, P=C*w;
  return {fig:f2_pui_arbre({C:`${nf(C,1)} N·m`,N:`${nf(N,0)} tr/min`,P:null}),q:`Un arbre transmet un couple de ${nf(C,1)} N·m à ${nf(N,0)} tr/min. Calcule la puissance mécanique transmise.`,type:"num",ans:P,tolR:0.02,unit:"W",
    expl:`ω = ${nf(N,0)} × 2π / 60 = ${nf(w,2)} rad/s ; ${F("P = C·ω")} = ${nf(C,1)} × ${nf(w,2)} = ${FR(P,"W")}. Il faut ω en rad/s.`}; },
/* P = F·v */
()=>{ const Fv=rnd([80,150,300,1200]), v=rnd([9,18,25,36]), P=Fv*v/3.6;
  return {fig:f2_pui_vehF({F:`${nf(Fv,0)} N`,v:`${v} km/h`}),q:`Un véhicule avance à ${v} km/h avec une force motrice de ${nf(Fv,0)} N. Calcule la puissance mécanique qu'il développe.`,type:"num",ans:P,tolR:0.02,unit:"W",
    expl:`v = ${v} / 3,6 = ${nf(v/3.6,3)} m/s ; ${F("P = F·v")} = ${nf(Fv,0)} × ${nf(v/3.6,3)} = ${FR(P,"W")}.`}; },
/* E = P·t en Wh */
()=>{ const P=rnd([250,500,1200]), t=rnd([15,30,45,90]), E=P*t/60;
  return {fig:f2_pui_Pt({P,t}),q:`Un appareil de ${nf(P,0)} W fonctionne pendant ${t} min. Calcule l'énergie qu'il consomme, en Wh.`,type:"num",ans:E,tolR:0.02,unit:"Wh",
    expl:`t = ${t} / 60 = ${nf(t/60,3)} h ; ${F("E = P·t")} = ${nf(P,0)} × ${nf(t/60,3)} = ${FR(E,"Wh")}.`}; },
/* unités et grandeurs, lues sur la fiche technique d'une trottinette */
()=>{ const U=[["Wh","une énergie"],["Ah","une charge électrique"],["W","une puissance"],["N·m","un couple"],["rad/s","une vitesse angulaire"]];
  const Ub=rnd([36,48]), Qb=rnd([7.5,10,12.5]), Pm=rnd([250,350,500]), w=rnd([50,60]), Cm=Math.round(Pm/w*10)/10;
  const val={Wh:`${nf(Ub*Qb,0)} Wh`,Ah:`${nf(Qb,1)} Ah`,W:`${Pm} W`,"N·m":`${nf(Cm,1)} N·m`,"rad/s":`${w} rad/s`}, pos={Ah:[0,1],Wh:[0,2],W:[1,0],"N·m":[1,1],"rad/s":[1,2]};
  const k=ri(0,4), u=U[k][0], m=mc(U[k][1],shuffle(U.filter((_,i)=>i!==k&&!(u==="N·m"&&i===0))).slice(0,3).map(x=>x[1]));
  const fig=f2_pui_unites({rows:[["batterie (dans le plateau)",[`${Ub} V`,val.Ah,val.Wh]],["moteur (dans la roue arrière)",[val.W,val["N·m"],val["rad/s"]]]],ask:pos[u]});
  return {fig,q:`Sur la fiche technique de cette trottinette électrique, quelle grandeur la valeur « ${val[u]} » indique-t-elle ?`,type:"ch",...m,grid:true,
    expl:`C'est l'unité qui le dit : Wh → énergie (1 Wh = 3 600 J) ; Ah → charge électrique ; W → puissance ; N·m → couple ; rad/s → vitesse angulaire. Ici : ${F(val[u]+" → "+U[k][1])}.`}; },
/* choisir la relation de puissance selon l'endroit de la chaîne (convoyeur) */
()=>{ const S=[["el","le câble qui relie la batterie au moteur (puissance électrique)","la tension et le courant","P = U·I"],["rot","l'arbre de sortie du réducteur, qui tourne","le couple et la vitesse angulaire","P = C·ω"],["tr","le tapis, qui tire la charge en ligne droite","la force et la vitesse linéaire","P = F·v"]];
  const nu=shuffle(["1","2","3"]), n={el:nu[0],rot:nu[1],tr:nu[2]}, Sk=rnd(S), r=n[Sk[0]];
  const m=mc(Sk[3],["P = C·ω","P = F·v","P = U·I","P = ½·m·v²"].filter(x=>x!==Sk[3]));
  return {fig:f2_pui_convoyeur({n}),q:`Sur ce convoyeur, quelle relation utiliser pour calculer la puissance transmise au repère ${r} ?`,type:"ch",...m,grid:true,
    expl:`Le repère ${r} est ${Sk[1]} : les grandeurs disponibles sont ${Sk[2]}, donc ${F(Sk[3])}. Une puissance est le produit d'un effort par une vitesse (ou d'une tension par un courant) ; ½·m·v² est une énergie, pas une puissance.`}; },
/* énergie cinétique */
()=>{ const o=rnd([["d'un robot",25,"robot"],["d'une trottinette avec son utilisateur",95,"trott"],["d'un chariot",40,"chariot"],["d'un drone",1.5,"drone"]]), v=rnd([1.5,2,3,4,6]), Ec=0.5*o[1]*v*v;
  return {fig:f2_pui_Ec({k:o[2],m:`${nf(o[1],1)} kg`,v:`${nf(v,1)} m/s`}),q:`Calcule l'énergie cinétique ${o[0]} de masse ${nf(o[1],1)} kg qui se déplace à ${nf(v,1)} m/s.`,type:"num",ans:Ec,tolR:0.02,unit:"J",
    expl:`${F("Ec = ½·m·v²")} = 0,5 × ${nf(o[1],1)} × ${nf(v,1)}² = ${FR(Ec,"J")}.`}; },
/* énergie potentielle */
()=>{ const m=rnd([80,100,250]), h=rnd([2,5,12]), Ep=m*g*h;
  return {fig:f2_pui_levage({m:`${m} kg`,h:`${h} m`}),q:`Quelle énergie potentielle de pesanteur gagne une charge de ${m} kg levée de ${h} m ?`,type:"num",ans:Ep,tolR:0.02,unit:"J",
    expl:`${F("Ep = m·g·h")} = ${m} × 9,81 × ${h} = ${FR(Ep,"J")}.`}; },
/* charge électrique Q = I·t */
()=>{ const I=rnd([0.5,1.5,2,4]), t=rnd([2,3,5,8]), Q=I*t;
  return {fig:f2_pui_It({I,t}),q:`Un moteur absorbe un courant constant de ${nf(I,1)} A pendant ${t} h. Quelle charge électrique a-t-il prélevée à la batterie, en Ah ?`,type:"num",ans:Q,tolR:0.02,unit:"Ah",
    expl:`${F("Q = I·t")} = ${nf(I,1)} A × ${t} h = ${FR(Q,"Ah")}.`}; },
/* consommation en Wh/km → énergie */
()=>{ const c=rnd([8,10,12,15]), d=rnd([12,18,25,40]), E=c*d;
  return {fig:f2_pui_vae({c:`${c} Wh/km`,d:`${d} km`}),q:`Un vélo à assistance consomme en moyenne ${c} Wh/km. Quelle énergie prélève-t-il à sa batterie sur un trajet de ${d} km ?`,type:"num",ans:E,tolR:0.02,unit:"Wh",
    expl:`${F("E = consommation × distance")} = ${c} Wh/km × ${d} km = ${FR(E,"Wh")}.`}; },
/* P = E / t */
()=>{ const E=rnd([1800,2400,4500,9000]), t=rnd([6,12,15,30]), P=E/t;
  return {fig:f2_pui_Et({E:`${nf(E,0)} J`,t:`${t} s`}),q:`Un moteur fournit une énergie de ${nf(E,0)} J en ${t} s. Calcule sa puissance moyenne.`,type:"num",ans:P,tolR:0.02,unit:"W",
    expl:`${F("P = E / t")} = ${nf(E,0)} / ${t} = ${FR(P,"W")}.`}; },
/* conversions d'énergie */
()=>{ const C=[["un moteur électrique","électrique → mécanique"],["un panneau photovoltaïque","lumineuse → électrique"],["une batterie qui se décharge","chimique → électrique"],["une génératrice","mécanique → électrique"],["une résistance chauffante","électrique → thermique"]];
  const k=ri(0,4), m=mc(C[k][1],shuffle(C.filter((_,i)=>i!==k)).slice(0,3).map(x=>x[1]));
  return {fig:f2_pui_conv(k),q:`Quelle conversion d'énergie réalise ${C[k][0]} ?`,type:"ch",...m,grid:true,
    expl:`${C[k][0].charAt(0).toUpperCase()+C[k][0].slice(1)} réalise la conversion ${F(C[k][1])}.`}; }
];

const E2=[
/* Wh → J */
()=>{ const o=rnd([[50,"d'un drone","drone"],[120,"d'un robot","robot"],[360,"d'un vélo à assistance","velo"],[500,"d'une trottinette électrique","trott0"]]), E=o[0], J=E*3600;
  return {fig:f2_pui_battE({k:o[2],E:`${E} Wh`,obj:o[1]}),q:`La batterie ${o[1]} stocke ${E} Wh. Convertis cette énergie en joules.`,type:"num",ans:J,tolR:0.02,unit:"J",
    expl:`1 Wh = 1 W × 3 600 s = 3 600 J : ${E} Wh = ${E} × 3 600 = ${FR(J,"J")}.`}; },
/* énergie d'une batterie E = U·Q */
()=>{ const U=rnd([14.8,24,36,48]), Q=rnd([5,7.8,10,20]), E=U*Q;
  return {fig:f2_pui_battUQ({U:`${nf(U,1)} V`,Q:`${nf(Q,1)} Ah`}),q:`Une batterie de ${nf(U,1)} V a une capacité de ${nf(Q,1)} Ah. Calcule l'énergie qu'elle stocke.`,type:"num",ans:E,tolR:0.02,unit:"Wh",
    expl:`${F("E = U·Q")} = ${nf(U,1)} V × ${nf(Q,1)} Ah = ${FR(E,"Wh")}.`}; },
/* autonomie avec profondeur de décharge */
()=>{ const E=rnd([180,360,500,720]), P=rnd([90,120,150,250]), pr=rnd([0.7,0.8,0.9]), t=E*pr/P;
  return {fig:f2_pui_dod({E:`${E} Wh`,P:`${P} W`,p:pct(pr)}),q:`Une batterie de ${E} Wh alimente un système de ${P} W, avec une profondeur de décharge limitée à ${pct(pr)} %. Calcule l'autonomie obtenue.`,type:"num",ans:t,tolR:0.02,unit:"h",
    expl:`E utile = ${nf(pr,1)} × ${E} = ${nf(E*pr,0)} Wh ; ${F("t = E_utile / P")} = ${nf(E*pr,0)} / ${P} = ${FR(t,"h")}.`}; },
/* énergie cinétique avec km/h */
()=>{ const o=rnd([[90,[18,25],"trott"],[200,[25,30,45],"scooter"],[1468,[30,50],"voiture"]]), m=o[0], v=rnd(o[1]), vs=v/3.6, Ec=0.5*m*vs*vs;
  const q={trott:`Une trottinette électrique et son utilisateur (${m} kg au total) roulent à ${v} km/h. Calcule l'énergie cinétique de l'ensemble.`,scooter:`Un scooter électrique et son pilote (${m} kg au total) roulent à ${v} km/h. Calcule l'énergie cinétique de l'ensemble.`,voiture:`Une voiture électrique de ${nf(m,0)} kg roule à ${v} km/h. Calcule son énergie cinétique.`}[o[2]];
  return {fig:f2_pui_Ec({k:o[2],m:`${nf(m,0)} kg`,v:`${v} km/h`}),q,type:"num",ans:Ec,tolR:0.02,unit:"J",
    expl:`v = ${v} / 3,6 = ${nf(vs,3)} m/s ; ${F("Ec = ½·m·v²")} = 0,5 × ${nf(m,0)} × ${nf(vs,3)}² = ${FR(Ec,"J")}.`}; },
/* consommation en Wh/km à partir de U et Q */
()=>{ const U=rnd([36,48]), Q=rnd([7.5,10,12.5]), d=rnd([20,25,30,35]), E=U*Q, c=E/d;
  return {fig:f2_pui_trottD({U:`${U} V`,Q:`${nf(Q,1)} Ah`,d:`${d} km`}),q:`Une trottinette électrique parcourt ${d} km en vidant entièrement sa batterie de ${U} V et ${nf(Q,1)} Ah. Calcule sa consommation moyenne, en Wh/km.`,type:"num",ans:c,tolR:0.02,unit:"Wh/km",
    expl:`E = U·Q = ${U} × ${nf(Q,1)} = ${nf(E,0)} Wh ; ${F("consommation = E / d")} = ${nf(E,0)} / ${d} = ${FR(c,"Wh/km")}.`}; },
/* fréquence de rotation à partir de P et C */
()=>{ const P=rnd([150,250,400,750]), C=rnd([0.8,1.2,2,2.5]), w=P/C, N=w*60/(2*Math.PI);
  return {fig:f2_pui_arbre({C:`${nf(C,1)} N·m`,N:null,P:`${P} W`}),q:`Un moteur fournit une puissance mécanique de ${P} W avec un couple de ${nf(C,1)} N·m. Calcule sa fréquence de rotation, en tr/min.`,type:"num",ans:N,tolR:0.02,unit:"tr/min",
    expl:`${F("P = C·ω")}, donc ω = P / C = ${P} / ${nf(C,1)} = ${nf(w,1)} rad/s, puis N = ω × 60 / (2π) = ${FR(N,"tr/min")}.`}; },
/* courant à partir d'une puissance en kW */
()=>{ const P=rnd([0.75,1.5,2.2,4]), U=rnd([24,48,72,96]), I=P*1000/U;
  return {fig:f2_pui_circuit({U:`${U} V`,I:null,P:`${nf(P,2)} kW`}),q:`Un moteur électrique absorbe ${nf(P,2)} kW sous ${U} V. Calcule l'intensité du courant absorbé.`,type:"num",ans:I,tolR:0.02,unit:"A",
    expl:`P = ${nf(P*1000,0)} W ; ${F("I = P / U")} = ${nf(P*1000,0)} / ${U} = ${FR(I,"A")}.`}; },
/* puissance moyenne sur un cycle */
()=>{ const ph=[[rnd([150,200,250]),rnd([2,3,4])],[rnd([50,100]),rnd([6,8,10])],[rnd([0,50]),rnd([3,4,5])]], T0=ph.reduce((a,p)=>a+p[1],0), E=ph.reduce((a,p)=>a+p[0]*p[1],0), Pm=E/T0;
  return {fig:fx_phy_cycle({ph,Pmax:250,Ps:50}),q:"Le graphe donne la puissance absorbée par un robot pendant un cycle de travail. Calcule la puissance moyenne sur le cycle.",type:"num",ans:Pm,tolR:0.02,unit:"W",
    expl:`Énergie du cycle (aire sous la courbe) : E = ${ph.map(p=>`${p[0]} × ${p[1]}`).join(" + ")} = ${nf(E,0)} J sur T = ${T0} s. ${F("P_moy = E / T")} = ${FR(Pm,"W")}.`}; },
/* temps de charge */
()=>{ const Q=rnd([10,12,15,20]), I=rnd([2,2.5,4,5]), soc=rnd([10,20,30]), Qc=Q*(1-soc/100), t=Qc/I;
  return {fig:f2_pui_charge({Q:`${Q} Ah`,soc,I:`${nf(I,1)} A`}),q:`Une batterie de ${Q} Ah, chargée à ${soc} %, est rechargée sous un courant constant de ${nf(I,1)} A. En négligeant les pertes, combien de temps faut-il pour la recharger complètement ?`,type:"num",ans:t,tolR:0.02,unit:"h",
    expl:`Il manque ${100-soc} % de la capacité : Q = ${nf(1-soc/100,1)} × ${Q} = ${nf(Qc,1)} Ah. ${F("t = Q / I")} = ${nf(Qc,1)} / ${nf(I,1)} = ${FR(t,"h")}.`}; },
/* treuil : P = m·g·v */
()=>{ const m=rnd([50,120,300,500]), v=rnd([0.2,0.5,0.8,1.2]), P=m*g*v;
  return {fig:fN(fx_phy_lift({lab:"charge",top:"treuil"}),[`m = ${m} kg`,`v = ${nf(v,1)} m/s`]),q:`Un treuil lève une charge de ${m} kg à la vitesse constante de ${nf(v,1)} m/s. Calcule la puissance mécanique utile fournie à la charge.`,type:"num",ans:P,tolR:0.02,unit:"W",
    expl:`Vitesse constante : ΣF = 0, donc la tension du câble vaut le poids, T = m·g = ${nf(m*g,1)} N. ${F("P = F·v")} = ${nf(m*g,1)} × ${nf(v,1)} = ${FR(P,"W")}.`}; },
/* énergie potentielle en Wh */
()=>{ const m=rnd([400,630,900,1200]), h=rnd([9,12,15,24]), Ep=m*g*h, Wh=Ep/3600;
  return {fig:f2_pui_ascenseur({m:`${nf(m,0)} kg`,h}),q:`Une cabine d'ascenseur chargée (${nf(m,0)} kg) monte de ${h} m. Calcule l'énergie potentielle de pesanteur gagnée, en Wh.`,type:"num",ans:Wh,tolR:0.02,unit:"Wh",
    expl:`${F("Ep = m·g·h")} = ${nf(m,0)} × 9,81 × ${h} = ${nf(Ep,0)} J, puis ${FRAC(nf(Ep,0),"3 600")} = ${FR(Wh,"Wh")}.`}; },
/* rendement : puissance absorbée puis courant */
()=>{ const Pu=rnd([250,350,500,800]), eta=rnd([0.75,0.8,0.85,0.9]), U=rnd([24,36,48]), Pa=Pu/eta, I=Pa/U;
  const ctx=`Un moteur fournit ${Pu} W de puissance mécanique avec un rendement η = ${nf(eta,2)}. Il est alimenté sous ${U} V.`, fig=f2_pui_bilan({U:`${U} V`,eta:nf(eta,2),Pu:`${Pu} W`});
  return [{fig,ctx,q:"Calcule la puissance électrique absorbée par le moteur.",type:"num",ans:Pa,tolR:0.02,unit:"W",expl:`${F("η = P_u / P_a")}, donc P_a = ${Pu} / ${nf(eta,2)} = ${FR(Pa,"W")}. Les pertes valent ${nf(Pa-Pu,0)} W.`},
    {fig,ctx,q:"Calcule le courant absorbé.",type:"num",ans:I,tolR:0.02,unit:"A",expl:`${F("I = P_a / U")} = ${nf(Pa,1)} / ${U} = ${FR(I,"A")}.`}]; }
];

const E3=[
/* puissance en montée et moteur suffisant */
()=>{ let m,al,v,Fx,P,Pmot; do{ m=rnd([100,200,390]); al=rnd([5,10,15]); v=rnd([1,2,3]); Fx=m*g*Math.sin(rad(al)); P=Fx*v; Pmot=rnd([250,500,750,1000,1500,2000,3000]); }while(!far(P,Pmot,0.05));
  const fig=fx_phy_plan({th:al,val:al,sym:"α",F:"F"});
  return [{fig,q:`Un véhicule de ${m} kg monte une pente α = ${al}° à ${v} m/s constants (frottements négligés). Calcule la puissance nécessaire pour vaincre le poids.`,type:"num",ans:P,tolR:0.02,unit:"W",expl:`Effort à fournir le long de la pente : m·g·sin α = ${nf(Fx,2)} N ; ${F("P = F·v")} = ${nf(Fx,2)} × ${v} = ${FR(P,"W")}.`},
    {fig,q:`Son moteur peut fournir au plus ${nf(Pmot,0)} W aux roues. Peut-il monter cette pente à ${v} m/s ?`,type:"ch",ch:OUINON,ok:P<Pmot?0:1,expl:`${nf(P,0)} W ${P<Pmot?"<":">"} ${nf(Pmot,0)} W : ${P<Pmot?"le moteur suffit.":"le moteur ne suffit pas ; il faut monter moins vite ou choisir un moteur plus puissant."}`}]; },
/* autonomie en km et exigence */
()=>{ let U,Q,dod,c,Eu,D,Dx; do{ U=rnd([36,48]); Q=rnd([10,12.5,14,17.5]); dod=rnd([0.8,0.9]); c=rnd([9,11,13,15]); Eu=U*Q*dod; D=Eu/c; Dx=rnd([25,30,35,40,50,60]); }while(!far(D,Dx,0.05));
  const ctx=`Batterie d'un vélo à assistance : ${U} V, ${nf(Q,1)} Ah, utilisée jusqu'à ${pct(dod)} % de sa capacité. Consommation moyenne : ${c} Wh/km. Exigence : autonomie d'au moins ${Dx} km.`, fig=f2_pui_vaeAuto({U,Q:nf(Q,1),dod:pct(dod),c,Dx});
  return [{fig,ctx,q:"Calcule l'énergie réellement utilisable.",type:"num",ans:Eu,tolR:0.02,unit:"Wh",expl:`${F("E_utile = p·U·Q")} = ${nf(dod,1)} × ${U} × ${nf(Q,1)} = ${FR(Eu,"Wh")}.`},
    {fig,ctx,q:"Calcule l'autonomie du vélo.",type:"num",ans:D,tolR:0.02,unit:"km",expl:`${F("d = E_utile / consommation")} = ${nf(Eu,1)} / ${c} = ${FR(D,"km")}.`},
    {fig,ctx,q:"L'exigence d'autonomie est-elle satisfaite ?",type:"ch",ch:OUINON,ok:D>Dx?0:1,expl:`${nf(D,1)} km ${D>Dx?"≥":"<"} ${Dx} km : ${D>Dx?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* bilan d'énergie d'un trajet */
()=>{ let m,h,d1,d2,Fr,eta,Em,Eb,En; do{ m=rnd([100,110,120]); h=rnd([60,90,120,150]); d1=rnd([2,3,4]); d2=rnd([3,5,6]); Fr=rnd([15,20,25]); eta=rnd([0.7,0.75,0.8]); Em=(m*g*h+Fr*(d1+d2)*1000)/3600; En=Em/eta; Eb=rnd([60,80,100,125,150,200]); }while(!far(En,Eb,0.05));
  const fig=fx_phy_trajet({d1,h,d2}), ctx=`Une trottinette électrique et son utilisateur (${m} kg) parcourent ${d1} km de montée (dénivelé ${h} m) puis ${d2} km de plat, à vitesse constante. Efforts résistants (air, roulement) supposés constants : ${Fr} N.`;
  return [{fig,ctx,q:"Calcule l'énergie mécanique à fournir sur tout le trajet, en Wh.",type:"num",ans:Em,tolR:0.02,unit:"Wh",expl:`Poids : ${F("m·g·h")} = ${m} × 9,81 × ${h} = ${nf(m*g*h,0)} J. Efforts résistants : ${F("F_r·d")} = ${Fr} × ${nf((d1+d2)*1000,0)} = ${nf(Fr*(d1+d2)*1000,0)} J. Total : (${nf(m*g*h,0)} + ${nf(Fr*(d1+d2)*1000,0)}) / 3 600 = ${FR(Em,"Wh")}. La vitesse étant constante, l'énergie cinétique ne change pas.`},
    {fig,ctx,q:`La chaîne de puissance a un rendement global de ${nf(eta,2)} et la batterie peut encore fournir ${Eb} Wh. Suffit-elle pour ce trajet ?`,type:"ch",ch:OUINON,ok:En<Eb?0:1,expl:`Énergie prélevée à la batterie : ${nf(Em,2)} / ${nf(eta,2)} = ${nf(En,1)} Wh ${En<Eb?"<":">"} ${Eb} Wh : ${En<Eb?"elle suffit.":"elle ne suffit pas."}`}]; },
/* freinage récupératif */
()=>{ const m=rnd([900,1200,1500,1800]), V=rnd([50,70,90]), p=rnd([40,50,60,70]), c=rnd([120,150,180]), v=V/3.6, Ec=0.5*m*v*v, Er=Ec*p/100/3600, dm=Er/c*1000;
  const ctx=`Une voiture électrique de ${nf(m,0)} kg freine de ${V} km/h jusqu'à l'arrêt. Le freinage récupératif renvoie ${p} % de son énergie cinétique à la batterie.`, fig=f2_pui_recup({m:`${nf(m,0)} kg`,V:`${V} km/h`,p});
  return [{fig,ctx,q:"Quelle énergie, en Wh, est récupérée pendant ce freinage ?",type:"num",ans:Er,tolR:0.02,unit:"Wh",expl:`v = ${nf(v,2)} m/s ; ${F("Ec = ½·m·v²")} = ${nf(Ec,0)} J. Récupéré : ${p} % × ${nf(Ec,0)} = ${nf(Ec*p/100,0)} J, soit ${FRAC(nf(Ec*p/100,0),"3 600")} = ${FR(Er,"Wh")}.`},
    {fig,ctx,q:`La voiture consomme ${c} Wh/km. Quelle distance supplémentaire, en mètres, cette énergie permet-elle de parcourir ?`,type:"num",ans:dm,tolR:0.02,unit:"m",expl:`d = ${nf(Er,2)} / ${c} = ${nf(Er/c,4)} km, soit ${FR(dm,"m")}.`}]; },
/* cycle : énergie par cycle, nombre de cycles, exigence */
()=>{ let ph,EJ,Ew,Eb,nc,Nx; do{ ph=[[rnd([200,250]),rnd([2,3])],[rnd([100,150]),rnd([4,5,6])],[rnd([150,200]),rnd([2,3])],[50,rnd([4,6])]]; EJ=ph.reduce((a,p)=>a+p[0]*p[1],0); Ew=EJ/3600; Eb=rnd([60,80,100,150]); nc=Math.floor(Eb*3600/EJ); Nx=rnd([100,150,200,250,300,400]); }while(!far(nc,Nx,0.05)||Eb*3600/EJ-nc<0.15||Eb*3600/EJ-nc>0.85);
  const fig=fx_phy_cycle({ph,Pmax:250,Ps:50}), ctx=`Bras robotisé alimenté par une batterie de ${Eb} Wh utilisables. Exigence : au moins ${Nx} cycles par charge.`;
  return [{fig,ctx,q:"Le graphe donne la puissance absorbée pendant un cycle. Calcule l'énergie consommée par cycle, en Wh.",type:"num",ans:Ew,tolR:0.02,unit:"Wh",expl:`Aire sous la courbe : ${ph.map(p=>`${p[0]} × ${p[1]}`).join(" + ")} = ${nf(EJ,0)} J, soit ${FRAC(nf(EJ,0),"3 600")} = ${FR(Ew,"Wh")}.`},
    {fig,ctx,q:"Combien de cycles complets le bras peut-il effectuer avec une charge ?",type:"num",ans:nc,tolA:1,unit:"cycles",expl:`n = ${Eb} / ${nf(Ew,4)} = ${nf(Eb*3600/EJ,1)}, soit ${FR(nc,"cycles")} complets.`},
    {fig,ctx,q:"L'exigence sur le nombre de cycles est-elle satisfaite ?",type:"ch",ch:OUINON,ok:nc>=Nx?0:1,expl:`${nc} ${nc>=Nx?"≥":"<"} ${Nx} : ${nc>=Nx?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* drone : puissance, durée de vol, exigence */
()=>{ let U,I,Q,P,Eu,tm,tx; do{ U=rnd([14.8,22.2]); I=rnd([12,18,25,30]); Q=rnd([3,4.5,5,6]); P=U*I; Eu=0.8*U*Q; tm=Eu/P*60; tx=rnd([10,12,15,20]); }while(!far(tm,tx,0.05));
  const ctx=`Drone : batterie ${nf(U,1)} V, ${nf(Q,1)} Ah, déchargée au plus à 80 %. En vol stationnaire, il absorbe ${I} A. Exigence : au moins ${tx} min de vol stationnaire.`, fig=f2_pui_droneVol({U:nf(U,1),Q:nf(Q,1),I:`${I} A`,tx});
  return [{fig,ctx,q:"Calcule la puissance électrique absorbée en vol stationnaire.",type:"num",ans:P,tolR:0.02,unit:"W",expl:`${F("P = U·I")} = ${nf(U,1)} × ${I} = ${FR(P,"W")}.`},
    {fig,ctx,q:"Calcule la durée de vol stationnaire, en minutes.",type:"num",ans:tm,tolR:0.02,unit:"min",expl:`E utile = 0,8 × ${nf(U,1)} × ${nf(Q,1)} = ${nf(Eu,1)} Wh ; ${F("t = E / P")} = ${nf(Eu,1)} / ${nf(P,1)} = ${nf(Eu/P,3)} h, soit ${FR(tm,"min")}.`},
    {fig,ctx,q:"L'exigence de durée de vol est-elle satisfaite ?",type:"ch",ch:OUINON,ok:tm>tx?0:1,expl:`${nf(tm,1)} min ${tm>tx?"≥":"<"} ${tx} min : ${tm>tx?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* piège : P = C·N en tr/min */
()=>{ const C=rnd([1.5,2,3.5,4]), N=rnd([1200,1500,2400,3000]), w=2*Math.PI*N/60, P=C*w, bad=C*N;
  const ctx=`Un moteur tourne à ${nf(N,0)} tr/min et fournit un couple de ${nf(C,1)} N·m. Un élève écrit : P = C × N = ${nf(C,1)} × ${nf(N,0)} = ${nf(bad,0)} W.`;
  const m=mc("N doit être converti en rad/s : ω = 2π·N / 60",["Il fallait diviser C par N","Il fallait convertir le couple en N·cm","Aucune : le calcul est juste"]), fig=f2_pui_arbre({C:`${nf(C,1)} N·m`,N:`${nf(N,0)} tr/min`,P:null});
  return [{fig,ctx,q:"Quelle erreur l'élève a-t-il commise ?",type:"ch",...m,expl:`Dans ${F("P = C·ω")}, ω est en rad/s. Avec des tr/min, le résultat est 60 / (2π) ≈ 9,55 fois trop grand.`},
    {fig,ctx,q:"Calcule la puissance correcte.",type:"num",ans:P,tolR:0.02,unit:"W",expl:`ω = 2π × ${nf(N,0)} / 60 = ${nf(w,2)} rad/s ; P = ${nf(C,1)} × ${nf(w,2)} = ${FR(P,"W")}.`}]; },
/* chaîne de rendements */
()=>{ const Fv=rnd([40,60,80]), v=rnd([1.5,2,3]), e1=rnd([0.95,0.97]), e2=rnd([0.8,0.85,0.9]), e3=rnd([0.9,0.92,0.95]), Pr=Fv*v, eg=e1*e2*e3, Pb=Pr/eg;
  const fig=fN(sChaine({miss:-1,comp:["Batterie","Variateur","Moteur","Réducteur","Roues"]}),[`η1 = ${nf(e1,2)}`,`η2 = ${nf(e2,2)}`,`η3 = ${nf(e3,2)}`,`aux roues : F = ${Fv} N, v = ${nf(v,1)} m/s`]);
  const ctx=`Chaîne de puissance d'un robot : batterie → variateur (η1 = ${nf(e1,2)}) → moteur (η2 = ${nf(e2,2)}) → réducteur (η3 = ${nf(e3,2)}) → roues. Les roues doivent exercer une force motrice de ${Fv} N à ${nf(v,1)} m/s.`;
  return [{fig,ctx,q:"Calcule la puissance mécanique à fournir aux roues.",type:"num",ans:Pr,tolR:0.02,unit:"W",expl:`${F("P = F·v")} = ${Fv} × ${nf(v,1)} = ${FR(Pr,"W")}.`},
    {fig,ctx,q:"Calcule la puissance que doit fournir la batterie.",type:"num",ans:Pb,tolR:0.02,unit:"W",expl:`Rendement global : ${F("η = η1·η2·η3")} = ${nf(eg,4)}. P_batterie = ${nf(Pr,0)} / ${nf(eg,4)} = ${FR(Pb,"W")}.`}]; },
/* accélération : Ec, puissance moyenne, puissance maximale */
()=>{ let m,V,t,Ec,Pm,Pn; do{ m=rnd([150,180,220]); V=rnd([25,30,45]); t=rnd([4,5,6,8]); const v=V/3.6; Ec=0.5*m*v*v; Pm=Ec/t; Pn=rnd([1000,1500,2000,3000,4000,5000]); }while(!far(2*Pm,Pn,0.05));
  const ctx=`Un scooter électrique (avec son pilote, ${m} kg) atteint ${V} km/h en ${t} s depuis l'arrêt, sur le plat, à force motrice constante. Efforts résistants et pertes négligés.`, fig=f2_pui_accel({m:`${m} kg`,V:`${V} km/h`,t:`${t} s`});
  return [{fig,ctx,q:"Calcule l'énergie cinétique acquise à la fin de l'accélération.",type:"num",ans:Ec,tolR:0.02,unit:"J",expl:`v = ${nf(V/3.6,2)} m/s ; ${F("Ec = ½·m·v²")} = ${FR(Ec,"J")}.`},
    {fig,ctx,q:"Calcule la puissance mécanique moyenne pendant l'accélération.",type:"num",ans:Pm,tolR:0.02,unit:"W",expl:`${F("P_moy = ΔEc / Δt")} = ${nf(Ec,0)} / ${t} = ${FR(Pm,"W")}.`},
    {fig,ctx:ctx+` À force constante, P = F·v croît de 0 à sa valeur maximale en fin de phase : P_max = 2·P_moy. Le moteur peut fournir ${nf(Pn,0)} W au plus.`,q:"Le moteur permet-il cette accélération ?",type:"ch",ch:OUINON,ok:2*Pm<Pn?0:1,expl:`P_max = 2 × ${nf(Pm,0)} = ${nf(2*Pm,0)} W ${2*Pm<Pn?"<":">"} ${nf(Pn,0)} W : ${2*Pm<Pn?"le moteur suffit.":"le moteur ne suffit pas : l'accélération demandée est trop forte."}`}]; },
/* plateforme élévatrice : durée de montée et énergie batterie */
()=>{ const m=rnd([150,250,400]), h=rnd([3,5,8,12]), P=rnd([300,500,800]), eta=rnd([0.7,0.75,0.8]), Ep=m*g*h, t=Ep/P, Eb=Ep/eta/3600;
  const ctx=`Une plateforme élévatrice chargée (${m} kg) doit s'élever de ${h} m. Son moteur fournit ${P} W utiles pour la montée (vitesse constante, frottements négligés).`, fig=f2_pui_ciseaux({m:`${m} kg`,h:`${h} m`,P:`${P} W`});
  return [{fig,ctx,q:"Calcule la durée minimale de la montée.",type:"num",ans:t,tolR:0.02,unit:"s",expl:`${F("Ep = m·g·h")} = ${nf(Ep,0)} J ; ${F("t = Ep / P")} = ${nf(Ep,0)} / ${P} = ${FR(t,"s")}.`},
    {fig,ctx,q:`La chaîne de puissance a un rendement global de ${nf(eta,2)}. Quelle énergie, en Wh, la batterie fournit-elle pour cette montée ?`,type:"num",ans:Eb,tolR:0.02,unit:"Wh",expl:`E_batterie = Ep / η = ${nf(Ep,0)} / ${nf(eta,2)} = ${nf(Ep/eta,0)} J, soit ${FRAC(nf(Ep/eta,0),"3 600")} = ${FR(Eb,"Wh")}.`}]; },
/* couple et puissance à la roue en montée */
()=>{ const m=rnd([20,40,60]), al=rnd([5,8,12]), v=rnd([0.5,0.8,1.2]), R=rnd([0.05,0.08,0.1]), Fx=m*g*Math.sin(rad(al)), C=Fx*R, w=v/R, P=C*w;
  const ctx=`Un robot de ${m} kg monte une pente de ${al}° à ${nf(v,1)} m/s constants ; ses roues motrices ont un rayon de ${nf(R*1000,0)} mm. Frottements et résistance au roulement négligés.`, fig=f2_pui_pente({m:`${m} kg`,al,v:`${nf(v,1)} m/s`,R:`${nf(R*1000,0)} mm`});
  return [{fig,ctx,q:"Calcule le couple total que les moteurs doivent appliquer aux roues.",type:"num",ans:C,tolR:0.02,unit:"N·m",expl:`Vitesse constante : la force motrice compense m·g·sin α = ${nf(Fx,1)} N. ${F("C = F·R")} = ${nf(Fx,1)} × ${nf(R,2)} = ${FR(C,"N·m")}.`},
    {fig,ctx,q:"Calcule la puissance correspondante, à partir du couple et de la vitesse angulaire des roues.",type:"num",ans:P,tolR:0.02,unit:"W",expl:`ω = v / R = ${nf(v,1)} / ${nf(R,2)} = ${nf(w,2)} rad/s ; ${F("P = C·ω")} = ${nf(C,3)} × ${nf(w,2)} = ${FR(P,"W")}. On retrouve P = F·v.`}]; },
/* panneaux photovoltaïques : nombre minimal */
()=>{ let Ej,Pc,h,eta,E1p,r; do{ Ej=rnd([600,900,1200,1500]); Pc=rnd([100,150,200]); h=rnd([4,5,5.5,6]); eta=rnd([0.75,0.8,0.85]); E1p=Pc*h*eta; r=Ej/E1p; }while(r<1.5||!netCeil(r,0.08));
  const n=Math.ceil(r);
  return {fig:f2_pui_borne({Ej:`${nf(Ej,0)} Wh`,Pc:`${Pc} W`,h:`${nf(h,1)} h`,eta:nf(eta,2)}),q:`Une borne de recharge autonome doit fournir ${nf(Ej,0)} Wh par jour. Chaque panneau photovoltaïque produit ${Pc} W pendant ${nf(h,1)} h d'ensoleillement équivalent, et le stockage a un rendement de ${nf(eta,2)}. Combien de panneaux faut-il au minimum ?`,type:"num",ans:n,tolA:0,unit:"panneaux",
    expl:`Énergie utile par panneau et par jour : ${Pc} × ${nf(h,1)} × ${nf(eta,2)} = ${nf(E1p,1)} Wh. ${F("n ≥ E_jour / E_panneau")} = ${nf(Ej,0)} / ${nf(E1p,1)} = ${nf(r,2)}, donc ${FR(n,"panneaux")}.`}; }
];

POOLS["ener-puissance"]={count:{1:4,2:4,3:3},1:E1,2:E2,3:E3};
})();
