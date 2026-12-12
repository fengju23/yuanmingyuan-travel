function kiteStall7(T,type=0){
  const root=new T.Group(),k=+!!type,heading=k?'云雀鸢坊':'春和纸行';
  root.name=heading;
  const {cos,sin,PI}=Math,tau=2*PI,half=PI/2,v=(x,y,z)=>new T.Vector3(x,y,z);
  const walnut=0x55281c,cherry=0x8d3824,wood=0xad5e30,reed=0xd2924e,light=0xf2c874,gold=0xffcf6c,cream=0xffe6ab,ink=0x162f35;
  const main=k?0x9d292d:0x155154,bright=k?0xe55830:0x248883,trim=k?0x4b2645:0x1a3d54;
  const rolls=[0xf9e0a4,0xc83238,0x52a589,0xec8853,0x365c8c,0xf2c654,0xa75585];
  const col=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial(),rows=new Map(),obj=new T.Object3D(),up=v(0,1,0);
  const shape={box:new T.BoxGeometry(),pipe:new T.CylinderGeometry(1,1,1,12),line:new T.CylinderGeometry(1,1,1,6,1,true),
    bowl:new T.CylinderGeometry(1,.61,1,14),ball:new T.SphereGeometry(1,10,7),taper:new T.CylinderGeometry(.08,1,1,8)};
  function put(id,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,mat=col){
    const key=id+mat.id;if(!rows.has(key))rows.set(key,{id,mat,list:[]});
    obj.position.set(x,y,z);obj.scale.set(w,h,d);
    if(typeof rx==='number')obj.rotation.set(rx,ry,rz,'YXZ');else obj.quaternion.copy(rx);
    obj.updateMatrix();rows.get(key).list.push([obj.matrix.clone(),new T.Color(c)]);
  }
  const box=(...a)=>put('box',...a),pipe=(c,x,y,z,r,h,rx=0,rz=0)=>put('pipe',c,x,y,z,r,h,r,rx,0,rz),
    ball=(c,x,y,z,r,h=r,d=r)=>put('ball',c,x,y,z,r,h,d);
  function bar(c,x,y,z,X,Y,Z,r){
    const delta=v(X-x,Y-y,Z-z),l=delta.length();
    put('line',c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,l+.003,r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
  }
  function panel(x,y,z,width,height,cvw,cvh,paint){
    const cv=document.createElement('canvas');cv.width=cvw;cv.height=cvh;
    const c=cv.getContext('2d');c.lineCap='round';c.lineJoin='round';paint(c);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshLambertMaterial({map,alphaTest:.34,side:T.DoubleSide,emissive:0x444444,emissiveMap:map}));
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  function seal(g,x,y,r){
    g.save();g.translate(x,y);g.scale(r,r);
    for(let i=0;i<8;i++){
      g.rotate(PI/4);g.fillStyle=i%2?'#ffde97':'#f5ac52';
      g.beginPath();g.ellipse(0,-.48,.175,.48,0,0,tau);g.fill()
    }
    g.beginPath();g.arc(0,0,.28,0,tau);g.fillStyle='#a82d25';g.fill();g.restore();
  }
  // Posts and frame, with side screens and decorative braces.
  box(walnut,0,.003,0,4.02,.052,2.18);
  for(let i=0;i<9;i++)box(i%2?0x885036:0x925434,0,.034,-.96+i*.24,4,.02,.234);
  for(const d of [-1,1]){
    for(const z of [-.94,.94]){
      const x=d*1.89;
      pipe(walnut,x,1.28,z,.068,2.56);
      pipe(cherry,x,1.27,z,.073,1.91);
      pipe(0x526266,x,.105,z,.118,.2);
      for(let h of [.22,.3,1.99,2.07,2.32,2.4])pipe(h===2.4?bright:gold,x,h,z,.083,.032);
      bar(cherry,x,2.05,z,x-d*.49,2.5,z,.05);
      box(walnut,x-d*.19,2.31,z,.31,.08,.11);
    }
    for(let h of [.26,.72,2.38])box(cherry,d*1.89,h,0,.09,.1,1.94);
    for(let i=0;i<11;i++)box(wood,d*1.89,.48,-.8+i*.16,.048,.46,.081);
  }
  for(let h of [.24,1.03,2.41])box(walnut,0,h,-.94,3.8,.094,.118);
  for(let i=0;i<23;i++)box(i%2?wood:cherry,-1.76+i*.16,.61,-.94,.151,.86,.048);
  for(let i=0;i<13;i++){
    let x=-1.68+i*.28;
    box(wood,x,1.72,-.94,.023,1.32,.024);
    for(const d of [-1,1])bar(reed,x,2.06,-.933,x+d*.137,2.34,-.93,.013);
  }
  box(wood,0,1.26,-.94,3.76,.037,.041);
  box(wood,0,2.02,-.94,3.76,.037,.041);
  // Curved textile awning, scalloped valance and hanging signboard.
  for(let i=0;i<=12;i++){
    const t=i/12,z=(t-.5)*2.55;
    const h=2.55+.48*Math.sin(PI*t);
    if(i%3===0)bar(walnut,-2.084,h-.052,z,2.084,h-.052,z,.049);
    if(i===12)break;
    const H=2.55+.48*Math.sin(PI*(i+1)/12),len=Math.hypot(H-h,2.55/12);
    for(let j=0;j<11;j++){
      const x=(j-5)*.39;
      box(j%2?bright:main,x,(h+H)/2,z+2.55/24,.391,.032,len+.006,-Math.atan2(H-h,2.55/12));
      box(light,x-.182,(h+H)/2+.018,z+2.55/24,.012,.005,len+.006,-Math.atan2(H-h,2.55/12));
    }
  }
  for(const d of [-1,1]){
    pipe(walnut,d*2.03,2.596,0,.04,2.59,half);
    ball(gold,d*2.03,2.596,1.3,.061);
  }
  panel(0,2.424,1.297,4.29,.292,1408,96,g=>{
    for(let i=0;i<11;i++){
      g.save();g.translate(i*128,0);
      g.beginPath();g.moveTo(0,0);g.lineTo(128,0);g.lineTo(128,52);g.bezierCurveTo(105,102,23,102,0,52);g.closePath();
      g.fillStyle=k?(i%2?'#d85630':'#8a2133'):(i%2?'#227c7b':'#104956');g.fill();
      g.strokeStyle='#ffe1a6';g.lineWidth=4;g.stroke();
      seal(g,64,39,28);g.restore();
    }
  });
  box(walnut,0,2.292,1.345,1.69,.476,.073);
  panel(0,2.292,1.386,1.645,.435,900,236,g=>{
    g.fillStyle=k?'#552041':'#102f43';g.fillRect(0,0,900,236);
    g.strokeStyle='#f0bb67';g.lineWidth=6;g.strokeRect(7,7,886,222);
    g.lineWidth=2;g.strokeRect(17,17,866,202);g.fillStyle='#fff0b2';
    g.font='131px brush,KaiTi,STKaiti,serif';g.textAlign='center';g.textBaseline='middle';
    [...heading].forEach((s,i)=>g.fillText(s,209+i*161,118,158));
    seal(g,72,118,35);seal(g,828,118,35);
  });
  for(const d of [-1,1]){
    const x=1.57*d;
    bar(gold,x,2.48,1.15,x,2.04,1.15,.009);
    put('ball',k?0xf35e26:0xff9746,x,1.972,1.15,.16,.217,.16,0,0,0,lit);
    for(let h of [1.768,2.175]){
      pipe(walnut,x,h,1.15,.101,.049);pipe(gold,x,h+.012,1.15,.105,.011);
    }
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      for(let j=0;j<6;j++){
        const q=(j+.5)*PI/7,p=q+PI/7;
        bar(gold,x+.162*cos(a)*sin(q),1.972+.22*cos(q),1.15+.162*sin(a)*sin(q),
          x+.162*cos(a)*sin(p),1.972+.22*cos(p),1.15+.162*sin(a)*sin(p),.005);
      }
    }
    ball(gold,x,1.688,1.15,.041);
    put('bowl',0xaf2223,x,1.572,1.15,.037,.16,.037,Math.PI);
  }
  // Front counter; leave its middle clear to see hand gestures.
  box(cherry,0,.43,.77,3.46,.79,.59);
  box(walnut,0,.85,.77,3.66,.084,.7);
  box(wood,0,.896,.77,3.64,.012,.686);
  box(gold,0,.846,1.128,3.65,.014,.01);
  box(main,0,.494,1.073,3.424,.562,.03);
  for(let x of [-1.65,-.59,.59,1.65])box(reed,x,.488,1.097,.036,.561,.027);
  for(let y of [.229,.75])box(light,0,y,1.102,3.33,.02,.017);
  for(let u=-1;u<=1;u++)for(let i=0;i<8;i++){
    const a=i*PI/4;
    put('ball',i%2?gold:light,u*1.12+.16*cos(a),.495+.111*sin(a),1.106,.134,.029,.012,0,0,a);
  }
  const hanging=[];
  function stack(x,z,n,w){
    for(let i=0;i<n;i++){
      let a=.08*sin(i*.93);
      box(rolls[i%7],x,.914+.024*i,z,w,.023,.395,0,a);
      box(i%2?light:cream,x,.908+.024*i,z,w+.002,.004,.396,0,a);
    }
  }
  function thread(x,y,z,i,size){
    const s=size,h=.24*s;
    pipe(rolls[i%7],x,y+h/2,z,.091*s,h);
    for(let j of [0,1])pipe(j?reed:wood,x,y+.013*s+j*(h-.026*s),z,.108*s,.026*s);
    pipe(walnut,x,y+h/2,z,.031*s,h+.072*s);
    for(let j=1;j<6;j++)pipe(j%2?light:cream,x,y+j*h/6,z,.093*s,.006*s);
  }
  if(!k){
    stack(-.8,.748,7,.636);
    const x=-1.48,z=.75;
    put('bowl',reed,x,1.057,z,.239,.31,.239);
    for(let i=0;i<6;i++)pipe(i%5?wood:walnut,x,.927+.056*i,z,.169+i*.015,.015);
    for(let i=0;i<15;i++){
      const a=i*tau/15;
      bar(light,x+.161*sin(a),.929,z+.161*cos(a),x+.246*sin(a),1.207,z+.246*cos(a),.008);
    }
    pipe(walnut,x,1.214,z,.233,.009);
    for(let i=0;i<8;i++){
      const a=i*tau/7,X=x+(i===7?0:.164)*sin(a),Z=z+(i===7?0:.164)*cos(a),h=.218+.071*sin(i*5)+.13*(i===7);
      pipe(rolls[i%7],X,1.211+h/2,Z,.063,h);
      pipe(walnut,X,1.212+h,Z,.041,.005);
      pipe(cream,X,1.181+h,Z,.064,.013);
    }
    for(let i=0;i<6;i++){
      const a=.601+i%3*.285,b=i<3?.63:.925;
      put('bowl',cream,a,.958,b,.123,.111,.123);
      pipe(0x175876,a,1.008,b,.125,.016);
      pipe(rolls[i+1],a,1.017,b,.106,.011);
    }
    pipe(ink,1.52,1.025,.71,.118,.246);
    for(const y of [.92,1.106,1.141])pipe(gold,1.52,y,.71,.122,.015);
    for(let i=-2;i<=2;i++){
      const X=1.52+i*.074,Z=.718+.062*cos(2*i),Y=1.418+.056*cos(4.7*i);
      bar(wood,1.52,1.03,.71,X,Y,Z,.013);
      ball(ink,X,Y,Z,.022,.047);put('taper',cream,X,Y+.064,Z,.021,.113,.021,0,0,-.18*i);
    }
    for(let d of [-1,1])for(let i=0;i<5;i++){
      const x=d*1.16,y=1.293+.144*i;
      pipe(rolls[(i+(d>0?1:2))%7],x,y,-.734,.069,1.034,0,half);
      for(let j of [-1,1])pipe(light,x+j*.352,y,-.734,.073,.043,0,half);
    }
    for(let d of [-1,1]){
      box(cherry,d*1.16,1.198,-.74,1.137,.057,.307);
      for(let j of [-1,1])box(walnut,d*1.16+j*.51,1.621,-.62,.036,.85,.04);
    }
  }else{
    bar(wood,-1.87,2.369,-.085,1.87,2.369,-.085,.027);
    for(let d of [-1,1]){
      const toy=makeKite7(T,d<0?0:1);
      toy.root.position.set(d*1.094,1.802,-.085);toy.root.scale.setScalar(.631);
      bar(cream,d*1.094,2.37,-.085,d*1.094,1.803,-.085,.006);
      root.add(toy.root);hanging.push({toy,d});
    }
    stack(-1.309,.759,4,.667);
    for(let j=0;j<3;j++){
      const x=-1.312+.149*j;
      pipe(rolls[4+j],x,1.072,.749,.073,.456,half);
      pipe(light,x,1.072,.749,.075,.055,half);
      pipe(cream,x,1.072,.981,.065,.012,half);
      pipe(walnut,x,1.072,.989,.033,.009,half);
    }
    thread(-.723,.902,.77,1,1.2);
    for(let i=0;i<8;i++)thread(.62+i%4*.269,.902,i<4?.618:.935,i,i<4?1.24:.818);
  }
  for(const {id,mat,list} of rows.values()){
    const batch=new T.InstancedMesh(shape[id],mat,list.length);
    list.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)});
    batch.receiveShadow=true;batch.castShadow=mat!==lit;root.add(batch);
  }
  function update(t,night=0){
    lit.color.setScalar(.91+.67*night);
    for(const {toy,d} of hanging){
      toy.root.rotation.y=-d*.146+.135*sin(t*1.18+d);
      toy.root.rotation.z=.054*sin(t*1.548+d);
      toy.update(t+d,.17);
    }
  }
  update(0);return {root,update};
}

function buildStrand7(T,spots,trees){
  const root=new T.Group(),V=(...a)=>new T.Vector3(...a),ground=([x,z],lift=0)=>V(x,mt.ground(x,z)+lift,z);
  root.name='福海南岸 · 春市';an.add(root);
  const crew=spots.slice(0,3).map((at,i)=>{
    const h=makePerson7(T,i);h.root.position.copy(ground(at));root.add(h.root);return h
  });
  const stalls=spots.slice(1,3).map((at,i)=>{
    const s=kiteStall7(T,i);s.root.position.copy(ground(at));root.add(s.root);return s;
  });
  // Soft ground contact for feet, canopies and flowering trees.
  const cv=document.createElement('canvas');cv.width=cv.height=96;
  const g=cv.getContext('2d'),shade=g.createRadialGradient(48,48,0,48,48,48);
  shade.addColorStop(0,'#211816e8');shade.addColorStop(.57,'#1a1919a0');shade.addColorStop(1,'#17161000');
  g.fillStyle=shade;g.fillRect(0,0,96,96);
  const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,opacity:.73,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const disk=new T.PlaneGeometry(1,1);
  function cast(p,w,d){
    const a=new T.Mesh(disk,shadow);a.position.copy(p);a.position.y+=.026;a.rotation.x=-Math.PI/2;a.scale.set(w,d,1);root.add(a);return a
  }
  const walker=cast(crew[0].root.position,1.16,.88);
  for(const s of stalls)cast(s.root.position,6.6,4.5);
  const peaches=trees.map((p,i)=>{
    const trunk=new T.Group();trunk.position.copy(ground(p,-.07));trunk.rotation.y=i*2.34;trunk.scale.setScalar([1.2,.9,1.05,.96][i]);
    root.add(trunk);cast(ground(p),5,4);return plantPeach(T,trunk,247+i*113)
  });
  const rope=new T.MeshLambertMaterial({color:0xa96732}),wood=new T.MeshLambertMaterial({color:0x7e3822});
  const tops=[[48.8,-98.1],[56.4,-98.32],[60.75,-98.33],[65.26,-98.33],[72.54,-98.5],[77.06,-98.5]];
  function post(x,z,h){
    const pole=new T.Mesh(new T.CylinderGeometry(.038,.063,h,9),wood);pole.position.set(x,h/2,z);root.add(pole);
    const fin=new T.Mesh(new T.SphereGeometry(.104,10,8),new T.MeshLambertMaterial({color:0xf0ad54}));fin.position.set(x,h,z);root.add(fin)
  }
  for(const [x,z]of tops)post(x,z,3.03);
  const p=[],c=[],streamers=[];
  for(const [i,j]of [[0,1],[1,2],[3,4]]){
    const [x,z]=tops[i],[xx,zz]=tops[j];
    const at=u=>V(x+u*(xx-x),2.97-2.18*u*(1-u),z+(zz-z)*u);
    const cable=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:10},(_,l)=>at(l/9))),25,.009,4,false),rope);
    root.add(cable);
    const n=Math.round((xx-x)/.52);
    for(let f=1;f<n;f++){
      const a=at((f-.3)/n),b=at((f+.3)/n),c0=at(f/n);
      const col=new T.Color([0xca4736,0xf9b658,0x2c9081,0xf8dfa9][(f+i)%4]);
      p.push(...a.toArray(),...b.toArray(),c0.x,c0.y-.43,c0.z);
      c.push(...col.toArray(),...col.toArray(),...col.clone().multiplyScalar(.7).toArray());
      streamers.push(c0);
    }
  }
  const flags=new T.BufferGeometry(),cloth=new T.Float32BufferAttribute(p,3);
  flags.setAttribute('position',cloth);flags.setAttribute('color',new T.Float32BufferAttribute(c,3));
  root.add(new T.Mesh(flags,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  const display=makeKite7(T,0);display.root.position.set(52.07,2.02,-98.04);display.root.scale.setScalar(.68);root.add(display.root);
  const rods=new T.Group();
  for(let j=-2;j<3;j++){
    const rod=new T.Mesh(new T.CylinderGeometry(.007,.006,.64,7),new T.MeshLambertMaterial({color:j%2?0xca8b46:0xffdc88}));
    rod.rotation.z=1.44+j*.106;rod.position.y=j*.014;rods.add(rod)
  }
  root.add(rods);
  const toys=[0,1,2].map(i=>{const toy=makeKite7(T,i);root.add(toy.root);toy.root.visible=false;return toy});
  const linePoints=new T.BufferAttribute(new Float32Array(33*3),3);
  const thread=new T.Line(new T.BufferGeometry().setAttribute('position',linePoints),new T.LineBasicMaterial({color:0xfff9da,transparent:true,opacity:.92}));
  thread.frustumCulled=false;root.add(thread);
  const ring=new T.Group();root.add(ring);
  for(const [r,d,color,opacity]of [[.87,.026,0xfff2a1,1],[.94,.012,0xffefa2,.84],[.87,.093,0xffab44,.19],[.87,.15,0xffa43c,.12]]){
    const halo=new T.Mesh(new T.TorusGeometry(r,d,5,68),new T.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false}));ring.add(halo)
  }
  const gold=new T.MeshBasicMaterial({color:0xffce50});
  for(let i=0;i<16;i++){
    const a=Math.PI*i/8,bead=new T.Mesh(new T.OctahedronGeometry(i%4?.046:.11),gold);
    bead.position.set(.94*Math.sin(a),.94*Math.cos(a),.02);bead.rotation.z=-a;bead.scale.y=1.7;ring.add(bead)
  }
  const vector=V(),tail=V(),hand=V();
  function reel(t,tip,y,dep){
    tip.getWorldPosition(tail);hand.set(80.15,y,-96);
    for(let i=0;i<=32;i++){
      const f=i/32,bow=4*f*(1-f);
      vector.copy(tail).lerp(hand,f);
      linePoints.setXYZ(i,vector.x+bow*Math.sin(t*1.8)*.12,vector.y-.052*dep*bow,vector.z+.05);
    }
    linePoints.needsUpdate=true;
  }
  function wind(t,season,n){
    walker.position.copy(crew[0].root.position);walker.position.y+=.024;
    for(const a of peaches)a(t,season,n);
    for(const s of stalls)s.update(t,n);
    for(let i=0;i<streamers.length;i++){
      const u=streamers[i],v=t*3.6+u.x*4;
      cloth.setXYZ(i*3+2,u.x-.074*Math.sin(v),u.y-.35-.06*Math.sin(v),u.z+.1+.13*Math.cos(v));
    }
    cloth.needsUpdate=true;
    display.root.rotation.z=.12+.07*Math.sin(t);display.update(t,.44);
  }
  return {crew,rods,root,ring,reel,thread,wind,toys};
}
