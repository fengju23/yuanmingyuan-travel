// Open bamboo clumps for the garden outside the round window of Tingxiang.
// Root sits at grade. The two sets of culms respond to the breeze independently.
function bambooGrove(T,root,seed=0){
  const {cos,sin,PI}=Math, V=(x,y,z)=>new T.Vector3(x,y,z);
  const polar=(a,r,h)=>V(r*cos(a),h,r*sin(a));
  let state=(seed*929773+473518)>>>0;
  function range(lo,hi){
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return lo+(hi-lo)*state/4294967296;
  }
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // The last two shades are the exposed ridges and undersides of each leaf.
  const palettes=[
    [0x557852,0x96aa61,0x374f3d,0x376445,0x639c47,0xa4c55d,0x4a803f],
    [0x3a6d51,0x8b9d67,0x2b4b39,0x27553c,0x438353,0x84b664,0x3c7648],
    [0x667950,0xb69e62,0x534c32,0x495e3d,0x819149,0xcdb151,0x61804b],
    [0x3d655b,0x829b83,0x32453f,0x365a50,0x527f71,0xebf4ef,0x4d7062]
  ].map(row=>row.map(c=>new T.Color(c)));
  const turn=range(0,PI*2),height=range(3.62,4.75);
  const groups=[];
  for(let half=0;half<2;half++){
    const xyz=[],index=[],hues=[],light=[];
    function point(p,c,k){
      // Keep leaves out of the adjoining paths even in a gust.
      const f=Math.min(1,1.162/(Math.hypot(p.x,p.z)||1));
      xyz.push(f*p.x,p.y,f*p.z);hues.push(c);light.push(k);
      return hues.length-1;
    }
    function stitch(i,j,n){
      for(let k=0;k<n;k++){
        const next=(k+1)%n;
        index.push(i+k,j+k,j+next,i+k,j+next,i+next);
      }
    }
    function twig(p,q,r){
      const stem=q.clone().sub(p).normalize();
      const side=stem.clone().cross(V(0,1,0)).normalize(),front=stem.clone().cross(side);
      const base=hues.length;
      for(let end=0;end<2;end++)for(let k=0;k<3;k++){
        const a=k*2*PI/3,w=end?r*.39:r;
        point((end?q:p).clone().addScaledVector(front,w*cos(a)).addScaledVector(side,w*sin(a)),0,.89);
      }
      stitch(base,base+3,3);
    }
    function spray(start,a,length,lightness){
      const n=5+Math.floor(range(0,3));
      const fork=start.clone().add(polar(a,length*.31,range(.018,.088)));
      twig(start,fork,.0075);
      for(let j=0;j<n;j++){
        const u=j/(n-1);
        const h=a+range(-.13,.13)+(j%2?1:-1)*(1-u)*1.17;
        const base=start.clone().lerp(fork,.2+.8*u);
        const size=length*range(.73,1.2),spread=size*range(.087,.128);
        const slope=range(-.57,.37),roll=range(-.47,.46);
        const side=polar(h+PI/2,spread,spread*roll);
        // A raised central crease and two folded wings make a lanceolate silhouette.
        const shade=lightness*range(.77,1.16),frost=roll>-.08&&slope<.24;
        const edge=frost?5:4;
        const at=t=>base.clone().add(polar(h,size*t,size*t*(slope+.32-.65*t)));
        const s=point(base,3,.8*shade);
        for(const t of [.32,.62]){
          const p=at(t),w=t<.5?1:.82;
          point(p.clone().addScaledVector(side,w),6,.73*shade);
          point(p.clone().add(V(0,.27*spread,0)),edge,shade);
          point(p.clone().addScaledVector(side,-w),frost?edge:4,.88*shade);
        }
        point(at(1),4,shade);
        index.push(s,s+1,s+2,s,s+2,s+3,s+1,s+4,s+5,s+1,s+5,s+2,
                   s+2,s+5,s+6,s+2,s+6,s+3,s+4,s+7,s+5,s+5,s+7,s+6);
      }
    }
    for(let i=half;i<5;i+=2){
      const angle=turn+i*2.4,base=polar(angle,i===0?.064:range(.23,.38),0);
      const tall=height*[1,.85,.73,.91,.53][i];
      const lean=range(.14,.33),axis=angle+range(-.67,.67);
      const radius=i===0?.049:range(.028,.043),sides=7;
      const n=Math.round(2.6*tall)+2;
      const center=u=>base.clone().add(polar(axis,lean*(.3*u+.7*u*u),tall*u))
        .add(polar(axis+PI/2,.04*sin(4.4*u),0));
      let prior=-1;
      function band(p,w,tone,lum){
        const h=hues.length;
        for(let k=0;k<sides;k++){
          const a=k*2*PI/sides;
          point(p.clone().add(polar(a,w,0)),tone,lum*(.86+.18*cos(a+.68)));
        }
        if(prior>=0)stitch(prior,h,sides);
        prior=h;
      }
      band(center(-.06),radius,0,.75);
      for(let j=1;j<=n;j++){
        // Shorter joints at the tip; a narrow dark seam below each pale node.
        const u=1-Math.pow(1-j/n,1.24),p=center(u),r=radius*(1-.74*u*u);
        band(p.clone().add(V(0,-r*.44,0)),r,0,.92);
        band(p.clone().add(V(0,-r*.16,0)),r*1.08,2,.84);
        band(p,r*1.17,1,1.05);
        band(p.clone().add(V(0,r*.19,0)),r,0,1.06);
        if(u<.37||j===n)continue;
        const h=angle+j*2.44+range(-.36,.36);
        const a=p.clone().add(polar(h,range(.11,.23),range(.11,.24)));
        const b=a.clone().add(polar(h+.24,range(.08,.19),range(.034,.12)));
        twig(p,a,.012);twig(a,b,.009);
        spray(b,h+.22,range(.26,.39),.76+.36*u);
        if(j%2===0){
          const c=a.clone().add(polar(h-.83,.125,.058));
          twig(a,c,.008);spray(c,h-.97,range(.21,.31),.77+.2*u);
        }
      }
      spray(center(1),axis,.27,1.15);
    }
    const geo=new T.BufferGeometry();
    const color=new T.Float32BufferAttribute(new Float32Array(xyz.length),3);
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',color);
    geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);
    mesh.name='听香斋 · 疏篁';mesh.receiveShadow=true;root.add(mesh);
    groups.push({mesh,color,hues:Uint8Array.from(hues),light:Float32Array.from(light)});
  }
  let current=-1;
  function update(t,season){
    for(let i=0;i<groups.length;i++){
      const {mesh,color,hues,light}=groups[i];
      if(season!==current){
        const palette=palettes[season]||palettes[0];
        for(let j=0;j<hues.length;j++){
          const c=palette[hues[j]],k=light[j];
          color.setXYZ(j,c.r*k,c.g*k,c.b*k);
        }
        color.needsUpdate=true;
      }
      const phase=t*(1.16+.05*i)+turn+i*.67;
      mesh.rotation.z=.009*sin(phase)+.003*cos(phase*2.2);
      mesh.rotation.x=.006*cos(phase*.71)+.002*sin(phase*2.52);
    }
    current=season;
  }
  update(0,0);
  return {update};
}
