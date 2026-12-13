// A Chinese parasol tree. All four trees share one material; a change of
// season recolours their fixed buffers. Only the drifting leaves move freely.
function growBitong(T,group,seed=0){
  const {cos,sin,PI}=Math,tau=2*PI;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const radial=(a,r,h)=>V(r*cos(a),h,r*sin(a));
  let state=(343617+50983*seed)>>>0;
  function rnd(a=0,b=1){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return a+(b-a)*state/4294967296;
  }
  const angle=seed*2.39996+rnd(-.42,.42);
  if(!growBitong.finish){
    growBitong.finish=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    // Bark, cork, upper bough, coping, stone, moss, herbs, bloom, pollen,
    // shaded leaf, light leaf, young leaf and veins.
    growBitong.colors=[
      [0x73614b,0x9d9b73,0x89976b,0xd6cbb4,0x958f80,0x799548,0x55833b,0xffd6bf,0xe49529,0x558139,0x98bd4b,0xc7d66b,0xd3df80],
      [0x63553e,0x91926f,0x708559,0xc9c3ad,0x7b8073,0x5e8248,0x3e754a,0xf8f1c9,0xffbb29,0x246044,0x559541,0x95bc50,0xb2c973],
      [0x805d3f,0xb39667,0xab8158,0xd9c9aa,0x8d8670,0x838548,0xb0924a,0xcd5930,0xffac32,0x9f5124,0xe99929,0xfacf55,0xffdf78],
      [0x584335,0x92775e,0xeaf6fa,0xf4fbff,0x88928d,0xe3eff5,0x857958,0xe5eef0,0xbeb6a2,0,0,0,0]
    ].map(row=>row.map(c=>new T.Color(c)));
  }
  function batch(){
    const xyz=[],colors=[],gain=[],faces=[];
    function v(p,id,k=1){
      xyz.push(p.x,p.y,p.z);colors.push(id);gain.push(k);
      return colors.length-1;
    }
    function tri(a,b,c,id,k=1){
      faces.push(v(a,id,.84*k),v(b,id,k),v(c,id,1.12*k));
    }
    function finish(name,copies=0){
      const geom=new T.BufferGeometry();
      const rgb=new T.BufferAttribute(new Float32Array(xyz.length),3);
      geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geom.setAttribute('color',rgb);geom.setIndex(faces);
      geom.computeVertexNormals();geom.computeBoundingSphere();
      const mesh=copies?new T.InstancedMesh(geom,growBitong.finish,copies):new T.Mesh(geom,growBitong.finish);
      mesh.name=name;mesh.receiveShadow=true;group.add(mesh);
      const tones=Uint8Array.from(colors),light=Float32Array.from(gain);
      function recolour(palette){
        for(let i=0;i<tones.length;i++){
          const c=palette[tones[i]],f=light[i];rgb.setXYZ(i,c.r*f,c.g*f,c.b*f);
        }
        rgb.needsUpdate=true;
      }
      return {mesh,recolour};
    }
    return {v,tri,faces,finish};
  }
  const wood=batch(),foliage=batch(),drift=batch();
  // Transport the local section through the forks. Varying the radial
  // relief along each ridge gives the old trunk its fine striations.
  function bough(path,radii,n,fluted=false){
    let u=V(0,0,1),prev;
    const ribs=Array.from({length:n},()=>rnd(.89,1.06));
    for(const [i,p] of path.entries()){
      const d=path[Math.min(path.length-1,i+1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      u.addScaledVector(d,-d.dot(u)).normalize();
      const w=d.clone().cross(u),ring=[];
      for(let j=0;j<n;j++){
        const a=j*tau/n+.066*i;
        const normal=u.clone().multiplyScalar(cos(a)).addScaledVector(w,sin(a));
        const h=normal.y,k=ribs[j]*rnd(.97,1.04);
        const point=p.clone().addScaledVector(normal,radii[i]*k);
        const tone=h>.33&&p.y>.3?2:(fluted&&j%5===0||h<-.45||rnd()<.12)?0:1;
        ring.push(wood.v(point,tone,(.82+.18*h)*k*k*rnd(.85,1.23)));
      }
      if(prev)for(let j=0;j<n;j++){
        const b=(j+1)%n;
        wood.faces.push(prev[j],prev[b],ring[j],ring[j],prev[b],ring[b]);
      }
      prev=ring;
    }
  }
  // Slightly bowed leader. Limb junctions lie on actual trunk sections.
  const trunk=[];
  for(let i=0;i<=20;i++){
    const t=i/20;
    trunk.push(radial(angle+.63*sin(8*t),.22*t+.11*sin(11*t)*Math.min(1,4*t),-.055+4.825*t));
  }
  bough(trunk,trunk.map((p,i)=>.017+.188*(1-(i/20)**1.5)+.133*Math.exp(-i*1.6)),22,true);
  for(let i=0;i<7;i++){
    const a=angle+i*tau/7;
    bough([trunk[3],radial(a,.169,.346),radial(a+.2,.349,.186),radial(a,.58,.122)],
      [.076,.092,.071,.022],7);
  }
  // Blade coordinates run from petiole to the tip of the dominant lobe.
  // A raised midrib and uneven margins catch light from both above and below.
  const lobes=[[0,0],[-.3,-.044],[-.57,.18],[-.33,.239],[-.451,.414],[-.535,.697],
    [-.22,.537],[-.104,.77],[0,1],[.127,.732],[.215,.508],[.568,.687],[.452,.408],
    [.342,.235],[.563,.193],[.318,-.06]];
  function blade(out,p,a,length,slope,shade,stem){
    const dir=radial(a,cos(slope),sin(slope)),side=radial(a+PI/2,1,rnd(-.33,.33));
    const base=p.clone().addScaledVector(dir,length*stem);
    if(stem){
      const q=side.clone().multiplyScalar(.005);
      out.tri(p,base.clone().sub(q),base.clone().add(q),12,.72);
    }
    const tone=rnd()<.21?11:rnd()<.39?9:10;
    const mid=out.v(base.clone().addScaledVector(dir,length*.349).add(V(0,.088*length,0)),tone,shade*1.19);
    for(let j=0;j<lobes.length;j++){
      const [x,y]=lobes[j];
      const leaf=base.clone().addScaledVector(side,x*length).addScaledVector(dir,y*length);
      leaf.y+=length*(.072*sin(PI*y)-.134*y*y-.101*Math.abs(x));
      out.v(leaf,tone,shade*(.67+.41*y+rnd(-.11,.12)));
      out.faces.push(mid,mid+1+j,mid+1+(j+1)%lobes.length);
    }
  }
  function spray(p,a){
    const shade=rnd(.8,1.15)*(.52+.119*p.y);
    for(let i=0;i<12;i++){
      const dir=a+i*2.39996;
      const size=i<6?rnd(.299,.379):rnd(.217,.312);
      blade(foliage,p,dir,size,i<6?rnd(-.79,.063):rnd(.13,.93),shade,i<6?.85:.65);
    }
  }
  for(let i=0;i<10;i++){
    const a=angle+i*2.39996,r=i<5?rnd(1.19,1.35):i<8?rnd(.95,1.16):.768;
    const h=i<5?2.863+i*.164:i<8?3.92+(i-5)*.199:4.473+(i-8)*.159;
    const start=trunk[8+i],elbow=radial(a-.19,r*.56,h-.501);
    const tip=radial(a,r,h);
    bough([start,start.clone().lerp(elbow,.42).add(V(0,.14,0)),elbow,
      radial(a-.08,r*.855,h-.296),tip],[.097-.0044*i,.079-.0038*i,.056,.036,.021],8);
    for(let j=-1;j<=1;j++){
      const t=a+j*1.142,b=j===0?tip:elbow;
      const end=radial(t,j===0?.373:.563,rnd(.063,.357)).add(j===0?b:tip);
      const mid=b.clone().lerp(end,.56).add(radial(t+.42,.132,-.085));
      bough([b,mid,end],[.029,.016,.004],5);
      spray(end,t);
    }
    spray(tip,a);
    spray(elbow,a+.37);
  }
  spray(trunk[20],angle);

  // A low octagonal planting bed with a stone seat and a recessed moulding.
  const rim=[[.72,-.082,4],[.735,.044,4],[.69,.077,4],[.69,.188,4],[.754,.218,4],
    [.754,.278,3],[.72,.3,3],[.535,.3,3],[.534,.196,4],[0,.187,5]];
  for(let i=1;i<rim.length;i++){
    const [r,y,id]=rim[i],[R,Y]=rim[i-1];
    for(let j=0;j<8;j++){
      const a=(j+.5)*PI/4,b=a+PI/4,k=rnd(.83,1.01);
      const l=radial(a,R,Y),m=radial(b,R,Y),p=radial(a,r,y),q=radial(b,r,y);
      wood.tri(l,p,m,id,k);if(r)wood.tri(p,q,m,id,k);
    }
  }
  for(let i=0;i<16;i++){
    const a=tau*i/16,root=radial(a,rnd(.336,.482),.169);
    for(let j=0;j<7;j++){
      const b=a+j*2.39996,w=radial(b+PI/2,.018,0);
      const crown=root.clone().add(radial(b,.085,rnd(.128,.195)));
      const l=crown.clone().sub(w),r=crown.clone().add(w);
      wood.tri(root,l,r,6);wood.tri(l,crown.clone().add(radial(b,.136,rnd(-.051,.093))),r,5);
    }
    const bud=root.clone().add(radial(a,.082,rnd(.158,.345)));
    wood.tri(root,bud,bud.clone().add(V(.006,0,.006)),6);
    for(let j=0;j<5;j++){
      const b=tau*j/5+a;
      wood.tri(bud,bud.clone().add(radial(b-.514,.036,.015)),bud.clone().add(radial(b+.514,.036,.013)),7);
    }
    wood.tri(bud,bud.clone().add(V(-.017,.017,0)),bud.clone().add(V(.017,.017,.009)),8);
  }
  blade(drift,V(-.088,0,0),0,.211,.031,1,0);
  const limbs=wood.finish('碧桐 · 斑驳青干与石围座'),leaves=foliage.finish('碧桐 · 掌叶');
  const loose=drift.finish('碧桐 · 落叶',6),fall=loose.mesh;
  fall.instanceMatrix.setUsage(T.DynamicDrawUsage);
  fall.boundingSphere=new T.Sphere(V(0,2.3,0),3.9);
  const matrix=new T.Matrix4(),rotation=new T.Euler(),scale=V();
  let current=-1;
  function update(time,season,night=0){
    if(current!==season){
      current=season;
      const palette=growBitong.colors[season]||growBitong.colors[0];
      limbs.recolour(palette);leaves.recolour(palette);loose.recolour(palette);
      leaves.mesh.visible=fall.visible=season!==3;
      fall.count=season===2?6:2;
    }
    if(season===3)return;
    const t=time+seed*3.27,breeze=(1-night*.4)*(.73+.28*sin(.637*t));
    leaves.mesh.rotation.z=.007*breeze*sin(1.466*t);
    leaves.mesh.rotation.x=.005*breeze*cos(1.193*t);
    for(let i=0;i<fall.count;i++){
      const u=(t*(.124+i*.0051)+i*.396)%1,a=angle+i*2.4+u*.392;
      const r=1.518+.227*sin(t*2+i);
      const phase=t*(2.17+i*.21);
      matrix.makeRotationFromEuler(rotation.set(.58*sin(phase),a+phase*.48,.74*cos(phase)));
      const s=Math.min(1,u*21,(1-u)*12);
      matrix.scale(scale.setScalar(s)).setPosition(r*cos(a),.044+3.45*(1-u)+.051*sin(phase),r*sin(a));
      fall.setMatrixAt(i,matrix);
    }
    fall.instanceMatrix.needsUpdate=true;
  }
  update(0,0,0);return update;
}
