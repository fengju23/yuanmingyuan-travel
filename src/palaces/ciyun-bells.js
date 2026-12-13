// Bronze chimes, chased bosses, pendants and the east wall's changing album leaf.
function buildCiyunBells(T,group,points,floors){
  const {PI,sin,cos}=Math,bronze=0xb47937,patina=0x386052,gold=0xffcf77;
  const V=(...a)=>new T.Vector3(...a),p=V(),n=V(),rgb=new T.Color();
  const unit=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,16);
  const bead=new T.SphereGeometry(1,9,6);
  const hoop=new T.TorusGeometry(.15,.035,6,18);
  const shape=new T.LatheGeometry([
    [.323,-1.01],[.412,-1.05],[.493,-1.01],[.493,-.966],[.452,-.935],
    [.412,-.845],[.366,-.63],[.341,-.367],[.329,-.277],[.276,-.205],
    [.136,-.148],[.108,-.086],[0,-.086]
  ].map(([r,h])=>new T.Vector2(r,h)),32);
  const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:38,
    specular:0xaa8763,emissive:0x110a03});
  let pos=[],nor=[],col=[],indices=[];
  function add(g,c,x,y,z,sx=1,sy=1,sz=1,angle=0,tilt=0){
    const q=new T.Quaternion().setFromEuler(new T.Euler(0,angle,tilt,'YXZ'));
    const at=pos.length/3;
    rgb.setHex(c);
    for(let i=0;i<g.attributes.position.count;i++){
      p.fromBufferAttribute(g.attributes.position,i);
      p.set(p.x*sx,p.y*sy,p.z*sz).applyQuaternion(q);
      n.fromBufferAttribute(g.attributes.normal,i);
      n.set(n.x/sx,n.y/sy,n.z/sz).normalize().applyQuaternion(q);
      pos.push(p.x+x,p.y+y,p.z+z);nor.push(n.x,n.y,n.z);col.push(rgb.r,rgb.g,rgb.b);
    }
    for(const j of g.index.array)indices.push(at+j);
  }
  function finish(name){
    const g=new T.BufferGeometry();
    for(const [a,data] of [['position',pos],['normal',nor],['color',col]])
      g.setAttribute(a,new T.Float32BufferAttribute(data,3));
    g.setIndex(indices);pos=[];col=[];nor=[];indices=[];
    const m=new T.Mesh(g,metal);m.name=name;group.add(m);return m;
  }
  const times=[-44,-44,-44],objects=[];
  for(const [i,[x,z]] of points.entries()){
    const c=[0x315c53,0x387782,0xa63d2c][i];
    add(hoop,bronze,0,0,0);add(hoop,gold,0,.009,0,.77,.77,.77,PI/2);
    add(shape,[0x946134,0xce9857,0xf1be68][i],0,0,0);
    for(const [y,r,h,b] of [[-.16,.181,.047,bronze],[-.31,.348,.038,gold],[-.39,.349,.022,gold],
      [-.662,.39,.021,patina],[-.71,.395,.039,gold],[-.835,.424,.1,c],[-.90,.446,.021,gold],
      [-.985,.501,.04,gold]])add(cyl,b,0,y,0,r,h,r);
    for(let j=0;j<16;j++){
      const a=PI*j/8;
      add(bead,gold,.353*sin(a),-.516,.353*cos(a),.041,.041,.041);
      add(unit,gold,.425*sin(a),-.831,.425*cos(a),.062,.062,.017,a,PI/4);
      if(!(j%2))add(unit,c,.355*sin(a),-.512,.355*cos(a),.152,.152,.009,a,PI/4);
    }
    const k=[1.06,.95,.86][i];
    add(cyl,0x62291e,0,-1.21,0,.017,.52,.017);
    add(bead,gold,0,-1.128,0,.107,.116,.107);
    add(bead,c,0,-1.409,0,.072,.107,.072);
    add(cyl,gold,0,-1.522,0,.054,.061,.054);
    for(let j=-3;j<=3;j++)add(cyl,j%2?0xb72a13:0xf36436,j*.019,-1.74,0,.014,.42,.02,0,j*.034);
    const bell=finish(['松风','水纹','云影'][i]);bell.scale.setScalar(k);
    bell.position.set(x,floors[i]+1.96+.66*k,z);objects.push(bell);
  }
  for(const [i,[x,z]] of points.entries()){
    const y=objects[i].position.y,beam=floors[i]+3.31;
    add(cyl,0x882f20,x,(y+beam)/2+.06,z,.039,beam-y-.06,.039);
    add(cyl,gold,x,y+.21,z,.061,.12,.061);
    add(unit,0x562719,x,beam,z,.19,.19,3.89);
    add(unit,bronze,x,beam-.073,z,.201,.026,3.84);
    for(const s of [-1,1]){
      add(unit,0x762e23,x,beam+.15,z+s*1.72,.21,.4,.235);
      add(unit,gold,x,beam-.04,z+s*1.72,.24,.095,.27);
      const dx=(i===1?1:-1)*[.86,.73,.71][i];
      add(unit,patina,x+dx/2,beam+.14,z+s*1.72,Math.abs(dx)+.2,.15,.19);
    }
  }
  // Latticed silk and stepped panels on the blind bays of the lower room.
  // Keep the existing outside walls, doors and their apertures intact.
  for(const j of [-3,-2,-1,1,3]){
    const a=j*PI/4,w=j===-2?1.72:1.56;
    const piece=(c,x,y,r,dx,dy,dz,t=0)=>add(unit,c,x*cos(a)+r*sin(a),y,-x*sin(a)+r*cos(a),dx,dy,dz,a,t);
    piece(0x632418,0,3.42,5.025,w*2+.12,3.96,.09);
    piece(j===-2?0x244641:0xf1c985,0,3.69,4.96,w*2,2.59,.06);
    for(const side of [-1,1]){
      piece(bronze,w*side,3.41,4.91,.064,3.98,.086);
      piece(0x844126,w*side*.5,1.94,4.92,w-.18,.72,.083);
      piece(gold,w*side*.5,1.94,4.858,.21,.21,.036,PI/4);
    }
    for(const h of [2.53,4.86])piece(0x4c2119,0,h,4.89,w*2,.045,.048);
    for(const [h,c] of [[1.52,bronze],[2.345,patina],[2.39,gold],[4.98,gold],[5.14,patina],[5.32,bronze]])
      piece(c,0,h,4.902,w*2,h===5.14?.222:.072,.06);
    if(j!==-2){
      for(let m=-3;m<=3;m++)piece(0x642518,m*w*.25,3.69,4.898,.036,2.58,.087);
      for(let m=-2;m<=2;m++)piece(0x642518,0,3.69+m*.391,4.898,w*2,.036,.087);
      for(const s of [-1,1])for(const h of [2.91,4.47])
        piece(0x6c301c,s*w*.74,h,4.866,.552,.039,.054,s*PI/4);
    }else{
      for(let m=0;m<12;m++){
        const b=m*PI/6;
        piece(bronze,.987*sin(b),3.69+.987*cos(b),4.91,.552,.023,.034,-b);
        piece(gold,1.03*sin(b),3.69+1.03*cos(b),4.91,.579,.033,.034,-b);
      }
    }
  }
  const height=floors[0]+2.04;
  add(unit,0x633824,5.01,height,0,.13,2.489,3.64);
  add(unit,0xfac27a,4.935,height,0,.024,2.357,3.51);
  finish('挂架与画框');
  for(const g of [unit,bead,cyl,shape,hoop])g.dispose();

  const image=new Image(),sheet=document.createElement('canvas');
  sheet.width=1620;sheet.height=1080;
  const m=sheet.getContext('2d'),tex=new T.CanvasTexture(sheet);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const mat=new T.MeshBasicMaterial({map:tex});
  const painting=new T.Mesh(new T.PlaneGeometry(3.44,2.293),mat);
  painting.position.set(4.914,height,0);painting.rotation.y=-PI/2;
  painting.name='慈云听铃 · 集音图';group.add(painting);
  let painted=-1;
  function draw(mask,season=-1){
    m.fillStyle='#f8edcf';m.fillRect(0,0,1620,1080);
    if(image.naturalWidth)m.drawImage(image,32,32,1556,944);
    m.strokeStyle='#876438';m.lineWidth=3;m.strokeRect(20,20,1580,1040);
    m.font='48px brush, KaiTi, serif';m.textAlign='left';m.fillStyle='#243e39';
    m.fillText('慈 云 听 铃',57,1037);
    m.font='34px brush, KaiTi, serif';
    m.fillText('圆明游记　·　'+(season<0?'后 湖 北 岸':['春　花信','夏　荷风','秋　桂影','冬　松雪'][season]),397,1033);
    for(const [i,name] of ['松风','水纹','云影'].entries()){
      const x=1140+i*150,heard=mask&(1<<i);
      m.fillStyle=heard?'#9f3022':'#b8ac93';m.fillRect(x-56,989,112,57);
      m.fillStyle='#fff3d7';m.textAlign='center';m.fillText(name,x,1030);
    }
    painted=mask;tex.needsUpdate=true;
  }
  image.onload=()=>{painted=-1};
  image.src='assets/images/ciyun.jpg';
  function keepsake(season){
    if(!image.naturalWidth)return;
    draw(7,season);
    const link=document.createElement('a');link.download='慈云听铃·'+['春','夏','秋','冬'][season]+'.png';
    link.href=sheet.toDataURL('image/png');link.click();painted=-1;
  }
  function update(time,mask,night){
    if(painted!==mask)draw(mask);
    mat.color.setScalar(.96-night*.38);
    for(const [i,o] of objects.entries()){
      const t=time-times[i],sway=.016*sin(time*2.3+i*2)+.235*sin(t*8.3)*Math.exp(-t*1.12);
      o.rotation.z=sway;o.rotation.x=.37*sway;
    }
  }
  return {update,swing(i,time){times[i]=time},keepsake};
}
