function createMeadow(T){
  // Ground atlas uses the terrain's own UV transform; let roads and stone courts stay clear.
  const img=document.getElementById('grass'), w=2000,h=1518;
  let base=null;
  function atlas(){
    if(!img.naturalWidth)return false;
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const c=cv.getContext('2d');c.drawImage(img,0,0,w,h);
    const pixels=c.getImageData(0,0,w,h).data;base=new Uint8Array(w*h);
    for(let j=0,k=0;j<base.length;j++,k+=4){
      const r=pixels[k],g=pixels[k+1],b=pixels[k+2];
      // Exclude ochre paths, sand, open water and stone.
      base[j]=g>r+2&&g>b+23&&g<178?1:0;
    }
    cv.width=cv.height=1;return true;
  }
  const world=new T.Group();world.name='汀草 · 花蹊与苔石';an.add(world);
  const compact=matchMedia('(pointer:coarse)').matches||Fn===0;
  const range=compact?17:23,far={value:range},clock={value:0};
  const TAU=2*Math.PI,cos=Math.cos,sin=Math.sin;
  let seed=2341;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const groups=[];
  function shape(name,limit,draw,stone=false){
    const pos=[],rgb=[],ids=[],types=[];
    const v=(x,y,z,t,k=1)=>{pos.push(x,y,z);rgb.push(k,k,k);types.push(t);return types.length-1};
    function tri(a,b,c){ids.push(a,b,c)}
    function petal(x,y,z,a,d,height,width,t){
      const dx=cos(a),dz=sin(a);
      const p=v(x,y,z,t,.65),q=v(x+dx*d*.64-dz*width,y+height*.85,z+dz*d*.64+dx*width,t,1.14),
        r=v(x+dx*d,y+height,z+dz*d,t,1.08),s=v(x+dx*d*.64+dz*width,y+height*.85,z+dz*d*.64-dx*width,t,.92);
      tri(p,q,r);tri(p,r,s);
    }
    function blade(x,y,z,a,d,height,width,t,lean){
      const dx=cos(a),dz=sin(a),sx=cos(a+1.0),sz=sin(a+1.0);
      const baseX=x-.04*dx,baseZ=z-.04*dz;
      const p=v(baseX-sx*width,y,baseZ-sz*width,t,.32),
        q=v(baseX+sx*width,y,baseZ+sz*width,t,.43),
        r=v(x+dx*d*.28+sx*width*.75,y+height*.64,z+dz*d*.28+sz*width*.75,t,.82),
        s=v(x+dx*d*.28-sx*width*.75,y+height*.64,z+dz*d*.28-sz*width*.75,t,.71),
        tip=v(x+dx*d+lean,y+height,z+dz*d,t,1.36);
      tri(p,q,r);tri(r,s,p);tri(s,r,tip);
    }
    function stalk(x,z,y,dx,dz,d,height,width,t,k){
      let last=[];
      for(let j=0;j<2;j++){
        const ring=[];
        for(let a=0;a<3;a++){
          const angle=a*TAU/3;
          ring.push(v(x+dx*d*j+cos(angle)*width,y+height*j,z+dz*d*j+sin(angle)*width,t,k*(.7+j*.3)));
        }
        if(j){for(let a=0;a<3;a++){const b=(a+1)%3;tri(last[a],last[b],ring[a]);tri(ring[a],ring[b],last[b])}tri(...ring)}
        last=ring;
      }
    }
    draw(v,tri,blade,petal,stalk);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setAttribute('plantPart',new T.Float32BufferAttribute(types,1));
    geo.setIndex(ids);geo.computeVertexNormals();
    // Grass blades receive a soft sky-facing normal independent of their thin edges.
    const normals=geo.getAttribute('normal');
    if(!stone)for(let i=0;i<types.length;i++)normals.setXYZ(i,.18*sin(i*1.6),.972,.18*cos(i*1.6));
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    mat.customProgramCacheKey=()=>stone?'meadow-stone':name==='花径'?'meadow-bloom':'meadow-flora';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.meadowTime=clock;shader.uniforms.meadowSeason=garden.season;shader.uniforms.meadowRange=far;
      shader.vertexShader=`attribute float plantPart;
        uniform float meadowTime,meadowSeason,meadowRange;
        vec3 meadowHue(float t, float r){
          if(t>8.5) return mix(vec3(.13,.14,.13),vec3(.23,.19,.154),r);
          if(t>7.5) return mix(vec3(.078,.115,.045),vec3(.178,.207,.104),r);
          if(t>6.5) return vec3(.93,.48,.036);
          if(t>5.5) return mix(vec3(.38,.15,.05),vec3(.94,.72,.39),r);
          if(t>4.5) return vec3(.27,.112,.033);
          vec3 grass=mix(vec3(.082,.20,.038),vec3(.41,.55,.108),r);
          if(meadowSeason>2.5) return mix(vec3(.25,.17,.097),vec3(.53,.42,.27),r);
          if(meadowSeason>1.5){
            if(t>3.5)return mix(vec3(.94,.08,.022),vec3(1.,.66,.093),r);
            return mix(vec3(.268,.129,.023),vec3(.73,.491,.08),r);
          }
          if(meadowSeason>.5){
            if(t>3.5)return mix(vec3(.36,.188,.67),vec3(.995,.935,.78),smoothstep(.36,.68,r));
            return grass*vec3(.49,.78,.79);
          }
          if(t>3.5)return mix(vec3(.99,.16,.27),vec3(1.,.926,.728),smoothstep(.23,.73,r));
          return grass;
        }
      `+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 anchor=instanceMatrix[3].xyz;
        float radial=1.-smoothstep(meadowRange*.73,meadowRange-.8,distance(anchor,cameraPosition));
        float sway=sin(meadowTime*1.72+dot(anchor.xz,vec2(.81,.67)))+.47*cos(meadowTime*2.19+anchor.z);
        float variation=fract(dot(fract(anchor.xz*.431),vec2(21.381,13.617)));
        vec3 tint=meadowHue(plantPart,variation);
        if(meadowSeason>2.5){
          float dust=${stone?'smoothstep(.21,.42,position.y)':'smoothstep(.12,.38,position.y)*.85'};
          tint=mix(tint,vec3(.69,.77,.86),dust);
          ${name==='花径'?'transformed.y*=.04;':''}
        }
        vColor.rgb*=tint;
        ${stone?'':'transformed.x+=sway*.088*max(0.,position.y);'}
        if(distance(anchor.xz,vec2(-83.,-86.))<10.0){
          radial*=smoothstep(.82,1.92,distance(anchor.xz,cameraPosition.xz));
          if(anchor.z>-83.3&&abs(anchor.x+83.)<4.)radial*=.42;
        }
        transformed*=radial;
      `);
      if(!stone)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        if(!gl_FrontFacing) normal=-normal;
      `);
    };
    const mesh=new T.InstancedMesh(geo,mat,limit);
    mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=!compact;mesh.count=0;mesh.name=name;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(mesh);groups.push(mesh);
    return mesh;
  }
  const grass=shape('细草',compact?1200:2900,(_,__,blade)=>{
    for(let j=0;j<9;j++){
      const a=j*2.3999,span=.06+.27*rand(),h=.11+rand()*.25;
      blade(cos(a)*span,-.055,sin(a)*span,a,span*.57,h,.022+rand()*.022,1,.035);
    }
  });
  const bloom=shape('花径',compact?200:470,(_,__,blade,petal,stalk)=>{
    for(let n=0;n<2;n++){
      const x=n?.12:-.13,z=n?-.06:.05,dx=n?-.6:1,dz=n?.75:0,h=.38+.13*n;
      stalk(x,z,-.06,dx,dz,.074,h+.06,.012,2,.84);
      petal(x+dx*.04,.15,z+dz*.04,n*3.14,.15,.11,.046,1);
      for(let i=0;i<5;i++)petal(x+dx*.074,h,z+dz*.074,TAU*i/5+n,.075,.03+.015*rand(),.032,4);
      stalk(x+dx*.074,z+dz*.074,h-.008,0,0,0,.036,.026,7,1.2);
    }
  });
  const reed=shape('蒲苇',compact?165:330,(_,__,blade,petal,stalk)=>{
    for(let j=0;j<8;j++){
      const a=j*2.4,d=.26*rand();
      blade(cos(a)*d,-.18,sin(a)*d,a,.14+rand()*.33,.69+rand()*.64,.027,1,.042);
    }
    for(let n=0;n<2;n++){
      const x=n?.18:-.09,z=n?-.12:.06,h=n?.86:1.24,dx=n?.14:-.06,dz=n?.11:.05;
      stalk(x,z,-.22,dx,dz,1,h+.22,.015,2,.8);
      stalk(x+dx,z+dz,h,dx,dz,.19,.232,.037,n?5:6,.95);
    }
  });
  const stones=shape('苔矶',compact?85:160,(v,tri)=>{
    for(let n=0;n<2;n++){
      const size=n?.52:1,xx=n?.45:0,zz=n?.16:0;
      let last=[];
      for(let j=0;j<3;j++){
        const ring=[];
        for(let i=0;i<6;i++){
          const a=i*TAU/6+j*.17,dist=size*[.53,.55,.35][j]*(.73+.45*rand());
          ring.push(v(xx+cos(a)*dist,(-.25+j*.34+rand()*.12)*size,zz+sin(a)*dist*.72,j===2&&rand()>.33?8:9,.36+.31*j+.16*rand()));
          if(i>1&&j===2)tri(ring[0],ring[i],ring[i-1]);
        }
        if(j)for(let i=0;i<6;i++){
          const b=(i+1)%6;tri(last[i],ring[i],last[b]);tri(ring[i],ring[b],last[b]);
        }
        last=ring;
      }
    }
  },true);
  const dummy=new T.Object3D();
  // 迎晖殿院南沿。两角门的草带夹在内路与门殿台明之间，不整片清空。
  function yingStoneDistance(x,z){
    const dx=Math.abs(x-qichunMoon.x),gap=Math.abs(dx-yingCorner.offset);
    const d=z-yingCorner.z;
    const rect=(side,n,s)=>Math.hypot(Math.max(0,side),Math.max(0,n-z,z-s));
    const lane=yingLaneHalf(Math.min(z,yingCorner.z-1.185));
    return Math.min(
      Math.max(0,z-yingLaneStart),
      rect(dx-5.574,621.46,629.14),
      rect(gap-lane,yingLaneStart,yingCorner.z-1.185),
      rect(gap-1.38,yingCorner.z-1.185,yingCorner.z+1.185),
      Math.hypot(Math.max(0,gap-yingPierEdge(dx>yingCorner.offset)),Math.max(0,Math.abs(d)-.635)),
      Math.hypot(Math.max(0,gap-1.99),Math.max(0,Math.abs(d)-.459)),
      rect(gap-1.45,yingCorner.z+1.185,yingCorner.z+1.51),
      rect(dx-yingCorner.offset-1.522,yingCorner.z+1.51,yingCorner.z+3.97)
    );
  }
  function add(mesh,x,y,z,size,vertical=1){if(Math.abs(x-165)<2.4&&Math.abs(z+101)<5.72)return;
    if(mesh.count>=mesh.instanceMatrix.count)return;
    dummy.position.set(x,Math.abs(x-62.57)<5.92&&Math.abs(z+86.16)<5.34?-14:y,z);
    dummy.rotation.y=rand()*TAU;
    if((mesh===grass||mesh===bloom)&&z>620&&z<632.6&&Math.abs(x-qichunMoon.x)<10.5){
      // 保持每格随机顺序，按旋转后的最长叶尖、花枝及风摆分别限幅。
      size=Math.min(size,(yingStoneDistance(x,z)-.025)/(mesh===grass ? .60 : .36));
      if(size<.22)return;
    }
    // 东跨院横门北长南短。按铺石和门枕柱座的并集收草，保留原格子的随机序列。
    if(Math.abs(x-annexDoor.x)<2.6&&Math.abs(z-annexDoor.z)<2.2){
      const u=Math.abs(x-annexDoor.x),d=z-annexDoor.z;
      const path=Math.hypot(Math.max(0,u-courtSill.half),Math.max(0,-courtSill.outer-d,d-courtSill.inner));
      const seat=Math.hypot(Math.max(0,u-1.52),Math.max(0,Math.abs(d)-.498));
      // 细草最远叶尖 .33 × 1.57，加偏斜与风摆取 .60。临石逐渐缩小。
      size=Math.min(size,(Math.min(path,seat)-.025)/.60);
      if(size<.22)return;
    }
    dummy.scale.set(size,size*vertical,size);
    dummy.updateMatrix();mesh.setMatrixAt(mesh.count++,dummy.matrix);
  }
  const cells=[];
  const delta=compact?.79:.67,reach=Math.ceil((range+1)/delta);
  for(let i=-reach;i<=reach;i++)for(let k=-reach;k<=reach;k++){
    const d=i*i+k*k;if(d<=reach*reach)cells.push([i,k,d]);
  }
  cells.sort((a,b)=>a[2]-b[2]);
  let lastX=NaN,lastZ=NaN;
  // 原地表图不含正觉寺西墙接路。与 park.js 的弯道和北岔口同线，路缘留草。
  function westTemplePath(x,z){
    if(x<425||x>434.5||z<607||z>669)return false;
    const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
    const mid=431.55-.94*smooth((z-627)/21)+.39*Math.sin((z-610)*.16)
      -1.94*(1-smooth((z-608.4)/3.6))-2.8*smooth((z-662)/6);
    return Math.abs(x-mid)<1.38||Math.hypot((x-430.2)*.79,z-616.9)<1.15;
  }
  // 正觉寺东山只让草花长在缓坡。采样覆盖草簇根部，避免在折面尖顶误判为平地。
  function eastRock(x,z,y){
    if(x<533||x>546||z<599||z>690)return false;
    const r=.39;
    const e=mt.land(x+r,z)-y,w=mt.land(x-r,z)-y;
    const n=mt.land(x,z-r)-y,s=mt.land(x,z+r)-y;
    return Math.max(Math.abs(e),Math.abs(w),Math.abs(n),Math.abs(s))>.16||
      Math.hypot(e-w,n-s)>.29;
  }
  function carpet(cx,cz){
    const a=Math.round(cx/delta),b=Math.round(cz/delta);
    if(a===lastX&&b===lastZ)return;
    lastX=a;lastZ=b;
    for(const g of groups)g.count=0;
    for(const cell of cells){
      const tx=a+cell[0],tz=b+cell[1];
      seed=Math.imul(tx,1597334677)^Math.imul(tz,3812015801);
      const x=(tx+rand()-.5)*delta,z=(tz+rand()-.5)*delta;
      const y=mt.land(x,z);
      if(onTemplePass(x,z)||westTemplePath(x,z)||westHutStone(x,z)||eastRock(x,z,y))continue;
      if(y< -1.01||mt.building(x,z)>-4.9||inRiceBed(x,z))continue;
      if(x>482&&x<550&&z< -766&&z> -862)continue;
      const drift=Math.sin(x*.64+Math.cos(z*.5))*.36+Math.cos(z*.48+x*.27)*.37;
      if(y<-.09){
        if(rand()>.58+drift)continue;
        if(rand()<.16&&y>-.84)add(stones,x,y-.075,z,.64+.69*rand(),.59+.49*rand());
        else add(reed,x,y-.06,z,.65+.44*rand(),.74+.43*rand());
        continue;
      }
      const col=Math.floor(990+x*2/2.82),row=Math.floor(736+z*2/2.82);
      if(!base[col+row*w])continue;
      const density=rand();
      if(density>.69+drift*.49)continue;
      const size=.71+.49*rand()+.26*drift;
      add(grass,x,y-.018,z,size,.7+.53*rand());
      if(drift>-.05&&rand()<.13+drift*.8)add(bloom,x,y-.018,z,size,.86+.32*rand());
      else if(density<.033&&(y>.42||y<-.024)){
        const bank=mt.land(x+.42,z+.36)-y;
        if(Math.abs(bank)>.046)add(stones,x,y-.1,z,.68+rand()*.81,.66+.57*rand());
      }
    }
    for(const g of groups){g.visible=g.count>0;g.instanceMatrix.needsUpdate=true}
  }
  return dt=>{
    clock.value=Kt;
    const eye=Kn.position;
    world.visible=eye.y<range+13&&eye.y-mt.land(eye.x,eye.z)<range;
    if(world.visible&&(base||atlas()))carpet(eye.x,eye.z);
  };
}

function seasonsInAir(T){
  const {sin,cos,PI}=Math,circle=2*PI,mod=(f,m)=>f-m*Math.floor(f/m),vec=new T.Object3D();
  let seed=1481;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const drops=new Float32Array(1590*6),g=new T.BufferGeometry(),sheet=new T.Group();
  sheet.name='风物 · 雨雪与花信';an.add(sheet);
  g.setAttribute('position',new T.BufferAttribute(drops,3));
  const rain=new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,color:0xe8f6ff,opacity:.36,depthWrite:false}));rain.frustumCulled=false;sheet.add(rain);
  const samples=Array.from({length:1590},()=>[rand()*32,rand()*32,rand()*18,rand(),rand()*circle]);
  function stamp(k){
    const cv=document.createElement('canvas');cv.width=cv.height=96;
    const c=cv.getContext('2d');c.translate(48,48);
    const grad=c.createRadialGradient(0,0,0,0,0,46);
    if(k===1||k===3){
      grad.addColorStop(0,k===1?'#fffbd7':'#ffffff');grad.addColorStop(k===1?.11:.52,k===1?'#fff8a7':'#f6faff');
      grad.addColorStop(k===1?.31:.85,k===1?'#ffe76760':'#deedff20');grad.addColorStop(1,'#fffbec00');
      c.fillStyle=grad;c.fillRect(-48,-48,96,96);
    }else{
      if(k===0){
        grad.addColorStop(0,'#ffb6c0');grad.addColorStop(1,'#fff3ef');c.fillStyle=grad;
        c.beginPath();c.moveTo(0,42);c.bezierCurveTo(-48,0,-32,-58,0,-28);c.bezierCurveTo(35,-58,43,7,0,42);c.fill();
      }else{
        grad.addColorStop(0,'#e85a17');grad.addColorStop(1,'#ffd34d');c.fillStyle=grad;
        for(const j of [-2,-1,0,1,2]){
          c.save();c.translate(0,17);c.rotate(j*.67);c.beginPath();c.moveTo(0,0);c.lineTo(-12,-19);c.lineTo(-7,-20);c.lineTo(0,-60+Math.abs(j)*12);c.lineTo(9,-21);c.lineTo(13,-20);c.fill();c.restore()
        }
        c.fillStyle='#8e481d';c.fillRect(-2,16,3,28);
      }
    }
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,depthWrite:false,alphaTest:.022,blending:k===1?T.AdditiveBlending:T.NormalBlending}),760);
    mesh.frustumCulled=false;mesh.renderOrder=981;mesh.visible=false;sheet.add(mesh);return mesh;
  }
  const petals=[0,1,2,3].map(stamp);
  function roof(x,z){
    return palace.inDoor(x,z)||market.covered(x,z)||west.covered(x,z)||Math.hypot(x+334.5,z+83.38)<3.95;
  }
  function update(k,t,eye,amount,night){
    sheet.visible=!(roof(eye.x,eye.z)&&eye.y<13);
    if(!sheet.visible)return;
    const wet=amount>.03&&k!==3,low=Fn===0;
    rain.visible=wet;
    if(wet){
      const n=low?990:1590;
      rain.material.opacity=(.27+.08*night)*amount;
      g.setDrawRange(0,n*2);
      for(let j=0;j<n;j++){
        const [a,b,phase,u]=samples[j];
        const x=eye.x+mod(a-eye.x+t*1.92,26)-13,z=eye.z+mod(b-eye.z+t*.14,26)-13;
        let y=eye.y+mod(phase-t*(13+5*u)-eye.y,17)-8.5;
        let i=j*6,length=.19+.29*u;
        if((y<12&&roof(x,z))||underSummitRoof(x,y,z)||
            underSummitRoof(x+.135*length,y-length,z+.016*length))y=-4;
        drops[i++]=x;drops[i++]=y;drops[i++]=z;drops[i++]=x+.135*length;drops[i++]=y-length;drops[i]=z+.016*length;
      }
      g.attributes.position.needsUpdate=true;
    }
    for(let j=0;j<4;j++)petals[j].visible=j===k;
    const m=petals[k],fly=k===1,snow=k===3;
    if(fly&&(night<.1||wet)){m.visible=false;return}
    const n=Math.round((low?.75:1)*(snow?130+610*amount:fly?95:k===0?196:132));
    const unit=snow?.072:fly?.185:k===2?.142:.108;
    let count=0;
    for(let j=0;j<n;j++){
      const [a,b,phase,u,beta]=samples[j],osc=t*(.7+u*.56)+beta;
      const x=eye.x+mod(a-eye.x+t*(fly?.09:.51)+.65*sin(osc),23)-11.5,z=eye.z+mod(b-eye.z+.68*cos(osc*.69)+t*.18,23)-11.5;
      const y=fly?.51+u*2.3+.39*sin(t*2+beta):eye.y+mod(phase-t*(.53+u*.64)-eye.y,14)-7;
      if(y<-.59||y<12&&roof(x,z)||underSummitRoof(x,y,z))continue;
      const d=(x-eye.x)**2+(z-eye.z)**2+(y-eye.y)**2;
      if(d<(fly?3.4:1.03)||d>149)continue;
      const scale=unit*(.63+u*.66)*Math.min(1,Math.sqrt(d)*.35)*Math.min(1,(149-d)/48)*(fly?.7+.29*sin(osc*3):1);
      vec.position.set(x,y,z);vec.scale.setScalar(scale);vec.quaternion.copy(Kn.quaternion);
      if(!fly&&!snow){vec.rotateZ(osc);vec.rotateY(1.15*sin(osc*1.6));vec.rotateX(.67*cos(osc*1.8))}
      vec.updateMatrix();m.setMatrixAt(count++,vec.matrix);
    }
    m.count=count;m.instanceMatrix.needsUpdate=true;m.material.opacity=fly?night:(.93-.41*night)*(wet?.6:1);
  }
  return update;
}

// Split-trunk peach. The long, low flowering bough grows along local +X.
function plantPeach(T,root,seed=121,bank=0){
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const vec=(x,y,z)=>new T.Vector3(x,y,z),rgb=c=>new T.Color(c);
  const {cos,sin,PI}=Math,turn=PI*2,up=vec(0,1,0);
  const offset=(a,r,h)=>vec(r*cos(a),h,r*sin(a)),add=(p,q)=>p.clone().add(q);
  const basis=d=>{
    const u=vec(0,0,0).crossVectors(d,Math.abs(d.y)>.9?vec(1,0,0):up).normalize();
    return [u,vec(0,0,0).crossVectors(d,u).normalize()];
  };
  function batch(){
    const p=[],cl=[],idx=[];
    function point(v,c){p.push(v.x,v.y,v.z);cl.push(c.r,c.g,c.b);return p.length/3-1}
    return {p,cl,idx,point,tri:(a,b,c)=>idx.push(a,b,c)};
  }
  const wood=batch(),pink=batch(),shoot=batch(),leaf=batch(),fruit=batch();
  // Off-centre elliptical sections follow the direction of the branch. Alternate
  // warm ridges and dark fissures on the trunk to break up the long silhouette.
  function limb(path,radii,n){
    let edge,ref;
    const grain=Array.from({length:n},(_,i)=>(.72+.52*rnd())*(i%3===1?.74:1.07));
    for(let k=0;k<path.length;k++){
      const o=path[k],d=path[Math.min(k+1,path.length-1)].clone().sub(path[Math.max(k-1,0)]).normalize();
      let u=ref?ref.clone().addScaledVector(d,-ref.dot(d)).normalize():basis(d)[0];
      ref=u;
      let v=vec(0,0,0).crossVectors(d,u),ring=[];
      for(let i=0;i<n;i++){
        const angle=turn*i/n+.11*k,r=radii[k]*(.93+rnd()*.14);
        let c=rgb(n>5?0x654235:0x723f32).multiplyScalar(grain[i]*(.82+.34*rnd()));
        ring.push(wood.point(o.clone().addScaledVector(u,cos(angle)*r).addScaledVector(v,sin(angle)*r*.9),c));
      }
      if(edge)for(let i=0;i<n;i++){
        const j=(i+1)%n;
        wood.tri(edge[i],edge[j],ring[i]);wood.tri(edge[j],ring[j],ring[i]);
      }
      edge=ring;
    }
  }
  function lance(p,d,long,size,target){
    const [u,v]=basis(d),angle=turn*rnd(),w=u.multiplyScalar(cos(angle)).addScaledVector(v,sin(angle));
    const c=target===shoot?rgb(0x99bf52):rgb(0x639545);
    c.multiplyScalar(.66+rnd()*.66);
    const at=(t,b,l,tint)=>target.point(p.clone().addScaledVector(d,long*t).addScaledVector(w,b*size).addScaledVector(up,l*size),c.clone().multiplyScalar(tint));
    const a=at(0,0,0,.55),b=at(.36,-1,0,.8),m=at(.39,0,.53,1.12),e=at(.36,1,0,.86);
    const h=at(.75,-.62,-.06,1),f=at(.75,.64,-.08,1),tip=at(1,0,-.69,1.4);
    target.tri(a,b,m);target.tri(a,m,e);target.tri(b,h,m);target.tri(m,h,tip);target.tri(m,tip,f);target.tri(m,f,e);
  }
  function bud(p,d,r){
    const [u,v]=basis(d),a=fruit.point(p,rgb(0x793e38)),tip=fruit.point(p.clone().addScaledVector(d,r*2.35),rgb(0xffd7d6)),ring=[];
    for(let j=0;j<5;j++){
      let t=turn*j/5;
      ring.push(fruit.point(p.clone().addScaledVector(u,r*cos(t)).addScaledVector(v,r*sin(t)).addScaledVector(d,r*1.42),rgb(j%2?0xf287a4:0xd64c75)));
    }
    for(let j=0;j<5;j++){let k=(j+1)%5;fruit.tri(a,ring[k],ring[j]);fruit.tri(ring[j],ring[k],tip)}
  }
  function blossom(p,d,r,detail){
    const [u,v]=basis(d),start=rnd()*turn;
    const cream=rgb(bank?0xffe4e2:0xffdee5).lerp(rgb(0xfff9ef),rnd());
    const blush=rgb(bank?[0xdd6381,0xf48794,0xf9b0ba][bank%3]:0xff819e).lerp(cream,rnd()*.73);
    const fill=rgb(0xcc385d),calyx=rgb(0x843d3a),gold=rgb(0xffbd20),pollen=rgb(0xffed93);
    const o=p.clone().addScaledVector(d,r*.185),base=pink.point(p,calyx),axis=pink.point(o,fill);
    for(let k=0;k<5;k++){
      const t=start+turn*k/5,R=r*(.88+.17*rnd()),a=u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t));
      const b=u.clone().multiplyScalar(-sin(t)).addScaledVector(v,cos(t)),lip=.28+rnd()*.24;
      const at=(x,y,z,color)=>pink.point(o.clone().addScaledVector(a,x*R).addScaledVector(b,y*R).addScaledVector(d,z*R),color);
      const left=at(.52,-.403,.28,blush),right=at(.5,.41,.185,blush),center=at(.525,0,.044,blush);
      const l=at(.878,-.30,lip+.086,cream),m=at(.972,.035,lip-.048,cream),h=at(.918,.295,lip,cream);
      pink.tri(axis,center,left);pink.tri(axis,right,center);
      if(detail){
        const edge=[left,at(.704,-.402,.284,cream),l,at(1.024,-.128,lip+.045,cream),m,
          at(1.018,.172,lip+.032,cream),h,at(.72,.394,.26,cream),right];
        for(let k=1;k<edge.length;k++)pink.tri(edge[k-1],center,edge[k]);
      }else{
        pink.tri(left,center,l);pink.tri(l,center,m);pink.tri(m,center,h);pink.tri(h,center,right);
      }
      const sepal=at(.54,.366,.068,calyx);
      pink.tri(base,at(.18,.264,.017,calyx),sepal);
      pink.tri(base,sepal,at(.302,.067,-.024,calyx));
      const z=.31+rnd()*.157;
      const tip=at(.196,.027,z,pollen);
      pink.tri(axis,at(.037,.041,0,fill),tip);
      pink.tri(tip,at(.14,.07,z+.053,gold),at(.244,.025,z+.064,gold));
      if(detail){
        const t2=at(.24,-.132,z-.051,pollen);
        pink.tri(axis,at(.034,-.068,.025,fill),t2);pink.tri(t2,at(.21,-.17,z+.04,gold),at(.28,-.1,z,gold));
      }
    }
  }
  const trunk=[[0,-.18,0],[-.06,.18,.02],[-.26,.57,.08],[-.33,.87,.04],[-.21,1.20,-.07],[.012,1.44,-.09],[.13,1.77,.05],[-.065,2.10,.14],[-.13,2.45,.19],[.043,2.88,.22],[.28,3.19,.14]].map(a=>vec(...a));
  limb(trunk,[.47,.33,.24,.20,.224,.197,.18,.154,.114,.085,.055],16);
  for(let j=0;j<7;j++){
    const a=j*turn/7,r=.72+rnd()*.47;
    limb([trunk[2],offset(a,.35,.155),offset(a+.11,r*.74,.06),offset(a-.17,r,-.087)],[.145,.123,.074,.017],6);
  }
  const arms=[
    [5,[[.49,1.72,-.16],[.97,1.98,-.06],[1.49,2.01,.07],[1.98,2.42,.13],[2.61,2.61,.14],[3.13,2.66,.02],[3.59,3.06,-.11]]],
    [4,[[-.74,1.61,-.22],[-1.1,2.12,-.47],[-1.67,2.28,-.67],[-2.1,2.53,-.7],[-2.46,2.96,-.79]]],
    [6,[[.43,2.09,.53],[.76,2.39,1.04],[.62,2.79,1.41],[.96,2.98,1.77],[1.26,3.34,2.01]]],
    [6,[[.42,2.19,-.52],[.68,2.67,-.89],[1.14,2.91,-.87],[1.45,3.34,-1.33],[1.93,3.63,-1.4]]],
    [7,[[-.53,2.19,.39],[-.97,2.44,.79],[-1.24,2.95,1.08],[-1.81,3.11,1.25],[-2.26,3.57,1.31]]],
    [8,[[-.42,2.88,.061],[-.52,3.43,-.35],[-.93,3.65,-.43],[-1.4,3.91,-.68]]],
    [10,[[.45,3.48,.36],[.74,3.79,.41],[1.22,3.84,.34],[1.81,4.09,.44]]],
    [10,[[.16,3.71,.11],[.2,4.05,.14],[-.066,4.46,.29]]]
  ];
  // Paired long and short shoots keep gaps between the flower sprays.
  for(let [index,[from,knots]] of arms.entries()){
    const path=[trunk[from],...knots.map(a=>vec(...a))],east=index===0;
    if(bank){
      for(let j=1;j<path.length;j++){
        const p=path[j],f=j/(path.length-1);
        p.y+=f*(east?-.62+.23*sin(bank):.51*sin(bank*4+index*1.31));
        p.x*=1+f*(east?.218:.158*cos(index+bank));
        p.z+=.318*f*sin(bank*index+j*.328);
      }
    }
    const wide=from<7?.14:from<10?.11:.072;
    limb(path,path.map((_,i)=>wide*(1-.9*i/knots.length)),8);
    for(let j=1;j<path.length;j++){
      const origin=path[j-1].clone().lerp(path[j],.65+.34*rnd());
      let angle=Math.atan2(path[j].z-path[j-1].z,path[j].x-path[j-1].x)+(j%2?-1:1)*(.56+rnd()*1.02);
      const long= (.56+rnd()*.46)*(origin.y>3.8?.54:1);
      const rise=origin.y>4?.21:(j%4===0?.13:.33)+rnd()*.26;
      const middle=add(origin,offset(angle-.35,.49*long,rise*.37));
      const end=add(origin,offset(angle,long,rise));
      limb([origin,middle,end],[.035,.024,.006],5);
      for(let i=0;i<3;i++){
        const anchor=i===0?origin.clone().lerp(middle,.67):i===1?middle.clone().lerp(end,.44):end;
        const dir=angle+(i===0?-1.55:i===1?1.31:-.17)+rnd()*.73;
        const high=anchor.y>4.13;
        const len=.33+rnd()*.34,dy=high?.15*rnd():.14+rnd()*.36-(i===1?.28:0);
        const half=add(anchor,offset(dir+.25,.53*len,dy*.58));
        const tip=add(anchor,offset(dir,len,dy));
        limb([anchor,half,tip],[.014,.01,.0036],4);
        const shootAt=k=>k<.5?anchor.clone().lerp(half,k*2):half.clone().lerp(tip,2*k-1);
        const flowerCount=bank?(east?6:2+Math.floor(rnd()*(bank%3+2))):east?5:3+(rnd()<.83?1:0);
        for(let f=0;f<flowerCount;f++){
          const t=(f+.15+rnd()*.77)/flowerCount;
          const a=dir+f*2.4+.43*rnd();
          const d=offset(a,1,.88*rnd()-.24).normalize();
          if(east&&f%2===1)d.set(.59*rnd()-.295,.45*rnd()-.14,f===1?1:-1).normalize();
          if(f===1&&j%2===0)d.y=.84;
          d.normalize();
          const r=(east?.10:.086)+rnd()*.047;
          blossom(shootAt(t),d,r,east);
        }
        for(let l=0;l<10;l++){
          const a=dir+2.41*l,base=shootAt((l+rnd())*.1);
          const d=offset(a,1,.91*rnd()-.34).normalize();
          lance(base,d,.205+.118*rnd(),.039+.026*rnd(),leaf);
          if(l%4===1)lance(base,d,.127+.091*rnd(),.026+.018*rnd(),shoot);
        }
        bud(tip,offset(dir,1,.36+rnd()).normalize(),.035+rnd()*.018);
        if(east||j%2===1)bud(shootAt(.81),offset(dir+1.11,1,.24+rnd()).normalize(),.032+rnd()*.021);
      }
    }
  }
  const breeze={value:0};
  const material=new T.MeshLambertMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide});
  material.onBeforeCompile=s=>{
    s.uniforms.peachWind=breeze;
    s.vertexShader='uniform float peachWind;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float sway=smoothstep(.8,4.7,position.y+.42*abs(position.x));
      transformed.xz+=sway*vec2(.045*sin(peachWind*1.6+position.y+position.z*.37),.036*sin(peachWind*1.12+position.x));
    `);
  };
  material.customProgramCacheKey=()=>'peachCanopy01';
  function finish(data,name){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(data.cl,3));
    geo.setIndex(data.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,material);
    mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=data===wood;
    root.add(mesh);return mesh;
  }
  const trunkMesh=finish(wood,'桃干 · 卧枝');
  // Keep the same branch sway as the blossoms. Give only the old wood
  // shallow, broken bark ridges; fine scratches run across the shoots.
  const rind=material.clone(),swaySource=material.onBeforeCompile;
  rind.customProgramCacheKey=()=>'peachRind';
  rind.onBeforeCompile=s=>{
    swaySource(s);
    s.uniforms.peachMap=terrainFibres;
    s.vertexShader='varying vec3 barkP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n barkP=position;');
    s.fragmentShader='varying vec3 barkP;uniform sampler2D peachMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 trunkUV=vec2(barkP.x+.63*barkP.z-.214*barkP.y,barkP.y);
      vec3 dark=texture2D(peachMap,trunkUV*vec2(.784,.13)).rgb;
      vec3 fleck=texture2D(peachMap,trunkUV*vec2(.29,1.64)+dark.g*.022).rgb;
      float aged=1.-smoothstep(.25,2.66,barkP.y);
      float scar=smoothstep(.65,.84,fleck.g);
      diffuseColor.rgb*=.64+.46*dark.r+.21*fleck.b+.16*dark.g;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.181,.155,.114),aged*.38+scar*.41);
    `);
  };
  trunkMesh.material=rind;
  const flowers=finish(pink,'五瓣春桃'),tips=finish(shoot,'初生桃叶'),foliage=finish(leaf,'披针叶'),buds=finish(fruit,'桃花苞');
  const bark=trunkMesh.geometry.getAttribute('color'),barkOrig=bark.array.slice(),normals=trunkMesh.geometry.getAttribute('normal');
  const greens=foliage.geometry.getAttribute('color'),greenOrig=greens.array.slice();
  const snow=rgb(0xe1edff),fall=rgb(0xf5ae37),leafSeed=seed;
  let seasonNow=-1;
  return (time,season,night)=>{
    breeze.value=time;
    if(seasonNow===season)return;
    seasonNow=season;
    flowers.visible=tips.visible=buds.visible=season===0;
    foliage.visible=season===1||season===2;
    if(foliage.visible){
      seed=leafSeed;
      greens.array.set(greenOrig);
      if(season===2)for(let i=0;i<greens.count;i+=7){
        const tint=fall.clone().lerp(rgb(0xc23a1a),rnd()*.83);
        for(let j=i;j<i+7;j++){
          let s=Math.min(1.37,greens.getY(j)*2.23);
          greens.setXYZ(j,tint.r*s,tint.g*s,tint.b*s);
        }
      }
      greens.needsUpdate=true;
    }
    bark.array.set(barkOrig);
    if(season===3)for(let i=0;i<bark.count;i++){
      const t=Math.min(1,Math.max(0,(normals.getY(i)-.23)*2.2));
      bark.setXYZ(i,bark.getX(i)*(1-t)+snow.r*t,bark.getY(i)*(1-t)+snow.g*t,bark.getZ(i)*(1-t)+snow.b*t);
    }
    bark.needsUpdate=true;
  };
}

function plantingPoints(T){
  const groves=[[-675.62,119.3,1.87,48],[-666.31,111.8,-.73,93],
    [-657.32,199.2,-.46,117],[-667.58,207.5,1.03,31],[-912.1,-218.31,2.07,1],[-919.5,-204.3,-1.64,121],[-926.3,-205.1,1.25,63],[-918.4,-233.1,1.2,29],[289.43,-693.1,-.5,1],[302,-694.5,2.6,69],[344,-695.2,1.8,23],[352.2,-694.6,1.3,12]];
  const list=[];
  for(const [x,z,r,seed] of groves){
    let y=mt.land(x,z);if(y<-.66)continue;
    const root=new T.Group();root.name='桃花汀';root.position.set(x,Math.max(-.43,y)-.04,z);root.rotation.y=r;
    root.visible=false;an.add(root);list.push({root,x,z,seed});ornaments.push([x,z]);
  }
  return function updateTrees(month,t,night){
    for(const f of list){
      const d=Math.hypot(f.x-Kn.position.x,f.z-Kn.position.z);
      f.root.visible=d<74;
      if(!f.root.visible)continue;
      if(!f.update)f.update=plantPeach(T,f.root,f.seed);
      f.update(t,month,night);
    }
  }
}
function initNature(T){
  const grass=createMeadow(T),weather=seasonsInAir(T),peaches=plantingPoints(T);plantShadows(T);
  return dt=>{
    const k=garden.season.value,n=Math.max(0,Math.min(1,.53-Math.sin((gn-6)*Math.PI/12)*3.55));
    grass(dt);peaches(k,Kt,n);weather(k,Kt,Kn.position,rainLevel.value,n);
    stillWater.frame(Math.max(rainLevel.value,lake.optics.uShower.value));
  }
}
