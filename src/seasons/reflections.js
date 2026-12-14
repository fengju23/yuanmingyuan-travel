function stoneCoat(mat){
  mat.customProgramCacheKey=()=>'linquan.karst';
  mat.onBeforeCompile=s=>{
    s.uniforms.lithic=terrainFibres;
    s.uniforms.phaseOfYear=garden.season;
    s.uniforms.moisture=rainLevel;
    s.vertexShader='varying vec3 stoneLocal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        stoneLocal=(instanceMatrix*vec4(position,1.)).xyz;
    `);
    s.fragmentShader='varying vec3 stoneLocal; uniform sampler2D lithic;uniform float phaseOfYear,moisture;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 rockCoord=vec2(stoneLocal.x*.72+stoneLocal.z*.81,stoneLocal.y*1.7-stoneLocal.z*.22);
      vec3 ore=texture2D(lithic,rockCoord*.22).rgb;
      vec3 fault=texture2D(lithic,rockCoord*.037+ore.y*.019).rgb;
      float vein=abs(fault.r-.43+.049*(ore.g-.5));
      float gully=1.-smoothstep(.005,.033,vein);
      float moss=smoothstep(.36,.72,ore.r*.55+fault.g*.45-.02*max(0.,stoneLocal.y));
      vec3 grey=mix(diffuseColor.rgb,vec3(.253,.25,.21),.46);
      grey*=.47+.52*ore.r+.33*ore.g+.21*fault.g+.23*ore.b;
      grey*=1.-gully*.4;
      vec3 growth=phaseOfYear>2.5?vec3(.85,.91,.96):phaseOfYear>1.5?vec3(.36,.195,.071):vec3(.11,.176,.048);
      diffuseColor.rgb=mix(grey,growth,moss*.76)*mix(1.,.72,moisture);
    `);
  }
  return mat;
}
function mineralMap(T){
  const n=256,p=new Uint8ClampedArray(n*n*4);
  let seed=57;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tab=Float32Array.from({length:n*n},()=>rand()-.5);
  const fade=x=>x*x*(3-2*x);
  function cloud(x,z,m){
    x*=m;z*=m;
    const a=x|0,b=z|0,k=b*m,l=((b+1)%m)*m,u=(a+1)%m,t=fade(x-a),q=fade(z-b);
    return ((1-t)*tab[k+a]+t*tab[k+u])*(1-q)+((1-t)*tab[l+a]+t*tab[l+u])*q;
  }
  for(let i=0;i<n*n;i++){
    const x=(i%n)/n,z=Math.floor(i/n)/n,j=i*4;
    p[j]=129+147*cloud(x,z,4)+81*cloud(x,z,8)+43*cloud(x,z,32);
    p[j+1]=127+152*cloud(x,z,18)+70*cloud(x,z,61)+66*cloud(x,z,94);
    p[j+2]=255*rand();p[j+3]=255;
  }
  const tex=new T.DataTexture(new Uint8Array(p.buffer),n,n,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.needsUpdate=true;return tex;
}
const terrainFibres={value:mineralMap(Mr)};

// Canopy occlusion for the low quality preset also works when no shadow map is available.
const woodlandShade={value:null},ornaments=[];
function plantShadows(T){
  const w=2048,h=1610,rgba=new Uint8Array(w*h);
  function dot(x,z,r,s){
    const a=(x+1400)*w/2800,b=(z+1100)*h/2200,r2=r*r;
    for(let y=Math.max(0,Math.floor(b-r));y<=b+r&&y<h;y++){
      for(let i=Math.max(0,Math.floor(a-r));i<=a+r&&i<w;i++){
        const t=1-((y-b)**2+(i-a)**2)/r2;
        if(t>0){
          const j=i+y*w;
          rgba[j]+=Math.floor((255-rgba[j])*t*t*s);
        }
      }
    }
  }
  for(let species in mt.forest)for(const tree of mt.forest[species]){
    if(tree[6]===2)continue;
    dot(tree[0],-tree[1],(species==='rock'?1.84:3.81)*tree[4],.66);
  }
  for(let [x,z] of ornaments){dot(x,z,3.6,.75);dot(x,z,1.45,.92)}
  const map=new T.DataTexture(rgba,w,h,T.RedFormat);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  woodlandShade.value=map;
}
function atPeach(x,z){
  if(x>-903&&x<280)return false;
  return ornaments.some(([a,b])=>(a-x)**2+(b-z)**2<.26)
}

function createStillWater(T){
  const rig=new T.Scene(),cam=new T.PerspectiveCamera(),sky=new T.HemisphereLight(),sun=new T.DirectionalLight(),grp=new T.Group();
  const optics={uVista:{value:null},uVistaVP:{value:new T.Matrix4()},uVistaMix:{value:0},uWeather:{value:0},uMonth:{value:0},uWake:{value:new T.Vector4()}};
  const dir=new T.Vector3(),oldDir=new T.Vector3(),last=new T.Vector3(),color=new T.Color(),clip=new T.Plane(),normal=new T.Vector3(0,1,0),q=new T.Vector4(),plane=new T.Vector4();
  let target,prior=-1e4,month=-1,trees,habitat,blocks;
  rig.add(sky,sun,grp);
  function sceneData(groups,terrain){blocks=groups;habitat=terrain}
  function frame(weather){
    const m=garden.season.value,p=Kn.position,quality=Fn,t=Kt;
    optics.uWeather.value=weather;optics.uMonth.value=m;
    if(cruise.active)cruise.wake(optics.uWake.value);else optics.uWake.value.set(we.x,we.z,At?Math.abs(Gn):ln?1.1:0,qn);
    optics.uVistaMix.value=0;
    if(p.y<-.59||p.y>103||!blocks||west.near()||market.closeBy())return;
    Kn.getWorldDirection(dir);
    const near=mt.land(p.x,p.z)<-.47;
    if(!near){
      let found=false;
      for(let i of [5,12,22,37,56,87])for(let s of [0,-.44,.44]){
        const x=p.x+(dir.x-dir.z*s)*i,z=p.z+(dir.z+dir.x*s)*i;
        if(mt.land(x,z)<-.6){found=true;break}
      }
      if(!found)return;
    }
    const w=[360,572,772][quality],h=Math.max(142,Math.round(w/Math.max(.45,Kn.aspect)));
    if(!target){
      target=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false});optics.uVista.value=target.texture;
      trees=an.children.find(o=>o.name==='林苑 · 时序');
    }
    const refresh=w!==target.width||h!==target.height||month!==m||Math.abs(cam.fov-Kn.fov-10)>.01;
    const moved=last.distanceToSquared(p)>.24||oldDir.dot(dir)<.9987;
    optics.uVistaMix.value=1;
    if(!refresh&&!moved&&t-prior<[.63,.27,.155][quality])return;
    if(!refresh&&moved&&t-prior<.072&&oldDir.dot(dir)>.96&&last.distanceToSquared(p)<6)return;
    target.setSize(w,h);
    cam.fov=Kn.fov+10;cam.aspect=Kn.aspect;cam.near=.085;cam.far=465;
    cam.position.set(p.x,-1.30-p.y,p.z);last.copy(p);oldDir.copy(dir);month=m;prior=t;
    dir.y=-dir.y;cam.up.set(0,-1,0);cam.lookAt(dir.add(cam.position));
    cam.updateMatrixWorld();cam.updateProjectionMatrix();
    optics.uVistaVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    // The reflected camera can see only surfaces above the lake plane.
    clip.set(normal,.645).applyMatrix4(cam.matrixWorldInverse);
    plane.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
    const v=cam.projectionMatrix.elements;
    q.set((Math.sign(plane.x)+v[8])/v[0],(Math.sign(plane.y)+v[9])/v[5],-1,(1+v[10])/v[14]);
    plane.multiplyScalar(2/plane.dot(q));
    v[2]=plane.x;v[6]=plane.y;v[10]=plane.z+1;v[14]=plane.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const dome=an.children.find(o=>o.isHemisphereLight);
    sky.color.copy(dome.color);sky.groundColor.copy(dome.groundColor);sky.intensity=dome.intensity;
    sun.color.copy(sm.sun.color);sun.intensity=sm.sun.intensity;sun.position.copy(sm.sun.position).sub(sm.sun.target.position);
    rig.fog=an.fog;
    grp.children.length=0;
    const changes=[];
    for(const {lods,counts} of blocks){
      const cheap=lods[counts[0]>0?0:counts[1]>0?1:2];
      for(const mesh of lods)if(mesh.visible&&mesh.count){
        if(mesh.geometry.drawRange.count>cheap.geometry.drawRange.count){changes.push([mesh,mesh.geometry]);mesh.geometry=cheap.geometry}
        grp.children.push(mesh);
      }
    }
    for(const g of habitat)if(g.visible&&g.geometry.boundingSphere.center.distanceTo(p)<g.geometry.boundingSphere.radius+153)grp.children.push(g);
    if(trees)for(const g of trees.children)if(g.visible&&g.count&&(!g.material.map||g.name.endsWith('2')||g.name.startsWith('willow')))grp.children.push(g);
    for(const root of an.children)if(root.visible&&(root.name==='桃花汀'||root.name==='鹭汀'||root.name==='福海夜航'))grp.children.push(root);
    // Only the river-facing parts need a second draw. Leave furnishing
    // and distant hills out of the reflection pass.
    for(const root of an.children){
      if(!root.visible||!root.userData.bankMirror||root.position.distanceTo(p)>107)continue;
      root.updateMatrixWorld();
      for(const child of root.children)if(child.visible&&child.userData.riverside)grp.children.push(child);
    }
    if(At)grp.children.push(Pi.root);
    const old=di.getRenderTarget(),shadow=di.shadowMap.autoUpdate,alpha=di.getClearAlpha();di.getClearColor(color);
    try{
      di.shadowMap.autoUpdate=false;di.setClearColor(0,0);di.setRenderTarget(target);di.render(rig,cam);
    }finally{
      di.setRenderTarget(old);di.shadowMap.autoUpdate=shadow;di.setClearColor(color,alpha);
      for(const [mesh,geom] of changes)mesh.geometry=geom;
      grp.children.length=0;
    }
  }
  return {frame,optics,sceneData};
}
