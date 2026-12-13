// Plate 09. Local x follows the old south gallery. Keep its original 10° yaw.
const xingSite={X:-834.72,Z:-152.28,a:Math.PI/18,gate:-7.014375,lane:-1.576875,
  beds:[-3.982,.774,5.474],rows:[1.58,5.22,8.86],
  trees:[[-10.45,9.32],[-4.98,11.19],[-10.48,1.14],[.22,-2.02],[6.1,11.47],
         [10.67,5.87],[11.87,-1.87],[3.16,-12.68],[-20.76,-1.64],[-14.78,-4.3],[-3.28,18.92],[-6.83,-18.345]]};
const xingHomes=[
  {x:xingSite.gate,z:-8.94,w:1.0353,h:.934,d:1.37,turn:false},
  {x:-17.4,z:5.22,w:.8004,h:.837,d:1.213,turn:true}
];
function xingWorld(x,z){
  const {X,Z,a}=xingSite;
  return [X+x*Math.cos(a)+z*Math.sin(a),Z+z*Math.cos(a)-x*Math.sin(a)];
}
function fitXing(T,units){
  function put(unit,slot,m){
    m.toArray(unit.ms,16*slot);
    unit.ctr[slot]=unit.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  }
  xingHomes.forEach(({x,z,w,h,d,turn},i)=>{
    const [a,b]=xingWorld(x,z);
    const m=new T.Matrix4().makeRotationY(xingSite.a+(turn?Math.PI/2:0));
    m.scale(new T.Vector3(w,h,d));m.setPosition(a,.043493,b);
    put(units[8],28+i,m);
  });
  // Clear the newly opened passage and the irrigation channel.
  [[-10.94,-1.08],[8.92,-1.35]].forEach(([x,z],i)=>{
    const m=new T.Matrix4().fromArray(units[9].ms,(67+i)*16);
    const [a,b]=xingWorld(x,z);m.setPosition(a,-.06,b);put(units[9],67+i,m);
  });
}

// Keep a private vertex palette for the two low cottages only.
function xingCottages(T,scene,units,g,index,counts,matrices,bounds,source){
  const position=g.attributes.position.clone(),color=g.attributes.color.clone(),tone=new T.Color();
  const palette=new Map([[0x90291f,0x865738],[0x571c18,0x59402d],[0x44241a,0x573c2b],
    [0xb34028,0x9f683e],[0x245c50,0x375d4e],[0x333c40,0x343b3f],
    [0x596467,0x666b63],[0x444d52,0x444945],[0x6f7776,0x777c72]]);
  const channel=v=>Math.round(255*Math.sqrt(v));
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(y>4.32)position.setY(i,4.32+.72*(y-4.32));
    const key=channel(color.getX(i))*65536+channel(color.getY(i))*256+channel(color.getZ(i));
    if(!palette.has(key))continue;
    tone.setHex(palette.get(key));color.setXYZ(i,tone.r,tone.g,tone.b);
  }
  const lods=source.lods.map((old,i)=>{
    const shell=new T.BufferGeometry();
    shell.attributes={...g.attributes,position,color};shell.setIndex(index);shell.setDrawRange(0,counts[i]);
    shell.boundingSphere=g.boundingSphere;
    const mesh=new T.InstancedMesh(shell,old.material,2);
    mesh.name='杏花春馆 · 木色灰瓦';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.visible=false;mesh.receiveShadow=true;mesh.castShadow=i>0;
    scene.add(mesh);return mesh;
  });
  units.push({lods,counts,ctr:bounds,ms:matrices,num:2,tree:false});
}

function createXingRoute(T){
  const {X,Z,a,gate,lane,beds,rows,trees}=xingSite,{abs,sin,cos,min,hypot}=Math;
  const c=cos(a),s=sin(a),$=id=>document.getElementById(id);
  const point=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
  const current=()=>point(we.x,we.z);
  const close=(x,z)=>abs(x-X)<28&&abs(z-Z)<27;
  const near=(x,z)=>z> -16.11&&z<23.7&&x> -24.7&&x<19.1&&(x> -13.4||z> -5);
  const active=()=>!_t&&!Nt&&!At&&!ln&&!ft&&Pt<0&&!worldPoet.active&&!garden.active&&close(we.x,we.z)&&near(...current());
  const book=createXingWater(),desk=createNearbyDesk(book,active),bar=$('nineWalk');
  let root,update,focused=false;
  function inside(xx,zz){
    if(!close(xx,zz))return false;
    const [x,z]=point(xx,zz);
    return abs(x-gate)<5.31&&abs(z+8.94)<3.43||abs(x+17.4)<3.05&&abs(z-5.22)<4.14;
  }
  function height(xx,zz){
    if(!close(xx,zz))return null;
    const [x,z]=point(xx,zz);
    if(z< -15.44&&x< -3.1&&x> -16.3){
      if(hypot(x+6.83,z+18.345)<.41)return 5;
      if(abs(z+18.31)<.29&&abs(abs(x-gate)-2.66)<.73)return 5;
      if(abs(x-gate)<1.76&&z> -17.29||abs(z+16.41)<.873&&x> -15.29&&x<gate-1.755||
          abs(x+15.29)<.96&&z> -18.55)return .08;
    }
    if(!near(x,z))return null;
    const gap=abs(z-13.92),door=min(abs(x-gate),abs(x-lane));
    if(gap<2.31&&x> -16.56&&x<5.25){
      if(door<.988)return gap<1.56?.305:gap<1.92?.224:.139;
      if(abs(gap-1.292)<.126)return 5;
      if(gap<1.51)return .305;
    }
    for(const home of xingHomes){
      const dx=x-home.x,dz=z-home.z,u=(home.turn?-dz:dx)/home.w,v=(home.turn?dx:dz)/home.d;
      const w=abs(u),d=abs(v),floor=.043493+.456*home.h;
      if(w>6.55||d>4.81)continue;
      if(d<2.11&&w<4.78){
        if(home.turn){
          if(abs(z-5.22)<1.28&&abs(x+18.35)<.464)return 5;
          if(abs(z-5.22)>3.17&&abs(x+17.47)<1.92)return 5;
        }else{
          if(abs(abs(dx)-2.881)<1.029&&abs(dz)<.511)return 5;
          if(w>2.13&&d>1.75)return 5;
        }
        return floor;
      }
      if(d<2.51&&w<5.18)return w<1.31&&(!home.turn||v>0)?floor:5;
      if(d<3.76){
        if(abs(w-1.92)<.208&&abs(d-3.215)<.213)return 5;
        if(abs(w-6.15)<.23&&(d<.22||abs(d-3.22)<.21))return 5;
        return floor;
      }
      if(w<1.9&&(!home.turn||v>0))return .043493+home.h*(d<4.096?.441:d<4.436?.294:.147);
    }
    // The old stones' baked heights are now part of the open paths.
    if(hypot(x+10.94,z+1.08)<1.16||hypot(x-8.92,z+1.35)<1.21)return 5;
    if(trees.some(([u,v])=>(x-u)**2+(z-v)**2<.155))return 5;
    if(abs(x-6.54)<3.75&&abs(z+7.13)<3.23){
      if(abs(abs(x-6.54)-3.29)<.157&&abs(abs(z+7.13)-2.86)<.16)return 5;
      if(abs(x-6.54)<2.24&&abs(z+9.48)<.36)return 5;
      return .234;
    }
    if(abs(x-7.99)<.13&&z>-.29&&z<10.69||abs(z+.329)<.132&&x>-.29&&x<7.95&&(x<2.24||x>4.01))return 4;
    if(x>=-5.68&&x<=8.16&&z>-.5&&z<10.8){
      if(beds.some(b=>abs(x-b)<1.53)&&rows.some(r=>abs(z-r)<1.13))return 4;
      if(door<.98||abs(x-3.12)<.79)return .136;
      return .087;
    }
    if(door<1.03&&z>=-2.46&&z<=21.63||x> -11.67&&x< -5.68&&abs(z-5.22)<.983)return .102;
    if(x> -9.3&&x<8.9&&z> -2.14&&z<-.57)return .086;
    if(abs(x-6.54)<.94&&z> -4.36&&z< -1)return .109;
    return null;
  }
  function zone(x,z){
    if(x> -17.89&&x< -16.04&&abs(z-5.22)<1.41)return 0;
    if(abs(z+8.94)<1.26&&x>gate-1.855&&x<gate-.982)return 1;
    return -1;
  }
  function stop(){desk.hide();focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(book.visible()){book.close();return true}
    const at=zone(...current());if(at<0)return false;
    desk.open(at);return true;
  }
  function camera(){
    if(!close(we.x,we.z)||_t||Nt||At||ln||ft||Pt>=0||worldPoet.active||garden.active)return false;
    const [x,z]=current();
    if(!near(x,z)&&!(x> -17&&x<1.7&&z> -21&&z< -5))return false;
    return courtyardCamera(min((z+21)/3,(23.7-z)/4.6,(x+24.7)/2.5,(19.1-x)/3),1.56);
  }
  function frame(){
    const distance=hypot(we.x-X,we.z-Z);
    if(distance<118&&!root){
      root=new T.Group();root.name='杏花春馆 · 畦间小径';
      root.rotation.y=a;root.position.set(X,0,Z);an.add(root);
      update=buildXingFarm(T,root,book.image);
    }
    if(root){
      root.visible=distance<126&&!worldPoet.active;
      if(root.visible)update(distance,garden.season.value,book.layout(),Kt,gn);
    }
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;
    const [x,z]=current(),i=zone(x,z),room=inside(we.x,we.z);
    const title=i===0?'杏畦引水':i===1?'杏村小景':room?(x< -13?'西厢 · 分水斋':'杏花春馆'):
      z>15.49?'杏花南径':z>12.35?'杏花南廊':z< -13.32?'春馆后檐':
      z< -3.86&&x>2.78&&x<10.3?'蔓下小棚':x> -5.62&&x<8.05&&z>-.46?'井田菜畦':'杏林小径';
    if($('region').textContent!==title)$('region').textContent=title;
    Nn.visible=false;$('goal').hidden=$('prompt').hidden=true;
    desk.update(i);bar.hidden=!gardenGuides()||i<0||book.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent=i?'看画':'引水';$('mission').textContent=title;$('tip').textContent='按 E 展开，转身走开即可收起。'}
    return true;
  }
  return {frame,height,inside,camera,action,stop};
}
