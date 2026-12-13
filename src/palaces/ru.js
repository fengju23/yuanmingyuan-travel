// Plate 11. Keep the old court, its entrance, and all five original placements.
const ruDepth=[1.27,1.17,1.01];
const ruSite={X:-848.82,Z:67.68,top:6.68,steps:40,start:1.72,end:15.32,stairZ:-24.6,
  trees:[[-10.5,32.5],[9.5,34.6],[16.4,30.8],[-7.28,7.32],[7.28,7.32],
         [-7.55,-5.05],[7.55,-5.05],[-29.2,9.25],[29.2,9.25],[-3.3,-30.1],[3.48,-30.25]]};
const ruHomes=[[0,-15.2,0,1.2445,1.026],[-21.85,-1.9,1,.893,.893],[21.85,-1.9,-1,.893,.893],
   [-22.8,19,0,.76,.76],[22.8,19,0,.76,.76]].map(([x,z,s,w,h],i)=>({
     x,z,s,w,h,c:s?0:1,small:i>=3,d:ruDepth[i>=3?2:i?1:0],floor:.0475+(i>=3?.456:.696)*h
   }));
function ruTrees(forest,land){
  const {X,Z}=ruSite;
  for(const t of forest.willow||[]){
    if(Math.abs(t[0]-X)>.09||Math.abs(t[1]+Z+60.16)>.09)continue;
    t[0]=X-5.4;t[1]=-Z-60.16;t[2]=land(t[0],-t[1])-.052;
  }
}
function fitRu(T,units){
  // Unit 21 has only this placement. Keep its coping and plinth, replacing
  // the solid rear infill and the central pilaster with a real opening.
  const court=units[21],old=court.lods[2].geometry.index.array;
  const index=new T.BufferAttribute(new old.constructor([...old.slice(36,252*3),...old.slice(276*3)]),1);
  court.lods.forEach((mesh,i)=>{
    mesh.geometry.setIndex(index);mesh.geometry.setDrawRange(0,index.count);
    court.counts[i]=index.count;
  });
  ruHomes.forEach(({small,d},i)=>{
    const unit=units[small?8:7],slot=small?29+i:23+i;
    const m=new T.Matrix4().fromArray(unit.ms,16*slot),e=m.elements;
    m.scale(new T.Vector3(1,1,d/Math.hypot(e[8],e[10])));
    m.toArray(unit.ms,slot*16);
    unit.ctr[slot]=unit.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  });
}
// Compress only the library's lower hip roof, leaving column and lintel heights intact.
function ruLowerEaves(T,scene,units,open,counts,ms,bound){
  const position=open[0].geometry.attributes.position.clone();
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(y>5.05)position.setY(i,5.05+(y-5.05)*.305);
  }
  const lods=open.map((old,i)=>{
    const g=new T.BufferGeometry();
    g.attributes={...old.geometry.attributes,position};g.setIndex(old.geometry.index);
    g.setDrawRange(0,counts[i]);g.boundingSphere=old.geometry.boundingSphere;
    const mesh=new T.InstancedMesh(g,old.material,1);
    mesh.name='茹古涵今 · 下檐';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=i>0;mesh.receiveShadow=true;
    scene.add(mesh);return mesh;
  });
  units.push({lods,counts,ms,ctr:[bound],num:1,tree:false});
}

function ruBridge(z){return .133+.91*Math.sin(Math.PI*(z-39)/21)}
function createRuRoute(T){
  const {X,Z,top,steps,start,end,stairZ,trees}=ruSite;
  const {abs,hypot,min,max}=Math,$=id=>document.getElementById(id);
  const book=createRuScroll(),bar=$('nineWalk');
  const near=(x,z)=>z> -27.1&&(abs(x)<33.2&&z<38.7||abs(x)<3.45&&z<64);
  const active=()=>!_t&&!Nt&&!At&&!ln&&!ft&&Pt<0&&!worldPoet.active&&!garden.active&&near(we.x-X,we.z-Z);
  const desk=createNearbyDesk(book,active);
  let root,animate,focused=false;
  const high=()=>we.y>top-.46&&abs(we.x-X)<18.6&&we.z-Z< -9&&we.z-Z> -26.36;
  function room(x,z){
    return ruHomes.findIndex(({x:a,z:b,c,s,w,d,small})=>
      abs((x-a)*c-(z-b)*s)<w*(small?5.08:8.62)&&abs((x-a)*s+(z-b)*c)<d*(small?2.49:3.12));
  }
  function inside(xx,zz){
    const x=xx-X,z=zz-Z;
    return near(x,z)&&(room(x,z)>=0||z< -23.2&&x< -1.6||high());
  }
  function floorAt(x,z,h){
    const {c,s,d,w,small,floor}=h;
    const a=(x-h.x)*c-(z-h.z)*s,b=(x-h.x)*s+(z-h.z)*c;
    const u=abs(a)/w,v=b/d,t=abs(v);
    if(small){
      if(t<2.11&&u<4.78)return abs(u-3.34)<1.18&&abs(b+.38*w)<.44?4:floor;
      if(t<2.51&&u<5.18)return u<1.33&&v>0?floor:4;
      if(t<3.76&&u<6.55)return abs(u-1.92)<.23&&abs(t-3.215)<.23?4:floor;
      if(v>=3.76&&v<4.8&&u<1.9)return .0475+h.h*(v<4.096?.441:v<4.436?.294:.147);
    }else{
      if(u<1.125&&t<4.33)return floor;
      if(t<2.531&&u<8.09)return abs(u-4.75)<1.62&&abs(b)<.72*w?4:floor;
      if(t<3.13&&u<8.63)return 4;
      if(t<4.71&&u<10.29){
        if(abs(t-4.17)<.22&&[1.92,5.53,8.35,10.07].some(p=>abs(u-p)<.21))return 4;
        if(abs(u-10.07)<.22&&(t<.22||abs(t-2.87)<.22))return 4;
        return floor;
      }
      if(u<2&&t<6.1)return .0475+h.h*(t<5.04?.68:t<5.38?.51:t<5.72?.34:.17);
    }
    return null;
  }
  function height(xx,zz){
    const x=xx-X,z=zz-Z,w=abs(x);
    if(w<.34&&abs(z+26.6)<.52)return 5;
    if(abs(w-22.8)<.38&&abs(z-9.18)<.36||abs(w-30.95)<.38&&abs(z+1.88)<.4)return 4;
    if(!near(x,z))return null;
    if(z>=39&&z<=60&&w<2.05)return w<1.65?ruBridge(z):5;
    if(z>28.55&&z<39&&w<1.67)return .131;
    if(trees.some(([a,b])=>abs(a-x)<.24&&abs(b-z)<.24))return 4;
    const across=abs(z-stairZ);
    if(across<1.32&&x<=-start&&x>=-end){
      if(across>1.057)return 11;
      return .055+(top-.055)*min(steps,1+Math.floor((-x-start)*steps/(end-start)))/steps;
    }
    if(high()){
      if(x< -15.25&&x> -17.78&&z> -25.68&&z< -20.81)return top;
      if(x>=-15.34&&x<1.24&&z> -22.97&&z< -20.81)return top;
      if(w<1.24&&z>=-20.89&&z< -18.05)return top;
      if(w<9.41&&z> -20.16&&z< -10.19){
        if(abs(abs(z+15.2)-4.92)<.21&&[9.14,7.66,4.61,1.38].some(p=>abs(w-p)<.21))return 11;
        if(abs(w-7.68)<.15&&abs(z+15.2)<3.1)return 11;
        if((abs(z+18.24)<.152||abs(z+12.16)<.152)&&w>1.2&&w<7.77)return 11;
        if(abs(z+14.6)<.6&&w<1.88||abs(w-7.07)<.58&&abs(z+15.2)<2.48)return 11;
        return top;
      }
      return 11;
    }
    if(x< -15.32&&x> -18.02&&z< -20.63&&z> -25.97)return 9;
    if(across<1.24&&x>=-start&&x<1.4)return .066;
    for(const h of ruHomes){
      if(abs(x-h.x)>13.3||abs(z-h.z)>10.32)continue;
      const y=floorAt(x,z,h);if(y!==null)return y;
    }
    if(z>10.96&&z<13.68&&w<24.32){
      if(abs(abs(z-12.32)-1.12)<.176&&w>1.73&&w<21.38&&abs(w-16.37)>1.42)return 4;
      return .152;
    }
    if(w>24.3&&w<30.8&&abs(z-12.32)<.94||w>14.74&&w<30.8&&abs(z-24.98)<.94||
       abs(w-29.86)<.94&&z>13.25&&z<24.05||abs(w-16.37)<.94&&z>13.68&&z<24.05)return .093;
    if((abs(z+1.9)<1.25&&w<14.88)||(w<1.64&&z<19&&z> -7.51))return .089;
    return null;
  }
  function camera(){
    if(!active())return false;
    const x=we.x-X,z=we.z-Z;
    return courtyardCamera(min((33.2-abs(x))/3.18,(34.5-z)/5),1.57);
  }
  const atDesk=()=>high()&&abs(we.x-X)<2.28&&abs(we.z-Z+14.6)<2.08?0:-1;
  function stop(){desk.hide();focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(book.visible()){book.close();return true}
    if(atDesk()<0)return false;
    desk.open(0);return true;
  }
  const names=['茹古涵今 · 正堂','西书斋','东书斋','松风轩','花影轩'];
  function frame(){
    const x=we.x-X,z=we.z-Z,distance=hypot(x,z);
    if(distance<143&&!root){
      root=new T.Group();root.position.set(X,0,Z);root.name='茹古涵今 · 书阁与回廊';an.add(root);
      animate=buildRuHouse(T,root,book.image);
    }
    if(root){
      root.visible=distance<151&&!worldPoet.active;
      if(root.visible)animate(distance,garden.season.value,Kt,gn);
    }
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;
    const i=atDesk(),name=names[room(x,z)];
    const title=i>=0?'书阁缀卷':high()?(z< -19.97?
      (x< -16.02&&z< -22.21?'楼梯转角':z>=-22.21&&x< -15?'西廊':abs(x)<.46?'书阁北廊':'楼上回廊'):
      z> -12.11?'凭栏望南':'藏书阁'):
      z< -23.1?(x< -1.72?'登阁木梯':'书阁北阶'):name||(z>38.8?'书阁南桥':z>28.46?'松花南径':
      z>19&&abs(x)<7.6?'茹古涵今 · 南门':z>10.96&&z<13.68?'花间长廊':'茹古涵今');
    if($('region').textContent!==title)$('region').textContent=title;
    $('prompt').hidden=$('goal').hidden=true;Nn.visible=false;
    desk.update(i);bar.hidden=!gardenGuides()||i<0||book.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent='缀卷';$('mission').textContent=title;$('tip').textContent='按 E 展卷，走动即可收起。'}
    return true;
  }
  return {height,inside,frame,camera,action,stop};
}
