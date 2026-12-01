/* Smart Pergola — premium look layer (30.11.2026). Load AFTER engine.js and Sky.js, BEFORE the project scene.
   Adds: sky-based lighting & reflections, realistic materials, site dressing helpers (illustrative furniture, plants, street),
   RAL colour switching, separate lights toggle, preset view buttons. Everything stays optional per project. */
(function(){
const sunDir=new THREE.Vector3();
// ---------- sky (day) + reflections taken from the same sky
const sky=new THREE.Sky();sky.scale.setScalar(450);
const su=sky.material.uniforms;su.turbidity.value=6;su.rayleigh.value=1.6;su.mieCoefficient.value=.004;su.mieDirectionalG.value=.82;
function setSun(elev,azim){const phi=THREE.MathUtils.degToRad(90-elev),th=THREE.MathUtils.degToRad(azim);sunDir.setFromSphericalCoords(1,phi,th);su.sunPosition.value.copy(sunDir);
 sun.position.copy(sunDir).multiplyScalar(30).add(new THREE.Vector3(4.8,0,6));sun.target.position.set(4.8,0,6);}
S.add(sun.target);setSun(30,215);
const pm=new THREE.PMREMGenerator(R);
function skyEnv(){const es=new THREE.Scene();es.add(sky.clone());return pm.fromScene(es).texture}
let ENV_DAY=skyEnv();
const ENV_NIGHT=(function(){const es=new THREE.Scene(),geo=new THREE.SphereGeometry(50,32,16),p=geo.attributes.position,col=[];
 for(let i=0;i<p.count;i++){const t=p.getY(i)/50,c=new THREE.Color();if(t>0)c.setRGB(.02+.03*(1-t),.04+.04*(1-t),.09);else c.setRGB(.05,.045,.04);col.push(c.r,c.g,c.b)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));es.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 return pm.fromScene(es,.04).texture})();
S.add(sky);
// realistic shadow quality
sun.shadow.mapSize.set(4096,4096);sun.shadow.radius=3;sun.shadow.bias=-.00025;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,far:90});sun.shadow.camera.updateProjectionMatrix();
sun.color.set(0xffe2bd);
// ---------- materials: powder-coated aluminium, PVC fabric, glass
[M.alu,M.dark,M.glass,M.led].forEach(m=>{m.envMap=null;m.needsUpdate=true});
Object.assign(M.alu,{metalness:.55,roughness:.36,envMapIntensity:1.0});
Object.assign(M.fab,{roughness:.92,metalness:0,envMapIntensity:.6});
Object.assign(M.glass,{color:new THREE.Color(0x26323a),metalness:.9,roughness:.04,envMapIntensity:1.4});
// ---------- procedural textures
function canvasTex(size,draw,rep){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);return t}
const rnd=(a,b)=>a+Math.random()*(b-a);
const PAVE=canvasTex(1024,(g,s)=>{g.fillStyle='#9c8f7a';g.fillRect(0,0,s,s);const n=8,w=s/n;
 for(let r=0;r<n;r++)for(let k=0;k<n;k++){const v=rnd(-14,14)|0;g.fillStyle=`rgb(${178+v},${164+v},${140+v})`;g.fillRect(k*w+3,r*w+3,w-6,w-6);
  for(let i=0;i<60;i++){g.fillStyle=`rgba(90,80,60,${rnd(0,.08)})`;g.fillRect(k*w+rnd(4,w-8),r*w+rnd(4,w-8),rnd(1,4),rnd(1,3))}}});
const ASPH=canvasTex(512,(g,s)=>{g.fillStyle='#4a4b4d';g.fillRect(0,0,s,s);for(let i=0;i<9000;i++){const v=rnd(50,110)|0;g.fillStyle=`rgba(${v},${v},${v+3},.5)`;g.fillRect(rnd(0,s),rnd(0,s),1.5,1.5)}});
const GRASS=canvasTex(512,(g,s)=>{g.fillStyle='#5f7a3a';g.fillRect(0,0,s,s);for(let i=0;i<14000;i++){g.fillStyle=`rgba(${rnd(60,120)|0},${rnd(110,160)|0},${rnd(30,70)|0},.55)`;g.fillRect(rnd(0,s),rnd(0,s),1,rnd(2,5))}});
const STONE=canvasTex(1024,(g,s)=>{g.fillStyle='#b9aa8e';g.fillRect(0,0,s,s);const rh=s/10;
 for(let r=0;r<10;r++){let x=-(r%2)*rh*1.1;while(x<s){const w=rnd(rh*1.4,rh*2.6),v=rnd(-18,18)|0;g.fillStyle=`rgb(${214+v},${198+v},${166+v})`;g.fillRect(x+3,r*rh+3,w-6,rh-6);
  for(let i=0;i<50;i++){g.fillStyle=`rgba(110,95,70,${rnd(0,.1)})`;g.fillRect(x+rnd(4,w-6),r*rh+rnd(4,rh-6),rnd(1,3),rnd(1,3))}x+=w}}});
const WOOD=canvasTex(512,(g,s)=>{g.fillStyle='#8a5a36';g.fillRect(0,0,s,s);for(let y=0;y<s;y+=2){g.fillStyle=`rgba(${rnd(60,120)|0},${rnd(35,70)|0},${rnd(15,35)|0},${rnd(.15,.4)})`;g.fillRect(0,y,s,1)}});
window.PX={PAVE,ASPH,GRASS,STONE,WOOD,
 mat:{stone:(w,h)=>{const t=STONE.clone();t.needsUpdate=true;t.repeat.set(w/3.2,h/2.4);return new THREE.MeshStandardMaterial({map:t,roughness:.88})},
  pave:(w,d)=>{const t=PAVE.clone();t.needsUpdate=true;t.repeat.set(w/3.2,d/3.2);return new THREE.MeshStandardMaterial({map:t,roughness:.82})},
  asph:(w,d)=>{const t=ASPH.clone();t.needsUpdate=true;t.repeat.set(w/4,d/4);return new THREE.MeshStandardMaterial({map:t,roughness:.95})},
  grass:(w,d)=>{const t=GRASS.clone();t.needsUpdate=true;t.repeat.set(w/3,d/3);return new THREE.MeshStandardMaterial({map:t,roughness:1})},
  wood:new THREE.MeshStandardMaterial({map:WOOD,roughness:.5,color:0x9a7a60}),
  black:new THREE.MeshStandardMaterial({color:0x1b1c1e,roughness:.45,metalness:.6}),
  cloth:new THREE.MeshStandardMaterial({color:0xf3efe6,roughness:.95}),
  leaf:[0x2f5524,0x3b6629,0x46732f,0x284a1f].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95,envMapIntensity:.35})),
  bark:new THREE.MeshStandardMaterial({color:0x5b4632,roughness:1}),
  pot:new THREE.MeshStandardMaterial({color:0x55524d,roughness:.85}),
  seat:new THREE.MeshStandardMaterial({color:0x2e2d2b,roughness:.7}),
  plaster:[0xd8cfc0,0xcbbfae,0xe2dccf,0xbdb3a3].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95})),
  frame:new THREE.MeshStandardMaterial({color:0x2a2d30,roughness:.4,metalness:.6}),
  winGlow:new THREE.MeshStandardMaterial({color:0x26323a,metalness:.9,roughness:.05,emissive:0xffc77a,emissiveIntensity:0})}};
const X=PX.mat;
function plane(w,d,mat,x,y,z,g){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;(g||S).add(m);return m}
// ---------- dressing helpers (illustrative only — not part of the quote)
PX.plane=plane;
PX.cyl=function(rt,rb,h,mat,x,y,z,g,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||24),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;(g||S).add(m);return m};
PX.chair=function(g,x,z,rot){const c=new THREE.Group();c.position.set(x,0,z);c.rotation.y=rot||0;g.add(c);
 box(.44,.05,.44,X.seat,0,.46,0,c);box(.44,.4,.04,X.seat,0,.7,-.205,c);
 [[-.19,-.19],[.19,-.19],[-.19,.19],[.19,.19]].forEach(([a,b])=>box(.03,.46,.03,X.black,a,.23,b,c));return c};
PX.table=function(g,x,z,n){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);
 PX.cyl(.42,.42,.04,X.wood,0,.75,0,t,40);PX.cyl(.035,.035,.72,X.black,0,.37,0,t);PX.cyl(.25,.25,.02,X.black,0,.01,0,t);
 const k=n||4;for(let i=0;i<k;i++){const a=i/k*Math.PI*2+Math.PI/4;PX.chair(t,Math.sin(a)*.72,Math.cos(a)*.72,a+Math.PI)}return t};
PX.tree=function(g,x,z,h,seed){const t=new THREE.Group();t.position.set(x,0,z);g.add(t);h=h||4.5;
 PX.cyl(.09,.14,h*.55,X.bark,0,h*.275,0,t,10);
 for(let i=0;i<16;i++){const r=h*rnd(.13,.21),m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,3),X.leaf[i%4]);
  m.position.set(rnd(-.55,.55)*h*.35,h*rnd(.58,.88),rnd(-.55,.55)*h*.35);m.castShadow=m.receiveShadow=true;t.add(m)}return t};
PX.planter=function(g,x,z,w,d){box(w,.5,d,X.pot,x,.25,z,g);for(let i=0;i<Math.max(2,Math.round(w/.35));i++){
 const m=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.18,.28),1),X.leaf[i%4]);m.position.set(x-w/2+.2+(w-.4)*i/Math.max(1,Math.round(w/.35)-1),.62,z+rnd(-.05,.05));m.castShadow=true;g.add(m)}};
PX.backdrop=function(list){list.forEach(([x,z,w,d,h],i)=>{const m=X.plaster[i%4];box(w,h,d,m,x,h/2,z);box(w+.2,.25,d+.2,X.pot,x,h+.12,z);
 for(let fx=-w/2+1;fx<w/2-.6;fx+=2.2)for(let fy=1.4;fy<h-.8;fy+=2.9){const wz=z+(z<0?d/2:-d/2)+(z<0?.02:-.02);box(1,1.3,.06,X.frame,x+fx+.4,fy,wz)}})};
PX.window=function(g,x,y,w,h,z){box(w+.12,h+.12,.08,X.frame,x,y,z,g);const gl=box(w,h,.09,X.winGlow,x,y,z,g);gl.castShadow=false;return gl};
// ---------- night: sky off, warm LED, glowing windows; lights toggle independent of night
let lightsOn=null;
const _setNight=setNight;
setNight=function(n){_setNight(n);S.background=n?new THREE.Color(0x0b1420):null;sky.visible=!n;S.environment=n?ENV_NIGHT:ENV_DAY;
 hemi.intensity=n?.06:.18;sun.intensity=n?0:1.6;R.toneMappingExposure=n?1.0:.72;X.winGlow.emissiveIntensity=n?.55:0;
 setLights(lightsOn===null?n:lightsOn)};
function setLights(on){M.led.emissiveIntensity=on?(night?3.2:1.4):0;lamps.forEach(l=>{l.intensity=on?(night?2.2:.6):0;l.distance=7;l.decay=2});
 const b=document.getElementById('lt');if(b)b.classList.toggle('on',on)}
PX.setLights=v=>{lightsOn=v;setLights(v)};
// ---------- RAL combos (approved groups: frame / fabric)
PX.RAL={'7016':[0x383e42,0xcfd0cf,'RAL 7016 / 7047'],'9005':[0x111214,0xe2d9c4,'RAL 9005 / 1013'],'8019':[0x3d3635,0xe6d2b5,'RAL 8019 / 1015'],
 '7033':[0x6f776d,0xe2d9c4,'RAL 7033 / 1013'],'1013':[0xe3d9c6,0xe2d9c4,'RAL 1013 / 1013']};
PX.setRAL=function(k){const r=PX.RAL[k];if(!r)return;M.alu.color.set(r[0]);M.fab.color.set(r[1]);
 document.querySelectorAll('.ral button').forEach(b=>b.classList.toggle('on',b.dataset.k===k))};
// ---------- extra UI after SP.start
const _start=SP.start;
SP.start=function(cfg){_start.call(SP,cfg);
 S.traverse(o=>{if(o.isMesh&&o.material&&!o.material.__env){const m=o.material;m.__env=1;if(m===M.glass||m===X.winGlow)m.envMapIntensity=1.1;else if(m.metalness>.4)m.envMapIntensity=.7;else m.envMapIntensity=Math.min(m.envMapIntensity,.28);m.needsUpdate=true}});
 if(Q.get('view')&&SPcfg.views[Q.get('view')])setView(Q.get('view'));const pn=document.getElementById('panel');const he=document.documentElement.lang==='he';
 if(Q.get('ral'))PX.setRAL(Q.get('ral'));
 if(Q.get('lights'))PX.setLights(Q.get('lights')==='1');
 if(Q.get('fov'))cam.fov=+Q.get('fov'),cam.updateProjectionMatrix();
 if(!pn||Q.get('shot'))return;
 const lt=document.createElement('button');lt.id='lt';lt.textContent='💡 '+(he?'תאורה':'الإضاءة');lt.onclick=()=>PX.setLights(!(M.led.emissiveIntensity>0));pn.appendChild(lt);
 if(cfg.presets){cfg.presets.forEach(p=>{const b=document.createElement('button');b.textContent='◎ '+p.label;b.onclick=()=>setView(p.view);pn.appendChild(b)})}
 const ral=document.createElement('div');ral.className='ral';ral.innerHTML=Object.keys(PX.RAL).map(k=>`<button data-k="${k}" title="${PX.RAL[k][2]}" style="background:#${PX.RAL[k][0].toString(16).padStart(6,'0')}"></button>`).join('');
 pn.appendChild(ral);ral.querySelectorAll('button').forEach(b=>b.onclick=()=>PX.setRAL(b.dataset.k));
 const st=document.createElement('style');st.textContent='.ral{display:flex;gap:6px;align-items:center}.ral button{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #999;padding:0;min-width:0}.ral button.on{box-shadow:0 0 0 3px #0098a7}';
 document.head.appendChild(st);PX.setRAL(cfg.ral||'7016')};
PX.setSun=setSun;
})();
