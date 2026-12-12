// 望月阁 · 三座转台。每座的原点位于地面，局部 +Z 为正面。
function makeRelics12(T){
  const {sin,cos,PI}=Math,tau=PI*2,sides=[-1,1],Y=1.56;
  const brass=0xbd732e,gold=0xefac45,shine=0xffdf8a,dark=0x421c1b,wood=0x813220,red=0xbb5730;
  const colors=[0xffc24b,0x69f3c9,0x78c4ff],inlay=[0x18324b,0x195952,0x193968];
  const roots=[],rotors=[],gems=[],lights=[],spirit=[];
  const timber=new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x473421,emissive:0x321714,side:T.DoubleSide});
  const flare=document.createElement('canvas');flare.width=flare.height=96;
  const ctx=flare.getContext('2d'),glow=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [at,a] of [[0,.8],[.28,.44],[.63,.13],[1,0]])glow.addColorStop(at,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=glow;ctx.fillRect(0,0,96,96);
  const halo=new T.CanvasTexture(flare);
  const vector=(...v)=>new T.Vector3(...v),dot=vector(),normal=vector(),up=vector(0,1,0);
  const pivot=new T.Object3D(),axes=new T.Matrix3(),sq=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,7),pin=new T.SphereGeometry(1,7,4);
  // Merge small ornaments into batches for the fixed base, the rotor and its illuminated inlays.
  function batch(){return {p:[],n:[],c:[],i:[]}}
  function mesh(parent,b,material){
    const g=new T.BufferGeometry();
    for(const [name,arr] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    g.setIndex(b.i);const m=new T.Mesh(g,material);parent.add(m);return m;
  }
  let dst;
  function part(geo,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const {p,n,i}=dst,offset=p.length/3,hue=new T.Color(c),{position,normal:norm}=geo.attributes;
    pivot.position.set(x,y,z);pivot.scale.set(w,h,d);
    if(rx?.isQuaternion)pivot.quaternion.copy(rx);else pivot.rotation.set(rx,ry,rz,'YXZ');
    pivot.updateMatrix();axes.getNormalMatrix(pivot.matrix);
    for(let j=0;j<position.count;j++){
      dot.fromBufferAttribute(position,j).applyMatrix4(pivot.matrix);
      normal.fromBufferAttribute(norm,j).applyNormalMatrix(axes);
      p.push(dot.x,dot.y,dot.z);n.push(normal.x,normal.y,normal.z);dst.c.push(hue.r,hue.g,hue.b)
    }
    for(const j of geo.index.array)i.push(offset+j)
  }
  const box=(...v)=>part(sq,...v),oval=(c,x,y,z,w,h=w,d=w,...v)=>part(w<.05?pin:ball,c,x,y,z,w,h,d,...v);
  const rail=new T.CylinderGeometry(1,1,1,7,1,true);
  function rod(c,a,b,r){
    const u=vector(...a),v=vector(...b),d=v.clone().sub(u);
    part(rail,c,...u.lerp(v,.5).toArray(),r,d.length(),r,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
  }
  function ring(c,x,y,z,r,t,rx=PI/2,ry=0,rz=0,N=40){
    part(new T.TorusGeometry(r,t,6,N),c,x,y,z,1,1,1,rx,ry,rz)
  }
  function spin(c,points){
    part(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),40),c,0,0,0)
  }
  function stand(j){
    const bg=inlay[j],edge=[0x9e4428,0x884027,0xb55937][j],w=[1.01,.94,1.04][j],leg=w-.154;
    for(const s of sides){
      for(const t of sides){
        const x=s*leg,z=t*.394;
        box(dark,x,.038,z,.162,.076,.15);box(brass,x,.085,z,.144,.018,.133);
        box(wood,x,.147,z,.117,.11,.115);
        box(edge,x,.369,z,.103,.43,.106);box(gold,x,.354,z+t*.054,.021,.298,.005);
        for(const h of [.195,.534])box(brass,x,h,z,.125,.026,.124);
        box(wood,x,.602,z,.137,.139,.135);
        for(const d of [0,.062,.124]){
          box(wood,x-s*(.076+d),.512+d*.45,z,.092,.082-d*.23,.083);
          box(edge,x-s*(.076+d),.495+d*.45,z+t*.044,.074,.019,.008)
        }
      }
      box(dark,leg*s,.14,0,.08,.078,.79);
      box(edge,leg*s,.49,0,.065,.045,.79);
      box(wood,leg*s,.627,0,.074,.197,.79);
      box(gold,leg*s+.04*s,.688,0,.011,.018,.78);
      box(wood,0,.612,s*.394,w*2-.28,.132,.077);
      box(dark,0,.509,s*.394,w*2-.28,.042,.063);
      box(gold,0,.565,s*.439,w*2-.31,.01,.012);
      for(let i=-3;i<=3;i++){
        const x=(w-.22)*i/3.6;
        box(brass,x,.612,s*.435,.078,.078,.015,0,0,PI/4);
        box(bg,x,.612,s*.444,.052,.052,.012,0,0,PI/4);
        if(i<3)box(red,x+(w-.22)/7.2,.612,s*.435,.094,.033,.015)
      }
      // Carved scroll ends and a stone inlay on the rail.
      box(dark,w*s,.756,0,.078,.096,1.08);
      box(edge,(w+.028)*s,.798,0,.076,.05,1.094);
      box(shine,(w+.029)*s,.821,0,.023,.009,1.031);
      for(const t of sides)box(brass,(w+.023)*s,.793,t*.488,.092,.076,.041);
      box(brass,0,.746,s*.54,w*2,.013,.008);
    }
    for(const [h,dy,e,z,c] of [[.693,.06,-.145,1,wood],[.724,.024,-.088,1.026,gold],[.755,.05,.001,1.08,edge],[.781,.006,-.074,1.02,shine],[.787,.009,-.1,.99,bg]])box(c,0,h,0,2*w+e,dy,z);
    // Tiered lacquer socle with a fixed pointer under the moving stone.
    spin(dark,[[0,.789],[.456,.789],[.485,.811],[.485,.84],[.442,.873],[.412,.88],[.415,.95],[.465,.973],[.465,1.014],[0,1.014]]);
    spin(bg,[[.417,.879],[.417,.946]]);
    for(const [h,r] of [[.827,.486],[.88,.416],[.948,.416],[1,.466]])ring(gold,0,h,0,r,.01);
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      box(i%3?brass:shine,.422*sin(a),.913,.422*cos(a),.037,.037,.014,0,a,PI/4)
    }
    box(shine,0,.94,.477,.103,.103,.025,0,0,PI/4);
    box(dark,0,.94,.495,.06,.06,.015,0,0,PI/4)
  }
  function rotorBase(j){
    spin(inlay[j],[[0,1.014],[.452,1.014],[.465,1.03],[.465,1.128],[.421,1.147],[0,1.147]]);
    for(const h of [1.029,1.127])ring(gold,0,h,0,.463,.012);
    for(let k=1;k<48;k++){
      const a=k*tau/48;box(k%4?brass:shine,.466*sin(a),1.078,.466*cos(a),k%4?.01:.023,k%4?.033:.076,.008,0,a)
    }
    box(gold,0,1.085,.474,.119,.119,.021,0,0,PI/4)
  }
  function sphere(main,spark){
    // Nested brass meridian, horizon and oblique ecliptic girdles.
    spin(brass,[[.295,1.15],[.272,1.189],[.225,1.204],[.14,1.233],[.12,1.302]]);
    for(const s of sides){
      rod(brass,[.432*s,1.579,0],[.274*s,1.159,0],.026);
      rod(shine,[.432*s,1.579,0],[.36*s,1.146,0],.012);
      oval(gold,.422*s,1.578,0,.052,.046,.047);
    }
    ring(gold,0,Y,0,.462,.025,0,0,0,64);ring(shine,0,Y,0,.426,.009,0,0,0,64);
    ring(gold,0,Y,0,.383,.015,0,PI/2,0,56);
    ring(brass,0,Y,0,.471,.022);ring(shine,0,Y+.025,0,.47,.008);
    ring(gold,0,Y,0,.406,.016,1.03,.5,0,56);
    rod(gold,[-.165,1.17,0],[.189,2.005,0],.014);
    for(let i=0;i<64;i++){
      const a=tau*i/64;
      box(i%4?gold:shine,.445*sin(a),Y+.445*cos(a),.02,.009,i%4?.022:.048,.018,0,0,-a);
    }
    part(new T.SphereGeometry(.253,32,20),0x133358,0,Y,0);
    for(const s of sides)ring(0x68adb8,0,Y+s*.12,0,.224,.004);
    ring(brass,0,Y,0,.254,.005,0,.41);
    const stars=[[-.181,.102],[-.105,.092],[-.052,.027],[.025,.015],[.123,.047],[.147,-.045],[.069,-.09]];
    const points=stars.map(([x,y])=>[x,Y+y,Math.sqrt(.269**2-x*x-y*y)]);
    for(let i=0;i<points.length;i++){
      rod(shine,points[i],points[(i+1)%points.length||3],.005)
    }
    dst=spark;
    for(const p of points)oval(0xffeb9b,...p,.021);
    for(let i=0;i<46;i++){
      const y=.49*(i/45-.5),r=Math.sqrt(.253**2-y*y);
      oval(0xadeaff,r*cos(i*2.4),Y+y,r*sin(i*2.4),i%6?.007:.013)
    }
    for(const [x,y,z,r] of [[0,2.077,0,.09],[.316,1.238,.1,.061],[-.316,1.88,.079,.049]]){
      for(let k=0;k<4;k++){
        const a=k*PI/2,dx=r*.5*sin(a),dy=r*.5*cos(a);
        part(new T.ConeGeometry(.31*r,1.05*r,5),0xffda72,x+dx,y+dy,z,1,1,1,0,0,-a)
      }
    }
    dst=main
  }
  function lotus(main,spark){
    const leaf=new T.PlaneGeometry(1,1,6,10),pos=leaf.attributes.position;
    for(let i=0;i<pos.count;i++){
      const v=pos.getY(i)+.5,u=pos.getX(i)*2;
      pos.setXYZ(i,.184*u*(.012+Math.sin(v*PI)**.64),.38*v*v+.081*u*u*sin(v*PI),.059+.513*v-.08*v*v)
    }
    leaf.computeVertexNormals();
    spin(0x2a9077,[[.32,1.15],[.33,1.183],[.197,1.231],[.129,1.265],[.116,1.32],[.17,1.374],[.318,1.402]]);
    for(const [r,h] of [[.325,1.18],[.135,1.26],[.129,1.296],[.283,1.39]])ring(gold,0,h,0,r,.015);
    for(let k=0;k<3;k++){
      const count=[11,9,7][k],t=[.994,.88,.765][k];
      for(let i=0;i<count;i++){
        const a=(i+.416*k)*tau/count;
        part(leaf,[0x36a18e,0x70d2ac,0xacffdc][k],0,1.342+k*.052,0,t,t,t,.298-.37*k,a);
        const r=[.583,.405,.221][k],h=[1.56,1.761,1.878][k];
        oval(shine,r*sin(a),h,r*cos(a),.015)
      }
    }
    dst=spark;
    spin(0xffdc84,[[0,1.492],[.092,1.51],[.136,1.588],[.149,1.702],[.108,1.808],[.063,1.893],[.026,1.958],[0,2.081]]);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      oval(0xfff9bc,.142*sin(a),1.675,.142*cos(a),.011,.068,.011)
    }
    dst=main;
    // An off-centre bud makes the direction of rotation legible.
    rod(0x599773,[.137,1.239,-.09],[.398,1.689,-.19],.016);
    oval(0x50be8d,.4,1.687,-.19,.069,.086,.069);
    oval(0xffaba8,.405,1.758,-.19,.06,.096,.06,0,0,-.2)
  }
  function scroll(rotor){
    const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=512;
    const g=canvas.getContext('2d'),navy='#133d7f',blue='#235a9f';
    const fill=g.createLinearGradient(0,0,0,512);
    for(const [f,c] of [[0,'#8abcc7'],[.23,'#e4f6ea'],[.48,'#f7fff3'],[.81,'#d7f4ee'],[1,'#a2c7ca']])fill.addColorStop(f,c);
    g.fillStyle=fill;g.fillRect(0,0,1536,512);
    g.lineCap='round';
    for(let j=0;j<3;j++){
      const offset=j*768;
      g.save();g.translate(offset,0);
      g.fillStyle='#63a1bf';g.beginPath();g.arc(75,201,35,0,tau);g.fill();
      for(let l=0;l<3;l++){
        const line=x=>245+l*36-(1.11-l*.18)*(33*cos(x*PI/96+l)+22*sin(x*PI/48+l*.92)+10*cos(x*PI/16)+4*sin(x*PI/4)+39*cos(x*PI/192-1.5*l+1));
        const tint=['#8cbcd2','#4f8dc0',blue][l],h=303+l*28;
        g.beginPath();g.moveTo(-1,h);
        for(let i=-1;i<770;i+=2)g.lineTo(i,line(i));
        g.lineTo(770,h);g.closePath();g.strokeStyle=tint;g.lineWidth=2.5;g.stroke();
        const mist=g.createLinearGradient(0,h-80,0,h);mist.addColorStop(0,tint);mist.addColorStop(1,'#e7faf4');
        g.fillStyle=mist;g.fill();
        for(let i=0;i<765;i+=5){
          const y=line(i)+3,z=Math.min(h,y+6+17*(1+sin(i)));
          g.beginPath();g.moveTo(i,y);g.lineTo(i-7,z);g.lineWidth=1.25;g.stroke()
        }
      }
      for(let i=0;i<38;i++){
        const x=(i*89)%754;
        g.fillStyle=blue;g.fillRect(x,363+(i*11)%31,8+i%17,1+i%3)
      }
      for(const x of [192,284,410,603]){
        g.save();g.translate(x,348);g.fillStyle=navy;g.fillRect(-3,-117,6,118);
        for(let n=0;n<9;n++){
          g.beginPath();g.ellipse((n%2?1:-1)*n*3,n*10-121,12+n*2,7,.11*n,0,tau);g.fill()
        }
        g.restore()
      }
      // Small roof on the far shore, rising above the blue ridges.
      g.fillStyle=navy;
      for(let i=0;i<3;i++){
        const y=272+i*28,w=24+i*5;
        g.fillRect(-w*.53,y,w*1.06,30);
        g.beginPath();g.moveTo(-w,y-14);g.quadraticCurveTo(-w*.6,y-2,0,y-30);g.quadraticCurveTo(w*.6,y-2,w,y-14);
        g.lineTo(w*.8,y);g.lineTo(-w*.8,y);g.fill();
        g.fillStyle='#dbeff2';for(let k=-1;k<2;k++)g.fillRect(k*8-2,y+4,4,9);g.fillStyle=navy
      }
      g.restore()
    }
    for(const [h,a] of [[20,12],[50,4],[117,5],[126,2],[398,5],[412,7],[482,9]]){
      g.fillStyle=navy;g.fillRect(0,h,1536,a)
    }
    for(let i=0;i<32;i++){
      const x=i*48;
      g.strokeStyle=blue;g.lineWidth=4;
      g.strokeRect(x+3,428,40,43);g.strokeRect(x+11,437,24,24);
      g.beginPath();g.moveTo(x,67);g.bezierCurveTo(x+6,115,x+42,115,x+48,67);g.stroke()
    }
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const porcelain=new T.MeshPhongMaterial({map,emissiveMap:map,emissive:0x777c87,specular:0x98b3c5,shininess:63,side:T.DoubleSide});
    const pts=[[.213,1.165],[.209,1.209],[.253,1.247],[.302,1.3],[.341,1.38],[.365,1.454],[.37,1.532],[.35,1.628],[.317,1.682],[.267,1.727],[.175,1.779],[.155,1.822],[.138,1.87],[.145,1.956],[.17,2.014],[.196,2.039],[.199,2.079],[.179,2.079],[.168,2.039],[.121,1.932],[.09,1.799]];
    const lathe=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),64),{uv}=lathe.attributes;
    for(let i=0;i<uv.count;i++)uv.setY(i,(pts[i%pts.length][1]-1.16)/.94);
    rotor.add(new T.Mesh(lathe,porcelain));
    for(const [h,r] of [[1.162,.22],[1.212,.215],[1.764,.211],[1.792,.177],[1.889,.14],[2.03,.193],[2.077,.198]])ring(gold,0,h,0,r,.011);
    for(const s of sides){
      ring(brass,.229*s,1.858,0,.09,.018,0,0,0,22);
      oval(shine,.244*s,1.764,0,.032);
      oval(gold,.151*s,1.897,0,.035)
    }
    return porcelain
  }
  let glaze;
  for(let j=0;j<3;j++){
    const root=new T.Group(),rotor=new T.Group(),base=batch(),main=batch(),spark=batch();
    root.name=['金铜浑仪','青玉莲花灯','青花山水转心瓶'][j];root.add(rotor);roots.push(root);rotors.push(rotor);
    dst=base;stand(j);mesh(root,base,timber);
    dst=main;rotorBase(j);
    if(!j)sphere(main,spark);else if(j===1)lotus(main,spark);else glaze=scroll(rotor);
    const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:43,specular:0x887450,emissive:0x241b10});
    mesh(rotor,main,metal);spirit.push(metal);
    dst=spark;
    if(j===2)for(const s of sides)oval(0x7adbfc,.229*s,1.858,0,.035,.064,.035);
    box(colors[j],0,1.085,.493,.083,.083,.022,0,0,PI/4);
    const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});mesh(rotor,spark,lit);gems.push(lit);
    const lamp=new T.Sprite(new T.SpriteMaterial({map:halo,color:colors[j],transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    lamp.position.set(0,Y,.397);lamp.scale.setScalar(1.43);root.add(lamp);lights.push(lamp)
  }
  function frame(time,angles,done){
    for(let i=0;i<3;i++){
      const on=done[i],pulse=.91+.09*sin(time*2.77+i);
      rotors[i].rotation.y=angles[i];
      gems[i].color.setScalar(on?1.58*pulse:.67);
      const mat=spirit[i];
      mat.emissive.setHex(on?colors[i]:[0x57391c,0x134239,0x30271a][i]);
      mat.emissiveIntensity=on?.285*pulse:1;
      lights[i].material.opacity=on?.52*pulse:i===1?.102:.026;
      if(i===2)glaze.emissiveIntensity=on?2.38*pulse:1
    }
  }
  frame(0,[0,0,0],[false,false,false]);
  return {roots,frame}
}
