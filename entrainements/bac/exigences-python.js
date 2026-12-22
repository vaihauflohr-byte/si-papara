/* SI Papara — réservoir de questions « ana-exigences », « info-programmation » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* Réservoirs de questions : « Diagramme des exigences » (ana-exigences) et « Python, algorigrammes » (info-programmation).
   Tout est enfermé dans une fonction : seules les entrées POOLS[...] sont ajoutées à l'espace global. */
(function(){
"use strict";

/* ===================== outils communs ===================== */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/* valeur arrondie à 3 chiffres significatifs, écrite comme la page l'affiche */
const s3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:4}); };
const r3=x=>Number(Number(x).toPrecision(3));
const far=(a,b,p=0.035)=>Math.abs(a-b)/Math.abs(b)>=p;
function retry(f,ok,max=400){ for(let i=0;i<max;i++){ const v=f(); if(ok(v)) return v; } throw new Error("tirage impossible"); }
/* choix mélangés, distracteurs dédoublonnés */
function mcx(ok,wrong,n=3){ const seen=new Set([String(ok)]), w=[]; for(const x of wrong){ const k=String(x); if(!seen.has(k)){ seen.add(k); w.push(x); } if(w.length>=n) break; } return mc(ok,w); }
const cd=s=>`<code>${esc(s)}</code>`;
const OUI=["Oui, l'exigence est satisfaite","Non, l'exigence n'est pas satisfaite"];
const ON=["Oui","Non"];

/* ===================== figures propres à ce fichier ===================== */
/* diagramme des exigences (variante de sExig : boîtes plus hautes, texte sur 5 lignes, éléments reliés sous les exigences :
   bloc «satisfy», cas de test «verify», exigence dérivée «deriveReqt» ; rel "?" = stéréotype à trouver) */
const fx_nm=(x,y,t)=>T(x,y,esc(t),t.length>15?"v-sm":"v-smb","middle");
function fx_exig_liens(o){
  let s=`<rect x="90" y="8" width="220" height="50" rx="3" class="v-box"/>`+T(200,24,"«requirement»","v-ster","middle")+T(200,42,esc("1 · "+o.top),"v-smb","middle");
  s+=L(200,58,200,68,"v-thin")+`<circle cx="200" cy="74" r="6" class="v-box"/>`+L(194,74,206,74,"v-thin")+L(200,68,200,80,"v-thin");
  const xs=[8,140,272], y=112, w=120, h=114;
  o.reqs.forEach((r,i)=>{ const cx=xs[i]+w/2;
    s+=`<polyline points="200,80 ${cx},${y-14} ${cx},${y}" class="v-thin"/>`;
    s+=`<rect x="${xs[i]}" y="${y}" width="${w}" height="${h}" rx="3" class="v-box"/>`+T(cx,y+13,"«requirement»","v-ster","middle");
    s+=fx_nm(cx,y+28,r.nom)+T(xs[i]+7,y+44,`Id = "${r.id}"`,"v-sm");
    s+=multi(xs[i]+7,y+58,wrapTxt(`Text = "${r.txt}"`,19).slice(0,5),"v-sm");
  });
  (o.bas||[]).forEach(b=>{ const x=xs[b.col], cx=x+w/2, y0=262, st={block:"«block»",test:"«testCase»",req:"«requirement»"}[b.kind], hh=b.kind==="req"?50:36;
    s+=`<rect x="${x}" y="${y0}" width="${w}" height="${hh}" rx="3" class="v-box"/>`+T(cx,y0+13,st,"v-ster","middle")+fx_nm(cx,y0+28,b.name);
    if(b.kind==="req") s+=T(x+7,y0+43,`Id = "${b.id}"`,"v-sm");
    s+=`<line x1="${cx}" y1="${y0}" x2="${cx}" y2="${y+h+2}" class="v-inf" marker-end="url(#m-d)"/>`;
    const gx=b.col===2?cx-7:cx+7, an=b.col===2?"end":"start";
    s+=b.rel==="?"?T(gx,251,"« ? »","v-lab c",an):T(gx,248,`«${b.rel}»`,"v-ster",an);
  });
  return svg((o.bas||[]).some(b=>b.kind==="req")?320:306,s,"Diagramme des exigences");
}
/* arbre de contenance sur deux niveaux */
function fx_exig_arbre(o){
  const plus=(cx,cy)=>`<circle cx="${cx}" cy="${cy}" r="6" class="v-box"/>`+L(cx-6,cy,cx+6,cy,"v-thin")+L(cx,cy-6,cx,cy+6,"v-thin");
  const box=(cx,y,id,nom)=>`<rect x="${cx-55}" y="${y}" width="110" height="38" rx="3" class="v-box"/>`+T(cx,y+15,esc(`Id = "${id}"`),"v-sm","middle")+T(cx,y+30,esc(nom),"v-smb","middle");
  let s=`<rect x="100" y="8" width="200" height="38" rx="3" class="v-box"/>`+T(200,23,"«requirement» Id = \"1\"","v-ster","middle")+T(200,39,esc(o.top),"v-smb","middle");
  s+=plus(200,52);
  const cx=[70,200,330], y1=84;
  o.kids.forEach((k,i)=>{ s+=`<polyline points="200,58 ${cx[i]},${y1-12} ${cx[i]},${y1}" class="v-thin"/>`+box(cx[i],y1,`1.${i+1}`,k); });
  const e=o.k, gx=[[60,180],[140,260],[220,340]][e], y2=166, pc=cx[e];
  s+=plus(pc,y1+44);
  o.gk.forEach((g,j)=>{ s+=`<polyline points="${pc},${y1+50} ${gx[j]},${y2-12} ${gx[j]},${y2}" class="v-thin"/>`+box(gx[j],y2,`1.${e+1}.${j+1}`,g); });
  return svg(212,s,"Arbre des exigences");
}
/* diagramme de cas d'utilisation */
function fx_exig_uc(o){
  let s=`<rect x="92" y="8" width="236" height="236" rx="4" class="v-box"/>`+T(210,24,esc(o.sys),"v-smb","middle");
  const ys=[72,144,216];
  o.cas.forEach((c,i)=>{ const ln=wrapTxt(c,28); s+=`<ellipse cx="210" cy="${ys[i]}" rx="104" ry="24" class="v-box"/>`+multi(210,ys[i]+4-(ln.length-1)*6,ln,"v-sm","middle",12); });
  const A=[[44,104],[364,112]];
  const act=(x,y,nm)=>`<circle cx="${x}" cy="${y}" r="8" class="v-box"/>`+L(x,y+8,x,y+32,"v-thin")+L(x-13,y+16,x+13,y+16,"v-thin")+L(x,y+32,x-11,y+50,"v-thin")+L(x,y+32,x+11,y+50,"v-thin")+multi(x,y+66,wrapTxt(nm,11),"v-cap","middle",13);
  s+=act(A[0][0],A[0][1],o.a[0])+act(A[1][0],A[1][1],o.a[1]);
  o.links.forEach(([a,c])=>{ const [x,y]=A[a]; s+=L(a===0?x+14:x-14,y+20,a===0?106:314,ys[c],"v-thin"); });
  return svg(252,s,"Diagramme de cas d'utilisation");
}
/* diagramme de définition de blocs (composition) */
function fx_exig_bdd(o){
  let s=`<rect x="130" y="8" width="140" height="40" rx="3" class="v-box"/>`+T(200,22,"«block»","v-ster","middle")+T(200,39,esc(o.top),"v-smb","middle");
  s+=`<path d="M200 48 L207 57 L200 66 L193 57 Z" class="m-k"/>`;
  const n=o.parts.length, w=n===4?90:104, xs=n===4?[8,106,204,302]:[22,148,274], y=118, h=o.masse?56:40;
  o.parts.forEach((p,i)=>{ const cx=xs[i]+w/2;
    s+=`<polyline points="200,66 200,86 ${cx},86 ${cx},${y}" class="v-thin"/>`+T(cx+6,y-6,String(p.mult),"v-lab s");
    s+=`<rect x="${xs[i]}" y="${y}" width="${w}" height="${h}" rx="3" class="v-box"/>`+T(cx,y+13,"«block»","v-ster","middle")+T(cx,y+28,esc(p.nom),"v-smb","middle");
    if(o.masse) s+=T(cx,y+46,esc(`masse = ${p.mtxt}`),"v-sm","middle");
  });
  return svg(y+h+10,s,"Diagramme de définition de blocs");
}
/* algorigramme avec boucle « tant que » */
function fx_py_algo(o){
  let s=`<rect x="160" y="6" width="80" height="26" rx="13" class="v-box"/>`+T(200,23,"Début","v-smb","middle");
  s+=L(200,32,200,44,"v-thin","k")+rbox(115,46,170,28,[o.init]);
  s+=L(200,74,200,92,"v-thin","k");
  s+=`<path d="M200 94 L266 122 L200 150 L134 122 Z" class="v-box"/>`+T(200,126,esc(o.test),"v-smb","middle");
  s+=L(200,150,200,166,"v-thin","k")+T(208,162,"oui","v-cap");
  s+=rbox(125,168,150,28,[o.b1])+L(200,196,200,206,"v-thin","k")+rbox(125,208,150,28,[o.b2]);
  s+=`<polyline points="200,236 200,248 70,248 70,84 196,84" class="v-thin" marker-end="url(#m-k)"/>`;
  s+=`<polyline points="266,122 334,122 334,166" class="v-thin" marker-end="url(#m-k)"/>`+T(300,116,"non","v-cap","middle");
  s+=rbox(284,168,100,28,[o.out])+L(334,196,334,212,"v-thin","k");
  s+=`<rect x="294" y="214" width="80" height="26" rx="13" class="v-box"/>`+T(334,231,"Fin","v-smb","middle");
  return svg(256,s,"Algorigramme avec une boucle");
}
/* machine à états d'un portail */
function fx_py_etats(o){
  const B=[[40,34],[240,34],[240,164],[40,164]], w=120, h=40;
  let s=`<circle cx="16" cy="54" r="6" class="m-k"/>`+L(22,54,38,54,"v-thin","k");
  B.forEach(([x,y],i)=>{ s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="v-box"/>`+T(x+w/2,y+25,esc(`${i} : ${o.names[i]}`),"v-smb","middle"); });
  s+=L(160,54,238,54,"v-thin","k")+T(199,47,esc(o.ev[0]),"v-cap","middle");
  s+=L(300,74,300,162,"v-thin","k")+T(307,112,esc(o.ev[1]),"v-cap");
  s+=L(240,184,162,184,"v-thin","k")+T(201,200,esc(o.ev[2]),"v-cap","middle");
  s+=L(100,164,100,76,"v-thin","k")+T(93,112,esc(o.ev[3]),"v-cap","end");
  s+=L(160,166,238,76,"v-thin","k")+T(212,136,esc(o.ev[4]),"v-cap");
  return svg(214,s,"Machine à états d'un portail");
}

/* ===================== figures ajoutées : préfixes f2_exi_ (exigences) et f2_py_ (programmation) =====================
   Objets concrets dessinés de profil, tournés vers la droite : (x, yg) = milieu de l'objet au niveau du sol, s = échelle. */
const f2_exi_n=v=>(+v).toFixed(1);
const f2_exi_pts=a=>a.map(p=>`${f2_exi_n(p[0])},${f2_exi_n(p[1])}`).join(" ");
const f2_exi_pg=(a,c)=>`<polygon points="${f2_exi_pts(a)}" class="${c}"/>`;
const f2_exi_pl=(a,c,m)=>`<polyline points="${f2_exi_pts(a)}" class="${c}"${m?` marker-end="url(#m-${m})"`:""}/>`;
const f2_exi_c=(x,y,r,c)=>`<circle cx="${f2_exi_n(x)}" cy="${f2_exi_n(y)}" r="${f2_exi_n(r)}" class="${c}"/>`;
const f2_exi_r=(x,y,w,h,c,rx)=>`<rect x="${f2_exi_n(x)}" y="${f2_exi_n(y)}" width="${f2_exi_n(w)}" height="${f2_exi_n(h)}"${rx?` rx="${rx}"`:""} class="${c}"/>`;
const f2_exi_el=(x,y,rx,ry,c)=>`<ellipse cx="${f2_exi_n(x)}" cy="${f2_exi_n(y)}" rx="${f2_exi_n(rx)}" ry="${f2_exi_n(ry)}" class="${c}"/>`;
/* cote verticale (flèches aux deux bouts) */
const f2_exi_cv=(x,y1,y2)=>`<line x1="${f2_exi_n(x)}" y1="${f2_exi_n(y1)}" x2="${f2_exi_n(x)}" y2="${f2_exi_n(y2)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
/* arc de centre (cx, cy) de l'angle a1 à l'angle a2 (degrés, sens trigonométrique si a2 > a1) */
function f2_exi_arc(cx,cy,r,a1,a2,c,m){ const p=a=>[cx+r*Math.cos(rad(a)),cy-r*Math.sin(rad(a))], [x1,y1]=p(a1), [x2,y2]=p(a2);
  return `<path d="M${f2_exi_n(x1)} ${f2_exi_n(y1)} A${r} ${r} 0 ${Math.abs(a2-a1)>180?1:0} ${a2>a1?0:1} ${f2_exi_n(x2)} ${f2_exi_n(y2)}" class="${c}"${m?` marker-end="url(#m-${m})"`:""}/>`; }
/* hachures obliques dans un rectangle (réserve d'une batterie) */
function f2_exi_hach(x,y,w,h){ let t=""; const k=0.6*h;
  for(let u=x-k+5;u<x+w;u+=7){ const t0=Math.max(0,(x-u)/k), t1=Math.min(1,(x+w-u)/k); if(t1>t0) t+=L(u+k*t0,y+h-h*t0,u+k*t1,y+h-h*t1,"v-hatch"); }
  return t; }

/* trottinette ; g : silhouette en pointillés (position d'arrêt) */
function f2_exi_trott(x,yg,s=1,g){
  const P=(a,b)=>[x+a*s,yg+b*s];
  return f2_exi_r(...P(-60,-28),104*s,8*s,g?"v-dash":"v-body",3)+L(...P(52,-12),...P(40,-108),g?"v-dash":"v-ink")+L(...P(28,-108),...P(52,-108),g?"v-dash":"v-ink")
    +f2_exi_c(...P(-52,-12),12*s,g?"v-dash":"v-wheel")+f2_exi_c(...P(52,-12),12*s,g?"v-dash":"v-wheel");
}
/* fauteuil roulant électrique ; mot : moteur et réducteur au moyeu de la grande roue */
function f2_exi_fauteuil(x,yg,s=1,mot){
  const P=(a,b)=>[x+a*s,yg+b*s];
  let t=f2_exi_r(...P(-44,-120),9*s,60*s,"v-body",2)+L(...P(-44,-118),...P(-58,-118));
  t+=f2_exi_r(...P(-38,-66),80*s,9*s,"v-body",2)+L(...P(-34,-92),...P(24,-92))+L(...P(24,-92),...P(24,-66));
  t+=L(...P(38,-57),...P(52,-26))+L(...P(46,-24),...P(66,-24))+L(...P(36,-57),...P(40,-16))+f2_exi_c(...P(40,-8),8*s,"v-wheel");
  t+=f2_exi_c(...P(-16,-34),34*s,"v-wheel")+f2_exi_c(...P(-16,-34),27*s,"v-thin")+f2_exi_c(...P(-16,-34),3*s,"v-pt");
  if(mot) t+=f2_exi_r(...P(-12,-47),40*s,14*s,"v-block",3)+f2_exi_c(...P(-16,-34),9*s,"v-box");
  return t;
}
/* vélo à assistance ; bat : batterie sur le porte-bagages */
function f2_exi_velo(x,yg,s=1,bat){
  const P=(a,b)=>[x+a*s,yg+b*s], B=P(-56,-30), A=P(56,-30), C=P(-6,-26), S=P(-18,-80), H=P(38,-84);
  let t=f2_exi_c(...B,30*s,"v-wheel")+f2_exi_c(...A,30*s,"v-wheel");
  t+=L(...B,...C)+L(...C,...S)+L(...S,...B)+L(...S,...H)+L(...C,...H)+L(...H,...A);
  t+=L(...P(-28,-84),...P(-8,-84))+L(...H,...P(41,-96))+L(...P(32,-96),...P(50,-96))+f2_exi_c(...C,7*s,"v-wheel");
  if(bat) t+=L(...P(-18,-62),...P(-84,-62))+L(...P(-84,-62),...P(-60,-34))+f2_exi_r(...P(-80,-74),52*s,12*s,"v-block",3);
  return t;
}
/* robot sumo de la classe : deux roues motrices à l'arrière, roue folle et lame à l'avant */
function f2_exi_sumo(x,yg,s=1){
  const P=(a,b)=>[x+a*s,yg+b*s];
  let t=f2_exi_r(...P(-80,-58),130*s,38*s,"v-body",5)+f2_exi_pg([P(48,-56),P(80,-2),P(48,-2)],"v-block");
  t+=f2_exi_r(...P(-72,-72),52*s,14*s,"v-block",3)+f2_exi_r(...P(14,-68),28*s,10*s,"v-box",2)+f2_exi_r(...P(42,-67),5*s,8*s,"v-box",1);
  t+=f2_exi_r(...P(-38,-52),24*s,18*s,"v-box",3)+T(...P(-26,-38),"M","v-smb","middle");
  t+=L(...P(30,-20),...P(30,-12))+f2_exi_c(...P(30,-6),6*s,"v-wheel")+f2_exi_c(...P(-50,-17),17*s,"v-wheel")+f2_exi_c(...P(-50,-17),2.5*s,"v-pt");
  return t;
}
/* robot de transport d'entrepôt chargé d'un colis */
function f2_exi_entrepot(x,yg,s=1){
  const P=(a,b)=>[x+a*s,yg+b*s];
  return f2_exi_r(...P(-50,-86),92*s,52*s,"v-block",2)+L(...P(-50,-60),...P(42,-60),"v-thin")+f2_exi_r(...P(-70,-34),140*s,22*s,"v-body",4)
    +f2_exi_r(...P(56,-46),12*s,12*s,"v-box",2)+f2_exi_c(...P(-46,-11),11*s,"v-wheel")+f2_exi_c(...P(46,-11),11*s,"v-wheel");
}
/* robot tondeuse (la lame tourne sous le carter) */
function f2_exi_tondeuse(x,yg,s=1){
  const Q=(a,b)=>`${f2_exi_n(x+a*s)} ${f2_exi_n(yg+b*s)}`, P=(a,b)=>[x+a*s,yg+b*s];
  let t=f2_exi_el(...P(6,-5),34*s,3.5*s,"v-thin");
  t+=`<path d="M${Q(-72,-12)} L${Q(-68,-40)} Q${Q(-62,-62)} ${Q(-22,-62)} L${Q(30,-62)} Q${Q(66,-60)} ${Q(72,-12)} Z" class="v-body"/>`;
  t+=f2_exi_r(...P(-14,-69),28*s,7*s,"v-block",2)+f2_exi_c(...P(-44,-17),17*s,"v-wheel")+f2_exi_c(...P(-44,-17),2.5*s,"v-pt")+f2_exi_c(...P(50,-9),9*s,"v-wheel");
  return t;
}
/* drone vu de profil : (cx, cy) = centre du corps */
function f2_exi_drone(cx,cy,s=1){
  const P=(a,b)=>[cx+a*s,cy+b*s];
  let t=L(...P(-30,-3),...P(-72,-3))+L(...P(30,-3),...P(72,-3))+L(...P(-16,9),...P(-28,30))+L(...P(16,9),...P(28,30))+L(...P(-40,30),...P(-16,30))+L(...P(16,30),...P(40,30));
  t+=f2_exi_r(...P(-79,-13),14*s,10*s,"v-block",2)+f2_exi_r(...P(65,-13),14*s,10*s,"v-block",2)+f2_exi_el(...P(-72,-17),36*s,4*s,"v-box")+f2_exi_el(...P(72,-17),36*s,4*s,"v-box");
  return t+f2_exi_r(...P(-32,-12),64*s,22*s,"v-body",7)+L(...P(0,10),...P(0,14))+f2_exi_c(...P(0,19),6*s,"v-wheel");
}
/* drone vu de dessus, n bras et n hélices */
function f2_exi_droneH(cx,cy,n,R,rr){
  let t="";
  for(let i=0;i<n;i++){ const a=rad((i+0.5)*360/n), x=cx+R*Math.cos(a), y=cy-R*Math.sin(a);
    t+=`<line x1="${f2_exi_n(cx)}" y1="${f2_exi_n(cy)}" x2="${f2_exi_n(x)}" y2="${f2_exi_n(y)}" class="v-ink" style="stroke-width:5"/>`+f2_exi_c(x,y,rr,"v-wheel")+f2_exi_c(x,y,3,"v-pt"); }
  return t+f2_exi_c(cx,cy,22,"v-body")+f2_exi_r(cx+12,cy-6,12,12,"v-box",2);
}
/* navette fluviale électrique : yw = ligne de flottaison ; gps : antenne */
function f2_exi_navette(x,yw,s=1,gps){
  const Q=(a,b)=>`${f2_exi_n(x+a*s)} ${f2_exi_n(yw+b*s)}`, P=(a,b)=>[x+a*s,yw+b*s];
  let t=`<path d="M${Q(-96,-20)} L${Q(78,-20)} Q${Q(100,-19)} ${Q(98,-10)} L${Q(82,10)} L${Q(-86,10)} Q${Q(-96,6)} ${Q(-96,-20)} Z" class="v-body"/>`;
  t+=f2_exi_r(...P(-62,-50),112*s,30*s,"v-block",6);
  for(let i=0;i<4;i++) t+=f2_exi_r(...P(-54+i*26,-43),18*s,12*s,"v-box",2);
  if(gps) t+=L(...P(34,-50),...P(34,-66))+f2_exi_c(...P(34,-70),4*s,"v-wheel");
  return t;
}
/* drone sous-marin (profil, vers la droite) : (x, y) = centre de la coque */
function f2_exi_sousmarin(x,y,s=1){
  const P=(a,b)=>[x+a*s,y+b*s];
  return L(...P(-40,0),...P(-52,0))+L(...P(-52,-10),...P(-52,10))+f2_exi_el(x,y,40*s,13*s,"v-body")+f2_exi_c(...P(40,0),8*s,"v-box")+f2_exi_r(...P(-14,-19),22*s,7*s,"v-block",2);
}
/* surface de l'eau (vagues) */
function f2_exi_eau(x1,x2,y){ let d=`M${f2_exi_n(x1)} ${f2_exi_n(y)}`; for(let x=x1;x<x2-1;x+=20) d+=" q5 -4 10 0 t10 0"; return `<path d="${d}" class="v-thin"/>`; }
/* portail à deux vantaux entre deux piliers (vu de face) : x = bord gauche du pilier gauche, w = largeur du passage */
function f2_exi_portail(x,yg,w){
  const xa=x+20, xb=x+20+w, xm=(xa+xb)/2;
  let t=f2_exi_r(x,yg-124,20,124,"v-body",2)+f2_exi_r(xb,yg-124,20,124,"v-body",2);
  [[xa+2,xm-1],[xm+1,xb-2]].forEach(([a,b])=>{ t+=f2_exi_r(a,yg-104,b-a,84,"v-box",1); for(let u=a+11;u<b-5;u+=11) t+=L(u,yg-100,u,yg-24,"v-thin"); });
  return t;
}
/* bloc batterie de n éléments avec son étiquette ; conn : fils et connecteur à droite */
function f2_exi_pack(x,y,w,h,n,lines,conn=true){
  let t=f2_exi_r(x,y,w,h,"v-block",5);
  for(let i=1;i<n;i++) t+=L(x+i*w/n,y+4,x+i*w/n,y+h-4,"v-dash");
  const lw=Math.min(w-12,Math.max(...lines.map(l=>l.length))*6.4+16), lh=lines.length*14+8;
  t+=f2_exi_r(x+(w-lw)/2,y+(h-lh)/2,lw,lh,"v-box",3)+multi(x+w/2,y+(h-lh)/2+15,lines,"v-smb","middle",14);
  if(conn) t+=L(x+w,y+h*0.38,x+w+16,y+h*0.38)+L(x+w,y+h*0.62,x+w+16,y+h*0.62)+f2_exi_r(x+w+16,y+h*0.26,9,h*0.48,"v-box",2);
  return t;
}
/* chronomètre et sonomètre (instruments de l'essai) */
const f2_exi_chrono=(cx,cy,r)=>f2_exi_r(cx-4,cy-r-6,8,6,"v-box",1)+f2_exi_c(cx,cy,r,"v-wheel")+L(cx,cy,cx+r*0.55,cy-r*0.55)+f2_exi_c(cx,cy,2.5,"v-pt");
const f2_exi_sono=(x,y)=>L(x+17,y,x+17,y-9)+f2_exi_c(x+17,y-14,6,"v-wheel")+f2_exi_r(x,y,34,62,"v-body",5)+f2_exi_r(x+5,y+9,24,14,"v-box",2)+f2_exi_c(x+17,y+44,5,"v-box");
/* texte d'une valeur : orange s'il contient la grandeur cherchée (« ? ») */
const f2_exi_q=t=>/\?/.test(t)?"v-lab c s":"v-lab s";
/* champ Text d'une exigence découpé en lignes, sans jamais séparer un nombre de son unité */
const f2_exi_txt=(t,n)=>wrapTxt(`Text = "${t.replace(/(\d) (?=[A-Za-zµ°%²])/g,"$1 ")}"`,n).slice(0,3);

/* ---------- figures des questions « diagramme des exigences » ---------- */
/* une exigence et quatre éléments reliés ; les stéréotypes des flèches sont remplacés par des numéros (o.ord : relation de chaque colonne) */
function f2_exi_rel4(o){
  const X=95, W=210, tx=f2_exi_txt(o.txt,33), yb=60+tx.length*13, y0=yb+78, cx=[50,150,250,350];
  let s=f2_exi_r(X,8,W,yb-8,"v-box",3)+T(200,21,"«requirement»","v-ster","middle")+T(200,36,esc(o.nom),"v-smb","middle")+T(X+8,51,esc(`Id = "${o.id}"`),"v-sm")+multi(X+8,65,tx,"v-sm");
  o.ord.forEach((k,i)=>{ const c=cx[i], xr=X+30+i*(W-60)/3;
    if(k==="refine"){ const ln=wrapTxt(o.uc,14); s+=f2_exi_el(c,y0+26,47,26,"v-box")+multi(c,y0+30-(ln.length-1)*6.5,ln,"v-sm","middle"); }
    else { const nom=k==="satisfy"?o.bloc:k==="verify"?o.test:o.der, nm=nom.length<=14?[nom]:wrapTxt(nom,13), hh=(k==="deriveReqt"?34:21)+nm.length*13;
      s+=f2_exi_r(c-47,y0,94,hh,"v-box",3)+T(c,y0+13,{satisfy:"«block»",verify:"«testCase»",deriveReqt:"«requirement»"}[k],"v-ster","middle")+multi(c,y0+27,nm,nm.some(l=>l.length>11)?"v-sm":"v-smb","middle");
      if(k==="deriveReqt") s+=T(c-39,y0+27+nm.length*13,esc('Id = "2.1"'),"v-sm"); }
    s+=`<line x1="${c}" y1="${y0}" x2="${f2_exi_n(xr)}" y2="${yb+1}" class="v-inf" marker-end="url(#m-d)"/>`+numLab((c+xr)/2,(y0+yb)/2+2,String(i+1));
  });
  return svg(y0+66,s,"Diagramme des exigences : une exigence et quatre éléments reliés par des flèches numérotées");
}
/* objet en mouvement : vitesse donnée (gris) et grandeur cherchée (orange) ; o.k : trott, fauteuil, entrepot, drone, vent, navette */
function f2_exi_vit(o){
  let s="";
  const lab=(x,y)=>T(x,y-9,esc(o.lab),"v-lab s","middle")+T(x,y+23,esc(o.ask),"v-lab c","middle");
  if(o.k==="navette"){
    if(o.gps) s+=f2_exi_r(36,22,22,14,"v-box",2)+f2_exi_r(12,25,22,8,"v-block",1)+f2_exi_r(60,25,22,8,"v-block",1)+T(47,54,"satellite GPS","v-cap","middle")+L(84,33,180,76,"v-dash");
    s+=f2_exi_navette(150,150,1,o.gps)+f2_exi_eau(14,386,150)+f2_exi_eau(34,366,166)+L(264,110,372,110,"v-f","f")+lab(318,110)+T(150,192,esc(o.cap),"v-cap","middle");
    if(!o.gps) return svg(150,`<g transform="translate(0 -50)">${s}</g>`,`${o.cap} : ${o.lab}, à convertir`);
  } else if(o.k==="sousmarin"){
    s+=f2_exi_eau(14,386,40)+ground(14,386,192)+f2_exi_sousmarin(140,118,1.5)+L(232,118,350,118,"v-f","f")+lab(291,118)+T(140,176,esc(o.cap),"v-cap","middle");
  } else if(o.k==="vent"){
    s+=ground(20,380,196)+f2_exi_drone(268,104,1);
    [80,104,128].forEach(y=>s+=L(36,y,140,y,"v-f","f"));
    s+=T(88,64,esc(o.lab),"v-lab s","middle")+T(88,156,esc(o.ask),"v-lab c","middle")+T(268,172,esc(o.cap),"v-cap","middle");
  } else if(o.k==="drone"){
    s+=ground(20,380,196)+f2_exi_drone(128,96,1)+L(254,96,372,96,"v-f","f")+lab(313,96)+T(128,172,esc(o.cap),"v-cap","middle");
  } else {
    s+=ground(20,380,186)+(o.k==="trott"?f2_exi_trott(118,186):o.k==="fauteuil"?f2_exi_fauteuil(118,186):f2_exi_entrepot(118,186))+L(212,112,330,112,"v-f","f")+lab(271,112)+T(296,162,esc(o.cap),"v-cap","middle");
  }
  return svg(200,s,`${o.cap} : ${o.lab}, à convertir`);
}
/* exigences du cahier des charges posées sur l'objet ; o.tags : [{p:partie, t:texte, q:true pour l'exigence marquée « ? »}] */
function f2_exi_etiq(o){
  let s="", A, S;
  if(o.k==="sumo"){ const x=220, yg=196, k=1.2, P=(a,b)=>[x+a*k,yg+b*k];
    s+=ground(96,344,yg)+f2_exi_sumo(x,yg,k);
    A={bat:P(-46,-72),mot:P(-26,-46),roue:P(-50,-17),lame:P(64,-30),us:P(28,-68)};
    S={bat:[8,40,"L"],mot:[8,126,"L"],roue:[8,164,"L"],us:[262,22,"R"],lame:[306,96,"R"]}; }
  else if(o.k==="tondeuse"){ const x=230, yg=190, k=1.25, P=(a,b)=>[x+a*k,yg+b*k];
    s+=ground(120,344,yg)+f2_exi_tondeuse(x,yg,k);
    A={bruit:P(0,-62),surf:P(-66,-34)}; S={bruit:[240,24,"T"],surf:[8,80,"L"]}; }
  else { const x=196, yw=150;
    s+=f2_exi_navette(x,yw,1)+f2_exi_eau(30,370,yw)+f2_exi_eau(50,350,yw+16)+L(300,120,372,120,"v-f","f");
    A={vit:[336,120],bruit:[166,100]}; S={vit:[336,70,"T"],bruit:[16,40,"L"]}; }
  o.tags.forEach(g=>{ const [bx,by,sd]=S[g.p], w=g.t.length*7.5+16, x0=sd==="R"?Math.min(bx,392-w):sd==="T"?bx-w/2:bx, [ax,ay]=A[g.p];
    const [ex,ey]=sd==="L"?[x0+w,by+12]:sd==="R"?[x0,by+12]:[x0+w/2,by+24];
    s+=L(ex,ey,ax,ay,"v-thin")+f2_exi_c(ax,ay,2.5,"v-pt")+f2_exi_r(x0,by,w,24,g.q?"v-boxq":"v-box",4)+T(x0+w/2,by+16.5,esc(g.t),g.q?"v-lab c s":"v-lab s","middle");
    if(g.q) s+=numLab(sd==="L"?x0+w:x0,by,"?"); });
  return svg(o.k==="sumo"?204:198,s,"Exigences du cahier des charges posées sur l'objet ; l'une est marquée d'un point d'interrogation");
}
/* pente dessinée à l'angle réel, objet posé dessus ; o.th en degrés ; o.lh, o.lv : cotes ; o.la : angle ; o.ask : grandeur cherchée */
function f2_exi_pente(o){
  const th=rad(o.th), O=[30,190], Lb=Math.min(256,150/Math.tan(th)), hC=Lb*Math.tan(th), B=[O[0]+Lb,O[1]], C=[B[0],O[1]-hC];
  let s=f2_exi_pg([O,B,C],"v-body")+ground(14,386,O[1]);
  const f=o.th<14?0.66:0.56, M=[O[0]+f*Lb,O[1]-f*hC], obj={tondeuse:()=>f2_exi_tondeuse(M[0],M[1],0.8),fauteuil:()=>f2_exi_fauteuil(M[0],M[1],0.68),velo:()=>f2_exi_velo(M[0],M[1],0.78)}[o.kind];
  s+=`<g transform="rotate(${(-o.th).toFixed(2)} ${f2_exi_n(M[0])} ${f2_exi_n(M[1])})">${obj()}</g>`;
  s+=f2_exi_cv(B[0]+14,C[1],B[1])+L(C[0]+2,C[1],C[0]+20,C[1],"v-cote")+T(B[0]+22,(C[1]+B[1])/2+5,esc(o.lv),f2_exi_q(o.lv));
  s+=`<line x1="${O[0]}" y1="222" x2="${f2_exi_n(B[0])}" y2="222" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((O[0]+B[0])/2,216,esc(o.lh),f2_exi_q(o.lh),"middle");
  if(o.la){ s+=f2_exi_arc(O[0],O[1],62,0,o.th,"v-cote");
    s+=o.th<14?T(O[0]+70,O[1]-110*Math.tan(th)-6,esc(o.la),f2_exi_q(o.la)):T(O[0]+78*Math.cos(th/2),O[1]-78*Math.sin(th/2)+5,esc(o.la),f2_exi_q(o.la)); }
  if(o.ask) s+=T(O[0],34,esc(o.ask),"v-lab c");
  if(o.cap) s+=T(O[0],54,esc(o.cap),"v-cap");
  return svg(232,s,`${o.cap||"Pente"} dessinée à l'angle réel`);
}
/* batterie LiPo d'un drone et son étiquette : l'énergie est cherchée */
function f2_exi_lipo(o){
  const n=Math.round(o.U/3.7);
  let s=T(122,36,`batterie LiPo du drone (${n} éléments)`,"v-cap","middle")+f2_exi_pack(18,52,208,72,n,[`${nf(o.U,1)} V – ${nf(o.Q,0)} mAh`]);
  s+=T(122,158,"E = ? Wh","v-lab c","middle")+f2_exi_drone(322,96,0.6)+T(322,142,"drone de prise de vue","v-cap","middle");
  return svg(176,s,`Batterie de drone de ${nf(o.U,1)} V et ${nf(o.Q,0)} mAh dont l'énergie est cherchée`);
}
/* portail en veille relié au secteur par un wattmètre pendant 24 h : la puissance moyenne est cherchée */
function f2_exi_veille(o){
  let s=ground(8,262,204)+f2_exi_portail(14,204,184)+f2_exi_r(242,112,28,36,"v-block",3)+T(256,164,"carte","v-cap","middle");
  s+=f2_exi_pl([[270,130],[290,130]],"v-ink")+f2_exi_r(290,74,100,74,"v-body",6)+f2_exi_r(298,82,84,30,"v-box",3)+T(340,102,`${nf(o.E,0)} Wh`,"v-lab s","middle")+T(340,134,"wattmètre","v-cap","middle");
  s+=L(340,148,340,176)+f2_exi_r(326,176,28,28,"v-box",3)+f2_exi_c(335,190,2.2,"v-pt")+f2_exi_c(345,190,2.2,"v-pt")+T(340,222,"secteur","v-cap","middle");
  s+=f2_exi_chrono(306,40,12)+T(326,45,"24 h","v-lab s")+T(126,40,"P veille = ? W","v-lab c","middle");
  return svg(230,s,"Portail en veille branché sur un wattmètre pendant 24 heures");
}
/* essai chronométré sur une piste rectiligne : la vitesse moyenne est cherchée */
function f2_exi_piste(o){
  let s=ground(14,386,160)+L(64,160,64,88,"v-dash")+L(344,160,344,88,"v-dash")+T(64,80,"départ","v-cap","middle")+T(344,80,"arrivée","v-cap","middle");
  s+=(o.k==="trott"?f2_exi_trott(112,160,0.62):f2_exi_fauteuil(112,160,0.62))+L(162,112,226,112,"v-t","c")+T(232,117,"v = ? km/h","v-lab c");
  s+=f2_exi_chrono(204,44,16)+T(228,49,`t = ${nf(o.t,1)} s`,"v-lab s")+cote(64,344,192,`d = ${o.d} m`);
  return svg(202,s,"Essai chronométré entre une ligne de départ et une ligne d'arrivée");
}
/* drone vu de dessus et sonomètre à 3 m : le niveau sonore total est cherché */
function f2_exi_bruit(o){
  let s=f2_exi_droneH(120,108,o.n,64,19)+T(292,24,`un moteur seul : ${o.L1} dB à 3 m`,"v-cap","middle");
  s+=f2_exi_sono(300,74)+T(317,160,"L = ? dB","v-lab c","middle");
  s+=L(120,196,120,216,"v-dash")+L(317,168,317,216,"v-dash")+cote(120,317,212,"3 m");
  return svg(224,s,`Drone à ${o.n} moteurs vu de dessus et sonomètre placé à 3 m`);
}
/* grandeur réglée avec une tolérance : les bornes de l'intervalle admis sont cherchées */
function f2_exi_tol(o){
  let s="";
  if(o.k==="lame"){ const c=[92,112];
    s+=f2_exi_c(c[0],c[1],52,"v-box")+`<g transform="rotate(-25 ${c[0]} ${c[1]})">${f2_exi_r(c[0]-50,c[1]-6,100,12,"v-block",3)}</g>`+f2_exi_c(c[0],c[1],8,"v-wheel");
    s+=f2_exi_arc(c[0],c[1],66,150,40,"v-n","a")+T(c[0],36,"N","v-lab a","middle")+T(c[0],198,"lame du robot tondeuse","v-cap","middle")+T(c[0],213,"(vue de dessus)","v-cap","middle"); }
  else if(o.k==="portail"){ const O=[40,176];
    s+=L(O[0],O[1],O[0]+124,O[1],"v-dash")+f2_exi_arc(O[0],O[1],96,4,86,"v-n","a")+bar(O[0],O[1],O[0],O[1]-124)+f2_exi_r(O[0]-11,O[1]-11,22,22,"v-body",2);
    s+=f2_exi_chrono(132,82,16)+T(70,198,"ouverture du portail","v-cap","start")+T(70,213,"(vue de dessus)","v-cap","start"); }
  else { s+=L(8,128,54,128)+L(8,144,54,144)+f2_exi_c(84,136,32,"v-body")+f2_exi_c(84,136,10,"v-wheel")+f2_exi_r(54,170,60,12,"v-block",2);
    s+=L(76,105,76,56)+L(92,105,92,72)+L(76,56,164,56)+L(92,72,164,72)+L(110,64,158,64,"v-el","a")+T(134,46,"débit","v-cap","middle");
    [[170,84],[176,100],[166,110]].forEach(([x,y])=>s+=f2_exi_c(x,y,3,"v-box"));
    s+=T(84,206,"pompe d'arrosage","v-cap","middle"); }
  const y=150, xm=294, hw=58, xa=xm-hw, xb=xm+hw;
  s+=f2_exi_r(xa,y-13,2*hw,26,"v-cone")+L(196,y,392,y,"v-ink","k")+L(xm,y-20,xm,y+20)+L(xa,y-16,xa,y+16)+L(xb,y-16,xb,y+16);
  s+=T(xm,y-26,`${nf(o.N0)} ${o.u}`,"v-lab s","middle")+T(xm,y-56,`tolérance ± ${o.p} %`,"v-lab s","middle")+T(xa,y+36,"min = ?","v-lab c s","middle")+T(xb,y+36,"max = ?","v-lab c s","middle")+T(xm,y+60,"intervalle admis","v-cap","middle");
  return svg(222,s,`Valeur réglée ${nf(o.N0)} ${o.u} à plus ou moins ${o.p} % près`);
}
/* prise, chargeur et batterie : la durée de recharge est cherchée */
function f2_exi_charge(o){
  let s=f2_exi_r(12,62,26,42,"v-box",3)+f2_exi_c(25,76,2.5,"v-pt")+f2_exi_c(25,90,2.5,"v-pt")+T(25,122,"prise","v-cap","middle");
  s+=L(38,83,78,83)+f2_exi_r(78,56,104,54,"v-body",6)+T(130,78,"chargeur","v-smb","middle")+T(130,99,`I = ${nf(o.I)} A`,"v-lab s","middle");
  s+=L(182,83,236,83)+L(194,70,226,70,"v-el","a")+T(210,62,"I","v-lab a","middle");
  s+=f2_exi_pack(236,50,140,66,4,[`Q = ${nf(o.Q)} Ah`],false)+T(306,144,esc(o.ask),"v-lab c","middle")+T(200,176,esc(o.cap),"v-cap","middle");
  return svg(188,s,"Batterie reliée à son chargeur");
}
/* jauge d'énergie : part utilisable et réserve hachurée */
const f2_exi_jauge=(x,y,w,h,pu,lu,lr)=>f2_exi_r(x,y,w,h,"v-box",2)+f2_exi_r(x,y,w*pu,h,"v-block",2)+f2_exi_hach(x+w*pu,y,w*(1-pu),h)+L(x+w*pu,y,x+w*pu,y+h)+T(x,y+h+15,esc(lu),"v-cap")+T(x+w,y-6,esc(lr),"v-cap","end");
/* autonomie : drone (durée de vol) ou vélo à assistance (distance) */
function f2_exi_auto(o){
  let s="";
  if(o.k==="drone"){
    s+=f2_exi_drone(108,62,0.85)+T(108,124,`P = ${o.P} W en vol`,"v-lab s","middle")+T(200,184,"autonomie de vol : t = ? min","v-lab c","middle");
    s+=f2_exi_pack(212,20,152,56,Math.round(o.U/3.7),[`${nf(o.U,1)} V – ${nf(o.Q,0)} mAh`])+f2_exi_jauge(212,112,170,24,0.8,"utilisable : 80 %","réservé : 20 %")+T(280,129,"E utile = ? Wh","v-lab c s","middle");
    return svg(196,s,"Drone et sa batterie dont 80 % de l'énergie est utilisable");
  }
  s+=ground(14,386,194)+f2_exi_velo(104,194,0.95,true)+f2_exi_r(212,20,150,38,"v-block",5)+T(287,44,`batterie : ${o.E} Wh`,"v-smb","middle");
  s+=f2_exi_jauge(212,92,170,22,1-o.res/100,`utilisable : ${100-o.res} %`,`réserve : ${o.res} %`)+T(212,150,`consommation : ${o.c} Wh/km`,"v-lab s");
  s+=L(196,178,372,178,"v-t","c")+T(284,170,"D = ? km","v-lab c","middle");
  return svg(214,s,"Vélo à assistance, sa batterie avec une réserve et sa consommation");
}
/* simulation et essais côte à côte : l'écart relatif est cherché */
function f2_exi_simu(o){
  let s=T(200,18,esc(o.titre),"v-cap","middle")+f2_exi_r(22,32,150,92,"v-box",4)+f2_exi_r(30,40,134,76,"v-block",2)+f2_exi_pg([[12,132],[182,132],[172,124],[22,124]],"v-body");
  const pts=[]; for(let i=0;i<=20;i++){ const u=i/20; pts.push([38+118*u,108-58*(1-Math.exp(-3*u))]); }
  s+=f2_exi_pl(pts,"v-curve")+T(97,154,"simulation","v-cap","middle")+T(97,174,`${nf(o.Xs)} ${o.u}`,"v-lab s","middle");
  s+=o.k==="trott"?ground(236,364,128)+f2_exi_trott(300,128,0.8):o.k==="drone"?f2_exi_drone(300,78,0.6):ground(220,380,128)+f2_exi_tondeuse(300,128,1);
  s+=T(300,154,"moyenne de 5 essais","v-cap","middle")+T(300,174,`${nf(o.Xm)} ${o.u}`,"v-lab s","middle")+T(300,192,`dispersion : ± ${o.d} %`,"v-cap","middle");
  s+=T(200,222,"écart relatif = ? %","v-lab c","middle");
  return svg(232,s,"Résultat de la simulation et moyenne des essais");
}
/* deux exigences et le bloc batterie qui doit les satisfaire toutes les deux */
function f2_exi_deux(o){
  const box=(x,nom,id,txt)=>{ const tx=f2_exi_txt(txt,29); return f2_exi_r(x,8,186,52+tx.length*13,"v-box",3)+T(x+93,21,"«requirement»","v-ster","middle")+T(x+93,36,esc(nom),"v-smb","middle")+T(x+8,51,esc(`Id = "${id}"`),"v-sm")+multi(x+8,65,tx,"v-sm"); };
  let s=box(6,"Autonomie","1.1",`Autonomie d'au moins ${nf(o.T)} h pour ${o.P} W consommés`)+box(208,"Masse batterie","2.1",`La batterie doit peser au plus ${nf(o.mmax,1)} kg`);
  s+=f2_exi_r(130,176,160,42,"v-box",3)+T(210,190,"«block»","v-ster","middle")+T(210,208,"Batterie : A, B ou C ?","v-smb","middle");
  s+=`<line x1="170" y1="176" x2="99" y2="89" class="v-inf" marker-end="url(#m-d)"/><line x1="250" y1="176" x2="301" y2="89" class="v-inf" marker-end="url(#m-d)"/>`;
  s+=T(134,142,"«satisfy»","v-ster","end")+T(280,142,"«satisfy»","v-ster");
  s+=f2_exi_sousmarin(64,200,1)+T(62,232,"drone sous-marin","v-cap","middle");
  return svg(240,s,"Deux exigences satisfaites par un même bloc batterie à choisir");
}
/* fauteuil roulant : motoréducteur au moyeu de la grande roue */
function f2_exi_fmot(o){
  const x=180, yg=206, k=1.3, P=(a,b)=>[x+a*k,yg+b*k], W=P(-16,-34);
  let s=ground(20,380,yg)+f2_exi_fauteuil(x,yg,k,true);
  s+=`<line x1="${f2_exi_n(W[0]-31.3)}" y1="${f2_exi_n(W[1]-31.3)}" x2="${f2_exi_n(W[0]+31.3)}" y2="${f2_exi_n(W[1]+31.3)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(112,120,`D = ${nf(o.D,2)} m`,"v-lab s","end");
  s+=f2_exi_arc(W[0],W[1],56,208,152,"v-t","c")+T(W[0]-62,W[1]+5,"N roue = ?","v-lab c s","end");
  s+=L(216,152,272,142,"v-thin")+T(276,128,"motoréducteur","v-cap")+T(276,146,`${nf(o.Nm,0)} tr/min`,"v-lab s")+T(276,164,`rapport 1/${o.r}`,"v-lab s");
  s+=L(276,52,370,52,"v-t","c")+T(323,42,"v = ? km/h","v-lab c","middle");
  return svg(226,s,"Fauteuil roulant électrique et son motoréducteur");
}
/* trottinette qui freine : la distance d'arrêt est cherchée */
function f2_exi_frein(o){
  let s=ground(14,386,170)+f2_exi_trott(90,170,0.8)+f2_exi_trott(310,170,0.8,true)+T(306,84,"arrêt","v-cap","middle");
  s+=L(52,32,132,32,"v-f","f")+T(92,22,"v₀ = 20 km/h","v-lab s","middle");
  s+=L(250,70,170,70,"v-n","a")+T(210,60,`décélération : ${nf(o.a,1)} m/s²`,"v-lab a s","middle");
  s+=L(131.6,174,131.6,210,"v-dash")+L(351.6,174,351.6,210,"v-dash");
  s+=`<line x1="131.6" y1="206" x2="351.6" y2="206" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(241.6,200,"d = ?","v-lab c s","middle");
  return svg(216,s,"Trottinette qui freine depuis 20 km/h jusqu'à l'arrêt");
}
/* une exigence, l'élément relié (cas de test ou bloc) et l'objet de l'essai ; o.t : 0 autonomie, 1 bruit, 2 pente, 3 batterie */
function f2_exi_err(o){
  const tx=f2_exi_txt(o.txt,30), yb=60+tx.length*13, y2=yb+50;
  let s=f2_exi_r(6,8,196,yb-8,"v-box",3)+T(104,21,"«requirement»","v-ster","middle")+T(104,36,esc(o.nom),"v-smb","middle")+T(14,51,esc('Id = "1.1"'),"v-sm")+multi(14,65,tx,"v-sm");
  s+=f2_exi_r(14,y2,180,40,"v-box",3)+T(104,y2+14,o.st,"v-ster","middle")+T(104,y2+30,esc(o.el),"v-smb","middle");
  s+=`<line x1="104" y1="${y2}" x2="104" y2="${yb+1}" class="v-inf" marker-end="url(#m-d)"/>`+T(112,(yb+y2)/2+4,o.rel,"v-ster");
  if(o.t===0) s+=f2_exi_drone(300,52,0.62)+f2_exi_chrono(300,122,20)+T(300,172,`essai : ${o.M} min`,"v-lab s","middle");
  else if(o.t===1) s+=ground(222,392,150)+f2_exi_sono(230,82)+f2_exi_tondeuse(331,150,0.8)+T(300,180,`mesure : ${o.L} dB`,"v-lab s","middle");
  else if(o.t===2){ const a=rad(o.th), h=168*Math.tan(a), M=[222+0.6*168,160-0.6*h];
    s+=f2_exi_pg([[222,160],[390,160],[390,160-h]],"v-body")+ground(214,392,160)+`<g transform="rotate(${-o.th} ${f2_exi_n(M[0])} ${f2_exi_n(M[1])})">${f2_exi_tondeuse(M[0],M[1],0.55)}</g>`;
    s+=f2_exi_arc(222,160,46,0,o.th,"v-cote")+T(276,155,`${o.th}°`,"v-lab s")+T(300,186,`essai : ${o.th}° au plus`,"v-lab s","middle"); }
  else s+=f2_exi_pack(220,70,140,60,Math.round(o.U/3.7),[`${nf(o.U,1)} V – ${nf(o.Q,0)} mAh`])+T(290,154,"batterie du drone","v-cap","middle");
  return svg(200,s,"Exigence, élément qui lui est relié et résultat de l'essai");
}
/* portail solaire : objet à gauche, bilan d'énergie journalier à droite */
function f2_exi_sol(o){
  let s=ground(10,176,206)+f2_exi_r(24,90,20,116,"v-body",2)+`<g transform="rotate(-18 34 82)">${f2_exi_r(6,76,58,11,"v-box",2)+L(25,76,25,87,"v-thin")+L(45,76,45,87,"v-thin")}</g>`;
  s+=f2_exi_c(128,36,12,"v-box"); for(let i=0;i<8;i++){ const a=rad(i*45); s+=L(128+16*Math.cos(a),36-16*Math.sin(a),128+22*Math.cos(a),36-22*Math.sin(a),"v-thin"); }
  s+=f2_exi_r(44,118,124,72,"v-box",1); for(let u=56;u<164;u+=12) s+=L(u,122,u,186,"v-thin");
  s+=f2_exi_r(46,100,24,12,"v-block",2)+T(96,234,"portail solaire","v-cap","middle");
  s+=rbox(208,10,120,28,["panneau solaire"])+L(268,38,268,78,"v-el","a")+T(276,62,`${o.Ep} Wh par jour`,"v-lab s");
  s+=rbox(208,80,120,28,["batterie"])+L(244,108,236,150,"v-el","a")+L(292,108,336,150,"v-el","a");
  s+=rbox(186,152,96,30,["carte (veille)"])+rbox(298,152,92,30,["moteur"]);
  s+=T(234,198,`veille : ${nf(o.Pv,1)} W`,"v-lab s","middle")+T(234,214,"24 h sur 24","v-cap","middle")+T(344,198,"1 cycle :","v-cap","middle")+T(344,214,`${nf(o.Ec,1)} Wh`,"v-lab s","middle");
  s+=T(288,240,"cycles par jour : ?","v-lab c","middle");
  return svg(250,s,"Portail solaire et bilan d'énergie journalier");
}
/* portail vu de dessus : le vantail tourne autour du pilier, entraîné par le motoréducteur */
function f2_exi_vant(o){
  const O=[92,192], Lg=160, a=o.ang, E=[O[0]+Lg*Math.cos(rad(a)),O[1]-Lg*Math.sin(rad(a))];
  let s=T(392,22,"portail vu de dessus","v-cap","end")+L(O[0],O[1],O[0]+Lg,O[1],"v-dash")+T(O[0]+Lg+6,O[1]+4,"fermé","v-cap");
  s+=f2_exi_arc(O[0],O[1],118,4,a-4,"v-n","a")+T(O[0]+134*Math.cos(rad(a/2)),O[1]-134*Math.sin(rad(a/2))+5,`${a}°`,"v-lab a","middle");
  s+=bar(O[0],O[1],E[0],E[1])+T(E[0]+12,E[1]+4,"ouvert","v-cap")+f2_exi_r(O[0]-12,O[1]-12,24,24,"v-body",2)+f2_exi_r(O[0]-6,O[1]+16,44,18,"v-block",3)+T(O[0]+16,O[1]+29,"moteur","v-sm","middle");
  s+=T(236,62,"durée : t = ?","v-lab c")+T(236,92,"moteur","v-cap")+T(236,110,`${nf(o.Nm,0)} tr/min`,"v-lab s")+T(236,132,"réducteur","v-cap")+T(236,150,`rapport 1/${nf(o.r,0)}`,"v-lab s")+T(236,172,"sortie : ? tr/min","v-lab c s");
  return svg(232,s,`Vantail de portail qui tourne de ${a} degrés`);
}

/* ---------- figures des questions « Python, algorigrammes » ---------- */
/* algorigramme du robot sumo ; o.num : numéros des symboles [test, action, début, entrée] */
function f2_py_symb(o){
  let s=`<rect x="160" y="6" width="80" height="24" rx="12" class="v-box"/>`+T(200,22,"Début","v-smb","middle")+L(200,30,200,40,"v-thin","k");
  s+=`<path d="M136 42 L276 42 L264 68 L124 68 Z" class="v-box"/>`+T(200,59,"Lire la distance d","v-smb","middle")+L(200,68,200,82,"v-thin","k");
  s+=`<path d="M200 84 L268 112 L200 140 L132 112 Z" class="v-box"/>`+T(200,116,"d &lt; 300 mm ?","v-smb","middle");
  s+=`<polyline points="132,112 76,112 76,162" class="v-thin" marker-end="url(#m-k)"/>`+T(104,106,"oui","v-cap","middle");
  s+=`<polyline points="268,112 324,112 324,162" class="v-thin" marker-end="url(#m-k)"/>`+L(282,105,288,119,"v-thin")+T(304,106,"non","v-cap","middle");
  s+=rbox(12,164,128,32,["Avancer (attaque)"])+rbox(260,164,128,32,["Tourner sur place"]);
  s+=`<polyline points="76,196 76,218 200,218 200,228" class="v-thin" marker-end="url(#m-k)"/><polyline points="324,196 324,218 200,218" class="v-thin"/>`;
  s+=`<rect x="160" y="230" width="80" height="24" rx="12" class="v-box"/>`+T(200,246,"Fin","v-smb","middle");
  s+=numLab(146,95,String(o.num[0]))+numLab(154,180,String(o.num[1]))+numLab(144,18,String(o.num[2]))+numLab(110,55,String(o.num[3]));
  return svg(262,s,"Algorigramme du robot sumo dont quatre symboles sont numérotés");
}
/* diagramme d'états du robot sumo, suivi du programme où manque le test */
const F2_PY_ETATS=["RECHERCHE","ATTAQUE","RECUL","ARRET"];
function f2_py_etat(o){
  const st=(x,y,i)=>`<rect x="${x}" y="${y}" width="124" height="34" rx="12" class="v-box"/>`+T(x+62,y+21,`${i} : ${F2_PY_ETATS[i]}`,"v-smb","middle");
  let s=st(34,24,0)+st(242,24,1)+st(34,112,2)+st(242,112,3)+f2_exi_c(14,41,5,"m-k")+L(19,41,32,41,"v-thin","k");
  s+=L(158,34,240,34,"v-thin","k")+T(200,27,"d &lt; 300 mm","v-cap","middle")+L(242,50,160,50,"v-thin","k")+T(190,66,"d ≥ 300 mm","v-cap","middle");
  s+=L(70,58,70,110,"v-thin","k")+T(64,90,"bordure","v-cap","end")+L(122,112,122,60,"v-thin","k")+T(128,90,"400 ms","v-cap");
  s+=L(242,58,160,110,"v-thin","k")+T(214,100,"bordure","v-cap")+L(342,58,342,110,"v-thin","k")+T(348,84,"fin du","v-cap")+T(348,97,"combat","v-cap");
  const act=["tourner()            # RECHERCHE","moteurs(100, 100)    # ATTAQUE","moteurs(-100, -100)  # RECUL","moteurs(0, 0)        # ARRET"][o.k];
  return `<div>${svg(152,s,"Diagramme d'états du robot sumo : RECHERCHE, ATTAQUE, RECUL, ARRET")}${code(["etat = 0          # RECHERCHE au départ","while True:","    # ... mise à jour de etat ...","    ___","        "+act].join("\n"))}</div>`;
}
/* codeur incrémental : disque à fentes, voies A et B, chronogrammes dans les deux sens de rotation */
function f2_py_codeur(){
  const c=[66,100]; let s=f2_exi_c(c[0],c[1],50,"v-wheel");
  for(let i=0;i<16;i++){ const a=rad(i*22.5); s+=`<line x1="${f2_exi_n(c[0]+36*Math.cos(a))}" y1="${f2_exi_n(c[1]-36*Math.sin(a))}" x2="${f2_exi_n(c[0]+45*Math.cos(a))}" y2="${f2_exi_n(c[1]-45*Math.sin(a))}" class="v-ink" style="stroke-width:5"/>`; }
  const sB=[c[0]+56*Math.cos(rad(39.4)),c[1]-56*Math.sin(rad(39.4))];
  s+=piv(c[0],c[1])+f2_exi_r(c[0]-7,c[1]-63,14,14,"v-block",2)+T(c[0]-12,c[1]-52,"A","v-lab s","end")+f2_exi_r(sB[0]-7,sB[1]-7,14,14,"v-block",2)+T(sB[0]+12,sB[1]+5,"B","v-lab s");
  s+=T(66,176,"disque du codeur","v-cap","middle")+T(66,192,"(axe d'une roue)","v-cap","middle");
  const x0=176, x1=388, P=64;
  const wave=(ph,yH,yL)=>{ const e=[]; for(let k=-2;k<6;k++) e.push([x0+(k+0.25-ph)*P,1],[x0+(k+0.75-ph)*P,0]);
    const f=((ph%1)+1)%1; let cur=f>=0.25&&f<0.75?1:0; const pts=[[x0,cur?yH:yL]];
    e.filter(([x])=>x>x0&&x<x1).sort((a,b)=>a[0]-b[0]).forEach(([x,v])=>{ pts.push([x,cur?yH:yL],[x,v?yH:yL]); cur=v; });
    pts.push([x1,cur?yH:yL]); return f2_exi_pl(pts,"v-curve"); };
  [[18,-0.25,"sens horaire","B = 0"],[130,0.25,"sens anti-horaire","B = 1"]].forEach(([y,ph,tit,bv])=>{
    s+=T(x0,y,tit,"v-cap")+T(160,y+24,"A","v-lab s","middle")+T(160,y+56,"B","v-lab s","middle")+wave(0,y+10,y+28)+wave(ph,y+42,y+60);
    for(let k=0;k<4;k++){ const x=x0+(k+0.25)*P; if(x<x1) s+=L(x,y+30,x,y+62,"v-dash")+L(x,y+28,x,y+10,"v-n","a"); }
    s+=T(282,y+82,`au front montant de A : ${bv}`,"v-lab s","middle"); });
  return svg(222,s,"Codeur incrémental : voies A et B dans les deux sens de rotation");
}

/* ===================== 1. DIAGRAMME DES EXIGENCES ===================== */
/* sens ">=" : au moins ; "<=" : au plus. mes:false = grandeur qu'on ne « mesure » pas par un essai. */
const EX_SYS=[
 {nom:"un vélo à assistance électrique",top:"Assister le pédalage",reqs:[
  {nom:"Autonomie",u:"km",v:[40,50,60],sens:">=",txt:v=>`L'autonomie doit être d'au moins ${v} km`,bloc:"Batterie 36 V",test:"Essai sur route",der:"Énergie batterie"},
  {nom:"Vitesse",u:"km/h",v:[25],sens:"<=",txt:v=>`L'assistance ne doit pas dépasser ${v} km/h`,bloc:"Contrôleur moteur",test:"Essai sur rouleaux",der:"Vitesse moteur"},
  {nom:"Masse",u:"kg",v:[22,24,26],sens:"<=",txt:v=>`La masse du vélo doit être inférieure à ${v} kg`,bloc:"Cadre aluminium",test:"Pesée",der:"Masse batterie"},
  {nom:"Pente",u:"%",v:[8,10,12],sens:">=",txt:v=>`Gravir des pentes d'au moins ${v} % avec assistance`,bloc:"Moteur pédalier",test:"Essai en côte",der:"Couple moteur"},
  {nom:"Recharge",u:"h",v:[4,5,6],sens:"<=",txt:v=>`La recharge complète doit durer au plus ${v} h`,bloc:"Chargeur 4 A",test:"Essai de charge",der:"Courant de charge"}]},
 {nom:"un drone de prise de vue",top:"Filmer depuis les airs",reqs:[
  {nom:"Autonomie",u:"min",v:[20,25,30],sens:">=",txt:v=>`Voler au moins ${v} min avec la caméra`,bloc:"Batterie LiPo",test:"Essai en vol",der:"Énergie batterie"},
  {nom:"Masse",u:"g",v:[800,900],sens:"<=",txt:v=>`La masse au décollage doit être inférieure à ${v} g`,bloc:"Châssis carbone",test:"Pesée",der:"Masse batterie"},
  {nom:"Vent",u:"km/h",v:[30,36,40],sens:">=",txt:v=>`Rester stable dans un vent d'au moins ${v} km/h`,bloc:"Moteurs brushless",test:"Essai soufflerie",der:"Poussée moteurs"},
  {nom:"Bruit",u:"dB",v:[70,75,80],sens:"<=",txt:v=>`Le niveau sonore à 3 m doit être inférieur à ${v} dB`,bloc:"Hélices profilées",test:"Mesure acoustique",der:"Vitesse hélices"},
  {nom:"Portée radio",u:"m",v:[500,800,1000],sens:">=",txt:v=>`La liaison radio doit porter à au moins ${v} m`,bloc:"Module radio",test:"Essai de portée",der:"Puissance radio"}]},
 {nom:"un robot tondeuse",top:"Entretenir une pelouse",reqs:[
  {nom:"Surface",u:"m²",v:[800,1000,1200],sens:">=",txt:v=>`Tondre au moins ${v} m² par charge`,bloc:"Batterie 28 V",test:"Essai sur terrain",der:"Énergie batterie"},
  {nom:"Pente",u:"%",v:[25,35,45],sens:">=",txt:v=>`Gravir des pentes d'au moins ${v} %`,bloc:"Moteurs de roue",test:"Essai sur talus",der:"Couple moteur"},
  {nom:"Bruit",u:"dB",v:[58,60,65],sens:"<=",txt:v=>`Le niveau sonore doit être inférieur à ${v} dB`,bloc:"Carter isolant",test:"Mesure acoustique",der:"Vitesse de lame"},
  {nom:"Temps de charge",u:"min",v:[60,75,90],sens:"<=",txt:v=>`La recharge doit durer au plus ${v} min`,bloc:"Station de charge",test:"Essai de charge",der:"Courant de charge"}]},
 {nom:"une navette fluviale électrique",top:"Transporter des passagers",reqs:[
  {nom:"Vitesse",u:"nœuds",v:[6,8,10],sens:">=",txt:v=>`Naviguer à au moins ${v} nœuds`,bloc:"Moteur électrique",test:"Essai en rivière",der:"Puissance moteur"},
  {nom:"Autonomie",u:"h",v:[4,6,8],sens:">=",txt:v=>`Naviguer au moins ${v} h sans recharge`,bloc:"Batterie 48 V",test:"Essai d'endurance",der:"Énergie batterie"},
  {nom:"Passagers",u:"passagers",v:[12,20,24],sens:">=",txt:v=>`Transporter au moins ${v} passagers`,bloc:"Coque",test:"Essai de stabilité",der:"Flottabilité",mes:false},
  {nom:"Bruit",u:"dB",v:[60,65],sens:"<=",txt:v=>`Le bruit à bord doit être inférieur à ${v} dB`,bloc:"Silentblocs",test:"Mesure acoustique",der:"Vitesse moteur"}]},
 {nom:"un fauteuil roulant électrique",top:"Déplacer une personne",reqs:[
  {nom:"Vitesse",u:"km/h",v:[6,8,10],sens:"<=",txt:v=>`La vitesse ne doit pas dépasser ${v} km/h`,bloc:"Carte de commande",test:"Essai sur piste",der:"Vitesse moteur"},
  {nom:"Pente",u:"%",v:[8,10,12],sens:">=",txt:v=>`Franchir une pente d'au moins ${v} %`,bloc:"Motoréducteurs",test:"Essai sur rampe",der:"Couple moteur"},
  {nom:"Autonomie",u:"km",v:[20,25,30],sens:">=",txt:v=>`L'autonomie doit être d'au moins ${v} km`,bloc:"Batterie 24 V",test:"Essai sur piste",der:"Énergie batterie"},
  {nom:"Largeur",u:"mm",v:[650,700],sens:"<=",txt:v=>`La largeur hors tout doit être au plus de ${v} mm`,bloc:"Châssis pliant",test:"Mesure au mètre",der:"Voie des roues"}]},
 {nom:"une trottinette électrique",top:"Se déplacer en ville",reqs:[
  {nom:"Autonomie",u:"km",v:[20,25,30],sens:">=",txt:v=>`L'autonomie doit être d'au moins ${v} km`,bloc:"Batterie 36 V",test:"Essai sur route",der:"Énergie batterie"},
  {nom:"Vitesse",u:"km/h",v:[20,25],sens:"<=",txt:v=>`La vitesse ne doit pas dépasser ${v} km/h`,bloc:"Contrôleur moteur",test:"Essai sur piste",der:"Vitesse moteur"},
  {nom:"Masse",u:"kg",v:[14,15,16],sens:"<=",txt:v=>`La masse doit être inférieure à ${v} kg`,bloc:"Plateau aluminium",test:"Pesée",der:"Masse batterie"},
  {nom:"Freinage",u:"m",v:[4,5,6],sens:"<=",txt:v=>`S'arrêter en moins de ${v} m depuis 20 km/h`,bloc:"Frein à disque",test:"Essai de freinage",der:"Décélération"}]},
 {nom:"un drone sous-marin de prise de vue",top:"Filmer sous l'eau",reqs:[
  {nom:"Autonomie",u:"h",v:[1.5,2,3],sens:">=",txt:v=>`Autonomie d'au moins ${v} h en plongée`,bloc:"Batterie 14,8 V",test:"Essai en bassin",der:"Énergie batterie"},
  {nom:"Profondeur",u:"m",v:[50,100,150],sens:">=",txt:v=>`Descendre à au moins ${v} m de profondeur`,bloc:"Coque étanche",test:"Essai en caisson",der:"Tenue en pression"},
  {nom:"Masse",u:"kg",v:[6,8,10],sens:"<=",txt:v=>`La masse doit être inférieure à ${v} kg`,bloc:"Structure",test:"Pesée",der:"Masse batterie"},
  {nom:"Vitesse",u:"nœuds",v:[2,3],sens:">=",txt:v=>`Avancer à au moins ${v} nœuds`,bloc:"Propulseurs",test:"Essai en bassin",der:"Poussée moteurs"}]},
 {nom:"un portail automatique",top:"Ouvrir et fermer le portail",reqs:[
  {nom:"Durée d'ouverture",u:"s",v:[15,20,25],sens:"<=",txt:v=>`L'ouverture complète doit durer au plus ${v} s`,bloc:"Motoréducteur",test:"Chronométrage",der:"Vitesse du vantail"},
  {nom:"Effort",u:"N",v:[300,400],sens:"<=",txt:v=>`L'effort sur un obstacle doit être inférieur à ${v} N`,bloc:"Limiteur d'effort",test:"Essai d'écrasement",der:"Couple limite"},
  {nom:"Veille",u:"W",v:[2,3,5],sens:"<=",txt:v=>`La consommation en veille doit être au plus de ${v} W`,bloc:"Carte de commande",test:"Mesure wattmètre",der:"Courant de veille"},
  {nom:"Cycles",u:"cycles par jour",v:[20,30,50],sens:">=",txt:v=>`Assurer au moins ${v} cycles par jour`,bloc:"Panneau solaire",test:"Essai d'endurance",der:"Énergie solaire",ent:true}]},
 {nom:"un robot de transport d'entrepôt",top:"Transporter des charges",reqs:[
  {nom:"Charge utile",u:"kg",v:[100,150,200],sens:">=",txt:v=>`Transporter au moins ${v} kg de charge`,bloc:"Châssis acier",test:"Essai en charge",der:"Couple moteur"},
  {nom:"Vitesse",u:"m/s",v:[1.5,2],sens:"<=",txt:v=>`La vitesse doit être au plus de ${v} m/s`,bloc:"Carte de commande",test:"Essai sur piste",der:"Vitesse moteur"},
  {nom:"Autonomie",u:"h",v:[8,10],sens:">=",txt:v=>`Fonctionner au moins ${v} h sans recharge`,bloc:"Batterie 48 V",test:"Essai d'endurance",der:"Énergie batterie"},
  {nom:"Temps de charge",u:"h",v:[2,3],sens:"<=",txt:v=>`La recharge doit durer au plus ${v} h`,bloc:"Chargeur rapide",test:"Essai de charge",der:"Courant de charge"}]}
];
const vu=r=>`${nf(r.val)} ${r.u}`;
const de=n=>n.replace(/^un /,"d'un ").replace(/^une /,"d'une ");
const sensTxt=r=>r.sens===">="?"au moins":"au plus";
const isOk=(r,m)=>r.sens===">="?m>=r.val:m<=r.val;
const cmp=(r,m)=>r.sens===">="?(m>=r.val?"≥":"<"):(m<=r.val?"≤":">");
/* scénario : un système, trois exigences (au moins une « au moins » et une « au plus »), un bloc qui en satisfait une */
function exScen(need){
  const pool=need?EX_SYS.filter(S=>S.reqs.some(need)):EX_SYS, S=rnd(pool);
  const rs=retry(()=>shuffle(S.reqs).slice(0,3),a=>a.some(r=>r.sens===">=")&&a.some(r=>r.sens==="<=")&&(!need||a.some(need)));
  const reqs=rs.map((r,i)=>{ const val=rnd(r.v); return {...r,id:"1."+(i+1),val,txt:r.txt(nf(val))}; });
  const sat=R(0,2);
  return {S,reqs,sat,fig:fx_exig_liens({top:S.top,reqs,bas:[{col:sat,kind:"block",name:reqs[sat].bloc,rel:"satisfy"}]})};
}
/* résultat d'essai loin du seuil (écart ≥ 3,5 %), satisfaisant ou non l'exigence */
function mesure(r,ok){
  const hi=(r.sens===">=")===ok;
  return retry(()=>{ const m=r.val*(hi?rnd([1.06,1.08,1.12,1.16,1.22]):rnd([0.78,0.84,0.88,0.92,0.94])); return r.ent?Math.round(m):r3(m); },m=>far(m,r.val)&&isOk(r,m)===ok);
}
const EX_ARB=[
 {top:"Assister le pédalage",k:[["Assister",["Couple","Vitesse maxi"]],["Alimenter",["Autonomie","Recharge"]],["Sécuriser",["Freinage","Éclairage"]]]},
 {top:"Filmer depuis les airs",k:[["Voler",["Autonomie","Vent"]],["Filmer",["Définition","Stabilisation"]],["Communiquer",["Portée","Débit vidéo"]]]},
 {top:"Entretenir une pelouse",k:[["Tondre",["Surface","Hauteur"]],["Se déplacer",["Pente","Guidage"]],["Respecter",["Bruit","Sécurité lame"]]]},
 {top:"Transporter des passagers",k:[["Naviguer",["Vitesse","Autonomie"]],["Accueillir",["Places","Accessibilité"]],["Préserver",["Bruit","Émissions"]]]},
 {top:"Ouvrir le portail",k:[["Manœuvrer",["Durée","Effort"]],["Commander",["Télécommande","Portée"]],["Économiser",["Veille","Solaire"]]]},
 {top:"Déplacer une personne",k:[["Rouler",["Vitesse","Autonomie"]],["Franchir",["Pente","Trottoir"]],["Encombrement",["Largeur","Masse"]]]}
];
const EX_UC=[
 {sys:"Vélo à assistance",a:["Cycliste","Réparateur"],cas:["Se déplacer avec assistance","Recharger la batterie","Diagnostiquer les défauts"],links:[[0,0],[0,1],[1,2]]},
 {sys:"Drone de prise de vue",a:["Télépilote","Smartphone"],cas:["Piloter le drone","Filmer une scène","Afficher la vidéo en direct"],links:[[0,0],[0,1],[1,2]]},
 {sys:"Robot tondeuse",a:["Jardinier","Station de charge"],cas:["Programmer la tonte","Tondre la pelouse","Recharger la batterie"],links:[[0,0],[0,1],[1,2]]},
 {sys:"Portail automatique",a:["Usager","Technicien"],cas:["Ouvrir le portail","Fermer le portail","Régler la course"],links:[[0,0],[0,1],[1,2]]},
 {sys:"Fauteuil électrique",a:["Personne transportée","Aidant"],cas:["Se déplacer","Franchir un trottoir","Plier le fauteuil"],links:[[0,0],[0,1],[1,2]]},
 {sys:"Navette fluviale",a:["Pilote","Passager"],cas:["Naviguer sur la rivière","Embarquer à bord","Consulter les horaires"],links:[[0,0],[1,1],[1,2]]}
];
const EX_BDD=[
 {top:"Drone",sys:"le drone",pr:"il",parts:[["Châssis",[1]],["Moteur",[4,6,8]],["Batterie",[1,2]],["Caméra",[1]]]},
 {top:"Robot tondeuse",sys:"le robot tondeuse",pr:"il",parts:[["Roue motrice",[2]],["Roue folle",[1,2]],["Lame",[1,3]],["Batterie",[1]]]},
 {top:"Robot d'entrepôt",sys:"le robot d'entrepôt",pr:"il",parts:[["Châssis",[1]],["Roue",[4,6]],["Moteur",[2,4]],["Capteur",[4,6,8]]]},
 {top:"Navette fluviale",sys:"la navette",pr:"elle",parts:[["Coque",[2]],["Moteur",[2]],["Batterie",[4,6,8]],["Siège",[12,20,24]]]}
];
const REL={satisfy:"Un bloc (solution technique) répond à l'exigence",verify:"Un cas de test (essai) contrôle que l'exigence est respectée",deriveReqt:"Une exigence est déduite (dérivée) d'une autre exigence",refine:"Un élément (cas d'utilisation, texte) précise l'exigence sans la modifier"};
/* situations de la question sur les quatre relations (le robot sumo de la classe d'abord) */
const F2_REL=[
 {du:"du robot sumo",nom:"Poussée",id:"1.1",txt:"Pousser l'adversaire avec un effort d'au moins 6,0 N",bloc:"Motoréducteurs 1/48",test:"Essai au dynamomètre",der:"Couple à la roue",uc:"Sortir l'adversaire du dohyō"},
 {du:"du robot sumo",nom:"Bordure",id:"1.3",txt:"S'arrêter à moins de 25 mm après la détection de la bordure",bloc:"Capteur de ligne",test:"Essai en bordure",der:"Retard de traitement",uc:"Rester dans le dohyō"},
 {du:"du robot sumo",nom:"Détection",id:"1.4",txt:"Détecter l'adversaire à au moins 300 mm",bloc:"Capteur ultrasonore",test:"Essai de portée",der:"Durée de l'écho",uc:"Repérer l'adversaire"},
 {du:"d'un drone de prise de vue",nom:"Autonomie",id:"1.1",txt:"Voler au moins 25 min avec la caméra",bloc:"Batterie LiPo",test:"Essai en vol",der:"Énergie batterie",uc:"Filmer une scène"},
 {du:"d'un vélo à assistance électrique",nom:"Autonomie",id:"1.2",txt:"L'autonomie doit être d'au moins 50 km",bloc:"Batterie 36 V",test:"Essai sur route",der:"Énergie batterie",uc:"Se déplacer avec assistance"},
 {du:"d'un portail automatique",nom:"Durée d'ouverture",id:"1.1",txt:"L'ouverture complète doit durer au plus 20 s",bloc:"Motoréducteur",test:"Chronométrage",der:"Vitesse du vantail",uc:"Ouvrir le portail"}
];

POOLS["ana-exigences"]={
 count:{1:4,2:4,3:3},
 /* ---------- niveau 1 : reconnaître, lire ---------- */
 1:[
  /* lire la valeur imposée */
  ()=>{ const X=exScen(), k=R(0,2), r=X.reqs[k];
    const m=mcx(vu(r),[...X.reqs.filter((_,i)=>i!==k).map(vu),`${nf(r.val*2)} ${r.u}`,`${nf(r.val/2)} ${r.u}`]);
    return {fig:X.fig,q:`Quelle valeur l'exigence <b>${r.id}</b> impose-t-elle ?`,type:"ch",...m,expl:`On lit le champ Text de l'exigence ${r.id} : « ${esc(r.txt)} ». La valeur imposée est ${F(vu(r))}.`}; },
  /* identifiant */
  ()=>{ const X=exScen(), k=R(0,2), r=X.reqs[k];
    const m=mcx(r.id,[...X.reqs.filter((_,i)=>i!==k).map(x=>x.id),"1"]);
    return {fig:X.fig,q:`Quel est l'identifiant (Id) de l'exigence qui porte sur « ${esc(r.nom.toLowerCase())} » ?`,type:"ch",...m,expl:`Chaque exigence porte un identifiant (Id) unique. Ici « ${esc(r.nom)} » a pour Id ${F(r.id)}.`}; },
  /* contenance */
  ()=>{ const X=exScen();
    const m=mcx("L'exigence 1 est décomposée en sous-exigences (relation de contenance)",shuffle(["L'exigence 1.1 est dérivée de l'exigence 1 (deriveReqt)","Un bloc satisfait l'exigence 1","Un essai vérifie l'exigence 1","Les exigences 1.1, 1.2 et 1.3 s'additionnent"]));
    return {fig:X.fig,q:"Que signifie le symbole ⊕ qui relie l'exigence 1 aux exigences 1.1, 1.2 et 1.3 ?",type:"ch",...m,expl:"Le ⊕, placé du côté de l'exigence « mère », indique la contenance : l'exigence 1 est détaillée par ses sous-exigences 1.1, 1.2 et 1.3. Il faut toutes les respecter pour respecter l'exigence 1."}; },
  /* satisfy : lire le bloc */
  ()=>{ const X=exScen(), r=X.reqs[X.sat];
    const autres=shuffle(EX_SYS.filter(S=>S!==X.S).flatMap(S=>S.reqs.map(q=>q.bloc))).filter(b=>b!==r.bloc);
    const m=mcx(r.bloc,autres);
    return {fig:X.fig,q:`Quel élément du système satisfait l'exigence ${r.id} (« ${esc(r.nom.toLowerCase())} ») ?`,type:"ch",...m,expl:`La flèche pointillée « satisfy » part du bloc ${F(esc(r.bloc))} vers l'exigence ${r.id} : ce bloc est la solution technique chargée de la respecter.`}; },
  /* question de cours sur les relations, posée sur figure : quelle flèche numérotée porte le stéréotype demandé ? */
  ()=>{ const S=rnd(F2_REL), k=rnd(Object.keys(REL)), ord=shuffle(Object.keys(REL)), n=ord.indexOf(k);
    const src={satisfy:`du bloc « ${S.bloc} »`,verify:`du cas de test « ${S.test} »`,deriveReqt:`de l'exigence dérivée « ${S.der} »`,refine:`du cas d'utilisation « ${S.uc} »`};
    return {fig:f2_exi_rel4({...S,ord}),q:`Sur ce diagramme des exigences ${S.du}, quelle flèche numérotée est une relation « ${k} » ?`,type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:n,
      expl:`« ${k} » : ${REL[k].toLowerCase()}. Ici, c'est la flèche qui part ${esc(src[k])} : ${F(`flèche ${n+1}`)}. À retenir : satisfy (bloc → exigence), verify (cas de test → exigence), deriveReqt (exigence dérivée → exigence source), refine (élément qui précise l'exigence), ⊕ (contenance).`}; },
  /* sens de l'exigence */
  ()=>{ const X=exScen(), k=R(0,2), r=X.reqs[k];
    return {fig:X.fig,q:`L'exigence ${r.id} fixe-t-elle une valeur minimale ou une valeur maximale pour « ${esc(r.nom.toLowerCase())} » ?`,type:"ch",
      ch:["Une valeur minimale : il faut au moins cette valeur","Une valeur maximale : il ne faut pas dépasser cette valeur","Une valeur exacte, ni plus ni moins"],ok:r.sens===">="?0:1,
      expl:`Texte : « ${esc(r.txt)} ». ${r.sens===">="?"C'est un minimum (au moins) : une valeur plus grande convient.":"C'est un maximum (au plus) : une valeur plus petite convient."} Repérer ce sens avant toute conclusion.`}; },
  /* km/h <-> m/s */
  ()=>{ const c=rnd([
      {d:0,t:"limite la vitesse d'une trottinette électrique à",v:[20,25],u:"km/h",k:"trott",cap:"vitesse maximale autorisée"},
      {d:0,t:"limite la vitesse d'un fauteuil roulant électrique à",v:[6,8,10],u:"km/h",k:"fauteuil",cap:"vitesse maximale autorisée"},
      {d:0,t:"impose à un drone de rester stable dans un vent de",v:[30,36,40],u:"km/h",k:"vent",cap:"le drone doit rester stable"},
      {d:1,t:"limite la vitesse d'un robot d'entrepôt à",v:[1.2,1.5,2],u:"m/s",k:"entrepot",cap:"vitesse maximale autorisée"},
      {d:1,t:"impose à un drone de voler à au moins",v:[12,15,18],u:"m/s",k:"drone",cap:"vitesse minimale exigée"}]), v=rnd(c.v);
    const fig=f2_exi_vit({k:c.k,lab:`${c.k==="vent"?"vent : ":""}${nf(v)} ${c.u}`,ask:c.d===0?"= ? m/s":"= ? km/h",cap:c.cap});
    if(c.d===0){ const a=v/3.6; return {fig,q:`Une exigence ${c.t} ${nf(v)} km/h. Exprime cette vitesse en m/s.`,type:"num",ans:a,tolR:0.02,unit:"m/s",expl:`1 km/h = 1 000 m / 3 600 s : on divise par 3,6. ${nf(v)} / 3,6 = ${F(`${s3(a)} m/s`)}.`}; }
    const a=v*3.6; return {fig,q:`Une exigence ${c.t} ${nf(v)} m/s. Exprime cette vitesse en km/h.`,type:"num",ans:a,tolR:0.02,unit:"km/h",expl:`De m/s vers km/h, on multiplie par 3,6 : ${nf(v)} × 3,6 = ${F(`${s3(a)} km/h`)}.`}; },
  /* conclure dans la même unité */
  ()=>{ const X=exScen(r=>r.mes!==false), cand=X.reqs.filter(r=>r.mes!==false), r=rnd(cand), ok=Math.random()<0.5, mv=mesure(r,ok);
    return {fig:X.fig,q:`Un essai donne ${nf(mv)} ${r.u} pour « ${esc(r.nom.toLowerCase())} ». L'exigence ${r.id} est-elle satisfaite ?`,type:"ch",ch:OUI,ok:ok?0:1,
      expl:`L'exigence ${r.id} impose ${sensTxt(r)} ${vu(r)}. ${nf(mv)} ${cmp(r,mv)} ${nf(r.val)} : ${ok?"l'exigence est satisfaite":"l'exigence n'est pas satisfaite"}. Lis toujours le sens (au moins / au plus) dans le texte.`}; },
  /* stéréotype manquant */
  ()=>{ const X=exScen(), j=(X.sat+R(1,2))%3, cache=Math.random()<0.5?"block":"test";
    const bas=[{col:X.sat,kind:"block",name:X.reqs[X.sat].bloc,rel:cache==="block"?"?":"satisfy"},{col:j,kind:"test",name:X.reqs[j].test,rel:cache==="test"?"?":"verify"}];
    const fig=fx_exig_liens({top:X.S.top,reqs:X.reqs,bas}), good=cache==="block"?"«satisfy»":"«verify»";
    const m=mcx(good,["«satisfy»","«verify»","«deriveReqt»","«refine»"]);
    const el=cache==="block"?`bloc « ${esc(X.reqs[X.sat].bloc)} »`:`cas de test « ${esc(X.reqs[j].test)} »`;
    return {fig,q:`Quel stéréotype faut-il lire à la place de « ? » sur la flèche qui part du ${el} ?`,type:"ch",...m,
      expl:cache==="block"?`Un bloc (solution technique) est relié à l'exigence qu'il respecte par ${F("«satisfy»")}.`:`Un cas de test (essai, mesure) est relié à l'exigence qu'il contrôle par ${F("«verify»")}.`}; },
  /* arbre de contenance */
  ()=>{ const A=rnd(EX_ARB), k=R(0,2), j=R(0,1), kids=A.k.map(x=>x[0]), gk=A.k[k][1];
    const fig=fx_exig_arbre({top:A.top,kids,k,gk});
    const m=mcx(`1.${k+1} « ${kids[k]} »`,[`1 « ${A.top} »`,...kids.map((x,i)=>`1.${i+1} « ${x} »`)]);
    return {fig,q:`À quelle exigence l'exigence « ${esc(gk[j])} » est-elle directement rattachée par la relation de contenance ?`,type:"ch",...m,
      expl:`Le ⊕ se trouve du côté de l'exigence qui contient. « ${esc(gk[j])} » (Id 1.${k+1}.${j+1}) est contenue dans ${F(`1.${k+1} « ${esc(kids[k])} »`)}, elle-même contenue dans l'exigence 1.`}; },
  /* cas d'utilisation */
  ()=>{ const U=rnd(EX_UC), c=R(0,2), a=U.links.find(l=>l[1]===c)[0];
    const m=mcx(U.a[a],[U.a[1-a],`Le système « ${U.sys} »`]);
    return {fig:fx_exig_uc(U),q:`Dans ce diagramme de cas d'utilisation, quel acteur est associé au cas « ${esc(U.cas[c])} » ?`,type:"ch",...m,
      expl:`Un trait relie l'acteur ${F(esc(U.a[a]))} à l'ellipse « ${esc(U.cas[c])} ». Le système (le cadre) n'est jamais un acteur : les acteurs sont à l'extérieur.`}; },
  /* multiplicité dans un diagramme de blocs */
  ()=>{ const B=rnd(EX_BDD), parts=B.parts.map(([nom,v])=>({nom,mult:rnd(v)}));
    const cand=parts.filter(p=>p.mult>1), p=rnd(cand.length?cand:parts);
    return {fig:fx_exig_bdd({top:B.top,parts}),q:`Selon ce diagramme de définition de blocs, combien de blocs « ${esc(p.nom)} » ${B.sys} comporte-t-${B.pr} ?`,type:"num",ans:p.mult,tolA:0,unit:"",
      expl:`Le losange plein (côté « ${esc(B.top)} ») indique une composition ; le nombre écrit à l'autre extrémité du lien est la multiplicité : ${F(p.mult)} bloc${p.mult>1?"s":""} « ${esc(p.nom)} ».`}; },
  /* unité -> grandeur, sur figure : les exigences du cahier des charges sont posées sur l'objet */
  ()=>{ const U=[["Wh","≥ 12 Wh","Une énergie","sumo","bat"],["mAh","≥ 2 000 mAh","Une charge électrique (capacité d'une batterie)","sumo","bat"],["W","≤ 4 W","Une puissance","sumo","mot"],["dB","≤ 60 dB","Un niveau d'intensité sonore","tondeuse","bruit"],["nœuds","≥ 8 nœuds","Une vitesse","navette","vit"],["N·m","≥ 0,13 N·m","Un couple (moment)","sumo","roue"],["tr/min","≥ 140 tr/min","Une fréquence de rotation","sumo","roue"],["N","≥ 6 N","Une force","sumo","lame"]];
    const k=R(0,U.length-1), [u,val,gr,obj,part]=U[k], m=mcx(gr,shuffle(U.filter((_,i)=>i!==k).map(x=>x[2])));
    let tags;
    if(obj==="sumo"){ const t={bat:rnd(["≥ 12 Wh","≥ 2 000 mAh"]),mot:"≤ 4 W",roue:rnd(["≥ 140 tr/min","≥ 0,13 N·m"]),lame:"≥ 6 N",us:"≥ 300 mm"}; t[part]=val; tags=Object.keys(t).map(p=>({p,t:t[p],q:p===part})); }
    else tags=obj==="tondeuse"?[{p:"bruit",t:val,q:true},{p:"surf",t:"≥ 1 000 m²"}]:[{p:"vit",t:val,q:true},{p:"bruit",t:"≤ 65 dB"}];
    const du={sumo:"du robot sumo",tondeuse:"d'un robot tondeuse",navette:"d'une navette fluviale"}[obj];
    return {fig:f2_exi_etiq({k:obj,tags}),q:`Sur la figure, chaque étiquette est une exigence du cahier des charges ${du}. Quelle grandeur l'exigence marquée « ? » fixe-t-elle ?`,type:"ch",...m,
      expl:`L'exigence marquée, « ${esc(val)} », s'exprime en ${esc(u)} : elle fixe ${F(gr.toLowerCase())}. Rappels : Wh (énergie), mAh (charge), W (puissance), dB (niveau sonore), nœud (vitesse), N·m (couple), tr/min (fréquence de rotation), N (force).`}; }
 ],
 /* ---------- niveau 2 : convertir, lire, calculer en deux étapes ---------- */
 2:[
  /* nœuds -> m/s */
  ()=>{ const v=rnd([2,3,4,6,8,10,12]), a=v*1.852/3.6;
    return {fig:f2_exi_vit({k:"navette",lab:`au moins ${v} nœuds`,ask:"= ? m/s",cap:"navette fluviale électrique"}),ctx:"1 nœud (nd) = 1 mille marin par heure = 1,852 km/h.",q:`Une exigence impose à une navette fluviale une vitesse d'au moins ${v} nœuds. Convertis-la en m/s.`,type:"num",ans:a,tolR:0.02,unit:"m/s",
      expl:`${v} × 1,852 = ${nf(v*1.852,3)} km/h, puis ${FRAC(nf(v*1.852,3),"3,6")} = ${F(`${s3(a)} m/s`)}.`}; },
  /* pente % -> angle */
  ()=>{ const p=rnd([8,10,12,20,25,35,45]), a=deg(Math.atan(p/100)), fa=p<=12;
    return {fig:f2_exi_pente({th:a,kind:fa?"fauteuil":"tondeuse",lh:"100 m",lv:`${p} m`,la:"α = ?",cap:fa?"rampe d'accès":"talus"}),q:`Une exigence impose ${fa?"à un fauteuil roulant électrique":"à un robot tondeuse"} de gravir une pente de ${p} %. Quel angle, en degrés, cette pente représente-t-elle ?`,type:"num",ans:a,tolA:0.1,unit:"°",
      expl:`Une pente de ${p} % signifie ${F(`tan α = ${nf(p/100,2)}`)}. α = arctan ${nf(p/100,2)} = ${F(`${s3(a)}°`)}. Attention : ${p} % n'est pas ${p}°.`}; },
  /* rampe : dénivelé / longueur horizontale */
  ()=>{ const X=rnd(EX_SYS.filter(S=>S.reqs.some(r=>r.nom==="Pente"))), r=X.reqs.find(q=>q.nom==="Pente"), preq=rnd(r.v);
    const [lieu,un,ce]={"un robot tondeuse":["talus","Un","ce"],"un fauteuil roulant électrique":["rampe d'accès","Une","cette"]}[X.nom]||["côte","Une","cette"];
    const [p,d]=retry(()=>[Math.round(preq*rnd([0.6,0.7,0.8,1.2,1.3,1.5])),rnd([4,5,6,8,10])],([p])=>far(p,preq,0.05));
    const h=Math.round(p*d)/100, pe=100*h/d, kind={"un robot tondeuse":"tondeuse","un fauteuil roulant électrique":"fauteuil"}[X.nom]||"velo";
    const fig=f2_exi_pente({th:deg(Math.atan(h/d)),kind,lh:`d = ${d} m`,lv:`h = ${nf(h,2)} m`,ask:"pente = ? %",cap:lieu});
    return [{fig,ctx:`Exigence ${de(esc(X.nom))} : « ${esc(r.txt(preq))} ».`,q:`${un} ${lieu} monte de ${nf(h,2)} m pour une longueur horizontale de ${d} m. Calcule sa pente en %.`,type:"num",ans:pe,tolR:0.02,unit:"%",
        expl:`Pente = dénivelé / longueur horizontale × 100 : ${F(`p = ${nf(h,2)} / ${d} × 100 = ${s3(pe)} %`)}.`},
      {ctx:`Le système respecte tout juste l'exigence : il gravit au maximum ${preq} %.`,q:`Peut-il monter ${ce} ${lieu} ?`,type:"ch",ch:ON,ok:pe<=preq?0:1,
        expl:`${s3(pe)} % ${pe<=preq?"≤":">"} ${preq} % : ${pe<=preq?"la pente est plus faible que la pente maximale franchissable, il peut la monter.":"la pente est trop forte, l'exigence ne garantit pas le franchissement."}`}]; },
  /* énergie d'une batterie (mAh) et limite 100 Wh */
  ()=>{ const [U,Q]=retry(()=>[rnd([11.1,14.8,22.2]),rnd([2200,3000,4000,4500,5000,5200,6000,6500])],([U,Q])=>far(U*Q/1000,100,0.05)), E=U*Q/1000;
    return [{fig:f2_exi_lipo({U,Q}),q:`La batterie d'un drone porte l'indication « ${nf(U,1)} V – ${nf(Q,0)} mAh ». Calcule l'énergie qu'elle stocke, en Wh.`,type:"num",ans:E,tolR:0.02,unit:"Wh",
        expl:`Q = ${nf(Q,0)} mAh = ${nf(Q/1000,2)} Ah. ${F("E = U × Q")} = ${nf(U,1)} × ${nf(Q/1000,2)} = ${F(`${s3(E)} Wh`)}.`},
      {ctx:"Exigence 1.4 : « L'énergie de chaque batterie doit être inférieure à 100 Wh » (transport en cabine d'avion).",q:"Cette batterie satisfait-elle l'exigence 1.4 ?",type:"ch",ch:OUI,ok:E<100?0:1,
        expl:`${s3(E)} Wh ${E<100?"<":">"} 100 Wh : ${E<100?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."} On ne compare jamais des mAh à des Wh : il faut d'abord calculer l'énergie.`}]; },
  /* consommation de veille */
  ()=>{ const Pmax=rnd([2,3,5]), ok=Math.random()<0.5;
    const E=retry(()=>Math.round(24*Pmax*(ok?rnd([0.6,0.75,0.85,0.92]):rnd([1.08,1.15,1.3]))),e=>far(e/24,Pmax)&&(e/24<=Pmax)===ok), P=E/24;
    return [{fig:f2_exi_veille({E}),ctx:`Exigence d'un portail automatique : « La consommation en veille doit être au plus de ${Pmax} W ».`,q:`Pendant 24 h de veille, un wattmètre relève une énergie consommée de ${E} Wh. Calcule la puissance moyenne absorbée en veille.`,type:"num",ans:P,tolR:0.02,unit:"W",
        expl:`${F("P = E / t")} = ${E} Wh / 24 h = ${F(`${s3(P)} W`)}.`},
      {q:"L'exigence de consommation en veille est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,
        expl:`Exigence : au plus ${Pmax} W. ${s3(P)} W ${ok?"≤":">"} ${Pmax} W : ${ok?"satisfaite.":"non satisfaite."}`}]; },
  /* masse totale à partir d'un diagramme de blocs */
  ()=>{ const drone=Math.random()<0.5;
    if(drone){ const Mmax=rnd([800,900]);
      const parts=retry(()=>[{nom:"Châssis",mult:1,m:rnd([180,210,240])},{nom:"Moteur",mult:4,m:rnd([45,52,60])},{nom:"Batterie",mult:1,m:rnd([280,320,360])},{nom:"Caméra",mult:1,m:rnd([90,120,150])}],ps=>far(ps.reduce((a,p)=>a+p.mult*p.m,0),Mmax));
      parts.forEach(p=>p.mtxt=`${p.m} g`); const M=parts.reduce((a,p)=>a+p.mult*p.m,0);
      return [{fig:fx_exig_bdd({top:"Drone",parts,masse:true}),q:"Calcule la masse totale du drone à partir du diagramme de définition de blocs.",type:"num",ans:M,tolR:0.01,unit:"g",
          expl:`On multiplie chaque masse par sa multiplicité : ${parts.map(p=>p.mult>1?`${p.mult} × ${p.m}`:p.m).join(" + ")} = ${F(`${s3(M)} g`)}.`},
        {ctx:`Exigence 1.2 : « La masse au décollage doit être inférieure à ${Mmax} g ».`,q:"L'exigence 1.2 est-elle satisfaite ?",type:"ch",ch:OUI,ok:M<Mmax?0:1,
          expl:`${s3(M)} g ${M<Mmax?"<":">"} ${Mmax} g : ${M<Mmax?"satisfaite.":"non satisfaite. Il faut alléger un bloc (le plus lourd ou le plus nombreux)."}`}]; }
    const Mmax=rnd([10,11,12]);
    const parts=retry(()=>[{nom:"Châssis",mult:1,m:rnd([3.2,3.8,4.5])},{nom:"Roue",mult:rnd([3,4]),m:rnd([0.6,0.8])},{nom:"Moteur",mult:3,m:rnd([0.9,1.1])},{nom:"Batterie",mult:1,m:rnd([1.8,2.4])}],ps=>far(ps.reduce((a,p)=>a+p.mult*p.m,0),Mmax));
    parts.forEach(p=>p.mtxt=`${nf(p.m)} kg`); const M=parts.reduce((a,p)=>a+p.mult*p.m,0);
    return [{fig:fx_exig_bdd({top:"Robot tondeuse",parts,masse:true}),q:"Calcule la masse totale du robot tondeuse à partir du diagramme de définition de blocs.",type:"num",ans:M,tolR:0.01,unit:"kg",
        expl:`On multiplie chaque masse par sa multiplicité : ${parts.map(p=>p.mult>1?`${p.mult} × ${nf(p.m)}`:nf(p.m)).join(" + ")} = ${F(`${s3(M)} kg`)}.`},
      {ctx:`Exigence 1.3 : « La masse du robot doit être inférieure à ${Mmax} kg ».`,q:"L'exigence de masse du robot est-elle satisfaite ?",type:"ch",ch:OUI,ok:M<Mmax?0:1,
        expl:`${s3(M)} kg ${M<Mmax?"<":">"} ${Mmax} kg : ${M<Mmax?"satisfaite.":"non satisfaite."}`}]; },
  /* vitesse mesurée au chronomètre */
  ()=>{ const X=rnd(EX_SYS.filter(S=>S.nom!=="un vélo à assistance électrique"&&S.reqs.some(r=>r.nom==="Vitesse"&&r.u==="km/h"&&r.sens==="<="))), r=X.reqs.find(q=>q.nom==="Vitesse"), V=rnd(r.v), d=rnd([50,100]);
    const t=retry(()=>Math.round(d/(V*rnd([0.8,0.88,1.1,1.18])/3.6)*10)/10,t=>far(d/t*3.6,V)), v=d/t*3.6, ok=v<=V;
    return [{fig:f2_exi_piste({k:X.nom==="une trottinette électrique"?"trott":"fauteuil",d,t}),ctx:`Exigence ${de(esc(X.nom))} : « ${esc(r.txt(V))} ».`,q:`Lors d'un essai à vitesse maximale, le véhicule parcourt ${d} m en ${nf(t,1)} s. Calcule sa vitesse moyenne en km/h.`,type:"num",ans:v,tolR:0.02,unit:"km/h",
        expl:`v = ${d} / ${nf(t,1)} = ${nf(d/t,2)} m/s, puis × 3,6 : ${F(`${s3(v)} km/h`)}.`},
      {q:"L'exigence de vitesse est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`Exigence : au plus ${V} km/h. ${s3(v)} ${ok?"≤":">"} ${V} : ${ok?"satisfaite.":"non satisfaite, il faut brider le contrôleur."}`}]; },
  /* niveau sonore de plusieurs sources */
  ()=>{ const [n,L1,Lmax]=retry(()=>[rnd([4,6,8]),rnd([62,65,68,70]),rnd([70,75,80])],([n,L1,Lmax])=>far(L1+10*Math.log10(n),Lmax)), Lt=L1+10*Math.log10(n), ok=Lt<Lmax;
    return [{fig:f2_exi_bruit({n,L1}),ctx:`Pour n sources identiques de niveau L₁ chacune : ${F("L = L₁ + 10·log(n)")}.`,q:`Chacun des ${n} moteurs d'un drone produit ${L1} dB à 3 m. Calcule le niveau sonore total à 3 m.`,type:"num",ans:Lt,tolA:0.2,unit:"dB",
        expl:`L = ${L1} + 10·log(${n}) = ${L1} + ${nf(10*Math.log10(n),1)} = ${F(`${s3(Lt)} dB`)}. Les décibels ne s'additionnent pas : ${n} × ${L1} dB n'a pas de sens.`},
      {ctx:`Exigence : « Le niveau sonore à 3 m doit être inférieur à ${Lmax} dB ».`,q:"L'exigence de bruit est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(Lt)} dB ${ok?"<":">"} ${Lmax} dB : ${ok?"satisfaite.":"non satisfaite."}`}]; },
  /* tolérance ± % */
  ()=>{ const V=rnd([{sys:"un robot tondeuse",g:"La lame doit tourner à",u:"tr/min",v:[2800,3000,3200],p:[5,10],k:"lame"},{sys:"un portail automatique",g:"L'ouverture doit durer",u:"s",v:[16,18,20],p:[10],k:"portail"},{sys:"une pompe d'arrosage",g:"Le débit doit valoir",u:"L/min",v:[20,25,30],p:[5,10],k:"pompe"}]);
    const N0=rnd(V.v), p=rnd(V.p), lo=N0*(1-p/100), hi=N0*(1+p/100), inside=Math.random()<0.5, mx=Math.random()<0.5;
    const m=retry(()=>r3(inside?N0*(1+rnd([-0.2,0,0.2])*p/100):N0*(1+rnd([-1,1])*(p/100+rnd([0.04,0.06,0.08])))),x=>far(x,lo)&&far(x,hi)&&((x>=lo&&x<=hi)===inside));
    const b=mx?hi:lo;
    return [{fig:f2_exi_tol({k:V.k,N0,p,u:V.u}),ctx:`Exigence ${de(V.sys)} : « ${V.g} ${nf(N0)} ${V.u} à ± ${p} % près ».`,q:`Calcule la valeur ${mx?"maximale":"minimale"} admise par cette exigence.`,type:"num",ans:b,tolR:0.01,unit:V.u,
        expl:`${mx?`${F(`${nf(N0)} × (1 + ${nf(p/100,2)})`)}`:`${F(`${nf(N0)} × (1 − ${nf(p/100,2)})`)}`} = ${F(`${s3(b)} ${V.u}`)}. Intervalle admis : ${s3(lo)} à ${s3(hi)} ${V.u}.`},
      {q:`Un essai donne ${nf(m)} ${V.u}. Ce résultat est-il conforme à l'exigence ?`,type:"ch",ch:["Oui, il est dans l'intervalle toléré","Non, il sort de l'intervalle toléré"],ok:inside?0:1,
        expl:`Intervalle admis : [${s3(lo)} ; ${s3(hi)}] ${V.u}. ${nf(m)} ${V.u} ${inside?"est dedans : conforme.":"est dehors : non conforme."}`}]; },
  /* lecture d'un diagramme avec satisfy, verify, deriveReqt */
  ()=>{ const X=exScen(), cols=shuffle([0,1,2]), [a,b,c]=cols;
    const bas=[{col:a,kind:"block",name:X.reqs[a].bloc,rel:"satisfy"},{col:b,kind:"test",name:X.reqs[b].test,rel:"verify"},{col:c,kind:"req",name:X.reqs[c].der,id:"2.1",rel:"deriveReqt"}];
    const fig=fx_exig_liens({top:X.S.top,reqs:X.reqs,bas}), t=R(0,2);
    const names=[X.reqs[a].bloc,X.reqs[b].test,X.reqs[c].der];
    const Q=[[`Quel élément vérifie l'exigence ${X.reqs[b].id} ?`,1,"La flèche «verify» part du cas de test"],[`Quel élément satisfait l'exigence ${X.reqs[a].id} ?`,0,"La flèche «satisfy» part du bloc"],[`Quel élément est dérivé de l'exigence ${X.reqs[c].id} ?`,2,"La flèche «deriveReqt» part de l'exigence dérivée"]][t];
    const m=mcx(names[Q[1]],[...names.filter((_,i)=>i!==Q[1]),X.S.top]);
    return {fig,q:Q[0],type:"ch",...m,expl:`${Q[2]} ${F(esc(names[Q[1]]))}. Ne pas confondre : satisfy (solution), verify (essai), deriveReqt (exigence déduite).`}; },
  /* sens de la flèche deriveReqt */
  ()=>{ const X=exScen(), c=R(0,2), r=X.reqs[c], der=r.der;
    const fig=fx_exig_liens({top:X.S.top,reqs:X.reqs,bas:[{col:c,kind:"req",name:der,id:"2.1",rel:"deriveReqt"}]});
    const m=mcx(`L'exigence « ${der} » est déduite de l'exigence ${r.id} (elle en découle par analyse ou calcul)`,[`L'exigence ${r.id} est déduite de l'exigence « ${der} »`,`L'exigence « ${der} » est contenue dans l'exigence ${r.id}`,`L'exigence « ${der} » est un essai qui vérifie l'exigence ${r.id}`]);
    return {fig,q:`Que traduit la flèche « deriveReqt » qui part de l'exigence « ${esc(der)} » vers l'exigence ${r.id} ?`,type:"ch",...m,
      expl:`La flèche deriveReqt va de l'exigence dérivée vers l'exigence source : pour respecter « ${esc(r.txt)} », on en a déduit l'exigence technique ${F(`« ${esc(der)} »`)}. Ce n'est ni une contenance (⊕) ni un essai (verify).`}; },
  /* durée de recharge */
  ()=>{ const C=rnd([{sys:"un vélo à assistance électrique",Q:[10,12.5,14,17.5],I:[2,3,4],T:[4,5,6],u:"h"},{sys:"un robot d'entrepôt",Q:[40,60,80],I:[20,25,30],T:[2,3],u:"h"},{sys:"un robot tondeuse",Q:[2.5,3,4,5],I:[2,3,4],T:[60,75,90],u:"min"}]);
    const [Q,I,Tm]=retry(()=>[rnd(C.Q),rnd(C.I),rnd(C.T)],([Q,I,Tm])=>far(C.u==="h"?Q/I:Q/I*60,Tm)), th=Q/I, t=C.u==="h"?th:th*60, ok=t<=Tm;
    return [{fig:f2_exi_charge({Q,I,ask:C.u==="h"?"t = ? h":"t = ? min",cap:`batterie ${de(C.sys)}`}),ctx:`Exigence ${de(C.sys)} : « La recharge complète doit durer au plus ${Tm} ${C.u} ». Batterie de ${nf(Q)} Ah, chargeur de ${I} A ; on prend ${F("t = Q / I")}.`,q:`Calcule la durée de recharge, en ${C.u==="h"?"heures":"minutes"}.`,type:"num",ans:t,tolR:0.02,unit:C.u,
        expl:`t = ${nf(Q)} Ah / ${I} A = ${nf(th,3)} h${C.u==="min"?`, soit ${nf(th,3)} × 60 = ${F(`${s3(t)} min`)}`:` : ${F(`${s3(t)} h`)}`}.`},
      {q:"L'exigence de durée de recharge est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(t)} ${C.u} ${ok?"≤":">"} ${Tm} ${C.u} : ${ok?"satisfaite.":"non satisfaite : il faut un chargeur plus puissant."}`}]; }
 ],
 /* ---------- niveau 3 : raisonnement type bac ---------- */
 3:[
  /* nœuds + mesure en m/s */
  ()=>{ const X=rnd(EX_SYS.filter(S=>S.reqs.some(r=>r.u==="nœuds"))), r=X.reqs.find(q=>q.u==="nœuds"), nd=rnd(r.v), req=nd*1.852/3.6, ok=Math.random()<0.5;
    const mes=retry(()=>Math.round(req*(ok?rnd([1.05,1.08,1.12]):rnd([0.86,0.9,0.94]))*100)/100,m=>far(m,req)&&(m>=req)===ok), nav=X.nom==="une navette fluviale électrique";
    const fig=f2_exi_vit({k:nav?"navette":"sousmarin",gps:nav,lab:`au moins ${nd} nœuds`,ask:"= ? m/s",cap:nav?"essai de vitesse au GPS":"essai en bassin"});
    return [{fig,ctx:`Exigence ${de(esc(X.nom))} : « ${esc(r.txt(nd))} ». 1 nœud = 1,852 km/h.`,q:"Exprime la vitesse minimale exigée en m/s.",type:"num",ans:req,tolR:0.02,unit:"m/s",
        expl:`${nd} × 1,852 = ${nf(nd*1.852,3)} km/h, puis ${FRAC(nf(nd*1.852,3),"3,6")} = ${F(`${s3(req)} m/s`)}.`},
      {ctx:`${nav?"Un essai au GPS":"Un essai chronométré en bassin"} donne une vitesse moyenne de ${nf(mes,2)} m/s.`,q:"L'exigence de vitesse est-elle satisfaite par cet essai ?",type:"ch",ch:OUI,ok:ok?0:1,
        expl:`${nf(mes,2)} m/s ${ok?"≥":"<"} ${s3(req)} m/s : ${ok?"satisfaite.":"non satisfaite."} Toujours comparer dans la même unité.`}]; },
  /* autonomie d'un drone : énergie utile / puissance */
  ()=>{ const [U,Q,P,Treq]=retry(()=>[rnd([14.8,22.2]),rnd([4000,4500,5000,6000]),rnd([150,180,200,240,280]),rnd([20,25,30])],([U,Q,P,T])=>far(0.8*U*Q/1000/P*60,T));
    const E=U*Q/1000, Eu=0.8*E, t=Eu/P*60, ok=t>=Treq;
    return [{fig:f2_exi_auto({k:"drone",U,Q,P}),ctx:`Drone : batterie ${nf(U,1)} V – ${nf(Q,0)} mAh, dont on n'utilise que 80 % (pour ne pas l'abîmer). Puissance moyenne consommée en vol : ${P} W.`,q:"Calcule l'énergie utilisable, en Wh.",type:"num",ans:Eu,tolR:0.02,unit:"Wh",
        expl:`E = U × Q = ${nf(U,1)} × ${nf(Q/1000,1)} = ${nf(E,1)} Wh ; ${F("E utile = 0,8 × E")} = ${F(`${s3(Eu)} Wh`)}.`},
      {q:"Calcule l'autonomie de vol, en minutes.",type:"num",ans:t,tolR:0.02,unit:"min",expl:`${F("t = E utile / P")} = ${nf(Eu,1)} / ${P} = ${nf(Eu/P,3)} h, × 60 = ${F(`${s3(t)} min`)}.`},
      {ctx:`Exigence : « Voler au moins ${Treq} min avec la caméra ».`,q:"L'exigence d'autonomie est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(t)} min ${ok?"≥":"<"} ${Treq} min : ${ok?"satisfaite.":"non satisfaite."}`}]; },
  /* autonomie d'un VAE avec réserve, puis énergie minimale */
  ()=>{ const [E,res,c,D]=retry(()=>[rnd([400,500,625]),rnd([10,20]),rnd([8,10,12,15]),rnd([40,50,60])],([E,r,c,D])=>far(E*(1-r/100)/c,D)), Dk=E*(1-res/100)/c, ok=Dk>=D, Emin=D*c/(1-res/100);
    return [{fig:f2_exi_auto({k:"velo",E,res,c}),ctx:`Vélo à assistance : batterie de ${E} Wh ; le système de gestion garde ${res} % d'énergie en réserve ; consommation moyenne ${c} Wh/km.`,q:"Calcule l'autonomie du vélo, en km.",type:"num",ans:Dk,tolR:0.02,unit:"km",
        expl:`Énergie utilisable : ${E} × ${nf(1-res/100,2)} = ${nf(E*(1-res/100),1)} Wh. ${F("D = E utile / c")} = ${nf(E*(1-res/100),1)} / ${c} = ${F(`${s3(Dk)} km`)}.`},
      {ctx:`Exigence 1.1 : « L'autonomie doit être d'au moins ${D} km ».`,q:"L'exigence 1.1 est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(Dk)} km ${ok?"≥":"<"} ${D} km : ${ok?"satisfaite.":"non satisfaite."}`},
      {q:`Quelle énergie de batterie faudrait-il au minimum pour tenir juste ${D} km, avec la même réserve ?`,type:"num",ans:Emin,tolR:0.02,unit:"Wh",
        expl:`Il faut ${D} × ${c} = ${D*c} Wh utiles, soit ${F(`E = ${D*c} / ${nf(1-res/100,2)}`)} = ${F(`${s3(Emin)} Wh`)}.`}]; },
  /* écart modèle / essais, puis exigence */
  ()=>{ const S=rnd([{sys:"une trottinette électrique",g:"l'autonomie",u:"km",req:[20,25],k:"trott",titre:"autonomie de la trottinette"},{sys:"un drone de prise de vue",g:"l'autonomie de vol",u:"min",req:[20,25,30],k:"drone",titre:"autonomie de vol du drone"},{sys:"un robot tondeuse",g:"la surface tondue par charge",u:"m²",req:[800,1000,1200],k:"tondeuse",titre:"surface tondue par charge"}]);
    const req=rnd(S.req), d=rnd([4,5,6]), inside=Math.random()<0.5;
    const [Xm,Xs]=retry(()=>{ const Xm=r3(req*rnd([0.85,0.9,1.1,1.15,1.2])), e=inside?rnd([1,1.5,2,2.5]):d+rnd([2,3,4]); return [Xm,r3(Xm*(1+rnd([-1,1])*e/100))]; },
      ([Xm,Xs])=>{ const e=Math.abs(Xs-Xm)/Xm*100; return (inside?e<=d-1&&e>0.3:e>=d+1)&&far(Xm,req); });
    const e=Math.abs(Xs-Xm)/Xm*100, ok=Xm>=req;
    return [{fig:f2_exi_simu({k:S.k,titre:S.titre,u:S.u,Xs,Xm,d}),ctx:`Pour ${S.sys}, la simulation donne ${S.g} = ${nf(Xs)} ${S.u}. Cinq essais donnent une moyenne de ${nf(Xm)} ${S.u}, avec une dispersion de ± ${d} % d'un essai à l'autre.`,q:"Calcule l'écart relatif entre la simulation et les essais, en prenant la moyenne des essais comme référence.",type:"num",ans:e,tolA:0.1,unit:"%",
        expl:`${F("écart = |simulé − mesuré| / mesuré × 100")} = |${nf(Xs)} − ${nf(Xm)}| / ${nf(Xm)} × 100 = ${F(`${s3(e)} %`)}.`},
      {q:"Que conclure sur le modèle ?",type:"ch",...mc(inside?"Les essais ne mettent pas le modèle en défaut":"Le modèle est mis en défaut : l'écart dépasse la dispersion des essais",[inside?"Le modèle est mis en défaut : l'écart dépasse la dispersion des essais":"Les essais ne mettent pas le modèle en défaut","On ne peut rien conclure sans connaître l'exigence"]),
        expl:`Écart ${s3(e)} % ${inside?"<":">"} dispersion ± ${d} % : ${inside?"l'écart n'est pas significatif, les essais ne mettent pas le modèle en défaut.":"l'écart est significatif, il faut affiner le modèle (effets négligés)."}`},
      {ctx:`Exigence : ${S.g} doit être d'au moins ${nf(req)} ${S.u}.`,q:"Au vu des essais, l'exigence est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,
        expl:`On conclut sur l'exigence avec la mesure (moyenne des essais) : ${nf(Xm)} ${ok?"≥":"<"} ${nf(req)} ${S.u} : ${ok?"satisfaite.":"non satisfaite."}`}]; },
  /* angle gravi -> pente en % */
  ()=>{ const X=rnd(EX_SYS.filter(S=>S.reqs.some(r=>r.nom==="Pente"))), r=X.reqs.find(q=>q.nom==="Pente"), preq=rnd(r.v), a0=deg(Math.atan(preq/100));
    const th=retry(()=>R(Math.max(2,Math.round(a0*0.6)),Math.round(a0*1.5)),t=>far(100*Math.tan(rad(t)),preq)), pm=100*Math.tan(rad(th)), ok=pm>=preq;
    const [kind,lieu]={"un robot tondeuse":["tondeuse","talus d'essai"],"un fauteuil roulant électrique":["fauteuil","rampe d'essai"]}[X.nom]||["velo","côte d'essai"];
    return [{fig:f2_exi_pente({th,kind,lh:"100 m",lv:"? m",la:`${th}°`,ask:"pente = ? %",cap:lieu}),ctx:`Exigence ${de(esc(X.nom))} : « ${esc(r.txt(preq))} ».`,q:`Lors d'un essai, le système gravit sans patiner une pente maximale de ${th}°. Exprime cette pente en %.`,type:"num",ans:pm,tolR:0.02,unit:"%",
        expl:`${F("p = 100 × tan α")} = 100 × tan ${th}° = ${F(`${s3(pm)} %`)}.`},
      {q:"L'exigence de pente est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(pm)} % ${ok?"≥":"<"} ${preq} % : ${ok?"satisfaite.":"non satisfaite."} Comparer directement ${th} (degrés) à ${preq} (%) n'a aucun sens.`}]; },
  /* choix d'une batterie sous deux exigences */
  ()=>{ const T=rnd([1.5,2,3]), P=rnd([30,40,50,60]), Ereq=P*T, mmax=rnd([1.2,1.5,1.8]);
    const mk=(fE,fm)=>{ const U=rnd([14.8,18.5,22.2]), Q=Math.round(Ereq*rnd(fE)/U*10)/10; return {U,Q,E:U*Q,m:Math.round(mmax*rnd(fm)*20)/20}; };
    const [A,B,C]=retry(()=>[mk([0.7,0.8,0.88],[0.55,0.7]),mk([1.15,1.3],[1.12,1.2,1.3]),mk([1.08,1.15,1.25],[0.8,0.88,0.92])],
      ([A,B,C])=>A.E<Ereq&&far(A.E,Ereq)&&B.E>Ereq&&far(B.E,Ereq)&&B.m>mmax&&far(B.m,mmax)&&C.E>Ereq&&far(C.E,Ereq)&&C.m<mmax&&far(C.m,mmax));
    const lab=shuffle(["A","B","C"]), bats=[{...A,l:lab[0]},{...B,l:lab[1]},{...C,l:lab[2]}].sort((x,y)=>x.l<y.l?-1:1);
    const good=lab[2];
    return {fig:f2_exi_deux({T,P,mmax}),data:table(["Batterie","Tension","Capacité","Masse"],bats.map(b=>[b.l,`${nf(b.U,1)} V`,`${nf(b.Q,1)} Ah`,`${nf(b.m,2)} kg`])),
      ctx:`Drone sous-marin. Exigence 1.1 : autonomie d'au moins ${nf(T)} h, pour une puissance moyenne consommée de ${P} W. Exigence dérivée de la masse : batterie de ${nf(mmax,1)} kg au plus.`,
      q:"Quelle batterie permet de satisfaire les deux exigences ?",type:"ch",ch:["Batterie A","Batterie B","Batterie C","Aucune des trois"],ok:["A","B","C"].indexOf(good),
      expl:`Énergie nécessaire : ${F(`E = P × t = ${P} × ${nf(T)} = ${nf(Ereq)} Wh`)}. ${bats.map(b=>`${b.l} : ${nf(b.U,1)} × ${nf(b.Q,1)} = ${nf(b.E,1)} Wh, ${nf(b.m,2)} kg`).join(" ; ")}. Seule la batterie ${F(good)} a assez d'énergie et une masse ≤ ${nf(mmax,1)} kg.`}; },
  /* vitesse d'un fauteuil à partir du motoréducteur */
  ()=>{ const V=rnd([6,8,10]);
    const [D,Nm,r]=retry(()=>[rnd([0.30,0.32,0.35]),rnd([2800,3000,3200]),rnd([20,25,30,32,36,40])],([D,Nm,r])=>far(Math.PI*D*Nm/r/60*3.6,V));
    const Nr=Nm/r, v=Math.PI*D*Nr/60*3.6, ok=v<=V;
    return [{fig:f2_exi_fmot({Nm,r,D}),ctx:`Fauteuil roulant électrique : moteur à ${nf(Nm,0)} tr/min, réducteur de rapport 1/${r}, roues de diamètre ${nf(D,2)} m. Exigence : « La vitesse ne doit pas dépasser ${V} km/h ».`,q:"Calcule la fréquence de rotation des roues, en tr/min.",type:"num",ans:Nr,tolR:0.02,unit:"tr/min",
        expl:`${F(`N roue = N moteur / ${r}`)} = ${nf(Nm,0)} / ${r} = ${F(`${s3(Nr)} tr/min`)}.`},
      {q:"Calcule la vitesse maximale du fauteuil, en km/h.",type:"num",ans:v,tolR:0.02,unit:"km/h",
        expl:`ω = ${nf(Nr,2)} × 2π / 60 = ${nf(Nr*2*Math.PI/60,3)} rad/s ; ${F("v = ω × D/2")} = ${nf(Math.PI*D*Nr/60,3)} m/s, × 3,6 = ${F(`${s3(v)} km/h`)}.`},
      {q:"L'exigence de vitesse est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(v)} km/h ${ok?"≤":">"} ${V} km/h : ${ok?"satisfaite.":"non satisfaite, il faut un rapport de réduction plus grand ou brider le moteur."}`}]; },
  /* distance de freinage */
  ()=>{ const [a,dmax]=retry(()=>[rnd([3,3.5,4,4.5,5]),rnd([4,5,6])],([a,dm])=>far((20/3.6)**2/(2*a),dm)), v=20/3.6, d=v*v/(2*a), ok=d<=dmax;
    return [{fig:f2_exi_frein({a}),ctx:`Trottinette électrique. Exigence : « S'arrêter en moins de ${dmax} m depuis 20 km/h ». Un essai donne une décélération constante de ${nf(a,1)} m/s².`,q:"Convertis la vitesse initiale en m/s.",type:"num",ans:v,tolR:0.02,unit:"m/s",expl:`20 / 3,6 = ${F(`${s3(v)} m/s`)}.`},
      {q:"Calcule la distance d'arrêt.",type:"num",ans:d,tolR:0.02,unit:"m",expl:`${F("d = v² / (2a)")} = ${nf(v,3)}² / (2 × ${nf(a,1)}) = ${F(`${s3(d)} m`)}. Oublier la conversion donnerait ${nf(400/(2*a),0)} m : absurde.`},
      {q:"L'exigence de freinage est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(d)} m ${ok?"≤":">"} ${dmax} m : ${ok?"satisfaite.":"non satisfaite."}`}]; },
  /* essai dans une autre unité */
  ()=>{ const CV={h:["min",x=>Math.round(x*60),y=>y/60,"on divise par 60"],min:["s",x=>Math.round(x*60),y=>y/60,"on divise par 60"],km:["m",x=>Math.round(x*1000),y=>y/1000,"on divise par 1 000"],kg:["g",x=>Math.round(x*1000),y=>y/1000,"on divise par 1 000"],g:["kg",x=>Math.round(x)/1000,y=>y*1000,"on multiplie par 1 000"],"km/h":["m/s",x=>Math.round(x/3.6*100)/100,y=>y*3.6,"on multiplie par 3,6"]};
    const okR=q=>CV[q.u]&&q.mes!==false&&!(q.u==="kg"&&q.v[0]>50), X=exScen(okR), r=rnd(X.reqs.filter(okR)), c=CV[r.u], ok=Math.random()<0.5;
    const [mc2,back]=retry(()=>{ const m=mesure(r,ok), mc2=c[1](m); return [mc2,c[2](mc2)]; },([,b])=>far(b,r.val)&&isOk(r,b)===ok);
    const k=X.reqs.indexOf(r), bas=[{col:k,kind:"test",name:r.test,rel:"verify"}];
    if(X.sat!==k) bas.push({col:X.sat,kind:"block",name:X.reqs[X.sat].bloc,rel:"satisfy"});
    const fig=fx_exig_liens({top:X.S.top,reqs:X.reqs,bas});
    return [{fig,q:`L'essai « ${esc(r.test)} », relié à l'exigence ${r.id} par «verify», donne ${nf(mc2,3)} ${c[0]}. Convertis ce résultat en ${r.u}.`,type:"num",ans:back,tolR:0.02,unit:r.u,
        expl:`De ${c[0]} vers ${r.u} : ${c[3]}. ${nf(mc2,3)} ${c[0]} = ${F(`${s3(back)} ${r.u}`)}.`},
      {fig,q:`L'exigence ${r.id} est-elle satisfaite par cet essai ?`,type:"ch",ch:OUI,ok:ok?0:1,expl:`L'exigence impose ${sensTxt(r)} ${vu(r)}. ${s3(back)} ${cmp(r,back)} ${nf(r.val)} : ${ok?"satisfaite.":"non satisfaite."}`}]; },
  /* repérer l'erreur de raisonnement d'un élève */
  ()=>{ const t=R(0,3);
    if(t===0){ const T=rnd([1.5,2,2.5]), M=retry(()=>Math.round(T*60*rnd([0.8,0.85,0.9])),M=>M>T&&far(M/60,T));
      return {fig:f2_exi_err({t,nom:"Autonomie",txt:`Autonomie d'au moins ${nf(T)} h`,st:"«testCase»",el:"Essai d'endurance",rel:"«verify»",M}),ctx:`Exigence : « Autonomie d'au moins ${nf(T)} h ». Essai : ${M} min.`,q:`Un élève conclut : « ${M} > ${nf(T)}, donc l'exigence est satisfaite ». Que penses-tu de sa conclusion ?`,type:"ch",
        ...mc(`Elle est fausse : ${M} min = ${nf(M/60,2)} h < ${nf(T)} h, l'exigence n'est pas satisfaite`,[`Elle est juste : ${M} est bien supérieur à ${nf(T)}`,`Elle est fausse : il fallait comparer ${M} à ${nf(T*100)}`,`Elle est juste, car on arrondit ${M} min à ${Math.round(M/60)} h`]),
        expl:`On compare dans la même unité : ${M} / 60 = ${nf(M/60,2)} h < ${nf(T)} h. L'exigence n'est pas satisfaite.`}; }
    if(t===1){ const Lm=rnd([58,60,65]), L=Lm+rnd([3,4,5]);
      return {fig:f2_exi_err({t,nom:"Bruit",txt:`Le niveau sonore doit être inférieur à ${Lm} dB`,st:"«testCase»",el:"Mesure acoustique",rel:"«verify»",L}),ctx:`Exigence : « Le niveau sonore doit être inférieur à ${Lm} dB ». Mesure : ${L} dB.`,q:`Un élève conclut : « ${L} > ${Lm}, donc l'exigence est satisfaite ». Que penses-tu de sa conclusion ?`,type:"ch",
        ...mc(`Elle est fausse : l'exigence fixe un maximum ; ${L} dB > ${Lm} dB, elle n'est pas satisfaite`,["Elle est juste : la mesure dépasse la valeur demandée","Elle est juste : 3 à 5 dB d'écart sont négligeables","Elle est fausse : il faut d'abord convertir les dB en watts"]),
        expl:`« Inférieur à » fixe un maximum. ${L} dB dépasse ${Lm} dB : l'exigence n'est pas satisfaite.`}; }
    if(t===2){ const p=rnd([25,35,45]), th=retry(()=>R(Math.ceil(deg(Math.atan(p/100))),Math.ceil(deg(Math.atan(p/100)))+3),th=>100*Math.tan(rad(th))>=p*1.035&&th<p), pm=100*Math.tan(rad(th));
      return {fig:f2_exi_err({t,nom:"Pente",txt:`Gravir des pentes d'au moins ${p} %`,st:"«testCase»",el:"Essai sur talus",rel:"«verify»",th}),ctx:`Exigence : « Gravir des pentes d'au moins ${p} % ». Essai : le robot gravit au plus ${th}°.`,q:`Un élève conclut : « ${th} < ${p}, donc l'exigence n'est pas satisfaite ». Que penses-tu de sa conclusion ?`,type:"ch",
        ...mc(`Elle est fausse : ${th}° correspond à ${nf(pm,1)} % ≥ ${p} %, l'exigence est satisfaite`,[`Elle est juste : ${th} est inférieur à ${p}`,"Elle est juste : un angle en degrés est toujours plus petit qu'une pente en %",`Elle est fausse : il fallait comparer ${th} à ${nf(p/100,2)}`]),
        expl:`On convertit : p = 100 × tan ${th}° = ${nf(pm,1)} % ≥ ${p} %. L'exigence est satisfaite ; comparer des degrés à des % n'a pas de sens.`}; }
    const U=rnd([11.1,14.8]), Q=rnd([3000,4000,5000]), E=U*Q/1000;
    return {fig:f2_exi_err({t,nom:"Énergie",txt:"L'énergie de la batterie doit être inférieure à 100 Wh",st:"«block»",el:"Batterie",rel:"«satisfy»",U,Q}),ctx:`Exigence : « L'énergie de la batterie doit être inférieure à 100 Wh ». Batterie : ${nf(U,1)} V – ${nf(Q,0)} mAh.`,q:`Un élève conclut : « ${nf(Q,0)} > 100, donc l'exigence n'est pas satisfaite ». Que penses-tu de sa conclusion ?`,type:"ch",
      ...mc(`Elle est fausse : E = ${nf(U,1)} × ${nf(Q/1000,0)} = ${nf(E,1)} Wh < 100 Wh, l'exigence est satisfaite`,[`Elle est juste : ${nf(Q,0)} dépasse largement 100`,`Elle est fausse : il fallait comparer ${nf(Q/1000,0)} Ah à 100 Wh`,"Elle est juste : une capacité en mAh est toujours plus grande qu'une énergie"]),
      expl:`Des mAh (charge) ne se comparent pas à des Wh (énergie). ${F("E = U × Q")} = ${nf(U,1)} V × ${nf(Q/1000,0)} Ah = ${nf(E,1)} Wh < 100 Wh : satisfaite.`}; },
  /* bilan énergétique d'un portail solaire */
  ()=>{ const [Ep,Pv,Ec,N]=retry(()=>[rnd([60,80,100]),rnd([0.5,1,1.5]),rnd([1.2,1.5,2]),rnd([20,30,40])],([Ep,Pv,Ec,N])=>{ const n=Math.floor((Ep-24*Pv)/Ec); return n>0&&far(n,N); });
    const Ed=Ep-24*Pv, n=Math.floor(Ed/Ec), ok=n>=N;
    return [{fig:f2_exi_sol({Ep,Pv,Ec}),ctx:`Portail solaire : le panneau fournit en moyenne ${Ep} Wh par jour. En veille, la carte consomme ${nf(Pv,1)} W en permanence. Un cycle (ouverture + fermeture) consomme ${nf(Ec,1)} Wh.`,q:"Quelle énergie reste disponible chaque jour pour les manœuvres, en Wh ?",type:"num",ans:Ed,tolR:0.02,unit:"Wh",
        expl:`Veille : ${nf(Pv,1)} W × 24 h = ${nf(24*Pv,1)} Wh. Reste ${Ep} − ${nf(24*Pv,1)} = ${F(`${s3(Ed)} Wh`)}.`},
      {q:"Combien de cycles complets le portail peut-il effectuer par jour ?",type:"num",ans:n,tolA:0,unit:"cycles",expl:`${nf(Ed,1)} / ${nf(Ec,1)} = ${nf(Ed/Ec,2)} : on garde la partie entière, ${F(n)} cycles complets.`},
      {ctx:`Exigence : « Assurer au moins ${N} cycles par jour ».`,q:"L'exigence est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${n} ${ok?"≥":"<"} ${N} : ${ok?"satisfaite.":"non satisfaite, il faut un panneau plus grand ou réduire la veille."}`}]; },
  /* durée d'ouverture d'un portail */
  ()=>{ const [Nm,r,ang,Tm]=retry(()=>[rnd([1200,1500,1800]),rnd([800,1000,1200,1500]),rnd([90,100,110]),rnd([15,20,25])],([Nm,r,a,T])=>far(a/(6*Nm/r),T));
    const Ns=Nm/r, t=ang/(6*Ns), ok=t<=Tm;
    return [{fig:f2_exi_vant({Nm,r,ang}),ctx:`Portail : moteur à ${nf(Nm,0)} tr/min, réducteur de rapport 1/${nf(r,0)} ; le vantail tourne de ${ang}° à la vitesse de sortie du réducteur (accélérations négligées). Exigence : « L'ouverture complète doit durer au plus ${Tm} s ».`,q:"Calcule la fréquence de rotation en sortie du réducteur, en tr/min.",type:"num",ans:Ns,tolR:0.02,unit:"tr/min",
        expl:`${nf(Nm,0)} / ${nf(r,0)} = ${F(`${s3(Ns)} tr/min`)}.`},
      {q:"Calcule la durée d'ouverture, en s.",type:"num",ans:t,tolR:0.02,unit:"s",expl:`1 tr/min = 360° par 60 s = 6°/s, donc ${nf(Ns,3)} tr/min = ${nf(6*Ns,2)} °/s. ${F("t = angle / vitesse")} = ${ang} / ${nf(6*Ns,2)} = ${F(`${s3(t)} s`)}.`},
      {q:"L'exigence de durée d'ouverture est-elle satisfaite ?",type:"ch",ch:OUI,ok:ok?0:1,expl:`${s3(t)} s ${ok?"≤":">"} ${Tm} s : ${ok?"satisfaite.":"non satisfaite."}`}]; }
 ]
};

/* ===================== 2. PYTHON, ALGORIGRAMMES ===================== */
const pl=a=>a.join("\n");
const ALG=[
 {v:"T",u:"°C",S:[25,28,30],op:">",oui:"Ventilateur ← 1",non:"Ventilateur ← 0",out:"Ventilateur",c:"de température"},
 {v:"L",u:"lux",S:[100,150,200],op:"<",oui:"Lampe ← 1",non:"Lampe ← 0",out:"Lampe",c:"de luminosité"},
 {v:"d",u:"cm",S:[20,30,40],op:"<",oui:"Moteur ← 0",non:"Moteur ← 1",out:"Moteur",c:"de distance d'un robot"},
 {v:"h",u:"cm",S:[40,50,60],op:"<",oui:"Pompe ← 1",non:"Pompe ← 0",out:"Pompe",c:"de niveau d'une cuve"}
];

POOLS["info-programmation"]={
 count:{1:4,2:4,3:3},
 /* ---------- niveau 1 ---------- */
 1:[
  /* affectations successives */
  ()=>{ const t=R(0,2), a=R(3,9), b=R(2,8), c=R(2,4);
    if(t===0) return {fig:code(pl([`a = ${a}`,"b = a * 2","a = b - 3","print(a)"])),q:"Quelle valeur ce programme affiche-t-il ?",type:"num",ans:2*a-3,tolA:0,unit:"",expl:`b = ${a} × 2 = ${2*a}, puis a prend la valeur b − 3 = ${F(2*a-3)}. L'ancienne valeur de a est écrasée.`};
    if(t===1) return {fig:code(pl([`a = ${a}`,`b = ${b}`,"a = a + b","b = a - b","print(b)"])),q:"Quelle valeur ce programme affiche-t-il ?",type:"num",ans:a,tolA:0,unit:"",expl:`a = ${a} + ${b} = ${a+b}, puis b = ${a+b} − ${b} = ${F(a)} : b a récupéré l'ancienne valeur de a.`};
    return {fig:code(pl([`n = ${a}`,`n += ${b}`,`n *= ${c}`,"print(n)"])),q:"Quelle valeur ce programme affiche-t-il ?",type:"num",ans:(a+b)*c,tolA:0,unit:"",expl:`n += ${b} équivaut à n = n + ${b} : n = ${a+b}. n *= ${c} : n = ${a+b} × ${c} = ${F((a+b)*c)}.`}; },
  /* seuils de batterie if / elif / else */
  ()=>{ const N=rnd([612,655,688,742,771,835,902,960]), M=["Charge < 30 %","Charge < 50 %","Batterie chargée"], k=N<=700?0:N<=800?1:2;
    return {fig:code(pl([`N = ${N}`,"if N <= 700:",'    print("Charge < 30 %")',"elif N <= 800:",'    print("Charge < 50 %")',"else:",'    print("Batterie chargée")'])),q:"Quel message ce programme affiche-t-il ?",type:"ch",ch:M.map(esc),ok:k,
      expl:`Les tests sont lus dans l'ordre et seul le premier vrai s'exécute. N = ${N} : ${k===0?"N ≤ 700 est vrai":k===1?"N ≤ 700 est faux, N ≤ 800 est vrai":"les deux tests sont faux, on passe au else"}.`}; },
  /* booléens */
  ()=>{ const A=R(5,7), B=rnd([9,10,12]), x=R(A-2,B+2), t=R(0,2);
    if(t===0){ const r=x>=A&&x<B; return {fig:code(pl([`x = ${x}`,`print(x >= ${A} and x < ${B})`])),q:"Quelle valeur booléenne ce programme affiche-t-il ?",type:"ch",ch:["True","False"],ok:r?0:1,expl:`x ≥ ${A} est ${x>=A?"vrai":"faux"}, x &lt; ${B} est ${x<B?"vrai":"faux"}. « and » exige les deux : ${F(r?"True":"False")}.`}; }
    if(t===1){ const r=x<A||x>B; return {fig:code(pl([`x = ${x}`,`print(x < ${A} or x > ${B})`])),q:"Quelle valeur booléenne ce programme affiche-t-il ?",type:"ch",ch:["True","False"],ok:r?0:1,expl:`x &lt; ${A} est ${x<A?"vrai":"faux"}, x &gt; ${B} est ${x>B?"vrai":"faux"}. « or » demande au moins un des deux : ${F(r?"True":"False")}.`}; }
    const r=!(x>A); return {fig:code(pl([`x = ${x}`,`print(not (x > ${A}))`])),q:"Quelle valeur booléenne ce programme affiche-t-il ?",type:"ch",ch:["True","False"],ok:r?0:1,expl:`x &gt; ${A} est ${x>A?"vrai":"faux"} ; « not » inverse : ${F(r?"True":"False")}.`}; },
  /* // et % */
  ()=>{ const a=rnd([13,17,22,26,29,38,45]), b=rnd([3,4,5,6]), q=Math.floor(a/b), r=a%b;
    const m=mcx(`${q} ${r}`,[`${r} ${q}`,`${nf(a/b,2)} ${r}`,`${q+1} ${r}`,`${q} ${r+1}`]);
    return {fig:code(`print(${a} // ${b}, ${a} % ${b})`),q:"Quel résultat de division entière ce programme affiche-t-il ?",type:"ch",...m,expl:`// donne le quotient entier (${q}) et % le reste (${r}) : ${a} = ${b} × ${q} + ${r}. Affichage : ${F(`${q} ${r}`)}.`}; },
  /* indice de liste */
  ()=>{ const L0=[rnd([12,15,18]),rnd([20,21,23]),rnd([24,26,27]),rnd([30,31,33]),rnd([35,36,38])], k=R(0,4);
    return {fig:code(pl([`mesures = [${L0.join(", ")}]`,`print(mesures[${k}])`])),q:"Quelle mesure ce programme affiche-t-il ?",type:"num",ans:L0[k],tolA:0,unit:"",expl:k===0?`Les indices commencent à 0 : mesures[0] est le premier élément, ${F(L0[0])}.`:`Les indices commencent à 0 : ${L0.slice(0,k+1).map((x,i)=>`mesures[${i}] = ${x}`).join(", ")}. Réponse : ${F(L0[k])}.`}; },
  /* symboles d'algorigramme, posés sur l'algorigramme du robot sumo : quel symbole numéroté représente… ? */
  ()=>{ const S=[["un test (une condition à évaluer)","Un losange"],["une action ou un calcul (affectation)","Un rectangle"],["le début ou la fin","Un rectangle aux coins arrondis"],["une entrée ou une sortie (lire un capteur, afficher)","Un parallélogramme"]], k=R(0,3), num=shuffle([1,2,3,4]);
    return {fig:f2_py_symb({num}),q:`Sur cet algorigramme du robot sumo, quel symbole numéroté représente ${S[k][0]} ?`,type:"ch",ch:["Symbole 1","Symbole 2","Symbole 3","Symbole 4"],ok:num[k]-1,
      expl:`${S[k][1]} représente ${S[k][0]} : c'est le symbole ${F(num[k])}. Rappel : losange = test, rectangle = action, parallélogramme = entrée/sortie, coins arrondis = début/fin.`}; },
  /* lecture d'un algorigramme à un test */
  ()=>{ const A=rnd(ALG), S=rnd(A.S), x=retry(()=>Math.round(S*rnd([0.6,0.8,0.9,1.1,1.2,1.4])),x=>x!==S), vr=A.op===">"?x>S:x<S;
    const val=Number((vr?A.oui:A.non).slice(-1));
    return {fig:sAlgo({lire:`Lire ${A.v}`,test:`${A.v} ${A.op} ${S} ?`,oui:A.oui,non:A.non}),q:`Le capteur ${A.c} mesure ${A.v} = ${x} ${A.u}. Quelle valeur prend la variable ${A.out} ?`,type:"ch",ch:[`${A.out} = 1`,`${A.out} = 0`],ok:val===1?0:1,
      expl:`${x} ${A.op==">"?"&gt;":"&lt;"} ${S} est ${vr?"vrai : branche « oui »":"faux : branche « non »"}, donc ${F(`${A.out} = ${val}`)}.`}; },
  /* appel de fonction */
  ()=>{ const t=R(0,2);
    if(t===0){ const v=rnd([2.5,5,7.5,10,12.5]), a=v*3.6; return {fig:code(pl(["def vitesse_kmh(v):","    return v * 3.6","",`print(vitesse_kmh(${v}))`])),q:"Quelle valeur la fonction vitesse_kmh() renvoie-t-elle ici ?",type:"num",ans:a,tolR:0.01,unit:"",expl:`Le paramètre v reçoit ${nf(v)} ; la fonction renvoie ${nf(v)} × 3,6 = ${F(s3(a))} (conversion m/s → km/h).`}; }
    if(t===1){ const U=rnd([12,24,36]), I=rnd([1.5,2.5,4]), a=U*I; return {fig:code(pl(["def puissance(U, I):","    return U * I","",`print(puissance(${U}, ${I}))`])),q:"Quelle valeur la fonction puissance() renvoie-t-elle ici ?",type:"num",ans:a,tolR:0.01,unit:"",expl:`U reçoit ${U} et I reçoit ${nf(I)} (dans l'ordre des paramètres) : ${U} × ${nf(I)} = ${F(s3(a))}.`}; }
    const P=rnd([60,120,250]), t2=rnd([1800,3600,7200]), a=P*t2/3600; return {fig:code(pl(["def energie_Wh(P, t):","    return P * t / 3600","",`print(energie_Wh(${P}, ${t2}))`])),q:"Quelle valeur la fonction energie_Wh() renvoie-t-elle ici ?",type:"num",ans:a,tolR:0.01,unit:"",expl:`${P} × ${t2} / 3 600 = ${F(s3(a))} : énergie en Wh pour P en W et t en s.`}; },
  /* nombre de tours d'une boucle for */
  ()=>{ const a=R(0,3), b=a+R(4,10), s=rnd([1,1,2,3]), n=Math.ceil((b-a)/s);
    const rg=s===1?(a===0?`range(${b})`:`range(${a}, ${b})`):`range(${a}, ${b}, ${s})`;
    const vals=[]; for(let i=a;i<b;i+=s) vals.push(i);
    return {fig:code(pl([`for i in ${rg}:`,'    print("Mesure")'])),q:"Combien de fois le mot « Mesure » est-il affiché ?",type:"num",ans:n,tolA:0,unit:"",expl:`${rg} donne i = ${vals.join(", ")} (${b} exclu) : ${F(n)} passages.`}; },
  /* test d'égalité, dans le programme de combat du robot sumo (état courant rangé dans etat) */
  ()=>{ const k=R(0,3);
    const m=mc(cd(`if etat == ${k}:`),[cd(`if etat = ${k}:`),cd(`if etat == ${k}`),cd(`If etat == ${k}:`)]);
    return {fig:f2_py_etat({k}),q:`Quelle ligne faut-il écrire à la place de ___ pour tester si la variable etat vaut ${k} (état ${F2_PY_ETATS[k]}) ?`,type:"ch",...m,expl:`== compare, = affecte. Un test se termine par « : » et if s'écrit en minuscules : ${cd(`if etat == ${k}:`)}.`}; },
  /* fonctions intégrées */
  ()=>{ const L0=shuffle([R(10,19),R(20,29),R(30,39),R(40,49),R(50,59),R(60,69),R(70,79)]).slice(0,R(4,7)), f=rnd(["max","min","len","sum"]), a={max:Math.max(...L0),min:Math.min(...L0),len:L0.length,sum:L0.reduce((x,y)=>x+y,0)}[f];
    return {fig:code(pl([`temps = [${L0.join(", ")}]`,`print(${f}(temps))`])),q:`Quelle valeur ce programme affiche-t-il grâce à la fonction ${f}() ?`,type:"num",ans:a,tolA:0,unit:"",
      expl:`${f}() renvoie ${{max:"la plus grande valeur",min:"la plus petite valeur",len:"le nombre d'éléments",sum:"la somme des éléments"}[f]} de la liste : ${F(a)}.`}; },
  /* texte ou nombre */
  ()=>{ const n=R(12,48), t=Math.random()<0.5;
    const m=mcx(t?String(2*n):`${n}${n}`,[t?`${n}${n}`:String(2*n),`${n} ${n}`,"Un message d'erreur"]);
    return {ctx:"Une liaison série transmet les mesures sous forme de texte (chaîne de caractères).",fig:code(pl([`mesure = "${n}"`,t?"print(int(mesure) * 2)":"print(mesure * 2)"])),q:"Quel résultat ce programme affiche-t-il pour la mesure reçue en texte ?",type:"ch",...m,
      expl:t?`int() convertit le texte "${n}" en nombre ${n} : ${n} × 2 = ${F(2*n)}.`:`mesure est un texte : « * 2 » répète la chaîne, d'où ${F(`${n}${n}`)}. Il faut int(mesure) pour calculer.`}; }
 ],
 /* ---------- niveau 2 ---------- */
 2:[
  /* somme dans une boucle */
  ()=>{ const n=R(4,7), un=Math.random()<0.5, vals=[]; for(let i=un?1:0;i<(un?n+1:n);i++) vals.push(i); const s=vals.reduce((a,b)=>a+b,0);
    return {fig:code(pl(["s = 0",`for i in ${un?`range(1, ${n+1})`:`range(${n})`}:`,"    s = s + i","print(s)"])),q:"Quelle somme s ce programme affiche-t-il ?",type:"num",ans:s,tolA:0,unit:"",
      expl:`${un?`range(1, ${n+1})`:`range(${n})`} donne i = ${vals.join(", ")} (la borne de fin est exclue). s = ${vals.join(" + ")} = ${F(s)}.`}; },
  /* boucle while */
  ()=>{ const v0=rnd([100,160,200,256,300]), sl=rnd([10,20,30]); let v=v0,n=0; const tr=[v0]; while(v>sl){ v/=2; n++; tr.push(nf(v,2)); }
    return {fig:code(pl([`v = ${v0}`,"n = 0",`while v > ${sl}:`,"    v = v / 2","    n = n + 1","print(n)"])),q:"Combien de passages dans la boucle ce programme compte-t-il (valeur de n affichée) ?",type:"num",ans:n,tolA:0,unit:"",
      expl:`On divise v par 2 tant que v &gt; ${sl} : ${tr.join(" → ")}. La boucle tourne ${F(n)} fois.`}; },
  /* compter les mesures au-dessus d'un seuil */
  ()=>{ const S=R(20,30), L0=Array.from({length:6},()=>R(12,38)); if(Math.random()<0.4) L0[R(0,5)]=S; const n=L0.filter(x=>x>S).length;
    return {fig:code(pl([`mesures = [${L0.join(", ")}]`,"n = 0","for m in mesures:",`    if m > ${S}:`,"        n = n + 1","print(n)"])),q:"Combien de mesures dépassent le seuil (valeur de n affichée) ?",type:"num",ans:n,tolA:0,unit:"",
      expl:`Mesures strictement supérieures à ${S} : ${L0.filter(x=>x>S).join(", ")||"aucune"}. n = ${F(n)}.${L0.includes(S)?` La mesure égale à ${S} n'est pas comptée (test strict &gt;).`:""}`}; },
  /* moyenne d'une liste */
  ()=>{ const L0=Array.from({length:R(4,5)},()=>R(18,34)), s=L0.reduce((a,b)=>a+b,0), m=s/L0.length;
    return {fig:code(pl([`temps = [${L0.join(", ")}]`,"s = 0","for t in temps:","    s = s + t","moyenne = s / len(temps)","print(moyenne)"])),q:"Quelle moyenne ce programme affiche-t-il ?",type:"num",ans:m,tolR:0.01,unit:"",
      expl:`s = ${L0.join(" + ")} = ${s} ; len(temps) = ${L0.length}. ${F(`moyenne = ${s} / ${L0.length}`)} = ${F(s3(m))}.`}; },
  /* jauge de batterie */
  ()=>{ const P=rnd([[9,12.6],[6,8.4],[30,42]]), [Um,UM]=P;
    const U=retry(()=>Math.round((Um+(UM-Um)*Math.random())*10)/10,U=>{ const p=(U-Um)/(UM-Um)*100; return p>3&&p<97&&[25,50,75].every(t=>Math.abs(p-t)>=3); });
    const p=(U-Um)/(UM-Um)*100, leds=p>=75?4:p>=50?3:p>=25?2:1;
    const src=pl([`U = ${U}`,`Umin = ${Um}`,`Umax = ${UM}`,"p = (U - Umin) / (Umax - Umin) * 100","if p >= 75:","    leds = 4","elif p >= 50:","    leds = 3","elif p >= 25:","    leds = 2","else:","    leds = 1","print(leds)"]);
    return [{fig:code(src),q:"Quelle valeur prend la variable p (en %) dans ce programme de jauge ?",type:"num",ans:p,tolR:0.02,unit:"%",expl:`p = (${nf(U,1)} − ${Um}) / (${nf(UM,1)} − ${Um}) × 100 = ${nf(U-Um,2)} / ${nf(UM-Um,2)} × 100 = ${F(`${s3(p)} %`)}.`},
      {fig:code(src),q:"Combien de LED la jauge allume-t-elle (valeur de leds affichée) ?",type:"num",ans:leds,tolA:0,unit:"",expl:`p = ${s3(p)} % : ${leds===4?"p ≥ 75 est vrai":leds===3?"p ≥ 75 faux, p ≥ 50 vrai":leds===2?"p ≥ 75 et p ≥ 50 faux, p ≥ 25 vrai":"tous les tests sont faux, on passe au else"}. leds = ${F(leds)}.`}]; },
  /* conversion CAN dans une fonction */
  ()=>{ const t=R(0,2);
    if(t===0){ const N=rnd([205,410,512,768,900]), u=N*5/1023; return {fig:code(pl(["def tension(N):","    return N * 5 / 1023","",`print(tension(${N}))`])),q:"Quelle tension (en V) ce programme de conversion affiche-t-il ?",type:"num",ans:u,tolR:0.01,unit:"V",expl:`CAN 10 bits (0 à 1 023) de référence 5 V : ${N} × 5 / 1 023 = ${F(`${s3(u)} V`)}.`}; }
    if(t===1){ const N=rnd([1024,1500,2048,3000,3500]), u=N*3.3/4095; return {fig:code(pl(["def tension(N):","    return N * 3.3 / 4095","",`print(tension(${N}))`])),q:"Quelle tension (en V) ce programme de conversion affiche-t-il ?",type:"num",ans:u,tolR:0.01,unit:"V",expl:`CAN 12 bits (0 à 4 095) de référence 3,3 V : ${N} × 3,3 / 4 095 = ${F(`${s3(u)} V`)}.`}; }
    const N=rnd([600,700,820,900]), K=rnd([4,5,11]), u=N*5/1023*K;
    return {ctx:`La tension de la batterie passe par un pont diviseur qui la divise par ${K} avant le CAN.`,fig:code(pl(["def tension_batterie(N):","    u_can = N * 5 / 1023",`    return u_can * ${K}`,"",`print(tension_batterie(${N}))`])),q:"Quelle tension de batterie (en V) ce programme affiche-t-il ?",type:"num",ans:u,tolR:0.01,unit:"V",
      expl:`u_can = ${N} × 5 / 1 023 = ${nf(N*5/1023,3)} V, puis × ${K} (on annule la division du pont) : ${F(`${s3(u)} V`)}.`}; },
  /* codeur incrémental : distance parcourue */
  ()=>{ const ppr=rnd([100,200,360,500]), D=rnd([0.1,0.16,0.2,0.25]), n=ppr*rnd([2.5,3,4.5,6,8]), d=n/ppr*3.14*D;
    return {ctx:"Un codeur incrémental monté sur l'axe d'une roue délivre un nombre fixe d'impulsions par tour.",fig:code(pl([`IMP_PAR_TOUR = ${ppr}`,`D = ${D}              # diamètre de la roue (m)`,"","def distance(n_imp):","    tours = n_imp / IMP_PAR_TOUR","    return tours * 3.14 * D","",`print(distance(${n}))`])),q:"Quelle distance (en m) ce programme affiche-t-il ?",type:"num",ans:d,tolR:0.01,unit:"m",
      expl:`tours = ${nf(n,0)} / ${ppr} = ${nf(n/ppr,2)} ; un tour fait avancer de π × D = 3,14 × ${nf(D,2)} m. ${F(`d = ${nf(n/ppr,2)} × 3,14 × ${nf(D,2)}`)} = ${F(`${s3(d)} m`)}.`}; },
  /* append et indice négatif */
  ()=>{ const L0=[R(10,15),R(16,20),R(21,25)], x=R(26,34), t=Math.random()<0.5, L1=[...L0,x], a=t?x-L0[0]:L1[L1.length-2];
    return {fig:code(pl([`mesures = [${L0.join(", ")}]`,`mesures.append(${x})`,t?"print(mesures[-1] - mesures[0])":"print(mesures[len(mesures) - 2])"])),q:"Quelle valeur ce programme affiche-t-il après l'ajout de la nouvelle mesure ?",type:"num",ans:a,tolA:0,unit:"",
      expl:`append ajoute ${x} en fin de liste : [${L1.join(", ")}]. ${t?`mesures[-1] est le dernier élément (${x}) : ${x} − ${L0[0]} = ${F(a)}.`:`len(mesures) = 4, donc mesures[2] = ${F(a)}.`}`}; },
  /* compléter range */
  ()=>{ const i1=R(1,3), i2=i1+R(2,4), L0=Array.from({length:8},()=>R(10,40));
    const m=mcx(cd(`range(${i1}, ${i2+1})`),[cd(`range(${i1}, ${i2})`),cd(`range(${i1+1}, ${i2+1})`),cd(`range(${i1-1}, ${i2+1})`),cd(`range(${i1}, ${i2+2})`)]);
    return {fig:code(pl([`mesures = [${L0.join(", ")}]`,"for i in ___:","    print(mesures[i])"])),q:`Par quoi remplacer ___ pour afficher les mesures d'indices ${i1} à ${i2} inclus ?`,type:"ch",...m,
      expl:`range(début, fin) s'arrête avant fin : pour aller jusqu'à ${i2} inclus, il faut ${F(`range(${i1}, ${i2+1})`)}.`}; },
  /* algorigramme avec boucle */
  ()=>{ const t=R(0,3); let o,a,ex;
    if(t===0){ const X0=rnd([1,3,5]), n=R(3,5); a=X0*2**n; o={init:`i ← 0 ; x ← ${X0}`,test:`i < ${n} ?`,b1:"x ← 2 × x",b2:"i ← i + 1",out:"Afficher x"}; ex=`La boucle tourne ${n} fois (i = 0 à ${n-1}) : x est doublé ${n} fois, ${X0} × 2^${n} = ${F(a)}.`; }
    else if(t===1){ const X0=rnd([2,5,10]), K=rnd([3,4,6]), n=R(3,6); a=X0+n*K; o={init:`i ← 0 ; x ← ${X0}`,test:`i < ${n} ?`,b1:`x ← x + ${K}`,b2:"i ← i + 1",out:"Afficher x"}; ex=`${n} passages (i = 0 à ${n-1}) : x = ${X0} + ${n} × ${K} = ${F(a)}.`; }
    else if(t===2){ const K=rnd([15,20,25]), n=R(3,5), X0=n*K+rnd([10,20,30]); a=X0-n*K; o={init:`i ← 0 ; x ← ${X0}`,test:`i < ${n} ?`,b1:`x ← x − ${K}`,b2:"i ← i + 1",out:"Afficher x"}; ex=`${n} passages : x = ${X0} − ${n} × ${K} = ${F(a)}.`; }
    else { const K=rnd([3,4,5]), X0=rnd([0,2]), M=X0+K*R(3,6)-R(0,K-1); a=Math.ceil((M-X0)/K); o={init:`i ← 0 ; x ← ${X0}`,test:`x < ${M} ?`,b1:`x ← x + ${K}`,b2:"i ← i + 1",out:"Afficher i"}; const tr=[]; for(let x=X0;x<M;x+=K) tr.push(x); tr.push(X0+a*K); ex=`x prend les valeurs ${tr.join(" → ")} ; la boucle s'arrête dès que x ≥ ${M}. i compte les passages : ${F(a)}.`; }
    return {fig:fx_py_algo(o),q:"Quelle valeur l'algorigramme affiche-t-il en fin d'exécution ?",type:"num",ans:a,tolA:0,unit:"",expl:ex}; },
  /* trouver l'erreur de syntaxe */
  ()=>{ const S=R(25,32), k=R(1,5);
    const ok=["T = lire_temperature()",`if T > ${S}:`,"    ventilateur(1)","else:","    ventilateur(0)"];
    const bad=["T = lire_temperature(",`if T = ${S}:`,"ventilateur(1)","else","    ventilateur(0"];
    const why=["la parenthèse ouverte n'est jamais fermée",`« = » est une affectation : pour comparer il faut « == » (ou ici « > »)`,"l'instruction du if doit être indentée (décalée de 4 espaces)","il manque les deux-points « : » après else","la parenthèse ouverte n'est jamais fermée"];
    const lines=ok.map((l,i)=>i===k-1?bad[i]:l), w=Math.max(...lines.map(l=>l.length))+3;
    return {fig:code(lines.map((l,i)=>l.padEnd(w," ")+`# ligne ${i+1}`).join("\n")),q:"Quelle ligne de ce programme contient une erreur de syntaxe ?",type:"ch",ch:["Ligne 1","Ligne 2","Ligne 3","Ligne 4","Ligne 5"],ok:k-1,
      expl:`Ligne ${k} : ${why[k-1]}. Correction : ${cd(ok[k-1].trim())}.`}; },
  /* indice du maximum */
  ()=>{ const L0=shuffle([R(3,8),R(9,14),R(15,20),R(21,26),R(27,33),R(34,40)]), im=L0.indexOf(Math.max(...L0));
    return {fig:code(pl([`vitesses = [${L0.join(", ")}]`,"imax = 0","for i in range(len(vitesses)):","    if vitesses[i] > vitesses[imax]:","        imax = i","print(imax)"])),q:"Quel indice imax ce programme affiche-t-il ?",type:"num",ans:im,tolA:0,unit:"",
      expl:`Le programme retient la position de la plus grande vitesse (${Math.max(...L0)}). Elle est en ${im+1}${im?"e":"re"} position, donc à l'indice ${F(im)} (on compte à partir de 0).`}; },
  /* condition combinée */
  ()=>{ const p=R(0,1), f=R(0,1), ar=Math.random()<0.4, r=(p===1||f===1)&&!ar;
    return {fig:code(pl([`porte = ${p}`,`fenetre = ${f}`,`arret = ${ar?"True":"False"}`,"alarme = (porte == 1 or fenetre == 1) and not arret","print(alarme)"])),q:"Quelle valeur la variable alarme prend-elle (valeur affichée) ?",type:"ch",ch:["True","False"],ok:r?0:1,
      expl:`(porte == 1 or fenetre == 1) vaut ${p===1||f===1?"True":"False"} ; not arret vaut ${ar?"False":"True"}. « and » des deux : ${F(r?"True":"False")}.`}; },
  /* lecture d'une machine à états */
  ()=>{ const names=["Fermé","Ouverture","Ouvert","Fermeture"], ev=["appui","fin ouv.","après 30 s","fin ferm.","obstacle"];
    const tr={"0|appui":1,"1|fin ouv.":2,"2|après 30 s":3,"3|fin ferm.":0,"3|obstacle":1};
    const [seq,fin,steps]=retry(()=>{ const seq=Array.from({length:R(4,6)},()=>rnd(ev)); let e=0, ign=0; const st=[]; seq.forEach(x=>{ const n=tr[`${e}|${x}`]; if(n==null){ ign++; st.push(`« ${x} » ignoré`); } else { st.push(`${e} → ${n}`); e=n; } }); return [seq,e,st,ign]; },([s,,, ign])=>ign>=1&&s.length-ign>=2);
    return {fig:fx_py_etats({names,ev}),q:`Le portail est dans l'état 0. Il reçoit, dans l'ordre : ${seq.map(x=>`« ${x} »`).join(", ")}. Dans quel état se trouve-t-il ensuite ?`,type:"ch",ch:names.map((n,i)=>`${i} : ${n}`),ok:fin,
      expl:`${steps.join(" ; ")}. Un événement sans transition depuis l'état courant est ignoré. État final : ${F(`${fin} : ${names[fin]}`)}.`}; }
 ],
 /* ---------- niveau 3 ---------- */
 3:[
  /* ordre des seuils */
  ()=>{ const m=mc("N30 dans le premier test, N50 dans le second",["N50 dans le premier test, N30 dans le second","N30 dans les deux tests","N50 dans les deux tests"]);
    return {fig:code(pl(["# N30 < N50 : valeurs du CAN à 30 % et 50 % de charge","Ncan = can.read()","if Ncan <= ___:",'    afficher("Charge inférieure à 30 %")',"elif Ncan <= ___:",'    afficher("Charge inférieure à 50 %")',"else:",'    afficher("Batterie suffisamment chargée")'])),q:"Quels seuils faut-il écrire dans les deux trous de ce programme ?",type:"ch",...m,
      expl:"On teste d'abord le seuil le plus bas. Si on testait N50 en premier, une batterie à 20 % afficherait « inférieure à 50 % » et le message des 30 % ne serait jamais atteint."}; },
  /* codeur incrémental : sens de comptage */
  ()=>{ const dec0=Math.random()<0.5;
    const good=dec0?"<code>if B == 0: N = N - 1</code> sinon <code>N = N + 1</code>":"<code>if B == 0: N = N + 1</code> sinon <code>N = N - 1</code>";
    const other=dec0?"<code>if B == 0: N = N + 1</code> sinon <code>N = N - 1</code>":"<code>if B == 0: N = N - 1</code> sinon <code>N = N + 1</code>";
    const m=mc(good,[other,"<code>N = N + B</code>","<code>if B == 1: N = N + 1</code> (rien sinon)"]);
    return {fig:f2_py_codeur(),ctx:`Codeur incrémental : à chaque front montant de la voie A, on lit la voie B. B = 0 : sens horaire, il faut ${dec0?"décompter":"compter"}. B = 1 : sens anti-horaire, il faut ${dec0?"compter":"décompter"}.`,q:"Quel code réalise ce comptage de position ?",type:"ch",...m,
      expl:`B = 0 (sens horaire) : N ${dec0?"diminue (N − 1)":"augmente (N + 1)"} ; sinon N ${dec0?"augmente":"diminue"}. « N = N + B » ne décompte jamais ; « rien sinon » perd les impulsions d'un sens.`}; },
  /* moyenne glissante */
  ()=>{ const K=rnd([3,4]), L0=Array.from({length:R(6,7)},()=>R(10,30)), last=L0.slice(-K), m=last.reduce((a,b)=>a+b,0)/K;
    return [{fig:code(pl([`mesures = [${L0.join(", ")}]`,"fenetre = []","for m in mesures:","    fenetre.append(m)",`    if len(fenetre) > ${K}:`,"        fenetre.pop(0)      # retire la plus ancienne","moyenne = sum(fenetre) / len(fenetre)","print(moyenne)"])),q:"Quelle moyenne glissante ce programme affiche-t-il ?",type:"num",ans:m,tolR:0.01,unit:"",
        expl:`La fenêtre garde les ${K} dernières mesures : [${last.join(", ")}]. Moyenne = (${last.join(" + ")}) / ${K} = ${last.reduce((a,b)=>a+b,0)} / ${K} = ${F(s3(m))}.`},
      {q:"Quel est l'intérêt de cette moyenne glissante sur une mesure de capteur ?",type:"ch",...mc("Lisser les variations rapides (bruit) de la mesure",["Rendre la mesure plus rapide à obtenir","Augmenter la résolution du convertisseur","Supprimer le décalage (offset) du capteur"]),
        expl:"Moyenner les dernières valeurs atténue les fluctuations aléatoires ; en contrepartie, la valeur filtrée réagit avec un léger retard."}]; },
  /* machine à états en Python */
  ()=>{ const ev=["bp","batterie_faible","base","charge_ok"];
    const step=(e,x)=>e===0&&x==="bp"?1:e===1&&x==="bp"?0:e===1&&x==="batterie_faible"?2:e===2&&x==="base"?3:e===3&&x==="charge_ok"?0:e;
    const seq=retry(()=>Array.from({length:R(5,7)},()=>rnd(ev)),s=>{ let e=0,ch=0; s.forEach(x=>{ const n=step(e,x); if(n!==e) ch++; e=n; }); return ch>=2; });
    let e=0; const tr=[0]; seq.forEach(x=>{ e=step(e,x); tr.push(e); });
    return {fig:code(pl(["etat = 0      # 0 : veille, 1 : nettoyage, 2 : retour à la base, 3 : charge",`evenements = [${seq.map(x=>`"${x}"`).join(", ")}]`,"for e in evenements:",'    if etat == 0 and e == "bp":',"        etat = 1",'    elif etat == 1 and e == "bp":',"        etat = 0",'    elif etat == 1 and e == "batterie_faible":',"        etat = 2",'    elif etat == 2 and e == "base":',"        etat = 3",'    elif etat == 3 and e == "charge_ok":',"        etat = 0","print(etat)"])),
      ctx:"Machine à états d'un robot aspirateur.",q:"Dans quel état (valeur de etat affichée) le robot se trouve-t-il à la fin ?",type:"num",ans:e,tolA:0,unit:"",
      expl:`États successifs : ${tr.join(" → ")}. Un seul test est exécuté par événement (elif) ; un événement sans transition laisse l'état inchangé. État final : ${F(e)}.`}; },
  /* seuil du CAN pour le mode dégradé */
  ()=>{ const [Um,K]=retry(()=>[rnd([10.5,18,20,36]),rnd([3,4,5,6,8,10,11])],([Um,K])=>{ const u=1.15*Um/K; return u>=2.2&&u<=4.6; });
    const Us=1.15*Um, uc=Us/K, N=uc*1023/5;
    return {ctx:`Mode dégradé si U_BAT &lt; Us = 1,15 × Umin, avec Umin = ${nf(Um,1)} V. Pont diviseur : U_CAN = U_BAT / ${K}. CAN 10 bits, 5 V : ${F("N = U_CAN × 1 023 / 5")}.`,fig:code(pl([`# Us = 1,15 × Umin ; Umin = ${nf(Um,1)} V`,`# U_CAN = U_BAT / ${K}`,"# CAN : 10 bits, 5 V","N = can.read()","if N < ___:","    mode_degrade()"])),q:"Quelle valeur entière faut-il écrire dans le trou ?",type:"num",ans:N,tolA:1,unit:"",
      expl:`Us = 1,15 × ${nf(Um,1)} = ${nf(Us,3)} V ; U_CAN = ${nf(Us,3)} / ${K} = ${nf(uc,3)} V ; N = ${nf(uc,3)} × 1 023 / 5 = ${F(s3(N))} (on écrit ${Math.round(N)}).`}; },
  /* rampe de décélération */
  ()=>{ const A=rnd([2000,2600,3000]), dv=retry(()=>rnd([10,15,20,25,30,40]),d=>far(100*d,A)), V0=dv*R(40,120), n=V0/dv, dec=dv/0.01, ok=dec<=A;
    const src=pl([`v = ${V0}          # vitesse de rotation (tr/min)`,"while v > 0:",`    v = v - ${dv}`,"    attendre(0.01)   # pause de 10 ms","arreter_moteur()"]);
    return [{fig:code(src),q:"Combien de passages dans la boucle while ce programme de freinage effectue-t-il ?",type:"num",ans:n,tolA:0,unit:"",expl:`v passe de ${nf(V0,0)} à 0 par pas de ${dv} : ${nf(V0,0)} / ${dv} = ${F(n)} passages.`},
      {fig:code(src),q:"Quelle décélération ce programme impose-t-il, en tr/min par seconde ?",type:"num",ans:dec,tolR:0.02,unit:"tr/min/s",expl:`La vitesse baisse de ${dv} tr/min toutes les 0,01 s : ${F(`${dv} / 0,01 = ${s3(dec)} tr/min par s`)}.`},
      {ctx:`Exigence : « La décélération ne doit pas dépasser ${nf(A,0)} tr/min par seconde ».`,q:"L'exigence est-elle respectée ?",type:"ch",ch:OUI,ok:ok?0:1,
        expl:`${s3(dec)} ${ok?"≤":">"} ${nf(A,0)} : ${ok?"respectée.":`non respectée : il faut un pas de ${nf(A*0.01,0)} tr/min au plus.`}`}]; },
  /* réglage avec bornes */
  ()=>{ const [FMIN,FMAX,PAS]=rnd([[10,30,2],[12,40,4],[5,25,5]]);
    const [f0,seq,f,blk]=retry(()=>{ const nearMax=Math.random()<0.5, f0=nearMax?FMAX-PAS*R(0,2):FMIN+PAS*R(0,2); const seq=Array.from({length:R(6,8)},()=>Math.random()<(nearMax?0.7:0.3)?"+":"-"); let f=f0,blk=0; seq.forEach(b=>{ if(b==="+"){ if(f+PAS<=FMAX) f+=PAS; else blk++; } else { if(f-PAS>=FMIN) f-=PAS; else blk++; } }); return [f0,seq,f,blk]; },([,,,b])=>b>=1);
    return {ctx:"Réglage d'une consigne par deux boutons + et −, avec des bornes.",fig:code(pl([`f = ${f0}`,`FMIN = ${FMIN}`,`FMAX = ${FMAX}`,`PAS = ${PAS}`,`appuis = [${seq.map(x=>`"${x}"`).join(", ")}]`,"for b in appuis:",'    if b == "+" and f + PAS <= FMAX:',"        f = f + PAS",'    elif b == "-" and f - PAS >= FMIN:',"        f = f - PAS","print(f)"])),q:"Quelle valeur de f ce programme affiche-t-il après la série d'appuis ?",type:"num",ans:f,tolA:0,unit:"",
      expl:`On part de ${f0}. Chaque « + » ajoute ${PAS} sauf si on dépasserait ${FMAX}, chaque « − » retire ${PAS} sauf si on passerait sous ${FMIN}. ${blk} appui${blk>1?"s sont ignorés":" est ignoré"} en butée. Valeur finale : ${F(f)}.`}; },
  /* compteur de doses avec pré-alerte */
  ()=>{ const D0=R(5,9), S=rnd([2,3]), n=R(Math.max(1,D0-S-1),D0); let c=0; for(let i=1;i<=n;i++){ const d=D0-i; if(d!==0&&d<=S) c++; }
    const last=n===D0?0:D0-n<=S?1:2, M=["Alerte : bouteille vide","Pré-alerte","Aucun message"];
    const src=pl([`doses = ${D0}`,`for i in range(${n}):          # ${n} verres servis`,"    doses = doses - 1","    if doses == 0:",'        print("Alerte : bouteille vide")',`    elif doses <= ${S}:`,'        print("Pré-alerte")']);
    return [{fig:code(src),q:"Combien de fois « Pré-alerte » est-il affiché ?",type:"num",ans:c,tolA:0,unit:"",expl:`doses prend les valeurs ${Array.from({length:n},(_,i)=>D0-i-1).join(", ")}. « Pré-alerte » s'affiche pour les valeurs de 1 à ${S} : ${F(c)} fois.`},
      {fig:code(src),q:"Quel est le dernier message affiché ?",type:"ch",ch:M,ok:last,expl:`Après ${n} verres, doses = ${D0-n}. ${last===0?"Le dernier passage donne doses == 0 : alerte.":last===1?`${D0-n} ≤ ${S} : pré-alerte.`:"Aucun passage n'a atteint le seuil : rien n'est affiché."}`}]; },
  /* erreur de bornes dans une moyenne */
  ()=>{ const L0=Array.from({length:R(4,5)},()=>R(10,30)), n=L0.length, wrong=L0.slice(1).reduce((a,b)=>a+b,0)/n, good=L0.reduce((a,b)=>a+b,0)/n;
    const src=pl(["def moyenne(L):","    s = 0","    for i in range(1, len(L)):","        s = s + L[i]","    return s / len(L)","",`print(moyenne([${L0.join(", ")}]))`]);
    return [{fig:code(src),q:"Quelle valeur la fonction moyenne() renvoie-t-elle ici (valeur affichée) ?",type:"num",ans:wrong,tolR:0.01,unit:"",expl:`range(1, ${n}) donne i = 1 à ${n-1} : s = ${L0.slice(1).join(" + ")} = ${L0.slice(1).reduce((a,b)=>a+b,0)}, divisé par ${n} : ${F(s3(wrong))}.`},
      {fig:code(src),q:`La vraie moyenne vaut ${s3(good)}. D'où vient l'erreur ?`,type:"ch",...mc("La boucle commence à l'indice 1 : la première mesure L[0] est oubliée",["Il faut diviser par len(L) − 1","s doit être initialisé à 1","return est mal placé, il faut le mettre dans la boucle"]),
        expl:`Il faut ${cd("for i in range(len(L)):")} (ou range(0, len(L))) pour parcourir les indices 0 à ${n-1}.`}]; },
  /* découpage d'une trame GPS */
  ()=>{ const hx="0123456789ABCDEF", c=[ "$GPGGA",`${R(10,23)}${R(10,59)}${R(10,59)}`,`${R(43,48)}${R(10,59)}.${R(100,999)}`,"N",`00${R(1,9)}${R(10,59)}.${R(100,999)}`,"E","1",`0${R(5,9)}`,`${R(0,1)}.${R(5,9)}`,`${R(20,900)}.${R(1,9)}`,"M","46.9","M","",`*${rnd(hx.split(""))}${rnd(hx.split(""))}`];
    const k=rnd([1,2,4,7,9]), tr=c.join(","), F2={2:"la latitude",4:"la longitude",7:"le nombre de satellites",9:"l'altitude"}, k2=rnd(Object.keys(F2).map(Number).filter(x=>x!==k));
    const m=mcx(c[k],[c[k+1],c[k-1],c[k+2]].filter(x=>x!==""));
    const fg=code(pl([`trame = "${tr}"`,'champs = trame.split(",")',`print(champs[${k}])`]));
    return [{fig:fg,q:"Quel champ de la trame GPS ce programme affiche-t-il ?",type:"ch",...m,expl:`split(",") découpe la trame à chaque virgule ; champs[0] = "$GPGGA", champs[1] = "${c[1]}", … donc champs[${k}] = ${F(c[k])}.`},
      {fig:fg,q:`Quel indice faut-il écrire dans champs[___] pour récupérer ${F2[k2]} (${c[k2]}) ?`,type:"num",ans:k2,tolA:0,unit:"",expl:`En comptant les champs à partir de 0 ($GPGGA = 0), « ${c[k2]} » est le champ ${F(k2)}.`}]; },
  /* initialisation piège du minimum / maximum */
  ()=>{ const mn=Math.random()<0.5, L0=mn?Array.from({length:5},()=>R(3,18)):Array.from({length:5},()=>-R(15,24)), v=mn?"tmin":"tmax";
    const src=pl([`temperatures = [${L0.join(", ")}]`,`${v} = 0`,"for t in temperatures:",`    if t ${mn?"<":">"} ${v}:`,`        ${v} = t`,`print(${v})`]);
    return [{ctx:mn?"Relevé de températures dans une serre.":"Relevé de températures dans un congélateur.",fig:code(src),q:`Quelle température ${mn?"minimale":"maximale"} ce programme affiche-t-il ?`,type:"num",ans:0,tolA:0,unit:"",
        expl:`Aucune mesure n'est ${mn?"inférieure":"supérieure"} à 0 : le test n'est jamais vrai et ${v} garde sa valeur initiale, ${F(0)}. Or la vraie valeur est ${mn?Math.min(...L0):Math.max(...L0)}.`},
      {q:"Quelle correction rend ce programme juste quelles que soient les mesures ?",type:"ch",...mc(`Initialiser ${v} avec la première mesure : ${v} = temperatures[0]`,[`Remplacer « t ${mn?"<":">"} ${v} » par « t ${mn?">":"<"} ${v} »`,`Placer print(${v}) dans la boucle`,"Remplacer la boucle for par une boucle while"]),
        expl:`On initialise avec une valeur de la liste (${cd(`${v} = temperatures[0]`)}) : le résultat est alors toujours une des mesures.`}]; },
  /* compléter le test d'un algorigramme */
  ()=>{ const Um=rnd([10.5,18,20,36]), Us=1.15*Um;
    const m=mcx(`Ubat inférieure à ${nf(Us,2)} V ?`,[`Ubat supérieure à ${nf(Us,2)} V ?`,`Ubat inférieure à ${nf(Um,2)} V ?`,`Ubat inférieure à ${nf(Um/1.15,2)} V ?`]);
    return {ctx:`Le mode dégradé doit s'activer dès que Ubat devient inférieure au seuil Us = 1,15 × Umin, avec Umin = ${nf(Um,1)} V.`,fig:fN(sAlgo({lire:"Lire Ubat",test:"?",oui:"Mode dégradé",non:"Mode normal"}),[`Umin = ${nf(Um,1)} V`,`Us = 1,15 × Umin`]),q:"Quelle condition faut-il écrire dans le losange ?",type:"ch",...m,
      expl:`Us = 1,15 × ${nf(Um,1)} = ${nf(Us,2)} V. La branche « oui » active le mode dégradé : la condition est ${F(`Ubat &lt; ${nf(Us,2)} V`)}. Pièges : utiliser Umin au lieu de Us, ou diviser par 1,15 au lieu de multiplier.`}; }
 ]
};
})();
