// Miniatures use the placed park geometry. The split into timber, beams
// and roof is an explanatory model, not a construction sequence.
function buildForecourt(T,root,units,floor){
  const {PI,cos,sin}=Math;
  const V=(x,y,z)=>new T.Vector3(x,y,z),normal=V(),point=V(),rgb=new T.Color();
  const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,9,6),post=new T.CylinderGeometry(1,1,1,12);
  const walnut=0x58291d,lacquer=0x82291c,ink=0x193c41,jade=0x3e7870,gold=0xe7b960,brass=0xae7430;
  const wood=new T.MeshLambertMaterial({vertexColors:true,emissive:0x150c09});
  const light=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff852a});
  function batch(){
    const pts=[],norm=[],colors=[],faces=[];
    function add(shape,c,x,y,z,w,h,d,angle=0,tilt=0){
      const q=new T.Quaternion().setFromEuler(new T.Euler(0,angle,tilt,'YXZ'));
      const offset=pts.length/3,{position,normal:n}=shape.attributes;
      rgb.setHex(c);
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i);point.set(point.x*w,point.y*h,point.z*d).applyQuaternion(q);
        normal.fromBufferAttribute(n,i);normal.set(normal.x/w,normal.y/h,normal.z/d).normalize().applyQuaternion(q);
        pts.push(x+point.x,y+point.y,z+point.z);
        norm.push(normal.x,normal.y,normal.z);colors.push(rgb.r,rgb.g,rgb.b);
      }
      if(shape.index){for(const k of shape.index.array)faces.push(offset+k)}
      else for(let k=0;k<position.count;k++)faces.push(offset+k);
    }
    function finish(parent,name,mat=wood){
      const g=new T.BufferGeometry();
      for(const [key,values] of [['position',pts],['normal',norm],['color',colors]])
        g.setAttribute(key,new T.Float32BufferAttribute(values,3));
      g.setIndex(faces);g.computeBoundingSphere();
      const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;parent.add(m);return m;
    }
    return {add,box:(...args)=>add(cube,...args),finish};
  }
  function lantern(b,l,x,y,z,k=1){
    b.add(post,brass,x,y+.47*k,z,.027*k,.44*k,.027*k);
    l.add(ball,0xffbb66,x,y,z,.249*k,.324*k,.249*k);
    for(const s of [-1,1]){
      b.add(post,walnut,x,y+s*.29*k,z,.146*k,.063*k,.146*k);
      b.add(post,gold,x,y+s*.26*k,z,.162*k,.022*k,.162*k);
    }
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      b.add(post,lacquer,x+.231*k*sin(a),y,z+.231*k*cos(a),.011*k,.275*k,.011*k);
    }
    b.add(post,gold,x,y-.363*k,z,.037*k,.086*k,.037*k);
    b.add(post,0xd1361f,x,y-.507*k,z,.028*k,.212*k,.028*k);
  }
  function panel(parent,map,x,y,z,w,h,angle=0){
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    m.position.set(x,y,z);m.rotation.y=angle;parent.add(m);return m;
  }
  function plaque(text){
    const c=document.createElement('canvas');c.width=864;c.height=300;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#112e3c';ctx.fillRect(0,0,864,300);
    ctx.strokeStyle='#eec17a';
    for(const d of [6,17,28]){
      ctx.lineWidth=d===17?7:2;ctx.strokeRect(d,d,864-2*d,300-2*d);
    }
    for(const s of [-1,1])for(const v of [-1,1]){
      const x=432+s*372,y=150+v*91;
      ctx.strokeRect(x-25,y-25,50,50);ctx.strokeRect(x-13,y-13,26,26);
    }
    ctx.fillStyle='#ffdc92';ctx.font='bold 182px brush, KaiTi, serif';
    ctx.textBaseline='middle';ctx.textAlign='center';
    [...text].reverse().forEach((a,i)=>ctx.fillText(a,432+(i-1)*208,166));
    return new T.CanvasTexture(c);
  }
  const boards=[];
  for(const [z,k,name] of [[56,1,'大宫门'],[0,.92,'二宫门']]){
    const group=new T.Group();group.position.set(0,.026,z);group.scale.set(z?1:1.0199,k,z?1:.90);
    root.add(group);
    const b=batch(),l=batch();
    // Painted beam ends frame the existing central opening. Keep a clear
    // passage through the leaves at every level of detail.
    for(const side of [-1,1]){
      const at=4.86*side;
      b.box(walnut,0,5.194,at,3.37,1.191,.195);
      b.box(brass,0,5.194,at+side*.088,3.285,1.124,.044);
      boards.push(panel(group,plaque(name),0,5.194,at+side*.113,3.21,1.054,side<0?PI:0));
      for(const sign of [-1,1]){
        const x=sign*2.07;
        b.box(ink,x,5.34,at,.29,.26,1.03);
        b.box(gold,x,5.22,at,.295,.038,1.06);
        lantern(b,l,x,4.57,at+side*.46,1.14);
        for(let j=0;j<4;j++){
          const u=sign*(3.02+j*1.76);
          b.box(jade,u,5.284,at,1.72,.35,.105);
          for(const t of [-1,1])b.box(gold,u,5.284+t*.165,at+side*.055,1.693,.023,.03);
          for(const t of [-1,0,1]){
            b.box(ink,u+t*.478,5.284,at+side*.072,.194,.194,.053,0,PI/4);
            b.box(gold,u+t*.478,5.284,at+side*.109,.109,.109,.04,0,PI/4);
          }
        }
      }
    }
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      const x=i*1.08,v=j*1.08;
      b.box(ink,x,4.871,v,1.068,.061,1.067);
      b.box(jade,x,4.836,v,.895,.031,.895);
      b.box(gold,x,4.815,v,.596,.019,.596,PI/4);
      b.box(ink,x,4.804,v,.545,.015,.545,PI/4);
      b.add(post,gold,x,4.789,v,.114,.024,.114);
    }
    b.finish(group,'彩梁与方格平棊');l.finish(group,'宫门纱灯',light);
  }

  const art=new T.TextureLoader().load('assets/images/forecourt.jpg');
  const rooms=[];
  for(const side of [-1,1]){
    const room=new T.Group();room.position.set(side*22.4,floor,38.1);
    room.name=side<0?'舆图馆':'木作馆';root.add(room);rooms.push(room);
    const b=batch(),l=batch();
    // Two-sided view along the east-west cross-axis, with exhibits off the path.
    for(let j=0;j<34;j++)for(let i=0;i<3;i++)
      b.box([0x90583a,0x955d39,0x815236,0x804832][(j*7+i)%4],(i-1)*1.728,.011,(j-16.5)*.456,1.723,.023,.448);
    for(const s of [-1,1]){
      for(const z of [-6.94,-2.1,2.1,6.94]){
        b.box(lacquer,s*2.45,1.47,z,.139,2.94,.157);
        b.box(gold,s*2.45,.336,z,.161,.052,.199);
      }
      b.box(walnut,0,2.785,s*4.54,5.15,.27,.229);
      b.box(jade,0,2.69,s*4.54,5.17,.089,.237);
      b.box(gold,0,2.618,s*4.54,5.17,.036,.251);
      for(const i of [-1,1])lantern(b,l,i*1.94,2.146,s*4.54,.74);
      for(let j=0;j<5;j++)b.box(ink,(j-2)*1.01,2.966,s*4.326,.063,.223,6.846);
    }
    function table(z,w,d,h){
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const x=sx*(w/2-.121),a=z+sz*(d/2-.128);
        b.box(walnut,x,h/2,a,.114,h,.114);
        b.box(brass,x,.099,a,.122,.091,.122);
        b.box(lacquer,x,h-.196,a,.156,.132,.154);
      }
      for(const [c,y,pad,r] of [[walnut,h-.144,-.19,.16],[gold,h-.086,-.089,.022],[lacquer,h-.046,0,.064],[0x916039,h-.009,.015,.024]])
        b.box(c,0,y,z,w+pad,r,d+pad);
      for(const sx of [-1,1])b.box(brass,sx*(w/2-.04),h+.004,z,.024,.01,d-.06);
      for(const sz of [-1,1])b.box(brass,0,h+.004,z+sz*(d/2-.04),w-.09,.01,.024);
    }
    table(-4.57,2.09,3.76,.726);
    table(4.58,1.49,3.05,.81);
    const desk=4.58;
    // Rolled plans, ink stone, brush rest, thread-bound books.
    for(let i=0;i<4;i++){
      const z=desk-.68+i*.165;
      b.add(post,0xe3cca2,.03,.908,z,.069,1.018,.069,0,PI/2);
      b.add(post,walnut,.03,.908,z,.038,1.143,.038,0,PI/2);
      b.add(post,i%2?jade:lacquer,.03,.908,z,.071,.08,.071,0,PI/2);
    }
    for(let j=0;j<4;j++){
      const y=.84+j*.064;
      b.box(0xf6e7bb,.141,y,desk+.79,.618,.052,.428,j*.052);
      b.box(ink,.141,y+.028,desk+.79,.63,.012,.44,j*.052);
    }
    b.box(0xf4dfa9,.194,1.074,desk+.85,.268,.009,.069,.156);
    b.add(post,0x302d29,-.354,.856,desk+.186,.169,.079,.169);
    b.add(post,0x161e1b,-.354,.9,desk+.186,.139,.021,.139);
    b.add(post,brass,.34,1.017,desk+.259,.089,.344,.089);
    for(let i=-2;i<=2;i++)b.add(post,walnut,.341+i*.024,1.201,desk+.259,.012,.55,.012,0,-i*.101);
    for(const s of [-1,1]){
      const z=s*7.61;
      b.box(walnut,0,1.442,z,3.97,2.74,.112);
      b.box(gold,0,1.477,z-s*.068,3.749,2.543,.041);
      b.box(ink,0,1.477,z-s*.081,3.699,2.495,.036);
      boards.push(panel(room,art,0,1.477,z-s*.104,3.51,2.34,s<0?0:PI));
    }
    b.finish(room,'木作 · 楠木条案、画轴与书册');l.finish(room,'配殿灯',light);
  }
  const models=forecourtModels(T,rooms,units,batch);
  const stream=forecourtWater(T,root,units[4]);
  for(const shape of [cube,post,ball])shape.dispose();
  return {update(t,night,x,z,mode){
    light.emissiveIntensity=.191+.957*night;
    for(const b of boards)b.material.color.setScalar(1-.32*night);
    for(const [i,g] of rooms.entries())g.visible=Math.hypot(x-g.position.x,z-g.position.z)<42;
    models(t,mode);stream(t,night,garden.season.value);
  }};
}

// Use coarse meshes on the map and fine tiles on the cutaway. Batch each
// moving component separately with no second scene or framebuffer.
function forecourtModels(T,rooms,units,batch){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x161109});
  function part(){
    const pos=[],normal=[],colors=[],indices=[];
    function append(src,m,faces){
      const tr=new T.Matrix3().getNormalMatrix(m),p=new T.Vector3(),cache=new Map();
      for(const id of faces){
        let i=cache.get(id);
        if(i===undefined){
          i=pos.length/3;cache.set(id,i);
          p.fromBufferAttribute(src.attributes.position,id).applyMatrix4(m);pos.push(p.x,p.y,p.z);
          p.fromBufferAttribute(src.attributes.normal,id).applyMatrix3(tr).normalize();normal.push(p.x,p.y,p.z);
          p.fromBufferAttribute(src.attributes.color,id);colors.push(p.x,p.y,p.z);
        }
        indices.push(i);
      }
    }
    function show(parent,label){
      const g=new T.BufferGeometry();
      for(const [k,data] of [['position',pos],['normal',normal],['color',colors]])
        g.setAttribute(k,new T.Float32BufferAttribute(data,3));
      g.setIndex(indices);g.computeBoundingSphere();
      const m=new T.Mesh(g,material);m.name=label;parent.add(m);return m;
    }
    return {append,show};
  }
  const east=new T.Group(),west=new T.Group();
  rooms[0].add(west);rooms[1].add(east);
  east.position.set(0,.75,-4.57);west.position.set(0,.777,-4.57);
  east.rotation.y=-Math.PI/2;
  // 1:12 in all dimensions. The lifted roof also stays below the hall beams.
  east.scale.setScalar(1/(12*.121));
  const gate=units[3],source=gate.lods[0].geometry,faces=source.index.array;
  const layers=[[],[],[]],pieces=[];
  for(let j=0;j<gate.counts[2];j+=3){
    const a=faces[j],b=faces[j+1],c=faces[j+2],attr=source.attributes.position;
    const low=Math.min(attr.getY(a),attr.getY(b),attr.getY(c));
    layers[low>=5.97?2:low>=4.83?1:0].push(a,b,c);
  }
  for(const [i,data] of layers.entries()){
    const layer=part();layer.append(source,new T.Matrix4().makeScale(.121,.121,.121),data);
    pieces.push(layer.show(east,['台基与柱网','额枋与梁架','屋面与脊饰'][i]));
  }
  // Thin members keep the timber frame legible at arm's length.
  const frame=batch();
  for(const z of [-.516,0,.516]){
    frame.box(0x184746,0,.623,z,2.32,.046,.06);
    for(const x of [-1.135,-.72,-.254,.254,.72,1.135]){
      frame.box(0x226155,x,.663,z,.112,.039,.178);
      frame.box(0xc19454,x,.692,z,.143,.024,.124);
    }
  }
  for(let j=-9;j<=9;j++)frame.box(0x883b29,j*.124,.713,0,.038,.037,1.37);
  pieces[1].add(frame.finish(east,'示意 · 檩与椽'));
  const blocks=part(),scale=.0241;
  const transform=new T.Matrix4().makeScale(scale,scale,scale)
    .multiply(new T.Matrix4().makeTranslation(662.7,0,-316.44));
  for(const [index,ids] of [[0,[5,6]],[1,[0]],[2,[0,2,3,11,13,14]]]){
    const unit=units[index];
    for(const id of ids){
      const g=(index===0&&id===6?gate:unit).lods[0].geometry;
      const m=new T.Matrix4().fromArray(unit.ms,16*id).premultiply(transform);
      blocks.append(g,m,g.index.array.subarray(0,unit.counts[0]));
    }
  }
  blocks.show(west,'大宫门至正大光明 · 院落位置');
  const tray=batch(),green=0x677352;
  const trunk=new T.CylinderGeometry(.009,.015,.119,6),crown=new T.IcosahedronGeometry(1,0);
  tray.box(0xbaa16f,0,-.025,0,1.89,.042,3.55);
  tray.box(0xe7d6ad,0,-.001,0,1.62,.009,3.46);
  for(const s of [-1,1]){
    tray.box(green,s*.268,.009,-.698,.277,.022,1.04);
    tray.box(green,s*.78,.011,.965,.118,.028,1.152);
    tray.box(0xad4a29,s*.69,.041,-.54,.027,.085,1.13);
    tray.box(0x5c5b52,s*.69,.089,-.54,.05,.021,1.13);
    for(let i=0;i<6;i++){
      const x=s*.818,z=.594+i*.156;
      tray.add(trunk,0x573622,x,.062,z,1,1,1);
      for(let j=0;j<3;j++){
        const a=i+2.4*j;
        tray.add(crown,[0x376048,0x67824c,0x899656][j],x+.024*Math.sin(a),.093+j*.031,z+.023*Math.cos(a),.049,.038,.052,a);
      }
    }
  }
  tray.box(0xf5ebd1,0,.005,0,.113,.014,3.469);
  tray.box(0x3b8380,0,.014,.535,1.889,.021,.216);
  for(const x of [-.137,0,.137])tray.box(0xe9d8b2,x,.037,.535,.101,.028,.29);
  trunk.dispose();crown.dispose();
  tray.finish(west,'御道 · 河与桥');
  const line=new T.MeshBasicMaterial({color:0xffbc37});
  const trace=new T.Mesh(new T.BoxGeometry(.036,.015,3.07),line);west.add(trace);
  const lantern=new T.Mesh(new T.SphereGeometry(.056,12,9),new T.MeshBasicMaterial({color:0xffee92}));
  west.add(lantern);
  let rise=0,from=0,last=0,start=-1;
  return (time,mode)=>{
    if(mode!==last){last=mode;from=rise;start=time}
    const phase=Math.min(1,(time-start)*1.1),ease=phase*phase*(3-2*phase);
    rise=from+((mode===1?1:0)-from)*ease;
    pieces[1].position.y=rise*.295;pieces[2].position.y=rise*.621;
    trace.visible=lantern.visible=mode===-1;
    if(trace.visible){
      const f=Math.min(1,((time-start)%6)/5.5);
      trace.scale.z=Math.max(.001,f);trace.position.set(0,.062,1.61-1.535*f);
      const z=1.61-3.07*f;
      const crest=Math.max(0,...[1.4,.048,-1.374].map(c=>1-Math.abs(z-c)*3.61));
      lantern.position.set(0,.105+.357*Math.sin(crest*Math.PI/2),z);
    }
  };
}

// Isolate just the outer gate (instance 6). Figure 61 suggests a broader,
// lower outline. Keep the stairs, column spacing and clear headroom intact.
// This is a perspective-based adjustment, not a measured historical height.
function shapeMainGate(T,units,scene){
  const base=units[0],slot=6,src=base.lods[2].geometry;
  const position=src.attributes.position.clone(),color=src.attributes.color.clone();
  for(let i=0;i<position.count;i++){
    const y=position.getY(i);
    if(y>6.03)position.setY(i,6.03+(y-6.03)*.75);
    if(y>1&&y<5.55&&Math.abs(position.getZ(i))>4.3&&Math.abs(position.getX(i))<9.7&&
       Math.round(Math.sqrt(color.getX(i))*255)===144)color.setXYZ(i,.54,.044,.021);
  }
  const lods=base.lods.map((old,i)=>{
    const g=new T.BufferGeometry();
    g.attributes={...src.attributes,position,color};
    g.setIndex(src.index);g.setDrawRange(0,base.counts[i]);g.boundingSphere=src.boundingSphere;
    const gate=new T.InstancedMesh(g,old.material,1);
    gate.instanceMatrix.setUsage(T.DynamicDrawUsage);
    gate.frustumCulled=false;gate.name='大宫门 · 图录 61';gate.visible=false;
    gate.castShadow=i>0;gate.receiveShadow=true;scene.add(gate);
    return gate;
  });
  const single={lods,ctr:[base.ctr[slot]],ms:base.ms.slice(slot*16,(slot+1)*16),
    num:1,counts:base.counts,tree:false};
  base.ctr=base.ctr.slice();
  base.ctr[slot]=new T.Sphere(new T.Vector3(0,-10000,0),0);
  units.push(single);
  // 院落组 5 只出现在前朝。保留三桥的石栏，岸上压顶取图 01 的朱色。
  const banks=units[5].lods[0].geometry.attributes;
  for(let i=0;i<banks.position.count;i++){
    const x=Math.abs(banks.position.getX(i)),z=banks.position.getZ(i)-59;
    if(x<8.84||x>42||z<15||z>24)continue;
    const y=banks.position.getY(i);
    if(y>.215&&y<1.39)banks.color.setXYZ(i,.44,.051,.021);
  }
  return single;
}

// Follow the existing channel vertices instead of drawing a straight strip
// across the bridge approaches. Bridge geometry still occludes the water.
function forecourtWater(T,root,district){
  forecourtStonework(T,root);
  const {position:p,color:c}=district.lods[0].geometry.attributes;
  const points=[],uv=[],faces=[];
  for(let i=0;i<p.count;i++){
    if(Math.round(Math.sqrt(c.getX(i))*255)!==46||Math.abs(p.getY(i)-.026)>.004)continue;
    const x=p.getX(i),z=p.getZ(i)-59;
    if(z<12||z>23)continue;
    const n=points.length/3;
    points.push(x,.036,z);uv.push(x,n%4<2?0:1);
    if(n%4===3)faces.push(n-3,n-2,n-1,n-1,n-2,n);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);
  const uniforms={t:{value:0},sun:{value:1},ice:{value:0}};
  const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
    vertexShader:`varying vec2 a;void main(){a=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 a;uniform float t,sun,ice;
      void main(){
        float x=a.x,y=a.y,s=t*(1.-ice);
        float v=sin(x*3.+y*26.+s*1.4+sin(7.*x+3.*y))+
          sin(8.*x-42.*y+1.7*s)+.68*cos(16.*x+49.*y-s);
        float rim=smoothstep(.0,.24,min(y,1.-y));
        float k=rim*(.51+.16*v);
        vec3 c=mix(vec3(.024,.081,.076),vec3(.162,.367,.348),k);
        c+=vec3(.49,.42,.32)*smoothstep(2.23,2.66,v)*rim;
        c=mix(c,vec3(.48,.636,.68)+v*.026,ice);
        gl_FragColor=vec4(c*sun,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const water=new T.Mesh(g,mat);water.name='门前水道 · 随岸起波';root.add(water);
  return (time,night,season)=>{
    uniforms.t.value=time;uniforms.sun.value=1-night*.84;uniforms.ice.value=season===3?1:0;
  };
}

// The three bridge railings already exist in the district mesh. Follow the
// original post lines and the slight offset between the middle and side spans.
function forecourtStonework(T,root){
  const {batch,V}=gardenCraft(T),mould=batch(),{box,rod}=mould;
  const warm=0xcec5ae,edge=0xe1dac9,shadow=0xaba490;
  // The two side bridges have different widths and are staggered along
  // the channel. Values are the centres of the existing balustrade panels.
  const rows=[[-7.4106,16.7837],[-5.21,16.7837],[-2.4092,16.5408],
    [2.4092,16.5408],[5.161,16.213],[7.9895,16.213]];
  for(const [x,start] of rows){
    const step=1.4532;
    for(let i=0;i<7;i++){
      const z=start+i*step;
      box(warm,x,.41,z,.245,.144,.251);
      box(edge,x,.484,z,.268,.037,.267);
      box(shadow,x,1.147,z,.214,.036,.216);
      box(edge,x,1.17,z,.245,.034,.245);
      box(warm,x,1.268,z,.224,.035,.223);
      if(i===6)continue;
      const v=z+step*.5;
      box(shadow,x,.618,v,.151,.028,step-.18);
      box(edge,x,.643,v,.172,.033,step-.195);
      box(edge,x,.943,v,.176,.042,step-.192);
      box(warm,x,1.069,v,.155,.066,step-.182);
      for(const s of [-1,1]){
        // Only shallow mouldings. No assumed insignia or inscriptions.
        const a=x+s*.068;
        for(const dir of [-1,1]){
          const z0=v+.539*dir;
          box(edge,a,.791,z0,.023,.15,.024);
          box(edge,a,.791+.081*dir,v,.024,.021,1.068);
          for(const sign of [-1,1]){
            const y=.791+sign*.075;
            rod(warm,V(a,y,z0-.062*dir),V(a,y-.06*sign,z0),.016);
          }
        }
      }
    }
  }
  const relief=mould.finish(root);relief.name='御河 · 栏板线脚';
  relief.castShadow=true;
}
