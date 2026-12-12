// Local coordinates. The lane runs east-west, facing the south-facing shops.
function streetCraft(T,root){
  const V=(...p)=>new T.Vector3(...p),Q=new T.Quaternion(),Y=V(0,1,0),m=new T.Matrix4(),batches={};
  const geo={box:new T.BoxGeometry(),rod:new T.CylinderGeometry(1,1,1,9),pot:new T.CylinderGeometry(1,.64,1,12),orb:new T.SphereGeometry(1,9,7),lamp:new T.SphereGeometry(1,14,10),ring:new T.TorusGeometry(1,.052,5,20)};
  const base=new T.MeshStandardMaterial({roughness:.84});
  const light=new T.MeshBasicMaterial();
  const wrap=document.createElement('canvas');wrap.width=1024;wrap.height=512;
  const ctx=wrap.getContext('2d'),warm=ctx.createLinearGradient(0,0,0,512);
  [[0,'#73170f'],[.21,'#eb7e54'],[.48,'#fff1b6'],[.76,'#f08754'],[1,'#af5033']].forEach(([k,c])=>warm.addColorStop(k,c));
  ctx.fillStyle=warm;ctx.fillRect(0,0,1024,512);
  for(let i=0;i<28;i++){
    const u=1024*i/28;
    ctx.fillStyle='#79271f66';ctx.fillRect(u,0,4,512);
    ctx.fillStyle='#fff2a26a';ctx.fillRect(u+4,0,2,512);
  }
  for(let i=0;i<4;i++){
    ctx.save();ctx.translate(128+i*256,256);ctx.scale(1,.59);
    for(let [r,c]of [[87,'#ffdda1'],[80,'#691b12'],[73,'#ffe5a2'],[69,'#aa3f1e']]){
      ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()
    }
    for(let n=0;n<8;n++){
      ctx.rotate(Math.PI/4);ctx.fillStyle=n%2?'#ffcc6a':'#fff9c5';
      ctx.beginPath();ctx.ellipse(0,35,12,26,0,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  let silk=new T.CanvasTexture(wrap);silk.colorSpace=T.SRGBColorSpace;
  const body=new T.MeshStandardMaterial({map:silk,emissiveMap:silk,roughness:.95,emissive:0xff9b42});
  function piece(k,p,c,scale,r) {
    (batches[k]??=[]).push([m.compose(p,r||new T.Quaternion(),scale).clone(),new T.Color(c)]);
  }
  function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    piece('box',V(x,y,z),c,V(w,h,d),Q.setFromEuler(new T.Euler(rx,ry,rz)));
  }
  const ball=(x,y,z,r,h,d,c,tilt=0)=>piece('orb',V(x,y,z),c,V(r,h,d),Q.setFromAxisAngle(V(0,0,1),tilt));
  function rod(a,b,r,c){
    let v=V(...b).sub(V(...a)),h=v.length();piece('rod',V(...a).lerp(V(...b),.5),c,V(r,h,r),Q.setFromUnitVectors(Y,v.normalize()));
  }
  function finish(){
    for(let [key,items] of Object.entries(batches)){
      const g=new T.InstancedMesh(geo[key],key==='lamp'?body:key==='ring'?light:base,items.length);
      items.forEach(([mat,col],i)=>{g.setMatrixAt(i,mat);g.setColorAt(i,col)});
      g.receiveShadow=key!=='ring';g.castShadow=['box','rod','pot'].includes(key);root.add(g);
    }
  }
  const wood=0x6d3024,red=0xa23927,bark=0x57332a,gold=0xe8ac4d,stone=0x928577;
  let seed=31;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);

  box(0,-.14,1,57.5,.428,24,0x605950);
  for(let k=0;k<31;k++){
    let z=-10.25+.75*k;
    for(let j=0;j<38;j++){
      const x=(j-18.5)*1.47+((k%2)-.5)*.735;
      const c=new T.Color(k===16||k===26?0xb49069:k<16||k>26?0x8e8374:0xb6a794).multiplyScalar(.8+.24*rand());
      box(x,.089,z,1.456,.036,.736,c);
    }
  }
  for(let z of [1.43,9.57])for(let s of [-1,1])box(0,.11,z+s*.054,56,.009,.036,0x63534a);
  for(let x of [-19.8,0,19.8]){
    box(x,.27,-4.75,16.78,.47,10.1,0x928675);
    box(x,.434,-4.75,16.92,.148,10.2,0xc3b5a1);
    for(let i=0;i<2;i++)box(x,.14+.069*i,.69-.38*i,6.4-i*.29,.205+.138*i,.82,0xc7bba5);
    for(let k of [-1,1]){
      for(let i=0;i<3;i++)box(x+k*(3.31-i*.098),.263+.083*i,.875-i*.355,.21,.31+i*.12,.402,0xb0a391);
      planter(x+5.8*k,.18,.76,1.2);planter(x+5.1*k,.16,.95,.74);
    }
  }
  function planter(x,y,z,r){
    piece('pot',V(x,y+.29*r,z),0x4f7473,V(.38*r,.6*r,.38*r));
    for(let h of [.055,.5,.59])rod([x,y+h*r,z],[x,y+(h+.04)*r,z],(h<.1?.28:.41)*r,0xb9a16d);
    for(let j=0;j<14;j++){
      let t=rand()*6.28,h=(.74+.81*rand())*r,d=.46*rand()*r,u=x+Math.sin(t)*d,v=z+Math.cos(t)*d;
      rod([x,y+.59*r,z],[u,h+y,v],.014*r,0x485c40);
      ball(u,h+y-.08*r,v,.115*r,.21*r,.089*r,j%2?0x738545:0x3e6952,Math.sin(t)*1.03);
      if(j%3===0){
        let c=[0xf16748,0xf4a566,0xffda99][j%5%3];
        for(let b=0;b<5;b++)ball(u+.071*r*Math.sin(b*1.26),h+y+.07*r,v+.071*r*Math.cos(b*1.26),.08*r,.08*r,.08*r,c);
      }
    }
  }
  const lamps=[];
  function lantern(x,y,z,s,c){
    piece('lamp',V(x,y,z),c,V(s*.331,s*.39,s*.331));
    for(let k of [-1,1]){
      rod([x,y+.331*k*s,z],[x,y+.42*k*s,z],.157*s,wood);
      rod([x,y+.339*k*s,z],[x,y+.36*k*s,z],.185*s,gold);
      piece('ring',V(x,y+k*.25*s,z),0xffc36c,V(.26*s,.26*s,.23*s),Q.setFromAxisAngle(V(1,0,0),Math.PI/2));
    }
    rod([x,y-.41*s,z],[x,y-.72*s,z],.032*s,gold);ball(x,y-.554*s,z,.068*s,.074*s,.068*s,red);
    lamps.push(V(x,y,z));
  }
  function column(x,z,h){
    rod([x,.1,z],[x,h,z],.107,wood);
    box(x,.28,z,.39,.33,.39,stone);box(x,.49,z,.32,.105,.32,stone);
    for(let a of [h-.49,h-.35,h-.13,.66,.78])rod([x,a,z],[x,a+.049,z],.123,gold);
    ball(x,h+.1,z,.135,.206,.135,gold);
    box(x,h-.18,z,.39,.082,.39,0x344945);
  }
  const hues=[0xe83b22,0xffac39,0xcd2c1e,0xf45a26];
  for(let i=0;i<=6;i++){
    let x=(i-3)*9.4;
    for(let z of [1.61,9.42])if(i%2===0)column(x,z,4.77);
    if(i%2!==0)continue;
    for(let j=0;j<12;j++){
      let a=j/12,b=(j+1)/12,y=r=>4.65-Math.sin(Math.PI*r)*.55;
      rod([x,y(a),1.61+a*7.81],[x,y(b),1.61+b*7.81],.022,bark);
      if(j%3===1)lantern(x,y(a)-.41,1.61+a*7.81,.81,hues[(i+j)%4]);
    }
  }
  for(let [line,z]of [1.61,9.42].entries()){
    for(let i=0;i<3;i++){
      let x=-28.2+i*18.8;
      for(let j=0;j<24;j++){
        let f=a=>[x+a*18.8,4.61-1.04*Math.sin(Math.PI*a),z];
        let a=f(j/24),b=f((j+1)/24);rod(a,b,.018,bark);
        if(j%3===2)lantern(a[0],a[1]-.397,z,.92,hues[(j+line)%4]);
        if(j%3===0&&j>0){
          let c=[0x226265,0xb03626,0xe0a764][(j/3+line)%3];
          box(a[0],a[1]-.17,z,.28,.34,.014,c,.13);
          box(a[0],a[1]-.3,z-.024,.27,.034,.018,gold,.13);
        }
      }
    }
  }
  // Wood market stalls, layered canopies, candied fruit, citrus and planted peonies.
  for(let [i,x]of [-22,-13,-4,5,16,24].entries()){
    let z=11.34,c=[0x2f5553,0xae4327,0x456866,0x99422f,0x356363,0xa2492c][i];
    box(x,.57,z,4.24,.85,1.33,wood);box(x,1.02,z,4.41,.121,1.51,0xb36b3b);
    for(let u of [-1,1]){
      box(x+u*2,.45,z-.69,.1,.9,.08,gold);
      rod([x+2*u,.12,z],[x+2*u,3.46,z],.085,bark);
      lantern(x+u*1.86,2.24,z-.93,.71,0xff6038);
    }
    for(let k=-5;k<=5;k++){
      let cl=k%2?c:new T.Color(c).multiplyScalar(1.41);
      for(let s of [-1,1])box(x+k*.427,3.107,z+s*.63,.43,.09,1.47,cl,s*.45);
      box(x+k*.427,2.65,z-1.251,.427,.31,.067,cl);
      box(x+k*.427,2.515,z-1.256,.431,.027,.071,gold);
    }
    for(let u of [-1.23,0,1.23]){
      if(i%3===1){
        planter(x+u,1.08,z,.89);continue;
      }
      piece('pot',V(x+u,1.195,z),0xc98b46,V(.46,.222,.46));
      rod([x+u,1.287,z],[x+u,1.337,z],.488,bark);
      if(i%3===0){
        for(let j=0;j<28;j++){
          let a=j*2.41,r=.414*Math.sqrt(j/28);
          ball(x+u+r*Math.sin(a),1.58-r*.58,z+r*Math.cos(a),.108,.093,.105,[0xffbc42,0xf0762c,0xaec451][(j+i)%3]);
        }
      }else for(let k=-2;k<=2;k++){
        rod([x+u,1.29,z],[x+u+k*.225,2.14,z],.013,0xeac482);
        for(let j=0;j<5;j++)ball(x+u+k*(.114+j*.026),1.71+j*.104,z,.065,.065,.065,0xda341d);
      }
    }
  }
  finish();
  const dot=TCanvasBloom(T);
  const lightPool=new T.PlaneGeometry(1,1), glow=new T.InstancedMesh(lightPool,new T.MeshBasicMaterial({map:dot,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:0xff8138}),lamps.length);
  root.add(glow);
  const wash=new T.InstancedMesh(lightPool,glow.material.clone(),lamps.length);
  wash.material.color.setHex(0xff9a56);root.add(wash);
  lamps.forEach((p,i)=>wash.setMatrixAt(i,m.compose(V(p.x,.133,p.z),Q.setFromAxisAngle(V(1,0,0),-Math.PI*.5),V(3.6,3.6,1))));
  const pulse=V(2.4,2.4,1);
  return (night,t)=>{
    body.emissiveIntensity=.25+night*.98;
    glow.material.opacity=.17+.47*night;wash.material.opacity=night*.42;
    lamps.forEach((p,i)=>glow.setMatrixAt(i,m.compose(p,Kn.quaternion,pulse)));glow.instanceMatrix.needsUpdate=true;
  };
}
function TCanvasBloom(T){
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  for(let [s,a]of [[0,1],[.17,.76],[.33,.38],[.6,.088],[1,0]])g.addColorStop(s,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c);
}

// The keepsake has a ribbed silk shade, brass hoops and a knotted tassel.
function silkLamp(T,dye){
  const group=new T.Group(),paper=new T.MeshBasicMaterial({color:dye}),trim=new T.MeshStandardMaterial({color:0xffc763,emissive:0x8f4910,roughness:.48}),
  wood=new T.MeshStandardMaterial({color:0x692623}),silk=new T.MeshBasicMaterial({color:0xf74926});
  function add(g,m,y=0){let v=new T.Mesh(g,m);group.add(v);v.position.y=y;return v}
  add(new T.CylinderGeometry(.169,.154,.278,8,1,false,Math.PI/8),paper);
  const cap=new T.CylinderGeometry(.176,.178,.034,8,1,false,Math.PI/8),ridge=new T.CylinderGeometry(.004,.004,.3,4);
  for(let side of [-1,1]){
    add(cap,wood,side*.155);
    const band=add(cap,trim,side*.139);band.scale.y=.29;
    add(new T.CylinderGeometry(side>0?.06:.135,side>0?.135:.06,.052,8),trim,side*.19);
  }
  for(let j=0;j<8;j++){
    const r=(j+.5)*Math.PI*.25,x=Math.sin(r),z=Math.cos(r);
    const p=add(ridge,trim);p.position.set(x*.161,0,z*.161);p.rotation.z=-x*.052;p.rotation.x=z*.052;
  }
  add(new T.CylinderGeometry(.012,.012,.09,7),trim,-.247);
  add(new T.SphereGeometry(.035,8,6),silk,-.267);
  add(new T.CylinderGeometry(.016,.045,.127,9),silk,-.348);
  add(new T.CylinderGeometry(.009,.009,.22,6),wood,.303);
  const halo=new T.Sprite(new T.SpriteMaterial({map:TCanvasBloom(T),opacity:.61,color:dye,depthWrite:false,blending:T.AdditiveBlending}));
  halo.scale.setScalar(1.19);group.add(halo);
  return {group,color:(c,art)=>{
    if(!paper.map){
      paper.map=new T.CanvasTexture(art);paper.map.colorSpace=T.SRGBColorSpace;
      paper.map.wrapS=T.RepeatWrapping;paper.map.repeat.x=4;
      paper.map.anisotropy=4;paper.needsUpdate=true;
    }else{paper.map.image=art;paper.map.needsUpdate=true}
    paper.color.setHex(c).lerp(new T.Color(0xffffff),.6).multiplyScalar(1.55);halo.material.color.setHex(c)
  }};
}
function marketFete(T,root){
  const V=(...p)=>new T.Vector3(...p),spheres=7,n=102,plumes=new T.BufferGeometry(),pos=new Float32Array(n*spheres*3),cols=new Float32Array(pos.length);
  plumes.setAttribute('position',new T.BufferAttribute(pos,3));plumes.setAttribute('color',new T.BufferAttribute(cols,3));
  const tex=TCanvasBloom(T);
  const sparks=new T.Points(plumes,new T.PointsMaterial({size:1.79,vertexColors:true,map:tex,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  sparks.frustumCulled=false;root.add(sparks);
  const count=65,sky=new T.InstancedMesh(new T.CylinderGeometry(.39,.235,.817,8),new T.MeshBasicMaterial(),count),matrix=new T.Matrix4(),
   halos=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),count);
  sky.frustumCulled=halos.frustumCulled=false;root.add(sky,halos);
  const dyes=[0xff863a,0xffc74c,0xff5536,0xffe3a1],accents=[0xffc556,0xfe8075,0xfbc37a,0x76e4db,0xff9758,0xffcd73,0xff826a];
  for(let j=0;j<count;j++){let hue=new T.Color(dyes[j%4]);sky.setColorAt(j,hue);halos.setColorAt(j,hue)}
  const pm=V(),size=V(),q=new T.Quaternion(),co=new T.Color();
  return (time,t,night)=>{
    let active=time>=0;
    sparks.visible=active;sky.visible=halos.visible=active||night>.26;
    if(sky.visible)for(let i=0;i<count;i++){
      const k=(t*.664+17.01*i)%23;
      let s=Math.min(1,k/3,(23-k)/4)*(active?1:night*.76);
      pm.set(Math.sin(i*142.237)*41+4+Math.sin(t*.5+i),7.5+k,-15-Math.sin(i)*5-(i%8)*3.4);
      sky.setMatrixAt(i,matrix.compose(pm,q,size.setScalar(s)));halos.setMatrixAt(i,matrix.compose(pm,Kn.quaternion,size.setScalar(s*4.33)));
    }
    halos.instanceMatrix.needsUpdate=sky.instanceMatrix.needsUpdate=true;
    if(!active)return;
    for(let j=0;j<spheres;j++){
      let a=(time+7.7-j*1.03)%7.7,h=14+Math.cos(23*j)*3,x=7+Math.sin(j*32.14)*17,z=-27-5*Math.cos(j*34);
      let radius=6.3*(1-Math.exp(-2.42*a));
      co.setHex(accents[j]);
      for(let i=0;i<n;i++){
        const v=1-2*(i+.5)/n,b=Math.sqrt(1-v*v),u=i*2.4+j*.37,f=3*(j*n+i),r=radius*(.91+.09*Math.cos(i*34));
        let lum=Math.max(0,1-a*.42)*(.82+.3*Math.sin(i*3.73+t*22))*2.2;
        pos[f]=x+b*r*Math.sin(u);pos[f+1]=h+v*r-.82*a*a;pos[f+2]=z+b*r*Math.cos(u);
        cols[f]=co.r*lum;cols[f+1]=co.g*lum;cols[f+2]=co.b*lum;
      }
    }
    plumes.attributes.position.needsUpdate=plumes.attributes.color.needsUpdate=true;
  }
}
