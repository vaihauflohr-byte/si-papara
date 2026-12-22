/* SI Papara — réservoir de questions « ener-moteur » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : ener-moteur (séparé de stockage_moteur.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
   Tout est encapsulé : seule l'entrée de POOLS est publiée. */
(function(){
"use strict";

/* ===== outils locaux ===== */
/* affichage à 3 chiffres significatifs, identique au contrôle de la page */
const S3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:6}); };
const U=(x,u)=>F(`${S3(x)}${u?" "+u:""}`);
/* tirage avec condition (évite les conclusions à la limite) */
const draw=(gen,ok)=>{ for(let i=0;i<20000;i++){ const v=gen(); if(ok(v)) return v; } throw new Error("tirage impossible"); };
const far=(x,ref,r)=>Math.abs(x-ref)/Math.abs(ref)>=(r||0.05);
const n4=x=>nf(x,4);
const YN=["Oui","Non"];
const W=N=>N*2*Math.PI/60, TPM=w=>w*60/(2*Math.PI);
/* arrondi à l'entier supérieur sans ambiguïté : partie décimale entre 0,1 et 0,9 */
const net=r=>{ const f=r-Math.floor(r); return f>=0.1&&f<=0.9; };
/* valeur « ronde » à 2 chiffres significatifs */
const nice=x=>{ const e=Math.pow(10,Math.floor(Math.log10(x))-1); return Math.round(x/e)*e; };
const ol=st=>`<ol style="margin:0;padding-left:1.4em">${st.map(x=>`<li>${x}</li>`).join("")}</ol>`;
const SUP={"0":"⁰","1":"¹","2":"²","3":"³","4":"⁴","5":"⁵","6":"⁶","7":"⁷","8":"⁸","9":"⁹","-":"⁻"};
/* écriture scientifique à 3 chiffres significatifs : 3,92·10¹² */
const sci=x=>{ let e=Math.floor(Math.log10(Math.abs(x))), m=Math.round(x/Math.pow(10,e)*100)/100; if(Math.abs(m)>=10){ m/=10; e++; } return `${nf(m,2)}·10${String(e).split("").map(c=>SUP[c]).join("")}`; };
const dot=(x,y)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="4.5" class="v-dot"/>`;
const borne=(x,y)=>`<circle cx="${x}" cy="${(+y).toFixed(1)}" r="4" class="v-wheel" style="stroke-width:1.6"/>`;
const box=(x,y,w,h,lines)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="v-box"/>`+multi(x+w/2,y+h/2-(lines.length-1)*7+4,lines,"v-smb","middle",14);
const poly=(pts,cls,st)=>`<polyline points="${pts.map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ")}" class="${cls}"${st?` style="${st}"`:""}/>`;

/* ===== figures : stockage ===== */
/* pack d'éléments : o.ns en série par branche, o.np branches en parallèle ; o.kind "cap" : supercondensateurs ;
   o.cap : titre ; o.U : texte de la flèche de tension ; o.lab : légende. Au-delà de 6 en série ou 4 en parallèle : pointillés. */
function fx_stock_pack(o){
  const ns=o.ns, np=o.np, sc=o.kind==="cap";
  const cols=ns<=6?[...Array(ns).keys()].map(i=>({i})):[{i:0},{i:1},{dots:1},{i:ns-2},{i:ns-1}];
  const rows=np<=4?[...Array(np).keys()].map(j=>({j})):[{j:0},{j:1},{dots:1},{j:np-1}];
  const xL=62, xR=338, pitch=(xR-xL)/cols.length, w=Math.min(38,pitch-14), top=(o.cap?26:0)+(ns>6?42:20), dy=36;
  const X=k=>xL+pitch*(k+0.5), Y=r=>top+dy*r, yA=Y(0), yZ=Y(rows.length-1), ym=np===1?yA:(yA+yZ)/2;
  const plate=(x,y)=>`<line x1="${x.toFixed(1)}" y1="${y-10}" x2="${x.toFixed(1)}" y2="${y+10}" class="v-ink" style="stroke-width:2.8"/>`;
  let s=o.cap?T(200,18,o.cap,"v-cap","middle"):"";
  if(ns>6) s+=cote(X(0)-w/2,X(cols.length-1)+w/2+(sc?0:3),top-16,`${ns} ${sc?"supercondensateurs":"cellules"} en série`);
  rows.forEach((r,ri)=>{ const y=Y(ri);
    if(r.dots){ s+=T(200,y+6,"⋮","v-lab","middle")+T(214,y+4,`${np} branches`,"v-cap"); return; }
    let x=xL;
    cols.forEach((c,ci)=>{ const cx=X(ci);
      if(c.dots){ const a=cx-pitch/2+5, b=cx+pitch/2-5; s+=L(x,y,a,y)+L(a,y,b,y,"v-dash")+T(cx,y+16,"…","v-lab s","middle"); x=b; return; }
      const a=cx-w/2, b=cx+w/2; s+=L(x,y,a,y);
      if(sc){ s+=L(a,y,cx-3,y)+plate(cx-3,y)+plate(cx+3,y)+L(cx+3,y,b,y); x=b; }
      else { s+=`<rect x="${a.toFixed(1)}" y="${y-8}" width="${w.toFixed(1)}" height="16" rx="3" class="v-body"/><rect x="${b.toFixed(1)}" y="${y-4}" width="3" height="8" class="v-box"/>`+T(b-7,y+4,"+","v-sm","middle"); x=b+3; }
    });
    s+=L(x,y,xR,y);
    if(np>1) s+=`<circle cx="${xL}" cy="${y}" r="2.6" class="v-pt"/><circle cx="${xR}" cy="${y}" r="2.6" class="v-pt"/>`;
  });
  rows.forEach((r,ri)=>{ if(ri===0) return; const c=(r.dots||rows[ri-1].dots)?"v-dash":"v-ink"; s+=L(xL,Y(ri-1),xL,Y(ri),c)+L(xR,Y(ri-1),xR,Y(ri),c); });
  s+=L(xL,ym,38,ym)+L(xR,ym,362,ym)+borne(34,ym)+borne(366,ym)+T(18,ym+5,"−","v-lab","middle")+T(382,ym+5,"+","v-lab","middle");
  const yU=yZ+32; s+=L(34,ym+4,34,yU,"v-dash")+L(366,ym+4,366,yU,"v-dash")+L(40,yU,358,yU,"v-el","a")+T(200,yU-7,o.U||"U","v-lab a","middle");
  if(o.lab) s+=T(200,yU+22,o.lab,"v-cap","middle");
  return svg(yU+(o.lab?32:12),s,`Pack de ${sc?"supercondensateurs":"cellules"} : ${np} branche${np>1?"s":""} en parallèle de ${ns} éléments en série`);
}
/* courbe de décharge U(Q) : Uf pleine charge, plateau Up0 → Up1, tension de coupure Uc atteinte pour Q = Qc (modèle lisse, décroissant) */
const dechU=(c,x)=>{ const u=x/c.Qc, Kn=(c.Up1-c.Uc)/(1-Math.exp(-1/0.06)); return c.Up0-(c.Up0-c.Up1)*u+(c.Uf-c.Up0)*Math.exp(-u/0.05)-Kn*(Math.exp((u-1)/0.06)-Math.exp(-1/0.06)); };
/* o : paramètres de dechU + axes x1, xs, y0, y1, ys ; o.cut : coupure en tirets (o.cutPt : point marqué) ; o.mark : {x, lab} point marqué avec projections */
function fx_stock_dech(o){
  const X0=62, Y0=206, Wd=296, Hd=164, sx=Wd/o.x1, sy=Hd/(o.y1-o.y0), X=x=>X0+x*sx, Y=u=>Y0-(u-o.y0)*sy;
  let s="";
  for(let k=0;k*o.xs<=o.x1+1e-9;k++){ const x=k*o.xs; s+=L(X(x),Y0,X(x),Y0-Hd,"v-grid")+T(X(x),Y0+16,nf(x,2),"v-lab s","middle"); }
  for(let k=0;o.y0+k*o.ys<=o.y1+1e-9;k++){ const u=o.y0+k*o.ys; s+=L(X0,Y(u),X0+Wd,Y(u),"v-grid")+T(X0-6,Y(u)+4,nf(u,2),"v-lab s","end"); }
  s+=L(X0,Y0,X0+Wd+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-16,"v-ink","k");
  const pts=[]; let prev=null;
  for(let i=0;i<=300;i++){ const x=o.x1*i/300, u=dechU(o,x);
    if(u<o.y0){ if(prev){ const f=(prev[1]-o.y0)/(prev[1]-u); pts.push([X(prev[0]+f*(x-prev[0])),Y(o.y0)]); } break; }
    pts.push([X(x),Y(u)]); prev=[x,u]; }
  s+=poly(pts,"v-curve");
  if(o.cut){ const yc=Y(o.Uc); s+=L(X0,yc,X0+Wd,yc,"v-dash");
    s+=o.mark?T(X0+Wd-4,yc-6,`U_c = ${nf(o.Uc,2)} V`,"v-cap","end"):T(X0+6,yc-6,`U_c = ${nf(o.Uc,2)} V`,"v-cap");
    if(o.cutPt) s+=L(X(o.Qc),yc,X(o.Qc),Y0,"v-dash")+dot(X(o.Qc),yc); }
  if(o.mark){ const x=X(o.mark.x), y=Y(dechU(o,o.mark.x)); s+=L(x,y,x,Y0,"v-dash")+L(X0,y,x,y,"v-dash")+dot(x,y)+T(x+7,y-9,o.mark.lab||"A","v-lab"); }
  s+=T(X0+6,Y0-Hd-6,"U (V)","v-cap")+T(X0+Wd+12,Y0+34,o.xl||"Q déchargée (Ah)","v-cap","end");
  return svg(248,s,"Courbe de décharge : tension de la batterie en fonction de la charge déjà fournie");
}
/* taux de charge (%) en fonction du temps : o.pts [[t, %]], o.tmax, o.ts, o.th (seuil en tirets), o.marks [{t, s, lab, dx, dy}] */
function fx_stock_soc(o){
  const X0=58, Y0=206, Wd=300, Hd=160, sx=Wd/o.tmax, sy=Hd/100, X=t=>X0+t*sx, Y=v=>Y0-v*sy, nt=Math.round(o.tmax/o.ts), ls=nt>12?2:1;
  let s="";
  for(let k=0;k<=nt;k++){ const t=k*o.ts; s+=L(X(t),Y0,X(t),Y0-Hd,"v-grid"); if(k%ls===0) s+=T(X(t),Y0+16,nf(t,1),"v-lab s","middle"); }
  for(let v=0;v<=100;v+=10){ s+=L(X0,Y(v),X0+Wd,Y(v),"v-grid"); if(v%20===0) s+=T(X0-6,Y(v)+4,String(v),"v-lab s","end"); }
  s+=L(X0,Y0,X0+Wd+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-18,"v-ink","k");
  if(o.th!=null) s+=L(X0,Y(o.th),X0+Wd,Y(o.th),"v-dash")+T(X0+Wd+4,Y(o.th)+4,`${o.th} %`,"v-cap");
  s+=poly(o.pts.map(p=>[X(p[0]),Y(p[1])]),"v-curve");
  (o.marks||[]).forEach(m=>{ s+=dot(X(m.t),Y(m.s))+T(X(m.t)+(m.dx==null?6:m.dx),Y(m.s)+(m.dy==null?-8:m.dy),m.lab,"v-lab"); });
  s+=T(X0+Wd+12,Y0+34,"t (h)","v-cap","end")+T(X0+8,Y0-Hd-26,"taux de charge (%)","v-cap");
  return svg(244,s,"Taux de charge de la batterie en fonction du temps");
}
/* station de transfert d'énergie par pompage : o.H texte de la cote de dénivelé */
function fx_stock_step(o){
  let s=`<path d="M4 62 L22 62 L36 98 L146 98 L160 62 L176 62 L292 196 L306 196 L318 230 L374 230 L386 196 L396 196" class="v-ink"/>`;
  s+=`<path d="M27 70 L36 98 L146 98 L157 70 Z" class="v-block"/><path d="M309 206 L318 230 L374 230 L382 206 Z" class="v-block"/>`;
  s+=poly([[150,92],[212,160],[244,176]],"v-ink","stroke-width:5")+box(234,160,82,38,["groupe","pompe-turbine"])+poly([[314,188],[330,188],[330,206]],"v-ink","stroke-width:5");
  s+=T(92,52,"réservoir haut","v-cap","middle")+T(346,250,"réservoir bas","v-cap","middle")+T(158,128,"conduite forcée","v-cap","end");
  s+=L(157,70,396,70,"v-dash")+L(382,206,396,206,"v-dash");
  s+=`<line x1="390" y1="70" x2="390" y2="206" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(384,142,o.H||"H","v-cap","end");
  return svg(262,s,"Station de transfert d'énergie par pompage : réservoir haut, conduite forcée, groupe pompe-turbine, réservoir bas");
}
/* chaîne de blocs : o.b = [{t:[lignes], v:[lignes sous le bloc]}], o.cap */
function blocs(o){
  const n=o.b.length, gap=18, w=(392-gap*(n-1))/n; let s="";
  o.b.forEach((b,i)=>{ const x=4+i*(w+gap); s+=box(x,28,w,46,b.t); if(i<n-1) s+=L(x+w,51,x+w+gap-1,51,b.c||"v-el",b.m||"a"); s+=multi(x+w/2,92,b.v||[],"v-sm","middle",14); });
  if(o.cap) s+=T(200,18,o.cap,"v-cap","middle");
  return svg(92+14*Math.max(...o.b.map(b=>(b.v||[]).length)),s,o.alt||"Chaîne de conversion de l'énergie");
}
function fx_stock_chaine(o){ return blocs(o); }

/* ===== figures : moteurs ===== */
/* schéma équivalent de l'induit : R en série avec la f.é.m. E ; o.U, o.I, o.R, o.E, o.RI : textes ; o.gen : génératrice (courant inversé) */
function fx_mot_schema(o){
  const xa=128, xb=262, yt=40, yb=200, ym=160, lc=t=>/=/.test(t||"")?" s":"";
  let s=L(xa,yt,xb,yt)+L(xb,yt,xb,68)+L(xb,112,xb,ym-20)+L(xb,ym+20,xb,yb)+L(xb,yb,xa,yb)+borne(xa,yt)+borne(xa,yb);
  s+=`<rect x="${xb-9}" y="68" width="18" height="44" class="v-box"/><circle cx="${xb}" cy="${ym}" r="20" class="v-wheel"/>`+L(xb,ym-20,xb,ym+20,"v-thin");
  s+=T(xb-16,95,o.R||"R","v-lab"+lc(o.R),"end");
  s+=L(xa-18,yb-8,xa-18,yt+8,"v-el","a")+T(xa-26,(yt+yb)/2+5,o.U||"U","v-lab a"+lc(o.U),"end");
  s+=(o.gen?L(xb+24,70,xb+24,110,"v-el","a"):L(xb+24,110,xb+24,70,"v-el","a"))+T(xb+32,95,o.RI||"R·I","v-lab a"+lc(o.RI));
  s+=L(xb+24,ym+18,xb+24,ym-18,"v-el","a")+T(xb+32,ym+5,o.E||"E","v-lab a"+lc(o.E));
  s+=(o.gen?L(222,yt,168,yt,"v-t","c"):L(168,yt,222,yt,"v-t","c"))+T(195,yt-10,o.I||"I","v-lab c"+lc(o.I),"middle");
  s+=T(200,yb+26,o.gen?"génératrice : le courant sort par la borne +":"moteur : convention récepteur","v-cap","middle");
  return svg(yb+36,s,o.gen?"Schéma équivalent de la machine à courant continu fonctionnant en génératrice":"Schéma équivalent de l'induit d'un moteur à courant continu : résistance R en série avec la force électromotrice E");
}
/* caractéristiques C(N) : axes o.x1, o.xs (tr/min), o.y1, o.ys (N·m) ;
   o.mot : [{Cd, N0, lab, lp:[N,C], a, cls, dash, num, np:[N,C]}] ; o.load : {type:"c", C} ou {type:"q", a} (C = a·N²), lab, lp, la ; o.P : [N, C] */
function fx_mot_carac(o){
  const X0=62, Y0=206, Wd=296, Hd=164, sx=Wd/o.x1, sy=Hd/o.y1, X=n=>X0+n*sx, Y=c=>Y0-c*sy;
  let s="";
  for(let k=0;k*o.xs<=o.x1+1e-9;k++){ const n=k*o.xs; s+=L(X(n),Y0,X(n),Y0-Hd,"v-grid")+T(X(n),Y0+16,nf(n,0),"v-lab s","middle"); }
  for(let k=0;k*o.ys<=o.y1+1e-9;k++){ const c=k*o.ys; s+=L(X0,Y(c),X0+Wd,Y(c),"v-grid")+T(X0-6,Y(c)+4,nf(c,2),"v-lab s","end"); }
  s+=L(X0,Y0,X0+Wd+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-16,"v-ink","k");
  const ld=o.load;
  if(ld){ if(ld.type==="c") s+=L(X0,Y(ld.C),X0+Wd,Y(ld.C),"v-t");
    else { const pts=[]; for(let i=0;i<=160;i++){ const n=o.x1*i/160, c=ld.a*n*n; if(c>o.y1){ pts.push([X(Math.sqrt(o.y1/ld.a)),Y(o.y1)]); break; } pts.push([X(n),Y(c)]); } s+=poly(pts,"v-t"); }
    if(ld.lab) s+=T(X(ld.lp[0]),Y(ld.lp[1]),ld.lab,"v-lab c s",ld.la||"start"); }
  (o.mot||[]).forEach(m=>{ s+=`<line x1="${X(0).toFixed(1)}" y1="${Y(m.Cd).toFixed(1)}" x2="${X(m.N0).toFixed(1)}" y2="${Y(0).toFixed(1)}" class="${m.cls||"v-curve"}"${m.dash?' style="stroke-dasharray:7 5"':""}/>`; });
  (o.mot||[]).forEach(m=>{ if(m.lab) s+=T(X(m.lp[0]),Y(m.lp[1]),m.lab,"v-lab a s",m.a||"start"); if(m.num) s+=numLab(X(m.np[0]),Y(m.np[1]),m.num); });
  if(o.P) s+=dot(X(o.P[0]),Y(o.P[1]))+(o.Plab?T(X(o.P[0])+8,Y(o.P[1])-9,o.Plab,"v-lab"):"");
  s+=T(X0+6,Y0-Hd-6,"C (N·m)","v-cap")+T(X0+Wd+12,Y0+34,"N (tr/min)","v-cap","end");
  return svg(248,s,"Caractéristiques couple-vitesse du moteur et de la charge");
}
/* chronogramme des impulsions de commande : o.T période (ms), o.th durée à l'état haut, o.n périodes affichées, o.ts pas de la grille (ms) */
function fx_mot_impuls(o){
  const X0=56, Y0=150, Wd=310, Hd=86, tmax=o.n*o.T, sx=Wd/tmax, X=t=>X0+t*sx, yh=Y0-Hd*0.8, nt=Math.round(tmax/o.ts), ls=nt>12?2:1;
  let s="";
  for(let k=0;k<=nt;k++){ const t=k*o.ts; s+=L(X(t),Y0,X(t),Y0-Hd,"v-grid"); if(k%ls===0) s+=T(X(t),Y0+16,nf(t,2),"v-lab s","middle"); }
  s+=L(X0,yh,X0+Wd,yh,"v-grid")+L(X0,Y0,X0+Wd+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-14,"v-ink","k");
  const p=[[X(0),Y0]]; for(let k=0;k<o.n;k++){ const t0=k*o.T; p.push([X(t0),Y0],[X(t0),yh],[X(t0+o.th),yh],[X(t0+o.th),Y0]); } p.push([X(tmax),Y0]);
  s+=poly(p,"v-curve")+T(X0-6,yh+4,"5","v-lab s","end");
  s+=T(X0+6,Y0-Hd-4,"u (V)","v-cap")+T(X0+Wd+12,Y0+34,"t (ms)","v-cap","end");
  return svg(Y0+44,s,"Impulsions de commande envoyées au driver du moteur pas à pas");
}
/* plaque signalétique : o.t titre, o.rows [[gauche, droite], …] */
function fx_mot_plaque(o){
  const x=44, w=312, y=8, h=52+24*o.rows.length;
  let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="v-box"/><rect x="${x+6}" y="${y+6}" width="${w-12}" height="${h-12}" rx="4" class="v-thin"/>`;
  [[x+14,y+14],[x+w-14,y+14],[x+14,y+h-14],[x+w-14,y+h-14]].forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3" class="v-piv"/>`);
  s+=T(200,y+30,o.t,"v-smb","middle")+L(x+26,y+38,x+w-26,y+38,"v-thin");
  o.rows.forEach((r,i)=>{ const yy=y+60+24*i; s+=T(x+30,yy,r[0],"v-lab s")+(r[1]?T(x+w/2+14,yy,r[1],"v-lab s"):""); });
  return svg(h+16,s,"Plaque signalétique du moteur");
}
/* bilan des puissances : o.Pa, o.Pu, o.PJ, o.Pm (textes) */
function fx_mot_bilan(o){
  let s=rbox(150,34,100,46,["moteur"]);
  s+=L(18,57,148,57,"v-el","a")+T(83,47,o.Pa,"v-lab a s","middle")+T(83,76,"électrique","v-cap","middle");
  s+=L(252,57,382,57,"v-me","c")+T(317,47,o.Pu,"v-lab c s","middle")+T(317,76,"mécanique","v-cap","middle");
  s+=L(176,80,176,128,"v-f","f")+T(170,146,o.PJ,"v-lab s","end")+L(224,80,224,128,"v-f","f")+T(230,146,o.Pm,"v-lab s");
  s+=T(170,162,"pertes Joule","v-cap","end")+T(230,162,"pertes mécaniques","v-cap");
  return svg(172,s,"Bilan des puissances du moteur : puissance absorbée, pertes, puissance utile");
}

/* ===== figures ajoutées pour illustrer les questions : objets réels des énoncés (préfixe f2_mot_) ===== */
/* texte avec indice : f2_mot_ix("I","d"," = ?") */
const f2_mot_ix=(a,b,r)=>`${a}<tspan dy="3.5" font-size="75%">${b}</tspan><tspan dy="-3.5">${r||""}</tspan>`;
/* flèche courbe en arc d'ellipse (3/4 de tour) : centre (x, y), demi-axes rx, ry ; d = 1 ou −1 (sens) */
function f2_mot_ell(x,y,rx,ry,cls,mk,d){ const a0=d>0?-120:-60, a1=d>0?125:55, P=a=>[x+rx*Math.cos(rad(a)),y+ry*Math.sin(rad(a))], p=P(a0), q=P(a1);
  return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 ${d>0?1:0} ${q[0].toFixed(1)} ${q[1].toFixed(1)}" class="${cls}" marker-end="url(#m-${mk})"/>`; }
/* rotation ou couple autour d'un arbre horizontal vu de côté */
const f2_mot_arc=(x,y,ry,cls,mk,d)=>f2_mot_ell(x,y,ry*0.42,ry,cls,mk,d);
/* arc de cercle fléché (vue de face), de a0 à a1 en degrés (sens horaire à l'écran si a1 > a0) */
function f2_mot_circ(x,y,r,a0,a1,cls,mk){ const P=a=>[x+r*Math.cos(rad(a)),y+r*Math.sin(rad(a))], p=P(a0), q=P(a1);
  return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?1:0} ${q[0].toFixed(1)} ${q[1].toFixed(1)}" class="${cls}"${mk?` marker-end="url(#m-${mk})"`:""}/>`; }
/* moteur vu de côté : x arrière du corps, y axe ; o.w longueur, o.h diamètre, o.sh longueur d'arbre, o.lab texte,
   o.pap : moteur pas à pas (corps carré), o.bornes:false : pas de bornes (fils dessinés à part) ; bornes en (x − 6, y ± 0,3·h) */
function f2_mot_M(x,y,o){ o=o||{}; const w=o.w||100, h=o.h||56, sh=o.sh==null?40:o.sh, t=y-h/2;
  let s=`<rect x="${x}" y="${t}" width="${w}" height="${h}" rx="${o.pap?3:9}" class="v-body"/>`;
  if(o.pap) s+=`<rect x="${x}" y="${t}" width="${(w*0.2).toFixed(1)}" height="${h}" rx="3" class="v-block"/><rect x="${(x+w*0.8).toFixed(1)}" y="${t}" width="${(w*0.2).toFixed(1)}" height="${h}" rx="3" class="v-block"/>`;
  else s+=L(x+w*0.16,t+2,x+w*0.16,t+h-2,"v-thin")+L(x+w*0.84,t+2,x+w*0.84,t+h-2,"v-thin");
  s+=`<rect x="${x+w}" y="${(y-h*0.24).toFixed(1)}" width="8" height="${(h*0.48).toFixed(1)}" rx="2" class="v-box"/>`;
  if(sh) s+=`<rect x="${x+w+8}" y="${y-4}" width="${sh}" height="8" rx="2" class="v-box"/>`;
  if(o.bornes!==false) [-1,1].forEach(k=>{ s+=`<rect x="${x-6}" y="${(y+k*h*0.3-4).toFixed(1)}" width="6" height="8" class="v-box"/>`; });
  if(o.lab) s+=T(x+w/2,y+4,o.lab,"v-smb","middle");
  return s; }
/* symbole de pile à n éléments, vertical : axe x, haut y ; la plaque longue est la borne + (en haut si plusHaut) */
function f2_mot_pile(x,y,n,plusHaut){ let s=""; for(let i=0;i<2*n;i++){ const yy=y+6*i; s+=((i%2===0)===plusHaut)?L(x-15,yy,x+15,yy,"v-ink"):`<line x1="${x-8}" y1="${yy}" x2="${x+8}" y2="${yy}" class="v-ink" style="stroke-width:3.4"/>`; } return s; }
/* batterie (objet) : boîtier, bornes + (haut) et − (bas) à droite, en (x + w + 5, y + h/4) et (x + w + 5, y + 3h/4) */
function f2_mot_batt(x,y,w,h,lines){ let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="v-body"/>`;
  [0.25,0.75].forEach((f,i)=>{ s+=`<rect x="${x+w}" y="${(y+h*f-4).toFixed(1)}" width="5" height="8" class="v-box"/>`+T(x+w-7,y+h*f+4,i?"−":"+","v-sm","middle"); });
  return s+multi(x+(w-12)/2,y+h/2-(lines.length-1)*6.5+4,lines,"v-smb","middle"); }

/* N1 f.é.m. : moteur qui tourne et modèle électrique de son induit ; o.N, o.k, o.E */
function f2_mot_fem(o){
  let s=f2_mot_M(24,98,{w:110,h:64,sh:64,lab:"moteur"})+f2_mot_arc(178,98,24,"v-n","a",1)+T(178,58,o.N,"v-lab a s","middle")+T(79,154,o.k,"v-cap","middle");
  const xb=306;
  s+=`<rect x="248" y="8" width="146" height="196" rx="8" class="v-dash"/>`+T(321,26,"modèle électrique","v-cap","middle");
  s+=borne(xb,44)+L(xb,48,xb,62)+`<rect x="${xb-9}" y="62" width="18" height="40" class="v-box"/>`+L(xb,102,xb,124);
  s+=`<circle cx="${xb}" cy="144" r="20" class="v-wheel"/>`+L(xb,124,xb,164,"v-thin")+L(xb,164,xb,182)+borne(xb,186);
  s+=T(xb-16,87,"R","v-lab s","end")+L(xb+28,162,xb+28,126,"v-el","a")+T(xb+36,149,o.E,"v-lab a s");
  return svg(212,s,"Moteur à courant continu en rotation et modèle électrique de son induit : résistance R en série avec la force électromotrice E");
}
/* N1 couple et courant : moteur alimenté entraînant une roue de robot (o.load "roue") ou un treuil ; o.I, o.C, o.k */
function f2_mot_couple(o){
  const y=100, roue=o.load==="roue";
  let s=L(18,82,144,82)+L(18,118,144,118)+borne(14,82)+borne(14,118)+T(14,68,"+","v-lab s","middle")+T(14,140,"−","v-lab s","middle");
  s+=L(40,82,100,82,"v-t","c")+T(70,72,o.I,"v-lab c s","middle");
  s+=f2_mot_M(150,y,{w:104,h:60,sh:roue?70:64})+T(202,150,o.k,"v-cap","middle");
  if(roue) s+=`<rect x="332" y="36" width="22" height="128" rx="9" class="v-wheel"/>`+T(343,184,"roue du robot","v-cap","middle");
  else s+=`<rect x="326" y="72" width="34" height="56" rx="3" class="v-body"/><rect x="321" y="60" width="6" height="80" rx="2" class="v-box"/><rect x="359" y="60" width="6" height="80" rx="2" class="v-box"/>`+L(343,128,343,150)+`<rect x="320" y="150" width="46" height="30" rx="3" class="v-block"/>`+T(343,169,"charge","v-sm","middle")+T(343,40,"treuil","v-cap","middle");
  s+=f2_mot_arc(298,y,24,"v-t","c",1)+T(320,60,o.C,"v-lab c s","end");
  return svg(194,s,roue?"Moteur à courant continu d'un robot entraînant une roue : courant absorbé et couple sur l'arbre":"Moteur à courant continu entraînant un treuil qui lève une charge : courant absorbé et couple sur l'arbre");
}
/* N1 pertes Joule : induit parcouru par le courant, la résistance chauffe ; o.R, o.I */
function f2_mot_joule(o){
  const xa=106, xb=236, yt=40, yb=200;
  let s=borne(xa,yt)+borne(xa,yb)+L(xa+4,yt,xb,yt)+L(xb,yt,xb,60)+`<rect x="${xb-10}" y="60" width="20" height="62" class="v-box"/>`+L(xb,122,xb,140);
  s+=`<circle cx="${xb}" cy="160" r="20" class="v-wheel"/>`+L(xb,140,xb,180,"v-thin")+L(xb,180,xb,yb)+L(xb,yb,xa+4,yb);
  s+=L(130,yt,184,yt,"v-t","c")+T(157,yt-10,o.I,"v-lab c s","middle")+T(xb-18,96,o.R,"v-lab s","end");
  s+=L(xb-30,178,xb-30,142,"v-el","a")+T(xb-38,165,"E","v-lab a s","end");
  [70,91,112].forEach(y=>{ s+=`<path d="M${xb+16} ${y} q6 -7 12 0 t12 0 t12 0 t12 0" class="v-t"/>`; });
  s+=T(xb+70,86,"chaleur","v-cap")+T(xb+70,104,f2_mot_ix("P","J"," = ?"),"v-lab c s")+T(200,226,"induit (bobinage du rotor) d'un moteur à courant continu","v-cap","middle");
  return svg(236,s,"Induit d'un moteur à courant continu : la résistance R parcourue par le courant I chauffe");
}
/* N1 démarrage : pile, interrupteur K qu'on vient de fermer, modèle du moteur ; o.U, o.R, o.I, o.cap */
function f2_mot_demar(o){
  const xp=58, yt=50, yb=200, xb=294;
  let s=f2_mot_pile(xp,112,3,true)+T(xp-20,117,"+","v-lab s","end")+L(xp,112,xp,yt)+L(xp,yt,118,yt)+`<circle cx="118" cy="${yt}" r="3" class="v-pt"/><circle cx="158" cy="${yt}" r="3" class="v-pt"/>`+L(118,yt,158,yt)+L(158,yt,xb,yt)+T(138,yt-12,"K fermé","v-cap","middle");
  s+=L(xb,yt,xb,72)+`<rect x="${xb-9}" y="72" width="18" height="44" class="v-box"/>`+L(xb,116,xb,138)+`<circle cx="${xb}" cy="158" r="20" class="v-wheel"/>`+L(xb,138,xb,178,"v-thin")+L(xb,178,xb,yb)+L(xb,yb,xp,yb)+L(xp,yb,xp,142);
  s+=L(94,150,94,104,"v-el","a")+T(102,132,o.U,"v-lab a s");
  s+=L(184,yt,238,yt,"v-t","c")+T(211,yt-10,o.I,"v-lab c s","middle");
  s+=`<rect x="262" y="28" width="132" height="190" rx="8" class="v-dash"/>`+T(352,44,"moteur","v-cap","middle");
  s+=T(xb+16,99,o.R,"v-lab s")+L(xb+30,176,xb+30,140,"v-el","a")+T(xb+38,163,"E","v-lab a s");
  if(o.cap) s+=T(392,236,o.cap,"v-cap","end");
  return svg(o.cap?244:226,s,"Moteur à courant continu mis sous tension par la fermeture de l'interrupteur K");
}
/* N1 vitesse à vide : arbre libre ; o.U, o.N, o.k */
function f2_mot_vide(o){
  const y=96;
  let s=L(18,78,154,78)+L(18,114,154,114)+borne(14,78)+borne(14,114)+T(14,64,"+","v-lab s","middle")+T(14,136,"−","v-lab s","middle");
  s+=L(32,78,76,78,"v-t","c")+T(54,68,"I ≈ 0","v-lab c s","middle")+L(126,110,126,82,"v-el","a")+T(116,100,o.U,"v-lab a s","end");
  s+=f2_mot_M(160,y,{w:104,h:60,sh:84})+f2_mot_arc(318,y,24,"v-n","a",1)+T(318,56,o.N,"v-lab a s","middle");
  s+=T(212,150,"arbre libre : le moteur tourne à vide","v-cap","middle")+T(212,166,o.k,"v-cap","middle");
  return svg(176,s,"Moteur à courant continu alimenté, arbre libre : fonctionnement à vide");
}
/* N1 cours : le robot sumo A pousse de plus en plus fort ; circuit d'un de ses moteurs (U, I, Ω) */
function f2_mot_sumo(){
  const xp=58;
  let s=`<rect x="20" y="6" width="214" height="110" rx="8" class="v-dash"/>`;
  s+=f2_mot_pile(xp,44,3,true)+L(xp,44,xp,26)+L(xp,26,170,26)+L(170,26,170,39)+`<circle cx="170" cy="59" r="20" class="v-wheel"/>`+T(170,64,"M","v-lab","middle")+L(170,79,170,90)+L(170,90,xp,90)+L(xp,90,xp,74);
  s+=L(88,80,88,38,"v-f","f")+T(96,63,"U","v-lab s")+L(102,26,146,26,"v-f","f")+T(124,19,"I","v-lab s","middle");
  s+=f2_mot_circ(170,59,29,-55,55,"v-f","f")+T(205,63,"Ω","v-lab s")+T(226,108,"un moteur du robot A","v-cap","end");
  s+=ground(20,380,210)+`<rect x="64" y="156" width="120" height="36" rx="6" class="v-body"/><path d="M184 160 L200 208 L184 208 Z" class="v-block"/>`;
  s+=`<rect x="216" y="156" width="120" height="36" rx="6" class="v-body"/><path d="M216 160 L200 208 L216 208 Z" class="v-block"/>`;
  [92,156,244,308].forEach(x=>{ s+=`<circle cx="${x}" cy="200" r="10" class="v-wheel"/>`; });
  s+=T(124,180,"A","v-lab","middle")+T(276,180,"B","v-lab","middle")+L(96,142,176,142,"v-f","f")+T(136,132,"poussée de plus en plus forte","v-cap","middle");
  return svg(222,s,"Le robot sumo A pousse le robot B de plus en plus fort ; circuit d'un moteur de A avec sa tension U, son courant I et sa vitesse Ω");
}
/* N1 cours : tapis roulant, tambour moteur alimenté par une batterie à travers un bloc inconnu */
function f2_mot_tapis(){
  const xh=200, xt=366, yc=97, r=22, xw=xh-Math.sqrt(r*r-13.5*13.5);
  let s=f2_mot_batt(6,70,66,54,["batterie"])+L(77,83.5,98,83.5)+L(77,110.5,98,110.5)+`<rect x="98" y="68" width="54" height="58" rx="4" class="v-boxq"/>`+T(125,106,"?","v-q","middle");
  s+=L(152,83.5,xw,83.5)+L(152,110.5,xw,110.5);
  s+=L(xh,yc-r,xt,yc-r)+L(xh,yc+r,xt,yc+r)+`<circle cx="${xh}" cy="${yc}" r="${r}" class="v-wheel"/>`+T(xh,yc+5,"M","v-lab","middle")+`<circle cx="${xt}" cy="${yc}" r="${r}" class="v-wheel"/>`+piv(xt,yc);
  [[236,270],[296,330]].forEach(b=>{ s+=`<rect x="${b[0]}" y="${yc-r-26}" width="${b[1]-b[0]}" height="26" rx="2" class="v-block"/>`; });
  s+=L(250,32,322,32,"v-f","f")+T(286,22,"vitesse à faire varier","v-cap","middle");
  s+=T(xh,140,"tambour moteur","v-cap","middle")+T(300,158,"couple résistant constant","v-cap","middle");
  return svg(168,s,"Tapis roulant entraîné par un moteur à courant continu, alimenté par une batterie à travers un bloc inconnu");
}
/* N1 cours : pile et moteur, puis polarité inversée */
function f2_mot_polar(){
  let s=L(200,10,200,150,"v-dash");
  const pan=(x0,plusHaut,sens)=>{ const xp=x0+46, xm=x0+132;
    let p=f2_mot_pile(xp,58,3,plusHaut)+L(xp,58,xp,30)+L(xp,30,xm,30)+L(xm,30,xm,52)+`<circle cx="${xm}" cy="74" r="22" class="v-wheel"/>`+T(xm,79,"M","v-lab","middle")+L(xm,96,xm,118)+L(xm,118,xp,118)+L(xp,118,xp,88);
    p+=T(xp+20,plusHaut?63:93,"+","v-lab s")+T(xp+20,plusHaut?93:63,"−","v-lab s")+T(xm-8,46,"A","v-lab s","end")+T(xm-8,114,"B","v-lab s","end");
    return p+(sens?f2_mot_circ(xm,74,32,-50,50,"v-n","a"):T(xm+46,84,"?","v-q","middle")); };
  s+=pan(0,true,true)+pan(200,false,false)+T(100,146,"branchement de départ","v-cap","middle")+T(300,146,"polarité inversée","v-cap","middle");
  return svg(156,s,"Moteur à courant continu alimenté par une pile, puis avec la polarité de la pile inversée");
}
/* N1 pas à pas, vu de face avec une aiguille sur l'arbre ; o.mode "pas" | "angle" | "inconnu" ;
   o.th (pas en °), o.tot (angle en °), o.l1 / o.l2 (textes des impulsions), o.lab (étiquette d'angle), o.cap */
function f2_mot_pap(o){
  const cx=282, cy=140, Rr=84, P=(a,r)=>[cx+r*Math.cos(rad(a)),cy+r*Math.sin(rad(a))], X0=14, yB=140, per=26;
  const pts=[[X0,yB]]; for(let k=0;k<5;k++){ const x=X0+6+k*per; pts.push([x,yB],[x,yB-24],[x+12,yB-24],[x+12,yB]); } pts.push([X0+12+5*per,yB]);
  let s=poly(pts,"v-curve")+T(82,100,o.l1,"v-lab s","middle")+(o.l2?T(82,162,o.l2,"v-cap","middle"):"")+L(156,128,222,128,"v-inf","d");
  s+=`<rect x="${cx-52}" y="${cy-52}" width="104" height="104" rx="8" class="v-body"/>`;
  [[-38,-38],[38,-38],[-38,38],[38,38]].forEach(p=>{ s+=`<circle cx="${cx+p[0]}" cy="${cy+p[1]}" r="4" class="v-box"/>`; });
  s+=`<circle cx="${cx}" cy="${cy}" r="24" class="v-box"/><circle cx="${cx}" cy="${cy}" r="${Rr}" class="v-dash"/>`;
  const needle=(a,cls)=>{ const p=P(a,Rr-2); return L(cx,cy,p[0],p[1],cls); };
  if(o.mode==="pas"){ const f=Math.max(o.th,12); s+=needle(-90+f,"v-dash")+f2_mot_circ(cx,cy,Rr+10,-90,-90+f,"v-n","a"); }
  else if(o.mode==="angle"){ const f=Math.max(o.tot,12); s+=needle(-90+f,"v-dash")+f2_mot_circ(cx,cy,Rr-16,-90,-90+f,"v-n","a"); }
  else s+=f2_mot_circ(cx,cy,34,-60,230,"v-n","a");
  s+=needle(-90,"v-vec")+`<circle cx="${cx}" cy="${cy}" r="6" class="v-box"/>`+T(396,22,o.lab,"v-lab a s","end");
  if(o.cap) s+=T(cx,250,o.cap,"v-cap","middle");
  return svg(258,s,"Moteur pas à pas vu de face, avec une aiguille sur son arbre, commandé par des impulsions");
}
/* N1 pas à pas : driver, impulsions, moteur ; o.f1, o.f2 (texte des impulsions), o.N, o.cap */
function f2_mot_driver(o){
  const y=92, pts=[[112,64]];
  for(let k=0;k<4;k++){ const x=118+k*20; pts.push([x,64],[x,48],[x+10,48],[x+10,64]); } pts.push([204,64]);
  let s=rbox(16,64,84,56,["driver"])+[80,88,96,104].map(yy=>L(100,yy,214,yy,"v-thin")).join("")+poly(pts,"v-curve")+T(157,34,o.f,"v-cap","middle");
  s+=f2_mot_M(214,y,{w:70,h:58,sh:52,pap:true,bornes:false})+f2_mot_arc(330,y,22,"v-n","a",1)+T(330,54,o.N,"v-lab a s","middle")+T(249,142,o.cap,"v-cap","middle");
  return svg(152,s,"Driver qui envoie des impulsions à un moteur pas à pas");
}
/* N1/N3 drone vu de côté : batterie LiPo, moteurs brushless, hélices ; o.N, o.Kv, o.b1, o.b2, o.cap */
function f2_mot_drone(o){
  let s="";
  [70,330].forEach(x=>{ s+=`<rect x="${x-13}" y="90" width="26" height="26" rx="4" class="v-body"/><rect x="${x-3}" y="78" width="6" height="12" class="v-box"/><ellipse cx="${x}" cy="76" rx="54" ry="4.5" class="v-box"/><circle cx="${x}" cy="76" r="5" class="v-body"/>`; });
  s+=`<rect x="83" y="106" width="234" height="8" rx="3" class="v-box"/><rect x="146" y="96" width="108" height="30" rx="9" class="v-body"/><rect x="160" y="126" width="80" height="20" rx="4" class="v-block"/>`;
  s+=L(156,126,140,174)+L(244,126,260,174)+L(126,174,154,174)+L(246,174,274,174)+L(200,146,200,176,"v-thin");
  s+=f2_mot_ell(330,56,28,8,"v-n","a",1)+T(396,38,o.N,"v-lab a s","end")+T(70,136,"moteur brushless","v-cap","middle")+T(8,154,o.Kv,"v-lab s");
  s+=T(200,192,o.b1,"v-lab s","middle")+T(200,208,o.b2,"v-cap","middle");
  if(o.cap) s+=T(330,136,o.cap,"v-cap","middle");
  return svg(216,s,"Drone vu de côté : batterie LiPo sous le corps, moteurs brushless et hélices au bout des bras");
}
/* silhouettes de véhicules en coordonnées locales : sol en y = 0, avant vers x > 0 */
function f2_mot_veh(k){
  if(k==="velo"){ const r=17, B=[-34,-r], A=[34,-r], C=[-4,-17], S=[-14,-50], H=[24,-50];
    return `<circle cx="${B[0]}" cy="${B[1]}" r="${r}" class="v-wheel"/><circle cx="${A[0]}" cy="${A[1]}" r="${r}" class="v-wheel"/>`
      +`<path d="M${B} L${C} L${S} Z M${S} L${H} L${C} M${H} L${A}" class="v-ink"/>`+L(S[0]-9,S[1]-3,S[0]+7,S[1]-3)+L(H[0],H[1],H[0]-2,H[1]-9)+L(H[0]-8,H[1]-9,H[0]+4,H[1]-9)
      +`<path d="M-12 -55 L0 -86 L18 -60 M-12 -55 L2 -33 L-4 -18" class="v-ink"/><circle cx="2" cy="-95" r="7" class="v-body"/>`; }
  if(k==="scooter") return `<circle cx="-32" cy="-12" r="12" class="v-wheel"/><circle cx="34" cy="-12" r="12" class="v-wheel"/>`
      +`<path d="M-48 -16 L-48 -34 Q-44 -46 -24 -46 L-4 -46 L2 -22 L24 -22 L30 -14 L-44 -14 Z" class="v-body"/>`+L(28,-16,20,-64)+L(14,-64,28,-64)
      +`<path d="M-20 -50 L-14 -84 L17 -62 M-20 -50 L4 -48 L8 -24" class="v-ink"/><circle cx="-14" cy="-93" r="7" class="v-body"/>`;
  return `<circle cx="-28" cy="-12" r="12" class="v-wheel"/><circle cx="30" cy="-12" r="12" class="v-wheel"/>`
      +`<path d="M-48 -14 L-48 -36 L-30 -38 L-24 -66 L26 -66 L34 -38 L48 -34 L48 -14 Z" class="v-body"/><path d="M-20 -60 L-24 -40 L30 -40 L22 -60 Z" class="v-box"/>`;
}
/* N1/N3 véhicule qui descend une pente ; o.p (pente en %, facultative), o.veh, o.v, o.m ;
   o.side "circuit" (batterie et machine, sens du courant ?) ou "chaine" (roues → machine → batterie, o.P, o.eta, o.I, o.Ub) */
function f2_mot_pente(o){
  const th=Math.max(0.1,Math.atan(2.5*(o.p||7)/100)), x0=12, y0=148, x1=256, yl=x=>y0+(x-x0)*Math.tan(th), xc=150, c=Math.cos(th), sn=Math.sin(th);
  let s=L(x0,y0,x1,yl(x1));
  for(let x=x0+14;x<=x1;x+=14) s+=L(x,yl(x),x-8,yl(x)+11,"v-hatch");
  if(o.p) s+=L(x0,y0,x0+76,y0,"v-dash")+`<path d="M${x0+64} ${y0} A64 64 0 0 1 ${(x0+64*c).toFixed(1)} ${(y0+64*sn).toFixed(1)}" class="v-cote"/>`+T(x0+2,y0-10,`pente ${o.p} %`,"v-cap");
  const G=(u,v)=>[xc+u*c-v*sn,yl(xc)+u*sn+v*c], hv=o.veh==="voiturette"?-80:-112, a=G(-26,hv), b=G(34,hv), m=G(4,hv);
  s+=`<g transform="translate(${xc} ${yl(xc).toFixed(1)}) rotate(${deg(th).toFixed(2)})">${f2_mot_veh(o.veh)}</g>`+L(a[0],a[1],b[0],b[1],"v-f","f")+T(m[0],m[1]-10,o.v,"v-lab s","middle");
  if(o.m) s+=T(8,22,o.m,"v-lab s");
  if(o.side==="circuit"){ const xp=280, xm=352;
    s+=f2_mot_pile(xp,52,3,true)+L(xp,52,xp,36)+L(xp,36,xm,36)+L(xm,36,xm,49)+`<circle cx="${xm}" cy="67" r="18" class="v-wheel"/>`+T(xm,72,"M","v-lab s","middle")+L(xm,85,xm,100)+L(xm,100,xp,100)+L(xp,100,xp,82);
    s+=L(302,86,302,48,"v-el","a")+T(308,72,"U","v-lab a s")+L(380,84,380,50,"v-el","a")+T(386,72,"E","v-lab a s")+T(316,26,"sens de I ?","v-lab c s","middle")+T(330,122,"batterie et machine","v-cap","middle")+T(330,136,"du véhicule","v-cap","middle"); }
  else { const bx=270, bw=122, mx=bx+bw/2;
    s+=rbox(bx,8,bw,30,["roues"])+L(mx,38,mx,64,"v-me","c")+T(mx+12,56,o.P,"v-lab c s");
    s+=rbox(bx,66,bw,40,["machine","(génératrice)"])+L(mx,106,mx,132,"v-el","a")+T(mx-12,124,o.eta,"v-lab s","end")+T(mx+12,124,o.I,"v-lab c s");
    s+=rbox(bx,134,bw,30,[`batterie ${o.Ub}`]); }
  return svg(222,s,"Véhicule électrique qui descend une pente : la machine électrique retient le véhicule");
}
/* N1 cours : moteur à balais (collecteur) et moteur brushless (variateur), en coupe */
function f2_mot_brush(){
  let s=T(100,18,"moteur à balais","v-smb","middle")+T(300,18,"moteur brushless","v-smb","middle")+L(200,8,200,200,"v-dash");
  /* à balais : aimants fixes, bobinage sur le rotor, collecteur et balais */
  s+=`<rect x="44" y="40" width="128" height="96" rx="6" class="v-body"/><rect x="50" y="46" width="116" height="84" rx="3" class="v-box"/>`;
  s+=`<rect x="80" y="46" width="78" height="14" class="v-block"/><rect x="80" y="116" width="78" height="14" class="v-block"/>`+T(119,57,"N","v-sm","middle")+T(119,127,"S","v-sm","middle");
  s+=`<rect x="24" y="84" width="168" height="8" rx="2" class="v-box"/><rect x="84" y="66" width="70" height="44" rx="3" class="v-wheel"/>`;
  for(let x=92;x<=146;x+=9) s+=L(x,68,x,108,"v-thin");
  s+=`<rect x="58" y="74" width="16" height="28" rx="2" class="v-block"/>`+L(63,74,63,102,"v-thin")+L(69,74,69,102,"v-thin");
  s+=`<rect x="61" y="62" width="10" height="12" class="v-body"/><rect x="61" y="102" width="10" height="12" class="v-body"/>`;
  s+=L(61,68,30,68)+L(30,68,30,166)+L(61,108,38,108)+L(38,108,38,166)+`<rect x="18" y="166" width="78" height="26" rx="4" class="v-body"/>`+T(57,183,"batterie","v-sm","middle");
  s+=L(66,61,66,34,"v-thin")+T(66,31,"balais","v-cap","middle")+L(70,100,100,140,"v-thin")+T(104,152,"collecteur","v-cap");
  /* brushless : bobinages fixes, aimants sur le rotor, pas de collecteur */
  s+=`<rect x="244" y="40" width="128" height="96" rx="6" class="v-body"/><rect x="250" y="46" width="116" height="84" rx="3" class="v-box"/>`;
  s+=`<rect x="272" y="46" width="84" height="16" class="v-block"/><rect x="272" y="114" width="84" height="16" class="v-block"/>`;
  for(let x=278;x<=350;x+=8) s+=L(x,47,x,61,"v-thin")+L(x,115,x,129,"v-thin");
  s+=`<rect x="226" y="84" width="166" height="8" rx="2" class="v-box"/><rect x="282" y="66" width="64" height="18" class="v-block"/><rect x="282" y="92" width="64" height="18" class="v-box"/>`+T(314,79,"N","v-sm","middle")+T(314,105,"S","v-sm","middle");
  s+=L(272,54,232,54)+L(272,58,228,58)+L(272,122,224,122)+L(232,54,232,166)+L(228,58,228,166)+L(224,122,224,166);
  s+=rbox(214,166,76,26,["variateur"])+L(290,174,312,174)+L(290,184,312,184)+`<rect x="312" y="166" width="78" height="26" rx="4" class="v-body"/>`+T(351,183,"batterie","v-sm","middle");
  s+=L(330,46,330,36,"v-thin")+T(330,32,"bobinages","v-cap","middle")+L(346,104,372,148,"v-thin")+T(368,160,"aimants","v-cap","end");
  return svg(204,s,"En coupe : moteur à courant continu à balais relié directement à la batterie, et moteur brushless relié à la batterie par un variateur");
}
/* N2/N3 modèle électrique de l'induit relié à l'arbre et à la charge ; o.U, o.I, o.R, o.E, o.N, o.C (textes),
   o.Cd sens du couple (1 moteur, −1 résistant), o.load "charge" | "pompe" | null, o.cap [lignes] */
function f2_mot_eqmeca(o){
  const xa=92, xb=180, yt=40, yb=200, ym=150, cap=o.cap||[];
  let s=borne(xa,yt)+borne(xa,yb)+L(xa+4,yt,xb,yt)+L(xb,yt,xb,62)+`<rect x="${xb-9}" y="62" width="18" height="44" class="v-box"/>`+L(xb,106,xb,ym-20);
  s+=`<circle cx="${xb}" cy="${ym}" r="20" class="v-wheel"/>`+L(xb,ym-20,xb,ym+20,"v-thin")+L(xb,ym+20,xb,yb)+L(xb,yb,xa+4,yb);
  s+=L(74,yb-8,74,yt+8,"v-el","a")+T(66,(yt+yb)/2+5,o.U,"v-lab a s","end")+L(108,yt,158,yt,"v-t","c")+T(133,yt-10,o.I,"v-lab c s","middle");
  s+=T(xb+16,90,o.R,"v-lab s")+L(156,ym+18,156,ym-18,"v-el","a")+T(150,ym+5,o.E||"E","v-lab a s","end");
  const xe=o.load?318:372;
  s+=`<rect x="${xb+20}" y="${ym-4}" width="${xe-xb-20}" height="8" rx="2" class="v-box"/>`;
  if(o.load==="pompe") s+=`<rect x="346" y="${ym-58}" width="12" height="32" class="v-box"/><rect x="346" y="${ym+26}" width="12" height="32" class="v-box"/><circle cx="352" cy="${ym}" r="32" class="v-body"/>`+T(352,ym+4,"pompe","v-sm","middle");
  else if(o.load) s+=`<rect x="318" y="${ym-32}" width="68" height="64" rx="4" class="v-block"/>`+T(352,ym+4,o.load,"v-smb","middle");
  if(o.N) s+=f2_mot_arc(234,ym,22,"v-n","a",1)+T(250,ym-34,o.N,"v-lab a s","middle");
  if(o.C) s+=f2_mot_arc(284,ym,22,"v-t","c",o.Cd||1)+T(284,ym+46,o.C,"v-lab c s","middle");
  cap.forEach((l,i)=>{ s+=T(200,226+14*i,l,"v-cap","middle"); });
  return svg(216+14*cap.length,s,"Modèle électrique du moteur à courant continu : résistance R et force électromotrice E ; l'arbre du moteur entraîne la charge");
}
/* N2 banc d'essai sur une ligne (y : axe du moteur) ; o.t titre, o.U, o.I, o.arbre "bloque" | "libre" | "charge", o.N, o.C */
function f2_mot_ligne(o){
  const y=o.y, t1=y-16, t2=y+16;
  let s=T(8,y-40,o.t,"v-smb")+rbox(8,y-22,46,44,["alim."])+L(54,t1,196,t1)+L(54,t2,196,t2);
  if(o.I) s+=L(66,t1,108,t1,"v-t","c")+T(87,t1-11,o.I,"v-lab c s","middle");
  if(o.U) s+=L(158,t2-3,158,t1+3,"v-el","a")+T(148,y+5,o.U,"v-lab a s","end");
  s+=f2_mot_M(202,y,{w:o.arbre==="charge"?80:96,h:52,sh:o.arbre==="charge"?58:66});
  if(o.arbre==="bloque"){ [[y-22,y-4],[y+4,y+22]].forEach(b=>{ s+=`<rect x="318" y="${b[0]}" width="28" height="18" class="v-block"/>`; for(let x=322;x<346;x+=7) s+=L(x,b[1],x+6,b[0],"v-hatch"); }); s+=T(332,y+38,"arbre bloqué","v-cap","middle"); }
  else if(o.arbre==="libre") s+=f2_mot_arc(334,y,22,"v-n","a",1)+(o.N?T(334,y-30,o.N,"v-lab a s","middle"):"");
  else s+=`<rect x="348" y="${y-24}" width="48" height="48" rx="3" class="v-block"/>`+T(372,y+4,"charge","v-sm","middle")+f2_mot_arc(306,y,22,"v-n","a",1)+T(306,y-30,o.N,"v-lab a s","middle")+f2_mot_arc(330,y,22,"v-t","c",1)+T(330,y+44,o.C,"v-lab c s","middle");
  return s;
}
/* N2 deux essais ou deux fonctionnements, l'un sous l'autre */
const f2_mot_banc=(r1,r2,alt)=>svg(216,f2_mot_ligne({...r1,y:64})+L(8,112,392,112,"v-dash")+f2_mot_ligne({...r2,y:166}),alt);
/* N2/N3 batterie, variateur, moteur brushless et hélice ; o.bat, o.box (lignes), o.under (sous le variateur), o.wire (au-dessus des fils),
   o.Kv, o.N (rotation) ou o.C (couple) */
function f2_mot_bldc(o){
  const y=92;
  let s=f2_mot_batt(6,64,78,56,o.bat)+L(89,78,112,78)+L(89,106,112,106)+rbox(112,60,78,64,o.box)+[80,92,104].map(yy=>L(190,yy,236,yy,"v-thin")).join("");
  if(o.under) s+=T(151,142,o.under,"v-lab c s","middle");
  if(o.wire) s+=T(213,50,o.wire,"v-lab c s","middle");
  s+=f2_mot_M(236,y,{w:66,h:56,sh:44,bornes:false})+`<ellipse cx="356" cy="${y}" rx="5" ry="60" class="v-box"/><rect x="350" y="${y-8}" width="12" height="16" rx="3" class="v-body"/>`;
  s+=o.C?f2_mot_arc(330,y,20,"v-t","c",1)+T(330,22,o.C,"v-lab c s","middle"):f2_mot_arc(330,y,20,"v-n","a",1)+T(330,22,o.N,"v-lab a s","middle");
  s+=T(269,140,o.Kv,"v-lab s","middle")+T(356,168,"hélice","v-cap","middle");
  return svg(176,s,"Batterie, variateur et moteur brushless entraînant une hélice");
}
/* N2/N3 axe linéaire : driver, moteur pas à pas, vis à billes, chariot ; o.mp [lignes], o.pas, o.p, o.d (déplacement) ou o.v (vitesse) */
function f2_mot_axe(o){
  const y=92;
  let s=T(36,26,"impulsions","v-cap","middle")+L(36,31,36,70,"v-inf","d")+rbox(6,72,60,40,["driver"])+multi(40,128,o.mp,"v-cap","middle");
  [83,89,95,101].forEach(yy=>{ s+=L(66,yy,90,yy,"v-thin"); });
  s+=f2_mot_M(90,y,{w:62,h:56,sh:0,pap:true,bornes:false})+`<rect x="160" y="${y-9}" width="16" height="18" rx="2" class="v-block"/><rect x="176" y="${y-5}" width="200" height="10" class="v-box"/>`;
  for(let x=180;x<372;x+=7) s+=L(x,y-5,x+4,y+5,"v-thin");
  s+=`<rect x="376" y="${y-18}" width="14" height="36" rx="2" class="v-body"/>`+ground(176,392,y+34);
  if(o.d) s+=`<rect x="282" y="${y-26}" width="58" height="60" rx="4" class="v-dash"/>`+L(261,y-40,261,y-28,"v-dash")+L(311,y-40,311,y-28,"v-dash")+cote(261,311,y-38,o.d);
  s+=`<rect x="232" y="${y-26}" width="58" height="60" rx="4" class="v-body"/>`+T(261,y-10,"chariot","v-sm","middle");
  if(o.v) s+=L(236,y-40,300,y-40,"v-f","f")+T(268,y-48,o.v,"v-lab s","middle");
  s+=T(126,y-40,o.pas,"v-cap","middle")+T(286,y+60,o.p,"v-cap","middle");
  return svg(y+70,s,"Axe linéaire : moteur pas à pas, vis à billes et chariot");
}
/* N3 roue motrice d'un robot et chaîne moteur → réducteur → roue ; o.D, o.v, o.F, o.k (dénominateur de r), o.eta */
function f2_mot_roue(o){
  const cx=100, cy=118, r=62, yg=cy+r, bx=262, bw=130, mx=bx+bw/2;
  let s=ground(14,206,yg)+`<circle cx="${cx}" cy="${cy}" r="${r}" class="v-wheel"/>`;
  s+=`<line x1="${cx-r+2}" y1="${cy}" x2="${cx+r-2}" y2="${cy}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+`<circle cx="${cx}" cy="${cy}" r="9" class="v-box"/>`+piv(cx,cy)+T(cx,cy-14,o.D,"v-lab s","middle");
  s+=L(cx-30,cy-r-14,cx+30,cy-r-14,"v-f","f")+T(cx,cy-r-22,o.v,"v-lab s","middle")+L(cx,yg-5,cx+62,yg-5,"v-f","f")+T(cx+68,yg-10,o.F,"v-lab s")+pt(cx,yg,"");
  s+=rbox(bx,10,bw,30,["moteur"])+L(mx,40,mx,70,"v-me","c")+T(mx-12,60,f2_mot_ix("C","m"," = ?"),"v-lab c s","end")+T(mx+12,60,f2_mot_ix("N","m"," = ?"),"v-lab a s");
  s+=`<rect x="${bx}" y="72" width="${bw}" height="52" rx="4" class="v-box"/>`+T(mx,88,"réducteur","v-smb","middle");
  s+=T(bx+30,112,"r =","v-sm","end")+T(bx+40,106,"1","v-sm","middle")+L(bx+33,109,bx+47,109,"v-thin")+T(bx+40,119,String(o.k),"v-sm","middle")+T(bx+56,112,`;  η = ${nf(o.eta,2)}`,"v-sm");
  s+=L(mx,124,mx,152,"v-me","c")+rbox(bx,154,bw,30,["roue"]);
  return svg(214,s,"Roue motrice d'un robot sur le sol, entraînée par un moteur à travers un réducteur");
}
/* N3 batterie, variateur, moteur à courant continu, charge ; o.bat, o.box, o.wire, o.N, o.C, o.Cd, o.c1 (sous la batterie), o.c2 (sous le moteur), o.c3 (sous la charge) */
function f2_mot_chdc(o){
  const y=92;
  let s=f2_mot_batt(4,y-28,84,56,o.bat)+L(93,y-14,108,y-14)+L(93,y+14,108,y+14)+rbox(108,y-32,78,64,o.box)+L(186,y-14,222,y-14)+L(186,y+14,222,y+14);
  if(o.wire) s+=T(205,y-34,o.wire,"v-lab a s","middle");
  s+=f2_mot_M(228,y,{w:84,h:48,sh:46,lab:"moteur"})+`<rect x="366" y="${y-26}" width="26" height="52" rx="3" class="v-block"/>`;
  if(o.N) s+=f2_mot_arc(332,y,20,"v-n","a",1)+T(332,y-36,o.N,"v-lab a s","middle");
  if(o.C) s+=f2_mot_arc(352,y,20,"v-t","c",o.Cd||1)+T(350,y+44,o.C,"v-lab c s","middle");
  if(o.c1) s+=T(4,y+48,o.c1,"v-cap");
  if(o.c2) s+=T(232,y+62,o.c2,"v-cap","middle");
  if(o.c3) s+=T(394,y+82,o.c3,"v-cap","end");
  return svg(y+(o.c3?92:72),s,"Batterie, variateur et moteur à courant continu entraînant une charge");
}
/* N3 convoyeur et profil de vitesse sur un cycle ; o.C1, o.P2, o.C2, o.N2, o.t1 (textes) */
function f2_mot_cycle(o){
  const yc=44, r=13, X0=56, Y0=204, X1=386, yN=130, x1=X0+110, xa=(X0+x1)/2, xb=(x1+X1)/2;
  let s=L(40,yc-r,330,yc-r)+L(40,yc+r,330,yc+r)+`<circle cx="40" cy="${yc}" r="${r}" class="v-wheel"/>`+piv(40,yc)+`<circle cx="330" cy="${yc}" r="${r}" class="v-wheel"/>`+piv(330,yc);
  [[80,110],[160,190],[240,270]].forEach(b=>{ s+=`<rect x="${b[0]}" y="${yc-r-22}" width="${b[1]-b[0]}" height="22" rx="2" class="v-block"/>`; });
  s+=L(330,yc,352,yc)+`<circle cx="370" cy="${yc}" r="18" class="v-wheel"/>`+T(370,yc+5,"M","v-lab","middle")+T(370,yc+34,"moteur","v-cap","middle");
  s+=L(X0,Y0,X1,Y0,"v-ink","k")+L(X0,Y0,X0,yN-24,"v-ink","k")+L(x1,yN,x1,Y0,"v-dash")+L(X0,yN,x1,yN,"v-dash");
  s+=poly([[X0,Y0],[x1,yN],[X1-16,yN]],"v-curve")+T(X0-6,yN+4,o.N2,"v-lab s","end")+T(X0-6,Y0+4,"0","v-lab s","end")+T(x1,Y0+16,o.t1,"v-lab s","middle");
  s+=T(X0+8,yN-16,"N (tr/min)","v-cap")+T(X1,Y0+16,"t","v-cap","end");
  s+=T(xa,Y0+36,"phase 1 : accélération","v-cap","middle")+T(xa,Y0+54,o.C1,"v-lab s","middle");
  s+=T(xb,Y0+36,"phase 2 : régime établi","v-cap","middle")+T(xb-6,Y0+54,o.P2+" ;","v-lab s","end")+T(xb+2,Y0+54,o.C2,"v-lab c s");
  return svg(Y0+64,s,"Convoyeur entraîné par un moteur, et vitesse du moteur sur un cycle : accélération puis régime établi");
}
/* N3 couple demandé au moteur au cours d'un cycle simulé : pic de démarrage, puis palier maximal C_sim ; o.Cs (N·m) */
function f2_mot_simu(o){
  const Cs=o.Cs, pk=1.8*Cs, ys=[0.05,0.1,0.2,0.25,0.5,1,2].find(v=>Math.ceil(pk*1.08/v)<=8), y1=Math.ceil(pk*1.08/ys)*ys;
  const X0=58, Y0=200, Wd=316, Hd=160, sx=Wd/10, sy=Hd/y1, X=t=>X0+t*sx, Y=v=>Y0-v*sy;
  const c=t=>t<0.25?pk*t/0.25:t<4?0.45*Cs+(pk-0.45*Cs)*Math.exp(-(t-0.25)/0.22):t<7?Cs-0.55*Cs*Math.exp(-(t-4)/0.12):t<9.4?0.3*Cs+0.7*Cs*Math.exp(-(t-7)/0.12):0.3*Cs*(10-t)/0.6;
  let s="";
  for(let t=0;t<=10;t++) s+=L(X(t),Y0,X(t),Y0-Hd,"v-grid")+(t%2===0?T(X(t),Y0+16,String(t),"v-lab s","middle"):"");
  for(let k=0;k*ys<=y1+1e-9;k++) s+=L(X0,Y(k*ys),X0+Wd,Y(k*ys),"v-grid")+T(X0-6,Y(k*ys)+4,nf(k*ys,2),"v-lab s","end");
  s+=L(X0,Y0,X0+Wd+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-14,"v-ink","k");
  const pts=[]; for(let i=0;i<=400;i++){ const t=10*i/400; pts.push([X(t),Y(c(t))]); }
  s+=poly(pts,"v-curve")+L(X0,Y(Cs),X(5.5),Y(Cs),"v-dash")+T(X(5.5),Y(Cs)-10,o.lab,"v-lab s","middle")+T(X(0.45),Y(pk)+4,"démarrage (exclu)","v-cap");
  s+=T(X0+6,Y0-Hd-6,"C (N·m)","v-cap")+T(X0+Wd+12,Y0+32,"t (s)","v-cap","end");
  return svg(240,s,"Couple demandé au moteur au cours d'un cycle simulé : pic au démarrage, puis palier maximal");
}

/* ======================================================================
   MOTEURS ÉLECTRIQUES : MODÈLE DU MOTEUR À COURANT CONTINU, PAS À PAS, BRUSHLESS
   ====================================================================== */
/* plaque signalétique cohérente : P utile, U, I arrondi au dixième, N */
const plaque=()=>{ const o=draw(()=>({U0:rnd([12,24,36,48]),P:rnd([40,60,90,120,150,200,250,350,500]),eta:rnd([0.65,0.7,0.75,0.8,0.85,0.88]),N:rnd([1500,2000,2500,3000,3500])}),o=>{ const I=o.P/(o.U0*o.eta); return I>=2&&I<=30; });
  const I=Math.round(o.P/(o.U0*o.eta)*10)/10, Pa=o.U0*I;
  return {...o,I,Pa,fig:fx_mot_plaque({t:"MOTEUR À COURANT CONTINU",rows:[[`U = ${o.U0} V`,`I = ${nf(I,1)} A`],[`P = ${o.P} W`,`N = ${nf(o.N,0)} tr/min`],["Service S1","IP 54"]]})}; };
/* caractéristique mécanique sur une grille : N0 = a·xs, C_d = c·ys */
const grille=()=>{ const xs=rnd([500,1000]), a=rnd([5,6]), ys=rnd([0.1,0.2,0.25,0.5]), c=rnd([4,5,6]); return {xs,a,ys,c,N0:a*xs,Cd:c*ys,x1:(a+1)*xs,y1:(c+1)*ys}; };
const MT1=[
/* f.é.m. E = k·Ω */
()=>{ const k=rnd([0.012,0.02,0.035,0.048,0.06,0.08,0.1,0.12]), N=rnd([800,1200,1500,2000,2500,3000,3600]), w=W(N), E=k*w;
  return {fig:f2_mot_fem({N:`N = ${nf(N,0)} tr/min`,k:`k = ${n4(k)} V·s/rad`,E:"E = ?"}),q:`Un moteur à courant continu a une constante k = ${n4(k)} V·s/rad. Il tourne à ${nf(N,0)} tr/min. Calcule sa force électromotrice E.`,type:"num",ans:E,tolR:0.02,unit:"V",
    expl:`${F(`Ω = ${FRAC("2π·N","60")}`)} = ${FRAC(`2π × ${nf(N,0)}`,"60")} = ${nf(w,1)} rad/s. ${F("E = k·Ω")} = ${n4(k)} × ${nf(w,1)} = ${U(E,"V")}. Il faut Ω en rad/s, pas en tr/min.`}; },
/* couple C = k·I, ou courant nécessaire */
()=>{ const k=rnd([0.02,0.035,0.05,0.06,0.08,0.1]);
  if(Math.random()<0.5){ const I=rnd([1.5,2.5,4,6,8.5,12,15]), C=k*I;
    return {fig:f2_mot_couple({load:"roue",I:`I = ${nf(I,1)} A`,C:"C = ?",k:`k = ${n4(k)} N·m/A`}),ctx:"Pertes mécaniques négligées.",q:`Le moteur à courant continu d'un robot a une constante de couple k = ${n4(k)} N·m/A. Il absorbe un courant de ${nf(I,1)} A. Calcule le couple qu'il développe.`,type:"num",ans:C,tolR:0.02,unit:"N·m",
      expl:`${F("C = k·I")} = ${n4(k)} × ${nf(I,1)} = ${U(C,"N·m")}. Le couple est proportionnel au courant.`}; }
  const C=draw(()=>rnd([0.1,0.15,0.2,0.3,0.45,0.6,0.8]),c=>c/k>=1&&c/k<=25), I=C/k;
  return {fig:f2_mot_couple({load:"treuil",I:"I = ?",C:`C = ${n4(C)} N·m`,k:`k = ${n4(k)} N·m/A`}),ctx:"Pertes mécaniques négligées.",q:`Pour lever sa charge, l'actionneur d'un robot doit développer un couple de ${n4(C)} N·m. Son moteur à courant continu a une constante k = ${n4(k)} N·m/A. Quel courant absorbe-t-il ?`,type:"num",ans:I,tolR:0.02,unit:"A",
    expl:`${F("C = k·I")}, donc ${F(`I = ${FRAC("C","k")}`)} = ${FRAC(n4(C),n4(k))} = ${U(I,"A")}.`}; },
/* loi des mailles U = E + R·I sur le schéma équivalent */
()=>{ const ctx="Modèle électrique de l'induit d'un moteur à courant continu en régime établi.";
  if(Math.random()<0.5){ const o=draw(()=>({E:rnd([9,10.5,18,20.5,21.6,33,40,44]),R:rnd([0.2,0.35,0.5,0.8,1.2,1.5]),I:rnd([1.5,2,3,4,5,6,8])}),o=>{ const d=o.R*o.I/(o.E+o.R*o.I); return d>=0.04&&d<=0.25; });
    const Uv=o.E+o.R*o.I;
    return {fig:fx_mot_schema({U:"U = ?",R:`R = ${n4(o.R)} Ω`,E:`E = ${nf(o.E,1)} V`,I:`I = ${nf(o.I,1)} A`}),ctx,q:"Calcule la tension U qu'il faut appliquer au moteur.",type:"num",ans:Uv,tolR:0.02,unit:"V",
      expl:`Loi des mailles : ${F("U = E + R·I")} = ${nf(o.E,1)} + ${n4(o.R)} × ${nf(o.I,1)} = ${U(Uv,"V")}. La chute de tension R·I = ${nf(o.R*o.I,2)} V s'ajoute à la f.é.m.`}; }
  const o=draw(()=>({U0:rnd([12,24,36,48]),R:rnd([0.2,0.35,0.5,0.8,1.2,1.5]),I:rnd([1.5,2,3,4,5,6,8])}),o=>{ const d=o.R*o.I/o.U0; return d>=0.04&&d<=0.25; });
  const E=o.U0-o.R*o.I;
  return {fig:fx_mot_schema({U:`U = ${o.U0} V`,R:`R = ${n4(o.R)} Ω`,E:`E = ${n4(E)} V`,I:"I = ?"}),ctx,q:"Calcule le courant I absorbé par le moteur.",type:"num",ans:o.I,tolR:0.02,unit:"A",
    expl:`${F("U = E + R·I")}, donc ${F(`I = ${FRAC("U − E","R")}`)} = ${FRAC(`${o.U0} − ${n4(E)}`,n4(o.R))} = ${U(o.I,"A")}.`}; },
/* pertes Joule */
()=>{ const o=draw(()=>({R:rnd([0.08,0.12,0.2,0.35,0.5,0.8,1.2]),I:rnd([2,3.5,5,8,10,12,15,20,25])}),o=>o.R*o.I*o.I>=1&&o.R*o.I*o.I<=200), PJ=o.R*o.I*o.I;
  return {fig:f2_mot_joule({R:`R = ${n4(o.R)} Ω`,I:`I = ${nf(o.I,1)} A`}),q:`L'induit d'un moteur à courant continu a une résistance R = ${n4(o.R)} Ω et absorbe ${nf(o.I,1)} A. Calcule les pertes par effet Joule dans l'induit.`,type:"num",ans:PJ,tolR:0.02,unit:"W",
    expl:`${F("P_J = R·I²")} = ${n4(o.R)} × ${nf(o.I,1)}² = ${U(PJ,"W")}. Elles croissent comme le carré du courant : doubler I multiplie ces pertes par 4.`}; },
/* courant de démarrage */
()=>{ const o=draw(()=>({U0:rnd([12,24,36,48]),R:rnd([0.15,0.25,0.4,0.6,0.8,1,1.5,2])}),o=>o.U0/o.R>=5&&o.U0/o.R<=250), Id=o.U0/o.R;
  return {fig:f2_mot_demar({U:`U = ${o.U0} V`,R:`R = ${n4(o.R)} Ω`,I:f2_mot_ix("I","d"," = ?"),cap:"rotor encore immobile"}),q:`Un moteur à courant continu (R = ${n4(o.R)} Ω) est mis directement sous ${o.U0} V, rotor encore immobile. Calcule le courant de démarrage.`,type:"num",ans:Id,tolR:0.02,unit:"A",
    expl:`Au démarrage, Ω = 0, donc ${F("E = k·Ω = 0")} et ${F("U = R·I")} : ${F(`I_d = ${FRAC("U","R")}`)} = ${FRAC(o.U0,n4(o.R))} = ${U(Id,"A")}. C'est bien plus que le courant nominal : on limite souvent ce courant avec un variateur.`}; },
/* vitesse à vide */
()=>{ const o=draw(()=>({U0:rnd([6,12,18,24,36,48]),k:rnd([0.01,0.015,0.02,0.03,0.05,0.08,0.1,0.12])}),o=>{ const N=TPM(o.U0/o.k); return N>=500&&N<=12000; });
  const w0=o.U0/o.k, N0=TPM(w0);
  return {fig:f2_mot_vide({U:`U = ${o.U0} V`,N:f2_mot_ix("N","0"," = ?"),k:`k = ${n4(o.k)} V·s/rad`}),q:`À vide, le courant absorbé par un moteur à courant continu est presque nul. Alimenté sous ${o.U0} V, avec k = ${n4(o.k)} V·s/rad, à quelle vitesse tourne-t-il, en tr/min ?`,type:"num",ans:N0,tolR:0.02,unit:"tr/min",
    expl:`À vide, I ≈ 0 donc R·I ≈ 0 et ${F("U ≈ E = k·Ω0")}. ${F(`Ω0 = ${FRAC("U","k")}`)} = ${FRAC(o.U0,n4(o.k))} = ${nf(w0,1)} rad/s, soit ${F(`N0 = ${FRAC("60·Ω0","2π")}`)} = ${FRAC(`60 × ${nf(w0,1)}`,"2π")} = ${U(N0,"tr/min")}.`}; },
/* cours : ce qui fixe le couple, la vitesse, le sens */
()=>{ const C=rnd([
    {f:f2_mot_sumo,q:"Le robot sumo A pousse son adversaire de plus en plus fort : le couple de ses moteurs à courant continu augmente. Parmi les grandeurs d'un de ses moteurs, laquelle est proportionnelle à ce couple ?",ok:"Le courant I absorbé par le moteur",w:["La tension U de la batterie","La vitesse de rotation Ω du moteur","La résistance R de l'induit"],
      e:`${F("C = k·I")} : le couple est proportionnel au courant dans l'induit. Plus le robot pousse fort, plus la charge demande de couple, donc de courant ; la tension U de la batterie ne change pas et la vitesse diminue.`},
    {f:f2_mot_tapis,q:"Le moteur à courant continu de ce tapis roulant entraîne une charge de couple constant. Comment faire varier sa vitesse ?",ok:"En faisant varier la tension d'alimentation, avec un hacheur par exemple",w:["En faisant varier la fréquence de la tension continue","Ce n'est pas possible : la vitesse est fixée par la charge","En inversant le sens du courant"],
      e:`${F("U = E + R·I")} avec ${F("E = k·Ω")} : à couple constant, I est fixé, et Ω augmente avec U. Le bloc « ? » est donc un hacheur : il module l'énergie en réglant la tension moyenne, donc la vitesse.`},
    {f:f2_mot_polar,q:"On inverse la polarité de la pile aux bornes du moteur à courant continu (à droite sur la figure). Que se passe-t-il ?",ok:"Le moteur tourne dans l'autre sens",w:["Le moteur tourne plus vite","Le moteur s'arrête définitivement","Rien ne change"],
      e:"Le courant change de sens, donc le couple C = k·I aussi : le moteur tourne dans l'autre sens. C'est le rôle d'un pont en H."}]);
  return {fig:C.f(),q:C.q,type:"ch",...mc(C.ok,C.w),expl:C.e}; },
/* rendement nominal à partir de la plaque */
()=>{ const p=plaque(), eta=p.P/p.Pa;
  return {fig:p.fig,q:"Avec sa plaque signalétique, calcule le rendement nominal de ce moteur (valeur décimale).",type:"num",ans:eta,tolA:0.006,unit:"",
    expl:`Sur la plaque d'un moteur, P est la puissance utile (mécanique, sur l'arbre). Puissance absorbée : ${F("Pa = U·I")} = ${p.U0} × ${nf(p.I,1)} = ${nf(p.Pa,1)} W. ${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(p.P,nf(p.Pa,1))} = ${U(eta,"")}.`}; },
/* plaque : quelle puissance ? */
()=>{ const p=plaque();
  return {fig:p.fig,q:`Sur la plaque signalétique de ce moteur, que représente P = ${p.P} W ?`,type:"ch",...mc("La puissance mécanique utile fournie sur l'arbre au fonctionnement nominal",["La puissance électrique absorbée au fonctionnement nominal","La puissance maximale que le moteur peut fournir au démarrage","Les pertes du moteur au fonctionnement nominal"]),
    expl:`La puissance nominale d'un moteur est sa puissance utile, mécanique. La puissance absorbée vaut U·I = ${p.U0} × ${nf(p.I,1)} = ${nf(p.Pa,0)} W : elle est plus grande, la différence (${nf(p.Pa-p.P,0)} W) correspond aux pertes.`}; },
/* moteur pas à pas : pas, impulsions, angle */
()=>{ const th=rnd([0.9,1.8,3.75,7.5,15]), n=360/th, v=rnd([0,1,2]);
  if(v===0) return {fig:f2_mot_pap({mode:"pas",th,l1:"1 impulsion = 1 pas",l2:"impulsions",lab:"1 pas : "+f2_mot_ix("θ","p",` = ${nf(th,2)}°${th<12?" (agrandi)":""}`),cap:"1 tour = 360°"}),q:`Un moteur pas à pas a un pas angulaire de ${nf(th,2)}°. Combien de pas fait-il par tour ?`,type:"num",ans:n,tolA:0,unit:"pas",
    expl:`${F(`n = ${FRAC("360°","θp")}`)} = ${FRAC("360°",`${nf(th,2)}°`)} = ${U(n,"pas")} par tour.`};
  const k=draw(()=>rnd([8,10,20,25,40,50,100]),k=>k*th<=360);
  if(v===1) return {fig:f2_mot_pap({mode:"angle",tot:k*th,l1:"impulsions : ?",l2:"une impulsion par pas",lab:`θ = ${nf(k*th,2)}°${k*th<12?" (agrandi)":""}`,cap:"pas angulaire : "+f2_mot_ix("θ","p",` = ${nf(th,2)}°`)}),q:`Un moteur pas à pas de ${nf(th,2)}° par pas doit tourner de ${nf(k*th,2)}°. Combien d'impulsions faut-il lui envoyer (une impulsion par pas) ?`,type:"num",ans:k,tolA:0,unit:"impulsions",
    expl:`${F(`n = ${FRAC("θ","θp")}`)} = ${FRAC(nf(k*th,2),nf(th,2))} = ${U(k,"impulsions")}.`};
  return {fig:f2_mot_pap({mode:"inconnu",l1:`${k} impulsions`,l2:"une impulsion par pas",lab:"θ = ?",cap:`${n} pas par tour`}),q:`Un moteur pas à pas de ${n} pas par tour reçoit ${k} impulsions (une par pas). De quel angle tourne-t-il ?`,type:"num",ans:k*th,tolR:0.02,unit:"°",
    expl:`Pas angulaire : ${F(`θp = ${FRAC("360°","n")}`)} = ${FRAC("360°",n)} = ${nf(th,2)}°. Angle : ${k} × ${nf(th,2)} = ${F(S3(k*th)+"°")}.`}; },
/* moteur pas à pas : vitesse à partir de la fréquence des impulsions */
()=>{ const o=draw(()=>({n:rnd([48,200,400]),f:rnd([200,400,500,800,1000,1600,2000])}),o=>{ const N=60*o.f/o.n; return N>=30&&N<=1500; }), N=60*o.f/o.n;
  return {fig:f2_mot_driver({f:`${nf(o.f,0)} impulsions par seconde`,N:"N = ?",cap:`${o.n} pas par tour`}),q:`Le driver d'un moteur pas à pas de ${o.n} pas par tour lui envoie ${nf(o.f,0)} impulsions par seconde (un pas par impulsion). À quelle vitesse tourne l'arbre, en tr/min ?`,type:"num",ans:N,tolR:0.02,unit:"tr/min",
    expl:`Vitesse en tours par seconde : ${FRAC(`${nf(o.f,0)} pas/s`,`${o.n} pas/tr`)} = ${nf(o.f/o.n,3)} tr/s. ${F(`N = ${FRAC("60·f","n")}`)} = ${FRAC(`60 × ${nf(o.f,0)}`,o.n)} = ${U(N,"tr/min")}.`}; },
/* brushless : vitesse à vide avec Kv */
()=>{ const o=draw(()=>({Kv:rnd([700,800,920,1000,1400,2300]),S:rnd([2,3,4,6])}),o=>o.Kv*3.7*o.S<=35000&&o.Kv*3.7*o.S>=5000), Ub=3.7*o.S, N0=o.Kv*Ub;
  return {fig:f2_mot_drone({N:"vitesse à vide "+f2_mot_ix("N","0"," = ?"),Kv:f2_mot_ix("K","v",` = ${nf(o.Kv,0)} tr/min/V`),b1:`batterie LiPo ${o.S}S`,b2:`${o.S} cellules de 3,7 V en série`,cap:"variateur au maximum"}),q:`Un moteur brushless de drone porte l'indication Kv = ${nf(o.Kv,0)} tr/min/V. Il est alimenté par une batterie LiPo ${o.S}S (${o.S} cellules de 3,7 V en série), variateur réglé au maximum. Quelle est sa vitesse à vide ?`,type:"num",ans:N0,tolR:0.02,unit:"tr/min",
    expl:`U = ${o.S} × 3,7 = ${nf(Ub,1)} V. Kv est la vitesse à vide par volt : ${F("N0 = Kv·U")} = ${nf(o.Kv,0)} × ${nf(Ub,1)} = ${U(N0,"tr/min")}.`}; },
/* lecture de la caractéristique : couple de démarrage ou vitesse à vide */
()=>{ const o=grille(), U0=rnd([12,24,36]), askC=Math.random()<0.5;
  const fig=fx_mot_carac({x1:o.x1,xs:o.xs,y1:o.y1,ys:o.ys,mot:[{Cd:o.Cd,N0:o.N0,lab:`U = ${U0} V`,lp:[o.N0*0.45,o.Cd*0.55+o.ys*0.3]}]}), ctx=`La figure donne la caractéristique mécanique C(N) d'un moteur à courant continu alimenté sous ${U0} V.`;
  return askC?{fig,ctx,q:"Quel est le couple de démarrage de ce moteur ?",type:"num",ans:o.Cd,tolR:0.02,unit:"N·m",
      expl:`Au démarrage, N = 0 : on lit l'intersection de la droite avec l'axe des couples, ${F("C_d")} = ${U(o.Cd,"N·m")}. C'est le couple maximal du moteur.`}
    :{fig,ctx,q:"Quelle est la vitesse à vide de ce moteur ?",type:"num",ans:o.N0,tolR:0.02,unit:"tr/min",
      expl:`À vide, le moteur ne fournit aucun couple (C = 0) : on lit l'intersection avec l'axe des vitesses, ${F("N0")} = ${U(o.N0,"tr/min")}. C'est la vitesse maximale du moteur.`}; },
/* fonctionnement en génératrice */
()=>({fig:f2_mot_pente({veh:"voiturette",side:"circuit",v:"v"}),ctx:"Dans une longue descente, les roues d'un véhicule électrique entraînent son moteur à courant continu au-delà de sa vitesse à vide ; la batterie reste branchée.",q:"Que se passe-t-il alors dans la machine ?",type:"ch",
    ...mc("La f.é.m. E dépasse la tension de la batterie : le courant s'inverse et la machine recharge la batterie",["Le courant garde son sens : la batterie se décharge plus vite","La f.é.m. E s'annule, car le moteur n'est plus alimenté","Le couple de la machine devient moteur et accélère le véhicule"]),
    expl:`${F("E = k·Ω")} augmente avec la vitesse. Quand E > U, ${F(`I = ${FRAC("U − E","R")}`)} devient négatif : le courant s'inverse, la machine fonctionne en génératrice, son couple s'oppose au mouvement et elle renvoie de l'énergie à la batterie (freinage récupératif).`}),
/* cours : moteur brushless et variateur */
()=>{ if(Math.random()<0.5) return {fig:f2_mot_brush(),q:"Pourquoi un moteur brushless (sans balais) doit-il être alimenté par un variateur ?",type:"ch",...mc("Il n'a ni balais ni collecteur : l'électronique doit commuter le courant dans ses bobinages selon la position du rotor",["Il ne fonctionne qu'en courant alternatif à 50 Hz, comme le réseau","Le variateur sert uniquement à élever la tension de la batterie","Ses balais s'usent vite et le variateur les protège"]),
    expl:"Dans un moteur à courant continu classique, le collecteur et les balais inversent mécaniquement le courant dans les spires. Le moteur brushless n'en a pas : le variateur (un onduleur) alimente tour à tour ses bobinages, guidé par des capteurs de position (effet Hall) ou par la mesure des f.é.m. Il règle aussi la vitesse."};
  return {fig:f2_mot_brush(),q:"Quel est le principal avantage d'un moteur brushless par rapport à un moteur à courant continu à balais ?",type:"ch",...mc("Pas d'usure de balais : meilleur rendement et moins d'entretien",["Il se branche directement sur la batterie, sans électronique","Son couple ne dépend pas du courant","Il est toujours moins cher qu'un moteur à balais"]),
    expl:"Sans contact frottant (balais sur collecteur), le moteur brushless s'use peu, chauffe moins et a un meilleur rendement : on le trouve dans les drones, les vélos à assistance et les robots. En contrepartie, il exige un variateur électronique."}; }
];

const MT2=[
/* f.é.m. puis vitesse à partir de U, R, I, k */
()=>{ const o=draw(()=>({U0:rnd([12,24,36,48]),R:rnd([0.1,0.2,0.3,0.5,0.8,1.2]),I:rnd([2,3,4,5,6,8,10,12,15]),k:rnd([0.03,0.05,0.06,0.08,0.1,0.12,0.15])}),o=>{ const d=o.R*o.I/o.U0, N=TPM((o.U0-o.R*o.I)/o.k); return d>=0.04&&d<=0.2&&N>=500&&N<=6000; });
  const E=o.U0-o.R*o.I, w=E/o.k, N=TPM(w), fig=fx_mot_schema({U:`U = ${o.U0} V`,R:`R = ${n4(o.R)} Ω`,I:`I = ${nf(o.I,1)} A`,E:"E = ?"});
  const ctx=`Moteur à courant continu en régime établi : U = ${o.U0} V, I = ${nf(o.I,1)} A, R = ${n4(o.R)} Ω et k = ${n4(o.k)} V·s/rad.`;
  return [{fig,ctx,q:"Calcule la force électromotrice E du moteur.",type:"num",ans:E,tolR:0.02,unit:"V",
      expl:`${F("U = E + R·I")}, donc E = U − R·I = ${o.U0} − ${n4(o.R)} × ${nf(o.I,1)} = ${U(E,"V")}.`},
    {fig,ctx,q:"Déduis-en la vitesse de rotation, en tr/min.",type:"num",ans:N,tolR:0.02,unit:"tr/min",
      expl:`${F(`Ω = ${FRAC("E","k")}`)} = ${FRAC(n4(E),n4(o.k))} = ${nf(w,1)} rad/s ; ${F(`N = ${FRAC("60·Ω","2π")}`)} = ${U(N,"tr/min")}.`}]; },
/* courant puis tension nécessaires pour un couple et une vitesse */
()=>{ const o=draw(()=>({k:rnd([0.04,0.05,0.06,0.08,0.1,0.12]),R:rnd([0.1,0.2,0.3,0.5,0.8]),C:rnd([0.2,0.3,0.4,0.5,0.8,1,1.2,1.5]),N:rnd([1000,1500,2000,2400,3000])}),o=>{ const I=o.C/o.k, Uv=o.k*W(o.N)+o.R*I; return I>=1&&I<=30&&Uv>=6&&Uv<=60&&o.R*I/Uv>=0.04&&o.R*I/Uv<=0.25; });
  const I=o.C/o.k, E=o.k*W(o.N), Uv=E+o.R*I;
  const ctx=`Un moteur à courant continu (k = ${n4(o.k)} N·m/A, soit aussi ${n4(o.k)} V·s/rad ; R = ${n4(o.R)} Ω) doit entraîner une charge à ${nf(o.N,0)} tr/min en fournissant un couple de ${n4(o.C)} N·m. Pertes mécaniques négligées.`;
  const fig=f2_mot_eqmeca({U:"U = ?",I:"I = ?",R:`R = ${n4(o.R)} Ω`,N:`N = ${nf(o.N,0)} tr/min`,C:`C = ${n4(o.C)} N·m`,load:"charge",cap:[`k = ${n4(o.k)} N·m/A = ${n4(o.k)} V·s/rad`]});
  return [{fig,ctx,q:"Quel courant le moteur absorbe-t-il ?",type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`${F(`I = ${FRAC("C","k")}`)} = ${FRAC(n4(o.C),n4(o.k))} = ${U(I,"A")}.`},
    {fig,ctx,q:"Quelle tension faut-il lui appliquer ?",type:"num",ans:Uv,tolR:0.02,unit:"V",
      expl:`E = k·Ω = ${n4(o.k)} × ${nf(W(o.N),1)} = ${nf(E,2)} V. ${F("U = E + R·I")} = ${nf(E,2)} + ${n4(o.R)} × ${nf(I,2)} = ${U(Uv,"V")}.`}]; },
/* bilan des puissances et rendement */
()=>{ const o=draw(()=>({U0:rnd([12,24,36,48]),I:rnd([3,4,5,6,8,10,12,15]),R:rnd([0.1,0.15,0.2,0.3,0.4,0.5,0.8]),Pm:rnd([2,3,5,8,10,15,20])}),o=>{ const Pa=o.U0*o.I, PJ=o.R*o.I*o.I; return PJ/Pa>=0.04&&PJ/Pa<=0.2&&o.Pm/Pa>=0.02&&o.Pm/Pa<=0.12; });
  const Pa=o.U0*o.I, PJ=o.R*o.I*o.I, Pu=Pa-PJ-o.Pm, eta=Pu/Pa, fig=fx_mot_bilan({Pa:"Pa = ?",Pu:"Pu = ?",PJ:"P_J = ?",Pm:`${o.Pm} W`});
  const ctx=`Moteur à courant continu alimenté sous U = ${o.U0} V et absorbant I = ${nf(o.I,1)} A. Résistance de l'induit : R = ${n4(o.R)} Ω ; pertes mécaniques (frottements, ventilation) : ${o.Pm} W.`;
  return [{fig,ctx,q:"Calcule la puissance électrique absorbée par le moteur.",type:"num",ans:Pa,tolR:0.02,unit:"W",expl:`${F("Pa = U·I")} = ${o.U0} × ${nf(o.I,1)} = ${U(Pa,"W")}.`},
    {fig,ctx,q:"Calcule les pertes par effet Joule dans l'induit.",type:"num",ans:PJ,tolR:0.02,unit:"W",expl:`${F("P_J = R·I²")} = ${n4(o.R)} × ${nf(o.I,1)}² = ${U(PJ,"W")}.`},
    {fig,ctx,q:"Déduis-en le rendement du moteur (valeur décimale).",type:"num",ans:eta,tolA:0.006,unit:"",
      expl:`${F("Pu = Pa − P_J − P_méca")} = ${nf(Pa,1)} − ${nf(PJ,1)} − ${o.Pm} = ${nf(Pu,1)} W. ${F(`η = ${FRAC("Pu","Pa")}`)} = ${FRAC(nf(Pu,1),nf(Pa,1))} = ${U(eta,"")}.`}]; },
/* identification des paramètres : essai rotor bloqué, puis essai à vide */
()=>{ const o=draw(()=>({R:rnd([0.2,0.25,0.4,0.5,0.8,1.2]),Ib:rnd([5,8,10,12,15]),U0:rnd([12,24]),I0:rnd([0.4,0.5,0.6,0.8,1,1.2]),k:rnd([0.03,0.04,0.05,0.06,0.08,0.1])}),o=>{ const Ub=o.R*o.Ib, N0=TPM((o.U0-o.R*o.I0)/o.k); return Ub>=1&&Ub<=12&&N0>=800&&N0<=6000; });
  const Ub=o.R*o.Ib, N0=Math.round(TPM((o.U0-o.R*o.I0)/o.k)/10)*10, E0=o.U0-o.R*o.I0, w0=W(N0), k=E0/w0;
  const ctx=`Pour paramétrer le modèle d'un moteur à courant continu, on réalise deux essais. Rotor bloqué : U_b = ${n4(Ub)} V et I_b = ${o.Ib} A. À vide : U0 = ${o.U0} V, I0 = ${nf(o.I0,1)} A et N0 = ${nf(N0,0)} tr/min.`;
  const fig=f2_mot_banc({t:"essai 1 : rotor bloqué",U:f2_mot_ix("U","b",` = ${n4(Ub)} V`),I:f2_mot_ix("I","b",` = ${o.Ib} A`),arbre:"bloque"},{t:"essai 2 : à vide",U:f2_mot_ix("U","0",` = ${o.U0} V`),I:f2_mot_ix("I","0",` = ${nf(o.I0,1)} A`),arbre:"libre",N:f2_mot_ix("N","0",` = ${nf(N0,0)} tr/min`)},"Deux essais du moteur à courant continu : rotor bloqué, puis à vide");
  return [{fig,ctx,q:"Rotor bloqué, la f.é.m. est nulle. Calcule la résistance R de l'induit.",type:"num",ans:o.R,tolR:0.02,unit:"Ω",
      expl:`Rotor bloqué, Ω = 0 donc E = 0 et ${F("U_b = R·I_b")} : R = ${FRAC(n4(Ub),o.Ib)} = ${U(o.R,"Ω")}.`},
    {fig,ctx,q:"Déduis de l'essai à vide la constante k du moteur, en V·s/rad.",type:"num",ans:k,tolR:0.02,unit:"V·s/rad",
      expl:`À vide : E0 = U0 − R·I0 = ${o.U0} − ${n4(o.R)} × ${nf(o.I0,1)} = ${n4(E0)} V et Ω0 = ${FRAC(`2π × ${nf(N0,0)}`,"60")} = ${nf(w0,2)} rad/s. ${F(`k = ${FRAC("E0","Ω0")}`)} = ${FRAC(n4(E0),nf(w0,2))} = ${U(k,"V·s/rad")}.`}]; },
/* point de fonctionnement avec une charge à couple constant */
()=>{ const o=draw(()=>{ const q=grille(), b=rnd([2,3,4,5]); return {...q,b,Ns:b*q.xs,Cr:q.Cd*(q.a-b)/q.a}; },o=>o.b<o.a&&Math.abs(o.Cr*1000-Math.round(o.Cr*1000))<1e-6&&o.Cr>=0.05);
  const P=o.Cr*W(o.Ns), sys=rnd(["une pompe volumétrique","un tapis roulant","un treuil de levage"]);
  const fig=fx_mot_carac({x1:o.x1,xs:o.xs,y1:o.y1,ys:o.ys,mot:[{Cd:o.Cd,N0:o.N0,lab:"moteur",lp:[o.N0*0.1,o.Cd*0.9+o.ys*0.3]}],load:{type:"c",C:o.Cr,lab:"charge",lp:[o.x1*0.97,o.Cr+o.ys*0.2],la:"end"},P:[o.Ns,o.Cr]});
  const ctx=`Un moteur à courant continu, alimenté sous tension constante, entraîne directement ${sys} qui oppose un couple résistant constant C_r = ${n4(o.Cr)} N·m.`;
  return [{fig,ctx,q:"Au point de fonctionnement, le couple moteur égale le couple résistant. Quelle est la vitesse de rotation ?",type:"num",ans:o.Ns,tolR:0.02,unit:"tr/min",
      expl:`Le point de fonctionnement est l'intersection des deux caractéristiques (${F("C_moteur = C_r")}) : on lit N = ${U(o.Ns,"tr/min")}. Par le calcul : ${F(`N = N0·(1 − ${FRAC("C_r","C_d")})`)} = ${nf(o.N0,0)} × (1 − ${FRAC(n4(o.Cr),n4(o.Cd))}) = ${nf(o.Ns,0)} tr/min.`},
    {fig,ctx,q:"Calcule la puissance utile fournie à la charge.",type:"num",ans:P,tolR:0.02,unit:"W",
      expl:`Ω = ${FRAC(`2π × ${nf(o.Ns,0)}`,"60")} = ${nf(W(o.Ns),1)} rad/s ; ${F("P = C_r·Ω")} = ${n4(o.Cr)} × ${nf(W(o.Ns),1)} = ${U(P,"W")}.`}]; },
/* chronogramme des impulsions d'un moteur pas à pas */
()=>{ const o=draw(()=>({T:rnd([0.5,1,2,2.5,4,5]),n:rnd([200,400])}),o=>{ const N=60*1000/o.T/o.n; return N>=30&&N<=600; });
  const f=1000/o.T, N=60*f/o.n, fig=fx_mot_impuls({T:o.T,th:o.T/2,n:4,ts:o.T/2});
  const ctx="Le chronogramme montre les impulsions de commande envoyées par la carte au driver d'un moteur pas à pas : chaque impulsion fait avancer le moteur d'un pas.";
  return [{fig,ctx,q:"Lis la période T des impulsions, puis calcule leur fréquence f.",type:"num",ans:f,tolR:0.02,unit:"Hz",
      expl:`D'un front montant au suivant : T = ${nf(o.T,2)} ms = ${nf(o.T/1000,4)} s. ${F(`f = ${FRAC("1","T")}`)} = ${FRAC("1",nf(o.T/1000,4))} = ${U(f,"Hz")}.`},
    {fig,ctx,q:`Le moteur fait ${o.n} pas par tour. Calcule sa vitesse de rotation, en tr/min.`,type:"num",ans:N,tolR:0.02,unit:"tr/min",
      expl:`Vitesse en tours par seconde : ${FRAC(`${nf(f,0)} pas/s`,`${o.n} pas/tr`)} = ${nf(f/o.n,3)} tr/s. ${F(`N = ${FRAC("60·f","n")}`)} = ${FRAC(`60 × ${nf(f,0)}`,o.n)} = ${U(N,"tr/min")}.`}]; },
/* brushless : tension moyenne, puis rapport cyclique du variateur */
()=>{ const [S,Ub]=rnd([[3,11.1],[4,14.8],[6,22.2]]);
  const o=draw(()=>({Kv:rnd([400,500,700,800,920,1000]),N:rnd([3000,4000,5000,6000,7000,8000,9000,10000])}),o=>{ const a=o.N/o.Kv/Ub; return a>=0.3&&a<=0.9; });
  const Um=o.N/o.Kv, al=Um/Ub*100;
  const ctx=`Un moteur brushless (Kv = ${nf(o.Kv,0)} tr/min/V) est alimenté par une batterie ${S}S de ${nf(Ub,1)} V, à travers un variateur qui règle la tension moyenne appliquée par modulation de largeur d'impulsion : ${F("U_moy = α·U_bat")}. On néglige la baisse de vitesse due à la charge.`;
  const fig=f2_mot_bldc({bat:["batterie",`LiPo ${S}S`,`${nf(Ub,1)} V`],box:["variateur","MLI"],under:"α = ?",wire:f2_mot_ix("U","moy"," = ?"),Kv:f2_mot_ix("K","v",` = ${nf(o.Kv,0)} tr/min/V`),N:`N = ${nf(o.N,0)} tr/min`});
  return [{fig,ctx,q:`Quelle tension moyenne faut-il appliquer pour que le moteur tourne à ${nf(o.N,0)} tr/min ?`,type:"num",ans:Um,tolR:0.02,unit:"V",
      expl:`${F("N ≈ Kv·U_moy")}, donc ${F(`U_moy = ${FRAC("N","Kv")}`)} = ${FRAC(nf(o.N,0),nf(o.Kv,0))} = ${U(Um,"V")}.`},
    {fig,ctx,q:"Quel rapport cyclique α le variateur doit-il imposer, en % ?",type:"num",ans:al,tolR:0.02,unit:"%",
      expl:`${F(`α = ${FRAC("U_moy","U_bat")}`)} = ${FRAC(nf(Um,3),nf(Ub,1))} = ${nf(Um/Ub,3)}, soit ${U(al,"%")}.`}]; },
/* plaque signalétique : couple nominal, puis pertes */
()=>{ const p=plaque(), w=W(p.N), C=p.P/w;
  return [{fig:p.fig,q:"Avec la plaque signalétique, calcule le couple utile nominal du moteur.",type:"num",ans:C,tolR:0.02,unit:"N·m",
      expl:`Ω = ${FRAC(`2π × ${nf(p.N,0)}`,"60")} = ${nf(w,1)} rad/s. P est la puissance utile : ${F(`C = ${FRAC("P","Ω")}`)} = ${FRAC(p.P,nf(w,1))} = ${U(C,"N·m")}.`},
    {fig:p.fig,q:"Calcule les pertes totales du moteur au fonctionnement nominal.",type:"num",ans:p.Pa-p.P,tolR:0.02,unit:"W",
      expl:`${F("pertes = Pa − Pu = U·I − P")} = ${p.U0} × ${nf(p.I,1)} − ${p.P} = ${U(p.Pa-p.P,"W")}.`}]; },
/* génératrice : f.é.m., puis courant renvoyé à la batterie */
()=>{ const o=draw(()=>({Ub:rnd([24,36,48]),k:rnd([0.08,0.1,0.12,0.15]),R:rnd([0.1,0.15,0.2,0.3]),N:rnd([2000,2200,2500,2800,3000,3200,3500,4000])}),o=>{ const E=o.k*W(o.N), I=(E-o.Ub)/o.R; return E/o.Ub>=1.05&&E/o.Ub<=1.3&&I>=5&&I<=60; });
  const E=o.k*W(o.N), I=(E-o.Ub)/o.R, P=o.Ub*I, fig=fx_mot_schema({gen:true,U:`U = ${o.Ub} V`,R:`R = ${n4(o.R)} Ω`,E:"E = ?",I:"I = ?"});
  const ctx=`Dans une descente, le moteur à courant continu d'un véhicule (k = ${n4(o.k)} V·s/rad, R = ${n4(o.R)} Ω) est entraîné par les roues à ${nf(o.N,0)} tr/min. Il reste relié à la batterie, de tension U = ${o.Ub} V.`;
  return [{fig,ctx,q:"Calcule la f.é.m. E de la machine entraînée par les roues.",type:"num",ans:E,tolR:0.02,unit:"V",
      expl:`Ω = ${FRAC(`2π × ${nf(o.N,0)}`,"60")} = ${nf(W(o.N),1)} rad/s ; ${F("E = k·Ω")} = ${n4(o.k)} × ${nf(W(o.N),1)} = ${U(E,"V")}.`},
    {fig,ctx,q:"E est supérieure à U : la machine fonctionne en génératrice. Calcule le courant qu'elle renvoie dans la batterie.",type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`En génératrice, la loi des mailles s'écrit ${F("E = U + R·I")}, donc ${F(`I = ${FRAC("E − U","R")}`)} = ${FRAC(`${nf(E,2)} − ${o.Ub}`,n4(o.R))} = ${U(I,"A")}. La batterie reçoit U·I = ${nf(P,0)} W : c'est le freinage récupératif.`}]; },
/* effet d'une tension divisée par 2 sur la caractéristique */
()=>{ const q=draw(()=>grille(),q=>q.a%2===0&&q.c%2===0), U0=rnd([12,24,36,48]), nums=shuffle(["1","2","3"]);
  const cand=[{Cd:q.Cd,N0:q.N0/2,np:[0.2*q.N0,0.6*q.Cd]},{Cd:q.Cd/2,N0:q.N0/2,np:[0.3*q.N0,0.2*q.Cd]},{Cd:q.Cd/2,N0:q.N0,np:[0.55*q.N0,0.225*q.Cd]}];
  const mot=[{Cd:q.Cd,N0:q.N0,lab:`U = ${U0} V`,lp:[q.N0*0.62,q.Cd*0.38+q.ys*0.3]}].concat(cand.map((c,i)=>({...c,cls:"v-t",dash:1,num:nums[i]})));
  const fig=fx_mot_carac({x1:q.x1,xs:q.xs,y1:q.y1,ys:q.ys,mot});
  return {fig,ctx:`La droite en trait plein est la caractéristique mécanique d'un moteur à courant continu alimenté sous U = ${U0} V. Les droites en tirets sont des propositions.`,
    q:`Ce moteur est maintenant alimenté sous ${FRAC("U","2")} = ${U0/2} V. Quelle droite représente sa nouvelle caractéristique ?`,type:"ch",ch:["Droite 1","Droite 2","Droite 3"],ok:+nums[1]-1,
    expl:`${F(`Ω0 = ${FRAC("U","k")}`)} et ${F(`C_d = ${FRAC("k·U","R")}`)} sont proportionnels à U : sous ${FRAC("U","2")}, la vitesse à vide et le couple de démarrage sont tous deux divisés par 2. La nouvelle caractéristique est parallèle à l'ancienne : c'est la droite ${nums[1]}.`}; },
/* courant à vide : couple utile, puis puissance utile */
()=>{ const o=draw(()=>({k:rnd([0.04,0.05,0.06,0.08,0.1]),I0:rnd([0.3,0.4,0.5,0.6,0.8,1]),I:rnd([3,4,5,6,8,10,12]),N:rnd([1200,1500,1800,2000,2400,2800])}),o=>o.I>=5*o.I0);
  const Cf=o.k*o.I0, Cu=o.k*(o.I-o.I0), P=Cu*W(o.N);
  const ctx=`Un moteur à courant continu (k = ${n4(o.k)} N·m/A) absorbe I0 = ${nf(o.I0,1)} A à vide : ce courant sert uniquement à vaincre ses frottements internes, de couple supposé constant. En charge, il absorbe I = ${nf(o.I,1)} A et tourne à ${nf(o.N,0)} tr/min.`;
  const fig=f2_mot_banc({t:"à vide",I:f2_mot_ix("I","0",` = ${nf(o.I0,1)} A`),arbre:"libre"},{t:"en charge",I:`I = ${nf(o.I,1)} A`,arbre:"charge",N:`N = ${nf(o.N,0)} tr/min`,C:f2_mot_ix("C","u"," = ?")},"Le même moteur à courant continu à vide, puis en charge");
  return [{fig,ctx,q:"Calcule le couple utile disponible sur l'arbre en charge.",type:"num",ans:Cu,tolR:0.02,unit:"N·m",
      expl:`Couple de frottement : k·I0 = ${n4(o.k)} × ${nf(o.I0,1)} = ${nf(Cf,3)} N·m. ${F("Cu = k·(I − I0)")} = ${n4(o.k)} × (${nf(o.I,1)} − ${nf(o.I0,1)}) = ${U(Cu,"N·m")}.`},
    {fig,ctx,q:"Calcule la puissance utile correspondante.",type:"num",ans:P,tolR:0.02,unit:"W",
      expl:`Ω = ${FRAC(`2π × ${nf(o.N,0)}`,"60")} = ${nf(W(o.N),1)} rad/s ; ${F("Pu = Cu·Ω")} = ${nf(Cu,4)} × ${nf(W(o.N),1)} = ${U(P,"W")}.`}]; },
/* pas à pas et vis : nombre d'impulsions, puis durée */
()=>{ const o=draw(()=>({n:rnd([200,400]),mu:rnd([1,2,4,8,16]),p:rnd([1,2,4,5,8]),d:rnd([10,15,25,40,50,120]),f:rnd([2000,4000,5000,8000,10000,16000])}),o=>{ const ni=o.d/o.p*o.n*o.mu; return Number.isInteger(ni)&&ni/o.f>=0.2&&ni/o.f<=30; });
  const ni=o.d/o.p*o.n*o.mu, t=ni/o.f, th=360/o.n;
  const ctx=`Axe linéaire : moteur pas à pas de ${nf(th,1)}° par pas, ${o.mu>1?`driver réglé en micro-pas ${FRAC("1",o.mu)} (une impulsion fait tourner le moteur de ${FRAC("1",o.mu)} de pas)`:"driver en pas entiers (une impulsion = un pas)"}, vis à billes de pas ${o.p} mm entraînée directement par le moteur.`;
  const fig=f2_mot_axe({mp:o.mu>1?["1 pas =",`${o.mu} micro-pas`]:["pas entiers"],pas:`${nf(th,1)}° par pas`,p:`vis à billes : pas ${o.p} mm`,d:`d = ${o.d} mm`});
  return [{fig,ctx,q:`Combien d'impulsions le driver doit-il recevoir pour déplacer le chariot de ${o.d} mm ?`,type:"num",ans:ni,tolA:0,unit:"impulsions",
      expl:`Tours de vis : ${FRAC(o.d,o.p)} = ${nf(o.d/o.p,3)} tr. Impulsions par tour : ${o.n}${o.mu>1?` × ${o.mu} = ${nf(o.n*o.mu,0)}`:""}. ${F(`n = ${FRAC("d","p")} × impulsions par tour`)} = ${nf(o.d/o.p,3)} × ${nf(o.n*o.mu,0)} = ${U(ni,"impulsions")}.`},
    {fig,ctx,q:`Les impulsions sont envoyées à ${nf(o.f,0)} Hz. Combien de temps dure ce déplacement ?`,type:"num",ans:t,tolR:0.02,unit:"s",
      expl:`${F(`t = ${FRAC("n","f")}`)} = ${FRAC(nf(ni,0),nf(o.f,0))} = ${U(t,"s")}.`}]; }
];

const MT3=[
/* point de fonctionnement complet d'une pompe, puis exigence de vitesse */
()=>{ const tgt=rnd([0,1]);
  const o=draw(()=>({U0:rnd([12,24,36]),k:rnd([0.04,0.05,0.06,0.08]),R:rnd([0.2,0.3,0.4,0.5,0.8]),Cr:rnd([0.2,0.3,0.4,0.5,0.6]),Cf:rnd([0.02,0.03,0.04,0.05]),Nm:rnd([1500,1800,2000,2400,2600,3000,3200,3600])}),
    o=>{ const I=(o.Cr+o.Cf)/o.k, N=TPM((o.U0-o.R*I)/o.k); return o.R*I/o.U0>=0.04&&o.R*I/o.U0<=0.25&&N>=1000&&N<=6000&&far(N,o.Nm,0.05)&&(N>=o.Nm)===(tgt===0); });
  const I=(o.Cr+o.Cf)/o.k, E=o.U0-o.R*I, w=E/o.k, N=TPM(w), ok=N>=o.Nm;
  const ctx=`Une pompe volumétrique oppose un couple résistant constant de ${n4(o.Cr)} N·m. Elle est entraînée directement par un moteur à courant continu alimenté sous ${o.U0} V : k = ${n4(o.k)} N·m/A, R = ${n4(o.R)} Ω ; ses frottements internes équivalent à un couple de ${n4(o.Cf)} N·m.`;
  const fig=f2_mot_eqmeca({U:`U = ${o.U0} V`,I:"I = ?",R:`R = ${n4(o.R)} Ω`,N:"N = ?",C:f2_mot_ix("C","r",` = ${n4(o.Cr)} N·m`),Cd:-1,load:"pompe",cap:[`k = ${n4(o.k)} N·m/A ; frottements internes : `+f2_mot_ix("C","f",` = ${n4(o.Cf)} N·m`)]});
  return [{fig,ctx,q:"En régime établi, calcule le courant absorbé par le moteur.",type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`Le couple électromagnétique équilibre la charge et les frottements : ${F("k·I = C_r + C_f")}, d'où I = ${FRAC(`${n4(o.Cr)} + ${n4(o.Cf)}`,n4(o.k))} = ${U(I,"A")}.`},
    {fig,ctx,q:"Calcule la vitesse de rotation de la pompe, en tr/min.",type:"num",ans:N,tolR:0.02,unit:"tr/min",
      expl:`${F("E = U − R·I")} = ${o.U0} − ${n4(o.R)} × ${nf(I,3)} = ${nf(E,3)} V ; ${F(`Ω = ${FRAC("E","k")}`)} = ${nf(w,1)} rad/s, soit N = ${U(N,"tr/min")}.`},
    {fig,ctx,q:`Exigence : la pompe doit tourner à au moins ${nf(o.Nm,0)} tr/min. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(N,0)} tr/min ${ok?"≥":"<"} ${nf(o.Nm,0)} tr/min : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faudrait augmenter la tension d'alimentation."}`}]; },
/* choix d'un moteur dans un catalogue : couple et vitesse demandés */
()=>{ const o=draw(()=>({F:rnd([20,30,40,50,60,80]),D:rnd([100,125,150,200]),v:rnd([0.5,0.8,1,1.2,1.5]),k:rnd([10,15,20,25,30]),eta:rnd([0.8,0.85,0.9])}),o=>{ const Cm=o.F*o.D/2000/(o.k*o.eta), Nm=o.v/(Math.PI*o.D/1000)*60*o.k; return Cm>=0.08&&Cm<=2&&Nm>=1000&&Nm<=5000; });
  const Cr=o.F*o.D/2000, Nr=o.v/(Math.PI*o.D/1000)*60, Cm=Cr/(o.k*o.eta), Nm=Nr*o.k;
  const mk=(a,b)=>{ const C=Math.round(Cm*a*100)/100, N=Math.round(Nm*b/100)*100; return {C,N,P:Math.round(C*W(N))}; };
  const cat=draw(()=>[mk(rnd([1.08,1.12,1.18,1.25]),rnd([1.08,1.12,1.18,1.25])),mk(rnd([1.6,1.8,2.2]),rnd([1.4,1.6,1.8])),mk(rnd([0.7,0.8,0.88]),rnd([1.3,1.6,2])),mk(rnd([1.5,1.8,2.5]),rnd([0.6,0.75,0.85]))],
    c=>{ const okC=m=>m.C>=Cm*1.04, okN=m=>m.N>=Nm*1.04; return okC(c[0])&&okN(c[0])&&okC(c[1])&&okN(c[1])&&c[1].P>c[0].P*1.2&&c[2].C<=Cm*0.96&&okN(c[2])&&okC(c[3])&&c[3].N<=Nm*0.96&&new Set(c.map(m=>m.P)).size===4; });
  const ord=shuffle([0,1,2,3]), nm=["A","B","C","D"], name=i=>`Moteur ${nm[ord.indexOf(i)]}`;
  const data=table(["Moteur","Couple nominal","Vitesse nominale","Puissance nominale"],ord.map((i,j)=>[`Moteur ${nm[j]}`,`${nf(cat[i].C,2)} N·m`,`${nf(cat[i].N,0)} tr/min`,`${cat[i].P} W`]));
  const why=[`${name(0)} : couple et vitesse suffisants, puissance la plus faible`,`${name(1)} : convient aussi, mais il est plus puissant, donc surdimensionné`,`${name(2)} : couple insuffisant (${nf(cat[2].C,2)} N·m)`,`${name(3)} : vitesse insuffisante (${nf(cat[3].N,0)} tr/min)`];
  const ctx=`Robot mobile : chaque roue motrice (diamètre ${o.D} mm) doit exercer un effort de ${o.F} N au sol à la vitesse de ${nf(o.v,1)} m/s. Elle est entraînée par un moteur à travers un réducteur de rapport r = ${FRAC("1",o.k)} et de rendement ${nf(o.eta,2)}.`;
  const fig=f2_mot_roue({D:`D = ${o.D} mm`,v:`v = ${nf(o.v,1)} m/s`,F:`F = ${o.F} N`,k:o.k,eta:o.eta});
  return [{fig,data,ctx,q:"Calcule le couple que le moteur doit fournir.",type:"num",ans:Cm,tolR:0.02,unit:"N·m",
      expl:`Couple à la roue : ${F(`C_r = F·${FRAC("D","2")}`)} = ${o.F} × ${nf(o.D/2000,4)} = ${nf(Cr,3)} N·m. Au moteur : ${F(`C_m = ${FRAC("C_r·r","η")}`)} = ${FRAC(nf(Cr,3),`${o.k} × ${nf(o.eta,2)}`)} = ${U(Cm,"N·m")}.`},
    {fig,data,ctx,q:"Calcule la vitesse de rotation que le moteur doit atteindre, en tr/min.",type:"num",ans:Nm,tolR:0.02,unit:"tr/min",
      expl:`Roue : ${F(`N_r = ${FRAC("v","π·D")}`)} = ${FRAC(nf(o.v,1),`π × ${nf(o.D/1000,3)}`)} = ${nf(Nr/60,3)} tr/s, soit ${nf(Nr,1)} tr/min. Moteur : ${F(`N_m = ${FRAC("N_r","r")}`)} = ${nf(Nr,1)} × ${o.k} = ${U(Nm,"tr/min")}.`},
    {fig,data,ctx,q:"Quel moteur du catalogue choisir (le moins puissant qui convient) ?",type:"ch",ch:nm.map(x=>`Moteur ${x}`),ok:ord.indexOf(0),
      expl:`Il faut C ≥ ${nf(Cm,3)} N·m et N ≥ ${nf(Nm,0)} tr/min. ${why.join(" ; ")}.`}]; },
/* moto-ventilateur : point de fonctionnement lu sur les caractéristiques */
()=>{ /* étiquette « ventilateur » : à droite de la parabole près du haut, sinon à gauche, sans croiser la droite du moteur */
  const place=o=>{ const sx=296/o.x1, sy=164/o.y1, Nc=c=>Math.sqrt(c/o.aq), wl=88/sx, Ct=Math.min(o.y1,o.aq*o.x1*o.x1), h=Ct-0.35*o.ys, dT=10/sy, dB=4/sy;
    const nR=Nc(Math.min(h+dT,o.y1))+7/sx; if(nR+wl<=o.x1) return {lp:[nR,h],la:"start"};
    const nL=Nc(h-dB)-7/sx, nm=h<o.Cd?o.N0*(1-h/o.Cd):-1; if(nL-wl>=0.03*o.x1&&nm<nL-wl-5/sx) return {lp:[nL,h],la:"end"}; return null; };
  const o=draw(()=>{ const xs=rnd([500,1000]), a=rnd([5,6]), b=rnd([3,4,5]), ys=rnd([0.05,0.1,0.2,0.25]), m=rnd([1,2,3,4]), Cs=m*ys, Cd=Cs*a/(a-b), Ns=b*xs;
      return {xs,a,b,ys,m,Cs,Cd,N0:a*xs,Ns,y1:Math.ceil(Cd/ys+0.4)*ys,x1:(a+1)*xs,aq:Cs/(Ns*Ns)}; },o=>o.b<o.a&&o.Cd/o.ys<=7.2&&o.Cd/o.ys>=3&&place(o)!==null);
  const x1=o.x1, y1=o.y1, aq=o.aq, P=o.Cs*W(o.Ns), lb=place(o);
  const tq=rnd([0,1]), Nq=draw(()=>rnd([1000,1500,2000,2500,3000,3500,4000,4500,5000,5500,6000]),n=>far(n,o.Ns,0.06)&&n<=x1&&(o.Ns>=n)===(tq===0)), ok=o.Ns>=Nq;
  const fig=fx_mot_carac({x1,xs:o.xs,y1,ys:o.ys,mot:[{Cd:o.Cd,N0:o.N0,lab:"moteur",lp:[o.N0*0.1,o.Cd*0.9+o.ys*0.3]}],load:{type:"q",a:aq,lab:"ventilateur",lp:lb.lp,la:lb.la},P:[o.Ns,o.Cs]});
  const ctx="La figure donne la caractéristique mécanique d'un moteur à courant continu alimenté sous tension constante, et celle du ventilateur qu'il entraîne directement : le couple résistant du ventilateur croît comme le carré de sa vitesse.";
  return [{fig,ctx,q:"Lis la vitesse de rotation au point de fonctionnement du groupe moto-ventilateur.",type:"num",ans:o.Ns,tolR:0.02,unit:"tr/min",
      expl:`Le point de fonctionnement est l'intersection des deux caractéristiques, où ${F("C_moteur = C_ventilateur")} : N = ${U(o.Ns,"tr/min")}.`},
    {fig,ctx,q:"Calcule la puissance utile fournie au ventilateur en ce point.",type:"num",ans:P,tolR:0.02,unit:"W",
      expl:`On lit C = ${n4(o.Cs)} N·m. Ω = ${FRAC(`2π × ${nf(o.Ns,0)}`,"60")} = ${nf(W(o.Ns),1)} rad/s ; ${F("P = C·Ω")} = ${n4(o.Cs)} × ${nf(W(o.Ns),1)} = ${U(P,"W")}.`},
    {fig,ctx,q:`Exigence : pour assurer le débit d'air, le ventilateur doit tourner à au moins ${nf(Nq,0)} tr/min. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(o.Ns,0)} tr/min ${ok?"≥":"<"} ${nf(Nq,0)} tr/min : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faudrait augmenter la tension du moteur pour décaler sa caractéristique vers la droite."}`}]; },
/* freinage récupératif en descente */
()=>{ const [veh,m,Ub,vb]=rnd([["Un vélo à assistance électrique et son cycliste",rnd([90,100,110]),36,"descendent"],["Un scooter électrique et son pilote",rnd([180,200,220]),48,"descendent"],["Une voiturette électrique chargée",rnd([500,600,700]),48,"descend"]]);
  const p=rnd([4,5,6,8,10]), v=rnd([15,20,25,30]), Lm=rnd([500,800,1000,1200,1500]), eta=rnd([0.6,0.65,0.7,0.75]);
  const a=Math.atan(p/100), sa=Math.sin(a), vs=v/3.6, P=m*g*sa*vs, Pb=eta*P, I=Pb/Ub, t=Lm/vs, E=Pb*t/3600;
  const Er=draw(()=>nice(E*rnd([0.6,0.75,0.8,1.25,1.3,1.5])),x=>far(x,E,0.08)), ok=E>=Er;
  const ctx=`${veh} (${m} kg au total) ${vb} une pente de ${p} % à la vitesse constante de ${v} km/h. La machine électrique retient le véhicule en fonctionnant en génératrice ; on néglige les frottements et la résistance de l'air. Rendement de la conversion jusqu'à la batterie (${Ub} V) : ${nf(eta,2)}.`;
  const vk=/vélo/.test(veh)?"velo":/scooter/.test(veh)?"scooter":"voiturette";
  const fig=f2_mot_pente({p,veh:vk,v:`v = ${v} km/h`,m:`${vk==="velo"?"vélo + cycliste":vk==="scooter"?"scooter + pilote":"voiturette chargée"} : m = ${m} kg`,side:"chaine",P:"P = ?",eta:`η = ${nf(eta,2)}`,I:"I = ?",Ub:`${Ub} V`});
  return [{fig,ctx,q:"Calcule la puissance mécanique que la machine doit absorber pour maintenir la vitesse constante.",type:"num",ans:P,tolR:0.02,unit:"W",
      expl:`Pente de ${p} % : α = arctan(${nf(p/100,2)}) = ${nf(deg(a),2)}°. À vitesse constante, la machine absorbe la puissance du poids : ${F("P = m·g·sin α·v")} = ${m} × 9,81 × ${nf(sa,4)} × ${nf(vs,3)} = ${U(P,"W")}.`},
    {fig,ctx,q:"Calcule le courant renvoyé dans la batterie.",type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`Puissance reçue par la batterie : ${nf(eta,2)} × ${nf(P,1)} = ${nf(Pb,1)} W. ${F(`I = ${FRAC("P_bat","U")}`)} = ${FRAC(nf(Pb,1),Ub)} = ${U(I,"A")}.`},
    {fig,ctx,q:`La descente mesure ${nf(Lm,0)} m. Exigence : récupérer au moins ${n4(Er)} Wh. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`Durée : ${FRAC(nf(Lm,0),nf(vs,3))} = ${nf(t,1)} s. ${F("E = P_bat·t")} = ${nf(Pb,1)} × ${nf(t,1)} = ${nf(Pb*t,0)} J, soit ${FRAC(nf(Pb*t,0),"3 600")} = ${nf(E,2)} Wh ${ok?"≥":"<"} ${n4(Er)} Wh : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* démarrage : courant direct, limitation, possibilité de démarrer */
()=>{ const o=draw(()=>({U0:rnd([24,36,48]),R:rnd([0.1,0.15,0.2,0.25,0.4]),k:rnd([0.05,0.08,0.1,0.12,0.15]),Im:rnd([20,30,40,50,60]),Cr:rnd([1,1.5,2,2.5,3,4,5,6])}),o=>o.U0/o.R>=3*o.Im&&far(o.k*o.Im,o.Cr,0.08));
  const Id=o.U0/o.R, Cd=o.k*o.Im, ok=Cd>o.Cr;
  const ctx=`Moteur à courant continu : tension nominale ${o.U0} V, R = ${n4(o.R)} Ω, k = ${n4(o.k)} N·m/A. Il est alimenté par un variateur qui limite le courant à ${o.Im} A.`;
  const fig=f2_mot_chdc({bat:["source",`${o.U0} V`],box:["variateur",`limite ${o.Im} A`],C:f2_mot_ix("C","d"," = ?"),c2:`R = ${n4(o.R)} Ω ; k = ${n4(o.k)} N·m/A`,c3:"charge à démarrer"});
  return [{fig,ctx,q:"Calcule le courant de démarrage si le moteur était branché directement sous sa tension nominale.",type:"num",ans:Id,tolR:0.02,unit:"A",
      expl:`Au démarrage, Ω = 0 donc E = 0 : ${F(`I_d = ${FRAC("U","R")}`)} = ${FRAC(o.U0,n4(o.R))} = ${U(Id,"A")}, ${nf(Id/o.Im,1)} fois la limite du variateur.`},
    {fig,ctx,q:"Avec la limitation du variateur, quel couple le moteur peut-il fournir au démarrage ?",type:"num",ans:Cd,tolR:0.02,unit:"N·m",
      expl:`${F("C_d = k·I_max")} = ${n4(o.k)} × ${o.Im} = ${U(Cd,"N·m")}.`},
    {fig,ctx,q:`Au démarrage, la charge oppose un couple de ${nf(o.Cr,1)} N·m. Le moteur peut-il démarrer ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(Cd,2)} N·m ${ok?">":"<"} ${nf(o.Cr,1)} N·m : ${ok?"le couple moteur dépasse le couple résistant, le moteur démarre.":"le couple moteur est insuffisant, le moteur reste bloqué ; il faudrait un variateur autorisant un courant plus élevé ou un réducteur."}`}]; },
/* repérer l'erreur dans un calcul */
()=>{ const v=rnd([0,1,2,3,4,5]); let ctx, st, bad, why, fig;
  if(v===0){ const U0=rnd([12,24]), R=rnd([0.4,0.5,0.8]), I=rnd([2,3,4]), k=rnd([0.04,0.05,0.06]), E=U0-R*I, w=E/k;
    ctx=`Vitesse d'un moteur à courant continu : U = ${U0} V, R = ${n4(R)} Ω, I = ${I} A, k = ${n4(k)} V·s/rad.`;
    st=[`E = U − R·I = ${n4(E)} V`,`Ω = ${FRAC("E","k")} = ${nf(w,1)} rad/s`,`N = ${nf(w,1)} tr/min`]; bad=2;
    why=`Ω est en rad/s : N = ${FRAC("60·Ω","2π")} = ${FRAC(`60 × ${nf(w,1)}`,"2π")} = ${nf(TPM(w),0)} tr/min.`;
    fig=f2_mot_eqmeca({U:`U = ${U0} V`,I:`I = ${I} A`,R:`R = ${n4(R)} Ω`,N:"N = ?",cap:[`k = ${n4(k)} V·s/rad`]}); }
  else if(v===1){ const E=rnd([18,20,22]), R=rnd([0.5,0.8,1]), I=rnd([3,4,5]);
    ctx=`Tension d'alimentation d'un moteur à courant continu : E = ${E} V, R = ${n4(R)} Ω, I = ${I} A.`;
    st=[`U = E − R·I = ${n4(E-R*I)} V`,`Pa = U·I = ${nf((E-R*I)*I,1)} W`,`Le moteur absorbe ${nf((E-R*I)*I,1)} W.`]; bad=0;
    why=`La chute de tension R·I s'ajoute à la f.é.m. : U = E + R·I = ${n4(E+R*I)} V.`;
    fig=fx_mot_schema({U:"U = ?",R:`R = ${n4(R)} Ω`,E:`E = ${E} V`,I:`I = ${I} A`}); }
  else if(v===2){ const U0=rnd([24,48]), I=rnd([5,8,10]), R=rnd([0.2,0.3,0.4]), Pa=U0*I;
    ctx=`Pertes et rendement d'un moteur (U = ${U0} V, I = ${I} A, R = ${n4(R)} Ω, pertes mécaniques négligées).`;
    st=[`Pa = U·I = ${nf(Pa,0)} W`,`P_J = R·I = ${nf(R*I,2)} W`,`η = ${FRAC("Pa − P_J","Pa")} = ${nf((Pa-R*I)/Pa,3)}`]; bad=1;
    why=`Les pertes Joule valent P_J = R·I² = ${nf(R*I*I,1)} W, d'où η = ${FRAC(`${nf(Pa,0)} − ${nf(R*I*I,1)}`,nf(Pa,0))} = ${nf((Pa-R*I*I)/Pa,3)}.`;
    fig=fx_mot_bilan({Pa:"Pa",Pu:"Pu",PJ:f2_mot_ix("P","J"),Pm:"négligées"}); }
  else if(v===3){ const U0=rnd([24,36]), R=rnd([0.3,0.4,0.5]), k=rnd([0.05,0.06]), Nn=rnd([2500,3000]), E=k*W(Nn);
    ctx=`Courant de démarrage d'un moteur : U = ${U0} V, R = ${n4(R)} Ω, k = ${n4(k)} V·s/rad, vitesse nominale ${nf(Nn,0)} tr/min.`;
    st=[`Au démarrage, E = k·Ω_nominale = ${nf(E,2)} V`,`I_d = ${FRAC("U − E","R")} = ${nf((U0-E)/R,1)} A`,"Le courant de démarrage reste modéré."]; bad=0;
    why=`Au démarrage, le rotor est immobile : Ω = 0 et E = 0, donc I_d = ${FRAC("U","R")} = ${FRAC(U0,n4(R))} = ${nf(U0/R,1)} A.`;
    fig=f2_mot_demar({U:`U = ${U0} V`,R:`R = ${n4(R)} Ω`,I:f2_mot_ix("I","d"," = ?"),cap:"mise sous tension (démarrage)"}); }
  else if(v===4){ const P=rnd([150,250,400]), U0=rnd([24,48]), eta=rnd([0.8,0.85]);
    ctx=`Courant absorbé par un moteur dont la plaque indique P = ${P} W, U = ${U0} V et η = ${nf(eta,2)}.`;
    st=[`Plaque : P = ${P} W, U = ${U0} V, η = ${nf(eta,2)}`,`I = ${FRAC("P","U")} = ${nf(P/U0,2)} A`,`Le câble doit supporter ${nf(P/U0,2)} A.`]; bad=1;
    why=`P est la puissance utile ; la puissance absorbée vaut ${FRAC("P","η")} = ${FRAC(P,nf(eta,2))} = ${nf(P/eta,1)} W, donc I = ${FRAC(nf(P/eta,1),U0)} = ${nf(P/eta/U0,2)} A.`;
    fig=fx_mot_plaque({t:"MOTEUR À COURANT CONTINU",rows:[[`U = ${U0} V`,`P = ${P} W`],[`η = ${nf(eta,2)}`,"Service S1"]]}); }
  else { const a=rnd([45,72,90,135,180]), f=rnd([200,400,500]);
    ctx=`Nombre d'impulsions pour tourner de ${a}° avec un moteur pas à pas de 1,8° par pas, puis durée à ${f} impulsions par seconde.`;
    st=["Pas angulaire 1,8° : 200 pas par tour",`n = ${FRAC(a,"1,8")} = ${nf(a/1.8,0)} pas`,`t = n × f = ${nf(a/1.8,0)} × ${f} = ${nf(a/1.8*f,0)} s`]; bad=2;
    why=`À ${f} impulsions par seconde, la durée vaut t = ${FRAC("n","f")} = ${FRAC(nf(a/1.8,0),f)} = ${nf(a/1.8/f,3)} s.`;
    fig=f2_mot_pap({mode:"angle",tot:a,l1:`${f} impulsions/s`,l2:"une impulsion par pas",lab:`θ = ${a}°`,cap:"pas angulaire : "+f2_mot_ix("θ","p"," = 1,8°")}); }
  return {fig,ctx,data:ol(st),q:"Un élève a rédigé ce calcul. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
/* axe à moteur pas à pas : résolution, fréquence, exigence de vitesse */
()=>{ const o=draw(()=>({n:rnd([200,400]),mu:rnd([1,2,4,8,16]),p:rnd([2,4,5,8,10]),v:rnd([20,30,50,80,100,150]),fm:rnd([5000,10000,20000,25000,40000,50000])}),o=>{ const f=o.v/o.p*o.n*o.mu; return far(f,o.fm,0.06)&&f>=500; });
  const res=o.p/(o.n*o.mu)*1000, f=o.v/o.p*o.n*o.mu, ok=f<=o.fm;
  const ctx=`Axe linéaire : moteur pas à pas de ${o.n} pas par tour, driver ${o.mu>1?`en micro-pas ${FRAC("1",o.mu)}`:"en pas entiers"}, vis à billes de pas ${o.p} mm entraînée directement ; une impulsion fait avancer le moteur d'un ${o.mu>1?"micro-pas":"pas"}.`;
  const fig=f2_mot_axe({mp:o.mu>1?["1 pas =",`${o.mu} micro-pas`]:["pas entiers"],pas:`${o.n} pas par tour`,p:`vis à billes : pas ${o.p} mm`,v:`v = ${o.v} mm/s`});
  return [{fig,ctx,q:"Quelle est la résolution de l'axe, c'est-à-dire le déplacement du chariot pour une impulsion, en µm ?",type:"num",ans:res,tolR:0.02,unit:"µm",
      expl:`Un tour de vis (${o.p} mm) demande ${o.n}${o.mu>1?` × ${o.mu} = ${nf(o.n*o.mu,0)}`:""} impulsions : ${F(`Δx = ${FRAC("p","n_imp")}`)} = ${FRAC(o.p,nf(o.n*o.mu,0))} = ${nf(res/1000,5)} mm = ${U(res,"µm")}.`},
    {fig,ctx,q:`Quelle fréquence d'impulsions faut-il pour déplacer le chariot à ${o.v} mm/s ?`,type:"num",ans:f,tolR:0.02,unit:"Hz",
      expl:`${F(`f = ${FRAC("v","Δx")}`)} = ${FRAC(o.v,nf(res/1000,5))} = ${U(f,"Hz")} (soit ${nf(o.v/o.p,2)} tr/s de vis).`},
    {fig,ctx,q:`Le driver accepte au plus ${nf(o.fm,0)} impulsions par seconde. La vitesse de ${o.v} mm/s peut-elle être atteinte ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(f,0)} Hz ${ok?"≤":">"} ${nf(o.fm,0)} Hz : ${ok?"la vitesse peut être atteinte.":"la vitesse ne peut pas être atteinte ; il faudrait réduire le micro-pas ou prendre une vis de plus grand pas, au prix d'une résolution moins fine."}`}]; },
/* drone : tension nécessaire, puis choix de la batterie LiPo */
()=>{ const SS=[[2,7.4],[3,11.1],[4,14.8],[6,22.2]];
  const o=draw(()=>({Kv:rnd([700,800,920,1000,1400,2300]),N:rnd([5000,6000,7000,8000,9000,10000,12000,14000])}),o=>{ const Un=o.N/(0.8*o.Kv); return SS.some(s=>s[1]>=Un)&&SS.every(s=>far(s[1],Un,0.06)); });
  const Un=o.N/(0.8*o.Kv), i=SS.findIndex(s=>s[1]>=Un);
  const ctx=`Drone : chaque moteur brushless (Kv = ${nf(o.Kv,0)} tr/min/V) doit tourner à ${nf(o.N,0)} tr/min en vol stationnaire. En charge, sa vitesse vaut environ 80 % de sa vitesse à vide ${F("N0 = Kv·U")}.`;
  const fig=f2_mot_drone({N:`N = ${nf(o.N,0)} tr/min`,Kv:f2_mot_ix("K","v",` = ${nf(o.Kv,0)} tr/min/V`),b1:"batterie LiPo : combien de cellules ?",b2:"chaque cellule : 3,7 V"});
  return [{fig,ctx,q:"Quelle tension minimale faut-il appliquer aux moteurs ?",type:"num",ans:Un,tolR:0.02,unit:"V",
      expl:`Il faut ${F("0,8·Kv·U ≥ N")}, soit U ≥ ${FRAC(nf(o.N,0),`0,8 × ${nf(o.Kv,0)}`)} = ${U(Un,"V")}.`},
    {fig,ctx,q:"Quelle batterie LiPo choisir (la plus légère qui convient) ?",type:"ch",ch:SS.map(s=>`${s[0]}S (${nf(s[1],1)} V)`),ok:i,
      expl:`Une cellule LiPo fournit 3,7 V. Il faut au moins ${nf(Un,2)} V : ${i>0?`la ${SS[i-1][0]}S (${nf(SS[i-1][1],1)} V) ne suffit pas, `:""}la ${SS[i][0]}S (${nf(SS[i][1],1)} V) convient. Une batterie de plus de cellules conviendrait aussi, mais serait plus lourde.`}]; },
/* brushless : constante k à partir de Kv, courant, choix du variateur */
()=>{ const tgt=rnd([0,1]);
  const o=draw(()=>({Kv:rnd([300,400,500,700,900]),C:rnd([0.1,0.15,0.2,0.3,0.4,0.5,0.6,0.8]),Im:rnd([20,30,40,50,60,80])}),o=>{ const I=o.C*2*Math.PI*o.Kv/60; return I>=8&&I<=100&&far(I,o.Im,0.06)&&(I<=o.Im)===(tgt===0); });
  const k=60/(2*Math.PI*o.Kv), I=o.C/k, ok=I<=o.Im;
  const ctx=`Un moteur brushless porte l'indication Kv = ${nf(o.Kv,0)} tr/min/V : c'est sa vitesse à vide par volt. On admet qu'il se comporte comme un moteur à courant continu de constante k : ${F("E = k·Ω")} et ${F("C = k·I")}.`;
  const fig=f2_mot_bldc({bat:["batterie"],box:["variateur",`${o.Im} A max`],wire:"I = ?",Kv:f2_mot_ix("K","v",` = ${nf(o.Kv,0)} tr/min/V`),C:`C = ${n4(o.C)} N·m`});
  return [{fig,ctx,q:"Calcule sa constante k, en V·s/rad.",type:"num",ans:k,tolR:0.02,unit:"V·s/rad",
      expl:`Pour 1 V, Ω0 = ${FRAC(`2π × ${nf(o.Kv,0)}`,"60")} = ${nf(W(o.Kv),2)} rad/s. ${F(`k = ${FRAC("1 V","Ω0")}`)} = ${FRAC("60",`2π × ${nf(o.Kv,0)}`)} = ${U(k,"V·s/rad")}.`},
    {fig,ctx,q:`L'hélice demande un couple de ${n4(o.C)} N·m. Quel courant le moteur absorbe-t-il (pertes négligées) ?`,type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`${F(`I = ${FRAC("C","k")}`)} = ${FRAC(n4(o.C),nf(k,5))} = ${U(I,"A")}.`},
    {fig,ctx,q:`Le variateur supporte au plus ${o.Im} A. Convient-il ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(I,1)} A ${ok?"≤":">"} ${o.Im} A : ${ok?"le variateur convient.":"le variateur ne convient pas, il serait surchargé."}`}]; },
/* couple nominal et couple maximal sur un cycle */
()=>{ const tgt=rnd([0,1,2]);
  const o=draw(()=>{ const Cn=rnd([1,1.5,2,2.5,3]), Cx=Cn*rnd([2.5,3,3.5]), Nn=rnd([1500,2000,3000]), N2=Math.round(Nn*rnd([0.6,0.7,0.8,0.9])/100)*100, P2=Math.round(Cn*rnd([0.6,0.75,0.85,0.9,1.1,1.2,1.35])*W(N2)), C1=Math.round(Cx*rnd([0.6,0.75,0.85,1.1,1.25])*10)/10; return {Cn,Cx,Nn,N2,P2,C1,C2:P2/W(N2)}; },
    o=>{ const s2=o.C2<=o.Cn*0.95?0:o.C2>=o.Cn*1.05?1:-1, s1=o.C1<=o.Cx*0.95?0:o.C1>=o.Cx*1.05?1:-1; if(s1<0||s2<0||s1+s2===2) return false; return (s2?1:s1?2:0)===tgt; });
  const C=["Oui, pour les deux phases","Non : en phase 2, le couple dépasse le couple nominal","Non : en phase 1, le couple dépasse le couple maximal"];
  const ctx=`Moteur de convoyeur : couple nominal ${nf(o.Cn,1)} N·m (utilisable en permanence), couple maximal ${nf(o.Cx,2)} N·m (pendant quelques secondes), vitesse nominale ${nf(o.Nn,0)} tr/min. Cycle : phase 1, accélération de 0,5 s demandant ${nf(o.C1,1)} N·m ; phase 2, régime établi, puissance utile ${o.P2} W à ${nf(o.N2,0)} tr/min.`;
  const fig=f2_mot_cycle({C1:f2_mot_ix("C","1",` = ${nf(o.C1,1)} N·m`),P2:f2_mot_ix("P","2",` = ${o.P2} W`),C2:f2_mot_ix("C","2"," = ?"),N2:nf(o.N2,0),t1:"0,5 s"});
  return [{fig,ctx,q:"Calcule le couple demandé au moteur pendant la phase 2.",type:"num",ans:o.C2,tolR:0.02,unit:"N·m",
      expl:`Ω2 = ${FRAC(`2π × ${nf(o.N2,0)}`,"60")} = ${nf(W(o.N2),1)} rad/s ; ${F(`C = ${FRAC("P","Ω")}`)} = ${FRAC(o.P2,nf(W(o.N2),1))} = ${U(o.C2,"N·m")}.`},
    {fig,ctx,q:"Le moteur convient-il pour ce cycle ?",type:"ch",ch:C,ok:tgt,
      expl:`Phase 2, permanente : ${nf(o.C2,2)} N·m ${o.C2<=o.Cn?"≤":">"} ${nf(o.Cn,1)} N·m (couple nominal). Phase 1, brève : ${nf(o.C1,1)} N·m ${o.C1<=o.Cx?"≤":">"} ${nf(o.Cx,2)} N·m (couple maximal). ${C[tgt]}.`}]; },
/* tension nécessaire, puis fin de décharge de la batterie */
()=>{ const tgt=rnd([0,1]);
  const o=draw(()=>({k:rnd([0.05,0.06,0.08,0.1]),R:rnd([0.2,0.3,0.4,0.5]),C:rnd([0.3,0.4,0.5,0.6,0.8,1]),N:rnd([1500,1800,2000,2400,2800,3000]),ns:rnd([7,10,13]),cm:rnd([3,3.2])}),o=>{ const Un=o.k*W(o.N)+o.R*o.C/o.k; return o.ns*3.6>=Un*1.05&&far(o.ns*o.cm,Un,0.05)&&o.R*o.C/o.k/Un<=0.25&&(o.ns*o.cm>=Un)===(tgt===0); });
  const I=o.C/o.k, E=o.k*W(o.N), Un=E+o.R*I, Um=o.ns*o.cm, ok=Um>=Un;
  const ctx=`Un moteur à courant continu (k = ${n4(o.k)} V·s/rad, R = ${n4(o.R)} Ω) doit entraîner une charge de couple ${n4(o.C)} N·m à ${nf(o.N,0)} tr/min (frottements négligés). Il est alimenté par une batterie de ${o.ns} cellules Li-ion en série (3,6 V nominal par cellule), à travers un variateur dont le rapport cyclique peut atteindre 100 %.`;
  const fig=f2_mot_chdc({bat:[`${o.ns} cellules`,"Li-ion"],box:["variateur","α ≤ 100 %"],wire:"U = ?",N:`N = ${nf(o.N,0)} tr/min`,C:`C = ${n4(o.C)} N·m`,c1:"3,6 V par cellule",c2:`k = ${n4(o.k)} V·s/rad ; R = ${n4(o.R)} Ω`});
  return [{fig,ctx,q:"Quelle tension faut-il appliquer au moteur ?",type:"num",ans:Un,tolR:0.02,unit:"V",
      expl:`I = ${FRAC("C","k")} = ${FRAC(n4(o.C),n4(o.k))} = ${nf(I,2)} A ; E = k·Ω = ${n4(o.k)} × ${nf(W(o.N),1)} = ${nf(E,2)} V. ${F("U = E + R·I")} = ${nf(E,2)} + ${n4(o.R)} × ${nf(I,2)} = ${U(Un,"V")}.`},
    {fig,ctx,q:`En fin de décharge, chaque cellule ne fournit plus que ${nf(o.cm,1)} V. La vitesse de ${nf(o.N,0)} tr/min est-elle encore atteinte ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`Batterie en fin de décharge : ${o.ns} × ${nf(o.cm,1)} = ${nf(Um,1)} V ${ok?"≥":"<"} ${nf(Un,2)} V : ${ok?"la vitesse est encore atteinte, avec un rapport cyclique inférieur à 100 %.":"même avec un rapport cyclique de 100 %, le moteur ne peut plus atteindre cette vitesse."}`}]; },
/* écart relatif simulation / constructeur et dimensionnement */
()=>{ const tgt=rnd([0,1,2]), Cn=rnd([0.5,0.8,1.2,2,2.5,3,5.3]), r=tgt===0?rnd([0.35,0.45,0.5,0.55,0.6]):tgt===1?rnd([0.86,0.9,0.93,0.95]):rnd([1.1,1.2,1.3,1.4]);
  const Cs=Math.round(Cn*r*100)/100, e=Math.abs(Cs-Cn)/Cn*100;
  const C=["Il est surdimensionné : il convient, mais travaille loin de son point nominal","Il est bien adapté : le couple demandé est proche du couple nominal, sans le dépasser","Il est sous-dimensionné : le couple demandé dépasse son couple nominal"];
  const ctx=`Pour valider le choix d'un moteur, on compare le couple maximal demandé en simulation (hors démarrage), C_sim = ${n4(Cs)} N·m, au couple nominal donné par le constructeur, C_n = ${n4(Cn)} N·m.`;
  const fig=f2_mot_simu({Cs,lab:f2_mot_ix("C","sim",` = ${n4(Cs)} N·m`)});
  return [{fig,ctx,q:"Calcule l'écart relatif entre ces deux couples, en prenant la valeur du constructeur comme référence.",type:"num",ans:e,tolR:0.02,unit:"%",
      expl:`${F(`écart = ${FRAC("|C_sim − C_n|","C_n")} × 100`)} = ${FRAC(`|${n4(Cs)} − ${n4(Cn)}|`,n4(Cn))} × 100 = ${U(e,"%")}. Un écart relatif est toujours positif.`},
    {fig,ctx,q:"Que peut-on conclure sur le choix de ce moteur ?",type:"ch",ch:C,ok:tgt,
      expl:`${FRAC("C_sim","C_n")} = ${FRAC(n4(Cs),n4(Cn))} = ${nf(Cs/Cn,2)}. ${tgt===0?"Le moteur n'utilise qu'une petite partie de son couple nominal : il convient, mais il est surdimensionné (plus lourd, plus cher, rendement moins bon).":tgt===1?"Le couple demandé reste un peu sous le couple nominal : le moteur est bien adapté.":"Le couple demandé dépasse le couple nominal : en fonctionnement permanent, le moteur chaufferait trop. Il est sous-dimensionné."}`}]; }
];
POOLS["ener-moteur"]={
  titre:"Modèle, couple, vitesse, choix",
  fiche:{t:"Moteurs électriques",l:[
    `Moteur à courant continu : ${F("E = k·Ω")}, ${F("C = k·I")}, ${F("U = E + R·I")} (même k en V·s/rad et en N·m/A ; Ω en rad/s).`,
    `Démarrage (Ω = 0) : ${F(`I_d = ${FRAC("U","R")}`)} ; à vide (I ≈ 0) : ${F(`Ω0 ≈ ${FRAC("U","k")}`)} ; point de fonctionnement : ${F("C_moteur = C_charge")}.`,
    `Puissances : ${F("Pa = U·I")}, ${F("P_J = R·I²")}, ${F("Pu = C·Ω")}, ${F(`η = ${FRAC("Pu","Pa")}`)} ; la plaque signalétique donne la puissance utile.`,
    `Pas à pas : ${F(`n = ${FRAC("360°","θp")}`)} pas par tour, ${F(`N = ${FRAC("60·f","n")}`)} ; brushless : alimenté par un variateur, ${F("N0 ≈ Kv·U")}.`,
    "Génératrice (freinage récupératif) : entraînée, E > U, le courant s'inverse. Pièges : tr/min au lieu de rad/s, oublier R·I, choisir un moteur trop puissant."]},
  count:{1:4,2:4,3:3},1:MT1,2:MT2,3:MT3
};
})();
