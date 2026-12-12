// 听雪茶舍。Table surface at .63 m. The kettle and the jets share a single model-space lip.
function makeTeaSet13(T){
  const {sin,cos,PI,max,min,sqrt}=Math,tau=2*PI,clip=x=>max(0,min(1,x)),smooth=x=>(x=clip(x),x*x*(3-2*x));
  const V=(...args)=>new T.Vector3(...args),root=new T.Group(),pot=new T.Group();
  root.name='围炉茶席';pot.name='折枝梅纹提梁壶';root.add(pot);
  const fx=-.56,fz=.045,tx=.6,tz=.245,lip=V(.534,.342,0),spout=V(),vent=V();
  const sides=[-1,1],ink=0x321a18,brown=0x732f1e,cedar=0xb75c35,bronze=0xb3793d,gold=0xf3c579,light=0xffe6ab,teal=0x17575a,black=0x242029,ivory=0xf9edcd,sky=0x99d4c9;
  const mat=(emit,spec,shine)=>new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,emissive:emit,specular:spec,shininess:shine});
  const wood=mat(0x2a1811,0x493624,19),glaze=mat(0x35322b,0xb3a17a,64),metal=mat(0x24150e,0x917556,49);
  const sq=new T.BoxGeometry(),pill=new T.SphereGeometry(1,10,6),seed=new T.SphereGeometry(1,7,4),bar=new T.CylinderGeometry(1,1,1,8,1,true);
  const origin=new T.Object3D(),q=V(),n=V(),up=V(0,1,0),normalMatrix=new T.Matrix3();
  function add(parent,geo,m){const mesh=new T.Mesh(geo,m);parent.add(mesh);return mesh}
  // Batch fixed ornaments by finish. The lid, handle and spout move rigidly together.
  function batch(parent,m){
    let p=[],nn=[],rgb=[],indices=[];
    function stamp(geo,c,x,y,z,a=1,b=1,d=1,rx=0,ry=0,rz=0){
      const start=p.length/3,color=new T.Color(c),pts=geo.attributes.position,norm=geo.attributes.normal;
      origin.position.set(x,y,z);origin.scale.set(a,b,d);
      if(rx?.isQuaternion)origin.quaternion.copy(rx);else origin.rotation.set(rx,ry,rz,'YXZ');
      origin.updateMatrix();normalMatrix.getNormalMatrix(origin.matrix);
      for(let i=0;i<pts.count;i++){
        q.fromBufferAttribute(pts,i).applyMatrix4(origin.matrix);
        n.fromBufferAttribute(norm,i).applyNormalMatrix(normalMatrix);
        p.push(q.x,q.y,q.z);nn.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b)
      }
      for(const j of geo.index.array)indices.push(j+start)
    }
    function end(){
      const g=new T.BufferGeometry();
      for(const [key,values] of [['position',p],['normal',nn],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
      g.setIndex(indices);const mesh=add(parent,g,m);p=nn=rgb=indices=null;return mesh
    }
    function rod(c,a,b,w){
      const A=V(...a),B=V(...b),dir=B.clone().sub(A),h=dir.length();
      stamp(bar,c,...A.lerp(B,.5).toArray(),w,h,w,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
    }
    const oval=(c,x,y,z,a,b=a,d=a,...r)=>stamp(a<.045?seed:pill,c,x,y,z,a,b,d,...r);
    const spin=(c,x,y,z,points,count=36)=>stamp(lathe(points,count),c,x,y,z);
    const ring=(c,x,y,z,r,t,count=32,rx=PI/2,ry=0,rz=0)=>stamp(new T.TorusGeometry(r,t,5,count),c,x,y,z,1,1,1,rx,ry,rz);
    return {end,rod,oval,spin,ring,stamp,box:(...v)=>stamp(sq,...v)}
  }
  function lathe(pts,count){return new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),count)}
  function paint(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
  }
  const table=batch(root,wood),fixed=batch(root,metal),porcelain=batch(root,glaze);
  // Low carved table with brass stringing and a woven mat.
  for(const s of sides){
    for(const r of sides){
      const x=s*1.148,z=r*.598;
      table.box(ink,x,.029,z,.18,.058,.178);table.box(bronze,x,.066,z,.147,.014,.145);
      table.box(cedar,x,.274,z,.107,.415,.103);
      table.box(brown,x,.42,z,.149,.184,.144);
      for(const y of [.109,.365,.478])table.box(bronze,x,y,z,.129,.018,.127);
      for(let j=0;j<3;j++){
        table.box(brown,x-s*(.095+j*.066),.36+j*.039,z,.077,.101,.088);
        table.box(cedar,x-s*(.095+j*.066),.36+j*.039,z+r*.048,.081,.018,.013)
      }
    }
    table.box(brown,s*1.148,.20,0,.083,.066,1.207);
    table.box(ink,s*1.148,.456,0,.094,.113,1.214);
    table.box(brown,0,.457,s*.6,2.27,.139,.083);
    table.box(ink,0,.379,s*.6,2.01,.028,.074);
    table.box(gold,0,.414,s*.644,2.16,.009,.01);
    for(let j=-5;j<=5;j++){
      table.box(bronze,j*.188,.466,s*.644,.049,.049,.009,0,0,PI/4);
      table.box(teal,j*.188,.466,s*.65,.031,.031,.005,0,0,PI/4)
    }
  }
  for(const [y,a,b,d,c] of [[.524,2.50,.05,1.401,ink],[.559,2.61,.024,1.476,cedar],[.577,2.65,.014,1.519,bronze],[.604,2.649,.052,1.52,brown]])table.box(c,0,y,0,a,b,d);
  for(const s of sides){
    table.box(gold,0,.631,s*.715,2.558,.003,.008);
    table.box(gold,s*1.275,.631,0,.008,.003,1.424)
  }
  table.end();
  const cloth=paint(1536,832,g=>{
    g.fillStyle='#204f4c';g.fillRect(0,0,1536,832);
    g.lineWidth=1.8;
    for(let j=-1;j<13;j++){
      for(let k=-1;k<14;k++){
        const x=k*138+(j%2)*69,y=j*73;g.strokeStyle='#8ab7993d';
        for(let a=12;a<=68;a+=8){g.beginPath();g.arc(x,y,a,PI,tau);g.stroke()}
      }
    }
    g.strokeStyle='#ddb969';
    for(const d of [8,13,39,46])g.strokeRect(d,d,1536-2*d,832-2*d);
    for(const j of [0,1]){
      g.save();if(j){g.translate(1536,832);g.rotate(PI)}
      for(let x=16;x<1511;x+=28){g.strokeRect(x,17,21,18);g.strokeRect(x+6,22,9,8)}
      g.restore()
    }
    for(let j=0;j<9000;j++){g.fillStyle=j%2?'#fff6ce17':'#02243233';g.fillRect(j*479%1536,416+416*sin(j*11.175),1+j%11,1)}
    for(const [x,z,r] of [[fx,fz,.52],[tx,tz,.42],[1.046,-.433,.207],[.413,-.396,.342],[.004,-.408,.205],[-1.085,-.34,.186]]){
      const a=768+x*620,b=416+z*620,f=g.createRadialGradient(a,b,0,a,b,r*620);
      for(const [at,v] of [[0,.98],[.56,.73],[1,0]])f.addColorStop(at,'rgba(13,7,6,'+v+')');
      g.fillStyle=f;g.fillRect(0,0,1536,832)
    }
  });
  const fabric=add(root,new T.PlaneGeometry(2.479,1.342),new T.MeshLambertMaterial({map:cloth,emissive:0x132223}));
  fabric.position.y=.633;fabric.rotation.x=-PI/2;
  // Two matching vessels. Plum branches, petals, gold rim and brocade bands on crackle glaze.
  const plum=paint(1536,384,g=>{
    const bg=g.createLinearGradient(0,0,0,384);
    for(const [s,c] of [[0,'#5c9e95'],[.14,'#c9dfc6'],[.28,'#f5efd6'],[.62,'#edf1db'],[.89,'#a0d0bc'],[1,'#336359']])bg.addColorStop(s,c);
    g.fillStyle=bg;g.fillRect(0,0,1536,384);g.lineCap='round';
    for(let j=0;j<11600;j++){
      g.fillStyle=j%2?'#62766018':'#ffedcd59';g.fillRect(j*541%1536,192+192*cos(j*21.86),1+j%3,1+j%2)
    }
    for(const [y,w,c] of [[20,10,'#1a5754'],[33,3,'#996432'],[304,4,'#c18c45'],[313,7,'#1b5754'],[357,6,'#b98b51']]){g.fillStyle=c;g.fillRect(0,y,1536,w)}
    g.strokeStyle='#21665d';g.lineWidth=4;
    for(let j=0;j<48;j++){
      let x=j*32;
      g.beginPath();g.moveTo(x,323);g.quadraticCurveTo(x+2,344,x+16,353);g.quadraticCurveTo(x+30,344,x+32,323);g.stroke()
    }
    for(let i=0;i<2;i++){
      g.save();g.translate(i*768,0);
      for(const [c,t] of [['#22483f',13],['#927444',3]]){
        g.strokeStyle=c;g.lineWidth=t;g.beginPath();
        g.moveTo(676,288);g.bezierCurveTo(550,156,469,243,367,147);g.lineTo(287,94);
        g.moveTo(569,205);g.lineTo(527,147);g.lineTo(544,81);
        g.moveTo(427,189);g.lineTo(338,209);g.lineTo(212,182);g.stroke()
      }
      for(let j=0;j<17;j++){
        const x=212+j*26,y=182+22*cos(j*.33)-55*(j%3);
        g.save();g.translate(x,y);g.rotate(j*3.811);
        g.fillStyle=j%2?'#16645f':'#3b8174';g.beginPath();g.ellipse(16,-24,10,38,.62,0,tau);g.fill();g.restore()
      }
      for(const [x,y,r] of [[191,186,18],[231,203,26],[275,206,15],[291,98,23],[324,115,18],[345,201,28],[360,150,30],[394,135,13],[430,190,16],[486,203,25],[519,165,23],[543,85,26],[519,58,12],[574,130,15],[590,224,31],[642,261,19],[691,281,11],[132,152,14],[124,241,12]]){
        g.save();g.translate(x,y);
        for(let j=0;j<5;j++){
          g.rotate(tau/5);g.fillStyle=j%2?'#cb432e':'#aa302a';g.beginPath();g.ellipse(0,-r*.66,r*.49,r*.68,0,0,tau);g.fill();
          g.fillStyle='#ffbd93';g.beginPath();g.ellipse(0,-r*.95,r*.21,r*.24,.14,0,tau);g.fill()
        }
        g.fillStyle='#ffdf7f';g.beginPath();g.arc(0,0,r*.315,0,tau);g.fill();g.restore()
      }
      g.restore()
    }
  });
  const porcelainMat=new T.MeshPhongMaterial({map:plum,emissiveMap:plum,emissive:0x737573,specular:0x968570,shininess:78,side:T.DoubleSide});
  function vessel(parent,x,y,z,pts,h){
    const geo=lathe(pts,56),uv=geo.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)+.25,pts[j%pts.length][1]/h);
    plum.wrapS=T.RepeatWrapping;
    const mesh=add(parent,geo,porcelainMat);mesh.position.set(x,y,z)
  }
  // Tripod bronze brazier. Open grille, embossed bosses, coil handles and real embers.
  const embersMat=new T.MeshBasicMaterial({vertexColors:true}),hot=batch(root,embersMat);
  fixed.spin(ink,fx,.634,fz,[[0,0],[.335,0],[.353,.012],[.351,.03],[.33,.046],[0,.046]]);
  fixed.ring(gold,fx,.656,fz,.352,.005);
  fixed.spin(0x423331,fx,0,fz,[[.206,.705],[.254,.716],[.291,.751],[.296,.776],[.289,.791],[.288,.88],[.312,.904],[.312,.928],[.274,.942],[.222,.93],[.186,.886]]);
  for(const [r,y] of [[.262,.728],[.295,.77],[.292,.795],[.294,.891],[.316,.925]])fixed.ring(bronze,fx,y,fz,r,.008,40);
  for(const s of sides){
    fixed.ring(bronze,fx+s*.316,.854,fz,.084,.014,24,0,0);
    fixed.oval(gold,fx+s*.305,.88,fz,.024);
    for(const k of sides){
      fixed.oval(bronze,fx+s*.157,.706,fz+k*.151,.042,.051,.046);
      fixed.oval(ink,fx+s*.157,.678,fz+k*.151,.052,.013,.052);
      fixed.box(black,fx+s*.171,.981,fz+k*.164,.075,.105,.066,0,s*k*.78)
    }
  }
  for(let j=0;j<32;j++){
    const a=tau*j/32;
    hot.box(j%2?0xf45515:0xffaa33,fx+.2875*sin(a),.841,fz+.2875*cos(a),.036,.066,.012,0,a);
    fixed.box(bronze,fx+.291*sin(a+.098),.841,fz+.291*cos(a+.098),.011,.073,.01,0,a+.098);
    fixed.oval(gold,fx+.315*sin(a),.91,fz+.315*cos(a),.009)
  }
  for(let i=0;i<38;i++){
    const a=i*2.4,r=.038*sqrt(i);
    hot.oval([0xff5a12,0xff9c24,0xffd45a][i%3],fx+r*sin(a),.957,fz+r*cos(a),.042,.043,.037)
  }
  fixed.ring(black,fx,1.031,fz,.202,.013,36);fixed.ring(black,fx,1.031,fz,.125,.013,36);hot.end();
  // Kettle foot, shoulder, lid and arched bamboo handle.
  const brass=batch(pot,metal),celadon=batch(pot,glaze);
  vessel(pot,0,0,0,[[0,0],[.164,0],[.184,.018],[.181,.04],[.213,.058],[.248,.091],[.273,.126],[.284,.178],[.28,.239],[.267,.282],[.237,.321],[.198,.349],[.164,.361],[.162,.379],[.157,.387]],.387);
  for(const [y,r] of [[.014,.179],[.035,.181],[.356,.175],[.379,.162]])brass.ring(gold,0,y,0,r,.006,40);
  celadon.spin(teal,0,0,0,[[.152,.382],[.172,.389],[.17,.406],[.135,.417],[.082,.433],[.046,.436],[0,.436]]);
  brass.ring(light,0,.402,0,.171,.004);brass.ring(gold,0,.434,0,.07,.004);
  brass.oval(bronze,0,.45,0,.038,.02,.038);celadon.oval(teal,0,.467,0,.029,.025,.029);
  brass.oval(ink,.095,.432,0,.01,.003,.01);
  // Variable section S-spout. Tangent and lip define the jet origin.
  const line=new T.CatmullRomCurve3([V(.216,.167,0),V(.31,.168,0),V(.369,.204,0),V(.417,.281,0),V(.461,.323,0),lip]);
  const nozzle=new T.TubeGeometry(line,25,.04,16,false),np=nozzle.attributes.position;
  for(let i=0;i<np.count;i++){
    const u=Math.floor(i/17)/25,center=line.getPointAt(u),r=(.029+.063*(1-u)**2+.006*smooth((u-.83)/.17))/.04;
    q.fromBufferAttribute(np,i).sub(center).multiplyScalar(r).add(center);np.setXYZ(i,q.x,q.y,q.z)
  }
  nozzle.computeVertexNormals();celadon.stamp(nozzle,ivory,0,0,0);
  brass.ring(gold,.53,.341,0,.035,.005,26,0,PI/2-.22);
  brass.oval(ink,.535,.342,0,.004,.031,.03,0,0,.238);
  for(const s of sides){
    brass.oval(teal,s*.208,.323,0,.037,.056,.043);
    brass.ring(gold,s*.228,.358,0,.033,.008,20,0);
    const pts=[V(.236*s,.353,-.013),V(.261*s,.425,-.018),V(.253*s,.557,-.019),V(.187*s,.661,-.014),V(.115*s,.711,-.012),V(0,.723,-.009)];
    brass.stamp(new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,.019,9,false),ink,0,0,0);
    for(let j=0;j<5;j++)brass.ring(bronze,.258*s,.409+j*.01,-.018,.019,.004,12)
  }
  for(let j=-13;j<=13;j++){
    let x=j*.0102,y=.723-.90*x*x;
    brass.oval(j%3?0xcd8a40:0xe3ab59,x,y,-.012,.007,.024,.024,0,0,-x*1.77)
  }
  celadon.end();brass.end();
  // Matching saucer with raised rim, white cup liner and gilt lip.
  porcelain.spin(teal,tx,.634,tz,[[.143,0],[.152,.018],[.254,.033],[.297,.062],[.293,.075],[.211,.06],[.139,.054],[0,.054]],48);
  fixed.ring(gold,tx,.708,tz,.294,.005,48);fixed.ring(light,tx,.695,tz,.214,.004,44);
  for(let i=0;i<22;i++){
    const a=i*tau/22;
    fixed.oval(gold,tx+.252*sin(a),.704,tz+.252*cos(a),.008,.004,.023,-.15,a)
  }
  vessel(root,tx,.688,tz,[[.091,0],[.101,.011],[.1,.028],[.133,.044],[.168,.081],[.19,.123],[.201,.17],[.204,.209],[.215,.238]],.238);
  porcelain.spin(0xfff1d7,tx,.688,tz,[[0,.038],[.093,.038],[.13,.066],[.155,.086],[.18,.13],[.19,.175],[.194,.216],[.205,.239],[.216,.239]],48);
  for(const [h,r] of [[.697,.101],[.922,.215]])fixed.ring(gold,tx,h,tz,r,.005,48);
  const liquidMaterial=new T.MeshPhongMaterial({color:0xd8861c,specular:0xffecac,shininess:47,emissive:0x7b3c10});
  const brew=add(root,new T.CylinderGeometry(1,1,.005,48),liquidMaterial);
  const ripple=add(root,new T.TorusGeometry(1,.025,5,32),new T.MeshBasicMaterial({color:0xffe5a1,transparent:true,depthWrite:false}));
  ripple.rotation.x=PI/2;
  const jet=add(root,new T.CylinderGeometry(.009,.015,1,12),new T.MeshBasicMaterial({color:0xffc44d,transparent:true,opacity:.91}));
  const spark=add(root,new T.CylinderGeometry(.003,.004,1,7),new T.MeshBasicMaterial({color:0xfff6cf}));
  // Dessert, a pair of carved tea canisters, scoop and a bud vase.
  const ax=.411,az=-.386,vx=1.052,vz=-.425;
  porcelain.spin(0xe2dab4,ax,.634,az,[[0,0],[.182,0],[.2,.025],[.301,.06],[.289,.076],[.234,.053],[.174,.049],[0,.049]]);
  fixed.ring(bronze,ax,.708,az,.294,.005);
  porcelain.spin(0x1c6c6c,vx,.634,vz,[[.075,0],[.087,.024],[.134,.115],[.136,.164],[.112,.203],[.048,.269],[.042,.341],[.06,.357],[.059,.372],[.041,.374],[.033,.266]]);
  for(const [h,r] of [[.652,.087],[.754,.135],[.796,.137],[.902,.049],[1.002,.061]])fixed.ring(gold,vx,h,vz,r,.004);
  for(const [x,z,h,c] of [[-.047,-.416,.239,0xa53d2c],[-1.058,-.376,.337,0x22625d]]){
    fixed.spin(c,x,.634,z,[[.111,0],[.124,.025],[.122,h-.049],[.104,h-.033],[.105,h],[0,h]]);
    for(const dy of [.031,.045,h-.052,h-.018])fixed.ring(gold,x,.634+dy,z,dy>h-.052?.106:.123,.004,24);
    fixed.oval(bronze,x,.646+h,z,.031,.017,.028);
    fixed.box(gold,x,.61+h*.5,z+.121,.066,.08,.007,0,0,PI/4);
    fixed.box(ink,x,.61+h*.5,z+.126,.048,.058,.006,0,0,PI/4)
  }
  fixed.rod(0xe6ac6e,[-.331,.655,.542],[.069,.655,.542],.013);
  fixed.oval(0xd39554,.106,.657,.54,.089,.02,.047);fixed.oval(0x6d351f,.105,.668,.54,.065,.01,.035);
  for(let i=0;i<8;i++)fixed.oval(0x889450,.069+i*.01,.677,.538+.012*sin(i*1.8),.012,.004,.003,0,i*1.259);
  fixed.end();porcelain.end();
  const blooms=[];
  for(let k=0;k<4;k++){
    const b=batch(root,glaze),flower=[0xffa7a2,0xffdedd,0xf4a938,0xdc342d][k],pastry=[0xf2a99a,0x96cb79,0xf5b960,0xffedce][k];
    for(let i=0;i<3;i++){
      const a=i*tau/3+.25,X=ax+.132*sin(a),Z=az+.132*cos(a);
      b.spin(pastry,X,.685,Z,[[.085,0],[.097,.017],[.094,.068],[.078,.088],[0,.088]],16);
      for(let j=0;j<7;j++){
        const r=tau*j/7;
        b.oval(pastry,X+.065*sin(r),.761,Z+.065*cos(r),.036,.032,.048,0,r);
        b.oval(i===1?0xffcc65:flower,X+.031*sin(r),.784,Z+.031*cos(r),.012,.008,.021,0,r)
      }
      b.oval(0xdb652d,X,.79,Z,.017,.011,.017)
    }
    for(let i=0;i<4;i++){
      const x=vx+[-.226,.175,.082,-.062][i],y=[1.235,1.337,1.548,1.421][i],z=vz+[-.048,.02,-.107,.069][i],
      mid=[vx+(x-vx)*.32,1.111+.036*i,vz];
      b.rod(k===3?ink:0x535834,[vx,.94,vz],mid,.009);b.rod(k===3?ink:0x516833,mid,[x,y,z],.007);
      for(const s of sides)b.oval(k===3?0x286550:0x668f4b,mid[0]+s*.047,mid[1]+.023,mid[2],.066,.012,.026,0,.2,s*.54);
      for(let j=0;j<(k===2?10:6);j++){
        const a=tau*j/(k===2?10:6),rad=k===1?.044:.033;
        b.oval(flower,x+rad*sin(a),y+rad*cos(a),z,.024,.038,.014,-.4,0,-a)
      }
      b.oval(light,x,y,z+.016,.021,.021,.015)
    }
    blooms.push(b.end())
  }
  // All tea vapour puffs share one draw call. Offsets lift from the animated vent in table space.
  const haze=paint(96,96,g=>{
    const grad=g.createRadialGradient(48,48,0,48,48,48);
    for(const [at,f] of [[0,1],[.26,.74],[.6,.24],[1,0]])grad.addColorStop(at,'rgba(255,255,255,'+f+')');
    g.fillStyle=grad;g.fillRect(0,0,96,96)
  });
  const fire=new T.Sprite(new T.SpriteMaterial({map:haze,blending:T.AdditiveBlending,transparent:true,color:0xff7e27,depthWrite:false}));
  root.add(fire);fire.position.set(fx,.897,fz+.277);fire.scale.set(.832,.423,1);
  const steamG=new T.BufferGeometry(),N=33,coords=new T.Float32BufferAttribute(new Float32Array(N*12),3),color=new T.Float32BufferAttribute(new Float32Array(N*16),4),uvs=[],idx=[];
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let j=0;j<N;j++){
    const a=j*4;idx.push(a,a+1,a+2,a,a+2,a+3);uvs.push(0,0,1,0,1,1,0,1)
  }
  steamG.setIndex(idx);steamG.setAttribute('position',coords);steamG.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));steamG.setAttribute('color',color);
  const steam=add(root,steamG,new T.MeshBasicMaterial({map:haze,vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}));
  steam.frustumCulled=false;steam.renderOrder=4;
  function frame(time,season,heat,pour,level){
    heat=clip(heat);level=clip(level);pour=clip(pour);
    for(let j=0;j<4;j++)blooms[j].visible=season===j;
    const lift=smooth(pour/.48),move=smooth((pour-.19)/.64),tilt=smooth((pour-.59)/.41)*1.134;
    const noseX=lip.x*cos(tilt)+lip.y*sin(tilt);
    pot.rotation.z=-tilt;pot.position.set(fx+(tx-noseX-fx)*move,1.044+lift*.342+.077*sin(PI*move)+.05*tilt,fz+(tz-fz)*move);
    spout.copy(lip).applyQuaternion(pot.quaternion).add(pot.position);
    vent.set(.095,.43,0).applyQuaternion(pot.quaternion).add(pot.position);
    const fill=.732+.162*level,rad=.094+.097*(1-(1-level)**2.65),flow=pour>.9,h=spout.y-fill;
    brew.visible=level>.001;brew.position.set(tx,fill,tz);brew.scale.set(rad,1,rad);
    jet.visible=spark.visible=flow;
    if(flow){
      const w=.32+.69*smooth((pour-.9)*10)+.05*sin(time*29);
      jet.position.set(spout.x,(spout.y+fill)/2,spout.z);jet.scale.set(w,h+.012,w);
      spark.position.set(spout.x-.003,jet.position.y,spout.z+.008*w);spark.scale.copy(jet.scale)
    }
    const phase=(time*2.03)%1;
    ripple.visible=flow&&brew.visible;ripple.position.set(tx,fill+.004,tz);ripple.scale.setScalar(.007+rad*phase*.96);ripple.material.opacity=.94*(1-phase);
    const flame=heat*(.84+.089*sin(13.6*time)+.06*sin(32*time));
    embersMat.color.setScalar(.086+flame*2.38);fire.material.opacity=flame*.93;
    steam.visible=heat>.44||level>.004;
    if(!steam.visible)return;
    for(let j=0;j<N;j++){
      const fromCup=j>=21,fromLip=j>=11&&!fromCup,base=fromCup?brew.position:fromLip?spout:vent;
      const p=(time*(.72+.062*sin(2.51*j))+j*.61803399)%1,a=(fromCup?.12*level:.215*smooth((heat-.44)/.56)*(fromLip?1-pour:1-.49*pour))*sin(PI*p);
      const x=base.x+p*(.113*sin(6*p+time*1.34+2.9*fromLip)+.039*sin(j*1.35));
      const y=base.y+p*(fromCup?.415:.64),z=base.z+.04*sin(time*1.8+3*j)*p;
      const width=(.021+.099*p)*(fromCup?.72:1),turn=time*.52+j*1.821;
      for(let k=0;k<4;k++){
        const [u,v]=corners[k],along=width*(u*sin(turn)+v*1.6*cos(turn));
        coords.setXYZ(j*4+k,x+width*(u*cos(turn)-v*1.6*sin(turn)),y+along,z-along*.29);
        color.setXYZW(j*4+k,1,.974,.913,a)
      }
    }
    coords.needsUpdate=color.needsUpdate=true
  }
  frame(0,0,0,0,0);return {root,frame}
}
