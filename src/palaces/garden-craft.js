// Merge static painted timber and stone into one indexed mesh per shared material.
function gardenCraft(T){
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const up=V(0,1,0),axis=V(0,0,1),v=V(),normal=V(),color=new T.Color();
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,8);
  const ball=new T.SphereGeometry(1,10,7),rock=new T.DodecahedronGeometry(1,0);
  const wood=0x603123,red=0x953d28,dark=0x431f1c,gold=0xd7a754,green=0x285f55;
  const stone=0xbbb39f,grey=0x867f73,pale=0xe2d8bd;
  const material=new T.MeshLambertMaterial({vertexColors:true});
  const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xffb750});
  function batch(){
    const pos=[],norm=[],rgb=[],idx=[];
    function add(shape,c,x,y,z,w,h,d,q){
      const base=pos.length/3,{position:p,normal:n}=shape.attributes;
      color.setHex(c);
      for(let j=0;j<p.count;j++){
        v.fromBufferAttribute(p,j);v.set(v.x*w,v.y*h,v.z*d);
        normal.fromBufferAttribute(n,j);normal.set(normal.x/w,normal.y/h,normal.z/d).normalize();
        if(q){v.applyQuaternion(q);normal.applyQuaternion(q)}
        pos.push(x+v.x,y+v.y,z+v.z);norm.push(normal.x,normal.y,normal.z);
        rgb.push(color.r,color.g,color.b);
      }
      if(shape.index){for(const k of shape.index.array)idx.push(base+k)}
      else for(let i=0;i<p.count;i++)idx.push(base+i);
    }
    function rod(c,a,b,r){
      const dir=b.clone().sub(a),len=dir.length(),mid=a.clone().lerp(b,.5);
      add(tube,c,mid.x,mid.y,mid.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
    }
    function finish(group,mat=material){
      const g=new T.BufferGeometry();
      for(const [key,data] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      g.setIndex(idx);g.computeBoundingSphere();
      const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;group.add(mesh);return mesh;
    }
    return {add,box:(...a)=>add(cube,...a),rod,finish};
  }
  return {V,up,axis,cube,tube,ball,rock,wood,red,dark,gold,green,stone,grey,pale,material,glow,batch};
}

// Match the shared five-bay and three-bay shells, desks and porches.
function gardenHallFloor(x,z,h){
  const {c,s,d,w,small,floor}=h;
  const {abs}=Math;
  const a=(x-h.x)*c-(z-h.z)*s,b=(x-h.x)*s+(z-h.z)*c;
  const u=abs(a)/w,v=b/d,t=abs(v);
  if(small){
    if(t<2.11&&u<4.78)return abs(u-3.34)<1.18&&abs(b+.38*w)<.44?4:floor;
    if(t<2.51&&u<5.18)return u<1.33&&v>0?floor:4;
    if(t<3.76&&u<6.55)return abs(u-1.92)<.23&&abs(t-3.215)<.23?4:floor;
    if(v>=3.76&&v<4.8&&u<1.9)return (h.base??.0475)+h.h*(v<4.096?.441:v<4.436?.294:.147);
  }else{
    if(u<1.125&&t<4.33)return floor;
    if(t<2.531&&u<8.09)return abs(u-4.75)<1.62&&abs(b)<.72*w?4:floor;
    if(t<3.13&&u<8.63)return 4;
    if(t<4.71&&u<10.29){
      if(abs(t-4.17)<.22&&[1.92,5.53,8.35,10.07].some(p=>abs(u-p)<.21))return 4;
      if(abs(u-10.07)<.22&&(t<.22||abs(t-2.87)<.22))return 4;
      return floor;
    }
    if(u<2&&t<6.1)return (h.base??.0475)+h.h*(t<5.04?.68:t<5.38?.51:t<5.72?.34:.17);
  }
  return null;
}

// Shared painted timber, lanterns, rail sections and paving on the two adjacent courts.
function gardenJoinery(T,craft,structure,light,detail){
  const {sin,cos,PI}=Math,{tube,ball,stone,wood,dark,gold,axis,V,green,red}=craft;
  const {box,rod,add}=structure,ink=0x233e42,jade=0x458e83;
  function post(x,z,base,cap,r=.123){
    const a=base+.195;
    add(tube,stone,x,a-.091,z,r*1.56,.187,r*1.56);
    add(tube,red,x,(a+cap)/2,z,r,cap-a,r);
    for(const [y,c] of [[a,dark],[a+.07,gold],[cap-.368,gold],[cap-.24,ink]])
      add(tube,c,x,y,z,r*1.09,.048,r*1.09);
    for(let j=0;j<3;j++){
      box(j%2?jade:green,x,cap-.29+.107*j,z,r*(3.2+1.88*j),.105,r*(3+2*j));
      box(gold,x,cap-.237+.107*j,z,r*(3.25+1.88*j),.016,r*(3.05+2*j));
    }
  }
  function lantern(x,y,z){
    add(tube,dark,x,y-.223,z,.019,.473,.019);
    light.add(ball,0xffbd73,x,y-.644,z,.204,.276,.204);
    for(let j=0;j<10;j++){
      const a=j*.2*PI;
      for(const s of [-1,1])rod(red,V(x+.209*sin(a),y-.644,z+.209*cos(a)),V(x+.124*sin(a),y-.644+s*.229,z+.124*cos(a)),.008);
    }
    for(const h of [.409,.891])add(tube,gold,x,y-h,z,.127,.061,.127);
    add(tube,red,x,y-1.056,z,.026,.27,.026);
  }
  function fence(x,z,u,v,y,n){
    const dx=(u-x)/n,dz=(v-z)/n;
    for(let j=0;j<=n;j++){
      const a=x+j*dx,b=z+j*dz;
      box(red,a,y+.498,b,.119,.939,.119);box(gold,a,y+.954,b,.148,.048,.148);
      add(ball,wood,a,y+1.045,b,.083,.095,.083);
      if(j===n)continue;
      for(const [h,c,r] of [[.185,wood,.046],[.666,green,.032],[.898,red,.063]])
        rod(c,V(a,y+h,b),V(a+dx,y+h,b+dz),r);
      for(const t of [.25,.5,.75])box(wood,a+dx*t,y+.419,b+dz*t,.052,.487,.052);
      detail.box(gold,a+dx*.5,y+.763,b+dz*.5,.111,.111,.111,new T.Quaternion().setFromAxisAngle(axis,PI/4));
    }
  }
  function path(x,z,w,d,n,h){
    const shades=[0xb8ad98,0xb3ab9a,0xc6bba5,0xc2b79f,0xbab5a6];
    for(let j=0;j<n;j++){
      const y=h-.068;
      if(d>w)box(shades[j%5],x,y,z-d/2+(j+.5)*d/n,w,.136,d/n-.012);
      else box(shades[j%5],x-w/2+(j+.5)*w/n,y,z,w/n-.012,.136,d);
    }
  }
  return {post,lantern,fence,path};
}
