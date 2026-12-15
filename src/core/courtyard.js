const palace=createPalaces(Mr);
const garden = (function createGarden(T){
  const $ = id => document.getElementById(id);
  const {sin,cos,PI,abs,hypot,min,max} = Math;
  const vec = (x,y,z)=>new T.Vector3(x,y,z);
  const clamp = (v,a,b)=>Math.max(a,Math.min(v,b));
  const seasons = [
    {name:'春',title:'一枝春信',place:'西 · 听雨轩',prop:'梅瓶',x:-9.85,z:-1.12,notes:[0,2,1],sky:0x91c5d3,fog:0xf5e2ce,leaf:[0xf7c1cb,0xffe4dd,0xd47f91],lawn:0x91aa65},
    {name:'夏',title:'风过荷塘',place:'东 · 照水书屋',prop:'荷盏',x:4.15,z:-1.12,notes:[1,3,2,4],sky:0x6baecb,fog:0xc7e2db,leaf:[0x4d8842,0x9ab954,0x285d3b],lawn:0x688e49},
    {name:'秋',title:'雁落长空',place:'东 · 照水书屋',prop:'画卷',x:9.85,z:-1.12,notes:[4,3,2,0,1],sky:0x78aaca,fog:0xffdbad,leaf:[0xd75225,0xf3a63c,0x942916],lawn:0xb7a359},
    {name:'冬',title:'雪落无声',place:'西 · 听雨轩',prop:'宫灯',x:-4.15,z:-1.12,notes:[2,0,1,3,2,0],sky:0x95aec9,fog:0xe6edf3,leaf:[0xe1e6ee,0xffffff,0x8aa7b0],lawn:0xe1e8ef}
  ];
  const season={value:0};
  let stamps=0, active=false, courtyard, playing=false, progress=0, seq=0, audio, nextNote=0;
  let x=0,z=16,yaw=0,pitch=.08,clock=0,last=0,walk=0,near=false,drag=null;
  const keys=new Set(), stick={x:0,z:0};
  const keyName='YuanMing.garden.1';
  function save(){return {month:season.value,stamps}}
  function restore(data){
    if(!data)return;
    if(Number.isInteger(data.stamps)&&data.stamps>=0&&data.stamps<=15)stamps=data.stamps;
    change(Number.isInteger(data.month)&&data.month>=0&&data.month<4?data.month:0);
  }
  function refresh(){
    const s=seasons[season.value], found=stamps&(1<<season.value);
    $('chapter').textContent='四时别院　·　'+[...stamps.toString(2)].filter(v=>v==='1').length+' / 4';
    $('poem').textContent=stamps===15?'四时成曲':s.title;
    $('directions').textContent=stamps===15?'已获杏金衣装，回园按 X 换装':found?'此曲已录，切换季节寻找下一曲':s.place+'　寻'+s.prop+'，循音奏曲';
    [...$('months').children].forEach((el,i)=>{el.setAttribute('aria-pressed',String(i===season.value));el.title=seasons[i].title+(stamps&(1<<i)?' · 已收录':'');});
  }
  function change(i){
    if(playing)closeTune();
    season.value=i;refresh();
    if(courtyard)courtyard.paint(i);
    try{localStorage.setItem(keyName,JSON.stringify(save()))}catch{}
  }
  function advance(){change((season.value+1)%4)}
  function atmosphere(parent){
    const positions = new Float32Array(420*3);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(positions,3));
    const petal=document.createElement('canvas');petal.width=petal.height=64;
    const ink=petal.getContext('2d');ink.fillStyle='white';ink.beginPath();
    ink.ellipse(32,32,27,15,-.7,0,PI*2);ink.fill();
    const mat = new T.PointsMaterial({map:new T.CanvasTexture(petal),transparent:true,size:.057,opacity:.88,depthWrite:false});
    const points=new T.Points(geo,mat);points.frustumCulled=false;parent.add(points);
    const mod=(a,b)=>a-b*Math.floor(a/b);
    return (t,eye,indoor)=>{
      const i=season.value;
      mat.color.set([0xffd8dd,0xffeb88,0xfcaa45,0xffffff][i]);
      mat.size=[.054,.032,.073,.04][i];mat.opacity=i===1?.56+.26*sin(t*2):.86;
      geo.setDrawRange(0,i===1?76:i===3?420:190);
      for(let j=0;j<geo.drawRange.count;j++){
        const px=eye.x+mod(j*14.91+sin(t+j)*.42+t*.47-eye.x,24)-12;
        const pz=eye.z+mod(j*j*.735+cos(t*.6+j)-eye.z,24)-12;
        let py=i===1?1.15+.56*sin(t+j):mod(j*3.47-t*(.62+.28*sin(j)),10)-1;
        if(indoor&&abs(abs(px)-7)<5.3&&abs(pz)<3.7)py=-2;else if(!indoor&&((abs(px-165)<6.91&&abs(pz+111)<5.32)||(abs(px-146)<6.4&&abs(pz+270)<8.2)))py=-100;else if(!indoor&&(palace.inDoor(px,pz)||market.covered(px,pz)||west.covered(px,pz)))py=-12;
        const y=indoor?py:py+eye.y;
        positions.set([px,!indoor&&underSummitRoof(px,y,pz)?-100:y,pz],j*3);
      }
      geo.attributes.position.needsUpdate=true;
    };
  }
  function build(){
    const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.035,160);
    scene.fog=new T.FogExp2(0xf4e7ca,.019);
    const sun=new T.DirectionalLight(0xffe6b9,2.22);
    sun.position.set(-15,24,16);sun.castShadow=true;
    sun.shadow.mapSize.set(2048,2048);
    Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,near:.1,far:80});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00035;sun.shadow.normalBias=.024;
    scene.add(sun,new T.HemisphereLight(0xfff6e6,0xc1a586,1.73));
    const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
      uniforms:{top:{value:new T.Color()},low:{value:new T.Color()}},
      vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 dir;uniform vec3 top,low;
      void main(){vec3 v=normalize(dir);float h=smoothstep(-.04,.65,v.y);
      float d=length(v-normalize(vec3(-.53,.35,-1.)));
      vec3 c=mix(low,top,h)+vec3(1.,.84,.51)*(.24*exp(-6.*d)+1.7*(1.-smoothstep(.036,.039,d)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`});
    const sky=new T.Mesh(new T.SphereGeometry(117,48,24),skyMat);scene.add(sky);
    let seed=9419;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const pick=a=>a[Math.floor(rand()*a.length)];
    const batches=new Map(),solid=new T.MeshStandardMaterial({roughness:.84});
    solid.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 grainPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n grainPosition=(instanceMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='varying vec3 grainPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 p=grainPosition;
        float grain=sin(p.z*113.+p.y*134.+sin(p.x*2.+p.z*6.)*2.+sin(17.*p.z+p.x*.72));
        float speckle=fract(sin(dot(floor(p*178.),vec3(27.1,91.9,11.2)))*43753.);
        float timber=step(diffuseColor.g*1.77,diffuseColor.r);
        diffuseColor.rgb*=.94+.12*speckle+.076*grain*timber;
      `);
    };
    const shapes={block:new T.BoxGeometry(),post:new T.CylinderGeometry(1,1,1,12),
      ball:new T.SphereGeometry(1,16,10),twig:new T.CylinderGeometry(.65,1,1,6),
      stone:new T.DodecahedronGeometry(1),tile:new T.CylinderGeometry(1,1,1,7)};
    const dummy=new T.Object3D(),up=vec(0,1,0);
    function shape(kind,color,a,b,c,w,h,d,rot=0,quat=null,group='base'){
      const id=kind+group;
      if(!batches.has(id))batches.set(id,{kind,group,items:[]});
      dummy.position.set(a,b,c);dummy.scale.set(w,h,d);dummy.rotation.set(0,rot,0);
      if(quat)dummy.quaternion.copy(quat);
      dummy.updateMatrix();batches.get(id).items.push([dummy.matrix.clone(),new T.Color(color)]);
    }
    const box=(...args)=>shape('block',...args);
    const post=(color,a,b,c,r,h)=>shape('post',color,a,b,c,r,h,r);
    const orb=(color,a,b,c,r,h=r,d=r)=>shape('ball',color,a,b,c,r,h,d);
    function lotus(a,b,c,group){
      for(let layer=0;layer<2;layer++){
        const count=layer?7:10,angle=layer?.47:1.02;
        for(let j=0;j<count;j++){
          const t=2*PI*(j/count+.07*layer);
          const dir=vec(cos(t)*sin(angle),cos(angle),sin(t)*sin(angle));
          const q=new T.Quaternion().setFromUnitVectors(up,dir);
          shape('ball',layer?0xffcad4:0xe87f99,a+.113*dir.x,b+.118*dir.y,c+.113*dir.z,.043,.118,.042,0,q,group);
        }
      }
      shape('ball',0xf7c65b,a,b+.14,c,.044,.036,.044,0,null,group);
    }
    function rod(color,start,end,r,kind='tile',group='base'){
      const dir=end.clone().sub(start),mid=start.clone().lerp(end,.5);
      const q=new T.Quaternion().setFromUnitVectors(up,dir.clone().normalize());
      shape(kind,color,mid.x,mid.y,mid.z,r,dir.length()+.009,r,0,q,group);
    }
    const recolor=[];
    function canvasPanel(a,b,c,w,h,draw,rotation=0){
      const canvas=document.createElement('canvas');canvas.width=768;canvas.height=Math.round(768*h/w);
      const ctx=canvas.getContext('2d');ctx.scale(768/600,canvas.height/360);draw(ctx);
      const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
      const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
      obj.rotation.set(rotation,0,0);obj.position.set(a,b,c);scene.add(obj);
    }
    function sign(a,b,c,text,w=2.3,h=.62){
      canvasPanel(a,b,c,w,h,g=>{
        g.fillStyle='#143537';g.fillRect(0,0,600,360);
        g.strokeStyle='#d7a954';g.lineWidth=7;g.strokeRect(7,12,586,336);g.lineWidth=2;g.strokeRect(18,29,564,302);
        g.scale(1,3.25);g.textAlign='center';g.fillStyle='#ffdfa0';g.font='76px KaiTi,serif';g.fillText(text,300,80,535);
      });
    }
    function painting(a,b,c,w,h,variant){
      canvasPanel(a,b,c,w,h,g=>{
        g.fillStyle='#e6d5ae';g.fillRect(0,0,600,360);
        for(let j=0;j<4;j++){
          g.fillStyle=['#b2b495','#8b9d89','#577877','#264544'][j];g.beginPath();g.moveTo(0,360);
          for(let k=0;k<=600;k++)g.lineTo(k,145+j*48+sin(k/56+j*4+variant)*40+sin(k/25+j)*15+rand()*9);
          g.lineTo(600,360);g.fill();
        }
        g.fillStyle='#b85437';g.beginPath();g.arc(420,79,27,0,2*PI);g.fill();
        g.fillStyle='#322d22';g.font='23px KaiTi,serif';
        Array.from(variant?'云水清音':'松风入弦').forEach((v,i)=>g.fillText(v,49,45+26*i));
        g.fillStyle='#9f382e';g.fillRect(50,143,17,22);
      });
    }
    const gold=0xdeb065,wood=0x743827,red=0xa03623,teal=0x195159,dark=0x46251e,stone=0xc5c2ae;
    const obstacles=[];
    function block(a,c,w,d){obstacles.push([a,c,w/2+.21,d/2+.21])}
    function roof(a,y,c,width,depth,tint){
      const ridge=width-depth+.65;
      function point(u,v,side){
        const sideX=ridge+(width-ridge)*v;
        return vec(a+sideX*u,y+1.96*(1-v)**1.8+.58*v**2*abs(u)**5,c+side*depth*v);
      }
      const vertices=[];
      const tri=(p,q,r)=>vertices.push(...p.toArray(),...q.toArray(),...r.toArray());
      for(const side of [-1,1]){
        for(let i=0;i<64;i++){
          const u=i/32-1;
          for(let j=0;j<10;j++){
            const v=j/10,p=point(u,v,side),q=point(u+1/32,v,side),r=point(u,v+.1,side),s=point(u+1/32,v+.1,side);
            tri(p,r,s);tri(s,q,p);
            rod(i%2?tint:0x456660,p,r,.043,'tile','roof');
            if(j===9)rod(gold,r,s,.052);
          }
        }
        for(const edge of [-1,1]){
          const crown=vec(a+edge*width,y+.05,c);
          for(let j=0;j<10;j++){
            const p=point(edge,j/10,side),q=point(edge,(j+1)/10,side);
            tri(p,q,crown);rod(tint,p,q,.13);rod(gold,p.clone().add(vec(0,.1,0)),q.clone().add(vec(0,.1,0)),.034);
          }
          for(let j=0;j<5;j++){
            const p=point(edge,.95-.055*j,side);
            orb(gold,p.x,p.y+.2,p.z,.074,.12);orb(gold,p.x,p.y+.33,p.z,.062);
          }
          const tip=point(edge,1,side);
          rod(tint,tip,tip.clone().add(vec(.17*edge,.35,.15*side)),.082);
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({color:tint,side:T.DoubleSide,roughness:.61});
      const mesh=new T.Mesh(geo,mat);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
      recolor.push(i=>mat.color.set(i===3?0xe4e8e6:tint));
      box(tint,a,y+2,c,ridge*2+.5,.22,.27);box(gold,a,y+2.12,c,ridge*2+.6,.05,.31);
      for(const side of [-1,1]){
        const px=a+side*ridge;
        rod(tint,vec(px,y+2,c),vec(px+.34*side,y+2.48,c),.17);
        orb(gold,px+.33*side,y+2.48,c,.09);
      }
    }
    function lantern(a,b,c){
      post(dark,a,b+.47,c,.016,.54);
      orb(0xe65126,a,b,c,.22,.32);
      for(let j=-1;j<=1;j+=2){
        post(gold,a,b+j*.29,c,.125,.08);post(dark,a,b+j*.33,c,.095,.035);
      }
      for(let k=0;k<8;k++){
        const ang=k*PI/4;
        for(let j=0;j<6;j++){
          const p=v=>vec(a+.222*cos(ang)*cos(v),b+.32*sin(v),c+.222*sin(ang)*cos(v));
          rod(0xf9a347,p(j*.38-1.14),p((j+1)*.38-1.14),.009);
        }
      }
      post(gold,a,b-.49,c,.02,.35);post(red,a,b-.68,c,.048,.26);
    }
    function hall(a,variant){
      const paint=variant?0x603422:red;
      box(stone,a,.12,0,10,.35,7.6);box(0x8c8981,a,.31,0,10.12,.08,7.65);
      for(let j=0;j<3;j++)box(stone,a,.044+j*.055,4.48-.31*j,3,.105+j*.11,.34);
      for(let j=0;j<30;j++)box(pick([0x986344,0x885538,0x915c3e]),a,.355,-3.6+j*.25,9.71,.035,.245);
      box(0x492e20,a,3.86,0,9.95,.16,7.36);
      for(let j=-9;j<=9;j++)box(wood,a+j*.52,3.72,0,.14,.23,7.4);
      for(const j of [-4.5,-1.5,1.5,4.5]){
        for(const k of [-3.32,3.32]){
          post(paint,a+j,2.06,k,.149,3.47);
          for(const [b,r,h,col] of [[.46,.255,.18,stone],[.62,.196,.145,0x999585],[.75,.17,.06,gold],[3.24,.17,.06,gold],[3.38,.215,.135,teal]])post(col,a+j,b,k,r,h);
          for(let l=0;l<3;l++){
            box(l===1?gold:teal,a+j,3.43+.15*l,k,.58+.27*l,.145,.245);
            box(l===1?teal:paint,a+j,3.5+.15*l,k,.22,.14,.53+.21*l);
            for(const sx of [-1,1])box(gold,a+j+sx*(.22+.13*l),3.52+.15*l,k,.117,.15,.25);
          }
          block(a+j,k,.25,.25);
        }
      }
      for(const k of [-2.55,2.55]){
        box(teal,a,3.34,k,9.26,.38,.26);
        for(let j=0;j<3;j++)box(gold,a,3.2+.14*j,k,9.34,.032,.31);
        for(let j=-17;j<=17;j++)orb(0xd6ac5e,a+j*.26,3.39,k+.17,.047,.046,.02);
        for(const off of [-3,0,3]){
          if(k>0&&off===0)continue;
          const px=a+off;
          block(px,k,3,.16);
          box(paint,px,.94,k,3,1.14,.17);
          box(0xfee4b5,px,2.3,k,2.96,1.64,.07);
          for(let col=-7;col<=7;col++){
            const xx=px+col*.2;
            box(paint,xx,2.28,k,.037,1.75,.14);
            for(let h=0;h<3;h++)if(col<7){
              const b=1.63+h*.71;
              rod(wood,vec(xx,b-.11,k+.081),vec(xx+.2,b+.11,k+.081),.014);
              rod(wood,vec(xx,b+.11,k+.081),vec(xx+.2,b-.11,k+.081),.014);
            }
          }
          for(const b of [1.48,1.76,2.19,2.48,2.9,3.14])box(paint,px,b,k,3,.052,.18);
          for(const dx of [-1.47,-.74,0,.74,1.47])box(paint,px+dx,1.81,k,.083,2.85,.22);
          for(let m=0;m<4;m++){
            const xx=px-1.125+.75*m;
            box(gold,xx,.96,k,.56,.77,.18);box(dark,xx,.96,k,.51,.72,.19);
            shape('block',gold,xx,.96,k,.21,.21,.2,0,new T.Quaternion().setFromAxisAngle(vec(0,0,1),PI/4));
          }
        }
      }
      for(const signX of [-1,1]){
        const px=a+signX*4.5;
        block(px,0,.21,5.25);box(0xe7d5b1,px,2,0,.2,3.25,5.12);
        for(const k of [-2.54,-1.26,0,1.26,2.54])box(paint,px,2,k,.32,3.38,.155);
        for(const b of [.56,1.1,3.14])box(wood,px,b,0,.33,.12,5.24);
        for(const k of [2.52,-2.52])post(paint,a+signX*1.5,1.95,k,.112,3.19);
        lantern(a+signX*2.53,2.73,3.41);
      }
      for(const k of [-3.45,3.45]){
        box(teal,a,3.76,k,10.48,.28,.25);
        for(let j=-20;j<=20;j++)box(j%2?gold:red,a+j*.25,3.79,k,.15,.075,.29);
      }
      sign(a,3.34,3.69,variant?'照水书屋':'听雨轩');
      roof(a,3.98,0,5.65,4.09,variant?0x394e52:0x246363);
      box(dark,a,2.03,-2.31,3.7,2.59,.14);
      box(gold,a,2.03,-2.22,3.47,2.37,.048);painting(a,2.03,-2.18,3.35,2.24,variant);
      for(const sx of [-1,1]){
        const u=a+sx*2.85;
        const shelf=a+sx*4.01;
        block(shelf,.74,.65,2.38);
        box(dark,shelf+sx*.23,1.64,.74,.093,2.55,2.38);
        for(const end of [-.45,1.93])box(wood,shelf,1.64,end,.57,2.55,.095);
        for(let level=0;level<5;level++){
          const h=.58+.56*level;
          box(wood,shelf,h,.74,.59,.069,2.42);
          box(gold,shelf-sx*.299,h,.74,.012,.016,2.42);
          if(level===4)continue;
          for(let col=0;col<3;col++){
            const offset=col*.74;
            if((level+col+variant)%3===0){
              orb(0x83b3ac,shelf,h+.185,offset,.135,.154,.135);
              post(0x688f86,shelf,h+.335,offset,.072,.13);post(gold,shelf,h+.398,offset,.082,.018);
            }else{
              for(let j=0;j<5;j++){
                const height=.29+rand()*.17;
                const pos=offset+j*.093-.19;
                box(pick([0x364d57,0x963c2a,0xab8655,0x344338]),shelf,h+.035+height/2,pos,.386,height,.087);
                box(0xd0bc8c,shelf-sx*.194,h+height-.053,pos,.008,.103,.044);
              }
            }
          }
        }
        block(u,-1.12,1.86,.82);box(wood,u,1.22,-1.12,1.95,.114,.9);
        box(gold,u,1.167,-1.12,1.94,.04,.91);box(dark,u,1.09,-1.12,1.86,.11,.79);
        for(const dx of [-.82,.82])for(const dz of [-.31,.31])box(dark,u+dx,.71,-1.12+dz,.095,.7,.095);
        if(!variant&&sx<0){
          orb(0x639e99,u,1.49,-1.12,.18,.23);post(0x8dbeb0,u,1.72,-1.12,.079,.23);post(gold,u,1.83,-1.12,.098,.035);
          for(const yy of [1.34,1.41,1.57,1.65,1.75])post(0xf1d196,u,yy,-1.12,yy>1.7?.082:.183*Math.sqrt(1-((yy-1.49)/.23)**2),.012);
          for(let k=0;k<7;k++){
            const tip=vec(u+rand()-.5,1.97+rand()*.48,-1.12+rand()*.4-.2);
            rod(wood,vec(u,1.78,-1.12),tip,.013);
            for(let j=0;j<4;j++){
              const bud=tip.clone().add(vec(rand()*.19-.095,rand()*.2-.064,rand()*.093));
              rod(wood,tip,bud,.004);
              for(let p=0;p<5;p++){
                const theta=p*PI*.4+j;
                orb(j%2?0xfdbbc0:0xe97687,bud.x+.025*cos(theta),bud.y+.025*sin(theta),bud.z,.019,.021,.012);
              }
              orb(gold,bud.x,bud.y,bud.z+.013,.012);
            }
          }
        }else if(!variant)lantern(u,1.93,-1.12);
        else if(sx<0){
          orb(0x286d66,u,1.37,-1.12,.345,.13);
          lotus(u,1.49,-1.12,'base');
        }else{
          painting(u,1.285,-1.12,1.21,.65,0);
          for(const j of [-1,1])rod(gold,vec(u+j*.59,1.32,-1.52),vec(u+j*.59,1.32,-.72),.051);
        }
        for(let k=0;k<3;k++)box(k===1?0xd2bb8b:0x335469,u-sx*.59,1.31+k*.057,-1.13,.39,.054,.28,.12*k);
      }
      canvasPanel(a,.38,.58,2.54,2.87,g=>{
        g.fillStyle=variant?'#24505b':'#8b3026';g.fillRect(0,0,600,360);
        g.strokeStyle='#e8bd78';g.lineWidth=3;
        for(const p of [10,19,38])g.strokeRect(p,p,600-p*2,360-p*2);
        g.translate(300,180);g.scale(1,.84);
        for(let j=0;j<16;j++){g.rotate(PI/8);g.beginPath();g.ellipse(0,62,19,62,0,0,PI*2);g.stroke()}
      },-PI/2);
    }
    hall(-7,0);hall(7,1);
    const grassMat=new T.MeshLambertMaterial();
    const lawn=new T.Mesh(new T.PlaneGeometry(200,200),grassMat);
    lawn.rotation.x=-PI/2;lawn.position.y=-.085;lawn.receiveShadow=true;scene.add(lawn);
    const reflection=new T.WebGLRenderTarget(640,360);
    const mirror=camera.clone();
    const pond=new T.Mesh(new T.PlaneGeometry(16,8.1),new T.ShaderMaterial({
      uniforms:{pondTime:{value:0},waterColor:{value:new T.Color()},skyColor:{value:new T.Color()},reflection:{value:reflection.texture}},
      vertexShader:`varying vec3 world;varying vec4 screen;void main(){world=(modelMatrix*vec4(position,1.)).xyz;screen=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=screen;}`,
      fragmentShader:`uniform float pondTime;uniform sampler2D reflection;uniform vec3 waterColor,skyColor;varying vec3 world;varying vec4 screen;
      void main(){vec2 p=world.xz;float wave=sin(p.y*35.+p.x*3.+pondTime*1.2+sin(p.x*6.+pondTime)*1.3)+.4*sin(p.y*83.+sin(p.x*11.)+pondTime*2.);
      vec3 v=normalize(cameraPosition-world);vec3 n=normalize(vec3(.03*cos(p.x*5.),1.,wave*.044));
      float f=pow(1.-max(0.,dot(v,n)),3.);
      vec2 uv=screen.xy/screen.w*vec2(.5,-.5)+.5;
      vec3 reflected=texture2D(reflection,uv+vec2(.002*sin(p.x*21.),wave*.009)).rgb;
      vec3 c=mix(waterColor,reflected,.34+.49*f)+.017*wave+vec3(1.,.86,.55)*smoothstep(1.33,1.41,wave)*.28;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`}));
    pond.position.set(0,-.03,10.95);pond.rotation.x=-PI/2;scene.add(pond);
    const stoneColors=[0xc6bca6,0xbeb6a5,0xafa998,0xc1b9a6];
    function path(a,c,w,d){
      const nx=Math.ceil(w/.82),nz=Math.ceil(d/.6);
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
        box(pick(stoneColors),a-w/2+(i+.5)*w/nx,-.062,c-d/2+(j+.5)*d/nz,w/nx-.012,.13,d/nz-.009);
      }
    }
    path(0,5.51,23,2.61);path(0,16.52,23,2.91);
    for(const side of [-1,1]){
      path(side*9.88,11.03,3.58,8.48);
      box(stone,side*8.02,-.03,10.95,.24,.33,8.45);
      box(stone,0,-.04,10.95+side*4.12,16.17,.32,.23);
    }
    function bridgeHeight(c){return .58*max(0,1-((c-11)/4.4)**2)}
    for(let j=0;j<32;j++){
      const k=6.6+j*.275;
      box(pick([0x774331,0x804937,0x744337]),0,bridgeHeight(k)-.06,k,2.35,.16,.268);
      for(const side of [-1,1]){
        if(j%4===0){post(red,side*1.11,bridgeHeight(k)+.4,k,.08,.93);orb(gold,side*1.11,bridgeHeight(k)+.93,k,.096)}
        for(const h of [.29,.81])rod(red,vec(side*1.11,h+bridgeHeight(k),k),vec(side*1.11,h+bridgeHeight(k+.275),k+.275),.054);
        if(j%4!==0)post(wood,side*1.11,bridgeHeight(k)+.52,k,.028,.55);
      }
    }
    for(let j=0;j<125;j++){
      const a=(j%2?1:-1)*(1.48+rand()*6.18),c=7.14+rand()*7.55;
      shape('post',pick([0x447550,0x689048,0x85a553]),a,.004,c,.21,.012,.18,rand()*PI,null,'lotus');
      if(j%5===0)lotus(a,.024,c,'lotus');
    }
    for(let i=0;i<82;i++){
      const ang=i*2.4,dist=35+rand()*38;
      shape('stone',pick([0x486663,0x748879,0x658389]),cos(ang)*dist,-2,sin(ang)*dist,8+rand()*14,6+rand()*13,10+rand()*9,ang);
    }
    for(let j=-22;j<=22;j++){
      const y=2.7+.29*cos(j*.63);
      for(const c of [-8,22]){
        box(0xe3dbbf,j,y/2-.2,c,1.01,y,.25);
        box(0x48595a,j,y-.16,c,1.04,.2,.57);
      }
      if(j< -8||j>22)continue;
      for(const a of [-19,19]){
        box(0xe3dbbf,a,y/2-.2,j,.22,y,1.01);box(0x48595a,a,y-.16,j,.55,.21,1.04);
      }
    }
    const foliage=new T.BufferGeometry(),leaves=[],leafColors=[],leafInfo=[];
    function tree(a,c,size,close){
      if(close)block(a,c,.52,.55);
      let root=vec(a,-.18,c),fork=vec(a+.29*size,2.21*size,c+.11);
      rod(0x503a2a,root,fork,.245*size,'twig');
      for(let j=0;j<8;j++){
        const ang=j*2.4+rand()*.6;
        const mid=fork.clone().add(vec(cos(ang)*1.21*size,(.31+rand()*1.7)*size,sin(ang)*1.21*size));
        rod(0x594231,fork,mid,.11*size,'twig');
        for(let k=0;k<4;k++){
          const v=ang+rand()*1.8-.9;
          const tip=mid.clone().add(vec(cos(v)*size*(.5+rand()),size*(.41+rand()*1.2),sin(v)*size));
          rod(0x654b36,mid,tip,.047*size,'twig');
          const type=j%3;
          for(let m=0;m<(close?64:23);m++){
            const angle=rand()*PI*2,rad=rand()**.5*size*1.09;
            leaves.push(tip.x+cos(angle)*rad,tip.y+size*(rand()-.48)*.96-.39*rad,tip.z+sin(angle)*rad);
            leafInfo.push([type,.68+rand()*.49,close&&a!==0&&a!==16&&a!==-16]);
            leafColors.push(1,1,1);
          }
        }
      }
    }
    for(const pos of [[0,-1.6,1.36],[-12.9,4.2,1.23],[12.8,4.3,1.13],[-11.8,14.1,1.4],[12,16,1.22],[-16,-2,1.72],[16,1,1.72],[-3,18.4,1.26],[5,19,1.42]])tree(...pos,true);
    for(let j=0;j<29;j++)tree(rand()*47-23,j%2?-10-rand()*6:24+rand()*6,1.08+rand()*.97,false);
    foliage.setAttribute('position',new T.Float32BufferAttribute(leaves,3));
    foliage.setAttribute('color',new T.Float32BufferAttribute(leafColors,3));
    const leafMap=document.createElement('canvas');leafMap.width=leafMap.height=128;
    const pen=leafMap.getContext('2d');
    for(let i=0;i<36;i++){
      const a=rand()*6.28,r=rand()*48;
      pen.fillStyle=['#fffffa','#efe9de','#dcded3'][i%3];pen.beginPath();
      pen.ellipse(64+cos(a)*r,64+sin(a)*r,5+rand()*9,3+rand()*5,a,0,PI*2);pen.fill();
    }
    const leafMat=new T.PointsMaterial({map:new T.CanvasTexture(leafMap),vertexColors:true,size:.69,alphaTest:.43});
    const canopy=new T.Points(foliage,leafMat);scene.add(canopy);
    for(let j=0;j<300;j++){
      const side=j%2?1:-1,a=side*(11.9+rand()*6.48),c=rand()*26-6;
      shape('stone',pick([0x647757,0x537346,0x315a42,0x928e6c]),a,.05,c,rand()*.7+.18,rand()*.72+.18,rand()*.91+.28,rand()*PI,null,'shrub');
    }
    for(let j=0;j<390;j++){
      const side=j%2?1:-1;
      const a=side*(11.7+rand()*3.2),c=rand()*17;
      for(let m=0;m<5;m++){
        const foot=vec(a,.02,c),tip=vec(a+rand()*.52-.26,.34+rand()*.65,c+rand()*.53-.26);
        rod(pick([0x597335,0x738531,0x56673c]),foot,tip,.032,'twig','blades');
        if(m===0)shape('stone',pick([0xfff3d3,0xdd7399,0xffd776]),tip.x,tip.y,tip.z,.086,.064,.077,0,null,'flowers');
      }
    }
    for(const {items,kind,group} of batches.values()){
      const material=group==='base'?solid:solid.clone();
      const object=new T.InstancedMesh(shapes[kind],material,items.length);
      items.forEach(([matrix,color],i)=>{object.setMatrixAt(i,matrix);object.setColorAt(i,color)});
      object.castShadow=object.receiveShadow=true;
      scene.add(object);
      if(group==='lotus')recolor.push(i=>object.visible=i===1||i===0);
      if(group==='roof')recolor.push(i=>material.emissive.set(i===3?0xc7d5da:0));
      if(group==='flowers'||group==='blades')recolor.push(i=>object.visible=i!==3);
      if(group==='shrub')recolor.push(i=>{material.color.set([0xfff8c8,0xe7ffdd,0xffaf60,0xcccccc][i]);material.emissive.set(i===3?0x8a96a1:0)});
    }
    const marker=new T.Mesh(new T.OctahedronGeometry(.104),new T.MeshBasicMaterial({color:0xffcd64}));
    scene.add(marker);
    const weather=atmosphere(scene);
    function paint(i){
      const s=seasons[i];
      scene.fog.color.set(s.fog);skyMat.uniforms.top.value.set(s.sky);skyMat.uniforms.low.value.set(s.fog);
      grassMat.color.set(s.lawn);
      pond.material.uniforms.waterColor.value.set([0x3f8780,0x2b746d,0x598480,0x9ebecb][i]);
      pond.material.uniforms.skyColor.value.set(s.fog);
      sun.color.set([0xffe3c2,0xfff7e2,0xffce8b,0xe3efff][i]);
      sun.position.set([-15,-8,19,9][i],[22,32,15,21][i],18);
      const attrs=foliage.getAttribute('color');
      leafInfo.forEach(([type,tone,flower],idx)=>{
        const color=new T.Color((flower||i===3?s.leaf:[0x466d4a,0x809d55,0x577d49])[type]).multiplyScalar(tone);
        attrs.setXYZ(idx,color.r,color.g,color.b);
      });
      attrs.needsUpdate=true;leafMat.size=i===3?.45:.69;
      recolor.forEach(fn=>fn(i));di.shadowMap.needsUpdate=true;
    }
    function pass(a,c){
      if(abs(a)>17.6||c< -6.8||c>20.7)return false;
      if(c>6.63&&c<15.24&&abs(a)<8.22&&abs(a)>.87)return false;
      if(c>6.44&&c<15.44&&abs(a)>.87&&abs(a)<1.34)return false;
      return !obstacles.some(([ox,oz,w,d])=>abs(ox-a)<w&&abs(oz-c)<d);
    }
    function render(dt){
      const s=seasons[season.value];
      const dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+stick.x;
      const dz=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-stick.z;
      const rate=dt*(keys.has('ShiftLeft')?5.6:3.32)/max(1,hypot(dx,dz));
      if(!playing){
        const a=x+rate*(cos(yaw)*dx+sin(yaw)*dz),c=z+rate*(sin(yaw)*dx-cos(yaw)*dz);
        if(pass(a,z))x=a;if(pass(x,c))z=c;
        if(dx||dz)walk+=dt*9;
      }
      const platform=abs(abs(x)-7)<5.03?clamp((4.61-abs(z))*.46,0,.37):0;
      const floor=abs(x)<1.1?bridgeHeight(z):platform;
      camera.position.set(x,1.61+floor+.018*sin(walk),z);
      camera.rotation.order='YXZ';camera.rotation.set(-pitch,-yaw,0);
      camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
      marker.position.set(s.x,2.87+.08*sin(clock*2),s.z);marker.rotation.y=clock;
      marker.visible=!playing&&!(stamps&(1<<season.value));
      near=hypot(s.x-x,s.z-z)<1.94&&abs(z)<2.48;
      $('use').hidden=!near||playing;
      $('use').textContent='E　'+s.prop+' · '+s.title;
      pond.material.uniforms.pondTime.value=clock;
      weather(clock,camera.position,true);
      if(abs(z-11)<11){
        mirror.copy(camera);mirror.position.y=-.06-camera.position.y;mirror.rotation.x=pitch;
        pond.visible=false;di.setRenderTarget(reflection);di.render(scene,mirror);
        di.setRenderTarget(null);pond.visible=true;
      }
      di.render(scene,camera);
    }
    return {render,paint};
  }
  const tones='宫商角徵羽';
  function note(i){
    const b=$('strings').children[i];b.classList.add('lit');
    clearTimeout(b.timer);b.timer=setTimeout(()=>b.classList.remove('lit'),335);
    if(!gc||!window.AudioContext)return;
    audio??=new AudioContext();audio.resume().catch(()=>{});
    const time=audio.currentTime;
    for(const [n,amp] of [[1,.18],[2,.05],[3,.015]]){
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.frequency.value=[293.66,329.63,369.99,440,493.88][i]*n;
      gain.gain.setValueAtTime(.0001,time);gain.gain.exponentialRampToValueAtTime(amp,time+.019);
      gain.gain.exponentialRampToValueAtTime(.0001,time+1.66/n);
      osc.connect(gain).connect(audio.destination);osc.start();osc.stop(time+1.72/n);
    }
  }
  function replay(){
    const s=seasons[season.value],id=++seq;progress=0;
    $('musicHint').textContent='听一遍，再按顺序弹奏';
    $('score').innerHTML=s.notes.map(n=>'<span>'+tones[n]+'</span>').join('');
    nextNote=performance.now()+s.notes.length*570+200;
    s.notes.forEach((n,j)=>setTimeout(()=>{if(id===seq)note(n)},240+j*570));
    setTimeout(()=>{if(seq===id){$('musicHint').textContent='按 1 至 5 或点琴键，复奏刚才的曲子';for(const span of $('score').children)span.textContent='·'}},s.notes.length*570+200);
  }
  function attempt(i){
    const s=seasons[season.value];
    if(performance.now()<nextNote||progress===s.notes.length)return;
    note(i);
    if(i!==s.notes[progress]){
      progress=0;$('musicHint').textContent='再试一次，第一音是「'+tones[s.notes[0]]+'」';
      for(const el of $('score').children){el.textContent='·';el.className=''}
      return;
    }
    const mark=$('score').children[progress++];mark.textContent=tones[i];mark.className='hit';
    if(progress===s.notes.length){
      stamps|=1<<season.value;
      try{localStorage.setItem(keyName,JSON.stringify(save()))}catch{}
      refresh();Xt.play('stamp');
      $('musicHint').textContent=stamps===15?'四时成曲，解锁杏金衣装。回园按 X 换装。':'已收录「'+s.title+'」。收起后按 N 换季。';
    }
  }
  function resetMove(){keys.clear();drag=null;stick.x=stick.z=0;$('stick').firstElementChild.style.transform='none'}
  function openTune(){
    if(!near||playing)return;
    resetMove();playing=true;$('music').hidden=false;$('stick').hidden=true;
    $('tune').textContent=seasons[season.value].title;$('musicTitle').textContent=seasons[season.value].place;
    replay();
  }
  function closeTune(){seq++;playing=false;$('music').hidden=true;$('stick').hidden=false;resetMove()}
  function enter(){
    if(active)return;
    if(ft){yt('请先按 F 结束竞渡');return}
    if(!courtyard) courtyard=build();
    x=0;z=17.42;yaw=0;pitch=-.048;last=performance.now();near=false;
    document.exitPointerLock?.();Wo.clear();dc=false;active=true;tea13.cancel();moon.cancel();life.cancel();cruise.cancel();wild.cancel();atelier.cancel();kite.cancel();west.cancel();palace.hide();lake.hide();market.cancel();
    $('splash').hidden=true;$('hud').hidden=true;$('panel').hidden=true;$('photoHint').hidden=true;
    document.body.classList.add('walking');$('studio').hidden=false;$('almanac').hidden=false;
    $('returnGarden').textContent=Vo==='intro'?'返回首页　B':'返回三园　B';
    courtyard.paint(season.value);refresh();
    cancelAnimationFrame(rf);rf=requestAnimationFrame(cm);
  }
  function exit(){
    closeTune();active=false;document.body.classList.remove('walking');
    $('studio').hidden=true;$('returnGarden').textContent='四时别院　B';
    if(Vo==='intro'){$('almanac').hidden=true;$('splash').hidden=false;cancelAnimationFrame(rf)}
    else $i();
  }
  function frame(time){
    const dt=clamp((time-last)/1000,0,.065);last=time;clock+=dt;
    courtyard.render(dt);rf=requestAnimationFrame(cm);
  }
  let rain;
  function outdoors(dt){
    $('almanac').hidden=Ji||!!Xn||!!ft;
    rain(Kt,Kn.position,false);
  }
  function install(unlock){
    rain=()=>{};
    seasons.forEach((s,i)=>{
      const button=document.createElement('button');button.textContent=s.name;button.onclick=()=>change(i);
      $('months').appendChild(button);
    });
    Array.from(tones).forEach((key,i)=>{
      const b=document.createElement('button');b.innerHTML=key+'<small>'+(i+1)+'</small>';b.onclick=()=>attempt(i);
      $('strings').appendChild(b);
    });
    $('replay').onclick=replay;$('leaveTune').onclick=closeTune;
    $('use').onclick=openTune;$('visit').hidden=false;
    $('visit').onclick=()=>{unlock();enter()};
    $('returnGarden').onclick=()=>active?exit():enter();
    try{restore(JSON.parse(localStorage.getItem(keyName)))}catch{}
    refresh();
    const gl=$('gl');
    gl.addEventListener('pointerdown',e=>{
      if(!active)return;
      e.stopImmediatePropagation();if(playing)return;
      drag={x:e.clientX,y:e.clientY,id:e.pointerId};gl.setPointerCapture(e.pointerId);
    },true);
    gl.addEventListener('pointermove',e=>{
      if(!active||drag?.id!==e.pointerId)return;
      const speed=e.pointerType==='touch'?.0055:.0036;
      yaw+=(e.clientX-drag.x)*speed;pitch=clamp(pitch+(e.clientY-drag.y)*speed,-1.33,1.35);
      drag.x=e.clientX;drag.y=e.clientY;
    });
    gl.addEventListener('lostpointercapture',()=>drag=null);
    const pad=$('stick');
    function steer(e){
      const rect=pad.getBoundingClientRect(),a=e.clientX-rect.left-rect.width/2,c=e.clientY-rect.top-rect.height/2;
      const len=max(33,hypot(a,c));stick.x=a/len;stick.z=c/len;
      pad.firstElementChild.style.transform='translate('+stick.x*31+'px,'+stick.z*31+'px)';
    }
    pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)};
    pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)};
    pad.onlostpointercapture=()=>{stick.x=stick.z=0;pad.firstElementChild.style.transform='none'};
    addEventListener('blur',()=>{if(active)resetMove()},true);
    addEventListener('keydown',e=>{
      if(!active){
        if(worldPoet.active)return;
        if(e.code==='KeyB'&&Vo==='play'&&!Xn&&!e.repeat){
          e.stopImmediatePropagation();enter();
        }
        return;
      }
      e.stopImmediatePropagation();const k=e.code;
      if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
      if(e.repeat)return;
      if(playing){
        if(k==='Escape'||k==='KeyE')closeTune();
        if(k==='KeyR')replay();
        if(/^Digit[1-5]$/.test(k))attempt(Number(k.slice(-1))-1);
        return;
      }
      keys.add(k);
      if(k==='KeyN')advance();
      if(k==='KeyB'||k==='Escape')exit();
      if(k==='KeyE')openTune();
      if(k==='KeyV')nm();
      if(k==='KeyK'){
        courtyard.render(0);
        gl.toBlob(blob=>{
          if(!blob)return;
          const link=document.createElement('a');link.href=URL.createObjectURL(blob);
          link.download='四时别院·'+seasons[season.value].name+Date.now()+'.png';
          link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
        });
      }
    },true);
    addEventListener('keyup',e=>keys.delete(e.code));
  }
  return {install,frame,advance,change,enter,save,restore,season,outdoors,hide:()=>$('almanac').hidden=true,
    get active(){return active},get complete(){return stamps===15}};
}
)(Mr);
