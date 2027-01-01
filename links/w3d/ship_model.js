import * as THREE from 'three';
export function buildShip(S,renderer){
const NIGHT=false,CUT=false;const ANCH=[];const R=renderer;
// ---------- random + noise
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};const RR=(a,b)=>a+rnd()*(b-a);
// ---------- textures
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t}
function grayTex(w,h,draw,rep){const t=canvasTex(w,h,draw,rep);t.colorSpace=THREE.NoColorSpace;return t}
// deck planks: map world x[-3.4,3.4], z[-13.6,13.6] to canvas
const DX=6.8,DZ=27.2,DW=1024,DH=4096,pxm=DW/DX;
function deckDraw(g,w,h,bump){const pw=.17*pxm;const cols=Math.ceil(w/pw);
 for(let i=0;i<cols;i++){const x=i*pw;const base=bump?128:[88,70,52];let z=-(i*1.37%6)*pxm;
  while(z<h){const len=(5.5+RR(-.8,.8))*pxm;const v=RR(-14,14);
   if(bump){g.fillStyle=`rgb(${128+v},${128+v},${128+v})`}else g.fillStyle=`rgb(${base[0]+v},${base[1]+v*.9},${base[2]+v*.7})`;g.fillRect(x,z,pw,len);
   // grain
   for(let k=0;k<7;k++){const gx=x+RR(2,pw-2);g.strokeStyle=bump?`rgba(80,80,80,${RR(.2,.5)})`:`rgba(40,26,14,${RR(.18,.4)})`;g.lineWidth=RR(.6,1.6);g.beginPath();g.moveTo(gx,z);
    for(let s=0;s<len;s+=20){g.lineTo(gx+Math.sin((s+z)*.01+k)*RR(.5,2.2),z+s)}g.stroke()}
   if(rnd()<.35){g.fillStyle=bump?'rgba(90,90,90,.5)':'rgba(40,26,14,.35)';g.beginPath();g.ellipse(x+pw/2,z+RR(10,len-10),RR(2,5),RR(4,9),0,0,7);g.fill()}
   // butt joint + nails
   g.fillStyle=bump?'#303030':'#1c140d';g.fillRect(x,z+len-2,pw,3);
   g.fillStyle=bump?'#e0e0e0':'#2a2c2e';for(const nz of [z+6,z+len-8]){g.fillRect(x+pw*.28,nz,3,3);g.fillRect(x+pw*.66,nz,3,3)}
   for(let b=z+pxm;b<z+len-20;b+=pxm*1.1){g.fillRect(x+pw*.28,b,2.4,2.4);g.fillRect(x+pw*.66,b,2.4,2.4)}
   z+=len}
  // tar seam
  g.fillStyle=bump?'#202020':'#16100a';g.fillRect(x+pw-2.2,0,2.4,h)}
 if(!bump){ // stains, scratches, wear
  for(let i=0;i<90;i++){const x=RR(0,w),y=RR(0,h),r=RR(20,110);const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${rnd()<.5?'30,22,14':'150,130,100'},${RR(.08,.2)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
  g.strokeStyle='rgba(190,170,140,.18)';for(let i=0;i<260;i++){const x=RR(0,w),y=RR(0,h);g.lineWidth=RR(.5,1.2);g.beginPath();g.moveTo(x,y);g.lineTo(x+RR(-30,30),y+RR(-12,12));g.stroke()}
  // worn walking lane
  const gr=g.createLinearGradient(w*.35,0,w*.65,0);gr.addColorStop(0,'rgba(170,150,120,0)');gr.addColorStop(.5,'rgba(170,150,120,.10)');gr.addColorStop(1,'rgba(170,150,120,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}}
const deckMap=canvasTex(DW,DH,(g,w,h)=>{seed=11;deckDraw(g,w,h,false);
 // baked ambient occlusion: darker along the bulwarks and at the step faces
 for(const [x0,x1,sx] of [[0,w*.10,0],[w,w*.90,w]]){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'rgba(10,6,3,.55)');gr.addColorStop(1,'rgba(10,6,3,0)');g.fillStyle=gr;g.fillRect(Math.min(x0,x1),0,Math.abs(x1-x0),h)}
 for(const zz of [(9.7-0)/27.2*h*0+((13.6-9.7)/27.2)*h,((13.6+8)/27.2)*h]){const gr=g.createLinearGradient(0,zz-46,0,zz+46);gr.addColorStop(0,'rgba(10,6,3,0)');gr.addColorStop(.5,'rgba(10,6,3,.28)');gr.addColorStop(1,'rgba(10,6,3,0)');g.fillStyle=gr;g.fillRect(0,zz-46,w,92)}
});const deckBump=grayTex(DW,DH,(g,w,h)=>{seed=11;deckDraw(g,w,h,true)});
const deckMat=new THREE.MeshStandardMaterial({map:deckMap,bumpMap:deckBump,bumpScale:1.6,roughness:.88,metalness:0});
function woodTex(col,dark,seedv,w=256,h=256){return canvasTex(w,h,(g)=>{seed=seedv;g.fillStyle=col;g.fillRect(0,0,w,h);for(let i=0;i<40;i++){g.strokeStyle=`rgba(${dark},${RR(.1,.3)})`;g.lineWidth=RR(.5,2);g.beginPath();const y=RR(0,h);g.moveTo(0,y);for(let x=0;x<w;x+=16)g.lineTo(x,y+Math.sin(x*.05+i)*RR(1,3));g.stroke()}
 for(let i=0;i<20;i++){g.fillStyle=`rgba(${dark},${RR(.05,.15)})`;g.beginPath();g.arc(RR(0,w),RR(0,h),RR(3,18),0,7);g.fill()}},true)}
const oak=new THREE.MeshStandardMaterial({map:woodTex('#6b5038','30,20,12',3),roughness:.85});
const oakL=new THREE.MeshStandardMaterial({map:woodTex('#8a6c4c','40,28,16',4),roughness:.8});
const oakD=new THREE.MeshStandardMaterial({map:woodTex('#45321f','20,12,6',5),roughness:.9});
const tarred=new THREE.MeshStandardMaterial({map:woodTex('#24201b','0,0,0',6),roughness:.7});
const iron=new THREE.MeshStandardMaterial({color:'#34383a',roughness:.75,metalness:.6,map:canvasTex(128,128,g=>{seed=8;g.fillStyle='#3a3e40';g.fillRect(0,0,128,128);for(let i=0;i<60;i++){g.fillStyle=`rgba(${rnd()<.6?'120,70,40':'20,20,20'},${RR(.1,.35)})`;g.beginPath();g.arc(RR(0,128),RR(0,128),RR(2,10),0,7);g.fill()}},true)});
const brass=new THREE.MeshStandardMaterial({color:'#a8854e',roughness:.38,metalness:.9,map:canvasTex(128,128,g=>{seed=9;g.fillStyle='#b08c55';g.fillRect(0,0,128,128);for(let i=0;i<40;i++){g.fillStyle=`rgba(${rnd()<.5?'70,90,60':'60,45,25'},${RR(.1,.35)})`;g.beginPath();g.arc(RR(0,128),RR(0,128),RR(3,14),0,7);g.fill()}},true)});
const ropeTex=canvasTex(64,256,g=>{g.fillStyle='#8c7550';g.fillRect(0,0,64,256);g.strokeStyle='rgba(50,36,20,.7)';g.lineWidth=5;for(let y=-64;y<320;y+=14){g.beginPath();g.moveTo(0,y);g.lineTo(64,y+40);g.stroke()}},true);
const rope=new THREE.MeshStandardMaterial({map:ropeTex,roughness:.95});
const tarRope=new THREE.MeshStandardMaterial({color:'#2e261c',roughness:.9});
const canvasT=canvasTex(256,256,g=>{seed=12;g.fillStyle='#d4c6a6';g.fillRect(0,0,256,256);g.globalAlpha=.25;for(let i=0;i<256;i+=3){g.fillStyle=i%6?'#bfb08e':'#e3d7bc';g.fillRect(0,i,256,1.5);g.fillRect(i,0,1.5,256)}g.globalAlpha=1;
 for(let i=0;i<12;i++){g.strokeStyle='rgba(120,105,80,.5)';g.lineWidth=RR(2,6);g.beginPath();const y=RR(0,256);g.moveTo(0,y);g.bezierCurveTo(80,y+RR(-20,20),170,y+RR(-20,20),256,y);g.stroke()}
 g.strokeStyle='rgba(110,95,70,.6)';g.setLineDash([4,4]);g.lineWidth=1.2;g.beginPath();g.moveTo(0,128);g.lineTo(256,128);g.stroke()},true);
const canvasM=new THREE.MeshStandardMaterial({map:canvasT,roughness:.95});const hammock=new THREE.MeshStandardMaterial({map:canvasT,color:'#a89a7c',roughness:.95});
const glass=new THREE.MeshPhysicalMaterial({color:'#a9c3c9',roughness:.05,metalness:0,transmission:.0,transparent:true,opacity:.55,envMapIntensity:2.5});
const blackIron=new THREE.MeshStandardMaterial({color:'#1d1f20',roughness:.6,metalness:.7});
const mats={red:new THREE.MeshStandardMaterial({color:'#8a2a22',roughness:.9}),blue:new THREE.MeshStandardMaterial({color:'#2a3f66',roughness:.9}),yel:new THREE.MeshStandardMaterial({color:'#c9a43a',roughness:.9}),white:new THREE.MeshStandardMaterial({color:'#ddd4c0',roughness:.9}),green:new THREE.MeshStandardMaterial({color:'#2f5a3a',roughness:.9}),paper:new THREE.MeshStandardMaterial({color:'#e2d6b6',roughness:.95}),leather:new THREE.MeshStandardMaterial({color:'#5a2a1a',roughness:.7})};
// ---------- helpers
const add=(m,p)=>{m.castShadow=true;m.receiveShadow=true;(p||S).add(m);return m};
const box=(w,h,d,mat,x,y,z,p)=>{const m=add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),p);m.position.set(x,y+h/2,z);return m};
const cyl=(r1,r2,h,mat,seg=16)=>new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),mat);
function rod(a,b,r,mat,p,seg=8){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const d=B.clone().sub(A);const m=cyl(r,r,d.length(),mat,seg);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());return add(m,p)}
function line(pts,r,mat,p){const c=new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(...q)));return add(new THREE.Mesh(new THREE.TubeGeometry(c,Math.max(8,pts.length*8),r,5,false),mat),p)}
function sag(a,b,s=.15){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2-s,(a[2]+b[2])/2];return [a,m,b]}
function coil(x,y,z,r,mat=rope,turns=4){for(let i=0;i<turns;i++){const t=add(new THREE.Mesh(new THREE.TorusGeometry(r-i*.06,.03,6,24),mat));t.rotation.x=Math.PI/2;t.position.set(x+RR(-.01,.01),y+.03+i*.01,z+RR(-.01,.01))}}
function barrel(x,y,z,r=.32,h=.8,upright=true){const g=new THREE.LatheGeometry([...Array(9)].map((_,i)=>{const u=i/8;return new THREE.Vector2(r*(.86+.14*Math.sin(u*Math.PI)),u*h)}),20);const m=add(new THREE.Mesh(g,oakL));m.position.set(x,y,z);
 for(const u of [.12,.88,.4,.6]){const t=add(new THREE.Mesh(new THREE.TorusGeometry(r*(.86+.14*Math.sin(u*Math.PI))+.005,.012,4,24),iron));t.rotation.x=Math.PI/2;t.position.set(x,y+u*h,z)}
 const lid=add(cyl(r*.86,r*.86,.02,oak,20));lid.position.set(x,y+h,z);return m}
// ---------- hull
const half=z=>{const s=(z+13.5)/27;let f;if(s<.36)f=Math.pow(Math.sin(s/.36*Math.PI/2),.72);else if(s>.82)f=1-.13*Math.pow((s-.82)/.18,1.6);else f=1;return 3.05*f};
const deckY=z=>z<-9.7?.95:(z>8?1.05:0);
const ZS=[];for(let i=0;i<=120;i++){const u=i/120;ZS.push(-13.5+27*(u<.4?Math.pow(u/.4,1.6)*.4:u))}
// hull loft (outer planking with flare)
{const prof=[[1,1.15],[1.06,.2],[1.08,-.4],[1.02,-1.2],[.8,-2.2],[.4,-2.9],[0,-3.1]];const pos=[],uv=[],idx=[];
 ZS.forEach((z,i)=>{const b=Math.max(.02,half(z));const top=deckY(z)+1.15;prof.forEach(([k,y],j)=>{const yy=j===0?top:y;for(const sd of [-1,1]){pos.push(sd*b*k,yy,z);uv.push(z/4,j/6)}})});
 const n=prof.length*2;for(let i=0;i<ZS.length-1;i++)for(let j=0;j<prof.length-1;j++)for(const s of [0,1]){const a=i*n+j*2+s,b=a+2,c=a+n,d=b+n;idx.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const hullTex=canvasTex(512,256,g=>{seed=21;g.fillStyle='#2a221a';g.fillRect(0,0,512,256);for(let y=0;y<256;y+=14){g.fillStyle=`rgba(${RR(30,60)},${RR(25,45)},${RR(15,30)},.9)`;g.fillRect(0,y,512,12)}g.fillStyle='#5a4228';g.fillRect(0,20,512,26);g.fillStyle='#7a6a48';g.fillRect(0,40,512,4);
  g.fillStyle='rgba(70,110,90,.75)';g.fillRect(0,150,512,106)},true);
 add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:hullTex,roughness:.8,side:THREE.DoubleSide})))}
// decks (3 levels)
const HOLES=[[0,3.95,1.6,1.7],[-1.15,6.1,1.2,1.3],[1.15,6.9,1.1,1.0],[0,12.0,2.7,1.5]];
function deckShape(z0,z1,y,inset=.13){const pts=[];const zs=ZS.filter(z=>z>=z0&&z<=z1);zs.unshift(z0);zs.push(z1);for(const z of zs)pts.push(new THREE.Vector2(Math.max(0,half(z)-inset),-z));for(const z of [...zs].reverse())pts.push(new THREE.Vector2(-Math.max(0,half(z)-inset),-z));
 const sh=new THREE.Shape(pts);for(const [cx,cz,w,d] of HOLES)if(cz>z0&&cz<z1){const h=new THREE.Path();h.moveTo(cx-w/2,-(cz-d/2));h.lineTo(cx+w/2,-(cz-d/2));h.lineTo(cx+w/2,-(cz+d/2));h.lineTo(cx-w/2,-(cz+d/2));h.closePath();sh.holes.push(h)}const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const p=g.attributes.position;const uv=[];for(let i=0;i<p.count;i++){uv.push((p.getX(i)+DX/2)/DX,1-(p.getZ(i)+DZ/2)/DZ)}g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 const m=add(new THREE.Mesh(g,deckMat));m.position.y=y;m.castShadow=false;return m}
const cutHide=[];const cutRects=[];
const mainDeck=deckShape(-9.7,8,0);deckShape(-13.5,-9.7,.95);deckShape(8,13.5,1.05);
// step faces + break rails
box(2*half(-9.7)-.3,.95,.12,oakD,0,0,-9.64);box(2*half(8)-.3,1.05,.12,oakD,0,0,7.94);
function balRail(z,y){const b=half(z)-.25;box(2*b,.08,.1,oakL,0,y+.85,z);for(let x=-b;x<=b;x+=.32){const c=add(cyl(.028,.028,.85,oakL,6));c.position.set(x,y+.42,z)}}
balRail(-9.75,.95);balRail(8.06,1.05);
// ladders at quarterdeck break
for(const sd of [-1,1]){const lx=sd*(half(8)-.85);for(let k=0;k<4;k++)box(.6,.05,.18,oakL,lx,k*.26,7.6+k*.12);}
// bulwarks + rail cap + gunports + hammock netting
const ports=[-3.4,-.8,4.4];
{const segs=[];for(let i=0;i<ZS.length-1;i++){const z=ZS[i],z2=ZS[i+1];for(const sd of [-1,1]){const b=half(z),b2=half(z2);const y0=deckY((z+z2)/2);const port=ports.some(p=>Math.abs((z+z2)/2-p)<.38);const top=y0+(port?.42:1.15);
  const ax=sd*(b-.07),bx=sd*(b2-.07);const len=Math.hypot(bx-ax,z2-z)+.005,ang=Math.atan2(bx-ax,z2-z);
  const w=add(new THREE.Mesh(new THREE.BoxGeometry(.14,top-y0+.02,len),oak));w.position.set((ax+bx)/2,(top+y0)/2,(z+z2)/2);w.rotation.y=ang;
  if(!port){const c=add(new THREE.Mesh(new THREE.BoxGeometry(.24,.06,len),oakL));c.position.set((ax+bx)/2,top+.03,(z+z2)/2);c.rotation.y=ang;
   if(y0===0&&z>-8.5&&z<7.3){rod([ax,top+.14,z-.01],[bx,top+.14,z2+.01],.1,hammock)}}}}}
// scuppers & cleats along bulwarks
for(let z=-8;z<7;z+=1.7)for(const sd of [-1,1]){box(.18,.05,.3,iron,sd*(half(z)-.2),.02,z);}
// ---------- masts
function mast(z,hTop,tops){const base=add(cyl(.42,.42,.18,oakD,8));base.position.set(0,deckY(z)+.09,z);
 for(const sd of [-1,1])box(.12,.25,.12,oakD,sd*.36,deckY(z),z);
 const m=add(cyl(.27,.3,hTop,oak,20));m.position.set(0,hTop/2,z);for(const y of [2,4,6,8,10]){const b=add(cyl(.305,.305,.1,iron,20));b.position.set(0,y,z)}
 // top platform & crosstrees
 const top=add(new THREE.Mesh(new THREE.BoxGeometry(2.1,.12,1.5),oakL));top.position.set(0,tops,z+.1);
 for(let x=-1;x<=1;x+=.33){const c=add(cyl(.03,.03,.5,oakD,5));c.position.set(x,tops+.3,z+.8)}box(2.1,.06,.06,oakD,0,tops+.55,z+.85);
 const tm=add(cyl(.17,.2,7,oak,16));tm.position.set(0,tops+3.5,z-.15);const cap=add(new THREE.Mesh(new THREE.BoxGeometry(.55,.25,.8),oakD));cap.position.set(0,tops+6.9,z-.1);return m}
mast(-6,13,12.6);mast(1.5,13.5,13.1);
// yards with furled sails and gaskets
function furled(a,b,r,p){// lumpy tube along a->b with gaskets
 const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const n=40,pts=[];for(let i=0;i<=n;i++){const u=i/n;const q=A.clone().lerp(B,u);q.y+=r*.55+Math.sin(u*31)*.03;q.z+=.05+Math.sin(u*17)*.04;pts.push(q)}
 const c=new THREE.CatmullRomCurve3(pts);const g=new THREE.TubeGeometry(c,80,r,10,false);const ps=g.attributes.position;for(let i=0;i<ps.count;i++){const k=1+.18*Math.sin(i*.37)*Math.sin(i*.11);ps.setY(i,ps.getY(i)*1)}g.computeVertexNormals();
 const m=add(new THREE.Mesh(g,canvasM),p);m.scale.set(1,1,1.0);
 const L=A.distanceTo(B);for(let s=.6;s<L-.4;s+=.75){const q=A.clone().lerp(B,s/L);const t=add(new THREE.Mesh(new THREE.TorusGeometry(r*1.05,.025,5,16),rope),p);t.position.copy(q).add(new THREE.Vector3(0,r*.55,.05));t.lookAt(B.x,q.y+r*.55,B.z)}
}
function yard(z,y,L,r=.13){const m=rod([-L/2,y,z],[L/2,y,z],r,oak);for(const sd of [-1,1]){const e=add(cyl(r*.7,r*.7,.4,iron,8));e.rotation.z=Math.PI/2;e.position.set(sd*(L/2-.1),y,z)}furled([-L/2+.5,y,z],[L/2-.5,y,z],.2);
 // footropes
 for(const sd of [-1,1])line([[sd*.4,y-.1,z+.35],[sd*L/4,y-.55,z+.38],[sd*(L/2-.3),y-.2,z+.35]],.018,tarRope);return m}
yard(-6,10.5,11.6);yard(-6,15.8,8.6,.11);yard(-6,18.6,6.2,.09);yard(1.5,16.2,7.6,.1);
// main boom & gaff with furled mainsail
rod([0,3.4,1.9],[0,3.0,12.9],.17,oak);rod([0,10.2,1.9],[0,12.4,7.8],.13,oak);furled([0,3.4,2.4],[0,3.0,12.3],.24);
// boom crutch
box(.2,1.4,.2,oakD,0,1.05,12.6);
// bowsprit + jibboom + furled jib
rod([0,1.6,-12.2],[0,3.8,-17.6],.24,oak);rod([0,3.5,-17],[0,4.3,-18],.13,oak);furled([0,2.4,-14.2],[0,3.6,-17.2],.17);
// figurehead (tiny FSM): blob + meatballs + noodles
{const fz=-13.75;const blob=add(new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),new THREE.MeshStandardMaterial({color:'#d9c27a',roughness:.6})));blob.position.set(0,1.3,fz);
 for(const sd of [-1,1]){const mb=add(new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshStandardMaterial({color:'#6a3a24',roughness:.7})));mb.position.set(sd*.13,1.36,fz-.02)}
 for(let k=0;k<6;k++)line([[0,1.25,fz],[RR(-.25,.25),1.1,fz-RR(.1,.3)],[RR(-.35,.35),.95,fz-RR(.2,.4)]],.016,new THREE.MeshStandardMaterial({color:'#e2cc86',roughness:.6}))}
// ---------- standing rigging
const pts=[];
function shrouds(mz,topY){for(const sd of [-1,1]){const b=half(mz)+.28;const ch=add(new THREE.Mesh(new THREE.BoxGeometry(.32,.08,2.4),oakD));ch.position.set(sd*b,deckY(mz)+.95,mz+.5);
  const zs=[mz-.7,mz-.1,mz+.5,mz+1.1,mz+1.7];const bases=zs.map(z=>[sd*(b+.05),deckY(mz)+1.05,z]);
  bases.forEach(p=>{line([[sd*.3,topY-.4,mz+.2],p],.03,tarRope);const de=add(cyl(.09,.09,.06,oakD,10));de.rotation.z=Math.PI/2;de.position.set(...p)});
  for(let y=deckY(mz)+1.6;y<topY-1;y+=.42){const u=(y-(deckY(mz)+1.05))/(topY-.4-(deckY(mz)+1.05));const xs=bases.map(p=>[p[0]*(1-u)+sd*.3*u,y,p[2]*(1-u)+(mz+.2)*u]);line(xs,.014,tarRope)}}}
shrouds(-6,12.6);shrouds(1.5,13.1);
line([[0,12.6,-6.4],[0,8,-12],[0,3.8,-17.4]],.04,tarRope);line([[0,13.1,1.1],[0,6,-3],[0,1.2,-5.3]],.045,tarRope);line([[0,18.5,-6.2],[0,4.3,-17.9]],.03,tarRope);
// backstays
for(const sd of [-1,1]){line([[sd*.2,18,-6.1],[sd*(half(-2)+.25),1.05,-2]],.022,tarRope);line([[sd*.2,19,1.4],[sd*(half(6)+.25),1.05,6]],.022,tarRope)}
// braces (running rigging) from yard arms aft to pin rails, sagging
for(const sd of [-1,1]){line(sag([sd*5.6,10.5,-6],[sd*(half(-1)-.2),1.3,-1],.6),.016,rope);line(sag([sd*4.2,15.8,-6],[sd*(half(1)-.2),1.3,1.2],.6),.014,rope);line(sag([sd*3.7,16.2,1.5],[sd*(half(7)-.2),1.3,7],.5),.014,rope)}
// pin rails with belaying pins & hanging coils
function pinrail(z,sd){const x=sd*(half(z)-.32);box(.12,.08,1.6,oakL,x,.9,z);for(let k=0;k<7;k++){const p=add(cyl(.02,.025,.32,oakL,6));p.position.set(x,.95,z-.7+k*.23);if(rnd()<.7){const c=add(new THREE.Mesh(new THREE.TorusGeometry(.09,.018,5,12),rope));c.position.set(x-sd*.05,.7,z-.7+k*.23);c.rotation.y=Math.PI/2}}}
for(const sd of [-1,1]){pinrail(-5.4,sd);pinrail(2.2,sd)}
// fife rail around mainmast
box(1.3,.08,.1,oakL,0,.85,2.3);for(let x=-.55;x<=.55;x+=.18){const p=add(cyl(.02,.025,.3,oakL,6));p.position.set(x,.9,2.3)}
// ---------- cannons
function cannon(z,sd){const g=new THREE.Group();S.add(g);const b=half(z)-.25;g.position.set(sd*(b-.75),0,z);
 box(1.15,.32,.62,oakD,0,.12,0,g);box(.9,.1,.5,oakD,-.05*sd,.44,0,g);
 for(const dx of [-.42,.38])for(const dz of [-.33,.33]){const w=add(cyl(.13,.13,.08,oakD,14),g);w.rotation.x=Math.PI/2;w.position.set(dx,.13,dz);const hub=add(cyl(.04,.04,.1,iron,8),g);hub.rotation.x=Math.PI/2;hub.position.set(dx,.13,dz)}
 const br=add(new THREE.Mesh(new THREE.CylinderGeometry(.11,.16,1.9,16),blackIron),g);br.rotation.z=Math.PI/2*sd*-1;br.position.set(sd*.45,.62,0);
 const cas=add(new THREE.Mesh(new THREE.SphereGeometry(.12,10,8),blackIron),g);cas.position.set(-sd*.5,.62,0);
 for(const dz of [-.31,.31])line([[sd*.75+g.position.x,.5,z+dz*1.6],[g.position.x-sd*.2,.45,z+dz*1.1],[g.position.x-sd*.6,.55,z+dz*.3]],.025,rope);
 // tackle
 line(sag([g.position.x-sd*.55,.3,z+.2],[sd*(b+.05),.6,z+.9],.05),.016,rope)}
for(const z of ports)for(const sd of [-1,1])cannon(z,sd);
// shot racks
for(const [z,sd] of [[-2.1,-1],[-2.1,1],[5.6,1],[3.0,-1]]){const x=sd*(half(z)-.33);box(.22,.08,.9,oakD,x,0,z);for(let k=0;k<5;k++){const s=add(new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),blackIron));s.position.set(x,.14,z-.36+k*.18)}}
// ---------- forecastle: catheads, anchors, bitts, cable, coils, timber, barrels
for(const sd of [-1,1]){const z=-11.2,b=half(z);const ch=rod([sd*(b-.6),1.4,z+.4],[sd*(b+.75),1.5,z-.35],.12,oakD);
 const ag=new THREE.Group();S.add(ag);ANCH.push(ag);ag.userData.dynamic=true;ag.position.set(sd*(b+.65),.6,z-.1);ag.rotation.set(-.15,sd*.25,0);
 const sh=add(cyl(.06,.06,2.2,iron,8),ag);sh.rotation.x=Math.PI/2;const st=add(cyl(.07,.07,1.8,oakD,8),ag);st.rotation.z=Math.PI/2;st.position.z=-1;
 const arm=line([[-.8,0,1.1],[-.4,0,1.3],[0,0,1.25],[.4,0,1.3],[.8,0,1.1]],.06,iron,ag);for(const dx of [-.85,.85]){box(.28,.05,.3,iron,dx,-.02,1.0,ag)}
 line([[sd*(b-.2),1.3,-12.7],[sd*.6,1.1,-12],[sd*.35,1.05,-11]],.07,tarRope)}
box(.9,.35,.3,oakD,0,.95,-11.1);for(const sd of [-1,1]){const p=add(cyl(.12,.12,.55,oakD,10));p.position.set(sd*.38,1.2,-11.1)}
coil(-.9,.95,-10.4,.42,tarRope,6);coil(1.0,.95,-12.2,.3,rope,5);coil(.9,0,-8.7,.32,rope,5);coil(-1.9,0,6.6,.3,rope,5);coil(2.1,1.05,11.2,.26,rope,4);
for(let k=0;k<5;k++)box(2.2,.07,.22,oakL,-1.1+RR(-.05,.05),.95+k*.07,-12.3+k*.03).rotation.y=RR(-.05,.05);
barrel(1.4,.95,-10.6);barrel(1.75,.95,-10.25,.28,.7);barrel(-1.65,0,-8.2,.3,.75);
// ---------- working deck (z -8.5): buckets, mop, holystones, wet patch
for(const [x,z] of [[.4,-8.3],[-.5,-7.6]]){const b=add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.14,0),new THREE.Vector2(.18,.3),new THREE.Vector2(.17,.31)],16),oakL));b.position.set(x,0,z);const w=add(new THREE.Mesh(new THREE.CircleGeometry(.16,16),new THREE.MeshStandardMaterial({color:'#1e2220',roughness:.35,metalness:0,envMapIntensity:.3})));w.rotation.x=-Math.PI/2;w.position.set(x,.29,z)}
{if(0){const wet=add(new THREE.Mesh(new THREE.CircleGeometry(1.1,24),new THREE.MeshStandardMaterial({color:'#1a120a',roughness:.2,transparent:true,opacity:.28,depthWrite:false})));wet.position.y=.01;wet.rotation.x=-Math.PI/2;wet.position.set(0,.005,-8.1);wet.scale.set(1.3,.8,1)}}
box(.25,.1,.18,new THREE.MeshStandardMaterial({color:'#9a948a',roughness:1}),-.2,0,-8.9);rod([.9,.02,-7.4],[1.8,.05,-8.4],.025,oakL);
// ---------- signal locker (z -4.6) + flags on halyard
box(.9,.5,.6,oakD,1.85,0,-4.6);for(const [c,dx] of [['red',-.25],['blue',0],['yel',.22]])box(.2,.06,.3,mats[c],1.85+dx,.5,-4.65+RR(-.05,.05));
{const cols=['red','white','blue','yel','red','green','white'];for(let k=0;k<cols.length;k++){const u=k/cols.length;const y=1.5+u*10,z=-4.5-u*1.3,x=2.1-u*1.8;const f=add(new THREE.Mesh(new THREE.PlaneGeometry(.45,.35),mats[cols[k]]));f.position.set(x,y,z);f.rotation.x=-Math.PI/2+.4;f.material.side=THREE.DoubleSide}
 line([[2.1,1,-4.4],[1.2,6,-5.2],[.3,11.5,-5.9]],.012,rope)}
// ---------- carpenter bench (z -2.5, port)
{const x=-1.45,z=-2.4;box(.7,.75,1.4,oak,x,0,z);box(.04,.02,.5,iron,x+.1,.75,z-.3);box(.1,.08,.3,oakL,x-.15,.75,z+.2);rod([x-.2,.8,z+.45],[x+.15,.8,z+.55],.03,oakD);const h=add(cyl(.05,.05,.14,iron,8));h.rotation.z=Math.PI/2;h.position.set(x+.2,.82,z+.5);
 for(let k=0;k<3;k++)box(1.6,.06,.2,oakL,x+.3,0,z+1.0+k*.22).rotation.y=RR(-.1,.1);for(let k=0;k<30;k++){const s=add(new THREE.Mesh(new THREE.TorusGeometry(.025,.006,3,8,4),oakL));s.rotation.x=-Math.PI/2;s.position.set(x+RR(-.5,.5),.01,z+RR(-.8,.8))}}
// ---------- bell (z -1.6, starboard)
{const x=1.35,z=-1.7;for(const dz of [-.35,.35])box(.1,1.1,.1,oakD,x,0,z+dz);box(.12,.12,.84,oakD,x,1.1,z);const bell=add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,.36),new THREE.Vector2(.08,.35),new THREE.Vector2(.13,.25),new THREE.Vector2(.15,.08),new THREE.Vector2(.2,0)],20),brass));bell.position.set(x,.72,z)}
// ---------- capstan (z .4)
{const z=.4;const d=add(new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.5,0),new THREE.Vector2(.36,.15),new THREE.Vector2(.3,.6),new THREE.Vector2(.42,.75),new THREE.Vector2(.42,.95),new THREE.Vector2(0,.98)],24),oakL));d.position.set(0,0,z);
 for(let k=0;k<8;k++){const a=k*Math.PI/4;rod([Math.cos(a)*.35,.86,z+Math.sin(a)*.35],[Math.cos(a)*1.55,.88,z+Math.sin(a)*1.55],.035,oakL)}const t=add(cyl(.3,.3,.04,iron,20));t.position.set(0,.98,z)}
// ---------- pumps (z 2.7)
for(const sd of [-1,1]){const x=sd*.95,z=2.75;box(.32,.75,.32,oakD,x,0,z);rod([x,.8,z],[x+sd*.1,1.05,z+.7],.03,iron);const c=add(cyl(.06,.06,.9,iron,8));c.rotation.x=Math.PI/2;c.position.set(x,.82,z+.35)}
// ---------- main hatch (mess below) z 3.9  -- cutaway
function hatchFrame(cx,cz,w,d,y0){for(const sd of [-1,1]){box(w+.2,.32,.12,oakD,cx,y0,cz+sd*(d/2+.04));box(.12,.32,d,oakD,cx+sd*(w/2+.04),y0,cz)}}
function cutaway(name,cx,cz,w,d,y0,cover){hatchFrame(cx,cz,w,d,y0);box(w+.1,.06,d+.1,oakL,cx,y0-1.55,cz);const g=new THREE.Group();S.add(g);cover(g);cutHide.push(g);g.userData.dynamic=true;g.userData.room=name;cutRects.push({name,cx,cz,w,d});
 // hole: interior walls + floor
 const fl=box(w,.05,d,oakD,cx,y0-2.0,cz);for(const sd of [-1,1]){box(w,2,.06,oak,cx,y0-2,cz+sd*d/2);box(.06,2,d,oak,cx+sd*w/2,y0-2,cz)}}
function grating(g,cx,cz,w,d,y){for(let x=-w/2+.1;x<w/2;x+=.18)box(.06,.08,d,oakL,cx+x,y+.26,cz,g);for(let z=-d/2+.1;z<d/2;z+=.18)box(w,.06,.06,oakL,cx,y+.29,cz+z,g)}
cutaway('mess',0,3.95,1.6,1.7,0,g=>grating(g,0,3.95,1.6,1.7,0));
// mess interior: table, benches, plates, mugs, Schisto & Ladders board
{const y=-2;box(.5,.5,1.3,oak,0,y,3.95);for(const sd of [-1,1])box(.22,.3,1.3,oakD,sd*.5,y,3.95);
 for(let k=0;k<4;k++){const p=add(cyl(.09,.09,.02,new THREE.MeshStandardMaterial({color:'#8c8a84',metalness:.7,roughness:.4}),14));p.position.set(k%2?.12:-.12,y+.51,3.45+k*.28)}
 const board=canvasTex(128,128,g=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#d8c69a':'#5a7a4a';g.fillRect(i*16,j*16,16,16)}g.strokeStyle='#8a2a22';g.lineWidth=3;g.beginPath();g.moveTo(20,110);g.lineTo(100,20);g.stroke();g.strokeStyle='#3a2a1a';g.beginPath();g.moveTo(30,30);g.quadraticCurveTo(70,60,40,100);g.stroke()});
 const bd=add(new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshStandardMaterial({map:board,roughness:.8})));bd.rotation.x=-Math.PI/2;bd.position.set(0,y+.515,4.45)}
// aft accommodation: library companionway (z 6.1, port) + captain's log skylight (z 6.9, stbd)
cutaway('library',-1.15,6.1,1.2,1.3,0,g=>{box(1.25,.35,1.35,oakL,-1.15,.0,6.1,g);box(1.0,.06,.6,oakD,-1.15,.35,5.85,g)});
{const y=-2;for(let k=0;k<3;k++){box(1.1,.04,.28,oakD,-1.15,y+.4+k*.5,5.6);let x=-1.65;while(x<-.7){const w=RR(.04,.08);box(w,RR(.25,.38),.2,[mats.red,mats.blue,mats.green,mats.leather,mats.yel][Math.floor(rnd()*5)],x+w/2,y+.44+k*.5,5.62);x+=w+.005}}
 box(.6,.45,.4,oak,-1.2,y,6.4);const bk=add(new THREE.Mesh(new THREE.BoxGeometry(.28,.04,.2),mats.leather));bk.position.set(-1.2,y+.48,6.4)}
cutaway('log',1.15,6.9,1.1,1.0,0,g=>{box(1.15,.3,1.05,oakL,1.15,0,6.9,g);for(const dx of [-.27,.27])box(.48,.04,.9,glass,1.15+dx,.3,6.9,g)});
{const y=-2;box(.8,.5,.6,oak,1.15,y,6.9);const lb=add(new THREE.Mesh(new THREE.BoxGeometry(.42,.05,.3),mats.leather));lb.position.set(1.12,y+.53,6.9);const pg=add(new THREE.Mesh(new THREE.PlaneGeometry(.38,.26),mats.paper));pg.rotation.x=-Math.PI/2;pg.position.set(1.12,y+.56,6.9);
 const ink=add(cyl(.03,.03,.05,blackIron,8));ink.position.set(1.4,y+.53,6.75);rod([1.4,y+.58,6.75],[1.5,y+.75,6.6],.006,mats.white)}
// ---------- quarterdeck: command station, binnacle, wheel, skylight cabin, lanterns, taffrail name, ensign staff
{const y=1.05;box(.5,.04,.5,oakL,0,y,8.7);const tel=rod([-1.6,y+1.0,8.25],[-.9,y+1.02,8.25],.035,brass);
 // binnacle
 box(.55,.85,.45,oakD,0,y,9.45);const hood=add(new THREE.Mesh(new THREE.SphereGeometry(.2,16,12,0,Math.PI*2,0,Math.PI/2),brass));hood.position.set(0,y+.85,9.45);const gl=add(new THREE.Mesh(new THREE.CircleGeometry(.12,16),glass));gl.rotation.x=-Math.PI/2;gl.position.set(0,y+.87,9.25);
 // wheel (vertical), pedestal
 box(.25,.9,.25,oakD,0,y,10.35);const wh=add(new THREE.Mesh(new THREE.TorusGeometry(.55,.04,8,32),oakL));wh.position.set(0,y+1.05,10.2);
 for(let k=0;k<10;k++){const a=k*Math.PI/5;rod([0,y+1.05,10.2],[Math.cos(a)*.72,y+1.05+Math.sin(a)*.72,10.2],.025,oakL)}
 // tiller ropes
 line([[0,y+1.05,10.25],[-.8,y+.2,10.9],[-1.8,y+.1,11.6]],.018,rope);line([[0,y+1.05,10.25],[.8,y+.2,10.9],[1.8,y+.1,11.6]],.018,rope)}
cutaway('cabin',0,12.0,2.7,1.5,1.05,g=>{box(2.8,.35,1.6,oakL,0,1.05,12,g);for(let k=0;k<4;k++){box(.6,.04,1.35,glass,-1.0+k*.67,1.4,12,g);box(.04,.06,1.4,brass,-1.33+k*.67,1.4,12,g)}});
{const y=-.95;// desk (research identity) at x -.7 ; chart table at x +.7
 box(1.0,.6,.7,oak,-.7,y,12.05);const mic=new THREE.Group();S.add(mic);mic.position.set(-.95,y+.6,11.9);add(cyl(.07,.08,.03,brass,12),mic);const tube=add(cyl(.03,.03,.25,brass,10),mic);tube.position.set(.03,.15,0);tube.rotation.z=.4;
 for(let k=0;k<4;k++){const sh=add(new THREE.Mesh(new THREE.TorusGeometry(.035,.016,6,10,5),new THREE.MeshStandardMaterial({color:'#c8a777',roughness:.5})));sh.rotation.x=-Math.PI/2;sh.position.set(-.55+k*.09,y+.62,12.25)}
 const cab=box(.36,.12,.24,oakD,-.4,y+.6,11.85);for(let k=0;k<3;k++){const v=add(new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.08,8),glass));v.position.set(-.5+k*.1,y+.76,11.85)}
 const pf=add(new THREE.Mesh(new THREE.PlaneGeometry(.16,.2),new THREE.MeshStandardMaterial({color:'#2a2018'})));pf.rotation.x=-Math.PI/2;pf.position.set(-1.1,y+.62,12.3);
 box(1.0,.6,.9,oak,.75,y,12.1);const ct=canvasTex(256,256,g=>{g.fillStyle='#dccfa8';g.fillRect(0,0,256,256);g.strokeStyle='#6a8a9a';g.lineWidth=2;g.beginPath();g.moveTo(10,200);g.bezierCurveTo(80,120,120,180,240,40);g.stroke();g.strokeStyle='rgba(80,60,40,.5)';g.lineWidth=1;for(let i=0;i<256;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}g.fillStyle='#7a2a22';g.beginPath();g.arc(170,90,6,0,7);g.fill()});
 const ch=add(new THREE.Mesh(new THREE.PlaneGeometry(.85,.7),new THREE.MeshStandardMaterial({map:ct,roughness:.9})));ch.rotation.x=-Math.PI/2;ch.rotation.z=.08;ch.position.set(.75,y+.61,12.1);rod([.6,y+.63,11.95],[.9,y+.63,12.2],.008,brass);rod([.6,y+.63,11.95],[.75,y+.63,12.3],.008,brass)}
// taffrail board with name
{const nm=canvasTex(1024,64,g=>{g.fillStyle='#3a2a1a';g.fillRect(0,0,1024,64);g.fillStyle='#c9a466';g.font='bold 40px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('THE  FLYING  DUTCHMAN',512,34);g.strokeStyle='#8a6a3a';g.lineWidth=3;g.strokeRect(6,6,1012,52)});
 const tb=add(new THREE.Mesh(new THREE.BoxGeometry(2*half(13.45)-.2,.08,.3),[oakD,oakD,new THREE.MeshStandardMaterial({map:nm,roughness:.6}),oakD,oakD,oakD]));tb.position.set(0,2.28,13.42)}
// lanterns
const lanternPos=[[-2.25,2.3,13.0],[2.25,2.3,13.0],[0,1.25,8.3],[.55,13.4,1.5]];
for(const [x,y,z] of lanternPos){const g=new THREE.Group();S.add(g);g.position.set(x,y,z);box(.22,.04,.22,brass,0,0,0,g);box(.18,.28,.18,new THREE.MeshStandardMaterial({color:NIGHT?'#ffcc77':'#b9c8c8',emissive:NIGHT?'#ffaa44':'#000',emissiveIntensity:NIGHT?3:0,transparent:true,opacity:.8,roughness:.1}),0,.04,0,g);box(.12,.06,.12,brass,0,.32,0,g)
 if(NIGHT){const L=new THREE.PointLight('#ffb760',6,7,2);L.position.set(x,y+.25,z);S.add(L)}}
// ensign staff
rod([0,2.2,13.4],[0,3.4,14.3],.04,oakD);
// stern carving
line([[-2.6,2.1,13.5],[-1.3,2.15,13.62],[0,2.18,13.66],[1.3,2.15,13.62],[2.6,2.1,13.5]],.06,new THREE.MeshStandardMaterial({color:'#8a6a3a',roughness:.5,metalness:.3}));
// quarterdeck guns (small swivels) & coils
for(const sd of [-1,1]){const s=rod([sd*(half(10.8)-.4),2.2,10.8],[sd*(half(10.8)+.25),2.25,10.8],.06,blackIron)}
// misc barrels, crates near hatch & bulwarks (asymmetric)
barrel(1.6,0,4.7,.3,.75);barrel(1.85,0,5.3,.27,.7);box(.6,.45,.5,oakL,-1.8,0,3.3).rotation.y=.2;box(.45,.35,.45,oakL,-1.75,.45,3.35).rotation.y=-.15;

return {ANCH,cutHide,cutRects,half,deckY,lanternPos};
}
