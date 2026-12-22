/* SI Papara — réservoir de questions « ener-stockage » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoir : ener-stockage (séparé de stockage_moteur.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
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

/* ===== figures f2_sto_ : objets concrets (batteries, appareils, véhicules) pour illustrer les questions ===== */
const f2_sto_n=v=>(+v).toFixed(1);
/* gabarit de chemin : les nombres interpolés sont arrondis au dixième */
const f2_sto_d=(s,...v)=>s.reduce((a,t,i)=>a+t+(i<v.length?(typeof v[i]==="number"?f2_sto_n(v[i]):v[i]):""),"");
const f2_sto_R=(x,y,w,h,c="v-box",rx=3,st)=>`<rect x="${f2_sto_n(x)}" y="${f2_sto_n(y)}" width="${f2_sto_n(w)}" height="${f2_sto_n(h)}" rx="${rx}" class="${c}"${st?` style="${st}"`:""}/>`;
const f2_sto_O=(x,y,r,c="v-wheel",st)=>`<circle cx="${f2_sto_n(x)}" cy="${f2_sto_n(y)}" r="${r}" class="${c}"${st?` style="${st}"`:""}/>`;
const f2_sto_E=(x,y,rx,ry,c="v-ink",st)=>`<ellipse cx="${f2_sto_n(x)}" cy="${f2_sto_n(y)}" rx="${f2_sto_n(rx)}" ry="${f2_sto_n(ry)}" class="${c}"${st?` style="${st}"`:""}/>`;
const f2_sto_P=(d,c="v-ink",st)=>`<path d="${d}" class="${c}"${st?` style="${st}"`:""}/>`;
/* trait épais à bouts ronds (structure d'un objet) */
const f2_sto_W=(x1,y1,x2,y2,w=2.6)=>`<line x1="${f2_sto_n(x1)}" y1="${f2_sto_n(y1)}" x2="${f2_sto_n(x2)}" y2="${f2_sto_n(y2)}" class="v-ink" style="stroke-width:${w};stroke-linecap:round"/>`;
const f2_sto_PL=(pts,c="v-ink",m)=>`<polyline points="${pts.map(p=>f2_sto_n(p[0])+","+f2_sto_n(p[1])).join(" ")}" class="${c}"${m?` marker-end="url(#m-${m})"`:""}/>`;
/* indice : f2_sto_i("E","u"," = ?") */
const f2_sto_i=(a,b,r="")=>`${a}<tspan dy="4" font-size="72%">${b}</tspan><tspan dy="-4">${r}</tspan>`;
/* texte cherché, en orange, au milieu d'un texte ordinaire */
const f2_sto_q=t=>`<tspan class="v-lab c s">${t}</tspan>`;
/* charge stockée : remplissage bleu translucide */
const f2_sto_fill=(x,y,w,h)=>h>0.5&&w>0.5?f2_sto_R(x,y,w,h,"m-a",2,"fill-opacity:.3"):"";
/* hachures obliques dans un rectangle */
function f2_sto_hach(x,y,w,h,st=7){ let s=""; for(let k=st;k<w+h;k+=st){ const t0=Math.max(0,k-w), t1=Math.min(h,k); if(t1>t0) s+=L(x+k-t0,y+t0,x+k-t1,y+t1,"v-hatch"); } return s; }
const f2_sto_vcote=(x,y1,y2)=>`<line x1="${f2_sto_n(x)}" y1="${f2_sto_n(y1)}" x2="${f2_sto_n(x)}" y2="${f2_sto_n(y2)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
const f2_sto_hcote=(x1,x2,y)=>`<line x1="${f2_sto_n(x1)}" y1="${f2_sto_n(y)}" x2="${f2_sto_n(x2)}" y2="${f2_sto_n(y)}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`;
/* batterie debout (boîtier x, y, w, h ; borne au-dessus) : o.fill part chargée (bleu, depuis le bas), o.res réserve hachurée en bas */
function f2_sto_batV(x,y,w,h,o={}){
  const bw=Math.max(10,w*0.34); let s=f2_sto_R(x+(w-bw)/2,y-7,bw,8,"v-box",2)+f2_sto_R(x,y,w,h,o.cls||"v-box",6);
  const ix=x+4, iw=w-8, iy=y+4, ih=h-8;
  if(o.fill) s+=f2_sto_fill(ix,iy+ih*(1-o.fill),iw,ih*o.fill);
  if(o.res) s+=f2_sto_hach(ix,iy+ih*(1-o.res),iw,ih*o.res);
  return s;
}
/* batterie couchée (borne à droite) : o.fill part chargée, depuis la gauche */
function f2_sto_batH(x,y,w,h,o={}){
  const bh=Math.max(8,h*0.4); let s=f2_sto_R(x+w-1,y+(h-bh)/2,6,bh,"v-box",2)+f2_sto_R(x,y,w,h,o.cls||"v-box",4);
  if(o.fill) s+=f2_sto_fill(x+3,y+3,(w-6)*o.fill,h-6);
  return s;
}
/* batterie à deux bornes : lignes de texte sur la face avant */
function f2_sto_batBox(x,y,w,h,lines,o={}){
  const pw=Math.max(10,w*0.13);
  let s=f2_sto_R(x+w*0.2-pw/2,y-9,pw,10,"v-box",2)+f2_sto_R(x+w*0.8-pw/2,y-9,pw,10,"v-box",2)+f2_sto_R(x,y,w,h,o.cls||"v-body",6);
  if(o.pm!==false) s+=T(x+w*0.2,y-13,"−","v-lab s","middle")+T(x+w*0.8,y-13,"+","v-lab s","middle");
  const lh=o.lh||18; if(lines&&lines.length) s+=multi(x+w/2,y+h/2-(lines.length-1)*lh/2+5,lines,o.tc||"v-lab","middle",lh);
  return s;
}
/* cylindre debout (supercondensateur), centre x, haut y */
function f2_sto_can(x,y,w,h,o={}){
  const rx=w/2, ry=Math.max(3,Math.min(8,w*0.16)), d=f2_sto_d; let s="";
  if(o.bornes!==false) s+=f2_sto_W(x-rx*0.45,y,x-rx*0.45,y-ry-5,2)+f2_sto_W(x+rx*0.45,y,x+rx*0.45,y-ry-5,2);
  return s+f2_sto_P(d`M${x-rx} ${y} L${x-rx} ${y+h} A${rx} ${ry} 0 0 0 ${x+rx} ${y+h} L${x+rx} ${y} Z`,o.cls||"v-body")+f2_sto_E(x,y,rx,ry,"v-box");
}
/* cylindre couché (cellule, supercondensateur) : borne − à gauche, borne + à droite */
function f2_sto_canH(x,y,w,h,o={}){
  const ry=h/2, rx=Math.max(4,Math.min(10,h*0.16)), d=f2_sto_d;
  let s=f2_sto_R(x-rx-7,y+h/2-7,9,14,"v-box",2)+f2_sto_R(x+w+rx-2,y+h/2-7,9,14,"v-box",2);
  s+=f2_sto_P(d`M${x} ${y} L${x+w} ${y} A${rx} ${ry} 0 0 1 ${x+w} ${y+h} L${x} ${y+h} A${rx} ${ry} 0 0 1 ${x} ${y} Z`,o.cls||"v-body")+f2_sto_E(x+w,y+h/2,rx,ry,"v-box");
  if(o.pm!==false) s+=T(x-rx-3,y-6,"−","v-lab s","middle")+T(x+w+rx+3,y-6,"+","v-lab s","middle");
  return s;
}
/* module de supercondensateurs : boîtier contenant n cylindres reliés en série */
function f2_sto_module(x,y,w,h,n=4){
  const pitch=(w-16)/n, cw=Math.min(26,pitch-10), ch=h-36, ry=Math.max(3,Math.min(8,cw*0.16)), yb=y+20-ry-5;
  let s=f2_sto_R(x+10,y-8,14,9,"v-box",2)+f2_sto_R(x+w-24,y-8,14,9,"v-box",2)+f2_sto_R(x,y,w,h,"v-body",6);
  const X=i=>x+8+pitch*(i+0.5);
  for(let i=0;i<n;i++) s+=f2_sto_can(X(i),y+20,cw,ch,{cls:"v-box"});
  for(let i=0;i<n-1;i++) s+=L(X(i)+cw*0.225,yb,X(i+1)-cw*0.225,yb,"v-thin");
  return s+f2_sto_PL([[x+17,y],[x+17,yb],[X(0)-cw*0.225,yb]],"v-thin")+f2_sto_PL([[X(n-1)+cw*0.225,yb],[x+w-17,yb],[x+w-17,y]],"v-thin");
}
/* chronomètre */
const f2_sto_chrono=(x,y,r=12)=>f2_sto_R(x-3.5,y-r-6,7,5,"v-box",1)+f2_sto_O(x,y,r,"v-wheel")+L(x,y,x,y-r+4)+L(x,y,x+r*0.55,y+r*0.25)+f2_sto_O(x,y,1.8,"v-pt");
/* éclair (charge électrique) */
const f2_sto_eclair=(x,y,k=1)=>f2_sto_P(f2_sto_d`M${x+3*k} ${y-11*k} L${x-5*k} ${y+1*k} L${x} ${y+1*k} L${x-3*k} ${y+11*k} L${x+5*k} ${y-2*k} L${x} ${y-2*k} Z`,"m-a");
/* nuage */
const f2_sto_nuage=(x,y,w)=>f2_sto_P(f2_sto_d`M${x-w/2} ${y} A${w*0.17} ${w*0.17} 0 0 1 ${x-w*0.27} ${y-w*0.2} A${w*0.24} ${w*0.24} 0 0 1 ${x+w*0.15} ${y-w*0.24} A${w*0.22} ${w*0.22} 0 0 1 ${x+w/2} ${y} Z`,"v-box");
/* coupure d'axe ou de courbe (échelle non respectée) */
const f2_sto_coupe=(x,y)=>`<rect x="${f2_sto_n(x-4)}" y="${f2_sto_n(y-6)}" width="8" height="12" class="v-box" style="stroke:none"/>`+L(x-6,y+6,x-1,y-6)+L(x+1,y+6,x+6,y-6);

/* objets : k = clé ; (x, y) = milieu de la base (au sol) pour un véhicule, centre pour un petit appareil.
   Renvoie {s, b : [x, y, w, h] emplacement de la batterie, t : haut de l'objet, l : bord gauche à mi-hauteur}. bc : classe de la batterie. */
function f2_sto_obj(k,x,y,bc="v-block"){
  const W=f2_sto_W, R=f2_sto_R, O=f2_sto_O, P=f2_sto_P, d=f2_sto_d;
  const wh=(cx,cy,r)=>O(cx,cy,r,"v-wheel")+O(cx,cy,Math.max(2,r*0.16),"v-pt");
  let s="", b=null, t=y-100, l=x-60;
  switch(k){
  case "velo":{ const r=24, Rr=[x-48,y-r], Ff=[x+48,y-r], C=[x-4,y-22], S=[x-14,y-68], H=[x+30,y-70], Hb=[x+35.5,y-56];
    s+=wh(Rr[0],Rr[1],r)+wh(Ff[0],Ff[1],r);
    s+=W(Rr[0],Rr[1],C[0],C[1])+W(Rr[0],Rr[1],S[0],S[1])+W(S[0],S[1],C[0],C[1])+W(S[0],S[1],H[0],H[1])+W(Hb[0],Hb[1],C[0],C[1])+W(H[0],H[1],Ff[0],Ff[1]);
    s+=W(S[0],S[1],x-16,y-74)+W(x-27,y-75,x-7,y-75,4.5)+W(H[0],H[1],x+27,y-82)+W(x+27,y-82,x+40,y-82,3);
    s+=O(C[0],C[1],6,"v-wheel")+W(C[0],C[1],x+4,y-11,2);
    const cx=x+15.75, cy=y-39, a=deg(Math.atan2(Hb[1]-C[1],Hb[0]-C[0]));
    s+=`<rect x="${f2_sto_n(cx-17)}" y="${f2_sto_n(cy-7)}" width="34" height="14" rx="3" class="${bc}" transform="rotate(${f2_sto_n(a)} ${f2_sto_n(cx)} ${f2_sto_n(cy)})"/>`;
    b=[cx-17,cy-7,34,14]; t=y-84; l=x-72; break; }
  case "trott":{ s+=wh(x-50,y-11,11)+wh(x+50,y-11,11)+R(x-34,y-17,46,9,bc,2)+R(x-60,y-26,106,10,"v-body",3);
    s+=W(x+50,y-11,x+38,y-98)+W(x+26,y-98,x+50,y-98,3);
    b=[x-34,y-17,46,9]; t=y-98; l=x-61; break; }
  case "tondeuse":{ s+=wh(x-36,y-14,14)+wh(x+40,y-8,8);
    s+=P(d`M${x-58} ${y-14} L${x-58} ${y-30} C${x-56} ${y-56} ${x+36} ${y-62} ${x+58} ${y-30} L${x+58} ${y-14} Z`,"v-body")+R(x-24,y-44,42,15,bc,2);
    for(let i=0;i<5;i++){ s+=L(x-84+i*6,y,x-86+i*6,y-8,"v-thin")+L(x+64+i*6,y,x+66+i*6,y-8,"v-thin"); }
    b=[x-24,y-44,42,15]; t=y-52; l=x-58; break; }
  case "fauteuil":{ s+=O(x-8,y-27,27,"v-wheel");
    for(let i=0;i<4;i++){ const a=i*Math.PI/4, c=Math.cos(a), sn=Math.sin(a); s+=L(x-8-23*c,y-27-23*sn,x-8+23*c,y-27+23*sn,"v-dash"); }
    s+=O(x-8,y-27,4,"v-wheel")+wh(x+42,y-7,7)+R(x-26,y-55,40,15,bc,2);
    s+=W(x-32,y-58,x+28,y-58)+W(x-32,y-58,x-38,y-104)+W(x-38,y-104,x-50,y-104)+W(x-32,y-82,x+20,y-82)+W(x+20,y-82,x+20,y-58)+W(x+28,y-58,x+40,y-22)+W(x+40,y-22,x+56,y-22)+W(x+40,y-22,x+42,y-12,2);
    s+=W(x+20,y-82,x+24,y-92,2)+O(x+24,y-94,3,"v-pt");
    b=[x-26,y-55,40,15]; t=y-104; l=x-50; break; }
  case "kart":{ s+=W(x-66,y-17,x+60,y-17,3.4)+R(x-8,y-33,30,15,bc,2);
    s+=P(d`M${x-36} ${y-18} L${x-32} ${y-52} L${x-23} ${y-54} L${x-17} ${y-20} Z`,"v-body");
    s+=W(x+32,y-18,x+18,y-42)+f2_sto_E(x+16,y-45,3.5,10,"v-ink","stroke-width:2.4");
    s+=wh(x-46,y-13,13)+wh(x+44,y-13,13);
    b=[x-8,y-33,30,15]; t=y-56; l=x-66; break; }
  case "scooter":{ s+=wh(x-50,y-15,15)+wh(x+52,y-15,15);
    s+=P(d`M${x-74} ${y-30} Q${x-72} ${y-56} ${x-44} ${y-56} L${x-12} ${y-56} L${x-12} ${y-34} L${x+24} ${y-34} L${x+36} ${y-84} L${x+44} ${y-84} L${x+38} ${y-32} Q${x+34} ${y-20} ${x+22} ${y-20} L${x-60} ${y-20} Q${x-74} ${y-20} ${x-74} ${y-30} Z`,"v-body");
    s+=W(x-64,y-60,x-18,y-60,5)+W(x+40,y-80,x+52,y-15,3)+W(x+34,y-88,x+54,y-92,3)+R(x-8,y-31,30,9,bc,2);
    b=[x-8,y-31,30,9]; t=y-92; l=x-74; break; }
  case "aspi":{ s+=wh(x-34,y-7,7)+wh(x+34,y-7,7)+R(x-62,y-30,124,24,"v-body",12)+R(x-12,y-34,24,5,"v-box",2)+R(x-22,y-25,44,13,bc,2);
    s+=L(x+60,y-9,x+72,y-1,"v-thin")+L(x+62,y-5,x+74,y+1,"v-thin");
    b=[x-22,y-25,44,13]; t=y-34; l=x-62; break; }
  case "surv":{ s+=R(x-52,y-62,104,42,"v-body",6)+R(x-38,y-54,44,15,bc,2)+wh(x-32,y-15,15)+wh(x+32,y-15,15);
    s+=W(x+24,y-62,x+24,y-92)+R(x+10,y-106,32,16,"v-box",3)+O(x+42,y-98,4,"v-wheel")+L(x-38,y-62,x-38,y-86,"v-thin")+O(x-38,y-88,2.5,"v-pt");
    b=[x-38,y-54,44,15]; t=y-106; l=x-52; break; }
  case "robot":{ s+=R(x-50,y-62,100,42,"v-body",8)+R(x-38,y-54,44,15,bc,2)+R(x-20,y-84,40,22,"v-box",6)+O(x-8,y-73,3,"v-pt")+O(x+8,y-73,3,"v-pt");
    s+=L(x+20,y-76,x+30,y-90,"v-thin")+O(x+31,y-92,2.5,"v-pt")+wh(x-32,y-15,15)+wh(x+32,y-15,15);
    b=[x-38,y-54,44,15]; t=y-94; l=x-50; break; }
  case "agv":{ s+=wh(x-44,y-7,7)+wh(x+44,y-7,7)+R(x-64,y-32,128,20,"v-body",4)+R(x-26,y-29,52,13,bc,2);
    s+=R(x-46,y-70,72,38,"v-block",2)+L(x-46,y-70,x+26,y-32,"v-thin")+L(x+26,y-70,x-46,y-32,"v-thin")+O(x+50,y-37,4,"v-dot");
    b=[x-26,y-29,52,13]; t=y-70; l=x-64; break; }
  case "navette":{ s+=R(x-86,y-84,172,66,"v-body",14);
    for(let i=0;i<4;i++) s+=R(x-74+i*38,y-74,30,24,"v-box",3);
    s+=R(x-32,y-30,64,9,bc,2)+wh(x-54,y-14,14)+wh(x+54,y-14,14);
    b=[x-32,y-30,64,9]; t=y-84; l=x-86; break; }
  case "tram":{ s+=L(x-132,y-104,x+132,y-104,"v-thin")+f2_sto_PL([[x-4,y-72],[x+10,y-88],[x-4,y-104]])+W(x-16,y-104,x+8,y-104,2.2);
    s+=R(x-114,y-72,228,54,"v-body",8);
    [-104,-74,-14,16,76].forEach(dx=>s+=R(x+dx,y-64,24,20,"v-box",2)); [-44,46].forEach(dx=>s+=R(x+dx,y-64,20,44,"v-box",2));
    s+=R(x-92,y-88,56,16,bc,3);
    [-84,-64,64,84].forEach(dx=>s+=wh(x+dx,y-8,8));
    b=[x-92,y-88,56,16]; t=y-104; l=x-114; break; }
  case "voiture":{ s+=P(d`M${x-76} ${y-20} L${x-76} ${y-40} Q${x-72} ${y-54} ${x-50} ${y-56} L${x-30} ${y-72} Q${x-24} ${y-76} ${x-16} ${y-76} L${x+24} ${y-76} Q${x+32} ${y-76} ${x+40} ${y-70} L${x+56} ${y-56} Q${x+74} ${y-54} ${x+76} ${y-40} L${x+76} ${y-20} Z`,"v-body");
    s+=P(d`M${x-24} ${y-58} L${x-12} ${y-70} L${x+22} ${y-70} L${x+36} ${y-58} Z`,"v-block")+R(x-28,y-29,56,9,bc,2)+wh(x-44,y-13,13)+wh(x+46,y-13,13);
    b=[x-28,y-29,56,9]; t=y-76; l=x-76; break; }
  case "bateau":{ s+=R(x-30,y-66,58,28,"v-body",4)+R(x-24,y-60,20,12,"v-box",2)+R(x+2,y-60,20,12,"v-box",2);
    s+=P(d`M${x-86} ${y-38} L${x+82} ${y-38} L${x+94} ${y-50} L${x+96} ${y-38} L${x+84} ${y-12} L${x-80} ${y-12} Z`,"v-body")+R(x-16,y-33,44,13,bc,2);
    s+=R(x-98,y-46,10,32,"v-box",2)+W(x-93,y-14,x-93,y-6,2);
    s+=P(d`M${x-120} ${y-10} q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0`,"v-thin");
    b=[x-16,y-33,44,13]; t=y-66; l=x-98; break; }
  case "agricole":{ s+=W(x-46,y-60,x-46,y-30,3)+W(x+46,y-60,x+46,y-30,3)+wh(x-46,y-16,16)+wh(x+46,y-16,16);
    s+=R(x-60,y-84,120,26,"v-body",4)+R(x-26,y-79,52,15,bc,2)+W(x,y-58,x,y-22,2)+W(x,y-22,x+10,y-16,2);
    [-20,20].forEach(dx=>{ s+=L(x+dx,y,x+dx,y-9,"v-thin")+L(x+dx,y-6,x+dx-5,y-11,"v-thin")+L(x+dx,y-6,x+dx+5,y-11,"v-thin"); });
    b=[x-26,y-79,52,15]; t=y-84; l=x-62; break; }
  case "elevateur":{ s+=W(x+24,y-112,x+24,y-8,3)+W(x+32,y-112,x+32,y-8,3)+W(x+32,y-10,x+70,y-10,3)+W(x+32,y-10,x+32,y-40,3);
    s+=R(x-62,y-58,16,42,"v-block",2)+R(x-50,y-54,72,36,"v-body",4)+R(x-38,y-48,36,15,bc,2);
    s+=W(x-44,y-54,x-46,y-96,2.2)+W(x+14,y-54,x+14,y-96,2.2)+W(x-50,y-96,x+18,y-96,2.6)+wh(x-34,y-13,13)+wh(x+8,y-13,13);
    b=[x-38,y-48,36,15]; t=y-112; l=x-62; break; }
  /* petits appareils : (x, y) = centre */
  case "phone": s+=R(x-26,y-48,52,96,"v-box",9)+R(x-21,y-38,42,72,"v-block",3)+O(x,y-43,2,"v-pt")+L(x-7,y+41,x+7,y+41); b=[x-21,y-38,42,72]; t=y-48; l=x-26; break;
  case "montre": s+=R(x-12,y-52,24,104,"v-block",7)+R(x-23,y-25,46,50,"v-box",11)+R(x-17,y-19,34,38,"v-block",7)+R(x+23,y-6,4,12,"v-box",1); b=[x-17,y-19,34,38]; t=y-52; l=x-23; break;
  case "ecouteurs": s+=R(x-34,y-10,68,40,"v-box",18)+L(x-33,y+2,x+33,y+2,"v-thin")+O(x,y+12,2.2,"v-dot");
    [-1,1].forEach(g=>{ s+=R(x+g*18-4,y-38,8,24,"v-box",4)+O(x+g*18,y-40,9,"v-box"); }); b=[x-34,y-10,68,40]; t=y-49; l=x-34; break;
  case "laptop": s+=R(x-50,y-50,100,62,"v-box",5)+R(x-43,y-43,86,48,"v-block",2)+P(d`M${x-62} ${y+12} L${x+62} ${y+12} L${x+70} ${y+22} L${x-70} ${y+22} Z`,"v-body"); b=[x-43,y-43,86,48]; t=y-50; l=x-62; break;
  case "capteur": s+=W(x-14,y-22,x-14,y-46,2)+O(x-14,y-48,3,"v-pt")+R(x-30,y-22,60,44,"v-box",7)+O(x+18,y-10,3.5,"v-dot")+R(x-20,y-4,30,16,"v-block",2);
    [8,14].forEach(r=>s+=P(d`M${x-14+r*0.77} ${y-48-r*0.64} A${r} ${r} 0 0 1 ${x-14+r*0.77} ${y-48+r*0.64}`,"v-thin"));
    b=[x-30,y-22,60,44]; t=y-62; l=x-30; break;
  case "carte": s+=R(x-48,y-30,96,60,"v-body",4);
    for(let i=0;i<8;i++) s+=O(x-35+i*10,y-21,2.2,"v-thin");
    s+=R(x-16,y-10,32,26,"v-box",2); for(let i=0;i<4;i++) s+=L(x-22,y-5+i*6,x-16,y-5+i*6,"v-thin")+L(x+16,y-5+i*6,x+22,y-5+i*6,"v-thin");
    s+=R(x-56,y-2,12,16,"v-box",2)+O(x+34,y+18,2.6,"v-dot"); b=[x-48,y-30,96,60]; t=y-30; l=x-56; break;
  case "gps": s+=R(x-5,y-42,10,16,"v-box",3)+R(x-24,y-28,48,56,"v-box",9)+R(x-16,y-18,32,18,"v-block",2)+O(x,y+14,4,"v-dot");
    s+=L(x+38,y-44,x+8,y-38,"v-dash")+R(x+38,y-52,14,10,"v-box",1)+R(x+24,y-50,12,6,"v-block",0)+R(x+54,y-50,12,6,"v-block",0);
    b=[x-24,y-28,48,56]; t=y-52; l=x-24; break;
  case "lampe": s+=f2_sto_E(x,y,30,36,"v-ink","stroke-width:5")+R(x+24,y-14,24,28,"v-box",6)+O(x+48,y,7,"v-wheel");
    s+=L(x+60,y-8,x+92,y-22,"v-dash")+L(x+61,y,x+96,y,"v-dash")+L(x+60,y+8,x+92,y+22,"v-dash");
    b=[x+24,y-14,24,28]; t=y-45; l=x-38; break;
  case "moteur": s+=W(x+24,y,x+44,y,4)+O(x,y,24,"v-wheel")+T(x,y+6,"M","v-lab","middle"); t=y-24; l=x-24; break;
  case "prise": s+=R(x-15,y-15,30,30,"v-box",7)+O(x,y,9.5,"v-thin")+O(x-4,y,1.8,"v-pt")+O(x+4,y,1.8,"v-pt"); t=y-15; l=x-15; break;
  case "radiateur": for(let i=0;i<5;i++) s+=R(x-24+i*10,y-18,8,36,"v-box",3);
    s+=W(x-28,y+12,x+28,y+12,2)+[-12,0,12].map(dx=>P(d`M${x+dx} ${y-24} q4 -5 0 -10 t0 -10`,"v-thin")).join(""); t=y-44; l=x-28; break;
  case "refuge":{ s+=P(d`M${x-110} ${y} L${x-66} ${y-72} L${x-40} ${y-44}`,"v-thin");
    s+=R(x-46,y-54,92,54,"v-body",2)+P(d`M${x-58} ${y-50} L${x} ${y-94} L${x+58} ${y-50} Z`,"v-body");
    const S1=[x+8.6,y-87.5], S2=[x+49.4,y-56.5], nx=4.8, ny=-6.3;
    s+=P(d`M${S1[0]} ${S1[1]} L${S2[0]} ${S2[1]} L${S2[0]+nx} ${S2[1]+ny} L${S1[0]+nx} ${S1[1]+ny} Z`,"v-box");
    for(let i=1;i<4;i++){ const px=S1[0]+(S2[0]-S1[0])*i/4, py=S1[1]+(S2[1]-S1[1])*i/4; s+=L(px,py,px+nx,py+ny,"v-thin"); }
    s+=R(x-12,y-32,18,32,"v-box",2)+R(x+16,y-38,18,16,"v-box",2);
    b=null; t=y-104; l=x-46; break; }
  }
  return {s,b,t,l};
}
/* reconnaître l'objet d'un énoncé */
function f2_sto_cle(txt){
  const M=[[/vélo/,"velo"],[/trottinette/,"trott"],[/tondeuse/,"tondeuse"],[/fauteuil/,"fauteuil"],[/kart/,"kart"],[/scooter/,"scooter"],[/aspirateur/,"aspi"],[/surveillance/,"surv"],[/filoguidé/,"agv"],
    [/bateau/,"bateau"],[/navette/,"navette"],[/agricole/,"agricole"],[/élévateur/,"elevateur"],[/smartphone/,"phone"],[/montre/,"montre"],[/écouteurs/,"ecouteurs"],[/ordinateur/,"laptop"],
    [/capteur/,"capteur"],[/microcontrôleur/,"carte"],[/GPS/,"gps"],[/lampe/,"lampe"]];
  const m=M.find(e=>e[0].test(txt)); return m?m[1]:"robot";
}

/* ===== figures : stockage ===== */
/* pack d'éléments : o.ns en série par branche, o.np branches en parallèle ; o.kind "cap" : supercondensateurs ;
   o.cap : titre ; o.U : texte de la flèche de tension ; o.lab : légende. Au-delà de 6 en série ou 4 en parallèle : pointillés. */
/* o.el : nom des éléments (« cellules » par défaut) ; o.nsLab, o.npLab : textes de la cote série et de la ligne de branches (orange s'ils contiennent « ? ») ;
   o.add(g) : dessin ajouté, g = {xL, xR, ym, yA, yZ, yU} ; o.hx : hauteur ajoutée en bas */
function fx_stock_pack(o){
  const ns=o.ns, np=o.np, sc=o.kind==="cap", el=o.el||(sc?"supercondensateurs":"cellules"), qc=t=>/\?/.test(t)?"v-lab c s":"v-cap";
  const cols=ns<=6?[...Array(ns).keys()].map(i=>({i})):[{i:0},{i:1},{dots:1},{i:ns-2},{i:ns-1}];
  const rows=np<=4?[...Array(np).keys()].map(j=>({j})):[{j:0},{j:1},{dots:1},{j:np-1}];
  const xL=62, xR=338, pitch=(xR-xL)/cols.length, w=Math.min(38,pitch-14), top=(o.cap?26:0)+(ns>6?42:20), dy=36;
  const X=k=>xL+pitch*(k+0.5), Y=r=>top+dy*r, yA=Y(0), yZ=Y(rows.length-1), ym=np===1?yA:(yA+yZ)/2;
  const plate=(x,y)=>`<line x1="${x.toFixed(1)}" y1="${y-10}" x2="${x.toFixed(1)}" y2="${y+10}" class="v-ink" style="stroke-width:2.8"/>`;
  let s=o.cap?T(200,18,o.cap,"v-cap","middle"):"";
  if(ns>6){ const lb=o.nsLab||`${ns} ${el} en série`, x1=X(0)-w/2, x2=X(cols.length-1)+w/2+(sc?0:3); s+=f2_sto_hcote(x1,x2,top-16)+T((x1+x2)/2,top-21,lb,qc(lb),"middle"); }
  rows.forEach((r,ri)=>{ const y=Y(ri);
    if(r.dots){ const lb=o.npLab||`${np} branches`; s+=T(200,y+6,"⋮","v-lab","middle")+T(214,y+4,lb,qc(lb)); return; }
    let x=xL;
    cols.forEach((c,ci)=>{ const cx=X(ci);
      if(c.dots){ const a=cx-pitch/2+5, b=cx+pitch/2-5; s+=L(x,y,a,y)+L(a,y,b,y,"v-dash")+(ri<rows.length-1?T(cx,y+16,"…","v-lab s","middle"):""); x=b; return; }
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
  if(o.add) s+=o.add({xL,xR,ym,yA,yZ,yU});
  return svg(yU+(o.lab?32:12)+(o.hx||0),s,o.alt||`Pack de ${sc?"supercondensateurs":"cellules"} : ${np} branche${np>1?"s":""} en parallèle de ${ns} éléments en série`);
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
  s+=poly([[150,92],[212,160],[244,176]],"v-ink","stroke-width:5")+box(226,160,100,38,["groupe","pompe-turbine"])+poly([[326,188],[336,188],[336,206]],"v-ink","stroke-width:5");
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

/* ===== figures f2_sto_ des questions : valeurs du tirage, grandeur cherchée remplacée par « ? » ===== */
/* deux batteries à comparer : même dessin, pour que la taille ne trahisse pas l'énergie */
function f2_sto_duo(o){
  let s="";
  [["A",o.Ua,o.Qa,40],["B",o.Ub,o.Qb,230]].forEach(([n,U0,Q0,x])=>{
    s+=T(x+65,20,`batterie ${n}`,"v-cap","middle")+f2_sto_batBox(x,50,130,84,[`${nf(U0,1)} V`,`${n4(Q0)} Ah`]);
    s+=T(x+65,166,f2_sto_i("E",n," = ?"),"v-lab c","middle");
  });
  return svg(178,s+T(200,102,"?","v-q","middle"),"Deux batteries A et B, avec leur tension et leur capacité ; l'énergie stockée par chacune est inconnue");
}
/* profondeur de décharge : jauge, partie utilisable en haut, réserve hachurée en bas */
function f2_sto_dod(o){
  const x=146, y=44, w=92, h=164, top=y+4, ih=h-8, yr=top+ih*o.p, bot=y+h-4, xb=x+w+18, pr=nf(100*(1-o.p),0);
  let s=T(200,18,`batterie ${o.ty} · ${nf(o.U,1)} V · ${n4(o.Q)} Ah`,"v-cap","middle");
  s+=f2_sto_batV(x,y,w,h,{fill:1,res:1-o.p})+L(x-8,yr,xb+4,yr,"v-dash");
  s+=T(x-12,top+5,"100 %","v-lab s","end")+T(x-12,yr+4,`${pr} %`,"v-lab s","end")+T(x-12,bot+4,"0 %","v-lab s","end");
  s+=f2_sto_vcote(xb,top,yr)+T(xb+8,(top+yr)/2-2,"utilisable","v-lab s")+T(xb+8,(top+yr)/2+14,`${nf(100*o.p,0)} %`,"v-lab s");
  s+=f2_sto_vcote(xb,yr,bot)+multi(xb+8,(yr+bot)/2+4,["réserve","jamais utilisée"],"v-cap","start",13);
  s+=T(x+w/2,(top+yr)/2+5,f2_sto_i("E","u"," = ?"),"v-lab c","middle");
  return svg(232,s,`Jauge de la batterie : ${nf(100*o.p,0)} % de la charge sont utilisables, les ${pr} % restants forment une réserve jamais utilisée`);
}
/* batterie qui alimente un appareil : câble, courant, chronomètre ; o.k objet, o.bat lignes sur la batterie, o.I texte du courant, o.t texte de la durée cherchée, o.sub ligne sous la figure */
function f2_sto_circuit(o){
  const bx=40, by=60, bw=78, bh=106, cy=113, ox=o.ox||296, ob=f2_sto_obj(o.k,ox,cy), x1=bx+bw+10, x2=ob.l-10, xm=(x1+x2)/2, qI=/\?/.test(o.I);
  let s=f2_sto_batV(bx,by,bw,bh,{fill:o.fill==null?0.9:o.fill})+multi(bx+bw/2,cy-(o.bat.length-1)*8+4,o.bat,"v-lab s","middle",16);
  s+=f2_sto_W(bx+bw,cy,ob.l,cy,2)+ob.s;
  s+=L(x1,cy-18,x2,cy-18,qI?"v-t":"v-f",qI?"c":"f")+T(xm,cy-27,o.I,qI?"v-lab c s":"v-lab s","middle");
  if(o.t) s+=f2_sto_chrono(xm-26,cy+30)+T(xm-8,cy+35,o.t,"v-lab c");
  s+=T(bx+bw/2,200,o.bcap||"batterie","v-cap","middle")+T(ox,200,o.cap,"v-cap","middle");
  if(o.sub) s+=T(200,226,o.sub,/\?/.test(o.sub)?"v-lab c s":"v-lab s","middle");
  return svg(o.sub?238:212,s,o.alt||`Batterie qui alimente ${o.cap}`);
}
/* batterie pleine à t = 0, vide à l'instant cherché */
function f2_sto_vide(o){
  let s=f2_sto_batV(70,58,70,110,{fill:1})+f2_sto_batV(260,58,70,110,{});
  s+=T(105,32,"t = 0","v-lab","middle")+T(295,32,"t = ?","v-lab c","middle")+T(105,192,"pleine","v-cap","middle")+T(295,192,"vide","v-cap","middle");
  s+=L(156,113,244,113,"v-f","f")+T(200,102,"décharge","v-cap","middle")+T(200,136,`au régime ${o.x}`,"v-lab s","middle");
  return svg(204,s,`Batterie pleine à t = 0, vide à l'instant cherché, déchargée au régime ${o.x}`);
}
/* masse : le véhicule (batterie en évidence) et sa batterie posée sur une balance */
function f2_sto_masse(o){
  const ob=f2_sto_obj(o.k,106,194,"v-cone"), [bx,by,bw]=ob.b;
  let s=ground(14,386,194)+ob.s+T(106,222,o.cap,"v-cap","middle");
  s+=`<path d="${f2_sto_d`M${bx+bw/2} ${by-6} Q${bx+bw/2+40} ${Math.min(by-50,ob.t-50)} 252 112`}" class="v-dash" marker-end="url(#m-d)"/>`;
  s+=f2_sto_R(246,156,120,38,"v-box",4)+f2_sto_R(236,148,140,8,"v-body",2)+f2_sto_R(266,163,80,24,"v-block",3)+T(306,180,"m = ?","v-lab c","middle");
  s+=f2_sto_batBox(262,104,88,44,[`${nf(o.E,0)} Wh`],{pm:false,tc:"v-lab s"})+T(306,80,`${o.tech} : ${o.e} Wh/kg`,"v-lab s","middle");
  return svg(232,s,`Batterie ${o.cap} : énergie ${nf(o.E,0)} Wh, énergie massique ${o.e} Wh/kg, masse inconnue`);
}
/* supercondensateur seul (couché) ou module, chargé sous U ; énergie cherchée */
function f2_sto_scap(o){
  let s="";
  if(o.mod){ s+=f2_sto_module(30,64,240,92,5)+L(47,54,47,40,"v-dash")+L(253,54,253,40,"v-dash")+L(50,40,250,40,"v-el","a")+T(150,32,`U = ${nf(o.U,1)} V`,"v-lab a s","middle");
    s+=T(150,182,`module de supercondensateurs · C = ${nf(o.C,0)} F`,"v-cap","middle"); }
  else { s+=f2_sto_canH(84,66,170,62,{pm:false})+T(169,93,`C = ${nf(o.C,0)} F`,"v-lab s","middle")+T(169,111,"supercondensateur","v-cap","middle");
    s+=L(70.5,104,70.5,158,"v-dash")+L(267.5,104,267.5,158,"v-dash")+L(74,158,264,158,"v-el","a")+T(169,150,`U = ${nf(o.U,1)} V`,"v-lab a s","middle")+T(58,92,"−","v-lab","middle")+T(281,92,"+","v-lab","middle"); }
  return svg(196,s+T(338,112,o.E||"E = ?","v-lab c","middle"),`${o.mod?"Module de supercondensateurs":"Supercondensateur"} de capacité ${nf(o.C,0)} F chargé sous ${nf(o.U,1)} V ; énergie stockée inconnue`);
}
/* choisir un moyen de stockage : la situation, le stockage cherché marqué « ? » */
function f2_sto_choix(k){
  let s="";
  if(k===0){ const ob=f2_sto_obj("tram",214,170,"v-boxq"), [bx,by,bw,bh]=ob.b;
    s+=ground(16,384,170)+ob.s+T(bx+bw/2,by+bh/2+5,"?","v-lab c","middle")+T(bx-14,by+6,"stockage","v-cap","end")+T(bx-14,by+20,"embarqué","v-cap","end");
    s+=L(300,24,368,24,"v-f","f")+T(334,16,"v","v-lab s","middle");
    s+=T(200,200,"forte puissance pendant quelques secondes,","v-cap","middle")+T(200,216,"des centaines de milliers de freinages","v-cap","middle");
    return svg(226,s,"Tramway qui freine : quel stockage embarqué ?"); }
  if(k===1){ const X0=46, Y0=192, Wd=322, Hd=132, X=t=>X0+t*Wd/24, Y=p=>Y0-p*Hd, P0=0.55;
    const K=[[0,0.42],[3,0.36],[6,0.4],[8,0.58],[10,0.62],[13,0.64],[16,0.62],[18,0.76],[19.5,0.94],[21,0.82],[22.5,0.58],[24,0.44]];
    const c=t=>{ let i=0; while(i<K.length-2&&t>K[i+1][0]) i++; const [t0,p0]=K[i], [t1,p1]=K[i+1], u=(t-t0)/(t1-t0); return p0+(p1-p0)*(1-Math.cos(Math.PI*u))/2; };
    const ts=[...Array(241).keys()].map(i=>i/10), zone=(a,b)=>{ const u=ts.filter(t=>t>=a&&t<=b); return u.map(t=>[X(t),Y(c(t))]).concat(u.slice().reverse().map(t=>[X(t),Y(P0)])); };
    const cr=ts.filter((t,i)=>i&&(c(ts[i-1])-P0)*(c(t)-P0)<=0), ta=cr[0], tb=cr[cr.length-1];
    const poly=(pts,cl,st)=>`<polygon points="${pts.map(p=>f2_sto_n(p[0])+","+f2_sto_n(p[1])).join(" ")}" class="${cl}"${st?` style="${st}"`:""}/>`;
    s+=poly(zone(0,ta),"m-a","fill-opacity:.25")+poly(zone(tb,24),"m-a","fill-opacity:.25")+poly(zone(ta,tb),"v-cone");
    [0,6,12,18,24].forEach(t=>s+=L(X(t),Y0,X(t),Y0+4)+T(X(t),Y0+18,`${t} h`,"v-lab s","middle"));
    s+=L(X0,Y0,X0+Wd+12,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-14,"v-ink","k")+T(X0+8,Y0-Hd-8,"puissance","v-cap");
    s+=L(X0,Y(P0),X0+Wd,Y(P0),"v-ink")+f2_sto_PL(ts.map(t=>[X(t),Y(c(t))]),"v-curve");
    s+=L(70,226,94,226,"v-ink")+T(100,230,"production","v-cap")+L(200,226,224,226,"v-curve")+T(230,230,"consommation","v-cap");
    s+=T(X(3.4),Y(0.47)+4,"excès","v-lab s","middle")+T(X(19.6),Y(0.64),"pointe","v-lab c s","middle");
    s+=f2_sto_R(140,8,120,26,"v-boxq",4)+T(200,26,"stockage ?","v-smb","middle");
    s+=L(X(3.4),Y(0.47)-14,140,30,"v-dash","d")+T(104,84,"stocker","v-cap","end")+L(262,24,X(19.2),Y(0.94)-10,"v-dash","d")+T(300,36,"restituer","v-cap");
    return svg(238,s,"Puissance consommée et produite sur 24 heures : excès la nuit, pointe le soir ; quel moyen de stockage ?"); }
  const z=1.45, cx=200, gy=168, ob=f2_sto_obj("velo",cx,gy,"v-boxq"), [bx,by,bw,bh]=ob.b, px=cx+(bx+bw/2-cx)*z, py=gy+(by+bh/2-gy)*z;
  s+=ground(36,364,gy)+`<g transform="translate(${cx} ${gy}) scale(${z}) translate(${-cx} ${-gy})">${ob.s}</g>`+T(px,py+5,"?","v-lab c","middle");
  s+=T(200,198,"stocker beaucoup d'énergie avec une faible masse","v-cap","middle");
  return svg(208,s,"Vélo à assistance électrique : quel moyen de stockage à la place de la batterie ?");
}
/* étiquette de la batterie d'un appareil ; énergie cherchée */
function f2_sto_etiq(o){
  const ob=f2_sto_obj(o.k,84,104);
  let s=ob.s+T(84,196,o.cap,"v-cap","middle")+f2_sto_R(172,42,202,118,"v-body",12)+f2_sto_R(186,56,174,90,"v-box",5);
  s+=T(273,80,"Li-ion","v-smb","middle")+T(273,106,`${nf(o.U,2)} V`,"v-lab","middle")+T(273,132,`${nf(o.Q,0)} mAh`,"v-lab","middle")+T(273,184,o.E||"E = ? kJ","v-lab c","middle");
  return svg(206,s,`Étiquette de la batterie : ${nf(o.U,2)} V et ${nf(o.Q,0)} mAh ; énergie stockée inconnue`);
}
/* cellule cylindrique couchée : tension et capacité écrites sur l'enveloppe */
function f2_sto_cellule(o){
  let s=f2_sto_canH(70,58,214,70)+T(177,88,`${nf(o.U,1)} V`,"v-lab","middle")+T(177,112,`${nf(o.Q,1)} Ah`,"v-lab","middle")+T(177,160,"cellule lithium-ion","v-cap","middle");
  return svg(176,s+T(346,100,o.E||"E = ? J","v-lab c","middle"),`Cellule de ${nf(o.U,1)} V et ${nf(o.Q,1)} Ah ; énergie en joules inconnue`);
}
/* rendement charge-décharge : énergie prélevée, restituée, pertes */
function f2_sto_bilan(o){
  let s=f2_sto_obj("prise",28,94).s+T(28,68,"réseau","v-cap","middle")+f2_sto_batV(170,58,64,90,{fill:0.6});
  s+=L(48,94,162,94,"v-el","a")+T(105,84,`${nf(o.Ein,0)} Wh`,"v-lab a s","middle")+T(105,114,"prélevés","v-cap","middle");
  s+=L(242,94,372,94,"v-el","a")+T(307,84,`${nf(o.Eout,0)} Wh`,"v-lab a s","middle")+T(307,114,"restitués","v-cap","middle");
  s+=L(202,154,202,196,"v-f","f")+T(212,186,"pertes (chaleur)","v-cap")+T(318,152,"η = ?","v-lab c","middle");
  return svg(206,s,`Batterie : ${nf(o.Ein,0)} Wh prélevés sur le réseau pour la recharge, ${nf(o.Eout,0)} Wh restitués ; rendement inconnu`);
}
/* recharge : prise → chargeur → véhicule (o.k) ou batterie seule (o.k absent) ; o.ask : grandeur cherchée */
function f2_sto_recharge(o){
  let s=f2_sto_obj("prise",26,150).s+T(26,126,"réseau","v-cap","middle");
  s+=L(46,150,98,150,"v-el","a")+T(72,140,`${o.P} W`,"v-lab s","middle")+rbox(100,126,76,48,["chargeur",`η = ${nf(o.eta,2)}`]);
  if(o.ask) s+=T(58,192,o.ask,"v-lab c","middle");
  if(o.k){ const ob=f2_sto_obj(o.k,300,198), [bx,by,bw,bh]=ob.b, gx=242, gy=34, gw=112, gh=24;
    s+=ground(214,388,198)+ob.s+T(gx+gw/2,gy-10,`pleine : ${nf(o.E,0)} Wh`,"v-lab s","middle")+f2_sto_batH(gx,gy,gw,gh,{fill:o.s0})+T(gx+8+(gw-6)*o.s0,gy+17,`${nf(o.s0*100,0)} %`,"v-lab s");
    s+=L(gx+gw/2,gy+gh+3,bx+bw/2,by-4,"v-dash")+L(178,150,ob.l-6,150,"v-el","a");
    return svg(226,s,`Recharge : prise, chargeur de rendement ${nf(o.eta,2)}, batterie chargée à ${nf(o.s0*100,0)} %`); }
  s+=L(178,150,246,150,"v-el","a")+f2_sto_batV(252,92,64,116,{fill:0.25})+T(284,72,o.bl,"v-lab s","middle");
  return svg(226,s,`Recharge : prise, chargeur de rendement ${nf(o.eta,2)}, batterie`);
}
/* supercondensateurs : énergie utilisable entre U_max et U_min (stockage → convertisseur → moteur) */
function f2_sto_scapU(o){
  let s=o.mod?f2_sto_module(12,64,120,80,4):f2_sto_canH(30,84,84,40,{pm:false});
  s+=T(72,40,`C = ${nf(o.C,0)} F`,"v-lab s","middle")+T(72,172,f2_sto_i("U","max",` = ${nf(o.Um,1)} V`),"v-lab s","middle")+T(72,194,f2_sto_i("U","min",` = ${nf(o.Un,2)} V`),"v-lab s","middle");
  s+=L(136,104,204,104,"v-el","a")+T(170,92,f2_sto_i("E","u"," = ?"),"v-lab c","middle");
  s+=rbox(206,84,100,40,["convertisseur"])+T(256,146,"s'arrête quand","v-cap","middle")+T(256,162,f2_sto_i("U < U","min"),"v-cap","middle");
  s+=L(308,104,326,104,"v-el","a")+f2_sto_obj("moteur",352,104).s;
  return svg(206,s,`${o.mod?"Module de supercondensateurs":"Supercondensateur"} de ${nf(o.C,0)} F déchargé de ${nf(o.Um,1)} V à ${nf(o.Un,2)} V dans un convertisseur ; énergie utilisable inconnue`);
}
/* courant absorbé par un capteur à réveil périodique (échelle des temps non respectée) */
function f2_sto_reveil(o){
  const X0=56, Y0=178, yA=92, yS=Y0-10, x1=X0+16, wa=28, wv=150, x2=x1+wa+wv, xe=X0+326, mT=o.T0/60;
  let s=L(X0,Y0,xe,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-124,"v-ink","k");
  s+=f2_sto_PL([[X0,yS],[x1,yS],[x1,yA],[x1+wa,yA],[x1+wa,yS],[x2,yS],[x2,yA],[x2+wa,yA],[x2+wa,yS],[xe-10,yS]],"v-curve");
  [x2-18,(x2+wa+xe-10)/2].forEach(x=>s+=f2_sto_coupe(x,yS)+f2_sto_coupe(x,Y0));
  s+=L(X0-4,yA,X0+4,yA)+T(X0-8,yA+4,`${o.Ia}`,"v-lab s","end")+T(X0+8,Y0-130,"i (mA)","v-cap")+T(xe,Y0+36,"t","v-cap","end");
  s+=f2_sto_hcote(x1,x1+wa,yA-12)+T(x1+wa/2,yA-18,`${o.ta} s`,"v-lab s","middle")+T(x1+wa+8,yA+16,"mesure et","v-cap")+T(x1+wa+8,yA+30,"transmission","v-cap");
  s+=T(x1+wa+8,yS-8,`veille : ${nf(o.Is,2)} mA`,"v-lab s");
  s+=L(x1,Y0+4,x1,Y0+24,"v-dash")+L(x2,Y0+4,x2,Y0+24,"v-dash")+f2_sto_hcote(x1,x2,Y0+20)+T((x1+x2)/2,Y0+36,`T = ${mT===1?"1 min":`${nf(mT,0)} min`}`,"v-lab s","middle");
  s+=T(392,30,`pile : ${nf(o.Q,0)} mAh`,"v-lab s","end")+T(392,52,o.ask,"v-lab c","end");
  return svg(224,s,`Courant du capteur : ${o.Ia} mA pendant ${o.ta} s, puis veille à ${nf(o.Is,2)} mA, période ${nf(mT,0)} min (échelle des temps non respectée)`);
}
/* refuge isolé : panneaux solaires, batteries, consommation */
function f2_sto_refuge(o){
  const r=f2_sto_obj("refuge",112,204);
  let s=f2_sto_nuage(54,54,64)+f2_sto_nuage(136,40,84)+r.s+ground(10,390,204)+T(198,36,`${o.nj} jours sans soleil`,"v-lab s");
  [[300,160],[294,166],[288,172]].forEach(([x,y])=>{ s+=f2_sto_batBox(x,y,60,32,[],{pm:false}); });
  s+=T(318,194,"batteries","v-cap","middle")+L(282,190,170,190,"v-el","a")+T(210,180,`${nf(o.Ej,0)} Wh/jour`,"v-lab s","middle")+L(150,116,198,74,"v-thin")+T(202,74,"panneaux solaires","v-cap")+T(320,228,`décharge ≤ ${nf(100*o.p,0)} %`,"v-cap","middle");
  if(o.q===0) s+=T(326,136,f2_sto_i("E","stock"," = ?"),"v-lab c","middle");
  else s+=T(326,104,"chaque batterie :","v-cap","middle")+T(326,122,`${nf(o.Ub,1)} V · ${o.Qb} Ah`,"v-lab s","middle")+T(326,144,"N = ?","v-lab c","middle");
  return svg(236,s,`Refuge isolé : panneaux solaires, consommation ${nf(o.Ej,0)} Wh par jour, ${o.nj} jours sans soleil, batteries à dimensionner`);
}
/* freinage récupéré par un module de supercondensateurs */
function f2_sto_frein(o){
  let s=ground(14,150,176)+f2_sto_O(76,136,40,"v-wheel")+f2_sto_O(76,136,5,"v-pt")+T(76,204,"roue freinée","v-cap","middle");
  s+=`<path d="M104 80 A60 60 0 0 0 48 80" class="v-n" marker-end="url(#m-a)"/>`+T(76,64,"C freinage","v-lab a s","middle");
  s+=L(124,116,192,116,"v-el","a")+T(158,106,`+ ${nf(o.E/1000,0)} kJ`,"v-lab a s","middle");
  s+=f2_sto_module(200,72,180,86,5)+T(290,46,`C = ${o.C} F · ${o.Um} V au maximum`,"v-cap","middle");
  s+=T(208,186,f2_sto_i("avant : U","1",` = ${o.U1} V`),"v-lab s")+(o.q===0?T(208,208,f2_sto_i("E","1"," = ?"),"v-lab c s"):T(208,208,f2_sto_i("après : U","2"," = ?"),"v-lab c s"));
  return svg(216,s,`Un freinage fournit ${nf(o.E/1000,0)} kJ à un module de supercondensateurs de ${o.C} F chargé sous ${o.U1} V`);
}
/* autonomie : l'objet, son courant ou sa puissance, et la jauge de sa batterie */
function f2_sto_auto(o){
  const ob=f2_sto_obj(o.k,104,196), gx=282, gy=52, gw=56, gh=144, top=gy+4, ih=gh-8, yr=top+ih*o.p, bot=gy+gh-4;
  let s=ground(14,232,196)+ob.s+T(104,222,o.cap,"v-cap","middle");
  s+=T(gx+gw/2,26,o.bt,"v-lab s","middle")+f2_sto_batV(gx,gy,gw,gh,{fill:1,res:1-o.p})+L(gx-6,yr,gx+gw+6,yr,"v-dash");
  s+=T(gx+gw+8,(top+yr)/2+4,`${nf(100*o.p,0)} %`,"v-lab s")+T(gx+gw+8,(yr+bot)/2+4,"réserve","v-cap");
  s+=L(gx-10,112,194,112,"v-f","f")+T(232,102,o.flow,"v-lab s","middle");
  if(o.sub) s+=T(232,130,o.sub,"v-lab s","middle");
  if(o.ask) s+=T(232,o.sub?152:134,o.ask,"v-lab c","middle");
  return svg(232,s,o.alt||`Jauge de la batterie : ${nf(100*o.p,0)} % de la charge utilisables`);
}
/* journée d'une navette : trajets et charges rapides au terminus */
function f2_sto_navette(o){
  const ob=f2_sto_obj("navette",110,118), y0=176;
  let s=ground(16,250,118)+ob.s+f2_sto_W(224,118,224,20)+f2_sto_W(226,22,150,22)+f2_sto_W(160,22,160,33,2)+f2_sto_eclair(240,62,1.1);
  s+=T(254,48,"charge rapide","v-cap")+T(254,68,`${o.tc} min à ${o.Pc} kW`,"v-lab s")+T(254,88,"au terminus","v-cap")+T(110,140,`batterie : ${o.Eb} kWh`,"v-lab s","middle");
  s+=f2_sto_batH(12,y0-10,26,20,{fill:o.s0})+T(27,y0-18,`${nf(100*o.s0,0)} %`,"v-lab s","middle")+T(27,y0+28,"matin","v-cap","middle");
  const bx=[50,126,202,294], lab=["trajet 1","trajet 2","trajet 3",`trajet ${o.n}`];
  bx.forEach((x,i)=>s+=f2_sto_R(x,y0-12,56,24,"v-box",4)+T(x+28,y0+4,lab[i],"v-sm","middle"));
  [116,192,268].forEach(x=>{ s+=f2_sto_eclair(x,y0,0.9); }); s+=T(282,y0+5,"…","v-lab","middle");
  s+=f2_sto_batH(358,y0-10,26,20,{})+T(373,y0-18,"?","v-lab c","middle")+T(373,y0+28,"soir","v-cap","middle");
  s+=T(200,226,`${o.n} trajets de ${o.Et} kWh · ${o.n-1} charges rapides`,"v-lab s","middle")+T(200,246,`exigence : au moins ${nf(100*o.sm,0)} % le soir`,"v-cap","middle");
  return svg(256,s,`Journée de la navette : ${o.n} trajets et ${o.n-1} charges rapides ; énergie restante le soir inconnue`);
}
/* tramway : puissance de freinage pendant tp ; stockage embarqué à choisir */
function f2_sto_tram(o){
  const ob=f2_sto_obj("tram",206,124,"v-boxq"), [bx,by,bw,bh]=ob.b, X0=72, Y0=232, x1=X0+40, x2=X0+226, hP=56;
  let s=ground(20,386,124)+ob.s+T(bx+bw/2,by+bh/2+5,"?","v-lab c","middle")+T(bx-14,by+6,"stockage","v-cap","end")+T(bx-14,by+20,"embarqué","v-cap","end");
  s+=L(X0,Y0,X0+300,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-hP-28,"v-ink","k")+T(X0+8,Y0-hP-30,"P (kW)","v-cap")+T(X0+300,Y0+30,"t (s)","v-cap","end");
  s+=f2_sto_fill(x1,Y0-hP,x2-x1,hP)+f2_sto_PL([[X0,Y0],[x1,Y0],[x1,Y0-hP],[x2,Y0-hP],[x2,Y0],[X0+292,Y0]],"v-curve");
  s+=L(X0-4,Y0-hP,X0+4,Y0-hP)+T(X0-8,Y0-hP+4,`${o.P}`,"v-lab s","end")+L(X0,Y0-hP,x1,Y0-hP,"v-dash");
  s+=f2_sto_hcote(x1,x2,Y0+14)+T((x1+x2)/2,Y0+30,`${o.tp} s`,"v-lab s","middle")+T((x1+x2)/2,Y0-hP/2+5,"E = ?","v-lab c","middle")+T(260,Y0-hP-30,"puissance à absorber à chaque freinage","v-cap","middle");
  return svg(270,s,`Tramway : ${o.P} kW à absorber pendant ${o.tp} s à chaque freinage ; stockage embarqué à choisir`);
}
/* voiture électrique : autonomie avec et sans chauffage */
function f2_sto_voiture(o){
  const ob=f2_sto_obj("voiture",96,112), W1=372*o.d1/o.d0;
  let s=ground(14,200,112)+ob.s+T(96,140,`batterie : ${o.E} kWh utilisables`,"v-cap","middle")+L(150,30,206,30,"v-f","f")+T(212,35,`${o.v} km/h`,"v-lab s");
  s+=f2_sto_obj("radiateur",320,80).s+T(320,112,"chauffage","v-cap","middle");
  if(o.q===1) s+=T(320,132,f2_sto_i("E","ch"," = ?"),"v-lab c","middle"); else if(o.q===2) s+=T(320,132,f2_sto_i("P","ch"," = ?"),"v-lab c","middle");
  s+=T(14,162,"sans chauffage","v-cap")+f2_sto_R(14,168,372,14,"v-block",3)+T(380,179,`${o.d0} km`,"v-lab s","end");
  s+=T(14,206,"avec chauffage","v-cap")+f2_sto_R(14,212,W1,14,"v-block",3)+T(14+W1-6,223,`${o.d1} km`,"v-lab s","end");
  if(o.q===0) s+=T(386,206,f2_sto_i("E","traction"," = ?"),"v-lab c s","end");
  return svg(236,s,`Voiture électrique de ${o.E} kWh à ${o.v} km/h : ${o.d0} km d'autonomie sans chauffage, ${o.d1} km avec`);
}
/* vélo à récupération : la batterie fournit au moteur, chaque freinage lui rend de l'énergie */
function f2_sto_recup(o){
  const ob=f2_sto_obj("velo",104,196);
  let s=ground(14,206,196)+ob.s+T(104,222,"vélo à assistance électrique","v-cap","middle")+f2_sto_batV(322,64,56,108,{fill:0.6})+T(350,124,`${o.Ub} V`,"v-lab s","middle")+T(350,46,"batterie","v-cap","middle");
  s+=L(312,92,198,92,"v-el","a")+T(255,66,"fournis au moteur","v-cap","middle")+T(255,83,`${nf(o.Qc,0)} mAh`,"v-lab s","middle");
  s+=L(198,136,312,136,"v-el","a")+T(255,128,`+ ${o.Ef} J`,"v-lab s","middle")+T(255,152,`× ${o.n} freinages`,"v-cap","middle");
  s+=T(300,204,o.q===0?"Q = ? mAh par freinage":"τ = ?","v-lab c s","middle");
  return svg(232,s,`Vélo à assistance électrique : la batterie de ${o.Ub} V fournit ${nf(o.Qc,0)} mAh, chacun des ${o.n} freinages lui rend ${o.Ef} J`);
}
/* monte-charge secouru par des supercondensateurs */
function f2_sto_monte(o){
  let s=L(112,22,112,226,"v-thin")+L(208,22,208,226,"v-thin")+ground(70,250,226)+L(96,116,224,116,"v-dash")+f2_sto_R(120,48,80,68,"v-dash",3);
  s+=f2_sto_O(160,30,12,"v-wheel")+f2_sto_O(160,30,2.5,"v-pt")+f2_sto_R(176,18,30,24,"v-box",3)+T(191,35,"M","v-lab s","middle")+L(160,42,160,156);
  s+=f2_sto_R(120,156,80,68,"v-body",3)+f2_sto_R(126,182,68,40,"v-block",2)+T(160,207,`${nf(o.m,0)} kg`,"v-lab s","middle");
  s+=f2_sto_vcote(96,116,224)+T(90,174,`h = ${o.h} m`,"v-lab s","end");
  s+=f2_sto_obj("prise",352,40).s+L(338,26,366,54,"v-t")+L(366,26,338,54,"v-t")+T(352,76,"réseau coupé","v-cap","middle");
  s+=f2_sto_module(256,130,128,70,4)+T(320,220,"supercondensateurs","v-cap","middle")+T(320,238,`48 V → ${nf(o.Un,1)} V`,"v-lab s","middle");
  s+=f2_sto_PL([[284,130],[284,30],[210,30]],"v-el","a");
  s+=o.q===0?T(292,92,"E = ?","v-lab c"):T(336,118,"C = ?","v-lab c","middle");
  return svg(248,s,`Monte-charge : ${nf(o.m,0)} kg à monter de ${o.h} m sur supercondensateurs après une coupure du réseau`);
}
/* vieillissement : capacité restante (% de la capacité initiale) en fonction du nombre de cycles */
function f2_sto_vieil(o){
  const X0=66, Y0=196, Wd=290, Hd=140, X=n=>X0+n*Wd/o.Nc, Y=p=>Y0-(p-60)*Hd/40;
  let s="";
  [60,70,80,90,100].forEach(p=>s+=L(X0,Y(p),X0+Wd,Y(p),"v-grid")+T(X0-6,Y(p)+4,`${p}`,"v-lab s","end"));
  s+=L(X0+Wd,Y0,X0+Wd,Y0-Hd,"v-grid")+L(X0,Y0,X0+Wd+14,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-Hd-16,"v-ink","k");
  s+=L(X(0),Y(100),X(o.Nc),Y(80),"v-curve")+dot(X(0),Y(100))+dot(X(o.Nc),Y(80));
  s+=T(X0,Y0+16,"0","v-lab s","middle")+T(X0+Wd,Y0+16,nf(o.Nc,0),"v-lab s","middle")+T(X0+8,Y0-Hd-8,"capacité (% de la capacité initiale)","v-cap")+T(X0+Wd+14,Y0+34,"nombre de cycles","v-cap","end");
  s+=T(X0+Wd-6,Y(65)+4,`neuf : autonomie ${o.a0} h`,"v-lab s","end");
  return svg(234,s,`Capacité de la batterie : 100 % neuve, 80 % après ${nf(o.Nc,0)} cycles, diminution linéaire`);
}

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

/* ======================================================================
   STOCKAGE DE L'ÉNERGIE : BATTERIES, SUPERCONDENSATEURS, STEP
   ====================================================================== */
/* courbes de décharge types (tensions en V, capacités en Ah) */
const DECH=[
  {nom:"une cellule Li-ion",Uf:4.15,Up0:3.95,Up1:3.45,Uc:3.0,Qcs:[2,2.4,2.8,3.2],xs:0.4,y0:2.8,y1:4.4,ys:0.2,Is:[0.5,0.8,1,1.2,1.6]},
  {nom:"une batterie Li-ion de 36 V (10 cellules en série)",Uf:41.5,Up0:39.5,Up1:34.5,Uc:30,Qcs:[8,10,12,14],xs:2,y0:28,y1:44,ys:2,Is:[2,4,5,8]},
  {nom:"une batterie au plomb de 12 V",Uf:12.8,Up0:12.5,Up1:11.9,Uc:10.8,Qcs:[40,50,60,70],xs:10,y0:10.4,y1:13.2,ys:0.4,Is:[5,8,10,12]},
  {nom:"une batterie LiFePO4 de 12,8 V (4 cellules en série)",Uf:14,Up0:13.4,Up1:12.9,Uc:11.2,Qcs:[60,80,100],xs:20,y0:10.8,y1:14.4,ys:0.4,Is:[10,15,20,25]}
];
const ST1=[
/* comparer deux batteries : la capacité seule ne suffit pas */
()=>{ const UL=[12,24,36,48], QL=[10,12.5,15,20,25,30,40,50,60,75,80,100,120,150,200], tgt=rnd([0,1,2]), trap=Math.random()<0.6;
  const o=draw(()=>({Ua:rnd(UL),Qa:rnd(QL),Ub:rnd(UL),Qb:rnd(QL)}),o=>{ if(o.Ua===o.Ub) return false; const Ea=o.Ua*o.Qa, Eb=o.Ub*o.Qb;
    if(tgt===2) return Ea===Eb; if(o.Qa===o.Qb||!far(Ea,Eb,0.15)||(Ea>Eb?0:1)!==tgt) return false; const big=o.Qa>o.Qb?0:1; return trap?big!==tgt:big===tgt; });
  const Ea=o.Ua*o.Qa, Eb=o.Ub*o.Qb;
  return {fig:f2_sto_duo(o),q:`Deux batteries : A (${o.Ua} V · ${n4(o.Qa)} Ah) et B (${o.Ub} V · ${n4(o.Qb)} Ah). Laquelle stocke le plus d'énergie ?`,type:"ch",ch:["La batterie A","La batterie B","Elles stockent la même énergie"],ok:tgt,
    expl:`${F("E = U·Q")} : E_A = ${o.Ua} × ${n4(o.Qa)} = ${nf(Ea,1)} Wh et E_B = ${o.Ub} × ${n4(o.Qb)} = ${nf(Eb,1)} Wh. ${tgt===2?"Les deux énergies sont égales.":`La batterie ${tgt?"B":"A"} stocke le plus d'énergie.`} Pour comparer des batteries de tensions différentes, les Ah ne suffisent pas.`}; },
/* pack nSpP : tension ou capacité */
()=>{ const [ty,Uc,Qs]=rnd([["Li-ion",3.6,[2.5,2.9,3.4]],["Li-ion",3.7,[2.2,2.6,3.2]],["LiFePO4",3.2,[1.5,3,6]]]), Qc=rnd(Qs), ns=rnd([2,3,4,5,6,7,8,10,12,13]), np=rnd([1,2,3,4,5,6]), askU=Math.random()<0.5;
  const Up=ns*Uc, Qp=np*Qc, fig=fx_stock_pack({ns,np,cap:`pack ${ns}S${np}P`,U:askU?"U = ?":"U",lab:`cellule ${ty} : ${nf(Uc,1)} V · ${nf(Qc,1)} Ah`});
  const ctx=np>1?`Le pack ${ns}S${np}P est formé de ${np} branches en parallèle, chacune composée de ${ns} cellules identiques en série.`:`Le pack ${ns}S1P est formé d'une seule branche de ${ns} cellules identiques en série.`;
  return askU?{fig,ctx,q:"Calcule la tension nominale U du pack.",type:"num",ans:Up,tolR:0.02,unit:"V",
      expl:`En série, les tensions s'ajoutent : ${F("U = n·U_cell")} = ${ns} × ${nf(Uc,1)} = ${U(Up,"V")}. Les branches en parallèle ne changent pas la tension.`}
    :{fig,ctx,q:"Calcule la capacité du pack, en Ah.",type:"num",ans:Qp,tolR:0.02,unit:"Ah",
      expl:`${np>1?"En parallèle, les capacités s'ajoutent":"Une seule branche (p = 1)"} : ${F("Q = p·Q_cell")} = ${np} × ${nf(Qc,1)} = ${U(Qp,"Ah")}. La mise en série ne change pas la capacité.`}; },
/* règle d'association série / parallèle */
()=>{ const ser=Math.random()<0.5, n=rnd([2,3,4,6,10]);
  const A=`La tension est multipliée par ${n}, la capacité ne change pas`, B=`La tension ne change pas, la capacité est multipliée par ${n}`;
  const m=mc(ser?A:B,[ser?B:A,`La tension et la capacité sont multipliées par ${n}`,`La tension est multipliée par ${n}, la capacité est divisée par ${n}`]);
  const lab=`capacité du pack : ${f2_sto_q("Q = ?")}`, fig=ser?fx_stock_pack({ns:n,np:1,cap:`${n} cellules identiques en série`,nsLab:`${n} cellules`,U:"U = ?",lab})
    :fx_stock_pack({ns:1,np:n,cap:`${n} cellules identiques en parallèle`,npLab:`${n} cellules`,U:"U = ?",lab});
  return {fig,q:`Sur la figure, on associe ${n} cellules identiques ${ser?"en série":"en parallèle"}. Comparées à celles d'une seule cellule, que deviennent la tension U et la capacité Q (en Ah) du pack ?`,type:"ch",...m,
    expl:ser?`En série, le même courant traverse toutes les cellules : les tensions s'ajoutent (${F(`U = ${n}·U_cell`)}), mais la charge débitée reste celle d'une cellule (${F("Q = Q_cell")}). L'énergie ${F("E = U·Q")} est bien multipliée par ${n}.`
      :`En parallèle, toutes les cellules ont la même tension (${F("U = U_cell")}) et leurs courants s'ajoutent : les capacités s'ajoutent (${F(`Q = ${n}·Q_cell`)}). L'énergie est multipliée par ${n}.`}; },
/* énergie réellement utilisable (profondeur de décharge) */
()=>{ const [ty,Ub,Qs,ps]=rnd([["au plomb",12,[45,60,70,90,110,120],[0.5]],["au plomb",24,[100,150,200],[0.5]],["LiFePO4",12.8,[50,100,150,200],[0.8,0.9]],["LiFePO4",25.6,[50,100],[0.8,0.9]],["lithium-ion",36,[10,12.5,14,17.5],[0.8,0.9]]]);
  const Q=rnd(Qs), p=rnd(ps), E=Ub*Q, Eu=p*E;
  return {fig:f2_sto_dod({ty,U:Ub,Q,p}),q:`Pour préserver sa durée de vie, une batterie ${ty} de ${nf(Ub,1)} V et ${n4(Q)} Ah n'est jamais déchargée à plus de ${nf(p*100,0)} % de sa capacité. Quelle énergie peut-on réellement utiliser, en Wh ?`,type:"num",ans:Eu,tolR:0.02,unit:"Wh",
    expl:`Énergie stockée : ${F("E = U·Q")} = ${nf(Ub,1)} × ${n4(Q)} = ${nf(E,1)} Wh. Profondeur de décharge limitée à ${nf(p*100,0)} % : ${F("E_u = p·E")} = ${nf(p,1)} × ${nf(E,1)} = ${U(Eu,"Wh")}.`}; },
/* régime de décharge (C) */
()=>{ const x=rnd([0.2,0.5,1,2,3,5]);
  if(Math.random()<0.5){ const Q=rnd([2,2.5,4,5,10,20,50,100]), I=x*Q;
    return {fig:f2_sto_circuit({k:"moteur",bat:[`${n4(Q)} Ah`],I:"I = ?",cap:"récepteur",sub:`décharge au régime ${nf(x,1)}C`}),q:`Une batterie de ${n4(Q)} Ah est déchargée au régime ${nf(x,1)}C. Calcule le courant de décharge.`,type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`Au régime 1C, le courant vaut numériquement la capacité : la batterie se vide en 1 h. ${F("I = x·Q")} = ${nf(x,1)} × ${n4(Q)} = ${U(I,"A")}.`}; }
  const t=60/x;
  return {fig:f2_sto_vide({x:`${nf(x,1)}C`}),q:`Au régime ${nf(x,1)}C, combien de temps une batterie pleine met-elle pour se décharger complètement (capacité nominale supposée disponible) ?`,type:"num",ans:t,tolR:0.02,unit:"min",
    expl:`À 1C, la batterie se vide en 1 h. À ${nf(x,1)}C, le courant est ${nf(x,1)} fois celui du régime 1C : ${F(`t = ${FRAC("1 h","x")}`)} = ${FRAC("60 min",nf(x,1))} = ${U(t,"min")}, quelle que soit la capacité.`}; },
/* autonomie à courant constant, en mAh */
()=>{ const [sys,Is]=rnd([["un capteur connecté",[5,8,12,15,20]],["une carte à microcontrôleur",[25,40,60,80]],["une balise GPS",[20,30,45]],["une lampe frontale à LED",[150,200,300]]]);
  const Q=rnd([800,1200,2000,2400,2600,3000,3400]), I=rnd(Is), t=Q/I;
  return {fig:f2_sto_circuit({k:f2_sto_cle(sys),bat:[nf(Q,0),"mAh"],I:`I = ${I} mA`,t:"t = ?",cap:sys.replace(/^une? /,"")}),q:`Une batterie de ${nf(Q,0)} mAh alimente ${sys} qui absorbe un courant moyen de ${I} mA. Calcule son autonomie, en heures.`,type:"num",ans:t,tolR:0.02,unit:"h",
    expl:`${F(`t = ${FRAC("Q","I")}`)} = ${FRAC(`${nf(Q,0)} mAh`,`${I} mA`)} = ${U(t,"h")}${t>=48?`, soit environ ${nf(t/24,1)} jours`:""}. Charge en mAh et courant en mA : les « milli » se simplifient.`}; },
/* masse à partir de l'énergie massique */
()=>{ const [ty,es]=rnd([["lithium-ion",[150,180,200,240]],["LiFePO4",[100,120,140]],["au plomb",[30,35,40]],["nickel-hydrure métallique (NiMH)",[60,70,80]]]);
  const [sys,Es]=rnd([["d'un vélo à assistance électrique",[400,500,625]],["d'un robot tondeuse",[150,250,360]],["d'un fauteuil roulant électrique",[720,1000,1200]],["d'un kart électrique",[1500,2000,3000]]]);
  const e=rnd(es), E=rnd(Es), m=E/e, tech={"lithium-ion":"Li-ion","au plomb":"plomb"}[ty]||ty.replace(/.*\((.*)\)/,"$1");
  return {fig:f2_sto_masse({k:f2_sto_cle(sys),cap:sys.replace(/^d'une? /,""),E,e,tech}),q:`La batterie ${sys} doit stocker ${nf(E,0)} Wh. Si elle est réalisée en technologie ${ty}, d'énergie massique ${e} Wh/kg, quelle est sa masse ?`,type:"num",ans:m,tolR:0.02,unit:"kg",
    expl:`L'énergie massique est l'énergie stockée par kilogramme : ${F(`m = ${FRAC("E","e_m")}`)} = ${FRAC(nf(E,0),e)} = ${U(m,"kg")}. ${e<50?"Le plomb est lourd : on lui préfère le lithium dans les véhicules légers.":"Plus l'énergie massique est grande, plus la batterie est légère."}`}; },
/* énergie d'un supercondensateur */
()=>{ const [lab,C,Uc]=rnd([["Un supercondensateur",rnd([100,350,650,1200,3000]),2.7],["Un module de supercondensateurs",58,16],["Un module de supercondensateurs",165,48],["Un module de supercondensateurs",63,125],["Un module de supercondensateurs",500,16]]);
  const E=0.5*C*Uc*Uc;
  return {fig:f2_sto_scap({mod:/module/.test(lab),C,U:Uc}),q:`${lab} de capacité C = ${nf(C,0)} F est chargé sous U = ${nf(Uc,1)} V. Calcule l'énergie qu'il stocke, en joules.`,type:"num",ans:E,tolR:0.02,unit:"J",
    expl:`${F("E = ½·C·U²")} = 0,5 × ${nf(C,0)} × ${nf(Uc,1)}² = ${U(E,"J")}${E>=3600?`, soit ${FRAC(nf(E,0),"3 600")} = ${nf(E/3600,2)} Wh`:""}. Un supercondensateur stocke peu d'énergie, mais peut la fournir ou l'absorber très vite.`}; },
/* choisir un moyen de stockage */
()=>{ const C=rnd([
    {k:0,q:"récupérer l'énergie de chaque freinage d'un tramway : de fortes puissances pendant quelques secondes, des centaines de milliers de fois",ok:"Des supercondensateurs",w:["Une batterie au plomb","Une station de pompage (STEP)","Un réservoir d'hydrogène et une pile à combustible"],
      e:"Les supercondensateurs acceptent de très fortes puissances et des centaines de milliers de cycles ; ils stockent peu d'énergie, mais un freinage en fournit peu. Une batterie accepterait mal ces pointes de puissance et s'userait vite."},
    {k:1,q:"stocker, à l'échelle d'un pays, l'électricité produite en excès la nuit pour la restituer aux heures de pointe (des centaines de MW pendant plusieurs heures)",ok:"Une station de transfert d'énergie par pompage (STEP)",w:["Des supercondensateurs","Une batterie de téléphone","Un volant d'inertie"],
      e:"Une STEP pompe de l'eau vers un réservoir haut quand l'électricité est abondante, puis la turbine aux heures de pointe : elle stocke des milliers de MWh. Supercondensateurs et volants d'inertie ne tiennent que quelques secondes à quelques minutes."},
    {k:2,q:"alimenter un vélo à assistance électrique : stocker beaucoup d'énergie avec une faible masse",ok:"Une batterie lithium-ion",w:["Une batterie au plomb","Des supercondensateurs","Une station de pompage (STEP)"],
      e:"Le lithium-ion a une grande énergie massique (150 à 250 Wh/kg) : environ 5 fois celle du plomb et 30 fois celle des supercondensateurs."}]);
  return {fig:f2_sto_choix(C.k),q:`Quel moyen de stockage convient le mieux pour ${C.q} ?`,type:"ch",...mc(C.ok,C.w),expl:C.e}; },
/* énergie en kJ à partir de l'étiquette (mAh) */
()=>{ const [obj,Uc,Qs]=rnd([["d'une batterie de smartphone",3.85,[3000,4000,4500,5000]],["d'une batterie de montre connectée",3.8,[300,400,450]],["d'une batterie d'écouteurs sans fil",3.7,[50,60,80]],["d'une batterie d'ordinateur portable",11.4,[4200,5000,6000]]]);
  const Q=rnd(Qs), E=Uc*Q/1000, J=E*3600;
  return {fig:f2_sto_etiq({k:f2_sto_cle(obj),cap:obj.replace(/^d'une batterie d(e |')/,""),U:Uc,Q}),q:`L'étiquette ${obj} indique ${nf(Uc,2)} V et ${nf(Q,0)} mAh. Quelle énergie stocke-t-elle, en kJ ?`,type:"num",ans:J/1000,tolR:0.02,unit:"kJ",
    expl:`Q = ${nf(Q,0)} mAh = ${nf(Q/1000,3)} Ah. ${F("E = U·Q")} = ${nf(Uc,2)} × ${nf(Q/1000,3)} = ${nf(E,4)} Wh. ${F("1 Wh = 3 600 J")} : E = ${nf(E,4)} × 3 600 = ${nf(J,0)} J = ${U(J/1000,"kJ")}.`}; },
/* tension de coupure d'un pack série */
()=>{ const [ty,Um,ns]=rnd([["Li-ion",3,[4,6,7,10,13,14]],["Li-ion",2.8,[4,7,10,13]],["LiFePO4",2.5,[4,8,16]],["LiFePO4",2.8,[4,8,16]],["au plomb",1.8,[6,12,24]],["au plomb",1.75,[6,12,24]]]), n=rnd(ns), el=ty==="au plomb"?"élément":"cellule";
  const cap=n>6?`batterie ${ty}`:`batterie ${ty} : ${n} ${el}s en série`;
  if(Math.random()<0.5) return {fig:fx_stock_pack({ns:n,np:1,el:`${el}s`,cap,U:f2_sto_i("U","min"," = ?"),lab:`chaque ${el} : au moins ${nf(Um,2)} V`}),q:`Chaque ${el} ${ty} d'une batterie de ${n} ${el}s en série ne doit pas descendre sous ${nf(Um,2)} V. À quelle tension de la batterie le système de gestion doit-il couper la décharge ?`,type:"num",ans:n*Um,tolR:0.02,unit:"V",
    expl:`En série, les tensions s'ajoutent : ${F("U_min = n·U_min,cell")} = ${n} × ${nf(Um,2)} = ${U(n*Um,"V")}.`};
  return {fig:fx_stock_pack({ns:n,np:1,el:`${el}s`,cap,U:`U = ${nf(n*Um,2)} V (coupure)`,lab:`tension de chaque ${el} : ${f2_sto_q("?")}`}),q:`Un système de gestion coupe la décharge d'une batterie de ${n} ${el}s ${ty} en série quand sa tension atteint ${nf(n*Um,2)} V. Quelle est alors la tension de chaque ${el} ? On suppose les ${el}s équilibré${el==="cellule"?"e":""}s (même tension).`,type:"num",ans:Um,tolR:0.02,unit:"V",
    expl:`Les ${n} ${el}s en série se partagent la tension : ${F(`U_cell = ${FRAC("U","n")}`)} = ${FRAC(nf(n*Um,2),n)} = ${U(Um,"V")}.`}; },
/* lecture de la courbe de décharge : charge fournie à la coupure */
()=>{ const c=rnd(DECH), Qc=rnd(c.Qcs), fig=fx_stock_dech({...c,Qc,x1:Qc+3*c.xs,cut:true,cutPt:true});
  return {fig,ctx:`Essai de décharge à courant constant ${c.nom.replace(/^une? /,m=>m==="une "?"d'une ":"d'un ")}. Le système de gestion coupe la décharge quand la tension atteint U_c (tirets), pour ne pas abîmer la batterie.`,
    q:"Lis sur la courbe la charge que la batterie a fournie au moment de la coupure.",type:"num",ans:Qc,tolR:0.02,unit:"Ah",
    expl:`On lit l'abscisse du point où la courbe coupe la droite U = U_c = ${nf(c.Uc,2)} V : ${U(Qc,"Ah")}. Juste avant, la tension chute brutalement : la batterie est presque vide.`}; },
/* rendement charge-décharge */
()=>{ const Ein=rnd([500,560,600,650,720,800,1000,1200]), eta0=rnd([0.8,0.85,0.88,0.9,0.92,0.95]), Eout=Math.round(Ein*eta0), eta=Eout/Ein;
  return {fig:f2_sto_bilan({Ein,Eout}),q:`Pour recharger complètement une batterie, on prélève ${nf(Ein,0)} Wh sur le réseau ; elle restitue ensuite ${nf(Eout,0)} Wh. Calcule le rendement charge-décharge (valeur décimale).`,type:"num",ans:eta,tolA:0.006,unit:"",
    expl:`${F(`η = ${FRAC("E_restituée","E_absorbée")}`)} = ${FRAC(nf(Eout,0),nf(Ein,0))} = ${U(eta,"")}. Les pertes (${nf(Ein-Eout,0)} Wh) sont dissipées en chaleur dans le chargeur et la batterie.`}; }
];

const dun=s=>s.replace(/^une? /,m=>m==="une "?"d'une ":"d'un ");
const ST2=[
/* pack : énergie, puis énergie massique */
()=>{ const [ty,Uc,Qc,mg]=rnd([["18650",3.6,2.9,46],["18650",3.6,3.4,48],["21700",3.6,5,70],["21700",3.7,4.8,68],["LiFePO4 26650",3.2,3.3,86]]), ns=rnd([7,10,12,13,14]), np=rnd([2,3,4,5]);
  const Up=ns*Uc, Qp=np*Qc, E=Up*Qp, m=ns*np*mg/1000, em=E/m;
  const fig=fx_stock_pack({ns,np,cap:`pack ${ns}S${np}P`,lab:`cellule ${ty} : ${nf(Uc,1)} V · ${nf(Qc,1)} Ah · ${mg} g`});
  const ctx=`Pack ${ns}S${np}P : ${np} branches en parallèle de ${ns} cellules ${ty} en série. On néglige la masse des connexions et du boîtier.`;
  return [{fig,ctx,q:"Calcule l'énergie stockée dans le pack.",type:"num",ans:E,tolR:0.02,unit:"Wh",
      expl:`U = ${ns} × ${nf(Uc,1)} = ${nf(Up,1)} V et Q = ${np} × ${nf(Qc,1)} = ${nf(Qp,1)} Ah. ${F("E = U·Q")} = ${nf(Up,1)} × ${nf(Qp,1)} = ${U(E,"Wh")}. C'est aussi ${ns*np} cellules de ${nf(Uc*Qc,2)} Wh chacune.`},
    {fig,ctx,q:"Déduis-en l'énergie massique du pack, en Wh/kg.",type:"num",ans:em,tolR:0.02,unit:"Wh/kg",
      expl:`m = ${ns*np} × ${mg} g = ${nf(m,3)} kg. ${F(`e_m = ${FRAC("E","m")}`)} = ${FRAC(nf(E,1),nf(m,3))} = ${U(em,"Wh/kg")}. Elle ne dépend pas de l'association : c'est celle d'une cellule (${nf(Uc*Qc,2)} Wh pour ${mg} g).`}]; },
/* dimensionner un pack : cellules en série, puis branches en parallèle */
()=>{ const o=draw(()=>{ const [ty,Uc,Qc]=rnd([["Li-ion",3.6,rnd([2.5,2.9,3.4])],["Li-ion",3.7,rnd([2.6,3.2])],["LiFePO4",3.2,rnd([3,6])]]), Ut=rnd([24,36,48,60,72]), Qt=rnd([8,10,12,13.5,15,17.5,20,25]); return {ty,Uc,Qc,Ut,Qt,rs:Ut/Uc,rp:Qt/Qc}; }, o=>net(o.rs)&&net(o.rp)&&o.rp<10);
  const ns=Math.ceil(o.rs), np=Math.ceil(o.rp), ctx=`On veut réaliser une batterie d'au moins ${o.Ut} V et ${n4(o.Qt)} Ah avec des cellules ${o.ty} de ${nf(o.Uc,1)} V et ${nf(o.Qc,1)} Ah.`;
  const fig=fx_stock_pack({ns:7,np:5,nsLab:"n = ? cellules en série",npLab:"p = ? branches",cap:`objectif : au moins ${o.Ut} V et ${n4(o.Qt)} Ah`,U:"U",lab:`cellule ${o.ty} : ${nf(o.Uc,1)} V · ${nf(o.Qc,1)} Ah`,alt:"Pack à dimensionner : n cellules en série par branche, p branches en parallèle"});
  return [{fig,ctx,q:"Combien de cellules faut-il au minimum dans chaque branche (en série) ?",type:"num",ans:ns,tolA:0,unit:"cellules",
      expl:`En série, ${F("U = n·U_cell")} ≥ ${o.Ut} V : n ≥ ${FRAC(o.Ut,nf(o.Uc,1))} = ${nf(o.rs,2)}, donc ${U(ns,"cellules")} (${nf(ns*o.Uc,1)} V). Avec ${ns-1} cellules, on n'aurait que ${nf((ns-1)*o.Uc,1)} V.`},
    {fig,ctx,q:"Combien de branches faut-il au minimum en parallèle ?",type:"num",ans:np,tolA:0,unit:"branches",
      expl:`En parallèle, ${F("Q = p·Q_cell")} ≥ ${n4(o.Qt)} Ah : p ≥ ${FRAC(n4(o.Qt),nf(o.Qc,1))} = ${nf(o.rp,2)}, donc ${U(np,"branches")}. Le pack ${ns}S${np}P compte ${ns*np} cellules.`}]; },
/* autonomie à partir du courant et de la profondeur de décharge */
()=>{ const [sys,Ub,Qs,Is]=rnd([["Un robot aspirateur",14.4,[2.6,3.2,5.2],[1.2,1.6,2,2.5]],["Un robot de surveillance",24,[10,15,20],[3,4,5,6]],["Un chariot filoguidé",24,[40,60,80],[8,10,12,15]],["Un fauteuil roulant électrique",24,[40,50,70],[5,6,8]]]);
  const Q=rnd(Qs), I=rnd(Is), p=rnd([0.8,0.9]), tH=p*Q/I, tm=60*tH;
  return {fig:f2_sto_auto({k:f2_sto_cle(sys),cap:sys.replace(/^Une? /,""),bt:`${nf(Ub,1)} V · ${n4(Q)} Ah`,p,flow:`I = ${nf(I,1)} A`,ask:"t = ?"}),q:`${sys} absorbe un courant moyen de ${nf(I,1)} A sous ${nf(Ub,1)} V. Sa batterie de ${n4(Q)} Ah ne doit pas être déchargée à plus de ${nf(p*100,0)} %. Calcule son autonomie, en minutes.`,type:"num",ans:tm,tolR:0.02,unit:"min",
    expl:`Charge utilisable : ${F("Q_u = p·Q")} = ${nf(p,1)} × ${n4(Q)} = ${nf(p*Q,2)} Ah. ${F(`t = ${FRAC("Q_u","I")}`)} = ${FRAC(nf(p*Q,2),nf(I,1))} = ${nf(tH,3)} h, soit ${U(tm,"min")}. La tension ne sert pas : on raisonne directement en charge (Ah) et en courant (A).`}; },
/* courbe de décharge : tension d'alerte, puis temps restant */
()=>{ const c=rnd(DECH), Qc=rnd(c.Qcs), xa=Qc-rnd([1,2])*c.xs, I=rnd(c.Is), o={...c,Qc,x1:Qc+3*c.xs,cut:true,cutPt:true,mark:{x:xa,lab:"A"}};
  const Ua=dechU(o,xa), dt=(Qc-xa)/I, fig=fx_stock_dech(o);
  const ctx=`Courbe de décharge à courant constant ${dun(c.nom)}. Au point A, le système déclenche l'alerte « batterie faible » ; il coupe la décharge à la tension U_c (tirets).`;
  return [{fig,ctx,q:"Lis la tension de la batterie au moment de l'alerte (point A).",type:"num",ans:Ua,tolA:c.ys/4,unit:"V",
      expl:`On projette le point A sur l'axe des tensions : U ≈ ${U(Ua,"V")}. Tant que la batterie est sur son plateau, sa tension varie peu : l'alerte se déclenche au début de la chute finale.`},
    {fig,ctx,q:`Le système absorbe ${nf(I,1)} A. Combien de minutes reste-t-il entre l'alerte et la coupure ?`,type:"num",ans:dt*60,tolR:0.02,unit:"min",
      expl:`Entre A et la coupure, la batterie fournit encore ${nf(Qc,2)} − ${nf(xa,2)} = ${nf(Qc-xa,2)} Ah. ${F(`t = ${FRAC("ΔQ","I")}`)} = ${FRAC(nf(Qc-xa,2),nf(I,1))} = ${nf(dt,3)} h, soit ${U(dt*60,"min")}.`}]; },
/* recharge : énergie prélevée sur le réseau, puis durée */
()=>{ const [sys,Es,Ps]=rnd([["d'un vélo à assistance électrique",[400,500,625,720],[100,150,200]],["d'une trottinette électrique",[360,480,550],[80,100,120]],["d'un robot tondeuse",[150,250,360],[50,80,100]],["d'un scooter électrique",[1500,2000,2400],[400,600,800]]]);
  /* on écarte (1 − s0)/η ≈ 1 : l'énergie prélevée serait égale à celle de la batterie pleine */
  const E=rnd(Es), P=rnd(Ps), [s0,eta]=draw(()=>[rnd([0.1,0.15,0.2,0.25,0.3]),rnd([0.8,0.85,0.9])],v=>far((1-v[0])/v[1],1,0.03)), Em=(1-s0)*E, Er=Em/eta, t=Er/P;
  const ctx=`La batterie ${sys} stocke ${nf(E,0)} Wh quand elle est pleine ; elle est chargée à ${nf(s0*100,0)} %. Le chargeur absorbe ${P} W sur le réseau (puissance supposée constante) et le rendement de la charge vaut ${nf(eta,2)}.`;
  const k=f2_sto_cle(sys);
  return [{fig:f2_sto_recharge({k,E,s0,P,eta,ask:f2_sto_i("E","réseau"," = ?")}),ctx,q:"Quelle énergie faut-il prélever sur le réseau pour la recharger complètement ?",type:"num",ans:Er,tolR:0.02,unit:"Wh",
      expl:`Énergie manquante : ${nf(1-s0,2)} × ${nf(E,0)} = ${nf(Em,1)} Wh. Les pertes obligent à prélever davantage : ${F(`E_réseau = ${FRAC("E_manquante","η")}`)} = ${FRAC(nf(Em,1),nf(eta,2))} = ${U(Er,"Wh")}.`},
    {fig:f2_sto_recharge({k,E,s0,P,eta,ask:"t = ?"}),ctx,q:"Combien de temps dure la recharge ?",type:"num",ans:t,tolR:0.02,unit:"h",
      expl:`${F(`t = ${FRAC("E_réseau","P")}`)} = ${FRAC(nf(Er,1),P)} = ${U(t,"h")}.`}]; },
/* supercondensateur : énergie utilisable entre U_max et U_min */
()=>{ const [lab,C,Um]=rnd([["Un module de supercondensateurs",58,16],["Un module de supercondensateurs",165,48],["Un module de supercondensateurs",63,125],["Un supercondensateur",3000,2.7]]), k=rnd([0.4,0.5,0.6]), Un=k*Um;
  const Emax=0.5*C*Um*Um, E=0.5*C*(Um*Um-Un*Un), fr=100*(1-k*k);
  const ctx=`${lab} (C = ${nf(C,0)} F) alimente un convertisseur entre U_max = ${nf(Um,1)} V et U_min = ${nf(Un,2)} V : en dessous de U_min, le convertisseur ne fonctionne plus.`;
  const fig=f2_sto_scapU({mod:/module/.test(lab),C,Um,Un});
  return [{fig,ctx,q:"Calcule l'énergie réellement utilisable, en kJ.",type:"num",ans:E/1000,tolR:0.02,unit:"kJ",
      expl:`${F("E_u = ½·C·(U_max² − U_min²)")} = 0,5 × ${nf(C,0)} × (${nf(Um,1)}² − ${nf(Un,2)}²) = ${nf(E,0)} J = ${U(E/1000,"kJ")}.`},
    {fig,ctx,q:"Quel pourcentage de l'énergie stockée sous U_max cela représente-t-il ?",type:"num",ans:fr,tolR:0.02,unit:"%",
      expl:`E_max = ½·C·U_max² = ${nf(Emax,0)} J. ${F(`${FRAC("E_u","E_max")} = 1 − (${FRAC("U_min","U_max")})²`)} = 1 − ${nf(k,1)}² = ${U(fr,"%")}. L'énergie variant comme U², s'arrêter à mi-tension permet déjà de récupérer 75 % de l'énergie.`}]; },
/* station de pompage : énergie stockée, puis durée de production */
()=>{ const o=draw(()=>({V:rnd([0.5,1,2,3,4]),H:rnd([150,250,300,400,600,800]),eta:rnd([0.8,0.85,0.9]),P:rnd([100,200,300,500,1000])}),o=>{ const E=1e9*o.V*g*o.H/3.6e9, t=o.eta*E/o.P; return t>=1.5&&t<=30; });
  const m=1e9*o.V, EJ=m*g*o.H, E=EJ/3.6e9, t=o.eta*E/o.P, fig=fx_stock_step({H:`H = ${o.H} m`});
  const ctx=`Station de transfert d'énergie par pompage (STEP) : ${nf(o.V,1)} million${o.V>=2?"s":""} de m³ d'eau sont stockés dans le réservoir haut, H = ${o.H} m au-dessus du réservoir bas. ρ = 1 000 kg/m³, g = 9,81 m/s².`;
  return [{fig,ctx,q:"Quelle énergie potentielle de pesanteur, en MWh, l'eau du réservoir haut représente-t-elle ?",type:"num",ans:E,tolR:0.02,unit:"MWh",
      expl:`m = ρ·V = 1 000 × ${sci(o.V*1e6)} = ${sci(m)} kg. ${F("E = m·g·H")} = ${sci(m)} × 9,81 × ${o.H} = ${sci(EJ)} J. Avec 1 MWh = 3,6·10⁹ J : E = ${U(E,"MWh")}.`},
    {fig,ctx,q:`En turbinage, le rendement vaut ${nf(o.eta,2)} et la puissance électrique produite ${o.P} MW. Pendant combien d'heures la STEP peut-elle produire ?`,type:"num",ans:t,tolR:0.02,unit:"h",
      expl:`Énergie électrique produite : ${F("E_él = η·E")} = ${nf(o.eta,2)} × ${nf(E,0)} = ${nf(o.eta*E,0)} MWh. ${F(`t = ${FRAC("E_él","P")}`)} = ${FRAC(nf(o.eta*E,0),o.P)} = ${U(t,"h")}.`}]; },
/* fiche du fabricant : régime de décharge, puis durée */
()=>{ const [ty,Ub,Qs,tab]=rnd([["lithium-ion",36,[10,12,15],[[0.5,100],[1,97],[2,93],[3,88]]],["LiFePO4",25.6,[20,40,50],[[0.5,100],[1,98],[2,95],[3,91]]],["au plomb",12,[40,60,80],[[0.2,100],[0.5,85],[1,70],[2,55]]]]);
  const Q=rnd(Qs), row=rnd(tab.slice(1)), x=row[0], f=row[1]/100, I=x*Q, tH=f*Q/I, t=60*tH;
  const data=table(["Régime de décharge","Capacité disponible"],tab.map(r=>[`${nf(r[0],1)}C`,`${r[1]} % de la capacité nominale`]));
  const ctx=`Batterie ${ty} de ${nf(Ub,1)} V et de capacité nominale ${Q} Ah. Le tableau du fabricant donne la capacité réellement disponible selon le régime de décharge.`;
  const cir=o=>f2_sto_circuit({k:"moteur",bat:[`${nf(Ub,1)} V`,`${Q} Ah`],I:`I = ${nf(I,1)} A`,cap:"moteur",...o});
  return [{fig:cir({sub:"régime de décharge : ?"}),data,ctx,q:`Elle alimente un moteur qui absorbe ${nf(I,1)} A. À quel régime (en C) est-elle déchargée ?`,type:"num",ans:x,tolR:0.02,unit:"C",
      expl:`${F(`x = ${FRAC("I","Q")}`)} = ${FRAC(nf(I,1),Q)} = ${U(x,"C")} : le courant vaut ${nf(x,1)} fois la valeur numérique de la capacité.`},
    {fig:cir({t:"t = ?"}),data,ctx,q:"Avec les données du tableau, pendant combien de temps peut-elle alimenter ce moteur ?",type:"num",ans:t,tolR:0.02,unit:"min",
      expl:`À ${nf(x,1)}C, seuls ${row[1]} % de la capacité sont disponibles : ${nf(f,2)} × ${Q} = ${nf(f*Q,2)} Ah. ${F(`t = ${FRAC("Q_disp","I")}`)} = ${FRAC(nf(f*Q,2),nf(I,1))} = ${nf(tH,3)} h, soit ${U(t,"min")}. Plus le régime est élevé, moins la batterie restitue de charge.`}]; },
/* courbe du taux de charge : énergie fournie, puis puissance moyenne */
()=>{ const [sys,Eb]=rnd([["un bateau à propulsion électrique",112],["une navette autonome",40],["un robot agricole",15],["un chariot élévateur électrique",24]]);
  const o=draw(()=>({tmax:rnd([8,10,12]),t1:rnd([1,2,3]),dt:rnd([2,3,4,5]),s0:rnd([40,50,60]),s1:rnd([80,90,100]),s2:rnd([20,30,40,50]),s3:rnd([30,40,50,60,70])}),o=>o.t1+o.dt<=o.tmax-1&&o.s1-o.s2>=30&&o.s1>o.s0);
  const t2=o.t1+o.dt, dE=Eb*(o.s1-o.s2)/100, P=dE/o.dt;
  const fig=fx_stock_soc({pts:[[0,o.s0],[o.t1,o.s1],[t2,o.s2],[o.tmax,o.s3]],tmax:o.tmax,ts:1,marks:[{t:o.t1,s:o.s1,lab:"A",dx:-5,dy:-10},{t:t2,s:o.s2,lab:"B",dx:-18,dy:18}]});
  const ctx=`La courbe donne le taux de charge de la batterie (${Eb} kWh) ${dun(sys)} au cours d'une journée de travail.`;
  return [{fig,ctx,q:"Quelle énergie la batterie a-t-elle fournie entre les points A et B ?",type:"num",ans:dE,tolR:0.02,unit:"kWh",
      expl:`Entre A et B, le taux de charge passe de ${o.s1} % à ${o.s2} % : ${F("ΔE = E_bat·Δtaux")} = ${Eb} × ${nf((o.s1-o.s2)/100,2)} = ${U(dE,"kWh")}.`},
    {fig,ctx,q:"Déduis-en la puissance moyenne fournie par la batterie entre A et B.",type:"num",ans:P,tolR:0.02,unit:"kW",
      expl:`La phase dure ${t2} − ${o.t1} = ${o.dt} h. ${F(`P = ${FRAC("ΔE","Δt")}`)} = ${FRAC(nf(dE,2),o.dt)} = ${U(P,"kW")}.`}]; },
/* capteur à réveil périodique : courant moyen, puis autonomie */
()=>{ const Ia=rnd([15,20,30,40,50,80]), ta=rnd([1,2,3,5]), T0=rnd([60,120,300,600]), Is=rnd([0.01,0.02,0.05,0.1]), Q=rnd([1000,2000,2400,2600,3000]);
  const Qp=Ia*ta+Is*(T0-ta), Im=Qp/T0, th=Q/Im, dj=th/24;
  const ctx=`Un capteur connecté se réveille ${T0===60?"chaque minute":`toutes les ${nf(T0/60,0)} min`} : il mesure et transmet pendant ${ta} s en absorbant ${Ia} mA, puis reste en veille (${nf(Is,2)} mA) jusqu'au réveil suivant. Il est alimenté par une pile de ${nf(Q,0)} mAh.`;
  const rv=ask=>f2_sto_reveil({Ia,ta,T0,Is,Q,ask});
  return [{fig:rv(f2_sto_i("I","moy"," = ?")),ctx,q:"Calcule le courant moyen absorbé par le capteur sur une période, en mA.",type:"num",ans:Im,tolR:0.02,unit:"mA",
      expl:`Période T = ${T0} s. Charge consommée par période : ${Ia} × ${ta} + ${nf(Is,2)} × ${T0-ta} = ${nf(Qp,2)} mA·s. ${F(`I_moy = ${FRAC("Q_période","T")}`)} = ${FRAC(nf(Qp,2),T0)} = ${U(Im,"mA")}.`},
    {fig:rv("autonomie = ?"),ctx,q:"Déduis-en l'autonomie de la pile, en jours.",type:"num",ans:dj,tolR:0.02,unit:"jours",
      expl:`${F(`t = ${FRAC("Q","I_moy")}`)} = ${FRAC(nf(Q,0),nf(Im,4))} = ${nf(th,0)} h, soit ${FRAC(`${nf(th,0)} h`,"24 h")} = ${U(dj,"jours")}. La veille pèse lourd : réduire son courant allonge beaucoup l'autonomie.`}]; },
/* site isolé : jours d'autonomie, puis nombre de batteries */
()=>{ const [ty,p,Ub,Qb]=rnd([["au plomb",0.5,12,220],["au plomb",0.5,12,110],["LiFePO4",0.9,12.8,100],["LiFePO4",0.8,25.6,100]]);
  const o=draw(()=>({Ej:rnd([600,800,1200,1500,2000,2500]),nj:rnd([2,3,4])}),o=>{ const r=o.nj*o.Ej/p/(Ub*Qb); return net(r)&&r<=16; });
  const Es=o.nj*o.Ej/p, Eu=Ub*Qb, r=Es/Eu, N=Math.ceil(r);
  const ctx=`Un refuge isolé, alimenté par des panneaux solaires, consomme ${nf(o.Ej,0)} Wh par jour. Ses batteries doivent assurer ${o.nj} jours d'autonomie sans soleil, sans être déchargées à plus de ${nf(p*100,0)} %.`;
  const rf=q=>f2_sto_refuge({Ej:o.Ej,nj:o.nj,p,Ub,Qb,q});
  return [{fig:rf(0),ctx,q:"Quelle énergie les batteries doivent-elles pouvoir stocker ?",type:"num",ans:Es,tolR:0.02,unit:"Wh",
      expl:`Énergie consommée en ${o.nj} jours : ${o.nj} × ${nf(o.Ej,0)} = ${nf(o.nj*o.Ej,0)} Wh. Elle ne doit représenter que ${nf(p*100,0)} % de l'énergie stockée : ${F(`E_stock = ${FRAC("n·E_jour","p")}`)} = ${FRAC(nf(o.nj*o.Ej,0),nf(p,1))} = ${U(Es,"Wh")}.`},
    {fig:rf(1),ctx,q:`On utilise des batteries ${ty} de ${nf(Ub,1)} V et ${Qb} Ah. Combien en faut-il au minimum ?`,type:"num",ans:N,tolA:0,unit:"batteries",
      expl:`Une batterie stocke ${nf(Ub,1)} × ${Qb} = ${nf(Eu,0)} Wh. n ≥ ${FRAC(nf(Es,0),nf(Eu,0))} = ${nf(r,2)} : il faut ${U(N,N>1?"batteries":"batterie")}.`}]; },
/* supercondensateur : énergie avant freinage, puis tension après */
()=>{ const [C,Um]=rnd([[165,48],[63,125],[94,75],[58,16]]);
  const o=draw(()=>({U1:Math.round(Um*rnd([0.4,0.5,0.55,0.6])),E:rnd([2,5,10,20,40,60,80,100,150,200])*1000}),o=>{ const U2=Math.sqrt(o.U1*o.U1+2*o.E/C); return U2<=0.95*Um&&U2>=1.1*o.U1; });
  const E1=0.5*C*o.U1*o.U1, E2=E1+o.E, U2=Math.sqrt(2*E2/C);
  const ctx=`Un module de supercondensateurs (C = ${C} F, tension maximale ${Um} V) est chargé sous U1 = ${o.U1} V. Un freinage lui fournit ensuite ${nf(o.E/1000,0)} kJ.`;
  const fr=q=>f2_sto_frein({C,Um,U1:o.U1,E:o.E,q});
  return [{fig:fr(0),ctx,q:"Quelle énergie le module stocke-t-il avant le freinage, en kJ ?",type:"num",ans:E1/1000,tolR:0.02,unit:"kJ",
      expl:`${F("E1 = ½·C·U1²")} = 0,5 × ${C} × ${o.U1}² = ${nf(E1,0)} J = ${U(E1/1000,"kJ")}.`},
    {fig:fr(1),ctx,q:"Quelle est la tension du module après le freinage ?",type:"num",ans:U2,tolR:0.02,unit:"V",
      expl:`Après le freinage : E2 = ${nf(E1,0)} + ${nf(o.E,0)} = ${nf(E2,0)} J. ${F(`U2 = √(${FRAC("2·E2","C")})`)} = √(${FRAC(`2 × ${nf(E2,0)}`,C)}) = ${U(U2,"V")}, sous les ${Um} V maximaux : le module peut absorber ce freinage.`}]; }
];

const ST3=[
/* dimensionner la capacité pour une exigence d'autonomie, puis choisir dans un catalogue */
()=>{ const CAT=[5,7.5,10,12,15,20,25,30,40,50];
  const o=draw(()=>({P:rnd([40,60,75,85,120,150,200]),t:rnd([1.5,2,2.5,3,4,5,6]),Ub:rnd([12,24,36]),p:rnd([0.8,0.9])}),o=>{ const Q=o.P*o.t/(o.p*o.Ub), i=CAT.findIndex(c=>c>=Q); return i>0&&i<=CAT.length-2&&CAT.every(c=>far(c,Q,0.05)); });
  const Et=o.P*o.t, Es=Et/o.p, Q=Es/o.Ub, i=CAT.findIndex(c=>c>=Q), ok=CAT[i], opts=[CAT[i-1],ok,CAT[i+1],CAT[i+2]].filter(x=>x!=null);
  const ctx=`Exigence : un robot de puissance moyenne ${o.P} W doit fonctionner ${nf(o.t,1)} h sans recharge. Sa batterie de ${o.Ub} V ne doit pas être déchargée à plus de ${nf(o.p*100,0)} %.`;
  const fig=f2_sto_auto({k:"robot",cap:"robot",bt:`${o.Ub} V · ${f2_sto_q("Q = ?")}`,p:o.p,flow:`P = ${o.P} W`,sub:`pendant ${nf(o.t,1)} h`,alt:`Robot de ${o.P} W et jauge de sa batterie de ${o.Ub} V, de capacité inconnue`});
  return [{fig,ctx,q:"Calcule la capacité minimale de la batterie, en Ah.",type:"num",ans:Q,tolR:0.02,unit:"Ah",
      expl:`Énergie consommée : ${F("E = P·t")} = ${o.P} × ${nf(o.t,1)} = ${nf(Et,Et%1?1:0)} Wh. Elle ne doit représenter que ${nf(o.p*100,0)} % de l'énergie stockée : E_stock = ${FRAC(nf(Et,Et%1?1:0),nf(o.p,1))} = ${nf(Es,1)} Wh. ${F(`Q = ${FRAC("E_stock","U")}`)} = ${FRAC(nf(Es,1),o.Ub)} = ${U(Q,"Ah")}.`},
    {fig,ctx,q:`Batteries disponibles en ${o.Ub} V : ${CAT.map(c=>n4(c)).join(" · ")} Ah. Laquelle choisir pour satisfaire l'exigence avec la batterie la plus légère ?`,type:"ch",...mc(`${n4(ok)} Ah`,opts.filter(x=>x!==ok).map(x=>`${n4(x)} Ah`)),
      expl:`Il faut Q ≥ ${nf(Q,2)} Ah : la plus petite capacité qui convient est ${F(n4(ok)+" Ah")}. Avec ${n4(CAT[i-1])} Ah, l'autonomie serait insuffisante ; une batterie plus grande conviendrait aussi, mais serait plus lourde.`}]; },
/* vérifier une proposition de pack : énergie, masse, conclusion */
()=>{ const [ty,Uc,Qc,mg]=rnd([["18650",3.6,3.4,48],["18650",3.6,2.9,46],["21700",3.6,5,70]]), tgt=rnd([0,1,2,3]);
  const o=draw(()=>{ const ns=rnd([10,12,13,14]), np=rnd([3,4,5,6]), E=ns*np*Uc*Qc, m=1.25*ns*np*mg/1000; return {ns,np,E,m,Emin:50*Math.round(E*rnd([0.75,0.85,0.9,1.1,1.15,1.3])/50),mmax:Math.round(m*rnd([0.75,0.85,0.9,1.1,1.15,1.3])*10)/10}; },
    o=>far(o.E,o.Emin,0.05)&&far(o.m,o.mmax,0.05)&&(o.E>=o.Emin?0:1)+(o.m<=o.mmax?0:2)===tgt);
  const fig=fx_stock_pack({ns:o.ns,np:o.np,cap:`pack ${o.ns}S${o.np}P proposé`,lab:`cellule ${ty} : ${nf(Uc,1)} V · ${nf(Qc,1)} Ah · ${mg} g`});
  const ctx=`Exigences pour la batterie d'un robot : énergie d'au moins ${nf(o.Emin,0)} Wh et masse d'au plus ${nf(o.mmax,1)} kg. Le boîtier, les connexions et le système de gestion ajoutent 25 % à la masse des cellules.`;
  const C=["Oui : les deux exigences sont satisfaites","Non : l'énergie est insuffisante","Non : la masse est trop élevée","Non : ni l'énergie ni la masse ne conviennent"];
  return [{fig,ctx,q:"Calcule l'énergie stockée par le pack proposé.",type:"num",ans:o.E,tolR:0.02,unit:"Wh",
      expl:`${F("E = n·p·U_cell·Q_cell")} = ${o.ns} × ${o.np} × ${nf(Uc,1)} × ${nf(Qc,1)} = ${U(o.E,"Wh")}.`},
    {fig,ctx,q:"Calcule la masse du pack complet.",type:"num",ans:o.m,tolR:0.02,unit:"kg",
      expl:`Cellules : ${o.ns*o.np} × ${mg} g = ${nf(o.ns*o.np*mg/1000,3)} kg. Avec 25 % de plus : ${F("m = 1,25 × m_cellules")} = ${U(o.m,"kg")}.`},
    {fig,ctx,q:"Le pack proposé satisfait-il les deux exigences ?",type:"ch",ch:C,ok:tgt,
      expl:`Énergie : ${nf(o.E,0)} Wh ${o.E>=o.Emin?"≥":"<"} ${nf(o.Emin,0)} Wh ; masse : ${nf(o.m,2)} kg ${o.m<=o.mmax?"≤":">"} ${nf(o.mmax,1)} kg. ${C[tgt]}.`}]; },
/* bilan énergétique d'une journée avec charges rapides */
()=>{ const tgt=rnd([0,1]);
  const o=draw(()=>({Eb:rnd([200,250,300,400]),s0:rnd([0.9,0.95,1]),n:rnd([12,14,16,18,20]),Et:rnd([18,20,22,25,28]),Pc:rnd([150,200,250,300,400]),tc:rnd([3,4,5,6]),sm:rnd([0.1,0.15,0.2,0.25,0.3])}),
    o=>{ const Ec=o.Pc*o.tc/60, Ef=o.s0*o.Eb+(o.n-1)*Ec-o.n*o.Et; return Ec<o.Et&&Ef>0&&far(Ef,o.sm*o.Eb,0.08)&&(Ef>=o.sm*o.Eb)===(tgt===0); });
  const E0=o.s0*o.Eb, Ec=o.Pc*o.tc/60, Ech=(o.n-1)*Ec, Eco=o.n*o.Et, Ef=E0+Ech-Eco, Er=o.sm*o.Eb, ok=Ef>=Er;
  const ctx=`Navette électrique : batterie de ${o.Eb} kWh, chargée à ${nf(o.s0*100,0)} % le matin. Elle effectue ${o.n} trajets par jour, de ${o.Et} kWh chacun. Entre deux trajets, une charge rapide de ${o.tc} min à ${o.Pc} kW est faite au terminus (${o.n-1} charges, rendement supposé égal à 1). Exigence : garder au moins ${nf(o.sm*100,0)} % de charge en fin de journée.`;
  const fig=f2_sto_navette({Eb:o.Eb,s0:o.s0,n:o.n,Et:o.Et,Pc:o.Pc,tc:o.tc,sm:o.sm});
  return [{fig,ctx,q:"Calcule l'énergie restant dans la batterie en fin de journée.",type:"num",ans:Ef,tolR:0.02,unit:"kWh",
      expl:`Départ : ${nf(o.s0,2)} × ${o.Eb} = ${nf(E0,1)} kWh. Charges : ${o.n-1} × ${o.Pc} kW × ${FRAC(`${o.tc}`,"60")} h = ${nf(Ech,1)} kWh. Consommation : ${o.n} × ${o.Et} = ${nf(Eco,0)} kWh. ${F("E_fin = E_départ + E_charges − E_consommée")} = ${U(Ef,"kWh")}.`},
    {fig,ctx,q:"L'exigence de réserve en fin de journée est-elle satisfaite ?",type:"ch",ch:YN,ok:ok?0:1,
      expl:`Réserve exigée : ${nf(o.sm,2)} × ${o.Eb} = ${nf(Er,1)} kWh. ${nf(Ef,1)} kWh ${ok?"≥":"<"} ${nf(Er,1)} kWh : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faudrait allonger les charges rapides ou augmenter leur puissance."}`}]; },
/* supercondensateurs ou batterie : l'énergie ET la puissance dimensionnent la masse */
()=>{ const o=draw(()=>({P:rnd([50,100,150,200,300]),tp:rnd([2,3,5,8,10,15,20,30,45,60]),es:rnd([4,5,6]),ps:rnd([8,10,12]),eb:rnd([120,140,160]),pb:rnd([0.8,1,1.2,1.5])}),
    o=>{ const E=o.P*o.tp/3.6; return far(Math.max(E/o.es,o.P/o.ps),Math.max(E/o.eb,o.P/o.pb),0.12); });
  const E=o.P*o.tp/3.6, msE=E/o.es, msP=o.P/o.ps, ms=Math.max(msE,msP), mbE=E/o.eb, mbP=o.P/o.pb, mb=Math.max(mbE,mbP), sup=ms<mb;
  const data=table(["Technologie","Énergie massique","Puissance massique"],[["Supercondensateurs",`${o.es} Wh/kg`,`${o.ps} kW/kg`],["Batterie lithium-ion",`${o.eb} Wh/kg`,`${nf(o.pb,1)} kW/kg`]]);
  const ctx=`À chaque freinage, un tramway doit absorber une puissance de ${o.P} kW pendant ${o.tp} s. Le stockage embarqué doit accepter à la fois cette énergie et cette puissance.`;
  const fig=f2_sto_tram({P:o.P,tp:o.tp});
  return [{fig,data,ctx,q:"Calcule l'énergie à stocker à chaque freinage, en Wh.",type:"num",ans:E,tolR:0.02,unit:"Wh",
      expl:`${F("E = P·t")} = ${nf(o.P*1000,0)} × ${o.tp} = ${nf(o.P*1000*o.tp,0)} J, soit ${FRAC(nf(o.P*1000*o.tp,0),"3 600")} = ${U(E,"Wh")}.`},
    {fig,data,ctx,q:"Quelle masse minimale de supercondensateurs faut-il pour stocker cette énergie et accepter cette puissance ?",type:"num",ans:ms,tolR:0.02,unit:"kg",
      expl:`Pour l'énergie : ${FRAC(nf(E,1),o.es)} = ${nf(msE,1)} kg ; pour la puissance : ${FRAC(o.P,o.ps)} = ${nf(msP,1)} kg. Il faut satisfaire les deux : ${F(`m = max(${FRAC("E","e_m")} ; ${FRAC("P","p_m")})`)} = ${U(ms,"kg")}.`},
    {fig,data,ctx,q:"Quelle solution est la plus légère ?",type:"ch",ch:["Les supercondensateurs","La batterie lithium-ion"],ok:sup?0:1,
      expl:`Batterie : ${FRAC(nf(E,1),o.eb)} = ${nf(mbE,1)} kg pour l'énergie, mais ${FRAC(o.P,nf(o.pb,1))} = ${nf(mbP,1)} kg pour la puissance, soit ${nf(mb,1)} kg. ${sup?`Les supercondensateurs (${nf(ms,1)} kg) sont plus légers : pour une pointe de puissance brève, c'est la puissance massique qui dimensionne.`:`La batterie (${nf(mb,1)} kg) est plus légère que les supercondensateurs (${nf(ms,1)} kg) : sur une durée longue, c'est l'énergie massique qui dimensionne.`}`}]; },
/* fiche technique d'une cellule : courant de pointe et nombre de branches */
()=>{ const [nm,Uc,Qc,Im,mg,Uh]=rnd([["Li-ion 18650 « énergie »",3.6,3.4,10,48,4.2],["Li-ion 18650 « puissance »",3.6,3,20,47,4.2],["Li-ion 21700",3.6,5,15,70,4.2],["LiFePO4 26650",3.2,3,10,86,3.65]]);
  const o=draw(()=>({ns:rnd([10,13,14]),P:rnd([800,1000,1200,1500,2000,2500])}),o=>{ const r=o.P/(o.ns*Uc)/Im; return net(r)&&r>=1.2&&r<=8; });
  const Up=o.ns*Uc, I=o.P/Up, r=I/Im, p=Math.ceil(r), E=o.ns*p*Uc*Qc;
  const data=table(["Fiche technique de la cellule",""],[["Technologie",nm],["Tension nominale",`${nf(Uc,1)} V`],["Tension de fin de charge",`${nf(Uh,2)} V`],["Tension de fin de décharge","2,5 V"],["Capacité",`${nf(Qc*1000,0)} mAh`],["Courant de décharge continu maximal",`${Im} A`],["Masse",`${mg} g`]]);
  const ctx=`Une trottinette utilise un pack de ${o.ns} cellules en série par branche. Au démarrage, le moteur appelle une puissance de ${nf(o.P,0)} W. On raisonne avec la tension nominale du pack.`;
  const fig=fx_stock_pack({ns:o.ns,np:5,npLab:"p = ? branches",cap:"pack de la trottinette",U:"U",lab:`moteur au démarrage : ${nf(o.P,0)} W`,
    add:g=>L(366,g.ym-9,366,g.yA-24,"v-t","c")+T(358,g.yA-28,"I = ?","v-lab c","end"),alt:`Pack de la trottinette : ${o.ns} cellules en série par branche, nombre de branches inconnu`});
  return [{fig,data,ctx,q:"Calcule le courant que le pack doit fournir pendant cette pointe de puissance.",type:"num",ans:I,tolR:0.02,unit:"A",
      expl:`U = ${o.ns} × ${nf(Uc,1)} = ${nf(Up,1)} V. ${F(`I = ${FRAC("P","U")}`)} = ${FRAC(nf(o.P,0),nf(Up,1))} = ${U(I,"A")}.`},
    {fig,data,ctx,q:"Combien de branches en parallèle faut-il au minimum pour que chaque cellule reste sous son courant de décharge maximal ?",type:"num",ans:p,tolA:0,unit:"branches",
      expl:`Les branches se partagent le courant : ${F(`p ≥ ${FRAC("I","I_max")}`)} = ${FRAC(nf(I,2),Im)} = ${nf(r,2)}, donc ${U(p,"branches")}.`},
    {fig:fx_stock_pack({ns:o.ns,np:p,cap:`pack ${o.ns}S${p}P de la trottinette`,U:"U",lab:`cellule : ${nf(Uc,1)} V · ${nf(Qc,1)} Ah · pack : ${f2_sto_q("E = ?")}`}),data,ctx,q:`Quelle énergie stocke alors le pack ${o.ns}S${p}P ?`,type:"num",ans:E,tolR:0.02,unit:"Wh",
      expl:`${F("E = n·p·U_cell·Q_cell")} = ${o.ns} × ${p} × ${nf(Uc,1)} × ${nf(Qc,1)} = ${U(E,"Wh")}. Ici, c'est la puissance de pointe, et non l'énergie, qui impose le nombre de branches.`}]; },
/* batterie externe : raisonner en énergie, pas en mAh */
()=>{ const o=draw(()=>({Qb:rnd([10000,15000,20000,26800]),eta:rnd([0.8,0.85,0.9]),Qp:rnd([3000,3500,4000,4500,5000]),Up:rnd([3.85,3.87])}),o=>{ const r=o.eta*3.7*o.Qb/(o.Up*o.Qp); return net(r)&&Math.floor(r)<Math.floor(o.Qb/o.Qp); });
  const Eb=3.7*o.Qb/1000, Eu=o.eta*Eb, Ep=o.Up*o.Qp/1000, r=Eu/Ep, n=Math.floor(r);
  const fig=fx_stock_chaine({b:[{t:["Cellules","3,7 V"],v:[`${nf(o.Qb,0)} mAh`]},{t:["Convertisseur","5 V"],v:["rendement global",nf(o.eta,2)]},{t:["Batterie du","téléphone"],v:[`${nf(o.Up,2)} V`,`${nf(o.Qp,0)} mAh`]}]});
  const ctx=`Une batterie externe de ${nf(o.Qb,0)} mAh (cellules de 3,7 V) recharge un téléphone dont la batterie fait ${nf(o.Up,2)} V et ${nf(o.Qp,0)} mAh. Le rendement global de la chaîne (conversion en 5 V, puis charge du téléphone) vaut ${nf(o.eta,2)}.`;
  return [{fig,ctx,q:"Combien de recharges complètes du téléphone la batterie externe permet-elle ?",type:"num",ans:n,tolA:0,unit:"recharges",
      expl:`Batterie externe : ${F("E = U·Q")} = 3,7 × ${nf(o.Qb/1000,1)} = ${nf(Eb,1)} Wh, dont ${nf(o.eta,2)} × ${nf(Eb,1)} = ${nf(Eu,2)} Wh arrivent au téléphone. Une recharge : ${nf(o.Up,2)} × ${nf(o.Qp/1000,1)} = ${nf(Ep,3)} Wh. n = ${FRAC(nf(Eu,2),nf(Ep,3))} = ${nf(r,2)} : ${U(n,n>1?"recharges":"recharge")} complète${n>1?"s":""}.`},
    {fig,ctx,q:"Pourquoi ne peut-on pas simplement diviser les mAh de la batterie externe par ceux du téléphone ?",type:"ch",...mc("Les mAh ne se comparent qu'à tension égale : il faut raisonner en énergie (Wh), puis tenir compte des pertes de conversion",["Parce que les mAh de la batterie externe sont mesurés sous 5 V","Parce que le téléphone ne se recharge jamais au-delà de 50 %","Parce qu'une batterie externe perd la moitié de sa charge en une journée"]),
      expl:`Le calcul naïf donne ${nf(o.Qb/o.Qp,2)} recharges. Mais l'énergie dépend aussi de la tension (${F("E = U·Q")}), et chaque conversion (3,7 V → 5 V → ${nf(o.Up,2)} V) a des pertes : on ne peut comparer que des énergies utiles.`}]; },
/* repérer l'erreur dans un calcul */
()=>{ const v=rnd([0,1,2,3,4,5]); let ctx, st, bad, why, fig;
  if(v===0){ const ns=rnd([3,4,5,6]), np=rnd([2,3]), Uc=3.6, Qc=rnd([2.5,3]), Uw=ns*Uc, Qw=ns*np*Qc;
    ctx=`Énergie d'un pack ${ns}S${np}P de cellules de ${nf(Uc,1)} V et ${nf(Qc,1)} Ah.`; fig=fx_stock_pack({ns,np,cap:`pack ${ns}S${np}P`,U:"U",lab:`cellule : ${nf(Uc,1)} V · ${nf(Qc,1)} Ah`});
    st=[`U = ${ns} × ${nf(Uc,1)} = ${nf(Uw,1)} V`,`Q = ${ns} × ${np} × ${nf(Qc,1)} = ${nf(Qw,1)} Ah`,`E = U·Q = ${nf(Uw*Qw,1)} Wh`]; bad=1;
    why=`En série, les capacités ne s'ajoutent pas : seules les ${np} branches en parallèle comptent, Q = ${np} × ${nf(Qc,1)} = ${nf(np*Qc,1)} Ah, d'où E = ${nf(Uw*np*Qc,1)} Wh.`; }
  else if(v===1){ const Q=rnd([1800,2200,2600,3000]), I=rnd([0.4,0.5,0.8]);
    ctx=`Autonomie d'une batterie de ${nf(Q,0)} mAh qui alimente une carte absorbant ${nf(I,1)} A.`; fig=f2_sto_circuit({k:"carte",bat:[nf(Q,0),"mAh"],I:`I = ${nf(I,1)} A`,t:"t = ?",cap:"carte"});
    st=[`t = ${FRAC("Q","I")} = ${FRAC(nf(Q,0),nf(I,1))} = ${nf(Q/I,0)} h`,`soit ${FRAC(nf(Q/I,0),"24")} = ${nf(Q/I/24,0)} jours`,"La carte fonctionne donc plusieurs mois sans recharge."]; bad=0;
    why=`Q doit être en Ah puisque I est en A : Q = ${nf(Q/1000,1)} Ah, donc t = ${nf(Q/1000/I,2)} h.`; }
  else if(v===2){ const P=rnd([40,50,60,80]), Q=rnd([10,12,15]), E=24*Q;
    ctx=`Autonomie d'un robot de ${P} W alimenté par une batterie de 24 V et ${Q} Ah, qu'on ne décharge jamais à plus de 80 %.`; fig=f2_sto_auto({k:"robot",cap:"robot",bt:`24 V · ${Q} Ah`,p:0.8,flow:`P = ${P} W`,ask:"t = ?"});
    st=[`E = U·Q = 24 × ${Q} = ${nf(E,0)} Wh`,`Puissance consommée : P = ${P} W`,`t = ${FRAC("E","P")} = ${FRAC(nf(E,0),P)} = ${nf(E/P,2)} h`]; bad=2;
    why=`Seuls 80 % de l'énergie sont utilisables : t = 0,8 × ${FRAC(nf(E,0),P)} = ${nf(0.8*E/P,2)} h.`; }
  else if(v===3){ const C=rnd([350,650,1200,3000]);
    ctx=`Énergie stockée par un supercondensateur de ${C} F chargé sous 2,7 V.`; fig=f2_sto_scap({mod:false,C,U:2.7});
    st=[`E = C·U = ${C} × 2,7 = ${nf(C*2.7,0)} J`,`E = ${FRAC(nf(C*2.7,0),"3 600")} = ${nf(C*2.7/3600,3)} Wh`,"Il stocke donc très peu d'énergie."]; bad=0;
    why=`L'énergie d'un condensateur vaut ${F("E = ½·C·U²")} = 0,5 × ${C} × 2,7² = ${nf(0.5*C*2.7*2.7,0)} J (C·U est une charge, en coulombs).`; }
  else if(v===4){ const E=rnd([400,500,600,720]), eta=rnd([0.8,0.85,0.9]), P=rnd([100,150,200]);
    ctx=`Recharge de ${E} Wh dans une batterie, avec un rendement de charge de ${nf(eta,2)} et un chargeur absorbant ${P} W.`; fig=f2_sto_recharge({P,eta,bl:`${E} Wh à stocker`});
    st=[`Énergie à stocker : ${E} Wh`,`Énergie prélevée sur le réseau : ${E} × ${nf(eta,2)} = ${nf(E*eta,0)} Wh`,`Durée : ${FRAC(nf(E*eta,0),P)} = ${nf(E*eta/P,2)} h`]; bad=1;
    why=`Les pertes obligent à prélever plus que l'énergie stockée : ${FRAC(E,nf(eta,2))} = ${nf(E/eta,0)} Wh, soit ${nf(E/eta/P,2)} h de charge.`; }
  else { const Uc=rnd([3.6,3.7]), Q=rnd([2,2.5,3]);
    ctx=`Énergie, en joules, d'une cellule de ${nf(Uc,1)} V et ${nf(Q,1)} Ah.`; fig=f2_sto_cellule({U:Uc,Q});
    st=[`Q = ${nf(Q,1)} Ah et U = ${nf(Uc,1)} V`,`E = U·Q = ${nf(Uc,1)} × ${nf(Q,1)} = ${nf(Uc*Q,2)} Wh`,`E = ${FRAC(nf(Uc*Q,2),"3 600")} = ${nf(Uc*Q/3600,5)} J`]; bad=2;
    why=`1 Wh = 3 600 J : on multiplie, E = ${nf(Uc*Q,2)} × 3 600 = ${nf(Uc*Q*3600,0)} J.`; }
  return {fig,ctx,data:ol(st),q:"Un élève a rédigé ce calcul. À quelle étape se trouve la première erreur ?",type:"ch",ch:["Étape 1","Étape 2","Étape 3"],ok:bad,expl:`L'erreur est à l'étape ${bad+1}. ${why}`}; },
/* voiture électrique : part du chauffage dans l'autonomie */
()=>{ const E=rnd([30,40,50,60,75]), d0=rnd([200,240,260,300,350,400]), d1=Math.round(d0*rnd([0.78,0.8,0.83,0.85,0.88])), v=rnd([40,50,60,80]);
  const Et=E*d1/d0, Ech=E-Et, th=d1/v, Pch=Ech/th;
  const ctx=`Voiture électrique : batterie de ${E} kWh utilisables. À la vitesse constante de ${v} km/h, le constructeur annonce ${d0} km d'autonomie sans chauffage, et ${d1} km avec le chauffage en marche.`;
  const vt=q=>f2_sto_voiture({E,v,d0,d1,q});
  return [{fig:vt(0),ctx,q:`Calcule l'énergie consommée par la traction pour parcourir ${d1} km.`,type:"num",ans:Et,tolR:0.02,unit:"kWh",
      expl:`Sans chauffage, toute l'énergie sert à la traction : ${FRAC(E,d0)} = ${nf(E/d0,4)} kWh/km. Pour ${d1} km : ${F(`E_t = ${FRAC("d·E","d0")}`)} = ${d1} × ${FRAC(E,d0)} = ${U(Et,"kWh")}.`},
    {fig:vt(1),ctx,q:"Déduis-en l'énergie utilisée par le chauffage jusqu'à la décharge complète.",type:"num",ans:Ech,tolR:0.02,unit:"kWh",
      expl:`${F("E_ch = E − E_t")} = ${E} − ${nf(Et,2)} = ${U(Ech,"kWh")}.`},
    {fig:vt(2),ctx,q:"Quelle est la puissance moyenne absorbée par le chauffage ?",type:"num",ans:Pch,tolR:0.02,unit:"kW",
      expl:`Durée du trajet avec chauffage : ${FRAC(d1,v)} = ${nf(th,3)} h. ${F(`P = ${FRAC("E_ch","t")}`)} = ${FRAC(nf(Ech,2),nf(th,3))} = ${U(Pch,"kW")}.`}]; },
/* taux de charge décroissant : pente, instant du seuil, exigence */
()=>{ const o=draw(()=>({s0:rnd([80,90,100]),t1:rnd([2,3,4]),ds:rnd([20,30,40]),th:rnd([20,25,30]),Tq:rnd([4,5,6,7,8,10,12])}),o=>{ const k=o.ds/o.t1, tt=(o.s0-o.th)/k; return o.s0-o.ds>=o.th+10&&far(tt,o.Tq,0.06)&&tt<=14; });
  const k=o.ds/o.t1, s1=o.s0-o.ds, tt=(o.s0-o.th)/k, tmax=Math.min(16,Math.max(Math.ceil(tt)+2,o.Tq+2)), ok=tt>=o.Tq;
  const fig=fx_stock_soc({pts:[[0,o.s0],[o.t1,s1]],tmax,ts:1,th:o.th,marks:[{t:o.t1,s:s1,lab:"M"}]});
  const ctx=`Un robot fonctionne sur batterie seule. La courbe donne son taux de charge mesuré pendant les ${o.t1} premières heures ; il doit rentrer se recharger quand le taux atteint le seuil de ${o.th} % (tirets).`;
  return [{fig,ctx,q:"Sur la courbe, de combien de points de pourcentage le taux de charge diminue-t-il par heure ?",type:"num",ans:k,tolR:0.02,unit:"%/h",
      expl:`La droite passe de ${o.s0} % (t = 0) à ${s1} % (point M, t = ${o.t1} h) : ${F(`a = ${FRAC("Δtaux","Δt")}`)} = ${FRAC(`${o.s0} − ${s1}`,o.t1)} = ${U(k,"%/h")}.`},
    {fig,ctx,q:"En supposant que la décroissance reste linéaire, au bout de combien de temps le seuil est-il atteint ?",type:"num",ans:tt,tolR:0.02,unit:"h",
      expl:`taux(t) = ${o.s0} − ${nf(k,2)}·t atteint ${o.th} % pour ${F(`t = ${FRAC("taux0 − seuil","a")}`)} = ${FRAC(`${o.s0} − ${o.th}`,nf(k,2))} = ${U(tt,"h")}.`},
    {fig,ctx,q:`Exigence : fonctionner au moins ${o.Tq} h avant de rentrer se recharger. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(tt,2)} h ${ok?"≥":"<"} ${o.Tq} h : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* récupération au freinage : charge rendue, taux de récupération, exigence */
()=>{ const tgt=rnd([0,1]);
  const o=draw(()=>({Ef:rnd([200,300,400,500,600,800]),Ub:rnd([24,36,48]),n:rnd([20,30,40,50]),Qc:rnd([3000,4000,5000,6000,8000]),req:rnd([1,2,3,4,5,8,10])}),o=>{ const tau=o.n*o.Ef/o.Ub/3.6/o.Qc*100; return far(tau,o.req,0.08)&&tau>=0.5&&tau<=25&&(tau>=o.req)===(tgt===0); });
  const Qf=o.Ef/o.Ub/3.6, Qr=o.n*Qf, tau=Qr/o.Qc*100, ok=tau>=o.req;
  const ctx=`Vélo à assistance électrique avec récupération d'énergie : chaque freinage renvoie ${o.Ef} J à la batterie de ${o.Ub} V. Sur un trajet comportant ${o.n} freinages, la batterie a fourni ${nf(o.Qc,0)} mAh au moteur.`;
  const rc=q=>f2_sto_recup({Ef:o.Ef,Ub:o.Ub,n:o.n,Qc:o.Qc,q});
  return [{fig:rc(0),ctx,q:"Quelle charge électrique, en mAh, chaque freinage renvoie-t-il à la batterie ?",type:"num",ans:Qf,tolR:0.02,unit:"mAh",
      expl:`${F(`Q = ${FRAC("E","U")}`)} = ${FRAC(o.Ef,o.Ub)} = ${nf(o.Ef/o.Ub,3)} C (A·s). 1 mAh = 3,6 C : Q = ${FRAC(nf(o.Ef/o.Ub,3),"3,6")} = ${U(Qf,"mAh")}.`},
    {fig:rc(1),ctx,q:`Calcule le taux de récupération τ = ${FRAC("Q_récupérée","Q_fournie")} sur le trajet, en %.`,type:"num",ans:tau,tolR:0.02,unit:"%",
      expl:`Q_récupérée = ${o.n} × ${nf(Qf,3)} = ${nf(Qr,1)} mAh. ${F(`τ = ${FRAC("Q_récupérée","Q_fournie")}`)} = ${FRAC(nf(Qr,1),nf(o.Qc,0))} = ${U(tau,"%")}.`},
    {fig:rc(2),ctx,q:`Exigence : récupérer au moins ${o.req} % de la charge fournie. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(tau,2)} % ${ok?"≥":"<"} ${o.req} % : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite."}`}]; },
/* supercondensateurs de secours d'un monte-charge : énergie, capacité, choix */
()=>{ const CAT=[20,30,50,83,110,165,250,330,500];
  const o=draw(()=>({m:rnd([200,300,500,800,1000,1500]),h:rnd([3,5,8,10,12]),eta:rnd([0.7,0.75,0.8]),k:rnd([0.5,0.6])}),o=>{ const Cm=2*o.m*g*o.h/o.eta/(48*48*(1-o.k*o.k)), i=CAT.findIndex(c=>c>=Cm); return i>=1&&i<=CAT.length-2&&CAT.every(c=>far(c,Cm,0.06)); });
  const Ep=o.m*g*o.h, E=Ep/o.eta, Un=48*o.k, Cm=2*E/(48*48-Un*Un), i=CAT.findIndex(c=>c>=Cm), ok=CAT[i], opts=[CAT[i-1],ok,CAT[i+1],CAT[i+2]].filter(x=>x!=null);
  const ctx=`En cas de coupure du réseau, un monte-charge doit pouvoir terminer une montée de ${o.h} m avec ${nf(o.m,0)} kg grâce à des supercondensateurs. Rendement de la chaîne de puissance : ${nf(o.eta,2)}. Le variateur fonctionne entre 48 V (module chargé) et ${nf(Un,1)} V.`;
  const mt=q=>f2_sto_monte({m:o.m,h:o.h,Un,q});
  return [{fig:mt(0),ctx,q:"Quelle énergie les supercondensateurs doivent-ils fournir, en kJ ?",type:"num",ans:E/1000,tolR:0.02,unit:"kJ",
      expl:`Énergie utile : ${F("Ep = m·g·h")} = ${nf(o.m,0)} × 9,81 × ${o.h} = ${nf(Ep,0)} J. Les pertes obligent à fournir plus : ${FRAC(nf(Ep,0),nf(o.eta,2))} = ${nf(E,0)} J = ${U(E/1000,"kJ")}.`},
    {fig:mt(1),ctx,q:"Calcule la capacité minimale du module de supercondensateurs.",type:"num",ans:Cm,tolR:0.02,unit:"F",
      expl:`Entre U_max et U_min, le module fournit ${F("½·C·(U_max² − U_min²)")}, d'où ${F(`C = ${FRAC("2·E","U_max² − U_min²")}`)} = ${FRAC(`2 × ${nf(E,0)}`,`48² − ${nf(Un,1)}²`)} = ${U(Cm,"F")}.`},
    {fig:mt(2),ctx,q:`Modules de 48 V disponibles : ${CAT.join(" · ")} F. Lequel choisir (le plus petit qui convient) ?`,type:"ch",...mc(`${ok} F`,opts.filter(x=>x!==ok).map(x=>`${x} F`)),
      expl:`Il faut C ≥ ${nf(Cm,1)} F : le plus petit module qui convient est ${F(ok+" F")}. Avec ${CAT[i-1]} F, la montée ne pourrait pas être terminée.`}]; },
/* vieillissement : capacité restante, autonomie, exigence */
()=>{ const o=draw(()=>({Nc:rnd([800,1000,1500,2000]),y:rnd([2,3,4,5]),cpd:rnd([1,1,2]),a0:rnd([4,5,6,8]),f:rnd([0.88,0.92,0.95,1.05,1.08,1.12])}),o=>{ const c=o.y*365*o.cpd; if(c>o.Nc) return false; const a=o.a0*(1-0.2*c/o.Nc), rq=Math.round(a*o.f*10)/10; return far(a,rq,0.03)&&rq<o.a0; });
  const cyc=o.y*365*o.cpd, cap=1-0.2*cyc/o.Nc, a=o.a0*cap, rq=Math.round(a*o.f*10)/10, ok=a>=rq;
  const ctx=`Selon le fabricant, la capacité d'une batterie perd 20 % de sa valeur initiale en ${nf(o.Nc,0)} cycles de charge-décharge (diminution supposée linéaire). Un robot neuf a une autonomie de ${o.a0} h ; il effectue ${o.cpd} cycle${o.cpd>1?"s":""} par jour, tous les jours.`;
  const fig=f2_sto_vieil({Nc:o.Nc,a0:o.a0});
  return [{fig,ctx,q:`Quelle part de sa capacité initiale la batterie conserve-t-elle après ${o.y} ans d'utilisation ?`,type:"num",ans:cap*100,tolR:0.02,unit:"%",
      expl:`Nombre de cycles : ${o.y} × 365 × ${o.cpd} = ${nf(cyc,0)}. Perte : ${F(`${FRAC("20 % × n","N")}`)} = 20 × ${FRAC(nf(cyc,0),nf(o.Nc,0))} = ${nf(20*cyc/o.Nc,2)} %. Il reste ${U(cap*100,"%")} de la capacité initiale.`},
    {fig,ctx,q:"Calcule l'autonomie du robot à cette date.",type:"num",ans:a,tolR:0.02,unit:"h",
      expl:`L'autonomie est proportionnelle à la capacité : ${F("t = t0 × capacité restante")} = ${o.a0} × ${nf(cap,4)} = ${U(a,"h")}.`},
    {fig,ctx,q:`Exigence : garder au moins ${nf(rq,1)} h d'autonomie pendant ${o.y} ans. Est-elle satisfaite ?`,type:"ch",ch:YN,ok:ok?0:1,
      expl:`${nf(a,2)} h ${ok?"≥":"<"} ${nf(rq,1)} h : ${ok?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite ; il faudrait une batterie plus grande au départ, ou la remplacer plus tôt."}`}]; }
];
POOLS["ener-stockage"]={
  titre:"Capacité, énergie, autonomie",
  fiche:{t:"Stockage de l'énergie",l:[
    `${F("E = U·Q")} : V × Ah = Wh ; ${F("1 Wh = 3 600 J")} ; ${F("Q = I·t")} (1 000 mAh = 1 Ah).`,
    `Pack nSpP : en série ${F("U = n·U_cell")} (Q inchangée) ; en parallèle ${F("Q = p·Q_cell")} (U inchangée) ; ${F("E = n·p·E_cell")}.`,
    `Profondeur de décharge p : ${F("E_u = p·E")} ; autonomie ${F(`t = ${FRAC("E_u","P")}`)} ou ${F(`t = ${FRAC("Q_u","I")}`)} ; régime xC : ${F("I = x·Q")} (1C : vidée en 1 h).`,
    `Masse ${F(`m = ${FRAC("E","e_m")}`)} ; supercondensateur ${F("E = ½·C·U²")} ; stockage gravitaire ${F("E = m·g·h")} ; recharge ${F(`E_réseau = ${FRAC("E","η")}`)}.`,
    "Pièges : mAh non convertis, capacités ajoutées en série, profondeur de décharge oubliée, Wh confondus avec J, multiplier par η au lieu de diviser."]},
  count:{1:4,2:4,3:3},1:ST1,2:ST2,3:ST3
};

})();
