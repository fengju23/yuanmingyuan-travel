function pondReflection(T,group,island){
  const rig=new T.Scene(),sun=new T.DirectionalLight(),sky=new T.HemisphereLight();
  rig.add(sun,sky);rig.children.push(group,Pi.root,island);
  const cam=new T.PerspectiveCamera(64,1,.09,130),vp=new T.Matrix4();
  const rt=new T.WebGLRenderTarget(640,384,{depthBuffer:true,stencilBuffer:false});
  const uni=lake.optics;
  uni.uMirrorTex.value=rt.texture;
  const point=new T.Vector3(),dir=new T.Vector3(),clear=new T.Color();
  let last=-20;
  return (time,dist,weather)=>{
    const k=1-THREEClamp((dist-40)/42);
    uni.uPond.value=k;uni.uShower.value=weather;
    if(!k||Kn.position.y<-.61){uni.uPond.value=0;return}
    if(time-last<.058&&Kn.position.distanceToSquared(point)<.3)return;
    last=time;
    if(Fn===0&&rt.width!==416)rt.setSize(416,256);
    if(Fn===1&&rt.width!==640)rt.setSize(640,384);
    if(Fn===2&&rt.width!==896)rt.setSize(896,512);
    Kn.getWorldDirection(dir);
    point.copy(Kn.position);
    cam.position.set(point.x,-1.30-point.y,point.z);
    dir.y*=-1;cam.up.set(0,-1,0);cam.lookAt(dir.add(cam.position));
    cam.fov=Math.min(Kn.fov+15,100);cam.aspect=Kn.aspect;
    cam.updateMatrixWorld();cam.updateProjectionMatrix();
    vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    uni.uMirrorVP.value.copy(vp);
    const light=an.children.find(o=>o.isHemisphereLight);
    sky.color.copy(light.color);sky.groundColor.copy(light.groundColor);sky.intensity=light.intensity;
    sun.color.copy(sm.sun.color);sun.intensity=sm.sun.intensity;
    sun.position.copy(sm.sun.position).sub(sm.sun.target.position);
    rig.fog=an.fog;
    const prev=di.getRenderTarget(),opacity=di.getClearAlpha(),shadow=di.shadowMap.autoUpdate;
    di.getClearColor(clear);di.shadowMap.autoUpdate=false;
    di.setClearColor(0,0);di.setRenderTarget(rt);di.render(rig,cam);
    di.setRenderTarget(prev);di.setClearColor(clear,opacity);di.shadowMap.autoUpdate=shadow;
  };
  function THREEClamp(x){return Math.max(0,Math.min(x,1))}
}
function lakeMist(T,root){
  let seed=398;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const field=new Float32Array(1050*6),g=new T.BufferGeometry(),attr=new T.BufferAttribute(field,3);
  g.setAttribute('position',attr);
  const rain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xd7f8ff,transparent:true,opacity:.33,depthWrite:false}));
  rain.frustumCulled=false;
  root.add(rain);
  const ripples=new T.InstancedMesh(new T.RingGeometry(.91,1,18),new T.MeshBasicMaterial({color:0xd4f1e7,side:T.DoubleSide,transparent:true,opacity:.32,depthWrite:false}),220);
  ripples.frustumCulled=false;root.add(ripples);
  const fire=new Float32Array(144*3),bg=new T.BufferGeometry();
  bg.setAttribute('position',new T.BufferAttribute(fire,3));
  function aura(){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
    const c=canvas.getContext('2d'),d=c.createRadialGradient(64,64,0,64,64,64);
    d.addColorStop(0,'#fffce9');d.addColorStop(.1,'#fffdd5e8');d.addColorStop(.29,'#ffce7466');d.addColorStop(1,'#ffdf8b00');
    c.fillStyle=d;c.fillRect(0,0,128,128);return new T.CanvasTexture(canvas);
  }
  const glow=aura();
  const bugs=new T.Points(bg,new T.PointsMaterial({map:glow,color:0xffea73,size:.26,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  bugs.frustumCulled=false;root.add(bugs);
  const points=Array.from({length:1050},()=>[-31+rand()*34,-32+rand()*36,rand()]);
  const m=new T.Object3D();
  const frac=t=>t-Math.floor(t);
  function update(t,k,wind,night,r){
    const snow=k===3;
    rain.visible=r>.025;ripples.visible=rain.visible&&!snow;
    if(rain.visible){
      rain.material.opacity=r*(snow?.55:.34);ripples.material.opacity=r*.25;
      const rate=snow?.125:1.16;
      for(let j=0;j<points.length;j++){
        const [x,z,phase]=points[j],y=frac(phase-t*rate)*10;
        const u=x-y*.14+.3*Math.sin(t*.43+j*4.3);
        const hidden=Math.hypot(u+8,z+17.38)<4.25&&y<5.1;
        const i=j*6;
        field[i]=u;field[i+1]=hidden?-4:y;field[i+2]=z;field[i+3]=u+(snow?.012:.056);field[i+4]=hidden?-4:y-(snow?.048:.34);field[i+5]=z;
        if(j<220){
          const a=frac(phase-t*rate),size=.025+.23*(1-a);
          m.position.set(x+.3*Math.sin(t*.43+j*4.3),.018,z);m.rotation.x=-Math.PI/2;
          m.scale.setScalar(size);m.updateMatrix();ripples.setMatrixAt(j,m.matrix);
        }
      }
      ripples.instanceMatrix.needsUpdate=true;attr.needsUpdate=true;
    }
    bugs.visible=k!==3&&night>.08;
    if(bugs.visible){
      for(let j=0;j<144;j++){
        let [x,z,p]=points[j];
        fire[j*3]=x+.58*Math.sin(t*.54+j);fire[j*3+1]=.5+p*1.63+.43*Math.sin(t*.91+j*2);fire[j*3+2]=z+1.3*Math.cos(t*.28-j);
      }
      bugs.material.opacity=night*(.87+.13*Math.sin(t*2));bg.attributes.position.needsUpdate=true;
    }
  }
  return {update,glow};
}
function riverLanterns(T,root,glow){
  const group=new T.Group();root.add(group);
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),pos=[],colors=[];
  const pt=(r,a,h)=>[r*Math.cos(a),h,r*Math.sin(a)];
  function tri(a,b,c,A,B,C){pos.push(...a,...b,...c);for(const k of [A,B,C])colors.push(...new T.Color(k).toArray())}
  for(let j=0;j<3;j++){
    const count=7+j*2;
    for(let i=0;i<count;i++){
      const a=(i+j*.18)*Math.PI*2/count;
      const petal=(u,v)=>{
        const angle=a+v*.39*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.62);
        return pt(.045+u*(.138+j*.067),angle,.025+(.24-.083*j)*u+.044*v*v+.033*Math.sin(u*5.4));
      };
      const color=u=>u>.79?[0xffe8b8,0xff9e78,0xff6975][j]:u>.35?[0xffc754,0xff6e47,0xd82e4a][j]:0xffdd63;
      for(let y=0;y<6;y++)for(let x=-2;x<2;x++){
        const u=y/6,w=(y+1)/6,v=x*.5;
        const p=petal(u,v),q=petal(u,v+.5),r=petal(w,v),s=petal(w,v+.5);
        tri(p,r,q,color(u),color(w),color(u));tri(q,r,s,color(u),color(w),color(w));
      }
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const n=36,petals=new T.InstancedMesh(geom,mat,n),light=new T.InstancedMesh(new T.SphereGeometry(.069,9,7),new T.MeshBasicMaterial({color:0xfffdd9}),n);
  const halo=new T.InstancedMesh(new T.PlaneGeometry(1.8,1.8),new T.MeshBasicMaterial({map:glow,color:0xff9a37,blending:T.AdditiveBlending,transparent:true,opacity:.92,depthWrite:false}),n);
  const pools=new T.InstancedMesh(new T.PlaneGeometry(2.32,2.32),new T.MeshBasicMaterial({map:glow,color:0xff8a16,blending:T.AdditiveBlending,transparent:true,opacity:.78,depthWrite:false}),n);
  for(let geo of [petals,light,halo,pools]){geo.frustumCulled=false;group.add(geo)}
  const list=[],m=new T.Object3D();
  function release(x,z,t){
    for(let j=0;j<12;j++){
      const angle=j*2.4,r=j===0?.1:1.15+2.6*j/12;
      list.push([x+r*Math.cos(angle),z+r*Math.sin(angle),t+.12*j]);
    }
    while(list.length>n)list.shift();
  }
  function update(t){
    group.visible=!!list.length;
    for(const geo of [petals,light,halo,pools])geo.count=list.length;
    list.forEach(([x,z,start],i)=>{
      const a=t-start,sz=Math.max(.0001,Math.min(1,2.6*a))*(.84+.2*Math.sin(i*1.7));
      m.position.set(x+.45*Math.sin(a*.38+i),.064+.018*Math.cos(a*2+i),z+.56*Math.cos(a*.32+i));
      m.rotation.set(.067*Math.sin(a+i),a*.2+i,0);
      m.scale.setScalar(sz);m.updateMatrix();petals.setMatrixAt(i,m.matrix);
      m.rotation.set(-Math.PI/2,0,0);m.updateMatrix();pools.setMatrixAt(i,m.matrix);
      m.position.y+=sz*.196;m.rotation.set(0,0,0);m.scale.set(sz,sz*(1.75+.27*Math.sin(i+t*7)),sz);m.updateMatrix();light.setMatrixAt(i,m.matrix);
      m.quaternion.copy(Kn.quaternion);m.scale.setScalar(sz);m.updateMatrix();halo.setMatrixAt(i,m.matrix);
    });
    for(const mesh of [petals,light,halo,pools])mesh.instanceMatrix.needsUpdate=true;
  }
  return {release,update,clear(){list.length=0}};
}
function streamBed(T,root){
  const tile=document.createElement('canvas');tile.width=tile.height=768;
  const g=tile.getContext('2d');
  g.fillStyle='#345250';g.fillRect(0,0,768,768);
  let seed=8837;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<7200;i++){
    const x=768*r(),y=768*r(),a=2+10*r(),b=a*(.42+.41*r());
    const hue=['#628375','#506758','#466968','#8b8c68','#547474','#657967'][i%6];
    const grad=g.createLinearGradient(x-a,y-b,x+a,y+b);
    grad.addColorStop(0,hue);grad.addColorStop(.94,'#2b514d');g.fillStyle=grad;
    g.beginPath();g.ellipse(x,y,a,b,r()*3,0,2*Math.PI);g.fill();
  }
  const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;
  const bed=new T.Mesh(new T.PlaneGeometry(9,9),new T.MeshLambertMaterial({map}));
  bed.position.set(-8,-.66,-2.3);bed.rotation.x=-Math.PI/2;root.add(bed);
}

function tripJournal(){
  const $=s=>document.getElementById(s);
  const locations=['锦鲤争食','白鹭掠波','泛舟放灯'];
  const advice=['在曲桥边撒一把鱼食','走进听荷亭，静候双鹭起飞','坐上小船，放下三组莲灯'];
  const ids=locations.map((_,i)=>'YuanMing.trip.image.'+i);
  const cards=ids.map((id,i)=>{
    try{const jpg=localStorage.getItem(id);return jpg?.startsWith('data:image/jpeg;base64,')?jpg:null}catch{return null}
  });
  const dialog=$('tripBook');
  let special=false,done=0;
  function capture(i){
    const canvas=document.createElement('canvas'),src=$('gl');
    canvas.width=804;canvas.height=468;
    const ctx=canvas.getContext('2d');
    const scale=Math.max(804/src.width,468/src.height);
    ctx.drawImage(src,(804-src.width*scale)/2,(468-src.height*scale)/2,src.width*scale,src.height*scale);
    cards[i]=canvas.toDataURL('image/jpeg',.9);
    try{localStorage.setItem(ids[i],cards[i])}catch{}
  }
  function render(){
    const canvas=$('tripPaper'),ctx=canvas.getContext('2d');
    const w=1040,h=1740;
    const grad=ctx.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#fcf0d3');grad.addColorStop(.5,'#f5e7c4');grad.addColorStop(1,'#e7cea3');
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#976633';ctx.lineWidth=2;ctx.strokeRect(24,24,w-48,h-48);
    ctx.lineWidth=1;ctx.strokeRect(33,33,w-66,h-66);
    const text=(x,y,s,k,c='#1c4139',font='brush')=>{
      ctx.textAlign='center';ctx.font=k+'px '+font+',KaiTi,serif';ctx.fillStyle=c;ctx.fillText(s,x,y);
    };
    text(520,135,'荷 塘 小 记',86);
    text(215,119,'圆 明 游 记',31,'#704d28','KaiTi');
    text(830,119,'曲 院 风 荷',31,'#704d28','KaiTi');
    for(let i=0;i<3;i++){
      const y=192+i*491;
      ctx.strokeStyle='#916634';ctx.lineWidth=2;ctx.strokeRect(166,y-5,814,478);
      const img=new Image();
      if(cards[i]){
        img.onload=()=>ctx.drawImage(img,171,y,804,468);img.src=cards[i];
      }else{
        ctx.fillStyle='#ebe0c6';ctx.fillRect(171,y,804,468);
        text(574,y+244,advice[i],36,'#8d7551','KaiTi');
      }
      [...locations[i]].forEach((letter,j)=>text(103,y+136+j*58,letter,51));
      ctx.fillStyle=cards[i]?'#ac432d':'#958068';ctx.fillRect(77,y+343,53,53);
      text(103,y+384,cards[i]?'印':'待',37,'#fff5db');
    }
    text(520,1685,cards.every(Boolean)?'鱼 游 浅 汀　 鹭 飞 碧 水　 灯 落 晴 波':'曲 桥 寻 景　·　已 录 '+cards.filter(Boolean).length+' / 3',26,'#784434','KaiTi');
  }
  function close(){
    if(!dialog.open)return;dialog.close();$i();
  }
  function open(){
    if(dialog.open||Xn)return;
    Wo.clear();dc=false;document.exitPointerLock?.();cancelAnimationFrame(rf);
    Xn='lakeBook';$('hud').hidden=true;palace.hide();garden.hide();lake.hide();
    render();dialog.showModal();
  }
  function install(){
    $('openTrip').onclick=open;$('closeTrip').onclick=close;
    dialog.oncancel=e=>{e.preventDefault();close()};
    $('saveTrip').onclick=()=>{
      const link=document.createElement('a');
      link.download='圆明游记·荷塘小记.png';link.href=$('tripPaper').toDataURL('image/png');link.click();
    };
    addEventListener('keydown',e=>{
      if(!dialog.open)return;
      e.stopImmediatePropagation();
      if(e.code==='Escape'){e.preventDefault();close()}
    },true);
  }
  return {install,capture};
}

function makeLotusTrip(T){
  const $=s=>document.getElementById(s),ox=-326.5,oz=-66,water=-.65;
  const optics={uMirrorTex:{value:null},uMirrorVP:{value:new T.Matrix4()},uPond:{value:0},uShower:{value:0}};
  const v=(x,y,z)=>new T.Vector3(x,y,z),world=(x,y,z)=>v(ox+x,water+y,oz+z);
  const flat=(x,z)=>Math.hypot(x,z),limit=t=>Math.min(1,Math.max(0,t));
  const smooth=t=>limit(t)**2*(3-2*limit(t));
  const views=['朝晴','夕照','月夜'],hours=[9.3,17.38,20.7];
  const bookKey='YuanMing.lake.1';
  const journal=tripJournal();
  let firstShot=false,bestShot=false,northIsland;
  let root,mirror,flowers,streamFlowers,falls,pavilion,bridge,koi,birds,lights,atmosphere,lit;
  let mode='',timer=0,mark=0,cut=0,entry=false,changed=false,skyState=0,rain=false,shower=0,ride,period=0,dropped=0,lastDrop=-5,memory='',auto=[],cycle=0;
  const x=()=>we.x-ox,z=()=>we.z-oz;
  const path=[[-4,0],[-4,-6],[-8,-6],[-8,-17.38]];
  const inHut=(a,b,r)=>Math.max(Math.abs(b+17.38),Math.abs(a+8)*.866025+Math.abs(b+17.38)*.5)<r;
  function walkway(a,b,r=1.18){
    return (a> -4-r&&a<3.79&&Math.abs(b)<=r)||(Math.abs(a+4)<=r&&b>=-6-r&&b<=r)
    ||(Math.abs(b+6)<=r&&a>=-8-r&&a<=-4+r)||(Math.abs(a+8)<=r&&b< -6+r&&b>=-17.38)||inHut(a,b,r+.0+(r<1?1.58:2.16));
  }
  function rock(a,b){
    return ((a+19)/5.64)**2+((b+27)/3.59)**2<1||((a+16)/1.76)**2+((b+17.12)/2.28)**2<1;
  }
  function height(X,Z){
    const terrace=terraceFloor39(X,Z);
    if(terrace!==null)return terrace;
    const ground=northIsland?.floor(X,Z);
    if(ground!=null)return ground;
    if(X<ox-26||X>ox+5||Z<oz-33||Z>oz+3)return null;
    const a=X-ox,b=Z-oz;
    if(rock(a,b))return 1.54;
    if(!walkway(a,b))return null;
    if(a>1.9)return .47-.162*Math.min(3,Math.floor((a-1.9)/.46));
    if(!walkway(a,b,.90))return 1.54;
    return .6;
  }
  function blocked(X,Z){
    if(terraceEdge39(X,Z))return true;
    if(northIsland && northIsland.floor(X,Z)>=2)return true;
    if(X<ox-26||X>ox+5||Z<oz-33||Z>oz+3)return false;
    const a=X-ox,b=Z-oz;
    return rock(a,b)||(walkway(a,b,1.21)&&(!walkway(a,b,.86)||Nt));
  }
  function build(){
    root=new T.Group();root.name='曲院风荷 · 听荷亭水岸';root.position.copy(world(0,0,0));
    an.add(root);
    northIsland=buildQuyuan39(T,true);
    function anchor(x,z,yaw=0){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);return g}
    bridge=buildJetty(T,root);streamBed(T,root);
    pavilion=makeTeaPavilion(T,anchor(-8,-17.38));
    falls=makeRockFalls(T,anchor(-19,-27,.38));
    flowers=makeLotus(T,root,[
      [-1.64,-3.53,1.53],[-3.29,-9.52,2.49],[-2.33,-13.57,1.95],[-2.07,-18.2,2.41],
      [-5.32,-22.5,2.6],[-9.47,-22.8,1.88],[-12.5,-21.07,1.74],
      [-13.55,-13.52,1.82],[-11.15,-9.98,1.76],[-12.56,-3.11,2.23],
      [-7.14,1.32,1.63],[-17.2,-4.1,1.92]
    ].map(([x,z,r])=>({x,z,r})));
    // Seasonal lotus groups sit inside the stream, away from the ferry and footings.
    streamFlowers=makeLotus(T,root,[
      [601,515,1.7],[626,513,1.35],[677,518,1.4],[705,520,1.2],
      [815,520,1.35],[834,522,1.8],[863,524,1.6],[896,518,1.5]
    ].map(([a,b,r])=>({x:-373+(a-820)*.139-ox,z:-133+(b-443)*.132/.45-oz,r})));
    koi=makeKoi(T,root);birds=makeEgrets(T,root);
    atmosphere=lakeMist(T,root);lights=riverLanterns(T,root,atmosphere.glow);
    lit=new T.PointLight(0xffb763,0,13,1.56);lit.position.set(-8,4.1,-17.38);root.add(lit);
    mirror=pondReflection(T,root,northIsland.root);
    ride=new T.CatmullRomCurve3([[-13.2,-8.4],[-19,-8.4],[-26,-10],[-30.5,-16.8],[-29.1,-23.7],[-26.4,-22.2],[-23,-17.7],[-20.4,-13.2],[-16.7,-10.6],[-13.4,-8]].map(([x,z])=>world(x,0,z)),false,'catmullrom',.45);
  }
  function saveBit(b){
    mark|=b;
    try{localStorage.setItem(bookKey,String(mark))}catch{}
  }
  function record(){
    if(!mode||mode==='walk')return;
    const i=mode==='feed'?0:mode==='bird'?1:2;
    if(i===2&&dropped<3)return;
    if(!firstShot){
      journal.capture(i);firstShot=true;saveBit(1<<i);
    }else if(!bestShot&&timer>=[2.45,.46,7.6][i]&&(i!==2||timer-lastDrop>1.15)){
      journal.capture(i);bestShot=true;
    }
  }
  function enter(){
    if(!root)build();
    xc(3,true);df(ox-4,oz-1.07, -.261);wn=.142;entry=true;
    changeMode('');rain=false;skyState=0;
    if(mark===0)garden.change(1);
    gn=14.8;Wo.clear();$i();Xt.play('warp');
  }
  function north(){
    if(!root)build();
    changeMode('');entry=false;hide();
    df(-369.94,-117.1,0);wn=.107;Ho=5.85;Wo.clear();Xt.play('warp');
    mi()
  }
  function changeMode(next){
    if(mode==='boat'&&At)Hh(false);
    firstShot=false;bestShot=false;
    mode=next;timer=0;Wo.clear();on.set(0,0,0);Er=0;dc=false;memory='';
    document.exitPointerLock?.();
  }
  function pier(){
    changeMode('');df(ox-4,oz-1.07,-.261);wn=.142;entry=true;
  }
  function stand(){
    changeMode('');df(ox-8,oz-17.38,-.996);wn=.108;entry=true;
  }
  function walk(){
    if(At||Nt||_t||!walkway(x(),z(),.96)){pier();return}
    let start=z()< -6.5?3:x()< -4.95?2:1;
    if(start===3&&z()< -14.3)start=3;
    auto=path.slice(start).map(([a,b])=>[a,b]);
    if(start===1&&x()>-3.21)auto.unshift([-4,0]);
    if(start===2&&z()>-4)auto=[[-4,z()],...path.slice(1)];
    changeMode('walk');Xt.play('tap');
  }
  function movie(){
    if(mode==='feed'||mode==='bird'){changeMode('');return}
    if(mode==='boat'||mode==='walk')return;
    if(!walkway(x(),z(),.95)||At||_t||Nt){pier();return}
    if(inHut(x(),z(),3.4)){
      changeMode('bird');Xt.play('tap');
    }else if(z()>=-7.15){
      changeMode('feed');Xt.play('splash');
    }else walk();
  }
  function startRide(){
    changeMode('boat');dropped=0;lastDrop=-5;rain=false;cycle=gn;
    lights.clear();skyState=2;
    we.copy(ride.getPointAt(0));xt=qn=-1.53;Hh(true);Xt.play('splash');
  }
  function drop(){
    if(timer-lastDrop<1.55)return;
    lastDrop=timer;
    if(dropped<3)dropped++;
    lights.release(x()+1.83,z()-1.18,Kt);Xt.play('gate');
    if(dropped===3&&!(mark&4))Xt.play('finish');
  }
  function primary(){
    if(mode==='boat')drop();
    else if(mode==='walk')changeMode('');
    else movie();
  }
  function secondary(){
    if(mode==='boat'){stand();return}
    if(mode==='bird'||(mode!=='feed'&&inHut(x(),z(),3.4))){startRide();return}
    if(!walkway(x(),z(),.98)||At||_t||Nt) {pier();return}
    walk();
  }
  function updateMotion(dt){
    if(!mode)return false;
    timer+=dt;
    if(mode==='walk'){
      if(!auto.length){stand();return true}
      const [a,b]=auto[0],dx=a-x(),dz=b-z(),len=flat(dx,dz);
      const rate=3.2;
      const d=Math.min(len,rate*dt);
      if(len>.001){
        const yaw=Math.atan2(dx,-dz);
        pi=xt=xt+Qd(xt,yaw)*(1-Math.exp(-6.2*dt));
        wn+=(.108-wn)*(1-Math.exp(-4*dt));
        we.x+=d*dx/len;we.z+=d*dz/len;
      }
      we.y=.6;Er=rate;
      if(len<=d+.001)auto.shift();
    }else if(mode==='boat'){
      const v=limit(timer/32);
      const dir=ride.getTangentAt(v);
      we.copy(ride.getPointAt(v));qn=Math.atan2(dir.x,-dir.z);Gn=v===1?0:1.41;
      gn=br(cycle,18.63,smooth(timer/7))+.031*Math.min(26,Math.max(0,timer-7));
      if(timer>35&&dropped>=3)stand();
    }else if((mode==='feed'&&timer>8)||(mode==='bird'&&timer>10.35))changeMode('');
    return true;
  }
  function camera(){
    if(mode==='feed'){
      Kn.position.copy(world(-5.16,3.18-.37*smooth(timer/3),-1.79));
      Kn.lookAt(world(-8.24,0,-2.3));pt.root.visible=false;return true;
    }
    if(mode==='bird'){
      const narrow=smooth((1.2-Kn.aspect)/.74);
      Kn.position.copy(world(-12.1-.64*narrow,2+.4*narrow,-13.4+5.9*narrow));
      Kn.lookAt(world(birds.focus.x,birds.focus.y+.1,birds.focus.z));pt.root.visible=false;return true;
    }
    if(mode==='boat'){
      const b=smooth((1.28-Kn.aspect)/.85),angle=.685+.14*Math.sin(timer*.33);
      const distance=7.74+6.6*b;
      Kn.position.copy(we).add(v(-distance*Math.sin(angle),3.28+2.51*b+.77*Math.sin(timer*.25),distance*Math.cos(angle)));
      Kn.lookAt(we.clone().add(v(2.8,1.68,-2.83)));pt.root.visible=true;return true;
    }
    if(!At&&!_t&&!Nt&&inHut(x(),z(),4.68)&&we.y>.13){
      Kn.position.copy(we);Kn.position.y+=1.61;
      Kn.lookAt(Kn.position.clone().add(v(Math.sin(xt)*Math.cos(wn),-Math.sin(wn),-Math.cos(xt)*Math.cos(wn))));
      pt.root.visible=false;return true;
    }
    return false;
  }
  function hide(){
    $('pondUI').hidden=true;document.body.classList.remove('byLake','inVoyage');
  }
  function ui(){
    const close=walkway(x(),z(),1.52),hut=inHut(x(),z(),3.5);
    const walkable=close&&!_t&&!At&&!Nt;
    const seen=!!mode||((close||entry)&&!_t&&Pt<0&&!ft);
    if(!seen||Xn||Ji||garden.active||Vo!=='play'){
      hide();return;
    }
    Nn.visible=false;$('goal').hidden=true;$('prompt').hidden=true;
    $('pondUI').hidden=false;document.body.classList.add('byLake');
    document.body.classList.toggle('inVoyage',!!mode);
    const done=mark===7;
    let title,tip,primaryLabel,other;
    if(mode==='boat'){
      title=dropped>=3?'满湖灯火':'泛舟放灯　'+dropped+' / 3';
      tip=dropped>=3?'点左上角「荷塘小记」保存游记。':'点「放莲灯」放下三组花灯。';
      primaryLabel='放莲灯';other='回到亭中';
    }else if(mode==='bird'){
      title='白鹭掠波';tip='山泉落处，有双鹭归来。';primaryLabel='结束观鹭';other='泛舟放灯';
    }else if(mode==='feed'){
      title='锦鲤争食';tip='留意水面，锦鲤正从荷叶下游来。';primaryLabel='回到桥上';other='沿桥入亭';
    }else if(mode==='walk'){
      title='曲桥听荷';tip='沿着朱栏，走到湖心的听荷亭。';primaryLabel='自由行走';other='';
    }else if(!walkable){
      title='曲院风荷';tip='回桥边喂锦鲤，或进亭观鹭。';primaryLabel='回到曲桥';other='';
    }else if(hut){
      title='听荷亭';tip='看白鹭掠过山泉，或上船放灯。';primaryLabel='观白鹭';other='泛舟放灯';
    }else if(z()<-7.15){
      title='荷香入亭';tip='穿过挂着宫灯的亭口。';primaryLabel='沿桥入亭';other='';
    }else{
      title='曲院听荷';tip='桥边撒鱼食，再沿曲桥走入亭中。';primaryLabel='喂锦鲤';other='沿桥入亭';
    }
    const id=[title,tip,primaryLabel,other,mark,mode,skyState,rain,garden.season.value].join('|');
    if(id!==memory){
      memory=id;
      $('pondChapter').textContent=done?'荷塘小记　·　已集齐':'荷塘小记　·　'+mark.toString(2).split('1').slice(1).length+' / 3';
      $('pondTitle').textContent=title;$('pondTip').textContent=tip;
      $('pondAct').textContent=primaryLabel;
      $('pondNext').textContent=other;$('pondNext').hidden=!other;
      $('pondTime').textContent=views[skyState];
      $('pondRain').textContent=rain?(garden.season.value===3?'停雪':'收雨'):(garden.season.value===3?'落雪':'听雨');
      $('pondTime').hidden=mode==='boat';$('pondRain').hidden=mode==='boat';
      $('pondBack').hidden=!!mode;
      $('pondCourt39').hidden=!!mode;
      $('pondAct').title='按 E 或点击';
    }
    $('pondAct').disabled=mode==='boat'&&timer-lastDrop<1.55;
    $('pondAct').textContent=$('pondAct').disabled?'莲灯入水':primaryLabel;
  }
  function frame(dt){
    const dist=flat(x()+10,z()+12);
    if(dist>41||Pt>=0||ft||_t){entry=false;if(mode)changeMode('')}
    if(dist<154&&!root)build();
    if(northIsland)northIsland.root.visible=flat(we.x+373,we.z+133)<230;
    $('northExit39').hidden=!northIsland||Ji||Xn||_t||ft||Pt>=0||!Zn||garden.active||Vo!=='play'||northIsland.floor(we.x,we.z)==null;
    if(root)root.visible=dist<126;
    if(!root?.visible){
      optics.uPond.value=0;optics.uShower.value=0;
      if(!$('pondUI').hidden)hide();
      return;
    }
    const k=garden.season.value,night=limit(.5-Math.sin((gn-6)*Math.PI/12)*3.1);
    shower+=((rain&&dist<56?1:0)-shower)*(1-Math.exp(-dt*1.5));
    const wind=.24+.12*Math.sin(Kt*.58)+shower*.61;
    lit.intensity=night*23;
    bridge(Kt,k,wind,night);pavilion(Kt,k,wind,night);falls(Kt,k,wind);flowers(Kt,k,wind);streamFlowers(Kt,k,wind);
    koi(Kt,k,mode==='feed'?timer:-1);
    birds(Kt,k,wind,mode==='bird'?timer:-1);
    atmosphere.update(Kt,k,wind,night,shower);lights.update(Kt);
    mirror(Kt,dist,shower);ui();
  }
  function install(unlock){
    journal.install();
    try{mark=(Number(localStorage.getItem(bookKey))|0)&7}catch{}
    $('northExit39').onclick=()=>{entry=false;xc(3);mi();$i()};
    $('pondCourt39').onclick=north;
    $('lakeGo').hidden=false;$('lakeGo').onclick=()=>{unlock();enter()};
    $('lakeMap').onclick=()=>{if(mode)changeMode('');enter()};
    $('pondAct').onclick=primary;$('pondNext').onclick=secondary;
    $('pondTime').onclick=()=>{skyState=(skyState+1)%3;gn=hours[skyState];Xt.play('tap')};
    $('pondRain').onclick=()=>{rain=!rain;Xt.play('splash')};
    $('pondPhoto').onclick=()=>s_();
    $('pondBack').onclick=()=>{entry=false;xc(3);mi();$i()};
    addEventListener('keydown',e=>{
      if(Xn||garden.active||Vo!=='play'||$('quyuan39').open)return;
      if(worldPoet.active)return;if(e.code==='KeyE'&&!$('pondUI').hidden){
        e.stopImmediatePropagation();if(!e.repeat)primary();return;
      }
      if(!mode)return;
      if(e.code==='Escape'){
        e.stopImmediatePropagation();if(mode==='boat')stand();else changeMode('');return;
      }
      if(!['KeyP','KeyK','KeyV'].includes(e.code))e.stopImmediatePropagation();
    },true);
  }
  return {north,height,blocked,install,frame,camera,hide,updateMotion,optics,record,
    cancel:()=>{if(mode==='boat')stand();else changeMode('');entry=false;hide()},
    get here(){return walkway(x(),z())},get moving(){return !!mode}};
}

const lake=makeLotusTrip(Mr);
