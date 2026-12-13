// Plate 06 places a small wooden crossing before a succession of walled rooms.
// The side court is fitted to existing game terrain, relative to Tingyu Tang.
const tongCourt={
  X:-549.9,Z:-200.22,edge:-28.25,gate:{x:-16.3,z:22.6,k:.835,depth:1.065,y:.043},
  hall:{x:-19.62,z:0,k:.843,depth:1.195,y:.092},
  trees:[[-22.97,11.18],[-14.3,13.39],[-24.67,-5.73]]
};
function tongTrees(forest,land){
  const {X,Z}=tongCourt;
  // Preserve trees around the stone arch. Move only trunks within the new
  // porch, study, cross lane and landing. The forest stores north as -Z.
  for(const [kind,u,v,x,z] of [
    ['elm',-18.8,21.6,-23.9,27.9],['elm',-19.7,16,-25.58,17.45],
    ['elm',-18.8,-1.9,-31.5,14.5],['elm',-20.7,-4.7,-31.1,-1.7],
    ['pine',-19.7,6.6,-21.82,-6.02],['pine',-24.4,7.5,-31.05,20.4],
    ['elm',-13.2,50.8,-10.9,54.35],['willow',-18.8,55.5,-22.96,53.12]
  ])for(const t of forest[kind]||[]){
    if(Math.abs(t[0]-X-u)>.13||Math.abs(t[1]+Z+v)>.13)continue;
    t[0]=X+x;t[1]=-Z-z;t[2]=land(X+x,Z+z)-.05;
  }
}

function createTongCourt(T){
  const {abs,hypot,max,min}=Math,{X,Z,gate,hall,edge,trees}=tongCourt;
  const sound=tongRainSound(),near=(x,z)=>x> -32.6&&x<14.6&&z> -12.6&&z<59.9;
  const inside=(x,z)=>[gate,hall].some(h=>abs(x-h.x)<4.79*h.k&&abs(z-h.z)<2.11*h.depth);
  const atDesk=()=>abs(we.x-X-hall.x)<1.48&&we.z-Z>-.47&&we.z-Z<1.03;
  const desk=createNearbyDesk(sound,atDesk);
  const leaves=[];
  let drops,bridge;
  const floor=h=>h.y+.456*h.k;
  function height(x,z){
    if(!near(x,z))return null;
    const u=abs(x-gate.x),dz=abs(z-gate.z);
    if(z>=30.5&&z<=54.5&&u<1.76)return u>1.225?5:tongBridgeLevel(z);
    for(const h of [gate,hall]){
      const a=abs(x-h.x)/h.k,v=(z-h.z)/h.depth,d=abs(v);
      if(a>6.55||d>4.8)continue;
      if(d<2.11&&a<4.78){
        if(a>2.59&&a<4.57&&abs(v)<1.43)return 4;
        if(h===hall&&a<1.52&&abs(z-h.z+.98)<.592)return 4;
        return floor(h);
      }
      if(d<2.51&&a<5.18)return a<1.33&&(h===gate||v>0)?floor(h):4;
      if(d<3.76){
        if(abs(a-1.92)<.245&&abs(d-3.215)<.23)return 4;
        return floor(h);
      }
      if(a<1.9&&(h===gate||v>0))return h.y+h.k*(d<4.096?.441:d<4.436?.294:.147);
    }
    if(dz<.272&&x>edge-.19&&x<13.32&&abs(x)>1.39&&u>5.18)return 4;
    if(abs(x-edge)<.285&&z> -10.2&&z<22.91&&abs(z-7.35)>1.22)return 4;
    if(abs(z+10)<.278&&x>=edge&&x< -12.45&&u>1.31)return 4;
    if(abs(z+7.35)<.94&&x< -12.45&&x>gate.x-1.1||u<1.06&&z> -12.42&&z< -6.64)return .085;
    if(abs(z-7.35)<.905&&x< -12.45&&x> -32.31)return .124;
    if(u<1.17&&z>7.1&&z<30.5||abs(x-hall.x)<1.12&&z>3.8&&z<7.35)return .087;
    if(z>29.82&&z<56.2&&u<1.48)return .107;
    if(abs(z-28.47)<1.02&&x>gate.x&&x<1.14||abs(x)<1.14&&z>25&&z<29.5)return .087;
    for(const [tx,tz] of trees)if(hypot(tx-x,tz-z)<.82)return 4;
    return null;
  }
  function build(root){
    bridge=buildTongBridge(T,root);
    drops=tongFurnish(T,root,sound.image);
    trees.forEach(([x,z],i)=>{
      const g=new T.Group();g.position.set(x,mt.land(X+x,Z+z),z);root.add(g);
      leaves.push(growBitong(T,g,6+i));
    });
  }
  function draw(t,season,night){
    for(const update of leaves)update(t,season,night);
    bridge(season,night);drops(t,season,night);
  }
  function frame(x,z){
    const ready=atDesk();
    if(!gardenGuides())desk.update(ready?0:-1);
    else if(!ready||Ji||Xn||Vo!=='play')desk.hide();
    if(ready)return '听桐轩 · 雨案';
    if(abs(x-gate.x)<1.83&&z>=30.5&&z<=54.5)return '桐溪木桥';
    if(abs(x-gate.x)<5.58&&abs(z-gate.z)<4.21)return '桐荫门';
    if(abs(x-hall.x)<5.6&&abs(z)<4.59)return '听桐轩';
    if(x< -12.45&&z<22.6&&z> -10&&x>edge)return '书院西庭';
    if(abs(x)<1.4&&z>27.39&&z<30)return '书院南径';
    return z>27.39||x< -14.84?'书院水岸':'';
  }
  function camera(x,z){
    const room=max(...[gate,hall].map(h=>min((9.6-abs(x-h.x))/4,(8.16-abs(z-h.z))/4.28)));
    const lane=min((x+32.6)/4,(-x-7.5)/4,(z+12.6)/3,(25.3-z)/4);
    const arch=min((6.42-abs(z-gate.z))/3.66,(15-abs(x))/3);
    const span=min((4.4-abs(x-gate.x))/2.97,(z-24)/5,(57.44-z)/5);
    return max(room,lane,arch,span);
  }
  function action(){
    if(!atDesk())return false;
    if(sound.visible())sound.close();else desk.open(0);
    return true;
  }
  return {near,inside,height,build,draw,frame,camera,action,stop:desk.hide,offer:()=>atDesk()&&!sound.visible()};
}

function tongFurnish(T,root,image){
  const {gate,hall}=tongCourt;
  const {V,up,tube,ball,dark,wood,gold,green,pale,batch}=gardenCraft(T);
  const b=batch(),navy=0x30485c,bronze=0xbb8844,ink=0x352b26,blue=0x5d9d91;
  const turn=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const {sin,cos,PI}=Math;
  const lathe=points=>new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),32);
  const vase=lathe([[.117,0],[.104,.049],[.162,.12],[.206,.281],[.156,.401],
    [.08,.468],[.073,.609],[.106,.645],[.116,.668],[.079,.669],[.061,.628]]);
  const basin=lathe([[0,0],[.169,0],[.177,.047],[.283,.102],[.312,.189],[.327,.252],
    [.306,.257],[.281,.189],[.224,.101],[.15,.066],[0,.064]]);
  function table(x,f,z,w,d,h){
    const top=f+h;
    b.box(dark,x,top-.062,z,w,.107,d);
    b.box(wood,x,top-.022,z,w+.027,.044,d+.031);
    b.box(bronze,x,top-.072,z,w+.011,.014,d+.014);
    for(const s of [-1,1]){
      const a=x+s*(w/2-.1);
      b.box(wood,a,f+.217,z,.069,.073,d-.124);
      for(const l of [-1,1]){
        const c=z+l*(d/2-.093);
        b.box(wood,a,f+h*.461,c,.096,h*.918,.096);
        b.box(dark,a,f+.035,c,.133,.072,.129);
        b.box(gold,a,top-.201,c,.105,.012,.103);
      }
      b.box(wood,x,top-.151,z+s*(d/2-.093),w-.147,.097,.059);
    }
    return top;
  }
  function books(x,y,z,n){
    for(let j=0;j<n;j++){
      const px=x+.041*sin(j*4.75),a=y+.082*j;
      b.box(0xe9dcba,px,a+.041,z,.51,.069,.34);
      for(const s of [-1,1])b.box(j%3===2?green:navy,px,a+.041+s*.035,z,.532,.012,.366);
      b.box(navy,px-.26,a+.044,z,.031,.078,.36);
      b.box(pale,px+.166,a+.084,z,.073,.008,.223);
      for(let i=-1;i<=1;i++)b.box(pale,px-.246,a+.083,z+i*.098,.069,.008,.011);
    }
  }
  function sprig(x,y,z){
    b.add(vase,0x8cb7a2,x,y,z,1,1,1);
    for(const h of [.094,.432,.629])b.add(tube,bronze,x,y+h,z,h<.1?.153:h<.5?.134:.107,.013,h<.1?.153:h<.5?.134:.107);
    for(let i=0;i<7;i++){
      const a=i*2.399,c=V(x+.216*cos(a),y+.86+.076*i,z+.32*sin(a));
      b.rod(0x604929,V(x,y+.58,z),c,.012);
      for(let k=0;k<5;k++)b.add(ball,i%2?0xf3c6ba:0xf5e1c1,c.x+.054*cos(k*1.257),c.y+.046*sin(k*1.257),c.z,.049,.053,.048);
      b.add(ball,0xd59346,c.x,c.y,c.z+.031,.026,.026,.028);
      b.add(ball,green,c.x-.068,c.y-.103,c.z,.093,.028,.04,turn(up,a));
    }
  }
  const map=new T.Texture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(image.complete&&image.naturalWidth)map.needsUpdate=true;
  else image.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  const silk=new T.MeshBasicMaterial({map});
  for(const h of [gate,hall]){
    const f=h.y+.456*h.k;
    for(const s of [-1,1]){
      const x=h.x+s*2.981,top=table(x,f,h.z,.815,2.182,.789);
      if(s<0){
        books(x,top,h.z+.491,3);books(x+.038,top,h.z-.374,6);
        for(const j of [-1,1])b.box(wood,x,f+.31,h.z+j*.867,.71,.037,.127);
      }else{
        sprig(x,top,h.z-.175);books(x,top,h.z+.662,2);
      }
      const px=x+s*.531,py=f+1.578;
      b.box(dark,px,py,h.z,.118,1.468,2.465);
      b.box(0xd8bb83,px-s*.068,py,h.z,.027,1.326,2.316);
      const picture=new T.Mesh(new T.PlaneGeometry(2.168,1.084),silk);
      picture.rotation.y=-s*PI/2;picture.position.set(px-s*.087,py,h.z);root.add(picture);
    }
  }
  const x=hall.x,z=hall.z-.98,floor=hall.y+.456*hall.k;
  const y=table(x,floor,z,2.435,.981,.796);
  books(x-.797,y,z-.032,3);
  b.add(basin,0x9cb9a2,x,y,z,1,1,1);
  b.add(tube,blue,x,y+.211,z,.292,.01,.292);
  b.add(new T.TorusGeometry(.32,.011,6,36),bronze,x,y+.251,z,1,1,1,turn(V(1,0,0),PI/2));
  b.add(tube,navy,x+.763,y+.17,z-.206,.118,.17,.118);
  for(let j=-2;j<=2;j++){
    b.rod(j%2?ink:bronze,V(x+.763,y+.298,z-.217),V(x+.772+j*.085,y+.68-.052*Math.abs(j),z-.21+.13*sin(j)),.019);
  }
  b.add(ball,ink,x+.744,y+.065,z+.159,.208,.068,.133);
  // A small bamboo feeder and expanding rings are present even when the panel is closed.
  b.rod(0x647348,V(x+.38,y+.013,z-.381),V(x+.38,y+.683,z-.381),.055);
  b.rod(0xbca05b,V(x+.408,y+.673,z-.382),V(x,y+.531,z),.051);
  const water=new T.MeshPhongMaterial({color:0xb3e7dc,shininess:74});
  const drop=new T.Mesh(new T.SphereGeometry(.022,10,8),water);
  const ring=new T.Mesh(new T.TorusGeometry(.25,.006,6,42),water);
  ring.rotation.x=-PI/2;ring.position.set(x,y+.225,z);root.add(ring,drop);
  b.finish(root).castShadow=true;
  return t=>{
    const u=(t*.862)%1;
    drop.visible=u<.38;drop.position.set(x,y+.505-.283*(u/.38)**2,z);
    ring.visible=u>=.38;ring.scale.setScalar(.08+.91*(u-.38)/.62);
  };
}
