/* SI Papara — réservoir de questions « info-codage » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* Réservoir de questions : « Codage de l'information » (info-codage).
   Binaire, hexadécimal, entiers signés (complément à deux), octets de poids fort / faible, ASCII,
   trames d'octets, masques ET / OU, parité, dépassement de capacité, tailles mémoire et débits.
   Tout est enfermé dans une fonction : seule l'entrée POOLS["info-codage"] est ajoutée à l'espace global. */
(function(){
"use strict";

/* ===================== outils communs ===================== */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
/* valeur arrondie à 3 chiffres significatifs, écrite comme la page l'affiche */
const s3=x=>{ const v=Number.isInteger(x)?x:Math.abs(x)>=100?Math.round(x):Number(x.toPrecision(3)); return v.toLocaleString("fr-FR",{maximumFractionDigits:4}); };
const ns=s=>String(s).replace(/\s/g,"");
/* vrai si l'écriture exacte contient déjà l'arrondi affiché par la page */
const ok3=x=>ns(nf(x,4)).includes(ns(s3(x)));
const nm=(x,d)=>nf(x,d).replace(/-/g,"−");
const far=(a,b,p=0.035)=>Math.abs(a-b)/Math.abs(b)>=p;
/* tolérance d'arrondi à 3 chiffres significatifs appliquée par la page */
const tolP=x=>0.5*10**(Math.floor(Math.log10(Math.abs(x)))-2)*1.001;
function retry(f,ok,max=2000){ for(let i=0;i<max;i++){ const v=f(); if(ok(v)) return v; } throw new Error("tirage impossible"); }
/* choix mélangés, distracteurs dédoublonnés */
function mcx(ok,wrong,n=3){ const seen=new Set([String(ok)]), w=[]; for(const x of wrong){ if(x==null) continue; const k=String(x); if(!seen.has(k)){ seen.add(k); w.push(x); } if(w.length>=n) break; } return mc(ok,w); }
const cd=s=>`<code>${esc(s)}</code>`;
const pl=a=>a.join("\n");
const ON=["Oui","Non"];
const lst=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" et "+a[a.length-1];

/* écritures binaire / hexadécimale */
const HEX="0123456789ABCDEF";
const hx=(n,d=2)=>n.toString(16).toUpperCase().padStart(d,"0");
const H=(n,d=2)=>"0x"+hx(n,d);
const bits=(n,b=8)=>n.toString(2).padStart(b,"0");
const grp=(s,sep=" ")=>s.replace(/\B(?=(?:[01]{4})+$)/g,sep);
const B=(n,b=8)=>`(${grp(bits(n,b))})₂`;
const B4=n=>bits(n,4);
const sup=n=>String(n).split("").map(c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]).join("");
const P2=n=>"2"+sup(n);
const pop=n=>{ let c=0; for(;n;n>>>=1) c+=n&1; return c; };
const rev=(n,b=8)=>parseInt(bits(n,b).split("").reverse().join(""),2);
const swp=n=>((n&15)<<4)|(n>>4);
const wts=(n,b=8)=>{ const t=[]; for(let k=b-1;k>=0;k--) if((n>>k)&1) t.push(nf(2**k)); return t; };
const onB=n=>[7,6,5,4,3,2,1,0].filter(k=>(n>>k)&1);
/* plus petit n tel que 2^n ≥ N */
const nbits=N=>{ let n=0; while(2**n<N) n++; return n; };
/* N à au moins 3 % de toute puissance de 2 (pas de conclusion à la limite) */
const farPow=N=>{ for(let k=1;k<40;k++) if(Math.abs(N-2**k)/2**k<0.03) return false; return true; };
const hexDec=h=>{ const d=h.split("").map(c=>parseInt(c,16)), p=d.length; return d.map((x,i)=>{ const e=p-1-i; return e===0?String(x):e===1?`${x} × 16`:`${x} × ${nf(16**e)}`; }).join(" + "); };
const lettres=h=>{ const L=[...new Set(h.split("").filter(c=>/[A-F]/.test(c)))].sort(); return L.length?` (${L.map(c=>`${c} = ${parseInt(c,16)}`).join(", ")})`:""; };
/* ASCII */
const CH=n=>String.fromCharCode(n);
const isAln=n=>(n>=0x30&&n<=0x39)||(n>=0x41&&n<=0x5A)||(n>=0x61&&n<=0x7A);
const rAln=()=>rnd([R(0x30,0x39),R(0x41,0x5A),R(0x61,0x7A)]);
const gu=n=>`« ${esc(CH(n))} »`;
/* jeu de 8 codes pour un extrait de table ASCII : les codes donnés d'abord, complétés au hasard */
function setASCII(codes){ const s=[...new Set(codes)].slice(0,8); while(s.length<8){ const x=rAln(); if(!s.includes(x)) s.push(x); } return s; }
const tabASCII=s=>table(["Caractère","Code ASCII"],s.slice().sort((a,b)=>a-b).map(c=>[gu(c),H(c)]));

/* ===================== figures propres à ce fichier ===================== */
/* registre de 8 bits : o.v = valeur (null : cases « ? »), o.w = poids écrits sous les cases,
   o.names = noms des bits de b7 à b0 (légende sur deux colonnes), o.hi = rangs surlignés */
function fx_cod_reg(o){
  const n=8, w=44, X=(400-n*w)/2, y=26, h=38;
  let s="";
  for(let i=0;i<n;i++){ const k=n-1-i, x=X+i*w, q=o.v==null;
    s+=T(x+w/2,y-9,"b"+k,"v-cap","middle");
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${(o.hi||[]).includes(k)?"v-boxq":"v-box"}"/>`;
    s+=T(x+w/2,y+25,q?"?":String((o.v>>k)&1),q?"v-lab c":"v-lab","middle");
    if(o.w) s+=T(x+w/2,y+h+15,String(2**k),"v-sm","middle"); }
  let yy=y+h+(o.w?34:20);
  s+=T(X,yy,"← poids fort","v-cap")+T(X+n*w,yy,"poids faible →","v-cap","end");
  if(o.names){ o.names.forEach((nm,i)=>{ const col=i<4?0:1, row=i%4; s+=T(col?210:X,yy+22+row*15,esc(`b${7-i} : ${nm}`),"v-sm"); }); yy+=22+3*15; }
  return svg(yy+10,s,o.lab||"Registre de 8 bits");
}
/* trame d'octets : o.b = octets (texte hexadécimal), o.f = champs [{a,z,t,q}] (rangs a à z inclus ; q : champ à exploiter), o.cap = légende */
function fx_cod_trame(o){
  const n=o.b.length, w=Math.min(50,372/n), X=(400-n*w)/2, F0=o.f||[], yb=F0.length?52:14, h=36;
  let s="";
  F0.forEach(f=>{ const xa=X+f.a*w+3, xz=X+(f.z+1)*w-3, cx=(xa+xz)/2, ln=wrapTxt(f.t,Math.max(5,Math.floor((xz-xa+8)/6.2)));
    s+=`<polyline points="${xa.toFixed(1)},${yb-3} ${xa.toFixed(1)},${yb-9} ${xz.toFixed(1)},${yb-9} ${xz.toFixed(1)},${yb-3}" class="v-thin"/>`;
    s+=multi(cx,yb-15-(ln.length-1)*12,ln,f.q?"v-smb":"v-sm","middle",12); });
  o.b.forEach((b,i)=>{ const x=X+i*w, q=F0.some(f=>f.q&&i>=f.a&&i<=f.z);
    s+=`<rect x="${x.toFixed(1)}" y="${yb}" width="${w.toFixed(1)}" height="${h}" class="${q?"v-boxq":"v-box"}"/>`+T(x+w/2,yb+24,esc(b),"v-lab","middle");
    s+=T(x+w/2,yb+h+14,String(i),"v-cap","middle"); });
  const yc=yb+h+33; s+=T(200,yc,esc(o.cap||"Octets en hexadécimal, numérotés dans l'ordre d'émission"),"v-cap","middle");
  return svg(yc+8,s,o.lab||"Trame d'octets");
}
/* chronogramme d'une liaison série : o.d = octet (émis bit de poids faible en premier), o.p = bit de parité (absent si null),
   o.tb = durée d'un bit (texte d'une cote), o.cap = légende */
function fx_cod_uart(o){
  const d=[]; for(let k=0;k<8;k++) d.push((o.d>>k)&1);
  const lv=[0,...d,...(o.p==null?[]:[o.p]),1], lb=["Start",...d.map((_,i)=>String(i+1)),...(o.p==null?[]:["P"]),"Stop"];
  const x0=40, id=16, nS=lv.length, w=(392-x0-2*id)/nS, yH=o.tb?56:40, yL=yH+46, xs=i=>x0+id+i*w;
  let s=T(x0-10,yH+5,"1","v-lab s","end")+T(x0-10,yL+5,"0","v-lab s","end");
  for(let i=0;i<=nS;i++) s+=L(xs(i),yH-12,xs(i),yL+10,"v-dash");
  const pts=[[x0,yH],[xs(0),yH]]; lv.forEach((v,i)=>{ const y=v?yH:yL; pts.push([xs(i),y],[xs(i+1),y]); }); pts.push([xs(nS)+id,yH]);
  s+=`<polyline points="${pts.map(p=>`${p[0].toFixed(1)},${p[1]}`).join(" ")}" class="v-curve"/>`;
  lb.forEach((t,i)=>{ s+=T(xs(i+0.5),yL+28,t,t.length>1?"v-sm":"v-cap","middle"); });
  if(o.tb) s+=cote(xs(1),xs(2),yH-22,o.tb);
  const yc=yL+52; s+=T(200,yc,esc(o.cap||"1 à 8 : bits de données, dans l'ordre d'arrivée"),"v-cap","middle");
  return svg(yc+8,s,"Chronogramme d'une liaison série");
}

/* ===================== figures ajoutées (préfixe f2_cod_) ===================== */
/* texte dont chaque « ? » ressort en orange : ce qu'il faut trouver */
const f2_cod_q=(x,y,t,c="v-cap",a="start")=>T(x,y,esc(t).replace(/\?/g,'<tspan class="v-lab c">?</tspan>'),c,a);
/* flèche d'information (tiretée) */
const f2_cod_fl=(x1,y1,x2,y2)=>L(x1,y1,x2,y2,"v-inf","d");
/* crochet horizontal de x1 à x2, branches de y à y + d */
const f2_cod_br=(x1,x2,y,d=-6)=>`<polyline points="${x1.toFixed(1)},${y} ${x1.toFixed(1)},${y+d} ${x2.toFixed(1)},${y+d} ${x2.toFixed(1)},${y}" class="v-thin"/>`;
/* cote horizontale dont le texte peut contenir un « ? » */
const f2_cod_cote=(x1,x2,y,t)=>`<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+f2_cod_q((x1+x2)/2,y-5,t,"v-cap","middle");
/* rangée de cases de largeur w : v = textes de gauche à droite ; o.q = cases à trouver, o.hi = cases grisées,
   o.top / o.bot = étiquettes au-dessus / au-dessous, o.sm = texte réduit, o.tc = classe du texte */
function f2_cod_row(x,y,w,h,v,o={}){
  let s=""; const q=o.q||[], hi=o.hi||[];
  v.forEach((t,i)=>{ const xx=x+i*w, tt=t==null?"":String(t);
    s+=`<rect x="${xx.toFixed(1)}" y="${y}" width="${w}" height="${h}" class="${q.includes(i)?"v-boxq":hi.includes(i)?"v-block":"v-box"}"/>`;
    if(tt) s+=T(xx+w/2,y+h/2+(o.sm?4.5:5.5),esc(tt),tt==="?"?"v-lab c":(o.tc||(o.sm?"v-lab s":"v-lab")),"middle");
    if(o.top&&o.top[i]!=null) s+=T(xx+w/2,y-7,esc(String(o.top[i])),o.topc||"v-cap","middle");
    if(o.bot&&o.bot[i]!=null) s+=T(xx+w/2,y+h+14,esc(String(o.bot[i])),o.botc||"v-sm","middle"); });
  return s;
}
/* petits dessins des objets de l'énoncé, centrés en (x, y), environ 60 × 50 */
function f2_cod_ic(k,x,y,t){
  let s="";
  switch(k){
  case "puce": s=`<rect x="${x-24}" y="${y-18}" width="48" height="36" rx="3" class="v-body"/>`;
    for(let i=0;i<4;i++){ const yy=y-12+i*8; s+=L(x-30,yy,x-24,yy)+L(x+24,yy,x+30,yy); }
    s+=T(x,y+4,esc(t==null?"µC":t),"v-smb","middle"); break;
  case "capteur": s=L(x-30,y,x-18,y)+`<rect x="${x-18}" y="${y-14}" width="30" height="28" rx="4" class="v-body"/><rect x="${x+12}" y="${y-9}" width="12" height="18" rx="3" class="v-box"/><circle cx="${x+18}" cy="${y}" r="4" class="v-wheel"/>`; break;
  case "thermo": s=`<rect x="${x-6}" y="${y-26}" width="12" height="38" rx="6" class="v-box"/><circle cx="${x}" cy="${y+15}" r="10" class="v-box"/><rect x="${x-2.5}" y="${y-12}" width="5" height="24" class="m-c"/><circle cx="${x}" cy="${y+15}" r="6.5" class="m-c"/>`;
    for(let i=0;i<4;i++) s+=L(x+7,y-20+i*7,x+12,y-20+i*7,"v-thin"); break;
  case "batt": s=`<rect x="${x-26}" y="${y-15}" width="48" height="30" rx="4" class="v-body"/><rect x="${x+22}" y="${y-7}" width="6" height="14" rx="1.5" class="v-box"/>`+T(x+10,y+5.5,"+","v-lab","middle")+T(x-12,y+5.5,"−","v-lab","middle"); break;
  case "moteur": s=`<rect x="${x-26}" y="${y-17}" width="40" height="34" rx="5" class="v-body"/><rect x="${x+14}" y="${y-11}" width="7" height="22" class="v-box"/><line x1="${x+21}" y1="${y}" x2="${x+33}" y2="${y}" class="v-ink" style="stroke-width:4"/>`+L(x-20,y+17,x-24,y+24)+L(x+8,y+17,x+12,y+24)+L(x-28,y+24,x+16,y+24)+T(x-6,y+5.5,"M","v-lab","middle"); break;
  case "codeur": s=`<circle cx="${x}" cy="${y}" r="21" class="v-wheel"/>`;
    for(let i=0;i<16;i++){ const a=i*Math.PI/8; s+=L(x+13*Math.cos(a),y+13*Math.sin(a),x+18*Math.cos(a),y+18*Math.sin(a),"v-thin"); }
    s+=`<circle cx="${x}" cy="${y}" r="5" class="v-box"/>`; break;
  case "ecran": s=`<rect x="${x-30}" y="${y-24}" width="60" height="42" rx="3" class="v-body"/><rect x="${x-25}" y="${y-19}" width="50" height="32" rx="1" class="v-box"/>`+L(x,y+18,x,y+25)+L(x-14,y+25,x+14,y+25); break;
  case "touche": s=`<rect x="${x-20}" y="${y-20}" width="40" height="40" rx="6" class="v-body"/><rect x="${x-15}" y="${y-17}" width="30" height="29" rx="4" class="v-box"/>`+T(x,y+3,esc(t),"v-lab","middle"); break;
  case "carte": s=`<path d="M${x-18} ${y-24} H${x+8} L${x+18} ${y-14} V${y+24} H${x-18} Z" class="v-body"/>`;
    for(let i=0;i<4;i++) s+=`<rect x="${x-13+i*7}" y="${y-19}" width="4" height="9" class="v-box"/>`;
    s+=T(x,y+12,"SD","v-smb","middle"); break;
  case "cam": s=`<circle cx="${x-15}" cy="${y-21}" r="8" class="v-wheel"/><circle cx="${x+3}" cy="${y-21}" r="8" class="v-wheel"/><rect x="${x-28}" y="${y-13}" width="40" height="28" rx="4" class="v-body"/><path d="M${x+12} ${y-4} L${x+28} ${y-12} V${y+14} L${x+12} ${y+6} Z" class="v-box"/>`; break;
  case "robot": s=`<path d="M${x-28} ${y+8} V${y-8} Q${x-28} ${y-12} ${x-24} ${y-12} H${x+10} L${x+30} ${y+8} Z" class="v-body"/>`+L(x+10,y-12,x+10,y+8,"v-thin")+`<circle cx="${x-16}" cy="${y+10}" r="7" class="v-wheel"/><circle cx="${x+2}" cy="${y+10}" r="7" class="v-wheel"/>`+L(x-34,y+17,x+34,y+17,"v-thin"); break;
  case "convoyeur": s=`<rect x="${x-32}" y="${y+4}" width="64" height="14" rx="7" class="v-box"/><circle cx="${x-25}" cy="${y+11}" r="4.5" class="v-wheel"/><circle cx="${x+25}" cy="${y+11}" r="4.5" class="v-wheel"/><rect x="${x-21}" y="${y-10}" width="13" height="14" class="v-block"/><rect x="${x+5}" y="${y-10}" width="13" height="14" class="v-block"/><rect x="${x-8}" y="${y-30}" width="16" height="9" rx="2" class="v-body"/>`+L(x,y-21,x,y-11,"v-dash"); break;
  case "cuve": s=`<path d="M${x-24} ${y+2} q6 -4 12 0 t12 0 t12 0 t12 0 V${y+24} H${x-24} Z" class="v-block"/><polyline points="${x-24},${y-18} ${x-24},${y+24} ${x+24},${y+24} ${x+24},${y-18}" class="v-ink"/><rect x="${x-7}" y="${y-30}" width="14" height="9" rx="2" class="v-body"/>`+L(x,y-21,x,y-2,"v-dash"); break;
  case "four": s=`<rect x="${x-26}" y="${y-22}" width="52" height="44" rx="4" class="v-body"/><rect x="${x-19}" y="${y-12}" width="38" height="27" rx="2" class="v-box"/><path d="M${x-14} ${y+8} l4 -7 l4 7 l4 -7 l4 7 l4 -7 l4 7 l4 -7" class="v-t" style="stroke-width:1.6"/><circle cx="${x-16}" cy="${y-17}" r="2.5" class="v-box"/><circle cx="${x-8}" cy="${y-17}" r="2.5" class="v-box"/>`; break;
  case "fichier": s=`<path d="M${x-17} ${y-24} H${x+7} L${x+17} ${y-14} V${y+24} H${x-17} Z" class="v-box"/><polyline points="${x+7},${y-24} ${x+7},${y-14} ${x+17},${y-14}" class="v-thin"/>`;
    for(let i=0;i<4;i++) s+=L(x-11,y-5+i*7,x+11,y-5+i*7,"v-thin"); break;
  case "api": s=`<rect x="${x-26}" y="${y-20}" width="52" height="40" rx="3" class="v-body"/>`;
    for(let i=0;i<5;i++) s+=`<rect x="${x-21+i*9}" y="${y-15}" width="5" height="5" class="v-box"/>`;
    s+=T(x,y+10,"API","v-smb","middle"); break;
  case "switch": s=`<rect x="${x-34}" y="${y-12}" width="68" height="24" rx="3" class="v-body"/>`;
    for(let i=0;i<5;i++) s+=`<rect x="${x-28+i*12}" y="${y-4}" width="8" height="8" class="v-box"/>`; break;
  case "logger": s=`<rect x="${x-26}" y="${y-20}" width="52" height="40" rx="5" class="v-body"/><rect x="${x-20}" y="${y-14}" width="40" height="17" rx="2" class="v-box"/><polyline points="${x-16},${y-4} ${x-9},${y-10} ${x-2},${y-6} ${x+5},${y-11} ${x+12},${y-7} ${x+16},${y-9}" class="v-thin"/><rect x="${x-12}" y="${y+9}" width="24" height="4" class="v-box"/>`; break;
  case "eleve": s=`<path d="M${x-24} ${y+26} Q${x-24} ${y-4} ${x} ${y-4} Q${x+24} ${y-4} ${x+24} ${y+26} Z" class="v-body"/><circle cx="${x}" cy="${y-18}" r="12" class="v-box"/>`; break;
  }
  return s;
}
/* bulle de parole dont la pointe, partie du bas de la bulle, va vers (tx, ty) */
function f2_cod_bulle(x,y,w,h,lines,tx,ty){
  const r=9, m=y+h/2;
  return `<path d="M${x+r} ${y} H${x+w-r} Q${x+w} ${y} ${x+w} ${y+r} V${y+h-r} Q${x+w} ${y+h} ${x+w-r} ${y+h} H${x+34} L${tx} ${ty} L${x+16} ${y+h} H${x+r} Q${x} ${y+h} ${x} ${y+h-r} V${y+r} Q${x} ${y} ${x+r} ${y} Z" class="v-box"/>`+multi(x+w/2,m-(lines.length-1)*7+4,lines,"v-cap","middle",14);
}

/* ---- niveau 1 ---- */
/* valeur décimale à ranger dans un registre de 8 bits : cases à trouver, rang et poids sous chaque case */
function f2_cod_versReg(o){
  const w=44, X=24, y=118;
  let s=f2_cod_ic(o.ic,54,50)+multi(54,94,wrapTxt(o.lab,16),"v-cap","middle",13);
  s+=f2_cod_fl(92,50,140,50)+T(192,22,"valeur décimale","v-cap","middle")+`<rect x="144" y="32" width="96" height="36" rx="4" class="v-box"/>`+T(192,56,nf(o.v),"v-lab","middle");
  s+=f2_cod_fl(192,70,192,112)+multi(256,46,["à écrire en binaire","dans le registre"],"v-cap","start",14);
  s+=f2_cod_row(X,y,w,38,Array(8).fill("?"));
  for(let i=0;i<8;i++){ const k=7-i; s+=T(X+i*w+w/2,y+54,"b"+k,"v-cap","middle")+T(X+i*w+w/2,y+69,nf(2**k),"v-sm","middle"); }
  s+=T(200,y+92,"sous chaque case : le rang du bit, puis son poids","v-cap","middle");
  return svg(y+102,s,"Valeur décimale à écrire dans un registre de 8 bits");
}
/* nombre hexadécimal en cases, avec le poids de chaque rang */
function f2_cod_hexDec(o){
  const d=o.h.split(""), n=d.length, w=52, X=172;
  let s=f2_cod_ic(o.ic,54,56)+multi(54,98,wrapTxt(o.lab,16),"v-cap","middle",13);
  s+=f2_cod_fl(92,56,138,56)+T(X-6,62,"0x","v-lab","end")+f2_cod_row(X,36,w,40,d);
  d.forEach((_,i)=>{ const e=n-1-i, xc=X+i*w+w/2; s+=T(xc,96,"16"+sup(e),"v-cap","middle")+T(xc,111,nf(16**e),"v-sm","middle"); });
  s+=T(X-10,96,"poids","v-cap","end")+f2_cod_q(X+n*w/2,146,"en décimal : ?","v-lab s","middle");
  return svg(160,s,"Nombre hexadécimal à convertir en décimal");
}
/* octet découpé en deux quartets ; o.b2h : du binaire vers l'hexadécimal, sinon l'inverse */
function f2_cod_quart(o){
  const w=40, yb=118, hb=36, X=[30,210];
  let s=T(74,58,"0x","v-lab","end");
  [o.v>>4,o.v&15].forEach((d,j)=>{ const x0=X[j], xc=x0+2*w;
    s+=`<rect x="${xc-30}" y="32" width="60" height="40" rx="3" class="${o.b2h?"v-boxq":"v-box"}"/>`+T(xc,58,o.b2h?"?":HEX[d],o.b2h?"v-lab c":"v-lab","middle");
    s+=L(xc,72,xc,yb-10,"v-thin")+f2_cod_br(x0+3,x0+4*w-3,yb-4);
    s+=f2_cod_row(x0,yb,w,hb,o.b2h?B4(d).split(""):["?","?","?","?"]);
    [8,4,2,1].forEach((p,i)=>{ s+=T(x0+i*w+w/2,yb+hb+15,String(p),"v-sm","middle"); }); });
  s+=T(200,yb+hb+38,"1 chiffre hexadécimal ↔ 4 bits (un quartet)","v-cap","middle");
  return svg(yb+hb+48,s,o.b2h?"Octet en binaire à écrire en hexadécimal":"Octet en hexadécimal à écrire en binaire");
}
/* liste des codes d'un mot binaire : o.rows = [code, valeur] ou "⋮" ; o.sg = nombre de lignes du haut ≥ 0 (entiers signés) */
function f2_cod_liste(o){
  const xc=212, xa=304, xv=340, y0=56, dy=22, lb=wrapTxt(o.lab,16);
  let s=f2_cod_ic(o.ic,52,72,o.it)+multi(52,114,lb,"v-cap","middle",13);
  s+=T(xc,26,o.head[0],"v-cap","middle")+T(xv,26,o.head[1],"v-cap","middle")+L(140,34,388,34,"v-grid");
  o.rows.forEach((r,i)=>{ const y=y0+i*dy;
    if(r==="⋮"){ s+=T(xc,y,"⋮","v-lab s","middle")+T(xv,y,"⋮","v-lab s","middle"); return; }
    s+=T(xc,y,esc(r[0]),"v-lab s","middle")+T(xa,y,"→","v-cap","middle")+T(xv,y,esc(r[1]),r[1]==="?"?"v-lab c":"v-lab s","middle"); });
  let yy=y0+(o.rows.length-1)*dy;
  if(o.sg){ const ya=y0-13, yb=y0+(o.sg-1)*dy+5, yc=y0+o.sg*dy-13, yd=yy+5;
    s+=`<polyline points="360,${ya} 366,${ya} 366,${yb} 360,${yb}" class="v-thin"/>`+T(370,(ya+yb)/2+4,"≥ 0","v-cap");
    s+=`<polyline points="360,${yc} 366,${yc} 366,${yd} 360,${yd}" class="v-thin"/>`+T(370,(yc+yd)/2+4,"&lt; 0","v-cap"); }
  if(o.note){ yy+=30; s+=f2_cod_q(xc+30,yy,o.note,"v-cap","middle"); }
  return svg(Math.max(yy+14,114+lb.length*13),s,"Liste des codes d'un mot binaire");
}
/* mot de 16 bits écrit en hexadécimal, à découper en deux octets */
function f2_cod_mot16(o){
  const X=160, w=56, xm=X+2*w;
  let s=f2_cod_ic(o.ic,52,54,o.it)+multi(52,96,wrapTxt(o.lab,16),"v-cap","middle",13);
  s+=T(xm,22,"mot de 16 bits","v-cap","middle")+T(X-6,58,"0x","v-lab","end")+f2_cod_row(X,32,w,40,o.d);
  ["b15…b12","b11…b8","b7…b4","b3…b0"].forEach((t,i)=>{ s+=T(X+i*w+w/2,88,t,"v-sm","middle"); });
  s+=L(xm,26,xm,98,"v-dash");
  [["octet de poids fort : 0x?",112],["octet de poids faible : 0x?",146]].forEach(([t,y])=>{ s+=`<rect x="${xm-100}" y="${y}" width="200" height="26" rx="4" class="v-box"/>`+f2_cod_q(xm,y+18,t,"v-cap","middle"); });
  return svg(184,s,"Mot de 16 bits à découper en deux octets");
}
/* octet transmis : o.kb = depuis une touche du clavier (code cherché), sinon vers un terminal (caractère cherché) */
function f2_cod_ascii(o){
  let s=L(92,66,306,66,"v-inf","d")+`<rect x="150" y="50" width="100" height="32" rx="4" class="v-box"/>`+T(200,40,"octet transmis","v-cap","middle");
  if(o.kb) s+=f2_cod_ic("touche",56,66,CH(o.c))+T(56,106,"touche du clavier","v-cap","middle")+f2_cod_ic("puce",344,66)+T(344,106,"microcontrôleur","v-cap","middle")+f2_cod_q(200,71,"code : ?","v-lab s","middle");
  else s+=f2_cod_ic("puce",56,66)+T(56,106,"microcontrôleur","v-cap","middle")+f2_cod_ic("ecran",344,66)+T(344,72,"?","v-q","middle")+T(344,106,"terminal","v-cap","middle")+T(200,72,H(o.c),"v-lab","middle");
  s+=T(200,134,"un caractère = un octet : son code ASCII","v-cap","middle");
  return svg(150,s,o.kb?"Caractère tapé au clavier et envoyé sous forme d'un octet":"Octet reçu par un terminal");
}
/* contenu d'une mémoire, case par case : o.cells = [{t, s, q}] ("…" pour sauter des cases) */
function f2_cod_mem(o){
  let s=`<rect x="20" y="34" width="360" height="98" rx="6" class="v-body"/>`;
  for(let x=40;x<=360;x+=20) s+=L(x,26,x,34)+L(x,132,x,140);
  s+=T(34,54,esc(o.title),"v-smb");
  const n=o.cells.length, w=Math.min(66,330/n), X=200-n*w/2;
  o.cells.forEach((c,i)=>{ const x=X+i*w;
    s+=`<rect x="${x.toFixed(1)}" y="64" width="${w.toFixed(1)}" height="54" class="${c.q?"v-boxq":"v-box"}"/>`;
    if(c.t==="…") s+=T(x+w/2,96,"…","v-lab","middle");
    else s+=f2_cod_q(x+w/2,c.s?88:96,c.t,"v-lab s","middle")+(c.s?T(x+w/2,106,esc(c.s),"v-ster","middle"):""); });
  s+=f2_cod_br(X,X+n*w,146,6)+f2_cod_q(200,170,o.note,"v-cap","middle");
  return svg(182,s,o.lab||"Contenu d'une mémoire");
}
/* liaison entre deux appareils : o.A, o.B = [dessin, nom], o.top (débit), o.pk (paquet), o.cote (durée) */
function f2_cod_lien(o){
  const bt="10110011010", w=14, X=200-bt.length*w/2;
  let s=f2_cod_ic(o.A[0],54,70)+multi(54,110,wrapTxt(o.A[1],16),"v-cap","middle",13)+f2_cod_ic(o.B[0],346,70)+multi(346,110,wrapTxt(o.B[1],16),"v-cap","middle",13);
  s+=L(90,70,308,70,"v-inf","d");
  bt.split("").forEach((b,i)=>{ s+=`<rect x="${X+i*w}" y="61" width="${w}" height="18" class="v-box"/>`+T(X+i*w+w/2,74,b,"v-sm","middle"); });
  s+=f2_cod_q(200,24,o.top,"v-lab s","middle")+T(200,48,esc(o.pk),"v-cap","middle")+f2_cod_cote(X,X+bt.length*w,112,o.cote);
  return svg(150,s,"Liaison série entre deux appareils");
}
/* donnée et bit de parité : o.p = bit de parité (null : à trouver), o.rx = contrôle à la réception */
function f2_cod_par(o){
  const n=o.n, w=34, X=Math.round(200-((n+1)*w+12)/2), xp=X+n*w+12, v=[];
  for(let k=n-1;k>=0;k--) v.push(String((o.d>>k)&1));
  let s=T(200,20,`parité ${o.pair?"paire":"impaire"}`,"v-lab s","middle");
  s+=f2_cod_row(X,50,w,36,v,{top:v.map((_,i)=>"b"+(n-1-i))})+f2_cod_row(xp,50,w,36,[o.p==null?"?":String(o.p)],{top:["P"],q:o.p==null?[0]:[]});
  s+=f2_cod_br(X+2,X+n*w-2,92,6)+T(X+n*w/2,112,`donnée (${n} bits)`,"v-cap","middle")+T(xp+w/2,112,"parité","v-cap","middle");
  s+=f2_cod_ic("puce",50,152)+T(50,188,"émetteur","v-cap","middle")+f2_cod_ic("puce",350,152)+T(350,188,"récepteur","v-cap","middle");
  s+=L(86,152,314,152,"v-inf","d")+f2_cod_q(200,144,o.rx?"le récepteur contrôle : erreur ?":"l'émetteur calcule P","v-cap","middle");
  return svg(200,s,"Donnée transmise avec un bit de parité");
}
/* cours : les 16 chiffres hexadécimaux ; o.ask = rang du chiffre dont on cherche la valeur */
function f2_cod_hexa(o){
  const w=22, X=24, a=o.ask;
  let s=T(200,22,"les 16 chiffres de l'hexadécimal","v-cap","middle")+f2_cod_row(X,34,w,30,HEX.split(""),{sm:true,q:a==null?[]:[a]});
  if(a==null) s+=f2_cod_br(X+2,X+16*w-2,72,6)+T(200,94,"16 symboles différents","v-cap","middle")+f2_cod_q(200,128,"1 chiffre hexadécimal = ? bits","v-lab s","middle");
  else { for(let i=0;i<16;i++) if(i<10||i===a) s+=T(X+i*w+w/2,84,i===a?"?":String(i),i===a?"v-lab c":"v-sm","middle");
    s+=T(200,112,"sous chaque chiffre : sa valeur en décimal","v-cap","middle"); }
  return svg(150,s,"Les 16 chiffres hexadécimaux");
}
/* cours : registre dont seul b0 est connu */
function f2_cod_b0(){
  const w=44, X=24, y=44, v=Array(7).fill("0/1").concat(["0"]);
  let s=T(200,18,"registre de 8 bits : b0 = 0, les autres bits valent 0 ou 1","v-cap","middle");
  s+=f2_cod_row(X,y,w,38,v,{sm:true,hi:[7],top:v.map((_,i)=>"b"+(7-i)),bot:v.map((_,i)=>nf(2**(7-i)))});
  s+=T(200,124,"sous chaque case : le poids du bit","v-cap","middle");
  return svg(150,s,"Registre de 8 bits dont le bit de poids faible vaut 0");
}
/* cours : un 0 ajouté à droite décale chaque bit d'un rang vers la gauche */
function f2_cod_dec(){
  const w=34, X=78, v1=[0,0,0,0,0,1,0,1], v2=[0,0,0,0,1,0,1,0];
  let s=T(200,18,"(101)₂ devient (1010)₂ : un 0 est ajouté à droite","v-cap","middle");
  s+=T(X-8,54,"avant","v-cap","end")+f2_cod_row(X,32,w,32,v1)+T(X+8*w+10,54,"= 5","v-lab s");
  s+=T(X-8,148,"après","v-cap","end")+f2_cod_row(X,126,w,32,v2,{hi:[7]})+f2_cod_q(X+8*w+10,148,"= ?","v-lab s");
  [5,7].forEach(i=>{ s+=L(X+i*w+w/2,68,X+(i-1)*w+w/2+4,120,"v-n","a"); });
  return svg(170,s,"Écriture binaire avant et après l'ajout d'un 0 à droite");
}
/* cours : mot de 16 bits */
function f2_cod_m16(v){
  const w=22, X=24;
  let s=T(200,20,"mot de 16 bits","v-cap","middle")+T(X+w/2,38,"b15","v-sm","middle")+T(X+15*w+w/2,38,"b0","v-sm","middle")+f2_cod_row(X,46,w,30,bits(v,16).split(""),{sm:true});
  s+=f2_cod_q(200,116,"en hexadécimal : 0x ?","v-lab s","middle");
  return svg(150,s,"Mot de 16 bits à écrire en hexadécimal");
}
/* cours : exemples d'octets signés en complément à deux */
function f2_cod_signes(ex){
  let s=T(92,24,"octet en binaire","v-cap","middle")+T(214,24,"hexadécimal","v-cap","middle")+T(320,24,"valeur","v-cap","middle")+L(20,32,380,32,"v-grid");
  ex.forEach((e,i)=>{ const y=56+i*26; s+=T(92,y,grp(bits(e.c)),"v-lab s","middle")+T(214,y,H(e.c),"v-lab s","middle")+T(320,y,nm(e.v),"v-lab s","middle"); });
  return svg(150,s,"Exemples d'entiers signés sur 8 bits");
}
/* cours : deux mémoires étiquetées 1 ko et 1 Kio */
function f2_cod_ko(){
  let s="";
  [["1 ko",104],["1 Kio",296]].forEach(([t,x])=>{ s+=`<rect x="${x-72}" y="40" width="144" height="60" rx="5" class="v-body"/>`;
    for(let xx=x-60;xx<=x+60;xx+=15) s+=L(xx,32,xx,40)+L(xx,100,xx,108);
    s+=T(x,64,"EEPROM","v-smb","middle")+T(x,86,t,"v-lab","middle")+f2_cod_q(x,130,"capacité : ? octets","v-cap","middle"); });
  return svg(150,s,"Deux mémoires marquées 1 ko et 1 Kio");
}
/* cours : un parasite inverse un bit de la donnée pendant la transmission (parité paire) */
function f2_cod_parasite(d,k){
  const w=30, X=74, p=pop(d)%2, r=d^(1<<k), row=x=>bits(x).split("").concat([String(p)]), j=7-k, xc=X+j*w+w/2;
  let s=T(200,18,"un parasite inverse un bit pendant la transmission","v-cap","middle");
  s+=T(X-8,58,"envoyé","v-cap","end")+f2_cod_row(X,38,w,30,row(d).slice(0,8))+f2_cod_row(X+8*w+10,38,w,30,[String(p)],{hi:[0]});
  s+=T(X-8,150,"reçu","v-cap","end")+f2_cod_row(X,130,w,30,row(r).slice(0,8),{q:[j]})+f2_cod_row(X+8*w+10,130,w,30,[String(p)],{hi:[0]});
  s+=T(X+8*w+10+w/2,32,"P","v-cap","middle")+`<path d="M${xc+5} 74 L${xc-6} 98 L${xc+1} 98 L${xc-4} 124 L${xc+9} 93 L${xc+2} 93 L${xc+10} 74 Z" class="m-c"/>`;
  s+=T(200,184,"P : bit de parité (parité paire)","v-cap","middle");
  return svg(194,s,"Octet et bit de parité, avant et après un parasite");
}

/* ---- niveau 2 ---- */
/* roue des codes, schématique (pas à l'échelle) : o.mk = [{a: angle en degrés depuis le haut, sens horaire, c: texte extérieur,
   v: texte intérieur, q: repère étudié}], o.sg = entiers signés (moitiés colorées), o.arc = {a1, a2, t} flèche le long de la roue, o.side = panneau de droite */
function f2_cod_roue(o){
  const cx=124, cy=126, r=74, P=(a,rr)=>[cx+rr*Math.sin(rad(a)),cy-rr*Math.cos(rad(a))];
  let s=o.sg?`<path d="M${cx} ${cy-r} A${r} ${r} 0 0 1 ${cx} ${cy+r}" class="v-n"/><path d="M${cx} ${cy+r} A${r} ${r} 0 0 1 ${cx} ${cy-r}" class="v-t"/>`:`<circle cx="${cx}" cy="${cy}" r="${r}" class="v-ink"/>`;
  s+=T(cx,o.mk.some(m=>m.v!=null)?cy-14:cy+5,`${o.n} bits`,"v-cap","middle");
  if(o.arc){ const ra=r-16, {a1,a2}=o.arc, [x1,y1]=P(a1,ra), [x2,y2]=P(a2,ra), [tx,ty]=P((a1+a2)/2,ra-18);
    s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${ra} ${ra} 0 ${Math.abs(a2-a1)>180?1:0} ${a2>a1?1:0} ${x2.toFixed(1)} ${y2.toFixed(1)}" class="v-n" marker-end="url(#m-a)"/>`+T(tx,ty+5,esc(o.arc.t),"v-lab a s","middle"); }
  o.mk.forEach(m=>{ const [x1,y1]=P(m.a,r-6), [x2,y2]=P(m.a,r+6), [px,py]=P(m.a,r), sn=Math.sin(rad(m.a)), cs=Math.cos(rad(m.a));
    s+=L(x1,y1,x2,y2,"v-ink")+`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.5" class="${m.q?"v-dot":"v-pt"}"/>`;
    const [lx,ly]=P(m.a,r+13);
    if(m.c!=null) s+=T(lx,ly+(cs>0.6?-1:cs<-0.6?12:5),esc(m.c),m.c==="?"?"v-lab c":"v-lab s",sn>0.3?"start":sn<-0.3?"end":"middle");
    if(m.v!=null){ const [vx,vy]=P(m.a,Math.abs(sn)>0.9?r-32:r-24); s+=T(vx,vy+4,esc(m.v),m.v==="?"?"v-lab c":"v-cap","middle"); } });
  return svg(238,s+(o.side||""),o.lab||"Roue des codes");
}
/* panneau de droite d'une roue : objet, nom, lignes de données, légende des deux moitiés (entiers signés) */
function f2_cod_pan(ic,lab,lines,sg){
  const lb=wrapTxt(lab,21); let s=f2_cod_ic(ic,328,46)+multi(328,92,lb,"v-cap","middle",13), y=92+lb.length*13+12;
  lines.forEach(t=>{ s+=f2_cod_q(266,y,t,"v-smb"); y+=19; });
  if(sg){ y+=4; s+=L(266,y-4,286,y-4,"v-n")+T(292,y,"valeurs ≥ 0","v-cap")+L(266,y+14,286,y+14,"v-t")+T(292,y+18,"valeurs &lt; 0","v-cap"); }
  return s;
}
/* repères d'une roue signée sur n bits (0, 1, max, min, −1) et repère étudié t (code non signé) ; vq : valeur cherchée (sinon code cherché) */
function f2_cod_mkS(n,t,vq){
  const M=2**n, d=n/4, sv=c=>c>=M/2?c-M:c, base=[[0,0],[30,1],[140,M/2-1],[220,M/2],[330,M-1]], hit=base.find(b=>b[1]===t);
  return base.filter(b=>b[1]!==t).map(([a,c])=>({a,c:H(c,d),v:nm(sv(c))})).concat([{a:hit?hit[0]:t>=M/2?270:90,c:vq?H(t,d):"?",v:vq?"?":nm(sv(t)),q:1}]);
}
/* règle graduée schématique : étendue de mesure et résolution */
function f2_cod_regle(o){
  const X1=112, X2=384, y=72, Z1=184, Z2=316, ZY=118, t1=X2-37, t2=X2-28;
  let s=f2_cod_ic(o.ic,50,60)+multi(50,102,wrapTxt(o.nom,14),"v-cap","middle",13);
  s+=T((X1+X2)/2,24,"étendue de mesure","v-cap","middle")+`<rect x="${X1}" y="${y-14}" width="${X2-X1}" height="26" rx="3" class="v-box"/>`;
  for(let i=0;i<10;i++){ const xa=X1+10+i*9, xb=X2-10-i*9, h=i%5?5:10; s+=L(xa,y+12,xa,y+12-h,"v-thin")+L(xb,y+12,xb,y+12-h,"v-thin"); }
  s+=T((X1+X2)/2,y+4,"⋯","v-lab","middle")+T(X1+2,y-20,`${nm(o.a)} ${o.u}`,"v-lab s","start")+T(X2-2,y-20,`${nf(o.b)} ${o.u}`,"v-lab s","end");
  s+=L(t1,y+13,Z1,ZY,"v-dash")+L(t2,y+13,Z2,ZY,"v-dash")+`<rect x="${Z1}" y="${ZY}" width="${Z2-Z1}" height="46" rx="4" class="v-box"/>`;
  s+=L(Z1+22,ZY+6,Z1+22,ZY+40,"v-ink")+L(Z2-22,ZY+6,Z2-22,ZY+40,"v-ink")+cote(Z1+22,Z2-22,ZY+34,`${nf(o.r,4)} ${o.u}`);
  s+=T((Z1+Z2)/2,ZY+62,"résolution : écart entre deux valeurs codées","v-cap","middle")+f2_cod_q(200,ZY+90,"nombre de bits nécessaire : n = ?","v-lab s","middle");
  return svg(ZY+102,s,"Étendue de mesure et résolution d'un codage");
}
/* enregistreur : une mesure toutes les Te secondes, chaque mesure occupe k octets */
function f2_cod_logger(o){
  const y=70, X0=100, X1=388, dx=40, n=o.k, w=34, RX=Math.round(230-n*w/2), RY=132, xs=X0+14+3*dx;
  let s=f2_cod_ic("logger",48,66)+T(48,106,"enregistreur","v-cap","middle");
  s+=f2_cod_br(X0+6,X1-12,y-26,-6)+T((X0+X1)/2,y-38,`une mesure toutes les ${o.Te} s, pendant ${o.D} jour${o.D>1?"s":""}`,"v-cap","middle");
  s+=L(X0,y,X1,y,"v-ink","k")+T(X1,y+22,"t","v-lab s","end");
  for(let i=0;i<6;i++){ const x=X0+14+i*dx; s+=`<rect x="${x-6}" y="${y-6}" width="12" height="12" class="v-block"/>`; }
  s+=T(X0+14+6*dx,y+5,"…","v-lab s","middle");
  s+=`<line x1="${X0+14}" y1="${y+18}" x2="${X0+14+dx}" y2="${y+18}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(X0+14+dx/2,y+34,`${o.Te} s`,"v-lab s","middle");
  s+=L(xs-6,y+6,RX,RY,"v-dash")+L(xs+6,y+6,RX+n*w,RY,"v-dash");
  s+=f2_cod_row(RX,RY,w,28,Array.from({length:n},(_,i)=>String(i+1)),{tc:"v-sm"});
  s+=f2_cod_br(RX,RX+n*w,RY+34,6)+T(RX+n*w/2,RY+54,`1 mesure = ${n} octets (valeur et horodatage)`,"v-cap","middle");
  s+=f2_cod_q(230,RY+80,"place occupée en mémoire : ? ko","v-lab s","middle");
  return svg(RY+92,s,"Enregistreur de mesures");
}
/* trame série : N octets, chacun encadré par start, (parité) et stop */
function f2_cod_trameS(o){
  const sl=["St",..."01234567".split("").map(c=>"b"+c),...(o.fm==="8E1"?["P"]:[]),"Sp",...(o.fm==="8N2"?["Sp"]:[])], w=26, X=Math.round(200-sl.length*w/2), y=104;
  let s=T(200,20,`trame de ${o.N} octets, envoyés l'un après l'autre`,"v-cap","middle")+f2_cod_row(40,30,64,28,["octet 1","octet 2","octet 3","…",`octet ${o.N}`],{tc:"v-sm",hi:[0]});
  s+=L(40,58,X,y,"v-dash")+L(104,58,X+sl.length*w,y,"v-dash");
  s+=f2_cod_row(X,y,w,30,sl,{tc:"v-sm",hi:sl.map((t,i)=>t[0]==="b"?-1:i)});
  const nt=sl.length-9;
  s+=T(X+w-2,y+56,"start","v-cap","end")+f2_cod_br(X+w+4,X+9*w-4,y+36,6)+T(X+5*w,y+56,"8 bits de données","v-cap","middle");
  s+=f2_cod_br(X+9*w+4,X+sl.length*w-4,y+36,6)+T(X+(9+nt/2)*w,y+56,o.fm==="8E1"?"parité et stop":o.fm==="8N2"?"2 stops":"stop","v-cap","middle");
  s+=T(200,y+82,`format ${o.fm} · débit : ${nf(o.D)} bit/s`,"v-lab s","middle")+f2_cod_q(200,y+102,"durée de la trame : ? ms","v-lab s","middle");
  return svg(y+114,s,"Trame d'octets sur une liaison série asynchrone");
}
/* image numérique : dimensions en pixels et contenu d'un pixel */
function f2_cod_image(o){
  const W=176, Hh=Math.round(W*o.Ly/o.Lx), X=40, Y=30, g=16, px=X+5*g, py=Y+g, ZX=280, ZY=30, Z=84;
  let s=`<rect x="${X}" y="${Y}" width="${W}" height="${Hh}" class="v-box"/>`;
  for(let x=X+g;x<X+W;x+=g) s+=L(x,Y,x,Y+Hh,"v-grid");
  for(let yy=Y+g;yy<Y+Hh;yy+=g) s+=L(X,yy,X+W,yy,"v-grid");
  s+=`<polyline points="${X},${Y+Hh-10} ${X+50},${Y+Hh-48} ${X+82},${Y+Hh-24} ${X+124},${Y+Hh-62} ${X+W},${Y+Hh-16}" class="v-thin"/><circle cx="${X+30}" cy="${Y+26}" r="11" class="v-wheel"/>`;
  s+=`<rect x="${px}" y="${py}" width="${g}" height="${g}" class="v-boxq"/>`+cote(X,X+W,Y+Hh+20,`${nf(o.Lx)} pixels`);
  s+=`<line x1="${X-14}" y1="${Y}" x2="${X-14}" y2="${Y+Hh}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/><text x="${X-19}" y="${Y+Hh/2}" class="v-cap" text-anchor="middle" transform="rotate(-90 ${X-19} ${Y+Hh/2})">${nf(o.Ly)} pixels</text>`;
  s+=L(px+g,py,ZX,ZY,"v-dash")+L(px+g,py+g,ZX,ZY+Z,"v-dash");
  if(o.gris) s+=`<rect x="${ZX}" y="${ZY}" width="${Z}" height="${Z}" class="v-block"/>`+T(ZX+Z/2,ZY+38,"1 pixel","v-smb","middle")+T(ZX+Z/2,ZY+58,"8 bits","v-lab s","middle");
  else { ["R","V","B"].forEach((c,i)=>{ s+=`<rect x="${ZX+i*Z/3}" y="${ZY}" width="${Z/3}" height="${Z}" class="v-box"/>`+T(ZX+i*Z/3+Z/6,ZY+Z/2+5,c,"v-lab","middle"); });
    s+=T(ZX+Z/2,ZY+Z+18,"1 pixel = 24 bits","v-cap","middle"); }
  s+=f2_cod_q(ZX+Z/2,ZY+Z+(o.gris?20:40),o.gris?"niveaux de gris : ?":"niveaux par couleur : ?","v-cap","middle");
  return svg(Math.max(Y+Hh+34,ZY+Z+54),s,"Image numérique et zoom sur un pixel");
}
/* consigne codée sur 16 bits puis envoyée en deux octets */
function f2_cod_envoi(o){
  let s=T(200,22,esc(o.cons),"v-lab s","middle")+T(200,40,"N, codée sur 16 bits, est envoyée en deux octets","v-cap","middle");
  s+=f2_cod_ic("puce",46,96)+multi(46,134,["carte de","commande"],"v-cap","middle",13)+f2_cod_ic(o.ic,354,96)+multi(354,134,wrapTxt(o.lab,12),"v-cap","middle",13);
  s+=L(82,96,316,96,"v-inf","d")+f2_cod_row(116,76,84,40,["?","?"],{top:["1er envoyé","2e envoyé"],bot:["poids fort","poids faible"]});
  return svg(158,s,"Consigne de 16 bits envoyée en deux octets");
}

/* ---- niveau 3 ---- */
/* bus CAN : module, calculateur et trame dont les champs de données sont à dimensionner */
function f2_cod_can(o){
  let s=L(20,104,380,104)+L(20,116,380,116)+T(20,97,"CAN H","v-sm")+T(20,130,"CAN L","v-sm");
  [[80,"module embarqué"],[320,"calculateur"]].forEach(([x,t])=>{ s+=f2_cod_ic("puce",x,56)+T(x,26,t,"v-cap","middle")+L(x-6,74,x-6,104,"v-thin")+L(x+6,74,x+6,116,"v-thin")+`<circle cx="${x-6}" cy="104" r="2.5" class="v-pt"/><circle cx="${x+6}" cy="116" r="2.5" class="v-pt"/>`; });
  s+=f2_cod_row(14,148,40,48,["Ident."],{tc:"v-sm"})+f2_cod_row(350,148,36,48,["CRC"],{tc:"v-sm"});
  o.names.forEach((g,i)=>{ const x=54+i*74, ln=wrapTxt(g,10); s+=`<rect x="${x}" y="148" width="74" height="48" class="v-box"/>`+multi(x+37,ln.length>1?162:168,ln,"v-sm","middle",11)+f2_cod_q(x+37,190,"? octet(s)","v-sm","middle"); });
  s+=f2_cod_br(56,348,144,-6)+T(202,132,"données de la trame (8 octets au plus)","v-cap","middle")+T(200,214,"trame CAN envoyée sur le bus","v-cap","middle");
  return svg(224,s,"Trame CAN dont les champs de données sont à dimensionner");
}
/* axe linéaire : moteur, codeur incrémental, vis et chariot */
function f2_cod_axe(o){
  const yv=114;
  let s=ground(14,386,142)+`<rect x="92" y="${yv-12}" width="10" height="${142-yv+12}" class="v-box"/><rect x="364" y="${yv-12}" width="10" height="${142-yv+12}" class="v-box"/>`;
  s+=f2_cod_ic("moteur",50,yv+1)+`<rect x="84" y="${yv-5}" width="286" height="10" class="v-box"/>`;
  for(let x=88;x<366;x+=6) s+=L(x,yv-5,x+4,yv+5,"v-thin");
  s+=`<rect x="166" y="${yv-10}" width="40" height="20" class="v-body"/><rect x="152" y="${yv-34}" width="68" height="24" rx="2" class="v-block"/><rect x="302" y="${yv-34}" width="68" height="24" rx="2" class="v-dash"/>`;
  s+=cote(186,336,yv-44,`course : ${nf(o.C)} mm`)+T(300,yv+22,`vis : pas de ${o.pas} mm`,"v-cap","middle");
  s+=f2_cod_ic("codeur",50,40)+L(50,61,50,yv-17,"v-dash")+multi(80,36,["codeur incrémental :",`${nf(o.p)} impulsions par tour`],"v-cap","start",14);
  s+=f2_cod_q(200,170,"impulsions sur toute la course : ?","v-lab s","middle")+T(200,188,"elles sont comptées par un compteur non signé de 16 bits","v-cap","middle");
  return svg(198,s,"Axe linéaire à vis équipé d'un codeur incrémental");
}
/* caméra embarquée et carte mémoire */
function f2_cod_video(o){
  let s=f2_cod_ic("cam",44,62)+T(44,104,"caméra","v-cap","middle");
  [0,1,2].forEach(i=>{ s+=`<rect x="${96+i*6}" y="${40+i*6}" width="44" height="32" rx="2" class="v-box"/>`; });
  s+=f2_cod_fl(78,62,92,62)+f2_cod_fl(154,62,170,62)+rbox(174,36,94,54,["compression :","taille divisée",`par ${o.k}`])+f2_cod_fl(270,62,300,62);
  s+=f2_cod_ic("carte",326,62)+T(326,104,`carte de ${o.C} Go`,"v-cap","middle");
  s+=T(20,130,`images de ${nf(o.Lx)} × ${nf(o.Ly)} pixels, 24 bits par pixel,`,"v-cap")+T(20,146,`${o.fps} images par seconde`,"v-cap");
  s+=f2_cod_q(20,174,"débit écrit sur la carte : ? Mo/s","v-lab s")+f2_cod_q(20,196,"durée d'enregistrement : ? min","v-lab s");
  return svg(208,s,"Caméra embarquée qui enregistre sur une carte mémoire");
}
/* trames envoyées périodiquement par un capteur */
function f2_cod_period(o){
  const y=166, x0=40, P=104;
  let s=f2_cod_ic("capteur",50,52)+T(50,90,"capteur","v-cap","middle")+f2_cod_ic("puce",350,52)+multi(350,90,["carte de","commande"],"v-cap","middle",13);
  s+=L(84,52,316,52,"v-inf","d")+f2_cod_q(200,40,"débit minimal : ? bit/s","v-lab s","middle")+T(200,70,"liaison série 8N1","v-cap","middle");
  s+=L(20,y,388,y,"v-ink","k")+T(388,y+20,"t","v-lab s","end")+T(200,124,`une trame de ${o.N} octets toutes les ${o.T} ms`,"v-cap","middle");
  for(let i=0;i<3;i++){ const x=x0+i*P; s+=`<rect x="${x}" y="${y-24}" width="58" height="24" class="v-block"/>`+T(x+29,y-8,`${o.N} octets`,"v-sm","middle"); }
  s+=T(x0+3*P+16,y-8,"…","v-lab s","middle")+`<line x1="${x0}" y1="${y+14}" x2="${x0+P}" y2="${y+14}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(x0+P/2,y+30,`${o.T} ms`,"v-lab s","middle");
  return svg(y+42,s,"Trames envoyées périodiquement par un capteur");
}
/* réseau de l'installation et calcul de l'adresse du réseau octet par octet */
function f2_cod_reseau(o){
  let s=L(82,62,166,62)+L(234,58,282,36)+L(234,66,296,96);
  s+=f2_cod_ic("api",56,62)+T(56,98,"automate","v-cap","middle")+f2_cod_ic("switch",200,62)+T(200,90,"commutateur","v-cap","middle");
  s+=f2_cod_ic("capteur",312,36)+T(334,64,"capteur","v-cap","middle")+f2_cod_ic("ecran",326,102)+T(326,142,"supervision","v-cap","middle");
  const xs=[176,226,276,330], rows=[["adresse IP",[192,168,o.sub,o.a],174],["masque",[255,255,255,o.m],196],["adresse du réseau",[192,168,o.sub,"?"],226]];
  s+=`<rect x="310" y="158" width="40" height="76" rx="3" class="v-block"/>`+L(20,206,360,206,"v-thin")+T(330,250,"dernier octet","v-cap","middle");
  rows.forEach(([lb,v,y])=>{ s+=T(20,y,lb,"v-cap"); v.forEach((x,i)=>{ s+=T(xs[i],y,String(x),x==="?"?"v-lab c":"v-lab s","middle")+(i<3?T((xs[i]+xs[i+1])/2,y,".","v-lab s","middle"):""); }); });
  return svg(260,s,"Réseau de l'installation et masque de sous-réseau");
}
/* codage d'une température : variable de n bits, relation T = N × résolution, plage à déterminer */
function f2_cod_codT(o){
  const n=o.n, w=n===8?36:20, X=Math.round(200-n*w/2), y=142, A=116, Z=376;
  let s=T(200,18,`variable ${o.s?"signée":"non signée"} sur ${n} bits : N`,"v-cap","middle")+f2_cod_row(X,28,w,28,Array(n).fill(""),{hi:o.s?[0]:[]});
  if(o.s) s+=T(X+w/2,70,"signe","v-sm","middle");
  s+=T(200,94,`T = N × ${nf(o.r,4)} °C`,"v-lab s","middle");
  s+=f2_cod_ic(o.ic,48,y-2)+multi(48,y+40,wrapTxt(o.lab,14),"v-cap","middle",13);
  s+=T((A+Z)/2,y-18,"températures que ce codage peut représenter","v-cap","middle")+`<rect x="${A}" y="${y-8}" width="${Z-A}" height="16" rx="8" class="v-box"/>`;
  for(let x=A+24;x<Z-16;x+=16) s+=L(x,y-8,x,y-3,"v-thin");
  s+=L(A+8,y-14,A+8,y+14)+L(Z-8,y-14,Z-8,y+14)+f2_cod_q(A+8,y+32,"Tmin = ?","v-lab s")+f2_cod_q(Z-8,y+32,"Tmax = ?","v-lab s","end");
  return svg(y+56,s,"Codage d'une température sur une variable de n bits");
}
/* « repérer l'erreur » : la situation (obj) et l'affirmation de l'élève dans une bulle */
function f2_cod_eleve(obj,dit){
  const ln=wrapTxt(dit,19), h=ln.length*14+20;
  return svg(176,obj+f2_cod_ic("eleve",238,138)+f2_cod_bulle(264,16,130,h,ln,250,104),"Affirmation d'un élève à vérifier");
}

/* ===================== tables ===================== */
/* registres d'état : noms des bits de b7 à b0 */
const REG=[
 {sys:"d'un robot aspirateur",n:["Défaut moteur","Bac plein","Batterie faible","En charge","Obstacle détecté","Roue bloquée","Mode silencieux","En marche"]},
 {sys:"d'un portail automatique",n:["Défaut moteur","Obstacle détecté","Portail ouvert","Portail fermé","Feu allumé","Ordre reçu","Batterie faible","Mode manuel"]},
 {sys:"d'un drone",n:["Moteur en défaut","GPS verrouillé","Batterie faible","Retour auto","Caméra active","Vent fort","Radio perdue","En vol"]},
 {sys:"d'une borne de recharge",n:["Défaut isolement","Câble branché","Charge en cours","Charge terminée","Surchauffe","Arrêt d'urgence","Badge accepté","Trappe ouverte"]}
];
/* grandeurs transmises sur 2 octets non signés avec un facteur d'échelle */
const TR2=[
 {sys:"Le système de gestion d'une batterie",nom:"Tension",g:"la tension de la batterie",u:"V",txt:"en centièmes de volt",f:N=>N/100,ft:N=>`${nf(N)} / 100`,k:0.01,r:[2400,5800]},
 {sys:"Une station météo",nom:"Pression",g:"la pression atmosphérique",u:"hPa",txt:"en dixièmes d'hectopascal",f:N=>N/10,ft:N=>`${nf(N)} / 10`,k:0.1,r:[9700,10400]},
 {sys:"Le régulateur d'un four",nom:"Température",g:"la température du four",u:"°C",txt:"en dixièmes de degré Celsius",f:N=>N/10,ft:N=>`${nf(N)} / 10`,k:0.1,r:[400,2600]},
 {sys:"Un télémètre laser",nom:"Distance",g:"la distance mesurée",u:"m",txt:"en millimètres",f:N=>N/1000,ft:N=>`${nf(N)} / 1 000`,k:0.001,r:[300,15000]},
 {sys:"La commande d'un bras robotisé",nom:"Angle",g:"la consigne d'angle",u:"°",txt:"en dixièmes de degré",f:N=>N/10,ft:N=>`${nf(N)} / 10`,k:0.1,r:[150,3550]},
 {sys:"Un compteur d'énergie",nom:"Puissance",g:"la puissance consommée",u:"W",txt:"par pas de 0,5 W",f:N=>N/2,ft:N=>`${nf(N)} × 0,5`,k:0.5,r:[400,9000]}
];
/* grandeur à coder avec une résolution donnée */
const RES=[
 {g:"la concentration en chlore d'une piscine",E:[[0,5],[0,10]],r:[0.01,0.02,0.05],u:"mg/L",n:"chlore d'une piscine",ic:"cuve"},
 {g:"la température d'une serre",E:[[-20,60],[-10,50],[0,50]],r:[0.1,0.2,0.5],u:"°C",n:"température d'une serre",ic:"thermo"},
 {g:"la vitesse d'une trottinette",E:[[0,40],[0,50]],r:[0.1,0.5],u:"km/h",n:"vitesse d'une trottinette",ic:"capteur"},
 {g:"l'orientation d'une éolienne",E:[[0,360]],r:[0.1,0.5,1],u:"°",n:"orientation d'une éolienne",ic:"codeur"},
 {g:"le niveau de charge d'une batterie",E:[[0,100]],r:[0.1,0.5,1],u:"%",n:"charge d'une batterie",ic:"batt"},
 {g:"la pression d'un pneu",E:[[0,4],[0,6]],r:[0.01,0.05],u:"bar",n:"pression d'un pneu",ic:"capteur"},
 {g:"la distance mesurée par un capteur à ultrasons",E:[[0,4],[0,3]],r:[0.001,0.01],u:"m",n:"capteur de distance à ultrasons",ic:"capteur"}
];
/* mesures d'un module embarqué (dimensionnement d'une trame) */
const DIM=[
 {g:"Vitesse",a:0,b:40,r:0.1,u:"km/h"},{g:"Vitesse",a:0,b:60,r:0.5,u:"km/h"},
 {g:"Niveau de batterie",a:0,b:100,r:1,u:"%"},
 {g:"Température",a:-20,b:60,r:0.5,u:"°C"},{g:"Température",a:-40,b:85,r:0.1,u:"°C"},
 {g:"Distance parcourue",a:0,b:50,r:0.01,u:"km"},{g:"Compteur kilométrique",a:0,b:20000,r:1,u:"km"},
 {g:"Tension batterie",a:0,b:60,r:0.01,u:"V"},{g:"Courant",a:-30,b:30,r:0.1,u:"A"},
 {g:"Cap",a:0,b:360,r:1,u:"°"},{g:"Humidité",a:0,b:100,r:0.5,u:"%"},
 {g:"Luminosité",a:0,b:100000,r:1,u:"lux"},{g:"Altitude",a:-100,b:3000,r:0.1,u:"m"},
 {g:"Pression",a:800,b:1100,r:0.1,u:"hPa"}
];
/* plages de température à couvrir */
const REQT=[
 {sys:"d'un four",a:20,b:300,ic:"four",n:"four"},{sys:"d'un congélateur",a:-40,b:10,ic:"thermo",n:"congélateur"},{sys:"d'une batterie de véhicule",a:-40,b:85,ic:"batt",n:"batterie"},
 {sys:"d'une serre",a:-10,b:50,ic:"thermo",n:"serre"},{sys:"d'un moteur électrique",a:-20,b:180,ic:"moteur",n:"moteur"},{sys:"d'une chaudière",a:0,b:110,ic:"four",n:"chaudière"}
];
/* questions de cours */
const COURS=[
 ()=>["Combien de bits un chiffre hexadécimal représente-t-il ?","4 bits (un quartet)",["2 bits","8 bits (un octet)","16 bits"],`Un chiffre hexadécimal prend 16 valeurs (0 à F) et ${F("16 = 2⁴")} : il code exactement 4 bits. Un octet s'écrit donc avec 2 chiffres hexadécimaux.`,f2_cod_hexa({})],
 ()=>["Le bit de poids faible (b0) d'un entier binaire non signé vaut 0. Que peut-on en déduire ?","L'entier est pair",["L'entier est impair","L'entier est inférieur à 128","L'entier est nul"],`Tous les poids sont pairs sauf celui de b0 (${F("2⁰ = 1")}) : si b0 = 0, la somme est paire.`,f2_cod_b0()],
 ()=>["Que devient un entier binaire non signé quand on ajoute un 0 à droite de son écriture (101 devient 1010) ?","Il est multiplié par 2",["Il est divisé par 2","Il est multiplié par 10","Il ne change pas"],`Chaque bit passe au rang supérieur, de poids double : ${F("(1010)₂ = 2 × (101)₂")} (10 = 2 × 5).`,f2_cod_dec()],
 ()=>["Combien de chiffres hexadécimaux faut-il pour écrire un mot de 16 bits ?","4",["2","8","16"],`16 bits = 4 quartets, et un chiffre hexadécimal par quartet : ${F("4 chiffres")}, de 0x0000 à 0xFFFF.`,f2_cod_m16(R(0x1000,0xFFFF))],
 /* exemples tirés au hasard : seul le bit de poids fort sépare les positifs des négatifs */
 ()=>{ const X=retry(()=>[R(1,127),R(1,127),R(128,255),R(128,255)],([p1,p2,n1,n2])=>p1!==p2&&n1!==n2&&((p1|p2)&1)===1&&((n1&n2)&1)===0&&Math.max(pop(p1),pop(p2))>4&&Math.min(pop(n1),pop(n2))<4&&[p1,p2].some(x=>/[A-F]/.test(hx(x)))&&[n1,n2].some(x=>!/[A-F]/.test(hx(x))));
   return ["Ces octets sont des entiers signés, codés en complément à deux. À quoi reconnaît-on qu'un entier est négatif ?","Son bit de poids fort vaut 1",["Son bit de poids faible vaut 1","Il contient plus de 1 que de 0","Son écriture hexadécimale contient une lettre"],`Le bit de poids fort porte le signe : ${F("0 : positif, 1 : négatif")}. Sur la figure, les deux négatifs (${H(X[2])} et ${H(X[3])}) ont leur bit de poids fort à 1 ; les autres critères se retrouvent aussi chez des entiers positifs.`,f2_cod_signes(shuffle(X.map(c=>({c,v:c>=128?c-256:c}))))]; },
 ()=>["Quelle est la différence entre 1 ko et 1 Kio ?","1 ko = 1 000 octets et 1 Kio = 1 024 octets",["1 ko = 1 024 octets et 1 Kio = 1 000 octets","1 ko = 1 000 bits et 1 Kio = 1 024 bits","Aucune : ce sont deux écritures de 1 024 octets"],`Les préfixes k, M, G sont décimaux (10³, 10⁶, 10⁹) ; Ki, Mi, Gi sont binaires : ${F("1 Kio = 2¹⁰ = 1 024 octets")}.`,f2_cod_ko()],
 ()=>["À quoi sert le bit de parité ajouté à un octet transmis ?","À détecter une erreur qui inverse un bit",["À corriger automatiquement l'erreur","À indiquer le signe de l'octet","À augmenter le débit de la liaison"],`Si un bit est inversé, le nombre de 1 change de parité : le récepteur ${F("détecte")} l'erreur, sans savoir quel bit corriger.`,f2_cod_parasite(retry(()=>R(1,254),d=>pop(d)>=2&&pop(d)<=6),R(0,7))],
 ()=>["Dans une liaison série asynchrone, à quoi servent les bits de start et de stop ?","À repérer le début et la fin de chaque octet pour synchroniser le récepteur",["À coder le signe de la donnée","À détecter les erreurs de transmission","À donner l'adresse du destinataire"],`Il n'y a pas d'horloge commune : le ${F("front du bit de start")} déclenche la lecture des bits, le bit de stop ramène la ligne au repos (niveau 1).`,fx_cod_uart({d:rAln(),tb:"durée d'un bit"})],
 ()=>{ const k=R(10,15), c=HEX[k]; return [`Quelle est la valeur décimale du chiffre hexadécimal ${c} ?`,String(k),[String(k-1),String(k+1),String(k-2),String(k+2)].filter(x=>+x!==k&&+x>=9&&+x<=16),`Après 9 viennent A = 10, B = 11, C = 12, D = 13, E = 14, F = 15 : ${F(`${c} = ${k}`)}.`,f2_cod_hexa({ask:k})]; }
];

POOLS["info-codage"]={
 titre:"Convertir, décoder, dimensionner",
 fiche:{t:"Codage de l'information",l:[
  `Sur n bits : ${F("2ⁿ valeurs")}, de 0 à ${F("2ⁿ − 1")} (non signé). Bits nécessaires : plus petit n tel que 2ⁿ ≥ nombre de valeurs.`,
  `1 chiffre hexadécimal = 4 bits : ${F("0xB6 = 1011 0110")} ; ${F("0xB6 = 11×16 + 6 = 182")}. ASCII : 1 caractère = 1 octet.`,
  `Complément à deux : de ${F("−2ⁿ⁻¹ à 2ⁿ⁻¹ − 1")} ; bit de poids fort à 1 → négatif, ${F("valeur = N − 2ⁿ")}.`,
  `Trame : ${F("N = fort × 256 + faible")}, puis grandeur = N × résolution. Piège : ordre des octets ou signe oublié.`,
  `${F("x & m")} garde les bits de m, ${F("x | m")} les force à 1 ; parité paire : nombre de 1 pair ; ${F(`t = ${FRAC("bits","débit")}`)}.`]},
 count:{1:4,2:4,3:3},
 /* ---------- niveau 1 : reconnaître, lire, appliquer une relation ---------- */
 1:[
  /* registre binaire -> décimal */
  ()=>{ const v=retry(()=>R(19,254),v=>pop(v)>=3&&pop(v)<=6), w=Math.random()<0.6;
    const C=rnd(["la consigne de vitesse d'un variateur","la mesure brute d'un capteur de luminosité","le nombre de pièces comptées sur un convoyeur","le code fourni par un convertisseur analogique-numérique"]);
    return {fig:fx_cod_reg({v,w}),ctx:`Ce registre de 8 bits contient ${C}, codé en binaire naturel (entier non signé).${w?" Le poids de chaque bit est écrit sous sa case.":""}`,
      q:"Quelle valeur décimale ce registre contient-il ?",type:"num",ans:v,tolA:0,unit:"",
      expl:`On additionne les poids des bits à 1 : ${wts(v).join(" + ")} = ${F(v)}. Le bit b7 est le bit de poids fort (poids ${P2(7)} = 128), b0 le bit de poids faible (poids 1).`}; },
  /* décimal -> binaire sur 8 bits */
  ()=>{ const v=retry(()=>R(21,250),v=>pop(v)>=3&&pop(v)<=6&&rev(v)!==v&&swp(v)!==v), k=R(0,7);
    const C=rnd([["Un microcontrôleur doit écrire la consigne","puce","microcontrôleur"],["Un compteur de pièces atteint la valeur","convoyeur","compteur de pièces"],["Un capteur de niveau fournit la mesure","cuve","capteur de niveau"],["Un servomoteur reçoit la position","moteur","servomoteur"]]);
    return {fig:f2_cod_versReg({v,ic:C[1],lab:C[2]}),ctx:`${C[0]} ${v}, à ranger dans un registre de 8 bits.`,q:`Quelle est l'écriture binaire de ${v} sur 8 bits ?`,type:"ch",...mcx(B(v),[B(rev(v)),B(v^(1<<k)),B(swp(v)),B(v^255)]),grid:true,
      expl:`On décompose en puissances de 2 : ${v} = ${wts(v).join(" + ")}. On écrit 1 sous chaque poids utilisé, de b7 (128) à b0 (1) : ${F(B(v))}.`}; },
  /* hexadécimal -> décimal */
  ()=>{ const three=Math.random()<0.3, v=three?R(260,4000):retry(()=>R(26,255),v=>(v>>4)>=10||(v&15)>=10), h=hx(v,three?3:2);
    const C=rnd([["Le code d'erreur envoyé par un variateur","moteur","code d'erreur du variateur"],["L'adresse d'un capteur sur un bus de terrain","capteur","adresse du capteur sur le bus"],["La valeur lue dans un registre de configuration","puce","registre de configuration"],["La commande reçue par un robot","robot","commande reçue par le robot"]]);
    return {fig:f2_cod_hexDec({h,ic:C[1],lab:C[2]}),q:`${C[0]} vaut 0x${h}. Quelle est sa valeur en décimal ?`,type:"num",ans:v,tolA:0,unit:"",
      expl:`En hexadécimal, les poids sont des puissances de 16${h.length>2?" (16² = 256)":""}${lettres(h)} : 0x${h} = ${hexDec(h)} = ${F(nf(v))}.`}; },
  /* binaire <-> hexadécimal par quartets */
  ()=>{ const v=retry(()=>R(26,254),v=>(v>>4)!==(v&15)&&(v>>4)>=1&&((v>>4)>=10||(v&15)>=10)), hi=v>>4, lo=v&15, k=R(0,7);
    if(Math.random()<0.5) return {fig:f2_cod_quart({v,b2h:true}),q:`Quelle est l'écriture hexadécimale de ${B(v)} ?`,type:"ch",...mcx(H(v),[H(swp(v)),`0x${hi}${lo}`,`0x${v}`,H(v^(1<<k))]),grid:true,
      expl:`On découpe en quartets (4 bits) à partir de la droite ; chaque quartet donne un chiffre hexadécimal : ${B4(hi)} → ${HEX[hi]} et ${B4(lo)} → ${HEX[lo]}. Donc ${F(H(v))}.`};
    return {fig:f2_cod_quart({v,b2h:false}),q:`Quelle est l'écriture binaire de ${H(v)} ?`,type:"ch",...mcx(B(v),[B(swp(v)),B(rev(v)),B(v^(1<<k))]),grid:true,
      expl:`Chaque chiffre hexadécimal donne un quartet de 4 bits : ${HEX[hi]} → ${B4(hi)} et ${HEX[lo]} → ${B4(lo)}. Donc ${H(v)} = ${F(B(v))}.`}; },
  /* nombre de valeurs / valeur maximale sur n bits */
  ()=>{ const C=rnd([
      {t:n=>`Un compteur d'impulsions est un entier non signé codé sur ${n} bits.`,q:"Quelle est la plus grande valeur que ce compteur peut atteindre ?",n:[8,10,12,16],max:1,ic:"codeur",lab:"compteur d'impulsions"},
      {t:n=>`Un convertisseur analogique-numérique fournit un code sur ${n} bits.`,q:"Combien de valeurs différentes ce code peut-il prendre ?",n:[8,10,12,14,16],ic:"puce",it:"CAN",lab:"convertisseur analogique- numérique"},
      {t:()=>"Sur un bus I²C, l'adresse de chaque composant est codée sur 7 bits.",q:"Combien d'adresses différentes peut-on former avec 7 bits ?",n:[7],ic:"puce",it:"I²C",lab:"adresse d'un composant I²C"},
      {t:()=>"L'identifiant d'un message sur un bus CAN standard est codé sur 11 bits.",q:"Combien d'identifiants différents peut-on former ?",n:[11],ic:"puce",it:"bus",lab:"identifiant d'un message CAN"},
      {t:n=>`Un codeur absolu donne la position angulaire de son arbre sous forme d'un mot de ${n} bits.`,q:"Combien de positions différentes peut-il distinguer sur un tour ?",n:[8,10,12,13],ic:"codeur",lab:"codeur absolu"},
      {t:n=>`Une variable de type entier non signé occupe ${n} bits en mémoire.`,q:"Quelle est la plus grande valeur que cette variable peut contenir ?",n:[8,16],max:1,ic:"puce",lab:"variable en mémoire"}]), n=rnd(C.n), N=2**n, a=C.max?N-1:N;
    const c=k=>grp(bits(k,n)), fig=f2_cod_liste({ic:C.ic,it:C.it,lab:C.lab,head:[`code sur ${n} bits`,C.max?"valeur":"n° du code"],
      rows:C.max?[[c(0),"0"],[c(1),"1"],[c(2),"2"],"⋮",[c(N-1),"?"]]:[[c(0),"1"],[c(1),"2"],[c(2),"3"],"⋮",[c(N-1),"?"]]});
    return {fig,ctx:C.t(n),q:C.q,type:"num",ans:a,tolA:0,unit:"",
      expl:C.max?`Sur ${n} bits, il y a ${P2(n)} = ${nf(N)} valeurs, numérotées de 0 à ${P2(n)} − 1. La plus grande vaut ${F(nf(a))}, et non ${nf(N)} : on commence à 0.`
                :`Chaque bit double le nombre de combinaisons : ${F(`${P2(n)} = ${nf(N)}`)} valeurs différentes (de 0 à ${nf(N-1)}).`}; },
  /* plage d'un entier signé en complément à deux */
  ()=>{ const n=rnd([8,16]), lo=-(2**(n-1)), hi=2**(n-1)-1, t=R(0,2);
    const S=rnd([["Un capteur de température","thermo","capteur de température"],["Un gyroscope","capteur","gyroscope"],["Un capteur de courant","capteur","capteur de courant"],["Un accéléromètre","capteur","accéléromètre"]]);
    const ctx=`${S[0]} fournit sa mesure brute sous forme d'un entier signé sur ${n} bits, codé en complément à deux.`, c=k=>grp(bits(k,n));
    const fig=f2_cod_liste({ic:S[1],lab:S[2],head:[`code sur ${n} bits`,"valeur"],rows:[[c(hi),"?"],"⋮",[c(1),"1"],[c(0),"0"],[c(2**n-1),"−1"],"⋮",[c(2**(n-1)),"?"]],sg:4});
    const fm=t===1?nf:nm, ex=`En complément à deux sur n bits, on code ${F("de −2ⁿ⁻¹ à 2ⁿ⁻¹ − 1")}. Pour n = ${n} : de ${F(fm(lo))} à ${F(fm(hi))}. Les ${P2(n)} = ${nf(2**n)} codes se partagent entre ${nf(-lo)} valeurs négatives et ${nf(hi+1)} valeurs positives ou nulles : le zéro prend une place du côté positif.`;
    if(t===0){ const f=(a,b)=>`De ${nm(a)} à ${nm(b)}`;
      return {fig,ctx,q:"Quelle plage de valeurs cette mesure brute peut-elle prendre ?",type:"ch",...mcx(f(lo,hi),[f(lo+1,hi),f(lo,hi+1),f(0,2**n-1),f(-(2**n),2**n-1)]),expl:ex}; }
    if(t===1) return {fig,ctx,q:"Quelle est la valeur la plus négative que cette mesure brute peut prendre ?",type:"num",ans:lo,tolA:0,unit:"",expl:ex};
    return {fig,ctx,q:"Quelle est la plus grande valeur positive que cette mesure brute peut prendre ?",type:"num",ans:hi,tolA:0,unit:"",expl:ex}; },
  /* octet de poids fort / faible d'un mot de 16 bits */
  ()=>{ const d=retry(()=>shuffle(HEX.split("")).slice(0,4),d=>d[0]!=="0"), w=d.join(""), fort=Math.random()<0.5;
    const C=rnd([["La consigne de vitesse d'un moteur","moteur","consigne de vitesse du moteur"],["La position lue sur un codeur","codeur","position lue sur le codeur"],["La tension mesurée par un convertisseur","puce","tension mesurée par le convertisseur","CAN"],["La pression lue par un capteur","capteur","pression lue par le capteur"]]);
    const a=fort?d[0]+d[1]:d[2]+d[3], b=fort?d[2]+d[3]:d[0]+d[1];
    return {fig:f2_cod_mot16({d,ic:C[1],lab:C[2],it:C[3]}),ctx:`${C[0]} est codée sur 16 bits : elle vaut 0x${w}. Pour l'envoyer, on la découpe en deux octets.`,q:`Quel est l'octet de poids ${fort?"fort":"faible"} ?`,type:"ch",
      ...mcx("0x"+a,["0x"+b,"0x"+d[1]+d[2],"0x"+d[0]+d[3],"0x"+a[1]+a[0]]),grid:true,
      expl:`Un octet = 8 bits = 2 chiffres hexadécimaux. Octet de poids fort : les 2 chiffres de gauche (0x${d[0]}${d[1]}) ; octet de poids faible : les 2 chiffres de droite (0x${d[2]}${d[3]}). Réponse : ${F("0x"+a)}.`}; },
  /* table ASCII : code <-> caractère */
  ()=>{ const c=retry(rAln,c=>isAln(c-1)&&isAln(c+1)), near=[c-1,c+1,c^0x20,c-2,c+2].filter(isAln), data=tabASCII(setASCII([c,...near.slice(0,4)]));
    if(Math.random()<0.5) return {fig:f2_cod_ascii({c}),data,q:`Un terminal reçoit l'octet ${H(c)}. Quel caractère affiche-t-il ?`,type:"ch",...mcx(gu(c),near.map(gu)),grid:true,
      expl:`Dans la table, le code ${H(c)} correspond au caractère ${F(gu(c))}. En ASCII, chaque caractère occupe un octet.`};
    return {fig:f2_cod_ascii({c,kb:true}),data,ctx:`On appuie sur la touche ${gu(c)} : le clavier envoie au microcontrôleur le code ASCII de ce caractère.`,q:`Quel est le code ASCII du caractère ${gu(c)}, écrit en décimal ?`,type:"num",ans:c,tolA:0,unit:"",
      expl:`La table donne ${H(c)} pour ${gu(c)}. En décimal : ${H(c)} = ${hexDec(hx(c))} = ${F(c)}.`}; },
  /* taille mémoire : bits, octets, ko */
  ()=>{ const t=R(0,3);
    if(t===0){ const n=rnd([200,250,500,600,1200,1500,3600]), b=rnd([16,32]), o=n*b/8, m=x=>({t:`n° ${x}`,s:`${b} bits`});
      return {fig:f2_cod_mem({title:`mémoire : tableau de ${nf(n)} mesures`,cells:[m(1),m(2),m(3),{t:"…"},m(nf(n))],note:"place occupée par le tableau : ? octets"}),ctx:`Un tableau contient ${nf(n)} mesures, chacune codée sur ${b} bits.`,q:"Quelle place ce tableau occupe-t-il en mémoire, en octets ?",type:"num",ans:o,tolA:0,unit:"octets",
        expl:`${b} bits = ${b/8} octets (1 octet = 8 bits). ${nf(n)} × ${b/8} = ${F(`${nf(o)} octets`)}.`}; }
    if(t===1){ const n=rnd([120,160,250,480,1000]), ms=rnd(["T=23,5;H=61;","V=12,4;I=0,8;","X=105;Y=-32;","NIV=48;POMPE=1;"]);
      return {fig:f2_cod_mem({title:`message ASCII de ${nf(n)} caractères`,cells:ms.slice(0,5).split("").map(ch=>({t:ch,s:"1 octet"})).concat([{t:"…"}]),note:"nombre de bits à transmettre : ?"}),ctx:`Un message de ${nf(n)} caractères est codé en ASCII, à raison d'un octet par caractère.`,q:"Combien de bits faut-il transmettre pour envoyer ce message ?",type:"num",ans:8*n,tolA:0,unit:"bits",
        expl:`1 caractère = 1 octet = 8 bits : ${nf(n)} × 8 = ${F(`${nf(8*n)} bits`)}.`}; }
    if(t===2){ const C=rnd([2,4,8,16,32,64]), b=rnd([16,32]), N=C*1000/(b/8), m=x=>({t:`n° ${x}`,s:`${b} bits`});
      return {fig:f2_cod_mem({title:`EEPROM de ${C} ko`,cells:[m(1),m(2),m(3),{t:"…"},{...m("?"),q:1}],note:"nombre de mesures que la mémoire peut contenir : ?"}),ctx:`Une mémoire EEPROM de ${C} ko (1 ko = 1 000 octets) stocke des mesures codées chacune sur ${b} bits.`,q:"Combien de mesures cette mémoire peut-elle contenir ?",type:"num",ans:N,tolA:0,unit:"mesures",
        expl:`${C} ko = ${nf(C*1000)} octets ; une mesure occupe ${b} bits = ${b/8} octets : ${nf(C*1000)} / ${b/8} = ${F(nf(N))} mesures.`}; }
    const k=rnd([64,128,256,512]), o=k*1024/8, m=x=>({t:`octet ${x}`,s:"8 bits"});
    return {fig:f2_cod_mem({title:`mémoire flash série de ${k} kbit`,cells:[m(1),m(2),m(3),{t:"…"},{...m("?"),q:1}],note:"capacité de la mémoire : ? octets"}),ctx:`Une mémoire flash série a une capacité de ${k} kbit (ici 1 kbit = 1 024 bits).`,q:"Quelle est la capacité de cette mémoire en octets ?",type:"num",ans:o,tolA:0,unit:"octets",
      expl:`${k} kbit = ${k} × 1 024 = ${nf(k*1024)} bits ; ${F("1 octet = 8 bits")} : ${nf(k*1024)} / 8 = ${F(`${nf(o)} octets`)}.`}; },
  /* durée de transmission ou débit */
  ()=>{ if(Math.random()<0.6){ const D=rnd([9600,19200,57600,115200]), N=rnd([12,20,48,64,100,128,256,500]), t=8*N/D*1000;
      return {fig:f2_cod_lien({A:["puce","microcontrôleur"],B:["ecran","ordinateur"],top:`débit : ${nf(D)} bit/s`,pk:`${N} octets de données`,cote:"durée : ? ms"}),ctx:`Une liaison série transmet ${nf(D)} bit/s.`,q:`Combien de temps faut-il pour transmettre ${N} octets de données (on ne compte que les 8 bits de chaque octet) ?`,type:"num",ans:t,tolR:0.02,unit:"ms",
        expl:`${N} octets = ${N} × 8 = ${nf(8*N)} bits. ${F("t = nombre de bits / débit")} = ${nf(8*N)} / ${nf(D)} = ${nf(t/1000,5)} s, soit ${F(`${s3(t)} ms`)}.`}; }
    const nb=rnd([1200,2400,4800,9600,12000]), t=rnd([100,125,200,250,500]), D=nb/(t/1000);
    return {fig:f2_cod_lien({A:["capteur","capteur"],B:["puce","carte de commande"],top:"débit : ? bit/s",pk:`paquet de ${nf(nb)} bits`,cote:`durée : ${t} ms`}),ctx:`Un capteur envoie un paquet de ${nf(nb)} bits en ${t} ms.`,q:"Quel est le débit de la liaison, en bit/s ?",type:"num",ans:D,tolR:0.02,unit:"bit/s",
      expl:`${F("débit = nombre de bits / durée")} = ${nf(nb)} / ${nf(t/1000,3)} s = ${F(`${s3(D)} bit/s`)}.`}; },
  /* ET / OU bit à bit */
  ()=>{ const a=retry(()=>R(33,254),a=>pop(a)>=3&&pop(a)<=6), m=rnd([0x0F,0xF0,0x3C,0x81,0x18,1<<R(0,7)]), et=Math.random()<0.5, r=et?a&m:a|m, op=et?"ET":"OU";
    const fig=code(pl([`   ${grp(bits(a)," ")}`,`${op} ${grp(bits(m)," ")}`,"   ---------","   ???? ????"]));
    return {fig,q:`Quel est le résultat de l'opération bit à bit ${B(a)} ${op} ${B(m)} ?`,type:"ch",...mcx(B(r),[B(et?a|m:a&m),B(a^m),B(et?m:a),B(255^a)]),grid:true,
      expl:`On traite chaque colonne séparément. ${et?"ET : le résultat vaut 1 seulement si les deux bits valent 1 ; le masque ne garde que les bits placés en face de ses 1, les autres passent à 0.":"OU : le résultat vaut 1 dès qu'un des deux bits vaut 1 ; le masque force à 1 les bits placés en face de ses 1, les autres ne changent pas."} Résultat : ${F(B(r))}.`}; },
  /* bit de parité à ajouter */
  ()=>{ const n=rnd([7,8]), d=retry(()=>R(3,2**n-2),d=>pop(d)>=2&&pop(d)<n-1), pair=Math.random()<0.5, k=pop(d), p=pair?k%2:1-k%2;
    return {fig:f2_cod_par({d,n,pair,p:null}),ctx:n===7?`Un caractère ASCII, codé sur 7 bits ${B(d,7)}, est transmis avec un bit de parité ${pair?"paire":"impaire"}.`:`L'octet ${B(d)} est transmis avec un bit de parité ${pair?"paire":"impaire"}.`,
      q:"Quelle valeur l'émetteur donne-t-il au bit de parité ?",type:"ch",ch:["0","1"],ok:p,
      expl:`La donnée contient ${k} bits à 1. Avec une parité ${pair?"paire":"impaire"}, le nombre total de 1 (donnée + bit de parité) doit être ${pair?"pair":"impair"} : le bit de parité vaut ${F(p)}.`}; },
  /* questions de cours */
  ()=>{ const [q,good,wrong,ex,fig]=rnd(COURS)();
    return {fig,q,type:"ch",...mcx(good,shuffle(wrong)),expl:ex}; },
  /* registre d'état : lire les informations actives */
  ()=>{ const S=rnd(REG), v=retry(()=>R(1,254),v=>pop(v)>=2&&pop(v)<=3&&rev(v)!==v), act=x=>S.n.filter((_,i)=>(x>>(7-i))&1);
    return {fig:fx_cod_reg({v,names:S.n}),ctx:`Registre d'état ${S.sys} : chaque bit vaut 1 quand l'information correspondante est active.`,q:"Quelles informations ce registre signale-t-il comme actives ?",type:"ch",
      ...mcx(lst(act(v)),[lst(act(rev(v))),lst(act(v>>1)),lst(act((v<<1)&255)),lst(act(swp(v)))]),
      expl:`Les bits à 1 sont ${F(lst(onB(v).map(k=>"b"+k)))} : ${lst(act(v).map(x=>`« ${esc(x)} »`))}. On associe chaque case au nom du même rang dans la légende (b7 à gauche, b0 à droite).`}; }
 ],
 /* ---------- niveau 2 : conversion, calcul en deux étapes, lecture de figure ---------- */
 2:[
  /* trame : grandeur non signée sur 2 octets avec facteur d'échelle */
  ()=>{ const C=rnd(TR2), N=retry(()=>R(C.r[0],C.r[1]),N=>ok3(C.f(N))&&(N&255)>=16&&(N>>8)!==(N&255)&&C.f(N)-C.f(N&0xFF00)>2*Math.max(tolP(C.f(N)),C.k)), hi=N>>8, lo=N&255, lay=R(0,1), adr=R(1,30), x1=R(0,255);
    const b=lay===0?[0xAA,adr,hi,lo,x1]:[0xAA,adr,x1,hi,lo]; b.push(b.reduce((s,x)=>s+x,0)&255);
    const lb=`${C.nom} (2 octets)`, f=lay===0?[{a:0,z:0,t:"Début"},{a:1,z:1,t:"Adr."},{a:2,z:3,t:lb,q:1},{a:4,z:4,t:"État"},{a:5,z:5,t:"Ctrl"}]:[{a:0,z:0,t:"Début"},{a:1,z:1,t:"Adr."},{a:2,z:2,t:"Code"},{a:3,z:4,t:lb,q:1},{a:5,z:5,t:"Ctrl"}];
    const val=C.f(N);
    return [{fig:fx_cod_trame({b:b.map(x=>hx(x)),f}),ctx:`${C.sys} envoie cette trame. Le champ « ${C.nom} » est un entier non signé sur 16 bits, octet de poids fort transmis en premier ; il donne ${C.g} ${C.txt}.`,
        q:`Quelle valeur entière N les deux octets du champ « ${C.nom} » forment-ils ?`,type:"num",ans:N,tolA:0,unit:"",
        expl:`Octets du champ : ${H(hi)} = ${hi} (poids fort) puis ${H(lo)} = ${lo} (poids faible). ${F("N = fort × 256 + faible")} = ${hi} × 256 + ${lo} = ${F(nf(N))}.`},
      {q:`Calcule ${C.g}, en ${C.u}.`,type:"num",ans:val,tolA:C.k,unit:C.u,
        expl:`${C.g[0].toUpperCase()+C.g.slice(1)} = ${C.ft(N)} = ${F(`${nf(val,3)} ${C.u}`)}. Oublier l'octet de poids faible donnerait ${nf(C.f(hi*256),3)} ${C.u}.`}]; },
  /* entier signé sur 8 bits -> valeur */
  ()=>{ const C=rnd([
      {s:"Un inclinomètre",g:"l'angle d'inclinaison",u:"°",r:[-60,60],ic:"capteur",lab:"inclinomètre"},
      {s:"Un capteur de température extérieure",g:"la température",u:"°C",r:[-40,50],ic:"thermo",lab:"capteur de température extérieure"},
      {s:"Le système de gestion d'une batterie",g:"le courant (positif en charge, négatif en décharge)",u:"A",r:[-120,100],ic:"batt",lab:"courant de la batterie"},
      {s:"La carte de commande d'un robot",g:"l'écart entre la position mesurée et la consigne",u:"mm",r:[-128,127],ic:"robot",lab:"écart de position du robot"}]);
    const neg=Math.random()<0.75, v=retry(()=>R(C.r[0],C.r[1]),v=>neg?v<=-3:v>=20), c=v&255;
    return {fig:f2_cod_roue({n:8,sg:1,mk:f2_cod_mkS(8,c,1),side:f2_cod_pan(C.ic,C.lab,[`octet reçu : ${H(c)}`,`valeur : ? ${C.u}`],1),lab:"Roue des codes d'un entier signé sur 8 bits"}),ctx:`${C.s} transmet ${C.g}, en ${C.u}, sous forme d'un entier signé sur 8 bits (complément à deux).`,q:`L'octet reçu vaut ${H(c)}. Quelle valeur représente-t-il, en ${C.u} ?`,type:"num",ans:v,tolA:0,unit:C.u,
      expl:c>=128?`${H(c)} = ${B(c)} = ${c}. Le bit de poids fort vaut 1 : le nombre est négatif et ${F("valeur = N − 256")} = ${c} − 256 = ${F(nf(v))} ${C.u}.`
                 :`${H(c)} = ${B(c)} = ${c}. Le bit de poids fort vaut 0 : le nombre est positif, la valeur est ${F(nf(v))} ${C.u}.`}; },
  /* valeur négative -> code en complément à deux */
  ()=>{ const n=Math.random()<0.7?8:16, M=2**n, a=n===8?retry(()=>R(3,120),a=>a!==64):R(100,3000), c=M-a, d=n/4;
    const C=rnd([["La consigne de vitesse d'un moteur qui doit tourner en sens inverse","tr/min","moteur","consigne du moteur (sens inverse)"],["La correction de position envoyée à un axe","pas","puce","correction de position de l'axe"],["Le décalage (offset) à retrancher à la mesure d'un capteur","unités brutes","capteur","décalage de la mesure du capteur"]]);
    return {fig:f2_cod_roue({n,sg:1,mk:f2_cod_mkS(n,c,0),side:f2_cod_pan(C[2],C[3],[`valeur : −${nf(a)}`,"code à envoyer : ?"],1),lab:`Roue des codes d'un entier signé sur ${n} bits`}),ctx:`${C[0]} vaut −${nf(a)} ${C[1]}. Cette valeur est codée sur ${n} bits, en complément à deux.`,q:"Quel code hexadécimal faut-il envoyer ?",type:"ch",...mcx(H(c,d),[H(a,d),H((M>>1)|a,d),H(c-1,d)]),grid:true,
      expl:`On écrit ${nf(a)} sur ${n} bits : ${B(a,n)}. On inverse tous les bits : ${B((M-1)^a,n)}, puis on ajoute 1 : ${B(c,n)} = ${F(H(c,d))}. Vérification : ${F(`${nf(M)} − ${nf(a)} = ${nf(c)}`)} = ${H(c,d)}.`}; },
  /* nombre de bits pour une résolution donnée, puis nombre d'octets */
  ()=>{ const {C,E,r,S}=retry(()=>{ const C=rnd(RES), E=rnd(C.E), r=rnd(C.r); return {C,E,r,S:Math.round((E[1]-E[0])/r)}; },({S})=>S>=20&&farPow(S)&&farPow(S+1)), n=nbits(S+1), o=Math.ceil(n/8);
    return [{fig:f2_cod_regle({a:E[0],b:E[1],r,u:C.u,nom:C.n,ic:C.ic}),ctx:`On veut coder ${C.g}, de ${nm(E[0])} à ${nf(E[1])} ${C.u}, avec une résolution de ${nf(r,4)} ${C.u}.`,q:"Combien de bits faut-il au minimum pour coder cette mesure ?",type:"num",ans:n,tolA:0,unit:"bits",
        expl:`Nombre de pas : ${F("(max − min) / résolution")} = (${nf(E[1])} − (${nm(E[0])})) / ${nf(r,4)} = ${nf(E[1]-E[0])} / ${nf(r,4)} = ${nf(S)}, soit ${nf(S+1)} valeurs à coder. ${P2(n-1)} = ${nf(2**(n-1))} ne suffit pas, ${P2(n)} = ${nf(2**n)} suffit : ${F(`n = ${n} bits`)}.`},
      {q:"La mesure est rangée dans un nombre entier d'octets. Combien d'octets faut-il réserver ?",type:"num",ans:o,tolA:0,unit:"octets",
        expl:o===1?`${n} bits ≤ 8 bits : ${F("1 octet")} suffit.`:`${n} bits > ${8*(o-1)} bits : il faut ${F(`${o} octets`)} (${8*o} bits, dont ${8*o-n} inutilisés).`}]; },
  /* taille d'un enregistrement, puis mémoire suffisante ? */
  ()=>{ const want=Math.random()<0.5, [Te,D,k,Cap]=retry(()=>[rnd([1,2,5,10,30,60]),rnd([1,2,7,30]),rnd([2,4,6,8]),rnd([16,32,64,128,256,512])],([Te,D,k,C])=>{ const S=D*86400/Te*k/1000; return far(S,C,0.05)&&S>C/4&&S<C*4&&(S<=C)===want; });
    const N=D*86400/Te, S=N*k/1000, ok=S<=Cap;
    return [{fig:f2_cod_logger({Te,D,k}),ctx:`Un enregistreur mémorise une mesure toutes les ${Te} s pendant ${D} jour${D>1?"s":""}. Chaque mesure (valeur et horodatage) occupe ${k} octets ; on prend 1 ko = 1 000 octets.`,q:"Quelle taille de mémoire, en ko, cet enregistrement occupe-t-il ?",type:"num",ans:S,tolR:0.02,unit:"ko",
        expl:`Nombre de mesures : ${D} × 86 400 s / ${Te} s = ${nf(N)}. Taille : ${nf(N)} × ${k} = ${nf(N*k)} octets = ${F(`${s3(S)} ko`)}.`},
      {ctx:`La mémoire disponible est de ${Cap} ko.`,q:"Cette mémoire suffit-elle pour tout l'enregistrement ?",type:"ch",ch:ON,ok:ok?0:1,
        expl:`${s3(S)} ko ${ok?"≤":">"} ${Cap} ko : ${ok?"la mémoire suffit.":"la mémoire ne suffit pas ; il faut espacer les mesures ou prendre une mémoire plus grande."}`}]; },
  /* durée d'une trame sur une liaison série asynchrone */
  ()=>{ const D=rnd([9600,19200,38400,115200]), N=rnd([6,8,10,12,16,20,32]), fm=rnd([["8N1",10,"1 bit de start, 8 bits de données et 1 bit de stop"],["8E1",11,"1 bit de start, 8 bits de données, 1 bit de parité et 1 bit de stop"],["8N2",11,"1 bit de start, 8 bits de données et 2 bits de stop"]]), nb=N*fm[1], t=nb/D*1000;
    return {fig:f2_cod_trameS({fm:fm[0],N,D}),ctx:`Liaison série asynchrone à ${nf(D)} bit/s, au format ${fm[0]} : chaque octet est envoyé avec ${fm[2]}.`,q:`Quelle durée faut-il pour envoyer une trame de ${N} octets ?`,type:"num",ans:t,tolR:0.02,unit:"ms",
      expl:`Chaque octet occupe ${fm[1]} bits sur la ligne : ${N} × ${fm[1]} = ${nb} bits. ${F("t = bits / débit")} = ${nb} / ${nf(D)} = ${F(`${s3(t)} ms`)}. Piège : compter 8 bits par octet donnerait ${s3(N*8/D*1000)} ms.`}; },
  /* mesure transmise en texte ASCII */
  ()=>{ const C=rnd([{g:"la distance mesurée",u:"cm",f:["dd.d","ddd"]},{g:"la température",u:"°C",f:["dd.d","d.dd"]},{g:"la vitesse du vent",u:"km/h",f:["dd.d","dd"]},{g:"le taux d'humidité",u:"%",f:["dd","dd.d"]}]);
    const str=retry(()=>rnd(C.f).replace(/d/g,()=>String(R(0,9))),s=>!/^0\d/.test(s)&&ok3(parseFloat(s))&&parseFloat(s)>0), val=parseFloat(str);
    const codes=str.split("").map(ch=>ch==="."?0x2E:0x30+Number(ch)), b=[...codes,0x0D];
    const fig=fx_cod_trame({b:b.map(x=>hx(x)),f:[{a:0,z:codes.length-1,t:`Mesure (${codes.length} caractères)`,q:1},{a:codes.length,z:codes.length,t:"Fin"}],cap:"Octets reçus, en hexadécimal"});
    return {fig,ctx:`Un capteur envoie ${C.g}, en ${C.u}, sous forme de texte : un caractère ASCII par octet, suivi du caractère de fin 0x0D. En ASCII, les chiffres « 0 » à « 9 » ont pour codes 0x30 à 0x39, et le point « . » a pour code 0x2E.`,
      q:"Quelle valeur numérique le capteur a-t-il envoyée ?",type:"num",ans:val,tolA:Number.isInteger(val)?0:0.001,unit:C.u,
      expl:`${codes.map((x,i)=>`${H(x)} → « ${str[i]} »`).join(" ; ")}. Le texte reçu est « ${str} », soit ${F(`${nf(val,2)} ${C.u}`)}. Chaque octet code un caractère : on ne lit pas les octets comme un nombre binaire.`}; },
  /* masque et décalage dans un programme */
  ()=>{ const x=retry(()=>R(0x21,0xFE),x=>(x>>4)!==(x&15)&&(x>>4)>=2&&(x&15)>=2), k=R(1,6), c2="L'octet reçu contient le numéro du capteur (4 bits de poids fort) et un code d'erreur (4 bits de poids faible).";
    const V=rnd([
      {ctx:c2,src:["n = code & 0x0F","print(n)"],a:x&15,ex:`${H(x)} = ${B(x)}. Le masque 0x0F = (0000 1111)₂ garde les 4 bits de poids faible et met les autres à 0 : ${B(x&15)} = ${F(x&15)}.`},
      {ctx:c2,src:["n = (code >> 4) & 0x0F","print(n)"],a:x>>4,ex:`${H(x)} = ${B(x)}. « code >> 4 » décale de 4 rangs vers la droite : les 4 bits de poids fort ${B4(x>>4)} arrivent en poids faible ; « & 0x0F » ne garde qu'eux : ${F(x>>4)}.`},
      {ctx:`Le bit b${k} de l'octet d'état vaut 1 quand le moteur est en défaut.`,src:[`b = (code >> ${k}) & 1`,"print(b)"],a:(x>>k)&1,ex:`${H(x)} = ${B(x)}. Décaler de ${k} rangs amène b${k} en position b0 ; « & 1 » ne garde que ce bit : ${F((x>>k)&1)}.`},
      {ctx:"Le programme ne garde que les 4 bits de poids fort de l'octet, à leur place.",src:["n = code & 0xF0","print(n)"],a:x&0xF0,ex:`${H(x)} = ${B(x)}. Le masque 0xF0 = (1111 0000)₂ met à 0 les 4 bits de poids faible : ${B(x&0xF0)} = ${H(x&0xF0)} = ${F(x&0xF0)}.`}]);
    return {ctx:V.ctx,fig:code(pl([`code = ${H(x)}`,...V.src])),q:"Quel nombre entier ce programme affiche-t-il ?",type:"num",ans:V.a,tolA:0,unit:"",expl:V.ex}; },
  /* registre d'état : valeur hexadécimale à partir des informations actives */
  ()=>{ const S=rnd(REG), v=retry(()=>R(1,254),v=>pop(v)>=2&&pop(v)<=3&&rev(v)!==v&&swp(v)!==v), act=S.n.filter((_,i)=>(v>>(7-i))&1);
    return {fig:fx_cod_reg({v:null,names:S.n}),ctx:`Registre d'état ${S.sys} : chaque bit vaut 1 quand l'information correspondante est active, 0 sinon.`,
      q:`Seules les informations ${lst(act.map(x=>`« ${esc(x)} »`))} sont actives. Quelle valeur hexadécimale le registre contient-il ?`,type:"ch",...mcx(H(v),[H(rev(v)),H(swp(v)),H(255^v),v>=10?`0x${v}`:null]),grid:true,
      expl:`Bits à 1 : ${lst(onB(v).map(k=>"b"+k))}, les autres à 0 : ${B(v)}. Par quartets : ${B4(v>>4)} → ${HEX[v>>4]} et ${B4(v&15)} → ${HEX[v&15]}, d'où ${F(H(v))}.`}; },
  /* dépassement de capacité */
  ()=>{ const t=R(0,3);
    if(t===0){ const v0=R(230,252), k=retry(()=>R(5,40),k=>v0+k>256), r=v0+k-256;
      return {fig:f2_cod_roue({n:8,mk:[{a:0,c:r===0?"?":"0",q:r===0},{a:180,c:"128"},{a:330,c:"255"},{a:300,c:String(v0)},...(r===0?[]:[{a:40,c:"?",q:1}])],arc:{a1:300,a2:r===0?360:400,t:`+ ${k}`},side:f2_cod_pan("convoyeur","compteur de pièces : entier non signé sur 8 bits",[`valeur : ${v0}`,`+ ${k} pièces`,"nouvelle valeur : ?"]),lab:"Roue des valeurs d'un compteur de 8 bits"}),ctx:`Un compteur de pièces est une variable non signée sur 8 bits. Il vaut ${v0} quand ${k} nouvelles pièces passent devant le capteur.`,q:"Quelle valeur le compteur contient-il ensuite ?",type:"num",ans:r,tolA:0,unit:"",
        expl:`Sur 8 bits non signés, on va de 0 à 255. ${v0} + ${k} = ${v0+k} > 255 : il y a dépassement de capacité. Seuls les 8 bits de poids faible sont gardés : ${F(`${v0+k} − 256 = ${r}`)}.`}; }
    if(t===1){ const v0=R(65400,65530), k=retry(()=>R(10,400),k=>v0+k>65540), r=v0+k-65536;
      return {fig:f2_cod_roue({n:16,mk:[{a:0,c:"0"},{a:180,c:nf(32768)},{a:330,c:nf(65535)},{a:300,c:nf(v0)},{a:40,c:"?",q:1}],arc:{a1:300,a2:400,t:`+ ${k}`},side:f2_cod_pan("codeur","compteur relié au codeur : entier non signé sur 16 bits",[`valeur : ${nf(v0)}`,`+ ${k} impulsions`,"nouvelle valeur : ?"]),lab:"Roue des valeurs d'un compteur de 16 bits"}),ctx:`Un codeur incrémental est relié à un compteur non signé sur 16 bits, qui vaut ${nf(v0)}. L'arbre tourne encore et le codeur envoie ${k} impulsions.`,q:"Quelle valeur le compteur de 16 bits affiche-t-il alors ?",type:"num",ans:r,tolA:0,unit:"",
        expl:`Sur 16 bits non signés, le maximum est 65 535. ${nf(v0)} + ${k} = ${nf(v0+k)} : dépassement, le compteur repart de 0. ${F(`${nf(v0+k)} − 65 536 = ${nf(r)}`)}.`}; }
    if(t===2){ const v0=R(100,124), k=retry(()=>R(8,30),k=>v0+k>=130), s=v0+k, r=s-256;
      return {fig:f2_cod_roue({n:8,sg:1,mk:[{a:0,c:"0"},{a:150,c:"127"},{a:210,c:"−128"},{a:330,c:"−1"},{a:110,c:String(v0)},{a:240,c:"?",q:1}],arc:{a1:110,a2:240,t:`+ ${k}`},side:f2_cod_pan("four","température du four : variable signée sur 8 bits",[`lue : ${v0} °C`,`+ ${k} °C`,"lue ensuite : ? °C"],1),lab:"Roue des valeurs d'un entier signé sur 8 bits"}),ctx:`Un programme stocke la température d'un four, en °C, dans une variable signée sur 8 bits (complément à deux). Elle vaut ${v0} °C, puis le four chauffe encore de ${k} °C.`,q:"Quelle valeur le programme lit-il dans cette variable ?",type:"num",ans:r,tolA:0,unit:"°C",
        expl:`En signé sur 8 bits, on va de −128 à +127. ${v0} + ${k} = ${s} > 127 : dépassement. Le code obtenu (${s}) a son bit de poids fort à 1 et se lit ${F(`${s} − 256 = ${nf(r)}`)} °C : le programme croit que le four gèle !`}; }
    const v0=R(1,6), k=R(v0+1,v0+12), r=v0-k+256;
    return {fig:f2_cod_roue({n:8,mk:[{a:0,c:"0"},{a:180,c:"128"},...(r===255?[]:[{a:330,c:"255"}]),{a:40,c:String(v0)},{a:r===255?330:300,c:"?",q:1}],arc:{a1:40,a2:r===255?-30:-60,t:`− ${k}`},side:f2_cod_pan("puce","compte à rebours : entier non signé sur 8 bits",[`valeur : ${v0}`,`on retire ${k}`,"résultat : ?"]),lab:"Roue des valeurs d'un entier non signé sur 8 bits"}),ctx:`Un compte à rebours est une variable non signée sur 8 bits. Il vaut ${v0} et le programme lui retire ${k} sans vérification.`,q:"Quelle valeur la variable prend-elle ?",type:"num",ans:r,tolA:0,unit:"",
      expl:`Un entier non signé ne peut pas être négatif : ${v0} − ${k} = ${nm(v0-k)} sort de la plage 0 à 255 et la valeur « fait le tour » : ${F(`${nm(v0-k)} + 256 = ${r}`)}.`}; },
  /* image numérique : niveaux par couleur, puis taille */
  ()=>{ const [Lx,Ly]=rnd([[640,480],[800,600],[1024,768],[1280,720],[1920,1080]]), gris=Math.random()<0.3, bpp=gris?8:24, o=Lx*Ly*bpp/8, Mo=o/1e6;
    const q1=gris?{ctx:`Un capteur d'image industriel produit des images de ${nf(Lx)} × ${nf(Ly)} pixels en niveaux de gris ; chaque pixel est codé sur 8 bits.`,q:"Combien de niveaux de gris différents un pixel peut-il prendre ?",expl:`8 bits par pixel : ${F(`${P2(8)} = 256`)} niveaux, du noir (0) au blanc (255).`}
                 :{ctx:`Une caméra produit des images de ${nf(Lx)} × ${nf(Ly)} pixels, avec une profondeur de couleur de 24 bits (rouge, vert, bleu).`,q:"Combien de niveaux d'intensité chacune des trois couleurs de base peut-elle prendre ?",expl:`24 bits pour 3 couleurs : 8 bits par couleur, donc ${F(`${P2(8)} = 256`)} niveaux (de 0 à 255) par couleur.`};
    return [{...q1,fig:f2_cod_image({Lx,Ly,gris}),type:"num",ans:256,tolA:0,unit:""},
      {q:"Quelle est la taille d'une image non compressée, en Mo (1 Mo = 10⁶ octets) ?",type:"num",ans:Mo,tolR:0.02,unit:"Mo",
        expl:`${nf(Lx)} × ${nf(Ly)} = ${nf(Lx*Ly)} pixels, à ${bpp/8} octet${bpp>8?"s":""} par pixel : ${nf(o)} octets = ${F(`${s3(Mo)} Mo`)}.`}]; },
  /* contrôle de parité à la réception */
  ()=>{ const d=retry(()=>R(1,254),d=>pop(d)>=2), pair=Math.random()<0.5, err=Math.random()<0.5, pe=pair?pop(d)%2:1-pop(d)%2, pr=err?1-pe:pe, t=pop(d)+pr;
    return [{fig:f2_cod_par({d,n:8,pair,p:pr,rx:1}),ctx:`Une liaison série utilise une parité ${pair?"paire":"impaire"}. Le récepteur reçoit la donnée ${B(d)} suivie du bit de parité ${pr}.`,q:"Le récepteur détecte-t-il une erreur de transmission ?",type:"ch",ch:["Oui, une erreur est détectée","Non, aucune erreur n'est détectée"],ok:err?0:1,
        expl:`Nombre de 1 : ${pop(d)} dans la donnée + ${pr} (bit de parité) = ${t}, nombre ${t%2?"impair":"pair"}. Parité ${pair?"paire":"impaire"} attendue : ${err?"incohérence, une erreur est détectée.":"c'est cohérent, aucune erreur n'est détectée."}`},
      {q:"Si deux bits de la donnée avaient été inversés pendant la transmission, le contrôle de parité aurait-il détecté l'erreur ?",type:"ch",ch:ON,ok:1,
        expl:`Deux inversions changent le nombre de 1 de 0 ou de 2 : sa parité ne change pas et l'erreur passe inaperçue. La parité ne détecte qu'un ${F("nombre impair")} de bits faux.`}]; },
  /* consigne sur 16 bits -> octets à envoyer */
  ()=>{ const C=rnd([
      {t:N=>`La consigne d'angle vaut ${nf(N/10,1)}° ; elle est codée en dixièmes de degré sur 16 bits, puis envoyée`,n:N=>`N = ${nf(N/10,1)} × 10 = ${nf(N)}`,r:[905,3595],c:N=>`consigne d'angle : ${nf(N/10,1)}°`,ic:"moteur",lab:"servomoteur du bras"},
      {t:N=>`La consigne de vitesse d'un moteur vaut ${nf(N)} tr/min ; elle est codée sur 16 bits, puis envoyée`,n:N=>`N = ${nf(N)}`,r:[300,6000],c:N=>`consigne de vitesse : ${nf(N)} tr/min`,ic:"moteur",lab:"variateur du moteur"},
      {t:N=>`Le seuil d'alarme de tension vaut ${nf(N/100,2)} V ; il est codé en centièmes de volt sur 16 bits, puis envoyé`,n:N=>`N = ${nf(N/100,2)} × 100 = ${nf(N)}`,r:[1000,6000],c:N=>`seuil d'alarme : ${nf(N/100,2)} V`,ic:"batt",lab:"suivi de la batterie"}]);
    const N=retry(()=>R(C.r[0],C.r[1]),N=>(N&255)>=16&&(N>>8)!==(N&255)), hi=N>>8, lo=N&255, dd=String(N).padStart(4,"0"), f=(a,b)=>`${a} puis ${b}`;
    return {fig:f2_cod_envoi({cons:C.c(N),ic:C.ic,lab:C.lab}),ctx:`${C.t(N)} en deux octets, octet de poids fort en premier.`,q:"Quels octets faut-il envoyer, dans l'ordre ?",type:"ch",
      ...mcx(f(H(hi),H(lo)),[f(H(lo),H(hi)),f("0x"+dd.slice(0,2),"0x"+dd.slice(2)),f(H(Math.floor(N/100)),H(N%100))]),
      expl:`${C.n(N)}. ${F("fort = quotient de N par 256")}, faible = reste : ${nf(N)} = ${hi} × 256 + ${lo}. Donc fort = ${hi} = ${H(hi)} et faible = ${lo} = ${H(lo)} (N = ${H(N,4)}).`}; }
 ],
 /* ---------- niveau 3 : raisonnement type bac ---------- */
 3:[
  /* trame de capteur : température signée sur 16 bits, puis exigence */
  ()=>{ const S=rnd([
      {sys:"d'une chambre froide",r:[-300,-80],txt:"Exigence : la température de la chambre froide doit rester inférieure à −18 °C.",q:"L'exigence de température est-elle respectée ?",ok:T=>T<-18,m:T=>Math.abs(T+18),ex:(T,ok)=>`${nm(T,1)} °C ${ok?"<":"≥"} −18 °C : ${ok?"l'exigence est respectée.":"l'exigence n'est pas respectée."}`},
      {sys:"d'une serre",r:[-80,90],txt:"Le chauffage hors-gel doit se mettre en marche dès que la température descend sous 2 °C.",q:"Le chauffage hors-gel doit-il se mettre en marche ?",ok:T=>T<2,m:T=>Math.abs(T-2),ex:(T,ok)=>`${nm(T,1)} °C ${ok?"<":"≥"} 2 °C : ${ok?"le chauffage doit se mettre en marche.":"le chauffage reste à l'arrêt."}`},
      {sys:"placé sur la batterie d'un véhicule",r:[-250,60],txt:"La charge rapide est interdite quand la température de la batterie est inférieure à −10 °C.",q:"La charge rapide est-elle autorisée ?",ok:T=>T>=-10,m:T=>Math.abs(T+10),ex:(T,ok)=>`${nm(T,1)} °C ${ok?"≥":"<"} −10 °C : ${ok?"la charge rapide est autorisée.":"la charge rapide est interdite."}`},
      {sys:"d'un réfrigérateur à vaccins",r:[-40,120],txt:"Exigence : la température doit rester comprise entre 2 °C et 8 °C.",q:"La température est-elle dans la plage exigée ?",ok:T=>T>=2&&T<=8,m:T=>Math.min(Math.abs(T-2),Math.abs(T-8)),ex:(T,ok)=>`${nm(T,1)} °C ${ok?"est comprise entre 2 °C et 8 °C : l'exigence est respectée.":"est hors de la plage de 2 °C à 8 °C : l'exigence n'est pas respectée."}`}]);
    const neg=S.r[1]<0||Math.random()<0.7, N=retry(()=>R(S.r[0],S.r[1]),N=>S.m(N/10)>=0.6&&N!==0&&(N<0)===neg), T=N/10, u=N&0xFFFF, hi=u>>8, lo=u&255, ok=S.ok(T);
    const b=[0xAA,R(1,30),hi,lo,R(20,95)]; b.push(b.reduce((s,x)=>s+x,0)&255);
    const fig=fx_cod_trame({b:b.map(x=>hx(x)),f:[{a:0,z:0,t:"Début"},{a:1,z:1,t:"Adr."},{a:2,z:3,t:"Température (2 octets)",q:1},{a:4,z:4,t:"Hum."},{a:5,z:5,t:"Ctrl"}]});
    return [{fig,ctx:`Trame envoyée par le capteur ${S.sys}. La température est un entier signé sur 16 bits (complément à deux), en dixièmes de degré Celsius, octet de poids fort en premier.`,
        q:"Quelle température le capteur a-t-il mesurée, en °C ?",type:"num",ans:T,tolA:0.05,unit:"°C",
        expl:`N = ${hi} × 256 + ${lo} = ${nf(u)} (${H(u,4)}). ${hi>=128?`Le bit de poids fort vaut 1 (${H(hi)} ≥ 0x80) : entier négatif, ${F("valeur = N − 65 536")} = ${nf(N)}.`:`Le bit de poids fort vaut 0 (${H(hi)} &lt; 0x80) : entier positif, valeur = ${nf(N)}.`} ${F(`T = ${nf(N)} / 10 = ${nf(T,1)} °C`)}.`},
      {ctx:S.txt,q:S.q,type:"ch",ch:ON,ok:ok?0:1,expl:S.ex(T,ok)}]; },
  /* accéléromètre : octet de poids faible en premier, entier signé sur 16 bits */
  ()=>{ const ax=R(0,2), neg=Math.random()<0.65, vals=[0,1,2].map(i=>i===ax?retry(()=>R(-260,260),v=>neg?v<=-20:v>=20):retry(()=>R(-260,260),v=>Math.abs(v)>=5));
    const bytes=[]; vals.forEach(v=>{ const u=v&0xFFFF; bytes.push(u&255,u>>8); });
    const nm="XYZ"[ax], v=vals[ax], u=v&0xFFFF, lo=u&255, hi=u>>8, a=v*0.004*9.81;
    const fig=fx_cod_trame({b:bytes.map(x=>hx(x)),f:[0,1,2].map(i=>({a:2*i,z:2*i+1,t:`Axe ${"XYZ"[i]}`,q:i===ax})),cap:"Pour chaque axe : octet de poids faible, puis octet de poids fort"});
    return [{fig,ctx:"Un accéléromètre envoie trois mesures (axes X, Y et Z) ; chacune est un entier signé sur 16 bits (complément à deux). Pour chaque axe, l'octet de poids faible est envoyé en premier. Sensibilité : 1 unité = 0,004 g, avec g = 9,81 m/s².",
        q:`Quelle valeur entière signée N l'axe ${nm} transmet-il ?`,type:"num",ans:v,tolA:0,unit:"",
        expl:`Octets de l'axe ${nm} : ${H(lo)} (faible) puis ${H(hi)} (fort). N = ${hi} × 256 + ${lo} = ${nf(u)}${v<0?` ; le bit de poids fort vaut 1, donc ${F(`N = ${nf(u)} − 65 536 = ${nf(v)}`)}`:` ; le bit de poids fort vaut 0, donc ${F(`N = ${nf(v)}`)}`}. Prendre les octets dans l'ordre de la trame (0x${hx(lo)}${hx(hi)}) donnerait une valeur absurde.`},
      {q:`Calcule l'accélération mesurée sur l'axe ${nm}, en m/s².`,type:"num",ans:a,tolR:0.02,unit:"m/s²",
        expl:`${F("a = N × 0,004 × g")} = ${nf(v)} × 0,004 × 9,81 = ${F(`${s3(a)} m/s²`)} (soit ${nf(v*0.004,3)} g).`}]; },
  /* chronogramme d'une liaison série (bit de poids faible en premier) -> caractère ASCII */
  ()=>{ const c=retry(rAln,c=>rev(c)!==c&&c!==0x55), rd=rev(c), inv=255^c, sh=(c<<1)&255, late=(c>>1)|0x80;
    const cand=[rd,c^0x20,c+1,c-1,c+2,c-2].filter(x=>isAln(x)&&x!==c), set=setASCII([c,...cand]), arr=[]; for(let k=0;k<8;k++) arr.push((c>>k)&1);
    return [{fig:fx_cod_uart({d:c}),ctx:"Liaison série au format 8N1 : un bit de start (0), 8 bits de données envoyés bit de poids faible en premier, un bit de stop (1).",
        q:"Quel octet de données ce chronogramme transporte-t-il ?",type:"ch",...mcx(B(c),[B(rd),B(inv),B(sh),B(late),B(swp(c))]),grid:true,
        expl:`Après le start, on lit dans l'ordre d'arrivée : ${arr.join(" ")}. Le premier bit reçu est b0 (poids faible) : on réécrit la suite à l'envers, de b7 à b0 : ${F(B(c))} = ${H(c)}.`},
      {data:tabASCII(set),q:"Quel caractère a été transmis ?",type:"ch",...mcx(gu(c),set.filter(x=>x!==c).map(gu)),grid:true,
        expl:`${B(c)} = ${H(c)} : la table ASCII donne ${F(gu(c))}.${isAln(rd)?` Lire les bits dans l'ordre d'arrivée donnerait ${H(rd)}, soit ${gu(rd)} : c'est le piège.`:""}`}]; },
  /* chronogramme avec bit de parité : débit, puis contrôle */
  ()=>{ const Bd=rnd([[9600,"104 µs",104e-6],[19200,"52 µs",52e-6],[4800,"208 µs",208e-6],[38400,"26 µs",26e-6],[2400,"417 µs",417e-6]]);
    const d=retry(()=>R(1,254),d=>pop(d)>=2&&pop(d)<=6), pair=Math.random()<0.5, err=Math.random()<0.5, pe=pair?pop(d)%2:1-pop(d)%2, p=err?1-pe:pe, D=1/Bd[2], t=pop(d)+p;
    return [{fig:fx_cod_uart({d,p,tb:`1 bit : ${Bd[1]}`,cap:"1 à 8 : données, poids faible en premier · P : parité"}),ctx:`Liaison série au format 8${pair?"E":"O"}1 : start, 8 bits de données, un bit de parité ${pair?"paire":"impaire"}, stop.`,
        q:"Détermine le débit de cette liaison, en bit/s, à partir du chronogramme.",type:"num",ans:D,tolR:0.02,unit:"bit/s",
        expl:`Un bit dure ${Bd[1]} : ${F("débit = 1 / durée d'un bit")} = 1 / (${Bd[1].replace(" µs","")} × 10⁻⁶ s) ≈ ${F(`${s3(D)} bit/s`)}, soit le débit normalisé ${nf(Bd[0])} bit/s.`},
      {q:"Le récepteur détecte-t-il une erreur de parité sur ce caractère ?",type:"ch",ch:["Oui, une erreur est détectée","Non, aucune erreur n'est détectée"],ok:err?0:1,
        expl:`Bits de données à 1 : ${pop(d)} ; bit P = ${p} ; total ${t}, nombre ${t%2?"impair":"pair"}. Parité ${pair?"paire":"impaire"} attendue : ${err?"incohérence, une erreur est détectée.":"c'est cohérent, aucune erreur n'est détectée."} L'ordre des bits ne change pas leur nombre.`}]; },
  /* dimensionner les champs d'une trame CAN */
  ()=>{ const want=Math.random()<0.5;
    const X=retry(()=>{ const pick=[]; for(const d of shuffle(DIM)){ if(!pick.some(p=>p.g===d.g)) pick.push(d); if(pick.length===4) break; }
        return pick.map(d=>{ const S=Math.round((d.b-d.a)/d.r), n=nbits(S+1); return {...d,S,n,o:Math.ceil(n/8)}; }); },
      X=>X.every(d=>farPow(d.S)&&farPow(d.S+1))&&(X.reduce((s,d)=>s+d.o,0)<=8)===want);
    const tot=X.reduce((s,d)=>s+d.o,0);
    return [{fig:f2_cod_can({names:X.map(d=>d.g)}),data:table(["Grandeur","Étendue","Résolution"],X.map(d=>[d.g,`${nm(d.a)} à ${nf(d.b)} ${d.u}`,`${nf(d.r,4)} ${d.u}`])),
        ctx:"Un module embarqué envoie ces quatre mesures sur un bus CAN. Chaque mesure est codée par l'entier N = (valeur − minimum) / résolution, sur le nombre minimal de bits, puis rangée dans un nombre entier d'octets.",
        q:"Combien d'octets de données faut-il au total pour les quatre mesures ?",type:"num",ans:tot,tolA:0,unit:"octets",
        expl:`${X.map(d=>`${d.g} : ${nf(d.S)} pas, ${nf(d.S+1)} valeurs → ${d.n} bits → ${d.o} octet${d.o>1?"s":""}`).join(" ; ")}. Total : ${F(`${tot} octets`)}.`},
      {ctx:"Une trame CAN classique transporte au plus 8 octets de données.",q:"Une seule trame CAN suffit-elle pour envoyer les quatre mesures ?",type:"ch",ch:ON,ok:tot<=8?0:1,
        expl:`${tot} octets ${tot<=8?"≤":">"} 8 octets : ${tot<=8?"une seule trame suffit.":"il faut deux trames, ou dégrader la résolution d'une mesure."}`}]; },
  /* masques dans un programme : forcer, effacer ou tester un bit */
  ()=>{ const k=R(1,7), M=1<<k, t=R(0,2), e0=retry(()=>R(0x21,0xDE),e=>t===0?((e>>k)&1)===0:t===1?((e>>k)&1)===1:true);
    const S=rnd([["le voyant de défaut","l'octet de commande des voyants"],["le ventilateur","l'octet de commande des sorties"],["l'électrovanne","le registre des sorties"]]);
    if(t===0){ const r=e0|M;
      return [{fig:fx_cod_reg({v:e0,hi:[k]}),ctx:`Le bit b${k} de la variable etat (${S[1]}) commande ${S[0]}. La figure montre son contenu à un instant.`,q:`Quelle instruction met le bit b${k} à 1 sans modifier les autres bits ?`,type:"ch",...mcx(cd(`etat = etat | ${H(M)}`),[cd(`etat = etat & ${H(M)}`),cd(`etat = ${H(M)}`),cd(`etat = etat | ${k}`)]),
          expl:`${F("x | masque")} force à 1 les bits placés en face des 1 du masque et laisse les autres intacts. Masque de b${k} : ${P2(k)} = ${M} = ${H(M)} = ${B(M)}. « & » effacerait les autres bits, « etat = ${H(M)} » les écraserait, « | ${k} » confond le rang du bit et le masque.`},
        {fig:code(pl([`etat = ${H(e0)}`,`etat = etat | ${H(M)}`,"print(etat)"])),q:"Quelle valeur décimale ce programme affiche-t-il ?",type:"num",ans:r,tolA:0,unit:"",
          expl:`${B(e0)} OU ${B(M)} = ${B(r)} = ${H(r)} = ${F(r)}.`}]; }
    if(t===1){ const nm=255^M, r=e0&nm;
      return [{fig:fx_cod_reg({v:e0,hi:[k]}),ctx:`Le bit b${k} de la variable etat (${S[1]}) commande ${S[0]}. La figure montre son contenu à un instant.`,q:`Quelle instruction met le bit b${k} à 0 sans modifier les autres bits ?`,type:"ch",...mcx(cd(`etat = etat & ${H(nm)}`),[cd(`etat = etat & ${H(M)}`),cd(`etat = etat | ${H(nm)}`),cd(`etat = ${H(nm)}`)]),
          expl:`${F("x & masque")} garde les bits placés en face des 1 du masque et met à 0 ceux placés en face des 0. Pour n'effacer que b${k}, le masque a un 0 en b${k} et des 1 ailleurs : ${B(nm)} = ${H(nm)}.`},
        {fig:code(pl([`etat = ${H(e0)}`,`etat = etat & ${H(nm)}`,"print(etat)"])),q:"Quelle valeur décimale ce programme affiche-t-il ?",type:"num",ans:r,tolA:0,unit:"",
          expl:`${B(e0)} ET ${B(nm)} = ${B(r)} = ${H(r)} = ${F(r)}.`}]; }
    const on=((e0>>k)&1)===1, dv=rnd(["le moteur","la pompe","le capteur de niveau"]);
    return [{fig:fx_cod_reg({v:null,hi:[k]}),ctx:`Le bit b${k} de la variable etat vaut 1 quand ${dv} est en défaut ; les autres bits servent à d'autres informations.`,q:`Quelle condition est vraie seulement quand le bit b${k} vaut 1, quels que soient les autres bits ?`,type:"ch",...mcx(cd(`if etat & ${H(M)}:`),[cd(`if etat == ${H(M)}:`),cd(`if etat | ${H(M)}:`),cd(`if etat & ${k}:`)]),
        expl:`etat & ${H(M)} vaut ${H(M)} (non nul, donc vrai) si b${k} = 1, et 0 (faux) sinon. « == » exige en plus que tous les autres bits soient à 0 ; « | » donne toujours un résultat non nul ; « & ${k} » teste d'autres bits.`},
      {fig:code(pl([`etat = ${H(e0)}`,`if etat & ${H(M)}:`,'    print("Défaut")',"else:",'    print("OK")'])),q:"Quel message ce programme affiche-t-il ?",type:"ch",ch:["Défaut","OK"],ok:on?0:1,
        expl:`${B(e0)} ET ${B(M)} = ${B(e0&M)} : ${on?"résultat non nul, la condition est vraie → « Défaut ».":"résultat nul, la condition est fausse → « OK »."}`}]; },
  /* codeur incrémental et compteur 16 bits : débordement sur la course */
  ()=>{ const want=Math.random()<0.5;
    const [p,pas,Cc]=retry(()=>[rnd([100,200,256,360,500,512,1000,1024]),rnd([2,4,5,8,10]),rnd([200,300,400,500,600,800,1000,1200])],([p,pas,Cc])=>{ if(Cc%pas) return false; const imp=Cc/pas*p; return far(imp,65536,0.05)&&imp>15000&&imp<250000&&(imp<=65535)===want; });
    const tours=Cc/pas, imp=tours*p, ok=imp<=65535, nb=nbits(imp+1);
    return [{fig:f2_cod_axe({p,pas,C:Cc}),ctx:`Un axe linéaire est entraîné par une vis de pas ${pas} mm (un tour de vis fait avancer l'axe de ${pas} mm). Un codeur incrémental de ${p} impulsions par tour, monté sur la vis, est relié à un compteur non signé sur 16 bits. La course de l'axe est de ${nf(Cc)} mm.`,
        q:"Combien d'impulsions le codeur délivre-t-il sur toute la course ?",type:"num",ans:imp,tolA:0,unit:"impulsions",
        expl:`Nombre de tours de vis : ${nf(Cc)} / ${pas} = ${nf(tours)}. Impulsions : ${nf(tours)} × ${p} = ${F(nf(imp))}.`},
      {q:"Le compteur de 16 bits peut-il suivre toute la course sans déborder ?",type:"ch",ch:ON,ok:ok?0:1,
        expl:`Un compteur non signé de 16 bits va de 0 à ${P2(16)} − 1 = 65 535. ${nf(imp)} ${ok?"≤":">"} 65 535 : ${ok?"il suffit.":`il déborderait ; il faut au moins ${nb} bits (${P2(nb)} = ${nf(2**nb)}), en pratique un compteur de 32 bits.`}`}]; },
  /* vidéo sur carte mémoire */
  ()=>{ const want=Math.random()<0.5;
    const X=retry(()=>{ const [Lx,Ly]=rnd([[1280,720],[1920,1080],[640,480]]), fps=rnd([25,30]), k=rnd([10,20,50]), C=rnd([16,32,64,128]), Dq=rnd([30,60,90,120,180]);
        const img=Lx*Ly*3/1e6, deb=img*fps/k, dur=C*1000/deb/60; return {Lx,Ly,fps,k,C,Dq,img,deb,dur}; },
      X=>far(X.dur,X.Dq,0.05)&&(X.dur>=X.Dq)===want&&X.dur>X.Dq/5&&X.dur<X.Dq*5);
    return [{fig:f2_cod_video(X),ctx:`Une caméra embarquée filme en ${nf(X.Lx)} × ${nf(X.Ly)} pixels, 24 bits par pixel, ${X.fps} images par seconde. La compression divise la taille des images par ${X.k}. On prend 1 Mo = 10⁶ octets et 1 Go = 10⁹ octets.`,
        q:"Quel débit de données, en Mo/s, la caméra écrit-elle sur la carte mémoire après compression ?",type:"num",ans:X.deb,tolR:0.02,unit:"Mo/s",
        expl:`Une image : ${nf(X.Lx)} × ${nf(X.Ly)} × 3 octets = ${nf(X.Lx*X.Ly*3)} octets = ${nf(X.img,3)} Mo. ${F(`débit = ${nf(X.img,3)} × ${X.fps} / ${X.k}`)} = ${F(`${s3(X.deb)} Mo/s`)}.`},
      {ctx:`La carte mémoire a une capacité de ${X.C} Go.`,q:"Quelle durée de vidéo, en minutes, cette carte peut-elle contenir ?",type:"num",ans:X.dur,tolR:0.02,unit:"min",
        expl:`${X.C} Go = ${nf(X.C*1000)} Mo. ${F("durée = capacité / débit")} = ${nf(X.C*1000)} / ${nf(X.deb,3)} = ${nf(X.dur*60,0)} s, soit ${F(`${s3(X.dur)} min`)}.`},
      {ctx:`Exigence : « enregistrer au moins ${X.Dq} min de vidéo ».`,q:"L'exigence est-elle satisfaite avec cette carte ?",type:"ch",ch:ON,ok:want?0:1,
        expl:`${s3(X.dur)} min ${want?"≥":"<"} ${X.Dq} min : ${want?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faut une carte plus grande ou une compression plus forte."}`}]; },
  /* liaison série : débit minimal et débit normalisé */
  ()=>{ const std=[9600,19200,38400,57600,115200];
    const [N,T]=retry(()=>[rnd([8,10,12,16,20,24,32]),rnd([2,5,10,20,50,100])],([N,T])=>{ const q=N*10*1000/T, i=std.findIndex(s=>s>=q); return i>=0&&std[i]>=q*1.03&&(i===0?q>=std[0]*0.4:std[i-1]<=q*0.97); });
    const req=N*10*1000/T, i=std.findIndex(s=>s>=req);
    return [{fig:f2_cod_period({N,T}),ctx:`Un capteur envoie une trame de ${N} octets toutes les ${T} ms sur une liaison série au format 8N1 (10 bits sur la ligne par octet).`,q:"Quel débit minimal, en bit/s, la liaison doit-elle assurer ?",type:"num",ans:req,tolR:0.02,unit:"bit/s",
        expl:`Bits par trame : ${N} × 10 = ${N*10} bits, à envoyer en ${T} ms. ${F("débit = bits / durée")} = ${N*10} / ${nf(T/1000,3)} = ${F(`${s3(req)} bit/s`)}.`},
      {q:"Quel est le plus petit débit normalisé qui convient ?",type:"ch",ch:std.map(s=>`${nf(s)} bit/s`),ok:i,
        expl:`Il faut au moins ${s3(req)} bit/s : ${i>0?`${nf(std[i-1])} bit/s est trop faible, `:""}${F(`${nf(std[i])} bit/s`)} est le plus petit débit normalisé qui convient.`}]; },
  /* seuil d'alarme à écrire en hexadécimal dans un programme */
  ()=>{ const C=rnd([
      {s:"Le capteur de température d'un four",rel:"N = 10 × T (T en °C)",u:"°C",S:[150,180,200,220,250],f:x=>10*x,t:x=>`10 × ${x}`},
      {s:"Une sonde de niveau d'eau",rel:"N = 20 × h (h en cm)",u:"cm",S:[35,48,60,75,90,120],f:x=>20*x,t:x=>`20 × ${x}`},
      {s:"Un capteur de pression",rel:"N = 400 × p (p en bar)",u:"bar",S:[2.5,3,4.5,6,7.5],f:x=>400*x,t:x=>`400 × ${nf(x)}`},
      {s:"Le capteur de température d'une batterie",rel:"N = 16 × (T + 40) (T en °C)",u:"°C",S:[45,50,55,60],f:x=>16*(x+40),t:x=>`16 × (${x} + 40)`}]);
    const Sv=rnd(C.S), N=C.f(Sv), wr=`0x${N}`, rv=parseInt(hx(N,3).split("").reverse().join(""),16);
    const fig=code(pl([`# ${C.rel}`,`# alarme au-dessus de ${nf(Sv)} ${C.u}`,"N = lire_capteur()","if N > ___:","    alarme()"]));
    return [{fig,ctx:`${C.s} fournit une mesure brute N sur 12 bits, avec ${C.rel}. Le programme doit déclencher une alarme au-dessus de ${nf(Sv)} ${C.u}.`,q:"Quelle valeur de N correspond au seuil d'alarme ?",type:"num",ans:N,tolA:0,unit:"",
        expl:`N = ${C.t(Sv)} = ${F(nf(N))}.`},
      {fig,q:"Quelle constante hexadécimale faut-il écrire à la place de ___ ?",type:"ch",...mcx(H(N,3),[wr,H(rv,3),H(N+16,3),H(N-1,3)]),grid:true,
        expl:`${nf(N)} = ${Math.floor(N/256)} × 256 + ${Math.floor(N%256/16)} × 16 + ${N%16}, d'où ${F(H(N,3))}. Écrire ${wr} serait faux : ${wr} = ${nf(parseInt(String(N),16))} en décimal.`}]; },
  /* octet de contrôle (somme modulo 256) */
  ()=>{ const err=Math.random()<0.5, d=retry(()=>[R(1,30),R(0x10,0x40),R(0,255),R(0,255),R(0,255)],d=>d.reduce((s,x)=>s+x,0)>300), ck=d.reduce((s,x)=>s+x,0)&255, rx=d.slice();
    if(err){ const i=R(2,4); rx[i]^=1<<R(0,7); }
    const S=rx.reduce((s,x)=>s+x,0), ok=(S&255)===ck;
    const fig=fx_cod_trame({b:[...rx,ck].map(x=>hx(x)),f:[{a:0,z:0,t:"Adr."},{a:1,z:1,t:"Cmd"},{a:2,z:4,t:"Données (3 octets)"},{a:5,z:5,t:"Ctrl",q:1}],cap:"Trame reçue, octets en hexadécimal"});
    return [{fig,ctx:"L'octet de contrôle (Ctrl) vaut la somme des 5 octets qui le précèdent, dont on ne garde que l'octet de poids faible (reste de la division par 256).",
        q:"Calcule la somme, en décimal, des 5 octets reçus avant l'octet de contrôle.",type:"num",ans:S,tolA:0,unit:"",
        expl:`${rx.map(x=>`${H(x)} = ${x}`).join(" ; ")}. Somme : ${rx.join(" + ")} = ${F(nf(S))}.`},
      {q:"La trame reçue est-elle cohérente avec son octet de contrôle ?",type:"ch",ch:["Oui, la trame est acceptée","Non, une erreur est détectée"],ok:ok?0:1,
        expl:`${nf(S)} = ${Math.floor(S/256)} × 256 + ${S&255} : l'octet de poids faible vaut ${S&255} = ${H(S&255)}. Octet de contrôle reçu : ${H(ck)}. ${ok?"Ils sont égaux : la trame est acceptée.":"Ils diffèrent : un octet a été altéré, la trame est rejetée."}`}]; },
  /* adresse IP et masque de sous-réseau (ET logique) */
  ()=>{ const m=rnd([128,192,224,240]), h=Math.log2(256-m), hosts=2**h-2, a=retry(()=>R(1,254),a=>(a&m)>0&&(a&(255-m))!==0&&(a&(255-m))!==255-m), net=a&m, sub=R(0,20), want=Math.random()<0.5;
    const Neq=retry(()=>R(Math.max(3,Math.round(hosts*0.4)),Math.round(hosts*1.8)),n=>far(n,hosts,0.05)&&(n<=hosts)===want), bigger=m===128?"0":String((m<<1)&255);
    return [{fig:f2_cod_reseau({sub,a,m}),ctx:`Un automate a pour adresse IP 192.168.${sub}.${a}, avec le masque de sous-réseau 255.255.255.${m}.`,q:"L'adresse du réseau s'obtient par un ET logique bit à bit entre l'adresse et le masque. Quel est son dernier octet ?",type:"num",ans:net,tolA:0,unit:"",
        expl:`Seul le dernier octet est concerné : ${a} = ${B(a)} et ${m} = ${B(m)}. ET bit à bit : ${B(net)} = ${F(net)}. Adresse du réseau : 192.168.${sub}.${net}.`},
      {q:"Combien d'équipements peut-on adresser dans ce sous-réseau (on exclut l'adresse du réseau et l'adresse de diffusion) ?",type:"num",ans:hosts,tolA:0,unit:"",
        expl:`Le masque laisse ${h} bits à 0 pour numéroter les machines : ${P2(h)} = ${2**h} adresses, moins les 2 réservées : ${F(hosts)}.`},
      {ctx:`L'installation compte ${Neq} équipements à relier à ce sous-réseau (capteurs, actionneurs, poste de supervision).`,q:"Ce sous-réseau peut-il accueillir tous les équipements ?",type:"ch",ch:ON,ok:want?0:1,
        expl:`${Neq} ${want?"≤":">"} ${hosts} : ${want?"le sous-réseau suffit.":`le sous-réseau est trop petit ; il faut un masque avec moins de bits à 1, par exemple 255.255.255.${bigger}.`}`}]; },
  /* choix du codage d'une température : plage couverte ou dépassement */
  ()=>{ const want=Math.random()<0.5;
    const X=retry(()=>{ const Fm=rnd([{t:"signée sur 8 bits",n:8,s:1},{t:"non signée sur 8 bits",n:8,s:0},{t:"signée sur 16 bits",n:16,s:1},{t:"non signée sur 16 bits",n:16,s:0}]), r=rnd([1,0.5,0.1,0.01]), P=rnd(REQT);
        const Nmax=Fm.s?2**(Fm.n-1)-1:2**Fm.n-1, Nmin=Fm.s?-(2**(Fm.n-1)):0; return {Fm,r,P,Nmax,Nmin,max:Nmax*r,min:Nmin*r}; },
      X=>{ const {P,max,min,Fm,r}=X, ok=P.a>=min&&P.b<=max; return ok===want&&max>=5&&far(max,P.b,0.05)&&(P.a>=0||min===0||far(-min,-P.a,0.05))&&(Fm.n===16||r>tolP(max)); });
    const {Fm,r,P,Nmax,Nmin,max,min}=X, ok=want, why=[];
    if(P.b>max) why.push(`la température maximale ${nf(P.b)} °C dépasse ${nf(max,4)} °C`);
    if(P.a<min) why.push(min===0?`les températures négatives (jusqu'à ${nm(P.a)} °C) ne sont pas codables en non signé`:`${nm(P.a)} °C est en dessous de ${nm(min,4)} °C`);
    return [{fig:f2_cod_codT({n:Fm.n,s:Fm.s,r,ic:P.ic,lab:P.n}),ctx:`Un programme range la température ${P.sys} dans une variable ${Fm.t}, avec une résolution de ${nf(r,4)} °C : la valeur stockée est N = T / ${nf(r,4)}.`,
        q:"Quelle est la plus haute température que ce codage peut représenter ?",type:"num",ans:max,tolA:r/2,unit:"°C",
        expl:`${Fm.s?`Signée sur ${Fm.n} bits : N va de ${nm(Nmin)} à ${P2(Fm.n-1)} − 1 = ${nf(Nmax)}.`:`Non signée sur ${Fm.n} bits : N va de 0 à ${P2(Fm.n)} − 1 = ${nf(Nmax)}.`} ${F(`Tmax = ${nf(Nmax)} × ${nf(r,4)}`)} = ${F(`${nf(max,4)} °C`)}${ok3(max)?"":`, soit environ ${s3(max)} °C`}.`},
      {ctx:`La température ${P.sys} peut varier de ${nm(P.a)} °C à ${nf(P.b)} °C.`,q:"Ce codage permet-il de représenter toute cette plage sans dépassement de capacité ?",type:"ch",ch:ON,ok:ok?0:1,
        expl:`Plage codable : de ${nm(min,4)} °C à ${nf(max,4)} °C. ${ok?`Elle contient la plage de ${nm(P.a)} °C à ${nf(P.b)} °C : le codage convient.`:`Non : ${why.join(" ; ")}.`}`}]; },
  /* fichier texte CSV : taille d'une ligne, puis capacité de la mémoire */
  ()=>{ const want=Math.random()<0.5, p2=n=>String(n).padStart(2,"0");
    const X=retry(()=>{ const hms=`${p2(R(0,23))}:${p2(R(0,59))}:${p2(R(0,59))}`, Tt=`${R(10,35)}.${R(0,9)}`, Hm=String(R(20,95));
        const line=rnd([`${hms};${Tt};${Hm}`,`${p2(R(1,28))}/${p2(R(1,12))};${hms};${Tt};${Hm}`,`${p2(R(1,28))}/${p2(R(1,12))};${hms};${Tt}`]);
        const Te=rnd([10,15,30,60,120,300]), Cap=rnd([256,512,1024,2048]), Dj=rnd([7,14,30,60,90,365]), oct=line.length+2, perDay=86400/Te*oct/1000;
        return {line,oct,Te,Cap,Dj,perDay,need:perDay*Dj}; },
      X=>far(X.need,X.Cap,0.05)&&(X.need<=X.Cap)===want&&X.need>X.Cap/6&&X.need<X.Cap*6);
    return [{fig:code(X.line),ctx:"Un enregistreur ajoute une ligne de texte par mesure dans un fichier, sur le modèle de la ligne ci-contre (toutes les lignes ont la même longueur). Chaque caractère est codé en ASCII sur 1 octet, et chaque ligne se termine par 2 caractères invisibles de fin de ligne (CR et LF).",
        q:"Combien d'octets une ligne occupe-t-elle dans le fichier ?",type:"num",ans:X.oct,tolA:0,unit:"octets",
        expl:`La ligne affichée compte ${X.line.length} caractères (chiffres et séparateurs « ; », « : », « / », « . » compris), plus 2 caractères de fin de ligne : ${F(`${X.oct} octets`)}.`},
      {ctx:`Une mesure est enregistrée toutes les ${X.Te} s ; la mémoire disponible est de ${nf(X.Cap)} ko (1 ko = 1 000 octets).`,q:`Cette mémoire permet-elle d'enregistrer ${X.Dj} jours de mesures ?`,type:"ch",ch:ON,ok:want?0:1,
        expl:`Lignes par jour : 86 400 / ${X.Te} = ${nf(86400/X.Te)}, soit ${nf(86400/X.Te)} × ${X.oct} = ${nf(86400/X.Te*X.oct)} octets ≈ ${s3(X.perDay)} ko par jour. Pour ${X.Dj} jours : ${s3(X.need)} ko ${want?"≤":">"} ${nf(X.Cap)} ko : ${want?"la mémoire suffit.":"la mémoire ne suffit pas."}`}]; },
  /* repérer l'erreur de raisonnement d'un élève */
  ()=>{ const t=R(0,6);
    if(t===0){ const d1=R(2,9), d0=R(1,9), v=16*d1+d0;
      return {fig:f2_cod_eleve(T(110,46,"registre","v-cap","middle")+T(56,87,"0x","v-lab","end")+f2_cod_row(62,62,48,40,[String(d1),String(d0)]),`« 0x${d1}${d0} vaut ${d1}${d0} en décimal. »`),ctx:`Un registre contient la valeur 0x${d1}${d0}.`,q:`Un élève affirme : « 0x${d1}${d0} vaut ${d1}${d0} en décimal ». Que penses-tu de sa réponse ?`,type:"ch",
        ...mcx(`Elle est fausse : 0x${d1}${d0} = ${d1} × 16 + ${d0} = ${v}`,[`Elle est juste : il n'y a pas de lettre, donc c'est du décimal`,`Elle est fausse : 0x${d1}${d0} = ${d1} × 10 + ${d0} × 16 = ${10*d1+16*d0}`,`Elle est fausse : 0x${d1}${d0} = ${d1} + ${d0} = ${d1+d0}`]),
        expl:`Le préfixe 0x signale l'hexadécimal, même sans lettre : ${F(`0x${d1}${d0} = ${d1} × 16 + ${d0} = ${v}`)}.`}; }
    if(t===1){ const c=R(0x81,0xFB), v=c-256;
      return {fig:f2_cod_eleve(f2_cod_ic("thermo",40,84)+T(40,128,"capteur","v-cap","middle")+f2_cod_fl(58,84,96,84)+`<rect x="100" y="66" width="84" height="36" rx="4" class="v-box"/>`+T(142,90,H(c),"v-lab","middle")+T(142,56,"octet reçu","v-cap","middle")+T(142,120,"entier signé sur 8 bits","v-sm","middle"),`« L'octet ${H(c)}, ça fait ${c} °C. »`),ctx:"Un capteur de température transmet un entier signé sur 8 bits (complément à deux), en °C.",q:`Pour l'octet reçu ${H(c)}, un élève annonce « ${c} °C ». Que penses-tu de sa réponse ?`,type:"ch",
        ...mcx(`Elle est fausse : le bit de poids fort vaut 1, la température est ${c} − 256 = ${nm(v)} °C`,[`Elle est juste : ${H(c)} = ${c}`,`Elle est fausse : la température est −${c} °C`,`Elle est fausse : la température est ${c} − 128 = ${c-128} °C`]),
        expl:`${H(c)} = ${B(c)} : bit de poids fort à 1, nombre négatif. ${F(`valeur = ${c} − 256 = ${nm(v)} °C`)}.`}; }
    if(t===2){ const hi=R(1,9), lo=R(16,250), N=hi*256+lo, W=lo*256+hi;
      return {fig:f2_cod_eleve(T(108,40,"ordre de réception","v-cap","middle")+f2_cod_row(36,68,72,40,[H(hi),H(lo)],{top:["1er reçu","2e reçu"],bot:["poids fort","poids faible"]}),`« N = ${lo} × 256 + ${hi} = ${nf(W)} »`),ctx:`Deux octets sont reçus, octet de poids fort en premier : ${H(hi)} puis ${H(lo)}.`,q:`Un élève calcule N = ${lo} × 256 + ${hi} = ${nf(W)}. Que penses-tu de son calcul ?`,type:"ch",
        ...mcx(`Il est faux : le premier octet est le poids fort, N = ${hi} × 256 + ${lo} = ${nf(N)}`,["Il est juste : on commence toujours par le dernier octet reçu",`Il est faux : N = ${hi} + ${lo} = ${hi+lo}`,`Il est faux : N = ${hi} × 16 + ${lo} = ${hi*16+lo}`]),
        expl:`${F("N = fort × 256 + faible")} = ${hi} × 256 + ${lo} = ${nf(N)}. L'élève a inversé les rôles des deux octets.`}; }
    if(t===3){ const n=rnd([8,10,12,16]), N=2**n;
      const w=Math.min(22,184/n);
      return {fig:f2_cod_eleve(T(110,48,`compteur de ${n} bits`,"v-cap","middle")+f2_cod_row(110-n*w/2,62,w,30,Array(n).fill("1"),{sm:true})+T(110,116,"ici, tous ses bits valent 1","v-cap","middle"),`« Le maximum du compteur, c'est ${nf(N)}. »`),ctx:`Un compteur est un entier non signé sur ${n} bits.`,q:`Un élève affirme : « la plus grande valeur du compteur est ${nf(N)} ». Que penses-tu de sa réponse ?`,type:"ch",
        ...mcx(`Elle est fausse : il y a ${nf(N)} valeurs, de 0 à ${nf(N-1)}`,[`Elle est juste : ${P2(n)} = ${nf(N)}`,`Elle est fausse : la plus grande valeur est ${nf(N/2)}`,`Elle est fausse : la plus grande valeur est ${nf(N+1)}`]),
        expl:`${P2(n)} = ${nf(N)} est le nombre de valeurs ; comme on commence à 0, la plus grande est ${F(`${P2(n)} − 1 = ${nf(N-1)}`)}.`}; }
    if(t===4){ const o=rnd([1500,2500,4000,6000,12500]);
      return {fig:f2_cod_eleve(f2_cod_ic("fichier",52,84)+T(52,126,"mesures.csv","v-cap","middle")+T(140,80,`${nf(o)} octets`,"v-lab s","middle")+T(140,100,"1 ko = 1 000 octets","v-cap","middle"),`« ${nf(o)} octets, ça fait ${nf(o*8/1000)} ko. »`),ctx:"Un fichier de mesures est stocké sur une carte mémoire ; on prend 1 ko = 1 000 octets.",q:`Le fichier contient ${nf(o)} octets. Un élève écrit qu'il occupe ${nf(o*8/1000)} ko. Que penses-tu de sa réponse ?`,type:"ch",
        ...mcx(`Elle est fausse : il a compté des bits ; ${nf(o)} octets = ${nf(o/1000)} ko`,["Elle est juste : 1 octet = 8 bits, donc on multiplie par 8",`Elle est fausse : ${nf(o)} octets = ${nf(o*1000)} ko`,`Elle est fausse : ${nf(o)} octets = ${nf(o/8)} ko`]),
        expl:`${nf(o)} octets = ${nf(o*8)} bits : l'élève a converti en bits avant de diviser par 1 000. ${F(`${nf(o)} / 1 000 = ${nf(o/1000)} ko`)}.`}; }
    if(t===5){ const D=rnd([9600,19200,38400,115200]);
      return {fig:f2_cod_eleve(f2_cod_ic("puce",44,88)+T(44,126,"émetteur","v-cap","middle")+f2_cod_ic("puce",176,88)+T(176,126,"récepteur","v-cap","middle")+L(76,88,144,88,"v-inf","d")+T(110,58,`${nf(D)} bit/s`,"v-lab s","middle")+T(110,152,"format 8N1","v-cap","middle"),`« Elle transmet ${nf(D/8)} octets de données par seconde. »`),ctx:`Une liaison série au format 8N1 fonctionne à ${nf(D)} bit/s.`,q:`Un élève affirme qu'elle transmet au plus ${nf(D/8)} octets de données par seconde. Que penses-tu de sa réponse ?`,type:"ch",
        ...mcx(`Elle est fausse : chaque octet occupe 10 bits (start + 8 + stop), soit ${nf(D/10)} octets par seconde`,["Elle est juste : 1 octet = 8 bits",`Elle est fausse : la liaison transmet ${nf(D)} octets par seconde`,`Elle est fausse : chaque octet occupe 9 bits, soit ${nf(Math.floor(D/9))} octets par seconde`]),
        expl:`En 8N1, un octet de données occupe ${F("1 + 8 + 1 = 10 bits")} sur la ligne : ${nf(D)} / 10 = ${nf(D/10)} octets par seconde au plus.`}; }
    const V=retry(()=>R(40,900),V=>farPow(V)&&V>2**nbits(V)*0.55), n=nbits(V);
    let ax=T(110,48,"axe linéaire","v-cap","middle")+L(20,96,200,96)+`<rect x="92" y="72" width="36" height="18" rx="3" class="v-block"/>`+T(110,124,`${V} positions à coder`,"v-cap","middle");
    for(let x=26;x<=194;x+=12) ax+=L(x,96,x,102,"v-thin");
    return {fig:f2_cod_eleve(ax,`« ${n-1} bits suffisent pour ${V} valeurs. »`),ctx:`Il faut coder ${V} valeurs différentes (par exemple ${V} positions d'un axe).`,q:`Un élève choisit un codage sur ${n-1} bits. Que penses-tu de son choix ?`,type:"ch",
      ...mcx(`Il est insuffisant : ${P2(n-1)} = ${nf(2**(n-1))} < ${V}, il faut ${n} bits`,[`Il convient : ${n-1} bits suffisent pour ${V} valeurs`,`Il est insuffisant : il faut ${V} bits, un par valeur`,`Il est insuffisant : il faut ${n+1} bits`]),
      expl:`Sur ${n-1} bits : ${P2(n-1)} = ${nf(2**(n-1))} valeurs seulement. ${F(`${P2(n)} = ${nf(2**n)} ≥ ${V}`)} : il faut ${n} bits.`}; }
 ]
};
})();
