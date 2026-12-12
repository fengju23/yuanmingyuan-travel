// Window plum. Coordinates in metres, trunk at 0 and the longest limb stretching east.
function makePlum13(T,seed=19){
  const {PI,sin,cos,abs,min,max,floor}=Math,tau=PI*2;
  const root=new T.Group();root.name='听雪 · 四时老梅';
  let n=seed>>>0;
  const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296),ran=()=>2*rnd()-1;
  const V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
  const pigment=new Map();
  function color(i){
    if(!pigment.has(i))pigment.set(i,new T.Color(i));return pigment.get(i)
  }
  // Small tiled bark study. The crevices follow the grain around each twist.
  const plank=document.createElement('canvas');plank.width=256;plank.height=512;
  const bark=plank.getContext('2d');
  bark.fillStyle='#c69571';bark.fillRect(0,0,256,512);bark.lineCap='round';
  for(let j=0;j<460;j++){
    const x=rnd()*256,y=rnd()*512,w=1+5*rnd(),l=10+131*rnd();
    bark.strokeStyle=j%5?'#44263859':'#ffe9b773';bark.lineWidth=w;
    for(let wrap of [-512,0]){
      bark.beginPath();bark.moveTo(x,y+wrap);
      for(let k=1;k<=7;k++){
        const f=k/7;
        bark.lineTo(x+5*sin(j+f*4)+ran(),y+wrap+l*f)
      }
      bark.stroke()
    }
  }
  for(let i=0;i<124;i++){
    const x=246*rnd(),y=500*rnd(),r=3+rnd()*7;
    bark.fillStyle=i%3?'#a0a06e9a':'#bcb084a3';
    for(let j=0;j<5;j++){
      bark.beginPath();bark.ellipse(x+r*ran(),y+r*ran(),.4+r*rnd()*.54,.7+4*rnd(),ran(),0,tau);bark.fill()
    }
  }
  const woodMap=new T.CanvasTexture(plank);woodMap.colorSpace=T.SRGBColorSpace;
  woodMap.wrapS=woodMap.wrapT=T.RepeatWrapping;woodMap.anisotropy=2;
  // Eight hand-painted motifs on a transparent atlas. Petals have scalloped edges,
  // a raised inner cup, filaments and individual dots of pollen.
  const silk=document.createElement('canvas');silk.width=1024;silk.height=512;
  const g=silk.getContext('2d');g.lineCap=g.lineJoin='round';
  function oval(x,y,a,b,c){
    g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fillStyle=c;g.fill()
  }
  function line(c,w,x,y,a,b){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  for(let k=0;k<8;k++){
    g.save();g.translate(128+(k%4)*256,128+256*floor(k/4));
    if(k<4){
      const inner=['#f07577','#f45e75','#9e1635','#c4263e'][k],tip=['#fffef2','#ffe2e6','#fa3e4e','#ff7c7b'][k];
      for(let j=0;j<5;j++){
        g.save();g.rotate(j*tau/5+.03*ran());
        const grad=g.createLinearGradient(0,0,0,-110);grad.addColorStop(0,inner);grad.addColorStop(.85,tip);
        g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-97,-59,-32,-125,-2,-102);
        g.bezierCurveTo(46,-119,84,-42,0,5);g.fillStyle=grad;g.fill();
        g.lineWidth=2;g.strokeStyle=k<2?'#fff7efbd':'#ffbf9d96';g.stroke();
        for(let h=-3;h<4;h++)line('#ffffdc4d',2,0,-5,h*11,-73+6*abs(h));
        g.restore()
      }
      oval(0,0,24,24,inner);
      for(let j=0;j<25;j++){
        const a=2.399963*j,l=23+rnd()*28,x=l*cos(a),y=l*sin(a);
        line('#ffe7b9',2,0,0,x,y);oval(x,y,4.5,4.5,'#ed9d1a');oval(x-1,y-1,2.8,2.8,'#fff691')
      }
      oval(0,0,11,11,'#ffcc47');
    }else if(k===4||k===5){
      // The stem touches the bottom of the tile.
      const grad=g.createLinearGradient(-88,0,92,0);grad.addColorStop(0,'#878a7b');
      grad.addColorStop(.47,'#dadcc8');grad.addColorStop(.53,'#faf8eb');grad.addColorStop(1,'#afb69d');
      g.beginPath();g.moveTo(0,104);
      for(const sign of [-1,1]){
        for(let j=1;j<=28;j++){
          let t=sign<0?j/28:1-j/28;
          const a=t*PI,dx=(k===4?82:72)*sin(a)**.8*(1.18-.35*t);
          g.lineTo((dx+(j%2?-.7:2.5))*sign+sin(a)*9,104-222*t)
        }
      }
      g.closePath();g.fillStyle=grad;g.fill();line('#c5b086',5,0,126,0,99);
      g.beginPath();g.moveTo(0,104);g.quadraticCurveTo(20,-12,0,-112);
      g.strokeStyle='#fff2c9bc';g.lineWidth=3;g.stroke();
      for(let j=0;j<6;j++)for(let h of [-1,1]){
        const a=(.13+j*.12)*PI;line('#fff7c692',2,sin(a)*8,109-222*a/PI,h*61*sin(a),67-222*a/PI)
      }
    }else{
      const grad=g.createRadialGradient(-31,-33,6,0,0,98);grad.addColorStop(0,k===6?'#fff8ee':'#ffabad');
      grad.addColorStop(.63,k===6?'#ffafaf':'#f5384d');grad.addColorStop(1,'#9e1c31');
      oval(0,0,85,95,grad);oval(-22,-31,14,9,'#fff6d88a');
      for(let s of [-1,0,1])oval(s*43,71-13*abs(s),24,24,'#724332')
    }
    g.restore()
  }
  const map=new T.CanvasTexture(silk);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
  const batch=()=>({p:[],i:[],c:[],uv:[],w:[]}),limbs=batch(),frost=batch(),fruit=batch(),foliage=Array.from({length:4},batch);
  function dot(b,p,col,v=1,u=0,y=0,w=0){
    const i=b.p.length/3,c=color(col);
    b.p.push(p.x,p.y,p.z);b.c.push(c.r*v,c.g*v,c.b*v);b.uv.push(u,y);b.w.push(w);return i
  }
  const square=(batch,a,b,c,d)=>batch.i.push(a,b,c,a,c,d);
  function oval3(b,center,rx,ry,rz,col,sides=7,rows=4){
    const base=b.p.length/3;
    for(let j=0;j<=rows;j++){
      let ay=j*PI/rows;
      for(let k=0;k<sides;k++){
        const a=k*tau/sides;
        const p=center.clone().add(V(rx*cos(a)*sin(ay),ry*cos(ay),rz*sin(a)*sin(ay)));
        let i=dot(b,p,col,.8+.34*cos(ay)+.09*sin(a),k/sides,j/rows);
        if(j){
          let z=base+j*sides+(k+1)%sides;
          if(j!==1)b.i.push(i-sides,z-sides,i);
          if(j<rows)b.i.push(i,z-sides,z)
        }
      }
    }
  }
  // Parallel-transport the cross sections down each successive branch. Upper
  // arcs alone carry a second winter surface, tapering away on vertical shoots.
  function twig(path,r0,r1,sides=6,snow=true){
    const length=path.length-1;
    let x=V(1,0,0),run=rnd(),fbase=-1,last=null;
    const angle=tau*rnd();
    for(let j=0;j<=length;j++){
      const p=path[j],ax=path[min(j+1,length)].clone().sub(path[max(0,j-1)]).normalize();
      const t=j/length,R=(r1+(r0-r1)*(1-t)**1.06)*(1+.056*sin(j*3.1+angle));
      if(abs(ax.dot(x))>.982)x=V(0,0,1);
      let z=ax.clone().cross(x).normalize();x=z.clone().cross(ax).normalize();
      if(j)run+=p.distanceTo(path[j-1])/(r0>.07?.83:.35);
      for(let k=0;k<=sides;k++){
        const a=tau*k/sides+.67*t+angle;
        const vec=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a));
        const q=p.clone().addScaledVector(vec,R*(1+.09*sin(a*4+t*6)+.036*cos(a*7+t*12)));
        const light=(.86+.23*vec.y+.069*vec.z+.13*sin(a*4+t))*(r0>.08?1:1.17);
        const id=dot(limbs,q,r0>.066?0x9d7b70:0xbb8c73,light,k/sides*(r0>.16?3:1),run);
        if(j&&k)square(limbs,id-sides-2,id-sides-1,id,id-1)
      }
      if(!snow||R<.008)continue;
      const cross=ax.clone().cross(up),flat=cross.length();
      if(flat<.32||R>.143&&flat<.82){fbase=-1;continue}
      cross.normalize();if(last&&cross.dot(last)<0)cross.multiplyScalar(-1);last=cross;
      const here=frost.p.length/3;
      const width=R*.965,depth=min(.061,R*.63+.009)*flat**.9*(1+.25*sin(t*14+angle));
      const top=up.clone().addScaledVector(ax,-ax.y).normalize();
      for(let k=0;k<=4;k++){
        const a=k*PI/4-PI*.5;
        const q=p.clone().addScaledVector(top,R*(.31+.77*cos(a))).addScaledVector(cross,width*sin(a));
        q.y+=depth*(.26+.76*cos(a));
        const id=dot(frost,q,0xe9f2ff,.73+.33*cos(a));
        if(k&&fbase>=0)square(frost,fbase+k-1,fbase+k,id,id-1)
      }
      fbase=here
    }
  }
  function stem(points,r0,r1,levels=10,sides=7){
    const p=new T.CatmullRomCurve3(points.map(q=>V(...q))).getPoints(levels);
    twig(p,r0,r1,sides);return p
  }
  for(let j=0;j<8;j++){
    let a=tau*j/8,d=.52+rnd()*.27;
    stem([[.08,.39,.03],[.28*cos(a)+.04,.134,.28*sin(a)],[d*cos(a),-.045,d*sin(a)]],.144,.021,5,7)
  }
  stem([[0,-.24,0],[.08,.3,.024],[-.08,.72,.08],[-.26,1.09,.02],[-.21,1.39,.01],[.02,1.6,.08],[.33,1.74,.05],[.48,2.02,.01],[.29,2.43,.05],[.33,2.72,.08],[.56,2.94,.11]],.261,.078,28,12);
  const limbsData=[
    [.153,12,[.22,1.71,.04],[.62,1.9,.13],[1.05,1.84,.07],[1.59,2.12,.04],[1.96,2.08,.04],[2.41,2.29,-.04],[2.83,2.43,.08],[3.19,2.7,.06]],
    [.094,7,[1.45,2.03,.065],[1.66,2.39,.16],[1.87,2.67,.25],[2.23,2.74,.33],[2.62,3.04,.43]],
    [.072,6,[2.04,2.13,.02],[2.25,1.99,.32],[2.61,1.92,.47],[2.91,1.85,.5],[3.25,1.97,.54]],
    [.089,6,[.75,1.87,.09],[1.06,2.18,-.23],[1.06,2.46,-.55],[1.32,2.76,-.78],[1.84,3,-.88]],
    [.111,8,[-.22,1.26,.035],[-.52,1.48,.11],[-.8,1.87,.11],[-1.26,2.04,.13],[-1.55,2.43,.06]],
    [.097,6,[-.03,1.6,.12],[.15,1.72,.4],[.43,1.78,.64],[.72,1.6,.84],[1.14,1.66,1.04]],
    [.117,8,[.41,2.18,.03],[.07,2.52,.06],[-.25,2.62,.15],[-.56,3.04,.08],[-1.05,3.23,.11],[-1.22,3.52,.12]],
    [.09,6,[.5,2.87,.08],[.31,3.24,.12],[.4,3.56,.22],[.22,3.88,.22],[.34,4.17,.17]],
    [.081,7,[.47,2.86,.12],[.83,3.23,.03],[1.22,3.4,.06],[1.47,3.69,.11],[1.71,3.91,.01]],
    [.086,6,[.35,2.42,.07],[.35,2.71,.29],[.17,2.97,.59],[-.23,3.09,.86],[-.48,3.28,1.02]],
    [.125,7,[-.2,1.4,-.02],[-.13,1.79,-.4],[-.46,2.12,-.61],[-.74,2.39,-.92],[-.72,2.73,-1.01]],
    [.074,5,[1.75,2.09,.01],[1.99,2.36,-.38],[2.45,2.48,-.73],[2.74,2.5,-.83]]
  ];
  // Buds stand along the branches in clusters separated by quiet intervals.
  function floret(p,a,R,k,b){
    const tilt=.2+.8*rnd(),pitch=.17+.58*ran();
    const face=V(cos(a)*tilt,pitch,.4+sin(a)*tilt).normalize();
    const rx=up.clone().cross(face).normalize(),ry=face.clone().cross(rx);
    const cx=(k%4+.5)/4,cy=1-(floor(k/4)+.5)/2,t=tau*rnd();
    const q=p.clone().addScaledVector(face,.014);
    const center=dot(b,q,0xffffff,.95,cx,cy,.18),bud=k>5;
    const N=bud?4:6;
    for(let j=0;j<N;j++){
      let h=j*tau/N,X=cos(h),Y=sin(h);
      let f=q.clone().addScaledVector(rx,cos(h+t)*R).addScaledVector(ry,sin(h+t)*R).addScaledVector(face,R*.28);
      let i=dot(b,f,0xffffff,1.08+.1*cos(t+h),cx+X*.123,cy+Y*.246,.43);
      b.i.push(center,i,j===N-1?center+1:i+1)
    }
  }
  function leaf(b,p,a,q,s,cc){
    const dir=V(cos(a),q,sin(a)).normalize(),side=up.clone().cross(dir).normalize();
    side.multiplyScalar(.54+.31*rnd());side.y=(.2+.63*rnd())*(q>0?-1:1);side.normalize();
    const cx=rnd()>.5?.125:.375;
    const t0=dot(b,p,cc,.72,cx,.003,0);
    const top=p.clone().addScaledVector(dir,s);top.y-=s*.16;
    const center=p.clone().addScaledVector(dir,s*.47);
    const m=dot(b,center,cc,1.04,cx,.249,.51);
    const a0=dot(b,center.clone().addScaledVector(side,s*.47).addScaledVector(up,-s*.076),cc,.87,cx-.12,.25,.58);
    const a1=dot(b,center.clone().addScaledVector(side,-s*.47).addScaledVector(up,-s*.076),cc,1.06,cx+.12,.25,.58);
    const v=dot(b,top,cc,1.16,cx,.495,1);
    b.i.push(t0,m,a0,t0,a1,m,m,v,a0,m,a1,v)
  }
  const greens=[0x538c43,0x85b857,0x508951,0x92c466,0x427f47,0x649b48];
  const golds=[0xd17b2b,0xf8bd45,0xe75e25,0xeaa929,0xce5919,0xffb32e];
  let fruitCount=0;
  function spray(path,short){
    const m=path.length-1;
    const hasFlowers=rnd()>.12,chance=.72*rnd()+.11,volume=.86+.26*rnd();
    const k=short?6:8;
    for(let j=0;j<k;j++){
      const h=(.1+.88*(j+rnd()*.31)/k)*m,i=floor(h);
      const q=path[i].clone().lerp(path[i+1],h-i);
      const a=2.39996*j+ran()*.55;
      const tip=q.clone().add(V(cos(a)*.023,.015*ran(),sin(a)*.023));
      const size=(.046+rnd()*.04)*volume;
      if(hasFlowers&&rnd()<chance+.22){
        floret(tip,a,size,rnd()>.64?1:0,foliage[0]);
        if(rnd()<.22)floret(q,a+2.3,.042,6,foliage[0]);
        if(rnd()<.72)floret(tip,a,size*(.63+.32*rnd()),rnd()<.23?7:rnd()<.76?2:3,foliage[3])
      }else{
        if(rnd()<.39)floret(tip,a,.031+size*.14,7,foliage[3]);
        if(rnd()<.56)floret(tip,a,.037+size*.17,6,foliage[0])
      }
      let col=greens[floor(rnd()*greens.length)];
      leaf(foliage[1],q,a,ran()*.79,.176+.099*rnd(),col);
      if(rnd()<.36)leaf(foliage[1],q,a+2.8,ran()*.54,.179+.088*rnd(),greens[floor(rnd()*greens.length)]);
      if(rnd()<.54)leaf(foliage[2],q,a,ran()*.62-.15,.131+.109*rnd(),golds[floor(rnd()*golds.length)]);
      if(rnd()<.145)leaf(foliage[0],q,a+2.57,.52*rnd(),.083+.051*rnd(),0xb1c976);
      if(!short&&j===3&&rnd()<.67&&fruitCount<54){
        const radius=.039+.019*rnd();
        oval3(fruit,q.clone().add(V(0,-radius*.82,0)),radius,radius*1.078,radius,rnd()<.5?0xc5cc4e:0x9ab73b);fruitCount++
      }
    }
  }
  function branch(p,dir,bend){
    const next=p.clone().add(dir);
    next.x=min(3.48,max(-1.76,next.x));next.y=min(4.58,next.y);
    next.z=min(1.33,max(-1.33,next.z));
    if(next.distanceToSquared(p)<.011)return null;
    const path=[p];
    for(let j=1;j<4;j++){
      let f=j*.25;
      const q=p.clone().lerp(next,f).addScaledVector(bend,sin(f*PI));
      q.x+=ran()*.028;q.y+=ran()*.022;q.z+=ran()*.024;path.push(q)
    }
    path.push(next);return path
  }
  for(const [r,qty,...points] of limbsData){
    const p=stem(points,r,.011,points.length*2,7);
    let a=rnd()*tau;
    for(let j=0;j<qty;j++){
      const start=p[1+floor((p.length-2)*(j+rnd()*.37)/qty)];
      const s=(.33+rnd()*.48)*(j===qty-1?.76:1);
      a+=2.39996+.34*ran();
      const dir=V(cos(a)*s,(.39+rnd()*.67)*s,sin(a)*s*.73);
      if(j%5===1)dir.y*= -.59;
      const path=branch(start,dir,V(.08*ran(),-.066+ran()*.041,ran()*.055));
      if(!path)continue;
      twig(path,.023,.0045,5);spray(path,false);
      for(let j2=0;j2<3;j2++){
        const ori=path[1+j2],angle=a+1.23*(j2===1?-1:1)+ran()*.45;
        const l=.215+.273*rnd(),heading=V(l*cos(angle),l*(.42+rnd()*.75),l*sin(angle)*.7);
        if(j2===1&&rnd()<.45)heading.y*= -.74;
        const end=branch(ori,heading,V(.033*ran(),-.032,.051*ran()));if(!end)continue;
        twig(end,.009,.0026,3,false);spray(end,true)
      }
    }
  }
  const breeze={value:0},opts={vertexColors:true,side:T.DoubleSide};
  const branches=new T.MeshLambertMaterial({...opts,map:woodMap,emissive:0x160f14});
  const petals=new T.MeshBasicMaterial({...opts,map,alphaTest:.32});
  petals.onBeforeCompile=s=>{
    s.uniforms.plumTime=breeze;
    s.vertexShader='uniform float plumTime; attribute float tip13;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float phi=plumTime*1.44+position.x*1.77+position.z;
      transformed.x+=.017*tip13*sin(phi);
      transformed.y+=.011*tip13*cos(phi*1.43);
    `)
  };
  function mesh(b,mat,title){
    const geo=new T.BufferGeometry();
    const put=(name,v,size)=>geo.setAttribute(name,new T.Float32BufferAttribute(v,size));
    put('position',b.p,3);put('color',b.c,3);
    if(mat.map)put('uv',b.uv,2);
    if(mat===petals)put('tip13',b.w,1);
    geo.setIndex(b.i);if(mat===branches)geo.computeVertexNormals();
    geo.computeBoundingSphere();
    const o=new T.Mesh(geo,mat);o.name=title;root.add(o);return o
  }
  mesh(limbs,branches,'苍干');
  const tops=foliage.map((b,i)=>mesh(b,petals,['春白','夏荫','秋金','冬红'][i]));
  const cap=mesh(frost,new T.MeshBasicMaterial(opts),'积雪');
  const plums=mesh(fruit,new T.MeshBasicMaterial(opts),'青梅');
  let last=-1;
  function frame(time,season){
    breeze.value=time;
    if(season===last)return;
    last=season;tops.forEach((b,i)=>b.visible=season===i);
    cap.visible=season===3;plums.visible=season===1
  }
  frame(0,0);
  return {root,frame}
}
