// Six-sided pavilion. Local origin is at water level, the bridge is on +Z.
function makeTeaPavilion(T,root){
  const {cos,sin,abs,PI}=Math,step=PI/3,hc=cos(step/2);
  const v=(x,y,z)=>new T.Vector3(x,y,z),up=v(0,1,0);
  const point=(a,x,y,z)=>v(cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x);
  const radial=(a,r,y)=>point(a,0,y,r);
  const red=0xa53423,vermilion=0xc04c31,wood=0x74291e,umber=0x44251e;
  const gold=0xe5b161,cream=0xffda92,teal=0x185554,jade=0x3d8977,indigo=0x173c48;
  const floor=1.25,radius=3.9,postRadius=3.25,beamZ=postRadius*hc;
  root.name='听荷亭';
  const unlit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const timber=new T.MeshLambertMaterial();
  const metal=new T.MeshPhongMaterial({shininess:28,specular:0x5c4023});
  const roofMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const shape={box:new T.BoxGeometry(),pole:new T.CylinderGeometry(1,1,1,20),
    bar:new T.CylinderGeometry(1,1,1,7,1,true),gem:new T.SphereGeometry(1,10,7),
    bell:new T.CylinderGeometry(.54,1,1,12),cap:new T.CylinderGeometry(1,.61,1,12)};
  const batches=new Map(),temp=new T.Object3D();
  function part(kind,color,p,w,h,d,angle=0,material=timber){
    const key=kind+material.id;
    if(!batches.has(key))batches.set(key,{kind,material,items:[]});
    temp.position.copy(p);temp.scale.set(w,h,d);
    if(typeof angle==='number')temp.rotation.set(0,angle,0);
    else temp.quaternion.copy(angle);
    temp.updateMatrix();
    batches.get(key).items.push([temp.matrix.clone(),new T.Color(color)]);
  }
  const box=(a,c,x,y,z,w,h,d)=>part('box',c,point(a,x,y,z),w,h,d,a);
  const shaft=(a,r,c,y,w,h,k='pole')=>part(k,c,radial(a,r,y),w,h,w,0,c===gold?metal:timber);
  function rod(c,p,q,w){
    const t=q.clone().sub(p);
    part('bar',c,p.clone().lerp(q,.5),w,t.length()+.006,w,new T.Quaternion().setFromUnitVectors(up,t.normalize()));
  }
  const pearl=(c,p,r,h=r)=>part('gem',c,p,r,h,r,0,metal);
  function mapped(w,h,draw,extra={}){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');g.lineJoin='round';g.lineCap='round';draw(g);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,side:T.DoubleSide,...extra});
  }
  // Static surfaces share a geometry per finish, including all six roof faces.
  const groups=new Map();
  function tri(m,p,q,r,tint=0xffffff,uv=[0,0,1,0,1,1]){
    if(!groups.has(m))groups.set(m,{pts:[],uv:[],rgb:[]});
    const data=groups.get(m);
    data.pts.push(p.x,p.y,p.z,q.x,q.y,q.z,r.x,r.y,r.z);data.uv.push(...uv);
    if(m.vertexColors){const c=new T.Color(tint);for(let i=0;i<3;i++)data.rgb.push(c.r,c.g,c.b)}
  }
  function quad(m,p,q,r,s,c){
    tri(m,p,q,r,c);tri(m,p,r,s,c,[0,0,1,1,0,1]);
  }
  function panel(m,a,x,y,z,w,h){
    const pt=(u,v)=>point(a,x+u*w*.5,y+v*h*.5,z);
    quad(m,pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1));
  }
  function ellipse(g,x,y,rx,ry,col,r=0){
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,r,0,PI*2);g.fill();
  }
  function flower(g,x,y,size,n){
    g.save();g.translate(x,y);g.scale(size,size);
    g.strokeStyle='#fbd889';g.lineWidth=.017;
    for(let k=0;k<3;k++){
      for(let j=0;j<n;j++){
        g.rotate(2*PI/n);
        g.fillStyle=['#389381','#cb5941','#2d635b'][k];g.beginPath();g.moveTo(0,.16);
        g.bezierCurveTo(-.21,.36,-.18,.73,0,1);g.bezierCurveTo(.18,.73,.21,.36,0,.16);
        g.fill();g.stroke();g.beginPath();g.moveTo(0,.44);g.lineTo(0,.84);g.stroke();
      }
      g.scale(.7,.7);g.rotate(PI/n);
    }
    ellipse(g,0,0,.62,.62,'#ffce72');g.restore();
  }
  function concentric(g,x,y,radii){
    for(const r of radii){g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke()}
  }
  const deck=mapped(1024,1024,g=>{
    g.fillStyle='#321e17';g.fillRect(0,0,1024,1024);
    for(let j=0;j<32;j++){
      const y=j*32;
      g.fillStyle=['#955532','#a96742','#a45f3a','#995738','#af6f47'][j%5];g.fillRect(0,y,1024,31);
      g.fillStyle='#ffca8448';g.fillRect(0,y,1024,1.4);
      g.lineWidth=.7;
      for(let k=0;k<22;k++){
        const t=y+1+(k*23.39+j*3.2)%30;
        g.strokeStyle=k%2?'#5e2d1b42':'#ffcd9937';g.beginPath();g.moveTo(0,t);
        for(let x=0;x<1032;x+=8)g.lineTo(x,t+.7*sin(x*.043+j)+.6*sin(k+x*.13));
        g.stroke();
      }
      for(let i=1;i<8;i++)for(const d of [7,24])ellipse(g,i*128,y+d,1.5,1.5,'#5f321d');
    }
    g.lineWidth=2;g.strokeStyle='#d5a061';concentric(g,512,512,[171,177,198,202]);
    for(let j=0;j<48;j++){
      const a=j*PI/24;
      ellipse(g,512+187*cos(a),512+187*sin(a),8,3,'#e7b977',a+PI/2);
    }
    g.globalAlpha=.76;flower(g,512,512,154,16);
    const shade=g.createRadialGradient(512,512,140,512,512,480);
    shade.addColorStop(0,'#381c1140');shade.addColorStop(.68,'#36180864');shade.addColorStop(1,'#3e210a0d');
    g.fillStyle=shade;g.fillRect(0,0,1024,1024);
  });
  const band=mapped(1024,128,g=>{
    g.fillStyle='#124349';g.fillRect(0,0,1024,128);
    for(const [inset,w,c] of [[1,7,'#c38c49'],[9,3,'#f7ca75'],[17,4,'#529483']]){
      g.strokeStyle=c;g.lineWidth=w;g.strokeRect(inset,inset,1024-2*inset,128-2*inset);
    }
    for(const s of [-1,1]){
      g.save();g.translate(512,64);g.scale(s,1);g.strokeStyle='#f2ca85';g.lineWidth=3;
      g.beginPath();g.moveTo(58,0);
      for(let k=58;k<470;k+=3)g.lineTo(k,sin((k-58)*PI/92)*21);g.stroke();
      for(let j=0;j<8;j++)ellipse(g,95+j*46,j%2?-24:24,23,7,'#7dbaa3',j%2?-.4:.4);
      for(const x of [92,246,413])flower(g,x,0,31,9);g.restore();
    }
    flower(g,512,64,59,12);
  });
  const ceiling=mapped(1024,1024,g=>{
    g.fillStyle='#164342';g.fillRect(0,0,1024,1024);
    g.strokeStyle='#e8b560';g.lineWidth=5;concentric(g,512,512,[152,167,226,233,348,358,384,391,423]);
    flower(g,512,512,145,16);
    for(let i=0;i<24;i++){
      const a=PI*i/12;
      flower(g,512+196*sin(a),512+196*cos(a),26,9);
      if(i%2)flower(g,512+292*sin(a),512+292*cos(a),51,10);
    }
    for(let i=0;i<72;i++)ellipse(g,512+371*sin(i*PI/36),512+371*cos(i*PI/36),7,7,'#d48346');
  });
  const plaque=mapped(1024,320,g=>{
    g.fillStyle='#153836';g.fillRect(0,0,1024,320);
    g.strokeStyle='#e9b760';
    for(const n of [6,19,31]){g.lineWidth=n===6?11:3;g.strokeRect(n,n,1024-2*n,320-2*n)}
    for(const x of [69,955])for(const y of [69,251])flower(g,x,y,33,9);
    g.textAlign='center';g.textBaseline='middle';g.font='222px brush,KaiTi,serif';
    for(const [i,c] of Array.from('听荷亭').entries()){
      g.fillStyle='#080f10';g.fillText(c,257+259*i,177);
      g.fillStyle='#ffd788';g.fillText(c,253+259*i,171);
    }
  },{emissive:0x110a02});
  const endTile=mapped(128,128,g=>{
    g.clearRect(0,0,128,128);ellipse(g,64,64,64,64,'#173a41');
    g.strokeStyle='#bc9c62';g.lineWidth=4;concentric(g,64,64,[51,61]);flower(g,64,64,47,8);
  },{alphaTest:.5});
  function fan(m,a,r,y,reverse=false){
    const p=radial(a-step/2,r,y),q=radial(a+step/2,r,y);
    const uv=t=>[.5+t.x/(2*r),.5-t.z/(2*r)];
    const b=reverse?q:p,c=reverse?p:q;
    tri(m,v(0,y,0),b,c,0xffffff,[.5,.5,...uv(b),...uv(c)]);
  }
  for(let j=0;j<6;j++){
    const a=j*step,t=a+step/2;
    fan(deck,a,radius,floor);fan(ceiling,a,3.31,5.006,true);
    // Deep piles and a layered fascia stop the deck from floating above the water.
    for(const r of [1.65,3.53]){
      shaft(t,r,0x44332a,-.1,.2,2.2);
      shaft(t,r,0x625748,.19,.24,.67);
      shaft(t,r,umber,.66,.25,.19);shaft(t,r,wood,.77,.31,.11,'cap');
    }
    box(a,umber,0,.89,radius*hc-.16,3.87,.32,.32);
    box(a,wood,0,1.125,radius*hc-.095,3.87,.214,.19);
    box(a,gold,0,1.14,radius*hc+.004,3.89,.022,.015);
    box(a,umber,0,1.225,radius*hc-.048,3.9,.047,.096);
    for(let k=0;k<10;k++)box(a,0x5d3021,(k-4.5)*.36,.873,radius*hc+.012,.2,.16,.071);
    // The front edge alone meets the bridge. Five bays carry seats and fretwork.
    const railZ=3.15;
    function fence(x,w,cells){
      box(a,wood,x,1.68,railZ,w,.087,.099);box(a,red,x,2.082,railZ,w,.095,.107);
      box(a,vermilion,x,2.24,railZ,w+.036,.085,.147);
      box(a,gold,x,2.172,railZ,w,.021,.08);
      for(let k=0;k<=cells;k++){
        const xx=x-w/2+k*w/cells;
        box(a,red,xx,1.783,railZ,.065,.89,.066);
        if(k===cells)continue;
        const mid=xx+w/(2*cells);
        for(const dir of [-1,1]){
          rod(wood,point(a,mid,1.72,railZ),point(a,mid+dir*.128,1.875,railZ),.019);
          rod(red,point(a,mid+dir*.128,1.875,railZ),point(a,mid,2.03,railZ),.019);
        }
        pearl(gold,point(a,mid,1.878,railZ),.043);
      }
    }
    if(j){
      fence(0,3.54,10);
      box(a,wood,0,1.62,2.879,2.89,.112,.478);
      box(a,0xb6643b,0,1.693,2.88,2.89,.044,.481);
      box(a,gold,0,1.606,2.634,2.86,.022,.014);
      for(const x of [-1.18,0,1.18])box(a,wood,x,1.419,2.89,.115,.34,.39);
    }else for(const dir of [-1,1]){
      fence(dir*1.529,.47,1);
      box(a,wood,dir*1.278,1.789,railZ,.132,1.08,.132);
      box(a,gold,dir*1.278,2.329,railZ,.16,.042,.16);
      pearl(gold,point(a,dir*1.278,2.39,railZ),.066,.091);
    }
    // Stone drums, lacquered columns, cantilevered brackets and painted beams.
    for(const [y,w,h,c,k] of [[1.3,.251,.1,0xa39680],[1.398,.21,.11,0xc7b997,'cap'],
      [1.513,.214,.12,0xdfc9a4,'bell'],[1.61,.18,.08,0x827052],[1.656,.162,.03,gold],
      [3.08,.137,2.843,red],[1.74,.145,.033,gold],[4.049,.145,.021,gold],[4.112,.15,.074,jade],
      [4.197,.163,.096,teal],[4.272,.19,.05,gold],[4.345,.221,.1,wood,'cap']]){
      shaft(t,postRadius,c,y,w,h,k);
    }
    box(a,wood,0,4.559,beamZ,3.25,.421,.231);
    for(const side of [-1,1]){
      panel(band,a,0,4.551,beamZ+side*.118,3.11,.352);
      box(a,gold,0,4.347,beamZ+side*.12,3.25,.039,.041);
      box(a,teal,0,4.819,beamZ+side*.05,3.31,.105,.256);
      for(let k=0;k<4;k++){
        const len=.42+k*.17,pos=postRadius+k*.12;
        box(t,k%2?jade:teal,0,4.445+k*.163,pos,len,.139,.53+k*.3);
        box(t,k%2?wood:red,side*(len*.5-.067),4.545+k*.163,pos,.164,.104,.281);
        box(t,gold,0,4.476+k*.163,pos,len+.017,.027,.548+k*.3);
      }
      for(const [n,c] of [[0,red],[.064,teal]]){
        const p=point(a,side*1.516,3.76+n,beamZ),q=point(a,side*.945,4.303+n,beamZ);
        rod(c,p,q,.059);rod(gold,p.clone().add(radial(a,.062,0)),q.clone().add(radial(a,.062,0)),.014);
      }
      pearl(gold,point(a,side*1.328,4.215,beamZ),.078);
    }
    box(a,indigo,0,4.987,beamZ,3.305,.19,.23);
    box(t,teal,0,4.953,1.58,.168,.128,3.25);
    box(t,gold,0,4.887,1.58,.049,.018,3.23);
    if(j===0){
      box(0,umber,0,4.379,beamZ+.235,1.987,.673,.14);
      panel(plaque,0,0,4.379,beamZ+.306,1.91,.596);
    }
  }
  shaft(0,0,teal,4.906,.327,.086);shaft(0,0,gold,4.847,.285,.04);
  shaft(0,0,red,4.776,.199,.11,'cap');pearl(gold,v(0,4.685,0),.09,.123);

  // The profile is concave along each slope, then rises sharply at the six corners.
  const eaveR=4.78,slices=24,rows=12;
  function pitch(a,u,t,dy=0){
    const h=5.25+2.37*(1-t)**2.14+.72*abs(u)**3.37*t**4.04;
    return point(a,eaveR*.5*u*t,h+dy,eaveR*hc*t);
  }
  for(let j=0;j<6;j++){
    const a=j*step,t=a+step/2;
    for(let k=0;k<slices;k++){
      const u=k*2/slices-1,b=u+2/slices,m=(u+b)*.5;
      for(let i=0;i<rows;i++){
        const f=i/rows,n=(i+1)/rows;
        quad(roofMat,pitch(a,u,f),pitch(a,u,n),pitch(a,b,n),pitch(a,b,f),
          [0x34545a,0x385255,0x3a5052][(i+k)%3]);
        if(i>=7)quad(unlit,pitch(a,u,f,-.202),pitch(a,b,f,-.202),pitch(a,b,n,-.202),pitch(a,u,n,-.202),k%2?0x6c2f21:0x773222);
        if(i>0){
          const roll=(p,ang)=>pitch(a,m+.0245*cos(ang),p,.059*p*sin(ang)+.004);
          for(let z=0;z<5;z++){
            const t0=z*PI/5,t1=(z+1)*PI/5;
            quad(roofMat,roll(f,t0),roll(f,t1),roll(n,t1),roll(n,t0),i%2?0x486a69:0x4f7171);
          }
        }
      }
      quad(unlit,pitch(a,u,1,-.216),pitch(a,b,1,-.216),pitch(a,b,1,.001),pitch(a,u,1,.001),0x133739);
      const mid=pitch(a,m,1);
      panel(endTile,a,eaveR*.5*m,mid.y-.025,eaveR*hc+.003,.151,.151);
      for(const [y,c,w] of [[-.177,gold,.018],[-.237,teal,.049]]){
        rod(c,pitch(a,u,1,y),pitch(a,b,1,y),w);
      }
      if(k%2===0){
        for(let p=7;p<12;p++)rod(wood,pitch(a,m,p/12,-.238),pitch(a,m,(p+1)/12,-.238),.047);
      }
    }
    for(let i=0;i<rows;i++){
      for(const [lift,c,w] of [[.052,indigo,.104],[.153,gold,.029],[-.238,teal,.116],[-.341,gold,.024]]){
        rod(c,pitch(a,1,i/rows,lift),pitch(a,1,(i+1)/rows,lift),w);
      }
    }
    const corner=pitch(a,1,1,.065),lift=radial(t,4.963,6.281),tip=radial(t,5.039,6.51);
    rod(indigo,corner,lift,.104);rod(indigo,lift,tip,.07);
    pearl(gold,tip,.074,.114);
    for(let q=0;q<3;q++){
      const p=pitch(a,1,.79+.066*q,.21);
      pearl(gold,p,.077,.083);pearl(cream,p.clone().add(radial(t,.04,.079)),.043);
    }
  }
  for(const [y,w,h,c,k] of [[7.41,.4,.13,teal],[7.537,.378,.122,indigo,'bell'],[7.623,.28,.061,gold],
    [7.736,.189,.165,red,'cap'],[7.853,.247,.055,gold],[7.908,.213,.064,jade,'bell'],[8.061,.162,.256,gold,'bell']]){
    shaft(0,0,c,y,w,h,k);
  }
  pearl(gold,v(0,8.26,0),.138,.177);shaft(0,0,gold,8.454,.042,.156,'bell');
  for(const [m,data] of groups){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(data.pts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
    if(data.rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(data.rgb,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;
    mesh.castShadow=m===roofMat||m===deck;root.add(mesh);
  }
  for(const {kind,material,items} of batches.values()){
    const mesh=new T.InstancedMesh(shape[kind],material,items.length);
    items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});
    mesh.receiveShadow=true;mesh.castShadow=kind==='box'||kind==='pole';root.add(mesh);
  }
  // Lamp bodies, tassels and trims use the same six pivot transforms.
  const silk=mapped(512,256,g=>{
    const col=g.createLinearGradient(0,0,0,256);
    col.addColorStop(0,'#831c14');col.addColorStop(.29,'#ee4c24');
    col.addColorStop(.5,'#ff8736');col.addColorStop(.72,'#e74329');col.addColorStop(1,'#8d1d13');
    g.fillStyle=col;g.fillRect(0,0,512,256);
    for(let x=0;x<512;x+=32){g.fillStyle='#ffd57a';g.fillRect(x,0,2,256)}
    for(const y of [19,29,220,230]){g.fillStyle='#ffd57a';g.fillRect(0,y,512,5)}
    for(let k=0;k<4;k++)flower(g,64+k*128,128,52,9);
  });
  silk.emissiveMap=silk.map;silk.emissive.set(0xffbb80);
  const solid=new T.MeshLambertMaterial({color:0xc69043});
  const tassel=new T.MeshLambertMaterial({color:0xcd3421});
  const spun=(material,profile)=>{
    const geometry=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),24);
    const obj=new T.InstancedMesh(geometry,material,6);
    obj.frustumCulled=false;root.add(obj);return obj;
  };
  const lamps=[
    spun(silk,[[.115,-1.174],[.173,-1.14],[.215,-1.071],[.238,-.967],[.24,-.87],[.219,-.744],[.165,-.658],[.11,-.64]]),
    spun(solid,[[.027,-1.401],[.031,-1.35],[.018,-1.335],[.018,-1.262],[.104,-1.237],[.143,-1.22],[.143,-1.171],[.122,-1.15],[.086,-.649],[.148,-.64],[.147,-.608],[.102,-.572],[.023,-.563],[.018,0]]),
    spun(tassel,[[.001,-1.618],[.055,-1.611],[.031,-1.404],[.028,-1.385]])
  ];
  const pivots=Array.from({length:6},(_,i)=>{const a=step*i;return pitch(a,1,.89,-.298)});
  function animate(time,season,wind,night){
    const w=.015+.105*wind;
    silk.emissiveIntensity=.19+night*(1.48+.062*sin(time*3.2));
    plaque.emissive.setScalar(.009+night*.1);plaque.emissiveMap=plaque.map;
    roofMat.color.setScalar(season===3?1.68:1);roofMat.emissive.setHex(season===3?0x869fa4:0);
    roofMat.emissiveIntensity=1-night*.87;
    for(let j=0;j<6;j++){
      temp.position.copy(pivots[j]);temp.scale.set(1,1,1);
      temp.rotation.set(.46*w*cos(time*2.08+j),step*j,w*sin(time*2.12+.42*j));
      temp.updateMatrix();for(const mesh of lamps)mesh.setMatrixAt(j,temp.matrix);
    }
    for(const mesh of lamps)mesh.instanceMatrix.needsUpdate=true;
  }
  animate(0,0,0,0);
  return animate;
}
