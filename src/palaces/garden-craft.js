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
