// 福海画舫。水线 y=0，甲板 y=.90，船头向 -Z。窗台高 .73，檐下净高 2.4 米。
function makeBarge10(T){
  const root=new T.Group();root.name='福海画舫';
  const {sin,cos,PI,abs,max,hypot}=Math,S=[-1,1],TAU=PI*2;
  const V=(...v)=>new T.Vector3(...v),Y=V(0,1,0),temp=new T.Object3D();
  const gold=0xffce72,brass=0xd18833,amber=0xffaa43,lacquer=0xce4022,pine=0x4b1b17,
        jujube=0x8d2417,ruby=0xb62c14,jade=0x096060,jewel=0x278f83,
        ink=0x132638,slate=0x25495a,blue=0x30646f;
  const shapes={b:new T.BoxGeometry(),p:new T.CylinderGeometry(1,1,1,10),
    r:new T.CylinderGeometry(1,1,1,5,1,true),s:new T.SphereGeometry(1,10,6),
    u:new T.SphereGeometry(1,6,3),t:new T.CylinderGeometry(.51,1,1,8)};
  const batches=new Map(),skins=new Map(),lights=[];
  // Luminous bounce on the wood follows its local colour, even at full night.
  function varnish(options={},level=.53){
    const m=new T.MeshLambertMaterial(options);
    m.onBeforeCompile=sh=>{
      sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.80,.65)*'+level.toFixed(3)+';');
    };m.customProgramCacheKey=()=>'gildedBarge'+level;return m
  }
  const wood=varnish(),skin=varnish({vertexColors:true,side:T.DoubleSide});
  function piece(id,c,x,y,z,w,h,d,q=0,m=wood){
    const k=id+'_'+m.id;
    if(!batches.has(k))batches.set(k,{id,m,list:[]});
    temp.position.set(x,y,z);temp.scale.set(w,h,d);
    if(typeof q==='number')temp.rotation.set(0,q,0);else temp.quaternion.copy(q);
    temp.updateMatrix();batches.get(k).list.push([temp.matrix.clone(),new T.Color(c)])
  }
  const box=(...v)=>piece('b',...v),post=(c,x,y,z,r,h,m)=>piece('p',c,x,y,z,r,h,r,0,m),
    pearl=(c,x,y,z,w,h=w,d=w,m)=>piece(w<.075?'u':'s',c,x,y,z,w,h,d,0,m);
  function beam(c,a,b,r){
    const p=V(...a),d=V(...b).sub(p),l=d.length();if(l<.0001)return;
    p.addScaledVector(d,.5);
    piece('r',c,p.x,p.y,p.z,r,l+.009,r,new T.Quaternion().setFromUnitVectors(Y,d.normalize()))
  }
  function path(c,r,n,fn){
    let a=fn(0);
    for(let i=1;i<=n;i++){let b=fn(i/n);beam(c,a,b,r);a=b}
  }
  function quad(m,a,b,c,d,col=0xffffff,u=0,e=1,v=0,h=1){
    if(!skins.has(m))skins.set(m,{p:[],color:[],uv:[],idx:[]});
    const g=skins.get(m),k=g.p.length/3,t=new T.Color(col);
    for(const point of [a,b,c,d]){g.p.push(...point);g.color.push(t.r,t.g,t.b)}
    g.uv.push(u,v,e,v,e,h,u,h);g.idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  function paint(w,h,f,level){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    f(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    map.wrapS=T.RepeatWrapping;
    return varnish({map,side:T.DoubleSide,vertexColors:true},level)
  }
  function fade(c,h,colors){
    const g=c.createLinearGradient(0,0,0,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));c.fillStyle=g
  }
  // 绢本彩画。折枝莲、金箔卷草、山字边饰。
  function lotus(c,x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    for(let i=0;i<12;i++){
      c.rotate(PI/6);c.strokeStyle='#ffdd86';c.lineWidth=3;
      c.fillStyle=i%2?'#9ed9ad':'#d65338';
      c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-27,36,-8,54,0,59);
      c.bezierCurveTo(8,54,27,36,0,8);c.closePath();c.fill();c.stroke()
    }
    c.fillStyle='#ffce68';c.beginPath();c.arc(0,0,13,0,TAU);c.fill();c.restore()
  }
  const brocade=paint(1024,192,(c,w,h)=>{
    fade(c,h,['#102d42','#087272','#104354']);c.fillRect(0,0,w,h);
    c.strokeStyle='#f6cd81';c.lineCap='round';
    for(const d of S){
      c.save();c.translate(512,96);c.scale(d,1);
      for(const e of S){
        c.fillStyle='#86d3b7';c.fillRect(0,e*82-4,512,8);
        c.fillStyle='#f2b453';c.fillRect(0,e*72-2,512,4);
        c.save();c.translate(0,0);c.scale(1,e);c.lineWidth=4;
        c.beginPath();c.moveTo(54,-55);c.bezierCurveTo(130,-61,89,48,207,48);
        c.bezierCurveTo(285,48,303,-55,371,-55);
        c.bezierCurveTo(455,-55,437,31,391,19);c.bezierCurveTo(356,13,381,-23,392,-6);c.stroke();c.restore()
      }
      c.fillStyle='#a8dbac';c.beginPath();c.ellipse(188,0,36,17,.13,0,TAU);c.fill();
      lotus(c,0,0,1.1);lotus(c,512,0,.76);c.restore()
    }
  },.91);
  const plaque=paint(512,144,(c,w,h)=>{
    fade(c,h,['#16253a','#184853','#101e32']);c.fillRect(0,0,w,h);
    c.strokeStyle='#f3c15b';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);
    c.lineWidth=2;c.strokeRect(15,15,w-30,h-30);
    c.font='bold 94px KaiTi,STKaiti,"Noto Serif SC",serif';c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffdc8d';c.shadowColor='#210e08';c.shadowBlur=5;c.shadowOffsetY=4;
    [...'福海夜航'].forEach((s,i)=>c.fillText(s,256+(i-1.5)*106,78))
  },1.17);
  const deck=paint(512,1536,(c,w,h)=>{
    for(let i=0;i<16;i++){
      c.fillStyle=['#b26a38','#a45730','#a26037','#b26533','#ab5c35'][i*7%5];c.fillRect(32*i,0,32,h);
      for(let j=0;j<30;j++){
        const x=i*32+(j*91%32),y=(j*131+i*27)%1660-200;
        c.strokeStyle=j%2?'#561e0e4f':'#ffe5842e';c.lineWidth=.6+j%4*.22;
        c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+3,y+150,x-5,y+150,x,y+300);c.stroke()
      }
      c.strokeStyle='#4c2219';c.lineWidth=1.3;c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32,h);
      for(let j=0;j<3;j++){
        const y=(i*237%463)+512*j;c.moveTo(i*32,y);c.lineTo(i*32+32,y)
      }c.stroke()
    }
    c.fillStyle='#3e150e55';c.fillRect(0,0,w,h);
    for(const d of S)for(const e of S){
      const x=256+d*185,y=768+e*425,g=c.createRadialGradient(x,y,5,x,y,225);
      g.addColorStop(0,'#ffb4519b');g.addColorStop(.5,'#ff942533');g.addColorStop(1,'#ffa73300');
      c.fillStyle=g;c.fillRect(0,0,w,h)
    }
  },.86);
  // A lofted hull with a broad stern, narrowed forefoot and stepped rubbing strakes.
  const width=z=>{const end=z<0?-z/6.72:z/6.52;return 1.84-(z<0?1.51:1.01)*end**5},
    sheer=z=>max(0,(abs(z)-4.62)/(z<0?2.1:1.9))**2*(z<0?.51:.25),
    rows=[[-.54,.36,0x251614],[-.27,.71,0x481c1a],[.06,.881,0x8b2315],[.13,.92,0xec9e3c],
          [.17,.925,0x471b19],[.29,.954,0xb22917],[.67,.992,0xe0a14e],[.71,1,0x8a2b12],[.86,1,pine],[.90,1,pine]],
    at=(d,z,j)=>[d*width(z)*rows[j][1],rows[j][0]+sheer(z)*(1-j/9)*.9,z];
  for(const d of S){
    const zOf=i=>i<16?-6.72+6.72*i/16:(i-16)*6.52/16;
    for(let i=0;i<32;i++){
      const a=zOf(i),b=zOf(i+1),p=j=>at(d,a,j),q=j=>at(d,b,j);
      for(let j=0;j<9;j++)quad(skin,p(j),q(j),q(j+1),p(j+1),rows[j][2]);
      const D=z=>[d*width(z),.90,z],C=z=>[0,.90,z];
      quad(deck,C(b),D(b),D(a),C(a),0xffffff,.5,.5+d*width(b)/3.68,(6.52-b)/13.24,(6.52-a)/13.24);
      const uv=skins.get(deck).uv;uv[uv.length-4]=.5+d*width(a)/3.68;
      if(d>0)quad(skin,p(0),q(0),at(-1,b,0),at(-1,a,0),0x201412);
      for(const [y,r,c] of [[.84,.057,brass],[.90,.067,jujube],[.966,.018,gold]]){
        const f=z=>[d*width(z),y+sheer(z),z];beam(c,f(a),f(b),r)
      }
      const side=(z,y)=>[d*(width(z)+.012),y,z];
      if(sheer(b)+sheer(a)>.01)
        quad(skin,side(a,.82),side(b,.82),side(b,.9+sheer(b)),side(a,.9+sheer(a)),ruby);
      if(i>4&&i<28){
        const p=z=>[d*(width(z)*.957+.035),.308+sheer(z)*.39,z],q=z=>[d*(width(z)*.997+.025),.65+sheer(z)*.3,z];
        quad(brocade,p(a),p(b),q(b),q(a),0xffffff,i/5,(i+1)/5)
      }
    }
    const end=d>0?6.52:-6.72;
    for(let i=0;i<9;i++)quad(skin,at(-1,end,i),at(1,end,i),at(1,end,i+1),at(-1,end,i+1),rows[i][2]);
    box(jujube,0,.96+sheer(end)*.4,end,2*width(end),.12+sheer(end),.133);
    box(gold,0,.976+sheer(end),end,2*width(end)+.06,.032,.151)
  }
  // Raised sill, carved openwork side windows and the coffered painted soffit.
  const support=(x,z)=>{
    post(lacquer,x,2.133,z,.077,2.466);
    for(const [y,w,h,c] of [[.957,.115,.1,pine],[1.03,.111,.051,brass],[1.072,.09,.035,gold],[2.997,.084,.024,gold],[3.04,.087,.049,jade],[3.086,.092,.035,brass],[3.189,.102,.168,jujube]])
      post(c,x,y,z,w,h);
    for(let i=0;i<3;i++){
      box([brass,jade,ruby][i],x,3.194+.068*i,z,.205+i*.093,.071,.20+i*.087)
    }
  };
  for(const d of S){
    const x=1.41*d;
    // Structural beams and gilded bands wrap both sides of the cabin.
    for(const [y,w,h,c] of [[1.24,.091,.68,jujube],[.998,.139,.126,pine],[1.058,.15,.026,brass],
      [1.518,.141,.079,lacquer],[1.572,.171,.037,gold],[1.609,.188,.042,jujube],
      [3.082,.129,.065,jade],[3.134,.156,.032,brass],[3.228,.202,.156,ink],[3.321,.263,.046,jewel],[3.356,.288,.029,gold]])
       box(c,x,y,0,w,h,6.61);
    for(const z of [-3.3,-1.1,1.1,3.3]){
      support(x,z);
      if(d>0){
        box(jujube,0,3.302,z,3.56,.144,.171);
        box(gold,0,3.243,z,3.52,.022,.184);
        for(const e of S){
          const u=z+e*.087;
          quad(brocade,[-1.364,3.258,u],[1.364,3.258,u],[1.364,3.354,u],[-1.364,3.354,u],0xffffff,0,4)
        }
      }
      box(jade,x+d*.169,3.339,z,.444,.103,.238);
      box(gold,x+d*.357,3.339,z,.05,.115,.143)
    }
    for(const z of [-2.2,0,2.2]){
      for(const e of S){
        const X=x+e*.103;
        quad(brocade,[X,3.156,z-1.01],[X,3.156,z+1.01],[X,3.297,z+1.01],[X,3.297,z-1.01],0xffffff,0,2);
        const side=x+e*.052;
        quad(brocade,[side,1.078,z-1.013],[side,1.078,z+1.013],[side,1.46,z+1.013],[side,1.46,z-1.013]);
        // Gilded corner fretwork. The centre is unobstructed for the seated camera.
        const place=(u,y)=>[x,y,z+e*(1.021-u)];
        for(const [y,h,sign] of [[1.648,.302,1],[3.035,.425,-1]]){
          const points=[[0,h],[.123,h],[.123,h*.58],[.053,h*.58],[.053,h*.33],[.238,h*.33],[.238,h*.63],[.37,h*.63],[.37,0]];
          for(let j=1;j<points.length;j++){
            const pt=i=>place(points[i][0],y+sign*points[i][1]);
            beam(j<4?lacquer:brass,pt(j-1),pt(j),.019)
          }
          beam(lacquer,place(0,y+sign*(h+.08)),place(.49,y),.031);
          pearl(gold,...place(.123,y+h*.58*sign),.036)
        }
      }
      for(let i=-3;i<=3;i++){
        const a=i*.276;
        for(const e of S)beam(brass,[x,2.988,z+a],[x,3.053,z+a+e*.135],.016)
      }
      box(jade,x,2.992,z,.088,.034,2.057)
    }
    // Open fore and aft portals flanked by pierced panels.
    const z=3.3*d;
    for(const e of S){
      const X=e*1.14;
      box(pine,e*.84,2.073,z,.12,2.334,.146);
      box(brass,e*.792,2.073,z,.021,2.326,.16);
      box(ruby,X,1.201,z,.495,.60,.09);
      for(const y of [1.046,1.486,1.572,2.915,3.13])box(y===1.486?brass:jujube,X,y,z,.498,.045,.122);
      for(const i of [-1,1])box(jujube,X+i*.116,2.23,z,.026,1.371,.058);
      for(const y of [1.711,2.242,2.786])for(const sign of S)for(const side of S){
        beam(brass,[X+sign*.214,y,z],[X,y+.154*side,z],.012)
      }
      for(const t of S){
        let u=z+t*.048;quad(brocade,[X-.208,1.069,u],[X+.208,1.069,u],[X+.208,1.46,u],[X-.208,1.46,u])
      }
    }
    // 舱门横匾朝向看船人，正反两面各自正读。
    box(pine,0,3.408,d*3.537,1.34,.37,.102);
    box(brass,0,3.408,d*3.595,1.29,.351,.026);
    const W=.62*d,Z=d*3.612;
    quad(plaque,[-W,3.242,Z],[W,3.242,Z],[W,3.574,Z],[-W,3.574,Z])
  }
  box(pine,0,3.414,0,2.96,.073,6.69);
  const well=paint(512,512,(c,w,h)=>{
    c.fillStyle='#153e47';c.fillRect(0,0,w,h);
    c.strokeStyle='#ffcc75';c.lineWidth=5;c.strokeRect(15,15,482,482);
    c.translate(w*.5,h*.5);c.lineWidth=2;
    for(let i=0;i<8;i++){
      c.rotate(PI/4);c.beginPath();c.moveTo(0,88);c.bezierCurveTo(-70,88,-45,198,0,210);
      c.bezierCurveTo(45,198,70,88,0,88);c.stroke();lotus(c,0,145,.58)
    }
    lotus(c,0,0,1.46)
  },.61);
  for(let z=-2.2;z<3;z+=2.2){
    quad(well,[-1,3.37,z-1],[1,3.37,z-1],[1,3.37,z+1],[-1,3.37,z+1]);
    for(const d of S){
      box(jade,d*1.018,3.349,z,.072,.053,2.096);
      box(brass,d*1.018,3.322,z,.031,.018,2.071);
      box(jewel,0,3.35,z+d*1.016,2.092,.05,.078)
    }
  }
  // Carved bow and stern rails. Port and starboard both have an opening for boarding.
  function rail(x,z,X,Z,h,H){
    const dx=X-x,dz=Z-z,L=hypot(dx,dz),spec=(u,y)=>[x+dx*u,h+(H-h)*u+y,z+dz*u];
    for(const [y,w,c] of [[.128,.036,ruby],[.517,.037,jujube],[.559,.021,gold],[.601,.043,lacquer]])
      beam(c,spec(0,y),spec(1,y),w);
    const bays=max(1,Math.round(L/.68));
    for(let i=0;i<bays;i++){
      const pt=(u,y)=>spec((i+u+.5)/bays,y);
      for(const d of S){
        beam(ruby,pt(d*.421,.14),pt(d*.421,.519),.023);
        for(const e of S)beam(brass,pt(.285*d,.321),pt(0,.321+e*.166),.018)
      }
      pearl(gold,...pt(0,.321),.06,.074,.06)
    }
  }
  function railpost(x,y,z){
    box(jujube,x,y+.342,z,.104,.744,.104);
    box(jade,x,y+.073,z,.134,.155,.133);
    box(gold,x,y+.148,z,.14,.026,.14);
    box(brass,x,y+.671,z,.134,.055,.134);
    box(jade,x,y+.712,z,.148,.043,.148);
    pearl(gold,x,y+.786,z,.057,.081,.057)
  }
  for(const d of S){
    for(const run of [[-6.61,-6.24,-5.73,-4.64],[-3.45,-2.2,-1.1,0,1.1,2.2,3.45,4.65,5.48,6.02,6.41]]){
      const pos=z=>[d*(width(z)-.082),.924+sheer(z),z];
      run.forEach((z,i)=>{
        const [x,y]=pos(z);railpost(x,y,z);
        if(i){
          const [X,H,Z]=pos(run[i-1]);rail(X,Z,x,z,H,y)
        }
      })
    }
  }
  for(const z of [-6.61,6.41]){
    const w=width(z)-.082,y=.924+sheer(z);rail(-w,z,w,z,y,y)
  }
  // Serpentine gilt scrolls on the stem.
  for(const d of S){
    const a=t=>[d*(.16+.243*sin(t*PI)+.11*sin(t*PI*2)),1.42+.72*t,-6.755+.092*t];
    path(brass,.069,12,a);
    path(gold,.02,12,t=>{const p=a(t);p[2]-=.067;return p});
    pearl(gold,d*.16,2.156,-6.663,.082,.11,.081)
  }
  post(pine,0,1.747,-6.662,.092,.79);
  pearl(gold,0,2.12,-6.656,.109,.153,.11);
  // 四坡攒合，脊端和翼角起翘。每行筒瓦都有一个垂头瓦当。
  function roofpoint(d,end,t,u){
    const X=1.842*t,Z=2.273+1.575*t;
    const y=3.552+.777*(1-t)**2+.401*(t*abs(u))**5;
    return end?[X*u,y,Z*d]:[X*d,y,Z*u]
  }
  const glazed=varnish({side:T.DoubleSide,vertexColors:true},.66);
  for(const d of S)for(const end of [true,false]){
    const n=end?19:41,point=(t,u)=>roofpoint(d,end,t,u);
    for(let i=0;i<n;i++){
      let u=i*2/n-1,v=(i+1)*2/n-1;
      for(let j=0;j<8;j++){
        const t=j/8,b=(j+1)/8,a=point(t,u),p=point(b,u),q=point(b,v),r=point(t,v);
        quad(glazed,a,p,q,r,[slate,ink,0x1c3e4e][i%3]);
        if(i>0)beam(i%2?blue:0x3d7481,a,p,.033);
        if(j===4||j===6)beam(0x152f3c,p,q,.013)
      }
      const p=point(1,u),q=point(1,v);
      for(const [color,off,r] of [[pine,-.072,.086],[jade,-.133,.047],[gold,-.148,.014],[jewel,-.018,.037]]){
        const a=p.slice(),b=q.slice();a[1]+=off;b[1]+=off;
        if(r===.014){a[end?2:0]+=d*.044;b[end?2:0]+=d*.044}
        beam(color,a,b,r)
      }
      pearl(0x4a8887,...p,.064,.057,.065);
      p[end?2:0]+=.055*d;pearl(brass,...p,.025)
    }
  }
  for(const d of S){
    for(const e of S){
      for(const [col,r,height] of [[jade,.077,.034],[gold,.022,.107]]){
        path(col,r,12,t=>{
          const a=roofpoint(d,false,t,e);a[1]+=height;return a
        })
      }
      const tip=t=>[d*(1.822+.028*t),3.94+.309*t*t,e*(3.811+.207*t)];
      path(jade,.062,6,tip);path(gold,.022,6,t=>{
        const p=tip(t);p[1]+=.058;return p
      });
      pearl(gold,...tip(1),.057,.094,.057);
      for(const t of [.66,.78,.879]){
        const p=roofpoint(d,false,t,e);p[1]+=.155;
        pearl(brass,...p,.033,.076,.04)
      }
    }
    for(const [col,r,y] of [[jade,.094,4.333],[gold,.029,4.427]]){
      path(col,r,7,t=>[0,y+.078*t*t,d*(2.102+.44*t)])
    }
    pearl(jewel,0,4.463,2.507*d,.077,.132,.126);
    pearl(gold,0,4.589,2.506*d,.034,.049,.043)
  }
  beam(blue,[0,4.332,-2.105],[0,4.332,2.105],.097);
  beam(gold,[0,4.427,-2.105],[0,4.427,2.105],.03);
  for(let i=-8;i<=8;i++)beam(i%2?jewel:brass,[0,4.332,i*.237-.011],[0,4.332,i*.237+.011],.109);
  // Rounded silk lanterns with copper cage ribs, finials and hanging tassels.
  function lamp(x,y,z,k,high){
    const at=(u,h,v)=>[x+u*k,y+h*k,z+v*k];
    if(high){
      const end=abs(z)>3.3,t=end?(abs(z)-2.273)/1.575:abs(x)/1.842;
      const u=end?abs(x)/(t*1.842):abs(z)/(2.273+t*1.575);
      beam(brass,[x,roofpoint(1,end,t,u)[1]-.004,z],at(0,.321,0),.014)
    }
    else post(pine,x,y-.283*k,z,.057*k,.159*k);
    for(const d of S){
      post(jujube,...at(0,d*.274,0),.136*k,.081*k);
      post(gold,...at(0,d*.244,0),.148*k,.019*k);
      post(brass,...at(0,d*.323,0),.094*k,.036*k)
    }
    // Rounded paper bands are shaded by distance from the light within.
    const profile=t=>[.207*cos(t),.304*sin(t)];
    const L=14;
    for(let i=0;i<L;i++){
      const a=i*TAU/L,b=(i+1)*TAU/L;
      const p=(t,a,f=1)=>{const [r,h]=profile(t);return at(cos(a)*r*f,h,sin(a)*r*f)};
      for(let j=0;j<6;j++){
        const t=(j/3-1)*.994,q=((j+1)/3-1)*.994;
        quad(paper,p(t,a),p(q,a),p(q,b),p(t,b),[0xff671e,0xffaf40,0xffdd86,0xffdb7d,0xffa639,0xff6822][j]);
        if(i%2===0)beam(0xaa4316,p(t,a,1.012),p(q,a,1.012),.0076*k)
      }
    }
    if(high){
      pearl(gold,...at(0,-.388,0),.045*k,.056*k,.045*k);
      piece('t',ruby,...at(0,-.535,0),.042*k,.211*k,.042*k);
      post(amber,...at(0,-.466,0),.037*k,.032*k)
    }else pearl(gold,...at(0,.388,0),.046*k,.077*k,.046*k);
    lights.push(x,y,z)
  }
  const paper=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
  for(const d of S)for(const e of S){
    lamp(1.493*d,2.864,3.617*e,1.092,true);
    lamp(1.697*d,2.876,1.1*e,.74,true);
    const z=e>0?6.02:-5.73,x=(width(z)-.082)*d;
    lamp(x,2.008+sheer(z),z,.76,false)
  }
  // Single, depth-tested batch of warm aureoles shared by the twelve lights.
  const halo=document.createElement('canvas');halo.width=halo.height=128;
  const c=halo.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  for(const [t,v] of [[0,1],[.12,.89],[.23,.47],[.48,.14],[.74,.044],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+v+')');
  c.fillStyle=g;c.fillRect(0,0,128,128);
  const glow=new T.BufferGeometry();glow.setAttribute('position',new T.Float32BufferAttribute(lights,3));
  const points=new T.Points(glow,new T.PointsMaterial({map:new T.CanvasTexture(halo),color:0xff8b2d,size:3.51,
    sizeAttenuation:true,depthWrite:false,blending:T.AdditiveBlending,transparent:true,opacity:.53}));
  points.renderOrder=2;root.add(points);
  for(const [m,{p,color,idx,uv}] of skins){
    const geometry=new T.BufferGeometry();
    for(const [name,a,n] of [['position',p,3],['color',color,3],['uv',uv,2]])
      geometry.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,m);mesh.receiveShadow=m!==paper;root.add(mesh)
  }
  for(const {id,m,list} of batches.values()){
    const mesh=new T.InstancedMesh(shapes[id],m,list.length);
    list.forEach(([mat,col],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,col)});
    mesh.receiveShadow=true;root.add(mesh)
  }
  return root
}
