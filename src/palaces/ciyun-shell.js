// Open only the octagonal tower on the north bank. Keep all dimensions in
// park.bin prototype space, including the gallery decks in ciyun-stair.js.
function openCiyunTower(T,scene,units) {
  const original=units[27],source=original.lods[2].geometry;
  const ms=original.ms.slice(0,16),ctr=[original.ctr[0]];
  // Half-open triangle ranges in the three cumulative LODs of the prototype.
  // Keep the plinth, two exterior staircases, outer fascias and roof brackets.
  const cuts=[
    [92,120],[152,180],                   // slab faces, not the moulded rims
    [732,1364],                           // upper storey posts
    [1524,1796],[2612,2884],[3700,6580],   // S/N leaves and enclosed upper bays
    [11146,11202],                        // solid undersides of the first two roofs
    [11438,11582],[11646,11790],[11998,12142],[14110,15518],
    [23806,24926],[26662,30046],          // balusters, plinths and collars
    [34590,35050],[36430,36890],[38270,43646],[43982,44686] // fine lattice
  ];
  const src=source.index.array,index=new src.constructor(src.length),counts=[];
  let size=0,cut=0;
  for(let i=0;i<src.length;i+=3) {
    if(cut<cuts.length && i===cuts[cut][1]*3)cut++;
    if(cut===cuts.length || i<cuts[cut][0]*3){
      index[size++]=src[i];index[size++]=src[i+1];index[size++]=src[i+2];
    }
    if(original.counts.includes(i+3))counts.push(size);
  }
  // The hidden tile ends used to run right through the stair opening. Pull
  // them back behind the new octagonal reveals without moving the outer roof.
  // Only this one placement gets a private position buffer.
  const position=source.attributes.position.clone();
  for(let i=0;i<position.count;i++) {
    const y=position.getY(i),lower=y>7.3&&y<8.44;
    if(!lower && !(y>13.8&&y<14.9))continue;
    const x=position.getX(i),z=position.getZ(i);
    const r=Math.max(Math.abs(x),Math.abs(z),(Math.abs(x)+Math.abs(z))*Math.SQRT1_2);
    const limit=lower?5.15:4.18;
    if(r>=limit || r<3)continue;
    const k=1+.67*(limit-r)/r;
    position.setXYZ(i,x*k,lower?Math.min(y,8.26):y,z*k);
  }
  const openIndex=new T.BufferAttribute(index.subarray(0,size),1);
  // 图录 07，图咏第 22 页。Deep grey-green tiled roofs with a warm finial.
  // park.bin stores squared channels. Share the new palette only among this
  // tower's LODs so the other five buildings keep their own original finish.
  const color=source.attributes.color.clone();
  for(let i=0;i<color.count;i++){
    if(position.getY(i)>22.69)continue;
    const r=Math.round(255*Math.sqrt(color.getX(i))),g=Math.round(255*Math.sqrt(color.getY(i)));
    if(r===219&&g===140)color.setXYZ(i,.079,.128,.125);
    if(r===182&&g===100)color.setXYZ(i,.041,.074,.073);
  }
  const lods=original.lods.map((old,level)=>{
    const g=new T.BufferGeometry();
    g.attributes={...source.attributes,position,color};
    g.setIndex(openIndex);
    g.setDrawRange(0,counts[level]);
    g.boundingSphere=source.boundingSphere;
    const mesh=new T.InstancedMesh(g,old.material,1);
    mesh.name='慈云普护 · 八面开阁';
    mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.castShadow=level>0;
    mesh.receiveShadow=true;
    mesh.visible=false;
    scene.add(mesh);
    return mesh;
  });
  original.ctr=original.ctr.slice();
  original.ctr[0]=new T.Sphere(new T.Vector3(0,-10000,0),0);
  units.push({lods,ctr,ms,num:1,counts,tree:false});

  const group=new T.Group();
  group.name='慈云普护 · 通门与悬廊';
  group.applyMatrix4(new T.Matrix4().fromArray(ms));
  scene.add(group);
  const red=0xa03927,lacquer=0x73231e,wood=0x4b231b,brass=0xae753a,gold=0xf3c576;
  const blue=0x173c49,jade=0x347467,pale=0x77aa87,stone=0xd4c9ae;
  const paint=new T.MeshLambertMaterial({vertexColors:true,emissive:0x100907});
  const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff6718});
  const V=(x,y,z)=>new T.Vector3(x,y,z),p=V(),n=V(),rgb=new T.Color();
  const cube=new T.BoxGeometry(),post=new T.CylinderGeometry(1,1,1,12);
  const hex=new T.CylinderGeometry(1,1,1,6),bud=new T.SphereGeometry(1,8,5);
  const axis=V(0,0,1),tan=Math.SQRT2-1;
  function repeat(geometry,material,count,name) {
    const obj=new T.InstancedMesh(geometry,material,count);
    obj.name=name;
    for(let i=0;i<count;i++)obj.setMatrixAt(i,new T.Matrix4().makeRotationY(2*Math.PI*i/count));
    obj.receiveShadow=true;
    group.add(obj);
    return obj;
  }
  // Build just one bay per pattern. The paired gates and eight gallery bays
  // are each instanced, with silk on a separate night-light material.
  function batch() {
    const points=[],normals=[],colors=[],indices=[];
    function add(shape,color,x,y,z,w,h,d,angle=0) {
      const {position,normal}=shape.attributes,base=points.length/3;
      rgb.set(color);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i).set(p.x*w,p.y*h,p.z*d);
        n.fromBufferAttribute(normal,i).set(n.x/w,n.y/h,n.z/d).normalize();
        if(angle){p.applyAxisAngle(axis,angle);n.applyAxisAngle(axis,angle);}
        points.push(p.x+x,p.y+y,p.z+z);
        normals.push(n.x,n.y,n.z);
        colors.push(rgb.r,rgb.g,rgb.b);
      }
      for(const i of shape.index.array)indices.push(base+i);
    }
    function face(color,a,b,c) {
      const base=points.length/3;
      rgb.set(color);
      n.subVectors(b,a).cross(p.subVectors(c,a)).normalize();
      for(const v of [a,b,c]){
        points.push(v.x,v.y,v.z);
        normals.push(n.x,n.y,n.z);
        colors.push(rgb.r,rgb.g,rgb.b);
      }
      indices.push(base,base+1,base+2);
    }
    function finish(material,count,name) {
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);
      repeat(g,material,count,name);
    }
    return {add,face,finish};
  }
  const gate=batch(),gallery=batch(),gateSilk=batch(),gallerySilk=batch();
  const box=(...args)=>gallery.add(cube,...args);
  const drum=(c,x,y,z,r,h)=>gallery.add(post,c,x,y,z,r,h,r);
  function lantern(frame,silk,x,top,z) {
    const y=top-.45;
    const cap=(c,h,r,d)=>frame.add(hex,c,x,y+h,z,r,d,r);
    cap(brass,.35,.018,.23);
    silk.add(hex,0xffab52,x,y,z,.163,.416,.163);
    for(const s of [-1,1]) {
      cap(wood,.225*s,.19,.039);
      cap(gold,.198*s,.172,.024);
      cap(brass,.256*s,.108,.025);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      frame.add(cube,lacquer,x+.162*Math.sin(a),y,z+.162*Math.cos(a),.018,.41,.018);
    }
    cap(jade,-.301,.044,.065);
    cap(gold,-.345,.032,.039);
    cap(red,-.441,.033,.173);
  }
  // Both stair approaches stay open over |x| < 1.8 all the way to the lintel.
  const jamb=(...args)=>gate.add(cube,...args);
  for(const s of [-1,1]) {
    jamb(lacquer,s*1.89,2.995,5.33,.18,3.4,.34);
    jamb(brass,s*1.823,2.99,5.33,.026,3.398,.36);
    jamb(gold,s*1.943,2.99,5.33,.015,3.398,.36);
    jamb(wood,s*2.08,4.627,5.606,.093,.08,.67);
    lantern(gate,gateSilk,s*2.08,4.6,5.86);
    for(let j=0;j<3;j++) {
      const x=s*(1.415+j*.208);
      jamb(jade,x,5.006,5.346,.181,.181,.325,Math.PI/4);
      jamb(gold,x,5.006,5.346,.094,.094,.344,Math.PI/4);
    }
  }
  jamb(blue,0,5.014,5.339,4.1,.737,.289);
  jamb(red,0,4.59,5.33,4.28,.168,.415);
  jamb(gold,0,4.564,5.33,4.25,.025,.427);
  jamb(wood,0,5.009,5.53,2.69,.85,.146);
  gate.finish(paint,2,'双面朱门 · 描金抱框');
  gateSilk.finish(glow,2,'门前六角纱灯');

  // The old solid soffits are now narrow eave bands. Join each 16-sided
  // outer skirt to an open octagonal centre, then line the inside up to the deck.
  function soffit(y,r,inside,deck,rim,rimY) {
    const w=r*Math.sin(Math.PI/8),d=r*Math.cos(Math.PI/8),a=inside*tan;
    const l=V(-a,y,inside),b=V(a,y,inside),c=V(w,y,d),e=V(-w,y,d);
    gallery.face(wood,l,b,c);
    gallery.face(wood,l,c,e);
    gallery.face(wood,e,c,V(0,y,r));
    const L=V(-a,deck-.24,inside),B=V(a,deck-.24,inside);
    gallery.face(blue,l,L,B);
    gallery.face(blue,l,B,b);
    for(const h of [y+.17,deck-.41]){
      box(jade,0,h,inside,2*a,.15,.066);
      box(brass,0,h-.017,inside,2*a,.024,.074);
    }
    for(let i=-4;i<=4;i++)box(wood,a*i/4,(y+deck-.24)/2,inside,.067,deck-.24-y,.092);
    // Fill the exposed shoulder between each straight deck edge and curved rim.
    const z=rim*Math.cos(Math.PI/8),x=rim*Math.sin(Math.PI/8);
    gallery.face(lacquer,V(-x,rimY,z-.005),V(0,rimY,rim),V(x,rimY,z-.005));
  }
  soffit(6.24,6.622,4.62,8.31,6.18,8.16);
  soffit(12.7,5.764,3.73,14.94,5.18,14.77);

  function terrace(y,edge,beam) {
    const r=edge-.3,x=r*tan,z=edge-.10;
    // One corner column with a flared stone foot, gilt hoops and stacked
    // crossarms. Radial ties meet the original painted bracket ring above.
    drum(stone,x,y+.074,r,.272,.15);
    drum(0xa79f8a,x,y+.191,r,.233,.085);
    drum(brass,x,y+.249,r,.209,.044);
    drum(red,x,(y+.26+beam)/2,r,.176,beam-y-.26);
    for(const h of [y+.32,beam-.32,beam-.21])drum(gold,x,h,r,.18,.027);
    const span=2*x+.226;
    box(lacquer,0,beam,r,span,.23,.251);
    box(gold,0,beam-.076,r,span,.023,.262);
    box(blue,0,beam+.24,r,span,.265,.274);
    box(pale,0,beam+.28,r,span,.048,.289);
    for(const h of [0,.245]){
      const t=beam+.404+h;
      box(h?jade:blue,x,t,r,.43+h,.146,.45+h);
      box(h?pale:jade,x,t+.106,r,.77+h,.094,.195);
      box(wood,x,t+.207,r,.178,.1,1.29+h);
      for(const s of [-1,1]){
        box(brass,x+s*(.3+h/2),t+.19,r,.119,.084,.21);
        box(jade,x+s*(.355+h/2),t+.223,r,.142,.041,.225);
      }
    }
    for(const s of [-1,1]){
      const a=s*x*.68;
      box(jade,a,beam+.49,r-.534,.157,.179,1.685);
      box(brass,a,beam+.377,r-.51,.093,.054,1.62);
      box(wood,a,beam-.024,r+.211,.061,.068,.515);
      lantern(gallery,gallerySilk,a,beam-.052,r+.406);
    }
    // Low openwork balustrade, with the handrail below the seated view line.
    const w=z*tan,step=w/2;
    box(wood,0,y+.128,z,w*2,.147,.132);
    box(red,0,y+.909,z,w*2,.077,.107);
    box(lacquer,0,y+1.05,z,w*2,.128,.14);
    box(gold,0,y+1.091,z,w*2,.022,.144);
    for(let i=-2;i<2;i++){
      const a=(i+.5)*step;
      box(red,i*step,y+.558,z,.096,.96,.108);
      box(brass,i*step,y+.827,z,.113,.066,.129);
      for(const s of [-1,1]){
        box(red,a+s*step*.31,y+.54,z,.05,.704,.065);
        box(lacquer,a,y+.54,z,.49,.043,.068,s*Math.PI/4);
        box(red,a,y+.54+s*.23,z,step*.62,.049,.075);
      }
      box(jade,a,y+.54,z,.233,.233,.097,Math.PI/4);
      box(gold,a,y+.54,z,.137,.137,.109,Math.PI/4);
      gallery.add(bud,brass,a,y+.54,z,.047,.047,.073);
    }
  }
  terrace(8.31,5.71,11.856);
  terrace(14.94,4.786,18.316);
  gallery.finish(paint,8,'八面回栏 · 金箍朱柱与青绿斗拱');
  gallerySilk.finish(glow,8,'回廊六角纱灯');
  for(const shape of [cube,post,hex,bud])shape.dispose();

  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=240;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#11333d';ctx.fillRect(0,0,768,240);
  for(const [inset,width] of [[7,8],[19,2],[26,3]]) {
    ctx.strokeStyle='#dfae5f';ctx.lineWidth=width;
    ctx.strokeRect(inset,inset,768-2*inset,240-2*inset);
  }
  for(const x of [26,702])for(const y of [26,174]){
    ctx.strokeRect(x,y,40,40);
    ctx.strokeRect(x+12,y+12,16,16);
  }
  ctx.font='bold 147px brush, KaiTi, STKaiti, serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffda87';
  [...'慈云普护'].reverse().forEach((word,i)=>ctx.fillText(word,384+(i-1.5)*156,128));
  const ink=new T.CanvasTexture(canvas);
  ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=4;
  const plaque=new T.MeshBasicMaterial({map:ink});
  const board=new T.PlaneGeometry(2.636,.807);
  board.translate(0,5.009,5.609);
  repeat(board,plaque,2,'慈云普护 · 匾额');

  return (camera,night,time=0)=>{
    group.visible=camera.position.distanceToSquared(group.position)<170*170;
    if(!group.visible)return;
    glow.emissiveIntensity=.22+night*(.88+.041*Math.sin(time*2.9));
    plaque.color.setScalar(1-.27*night);
  };
}
