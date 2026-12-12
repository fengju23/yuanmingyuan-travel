// A single skinned shoal, with a different hand-patterned atlas cell per fish.
function makeKoi(T,root){
  const {sin,cos,PI,sqrt,atan2,abs,max,min}=Math,round=2*PI,N=12;
  const smooth=(a,b,x)=>{const u=min(1,max(0,(x-a)/(b-a)));return u*u*(3-2*u)};
  const plane=new T.PlaneGeometry(1,1);plane.rotateX(-.5*PI);
  const pose=new T.Object3D();
  function batch(geometry,material,count,label){
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.name=label;
    mesh.frustumCulled=false;root.add(mesh);return mesh;
  }
  function stamp(mesh,id,x,y,z,w,h,d,yaw=0,pitch=0,roll=0){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);
    pose.rotation.set(pitch,yaw,roll,'YXZ');
    pose.updateMatrix();mesh.setMatrixAt(id,pose.matrix);
  }
  function painted(w,h,draw){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    draw(c.getContext('2d'));
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;return map;
  }
  const skins=[
    ['#fff6e5','#f23412','#ef3811'],['#ffe7aa','#e5360f','#242322'],
    ['#f4aa11','#fdce27','#ffe384'],['#1b2938','#fa5412','#fff8df'],
    ['#fff8de','#e22c08','#f84511'],['#e05418','#f7f1d1','#fff5eb'],
    ['#f9ebd1','#141f2a','#e4501b'],['#ff9c02','#db4515','#f56b00'],
    ['#172633','#f1f7ee','#fff3c9'],['#fff9e2','#ff600c','#ef310b'],
    ['#ffb318','#241d22','#f1cd53'],['#e9f7f4','#bfd2e4','#fff9ea']
  ];
  const atlas=painted(1024,768,g=>{
    let seed=230619;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    skins.forEach(([base,second,third],i)=>{
      const oval=(x,y,rx,ry,col,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,round);g.fillStyle=col;g.fill()};
      g.save();g.translate(256*(i%4),Math.floor(i/4)*256);
      g.beginPath();g.rect(0,0,256,256);g.clip();g.fillStyle=base;g.fillRect(0,0,256,256);
      if(i===0)oval(49,102,19,24,second);
      else for(let k=0;k<7;k++){
        const x=24+k*30+rand()*10,y=65+rand()*69,col=k%2?third:second;
        oval(x,y,15+rand()*22,18+rand()*19,col,rand());
        for(let j=0;j<7;j++)oval(x+rand()*42-21,y+rand()*49-23,6+rand()*10,8+rand()*13,col,rand());
      }
      for(let k=0;k<21;k++)for(let l=0;l<14;l++){
        const x=74+l*12+6*(k%2),y=20+8*k;
        g.lineWidth=1.35;g.strokeStyle='#411a1036';g.beginPath();g.arc(x,y,6,-1.18,1.18);g.stroke();
        g.strokeStyle='#ffffed66';g.beginPath();g.arc(x,y,4.5,-1.1,1.1);g.stroke();
      }
      const light=g.createLinearGradient(0,3,0,200);
      for(const [u,c] of [[0,'#75574777'],[.27,'#d080551b'],[.46,'#ffefa930'],[.5,'#fffdfaaa'],[.54,'#fff4bb34'],[.73,'#e0a77415'],[1,'#75574777']])light.addColorStop(u,c);
      g.fillStyle=light;g.fillRect(0,0,256,204);
      ['#fae4b7','#ffb854','#10141c','#ffffff',base,second].forEach((c,k)=>{g.fillStyle=c;g.fillRect(42*k,208,42,48)});
      g.restore();
    });
  });
  const xyz=[],uv=[],indices=[];
  function vertex(x,y,z,u,v){
    const i=xyz.length/3;xyz.push(x,y,z);uv.push(u/1024,1-v/768);return i;
  }
  const solid=(x,y,z,swatch)=>vertex(x,y,z,swatch*42+21,231);
  function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
  const rings=[[.496,.011,.008,-.017],[.469,.039,.029,-.011],[.431,.066,.048,-.005],[.365,.086,.071,0],
    [.283,.101,.088,0],[.208,.114,.101,.003],[.089,.107,.104,.002],[-.025,.089,.088,0],
    [-.139,.061,.057,0],[-.235,.028,.035,.005],[-.282,.021,.033,.003],[-.304,.008,.02,.002]];
  rings.forEach(([z,rx,ry,y],k)=>{
    for(let j=0;j<=16;j++){
      const a=round*j/16-PI;
      const id=vertex(sin(a)*rx,y+cos(a)*ry,z,9+( .496-z)*295,11+182*(j/16));
      if(k&&j)quad(id-18,id-17,id,id-1);
    }
  });
  // Raised eye rims and glossy pupils. Dorsal, pectoral and forked caudal fins.
  for(const s of [-1,1]){
    for(const [x,y,r,c] of [[.058,.033,.018,1],[.062,.038,.013,2],[.064,.045,.005,3]]){
      for(let i=0;i<=5;i++)for(let k=0;k<=8;k++){
        const a=k*round/8,b=i*PI/5;
        const id=solid(s*x+r*sin(b)*sin(a),y+r*cos(b),.404+r*sin(b)*cos(a),c);
        if(k&&i)quad(id-10,id-9,id,id-1);
      }
    }
    for(const [z,w,len] of [[.222,.107,.146],[-.03,.078,.078]]){
      let last;
      for(let j=0;j<=9;j++){
        const p=j/9;
        const a=solid(s*w*.67,-.044,z-p*.082,4);
        const b=solid(s*(w+len*(.4+.5*sin(PI*p*.92))),-.042-.052*p+.023*sin(p*PI),z-len*(p*1.31-.08),j%2?0:1);
        if(last)quad(last[0],a,b,last[1]);last=[a,b];
      }
    }
    let last;
    for(let k=0;k<=8;k++){
      const t=k/8;
      const a=solid(0,s*t*.028,-.253,4);
      const b=solid(s*.019*t,s*(.014+.099*t),-.417-.087*t+.026*sin(t*PI),k%2?0:5);
      if(last)quad(last[0],a,b,last[1]);last=[a,b];
    }
  }
  for(let i=0;i<9;i++){
    const a=.169-.038*i,z=.065-.0038*i;
    const i0=solid(0,z,a,4),i1=solid(0,z+.028+.058*sin(i*.34+.69),a-.067,i%2?0:5);
    if(i)quad(i0-2,i0,i1,i1-2);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(indices);geom.computeVertexNormals();
  const phases=new T.InstancedBufferAttribute(new Float32Array(N*4),4);
  phases.setUsage(T.DynamicDrawUsage);geom.setAttribute('koiPose',phases);
  const enamel=new T.MeshPhongMaterial({map:atlas,emissiveMap:atlas,emissive:0x68625e,shininess:28,specular:0x655849,side:T.DoubleSide});
  enamel.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec4 koiPose;\n'+shader.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv+=koiPose.zw; vEmissiveMapUv+=koiPose.zw;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float wag=clamp(.5-position.z,0.,1.);
        float flex=koiPose.x-5.8*wag;
        transformed.x+=sin(flex)*wag*wag*koiPose.y;
        transformed.y+=cos(flex*.7)*.014*wag;
        transformed.z+=wag*wag*.021*(1.+cos(flex*2.));
        transformed.y+=smoothstep(.103,.225,abs(position.x))*.041*sin(1.7*koiPose.x);
      `);
  };
  const school=batch(geom,enamel,N,'锦鲤 · 游鳍与摆尾');
  const shadeMap=painted(96,96,g=>{
    const shade=g.createRadialGradient(48,48,0,48,48,48);shade.addColorStop(0,'#001e1ae6');shade.addColorStop(1,'#00252000');
    g.fillStyle=shade;g.fillRect(0,0,96,96);
  });
  const shade=batch(plane,new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:.42,depthWrite:false}),N,'水下鱼影');shade.renderOrder=-3;
  const ringsMap=painted(128,128,g=>{
    g.strokeStyle='#e2fffa';g.lineCap='round';
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      const a=j*PI*.5+i;g.globalAlpha=.87-i*.22;g.lineWidth=2+i;
      g.beginPath();g.arc(64,64,58-i*11,a,a+1.27+.18*sin(i*3+j));g.stroke();
    }
  });
  const ripples=batch(plane,new T.MeshBasicMaterial({map:ringsMap,transparent:true,depthWrite:false,opacity:.79,blending:T.AdditiveBlending}),42,'采食涟漪');
  ripples.renderOrder=4;
  const crumbs=batch(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xffc56b,emissive:0x73431a}),36,'鱼食');
  const states=Array.from({length:N},(_,i)=>({angle:0,length:.525+.299*(.5+.5*cos(i*9.241))}));
  const centerX=-8,centerZ=-2.3;
  function path(i,t,f){
    const theta=i*2.39996+t*(.34+.113*sin(i*3.014));
    const r=1.257+.396*cos(i*2.65+t*.33)+.223*sin(t*.91+i);
    const x=cos(theta)*r,z=sin(theta)*r;
    const interest=f<0?0:smooth(.29+i*.034,1.86+.08*i,f)*(1-smooth(5.17+i*.06,7.92,f));
    const a=i<5?round*i/5:round*(i-5)/7+.43;
    const d=(i<5?.49:1.11)+.128*cos(2.31*t+i);
    const u=a+.18*sin(t*1.2+i)+.24*sin(.83*t);
    return {x:centerX+x+interest*(d*cos(u)+.089*sin(2.06*t)-x),
      z:centerZ+z+interest*(d*sin(u)+.135*cos(1.1*t)-z),interest,u};
  }
  let last=-1;
  function tick(time,season,feedingSeconds){
    const f=feedingSeconds,feeding=f>=0&&f<=8;
    const dt=time-last,turn=last<0||dt>.33||dt<0?1:1-Math.exp(-dt*8);last=time;
    let n=0,k=0;
    function ripple(x,z,age,life,d,angle){
      if(age<0||age>=life)return;
      const progress=age/life,r=.065+d*sqrt(progress);
      stamp(ripples,k,x,.026,z,r,1,r,angle+.35*progress);
      ripples.setColorAt(k++,new T.Color().setScalar(1-progress));
    }
    for(let i=0;i<N;i++){
      const s=states[i],size=s.length;
      const p=path(i,time,f),q=path(i,time+.036,feeding?f+.036:-1);
      const dx=(q.x-p.x)/.036,dz=(q.z-p.z)/.036;
      const hunger=p.interest**3;
      const angle=atan2(dx-hunger*cos(p.u)*1.3,dz-hunger*sin(p.u)*1.3);
      s.angle+=atan2(sin(angle-s.angle),cos(angle-s.angle))*turn;
      const gulp=hunger*(.5+.5*sin(5.8*time+i*3.91));
      const y=-.213-.064*cos(time*1.11+i*1.91)-.058*(season===3?1:0);
      const height=y+hunger*(-.151-y)+gulp*.033;
      const pitch=-gulp*.238+.041*sin(time*2.34+i);
      stamp(school,i,p.x,height,p.z,size,size,size,s.angle,pitch,.105*cos(time*2.19+i));
      stamp(shade,i,p.x+.058,-.514,p.z-.071,size*.54,1,size*1.3,s.angle);
      phases.setXYZW(i,time*(5.1+.96*sin(i))+i*3.4+(feeding?f*PI*.5:0),.125+.036*p.interest,(i%4)*.25,-Math.floor(i/4)/3);
      if(hunger>.42){
        const age=((f*1.28+i*.618)%1)/1.28;
        ripple(p.x+sin(s.angle)*size*.42,p.z+cos(s.angle)*size*.42,age,.58,.45,i);
      }
    }
    if(feeding)for(let j=0;j<36;j++){
      const delay=Math.floor(j/12)*1.73+(j%12)*.024;
      const age=f-delay,air=.63+.124*sin(j*2.37),wet=age-air;
      if(age<0||wet>2.45)continue;
      const u=min(1,age/air),r=.137+.69*((j*.61803)%1),a=j*2.4;
      const x=centerX+cos(a)*r,z=centerZ+sin(a)*r,sourceZ=-1.08+.11*sin(j);
      const fade=1-smooth(1.04+.44*cos(j),2.41,wet);
      const size=(.027+.009*cos(j*2.9))*fade;
      if(size>.001)stamp(crumbs,n++,-4.92+(x+4.92)*u,2.32*(1-u)+2.49*u*(1-u)+.024,sourceZ+(z-sourceZ)*u,size,size*.81,size,j);
      if(j%2===0)ripple(x,z,wet,.864,.585,a);
    }
    crumbs.count=n;ripples.count=k;
    for(const obj of [school,shade,ripples,crumbs])obj.instanceMatrix.needsUpdate=true;
    if(k)ripples.instanceColor.needsUpdate=true;phases.needsUpdate=true;
  }
  tick(0,0,-1);return tick;
}

// Two egrets in the shallows. Bird-local axes: +X bill, +Y up, +Z right wing.
function makeEgrets(T,root){
  const {sin,cos,min,max,atan2,hypot,sqrt,PI}=Math,tau=2*PI;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
  function ramp(a,b,x){let u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
  const scene=new T.Group();scene.name='浅汀 · 双鹭';root.add(scene);
  const ivory=0xf7f7ed,white=0xfffef6,blue=0xc2d4df,leg=0x3e5247;
  const featherMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const stoneMat=new T.MeshPhongMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,shininess:6});
  const colors=new Map();
  const ink=c=>{if(!colors.has(c))colors.set(c,new T.Color(c));return colors.get(c)};
  // On animated meshes only positions and normals are refreshed, reusing the topology.
  function part(parent,name,material=featherMat){
    const xyz=[],rgb=[],idx=[];
    let pos=null,mesh=null,n=0;
    function point(x,y,z,c,shade=1){
      if(pos)pos.setXYZ(n,x,y,z);
      else{
        const color=ink(c);
        xyz.push(x,y,z);rgb.push(color.r*shade,color.g*shade,color.b*shade);
      }
      return n++;
    }
    function quad(a,b,c,d){if(!pos)idx.push(a,b,c,a,c,d)}
    function stitch(start,count,rings){
      if(pos)return;
      for(let i=1;i<rings;i++)for(let j=0;j<count;j++){
        const a=start+(i-1)*count+j,b=a+1-(j===count-1?count:0);
        quad(a,b,b+count,a+count);
      }
    }
    function tube(a,b,r1,r2,c,k=6){
      const d=b.clone().sub(a).normalize(),u=V().crossVectors(d,Math.abs(d.z)<.93?V(0,0,1):V(1)).normalize(),v=V().crossVectors(d,u);
      const start=n;
      for(let j=0;j<2;j++){
        const p=j?b:a,r=j?r2:r1;
        for(let i=0;i<k;i++){
          const s=cos(i*tau/k)*r,t=sin(i*tau/k)*r;
          point(p.x+s*u.x+t*v.x,p.y+s*u.y+t*v.y,p.z+s*u.z+t*v.z,c);
        }
      }
      stitch(start,k,2);
    }
    function shell(levels,segments=12){
      const start=n;
      for(const [x,y,z,h,w,c] of levels)for(let i=0;i<segments;i++){
        const a=i*tau/segments;
        point(x,y+cos(a)*h,z+sin(a)*w,c,.91+.09*cos(a));
      }
      stitch(start,segments,levels.length);
    }
    function oval(x,y,z,l,h,w,c,s=8){
      const levels=[];
      for(let j=0;j<=5;j++){
        const a=j*PI/5;
        levels.push([x-l*cos(a),y,z,h*sin(a),w*sin(a),c]);
      }
      shell(levels,s);
    }
    function finish(animated=false){
      if(!mesh){
        const g=new T.BufferGeometry();
        pos=new T.Float32BufferAttribute(xyz,3);
        if(animated)pos.setUsage(T.DynamicDrawUsage);
        g.setAttribute('position',pos);g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);
        mesh=new T.Mesh(g,material);mesh.name=name;parent.add(mesh);
        mesh.receiveShadow=true;
        if(animated)g.boundingSphere=new T.Sphere(V(),1.55);
      }
      n=0;pos.needsUpdate=true;mesh.geometry.computeVertexNormals();return mesh;
    }
    return {point,quad,stitch,tube,shell,oval,finish,get n(){return n}};
  }
  const home=[V(-15.6,.55,-16.2),V(-16.4,.59,-17.9)];
  let seed=432;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const bank=part(scene,'青石浅滩',stoneMat),grass=part(scene,'芦花');
  function stone(x,z,r,h){
    const n=11,start=bank.n;
    for(const [s,y,c] of [[1,-.075,0x3d4643],[.9,h*.54,0x6e7b75],[.56,h*.93,0x93988b],[.34,h,0xa8ac9b],[0,h,0xa7ac9c]]){
      for(let j=0;j<n;j++){
        const a=j*tau/n,d=s*r*(.84+random()*.25);
        bank.point(x+cos(a)*d,y+max(0,s-.44)*(random()-.5)*.092,z+sin(a)*d*.84,c,.84+random()*.24);
      }
    }
    bank.stitch(start,n,5);
  }
  home.forEach(p=>stone(p.x,p.z,.5,p.y-.421));
  for(const [x,z] of [[-16.27,-15.59],[-16.61,-16.98],[-16.92,-18.4]]){
    for(let k=0;k<6;k++)stone(x+random()*.66-.33,z+random()*.66-.33,.16+random()*.21,.048+random()*.11);
    for(let k=0;k<20;k++){
      const a=random()*tau,d=.26*random(),b=V(x+d*cos(a),.02,z+d*sin(a));
      const h=.32+random()*.52,tip=b.clone().add(V(.19*cos(a),h,.17*sin(a)));
      if(k%5===0){
        grass.tube(b,tip,.009,.003,0x838347,4);
        grass.tube(tip,tip.clone().add(V(.038*cos(a),.132,.047*sin(a))),.018,.008,0xe4ce98);
      }else{
        const tint=[0x62845a,0x90a453,0x607b49,0xacb85d][k%4];
        const id=grass.n;
        for(const t of [0,.53,.84,1]){
          const s=t*t*.41,w=.018*(1-t*t);
          for(const side of [-1,1])grass.point(b.x+s*cos(a)-side*w*sin(a),b.y+h*t*(1.35-t*.63),b.z+s*sin(a)+side*w*cos(a),tint,.7+t*.35);
        }
        for(let i=id;i<id+6;i+=2)grass.quad(i,i+1,i+3,i+2);
      }
    }
  }
  bank.finish();
  const winterTint=ink(0xbeb4a2),greenTint=ink(0xffffff),ochreTint=ink(0xebbc7a);
  const reedMesh=grass.finish();
  reedMesh.material=featherMat.clone();
  // Loft a neck around a curved centre line. Its radius tapers under the jaw.
  function neck(g,points){
    const start=g.n,n=8;
    for(let i=0;i<points.length;i++){
      const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],p=points[i];
      const theta=atan2(b.y-a.y,b.x-a.x);
      const t=i/(points.length-1),r=.030+.046*(1-t)**3+.013*t**9;
      for(let k=0;k<n;k++){
        const u=k*tau/n,m=r*cos(u);
        g.point(p.x-m*sin(theta),p.y+m*cos(theta),p.z+r*sin(u),ivory,.94+.06*sin(u));
      }
    }
    g.stitch(start,n,points.length);
  }
  // Narrow, cambered vanes with a raised rachis; the distal tips are separated.
  function feather(g,a,b,across,w,tint,shadow){
    const start=g.n;
    for(const t of [0,.45,.84,1]){
      const width=w*(t===1?.05:t===0?.48:t>.8?.74:1);
      for(const side of [-1,0,1]){
        const offset=width*side;
        g.point(mix(a.x,b.x,t)+offset*across.x,mix(a.y,b.y,t)+offset*across.y+
          (.013+.1*w)*sin(PI*t)+(!side?.006:0),mix(a.z,b.z,t)+offset*across.z,tint,
          (side===-1?shadow:side===0?1:.92)*(.84+t*.16));
      }
    }
    for(let row=0;row<3;row++)for(let i=0;i<2;i++){
      const j=start+3*row+i;g.quad(j,j+1,j+4,j+3);
    }
  }
  function wing(g,side,spread,beat,power,phase){
    // The humerus folds back, the forearm folds forward and the hand sweeps back.
    const stroke=(.145+.75*sin(beat)*power+.094*sin(phase))*spread;
    const wristStroke=stroke-.36*cos(beat)*spread*power;
    const shoulder=V(.046,.047,side*.054);
    const joint=(p,len,yaw,lift)=>V(p.x+len*sin(yaw),p.y+len*cos(yaw)*sin(lift),p.z+side*len*cos(yaw)*cos(lift));
    const elbow=joint(shoulder,.216,mix(-1.38,-.38,spread),stroke);
    const wrist=joint(elbow,.249,mix(1.51,.54,spread),stroke+.16*spread);
    const fan=V(-.92,.125*spread,side*.25*spread).normalize();
    const chord=V(-.08,spread*sin(stroke),side*cos(stroke)*spread).add(V(0,.68*(1-spread),0)).normalize();
    // Broad secondaries follow the forearm. A shorter row of coverts hides the bases.
    for(let j=0;j<11;j++){
      const s=j/10,base=s<.45?shoulder.clone().lerp(elbow,s/.45):elbow.clone().lerp(wrist,(s-.45)/.55);
      const end=base.clone().addScaledVector(fan,mix(.142,.255,spread)+.095*sin(PI*s));
      end.y+=mix(.053-.136*s,-.065,spread);
      end.x=mix(-.335+.058*s,end.x,spread);
      end.z+=side*(1-spread)*(.012-.042*s);
      feather(g,base,end,chord,mix(.018,.049,spread),j%2?0xebf0f0:ivory,.81);
      if(j%2===0){
        const cap=base.clone().lerp(end,.69);cap.y+=.021;
        feather(g,base,cap,chord,mix(.027,.08,spread),white,.87);
      }
    }
    // Each primary pivots at the carpus. The hand lags the forearm on the upstroke.
    for(let i=0;i<10;i++){
      const u=i/9,angle=mix(-1.534,mix(-1.35,.24,u),spread);
      const base=elbow.clone().lerp(wrist,.64+.36*u);
      const length=mix(.3+.174*u,.277+.244*sin(1.97*u),spread);
      const tip=joint(base,length,angle,wristStroke);
      tip.y+=mix(.101*(u-.63),-.031*(1-u),spread);
      const across=V(cos(angle),-sin(angle)*sin(wristStroke),-side*sin(angle)*cos(wristStroke));
      across.lerp(V(0,1,0),1-spread).normalize();
      feather(g,base,tip,across,mix(.013,.059,spread),i%2?white:0xe6eff4,.8);
    }
    g.tube(shoulder,elbow,.056,.045,white);
    g.tube(elbow,wrist,.045,.031,ivory);
  }
  function buildBird(index){
    const obj=new T.Group();scene.add(obj);obj.name=index?'白鹭 · 乙':'白鹭 · 甲';
    const body=part(obj,'胸背与蓑羽');
    body.shell([[-.326,.049,0,.009,.026,blue],[-.214,.019,0,.053,.065,blue],
      [-.132,.003,0,.087,.091,ivory],[-.017,0,0,.119,.107,white],
      [.095,.007,0,.117,.108,ivory],[.175,.015,0,.082,.071,ivory],[.211,.045,0,.019,.022,white]],14);
    for(let i=-4;i<=4;i++){
      const f=i/4;feather(body,V(-.12,.05,.045*f),V(-.369+.042*f*f,.032,.095*f),V(0,0,1),.02,blue,.75);
    }
    for(let side of [-1,1]){
      for(let i=0;i<6;i++){
        const k=i/5;
        feather(body,V(.093,.079-k*.058,side*.062),V(-.25-.054*k,.079-.093*k,side*(.048+k*.01)),V(0,1,side*.5),.028,ivory,.88);
      }
    }
    body.finish();
    const head=part(obj,'额羽与长喙');
    head.oval(.006,.005,0,.081,.058,.047,white,12);
    for(const d of [-1,1]){
      head.oval(.045,.009,d*.036,.033,.017,.011,0xe3bb52);
      head.oval(.032,.011,d*.046,.011,.011,.004,0xe7b032);
      head.oval(.034,.011,d*.049,.0074,.0074,.003,0x171f21);
      head.oval(.037,.014,d*.051,.002,.002,.001,white,5);
      head.tube(V(-.04,.043,d*.011),V(-.153,.031,d*.029),.008,.001,white,5);
    }
    head.shell([[.052,.004,0,.023,.024,0x8b742f],[.112,.001,0,.014,.013,0xffbe32],
      [.214,-.008,0,.006,.004,0xd68b25],[.252,-.012,0,.001,.001,0x59401c]],8);
    head.tube(V(.055,.001,0),V(.239,-.01,0),.019,.001,0xb68422);
    const skull=head.finish();
    const movement=part(obj,'颈、翼与足');
    const p=home[index],s=index?-.46:.34;
    const route=new T.CatmullRomCurve3([p,V(-17.98,.91,p.z+.08),V(-21.2,1.05,-15.05+s),
      V(-24.44,1.77,-14.95+s),V(-27.62,2.48,-16.35+s),V(-28.12,3.31,-19.52+s),
      V(-25.8,3.48,-22.03+s),V(-22.42,3.06,-22.65+s),V(-18.88,2.68,-22.49+s),
      V(-15.55,2.27,-21.76+s),V(-13.42,1.83,-19.96+s),V(-13.54,1.41,p.z-.55),p.clone()]);
    const path=V(),prev=V(),next=V();
    const neckPath=new T.CatmullRomCurve3(Array.from({length:7},()=>V()));
    const vertebrae=Array.from({length:20},()=>V());
    function pose(t,watch,wind){
      const sec=watch<0?-2:watch-index*.85;
      const fly=sec>=.5&&sec<=8.8;
      const unfold=ramp(.15,.71,sec)*(1-ramp(8.76,9.35,sec));
      const air=ramp(.45,1.2,sec)*(1-ramp(8,8.9,sec));
      const crouch=.098*(ramp(0,.34,sec)*(1-ramp(.34,.61,sec))+
                         ramp(8.66,8.95,sec)*(1-ramp(8.95,9.46,sec)));
      const phase=t+index*2.8,rest=1-ramp(0,.48,sec)+ramp(9.3,9.82,sec);
      const drink=(index?0:1)*ramp(.52,.964,sin(.85*t-.96))*rest;
      const preen=index*ramp(.44,.95,cos(.89*t+.7))*rest;
      const bow=crouch+.089*drink+.016*preen;
      const u=clamp((sec-.5)/8.3),progress=u-.052*sin(tau*u);
      const beat=(sec-.33)*tau*2.45+.19*sin(4*sec);
      const power=1-ramp(2.61,3.19,sec)*(1-ramp(4.62,5.08,sec))-
        .82*ramp(6.61,7,sec)*(1-ramp(7.98,8.37,sec));
      route.getPointAt(progress,path);route.getPointAt(max(0,progress-.018),prev);route.getPointAt(min(1,progress+.018),next);
      obj.position.copy(path);obj.position.y+=air*.039*cos(beat)*power-bow;
      const flightYaw=atan2(prev.z-next.z,next.x-prev.x);
      const standing=index?1.54:-1.37;
      const yaw=standing+atan2(sin(flightYaw-standing),cos(flightYaw-standing))*unfold;
      let bankAngle=0;
      if(fly){
        const a=atan2(path.z-prev.z,path.x-prev.x),b=atan2(next.z-path.z,next.x-path.x);
        bankAngle=max(-.48,min(.48,1.56*sin(b-a)))*air;
      }
      const pitch=air*.42*atan2(next.y-prev.y,hypot(next.x-prev.x,next.z-prev.z))+.22*ramp(8.21,8.64,sec)*(1-ramp(8.64,8.9,sec));
      obj.rotation.set(bankAngle,yaw,pitch,'YZX');
      const a=neckPath.points,breath=.014*sin(phase*1.68)*rest;
      const control=(i,x,y,f,g,d,e,b,c,z=0)=>a[i].set(mix(mix(mix(x,f,air),d,drink),b,preen),mix(mix(mix(y,g,air),e,drink),c,preen),z*preen);
      control(0,.121,.018,.117,.018,.119,0,.115,.022);
      control(1,.181,.115,.186,.031,.219,.022,.19,.114);
      control(2,.221,.211,.265,.042,.313,.018,.221,.206,.03);
      control(3,.176,.306,.242,.102,.407,-.011,.184,.29,.06);
      control(4,.109,.38,.137,.123,.497,-.101,.103,.324,.095);
      control(5,.135,.514+breath,.211,.166,.527,-.205,.061,.305,.111);
      control(6,.241,.579+breath,.327,.167,.566,-.26,.018,.263,.119);
      for(let j=0;j<vertebrae.length;j++)neckPath.getPoint(j/(vertebrae.length-1),vertebrae[j]);
      neck(movement,vertebrae);skull.position.copy(a[6]);
      skull.rotation.set(0,-preen*2.9+.34*sin(phase*1.24)*rest*(1-drink),-.075-.868*drink-.61*preen+.046*sin(phase*2.1)*rest,'YXZ');
      for(const side of [-1,1]){
        wing(movement,side,unfold,beat,power,phase+wind);
        const joint=V(-.015,-.052,.046*side);
        const ankle=V(mix(-.108-.64*bow,-.224,air),mix(-.208+bow*.47,-.082,air),.047*side);
        const foot=V(mix(-.011+.026*side,-.475,air),mix(-.423+bow,-.091,air),side*.053);
        movement.tube(joint,ankle,.018,.011,leg);movement.tube(ankle,foot,.012,.008,leg);
        for(let i=-1;i<=1;i++)movement.tube(foot,V(foot.x+mix(.095,-.103,air),foot.y-.005,foot.z+i*.033),.006,.001,0x83712e,4);
        movement.tube(foot,V(foot.x-.055,foot.y-.003,foot.z),.006,.001,leg,4);
      }
      movement.finish(true);
    }
    return {obj,pose};
  }
  const flock=[buildBird(0),buildBird(1)];
  let idleFrame=-Infinity;
  function update(time,season=1,wind=.3,watchSeconds=-1){
    reedMesh.material.color.copy(season===3?winterTint:season===2?ochreTint:greenTint);
    if(watchSeconds<0&&time>=idleFrame&&time-idleFrame<1/28)return;
    idleFrame=watchSeconds<0?time:-Infinity;
    for(const bird of flock)bird.pose(time,watchSeconds,wind);
    update.focus.copy(flock[0].obj.position).lerp(flock[1].obj.position,.5);
    update.focus.y+=.22;
  }
  update.focus=V();update.birds=flock.map(b=>b.obj);
  update(0);return update;
}
