// Plate 12. Keep the original three-degree court and all five house centres.
const changSizes=[[1.268,0.961,1.442],[0.987,0.924,1.252],[0.84,0.844,1.126]];
const changSite={X:-854.46,Z:208.68,a:Math.PI/60,
  trees:[[-5.6,33.69],[9.06,34.26],[-14.25,32.86],[15.5,32.66],[-4.95,6.74],[5.13,7.87],
         [-4.98,-5.73],[5.14,-5.24],[-14.88,19.07],[15.04,21.4],
         [-8.82,-33.14],[6.61,-34.09],[13.2,-36.73],[-5.36,-46.41]]};
const changHomes=[[0,-16.8,0],[-24.15,-2.1,1],[24.15,-2.1,-1],[-25.2,21,0],[25.2,21,0]]
 .map(([x,z,s],i)=>{
   const small=i>=3,[w,h,d]=changSizes[small?2:i?1:0],base=.05251;
   return {x,z,s,c:s?0:1,w,h,d,small,base,floor:base+h*(small?.456:.696)};
 });
function changWorld(x,z){
  const {X,Z,a}=changSite;
  return [X+x*Math.cos(a)+z*Math.sin(a),Z+z*Math.cos(a)-x*Math.sin(a)];
}
function fitChang(T,units){
  changHomes.forEach(({x,z,w,h,d,s,small,base},i)=>{
    const unit=units[small?8:7],slot=small?31+i:26+i;
    const m=new T.Matrix4().makeRotationY(changSite.a+s*Math.PI/2);
    const [a,b]=changWorld(x,z);
    m.scale(new T.Vector3(w,h,d));m.setPosition(a,base,b);
    m.toArray(unit.ms,slot*16);
    unit.ctr[slot]=unit.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  });
  // Remove the continuous north wall and its middle pier only on courtyard 22.
  // Retain the other three walls, all paving and the intermediate piers.
  const unit=units[22],old=unit.lods[2].geometry.index.array;
  const idx=new T.BufferAttribute(new old.constructor([...old.slice(84*3,252*3),...old.slice(276*3)]),1);
  unit.lods.forEach((mesh,i)=>{
    mesh.geometry.setIndex(idx);mesh.geometry.setDrawRange(0,idx.count);unit.counts[i]=idx.count;
  });
}
// Heights at the two shores agree with the terrain. A level section carries the pavilion.
function changPath(z){
  const d=-z;
  if(d<31)return .12;
  if(d<44)return .12+.465*(d-31)/13;
  if(d<50)return .585-.414*(d-44)/6;
  const t=Math.max(0,Math.min(1,(13.5-Math.abs(d-63.5))/10.3));
  return .171+2.43*t*(2-t);
}
function createChangRoute(T){
  const {X,Z,a,trees}=changSite,{abs,hypot,min,max,cos,sin}=Math,c=cos(a),s=sin(a);
  const $=id=>document.getElementById(id),bar=$('nineWalk'),card=createChangCard();
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
  const near=(x,z)=>abs(x)<37&&z<41.6&&z> -40||abs(x)<5.9&&z<=-40&&z> -77.3||
    z> -81.44&&z<=-75.5&&x> -2.42&&x<11.38;
  const active=()=>!_t&&!Nt&&!At&&!ln&&!ft&&Pt<0&&!worldPoet.active&&!garden.active&&near(...local(we.x,we.z));
  const desk=createNearbyDesk(card,active);
  let root,animate,focused=false;
  function room(x,z){
    return changHomes.findIndex(h=>{
      const dx=x-h.x,dz=z-h.z;
      return abs(dx*h.c-dz*h.s)<(h.small?5.1:8.6)*h.w&&abs(dx*h.s+dz*h.c)<(h.small?2.48:3.12)*h.d;
    });
  }
  function inside(xx,zz){
    if(abs(xx-X)>40||abs(zz-Z)>68)return false;
    const [x,z]=local(xx,zz);
    return room(x,z)>=0||abs(z+63.5)<2.88&&abs(x)<2.68;
  }
  function height(xx,zz){
    if(abs(xx-X)>41||abs(zz-Z)>83)return null;
    const [x,z]=local(xx,zz),w=abs(x);
    if(z<=-49.99&&z>=-77.01){
      const width=abs(z+63.5)<3.08?2.67:1.74;
      if(w<width+.29){
        if(w>width||abs(w-2.46)<.22&&abs(abs(z+63.5)-2.48)<.21)return 5;
        if(w>1.83&&abs(z+63.5)<1.53)return 5;
        return changPath(z);
      }
    }
    if(z<=-77&&z> -80.49&&x> -1.76&&x<10.82)return .16;
    if(!near(x,z))return null;
    if(abs(z+29.4)<.81&&w<2.72)return w<1.07?.12:5;
    if(z< -25.47&&z> -50.01&&w<1.72)return changPath(z);
    if(trees.some(([u,v])=>abs(x-u)<.258&&abs(z-v)<.258))return 4;
    if(abs(w-32.67)<.47&&abs(z+2.1)<.48)return 4;
    for(const h of changHomes){
      if(abs(x-h.x)>14||abs(z-h.z)>11.8)continue;
      const y=gardenHallFloor(x,z,h);
      if(y!==null)return y;
    }
    const lane=abs(w-9.42);
    if(lane<1.44&&z> -7.61&&z<14.85){
      if(lane>1.112&&z<12.16&&abs(z+2.1)>1.53&&abs(z-8.72)>1.43)return 4;
      return .161;
    }
    if(w>8.05&&w<27.1&&abs(z-13.49)<1.41){
      if(abs(z-13.49)>1.12&&w>10.65&&abs(w-17.26)>1.52&&w<24)return 4;
      return .161;
    }
    if(w<1.75&&z> -8.09&&z<20.83||abs(z+2.1)<1.31&&w<16.58)return .097;
    if(abs(w-17.26)<1.02&&z>14.84&&z<28.7||abs(w-32.5)<1&&z>12.44&&z<28.72||
      w>17.15&&w<32.54&&abs(z-27.76)<.939||w>26.84&&w<32.53&&abs(z-13.49)<1.007)return .105;
    if(w<1.97&&z>31.49&&z<36.5)return .149;
    return null;
  }
  const atDesk=(x,z)=>abs(x+6.02)<2.58&&abs(z+16.8)<2.41?0:-1;
  function stop(){desk.hide();focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(card.visible()){card.close();return true}
    if(atDesk(...local(we.x,we.z))<0)return false;
    desk.open(0);return true;
  }
  function camera(){
    if(!active())return false;
    const [x,z]=local(we.x,we.z);
    const weight=max(min((z+77.3)/4,(5.9-abs(x))/2,(-z-30)/5),
      min((36.5-z)/5,(37-abs(x))/3.46,(z+40)/4));
    return courtyardCamera(weight,1.56);
  }
  const names=['长春仙馆 · 正馆','静松堂','照花堂','听桐斋','涵芳斋'];
  function frame(){
    const distance=hypot(we.x-X,we.z-Z);
    if(distance<165&&!root){
      root=new T.Group();root.position.set(X,0,Z);root.rotation.y=a;
      root.name='长春仙馆 · 重廊与桥亭';an.add(root);
      animate=buildChangCourt(T,root,card.material(T));
    }
    if(root){
      root.visible=distance<175&&!worldPoet.active;
      if(root.visible)animate(distance,garden.season.value,Kt,gn);
    }
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;
    const [x,z]=local(we.x,we.z),at=atDesk(x,z),name=names[room(x,z)];
    const title=at===0?'松鹤题笺':name||(z< -77?'北岸柳径':z< -66.61?'北岸桥坡':z< -60.39?'湖心桥亭':
      z< -50?'南岸桥坡':z< -30.22?'松间水径':z< -28.53?'仙馆月洞':
      z< -25.44?'北檐石阶':z>31.53?'长春南径':z>20.79&&abs(x)<7.68?'长春南门':
      abs(abs(x)-9.42)<1.51||abs(z-13.49)<1.42&&abs(x)>8?'仙馆重廊':'松石庭');
    if($('region').textContent!==title)$('region').textContent=title;
    $('prompt').hidden=$('goal').hidden=true;Nn.visible=false;
    desk.update(at);bar.hidden=!gardenGuides()||at<0||card.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent='题笺';$('mission').textContent=title;$('tip').textContent='按 E 题笺，走开自动收起。'}
    return true;
  }
  return {height,inside,frame,camera,action,stop};
}
