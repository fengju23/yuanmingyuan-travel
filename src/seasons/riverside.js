// The foreground willow of plate 13 has a low fork, a bent trunk and
// distinct curtains over the inlet. Bearings point out from each bank.
function riverWorkshop(T,seed){
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const V=(...a)=>new T.Vector3(...a),C=c=>new T.Color(c);
  const radial=(a,d,y)=>V(Math.cos(a)*d,y,Math.sin(a)*d);
  function batch(){
    const positions=[],colors=[],weight=[],indices=[];
    function point(p,c,k=1,w=0){
      positions.push(p.x,p.y,p.z);colors.push(c.r*k,c.g*k,c.b*k);weight.push(w);
      return weight.length-1;
    }
    function quad(a,b,c,d){indices.push(a,b,d,b,c,d)}
    function finish(parent,name,wind){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
      const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
      if(wind){
        g.setAttribute('pendant',new T.Float32BufferAttribute(weight,1));
        mat.customProgramCacheKey=()=>'shorePendulous';
        mat.onBeforeCompile=s=>{
          s.uniforms.shoreTime=wind;
          s.vertexShader='attribute float pendant;uniform float shoreTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float a=1.47*shoreTime+.47*position.z+.37*position.x;
            transformed.xz+=pendant*vec2(.084*sin(a)+.036*cos(a*2.2+position.y),.042*cos(a*.85)+.024*sin(position.y+a*1.7));
          `);
        };
      }
      const obj=new T.Mesh(g,mat);obj.userData.riverside=true;obj.name=name;obj.receiveShadow=true;parent.add(obj);
      return obj;
    }
    return {point,quad,finish,triangle:(a,b,c)=>indices.push(a,b,c)};
  }
  return {V,C,rand,radial,batch};
}

function bankWillows(T,parent,locations,seed,land=()=>0){
  const {V,C,rand,radial,batch}=riverWorkshop(T,seed);
  const {PI,sin,cos,sqrt,max,min}=Math,tau=PI*2,wind={value:0};
  const bark=batch(),wands=batch(),leaves=batch();
  const brown=C(0x564236),oak=C(0x76604b),moss=C(0x657146);
  function limb(path,r,R,facets=8){
    const curve=new T.CatmullRomCurve3(path),n=path.length*2;
    let last,side=V(0,0,1);
    const grooves=Array.from({length:facets},()=>.67+.53*rand());
    for(let j=0;j<=n;j++){
      const t=j/n,p=curve.getPoint(t),d=curve.getTangent(t);
      side.addScaledVector(d,-side.dot(d)).normalize();
      const u=V().crossVectors(d,side),ring=[];
      const radius=(r+(R-r)*t)*(1+.08*sin(t*15));
      for(let i=0;i<facets;i++){
        const a=tau*i/facets+t*.91,k=grooves[i];
        const v=u.clone().multiplyScalar(cos(a)).addScaledVector(side,sin(a));
        const color=brown.clone().lerp(oak,rand()*.63).lerp(moss,max(0,v.y)*.67);
        ring.push(bark.point(p.clone().addScaledVector(v,radius*(.8+.19*k)),color,k));
      }
      if(last)for(let i=0;i<facets;i++){
        const k=(i+1)%facets;bark.quad(last[i],last[k],ring[k],ring[i]);
      }
      last=ring;
    }
  }
  // Both sides of a leaf meet on a slightly raised midrib. The same wind
  // weight is shared by leaf bases and their supporting twig.
  function curtain(tip,a,len,shading){
    const phase=tau*rand(),sweep=.14+.35*rand();
    function at(t){
      return tip.clone().add(radial(a+.16*sin(t*6+phase),sweep*(1-(1-t)**4)+.065*sin(t*4),-len*t*(.69+.31*t)));
    }
    const across=radial(a+PI/2,.012,0),c=C(0x897636);
    let last;
    for(let j=0;j<=10;j++){
      const t=j*.1,p=at(t),q=across.clone().multiplyScalar(1-.71*t);
      const id=wands.point(p.clone().add(q),c,.89,t*t);wands.point(p.sub(q),c,1,t*t);
      if(j)wands.quad(last,last+1,id+1,id);
      last=id;
    }
    const count=Math.ceil(len*8.1);
    for(let i=0;i<count;i++){
      const t=(i+.8*rand())/count,p=at(t),f=a+2.405*i+.67*rand();
      const d=.064+rand()*.115,h=.169+rand()*.171,w=.014+.015*rand();
      const mid=p.clone().add(radial(f,d*.69,-h*.34));
      const end=p.clone().add(radial(f+.32,d,-h)),v=radial(f+1.57,w,w*.41);
      const tint=C(0x618644).lerp(C(0xb6c05a),.76*rand()+.23*t);
      const k=shading*(.76+.31*rand()),q=t*t;
      const o=leaves.point(p,tint,k*.69,q);
      leaves.point(mid.clone().add(v),tint,k,q+.032);
      leaves.point(mid.clone().add(V(0,.023,0)),tint,1.21*k,q+.043);
      leaves.point(mid.sub(v),tint,.91*k,q+.032);
      leaves.point(end,tint,k*1.24,q+.122);
      leaves.quad(o,o+1,o+4,o+2);leaves.quad(o,o+2,o+4,o+3);
    }
  }
  for(const [x,z,size,face] of locations){
    const lean=.86+rand()*.29,ground=land(x,z);
    const local=(a,y,b)=>V(x+size*(a*lean*cos(face)-b*sin(face)),ground+size*y,z+size*(a*lean*sin(face)+b*cos(face)));
    const base=local(.03,.12,0),fork=local(.77,1.63,.12),elbow=local(1.46,2.33,-.05);
    limb([local(-.11,-.34,0),base,local(.17,.59,.09),local(.63,1.06,.08),fork,elbow,
      local(1.73,2.89,-.14),local(1.65,3.35,.14),local(2,3.91,.27)],.389*size,.139*size,15);
    for(let j=0;j<7;j++){
      const a=tau*j/7,d=.73+.45*rand();
      limb([local(.15,.46,0),local(.37*cos(a),.121,.37*sin(a)),local(.65*d*cos(a),-.012,.65*d*sin(a)),
        local(d*cos(a),-.33,d*sin(a))],.164*size,.025,6);
    }
    // A horizontal low spray, two high crowns, a smaller landward branch.
    for(const [j,[u,y,v,bearing,reach]] of [[3.63,2.238,.74,.45,1.73],[2.77,4.926,-.72,-.72,2.14],
        [1.22,5.85,.84,1.19,2.32],[.12,4.74,-.98,-1.76,1.75],[1.69,5.29,-.13,.036,1.87]].entries()){
      const start=j===0?fork:j===3?elbow:local(1.65,3.35,.14);
      const crown=local(u,y+.47*rand()-.22,v+.45*rand()-.22),mid=start.clone().lerp(crown,.45);
      mid.add(radial(face+bearing+1.6,.25*size,.18*size));
      limb([start,mid,crown.clone().add(radial(face+bearing,-.24,-.57)),crown],.157*size,.052*size);
      for(let k=0;k<6;k++){
        const a=face+bearing+(k-2.5)*.645+.25*rand(),d=reach*size*(.65+.43*rand());
        const high=crown.clone().add(radial(a-.17,d*.56,size*(.52+.74*rand())));
        const tip=crown.clone().add(radial(a,d,size*(.37+.61*rand())));
        limb([crown,high,tip],.061*size,.009,5);
        for(let m=0;m<6;m++){
          const t=m/5,p=high.clone().lerp(tip,t);
          p.y+=.067*sin(t*PI);
          const length=min(p.y+.26,(1.56+3.21*rand())*size*(j===0?.83:1));
          curtain(p,a+(rand()-.5)*1.44,length,.79+rand()*.32);
        }
      }
    }
  }
  const trunk=bark.finish(parent,'岸柳 · 卧干');trunk.castShadow=true;
  trunk.material.customProgramCacheKey=()=>'oldWillowBark';
  trunk.material.onBeforeCompile=s=>{
    s.uniforms.barkMap=terrainFibres;
    s.vertexShader='varying vec3 trunkP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n trunkP=position;');
    s.fragmentShader='varying vec3 trunkP;uniform sampler2D barkMap;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 barkUV=vec2(trunkP.x*.81+trunkP.z+.18*trunkP.y,trunkP.y*.24);
      float twist=texture2D(barkMap,.12*barkUV).g;
      vec3 barkNoise=texture2D(barkMap,barkUV*.61+.067*twist).rgb;
      float grain=smoothstep(.02,.125,abs(barkNoise.g-.36));
      diffuseColor.rgb*=.36+.54*grain+.61*barkNoise.b;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.139,.173,.074),smoothstep(.51,.74,twist)*.55);
    `);
  };
  const twigs=wands.finish(parent,'岸柳 · 柔条',wind),foliage=leaves.finish(parent,'岸柳 · 披针叶',wind);
  const palette=[0xe5ffac,0x92bf83,0xffb54c,0xffffff];
  let previous=-1;
  return (dist,s,t)=>{
    wind.value=t;
    if(previous===s)return;
    previous=s;foliage.visible=s!==3;foliage.material.color.setHex(palette[s]);
    twigs.material.color.setHex(s===3?0xa39781:0xffefbb);
    trunk.material.color.setScalar(s===3?1.32:1);
  };
}

// Build broken outcrops interleaved with water grasses. The low bands lie
// under the water plane (-.65); only a few shelves rise above the turf.
function gardenWaterline(T,parent,seed){
  const {V,C,rand,radial,batch}=riverWorkshop(T,seed);
  const {sin,cos,PI,max,min,floor}=Math,tau=2*PI;
  const stone=batch(),tufts=batch(),wind={value:0};
  const patina=C(0x748048),silt=C(0x514934),straw=C(0xbeac60);
  function ledge(x,z,y,w,d,h,a){
    const n=7+floor(3*rand()),radii=Array.from({length:n},()=>.77+.37*rand());
    const base=C([0x9b9482,0x8e9181,0x868476,0x777e77,0xa0a28d][floor(rand()*5)]);
    const top=base.clone().lerp(patina,rand()*.74);
    const lean=rand()-.5,tilt=.11*(rand()-.5);
    let last;
    for(const [t,r] of [[0,.82],[.34,1],[.69,.96],[.91,.84],[1,.585]]){
      const ring=[];
      for(let k=0;k<n;k++){
        const b=tau*k/n,I=r*radii[k],u=w*(I*cos(b)+lean*t*.48),v=d*(I*sin(b)+.16*t);
        const p=V(x+u*cos(a)-v*sin(a),y+h*(t+.064*(rand()-.5))+tilt*u,z+u*sin(a)+v*cos(a));
        const c=base.clone().lerp(top,t*t).lerp(silt,min(1,max(0,-p.y-.244)));
        ring.push(stone.point(p,c,(.41+.64*t)*(.88+.29*rand())));
      }
      if(last)for(let i=0;i<n;i++)stone.quad(last[i],last[(i+1)%n],ring[(i+1)%n],ring[i]);
      last=ring;
    }
    for(let j=2;j<n;j++)stone.triangle(last[0],last[j-1],last[j]);
  }
  function sedge(x,z,y,size){
    for(let k=0;k<18;k++){
      const a=k*2.4+rand(),v=radial(a+PI/2,.014+rand()*.022,0);
      const p=V(x,y,z).add(radial(a,.16*rand(),0));
      const h=size*(.58+.71*rand()),d=size*(.156+.403*rand());
      const tint=C(0x668239).lerp(straw,.68*rand());
      let last;
      for(let j=0;j<=4;j++){
        const t=j*.25,u=p.clone().add(radial(a,d*t*t,h*(1.62*t-.677*t*t)-d*.77*t*t*t));
        const width=1-t*.977;
        const id=tufts.point(u.clone().addScaledVector(v,width),tint,.46+.7*t,t*t*.46);
        tufts.point(u.addScaledVector(v,-width),tint,.58+.74*t,t*t*.46);
        if(j)tufts.quad(last,last+1,id+1,id);
        last=id;
      }
    }
  }
  function along(points,out,skip=()=>false){
    let phase=rand()*9;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
      const a=Math.atan2(dz,dx);
      for(let j=.14;j<len;j+=.37+.35*rand()){
        phase+=.295;
        const x0=x+dx*j/len,z0=z+dz*j/len;
        if(skip(x0,z0))continue;
        const k=.26*sin(phase)+.172*sin(phase*2.6)+.27*rand();
        const p=x0-out*dz/len*k,q=z0+out*dx/len*k;
        const mass=.45+.35*cos(phase*1.62)+.2*sin(phase*.64);
        if(mass>.425||rand()<.162){
          const h=.329+mass*(.383+rand()*.62);
          ledge(p,q,-.904,.431+rand()*.61,.32+rand()*.384,h,a+.421*rand());
          if(rand()<.58)ledge(p-out*dz/len*.41,q+out*dx/len*.41,-.877,.38,.314,.33+rand()*.26,a+.29);
        }
        if(mass<.39||rand()<.37)sedge(p+out*dz/len*.21,q-out*dx/len*.21,-.69,.61+rand()*.75);
      }
    }
  }
  function finish(){
    const rock=stone.finish(parent,'水际 · 叠石'),grass=tufts.finish(parent,'水际 · 莎草',wind);
    // A mineral wash follows each sloping face rather than a screen texture.
    rock.material.customProgramCacheKey=()=>'waterline.strata';
    rock.material.onBeforeCompile=s=>{
      s.uniforms.stoneInk=terrainFibres;
      s.uniforms.bankMonth=garden.season;
      s.vertexShader='varying vec3 bankP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bankP=position;');
      s.fragmentShader='varying vec3 bankP;uniform sampler2D stoneInk;uniform float bankMonth;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvEdge=vec2(bankP.x+.72*bankP.z,bankP.y*2.6+.15*bankP.z-.17*bankP.x);
        vec3 veins=texture2D(stoneInk,.33*uvEdge).rgb;
        float mottled=texture2D(stoneInk,.081*uvEdge+.04*veins.rg).g;
        diffuseColor.rgb*=.36+.56*veins.r+.47*veins.b+.31*mottled;
        float wash=smoothstep(.46,.66,mottled+.18*(veins.r-.5)) * smoothstep(-.6,-.22,bankP.y);
        float fissure=abs(veins.g-.49+.095*(mottled-.5));
        diffuseColor.rgb*=.61+.42*smoothstep(.006,.061,fissure);
        vec3 lichen=bankMonth>2.5?vec3(.78,.85,.89):vec3(.155,.194,.062);
        diffuseColor.rgb=mix(diffuseColor.rgb,lichen,wash*.68);
        diffuseColor.rgb*=.62+.38*smoothstep(-.62,-.39,bankP.y+.092*veins.b);
      `);
    };
    let month=-1;
    return (dist,s,t)=>{
      wind.value=t;grass.visible=dist<76;
      if(month===s)return;
      month=s;grass.material.color.setHex([0xd9fc96,0x9de8a1,0xffb060,0xdac5a5][s]);
    };
  }
  function spire(x,z,h,a){
    // Vertical creases and an offset cap on the thin lakeside rocks.
    const n=14;
    const c=C(0x606e69),side=C(0x8d9280);
    const ridge=Array.from({length:n},(_,i)=>.59+.23*rand()+.32*(i%2));
    let last;
    for(const [t,r,b] of [[-.16,1,0],[.17,1.09,-.03],[.32,.75,-.057],[.47,.81,.01],
        [.64,.56,.062],[.71,.94,.08],[.86,.88,.036],[.97,.62,-.006],[1,.31,-.048]]){
      const ring=[];
      for(let k=0;k<n;k++){
        const theta=tau*k/n+.32*t;
        const scale=r*(ridge[k]+.16*rand());
        const u=h*(.232*scale*cos(theta)+b),v=h*.192*scale*sin(theta);
        const y=t*h+u*.38+v*.18+h*.037*(rand()-.5);
        const p=V(x+u*cos(a)-v*sin(a),y,z+u*sin(a)+v*cos(a));
        const shade=c.clone().lerp(side,.63*rand());
        ring.push(stone.point(p,shade,(.42+.54*ridge[k])*(t>.87?1.24:1)));
      }
      if(last)for(let i=0;i<n;i++)stone.quad(last[i],last[(i+1)%n],ring[(i+1)%n],ring[i]);
      last=ring;
    }
    for(let j=2;j<n;j++)stone.triangle(last[0],last[j-1],last[j]);
  }
  function group(x,z,h,a){
    const dx=cos(a),dz=sin(a);
    spire(x,z,h,a);
    spire(x+.174*h*dx,z+.174*h*dz,.682*h,a+.39);
    spire(x-.183*h*dx,z-.183*h*dz,.441*h,a-.42);
    ledge(x-.082*h,z-.12*h,-.19,.315*h,.195*h,h*.32,a);
    for(let i=0;i<9;i++)sedge(x+.274*h*cos(2.4*i),z+.246*h*sin(2.4*i),-.13,.37+.349*rand());
  }
  return {ledge,sedge,along,group,finish};
}

// Let early spring petals slip from actual twigs to the stream. Petals that
// fall on turf stay there until the loop fades; only those on water drift.
function peachDrift(T,root,tips){
  const {rand}=riverWorkshop(T,4426),{sin,cos,PI,max,min}=Math;
  const fronds=tips.filter(([g])=>g.userData.riverside),sources=[];
  // Pick blossom vertices once in the creek frame.
  for(const [g] of fronds){
    const pos=g.getObjectByName('五瓣春桃').geometry.attributes.position;
    g.updateMatrix();
    for(let j=0;j<17;j++){
      const v=new T.Vector3().fromBufferAttribute(pos,Math.floor(rand()*pos.count)).applyMatrix4(g.matrix);
      if(v.y<1.22)continue;
      const side=Math.sign(v.z-wulingCreek(v.x)),x=v.x+.45+rand()*1.364;
      const z=v.z-side*(.54+rand()*1.86),y=mt.land(...wulingWorld(x,z));
      sources.push({v,x,z,h:max(-.628,y+.028),wet:y<-.65,period:7+rand()*8,phase:rand()});
    }
  }
  const petal=new T.BufferGeometry();
  petal.setAttribute('position',new T.Float32BufferAttribute([
    0,0,-1, -.65,.16,-.18, -.65,.22,.48, -.33,.31,.92, 0,.29,.77,
    .33,.31,.92, .65,.22,.48, .65,.16,-.18, 0,0,.11],3));
  petal.setIndex([0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);
  const floating=148,mesh=new T.InstancedMesh(petal,new T.MeshBasicMaterial({side:T.DoubleSide}),sources.length+floating);
  mesh.frustumCulled=false;mesh.name='桃花涧 · 落英';root.add(mesh);
  const dummy=new T.Object3D(),tones=[0xffabb7,0xffd6d8,0xf792a6,0xffedda].map(c=>new T.Color(c));
  for(let j=0;j<mesh.count;j++)mesh.setColorAt(j,tones[j%tones.length]);
  function set(j,x,y,z,size,roll,pitch){
    dummy.position.set(x,y,z);dummy.rotation.set(pitch,roll,pitch*.49);
    dummy.scale.setScalar(size);dummy.updateMatrix();mesh.setMatrixAt(j,dummy.matrix);
  }
  return (d,s,t)=>{
    mesh.visible=s===0&&d<75;
    if(!mesh.visible)return;
    for(let j=0;j<floating;j++){
      const x=(j*19.43+t*.516)%62-31;
      const z=wulingCreek(x)+(1.38+.65*sin(j*2.4))*cos(j*7.1+t*.157)+.09*sin(1.41*x+t);
      set(j,x,-.624+.008*sin(t+j),z,.044+.019*sin(j*1.23),j+t*.218,.11*sin(j+t));
    }
    for(const [i,{v,x,z,h,wet,period,phase}] of sources.entries()){
      const life=(t/period+phase)%1,k=min(1,life*2.27),dt=max(0,life-.441)*period;
      const u=v.x+(x-v.x)*k+.23*sin(PI*k)*sin(6*k+i)+(wet?dt*.514:0);
      let b=v.z+(z-v.z)*k+.27*sin(PI*k)*cos(7*k+i);
      if(wet&&dt>0)b+=wulingCreek(u)-wulingCreek(x);
      const y=v.y+(h-v.y)*k+.16*sin(PI*k)*sin(12*k+i);
      const size=.055*min(1,16*life,8*(1-life));
      set(i+floating,u,y,b,size,i+k*7+dt*.44,(1-k)*sin(k*15+i)*2);
    }
    mesh.instanceMatrix.needsUpdate=true;
  };
}
