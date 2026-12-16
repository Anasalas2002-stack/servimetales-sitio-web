
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA='https://wa.me/573508055540?text=';
/* header + menú */
const hdr=document.querySelector('header'),nav=document.getElementById('nav'),mb=document.getElementById('menu');
addEventListener('scroll',()=>{hdr.classList.toggle('s',scrollY>20);document.body.classList.toggle('pasado',scrollY>innerHeight*.6)},{passive:true});
mb.onclick=()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Cerrar menú':'Abrir menú')};
nav.querySelectorAll('a').forEach(a=>a.onclick=()=>{nav.classList.remove('open');mb.setAttribute('aria-expanded',false)});

/* tema hueso / café */
document.querySelectorAll('.tema button').forEach(b=>b.onclick=()=>{
 const c=b.dataset.t==='cafe';document.body.classList.toggle('cafe',c);
 document.querySelectorAll('.tema button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 document.querySelector('meta[name=theme-color]').content=c?'#2b1c15':'#fcfbf9';try{localStorage.setItem('smf-tema2',c?'cafe':'hueso')}catch(e){}
});
let tm='';try{tm=localStorage.getItem('smf-tema2')}catch(e){}
if(tm==='hueso'||/tema=claro/.test(location.search+location.hash)){const b=document.querySelector('.tema [data-t=hueso]');b&&b.click()}

/* ======= HERO 3D: la gota que se vuelve pieza ======= */
(function(){
 const cv=document.getElementById('forja'),stage=document.getElementById('stage');
 if(!window.THREE||!cv)return;
 const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
 R.setPixelRatio(Math.min(devicePixelRatio,2));R.localClippingEnabled=true;
 R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.NoToneMapping;
 const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(28,1,.1,100);
 C.position.set(0,2.4,8.6);C.lookAt(0,.95,0);
 S.add(new THREE.HemisphereLight(0xfff4e6,0x3b2a20,.75));
 const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(4,7,5);S.add(key);
 const rim=new THREE.DirectionalLight(0xffc8a0,2.2);rim.position.set(-6,3,-4);S.add(rim);
 const fill=new THREE.DirectionalLight(0xffffff,.45);fill.position.set(-3,2,6);S.add(fill);

 // textura de fundición (rugosa) generada
 const nc=document.createElement('canvas');nc.width=nc.height=256;const nx=nc.getContext('2d');
 const id=nx.createImageData(256,256);for(let i=0;i<id.data.length;i+=4){const v=120+Math.random()*90|0;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}
 nx.putImageData(id,0,0);const bump=new THREE.CanvasTexture(nc);bump.wrapS=bump.wrapT=THREE.RepeatWrapping;bump.repeat.set(3,3);

 const U={heat:{value:0},fill:{value:-1}};
 const clip=new THREE.Plane(new THREE.Vector3(0,-1,0),0);
 function hot(m){m.clippingPlanes=[clip];m.side=THREE.DoubleSide;m.onBeforeCompile=s=>{
  s.uniforms.uHeat=U.heat;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vY;').replace('#include <project_vertex>','#include <project_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHeat;varying float vY;\nvec3 heatc(float t){vec3 a=mix(vec3(.3,.015,.0),vec3(.85,.08,.01),smoothstep(.0,.35,t));vec3 b=mix(vec3(1.,.26,.02),vec3(1.,.48,.1),smoothstep(.75,1.,t));return mix(a,b,smoothstep(.3,.75,t));}')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat hh=clamp(uHeat*1.5-vY*.2,0.,1.);totalEmissiveRadiance+=heatc(hh)*smoothstep(0.,.25,hh);diffuseColor.rgb*=1.-smoothstep(0.,.4,hh);');
 };return m}
 const iron=hot(new THREE.MeshStandardMaterial({color:0x2e2926,roughness:.48,metalness:.72,bumpMap:bump,bumpScale:.025}));
 const bronze=hot(new THREE.MeshStandardMaterial({color:0xb07a3c,roughness:.35,metalness:.9}));

 const P=new THREE.Group();S.add(P);
 // base con perforaciones
 const rr=(w,h,r)=>{const s=new THREE.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s};
 const bs=rr(3.1,1.7,.22);[[-1.2,-.52],[1.2,-.52],[-1.2,.52],[1.2,.52]].forEach(([x,y])=>{const h=new THREE.Path();h.absarc(x,y,.14,0,Math.PI*2,true);bs.holes.push(h)});
 const ex={depth:.26,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3,curveSegments:28};
 const base=new THREE.Mesh(new THREE.ExtrudeGeometry(bs,ex),iron);base.rotation.x=-Math.PI/2;base.position.y=0;P.add(base);
 // orejas
 const os=new THREE.Shape();os.moveTo(-1.05,0);os.lineTo(1.05,0);os.lineTo(.62,1.28);os.absarc(0,1.42,.64,-.22,Math.PI+.22,false);os.lineTo(-1.05,0);
 const oh=new THREE.Path();oh.absarc(0,1.42,.3,0,Math.PI*2,true);os.holes.push(oh);
 const oex={depth:.24,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3,curveSegments:36};
 [-.5,.26].forEach(z=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(os,oex),iron);m.position.set(0,.3,z);P.add(m)});
 // nervio
 const ns=new THREE.Shape();ns.moveTo(-.9,0);ns.lineTo(.9,0);ns.lineTo(.42,.85);ns.lineTo(-.42,.85);ns.lineTo(-.9,0);
 const nerv=new THREE.Mesh(new THREE.ExtrudeGeometry(ns,{depth:.62,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:2}),iron);nerv.position.set(0,.3,-.31);P.add(nerv);
 // buje de bronce
 const prof=[new THREE.Vector2(.2,-.66),new THREE.Vector2(.31,-.66),new THREE.Vector2(.31,.66),new THREE.Vector2(.2,.66),new THREE.Vector2(.2,-.66)];
 const buje=new THREE.Mesh(new THREE.LatheGeometry(prof,40),bronze);buje.rotation.x=Math.PI/2;buje.position.set(0,1.72,0);P.add(buje);
 P.position.y=-.15;
 const TOP=2.5;

 // sombra y resplandor en el piso
 const gc=(c1,c2)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,c1);r.addColorStop(1,c2);g.fillStyle=r;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)};
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(5.4,3.6),new THREE.MeshBasicMaterial({map:gc('rgba(0,0,0,.6)','rgba(0,0,0,0)'),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=-.2;S.add(sh);
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(6,4),new THREE.MeshBasicMaterial({map:gc('rgba(255,120,30,1)','rgba(255,120,30,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));glow.rotation.x=-Math.PI/2;glow.position.y=-.19;S.add(glow);
 const pl=new THREE.PointLight(0xff7a2a,0,8);pl.position.set(0,1.2,1.4);S.add(pl);

 // gota (como en el logo)
 const gota=new THREE.Mesh(new THREE.SphereGeometry(.26,32,24),new THREE.MeshBasicMaterial({color:0xff7a22}));
 gota.geometry.translate(0,.12,0);S.add(gota);
 // chispas
 const N=160,pp=new Float32Array(N*3),vv=new Float32Array(N*3),life=new Float32Array(N);
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pp,3));
 const sp=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffa04a,size:.06,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));S.add(sp);
 function burst(y,n){for(let i=0,k=0;i<N&&k<n;i++)if(life[i]<=0){k++;life[i]=.6+Math.random()*.9;pp[i*3]=(Math.random()-.5)*.6;pp[i*3+1]=y;pp[i*3+2]=(Math.random()-.5)*.6;const a=Math.random()*Math.PI*2,s=1+Math.random()*2.6;vv[i*3]=Math.cos(a)*s;vv[i*3+1]=2+Math.random()*3.5;vv[i*3+2]=Math.sin(a)*s}}

 let t0=performance.now(),phase=0,tx=0,ty=0,mx=0,my=0,scrollR=0;
 function start(){t0=performance.now();phase=1;U.heat.value=1;clip.constant=-.4;gota.visible=true;gota.position.set(0,5.2,0)}
 if(RM){phase=3;U.heat.value=0;clip.constant=TOP+1;gota.visible=false}else start();
 stage.addEventListener('click',()=>{if(!RM)start()});
 stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5});
 stage.addEventListener('pointerleave',()=>{mx=my=0});

 function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);C.aspect=w/h;
  C.position.z=w<700?12.5:8.6;C.updateProjectionMatrix()}
 size();addEventListener('resize',size);
 let vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)loop()}).observe(stage);
 let last=performance.now(),running=false;
 function loop(){if(running)return;running=true;requestAnimationFrame(tick)}
 function tick(now){
  const dt=Math.min((now-last)/1000,.05);last=now;const t=(now-t0)/1000;
  if(phase===1){ // cae la gota
   const k=Math.min(t/.75,1);gota.position.y=5.2-(5.2-.3)*k*k;gota.scale.set(1-k*.25,1+k*.5,1-k*.25);
   if(k>=1){phase=2;t0=now;gota.visible=false;burst(.2,70)}
  }else if(phase===2){ // llena el molde y enfría
   const k=Math.min(t/1.3,1);clip.constant=-.4+(TOP+.6)*(1-Math.pow(1-k,2.2));
   if(Math.random()<.5&&k<1)burst(clip.constant-.15,3);
   U.heat.value=t<1.5?1:Math.max(0,1-Math.pow((t-1.5)/4.2,1.1));
   if(U.heat.value<=0&&k>=1)phase=3;
  }
  // chispas
  let any=false;for(let i=0;i<N;i++){if(life[i]>0){any=true;life[i]-=dt;vv[i*3+1]-=9*dt;pp[i*3]+=vv[i*3]*dt;pp[i*3+1]+=vv[i*3+1]*dt;pp[i*3+2]+=vv[i*3+2]*dt;if(pp[i*3+1]<-.2){pp[i*3+1]=-.2;vv[i*3+1]*=-.3}}else pp[i*3+1]=-99}
  sg.attributes.position.needsUpdate=true;
  const h=U.heat.value;glow.material.opacity=h*.75;pl.intensity=h*3.2;
  tx+=(mx*.5-tx)*.06;ty+=(my*.25-ty)*.06;
  P.rotation.y+=dt*.28;P.rotation.x=ty*.5;
  S.rotation.y=tx;
  R.render(S,C);
  if(vis)requestAnimationFrame(tick);else running=false;
 }
 loop();
})();

/* ======= Manifiesto palabra por palabra ======= */
const mp=document.getElementById('manp');if(mp)mp.innerHTML=mp.textContent.split(' ').map(w=>`<span class="w">${w}</span>`).join(' ');
const words=mp?[...mp.querySelectorAll('.w')]:[];

/* ======= Microestructuras: vista de microscopio en WebGL ======= */
(function(){
 const cv=document.getElementById('micro');if(!cv)return;
 const gl=cv.getContext('webgl',{antialias:false,premultipliedAlpha:false});
 const btns=[...document.querySelectorAll('.ml button')];
 const sel=b=>btns.forEach(x=>x.setAttribute('aria-selected',x===b));
 if(!gl){btns.forEach(b=>b.onclick=()=>sel(b));return}
 const vs='attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
 const fs=`precision highp float;varying vec2 v;uniform float uT,uA,uB,uP,uZ;
 float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
 float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
 float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*nz(p);p*=2.03;a*=.5;}return s;}
 vec4 vor(vec2 p){vec2 n=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=n;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 r=g+h2(n+g)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=n+g;}else if(d<d2)d2=d;}return vec4(sqrt(d1),sqrt(d2),id);}
 float lam(vec2 p,vec2 id,float fr){float a=h1(id)*6.283+(fbm(p*2.)-.5)*.8;vec2 d=vec2(cos(a),sin(a));float s=sin(dot(p,d)*fr*2.2+fbm(p*5.)*6.);float mot=fbm(p*7.+id);return .26+.13*smoothstep(-.6,.6,s)+.16*mot;}
 float gb(vec4 g){return 1.-smoothstep(.0,.03,g.y-g.x);}
 float nodular(vec2 p){
  vec4 n=vor(p*1.05+17.);float r=(.07+.10*h1(n.zw))*step(.12,h1(n.zw+8.));
  float d=n.x+(fbm(p*14.)-.5)*.03;
  vec4 g=vor(p*2.6);
  float ferr=.88-.04*fbm(p*5.);ferr=mix(ferr,ferr*.62,gb(g));
  float halo=r+.13+.08*h1(n.zw+2.)+(fbm(p*6.)-.5)*.06;
  float m=mix(ferr,lam(p,g.zw,120.),smoothstep(halo,halo+.03,d));
  float core=.09+.05*nz(vec2(atan(n.y-.5,n.x)*5.,d*55.))+.04*fbm(p*35.);
  m=mix(m,core,smoothstep(r,r-.01,d));
  return m-.05*(smoothstep(r+.015,r,d)-smoothstep(r,r-.02,d));}
 float flake(vec2 p){float best=1.;vec2 n=floor(p);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=n+vec2(float(i),float(j));for(int k=0;k<2;k++){vec2 cc=c+float(k)*7.3;vec2 q=p-(c+h2(cc));float a=h1(cc)*3.1416;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;float L=.22+.38*h1(cc+3.);float cu=(h1(cc+5.)-.5)*1.6;float y=q.y-cu*q.x*q.x+(nz(q*14.+cc)-.5)*.03;float w=.014*(1.-pow(min(abs(q.x)/L,1.),2.))+.0015;float dd=abs(y)/w;if(abs(q.x)<L)best=min(best,dd);}}return best;}
 float gris(vec2 p){vec4 g=vor(p*2.4);float m=mix(lam(p,g.zw,140.),.84,step(.9,h1(g.zw)));m=mix(m,m*.6,gb(g));float f=min(flake(p*1.25),flake(p*2.1+31.));return mix(.07+.05*nz(p*40.),m,smoothstep(.7,1.,f));}
 float blanco(vec2 p){vec2 w=p+vec2(fbm(p*2.2),fbm(p*2.2+5.))*.8;float den=fbm(w*1.7)+.12*fbm(p*14.);
  float cem=.93-.04*fbm(p*6.);vec4 s=vor(p*26.);float led=smoothstep(.5,.62,fbm(p*1.3+9.));
  cem=mix(cem,.38,led*smoothstep(.3,.22,s.x));
  float pe=lam(p,floor(w*3.),170.)*.85;float m=mix(cem,pe,smoothstep(.47,.44,den));
  float edge=1.-smoothstep(0.,.02,abs(den-.455));return m-edge*.18;}
 float aleado(vec2 p){vec4 g=vor(p*3.);float a=h1(g.zw)*3.1416+floor(h1(g.zw+2.)*3.)*1.05;vec2 d=vec2(cos(a),sin(a));vec2 q=p*3.-g.zw;
  float nd=abs(sin(dot(q,d)*34.+h1(floor(vec2(dot(q,d)*3.5,dot(q,vec2(-d.y,d.x))*.8))+g.zw)*6.));
  float m=.38+.2*smoothstep(.2,.9,nd)+.12*fbm(p*12.);m=mix(m,m*.55,gb(g));
  vec4 c=vor(p*1.5+9.);vec2 cq=p*1.5+9.-c.zw-h2(c.zw);float an=h1(c.zw+1.)*3.;cq=mat2(cos(an),-sin(an),sin(an),cos(an))*cq;
  float hx=max(abs(cq.x)*.866+abs(cq.y)*.5,abs(cq.y))*(1.+(fbm(cq*9.+c.zw)-.5)*.35);float sz=(.09+.14*h1(c.zw+4.))*step(.3,h1(c.zw+6.));
  float carb=smoothstep(sz,sz-.01,hx);float ol=smoothstep(sz+.025,sz,hx)-carb;
  return mix(m-ol*.35,.95-.04*nz(p*30.),carb);}
 float mode(float k,vec2 p){if(k<.5)return nodular(p);if(k<1.5)return gris(p);if(k<2.5)return blanco(p);return aleado(p);}
 void main(){vec2 uv=v;vec2 p=uv*uZ+vec2(uT*.018,uT*.009)+3.;
  float A=mode(uA,p),B=mode(uB,p);
  float r=length(uv)+(fbm(p*2.5)-.5)*.35;float fr=uP*1.9-.2;float m=smoothstep(fr-.08,fr,r);
  float val=mix(B,A,m);val+=.22*(1.-abs(m-.5)*2.)*step(.001,uP)*step(uP,.999);
  vec3 dark=vec3(.10,.075,.06),light=vec3(.98,.93,.84);vec3 col=mix(dark,light,clamp(val,0.,1.));
  col*=.92+.12*(1.-length(uv-vec2(-.3,.35))*.6);col*=smoothstep(1.08,.55,length(uv));
  col+=(h1(uv*512.+fract(uT)*91.)-.5)*.035;
  gl_FragColor=vec4(col,1.);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
 const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 const u={};['uT','uA','uB','uP','uZ'].forEach(n=>u[n]=gl.getUniformLocation(pr,n));
 let A=0,B=0,P=1,z=2.4,zt=2.4,t0=performance.now(),vis=false,run=false;
 const lupa=cv.parentElement;
 lupa.addEventListener('pointerenter',()=>zt=1.7);lupa.addEventListener('pointerleave',()=>zt=2.4);
 function size(){const d=Math.min(devicePixelRatio,1.5),w=cv.clientWidth;cv.width=cv.height=Math.round(w*d);gl.viewport(0,0,cv.width,cv.height)}
 size();addEventListener('resize',size);
 function frame(now){const t=(now-t0)/1000;if(P<1)P=Math.min(1,P+1/60/1.1);z+=(zt-z)*.04;
  gl.uniform1f(u.uT,RM?0:t);gl.uniform1f(u.uA,A);gl.uniform1f(u.uB,B);gl.uniform1f(u.uP,P);gl.uniform1f(u.uZ,z);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(vis&&!RM)requestAnimationFrame(frame);else run=false}
 const go=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)go()}).observe(cv);
 btns.forEach(b=>b.onclick=()=>{sel(b);const k=+b.dataset.m;if(k===B)return;A=B;B=k;P=RM?1:0;
  lupa.classList.remove('foco');void lupa.offsetWidth;lupa.classList.add('foco');go()});
 window.drawMicro=()=>{};
})();
/* ======= Líneas de producto ======= */
const lis=[...document.querySelectorAll('.li')],imgs=[...document.querySelectorAll('.vis img')];
function setLi(i){lis.forEach((l,j)=>l.classList.toggle('on',i===j));imgs.forEach((m,j)=>m.classList.toggle('on',i===j))}
lis.forEach((l,i)=>{l.addEventListener('mouseenter',()=>setLi(i));l.addEventListener('focus',()=>setLi(i));l.addEventListener('click',e=>{if(!l.classList.contains('on')){e.preventDefault();setLi(i)}})});

/* ======= Catálogo ======= */
const CAT=window.CAT||[],grid=document.getElementById('grid'),q=document.getElementById('q'),cuenta=document.getElementById('cuenta'),vermas=document.getElementById('vermas'),vacio=document.getElementById('vacio');
if(grid){
const L0=+(grid.dataset.lim||12);
const marcas=['Todas',...new Set(CAT.map(x=>x[2]))];let marca='Todas',lim=L0;
const fm=document.getElementById('marcas');
if(fm)marcas.forEach(m=>{const b=document.createElement('button');b.textContent=m;b.setAttribute('aria-pressed',m==='Todas');b.onclick=()=>{marca=m;lim=L0;fm.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));pinta()};fm.appendChild(b)});
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function pinta(){
 const t=norm(q.value.trim());
 const f=CAT.filter(x=>(marca==='Todas'||x[2]===marca)&&(!t||norm(x.join(' ')).includes(t)));
 cuenta.textContent=f.length===1?'1 referencia':f.length+' referencias';
 vacio.style.display=f.length?'none':'block';
 grid.innerHTML=f.slice(0,lim).map(x=>{
  const row=(k,v)=>v?`<dt>${k}</dt><dd>${esc(v)}</dd>`:'';
  return `<article class="pz"><div class="im"><img src="img/cat/${x[0]}.webp" alt="Pieza SMF ${x[0]} ${esc(x[4])}" loading="lazy" width="916" height="560"></div><div class="tx"><span class="mk">${esc(x[2])}</span><span class="cd">${x[0]}</span><dl>${row('OEM',x[1])}${row('Ubicación',x[3])}${row('Referencia',x[4])}${row('Detalle',x[5])}</dl><a href="${WA+encodeURIComponent('Hola SMF, quiero cotizar la referencia '+x[0]+(x[4]?' ('+x[4]+')':''))}" target="_blank" rel="noopener">Cotizar esta pieza →</a></div></article>`}).join('');
 if(vermas)vermas.style.display=f.length>lim?'':'none';
}
q.addEventListener('input',()=>{lim=L0;pinta()});if(vermas)vermas.onclick=()=>{lim+=12;pinta()};pinta();
}

/* ======= Cotizador por pasos ======= */
const fo=document.getElementById('form');
if(fo){
 const steps=[...fo.querySelectorAll('.coti-step')],dots=[...fo.querySelectorAll('.paso-n i')],sig=document.getElementById('sig'),atras=document.getElementById('atras');
 const vimg=[...document.querySelectorAll('.coti-vis img')];let k=0;
 const LIN=['Soportería','Ladrilleras','Construcción','Ferrocarril','Pieza a la medida'];
 const upd=()=>{const d=new FormData(fo);['linea','hierro','cant'].forEach(n=>{const e=document.querySelector(`[data-r=${n}]`);if(e)e.textContent=d.get(n)});
  const i=LIN.indexOf(d.get('linea'));vimg.forEach((m,j)=>m.classList.toggle('on',j===i))};
 fo.addEventListener('change',upd);
 const show=n=>{k=n;steps.forEach((s,i)=>s.classList.toggle('on',i===k));dots.forEach((d,i)=>d.classList.toggle('on',i<=k));atras.hidden=k===0;
  sig.firstChild.textContent=k===steps.length-1?'Enviar por WhatsApp ':'Continuar ';const f=steps[k].querySelector('input,textarea');f&&f.focus({preventScroll:true})};
 atras.onclick=()=>show(k-1);
 sig.onclick=()=>{
  if(k<steps.length-1)return show(k+1);
  const d=new FormData(fo);
  if(!d.get('nombre')||!d.get('tel')){(!d.get('nombre')?fo.nombre:fo.tel).focus();return}
  const msg=`Hola SMF, soy ${d.get('nombre')}${d.get('empresa')?' de '+d.get('empresa'):''}.\nNecesito: ${d.get('linea')}.\nHierro: ${d.get('hierro')}.\nCantidad: ${d.get('cant')}.\n${d.get('detalle')||''}\nTeléfono: ${d.get('tel')}${d.get('correo')?'\nCorreo: '+d.get('correo'):''}`;
  let a=fo.querySelector('.go');if(!a){a=document.createElement('a');a.className='btn g go';a.target='_blank';a.rel='noopener';a.style.marginTop='10px';a.style.justifyContent='center';a.textContent='Abrir WhatsApp con su cotización';fo.querySelector('.nav-p').after(a)}
  a.href=WA+encodeURIComponent(msg);a.focus();
 };
 fo.addEventListener('submit',e=>e.preventDefault());
}

/* ======= Animaciones de scroll ======= */
if(window.gsap&&!RM){
 gsap.registerPlugin(ScrollTrigger);
 if(document.querySelector('.hero')){gsap.from('.hero h1 .l>span',{yPercent:110,duration:1.1,ease:'power4.out',stagger:.12});gsap.from('.hero .sub,.hero .cta',{opacity:0,y:20,duration:.9,delay:.45,stagger:.1})}
 if(document.querySelector('.ph-head'))gsap.from('.ph-head h1,.ph-head p',{opacity:0,y:40,duration:1,ease:'power3.out',stagger:.12});
 gsap.utils.toArray('.rv').forEach(el=>gsap.to(el,{opacity:1,y:0,duration:1,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 85%'}}));
 if(mp)ScrollTrigger.create({trigger:'#manp',start:'top 80%',end:'bottom 45%',scrub:true,onUpdate:s=>{const n=Math.round(s.progress*words.length);words.forEach((w,i)=>w.style.opacity=i<n?1:.16)}});
 if(document.getElementById('parx'))gsap.fromTo('#parx',{yPercent:-12},{yPercent:0,ease:'none',scrollTrigger:{trigger:document.getElementById('parx').parentElement,start:'top bottom',end:'bottom top',scrub:true}});
 if(document.querySelector('.sec'))gsap.from('.sec li',{opacity:0,y:40,stagger:.05,duration:.7,scrollTrigger:{trigger:'.sec',start:'top 75%'}});

 // proceso
 if(document.querySelector('.pro')){const pasos=gsap.utils.toArray('.paso'),bars=gsap.utils.toArray('.barra i');
 const tl=gsap.timeline({scrollTrigger:{trigger:'.pro',start:'top top',end:'+=3600',pin:'.pro-pin',scrub:.6}});
 const show=(i,at)=>{if(i>0)tl.to(pasos[i-1],{opacity:0,y:-24,duration:.3},at);tl.to(pasos[i],{opacity:1,y:0,duration:.3},at+.15)};
 bars.forEach((b,i)=>tl.to(b,{scaleX:1,duration:1,ease:'none'},i));
 // 01 escuchamos: el modelo se dibuja
 tl.fromTo('#modelo',{strokeDashoffset:600,opacity:0},{strokeDashoffset:0,opacity:1,duration:.8},0)
   .fromTo(['#cope','#drag'],{opacity:.25},{opacity:.25,duration:.01},0);
 // 02 desarrollamos: el modelo se rellena (impresión 3D)
 show(1,1);tl.to('#modelo',{attr:{'stroke-dasharray':'0 0'},fill:'rgba(240,122,62,.25)',duration:.6},1.2);
 // 03 moldeamos: arena alrededor, modelo sale, queda la cavidad
 show(2,2);tl.to(['#cope','#drag'],{opacity:1,duration:.4},2.05).to('#cavidad',{opacity:1,duration:.2},2.4).to('#modelo',{y:-260,opacity:0,duration:.5},2.45).to('#canal',{opacity:1,duration:.3},2.6);
 // 04 fundimos: cuchara, chorro y llenado
 show(3,3);tl.to('#cuchara',{opacity:1,duration:.2},3.0).to('#cuchara',{rotation:-24,svgOrigin:'540 140',duration:.3},3.1)
   .to('#chorro',{attr:{height:46},duration:.15},3.3).to('#metal',{opacity:1,duration:.05},3.35).to('#nivel',{attr:{y:180,height:310},duration:.55,ease:'none'},3.4)
   .to('#chorro',{attr:{height:0,y:186},duration:.15},3.85).to('#cuchara',{rotation:0,opacity:0,duration:.25},3.9);
 // 05 enfría, desmolda, revisa
 show(4,4);tl.to('#pieza',{opacity:1,duration:.01},4.0).to('#metal',{opacity:0,duration:.45},4.05)
   .to('#cope',{y:-170,opacity:0,duration:.4},4.4).to('#drag',{y:130,opacity:0,duration:.4},4.4).to(['#cavidad','#canal'],{opacity:0,duration:.3},4.4)
   .to('#pieza',{y:-60,duration:.4},4.6).to('#ok',{opacity:1,rotation:90,svgOrigin:'380 320',duration:.4},4.6);}
}else{document.querySelectorAll('.rv').forEach(e=>e.style.cssText='opacity:1;transform:none');words.forEach(w=>w.style.opacity=1);
 document.querySelectorAll('.paso').forEach((p,i)=>{p.style.position='static';p.style.opacity=1;p.style.transform='none';p.style.marginBottom='18px'});const pp=document.querySelector('.pro-pin');if(pp){pp.style.height='auto';pp.style.padding='90px 0';document.getElementById('pieza').setAttribute('opacity',1)}}
