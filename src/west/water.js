// A single instanced tube mesh and an instanced spray field share the same
// stream origins, destinations and opening times. Coordinates are in metres.
function imperialJets(T,root,jets,pools){
  const n=jets.length,uniforms={clock:{value:0},night:{value:0},mirrorTex:{value:null},mirrorMatrix:{value:new T.Matrix4()},seeMirror:{value:0},lightShow:{value:0},pixel:{value:500}};
  const params=(f,k)=>new T.InstancedBufferAttribute(new Float32Array(jets.flatMap(f)),k);
  const attribs={mouth:params(j=>j.from,3),landing:params(j=>j.to,3),bend:params((j,i)=>[j.arc,j.r,i*23.31,0],4)};
  const lead=`uniform float clock, night, lightShow, pixel;
    attribute vec3 mouth,landing; attribute vec4 bend;
    varying vec3 shade;
    varying float alpha;
    vec3 stream(float u,float arc){return mix(mouth,landing,u)+vec3(0.,4.*arc*u*(1.-u),0.);}
    vec3 illuminated(float u) {
      vec3 cold=mix(vec3(.22,.74,.95),vec3(.98,.69,.22),.5+.5*sin(clock*1.9+bend.z+u*2.6));
      return mix(vec3(.66,.9,1.),cold,max(.85*night,lightShow));
    }`;
  const finish=`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
  function batch(g,vs,fs,points=false){
    const geo=new T.InstancedBufferGeometry();
    geo.index=g.index;geo.attributes={...g.attributes,...attribs};geo.instanceCount=n;
    const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,vertexShader:lead+vs,
      fragmentShader:'varying vec3 shade;varying float alpha;void main(){'+fs+finish});
    const mesh=points?new T.Points(geo,mat):new T.Mesh(geo,mat);
    mesh.frustumCulled=false;mesh.renderOrder=points?4:3;root.add(mesh);
    return mesh;
  }
  batch(new T.CylinderGeometry(1,1,1,8,42,true),`
    void main(){
      float u=uv.y,w=clamp(bend.w*2.-u,0.,1.);
      float a=bend.x*mix(.76,1.,bend.w)*(1.+lightShow*.15*sin(clock*2.4+bend.z));
      vec3 p=stream(u,a);
      vec3 dir=normalize(landing-mouth+vec3(0.,4.*a*(1.-2.*u),0.)+vec3(.0005,0.,0.));
      vec3 crossX=normalize(cross(dir,vec3(.198,.355,.913)));
      vec3 N=position.x*crossX+position.z*cross(crossX,dir);
      float flow=sin(u*64.-clock*17.+bend.z)+.5*sin(u*172.-clock*35.+uv.x*12.56);
      float radius=bend.y*(.76+.12*flow+.32*u+.21*sin(uv.x*3.14))*sqrt(w);
      vec4 pos=modelViewMatrix*vec4(p+radius*N,1.);
      vec3 nor=normalize(normalMatrix*N);
      float edge=1.-abs(dot(normalize(pos.xyz),nor));
      float gloss=pow(max(0.,dot(nor,normalize(vec3(-.43,.55,.63)))),5.);
      shade=illuminated(u)*(.42+.72*edge+.16*flow+gloss*.65)+vec3(.16)*gloss;
      alpha=w*clamp(.43+.39*edge+.18*gloss+.095*flow,.12,.97);
      gl_Position=projectionMatrix*pos;
    }`,'gl_FragColor=vec4(shade,alpha);');
  const dust=new T.BufferGeometry(),motes=[];
  let seed=1231;const rnd=()=>((seed=seed*48271%2147483647)/2147483647);
  for(let i=0;i<110;i++)motes.push(rnd(),rnd(),i/110);
  dust.setAttribute('position',new T.Float32BufferAttribute(motes,3));
  batch(dust,`void main(){
    float r=position.x,phi=position.y*6.283185+bend.z;
    float arc=bend.x*mix(.76,1.,bend.w)*(1.+lightShow*.15*sin(clock*2.4+bend.z));
    float life=clamp(sqrt(max(.1,.83*arc)),.43,2.35);
    float t=fract(clock/life+position.z);
    bool splash=position.z>.62;
    vec3 p;
    if(splash){
      t=fract(clock*(1.2+r)+position.z*3.5);
      p=landing+vec3(cos(phi)*t,4.*t*(1.-t)*(.3+position.y*.7),sin(phi)*t)*(.32+r)*(.35+bend.y*3.35);
    }else{
      p=stream(t,arc);
      float spread=(.85+t*t*4.9)*bend.y*r;
      p+=vec3(cos(phi),sin(phi*5.)*.63,sin(phi))*spread;
    }
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float shine=.64+.6*r+.27*sin(t*46.+phi);
    shade=illuminated(t)*shine;
    alpha=clamp(bend.w*2.-(splash?1.:t),0.,1.)*(splash?1.-t*t:.77);
    gl_PointSize=clamp((.018+.39*bend.y)*pixel/max(1.,-mv.z)*(.6+r),1.,11.);
    gl_Position=projectionMatrix*mv;
  }`,`float d=length(gl_PointCoord-.5);gl_FragColor=vec4(shade,alpha*(1.-smoothstep(.18,.5,d)));`,true);
  const waterMat=new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 world; varying vec4 link;
    uniform mat4 mirrorMatrix; varying vec2 coord;void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;coord=uv*2.-1.;
      link=mirrorMatrix*vec4(world,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,fragmentShader:`varying vec3 world; varying vec4 link; varying vec2 coord;
    uniform float clock,night,seeMirror,lightShow; uniform sampler2D mirrorTex;
    void main(){
      vec2 p=world.xz; p=mat2(.92,.39,-.39,.92)*p;
      vec2 wave=vec2(.0);
      vec2 direction=vec2(.7,.715);
      for(int i=0;i<6;i++){
        float f=float(i);
        direction=mat2(-.737,.676,-.676,-.737)*direction;
        float a=dot(p+wave*.045,direction)*(2.61+f*f*1.04)+clock*(1.06+f*.81)+sin(dot(p,direction.yx)*1.3-clock*.49);
        wave+=(.69-.056*f)*sin(a)*direction;
      }
      float sparkle=pow(max(0.,.45*(wave.x+wave.y)),6.);
      vec3 eye=normalize(cameraPosition-world);
      float fresnel=pow(1.-max(0.,eye.y),3.);
      vec3 aqua=mix(vec3(.008,.252,.295),vec3(.004,.068,.128),night);
      vec3 base=mix(aqua,vec3(.27,.69,.74)*(1.-.45*night),.18+.076*wave.x+.091*wave.y);
      vec2 xy=.5+.5*link.xy/max(.001,link.w)+.012*wave;
      vec4 reflectColor=texture2D(mirrorTex,clamp(xy,.001,.999));
      float rim=1.-smoothstep(.86,1.,length(coord));
      base=mix(base,reflectColor.rgb,reflectColor.a*(.44+.39*fresnel)*seeMirror);
      base=base*(.46+.54*rim)+vec3(.5,.88,.99)*(.058*sparkle+.13*fresnel);
      base+=vec3(.15,.39,.67)*lightShow*(.24+.2*sin(length(coord)*17.-clock*2.));
      gl_FragColor=vec4(base,1.);
    `+finish});
  const water=[];
  pools.forEach(([x,z,a,b,rim])=>{
    const surface=new T.CircleGeometry(1,rim?rim.length:112);
    if(rim){
      // 保留圆形 UV 的波纹衰减，将三角扇的外围顶点贴合池壁内侧。
      for(let j=0;j<=rim.length;j++){
        const [u,v]=rim[j%rim.length];
        surface.attributes.position.setXYZ(j+1,u-x,v-z,0);
      }
      surface.computeBoundingSphere();
    }
    const disk=new T.Mesh(surface,waterMat);
    disk.rotation.x=-Math.PI/2;disk.scale.set(a,b,1);disk.position.set(x,.675,z);
    root.add(disk);water.push(disk);
  });
  const rings=new T.InstancedMesh(new T.RingGeometry(.958,1,36),new T.MeshBasicMaterial({transparent:true,opacity:.55,color:0xd3fff9,depthWrite:false,side:T.DoubleSide}),n*3);
  const dummy=new T.Object3D();dummy.rotation.x=-Math.PI/2;rings.frustumCulled=false;root.add(rings);
  const above=[new T.Plane(new T.Vector3(0,1,0),-.668)];
  const rig=new T.Scene(),sun=new T.DirectionalLight(),sky=new T.HemisphereLight();
  rig.add(sun,sky);rig.children.push(root);
  const cam=new T.PerspectiveCamera(68,1,.085,130),clear=new T.Color(),dir=new T.Vector3(),rt=new T.WebGLRenderTarget(544,352,{depthBuffer:true,stencilBuffer:false});
  uniforms.mirrorTex.value=rt.texture;
  let last=-5;
  function reflect(t){
    const P=Kn.position;
    if(P.y<.75||Fn===0&&P.y>23){uniforms.seeMirror.value=0;return}
    if(t-last<(Fn===0?.12:.067))return;
    last=t;uniforms.seeMirror.value=1;
    cam.position.set(P.x,1.35-P.y,P.z);Kn.getWorldDirection(dir);dir.y*=-1;
    cam.up.set(0,-1,0);cam.lookAt(dir.add(cam.position));cam.aspect=Kn.aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    uniforms.mirrorMatrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    const hemi=an.children.find(x=>x.isHemisphereLight);
    sky.color.copy(hemi.color);sky.groundColor.copy(hemi.groundColor);sky.intensity=hemi.intensity+.6*uniforms.night.value;
    sun.color.copy(sm.sun.color);sun.intensity=sm.sun.intensity;
    sun.position.copy(sm.sun.position).sub(sm.sun.target.position);
    const prev=di.getRenderTarget(),opacity=di.getClearAlpha(),shadow=di.shadowMap.autoUpdate;
    di.getClearColor(clear);di.shadowMap.autoUpdate=false;
    const prior=di.clippingPlanes;di.clippingPlanes=above;water.forEach(o=>o.visible=false);
    di.setClearColor(0,0);di.setRenderTarget(rt);di.render(rig,cam);
    di.setRenderTarget(prev);di.setClearColor(clear,opacity);di.shadowMap.autoUpdate=shadow;
    di.clippingPlanes=prior;water.forEach(o=>o.visible=true);
  }
  return (t,delta,night,enable,show=0,distant=false)=>{
    uniforms.clock.value=t;uniforms.night.value=night;uniforms.lightShow.value=show;
    uniforms.pixel.value=di.domElement.height;
    let hits=0;
    for(let i=0;i<n;i++){
      let j=jets[i],mix=attribs.bend.getW(i),open=enable(j,i);
      mix+=Math.sign(open-mix)*Math.min(Math.abs(open-mix),delta*1.63);
      attribs.bend.setW(i,mix);
      if(mix<=.6||Math.abs(j.to[1]-.67)>.2)continue;
      for(let a=0;a<3;a++){
        const u=(t*.76+i*.17+a/3)%1;
        dummy.position.set(j.to[0],.688+u*.004,j.to[2]);dummy.scale.setScalar((.11+u*1.53)*(.6+j.r*2.4));
        dummy.updateMatrix();rings.setMatrixAt(hits++,dummy.matrix);
      }
    }
    rings.count=hits;rings.instanceMatrix.needsUpdate=true;attribs.bend.needsUpdate=true;
    if(distant)uniforms.seeMirror.value=0;
    else reflect(t);
  };
}

function fountainWorld(T){
  const places=[[516.06,-814.98],[738.84,-733.2],[854.46,-736.02]],dist=(a,b)=>Math.hypot(a,b);
  const xy=i=>[we.x-places[i][0],we.z-places[i][1]];
  const near=()=>{
    if(!we||we.z< -816||we.z> -659||we.x<656||we.x>936)return 0;
    return we.x<798?1:2;
  };
  const where=()=>{
    if(we.z< -870||we.z> -685||we.x<481||we.x>893)return -1;
    let [x,z]=xy(0);if(Math.abs(x)<31.5&&z> -45&&z<50)return 0;
    [x,z]=xy(1);if(Math.abs(x)<55&&Math.abs(z)<38)return 1;
    [x,z]=xy(2);return Math.abs(x)<35.5&&Math.abs(z)<45?2:-1;
  };
  let hai,grand,volume=0,haiyanLods=[];
  function trackHaiyan(lods){haiyanLods=lods}
  function mount(id){
    const root=new T.Group();root.position.set(places[id][0],0,places[id][1]);
    root.name=id===1?'海晏堂 · 十二时泉':'远瀛观 · 大水法';an.add(root);
    const fill=new T.HemisphereLight(0xfff1d8,0x8d9bbe,.2);
    const light=new T.PointLight(0xffcb83,0,27,1.35);root.add(fill,light);
    const yard=westernTerrace(T,root,id===1);
    if(id===1){
      const house=buildHaiyan(T,root),animals=zodiacCourt(T,root);
      const water=imperialJets(T,root,animals.jets.concat(house.jets),[[-32,0,1,1,haiyanPool.rim],...house.pools]);
      hai={root,fill,light,yard,house,animals,water};
    }else{
      const falls=buildDashuifa(T,root),house=buildYuanying(T,root),water=imperialJets(T,root,falls.jets,[[0,5,11.13,8.12],[-16,10,4.45,4.45],[16,10,4.45,4.45]]);
      grand={root,fill,light,yard,house,falls,water};
    }
  }
  function height(a,b){
    if(a<683.84||a>890.46||b< -781.02||b> -690)return null;
    if(a<794){
      let x=a-738.84,z=b+733.2;
      if(Math.abs(x)>55||Math.abs(z)>38)return null;
      if(haiyanPool.contains(x,z,.56))return .78;
      return hai?.house.height(x,z,we.y)??.12;
    }
    let x=Math.abs(a-854.46),z=b+736.02;
    if(x>36||Math.abs(z)>45)return null;
    if(x<=21.68&&z>=-41.12&&z<=-8){
      if(x<19.66&&z>=-36.28&&z< -16.6&&(x>=4.2||z< -26.1||x>2.49&&z> -18.42))return 24;
      if(z<=-13.75&&z> -17&&x>2.47&&x<19.72)return 16;
      return 5.52;
    }
    if(z>=-8&&z<3.2&&x>12.92&&x<19.08)return .12+.16875*Math.min(32,1+Math.floor((3.2-z)/.35));
    if(x<4.8&&z< -2.5&&z>=-8)return 8.9;
    if((x/11.62)**2+((z-5)/8.58)**2<1||dist(x-16,z-10)<4.87)return .84;
    return .12;
  }
  function blocked(a,b){
    if(a>=485&&a<548&&b>=-860&&b< -770){
      const x=a-516.06,z=b+814.98;
      return Nt||dist(x,z)>5.74&&mt.building(a,b)>1.19;
    }
    if(a<683.84||a>890.46||b< -781.02||b> -690)return false;
    if(a<794){
      const x=a-738.84,z=b+733.2;
      if(Math.abs(z)>38)return false;
      if(haiyanPool.contains(x,z,.79))return true;
      const level=hai?.house.height(x,z,we.y);
      return level>17||Nt&&level>.18;
    }
    let x=Math.abs(a-854.46),z=b+736.02;
    if((x/11.83)**2+((z-5)/8.78)**2<1||dist(x-16,z-10)<5.02)return true;
    if(z<3.64&&z>=-41.35&&x<21.92){
      if(Nt||height(a,b)>8)return true;
      if(z>-8.64&&z<=-7.74&&Math.abs(x-16)>2.72)return true;
      if(z> -8.34&&z<3.6&&Math.abs(Math.abs(x-16)-3.19)<.38)return true;
    }
    return z>18&&z<44.61&&x>11.17&&x<24.85&&[22.8,32.74,41.3].some(k=>Math.abs(z-k)<3.23);
  }
  const covered=(a,b)=>Math.abs(a-854.46)<19.8&&b< -749.8&&b> -772.65;
  const confined=()=>covered(we.x,we.z)||where()===0||where()===2&&we.y>.6||where()===1&&we.y>.55;
  function frame(dt,sign,all,streams,hour,concert){
    const id=near(),k=garden.season.value,n=Math.max(0,Math.min(1,.53-Math.sin((gn-6)*Math.PI/12)*3.55));
    // Unit 84 still determines visibility outside the courtyard. Render the same
    // hall, reservoir and pool there without changing the active walk or puzzle.
    const distant=id!==1&&haiyanLods.some(mesh=>mesh.visible);
    if(distant)for(const mesh of haiyanLods)mesh.visible=false;
    if((id===1||distant)&&!hai)mount(1);
    if(id===2&&!grand)mount(2);
    if(hai){
      hai.root.visible=id===1||distant;
      hai.fill.visible=hai.light.visible=id===1;
      hai.house.detail(id===1);
      if(distant){
        hai.yard(k,n);hai.house.update(Kt,k,n);
        hai.animals.highlight(sign,Kt,false);
        hai.water(Kt,dt,n,j=>+(j.kind==='shell'||j.kind==='corner'||j.id===sign),0,true);
      }
    }
    if(grand)grand.root.visible=id===2;
    volume=0;if(!id)return;
    const [x,z]=xy(id),w=id===1?hai:grand;
    w.yard(k,n);w.fill.intensity=.25+n*1.36;
    if(id===1){
      w.light.position.set(-33,5,0);w.light.intensity=9+65*n;
      w.house.update(Kt,k,n);w.animals.highlight(sign,Kt,all);
      w.water(Kt,dt,n,j=>+(j.kind==='shell'||j.kind==='corner'||all||j.id===sign),all?.32:0);
      volume=Math.max(0,1-dist(x+34,z)/32)*(all?1:.66);
    }else{
      const indoor=covered(we.x,we.z);
      w.light.position.set(0,10,indoor?-22:3);w.light.intensity=indoor?37+34*n:14+76*n;
      w.falls.update(Kt,k,n);w.house(Kt,k,n,hour);
      if(!indoor)w.water(Kt,dt,n,j=>Number(j.kind==='shell'||!!(streams&(j.kind==='dog'?1:j.kind==='tower'?2:4))),concert?1:0);
      volume=Math.max(0,1-dist(x,z-5)/35)*(streams?1:.51);
    }
  }
  return {near,where,height,blocked,covered,confined,frame,places,xy,trackHaiyan,rush:()=>volume,animal:i=>hai?.animals.mouths[i]};
}
