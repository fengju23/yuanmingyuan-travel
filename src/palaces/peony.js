// Louyue Kaiyun. The two houses are the original placements in unit 8.
// All routes, including the automatic walk, use the same floors as manual movement.
function createPeonyRoute(T){
  const $=id=>document.getElementById(id),abs=Math.abs,pi=Math.PI;
  const image=new Image(),album=createPeonyAlbum(image);
  image.src='assets/images/peony.jpg';
  document.documentElement.style.setProperty('--peonyImage','url("'+image.src+'")');
  const bar=$('nineWalk'),review=document.createElement('button');
  review.hidden=true;review.id='peonyReview';bar.insertBefore(review,$('nineAction'));
  const halls=[[-530.19,30.57,.9639],[-540.72,44.34,.7452]],gx=-530.19,gz=25;
  const beds=[[-533.06,36.44,0],[-527.23,36.44,0],[-545.35,44.34,1],
    [-528.45,48.6,0],[-521.2,40.41,1],[-534.66,24.02,0],
    [-536.95,36.8,0],[-523.51,35.86,1],[-521.2,46.62,0],
    [-519.38,22.62,0],[-511.42,22.62,0]];
  const bamboo=[[-547.1,43.04],[-547.96,44.98],[-543.94,41.75],[-535.28,22.68],[-527.98,21.52],[-517.63,8.19],[-513.25,8.68]];
  const plants=[],studios=[];
  let root,gallery,flight,focused=false,seat=false,queue=[],origin,elapsed=0;
  function local(i,x,z){
    const [a,b,k]=halls[i];
    return i?[(b-z)/k,(x-a)/k]:[(x-a)/k,(z-b)/k];
  }
  function roomAt(x,z){
    return halls.findIndex((h,i)=>{
      const [u,v]=local(i,x,z);
      return abs(u)<4.89&&abs(v)<2.53;
    });
  }
  const court=createHuayue(T);
  const nearby=(x,z)=>court.near(x,z)||x> -549.6&&x< -515&&z>4&&z<56.3;
  const active=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active&&nearby(we.x,we.z);
  const inside=(x,z)=>nearby(x,z)&&(court.inside(x,z)||roomAt(x,z)>=0||!!gallery&&gallery.height(x-gx,z-gz)!==null);
  const nearbyDesk=createNearbyDesk(album,active);
  function height(x,z){
    if(!nearby(x,z))return null;
    const surface=court.height(x,z);
    if(surface!==null)return surface;
    if(z<26&&gallery){
      const h=gallery.height(x-gx,z-gz);
      if(h!==null)return h;
    }
    for(const [a,b,turn] of beds){
      if(abs(x-a)<(turn?.775:1.65)&&abs(z-b)<(turn?1.65:.775))return 3.5;
    }
    for(const [a,b] of bamboo)if((x-a)**2+(z-b)**2<.18)return 3.5;
    for(let i=0;i<2;i++){
      const [u,v]=local(i,x,z),w=abs(u),d=abs(v),k=halls[i][2];
      if(w>6.55||d>4.8)continue;
      const floor=.0405+.456*k;
      if(d<2.11&&w<4.78){
        if(abs(w-3.34)<1.18&&abs(v+.38)<.52)return 4;
        return floor;
      }
      if(d<2.51&&w<5.18)return w<1.33&&(!i||v>0)?floor:4;
      if(d<3.76){
        if(abs(w-1.92)<.23&&abs(d-3.215)<.23)return 4;
        return floor;
      }
      if(w<1.9&&(!i||v>0))return .0405+k*(d<4.096?.441:d<4.436?.294:.147);
    }
    // Keep grass off the brick ribbons, including the two inset blossom medallions.
    if(x>=-536.7&&x<=-526&&abs(z-39.16)<=1.05||
       abs(x+535.63)<1.05&&z>39&&z<43.56||
       abs(x+530.19)<1.05&&z>35&&z<39.24)return .071;
    return null;
  }
  function setup(){
    root=new T.Group();root.name='镂月开云 · 寻芳';an.add(root);
    function group(x,y,z,a=0){
      const g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;root.add(g);return g;
    }
    halls.forEach(([x,z,k],i)=>{
      const g=group(x,.0405+.456*k,z,i*pi/2);
      g.scale.setScalar(k);studios.push([g,furnishPeony(T,g,!!i,image)]);
    });
    gallery=buildPeonyGallery(T,group(gx,0,gz));
    peonyPath(T,root);flight=peonyButterflies(T,root,beds.slice(0,3));
    beds.forEach(([x,z,turn],i)=>{
      const g=group(x,Math.max(0,mt.land(x,z))-.018,z,turn*pi/2);
      plants.push([g,plantPeonies(T,g,i)]);
    });
    bamboo.forEach(([x,z],i)=>{
      const g=group(x,mt.land(x,z)-.04,z);
      plants.push([g,bambooGrove(T,g,i)]);
    });
  }
  // Junctions include turning space between the old lake stones, not straight lines through them.
  const nodes=[
    [-517.25,53.35],[-518.15,48.38],[-524.52,48.02],[-524.52,39.16],[-530.19,39.16],
    [-530.19,34.5],[-530.19,31.97],[-530.19,29.45],[-530.19,25.86],[-530.19,22.65],
    [-530.19,19.5],[-538.19,19.5],[-538.19,14.7],[-538.19,9.4],[-538.19,7.35],
    [-533.41,32.18],[-535.63,39.16],[-535.63,44.34],[-539.64,44.34],[-539.49,46.83],
    [-539.95,44.34],[-535.63,45.59],[-524.52,45.59],[-530.19,36.43]
  ];
  const paths=[[0,1,2,22,3,4,23,5,6,7,8,9,10,11,12,13,14],[6,15],[4,16,17,18,19],[18,20],[17,21,22]];
  const edges=nodes.map(()=>[]);
  for(const path of paths)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i];edges[a].push(b);edges[b].push(a);
  }
  const distance=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
  function clear(p,q){
    const count=Math.ceil(distance(p,q)/.16);
    for(let n=1;n<=count;n++){
      const x=p[0]+(q[0]-p[0])*n/count,z=p[1]+(q[1]-p[1])*n/count;
      if(mt.ground(x,z)>1.06||cf?.blocked(x,z,we.y,false))return false;
      for(const [dx,dz] of [[.18,0],[-.18,0],[0,.18],[0,-.18]]){
        if(mt.building(x+dx,z+dz)>1.12)return false;
      }
    }
    return true;
  }
  function routeTo(target){
    const start=[we.x,we.z],order=nodes.map((_,i)=>i).sort((a,b)=>distance(start,nodes[a])-distance(start,nodes[b]));
    const first=order.find(i=>clear(start,nodes[i]));
    if(first===undefined)return [];
    const via=new Map([[first,-1]]),pending=[first];
    while(pending.length&&!via.has(target)){
      const u=pending.shift();
      for(const v of edges[u])if(!via.has(v)){via.set(v,u);pending.push(v)}
    }
    const ids=[];
    for(let i=target;i>=0;i=via.get(i))ids.unshift(i);
    while(ids.length>1&&distance(start,nodes[ids[1]])<3.6&&clear(start,nodes[ids[1]]))ids.shift();
    return ids;
  }
  function desk(){
    return halls.findIndex((h,i)=>{
      const [x,z]=local(i,we.x,we.z);
      return abs(x+3.34)<1.48&&abs(z)<2.09;
    });
  }
  const atView=()=>abs(we.x+538.19)<2.19&&we.z<10.21&&we.z>5.87;
  const atWindow=()=>abs(we.z-44.34)<1.12&&we.x< -539.88&&we.x> -542.21;
  const moving=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
  function stop(){court.stop();nearbyDesk.hide();queue=[];seat=false;review.hidden=true}
  function prepare(){
    Wo.clear();dc=false;on.set(0,0,0);document.exitPointerLock?.();
  }
  function open(i){
    prepare();palace.hide();garden.hide();$('hud').hidden=true;
    cancelAnimationFrame(rf);Xn='peony';album.open(i,()=>$i());
  }
  function guide(target){
    const ids=routeTo(target);
    if(!ids.length){yt('先走回门前或石路中央，再点引路。');return}
    prepare();elapsed=0;origin=[we.x,we.z,xt,wn];
    queue=ids.map((id,i)=>{
      const [x,z]=nodes[id],to=nodes[ids[i+1]];
      let angle=to?Math.atan2(to[0]-x,z-to[1]):id===15?0:id===14?-.59:-pi/2;
      let pitch=id===15?.055:id===19?.15:id===20?.108:id===14?.083:-.025;
      if(id===4&&ids[i+1]===23)pitch=-.165;
      if(id===17&&ids[i+1]===18)pitch=-.12;
      if(id===7&&ids[i+1]===8)pitch=-.055;
      return [x,z,angle,pitch];
    });
  }
  function action(edit=false){
    if(!active())return false;
    if(queue.length||seat){stop();return true}
    if(court.action())return true;
    const i=desk(),n=album.stage;
    if(!gardenGuides()){
      if(i>=0)nearbyDesk.open(i);
      else if(atView()){prepare();seat=true}
      return true;
    }
    if(i>=0&&(i===n||edit&&i<n))open(i);
    else if(atView()){prepare();seat=true;xt=-.59;wn=.04}
    else if(i===1&&n===2)guide(20);
    else guide([15,19,14][n]);
    return true;
  }
  review.onclick=()=>{
    if(!active()||queue.length)return;
    const i=desk();
    if(i>=0&&i<album.stage)open(i);
    else if(album.stage===2)open(2);
  };
  function motion(dt){
    if(!queue.length&&!seat)return false;
    if(!active()||moving.some(k=>Wo.has(k))||abs(palace.stick.x)+abs(palace.stick.z)>.1){stop();return false}
    if(seat)return true;
    const a=origin,b=queue[0],delta=Math.atan2(Math.sin(b[2]-a[2]),Math.cos(b[2]-a[2]));
    elapsed+=dt/Math.max(.38,abs(delta)*.35,distance(a,b)/gardenStride.walk);
    const u=Math.min(1,elapsed),v=u*u*(3-2*u);
    const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,y=mt.ground(x,z);
    if(y>we.y+.82||y<-.4){stop();yt('前面有阻挡，请回到石路上。');return false}
    we.set(x,y,z);Go=0;Zn=true;
    xt=a[2]+v*delta;wn=a[3]+(b[3]-a[3])*v;
    if(u>=1){origin=queue.shift();elapsed=0;}
    return true;
  }
  function camera(){
    if(!active())return false;
    if(court.camera())return true;
    const west=abs(we.z-44.34)<3.98&&abs(we.x+540.72)<3.12;
    if(!gardenGuides()){
      const x=we.x,z=we.z;
      const nearHall=Math.hypot(x-gx,z-30.57),nearWest=Math.hypot(x+540.72,z-44.34);
      const galleryDistance=Math.min(
        Math.hypot(x-gx,Math.max(0,19.5-z,z-25)),
        Math.hypot(Math.max(0,gx-8-x,x-gx),z-19.5),
        Math.hypot(x-gx+8,Math.max(0,7-z,z-19.5))
      );
      const zoom=Math.max((10-nearHall)/4.3,(8.5-nearWest)/4,(6-galleryDistance)/3.8);
      return courtyardCamera(zoom,seat?1.12:west?1.43:1.59);
    }
    const eye=we.y+gardenEye(seat?1.12:west?1.43:1.59);
    Kn.position.set(we.x,eye,we.z);
    Kn.lookAt(we.x+Math.sin(xt)*Math.cos(wn),eye-Math.sin(wn),we.z-Math.cos(xt)*Math.cos(wn));
    pt.root.visible=false;return true;
  }
  const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
  function frame(){
    const dist=Math.hypot(we.x+532,we.z-31);
    court.draw(dist);
    if(dist<98&&!root)setup();
    if(root){
      root.visible=dist<105&&!worldPoet.active;
      if(root.visible){
        const season=garden.season.value;
        gallery.update(Kt,season);flight(Kt,season);
        for(const [g,m] of studios){g.visible=dist<49;if(g.visible)m.update(Kt)}
        for(const [g,m] of plants){
          g.visible=Math.hypot(g.position.x-we.x,g.position.z-we.z)<58;
          if(g.visible)m.update(Kt,season);
        }
      }
    }
    if(!active()){
      if(focused){stop();focused=false;mi();bar.hidden=true}
      return false;
    }
    focused=true;bar.hidden=Ji||!!Xn||Vo!=='play';
    if(court.frame()){
      nearbyDesk.hide();bar.hidden=bar.hidden||!court.offer();review.hidden=true;
      if(!bar.hidden){
        set('mission','花月轩');set('tip','按 E 展卷，走开合卷。');set('nineAction','展卷');
      }
      $('prompt').hidden=true;Nn.visible=false;return true;
    }
    if(!gardenGuides()){
      nearbyDesk.update(desk());
      bar.hidden=bar.hidden||!atView();
      if(!bar.hidden)set('nineAction',seat?'起身':'倚栏小坐');
      set('region',atView()?'临湖亭':roomAt(we.x,we.z)===1?'听香斋':we.z<26?'临水折廊':'镂月开云');
      $('prompt').hidden=true;Nn.visible=false;return true;
    }
    if(bar.hidden)return true;
    const i=desk(),n=album.stage,h=roomAt(we.x,we.z),travel=!!queue.length;
    const ready=i===n,done=i>=0&&i<n,lake=atView(),windowView=atWindow();
    review.hidden=travel||!(done||n===2&&(lake||windowView));
    if(!review.hidden)set('peonyReview',done?i?'重描香':'重看画':'赏扇');
    const button=travel?'停步自游':seat?'起身':lake?'倚栏看湖':ready?i?'描香篆':'入画寻芳':
      i===1&&n===2?'看圆窗':['去正殿','去听香斋','去湖亭'][n];
    const title=lake?'临湖亭':windowView?'一窗花影':h===0?'镂月开云':h===1?'听香斋':we.z<26?'临水折廊':'牡丹庭';
    const hint=travel?'按方向键或推摇杆，随时接手。':seat?'拖动视角看后湖远塔与两岸花木。':
      lake?'可坐看湖面，也可沿折廊回正殿。':ready?'按 E 或点「'+button+'」入座。':
      windowView?'窗外花竹随季节而变。出门向北可游折廊。':
      ['绕过湖石进正殿，在左边的花案看画。','出正门往西，去听香斋找香炉。','穿正殿北门，沿折廊走到水边。'][n];
    set('task','镂月寻芳　·　'+n+' / 2');set('region','镂月开云');
    set('mission',title);set('tip',hint);set('nineAction',button);
    $('goal').hidden=true;$('prompt').hidden=true;Nn.visible=false;return true;
  }
  return {height,inside,stop,action:()=>action(),interact:()=>sf()<0&&action(true),camera,frame,motion,save:album.save,restore:album.restore};
}
