/* =====================================================================
   SI Papara — les outils communs des questions du bac, pour l'évaluation en classe (entrainements/evaluation.html).
   FICHIER FABRIQUÉ par outils/evaluation/construire.js à partir de entrainements/bac-si.html : ne pas le modifier à la main.
   Les questions elles-mêmes sont dans entrainements/bac/*.js, chargées à la demande (chargerReserve).
   ===================================================================== */
/* ===== outils ===== */
const $=s=>document.querySelector(s);
const g=9.81;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const nf=(x,d=2)=>Number(x).toLocaleString("fr-FR",{maximumFractionDigits:d});
const nfd=(x,d)=>Number(x).toLocaleString("fr-FR",{minimumFractionDigits:d,maximumFractionDigits:d});
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
/* une formule courte reste d'un seul tenant ; une longue (plus de 26 signes) peut passer à la ligne, sinon elle sort de l'écran d'un téléphone */
const F=s=>`<span class="f${String(s).replace(/<[^>]*>/g,"").replace(/&[a-z#0-9]+;/gi,"x").length>26?" fl":""}">${s}</span>`;
const V=s=>`<span class="vec"><span class="sr">vecteur </span>${s}</span>`;   // vecteur : lettre surmontée d'une flèche
/* fraction écrite dans son ensemble : numérateur au-dessus du trait, dénominateur en dessous (jamais de signe de division) */
const FRAC=(n,d)=>`<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
/* choix multiple : la bonne réponse en premier, puis mélange (keep = ordre fixe) */
function mc(ok,wrong,keep){ const all=[ok,...wrong]; if(keep) return {ch:all,ok:0}; const sh=shuffle(all.map((c,i)=>({c,i}))); return {ch:sh.map(x=>x.c),ok:sh.findIndex(x=>x.i===0)}; }
/* bloc de code Python avec coloration minimale ; ___ = trou à compléter */
function code(src){
  let h=esc(src);
  h=h.replace(/(#[^\n]*)/g,'<span class="cm">$1</span>');
  h=h.replace(/(&quot;[^&\n]*?&quot;)/g,'<span class="str">$1</span>');
  h=h.replace(/\b(def|return|if|elif|else|for|while|in|range|and|or|not|print|True|False)\b/g,'<span class="kw">$1</span>');
  h=h.replace(/_{3,}/g,'<span class="bl">____</span>');
  return `<pre class="code">${h}</pre>`;
}
/* une colonne de nombres (« 1 000 », « ≈ 10 à 30 m », « 1101 0010 (210) ») est alignée à droite ; une colonne de mots reste à gauche */
const celN=c=>{ const t=String(c).replace(/<[^>]+>/g,"").replace(/&[a-z]+;/g,"<").trim(); return t===""||/^[?—–-]$/.test(t)||(t.length<=20&&/^[\s≈<>≤≥±+−(-]*\d/.test(t)&&!/[a-zà-ÿ]{4,}/i.test(t.replace(/[kMG]?bits?|octets?|tr\/min/g,""))); };
const table=(head,rows)=>{ const N=head.map((h,i)=>i>0&&rows.every(r=>celN(r[i]==null?"":r[i])));
  return `<table><thead><tr>${head.map((h,i)=>`<th${N[i]?' class="n"':""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td${N[i]?' class="n"':""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`; };

/* ===== primitives SVG ===== */
const svg=(h,body,label)=>`<svg viewBox="0 0 400 ${h}" role="img" aria-label="${esc(label||"Figure")}">${body}</svg>`;
/* ---------- Les nombres de l'énoncé, sur la figure ----------
   fAuto(question), appelé par genGroup pour chaque question tirée, lit l'énoncé (fnDonnees) et écrit sur la figure les nombres
   qui n'y sont pas encore, avec fN(figure, données). Chaque donnée « α = 22° » va À SA PLACE :
   1. sur la lettre que le dessin porte déjà (son « α » devient « α = 22° ») : au même endroit, de l'autre côté de son point,
      en plus petit, ou une ligne plus haut ou plus bas ;
   2. sinon sur une place réservée par la fonction de dessin : anc(x, y, "m|M|masse", classe, ancre, rayon), invisible tant que
      l'énoncé ne donne pas cette grandeur (gSym réserve d'office la masse autour de G) ;
   3. sinon dans un cartouche au bas du dessin : le cadre s'agrandit, rien n'est recouvert.
   Une étiquette n'est posée que si elle tient dans le cadre, ne recouvre aucun texte et ne coupe aucun trait. Une place que deux
   données se disputent n'est donnée à aucune ; un nom de point (pt) ou une lettre tournée avec son groupe ne reçoit pas de valeur.
   Les générateurs peuvent aussi appeler fN eux-mêmes avec leur liste : fN(sVoiture(), [`v = ${v} km/h`, `f = ${f}`]). */
const fnNorm=s=>String(s).replace(/<[^>]*>/g,"").replace(/[\s  _‖|]/g,"");
const fnLen=s=>String(s).replace(/<[^>]*>/g,"").replace(/&[a-z#0-9]+;/g,"x").length;
const fnStyle=c=>/v-cap/.test(c)?{fs:12,cw:6.4}:/v-numt/.test(c)?{fs:13,cw:7.85}:/v-lab/.test(c)?(/(^|\s)s(\s|$)/.test(c)?{fs:12.5,cw:7.55}:{fs:15,cw:9.05}):{fs:13,cw:7.6};
const fnAttr=(s,k)=>{ const r=new RegExp('(?:^|\\s)'+k+'="([^"]*)"').exec(s); return r?r[1]:null; };
/* la boîte (estimée) d'un texte : [gauche, haut, droite, bas] ; la police des étiquettes est à chasse fixe */
function fnBoite(t,str,a,x,y){ const w=fnLen(str==null?t.str:str)*t.cw, X=x==null?t.x:x, Y=y==null?t.y:y; if(t.tourne&&str==null){ const r=Math.max(w,t.fs)/2+2; return [t.x-r,t.y-r,t.x+r,t.y+r]; }   // un texte tourné : un carré autour de son point
  a=a||t.a; const x0=a==="middle"?X-w/2:a==="end"?X-w:X; return [x0,Y-t.fs*0.86,x0+w,Y+t.fs*0.3]; }
const fnCroise=(a,b)=>a[0]<b[2]+1&&b[0]<a[2]+1&&a[1]<b[3]&&b[1]<a[3];
function fnCoupe(b,s){ const x0=b[0]+1,y0=b[1]+2,x1=b[2]-1,y1=b[3]-1,ax=s[0],ay=s[1],bx=s[2],by=s[3];
  if(Math.max(ax,bx)<x0||Math.min(ax,bx)>x1||Math.max(ay,by)<y0||Math.min(ay,by)>y1) return false;
  const dans=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1; if(dans(ax,ay)||dans(bx,by)) return true;
  const cr=(px,py,qx,qy,rx,ry)=>(qx-px)*(ry-py)-(qy-py)*(rx-px);
  const X=(cx,cy,dx,dy)=>cr(ax,ay,bx,by,cx,cy)*cr(ax,ay,bx,by,dx,dy)<0&&cr(cx,cy,dx,dy,ax,ay)*cr(cx,cy,dx,dy,bx,by)<0;
  return X(x0,y0,x1,y0)||X(x1,y0,x1,y1)||X(x1,y1,x0,y1)||X(x0,y1,x0,y0); }
/* la longueur d'un trait qui passe dans une boîte (0 s'il n'y passe pas) */
function fnDans(b,s){ const x0=b[0],y0=b[1]+1,x1=b[2],y1=b[3]+1,dx=s[2]-s[0],dy=s[3]-s[1],P=[-dx,dx,-dy,dy],Q=[s[0]-x0,x1-s[0],s[1]-y0,y1-s[1]]; let t0=0,t1=1;
  for(let i=0;i<4;i++){ if(P[i]===0){ if(Q[i]<0) return 0; } else { const r=Q[i]/P[i]; if(P[i]<0){ if(r>t1) return 0; if(r>t0) t0=r; } else { if(r<t0) return 0; if(r<t1) t1=r; } } }
  return t1>t0?(t1-t0)*Math.hypot(dx,dy):0; }
/* les traits d'un chemin SVG, pris de point en point (un arc ou une courbe compte pour sa corde) */
function fnChemin(d){ const out=[], tk=String(d).match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g)||[]; let i=0,c="",x=0,y=0,sx=0,sy=0,g=0;
  const n=()=>parseFloat(tk[i++]);
  while(i<tk.length&&g++<400){ if(/[a-zA-Z]/.test(tk[i])) c=tk[i++]; const C=c.toUpperCase(), r=c!==C; let nx=x,ny=y;
    if(C==="Z"){ out.push([x,y,sx,sy]); x=sx; y=sy; continue; }
    if(C==="H") nx=(r?x:0)+n(); else if(C==="V") ny=(r?y:0)+n();
    else { if(C==="C") i+=4; else if(C==="S"||C==="Q") i+=2; else if(C==="A") i+=5; else if(C!=="M"&&C!=="L"&&C!=="T") break; nx=(r?x:0)+n(); ny=(r?y:0)+n(); }
    if(!isFinite(nx)||!isFinite(ny)) break;
    if(C==="M"){ sx=nx; sy=ny; c=r?"l":"L"; } else out.push([x,y,nx,ny]);
    x=nx; y=ny; }
  return out; }
/* la matrice [a,b,c,d,e,f] d'un attribut transform (translate, rotate, scale, matrix) ; un point passé par cette matrice */
const fnMul=(A,B)=>[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];
function fnMat(tr){ let M=[1,0,0,1,0,0]; String(tr||"").replace(/(translate|rotate|scale|matrix)\(([^)]*)\)/g,(s,k,p)=>{ const v=(p.match(/-?\d*\.?\d+(?:e-?\d+)?/g)||[]).map(Number); let T=[1,0,0,1,0,0];
    if(k==="translate") T=[1,0,0,1,v[0]||0,v[1]||0]; else if(k==="scale") T=[v[0]||1,0,0,v.length>1?v[1]:(v[0]||1),0,0]; else if(k==="matrix"&&v.length===6) T=v;
    else if(k==="rotate"){ const a=(v[0]||0)*Math.PI/180,c=Math.cos(a),s2=Math.sin(a),cx=v[1]||0,cy=v[2]||0; T=[c,s2,-s2,c,cx-c*cx+s2*cy,cy-s2*cx-c*cy]; }
    M=fnMul(M,T); return s; }); return M; }
const fnPt=(M,x,y)=>[M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]];
/* ce qu'une figure contient : ses textes (avec leur place dans la chaîne) et ses traits ; un groupe tourné ou déplacé est remis à sa vraie place */
function fnLire(fig){ const T=[], S=[], I=[1,0,0,1,0,0], G=[], reT=/<text\b([^>]*)>([\s\S]*?)<\/text>/g, reG=/<g\b[^>]*?\stransform="([^"]*)"[^>]*>([\s\S]*?)<\/g>/g; let m;
  const num=s=>(String(s).match(/-?\d*\.?\d+(?:e-?\d+)?/g)||[]).map(Number), f=(s,k)=>parseFloat(fnAttr(s,k));
  const formes=(str,M0)=>{ const seg=(s,a,b,c,d)=>{ if(![a,b,c,d].every(isFinite)||(a===c&&b===d)) return; const tr=fnAttr(s,"transform"), M=tr?fnMul(M0,fnMat(tr)):M0, p=fnPt(M,a,b), q=fnPt(M,c,d); S.push([p[0],p[1],q[0],q[1],fnAttr(s,"class")||""]); };
    str.replace(/<line\b[^>]*>/g,s=>{ seg(s,f(s,"x1"),f(s,"y1"),f(s,"x2"),f(s,"y2")); return s; });
    str.replace(/<(polyline|polygon)\b[^>]*?\spoints="([^"]*)"[^>]*>/g,(s,k,p)=>{ const v=num(p); for(let i=0;i+3<v.length;i+=2) seg(s,v[i],v[i+1],v[i+2],v[i+3]); if(k==="polygon"&&v.length>=6) seg(s,v[v.length-2],v[v.length-1],v[0],v[1]); return s; });
    str.replace(/<rect\b[^>]*>/g,s=>{ const x=f(s,"x")||0,y=f(s,"y")||0,w=f(s,"width"),h=f(s,"height"); if(w>0&&h>0){ seg(s,x,y,x+w,y); seg(s,x+w,y,x+w,y+h); seg(s,x+w,y+h,x,y+h); seg(s,x,y+h,x,y); } return s; });
    str.replace(/<(circle|ellipse)\b[^>]*>/g,(s,k)=>{ const cx=f(s,"cx")||0,cy=f(s,"cy")||0,rx=k==="circle"?f(s,"r"):f(s,"rx"),ry=k==="circle"?f(s,"r"):f(s,"ry"); if(rx>0&&ry>0) for(let i=0;i<12;i++){ const a=i*Math.PI/6,b=(i+1)*Math.PI/6; seg(s,cx+rx*Math.cos(a),cy+ry*Math.sin(a),cx+rx*Math.cos(b),cy+ry*Math.sin(b)); } return s; });
    str.replace(/<path\b[^>]*?\sd="([^"]*)"[^>]*>/g,(s,d)=>{ fnChemin(d).forEach(q=>seg(s,q[0],q[1],q[2],q[3])); return s; }); };
  let plat=fig; while((m=reG.exec(fig))){ G.push([m.index,m.index+m[0].length,fnMat(m[1])]); formes(m[2],fnMat(m[1])); }
  G.forEach(g=>{ plat=plat.slice(0,g[0])+" ".repeat(g[1]-g[0])+plat.slice(g[1]); }); formes(plat,I);
  while((m=reT.exec(fig))){ const at=m[1]; let x=f(at,"x"), y=f(at,"y"); if(!isFinite(x)||!isFinite(y)) continue;
    const cls=fnAttr(at,"class")||"", st=fnStyle(cls), g=G.find(q=>m.index>=q[0]&&m.index<q[1]), tr=fnAttr(at,"transform"), tourne=!!g||!!tr||/rotate=|writing-mode/.test(at);
    if(g||tr){ const p=fnPt(tr?fnMul(g?g[2]:I,fnMat(tr)):g[2],x,y); x=p[0]; y=p[1]; }
    T.push({i:m.index,n:m[0].length,point:/class="v-pt"\/>$/.test(fig.slice(Math.max(0,m.index-80),m.index)),x,y,cls,a:fnAttr(at,"text-anchor")||"start",str:m[2],dn:fnAttr(at,"data-n"),r:parseFloat(fnAttr(at,"data-r"))||0,faible:fnAttr(at,"data-g")!=null,sty:fnAttr(at,"style"),halo:/paint-order/.test(fnAttr(at,"style")||""),
      simple:!tourne&&!/</.test(m[2])&&at.replace(/\s(?:x|y|class|text-anchor|data-n|data-r|data-g)="[^"]*"/g,"").replace(/\sstyle="paint-order:stroke[^"]*"/,"").trim()==="",tourne,fs:st.fs,cw:st.cw}); }
  return {T,S}; }
/* les places possibles d'une donnée sur un dessin : l, la lettre déjà écrite (hors nom de point) ; a, les places réservées (anc),
   celles posées à la main sur le dessin passant avant celle que gSym ajoute d'office à côté de G */
function fnCands(F,sym){ const K=(Array.isArray(sym)?sym:[sym]).map(fnNorm), libre=F.T.filter(t=>!t.pris);
  const l=libre.filter(t=>t.dn==null&&t.simple&&!t.point&&fnNorm(t.str)!==""&&K.indexOf(fnNorm(t.str))>=0);
  let a=libre.filter(t=>t.dn!=null&&!t.tourne&&t.dn.split("|").some(n=>K.indexOf(fnNorm(n))>=0)); if(a.some(t=>!t.faible)) a=a.filter(t=>!t.faible);
  return {l,a}; }
/* cherche une place pour « lettre = valeur » : à la place de la lettre, de l'autre côté de son point, en plus petit, puis une ligne
   plus haut ou plus bas. p = [lettre ou liste de lettres possibles, valeur, début éventuel (« route mouillée : »)]. */
function fnPoser(F,cand,p,W,H,o){ if(!cand.length||(o.auto&&cand.length!==1)) return null;
  const sym=p[0], val=p[1], fin=/v-dash|v-cote|v-thin/;
  for(const t of cand){ const vide=t.dn!=null, neuf=(vide?(p[2]||"")+(Array.isArray(sym)?t.dn.split("|")[0]:sym):t.str)+(/^(?:≤|≥|&[lg]t;)/.test(val)?" ":" = ")+val, b0=vide?null:fnBoite(t), w0=b0?b0[2]-b0[0]:0; let ess=[[t.a,t.x,t.y]];
    if(vide&&t.r){ ess=[]; [4,16,-8,28,-20].forEach(d=>ess.push(["start",t.x+t.r,t.y+d],["end",t.x-t.r,t.y+d]));   // une place autour d'un point : à droite, à gauche, puis un peu plus bas, un peu plus haut
      [t.r+11,-t.r-3,t.r+25,-t.r-17,-t.r-31].forEach(d=>ess.push(["middle",t.x,t.y+d])); }                    // dessous, dessus
    else { if(t.a==="start") ess.push(["end",t.x+w0,t.y]); else if(t.a==="end") ess.push(["start",t.x-w0,t.y]); else ess.push(["start",t.x-w0/2,t.y],["end",t.x+w0/2,t.y]);
      if(!vide) ess.slice().forEach(e=>ess.push([e[0],e[1],t.y-t.fs-2],[e[0],e[1],t.y+t.fs+2])); }                     // en dernier : une ligne plus haut ou plus bas, tout contre la place de la lettre
    const petit=/v-lab/.test(t.cls)&&t.fs>13?Object.assign({},t,{fs:12.5,cw:7.55,cls:t.cls+" s"}):null;
    for(const st of petit?[t,petit]:[t]) for(const e of ess){ const b=fnBoite(st,neuf,e[0],e[1],e[2]);
      if(b[0]<2||b[2]>W-2||b[1]<1||b[3]>H-1) continue;
      if(F.T.some(u=>u!==t&&fnLen(u.str)>0&&fnCroise(b,fnBoite(u)))) continue;
      if(F.S.some(s=>{ if(t.halo&&fin.test(s[4])) return false; const l=fnDans(b,s); return l>0.5&&l>(b0&&e[2]===t.y?fnDans(b0,s):0)+2; })) continue;   // un trait de plus sous l'étiquette, ou le même trait recouvert plus longuement (un texte à liseré passe sur un trait fin)
      return {t,a:e[0],x:e[1],y:e[2],neuf,cls:st.cls,fs:st.fs,cw:st.cw}; } }
  return null; }
function fN(fig,D,o){ try{ return fnFaire(fig,D,o||{}); }catch(e){ return fig; } }
function fnFaire(fig,D,o){ D=(D||[]).filter(Boolean).map(d=>typeof d==="string"?{t:d}:d); if(typeof fig!=="string"||!D.length||!/<\/svg>\s*$/.test(fig)) return fig;
  const mv=/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(fig); if(!mv) return fig;
  const W=+mv[1]; let H=+mv[2], reste=[];
  const mb=/<g class="fn-b" data-h="([\d.]+)" data-d="([^"]*)">[\s\S]*?<\/g>(?=\s*<\/svg>\s*$)/.exec(fig);   // une bande déjà là : on la refait avec les nouvelles données
  if(mb){ H=+mb[1]; reste=decodeURIComponent(mb[2]).split("¦").filter(Boolean); fig=fig.replace(mb[0],""); }
  const F=fnLire(fig), graphe=F.T.filter(t=>/^\s*-?\d+(?:[,.]\d+)?\s*$/.test(t.str)).length>=4, poses=[];
  D=D.filter(dd=>reste.indexOf(dd.t)<0);
  const P=D.map(dd=>{ if(dd.l) return [dd.l,dd.v,""]; const m1=/^([^=:]{1,24}?)\s*=\s*(\S.*)$/.exec(dd.t), m2=m1?null:/^([^=:]{1,30}:\s*)([^=:,]{1,24}?)\s*=\s*([^=]*\S)$/.exec(dd.t);
    return m1?[m1[1].trim(),m1[2].trim(),""]:m2?[m2[2].trim(),m2[3].trim(),m2[1]]:null; });
  const rien={l:[],a:[]}, C=P.map(p=>p&&!(o.auto&&graphe)&&!o.bande?fnCands(F,p[0]):rien), nb=new Map(); C.forEach(c=>c.l.concat(c.a).forEach(t=>nb.set(t,(nb.get(t)||0)+1)));
  D.forEach((dd,k)=>{ const p=P[k], c=C[k], oo=dd.l?{auto:true}:o, seul=c.l.concat(c.a).every(t=>nb.get(t)===1);   // une place que deux données se disputent n'est donnée à aucune
    const r=p&&seul?(!p[2]&&fnPoser(F,c.l.filter(t=>!t.pris),p,W,H,oo))||fnPoser(F,c.a.filter(t=>!t.pris),p,W,H,oo):null;   // la lettre d'abord ; s'il n'y a pas la place, la place réservée
    if(r){ poses.push({i:r.t.i,n:r.t.n,h:`<text x="${r.x.toFixed(1)}" y="${r.y.toFixed(1)}" class="${r.cls}" text-anchor="${r.a}" data-f="${dd.l?2:1}"${r.t.sty?` style="${r.t.sty}"`:""}>${r.neuf}</text>`}); Object.assign(r.t,{pris:true,str:r.neuf,a:r.a,x:r.x,y:r.y,cls:r.cls,fs:r.fs,cw:r.cw,dn:null}); }
    else reste.push(dd.t); });
  poses.sort((a,b)=>b.i-a.i).forEach(p=>{ fig=fig.slice(0,p.i)+p.h+fig.slice(p.i+p.n); });
  const lig=[]; let cur="";
  const mx=Math.round(W/8.6), bouts=reste.flatMap(d=>{ if(fnLen(d)<=mx) return [d]; const o=[]; d.split(", ").forEach(x=>{ const z=o[o.length-1]; if(z!=null&&fnLen(z+", "+x)<=mx) o[o.length-1]=z+", "+x; else o.push(x); }); return o; });
  for(const d of bouts){ const t=cur?cur+"  ·  "+d:d; if(cur&&fnLen(t)>Math.round(W/8.6)){ lig.push(cur); cur=d; } else cur=t; } if(cur) lig.push(cur);
  const bande=lig.length?`<g class="fn-b" data-h="${H}" data-d="${encodeURIComponent(reste.join("¦"))}"><rect x="6" y="${H+4}" width="${W-12}" height="${9+18*lig.length}" rx="7"/>`+lig.map((d,i)=>`<text x="${W/2}" y="${H+21+18*i}" class="v-lab s" text-anchor="middle">${d}</text>`).join("")+`</g>`:"";
  return fig.replace(/viewBox="0 0 [\d.]+ [\d.]+"/,`viewBox="0 0 ${W} ${lig.length?H+17+18*lig.length:H}"`).replace(/<\/svg>\s*$/,bande+"</svg>"); }

/* ----- les nombres d'un énoncé : « lettre = valeur », ou un nombre suivi de son unité (nommé par le mot qui le précède) ----- */
const FN_U="\\((?:rad\\/s|m\\/s|mm\\/s|L\\/min)\\)|N·m|kN|N\\/kg|N(?!\\/kg)|kWh|kW|Wh|MW|mW|W|kJ|MJ|J|kV|mV|V|mAh|Ah|mA|µA|A|MΩ|kΩ|Ω|tr\\/min|rad\\/s|m\\/s²|m\\/s|km\\/h|mm|cm|km|m³\\/h|m|kg|g|°C|K|°|%|ms|µs|s|min|h|kHz|MHz|Hz|L|bar|Pa|kPa|MPa|nm|µm|dB|[kMG]?bit\\/s|µF|mF|nF|pF|mH|[mµnp]C(?![A-Za-zà-ÿ])|T(?![A-Za-zà-ÿ])|(?:F|C)(?=\\/m|[\\s.,;)]|$)";
const FN_UX="((?:[²³]|⁻[¹²³])?(?:[·.\\/](?:\\([A-Za-zµΩ°·.\\/⁻¹²³]{1,12}\\)|[A-Za-zµΩ°]{1,3}(?:[²³]|⁻[¹²³])?))*)";   // la suite d'une unité composée : « /(m·K) », « ·kg⁻¹ », « ² »
const FN_NB="-?(?:\\d{1,3}(?:[ \\u00a0\\u202f\\u2009]\\d{3})+|\\d+)(?:,\\d+)?(?:(?:\\s?×\\s?10)?⁻?[⁰¹²³⁴-⁹]+)?";   // « 2 300 », « 0,5 », « 12 », « 3,2 × 10⁻⁵ »
const FN_SYM="[A-Za-zÀ-ÿΑ-Ωα-ωℓ‖|][^\\s=;:,(){}«»]{0,11}";
const FN_NOMS=[["masse|charge","kg|g"],["poids|force|effort|norme|charge|traction|poussée","N|kN"],["tension","V|mV|kV"],["courant|intensité","A|mA|µA"],["puissance","W|kW|mW|MW"],["énergie|consommation","J|kJ|MJ|Wh|kWh"],
  ["vitesse|célérité","m/s|km/h|tr/min|rad/s"],["accélération|décélération","m/s²"],["durée|temps|période|retard|latence","s|min|h|ms|µs"],["longueur d'onde","nm|µm|mm|cm|m"],["niveau|atténuation","dB"],["débit","bit/s|kbit/s|Mbit/s|Gbit/s"],["distance|longueur|hauteur|largeur|épaisseur|profondeur|diamètre|rayon|course|entraxe|dénivelé|portée|altitude|levée|flèche|bras de levier","mm|cm|m|km"],
  ["angle|inclinaison|pente","°"],["pente|rendement|tolérance|incertitude|dispersion|écart|précision|erreur|charge|rapport cyclique|taux","%"],["couple|moment","N·m"],["fréquence","Hz|kHz|MHz|tr/min"],["température","°C|K"],["pression","bar|Pa|kPa|MPa"],["débit","m³/h|L"],
  ["résistance","Ω|kΩ|MΩ"],["capacité|autonomie","Wh|kWh|h|L|km|Ah|mAh"],["volume","L"]];
const FN_DEFAUT={"ms":"durée","µs":"durée","kHz":"fréquence","MHz":"fréquence","nm":"longueur d'onde","µm":"longueur","dB":"niveau sonore","mV":"tension","kV":"tension","µA":"courant","Ah":"capacité","mAh":"capacité","mW":"puissance","MW":"puissance",
  "bit/s":"débit","kbit/s":"débit","Mbit/s":"débit","Gbit/s":"débit","µF":"capacité","mF":"capacité","nF":"capacité","pF":"capacité","F":"capacité","C":"charge","mC":"charge","µC":"charge","nC":"charge","pC":"charge","mH":"inductance","T":"champ magnétique",
  "N·m":"couple","kN":"force","N":"force","N/kg":"intensité de la pesanteur","kW":"puissance","W":"puissance","kWh":"énergie","Wh":"énergie","kJ":"énergie","MJ":"énergie","J":"énergie","V":"tension","mA":"courant","A":"courant","MΩ":"résistance","kΩ":"résistance","Ω":"résistance",
  "tr/min":"vitesse de rotation","rad/s":"vitesse de rotation","m/s²":"accélération","m/s":"vitesse","km/h":"vitesse","mm":"longueur","cm":"longueur","km":"distance","m³/h":"débit","m":"longueur","kg":"masse","g":"masse","°C":"température","K":"température","°":"angle","%":"",
  "s":"durée","min":"durée","h":"durée","Hz":"fréquence","L":"volume","bar":"pression","Pa":"pression","kPa":"pression","MPa":"pression",
  "m²":"surface","cm²":"surface","mm²":"section","m³":"volume","kg/m³":"masse volumique","L/min":"débit","L/h":"débit","L/s":"débit","m³/s":"débit","W/m²":"flux","N/m":"raideur","N/mm":"raideur","kg·m²":"moment d'inertie","rad/s²":"accélération angulaire",
  "kJ·kg⁻¹":"énergie massique","J·kg⁻¹":"énergie massique","kJ/kg":"énergie massique","J·kg⁻¹·K⁻¹":"capacité thermique massique","W·m⁻¹·K⁻¹":"conductivité","W·m⁻²·K⁻¹":"coefficient d'échange","K/W":"résistance thermique","kg·m⁻³":"masse volumique"};
/* la lettre que porte d'habitude une grandeur sur un dessin : [noms, unités, lettres] */
const FN_LETTRES=[["masse|charge","kg|g",["m","M"]],["vitesse","m/s|km/h",["v","V","v0"]],["hauteur|dénivelé","m|cm|mm",["h","H"]],["accélération|décélération","m/s²",["a"]],["durée|temps","s|min|h",["t"]],["rendement","%",["η"]],
  ["courant|intensité","A|mA",["I"]],["résistance","Ω|kΩ",["R"]],["angle|inclinaison|pente","°",["α","θ","β","φ","γ"]],["force|effort|traction|poussée","N|kN",["F"]],["poids","N|kN",["P"]],["couple","N·m",["C"]],["tension","V",["U"]],
  ["pression","bar|Pa|kPa|MPa",["p"]],["puissance","W|kW",["P"]],["fréquence","Hz",["f"]],["rayon","mm|cm|m",["r","R"]],["diamètre","mm|cm|m",["d","D"]],["longueur|distance","mm|cm|m|km",["L","d"]]];
const FN_NOMS2="énergie massique|chaleur latente|coefficient d'échange|conductivité|capacité thermique|chaleur massique|masse volumique|résistance thermique|débit|flux|surface|section|aire|raideur|inertie|rendement|pente|coefficient";
const fnTexte=h=>String(h||"").replace(/<(svg|table|pre)\b[\s\S]*?<\/\1>/g," ").replace(/<sub>\s*([^<]*?)\s*<\/sub>/g,"_$1").replace(/<sup>\s*2\s*<\/sup>/g,"²").replace(/<sup>\s*3\s*<\/sup>/g,"³").replace(/<sup>\s*([−-]?)(\d+)\s*<\/sup>/g,(_,m,n)=>(m?"⁻":"")+n.replace(/\d/g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c])).replace(/<br\s*\/?>/g,". ").replace(/<[^>]*>/g,"").replace(/&nbsp;/g," ").replace(/&(?:thinsp|#8239);/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").replace(/[ \t\r\n]+/g," ");
const fnChiffres=s=>String(s).replace(/[\s   ]/g,"");
const fnEcrit=nb=>String(nb).replace(/[  ]/g," ");
/* ce nombre est-il déjà écrit quelque part dans ce texte (en entier, pas au milieu d'un autre) ? */
/* u donné (figure à graduations) : il faut en plus que le nombre y soit suivi de son unité, ou précédé de « = » */
function fnDeja(txt,nb,u){ const t=String(txt).replace(/\s+/g," ").replace(/(\d) (?=\d{3}(?!\d))/g,"$1").replace(/ ?× ?/g,"×"), n=fnChiffres(nb), U=u==null?null:fnChiffres(u); let i=-1;
  while((i=t.indexOf(n,i+1))>=0){ const a=t[i-1]||"", b=t[i+n.length]||"", r=t.slice(i+n.length).replace(/^ /,"");
    if(/[\d,]/.test(a)||/\d/.test(b)||(b===","&&/\d/.test(t[i+n.length+1]||""))) continue;   // au milieu d'un autre nombre
    const autre=U&&new RegExp("^(?:"+FN_U+")"+FN_UX+"(?![a-zA-Zé])").exec(r);                         // « h = 2 m » sur le dessin ne dit pas « S = 2 m² »
    if(U==null||(/= ?$/.test(t.slice(0,i))&&!(autre&&fnChiffres(autre[0])!==U))||(U&&r.startsWith(U)&&!/^[A-Za-zµΩ\/²³·⁻]/.test(r.slice(U.length)))) return true; }   // « 5 m » n'est pas « 5 m/s »
  return false; }
function fnDonnees(enonce,deja,strict){ const txt=fnTexte(enonce), D=[], vus=[], pris=[];
  const libre=(a,b)=>pris.every(p=>b<=p[0]||a>=p[1]), neuf=(nb,u)=>{ const c=fnChiffres(nb)+"|"+u; if(vus.indexOf(c)>=0||fnDeja(deja,nb,strict||(u&&/^\d$/.test(nb))?u:null)) return false; vus.push(c); return true; };   // un seul chiffre (« 2 cm ») : il faut l'unité, car « d2 » ou « capteur 2 » ne disent pas la valeur
  const unite=(u,x)=>(u||"")+(x||""), colle=u=>u==="°"?"":" ";
  let m; const reP=new RegExp("(^|[\\s(;:,'’«])("+FN_SYM+")\\s?=\\s?("+FN_NB+")(?:\\s?("+FN_U+")"+FN_UX+"(?![a-zA-Zé'’\\/\\d]))?","g");   // « 8N1 » n'est pas 8 newtons, « la nacelle 1 s'oriente » n'est pas 1 seconde
 
  while((m=reP.exec(txt))){ let sym=m[2]; const nb=m[3], u=unite(m[4],m[5]), d0=m.index+m[1].length, fin=txt.slice(m.index+m[0].length), av=txt.slice(0,d0).replace(/\s+$/,"");
    if(!u&&nb==="0"&&/^[txy]$/.test(sym)) continue;   // « t = 0 », « x = 0 » : une origine, pas une donnée
    if(!u&&(/^\s?[×x*\/+=^−·-]/.test(fin)||/^(?:\d|,\d|[⁰¹²³⁴-⁹⁻])/.test(fin)||/^\s?sur\s/.test(fin)||/^[A-Za-zÀ-ÿΑ-Ωα-ω(]/.test(fin))) continue;   // un calcul (« N = 16 × … »), pas une donnée
    const px=u&&new RegExp("^\\s?×\\s?("+FN_NB+")\\s?("+FN_U+")"+FN_UX+"(?![a-zA-Zé'’\\/\\d])").exec(fin);   // « S = 8 m × 4 m » : la donnée est le produit, pas 8 m
    if(px){ pris.push([m.index,m.index+m[0].length+px[0].length]); if(neuf(nb,u)) D.push(sym+" = "+fnEcrit(nb)+colle(u)+u+" × "+fnEcrit(px[1])+colle(px[2])+unite(px[2],px[3])); continue; }
    pris.push([m.index,m.index+m[0].length]);
    if(/[+×·*−]$/.test(av)) continue;   // « K = K1 + K2 + K3 = 23,1 » : un calcul, pas la valeur de K3
    if(/\d$/.test(av)){ const c=/(\d[\d,]*)$/.exec(av); if(u&&c&&neuf(nb,u)) D.push(c[1]+" "+sym+" = "+fnEcrit(nb)+colle(u)+u); continue; }   // « 1 nœud = 1,852 km/h » : une conversion, gardée entière
    if(/=$/.test(av)){ const c=new RegExp("("+FN_SYM+")\\s?=$").exec(av); if(c) sym=c[1]; else continue; }   // « ‖X‖ = m·|a| = 828 N » : la donnée est ‖X‖
    if(/^g$/.test(sym)&&/^9,8/.test(nb)) continue;
    if(/^[a-zà-ÿ]{3,}$/.test(sym)){ const le=/(?:^|[\s(;:,])([A-Za-zλρηΦ]|[A-Z][a-z]|[‖|][^\s=]{1,5}[‖|])$/.exec(av); if(le) sym=le[1]+" "+sym; }   // « c solide = 2 000 », « |a| nécessaire = 4 m/s² » : la lettre va avec le mot qui la précise
    const fx=/(tan|sin|cos|log|ln)$/.exec(av);                                     // « tan α = 0,4 » : la donnée est tan α, pas α
    if(neuf(nb,u)) D.push((fx?fx[1]+" ":"")+sym+" = "+fnEcrit(nb)+(u?colle(u)+u:"")); }
  const reU=new RegExp("("+FN_NB+")\\s?("+FN_U+")"+FN_UX+"(?![a-zA-Zé'’\\/\\d])","g"), groupes={}, ordre=[];
  while((m=reU.exec(txt))){ if(!libre(m.index,m.index+m[0].length)) continue; const nb=m[1], u0=m[2], u=unite(u0,m[3]), fin=txt.slice(m.index+m[0].length), deb=txt.slice(0,m.index);
    if(/^9,8/.test(nb)&&/^(m\/s²|N\/kg)$/.test(u)) continue;
    if(/[A-Za-zΑ-Ωα-ω_]$/.test(deb)) continue;                                        // « C1K » : le nom d'un câble, pas 1 kelvin
    if(/^\s?=/.test(fin)||/\/\s?$/.test(deb)) continue;                               // « 1 L/min = … » : une conversion
    if(/=\s?$/.test(deb)){ const eg=/(?:^|[\s;:,«(])((?:[A-Za-zÀ-ÿΑ-Ωα-ωℓ‖|][^\s=;:,«»]{0,14})(?:\s?\([^()=]{1,12}\)|\ssur\s\d{1,3})?)\s?=\s?$/.exec(deb);   // « u(x) = 0,03 V », « c (solide) = 900 J·kg⁻¹·K⁻¹ » : une lettre suivie d'une parenthèse
      if(eg&&!/[×+−*\/]/.test(eg[1])&&!/\d\s?[×+−*\/]?\s?$/.test(deb.slice(0,deb.length-eg[0].length+1))&&neuf(nb,u)) D.push(eg[1].trim()+" = "+fnEcrit(nb)+colle(u)+u); continue; }
    if(u==="%"&&/méthode des\s?$/.test(deb)) continue;                               // « la méthode des 63 % » : le nom d'une méthode
    if(/^\s?près/.test(fin)) continue;                                                // « à 0,1 % près » : une consigne d'arrondi
    if(!neuf(nb,u)) continue;
    const avant=deb.slice(-60).split(/[.;!?]\s/).pop().replace(/cahier des charges/gi,"cahier"); let nom="", pos=-1, v=fnEcrit(nb)+colle(u)+u, trouve=false;
    const cherche=(noms)=>{ const re=new RegExp("(?:^|[^A-Za-zÀ-ÿ])("+noms+")s?(?![A-Za-zÀ-ÿ])","gi"); let q; while((q=re.exec(avant))){ if(q.index>pos){ pos=q.index; nom=q[1].toLowerCase(); } } };
    if(u===u0) for(const g of FN_NOMS){ if(("|"+g[1]+"|").indexOf("|"+u+"|")>=0) cherche(g[0]); } else cherche(FN_NOMS2);
    if(u==="%"){ const ap=/^\s(d(?:e la|e l'|u|es|e|')\s?[A-Za-zÀ-ÿ'’-]+(?:\s[A-Za-zÀ-ÿ'’-]{3,}){0,1})/.exec(fin); if(ap&&!nom){ v+=" "+ap[1]; } }   // « 55 % du poids »
    const bo=/(?:^|\s)(?:(au plus|inférieure? (?:ou égale? )?à|ne d(?:oit|oivent) pas dépasser|sans dépasser|maximale? de)|(au moins|supérieure? (?:ou égale? )?à|minimale? de)|(moins de)|(plus de))\s?$/.exec(avant); if(bo) v=(bo[1]?"≤ ":bo[2]?"≥ ":bo[3]?"&lt; ":"&gt; ")+v;   // une exigence : « au plus 65 dB »
    const nie=/(?:^|\s)n(?:e\s|['’])[^.;:]{0,60}à?\s?(plus|moins) de\s?$/.exec(avant); if(nie&&bo) v=(nie[1]==="plus"?"≤ ":"≥ ")+v.replace(/^(?:&[lg]t;|[<>≤≥])\s?/,"");   // « ne doit pas être déchargée à plus de 50 % »
    const dp=/(?:^|[.;]\s+)([^.;:=()«»\d]{2,30}?)\s?:\s?$/.exec(deb); if(dp&&dp[1].trim().split(/\s/).length<=4&&!/^(?:données?|rappels?|exigence|cahier|note|remarque|mesures?|essais?|modèle|résultats?|valeurs?|consigne|air|eau|question|q)$/i.test(dp[1].trim())){ const z=dp[1].trim(); nom=/^[A-ZÀ-Ý][a-zà-ÿ]/.test(z)?z.charAt(0).toLowerCase()+z.slice(1):z; }   // « Autonomie : 267 h », « τ attendue : 484 ms »
    if(u==="%"&&/±\s?$/.test(deb)){ v="± "+v; if(!nom&&/dispers/.test(avant)) nom="dispersion"; }   // « dispersés de ± 3 % »
    trouve=!!nom;
    if(!nom&&/^(mm|cm|m)$/.test(u)){ const par=/([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’-]{2,})\s\($/.exec(avant); if(par) nom=par[1].toLowerCase(); }   // « béton (20 cm) » : le mot devant la parenthèse
    if(!nom&&/^(mm|cm|m|km)$/.test(u)){ const de=/^\s?de (profondeur|hauteur|longueur|largeur|diamètre|épaisseur|rayon|course|haut|long|large)(?![a-zà-ÿ])/.exec(fin); if(de) nom={haut:"hauteur",long:"longueur",large:"largeur"}[de[1]]||de[1]; }   // « une épave à 50 m de profondeur »
    if(!nom) nom=FN_DEFAUT[u]||"";
    if(!groupes[nom]){ groupes[nom]=[]; ordre.push(nom); groupes[nom].u=u; groupes[nom].ok=trouve||/^(masse|vitesse|accélération)$/.test(nom); } groupes[nom].push(v); }
  /* une grandeur donnée sans lettre, seule de sa sorte dans l'énoncé : elle peut aller sur la lettre que le dessin porte pour elle */
  const seule=fam=>{ const re=new RegExp("("+FN_NB+")\\s?(?:"+fam.replace(/\//g,"\\/")+")(?![a-zA-Zé\\/²³·])","g"), vu=[]; let q; while((q=re.exec(txt))){ const c=fnChiffres(q[1]); if(vu.indexOf(c)<0) vu.push(c); } return vu.length===1; };
  ordre.forEach(nom=>{ const G=groupes[nom], t=(nom?nom+" : ":"")+G.join(", "), L=G.length===1&&G.ok&&FN_LETTRES.find(x=>("|"+x[0]+"|").indexOf("|"+nom+"|")>=0&&("|"+x[1]+"|").indexOf("|"+G.u+"|")>=0);
    const l=(L&&seule(L[1])?L[2]:[]).concat(G.length===1&&nom?[nom]:[]); D.push(l.length?{t,l,v:G[0]}:t); });
  return D; }
/* « T_lim », « R_th », « ‖N_A‖ », « ΔU_BAT » : un nom à indice s'écrit dans les réservoirs avec un tiret bas et s'affiche avec un vrai indice, dans les
   textes (indH) comme sur les figures (indS). Le code Python (<pre>, <code>) garde son tiret bas. */
const FN_IND=/(^|[^A-Za-zÀ-ÿΑ-Ωα-ω0-9_.])((?:[ΔδΣd])?[A-Za-zΑ-Ωα-ω]\d?)_([A-Za-zÀ-ÿΑ-Ωα-ω0-9]{1,16}(?:,[a-z]{2,})?)(?![A-Za-zÀ-ÿ0-9_])/g;
const indS=s=>s.replace(/(<text\b[^>]*>)([\s\S]*?)(<\/text>)/g,(m,a,b,c)=>b.indexOf("_")<0?m:a+b.replace(/(<[^>]*>)|([^<]+)/g,(z,bal,t)=>bal||t.replace(FN_IND,(y,av,l,i,pos,tout)=>`${av}${l}<tspan class="ix" dy=".26em">${i}</tspan>`+(pos+y.length<tout.length?`<tspan dy="-.19em">\u200b</tspan>`:"")))+c);
const indH=h=>typeof h!=="string"||h.indexOf("_")<0?h:h.replace(/(<(svg|pre|code)\b[\s\S]*?<\/\2>)|(<[^>]*>)|([^<]+)/g,(z,bloc,n,bal,t)=>bloc?(n==="svg"?indS(bloc):bloc):bal||t.replace(FN_IND,"$1$2<sub>$3</sub>"));
function indQ(q){ if(/^info-programmation/.test(q.key||"")) return;
  ["q","ctx","ctx0","expl","data","fig","lire","piege","ret","modele"].forEach(c=>{ if(typeof q[c]==="string") q[c]=indH(q[c]); });
  ["ch","met","why","phr"].forEach(c=>{ if(Array.isArray(q[c])) q[c]=q[c].map(indH); }); }
/* complète la figure d'une question avec les nombres de son énoncé qui n'y sont pas (ni sur un tableau ou un listing joint) ;
   brut:1 sur la question : la figure reste telle quelle (l'énoncé contient des nombres qui prêteraient à confusion, comme le calcul faux d'un élève) */
function fAuto(q){ try{ if(!q||q.brut||typeof q.fig!=="string"||!/^\s*<svg\b[\s\S]*<\/svg>\s*$/.test(q.fig)) return;
    const en=[q.ctx0,q.ctx,q.q].filter(Boolean).join(". "), docs=[q.fig,typeof q.data==="string"?q.data:""].concat(en.match(/<(svg|table|pre)\b[\s\S]*?<\/\1>/g)||[]).join(" ");
    const deja=docs.replace(/<[^>]*>/g,"¦").replace(/&nbsp;/g," ");   // « ¦ » entre deux textes : « 656 » puis « 0 » ne se lisent pas « 6560 »
    const gradue=(q.fig.match(/<text\b[^>]*>\s*-?\d+(?:[,.]\d+)?\s*<\/text>/g)||[]).length>=4;   // un graphique : un nombre de l'énoncé peut tomber par hasard sur une graduation
    const D=fnDonnees(en,deja,gradue); if(D.length) q.fig=fN(q.fig,D,{auto:true}); }catch(e){} }
const L=(x1,y1,x2,y2,c="v-ink",m)=>`<line x1="${(+x1).toFixed(1)}" y1="${(+y1).toFixed(1)}" x2="${(+x2).toFixed(1)}" y2="${(+y2).toFixed(1)}" class="${c}"${m?` marker-end="url(#m-${m})"`:""}/>`;
const T=(x,y,t,c="v-lab",a="start")=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" class="${c}" text-anchor="${a}">${t}</text>`;
/* une place réservée sur un dessin pour une donnée de l'énoncé : rien ne s'y écrit tant que l'énoncé ne donne pas cette grandeur.
   n : la ou les lettres (ou noms) attendus, la lettre à écrire en premier (« m|M|masse ») ; r : si donné, (x, y) est un point et
   l'étiquette se range autour, à r pixels ; g : place d'office (gSym), qui s'efface devant une place posée à la main. */
const anc=(x,y,n,c="v-lab s",a="start",r,g)=>`<text x="${(+x).toFixed(1)}" y="${(+y).toFixed(1)}" class="${c}" text-anchor="${a}" data-n="${n}"${r?` data-r="${r}"`:""}${g?` data-g="1"`:""} style="paint-order:stroke;stroke:var(--paper);stroke-width:4px;stroke-linejoin:round"></text>`;
const A_M="m|M|masse", A_F="f";   // les noms sous lesquels un énoncé donne une masse, un coefficient de frottement
const cote=(x1,x2,y,t)=>`<line x1="${x1.toFixed(1)}" y1="${y}" x2="${x2.toFixed(1)}" y2="${y}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T((x1+x2)/2,y-5,t,"v-cap","middle");
function ground(x1,x2,y){ let s=L(x1,y,x2,y,"v-ink"); for(let x=x1+12;x<=x2;x+=14) s+=`<line x1="${x}" y1="${y}" x2="${x-10}" y2="${y+10}" class="v-hatch"/>`; return s; }
function wall(x,y1,y2){ let s=L(x,y1,x,y2,"v-ink"); for(let y=y1+12;y<=y2;y+=14) s+=`<line x1="${x}" y1="${y}" x2="${x-10}" y2="${y-10}" class="v-hatch"/>`; return s; }
const pt=(x,y,t,dx=8,dy=16)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="3" class="v-pt"/>`+(t?T(x+dx,y+dy,t,"v-lab s"):"");
const numLab=(x,y,n)=>`<circle cx="${(+x).toFixed(1)}" cy="${(+y).toFixed(1)}" r="11" class="v-numc"/>`+T(x,y+4.5,n,"v-numt","middle");
const gSym=(x,y)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" class="v-wheel" style="stroke-width:1.5"/><path d="M${x} ${y-7}A7 7 0 0 1 ${x+7} ${y}L${x} ${y}Z M${x} ${y+7}A7 7 0 0 1 ${x-7} ${y}L${x} ${y}Z" class="m-k"/>`+anc(x,y,A_M,"v-lab s","start",12,1);   // la masse se range autour de G
const bar=(x1,y1,x2,y2)=>L(x1,y1,x2,y2,"v-barO")+L(x1,y1,x2,y2,"v-barI");
const piv=(x,y)=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" class="v-piv"/>`;
const fixe=(x,y)=>`<path d="M${x} ${y} L${x-13} ${y+20} L${x+13} ${y+20} Z" class="v-box"/>`+ground(x-22,x+22,y+20);
function wrapTxt(t,max){ const w=t.split(" "); const out=[]; let cur=""; w.forEach(x=>{ if((cur+" "+x).trim().length>max){ if(cur) out.push(cur); cur=x; } else cur=(cur+" "+x).trim(); }); if(cur) out.push(cur); return out; }
const multi=(x,y,lines,c,a="start",lh=13)=>lines.map((l,i)=>T(x,y+i*lh,esc(l),c,a)).join("");
function rbox(x,y,w,h,lines,cls="v-box",tc="v-smb"){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="${cls}"/>`+multi(x+w/2,y+h/2-(lines.length-1)*6.5+4,lines,tc,"middle"); }

/* ===== figures : adhérence ===== */
function sBloc(o){
  const p=o.push||1; let s=ground(30,370,200);
  s+=`<rect x="140" y="105" width="120" height="95" class="v-block"/>`;
  if(o.mass) s+=T(200,140,o.mass,"v-cap","middle"); else s+=anc(200,128,A_M,"v-lab s","middle");
  s+=anc(200+p*88,227,A_F,"v-lab s","middle");
  if(p>0){ s+=L(58,152,136,152,"v-f","f")+T(56,140,o.Flab||"F","v-lab","start"); }
  else   { s+=L(342,152,264,152,"v-f","f")+T(344,140,o.Flab||"F","v-lab","end"); }
  const ends={N:[200,92],T:[200-p*88,200],R:[200-p*88,92]};
  (o.arrows||[]).forEach(a=>{ const [x,y]=ends[a.k]; s+=L(200,200,x,y,"v-vec","k");
    const lp={N:[218,100],T:[200-p*96,182],R:[200-p*102,86]}[a.k]; s+=numLab(lp[0],lp[1],a.n); });
  if(o.named){
    s+=L(200,200,200,92,"v-n","a")+T(210,98,"N","v-lab a")+T(210,116,o.Nv||"","v-lab a s");
    s+=L(200,200,200-p*88,200,"v-t","c")+T(200-p*88,188,"T","v-lab c",p>0?"start":"end")+T(200-p*88,236,o.Tv||"","v-lab c s","middle");
  }
  s+=pt(200,200,"I",8,18);
  if(o.q) s+=T(212,190,"?","v-q");
  return svg(245,s,"Bloc posé sur le sol et poussé par un effort F");
}
function sRoue(o){
  let s=ground(30,370,212);
  s+=`<circle cx="200" cy="136" r="76" class="v-wheel"/><circle cx="200" cy="136" r="7" class="v-wheel"/>`;
  for(let k=0;k<6;k++){ const a=k*Math.PI/3; s+=L(200+9*Math.cos(a),136+9*Math.sin(a),200+70*Math.cos(a),136+70*Math.sin(a),"v-dash"); }
  s+=L(300,112,372,112,"v-f","f")+T(336,102,"v","v-lab","middle")+T(336,130,"déplacement","v-cap","middle");
  if(o.mode==="motrice") s+=`<path d="M133 68 A95 95 0 0 1 267 68" class="v-n" marker-end="url(#m-a)"/>`+T(200,32,"C moteur","v-lab a","middle");
  else s+=`<path d="M267 68 A95 95 0 0 0 133 68" class="v-n" marker-end="url(#m-a)"/>`+T(200,32,"C freinage","v-lab a","middle");
  s+=T(40,40,o.mode==="motrice"?"Roue arrière motrice":"Roue avant freinée","v-cap");
  s+=pt(200,212,"I",8,-8)+T(214,200,"?","v-q")+anc(288,203,A_F);
  return svg(236,s,o.mode==="motrice"?"Roue motrice roulant vers la droite":"Roue freinée roulant vers la droite");
}
function sPente(o){
  const th=o.th!=null?o.th:Math.min(Math.atan(o.p/100*2),0.42), cx=40, cy=215;
  const rot=(x,y)=>{const dx=x-cx,dy=y-cy;return [cx+dx*Math.cos(th)+dy*Math.sin(th), cy-dx*Math.sin(th)+dy*Math.cos(th)];};
  let s=`<g transform="rotate(${(-deg(th)).toFixed(2)} ${cx} ${cy})">`+ground(40,390,215);
  s+=`<rect x="168" y="146" width="96" height="52" rx="6" class="v-body"/><circle cx="188" cy="205" r="10" class="v-wheel"/><circle cx="244" cy="205" r="10" class="v-wheel"/>`;
  s+=`</g>`;
  s+=L(40,215,230,215,"v-dash");
  const r=120; s+=`<path d="M${cx+r} ${cy} A${r} ${r} 0 0 0 ${(cx+r*Math.cos(th)).toFixed(1)} ${(cy-r*Math.sin(th)).toFixed(1)}" class="v-cote"/>`;
  s+=T(cx+r+8,cy+17,o.lab||`pente ${o.p} %`,"v-cap");          /* sous l'horizontale : au-dessus, il y a les hachures, P et I */
  const [gx,gy]=rot(216,172); s+=gSym(gx,gy)+L(gx,gy+8,gx,gy+62,"v-f","f")+T(gx+8,gy+58,"P","v-lab");
  const [ix,iy]=rot(216,215); s+=pt(ix,iy,"",0,0)+T(ix+7,iy-5,"I","v-lab s");
  if(o.q){ const [qx,qy]=rot(270,210); s+=T(qx,qy,"?","v-q"); }
  return svg(250,s,o.lab||`Mobile sur une pente de ${o.p} %`);
}
function sCone(o){
  const Lc=165; let s=ground(40,360,215);
  s+=L(200,215,200,48,"v-dash");
  if(o.phi!=null){ const f=rad(o.phi); const xl=200-Lc*Math.sin(f), xr=200+Lc*Math.sin(f), yt=215-Lc*Math.cos(f);
    s+=`<path d="M200 215 L${xl.toFixed(1)} ${yt.toFixed(1)} A${Lc} ${Lc} 0 0 1 ${xr.toFixed(1)} ${yt.toFixed(1)} Z" class="v-cone"/>`;
    s+=`<path d="M200 165 A50 50 0 0 0 ${(200-50*Math.sin(f)).toFixed(1)} ${(215-50*Math.cos(f)).toFixed(1)}" class="v-cote"/>`;
    s+=T(200-62*Math.sin(f/2)-4,215-62*Math.cos(f/2),"φ","v-lab c","end");
    s+=(xl<112?T(xl-4,yt-19,"cône","v-cap","end")+T(xl-4,yt-6,"d'adhérence","v-cap","end"):T(xl-4,yt-6,"cône d'adhérence","v-cap","end"))+anc(xl-4,yt+10,"φ","v-lab c s","end"); }
  const a=rad(o.alpha), rx=200+150*Math.sin(a), ry=215-150*Math.cos(a);
  s+=anc(200+104*Math.sin(Math.max(a,o.phi!=null?rad(o.phi):0))+12,219-100*Math.cos(a),"α","v-lab s")+anc(310,239,A_F,"v-lab s","middle");
  s+=L(200,215,rx,ry,"v-r","c")+T(rx+6,ry-4,"R","v-lab c");
  s+=`<path d="M200 140 A75 75 0 0 1 ${(200+75*Math.sin(a)).toFixed(1)} ${(215-75*Math.cos(a)).toFixed(1)}" class="v-cote"/>`;
  s+=T(200+90*Math.sin(a/2),215-88*Math.cos(a/2),"α","v-lab","start");
  s+=T(194,62,"normale","v-cap","end");
  s+=pt(200,215,"I",6,20);
  return svg(245,s,"Action R du sol inclinée d'un angle alpha sur la normale au contact");
}
function sVelo(o){
  const k=260/1070, Bx=70, Ax=330, yg=210, r=46, cy=yg-r, Gx=Bx+o.D1*k, Gy=72;
  let s=ground(30,370,yg);
  s+=`<circle cx="${Bx}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${Ax}" cy="${cy}" r="${r}" class="v-wheel"/>`;
  const C=[Gx+6,cy-2], S=[Gx-10,98], H=[Ax-42,90];
  s+=L(Bx,cy,C[0],C[1])+L(C[0],C[1],S[0],S[1])+L(S[0],S[1],Bx,cy)+L(S[0],S[1],H[0],H[1])+L(C[0],C[1],H[0],H[1])+L(H[0],H[1],Ax,cy);
  s+=L(S[0]-12,S[1]-4,S[0]+12,S[1]-4)+L(H[0],H[1],H[0]+3,H[1]-14)+L(H[0]-6,H[1]-14,H[0]+14,H[1]-14);
  s+=gSym(Gx,Gy)+T(Gx+12,Gy-6,"G","v-lab")+L(Gx,Gy+8,Gx,Gy+66,"v-f","f")+T(Gx+8,Gy+62,"P","v-lab");
  s+=pt(Bx,yg,"B",-4,-8)+pt(Ax,yg,"A",8,-8)+anc(106,204,A_F);
  s+=L(Gx,Gy+68,Gx,246,"v-dash")+L(Bx,yg+2,Bx,266,"v-dash")+L(Ax,yg+2,Ax,266,"v-dash");
  s+=cote(Bx,Gx,240,`D1 = ${o.D1} mm`)+cote(Bx,Ax,262,"AB = 1 070 mm");
  s+=L(292,30,366,30,"v-f","f")+T(329,22,"sens de marche","v-cap","middle");
  return svg(272,s,"Vélo en appui sur ses roues A (avant) et B (arrière), centre de gravité G");
}
function sTrott(){
  const k=0.18, yg=215, Bx=127, Ax=273, Gx=Ax-390*k, Gy=yg-900*k;
  let s=ground(40,360,yg);
  s+=`<rect x="118" y="184" width="150" height="8" rx="3" class="v-body"/>`;
  s+=`<circle cx="${Bx}" cy="${yg-16}" r="16" class="v-wheel"/><circle cx="${Ax}" cy="${yg-16}" r="16" class="v-wheel"/>`;
  s+=L(Ax,yg-16,Ax-12,48)+L(Ax-26,48,Ax+2,48);
  s+=gSym(Gx,Gy)+T(Gx-12,Gy-10,"G","v-lab","end");
  s+=L(Gx,Gy+8,Gx,Gy+62,"v-f","f")+T(Gx+8,Gy+58,"P","v-lab");
  s+=L(Gx-10,Gy,Gx-66,Gy,"v-t","c")+T(Gx-70,Gy+5,"a","v-lab c","end");
  s+=L(300,24,370,24,"v-f","f")+T(335,16,"v","v-lab","middle");
  s+=pt(Bx,yg,"B",-22,-4)+pt(Ax,yg,"A",20,-4)+anc(199,210,A_F,"v-lab s","end");
  s+=L(Gx,Gy+64,Gx,244,"v-dash")+L(Bx,yg+2,Bx,244,"v-dash")+L(Ax,yg+2,Ax,244,"v-dash");
  s+=cote(Bx,Gx,240,"l2 = 420")+cote(Gx,Ax,240,"l1 = 390");
  s+=`<line x1="330" y1="${yg}" x2="330" y2="${Gy}" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+L(Gx+10,Gy,336,Gy,"v-dash")+T(338,(yg+Gy)/2,"h = 900","v-cap");
  return svg(252,s,"Trottinette et utilisateur en freinage, roues A (avant) et B (arrière)");
}
function sCapsule(){
  let s=ground(30,370,202)+L(30,200,370,200,"v-ink");
  s+=`<rect x="100" y="92" width="200" height="88" rx="24" class="v-body"/><rect x="128" y="108" width="144" height="34" rx="8" class="v-block"/>`;
  s+=`<circle cx="145" cy="190" r="10" class="v-wheel"/><circle cx="255" cy="190" r="10" class="v-wheel"/>`;
  s+=gSym(200,158)+T(212,154,"G","v-lab");
  s+=pt(145,200,"A",-18,20)+pt(255,200,"B",6,20)+T(145,232,"roue arrière freinée","v-cap","middle");
  s+=L(292,50,366,50,"v-f","f")+T(329,42,"v","v-lab","middle")+anc(329,68,"a","v-lab s","middle")+anc(332,225,A_F,"v-lab s","middle");
  return svg(245,s,"Capsule sur rail, roue arrière A freinée");
}
function sVoiture(){
  let s=ground(30,370,214);
  s+=`<path d="M58 190 L58 152 Q66 128 108 124 L150 96 Q160 88 176 88 L252 88 Q268 88 282 100 L312 124 Q346 128 352 152 L352 190 Z" class="v-body"/>`;
  s+=`<path d="M160 102 L176 96 L248 96 L272 118 L150 118 Z" class="v-block"/>`;
  s+=`<circle cx="118" cy="190" r="24" class="v-wheel"/><circle cx="292" cy="190" r="24" class="v-wheel"/>`;
  s+=T(205,170,"ABS","v-lab a","middle")+pt(118,214,"R",-20,-6)+pt(292,214,"A",8,-6);
  s+=L(300,40,370,40,"v-f","f")+T(335,32,"v","v-lab","middle")+anc(335,58,"a","v-lab s","middle")+anc(205,238,A_F,"v-lab s","middle")+anc(205,150,A_M,"v-lab s","middle");
  return svg(246,s,"Voiture en freinage d'urgence avec ABS");
}

/* ===== figures : autres notions ===== */
/* diagramme des exigences */
function sExig(o){
  let s=`<rect x="110" y="8" width="180" height="50" rx="3" class="v-box"/>`+T(200,24,"«requirement»","v-ster","middle")+T(200,42,esc("1 · "+o.top),"v-smb","middle");
  s+=L(200,58,200,68,"v-thin")+`<circle cx="200" cy="74" r="6" class="v-box"/>`+L(194,74,206,74,"v-thin")+L(200,68,200,80,"v-thin");
  const xs=[8,140,272], y=112, w=120, h=100;
  o.reqs.forEach((r,i)=>{ const cx=xs[i]+w/2;
    s+=`<polyline points="200,80 ${cx},${y-14} ${cx},${y}" class="v-thin"/>`;
    s+=`<rect x="${xs[i]}" y="${y}" width="${w}" height="${h}" rx="3" class="v-box"/>`+T(cx,y+13,"«requirement»","v-ster","middle");
    s+=T(cx,y+28,esc(r.nom),"v-smb","middle")+T(xs[i]+8,y+44,`Id = "${r.id}"`,"v-sm");
    s+=multi(xs[i]+8,y+58,wrapTxt(`Text = "${r.txt}"`,21).slice(0,4),"v-sm");
  });
  const bx=xs[o.sat], bcx=bx+w/2;
  s+=`<rect x="${bx}" y="246" width="${w}" height="34" rx="3" class="v-box"/>`+T(bcx,259,"«block»","v-ster","middle")+T(bcx,273,esc(o.bloc),"v-smb","middle");
  s+=`<line x1="${bcx}" y1="246" x2="${bcx}" y2="${y+h+2}" class="v-inf" marker-end="url(#m-d)"/>`+T(bcx+6,232,"«satisfy»","v-ster");
  return svg(288,s,"Diagramme des exigences");
}
/* algorigramme */
function sAlgo(o){
  let s="";
  s+=`<rect x="160" y="6" width="80" height="26" rx="13" class="v-box"/>`+T(200,23,"Début","v-smb","middle");
  s+=L(200,32,200,46,"v-thin","k");
  s+=`<path d="M150 48 L262 48 L250 76 L138 76 Z" class="v-box"/>`+T(200,66,esc(o.lire),"v-smb","middle");
  s+=L(200,76,200,92,"v-thin","k");
  s+=`<path d="M200 94 L262 124 L200 154 L138 124 Z" class="v-box"/>`+T(200,128,esc(o.test),"v-smb","middle");
  s+=`<polyline points="138,124 70,124 70,178" class="v-thin" marker-end="url(#m-k)"/>`+T(104,118,"oui","v-cap","middle");
  s+=`<polyline points="262,124 330,124 330,178" class="v-thin" marker-end="url(#m-k)"/>`+T(296,118,"non","v-cap","middle");
  s+=rbox(10,180,120,34,[o.oui])+rbox(270,180,120,34,[o.non]);
  s+=`<polyline points="70,214 70,240 200,240 200,250" class="v-thin"/><polyline points="330,214 330,240 200,240" class="v-thin"/>`;
  s+=`<rect x="160" y="252" width="80" height="26" rx="13" class="v-box"/>`+T(200,269,"Fin","v-smb","middle");
  return svg(284,s,"Algorigramme");
}
/* poutre sur deux appuis */
function sPoutre(o){
  let s=`<rect x="50" y="110" width="300" height="14" rx="2" class="v-body"/>`;
  s+=`<path d="M80 124 L66 146 L94 146 Z" class="v-box"/>`+ground(58,102,146)+T(80,166,"A","v-lab","middle");
  s+=`<circle cx="320" cy="132" r="8" class="v-wheel"/>`+ground(300,342,140)+T(320,166,"B","v-lab","middle");
  s+=L(o.xc,50,o.xc,106,"v-f","f")+T(o.xc+8,60,"F","v-lab")+pt(o.xc,117,"C",6,-14);
  if(o.poids) s+=gSym(200,117)+T(208,104,"G","v-lab s")+T(200,196,"poutre de masse non négligeable","v-cap","middle");
  else s+=T(200,196,"poids de la poutre négligé","v-cap","middle");
  return svg(210,s,"Poutre sur deux appuis chargée en C");
}
/* levier ou clé */
function sLevier(o){
  const O=[70,150], sc=o.sc||400, xF=O[0]+o.d*sc;
  let s=`<rect x="${O[0]-10}" y="${O[1]-7}" width="${xF-O[0]+40}" height="14" rx="6" class="v-body"/>`;
  s+=piv(O[0],O[1])+T(O[0]-12,O[1]-10,"O","v-lab","end");
  if(o.fixe!==false) s+=fixe(O[0],O[1]+8);
  const a=rad(o.ang==null?90:o.ang), up=o.up?-1:1, L0=70;
  const x2=xF, y2=O[1]; const x1=x2-L0*Math.cos(a)*(o.ang==null?0:1), y1=y2-up*L0*Math.sin(a);
  s+=L(x1,y1,x2-(o.ang==null?0:8/Math.tan(a)),y2-up*8,"v-t","c")+T(x1+(o.ang==null?10:-6),y1+(up>0?4:-4),"F","v-lab c",o.ang==null?"start":"end");
  if(o.ang!=null){ s+=`<path d="M${(x2-34).toFixed(1)} ${y2} A34 34 0 0 ${up>0?1:0} ${(x2-34*Math.cos(a)).toFixed(1)} ${(y2-up*34*Math.sin(a)).toFixed(1)}" class="v-cote"/>`+T(x2-48,y2-up*14,"θ","v-lab","middle"); }
  if(o.ang!=null) s+=T(x2+5,y2+(up>0?22:-14),"A","v-lab","start");
  s+=cote(O[0],x2,O[1]+ (up>0?46:-40),`${o.ang!=null?"OA":"d"} = ${nf(o.d*1000,0)} mm`);
  if(o.lab) s+=T(200,24,o.lab,"v-cap","middle");
  return svg(230,s,"Levier articulé en O soumis à un effort F");
}
/* levier en équilibre sur un appui */
function sBalance(o){
  const O=70+o.d1*o.sc, y=110, s1=o.sc;
  let s=`<rect x="${O-o.d1*s1-12}" y="${y-6}" width="${(o.d1+o.d2)*s1+24}" height="12" rx="5" class="v-body"/>`;
  s+=`<path d="M${O} ${y+6} L${O-16} ${y+34} L${O+16} ${y+34} Z" class="v-box"/>`+ground(O-30,O+30,y+34)+T(O+20,y+30,"O","v-lab");
  const x1=O-o.d1*s1, x2=O+o.d2*s1;
  s+=L(x1,y-80,x1,y-8,"v-f","f")+T(x1+8,y-66,`F1 = ${nf(o.F1,0)} N`,"v-lab s");
  s+=L(x2,y-80,x2,y-8,"v-t","c")+T(x2-8,y-66,"F2 = ?","v-lab c","end");
  s+=cote(x1,O,y+62,`d1 = ${nf(o.d1*1000,0)} mm`)+cote(O,x2,y+62,`d2 = ${nf(o.d2*1000,0)} mm`);
  return svg(196,s,"Levier en équilibre sur un appui");
}
/* vérin */
function sVerin(o){
  let s=`<rect x="60" y="80" width="200" height="70" rx="4" class="v-body"/><rect x="210" y="88" width="16" height="54" class="v-box"/>`;
  s+=`<rect x="226" y="108" width="140" height="14" rx="2" class="v-box"/>`;
  s+=L(90,190,90,152,"v-el","a")+T(96,184,`p = ${nf(o.p)} bar`,"v-lab a s");
  s+=`<line x1="240" y1="80" x2="240" y2="150" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+T(246,74,`D = ${o.D} mm`,"v-cap");
  s+=L(366,115,396,115,"v-t","c")+T(380,104,"F","v-lab c","middle");
  s+=T(160,120,"chambre sous pression","v-cap","middle");
  return svg(200,s,"Vérin pneumatique");
}
/* sens de rotation */
function sRotation(o){
  const O=[200,130];
  let s=`<rect x="80" y="${O[1]-8}" width="240" height="16" rx="6" class="v-body"/>`+piv(O[0],O[1])+T(O[0],O[1]+32,"O","v-lab","middle");
  const x=o.side>0?300:100;
  s+=o.up? L(x,200,x,140,"v-t","c")+T(x+10,196,"F","v-lab c") : L(x,60,x,120,"v-t","c")+T(x+10,70,"F","v-lab c");
  s+=`<path d="M378 36 A18 18 0 1 0 360 54" class="v-n" marker-end="url(#m-a)"/>`+T(360,82,"sens + (trigo)","v-cap","middle");
  return svg(230,s,"Barre articulée en O soumise à F");
}
/* roue et effort tangentiel */
function sRoueF(o){
  let s=ground(40,360,214)+`<circle cx="200" cy="134" r="80" class="v-wheel"/>`+piv(200,134);
  s+=`<line x1="200" y1="134" x2="200" y2="214" class="v-cote" marker-end="url(#m-d)"/>`+T(206,178,`R = ${nf(o.R*1000,0)} mm`,"v-cap");
  s+=L(200,214,200+o.dir*80,214,"v-t","c")+T(200+o.dir*84,208,"F","v-lab c",o.dir>0?"start":"end");
  s+=`<path d="M146 60 A95 95 0 0 1 254 60" class="v-n" marker-end="url(#m-a)"/>`+T(200,30,"C","v-lab a","middle");
  return svg(236,s,"Roue soumise à un couple C");
}
/* mécanismes : parallélogramme, bielle-manivelle, échelle */
function sParallelo(o){
  const th=rad(o.th), O1=[110,226], O2=[230,226], Lb=120;
  const A1=[O1[0]+Lb*Math.cos(th),O1[1]-Lb*Math.sin(th)], A2=[O2[0]+Lb*Math.cos(th),O2[1]-Lb*Math.sin(th)];
  let s=ground(60,300,246)+`<rect x="96" y="226" width="148" height="20" class="v-box"/>`+T(250,262,"0","v-numt");
  s+=`<rect x="${(A1[0]-16).toFixed(1)}" y="${(A1[1]-72).toFixed(1)}" width="${(A2[0]-A1[0]+32).toFixed(1)}" height="72" rx="3" class="v-body"/>`;
  s+=bar(O1[0],O1[1],A1[0],A1[1])+bar(O2[0],O2[1],A2[0],A2[1]);
  [O1,O2,A1,A2].forEach(p=>s+=piv(p[0],p[1]));
  const M=[A1[0]-4,A1[1]-58];
  s+=pt(M[0],M[1],"M",8,4);
  s+=numLab((O1[0]+A1[0])/2-18,(O1[1]+A1[1])/2,"1")+numLab((O2[0]+A2[0])/2+18,(O2[1]+A2[1])/2,"2")+numLab((A1[0]+A2[0])/2,A1[1]-36,"3");
  s+=T(O1[0]-10,O1[1]+4,"O1","v-lab s","end")+T(O2[0]+10,O2[1]+4,"O2","v-lab s")+T(A1[0]-12,A1[1]+16,"A","v-lab s","end")+T(A2[0]+10,A2[1]+16,"B","v-lab s");
  return svg(270,s,"Mécanisme à parallélogramme");
}
function sBielle(o){
  const O=[90,150], r=55, l=180, ph=rad(o.ph);
  const A=[O[0]+r*Math.cos(ph),O[1]-r*Math.sin(ph)], Bx=A[0]+Math.sqrt(l*l-(A[1]-O[1])**2), B=[Bx,O[1]];
  let s=L(180,127,390,127,"v-ink")+L(180,173,390,173,"v-ink");
  for(let x=192;x<=390;x+=14){ s+=L(x,127,x-10,117,"v-hatch")+L(x,173,x-10,183,"v-hatch"); }
  s+=`<rect x="${(B[0]-28).toFixed(1)}" y="130" width="56" height="40" rx="3" class="v-body"/>`;
  s+=fixe(O[0],O[1]+8);
  s+=bar(O[0],O[1],A[0],A[1])+bar(A[0],A[1],B[0],B[1]);
  s+=piv(O[0],O[1])+piv(A[0],A[1])+piv(B[0],B[1]);
  s+=(A[0]<O[0]?T(O[0]+11,O[1]+6,"O","v-lab s"):T(O[0]-10,O[1]-10,"O","v-lab s","end"))+T(A[0],A[1]-14,"A","v-lab s","middle")+T(B[0],B[1]-26,"B","v-lab s","middle");
  s+=numLab((O[0]+A[0])/2+(A[1]<O[1]?16:-16),(O[1]+A[1])/2,"1")+numLab((A[0]+B[0])/2,(A[1]+B[1])/2-18,"2")+numLab(B[0],196,"3")+T(40,196,"bâti 0","v-cap");
  return svg(215,s,"Système bielle-manivelle");
}
function sEchelle(o){
  const th=rad(o.th), W=[90,236], Lb=210;
  const A=[W[0]+Lb*Math.cos(th),W[1]], B=[W[0],W[1]-Lb*Math.sin(th)];
  const M=[(A[0]+B[0])/2,(A[1]+B[1])/2], P=[A[0]+0.25*(B[0]-A[0]),A[1]+0.25*(B[1]-A[1])];
  let s=wall(W[0],20,W[1])+ground(W[0],380,W[1]);
  s+=bar(A[0],A[1]-6,B[0]+6,B[1]);
  s+=pt(A[0],A[1]-6,"A",8,-4)+pt(B[0]+6,B[1],"B",10,4)+pt(M[0],M[1]-3,"M",10,0)+pt(P[0],P[1]-4,"P",10,0);
  s+=numLab((A[0]+M[0])/2+18,(A[1]+M[1])/2+10,"1")+T(300,258,"sol et mur : bâti 0","v-cap","middle");
  return svg(266,s,"Échelle qui glisse contre un mur");
}
/* graphe v(t) en trapèze */
function sTrap(o){
  const X0=56, Y0=210, W=310, H=150, sx=W/o.t3, sy=H/(o.v*1.15);
  let s="";
  for(let t=0;t<=o.t3;t+=1) s+=L(X0+t*sx,Y0,X0+t*sx,Y0-H-10,"v-grid");
  s+=L(X0,Y0,X0+W+10,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-20,"v-ink","k");
  s+=`<polyline points="${X0},${Y0} ${X0+o.t1*sx},${Y0-o.v*sy} ${X0+o.t2*sx},${Y0-o.v*sy} ${X0+o.t3*sx},${Y0}" class="v-curve"/>`;
  s+=L(X0,Y0-o.v*sy,X0+o.t1*sx,Y0-o.v*sy,"v-dash")+T(X0-6,Y0-o.v*sy+4,nf(o.v,2),"v-lab s","end");
  [o.t1,o.t2,o.t3].forEach(t=>{ s+=L(X0+t*sx,Y0,X0+t*sx,Y0-o.v*sy,"v-dash")+T(X0+t*sx,Y0+18,nf(t,1),"v-lab s","middle"); });
  s+=T(X0+W+10,Y0+36,"t (s)","v-cap","end")+T(X0+10,Y0-H-8,"v (m/s)","v-cap");
  s+=T(X0-6,Y0+18,"0","v-lab s","end");
  return svg(250,s,"Loi de vitesse en trapèze");
}
/* modèle multiphysique */

/* courbe de simulation du premier ordre */

/* chaîne de puissance à compléter */
function sChaine(o){
  const fn=["Alimenter","Moduler","Convertir","Transmettre","Agir"]; let s="";
  fn.forEach((f,i)=>{ const x=4+i*80; s+=T(x+36,26,f.toUpperCase(),"v-ster","middle");
    const q=i===o.miss; s+=`<rect x="${x}" y="36" width="72" height="54" rx="4" class="${q?"v-boxq":"v-box"}"/>`+multi(x+36,q?68:60,q?["?"]:wrapTxt(o.comp[i],11),q?"v-lab c":"v-sm","middle",12);
    if(i<4) s+=L(x+72,63,x+80,63,"v-el","a"); });
  s+=T(200,118,"Chaîne de puissance","v-cap","middle");
  return svg(128,s,"Chaîne de puissance");
}
/* chute depuis une table */
function sChute(o){
  let s=`<rect x="40" y="70" width="120" height="12" class="v-body"/>`+L(52,82,52,220)+L(148,82,148,220)+ground(20,380,220);
  s+=`<circle cx="160" cy="62" r="8" class="v-wheel"/>`+L(172,62,226,62,"v-f","f")+T(200,52,"v0","v-lab","middle");
  s+=`<path d="M160 62 Q 250 70 300 218" class="v-dash"/>`;
  s+=`<line x1="360" y1="70" x2="360" y2="220" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>`+L(170,70,366,70,"v-dash")+T(354,150,`h = ${nf(o.h,2)} m`,"v-cap","end");
  return svg(236,s,"Bille lancée horizontalement depuis une table");
}
/* deux points de mesure */
function sDroite(o){
  const X0=56, Y0=210, W=300, H=160, sx=W/o.xmax, sy=H/o.ymax;
  let s="";
  for(let i=0;i<=5;i++){ s+=L(X0+i*W/5,Y0,X0+i*W/5,Y0-H,"v-grid")+L(X0,Y0-i*H/5,X0+W,Y0-i*H/5,"v-grid");
    s+=T(X0+i*W/5,Y0+16,nf(o.xmax*i/5,2),"v-lab s","middle")+T(X0-6,Y0-i*H/5+4,nf(o.ymax*i/5,2),"v-lab s","end"); }
  s+=L(X0,Y0,X0+W+10,Y0,"v-ink","k")+L(X0,Y0,X0,Y0-H-16,"v-ink","k");
  s+=L(X0,Y0-o.b*sy,X0+W,Y0-(o.b+o.a*o.xmax)*sy,"v-curve");
  o.pts.forEach((p,i)=>{ s+=`<circle cx="${(X0+p[0]*sx).toFixed(1)}" cy="${(Y0-p[1]*sy).toFixed(1)}" r="4.5" class="v-dot"/>`+T(X0+p[0]*sx+8,Y0-p[1]*sy-8,`(${nf(p[0],2)} ; ${nf(p[1],2)})`,"v-lab s"); });
  s+=T(X0+W+6,Y0+30,o.xl,"v-cap","end")+T(X0+4,Y0-H-6,o.yl,"v-cap");
  return svg(240,s,"Droite de modélisation");
}

/* ===== séries d'exercices par notion =====
   question : {lv:1|2|3, fig, data, ctx, q, type:"ch"|"num", ch, ok, grid, ans, tolA, tolR, unit, expl} */

/* ---------- 1. Diagramme des exigences ---------- */

/* ---------- 2. Python, algorigramme ---------- */

/* ---------- 3. Actions mécaniques, moments ---------- */

/* ---------- 4. Cinématique ---------- */
const MOUV=["Translation rectiligne","Translation curviligne","Translation circulaire","Rotation","Mouvement plan général"];
const TRAJ=["Segment / droite","Arc / cercle","Ellipse","Quelconque"];

/* ---------- 5. Modèle multiphysique ---------- */

/* ---------- 6. Physique : 2e loi de Newton ---------- */

/* ---------- 7. Puissance, énergie ---------- */

/* ---------- 8. CAN, quantum ---------- */

/* ---------- 9. Physique : mesure, incertitudes ---------- */

/* ---------- 10. Chaînes de puissance et d'information ---------- */

/* ---------- 32. Adhérence (4 séries) ---------- */

const TAB_URBAN=table(["Contact","f sec","f humide"],[["Pneu sur acier","0,5","0,4"],["Acier sur acier","0,15","0,09"],["Pneu sur route","0,6","0,4"],["Acier sur bronze","0,1","0,09"]]);
const TAB_ROBOT=table(["Sol (roues caoutchouc)","f sec","f mouillé"],[["Carrelage","0,8","0,4"],["Linoléum","0,7","0,3"],["Parquet","0,6","0,2"]]);

/* ---------- catalogue ---------- */
const MODULES={
  "ana-exigences":{series:[{t:"Lire, convertir, conclure",b:null}],fiche:{t:"Diagramme des exigences",l:["Chaque exigence : un Id, un texte avec une valeur et une unité.","⊕ : l'exigence mère contient ses sous-exigences.","« satisfy » : un bloc (solution) répond à l'exigence ; « verify » : un essai la vérifie.","Pour conclure : même unité, puis bien lire le sens (au moins / au plus).",`${F("1 nd = 1,852 km/h")} · ${F(`v en m/s = ${FRAC("v en km/h","3,6")}`)} · pente p % : ${F(`tan α = ${FRAC("p","100")}`)}`]}},
  "info-programmation":{series:[{t:"Lire, boucler, compléter",b:null}],fiche:{t:"Python et algorigramme",l:["Affectation : la nouvelle valeur écrase l'ancienne.","if / elif / else : seul le premier test vrai s'exécute ; tester le seuil le plus bas en premier.",`${F("range(n)")} va de 0 à n − 1 ; les indices de liste commencent à 0.`,`${F("//")} quotient entier, ${F("%")} reste.`,"while : compter les passages en déroulant la boucle à la main."]}},
  "meca-actions":{series:[{t:"Forces et moments",b:null}],fiche:{t:"Actions mécaniques",l:[`${F("P = m·g")} · ${F("F = p·S")} (1 bar = 10⁵ Pa, S = ${FRAC("πD²","4")})`,"Isoler, puis compter toutes les actions extérieures (appuis, efforts, poids si non négligé).",`Moment : ${F("M = F·d")}, d bras de levier (distance du point au support de F) ; force inclinée de θ sur le levier OA : ${F("d = OA·sin θ")}.`,"Signe : + si F fait tourner dans le sens trigonométrique.",`Roue : ${F("C = F·R")} avec R = ${FRAC("D","2")}.`]}},
  "meca-cinematique":{series:[{t:"Mouvements, vitesses, trapèze",b:null}],fiche:{t:"Cinématique",l:["Rotation : un point fixe (axe). Translation : l'orientation ne change pas.","Translation circulaire : tous les points décrivent des cercles de même rayon (parallélogramme).","Mouvement plan général : ni point fixe, ni orientation constante (bielle, échelle).",`${F(`ω = ${FRAC("2π·N","60")}`)} · ${F("v = R·ω")}`,"Trapèze de vitesse : pente = accélération, aire = distance."]}},
  "simu-modele":{series:[{t:"Lire et exploiter un modèle",b:null}],fiche:{t:"Modèle multiphysique",l:["Suivre l'énergie : Alimenter → Moduler → Convertir → Transmettre → Agir.","Liens électriques : U, I · mécaniques : C, ω ou F, v · information : pointillés.","Régime permanent : valeur finale ; temps de réponse à 5 % : 95 % de la valeur finale.",`Écart relatif : ${F(`${FRAC("|simulé − mesuré|","référence")} × 100`)}, toujours positif.`,"Effets négligés dans le modèle → performances simulées meilleures que la réalité."]}},
  "phy-newton":{series:[{t:"2e loi de Newton",b:null}],fiche:{t:"2e loi de Newton",l:[`${F("ΣF = m·a")} : même direction et même sens.`,"Vitesse constante en ligne droite : ΣF = 0.",`Plan incliné sans frottement : ${F("a = g·sin θ")}.`,`Départ arrêté, a constante : ${F("v = a·t")} et ${F("x = ½·a·t²")}.`,`Chute depuis h : ${F(`t = √(${FRAC("2h","g")})`)}.`]}},
  "ener-puissance":{series:[{t:"Puissance et énergie",b:null}],fiche:{t:"Puissance et énergie",l:[`${F("P = U·I")} · ${F("P = C·ω")} · ${F("P = F·v")}`,`${F("E = P·t")} ; 1 Wh = 3 600 J.`,`Batterie : ${F("E = U·Q")} (V × Ah = Wh) ; autonomie = ${FRAC("E utile","P")}.`,`${F("Ec = ½·m·v²")} · ${F("Ep = m·g·h")}`,"Toujours convertir : tr/min → rad/s, km/h → m/s, min → h."]}},
  "info-numerisation":{series:[{t:"Quantum et conversions",b:null}],fiche:{t:"Conversion analogique-numérique",l:[`${F(`q = ${FRAC("Vref","2ⁿ")}`)}`,"N va de 0 à 2ⁿ − 1 ; 2ⁿ valeurs possibles.",`${F(`N = ${FRAC("U","q")}`)} (partie entière) · ${F("U = N·q")}`,`Résolution en grandeur physique : ${FRAC("q","sensibilité du capteur")}.`,`Bits nécessaires : plus petit n tel que ${FRAC("Vref","2ⁿ")} ≤ résolution voulue.`]}},
  "phy-mesure":{series:[{t:"Mesures et incertitudes",b:null}],fiche:{t:"Mesure et incertitudes",l:[`Écart relatif : ${F(FRAC("|mesure − référence|","référence"))}, en valeur absolue.`,`Incertitude sur une moyenne : ${F(`u = ${FRAC("s","√n")}`)}.`,`Compatibilité : ${FRAC("|x − x_ref|","u")} < 2.`,"Un écart plus petit que la dispersion des essais ne met pas le modèle en défaut.","Arrondir u à 1 ou 2 chiffres significatifs, puis la valeur à la même décimale."]}},
  "ana-structure":{series:[{t:"Chaînes de puissance et d'information",b:null}],fiche:{t:"Chaînes de puissance et d'information",l:["Puissance : Alimenter → Moduler → Convertir → Transmettre → Agir.","Information : Acquérir → Traiter → Communiquer.","Batterie : alimenter · hacheur : moduler · moteur : convertir · réducteur : transmettre.","Capteur : acquérir · microcontrôleur : traiter · module radio, écran : communiquer.","Un ordre vers le hacheur est une information ; l'énergie vient de la batterie."]}},
  "meca-frottement":{series:[
      {t:"Repérer N et T",b:null},{t:"Comparer T/N à f",b:null},{t:"Calculer N, puis la limite",b:null},{t:"Freinage et report de charge",b:null}],
    fiche:{t:"Adhérence et frottement",l:[`${F(V("R")+" = "+V("N")+" + "+V("T"))}, somme de vecteurs : les intensités ne s'additionnent pas ; ${V("T")} opposée au glissement envisagé.`,`Adhérence : ${F("‖T‖ ≤ f·‖N‖")} ; limite ou glissement : ${F("‖T‖ = f·‖N‖")}.`,`${F("f = tan φ")} ; comparer ${FRAC("T","N")} à f revient à comparer α à φ.`,"Méthode : PFS/PFD → N et T, puis T_lim = f·N, puis comparer.",`Pente tenue si ${F("tan α ≤ f")} · freinage limite ${F("|a| = f·g")}.`]}}
};

/* ===== réservoirs de questions ===== */
/* Les questions elles-mêmes sont dans entrainements/bac/*.js, un fichier par groupe de notions, chargé au moment où une série en a besoin :
   la page pèse dix fois moins lourd. RESERVES dit, pour chaque réservoir : son fichier (f), le nombre de générateurs par niveau (n), le tirage
   d'une série s'il n'est pas 4-4-3 (c), les notions réécrites (v2), et la fiche des notions qui ne sont pas dans MODULES.
   Vérifier après une modification : node outils/bac-reserves/verifier.js */
const RESERVES={
  "meca-actions":{"f":"actions-cinematique","n":[14,13,12]},
  "meca-cinematique":{"f":"actions-cinematique","n":[15,7,4],"c":{"1":4,"2":4,"3":4},"v2":true},
  "meca-frottement#1":{"f":"frottement-1","n":[11,10,11]},
  "meca-frottement#2":{"f":"frottement-1","n":[10,10,11]},
  "meca-frottement#3":{"f":"frottement-2","n":[11,11,12]},
  "meca-frottement#4":{"f":"frottement-2","n":[12,11,11]},
  "ana-structure":{"f":"ana-structure","n":[12,13,12]},
  "info-codage":{"f":"info-codage","n":[14,13,15],"titre":"Convertir, décoder, dimensionner","fiche":{"t":"Codage de l'information","l":["Sur n bits : <span class=\"f\">2ⁿ valeurs</span>, de 0 à <span class=\"f\">2ⁿ − 1</span> (non signé). Bits nécessaires : plus petit n tel que 2ⁿ ≥ nombre de valeurs.","1 chiffre hexadécimal = 4 bits : <span class=\"f\">0xB6 = 1011 0110</span> ; <span class=\"f\">0xB6 = 11×16 + 6 = 182</span>. ASCII : 1 caractère = 1 octet.","Complément à deux : de <span class=\"f\">−2ⁿ⁻¹ à 2ⁿ⁻¹ − 1</span> ; bit de poids fort à 1 → négatif, <span class=\"f\">valeur = N − 2ⁿ</span>.","Trame : <span class=\"f\">N = fort × 256 + faible</span>, puis grandeur = N × résolution. Piège : ordre des octets ou signe oublié.","<span class=\"f\">x & m</span> garde les bits de m, <span class=\"f\">x | m</span> les force à 1 ; parité paire : nombre de 1 pair ; <span class=\"f\">t = <span class=\"frac\"><span class=\"nu\">bits</span><span class=\"sr\"> sur </span><span class=\"de\">débit</span></span></span>."]}},
  "ana-ecarts":{"f":"ana-ecarts","n":[12,12,12],"titre":"Attendu, mesuré, simulé","fiche":{"t":"Écarts entre performances attendues, mesurées et simulées","l":["Attendu : cahier des charges (client) · mesuré : système réel ou prototype (essais) · simulé : modèle (simulation).","Écart relatif : <span class=\"f fl\"><span class=\"frac\"><span class=\"nu\">|valeur − référence|</span><span class=\"sr\"> sur </span><span class=\"de\">référence</span></span> × 100</span>, toujours positif ; toujours préciser la référence.","Attendu–mesuré : le système réel satisfait-il le besoin ? Mesuré–simulé : le modèle est-il fidèle ? Attendu–simulé : le modèle prévoit-il le respect du cahier des charges ?","Causes d'écart : hypothèse simplificatrice (frottements, pertes négligés), paramètre mal identifié, dispersion des mesures, conditions d'essai. Remède : enrichir le modèle ou recaler un paramètre.","Écart simulé–mesuré inférieur à la dispersion des essais : « les essais ne mettent pas le modèle en défaut » (jamais « le modèle est exact »). Pour l'exigence, regarder le sens (au moins, au plus)."]}},
  "phy-energie-meca":{"f":"phy-energie-meca","n":[13,13,12],"titre":"Énergie mécanique et travail","fiche":{"t":"Énergie mécanique et travail","l":["<span class=\"f\">Ec = ½·m·v²</span> · <span class=\"f\">Ep = m·g·z</span> (z vers le haut, origine à préciser) · <span class=\"f\">Em = Ec + Ep</span>, en joules.","Travail d'une force constante : <span class=\"f\">W = F·AB·cos α</span> ; poids : <span class=\"f\">W(P) = m·g·(zA − zB)</span> ; frottement constant : <span class=\"f\">W(f) = −f·AB</span>.","Théorème de l'énergie cinétique : <span class=\"f\">Ec(B) − Ec(A) = ΣW(A→B)</span>, toutes les forces comptées, poids compris.","Sans frottement, Em se conserve : chute de h depuis le repos, <span class=\"f\">v = √(2·g·h)</span>. Sinon <span class=\"f fl\">ΔEm = W(forces non conservatives)</span> ; puissance moyenne <span class=\"f\">P = <span class=\"frac\"><span class=\"nu\">W</span><span class=\"sr\"> sur </span><span class=\"de\">Δt</span></span></span>.","Pièges : km/h → m/s, le carré de v, la hauteur h (et non la longueur de la pente), le signe du travail (résistant si la force s'oppose au déplacement)."]}},
  "ana-exigences":{"f":"exigences-python","n":[13,12,12]},
  "info-programmation":{"f":"exigences-python","n":[12,14,12]},
  "phy-mesure":{"f":"phy-mesure","n":[12,12,11]},
  "simu-modele":{"f":"simu-modele","n":[12,12,12]},
  "ener-moteur":{"f":"ener-moteur","n":[15,12,12],"titre":"Modèle, couple, vitesse, choix","fiche":{"t":"Moteurs électriques","l":["Moteur à courant continu : <span class=\"f\">E = k·Ω</span>, <span class=\"f\">C = k·I</span>, <span class=\"f\">U = E + R·I</span> (même k en V·s/rad et en N·m/A ; Ω en rad/s).","Démarrage (Ω = 0) : <span class=\"f\">I_d = <span class=\"frac\"><span class=\"nu\">U</span><span class=\"sr\"> sur </span><span class=\"de\">R</span></span></span> ; à vide (I ≈ 0) : <span class=\"f\">Ω0 ≈ <span class=\"frac\"><span class=\"nu\">U</span><span class=\"sr\"> sur </span><span class=\"de\">k</span></span></span> ; point de fonctionnement : <span class=\"f\">C_moteur = C_charge</span>.","Puissances : <span class=\"f\">Pa = U·I</span>, <span class=\"f\">P_J = R·I²</span>, <span class=\"f\">Pu = C·Ω</span>, <span class=\"f\">η = <span class=\"frac\"><span class=\"nu\">Pu</span><span class=\"sr\"> sur </span><span class=\"de\">Pa</span></span></span> ; la plaque signalétique donne la puissance utile.","Pas à pas : <span class=\"f\">n = <span class=\"frac\"><span class=\"nu\">360°</span><span class=\"sr\"> sur </span><span class=\"de\">θp</span></span></span> pas par tour, <span class=\"f\">N = <span class=\"frac\"><span class=\"nu\">60·f</span><span class=\"sr\"> sur </span><span class=\"de\">n</span></span></span> ; brushless : alimenté par un variateur, <span class=\"f\">N0 ≈ Kv·U</span>.","Génératrice (freinage récupératif) : entraînée, E > U, le courant s'inverse. Pièges : tr/min au lieu de rad/s, oublier R·I, choisir un moteur trop puissant."]}},
  "phy-newton":{"f":"phy-newton","n":[13,6,4],"c":{"1":4,"2":4,"3":4},"v2":true},
  "info-numerisation":{"f":"info-numerisation","n":[12,12,12]},
  "ener-puissance":{"f":"ener-puissance","n":[12,12,12]},
  "meca-rdm":{"f":"rdm-thermique","n":[14,13,12],"titre":"Contraintes, déformations, sécurité","fiche":{"t":"Résistance des matériaux","l":["Contrainte normale (traction, compression) : <span class=\"f\">σ = <span class=\"frac\"><span class=\"nu\">F</span><span class=\"sr\"> sur </span><span class=\"de\">S</span></span></span>, en MPa si F en N et S en mm² (1 MPa = 1 N/mm²) ; section ronde : <span class=\"f\">S = <span class=\"frac\"><span class=\"nu\">π·d²</span><span class=\"sr\"> sur </span><span class=\"de\">4</span></span></span>.","Domaine élastique, loi de Hooke : <span class=\"f\">σ = E·ε</span> avec <span class=\"f\">ε = <span class=\"frac\"><span class=\"nu\">ΔL</span><span class=\"sr\"> sur </span><span class=\"de\">L0</span></span></span> sans unité, d'où l'allongement <span class=\"f\">ΔL = <span class=\"frac\"><span class=\"nu\">F·L0</span><span class=\"sr\"> sur </span><span class=\"de\">E·S</span></span></span>.","Résistance : coefficient de sécurité <span class=\"f\">s = <span class=\"frac\"><span class=\"nu\">Re</span><span class=\"sr\"> sur </span><span class=\"de\">σmax</span></span></span> ; exigence <span class=\"f\">σmax ≤ <span class=\"frac\"><span class=\"nu\">Re</span><span class=\"sr\"> sur </span><span class=\"de\">s</span></span></span> ; dimensionnement <span class=\"f\">S ≥ <span class=\"frac\"><span class=\"nu\">s·F</span><span class=\"sr\"> sur </span><span class=\"de\">Re</span></span></span>.","Flexion : une face tendue, une face comprimée, contrainte nulle sur la <span class=\"f\">fibre neutre</span> ; en simulation, la contrainte équivalente (de Von Mises) se compare à Re et la zone critique est celle de la <span class=\"f\">contrainte maximale</span> (souvent un trou, un angle vif, un encastrement).","Pièges : E donné en GPa à convertir (<span class=\"f\">1 GPa = 1 000 MPa</span>), kN non convertis, rayon pris pour le diamètre, ε en % utilisé tel quel, s inversé (il doit être supérieur à 1), une seule exigence vérifiée sur deux."]}},
  "ener-thermique":{"f":"rdm-thermique","n":[12,12,12],"titre":"Flux, isolation, dissipation","fiche":{"t":"Transferts thermiques (SI)","l":["Flux à travers une paroi, toujours du chaud vers le froid : <span class=\"f\">Φ = <span class=\"frac\"><span class=\"nu\">ΔT</span><span class=\"sr\"> sur </span><span class=\"de\">Rth</span></span></span>, en W ; énergie transférée pendant Δt : <span class=\"f\">E = Φ·Δt</span>.","Conduction : <span class=\"f\">Rth = <span class=\"frac\"><span class=\"nu\">e</span><span class=\"sr\"> sur </span><span class=\"de\">λ·S</span></span></span> (e en m, S en m², λ en W·m⁻¹·K⁻¹ ; le meilleur isolant a la plus petite conductivité λ) ; convection entre une paroi et l'air : <span class=\"f\">Rth = <span class=\"frac\"><span class=\"nu\">1</span><span class=\"sr\"> sur </span><span class=\"de\">h·S</span></span></span>.","Couches traversées par le même flux (en série) : <span class=\"f\">Rth = R1 + R2 + R3</span> ; chaque couche fait chuter la température de <span class=\"f\">ΔTi = Φ·Ri</span>, surtout l'isolant.","Composant sur dissipateur : <span class=\"f fl\">Tj = Ta + P·(Rjb + Rbd + Rda)</span> ≤ Tj max ; local climatisé : <span class=\"f fl\">P_froid = Φ_parois + P_internes</span> ; local chauffé : <span class=\"f fl\">P_chauf = Φ_parois − P_internes</span>.","Pièges : épaisseur en mm non convertie (<span class=\"f\">1 mm = 10<sup>−3</sup> m</span>), sens du flux inversé, résistances en série traitées comme en parallèle, Ta oubliée dans Tj, W confondus avec Wh."]}},
  "ener-rendement":{"f":"ener-rendement","n":[11,12,11],"titre":"Rendements et flux de puissance","fiche":{"t":"Rendement et pertes","l":["<span class=\"f\">η = <span class=\"frac\"><span class=\"nu\">Pu</span><span class=\"sr\"> sur </span><span class=\"de\">Pa</span></span></span> (sans unité, inférieur à 1) ; pertes <span class=\"f\">Pp = Pa − Pu</span>, dissipées en chaleur.","Puissance à fournir en entrée : <span class=\"f\">Pa = <span class=\"frac\"><span class=\"nu\">Pu</span><span class=\"sr\"> sur </span><span class=\"de\">η</span></span></span> (on divise : l'amont fournit aussi les pertes).","Constituants en série : <span class=\"f\">η = η1·η2·η3…</span> ; la puissance de sortie d'un bloc est la puissance d'entrée du suivant.","Sur un cycle ou une journée : <span class=\"f\">η = <span class=\"frac\"><span class=\"nu\">Eu</span><span class=\"sr\"> sur </span><span class=\"de\">Ea</span></span></span> avec <span class=\"f\">E = P·t</span> pour chaque phase ; les consommations à l'arrêt font chuter ce rendement.","Pièges : multiplier par η au lieu de diviser, additionner les rendements, confondre le plus faible rendement et les plus grandes pertes (en W)."]}},
  "meca-statique":{"f":"statique-transmission","n":[12,12,12],"titre":"Isoler, bilan, équilibre","fiche":{"t":"Principe fondamental de la statique","l":["Isoler un solide ou un ensemble, puis faire le bilan des actions extérieures : poids, contacts, liaisons, câbles.","Résultante : <span class=\"f\">ΣFx = 0</span> et <span class=\"f\">ΣFy = 0</span> ; force inclinée de α sur x : <span class=\"f\">Fx = F·cos α</span>, <span class=\"f\">Fy = F·sin α</span>.","Moments en A : <span class=\"f\">ΣM_A = 0</span> avec <span class=\"f\">M = F·d</span> (d : distance de A à la droite d'action). Choisir A sur les inconnues.","2 forces : même droite d'action, sens opposés. 3 forces non parallèles : droites d'action concourantes.","Pièges : oublier le poids, prendre OA au lieu du bras de levier ; un appui ne fait que pousser (action négative : basculement)."]}},
  "meca-transmission":{"f":"statique-transmission","n":[7,6,4],"c":{"1":4,"2":4,"3":4},"v2":true,"titre":"Rapports, vitesses et couples","fiche":{"t":"Transmetteurs de puissance","l":["<span class=\"f\">r = <span class=\"frac\"><span class=\"nu\">Ns</span><span class=\"sr\"> sur </span><span class=\"de\">Ne</span></span></span> : réducteur si r < 1, multiplicateur si r > 1 ; les angles parcourus sont dans le même rapport.","Engrenages : <span class=\"f\">r = <span class=\"frac\"><span class=\"nu\">Z1·Z3</span><span class=\"sr\"> sur </span><span class=\"de\">Z2·Z4</span></span></span> (roues menantes en haut, menées en bas) ; chaque contact extérieur inverse le sens.","Poulies, chaîne : <span class=\"f\">r = <span class=\"frac\"><span class=\"nu\">d1</span><span class=\"sr\"> sur </span><span class=\"de\">d2</span></span> = <span class=\"frac\"><span class=\"nu\">Z1</span><span class=\"sr\"> sur </span><span class=\"de\">Z2</span></span></span>, même sens. Roue et vis sans fin : <span class=\"f\">r = <span class=\"frac\"><span class=\"nu\">Zvis</span><span class=\"sr\"> sur </span><span class=\"de\">Zroue</span></span></span>, souvent irréversible.","Pignon-crémaillère : <span class=\"f\">v = R·ω</span> ; vis-écrou : <span class=\"f\">v = p·N</span> (p : pas, N en tr/s).","<span class=\"f\">Cs = <span class=\"frac\"><span class=\"nu\">η·Ce</span><span class=\"sr\"> sur </span><span class=\"de\">r</span></span></span> car <span class=\"f\">Ps = η·Pe</span>. Pièges : diviser par η pour le couple moteur, tr/min en rad/s, R = <span class=\"frac\"><span class=\"nu\">D</span><span class=\"sr\"> sur </span><span class=\"de\">2</span></span>."]}},
  "ener-stockage":{"f":"ener-stockage","n":[13,12,12],"titre":"Capacité, énergie, autonomie","fiche":{"t":"Stockage de l'énergie","l":["<span class=\"f\">E = U·Q</span> : V × Ah = Wh ; <span class=\"f\">1 Wh = 3 600 J</span> ; <span class=\"f\">Q = I·t</span> (1 000 mAh = 1 Ah).","Pack nSpP : en série <span class=\"f\">U = n·U_cell</span> (Q inchangée) ; en parallèle <span class=\"f\">Q = p·Q_cell</span> (U inchangée) ; <span class=\"f\">E = n·p·E_cell</span>.","Profondeur de décharge p : <span class=\"f\">E_u = p·E</span> ; autonomie <span class=\"f\">t = <span class=\"frac\"><span class=\"nu\">E_u</span><span class=\"sr\"> sur </span><span class=\"de\">P</span></span></span> ou <span class=\"f\">t = <span class=\"frac\"><span class=\"nu\">Q_u</span><span class=\"sr\"> sur </span><span class=\"de\">I</span></span></span> ; régime xC : <span class=\"f\">I = x·Q</span> (1C : vidée en 1 h).","Masse <span class=\"f\">m = <span class=\"frac\"><span class=\"nu\">E</span><span class=\"sr\"> sur </span><span class=\"de\">e_m</span></span></span> ; supercondensateur <span class=\"f\">E = ½·C·U²</span> ; stockage gravitaire <span class=\"f\">E = m·g·h</span> ; recharge <span class=\"f\">E_réseau = <span class=\"frac\"><span class=\"nu\">E</span><span class=\"sr\"> sur </span><span class=\"de\">η</span></span></span>.","Pièges : mAh non convertis, capacités ajoutées en série, profondeur de décharge oubliée, Wh confondus avec J, multiplier par η au lieu de diviser."]}},
  "phy-thermo":{"f":"phy-thermo","n":[12,12,12],"titre":"Transferts thermiques et bilans","fiche":{"t":"Thermodynamique","l":["Premier principe, système incompressible au repos : <span class=\"f\">ΔU = W + Q</span> ; W et Q sont comptés positivement quand le système les reçoit.","Échauffement : <span class=\"f\">Q = m·c·ΔT</span> ; changement d'état à température constante : <span class=\"f\">Q = m·L</span> ; énergie d'un appareil : <span class=\"f\">E = P·Δt</span>.","Transfert spontané du chaud vers le froid (conduction, convection, rayonnement) : <span class=\"f\">Φ = <span class=\"frac\"><span class=\"nu\">θ1 − θ2</span><span class=\"sr\"> sur </span><span class=\"de\">R_th</span></span></span>, en W.","Paroi plane : <span class=\"f\">R_th = <span class=\"frac\"><span class=\"nu\">e</span><span class=\"sr\"> sur </span><span class=\"de\">λ·S</span></span></span> en K/W ; parois en série : <span class=\"f\">R_th = R1 + R2 + …</span> ; convection : <span class=\"f\">R = <span class=\"frac\"><span class=\"nu\">1</span><span class=\"sr\"> sur </span><span class=\"de\">h·S</span></span></span>.","Pièges : ΔT a la même valeur en K et en °C, e en m, S en m², 1 L d'eau ↔ 1 kg, 1 kWh = 3,6·10⁶ J, un flux (W) n'est pas une énergie (J)."]}},
  "phy-ondes":{"f":"ondes-transmission","n":[13,16,14],"titre":"Ondes, son, interférences","fiche":{"t":"Ondes, son et interférences","l":["Onde progressive : énergie transportée sans matière ; <span class=\"f\">v = <span class=\"frac\"><span class=\"nu\">d</span><span class=\"sr\"> sur </span><span class=\"de\">Δt</span></span></span> ; <span class=\"f\">λ = v·T = <span class=\"frac\"><span class=\"nu\">v</span><span class=\"sr\"> sur </span><span class=\"de\">f</span></span></span> ; écho (aller et retour) : <span class=\"f\">d = <span class=\"frac\"><span class=\"nu\">v·Δt</span><span class=\"sr\"> sur </span><span class=\"de\">2</span></span></span>.","Son audible de 20 Hz à 20 kHz (ultrasons au-delà) ; niveau sonore <span class=\"f\">L = 10·log(<span class=\"frac\"><span class=\"nu\">I</span><span class=\"sr\"> sur </span><span class=\"de\">I₀</span></span>)</span>, I₀ = 10<sup>−12</sup> W/m² ; plusieurs sources : <span class=\"f\">I = I₁ + I₂</span>.","Source ponctuelle : <span class=\"f\">I = <span class=\"frac\"><span class=\"nu\">P</span><span class=\"sr\"> sur </span><span class=\"de\">4π·r²</span></span></span> (distance doublée : −6 dB) ; Doppler, source qui se rapproche : <span class=\"f\">f_R > f_E</span> et <span class=\"f\">|Δf| ≈ <span class=\"frac\"><span class=\"nu\">f_E·v_S</span><span class=\"sr\"> sur </span><span class=\"de\">v</span></span></span>.","Diffraction : <span class=\"f\">θ ≈ <span class=\"frac\"><span class=\"nu\">λ</span><span class=\"sr\"> sur </span><span class=\"de\">a</span></span></span> ; interférences constructives si <span class=\"f\">δ = k·λ</span>, destructives si δ = (k + ½)·λ ; interfrange <span class=\"f\">i = <span class=\"frac\"><span class=\"nu\">λ·D</span><span class=\"sr\"> sur </span><span class=\"de\">b</span></span></span>.","Pièges : additionner des dB (deux sources identiques : +3 dB seulement), oublier l'aller-retour de l'écho, λ et a dans des unités différentes, f en kHz au lieu de Hz."]}},
  "info-transmission":{"f":"ondes-transmission","n":[13,12,13],"titre":"Trames, protocoles, réseaux","fiche":{"t":"Transmettre l'information","l":["Liaison série asynchrone : repos à 1, start à 0, données (poids faible en premier), parité, stop à 1 ; durée d'un bit <span class=\"f\">T_b = <span class=\"frac\"><span class=\"nu\">1</span><span class=\"sr\"> sur </span><span class=\"de\">D</span></span></span> ; durée d'une trame <span class=\"f\">t = <span class=\"frac\"><span class=\"nu\">N_bits</span><span class=\"sr\"> sur </span><span class=\"de\">D</span></span></span>.","Efficacité : <span class=\"f fl\">η = <span class=\"frac\"><span class=\"nu\">bits utiles</span><span class=\"sr\"> sur </span><span class=\"de\">bits transmis</span></span></span> (8N1 : 80 %) ; transfert d'un fichier : <span class=\"f fl\">t = latence + <span class=\"frac\"><span class=\"nu\">8 × taille</span><span class=\"sr\"> sur </span><span class=\"de\">D</span></span></span>.","Trame d'un protocole : adresse, données, contrôle (parité, somme de contrôle). Bus I2C : un maître, SDA et SCL, adresses sur 7 bits, soit <span class=\"f\">2⁷ = 128</span> adresses ; <span class=\"f\">9 bits par octet</span> avec l'acquittement.","IPv4 : <span class=\"f fl\">réseau = adresse IP ET masque</span> ; <span class=\"f\">hôtes = 2ⁿ − 2</span> (n bits à 0 dans le masque) ; même adresse de réseau : échange direct, sinon passage par la passerelle (routeur).","Pièges : octets et bits (× 8), 1 kbit/s = 1 000 bit/s, oublier start et stop, attribuer l'adresse du réseau ou de diffusion, oublier la latence ; choisir le support selon la portée, le débit et la consommation."]}},
  "meca-dynamique":{"f":"dynamique-gravitation","n":[12,12,12],"titre":"PFD en translation et rotation","fiche":{"t":"Principe fondamental de la dynamique","l":["Translation : <span class=\"f\">ΣF = m·a</span> sur l'axe du mouvement ; en montée : <span class=\"f\">F = m·a + m·g·sin α + F_r</span>.","Profil en trapèze : <span class=\"f\">a = <span class=\"frac\"><span class=\"nu\">Δv</span><span class=\"sr\"> sur </span><span class=\"de\">Δt</span></span></span> sur chaque phase, distance = aire sous v(t) ; arrêt depuis v : <span class=\"f\">d = <span class=\"frac\"><span class=\"nu\">v²</span><span class=\"sr\"> sur </span><span class=\"de\">2·|a|</span></span></span>.","Rotation autour d'un axe fixe : <span class=\"f\">C_m − C_r = J·α</span>, avec <span class=\"f\">α = <span class=\"frac\"><span class=\"nu\">Δω</span><span class=\"sr\"> sur </span><span class=\"de\">Δt</span></span></span> et ω en rad/s.","Réducteur de rapport r = <span class=\"frac\"><span class=\"nu\">ω_s</span><span class=\"sr\"> sur </span><span class=\"de\">ω_e</span></span> (r &lt; 1) et de rendement η : <span class=\"f\">P_s = η·P_e</span>, d'où <span class=\"f\">C_s = <span class=\"frac\"><span class=\"nu\">η·C_e</span><span class=\"sr\"> sur </span><span class=\"de\">r</span></span></span> ; puissance <span class=\"f\">P = C·ω</span>, maximale en fin de démarrage.","Pièges : tr/min → rad/s (× <span class=\"frac\"><span class=\"nu\">2π</span><span class=\"sr\"> sur </span><span class=\"de\">60</span></span>), km/h → m/s, pente de p % : tan α = <span class=\"frac\"><span class=\"nu\">p</span><span class=\"sr\"> sur </span><span class=\"de\">100</span></span> (et non α = p°), rayon (pas diamètre) en m, oublier m·g·sin α ou C_r, multiplier par η au lieu de diviser pour le couple moteur."]}},
  "phy-gravitation":{"f":"dynamique-gravitation","n":[12,12,12],"titre":"Gravitation, orbites et satellites","fiche":{"t":"Gravitation et satellites","l":["Loi de gravitation universelle : <span class=\"f\">F = <span class=\"frac\"><span class=\"nu\">G·m·M</span><span class=\"sr\"> sur </span><span class=\"de\">d²</span></span></span>, attractive, d entre les centres, en m.","Champ de gravitation à l'altitude h : <span class=\"f\">g(h) = <span class=\"frac\"><span class=\"nu\">G·M</span><span class=\"sr\"> sur </span><span class=\"de\">(R + h)²</span></span></span> ; poids <span class=\"f\">P = m·g</span>, la masse ne change pas.","Orbite circulaire de rayon r = R + h : mouvement uniforme, <span class=\"f\">v = √(<span class=\"frac\"><span class=\"nu\">G·M</span><span class=\"sr\"> sur </span><span class=\"de\">r</span></span>)</span>, accélération <span class=\"f\">a = <span class=\"frac\"><span class=\"nu\">v²</span><span class=\"sr\"> sur </span><span class=\"de\">r</span></span></span> vers le centre.","Période <span class=\"f\">T = <span class=\"frac\"><span class=\"nu\">2π·r</span><span class=\"sr\"> sur </span><span class=\"de\">v</span></span></span> ; 3e loi de Kepler <span class=\"f\"><span class=\"frac\"><span class=\"nu\">T²</span><span class=\"sr\"> sur </span><span class=\"de\">r³</span></span> = <span class=\"frac\"><span class=\"nu\">4π²</span><span class=\"sr\"> sur </span><span class=\"de\">G·M</span></span></span>, la même pour tous les satellites d'un astre.","Pièges : r = R + h (et non h), km → m, T en s, racine carrée oubliée, géostationnaire : T = 23 h 56 min, plan équatorial, h ≈ 36 000 km ; la masse du satellite n'intervient pas."]}},
  "auto-schema-bloc":{"f":"automatique","n":[13,13,12],"titre":"Schéma-bloc, fonction de transfert","fiche":{"t":"Schéma-bloc et fonction de transfert","l":["Boucle fermée : consigne → <span class=\"f\">comparateur</span> → écart → correcteur → préactionneur → actionneur → sortie, mesurée par le <span class=\"f\">capteur</span> (chaîne de retour).","Comparateur : <span class=\"f\">ε = consigne − mesure</span>, deux tensions ; l'adaptateur de consigne a <span class=\"f fl\">le même gain que le capteur</span>.","Blocs en série : <span class=\"f\">K = K1·K2·K3</span> ; unité d'un gain : <span class=\"f fl\"><span class=\"frac\"><span class=\"nu\">unité de sortie</span><span class=\"sr\"> sur </span><span class=\"de\">unité d'entrée</span></span></span>, par exemple (rad/s)/V.","Boucle fermée en régime permanent : <span class=\"f\">S = <span class=\"frac\"><span class=\"nu\">H</span><span class=\"sr\"> sur </span><span class=\"de\">1 + H·Kc</span></span>·E</span> ; premier ordre <span class=\"f\">H(p) = <span class=\"frac\"><span class=\"nu\">K</span><span class=\"sr\"> sur </span><span class=\"de\">1 + τ·p</span></span></span> : <span class=\"f\">s∞ = K·E0</span>.","Pièges : τ se lit à <span class=\"f\">63 %</span> de s∞ (ou avec la tangente à l'origine), pas à 95 % (c'est 3τ) ; ne jamais additionner des gains en série."]}},
  "auto-performances":{"f":"automatique","n":[12,12,12],"titre":"Précision, rapidité, stabilité","fiche":{"t":"Performances d'un système asservi","l":["Précision : erreur statique <span class=\"f\">εs = consigne − s∞</span> ; en % de la consigne : <span class=\"f fl\">εs = <span class=\"frac\"><span class=\"nu\">|consigne − s∞|</span><span class=\"sr\"> sur </span><span class=\"de\">consigne</span></span> × 100</span>.","Rapidité : <span class=\"f\">temps de réponse à 5 %</span>, instant à partir duquel la sortie reste dans la bande <span class=\"f\">[0,95·s∞ ; 1,05·s∞]</span> ; premier ordre : <span class=\"f\">t5% ≈ 3τ</span>.","Dépassement relatif du premier pic : <span class=\"f fl\">D = <span class=\"frac\"><span class=\"nu\">s max − s∞</span><span class=\"sr\"> sur </span><span class=\"de\">s∞</span></span> × 100</span> ; il mesure l'amortissement.","Stabilité : pour une consigne constante, la sortie <span class=\"f fl\">converge vers une valeur finale</span> ; des oscillations <span class=\"f\">amorties</span> n'empêchent pas la stabilité.","Pièges : t5% n'est pas <span class=\"f fl\">la première entrée dans la bande</span> ; D se rapporte à <span class=\"f\">s∞</span>, εs à <span class=\"f\">la consigne</span> ; système instable : ni εs, ni t5%."]}},
  "auto-correcteur":{"f":"automatique","n":[12,12,12],"titre":"Correcteurs P, PI, PID","fiche":{"t":"Correcteurs P, PI, PID","l":["Le correcteur reçoit <span class=\"f\">l'écart ε</span> et élabore la commande ; P : <span class=\"f\">u = Kp·ε</span> ; PI : <span class=\"f\">u = Kp·ε + Ki·Σε</span> (Σε : somme des écarts).","Augmenter Kp : <span class=\"f\">plus rapide</span> et <span class=\"f fl\">erreur statique plus faible</span>, mais <span class=\"f\">plus de dépassement</span>, jusqu'à l'instabilité.","Action intégrale : <span class=\"f\">erreur statique nulle</span> pour une consigne constante ; action dérivée : <span class=\"f\">meilleur amortissement</span>.","Premier ordre K, τ et correcteur P, retour unitaire : <span class=\"f\">K<sub>BF</sub> = <span class=\"frac\"><span class=\"nu\">K·Kp</span><span class=\"sr\"> sur </span><span class=\"de\">1 + K·Kp</span></span></span> ; <span class=\"f\">εs = <span class=\"frac\"><span class=\"nu\">1</span><span class=\"sr\"> sur </span><span class=\"de\">1 + K·Kp</span></span></span> ; <span class=\"f\">τ<sub>BF</sub> = <span class=\"frac\"><span class=\"nu\">τ</span><span class=\"sr\"> sur </span><span class=\"de\">1 + K·Kp</span></span></span>.","Pièges : doubler Kp <span class=\"f\">ne divise pas εs par 2</span> ; commande limitée par l'alimentation : <span class=\"f\">saturation</span>, le modèle linéaire ne s'applique plus ; un gain trop grand rend la boucle instable."]}},
  "meca-liaisons":{"f":"liaisons-fluides","n":[12,12,12],"titre":"Liaisons et schéma cinématique","fiche":{"t":"Liaisons mécaniques","l":["Mobilités : T (translation), R (rotation). Pivot : <span class=\"f\">1 R (1 ddl)</span> ; glissière : <span class=\"f\">1 T (1 ddl)</span> ; pivot glissant : <span class=\"f\">1 T + 1 R (2 ddl)</span> ; encastrement : 0 ddl.","Rotule : <span class=\"f\">3 R (3 ddl)</span> ; appui plan : <span class=\"f\">2 T + 1 R (3 ddl)</span> ; linéaire annulaire et linéaire rectiligne : 4 ddl ; ponctuelle : <span class=\"f\">5 ddl</span>.","Arbre long dans un alésage : <span class=\"f\">pivot glissant</span> ; sphère dans un cylindre : <span class=\"f\">linéaire annulaire</span> ; cylindre posé sur un plan : <span class=\"f\">linéaire rectiligne</span>.","Classe d'équivalence : <span class=\"f fl\">pièces sans mouvement relatif</span> (pièces déformables exclues) ; graphe : une ellipse par classe, un trait par liaison ; vis-écrou : <span class=\"f\">v = p·N</span>, N en tr/s.","Pièges : sans arrêts axiaux, ce n'est pas une pivot ; vis-écrou : <span class=\"f\">hélicoïdale, 1 seul ddl</span> ; liaisons en parallèle : <span class=\"f fl\">seuls les mouvements communs restent</span>."]}},
  "meca-fluides":{"f":"liaisons-fluides","n":[14,13,13],"titre":"Pression, vérins, traînée, portance","fiche":{"t":"Fluides : pression, vérins, traînée, portance","l":["Pression : <span class=\"f\">p = <span class=\"frac\"><span class=\"nu\">F</span><span class=\"sr\"> sur </span><span class=\"de\">S</span></span></span> en pascals (1 Pa = 1 N/m²) ; <span class=\"f\">1 bar = 10<sup>5</sup> Pa</span> et 1 MPa = 10 bar ; sous une hauteur h de liquide : <span class=\"f\">p = ρ·g·h</span>.","Vérin, poussée (chambre côté fond) : <span class=\"f\">F = p·<span class=\"frac\"><span class=\"nu\">π·D²</span><span class=\"sr\"> sur </span><span class=\"de\">4</span></span></span> ; traction (chambre côté tige), section annulaire : <span class=\"f\">S = <span class=\"frac\"><span class=\"nu\">π·(D² − d²)</span><span class=\"sr\"> sur </span><span class=\"de\">4</span></span></span>.","Débit : <span class=\"f\">Q = S·v</span> (m³/s, m², m/s) ; vitesse de la tige : <span class=\"f\">v = <span class=\"frac\"><span class=\"nu\">Q</span><span class=\"sr\"> sur </span><span class=\"de\">S</span></span></span> ; conversion : <span class=\"f\">1 L/min = <span class=\"frac\"><span class=\"nu\">10<sup>−3</sup> m³</span><span class=\"sr\"> sur </span><span class=\"de\">60 s</span></span></span>.","Traînée : <span class=\"f\">Fx = ½·ρ·S·Cx·v²</span> ; portance : <span class=\"f\">Fz = ½·ρ·S·Cz·v²</span> (Cx et Cz sans unité) ; puissance pour vaincre la traînée : <span class=\"f\">P = Fx·v</span>.","Pièges : D en mètres (<span class=\"f\">1 mm² = 10<sup>−6</sup> m²</span>), bar en Pa, v en m/s ; côté tige, retirer la section de la tige ; vitesse doublée : <span class=\"f\">traînée × 4, puissance × 8</span>."]}},
  "phy-fluides":{"f":"liaisons-fluides","n":[13,13,12],"titre":"Archimède, statique, Bernoulli","fiche":{"t":"Fluides : Archimède, statique, débit, Bernoulli","l":["Poussée d'Archimède, verticale vers le haut, appliquée au centre de carène : <span class=\"f\">Π = ρ<sub>fluide</sub>·V<sub>imm</sub>·g</span> ; objet qui flotte à l'équilibre : <span class=\"f\">Π = P = m·g</span>.","Fluide au repos : <span class=\"f\">pB − pA = ρ·g·(zA − zB)</span> (z vers le haut) ; à la profondeur h sous la surface libre : <span class=\"f\">p = p0 + ρ·g·h</span>.","Fluide incompressible : <span class=\"f\">Q = S1·v1 = S2·v2</span> ; si la section est divisée par 2 : <span class=\"f\">vitesse multipliée par 2</span>.","Bernoulli (écoulement parfait, incompressible, permanent) : <span class=\"f\">p + ½·ρ·v² + ρ·g·z = cte</span> ; vidange d'un réservoir : <span class=\"f\">v = √(2·g·h)</span>.","Pièges : <span class=\"f\">V<sub>imm</sub> ≠ V<sub>total</sub></span> pour un objet qui flotte ; eau de mer : 1 025 kg/m³ ; 1 cm² = 10<sup>−4</sup> m² ; Venturi : <span class=\"f fl\">section ↓, vitesse ↑, pression ↓</span>."]}},
  "ener-circuits":{"f":"circuits-convertisseurs","n":[13,13,13],"titre":"Mailles, nœuds, pont diviseur","fiche":{"t":"Circuits électriques","l":["Loi d'Ohm, convention récepteur : <span class=\"f\">U = R·I</span> ; nœud : <span class=\"f\">ΣI_entrants = ΣI_sortants</span> ; maille à un générateur : <span class=\"f\">E = U1 + U2 + U3</span>.","Série (même courant) : <span class=\"f\">R_éq = R1 + R2</span> ; parallèle (même tension) : <span class=\"f\">R_éq = <span class=\"frac\"><span class=\"nu\">R1·R2</span><span class=\"sr\"> sur </span><span class=\"de\">R1 + R2</span></span></span>, plus petite que chaque résistance.","Pont diviseur à vide : <span class=\"f\">U2 = E·<span class=\"frac\"><span class=\"nu\">R2</span><span class=\"sr\"> sur </span><span class=\"de\">R1 + R2</span></span></span> ; avec une CTN ou une photorésistance, U2 suit la grandeur mesurée, puis le CAN la numérise.","LED : <span class=\"f\">R = <span class=\"frac\"><span class=\"nu\">E − U_LED</span><span class=\"sr\"> sur </span><span class=\"de\">I</span></span></span>, puis la valeur E12 juste au-dessus ; puissance dissipée <span class=\"f\">P = R·I²</span>, à comparer à la puissance admissible.","Pièges : mA et kΩ non convertis, résistances en parallèle additionnées, tension de seuil de la LED oubliée, pont diviseur chargé par l'entrée qu'il alimente."]}},
  "ener-convertisseur":{"f":"circuits-convertisseurs","n":[12,13,12],"titre":"Hacheur, MLI et onduleur","fiche":{"t":"Convertisseurs : moduler l'énergie","l":["Hacheur série : <span class=\"f\">⟨u⟩ = α·U</span> avec <span class=\"f\">α = <span class=\"frac\"><span class=\"nu\">t_on</span><span class=\"sr\"> sur </span><span class=\"de\">T</span></span></span>, entre 0 et 1 ; fréquence de découpage <span class=\"f\">f = <span class=\"frac\"><span class=\"nu\">1</span><span class=\"sr\"> sur </span><span class=\"de\">T</span></span></span>.","MLI sur 8 bits : analogWrite(broche, n) avec n de 0 à 255, donc <span class=\"f\">α = <span class=\"frac\"><span class=\"nu\">n</span><span class=\"sr\"> sur </span><span class=\"de\">255</span></span></span> ; la période ne change pas, seule la largeur des impulsions varie.","Moteur à courant continu, R·I négligée : <span class=\"f\">E = k·Ω ≈ α·U</span>, donc <span class=\"f\">N = α·N_max</span> ; pont en H : une diagonale fermée, l'autre diagonale inverse le sens.","Onduleur : continu → alternatif ; redresseur : alternatif → continu ; hacheur : continu → continu ; rendement <span class=\"f\">η = <span class=\"frac\"><span class=\"nu\">P_s</span><span class=\"sr\"> sur </span><span class=\"de\">P_e</span></span></span>, élevé car les transistors commutent.","Pièges : α en % au lieu du décimal, 255 et non 256 ou 1 023, T en secondes, deux interrupteurs d'un même bras fermés (court-circuit), puissance d'une résistance α·<span class=\"frac\"><span class=\"nu\">U²</span><span class=\"sr\"> sur </span><span class=\"de\">R</span></span> et non <span class=\"frac\"><span class=\"nu\">⟨u⟩²</span><span class=\"sr\"> sur </span><span class=\"de\">R</span></span>."]}},
  "phy-electricite":{"f":"circuits-convertisseurs","n":[12,12,12],"titre":"Condensateur, circuit RC, champ","fiche":{"t":"Condensateur, circuit RC, champ électrique","l":["Condensateur : charge <span class=\"f\">q = C·u</span> (C en farads) ; courant <span class=\"f\">i = C·<span class=\"frac\"><span class=\"nu\">du</span><span class=\"sr\"> sur </span><span class=\"de\">dt</span></span></span>, nul une fois chargé ; énergie stockée <span class=\"f\">W = ½·C·u²</span>.","Circuit RC : constante de temps <span class=\"f\">τ = R·C</span> (en s) ; charge sous E : <span class=\"f\">u_C = E·(1 − e<sup>−<span class=\"frac\"><span class=\"nu\">t</span><span class=\"sr\"> sur </span><span class=\"de\">τ</span></span></sup>)</span> ; décharge : <span class=\"f\">u_C = E·e<sup>−<span class=\"frac\"><span class=\"nu\">t</span><span class=\"sr\"> sur </span><span class=\"de\">τ</span></span></sup></span>.","Lecture de τ : en charge, <span class=\"f\">u_C(τ) = 0,63·E</span> ; en décharge, <span class=\"f\">u_C(τ) = 0,37·E</span> ; ou tangente à l'origine. Charge terminée à <span class=\"f\">t = 5τ</span>.","Condensateur plan : <span class=\"f\">C = <span class=\"frac\"><span class=\"nu\">ε·S</span><span class=\"sr\"> sur </span><span class=\"de\">e</span></span></span> (capteurs capacitifs) ; champ uniforme entre les plaques <span class=\"f\">E = <span class=\"frac\"><span class=\"nu\">U</span><span class=\"sr\"> sur </span><span class=\"de\">d</span></span></span>, dirigé vers la plaque − ; force <span class=\"f\">F = |q|·E</span>.","Pièges : µF et kΩ non convertis (τ en s), 63 % en charge mais 37 % en décharge, tension non élevée au carré dans l'énergie, d en mètres pour le champ, force opposée au champ pour une charge négative."]}},
  "ana-comportement":{"f":"comportement-logique-optique","n":[13,12,12],"titre":"États, transitions, séquences","fiche":{"t":"Diagrammes d'états et de séquence","l":["Diagramme d'états : un seul état actif à la fois ; une transition <span class=\"f\">événement [garde] / effet</span> n'est franchie que si l'événement survient et que la garde est vraie.","<span class=\"f\">after(durée)</span> : temporisation comptée depuis l'entrée dans l'état source ; <span class=\"f\">when(condition)</span> : franchie dès que la condition devient vraie.","Dans un état : entry à l'entrée, do tant qu'il est actif, exit à la sortie ; lors d'une transition, l'ordre est <span class=\"f\">exit → effet → entry</span>.","Diagramme de séquence : lignes de vie, messages lus de haut en bas ; <span class=\"f\">loop [n]</span> répète le bloc, <span class=\"f\">alt [condition]</span> choisit une branche ; en Python : boucle for ou while, if / elif.","Pièges : un événement non prévu dans l'état actif est ignoré ; garde fausse = événement perdu ; after repart de zéro à chaque entrée, même par une transition réflexive ; deux if successifs peuvent franchir deux transitions pour un seul événement."]}},
  "info-logique":{"f":"comportement-logique-optique","n":[12,13,12],"titre":"Portes, tables et équations","fiche":{"t":"Logique booléenne","l":["<span class=\"f\">a·b</span> (ET, symbole &amp;) vaut 1 si a = b = 1 ; <span class=\"f\">a + b</span> (OU, symbole ≥1) vaut 1 si au moins une entrée vaut 1 ; <span class=\"f\">a ⊕ b</span> (OU exclusif, =1) vaut 1 si elles diffèrent.","NON : <span class=\"f\"><span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span></span> ; NON-ET : <span class=\"f\"><span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a·b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span></span> ; NON-OU : <span class=\"f\"><span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a + b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span></span> ; sur un logigramme, un rond en sortie de porte inverse le signal.","De Morgan : <span class=\"f\"><span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a·b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span> = <span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span> + <span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span></span> et <span class=\"f\"><span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a + b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span> = <span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span>·<span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span></span> ; absorption : <span class=\"f\">a + a·b = a</span>.","Octet x, masque m : <span class=\"f\">x &amp; m</span> garde les bits de x en face des 1 de m (les autres passent à 0), <span class=\"f\">x | m</span> force ces bits à 1, <span class=\"f\">x ^ m</span> les inverse.","Pièges : n variables donnent 2<sup>n</sup> lignes ; le OU vaut aussi 1 quand les deux entrées valent 1 ; <span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a·b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span> n'est pas <span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>a<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span>·<span style=\"display:inline-block;border-top:1.3px solid currentColor;padding-top:1px;line-height:1.05\"><span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">non(</span>b<span style=\"position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap\">)</span></span> ; en Python, and passe avant or : mets des parenthèses."]}},
  "phy-optique":{"f":"comportement-logique-optique","n":[12,12,12],"titre":"Photons, spectre, photoélectricité","fiche":{"t":"Optique : le photon","l":["Photon de fréquence f : <span class=\"f\">E = h·f = <span class=\"frac\"><span class=\"nu\">h·c</span><span class=\"sr\"> sur </span><span class=\"de\">λ</span></span></span>, λ en mètres ; conversion <span class=\"f\">1 eV = 1,60 × 10<sup>−19</sup> J</span> ; photons émis par seconde : <span class=\"f\">N = <span class=\"frac\"><span class=\"nu\">P</span><span class=\"sr\"> sur </span><span class=\"de\">E</span></span></span>.","Spectre : ultraviolet pour <span class=\"f\">λ &lt; 400 nm</span>, visible de 400 à 800 nm, infrarouge pour <span class=\"f\">λ > 800 nm</span> ; plus λ est courte, plus le photon est énergétique.","Effet photoélectrique : un photon extrait un électron si <span class=\"f\">E ≥ W₀</span> (travail d'extraction), avec <span class=\"f\">E_c,max = E − W₀</span> ; fréquence seuil <span class=\"f\">f₀ = <span class=\"frac\"><span class=\"nu\">W₀</span><span class=\"sr\"> sur </span><span class=\"de\">h</span></span></span>.","Semi-conducteur de gap E_g : photon absorbé si <span class=\"f\">E ≥ E_g</span> ; une LED émet vers <span class=\"f\">λ ≈ <span class=\"frac\"><span class=\"nu\">h·c</span><span class=\"sr\"> sur </span><span class=\"de\">E_g</span></span></span> ; rendement d'une cellule : <span class=\"f\">η = <span class=\"frac\"><span class=\"nu\">P_élec</span><span class=\"sr\"> sur </span><span class=\"de\">G·S</span></span></span>.","Pièges : λ en nm non convertie (1 nm = 10<sup>−9</sup> m) ; J et eV confondus ; plus de puissance donne plus de photons, pas des photons plus énergétiques ; dans une cellule, l'excédent E − E_g est perdu en chaleur."]}},
  "ener-sources":{"f":"sources-conception-env","n":[13,13,12],"titre":"Photovoltaïque, éolien, hydrogène","fiche":{"t":"Photovoltaïque, éolien, hydrogène","l":["Panneau : <span class=\"f\">P = η·G·S</span> (G : irradiance en W/m²) ; puissance crête, en Wc, sous 1 000 W/m² : <span class=\"f\">P_c = η·S × 1 000 W/m²</span>.","Énergie par jour : <span class=\"f\">E = P_c·h</span> (h : heures équivalentes à 1 000 W/m²) ; nombre de panneaux <span class=\"f\">n = <span class=\"frac\"><span class=\"nu\">E_besoin</span><span class=\"sr\"> sur </span><span class=\"de\">E_panneau</span></span></span>, onduleur compris, arrondi à l'entier supérieur.","Éolienne : <span class=\"f\">P = ½·ρ·S·v³·C_p</span>, S = π·R² ; limite de Betz <span class=\"f\">C_p ≤ <span class=\"frac\"><span class=\"nu\">16</span><span class=\"sr\"> sur </span><span class=\"de\">27</span></span> ≈ 0,59</span> ; facteur de charge <span class=\"f\">f_c = <span class=\"frac\"><span class=\"nu\">E</span><span class=\"sr\"> sur </span><span class=\"de\">P_n × 8 760 h</span></span></span>.","Hydrogène : électrolyseur (électrique → chimique), pile à combustible (chimique → électrique) ; <span class=\"f\">E = m·PCI</span> ; chaîne <span class=\"f\">η = η1·η2·η3</span>, environ 0,3.","Pièges : le rayon et non le diamètre, v au cube (vent × 2 : puissance × 8), des Wc ne sont pas une énergie, arrondir le nombre de panneaux vers le haut, diviser par η pour l'énergie à fournir en entrée."]}},
  "innov-conception":{"f":"sources-conception-env","n":[14,12,12],"titre":"Concevoir, innover, choisir","fiche":{"t":"Innovation et conception","l":["Démarche : besoin → cahier des charges → recherche de solutions → <span class=\"f\">prototype</span> → essais de validation ; si une exigence n'est pas satisfaite, <span class=\"f\">on reboucle</span> sur les solutions.","Cahier des charges : pour chaque fonction, <span class=\"f fl\">critère, niveau, flexibilité</span> ; <span class=\"f\">F0 : niveau impératif</span>, F3 : très négociable.","Matrice de décision : <span class=\"f\">score = Σ poids × note</span> ; une solution qui ne respecte pas un <span class=\"f\">critère éliminatoire</span> est écartée, quel que soit son score.","Innovation <span class=\"f\">incrémentale</span> (on améliore l'existant) ou <span class=\"f\">de rupture</span> (nouveau principe) ; prototype imprimé : <span class=\"f\">m = ρ·V</span>, durée <span class=\"frac\"><span class=\"nu\">V</span><span class=\"sr\"> sur </span><span class=\"de\">débit</span></span>.","Pièges : additionner les notes sans les poids, oublier le critère éliminatoire, diviser l'écart par la mesure au lieu de la référence, V en mm³ avec ρ en g/cm³, présenter son invention en public avant de déposer le brevet."]}},
  "dd-environnement":{"f":"sources-conception-env","n":[13,14,12],"titre":"Cycle de vie, bilan carbone","fiche":{"t":"Impact environnemental","l":["ACV : extraction des matières, fabrication, transport, utilisation, fin de vie ; on agit d'abord sur la <span class=\"f\">phase dominante</span>, celle qui émet le plus.","Bilan carbone : <span class=\"f\">émissions = quantité × FE</span> en kg CO₂ éq (FE donné) ; transport : <span class=\"f\">émissions = m·d·FE</span>, m en t et d en km.","Comparer à service rendu égal (<span class=\"f\">unité fonctionnelle</span> : par an, par km, par kWh) ; part d'une phase : <span class=\"f fl\"><span class=\"frac\"><span class=\"nu\">émissions de la phase</span><span class=\"sr\"> sur </span><span class=\"de\">total</span></span> × 100</span>.","Énergie grise : <span class=\"f fl\">tout le cycle de vie sauf l'utilisation</span> ; temps de retour <span class=\"f fl\">t = <span class=\"frac\"><span class=\"nu\">énergie grise</span><span class=\"sr\"> sur </span><span class=\"de\">énergie gagnée par an</span></span></span>, de même en CO₂.","Pièges : kg au lieu de t dans les t·km, g ou kg de CO₂, une phase oubliée, des durées de vie différentes ; leviers : sobriété, allègement, réparabilité, recyclage."]}}
};
var POOLS={};
Object.keys(RESERVES).forEach(k=>{ const r=RESERVES[k], P=POOLS[k]={attente:true,count:r.c||{1:4,2:4,3:3}}; r.n.forEach((n,i)=>{ P[i+1]=Array(n).fill(1); }); if(r.v2) P.v2=true; if(r.titre) P.titre=r.titre; if(r.fiche) P.fiche=r.fiche; });
const ROUTE={};
function chargerReserve(f){ return ROUTE[f]||(ROUTE[f]=new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src="bac/"+f+".js"; s.onload=()=>ok(true); s.onerror=()=>{ delete ROUTE[f]; s.remove(); ko(new Error("réseau")); }; document.head.appendChild(s); })); }
const aCharger=keys=>[...new Set(keys.filter(k=>POOLS[k]&&POOLS[k].attente).map(k=>RESERVES[k].f))];
/* attend les réservoirs, puis continue ; tout est déjà là : tout de suite */
function avecReserves(keys,suite){
  const F=aCharger(keys); if(!F.length) return suite();
  const app=document.getElementById("app"); app.innerHTML='<p class="soon" role="status" style="padding:40px 0;text-align:center">Chargement des questions…</p>';
  Promise.all(F.map(chargerReserve)).then(suite,()=>{ app.innerHTML='<div class="panel" style="max-width:520px;margin:30px auto"><h3 style="margin-top:0">Pas de réseau</h3><p>Ces questions n\'ont pas encore été ouvertes sur cet appareil. Retrouve du réseau, puis réessaie.</p><div class="actions"><button class="btn primary" type="button" id="re">Réessayer</button><a class="btn" href="bac-si.html">Accueil</a></div></div>'; document.getElementById("re").onclick=()=>avecReserves(keys,suite); });
}
window.BACSI_TOUT=()=>Promise.all(aCharger(Object.keys(POOLS)).map(chargerReserve));   /* pour les outils (flashs, vérifications) */
function seenGet(key){ try{ return JSON.parse(localStorage.getItem("bacsi-seen-"+key)||"{}"); }catch(e){ return {}; } }
function seenSet(key,v){ try{ localStorage.setItem("bacsi-seen-"+key,JSON.stringify(v)); }catch(e){} }
/* Exécute le générateur i du niveau l : une question ou un groupe de questions liées (même situation). */
function genGroup(key,l,i){
  const G=POOLS[key][l], r=(G[i]||G[Math.floor(Math.random()*G.length)])(), arr=Array.isArray(r)?r:[r];
  arr.forEach((q,j)=>{
    q.lv=l; q.key=key; q.gi=i; q.gj=j; q.gl=arr.length;
    if(j>0){ const b=arr[0], p=arr[j-1]; if(q.fig==null) q.fig=p.fig; if(q.data==null) q.data=p.data; if(b.ctx&&q.ctx!==b.ctx&&!(q.ctx||"").includes(b.ctx)) q.ctx0=b.ctx; }
    fAuto(q);   // tous les nombres de l'énoncé sur la figure
  });
  arr.forEach(indQ);   // T_lim → T avec « lim » en indice
  if(typeof window!=="undefined"&&window.SIP_ETIQ) arr.forEach(q=>{ if(typeof q.fig==="string") q.fig=window.SIP_ETIQ.figure(q.fig); });   // aucune étiquette coupée par un trait (assets/etiquettes.js)
  return arr;
}
/* Choisit un générateur du niveau l que l'élève n'a pas vu récemment (mémorisé sur l'appareil). */
function pickGen(key,l){
  const n=POOLS[key][l].length, seen=seenGet(key); let s=new Set(seen[l]||[]);
  if(s.size>=n) s=new Set();
  const free=[...Array(n).keys()].filter(i=>!s.has(i)), i=free[Math.floor(Math.random()*free.length)];
  s.add(i); seen[l]=[...s]; seenSet(key,seen); return i;
}
/* Tire une partie : par niveau, des générateurs au hasard, en privilégiant ceux que l'élève n'a pas encore vus. */
function drawFrom(key,c){
  const P=POOLS[key], cnt=c||P.count||{1:4,2:4,3:3}, out=[], seen=seenGet(key);
  [1,2,3].forEach(l=>{
    const n=P[l].length; let s=new Set(seen[l]||[]);
    if(n-s.size<cnt[l]) s=new Set();
    let got=0;
    for(const i of shuffle([...Array(n).keys()].filter(i=>!s.has(i)))){
      if(got>=cnt[l]) break;
      const arr=genGroup(key,l,i); out.push(...arr);
      got+=arr.length; s.add(i);
    }
    seen[l]=[...s];
  });
  seenSet(key,seen);
  return out;
}
const poolSize=key=>POOLS[key]?[1,2,3].reduce((a,l)=>a+POOLS[key][l].length,0):0;
const poolCount=key=>POOLS[key]?[1,2,3].reduce((a,l)=>a+(POOLS[key].count||{1:4,2:4,3:3})[l],0):0;

/* Questions liées : l'énoncé d'une question de suite redonne les résultats numériques des questions précédentes du
   même groupe, comme un sujet de bac (« on prendra F = 1 200 N »), pour que l'élève qui a raté ou oublié la première
   question puisse quand même traiter la suivante. qs : la liste des questions tirées, i : l'indice de la question. */
function rappelPrecedent(qs,i){
  const q=qs[i]; if(!q||!q.gj) return "";
  const meme=k=>(k.key!=null&&k.key===q.key&&k.gi===q.gi&&k.lv===q.lv)||(q.grp!=null&&k.grp===q.grp);
  const parts=[]; for(let k=i-1;k>=0&&meme(qs[k])&&qs[k].gj<q.gj;k--) parts.unshift(qs[k]);
  const strip=t=>String(t==null?"":t).replace(/<sub>([^<]*)<\/sub>/g,"_$1").replace(/<[^>]+>/g,"").replace(/\s+/g," ").trim();
  const items=parts.filter(p=>p.type!=="ch"&&typeof p.ans==="number"&&isFinite(p.ans)).map(p=>{
    const a=Number.isInteger(p.ans)?p.ans:Math.abs(p.ans)>=100?Math.round(p.ans):Number(p.ans.toPrecision(3));
    const phrases=strip(p.q).replace(/([.?!])\s+/g,"$1\u0001").split("\u0001"), ask=phrases.filter(x=>/calcul|détermin|quel|combien|déduis|donne|exprime|évalue|\?/i.test(x));
    const txt=(ask.length?ask[ask.length-1]:phrases[phrases.length-1]).replace(/[.?!]\s*$/,"");
    return p.nom?`<li>${indH(p.nom)} = <b>${nf(a,4)}${p.unit?" "+p.unit:""}</b></li>`:`<li>${indH(txt)} : <b>${nf(a,4)}${p.unit?" "+p.unit:""}</b></li>`; });
  if(!items.length) return "";
  const court=parts.filter(p=>p.type!=="ch"&&typeof p.ans==="number"&&isFinite(p.ans)).every(p=>p.nom);
  return `<div class="rappel${court?" court":""}"><span class="rp-t">${court?"Pour la suite, on prendra":"On prendra, d'après "+(items.length>1?"les questions précédentes":"la question précédente")}</span><ul>${items.join("")}</ul></div>`;
}

/* ======================================================================
   v2 · documents façon sujet de bac et correction détaillée
   Les questions « v2 » portent leurs données dans des documents numérotés (Figure 1, Figure 2…), comme à l'écrit :
   l'énoncé ne redonne pas les valeurs, l'élève les relève. Champs en plus sur une question :
     don   : résumé des données en texte simple (pour le suivi du professeur et les signalements)
     lire  : où se trouvent les données utiles (affiché dans la correction)
     met   : la méthode, en étapes (tableau de chaînes HTML)
     piege : l'erreur fréquente          ret : la relation à retenir
     diag  : [{v, m}] réponses fausses typiques (valeur, message) pour dire à l'élève quelle erreur il a faite
     why   : (choix multiple) pour chaque choix, pourquoi il est faux — fabriqué par mcw()
   Une question sans ces champs s'affiche et se corrige comme avant.
   ====================================================================== */
/* Document numéroté : corps en SVG ou en HTML. */
const DOC=(n,titre,corps)=>`<figure class="doc"><figcaption><b>Figure ${n}</b><span>${titre}</span><button type="button" class="doc-zoom" aria-label="Agrandir la figure ${n}"><span aria-hidden="true">⤢</span> Agrandir</button></figcaption><div class="doc-c">${corps}</div></figure>`;
/* Chaîne de puissance (ou d'information) en blocs.
   o.blocs = [{t:"Moteur", l:["24 V","3 000 tr/min"], q:true si le bloc est à trouver}]
   o.liens = un lien avant chaque bloc et un après le dernier : [haut, bas] (grandeurs d'effort et de flux), ou null */
function d2Chaine(o){
  const lien=l=>l===false?"":`<div class="d2-l">${l&&l[0]?`<span>${l[0]}</span>`:""}<i aria-hidden="true"></i>${l&&l[1]?`<span>${l[1]}</span>`:""}</div>`;
  let h=`<div class="d2-chaine${o.blocs.length>3?" n4":""}">`;
  o.blocs.forEach((b,i)=>{ h+=lien(o.liens[i])+`<div class="d2-b${b.q?" q":""}"><div class="d2-bt">${b.t}</div>${(b.l||[]).map(x=>`<div class="d2-bl">${x}</div>`).join("")}</div>`; });
  return h+lien(o.liens[o.blocs.length])+`</div>`;
}
/* Extrait de diagramme des exigences : o.sys = exigence mère (facultative), o.reqs = [{id, nom, txt, sat}] */
function d2Exig(o){
  const box=(r,c)=>`<div class="d2-req${c||""}"><div class="d2-rh"><i>«requirement»</i><b>${r.nom}</b></div><div class="d2-rb"><div>Id = "${r.id}"</div><div>Text = "${r.txt}"</div></div>${r.sat?`<div class="d2-sat">«satisfy» ${r.sat}</div>`:""}</div>`;
  return `<div class="d2-exig">${o.sys?box(o.sys," top")+`<div class="d2-ref" aria-hidden="true"><i>«refine»</i></div>`:""}<div class="d2-reqs">${o.reqs.map(r=>box(r)).join("")}</div></div>`;
}
/* Diagramme de définition des blocs : o.blocs = [{nom, vals:[…]}] */
function d2Bdd(o){ return `<div class="d2-bdd">${o.blocs.map(b=>`<div class="d2-blk"><div class="d2-rh"><i>«block»</i><b>${b.nom}</b></div><div class="d2-vt">valeurs</div><div class="d2-rb">${b.vals.map(v=>`<div>${v}</div>`).join("")}</div></div>`).join("")}</div>`; }
/* Caractéristiques données par le constructeur : o.titre, o.lignes = [[libellé, valeur]] */
function d2Fiche(o){ return `<table class="d2-fiche">${o.titre?`<caption>${o.titre}</caption>`:""}<tbody>${o.lignes.map(l=>`<tr><th scope="row">${l[0]}</th><td>${l[1]}</td></tr>`).join("")}</tbody></table>`; }
/* Choix multiple avec la raison de chaque mauvaise réponse : wrong = [[texte, pourquoi c'est faux], …] */
function mcw(ok,wrong){ const sh=shuffle([[ok,""],...wrong].map((x,i)=>({c:x[0],w:x[1],i}))); return {ch:sh.map(x=>x.c),ok:sh.findIndex(x=>x.i===0),why:sh.map(x=>x.w)}; }
/* Courbe sur quadrillage (lecture graphique). o.pts = [[x, y], …] reliés par des segments ; o.xm, o.ym = bouts des axes ;
   o.xs, o.ys = pas des graduations ; o.sub = sous-divisions du quadrillage en x ; o.xl, o.yl = légendes des axes.
   Schéma d'allure, sans valeurs : o.xt = [[x, "t1", hauteur], …] et o.yt = [[y, "V", longueur], …] remplacent les graduations. */
function d2Courbe(o){
  const H=o.h||240, x0=52, x1=384, y0=H-42, y1=24, X=x=>x0+(x1-x0)*x/o.xm, Y=y=>y0-(y0-y1)*y/o.ym, P=p=>`${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`;
  let s="";
  if(o.xt){
    o.xt.forEach(t=>{ s+=L(X(t[0]),y0,X(t[0]),Y(t[2]!=null?t[2]:o.ym),"v-dash")+T(X(t[0]),y0+18,t[1],"v-lab s","middle"); });
    (o.yt||[]).forEach(t=>{ s+=L(x0,Y(t[0]),X(t[2]!=null?t[2]:o.xm),Y(t[0]),"v-dash")+T(x0-8,Y(t[0])+4.5,t[1],"v-lab s","end"); });
    s+=T(x0-8,y0+18,"0","v-lab s","end");
  }else{
    const n=o.sub||1;
    for(let k=0;k*o.xs/n<=o.xm+1e-9;k++){ const x=X(k*o.xs/n).toFixed(1), g=k%n===0; s+=`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" class="v-grid"${g?"":' style="opacity:.55"'}/>`+(g?T(x,y0+18,nf(k*o.xs/n,2),"v-lab s","middle"):""); }
    for(let k=0;k*o.ys<=o.ym+1e-9;k++){ const y=Y(k*o.ys); s+=L(x0,y,x1,y,"v-grid")+T(x0-8,y+4.5,nf(k*o.ys,2),"v-lab s","end"); }
  }
  s+=L(x0,y0,x1+6,y0,"v-ink")+L(x0,y0,x0,y1-10,"v-ink")+T(x1+6,y0+36,o.xl,"v-cap","end")+T(8,y1-10,o.yl,"v-cap","start");
  s+=`<polyline points="${o.pts.map(P).join(" ")}" class="v-curve" style="stroke-linejoin:round;stroke-linecap:round"/>`;
  return svg(H,s,o.label||"Courbe");
}

/* ===== Réservoir : phy-mesure (séparé de newton_mesure_puissance.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
   Tout est encapsulé : seule l'entrée de POOLS est publiée. */
;

/* ===== Réservoir : phy-newton (séparé de newton_mesure_puissance.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
   Tout est encapsulé : seule l'entrée de POOLS est publiée. */
;

/* ===== Réservoir : ener-puissance (séparé de newton_mesure_puissance.js pour l'illustration ; les outils et figures communs sont recopiés en tête) =====
   Tout est encapsulé : seule l'entrée de POOLS est publiée. */
;
