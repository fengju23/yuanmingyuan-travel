// Plate 04 suggests a secondary enclosure. Its name and layout are game design.
const flowerStudy={x:-515.4,y:.34,z:14.65,k:.91,gate:25.5,half:11.8};
function huayueTrees(forest){
  for(const [kind,x,z,dx,dz] of [['elm',-512.3,14.1,-506.18,21],['pine',-515.12,12.22,-525.1,23.6]]){
    for(const t of forest[kind]||[])if(Math.abs(t[0]-x)<.21&&Math.abs(t[1]+z)<.21){
      t[0]=dx;t[1]=-dz;t[2]=-.04;
    }
  }
}

// Only this hall receives the nanmu palette. The other houses still share
// the original arrays and can use the original blue-grey roof at every LOD.
function louyueShell(T,scene,units,g,index,counts,ms,centre,source){
  const position=g.attributes.position.clone(),color=g.attributes.color.clone();
  const timber=new Map([[0x90291f,0x9e592e],[0x571c18,0x64361c],[0x44241a,0x563422],
    [0xb34028,0xbc7134],[0x245c50,0x285154],[0x333c40,0x1e3948]]);
  const byte=c=>Math.round(255*Math.sqrt(c)),tone=new T.Color();
  for(let i=0;i<position.count;i++){
    const y=position.getY(i),z=Math.abs(position.getZ(i)),x=Math.abs(position.getX(i));
    if(y>4.32)position.setY(i,4.32+.8*(y-4.32));
    const rgb=(byte(color.getX(i))<<16)|(byte(color.getY(i))<<8)|byte(color.getZ(i));
    const edging=z>4.09||x>6.81||y>7.04;
    let shade=timber.get(rgb);
    if(rgb===0x596467)shade=edging?0x22516b:0xc5923d;
    if(rgb===0x444d52)shade=edging?0x153345:0x936329;
    if(rgb===0x6f7776)shade=edging?0x40667b:0xe3ac51;
    if(shade!==undefined){
      tone.setHex(shade);color.setXYZ(i,tone.r,tone.g,tone.b);
    }
  }
  const lods=source.lods.map((original,i)=>{
    const shell=new T.BufferGeometry();
    shell.attributes={...g.attributes,position,color};
    shell.setIndex(index);shell.setDrawRange(0,counts[i]);shell.boundingSphere=g.boundingSphere;
    const mesh=new T.InstancedMesh(shell,original.material,1);
    mesh.name='镂月开云 · 香楠双色瓦';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.visible=false;mesh.receiveShadow=true;mesh.castShadow=i>0;
    scene.add(mesh);return mesh;
  });
  units.push({lods,counts,ctr:[centre],ms:ms.slice(0,16),num:1,tree:false});
}

function createHuayue(T){
  const {x:X,y:Y,z:Z,k,gate,half}=flowerStudy,abs=Math.abs,floor=Y+.456*k;
  const near=(x,z)=>abs(x-X)<half+.8&&z>5&&z<34&&(z<26||x>X-6.2);
  const inside=(x,z)=>abs(x-X)<4.89*k&&abs(z-Z)<2.53*k;
  const atDesk=()=>abs(we.x-X)<1.58&&we.z>Z-.04&&we.z<Z+1.77;
  const scroll=huayueScroll(),desk=createNearbyDesk(scroll,atDesk);
  let root;
  function height(x,z){
    if(!near(x,z))return null;
    const a=abs(x-X),b=abs(z-gate);
    if(b<.34&&a<=half+.2&&a>.66)return 4;
    if(abs(a-half)<.32&&z>=7.15&&z<=gate&&(x>X||abs(z-20)>1.27))return 4;
    if(abs(x-X+1.53)<.91&&abs(z-8.4)<.6)return 3.4;
    if(abs(z-7.15)<.31&&a<=half+.21)return 4;
    if(a<1.26&&z>=19.28&&z<32.7)return b<.44?.155:.091;
    if(x<X&&a<12.64&&abs(z-19.75)<.92)return .091;
    const w=a/k,v=(z-Z)/k,d=abs(v);
    if(w>6.55||d>5.13)return null;
    if(d<2.11&&w<4.78){
      if(a<1.38&&abs(z-Z+.49)<.60||a>3.44&&abs(z-Z)<1.37)return 4;
      return floor;
    }
    if(d<2.51&&w<5.18)return w<1.33&&v>0?floor:4;
    if(d<3.76)return abs(w-1.92)<.24&&abs(d-3.215)<.24?4:floor;
    if(v>0&&w<1.9)return d>4.8?.258:Y+k*(d<4.096?.441:d<4.436?.294:.147);
    return null;
  }
  function draw(dist){
    if(!root&&dist<99){
      root=new T.Group();root.name='花月轩 · 牡丹后院';an.add(root);
      huayueArt(T,root,scroll.image);
    }
    if(root)root.visible=dist<113&&!worldPoet.active;
  }
  function camera(){
    if(!near(we.x,we.z))return false;
    const a=abs(we.x-X),z=we.z;
    const blend=Math.max((10-Math.hypot(a,z-Z))/4,(5.9-abs(z-gate))/3.6,
      (4-abs(a-half))/2.7,(4-abs(z-7.15))/2.7);
    return courtyardCamera(blend,1.56);
  }
  function frame(){
    if(!near(we.x,we.z)){desk.hide();return false}
    const el=document.getElementById('region');
    const name=atDesk()?'花月轩 · 画案':inside(we.x,we.z)?'花月轩':we.z<gate?'牡丹后院':'镂月开云';
    if(el.textContent!==name)el.textContent=name;
    if(gardenGuides()){
      if(!atDesk()||Ji||Xn||Vo!=='play')desk.hide();
    }else desk.update(atDesk()?0:-1);
    return true;
  }
  function action(){
    if(!near(we.x,we.z))return false;
    if(scroll.visible())scroll.close();
    else if(atDesk())desk.open(0);
    return true;
  }
  return {near,inside,height,draw,camera,frame,action,stop:desk.hide,
    offer:()=>gardenGuides()&&atDesk()&&!scroll.visible()};
}
