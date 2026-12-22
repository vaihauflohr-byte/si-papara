/* SI Papara — réservoir de questions « meca-frottement#1 », « meca-frottement#2 » de entrainements/bac-si.html, chargé au moment où une série en a besoin
   (outils et dessins communs : dans bac-si.html). Un générateur de plus ou de moins : mettre à jour les nombres « n » de RESERVES dans bac-si.html
   (node outils/bac-reserves/verifier.js le dit). */
/* ===== Réservoirs : Adhérence, frottement (lois de Coulomb) — séries 1 et 2 =====
   meca-frottement#1 : « Repérer N et T »
   meca-frottement#2 : « Comparer T/N à f »
   Tout est enfermé dans une fonction pour ne pas polluer l'espace global. */
(()=>{

/* ---------- outils locaux ---------- */
/* valeur affichée à 3 chiffres significatifs (même règle que la page) */
const r3=x=>Number.isInteger(x)?nf(x,0):Math.abs(x)>=100?nf(Math.round(x),0):nf(Number(x.toPrecision(3)),4);
const tanD=a=>Math.tan(rad(a)), atanD=x=>deg(Math.atan(x));
/* écart relatif au seuil au moins égal à m (3 % par défaut) */
const loin=(x,s,m=0.03)=>Math.abs(x-s)>=m*Math.abs(s);

/* tableaux de coefficients (valeurs cohérentes avec TAB_URBAN et TAB_ROBOT) */
const ADH_ROWS=[
  {c:"Pneu sur route",s:0.6,m:0.4,ds:"Un pneu de vélo roule sur une route sèche",dm:"Un pneu de vélo roule sur une route mouillée"},
  {c:"Pneu sur acier",s:0.5,m:0.4,ds:"Une roue à pneumatique roule sur un rail en acier sec",dm:"Une roue à pneumatique roule sur un rail en acier mouillé"},
  {c:"Acier sur acier",s:0.15,m:0.09,ds:"Une roue en acier roule sur un rail en acier sec",dm:"Une roue en acier roule sur un rail en acier mouillé"},
  {c:"Caoutchouc sur carrelage",s:0.8,m:0.4,ds:"Une roue en caoutchouc roule sur un carrelage sec",dm:"Une roue en caoutchouc roule sur un carrelage mouillé"},
  {c:"Caoutchouc sur linoléum",s:0.7,m:0.3,ds:"Une roue en caoutchouc roule sur un linoléum sec",dm:"Une roue en caoutchouc roule sur un linoléum mouillé"},
  {c:"Caoutchouc sur parquet",s:0.6,m:0.2,ds:"Une roue en caoutchouc roule sur un parquet sec",dm:"Une roue en caoutchouc roule sur un parquet mouillé"},
  {c:"Bois sur bois",s:0.4,m:0.2,ds:"Une caisse en bois repose sur un plancher en bois sec",dm:"Une caisse en bois repose sur un plancher en bois mouillé"}];
const SOLS=[
  {n:"Carrelage",s:0.8,m:0.4,ls:"carrelage sec",lm:"carrelage mouillé"},
  {n:"Linoléum",s:0.7,m:0.3,ls:"linoléum sec",lm:"linoléum mouillé"},
  {n:"Parquet vitrifié",s:0.6,m:0.2,ls:"parquet sec",lm:"parquet mouillé"},
  {n:"Béton",s:0.9,m:0.6,ls:"béton sec",lm:"béton mouillé"},
  {n:"Résine époxy",s:0.7,m:0.35,ls:"résine sèche",lm:"résine mouillée"}];
const REVET=[["PVC lisse",0.3],["Caoutchouc lisse",0.45],["Caoutchouc rainuré",0.6],["Caoutchouc structuré",0.8]];

/* ---------- figures ---------- */
/* solide sur un plan incliné (angle th en rad) ; arrows = numéros des flèches [N, T, R] partant de I */
function fx_adh_plan(o){
  const th=o.th, cx=40, cy=215, c=Math.cos(th), sn=Math.sin(th);
  const rot=(x,y)=>{ const dx=x-cx, dy=y-cy; return [cx+dx*c+dy*sn, cy-dx*sn+dy*c]; };
  let s=`<g transform="rotate(${(-deg(th)).toFixed(2)} ${cx} ${cy})">`+ground(40,392,215)+`<rect x="172" y="152" width="84" height="63" class="v-block"/>`;
  if(o.txt) s+=T(238,176,o.txt,"v-cap","middle");
  if(o.F) s+=L(92,183,168,183,"v-f","f")+T(96,174,o.F,"v-lab");
  s+=`</g>`+L(cx,cy,cx+215,cy,"v-dash");
  const r=100; s+=`<path d="M${cx+r} ${cy} A${r} ${r} 0 0 0 ${(cx+r*c).toFixed(1)} ${(cy-r*sn).toFixed(1)}" class="v-cote"/>`+T(cx+r+6,cy-6,o.lab||"α","v-cap");
  const [ix,iy]=rot(214,215);
  if(o.P){ const [gx,gy]=rot(214,183); s+=gSym(gx,gy)+L(gx,gy+8,gx,gy+40,"v-f","f")+T(gx-8,gy+36,"P","v-lab","end"); }
  if(o.arrows){ const R=92, dirs=[[-sn,-c,R*c],[c,-sn,R*sn],[0,-1,R]];
    dirs.forEach((d,i)=>{ s+=L(ix,iy,ix+d[0]*d[2],iy+d[1]*d[2],"v-vec","k")+numLab(ix+d[0]*(d[2]+17),iy+d[1]*(d[2]+17),o.arrows[i]); }); }
  s+=pt(ix,iy,"",0,0)+T(ix+8,iy+20,"I","v-lab s")+anc(ix+28,iy+36,A_F);
  if(o.q) s+=T(ix+24,iy-12,"?","v-q");
  return svg(250,s,"Solide posé sur un plan incliné");
}
/* bloc sur sol horizontal, effort F éventuel incliné de beta (degrés) au-dessus de l'horizontale */
function fx_adh_bloc(o){
  let s=ground(30,370,200)+`<rect x="110" y="110" width="130" height="90" class="v-block"/>`;
  if(o.mass) s+=T(175,160,o.mass,"v-cap","middle"); else s+=anc(175,160,A_M,"v-lab s","middle");
  s+=anc(290,227,A_F,"v-lab s","middle");
  if(o.beta!=null){ const b=rad(o.beta), x0=240, y0=138, Lr=112, x1=x0+Lr*Math.cos(b), y1=y0-Lr*Math.sin(b);
    s+=L(x0,y0,x1,y1,"v-f","f")+T((x0+x1)/2-8,(y0+y1)/2-12,o.Flab||"F","v-lab","end");
    s+=L(x0,y0,x0+100,y0,"v-dash");
    const r=54; s+=`<path d="M${x0+r} ${y0} A${r} ${r} 0 0 0 ${(x0+r*Math.cos(b)).toFixed(1)} ${(y0-r*Math.sin(b)).toFixed(1)}" class="v-cote"/>`+T(x0+68*Math.cos(b/2),y0-68*Math.sin(b/2)+5,"β","v-lab","middle"); }
  s+=pt(175,200,"I",8,18);
  if(o.q) s+=T(190,192,"?","v-q");
  return svg(240,s,o.beta!=null?"Caisse tirée par une corde inclinée":"Caisse posée sur un sol horizontal");
}
/* tiroir qui coulisse sur sa glissière ; d = +1 : on tire vers la droite, -1 : on pousse vers la gauche */
function fx_adh_tiroir(o){
  const d=o.d;
  let s=`<rect x="20" y="40" width="230" height="170" rx="3" class="v-body"/><rect x="32" y="52" width="206" height="146" class="v-box"/>`;
  s+=T(135,32,"meuble (vue en coupe)","v-cap","middle");
  s+=L(32,170,238,170,"v-ink")+T(40,190,"glissière","v-cap");
  s+=`<rect x="120" y="110" width="200" height="60" class="v-block"/><rect x="320" y="128" width="8" height="24" rx="2" class="v-body"/>`+T(222,146,"tiroir","v-cap","middle");
  s+=d>0? L(334,140,394,140,"v-f","f")+T(364,128,"on tire","v-cap","middle") : L(394,140,334,140,"v-f","f")+T(364,128,"on pousse","v-cap","middle");
  s+=pt(180,170,"I",-4,-8)+T(196,196,"?","v-q");
  return svg(220,s,"Tiroir coulissant sur sa glissière");
}
/* poulies et courroie ; dir = +1 : brin supérieur vers la droite ; motG : poulie motrice à gauche ; at : "mot" ou "rec" */
function fx_adh_courroie(o){
  const xl=100, xr=300, cy=120, rp=46, rb=50, d=o.dir;
  let s=`<circle cx="${xl}" cy="${cy}" r="${rp}" class="v-wheel"/><circle cx="${xr}" cy="${cy}" r="${rp}" class="v-wheel"/>`+piv(xl,cy)+piv(xr,cy);
  s+=`<path d="M${xl} ${cy-rb} L${xr} ${cy-rb} A${rb} ${rb} 0 0 1 ${xr} ${cy+rb} L${xl} ${cy+rb} A${rb} ${rb} 0 0 1 ${xl} ${cy-rb} Z" class="v-ink" style="stroke-width:5"/>`;
  s+=(d>0?L(166,44,236,44,"v-f","f"):L(236,44,166,44,"v-f","f"))+T(201,34,"déplacement de la courroie","v-cap","middle");
  [xl,xr].forEach(x=>{ const a1=rad(205), a2=rad(335), p1=[x+26*Math.cos(a1),cy+26*Math.sin(a1)], p2=[x+26*Math.cos(a2),cy+26*Math.sin(a2)];
    const [st,en]=d>0?[p1,p2]:[p2,p1];
    s+=`<path d="M${st[0].toFixed(1)} ${st[1].toFixed(1)} A26 26 0 0 ${d>0?1:0} ${en[0].toFixed(1)} ${en[1].toFixed(1)}" class="v-n" marker-end="url(#m-a)"/>`; });
  const lm=o.motG?xl:xr, lr=o.motG?xr:xl;
  s+=T(lm,cy+rb+22,"poulie motrice","v-cap","middle")+T(lm,cy+rb+36,"(moteur)","v-cap","middle");
  s+=T(lr,cy+rb+22,"poulie réceptrice","v-cap","middle")+T(lr,cy+rb+36,"(machine)","v-cap","middle");
  const xi=o.at==="mot"?lm:lr;
  s+=pt(xi,cy-rb,"",0,0)+T(xi-10,cy-rb-8,"I","v-lab s","end")+T(xi+8,cy-rb-8,"?","v-q");
  return svg(215,s,"Transmission par poulies et courroie");
}
/* pince à deux mors tenant un objet */
function fx_adh_pince(){
  let s=`<rect x="110" y="14" width="180" height="26" rx="4" class="v-body"/>`+T(200,31,"pince","v-smb","middle");
  s+=L(155,40,155,100,"v-ink")+L(245,40,245,100,"v-ink");
  s+=`<rect x="135" y="100" width="40" height="50" rx="3" class="v-body"/><rect x="225" y="100" width="40" height="50" rx="3" class="v-body"/>`;
  s+=`<rect x="175" y="64" width="50" height="150" rx="8" class="v-block"/>`+T(200,84,"objet","v-cap","middle");
  s+=T(131,166,"mors","v-cap","end")+T(131,179,"gauche","v-cap","end")+T(269,166,"mors","v-cap")+T(269,179,"droit","v-cap");
  s+=L(88,125,131,125,"v-f","f")+L(312,125,269,125,"v-f","f")+T(88,115,"serrage","v-cap")+T(312,115,"serrage","v-cap","end");
  s+=gSym(200,160)+L(200,168,200,236,"v-f","f")+T(208,232,"P","v-lab");
  s+=pt(175,125,"I",-16,-10)+anc(224,232,A_M)+anc(131,196,A_F,"v-lab s","end");
  return svg(245,s,"Pince à deux mors tenant un objet");
}
/* chaussure sur une planche ; d = sens de la marche ; roll : planche sur rouleaux */
function fx_adh_pied(o){
  const d=o.d||1, yb=o.roll?168:184;
  let s=ground(30,370,196);
  if(o.roll) s+=[95,200,305].map(x=>`<circle cx="${x}" cy="188" r="8" class="v-wheel"/>`).join("")+T(200,226,"rouleaux","v-cap","middle");
  s+=`<rect x="50" y="${yb}" width="300" height="12" rx="2" class="v-body"/>`+T(54,yb-6,"planche","v-cap");
  const shoe=`<path d="M140 ${yb} L282 ${yb} Q290 ${yb-12} 272 ${yb-20} L216 ${yb-30} L204 ${yb-56} L158 ${yb-56} L152 ${yb-30} Q136 ${yb-22} 140 ${yb} Z" class="v-block"/>`+L(162,yb-56,170,yb-150,"v-ink")+L(200,yb-56,206,yb-150,"v-ink");
  s+=d>0?shoe:`<g transform="translate(422 0) scale(-1 1)">${shoe}</g>`;
  s+=d>0?L(290,24,370,24,"v-f","f")+T(330,16,"sens de la marche","v-cap","middle"):L(110,24,30,24,"v-f","f")+T(70,16,"sens de la marche","v-cap","middle");
  s+=pt(211,yb,"",0,0)+T(218,yb-6,"I","v-lab s");
  return svg(o.roll?234:212,s,o.roll?"Chaussure sur une planche posée sur des rouleaux":"Chaussure en appui sur une planche");
}
/* trois graphes ‖T‖ = f(F) ; order : types dans l'ordre des graphes 1, 2, 3 */
function fx_adh_graphes(o){
  let s="";
  o.order.forEach((k,i)=>{ const x0=34+i*128, y0=150, w=96, h=112, lev=60;
    s+=L(x0,y0,x0+w+8,y0,"v-ink","k")+L(x0,y0,x0,y0-h,"v-ink","k");
    s+=T(x0+6,y0-h+6,"‖T‖","v-lab s")+T(x0+w+8,y0+16,"F","v-lab s","end");
    s+=L(x0,y0-lev,x0+w,y0-lev,"v-dash")+T(x0-4,y0-lev+4,"f·N","v-sm","end");
    const pts=k==="ok"?`${x0},${y0} ${x0+lev},${y0-lev} ${x0+w},${y0-lev}`:k==="const"?`${x0},${y0-lev} ${x0+w},${y0-lev}`:`${x0},${y0} ${x0+w-6},${y0-w+6}`;
    s+=`<polyline points="${pts}" class="v-curve"/>`+numLab(x0+w/2,y0+30,String(i+1)); });
  return svg(195,s,"Trois graphes de T en fonction de F");
}
/* échelle contre un mur ; th en degrés ; q : "A" ou "B" */
function fx_adh_echelle(o){
  const th=rad(o.th), W=[80,228], Lb=200, A=[W[0]+Lb*Math.cos(th),W[1]], B=[W[0],W[1]-Lb*Math.sin(th)], G=[(A[0]+B[0])/2,(A[1]+B[1])/2];
  let s=wall(W[0],14,W[1])+ground(W[0],370,W[1]);
  s+=bar(A[0]-2,A[1]-6,B[0]+6,B[1]+2);
  s+=gSym(G[0]+4,G[1]-2)+T(G[0]+16,G[1]-8,"G","v-lab")+L(G[0]+4,G[1]+6,G[0]+4,G[1]+40,"v-f","f")+T(G[0]-4,G[1]+36,"P","v-lab","end");
  s+=pt(A[0],A[1],"",0,0)+T(A[0]+10,A[1]-8,"A","v-lab")+pt(B[0],B[1],"",0,0)+T(B[0]+12,B[1]-6,"B","v-lab");
  const r=42; s+=`<path d="M${(A[0]-r).toFixed(1)} ${A[1]} A${r} ${r} 0 0 1 ${(A[0]-r*Math.cos(th)).toFixed(1)} ${(A[1]-r*Math.sin(th)).toFixed(1)}" class="v-cote"/>`;
  s+=T(A[0]-56*Math.cos(th/2),A[1]-56*Math.sin(th/2)+5,"θ","v-lab","middle");
  if(o.q==="A") s+=T(A[0]+24,A[1]-14,"?","v-q");
  if(o.q==="B") s+=T(B[0]+24,B[1]+26,"?","v-q");
  s+=anc(A[0]+30,A[1]-8,"θ")+anc(Math.min(A[0]+10,300),A[1]+25,A_F);
  return svg(262,s,"Échelle appuyée contre un mur");
}
/* cône d'adhérence et trois directions candidates pour R (angles signés en degrés, + = vers la droite) */
function fx_adh_cone3(o){
  const cx=200, cy=205, Lc=150, f=rad(o.phi);
  let s=ground(30,370,cy)+L(cx,cy,cx,40,"v-dash")+T(cx,32,"normale","v-cap","middle");
  const xl=cx-Lc*Math.sin(f), xr=cx+Lc*Math.sin(f), yt=cy-Lc*Math.cos(f);
  s+=`<path d="M${cx} ${cy} L${xl.toFixed(1)} ${yt.toFixed(1)} A${Lc} ${Lc} 0 0 1 ${xr.toFixed(1)} ${yt.toFixed(1)} Z" class="v-cone"/>`;
  o.arr.forEach(r=>{ const a=rad(r.a); s+=L(cx,cy,cx+132*Math.sin(a),cy-132*Math.cos(a),"v-vec","k")+numLab(cx+150*Math.sin(a),cy-150*Math.cos(a),r.n); });
  const sd=o.slip; s+=L(cx+sd*84,cy-12,cx+sd*150,cy-12,"v-f","f")+T(cx+sd*117,cy-20,"glissement envisagé","v-cap","middle");
  s+=pt(cx,cy,"I",6,20);
  return svg(235,s,"Cône d'adhérence et trois directions possibles pour R");
}
/* action R repérée par son angle beta avec le sol */
function fx_adh_Rsol(o){
  const cx=200, cy=210, sd=o.side||1, b=rad(o.beta), r=60;
  let s=ground(40,360,cy)+L(cx,cy,cx,50,"v-dash")+T(cx-sd*6,60,"normale","v-cap",sd>0?"end":"start");
  const ex=cx+sd*160*Math.cos(b), ey=cy-160*Math.sin(b);
  s+=L(cx,cy,ex,ey,"v-r","c")+T(ex+sd*8,ey+4,"R","v-lab c",sd>0?"start":"end");
  s+=`<path d="M${cx+sd*r} ${cy} A${r} ${r} 0 0 ${sd>0?0:1} ${(cx+sd*r*Math.cos(b)).toFixed(1)} ${(cy-r*Math.sin(b)).toFixed(1)}" class="v-cote"/>`;
  s+=T(cx+sd*(r+12)*Math.cos(b/2),cy-(r+12)*Math.sin(b/2)+4,`β = ${o.beta}°`,"v-lab s",sd>0?"start":"end");
  s+=pt(cx,cy,"I",6,20)+T(cx-sd*120,cy-8,"sol (plan de contact)","v-cap","middle");
  return svg(240,s,"Action R du sol repérée par son angle avec le sol");
}
/* deux robots de sumo face à face */
function fx_adh_sumo(){
  let s=ground(20,380,200);
  s+=`<rect x="64" y="146" width="120" height="36" rx="6" class="v-body"/><path d="M184 150 L200 198 L184 198 Z" class="v-block"/>`;
  s+=`<rect x="216" y="146" width="120" height="36" rx="6" class="v-body"/><path d="M216 150 L200 198 L216 198 Z" class="v-block"/>`;
  [92,156,244,308].forEach(x=>s+=`<circle cx="${x}" cy="190" r="10" class="v-wheel"/>`);
  s+=T(124,170,"A","v-lab","middle")+T(276,170,"B","v-lab","middle");
  s+=L(94,122,170,122,"v-f","f")+T(132,112,"poussée de A","v-cap","middle")+L(306,122,230,122,"v-f","f")+T(268,112,"poussée de B","v-cap","middle");
  return svg(220,s,"Deux robots de sumo qui se poussent");
}
/* frein à disque vu de face */
function fx_adh_disque(){
  const cx=180, cy=128;
  let s=`<circle cx="${cx}" cy="${cy}" r="100" class="v-wheel"/><circle cx="${cx}" cy="${cy}" r="30" class="v-box"/>`+piv(cx,cy);
  s+=`<circle cx="${cx}" cy="${cy}" r="72" class="v-dash"/>`;
  s+=`<path d="M${cx-26} ${cy-98} L${cx+26} ${cy-98} L${cx+22} ${cy-48} L${cx-22} ${cy-48} Z" class="v-block"/>`;
  s+=L(cx+26,cy-86,cx+118,cy-100,"v-thin")+T(cx+122,cy-97,"plaquette","v-cap")+anc(cx+122,cy-81,A_F)+anc(392,cy-65,"N","v-lab s","end");
  const e=rad(35); s+=`<line x1="${cx}" y1="${cy}" x2="${(cx+72*Math.cos(e)).toFixed(1)}" y2="${(cy+72*Math.sin(e)).toFixed(1)}" class="v-cote" marker-end="url(#m-d)"/>`+T(cx+36*Math.cos(e)+4,cy+36*Math.sin(e)+18,"r","v-lab s");
  s+=`<path d="M${cx+112} ${cy-40} A120 120 0 0 1 ${cx+112} ${cy+40}" class="v-n" marker-end="url(#m-a)"/>`+T(cx+130,cy+5,"ω","v-lab a");
  s+=T(cx,cy+122,"disque (vu de face)","v-cap","middle");
  return svg(258,s,"Frein à disque : plaquette pressée sur le disque");
}

/* ---------- figures ajoutées (préfixe fxf_) ---------- */
const fxf_xy=p=>`${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/* polygone fermé à partir de points [x,y] */
const fxf_poly=(pts,cls)=>`<path d="M${pts.map(fxf_xy).join(" L")} Z" class="${cls}"/>`;
/* arc de centre (cx,cy), de rayon r, de l'angle a1 à l'angle a2 (degrés, sens trigonométrique, axe y vers le haut) */
const fxf_arc=(cx,cy,r,a1,a2,cls="v-cote")=>{ const p=a=>[cx+r*Math.cos(rad(a)),cy-r*Math.sin(rad(a))];
  return `<path d="M${fxf_xy(p(a1))} A${r} ${r} 0 0 ${a2>a1?0:1} ${fxf_xy(p(a2))}" class="${cls}"/>`; };
/* repère lié à un support incliné de th degrés : origine I, u le long du support vers le haut (side = +1 : il monte vers la droite), n normale dirigée vers le solide */
function fxf_rep(I,th,side){ const t=rad(th), c=Math.cos(t), sn=Math.sin(t), u=[side*c,-sn], n=[-side*sn,-c];
  return {u,n,P:(a,b)=>[I[0]+a*u[0]+b*n[0],I[1]+a*u[1]+b*n[1]]}; }
/* support de a à b, hachuré du côté opposé à n (normale unitaire dirigée vers le solide) */
function fxf_sol(a,b,n){ const l=Math.hypot(b[0]-a[0],b[1]-a[1]), u=[(b[0]-a[0])/l,(b[1]-a[1])/l]; let s=L(a[0],a[1],b[0],b[1],"v-ink");
  for(let d=12;d<=l;d+=14){ const x=a[0]+u[0]*d, y=a[1]+u[1]*d; s+=L(x,y,x-10*u[0]-10*n[0],y-10*u[1]-10*n[1],"v-hatch"); } return s; }
/* flèche partant de p, de direction unitaire d, de longueur l */
const fxf_vec=(p,d,l,cls,m)=>L(p[0],p[1],p[0]+d[0]*l,p[1]+d[1]*l,cls,m);
/* étiquette « ‖T‖max = ? » avec indice */
const fxf_tmaxLab=`‖T‖<tspan dy="4" font-size="11">max</tspan><tspan dy="-4"> = ?</tspan>`;

/* contact sans frottement sur un support incliné : kind "piston" (cylindre lubrifié), "luge" (piste verglacée), "curseur" (tige graissée)
   th : inclinaison en degrés ; side : +1 si le support monte vers la droite ; up : le solide monte (sinon il descend) ;
   nums : numéros des flèches [normale, verticale, tangente opposée au mouvement, inclinée vers l'arrière] */
function fxf_lisse(o){
  const k=o.kind, D=104, I=[200,{piston:184,luge:172,curseur:160}[k]], R=fxf_rep(I,o.th,o.side), P=R.P, u=R.u, n=R.n, dv=o.up?1:-1;
  const Q=(w,t)=>P(w*dv,t), neg=v=>[-v[0],-v[1]], Lf=k==="piston"?70:86;
  let s="", vA, vB, vL;
  if(k==="piston"){   /* fond du cylindre à l'arrière, tige qui sort du côté du mouvement */
    s+=fxf_sol(Q(-122,0),Q(116,0),n)+fxf_sol(Q(116,D),Q(-122,D),neg(n))+fxf_sol(Q(-122,D),Q(-122,0),[u[0]*dv,u[1]*dv]);
    s+=L(...Q(116,0),...Q(116,D/2-9))+L(...Q(116,D/2+9),...Q(116,D));
    s+=fxf_poly([Q(-34,0),Q(34,0),Q(34,D-6),Q(-34,D-6)],"v-block")+fxf_poly([Q(34,D/2-7),Q(176,D/2-7),Q(176,D/2+7),Q(34,D/2+7)],"v-body");
    vA=Q(-28,D+26); vB=Q(42,D+26); vL=Q(7,D+42);
  } else if(k==="luge"){   /* patin relevé à l'avant, deux montants, siège */
    s+=fxf_sol(P(-140,0),P(166,0),n);
    s+=`<path d="M${fxf_xy(Q(-56,0))} L${fxf_xy(Q(38,0))} Q${fxf_xy(Q(64,0))} ${fxf_xy(Q(62,26))}" class="v-ink" style="stroke-width:2.4"/>`+L(...Q(-42,0),...Q(-42,18))+L(...Q(22,0),...Q(22,18));
    s+=fxf_poly([Q(-58,18),Q(56,18),Q(56,27),Q(-58,27)],"v-body");
    vA=Q(76,44); vB=Q(136,44); vL=Q(106,58);
  } else {
    s+=fxf_poly([P(-142,-24),P(-128,-24),P(-128,12),P(-142,12)],"v-box")+fxf_poly([P(128,-24),P(142,-24),P(142,12),P(128,12)],"v-box");
    s+=bar(...P(-128,-7),...P(128,-7))+fxf_poly([Q(-30,0),Q(30,0),Q(30,34),Q(-30,34)],"v-block");
    vA=Q(68,46); vB=Q(128,46); vL=Q(98,60);
  }
  const vh=[u[0]*dv,u[1]*dv], b=rad(dv>0?30:o.th+26);
  const dirs=[n,[0,-1],neg(vh),[n[0]*Math.cos(b)-vh[0]*Math.sin(b),n[1]*Math.cos(b)-vh[1]*Math.sin(b)]];
  dirs.forEach((d,i)=>{ const l=i===2?Lf-4:Lf, e=i===2?15:0; s+=fxf_vec(I,d,l,"v-vec","k")+numLab(I[0]+d[0]*(l+17)+n[0]*e,I[1]+d[1]*(l+17)+n[1]*e,String(o.nums[i])); });
  const li=P(0,k==="curseur"?-27:-21);
  s+=pt(I[0],I[1],"",0,0)+T(li[0],li[1]+5,"I","v-lab s","middle");
  s+=L(...vA,...vB,"v-f","f")+T(vL[0],vL[1]+5,"v","v-lab","middle");
  s+=T(o.side>0?286:114,240,{piston:"cylindre lubrifié (vue en coupe)",luge:"piste verglacée",curseur:"tige fixe graissée"}[k],"v-cap","middle");
  return svg(256,s,{piston:"Piston dans un cylindre incliné",luge:"Luge sur une piste verglacée",curseur:"Curseur sur une tige inclinée"}[k]+" : quatre flèches partent du point de contact I");
}
/* effort tangentiel maximal en un contact : kind "robot" (roue motrice), "trott" (roue avant freinée), "patin" (patin d'un meuble poussé) ; N : texte de la composante normale */
function fxf_tmax(o){
  const yg=192; let s=ground(24,376,yg), I, d;
  if(o.kind==="robot"){ I=[150,yg]; d=1; const r=50, cy=yg-r;
    s+=`<rect x="104" y="88" width="196" height="44" rx="8" class="v-body"/>`+T(240,115,"robot","v-cap","middle");
    s+=L(270,132,276,yg-12)+`<circle cx="276" cy="${yg-12}" r="12" class="v-wheel"/>`;
    s+=`<circle cx="${I[0]}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${I[0]}" cy="${cy}" r="${r-9}" class="v-wheel"/>`+piv(I[0],cy);
    s+=T(94,150,"roue","v-cap","end")+T(94,164,"motrice","v-cap","end")+L(300,34,368,34,"v-f","f")+T(334,26,"v","v-lab","middle");
  } else if(o.kind==="trott"){ I=[250,yg]; d=-1; const r=44, cy=yg-r;
    s+=`<circle cx="60" cy="${yg-16}" r="16" class="v-wheel"/><circle cx="${I[0]}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${I[0]}" cy="${cy}" r="${r-8}" class="v-wheel"/>`;
    s+=`<rect x="36" y="156" width="170" height="9" rx="3" class="v-body"/>`+L(200,160,239,96)+L(I[0],cy,230,50)+L(210,46,252,46)+piv(I[0],cy)+piv(60,yg-16);
    s+=T(304,136,"roue avant","v-cap")+T(304,150,"freinée","v-cap")+L(300,24,368,24,"v-f","f")+T(334,16,"v","v-lab","middle");
  } else { I=[282,yg]; d=-1;
    s+=`<rect x="70" y="96" width="244" height="54" rx="3" class="v-body"/>`+T(180,128,"meuble","v-cap","middle");
    s+=`<rect x="88" y="150" width="14" height="32" class="v-body"/><rect x="275" y="150" width="14" height="32" class="v-body"/>`;
    s+=`<rect x="80" y="182" width="30" height="10" rx="3" class="v-block"/><rect x="267" y="182" width="30" height="10" rx="3" class="v-block"/>`;
    s+=L(18,123,64,123,"v-f","f")+T(20,113,"F","v-lab")+T(302,188,"patin","v-cap");
  }
  s+=L(I[0],yg,I[0],yg-120,"v-n","a")+T(I[0]-d*8,yg-110,o.N,"v-lab a",d>0?"end":"start");
  s+=L(I[0],yg,I[0]+d*86,yg,"v-t","c")+T(I[0]+d*43,yg+28,fxf_tmaxLab,"v-lab c","middle");
  s+=pt(I[0],yg,"",0,0)+T(I[0]-d*12,yg+20,"I","v-lab s","middle")+T(376,yg+50,`${o.sol} · f = ${nf(o.f)}`,"v-cap","end");
  return svg(yg+58,s,{robot:"Roue motrice d'un robot",trott:"Roue avant freinée d'une trottinette",patin:"Patin d'un meuble poussé"}[o.kind]+" : N donnée, T maximale cherchée");
}
/* deux caisses A et B poussées sur un sol horizontal ; q : "A" (effort tangentiel maximal cherché sous A) ou "F" (efforts de poussée à comparer) */
function fxf_caisses(o){
  const yg=180, sub=x=>`F<tspan dy="4" font-size="11">${x}</tspan>`; let s=ground(16,384,yg);
  [[64,"A",o.mA,o.fA],[244,"B",o.mB,o.fB]].forEach(([x,nm,m,f])=>{
    s+=`<rect x="${x}" y="${yg-90}" width="108" height="90" class="v-block"/>`+T(x+54,yg-60,nm,"v-lab","middle")+T(x+54,yg-38,`m = ${nf(m)} kg`,"v-cap","middle")+T(x+54,yg-20,`f = ${nf(f)}`,"v-cap","middle");
    s+=L(x-52,yg-45,x-4,yg-45,"v-f","f")+T(x-30,yg-53,sub(nm),"v-lab s","middle")+pt(x+54,yg,"",0,0);
  });
  if(o.q==="A") s+=L(118,yg,46,yg,"v-t","c")+T(84,yg+28,fxf_tmaxLab,"v-lab c","middle");
  return svg(o.q==="A"?218:200,s,"Deux caisses A et B posées sur un sol horizontal et poussées");
}
/* véhicule à vitesse constante ; la roue étudiée n'est ni motrice ni freinée ; kind "velo", "voiture" ou "robot" (roue folle avant) */
function fxf_rouefolle(o){
  const yg=192; let s=ground(20,380,yg), xs, xm, labS, labM;
  if(o.kind==="voiture"){ xs=112; xm=292; const r=26, cy=yg-r;
    s+=`<path d="M58 ${cy+8} L58 ${cy-26} Q60 ${cy-38} 78 ${cy-40} L118 ${cy-46} L150 ${cy-76} Q156 ${cy-82} 168 ${cy-82} L246 ${cy-82} Q258 ${cy-82} 266 ${cy-74} L298 ${cy-46} L330 ${cy-42} Q342 ${cy-40} 342 ${cy-26} L342 ${cy+8} Z" class="v-body"/>`;
    s+=`<path d="M160 ${cy-50} L170 ${cy-74} L244 ${cy-74} L270 ${cy-50} Z" class="v-block"/>`;
    s+=`<circle cx="${xs}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${xm}" cy="${cy}" r="${r}" class="v-wheel"/>`+piv(xs,cy)+piv(xm,cy);
    labS="roue arrière"; labM="roue avant motrice";
  } else if(o.kind==="velo"){ xm=96; xs=304; const r=48, cy=yg-r, C=[188,cy+4], S=[170,cy-62], H=[266,cy-66];
    s+=`<circle cx="${xm}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${xs}" cy="${cy}" r="${r}" class="v-wheel"/>`;
    s+=L(xm,cy,...C)+L(...C,...S)+L(...S,xm,cy)+L(...S,...H)+L(...C,...H)+L(...H,xs,cy);
    s+=L(S[0]-12,S[1]-4,S[0]+12,S[1]-4)+L(H[0],H[1],H[0]+3,H[1]-14)+L(H[0]-6,H[1]-14,H[0]+14,H[1]-14);
    s+=`<circle cx="${C[0]}" cy="${C[1]}" r="9" class="v-wheel"/>`+piv(xm,cy)+piv(xs,cy);
    labS="roue avant"; labM="roue arrière motrice";
  } else { xm=120; xs=292; const r=40, cy=yg-r;
    s+=`<rect x="70" y="${cy-50}" width="246" height="48" rx="8" class="v-body"/>`+T(200,cy-22,"robot","v-cap","middle");
    s+=L(286,cy-2,xs,yg-14)+`<circle cx="${xs}" cy="${yg-14}" r="14" class="v-wheel"/>`+piv(xs,yg-14);
    s+=`<circle cx="${xm}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${xm}" cy="${cy}" r="${r-9}" class="v-wheel"/>`+piv(xm,cy);
    labS="roue folle"; labM="roue motrice";
  }
  s+=L(296,28,366,28,"v-f","f")+T(331,20,"v constante","v-cap","middle");
  s+=pt(xs,yg,"",0,0)+T(xs,yg+28,"T = ?","v-lab c","middle")+T(xs,yg+46,labS,"v-cap","middle")+T(xm,yg+28,labM,"v-cap","middle");
  return svg(yg+56,s,{velo:"Vélo",voiture:"Voiture à traction avant",robot:"Robot à roues motrices arrière"}[o.kind]+" roulant à vitesse constante : roue étudiée ni motrice ni freinée");
}
/* solide qui glisse : N donnée, T cherchée ; kind "carton" (toboggan), "meuble" (traîné sur le parquet), "palet" (glace) */
function fxf_glisse(o){
  let s="", h;
  if(o.kind==="carton"){ const I=[196,170], R=fxf_rep(I,26,1), P=R.P, Nt=P(0,104), Tt=P(84,0), tl=P(80,36), v1=P(-40,24), v2=P(-100,24), vl=P(-72,42);
    s+=fxf_sol(P(-150,0),P(176,0),R.n)+fxf_poly([P(-36,0),P(36,0),P(36,50),P(-36,50)],"v-block");
    s+=L(...I,...Nt,"v-n","a")+T(Nt[0]-8,Nt[1]+6,o.N,"v-lab a","end")+L(...I,...Tt,"v-t","c")+T(tl[0],tl[1],"‖T‖ = ?","v-lab c");
    s+=L(...v1,...v2,"v-f","f")+T(vl[0],vl[1],"v","v-lab","middle")+pt(I[0],I[1],"",0,0)+T(I[0]+10,I[1]+20,"I","v-lab s")+T(306,214,"toboggan","v-cap","middle");
    h=250;
  } else if(o.kind==="meuble"){ const yg=188;
    s+=ground(20,380,yg)+`<rect x="128" y="104" width="164" height="70" rx="3" class="v-body"/>`+T(166,140,"meuble","v-cap","middle");
    s+=`<rect x="140" y="174" width="30" height="14" rx="3" class="v-block"/><rect x="250" y="174" width="30" height="14" rx="3" class="v-block"/>`;
    s+=L(292,139,358,139,"v-f","f")+T(362,144,"F","v-lab")+L(300,50,368,50,"v-f","f")+T(334,42,"v","v-lab","middle");
    s+=L(210,yg,210,78,"v-n","a")+T(218,88,o.N,"v-lab a")+L(210,yg,124,yg,"v-t","c")+T(167,yg+28,"‖T‖ = ?","v-lab c","middle");
    s+=pt(210,yg,"",0,0)+T(224,yg+20,"I","v-lab s")+T(376,yg+28,"parquet","v-cap","end")+T(200,yg+50,"N et T : action totale du parquet sur les patins","v-cap","middle");
    h=yg+58;
  } else { const yg=184;
    s+=ground(20,380,yg)+`<rect x="160" y="162" width="80" height="22" rx="8" class="v-block"/>`+T(152,158,"palet","v-cap","end");
    s+=L(254,150,322,150,"v-f","f")+T(288,142,"v","v-lab","middle");
    s+=L(200,yg,200,74,"v-n","a")+T(208,84,o.N,"v-lab a")+L(200,yg,114,yg,"v-t","c")+T(157,yg+28,"‖T‖ = ?","v-lab c","middle");
    s+=pt(200,yg,"",0,0)+T(214,yg+20,"I","v-lab s")+T(376,yg+28,"glace","v-cap","end");
    h=yg+40;
  }
  return svg(h,s,{carton:"Carton qui glisse sur un toboggan",meuble:"Meuble traîné sur un parquet",palet:"Palet qui glisse sur la glace"}[o.kind]+" : N donnée, T cherchée");
}
/* plus petit coefficient qui convient : kind "robot" (roue motrice qui pousse une charge), "table" (patin d'un pied de table poussé),
   "chariot" (chariot garé sur une rampe : la pente est dessinée avec tan α = r) ; r : rapport ‖T‖/‖N‖ donné par le PFS */
function fxf_choixf(o){
  const rl=`‖T‖/‖N‖ = ${nf(o.r)}`; let s="";
  if(o.kind==="robot"){ const yg=188;
    s+=ground(20,380,yg)+`<rect x="56" y="96" width="162" height="50" rx="8" class="v-body"/>`+T(182,118,"robot","v-cap","middle");
    s+=`<rect x="218" y="104" width="96" height="84" class="v-block"/>`+T(266,150,"charge","v-cap","middle");
    s+=L(190,146,194,yg-12)+`<circle cx="194" cy="${yg-12}" r="12" class="v-wheel"/>`;
    s+=`<circle cx="110" cy="${yg-40}" r="40" class="v-wheel"/><circle cx="110" cy="${yg-40}" r="31" class="v-wheel"/>`+piv(110,yg-40);
    s+=T(64,160,"roue","v-cap","end")+T(64,174,"motrice","v-cap","end")+L(300,40,368,40,"v-f","f")+T(334,32,"v","v-lab","middle");
    s+=L(110,yg,110,68,"v-n","a")+T(118,78,"N","v-lab a")+L(110,yg,166,yg,"v-t","c")+T(152,yg-8,"T","v-lab c","middle");
    s+=pt(110,yg,"",0,0)+T(110,yg+28,rl,"v-lab s","middle");
  } else if(o.kind==="table"){ const yg=188;
    s+=ground(20,380,yg)+`<rect x="84" y="90" width="234" height="12" rx="2" class="v-body"/>`;
    s+=`<rect x="100" y="102" width="12" height="76" class="v-body"/><rect x="282" y="102" width="12" height="76" class="v-body"/>`;
    s+=`<rect x="94" y="178" width="24" height="10" rx="3" class="v-block"/><rect x="276" y="178" width="24" height="10" rx="3" class="v-block"/>`;
    s+=L(20,96,78,96,"v-f","f")+T(22,86,"F","v-lab")+T(200,82,"table","v-cap","middle")+T(306,186,"patin","v-cap");
    s+=L(288,yg,288,62,"v-n","a")+T(296,72,"N","v-lab a")+L(288,yg,224,yg,"v-t","c")+T(232,yg-8,"T","v-lab c");
    s+=pt(288,yg,"",0,0)+T(288,yg+28,rl,"v-lab s","middle");
  } else { const a=deg(Math.atan(o.r)), sn=Math.sin(rad(a)), I=[214,176], R=fxf_rep(I,a,1), P=R.P, lo=P(-Math.min(170,62/sn),0);
    s+=fxf_sol(lo,P(Math.min(170,150/sn),0),R.n)+L(lo[0],lo[1],lo[0]+150,lo[1],"v-dash");
    s+=fxf_poly([P(-48,22),P(48,22),P(48,58),P(-48,58)],"v-body")+L(...P(-48,58),...P(-62,92))+L(...P(-68,90),...P(-56,95));
    [-30,30].forEach(x=>{ const c=P(x,11); s+=`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="11" class="v-wheel"/>`; });
    const Nt=P(0,112), Tt=P(76,0), tl=P(70,22);
    s+=L(...I,...Nt,"v-n","a")+T(Nt[0]-8,Nt[1]+4,"N","v-lab a","end")+L(...I,...Tt,"v-t","c")+T(tl[0],tl[1],"T","v-lab c");
    s+=pt(I[0],I[1],"",0,0)+T(306,202,rl,"v-lab s","middle")+T(306,220,"chariot garé sur la rampe","v-cap","middle");
  }
  return svg(o.kind==="chariot"?254:228,s,{robot:"Roue motrice d'un robot qui pousse une charge",table:"Table poussée : patin d'un pied",chariot:"Chariot garé sur une rampe"}[o.kind]+" : composantes N et T au contact");
}
/* cône d'adhérence (demi-angle phi), action R du sol inclinée de alpha sur la normale, composantes N et T ; sd : côté où penche R ; glis : le solide glisse */
function fxf_coneNT(o){
  const cx=200, cy=204, sd=o.sd, a=rad(o.alpha), f=rad(o.phi), Lc=166, Rl=148;
  let s=ground(30,370,cy)+L(cx,cy,cx,26,"v-dash")+T(cx+sd*6,24,"normale","v-cap",sd>0?"start":"end");
  const xl=cx-Lc*Math.sin(f), xr=cx+Lc*Math.sin(f), yt=cy-Lc*Math.cos(f);
  s+=`<path d="M${cx} ${cy} L${xl.toFixed(1)} ${yt.toFixed(1)} A${Lc} ${Lc} 0 0 1 ${xr.toFixed(1)} ${yt.toFixed(1)} Z" class="v-cone"/>`;
  s+=multi(sd>0?xl-4:xr+4,yt-18,["cône","d'adhérence"],"v-cap",sd>0?"end":"start");
  const Rx=cx+sd*Rl*Math.sin(a), Ry=cy-Rl*Math.cos(a);
  s+=L(Rx,Ry,cx,Ry,"v-dash")+L(Rx,Ry,Rx,cy,"v-dash");
  s+=L(cx,cy,cx,Ry,"v-n","a")+L(cx,cy,Rx,cy,"v-t","c")+L(cx,cy,Rx,Ry,"v-vec","k");
  s+=T(cx-sd*8,(cy+Ry)/2+5,"N","v-lab a",sd>0?"end":"start")+T((cx+Rx)/2,cy+26,"T","v-lab c","middle")+T(Rx+sd*8,Ry+4,"R","v-lab",sd>0?"start":"end");
  const ra=o.alpha<15?112:86;   /* étiquette de α dans l'angle, plus loin de I quand l'angle est petit */
  s+=fxf_arc(cx,cy,64,90,90-sd*o.alpha)+T(cx+sd*ra*Math.sin(a/2),cy-ra*Math.cos(a/2)+5,"α","v-lab","middle");
  s+=fxf_arc(cx,cy,120,90,90+sd*o.phi)+T(cx-sd*134*Math.sin(f/2),cy-134*Math.cos(f/2)+5,"φ","v-lab c","middle");
  if(o.glis) s+=L(cx-sd*72,cy-14,cx-sd*142,cy-14,"v-f","f")+T(cx-sd*107,cy-22,"glissement","v-cap","middle");
  s+=pt(cx,cy,"",0,0)+T(cx-sd*12,cy+24,"I","v-lab s","middle");
  return svg(240,s,"Cône d'adhérence, action R du sol et ses composantes N et T");
}
/* trois contacts d'un robot de manutention : 1 roue motrice / sol, 2 mors / pièce, 3 carton / plateau incliné de th3 degrés */
function fxf_3contacts(o){
  let s=""; const W=126;
  [8,137,266].forEach((x0,i)=>{ s+=`<rect x="${x0}" y="6" width="${W}" height="206" rx="6" class="v-box"/>`+numLab(x0+18,26,String(i+1)); });
  { const x0=8, yg=166, c=x0+60;
    s+=ground(x0+8,x0+W-8,yg)+`<circle cx="${c}" cy="${yg-28}" r="28" class="v-wheel"/>`+piv(c,yg-28);
    s+=L(c,yg,c,yg-86,"v-n","a")+T(c+8,yg-74,"N","v-lab a")+L(c,yg,c+46,yg,"v-t","c")+T(c+46,yg-8,"T","v-lab c","middle")+pt(c,yg,"",0,0);
    s+=multi(x0+W/2,194,["roue motrice","sur le sol"],"v-cap","middle"); }
  { const x0=137, xc=x0+50, yi=118;
    s+=`<rect x="${x0+20}" y="44" width="30" height="120" rx="3" class="v-body"/><rect x="${xc}" y="72" width="58" height="88" rx="3" class="v-block"/>`;
    s+=L(xc,yi,xc+46,yi,"v-n","a")+T(xc+46,yi-8,"N","v-lab a","middle")+L(xc,yi,xc,yi-64,"v-t","c")+T(xc+8,yi-52,"T","v-lab c")+pt(xc,yi,"",0,0);
    s+=multi(x0+W/2,194,["mors de pince","sur une pièce"],"v-cap","middle"); }
  { const x0=266, I=[x0+66,128], R=fxf_rep(I,o.th3,1), P=R.P, Nt=P(0,52), Tt=P(44,0);
    s+=fxf_poly([P(-52,0),P(52,0),P(52,-8),P(-52,-8)],"v-body")+fxf_poly([P(-22,0),P(22,0),P(22,32),P(-22,32)],"v-block");
    s+=L(...I,...Nt,"v-n","a")+T(Nt[0]-6,Nt[1]+4,"N","v-lab a","end")+L(...I,...Tt,"v-t","c")+T(Tt[0]-2,Tt[1]-10,"T","v-lab c","middle")+pt(I[0],I[1],"",0,0);
    s+=multi(x0+W/2,194,["carton sur un","plateau incliné"],"v-cap","middle"); }
  return svg(218,s,"Trois contacts d'un robot de manutention, avec leurs composantes N et T");
}
/* triangle de pente : on monte de p pour 100 parcourus à l'horizontale ; alab : texte de l'angle ; chair : fauteuil posé sur la rampe */
function fxf_triangle(o){
  const p=o.p, t=p/100, a=deg(Math.atan(t)), B=Math.min(260,170/t), H=B*t, x0=196-B/2, yb=Math.max(H+50,120), ra=Math.max(50,16/t);
  let s=fxf_poly([[x0,yb],[x0+B,yb],[x0+B,yb-H]],"v-body")+L(x0+B-12,yb,x0+B-12,yb-12,"v-thin")+L(x0+B-12,yb-12,x0+B,yb-12,"v-thin");
  s+=T(x0+B/2,yb+22,"100","v-lab","middle")+T(x0+B+8,yb-H/2+5,nf(p,0),"v-lab")+T(x0,26,`rampe : pente de ${p} %`,"v-cap");
  s+=fxf_arc(x0,yb,ra,0,a)+T(x0+ra+6,yb-6,o.alab,o.chair?"v-lab":"v-lab c");
  if(o.chair){ const R=fxf_rep([x0+0.45*B,yb-0.45*H],a,1), P=R.P, c=P(-10,16), w=P(22,5);
    s+=`<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="16" class="v-wheel"/><circle cx="${w[0].toFixed(1)}" cy="${w[1].toFixed(1)}" r="5" class="v-wheel"/>`;
    s+=L(...P(-18,30),...P(22,30))+L(...P(-18,30),...P(-24,62))+L(...P(20,30),...P(22,10))+L(...P(-24,62),...P(-32,60))+piv(c[0],c[1]); }
  return svg(Math.max(150,yb+30),s,`Rampe de pente ${p} % : on monte de ${p} pour 100 à l'horizontale`);
}
/* roue : composantes N et T de l'action du sol, de longueurs proportionnelles à leurs normes ; d : sens de T */
function fxf_rouefaute(o){
  const yg=200, x=190, r=58, cy=yg-r, d=o.d, ln=136, lt=ln*o.Tv/o.Nv;
  let s=ground(30,370,yg)+`<circle cx="${x}" cy="${cy}" r="${r}" class="v-wheel"/><circle cx="${x}" cy="${cy}" r="${r-10}" class="v-wheel"/>`+piv(x,cy);
  s+=L(x,yg,x,yg-ln,"v-n","a")+T(x+8,yg-ln+12,`‖N‖ = ${nf(o.Nv,0)} N`,"v-lab a");
  s+=L(x,yg,x+d*lt,yg,"v-t","c")+T(x+d*4,yg+28,`‖T‖ = ${nf(o.Tv,0)} N`,"v-lab c",d>0?"start":"end");
  s+=pt(x,yg,"",0,0)+T(x-d*12,yg+20,"I","v-lab s","middle")+T(370,yg+28,`f = ${nf(o.f)}`,"v-cap","end");
  return svg(240,s,"Roue : composantes N et T de l'action du sol au contact I");
}

/* ======================================================================
   SÉRIE 1 — Repérer N et T
   ====================================================================== */
const S1N1=[
/* 1. flèches N, T, R sur le bloc poussé */
()=>{ const k=rnd(["N","T","R"]), p=rnd([1,-1]), nums=shuffle([1,2,3]), arrows=[{k:"N",n:nums[0]},{k:"T",n:nums[1]},{k:"R",n:nums[2]}];
  const good=arrows.find(a=>a.k===k).n, side=p>0?"droite":"gauche", opp=p>0?"gauche":"droite";
  const q={N:"Quelle flèche représente la composante <b>normale N</b> de l'action du sol sur le bloc ?",T:"Quelle flèche représente la composante <b>tangentielle T</b> de l'action du sol sur le bloc ?",R:"Quelle flèche représente l'<b>action totale R</b> du sol sur le bloc ?"}[k];
  const expl={N:"N est perpendiculaire au plan de contact et dirigée vers le solide isolé : le sol pousse le bloc.",
    T:`T est dans le plan de contact et s'oppose au glissement envisagé. F pousse le bloc vers la ${side}, donc T est dirigée vers la ${opp}.`,
    R:`${F(V("R")+" = "+V("N")+" + "+V("T"))} : c'est la diagonale construite sur ${V("N")} et ${V("T")}. Elle penche vers la ${opp}, du côté opposé au glissement envisagé.`}[k];
  return {fig:sBloc({push:p,arrows}),ctx:"Le bloc est immobile, poussé par l'effort F. I est le point de contact avec le sol.",q,type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3"],ok:good-1,expl}; },
/* 2. sens de T sur le bloc poussé */
()=>{ const p=rnd([1,-1]);
  return {fig:sBloc({push:p,q:true}),ctx:"Le bloc est immobile, poussé par l'effort F.",q:"Dans quel sens est la composante tangentielle <b>T</b> de l'action du sol en I ?",type:"ch",ch:["← vers la gauche","→ vers la droite","↑ vers le haut","↓ vers le bas"],ok:p>0?0:1,
    expl:`Sans frottement, F ferait glisser le bloc vers la ${p>0?"droite":"gauche"}. T s'oppose à ce glissement envisagé : elle est dirigée vers la ${p>0?"gauche":"droite"}.`}; },
/* 3. relation à la limite du glissement */
()=>{ const phi=rnd([25,30,35]), m=mc("‖T‖ = f·‖N‖",["‖T‖ < f·‖N‖","‖T‖ > f·‖N‖","‖N‖ = f·‖T‖"]);
  return {fig:sCone({alpha:phi,phi}),q:"À la <b>limite du glissement</b>, quelle relation est vraie ?",type:"ch",...m,expl:`À la limite, R est sur le bord du cône : ${F("‖T‖ = f·‖N‖")}, la plus grande valeur possible de T. On garde cette relation pendant le glissement.`}; },
/* 4. relation en adhérence */
()=>{ const phi=rnd([25,30,35]), m=mc("‖T‖ ≤ f·‖N‖",["‖T‖ = f·‖N‖","‖T‖ ≥ f·‖N‖","‖T‖ = 0"]);
  return {fig:sCone({alpha:phi-rnd([10,14,17]),phi}),q:"Le solide <b>ne glisse pas</b>. Quelle relation peut-on écrire ?",type:"ch",...m,expl:`En adhérence, T peut prendre toute valeur jusqu'à f·‖N‖ : c'est une inégalité, ${F("‖T‖ ≤ f·‖N‖")}. On n'écrit l'égalité qu'à la limite.`}; },
/* 5. plan incliné : N n'est pas verticale */
()=>{ const k=rnd(["N","T","R"]), nums=shuffle([1,2,3]), th=rnd([0.44,0.48,0.52]);
  const lab={N:"la composante normale <b>N</b> de l'action du plan sur le colis",T:"la composante tangentielle <b>T</b> de l'action du plan sur le colis",R:"l'action totale <b>R</b> du plan sur le colis"}[k];
  const good=nums[["N","T","R"].indexOf(k)];
  const expl={N:"N est perpendiculaire au plan de contact, donc perpendiculaire à la pente (elle n'est pas verticale), et dirigée vers le colis : le plan le repousse.",
    T:"T est dans le plan de contact, donc parallèle à la pente. Sans frottement, le colis glisserait vers le bas : T s'oppose à ce glissement envisagé, elle est dirigée vers le haut de la pente.",
    R:`Le colis est en équilibre sous deux actions, son poids P et R : ${F("R = −P")}, donc R est verticale, vers le haut. C'est bien la diagonale construite sur N et T.`}[k];
  return {fig:fx_adh_plan({th,arrows:nums,txt:"colis"}),ctx:"Le colis est immobile sur le plan incliné. Il n'est soumis qu'à son poids P et à l'action R du plan. Les trois flèches partent du point de contact I.",
    q:`Sur le plan incliné, quelle flèche représente ${lab} ?`,type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3"],ok:good-1,expl}; },
/* 6. contact parfait : sur la figure, quelle flèche représente R ? */
()=>{ const c=rnd([{k:"piston",s:"Un piston coulisse dans un cylindre incliné bien lubrifié",act:"de la paroi du cylindre sur le piston",sup:"la paroi"},
    {k:"luge",s:"Une luge descend une piste verglacée",act:"de la piste sur la luge",sup:"la piste"},
    {k:"curseur",s:"Un curseur glisse le long d'une tige inclinée bien graissée",act:"de la tige sur le curseur",sup:"la tige"}]);
  const nums=shuffle([1,2,3,4]), fig=fxf_lisse({kind:c.k,th:rnd([20,24,28]),side:rnd([1,-1]),up:c.k==="luge"?false:rnd([true,false]),nums});
  return {fig,ctx:`${c.s}. On modélise le contact comme parfait, c'est-à-dire sans frottement (f = 0). Les quatre flèches partent du point de contact I ; v donne le sens du mouvement.`,
    q:`Contact sans frottement : quelle flèche représente l'action R ${c.act} ?`,type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3","Flèche 4"],ok:nums[0]-1,
    expl:`Avec f = 0, ${F("‖T‖ ≤ f·‖N‖ = 0")} : T est nulle et R = N, perpendiculaire au plan de contact : c'est la flèche ${nums[0]}. La flèche ${nums[1]} est verticale : elle ne serait perpendiculaire au contact que si ${c.sup} était horizontale. La flèche ${nums[2]}, dans le plan de contact et opposée au mouvement, a la direction de T, nulle ici. La flèche ${nums[3]}, inclinée vers l'arrière, correspondrait à un contact avec frottement. Le cône d'adhérence se réduit à la normale (φ = arctan 0 = 0°).`}; },
/* 7. caisse au repos : T = 0 (piège f·N) */
()=>{ const m=rnd([20,30,40,50,60]), f=rnd([0.3,0.4,0.5,0.6]), P=m*g;
  const mm=mc("0 N",[`${nf(f*P,0)} N`,`${nf(P,0)} N`,`${nf(f*P/2,0)} N`]);
  return {fig:fx_adh_bloc({mass:`m = ${m} kg`,q:true}),ctx:`Une caisse de ${m} kg est posée sur un sol horizontal ; f = ${nf(f)} ; g = 9,81 m/s². Aucun effort horizontal ne s'exerce sur elle.`,
    q:"Caisse au repos : que vaut ‖T‖, composante tangentielle de l'action du sol ?",type:"ch",...mm,
    expl:`Rien ne tend à faire glisser la caisse. Le PFS en projection horizontale donne ${F("‖T‖ = 0 N")}. f·‖N‖ = ${nf(f)} × ${nf(P,0)} ≈ ${nf(f*P,0)} N est seulement la valeur maximale que T pourrait atteindre : T vient de l'équilibre, pas de f·‖N‖.`}; },
/* 8. norme de R à partir de N et T */
()=>{ const Nv=rnd([300,400,500,600,800,1000,1200]), k=rnd([0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.6,0.75]), Tv=Math.round(k*Nv/10)*10, R=Math.hypot(Nv,Tv);
  return {fig:sBloc({push:1,named:true,Nv:`${nf(Nv,0)} N`,Tv:`${nf(Tv,0)} N`}),ctx:`Le bloc est immobile. Au point de contact I : ‖N‖ = ${nf(Nv,0)} N et ‖T‖ = ${nf(Tv,0)} N.`,
    q:"Calcule la norme de l'action totale R du sol sur le bloc.",type:"num",ans:R,tolR:0.02,unit:"N",
    expl:`${F(V("R")+" = "+V("N")+" + "+V("T"))} avec ${V("N")} ⟂ ${V("T")} : ‖R‖ = √(‖N‖² + ‖T‖²) = √(${nf(Nv,0)}² + ${nf(Tv,0)}²) = ${F(`${r3(R)} N`)}. Piège : on n'additionne pas les normes (${nf(Nv+Tv,0)} N).`}; },
/* 9. f = tan φ */
()=>{ const phi=rnd([14,17,19,22,24,27,31,35,38]), f=tanD(phi);
  return {fig:fN(sCone({alpha:phi-10,phi}),[`φ = ${phi}°`]),ctx:`Le cône d'adhérence d'un contact a un demi-angle au sommet φ = ${phi}°.`,q:"Calcule le coefficient d'adhérence f de ce contact.",type:"num",ans:f,tolA:0.006,unit:"",
    expl:`${F("f = tan φ")} = tan ${phi}° = ${F(r3(f))}.`}; },
/* 10. T max = f·N */
()=>{ const c=rnd([{k:"robot",s:"Une roue motrice de robot, en caoutchouc, appuie sur un carrelage sec",sol:"carrelage sec",n:[30,40,45,60,75],f:[0.8]},
    {k:"patin",s:"Le patin d'un meuble qu'on pousse appuie sur un parquet",sol:"parquet",n:[120,150,180,250],f:[0.3,0.4]},
    {k:"trott",s:"La roue avant d'une trottinette, freinée, appuie sur la route",sol:"route",n:[350,420,480,520],f:[0.6,0.7]}]);
  const Nv=rnd(c.n), f=rnd(c.f), Tm=f*Nv;
  return {fig:fxf_tmax({kind:c.k,N:`‖N‖ = ${nf(Nv,0)} N`,sol:c.sol,f}),ctx:`${c.s} : ‖N‖ = ${nf(Nv,0)} N ; f = ${nf(f)}.`,q:"Calcule l'effort tangentiel maximal ‖T‖max que ce contact peut transmettre sans glisser.",type:"num",ans:Tm,tolR:0.02,unit:"N",
    expl:`L'adhérence impose ‖T‖ ≤ f·‖N‖, donc ${F("‖T‖max = f·‖N‖")} = ${nf(f)} × ${nf(Nv,0)} = ${F(`${r3(Tm)} N`)}. Au-delà, le contact glisse.`}; },
/* 11. tiroir qui glisse */
()=>{ const d=rnd([1,-1]), dir=d>0?"droite":"gauche", opp=d>0?"gauche":"droite";
  return {fig:fx_adh_tiroir({d}),q:(d>0?"On tire le tiroir vers soi":"On pousse le tiroir pour le fermer")+" : il glisse sur sa glissière. Dans quel sens est T, action de la glissière sur le tiroir ?",type:"ch",
    ch:["← vers la gauche","→ vers la droite","↑ vers le haut","T est nulle"],ok:d>0?0:1,
    expl:`Le tiroir glisse vers la ${dir} par rapport à la glissière : c'est un glissement réel. T s'oppose à la vitesse de glissement : elle est dirigée vers la ${opp}. En glissement, ${F("‖T‖ = f·‖N‖")}.`}; }
];

const S1N2=[
/* 1. cône : adhérence, limite ou impossible */
()=>{ const phi=rnd([25,30,35]), st=rnd([0,1,2]), alpha=st===0?phi-rnd([10,13,16]):st===1?phi:phi+rnd([9,12]);
  const f=tanD(phi), t=tanD(alpha);
  return {fig:sCone({alpha,phi}),data:`φ = ${phi}° (f = tan φ ≈ ${r3(f)}) · α = ${alpha}°`,q:"L'action R du sol est dessinée avec le cône d'adhérence. Que peut-on dire du contact ?",type:"ch",
    ch:["Adhérence : ‖T‖ < f·‖N‖","Limite du glissement : ‖T‖ = f·‖N‖","Impossible : ‖T‖ > f·‖N‖"],ok:st,
    expl:["α < φ : R est à l'intérieur du cône, le contact adhère.","α = φ : R est sur le bord du cône, le contact est à la limite du glissement (ou glisse).","α > φ : R serait hors du cône. C'est impossible : le solide glisse et R se place sur le bord du cône."][st]+` tan α ≈ ${r3(t)} et f ≈ ${r3(f)}.`}; },
/* 2. roue motrice ou roue freinée */
()=>{ const ch=["→ vers l'avant","← vers l'arrière","↑ vers le haut","T est nulle"];
  if(rnd([0,1])){ const v=rnd(["Vélo : la roue arrière est motrice et le vélo accélère vers la droite.","Robot : la roue arrière est motrice et le robot démarre vers la droite."]);
    return {fig:sRoue({mode:"motrice"}),q:`${v} Dans quel sens est T, action du sol sur la roue en I ?`,type:"ch",ch,ok:0,
      expl:"Sous l'effet du couple moteur, le point de la roue en contact tend à glisser vers l'arrière (la roue patinerait). T s'oppose à ce glissement : elle est dirigée vers l'avant. C'est la force motrice."}; }
  const v=rnd(["Trottinette : on freine la roue avant et la trottinette roule vers la droite.","Vélo : on freine la roue avant et le vélo roule vers la droite."]);
  return {fig:sRoue({mode:"freinee"}),q:`${v} Dans quel sens est T, action du sol sur la roue en I ?`,type:"ch",ch,ok:1,
    expl:"Le frein ralentit la rotation : le point de contact tend à glisser vers l'avant. T s'y oppose : elle est dirigée vers l'arrière. C'est l'effort de freinage."}; },
/* 3. véhicule à l'arrêt sur une rampe */
()=>{ const p=rnd([6,8,10,12,15]), v=rnd(["Le robot est à l'arrêt, freiné,","Le fauteuil est immobile, roues bloquées,"]);
  const m=mc("Vers le haut de la pente",["Vers le bas de la pente","Perpendiculaire à la pente","T est nulle"]);
  return {fig:sPente({p,q:true}),q:`${v} sur une rampe de ${p} %. Dans quel sens est la composante tangentielle T de l'action du sol sur les roues ?`,type:"ch",...m,
    expl:"Sans frottement, il glisserait vers le bas de la pente. T s'oppose à ce glissement envisagé : elle est dirigée vers le haut de la pente."}; },
/* 4. courroie sur poulie motrice ou réceptrice */
()=>{ const dir=rnd([1,-1]), motG=rnd([true,false]), at=rnd(["mot","rec"]);
  return {fig:fx_adh_courroie({dir,motG,at}),ctx:"Transmission par poulies et courroie : la poulie motrice est entraînée par un moteur, la poulie réceptrice entraîne une machine. La courroie adhère sur les deux poulies.",
    q:`Au point I de la poulie ${at==="mot"?"motrice":"réceptrice"}, dans quel sens est T, action de la poulie sur la courroie ?`,type:"ch",
    ch:["Dans le sens du déplacement de la courroie","En sens inverse du déplacement de la courroie","Vers le centre de la poulie","T est nulle"],ok:at==="mot"?0:1,
    expl:at==="mot"?"La poulie motrice entraîne la courroie : sans adhérence, elle tournerait sous la courroie, qui resterait en arrière. T s'oppose à ce glissement envisagé : elle est dans le sens du déplacement de la courroie. C'est l'effort qui tire la courroie."
      :"La poulie réceptrice résiste, car elle entraîne une machine : sans adhérence, la courroie glisserait vers l'avant sur la poulie. T s'oppose à ce glissement envisagé : elle est en sens inverse du déplacement de la courroie. Par action réciproque, la courroie entraîne la poulie."}; },
/* 5. pince : direction de T ou N, puis ‖T‖ = m·g/2 */
()=>{ const k=rnd(["T","N"]), m=rnd([0.4,0.5,0.8,1.2,1.5,2]), Tv=m*g/2, fig=fN(fx_adh_pince(),[`m = ${nf(m)} kg`]);
  const q1={fig,ctx:`La pince tient un objet de ${nf(m)} kg immobile entre deux mors verticaux. On étudie l'action du mors gauche sur l'objet, au point I.`,
    q:`Quelle est la direction et le sens de la composante ${k==="T"?"tangentielle T":"normale N"} de l'action du mors gauche sur l'objet ?`,type:"ch",
    ch:["Verticale, vers le haut","Verticale, vers le bas","Horizontale, vers l'objet","Horizontale, vers le mors"],ok:k==="T"?0:2,
    expl:k==="T"?"Sous l'effet de son poids, l'objet tend à glisser vers le bas entre les mors. T est dans le plan de contact (vertical) et s'oppose à ce glissement : elle est verticale, vers le haut. C'est elle qui porte l'objet."
      :"N est perpendiculaire au plan de contact (vertical), donc horizontale, et dirigée vers le solide isolé : le mors pousse l'objet. C'est l'effort de serrage."};
  const q2={fig,ctx:`Objet de ${nf(m)} kg tenu immobile par deux mors symétriques ; g = 9,81 m/s².`,q:"Calcule ‖T‖, composante tangentielle exercée par chacun des deux mors.",type:"num",ans:Tv,tolR:0.02,unit:"N",
    expl:`Les N sont horizontales : seules les deux composantes T, verticales, équilibrent le poids. PFS vertical : 2·‖T‖ − m·g = 0, d'où ${F(`‖T‖ = m·g / 2 = ${r3(Tv)} N`)}.`};
  return [q1,q2]; },
/* 6. échelle contre un mur */
()=>{ const th=rnd([60,65,70,75]), v=rnd(["TA","TB","NB"]);
  const d={TA:{q:"au pied A, dans quel sens est la composante tangentielle T de l'action du sol sur l'échelle ?",ok:0,e:"Si l'échelle glissait, son pied A partirait en s'éloignant du mur. T, dans le plan du sol, s'oppose à ce glissement envisagé : elle est dirigée vers le mur."},
    TB:{q:"en haut B, dans quel sens est la composante tangentielle T de l'action du mur sur l'échelle ?",ok:2,e:"Si l'échelle glissait, son sommet B descendrait le long du mur. T, dans le plan du mur (vertical), s'oppose à ce glissement envisagé : elle est dirigée vers le haut."},
    NB:{q:"en haut B, dans quel sens est la composante normale N de l'action du mur sur l'échelle ?",ok:1,e:"N est perpendiculaire au plan de contact (le mur vertical) : elle est horizontale, dirigée vers le solide isolé. Le mur repousse l'échelle : N s'éloigne du mur."}}[v];
  return {fig:fN(fx_adh_echelle({th,q:v==="TA"?"A":"B"}),[`θ = ${th}°`]),ctx:`Une échelle est appuyée contre un mur, inclinée de θ = ${th}° sur le sol. Elle est immobile ; ni le sol ni le mur ne sont parfaitement lisses.`,
    q:"Échelle contre un mur : "+d.q,type:"ch",ch:["Vers le mur (←)","En s'éloignant du mur (→)","Vers le haut (↑)","Vers le bas (↓)"],ok:d.ok,expl:d.e}; },
/* 7. marche : action de la planche sur le pied, puis action réciproque */
()=>{ const d=rnd([1,-1]);
  const q1={fig:fx_adh_pied({d}),ctx:"Une personne marche sur une planche posée au sol. On étudie le pied d'appui au moment où il pousse pour avancer (flèche : sens de la marche).",
    q:"Au moment de la poussée, dans quel sens est T, action de la planche sur la chaussure ?",type:"ch",...mc("Vers l'avant (sens de la marche)",["Vers l'arrière","Verticale, vers le haut","T est nulle"]),
    expl:"Pour avancer, la jambe pousse le pied vers l'arrière : sans adhérence (sur de la glace), la chaussure glisserait vers l'arrière. T s'oppose à ce glissement envisagé : elle est dirigée vers l'avant. C'est cette action du sol qui fait avancer le marcheur."};
  const q2={fig:fx_adh_pied({d,roll:true}),ctx:"La planche est maintenant posée sur des rouleaux : elle roule sur le sol sans frottement.",
    q:"Quand le pied pousse pour avancer, dans quel sens la planche part-elle ?",type:"ch",...mc("Vers l'arrière",["Vers l'avant","Elle ne bouge pas"]),
    expl:"Actions réciproques : la chaussure exerce sur la planche une action tangentielle opposée à T, donc vers l'arrière. Rien ne retient la planche : elle part vers l'arrière."};
  return [q1,q2]; },
/* 8. décomposer R connaissant ‖R‖ et α */
()=>{ const R=rnd([400,500,650,800,1200,1500]), a=rnd([12,15,18,21,24,28]), Nv=R*Math.cos(rad(a)), Tv=R*Math.sin(rad(a));
  const fig=fN(sCone({alpha:a,phi:null}),[`‖R‖ = ${nf(R,0)} N`,`α = ${a}°`]), ctx=`L'action R du sol sur le solide a pour norme ‖R‖ = ${nf(R,0)} N ; elle est inclinée de α = ${a}° par rapport à la normale au contact.`;
  return [{fig,ctx,q:"Décompose R : calcule sa composante normale ‖N‖.",type:"num",ans:Nv,tolR:0.02,unit:"N",
      expl:`N est la projection de R sur la normale : ${F("‖N‖ = ‖R‖·cos α")} = ${nf(R,0)} × cos ${a}° = ${F(`${r3(Nv)} N`)}.`},
    {fig,ctx,q:"Calcule sa composante tangentielle ‖T‖.",type:"num",ans:Tv,tolR:0.02,unit:"N",
      expl:`T est la projection de R sur le plan de contact : ${F("‖T‖ = ‖R‖·sin α")} = ${nf(R,0)} × sin ${a}° = ${F(`${r3(Tv)} N`)}. Vérification : ‖T‖/‖N‖ = tan α ≈ ${r3(tanD(a))}.`}]; },
/* 9. influence de f et de N : deux caisses */
()=>{ let mA,fA,mB,fB,TA,TB;
  do{ mA=rnd([30,40,50,60,80]); mB=rnd([30,40,50,60,80]); fA=rnd([0.3,0.4,0.5,0.6,0.7]); fB=rnd([0.3,0.4,0.5,0.6,0.7]); TA=fA*mA*g; TB=fB*mB*g; }
  while(mA===mB||fA===fB||(mA-mB)*(fA-fB)>0||!loin(TA,TB,0.08));
  const data=table(["Caisse","Masse","f caisse/sol"],[["A",`${mA} kg`,nf(fA)],["B",`${mB} kg`,nf(fB)]]);
  const ctx="Deux caisses posées sur un sol horizontal. On les pousse horizontalement. g = 9,81 m/s².", fo={mA,fA,mB,fB};
  return [{fig:fxf_caisses({...fo,q:"A"}),data,ctx,q:"Calcule l'effort tangentiel maximal que le sol peut exercer sur la caisse A avant qu'elle glisse.",type:"num",ans:TA,tolR:0.02,unit:"N",
      expl:`PFS vertical : ‖N‖ = m·g. Donc ${F("‖T‖max = f·‖N‖ = f·m·g")} = ${nf(fA)} × ${mA} × 9,81 = ${F(`${r3(TA)} N`)}.`},
    {fig:fxf_caisses({...fo,q:"F"}),data,ctx:ctx+` ‖T‖max(A) = ${r3(TA)} N.`,q:"Laquelle des deux caisses faut-il pousser le plus fort pour la mettre en mouvement ?",type:"ch",ch:["La caisse A","La caisse B","Il faut le même effort"],ok:TA>TB?0:1,
      expl:`Il faut dépasser f·m·g. Caisse A : ${r3(TA)} N ; caisse B : ${nf(fB)} × ${mB} × 9,81 = ${r3(TB)} N. La caisse ${TA>TB?"A":"B"} demande le plus grand effort : ce n'est ni f seul ni la masse seule qui compte, mais le produit f·‖N‖.`}]; },
/* 10. quelle direction de R est possible ? */
()=>{ const phi=rnd([25,30,35]), slip=rnd([1,-1]), nums=shuffle([1,2,3]);
  const aIn=phi-rnd([8,11,14]), aWrong=phi-rnd([6,10,14]), aOut=phi+rnd([12,15]);
  const arr=[{a:-slip*aIn,n:nums[0]},{a:slip*aWrong,n:nums[1]},{a:-slip*aOut,n:nums[2]}];
  const side=slip>0?"droite":"gauche", opp=slip>0?"gauche":"droite";
  return {fig:fx_adh_cone3({phi,slip,arr}),ctx:`Le bloc tend à glisser vers la ${side} (glissement envisagé), mais il reste immobile. Le cône d'adhérence est tracé au point de contact I.`,
    q:"Quelle flèche peut représenter l'action R du sol sur le bloc ?",type:"ch",ch:["Flèche 1","Flèche 2","Flèche 3"],ok:nums[0]-1,
    expl:`R doit rester dans le cône (adhérence : α ≤ φ) et pencher vers la ${opp}, car T s'oppose au glissement envisagé. Flèche ${nums[0]} : correcte. Flèche ${nums[1]} : dans le cône, mais penchée du côté du glissement (T serait dans le mauvais sens). Flèche ${nums[2]} : hors du cône, impossible sans glissement.`}; }
];

const S1N3=[
/* 1. piège : T vient de l'équilibre, pas de f·N */
()=>{ const f=rnd([0.5,0.6]), Nv=rnd([200,250,300]), Fv=rnd([30,40,50,60]), lim=Math.round(f*Nv);
  const m=mc(`${Fv} N`,[`${lim} N`,`${Nv} N`,"0 N"]);
  return {fig:sBloc({push:1,Flab:`F = ${Fv} N`}),ctx:`Le bloc reste immobile. ‖N‖ = ${Nv} N et f = ${nf(f)}.`,q:"Le bloc poussé reste immobile : que vaut ‖T‖ ?",type:"ch",...m,
    expl:`Le bloc ne bouge pas : l'équilibre (PFS en projection horizontale) impose ${F(`‖T‖ = ‖F‖ = ${Fv} N`)}. f·‖N‖ = ${lim} N est seulement la valeur maximale que T pourrait atteindre avant le glissement.`}; },
/* 2. demi-angle du cône à partir de f */
()=>{ const f=rnd([0.3,0.5,0.7,0.8,1]), phi=Math.round(atanD(f));
  const pool=[11,17,22,27,31,35,39,42,45,50,58,63,70].filter(a=>Math.abs(a-phi)>=5);
  const m=mc(`${phi}°`,shuffle(pool).slice(0,3).sort((a,b)=>a-b).map(a=>`${a}°`));
  return {fig:sCone({alpha:Math.max(phi-12,5),phi}),q:`Le coefficient de frottement vaut f = ${nf(f)}. Que vaut le demi-angle φ du cône d'adhérence ?`,type:"ch",...m,
    expl:`f = tan φ, donc ${F(`φ = arctan ${nf(f)} ≈ ${phi}°`)}. Plus f est grand, plus le cône est ouvert.`}; },
/* 3. influence de f et de N sur l'effort maximal */
()=>{ const V=[
    {c:"Sur route mouillée, f passe de 0,8 à 0,4 ; ‖N‖ ne change pas.",ok:"Il est divisé par 2",w:["Il est multiplié par 2","Il ne change pas","Il est divisé par 4"],e:"f est divisé par 2, donc T_max aussi. C'est pour cela que les roues patinent ou se bloquent plus facilement sur sol mouillé."},
    {c:"On leste le robot : ‖N‖ sur la roue motrice double ; le sol ne change pas.",ok:"Il est multiplié par 2",w:["Il est divisé par 2","Il ne change pas","Il est multiplié par 4"],e:"f ne dépend que des matériaux en contact ; ‖N‖ double, donc T_max double. Lester une roue motrice améliore sa motricité."},
    {c:"Sur une plaque de verglas, f passe de 0,8 à 0,2 ; ‖N‖ ne change pas.",ok:"Il est divisé par 4",w:["Il est divisé par 2","Il ne change pas","Il est multiplié par 4"],e:"f est divisé par 4, donc T_max aussi : la roue patine au moindre effort."},
    {c:"Le sol passe de f = 0,6 à f = 0,3 et, en même temps, la charge sur la roue double.",ok:"Il ne change pas",w:["Il est multiplié par 2","Il est divisé par 2","Il est multiplié par 4"],e:"f est divisé par 2 et ‖N‖ multiplié par 2 : le produit f·‖N‖ ne change pas."}];
  const v=rnd(V), m=mc(v.ok,v.w);
  return {fig:sRoue({mode:"motrice"}),ctx:v.c,q:"Que devient l'effort tangentiel maximal que la roue peut transmettre au sol ?",type:"ch",...m,expl:`${F("T_max = f·‖N‖")}. ${v.e}`}; },
/* 4. ABS */
()=>{ const m=mc("C'est là que l'effort de freinage T est maximal : ‖T‖ = f·‖N‖",["Pour que T soit nulle et que les pneus s'usent moins","Pour augmenter la composante normale N","Parce que f augmente quand la roue glisse"]);
  return {fig:sVoiture(),q:"Pourquoi l'ABS maintient-il les roues juste à la limite du glissement pendant un freinage d'urgence ?",type:"ch",...m,
    expl:"À la limite, l'effort tangentiel atteint f·‖N‖, sa valeur maximale : la décélération est la plus forte possible, et les roues qui tournent encore gardent la voiture dirigeable. En pratique, le coefficient de frottement en glissement est plus faible que le coefficient d'adhérence : une roue bloquée freine moins et ne guide plus le véhicule."}; },
/* 5. pince : effort de serrage minimal */
()=>{ const mat=rnd([{n:"mors en caoutchouc sur un bocal en verre",f:0.5},{n:"mors en acier sur une pièce en acier",f:0.15},{n:"mors en caoutchouc sur une boîte en carton",f:0.6},{n:"mors en plastique sur une pièce en aluminium",f:0.3}]);
  let m,Nmin,Nd;
  do{ m=rnd([0.3,0.5,0.8,1,1.5,2]); Nmin=m*g/(2*mat.f); Nd=rnd([10,15,20,25,30,40,50,60,80,100,120]); }while(!loin(Nd,Nmin,0.08)||Nd>3*Nmin||Nd<Nmin/3);
  const fig=fN(fx_adh_pince(),[`m = ${nf(m)} kg`,`f = ${nf(mat.f)}`]), ctx=`Une pince à deux mors tient un objet de ${nf(m)} kg (${mat.n}, f = ${nf(mat.f)}). g = 9,81 m/s².`, ok=Nd>=Nmin;
  return [{fig,ctx,q:"Quel effort de serrage minimal ‖N‖min chaque mors doit-il exercer pour que l'objet ne glisse pas ?",type:"num",ans:Nmin,tolR:0.02,unit:"N",
      expl:`PFS vertical : 2·‖T‖ = m·g, soit ‖T‖ = ${r3(m*g/2)} N par mors. Adhérence : ‖T‖ ≤ f·‖N‖, donc ${F("‖N‖ ≥ m·g / (2·f)")} = ${nf(m)} × 9,81 / (2 × ${nf(mat.f)}) = ${F(`${r3(Nmin)} N`)}.`},
    {fig,ctx:ctx+` ‖N‖min = ${r3(Nmin)} N.`,q:`L'actionneur serre chaque mors avec ‖N‖ = ${Nd} N. L'objet est-il tenu ?`,type:"ch",ch:["Oui : ‖N‖ ≥ ‖N‖min, l'objet adhère","Non : ‖N‖ < ‖N‖min, l'objet glisse entre les mors"],ok:ok?0:1,
      expl:ok?`${Nd} N ≥ ${r3(Nmin)} N : T nécessaire = ${r3(m*g/2)} N reste inférieur à f·‖N‖ = ${r3(mat.f*Nd)} N.`:`${Nd} N < ${r3(Nmin)} N : f·‖N‖ = ${r3(mat.f*Nd)} N ne suffit pas à fournir ‖T‖ = ${r3(m*g/2)} N. Il faut serrer plus ou choisir des mors plus adhérents.`}]; },
/* 6. traction par une corde inclinée : N ≠ m·g et T ≠ f·N */
()=>{ let m,b,Fv,f,Nv,Tv;
  do{ m=rnd([20,30,40,50]); b=rnd([20,25,30,35,40]); f=rnd([0.5,0.6,0.7]); Fv=rnd([60,80,100,120,150]); Nv=m*g-Fv*Math.sin(rad(b)); Tv=Fv*Math.cos(rad(b)); }while(Nv<=0.3*m*g||Tv>0.85*f*Nv);
  const fig=fx_adh_bloc({beta:b,Flab:`F = ${Fv} N`,mass:`m = ${m} kg`});
  const ctx=`On tire une caisse (m = ${m} kg) avec une corde inclinée de β = ${b}° au-dessus de l'horizontale : ‖F‖ = ${Fv} N. f = ${nf(f)} ; g = 9,81 m/s². La caisse reste immobile.`;
  return [{fig,ctx,q:"Calcule ‖N‖, composante normale de l'action du sol sur la caisse.",type:"num",ans:Nv,tolR:0.02,unit:"N",
      expl:`PFS en projection verticale : ‖N‖ + ‖F‖·sin β − m·g = 0, d'où ${F("‖N‖ = m·g − ‖F‖·sin β")} = ${r3(m*g)} − ${Fv} × sin ${b}° = ${F(`${r3(Nv)} N`)}. Piège : ‖N‖ n'est pas égale à m·g, la corde soulage le sol.`},
    {fig,ctx:ctx+` ‖N‖ = ${r3(Nv)} N.`,q:"Calcule ‖T‖, composante tangentielle de l'action du sol.",type:"num",ans:Tv,tolR:0.02,unit:"N",
      expl:`PFS en projection horizontale : ${F("‖T‖ = ‖F‖·cos β")} = ${Fv} × cos ${b}° = ${F(`${r3(Tv)} N`)}. La caisse adhère : T vient de l'équilibre, pas de f·‖N‖ (qui vaudrait ${r3(f*Nv)} N).`}]; },
/* 7. roue libre à vitesse constante : T = 0 */
()=>{ const c=rnd([{k:"velo",s:"Un vélo roule à vitesse constante sur une route horizontale.",r:"la roue avant du vélo"},{k:"voiture",s:"Une voiture à traction avant roule à vitesse constante sur une route horizontale.",r:"une roue arrière de la voiture"},{k:"robot",s:"Un robot à deux roues motrices arrière roule à vitesse constante sur un sol horizontal.",r:"la roue folle avant du robot"}]);
  const m=mc("T est nulle",["T est dirigée vers l'avant","T est dirigée vers l'arrière, avec ‖T‖ = f·‖N‖","T est dirigée vers l'arrière, avec ‖T‖ < f·‖N‖"]);
  return {fig:fxf_rouefolle({kind:c.k}),ctx:c.s,q:`On isole ${c.r}, ni motrice ni freinée. On néglige la résistance au roulement et le frottement dans son axe. Que peut-on dire de T, action du sol sur cette roue ?`,type:"ch",...m,
    expl:"La roue tourne à vitesse constante : la somme des moments en son centre est nulle. L'action de l'axe passe par le centre, N aussi (elle est verticale, sous le centre) ; seule T a un moment, ‖T‖ × rayon. Il est nul, donc T = 0. Une roue libre ne transmet pas d'effort tangentiel : seules les roues motrices ou freinées en transmettent."}; },
/* 8. roue bloquée sans ABS : glissement réel */
()=>{ const v=rnd(["d'une voiture","d'une trottinette","d'un vélo"]);
  const m=mc("‖T‖ = f·‖N‖, dirigée vers l'arrière",["‖T‖ < f·‖N‖, dirigée vers l'arrière","‖T‖ = f·‖N‖, dirigée vers l'avant","T est nulle, car la roue ne tourne plus"]);
  return {fig:sRoue({mode:"freinee"}),ctx:"Ici, f désigne le coefficient de frottement en glissement, plus faible en pratique que le coefficient d'adhérence.",q:`Freinage trop fort, sans ABS : la roue avant ${v} se bloque et glisse sur la route. Quelles sont les caractéristiques de T, action de la route sur la roue ?`,type:"ch",...m,
    expl:`La roue bloquée glisse vers l'avant sur la route : c'est un glissement réel, donc ${F("‖T‖ = f·‖N‖")} (R sur le bord du cône), avec f le coefficient de frottement en glissement, plus faible en pratique que le coefficient d'adhérence. T s'oppose à la vitesse de glissement : elle est dirigée vers l'arrière. La roue bloquée freine donc moins qu'une roue à la limite de l'adhérence et ne guide plus le véhicule : c'est ce blocage que l'ABS évite.`}; },
/* 9. le cône ne dépend pas de N */
()=>{ const c=rnd(["On remplit une caisse posée sur le sol : ‖N‖ double.","On leste un robot : la composante normale ‖N‖ sur ses roues double.","Un passager monte dans la capsule : ‖N‖ sur chaque roue augmente de 50 %."]);
  const m=mc("Il ne change pas : φ ne dépend que des matériaux en contact",["Il augmente comme ‖N‖","Il diminue quand ‖N‖ augmente","Il augmente un peu, car R est plus grande"]);
  return {fig:fN(sCone({alpha:14,phi:30}),[/50 %/.test(c)?"‖N‖ : + 50 %":"‖N‖ × 2"]),ctx:c,q:"Que devient le demi-angle φ du cône d'adhérence ?",type:"ch",...m,
    expl:`${F("tan φ = f")} ne dépend que des matériaux et de l'état des surfaces. Quand ‖N‖ augmente, ‖T‖max = f·‖N‖ augmente dans la même proportion : le rapport ‖T‖max/‖N‖ = f ne change pas, donc le cône non plus. Seule la longueur possible de R change.`}; },
/* 10. plan incliné et effort F parallèle à la pente : le sens de T dépend de F */
()=>{ let m,a,f,Fv,Pt,Pn;
  do{ m=rnd([10,15,20,25,30]); a=rnd([15,20,25,30]); f=rnd([0.5,0.6,0.7]); Pt=m*g*Math.sin(rad(a)); Pn=m*g*Math.cos(rad(a)); Fv=Math.round(Pt*rnd([0.4,0.6,0.75,1.3,1.5,1.7])/5)*5; }
  while(Fv<=0||!loin(Fv,Pt,0.12)||Math.abs(Fv-Pt)>0.85*f*Pn);
  const up=Fv<Pt, Tv=Math.abs(Fv-Pt), fig=fx_adh_plan({th:rad(a),F:"F",P:true,q:true,lab:`α = ${a}°`});
  const ctx=`Un bloc de ${m} kg est maintenu immobile sur un plan incliné de α = ${a}° par un effort F = ${Fv} N parallèle à la pente, vers le haut. f = ${nf(f)} ; g = 9,81 m/s².`;
  return [{fig,ctx,q:"Plan incliné et effort F : dans quel sens est T, composante tangentielle de l'action du plan sur le bloc ?",type:"ch",ch:["Vers le haut de la pente","Vers le bas de la pente","T est nulle"],ok:up?0:1,
      expl:up?`Composante du poids le long de la pente : m·g·sin α = ${r3(Pt)} N, plus grande que F = ${Fv} N. Sans frottement, le bloc descendrait : T s'oppose à ce glissement envisagé, elle est dirigée vers le haut.`
        :`F = ${Fv} N est plus grand que m·g·sin α = ${r3(Pt)} N. Sans frottement, le bloc monterait : T s'oppose à ce glissement envisagé, elle est dirigée vers le bas de la pente. Le sens de T dépend donc de F.`},
    {fig,ctx,q:"Calcule ‖T‖.",type:"num",ans:Tv,tolR:0.02,unit:"N",
      expl:`PFS en projection sur la pente : ${F("‖T‖ = |F − m·g·sin α|")} = |${Fv} − ${r3(Pt)}| = ${F(`${r3(Tv)} N`)}. Ce n'est pas f·‖N‖ = ${r3(f*Pn)} N : le bloc adhère, T vient de l'équilibre.`}]; },
/* 11. graphe ‖T‖ en fonction de F */
()=>{ const order=shuffle(["ok","const","lin"]), ok=order.indexOf("ok");
  return {fig:fx_adh_graphes({order}),ctx:"Une caisse est posée sur un sol horizontal. On la pousse horizontalement avec un effort F qui augmente lentement depuis 0. Elle se met à glisser quand F atteint f·‖N‖.",
    q:"Quel graphe représente ‖T‖ en fonction de F ?",type:"ch",ch:["Graphe 1","Graphe 2","Graphe 3"],ok,
    expl:`Tant que la caisse adhère, l'équilibre impose ${F("‖T‖ = F")} : la courbe monte comme F. Quand F atteint f·‖N‖, T ne peut plus augmenter : la caisse glisse et ${F("‖T‖ = f·‖N‖")} reste constante. C'est le graphe ${ok+1}. Le graphe constant oublie que T vient de l'équilibre ; la droite oublie la limite f·‖N‖.`}; }
];

/* ======================================================================
   SÉRIE 2 — Comparer T/N à f
   ====================================================================== */
const S2N1=[
/* 1. rapport T/N puis conclusion */
()=>{ const Nv=rnd([800,1200,1500,2000,2400]); let f,r,Tv;
  do{ f=rnd([0.3,0.4,0.5,0.6]); r=rnd([.15,.2,.25,.3,.35,.42,.45,.52,.55,.65]); Tv=Math.round(r*Nv/10)*10; }while(Math.abs(Tv/Nv-f)<0.04);
  const ratio=Tv/Nv, adh=ratio<f, fig=sBloc({push:1,named:true,Nv:`${nf(Nv,0)} N`,Tv:`${nf(Tv,0)} N`});
  return [{fig,ctx:`Au contact I : ‖T‖ = ${nf(Tv,0)} N et ‖N‖ = ${nf(Nv,0)} N.`,q:"Calcule le rapport ‖T‖ / ‖N‖.",type:"num",ans:ratio,tolA:0.006,unit:"",expl:`‖T‖/‖N‖ = ${nf(Tv,0)} / ${nf(Nv,0)} = ${F(r3(ratio))}`},
    {fig,ctx:`‖T‖/‖N‖ = ${r3(ratio)}. Le coefficient d'adhérence vaut f = ${nf(f)}.`,q:"Le contact adhère-t-il ?",type:"ch",ch:["Oui : ‖T‖/‖N‖ < f, il adhère","Non : ‖T‖/‖N‖ > f, il glisse"],ok:adh?0:1,
      expl:adh?`${r3(ratio)} < ${nf(f)} : l'inégalité ‖T‖ ≤ f·‖N‖ est vérifiée, le contact adhère.`:`${r3(ratio)} > ${nf(f)} : il faudrait ‖T‖ > f·‖N‖, c'est impossible. Le contact glisse.`}]; },
/* 2. lire un tableau de coefficients */
()=>{ const rows=shuffle(ADH_ROWS).slice(0,4), tgt=rnd(rows), wet=rnd([0,1]), val=wet?tgt.m:tgt.s;
  const others=[...new Set(rows.flatMap(r=>[r.s,r.m]).filter(v=>v!==val))];
  const m=mc(nf(val),shuffle(others).slice(0,3).map(v=>nf(v)));
  return {data:table(["Contact","f sec","f mouillé"],rows.map(r=>[r.c,nf(r.s),nf(r.m)])),q:`${wet?tgt.dm:tgt.ds}. Quel coefficient d'adhérence lis-tu dans le tableau ?`,type:"ch",...m,
    expl:`Ligne « ${tgt.c} », colonne « ${wet?"f mouillé":"f sec"} » : ${F(`f = ${nf(val)}`)}. Choisis la ligne qui nomme les deux matériaux en contact, puis la colonne qui décrit l'état de la surface.`}; },
/* 3. question de cours sur figure : quelle comparaison ? */
()=>{ const phi=rnd([25,30,35]), V=[
    {alpha:phi-rnd([9,12,15]),q:"Sur la figure, R reste à l'intérieur du cône d'adhérence : le contact adhère. Quelle condition traduit cette adhérence ?",ok:"‖T‖ / ‖N‖ ≤ f",w:["‖N‖ / ‖T‖ ≤ f","‖T‖ / ‖N‖ ≥ f","‖T‖ · ‖N‖ ≤ f"],
      e:`R est dans le cône : α ≤ φ, donc tan α ≤ tan φ. Or, dans le rectangle construit sur N et T, ${F("tan α = ‖T‖/‖N‖")}, et f = tan φ. Adhérence : ${F("‖T‖/‖N‖ ≤ f")}, soit ‖T‖ ≤ f·‖N‖. On divise T par N, jamais l'inverse.`},
    {alpha:phi-rnd([8,11,14]),q:"Sur la figure, R est inclinée de α sur la normale et f = tan φ. Comparer tan α à f revient à comparer :",ok:"l'angle α au demi-angle φ du cône",w:["l'angle α à 45°","‖N‖ à ‖T‖","‖R‖ à ‖N‖"],
      e:`f = tan φ et tan est croissante entre 0° et 90° : ${F("tan α ≤ f ⇔ α ≤ φ")}. Le contact adhère si R reste dans le cône. Sur la figure, tan α = ‖T‖/‖N‖.`},
    {alpha:phi,glis:true,q:"Sur la figure, le solide glisse : R est sur le bord du cône. Quelle relation peut-on écrire ?",ok:"‖T‖ / ‖N‖ = f",w:["‖T‖ / ‖N‖ < f","‖T‖ / ‖N‖ > f","‖T‖ = 0"],
      e:`En glissement, R est sur le bord du cône : α = φ, donc ${F("‖T‖ = f·‖N‖")}, soit ‖T‖/‖N‖ = tan φ = f, avec T opposée à la vitesse de glissement. ‖T‖/‖N‖ > f est impossible : R ne sort jamais du cône.`}];
  const v=rnd(V), m=mc(v.ok,v.w);
  return {fig:fxf_coneNT({alpha:v.alpha,phi,sd:rnd([1,-1]),glis:v.glis}),ctx:"R est l'action du sol sur le solide, N et T ses composantes normale et tangentielle. Le cône d'adhérence a pour demi-angle φ, avec f = tan φ.",q:v.q,type:"ch",...m,expl:v.e}; },
/* 4. pente en % : tan α puis α */
()=>{ const p=rnd([5,6,8,10,12,15,18,20,25]), t=p/100, a=atanD(t), fig=sPente({p}), ctx=`Une rampe d'accès a une pente de ${p} %.`;
  return [{fig,ctx,q:"Que vaut tan α, où α est l'angle de la rampe avec l'horizontale ?",type:"num",ans:t,tolA:0.006,unit:"",
      expl:`Une pente de ${p} % monte de ${p} m pour 100 m parcourus à l'horizontale : ${F(`tan α = ${p}/100 = ${r3(t)}`)}.`},
    {fig,ctx,q:"Calcule l'angle α en degrés.",type:"num",ans:a,tolR:0.02,unit:"°",
      expl:`α = arctan ${r3(t)} = ${F(`${r3(a)}°`)}. Ne confonds pas la pente en % et l'angle en degrés.`}]; },
/* 5. angle en degrés → pente en % */
()=>{ const a=rnd([3,4,6,7,9,11,14,17]), p=100*tanD(a), v=rnd(["La route d'accès d'un parking","Une route de montagne","La rampe de chargement d'un camion"]);
  return {fig:sPente({th:Math.min(Math.atan(2*tanD(a)),0.42),lab:`α = ${a}°`}),ctx:`${v} est inclinée de α = ${a}° sur l'horizontale.`,q:"Exprime sa pente en %.",type:"num",ans:p,tolR:0.02,unit:"%",
    expl:`${F("pente = 100 × tan α")} = 100 × tan ${a}° = ${F(`${r3(p)} %`)}.`}; },
/* 6. glissement : T = f·N */
()=>{ const c=rnd([{k:"carton",s:"Un carton glisse sur le toboggan d'un centre de tri",n:[40,60,80,120],f:[0.3,0.35,0.4]},{k:"meuble",s:"Un meuble est traîné sur le parquet : ses patins glissent",n:[200,300,400,500],f:[0.3,0.4,0.5]},{k:"palet",s:"Un palet glisse sur la glace",n:[1.5,2,3,4],f:[0.03,0.05,0.08]}]);
  const Nv=rnd(c.n), f=rnd(c.f), Tv=f*Nv;
  return {fig:fxf_glisse({kind:c.k,N:`‖N‖ = ${nf(Nv)} N`}),ctx:`${c.s}. ‖N‖ = ${nf(Nv)} N et f = ${nf(f)}.`,q:"Le contact glisse : calcule ‖T‖, composante tangentielle de l'action du support.",type:"num",ans:Tv,tolR:0.02,unit:"N",
    expl:`Le contact glisse : R est sur le bord du cône et ${F("‖T‖ = f·‖N‖")} = ${nf(f)} × ${nf(Nv)} = ${F(`${r3(Tv)} N`)}. T est opposée à la vitesse de glissement.`}; },
/* 7. comparer α et φ */
()=>{ let a,phi; do{ phi=rnd([17,22,27,31,35]); a=rnd([8,12,15,19,24,26,29,33,38,42]); }while(Math.abs(a-phi)<3);
  const adh=a<phi;
  return {fig:fN(sCone({alpha:a,phi:null}),[`α = ${a}°`,`cône d'adhérence : φ = ${phi}°`]),ctx:`L'action R du sol est inclinée de α = ${a}° sur la normale. Le cône d'adhérence du contact a un demi-angle φ = ${phi}°.`,
    q:"Compare l'inclinaison α de R au demi-angle φ du cône. Le contact adhère-t-il ?",type:"ch",ch:["Oui : α < φ, R est dans le cône","Non : α > φ, R devrait sortir du cône : le solide glisse"],ok:adh?0:1,
    expl:adh?`α = ${a}° < φ = ${phi}° : R est à l'intérieur du cône, ${F("‖T‖ < f·‖N‖")}, le contact adhère.`:`α = ${a}° > φ = ${phi}° : il faudrait ‖T‖ > f·‖N‖. C'est impossible, le solide glisse.`}; },
/* 8. φ = arctan f */
()=>{ const c=rnd(ADH_ROWS), wet=rnd([0,1]), f=wet?c.m:c.s, phi=atanD(f);
  return {fig:sCone({alpha:Math.max(phi-8,3),phi}),ctx:`Contact ${c.c.toLowerCase()}, surface ${wet?"mouillée":"sèche"} : f = ${nf(f)}.`,q:"Calcule le demi-angle φ du cône d'adhérence, en degrés.",type:"num",ans:phi,tolR:0.02,unit:"°",
    expl:`${F("f = tan φ")}, donc φ = arctan ${nf(f)} = ${F(`${r3(phi)}°`)}.`}; },
/* 9. plus petit coefficient qui convient */
()=>{ const FS=[0.1,0.15,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9]; let r,cands,okv;
  do{ r=rnd([0.12,0.18,0.23,0.27,0.34,0.37,0.44,0.46,0.53,0.57,0.64,0.66,0.75]); const above=FS.filter(v=>v>r), below=FS.filter(v=>v<r); okv=above[0];
    cands=[...shuffle(below).slice(0,rnd([0,1,2,3])),okv,...shuffle(above.slice(1)).slice(0,rnd([0,1,2,3]))]; }while(okv==null||FS.some(v=>Math.abs(v-r)<0.03*r)||cands.length<3||cands.length>5);
  cands.sort((x,y)=>x-y);
  const sys=rnd([{k:"robot",s:"Pour la roue motrice d'un robot qui pousse une charge à vitesse constante"},{k:"table",s:"Pour le patin d'un pied de table qu'on pousse"},{k:"chariot",s:"Pour les roues d'un chariot garé sur une rampe"}]);
  return {fig:fxf_choixf({kind:sys.k,r}),ctx:`${sys.s}, le PFS donne ‖T‖/‖N‖ = ${nf(r)}.`,q:"Quel est le plus petit coefficient d'adhérence, parmi ceux proposés, qui évite le glissement ?",type:"ch",ch:cands.map(v=>nf(v)),ok:cands.indexOf(okv),
    expl:`Il faut ${F(`f ≥ ‖T‖/‖N‖ = ${nf(r)}`)}. Parmi les valeurs proposées, la plus petite qui convient est f = ${nf(okv)}. Les valeurs inférieures à ${nf(r)} ne permettent pas l'adhérence.`}; },
/* 10. hypothèse d'immobilité : adhère, limite ou glisse */
()=>{ const st=rnd([0,1,2]), Nv=rnd([200,300,400,500,600,800]), f=rnd([0.2,0.3,0.4,0.5,0.6]), lim=Math.round(f*Nv);
  const Tv=st===1?lim:st===0?Math.round(lim*rnd([0.5,0.6,0.7,0.8])/5)*5:Math.round(lim*rnd([1.2,1.3,1.5])/5)*5;
  return {fig:sBloc({push:rnd([1,-1]),named:true,Nv:`${nf(Nv,0)} N`,Tv:`${nf(Tv,0)} N`}),ctx:`Le bloc est poussé par l'effort F. On le suppose immobile : le PFS donne alors ‖T‖ = ${Tv} N et ‖N‖ = ${Nv} N. Le coefficient d'adhérence vaut f = ${nf(f)}.`,q:"Que conclus-tu de cette hypothèse d'immobilité ?",type:"ch",
    ch:["Elle est vérifiée : le solide adhère (‖T‖ < f·‖N‖)","Le solide est juste à la limite du glissement (‖T‖ = f·‖N‖)","Elle est fausse : le solide glisse (‖T‖ > f·‖N‖ est impossible)"],ok:st,
    expl:`f·‖N‖ = ${nf(f)} × ${Nv} = ${lim} N : c'est la plus grande valeur possible de ‖T‖. `+[`‖T‖ = ${Tv} N < ${lim} N : l'hypothèse est vérifiée, le solide adhère.`,`‖T‖ = ${Tv} N = f·‖N‖ : le solide est à la limite du glissement.`,`‖T‖ = ${Tv} N > ${lim} N : le support ne peut pas fournir cet effort. L'hypothèse est fausse, le solide glisse et alors ‖T‖ = f·‖N‖ = ${lim} N.`][st]}; }
];

const S2N2=[
/* 1. tan α puis conclusion */
()=>{ let a,f; do{ a=rnd([12,15,18,22,25,28,32]); f=rnd([0.3,0.4,0.5,0.6]); }while(Math.abs(tanD(a)-f)<0.04);
  const t=tanD(a), adh=t<f, phi=Math.round(atanD(f));
  return [{fig:fN(sCone({alpha:a,phi:null}),[`α = ${a}°`]),ctx:`L'action R du sol est inclinée de α = ${a}° par rapport à la normale au contact.`,q:"Calcule tan α.",type:"num",ans:t,tolA:0.006,unit:"",expl:`tan ${a}° = ${F(r3(t))}. C'est aussi le rapport ‖T‖/‖N‖.`},
    {fig:sCone({alpha:a,phi}),ctx:`tan α = ${r3(t)} ; coefficient de frottement f = ${nf(f)}.`,q:"Le contact adhère-t-il ?",type:"ch",ch:["Oui : tan α < f, R reste dans le cône","Non : tan α > f, R sortirait du cône"],ok:adh?0:1,
      expl:`f = tan φ, donc comparer tan α à f revient à comparer α à φ ≈ ${phi}°. ${adh?"α < φ : le contact adhère.":"α > φ : le contact glisse."}`}]; },
/* 2. robot à l'arrêt sur une rampe : T/N = p/100 */
()=>{ const want=rnd([true,false]); let p,fw; do{ p=rnd([6,8,10,12,15,18,24,28,35]); fw=rnd([0.2,0.3]); }while((p/100<fw)!==want||!loin(p/100,fw,0.05));
  const t=p/100, adh=t<fw;
  return [{fig:sPente({p}),ctx:`Le robot est à l'arrêt, freiné, sur une rampe de ${p} %. Seuls agissent son poids et l'action du sol.`,q:"Robot à l'arrêt sur la rampe : que vaut le rapport ‖T‖ / ‖N‖ ?",type:"num",ans:t,tolA:0.006,unit:"",
      expl:`Le PFS donne ‖T‖ = m·g·sin α et ‖N‖ = m·g·cos α, donc ‖T‖/‖N‖ = tan α = pente / 100 = ${F(r3(t))}.`},
    {fig:sPente({p}),ctx:`Rampe de ${p} % : ‖T‖/‖N‖ = ${r3(t)}.`,q:`Sur le sol le plus glissant, f = ${nf(fw)}. Le robot reste-t-il immobile ?`,type:"ch",ch:["Oui, il reste immobile","Non, il glisse"],ok:adh?0:1,
      expl:adh?`${r3(t)} < ${nf(fw)} : ‖T‖ ≤ f·‖N‖, pas de glissement.`:`${r3(t)} > ${nf(fw)} : il faudrait ‖T‖ > f·‖N‖, le robot glisse.`}]; },
/* 3. φ à partir de f, puis comparaison avec l'angle de la rampe */
()=>{ let f,a; do{ f=rnd([0.2,0.3,0.4,0.5,0.6]); a=rnd([8,10,12,14,18,20,24,28]); }while(!loin(tanD(a),f,0.05));
  const phi=atanD(f), adh=a<phi, fig=sPente({th:rad(a),lab:`α = ${a}°`});
  const ctx=`Un chariot, toutes roues bloquées, est posé sur une rampe inclinée de α = ${a}°. Coefficient d'adhérence roues/rampe : f = ${nf(f)}.`;
  return [{fig,ctx,q:"Chariot sur la rampe : calcule le demi-angle φ du cône d'adhérence.",type:"num",ans:phi,tolR:0.02,unit:"°",expl:`${F("φ = arctan f")} = arctan ${nf(f)} = ${F(`${r3(phi)}°`)}.`},
    {fig,ctx:ctx+` φ = ${r3(phi)}°.`,q:"Le chariot reste-t-il immobile ?",type:"ch",ch:["Oui : α < φ","Non : α > φ, il glisse"],ok:adh?0:1,
      expl:`À l'arrêt, R = −P est verticale : elle fait avec la normale à la rampe l'angle α de la pente. ${adh?`α = ${a}° < φ = ${r3(phi)}° : R reste dans le cône, le chariot tient.`:`α = ${a}° > φ = ${r3(phi)}° : R sortirait du cône, le chariot glisse.`}`}]; },
/* 4. trois contacts : lequel glisse ? */
()=>{ let rows,idx;
  do{ idx=rnd([0,1,2]); rows=[0,1,2].map(i=>{ const Nv=rnd([200,300,400,500,600,800,1000]), f=rnd([0.2,0.3,0.4,0.5,0.6,0.8]); const r=i===idx?f*rnd([1.15,1.25,1.4]):f*rnd([0.55,0.7,0.85]); return {Nv,f,Tv:Math.round(r*Nv/5)*5}; }); }
  while(rows.some((x,i)=>i===idx?x.Tv/x.Nv<=1.08*x.f:x.Tv/x.Nv>=0.92*x.f));
  return {fig:fxf_3contacts({th3:atanD(rows[2].Tv/rows[2].Nv)}),data:table(["Contact","‖T‖ nécessaire","‖N‖","f"],rows.map((x,i)=>[`Contact ${i+1}`,`${nf(x.Tv,0)} N`,`${nf(x.Nv,0)} N`,nf(x.f)])),
    ctx:"Pour trois contacts d'un robot de manutention (figure), le PFS donne l'effort tangentiel nécessaire à l'équilibre.",q:"Lequel de ces trois contacts ne peut pas adhérer ?",type:"ch",ch:["Contact 1","Contact 2","Contact 3","Aucun"],ok:idx,
    expl:"On compare ‖T‖/‖N‖ à f : "+rows.map((x,i)=>`contact ${i+1} : ${r3(x.Tv/x.Nv)} ${x.Tv/x.Nv>x.f?">":"<"} ${nf(x.f)}`).join(" ; ")+`. Seul le contact ${idx+1} a ‖T‖/‖N‖ > f : il glisse. Le plus grand ‖T‖ n'est pas forcément celui qui glisse.`}; },
/* 5. pousser un objet : f·N puis conclusion */
()=>{ const c=rnd([{s:"Un robot de manutention pousse un carton",o:"le carton",m:[8,10,12,15,20]},{s:"Un déménageur pousse un meuble",o:"le meuble",m:[40,50,60,80]}]); let m,f,Fv,lim;
  do{ m=rnd(c.m); f=rnd([0.3,0.4,0.5,0.6]); lim=f*m*g; Fv=Math.round(lim*rnd([0.6,0.75,0.85,1.15,1.3])/5)*5; }while(Fv<5||!loin(Fv,lim,0.08));
  const glisse=Fv>lim, ctx=`${c.s} de ${m} kg sur un sol horizontal. f = ${nf(f)} ; g = 9,81 m/s².`;
  return [{fig:sBloc({push:1,mass:`m = ${m} kg`}),ctx,q:"Calcule la valeur maximale f·‖N‖ de l'effort tangentiel que le sol peut exercer.",type:"num",ans:lim,tolR:0.02,unit:"N",
      expl:`PFS vertical : ‖N‖ = m·g = ${r3(m*g)} N. ${F("f·‖N‖")} = ${nf(f)} × ${r3(m*g)} = ${F(`${r3(lim)} N`)}.`},
    {fig:sBloc({push:1,mass:`m = ${m} kg`,Flab:`F = ${Fv} N`}),ctx:ctx+` f·‖N‖ = ${r3(lim)} N.`,q:`On pousse horizontalement avec F = ${Fv} N. Que se passe-t-il ?`,type:"ch",
      ch:[`${c.o[0].toUpperCase()+c.o.slice(1)} reste immobile et ‖T‖ = F`,`${c.o[0].toUpperCase()+c.o.slice(1)} reste immobile et ‖T‖ = f·‖N‖`,`${c.o[0].toUpperCase()+c.o.slice(1)} glisse et ‖T‖ = f·‖N‖`],ok:glisse?2:0,
      expl:glisse?`F = ${Fv} N > f·‖N‖ = ${r3(lim)} N : le sol ne peut pas équilibrer F, ${c.o} glisse ; en glissement, ‖T‖ = f·‖N‖ = ${r3(lim)} N.`:`F = ${Fv} N < f·‖N‖ = ${r3(lim)} N : ${c.o} adhère. L'équilibre impose ‖T‖ = F = ${Fv} N, et non f·‖N‖.`}]; },
/* 6. α = arctan(T/N) puis comparaison avec φ */
()=>{ let Nv,Tv,phi; do{ Nv=rnd([400,500,600,800,1000,1200]); Tv=Math.round(Nv*rnd([0.15,0.2,0.28,0.35,0.42,0.5,0.6])/10)*10; phi=rnd([14,17,20,22,25,28,31]); }while(!loin(tanD(phi),Tv/Nv,0.05));
  const a=atanD(Tv/Nv), adh=a<phi, fig=sBloc({push:rnd([1,-1]),named:true,Nv:`${nf(Nv,0)} N`,Tv:`${nf(Tv,0)} N`});
  return [{fig,ctx:`Au contact I : ‖N‖ = ${nf(Nv,0)} N et ‖T‖ = ${nf(Tv,0)} N.`,q:"Calcule l'angle α entre l'action R du sol et la normale au contact.",type:"num",ans:a,tolR:0.02,unit:"°",
      expl:`${F("tan α = ‖T‖/‖N‖")} = ${nf(Tv,0)} / ${nf(Nv,0)} = ${r3(Tv/Nv)}, donc ${F(`α = ${r3(a)}°`)}.`},
    {fig,ctx:`α = ${r3(a)}°.`,q:`Le cône d'adhérence a un demi-angle φ = ${phi}°. Le contact adhère-t-il ?`,type:"ch",ch:["Oui : α < φ","Non : α > φ, le solide glisse"],ok:adh?0:1,
      expl:adh?`${r3(a)}° < ${phi}° : R est dans le cône, le contact adhère.`:`${r3(a)}° > ${phi}° : R sortirait du cône, le solide glisse.`}]; },
/* 7. tapis roulant incliné : choix du revêtement */
()=>{ let a,t; do{ a=rnd([10,12,14,18,20,22,26,28,35]); t=tanD(a); }while(t>0.8||REVET.some(r=>!loin(t,r[1],0.05)));
  const best=REVET.findIndex(r=>r[1]>t), fig=fx_adh_plan({th:rad(a),txt:"carton",lab:`α = ${a}°`});
  const data=table(["Revêtement (du moins cher au plus cher)","f carton/bande"],REVET.map(r=>[r[0],nf(r[1])]));
  const ctx=`Un tapis roulant incliné de α = ${a}° monte des cartons à vitesse constante. Sur la bande, un carton n'est soumis qu'à son poids et à l'action de la bande.`;
  return [{fig,data,ctx,q:"Calcule le rapport ‖T‖/‖N‖ au contact carton/bande.",type:"num",ans:t,tolA:0.006,unit:"",
      expl:`À vitesse constante, R = −P est verticale : elle fait l'angle α avec la normale à la bande. ${F("‖T‖/‖N‖ = tan α")} = tan ${a}° = ${F(r3(t))}.`},
    {fig,data,ctx:ctx+` ‖T‖/‖N‖ = ${r3(t)}.`,q:"Quel revêtement choisir : le moins cher qui empêche le carton de glisser ?",type:"ch",ch:REVET.map(r=>r[0]),ok:best,
      expl:`Il faut f ≥ ${r3(t)}. Le premier revêtement du tableau qui convient est « ${REVET[best][0]} » (f = ${nf(REVET[best][1])}).${best>0?` « ${REVET[best-1][0]} » (f = ${nf(REVET[best-1][1])}) est trop glissant.`:""}`}]; },
/* 8. frein à disque : glissement, T = f·N puis couple */
()=>{ const Nv=rnd([1500,2000,2500,3000,4000]), f=rnd([0.3,0.35,0.4,0.45]), rm=rnd([90,100,110,120,130]), Tv=f*Nv, C=2*Tv*rm/1000, fig=fN(fx_adh_disque(),[`‖N‖ = ${nf(Nv,0)} N`,`f = ${nf(f)}`,`r = ${rm} mm`]);
  const ctx=`Frein à disque : deux plaquettes serrent le disque, chacune avec un effort normal ‖N‖ = ${nf(Nv,0)} N. Le disque tourne : il glisse sous les plaquettes. f = ${nf(f)} ; rayon moyen de frottement r = ${rm} mm.`;
  return [{fig,ctx,q:"Calcule l'effort tangentiel ‖T‖ exercé par une plaquette sur le disque.",type:"num",ans:Tv,tolR:0.02,unit:"N",
      expl:`Il y a glissement : ${F("‖T‖ = f·‖N‖")} = ${nf(f)} × ${nf(Nv,0)} = ${F(`${r3(Tv)} N`)}.`},
    {fig,ctx:ctx+` ‖T‖ = ${r3(Tv)} N.`,q:"Calcule le couple de freinage C exercé par les deux plaquettes sur le disque.",type:"num",ans:C,tolR:0.02,unit:"N·m",
      expl:`Chaque plaquette exerce ‖T‖ à la distance r de l'axe : ${F("C = 2·‖T‖·r")} = 2 × ${r3(Tv)} × ${nf(rm/1000,3)} = ${F(`${r3(C)} N·m`)}. Convertis r en mètres.`}]; },
/* 9. piège : une pente de 100 % fait 45° */
()=>{ let p,f; do{ p=rnd([100,50,20,70,30]); f=rnd([0.5,0.6,0.8]); }while(!loin(p/100,f,0.1));
  const a=atanD(p/100), shown=`${nf(a,1)}°`;
  const wrong=[...new Set([`${nf(0.9*p,1)}°`,`${p}°`,p===100?"60°":`${nf(2*a,1)}°`])].filter(x=>x!==shown);
  const m=mc(shown,wrong), ok2=p/100<f;
  return [{fig:fxf_triangle({p,alab:"α = ?"}),q:`Une rampe a une pente de ${p} %. Quel angle α fait-elle avec l'horizontale ?`,type:"ch",...m,
      expl:`${F(`tan α = ${p}/100`)}, donc α = arctan ${nf(p/100)} = ${shown}. Une pente de 100 % monte de 100 m pour 100 m à l'horizontale : c'est 45°, pas 90°.`},
    {fig:fxf_triangle({p,alab:`α = ${shown}`,chair:true}),ctx:`Rampe de ${p} % (α = ${shown}).`,q:`Un fauteuil, roues bloquées, a un coefficient d'adhérence f = ${nf(f)} sur cette rampe. Tient-il à l'arrêt ?`,type:"ch",ch:["Oui : tan α < f","Non : tan α > f, il glisse"],ok:ok2?0:1,
      expl:`tan α = ${nf(p/100)} ${ok2?"<":">"} f = ${nf(f)} : ${ok2?"le fauteuil tient.":"le fauteuil glisse."}`}]; },
/* 10. pente maximale à partir de φ, puis exigence */
()=>{ let phi,preq; do{ phi=rnd([12,15,17,20,22,25]); preq=rnd([15,20,25,30,35,40]); }while(!loin(100*tanD(phi),preq,0.05));
  const pmax=100*tanD(phi), ok2=preq<pmax, fig=fN(sCone({alpha:phi,phi}),[`φ = ${phi}°`]);
  return [{fig,ctx:`Le cône d'adhérence roues/sol d'un robot freiné a un demi-angle φ = ${phi}°.`,q:"Calcule la pente maximale, en %, sur laquelle le robot freiné peut rester immobile.",type:"num",ans:pmax,tolR:0.02,unit:"%",
      expl:`À la limite, α = φ : ${F("pente max = 100 × tan φ")} = 100 × tan ${phi}° = ${F(`${r3(pmax)} %`)}.`},
    {fig,ctx:`Pente maximale : ${r3(pmax)} %.`,q:`Exigence : « rester immobile, freiné, sur une pente de ${preq} % ». Est-elle satisfaite ?`,type:"ch",ch:["Oui : la pente demandée est inférieure à la pente maximale","Non : la pente demandée dépasse la pente maximale"],ok:ok2?0:1,
      expl:`${preq} % ${ok2?"<":">"} ${r3(pmax)} % : ${ok2?"l'exigence est satisfaite.":"l'exigence n'est pas satisfaite, le robot glisserait."}`}]; }
];

const S2N3=[
/* 1. capsule freinée sur rail : lire la bonne ligne du tableau */
()=>{ let a,XA,t; do{ a=rnd([1.5,1.8,2.2,2.4,2.8]); XA=460*a; t=XA/2300; }while(!loin(t,0.4)||!loin(t,0.5));
  const st=t<0.4?0:t<0.5?1:2;
  const ctx=`Capsule sur rail (460 kg avec deux passagers) en freinage d'urgence, |a| = ${nf(a)} m/s². Seules les roues arrière freinent. Au contact roue arrière/rail : ‖XA‖ = m·|a| = ${nf(XA,0)} N et ZA = 2 300 N (report de charge négligé).`;
  return [{fig:sCapsule(),ctx,q:"Calcule tan α = ‖XA‖ / ZA, inclinaison de l'action du rail sur la roue.",type:"num",ans:t,tolA:0.006,unit:"",expl:`tan α = ${nf(XA,0)} / 2 300 = ${F(r3(t))}`},
    {fig:sCapsule(),data:TAB_URBAN,ctx:ctx+` tan α = ${r3(t)}.`,q:"Les roues ont un pneumatique et roulent sur un rail en acier. L'arrêt sans glissement est-il possible ?",type:"ch",
      ch:["Oui, sur rail sec et sur rail humide","Sur rail sec seulement","Ni sur rail sec, ni sur rail humide"],ok:st,
      expl:`Il faut lire la ligne « pneu sur acier » : f = 0,5 (sec) et 0,4 (humide). tan α = ${r3(t)}. `+["Il est inférieur aux deux valeurs : l'arrêt est possible dans les deux cas.","Il est inférieur à 0,5 mais supérieur à 0,4 : l'arrêt est possible sur rail sec seulement.","Il dépasse 0,5 : les roues glissent même sur rail sec."][st]+" Piège : ne pas prendre la ligne « acier sur acier »."}]; },
/* 2. fauteuil : pente maximale en % puis en degrés */
()=>{ const f=rnd([0.3,0.35,0.4,0.5,0.6]), a=atanD(f);
  return [{fig:sPente({p:Math.round(f*100),lab:"pente maximale ?"}),ctx:`Fauteuil freiné, roues bloquées. Coefficient d'adhérence roues/sol : f = ${nf(f)}.`,q:"Quelle est la pente maximale, en %, que le fauteuil peut tenir sans glisser ?",type:"num",ans:f*100,tolA:0.6,unit:"%",
      expl:`À la limite, tan α = ‖T‖/‖N‖ = f. La pente vaut 100 × tan α = ${F(`${r3(f*100)} %`)}.`},
    {fig:sCone({alpha:a,phi:a}),ctx:`Même fauteuil, f = ${nf(f)}.`,q:"Exprime cette pente maximale en degrés.",type:"num",ans:a,tolR:0.02,unit:"°",
      expl:`α_max = φ = arctan ${nf(f)} = ${F(`${r3(a)}°`)}. Sur une pente plus raide, l'action du sol devrait sortir du cône.`}]; },
/* 3. coefficient le plus défavorable, puis exigence de rampe */
()=>{ const rows=shuffle(SOLS).slice(0,3), vals=[...new Set(rows.flatMap(r=>[r.s,r.m]))], fmin=Math.min(...vals), worst=rows.filter(r=>r.m===fmin).map(r=>r.lm).join(" et ");
  let p; do{ p=rnd([10,12,15,18,20,25,30,35,40,45]); }while(!loin(p/100,fmin,0.1));
  const m=mc(nf(fmin),shuffle(vals.filter(v=>v!==fmin)).slice(0,3).map(v=>nf(v))), ok2=p/100<fmin, fig=sPente({p});
  const data=table(["Sol (roues caoutchouc)","f sec","f mouillé"],rows.map(r=>[r.n,nf(r.s),nf(r.m)]));
  return [{fig,data,ctx:"Un robot à roues en caoutchouc doit circuler sur tous les sols du tableau, secs ou mouillés.",q:"Pour vérifier le non-glissement sur tous ces sols, quel coefficient retiens-tu ?",type:"ch",...m,
      expl:`On se place dans le cas le plus défavorable : le plus petit coefficient du tableau, ${F(`f = ${nf(fmin)}`)} (${worst}). Si le robot adhère avec ${nf(fmin)}, il adhère partout.`},
    {fig,data,ctx:`Exigence : « rester immobile, freiné, sur une rampe de ${p} %, quel que soit le sol ». On retient f = ${nf(fmin)}.`,q:"L'exigence est-elle satisfaite ?",type:"ch",ch:["Oui : tan α ≤ f sur tous les sols","Non : sur le sol le plus glissant, tan α > f"],ok:ok2?0:1,
      expl:`À l'arrêt, ‖T‖/‖N‖ = tan α = ${p}/100 = ${nf(p/100)}. `+(ok2?`${nf(p/100)} < ${nf(fmin)} : le robot tient même sur le sol le plus glissant.`:`${nf(p/100)} > ${nf(fmin)} : le robot glisse sur ${worst}. L'exigence n'est pas satisfaite, même s'il tient sur les sols secs.`)}]; },
/* 4. échelle contre un mur lisse */
()=>{ let th,f,r; do{ th=rnd([55,60,65,70,75]); f=rnd([0.2,0.25,0.3,0.4]); r=1/(2*tanD(th)); }while(!loin(r,f,0.06));
  const thmin=atanD(1/(2*f)), fig=fN(fx_adh_echelle({th}),[`θ = ${th}°`]), ok=r<f;
  const ctx=`Échelle homogène posée sur le sol en A et appuyée en B contre un mur lisse (sans frottement). Elle fait l'angle θ = ${th}° avec le sol. Le PFS donne ${F("‖T_A‖/‖N_A‖ = 1 / (2·tan θ)")}.`;
  return [{fig,ctx,q:"Calcule le rapport ‖T_A‖/‖N_A‖ au pied de l'échelle.",type:"num",ans:r,tolA:0.006,unit:"",expl:`‖T_A‖/‖N_A‖ = 1 / (2 × tan ${th}°) = ${F(r3(r))}.`},
    {fig,ctx:ctx+` ‖T_A‖/‖N_A‖ = ${r3(r)}.`,q:`Coefficient d'adhérence échelle/sol : f = ${nf(f)}. L'échelle tient-elle ?`,type:"ch",ch:["Oui : ‖T_A‖/‖N_A‖ < f","Non : ‖T_A‖/‖N_A‖ > f, le pied glisse"],ok:ok?0:1,
      expl:`${r3(r)} ${ok?"<":">"} ${nf(f)} : ${ok?"le pied adhère, l'échelle tient.":"le sol ne peut pas fournir T_A, le pied de l'échelle glisse."}`},
    {fig,ctx:`Même échelle, f = ${nf(f)}.`,q:"Calcule l'angle θ minimal pour que l'échelle tienne sur ce sol.",type:"num",ans:thmin,tolR:0.02,unit:"°",
      expl:`À la limite : 1 / (2·tan θ) = f, donc tan θ = 1 / (2f) = ${r3(1/(2*f))} et ${F(`θ_min = ${r3(thmin)}°`)}. Plus l'échelle est inclinée (θ petit), plus elle risque de glisser.`}]; },
/* 5. robots de sumo : f·m·g */
()=>{ let mA,mB,fA,fB,TA,TB;
  do{ mA=rnd([1.5,2,2.5,3]); mB=rnd([1.5,2,2.5,3]); fA=rnd([0.5,0.6,0.7,0.8,0.9,1]); fB=rnd([0.5,0.6,0.7,0.8,0.9,1]); TA=fA*mA*g; TB=fB*mB*g; }while(mA===mB||(mA-mB)*(fA-fB)>=0||!loin(TA,TB,0.08));
  const data=table(["Robot","Masse","f pneus/piste"],[["A",`${nf(mA)} kg`,nf(fA)],["B",`${nf(mB)} kg`,nf(fB)]]), fig=fx_adh_sumo(), lose=TA<TB?"A":"B", heavy=mA>mB?"A":"B";
  const ctx="Deux robots de sumo se poussent face à face sur une piste horizontale. Toutes leurs roues sont motrices et leurs moteurs sont assez puissants pour faire patiner les roues ; on néglige le report de charge. g = 9,81 m/s².";
  return [{fig,data,ctx,q:"Calcule l'effort de poussée maximal que le robot A peut obtenir du sol avant que ses roues patinent.",type:"num",ans:TA,tolR:0.02,unit:"N",
      expl:`La somme des T des roues de A est limitée à f_A·ΣN = ${F("f_A·m_A·g")} = ${nf(fA)} × ${nf(mA)} × 9,81 = ${F(`${r3(TA)} N`)}.`},
    {fig,data,ctx:ctx+` Effort maximal de A : ${r3(TA)} N.`,q:"Lequel des deux robots finit par reculer, roues qui patinent ?",type:"ch",ch:["Le robot A","Le robot B"],ok:lose==="A"?0:1,
      expl:`Effort maximal de B : ${nf(fB)} × ${nf(mB)} × 9,81 = ${r3(TB)} N. Le robot dont l'effort maximal est le plus faible patine et recule : c'est le robot ${lose}, ${lose===heavy?"bien qu'il soit le plus lourd":"le plus léger, malgré ses meilleurs pneus"}. Ce n'est ni la masse seule ni f seul qui compte, mais le produit f·m·g.`}]; },
/* 6. repérer l'erreur : rapport inversé */
()=>{ let Nv,Tv,f; do{ Nv=rnd([300,400,500,600,800,1000]); Tv=Math.round(Nv*rnd([0.2,0.25,0.3,0.35,0.4])/10)*10; f=rnd([0.4,0.5,0.6,0.7]); }while(Tv/Nv>0.9*f);
  const m=mc(`Il a inversé le rapport : ‖T‖/‖N‖ = ${r3(Tv/Nv)} < f, la roue adhère`,[`Il a raison : ${r3(Nv/Tv)} > ${nf(f)}, la roue glisse`,`Il aurait dû comparer ‖T‖ à f : ${nf(Tv,0)} > ${nf(f)}, la roue glisse`]);
  return {fig:fxf_rouefaute({Nv,Tv,f,d:rnd([1,-1])}),ctx:`Au contact d'une roue : ‖N‖ = ${nf(Nv,0)} N, ‖T‖ = ${nf(Tv,0)} N, f = ${nf(f)}. Un élève écrit : « ‖N‖/‖T‖ = ${r3(Nv/Tv)} > f, donc la roue glisse ».`,q:"Que penses-tu de la conclusion de l'élève ?",type:"ch",...m,
    expl:`La condition d'adhérence est ${F("‖T‖/‖N‖ ≤ f")}. Ici ‖T‖/‖N‖ = ${nf(Tv,0)} / ${nf(Nv,0)} = ${r3(Tv/Nv)} < ${nf(f)} : la roue adhère. ‖N‖/‖T‖ est toujours supérieur à 1 dans ce cas : le comparer à f n'a aucun sens.`}; },
/* 7. piège : angle mesuré depuis le sol et non depuis la normale */
()=>{ let b,f; do{ b=rnd([62,65,68,70,72,75,78]); f=rnd([0.3,0.4,0.5,0.6]); }while(tanD(90-b)>0.94*f);
  const a=90-b, t=tanD(a), m=mc(`Il adhère : α = 90° − β = ${a}° et tan α = ${r3(t)} < ${nf(f)}`,[`Il glisse : tan β = ${r3(tanD(b))} > ${nf(f)}`,`Il glisse : β = ${b}° > φ = ${r3(atanD(f))}°`,"Il est à la limite du glissement"]);
  return {fig:fx_adh_Rsol({beta:b,side:rnd([1,-1])}),ctx:`L'action R du sol sur la roue fait un angle β = ${b}° avec le sol, c'est-à-dire avec le plan de contact. Coefficient d'adhérence : f = ${nf(f)}.`,
    q:"R repérée par rapport au sol : le contact adhère-t-il ?",type:"ch",...m,
    expl:`L'angle à comparer à φ est l'angle α entre R et la <b>normale</b> : α = 90° − β = ${a}°. ${F(`tan α = ${r3(t)} < f = ${nf(f)}`)} : R est dans le cône, le contact adhère. Utiliser β directement donne la conclusion inverse.`}; },
/* 8. deux ou quatre roues motrices sur une rampe */
()=>{ let a,f; do{ a=rnd([6,8,10,12,14,16]); f=rnd([0.3,0.4,0.5,0.6]); }while(tanD(a)>0.92*f||!loin(2*tanD(a),f,0.08));
  const t=tanD(a), r2=2*t, ok=r2<f, m=rnd([20,40,60,80]), fig=sPente({th:Math.min(Math.atan(2*t),0.42),lab:`α = ${a}°`});
  const ctx=`Un robot de ${m} kg monte une rampe de α = ${a}° à vitesse constante. Il a 4 roues ; on admet que la charge se répartit également : ‖N‖ = m·g·cos α / 2 à l'arrière. Seules les 2 roues arrière sont motrices ; les roues avant sont libres (T nulle). f = ${nf(f)}.`;
  return [{fig,ctx,q:"Pour les roues motrices, calcule le rapport ‖T‖/‖N‖ (efforts totaux sur les deux roues arrière).",type:"num",ans:r2,tolA:0.006,unit:"",
      expl:`PFS le long de la pente : ‖T_arrière‖ = m·g·sin α, car les roues avant ne transmettent rien. Perpendiculairement : ‖N_arrière‖ = m·g·cos α / 2. Donc ${F("‖T‖/‖N‖ = 2·tan α")} = 2 × tan ${a}° = ${F(r3(r2))}. La masse se simplifie.`},
    {fig,ctx:ctx+` ‖T‖/‖N‖ = ${r3(r2)}.`,q:"Les roues motrices adhèrent-elles ?",type:"ch",ch:["Oui : ‖T‖/‖N‖ < f","Non : ‖T‖/‖N‖ > f, elles patinent"],ok:ok?0:1,
      expl:`${r3(r2)} ${ok?"<":">"} ${nf(f)} : ${ok?"les roues arrière adhèrent.":"les roues arrière patinent, le robot ne monte pas."}`},
    {fig,ctx:`Même rampe, même sol (f = ${nf(f)}), mais les 4 roues sont motrices.`,q:"Que vaut maintenant le rapport ‖T‖/‖N‖ ?",type:"num",ans:t,tolA:0.006,unit:"",
      expl:`Les 4 roues se partagent ‖T‖ = m·g·sin α et ‖N‖ = m·g·cos α : ${F("‖T‖/‖N‖ = tan α")} = ${F(r3(t))} < f. Avec 4 roues motrices, toute la charge sert à l'adhérence.`}]; },
/* 9. exigence avec coefficient de sécurité */
()=>{ const want=rnd([true,false]); let p,f,k; do{ p=rnd([8,10,12,15,18,20]); f=rnd([0.2,0.25,0.3,0.4]); k=rnd([1.2,1.5,2]); }while(p/100>=0.95*f||!loin(k*p/100,f,0.06)||(f>=k*p/100)!==want);
  const fe=k*p/100, ok=f>=fe, fig=sPente({p});
  const ctx=`Exigence : « le fauteuil freiné doit tenir sur une rampe de ${p} % avec un coefficient de sécurité de ${nf(k)} : f ≥ ${nf(k)} × ‖T‖/‖N‖ ». Sur le sol le plus glissant, f = ${nf(f)}.`;
  return [{fig,ctx,q:"Calcule le coefficient d'adhérence minimal exigé.",type:"num",ans:fe,tolA:0.006,unit:"",
      expl:`À l'arrêt, ‖T‖/‖N‖ = tan α = ${p}/100 = ${nf(p/100)}. f exigé = ${nf(k)} × ${nf(p/100)} = ${F(r3(fe))}.`},
    {fig,ctx:ctx+` f exigé = ${r3(fe)}.`,q:"L'exigence est-elle satisfaite ?",type:"ch",ch:["Oui : f ≥ f exigé","Non : f < f exigé, même si le fauteuil ne glisse pas"],ok:ok?0:1,
      expl:ok?`f = ${nf(f)} ≥ ${r3(fe)} : l'exigence est satisfaite, avec la marge demandée.`:`f = ${nf(f)} < ${r3(fe)} : l'exigence n'est pas satisfaite. Pourtant ${nf(p/100)} < ${nf(f)} : le fauteuil tient, mais sans la marge de sécurité demandée.`}]; },
/* 10. α donné : dans quels cas du tableau la roue adhère-t-elle ? */
()=>{ const rows=shuffle(SOLS).slice(0,3), cases=rows.flatMap(r=>[{l:r.ls,f:r.s,sec:true},{l:r.lm,f:r.m,sec:false}]);
  let a,t; do{ a=rnd([10,14,17,20,24,27,31,35,38]); t=tanD(a); }while(cases.some(c=>!loin(t,c.f,0.05)));
  const lab=S=>{ if(S.length===0) return "Dans aucun cas"; if(S.length===cases.length) return "Dans tous les cas"; const t0=S.map(c=>c.l).join(", "); return t0[0].toUpperCase()+t0.slice(1); };
  const setAbove=x=>cases.filter(c=>c.f>x), fs=[...new Set(cases.map(c=>c.f))].sort((x,y)=>x-y);
  const good=lab(setAbove(t)), lower=fs.filter(v=>v<t), upper=fs.filter(v=>v>t), alts=[];
  if(lower.length) alts.push(lab(setAbove(lower[lower.length-1]-1e-9)));
  if(upper.length) alts.push(lab(setAbove(upper[0]+1e-9)));
  alts.push(lab(cases.filter(c=>c.sec)),"Dans tous les cas","Dans aucun cas");
  const m=mc(good,[...new Set(alts)].filter(x=>x!==good).slice(0,3));
  const data=table(["Sol (roues caoutchouc)","f sec","f mouillé"],rows.map(r=>[r.n,nf(r.s),nf(r.m)]));
  return {fig:sCone({alpha:a,phi:null}),data,ctx:`Un robot pousse une charge. Le PFS montre qu'au contact roue/sol, l'action R du sol doit être inclinée de α = ${a}° par rapport à la normale.`,
    q:"Dans quels cas du tableau la roue adhère-t-elle ?",type:"ch",...m,
    expl:`tan α = tan ${a}° = ${r3(t)}. La roue adhère si ${F(`f ≥ ${r3(t)}`)} : ${good.toLowerCase()}.`}; },
/* 11. glissement sur une goulotte : accélération */
()=>{ let a,f; do{ a=rnd([25,30,35,40]); f=rnd([0.15,0.2,0.25,0.3,0.4]); }while(tanD(a)<1.15*f);
  const acc=g*(Math.sin(rad(a))-f*Math.cos(rad(a))), fig=fx_adh_plan({th:rad(a),txt:"colis",P:true,lab:`α = ${a}°`});
  const ctx=`Un colis est lâché sans vitesse sur une goulotte inclinée de α = ${a}°. Coefficient de frottement colis/goulotte : f = ${nf(f)}. g = 9,81 m/s².`;
  const m=mc("Non : tan α > f, il glisse",["Oui : tan α < f, il reste immobile","Oui, car il est lâché sans vitesse"]);
  return [{fig,ctx,q:"Le colis peut-il rester immobile sur la goulotte ?",type:"ch",...m,
      expl:`tan ${a}° = ${r3(tanD(a))} > f = ${nf(f)} : R devrait sortir du cône d'adhérence, le colis glisse.`},
    {fig,ctx,q:"Le colis glisse : calcule son accélération le long de la goulotte.",type:"num",ans:acc,tolR:0.02,unit:"m/s²",
      expl:`Perpendiculairement à la goulotte : ‖N‖ = m·g·cos α. En glissement : ‖T‖ = f·‖N‖. PFD le long de la pente : m·a = m·g·sin α − f·m·g·cos α, d'où ${F("a = g·(sin α − f·cos α)")} = ${F(`${r3(acc)} m/s²`)}. La masse se simplifie.`}]; }
];

POOLS["meca-frottement#1"]={count:{1:4,2:4,3:3},1:S1N1,2:S1N2,3:S1N3};
POOLS["meca-frottement#2"]={count:{1:4,2:4,3:3},1:S2N1,2:S2N2,3:S2N3};
})();
