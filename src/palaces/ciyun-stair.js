// The octagonal tower has two U-shaped timber stairs. Work in the tower's
// original units, so the floor planes agree with the openings in all three LODs.
function buildCiyunStair(T,group){
  const {abs,PI,cos,sin,hypot,SQRT2}=Math;
  const floors=[1.29,8.31,14.94],start=1.56,back=-3.02,half=1.79;
  const wood=0x723122,walnut=0x4b251d,ink=0x301d19,red=0xa03826;
  const blue=0x193e45,jade=0x387463,gold=0xdca759,brass=0xa16a32,light=0xf5ce82;
  const V=(x,y,z)=>new T.Vector3(x,y,z),p=V(),n=V(),rgb=new T.Color();
  const unit=new T.BoxGeometry(),post=new T.CylinderGeometry(1,1,1,8);
  const bud=new T.SphereGeometry(1,8,5),q0=new T.Quaternion();
  const rx=a=>new T.Quaternion().setFromAxisAngle(V(1,0,0),a);
  const ry=a=>new T.Quaternion().setFromAxisAngle(V(0,1,0),a);
  const rz=a=>new T.Quaternion().setFromAxisAngle(V(0,0,1),a);
  const verts=[],normals=[],colors=[],faces=[];
  function put(shape,c,x,y,z,w,h,d,q=q0){
    const {position,normal}=shape.attributes,first=verts.length/3;
    rgb.set(c);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
      n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
      verts.push(p.x+x,p.y+y,p.z+z);normals.push(n.x,n.y,n.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
    for(const i of shape.index.array)faces.push(first+i);
  }
  const box=(...args)=>put(unit,...args);
  function mesh(name,mat,pos,idx,nor,uv,col){
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',pos],['normal',nor],['uv',uv],['color',col]]){
      if(data)g.setAttribute(key,new T.Float32BufferAttribute(data,key==='uv'?2:3));
    }
    g.setIndex(idx);g.computeBoundingSphere();
    const obj=new T.Mesh(g,mat);obj.name=name;obj.receiveShadow=true;group.add(obj);
  }
  // A repeating wood grain and coffer tile keep the same physical scale on
  // both galleries and the half-landings. No external texture files are needed.
  function surface(size,span,name,paint){
    const tile=document.createElement('canvas');tile.width=tile.height=size;
    paint(tile.getContext('2d'));
    const tex=new T.CanvasTexture(tile);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    const pos=[],idx=[],uv=[],nor=[];
    function panel(y,z0,z1,l0,r0,l1,r1,dir=1){
      const first=pos.length/3;
      for(const [x,z] of [[l0,z0],[l1,z1],[r1,z1],[r0,z0]]){
        pos.push(x,y,z);nor.push(0,dir,0);uv.push(x/span+.5,z/span+.5);
      }
      for(const i of dir>0?[0,1,2,0,2,3]:[0,2,1,0,3,2])idx.push(first+i);
    }
    function finish(){
      mesh(name,new T.MeshLambertMaterial({map:tex,emissive:0x170d08}),pos,idx,nor,uv);
    }
    return {panel,finish};
  }
  const planks=surface(512,3.42,'八角平座 · 榆木铺板',g=>{
    let state=4123;
    const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
    const tones=['#a05f42','#92543b','#98593e','#99583d','#95563c'];
    for(let i=0;i<8;i++){
      const y=i*64;
      g.fillStyle=tones[i%5];g.fillRect(0,y,512,64);
      for(let j=0;j<32;j++){
        const h=y+4+rnd()*56,a=rnd()*PI*2;
        g.strokeStyle=j%2?'#ffc17925':'#49211732';g.lineWidth=.45+rnd()*.69;
        g.beginPath();
        for(let x=0;x<=512;x+=8)g.lineTo(x,h+2*sin(x*PI/128+a)+sin(x*PI/64));
        g.stroke();
      }
      g.fillStyle='#48251d';g.fillRect(0,y,512,1.65);
      g.fillRect(Math.floor(rnd()*470)+21,y,1.8,64);
      g.fillStyle='#ca8f60';g.fillRect(0,y+2,512,1.11);
    }
  });
  const ceiling=surface(256,1.374,'楼梯间 · 莲瓣彩绘平棊',g=>{
    g.fillStyle='#183f46';g.fillRect(0,0,256,256);
    for(const [c,pad,w] of [['#452217',6,12],['#8b3322',15,8],['#e1ac62',21,3],['#469084',29,9],['#d9ab58',36,2]]){
      g.strokeStyle=c;g.lineWidth=w;g.strokeRect(pad,pad,256-2*pad,256-2*pad);
    }
    g.translate(128,128);
    for(let i=0;i<4;i++){
      g.strokeStyle='#d6a35a';g.lineWidth=3;
      g.strokeRect(55,55,24,24);g.strokeRect(68,68,11,11);g.rotate(PI/2);
    }
    for(let i=0;i<16;i++){
      g.rotate(PI/8);g.beginPath();g.moveTo(0,12);
      g.bezierCurveTo(-20,34,-12,52,0,i%2?66:86);
      g.bezierCurveTo(12,52,20,34,0,12);
      g.fillStyle=i%2?'#448479':'#b86239';g.fill();
      g.strokeStyle='#ebc278';g.lineWidth=2.2;g.stroke();
    }
    g.beginPath();g.arc(0,0,23,0,2*PI);g.fillStyle='#eca661';g.fill();
    g.beginPath();g.arc(0,0,13,0,2*PI);g.fillStyle='#a34122';g.fill();
  });
  // Split the octagon along the sides of the well rather than covering
  // the stairs with a translucent plane. Each walking face has a ceiling below.
  function deck(level,r){
    const y=floors[level],corner=r*(SQRT2-1);
    const extent=z=>Math.min(r,r*SQRT2-abs(z));
    const stops=[-r,-corner,corner,r];
    if(level)stops.push(-3.03,-start,start);
    stops.sort((a,b)=>a-b);
    for(let k=1;k<stops.length;k++){
      const a=stops[k-1],b=stops[k],u=extent(a),v=extent(b);
      function strip(A,B,C,D){
        planks.panel(y,a,b,A,B,C,D);
        if(level)ceiling.panel(y-.247,a,b,A,B,C,D,-1);
      }
      if(!level||a>=start||b<=-3.03)strip(-u,u,-v,v);
      else{
        strip(-u,-1.8,-v,-1.8);
        const east=level===2&&a>=-start?0:1.8;
        strip(east,u,east,v);
      }
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4,q=ry(a);
      function border(c,k,h,w,d){
        box(c,sin(a)*k,h,cos(a)*k,(k-d*.5)*.82843,w,d,q);
      }
      if(level){
        border(wood,r-.046,y-.126,.252,.096);
        border(jade,r-.05,y-.193,.081,.113);
        border(gold,r-.041,y-.162,.019,.124);
      }
      for(const [c,dr,d] of [[walnut,.12,.224],[brass,.244,.034],[ink,.316,.054]]){
        border(c,r-dr,y+.002,.009,d);
      }
    }
    if(!level)return;
    // Lintels around each cut edge. The attic covers the lower flight only.
    for(const s of [-1,1]){
      const end=level===2&&s===1?-start:start;
      const z=(-3.03+end)/2;
      box(wood,s*1.829,y-.142,z,.092,.281,end+3.03);
      box(blue,s*1.827,y-.238,z,.121,.086,end+3.03);
    }
    box(walnut,0,y-.14,-3.069,3.67,.28,.098);
    box(wood,level===2?-.9:0,y-.13,start+.043,level===2?1.8:3.6,.26,.096);
    if(level===2){
      box(wood,.039,y-.13,0,.084,.26,2*start);
      box(wood,.89,y-.13,-start+.042,1.8,.26,.096);
    }
  }
  deck(0,5.18);deck(1,5.71);deck(2,4.786);
  // Newels at turns are shared by adjoining rail segments.
  const caps=new Set();
  function newel(x,y,z){
    const key=[x,y,z].map(v=>v.toFixed(2)).join(',');
    if(caps.has(key))return;
    caps.add(key);
    box(walnut,x,y+.617,z,.133,1.34,.133);
    for(const [h,w,c,d] of [[.084,.172,wood,.155],[.168,.18,brass,.029],[1.169,.165,red,.1],[1.237,.183,gold,.029]]){
      box(c,x,y+h,z,w,d,w);
    }
    put(post,jade,x,y+1.289,z,.089,.074,.089);
    put(bud,gold,x,y+1.354,z,.074,.081,.074);
  }
  // Rails are drawn in horizontal runs or along one flight, with vertical
  // balusters even where the staircase has a pitch of more than 45 degrees.
  function rail(x,y,z,X,Y,Z,count){
    const dx=X-x,dz=Z-z,dy=Y-y,len=hypot(dx,dz);
    const turn=ry(Math.atan2(dx,dz)),q=turn.clone().multiply(rx(-Math.atan2(dy,len)));
    newel(x,y,z);newel(X,Y,Z);
    for(const [h,c,w,d] of [[.205,wood,.086,.097],[.947,red,.082,.076],[1.08,walnut,.126,.116],[1.128,brass,.131,.018]]){
      box(c,(x+X)/2,(y+Y)/2+h,(z+Z)/2,w,d,hypot(len,dy),q);
    }
    for(let j=1;j<count;j++){
      const u=j/count,a=x+dx*u,b=y+dy*u,f=z+dz*u;
      box(red,a,b+.573,f,.064,.776,.062,turn);
      if(j%2){
        box(jade,a,b+.59,f,.089,.18,.18,turn.clone().multiply(rx(PI/4)));
        box(gold,a,b+.59,f,.098,.103,.103,turn.clone().multiply(rx(PI/4)));
      }
    }
  }
  function surround(y,x,north,end){
    rail(-x,y,north,x,y,north,12);
    for(const s of [-1,1])rail(x*s,y,north,x*s,y,end,Math.round((end-north)/.316));
  }
  surround(floors[1],1.847,-3.076,start);
  rail(-1.847,floors[2],-3.076,1.847,floors[2],-3.076,12);
  rail(-1.847,floors[2],-3.076,-1.847,floors[2],start,14);
  rail(1.847,floors[2],-3.076,1.847,floors[2],-start,5);
  rail(1.847,floors[2],-start,0,floors[2],-start,6);
  rail(0,floors[2],-start,0,floors[2],start,10);
  function stairs(lo,hi){
    const mid=(lo+hi)/2,dz=2*start/14,dh=(hi-lo)/28;
    planks.panel(mid,back,-start,-half,half,-half,half);
    box(walnut,0,mid-.146,(back-start)/2,half*2,.276,-start-back);
    box(red,0,mid-.121,back,half*2,.184,.044);
    surround(mid,half,back,-start);
    for(const s of [1,-1]){
      const x=s*.93,y=s>0?lo:mid;
      for(let j=0;j<14;j++){
        const h=y+(j+1)*dh,z=s*(start-(j+.5)*dz);
        // Walnut tread, darker red riser and double brass nosing.
        box(j%2?0x8a492b:0x995732,x,h-.043,z,1.72,.086,dz+.002);
        const front=z+s*(dz/2-.016);
        box(wood,x,h-.091-dh/2,front,1.716,dh+.031,.047);
        box(brass,x,h-.024,front+s*.016,1.717,.027,.034);
        box(light,x,h+.001,front-s*.014,1.617,.006,.015);
        box(jade,x,h-.167,front+s*.023,.121,.121,.019,rz(PI/4));
        box(gold,x,h-.167,front+s*.028,.068,.068,.021,rz(PI/4));
      }
      // Diagonal closed soffits avoid gaps under the treads.
      const slope=s*Math.atan2(14*dh,2*start),length=hypot(14*dh,2*start);
      box(walnut,x,y+7*dh-.172,0,1.705,.174,length,rx(slope));
      for(const t of [0,half*s]){
        box(wood,t,y+7*dh-.054,0,.124,.391,length,rx(slope));
        rail(t,y,s*start,t,y+14*dh,-s*start,10);
      }
    }
  }
  stairs(floors[0],floors[1]);stairs(floors[1],floors[2]);
  // A timber support frame and a lattice at the blind foot of the west run.
  for(const x of [-1.716,1.716])for(const z of [-2.93,-1.647]){
    put(post,red,x,2.94,z,.108,3.31,.108);
    put(post,brass,x,1.56,z,.127,.079,.127);
  }
  box(ink,-.922,2.812,1.393,1.699,3.047,.145);
  box(blue,-.922,2.912,1.471,1.471,2.458,.061);
  for(const s of [-1,1]){
    box(red,-.922+.781*s,2.812,1.484,.111,3.016,.11);
    box(gold,-.922+.7*s,2.91,1.512,.023,2.405,.047);
  }
  for(const h of [1.647,2.89,4.157])box(wood,-.922,h,1.51,1.584,.126,.106);
  for(const h of [2.26,3.50]){
    box(jade,-.922,h,1.508,.742,.742,.04,rz(PI/4));
    box(gold,-.922,h,1.521,.652,.652,.041,rz(PI/4));
    box(blue,-.922,h,1.533,.592,.592,.041,rz(PI/4));
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      box(brass,-.922+.163*sin(a),h+.163*cos(a),1.555,.088,.203,.019,rz(-a));
    }
  }
  planks.finish();ceiling.finish();
  mesh('朱漆折梯 · 铜嵌踏步与攒栏',new T.MeshPhongMaterial({
    vertexColors:true,emissive:0x1d0c05,shininess:21,specular:0x382722
  }),verts,faces,normals,null,colors);
  for(const g of [unit,post,bud])g.dispose();
}
