// Local origin is the water surface. All patches share their meshes and textures.
function makeLotus(T,root,patches){
  const {sin,cos,PI,min,max,sqrt}=Math,tau=2*PI;
  let seed=1826;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mix=(a,b,t)=>a+(b-a)*t;
  const col=c=>new T.Color(c);
  const group=new T.Group();group.name='风荷 · 花叶与莲房';root.add(group);
  const batches=[],plants=[];
  function texture(n,draw){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
    draw(canvas.getContext('2d'),n);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return map;
  }
  // A small indexed mesh builder, also used for petal fans and seed heads.
  function surface(){
    const xyz=[],rgb=[],uv=[],indices=[];
    function v(x,y,z,tint,u=.5,w=.5){
      rgb.push(tint.r,tint.g,tint.b);uv.push(u,w);
      return xyz.push(x,y,z)/3-1;
    }
    function tri(a,b,c){indices.push(a,b,c)}
    function join(rows,closed=false){
      for(let j=1;j<rows.length;j++){
        const a=rows[j-1],b=rows[j],n=max(a.length,b.length);
        for(let i=0;i<n-(closed?0:1);i++){
          const k=(i+1)%n;
          if(a.length>1)tri(a[i],a[k],b[i%b.length]);
          if(b.length>1)tri(b[i],a[k%a.length],b[k]);
        }
      }
    }
    function ring(x,h,z,r,n,tint){
      return Array.from({length:n},(_,k)=>v(x+r*cos(k*tau/n),h,z+r*sin(k*tau/n),tint));
    }
    function geometry(){
      const m=new T.BufferGeometry();
      for(const [type,list,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]]){
        m.setAttribute(type,new T.Float32BufferAttribute(list,n));
      }
      m.setIndex(indices);m.computeVertexNormals();return m;
    }
    return {v,ring,join,geometry};
  }
  const veinMap=texture(512,(g,n)=>{
    const wash=g.createRadialGradient(256,256,0,256,256,258);
    for(const [p,c] of [[0,'#fffed1'],[.18,'#e7f0c7'],[.55,'#dfebd3'],[.88,'#e7eedc'],[1,'#fef3c9']])wash.addColorStop(p,c);
    g.fillStyle=wash;g.fillRect(0,0,n,n);g.translate(256,256);
    const vein=(x,y,a,b,c,d,w,tint)=>{
      g.strokeStyle=tint;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(a,b,c,d);g.stroke();
    };
    for(let i=0;i<17;i++){
      g.rotate(tau/17);
      const m=rnd()*13-6;
      vein(0,0,108,m,266,0,5,'#28403240');
      vein(0,1,108,m+1,266,1,2.8,'#ffffceeb');
      for(let j=0;j<14;j++){
        const t=22+15*j,d=(j%2?1:-1)*t*.22;
        vein(t,2*m*t*(266-t)/70756,t+27,d*.36,t+37+rnd()*20,d,1.25,'#84957488');
      }
    }
    for(let i=0;i<1950;i++){
      g.fillStyle=i%2?'#ffffa725':'#27522c13';g.fillRect(rnd()*n-256,rnd()*n-256,1.3,1.2);
    }
    for(const [r,c] of [[10,'#737e55'],[8,'#ffffa3'],[4,'#ebcf72']]){
      g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,tau);g.fill();
    }
    // Dew, with a dark lower rim and small specular crescent.
    for(const [x,y,r] of [[-39,39,9],[86,-27,5],[64,-35,2],[109,-19,3]]){
      const grad=g.createRadialGradient(x-r*.45,y-r*.5,0,x,y,r);
      grad.addColorStop(0,'#fff');grad.addColorStop(.28,'#ffffff8f');
      grad.addColorStop(.75,'#507874');grad.addColorStop(1,'#25433a');
      g.fillStyle=grad;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
    }
  });
  const petalMap=texture(256,(g,n)=>{
    g.fillStyle='#ffffff';g.fillRect(0,0,n,n);
    for(let i=0;i<50;i++){
      const end=rnd()*n;
      g.strokeStyle=i%4?'#e1768b25':'#b5537625';g.lineWidth=.45+rnd();
      g.beginPath();g.moveTo(128+(end-128)*.32,n);
      g.bezierCurveTo(end,.57*n,end+(end-128)*.1,.25*n,end,rnd()*n*.43);g.stroke();
    }
  });
  const shadeMap=texture(96,(g,n)=>{
    const d=g.createRadialGradient(48,48,1,48,48,47);
    d.addColorStop(0,'#062e2fe0');d.addColorStop(.44,'#062627a5');d.addColorStop(1,'#0c302900');
    g.fillStyle=d;g.fillRect(0,0,n,n);
  });
  const leafMat=new T.MeshPhongMaterial({vertexColors:true,map:veinMap,shininess:18,specular:0x111913,side:T.DoubleSide});
  const petalMat=new T.MeshLambertMaterial({vertexColors:true,map:petalMap,side:T.DoubleSide});
  const podMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const stemMat=new T.MeshLambertMaterial();
  const shadeMat=new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:.52,depthWrite:false});
  function batch(name,geo,mat){
    const b={name,geo,mat,capacity:0,count:0};batches.push(b);return b;
  }
  // The rim lifts on alternating lobes. The cleft widens through the outer ring.
  function leaf(profile){
    const s=surface(),rows=[[s.v(0,0,0,col(0xe6eb9f))]];
    const lift=[.07,.26,.51][profile];
    for(const r of [.35,.8,1]){
      const row=[];
      for(let i=0;i<=24;i++){
        const cut=r*r*(profile===2?.22:.13);
        const a=mix(cut,tau-cut,i/24),q=sin(5*a+profile)+.46*cos(8*a-.84);
        const radius=r*(1+.039*q);
        const y=lift*r*r+.042*r+(.031+.047*profile)*r*r*q+profile*.056*r*cos(2*a);
        const tint=col(r<.4?0xd9f8c0:r<1?0xb9e2db:0xfef9da).multiplyScalar(1+.09*q);
        row.push(s.v(radius*cos(a),y,radius*sin(a),tint,.5+.48*r*cos(a),.5+.48*r*sin(a)));
      }
      rows.push(row);
    }
    s.join(rows);return s.geometry();
  }
  const leaves=['贴水','舒叶','擎盖'].map((name,i)=>batch(name,leaf(i),leafMat));
  const stem=batch('荷梗',new T.CylinderGeometry(.8,1,1,5,1,true),stemMat);
  const shade=batch('浮影',new T.PlaneGeometry(1,1).rotateX(-PI/2),shadeMat);
  // The calyx, petals and stamens share a single indexed geometry per cultivar.
  function seedHead(s,mature){
    const c=mature?col(0xaabd5a):col(0xffcd44),top=mature?.107:.097;
    const rings=[
      s.ring(0,.002,0,.021,12,mature?col(0x597535):col(0xe39039)),
      s.ring(0,top-.015,0,.062,12,c),
      s.ring(0,top,0,.06,12,mature?col(0xd0d459):col(0xffe061)),
      [s.v(0,top+.003,0,c)]
    ];
    s.join(rings,true);
    for(let j=0;j<14;j++){
      const a=j*2.4,d=.046*sqrt(j/13),x=d*cos(a),z=d*sin(a);
      const tint=mature?col(0x45482b):col(0xcf822b);
      s.join([s.ring(x,top+.003,z,mature?.009:.005,5,tint),[s.v(x,top+.008,z,tint)]],true);
    }
    if(mature)return;
    for(let j=0;j<26;j++){
      const a=j*tau/26,y=.073+rnd()*.043,r=.068+rnd()*.015,x=r*cos(a),z=r*sin(a);
      s.join([s.ring(x*.31,.024,z*.31,.004,3,col(0xf9ab33)),
        s.ring(x,y-.009,z,.0054,3,col(0xffe250)),[s.v(x,y+.009,z,col(0xfff49e))]],true);
    }
  }
  function bloom(type){
    const s=surface(),bud=type===3,white=type===1;
    const tip=col([0xf83f84,0xffc6d2,0xe7285f,0xef4271][type]);
    const flesh=col(white?0xfffcf1:type===2?0xff9ebb:0xffc5d8);
    const base=col(white?0xffeda8:0xfadcac);
    for(let layer=0;layer<(bud?2:3);layer++){
      const count=(bud?6:9)-2*layer;
      for(let k=0;k<count;k++){
        const a=(k+.36*layer+.12*rnd())*tau/count;
        const length=(bud?.257:.267-.020*layer)*(.91+rnd()*.15);
        const spread=bud?.085:1.38-layer*.399-(type===2?.26:0)+.22*(rnd()-.5);
        const rows=[];
        for(const t of [0,.22,.53,.8,1]){
          const row=[];
          const width=sin(PI*t)**.68*(bud?.048:.104-.012*layer);
          const reach=.014+length*t*sin(spread)+sin(PI*t)*(bud?.053:.022);
          const upright=length*t*cos(spread)+.021*layer+.025*sin(PI*t);
          for(const f of (t===0||t===1)?[0]:[-1,-.33,.33,1]){
            const curve=f*f*width*.32;
            const dist=reach-curve*cos(spread);
            const height=upright+curve*sin(spread)+width*f*.07*sin(k);
            const lateral=width*f;
            const color=t<.53?base.clone().lerp(flesh,t/.53):flesh.clone().lerp(tip,((t-.53)/.47)**1.65);
            color.multiplyScalar(.82+.21*t+.09*Math.abs(f));
            row.push(s.v(dist*cos(a)-lateral*sin(a),height,dist*sin(a)+lateral*cos(a),color,.5+.5*f,t));
          }
          rows.push(row);
        }
        s.join(rows);
      }
    }
    if(!bud)seedHead(s,false);
    return s.geometry();
  }
  const flowers=['粉荷','白莲','绛莲','小荷'].map((name,i)=>batch(name,bloom(i),petalMat));
  const head=surface();seedHead(head,true);
  const pod=batch('莲蓬',head.geometry(),podMat);
  const tintGreen=['#79bc6b','#52a06c','#528f58','#358072','#3f996a','#638f43'].map(col);
  const tintAutumn=['#ab853e','#ba993b','#a59541','#8b8037','#83733f','#7b9749'].map(col);
  const white=col(0xffffff),withered=col(0x926d47);
  const stemTints=['#62a253','#357048','#837032','#755439'].map(col);
  const summerBud=col(0xffe2da),springLeaf=col(0x8bcd83),winterPod=col(0x926152),fallPod=col(0xcca069);
  const temp=new T.Object3D();
  const density=min(1,10/max(1,patches.length));
  for(const patch of patches){
    const r=patch.r||2.2,weight=min(1,(r/2.2)**1.42)*density;
    const n=max(1,Math.round(25*weight)),nf=max(1,Math.round(7*weight));
    const spin=tau*rnd(),spacing=min(1,r/1.7);
    // Offset whirl patterns prevent petals from being stacked above each other.
    for(let i=0;i<n+nf;i++){
      const flower=i>=n,k=flower?i-n:i;
      const a=spin+k*2.39996+(flower?.52:0)+rnd()*.24;
      const d=sqrt((k+.22+rnd()*.58)/(flower?nf:n))*r*(flower?.76:.91);
      const x=patch.x+d*cos(a),z=patch.z+d*sin(a);
      const profile=flower?(k===6?4:k===4||k===5?3:k===1?1:k===2?2:0):rnd()<.51?0:rnd()<.66?1:2;
      const size=spacing*(flower?(profile===4?1.64:.77+rnd()*.49):.229+rnd()*.214);
      const height=flower?(profile===4?.61:.57+rnd()*.39):[.032+rnd()*.035,.13+rnd()*.165,.23+rnd()*.26][profile];
      const turn=tau*rnd(),angle=(rnd()-.5)*(flower?.72:profile===0?.054:.36);
      const color=Math.floor(rnd()*6),phase=tau*rnd(),v=rnd();
      plants.push({x,z,k,flower,profile,size,height,turn,angle,color,phase,v});
      if(flower){for(const b of flowers)b.capacity++;pod.capacity++}
      else for(const b of leaves)b.capacity++;
      stem.capacity++;shade.capacity++;
    }
  }
  for(const b of batches){
    if(!b.capacity)continue;
    const m=b.mesh=new T.InstancedMesh(b.geo,b.mat,b.capacity);
    m.name=b.name;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    if(b!==shade)m.receiveShadow=true;
    group.add(m);
  }
  function place(b,tint,x,y,z,w,h,d,turn=0,angle=0){
    temp.rotation.set(0,turn,angle,'YXZ');temp.scale.set(w,h,d);temp.position.set(x,y,z);temp.updateMatrix();
    const i=b.count++;
    b.mesh.setMatrixAt(i,temp.matrix);b.mesh.setColorAt(i,tint);
    return i*16;
  }
  const active=[];
  let last=-1;
  function seasonChange(season){
    last=season;active.length=0;
    for(const b of batches)b.count=0;
    for(const p of plants){
      const {x,z,k,flower,profile,size,height,angle,color,turn,phase,v}=p;
      let body,tint,h=height,s=size,tilt=angle;
      if(!flower){
        if(season===3||season===2&&v<.22||season===0&&v<.18)continue;
        body=leaves[profile];tint=tintGreen[color];
        if(season===0){s*=.78;h=max(.037,h*.78);if(v>.62)tint=springLeaf}
        if(season===2){tint=tintAutumn[color];if(profile)tilt-=.29}
      }else{
        if(season===0){
          if(k%3!==0)continue;
          body=flowers[k===0?0:3];s*=.72;h*=.75;tint=summerBud;
        }else if(season===1){
          body=profile===4?pod:flowers[profile];tint=white;
        }else{
          if(season===3&&v<.47)continue;
          body=pod;s=1.21+v*.66;tilt-=.74*v;h*=season===3?.74:.92;tint=season===3?winterPod:fallPod;
          if(season===2&&k===0&&v<.6){body=flowers[1];tint=summerBud;s=.71}
        }
      }
      const index=place(body,tint,x,h,z,s,s,s,turn,tilt);
      const width=flower?.013:.009,start=-.105;
      const j=place(stem,stemTints[season],x,(start+h)/2,z,width,h-start,width);
      const radius=flower?s*.7:s*2.88;
      place(shade,white,x+.035*h,.008,z+.071*h,radius,1,radius);
      active.push({x,h,z,phase,v,index,j,a:body.mesh.instanceMatrix.array,base:start});
    }
    for(const b of batches){
      if(!b.mesh)continue;
      b.mesh.count=b.count;b.mesh.visible=b.count>0;
      if(!b.count)continue;
      b.mesh.instanceMatrix.needsUpdate=true;b.mesh.instanceColor.needsUpdate=true;
      b.mesh.computeBoundingSphere();b.mesh.boundingSphere.radius+=.3;
    }
  }
  // Bend each stalk from its submerged foot. The flower or leaf follows that tip.
  function update(t,season=1,wind=.3){
    if(season!==last)seasonChange(season);
    if(!group.visible||!active.length)return;
    const rods=stem.mesh.instanceMatrix.array,power=.021+.092*wind;
    for(const p of active){
      const {x,h,z,phase,v,index,j,a,base}=p;
      const wave=t*(1.12+v*.49)+phase,flow=power*h;
      const dx=flow*(sin(wave)+.33*sin(1.87*t+x*.58+z*.34));
      const dz=flow*.61*cos(wave*.89);
      const y=h+.007*sin(wave*1.28);
      a[index+12]=x+dx;a[index+13]=y;a[index+14]=z+dz;
      rods[j+4]=dx;rods[j+5]=y-base;rods[j+6]=dz;
      rods[j+12]=x+dx*.5;rods[j+13]=(base+y)*.5;rods[j+14]=z+dz*.5;
    }
    for(const b of batches)if(b.count&&b!==shade)b.mesh.instanceMatrix.needsUpdate=true;
  }
  update(0);return update;
}

function buildJetty(T,root){
  const tau=2*Math.PI,{sin,cos}=Math,up=new T.Vector3(0,1,0);
  const boxShape=new T.BoxGeometry(), roundShape=new T.CylinderGeometry(1,1,1,10);
  const shapes={box:boxShape,round:roundShape,twig:new T.CylinderGeometry(.56,1,1,7),cap:new T.SphereGeometry(1,10,6)};
  const batches={},helper=new T.Object3D(),vec=(x,y,z)=>new T.Vector3(x,y,z);
  const rail=0x9b3623,gilt=0xd39b54,ink=0x39201a,teal=0x17494a;
  const boards=[0x99644c,0x976246,0x9c674d,0x905f47,0x945e42];
  function piece(type,c,x,y,z,w,h,d,turn=0){
    helper.position.set(x,y,z);helper.scale.set(w,h,d);helper.rotation.set(0,0,0);
    if(typeof turn==='number')helper.rotation.y=turn;else helper.quaternion.copy(turn);
    helper.updateMatrix();(batches[type]??=[]).push([helper.matrix.clone(),new T.Color(c)]);
  }
  const box=(...p)=>piece('box',...p);
  function branch(a,b,r,c){
    const d=b.clone().sub(a),q=new T.Quaternion().setFromUnitVectors(up,d.clone().normalize());
    piece('twig',c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,d.length(),r,q);
  }
  function planks(x,z,l,alongX){
    const n=Math.ceil(l/.27),v=l/n;
    for(let j=0;j<n;j++){
      const a=v*(j+.5)-l/2;
      box(boards[(j*17+Math.floor(j/3))%5],x+(alongX?a:0),1.197,z+(alongX?0:a),alongX?v-.009:2.41,.106,alongX?2.41:v-.009);
    }
    for(const i of [-1,1]){
      const a=x+(alongX?0:i*.96),b=z+(alongX?i*.96:0);
      box(ink,a,1.013,b,alongX?l:.21,.28,alongX?.21:l);
      for(let j=0;j<n;j+=9){
        const f=v*(j+.5)-l/2;
        piece('round',0x52392b,a+(alongX?f:0),.15,b+(alongX?0:f),.129,1.57,.129);
      }
    }
  }
  planks(-1.65,0,7.1,true);
  planks(-4,-3,3.6,false);
  planks(-6,-6,6.4,true);
  planks(-8,-10.6,6.8,false);
  for(let j=0;j<4;j++){
    box(j%2?0xafaa96:0xc8bfa6,2.14+j*.46,1.11-j*.162-.47,0,.462,.94,2.53);
    box(0xe2d8bf,2.14+j*.46,1.11-j*.162,0,.46,.036,2.55);
  }
  const lamps=[],seen=new Set();
  function post(x,z,tall){
    const id=x.toFixed(2)+'_'+z.toFixed(2);if(seen.has(id))return;seen.add(id);
    box(rail,x,1.681,z,.158,1.045,.158);
    box(teal,x,1.324,z,.191,.15,.191);box(gilt,x,1.396,z,.197,.024,.197);
    box(gilt,x,2.17,z,.19,.058,.19);
    box(teal,x,2.227,z,.213,.064,.213);
    if(tall){
      box(ink,x,2.37,z,.118,.28,.118);
      box(teal,x,2.506,z,.35,.066,.35);
      for(let a of [-1,1])for(let b of [-1,1])box(ink,x+a*.136,2.76,z+b*.136,.024,.475,.024);
      box(rail,x,2.76,z,.284,.027,.284);
      const bulb=new T.Mesh(boxShape,lampPaint);bulb.position.set(x,2.76,z);bulb.scale.set(.263,.465,.263);
      root.add(bulb);lamps.push(bulb);
      for(let i=0;i<5;i++)box(i===1?gilt:teal,x,3+i*.04,z,.43-i*.072,.047,.43-i*.072);
      piece('cap',gilt,x,3.229,z,.047,.079,.047);
    }else piece('cap',gilt,x,2.321,z,.088,.104,.088);
  }
  const lampPaint=new T.MeshBasicMaterial({color:0xffde94});
  function balustrade(x,z,X,Z,tall){
    const dx=X-x,dz=Z-z,l=Math.hypot(dx,dz),n=Math.ceil(l/1.93);
    const angle=Math.atan2(-dz,dx);
    for(let i=0;i<=n;i++)post(x+dx*i/n,z+dz*i/n,tall&&i===0);
    function beam(t,y,w,h,d,clr){box(clr,x+t*dx,y,z+t*dz,w,h,d,angle)}
    beam(.5,1.44,l,.096,.113,rail);beam(.5,1.975,l,.09,.11,rail);
    beam(.5,2.052,l,.075,.151,ink);beam(.5,2.006,l,.017,.129,gilt);
    for(let j=0;j<n;j++){
      const mid=(j+.5)/n,b=l/n;
      for(let k of [-1,1]){
        beam(mid+k*.36/n,1.699,.054,.48,.06,rail);
        beam(mid+k*.225/n,1.699,.047,.305,.061,rail);
        beam(mid,1.699+k*.158,b*.48,.043,.065,rail);
        beam(mid+k*.098/n,1.699,.039,.215,.052,teal);
        beam(mid,1.699+k*.1,b*.198,.037,.056,gilt);
      }
      beam(mid,1.699,b*.1,.101,.08,gilt);
    }
  }
  balustrade(-5.12,1.12,1.88,1.12,true);
  balustrade(1.88,-1.12,-2.88,-1.12,true);
  balustrade(-5.12,-4.88,-5.12,1.12,false);
  balustrade(-2.88,-7.12,-2.88,-1.12,true);
  balustrade(-9.12,-4.88,-5.12,-4.88,true);
  balustrade(-2.88,-7.12,-6.88,-7.12,false);
  balustrade(-9.12,-4.88,-9.12,-14.06,false);
  balustrade(-6.88,-7.12,-6.88,-14.06,true);

  // Willow crowns frame the view from the bank.
  let seed=621;
  function rand(){return (seed=seed*16807%2147483647)/2147483647}
  const leafStrokes=[[],[],[],[]],stems=[];
  function willow(x,z,scale,turn){
    const p=(a,b,c)=>vec(x+scale*(a*cos(turn)+c*sin(turn)),.65+scale*b,z+scale*(c*cos(turn)-a*sin(turn)));
    let u=p(0,-.26,0),v=p(.28,1.78,.01),w=p(-.42,3.22,-.21);
    branch(u,v,.28*scale,0x483c2b);branch(v,w,.203*scale,0x50432f);
    for(let j=0;j<9;j++){
      const a=j*2.4,s=.76+rand()*.5;
      const tip=p(-.55+2.88*s*cos(a),4.1+rand()*1.88,2.82*s*sin(a));
      const joint=tip.clone().lerp(w,.54);joint.y+=.76*scale;
      branch(w,joint,.134*scale,0x51412d);branch(joint,tip,.08*scale,0x564733);
      for(let k=0;k<16;k++){
        const base=joint.clone().lerp(tip,.24+rand()*.84),side=rand()*2-1;
        base.x+=side*scale*sin(a);base.z-=side*scale*cos(a);base.y+=rand()*.4;
        const len=scale*(1.28+rand()*2.16),arc=.53*scale;
        const at=t=>vec(base.x+arc*cos(a)*Math.sin(1.63*t)+t*t*.2,base.y-t*t*len+.18*Math.sin(t*4),base.z+arc*sin(a)*Math.sin(1.63*t));
        let last=base;
        for(let i=1;i<=20;i++){
          const pt=at(i/20);
          if(i%4===0){stems.push(last.x,last.y,last.z,pt.x,pt.y,pt.z);last=pt}
          const d=scale*(.074+rand()*.12)*(i%2?-1:1),q=leafStrokes[(rand()*4)|0];
          const tx=pt.x+d*sin(a+k),tz=pt.z+d*cos(a+k),ty=pt.y-.18*scale;
          q.push(pt.x,pt.y,pt.z,tx+.043*scale,ty+.099,tz-.038,tx,ty,tz, tx-.039*scale,ty+.093,tz+.044,pt.x,pt.y,pt.z,tx,ty,tz);
        }
      }
    }
  }
  willow(1.28,-6.75,1.12,.33);willow(1.53,-19,1.52,1.24);willow(4.18,2.4,1.17,-.4);
  const fade={value:0},breeze={value:1};
  function sway(mat){
    mat.onBeforeCompile=sh=>{
      sh.uniforms.breeze=breeze;sh.uniforms.flowT=fade;
      sh.vertexShader='uniform float flowT,breeze;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=breeze*(.052*sin(flowT*1.35+position.z*.8+position.y*.6)+.033*cos(position.x+flowT+position.y));');
    };return mat;
  }
  function buf(p){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));return geo}
  root.add(new T.LineSegments(buf(stems),sway(new T.LineBasicMaterial({color:0x6e7336,transparent:true,opacity:.49}))));
  const leaves=leafStrokes.map(p=>{
    const geo=buf(p);geo.computeVertexNormals();
    const m=new T.Mesh(geo,sway(new T.MeshLambertMaterial({side:T.DoubleSide})));root.add(m);return m;
  });
  for(const [kind,arr] of Object.entries(batches)){
    const m=new T.InstancedMesh(shapes[kind],new T.MeshLambertMaterial(),arr.length);
    arr.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,col)});
    m.receiveShadow=true;root.add(m);
  }
  const colors=[[0x83aa43,0xa7bb5b,0x618d43,0x759f4e],[0x538a44,0x6d9e47,0x356c45,0x86a64e],[0xdc9835,0xe8b948,0xb37630,0x999144],[0xd5e4e1,0xc7d9d6,0xcbd6cd,0xe4e9e1]];
  let prior=-1;
  return (t,k,wind,night)=>{
    fade.value=t;breeze.value=.74+wind*1.66;
    if(k!==prior){leaves.forEach((m,i)=>{m.material.color.setHex(colors[k][i]);m.visible=k!==3||i===1});prior=k}
    lampPaint.color.setRGB(1,.71-.29*night,.38-.23*night);
  }
}

// Curved mountain spring, in metres. The waterline is y=0 and the gate faces +Z.
function makeRockFalls(T,root){
  const {sin,cos,abs,pow,max,min,PI}=Math, tau=PI*2;
  const v=(x,y,z)=>new T.Vector3(x,y,z), col=c=>new T.Color(c);
  let seed=893761;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const between=(a,b)=>a+(b-a)*rand(), clamp=x=>min(1,max(0,x));
  const pick=list=>list[Math.floor(rand()*list.length)];
  const pieces=[];
  function add(mesh,name){
    mesh.name=name;
    root.add(mesh);
    return mesh;
  }
  function batch(name,material,cast=false){
    const xyz=[],rgb=[],idx=[];
    const layer={vertex(p,c,light=1){
      xyz.push(p.x,p.y,p.z);rgb.push(c.r*light,c.g*light,c.b*light);
      return xyz.length/3-1;
    },tri(a,b,c){idx.push(a,b,c)},quad(a,b,c,d){idx.push(a,b,c,a,c,d)}};
    pieces.push(()=>{
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
      layer.mesh=add(new T.Mesh(geo,material),name);
      layer.mesh.castShadow=cast;layer.mesh.receiveShadow=true;
    });
    return layer;
  }
  const matte=()=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const stoneMat=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,
    flatShading:true,specular:0x161d1b,shininess:6});
  const stone=batch('湖石 · 层峦',stoneMat,true), moss=batch('石上苔痕',matte());
  const timber=batch('虬松 · 枝干',matte(),true), pine=batch('苍松',matte(),true);
  const maple=batch('枫叶',matte(),true), grass=batch('芦苇',matte()), bloom=batch('野花',matte());
  // Rounded flattish sprays, also used for moss patches on the stone shoulders.
  function cushion(g,x,y,z,a,b,c,color,n=7){
    const slope=between(-.15,.15);
    const bottom=g.vertex(v(x,y-b,z),color,.44),top=g.vertex(v(x,y+b,z),color,1.16);
    const first=bottom+2;
    for(let j=0;j<n;j++){
      const u=j*tau/n,r=between(.77,1.16),dx=a*r*cos(u),dz=c*r*sin(u);
      g.vertex(v(x+dx,y+dx*slope+b*between(-.3,.37),z+dz),color,between(.62,.97));
      const p=first+j,q=first+(j+1)%n;
      g.tri(top,q,p);g.tri(bottom,p,q);
    }
  }
  const gray=[0x788081,0x868782,0x6e7471,0x837e73,0x7a8079,0x909184];
  // A long battered joint face has a dark foot, shallow undercuts, a lit lip and a broken crown.
  function rock(x,y,z,rx,ry,rz,lean=0,coat=.35,steps=11){
    const paint=col(pick(gray)).multiplyScalar(between(.82,1.04));
    const stripe=between(-.15,.15),slip=between(-.11,.11),turn=rand()*tau;
    const outline=Array.from({length:steps},(_,j)=>{
      const a=turn+(j+rand()*.3)*tau/steps;
      return [cos(a)*between(.86,1.12),sin(a)*between(.88,1.1),between(-.1,.1)];
    });
    const low=stone.vertex(v(x-lean,y-ry,z),paint,.33);
    const high=stone.vertex(v(x+lean,y+ry,z+slip),paint,1.03);
    const levels=[[-.84,.65,.47],[-.39,1,.68],[.04,.89,.78],[.15,.99,.92],[.66,.89,.96],[.91,.56,1.06]];
    for(let k=0;k<levels.length;k++){
      const [h,r,d]=levels[k];
      for(let j=0;j<steps;j++){
        const [a,b,err]=outline[j],rr=r*between(.93,1.09);
        const dx=rx*a*rr,dz=rz*b*rr;
        const py=y+ry*(h+err+between(-.047,.047))+stripe*dx;
        const p=stone.vertex(v(x+lean*h+dx,py,z+slip*h+dz),paint,
          d*between(.8,1.1)*(.62+.38*clamp(py*1.8)));
        const q=p+1-(j===steps-1?steps:0);
        if(k===0)stone.tri(low,p,q);
        else stone.quad(p-steps,p,q,q-steps);
        if(k===levels.length-1)stone.tri(high,q,p);
        if(k===5&&rand()<coat){
          const s=between(.16,.43)*min(rx,rz);
          cushion(moss,x+lean+dx,py+.012,z+slip+dz,s,.03+s*.33,s*.92,col(pick([0x758847,0x576f3e,0x82934e,0x49633e])));
        }
      }
    }
  }
  // Real apertures in the foreground scholar stones, with constricted, shaded interior rims.
  function hole(x,y,z,a,b,c,lean){
    const paint=col(0x858982),n=25,m=12;
    const sections=Array.from({length:n},(_,i)=>{
      const u=i*tau/n,k=1+.16*sin(3*u+.7)+.065*cos(9*u);
      const radius=.61+.1*sin(4*u+.86);
      return [cos(u)*radius,sin(u)*radius,k,between(-.11,.11)];
    });
    for(let i=0;i<n;i++){
      const [u,h,k,d]=sections[i];
      for(let j=0;j<m;j++){
        const t=j*tau/m;
        const e=1+.57*cos(t)*k*between(.83,1.13);
        const py=h*e;
        const p=stone.vertex(v(x+a*u*e+lean*py,y+b*py,z+c*(sin(t)*k+d)),paint,
          (.83+.22*cos(t)+.16*h)*between(.78,1.1));
        const q=p+1-(j===m-1?m:0),o=i===n-1?m*(1-n):m;
        stone.quad(p,p+o,q+o,q);
      }
    }
  }
  // Recess the slope in two steps so water can travel forward through open air.
  rock(.03,1.11,-1.24,3.83,1.7,1.58,.18,.28,16);
  rock(-.7,2.42,-1.23,2,1.1,1.15,-.19,.45);
  rock(-.48,3.32,-.6,1.52,.29,.73,.03,.32);
  rock(-1.23,3.43,-1.67,1.03,.98,.88,-.34,.42);
  rock(.66,3.31,-1.73,.96,.81,.68,.21,.46);
  rock(-2.55,2.78,-.66,1.25,1.21,1.2,.01,.69);
  rock(-1.83,2.6,.1,.78,1.42,.69,-.12,.35);
  rock(-2.78,.93,.44,1.83,1.31,1.12,.13,.48);
  rock(1.83,1.48,-.48,1.35,2.04,1.49,.3,.45);
  rock(2.74,2.22,-1.18,1.14,1.53,.89,.37,.47);
  rock(1.96,3.6,-.96,.86,1.1,.69,.17,.3);
  rock(.95,2.34,.02,.61,1.43,.65,.22,.54);
  rock(3.56,1.16,-.27,1.41,1.59,1.51,-.32,.66);
  rock(2.77,.74,1.03,1.3,1.02,.94,-.31,.4);
  rock(-.07,.55,.68,2.12,1.04,1.28,-.03,.22);
  rock(-.04,1.37,.99,1.67,.38,1.17,.09,.11);
  rock(-1.29,1.35,1.2,.56,1.01,.71,.12,.69);
  rock(1.1,1.68,1.06,.48,.69,.78,-.09,.31);
  rock(-1.13,.48,2.04,.91,.93,.56,-.13,.57);
  rock(1.58,.55,1.87,.63,1.16,.57,.13,.64);
  hole(2.5,1.77,.93,.85,1.36,.45,.28);
  hole(-3.83,1.6,.65,.93,1.17,.47,-.45);
  hole(-2.25,.89,1.91,.81,.92,.48,.34);
  hole(4.06,1.14,.84,.81,1.02,.38,-.13);
  hole(2.58,3.62,-.49,.59,1.34,.41,.24);
  for(const side of [-1,1]){
    rock(4.31*side,.65,-.19,1.23,1.11,1.25,-.13*side,.69);
    rock(4.97*side,.41,.98,.62,.75,.71,.11,.46);
    rock(4.04*side,.42,1.41,.78,.72,.74,-.21,.51);
    for(let i=0;i<18;i++){
      const dx=1.47+i*.224,sz=between(.26,.58),dz=2.55-(dx-1.37)**2*.083;
      rock(side*dx,between(-.1,.23),dz+between(-.38,.13),sz,sz*between(.56,1.5),sz*.88,
        between(-.11,.14),.31,7);
    }
  }
  // Tapering woody segments, including the roots that cling to the rocks.
  const axis=v(0,1,0),across=v(1,0,0);
  function limb(a,b,r,s,tint){
    const d=b.clone().sub(a).normalize();
    const h=v().crossVectors(d,abs(d.y)>.95?across:axis).normalize(),k=v().crossVectors(d,h);
    const m=r<.03?4:7;
    for(let i=0;i<m;i++){
      const u=i*tau/m;
      const edge=h.clone().multiplyScalar(cos(u)).addScaledVector(k,sin(u));
      const p=timber.vertex(a.clone().addScaledVector(edge,r),tint,between(.55,.85));
      timber.vertex(b.clone().addScaledVector(edge,s),tint,between(.78,1.07));
      const q=p+2-(i===m-1?2*m:0);
      timber.quad(p,q,q+1,p+1);
    }
  }
  const bark=col(0x563f30);
  function split(coords,r){
    const points=coords.map(p=>v(...p));
    for(let i=1;i<points.length;i++)limb(points[i-1],points[i],r*(1-(i-1)/points.length),r*(1-i/points.length)+.009,bark);
    return points[points.length-1];
  }
  function crown(point,size,isPine){
    const g=isPine?pine:maple;
    const shades=isPine?[0x294b3e,0x365a42,0x44694d,0x547752]:[0x567937,0x6c963d,0x81a445,0x92af4e];
    const [x,y,z]=point.toArray();
    cushion(g,x,y,z,size,.235*size,size*.75,col(shades[0]),12);
    const n=isPine?23:34;
    for(let j=0;j<n;j++){
      const a=j*2.4,t=Math.sqrt(j/n),h=size*(.21-t*.16+between(-.11,.09));
      const s=size*between(.17,.37);
      const c=col(pick(shades));
      const cx=x+size*t*cos(a),cy=y+h,cz=z+.79*size*t*sin(a);
      cushion(g,cx,cy,cz,s,s*(isPine?.33:.63),s*.89,c,6);
      if(!isPine)for(let i=0;i<8;i++){
        const p=v(cx+between(-s,s),cy+between(-s,s),cz+between(-s,s));
        const a=rand()*tau,w=between(.035,.078),dx=w*cos(a),dz=w*sin(a);
        const l=g.vertex(p,c,1.04);
        g.vertex(v(p.x+dz*.49,p.y+w*.5,p.z-dx*.49),c,1.16);
        g.vertex(v(p.x+dx,p.y+w,p.z+dz),c,1.31);
        g.tri(l,l+1,l+2);
      }
    }
  }
  split([[-2.3,3.08,-.43],[-2.69,3.82,-.46],[-2.66,4.43,-.43],[-3.18,4.78,-.24],[-3.4,5.28,-.28],[-3.1,5.61,-.32]],.211);
  for(let i=0;i<6;i++){
    const u=i*1.04;split([[-2.67,4.01,-.46],[-2.67+.45*cos(u),3.79,-.46+.39*sin(u)],[-2.6+.75*cos(u),3.56,-.46+.69*sin(u)]],.089);
  }
  for(const [start,end,r] of [
    [[-2.63,4.13,-.43],[-1.37,4.56,.04],.84],
    [[-2.63,4.18,-.43],[-4.59,4.15,-.23],1.01],
    [[-2.78,4.5,-.37],[-3.87,4.47,.54],.66],
    [[-3.21,4.88,-.25],[-4.34,5.02,-.36],.67],
    [[-3.31,5.12,-.29],[-2.24,5.19,-.72],.74],
    [[-3.36,5.36,-.3],[-3.07,5.64,-.29],1.07],
    [[-3.36,5.36,-.3],[-3.11,5.28,.53],.65]
  ]){
    const bend=[(start[0]+2*end[0])/3,end[1]-.31,(start[2]+end[2])*.5];
    const tip=split([start,bend,[end[0]-.04,end[1]-.16,end[2]],end],.077*r+.028);
    crown(tip,r,true);
    for(let i=0;i<3;i++)limb(v(...bend),tip.clone().add(v((i-1)*r*.54,.02,r*.25*sin(i*4))),.032,.009,bark);
  }
  split([[3.48,1.79,.57],[3.77,2.43,.58],[4.2,2.74,.53],[4.14,3.25,.49],[4.68,3.64,.41]],.148);
  for(const [x,y,z,r] of [[3.58,3.32,1.3,.69],[4.7,3.74,.47,.86],[5.34,3.23,.16,.55],[4.55,2.99,1,.57],[3.93,3.94,.24,.62],[5.06,2.63,1.13,.67]]){
    const start=y>3.3?[4.15,3.22,.5]:[4.11,2.67,.52];
    const mid=[(x+4.25)*.5,y-.31,(z+.47)*.5];
    const point=split([start,mid,[x,y,z]],.065);
    crown(point,r,false);
    for(let i=0;i<3;i++)limb(v(...mid),point.clone().add(v((i-1)*r*.56,0,r*.38*sin(i*4))),.028,.009,bark);
  }
  function clump(x,y,z,h,n,flowers){
    for(let i=0;i<n;i++){
      const angle=i*2.4,r=rand()*h*.46,dx=cos(angle),dz=sin(angle);
      const a=x+r*dx,b=z+r*dz;
      const f=h*between(.56,1.13),w=f*between(.026,.063),bend=f*between(.28,.79);
      const c=col(pick([0x617e3a,0x728f43,0x8ea351,0x4c7045]));
      const p=grass.vertex(v(a,y,b),c,.48);
      grass.vertex(v(a+dx*bend*.37+dz*w,y+f*.68,b+dz*bend*.37-dx*w),c,.92);
      grass.vertex(v(a+dx*bend*.37-dz*w,y+f*.68,b+dz*bend*.37+dx*w),c,.92);
      grass.vertex(v(a+dx*bend,y+f*(1.08-bend/f*.39),b+dz*bend),c,1.36);
      grass.tri(p,p+1,p+2);grass.tri(p+2,p+1,p+3);
      if(flowers&&i%3===0){
        const k=col(pick([0xf4ecbd,0xf5b0a0,0xffd3ab]));
        const u=a+dx*bend*.37,t=y+f*.72,l=b+dz*bend*.37;
        for(let j=0;j<5;j++)cushion(bloom,u+.033*cos(j*tau/5),t+.02*sin(j*tau/5),l+.014*cos(j),.027,.023,.025,k,4);
      }
    }
  }
  for(const side of [-1,1])for(let i=0;i<11;i++){
    const a=between(1.73,5.41);
    clump(a*side,-.04,2.91-(a-1.4)**2*.088,between(.39,.84),20,false);
  }
  for(const p of [[-3.91,1.07,1.38],[-2.76,1.78,1.12],[-1.33,1.86,1.57],[-1.82,3.68,.32],[1.19,2.04,1.44],[1.71,1.12,1.94],[2.85,1.47,1.49],[3.87,1.22,1.19],[4.82,.88,.94],[.89,3.45,-.23],[-4.88,.81,.83]])clump(...p,.48,29,true);
  // Embed each pool's rim into the ledge. Keep the front lip wet to the brink.
  function lip(x,y,z,w,d){
    const k=col(0x48615d),l=col(0x576865),n=40;
    const origin=stone.vertex(v(x,y-.013,z),k);
    for(let i=0;i<n;i++){
      const angle=tau*i/n,dx=w*cos(angle),dz=d*sin(angle);
      const p=stone.vertex(v(x+dx*.998,y-.015,z+dz*.998),k,.92);
      stone.vertex(v(x+dx*1.02,y-.067,z+dz*1.02),l,.86);
      stone.vertex(v(x+dx*.92,y-.27,z+dz*.92),k,.59);
      const q=p+3-(i===n-1?3*n:0);
      stone.tri(origin,q,p);
      stone.quad(p,q,q+1,p+1);stone.quad(p+1,q+1,q+2,p+2);
    }
  }
  lip(-.52,3.681,-.52,.84,.81);lip(.01,1.835,1.16,1.24,1.071);
  pieces.forEach(build=>build());
  const weathering=[stone,moss,pine,maple].map(({mesh})=>{
    const {color,normal,position}=mesh.geometry.attributes;
    const base=color.array.slice(),winter=base.slice();
    for(let j=0;j<color.count;j++){
      const y=position.getY(j),x=position.getX(j),z=position.getZ(j);
      const spring=abs(x)<1.18&&z>-.98&&z<2.43;
      const amount=clamp((normal.getY(j)-.18)*1.5)*clamp((y-.15)*1.9)*
        (spring?.06:.76+.19*sin(x*4+z*2+y));
      const shade=.59+.31*normal.getY(j);
      winter[3*j]+=amount*(.78*shade-base[3*j]);
      winter[3*j+1]+=amount*(.91*shade-base[3*j+1]);
      winter[3*j+2]+=amount*(shade-base[3*j+2]);
    }
    return (frost)=>{color.array.set(frost?winter:base);color.needsUpdate=true};
  });

  // Tile the aerated streaks in time-of-flight coordinates, not by vertical height.
  // The water therefore starts nearly level at each lip and accelerates as it falls.
  function texture(w,h,paint){
    const bytes=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const rgba=paint(x/w,y/h);
      for(let i=0;i<4;i++)bytes[(y*w+x)*4+i]=Math.round(255*clamp(rgba[i]));
    }
    const map=new T.DataTexture(bytes,w,h);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
    map.generateMipmaps=true;map.needsUpdate=true;
    return map;
  }
  const flow=texture(256,128,(u,t)=>{
    const q=u*tau,b=t*tau;
    const s=q+.025*sin(b*3+q*5)+.012*sin(q*2-b*6);
    const foam=.5+.17*sin(23*s+b)+.14*sin(7*s-b*2)+.12*cos(s*48-b)+.07*sin(85*s-b*6)+.11*rand();
    const f=clamp(foam*1.75-.36);
    return [.085+.89*f,.36+.66*f,.42+.57*f,.51+.48*f];
  });
  const cold=texture(128,128,(u,t)=>{
    const a=t*tau;
    const f=.33*sin(u*tau*8+cos(a*4))+.24*sin(a*14+u*40)+.28*sin(a*8-u*14)+.37*rand();
    return [.55+.44*f,.88+.17*f,.93+.1*f,.68+.27*f];
  });
  function wet(map,alpha=1){
    const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,transparent:true,
      depthWrite:false,opacity:alpha,emissive:0x101e21});
    mat.forceSinglePass=true;
    return mat;
  }
  const moving=[];
  function sheet(x,y,z,landX,landY,landZ,width,seed){
    const xyz=[],tex=[],idx=[],rows=24,n=28;
    const profile=Array.from({length:n+1},()=>between(-.025,.026));
    const duration=Math.sqrt(2*(y-landY)/9.81);
    for(let j=0;j<=rows;j++){
      const t=j/rows*1.042;
      for(let i=0;i<=n;i++){
        const u=i/n-.5,a=seed+u*31;
        const p=xyz.length/3;
        xyz.push(x+(landX-x)*t+u*width*(1-t*.12+.05*sin(a+t*3))+.016*sin(a+t*8),
          y-(y-landY)*t*t+.015*cos(a+t*11),
          z+(landZ-z)*t+profile[i]*(.5+4*t)+.048*sin(a)+.03*cos(a*1.2+1.2*t)-u*u*.22);
        tex.push(u+.5,t*duration*1.18);
        if(i<n&&j<rows)idx.push(p,p+n+1,p+1,p+1,p+n+1,p+n+2);
      }
    }
    const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=add(new T.Mesh(geo,wet(flow)),'流泉 · 飞瀑');
    mesh.renderOrder=21;
    moving.push((time,wind)=>{
      for(let j=0;j<=rows;j++){
        const t=j/rows;
        const spread=(wind*.034+.018)*t;
        for(let i=0;i<=n;i++){
          const k=3*(j*(n+1)+i),a=seed+i*.77-t*10+time*14;
          pos.array[k]=xyz[k]+sin(a)*spread+.047*t*wind;
          pos.array[k+2]=xyz[k+2]+cos(a*1.1)*spread*1.23;
        }
      }
      pos.needsUpdate=true;
    });
  }
  function pool(x,y,z,width,depth){
    const pool=add(new T.Mesh(new T.CircleGeometry(1,44),wet(cold)),'流泉 · 石潭');
    pool.position.set(x,y,z);pool.rotation.x=-PI/2;pool.scale.set(width,depth,1);
    pool.renderOrder=19;
  }
  pool(-.52,3.681,-.52,.84,.81);
  sheet(-.49,3.683,.096,-.225,1.836,1.24,1.06,7);
  pool(.01,1.835,1.16,1.24,1.071);
  sheet(.162,1.833,2.054,.336,.04,2.898,1.58,19);
  const foamMap=texture(128,128,(u,t)=>{
    const a=2*u-1,b=2*t-1,r=Math.sqrt(a*a+b*b);
    const k=.22*sin(31*a-16*b)+.19*cos(19*a+16*b)+.26*rand();
    const s=clamp((.9-r+k*.26)*4);
    return [.72+k*.33,.92+k*.16,.97,.85*s];
  });
  foamMap.wrapS=foamMap.wrapT=T.ClampToEdgeWrapping;
  function froth(x,y,z,scale){
    const mat=wet(foamMap);
    const mesh=add(new T.Mesh(new T.PlaneGeometry(2.94*scale,1.31*scale),mat),'流泉 · 浮沫');
    mesh.position.set(x,y,z);mesh.rotation.x=-PI/2;mesh.renderOrder=22;
    moving.push(time=>{mesh.scale.x=1+.054*sin(time*4);mesh.scale.y=1+.093*cos(time*4.7)});
    for(let i=0;i<3;i++){
      const ring=add(new T.Mesh(new T.RingGeometry(.956,1,52),wet(cold,.53)),'流泉 · 涟漪');
      ring.position.set(x,y-.015,z);ring.rotation.x=-PI/2;ring.renderOrder=20;
      moving.push(time=>{
        const k=(time*.82+i/3)%1;
        ring.scale.set((1.09+k*.9)*scale,(.29+k*1.05)*scale,1);
        ring.material.opacity=.48*sin(k*PI);
      });
    }
  }
  froth(-.224,1.867,1.24,.61);
  froth(.336,.045,2.894,1);
  const disc=texture(32,32,(u,t)=>[1,1,1,clamp(1-(u*2-1)**2-(t*2-1)**2)**2]);
  function spray(name,n,diameter,opacity,drift){
    const geo=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',coords);
    const mat=new T.PointsMaterial({color:0xedffff,size:diameter,transparent:true,
      opacity,depthWrite:false,map:disc});
    const mist=add(new T.Points(geo,mat),name);
    mist.renderOrder=23;
    geo.boundingSphere=new T.Sphere(v(.03,1.02,2),3.4);
    const drops=Array.from({length:n},(_,j)=>{
      const above=j%3===0,s=above?.65:1,h=between(.052,.39)*s;
      return {x:(above?-.24:.336)+between(-.78,.78)*s,y:above?1.85:.012,z:(above?1.23:2.89)+between(-.11,.2)*s,
        phase:rand(),freq:drift?between(.56,1.29):Math.sqrt(9.81/(8*h)),dx:between(-.46,.46)*s,
        dz:between(-.34,.62)*s,h};
    });
    moving.push((time,wind)=>{
      for(let j=0;j<n;j++){
        const d=drops[j],p=(time*d.freq+d.phase)%1;
        coords.setXYZ(j,d.x+p*(d.dx+wind*(drift?.63:.11)),d.y+d.h*4*p*(1-p),d.z+d.dz*p);
      }
      coords.needsUpdate=true;
    });
  }
  spray('水珠',198,.071,.87,false);
  spray('岚气',38,.58,.135,true);
  let previous=-1;
  return function update(time,season=1,wind=.23){
    if(previous!==season){
      previous=season;
      grass.mesh.material.color.set([0xc0ed94,0xffffff,0xffba78,0xa99d82][season]);
      weathering.forEach(change=>change(season===3));
      if(season===2)maple.mesh.material.color.setRGB(4.55,.395,.37);
      else maple.mesh.material.color.set(season===0?0xe0ffa8:0xffffff);
      moss.mesh.material.color.set([0xe9ffd8,0xffffff,0xf0cf8a,0xeff6fa][season]);
      bloom.mesh.visible=season!==3;
      bloom.mesh.material.color.set([0xffd4e5,0xffffdf,0xffad48,0xffffff][season]);
    }
    flow.offset.y=-(time*1.18)%1;
    cold.offset.y=-(time*.28)%1;
    for(const tick of moving)tick(time,wind);
  };
}
