// A low, open landing. The rear (positive z) edge meets the garden path.
function buildAxisPier(T,root){
  const {sin,cos,PI}=Math,TAU=PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
  const stone=0xddd9c6,light=0xf6edda,grey=0xb1b4aa,slate=0x788480;
  const wood=0x633022,copper=0xb4773e,red=0x9b452c;
  const box=new T.BoxGeometry(),post=new T.CylinderGeometry(1,1,1,8);
  const sphere=new T.SphereGeometry(1,9,6),pipe=new T.CylinderGeometry(1,1,1,6);
  const color=new T.Color(),p=V(),n=V(),up=V(0,1,0);
  const rot=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a),identity=new T.Quaternion();
  let seed=46687;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const randRange=(a,b)=>a+(b-a)*rand();
  function batch(){
    const pos=[],norm=[],rgb=[],ids=[];
    function put(g,c,x,y,z,w,h,d,q=identity){
      const {position,normal}=g.attributes,start=pos.length/3;
      color.set(c);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
        n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
        pos.push(x+p.x,y+p.y,z+p.z);norm.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b);
      }
      for(const i of g.index.array)ids.push(start+i);
    }
    function rod(a,b,r,c){
      const t=b.clone().sub(a),o=a.clone().lerp(b,.5);
      put(pipe,c,o.x,o.y,o.z,r,t.length(),r,new T.Quaternion().setFromUnitVectors(up,t.normalize()));
    }
    function mesh(name){
      const g=new T.BufferGeometry();
      for(const [k,arr] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(arr,3));
      g.setIndex(ids);g.computeBoundingSphere();
      const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:12,specular:0x292114}));
      m.name=name;m.receiveShadow=true;root.add(m);return m;
    }
    return {put,rod,mesh};
  }
  const dock=batch(),leaves=batch(),buds=batch();
  const block=(...args)=>dock.put(box,...args);
  const oct=(c,x,y,z,r,h)=>dock.put(post,c,x,y,z,r,h,r,rot(up,PI/8));
  // Setts in running bond with pale granite edge blocks and a continuous apron.
  block(slate,0,-.156,-2.5,6.41,.764,6.82);
  block(grey,0,.171,-2.5,6.588,.089,6.924);
  block(0x454f50,0,.263,-2.5,6.537,.128,6.92);
  const tiles=[0x727f80,0x788889,0x67797b,0x849192,0x657779,0x7a8886];
  for(let i=0;i<24;i++){
    const z=-5.556+(i+.5)*.273;
    for(let j=0;j<12;j++){
      const x=-2.904+(j-(i%2)*.5)*.528,l=Math.max(x,-2.904),r=Math.min(2.904,x+.528);
      if(r>l)block(tiles[Math.floor(rand()*6)],(l+r)/2,.343,z,r-l-.008,.034,.265);
    }
  }
  for(const side of [-1,1]){
    for(let j=0;j<8;j++)block(j%2?stone:0xd4d5c6,side*3.13,.289,.59-j*.82,.44,.142,.812);
    block(light,side*2.88,.361,-2.28,.021,.005,6.55);
  }
  for(let i=0;i<9;i++)block(i%2?stone:0xd4d5c6,(i-4)*.744,.289,-5.78,.738,.142,.44);
  block(light,0,.361,-5.518,5.77,.005,.021);
  function column(x,z,top){
    for(const [h,r,H,c] of [[.414,.21,.112,grey],[.494,.181,.051,light],
      [(top+.434)/2,.128,top-.601,stone],[top-.085,.153,.034,grey],
      [top-.045,.174,.048,light],[top-.007,.132,.024,stone]])oct(c,x,h,z,r,H);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      dock.put(sphere,stone,x+.067*sin(a),top+.043,z+.067*cos(a),.043,.083,.039,
        rot(up,a).multiply(rot(V(1,0,0),.49)));
    }
    dock.put(sphere,light,x,top+.099,z,.079,.131,.079);
  }
  const poles=[-5.789,-3.58,-1.396,.791];
  for(const s of [-1,1]){
    for(const z of poles)column(s*3.13,z,1.461);
    for(let j=0;j<3;j++){
      const z=(poles[j]+poles[j+1])*.5,d=poles[j+1]-poles[j]-.195;
      // The seat planks and bent ribs sweep back toward the water.
      for(let k=0;k<4;k++)block(k%2?red:wood,s*(2.648+k*.133),.808,z,.126,.081,d);
      block(wood,s*2.645,.722,z,.121,.098,d);
      block(copper,s*2.582,.752,z,.009,.012,d);
      block(wood,s*3.194,1.399,z,.136,.107,d);
      block(red,s*3.194,1.463,z,.148,.031,d);
      block(copper,s*3.121,1.418,z,.012,.015,d);
      block(wood,s*3.043,.712,z,.095,.119,d);
      for(const t of [-1,1]){
        const a=z+t*.704;
        block(wood,s*2.828,.523,a,.128,.325,.109);
        block(0x46241d,s*2.828,.402,a,.162,.084,.152);
        block(0xd8a454,s*2.828,.449,a,.139,.016,.129);
        dock.rod(V(s*2.828,.472,a),V(s*2.64,.708,a),.047,red);
        dock.rod(V(s*2.828,.472,a),V(s*3.046,.708,a),.047,red);
      }
      for(let i=-5;i<=5;i++){
        const a=z+i*.171;
        const profile=[[3.025,.817],[3.146,.929],[3.194,1.118],[3.165,1.237],[3.194,1.408]];
        for(let k=1;k<profile.length;k++){
          const [x,y]=profile[k-1],[X,Y]=profile[k];
          dock.rod(V(s*x,y,a),V(s*X,Y,a),.028,wood);
        }
        oct(i%2?red:copper,s*3.194,1.118,a,.036,.049);
      }
    }
  }
  // Low front balustrade with pierced paired diamonds.
  for(let j=-1;j<=1;j++)column(j*1.556,-5.789,.821);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.561;
    block(stone,x,.728,-5.789,1.421,.107,.185);
    block(light,x,.79,-5.789,1.425,.023,.17);
    block(grey,x,.421,-5.789,1.421,.119,.16);
    for(const t of [-1,1]){
      block(stone,x+.482*t,.573,-5.789,.073,.251,.122);
      for(const s of [-1,1])for(const f of [-1,1]){
        dock.rod(V(x+.162*t,.579+.115*s,-5.789),V(x+.162*t+.151*f,.579,-5.789),.027,stone);
      }
    }
  }
  dock.mesh('后湖水埠 · 青砖、莲瓣望柱与美人靠');
  // Cupped lotus leaves, each with a slit and veins drawn along the surface.
  const centers=[];
  for(const [x,z,count] of [[-4.85,-4.26,13],[-6.94,-6.28,12],[-5.14,-8.11,10],
    [5.07,-3.897,10],[6.43,-5.38,11],[5.87,-7.76,14]]){
    for(let i=0;i<count;i++){
      const a=i*2.399,d=Math.sqrt(i/count)*1.047;
      const base=V(x+d*cos(a),-.185,z+d*sin(a));
      const y=randRange(.056,.319),b=rand()*TAU,r=randRange(.178,.366);
      const o=V(base.x,y,base.z);
      leaves.rod(base,o,.011,0x608141);
      const c=[0x609547,0x568141,0x688f46,0x498258][i%4];
      const disk=new T.CircleGeometry(1,14,0,TAU-.19);
      const v=disk.attributes.position;
      for(let h=1;h<v.count;h++)v.setZ(h,.166+.067*sin(h*1.67+b));
      disk.computeVertexNormals();
      const q=rot(up,b).multiply(rot(V(1,0,0),-PI/2+randRange(-.231,.236)));
      leaves.put(disk,c,o.x,y,o.z,r,r,r,q);
      for(let j=1;j<15;j+=2){
        const tip=V().fromBufferAttribute(v,j).multiplyScalar(r*.94).applyQuaternion(q).add(o);
        leaves.rod(o,tip,.003,0x92af61);
      }
      if(i%4!==0)continue;
      const h=randRange(.497,.932),k=randRange(.64,1.072);
      const f=V(base.x+.2,h,base.z-.152);
      buds.rod(base,f,.013,0x84a656);
      for(let j=0;j<15;j++){
        const u=j*2.399,l=j<9?.088:.052;
        const q=rot(up,u).multiply(rot(V(1,0,0),i===4?.301:j<9?.976:.61));
        buds.put(sphere,j<9?0xf197ac:0xffdfda,f.x+k*l*sin(u),f.y+k*(j<9?.058:.111),f.z+k*l*cos(u),
          k*.057,k*.143,k*.03,q);
      }
      buds.put(sphere,0xf0c856,f.x,h+.13*k,f.z,.057*k,.042*k,.057*k);
      centers.push(base);
    }
  }
  const pad=leaves.mesh('风荷 · 田田'),petals=buds.mesh('风荷 · 花茎');
  pad.material.side=T.DoubleSide;
  const ripples=new T.InstancedMesh(new T.TorusGeometry(1,.012,4,36),
    new T.MeshBasicMaterial({color:0xc4e3d6,transparent:true,opacity:.49,depthWrite:false}),centers.length);
  ripples.instanceMatrix.setUsage(T.DynamicDrawUsage);ripples.frustumCulled=false;root.add(ripples);
  const transform=new T.Matrix4(),flat=rot(V(1,0,0),-PI/2),size=V(),center=V();
  let last=-1;
  function update(t,season){
    if(last!==season){
      last=season;
      pad.visible=season!==3;petals.visible=season===1||season===0;
      pad.material.color.setHex([0xc6eebe,0xffffff,0xffbf65,0xcfdde2][season]||0xffffff);
      petals.material.color.setHex(season===0?0xffe7ea:0xffffff);
    }
    pad.position.y=.017*sin(1.89*t);
    petals.position.x=.046*sin(t*1.57);petals.position.z=.022*cos(t*1.3);
    for(let i=0;i<centers.length;i++){
      const v=centers[i],r=.16+((i*.72+t*.29)%1)*.69;
      center.set(v.x,.043+.008*sin(t+i),v.z);
      ripples.setMatrixAt(i,transform.compose(center,flat,size.set(r,r*.712,r)));
    }
    ripples.instanceMatrix.needsUpdate=true;
  }
  update(0,0);return {update};
}
