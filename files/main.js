const A=40,B=28,H=6,AX=12,AZ=9,PI=Math.PI,$=q=>document.querySelector(q);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputEncoding=THREE.sRGBEncoding;
$('#app').appendChild(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.5,1000);
const ctl=new THREE.OrbitControls(cam,renderer.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=PI*.495;ctl.minDistance=3;ctl.maxDistance=300;
const linearColor=color=>new THREE.Color(color).convertSRGBToLinear();
const M=(c,r=.5,m=0,{emissive=0,...options}={})=>new THREE.MeshStandardMaterial({color:linearColor(c),roughness:r,metalness:m,emissive:linearColor(emissive),...options});
const ti=M(0xf5e9f6,.25,.65),silver=M(0xc4bddb,.2,.8),dark=M(0x211c39,.5,.45),stone=M(0xe7d5df,.8),grass=M(0x427f71,1),leaf=M(0x41a765,.8),trunk=M(0x5b4636,.9),wood=M(0x8a6a4a,.7);
const glass=new THREE.MeshPhysicalMaterial({color:0xb6e7f7,roughness:.05,metalness:.1,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false,clearcoat:1});
const led=M(0x0a1a2a,.4,0,{emissive:0x2aa8ff,emissiveIntensity:1}),glows=[led];
const gmat=(c,i=1)=>{const m=M(0x101820,.4,0,{emissive:c,emissiveIntensity:i});glows.push(m);return m};
const solar=M(0x45357f,.25,.55),water=new THREE.MeshPhysicalMaterial({color:0x21d4cb,roughness:.05,metalness:.12,transparent:true,opacity:.8});
const roofColor=0xb4a0ff,roofTrim=gmat(roofColor,1.4),entryTrim=gmat(0xffa178,1.4);
function box(w,h,d,m,x,y,z,p,s){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=s!==false;o.receiveShadow=true;(p||scene).add(o);return o}
function cyl(r,h,m,x,y,z,p,seg=24){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),m);o.position.set(x,y,z);o.castShadow=true;(p||scene).add(o);return o}
function ring(a,b,a2,b2,d,m,y,p,fl){const s=new THREE.Shape();s.absellipse(0,0,a,b,0,PI*2,false,0);if(a2){const h=new THREE.Path();h.absellipse(0,0,a2,b2,0,PI*2,true,0);s.holes.push(h)}
 const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:64});g.rotateX(-PI/2);const o=new THREE.Mesh(g,m);o.position.y=y;o.castShadow=o.receiveShadow=true;(p||scene).add(o);if(fl!==undefined)o.userData.floor=fl;return o}
function tree(x,y,z,s,p){const g=new THREE.Group();cyl(.2*s,2*s,trunk,0,s,0,g,6);[[0,2.6,0,1.2],[.5,3.4,.2,.9],[-.4,3.9,-.2,.7]].forEach(q=>{const f=new THREE.Mesh(new THREE.IcosahedronGeometry(q[3]*s,1),leaf);f.position.set(q[0]*s,q[1]*s,q[2]*s);f.castShadow=true;g.add(f)});g.position.set(x,y,z);(p||scene).add(g)}
function cv(w,h,fn){const k=document.createElement('canvas');k.width=w;k.height=h;const c=k.getContext('2d');fn(c,w,h,0);const t=new THREE.CanvasTexture(k);t.userData={k,c,fn};return t}
function sign(t,c){return new THREE.MeshBasicMaterial({map:cv(256,64,(x,w,h)=>{x.fillStyle='#0b1220';x.fillRect(0,0,w,h);x.fillStyle=c;x.strokeStyle=c;x.lineWidth=3;x.font='bold 28px Arial';x.textAlign='center';x.fillText(t,128,43);x.strokeRect(3,3,250,58)})})}
// ---------- environment / sky ----------
const pm=new THREE.PMREMGenerator(renderer);
function setEnv(day){const e=new THREE.Scene(),t=cv(8,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,day?'#4a8fd8':'#050a1c');g.addColorStop(.5,day?'#cfe6ff':'#1a2a50');g.addColorStop(1,day?'#8a9a8a':'#10151c');x.fillStyle=g;x.fillRect(0,0,w,h)});
 t.encoding=THREE.sRGBEncoding;
 e.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide})));
 const l=new THREE.Mesh(new THREE.BoxGeometry(20,1,20),new THREE.MeshBasicMaterial({color:day?0xffffff:0x5a8cff}));l.position.y=40;e.add(l);
 scene.environment=pm.fromScene(e).texture}
const hemi=new THREE.HemisphereLight(0xe8dcff,0x584270,.6),sun=new THREE.DirectionalLight(0xfff2dd,2.6);
sun.position.set(90,120,70);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-130,right:130,top:130,bottom:-130,near:10,far:400});sun.shadow.bias=-.0004;scene.add(hemi,sun);
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...Array(900)].flatMap(()=>{const a=Math.random()*PI*2,b=Math.random()*1.3+.15,r=700;return[r*Math.cos(a)*Math.cos(b),r*Math.sin(b),r*Math.sin(a)*Math.cos(b)]}),3)),new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false}));scene.add(stars);
const pl=[0x4ad8ff,0xffffff,0xff7ad9].map((c,i)=>{const l=new THREE.PointLight(c,0,60,2);l.position.set(0,4+i*7,0);scene.add(l);return l});
// ---------- ground & outdoor ----------
const gnd=new THREE.Mesh(new THREE.CircleGeometry(450,64),grass);gnd.rotation.x=-PI/2;gnd.receiveShadow=true;scene.add(gnd);
ring(A+22,B+20,0,0,.15,stone,0);
ring(A+60,B+52,A+50,B+42,.1,M(0x20242b,.9),.04);ring(A+50.3,B+42.3,A+50,B+42,.12,led,.05);ring(A+60,B+52,A+59.7,B+51.7,.12,led,.05);
const plinth=ring(A+3,B+3,0,0,.5,ti,0);
for(let i=0;i<4;i++){const a=i*PI/2+PI/4,p=box(5,.12,40,stone,Math.cos(a)*(A+40)*.8,.1,Math.sin(a)*(B+34)*.8,scene,false);p.rotation.y=-a+PI/2}
// water + fountains
const jets=[];[[-32,34],[32,34]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CircleGeometry(1,40),water);w.rotation.x=-PI/2;w.scale.set(7,4.5,1);w.position.set(x,.3,z);scene.add(w);
 for(let i=0;i<5;i++){const j=cyl(.08,4,M(0xcfefff,.1,0,{transparent:true,opacity:.5}),x+(i-2)*2,2.2,z+(i%2?.8:-.8),scene,6);j.userData.p=i;jets.push(j)}});
[[-76,0],[76,-30]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CircleGeometry(1,40),water);w.rotation.x=-PI/2;w.scale.set(8,15,1);w.position.set(x,.12,z);scene.add(w)});
for(let i=0;i<46;i++){const a=i/46*PI*2,r=1+(i%3)*.04;if(Math.abs(a-PI/2)>.25&&Math.abs(a-PI*1.5)>.45)tree(Math.cos(a)*(A+34)*r,0,Math.sin(a)*(B+30)*r,1.2+(i%4)*.25)}
// light poles
for(let i=0;i<20;i++){const a=i/20*PI*2,x=Math.cos(a)*(A+20),z=Math.sin(a)*(B+18);cyl(.12,6,silver,x,3,z,scene,8);const l=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),gmat(0x8fd8ff,1.5));l.position.set(x,6.2,z);scene.add(l)}
// drop-off, gate, ads
box(44,.6,8,ti,0,5.5,44,scene);box(44,.15,8.2,entryTrim,0,5.1,44,scene,false);box(52,.1,8,M(0x20242b,.9),0,.12,44,scene,false);
[-20,-7,7,20].forEach(x=>cyl(.4,5.5,silver,x,2.75,47.5,scene,12));
[-9,9].forEach(x=>box(1.6,9,1.6,ti,x,4.5,33,scene));box(21,1.6,1.6,ti,0,9.2,33);box(18,.3,.3,entryTrim,0,8.2,33,scene,false);
const adT=cv(512,256,(x,w,h,t)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#06142e');g.addColorStop(1,'#1a4aa0');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.font='bold 54px Arial';x.fillText(['AI MALL 2050','SMART SHOPPING','TRY IT IN AR','WELCOME'][t%4],w/2,h/2);x.fillStyle='#4ad8ff';x.font='26px Arial';x.fillText('Entrance · Drop-off · Parking',w/2,h/2+50)});
const adM=new THREE.MeshBasicMaterial({map:adT});
const ad=(x,y,z,w,h,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),adM);m.position.set(x,y,z);m.rotation.y=ry||0;scene.add(m)};
ad(0,5.9,33.9,17,3.6);[-24,24].forEach(x=>{box(10,14,1,dark,x,7,34);ad(x,7.5,34.55,9,10.4)});
// parking + EV
const carM=[0xdfe6ee,0x1c2b45,0x8fa0b5,0xd04a4a,0x2a2a30].map(c=>M(c,.25,.7));
for(let r=0;r<2;r++)for(let i=0;i<14;i++){const x=-27.3+i*4.2,z=-54-r*8;if(i%3!==2){const c=box(1.9,.9,4,carM[(i+r*2)%5],x,.6,z,scene);box(1.6,.6,2,glass,x,1.3,z-.2,scene,false)}
 else{cyl(.15,1.6,silver,x,.8,z,scene,8);box(.3,.3,.1,gmat(0x39ff88,2),x,1.4,z+.1,scene,false)}
 box(.12,.05,5,M(0xffffff),x+2.1,.12,z,scene,false)}
const roof2=box(60,.3,22,solar,0,5,-58,scene);roof2.rotation.x=.12;[-28,28].forEach(x=>[-52,-64].forEach(z=>cyl(.2,5,silver,x,2.5,z,scene,8)));
// drone pad with safety infrastructure
const pad=cyl(10,.3,M(0x2a2f38,.6),76,.2,40,scene,48);const pm2=new THREE.Mesh(new THREE.RingGeometry(7,7.5,48),gmat(0xffc400,2));pm2.rotation.x=-PI/2;pm2.position.set(76,.4,40);scene.add(pm2);
box(1,.05,5,gmat(0xffc400,2),76,.42,40,scene,false);box(1,.05,5,gmat(0xffc400,2),79,.42,40,scene,false);box(4,.05,1,gmat(0xffc400,2),77.5,.42,40,scene,false);
for(let i=0;i<24;i++){const a=i/24*PI*2;cyl(.1,3,silver,76+Math.cos(a)*13,1.5,40+Math.sin(a)*13,scene,6);const b=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),gmat(0xff3030,2));b.position.set(76+Math.cos(a)*13,3.1,40+Math.sin(a)*13);scene.add(b)}
const net=new THREE.Mesh(new THREE.CylinderGeometry(13,13,3,48,1,true),new THREE.MeshBasicMaterial({color:0xffc400,wireframe:true,transparent:true,opacity:.25}));net.position.set(76,1.5,40);scene.add(net);
const drones=[...Array(3)].map((_,i)=>{const d=new THREE.Group();box(1,.2,1,dark,0,0,0,d);[[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]].forEach(q=>cyl(.3,.04,silver,q[0],.15,q[1],d,12));const l=new THREE.Mesh(new THREE.SphereGeometry(.12),gmat(0x4ad8ff,3));l.position.y=-.15;d.add(l);scene.add(d);return d});
// ---------- building ----------
const FL=[],K=[1,1.05,1,.94],floorMeshes=[];
const FD=[['#4ad8ff',['AI INFO','LUXE WATCH','AURA JEWELS','SMARTSHOP AI','NOVA PERFUME','ROBO CARE','MAISON','ATELIER 50','OPTIQ','LUMA HOME']],
['#ff7ad9',['NEO FASHION','AR TRY-ON','SMART MIRROR','URBAN WEAR','HAUTE 2050','SHOE LAB','DENIM AI','SILK ROAD','TAILOR BOT','ACCESSORY X','KIDS FUTURE']],
['#7dff9b',['QUANTUM TECH','AI EXPERIENCE','ROBOTICS HUB','VR ARENA','DRONE WORLD','SMART HOME','GAMING X','AUDIO LAB','WEARABLES','NEURAL LINK','CYBER CAFE']],
['#ffc857',['SKY DINING','SUSHI 2.0','GRILL LAB','HOLO CINEMA','SPA LOUNGE','ZERO-G BAR','GARDEN CAFE','ARCADE','DESSERT BOT','NOODLE AI','CHILL ZONE']]];
const facadePalette=[0x13b8e4,0x6a72ef,0xe354b3,0xff815f,0xf9b638,0x23c99b].map(color=>new THREE.Color(color));
const facadeGlass=glass.clone();facadeGlass.color.set(0xffffff);facadeGlass.vertexColors=true;
const skylightGlass=facadeGlass.clone();skylightGlass.opacity=.58;
const finGeometry=new THREE.BoxGeometry(1,H-.65,.55),finMaterial=M(0xffffff,.45,.18);
function spectrumGeometry(geometry,palette,offset=0){
 const positions=geometry.attributes.position,colors=[],shade=new THREE.Color();
 for(let index=0;index<positions.count;index++){
  const x=positions.getX(index),z=positions.getZ(index);
  const angle=(Math.atan2(x,z)/(2*PI)+1+offset)%1,band=angle*palette.length;
  const start=Math.floor(band),blend=band-start;
  if(Math.hypot(x,z)<.0001)shade.set(roofColor);
  else shade.copy(palette[start]).lerp(palette[(start+1)%palette.length],THREE.MathUtils.smoothstep(blend,.25,.75));
  shade.convertSRGBToLinear();colors.push(shade.r,shade.g,shade.b);
 }
 return geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
}
function facadeFins(a,b,palette,offset){
 const count=48,fins=new THREE.InstancedMesh(finGeometry,finMaterial,count),transform=new THREE.Object3D();
 for(let index=0;index<count;index++){
  const turn=index/count,angle=turn*PI*2;
  const sin=Math.sin(angle),cos=Math.cos(angle);
  transform.position.set(sin*(a+.16),H/2+.38,cos*(b+.16));
  transform.rotation.y=Math.atan2(sin/a,cos/b);
  transform.scale.x=index%4===0?1.1:.24;
  transform.updateMatrix();fins.setMatrixAt(index,transform.matrix);
  fins.setColorAt(index,linearColor(palette[Math.round(((turn+offset)%1)*palette.length)%palette.length]));
 }
 return fins;
}
const robotM=[M(0xf4f6fa,.3,.5),gmat(0x4ad8ff,3)];
function robot(s=1){const g=new THREE.Group();cyl(.35,1,robotM[0],0,.8,0,g,12);const h=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),robotM[0]);h.position.y=1.55;g.add(h);const e=box(.4,.08,.2,robotM[1],0,1.58,.22,g,false);cyl(.4,.25,dark,0,.15,0,g,12);g.scale.setScalar(s);return g}
const kioskM=gmat(0x4ad8ff,1.5);
function kiosk(g,x,z,ry){const k=new THREE.Group();box(.5,1.2,.5,ti,0,.6,0,k);const s=box(.9,.6,.08,kioskM,0,1.5,.1,k,false);s.rotation.x=-.25;k.position.set(x,.5,z);k.rotation.y=ry;g.add(k)}
FD.forEach(([col,nm],n)=>{const g=new THREE.Group();g.position.y=n*H;scene.add(g);FL.push(g);const k=K[n],accent=new THREE.Color(col).getHex();
 const fascia=M(accent,.38,.25,{emissive:accent,emissiveIntensity:.18}),trim=gmat(accent,1.4),tintedFloor=new THREE.Color(0xf4eef6).lerp(new THREE.Color(accent),.2);
 floorMeshes.push(ring(A*k,B*k,n?AX:0,n?AZ:0,.5,M(tintedFloor,.35,.1),0,g,n));
 const offset=n/12,palette=facadePalette.map(color=>color.clone().lerp(new THREE.Color(accent),.3));
 const glazing=spectrumGeometry(new THREE.CylinderGeometry(1,1,H,96,1,true),palette,offset);
 const fa=new THREE.Mesh(glazing,facadeGlass);fa.scale.set(A*k,1,B*k);fa.position.y=H/2+.5;fa.userData.floor=n;g.add(fa);floorMeshes.push(fa);
 ring(A*k+1.4,B*k+1.4,A*k,B*k,.7,fascia,H-.75,g);ring(A*k+1.55,B*k+1.55,A*k+1.3,B*k+1.3,.13,trim,H-.51,g);
 g.add(facadeFins(A*k,B*k,palette,offset));
 ring(26,18,25.7,17.7,.04,trim,.52,g);
 if(n){ring(AX+.4,AZ+.4,AX,AZ,.12,trim,.5,g);const r=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1.1,64,1,true),glass);r.scale.set(AX,1,AZ);r.position.y=1.1;g.add(r)}
 // shops
 let c=0;for(let i=0;i<11;i++){const a=i/11*PI*2+.2;if(n==0&&Math.abs(a-PI/2)<.4)continue;
  const sh=new THREE.Group(),rx=A*k-5,rz=B*k-4.5;sh.position.set(Math.cos(a)*rx,.5,Math.sin(a)*rz);sh.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));
  box(8,4.6,.4,dark,0,2.3,-1.3,sh);box(8,.2,.2,trim,0,4.5,-.9,sh,false);box(8,.15,3.2,fascia,0,.05,.3,sh,false);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(5,1.2),sign(nm[c++%nm.length],col));sg.position.set(0,4.9,-1.05);sh.add(sg);
  box(4,.9,1.2,M(0xffffff,.3,.2),0,.5,.4,sh);const it=new THREE.Mesh(new THREE.TorusKnotGeometry(.3,.1,40,8),fascia);it.position.set(0,1.4,.4);it.userData.spin=1;sh.add(it);g.add(sh)}
 for(let i=0;i<8;i++){const a=i/8*PI*2+.4;kiosk(g,Math.cos(a)*24,Math.sin(a)*16,Math.atan2(-Math.cos(a),-Math.sin(a)))}
 // floor specials
 if(n==0){const ds=cyl(2.6,1.1,ti,0,1,23,g,32);const hr=new THREE.Mesh(new THREE.TorusGeometry(1.8,.05,8,40),gmat(0x4ad8ff,3));hr.rotation.x=PI/2;hr.position.set(0,3,23);hr.userData.spin=2;g.add(hr);
  const t=new THREE.Mesh(new THREE.PlaneGeometry(4,.8),sign('AI INFORMATION CENTER','#4ad8ff'));t.position.set(0,4.3,23);g.add(t);
  for(let i=0;i<8;i++){const a=i/8*PI*2;tree(Math.cos(a)*(AX-3),.5,Math.sin(a)*(AZ-2.5),1.1,g)}
  for(let x=-8;x<=8;x+=4)box(1,1.1,1.5,ti,x,1,15,g)}
 if(n==1){for(let i=0;i<6;i++){const a=i/6*PI*2+.5,x=Math.cos(a)*20,z=Math.sin(a)*13;const m=box(1.6,2.6,.08,gmat(0xbfe9ff,.9),x,1.8,z,g,false);m.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));const r=new THREE.Mesh(new THREE.RingGeometry(1.2,1.5,32),gmat(0xff7ad9,2.5));r.rotation.x=-PI/2;r.position.set(x*.88,.56,z*.88);g.add(r)}}
 if(n==2){for(let i=0;i<5;i++){const a=i/5*PI*2+.3,x=Math.cos(a)*21,z=Math.sin(a)*14;cyl(1.1,.5,dark,x,.8,z,g,24);const r=robot(1.3);r.position.set(x,1,z);r.rotation.y=Math.atan2(-x,-z);g.add(r)}
  for(let i=0;i<4;i++){const v=new THREE.Mesh(new THREE.SphereGeometry(1.4,20,14),glass);v.position.set(-8+i*5.4,2,-19*(i%2?.9:1));g.add(v);cyl(.6,.2,gmat(0x7dff9b,2),v.position.x,.6,v.position.z,g,16)}}
 if(n==3){for(let i=0;i<5;i++){const a=i/5*PI*2+.6,x=Math.cos(a)*20,z=Math.sin(a)*13;box(3,.5,1.2,M(0x294a7a,.6),x,.8,z,g).rotation.y=a;box(3,.9,.3,M(0x294a7a,.6),x,1.2,z-.5,g).rotation.y=a;cyl(.9,.5,wood,x*.8,.8,z*.8,g,20)}
  for(let i=0;i<10;i++){const a=i/10*PI*2+.2;tree(Math.cos(a)*(AX+3.5),.5,Math.sin(a)*(AZ+3.2),1,g)}}
});
// atrium
const holoT=cv(256,512,(x,w,h,t)=>{x.clearRect(0,0,w,h);x.strokeStyle='#4ad8ff';x.lineWidth=2;for(let y=(t*3)%24;y<h;y+=24){x.globalAlpha=.35;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.globalAlpha=1;x.fillStyle='#bff';x.font='bold 44px Arial';x.textAlign='center';x.fillText('AI MALL',w/2,200+Math.sin(t/20)*20);x.fillText('2050',w/2,260+Math.sin(t/20)*20);x.beginPath();x.arc(w/2,380,50+10*Math.sin(t/10),0,7);x.stroke();x.font='20px Arial';x.fillText('SMART · AUTONOMOUS · GREEN',w/2,470)});
const holo=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,19,32,1,true),new THREE.MeshBasicMaterial({map:holoT,transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));holo.position.y=10;scene.add(holo);cyl(2,.6,ti,0,.8,0,scene,32);
const glass2=new THREE.MeshPhysicalMaterial({color:0xaee4ff,transparent:true,opacity:.3,roughness:.05,side:THREE.DoubleSide,depthWrite:false});
const lifts=[-1,1].map((s,i)=>{const sh=new THREE.Mesh(new THREE.CylinderGeometry(1.5,1.5,24,20,1,true),glass2);sh.position.set(s*10.3,12,0);scene.add(sh);const c=new THREE.Group();box(2,2.6,2,glass2,0,0,0,c,false);box(2.1,.15,2.1,ti,0,1.3,0,c);box(2.1,.15,2.1,ti,0,-1.3,0,c);box(.1,2,.1,led,0,0,1.05,c,false);c.position.set(s*10.3,2,0);c.userData.o=i*PI;scene.add(c);return c});
function esc(z,dir,n){const x0=dir>0?-11.5:11.5,x1=-x0,y0=n*H+.8,y1=(n+1)*H+.8,L=Math.hypot(x1-x0,y1-y0),g=new THREE.Group();g.position.set((x0+x1)/2,(y0+y1)/2,z);g.rotation.z=Math.atan2(y1-y0,x1-x0);
 box(L,.5,2,dark,0,0,0,g);for(let i=0;i<L*1.4;i++)box(.5,.06,1.7,M(0x8a93a0,.5,.8),-L/2+i/1.4,.3,0,g,false);[-1,1].forEach(s=>{box(L,1,.08,glass2,0,.9,s*1,g,false);box(L,.1,.14,led,0,1.45,s*1,g,false)});scene.add(g)}
esc(5.5,1,0);esc(-5.5,-1,1);esc(5.5,1,2);
[[6,1],[-6,2],[6,3]].forEach(([x,n])=>{const sx=x*.58,hz=AZ*Math.sqrt(1-(sx/AX)**2)+.6;const b=box(2.6,.35,hz*2,glass2,sx,n*H+.55,0,scene);box(.15,.25,hz*2,led,sx-1.25,n*H+.7,0,scene,false);box(.15,.25,hz*2,led,sx+1.25,n*H+.7,0,scene,false);[-1,1].forEach(s=>cyl(.03,5,silver,sx,n*H+3,s*hz*.9,scene,4))});
// roof
const roofG=new THREE.Group();scene.add(roofG);const R=H*4+.5;
ring(A*.94+1.4,B*.94+1.4,AX+3,AZ+3,.5,M(roofColor,.42,.25),R-.5,roofG);ring(A*.94+1.55,B*.94+1.55,A*.94+1.3,B*.94+1.3,.14,roofTrim,R-.26,roofG);
const domeGeometry=spectrumGeometry(new THREE.SphereGeometry(1,72,16,0,PI*2,0,PI/2),facadePalette);
const dome=new THREE.Mesh(domeGeometry,skylightGlass);dome.scale.set(AX+3,8,AZ+3);dome.position.y=R;roofG.add(dome);
const ribPalette=facadePalette.map(color=>gmat(color,.9)),ribGeometry=new THREE.TorusGeometry(1,.045,6,40,PI);
for(let i=0;i<12;i++){const t=new THREE.Mesh(ribGeometry,ribPalette[i%ribPalette.length]);t.scale.set(AX+3,8,AZ+3);t.position.y=R;t.rotation.y=i*PI/12;roofG.add(t)}
const sp=new THREE.InstancedMesh(new THREE.BoxGeometry(3,.12,2),solar,70),dm=new THREE.Object3D();
for(let i=0;i<70;i++){const a=i/70*PI*2,r=.7;dm.position.set(Math.cos(a)*A*.94*r,R+.5,Math.sin(a)*B*.94*r);dm.rotation.set(0,-a+PI/2,0);dm.rotateX(-.2);dm.updateMatrix();sp.setMatrixAt(i,dm.matrix)}roofG.add(sp);
for(let i=0;i<30;i++){const a=i/30*PI*2;const gb=box(4,.4,2.5,M(0x3c8f4a,1),Math.cos(a)*A*.87,R+.2,Math.sin(a)*B*.87,roofG,false);if(i%2)tree(Math.cos(a)*A*.87,R+.2,Math.sin(a)*B*.87,.9,roofG)}
[-14,0,14].forEach((z,i)=>{const color=facadePalette[i*2];const t=new THREE.Mesh(new THREE.TorusGeometry(46-i%2*4,.7,10,90,PI*.55),M(color,.38,.3));t.position.set(0,R-22,z);t.rotation.z=PI/2-PI*.275;roofG.add(t);const l=new THREE.Mesh(new THREE.TorusGeometry(46-i%2*4,.15,6,90,PI*.55),ribPalette[i*2]);l.position.set(0,R-22,z+.75);l.rotation.z=PI/2-PI*.275;roofG.add(l)});
// green walls
for(let i=0;i<6;i++){const a=PI*(.15+i*.14),m=box(6,8,.5,M(0x2e7d46,1),Math.cos(a+PI)*(A*1.05+1.6),5,Math.sin(a+PI)*(B*1.05+1.6),scene);m.rotation.y=-a+PI/2+PI}
// robots + drones
const bots=[...Array(12)].map((_,i)=>{const r=robot(1);const n=i%4;r.userData={n,a:Math.random()*7,s:(.15+Math.random()*.15)*(i%2?1:-1),rx:19+(i%3)*2,rz:12+(i%3)*1.5};FL[n].add(r);return r});
// ---------- modes / camera ----------
let day=true,goal=null,activeView='ext';const V={ext:[[100,55,115],[0,10,0]],int:[[30,9.6,17],[-8,9,-6]],roof:[[0,80,48],[0,24,0]],reset:[[100,55,115],[0,10,0]]};for(let n=0;n<4;n++)V['f'+n]=[[0,n*H+24,52],[0,n*H+1,0]];
cam.position.set(...V.ext[0]);ctl.target.set(...V.ext[1]);
function vis(f,r){FL.forEach((g,i)=>g.visible=f[i]);roofG.visible=r;document.querySelectorAll('[data-f]').forEach(c=>c.checked=c.dataset.f=='r'?r:f[+c.dataset.f])}
const names=['Ground Floor — AI information center, luxury retail, SmartShop stations, service robots','First Floor — Fashion, AR try-on zones, smart mirrors','Second Floor — Electronics, AI experience center, robotics showroom','Third Floor — Restaurants, relaxation lounges, indoor gardens'];
function updateGlazing(){
 const inside=activeView==='int',exploringFloor=activeView.startsWith('f');
 facadeGlass.opacity=inside?.07:exploringFloor?.25:day?.67:.55;
 skylightGlass.opacity=inside?.2:day?.58:.48;
 glass.opacity=inside?.07:day?.25:.2;
}
function go(v){const f=[1,1,1,1];let r=true,t=v;activeView=v;updateGlazing();
 if(v[0]=='f'){const n=+v[1];for(let i=n+1;i<4;i++)f[i]=0;r=false;$('#info').textContent=names[n]}else if(v=='int'){$('#info').textContent='Interior view — atrium, holographic display, escalators and bridges'}else if(v=='roof'){$('#info').textContent='Roof — solar array, rooftop gardens, atrium skylight'}else $('#info').textContent='Drag to orbit · scroll to zoom · click a floor to explore';
 vis(f,r);goal={p:new THREE.Vector3(...V[t][0]),t:new THREE.Vector3(...V[t][1])};document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v==v))}
function mode(d){day=d;scene.background=new THREE.Color(d?0xc3cfee:0x151129);scene.fog=new THREE.FogExp2(d?0xe6d5e9:0x1b1634,d?.0016:.0028);sun.intensity=d?1.65:.2;sun.color.set(d?0xfff2dd:0xb0a2ff);hemi.intensity=d?.48:.28;renderer.toneMappingExposure=d?.88:1.1;
 glows.forEach(m=>m.emissiveIntensity=(m.userData.b||(m.userData.b=m.emissiveIntensity))*(d?.7:2.2));stars.visible=!d;pl.forEach(l=>l.intensity=d?0:1.6);updateGlazing();setEnv(d);
 document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',(b.dataset.m=='day')==d))}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>go(b.dataset.v));
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>mode(b.dataset.m=='day'));
document.querySelectorAll('[data-f]').forEach(c=>c.onchange=()=>{if(c.dataset.f=='r')roofG.visible=c.checked;else FL[+c.dataset.f].visible=c.checked});
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();let dn;renderer.domElement.onpointerdown=e=>dn=[e.clientX,e.clientY];
renderer.domElement.onpointerup=e=>{if(Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>4)return;mp.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(mp,cam);
 const h=ray.intersectObjects(floorMeshes.filter(m=>m.parent.visible),false).find(i=>i.object.userData.floor!==undefined);if(h)go('f'+h.object.userData.floor)};
ctl.addEventListener('start',()=>goal=null);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
mode(true);
// ---------- loop ----------
const clock=new THREE.Clock();let fr=0;
(function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;fr++;
 if(goal){const k=1-Math.exp(-dt*3);cam.position.lerp(goal.p,k);ctl.target.lerp(goal.t,k);if(cam.position.distanceTo(goal.p)<.05)goal=null}
 bots.forEach(b=>{const u=b.userData;u.a+=u.s*dt;b.position.set(Math.cos(u.a)*u.rx,.5,Math.sin(u.a)*u.rz);b.rotation.y=Math.atan2(-Math.sin(u.a)*u.s,Math.cos(u.a)*u.s)*1+(u.s<0?0:0)});
 lifts.forEach(c=>{const p=(Math.sin(t*.4+c.userData.o)+1)/2;c.position.y=1.8+p*18});
 jets.forEach(j=>{j.scale.y=.6+.4*Math.sin(t*3+j.userData.p);j.position.y=1.8+1.2*j.scale.y});
 drones.forEach((d,i)=>{const a=t*.5+i*2.1,r=5+i*2;d.position.set(76+Math.cos(a)*r,6+i*1.5+Math.sin(t*2+i),40+Math.sin(a)*r)});
 FL.forEach(g=>g.children.forEach(o=>{if(o.userData.spin)o.rotation.y+=dt*o.userData.spin}));
 if(fr%5==0){[holoT,adT].forEach(tx=>{const u=tx.userData;u.fn(u.c,u.k.width,u.k.height,tx===adT?Math.floor(t/3):fr/2);tx.needsUpdate=true})}
 ctl.update();renderer.render(scene,cam)})();
