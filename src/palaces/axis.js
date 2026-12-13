// A continuous walk through the original three buildings, from the south path to Houhu.
// The painting desks, rear gate and landing are a game interpretation.
function createAxisRoute(T){
  const $=id=>document.getElementById(id),X=-671.16,Z=[89.9,70.5,51.1],floor=.85865;
  const names=['圆明园殿','奉三无私殿','九洲清晏殿'],tasks=['题签','钤印','装裱'];
  const image=new Image(),scroll=createAxisScroll(image);
  image.src='assets/images/axis.jpg';
  document.documentElement.style.setProperty('--axisPicture','url("'+image.src+'")');
  const bar=$('nineWalk'),abs=Math.abs;
  let root,pier,focused=false,seated=false,route=[],time=0,from;
  const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
  const rooms=[],revisit=document.createElement('button');
  revisit.id='axisRevisit';revisit.hidden=true;bar.insertBefore(revisit,$('nineAction'));
  revisit.onclick=()=>{
    const i=nearDesk();
    if(!active()||route.length)return;
    if(i>=0&&i<scroll.stage)work(i);
    else if(onPier()&&scroll.stage===3)work(2);
  };
  const inside=(x,z)=>abs(x-X)<13.6&&Z.some(center=>abs(z-center)<4.45);
  const active=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active&&
      ((we.z>=38&&we.z<=108.2&&abs(we.x-X)<13.8)||
       (we.z<38&&we.z>15.8&&abs(we.x-X)<(we.z>22.96?4:3.4)));
  const nearbyDesk=createNearbyDesk(scroll,active);
  function height(x,z){
    const w=abs(x-X);
    if(w>14||z>98||z<15.8)return null;
    if(z<23&&w<3.43)return (z<16.3||w>2.58&&z<22.86)?4:.36;
    if(z>=23&&z<38.46&&w<1.67)return .27;
    if(abs(z-39.46)<1.45&&w<1.83)return .13;
    for(const center of Z){
      const d=abs(z-center);
      if(d>=7.25)continue;
      if(d<=4.04&&w<1.66)return floor;
      if(d<3.02&&w<12.91){
        if(abs(w-7.60)<2.55&&d<(x<X?.70:.93))return 3.6;
        return floor;
      }
      if(d<3.74&&w<13.85)return 5;
      if(w<3.16&&d>4)return d<5.99?floor:d<6.4?.64:d<6.81?.44:.245;
    }
    return null;
  }
  // Batch the lacquer beams, brocade edging and stone paving in each local frame.
  function joinery(group){
    const parts=[];
    function box(c,x,y,z,w,h,d){parts.push([c,x,y,z,w,h,d])}
    function build(){
      const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
      const m=new T.Matrix4(),col=new T.Color();
      parts.forEach(([c,x,y,z,w,h,d],i)=>{
        mesh.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y,z));mesh.setColorAt(i,col.setHex(c));
      });
      mesh.receiveShadow=true;group.add(mesh);
    }
    return {box,build};
  }
  function decorate(room,i){
    const {box,build}=joinery(room),silk=[0x365b59,0x863828,0x32526a][i],gold=0xe0b26c;
    const red=0x7a3322,ink=0x44251e,teal=0x226362;
    box(ink,0,3.88,0,16.95,.11,5.57);
    for(let x=-8;x<=8;x+=.5)box(0x713b25,x,3.79,0,.061,.074,5.54);
    box(silk,0,.014,0,1.87,.022,5.85);
    for(const s of [-1,1]){
      box(gold,.86*s,.029,0,.022,.008,5.82);
      box(0xb77a38,.8*s,.029,0,.01,.008,5.82);
      const x=s*4.75;
      box(silk,x,.017,0,3.93,.028,2.55);
      for(const t of [-1,1]){
        box(gold,x+t*1.89,.034,0,.022,.008,2.44);
        box(gold,x,.034,t*1.19,3.8,.008,.022);
        box(red,x,3.46,t*2.47,7.4,.45,.32);
        box(teal,x,3.48,t*2.47,7.32,.31,.36);
        for(const y of [3.32,3.64])box(gold,x,y,t*2.47,7.33,.025,.37);
        box(ink,x+t*1.88,1.94,-2.565,.064,2.12,.078);
      }
      // Long silk mounts, cropped from the same painting visible on the desks.
      box(ink,x,1.94,-2.65,3.85,2.17,.12);
      box(silk,x,1.94,-2.575,3.72,2.065,.04);
      box(gold,x,1.94,-2.546,3.38,1.862,.022);
      const tex=new T.Texture(image);
      tex.colorSpace=T.SRGBColorSpace;tex.repeat.set(.56,.61);
      tex.offset.set((i+(s>0?1:0))*.146,s>0?.27:.07);
      const hang=new T.Mesh(new T.PlaneGeometry(3.34,1.805),new T.MeshBasicMaterial({map:tex}));
      hang.position.set(x,1.94,-2.53);room.add(hang);
      const ready=()=>{tex.needsUpdate=true;hang.visible=true};
      if(image.naturalWidth)ready();else{hang.visible=false;image.addEventListener('load',ready,{once:true})}
    }
    // Wrap the end walls in a lower timber dado and above it three lattice bays.
    for(const s of [-1,1]){
      box(red,s*8.27,.47,0,.085,.91,5.47);
      for(const y of [.16,.79,1.01,3.14]){
        box(ink,s*8.19,y,0,.14,.098,5.45);
        box(gold,s*8.115,y+.003,0,.012,.018,5.45);
      }
      for(const z of [-1.72,0,1.72]){
        box(ink,s*8.23,2.05,z,.116,2,1.55);
        box(0xf4d7a2,s*8.16,2.05,z,.045,1.83,1.38);
        for(const step of [-.63,-.51,0,.51,.63]){
          box(red,s*8.12,2.05,z+step,.05,1.82,.03);
          box(red,s*8.12,2.05+step*1.29,z,.05,.037,1.38);
        }
        for(const x of [-.28,.28])box(ink,s*8.126,2.05,z+x,.045,1.8,.024);
        box(teal,s*8.12,.485,z,.045,.48,1.45);
        box(red,s*8.08,.485,z,.045,.416,1.37);
      }
      // Narrow walnut pilasters and framed panels either side of the hanging scrolls.
      for(const a of [-1,1]){
        box(red,s*7.36,1.84,2.54*a,.166,3.64,.13);
        box(gold,s*7.36,3.03,2.54*a,.172,.052,.144);
        box(ink,s*7.36,.22,2.54*a,.19,.43,.17);
        box(red,s*4.77,.324,2.61*a,6.76,.61,.12);
        box(ink,s*4.77,.655,2.61*a,6.76,.097,.168);
        for(const t of [-1,1]){
          const x=s*(4.75+t*2.21);
          box(silk,x,1.94,2.582*a,.23,1.86,.088);
          for(const h of [1.01,2.87])box(gold,x,h,2.582*a,.31,.05,.104);
        }
      }
      // A subtle occlusion patch under furniture grounds the legs without real-time shadow maps.
      const shade=document.createElement('canvas');shade.width=128;shade.height=128;
      const ctx=shade.getContext('2d'),fall=ctx.createRadialGradient(64,64,2,64,64,64);
      fall.addColorStop(0,'#180b0690');fall.addColorStop(.67,'#190c0849');fall.addColorStop(1,'#190c0800');
      ctx.fillStyle=fall;ctx.fillRect(0,0,128,128);
      const patch=new T.Mesh(new T.PlaneGeometry(4.26,1.93),new T.MeshBasicMaterial({
        map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}));
      patch.rotation.x=-Math.PI/2;patch.position.set(4.75*s,.041,0);room.add(patch);
    }
    for(const x of [-7.95,-4.75,-1.55,1.55,4.75,7.95]){
      box(red,x,3.65,0,.23,.36,5.44);box(teal,x,3.46,0,.26,.12,5.44);
      for(const z of [-2.22,2.22])box(gold,x,3.53,z,.267,.23,.068);
    }
    build();furnishAxis(T,room,i);
  }
  function setup(){
    root=new T.Group();root.position.x=X;root.name='九洲清晏 · 一卷九洲';an.add(root);
    for(const [i,z] of Z.entries()){
      const room=new T.Group();room.name=names[i];room.position.set(0,floor,z);
      room.scale.set(1.6005,1.164,1.1931);root.add(room);rooms.push(room);decorate(room,i);
    }
    const shore=new T.Group();shore.position.z=22;root.add(shore);pier=buildAxisPier(T,shore);
    const {box,build}=joinery(root);
    for(let i=0;i<16;i++){
      const z=23+(i+.5)*.966;
      box(i%2?0xadab99:0xbab7a7,0,.09,z,2.89,.36,.952);
      for(const side of [-1,1])box(0x998f7a,side*1.56,.085,z,.211,.38,.956);
    }
    build();
  }
  const nearDesk=()=>Z.findIndex(z=>abs(we.z-z)<2.93&&abs(we.x-X+7.6)<3.14);
  const onPier=()=>we.z<22.89&&abs(we.x-X)<2.58;
  const atSeal=()=>sf()===1;
  function stop(){nearbyDesk.hide();route=[];seated=false;revisit.hidden=true}
  function begin(){
    Wo.clear();on.set(0,0,0);dc=false;document.exitPointerLock?.();
  }
  function work(i){
    begin();palace.hide();garden.hide();$('hud').hidden=true;
    Xn='axis';cancelAnimationFrame(rf);scroll.open(i,()=>{$i()});
  }
  function walkTo(index){
    begin();time=0;
    from=[we.x-X,we.z,xt,wn];
    // From a side aisle, walk around the furniture before turning back to the central door.
    const add=(x,z,yaw,pitch)=>route.push([x,z,yaw,pitch]);
    const local=Z.findIndex(z=>abs(we.z-z)<3.78),x=from[0];
    let start=we.z;
    if(local>=0&&abs(x)>1.5){
      const dz=we.z-Z[local],sign=dz<0?-1:1;
      start=Z[local]+sign*1.99;
      add(x,start,x<0?1.5:-1.5,.08);
    }
    const target=index<3?Z[index]+2.44:18.4,yaw=target>start?Math.PI:0;
    if(abs(x)>.24)add(0,start,yaw,-.05);
    if(index<3){
      add(0,target,-.48,-.04);
      add(-3.28,target,-1.22,.04);
      add(-7.6,target,0,.18);
    }else{
      if(start>42)add(0,42,0,-.037);
      if(start>28)add(0,27.4,0,.066);
      add(.72,target,.046,.14);
    }
  }
  function action(edit=false){
    if(!active())return false;
    if(route.length||seated){stop();return true}
    if(atSeal()){Y8();return true}
    const i=nearDesk(),stage=scroll.stage;
    if(!gardenGuides()){
      if(i>=0)nearbyDesk.open(i);
      else if(onPier()){begin();seated=true}
      return true;
    }
    if(i>=0&&(i===stage||edit&&i<stage))work(i);
    else if(onPier()){begin();seated=true;xt=-.83;wn=.10}
    else walkTo(stage);
    return true;
  }
  function interact(){
    if(!active()||atSeal())return false;
    return action(true);
  }
  const movement=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
  function motion(dt){
    if(!route.length&&!seated)return false;
    if(!active()||movement.some(k=>Wo.has(k))||abs(palace.stick.x)+abs(palace.stick.z)>.1){stop();return false}
    if(seated)return true;
    const b=route[0],a=from,dx=b[0]-a[0],dz=b[1]-a[1];
    time+=dt/Math.max(.51,Math.hypot(dx,dz)/gardenStride.walk);
    const u=Math.min(1,time),v=u*u*(3-2*u),x=X+a[0]+dx*u,z=a[1]+dz*u;
    const ground=mt.ground(x,z);
    if(ground>we.y+.8){stop();yt('请回到正门或中间的石路上，再继续引路。');return false}
    we.set(x,ground,z);Zn=true;Go=0;
    xt=a[2]+Math.atan2(Math.sin(b[2]-a[2]),Math.cos(b[2]-a[2]))*v;
    wn=a[3]+(b[3]-a[3])*v;
    if(time>=1){time=0;from=route.shift()}
    return true;
  }
  function camera(){
    if(!active())return false;
    if(!gardenGuides()){
      const radius=Math.abs(we.x-X);
      const zoom=Math.min((101-we.z)/5,(14-radius)/2.5);
      return courtyardCamera(zoom,seated?1.09:1.62);
    }
    const eye=we.y+gardenEye(seated?1.09:1.62);
    Kn.position.set(we.x,eye,we.z);
    Kn.lookAt(we.x+Math.sin(xt)*Math.cos(wn),eye-Math.sin(wn),we.z-Math.cos(xt)*Math.cos(wn));
    pt.root.visible=false;return true;
  }
  function frame(){
    const distance=Math.hypot(we.x-X,we.z-60);
    if(distance<108&&!root)setup();
    if(root){
      root.visible=distance<120&&!worldPoet.active;
      if(root.visible){
        rooms.forEach((r,i)=>r.visible=abs(we.z-Z[i])<41&&abs(we.x-X)<48);
        pier.update(Kt,garden.season.value);
      }
    }
    if(!active()){
      if(focused){focused=false;stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;bar.hidden=Ji||!!Xn||Vo!=='play';
    if(!gardenGuides()){
      const desk=nearDesk();
      nearbyDesk.update(desk>=0&&desk<=scroll.stage?desk:-1);
      bar.hidden=bar.hidden||!onPier();
      if(!bar.hidden)set('nineAction',seated?'起身':'坐看风荷');
      set('region',onPier()?'后湖观景台':we.z<45?'涵光门':'九洲清晏');
      if(!atSeal())$('prompt').hidden=true;
      if(um()!==Lt[1])Nn.visible=false;
      return true;
    }
    if(bar.hidden)return true;
    const i=nearDesk(),n=scroll.stage,seal=atSeal(),walking=route.length>0;
    const title=we.z<23?'后湖观景台':we.z<45?'涵光门':we.z<60.5?names[2]:we.z<80?names[1]:we.z<85?'前庭':names[0];
    const next=tasks[n],target=['前殿题签','中殿钤印','后殿装裱','去湖畔'][n];
    const button=walking?'停步自游':seal?'拓九洲印':i===n?next:seated?'起身':onPier()?'坐看风荷':target;
    const revise=i>=0&&i<n;
    revisit.hidden=walking||!(revise||onPier()&&n===3);
    if(!revisit.hidden)set('axisRevisit',revise?['改题签','重钤印','换装裱'][i]:'看画卷');
    const hint=walking?'按方向键或推摇杆，可随时自由走动。':seal?'按 E 拓园印，再往北进中殿。':
      i===n?'西案已备好，按 E 或点「'+next+'」。':revise?'可回案修改，也可点「'+target+'」继续。':
      seated?'拖动画面，静看风荷。':onPier()?'回望涵光门，三殿一线。':
      n===3?'画卷已成，穿涵光门去湖边。':'到'+names[n]+'西案'+next+'，也可点「'+target+'」引路。';
    set('region','九洲清晏');set('task','一卷九洲　·　'+n+' / 3');
    set('mission',title);set('tip',hint);set('nineAction',button);
    $('goal').hidden=true;
    if(!seal)$('prompt').hidden=true;
    if(um()!==Lt[1])Nn.visible=false;
    return true;
  }
  return {height,inside,stop,action:()=>action(),interact,motion,camera,frame,save:scroll.save,restore:scroll.restore};
}
