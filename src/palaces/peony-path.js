// Connect the original east path and the two flights of steps with brick ribbons.
// The petals mark actual bends in the walk. All the paving shares one draw call.
function peonyPath(T,root){
  const shapes=[],box=new T.BoxGeometry(),tile=0xc6baa0,slate=0x78817a;
  function slab(x,z,w,d,color,angle=0,top=.068){
    shapes.push([x,z,w,d,color,angle,top]);
  }
  function lane(x,z,dx,dz,count){
    const angle=dx?Math.PI/2:0;
    const len=Math.hypot(dx,dz)/count;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,cx=x+dx*t,cz=z+dz*t;
      slab(cx,cz,1.62,len-.016,(i%3===0?0xbbb7a5:tile),angle);
      for(const side of [-1,1]){
        slab(cx+(dx?0:side*.91),cz+(dx?side*.91:0),.17,len-.01,slate,angle,.073);
        slab(cx+(dx?0:side*.746),cz+(dx?side*.746:0),.032,len-.008,0xa1947c,angle,.074);
      }
    }
  }
  lane(-535.63,39.16,9.55,0,21);
  lane(-535.63,39.16,0,4.38,10);
  lane(-530.19,39.16,0,-4.09,10);
  function blossom(x,z){
    for(let i=0;i<4;i++)slab(x,z,1.87-i*.18,1.87-i*.18,[slate,0xcdb98f,0x324c49,0xd0b688][i],Math.PI/4,.08+i*.004);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      for(const side of [-1,1]){
        const t=a+.169*side;
        slab(x+Math.sin(t)*.435,z+Math.cos(t)*.435,.119,.43,slate,a+side*.29,.099);
      }
      slab(x+Math.sin(a)*.721,z+Math.cos(a)*.721,.074,.074,0xffdf96,a+Math.PI/4,.10);
    }
    slab(x,z,.36,.36,0x913629,Math.PI/4,.104);
    slab(x,z,.2,.2,0xdca75b,0,.107);
  }
  blossom(-530.19,39.16);blossom(-535.63,39.16);
  const mesh=new T.InstancedMesh(box,new T.MeshLambertMaterial(),shapes.length);
  const m=new T.Matrix4(),s=new T.Vector3(),c=new T.Color();
  shapes.forEach(([x,z,w,d,color,a,h],i)=>{
    mesh.setMatrixAt(i,m.makeRotationY(a).scale(s.set(w,.13,d)).setPosition(x,h-.065,z));
    mesh.setColorAt(i,c.setHex(color));
  });
  mesh.receiveShadow=true;mesh.name='花径 · 八瓣方胜';root.add(mesh);
}

// Small jointed swallowtails. Each wing articulates at the thorax.
function peonyButterflies(T,root,locations){
  const positions=[],colors=[],color=new T.Color();
  const triangle=(a,b,c,tint)=>{
    positions.push(...a,...b,...c);color.setHex(tint);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
  };
  function lobe(tip,outline){
    for(let i=1;i<outline.length;i++){
      const [x,z]=outline[i-1],[u,v]=outline[i];
      const p=[x,.02,z],q=[u,.02,v];
      triangle(tip,p,q,0x281e1d);
      const point=(s,t,h)=>[s*.82,h,t*.82+tip[2]*.18];
      for(const h of [0,.038]){
        triangle([.072,h,tip[2]],point(x*.96+u*.04,z*.96+v*.04,h),
          point(x*.04+u*.96,z*.04+v*.96,h),i%3?0xf8b230:0xffdc73);
        triangle([x*.91,h,z*.91],[u*.91,h,v*.91],[(x+u)*.47,h,(z+v)*.47],0xffedbd);
      }
    }
  }
  lobe([0,.02,0],[[0,-.2],[.36,-.49],[.73,-.67],[.98,-.68],[1,-.52],[.93,-.32],[.83,-.14],[.76,0],[.62,.088],[.4,.146],[.06,.12]]);
  lobe([0,.02,.108],[[.09,.07],[.61,.09],[.72,.22],[.66,.39],[.55,.43],[.44,.56],[.31,.51],[.21,.56],[.08,.39]]);
  triangle([.38,0,.4],[.51,0,.45],[.52,.015,.86],0x30211d);
  const wing=new T.BufferGeometry();
  wing.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  wing.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const wings=new T.InstancedMesh(wing,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),locations.length*2);
  const cores=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:0x33241c}),locations.length);
  wings.frustumCulled=cores.frustumCulled=false;
  root.add(wings,cores);
  const v=new T.Vector3(),m=new T.Matrix4(),r=new T.Matrix4(),s=new T.Vector3();
  return (time,season)=>{
    wings.visible=cores.visible=season<2;
    if(!wings.visible)return;
    locations.forEach(([x,z,turn],i)=>{
      const t=time*.86+i*1.63,hover=.5+.5*Math.sin(1.9*t);
      const a=1.28*Math.sin(t),b=.39*Math.cos(2.1*t);
      v.set(x+(turn?b:a),1.26+.42*hover+.062*Math.sin(8*t),z+(turn?a:b));
      m.makeRotationY((turn?-Math.PI/2:0)+Math.atan2(Math.cos(t),Math.sin(2.1*t))).setPosition(v);
      cores.setMatrixAt(i,r.copy(m).scale(s.set(.009,.01,.056)));
      for(const sign of [-1,1]){
        const tilt=.56+.63*Math.sin(23*t+i);
        r.makeRotationZ(sign*tilt).scale(s.set(sign*.121,.121,.121)).premultiply(m);
        wings.setMatrixAt(2*i+(sign>0?1:0),r);
      }
    });
    wings.instanceMatrix.needsUpdate=cores.instanceMatrix.needsUpdate=true;
  };
}
