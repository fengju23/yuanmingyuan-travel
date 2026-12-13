// 慈云普护南岸 · 依现有湖岸创作。坐标原点为塔心，南为 +z。
function buildCiyunShore(T,root){
  const {PI,cos,sin,hypot,abs,atan2}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
  const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1);
  const rot=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a),yaw=a=>rot(Y,a);
  const box=new T.BoxGeometry(),post=new T.CylinderGeometry(1,1,1,8);
  const pipe=new T.CylinderGeometry(1,1,1,5,1,true),bud=new T.SphereGeometry(1,6,4);
  const small=new T.SphereGeometry(1,4,2),wedge=new T.BoxGeometry();
  const cloud=new T.IcosahedronGeometry(1,0),cap=new T.CylinderGeometry(.36,1,1,8);
  const ash=0x858e86,stone=0xded9c5,white=0xf5eed8,ink=0x405655;
  const red=0x93412d,brown=0x592e25,gold=0xd4a060,jade=0x508178;
  const blocks=[],p=V(),n=V(),color=new T.Color(),identity=new T.Quaternion();
  let seed=48247;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // 固定构件按材质合批，季相仅换色或切换可见性。
  function batch(){
    const pos=[],normal=[],rgb=[],index=[];
    function put(g,c,x,y,z,w,h,d,q=identity){
      const a=g.attributes,start=pos.length/3;
      color.setHex(c);
      for(let i=0;i<a.position.count;i++){
        p.fromBufferAttribute(a.position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
        n.fromBufferAttribute(a.normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
        pos.push(x+p.x,y+p.y,z+p.z);normal.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b);
        if(!g.index)index.push(start+i);
      }
      if(g.index)for(const i of g.index.array)index.push(start+i);
    }
    function beam(a,b,r,c,g=pipe){
      const v=b.clone().sub(a),m=a.clone().lerp(b,.5);
      put(g,c,m.x,m.y,m.z,r,v.length(),r,new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
    }
    function mesh(name){
      const g=new T.BufferGeometry();
      for(const [k,v] of [['position',pos],['normal',normal],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
      g.setIndex(index);g.computeBoundingSphere();
      const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:9,specular:0x251d18}));
      m.name=name;m.receiveShadow=true;root.add(m);return m;
    }
    return {put,beam,mesh};
  }
  const path=batch(),hall=batch(),bank=batch(),flora=batch(),lights=batch(),pads=batch(),lotus=batch();
  const slab=(...a)=>path.put(box,...a);
  const oct=(c,x,y,z,r,h,g=post)=>path.put(g,c,x,y,z,r,h,r,yaw(PI/8));
  function lantern(x,z,y){
    blocks.push([x,z,.44]);
    oct(ash,x,y+.076,z,.39,.152);oct(stone,x,y+.2,z,.34,.11,cap);
    oct(white,x,y+.406,z,.147,.334);oct(ash,x,y+.59,z,.24,.09);
    oct(stone,x,y+.683,z,.34,.115);oct(brown,x,y+.765,z,.286,.05);
    lights.put(post,0xffdda0,x,y+.97,z,.211,.39,.211,yaw(PI/8));
    for(let j=0;j<8;j++)oct(ink,x+.225*cos(j*PI/4),y+.972,z+.225*sin(j*PI/4),.029,.416,pipe);
    oct(ink,x,y+1.194,z,.395,.08);oct(0x627775,x,y+1.32,z,.414,.19,cap);
    oct(gold,x,y+1.43,z,.12,.048);path.put(bud,ink,x,y+1.532,z,.076,.108,.076);
  }

  // 沿原塔座接缝铺石，下半段用三道矮踏步跨过岸坡。
  const start=7.23,landing=29.4,pier=31.2;
  function level(z){return z<landing?.096:z<30?.174:z<30.6?.252:.33}
  slab(ash,0,-.032,(start+landing)/2,2.94,.236,landing-start);
  for(let i=0;i<30;i++){
    const d=(landing-start)/30,z=start+(i+.5)*d;
    slab(i%3===1?0xc4c3b4:0xcfccbc,0,.084,z,2.446,.024,d-.013);
    for(const s of [-1,1]){
      slab(stone,s*1.36,.086,z,.208,.026,d-.009);
      slab(ink,s*1.234,.086,z,.022,.024,d);
    }
  }
  for(let i=0;i<3;i++){
    const z=landing+.3+i*.6,h=level(z);
    slab(ash,0,h-.255,z,3.08,.45,.6);slab(white,0,h-.034,z,3.15,.068,.6);
  }
  for(const s of [-1,1]){
    lantern(s*2,14.75,0);lantern(s*2.07,23.93,0);
    lantern(s*2.17,29.55,-.016);
  }

  // 退到轴线西侧的弓形游廊。铺地、梁架、瓦面和碰撞共用圆心与半径。
  const cx=.66,cz=19.4,R=8.38,end=1.25,roof=.78;
  const arc=(a,r,y)=>V(cx-r*cos(a),y,cz+r*sin(a));
  function along(c,a,r,y,w,h,d,q=identity){
    const v=arc(a,r,y);hall.put(box,c,v.x,y,v.z,w,h,d,yaw(a).multiply(q));
  }
  // 相邻扇段共用端点，避免弧内侧的地砖重叠闪烁。
  function curved(c,a,r,y,w,h,da,slope=identity,upturn=false){
    const v=arc(a,r,y),b=box.attributes,g=wedge.attributes;
    for(let i=0;i<b.position.count;i++){
      p.fromBufferAttribute(b.position,i);
      const d=p.z*da;
      p.set(p.x*w,p.y*h,0).applyQuaternion(slope);
      const rr=r-p.x;
      g.position.setXYZ(i,r-rr*cos(d),p.y+(upturn?lift(a+d):0),rr*sin(d));
      n.fromBufferAttribute(b.normal,i).applyQuaternion(slope);
      g.normal.setXYZ(i,n.x,n.y,n.z);
    }
    hall.put(wedge,c,v.x,y,v.z,1,1,1,yaw(a));
  }
  for(const s of [-1,1]){
    const z=arc(end*s,R,0).z;
    slab(ash,-2.11,-.006,z,1.31,.18,2.11);
    slab(0xd6d0b9,-2.11,.086,z,1.31,.022,2.08);
  }
  for(let i=0;i<28;i++){
    const da=2*end/28,a=-end+(i+.5)*da;
    curved(i%2?0xcac9b6:0xbcbfb2,a,R,-.013,2.4,.215,da);
    for(const s of [-1,1])curved(stone,a,R+s*1.106,.097,.17,.035,da);
  }
  // 两侧坐槛，留空借景。正脊随弧线，两端微微起翘。
  const lift=a=>.24*Math.pow(abs(a)/roof,7);
  for(let i=0;i<=6;i++){
    const a=-roof+i*roof/3;
    for(const s of [-1,1]){
      const b=arc(a,R+s*.978,0);
      hall.put(post,stone,b.x,.22,b.z,.172,.25,.172);
      hall.put(post,red,b.x,1.46,b.z,.108,2.35,.108);
      for(const y of [.37,2.31,2.48])hall.put(post,gold,b.x,y,b.z,.12,.045,.12);
      along(jade,a,R+s*.978,2.565,.32,.142,.455);
      along(red,a,R+s*1.054,2.703,.66,.128,.58,rot(Z,-s*.155));
    }
    along(brown,a,R,2.78,2.858,.15,.193);
    along(jade,a,R,2.94,1.96,.19,.17);
    along(red,a,R,3.145,.39,.23,.18);
  }
  for(let j=0;j<24;j++){
    const da=2*roof/24,a=-roof+(j+.5)*da;
    curved(ink,a,R,3.46,.215,.224,da,identity,true);
    curved(0x8ca298,a,R,3.59,.12,.052,da,identity,true);
    for(const s of [-1,1]){
      const r=R+s*.978;
      for(const [c,y,w,h] of [[brown,.299,.14,.23],[red,.46,.354,.088],[red,.85,.101,.077],[jade,2.434,.13,.16],[gold,2.534,.147,.045],[brown,2.613,.167,.1]]){
        curved(c,a,r,y,w,h,da);
      }
      along(red,a,r,.665,.05,.323,.063);
      for(let k=0;k<3;k++){
        const r0=R+s*.56*k,rr=r0+s*.28;
        const rise=[.285,.19,.069][k],y=[3.276,3.0385,2.909][k];
        const slope=rot(Z,-s*atan2(rise,.56)),len=hypot(.56,rise);
        curved(k===2?0x496963:0x395651,a,rr,y,len+.014,.139,da,slope,true);
        for(const f of [-.25,.25]){
          const b=a+da*f;
          curved(0x66857a,b,rr,y+.081,len+.021,.061,.008,slope,true);
        }
      }
      curved(ink,a,R+1.67*s,2.788,.092,.148,da,identity,true);
    }
  }
  for(const s of [-1,1]){
    const a=s*roof;
    for(const side of [-1,1]){
      const b=arc(a,R+side*1.54,0);
      hall.put(post,brown,b.x,2.67,b.z,.025,.54,.025);
      lights.put(bud,0xffbf74,b.x,2.315,b.z,.154,.214,.154);
      hall.put(post,gold,b.x,2.109,b.z,.088,.05,.088);
      hall.put(pipe,red,b.x,1.994,b.z,.035,.19,.035);
    }
  }

  // 水榭前保留旧岸石。低栏中嵌回纹，中心做海棠式石拼花。
  slab(ash,0,-.089,32.1,2.87,.818,1.8);
  for(let i=0;i<4;i++)slab(stone,0,.295,pier+.225+.45*i,2.915,.07,.436);
  slab(ash,0,.136,35.5,6.5,.368,5);
  for(let j=0;j<8;j++){
    for(let i=0;i<6;i++)slab((i+j)%3?0xd6d3c4:0xc9c7b7,(i-2.5)*1.063,.296,33.33+j*.62,1.057,.068,.615);
  }
  for(const s of [-1,1]){
    for(const z of [33.35,35.5,37.65]){
      oct(ash,s*2.9,-1.04,z,.251,2.27);
      oct(stone,s*2.9,-.177,z,.342,.265,cap);
    }
    slab(white,s*3.121,.299,35.5,.289,.139,5.03);
    slab(white,s*2.31,.3,33.056,1.66,.141,.208);
  }
  slab(white,0,.303,37.881,6.35,.144,.244);
  for(const [c,r,h] of [[ash,1.165,.338],[white,1.061,.342],[jade,.982,.346],[stone,.945,.35],[ink,.261,.354]]){
    oct(c,0,h-.011,35.49,r,.022);
  }
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    path.put(bud,i%2?jade:ink,.534*sin(a),.35,35.49+.534*cos(a),.11,.006,.318,yaw(a));
  }
  function rail(x,z,a,count,length){
    const q=yaw(a),d=length/count;
    function railBox(c,u,y,w,h,t){slab(c,x+cos(a)*u,y,z-sin(a)*u,w,h,t,q)}
    railBox(stone,0,.715,length,.08,.129);
    railBox(ash,0,.437,length,.092,.116);
    for(let j=0;j<=count;j++){
      const k=d*j-length/2;
      railBox(stone,k,.608,.144,.565,.144);
      railBox(white,k,.87,.181,.082,.181);
      path.put(bud,stone,x+cos(a)*k,.97,z-sin(a)*k,.074,.095,.074);
      if(j===count)break;
      for(const s of [-1,1]){
        const u=k+d/2+s*d*.177;
        railBox(ash,u,.589,d*.246,.038,.056);
        railBox(ash,u+s*d*.123,.531,.037,.146,.056);
        railBox(ash,u-s*d*.123,.645,.037,.144,.056);
      }
    }
  }
  rail(0,37.882,0,6,6.216);
  for(const s of [-1,1]){
    rail(s*3.108,35.47,PI/2,4,4.824);
    rail(s*2.29,33.059,0,2,1.636);
    rail(s*1.468,32.13,PI/2,2,1.858);
  }

  // 疏枝低石错落于东，与西廊内侧的小花坞隔路相望。
  // Fine, irregular sprays around the broad crown. A cutout shared by all
  // four trees keeps the outer leaves light without animating individual leaves.
  const spray=batch(),twig=new T.PlaneGeometry(1,1);
  const atlas=document.createElement('canvas');atlas.width=atlas.height=256;
  const inkbrush=atlas.getContext('2d');
  let tSeed=86371;
  function next(){tSeed=(Math.imul(tSeed,16807)+1)>>>0;return tSeed/4294967296}
  for(let j=0;j<19;j++){
    const a=j*2.4,len=56+next()*49;
    for(let m=0;m<16;m++){
      const b=a+next()*.64-.32,d=next()*len;
      const u=128+d*sin(b),v=128+d*cos(b);
      inkbrush.fillStyle=['#baa2a1','#d9bdb1','#f9e9d6','#fff7ec','#fffdf5'][Math.min(4,Math.floor(next()*4+d/105))];
      inkbrush.beginPath();
      inkbrush.ellipse(u,v,3+next()*5,5+next()*9,-b+next()*.82,0,2*PI);
      inkbrush.fill();
    }
  }
  function tree(x,z,k){
    const rootPos=V(x,-.055,z),bent=V(x-.19*k,.98*k,z+.16*k);
    blocks.push([x,z,.39*k]);bank.beam(rootPos,bent,.158*k,0x543d2d);
    for(let j=0;j<5;j++){
      const a=j*2.4+z,r=(.45+rand()*.68)*k;
      const end=V(x+r*cos(a),(2.25+j*.287)*k,z+r*sin(a));
      const joint=V(x+.78*r*cos(a),end.y-.681*k,z+.6*r*sin(a));
      bank.beam(bent,joint,.084*k,0x60452e);bank.beam(joint,end,.055*k,0x76553a);
      for(let m=0;m<4;m++){
        const b=a+m*1.67,u=V(end.x+.47*k*cos(b),end.y+rand()*.54*k,end.z+.39*k*sin(b));
        bank.beam(end,u,.021*k,0x704d35);
        flora.put(cloud,[0xead8ca,0xfff1ed,0xfffdf5,0xd6c8b5][m],u.x,u.y,u.z,
          (.284+rand()*.21)*k,(.142+rand()*.101)*k,.346*k,yaw(b).multiply(rot(X,rand()*.41)));
        for(let i=0;i<9;i++){
          const a=b+i*2.4,r=k*(.23+.39*next()),h=.19*sin(i*1.7)+.06;
          const centre=V(u.x+r*sin(a),u.y+h*k,u.z+r*cos(a));
          const size=k*(.96+.62*next());
          spray.put(twig,0xfffdf8,centre.x,centre.y,centre.z,size,size*.83,1,
            yaw(a).multiply(rot(X,-.53+1.52*next())).multiply(rot(Z,next()-.5)));
        }
        for(let i=0;i<4;i++){
          const v=b+i*.78,h=.12+rand()*.112;
          flora.put(small,0xfffafa,u.x+.665*k*cos(v),u.y+h*.54,u.z+.601*k*sin(v),h*k,.13*k,h*k,yaw(v));
        }
      }
    }
  }
  tree(5.16,13.87,1.17);tree(8.33,21.05,1.31);tree(4.91,26.36,.942);tree(-4.64,18.36,.72);
  for(const [x,z,k] of [[3.86,12.98,.87],[5.55,16.06,1.13],[7.52,20.17,.85],[6.84,22.12,1.22],
    [4.41,25.61,.9],[-4.65,17.15,.68],[-4.14,21.08,.795],[-9.75,22.41,.95],[-7.39,27.63,.71],[6.33,29.41,.74]]){
    blocks.push([x,z,.82*k]);
    for(let j=0;j<4;j++){
      const a=j*2.4+z,h=k*(1-j*.184),r=j*.201*k;
      bank.put(cloud,[0x838983,0xb0afa0,0x797e75,0x9fa498][j],x+r*sin(a),.326*h,z+r*cos(a),
        .55*h,.762*h,.408*h,yaw(a).multiply(rot(Z,-.235)));
    }
    for(let i=0;i<28;i++){
      const a=i*2.4,r=(.571+rand()*.52)*k,b=a+rand()*1.3;
      bank.put(small,i%2?0x628545:0x89a65c,x+r*cos(a),.146*k,z+r*sin(a),
        .046*k,(.184+rand()*.28)*k,.032*k,yaw(b).multiply(rot(Z,.27+rand()*.72)));
    }
  }
  // 荷叶留水口，荷花分内外轮。浮动只改整批位置。
  const disk=new T.CircleGeometry(1,12,0,PI*2-.27),v=disk.attributes.position;
  for(let i=1;i<v.count;i++)v.setZ(i,.14+.057*sin(i*2.7));
  disk.computeVertexNormals();
  for(const [x,z,k] of [[-4.97,34.89,12],[-5.71,36.37,10],[4.97,34.15,12],[4.57,36.61,11],[6.51,36.33,8],[-2.22,40.56,11],[2.49,39.98,9],[1.05,41.64,6]]){
    for(let i=0;i<k;i++){
      const t=i*2.4,d=1.04*Math.sqrt(i/k),o=V(x+d*sin(t),.057+rand()*.157,z+d*cos(t));
      const base=V(o.x,-.201,o.z),r=.2+rand()*.178;
      pads.beam(base,o,.011,0x548042);
      pads.put(disk,[0x638f45,0x488353,0x759748][i%3],o.x,o.y,o.z,r,r,r,yaw(t).multiply(rot(X,-PI/2+.285*rand())));
      if(i%5)continue;
      const f=V(o.x+.153,.421+rand()*.324,o.z-.158);
      lotus.beam(base,f,.013,0x619251);
      for(let j=0;j<12;j++){
        const a=j*PI/3+(j<6?0:PI/6),outer=j<6,l=outer?.094:.048;
        lotus.put(bud,outer?0xe787a1:0xffdfdc,f.x+l*sin(a),f.y+(outer?.043:.087),f.z+l*cos(a),
          .061,.128,.028,yaw(a).multiply(rot(X,outer?.973:.468)));
      }
      lotus.put(bud,0xeab13d,f.x,f.y+.147,f.z,.047,.043,.047);
    }
  }
  path.mesh('石汀 · 回纹栏与莲瓣拼花');
  hall.mesh('弓廊 · 朱栏黛瓦');bank.mesh('南岸 · 枝石花坞');
  const flowers=flora.mesh('南岸 · 春棠秋叶'),lamp=lights.mesh('弓廊 · 石灯与檐灯');
  const leaves=pads.mesh('浅汀 · 碧叶'),petals=lotus.mesh('浅汀 · 红莲');
  const veil=spray.mesh('海棠 · 簇叶与花影'),leafTex=new T.CanvasTexture(atlas);
  const uv=new Float32Array(2*veil.geometry.attributes.position.count);
  for(let j=0;j<uv.length;j+=8)uv.set(twig.attributes.uv.array,j);
  veil.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  leafTex.colorSpace=T.SRGBColorSpace;
  veil.material.map=leafTex;veil.material.alphaTest=.42;veil.material.side=T.DoubleSide;
  twig.dispose();
  leaves.material.side=T.DoubleSide;lamp.material.emissive.setHex(0xff9236);
  for(const g of [box,post,pipe,bud,cloud,cap,disk,small,wedge])g.dispose();

  function height(x,z){
    const ax=abs(x);
    if(ax>11.1||z<start||z>38.15)return null;
    if(z>=33){
      if(ax>3.39)return null;
      return ax>2.871||z>37.626||(ax>1.274&&z<33.289)?4:.33;
    }
    if(z>=31.04&&ax<1.656)return ax>1.274?4:.33;
    if(ax<=1.469)return level(z);
    for(const [u,v,r] of blocks)if((x-u)**2+(z-v)**2<r*r)return 4;
    if(x>=0)return null;
    const a=abs(atan2(z-cz,cx-x)),dr=abs(hypot(cx-x,z-cz)-R);
    if(a<roof+.023&&dr>.737&&dr<1.257)return 4;
    if(a<=end&&dr<1.183)return .096;
    if(x>-2.8&&abs(abs(z-cz)-R*sin(end))<=1.057)return .096;
    return null;
  }
  let last=-1;
  function update(t,season,night){
    if(last!==season){
      last=season;
      flowers.material.color.setHex([0xffb5bd,0x759e50,0xe2853f,0xd1dee9][season]);
      veil.material.color.setHex([0xffbac8,0x8cba5b,0xffb13e,0xe1efff][season]);
      leaves.visible=season!==3;petals.visible=season===1||season===0;
      leaves.material.color.setHex(season===2?0xfcbc76:0xffffff);
      petals.material.color.setHex(season===0?0xffefef:0xffffff);
    }
    lamp.material.emissiveIntensity=.06+(night||0)*1.19;
    leaves.position.y=.014*sin(t*1.32);
    petals.position.x=.033*sin(t*1.71);petals.position.z=.018*cos(t*1.34);
  }
  update(0,0,0);
  return {height,update};
}
