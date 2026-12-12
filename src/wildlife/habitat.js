// One small scene per cove. Local X runs east, local Z south, Y uses the park datum.
function createField9(T,index,site){
  const {sin,cos,PI,max,min,hypot,atan2,exp}=Math,tau=2*PI,sea=-.65;
  const V=(...v)=>new T.Vector3(...v),clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
  const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
  const root=new T.Group();root.position.set(site.x,0,site.z);root.name=['鹿径','蝶圃','锦鳞潭','鹭汀'][index];an.add(root);
  const ground=(x,z)=>mt.land(site.x+x,site.z+z);
  let seed=191+index*947;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const updates=[];
  function tree(x,z,k,scale){
    const g=new T.Group();g.position.set(x,ground(x,z)-.09,z);g.rotation.y=k*.42;
    g.scale.setScalar(scale);root.add(g);const fn=plantPeach(T,g,k);
    updates.push((t,m,n)=>fn(t,m,n))
  }
  function shade(w,d){
    if(!createField9.smudge){
      const tile=document.createElement('canvas');tile.width=tile.height=96;
      const ctx=tile.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48);
      g.addColorStop(0,'#1e1c18de');g.addColorStop(.56,'#111c1656');g.addColorStop(1,'#09160900');
      ctx.fillStyle=g;ctx.fillRect(0,0,96,96);
      createField9.smudge=new T.MeshBasicMaterial({map:new T.CanvasTexture(tile),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
    }
    const s=new T.Mesh(new T.PlaneGeometry(w,d),createField9.smudge);
    s.rotation.x=-PI*.5;root.add(s);return s
  }
  function blooms(at){
    const flora=new T.Group();flora.position.set(0,sea,0);root.add(flora);
    const animate=makeLotus(T,flora,at.map(([x,z,r])=>({x,z,r})));updates.push((t,m,n,w)=>animate(t,m,.15+w*.35))
  }
  function circle(){
    const m=new T.MeshBasicMaterial({color:0xfffee5,transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide});
    const s=new T.Mesh(new T.RingGeometry(.985,1,70),m);s.rotation.x=-PI/2;s.renderOrder=5;root.add(s);
    return (x,z,r,opacity)=>{s.position.set(x,sea+.012,z);s.scale.setScalar(max(.03,r));m.opacity=opacity;s.visible=opacity>.005}
  }
  function deer(){
    tree(-3.74,-1.55,22,1.17);tree(4.52,-.49,834,1.23);tree(7.88,-.97,397,.92);
    const herd=[0,1,2].map((role,i)=>{
      const model=makeDeer9(T,role);root.add(model.root);
      return {...model,shadow:shade(i===2?.81:1.27,i===2?1.22:2.1)}
    });
    return (t,dt,u)=>{
      const focus=u&&u.elapsed>=0?u.elapsed:-1;
      for(let i=0;i<3;i++){
        const a=herd[i],r=a.root;
        const approach=ease((focus-.37-i*.22)/2.48),free=!u;
        let x=[-.34,2.07,-1.85][i],z=[-.47,-1.48,.43][i],dir=[-.81,-1.21,.77][i];
        const time=t*.77+i*2.8;
        let nibble=ease(.5+.84*sin(time*.81)),walk=0,look=0;
        if(free){
          const phase=.215*t+i*2.09,travel=sin(phase),turn=atan2(cos(phase)*1.24,-sin(phase)*.67);
          x+=1.19*travel;z+=.67*cos(phase);walk=.19;dir=turn;
          const d=hypot(site.x+x-we.x,site.z+z-we.z);
          if(d<5.2){dir=atan2(we.x-site.x-x,we.z-site.z-z);look=.88;nibble=0}
        }else if(focus>=0){
          x+=[.59,-.27,.57][i]*approach;z+=[1.57,.48,.47][i]*approach;
          const move=clamp((focus-.37-i*.22)/2.48);walk=4*move*(1-move)*[.78,.34,.42][i];
          dir=mix(dir,[.34,-.87,.98][i],ease(focus/.55));
          dir=mix(dir,[-.83,-.98,.88][i],ease((focus-2.14)/.98));
          nibble*=1-ease(focus/.35);look=ease(focus/.43)*(.83+.16*cos(time*1.41));
        }else if(i===0)nibble=.22+.19*sin(time*.65);
        const y=ground(x,z);r.position.set(x,y,z);r.rotation.y=dir+.04*sin(time*.43);
        a.shadow.position.set(x,y+.038,z);a.shadow.rotation.x=-PI/2+Math.atan2(ground(x,z+.3)-ground(x,z-.3),.6);a.shadow.rotation.z=r.rotation.y;
        a.update(t+i*1.61,walk,nibble,look)
      }
    }
  }
  function butterflies(){
    tree(-2.84,-2.27,904,1.24);tree(3.41,-1.9,903,.94);
    const flowers=[[-.52,.85,.02],[.013,.99,-.27],[.54,.82,.025]];
    flowerBed9(T,root,ground,flowers,rand);
    const swarm=[];
    for(let i=0;i<9;i++){
      const b=makeButterfly9(T,i%3);root.add(b.root);swarm.push(b);
      if(i<3)b.root.scale.setScalar(1.28)
    }
    return (t,dt,u,weather)=>{
      for(let i=0;i<swarm.length;i++){
        const {root:g,update}=swarm[i],k=i%3,[x,y,z]=flowers[k],s=i*2.31;
        const near=i<3,f=near?1:.63;
        const rx=near?x*1.23+.166*sin(t*1.32+s):1.79*sin(t*.81+s);
        const rz=near?z-.16+.23*cos(t*1.77+s):-.5-.81*cos(t*.85+s);
        const ry=(near?y+.25:1.29)-.14*weather*(near?.26:1)+.107*sin(t*2.25+s)+.04*cos(t*4.07+i);
        const p=near&&u?ease((u.t-u.land[k])/1.07):0;
        const rest=!u&&near?ease((sin(t*.62+s)+weather*.38-.22)*2):p;
        g.position.set(mix(rx,x,rest),mix(ry,y+.042,rest),mix(rz,z,rest));
        g.rotation.set((-.34+.19*sin(t*1.53+s))*f,-.24+sin(s+t*.78)*(1-rest)+.27*k,.18*sin(2.1*t+s)*(1-rest));
        update(t+i*.31,(1-rest*.94)*(1-.44*weather))
      }
    }
  }
  function fish(){
    blooms([[-2.75,-1.47,1.23],[2.64,-1.69,1.36],[3.25,.84,1.05],[-3.12,1.44,1.21]]);
    const gravel=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:0xf9fff5}),170);
    const p=new T.Object3D();for(let i=0;i<170;i++){
      const x=rand()*10-5,z=rand()*8-4,s=.066+.186*rand();
      p.position.set(x,ground(x,z)+.018,z);p.scale.set(1.22*s,s*.4,s);p.rotation.y=rand()*6;p.updateMatrix();gravel.setMatrixAt(i,p.matrix);
      gravel.setColorAt(i,new T.Color([0x4e7873,0x617865,0x35574c,0x839886][i%4]))
    }
    gravel.renderOrder=-5;root.add(gravel);
    const school=[],pulse=Array.from({length:4},circle),food=new T.InstancedMesh(new T.SphereGeometry(.024,6,4),new T.MeshBasicMaterial({color:0xf6cb65}),18);
    root.add(food);
    for(let i=0;i<10;i++){
      const f=makeKoi9(T,i%3);f.root.traverse(o=>{if(o.isMesh)o.renderOrder=-5});
      f.root.scale.setScalar(.88+rand()*.32);root.add(f.root);school.push(f)
    }
    function spot(v,i,a){
      const q=v*(.365+.037*(i%3))+i*2.399;
      const d=1.2+.73*sin(i*8+v*.26);
      const s=.61*v+i*tau/10+.088*sin(i+v*.51),lure=a?.elapsed??-1;
      const m=ease((lure-.078*(i%5))/1.8)*(1-ease((lure-7)/4));
      const radius=(i%2?.74:1.22)+.048*sin(v*1.68+i*3);
      return [mix(d*cos(q),radius*cos(s)+(a?.x||0),m),mix(.81*d*sin(q),.83*radius*sin(s)+(a?.z||0),m),m]
    }
    return (t,dt,u)=>{
      const age=u?.elapsed??-1;
      for(let i=0;i<school.length;i++){
        const a=school[i],r=a.root;
        const [x,z,f]=spot(t,i,u),[xx,zz]=spot(t+.06,i,u);
        r.position.set(x,sea-.195+.042*sin(t*2.4+i*5)+.025*f-.037*(i%3),z);
        const yaw=atan2(xx-x,zz-z);r.rotation.y+=atan2(sin(yaw-r.rotation.y),cos(yaw-r.rotation.y))*min(1,dt*7.4);
        r.rotation.z=.088*cos(t*2.48+i);
        a.update(t+i*.77,.43+.49*f);
      }
      const fx=u?.x||0,fz=u?.z||0;
      for(let i=0;i<4;i++){
        const k=age-.29*i;
        pulse[i](fx,fz,.1+max(0,k)*.61,k>=0?.63*clamp(1-k/3.15):0)
      }
      food.visible=age>=0&&age<5;
      if(food.visible){
        for(let i=0;i<18;i++){
          const s=.14+.19*sin(i*3.4)+.022*age;
          p.position.set(fx+s*sin(i*7),sea+.015+.57*max(0,1-age*(1.71+i*.075))**2,fz+s*cos(i*7));
          p.scale.setScalar(clamp((4.8-age)*.55));p.updateMatrix();food.setMatrixAt(i,p.matrix)
        }
        food.instanceMatrix.needsUpdate=true;
      }
    }
  }
  function birds(){
    const flock=[],waves=Array.from({length:3},circle);
    for(let i=0;i<3;i++){const b=makeEgret9(T,i%2);root.add(b.root);flock.push(b)}
    blooms([[-2.77,-1.56,1.15],[3.13,-1.7,1.46],[-4.02,-3.11,1.66]]);
    return (t,dt,u)=>{
      for(let i=0;i<3;i++){
        const b=flock[i],r=b.root;
        const age=u?(u.elapsed-i*.58):((t+25-i*1.26)%32)-19;
        const phase=clamp((age-.63)/9.8),fly=ease((age-.26)/.81)*(1-ease((age-9.83)/.92));
        const dx=sin(phase*tau),dz=cos(phase*tau);
        const x=[-.31,1.46,-1.53][i]+dx*(i?3.5:3.12),z=[0,-.68,-1.06][i]+(dz-1)*(1.86+.26*i);
        const y=sea-.078+fly*(.33+1.43*sin(phase*PI)+.042*sin(t*4.25+i));
        const w=clamp(.58+.54*cos(phase*4*PI));
        r.position.set(x,y,z);r.rotation.order='YXZ';
        r.rotation.y=mix(i===1?-1.1:1.13,atan2(dz*3.12,-dx*1.86),fly);
        r.rotation.z=.15*fly;r.rotation.x=-.12*fly*cos(phase*PI);
        const sip=ease((sin(t*1.59+i*3.3)-.41)*1.8)*(1-fly);
        b.update(t+i*1.52,fly,sip,w);
        const q=(t*.66+i*.31)%1;
        waves[i](x+.23,z,.035+.58*q,.51*(1-q)*(1-fly));
      }
    }
  }
  const update=[deer,butterflies,fish,birds][index]();
  return {root,run(t,dt,u){
    const weather=rainLevel.value,night=clamp(.52-sin((gn-6)*PI/12)*3.5);
    for(const cb of updates)cb(t,garden.season.value,night,weather);
    update(t,dt,u,weather)
  }}
}

function flowerBed9(T,root,ground,places,rand){
  // Curved spoon petals with a central fold. Merge the whole bed into one draw.
  const pos=[],color=[],idx=[],tau=Math.PI*2;
  const {cos,sin}=Math;
  const point=(x,y,z,c,k=1)=>{pos.push(x,y,z);color.push(c.r*k,c.g*k,c.b*k);return pos.length/3-1};
  const join=(a,b,c,d)=>idx.push(a,c,b,b,c,d);
  const dark=new T.Color(0x377135),leaf=new T.Color(0x8eac38),gold=new T.Color(0xffb527),lemon=new T.Color(0xffef85);
  function petal(x,y,z,a,size,width,bend,c,d,steps){
    const u=sin(a),v=cos(a),offset=pos.length/3;
    for(let j=0;j<=steps;j++){
      const r=j/steps,w=width*(.017+.983*Math.pow(sin(r*3.08),.59)),tint=c.clone().lerp(d,r**.7);
      for(let h=-1;h<2;h++){
        const p=r*size,tip=bend*r+.029*size*sin(tau*r)+Math.abs(h)*w*.24;
        const l=point(x+p*u+h*w*v,y+tip,z+p*v-h*w*u,tint,1-.17*Math.abs(h));
        if(j&&h>-1)join(l-4,l-3,l-1,l)
      }
    }
  }
  function flower(x,y,z,k,r,focus){
    const lo=ground(x,z)-.017;
    for(let j=0;j<6;j++){
      const a=j*tau/5,i=point(x+sin(a)*r*.044,lo,z+cos(a)*r*.044,dark);
      point(x+sin(a)*r*.029,y,z+cos(a)*r*.029,leaf);
      if(j)join(i-2,i-1,i,i+1)
    }
    for(let j=0;j<5;j++)petal(x,lo+(y-lo)*(.22+.124*j),z,rand()+2.41*j,r*1.62,r*.29,r*(.21+rand()*.58),dark,leaf,4);
    const inside=new T.Color([0xe13852,0xfb9f36,0x974387][k]),rim=new T.Color([0xffbcbd,0xfff6cf,0xfbb7fe][k]);
    const n=focus?11:7;
    for(let layer=0;layer<(focus?2:1);layer++)for(let j=0;j<n;j++){
      const a=tau*j/n+.28*layer+rand()*.09;
      petal(x,y-.016,z,a,(1-.32*layer)*r*(1.05-rand()*.09),r*.231,r*(.13+.22*layer+sin(a*3)*.13),inside,rim,focus?8:4);
    }
    const center=point(x,y+.025,z,lemon);
    for(let j=0;j<=19;j++){
      const a=j*tau/19,l=point(x+.219*r*sin(a),y-.004,z+.219*r*cos(a),gold);
      if(j)idx.push(center,l-1,l)
    }
    if(focus)for(let j=0;j<42;j++){
      const a=j*2.4,d=r*Math.sqrt(j/42)*.244,h=.027-.011*j/42;
      const l=point(x+d*sin(a),y+h,z+d*cos(a),lemon);
      point(x+d*sin(a-.14),y-.003,z+d*cos(a-.14),gold);point(x+d*sin(a+.14),y,z+d*cos(a+.14),gold);idx.push(l,l+1,l+2)
    }
  }
  places.forEach(([x,y,z],i)=>flower(x,y,z,i,.189,true));
  for(let i=0;i<83;i++){
    const x=(rand()-.5)*4.55,z=.34-rand()*2.8;
    if(Math.abs(x)<.83&&z>-.68)continue;
    flower(x,ground(x,z)+.31+.39*rand(),z,i%3,.045+rand()*.06,false)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const field=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,emissive:0x201208}));root.add(field)
}

function layoutFolio9(pics,spots){
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  const ratios=pics.map(p=>p.width/p.height),tall=[],wide=[],rect=[];
  ratios.forEach((r,i)=>(r<.94?tall:wide).push(i));
  const width=1310,gap=26,status=78;
  let base=176;
  function row(arr){
    const h=(width-gap*(arr.length-1))/arr.reduce((v,i)=>v+ratios[i],0);
    let x=65;
    for(const i of arr){
      const w=h*ratios[i];
      rect.push({i,x,y:base,w,h});x+=w+gap;
    }
    base+=h+status+gap*.5
  }
  if(tall.length===1){
    const i=tall[0],sum=wide.reduce((v,k)=>v+1/ratios[k],0),pad=status+gap*.5;
    const w=(width-gap-2*pad*ratios[i])/(1+sum*ratios[i]);
    rect.push({i,x:65,y:base,h:w*sum+2*pad,w:width-gap-w});
    for(const k of wide){
      const h=w/ratios[k];rect.push({i:k,x:65+width-w,y:base,w,h});base+=h+pad
    }
  }else if(tall.length===2||tall.length===3){
    row(tall);row(wide)
  }else{row([0,1]);row([2,3])}
  cv.width=1440;cv.height=Math.round(base+36);
  g.fillStyle='#14352e';g.fillRect(0,0,1440,cv.height);
  g.strokeStyle='#c7a56c';g.lineWidth=2;g.strokeRect(25,25,1390,cv.height-50);g.strokeRect(33,33,1374,cv.height-66);
  g.fillStyle='#f9e4af';g.font='64px KaiTi,STKaiti,serif';g.fillText('御 苑 生 灵',65,121);
  g.font='29px KaiTi,STKaiti,serif';g.textAlign='right';g.fillText('圆明游记　·　福海图鉴',1375,116);
  for(const {i,x,y,w,h}of rect){
    g.drawImage(pics[i],x,y,w,h);
    g.strokeRect(x-2,y-2,w+4,h+4);
    g.textAlign='left';g.font='34px KaiTi,STKaiti,serif';g.fillStyle='#ffeabe';g.fillText(spots[i].name,x,y+h+52);
    g.textAlign='right';g.font='26px KaiTi,STKaiti,serif';g.fillStyle='#e0c58b';g.fillText(spots[i].who+' · '+spots[i].stamp,x+w,y+h+52)
  }
  return cv.toDataURL('image/jpeg',.953)
}
