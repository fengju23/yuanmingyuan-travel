// 望月阁 · 海上生明月。画心与框沿共用同一组海棠式轮廓。
function makeMoonDial12(T){
  const root=new T.Group(),{cos,sin,PI,max,min}=Math,tau=2*PI,U=4.5/1536;
  root.name='海上生明月';
  // Work in units of the silk, with the pole of the dial at the origin.
  const bord=[[0,-506],[164,-506],[194,-476],[481,-476],[503,-454],[603,-454],
    [603,-434],[624,-434],[624,-410]];
  for(let i=1;i<=14;i++)bord.push([736-112*cos(i*PI/28),-410+112*sin(i*PI/28)]);
  bord.push([736,-209],[716,-189],[716,-145],[757,-104],[757,0]);
  function reflect(i){
    for(const a of bord.slice(1,-1).reverse()){const b=a.slice();b[i]*=-1;bord.push(b)}
  }
  for(const [x,y] of bord.slice(0,-1).reverse())bord.push([x,-y]);
  reflect(0);
  const silk=document.createElement('canvas');
  silk.width=1536;silk.height=1024;
  const g=silk.getContext('2d');
  g.translate(768,512);g.lineCap='round';g.lineJoin='round';
  let seed=973;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  const gold='#f2cc83',bone='#fff1bb',ink='#103146';
  function gradient(a,b,...colors){
    const G=g.createLinearGradient(0,a,0,b);
    colors.forEach((c,i)=>G.addColorStop(i/(colors.length-1),c));return G
  }
  function paint(p,c,s,w=2){
    if(c){g.fillStyle=c;g.fill(p)}
    if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}
  }
  function brush(d,...args){paint(new Path2D(d),...args)}
  function dot(x,y,r,...args){const p=new Path2D();p.arc(x,y,r,0,tau);paint(p,...args)}
  function line(x,y,X,Y,c,w=2){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function local(x,y,w,h,draw){
    g.save();g.translate(x,y);g.scale(w,h);draw();g.restore()
  }
  function outline(s){
    const p=new Path2D();
    bord.forEach(([x,y],i)=>i?p.lineTo(x*s,y*s):p.moveTo(x*s,y*s));p.closePath();return p
  }
  g.fillStyle=gradient(-472,322,'#081d37','#113c58','#246772','#71b2a1','#ffd394');
  g.fillRect(-768,-512,1536,1024);
  const halo=g.createRadialGradient(0,0,175,0,0,518);
  halo.addColorStop(0,'#fff4afaa');halo.addColorStop(.4,'#f2ce6e3d');halo.addColorStop(1,'#f5cf7600');
  dot(0,0,518,halo);
  for(let i=0;i<164;i++){
    const x=rand()*1460-730,y=rand()*540-470,r=rand()*2+.65;
    dot(x,y,r,i%3?bone:gold);
    if(i%7===0)local(x,y,r,r,()=>brush('M0 -6Q0 0 4 0Q0 0 0 6Q0 0 -4 0Q0 0 0 -6Z',bone,bone,.55))
  }
  // Constellations, gossamer cloud bands and the vermilion dots of the ecliptic.
  for(const pts of [[[-545,-216],[-531,-264],[-475,-292],[-451,-245],[-394,-251],[-348,-234],[-315,-193]],
                     [[348,-226],[423,-256],[467,-210],[492,-264],[545,-239]]]){
    const l=pts[0][0]<0?4:pts.length;
    if(l===4)line(...pts[0],...pts[3],'#ffd686c0');
    for(let i=0;i<pts.length;i++){
      if(i)line(...pts[i-1],...pts[i],'#ffd686c0',1.4);
      dot(...pts[i],8,null,'#f2cc83bb',1.2);dot(...pts[i],3.6,bone)
    }
  }
  function cloud(x,y,s){
    local(x,y,s,Math.abs(s),()=>{
      brush('M-169 17L-74 14Q-83 -8 -52 -9C-37 -48 9 -40 13 -14Q51 -39 63 -6Q96 -11 89 9L167 13L52 18Q27 17 26 29H-43L-30 19Z',
        '#41717b',gold,2.4);
      brush('M-52 4C-52 -20 -16 -22 -16 -4C-16 14 -41 12 -36 -1M-20 18Q-6 1 8 3T37 -1L48 -7M-91 30H-58M-34 40H69M36 28H117',
        null,bone,2)
    })
  }
  cloud(-581,-139,.85);cloud(-296,-343,-.79);cloud(523,-347,.75);cloud(369,-139,-.73);
  // The rotating month band sits above these fine painted sun rays.
  for(let i=0;i<112;i++){
    const a=tau*i/112,r=i%4?284:302;
    line(cos(a)*236,sin(a)*236,cos(a)*r,sin(a)*r,'#ffd67e73',i%4?1.1:2.25);
    if(i%4===0)dot(cos(a)*309,sin(a)*309,3.1,gold)
  }
  dot(0,0,277,null,'#fdd998cc',1.5);
  dot(0,0,247,'#112c46',gold,3);
  dot(0,0,218,null,'#ffe4a0',3);
  // Mineral pigments in successive ranges. Use the same strokes for mountain spines and reflected hills.
  function ridge(peaks,top,bottom,tint){
    const points=[];
    for(let i=1;i<peaks.length;i++){
      const [x,y]=peaks[i-1],[X,Y]=peaks[i],steps=Math.ceil(Math.hypot(X-x,Y-y)/13);
      for(let j=0;j<steps;j++){
        const a=j/steps;
        points.push([x+(X-x)*a,y+(Y-y)*a+sin(a*PI)*(sin(a*8)*5+(rand()-.5)*11)])
      }
    }
    points.push(peaks[peaks.length-1]);
    const p=new Path2D();p.moveTo(-768,335);
    for(const xy of points)p.lineTo(...xy);
    p.lineTo(768,335);p.closePath();
    paint(p,gradient(-72,310,top,bottom),tint,2);
    g.save();g.clip(p);
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i],dx=15+rand()*29,r=25+rand()*110;
      const edge=new Path2D();edge.moveTo(x,y);
      edge.quadraticCurveTo(x+dx*.3,y+r*.3,x+dx,y+r);
      edge.lineTo(x-7,y+r*.54);edge.closePath();
      paint(edge,i%3?'#152d471f':'#dcebc82b');
      if(i%3===0)line(x,y+4,x+dx*.4,y+r*.48,'#ffde9596',1.2)
    }
    g.restore()
  }
  const shore=279;
  g.save();g.beginPath();g.rect(-768,-512,1536,512+shore);g.clip();
  ridge([[-768,-100],[-683,-58],[-590,-94],[-553,-62],[-511,-80],[-435,-13],[-405,0],[-367,-27],
    [-309,76],[-267,88],[-226,163],[-183,197],[-136,231],[-115,266],[0,290],[106,262],[177,211],
    [228,186],[274,96],[301,119],[349,48],[415,7],[454,-34],[482,14],[528,-39],[570,-110],[648,-64],[705,-146],[768,-51]],
    '#53a0a2','#c4cfaa','#e8d48c');
  ridge([[-768,35],[-690,-4],[-537,103],[-462,9],[-371,115],[-340,109],[-292,182],[-241,167],
    [-176,251],[-72,285],[111,286],[178,268],[281,199],[335,111],[376,121],[405,66],[441,63],
    [563,162],[661,32],[768,5]],'#287a7c','#489488',gold);
  cloud(-488,113,1.3);cloud(407,172,-.97);
  ridge([[-768,104],[-649,54],[-550,176],[-514,149],[-486,145],[-434,200],[-395,168],[-336,209],
    [-268,221],[-189,290],[140,314],[290,248],[360,223],[403,214],[508,244],[602,111],[612,138],[686,52],[768,118]],
    '#2a7579','#123853',gold);
  // A two-storey belvedere with upturned roofs, distant pine sprays and a landing.
  local(402,216,1,1,()=>{
    for(let i=0;i<2;i++)local(0,-i*48,1-.23*i,1,()=>{
      for(let n=-2;n<=2;n++){
        line(16*n,0,16*n,-39,'#6b3027',5);line(16*n,0,16*n,-39,'#ffc26d',2);
        if(n<2)line(16*n+8,-11,16*n+8,-33,'#ffe594',9)
      }
      brush('M-61 -51 Q-41 -37 -19 -59 L0 -74L18 -59 Q43 -38 61 -51 Q51 -34 27 -36 H-27Q-51 -34 -61 -51Z',ink,gold,2.6);
      line(-42,-2,42,-2,gold,4);line(-42,-10,42,-10,gold,1.6)
    });
    line(0,-118,0,-134,gold,3);dot(0,-134,4,gold)
  });
  function pine(x,y,r,s){
    local(x,y,s*r,r,()=>{
      brush('M0 0L-8 -26L-6 -51L-16 -76M-7 -45L19 -61M-7 -31L-38 -55',null,'#203243',8);
      brush('M0 0L-8 -26L-6 -51L-16 -76M-7 -45L19 -61M-7 -31L-38 -55',null,'#efbb75',1.9);
      for(const [x0,y0,r0] of [[-32,-49,21],[20,-64,27],[-16,-81,30]]){
        local(x0,y0,r0/30,r0/30,()=>{
          brush('M-44 0Q-29 -21 -15 -13 Q-4 -34 13 -17 Q31 -20 43 0 Q14 6 -44 0Z','#104649',gold,1.8);
          for(let i=0;i<20;i++){
            const a=-30+rand()*60,b=-rand()*10;
            line(a,b,a+rand()*5-2,b-3,'#87b48a',1.5)
          }
        })
      }
    })
  }
  pine(-541,198,1.7,1);pine(-493,220,.92,-1);pine(-339,221,.68,1);pine(329,237,.63,1);pine(518,248,1.27,-1);
  g.restore();
  g.fillStyle=gradient(shore,490,'#3b8b8e','#15596e','#0c324e','#0b2c41');g.fillRect(-768,shore,1536,246);
  for(let i=0;i<395;i++){
    const x=rand()*1460-730,y=shore+rand()*190;
    line(x,y,x+rand()*53+3,y,i%3?'#7accca99':'#f0c381a0',.7+rand()*1.8)
  }
  line(-710,shore,710,shore,'#ffe6a7',3);
  function lotus(x,y,r){
    local(x,y,r,r,()=>{
      for(let i=-4;i<=4;i++)local(0,0,1,1,()=>{
        g.rotate(i*.33);
        brush('M0 0C-22 -9 -24 -39 0 -64C24 -39 22 -9 0 0Z',
          gradient(-64,0,'#ffddad','#ea8175','#983f46'),bone,2);line(0,-4,0,-54,'#ffecc1aa',1.4)
      });
      brush('M-38 -3Q0 15 38 -3M-82 6H82M-55 14H40',null,gold,2)
    })
  }
  for(const s of [-1,1])local(0,0,s,1,()=>{
    for(let i=0;i<5;i++){
      const x=376+rand()*201,y=335+rand()*56;
      local(x,y,.75+rand()*.32,.8,()=>{
        brush('M-66 0C-60 -38 42 -32 62 -10L26 -7L71 -1Q19 23 -66 0Z','#226663',gold,1.9);
        for(let n=-4;n<=4;n++)line(0,0,56*sin(n*.65),-20*cos(n*.65),'#b8ca85',1)
      })
    }
    lotus(321,382,.63);lotus(477,338,1.05);
    cloud(578,259,-.86)
  });
  for(const [a,w,c] of [[.919,10,'#5e3930'],[.919,5,gold],[.908,2,bone],[.89,2,'#dfaa5a']])paint(outline(a),null,c,w);
  for(const s of [-1,1])local(0,0,s,1,()=>{
    for(const h of [-1,1])local(0,0,1,h,()=>{
      brush('M586 352Q593 275 633 262M552 377H574V357H599V331H621V306H644V240H626V282H637',
        null,gold,3.5);
      dot(578,315,6,gold);
    });
    for(let j=0;j<15;j++)dot(212+j*15,-391,j%3===0?3.6:1.8,gold)
  });
  const map=new T.CanvasTexture(silk);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const seconds={value:0},phase={value:0};
  const mural=new T.MeshBasicMaterial({map,toneMapped:false});
  // The terminator is the projected ellipse on a waxing sphere. No per-frame silk upload.
  mural.onBeforeCompile=shader=>{
    shader.uniforms.phase12=phase;shader.uniforms.dialClock=seconds;
    shader.fragmentShader='uniform float phase12,dialClock;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 dialPos=(vMapUv-.5)*vec2(1536.,1024.);
      float dialR=length(dialPos),wax=(.112+.888*phase12/3.);
      if(dialR<218.){
        vec2 p=dialPos/212.;
        float widthAtY=sqrt(max(.0,1.-p.y*p.y));
        float sun=smoothstep(-.012,.012,p.x-(1.-2.*wax)*widthAtY);
        float stone=sin(9.*p.x+sin(9.*p.y))*.026+cos(16.*p.y+sin(15.*p.x))*.019;
        vec3 shadow=vec3(.011,.046,.089)+vec3(.011,.034,.051)*pow(dialR/218.,5.);
        vec3 glow=mix(vec3(1.,.955,.701),vec3(1.,.611,.267),pow(dialR/215.,3.));
        vec3 sphere=mix(shadow,glow,sun)+stone*(.08+sun);
        diffuseColor.rgb=mix(diffuseColor.rgb,sphere,1.-smoothstep(211.,213.,dialR));
      }
      float crescentLight=.24*wax+.18*pow(wax,5.)+.024*sin(dialClock*1.45);
      float rim=max(.0,1.-abs(dialR-220.)/147.);
      diffuseColor.rgb+=vec3(.96,.62,.24)*crescentLight*rim*rim;
      if(dialPos.y< -281. && dialPos.y> -431.){
        float h=-dialPos.y-281.;
        float dx=dialPos.x+11.*sin(h*.33+dialClock)+27.*sin(h*.16+1.5*dialClock);
        float beam=1.-smoothstep(.06,.84,abs(dx)/(103.+h*.7));
        float wave=sin(h*.6-dialClock*2.1+.44*sin(dx*.039+h*.12))+sin(h*1.32+.43*dialClock+sin(h*.33+dx*.024))*.58;
        float mask=1.-smoothstep(115.,149.,h);
        diffuseColor.rgb+=vec3(.97,.64,.19)*mask*beam*(.18+smoothstep(.11,.7,wave))*wax*wax;
      }`);
  };
  function surface(p,idx,mat,colors,uv){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);
    if(colors)geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    if(uv)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const obj=new T.Mesh(geo,mat);root.add(obj);return obj
  }
  const p=[0,0,.085],idx=[],uv=[.5,.5];
  bord.forEach(([x,y],k)=>{
    p.push(U*x,-U*y,.085);uv.push(.5+x/1536,.5-y/1024);idx.push(0,1+(k+1)%bord.length,k+1)
  });
  surface(p,idx,mural,null,uv);
  // Brass slips, laid jade, and a motorised star ring occupy two draw calls.
  const enamel=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false});
  function relief(){
    const p=[],idx=[],c=[],color=new T.Color();
    function band(path,layers){
      let offset=p.length/3,n=path.length;
      for(let k=0;k<layers.length;k++){
        const [r,z,tone]=layers[k];color.set(tone);
        path.forEach(([x,y],i)=>{
          const f=.85+.14*cos(i*tau/n*3+.7);
          p.push(U*x*r,U*y*r,z);c.push(color.r*f,color.g*f,color.b*f);
          if(!k)return;
          const a=offset+(k-1)*n+i,b=offset+(k-1)*n+(i+1)%n;
          idx.push(a,b,b+n,b+n,a+n,a)
        })
      }
    }
    function gem(x,y,z,a,w,h,tone){
      const offset=p.length/3;
      color.set(tone);
      for(const [u,v,d,f] of [[0,0,10,1.3],[-w,0,0,.7],[0,h,0,.99],[w,0,0,.52],[0,-h,0,.44]]){
        p.push(U*(x+u*cos(a)-v*sin(a)),U*(y+v*cos(a)+u*sin(a)),z+U*d);
        c.push(color.r*f,color.g*f,color.b*f)
      }
      for(let i=0;i<4;i++)idx.push(offset,offset+1+i,offset+1+(i+1)%4)
    }
    return {band,gem,finish:()=>surface(p,idx,enamel,c)}
  }
  const carving=relief(),round=Array.from({length:128},(_,i)=>[cos(tau*i/128),sin(tau*i/128)]);
  carving.band(bord,[[1,.003,0x401e1e],[1,.073,0x773029],[.992,.116,0xf0b15e],[.978,.123,0xffedac],
    [.968,.13,0x8d5427],[.953,.119,0x306a66],[.94,.122,0x164d53],[.936,.13,0xeab367],[.929,.14,0xffda8f],[.923,.084,0x7f402a]]);
  for(const i of [-1,1]){
    for(let j=-2;j<=2;j++){
      carving.gem(722*i,j*30,.147,PI/2,12,j===0?22:14,0xffc67a);
      carving.gem(35*j,472*i,.147,0,14,j===0?21:12,0xffdb89)
    }
  }
  carving.band(round,[[218,.087,0xaf763d],[221,.142,0xf7cb73],[224,.162,0xffefbd],[229,.152,0x8d5126],
    [241,.151,0x123343],[246,.164,0xf6cd79],[249,.161,0xffdc94],[251,.092,0x8e5529]]);
  carving.finish();
  const stars=relief();
  for(let i=0;i<72;i++){
    const a=i*tau/72,m=i%6===0;
    stars.gem(235*cos(a),235*sin(a),.167,a,m?21:6,m?9:4,m?0xfed584:0x7fdad3);
    if(m)stars.gem(235*cos(a),235*sin(a),.208,a,10,5,0xd54731)
  }
  const ring=stars.finish();
  // White cranes in bas-relief. Their wing joints flex through the stroke; the
  // primaries fan out on the downbeat and fold close on the recovery stroke.
  function crane(){
    const points=[],faces=[],colors=[],joints=[],color=new T.Color();
    const black=0x172d3c,white=0xfff9dc,cream=0xf8d590;
    function polygon(tone,z,path,wing=0){
      const base=points.length/3;color.set(tone);
      for(let i=0;i<path.length;i+=2){
        const x=path[i],y=path[i+1];
        points.push(x*U,y*U,z*U);colors.push(color.r,color.g,color.b);
        if(wing)joints.push([points.length/3-1,x,y,z,wing]);
        if(i>2)faces.push(base,base+i/2-1,base+i/2)
      }
    }
    function feather(s){
      const z=6*s;
      polygon(s>0?white:0xe3b989,z,[-24,0,-32,47,8,74,24,29,17,-3],s);
      for(let i=0;i<8;i++){
        const x=5-7*i,y=65-i*3,X=7-11*i,Y=99-i*5;
        polygon(black,z+1,[x-4,y-4,X-6,Y-8,X,Y,x+5,y],s);
        polygon(i%2===0?white:0xf0e8c3,z+2,[x-7,y-29,X+1,Y-19,x+5,y+3,x+12,y-24],s)
      }
    }
    feather(-1);
    polygon(black,-2,[-25,1,-104,-2,-106,-5,-28,-4]);
    polygon(black,-2,[-25,0,-92,-10,-92,-13,-28,-6]);
    polygon(black,0,[-13,2,-64,11,-45,-1,-57,-9,-12,-6]);
    polygon(white,1,[-53,2,-21,12,18,11,36,5,24,-7,-8,-12]);
    polygon(cream,2,[-49,1,-9,-11,22,-6,1,-5]);
    polygon(black,2,[18,-7,24,6,62,12,75,19,82,13,58,4]);
    polygon(white,3,[21,2,25,9,62,16,71,15,48,9]);
    polygon(black,3,[64,12,69,21,82,20,88,15,81,10]);
    polygon(0xd43f25,4,[68,19,72,24,81,23,84,19]);
    polygon(white,5,[71,14,72,18,77,17,76,13]);
    polygon(0xdf8743,5,[83,16,114,10,84,12]);
    feather(1);
    const bird=surface(points,faces,enamel,colors),attr=bird.geometry.attributes.position;
    bird.position.z=.28;
    function glide(t,x,y,z,s,k){
      bird.position.set(U*x,U*y,z);bird.scale.setScalar(s);
      bird.rotation.z=.045*sin(.81*t+k);
      const beat=sin(t*3.2+k);
      for(const [i,x0,y0,z0,wing] of joints){
        const arm=sin(beat*1.14+.13+wing*.14),tip=max(0,y0-49);
        const sweep=sin(beat*1.14-.37*cos(t*3.2+k)+.13+wing*.14);
        attr.setXYZ(i,U*(x0-4*wing+.22*tip*(beat-1)),U*((y0-tip)*arm+tip*sweep),
          U*(z0+wing*y0*.14*(1-arm*arm)))
      }
      attr.needsUpdate=true
    }
    return {bird,glide}
  }
  const cranes=[crane(),crane()];
  function frame(time,progress){
    const fill=max(0,min(3,progress));
    phase.value=fill;seconds.value=time;
    ring.rotation.z=fill*PI/6+.025*sin(.36*time);
    const f=max(0,min(1,(fill-2.72)/.28));
    for(let i=0;i<cranes.length;i++){
      const {bird,glide}=cranes[i];
      bird.visible=f>.001;
      if(!bird.visible)continue;
      const u=(time*.067+.54-i*.128)%1;
      const size=min(1,8*u,8*(1-u))*(i?.63:.92)*f;
      glide(time,-545+1090*u,58+127*sin(PI*u)+48*sin(u*tau+.6)-91*i,.283+i*.038,size,2.15*i)
    }
  }
  frame(0,0);
  return {root,frame}
}
