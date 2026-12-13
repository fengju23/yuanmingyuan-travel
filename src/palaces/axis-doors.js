// Reuse the five-bay prototype on the central axis, at Tianran Tuhua, Bitong, both forecourt wings and Qinzheng.
// Leave every other placement, including market shop 71, intact.
function openAxisHalls(T, scene, units) {
  const original = units[7];
  const titles = ['圆明园', '奉三无私', '九洲清晏', '天然图画', '碧桐书院', '听雨堂', '藏书斋', '舆图馆', '木作馆', ...qinNames, '坦坦荡荡', '茹古涵今', '西书斋', '东书斋', '长春仙馆', '静松堂', '照花堂', '武陵春色', '听涧堂', '看山堂'];
  const ids = [29, 30, 31, 34, 35, 36, 37, 3, 14, 38, 39, 40, 41, 22, 23, 24, 25, 26, 27, 28, 50, 51, 52];
  const source = original.lods[2].geometry;
  const index = source.index.array;
  const matrices = new Float32Array(ids.length * 16);
  const bounds = ids.map((id, i) => {
    matrices.set(original.ms.subarray(id * 16, id * 16 + 16), i * 16);
    return original.ctr[id];
  });

  // In park.bin, each LOD extends the same index buffer. These ranges are
  // complete panels, not the round columns or the carved bases beside them.
  // Ranges are in triangles: north plaster infill, south leaves, fine lattice.
  const cuts = [[156, 168], [1922, 2190], [20088, 20408]];
  const counts = [];
  const out = new index.constructor(index.length);
  let size = 0, cut = 0;
  for (let p = 0; p < index.length; p += 3) {
    if (cut < cuts.length && p === cuts[cut][1] * 3) cut++;
    if (cut >= cuts.length || p < cuts[cut][0] * 3) {
      out[size++] = index[p];
      out[size++] = index[p + 1];
      out[size++] = index[p + 2];
    }
    if (original.counts.includes(p + 3)) counts.push(size);
  }
  const openIndex = new T.BufferAttribute(out.subarray(0, size), 1);
  const lods = original.lods.map((old, level) => {
    const g = new T.BufferGeometry();
    g.attributes = source.attributes;
    g.setIndex(openIndex);
    g.setDrawRange(0, counts[level]);
    g.boundingSphere = source.boundingSphere;
    const mesh = new T.InstancedMesh(g, old.material, ids.length);
    mesh.name = '后湖九洲 · 通门';
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.castShadow = level > 0;
    mesh.receiveShadow = true;
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  });
  // Keep market.tag(), reflection data and instance IDs stable. The original
  // visibility loop skips these reserved slots by its distance test.
  original.ctr = original.ctr.slice();
  for (const id of ids) original.ctr[id] = new T.Sphere(new T.Vector3(0,-10000,0), 0);
  // Only the library has an occupied storey above the lower eaves.
  const library=ids.indexOf(23);
  ruLowerEaves(T,scene,units,lods,counts,matrices.slice(library*16,library*16+16),bounds[library]);
  bounds[library]=new T.Sphere(new T.Vector3(0,-10000,0),0);
  units.push({lods, ctr:bounds, ms:matrices, num:ids.length, counts, tree:false});

  // Bake the details once in the prototype's local dimensions. Share the
  // resulting geometry between all forty facades, with separate glowing silk.
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const Y = V(0,1,0), Z = V(0,0,1);
  const turn = (axis,a) => new T.Quaternion().setFromAxisAngle(axis,a);
  const cube = new T.BoxGeometry();
  const drum = new T.CylinderGeometry(1,1,1,10);
  const wire = new T.CylinderGeometry(1,1,1,5);
  const bead = new T.SphereGeometry(1,8,5);
  const ring = new T.TorusGeometry(.071,.012,5,14);
  const silk = new T.LatheGeometry([
    [.055,-.294],[.107,-.268],[.153,-.188],[.176,-.072],[.176,.072],
    [.153,.188],[.107,.268],[.055,.294]
  ].map(([r,h]) => new T.Vector2(r,h)),16);
  const red=0xa03422, lacquer=0x6d211e, dark=0x431f19, gold=0xe3aa51;
  const jade=0x327568, blue=0x143c48, paper=0xe6cb95, brass=0xad7834;
  const palette = new T.Color(), matrix = new T.Matrix4(), q0 = new T.Quaternion();
  const p = V(0,0,0), normal = V(0,0,0);
  function batch() {
    const points=[], normals=[], colors=[], indices=[];
    function add(shape,color,center,scale,q=q0) {
      matrix.compose(center,q,scale);
      palette.set(color);
      const offset=points.length/3, {position,normal:n}=shape.attributes;
      for (let i=0;i<position.count;i++) {
        p.fromBufferAttribute(position,i).applyMatrix4(matrix);
        normal.fromBufferAttribute(n,i).divide(scale).normalize().applyQuaternion(q);
        points.push(p.x,p.y,p.z);
        normals.push(normal.x,normal.y,normal.z);
        colors.push(palette.r,palette.g,palette.b);
      }
      for (const n of shape.index.array) indices.push(n+offset);
    }
    function mesh(material) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);
      g.computeBoundingSphere();
      const object=new T.Mesh(g,material);
      object.receiveShadow=true;
      return object;
    }
    return {add,mesh};
  }
  const carving=batch(), lanterns=batch();
  const box=(color,x,y,z,w,h,d,q)=>carving.add(cube,color,V(x,y,z),V(w,h,d),q);
  const bar=(color,a,b,r)=>{
    const v=b.clone().sub(a);
    carving.add(wire,color,a.clone().lerp(b,.5),V(r,v.length(),r),new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
  };
  const cap=(color,x,y,z,r,h)=>carving.add(drum,color,V(x,y,z),V(r,h,r*1.27));

  // One fixed screen and one open, hinged leaf on each jamb. The patterned
  // window is finished on both sides so it can be seen from the hall, too.
  function leaf(x,z,angle,w,open) {
    const rotation=turn(Y,angle);
    const point=(u,h,t)=>V(u,h,t).applyQuaternion(rotation).add(V(x,0,z));
    const strip=(c,u,h,t,a,b,d,slant=0)=>{
      const q=slant ? rotation.clone().multiply(turn(Z,slant)) : rotation;
      carving.add(cube,c,point(u,h,t),V(a,b,d),q);
    };
    strip(lacquer,0,2.275,0,w,3.09,.088);
    strip(paper,0,2.836,0,w-.076,1.548,.1);
    strip(red,0,1.34,0,w-.116,.901,.101);
    for (const s of [-1,1]) {
      strip(red,s*(w/2-.038),2.284,0,.072,3.111,.166);
      strip(gold,s*(w/2-.08),2.305,0,.013,2.926,.143);
    }
    for (const h of [.806,1.872,2.035,3.627,3.748]) {
      strip(red,0,h,0,w,.089,.162);
      strip(brass,0,h+.025,0,w,.012,.167);
    }
    for (let j=-1;j<=1;j++) strip(dark,j*(w-.15)/4,2.829,0,.02,1.505,.124);
    for (const h of [2.221,2.655,3.007,3.441]) strip(dark,0,h,0,w-.116,.024,.128);
    for (const h of [2.43,2.83,3.23]) {
      const a=Math.min(.222,w*.27);
      strip(jade,0,h,0,a,a,.134,Math.PI/4);
      strip(gold,0,h,0,a*.72,a*.72,.138,Math.PI/4);
      strip(blue,0,h,0,a*.53,a*.53,.142,Math.PI/4);
    }
    for (const t of [-1,1]) {
      const diam=Math.min(.32,w*.47);
      strip(brass,0,1.36,t*.055,diam,diam,.021,Math.PI/4);
      strip(lacquer,0,1.36,t*.067,diam*.8,diam*.8,.014,Math.PI/4);
      if (!open) continue;
      const u=Math.sign(x)*(w*.5-.172);
      carving.add(ring,gold,point(u,1.725,t*.114),V(1,1,1),rotation);
      carving.add(bead,gold,point(u,1.801,t*.092),V(.034,.041,.035));
    }
  }

  function lamp(x) {
    const z=4.558, y=3.643;
    bar(brass,V(x,4.53,z),V(x,y+.32,z),.017);
    box(dark,x,4.511,4.426,.063,.056,.396);
    lanterns.add(silk,0xff8541,V(x,y,z),V(1,1,1.27));
    for(const s of [-1,1]) {
      cap(dark,x,y+s*.297,z,.109,.05);
      cap(gold,x,y+s*.27,z,.118,.026);
      cap(brass,x,y+s*.338,z,.067,.042);
    }
    // Narrow silk ribs over the curved lantern body, and a jade bead above the fringe.
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      const dot=(r,h)=>V(x+r*Math.cos(a),y+h,z+1.27*r*Math.sin(a));
      const path=[dot(.11,-.27),dot(.17,-.16),dot(.181,.065),dot(.157,.188),dot(.11,.27)];
      for(let j=1;j<path.length;j++) bar(brass,path[j-1],path[j],.007);
    }
    carving.add(bead,jade,V(x,y-.391,z),V(.04,.05,.053));
    for(let i=-2;i<=2;i++) bar(i===0?gold:red,V(x,y-.42,z),V(x+i*.021,y-.674+.01*Math.abs(i),z),.011);
  }

  box(dark,0,.728,2.88,3.88,.075,.321);
  box(brass,0,.767,2.88,3.78,.013,.033);
  box(lacquer,0,4.117,2.88,3.89,.566,.236);
  for(const h of [3.89,4.267]) {
    box(red,0,h,2.88,3.85,.077,.323);
    box(gold,0,h,2.88,3.83,.017,.332);
  }
  for(let k=-6;k<=6;k++) {
    const x=k*.276;
    box(blue,x,4.078,2.88,.266,.284,.25);
    box(gold,x,4.078,2.88,.166,.166,.262,turn(Z,Math.PI/4));
    box(jade,x,4.078,2.88,.121,.121,.271,turn(Z,Math.PI/4));
  }
  for (const s of [-1,1]) {
    const hinge=s*1.313;
    box(dark,hinge,2.303,2.88,.114,3.166,.255);
    box(red,hinge,2.303,2.88,.083,3.166,.27);
    leaf(s*1.601,2.88,0,.562,false);
    leaf(s*1.435,3.552,-s*1.355,1.162,true);
    for(const h of [1.02,2.034,3.558]) cap(gold,hinge,h,3.023,.044,.153);
    // Stepped corner spandrels beneath the outer cross beam.
    for(let k=0;k<4;k++) {
      box(k%2?jade:blue,s*(1.589+.059*k),4.252-.077*k,4.16,.513-.118*k,.082,.147);
      box(brass,s*(1.589+.059*k),4.215-.077*k,4.16,.51-.118*k,.012,.153);
    }
    lamp(s*1.62);
  }
  const finish=new T.MeshPhongMaterial({vertexColors:true,specular:0x342517,shininess:22});
  const glow=new T.MeshPhongMaterial({vertexColors:true,emissive:0xff500d});
  const portal=carving.mesh(finish), lights=lanterns.mesh(glow);
  portal.castShadow=true;
  const stairs=batch();
  for (let i=0;i<4;i++) {
    const h=.68-i*.17,z=-4.856-i*.34;
    stairs.add(cube,0xbcb8a8,V(0,h*.5,z),V(3.96,h,.346));
    stairs.add(cube,0xddd5bd,V(0,h-.023,z-.113),V(3.96,.047,.14));
  }
  // One board faces south. The reverse is a painted timber backing rather
  // than mirrored lettering visible from inside.
  stairs.add(cube,dark,V(0,4.421,4.481),V(2.578,.936,.15));
  const northSteps=stairs.mesh(finish);
  northSteps.castShadow=true;
  function plaque(title) {
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=268;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#122f36';
    ctx.fillRect(0,0,1024,268);
    ctx.strokeStyle='#d59947';
    for(const [pad,width] of [[7,10],[18,2],[31,4]]) {
      ctx.lineWidth=width;
      ctx.strokeRect(pad,pad,1024-2*pad,268-2*pad);
    }
    for(const x of [1,-1]) for(const z of [1,-1]) {
      ctx.save();
      ctx.translate(x>0?0:1024,z>0?0:268);
      ctx.scale(x,z);
      ctx.strokeStyle='#f3ce7c';
      ctx.lineWidth=5;
      ctx.beginPath();
      ctx.moveTo(32,74);ctx.lineTo(67,74);ctx.lineTo(67,53);ctx.lineTo(46,53);
      ctx.lineTo(46,91);ctx.lineTo(83,91);ctx.lineTo(83,46);ctx.lineTo(148,46);
      ctx.stroke();
      ctx.restore();
    }
    ctx.font='bold 181px brush, KaiTi, STKaiti, serif';
    ctx.textAlign='center';ctx.textBaseline='middle';
    const text=Array.from(title).reverse(),spacing=text.length===4?202:230;
    const ink=ctx.createLinearGradient(0,38,0,220);
    ink.addColorStop(0,'#fff0a0');ink.addColorStop(.55,'#f3c365');ink.addColorStop(1,'#cb8847');
    ctx.fillStyle=ink;
    text.forEach((c,i)=>ctx.fillText(c,512+(i-(text.length-1)/2)*spacing,142));
    const texture=new T.CanvasTexture(canvas);
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    const board=new T.Mesh(new T.PlaneGeometry(2.538,.896),new T.MeshBasicMaterial({map:texture}));
    board.position.set(0,4.421,4.562);
    return board;
  }

  const halls=titles.map((title,i)=>{
    const group=new T.Group();
    group.name=title+' · 穿堂门与宫灯';
    group.applyMatrix4(new T.Matrix4().fromArray(matrices,i*16));
    const back=new T.Group();
    back.rotation.y=Math.PI;
    back.add(portal.clone(),lights.clone());
    const sign=plaque(title);
    group.add(portal.clone(),lights.clone(),back,northSteps.clone(),sign);
    scene.add(group);
    return {group,sign};
  });
  for(const template of [cube,drum,wire,bead,ring,silk]) template.dispose();
  return (camera,night,time=0)=>{
    glow.emissiveIntensity=.23+night*(.97+.045*Math.sin(3.3*time));
    for (const {group,sign} of halls) {
      group.visible=camera.position.distanceToSquared(group.position)<150*150;
      sign.material.color.setScalar(1-night*.26);
    }
  };
}
