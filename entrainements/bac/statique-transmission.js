/* SI Papara — réservoir de questions « meca-statique », « meca-transmission » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* Réservoirs : principe fondamental de la statique (meca-statique) et transmetteurs, rapports de réduction (meca-transmission).
   Tout est encapsulé : seules les entrées de POOLS sont ajoutées. */
(function(){
"use strict";

/* ===== outils locaux ===== */
/* affichage à 3 chiffres significatifs, identique au contrôle de la page */
const S3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:6}); };
const U=(x,u)=>F(`${S3(x)}${u?" "+u:""}`);
/* tirage avec condition (évite les conclusions à la limite) */
const draw=(gen,ok)=>{ for(let i=0;i<5000;i++){ const v=gen(); if(ok(v)) return v; } throw new Error("tirage impossible"); };
const far=(x,ref,r)=>Math.abs(x-ref)/Math.abs(ref)>=(r||0.05);
const P2=p=>`${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const pol=(c,r,a)=>[c[0]+r*Math.cos(rad(a)),c[1]-r*Math.sin(rad(a))];            /* a en degrés, sens trigo, y écran vers le bas */
const add=(p,d,k)=>[p[0]+k*d[0],p[1]+k*d[1]];
const unit=(p,q)=>{ const dx=q[0]-p[0], dy=q[1]-p[1], n=Math.hypot(dx,dy); return [dx/n,dy/n]; };
const arcP=(c,r,a0,a1,cls,m)=>{ const p0=pol(c,r,a0), p1=pol(c,r,a1); return `<path d="M${P2(p0)} A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?0:1} ${P2(p1)}" class="${cls||"v-cote"}"${m?` marker-end="url(#m-${m})"`:""}/>`; };
const vec=(p,q,c,m)=>L(p[0],p[1],q[0],q[1],c||"v-t",m||"c");
const vcote=(x,y1,y2,t,a)=>`<line x1="${x.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y2.toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(x+(a==="end"?-6:6),(y1+y2)/2+4,t,"v-cap",a||"start");
const ext=(x,y1,y2)=>L(x,y1,x,y2,"v-dash");
/* cote dont le texte passe à droite si le segment est trop court */
const cote2=(x1,x2,y,t)=>Math.abs(x2-x1)>=t.length*6.3+8?cote(x1,x2,y,t):`<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(Math.max(x1,x2)+6,y+4,t,"v-cap","start");
const YN=["Oui","Non"];
/* plafond hachuré au-dessus de la ligne y */
function plafond(x1,x2,y){ let s=L(x1,y,x2,y,"v-ink"); for(let x=x1+4;x<=x2-10;x+=14) s+=L(x,y,x+10,y-10,"v-hatch"); return s; }
/* pièce rectangulaire orientée de p à q, demi-largeur w */
const slab=(p,q,w,cls)=>{ const u=unit(p,q), n=[-u[1]*w,u[0]*w]; return `<polygon points="${P2([p[0]+n[0],p[1]+n[1]])} ${P2([q[0]+n[0],q[1]+n[1]])} ${P2([q[0]-n[0],q[1]-n[1]])} ${P2([p[0]-n[0],p[1]-n[1]])}" class="${cls||"v-body"}"/>`; };
/* roue dentée vue de face : cercle primitif et denture suggérée */
const gear=(c,r)=>`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${(r+2.5).toFixed(1)}" class="v-thin" style="stroke-width:5;stroke-dasharray:2.6 2.6"/><circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r.toFixed(1)}" class="v-wheel"/>`+piv(c[0],c[1]);
/* flèche de rotation au-dessus d'un centre c (rayon r) : s = +1 trigo, −1 horaire */
const rotA=(c,r,s,a0,a1)=>{ a0=a0==null?60:a0; a1=a1==null?120:a1; return s>0?arcP(c,r,a0,a1,"v-n","a"):arcP(c,r,a1,a0,"v-n","a"); };

/* ===== figures : statique ===== */
/* poutre (tablier, passerelle) sur deux appuis : A articulation, B appui simple.
   o.L = AB (m) ; o.loads = [{x, lab}] (x depuis A) ; o.poids : poids propre en G (milieu) ; o.cotes = [{x, t}] ; o.cap : légende */
function fx_stat_poutre(o){
  const x0=64, x1=336, yb=100, sc=(x1-x0)/o.L, X=x=>x0+x*sc;
  let s=`<rect x="${x0-18}" y="${yb}" width="${x1-x0+36}" height="14" rx="2" class="v-body"/>`;
  s+=`<path d="M${x0} ${yb+14} L${x0-14} ${yb+36} L${x0+14} ${yb+36} Z" class="v-box"/>`+ground(x0-26,x0+26,yb+36)+T(x0-22,yb+30,"A","v-lab","end");
  s+=`<circle cx="${x1}" cy="${yb+22}" r="8" class="v-wheel"/>`+ground(x1-26,x1+18,yb+30)+T(x1+22,yb+32,"B","v-lab");
  const xs=o.loads.map(l=>X(l.x));
  o.loads.forEach((l,k)=>{ const x=xs[k], left=o.loads.some((m,j)=>j!==k&&xs[j]>x&&xs[j]-x<70);
    s+=L(x,yb-66,x,yb-3,"v-f","f")+T(x+(left?-7:7),yb-52,l.lab,"v-lab",left?"end":"start"); if(l.pt) s+=T(x+(left?7:-7),yb-8,l.pt,"v-lab s",left?"start":"end"); });
  if(o.poids){ const xg=X(o.L/2); s+=gSym(xg,yb+7)+T(xg+10,yb-6,"G","v-lab s")+L(xg,yb+16,xg,yb+58,"v-f","f")+T(xg+8,yb+54,"P","v-lab"); }
  const cs=(o.cotes||[]).concat([{x:o.L,t:o.Lt||`AB = ${nf(o.L,2)} m`}]);
  let y=yb+84; const yl=yb+84+22*(cs.length-1);
  s+=ext(x0,yb+48,yl+4)+ext(x1,yb+48,yl+4);
  cs.forEach(c=>{ s+=cote2(x0,X(c.x),y,c.t); if(c.x<o.L-1e-9) s+=ext(X(c.x),yb+18,y+4); y+=22; });
  if(o.cap) s+=T(16,18,o.cap,"v-cap");
  return svg(yl+14,s,o.alt||"Poutre sur deux appuis A et B soumise à des charges verticales");
}
/* potence murale : barre AD articulée au mur en A, tenue en D par un câble BD (au-dessus) ou une biellette BD (jambe de force, au-dessous).
   o.a = AD, o.b = AE (charge en E), o.al = angle entre la barre et BD (degrés), o.type "cable" | "biellette", o.T : flèche de l'action en D,
   o.nums : numéros de 4 flèches candidates en A (vers I, horizontale, verticale, parallèle à BD) */
function fx_stat_potence(o){
  const cab=o.type!=="biellette", ta=Math.tan(rad(o.al)), xw=34, xA=50, dmax=Math.max(o.a,o.b);
  const sc=Math.min(300/dmax,(cab?160:146)/(o.a*ta)), yA=cab?186:86, sg=cab?-1:1;
  const A=[xA,yA], D=[xA+o.a*sc,yA], E=[xA+o.b*sc,yA], B=[xA,yA+sg*o.a*sc*ta], xe=xA+dmax*sc+14;
  const chape=p=>`<rect x="${xw}" y="${(p[1]-8).toFixed(1)}" width="${xA-xw}" height="16" class="v-box"/>`;
  let s=wall(xw,cab?14:30,cab?246:240)+chape(A)+chape(B);
  s+=`<rect x="${xA}" y="${yA-7}" width="${(xe-xA).toFixed(1)}" height="14" rx="4" class="v-body"/>`;
  s+=cab?L(B[0],B[1],D[0],D[1],"v-ink"):bar(B[0],B[1],D[0],D[1]);
  s+=piv(A[0],A[1])+piv(B[0],B[1])+piv(D[0],D[1]);
  let h;
  if(cab){ s+=L(E[0],yA+7,E[0],yA+26)+`<rect x="${(E[0]-20).toFixed(1)}" y="${yA+26}" width="40" height="24" rx="3" class="v-block"/>`;
    s+=L(E[0],yA+38,E[0],yA+86,"v-f","f")+T(E[0]+8,yA+82,"P","v-lab"); h=yA+94; }
  else { s+=L(E[0],yA-68,E[0],yA-9,"v-f","f")+T(E[0]-8,yA-54,"P","v-lab","end"); h=Math.max(252,B[1]+28); }
  /* angle en D, hors de la flèche T */
  if(cab){ const q=pol(D,76,180-o.al/2); s+=arcP(D,60,180-o.al,180)+T(q[0],q[1]+1,"α","v-lab s","middle"); }
  else { const q=pol(D,76,180+o.al/2); s+=arcP(D,60,180,180+o.al)+T(q[0],q[1]+9,"α","v-lab s","middle"); }
  s+=(cab?T(xA-3,yA+24,"A","v-lab","end"):T(xA+8,yA-14,"A","v-lab"))+T(xA+12,cab?B[1]-4:B[1]+20,"B","v-lab");
  s+=T(D[0]+10,cab?yA-12:yA+26,"D","v-lab");
  s+=cab?T(E[0]-6,yA+22,"E","v-lab","end"):T(E[0]-8,yA-12,"E","v-lab","end");
  if(o.T){ if(cab){ const u=unit(D,B), tip=add(D,u,48); s+=vec(D,tip)+T(tip[0]+12*Math.sin(rad(o.al))+2,tip[1]-12*Math.cos(rad(o.al)),o.Tlab||"T","v-lab c"); }
    else { const u=unit(B,D), t0=add(D,u,-52), t1=add(D,u,-4), lp=add(t0,[Math.sin(rad(o.al)),Math.cos(rad(o.al))],14); s+=vec(t0,t1)+T(lp[0]+4,lp[1]+8,o.Tlab||"T","v-lab c"); } }
  if(o.nums){ const I=[E[0],yA-(D[0]-E[0])*ta]; s+=ext(E[0],yA-8,I[1])+pt(I[0],I[1],"",0,0)+T(I[0]+8,I[1]-6,"I","v-lab s");
    const dirs=[unit(A,I),[1,0],[0,-1],unit(B,D)];
    dirs.forEach((d,k)=>{ s+=vec(A,add(A,d,64),"v-vec","k"); const lp=add(A,d,82); s+=numLab(lp[0],lp[1],String(o.nums[k])); }); }
  return svg(h,s,cab?"Potence murale : barre AD articulée en A, retenue par le câble BD, charge suspendue en E":"Console murale : barre AD articulée en A, soutenue par la biellette BD, charge en E");
}
/* objet suspendu en K par deux câbles inclinés de α (gauche) et β (droite) sur l'horizontale */
function fx_stat_suspendu(o){
  const ca=1/Math.tan(rad(o.al)), cb=1/Math.tan(rad(o.be)), yc=34, dy=Math.min(116,318/(ca+cb));
  const K=[40+dy*ca+(320-dy*(ca+cb))/2,yc+dy], A1=[K[0]-dy*ca,yc], A2=[K[0]+dy*cb,yc];
  let s=plafond(16,384,yc)+L(A1[0],A1[1],K[0],K[1])+L(A2[0],A2[1],K[0],K[1]);
  s+=`<circle cx="${A1[0].toFixed(1)}" cy="${yc}" r="3.5" class="v-pt"/><circle cx="${A2[0].toFixed(1)}" cy="${yc}" r="3.5" class="v-pt"/>`;
  s+=`<circle cx="${K[0].toFixed(1)}" cy="${K[1].toFixed(1)}" r="4.5" class="v-wheel"/>`+L(K[0],K[1]+4.5,K[0],K[1]+22)+`<rect x="${(K[0]-26).toFixed(1)}" y="${(K[1]+22).toFixed(1)}" width="52" height="30" rx="4" class="v-block"/>`;
  s+=gSym(K[0],K[1]+37)+L(K[0],K[1]+46,K[0],K[1]+94,"v-f","f")+T(K[0]+8,K[1]+90,"P","v-lab");
  s+=arcP(A1,44,-o.al,0)+T(pol(A1,58,-o.al/2)[0]+2,pol(A1,58,-o.al/2)[1]+6,"α","v-lab s","middle");
  s+=arcP(A2,44,180,180+o.be)+T(pol(A2,58,180+o.be/2)[0]-2,pol(A2,58,180+o.be/2)[1]+6,o.lb||"β","v-lab s","middle");
  s+=T(K[0]-9,K[1]+17,"K","v-lab","end")+T(A1[0]-4,yc+18,"C1","v-lab s","end")+T(A2[0]+4,yc+18,"C2","v-lab s");
  if(o.T){ const u1=unit(K,A1), u2=unit(K,A2), t1=add(K,u1,62), t2=add(K,u2,62), n1=[u1[1],-u1[0]], n2=[-u2[1],u2[0]];
    const l1=add(add(K,u1,40),n1,16), l2=add(add(K,u2,40),n2,16);
    s+=vec(K,t1)+vec(K,t2)+T(l1[0],l1[1]+5,"T1","v-lab c","end")+T(l2[0],l2[1]+5,"T2","v-lab c"); }
  return svg(K[1]+104,s,"Objet suspendu en K par deux câbles fixés au plafond en C1 et C2");
}
/* bras de robot horizontal articulé en O ; o.n = 1 ou 2 segments ; o.l1, o.l2 ; o.pts = [{d, lab}] (poids, distances horizontales depuis O) ; o.cotes = [{d, t}] */
function fx_stat_bras(o){
  const O=[66,126], tot=o.n===2?o.l1+o.l2:o.l1, sc=282/tot, X=d=>O[0]+d*sc, E1=[X(o.l1),O[1]], W=[X(tot),O[1]];
  let s=ground(20,120,236)+`<rect x="${O[0]-18}" y="${O[1]+12}" width="36" height="${224-O[1]}" class="v-box"/>`+T(O[0],230,"socle","v-cap","middle");
  s+=bar(O[0],O[1],E1[0],E1[1]); if(o.n===2) s+=bar(E1[0],E1[1],W[0],W[1]);
  s+=`<path d="M${W[0]-2} ${O[1]+6} L${W[0]-12} ${O[1]+22} M${W[0]+2} ${O[1]+6} L${W[0]+12} ${O[1]+22}" class="v-ink" style="stroke-width:3"/>`;
  s+=`<rect x="${(W[0]-15).toFixed(1)}" y="${O[1]+22}" width="30" height="26" rx="3" class="v-block"/>`;
  s+=piv(O[0],O[1]); if(o.n===2) s+=piv(E1[0],E1[1]);
  s+=arcP(O,28,110,210,"v-n","a")+T(O[0]-34,O[1]-22,"C","v-lab a","end")+T(O[0]+22,O[1]+26,"O","v-lab");
  o.pts.forEach(p=>{ const x=X(p.d), y0=p.c?O[1]+35:O[1]; if(!p.c) s+=gSym(x,y0); s+=L(x,y0+(p.c?14:9),x,y0+(p.c?58:56),"v-f","f")+T(x+7,y0+(p.c?54:50),p.lab,"v-lab s"); });
  const cs=o.cotes.slice().sort((a,b)=>a.d-b.d), n=cs.length; let yTop=100-20*(n-1);
  s+=ext(O[0],O[1]-12,yTop-4);
  cs.forEach((c,k)=>{ const y=100-20*k; s+=cote(O[0],X(c.d),y,c.t)+ext(X(c.d),O[1]-10,y-4); });
  return svg(244,s,"Bras de robot horizontal articulé en O, portant une charge au bout de la pince");
}
/* brouette : axe de roue O, centre de gravité G de l'ensemble, mains en H */
function fx_stat_brouette(o){
  const yg=208, R=28, O=[62,yg-R], sc=292/o.dH, xG=O[0]+o.dG*sc, xH=O[0]+o.dH*sc, yH=122, fy=x=>O[1]-(x-O[0])*(O[1]-yH)/(xH-O[0]);
  let s=ground(20,380,yg);
  s+=L(O[0],O[1],xH,yH,"v-ink")+L(O[0],O[1]+1,xH-6,yH+11,"v-ink");
  const xa=O[0]+44, xb=O[0]+178;
  s+=`<path d="M${O[0]+18} 70 L${O[0]+206} 70 L${xb} ${fy(xb).toFixed(1)} L${xa} ${fy(xa).toFixed(1)} Z" class="v-body"/>`;
  s+=L(O[0]+172,fy(O[0]+172)+2,O[0]+178,196,"v-ink")+L(O[0]+166,196,O[0]+190,196,"v-ink");
  s+=`<circle cx="${O[0]}" cy="${O[1]}" r="${R}" class="v-wheel"/>`+piv(O[0],O[1])+T(O[0]-8,O[1]-34,"O","v-lab","end");
  s+=gSym(xG,92)+T(xG+10,86,"G","v-lab s")+L(xG,101,xG,142,"v-f","f")+T(xG-8,136,"P","v-lab","end");
  s+=vec([xH,186],[xH,yH+4])+T(xH-8,180,"F","v-lab c","end")+T(xH+2,yH-10,"H","v-lab","middle");
  s+=cote(O[0],xG,244,`OG = ${nf(o.dG,2)} m`)+cote(O[0],xH,266,`OH = ${nf(o.dH,2)} m`);
  s+=ext(O[0],yg+4,270)+ext(xG,146,248)+ext(xH,190,270);
  s+=T(xG+60,62,"distances horizontales","v-cap","middle");
  return svg(276,s,"Brouette : roue d'axe O, centre de gravité G, mains en H");
}
/* chariot élévateur : roues arrière B, roues avant A, charge en porte-à-faux devant A */
function fx_stat_chariot(o){
  const yg=208, xB=64, sc=Math.min(210/o.e,296/(o.e+o.c)), xA=xB+o.e*sc, x1=xA-o.g1*sc, x2=xA+o.c*sc;
  let s=ground(24,384,yg);
  s+=`<rect x="${xB-30}" y="112" width="${(xA-xB+40).toFixed(1)}" height="70" rx="6" class="v-body"/>`;
  s+=L(xB+20,112,xB+26,66)+L(xA-24,112,xA-30,66)+L(xB+18,66,xA-24,66);
  s+=`<rect x="${(xA+12).toFixed(1)}" y="40" width="12" height="${yg-52}" class="v-box"/>`+L(xA+24,yg-14,x2+34,yg-14,"v-ink")+L(xA+24,yg-11,x2+34,yg-11,"v-ink");
  s+=`<rect x="${(x2-30).toFixed(1)}" y="${yg-96}" width="60" height="82" rx="2" class="v-block"/>`;
  s+=`<circle cx="${xB}" cy="${yg-18}" r="18" class="v-wheel"/><circle cx="${xA.toFixed(1)}" cy="${yg-18}" r="18" class="v-wheel"/>`;
  s+=gSym(x1,132)+T(x1+10,128,"G1","v-lab s")+L(x1,141,x1,176,"v-f","f")+T(x1-7,172,"P1","v-lab s","end");
  s+=gSym(x2,yg-66)+T(x2+10,yg-72,"G2","v-lab s")+L(x2,yg-57,x2,yg-20,"v-f","f")+T(x2-7,yg-24,"P2","v-lab s","end");
  s+=pt(xB,yg,"",0,0)+T(xB-8,yg+18,"B","v-lab","end")+pt(xA,yg,"",0,0)+T(xA-8,yg+18,"A","v-lab","end");
  s+=cote2(x1,xA,246,`${nf(o.g1,2)} m`)+cote2(xA,x2,246,`${nf(o.c,2)} m`)+cote(xB,xA,268,`AB = ${nf(o.e,2)} m`);
  s+=ext(xB,yg+4,272)+ext(x1,180,250)+ext(xA,yg+4,272)+ext(x2,yg+4,250);
  return svg(278,s,"Chariot élévateur : roues arrière en B, roues avant en A, charge en G2 devant les roues avant");
}
/* bras de levage articulé en O, soulevé par un vérin EA incliné de β sur le bras, charge suspendue en C */
function fx_stat_verin(o){
  const O=[56,100], yE=200, h=yE-O[1], cot=1/Math.tan(rad(o.be)), sc=300/Math.max(o.a,o.b), A=[O[0]+o.a*sc,O[1]], C=[O[0]+o.b*sc,O[1]], E=[A[0]-h*cot,yE];
  let s=ground(20,384,yE+26)+`<rect x="${O[0]-14}" y="${O[1]+8}" width="28" height="${yE+26-O[1]-8}" class="v-box"/>`;
  s+=`<rect x="${O[0]}" y="${O[1]-7}" width="${(C[0]-O[0]+16).toFixed(1)}" height="14" rx="4" class="v-body"/>`;
  const Lv=Math.hypot(A[0]-E[0],A[1]-E[1]), u=unit(E,A), M=add(E,u,Lv*0.58), nr=[-u[1],u[0]];
  s+=fixe(E[0],E[1]+6)+slab(add(E,u,-6),M,10,"v-body")+slab(M,add(A,u,-4),3.5,"v-box")+piv(E[0],E[1])+piv(A[0],A[1])+piv(O[0],O[1]);
  /* o.pose : charge posée sur le plateau (hayon) ; sinon charge suspendue en C */
  if(o.pose) s+=`<rect x="${(C[0]-22).toFixed(1)}" y="${O[1]-39}" width="44" height="32" rx="3" class="v-block"/>`+gSym(C[0],O[1]-23)+L(C[0],O[1]-14,C[0],O[1]+44,"v-f","f")+T(C[0]+8,O[1]+40,"P","v-lab");
  else s+=L(C[0],O[1]+7,C[0],O[1]+30)+`<rect x="${(C[0]-20).toFixed(1)}" y="${O[1]+30}" width="40" height="26" rx="3" class="v-block"/>`+L(C[0],O[1]+43,C[0],O[1]+92,"v-f","f")+T(C[0]+8,O[1]+88,"P","v-lab");
  s+=arcP(A,34,180,180+o.be)+T(pol(A,48,180+o.be/2)[0]-2,pol(A,48,180+o.be/2)[1]+6,"β","v-lab s","middle");
  s+=T(O[0]-2,O[1]-14,"O","v-lab","end")+T(A[0]+8,O[1]-12,"A","v-lab")+(o.pose?T(C[0]-8,O[1]+24,"C","v-lab","end"):T(C[0]+10,O[1]+24,"C","v-lab"))+T(E[0]+16,E[1]+20,"E","v-lab");
  s+=cote(O[0],A[0],50,`OA = ${nf(o.a,2)} m`)+cote(O[0],C[0],28,`OC = ${nf(o.b,2)} m`);
  s+=ext(O[0],O[1]-24,24)+ext(A[0],O[1]-10,54)+ext(C[0],o.pose?O[1]-43:O[1]-10,32);
  const lv=add(add(E,u,Lv*0.32),nr,20); s+=T(lv[0],lv[1]+4,"vérin","v-cap","start");
  return svg(234,s,o.pose?"Plateau articulé en O, soulevé par un vérin EA, charge posée sur le plateau en C":"Bras de levage articulé en O, soulevé par un vérin EA, charge suspendue en C");
}
/* pince à deux branches articulées en O : efforts F aux poignées (bras de levier a), serrage aux mors (bras de levier b) */
function fx_stat_pince(o){
  const sc=Math.min(200/o.a,110/o.b,258/(o.a+o.b)), aP=o.a*sc, bP=o.b*sc, O=[60+aP,116], k=0.12, tj=Math.tan(rad(20)), hp=5;
  const A1=[O[0]-aP,O[1]-k*aP], A2=[O[0]-aP,O[1]+k*aP], xB=O[0]+bP, B1=[xB,O[1]+tj*bP], B2=[xB,O[1]-tj*bP];
  let s=`<rect x="${(xB-10).toFixed(1)}" y="${(B2[1]+hp).toFixed(1)}" width="54" height="${(B1[1]-B2[1]-2*hp).toFixed(1)}" rx="2" class="v-block"/>`+T(xB+50,O[1]+4,"objet","v-cap");
  s+=bar(A1[0]-10,A1[1]-10*k,O[0],O[1])+bar(O[0],O[1],B1[0],B1[1])+bar(A2[0]-10,A2[1]+10*k,O[0],O[1])+bar(O[0],O[1],B2[0],B2[1])+piv(O[0],O[1]);
  s+=`<rect x="${(xB-15).toFixed(1)}" y="${(B1[1]-hp).toFixed(1)}" width="30" height="${2*hp+4}" rx="1" class="v-box"/><rect x="${(xB-15).toFixed(1)}" y="${(B2[1]-hp-4).toFixed(1)}" width="30" height="${2*hp+4}" rx="1" class="v-box"/>`;
  s+=vec([A1[0],A1[1]-60],[A1[0],A1[1]-9])+T(A1[0]+8,A1[1]-48,"F","v-lab c")+vec([A2[0],A2[1]+60],[A2[0],A2[1]+9])+T(A2[0]+8,A2[1]+54,"F","v-lab c");
  s+=T(O[0],O[1]-16,"O","v-lab","middle")+pt(A1[0],A1[1],"",0,0)+pt(A2[0],A2[1],"",0,0)+pt(xB,B1[1]-hp,"",0,0)+pt(xB,B2[1]+hp,"",0,0);
  s+=T(xB-18,B2[1]-hp-8,"mors","v-cap","end");
  s+=cote2(A1[0],O[0],214,`a = ${nf(o.a*1000,0)} mm`)+cote2(O[0],xB,214,`b = ${nf(o.b*1000,0)} mm`);
  s+=ext(A2[0],A2[1]+62,218)+ext(O[0],O[1]+10,218)+ext(xB,B1[1]+hp+6,218);
  return svg(226,s,"Pince à deux branches articulées en O : efforts F sur les extrémités, objet serré entre deux mors horizontaux");
}
/* console murale fixée par une vis en S, en appui contre le mur en C ; charge P à la distance d du mur */
function fx_stat_etagere(o){
  const xw=60, sc=Math.min(262/o.L,104/o.h), yS=146, yC=yS+o.h*sc, xL=xw+o.L*sc, xP=xw+o.d*sc;
  let s=wall(xw,16,yC+30)+`<rect x="${xw}" y="100" width="${(xL-xw+8).toFixed(1)}" height="10" class="v-block"/>`;
  s+=`<path d="M${xw} 110 L${xL.toFixed(1)} 110 L${xL.toFixed(1)} 120 L${xw+12} 120 L${xw+12} ${(yC+6).toFixed(1)} L${xw} ${(yC+6).toFixed(1)} Z" class="v-box"/>`;
  s+=`<rect x="${xw-16}" y="${yS-2}" width="30" height="4" class="v-ink" style="fill:var(--ink)"/>`+`<rect x="${xw+12}" y="${yS-6}" width="4" height="12" class="v-box"/>`;
  s+=vec([xw+62,yS],[xw+19,yS])+T(xw+44,yS-9,"F","v-lab c","middle");
  s+=pt(xw,yC,"",0,0)+T(xw+18,yC+22,"C","v-lab")+T(xw+20,yS+22,"S","v-lab");
  s+=L(xP,40,xP,97,"v-f","f")+T(xP+8,56,"P","v-lab");
  s+=cote(xw,xP,26,`d = ${nf(o.d*1000,0)} mm`)+ext(xP,22,38);
  s+=vcote(xw+120,yS,yC,`h = ${nf(o.h*1000,0)} mm`)+L(xw+70,yS,xw+126,yS,"v-dash")+L(xw+18,yC,xw+126,yC,"v-dash");
  s+=T(xL+14,118,"étagère","v-cap");
  return svg(yC+40,s,"Console d'étagère fixée au mur par une vis en S et en appui contre le mur en C");
}
/* chaise : pieds arrière en B, pieds avant en A, centre de gravité G de {chaise + personne} */
function fx_stat_chaise(o){
  const yg=208, xB=96, sc=200/o.e, xA=xB+o.e*sc, xG=xB+o.g*sc;
  let s=ground(40,380,yg);
  s+=slab([xB-6,134],[xB-22,30],5,"v-body")+`<rect x="${xB-12}" y="126" width="${(xA-xB+24).toFixed(1)}" height="12" rx="3" class="v-body"/>`;
  s+=slab([xB,138],[xB,yg],3,"v-box")+slab([xA,138],[xA,yg],3,"v-box");
  s+=gSym(xG,74)+T(xG+10,68,"G","v-lab s")+L(xG,83,xG,122,"v-f","f")+T(xG+8,116,"P","v-lab");
  s+=pt(xB,yg,"",0,0)+T(xB-10,yg-6,"B","v-lab","end")+pt(xA,yg,"",0,0)+T(xA+10,yg-6,"A","v-lab");
  s+=cote2(xB,xG,242,`BG = ${nf(o.g,2)} m`)+cote(xB,xA,272,`BA = ${nf(o.e,2)} m`);
  s+=ext(xB,yg+4,276)+ext(xG,126,246)+ext(xA,yg+4,276);
  s+=T(xB-30,40,"dossier","v-cap","end");
  return svg(280,s,"Chaise : pieds arrière en B, pieds avant en A, centre de gravité G de l'ensemble chaise et personne");
}
/* chariot sur une rampe inclinée de α, retenu par un câble parallèle à la rampe */
function fx_stat_rampe(o){
  const al=o.al, O=[30,222], u=[Math.cos(rad(al)),-Math.sin(rad(al))], n=[-Math.sin(rad(al)),-Math.cos(rad(al))];
  const Lp=Math.min(346/Math.cos(rad(al)),172/Math.sin(rad(al))), Tp=add(O,u,Lp);
  let s=`<path d="M${P2(O)} L${P2(Tp)} L${Tp[0].toFixed(1)} ${O[1]} Z" class="v-body"/>`+ground(16,Tp[0]+10,O[1]);
  /* chariot : caisse haute sur deux roues (G à 50 px de la rampe) ; P s'arrête au bas de la caisse, N arrive au contact par dessous : les deux flèches ne se chevauchent plus quand α est petit */
  const I=add(O,u,Lp*(al<20?0.62:0.5)), hG=50, base=12, w=34, G=add(I,n,hG), b0=add(I,n,base), b1=add(I,n,2*hG-base);
  const c=[add(b0,u,-w),add(b0,u,w),add(b1,u,w),add(b1,u,-w)];
  s+=[-28,28].map(k=>{ const wc=add(add(I,u,k),n,base/2); return `<circle cx="${wc[0].toFixed(1)}" cy="${wc[1].toFixed(1)}" r="${base/2-0.5}" class="v-wheel" style="stroke-width:1.5"/>`; }).join("");
  s+=`<polygon points="${c.map(P2).join(" ")}" class="v-block"/>`;
  const Q=add(O,u,Lp*0.93), post=add(Q,n,hG);
  s+=L(Q[0],Q[1],post[0],post[1],"v-ink")+`<circle cx="${post[0].toFixed(1)}" cy="${post[1].toFixed(1)}" r="5" class="v-wheel"/>`;
  s+=L(add(G,u,w)[0],add(G,u,w)[1],post[0],post[1],"v-ink");
  const yP=G[1]+(hG-base)/Math.cos(rad(al))-1; s+=gSym(G[0],G[1])+L(G[0],G[1]+9,G[0],yP,"v-f","f")+T(G[0]-8,yP-6,"P","v-lab","end");
  const tT=add(add(G,u,w),u,48); s+=vec(add(G,u,w),tT)+T(tT[0]-4,tT[1]-10,"T","v-lab c","end");
  const lN=Math.min(48,(O[1]-I[1])/Math.cos(rad(al))-6), nI=add(I,n,-lN); s+=vec(nI,add(I,n,-3),"v-n","a")+T(nI[0]+8,nI[1]-2,"N","v-lab a")+pt(I[0],I[1],"",0,0);
  s+=arcP(O,64,0,al)+T(pol(O,78,al/2)[0],pol(O,78,al/2)[1]+5,"α","v-lab s","middle");
  const ax=[58,64]; s+=L(ax[0],ax[1],ax[0]+36*u[0],ax[1]+36*u[1],"v-thin","k")+L(ax[0],ax[1],ax[0]+36*n[0],ax[1]+36*n[1],"v-thin","k");
  s+=T(ax[0]+46*u[0],ax[1]+46*u[1]+5,"x","v-lab s","middle")+T(ax[0]+46*n[0],ax[1]+46*n[1]+4,"y","v-lab s","middle");
  return svg(236,s,"Chariot sur une rampe inclinée d'un angle alpha, retenu par un câble parallèle à la rampe");
}
/* projection d'une force inclinée de α sur l'horizontale */
function fx_stat_proj(o){
  const O=[80,196], Lv=196, E=pol(O,Lv,o.al), lab=o.lab||"T";
  let s=L(O[0]-24,O[1],372,O[1],"v-thin","k")+L(O[0],O[1]+20,O[0],18,"v-thin","k")+T(372,O[1]+20,"x","v-lab s","end")+T(O[0]-10,24,"y","v-lab s","end");
  s+=L(E[0],E[1],E[0],O[1],"v-dash")+L(E[0],E[1],O[0],E[1],"v-dash");
  s+=vec(O,[E[0],O[1]],"v-n","a")+vec(O,[O[0],E[1]],"v-n","a")+vec(O,E);
  s+=T((O[0]+E[0])/2,O[1]+20,lab+"x","v-lab a","middle")+T(O[0]-8,(O[1]+E[1])/2+4,lab+"y","v-lab a","end")+T(E[0]+8,E[1]-6,lab,"v-lab c");
  s+=arcP(O,62,0,o.al)+T(pol(O,76,o.al/2)[0],pol(O,76,o.al/2)[1]+5,"α","v-lab s","middle")+T(O[0]-6,O[1]+18,"O","v-lab s","end");
  return svg(226,s,"Force inclinée d'un angle alpha sur l'horizontale et ses deux composantes");
}
/* grue à tour : contrepoids à dc de l'axe du mât, charge à d ; appuis A (arrière) et B (avant) à ±e de l'axe */
function fx_stat_grue(o){
  const xm=138, yj=78, yg=232, sc=Math.min(96/o.dc,226/o.d), xc=xm-o.dc*sc, xl=xm+o.d*sc, ep=o.e*sc;
  let s=ground(20,384,yg);
  s+=`<rect x="${(xm-ep-10).toFixed(1)}" y="${yg-22}" width="${(2*ep+20).toFixed(1)}" height="18" class="v-box"/>`;
  s+=`<circle cx="${(xm-ep).toFixed(1)}" cy="${yg-2}" r="2.5" class="v-pt"/><circle cx="${(xm+ep).toFixed(1)}" cy="${yg-2}" r="2.5" class="v-pt"/>`;
  s+=`<rect x="${xm-8}" y="${yj+6}" width="16" height="${yg-22-yj-6}" class="v-box"/>`;
  for(let y=yj+6;y<yg-30;y+=18) s+=L(xm-8,y,xm+8,y+18,"v-thin");
  s+=`<path d="M${xm-8} ${yj-6} L${xm} ${yj-34} L${xm+8} ${yj-6} Z" class="v-box"/>`+L(xm,yj-34,xc+10,yj-6,"v-thin")+L(xm,yj-34,xl-30,yj-6,"v-thin");
  s+=`<rect x="${(xc-22).toFixed(1)}" y="${yj-6}" width="${(xl-xc+40).toFixed(1)}" height="12" class="v-body"/>`;
  s+=`<rect x="${(xc-18).toFixed(1)}" y="${yj+6}" width="36" height="32" class="v-block"/>`+gSym(xc,yj+22)+L(xc,yj+31,xc,yj+80,"v-f","f")+T(xc+8,yj+76,"Pc","v-lab s");
  s+=`<rect x="${(xl-10).toFixed(1)}" y="${yj+6}" width="20" height="8" class="v-box"/>`+L(xl,yj+14,xl,yj+90)+`<rect x="${(xl-20).toFixed(1)}" y="${yj+90}" width="40" height="28" rx="2" class="v-block"/>`;
  s+=gSym(xl,yj+104)+L(xl,yj+113,xl,yj+150,"v-f","f")+T(xl+8,yj+146,"P","v-lab s");
  if(o.P0) s+=gSym(xm,168)+L(xm,177,xm,206,"v-f","f")+T(xm+12,196,"P0","v-lab s");
  /* poids de la flèche, à xf de l'axe du mât, côté charge */
  if(o.xf!=null){ const xf=xm+o.xf*sc; s+=gSym(xf,yj)+L(xf,yj+9,xf,yj+50,"v-f","f")+T(xf+7,yj+46,"Pf","v-lab s"); }
  s+=cote(xc,xm,24,o.dclab||`${nf(o.dc,1)} m`)+cote(xm,xl,24,o.dlab||`${nf(o.d,1)} m`)+ext(xc,yj-8,28)+ext(xm,yj-36,28)+ext(xl,yj-8,28);
  s+=T(xm-ep-6,yg+18,"A","v-lab","end")+T(xm+ep+6,yg+18,"B","v-lab");
  /* cote AB : texte à droite de la cote (il touchait les traits de rappel) */
  if(o.cotE) s+=`<line x1="${(xm-ep).toFixed(1)}" y1="${yg+34}" x2="${(xm+ep).toFixed(1)}" y2="${yg+34}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(xm+ep+8,yg+38,`AB = ${nf(2*o.e,1)} m`,"v-cap")+ext(xm-ep,yg+4,yg+38)+ext(xm+ep,yg+4,yg+38);
  s+=T(xc,yj+96,"contrepoids","v-cap","middle")+T(xl-26,yj+108,"charge","v-cap","end");
  return svg(o.cotE?yg+44:yg+26,s,"Grue à tour : contrepoids d'un côté du mât, charge de l'autre, appuis au sol A et B");
}

/* échelle posée sur le sol en A, appuyée contre un mur lisse en B, inclinée de θ sur le sol ; o.s : position d'une personne K (fraction de AB depuis A) */
function fx_stat_echelle(o){
  const W=[62,226], th=o.th, c=Math.cos(rad(th)), sn=Math.sin(rad(th)), Lp=Math.min(300/c,196/sn);
  const A=[W[0]+Lp*c,W[1]], B=[W[0],W[1]-Lp*sn], G=[(A[0]+B[0])/2,(A[1]+B[1])/2];
  let s=wall(W[0],B[1]-26,W[1])+ground(W[0],392,W[1]);
  s+=bar(A[0]-3,A[1]-6,B[0]+6,B[1]+3);
  s+=pt(A[0],A[1],"",0,0)+T(A[0]+8,A[1]+18,"A","v-lab")+pt(B[0],B[1],"",0,0)+T(B[0]+14,B[1]-8,"B","v-lab");
  s+=gSym(G[0],G[1])+T(G[0]+12,G[1]-8,"G","v-lab s")+L(G[0],G[1]+9,G[0],G[1]+56,"v-f","f")+T(G[0]+8,G[1]+52,"P","v-lab");
  if(o.s!=null){ const Q=[A[0]+(B[0]-A[0])*o.s,A[1]+(B[1]-A[1])*o.s]; s+=`<circle cx="${Q[0].toFixed(1)}" cy="${Q[1].toFixed(1)}" r="4.5" class="v-dot"/>`+T(Q[0]+10,Q[1]-8,"K","v-lab s")+L(Q[0],Q[1]+6,Q[0],Q[1]+44,"v-f","f")+T(Q[0]-7,Q[1]+40,"Pp","v-lab s","end"); }
  s+=arcP(A,48,180-th,180)+T(pol(A,62,180-th/2)[0],pol(A,62,180-th/2)[1]+5,"θ","v-lab s","middle");
  s+=T(A[0]+40,W[1]-8,"sol","v-cap")+T(W[0]-6,B[1]-12,"mur","v-cap","end");
  return svg(W[1]+28,s,"Échelle posée sur le sol en A et appuyée contre un mur lisse en B");
}
/* camion à deux essieux : A avant, B arrière, G centre de gravité à g de A */
function fx_stat_camion(o){
  const yg=204, xB=92, sc=214/o.e, xA=xB+o.e*sc, xG=xA-o.g*sc, R=20, yb=yg-2*R+8;
  let s=ground(20,388,yg);
  s+=`<rect x="${xB-56}" y="66" width="${(xA-xB+10).toFixed(1)}" height="${yb-66}" rx="3" class="v-body"/>`;
  s+=`<path d="M${(xA-40).toFixed(1)} ${yb} L${(xA-40).toFixed(1)} 94 L${(xA+16).toFixed(1)} 94 L${(xA+42).toFixed(1)} 132 L${(xA+42).toFixed(1)} ${yb} Z" class="v-body"/>`+`<path d="M${(xA-30).toFixed(1)} 102 L${(xA+12).toFixed(1)} 102 L${(xA+30).toFixed(1)} 128 L${(xA-30).toFixed(1)} 128 Z" class="v-block"/>`;
  s+=`<circle cx="${xB}" cy="${yg-R}" r="${R}" class="v-wheel"/><circle cx="${xA.toFixed(1)}" cy="${yg-R}" r="${R}" class="v-wheel"/>`+piv(xB,yg-R)+piv(xA,yg-R);
  s+=gSym(xG,110)+T(xG+10,104,"G","v-lab s")+L(xG,119,xG,160,"v-f","f")+T(xG+8,156,"P","v-lab");
  s+=pt(xB,yg,"",0,0)+T(xB-8,yg+18,"B","v-lab","end")+pt(xA,yg,"",0,0)+T(xA+8,yg+18,"A","v-lab");
  s+=cote2(xG,xA,238,`${nf(o.g,2)} m`)+cote(xB,xA,260,`AB = ${nf(o.e,2)} m`)+ext(xB,yg+4,264)+ext(xA,yg+4,264)+ext(xG,164,242);
  s+=T(xA+42,58,"avant →","v-cap","end");
  return svg(270,s,"Camion à deux essieux : essieu avant en A, essieu arrière en B, centre de gravité G");
}

/* ===== figures ajoutées : statique (préfixe fxs_) ===== */
/* mur hachuré à droite de la ligne x */
function fxs_wallR(x,y1,y2){ let s=L(x,y1,x,y2,"v-ink"); for(let y=y1+12;y<=y2;y+=14) s+=L(x,y,x+10,y-10,"v-hatch"); return s; }
/* repère du plan : axes x, y et axe z sortant de la feuille */
const fxs_axes=(x,y)=>L(x,y,x+34,y,"v-thin","k")+L(x,y,x,y-34,"v-thin","k")+`<circle cx="${x}" cy="${y}" r="5" class="v-box"/><circle cx="${x}" cy="${y}" r="1.7" class="v-pt"/>`
  +T(x+40,y+4,"x","v-lab s")+T(x,y-40,"y","v-lab s","middle")+T(x-8,y+17,"z","v-lab s","end");
/* trait de rappel le long de la direction n, de a à b pixels du point p */
const fxs_ext=(p,n,a,b)=>{ const p1=add(p,n,a), p2=add(p,n,b); return L(p1[0],p1[1],p2[0],p2[1],"v-dash"); };
/* cote inclinée de p à q (direction u, n vers l'extérieur) : texte parallèle à la cote, reporté après q si la cote est trop courte */
function fxs_cotA(p,q,u,n,t){
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]), a=deg(Math.atan2(u[1],u[0])), court=len<t.length*6.6+10;
  const m=court?add(add(q,u,6),n,4):add([(p[0]+q[0])/2,(p[1]+q[1])/2],n,4);
  return `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`
    +`<text x="${m[0].toFixed(1)}" y="${m[1].toFixed(1)}" class="v-cap" text-anchor="${court?"start":"middle"}" transform="rotate(${a.toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)})">${t}</text>`;
}
/* une liaison du plan entre un solide 1 et le bâti 0 : k = "eq" (solide isolé), "pivot", "appui", "cable", "encast" */
function fxs_liaison(k){
  let s="", alt;
  if(k==="eq"){ const C=[236,124];
    s+=`<polygon points="${[[-58,-34],[6,-58],[62,-30],[52,34],[-4,52],[-62,22]].map(p=>P2([C[0]+p[0],C[1]+p[1]])).join(" ")}" class="v-body"/>`;
    [[90,"F1"],[210,"F2"],[330,"F3"]].forEach(([a,lab])=>{ const p=pol(C,40,a), q=pol(C,86,a), t=pol(C,100,a); s+=L(p[0],p[1],q[0],q[1],"v-f","f")+pt(p[0],p[1],"",0,0)+T(t[0],t[1]+5,lab,"v-lab","middle"); });
    s+=numLab(C[0]-22,C[1]+6,"1"); alt="Solide 1 isolé, soumis à trois forces contenues dans le plan (x, y)"; }
  else if(k==="pivot"){ const A=[150,104];
    s+=ground(106,194,196)+`<rect x="${A[0]-13}" y="${A[1]-15}" width="26" height="${196-A[1]+15}" class="v-box"/>`;
    s+=`<rect x="${A[0]-30}" y="${A[1]-7}" width="252" height="14" rx="6" class="v-body"/>`+piv(A[0],A[1]);
    s+=T(A[0]-10,A[1]-19,"A","v-lab","end")+numLab(304,A[1]-26,"1")+numLab(A[0]+34,164,"0");
    alt="Barrière 1 articulée en A sur le poteau 0"; }
  else if(k==="appui"){ const I=[222,184], r=48;
    s+=ground(112,336,I[1])+`<circle cx="${I[0]}" cy="${I[1]-r}" r="${r}" class="v-wheel"/>`;
    s+=pt(I[0],I[1],"",0,0)+T(I[0]+7,I[1]+19,"I","v-lab")+numLab(I[0],I[1]-r,"1")+numLab(306,I[1]-18,"0");
    alt="Rouleau 1 posé sur le plan 0, contact au point I"; }
  else if(k==="cable"){ const Bc=[222,26], Bl=[222,110];
    s+=plafond(150,294,Bc[1])+L(Bc[0],Bc[1],Bl[0],Bl[1],"v-ink")+pt(Bc[0],Bc[1],"",0,0);
    s+=`<path d="M${Bl[0]} ${Bl[1]} L${Bl[0]-26} ${Bl[1]+16} L${Bl[0]+26} ${Bl[1]+16} Z" class="v-box"/><rect x="${Bl[0]-20}" y="${Bl[1]+16}" width="40" height="46" rx="4" class="v-block"/>`+pt(Bl[0],Bl[1],"",0,0);
    s+=T(Bl[0]+10,Bl[1]-2,"B","v-lab")+numLab(Bl[0]+30,66,"2")+numLab(Bl[0],Bl[1]+40,"1")+numLab(Bc[0]+58,Bc[1]+18,"0");
    alt="Lanterne 1 suspendue au plafond 0 par le câble 2 attaché en B"; }
  else { const A=[300,104];
    s+=fxs_wallR(A[0],24,196)+`<rect x="82" y="${A[1]-8}" width="${A[0]-82}" height="16" rx="2" class="v-body"/>`;
    s+=L(104,A[1]+8,104,A[1]+30)+`<rect x="88" y="${A[1]+30}" width="32" height="40" rx="4" class="v-block"/>`;
    s+=pt(A[0],A[1],"",0,0)+T(A[0]-8,A[1]-14,"A","v-lab","end")+numLab(200,A[1]-28,"1")+numLab(A[0]+34,166,"0");
    alt="Potence 1 encastrée dans le mur 0 en A"; }
  s+=fxs_axes(36,74);
  return svg(206,s,alt);
}
/* potence (câble BD au-dessus de la barre) ou console (biellette BD au-dessous) ; o.dirs : directions (degrés, sens trigo) des flèches candidates en D, numérotées o.nums */
function fxs_deuxF(o){
  const cab=o.type==="cable", ta=Math.tan(rad(o.al)), xw=34, xA=50, ap=Math.min(250,140/ta), yA=cab?164:96, sg=cab?-1:1;
  const A=[xA,yA], D=[xA+ap,yA], E=[xA+o.b*ap,yA], B=[xA,yA+sg*ap*ta];
  const chape=p=>`<rect x="${xw}" y="${(p[1]-8).toFixed(1)}" width="${xA-xw}" height="16" class="v-box"/>`;
  let s=wall(xw,cab?12:30,cab?236:252)+chape(A)+chape(B);
  s+=`<rect x="${xA}" y="${yA-7}" width="${(ap+14).toFixed(1)}" height="14" rx="4" class="v-body"/>`;
  s+=cab?L(B[0],B[1],D[0],D[1],"v-ink"):bar(B[0],B[1],D[0],D[1]);
  s+=piv(A[0],A[1])+piv(B[0],B[1])+piv(D[0],D[1]);
  if(cab) s+=L(E[0],yA+7,E[0],yA+24)+`<rect x="${(E[0]-18).toFixed(1)}" y="${yA+24}" width="36" height="22" rx="3" class="v-block"/>`+L(E[0],yA+35,E[0],yA+80,"v-f","f")+T(E[0]+8,yA+76,"P","v-lab")+T(E[0]-6,yA+21,"E","v-lab","end");
  else s+=L(E[0],yA-64,E[0],yA-9,"v-f","f")+T(E[0]-8,yA-50,"P","v-lab","end")+T(E[0]-8,yA-13,"E","v-lab","end");
  s+=(cab?T(xA-3,yA+24,"A","v-lab","end"):T(xA+8,yA-14,"A","v-lab"))+T(xA+12,cab?B[1]-4:B[1]+20,"B","v-lab");
  const lD=pol(D,21,cab?100:135); s+=T(lD[0],lD[1]+2,"D","v-lab","middle");
  o.dirs.forEach((a,k)=>{ const d=[Math.cos(rad(a)),-Math.sin(rad(a))], lp=add(D,d,76); s+=vec(D,add(D,d,58),"v-vec","k")+numLab(lp[0],lp[1],String(o.nums[k])); });
  return svg(cab?262:Math.round(B[1]+28),s,cab?"Potence : barre AD articulée en A, retenue par le câble BD, quatre flèches numérotées en D":"Console : barre AD articulée en A, soutenue par la biellette BD, quatre flèches numérotées en D");
}
/* planche posée sur le sol en A, appuyée sur l'arête C d'un muret ; o.th (degrés), o.c = AC / longueur ; I : concours du poids et de l'action en C ; flèches candidates en A */
function fxs_troisF(o){
  const th=o.th, cs=Math.cos(rad(th)), sn=Math.sin(rad(th)), u=[cs,-sn], n=[-sn,-cs], A=[70,224], w=5;
  const Lp=Math.min(272,192/(o.c*sn+(o.c-0.5)*cs*cs/sn)), Bt=add(A,u,Lp), G=add(A,u,Lp/2), K=add(add(A,u,o.c*Lp),n,-w);
  const I=add(K,n,(G[0]-K[0])/n[0]), Nt=add(K,n,44);
  let s=ground(18,384,A[1])+`<rect x="${K[0].toFixed(1)}" y="${K[1].toFixed(1)}" width="50" height="${(A[1]-K[1]).toFixed(1)}" class="v-box"/>`;
  s+=`<polygon points="${P2([A[0]-w/sn,A[1]])} ${P2([A[0]+w/sn,A[1]])} ${P2(add(Bt,n,-w))} ${P2(add(Bt,n,w))}" class="v-body"/>`;
  s+=L(G[0],G[1]-9,I[0],I[1],"v-dash")+L(Nt[0],Nt[1],I[0],I[1],"v-dash")+pt(I[0],I[1],"",0,0)+T(I[0]+8,I[1]-5,"I","v-lab");
  s+=gSym(G[0],G[1])+L(G[0],G[1]+9,G[0],G[1]+52,"v-f","f")+T(G[0]+8,G[1]+48,"P","v-lab")+T(G[0]-10,G[1]-8,"G","v-lab s","end");
  const lN=add(add(K,n,32),u,12); s+=L(K[0],K[1],Nt[0],Nt[1],"v-f","f")+T(lN[0],lN[1]+4,"N","v-lab");
  s+=pt(K[0],K[1],"",0,0)+T(K[0]+8,K[1]+18,"C","v-lab")+T(K[0]+25,A[1]-10,"muret","v-cap","middle")+T(24,A[1]-8,"sol","v-cap");
  const dI=deg(Math.atan2(A[1]-I[1],I[0]-A[0]));
  [dI,90,th,90+th].forEach((a,k)=>{ const d=[Math.cos(rad(a)),-Math.sin(rad(a))], lp=add(A,d,76); s+=vec(A,add(A,d,58),"v-vec","k")+numLab(lp[0],lp[1],String(o.nums[k])); });
  s+=pt(A[0],A[1],"",0,0)+T(A[0]+14,A[1]+20,"A","v-lab");
  return svg(252,s,"Planche posée sur le sol en A et appuyée sans frottement sur l'arête C d'un muret ; quatre flèches numérotées en A");
}
/* plateau guidé verticalement, portant une charge, tenu par un vérin vertical dessous (o.dessous) ou au-dessus (étrier) */
function fxs_verinV(o){
  const xl=104, xr=296, yp=o.dessous?118:206, ytop=o.dessous?yp-86:yp-90, yG=ytop+34;
  const roll=y=>`<circle cx="${xl+6}" cy="${y}" r="6" class="v-wheel" style="stroke-width:1.5"/><circle cx="${xr-6}" cy="${y}" r="6" class="v-wheel" style="stroke-width:1.5"/>`;
  let s=wall(xl,14,236)+fxs_wallR(xr,14,236);
  s+=`<rect x="${xl+12}" y="${yp}" width="${xr-xl-24}" height="12" rx="2" class="v-body"/>`+roll(yp+6);
  s+=`<rect x="150" y="${ytop}" width="100" height="${yp-ytop}" rx="3" class="v-block"/>`+T(200,ytop+18,"charge","v-cap","middle");
  s+=gSym(200,yG)+L(200,yG+9,200,yp-2,"v-f","f")+T(208,yp-12,"P","v-lab");
  if(o.dessous){ s+=`<rect x="195" y="${yp+12}" width="10" height="32" class="v-box"/><rect x="182" y="${yp+44}" width="36" height="${236-yp-44}" rx="3" class="v-body"/>`+ground(xl,xr,236);
    s+=T(212,yp+32,"F = ?","v-lab c")+T(226,yp+86,"vérin","v-cap")+T(150,yp+30,"plateau","v-cap","middle"); }
  else { s+=plafond(xl,xr,14)+`<rect x="182" y="14" width="36" height="56" rx="3" class="v-body"/><rect x="195" y="70" width="10" height="26" class="v-box"/>`;
    s+=`<rect x="${xl+12}" y="96" width="${xr-xl-24}" height="10" rx="2" class="v-body"/><rect x="${xl+12}" y="106" width="7" height="${yp-106}" class="v-body"/><rect x="${xr-19}" y="106" width="7" height="${yp-106}" class="v-body"/>`+roll(101);
    s+=T(212,90,"F = ?","v-lab c")+T(226,46,"vérin","v-cap")+T(200,yp+30,"plateau","v-cap","middle"); }
  s+=T(200,260,`plateau : ${o.m1} kg · charge : ${o.m2} kg`,"v-cap","middle");
  return svg(266,s,o.dessous?"Plateau guidé verticalement, portant une charge, poussé par un vérin vertical placé dessous":"Plateau guidé verticalement, portant une charge, suspendu à un vérin vertical placé au-dessus");
}
/* bras de robot rectiligne articulé en O, incliné de o.th ; poids P1, P2 en G1, G2 et charge Pc au bout ; distances le long du bras */
function fxs_brasI(o){
  const th=o.th, cs=Math.cos(rad(th)), sn=Math.sin(rad(th)), O=[62,222], u=[cs,-sn], n=[-sn,-cs];
  const sc=Math.min(270/(o.d3*cs),162/(o.d3*sn)), Pt=d=>add(O,u,d*sc), E=Pt(o.d3);
  let s=ground(16,124,262)+`<rect x="${O[0]-12}" y="${O[1]+12}" width="24" height="${262-O[1]-12}" class="v-box"/>`;
  s+=bar(O[0],O[1],E[0],E[1])+piv(O[0],O[1]);
  s+=L(E[0],E[1]+6,E[0]-10,E[1]+16,"v-ink")+L(E[0],E[1]+6,E[0]+10,E[1]+16,"v-ink")+`<rect x="${(E[0]-15).toFixed(1)}" y="${(E[1]+16).toFixed(1)}" width="30" height="24" rx="3" class="v-block"/>`;
  [[o.d1,"P1"],[o.d2,"P2"]].forEach(([d,lab])=>{ const p=Pt(d); s+=gSym(p[0],p[1])+L(p[0],p[1]+9,p[0],p[1]+50,"v-f","f")+T(p[0]+7,p[1]+46,lab,"v-lab s"); });
  s+=L(E[0],E[1]+40,E[0],E[1]+82,"v-f","f")+T(E[0]+7,E[1]+78,"Pc","v-lab s");
  s+=fxs_ext(O,n,9,50);
  [[o.d1,14],[o.d2,30],[o.d3,46]].forEach(([d,off])=>{ const p=Pt(d); s+=fxs_ext(p,n,9,off+4)+fxs_cotA(add(O,n,off),add(p,n,off),u,n,`${nf(d,2)} m`); });
  const x1=add(E,u,9), x2=add(E,u,58), lt=pol(E,54,th/2);
  s+=L(E[0]+8,E[1],E[0]+60,E[1],"v-dash")+L(x1[0],x1[1],x2[0],x2[1],"v-dash")+arcP(E,40,0,th)+T(lt[0],lt[1]+5,"θ","v-lab s","middle");
  const lC=pol(O,46,174); s+=arcP(O,30,Math.max(160,th+105),220,"v-n","a")+T(lC[0],lC[1]+5,"C","v-lab a","end")+T(O[0]-11,O[1]+5,"O","v-lab","end");
  return svg(272,s,"Bras de robot rectiligne articulé en O, incliné d'un angle thêta sur l'horizontale, portant une charge au bout");
}
/* poutre isolée : F vers le bas, actions verticales Y_A (cherchée) et Y_B (connue) vers le haut */
function fxs_poutreR(o){
  const x0=64, x1=336, yb=100, xa=x0+(x1-x0)*o.YB/o.F;
  let s=`<rect x="${x0-14}" y="${yb}" width="${x1-x0+28}" height="14" rx="2" class="v-body"/>`;
  s+=pt(x0,yb+7,"",0,0)+pt(x1,yb+7,"",0,0)+T(x0-20,yb+12,"A","v-lab","end")+T(x1+20,yb+12,"B","v-lab");
  s+=L(xa,yb-62,xa,yb-3,"v-f","f")+T(xa+8,yb-46,`F = ${nf(o.F,0)} N`,"v-lab s");
  s+=vec([x0,yb+80],[x0,yb+17])+T(x0+8,yb+70,"Y_A","v-lab c")+L(x1,yb+80,x1,yb+17,"v-f","f")+T(x1-8,yb+70,`Y_B = ${nf(o.YB,0)} N`,"v-lab s","end");
  s+=T(200,yb+108,"poutre isolée (poids négligé)","v-cap","middle");
  return svg(yb+118,s,"Poutre isolée soumise à l'effort F et aux actions verticales des appuis en A et B");
}
/* bus articulé : caisse arrière (essieu C), caisse avant (essieux B et A), articulation R ; actions du sol inconnues */
function fxs_bus(o){
  const yg=192, R=15, top=86, bot=yg-24, xs={C:62,B:236,A:344}, xG2=114, xG1=290;
  let s=ground(12,390,yg);
  s+=`<rect x="16" y="${top}" width="144" height="${bot-top}" rx="6" class="v-body"/>`;
  s+=`<path d="M178 ${bot} L178 ${top} L360 ${top} Q378 ${top} 382 ${top+24} L386 ${bot} Z" class="v-body"/>`;
  for(let x=26;x<150;x+=32) s+=`<rect x="${x}" y="${top+10}" width="24" height="22" rx="2" class="v-block"/>`;
  for(let x=190;x<340;x+=32) s+=`<rect x="${x}" y="${top+10}" width="24" height="22" rx="2" class="v-block"/>`;
  s+=`<path d="M352 ${top+10} L368 ${top+10} Q375 ${top+14} 377 ${top+32} L352 ${top+32} Z" class="v-block"/>`;
  let z=""; for(let y=top+4,k=0;y<=bot-2;y+=8,k++) z+=`${k%2?174:164},${y} `; s+=`<polyline points="${z.trim()}" class="v-thin"/>`;
  s+=bar(146,bot-10,192,bot-10)+piv(169,bot-10)+T(169,bot+16,"R","v-lab","middle");
  Object.entries(xs).forEach(([k,x])=>{ s+=`<circle cx="${x}" cy="${yg-R}" r="${R}" class="v-wheel"/>`+piv(x,yg-R)+vec([x,yg+44],[x,yg+4])+T(x+9,yg+30,k,"v-lab"); });
  s+=gSym(xG2,132)+L(xG2,141,xG2,182,"v-f","f")+T(xG2+8,178,"P2","v-lab s")+gSym(xG1,132)+L(xG1,141,xG1,182,"v-f","f")+T(xG1+8,178,"P1","v-lab s");
  s+=T(88,top-10,`caisse arrière : ${o.m2} t`,"v-cap","middle")+T(282,top-10,`caisse avant : ${o.m1} t`,"v-cap","middle")+T(388,24,"avant →","v-cap","end");
  return svg(yg+50,s,"Bus articulé : caisse avant sur les essieux A et B, caisse arrière sur l'essieu C, reliées par l'articulation R");
}

/* ===== figures : transmission ===== */
/* engrenages extérieurs en ligne : o.Z = [Z1, Z2, …] ; o.s0 = sens de la roue 1 (+1 trigo, −1 horaire) ; o.q : roue dont le sens est demandé */
function fx_trans_engr(o){
  const Z=o.Z, n=Z.length, lk=o.link||Z.slice(1).map(()=>"m"), ns=lk.filter(x=>x==="s").length, gap=30;
  const x0=o.mot?64:(o.s0?40:16), x1=o.out?350:(o.q!=null?362:384), tot=Z.reduce((a,b)=>a+b,0), k=Math.min((x1-x0-gap*ns)/(2*tot),64/Math.max(...Z)), cy=116;
  let x=(x0+x1)/2-(2*k*tot+gap*ns)/2; const C=[];
  Z.forEach((z,i)=>{ const r=k*z; C.push([x+r,cy,r]); x+=2*r+(lk[i]==="s"?gap:0); });
  let s="";
  lk.forEach((l,i)=>{ if(l==="s") s+=`<line x1="${C[i][0].toFixed(1)}" y1="${cy}" x2="${C[i+1][0].toFixed(1)}" y2="${cy}" class="v-ink" style="stroke-width:4"/>`; });
  if(o.mot){ s+=`<rect x="8" y="${cy-15}" width="42" height="30" rx="4" class="v-box"/>`+T(29,cy+5,"M","v-lab","middle")+`<line x1="50" y1="${cy}" x2="${C[0][0].toFixed(1)}" y2="${cy}" class="v-ink" style="stroke-width:4"/>`; }
  if(o.out){ const c=C[n-1]; s+=`<line x1="${c[0].toFixed(1)}" y1="${cy}" x2="${(c[0]+c[2]+8).toFixed(1)}" y2="${cy}" class="v-ink" style="stroke-width:4"/>`+L(c[0]+c[2]+8,cy,392,cy,"v-ink","k")+T(392,cy-10,"sortie","v-cap","end"); }
  const rmax=Math.max(...C.map(c=>c[2])), base=cy+rmax+24, rows=[];
  C.forEach((c,i)=>{ let r=0; while(rows[r]!=null&&c[0]-rows[r]<66) r++; rows[r]=c[0]; const yl=base+16*r;
    if(yl-12>cy+c[2]+6) s+=L(c[0],cy+c[2]+5,c[0],yl-12,"v-dash");
    s+=T(c[0],yl,`Z${i+1} = ${o.zlab&&o.zlab[i]!=null?o.zlab[i]:Z[i]}`,"v-lab s","middle")+(o.labs&&o.labs[i]?T(c[0],yl+15,o.labs[i],"v-cap","middle"):""); });
  const top=o.mot&&o.s0;
  C.forEach((c,i)=>{ const p=i===0&&top?pol([c[0],cy],c[2]+26,130):[c[0],cy-c[2]-22]; s+=gear(c,c[2])+numLab(p[0],p[1],String(i+1)); });
  if(o.s0) s+=top?rotA([C[0][0],cy],C[0][2]+11,o.s0,45,105):rotA([C[0][0],cy],C[0][2]+12,o.s0,150,210);
  if(o.q!=null){ const c=C[o.q]; s+=T(c[0]+c[2]+12,cy-c[2]*0.55,"?","v-q"); }
  const yb=base+16*(rows.length-1)+(o.labs?16:0);
  if(o.cap) s+=T(200,yb+24,o.cap,"v-cap","middle");
  const hb=yb+(o.cap?34:12);
  return svg(hb,s,"Train d'engrenages en ligne : roues engrenées tangentes, roues solidaires reliées par leur arbre");
}
/* poulies et courroie, ou pignons et chaîne : o.r1, o.r2 (valeurs de dessin), o.kind, o.lab = [haut1, bas1, haut2, bas2], o.s (sens de la motrice), o.q */
function fx_trans_poulie(o){
  const k=72/Math.max(o.r1,o.r2), r1=Math.max(16,o.r1*k), r2=Math.max(16,o.r2*k), C1=[104,118], C2=[296,118], D=C2[0]-C1[0];
  const nx=(r1-r2)/D, ny=Math.sqrt(1-nx*nx);
  const up=[[C1[0]+r1*nx,C1[1]-r1*ny],[C2[0]+r2*nx,C2[1]-r2*ny]], dn=[[C1[0]+r1*nx,C1[1]+r1*ny],[C2[0]+r2*nx,C2[1]+r2*ny]];
  const st=o.kind==="chaine"?' style="stroke-width:3.2;stroke-dasharray:4 2.4"':' style="stroke-width:3.2"';
  let s=(o.kind==="courroie"?`<circle cx="${C1[0]}" cy="${C1[1]}" r="${r1.toFixed(1)}" class="v-wheel"/><circle cx="${C2[0]}" cy="${C2[1]}" r="${r2.toFixed(1)}" class="v-wheel"/>`+piv(C1[0],C1[1])+piv(C2[0],C2[1]):gear(C1,r1)+gear(C2,r2));
  s+=`<line x1="${up[0][0].toFixed(1)}" y1="${up[0][1].toFixed(1)}" x2="${up[1][0].toFixed(1)}" y2="${up[1][1].toFixed(1)}" class="v-ink"${st}/>`;
  s+=`<line x1="${dn[0][0].toFixed(1)}" y1="${dn[0][1].toFixed(1)}" x2="${dn[1][0].toFixed(1)}" y2="${dn[1][1].toFixed(1)}" class="v-ink"${st}/>`;
  s+=rotA(C1,r1+12,o.s,150,210);
  if(o.q) s+=T(C2[0]+r2+14,C2[1]+9,"?","v-q"); else if(o.s2) s+=rotA(C2,r2+12,o.s2,-30,30);
  const lab=o.lab||["","","",""], yl=C1[1]+Math.max(r1,r2)+26;
  s+=T(C1[0],yl,lab[0],"v-lab s","middle")+T(C1[0],yl+16,lab[1],"v-cap","middle")+T(C2[0],yl,lab[2],"v-lab s","middle")+T(C2[0],yl+16,lab[3],"v-cap","middle");
  return svg(yl+26,s,o.kind==="chaine"?"Transmission par pignons et chaîne":"Transmission par poulies et courroie");
}
/* roue et vis sans fin : vis horizontale (moteur) au-dessus de la roue ; o.tambour : tambour coaxial et charge */
function fx_trans_vsf(o){
  const C=[236,126], R=62, yv=C[1]-R-16;
  let s=`<rect x="12" y="${yv-15}" width="46" height="30" rx="4" class="v-box"/>`+T(35,yv+5,"M","v-lab","middle")+L(58,yv,96,yv,"v-ink");
  s+=`<rect x="96" y="${yv-16}" width="268" height="32" rx="6" class="v-body"/>`;
  for(let x=108;x<=352;x+=12) s+=L(x,yv+16,x+8,yv-16,"v-thin");
  s+=gear(C,R);
  if(o.tambour){ s+=`<circle cx="${C[0]}" cy="${C[1]}" r="26" class="v-block"/>`+piv(C[0],C[1])+L(C[0]+26,C[1],C[0]+26,C[1]+96)+`<rect x="${C[0]+8}" y="${C[1]+96}" width="36" height="26" rx="2" class="v-block"/>`;
    s+=T(C[0]+50,C[1]+114,"charge","v-cap"); }
  s+=T(96,yv-24,o.lv||"vis","v-lab s")+T(C[0]-R-10,C[1]+R-6,o.lr||"roue","v-lab s","end");
  return svg(o.tambour?C[1]+130:C[1]+R+18,s,"Réducteur à roue et vis sans fin, vis entraînée par le moteur");
}
/* pignon et crémaillère : o.s = sens de rotation du pignon (+1 trigo, −1 horaire), o.q : sens de la crémaillère demandé, o.lab */
function fx_trans_crem(o){
  const C=[176,96], r=58, yr=C[1]+r;
  let s=gear(C,r)+`<rect x="24" y="${yr}" width="352" height="30" class="v-body"/>`;
  for(let x=30;x<=368;x+=12) s+=`<path d="M${x} ${yr} L${x+4} ${yr-6} L${x+8} ${yr}" class="v-thin"/>`;
  s+=rotA(C,r+14,o.s,55,125)+T(C[0]+r+18,C[1]-r+6,o.lp||"pignon","v-lab s");
  s+=T(30,yr+50,o.lc||"crémaillère","v-lab s");
  if(o.q) s+=T(318,yr-22,"?","v-q","middle")+L(270,yr-30,302,yr-30,"v-dash")+L(334,yr-30,366,yr-30,"v-dash");
  else if(o.v) s+=vec([o.v>0?282:352,yr-24],[o.v>0?352:282,yr-24],"v-t","c")+T(317,yr-34,"v","v-lab c","middle");
  return svg(yr+62,s,"Pignon et crémaillère");
}
/* système vis-écrou : moteur, vis de pas p, écrou lié au chariot ; o.lab */
function fx_trans_vis(o){
  const yv=148;
  let s=`<rect x="12" y="${yv-16}" width="48" height="32" rx="4" class="v-box"/>`+T(36,yv+5,"M","v-lab","middle")+L(60,yv,82,yv,"v-ink");
  s+=`<rect x="82" y="${yv-8}" width="290" height="16" class="v-body"/>`;
  for(let x=90;x<=362;x+=10) if(x<188||x>240) s+=L(x,yv+8,x+6,yv-8,"v-thin");
  s+=`<rect x="84" y="${yv-18}" width="14" height="36" class="v-box"/><rect x="356" y="${yv-18}" width="14" height="36" class="v-box"/>`+ground(70,384,yv+40);
  s+=L(91,yv+18,91,yv+40,"v-ink")+L(363,yv+18,363,yv+40,"v-ink");
  s+=`<rect x="196" y="${yv-14}" width="44" height="28" rx="2" class="v-box"/><rect x="160" y="${yv-58}" width="116" height="44" rx="4" class="v-block"/>`+T(218,yv-31,"chariot","v-cap","middle");
  if(o.v!==false) s+=vec([234,yv-72],[300,yv-72])+T(304,yv-68,"v","v-lab c");
  s+=T(104,yv+32,o.lab||"vis","v-lab s")+T(218,yv+4,"écrou","v-cap","middle");
  return svg(yv+52,s,"Système vis-écrou : la vis entraînée par le moteur déplace l'écrou lié au chariot");
}
/* chaîne de transmission en blocs : o.b = [{t:[lignes], v:[lignes sous le bloc]}] */
function fx_trans_bloc(o){
  const n=o.b.length, gap=18, w=(392-gap*(n-1))/n;
  let s="";
  o.b.forEach((b,i)=>{ const x=4+i*(w+gap); s+=rbox(x,30,w,42,b.t);
    if(i<n-1) s+=L(x+w,51,x+w+gap-1,51,"v-me","c");
    s+=multi(x+w/2,92,b.v||[],"v-sm","middle",14); });
  const nv=Math.max(...o.b.map(b=>(b.v||[]).length));
  if(o.cap) s+=T(200,18,o.cap,"v-cap","middle");
  return svg(92+14*nv,s,"Chaîne de transmission de puissance");
}

/* ===== figures ajoutées : transmission (préfixe f2_tra_) ===== */
/* texte avec indice */
const f2_tra_sub=(b,i,r)=>`${b}<tspan dy="4" font-size="10.5">${i}</tspan><tspan dy="-4">${r||""}</tspan>`;
/* flèche de rotation autour d'un arbre horizontal vu de côté ; q : grandeur cherchée (orange) */
const f2_tra_rot=(x,y,ry,q)=>`<path d="M${x-3} ${y-ry} A${(ry*0.4).toFixed(1)} ${ry} 0 1 1 ${x-8} ${y+ry-2}" class="${q?"v-t":"v-n"}" marker-end="url(#m-${q?"c":"a"})"/>`;
/* repère : texte et trait de rappel vers le point visé */
const f2_tra_rep=(x,y,px,py,t,a)=>L(x+(a==="end"?4:-4),y-4,px,py,"v-thin")+T(x,y,t,"v-cap",a||"start");
/* ajoute des éléments à une figure déjà construite */
const f2_tra_plus=(fig,s)=>fig.replace("</svg>",s+"</svg>");
/* boîte d'un transmetteur à trouver */
const f2_tra_boiteQ=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="v-boxq"/>`+T(x+w/2,y+h/2+9,"?","v-q","middle");
/* bloc hachuré (mur, linteau, pilier) */
function f2_tra_hatchBox(x,y,w,h){ let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="v-box"/>`; for(let k=6;k<w+h;k+=7){ const x1=x+Math.min(k,w), y1=y+Math.max(0,k-w), x2=x+Math.max(0,k-h), y2=y+Math.min(k,h); s+=L(x1,y1,x2,y2,"v-hatch"); } return s; }
/* cote verticale */
const f2_tra_vcote=(x,y1,y2)=>`<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;

/* motoréducteur vu de côté : moteur, réducteur, arbre de sortie.
   o.g : lignes écrites dans le réducteur ; o.e, o.s : lignes sous l'arbre d'entrée et de sortie ({t, c}) ; o.qe, o.qs : couple cherché (flèche orange) ; o.plaque : plaque signalétique */
function f2_tra_motored(o){
  const y=120, Lb=(arr,x)=>(arr||[]).map((l,i)=>T(x,194+i*17,l.t,l.c||"v-lab s","middle")).join("");
  let s=`<rect x="20" y="86" width="120" height="68" rx="10" class="v-body"/>`+T(80,126,"M","v-lab","middle");
  s+=`<rect x="140" y="${y-6}" width="36" height="12" rx="2" class="v-box"/><rect x="176" y="66" width="90" height="108" rx="4" class="v-block"/><rect x="266" y="${y-6}" width="84" height="12" rx="2" class="v-box"/>`;
  s+=T(221,84,"réducteur","v-cap","middle")+(o.g||[]).map((l,i)=>T(221,114+i*20,l.t,l.c||"v-lab s","middle")).join("");
  s+=f2_tra_rot(158,y,22,o.qe)+f2_tra_rot(318,y,22,o.qs)+Lb(o.e,158)+Lb(o.s,318);
  if(o.plaque){ s+=`<rect x="10" y="6" width="164" height="70" rx="4" class="v-box"/>`; [[17,13],[167,13],[17,69],[167,69]].forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="2.2" class="v-pt"/>`);
    s+=T(92,26,"MOTORÉDUCTEUR","v-smb","middle")+o.plaque.map((l,i)=>T(92,46+i*17,l,"v-smb","middle")).join("")+L(80,76,80,86,"v-thin"); }
  const n=Math.max((o.e||[]).length,(o.s||[]).length);
  return svg(n?186+17*n:182,s,"Motoréducteur : moteur, réducteur et arbre de sortie");
}
/* éolienne : rotor lent, transmission à identifier, génératrice rapide */
function f2_tra_eolienne(o){
  const yg=250; let s=ground(20,380,yg)+`<path d="M184 ${yg} L193 108 L207 108 L216 ${yg} Z" class="v-body"/>`;
  s+=`<polygon points="140,74 148,74 146,12 141,14" class="v-body"/><polygon points="140,94 148,94 146,156 141,154" class="v-body"/>`;
  s+=`<rect x="150" y="58" width="200" height="52" rx="12" class="v-box"/><path d="M150 68 Q116 84 150 100 Z" class="v-body"/>`;
  s+=`<rect x="150" y="79" width="48" height="10" class="v-box"/>`+f2_tra_boiteQ(198,66,48,36)+`<rect x="246" y="80" width="20" height="8" class="v-box"/><rect x="266" y="68" width="66" height="32" rx="6" class="v-body"/>`+T(299,89,"G","v-lab s","middle");
  s+=f2_tra_rot(172,84,18)+T(14,184,o.rot,"v-lab s")+L(96,172,134,98,"v-thin");
  s+=T(392,32,o.gen,"v-lab s","end")+L(310,38,300,68,"v-thin");
  s+=T(300,130,"nacelle (vue en coupe)","v-cap","middle");
  return svg(260,s,"Éolienne : le rotor entraîne la génératrice à travers une transmission à identifier");
}
/* robot mobile vu de côté : moteur, réducteur, roue motrice, roue folle.
   o.Nm (texte au-dessus du moteur, absent : pas de moteur dessiné), o.r (texte dans le réducteur), o.rq (réducteur à trouver),
   o.D (cote du diamètre) ou o.R (cote du rayon), o.Nr (fréquence de rotation de la roue), o.v (flèche de vitesse), o.vq (vitesse cherchée) */
function f2_tra_robot(o){
  const yg=206, W=[308,156], r=50;
  let s=ground(14,386,yg)+`<rect x="44" y="94" width="196" height="14" rx="3" class="v-body"/>`+L(60,108,60,186)+`<circle cx="60" cy="196" r="10" class="v-wheel"/>`+T(60,232,"roue folle","v-cap","middle");
  if(o.Nm!=null){ s+=`<rect x="84" y="128" width="104" height="54" rx="9" class="v-body"/>`+T(136,160,"M","v-lab","middle")+L(110,108,110,128)+L(160,108,160,128)+T(120,84,o.Nm,"v-lab s","middle");
    s+=`<rect x="192" y="122" width="60" height="68" rx="4" class="${o.rq?"v-boxq":"v-block"}"/>`+L(222,108,222,122)+`<rect x="188" y="151" width="4" height="10" class="v-box"/><rect x="252" y="150" width="${W[0]-252}" height="12" class="v-box"/>`;
    s+=o.rq==="?"?T(222,165,"?","v-q","middle"):T(222,160,o.r,o.rq?"v-lab c s":"v-smb","middle"); }
  else s+=bar(232,104,W[0],W[1]);
  s+=`<circle cx="${W[0]}" cy="${W[1]}" r="${r}" class="v-wheel"/><circle cx="${W[0]}" cy="${W[1]}" r="${r-9}" class="v-thin"/><circle cx="${W[0]}" cy="${W[1]}" r="10" class="v-box"/>`;
  if(o.D) s+=L(W[0]-r,W[1]-4,W[0]-r,92,"v-dash")+L(W[0]+r,W[1]-4,W[0]+r,92,"v-dash")+`<line x1="${W[0]-r}" y1="96" x2="${W[0]+r}" y2="96" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(W[0],90,o.D,"v-lab s","middle");
  if(o.R) s+=`<line x1="${W[0]}" y1="${W[1]-10}" x2="${W[0]}" y2="${W[1]-r}" class="v-cote" marker-end="url(#m-d)"/>`+T(W[0],W[1]-r-12,o.R,"v-lab s","middle");
  if(o.Nr) s+=arcP(W,r+12,62,6,"v-n","a")+T(392,74,o.Nr,"v-lab a s","end");
  s+=L(290,36,360,36,o.vq?"v-t":"v-f",o.vq?"c":"f")+T(325,26,o.v,o.vq?"v-lab c":"v-lab s","middle");
  return svg(240,s,"Robot mobile vu de côté : moteur, réducteur et roue motrice");
}
/* système qui doit rester en position moteur arrêté : k = 0 store banne, 1 porte de garage, 2 lève-vitre, 3 barrière levante, 4 treuil */
function f2_tra_irrev(k){
  let s="", part="";
  const P=(x,y1,y2)=>L(x,y1,x,y2,"v-f","f")+T(x+8,y2-4,"P","v-lab");
  if(k===0){ s+=wall(30,10,190)+`<circle cx="54" cy="42" r="15" class="v-body"/>`+L(30,42,39,42)+`<line x1="60" y1="56" x2="324" y2="110" class="v-ink" style="stroke-width:3"/>`;
    s+=bar(34,96,180,104)+bar(180,104,326,120)+piv(34,96)+piv(180,104)+`<rect x="318" y="104" width="22" height="18" rx="2" class="v-block"/>`+P(329,124,176)+T(186,70,"toile","v-cap","middle"); part="tube du store"; }
  else if(k===1){ s+=f2_tra_hatchBox(40,10,320,22)+f2_tra_hatchBox(40,32,24,158)+f2_tra_hatchBox(336,32,24,158)+ground(20,380,190);
    s+=`<rect x="64" y="66" width="272" height="80" class="v-block"/>`; for(let y=78;y<146;y+=12) s+=L(64,y,336,y,"v-thin");
    s+=`<circle cx="200" cy="52" r="20" class="v-block"/>`+piv(200,52)+P(200,150,184); part="rouleau de la porte"; }
  else if(k===2){ s+=`<rect x="112" y="44" width="186" height="104" rx="3" class="v-box"/>`+`<path d="M70 96 L118 22 L300 22 L322 96" class="v-ink"/>`+`<rect x="60" y="96" width="270" height="88" rx="10" class="v-body"/>`;
    s+=L(118,44,292,44,"v-thin")+P(205,52,90)+T(205,36,"vitre","v-cap","middle")+T(195,146,"portière","v-cap","middle")+`<rect x="270" y="112" width="34" height="9" rx="4" class="v-box"/>`; part="mécanisme de la vitre"; }
  else if(k===3){ s+=ground(20,380,190)+`<rect x="48" y="98" width="50" height="92" rx="3" class="v-box"/>`+bar(73,110,372,110)+piv(73,110)+P(222,120,166)+T(372,92,"lisse de la barrière","v-cap","end"); part="axe de la lisse"; }
  else { s+=ground(20,380,190)+L(150,190,192,48)+L(250,190,208,48)+`<circle cx="200" cy="44" r="24" class="v-body"/>`+piv(200,44)+L(224,44,224,98);
    s+=`<rect x="196" y="98" width="56" height="40" rx="2" class="v-block"/>`+T(224,123,"charge","v-cap","middle")+P(224,140,182); part="tambour du treuil"; }
  s+=`<rect x="24" y="222" width="60" height="32" rx="6" class="v-body"/>`+T(54,243,"M","v-lab","middle")+`<line x1="84" y1="238" x2="118" y2="238" class="v-ink" style="stroke-width:4"/>`+f2_tra_boiteQ(118,220,70,36)+`<line x1="188" y1="238" x2="226" y2="238" class="v-ink" style="stroke-width:4"/>`;
  s+=T(153,214,"réducteur","v-cap","middle")+T(232,243,part,"v-lab s")+T(54,270,"moteur à l'arrêt","v-cap","middle");
  return svg(278,s,["Store banne","Porte de garage enroulable","Lève-vitre de portière","Barrière levante","Treuil de levage"][k]+" : la charge tend à faire tourner le mécanisme ; moteur à l'arrêt, réducteur à choisir");
}
/* transformation de mouvement : k = 0 rotation du moteur → translation d'un chariot ; 1 renvoi entre deux arbres perpendiculaires */
function f2_tra_transfo(o){
  let s="";
  if(o.k===0){ s+=`<rect x="16" y="96" width="82" height="56" rx="9" class="v-body"/>`+T(57,129,"M","v-lab","middle")+`<rect x="98" y="118" width="32" height="12" rx="2" class="v-box"/>`+f2_tra_rot(114,124,22)+T(114,172,"rotation","v-cap","middle");
    s+=f2_tra_boiteQ(130,90,82,68)+`<line x1="212" y1="124" x2="252" y2="124" class="v-ink" style="stroke-width:3"/>`+ground(230,390,158);
    s+=`<rect x="252" y="104" width="110" height="44" rx="3" class="v-block"/><circle cx="272" cy="152" r="6" class="v-wheel"/><circle cx="342" cy="152" r="6" class="v-wheel"/>`+T(307,130,"chariot","v-cap","middle");
    s+=L(262,86,346,86,"v-n","a")+T(304,76,"translation","v-cap","middle");
    return svg(186,s,"Le moteur tourne ; le chariot doit avancer en ligne droite ; transmetteur à identifier"); }
  s+=`<rect x="16" y="120" width="82" height="56" rx="9" class="v-body"/>`+T(57,153,"M","v-lab","middle")+`<rect x="98" y="142" width="44" height="12" rx="2" class="v-box"/>`+f2_tra_rot(122,148,22)+T(14,202,`entrée : ${o.Ne}`,"v-lab s");
  s+=f2_tra_boiteQ(142,112,80,72)+`<rect x="176" y="56" width="12" height="56" rx="2" class="v-box"/>`+bar(182,52,300,44)+piv(182,52);
  s+=`<path d="M152 66 A30 9 0 1 0 214 70" class="v-n" marker-end="url(#m-a)"/>`+T(236,92,`sortie : ${o.Ns}`,"v-lab s");
  s+=L(98,148,142,148,"v-dash")+L(222,148,390,148,"v-dash")+L(182,20,182,46,"v-dash")+L(182,184,182,214,"v-dash")+T(388,140,"axe d'entrée","v-cap","end")+T(190,24,"axe de sortie","v-cap");
  return svg(222,s,"Arbre moteur horizontal et arbre de sortie vertical, perpendiculaires ; transmetteur à identifier");
}
/* treuil : moteur, réducteur, tambour, câble et charge ; o.ask = "Cs" ou "Cm" */
function f2_tra_treuil(o){
  const C=[240,84], R=30, yb=250;
  let s=ground(14,386,yb)+`<rect x="20" y="118" width="244" height="12" rx="2" class="v-body"/>`+L(40,130,40,yb)+L(220,130,220,yb)+L(34,yb,46,yb,"v-ink");
  s+=`<rect x="26" y="66" width="70" height="40" rx="7" class="v-body"/>`+T(61,91,"M","v-lab","middle")+`<rect x="96" y="80" width="14" height="8" class="v-box"/><rect x="110" y="56" width="66" height="56" rx="3" class="v-block"/>`+L(61,106,61,118)+L(143,112,143,118);
  s+=T(143,78,`r = 1/${o.k}`,"v-smb","middle")+T(143,98,`η = ${o.eta}`,"v-smb","middle")+`<rect x="176" y="80" width="${C[0]-176}" height="8" class="v-box"/>`;
  s+=`<circle cx="${C[0]}" cy="${C[1]}" r="${R}" class="v-wheel"/><circle cx="${C[0]}" cy="${C[1]}" r="8" class="v-box"/>`+L(C[0],C[1]+R,C[0],118)+L(C[0]+R,C[1],C[0]+R,180);
  s+=`<rect x="${C[0]+R-30}" y="180" width="60" height="44" rx="3" class="v-block"/>`+T(C[0]+R,207,`${o.m} kg`,"v-smb","middle");
  s+=L(C[0]-R,C[1]-4,C[0]-R,36,"v-dash")+L(C[0]+R,C[1]-4,C[0]+R,36,"v-dash")+`<line x1="${C[0]-R}" y1="40" x2="${C[0]+R}" y2="40" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(C[0],34,`D = ${o.D} mm`,"v-lab s","middle");
  s+=arcP(C,R+12,30,-40,o.ask==="Cs"?"v-t":"v-n",o.ask==="Cs"?"c":"a")+T(C[0]+R+16,C[1]+44,o.ask==="Cs"?"Cs = ?":"Cs","v-lab "+(o.ask==="Cs"?"c":"a s"));
  s+=f2_tra_rot(103,84,18,o.ask==="Cm")+T(61,50,o.ask==="Cm"?"Cm = ?":"Cm",o.ask==="Cm"?"v-lab c":"v-lab a s","middle");
  return svg(262,s,"Treuil : moteur, réducteur, tambour de diamètre D, câble et charge levée à vitesse constante");
}
/* bras de robot : articulation O motorisée, rotation de θ ; o.th (degrés), o.k */
function f2_tra_bras(o){
  const O=[200,182], Lb=148, a0=(180-o.th)/2, a1=a0+o.th, E0=pol(O,Lb,a0), E1=pol(O,Lb,a1);
  const pince=(E,a)=>{ const u=[Math.cos(rad(a)),-Math.sin(rad(a))], n=[-u[1],u[0]], q=add(E,u,10); return L(E[0],E[1],q[0],q[1])+L(q[0]+n[0]*9,q[1]+n[1]*9,q[0]-n[0]*9,q[1]-n[1]*9)+L(q[0]+n[0]*9,q[1]+n[1]*9,q[0]+n[0]*9+u[0]*12,q[1]+n[1]*9+u[1]*12)+L(q[0]-n[0]*9,q[1]-n[1]*9,q[0]-n[0]*9+u[0]*12,q[1]-n[1]*9+u[1]*12); };
  let s=ground(20,380,236)+`<rect x="138" y="196" width="124" height="40" rx="4" class="v-body"/>`+T(200,214,"motoréducteur","v-cap","middle")+T(200,230,`r = 1/${o.k}`,"v-lab s","middle");
  s+=L(O[0],O[1],E0[0],E0[1],"v-dash")+pt(E0[0],E0[1],"")+T(E0[0]+(a0<90?6:-6),E0[1]+18,"départ","v-cap",a0<90?"start":"end");
  s+=bar(O[0],O[1],E1[0],E1[1])+pince(E1,a1)+`<circle cx="${O[0]}" cy="${O[1]}" r="12" class="v-block"/>`+piv(O[0],O[1]);
  const m=pol(O,74,(a0+a1)/2); s+=arcP(O,56,a0,a1,"v-n","a")+T(m[0],m[1]+5,`θ = ${o.th}°`,"v-lab a s","middle");
  s+=T(392,268,"arbre du moteur : ? tours","v-lab c s","end");
  return svg(276,s,"Bras de robot articulé en O, entraîné par un motoréducteur : rotation d'un angle θ");
}
/* axe d'imprimante 3D : poulie crantée sur le moteur, courroie, chariot ; o.Z, o.pc, o.np (pas par tour, facultatif), o.ask */
function f2_tra_imprimante(o){
  const P1=[82,90], P2=[330,90], r=16;
  let s=`<rect x="12" y="36" width="20" height="186" class="v-box"/><rect x="368" y="36" width="20" height="186" class="v-box"/>`+L(32,150,368,150,"v-ink")+L(32,155,368,155,"v-thin");
  s+=`<rect x="52" y="60" width="60" height="60" rx="6" class="v-body"/>`+gear(P1,r)+`<circle cx="${P2[0]}" cy="${P2[1]}" r="${r}" class="v-wheel"/>`+piv(P2[0],P2[1]);
  s+=`<line x1="${P1[0]}" y1="${P1[1]-r-2}" x2="${P2[0]}" y2="${P2[1]-r-2}" class="v-ink" style="stroke-width:3"/><line x1="${P1[0]}" y1="${P1[1]+r+2}" x2="${P2[0]}" y2="${P2[1]+r+2}" class="v-ink" style="stroke-width:3"/>`;
  for(let x=P1[0]+8;x<P2[0];x+=8) s+=L(x,P1[1]-r+1,x,P1[1]-r+4,"v-thin")+L(x,P1[1]+r-1,x,P1[1]+r-4,"v-thin");
  s+=`<rect x="180" y="114" width="64" height="56" rx="4" class="v-block"/><rect x="196" y="104" width="32" height="12" rx="2" class="v-box"/><path d="M204 170 L220 170 L212 186 Z" class="v-box"/>`;
  s+=`<rect x="40" y="208" width="320" height="10" rx="2" class="v-box"/><rect x="190" y="194" width="44" height="14" class="v-block"/>`;
  s+=T(40,26,"moteur pas à pas","v-cap")+(o.np?T(40,46,`${o.np} pas par tour`,"v-lab s"):"");
  s+=T(40,142,`poulie : ${o.Z} dents`,"v-lab s")+T(228,62,`courroie crantée : pas ${o.pc} mm`,"v-lab s","middle");
  s+=L(254,132,318,132,"v-t","c")+T(254,124,o.ask==="pas"?"x = ? par pas":"x = ? par tour","v-lab c s");
  return svg(226,s,"Axe d'imprimante 3D : le moteur entraîne une courroie crantée à laquelle est fixée la tête d'impression");
}
/* vérin électrique : moteur parallèle, courroie, vis, écrou et tige qui pousse la charge ; o.ask = "Cv" ou "Cm" */
function f2_tra_verin(o){
  let s=`<rect x="120" y="78" width="190" height="46" rx="4" class="v-box"/><rect x="128" y="95" width="92" height="12" class="v-body"/>`;
  for(let x=132;x<=214;x+=8) s+=L(x,107,x+5,95,"v-thin");
  s+=`<rect x="220" y="88" width="26" height="26" rx="2" class="v-block"/><rect x="246" y="94" width="104" height="14" rx="2" class="v-box"/><rect x="350" y="56" width="42" height="90" rx="3" class="v-block"/><text x="371" y="101" class="v-cap" text-anchor="middle" transform="rotate(-90 371 101)">charge</text>`;
  s+=L(304,46,348,46,"v-f","f")+T(392,36,`F = ${o.F} N`,"v-lab s","end");
  s+=`<rect x="87" y="74" width="6" height="98" class="v-thin"/><rect x="84" y="74" width="12" height="54" rx="2" class="v-box"/><rect x="84" y="150" width="12" height="22" rx="2" class="v-box"/>`;
  s+=`<line x1="96" y1="101" x2="128" y2="101" class="v-ink" style="stroke-width:3"/><line x1="96" y1="161" x2="140" y2="161" class="v-ink" style="stroke-width:3"/>`;
  s+=`<rect x="140" y="140" width="122" height="42" rx="8" class="v-body"/>`+T(201,166,"M","v-lab","middle");
  s+=f2_tra_rot(110,101,15,o.ask==="Cv")+f2_tra_rot(118,161,13,o.ask==="Cm");
  s+=T(215,48,`vis ${o.vis}`,"v-lab s","middle")+T(215,68,`p = ${o.p} mm · η = ${o.eta}`,"v-lab s","middle")+T(126,137,`courroie : r = 1/${o.k}`,"v-cap");
  s+=T(78,106,o.ask==="Cv"?"Cv = ?":"Cv",o.ask==="Cv"?"v-lab c":"v-lab a s","end")+T(78,166,o.ask==="Cm"?"Cm = ?":"Cm",o.ask==="Cm"?"v-lab c":"v-lab a s","end");
  return svg(194,s,"Vérin électrique : le moteur entraîne la vis par une courroie ; l'écrou pousse la charge");
}
/* véhicule électrique à chaîne : pignon moteur, couronne sur la roue arrière ; o.Zm, o.Nm, o.D, o.vl */
function f2_tra_moto(o){
  const yg=228, Rw=[96,172], Fw=[318,172], rw=56, rc=28, Pm=[196,172], rp=10;
  let s=ground(14,386,yg)+`<circle cx="${Rw[0]}" cy="${Rw[1]}" r="${rw}" class="v-wheel"/><circle cx="${Fw[0]}" cy="${Fw[1]}" r="${rw}" class="v-wheel"/>`+piv(Fw[0],Fw[1]);
  s+=L(Rw[0],Rw[1],170,112)+L(170,112,268,104)+L(268,104,Fw[0],Fw[1])+L(268,104,272,84)+L(260,84,286,80)+`<rect x="170" y="96" width="78" height="12" rx="5" class="v-block"/>`;
  s+=`<rect x="176" y="148" width="58" height="48" rx="6" class="v-body"/>`+T(218,177,"M","v-lab s","middle");
  const D=Pm[0]-Rw[0], nx=(rc-rp)/D, ny=Math.sqrt(1-nx*nx), ch=sg=>`<line x1="${(Rw[0]+rc*nx).toFixed(1)}" y1="${(Rw[1]+sg*rc*ny).toFixed(1)}" x2="${(Pm[0]+rp*nx).toFixed(1)}" y2="${(Pm[1]+sg*rp*ny).toFixed(1)}" class="v-ink" style="stroke-width:3;stroke-dasharray:4 2.4"/>`;
  s+=ch(-1)+ch(1)+gear(Rw,rc)+gear(Pm,rp);
  s+=L(84,36,86,146,"v-thin")+T(8,30,"couronne : Zc = ?","v-lab c s");
  s+=T(200,256,`pignon moteur : ${o.Zm} dents, ${o.Nm} tr/min au maximum`,"v-lab s","middle");
  s+=L(Rw[0]-rw,Rw[1]-4,Rw[0]-rw,100,"v-dash")+`<line x1="${Rw[0]-rw}" y1="104" x2="${Rw[0]+rw}" y2="104" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+L(Rw[0]+rw,Rw[1]-4,Rw[0]+rw,100,"v-dash")+T(Rw[0]+32,98,`D = ${o.D} m`,"v-lab s","middle");
  s+=L(300,30,370,30,"v-f","f")+T(392,52,`v max ≤ ${o.vl} km/h`,"v-lab s","end");
  return svg(264,s,"Véhicule électrique : le pignon du moteur entraîne par une chaîne la couronne de la roue arrière");
}
/* axe de positionnement : codeur sur l'arbre moteur, réducteur, vis, table ; o.ni, o.k, o.p */
function f2_tra_codeur(o){
  const C=[48,96];
  let s=`<circle cx="${C[0]}" cy="${C[1]}" r="32" class="v-box"/>`; for(let a=0;a<360;a+=15){ const p=pol(C,24,a), q=pol(C,30,a); s+=L(p[0],p[1],q[0],q[1],"v-thin"); }
  s+=`<circle cx="${C[0]}" cy="${C[1]}" r="6" class="v-body"/><rect x="${C[0]-8}" y="${C[1]-40}" width="16" height="16" rx="2" class="v-block"/>`;
  s+=L(80,96,96,96,"v-ink")+`<rect x="96" y="74" width="74" height="44" rx="8" class="v-body"/>`+T(133,101,"M","v-lab","middle")+`<rect x="170" y="66" width="50" height="60" rx="3" class="v-block"/>`;
  s+=`<rect x="220" y="90" width="160" height="12" class="v-body"/>`; for(let x=224;x<=374;x+=8) s+=L(x,102,x+5,90,"v-thin");
  s+=`<rect x="276" y="82" width="40" height="28" rx="2" class="v-box"/><rect x="250" y="46" width="92" height="36" rx="3" class="v-block"/>`+T(296,69,"table","v-cap","middle")+ground(206,390,140)+L(232,110,232,140)+L(370,110,370,140);
  s+=T(64,160,"codeur","v-cap","middle")+T(64,176,`${nf(o.ni,0)} points/tour`,"v-lab s","middle")+T(195,160,"réducteur","v-cap","middle")+T(195,176,`r = 1/${o.k}`,"v-lab s","middle");
  s+=T(312,174,`vis : pas p = ${o.p} mm`,"v-lab s","middle");
  s+=L(258,30,334,30,"v-t","c")+T(256,34,"Δx = ?","v-lab c","end");
  return svg(186,s,"Axe de positionnement : codeur sur l'arbre moteur, réducteur, vis et table");
}
/* store motorisé : réducteur actuel et solution proposée ; o.e1, o.Cm1, o.e2 */
function f2_tra_store(o){
  let s=wall(30,10,180)+`<circle cx="54" cy="42" r="15" class="v-body"/>`+L(30,42,39,42)+`<line x1="60" y1="56" x2="324" y2="110" class="v-ink" style="stroke-width:3"/>`;
  s+=bar(34,96,180,104)+bar(180,104,326,120)+piv(34,96)+piv(180,104)+`<rect x="318" y="104" width="22" height="18" rx="2" class="v-block"/>`+L(329,124,329,166,"v-f","f")+T(337,160,"P","v-lab");
  s+=f2_tra_rep(96,24,66,38,"moteur et réducteur dans le tube","start")+T(186,70,"toile","v-cap","middle");
  s+=`<rect x="8" y="196" width="186" height="58" rx="5" class="v-box"/>`+T(101,214,"actuel : roue et vis sans fin","v-smb","middle")+T(101,233,`η = ${o.e1}`,"v-lab s","middle")+T(101,249,`Cm = ${o.Cm1} N·m`,"v-lab s","middle");
  s+=`<rect x="206" y="196" width="186" height="58" rx="5" class="v-box"/>`+T(299,214,"proposé : engrenages droits","v-smb","middle")+T(299,233,`η = ${o.e2}`,"v-lab s","middle")+T(299,249,"Cm = ?","v-lab c s","middle");
  return svg(262,s,"Store motorisé : comparaison du réducteur actuel et du réducteur proposé");
}

/* ======================================================================
   PRINCIPE FONDAMENTAL DE LA STATIQUE
   ====================================================================== */
const INC=["0 inconnue : une liaison parfaite ne transmet aucune action","1 inconnue : l'intensité de la force, sa direction étant connue","2 inconnues : les deux composantes X et Y de la force","3 inconnues : deux composantes de force et un moment"];
POOLS["meca-statique"]={
  titre:"Isoler, bilan, équilibre",
  fiche:{t:"Principe fondamental de la statique",l:[
    "Isoler un solide ou un ensemble, puis faire le bilan des actions extérieures : poids, contacts, liaisons, câbles.",
    `Résultante : ${F("ΣFx = 0")} et ${F("ΣFy = 0")} ; force inclinée de α sur x : ${F("Fx = F·cos α")}, ${F("Fy = F·sin α")}.`,
    `Moments en A : ${F("ΣM_A = 0")} avec ${F("M = F·d")} (d : distance de A à la droite d'action). Choisir A sur les inconnues.`,
    "2 forces : même droite d'action, sens opposés. 3 forces non parallèles : droites d'action concourantes.",
    "Pièges : oublier le poids, prendre OA au lieu du bras de levier ; un appui ne fait que pousser (action négative : basculement)."]},
  count:{1:4,2:4,3:3},
  1:[
    /* cours : équations et inconnues en statique plane */
    ()=>{ const v=rnd([0,1,2,3,4]), ctx="Problème plan (x, y) : toutes les forces sont dans le plan de la figure. Liaisons parfaites (sans frottement).";
      if(v===0){ const m=mc("3 : deux projections de la résultante (sur x et sur y) et une équation de moment",["2 : une équation pour les forces et une pour les moments","6 : trois équations de résultante et trois de moment","Autant d'équations que d'actions mécaniques extérieures"]);
        return {fig:fxs_liaison("eq"),ctx,q:"On isole le solide 1 de la figure. Combien d'équations scalaires indépendantes le principe fondamental de la statique fournit-il pour ce solide ?",type:"ch",...m,
          expl:`En problème plan : ${F("ΣFx = 0")}, ${F("ΣFy = 0")} et ${F("ΣM_A = 0")} (moment autour de z), soit 3 équations, quel que soit le nombre de forces. En isolant un seul solide, on ne peut donc pas trouver plus de 3 inconnues scalaires.`}; }
      const c=[["pivot","la barrière 1 est articulée en A sur le poteau 0 (liaison pivot d'axe z)","l'action A<sub>0/1</sub> du poteau sur la barrière",2,"La rotation autour de z est libre : aucun moment n'est transmis. La force passe par le centre A de l'articulation, mais sa direction est inconnue : 2 inconnues, X et Y."],
        ["appui","le rouleau 1 est posé sur le plan 0 : appui ponctuel sans frottement en I","l'action I<sub>0/1</sub> du plan sur le rouleau",1,"Sans frottement, la force est portée par la normale au contact en I : sa direction est connue, seule son intensité est inconnue."],
        ["cable","la lanterne 1 est suspendue au plafond 0 par le câble 2, tendu et de masse négligée","l'action B<sub>2/1</sub> du câble sur la lanterne",1,"Un câble tendu transmet une force portée par le câble : seule la tension est inconnue."],
        ["encast","la potence 1 est encastrée dans le mur 0 en A : la liaison bloque tout mouvement","l'action A<sub>0/1</sub> du mur sur la potence",3,"L'encastrement bloque les deux translations et la rotation : il transmet une force (X et Y) et un moment, soit 3 inconnues."]][v-1];
      return {fig:fxs_liaison(c[0]),ctx,q:`Sur la figure, ${c[1]}. Combien d'inconnues scalaires ${c[2]} introduit-elle ?`,type:"ch",ch:INC,ok:c[3],expl:`${c[4]} Chaque direction de mouvement bloquée correspond à une inconnue.`}; },
    /* solide soumis à deux ou trois forces : choisir la flèche sur la figure */
    ()=>{ const nums=shuffle([1,2,3,4]), ch=["Flèche 1","Flèche 2","Flèche 3","Flèche 4"], ok=nums[0]-1;
      if(Math.random()<0.5){ const al=rnd([35,40,45,50]), b=rnd([0.5,0.6,0.7]);
        if(Math.random()<0.5) return {fig:fxs_deuxF({type:"cable",al,b,nums,dirs:[-al,-90,0,90-al]}),ctx:"Potence murale : la barre AD, articulée au mur en A, est retenue par le câble BD (tendu, de masse négligée) ; une charge est suspendue en E.",
          q:"On isole le câble BD : il n'est soumis qu'à deux actions, en B et en D. Quelle flèche peut représenter l'action de la barre sur le câble en D ?",type:"ch",ch,ok,
          expl:`Deux forces seulement en équilibre : même droite d'action, même intensité, sens opposés. Les actions sur le câble en B et en D sont donc portées par (BD). Le câble est tendu : la barre le tire en D, dans le sens de B vers D (flèche ${nums[0]}), et le mur le tire en B dans l'autre sens. La flèche ${nums[1]} (verticale) a la direction du poids de la charge, la flèche ${nums[2]} celle de la barre, la flèche ${nums[3]} est perpendiculaire au câble.`};
        return {fig:fxs_deuxF({type:"biellette",al,b,nums,dirs:[al,90,0,al-90]}),ctx:"Console murale : la barre AD, articulée au mur en A, est soutenue par la biellette BD (articulée en B et en D, poids négligé) ; une charge P s'exerce en E.",
          q:"La biellette BD n'est soumise qu'à deux actions, en B et en D. Quelle flèche peut représenter l'action de la biellette sur la barre en D ?",type:"ch",ch,ok,
          expl:`Deux forces seulement en équilibre : même droite d'action, même intensité, sens opposés. Les actions sur la biellette en B et en D sont donc portées par (BD), et l'action réciproque de la biellette sur la barre en D aussi : flèche ${nums[0]}. Ici la biellette est comprimée et pousse la barre, de B vers D. La flèche ${nums[1]} (verticale) correspondrait à un appui sous la barre, la flèche ${nums[2]} suit la barre, la flèche ${nums[3]} est perpendiculaire à la biellette.`}; }
      const th=rnd([25,30,35]);
      return {fig:fxs_troisF({th,c:0.7,nums}),ctx:"Une planche en équilibre est posée sur le sol en A (contact avec frottement) et appuyée sur l'arête d'un muret en C. Le contact en C est sans frottement : l'action N du muret est perpendiculaire à la planche. I est l'intersection des droites d'action du poids P et de N.",
        q:"La planche est soumise à trois forces non parallèles. Quelle flèche peut représenter l'action du sol sur la planche en A ?",type:"ch",ch,ok,
        expl:`Trois forces non parallèles en équilibre sont concourantes (moment nul en I pour P et N, donc aussi pour la troisième) : la droite d'action de l'action en A passe par I. C'est la flèche ${nums[0]}, dirigée de A vers I. La flèche ${nums[1]} (verticale) ne passe pas par I, la flèche ${nums[2]} suit la planche (cas d'un solide soumis à deux forces seulement) et la flèche ${nums[3]} est perpendiculaire à la planche.`}; },
    /* choix du point pour éliminer des inconnues */
    ()=>{ const Lg=rnd([3,4,5,6]), a=Lg*rnd([0.3,0.4,0.6,0.7]), askB=Math.random()<0.5;
      const fig=fx_stat_poutre({L:Lg,loads:[{x:a,lab:"F",pt:"C"}],cotes:[{x:a,t:`AC = ${nf(a,2)} m`}]});
      const m=mc(askB?"En A":"En B",[askB?"En B":"En A","En C, point d'application de F","Au milieu de AB"]);
      return {fig,ctx:"Poutre isolée, poids négligé : articulation en A (inconnues X_A et Y_A), appui simple en B (inconnue Y_B, verticale), effort F connu en C.",
        q:`Pour obtenir directement ${askB?"l'action Y_B de l'appui B":"la composante verticale Y_A de l'action en A"} avec une seule équation, en quel point écris-tu le théorème du moment statique ?`,type:"ch",...m,
        expl:askB?`En A, l'action de l'articulation passe par A : son moment est nul, ses deux inconnues disparaissent. Il ne reste que Y_B : ${F("Y_B·AB − F·AC = 0")}. On écrit les moments là où il y a le plus d'inconnues.`
          :`En B, l'action de l'appui passe par B : son moment est nul, ainsi que celui de X_A (horizontale, sa droite d'action passe par B). Il ne reste que Y_A : ${F("F·CB − Y_A·AB = 0")}.`}; },
    /* brouette : moment en O */
    ()=>{ const m=rnd([60,70,80,90,100,110]), dG=rnd([0.3,0.35,0.4,0.45,0.5]), dH=rnd([1.2,1.3,1.4]), P=m*g, Fh=P*dG/dH;
      return {fig:fx_stat_brouette({dG,dH}),ctx:`Brouette chargée, immobile, roue au sol : masse totale m = ${m} kg, centre de gravité G. L'action du sol sur la roue passe par l'axe O ; les mains exercent un effort vertical F en H. g = 9,81 m/s².`,
        q:"Quel effort F les mains doivent-elles exercer pour maintenir la brouette ?",type:"num",ans:Fh,tolR:0.02,unit:"N",
        expl:`On isole {brouette + charge}. Moment en O (l'action du sol n'y intervient pas) : ${F("F·OH − P·OG = 0")}, avec P = m·g = ${m} × 9,81 = ${nf(P,1)} N. F = P·OG / OH = ${nf(P,1)} × ${nf(dG,2)} / ${nf(dH,2)} = ${U(Fh,"N")}. La roue porte le reste du poids.`}; },
    /* projection d'une force inclinée */
    ()=>{ const T0=rnd([400,600,800,1200,1500,2000]), al=rnd([20,25,30,35,40,50,55,60]), cx=Math.random()<0.5, v=cx?T0*Math.cos(rad(al)):T0*Math.sin(rad(al));
      const sys=rnd(["Un câble de remorquage","Une sangle de levage","Un hauban"]);
      return {fig:fN(fx_stat_proj({al}),[`‖T‖ = ${nf(T0,0)} N`,`α = ${al}°`]),ctx:`${sys} exerce sur un solide une force T d'intensité ${nf(T0,0)} N, inclinée de α = ${al}° au-dessus de l'horizontale.`,
        q:`Pour écrire les équations scalaires, calcule la composante ${cx?"horizontale Tx":"verticale Ty"} de T.`,type:"num",ans:v,tolR:0.02,unit:"N",
        expl:`${cx?F("Tx = T·cos α"):F("Ty = T·sin α")} = ${nf(T0,0)} × ${cx?"cos":"sin"} ${al}° = ${U(v,"N")}. Le cosinus donne la composante sur l'axe qui porte l'angle α (ici l'horizontale), le sinus la composante sur l'autre axe.`}; },
    /* choisir la bonne équation de moment */
    ()=>{ const Lg=rnd([4,5,6]), a=Lg*rnd([0.25,0.3,0.4,0.7]), poids=Math.random()<0.5, pp=poids?" − P·L/2":"";
      const fig=fx_stat_poutre({L:Lg,loads:[{x:a,lab:"F",pt:"C"}],poids,cotes:[{x:a,t:"AC = a"}],Lt:"AB = L"});
      const ok=`Y_B·L − F·a${pp} = 0`, m=mc(ok,[`Y_B·a − F·L${pp} = 0`,`Y_B·L + F·a${poids?" + P·L/2":""} = 0`,`Y_A·L − F·a${pp} = 0`]);
      return {fig,ctx:`Y_A et Y_B : composantes verticales, vers le haut, des actions des appuis en A et en B.${poids?" P : poids de la poutre, appliqué en son milieu G.":" Poids de la poutre négligé."}`,
        q:"On isole la poutre. Quelle équation traduit le théorème du moment statique en A, en projection sur z (sens trigonométrique positif) ?",type:"ch",...m,
        expl:`En A, les actions de l'articulation ont un moment nul (Y_A ne peut donc pas apparaître). Y_B, vers le haut à la distance L à droite de A, tend à faire tourner dans le sens trigonométrique : +Y_B·L. F, vers le bas à la distance a : −F·a${poids?" ; P, vers le bas à L/2 : −P·L/2":""}. D'où ${F(ok)}.`}; },
    /* point de basculement */
    ()=>{ const e=rnd([1.2,1.4,1.6]), g1=e*rnd([0.45,0.55,0.65]), c=rnd([0.5,0.6,0.7]);
      const m=mc("Autour du point A, contact des roues avant",["Autour du point B, contact des roues arrière","Autour du centre de gravité G1 du chariot","Autour du centre de gravité G2 de la charge"]);
      return {fig:fx_stat_chariot({e,g1,c}),ctx:"Chariot élévateur immobile, portant une charge en porte-à-faux devant les roues avant.",
        q:"Si la charge est trop lourde, le chariot bascule vers l'avant. Autour de quel point bascule-t-il ?",type:"ch",...m,
        expl:"Au début du basculement vers l'avant, les roues arrière décollent : l'action du sol en B devient nulle et le chariot pivote autour du contact des roues avant A. Pour étudier la limite de basculement, on écrit les moments en A avec une action nulle en B."}; },
    /* grue : masse du contrepoids */
    ()=>{ const m=rnd([800,1000,1200,1500,2000]), d=rnd([12,15,18,20]), dc=rnd([5,6,8]), mcp=m*d/dc;
      return {fig:fx_stat_grue({dc,d,e:2}),ctx:`Grue à tour : charge de ${nf(m,0)} kg suspendue à ${d} m de l'axe du mât ; contrepoids à ${dc} m de l'axe, de l'autre côté.`,
        q:"Quelle masse de contrepoids faut-il pour que les poids de la charge et du contrepoids aient un moment résultant nul par rapport à l'axe du mât ?",type:"num",ans:mcp,tolR:0.02,unit:"kg",
        expl:`Moments par rapport à l'axe du mât : ${F("m_c·g·d_c = m·g·d")}. g se simplifie : m_c = m·d / d_c = ${nf(m,0)} × ${d} / ${dc} = ${U(mcp,"kg")}. Plus proche du mât, le contrepoids doit être plus lourd que la charge.`}; },
    /* bilan : actions extérieures sur la barre d'une potence */
    ()=>{ const a=rnd([1,1.2,1.5]), b=a*rnd([0.5,0.6,0.7]), al=rnd([30,35,40]), poids=Math.random()<0.5, n=poids?4:3;
      const m=mc(String(n),["2","3","4","5"].filter(x=>x!==String(n)));
      return {fig:fx_stat_potence({a,b,al,type:"cable"}),ctx:`Potence murale : barre AD articulée au mur en A, retenue par le câble BD ; une lanterne est suspendue en E.${poids?" Le poids de la barre n'est pas négligé.":" Le poids de la barre est négligé."}`,
        q:"On isole la barre AD. Combien d'actions mécaniques extérieures s'exercent sur elle ?",type:"ch",...m,
        expl:`Actions extérieures sur la barre : articulation en A (mur), câble en D, lanterne en E${poids?", et poids de la barre":""} : ${F(String(n))}. ${poids?"":"Le poids de la barre, négligé, n'est pas compté. "}Le mur, le câble et la lanterne n'appartiennent pas à la barre isolée : leurs actions sont extérieures.`}; },
    /* bras de robot : couple de maintien d'une pièce */
    ()=>{ const m=rnd([0.5,0.8,1.2,1.5,2,2.5]), d=rnd([0.3,0.35,0.4,0.45,0.5,0.6]), C=m*g*d;
      const fig=fx_stat_bras({n:1,l1:d,pts:[{d,lab:"Pc",c:1}],cotes:[{d,t:`d = ${nf(d,2)} m`}]});
      return {fig,ctx:`Bras de robot horizontal de masse négligée, articulé en O. Il tient une pièce de ${nf(m,1)} kg dont le centre de gravité est à d = ${nf(d,2)} m de O. g = 9,81 m/s².`,
        q:"Quel couple C le moteur de l'articulation O doit-il exercer pour maintenir le bras immobile ?",type:"num",ans:C,tolR:0.02,unit:"N·m",
        expl:`On isole {bras + pièce}. Moment en O (l'action de l'articulation passe par O) : ${F("C − m·g·d = 0")}, C = ${nf(m,1)} × 9,81 × ${nf(d,2)} = ${U(C,"N·m")}.`}; },
    /* rampe : équation scalaire par projection */
    ()=>{ const al=rnd([15,20,25,30]), onX=Math.random()<0.5;
      const m=onX?mc("T − P·sin α = 0",["T − P·cos α = 0","T − P = 0","N − P·sin α = 0"]):mc("N − P·cos α = 0",["N − P·sin α = 0","N − P = 0","T − P·cos α = 0"]);
      return {fig:fx_stat_rampe({al}),ctx:"Chariot immobile sur une rampe inclinée de α, retenu par un câble parallèle à la rampe (tension T). Contact sans frottement : l'action N de la rampe est perpendiculaire à la rampe.",
        q:`Quelle équation obtiens-tu en projetant le théorème de la résultante statique sur l'axe ${onX?"x, parallèle":"y, perpendiculaire"} à la rampe ?`,type:"ch",...m,
        expl:onX?`Sur x : T est portée par x (+T), N est perpendiculaire à x (0) et le poids a pour composante −P·sin α. D'où ${F("T − P·sin α = 0")}.`
          :`Sur y : N est portée par y (+N), T est perpendiculaire à y (0) et le poids a pour composante −P·cos α. D'où ${F("N − P·cos α = 0")}.`}; },
    /* vérin vertical qui maintient une charge */
    ()=>{ const m1=rnd([40,60,80]), m2=rnd([150,200,250,300,400]), Fv=(m1+m2)*g, dessous=Math.random()<0.5, sys=rnd(["d'une table élévatrice","d'un monte-charge","d'un élévateur de palettes"]);
      return [{fig:fxs_verinV({m1,m2,dessous}),ctx:`Le plateau ${sys} (${m1} kg) porte une charge de ${m2} kg. Il est maintenu immobile par un vérin vertical ${dessous?"placé dessous":"fixé au-dessus, qui le suspend"}, dans l'axe du centre de gravité. Guidage vertical sans frottement, g = 9,81 m/s².`,
          q:"On isole {plateau + charge}. Quel effort le vérin exerce-t-il ?",type:"num",ans:Fv,tolR:0.02,unit:"N",
          expl:`Bilan : poids de l'ensemble et action du vérin (le guidage sans frottement n'agit qu'horizontalement). Résultante verticale : ${F("F − (m1 + m2)·g = 0")}, F = ${m1+m2} × 9,81 = ${U(Fv,"N")}.`},
        {q:"Comment la tige du vérin est-elle sollicitée ?",type:"ch",ch:["En compression : le vérin pousse le plateau","En traction : le vérin tire le plateau"],ok:dessous?0:1,
          expl:dessous?"Placé sous le plateau, le vérin le pousse vers le haut : sa tige est comprimée.":"Placé au-dessus, le vérin suspend le plateau et le tire vers le haut : sa tige est tendue."}]; }
  ],
  2:[
    /* pont : camion à l'arrêt, deux charges */
    ()=>{ const o=draw(()=>{ const Lg=rnd([10,12,15,18,20]), x1=Lg*rnd([0.2,0.25,0.3,0.35]), e=rnd([3.5,4,4.5,5]), F1=rnd([40,50,60,70]), F2=rnd([80,90,100,110,120]); return {Lg,x1,x2:x1+e,F1,F2}; }, o=>o.x2<=o.Lg-1.5);
      const RB=(o.F1*o.x1+o.F2*o.x2)/o.Lg, RA=o.F1+o.F2-RB;
      const fig=fx_stat_poutre({L:o.Lg,loads:[{x:o.x1,lab:"F1",pt:"C"},{x:o.x2,lab:"F2",pt:"D"}],cotes:[{x:o.x1,t:`${nf(o.x1,2)} m`},{x:o.x2,t:`${nf(o.x2,2)} m`}],cap:"tablier du pont (poids propre négligé)"});
      const data=`F1 = ${o.F1} kN (essieu avant, en C) · F2 = ${o.F2} kN (essieu arrière, en D) · AC = ${nf(o.x1,2)} m · AD = ${nf(o.x2,2)} m · AB = ${o.Lg} m`;
      return [{fig,data,ctx:"Un camion est arrêté sur un pont. Le tablier AB repose sur une articulation en A et sur un appui simple en B ; les essieux exercent F1 et F2, verticales.",
          q:"On isole le tablier. Avec le théorème du moment statique en A, calcule l'action verticale Y_B de l'appui B.",type:"num",ans:RB,tolR:0.02,unit:"kN",
          expl:`Moment en A : ${F("Y_B·AB − F1·AC − F2·AD = 0")}, donc Y_B = (${o.F1} × ${nf(o.x1,2)} + ${o.F2} × ${nf(o.x2,2)}) / ${o.Lg} = ${U(RB,"kN")}.`},
        {fig,data,q:"Avec le théorème de la résultante statique (projection verticale), déduis-en l'action verticale Y_A de l'articulation A.",type:"num",ans:RA,tolR:0.02,unit:"kN",
          expl:`${F("Y_A + Y_B − F1 − F2 = 0")}, donc Y_A = ${o.F1} + ${o.F2} − ${nf(RB,2)} = ${U(RA,"kN")}. ${RA>RB?"Les charges sont plus près de A : l'appui A reprend davantage.":"Les charges sont plus près de B : l'appui B reprend davantage."}`}]; },
    /* potence : tension du câble puis composante en A */
    ()=>{ const m=rnd([20,30,40,50,60,80]), a=rnd([1,1.2,1.5,1.8]), b=a*rnd([0.5,0.6,0.7,0.8,1]), al=rnd([25,30,35,40,45]);
      const P=m*g, Tt=P*b/(a*Math.sin(rad(al))), XA=Tt*Math.cos(rad(al));
      const fig=fx_stat_potence({a,b,al,type:"cable",T:true}), data=`AD = ${nf(a,2)} m · AE = ${nf(b,2)} m · α = ${al}° · charge suspendue en E : ${m} kg`;
      return [{fig,data,ctx:"Potence murale : barre AD (poids négligé) articulée en A, retenue en D par le câble BD. g = 9,81 m/s².",
          q:"On isole la barre AD. Écris le moment statique en A et calcule la tension T du câble.",type:"num",ans:Tt,tolR:0.02,unit:"N",
          expl:`Le bras de levier de T par rapport à A est la distance de A à la droite (BD) : AD·sin α. Moment en A : ${F("T·AD·sin α − P·AE = 0")}, avec P = ${m} × 9,81 = ${nf(P,1)} N. T = ${nf(P,1)} × ${nf(b,2)} / (${nf(a,2)} × sin ${al}°) = ${U(Tt,"N")}.`},
        {fig,data,q:"Projette la résultante statique sur l'horizontale : quelle est la composante horizontale X_A de l'action du mur sur la barre en A ?",type:"num",ans:XA,tolR:0.02,unit:"N",
          expl:`Sur l'horizontale, seules T et l'action en A interviennent (le poids est vertical) : ${F("X_A − T·cos α = 0")}, X_A = ${nf(Tt,1)} × cos ${al}° = ${U(XA,"N")}. Le mur pousse la barre : elle est comprimée.`}]; },
    /* objet suspendu par deux câbles symétriques */
    ()=>{ const m=rnd([8,12,15,20,25,30]), al=rnd([25,30,35,40,50,60]), P=m*g, Tt=P/(2*Math.sin(rad(al)));
      const fig=fx_stat_suspendu({al,be:al,T:true}), [obj,sus]=rnd([["Un projecteur de scène","suspendu"],["Une enseigne","suspendue"],["Un luminaire","suspendu"],["Un haut-parleur","suspendu"]]);
      return [{fig,ctx:`${obj} de ${m} kg est ${sus} en K par deux câbles symétriques, inclinés de α = β = ${al}° sur l'horizontale. g = 9,81 m/s².`,
          q:"On isole l'anneau K. Calcule la tension T commune aux deux câbles.",type:"num",ans:Tt,tolR:0.02,unit:"N",
          expl:`Par symétrie, T1 = T2 = T. Sur la verticale : ${F("2·T·sin α − P = 0")}, avec P = ${m} × 9,81 = ${nf(P,1)} N. T = ${nf(P,1)} / (2 × sin ${al}°) = ${U(Tt,"N")}. Sur l'horizontale, les deux composantes T·cos α se compensent.`},
        {fig,q:"On écarte les points d'accrochage C1 et C2 : les câbles se rapprochent de l'horizontale (α diminue). Que devient la tension ?",type:"ch",ch:["Elle augmente","Elle diminue","Elle ne change pas"],ok:0,
          expl:`${F("T = P / (2·sin α)")} : quand α diminue, sin α diminue et T augmente. Des câbles presque horizontaux devraient être énormément tendus pour porter la même charge.`}]; },
    /* bras de robot à deux segments tendu */
    ()=>{ const l1=rnd([0.4,0.45,0.5]), l2=rnd([0.3,0.35,0.4]), m1=rnd([1200,1500,1800,2200]), m2=rnd([600,800,1000,1200]), m3=rnd([500,750,1000,1500,2000]);
      const d1=l1/2, d2=l1+l2/2, d3=l1+l2, C=g*(m1*d1+m2*d2+m3*d3)/1000;
      const fig=fx_stat_bras({n:2,l1,l2,pts:[{d:d1,lab:"P1"},{d:d2,lab:"P2"},{d:d3,lab:"Pc",c:1}],cotes:[{d:d1,t:`${nf(d1,3)} m`},{d:d2,t:`${nf(d2,3)} m`},{d:d3,t:`${nf(d3,2)} m`}]});
      return {fig,data:table(["Élément","Masse","Distance à O"],[["Bras 1 (G1)",`${nf(m1,0)} g`,`${nf(d1,3)} m`],["Bras 2 et poignet (G2)",`${nf(m2,0)} g`,`${nf(d2,3)} m`],["Charge",`${nf(m3,0)} g`,`${nf(d3,2)} m`]]),
        ctx:"Bras de robot tendu à l'horizontale, articulé en O (coude bloqué). g = 9,81 m/s².",
        q:"Quel couple l'actionneur de l'épaule O doit-il fournir pour maintenir le bras tendu ?",type:"num",ans:C,tolR:0.02,unit:"N·m",
        expl:`Masses en kg ! Moment en O : ${F("C = g·(m1·d1 + m2·d2 + mc·d3)")} = 9,81 × (${nf(m1/1000,2)} × ${nf(d1,3)} + ${nf(m2/1000,2)} × ${nf(d2,3)} + ${nf(m3/1000,2)} × ${nf(d3,2)}) = ${U(C,"N·m")}.`}; },
    /* vérin incliné : effort puis pression */
    ()=>{ const o=draw(()=>({m:rnd([100,150,200,250,300]),a:rnd([0.4,0.5,0.6,0.7]),b:rnd([1,1.2,1.4]),be:rnd([45,50,55,60,70,80]),D:rnd([40,50,63])}),o=>o.a/o.b>=0.4&&o.a/o.b<=0.75&&56+300*o.a/o.b-100/Math.tan(rad(o.be))>=92);
      const P=o.m*g, Fv=P*o.b/(o.a*Math.sin(rad(o.be))), S=Math.PI*(o.D/1000)**2/4, p=Fv/S/1e5;
      const fig=fx_stat_verin({a:o.a,b:o.b,be:o.be}), data=`Charge suspendue en C : ${o.m} kg · β = ${o.be}° · vérin de diamètre D = ${o.D} mm`;
      return [{fig,data,ctx:"Bras de levage articulé en O (poids du bras négligé), soulevé par un vérin EA articulé à ses deux extrémités : il pousse suivant son axe. g = 9,81 m/s².",
          q:"On isole le bras. Calcule l'effort F que le vérin exerce en A pour maintenir la charge.",type:"num",ans:Fv,tolR:0.02,unit:"N",
          expl:`L'effort du vérin est porté par (EA) : son bras de levier par rapport à O est OA·sin β. Moment en O : ${F("F·OA·sin β − P·OC = 0")}, avec P = ${nf(P,1)} N. F = ${nf(P,1)} × ${nf(o.b,2)} / (${nf(o.a,2)} × sin ${o.be}°) = ${U(Fv,"N")}.`},
        {fig,data,q:"Quelle pression faut-il dans la chambre du vérin ? Donne-la en bar (1 bar = 10⁵ Pa).",type:"num",ans:p,tolR:0.02,unit:"bar",
          expl:`S = π·D²/4 = π × ${nf(o.D/1000,3)}² / 4 = ${nf(S*1e4,2)} cm². ${F("p = F / S")} = ${nf(Fv,0)} / ${nf(S,6)} = ${nf(Fv/S,0)} Pa, soit ${U(p,"bar")}.`}]; },
    /* chaise : pieds arrière puis pieds avant */
    ()=>{ const o=draw(()=>({m:rnd([55,60,70,80,90]),mc:rnd([5,6,8]),e:rnd([0.4,0.42,0.45]),g:rnd([0.12,0.15,0.18,0.2,0.24])}),o=>o.g<o.e*0.6&&far(o.g,o.e/2,0.1));
      const M=o.m+o.mc, P=M*g, NB=P*(o.e-o.g)/o.e, NA=P-NB;
      const fig=fx_stat_chaise({e:o.e,g:o.g}), data=`Personne : ${o.m} kg · chaise : ${o.mc} kg · G : centre de gravité de l'ensemble`;
      return [{fig,data,ctx:"Une personne est assise sur une chaise immobile. Le sol agit verticalement sur les deux pieds arrière (en B) et sur les deux pieds avant (en A). g = 9,81 m/s².",
          q:"On isole {chaise + personne}. Avec le moment statique en A, calcule l'action totale N_B du sol sur les deux pieds arrière.",type:"num",ans:NB,tolR:0.02,unit:"N",
          expl:`P = (${o.m} + ${o.mc}) × 9,81 = ${nf(P,1)} N. G est à BA − BG = ${nf(o.e-o.g,2)} m de A. Moment en A : ${F("P·(BA − BG) − N_B·BA = 0")}, N_B = ${nf(P,1)} × ${nf(o.e-o.g,2)} / ${nf(o.e,2)} = ${U(NB,"N")}.`},
        {fig,data,q:"Déduis-en l'action totale N_A du sol sur les deux pieds avant.",type:"num",ans:NA,tolR:0.02,unit:"N",
          expl:`Résultante verticale : ${F("N_A + N_B − P = 0")}, N_A = ${nf(P,1)} − ${nf(NB,1)} = ${U(NA,"N")}. ${NB>NA?"G est plus près de B : les pieds arrière sont les plus chargés.":"G est plus près de A : les pieds avant sont les plus chargés."}`}]; },
    /* rampe : tension du câble et action normale */
    ()=>{ const m=rnd([80,120,150,200,250]), al=rnd([10,15,20,25,30]), P=m*g, Tt=P*Math.sin(rad(al)), N=P*Math.cos(rad(al));
      const fig=fN(fx_stat_rampe({al}),[`m = ${m} kg`,`α = ${al}°`]), ctx=`Chariot de ${m} kg immobile sur une rampe inclinée de α = ${al}°, retenu par un câble parallèle à la rampe. Roulement sans frottement. g = 9,81 m/s².`;
      return [{fig,ctx,q:"Projette la résultante statique sur l'axe x (parallèle à la rampe) : quelle est la tension T du câble ?",type:"num",ans:Tt,tolR:0.02,unit:"N",
          expl:`Sur x : ${F("T − P·sin α = 0")}, T = ${m} × 9,81 × sin ${al}° = ${U(Tt,"N")}. Le câble ne retient que la composante du poids parallèle à la rampe.`},
        {fig,ctx,q:"Projette sur l'axe y (perpendiculaire à la rampe) : quelle est l'action N de la rampe sur le chariot ?",type:"num",ans:N,tolR:0.02,unit:"N",
          expl:`Sur y : ${F("N − P·cos α = 0")}, N = ${nf(P,1)} × cos ${al}° = ${U(N,"N")}, un peu moins que le poids (${nf(P,0)} N).`}]; },
    /* trois forces concourantes : direction de l'action en A */
    ()=>{ const o=draw(()=>{ const a=rnd([1,1.2,1.5]), b=a*rnd([0.4,0.5,0.6,0.7]), al=rnd([25,30,35,40]); const ta=Math.tan(rad(al)), sc=Math.min(300/a,160/(a*ta)), th=deg(Math.atan((a-b)*ta/b)); return {a,b,al,sc,th}; },
          o=>o.b*o.sc>=130&&o.th>=18&&o.th<=62);
      const nums=shuffle([1,2,3,4]);
      return {fig:fx_stat_potence({a:o.a,b:o.b,al:o.al,type:"cable",nums}),ctx:"La barre AD (poids négligé) est articulée en A, retenue par le câble BD et porte une charge suspendue en E. I est l'intersection des droites d'action du poids de la charge et de la tension du câble.",
        q:"La barre est soumise à trois forces. Quelle flèche peut représenter l'action du mur sur la barre en A ?",type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:nums[0]-1,
        expl:`Trois forces non parallèles en équilibre sont concourantes : la droite d'action de l'action en A passe par I. C'est la flèche ${nums[0]}, dirigée de A vers I. La flèche ${nums[1]}, le long de la barre, ne conviendrait que si la charge était suspendue en D ; les flèches ${nums[2]} (verticale) et ${nums[3]} (parallèle au câble) ne passent pas par I.`}; },
    /* console d'étagère : effort dans la vis */
    ()=>{ const m=rnd([10,15,20,25,30]), d=rnd([0.15,0.2,0.25,0.3]), h=rnd([0.12,0.15,0.18,0.2]), Lg=Math.max(d+0.06,rnd([0.3,0.35])), P=m*g, Fs=P*d/h;
      const fig=fx_stat_etagere({h,d,L:Lg});
      return [{fig,ctx:`Une charge de ${m} kg est posée sur l'étagère ; son poids P s'applique à d = ${nf(d*1000,0)} mm du mur. La console est fixée par une vis en S et s'appuie contre le mur en C. g = 9,81 m/s².`,
          q:"On isole {console + étagère + charge}. Avec le moment statique en C, calcule l'effort horizontal F exercé par la vis en S.",type:"num",ans:Fs,tolR:0.02,unit:"N",
          expl:`L'action du mur en C passe par C, et la composante verticale de l'action de la vis est portée par la ligne du mur, qui passe par C : leurs moments en C sont nuls. ${F("F·h − P·d = 0")}, F = ${m} × 9,81 × ${nf(d,2)} / ${nf(h,2)} = ${U(Fs,"N")}.`},
        {fig,q:"Comment la vis du haut est-elle sollicitée ?",type:"ch",ch:["En traction : la console tend à s'écarter du mur en haut","En compression : la console s'écrase contre le mur en S","Elle ne subit aucun effort"],ok:0,
          expl:"La charge fait pivoter la console autour de C : le haut de la console tend à s'éloigner du mur et la vis la retient en tirant. La vis travaille en traction (risque d'arrachement de la cheville), tandis que le point C est comprimé contre le mur."}]; },
    /* grue : position de la charge qui équilibre les moments */
    ()=>{ const o=draw(()=>({mcp:rnd([4000,5000,6000,8000]),dc:rnd([6,8,10]),mf:rnd([1500,2000,2500]),xf:rnd([8,10,12]),m:rnd([800,1000,1200,1500])}),o=>{ const d=(o.mcp*o.dc-o.mf*o.xf)/o.m; return d>=12&&d<=34&&d>=o.xf+5; });
      const d=(o.mcp*o.dc-o.mf*o.xf)/o.m;
      return {fig:fx_stat_grue({dc:o.dc,d,e:2,dlab:"d = ?",xf:o.xf}),data:table(["Élément","Masse","Distance à l'axe du mât"],[["Contrepoids",`${nf(o.mcp,0)} kg`,`${o.dc} m (côté arrière)`],["Flèche (centre de gravité)",`${nf(o.mf,0)} kg`,`${o.xf} m (côté charge)`],["Charge",`${nf(o.m,0)} kg`,"d = ?"]]),
        ctx:"Grue à tour. On cherche la position du chariot pour laquelle le mât n'est soumis à aucun moment.",
        q:"À quelle distance d de l'axe du mât faut-il placer la charge pour que le moment résultant des trois poids par rapport à l'axe du mât soit nul ?",type:"num",ans:d,tolR:0.02,unit:"m",
        expl:`Moments par rapport à l'axe du mât (g se simplifie) : ${F("m_c·d_c = m_f·x_f + m·d")}. d = (${nf(o.mcp,0)} × ${o.dc} − ${nf(o.mf,0)} × ${o.xf}) / ${nf(o.m,0)} = ${U(d,"m")}. Le poids de la flèche s'ajoute à celui de la charge.`}; },
    /* pince : effort de serrage */
    ()=>{ const o=draw(()=>({a:rnd([60,80,90,100,120]),b:rnd([25,30,35,40]),F:rnd([20,30,40,50,60])}),o=>o.a/o.b>=1.5&&o.a/o.b<=4);
      const N=o.F*o.a/o.b, fig=fx_stat_pince({a:o.a/1000,b:o.b/1000});
      return [{fig,ctx:`Pince de robot : chaque branche, articulée en O, reçoit à son extrémité un effort vertical F = ${o.F} N de l'actionneur. Les mors sont horizontaux : l'effort de serrage N est vertical. Poids négligés.`,
          q:"On isole une branche. Quel effort de serrage N exerce-t-elle sur l'objet ?",type:"num",ans:N,tolR:0.02,unit:"N",
          expl:`Moment en O (l'articulation n'y a pas de moment) : ${F("F·a − N·b = 0")}, N = ${o.F} × ${o.a} / ${o.b} = ${U(N,"N")}. Les distances peuvent rester en mm : elles se simplifient.`},
        {fig,q:"Pour serrer plus fort avec le même effort F, que faut-il faire ?",type:"ch",...mc("Placer l'objet plus près de l'articulation O (diminuer b)",["Placer l'objet plus loin de l'articulation O (augmenter b)","Appliquer F plus près de O (diminuer a)","Rien : l'effort de serrage est toujours égal à F"]),
          expl:`${F("N = F·a / b")} : N augmente si b diminue ou si a augmente. C'est pour cela qu'on coupe un fil épais au fond d'une pince coupante, près de l'articulation.`}]; },
    /* brouette : masse maximale de chargement */
    ()=>{ const Fm=rnd([200,250,300]), dH=rnd([1.2,1.3,1.4]), m0=rnd([12,15,18]), d0=rnd([0.5,0.55,0.6]), dG=rnd([0.3,0.35,0.4]);
      const mmax=(Fm*dH/g-m0*d0)/dG;
      return {fig:fx_stat_brouette({dG,dH}),data:`Effort maximal des mains : ${Fm} N · brouette vide : ${m0} kg, centre de gravité à ${nf(d0,2)} m de O · chargement : centre de gravité G, OG = ${nf(dG,2)} m`,
        ctx:"Brouette immobile, roue au sol, poignées tenues par un effort vertical F en H. Distances horizontales mesurées depuis l'axe O de la roue. g = 9,81 m/s².",
        q:"Quelle masse de chargement maximale peut-on transporter sans dépasser l'effort maximal des mains ?",type:"num",ans:mmax,tolR:0.02,unit:"kg",
        expl:`Moment en O, à la limite : ${F("F·OH = m0·g·d0 + m·g·OG")}. m = (F·OH / g − m0·d0) / OG = (${Fm} × ${nf(dH,2)} / 9,81 − ${m0} × ${nf(d0,2)}) / ${nf(dG,2)} = ${U(mmax,"kg")}.`}; }
  ],
  3:[
    /* camion sur un pont limité par essieu */
    ()=>{ const o=draw(()=>{ const m=rnd([12,15,18,19,22,26]), e=rnd([3.6,4,4.5,5]), gA=Math.round(e*rnd([0.35,0.4,0.45,0.55,0.6,0.65])*100)/100, lim=rnd([8,9,10,11.5,13]); const mB=m*gA/e, mA=m-mB; return {m,e,gA,mB,mA,lim}; },
        o=>far(o.mA,o.lim,0.05)&&far(o.mB,o.lim,0.05));
      const NB=o.mB*g, ok=Math.max(o.mA,o.mB)<=o.lim;
      const fig=fx_stat_camion({e:o.e,g:o.gA}), data=`Masse du camion chargé : ${o.m} t · empattement AB = ${nf(o.e,2)} m · G à ${nf(o.gA,2)} m de l'essieu avant A (horizontalement)`;
      return [{fig,data,ctx:"Camion à l'arrêt sur une route horizontale ; le sol agit verticalement sur chaque essieu. g = 9,81 m/s².",
          q:"On isole le camion. Avec le théorème du moment statique en A, calcule l'action du sol sur l'essieu arrière B, en kN.",type:"num",ans:NB,tolR:0.02,unit:"kN",
          expl:`P = ${o.m} × 9,81 = ${nf(o.m*g,1)} kN (masse en tonnes : résultat en kN). Moment en A : ${F("N_B·AB − P·AG = 0")}, N_B = ${nf(o.m*g,1)} × ${nf(o.gA,2)} / ${nf(o.e,2)} = ${U(NB,"kN")}.`},
        {fig,data,q:`Un pont est limité à ${nf(o.lim,1)} t par essieu. Le camion peut-il le franchir ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`Essieu arrière : ${nf(NB,1)} / 9,81 = ${nf(o.mB,2)} t. Essieu avant (résultante verticale) : ${o.m} − ${nf(o.mB,2)} = ${nf(o.mA,2)} t. L'essieu le plus chargé porte ${nf(Math.max(o.mA,o.mB),2)} t ${ok?"≤":">"} ${nf(o.lim,1)} t : ${ok?"le camion peut franchir le pont.":"le camion ne doit pas franchir le pont."}`}]; },
    /* grue : charge maximale avant basculement, puis exigence */
    ()=>{ const o=draw(()=>{ const mcp=rnd([6000,8000,10000]), dc=rnd([6,8]), m0=rnd([10000,12000,15000]), e=rnd([2,2.5]), d=rnd([16,18,20,22]), mx=rnd([3000,4000,5000,6000,7000,8000]); const mmax=(mcp*(dc+e)+m0*e)/(d-e); return {mcp,dc,m0,e,d,mx,mmax}; },
        o=>far(o.mx,o.mmax,0.06)&&o.mmax<12000);
      const ok=o.mx<=o.mmax, fig=fx_stat_grue({dc:o.dc,d:o.d,e:o.e,cotE:true,P0:true});
      const data=table(["Élément","Masse","Position"],[["Contrepoids",`${nf(o.mcp,0)} kg`,`${o.dc} m derrière l'axe du mât`],["Grue sans contrepoids (P0)",`${nf(o.m0,0)} kg`,"sur l'axe du mât"],["Charge",`?`,`${o.d} m devant l'axe du mât`]]);
      return [{fig,data,ctx:`Grue à tour posée sur deux appuis A (arrière) et B (avant), à ${nf(o.e,1)} m de part et d'autre de l'axe du mât. Les masses suffisent : g se simplifie dans les équations de moments.`,
          q:"À la limite du basculement vers l'avant, l'action du sol en A est nulle. Calcule la masse maximale de charge que la grue peut porter à cette distance.",type:"num",ans:o.mmax,tolR:0.02,unit:"kg",
          expl:`La grue pivoterait autour de B. Distances à B : charge ${o.d} − ${nf(o.e,1)} = ${nf(o.d-o.e,1)} m, contrepoids ${o.dc} + ${nf(o.e,1)} = ${nf(o.dc+o.e,1)} m, P0 ${nf(o.e,1)} m. Moment en B avec N_A = 0 : ${F("m·(d − e) = m_c·(d_c + e) + m0·e")}, m = (${nf(o.mcp,0)} × ${nf(o.dc+o.e,1)} + ${nf(o.m0,0)} × ${nf(o.e,1)}) / ${nf(o.d-o.e,1)} = ${U(o.mmax,"kg")}.`},
        {fig,data,q:`Exigence : « lever ${nf(o.mx,0)} kg à ${o.d} m de l'axe du mât ». La grue reste-t-elle stable ?`,type:"ch",ch:["Oui, elle ne bascule pas","Non, elle bascule vers l'avant"],ok:ok?0:1,
          expl:`${nf(o.mx,0)} kg ${ok?"≤":">"} ${nf(o.mmax,0)} kg : ${ok?"l'action en A reste positive, la grue ne bascule pas.":"l'action en A devrait devenir négative, ce qui est impossible pour un appui : la grue bascule autour de B."}`}]; },
    /* chariot élévateur : action en B, signe et basculement */
    ()=>{ const o=draw(()=>{ const m1=rnd([2500,3000,3500]), e=rnd([1.2,1.4,1.6]), g1=e*rnd([0.4,0.5,0.6,0.7]), c=rnd([0.5,0.6,0.7]), m2=rnd([800,1000,1200,1500,2000,2500,3000]); const NB=g*(m1*g1-m2*c)/e/1000; return {m1,e,g1,c,m2,NB}; },
        o=>Math.abs(o.NB)>=0.06*(o.m1+o.m2)*g/1000);
      const ok=o.NB>0, fig=fx_stat_chariot({e:o.e,g1:o.g1,c:o.c}), data=`Chariot : m1 = ${nf(o.m1,0)} kg (G1) · charge : m2 = ${nf(o.m2,0)} kg (G2) · g = 9,81 m/s²`;
      return [{fig,data,ctx:"Chariot élévateur immobile. Le sol agit verticalement sur les roues avant (en A) et arrière (en B). N_B est comptée positivement vers le haut.",
          q:"Avec le théorème du moment statique en A, calcule N_B, action du sol sur les roues arrière, en kN (avec son signe).",type:"num",ans:o.NB,tolR:0.02,unit:"kN",
          expl:`Moment en A (sens trigonométrique) : ${F("m1·g·a1 − m2·g·c − N_B·AB = 0")}, avec a1 = ${nf(o.g1,2)} m et c = ${nf(o.c,2)} m. N_B = 9,81 × (${nf(o.m1,0)} × ${nf(o.g1,2)} − ${nf(o.m2,0)} × ${nf(o.c,2)}) / ${nf(o.e,2)} = ${nf(o.NB*1000,0)} N = ${U(o.NB,"kN")}.`},
        {fig,data,q:"Le chariot reste-t-il en appui sur ses roues arrière ?",type:"ch",ch:["Oui : N_B est positive, le chariot est stable","Non : N_B serait négative, le chariot bascule vers l'avant"],ok:ok?0:1,
          expl:ok?`N_B = ${nf(o.NB,2)} kN > 0 : le sol pousse bien les roues arrière, le chariot est stable.`:`N_B = ${nf(o.NB,2)} kN < 0 : un sol ne peut que pousser, il ne peut pas retenir les roues arrière. Le calcul montre que l'équilibre est impossible : les roues arrière décollent et le chariot bascule autour de A.`}]; },
    /* bras incliné : couple, puis position la plus défavorable */
    ()=>{ const o=draw(()=>{ const m1=rnd([1.5,2,2.5]), m2=rnd([0.8,1,1.2]), m3=rnd([0.5,1,1.5,2]), d1=rnd([0.2,0.25]), d2=rnd([0.55,0.6,0.65]), d3=rnd([0.8,0.85,0.9]), th=rnd([30,40,45,50,60]), Cmax=rnd([15,18,20,22,25,28,30,35]); const S=m1*d1+m2*d2+m3*d3, Ct=g*S*Math.cos(rad(th)), C0=g*S; return {m1,m2,m3,d1,d2,d3,th,Cmax,Ct,C0}; },
        o=>far(o.C0,o.Cmax,0.06)&&o.Ct<o.Cmax*0.97&&(1-o.d2/o.d3)*Math.min(270,162/Math.tan(rad(o.th)))>=30);   /* figure : P2 et Pc assez écartés */
      const ok=o.C0<=o.Cmax;
      const data=table(["Élément","Masse","Distance à O le long du bras"],[["Bras 1 (G1)",`${nf(o.m1,1)} kg`,`${nf(o.d1,2)} m`],["Bras 2 (G2)",`${nf(o.m2,1)} kg`,`${nf(o.d2,2)} m`],["Charge",`${nf(o.m3,1)} kg`,`${nf(o.d3,2)} m`]]);
      const fig=fxs_brasI({th:o.th,d1:o.d1,d2:o.d2,d3:o.d3});
      return [{fig,data,ctx:`Bras de robot rectiligne, articulé en O, incliné de θ = ${o.th}° au-dessus de l'horizontale. Poids verticaux, g = 9,81 m/s².`,
          q:"Calcule le couple que l'actionneur en O doit fournir pour maintenir le bras dans cette position.",type:"num",ans:o.Ct,tolR:0.02,unit:"N·m",
          expl:`Pour un poids vertical, le bras de levier est la distance horizontale : d·cos θ. ${F("C = g·cos θ·(m1·d1 + m2·d2 + mc·d3)")} = 9,81 × cos ${o.th}° × ${nf(o.m1*o.d1+o.m2*o.d2+o.m3*o.d3,3)} = ${U(o.Ct,"N·m")}.`},
        {data,q:`Exigence : tenir la charge dans toutes les positions. L'actionneur fournit au plus ${o.Cmax} N·m. L'exigence est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`Le cas le plus défavorable est le bras horizontal (cos θ = 1) : C = 9,81 × ${nf(o.m1*o.d1+o.m2*o.d2+o.m3*o.d3,3)} = ${nf(o.C0,1)} N·m ${ok?"≤":">"} ${o.Cmax} N·m : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite, même si la position étudiée (θ = "+o.th+"°) est tenue."}`}]; },
    /* console à jambe de force : biellette comprimée */
    ()=>{ const o=draw(()=>({m:rnd([40,60,80,100,120]),a:rnd([0.4,0.5,0.6]),b:rnd([0.5,0.6,0.7,0.8,0.9]),al:rnd([35,40,45,50]),Fa:rnd([1000,1500,2000,2500,3000])}),o=>{ const Fb=o.m*g*o.b/(o.a*Math.sin(rad(o.al))); return o.b>=o.a*0.9&&far(Fb,o.Fa,0.06); });
      const P=o.m*g, Fb=P*o.b/(o.a*Math.sin(rad(o.al))), ok=Fb<=o.Fa;
      const fig=fx_stat_potence({a:o.a,b:o.b,al:o.al,type:"biellette",T:true,Tlab:"F"}), data=`AD = ${nf(o.a,2)} m · AE = ${nf(o.b,2)} m · α = ${o.al}° · charge en E : ${o.m} kg`;
      return [{fig,data,ctx:"Console murale : barre AD articulée en A, soutenue par la biellette BD (articulée en B et en D, poids négligé). g = 9,81 m/s².",
          q:"La biellette BD n'est soumise qu'à deux actions : déduis-en la direction de l'effort F qu'elle exerce sur la barre en D, puis calcule F avec le moment statique en A.",type:"num",ans:Fb,tolR:0.02,unit:"N",
          expl:`Solide soumis à deux forces : F est portée par (BD). Son bras de levier par rapport à A est AD·sin α. Moment en A : ${F("F·AD·sin α − P·AE = 0")}, F = ${nf(P,1)} × ${nf(o.b,2)} / (${nf(o.a,2)} × sin ${o.al}°) = ${U(Fb,"N")}.`},
        {fig,data,q:`La biellette résiste au flambage jusqu'à ${nf(o.Fa,0)} N en compression. Convient-elle ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`La biellette pousse la barre : elle est comprimée par ${nf(Fb,0)} N ${ok?"≤":">"} ${nf(o.Fa,0)} N : ${ok?"elle convient.":"elle ne convient pas, il faut une biellette plus résistante ou un angle α plus grand."}`}]; },
    /* objet suspendu par deux câbles dissymétriques */
    ()=>{ const o=draw(()=>({m:rnd([20,30,40,50]),al:rnd([30,40,50,60]),be:rnd([20,30,35,45,55]),Fm:rnd([200,250,300,350,400,500])}),o=>{ if(Math.abs(o.al-o.be)<10) return false; const P=o.m*g, s=Math.sin(rad(o.al+o.be)), T1=P*Math.cos(rad(o.be))/s, T2=P*Math.cos(rad(o.al))/s; return far(T1,o.Fm,0.06)&&far(T2,o.Fm,0.06); });
      const P=o.m*g, s=Math.sin(rad(o.al+o.be)), T1=P*Math.cos(rad(o.be))/s, T2=P*Math.cos(rad(o.al))/s, ok=Math.max(T1,T2)<=o.Fm;
      const fig=fx_stat_suspendu({al:o.al,be:o.be,T:true}), ctx=`Charge de ${o.m} kg suspendue en K par deux câbles : C1K incliné de α = ${o.al}° et C2K incliné de β = ${o.be}° sur l'horizontale. g = 9,81 m/s².`;
      return [{fig,ctx,q:"On isole l'anneau K. En projetant la résultante statique sur l'horizontale et sur la verticale, calcule la tension T1 du câble C1K.",type:"num",ans:T1,tolR:0.02,unit:"N",
          expl:`Sur x : ${F("−T1·cos α + T2·cos β = 0")} ; sur y : ${F("T1·sin α + T2·sin β − P = 0")}. En éliminant T2 : ${F("T1 = P·cos β / sin(α + β)")} = ${nf(P,1)} × cos ${o.be}° / sin ${o.al+o.be}° = ${U(T1,"N")}.`},
        {fig,ctx,q:`Chaque câble supporte au plus ${o.Fm} N. Les deux câbles conviennent-ils ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${F("T2 = P·cos α / sin(α + β)")} = ${nf(T2,1)} N. Le câble le plus tendu est le plus proche de la verticale : ${nf(Math.max(T1,T2),1)} N ${ok?"≤":">"} ${o.Fm} N : ${ok?"les deux câbles conviennent.":"au moins un câble est trop sollicité."}`}]; },
    /* étagère : charge maximale et amélioration */
    ()=>{ const Fa=rnd([300,400,500,600]), h=rnd([0.12,0.15,0.2]), d=rnd([0.15,0.2,0.25]), mmax=Fa*h/(g*d), Lg=d+rnd([0.08,0.1]);
      const fig=fx_stat_etagere({h,d,L:Lg});
      return [{fig,ctx:`La cheville de la vis S résiste à un effort d'arrachement de ${Fa} N. La charge posée sur la console a son centre de gravité à d = ${nf(d*1000,0)} mm du mur. Poids de la console négligé, g = 9,81 m/s².`,
          q:"Avec le moment statique en C, calcule la masse maximale que l'on peut poser sur la console.",type:"num",ans:mmax,tolR:0.02,unit:"kg",
          expl:`À la limite, F = ${Fa} N. Moment en C : ${F("F·h = m·g·d")}, m = F·h / (g·d) = ${Fa} × ${nf(h,2)} / (9,81 × ${nf(d,2)}) = ${U(mmax,"kg")}.`},
        {fig,q:"Pour augmenter la charge admissible sans changer de cheville, quelle modification est efficace ?",type:"ch",...mc("Éloigner la vis du point d'appui C (augmenter h)",["Rapprocher la vis du point d'appui C (diminuer h)","Allonger la console pour poser la charge plus loin du mur","Remplacer la console par une console plus lourde"]),
          expl:`${F("m·g·d = F·h")} : à effort F fixé, la charge admissible est proportionnelle à h / d. Augmenter h (console plus haute, vis loin de C) ou diminuer d augmente la charge admissible.`}]; },
    /* repérer l'erreur dans une résolution */
    ()=>{ const v=rnd([0,1,2,3,4,5]); let ctx, st, bad, why, fig;
      if(v===0){ const P=rnd([300,400,500]), a=rnd([1.2,1.5]), b=rnd([0.6,0.8]), al=rnd([30,40]), Tw=P*b/a, Tr=P*b/(a*Math.sin(rad(al)));
        fig=fx_stat_potence({a,b,al,type:"cable",T:true});
        ctx=`Potence : charge P = ${P} N en E, AE = ${nf(b,1)} m, câble fixé en D (AD = ${nf(a,1)} m) incliné de α = ${al}° sur la barre.`;
        st=["On isole la barre AD : actions en A (mur), en D (câble) et en E (charge).",`Moment en A : T × AD − P × AE = 0`,`T = P × AE / AD = ${nf(Tw,0)} N`]; bad=1;
        why=`Le bras de levier de T par rapport à A n'est pas AD mais AD·sin α (T n'est pas perpendiculaire à la barre) : T = ${nf(Tr,0)} N.`; }
      else if(v===1){ const Lg=rnd([4,5,6]), m=rnd([40,50,60]), Fv=rnd([600,800,1000]), a=rnd([1,1.5]), YB=Fv*a/Lg, YBr=(Fv*a+m*g*Lg/2)/Lg;
        fig=fx_stat_poutre({L:Lg,loads:[{x:a,lab:"F"}],poids:true,cotes:[{x:a,t:`${nf(a,1)} m`}]});
        ctx=`Poutre AB = ${Lg} m de masse ${m} kg (G au milieu), sur deux appuis A et B, chargée par F = ${nf(Fv,0)} N à ${nf(a,1)} m de A.`;
        st=["Bilan des actions extérieures : actions des appuis en A et B, effort F.",`Moment en A : Y_B × ${Lg} − F × ${nf(a,1)} = 0`,`Y_B = ${nf(YB,0)} N`]; bad=0;
        why=`Le poids de la poutre (${nf(m*g,0)} N en son milieu) manque au bilan : Y_B = (F × ${nf(a,1)} + P × ${nf(Lg/2,1)}) / ${Lg} = ${nf(YBr,0)} N.`; }
      else if(v===2){ const Fv=rnd([800,1000,1200]), YB=rnd([300,350,400]);
        fig=fxs_poutreR({F:Fv,YB});
        ctx=`Poutre de poids négligé, chargée par F = ${nf(Fv,0)} N ; le moment en A a donné Y_B = ${YB} N (appuis A et B, actions verticales vers le haut).`;
        st=[`Résultante verticale : Y_A + Y_B − F = 0`,`Y_A = F + Y_B = ${nf(Fv+YB,0)} N`,"L'appui A porte plus que la charge F"]; bad=1;
        why=`De Y_A + Y_B − F = 0, on tire Y_A = F − Y_B = ${nf(Fv-YB,0)} N. Deux appuis ne peuvent pas porter plus que la charge totale.`; }
      else if(v===3){ const m=rnd([2,3,4]), d=rnd([0.4,0.5,0.6]);
        fig=fx_stat_bras({n:1,l1:d,pts:[{d,lab:"P",c:1}],cotes:[{d,t:`d = ${nf(d,1)} m`}]});
        ctx=`Couple de maintien d'un bras horizontal de masse négligée, portant une pièce de ${m} kg à ${nf(d,1)} m de l'articulation O.`;
        st=["On isole {bras + pièce} : action de l'articulation en O, couple moteur C, poids de la pièce.",`Moment en O : C − ${m} × ${nf(d,1)} = 0`,`C = ${nf(m*d,1)} N·m`]; bad=1;
        why=`Le moment est celui du poids P = m·g = ${nf(m*g,1)} N, pas de la masse : C = ${nf(m*g*d,2)} N·m.`; }
      else if(v===4){ const P=rnd([150,200,300]), al=rnd([30,40]);
        fig=fx_stat_suspendu({al,be:al,lb:"α",T:true});
        ctx=`Objet de poids P = ${P} N suspendu par deux câbles symétriques inclinés de α = ${al}° sur l'horizontale.`;
        st=["Par symétrie, T1 = T2 = T.",`Projection verticale : 2·T·cos α − P = 0`,`T = P / (2·cos α) = ${nf(P/(2*Math.cos(rad(al))),0)} N`]; bad=1;
        why=`α est mesuré depuis l'horizontale : la composante verticale de T est T·sin α. T = P / (2·sin α) = ${nf(P/(2*Math.sin(rad(al))),0)} N.`; }
      else { const m1=3000, e=1.4, g1=0.6, c=0.6, m2=rnd([3500,4000]), NB=g*(m1*g1-m2*c)/e;
        fig=fx_stat_chariot({e,g1,c});
        ctx=`Chariot élévateur (m1 = 3 000 kg, G1 à 0,6 m des roues avant A, empattement 1,4 m) portant une charge m2 = ${nf(m2,0)} kg à 0,6 m devant A.`;
        st=["Moment en A : m1·g × 0,6 − m2·g × 0,6 − N_B × 1,4 = 0",`N_B = ${nf(NB,0)} N`,"N_B est négative : le sol retient les roues arrière vers le bas et le chariot reste en équilibre."]; bad=2;
        why="Un appui ne peut que pousser : une action négative est impossible. Les roues arrière décollent et le chariot bascule vers l'avant."; }
      return {fig,ctx,data:`<ol style="margin:0;padding-left:1.4em">${st.map(x=>`<li>${x}</li>`).join("")}</ol>`,q:"Un élève a rédigé cette résolution. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
    /* système hyperstatique : bus articulé */
    ()=>{ const m1=rnd([15,16,17]), m2=rnd([12,13,14]), fig=fxs_bus({m1,m2});
      const ctx=`Bus articulé à l'arrêt : caisse avant (${m1} t, essieux A et B) et caisse arrière (${m2} t, essieu C), reliées par une articulation R. Modèle plan, actions du sol verticales en A, B et C.`;
      return [{fig,ctx,q:"En isolant le bus complet, peut-on calculer les trois actions du sol en A, B et C ?",type:"ch",...mc("Non : il y a trois inconnues, mais seulement deux équations utiles (forces verticales et moments)",["Oui : le principe fondamental donne toujours autant d'équations que d'inconnues","Oui : trois inconnues et trois équations","Non : il faudrait connaître la masse des roues"]),
          expl:"Toutes les forces sont verticales : la projection horizontale donne 0 = 0. Il reste deux équations (résultante verticale et moments) pour trois inconnues : le problème est indéterminé si on isole le bus entier. Écrire les moments en un autre point ne donne pas d'équation nouvelle."},
        {ctx,q:"Quelle démarche permet de résoudre le problème ?",type:"ch",...mc("Isoler d'abord la caisse arrière (inconnues : C et l'action en R), puis la caisse avant (inconnues : A et B)",["Isoler chaque essieu séparément","Écrire une troisième équation de moments en un autre point","Supposer que les trois essieux sont également chargés"]),
          expl:"La caisse arrière ne porte que deux inconnues verticales (C et R) : ses deux équations suffisent. Connaissant R, la caisse avant n'a plus que deux inconnues (A et B). On découpe le système en sous-ensembles qui ont au plus autant d'inconnues que d'équations."}]; },
    /* échelle contre un mur lisse */
    ()=>{ const Lg=rnd([3,4,5]), m=rnd([10,12,15]), mp=rnd([60,70,80]), s=rnd([0.7,0.75,0.8]), th=rnd([50,55,60]);
      const RB=g*(m*Lg/2+mp*s*Lg)*Math.cos(rad(th))/(Lg*Math.sin(rad(th)));
      const fig=fx_stat_echelle({th,s}), data=`AB = ${Lg} m · échelle : ${m} kg (G au milieu) · personne : ${mp} kg en K, AK = ${nf(s*Lg,2)} m · θ = ${th}°`;
      return [{fig,data,ctx:"Échelle posée sur le sol en A et appuyée contre un mur lisse en B : sans frottement, l'action du mur en B est horizontale. L'action du sol en A a deux composantes inconnues. g = 9,81 m/s².",
          q:"En choisissant bien le point des moments, calcule l'action horizontale R_B du mur sur l'échelle.",type:"num",ans:RB,tolR:0.02,unit:"N",
          expl:`Moments en A, pour éliminer les deux inconnues du sol. Bras de levier : poids → distances horizontales AG·cos θ et AK·cos θ ; R_B (horizontale) → hauteur de B, AB·sin θ. ${F("R_B·AB·sin θ = (m·AG + mp·AK)·g·cos θ")}, R_B = 9,81 × (${m} × ${nf(Lg/2,1)} + ${mp} × ${nf(s*Lg,2)}) × cos ${th}° / (${Lg} × sin ${th}°) = ${U(RB,"N")}.`},
        {fig,data,q:"Si la personne monte plus haut sur l'échelle, que devient R_B, et donc l'effort tangentiel que le sol doit fournir en A pour empêcher le glissement ?",type:"ch",ch:["Ils augmentent","Ils diminuent","Ils ne changent pas"],ok:0,
          expl:`AK augmente, donc le moment du poids de la personne en A augmente : R_B augmente. Sur l'horizontale, ${F("T_A = R_B")} : le sol doit fournir un effort tangentiel plus grand. C'est pourquoi une échelle glisse souvent quand on est en haut.`}]; },
    /* hayon à deux vérins : effort et pression disponible */
    ()=>{ const o=draw(()=>({m:rnd([300,400,500,600,800]),a:rnd([0.3,0.35,0.4]),b:rnd([0.7,0.8,0.9]),be:rnd([50,60,70,80]),D:rnd([32,40,50]),pm:rnd([100,120,150,160,200])}),
        o=>{ if(o.a/o.b<0.4||56+300*o.a/o.b-100/Math.tan(rad(o.be))<92) return false; const Fv=o.m*g*o.b/(2*o.a*Math.sin(rad(o.be))), p=Fv/(Math.PI*(o.D/1000)**2/4)/1e5; return far(p,o.pm,0.06); });
      const Fv=o.m*g*o.b/(2*o.a*Math.sin(rad(o.be))), S=Math.PI*(o.D/1000)**2/4, p=Fv/S/1e5, ok=p<=o.pm;
      const fig=fx_stat_verin({a:o.a,b:o.b,be:o.be,pose:true}), data=`Charge : ${o.m} kg en C · OA = ${nf(o.a,2)} m · OC = ${nf(o.b,2)} m · β = ${o.be}° · 2 vérins identiques de diamètre ${o.D} mm`;
      return [{fig,data,ctx:"Hayon élévateur : le plateau, articulé en O, est tenu par deux vérins hydrauliques identiques, un de chaque côté (ils se superposent sur la figure). Poids du plateau négligé, g = 9,81 m/s².",
          q:"Calcule l'effort exercé par chaque vérin.",type:"num",ans:Fv,tolR:0.02,unit:"N",
          expl:`Moment en O : ${F("2·F·OA·sin β = P·OC")}, F = ${nf(o.m*g,0)} × ${nf(o.b,2)} / (2 × ${nf(o.a,2)} × sin ${o.be}°) = ${U(Fv,"N")}. Piège : les deux vérins se partagent l'effort.`},
        {fig,data,q:`La pompe du hayon fournit au plus ${o.pm} bar. Les vérins peuvent-ils tenir la charge ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`p = F / S = ${nf(Fv,0)} / ${nf(S,6)} = ${nf(Fv/S,0)} Pa = ${nf(p,1)} bar ${ok?"≤":">"} ${o.pm} bar : ${ok?"les vérins tiennent la charge.":"la pression disponible est insuffisante."}`}]; },
    /* pince de robot pneumatique : exigence de serrage */
    ()=>{ const o=draw(()=>({p:rnd([4,5,6]),D:rnd([10,12,16,20]),a:rnd([50,60,70,80]),b:rnd([25,30,35,40]),Nm:rnd([100,150,200,250,300,400])}),o=>{ if(o.a/o.b<1.5||o.a/o.b>3) return false; const Fv=o.p*1e5*Math.PI*(o.D/1000)**2/4; return far(Fv*o.a/o.b,o.Nm,0.06); });
      const Fv=o.p*1e5*Math.PI*(o.D/1000)**2/4, N=Fv*o.a/o.b, ok=N>=o.Nm, fig=fx_stat_pince({a:o.a/1000,b:o.b/1000});
      return [{fig,ctx:`Pince de robot : un vérin pneumatique de diamètre ${o.D} mm, alimenté sous ${o.p} bar, exerce sur l'extrémité de chaque branche un effort vertical F égal à son effort de poussée. Mors horizontaux, poids négligés.`,
          q:"Calcule l'effort de serrage N exercé par un mors sur l'objet.",type:"num",ans:N,tolR:0.02,unit:"N",
          expl:`F = p·S = ${nf(o.p*1e5,0)} × π × ${nf(o.D/1000,3)}² / 4 = ${nf(Fv,1)} N. Moment en O pour une branche : ${F("N = F·a / b")} = ${nf(Fv,1)} × ${o.a} / ${o.b} = ${U(N,"N")}.`},
        {fig,q:`Pour ne pas laisser glisser la pièce, le serrage doit être d'au moins ${o.Nm} N. L'exigence est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(N,0)} N ${ok?"≥":"<"} ${o.Nm} N : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faut augmenter la pression, le diamètre du vérin, ou rapprocher les mors de O."}`}]; }
  ]
};

/* ======================================================================
   TRANSMETTEURS, RAPPORTS DE RÉDUCTION
   ====================================================================== */
const SENS=s=>s>0?"sens trigonométrique":"sens horaire";
POOLS["meca-transmission"]={
  titre:"Rapports, vitesses et couples",
  fiche:{t:"Transmetteurs de puissance",l:[
    `${F(`r = ${FRAC("Ns","Ne")}`)} : réducteur si r < 1, multiplicateur si r > 1 ; les angles parcourus sont dans le même rapport.`,
    `Engrenages : ${F(`r = ${FRAC("Z1·Z3","Z2·Z4")}`)} (roues menantes en haut, menées en bas) ; chaque contact extérieur inverse le sens.`,
    `Poulies, chaîne : ${F(`r = ${FRAC("d1","d2")} = ${FRAC("Z1","Z2")}`)}, même sens. Roue et vis sans fin : ${F(`r = ${FRAC("Zvis","Zroue")}`)}, souvent irréversible.`,
    `Pignon-crémaillère : ${F("v = R·ω")} ; vis-écrou : ${F("v = p·N")} (p : pas, N en tr/s).`,
    `${F(`Cs = ${FRAC("η·Ce","r")}`)} car ${F("Ps = η·Pe")}. Pièges : diviser par η pour le couple moteur, tr/min en rad/s, R = ${FRAC("D","2")}.`]},
  count:{1:4,2:4,3:3},
  1:[
    /* engrenage simple : vitesse de la roue menée */
    ()=>{ const Z1=rnd([12,15,16,18,20,24]), Z2=rnd([36,40,45,48,54,60,72]), N1=rnd([1200,1500,2400,2800,3000]), N2=N1*Z1/Z2;
      return {fig:fx_trans_engr({Z:[Z1,Z2],labs:["moteur","sortie"]}),ctx:`La roue 1 (${Z1} dents), montée sur l'arbre d'un moteur qui tourne à N1 = ${nf(N1,0)} tr/min, entraîne la roue 2 (${Z2} dents).`,
        q:"À quelle fréquence de rotation N2 la roue 2 tourne-t-elle ?",type:"num",ans:N2,tolR:0.02,unit:"tr/min",
        expl:`${F("N2 / N1 = Z1 / Z2")} (Z de la roue menante / Z de la roue menée) : N2 = ${nf(N1,0)} × ${Z1} / ${Z2} = ${U(N2,"tr/min")}. La petite roue entraîne la grande : la vitesse diminue.`}; },
    /* rapport de transmission : lecture de vitesses ou de nombres de dents */
    ()=>{ if(Math.random()<0.5){ const Ne=rnd([1400,1500,2800,3000]), k=rnd([10,12,15,20,25,30,40]), Ns=Ne/k, r=1/k;
        return {fig:f2_tra_motored({plaque:[`N moteur : ${nf(Ne,0)} tr/min`,`N sortie : ${nf(Ns,2)} tr/min`],g:[{t:"r = ?",c:"v-lab c"}],e:[{t:"entrée",c:"v-cap"}],s:[{t:"sortie",c:"v-cap"}]}),ctx:`Plaque signalétique d'un motoréducteur : vitesse du moteur ${nf(Ne,0)} tr/min, vitesse de l'arbre de sortie ${nf(Ns,2)} tr/min.`,
          q:"Calcule le rapport de transmission r = N_sortie / N_entrée du réducteur (valeur décimale).",type:"num",ans:r,tolR:0.02,unit:"",
          expl:`${F("r = Ns / Ne")} = ${nf(Ns,2)} / ${nf(Ne,0)} = ${U(r,"")}, soit r = 1/${k}. r < 1 : c'est un réducteur.`}; }
      const Z1=rnd([12,15,18,20]), Z2=rnd([45,50,54,60,64]), r=Z1/Z2;
      return {fig:fx_trans_engr({Z:[Z1,Z2],labs:["menant","menée"]}),ctx:`Engrenage extérieur : pignon menant de ${Z1} dents, roue menée de ${Z2} dents.`,q:"Calcule le rapport de transmission r = ω_menée / ω_menante de cet engrenage (valeur décimale).",type:"num",ans:r,tolR:0.02,unit:"",
        expl:`${F("r = Z_menante / Z_menée")} = ${Z1} / ${Z2} = ${U(r,"")}. La roue menée, plus grande, tourne moins vite.`}; },
    /* réducteur ou multiplicateur */
    ()=>{ const [t,k,e,f]=rnd([
        ["Vélo : plateau de 44 dents (menant, au pédalier) et pignon arrière de 11 dents (mené, sur la roue).",1,"r = 44 / 11 = 4 : la roue fait 4 tours pendant un tour de pédalier.",()=>fx_trans_poulie({r1:44,r2:11,kind:"chaine",lab:["Z = 44 dents","plateau (pédalier)","Z = 11 dents","pignon (roue)"],s:-1,s2:-1})],
        ["Motoréducteur d'essuie-glace : vis sans fin à 1 filet (menante) et roue de 50 dents (menée).",0,"r = 1 / 50 : la roue tourne 50 fois moins vite que la vis.",()=>fx_trans_vsf({lv:"vis : 1 filet",lr:"roue : 50 dents"})],
        ["Poulie motrice de 60 mm de diamètre et poulie réceptrice de 180 mm, reliées par une courroie.",0,"r = 60 / 180 = 1/3 : la poulie réceptrice tourne 3 fois moins vite.",()=>fx_trans_poulie({r1:60,r2:180,kind:"courroie",lab:["d = 60 mm","poulie motrice","d = 180 mm","poulie réceptrice"],s:1,s2:1})],
        ["Poulie motrice de 200 mm de diamètre et poulie réceptrice de 50 mm, qui entraîne un ventilateur.",1,"r = 200 / 50 = 4 : le ventilateur tourne 4 fois plus vite que le moteur.",()=>fx_trans_poulie({r1:200,r2:50,kind:"courroie",lab:["d = 200 mm","poulie motrice","d = 50 mm","ventilateur"],s:1,s2:1})],
        ["Éolienne : le rotor tourne à 15 tr/min et la génératrice à 1 500 tr/min.",1,"r = 1 500 / 15 = 100 : la génératrice tourne 100 fois plus vite que le rotor.",()=>f2_tra_eolienne({rot:"rotor : 15 tr/min",gen:"génératrice : 1 500 tr/min"})],
        ["Robot mobile : moteur à 3 000 tr/min, roues à 150 tr/min.",0,"r = 150 / 3 000 = 1/20 : les roues tournent 20 fois moins vite que le moteur.",()=>f2_tra_robot({Nm:"moteur : 3 000 tr/min",rq:"?",Nr:"roues : 150 tr/min",v:"v"})]]);
      return {fig:f(),ctx:t,q:"Cette transmission est-elle un réducteur ou un multiplicateur de vitesse ?",type:"ch",ch:["Un réducteur : la sortie tourne moins vite que l'entrée (r < 1)","Un multiplicateur : la sortie tourne plus vite que l'entrée (r > 1)"],ok:k,
        expl:`${F("r = N_sortie / N_entrée")}. ${e} Un réducteur augmente le couple disponible, un multiplicateur le diminue.`}; },
    /* sens de rotation d'un train d'engrenages en ligne */
    ()=>{ const n=rnd([2,3,3,4]), Z=[rnd([14,16,18,20,24])]; for(let i=1;i<n;i++) Z.push(rnd([15,18,20,24,28,30,36,40]));
      const s0=rnd([1,-1]), sl=s0*((n-1)%2?-1:1);
      return {fig:fx_trans_engr({Z,s0,q:n-1}),ctx:`La roue 1 tourne dans le ${SENS(s0)} (flèche). Les roues, en ligne, sont engrenées extérieurement deux à deux.`,
        q:`Dans quel sens tourne la roue ${n} ?`,type:"ch",ch:["Sens horaire","Sens trigonométrique"],ok:sl>0?1:0,
        expl:`Chaque contact extérieur inverse le sens de rotation. De la roue 1 à la roue ${n}, il y a ${n-1} contact${n>2?"s":""} : ${(n-1)%2?"nombre impair, le sens est inversé":"nombre pair, le sens est conservé"}. La roue ${n} tourne dans le ${SENS(sl)}. Le nombre de dents n'intervient pas.`}; },
    /* poulies et courroie */
    ()=>{ const d1=rnd([50,60,80,100,120]), d2=rnd([150,160,200,240,250,300]), N1=rnd([900,1400,1500,2800]), N2=N1*d1/d2;
      return {fig:fx_trans_poulie({r1:d1,r2:d2,kind:"courroie",lab:[`d1 = ${d1} mm`,"poulie motrice",`d2 = ${d2} mm`,"poulie réceptrice"],s:rnd([1,-1])}),
        ctx:`La poulie motrice tourne à ${nf(N1,0)} tr/min. La courroie ne glisse pas sur les poulies.`,
        q:"À quelle fréquence de rotation la poulie réceptrice tourne-t-elle ?",type:"num",ans:N2,tolR:0.02,unit:"tr/min",
        expl:`Sans glissement, la courroie a la même vitesse sur les deux poulies : ${F("N2 / N1 = d1 / d2")}. N2 = ${nf(N1,0)} × ${d1} / ${d2} = ${U(N2,"tr/min")}. Les deux poulies tournent dans le même sens.`}; },
    /* pignon et chaîne de vélo : tours de roue par tour de pédalier */
    ()=>{ const Zp=rnd([34,36,38,42,44,48,50,52]), Zr=rnd([11,12,13,14,15,16,18,21,24,28]), n=Zp/Zr;
      return {fig:fx_trans_poulie({r1:Zp,r2:Zr,kind:"chaine",lab:[`Z1 = ${Zp} dents`,"plateau (pédalier)",`Z2 = ${Zr} dents`,"pignon (roue arrière)"],s:-1,s2:-1}),
        ctx:"Transmission d'un vélo : le plateau, solidaire du pédalier, entraîne par une chaîne le pignon solidaire de la roue arrière.",
        q:"Combien de tours la roue arrière fait-elle pendant un tour de pédalier ?",type:"num",ans:n,tolR:0.02,unit:"tours",
        expl:`La chaîne fait passer le même nombre de dents sur le plateau et sur le pignon : ${Zp} dents pour un tour de pédalier, soit ${Zp} / ${Zr} tour de pignon. ${F("n = Z_plateau / Z_pignon")} = ${U(n,"tours")}.`}; },
    /* roue et vis sans fin : vitesse de la roue */
    ()=>{ const Zv=rnd([1,1,2,3]), Zr=rnd([30,40,45,50,60,80]), Nm=rnd([1400,1500,2800,3000]), Nr=Nm*Zv/Zr;
      return {fig:fx_trans_vsf({lv:`vis : ${Zv} filet${Zv>1?"s":""}`,lr:`roue : ${Zr} dents`}),ctx:`Le moteur entraîne la vis sans fin à ${nf(Nm,0)} tr/min.`,
        q:"À quelle fréquence de rotation la roue du réducteur tourne-t-elle ?",type:"num",ans:Nr,tolR:0.02,unit:"tr/min",
        expl:`À chaque tour de vis, la roue avance d'autant de dents que la vis a de filets : ${F("Nr = Nv·Zv / Zr")} = ${nf(Nm,0)} × ${Zv} / ${Zr} = ${U(Nr,"tr/min")}. Un seul étage donne une forte réduction.`}; },
    /* pignon-crémaillère : distance parcourue */
    ()=>{ const d=rnd([30,36,40,48,50,60]), n=rnd([3,5,8,10,12,15]), x=n*Math.PI*d/1000;
      return {fig:fx_trans_crem({s:1,v:1,lp:`pignon, d = ${d} mm`,lc:"crémaillère fixée au portail"}),ctx:`Le pignon du motoréducteur (diamètre primitif d = ${d} mm) engrène avec la crémaillère fixée au portail.`,
        q:`De quelle distance le portail avance-t-il quand le pignon fait ${n} tours ?`,type:"num",ans:x,tolR:0.02,unit:"m",
        expl:`À chaque tour, la crémaillère avance du périmètre primitif du pignon : π·d = π × ${d} = ${nf(Math.PI*d,1)} mm. ${F("x = n·π·d")} = ${n} × ${nf(Math.PI*d,1)} = ${nf(x*1000,0)} mm, soit ${U(x,"m")}.`}; },
    /* vis-écrou : déplacement ou vitesse */
    ()=>{ const p=rnd([2,4,5,8,10]);
      if(Math.random()<0.5){ const n=rnd([6,10,15,20,25,40]), x=n*p;
        return {fig:fx_trans_vis({lab:`vis : pas p = ${p} mm`}),ctx:`Axe linéaire : la vis, de pas p = ${p} mm, est entraînée directement par le moteur ; l'écrou est lié au chariot.`,
          q:`De combien le chariot se déplace-t-il quand la vis fait ${n} tours ?`,type:"num",ans:x,tolR:0.02,unit:"mm",
          expl:`À chaque tour de vis, l'écrou avance d'un pas : ${F("x = n·p")} = ${n} × ${p} = ${U(x,"mm")}.`}; }
      const N=rnd([300,600,900,1200,1500]), v=p*N/60;
      return {fig:fx_trans_vis({lab:`vis : pas p = ${p} mm`}),ctx:`Axe linéaire : la vis, de pas p = ${p} mm, est entraînée directement par un moteur qui tourne à ${nf(N,0)} tr/min ; l'écrou est lié au chariot.`,
        q:"À quelle vitesse le chariot se déplace-t-il, en mm/s ?",type:"num",ans:v,tolR:0.02,unit:"mm/s",
        expl:`N = ${nf(N,0)} tr/min = ${nf(N/60,1)} tr/s. ${F("v = p·N")} = ${p} × ${nf(N/60,1)} = ${U(v,"mm/s")}.`}; },
    /* irréversibilité : choix qualitatif */
    ()=>{ const i=Math.floor(Math.random()*5), s=["d'un store banne","d'une porte de garage","d'un lève-vitre de voiture","d'une barrière levante","d'un treuil de levage"][i];
      const m=mc("Une roue et vis sans fin irréversible",["Un engrenage à deux roues dentées droites","Des poulies et une courroie","Un pignon et une chaîne"]);
      return {fig:f2_tra_irrev(i),q:`Le motoréducteur ${s} doit maintenir la position quand le moteur est à l'arrêt, sans frein. Quel type de réducteur convient ?`,type:"ch",...m,
        expl:"Avec un petit nombre de filets, une roue et vis sans fin est souvent irréversible : la vis entraîne la roue, mais la roue ne peut pas entraîner la vis. La charge ne peut donc pas faire tourner le moteur à l'envers. Engrenages droits, poulies et chaîne sont réversibles : il faudrait ajouter un frein."}; },
    /* transformation de mouvement */
    ()=>{ if(Math.random()<0.5){ const ok=rnd(["Un système vis-écrou","Un pignon et une crémaillère"]), m=mc(ok,["Un train d'engrenages à axes parallèles","Une roue et vis sans fin","Un joint de cardan"]);
        return {fig:f2_tra_transfo({k:0}),q:"Quel transmetteur faut-il placer dans la case « ? » pour transformer la rotation du moteur en translation du chariot ?",type:"ch",...m,
          expl:`${ok} transforme une rotation en translation (vis-écrou : v = p·N ; pignon-crémaillère : v = R·ω). Les trois autres transmettent une rotation en rotation.`}; }
      const m=mc("Une roue et vis sans fin",["Un engrenage à roues droites","Un système vis-écrou","Un pignon et une crémaillère"]), [Ne,kk]=rnd([[1500,50],[1500,30],[3000,60],[1400,40],[2800,40]]);
      return {fig:f2_tra_transfo({k:1,Ne:`${nf(Ne,0)} tr/min`,Ns:`${nf(Ne/kk,0)} tr/min`}),q:"Quel transmetteur faut-il placer dans la case « ? » pour relier ces deux arbres perpendiculaires, avec une forte réduction de vitesse en un seul étage ?",type:"ch",...m,
        expl:"La vis et la roue ont des axes perpendiculaires, et le rapport Zvis / Zroue (par exemple 1/50) donne une forte réduction en un seul étage. Les roues droites relient des axes parallèles ; vis-écrou et pignon-crémaillère produisent une translation."}; },
    /* couple de sortie d'un réducteur parfait */
    ()=>{ const k=rnd([5,8,10,12,15,20,25,30,50]), Ce=rnd([0.2,0.3,0.4,0.5,0.8,1.2,1.5]), Cs=Ce*k;
      return {fig:f2_tra_motored({g:[{t:`r = 1/${k}`},{t:"η = 1"}],e:[{t:`Ce = ${nf(Ce,2)} N·m`}],s:[{t:"Cs = ?",c:"v-lab c"}],qs:1}),ctx:`Un réducteur supposé parfait (rendement 1) a un rapport de transmission r = 1/${k}. Le moteur fournit un couple de ${nf(Ce,2)} N·m.`,
        q:"Quel couple le réducteur fournit-il sur son arbre de sortie ?",type:"num",ans:Cs,tolR:0.02,unit:"N·m",
        expl:`Sans pertes, la puissance se conserve : ${F("Cs·ωs = Ce·ωe")}, donc ${F("Cs = Ce / r")} = ${nf(Ce,2)} × ${k} = ${U(Cs,"N·m")}. La vitesse est divisée par ${k}, le couple est multiplié par ${k}.`}; },
    /* sens de déplacement d'une crémaillère */
    ()=>{ const s=rnd([1,-1]), right=s>0;
      return {fig:fx_trans_crem({s,q:1,lp:"pignon (axe fixe)"}),ctx:`Le pignon, dont l'axe est fixe, tourne dans le ${SENS(s)} (flèche). La crémaillère est placée sous le pignon.`,
        q:"Dans quel sens la crémaillère se déplace-t-elle ?",type:"ch",ch:["Vers la gauche","Vers la droite"],ok:right?1:0,
        expl:`La crémaillère est entraînée au point de contact, en bas du pignon. En ${SENS(s)}, le bas du pignon se déplace ${right?"vers la droite":"vers la gauche"} : la crémaillère part ${right?"vers la droite":"vers la gauche"}.`}; }
  ],
  2:[
    /* réducteur à deux étages */
    ()=>{ const Z1=rnd([12,14,15,16,18,20]), Z2=rnd([40,45,48,50,54,60]), Z3=rnd([12,14,15,16,18,20]), Z4=rnd([40,45,48,50,54,60,64]), Ne=rnd([1500,2800,3000]), r=Z1*Z3/(Z2*Z4), Ns=Ne*r;
      return {fig:fx_trans_engr({Z:[Z1,Z2,Z3,Z4],link:["m","s","m"],mot:1,out:1,cap:"Les roues 2 et 3 sont solidaires du même arbre."}),ctx:`Réducteur à deux étages : le moteur tourne à ${nf(Ne,0)} tr/min et entraîne la roue 1.`,
        q:"Calcule la fréquence de rotation de l'arbre de sortie, qui porte la roue 4.",type:"num",ans:Ns,tolR:0.02,unit:"tr/min",
        expl:`${F("r = (Z1·Z3) / (Z2·Z4)")} (produit des roues menantes / produit des roues menées) = (${Z1} × ${Z3}) / (${Z2} × ${Z4}) = ${nf(r,4)}. Ns = ${nf(Ne,0)} × ${nf(r,4)} = ${U(Ns,"tr/min")}.`}; },
    /* couple de sortie avec rendement */
    ()=>{ const k=rnd([10,15,20,25,30,40,50]), eta=rnd([0.8,0.85,0.9,0.95]), Ce=rnd([0.25,0.4,0.5,0.8,1.2,2]), Cs=eta*Ce*k;
      return {fig:fx_trans_bloc({b:[{t:["Moteur"],v:[`Ce = ${nf(Ce,2)} N·m`]},{t:["Réducteur"],v:[`r = 1/${k}`,`η = ${nf(eta,2)}`]},{t:["Arbre de","sortie"],v:["Cs = ?"]}]}),
        q:"Quel couple Cs le réducteur fournit-il sur son arbre de sortie, en tenant compte des pertes ?",type:"num",ans:Cs,tolR:0.02,unit:"N·m",
        expl:`${F("Ps = η·Pe")}, soit Cs·ωs = η·Ce·ωe ; avec ωs = r·ωe : ${F("Cs = η·Ce / r")} = ${nf(eta,2)} × ${nf(Ce,2)} × ${k} = ${U(Cs,"N·m")}. Sans pertes, on aurait ${nf(Ce*k,2)} N·m.`}; },
    /* treuil : couple au tambour puis couple moteur */
    ()=>{ const m=rnd([100,150,200,250,300,400]), D=rnd([150,200,250,300]), k=rnd([20,25,30,40,50]), eta=rnd([0.8,0.85,0.9]), Cs=m*g*D/2000, Cm=Cs/(k*eta);
      const ctx=`Treuil : une charge de ${m} kg est levée à vitesse constante par un câble qui s'enroule sur un tambour de diamètre ${D} mm. Le tambour est entraîné par un réducteur de rapport 1/${k} et de rendement ${nf(eta,2)}. g = 9,81 m/s².`;
      return [{fig:f2_tra_treuil({m,D,k,eta:nf(eta,2),ask:"Cs"}),ctx,q:"Quel couple le réducteur doit-il fournir au tambour ?",type:"num",ans:Cs,tolR:0.02,unit:"N·m",
          expl:`À vitesse constante, la tension du câble vaut le poids, m·g = ${nf(m*g,0)} N, et le câble est tangent au tambour : ${F("Cs = m·g·D/2")} = ${nf(m*g,0)} × ${nf(D/2000,3)} = ${U(Cs,"N·m")}.`},
        {fig:f2_tra_treuil({m,D,k,eta:nf(eta,2),ask:"Cm"}),ctx,q:"Quel couple le moteur doit-il fournir ?",type:"num",ans:Cm,tolR:0.02,unit:"N·m",
          expl:`${F("Cm = Cs·r / η")} = ${nf(Cs,1)} / (${k} × ${nf(eta,2)}) = ${U(Cm,"N·m")}. On divise par η : le moteur fournit aussi les pertes.`}]; },
    /* robot mobile : chaîne moteur, réducteur, courroie, roue */
    ()=>{ const Nm=rnd([2400,3000,3600,4200]), k=rnd([10,15,20,25]), d1=rnd([20,24,30]), d2=rnd([40,48,60]), D=rnd([100,120,150,200]), Nr=Nm/k*d1/d2, w=Nr*2*Math.PI/60, v=w*D/2000;
      const fig=fx_trans_bloc({b:[{t:["Moteur"],v:[`${nf(Nm,0)} tr/min`]},{t:["Réducteur"],v:[`r1 = 1/${k}`]},{t:["Poulies,","courroie"],v:[`d1 = ${d1} mm`,`d2 = ${d2} mm`]},{t:["Roue"],v:[`D = ${D} mm`]}]});
      return [{fig,ctx:"Chaîne de transmission d'un robot mobile (pas de glissement de la courroie ni des roues).",q:"À quelle fréquence de rotation la roue tourne-t-elle ?",type:"num",ans:Nr,tolR:0.02,unit:"tr/min",
          expl:`Les rapports se multiplient : ${F("r = r1 · d1/d2")}. Nr = ${nf(Nm,0)} × (1/${k}) × (${d1}/${d2}) = ${U(Nr,"tr/min")}.`},
        {fig,q:"Quelle est la vitesse du robot, en m/s ?",type:"num",ans:v,tolR:0.02,unit:"m/s",
          expl:`ω = ${nf(Nr,1)} × 2π / 60 = ${nf(w,2)} rad/s ; ${F("v = R·ω")} = ${nf(D/2000,3)} × ${nf(w,2)} = ${U(v,"m/s")}.`}]; },
    /* table de machine : courroie crantée et vis-écrou */
    ()=>{ const N=rnd([600,900,1200,1500,1800]), Z1=rnd([15,18,20,24]), Z2=rnd([30,36,40,48]), p=rnd([4,5,8,10]), Nv=N*Z1/Z2, v=p*Nv/60;
      const fig=fx_trans_bloc({b:[{t:["Moteur"],v:[`${nf(N,0)} tr/min`]},{t:["Poulies","crantées"],v:[`Z1 = ${Z1}`,`Z2 = ${Z2}`]},{t:["Vis-écrou"],v:[`pas p = ${p} mm`]},{t:["Table"],v:["v = ?"]}]});
      return {fig,ctx:"Axe d'une machine-outil : le moteur entraîne la vis par une courroie crantée ; l'écrou est lié à la table.",q:"À quelle vitesse la table se déplace-t-elle, en mm/s ?",type:"num",ans:v,tolR:0.02,unit:"mm/s",
        expl:`Vis : Nv = ${nf(N,0)} × ${Z1} / ${Z2} = ${nf(Nv,1)} tr/min = ${nf(Nv/60,3)} tr/s. ${F("v = p·Nv")} = ${p} × ${nf(Nv/60,3)} = ${U(v,"mm/s")}.`}; },
    /* portail : vitesse puis durée d'ouverture */
    ()=>{ const Nm=rnd([1400,1500,2800]), k=rnd([20,25,30,40,50]), d=rnd([40,48,50,60]), Lp=rnd([3,3.5,4,4.5,5]), w=Nm/k*2*Math.PI/60, v=w*d/2000, t=Lp/v;
      const fig=fx_trans_crem({s:1,v:1,lp:`pignon, d = ${d} mm`,lc:"crémaillère fixée au portail"});
      return [{fig,ctx:`Portail coulissant : moteur à ${nf(Nm,0)} tr/min, réducteur de rapport 1/${k}, pignon de diamètre primitif ${d} mm engrené avec la crémaillère.`,q:"Calcule la vitesse de déplacement du portail, en m/s.",type:"num",ans:v,tolR:0.02,unit:"m/s",
          expl:`Pignon : ${nf(Nm,0)} / ${k} = ${nf(Nm/k,1)} tr/min, soit ω = ${nf(w,3)} rad/s. ${F("v = R·ω")} = ${nf(d/2000,3)} × ${nf(w,3)} = ${U(v,"m/s")}.`},
        {fig,q:`Combien de temps faut-il pour ouvrir un passage de ${nf(Lp,1)} m (phases d'accélération négligées) ?`,type:"num",ans:t,tolR:0.02,unit:"s",
          expl:`${F("t = L / v")} = ${nf(Lp,1)} / ${nf(v,4)} = ${U(t,"s")}.`}]; },
    /* treuil à roue et vis sans fin : vitesse de levage */
    ()=>{ const Nm=rnd([1400,1500,2800,3000]), Zv=rnd([1,2]), Zr=rnd([30,40,50,60]), D=rnd([100,120,150,200]), Nr=Nm*Zv/Zr, v=Math.PI*D/1000*Nr;
      return [{fig:fx_trans_vsf({lv:`vis : ${Zv} filet${Zv>1?"s":""}`,lr:`roue : ${Zr} dents`,tambour:true}),ctx:`Treuil : le moteur (${nf(Nm,0)} tr/min) entraîne la vis ; le tambour, de diamètre ${D} mm, est solidaire de la roue.`,
          q:"À quelle fréquence de rotation le tambour du treuil tourne-t-il ?",type:"num",ans:Nr,tolR:0.02,unit:"tr/min",
          expl:`${F("Nr = Nm·Zv / Zr")} = ${nf(Nm,0)} × ${Zv} / ${Zr} = ${U(Nr,"tr/min")}.`},
        {q:"À quelle vitesse la charge monte-t-elle, en m/min ?",type:"num",ans:v,tolR:0.02,unit:"m/min",
          expl:`À chaque tour, le tambour enroule son périmètre π·D = ${nf(Math.PI*D/1000,3)} m. ${F("v = π·D·Nr")} = ${nf(Math.PI*D/1000,3)} × ${nf(Nr,1)} = ${U(v,"m/min")}.`}]; },
    /* rendement global et puissance reçue */
    ()=>{ const e1=rnd([0.85,0.9,0.95]), e2=rnd([0.9,0.95,0.97]), Pe=rnd([200,250,400,500,750,1000]), eg=e1*e2, Ps=eg*Pe;
      const fig=fx_trans_bloc({b:[{t:["Moteur"],v:[`Pe = ${nf(Pe,0)} W`]},{t:["Réducteur"],v:[`η1 = ${nf(e1,2)}`]},{t:["Poulies,","courroie"],v:[`η2 = ${nf(e2,2)}`]},{t:["Récepteur"],v:["Ps = ?"]}]});
      return [{fig,q:"Calcule le rendement global de la transmission (valeur décimale).",type:"num",ans:eg,tolA:0.006,unit:"",
          expl:`Les rendements se multiplient : ${F("η = η1·η2")} = ${nf(e1,2)} × ${nf(e2,2)} = ${U(eg,"")}.`},
        {fig,q:"Quelle puissance arrive au récepteur ?",type:"num",ans:Ps,tolR:0.02,unit:"W",
          expl:`${F("Ps = η·Pe")} = ${nf(eg,4)} × ${nf(Pe,0)} = ${U(Ps,"W")}. Les pertes (${nf(Pe-Ps,0)} W) sont dissipées en chaleur.`}]; },
    /* roue intermédiaire */
    ()=>{ const Z1=rnd([15,18,20,24]), Zp=rnd([20,25,30,36]), Z3=rnd([40,45,48,54,60]), N1=rnd([900,1200,1500]), N3=N1*Z1/Z3, s0=rnd([1,-1]);
      const fig=fx_trans_engr({Z:[Z1,Zp,Z3],s0,q:2});
      return [{fig,ctx:`La roue 1 (motrice) tourne à ${nf(N1,0)} tr/min ; la roue 2 est une roue intermédiaire.`,q:"Calcule la fréquence de rotation de la roue 3.",type:"num",ans:N3,tolR:0.02,unit:"tr/min",
          expl:`r = (Z1/Z2) × (Z2/Z3) = ${F("Z1 / Z3")} : Z2 se simplifie. N3 = ${nf(N1,0)} × ${Z1} / ${Z3} = ${U(N3,"tr/min")}.`},
        {fig,q:"À quoi sert la roue intermédiaire 2 ?",type:"ch",...mc("À faire tourner la roue 3 dans le même sens que la roue 1, sans changer le rapport",["À réduire davantage la vitesse de la roue 3","À augmenter le couple sur la roue 3","À rien : on peut la supprimer sans rien changer"]),
          expl:`Avec deux contacts extérieurs, la roue 3 tourne dans le même sens que la roue 1 (ici le ${SENS(s0)}) ; engrenée directement sur la roue 1, elle tournerait en sens inverse. La roue intermédiaire change le sens (et l'entraxe), pas le rapport.`}]; },
    /* angle parcouru par le moteur */
    ()=>{ const th=rnd([30,45,54,60,90,120,135]), k=rnd([50,100,150,200,308]), tm=th*k/360;
      return {fig:f2_tra_bras({th,k}),ctx:`L'articulation d'un bras de robot est entraînée par un motoréducteur de rapport r = 1/${k}.`,q:`Le bras doit tourner de ${th}°. Combien de tours l'arbre du moteur doit-il effectuer ?`,type:"num",ans:tm,tolR:0.02,unit:"tours",
        expl:`Les angles sont dans le même rapport que les vitesses : ${F("θm = θs / r")} = ${th} × ${k} = ${nf(th*k,0)}°, soit ${nf(th*k,0)} / 360 = ${U(tm,"tours")}.`}; },
    /* vélo : vitesse à partir de la cadence */
    ()=>{ const Zp=rnd([34,38,42,44,48,50]), Zr=rnd([12,14,16,18,21,24]), c=rnd([60,70,80,90]), D=rnd([0.66,0.7,0.72]), Nr=c*Zp/Zr, v=Math.PI*D*Nr*60/1000;
      return [{fig:fx_trans_poulie({r1:Zp,r2:Zr,kind:"chaine",lab:[`Z1 = ${Zp} dents`,"plateau (pédalier)",`Z2 = ${Zr} dents`,"pignon (roue arrière)"],s:-1,s2:-1}),
          ctx:`Un cycliste pédale à ${c} tr/min. Roue arrière de diamètre ${nf(D,2)} m, sans glissement sur la route.`,q:"À quelle fréquence de rotation la roue arrière tourne-t-elle ?",type:"num",ans:Nr,tolR:0.02,unit:"tr/min",
          expl:`${F("N_roue = N_pédalier · Z_plateau / Z_pignon")} = ${c} × ${Zp} / ${Zr} = ${U(Nr,"tr/min")}.`},
        {q:"Quelle est la vitesse du vélo, en km/h ?",type:"num",ans:v,tolR:0.02,unit:"km/h",
          expl:`Distance par tour de roue : π·D = ${nf(Math.PI*D,3)} m. v = ${nf(Math.PI*D,3)} × ${nf(Nr,1)} = ${nf(Math.PI*D*Nr,0)} m/min, puis × 60 / 1 000 : ${U(v,"km/h")}.`}]; },
    /* courroie crantée d'imprimante 3D : déplacement par tour et par pas */
    ()=>{ const pc=rnd([2,2,3,5]), Z=rnd([16,20,24,30,36]), np=rnd([200,400]), x=Z*pc;
      return [{fig:f2_tra_imprimante({Z,pc,ask:"tour"}),ctx:`Axe d'une imprimante 3D : une courroie crantée de pas ${pc} mm est entraînée par une poulie de ${Z} dents montée sur le moteur ; le chariot est fixé à la courroie.`,
          q:"De combien le chariot avance-t-il pour un tour du moteur ?",type:"num",ans:x,tolR:0.02,unit:"mm",
          expl:`Pour un tour, la poulie entraîne ${Z} dents de courroie, espacées de ${pc} mm : ${F("x = Z·pas")} = ${Z} × ${pc} = ${U(x,"mm")}.`},
        {fig:f2_tra_imprimante({Z,pc,np,ask:"pas"}),q:`Le moteur pas à pas fait ${np} pas par tour. De combien le chariot avance-t-il à chaque pas du moteur ?`,type:"num",ans:x/np,tolR:0.02,unit:"mm",
          expl:`${x} mm / ${np} pas = ${U(x/np,"mm")} par pas : c'est la résolution de l'axe.`}]; }
  ],
  3:[
    /* choix d'un réducteur : vitesse maximale d'un robot */
    ()=>{ const K=[5,8,10,12,15,20,25,30,40,50];
      const o=draw(()=>{ const Nm=rnd([3000,3600,4000,4500]), D=rnd([100,125,150,200,250]), vmax=rnd([4,5,6,8,10]); return {Nm,D,vmax}; },
        o=>{ const vk=k=>o.Nm/k*Math.PI*o.D/1000*60/1000, ok=K.filter(k=>vk(k)<=o.vmax); if(!ok.length||ok[0]===K[0]||K.indexOf(ok[0])>K.length-2) return false; const k0=ok[0], kp=K[K.indexOf(k0)-1]; return far(vk(k0),o.vmax,0.04)&&far(vk(kp),o.vmax,0.04); });
      const vk=k=>o.Nm/k*Math.PI*o.D/1000*60/1000, k0=K.find(k=>vk(k)<=o.vmax), i=K.indexOf(k0), kp=K[i-1], opts=[kp,k0,K[i+1],K[i+2]].filter(x=>x!=null);
      const m=mc(`1/${k0}`,opts.filter(x=>x!==k0).map(x=>`1/${x}`));
      return {fig:f2_tra_robot({Nm:`N = ${nf(o.Nm,0)} tr/min`,rq:true,r:"r = ?",D:`D = ${o.D} mm`,v:`v max ≤ ${o.vmax} km/h`}),data:`Réducteurs disponibles : ${K.map(k=>"1/"+k).join(" · ")}`,ctx:`Robot mobile : moteur à ${nf(o.Nm,0)} tr/min, réducteur à choisir, roues de diamètre ${o.D} mm (sans glissement). Exigence : vitesse maximale au plus ${o.vmax} km/h, mais la plus élevée possible.`,
        q:"Quel réducteur du catalogue faut-il choisir ?",type:"ch",...m,
        expl:`${F("v = π·D·Nm·r")}, en km/h : v = π × ${nf(o.D/1000,3)} × ${nf(o.Nm,0)} × r × 60 / 1 000. Avec 1/${kp} : ${nf(vk(kp),2)} km/h > ${o.vmax} km/h (trop rapide). Avec ${F("1/"+k0)} : ${nf(vk(k0),2)} km/h ≤ ${o.vmax} km/h, et c'est le rapport qui donne la vitesse la plus élevée sans dépasser la limite.`}; },
    /* réducteur à trois étages : couple moteur et exigence */
    ()=>{ const o=draw(()=>{ const r1=rnd([3,3.5,4]), r2=rnd([4,4.5,5]), zr=rnd([15,17,20,25]), e1=rnd([0.9,0.95]), e2=rnd([0.9,0.95]), e3=rnd([0.6,0.65,0.7]), Cs=rnd([150,180,200,250,300]), Cn=rnd([1.2,1.5,1.6,2,2.5,3]); const R=1/(r1*r2*zr), eta=e1*e2*e3, Cm=Cs*R/eta; return {r1,r2,zr,e1,e2,e3,Cs,Cn,R,eta,Cm}; }, o=>far(o.Cm,o.Cn,0.06));
      const ok=o.Cm<=o.Cn;
      const fig=fx_trans_bloc({b:[{t:["Moteur"],v:["Cm = ?"]},{t:["Étage 1"],v:[`r1 = 1/${nf(o.r1,1)}`,`η1 = ${nf(o.e1,2)}`]},{t:["Étage 2"],v:[`r2 = 1/${nf(o.r2,1)}`,`η2 = ${nf(o.e2,2)}`]},{t:["Vis sans","fin"],v:[`1 filet, ${o.zr} dents`,`η3 = ${nf(o.e3,2)}`]},{t:["Sortie"],v:[`Cs = ${o.Cs} N·mm`]}]});
      return [{fig,ctx:"Motoréducteur d'un petit mécanisme : deux étages d'engrenages puis une roue et vis sans fin.",q:"Calcule le couple que le moteur doit fournir, en N·mm.",type:"num",ans:o.Cm,tolR:0.02,unit:"N·mm",
          expl:`r3 = 1/${o.zr}. Rapport global ${F("r = r1·r2·r3")} = ${nf(o.R,6)} ; rendement global ${F("η = η1·η2·η3")} = ${nf(o.eta,3)}. ${F("Cm = Cs·r / η")} = ${o.Cs} × ${nf(o.R,6)} / ${nf(o.eta,3)} = ${U(o.Cm,"N·mm")}.`},
        {fig,q:`Le couple nominal du moteur est ${nf(o.Cn,1)} N·mm. Le moteur convient-il ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.Cm,2)} N·mm ${ok?"≤":">"} ${nf(o.Cn,1)} N·mm : ${ok?"le moteur convient.":"le moteur ne convient pas, son couple est insuffisant."}`}]; },
    /* treuil à roue et vis sans fin irréversible */
    ()=>{ const m=rnd([50,80,100,150,200]), D=rnd([100,120,150]), Zr=rnd([30,40,50,60]), eta=rnd([0.35,0.4,0.45]), Cs=m*g*D/2000, Cm=Cs/(Zr*eta);
      const fig=fx_trans_vsf({lv:"vis : 1 filet",lr:`roue : ${Zr} dents`,tambour:true});
      return [{fig,ctx:`Treuil : charge de ${m} kg, tambour de diamètre ${D} mm solidaire de la roue. La vis (1 filet) est entraînée par le moteur ; le rendement du réducteur n'est que de ${nf(eta,2)}. Le constructeur indique que ce réducteur est irréversible. g = 9,81 m/s².`,
          q:"Quel couple le moteur doit-il fournir pour lever la charge à vitesse constante ?",type:"num",ans:Cm,tolR:0.02,unit:"N·m",
          expl:`Couple sur le tambour : ${F("Cs = m·g·D/2")} = ${nf(m*g,0)} × ${nf(D/2000,3)} = ${nf(Cs,2)} N·m. r = 1/${Zr}. ${F("Cm = Cs·r / η")} = ${nf(Cs,2)} / (${Zr} × ${nf(eta,2)}) = ${U(Cm,"N·m")}.`},
        {fig,q:"Pourquoi le constructeur accepte-t-il un rendement aussi faible ?",type:"ch",...mc("Le réducteur irréversible maintient la charge sans frein quand le moteur est arrêté",["Un faible rendement augmente la vitesse de levage","Un faible rendement diminue le couple que doit fournir le moteur","Le rendement n'a aucune importance pour un treuil"]),
          expl:"Plus de la moitié de la puissance est perdue en frottements, mais ces mêmes frottements empêchent la roue d'entraîner la vis : la charge reste suspendue, moteur arrêté, sans frein. Le faible rendement oblige au contraire le moteur à fournir plus de couple."}]; },
    /* vérin électrique à vis : couple sur la vis et choix du moteur */
    ()=>{ const o=draw(()=>{ const Fc=rnd([1000,1500,2000,2500,3000,4000]), p=rnd([4,5,6,8,10]), eta=rnd([0.3,0.35,0.4,0.85,0.9]), k=rnd([2,3,4,5]), Cmax=rnd([0.5,0.8,1,1.2,1.5,2,2.5,3]); const Cv=Fc*p/1000/(2*Math.PI*eta), Cm=Cv/k; return {Fc,p,eta,k,Cmax,Cv,Cm}; }, o=>far(o.Cm,o.Cmax,0.06)&&o.Cm>0.1&&o.Cm<5);
      const ok=o.Cm<=o.Cmax, vis=o.eta>0.8?"à billes":"trapézoïdale";
      return [{fig:f2_tra_verin({F:nf(o.Fc,0),p:o.p,eta:nf(o.eta,2),k:o.k,vis,ask:"Cv"}),ctx:`Vérin électrique : l'écrou pousse une charge avec un effort F = ${nf(o.Fc,0)} N. Vis ${vis} de pas p = ${o.p} mm et de rendement ${nf(o.eta,2)}. Le moteur entraîne la vis par une courroie de rapport 1/${o.k}, sans pertes.`,
          q:"Quel couple faut-il appliquer à la vis ?",type:"num",ans:o.Cv,tolR:0.02,unit:"N·m",
          expl:`En un tour de vis (angle 2π), l'écrou avance d'un pas : ${F("F·p = η·Cv·2π")}. Cv = F·p / (2π·η) = ${nf(o.Fc,0)} × ${nf(o.p/1000,3)} / (2π × ${nf(o.eta,2)}) = ${U(o.Cv,"N·m")}.`},
        {fig:f2_tra_verin({F:nf(o.Fc,0),p:o.p,eta:nf(o.eta,2),k:o.k,vis,ask:"Cm"}),q:`Le moteur fournit au plus ${nf(o.Cmax,1)} N·m. Convient-il ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`Couple moteur : Cm = Cv / ${o.k} = ${nf(o.Cm,3)} N·m ${ok?"≤":">"} ${nf(o.Cmax,1)} N·m : ${ok?"le moteur convient.":"le moteur ne convient pas."}`}]; },
    /* portail : vitesse puis puissance nécessaire */
    ()=>{ const o=draw(()=>{ const Nm=rnd([1400,1500,2800]), k=rnd([25,30,40,50]), d=rnd([40,50,60]), Fr=rnd([300,400,500,600,800]), eta=rnd([0.6,0.65,0.7,0.75]), Pn=rnd([80,100,120,150,180,200,250]); const v=Nm/k*2*Math.PI/60*d/2000, P=Fr*v/eta; return {Nm,k,d,Fr,eta,Pn,v,P}; }, o=>far(o.P,o.Pn,0.06));
      const ok=o.P<=o.Pn, fig=fx_trans_crem({s:1,v:1,lp:`pignon, d = ${o.d} mm`,lc:"crémaillère fixée au portail"});
      return [{fig,ctx:`Portail coulissant : moteur à ${nf(o.Nm,0)} tr/min, réducteur 1/${o.k}, pignon de diamètre primitif ${o.d} mm. Pour déplacer le portail, il faut vaincre un effort résistant de ${o.Fr} N. Rendement de la transmission : ${nf(o.eta,2)}.`,
          q:"Calcule la vitesse du portail, en m/s.",type:"num",ans:o.v,tolR:0.02,unit:"m/s",
          expl:`ω pignon = ${nf(o.Nm,0)} / ${o.k} × 2π / 60 = ${nf(o.Nm/o.k*2*Math.PI/60,3)} rad/s ; ${F("v = R·ω")} = ${nf(o.d/2000,3)} × ${nf(o.Nm/o.k*2*Math.PI/60,3)} = ${U(o.v,"m/s")}.`},
        {fig,q:`Le moteur a une puissance utile nominale de ${o.Pn} W. Suffit-elle ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`Puissance utile au portail : F·v = ${o.Fr} × ${nf(o.v,4)} = ${nf(o.Fr*o.v,1)} W. Le moteur doit fournir ${F("P = F·v / η")} = ${nf(o.P,1)} W ${ok?"≤":">"} ${o.Pn} W : ${ok?"la puissance suffit.":"la puissance est insuffisante."}`}]; },
    /* sens et rapport d'un réducteur à plusieurs étages */
    ()=>{ const ns=rnd([2,3]), Z=[]; for(let i=0;i<ns;i++){ Z.push(rnd([12,14,15,16,18])); Z.push(rnd([36,40,42,45,48])); }
      const link=[]; for(let i=0;i<2*ns-1;i++) link.push(i%2?"s":"m");
      const s0=rnd([1,-1]), so=s0*(ns%2?-1:1), N1=rnd([1500,2800,3000]); let r=1; for(let i=0;i<ns;i++) r*=Z[2*i]/Z[2*i+1];
      const fig=fx_trans_engr({Z,link,s0,q:2*ns-1,cap:ns===2?"Les roues 2 et 3 sont solidaires du même arbre.":"Roues solidaires deux à deux : 2 et 3, 4 et 5."}), n=2*ns;
      return [{fig,ctx:`La roue 1, entraînée par le moteur à ${nf(N1,0)} tr/min, tourne dans le ${SENS(s0)} (flèche).`,q:`Dans quel sens tourne la roue de sortie ${n} ?`,type:"ch",ch:["Sens horaire","Sens trigonométrique"],ok:so>0?1:0,
          expl:`Seuls les contacts entre roues engrenées inversent le sens ; deux roues solidaires du même arbre tournent dans le même sens. Il y a ${ns} contacts extérieurs : ${ns%2?"nombre impair, le sens est inversé":"nombre pair, le sens est conservé"}. La roue ${n} tourne dans le ${SENS(so)}.`},
        {fig,q:`Calcule la fréquence de rotation de la roue ${n}.`,type:"num",ans:N1*r,tolR:0.02,unit:"tr/min",
          expl:`Produit des Z menantes / produit des Z menées : ${F(ns===2?"r = (Z1·Z3) / (Z2·Z4)":"r = (Z1·Z3·Z5) / (Z2·Z4·Z6)")} = (${Z.filter((_,i)=>i%2===0).join(" × ")}) / (${Z.filter((_,i)=>i%2===1).join(" × ")}) = ${nf(r,5)}. N = ${nf(N1,0)} × ${nf(r,5)} = ${U(N1*r,"tr/min")}.`}]; },
    /* véhicule : choix du nombre de dents de la couronne */
    ()=>{ const ZR=[36,40,44,48,52,56,60,64,72];
      const o=draw(()=>({Nm:rnd([2500,3000,3500]),Zm:rnd([10,11,12,14]),D:rnd([0.4,0.45,0.5,0.55]),vl:rnd([30,35,40,45])}),
        o=>{ const vz=z=>o.Nm*o.Zm/z*Math.PI*o.D*60/1000, ok=ZR.filter(z=>vz(z)<=o.vl); if(!ok.length||ok[0]===ZR[0]||ZR.indexOf(ok[0])>ZR.length-2) return false; const z0=ok[0], zp=ZR[ZR.indexOf(z0)-1]; return far(vz(z0),o.vl,0.04)&&far(vz(zp),o.vl,0.04); });
      const vz=z=>o.Nm*o.Zm/z*Math.PI*o.D*60/1000, z0=ZR.find(z=>vz(z)<=o.vl), i=ZR.indexOf(z0), zp=ZR[i-1], Zn=o.Nm*o.Zm*Math.PI*o.D*60/(1000*o.vl);
      const m=mc(`${z0} dents`,[zp,ZR[i+1],ZR[i+2]].filter(x=>x!=null).map(x=>`${x} dents`));
      return {fig:f2_tra_moto({Zm:o.Zm,Nm:nf(o.Nm,0),D:nf(o.D,2),vl:o.vl}),data:`Couronnes disponibles (nombre de dents) : ${ZR.join(" · ")}`,ctx:`Véhicule électrique : moteur de ${nf(o.Nm,0)} tr/min au maximum, pignon moteur de ${o.Zm} dents, chaîne, couronne sur la roue motrice de diamètre ${nf(o.D,2)} m. Exigence : vitesse maximale au plus ${o.vl} km/h, la plus proche possible de cette limite.`,
        q:"Quelle couronne faut-il monter sur la roue ?",type:"ch",...m,
        expl:`${F("v = π·D·Nm·Zm / Zc")}. Pour v = ${o.vl} km/h, il faudrait Zc = π × ${nf(o.D,2)} × ${nf(o.Nm,0)} × ${o.Zm} × 60 / (1 000 × ${o.vl}) = ${nf(Zn,1)} dents. Une couronne plus grande fait aller moins vite : on prend la plus petite couronne d'au moins ${nf(Zn,1)} dents, soit ${F(z0+" dents")} (${nf(vz(z0),1)} km/h). Avec ${zp} dents, on atteindrait ${nf(vz(zp),1)} km/h, au-delà de la limite.`}; },
    /* repérer l'erreur dans une résolution */
    ()=>{ const v=rnd([0,1,2,3,4,5]); let ctx, st, bad, why, fig;
      if(v===0){ const Z1=rnd([15,18,20]), Z2=rnd([45,54,60]), N1=rnd([1200,1500]);
        ctx=`Vitesse de la roue menée : pignon moteur de ${Z1} dents à ${nf(N1,0)} tr/min, roue menée de ${Z2} dents.`;
        st=[`Rapport de transmission : r = Z2 / Z1 = ${nf(Z2/Z1,2)}`,`N2 = N1 × r = ${nf(N1*Z2/Z1,0)} tr/min`,"La roue menée tourne donc plus vite que le pignon."]; bad=0;
        why=`r = Z_menante / Z_menée = ${Z1} / ${Z2} : N2 = ${nf(N1*Z1/Z2,0)} tr/min. La grande roue tourne moins vite.`;
        fig=fx_trans_engr({Z:[Z1,Z2],labs:[`N1 = ${nf(N1,0)} tr/min`,"N2 = ?"]}); }
      else if(v===1){ const Cs=rnd([40,60,80]), k=rnd([20,25]), eta=rnd([0.8,0.75]);
        ctx=`Couple moteur nécessaire pour obtenir ${Cs} N·m en sortie d'un réducteur de rapport 1/${k} et de rendement ${nf(eta,2)}.`;
        st=[`Sans pertes : Cm = Cs / ${k} = ${nf(Cs/k,2)} N·m`,`Avec les pertes : Cm = ${nf(Cs/k,2)} × ${nf(eta,2)} = ${nf(Cs/k*eta,2)} N·m`,`Le moteur doit fournir ${nf(Cs/k*eta,2)} N·m.`]; bad=1;
        why=`Les pertes obligent le moteur à fournir plus, pas moins : Cm = ${nf(Cs/k,2)} / ${nf(eta,2)} = ${nf(Cs/k/eta,2)} N·m.`;
        fig=f2_tra_motored({g:[{t:`r = 1/${k}`},{t:`η = ${nf(eta,2)}`}],e:[{t:"Cm = ?",c:"v-lab c"}],s:[{t:`Cs = ${Cs} N·m`}],qe:1}); }
      else if(v===2){ const D=rnd([200,250]), N=rnd([120,150]), w=N*2*Math.PI/60;
        ctx=`Vitesse d'un robot : roues de diamètre ${D} mm tournant à ${N} tr/min, sans glissement.`;
        st=[`ω = ${N} × 2π / 60 = ${nf(w,2)} rad/s`,`v = D·ω = ${nf(D/1000,2)} × ${nf(w,2)} = ${nf(D/1000*w,2)} m/s`,`Le robot roule à ${nf(D/1000*w*3.6,1)} km/h.`]; bad=1;
        why=`v = R·ω avec R = D/2 = ${nf(D/2000,3)} m : v = ${nf(D/2000*w,2)} m/s.`;
        fig=f2_tra_robot({D:`D = ${D} mm`,Nr:`N = ${N} tr/min`,v:"v = ?",vq:1}); }
      else if(v===3){ const Nm=rnd([3000,3600]), k=rnd([20,30]), R=rnd([0.1,0.12]);
        ctx=`Vitesse d'un robot : moteur à ${nf(Nm,0)} tr/min, réducteur 1/${k}, roues de rayon ${nf(R,2)} m.`;
        st=[`Roue : N = ${nf(Nm,0)} / ${k} = ${nf(Nm/k,0)} tr/min`,`v = R·ω = ${nf(R,2)} × ${nf(Nm/k,0)} = ${nf(R*Nm/k,1)} m/s`,`Le robot roule à ${nf(R*Nm/k,1)} m/s.`]; bad=1;
        why=`ω doit être en rad/s : ω = ${nf(Nm/k,0)} × 2π / 60 = ${nf(Nm/k*2*Math.PI/60,2)} rad/s, d'où v = ${nf(R*Nm/k*2*Math.PI/60,2)} m/s.`;
        fig=f2_tra_robot({Nm:`N = ${nf(Nm,0)} tr/min`,r:`r = 1/${k}`,R:`R = ${nf(R,2)} m`,v:"v = ?",vq:1}); }
      else if(v===4){ const p=rnd([4,5]), N=rnd([1200,1500]);
        ctx=`Vitesse d'un chariot entraîné par une vis de pas ${p} mm tournant à ${nf(N,0)} tr/min.`;
        st=[`N = ${nf(N,0)} tr/min`,`v = p·N = ${p} × ${nf(N,0)} = ${nf(p*N,0)} mm/s`,`v = ${nf(p*N/1000,1)} m/s`]; bad=1;
        why=`Avec N en tr/min, p·N donne des mm/min : ${nf(p*N,0)} mm/min = ${nf(p*N/60,0)} mm/s.`;
        fig=f2_tra_plus(fx_trans_vis({lab:`vis : pas p = ${p} mm`}),T(12,118,`N = ${nf(N,0)} tr/min`,"v-lab a s")); }
      else { const Zr=rnd([40,50]), N=rnd([1400,1500]);
        ctx=`Vitesse de la roue d'un réducteur à roue et vis sans fin : vis à 1 filet tournant à ${nf(N,0)} tr/min, roue de ${Zr} dents.`;
        st=[`Rapport : r = Zroue / Zvis = ${Zr}`,`Nroue = ${nf(N,0)} × ${Zr} = ${nf(N*Zr,0)} tr/min`,"C'est une très forte multiplication de vitesse."]; bad=0;
        why=`r = Zvis / Zroue = 1/${Zr} : Nroue = ${nf(N/Zr,1)} tr/min. Une roue et vis sans fin est un fort réducteur.`;
        fig=f2_tra_plus(fx_trans_vsf({lv:"vis : 1 filet",lr:`roue : ${Zr} dents`}),T(12,84,`N = ${nf(N,0)} tr/min`,"v-lab a s")); }
      return {fig,ctx,data:`<ol style="margin:0;padding-left:1.4em">${st.map(x=>`<li>${x}</li>`).join("")}</ol>`,q:"Un élève a rédigé ce calcul. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
    /* résolution d'un axe : codeur, réducteur, vis */
    ()=>{ const o=draw(()=>{ const ni=rnd([100,200,256,500,512,1000]), c4=Math.random()<0.5, k=rnd([5,10,20,25,50]), p=rnd([2,4,5,10]), prec=rnd([0.5,1,2,5,10,20]); const dx=1000*p/(k*ni*(c4?4:1)); return {ni,c4,k,p,prec,dx}; }, o=>far(o.dx,o.prec,0.08)&&o.dx>0.05);
      const ok=o.dx<=o.prec, nc=o.ni*(o.c4?4:1), ncs=nf(nc,0);
      return [{fig:f2_tra_codeur({ni:o.ni,k:o.k,p:o.p}),ctx:`Axe de positionnement : un codeur de ${nf(o.ni,0)} points par tour est monté sur l'arbre moteur${o.c4?" ; le compteur compte les 4 fronts des deux voies, soit "+ncs+" incréments par tour":" ; le compteur compte un incrément par point"}. Réducteur 1/${o.k}, puis vis de pas ${o.p} mm.`,
          q:"Quel est le plus petit déplacement de la table mesurable par ce codeur, en µm ?",type:"num",ans:o.dx,tolR:0.02,unit:"µm",
          expl:`Un incrément = 1/${ncs} tour moteur = 1/(${ncs} × ${o.k}) tour de vis. ${F("Δx = p / (k·n)")} = ${o.p} mm / (${o.k} × ${ncs}) = ${nf(o.dx/1000,6)} mm = ${U(o.dx,"µm")}.`},
        {q:`Exigence : mesurer la position de la table à ${nf(o.prec,1)} µm près. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
          expl:`${nf(o.dx,2)} µm ${ok?"≤":">"} ${nf(o.prec,1)} µm : ${ok?"la résolution est suffisante.":"la résolution est insuffisante (il faudrait plus de points, un plus grand rapport de réduction ou un pas plus petit)."}`}]; },
    /* puissance transmise et couple de sortie */
    ()=>{ const Ce=rnd([0.5,0.8,1,1.5,2]), Ne=rnd([1500,2800,3000]), k=rnd([10,15,20,25]), eta=rnd([0.8,0.85,0.9]), we=Ne*2*Math.PI/60, Pe=Ce*we, Ps=eta*Pe, ws=we/k, Cs=Ps/ws;
      const fg=(t,q)=>f2_tra_motored({g:[{t:`r = 1/${k}`},{t:`η = ${nf(eta,2)}`}],e:[{t:`Ce = ${nf(Ce,1)} N·m`},{t:`Ne = ${nf(Ne,0)} tr/min`}],s:[{t,c:"v-lab c"}],qs:q});
      return [{fig:fg("Ps = ?",0),ctx:`Moteur : couple ${nf(Ce,1)} N·m à ${nf(Ne,0)} tr/min. Réducteur de rapport 1/${k} et de rendement ${nf(eta,2)}.`,
          q:"Calcule la puissance disponible sur l'arbre de sortie du réducteur.",type:"num",ans:Ps,tolR:0.02,unit:"W",
          expl:`ωe = ${nf(Ne,0)} × 2π / 60 = ${nf(we,1)} rad/s ; ${F("Pe = Ce·ωe")} = ${nf(Pe,1)} W ; ${F("Ps = η·Pe")} = ${U(Ps,"W")}.`},
        {fig:fg("Cs = ?",1),q:"Déduis-en le couple de sortie à partir de la puissance et de la vitesse de sortie.",type:"num",ans:Cs,tolR:0.02,unit:"N·m",
          expl:`ωs = ωe / ${k} = ${nf(ws,2)} rad/s. ${F("Cs = Ps / ωs")} = ${nf(Ps,1)} / ${nf(ws,2)} = ${U(Cs,"N·m")}. On retrouve Cs = η·Ce / r = ${nf(eta,2)} × ${nf(Ce,1)} × ${k}.`}]; },
    /* nombre de dents d'une roue pour obtenir une vitesse de sortie */
    ()=>{ const o=draw(()=>({Z1:rnd([12,14,15,16,18,20]),Z2:rnd([36,40,45,48,50,54,60]),Z3:rnd([12,14,15,16,18,20]),Z4:rnd([40,42,45,48,50,54,56,60,63,64,70,72]),Nm:rnd([1400,1500,2800,3000])}),
        o=>{ const Ns=o.Nm*o.Z1*o.Z3/(o.Z2*o.Z4); return Math.abs(Ns*10-Math.round(Ns*10))<1e-9&&Ns>=5; });
      const Ns=o.Nm*o.Z1*o.Z3/(o.Z2*o.Z4);
      return [{fig:fx_trans_engr({Z:[o.Z1,o.Z2,o.Z3,50],zlab:[null,null,null,"?"],link:["m","s","m"],mot:1,out:1,cap:"Les roues 2 et 3 sont solidaires du même arbre."}),ctx:`Réducteur à deux étages : moteur à ${nf(o.Nm,0)} tr/min ; Z1 = ${o.Z1}, Z2 = ${o.Z2}, Z3 = ${o.Z3}. On veut une sortie à ${nf(Ns,1)} tr/min.`,
          q:"Combien de dents faut-il donner à la roue de sortie 4 ?",type:"num",ans:o.Z4,tolA:0,unit:"dents",
          expl:`r = ${nf(Ns,1)} / ${nf(o.Nm,0)} et ${F("r = (Z1·Z3) / (Z2·Z4)")}, donc Z4 = Z1·Z3·Nm / (Z2·Ns) = ${o.Z1} × ${o.Z3} × ${nf(o.Nm,0)} / (${o.Z2} × ${nf(Ns,1)}) = ${U(o.Z4,"dents")}.`},
        {q:"L'arbre de sortie tourne-t-il dans le même sens que le moteur ?",type:"ch",ch:["Oui : deux contacts extérieurs, le sens est inversé deux fois","Non : la sortie tourne en sens inverse du moteur"],ok:0,
          expl:"Chaque contact extérieur inverse le sens ; les roues 2 et 3, solidaires, tournent ensemble. Deux contacts : le sens est inversé deux fois, la sortie tourne dans le même sens que le moteur."}]; },
    /* remplacement d'une roue et vis sans fin par un train d'engrenages */
    ()=>{ const Cm1=rnd([0.4,0.5,0.6,0.8,1.2]), e1=rnd([0.4,0.45,0.5]), e2=rnd([0.85,0.9,0.95]), Cm2=Cm1*e1/e2;
      const ctx=`Store motorisé : le réducteur à roue et vis sans fin (rendement ${nf(e1,2)}, irréversible) demande au moteur ${nf(Cm1,2)} N·m pour enrouler la toile. Le bureau d'études propose un train d'engrenages droits de même rapport, de rendement ${nf(e2,2)}.`;
      return [{fig:f2_tra_store({e1:nf(e1,2),Cm1:nf(Cm1,2),e2:nf(e2,2)}),ctx,q:"Quel couple moteur faudrait-il avec le train d'engrenages, pour le même couple de sortie ?",type:"num",ans:Cm2,tolR:0.02,unit:"N·m",
          expl:`À rapport et couple de sortie identiques, ${F("Cm = Cs·r / η")} est inversement proportionnel à η : Cm2 = ${nf(Cm1,2)} × ${nf(e1,2)} / ${nf(e2,2)} = ${U(Cm2,"N·m")}.`},
        {ctx,q:"Quel inconvénient ce changement introduit-il ?",type:"ch",...mc("Le train d'engrenages est réversible : il faut ajouter un frein pour que la toile ne se déroule pas",["Le moteur doit fournir un couple plus grand","La toile s'enroule moins vite","Le rapport de réduction change"]),
          expl:"Un train d'engrenages droits au bon rendement est réversible : moteur arrêté, le poids ou le vent pourraient faire tourner la toile et le moteur. Il faut donc un frein, alors que la roue et vis sans fin était irréversible. En contrepartie, le couple moteur diminue."}]; }
  ]
};

/* ======================================================================
   TRANSMETTEURS, RAPPORTS DE RÉDUCTION · v2 (novembre 2026)
   Questions calquées sur l'écrit du bac : les données se relèvent dans des documents numérotés (chaîne de puissance,
   extrait du diagramme des exigences, caractéristiques du constructeur, schéma du mécanisme) ; verbes de l'épreuve
   (relever, déterminer, montrer que, en déduire, conclure) ; au niveau 3, une mini-étude de quatre questions enchaînées
   qui finit par une conclusion sur une exigence. Chaque question porte sa correction détaillée (voir docs v2).
   Convention de la classe : r = N sortie / N entrée (réducteur : r < 1) ; Cs = η·Ce / r.
   ====================================================================== */
const sb=(b,i)=>`${b}<sub>${i}</sub>`;
const R1=k=>`r = ${FRAC("1",k)}`;
const TPI=2*Math.PI;
const trou=(ok,wrong,m)=>{ const o=shuffle([...new Set([ok,...wrong])]); return {o,ok:o.indexOf(ok),m}; };   /* élément à choisir dans une phrase à compléter */
const cmp=(a,b)=>a<=b?"inférieur":"supérieur";
const SYSR=[{n:"robot de livraison",a:"Le robot",le:"du robot"},{n:"chariot autonome d'entrepôt",a:"Le chariot",le:"du chariot"},{n:"robot tondeuse",a:"Le robot",le:"du robot"},{n:"fauteuil de plage motorisé",a:"Le fauteuil",le:"du fauteuil"}];
const LCH=[["U","I"],[sb("C","m"),sb("ω","m")],[sb("C","r"),sb("ω","r")],["F","V"]];

const V2N1=[
  /* g0 · fréquence de rotation en sortie d'un réducteur, lue dans la chaîne de puissance */
  ()=>{ const s=rnd([{n:"d'un convoyeur à bande",e:"Tambour du tapis",le:"Diamètre 120 mm"},{n:"d'un store de terrasse",e:"Tube d'enroulement",le:"Diamètre 60 mm"},{n:"d'un mélangeur de peinture",e:"Pale du mélangeur",le:"Diamètre 200 mm"},{n:"d'une barrière de parking",e:"Lisse de la barrière",le:"Longueur 3 m"}]);
    const Nm=rnd([1400,1500,2800,3000]), k=rnd([10,20,25,40,50]), eta=rnd([0.8,0.85,0.9]), P=rnd([90,120,180,250]), Ns=Nm/k;
    return {fig:DOC(1,`chaîne de puissance ${s.n}`,d2Chaine({blocs:[{t:"Moteur",l:[`${P} W`,`${nf(Nm,0)} tr/min`]},{t:"Réducteur",l:[R1(k),`Rendement ${nf(eta)}`]},{t:s.e,l:[s.le]}],liens:[["U","I"],[sb("C","m"),sb("N","m")],[sb("C","s"),sb("N","s")],null]})),
      q:`À l'aide de la figure 1, détermine la fréquence de rotation ${sb("N","s")} de l'arbre de sortie du réducteur.`,type:"num",ans:Ns,tolR:0.01,unit:"tr/min",
      don:`moteur ${Nm} tr/min, ${P} W ; r = 1/${k} ; rendement ${nf(eta)}`,
      expl:`${F("N<sub>s</sub> = r·N<sub>m</sub>")} = ${FRAC(nf(Nm,0),k)} = ${U(Ns,"tr/min")}.`,
      lire:`Bloc « Moteur » : ${nf(Nm,0)} tr/min. Bloc « Réducteur » : ${R1(k)}. La puissance, le rendement et les dimensions ne servent pas ici.`,
      met:[`Le rapport de transmission relie les vitesses : ${F(`r = ${FRAC("N<sub>s</sub>","N<sub>m</sub>")}`)}, donc ${F("N<sub>s</sub> = r·N<sub>m</sub>")}.`,
        `${F(`N<sub>s</sub> = ${FRAC(nf(Nm,0),k)} = ${S3(Ns)} tr/min`)}.`,
        `Contrôle : c'est un réducteur (r < 1), la sortie tourne bien moins vite que le moteur.`],
      piege:`Multiplier par le rendement. Le rendement ne change pas la vitesse : il réduit le couple et la puissance transmis.`,
      ret:`${F(`r = ${FRAC("N sortie","N entrée")}`)} ; réducteur : r < 1.`,
      diag:[{v:Nm*k,m:`tu as multiplié par ${k}. Un réducteur de rapport ${R1(k)} divise la vitesse par ${k}.`},{v:Ns*eta,m:`tu as multiplié par le rendement. Il agit sur le couple et la puissance, pas sur la vitesse.`}]}; },

  /* g1 · rapport de transmission d'un engrenage, à partir des nombres de dents */
  ()=>{ const Z1=rnd([12,15,16,18,20]), Z2=rnd([36,40,45,48,60,72]), r=Z1/Z2;
    return {fig:DOC(1,"engrenage d'un réducteur (la roue 1 est sur l'arbre du moteur)",fx_trans_engr({Z:[Z1,Z2],labs:["arbre moteur","arbre de sortie"]})),
      q:`À partir de la figure 1, détermine le rapport de transmission ${F(`r = ${FRAC("N<sub>2</sub>","N<sub>1</sub>")}`)} de cet engrenage. Donne sa valeur décimale.`,
      type:"num",ans:r,tolA:0.004,unit:"",don:`Z1 = ${Z1} ; Z2 = ${Z2}`,
      expl:`${F(`r = ${FRAC("Z<sub>1</sub>","Z<sub>2</sub>")}`)} = ${FRAC(Z1,Z2)} = ${U(r,"")}.`,
      lire:`Sous chaque roue de la figure 1 : ${F(`Z<sub>1</sub> = ${Z1}`)} dents (roue menante, côté moteur) et ${F(`Z<sub>2</sub> = ${Z2}`)} dents (roue menée).`,
      met:[`Pour un engrenage : ${F(`r = ${FRAC("N<sub>2</sub>","N<sub>1</sub>")} = ${FRAC("Z<sub>1</sub>","Z<sub>2</sub>")}`)} (dents de la roue menante sur dents de la roue menée).`,
        `${F(`r = ${FRAC(Z1,Z2)} = ${S3(r)}`)}.`,
        `Contrôle : la petite roue entraîne la grande, la sortie tourne donc moins vite : r < 1.`],
      piege:`Inverser le rapport. La roue qui a le plus de dents est celle qui tourne le moins vite.`,
      ret:`${F(`r = ${FRAC("N sortie","N entrée")} = ${FRAC("Z menante","Z menée")}`)}.`,
      diag:[{v:Z2/Z1,m:`tu as calculé ${FRAC("Z<sub>2</sub>","Z<sub>1</sub>")} : c'est le rapport inversé. La roue 2, plus grande, tourne moins vite que la roue 1.`}]}; },

  /* g2 · vitesse angulaire des roues à la vitesse maximale : exigence + chaîne de puissance */
  ()=>{ const s=rnd(SYSR), V=rnd([0.8,1,1.2,1.5,1.8,2]), D=rnd([16,20,24,25,30,40]), k=rnd([15,20,30]), w=V/(D/200);
    return {fig:DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Vitesse de déplacement",txt:`${s.a} doit se déplacer à ${nf(V)} m/s au maximum.`},{id:"1.2",nom:"Autonomie",txt:`${s.a} doit fonctionner ${rnd([2,3,4])} h sans recharge.`}]}))+
        DOC(2,"chaîne de puissance d'une roue motrice",d2Chaine({blocs:[{t:"Moteur",l:[`${rnd([24,36])} V`]},{t:"Réducteur",l:[R1(k)]},{t:"Roue motrice",l:[`Diamètre ${D} cm`]}],liens:LCH})),
      q:`À l'aide des figures 1 et 2, détermine la vitesse angulaire ${sb("ω","r")} des roues lorsque le ${s.n} roule à sa vitesse maximale. Les roues roulent sans glisser.`,
      nom:sb("ω","r"),type:"num",ans:w,tolR:0.01,unit:"rad/s",don:`V max = ${nf(V)} m/s ; diamètre de roue ${D} cm ; r = 1/${k}`,
      expl:`${F(`ω<sub>r</sub> = ${FRAC("V","R")}`)} = ${FRAC(nf(V),nf(D/200,3))} = ${U(w,"rad/s")}.`,
      lire:`Figure 1, exigence 1.1 : ${F(`V = ${nf(V)} m/s`)}. Figure 2, bloc « Roue motrice » : diamètre ${D} cm, donc ${F(`R = ${nf(D/200,3)} m`)}. Le rapport du réducteur ne sert pas : on demande la vitesse de la roue.`,
      met:[`Roulement sans glissement : ${F("V = R·ω<sub>r</sub>")}, donc ${F(`ω<sub>r</sub> = ${FRAC("V","R")}`)}.`,
        `Rayon en mètres : ${F(`R = ${FRAC(`${D} cm`,"2")} = ${nf(D/200,3)} m`)}.`,
        `${F(`ω<sub>r</sub> = ${FRAC(nf(V),nf(D/200,3))} = ${S3(w)} rad/s`)}.`],
      piege:`Prendre le diamètre à la place du rayon, ou laisser le rayon en centimètres.`,
      ret:`${F("V = R·ω")}, avec V en m/s, R en m et ω en rad/s.`,
      diag:[{v:V/(D/100),m:`tu as divisé par le diamètre. Dans V = R·ω, R est le rayon : la moitié du diamètre.`},{v:V/(D/2),m:`tu as laissé le rayon en centimètres. Convertis-le en mètres avant de diviser.`},{v:V*(D/200),m:`tu as multiplié la vitesse par le rayon. De V = R·ω, on tire ω = V sur R.`},{v:w*k,m:`tu as calculé la vitesse angulaire du moteur. La question porte sur la roue, après le réducteur.`}]}; },

  /* g3 · poulies-courroie en multiplicateur : angle de l'axe du codeur */
  ()=>{ const m=rnd([3,4,5,6,8]), a=rnd([30,45,60,90,120]), n=rnd([100,200,360,500]), b=a*m;
    const s=rnd([{t:"du volant d'un bateau",v:"Volant",q:"Le barreur tourne le volant"},{t:"de la manette d'une grue",v:"Manette",q:"L'opérateur tourne la manette"},{t:"du guidon d'un simulateur de vélo",v:"Guidon",q:"Le cycliste tourne le guidon"}]);
    return {fig:DOC(1,`chaîne d'acquisition de l'angle ${s.t}`,d2Chaine({blocs:[{t:s.v,l:["angle α"]},{t:"Poulies-courroie",l:[`r = ${m}`,"multiplicateur"]},{t:"Codeur incrémental",l:[`${n} impulsions par tour`]}],liens:[false,["","α"],["","β"],null]})),
      q:`${s.q} d'un angle α = ${a}°. À l'aide de la figure 1, détermine l'angle β dont tourne l'axe du codeur.`,
      type:"num",ans:b,tolA:0.5,unit:"°",don:`poulies-courroie r = ${m} (multiplicateur) ; codeur ${n} impulsions/tour`,
      expl:`${F("β = r·α")} = ${m} × ${a} = ${U(b,"°")}.`,
      lire:`Bloc « Poulies-courroie » : ${F(`r = ${m}`)}, un multiplicateur. Le nombre d'impulsions par tour du codeur ne sert pas ici.`,
      met:[`Les angles parcourus sont dans le même rapport que les vitesses : ${F(`r = ${FRAC("β","α")}`)}, donc ${F("β = r·α")}.`,
        `${F(`β = ${m} × ${a} = ${S3(b)}°`)}.`,
        `Contrôle : r > 1, c'est un multiplicateur : l'axe du codeur tourne plus que l'entrée. On multiplie ainsi le nombre d'impulsions, donc la précision de la mesure.`],
      piege:`Diviser par r comme pour un réducteur. Ici r > 1 : la sortie tourne plus que l'entrée.`,
      ret:`${F(`r = ${FRAC("angle de sortie","angle d'entrée")}`)} ; multiplicateur : r > 1.`,
      diag:[{v:a/m,m:`tu as divisé par ${m}. Ici r = ${m} est plus grand que 1 : c'est un multiplicateur, l'axe du codeur tourne ${m} fois plus que l'entrée.`}]}; },

  /* g4 · relever la bonne caractéristique dans la fiche du constructeur */
  ()=>{ const U0=rnd([12,24,36,48]), Pn=rnd([60,90,120,200]), Nn=rnd([2400,2800,3000,3600]);
    const Cn=Number((Pn/(TPI*Nn/60)).toPrecision(3)), Cd=Number((Cn*rnd([3,4,5])).toPrecision(2)), N0=Math.round(Nn*rnd([1.12,1.15,1.2])/10)*10, In=Number((Pn/(U0*0.8)).toPrecision(2));
    const c=rnd([{q:"le couple que ce moteur peut fournir en permanence",a:Cn,u:"N·m",l:"Couple nominal",w:"« Nominal » désigne le fonctionnement prévu en permanence, sans échauffement excessif.",
        d:[{v:Cd,m:`tu as relevé le couple de démarrage. Le moteur ne le fournit que pendant un court instant : en permanence, il surchaufferait.`}]},
      {q:"la fréquence de rotation du moteur lorsqu'il n'entraîne aucune charge",a:N0,u:"tr/min",l:"Fréquence de rotation à vide",w:"« À vide » signifie sans charge sur l'arbre : le moteur tourne alors à sa vitesse la plus élevée.",
        d:[{v:Nn,m:`tu as relevé la fréquence de rotation nominale : c'est celle du moteur en charge, quand il fournit son couple nominal.`}]},
      {q:"la fréquence de rotation du moteur lorsqu'il fournit son couple nominal",a:Nn,u:"tr/min",l:"Fréquence de rotation nominale",w:"En charge, le moteur ralentit : sa fréquence de rotation nominale est plus faible que sa fréquence à vide.",
        d:[{v:N0,m:`tu as relevé la fréquence de rotation à vide : c'est celle du moteur sans charge. En charge, il tourne moins vite.`}]}]);
    return {fig:DOC(1,"caractéristiques du moteur données par le constructeur",d2Fiche({lignes:[["Tension nominale",`${U0} V`],["Puissance utile nominale",`${Pn} W`],["Fréquence de rotation à vide",`${nf(N0,0)} tr/min`],["Fréquence de rotation nominale",`${nf(Nn,0)} tr/min`],["Couple nominal",`${nf(Cn,3)} N·m`],["Couple de démarrage",`${nf(Cd,2)} N·m`],["Courant nominal",`${nf(In,1)} A`]]})),
      q:`Relève, dans la figure 1, ${c.q}.`,type:"num",ans:c.a,tolR:0.004,unit:c.u,
      don:`à vide ${N0} tr/min ; nominale ${Nn} tr/min ; couple nominal ${nf(Cn,3)} N·m ; couple de démarrage ${nf(Cd,2)} N·m`,
      expl:`Ligne « ${c.l} » : ${U(c.a,c.u)}.`,
      lire:`Figure 1, ligne « ${c.l} ».`,
      met:[`Repère les mots de la question : ${c.w}`,`On lit donc la ligne « ${c.l} » : ${F(`${S3(c.a)} ${c.u}`)}.`],
      piege:`Relever la première valeur qui a la bonne unité. Un tableau du constructeur donne plusieurs couples et plusieurs vitesses : c'est le mot « nominal », « à vide » ou « démarrage » qui dit laquelle prendre.`,
      ret:`Nominal : fonctionnement prévu en permanence. À vide : sans charge. Démarrage : vitesse nulle, pendant un court instant.`,
      diag:c.d}; },

  /* g5 · réducteur ou multiplicateur ? réponse justifiée */
  ()=>{ const mult=Math.random()<0.4, k=rnd([4,5,8,10,20,30]);
    const s=mult?rnd([{t:"d'une éolienne",b:[{t:"Pales",l:[`${rnd([15,20,30])} tr/min`]},{t:"Transmetteur",l:[`r = ${k}`]},{t:"Génératrice",l:[]}]},{t:"d'une génératrice à manivelle",b:[{t:"Manivelle",l:[`${rnd([40,60])} tr/min`]},{t:"Transmetteur",l:[`r = ${k}`]},{t:"Génératrice",l:[]}]}])
      :rnd([{t:"d'un portail automatique",b:[{t:"Moteur",l:["1 400 tr/min"]},{t:"Transmetteur",l:[R1(k)]},{t:"Vantail",l:[]}]},{t:"d'un treuil de bateau",b:[{t:"Moteur",l:["3 000 tr/min"]},{t:"Transmetteur",l:[R1(k)]},{t:"Tambour",l:[]}]}]);
    const ok=mult?"Un multiplicateur : r > 1, l'arbre de sortie tourne plus vite que l'arbre d'entrée, avec un couple plus petit."
      :"Un réducteur : r < 1, l'arbre de sortie tourne moins vite que l'arbre d'entrée, avec un couple plus grand.";
    const w=mult?[["Un multiplicateur : r > 1, l'arbre de sortie tourne plus vite, avec un couple plus grand.","la vitesse augmente, donc le couple diminue : la puissance P = C·ω ne peut pas augmenter dans un transmetteur."],
        ["Un réducteur : r > 1, l'arbre de sortie tourne moins vite que l'arbre d'entrée.","r est le rapport de la vitesse de sortie sur la vitesse d'entrée. S'il est plus grand que 1, la sortie tourne plus vite."],
        ["Un réducteur : il réduit le couple.","on nomme le transmetteur d'après ce qu'il fait à la vitesse, pas au couple. Ici la vitesse augmente : c'est un multiplicateur."]]
      :[["Un réducteur : r < 1, l'arbre de sortie tourne moins vite, avec un couple plus petit.","la vitesse diminue, donc le couple augmente (aux pertes près) : la puissance P = C·ω se conserve presque."],
        ["Un multiplicateur : r < 1, l'arbre de sortie tourne plus vite que l'arbre d'entrée.","r est le rapport de la vitesse de sortie sur la vitesse d'entrée. S'il est plus petit que 1, la sortie tourne moins vite."],
        ["Un multiplicateur : il multiplie le couple.","on nomme le transmetteur d'après ce qu'il fait à la vitesse, pas au couple. Ici la vitesse diminue : c'est un réducteur."]];
    return {fig:DOC(1,`chaîne de puissance ${s.t}`,d2Chaine({blocs:s.b,liens:[null,[sb("C","e"),sb("N","e")],[sb("C","s"),sb("N","s")],null]})),
      q:`Le transmetteur de la figure 1 est-il un réducteur ou un multiplicateur de vitesse ? Choisis la réponse justifiée.`,type:"ch",...mcw(ok,w),
      don:mult?`r = ${k}`:`r = 1/${k}`,
      expl:mult?`r = ${k} > 1 : la sortie tourne plus vite que l'entrée, c'est un multiplicateur ; le couple diminue dans le même rapport (aux pertes près).`:`r = 1/${k} < 1 : la sortie tourne moins vite que l'entrée, c'est un réducteur ; le couple augmente dans le rapport inverse (aux pertes près).`,
      lire:`Bloc « Transmetteur » : ${mult?F(`r = ${k}`):R1(k)}.`,
      met:[`${F(`r = ${FRAC("N<sub>s</sub>","N<sub>e</sub>")}`)}. Ici ${mult?`r = ${k}, plus grand que 1 : la sortie tourne ${k} fois plus vite`:`${R1(k)}, plus petit que 1 : la sortie tourne ${k} fois moins vite`}.`,
        `C'est donc un ${mult?"multiplicateur":"réducteur"} de vitesse.`,
        `La puissance se conserve aux pertes près (${F("P = C·ω")}) : si la vitesse ${mult?"augmente, le couple diminue":"diminue, le couple augmente"}.`],
      piege:`Croire qu'un transmetteur peut augmenter à la fois la vitesse et le couple : il faudrait créer de la puissance.`,
      ret:`r < 1 : réducteur (moins de vitesse, plus de couple). r > 1 : multiplicateur (plus de vitesse, moins de couple).`}; }
  ,
  /* g6 · reconnaître une conclusion complète : valeur trouvée, valeur exigée, comparaison, réponse */
  ()=>{ const c=rnd([{d:"du diagramme des exigences d'un portail coulissant",nom:"Durée d'ouverture",ex:x=>`Le portail doit s'ouvrir complètement en moins de ${x} s.`,g:"Durée d'ouverture calculée",u:"s",L:[15,20,25,30],ph:v=>`Le portail s'ouvre en ${v} s`,lim:x=>`aux ${x} s exigées`},
      {d:"du diagramme des exigences d'un store de terrasse",nom:"Durée de déploiement",ex:x=>`Le store doit se déployer complètement en moins de ${x} s.`,g:"Durée de déploiement calculée",u:"s",L:[20,30,40,45],ph:v=>`Le store se déploie en ${v} s`,lim:x=>`aux ${x} s exigées`},
      {d:"du diagramme des exigences d'un chariot autonome",nom:"Sécurité",ex:x=>`Le chariot ne doit pas dépasser ${x} km/h.`,g:"Vitesse maximale calculée",u:"km/h",L:[4,5,6,8],ph:v=>`Le chariot roule au plus à ${v} km/h`,lim:x=>`à la limite de ${x} km/h`}]);
    const X=rnd(c.L), oui=Math.random()<.5, val=Number((X*(oui?rnd([.72,.8,.86]):rnd([1.14,1.22,1.3]))).toPrecision(3)), v=nf(val,3);
    const sat=o=>o?"est satisfaite":"n'est pas satisfaite", mot=oui?"inférieur":"supérieur";
    const ok=`« ${c.ph(v)}. C'est ${mot} ${c.lim(X)} : l'exigence 1.1 ${sat(oui)}. »`;
    return {fig:DOC(1,`extrait ${c.d}`,d2Exig({reqs:[{id:"1.1",nom:c.nom,txt:c.ex(X)}]}))+DOC(2,"résultat de l'étude",d2Fiche({lignes:[[c.g,`${v} ${c.u}`]]})),
      q:`Quatre élèves concluent sur l'exigence 1.1. Quelle copie donne une conclusion complète et juste ?`,type:"ch",
      ...mcw(ok,[[`« L'exigence 1.1 ${sat(oui)}. »`,`la réponse est juste, mais aucune valeur ne la justifie. À l'écrit, une conclusion sans nombres ne rapporte pas tous les points.`],
        [`« ${c.ph(v)} et l'exigence 1.1 fixe la limite à ${X} ${c.u}. »`,`les deux valeurs sont citées, mais la copie ne les compare pas et ne dit pas si l'exigence est satisfaite.`],
        [`« ${c.ph(v)}. C'est ${mot} ${c.lim(X)} : l'exigence 1.1 ${sat(!oui)}. »`,`la comparaison est juste, mais la réponse la contredit : ${v} ${c.u} ${oui?"reste sous":"dépasse"} la limite de ${X} ${c.u}.`]]),
      don:`exigence 1.1 : ${X} ${c.u} au plus ; valeur calculée ${v} ${c.u}`,
      expl:`${v} ${c.u} est ${mot} à ${X} ${c.u} : l'exigence 1.1 ${sat(oui)}. La bonne copie donne les deux valeurs, les compare et répond.`,
      lire:`Figure 1, exigence 1.1 : ${X} ${c.u} au plus. Figure 2 : valeur calculée, ${v} ${c.u}.`,
      met:[`Une conclusion complète tient en quatre éléments : la valeur trouvée, la valeur exigée, la comparaison, la réponse.`,
        `Ici : ${v} ${c.u} (trouvé), ${X} ${c.u} (exigé), ${v} est ${mot} à ${X}, donc l'exigence 1.1 ${sat(oui)}.`,
        `La copie complète est la seule qui contient ces quatre éléments sans se contredire.`],
      piege:`Écrire seulement « l'exigence est satisfaite ». Le correcteur attend les deux valeurs et la comparaison.`,
      ret:`Conclure = la valeur trouvée, la valeur exigée, la comparaison, la réponse.`}; }
];

const V2N2=[
  /* g0 · du moteur à la vitesse du véhicule : vitesse angulaire de la roue, vitesse en km/h, puis conclusion à compléter */
  ()=>{ const o=draw(()=>{ const Nm=rnd([2400,3000,3600,4200]), k=rnd([20,25,30,40,50]), D=rnd([20,25,30,40]), Vx=rnd([4,5,6,8,10,12,15]), wm=TPI*Nm/60, wr=wm/k, v=wr*D/200, vk=v*3.6; return {Nm,k,D,Vx,wm,wr,v,vk}; }, o=>far(o.vk,o.Vx,0.08)&&o.vk<3*o.Vx&&o.vk>o.Vx/3);
    const {Nm,k,D,Vx,wm,wr,v,vk}=o, s=rnd(SYSR), eta=rnd([0.8,0.85,0.9]), P=rnd([150,200,250,350]), oui=vk<=Vx;
    const fig=DOC(1,`chaîne de puissance d'une roue motrice du ${s.n}`,d2Chaine({blocs:[{t:"Moteur",l:[`${P} W`,`${nf(Nm,0)} tr/min`]},{t:"Réducteur",l:[R1(k),`Rendement ${nf(eta)}`]},{t:"Roue motrice",l:[`Diamètre ${D} cm`]}],liens:LCH}))+
      DOC(2,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.3",nom:"Sécurité",txt:`${s.a} ne doit pas dépasser ${Vx} km/h.`}]}));
    const don=`moteur ${Nm} tr/min ; r = 1/${k} ; rendement ${nf(eta)} ; diamètre de roue ${D} cm ; exigence 1.3 : ${Vx} km/h au plus`;
    return [{fig,don,q:`À l'aide de la figure 1, détermine la vitesse angulaire ${sb("ω","r")} de la roue, en rad/s, lorsque le moteur tourne à sa fréquence de rotation nominale.`,nom:sb("ω","r"),type:"num",ans:wr,tolR:0.01,unit:"rad/s",
        expl:`${F(`ω<sub>m</sub> = ${FRAC("2π·N<sub>m</sub>","60")}`)} = ${S3(wm)} rad/s ; ${F("ω<sub>r</sub> = r·ω<sub>m</sub>")} = ${U(wr,"rad/s")}.`,
        lire:`Bloc « Moteur » : ${nf(Nm,0)} tr/min. Bloc « Réducteur » : ${R1(k)}. Le rendement et la puissance ne servent pas pour une vitesse.`,
        met:[`Convertis la fréquence de rotation du moteur en rad/s : ${F(`ω<sub>m</sub> = ${FRAC(`2π × ${nf(Nm,0)}`,"60")} = ${S3(wm)} rad/s`)}.`,
          `Applique le rapport de transmission : ${F(`ω<sub>r</sub> = r·ω<sub>m</sub> = ${FRAC(S3(wm),k)} = ${S3(wr)} rad/s`)}.`],
        piege:`Rester en tr/min. Un tour vaut 2π radians et une minute vaut 60 secondes.`,
        ret:`${F(`ω = ${FRAC("2π·N","60")}`)} (N en tr/min, ω en rad/s).`,
        diag:[{v:Nm/k,m:`ta valeur est en tr/min : c'est la fréquence de rotation de la roue. Pour l'avoir en rad/s, multiplie par 2π et divise par 60.`},{v:wm,m:`tu as calculé la vitesse angulaire du moteur. Il reste à appliquer le rapport du réducteur.`},{v:wm*k,m:`tu as multiplié par ${k}. Un réducteur de rapport ${R1(k)} divise la vitesse par ${k}.`},{v:wr*eta,m:`tu as multiplié par le rendement. Il agit sur le couple et la puissance, pas sur la vitesse.`}]},
      {q:`Déduis-en la vitesse de déplacement ${s.le}, en km/h. Les roues roulent sans glisser.`,nom:"V",type:"num",ans:vk,tolR:0.015,unit:"km/h",don,
        expl:`${F("V = R·ω<sub>r</sub>")} = ${nf(D/200,3)} × ${S3(wr)} = ${S3(v)} m/s, soit ${U(vk,"km/h")}.`,
        lire:`Bloc « Roue motrice » : diamètre ${D} cm, donc ${F(`R = ${nf(D/200,3)} m`)}.`,
        met:[`Roulement sans glissement : ${F("V = R·ω<sub>r</sub>")}, avec le rayon en mètres.`,
          `${F(`V = ${nf(D/200,3)} × ${S3(wr)} = ${S3(v)} m/s`)}.`,
          `Conversion : ${F(`V = ${S3(v)} × 3,6 = ${S3(vk)} km/h`)}.`],
        piege:`Oublier la dernière conversion : la relation V = R·ω donne des m/s.`,
        ret:`${F("V = R·ω")} ; 1 m/s = 3,6 km/h.`,
        diag:[{v,m:`ta valeur est en m/s. La question demande des km/h : multiplie par 3,6.`},{v:vk*2,m:`tu as utilisé le diamètre. Dans V = R·ω, R est le rayon.`},{v:v/3.6,m:`tu as divisé par 3,6. Pour passer des m/s aux km/h, on multiplie par 3,6.`}]},
      {q:`Complète la conclusion sur l'exigence 1.3 (figure 2).`,type:"trous",don,
        phr:[`À la fréquence de rotation nominale du moteur, ${s.a.toLowerCase()} roule à `,trou(`${S3(vk)} km/h`,[`${S3(v)} km/h`,`${S3(wr)} km/h`],`La valeur à citer est la vitesse que tu viens de calculer, en km/h : ${S3(vk)} km/h.`),
          `. C'est `,trou(oui?"inférieur":"supérieur",[oui?"supérieur":"inférieur"],`Compare les deux valeurs : ${S3(vk)} est ${oui?"plus petit":"plus grand"} que ${Vx}.`),
          ` à la limite de ${Vx} km/h : l'exigence 1.3 `,trou(oui?"est":"n'est pas",[oui?"n'est pas":"est"],`${s.a} ne doit pas dépasser ${Vx} km/h : avec ${S3(vk)} km/h, l'exigence ${oui?"est":"n'est pas"} satisfaite.`),` satisfaite.`],
        expl:`${S3(vk)} km/h est ${oui?"inférieur":"supérieur"} à ${Vx} km/h : l'exigence 1.3 ${oui?"est":"n'est pas"} satisfaite.`,
        lire:`Figure 2, exigence 1.3 : ${Vx} km/h au plus. Question précédente : ${S3(vk)} km/h.`,
        met:[`Une conclusion complète donne la valeur trouvée, la valeur exigée, la comparaison, puis la réponse.`,
          `Valeur trouvée : ${F(`${S3(vk)} km/h`)}. Valeur exigée : ${F(`${Vx} km/h`)} au plus.`,
          `${S3(vk)} est ${oui?"plus petit":"plus grand"} que ${Vx} : l'exigence 1.3 ${oui?"est":"n'est pas"} satisfaite${oui?"":". Il faudrait limiter la vitesse du moteur, ou réduire davantage"}.`],
        piege:`Citer une valeur dans la mauvaise unité : l'exigence est en km/h, on compare des km/h.`,
        ret:`Conclure = la valeur trouvée, la valeur exigée, la comparaison, la réponse.`}]; },

  /* g1 · couple à la roue, « montre que » le couple moteur vaut environ…, puis conclusion à compléter sur le choix du moteur */
  ()=>{ const o=draw(()=>{ const Fm=rnd([60,80,100,120,150,180]), D=rnd([20,24,30,40]), k=rnd([20,25,30,35,40]), eta=rnd([0.8,0.85,0.9]), Cr=Fm*D/200, Cm=Cr/(k*eta), ap=Number(Cm.toPrecision(2));
        const Cn=Number((Cm*rnd([0.6,0.72,0.84,1.25,1.5,1.8])).toPrecision(2)), Cd=Number((Cn*rnd([2.5,3,4])).toPrecision(2)); return {Fm,D,k,eta,Cr,Cm,ap,Cn,Cd}; },
      o=>o.Cm>0.1&&o.Cm<3&&Math.abs(o.ap-Number(o.Cm.toPrecision(3)))/o.Cm>0.008&&far(o.Cm,o.Cn,0.1)&&far(o.Cm,o.Cd,0.1)&&o.Cm<o.Cd);
    const s=rnd(SYSR), {Fm,D,k,eta,Cr,Cm,ap,Cn,Cd}=o, oui=Cm<=Cn, U0=rnd([24,36]);
    const fig=DOC(1,`chaîne de puissance d'une roue motrice du ${s.n}, dans une pente`,d2Chaine({blocs:[{t:"Moteur",l:["voir figure 2"]},{t:"Réducteur",l:[R1(k),`Rendement ${nf(eta)}`]},{t:"Roue motrice",l:[`Diamètre ${D} cm`]}],liens:[["U","I"],[sb("C","m"),sb("ω","m")],[sb("C","r"),sb("ω","r")],[`F = ${Fm} N`,"V"]]}))+
      DOC(2,"caractéristiques du moteur",d2Fiche({lignes:[["Tension nominale",`${U0} V`],["Couple nominal",`${nf(Cn,3)} N·m`],["Couple de démarrage",`${nf(Cd,3)} N·m`]]}));
    const don=`F = ${Fm} N ; diamètre de roue ${D} cm ; r = 1/${k} ; rendement ${nf(eta)} ; moteur : couple nominal ${nf(Cn,3)} N·m, couple de démarrage ${nf(Cd,3)} N·m`;
    return [{fig,don,q:`Pour monter la pente, la roue motrice doit exercer sur le sol l'effort F indiqué sur la figure 1. Détermine le couple ${sb("C","r")} que le réducteur doit fournir à la roue.`,nom:sb("C","r"),type:"num",ans:Cr,tolR:0.01,unit:"N·m",
        expl:`${F("C<sub>r</sub> = F·R")} = ${Fm} × ${nf(D/200,3)} = ${U(Cr,"N·m")}.`,
        lire:`À la sortie de la chaîne : ${F(`F = ${Fm} N`)}. Bloc « Roue motrice » : diamètre ${D} cm, donc ${F(`R = ${nf(D/200,3)} m`)}.`,
        met:[`L'effort F s'exerce au contact du sol, à la distance R de l'axe de la roue : ${F("C<sub>r</sub> = F·R")}.`,
          `${F(`C<sub>r</sub> = ${Fm} × ${nf(D/200,3)} = ${S3(Cr)} N·m`)}.`],
        piege:`Prendre le diamètre comme bras de levier, ou le laisser en centimètres.`,
        ret:`Couple à la roue : ${F("C = F·R")}, avec R en mètres.`,
        diag:[{v:Fm*D/100,m:`tu as multiplié par le diamètre. Le bras de levier de F est le rayon de la roue.`},{v:Fm*D/2,m:`tu as laissé le rayon en centimètres. Convertis-le en mètres : le couple s'exprime en N·m.`},{v:Fm/(D/200),m:`tu as divisé l'effort par le rayon. Un couple est le produit d'un effort par un bras de levier.`}]},
      {q:`Montre que le couple ${sb("C","m")} que le moteur doit fournir vaut environ ${nf(ap,3)} N·m. Écris la valeur que tu trouves, avec 3 chiffres significatifs.`,nom:sb("C","m"),type:"num",ans:Cm,tolR:0.006,unit:"N·m",don,
        expl:`${F(`C<sub>m</sub> = ${FRAC("r·C<sub>r</sub>","η")}`)} = ${FRAC(S3(Cr),`${k} × ${nf(eta)}`)} = ${U(Cm,"N·m")}.`,
        lire:`Bloc « Réducteur » : ${R1(k)} et rendement ${F(`η = ${nf(eta)}`)}.`,
        met:[`Le réducteur multiplie le couple par ${k} et en perd une partie : ${F(`C<sub>r</sub> = ${FRAC("η·C<sub>m</sub>","r")}`)}.`,
          `On isole le couple moteur : ${F(`C<sub>m</sub> = ${FRAC("r·C<sub>r</sub>","η")}`)}.`,
          `${F(`C<sub>m</sub> = ${FRAC(S3(Cr),`${k} × ${nf(eta)}`)} = ${S3(Cm)} N·m`)}, soit environ ${nf(ap,3)} N·m.`],
        piege:`Multiplier par le rendement. Les pertes obligent le moteur à fournir plus : on divise par η.`,
        ret:`${F(`C<sub>s</sub> = ${FRAC("η·C<sub>e</sub>","r")}`)} : un réducteur augmente le couple, le rendement en retire une partie.`,
        diag:[{v:Cr/k,m:`tu as oublié le rendement. Avec des pertes, le moteur doit fournir plus : divise encore par η = ${nf(eta)}.`},{v:Cr*eta/k,m:`tu as multiplié par le rendement. Les pertes obligent le moteur à fournir plus de couple : on divise par η.`},{v:Cr*k/eta,m:`tu as multiplié par ${k}. Côté moteur, le couple est ${k} fois plus petit qu'à la roue (aux pertes près).`},{v:ap,m:`tu as recopié la valeur approchée de l'énoncé. Fais le calcul et donne ton résultat avec 3 chiffres significatifs.`}]},
      {q:`À l'aide de la figure 2, complète la conclusion sur le choix du moteur. Il doit fournir ce couple pendant toute la montée.`,type:"trous",don,
        phr:[`Le moteur doit fournir ${S3(Cm)} N·m pendant toute la montée. On compare cette valeur à son couple `,trou("nominal",["de démarrage"],`Le couple de démarrage n'est disponible qu'un court instant. Pour un effort qui dure, on compare au couple nominal.`),
          `, qui vaut `,trou(`${nf(Cn,3)} N·m`,[`${nf(Cd,3)} N·m`],`Le couple nominal se lit dans la figure 2 : ${nf(Cn,3)} N·m.`),` : elle lui est `,
          trou(oui?"inférieure":"supérieure",[oui?"supérieure":"inférieure"],`Compare les deux valeurs : ${S3(Cm)} est ${oui?"plus petit":"plus grand"} que ${nf(Cn,3)}.`),`, donc le moteur `,
          trou(oui?"convient":"ne convient pas",[oui?"ne convient pas":"convient"],`Le moteur convient seulement si le couple demandé reste inférieur à son couple nominal.`),`.`],
        expl:`${S3(Cm)} N·m est ${oui?"inférieur":"supérieur"} au couple nominal (${nf(Cn,3)} N·m) : le moteur ${oui?"convient":"ne convient pas"}.`,
        lire:`Figure 2, ligne « Couple nominal » : ${nf(Cn,3)} N·m. Question précédente : ${S3(Cm)} N·m.`,
        met:[`Un effort qui dure se compare au couple que le moteur peut fournir en permanence : son couple nominal.`,
          `Couple demandé : ${F(`${S3(Cm)} N·m`)}. Couple nominal : ${F(`${nf(Cn,3)} N·m`)}.`,
          `${S3(Cm)} est ${oui?"plus petit":"plus grand"} que ${nf(Cn,3)} : le moteur ${oui?"convient":"ne convient pas"}.`],
        piege:`Comparer au couple de démarrage : il est plus grand, mais le moteur ne le tient que quelques secondes.`,
        ret:`Un moteur convient si le couple demandé reste inférieur à son couple nominal.`}]; },

  /* g2 · réducteur à deux étages d'engrenages : fréquence de rotation de la sortie */
  ()=>{ const Z1=rnd([12,15,18]), Z2=rnd([36,45,48,54,60]), Z3=rnd([12,15,20]), Z4=rnd([40,48,50,60]), Nm=rnd([1500,3000]), Pn=rnd([90,120,180]);
    const r=Z1*Z3/(Z2*Z4), Ns=Nm*r, Cn=Number((Pn/(TPI*Nm/60)).toPrecision(3));
    return {fig:DOC(1,"train d'engrenages du réducteur",fx_trans_engr({Z:[Z1,Z2,Z3,Z4],link:["m","s","m"],mot:1,out:1,cap:"Les roues 2 et 3 sont solidaires du même arbre."}))+
        DOC(2,"caractéristiques du moteur",d2Fiche({lignes:[["Tension nominale","24 V"],["Puissance utile nominale",`${Pn} W`],["Fréquence de rotation nominale",`${nf(Nm,0)} tr/min`],["Couple nominal",`${nf(Cn,3)} N·m`]]})),
      q:`À l'aide des figures 1 et 2, détermine la fréquence de rotation de l'arbre de sortie du réducteur lorsque le moteur tourne à sa fréquence de rotation nominale.`,type:"num",ans:Ns,tolR:0.01,unit:"tr/min",
      don:`Z1 = ${Z1}, Z2 = ${Z2}, Z3 = ${Z3}, Z4 = ${Z4} ; moteur ${Nm} tr/min`,
      expl:`${F(`r = ${FRAC("Z<sub>1</sub>·Z<sub>3</sub>","Z<sub>2</sub>·Z<sub>4</sub>")}`)} = ${FRAC(`${Z1} × ${Z3}`,`${Z2} × ${Z4}`)} = ${S3(r)} ; ${F("N<sub>s</sub> = r·N<sub>m</sub>")} = ${U(Ns,"tr/min")}.`,
      lire:`Figure 1 : les quatre nombres de dents. Figure 2, ligne « Fréquence de rotation nominale » : ${nf(Nm,0)} tr/min.`,
      met:[`Deux étages : la roue 1 entraîne la roue 2, puis la roue 3 (sur le même arbre que la 2) entraîne la roue 4.`,
        `Les rapports se multiplient : ${F(`r = ${FRAC("Z<sub>1</sub>","Z<sub>2</sub>")} × ${FRAC("Z<sub>3</sub>","Z<sub>4</sub>")} = ${FRAC(`${Z1} × ${Z3}`,`${Z2} × ${Z4}`)} = ${S3(r)}`)}.`,
        `${F(`N<sub>s</sub> = r·N<sub>m</sub> = ${S3(r)} × ${nf(Nm,0)} = ${S3(Ns)} tr/min`)}.`],
      piege:`Additionner les rapports des deux étages, ou n'en compter qu'un. Les roues menantes vont au numérateur, les roues menées au dénominateur.`,
      ret:`Train d'engrenages : ${F(`r = ${FRAC("produit des Z menantes","produit des Z menées")}`)}.`,
      diag:[{v:Nm*Z1/Z2,m:`tu n'as compté que le premier étage. La roue 3 entraîne encore la roue 4 : multiplie par ${FRAC("Z<sub>3</sub>","Z<sub>4</sub>")}.`},{v:Nm*Z1/Z4,m:`tu as pris ${FRAC("Z<sub>1</sub>","Z<sub>4</sub>")}. Les roues 2 et 3 n'ont pas le même nombre de dents : il faut le produit des deux étages.`},{v:Nm/r,m:`tu as inversé le rapport : la sortie d'un réducteur tourne moins vite que le moteur.`},{v:Nm*(Z1/Z2+Z3/Z4),m:`tu as additionné les rapports des deux étages. Ils se multiplient.`}]}; },

  /* g3 · codeur derrière un multiplicateur : nombre d'impulsions, puis nombre de bits du compteur */
  ()=>{ const o=draw(()=>{ const a=rnd([30,45,60,90,120,135]), m=rnd([4,5,6,8,10]), n=rnd([100,200,250,360,500]), imp=2*a/360*m*n, b=Math.ceil(Math.log2(imp+1)); return {a,m,n,imp,b}; },
      o=>Number.isInteger(o.imp)&&o.imp>=100&&o.imp<=4000&&!(o.a===45&&o.m===10)&&(Math.pow(2,o.b)-1-o.imp)/o.imp>0.08&&(o.imp-(Math.pow(2,o.b-1)-1))/o.imp>0.08);
    const {a,m,n,imp,b}=o, s=rnd([{t:"du volant d'un bateau",v:"Volant",le:"Le volant"},{t:"de la manette d'une grue",v:"Manette",le:"La manette"},{t:"de la barre d'un voilier",v:"Barre",le:"La barre"}]);
    const fig=DOC(1,`chaîne d'acquisition de l'angle ${s.t}`,d2Chaine({blocs:[{t:s.v,l:[`de −${a}° à +${a}°`]},{t:"Poulies-courroie",l:[`r = ${m}`,"multiplicateur"]},{t:"Codeur incrémental",l:[`${n} impulsions par tour`]},{t:"Compteur",l:["? bits"],q:1}],liens:[false,null,null,null,false]}));
    const don=`course de −${a}° à +${a}° ; r = ${m} (multiplicateur) ; codeur ${n} impulsions/tour`;
    return [{fig,don,q:`${s.le} passe d'une butée à l'autre. À l'aide de la figure 1, détermine le nombre d'impulsions délivrées par le codeur.`,nom:"nombre d'impulsions",type:"num",ans:imp,tolR:0.005,unit:"impulsions",
        expl:`Course : ${2*a}° ; axe du codeur : ${m} × ${2*a}° = ${nf(2*a*m,0)}°, soit ${nf(2*a*m/360,3)} tour${2*a*m/360>=2?"s":""} ; ${nf(2*a*m/360,3)} × ${n} = ${U(imp,"impulsions")}.`,
        lire:`Bloc « ${s.v} » : de −${a}° à +${a}°, soit une course de ${2*a}°. Bloc « Poulies-courroie » : ${F(`r = ${m}`)}. Bloc « Codeur » : ${n} impulsions par tour.`,
        met:[`Course d'une butée à l'autre : ${F(`${a} + ${a} = ${2*a}°`)}.`,
          `Angle parcouru par l'axe du codeur : ${F(`${m} × ${2*a} = ${nf(2*a*m,0)}°`)}, soit ${F(`${FRAC(nf(2*a*m,0),"360")} = ${nf(2*a*m/360,3)} tour${2*a*m/360>=2?"s":""}`)}.`,
          `Nombre d'impulsions : ${F(`${nf(2*a*m/360,3)} × ${n} = ${nf(imp,0)}`)}.`],
        piege:`Ne compter qu'un côté de la course : de −${a}° à +${a}°, l'angle balayé est ${2*a}°.`,
        ret:`Nombre d'impulsions = nombre de tours de l'axe du codeur × impulsions par tour.`,
        diag:[{v:imp/2,m:`tu n'as compté qu'un côté. De −${a}° à +${a}°, la course est de ${2*a}°.`},{v:imp/m,m:`tu as oublié le multiplicateur : l'axe du codeur tourne ${m} fois plus que l'entrée.`},{v:imp/(m*m),m:`tu as divisé par ${m} au lieu de multiplier : r = ${m} est un multiplicateur.`}]},
      {q:`Le compteur doit pouvoir compter toutes ces impulsions. Détermine le plus petit nombre de bits qui convient.`,type:"num",ans:b,tolA:0,unit:"bits",don,
        expl:`Sur ${b-1} bits : jusqu'à 2<sup>${b-1}</sup> − 1 = ${nf(Math.pow(2,b-1)-1,0)}, trop peu. Sur ${b} bits : jusqu'à 2<sup>${b}</sup> − 1 = ${nf(Math.pow(2,b)-1,0)} ≥ ${nf(imp,0)} : ${U(b,"bits")}.`,
        lire:`Le nombre d'impulsions à compter vient de la question précédente : ${nf(imp,0)}.`,
        met:[`Sur n bits, un compteur va de 0 à ${F("2<sup>n</sup> − 1")}.`,
          `Sur ${b-1} bits : ${F(`2<sup>${b-1}</sup> − 1 = ${nf(Math.pow(2,b-1)-1,0)}`)}, plus petit que ${nf(imp,0)} : insuffisant.`,
          `Sur ${b} bits : ${F(`2<sup>${b}</sup> − 1 = ${nf(Math.pow(2,b)-1,0)}`)}, au moins égal à ${nf(imp,0)} : ${b} bits suffisent.`],
        piege:`Prendre le premier nombre de bits « rond » (8, 16) sans vérifier : on demande le plus petit qui convient.`,
        ret:`Sur n bits : ${F("2<sup>n</sup>")} valeurs, de 0 à ${F("2<sup>n</sup> − 1")}.`,
        diag:[{v:b-1,m:`sur ${b-1} bits, on ne compte que jusqu'à ${nf(Math.pow(2,b-1)-1,0)} : ce n'est pas assez pour ${nf(imp,0)} impulsions.`},{v:b+1,m:`${b+1} bits conviennent, mais ce n'est pas le plus petit nombre : ${b} bits vont déjà jusqu'à ${nf(Math.pow(2,b)-1,0)}.`}]}]; },

  /* g4 · pignon-crémaillère d'un portail : vitesse de translation, puis durée d'ouverture */
  ()=>{ const o=draw(()=>{ const Nm=rnd([1400,1500,2800,3000]), k=rnd([20,25,30,40,50,60]), d=rnd([40,50,60,80]), Lc=rnd([3,3.5,4,5,6]), Np=Nm/k, v=Math.PI*d/1000*Np/60, t=Lc/v; return {Nm,k,d,Lc,Np,v,t}; }, o=>o.v>0.06&&o.v<0.45);
    const {Nm,k,d,Lc,Np,v,t}=o, s=rnd(["d'une pension de famille","d'un atelier","d'un parking de résidence"]);
    const fig=DOC(1,`chaîne de puissance du portail coulissant ${s}`,d2Chaine({blocs:[{t:"Moteur",l:[`${nf(Nm,0)} tr/min`]},{t:"Réducteur",l:[R1(k)]},{t:"Pignon et crémaillère",l:[`Pignon : diamètre ${d} mm`]}],liens:[["U","I"],[sb("C","m"),sb("N","m")],[sb("C","p"),sb("N","p")],["F","V"]]}))+
      DOC(2,"caractéristiques du portail",d2Fiche({lignes:[["Masse du vantail",`${rnd([250,300,400])} kg`],["Course d'ouverture",`${nf(Lc)} m`],["Effort de poussée",`${rnd([200,250,300])} N`]]}));
    const don=`moteur ${Nm} tr/min ; r = 1/${k} ; pignon de diamètre ${d} mm ; course ${nf(Lc)} m`;
    return [{fig,don,q:`À l'aide de la figure 1, détermine la vitesse de translation V du portail, en m/s.`,nom:"V",type:"num",ans:v,tolR:0.015,unit:"m/s",
        expl:`${F("N<sub>p</sub> = r·N<sub>m</sub>")} = ${S3(Np)} tr/min ; ${F(`V = ${FRAC("π·d·N<sub>p</sub>","60")}`)} = ${U(v,"m/s")}.`,
        lire:`Bloc « Moteur » : ${nf(Nm,0)} tr/min. Bloc « Réducteur » : ${R1(k)}. Bloc « Pignon et crémaillère » : diamètre ${d} mm, soit ${nf(d/1000,3)} m.`,
        met:[`Fréquence de rotation du pignon : ${F(`N<sub>p</sub> = r·N<sub>m</sub> = ${FRAC(nf(Nm,0),k)} = ${S3(Np)} tr/min`)}.`,
          `À chaque tour, le pignon fait avancer la crémaillère d'un périmètre : ${F(`π·d = π × ${nf(d/1000,3)} = ${S3(Math.PI*d/1000)} m`)}.`,
          `En une minute, le portail avance de ${F(`${S3(Math.PI*d/1000)} × ${S3(Np)} = ${S3(Math.PI*d/1000*Np)} m`)}. Par seconde : ${F(`V = ${FRAC(S3(Math.PI*d/1000*Np),"60")} = ${S3(v)} m/s`)}.`],
        piege:`Oublier que la fréquence de rotation est par minute : il faut diviser par 60 pour obtenir des m/s.`,
        ret:`Pignon-crémaillère : ${F("V = R·ω")}, ou un périmètre ${F("π·d")} par tour de pignon.`,
        diag:[{v:v*k,m:`tu as oublié le réducteur : le pignon tourne ${k} fois moins vite que le moteur.`},{v:v/Math.PI,m:`à chaque tour, le portail avance d'un périmètre π·d, pas d'un diamètre.`},{v:v*60,m:`ta valeur est en mètres par minute. Divise par 60 pour l'avoir en m/s.`},{v:v*2,m:`tu as compté 2π·d par tour. Le périmètre du pignon vaut π·d, ou 2π·R.`},{v:v*1000,m:`tu as laissé le diamètre en millimètres : ta vitesse est en mm/s.`}]},
      {q:`À l'aide de la figure 2, déduis-en la durée d'une ouverture complète du portail.`,nom:"durée d'ouverture",type:"num",ans:t,tolR:0.02,unit:"s",don,
        expl:`${F(`t = ${FRAC("course","V")}`)} = ${FRAC(nf(Lc),S3(v))} = ${U(t,"s")}.`,
        lire:`Figure 2, ligne « Course d'ouverture » : ${nf(Lc)} m. La masse et l'effort de poussée ne servent pas pour une durée.`,
        met:[`Le portail avance à vitesse constante : ${F(`t = ${FRAC("course","V")}`)}.`,`${F(`t = ${FRAC(nf(Lc),S3(v))} = ${S3(t)} s`)}.`],
        piege:`Multiplier la course par la vitesse. Une durée est une distance divisée par une vitesse.`,
        ret:`À vitesse constante : ${F("d = V·t")}.`,
        diag:[{v:Lc*v,m:`tu as multiplié la course par la vitesse. La durée est la course divisée par la vitesse.`},{v:v/Lc,m:`tu as divisé la vitesse par la course. C'est l'inverse : la course divisée par la vitesse.`}]}]; },

  /* g5 · vis-écrou d'un axe linéaire : vitesse d'avance du chariot */
  ()=>{ const N=rnd([300,450,600,900]), kc=rnd([2,3]), p=rnd([2,4,5,8,10]), Nv=N/kc, v=Nv*p/60;
    const s=rnd(["d'une imprimante 3D","d'une machine de découpe","d'un banc de perçage"]);
    return {fig:DOC(1,`chaîne de puissance d'un axe ${s}`,d2Chaine({blocs:[{t:"Moteur pas à pas",l:[`${N} tr/min`]},{t:"Poulies-courroie",l:[R1(kc)]},{t:"Vis et écrou",l:[`Pas ${p} mm`]},{t:"Chariot",l:[]}],liens:[["U","I"],[sb("N","m")],[sb("N","v")],["V"],false]})),
      q:`À l'aide de la figure 1, détermine la vitesse d'avance V du chariot, en mm/s.`,nom:"V",type:"num",ans:v,tolR:0.01,unit:"mm/s",
      don:`moteur ${N} tr/min ; poulies-courroie r = 1/${kc} ; vis de pas ${p} mm`,
      expl:`${F("N<sub>v</sub> = r·N<sub>m</sub>")} = ${S3(Nv)} tr/min ; ${F(`V = ${FRAC("p·N<sub>v</sub>","60")}`)} = ${U(v,"mm/s")}.`,
      lire:`Bloc « Moteur pas à pas » : ${N} tr/min. Bloc « Poulies-courroie » : ${R1(kc)}. Bloc « Vis et écrou » : pas de ${p} mm.`,
      met:[`Fréquence de rotation de la vis : ${F(`N<sub>v</sub> = r·N<sub>m</sub> = ${FRAC(N,kc)} = ${S3(Nv)} tr/min`)}.`,
        `Le pas est l'avance de l'écrou pour un tour de la vis : ici ${p} mm par tour.`,
        `En une minute : ${F(`${S3(Nv)} × ${p} = ${S3(Nv*p)} mm`)}. Par seconde : ${F(`V = ${FRAC(S3(Nv*p),"60")} = ${S3(v)} mm/s`)}.`],
      piege:`Oublier la courroie entre le moteur et la vis, ou garder des millimètres par minute.`,
      ret:`Vis-écrou : ${F("V = p·N")}, avec N en tr/s (un pas par tour).`,
      diag:[{v:N*p/60,m:`tu as oublié les poulies et la courroie : la vis tourne ${kc} fois moins vite que le moteur.`},{v:Nv*p,m:`ta valeur est en millimètres par minute. Divise par 60 pour l'avoir en mm/s.`},{v:Nv/p/60,m:`tu as divisé par le pas. À chaque tour, le chariot avance d'un pas : on multiplie.`}]}; }
];

const V2N3=[
  /* étude A · la vitesse exigée est-elle atteinte ? exigence → roue → moteur → conclusion */
  ()=>{ const o=draw(()=>{ const Vk=rnd([4,5,6,8,10,12]), D=rnd([20,25,30,40]), k=rnd([10,15,20,25,30]), Nx=rnd([1500,2000,2400,3000,3600]), v=Vk/3.6, w=v/(D/200), Nm=w*k*60/TPI; return {Vk,D,k,Nx,v,w,Nm}; }, o=>far(o.Nm,o.Nx,0.08)&&o.Nm>500&&o.Nm<6500);
    const {Vk,D,k,Nx,v,w,Nm}=o, s=rnd(SYSR), oui=Nm<=Nx, Pn=rnd([150,200,250]);
    const fig=DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Vitesse de déplacement",txt:`${s.a} doit pouvoir rouler à ${Vk} km/h.`},{id:"1.2",nom:"Franchissement",txt:`${s.a} doit monter une pente de ${rnd([8,10,12])} %.`}]}))+
      DOC(2,"chaîne de puissance d'une roue motrice",d2Chaine({blocs:[{t:"Moteur",l:["voir figure 3"]},{t:"Réducteur",l:[R1(k),`Rendement ${nf(rnd([0.85,0.9]))}`]},{t:"Roue motrice",l:[`Diamètre ${D} cm`]}],liens:LCH}))+
      DOC(3,"caractéristiques du moteur",d2Fiche({lignes:[["Tension nominale","24 V"],["Puissance utile nominale",`${Pn} W`],["Fréquence de rotation maximale",`${nf(Nx,0)} tr/min`]]}));
    const don=`exigence : ${Vk} km/h ; diamètre de roue ${D} cm ; r = 1/${k} ; moteur : ${Nx} tr/min au maximum`;
    const fin=oui?mcw(`Oui : le moteur doit tourner à ${S3(Nm)} tr/min, moins que sa fréquence de rotation maximale (${nf(Nx,0)} tr/min).`,
        [[`Non : ${S3(Nm)} tr/min dépasse la fréquence de rotation maximale du moteur (${nf(Nx,0)} tr/min).`,`compare les deux nombres : ${S3(Nm)} est plus petit que ${nf(Nx,0)}.`],
         ["Oui, car le réducteur augmente la vitesse du moteur.","la conclusion est juste, mais pas la raison : un réducteur diminue la vitesse. Il faut comparer la vitesse demandée au moteur à celle qu'il peut atteindre."],
         ["On ne peut pas conclure : il manque le couple du moteur.","l'exigence 1.1 porte sur la vitesse : comparer la fréquence de rotation nécessaire à celle que le moteur peut atteindre suffit."]])
      :mcw(`Non : le moteur devrait tourner à ${S3(Nm)} tr/min, plus que sa fréquence de rotation maximale (${nf(Nx,0)} tr/min).`,
        [[`Oui : ${S3(Nm)} tr/min est inférieur à la fréquence de rotation maximale du moteur (${nf(Nx,0)} tr/min).`,`compare les deux nombres : ${S3(Nm)} est plus grand que ${nf(Nx,0)}.`],
         ["Oui, car le réducteur augmente la vitesse du moteur.","un réducteur diminue la vitesse. Et le moteur ne peut pas atteindre la fréquence de rotation nécessaire."],
         ["Non, car les roues sont trop grandes.","des roues plus grandes feraient au contraire avancer plus vite pour la même fréquence de rotation. C'est le moteur qui ne tourne pas assez vite."]]);
    return [{fig,don,q:`Relève, dans la figure 1, la vitesse que le ${s.n} doit pouvoir atteindre, puis exprime-la en m/s.`,nom:"V",type:"num",ans:v,tolR:0.01,unit:"m/s",
        expl:`Exigence 1.1 : ${Vk} km/h, soit ${FRAC(Vk,"3,6")} = ${U(v,"m/s")}.`,
        lire:`Figure 1, exigence 1.1 « Vitesse de déplacement » : ${Vk} km/h.`,
        met:[`On relève ${F(`V = ${Vk} km/h`)} dans l'exigence 1.1.`,`1 m/s = 3,6 km/h, donc ${F(`V = ${FRAC(Vk,"3,6")} = ${S3(v)} m/s`)}.`],
        piege:`Multiplier par 3,6. Un nombre de m/s est plus petit que le même nombre de km/h.`,
        ret:`km/h → m/s : on divise par 3,6.`,
        diag:[{v:Vk*3.6,m:`tu as multiplié par 3,6. Pour passer des km/h aux m/s, on divise par 3,6.`},{v:Vk,m:`tu as gardé la valeur en km/h. La question la demande en m/s.`}]},
      {q:`À l'aide de la figure 2, détermine la vitesse angulaire ${sb("ω","r")} des roues à cette vitesse. Les roues roulent sans glisser.`,nom:sb("ω","r"),type:"num",ans:w,tolR:0.01,unit:"rad/s",don,
        expl:`${F(`ω<sub>r</sub> = ${FRAC("V","R")}`)} = ${FRAC(S3(v),nf(D/200,3))} = ${U(w,"rad/s")}.`,
        lire:`Figure 2, bloc « Roue motrice » : diamètre ${D} cm, donc ${F(`R = ${nf(D/200,3)} m`)}.`,
        met:[`Roulement sans glissement : ${F("V = R·ω<sub>r</sub>")}, donc ${F(`ω<sub>r</sub> = ${FRAC("V","R")}`)}.`,`${F(`ω<sub>r</sub> = ${FRAC(S3(v),nf(D/200,3))} = ${S3(w)} rad/s`)}.`],
        piege:`Prendre le diamètre à la place du rayon.`,
        ret:`${F("V = R·ω")}, avec R en mètres.`,
        diag:[{v:w/2,m:`tu as divisé par le diamètre. Dans V = R·ω, R est le rayon.`},{v:v/(D/2),m:`tu as laissé le rayon en centimètres. Convertis-le en mètres.`},{v:v*D/200,m:`tu as multiplié la vitesse par le rayon. De V = R·ω, on tire ω = V sur R.`}]},
      {q:`Déduis-en la fréquence de rotation ${sb("N","m")} que le moteur doit atteindre, en tr/min.`,nom:sb("N","m"),type:"num",ans:Nm,tolR:0.01,unit:"tr/min",don,
        expl:`${F(`ω<sub>m</sub> = ${FRAC("ω<sub>r</sub>","r")}`)} = ${k} × ${S3(w)} = ${S3(w*k)} rad/s ; ${F(`N<sub>m</sub> = ${FRAC("60·ω<sub>m</sub>","2π")}`)} = ${U(Nm,"tr/min")}.`,
        lire:`Figure 2, bloc « Réducteur » : ${R1(k)}. Le rendement ne sert pas pour une vitesse.`,
        met:[`Le moteur est avant le réducteur : il tourne ${k} fois plus vite que la roue. ${F(`ω<sub>m</sub> = ${FRAC("ω<sub>r</sub>","r")} = ${k} × ${S3(w)} = ${S3(w*k)} rad/s`)}.`,
          `Conversion en tr/min : ${F(`N<sub>m</sub> = ${FRAC(`60 × ${S3(w*k)}`,"2π")} = ${S3(Nm)} tr/min`)}.`],
        piege:`Diviser la vitesse de la roue par ${k} : c'est le moteur qui tourne le plus vite, pas la roue.`,
        ret:`${F(`N = ${FRAC("60·ω","2π")}`)} (ω en rad/s, N en tr/min).`,
        diag:[{v:w*k,m:`ta valeur est en rad/s. Pour l'avoir en tr/min, multiplie par 60 et divise par 2π.`},{v:w*60/TPI,m:`tu as calculé la fréquence de rotation de la roue. Le moteur, avant le réducteur, tourne ${k} fois plus vite.`},{v:w/k*60/TPI,m:`tu as divisé par ${k}. Le moteur tourne ${k} fois plus vite que la roue : on multiplie.`}]},
      {q:`À l'aide de la figure 3, conclus : le moteur choisi permet-il de satisfaire l'exigence 1.1 ? Rédige ta réponse.`,...fin,type:"red",don,
        elements:[{t:`Donne la fréquence de rotation que le moteur doit atteindre (environ ${S3(Nm)} tr/min)`,p:1},{t:`Donne la fréquence de rotation maximale du moteur (${nf(Nx,0)} tr/min)`,p:1},{t:`Compare les deux valeurs`,p:1},{t:`Conclut que l'exigence 1.1 ${oui?"est":"n'est pas"} satisfaite`,p:2}],
        modele:`Pour rouler à ${Vk} km/h, le moteur doit tourner à ${S3(Nm)} tr/min. C'est ${cmp(Nm,Nx)} à sa fréquence de rotation maximale (${nf(Nx,0)} tr/min) : l'exigence 1.1 ${oui?"est":"n'est pas"} satisfaite.`,
        iaPlus:`Résultat de la question précédente : le moteur doit tourner à ${S3(Nm)} tr/min. Figure 3 : fréquence de rotation maximale du moteur ${Nx} tr/min.`,
        expl:oui?`${S3(Nm)} tr/min < ${nf(Nx,0)} tr/min : le moteur peut atteindre la fréquence de rotation nécessaire, l'exigence 1.1 est satisfaite.`:`${S3(Nm)} tr/min > ${nf(Nx,0)} tr/min : le moteur ne peut pas atteindre la fréquence de rotation nécessaire, l'exigence 1.1 n'est pas satisfaite.`,
        lire:`Figure 3, ligne « Fréquence de rotation maximale » : ${nf(Nx,0)} tr/min. Question précédente : il faut ${S3(Nm)} tr/min.`,
        met:[`Pour conclure, on compare ce qu'il faut à ce que le composant peut donner, dans la même unité.`,
          `Il faut ${F(`${S3(Nm)} tr/min`)} ; le moteur peut atteindre ${F(`${nf(Nx,0)} tr/min`)}.`,
          oui?`${S3(Nm)} < ${nf(Nx,0)} : l'exigence 1.1 est satisfaite.`:`${S3(Nm)} > ${nf(Nx,0)} : l'exigence 1.1 n'est pas satisfaite. Il faudrait un rapport de réduction plus proche de 1, ou des roues plus grandes.`],
        piege:`Conclure sans citer les deux valeurs comparées. À l'écrit, une conclusion sans nombres ne rapporte pas les points.`,
        ret:`Conclure = citer l'exigence, donner les deux valeurs, comparer, répondre.`}]; },

  /* étude B · treuil : couple au tambour, couple moteur avec le rendement, vitesse du câble, conclusion sur le moteur */
  ()=>{ const o=draw(()=>{ const Ft=rnd([800,1000,1200,1500,2000,2500]), D=rnd([80,100,120,150]), k=rnd([30,40,50,60]), eta=rnd([0.4,0.45,0.5,0.6]), Pn=rnd([250,370,550,750]), Nn=rnd([1400,1450,2800,2850]);
        const Cn=Number((Pn/(TPI*Nn/60)).toPrecision(3)), Cd=Number((Cn*rnd([2.5,3])).toPrecision(2)), Ct=Ft*D/2000, Cm=Ct/(k*eta), vc=TPI*Nn/60/k*D/2000; return {Ft,D,k,eta,Pn,Nn,Cn,Cd,Ct,Cm,vc}; },
      o=>far(o.Cm,o.Cn,0.1)&&far(o.Cm,o.Cd,0.1)&&o.Cm>0.4&&o.Cm<o.Cd*0.95&&o.vc>0.05&&o.vc<0.6);
    const {Ft,D,k,eta,Pn,Nn,Cn,Cd,Ct,Cm,vc}=o, oui=Cm<=Cn;
    const s=rnd([{n:"treuil de mise à l'eau d'une pirogue",c:"la remorque de la pirogue"},{n:"treuil d'un portique d'atelier",c:"la charge"},{n:"treuil d'une rampe de mise à l'eau",c:"la remorque du bateau"}]);
    const fig=DOC(1,`extrait du diagramme des exigences du ${s.n}`,d2Exig({reqs:[{id:"1.1",nom:"Effort de traction",txt:`Le treuil doit tirer ${s.c} avec un effort de ${nf(Ft,0)} N sur le câble.`}]}))+
      DOC(2,"chaîne de puissance du treuil",d2Chaine({blocs:[{t:"Moteur",l:["voir figure 3"]},{t:"Réducteur à roue et vis sans fin",l:[R1(k),`Rendement ${nf(eta)}`]},{t:"Tambour",l:[`Diamètre ${D} mm`]}],liens:[["U","I"],[sb("C","m"),sb("N","m")],[sb("C","t"),sb("N","t")],["F","V"]]}))+
      DOC(3,"caractéristiques du moteur",d2Fiche({lignes:[["Puissance utile nominale",`${Pn} W`],["Fréquence de rotation nominale",`${nf(Nn,0)} tr/min`],["Couple nominal",`${nf(Cn,3)} N·m`],["Couple de démarrage",`${nf(Cd,2)} N·m`]]}));
    const don=`effort exigé ${Ft} N ; tambour de diamètre ${D} mm ; r = 1/${k} ; rendement ${nf(eta)} ; moteur : ${Nn} tr/min, couple nominal ${nf(Cn,3)} N·m, démarrage ${nf(Cd,2)} N·m`;
    const fin=oui?mcw(`Oui : le couple nécessaire (${S3(Cm)} N·m) est inférieur au couple nominal du moteur (${nf(Cn,3)} N·m).`,
        [[`Non : le couple nécessaire (${S3(Cm)} N·m) dépasse le couple nominal du moteur (${nf(Cn,3)} N·m).`,`compare les deux nombres : ${S3(Cm)} est plus petit que ${nf(Cn,3)}.`],
         [`Non : le couple au tambour (${S3(Ct)} N·m) dépasse le couple nominal du moteur (${nf(Cn,3)} N·m).`,`on ne compare pas le couple du tambour à celui du moteur : le réducteur multiplie le couple. C'est le couple ramené sur l'arbre du moteur (${S3(Cm)} N·m) qu'il faut comparer.`],
         ["On ne peut pas conclure sans connaître la masse tirée.","l'exigence donne directement l'effort sur le câble : la masse n'est pas nécessaire."]])
      :mcw(`Non : le couple nécessaire (${S3(Cm)} N·m) dépasse le couple nominal du moteur (${nf(Cn,3)} N·m).`,
        [[`Oui : le couple nécessaire (${S3(Cm)} N·m) est inférieur au couple nominal du moteur (${nf(Cn,3)} N·m).`,`compare les deux nombres : ${S3(Cm)} est plus grand que ${nf(Cn,3)}.`],
         [`Oui : le couple nécessaire (${S3(Cm)} N·m) reste inférieur au couple de démarrage (${nf(Cd,2)} N·m).`,`le couple de démarrage n'est disponible que pendant un court instant. Pour tirer pendant toute la manœuvre, on compare au couple nominal.`],
         ["On ne peut pas conclure sans connaître la masse tirée.","l'exigence donne directement l'effort sur le câble : la masse n'est pas nécessaire."]]);
    return [{fig,don,q:`Relève l'effort de traction exigé (figure 1) et le diamètre du tambour (figure 2), puis détermine le couple ${sb("C","t")} que le tambour doit exercer.`,nom:sb("C","t"),type:"num",ans:Ct,tolR:0.01,unit:"N·m",
        expl:`${F("C<sub>t</sub> = F·R")} = ${nf(Ft,0)} × ${nf(D/2000,4)} = ${U(Ct,"N·m")}.`,
        lire:`Figure 1, exigence 1.1 : ${F(`F = ${nf(Ft,0)} N`)}. Figure 2, bloc « Tambour » : diamètre ${D} mm, donc ${F(`R = ${nf(D/2000,4)} m`)}.`,
        met:[`Le câble tire à la surface du tambour, à la distance R de son axe : ${F("C<sub>t</sub> = F·R")}.`,`${F(`C<sub>t</sub> = ${nf(Ft,0)} × ${nf(D/2000,4)} = ${S3(Ct)} N·m`)}.`],
        piege:`Laisser le rayon en millimètres, ou prendre le diamètre.`,
        ret:`Couple d'un tambour : ${F("C = F·R")}, avec R en mètres.`,
        diag:[{v:Ft*D/1000,m:`tu as multiplié par le diamètre. Le bras de levier du câble est le rayon du tambour.`},{v:Ft*D/2,m:`tu as laissé le rayon en millimètres. Convertis-le en mètres : le couple s'exprime en N·m.`},{v:Ft*D,m:`tu as pris le diamètre, et en millimètres. Il faut le rayon, en mètres.`}]},
      {q:`Détermine le couple ${sb("C","m")} que le moteur doit fournir, en tenant compte du rendement du réducteur.`,nom:sb("C","m"),type:"num",ans:Cm,tolR:0.01,unit:"N·m",don,
        expl:`${F(`C<sub>m</sub> = ${FRAC("r·C<sub>t</sub>","η")}`)} = ${FRAC(S3(Ct),`${k} × ${nf(eta)}`)} = ${U(Cm,"N·m")}.`,
        lire:`Figure 2, bloc « Réducteur » : ${R1(k)} et rendement ${F(`η = ${nf(eta)}`)}.`,
        met:[`Le réducteur multiplie le couple par ${k} et en perd une partie : ${F(`C<sub>t</sub> = ${FRAC("η·C<sub>m</sub>","r")}`)}.`,
          `On isole le couple moteur : ${F(`C<sub>m</sub> = ${FRAC("r·C<sub>t</sub>","η")} = ${FRAC(S3(Ct),`${k} × ${nf(eta)}`)} = ${S3(Cm)} N·m`)}.`,
          `Contrôle : un réducteur à roue et vis sans fin a un faible rendement. Le moteur doit fournir bien plus que ${FRAC("C<sub>t</sub>",k)} = ${S3(Ct/k)} N·m.`],
        piege:`Multiplier par le rendement. Les pertes obligent le moteur à fournir plus : on divise par η.`,
        ret:`${F(`C<sub>s</sub> = ${FRAC("η·C<sub>e</sub>","r")}`)}.`,
        diag:[{v:Ct/k,m:`tu as oublié le rendement. Avec des pertes, le moteur doit fournir plus : divise encore par η = ${nf(eta)}.`},{v:Ct*eta/k,m:`tu as multiplié par le rendement. Les pertes obligent le moteur à fournir plus de couple : on divise par η.`},{v:Ct*k/eta,m:`tu as multiplié par ${k}. Côté moteur, le couple est ${k} fois plus petit qu'au tambour (aux pertes près).`}]},
      {q:`Le moteur tourne à sa fréquence de rotation nominale (figure 3). Détermine la vitesse V d'enroulement du câble, en m/s.`,nom:"V",type:"num",ans:vc,tolR:0.015,unit:"m/s",don,
        expl:`${F("N<sub>t</sub> = r·N<sub>m</sub>")} = ${S3(Nn/k)} tr/min, soit ${S3(TPI*Nn/60/k)} rad/s ; ${F("V = R·ω<sub>t</sub>")} = ${U(vc,"m/s")}.`,
        lire:`Figure 3 : ${nf(Nn,0)} tr/min. Figure 2 : ${R1(k)} et tambour de rayon ${nf(D/2000,4)} m.`,
        met:[`Fréquence de rotation du tambour : ${F(`N<sub>t</sub> = ${FRAC(nf(Nn,0),k)} = ${S3(Nn/k)} tr/min`)}.`,
          `En rad/s : ${F(`ω<sub>t</sub> = ${FRAC(`2π × ${S3(Nn/k)}`,"60")} = ${S3(TPI*Nn/60/k)} rad/s`)}.`,
          `Le câble s'enroule sans glisser : ${F(`V = R·ω<sub>t</sub> = ${nf(D/2000,4)} × ${S3(TPI*Nn/60/k)} = ${S3(vc)} m/s`)}.`],
        piege:`Appliquer V = R·ω avec une vitesse en tr/min : ω doit être en rad/s.`,
        ret:`${F("V = R·ω")} avec ${F(`ω = ${FRAC("2π·N","60")}`)}.`,
        diag:[{v:Nn/k*D/2000,m:`tu as utilisé la fréquence de rotation en tr/min. Dans V = R·ω, ω est en rad/s : multiplie par 2π et divise par 60.`},{v:vc*k,m:`tu as oublié le réducteur : le tambour tourne ${k} fois moins vite que le moteur.`},{v:vc*2,m:`tu as utilisé le diamètre. Dans V = R·ω, R est le rayon.`},{v:vc*1000,m:`tu as laissé le rayon en millimètres : ta vitesse est en mm/s.`}]},
      {q:`À l'aide de la figure 3, conclus : le moteur choisi convient-il pour satisfaire l'exigence 1.1 pendant toute la manœuvre ? Rédige ta réponse.`,...fin,type:"red",don,
        elements:[{t:`Donne le couple que le moteur doit fournir (environ ${S3(Cm)} N·m)`,p:1},{t:`Donne le couple nominal du moteur (${nf(Cn,3)} N·m), et pas son couple de démarrage`,p:1},{t:`Compare les deux valeurs`,p:1},{t:`Conclut que le moteur ${oui?"convient":"ne convient pas"}`,p:2}],
        modele:`Le moteur doit fournir ${S3(Cm)} N·m pendant toute la manœuvre. C'est ${cmp(Cm,Cn)} à son couple nominal (${nf(Cn,3)} N·m) : le moteur ${oui?"convient":"ne convient pas"}.`,
        iaPlus:`Résultat des questions précédentes : couple nécessaire sur l'arbre du moteur ${S3(Cm)} N·m. Figure 3 : couple nominal ${nf(Cn,3)} N·m, couple de démarrage ${nf(Cd,2)} N·m (disponible un court instant seulement).`,
        expl:oui?`${S3(Cm)} N·m < ${nf(Cn,3)} N·m : le moteur peut fournir le couple nécessaire en permanence, il convient.`:`${S3(Cm)} N·m > ${nf(Cn,3)} N·m : le moteur ne peut pas fournir ce couple en permanence, il ne convient pas.`,
        lire:`Figure 3, ligne « Couple nominal » : ${nf(Cn,3)} N·m. Couple nécessaire sur l'arbre du moteur (deuxième question) : ${S3(Cm)} N·m.`,
        met:[`On compare le couple à fournir au couple que le moteur peut donner en permanence : son couple nominal.`,
          `Il faut ${F(`${S3(Cm)} N·m`)} ; le moteur donne ${F(`${nf(Cn,3)} N·m`)} en permanence.`,
          oui?`${S3(Cm)} < ${nf(Cn,3)} : le moteur convient.`:`${S3(Cm)} > ${nf(Cn,3)} : le moteur ne convient pas. Il faut un moteur de couple nominal plus grand, ou un réducteur qui réduit davantage : le couple demandé au moteur baisse, mais le câble s'enroule moins vite.`],
        piege:`Comparer au couple de démarrage, ou comparer le couple du tambour à celui du moteur sans passer par le réducteur.`,
        ret:`Un moteur convient si le couple demandé reste inférieur à son couple nominal.`}]; },

  /* étude C · portail coulissant : pignon, vitesse, durée d'ouverture, conclusion sur l'exigence */
  ()=>{ const o=draw(()=>{ const Nm=rnd([1400,1500,2800,3000]), k=rnd([20,25,30,40,50,60]), d=rnd([40,50,60,80]), Lc=rnd([3,4,5,6]), Tx=rnd([15,20,25,30,40]), Np=Nm/k, v=Math.PI*d/1000*Np/60, t=Lc/v; return {Nm,k,d,Lc,Tx,Np,v,t}; }, o=>far(o.t,o.Tx,0.08)&&o.v>0.06&&o.v<0.5);
    const {Nm,k,d,Lc,Tx,Np,v,t}=o, oui=t<=Tx, s=rnd(["d'une pension de famille","d'un atelier","d'un parking de résidence"]);
    const fig=DOC(1,`extrait du diagramme des exigences du portail coulissant ${s}`,d2Exig({reqs:[{id:"1.1",nom:"Durée d'ouverture",txt:`Le portail doit s'ouvrir complètement (course de ${Lc} m) en moins de ${Tx} s.`},{id:"1.2",nom:"Sécurité",txt:"L'effort de poussée sur un obstacle doit rester inférieur à 150 N."}]}))+
      DOC(2,"chaîne de puissance du portail",d2Chaine({blocs:[{t:"Moteur",l:[`${nf(Nm,0)} tr/min`]},{t:"Réducteur",l:[R1(k)]},{t:"Pignon et crémaillère",l:[`Pignon : diamètre ${d} mm`]}],liens:[["U","I"],[sb("C","m"),sb("N","m")],[sb("C","p"),sb("N","p")],["F","V"]]}));
    const don=`exigence : course ${Lc} m en moins de ${Tx} s ; moteur ${Nm} tr/min ; r = 1/${k} ; pignon de diamètre ${d} mm`;
    const fin=oui?mcw(`L'exigence est satisfaite : le portail s'ouvre en ${S3(t)} s, moins que les ${Tx} s exigées.`,
        [[`L'exigence n'est pas satisfaite : ${S3(t)} s dépasse les ${Tx} s exigées.`,`compare les deux nombres : ${S3(t)} est plus petit que ${Tx}.`],
         [`L'exigence est satisfaite, car la vitesse du portail (${S3(v)} m/s) est inférieure à ${Tx}.`,`on ne compare pas une vitesse à une durée. L'exigence 1.1 porte sur la durée d'ouverture : ${S3(t)} s, à comparer à ${Tx} s.`],
         ["On ne peut pas conclure sans connaître la masse du portail.","à vitesse constante, la durée ne dépend que de la course et de la vitesse."]])
      :mcw(`L'exigence n'est pas satisfaite : le portail s'ouvre en ${S3(t)} s, plus que les ${Tx} s exigées.`,
        [[`L'exigence est satisfaite : ${S3(t)} s est inférieur aux ${Tx} s exigées.`,`compare les deux nombres : ${S3(t)} est plus grand que ${Tx}.`],
         [`L'exigence est satisfaite, car la vitesse du portail (${S3(v)} m/s) est inférieure à ${Tx}.`,`on ne compare pas une vitesse à une durée. L'exigence 1.1 porte sur la durée d'ouverture : ${S3(t)} s, à comparer à ${Tx} s.`],
         ["On ne peut pas conclure sans connaître la masse du portail.","à vitesse constante, la durée ne dépend que de la course et de la vitesse."]]);
    return [{fig,don,q:`À l'aide de la figure 2, détermine la fréquence de rotation ${sb("N","p")} du pignon.`,nom:sb("N","p"),type:"num",ans:Np,tolR:0.01,unit:"tr/min",
        expl:`${F("N<sub>p</sub> = r·N<sub>m</sub>")} = ${FRAC(nf(Nm,0),k)} = ${U(Np,"tr/min")}.`,
        lire:`Figure 2, bloc « Moteur » : ${nf(Nm,0)} tr/min ; bloc « Réducteur » : ${R1(k)}.`,
        met:[`Le pignon est sur l'arbre de sortie du réducteur : ${F("N<sub>p</sub> = r·N<sub>m</sub>")}.`,`${F(`N<sub>p</sub> = ${FRAC(nf(Nm,0),k)} = ${S3(Np)} tr/min`)}.`],
        piege:`Multiplier par ${k} : un réducteur divise la vitesse.`,
        ret:`${F(`r = ${FRAC("N sortie","N entrée")}`)}.`,
        diag:[{v:Nm*k,m:`tu as multiplié par ${k}. Un réducteur de rapport ${R1(k)} divise la vitesse par ${k}.`}]},
      {q:`Détermine la vitesse de translation V du portail, en m/s.`,nom:"V",type:"num",ans:v,tolR:0.015,unit:"m/s",don,
        expl:`${F(`V = ${FRAC("π·d·N<sub>p</sub>","60")}`)} = ${FRAC(`π × ${nf(d/1000,3)} × ${S3(Np)}`,"60")} = ${U(v,"m/s")}.`,
        lire:`Figure 2, bloc « Pignon et crémaillère » : diamètre ${d} mm, soit ${nf(d/1000,3)} m.`,
        met:[`À chaque tour, le pignon fait avancer la crémaillère d'un périmètre : ${F(`π·d = π × ${nf(d/1000,3)} = ${S3(Math.PI*d/1000)} m`)}.`,
          `En une minute : ${F(`${S3(Math.PI*d/1000)} × ${S3(Np)} = ${S3(Math.PI*d/1000*Np)} m`)}.`,
          `Par seconde : ${F(`V = ${FRAC(S3(Math.PI*d/1000*Np),"60")} = ${S3(v)} m/s`)}.`],
        piege:`Oublier de diviser par 60 : la fréquence de rotation est par minute.`,
        ret:`Pignon-crémaillère : un périmètre ${F("π·d")} par tour de pignon, ou ${F("V = R·ω")}.`,
        diag:[{v:v/Math.PI,m:`à chaque tour, le portail avance d'un périmètre π·d, pas d'un diamètre.`},{v:v*60,m:`ta valeur est en mètres par minute. Divise par 60 pour l'avoir en m/s.`},{v:v*2,m:`tu as compté 2π·d par tour. Le périmètre du pignon vaut π·d, ou 2π·R.`},{v:v*1000,m:`tu as laissé le diamètre en millimètres : ta vitesse est en mm/s.`}]},
      {q:`Relève la course du portail dans la figure 1, puis détermine la durée d'une ouverture complète.`,nom:"durée d'ouverture",type:"num",ans:t,tolR:0.02,unit:"s",don,
        expl:`${F(`t = ${FRAC("course","V")}`)} = ${FRAC(Lc,S3(v))} = ${U(t,"s")}.`,
        lire:`Figure 1, exigence 1.1 : course de ${Lc} m.`,
        met:[`Le portail avance à vitesse constante : ${F(`t = ${FRAC("course","V")}`)}.`,`${F(`t = ${FRAC(Lc,S3(v))} = ${S3(t)} s`)}.`],
        piege:`Multiplier la course par la vitesse.`,
        ret:`À vitesse constante : ${F("d = V·t")}.`,
        diag:[{v:Lc*v,m:`tu as multiplié la course par la vitesse. La durée est la course divisée par la vitesse.`},{v:Tx,m:`tu as recopié la durée de l'exigence. On te demande la durée réelle, calculée avec la vitesse du portail.`}]},
      {q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,...fin,type:"red",don,
        elements:[{t:`Donne la durée d'ouverture calculée (environ ${S3(t)} s)`,p:1},{t:`Donne la durée exigée (moins de ${Tx} s)`,p:1},{t:`Compare les deux durées`,p:1},{t:`Conclut que l'exigence 1.1 ${oui?"est":"n'est pas"} satisfaite`,p:2}],
        modele:`Le portail s'ouvre en ${S3(t)} s. C'est ${cmp(t,Tx)} aux ${Tx} s exigées : l'exigence 1.1 ${oui?"est":"n'est pas"} satisfaite.`,
        iaPlus:`Résultat de la question précédente : durée d'une ouverture complète ${S3(t)} s. Exigence 1.1 : moins de ${Tx} s.`,
        expl:oui?`${S3(t)} s < ${Tx} s : l'exigence 1.1 est satisfaite.`:`${S3(t)} s > ${Tx} s : l'exigence 1.1 n'est pas satisfaite.`,
        lire:`Figure 1, exigence 1.1 : moins de ${Tx} s. Question précédente : ${S3(t)} s.`,
        met:[`On compare la durée calculée à la durée exigée, dans la même unité.`,`Durée d'ouverture : ${F(`${S3(t)} s`)} ; exigence : moins de ${F(`${Tx} s`)}.`,
          oui?`${S3(t)} < ${Tx} : l'exigence 1.1 est satisfaite.`:`${S3(t)} > ${Tx} : l'exigence 1.1 n'est pas satisfaite. Pour aller plus vite, il faut un pignon plus grand ou un rapport de réduction plus proche de 1.`],
        piege:`Comparer des grandeurs différentes (une vitesse et une durée), ou conclure sans citer les deux valeurs.`,
        ret:`Conclure = citer l'exigence, donner les deux valeurs, comparer, répondre.`}]; },

  /* étude D · axe de positionnement : avance par tour, résolution du codeur, impulsions sur la course, conclusion */
  ()=>{ const o=draw(()=>{ const p=rnd([2,4,5,8,10]), k=rnd([2,3,4,5]), n=rnd([100,200,360,500,1000]), Lc=rnd([200,300,400,500]), ex=rnd([2,5,10,20,50]), av=p/k, res=av/n*1000, imp=Lc*k*n/p; return {p,k,n,Lc,ex,av,res,imp}; }, o=>far(o.res,o.ex,0.12)&&Number.isInteger(o.imp)&&o.res>=0.5&&o.res<=60);
    const {p,k,n,Lc,ex,av,res,imp}=o, oui=res<=ex, s=rnd(["d'une machine de découpe laser","d'une imprimante 3D","d'un banc de mesure"]);
    const fig=DOC(1,`extrait du diagramme des exigences de l'axe ${s}`,d2Exig({reqs:[{id:"1.1",nom:"Précision",txt:`Le plus petit déplacement mesurable du chariot doit être inférieur ou égal à ${ex} µm.`},{id:"1.2",nom:"Course",txt:`Le chariot doit se déplacer sur une course de ${Lc} mm.`}]}))+
      DOC(2,"chaîne de puissance de l'axe",d2Chaine({blocs:[{t:"Moteur et codeur",l:[`Codeur : ${nf(n,0)} impulsions par tour`]},{t:"Réducteur",l:[R1(k)]},{t:"Vis et écrou",l:[`Pas ${p} mm`]},{t:"Chariot",l:[]}],liens:[["U","I"],[sb("N","m")],[sb("N","v")],["V"],false]}));
    const don=`exigence : ${ex} µm au plus ; course ${Lc} mm ; codeur ${n} impulsions/tour (arbre moteur) ; r = 1/${k} ; vis de pas ${p} mm`;
    const fin=oui?mcw(`L'exigence est satisfaite : le chariot avance de ${S3(res)} µm par impulsion, moins que les ${ex} µm exigés.`,
        [[`L'exigence n'est pas satisfaite : ${S3(res)} µm dépasse les ${ex} µm exigés.`,`compare les deux nombres : ${S3(res)} est plus petit que ${ex}.`],
         [`L'exigence est satisfaite, car le codeur délivre plus de ${ex} impulsions par tour.`,`on ne compare pas un nombre d'impulsions à une longueur. C'est le déplacement entre deux impulsions (${S3(res)} µm) qu'on compare aux ${ex} µm.`],
         ["On ne peut pas conclure sans connaître la vitesse du moteur.","le déplacement entre deux impulsions ne dépend pas de la vitesse : seulement du codeur, du réducteur et du pas de la vis."]])
      :mcw(`L'exigence n'est pas satisfaite : le chariot avance de ${S3(res)} µm par impulsion, plus que les ${ex} µm exigés.`,
        [[`L'exigence est satisfaite : ${S3(res)} µm est inférieur aux ${ex} µm exigés.`,`compare les deux nombres : ${S3(res)} est plus grand que ${ex}.`],
         [`L'exigence est satisfaite, car le codeur délivre plus de ${ex} impulsions par tour.`,`on ne compare pas un nombre d'impulsions à une longueur. C'est le déplacement entre deux impulsions (${S3(res)} µm) qu'on compare aux ${ex} µm.`],
         ["On ne peut pas conclure sans connaître la vitesse du moteur.","le déplacement entre deux impulsions ne dépend pas de la vitesse : seulement du codeur, du réducteur et du pas de la vis."]]);
    return [{fig,don,q:`À l'aide de la figure 2, détermine le déplacement du chariot lorsque le moteur fait un tour, en mm.`,nom:"avance par tour du moteur",type:"num",ans:av,tolR:0.01,unit:"mm",
        expl:`Un tour de moteur fait ${FRAC("1",k)} tour de vis : ${FRAC(p,k)} = ${U(av,"mm")}.`,
        lire:`Figure 2, bloc « Réducteur » : ${R1(k)} ; bloc « Vis et écrou » : pas de ${p} mm.`,
        met:[`Le pas est l'avance de l'écrou pour un tour de la vis : ${p} mm.`,`Pour un tour du moteur, la vis ne fait que ${FRAC("1",k)} de tour : ${F(`${FRAC(p,k)} = ${S3(av)} mm`)}.`],
        piege:`Oublier le réducteur : la vis tourne ${k} fois moins que le moteur.`,
        ret:`Vis-écrou : un pas par tour de vis.`,
        diag:[{v:p,m:`tu as donné le pas : c'est l'avance pour un tour de la vis. Pour un tour du moteur, la vis ne fait que ${FRAC("1",k)} de tour.`},{v:p*k,m:`tu as multiplié par ${k}. Le réducteur fait tourner la vis ${k} fois moins que le moteur : on divise.`}]},
      {q:`Le codeur est monté sur l'arbre du moteur. Déduis-en le déplacement du chariot entre deux impulsions, en micromètres (µm).`,nom:"déplacement entre deux impulsions",type:"num",ans:res,tolR:0.01,unit:"µm",don,
        expl:`${FRAC(`${S3(av)} mm`,nf(n,0))} = ${S3(av/n)} mm, soit ${U(res,"µm")}.`,
        lire:`Figure 2, bloc « Moteur et codeur » : ${nf(n,0)} impulsions par tour du moteur.`,
        met:[`En un tour du moteur, le chariot avance de ${S3(av)} mm et le codeur délivre ${nf(n,0)} impulsions.`,
          `Entre deux impulsions : ${F(`${FRAC(S3(av),nf(n,0))} = ${S3(av/n)} mm`)}.`,
          `1 mm = 1 000 µm : ${F(`${S3(av/n)} × 1 000 = ${S3(res)} µm`)}.`],
        piege:`Oublier la conversion : 1 mm = 1 000 µm.`,
        ret:`Plus petit déplacement mesurable = avance par tour divisée par le nombre d'impulsions par tour.`,
        diag:[{v:av/n,m:`ta valeur est en millimètres. La question demande des micromètres : 1 mm = 1 000 µm.`},{v:p/n*1000,m:`tu as oublié le réducteur : pour un tour du moteur, le chariot n'avance que de ${S3(av)} mm.`}]},
      {q:`Relève la course du chariot dans la figure 1, puis détermine le nombre d'impulsions comptées sur toute la course.`,nom:"impulsions sur la course",type:"num",ans:imp,tolR:0.005,unit:"impulsions",don,
        expl:`${FRAC(`${Lc} mm`,`${S3(av/n)} mm`)} = ${U(imp,"impulsions")}.`,
        lire:`Figure 1, exigence 1.2 : course de ${Lc} mm.`,
        met:[`Chaque impulsion correspond à ${S3(res)} µm, soit ${S3(av/n)} mm.`,`Sur ${Lc} mm : ${F(`${FRAC(Lc,S3(av/n))} = ${nf(imp,0)} impulsions`)}.`],
        piege:`Mélanger les unités : la course est en mm, le déplacement par impulsion en µm.`,
        ret:`Nombre d'impulsions = course divisée par le déplacement entre deux impulsions.`,
        diag:[{v:Lc/res,m:`tu as divisé des millimètres par des micromètres. Mets les deux longueurs dans la même unité.`},{v:Lc/p*n,m:`tu as oublié le réducteur : le moteur (et le codeur) fait ${k} tours pour un tour de vis.`}]},
      {q:`Conclus vis-à-vis de l'exigence 1.1. Rédige ta réponse.`,...fin,type:"red",don,
        elements:[{t:`Donne le déplacement du chariot entre deux impulsions (environ ${S3(res)} µm)`,p:1},{t:`Donne la valeur exigée (${ex} µm au plus)`,p:1},{t:`Compare les deux valeurs`,p:1},{t:`Conclut que l'exigence 1.1 ${oui?"est":"n'est pas"} satisfaite`,p:2}],
        modele:`Le plus petit déplacement mesurable est de ${S3(res)} µm. C'est ${cmp(res,ex)} aux ${ex} µm exigés : l'exigence 1.1 ${oui?"est":"n'est pas"} satisfaite.`,
        iaPlus:`Résultat des questions précédentes : déplacement du chariot entre deux impulsions ${S3(res)} µm. Exigence 1.1 : ${ex} µm au plus.`,
        expl:oui?`${S3(res)} µm ≤ ${ex} µm : l'exigence 1.1 est satisfaite.`:`${S3(res)} µm > ${ex} µm : l'exigence 1.1 n'est pas satisfaite.`,
        lire:`Figure 1, exigence 1.1 : ${ex} µm au plus. Deuxième question : ${S3(res)} µm entre deux impulsions.`,
        met:[`Le plus petit déplacement mesurable est celui qui sépare deux impulsions.`,`Il vaut ${F(`${S3(res)} µm`)} ; l'exigence demande ${F(`${ex} µm`)} au plus.`,
          oui?`${S3(res)} ≤ ${ex} : l'exigence 1.1 est satisfaite.`:`${S3(res)} > ${ex} : l'exigence 1.1 n'est pas satisfaite. Il faut un codeur avec plus d'impulsions par tour, ou une vis de pas plus petit.`],
        piege:`Se tromper de sens : ici, plus le déplacement entre deux impulsions est petit, meilleure est la précision.`,
        ret:`Conclure = citer l'exigence, donner les deux valeurs, comparer, répondre.`}]; }
];

{ const fiche=POOLS["meca-transmission"].fiche;
  POOLS["meca-transmission"]={titre:"Rapports, vitesses et couples",fiche,v2:true,count:{1:4,2:4,3:4},1:V2N1,2:V2N2,3:V2N3}; }

})();
