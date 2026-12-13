// 月洞桥 · Long pliant shoots emerge in small clumps along the forked boughs.
function buildWillows10(T,root,placements){
  const {sin,cos,PI,max,min}=Math,tau=2*PI;
  let seed=99267;
  const r=()=>((seed=seed*16807%2147483647)/2147483647),signed=()=>r()*2-1;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const wood={p:[],c:[],i:[]},leaves={p:[],c:[],uv:[],i:[],wind:[]};
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=768;
  const c=canvas.getContext('2d');
  c.lineCap='round';
  function lance(x,y,w,h,s,grey){
    c.save();c.translate(x,y);c.rotate(s);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(w*.97,h*.19,w*.41,h*.64,-w*.29,h);
    c.bezierCurveTo(-w*.48,h*.63,-w*.94,h*.33,0,0);
    c.fillStyle='rgb('+grey+','+grey+','+grey+')';c.fill();
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(w*.89,h*.21,-w*.29,h);
    c.fillStyle='rgba(255,255,255,.29)';c.fill();c.restore()
  }
  // Each texture is a spray of independent hanging stems. The silhouette tapers
  // at both ends, so even small mip levels do not read as rectangular leaves.
  for(let column=0;column<4;column++){
    c.save();c.translate(column*256,0);
    c.beginPath();c.rect(4,0,248,765);c.clip();
    for(let j=0;j<9;j++){
      const x0=128+signed()*14,phase=tau*r(),fan=(j-4)*21;
      const len=j===4?689:360+r()*316;
      const point=t=>[x0+fan*(1-(1-t)**4)+sin(t*7+phase)*13*t+sin(t*13+phase)*9*t,4+t*len];
      let [x,y]=point(0);
      const n=21+Math.floor(r()*12);
      for(let k=1;k<=n;k++){
        const u=k/n,[a,b]=point(u);
        c.strokeStyle='#a4a4a4';c.lineWidth=4.1-u*2.5;
        c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
        const s=(k+j)%2?-1:1,ang=(.24+r()*.8)*(1-.58*u);
        const size=1.02-.37*u;
        lance(a,b,(9+9*r())*size,(39+r()*34)*size,ang*s,(132+119*r())|0);
        if(k%3===0)lance(a,b,12*size,(30+36*r())*size,-ang*s*.77,(139+113*r())|0);
        x=a;y=b
      }
    }
    c.restore()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const up=V(0,1,0);
  // A shared ring at each bend keeps even strongly leaning trunks continuous.
  function limb(pts,start,end,n,color){
    const p=wood.p,i=wood.i,base=p.length/3,col=new T.Color(color);
    let side=V(1,0,0);
    for(let k=0;k<pts.length;k++){
      const t=k/(pts.length-1),a=pts[k];
      const dir=pts[min(pts.length-1,k+1)].clone().sub(pts[max(0,k-1)]).normalize();
      if(k===0&&Math.abs(dir.x)>.9)side=V(0,0,1);
      const b=side.clone().cross(dir).normalize();
      side=dir.clone().cross(b).normalize();
      const radius=end+(start-end)*Math.pow(1-t,1.09);
      for(let m=0;m<n;m++){
        const angle=m*tau/n,D=side.clone().multiplyScalar(cos(angle)).addScaledVector(b,sin(angle));
        const q=radius*(1+.064*cos(angle*5+k*.51)+.032*signed());
        p.push(a.x+q*D.x,a.y+q*D.y,a.z+q*D.z);
        const lit=(.71+.29*D.x+.24*D.z+.13*D.y)*(.82+.23*r());
        wood.c.push(col.r*lit,col.g*lit,col.b*lit);
        if(!k)continue;
        const f=base+(k-1)*n+m,g=base+(k-1)*n+(m+1)%n;
        i.push(f,f+n,g,g,f+n,g+n)
      }
    }
  }
  function bent(a,b,c,d,n){
    const out=[];
    for(let j=0;j<=n;j++){
      const t=j/n,u=1-t;
      out.push(a.clone().multiplyScalar(u*u*u).addScaledVector(b,3*u*u*t).addScaledVector(c,3*u*t*t).addScaledVector(d,t*t*t))
    }
    return out
  }
  const colors=[0x548c76,0x508059,0x3a7664,0x7c986a,0x357161,0x6c9261,0x40796f];
  function spray(start,az,S,span,drop,rise,width){
    const base=leaves.p.length/3,n=7;
    const turn=signed()*1.41,lean=signed()*.53,phase=r()*tau;
    const tile=(r()*4)|0,col=new T.Color(colors[(r()*colors.length)|0]);
    const bright=.71+.44*r(),q=S*(.58+r()*.69);
    for(let k=0;k<=n;k++){
      const t=k/n,u=1-t,h=(1-u*u*u*u)*span;
      const drag=t*t*.31*S+q*sin(t*4+phase)*t*.31;
      const x=start.x+h*cos(az)+lean*t*sin(az)+drag;
      const z=start.z+h*sin(az)-lean*t*cos(az)+.19*cos(phase+3*t)*t*S;
      const y=start.y+rise*(1-u*u*u*u)-drop*t*t*(1.63-.63*t);
      const angle=az+PI*.5+turn+.47*t*cos(phase+4*t);
      const w=width*(.33+.65*(1-u**5))*(1-t*.18);
      const lit=bright*(.79+.32*sin(t*PI))*(.76+.28*min(1,max(0,(y-2)/6)));
      for(const a of [-1,1]){
        leaves.p.push(x+a*w*cos(angle),y+a*w*.18*u,z+a*w*sin(angle));
        leaves.c.push(col.r*lit,col.g*lit,col.b*lit);
        leaves.uv.push((tile+(a<0?.014:.986))/4,1-t);
        leaves.wind.push(t*t*q)
      }
      if(k){
        const s=base+(k-1)*2;
        leaves.i.push(s,s+1,s+2,s+1,s+2,s+3)
      }
    }
  }
  function tree(x,z,S,lean,dir){
    const turn=dir+signed()*.28,dx=cos(turn),dz=sin(turn);
    const at=(a,h,b)=>V(x+(dx*a-dz*b)*S,1.24+h*S,z+(dz*a+dx*b)*S);
    const arc=bent(at(0,-.35,0),at(.85*lean,.66,.55),at(-.33,2.24,.34),at(lean*1.62,4.21,-.33),9);
    limb(arc,.578*S,.214*S,10,0x694636);
    for(let j=0;j<4;j++){
      const b=j*1.58+r()*.39;
      limb([arc[2],at(.42*cos(b),.56,.42*sin(b)),at(1.57*cos(b),-.4,1.57*sin(b))],.3*S,.082*S,6,0x5d4436)
    }
    for(let j=0;j<7;j++){
      const az=j*2.3999+turn+.33*signed(),h=1.73+2.44*r(),span=S*(2.16+r()*1.55);
      const start=arc[5+(j%5)],point=(ang,len,y)=>V(start.x+len*cos(ang),start.y+y*S,start.z+len*sin(ang));
      const bough=bent(start,point(az+.25,span*.32,1.37),point(az-.44,span*.68,h+.34),point(az,span,h),6);
      limb(bough,S*(.156+r()*.084),S*.038,6,0x75543e);
      for(let k=0;k<3;k++){
        const fork=bough[3+k],a=az+(k-1)*.97+.37*signed(),length=S*(1.22+r()*.99);
        const end=fork.clone().add(V(cos(a)*length,(.43+r()*1.32)*S,sin(a)*length));
        const sprig=bent(fork,fork.clone().add(V(0,S*.78,0)),end.clone().add(V(-.17,.33*S,.16)),end,4);
        limb(sprig,.084*S,.017*S,4,0x795c43);
        for(let m=0;m<7;m++){
          const A=a+(m-3)*.661+r()*.45,origin=sprig[2+(m%3)];
          const short=m===0||m===3;
          const amount=short?1.1+r()*1.16:2.19+3.49*r();
          spray(origin,A,S,(.65+1.22*r())*S,min(origin.y-.42,amount*S),(.41+r()*.76)*S,(.76+r()*.62)*S)
        }
      }
    }
  }
  if(placements)placements.forEach(p=>tree(...p));
  else for(const s of [-1,1]){
    const x=120+32.5*s,dir=s>0?0:PI;
    tree(x+3.47*s,-184.65,1.12+.11*r(),1.05,dir+.83);
    tree(x+4.82*s,-178.88,.76+.17*r(),.91,dir-.12);
    tree(x-1.03*s,-176.94,.78+.15*r(),.67,dir+1.91);
    tree(x-1.91*s,-187.44,.68+.12*r(),.73,dir-.83)
  }
  const clock={value:0};
  function batch(raw,material,name){
    const g=new T.BufferGeometry();
    for(const [field,a,k] of [['position',raw.p,3],['color',raw.c,3],['uv',raw.uv,2],['wind10',raw.wind,1]])if(a)g.setAttribute(field,new T.Float32BufferAttribute(a,k));
    g.setIndex(raw.i);g.computeBoundingSphere();
    const mesh=new T.Mesh(g,material);mesh.name=name;
    if(raw.wind)mesh.onBeforeRender=()=>{clock.value=(performance.now()*.001)%65536};
    root.add(mesh)
  }
  const opts={side:T.DoubleSide,vertexColors:true};
  const green=new T.MeshBasicMaterial({...opts,map,alphaTest:.184});
  green.onBeforeCompile=shader=>{
    shader.uniforms.willowClock=clock;
    shader.vertexShader='uniform float willowClock; attribute float wind10;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float a=willowClock*1.49+position.x*.49+position.z*.37;
      transformed.x+=wind10*(.128*sin(a)+.066*cos(a*.69));
      transformed.z+=wind10*(.057*sin(a*.76));
    `)
  };
  batch(wood,new T.MeshBasicMaterial(opts),'福海 · 曲柳枝干');
  batch(leaves,green,'福海 · 柳丝')
}

function makeHarbor10(T){
  const {sin,cos,PI,abs,min,max,exp}=Math,root=new T.Group(),boat=new T.Group();
  root.position.y=-.65;root.name='福海夜航';an.add(root);
  const bridge=makeMoonBridge10(T);bridge.position.set(120,0,-182);root.add(bridge,boat);
  const cabin=makeCabin10(T);
  boat.add(makeBarge10(T),cabin);
  let seed=73176;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tmp=new T.Object3D(),V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
  const temp=document.createElement('canvas');temp.width=temp.height=128;
  const ctx=temp.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
  ['#fffff9','#fffbd5bd','#ffeca836','#ffcd9700'].forEach((c,i)=>g.addColorStop([0,.141,.43,1][i],c));
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  const glow=new T.CanvasTexture(temp);
  const flat=new T.MeshBasicMaterial({color:0xffffff}),mat=new T.MeshLambertMaterial({emissive:0x100d17});
  const both=new T.MeshBasicMaterial({map:glow,transparent:true,opacity:.79,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
  const bins=new Map(),store=(name,geo,m=mat)=>bins.set(name,{geo,m,data:[]});
  store('plank',new T.BoxGeometry());store('strip',new T.BoxGeometry(),flat);
  store('rock',new T.IcosahedronGeometry(1,1));store('pole',new T.CylinderGeometry(.86,1,1,10));store('ring',new T.CylinderGeometry(1,1,1,14),flat);
  store('bulb',new T.SphereGeometry(1,14,9),flat);store('shrub',new T.IcosahedronGeometry(1,0));
  store('haze',new T.PlaneGeometry(1,1),both);
  function obj(k,c,x,y,z,w,h,d,a=0,b=0,l=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(a,b,l);
    tmp.updateMatrix();bins.get(k).data.push([tmp.matrix.clone(),c])
  }
  function stick(a,b,c,w){
    const dir=b.clone().sub(a);tmp.position.copy(a).lerp(b,.5);tmp.scale.set(w,dir.length(),w);
    tmp.quaternion.setFromUnitVectors(up,dir.normalize());tmp.updateMatrix();
    bins.get('pole').data.push([tmp.matrix.clone(),c])
  }
  const blooms=[];
  function lamp(x,y,z,s,red=false){
    const shade=red?0xff6126:0xffca61,cap=0x5f2e1b;
    for(let j=-6;j<=6;j++){
      let h=.046*j,rad=.274*Math.sqrt(1-h*h/.133);
      obj('ring',new T.Color(shade).multiplyScalar(1.62-.173*abs(j)),x,y+h*s,z,rad*s,.0468*s,rad*s);
      obj('ring',new T.Color(shade).multiplyScalar(.59),x,y+(h+.021)*s,z,(rad+.0016)*s,.003*s,(rad+.0016)*s)
    }
    for(let j of [-1,1]){
      obj('ring',cap,x,y+j*.32*s,z,.182*s,.077*s,.182*s);
      obj('ring',0xfab559,x,y+j*.277*s,z,.188*s,.025*s,.188*s)
    }
    for(let j=0;j<8;j++){
      let a=j*PI/4;
      for(let k=-2;k<=2;k++){
        const h=k*.114,rad=Math.sqrt(1-h*h/.133)*.274;
        obj('strip',red?0xba4212:0x9b4922,x+sin(a)*rad*s,y+h*s,z+cos(a)*rad*s,.01*s,(.126+abs(k)*.012)*s,.01*s,0,0,0);
      }
    }
    obj('ring',0xde6324,x,y-.48*s,z,.036*s,.25*s,.036*s);
    obj('haze',0xff8f25,x,.042,z,3.4*s,4.8*s,1,-PI/2);
    blooms.push([x,y,z,2.25*s])
  }
  // Two lit piers, an opening in the west rail lines up with the forward gangway.
  for(let end=0;end<2;end++){
    const sign=end?1:-1, shore=end?-286:-98, zz=i=>shore+sign*i;
    for(let i=0;i<80;i++){
      const z=zz(.2+i*.4),k=cos(i*.977);
      obj('plank',k<0?0xbb8350:0xc49060,124,.804,z,3.55,.18,.389);
      if(i%5===0)obj('plank',0x603924,124,.64,z,3.72,.16,.24);
    }
    for(const side of [-1,1]){
      const x=124+side*1.74;
      obj('plank',0x5b2e1a,x,.52,zz(16),.24,.41,32);
      obj('strip',0xc58944,x,.742,zz(16),.26,.042,32);
      for(let i=0;i<=16;i++){
        const z=zz(i*2),open=side===-1&&i>=7||end===1&&side===1&&i===8;
        if(!open||i%2===0)obj('pole',0x4e3028,x,.017,z,.143,1.49,.143);
        if(open)continue;
        obj('plank',0x9b3522,x,1.365,z,.167,1.09,.167);
        obj('strip',0xf1af55,x,1.872,z,.22,.052,.22);
        obj('pole',0xce9150,x,1.966,z,.113,.125,.113);
        if(i<(side===-1?6:16)&&!(end===1&&side===1&&i===7)){
          for(const y of [1.117,1.653])obj('plank',0xb94323,x,y,zz(i*2+1),.1,.114,2);
          obj('strip',0xf5a856,x,1.71,zz(i*2+1),.103,.018,2);
          for(let j=0;j<8;j++)obj('plank',0xb1422b,x,1.373,zz(i*2+.12+j*.25),.057,.5,.067)
        }
        if(i%3===0||i===16){
          obj('pole',0x723821,x,2.52,z,.075,1.48,.075);
          obj('plank',0xc68541,x-side*.194,3.172,z,.784,.091,.1);
          lamp(x-side*.42,2.69,z,1.16,i%2===0);
          obj('haze',0xff8b28,x-side*.89,.902,z,3.95,6,1,-PI/2)
        }
      }
    }
    for(let j=0;j<3;j++)obj('plank',0xc79166,124,.745-.067*j,zz(-.19-j*.36),3.28,.14,.38);
  }
  // Pair of garden islands. Low branch silhouettes and weeping, curved willow sprigs.
  for(const side of [-1,1]){
    let x=120+side*32.5;
    obj('rock',0x407054,x,.03,-182,10.8,1.93,10.2);
    for(let j=0;j<73;j++){
      let a=j*2.4,w=1.14+1.35*r(),dist=8.56+r()*1.67;
      obj('rock',[0x586772,0x697578,0x668289,0x576577][j%4],x+cos(a)*dist,.13,-182+sin(a)*dist,w,.65+1.23*r(),w*.84,.42*r(),a,r()*.39)
    }
    for(let j=0;j<83;j++){
      let a=j*2.4,dist=4.53+r()*4.9;
      const u=x+cos(a)*dist,z=-182+sin(a)*dist;
      if((u-x)*side<0&&abs(z+182)<3)continue;
      obj('shrub',[0x4d713f,0x267871,0x5b9349,0x456b62][j%4],u,1.58,z,1+1.13*r(),.86+1.26*r(),1.48,r(),r(),r());
      if(j%8===0)lamp(u,2.94,z,1.16,true)
    }
  }
  buildWillows10(T,root);
  for(let j=0;j<49;j++){
    const z=-119-j*3.15;
    if(abs(z+182)<7)continue;
    for(let side of [-1,1]){
      const x=120+side*(5.44+.94*sin(j*.71)+r()*1.72);
      if(side===1&&(z< -251||z>-133))continue;
      obj('ring',0xb55a25,x,.098,z,.291,.127,.291);
      obj('bulb',0xffed91,x,.347,z,.162,.246,.162);
      for(let k=0;k<7;k++){
        const a=k*PI*2/7;
        obj('bulb',k%2?0xff9649:0xf36c4b,x+.218*cos(a),.236,z+.218*sin(a),.186,.066,.115,0,-a,.49)
      }
      obj('haze',0xff891d,x,.066,z,2.35,2.94,1,-PI/2);blooms.push([x,.4,z,1.69]);
    }
  }
  for(const {geo,m,data} of bins.values()){
    const mesh=new T.InstancedMesh(geo,m,data.length);
    data.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(c))});root.add(mesh)
  }
  const bloom=new T.InstancedMesh(new T.PlaneGeometry(),both,blooms.length);
  bloom.frustumCulled=false;root.add(bloom);
  const lotus=riverLanterns(T,root,glow);
  // Paper lanterns lift above the landing when its light is kindled.
  const silk=new T.CylinderGeometry(.348,.251,.848,8,4);
  let shades=[];
  for(let i=0;i<silk.attributes.position.count;i++){
    const h=silk.attributes.position.getY(i);
    shades.push(1.44,.44-h*.75,.094-h*.14)
  }
  silk.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  const lights=new T.InstancedMesh(silk,new T.MeshBasicMaterial({vertexColors:true}),108),halos=new T.InstancedMesh(new T.PlaneGeometry(),both,108);
  for(const o of [lights,halos]){o.frustumCulled=false;root.add(o)}
  const clampSky=h=>min(1,h*.26,(57-h)*.26);
  const sky=Array.from({length:108},(_,i)=>[r(),r(),r(),r()]);

  const update=(t,show)=>{
    cabin.visible=boat.position.distanceToSquared(Kn.position)<530;
    tmp.quaternion.copy(Kn.quaternion);
    blooms.forEach(([x,y,z,s],i)=>{
      tmp.position.set(x,y+.021*sin(t+i),z);tmp.scale.setScalar(s*(1+.052*sin(2*t+i)));tmp.updateMatrix();
      bloom.setMatrixAt(i,tmp.matrix);bloom.setColorAt(i,new T.Color(0xff8e28))
    });
    bloom.instanceMatrix.needsUpdate=true;
    sky.forEach(([u,v,w,q],i)=>{
      let a=t*(.96+v*.4),b=show-i%16*.185;
      const finale=i>=39 && show>=0;
      const rad=finale?min(1,max(b,0)*.14):1;
      const x=finale?124+(u-.5)*(8+rad*36):120+(u-.5)*167;
      const z=finale?-267+9+w*45:-200-w*91;
      const y=finale?2+max(b,0)*(1.21+v*1.64):9+((q*57+.33*a)%57);
      const size=finale?(.57+.31*w)*min(1,max(0,b)*2.6):(.81+q*.82)*(i>=71?0:clampSky(y-9));
      tmp.position.set(x+.8*sin(a*.38+i),y,z+1.22*cos(a*.29+i));tmp.scale.setScalar(max(.0001,size));tmp.rotation.set(.091*sin(a),i+a*.17,.087*cos(a));tmp.updateMatrix();
      lights.setMatrixAt(i,tmp.matrix);tmp.quaternion.copy(Kn.quaternion);tmp.scale.multiplyScalar(4.07);tmp.updateMatrix();
      halos.setMatrixAt(i,tmp.matrix);halos.setColorAt(i,new T.Color(0xff7918))
    });
    lights.instanceMatrix.needsUpdate=halos.instanceMatrix.needsUpdate=true;lotus.update(t);
  };
  return {root,boat,update,lotus}
}
