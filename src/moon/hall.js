// 望月阁。长面朝 +Z，地板顶 y=0，外廊接正南隔扇。
function makeMoonHouse12(T){
  const root=new T.Group(),leaves=[],bins=new Map(),sheets=new Map();
  root.name='蓬岛瑶台 · 望月阁';
  const {PI,cos,sin,sqrt,max,min,abs}=Math,TAU=2*PI,S=[-1,1];
  const C={ox:0x73271a,red:0xb7371a,ver:0xdd5223,dark:0x441e18,brass:0xcb8737,gold:0xffcf71,
    green:0x146362,cold:0x133547,blue:0x265674,sea:0x4ca390,teal:0x24807f,stone:0xd9c7ae};
  const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),tmp=new T.Object3D();
  const geo={b:new T.BoxGeometry(),c:new T.CylinderGeometry(1,1,1,12),
    r:new T.CylinderGeometry(1,1,1,5,1,true),p:new T.SphereGeometry(1,6,4),
    o:new T.TorusGeometry(1,.029,5,40),d:new T.CylinderGeometry(1,1,1,36)};
  // Keep blue-green paint legible in the moonlight; use the actual pattern as bounce colour.
  const moon={value:0};
  function varnish(options={}){
    const m=new T.MeshLambertMaterial(options);
    m.onBeforeCompile=sh=>{
      sh.uniforms.moonBounce=moon;
      sh.fragmentShader='uniform float moonBounce;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.155,.138,.12),vec3(.59,.46,.36),moonBounce);');
    };
    m.customProgramCacheKey=()=>'moonHouse12';return m
  }
  const wood=varnish(),enamel=varnish({vertexColors:true,side:T.DoubleSide}),lit=new T.MeshBasicMaterial();
  let owner=root;
  function part(k,col,x,y,z,w,h,d,rot=0,m=wood){
    const tag=owner.id+'_'+m.id+'_'+k;
    if(!bins.has(tag))bins.set(tag,{owner,k,m,items:[]});
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(typeof rot==='number')tmp.rotation.set(0,rot,0);else tmp.quaternion.copy(rot);
    tmp.updateMatrix();bins.get(tag).items.push([tmp.matrix.clone(),new T.Color(col)])
  }
  const axis=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  const box=(...a)=>part('b',...a),post=(c,x,y,z,r,h,m)=>part('c',c,x,y,z,r,h,r,0,m),
    bead=(c,x,y,z,r,h=r,d=r,m)=>part('p',c,x,y,z,r,h,d,0,m);
  function stick(c,p,q,r,b=false){
    const a=V(...p),d=V(...q).sub(a),len=d.length();if(len<.001)return;
    a.addScaledVector(d,.5);part(b?'b':'r',c,a.x,a.y,a.z,r,len+.005,r,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
  }
  function face(m,a,b,c,d,color=0xffffff,repeat=1){
    if(!sheets.has(m))sheets.set(m,{pts:[],rgb:[],uv:[],idx:[]});
    const {pts,rgb,uv,idx}=sheets.get(m),i=pts.length/3,t=new T.Color(color);
    for(const p of [a,b,c,d]){pts.push(...p);rgb.push(t.r,t.g,t.b)}
    uv.push(0,0,repeat,0,repeat,1,0,1);idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function paint(w,h,fn,bright=false){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;fn(canvas.getContext('2d'),w,h);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
    const params={map,side:T.DoubleSide,vertexColors:true};
    return bright?new T.MeshBasicMaterial(params):varnish(params)
  }
  function grad(g,h,...colors){
    const fill=g.createLinearGradient(0,0,0,h);
    colors.forEach((col,i)=>fill.addColorStop(i/(colors.length-1),col));g.fillStyle=fill
  }
  function lotus(g,x,y,r,n=8){
    g.save();g.translate(x,y);g.scale(r/60,r/60);
    for(let j=0;j<2;j++){
      g.rotate(PI/n);g.lineWidth=2.6;g.strokeStyle='#ffda88';
      g.fillStyle=j?'#b43a1b':'#56afa4';
      for(let i=0;i<n;i++){
        g.rotate(TAU/n);g.beginPath();g.moveTo(0,4);
        g.bezierCurveTo(-6,18,-26,41,0,58);g.bezierCurveTo(26,41,6,18,0,4);g.fill();g.stroke()
      }
      g.scale(.64,.64)
    }
    g.fillStyle='#ffcd72';g.beginPath();g.arc(0,0,22,0,TAU);g.fill();g.restore()
  }
  function cloud(g,x,y,k){
    g.save();g.translate(x,y);g.scale(k,abs(k));g.lineWidth=4;g.strokeStyle='#f8ce80';
    g.beginPath();g.moveTo(-105,18);g.bezierCurveTo(-53,9,-3,31,34,-9);
    g.bezierCurveTo(70,-56,-15,-50,6,-10);g.bezierCurveTo(10,-2,29,-8,20,-18);
    g.moveTo(-44,15);g.bezierCurveTo(-82,-26,-22,-46,-29,-13);g.bezierCurveTo(-31,-7,-38,-10,-40,-14);
    g.moveTo(8,10);g.bezierCurveTo(46,28,75,9,84,-17);g.stroke();g.restore()
  }
  const board=paint(1024,320,(g,w,h)=>{
    grad(g,h,'#0c2132','#164553','#0b2130');g.fillRect(0,0,w,h);
    g.strokeStyle='#ffd787';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);g.lineWidth=2;g.strokeRect(22,22,w-44,h-44);
    for(const s of S){
      lotus(g,512+s*414,160,52);
      for(const a of S){const x=512+s*446,y=160+a*97;g.strokeRect(x-18,y-18,36,36)}
    }
    g.textAlign='center';g.textBaseline='middle';g.font='bold 220px KaiTi, STKaiti, "Noto Serif SC", serif';
    g.shadowColor='#140d04';g.shadowOffsetX=4;g.shadowOffsetY=9;g.shadowBlur=7;
    grad(g,h,'#d38b34','#fff1a8','#e3a43b');
    [...'望月阁'].forEach((ch,i)=>g.fillText(ch,512+(i-1)*232,168))
  },true);
  const band=paint(640,112,(g,w,h)=>{
    grad(g,h,'#184963','#13736e','#133550');g.fillRect(0,0,w,h);
    for(const s of S){
      g.fillStyle='#f5c978';g.fillRect(0,55+s*51,w,3);
      g.fillStyle='#8bc7b4';g.fillRect(0,54+s*44,w,4);
      cloud(g,320+s*165,60,-s*1.14);
      g.fillStyle='#227a68';g.beginPath();g.moveTo(320,8);g.lineTo(320+s*74,56);g.lineTo(320,104);
      g.strokeStyle='#b6dabb';g.lineWidth=3;g.fill();g.stroke()
    }
    lotus(g,320,56,45);lotus(g,0,56,24);lotus(g,640,56,24)
  });
  const timber=paint(1024,128,(g,w,h)=>{
    grad(g,h,'#8f4b2a','#c5824b','#b26b38','#d09054','#9b542b');g.fillRect(0,0,w,h);
    for(let i=0;i<245;i++){
      const x=i*229%1277-250,y=i*167%127;
      g.lineWidth=1+i%4*.37;g.strokeStyle=i%4?'#65331b36':'#ffde8633';
      g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+102,y+sin(i)*9,x+186,y-3,x+309,y);g.stroke()
    }
    g.strokeStyle='#743918';g.lineWidth=4;g.strokeRect(0,0,w,h)
  });
  const coffer=paint(512,512,(g,w,h)=>{
    g.fillStyle='#124255';g.fillRect(0,0,w,h);
    g.translate(256,256);
    for(let i=0;i<4;i++){
      g.rotate(PI/2);g.strokeStyle='#e3af58';g.lineWidth=10;
      g.beginPath();g.moveTo(-227,-227);g.lineTo(227,-227);g.stroke();
      cloud(g,-53,-152,1.56);lotus(g,-166,-166,39)
    }
    for(let j=0;j<16;j++){
      g.rotate(PI/8);g.fillStyle='#429883';g.fillRect(-9,83,18,48)
    }
    lotus(g,0,0,108)
  });
  // Long staggered boards with subtly shaded edges along the walls.
  box(C.dark,0,-.115,0,13.4,.21,9.42);
  for(let i=0;i<24;i++){
    const z=-4.5+i*.375;
    for(let j=0;j<5;j++){
      const x=max(-6.5,-6.5+3.25*j-(i%3)*1.04),u=min(6.5,-6.5+3.25*(j+1)-(i%3)*1.04);
      if(u>x)face(timber,[x,0,z+.375],[u,0,z+.375],[u,0,z],[x,0,z],i===0||i===23?0xd4b597:[0xf7ecd1,0xffebcd,0xe5c8af,0xfff9e1][(i*7+j*3)%4])
    }
  }
  // Curved moon windows with fretwork spandrels. No glass across the sight line.
  function windowBay(angle,x,z,w,round){
    const A=cos(angle),B=sin(angle),at=(u,y,d)=>[x+A*u+B*d,y,z-B*u+A*d];
    const slat=(c,u,y,d,l,h,b)=>box(c,...at(u,y,d),l,h,b,angle);
    const W=w/2;
    slat(C.ox,0,.456,0,w,.9,.153);slat(C.dark,0,.115,0,w,.23,.245);
    slat(C.red,0,.9,0,w,.119,.27);slat(C.brass,0,.852,0,w,.027,.274);
    slat(C.ox,0,3.762,0,w,.146,.264);slat(C.brass,0,3.692,0,w,.026,.21);
    const cells=Math.max(3,Math.round(w/.87));
    for(let j=0;j<cells;j++){
      const u=(j+.5)*w/cells-W;
      slat(C.red,u,.534,0,w/cells-.064,.475,.18);
      slat(C.ox,u,.534,0,w/cells-.157,.374,.2);
      for(const s of S)slat(C.brass,u,.535+s*.167,0,w/cells-.175,.01,.207);
      for(const [k,col] of [[.214,C.brass],[.169,C.teal],[.093,C.gold]])part('b',col,...at(u,.534,0),k,k,.22-.1*k+.009,axis(0,angle,PI/4))
    }
    if(round){
      const y=2.324;
      for(const [r,k,col] of [[1.347,.77,C.dark],[1.30,.9,C.red],[1.25,.95,C.red],[1.205,1,C.gold]])
        part('o',col,...at(0,y,0),r,r,k*3.3,angle);
      for(const s of S){
        for(let i=0;i<14;i++){
          const u=(i+.5)*W/14,dy=sqrt(max(0,1.353**2-u*u));
          for(const e of S)slat(C.ox,s*u,y+e*(1.372+dy)/2,0,.037,1.382-dy,.065)
        }
        for(let i=0;i<9;i++){
          const h=i*.147,l=sqrt(1.36**2-h*h);
          for(const e of S)if(i||e>0)slat(C.red,s*(W+l)*.5,y+e*h,0,W-l,.035,.069)
        }
      }
    }else{
      const n=Math.round(w/.59);
      for(let j=0;j<n;j++){
        const a=j*w/n-W,b=a+w/n,u=(a+b)/2;
        slat(C.ox,a,2.32,0,.052,2.737,.094);
        for(const s of S){
          const y=2.32+s*.95;
          slat(C.red,u,y,0,.034,.789,.071);
          for(const e of S)for(const d of S)stick(C.ox,at(u+.19*e,y,0),at(u,y+.21*d,0),.031,true)
        }
      }
      for(const s of S)for(const y of [.542,.642,1.208])slat(C.red,0,2.32+s*y,0,w,.042,.093)
    }
  }
  for(const s of S){
    windowBay(0,4.28*s,4.5,4.36,false);
    windowBay(PI,4.53*s,-4.5,3.88,true);
    for(const z of [-2.25,2.25])windowBay(s*PI/2,6.5*s,z,4.45,true)
  }
  box(C.cold,0,2.28,-4.5,5.13,4.56,.193);
  box(C.ox,0,.287,-4.5,5.04,.574,.238);
  for(const y of [.61,3.97])box(C.brass,0,y,-4.5,4.92,.038,.246);
  for(const s of S)box(C.brass,2.338*s,2.29,-4.5,.032,3.36,.235);
  // Front doorway. Leaves slide clear of both the columns and the central axis.
  for(const s of S){
    box(C.ox,1.94*s,1.815,4.5,.28,3.63,.27);
    box(C.brass,1.835*s,1.815,4.5,.034,3.63,.284);
  }
  box(C.dark,0,3.728,4.64,4.22,.256,.643);
  box(C.gold,0,3.642,4.65,4.18,.034,.654);
  box(C.ox,0,4.289,5.032,3.33,1.104,.17);box(C.gold,0,4.289,5.12,3.253,1.046,.022);
  face(board,[-1.601,3.79,5.136],[1.601,3.79,5.136],[1.601,4.788,5.136],[-1.601,4.788,5.136]);
  for(const s of S){
    owner=new T.Group();root.add(owner);owner.position.set(s*.9,0,4.86);leaves.push({s,door:owner});
    box(C.ox,0,.613,0,1.796,1.207,.111);
    for(const d of S){
      box(C.red,.814*d,1.797,0,.17,3.586,.177);
      box(C.red,.388*d,.606,0,.705,.852,.141);
      box(C.ox,.388*d,.606,0,.604,.742,.155);
      for(const [k,col] of [[.339,C.gold],[.29,C.green],[.18,C.brass]])box(col,.388*d,.606,0,k,k,.184-.07*k,axis(0,0,PI/4));
      for(const y of [1.507,3.163])for(let j=-2;j<=2;j++)box(C.red,j*.29,y,0,.196,.196,.077,axis(0,0,PI/4))
    }
    for(const y of [1.2,3.487])box(C.red,0,y,0,1.794,.178,.17);
    for(const y of [1.345,1.664,3.004,3.321])box(C.red,0,y,0,1.52,.051,.097);
    for(let j=-2;j<=2;j++)box(C.ox,j*.289,2.335,0,.047,1.348,.083);
    for(const r of [.507,.557])part('o',r<.54?C.gold:C.red,0,2.333,0,r,r,2.11);
    for(const d of S){
      box(C.brass,-s*.689,1.262,d*.104,.158,.256,.068);
      bead(C.gold,-s*.689,1.285,d*.152,.057);
      part('o',C.gold,-s*.689,1.189,d*.168,.097,.102,.559)
    }
    owner=root
  }
  // Red columns with stepped plinths and interlocking corbel sets.
  function pier(x,z){
    post(C.red,x,2.228,z,.202,4.456);
    for(const [y,r,h,k] of [[.092,.279,.184,C.stone],[.215,.248,.064,0xb6a596],[.269,.263,.049,C.stone],
      [.32,.223,.055,C.dark],[.368,.216,.032,C.brass],[3.527,.211,.036,C.gold],[3.61,.222,.108,C.green],[3.68,.224,.038,C.gold]])post(k,x,y,z,r,h);
    const a=Math.abs(z)>4?0:PI/2;
    for(let j=0;j<4;j++){
      const y=3.819+j*.216,p=.253+j*.136;
      box(j%2?C.green:C.blue,x,y,z,p*2,.213,p*1.65,a);
      for(const s of S){
        box(j%2?C.teal:C.sea,x+s*(p-.075)*cos(a),y+.042,z-s*(p-.075)*sin(a),.153,.17,p*1.704,a);
        box(j%2?C.brass:C.gold,x+s*(p-.075)*cos(a),y+.107,z-s*(p-.075)*sin(a),.164,.033,p*1.728,a);
      }
    }
  }
  for(const s of S){
    for(const z of [-4.5,0,4.5])pier(s*6.5,z);
    pier(s*2.546,-4.5);pier(s*2.054,4.5)
  }
  for(const s of S){
    for(const side of [0,1]){
      const w=side?4.5:6.5,l=side?6.5:4.5,A=side?PI/2:0;
      const pos=(u,y,b)=>side?[s*(l+b),y,-u]:[u,y,s*(l+b)];
      box(C.cold,...pos(0,4.162,0),2*w,.74,.224,A);
      box(C.dark,...pos(0,4.688,0),2*w+.61,.33,.555,A);
      box(C.gold,...pos(0,4.831,0),2*w+.65,.05,.572,A);
      box(C.green,...pos(0,4.945,0),2*w+.67,.176,.53,A);
      for(const f of S){
        for(const [y,b,t,n] of [[4.034,.116,.402,side?5:7],[4.683,.28,.274,side?7:9]]){
          const p=(u,h)=>pos(u,y+h,b*f);
          face(band,p(-w,-t/2),p(w,-t/2),p(w,t/2),p(-w,t/2),0xffffff,n)
        }
      }
      const n=side?31:43;
      for(let j=0;j<n;j++){
        const u=((j+.5)*2/n-1)*w;
        box(C.ox,...pos(u,5.004,.857),.107,.135,1.75,A);
        box(C.gold,...pos(u,5.013,1.732),.107,.133,.058,A)
      }
    }
  }
  // Coffered inner roof with a gold-banded octagonal well above the central crossing.
  box(C.dark,0,5.061,0,13.42,.157,9.42);
  for(let i=0;i<9;i++)for(let j=0;j<6;j++){
    const x=(i/9-.5)*13,z=j*1.5-4.5,u=x+13/9;
    face(coffer,[x,4.968,z],[u,4.968,z],[u,4.968,z+1.5],[x,4.968,z+1.5]);
  }
  for(let i=0;i<=9;i++)box(C.red,(i/9-.5)*13,4.896,0,.105,.165,9.22);
  for(let j=0;j<=6;j++)box(C.green,0,4.873,j*1.5-4.5,13,.213,.141);
  for(const x of [-4.512,4.512])box(C.brass,x,4.823,0,.06,.063,9);
  for(let j=0;j<8;j++){
    const t=j*PI/4,R=2.272,r=.994,x=o=>o*sin(t),z=o=>o*cos(t);
    for(const [radius,y,w,h,col] of [[R,4.651,.216,.25,C.green],[R,4.522,.222,.031,C.gold],
      [R-.184,4.696,.171,.192,C.red],[R-.184,4.592,.181,.027,C.brass],
      [R-.364,4.754,.211,.142,C.teal],[R-.364,4.679,.226,.03,C.gold],[r,4.754,.092,.095,C.brass]])
      box(col,x(radius),y,z(radius),radius*.829,h,w,t);
    for(let k=-1;k<=1;k++){
      const angle=t+k*PI/12,at=(o,y)=>[o*sin(angle),y,o*cos(angle)];
      stick(C.gold,at(1.022,4.773),at(1.989,4.681),.048,true);
      bead(C.ver,...at(1.65,4.705),.073)
    }
    const pt=(sign,y)=>[x(R)+sign*R*.411*cos(t),y,z(R)-sign*R*.411*sin(t)];
    face(band,pt(-1,4.557),pt(1,4.557),pt(1,4.652),pt(-1,4.652),0xffffff,3)
  }
  part('d',C.cold,0,4.806,0,1.129,.075,1.129);
  for(let j=0;j<24;j++){
    const t=j*PI/12;
    part('p',j%2?C.red:C.sea,sin(t)*.586,4.712,cos(t)*.586,.089,.091,.319,t)
  }
  part('d',C.gold,0,4.695,0,.322,.125,.322);
  bead(0xffda96,0,4.613,0,.269,.169,.269,lit);
  // Lanterns outside only. The cylindrical shade has individually shaded silk ribs.
  for(const s of S)for(const e of S){
    const x=s*2.956,z=e*5.358;
    post(C.ox,x,4.407,z,.031,1.347);
    for(let j=-4;j<=4;j++){
      const r=.328-j*j*.0047;
      post([0xffda87,0xffcc6b,0xffba4b,0xff9025,0xf57322][abs(j)],x,3.486+j*.087,z,r,.0873,lit)
    }
    for(let j=0;j<12;j++){
      const a=j*PI/6,at=(r,y)=>[x+r*cos(a),y,z+r*sin(a)];
      for(const d of S)stick(C.ox,at(.339,3.486),at(.263,3.486+d*.38),.014)
    }
    for(const d of S){
      post(C.ox,x,3.486+.418*d,z,.261,.087);
      post(C.gold,x,3.486+.464*d,z,.249,.023);
      post(C.green,x,3.486+.506*d,z,.18,.066)
    }
    bead(C.gold,x,2.9,z,.084);post(C.ver,x,2.666,z,.057,.363)
  }
  // Two independent courses of upturned glazed eaves. Adjacent pitches meet at the same hip.
  function roof(upper){
    const W=upper?6.438:8.31,L=upper?4.427:6.31,X=upper?2.12:5.323,Z=upper?0:3.315;
    const Y=upper?6.798:5.202,H=upper?1.994:1.114;
    function at(s,side,t,u){
      const w=X+(W-X)*t,h=Z+(L-Z)*t;
      const y=Y+H*(1-t)**1.78+(upper?.533:.72)*t**4*abs(u)**5;
      return side?[s*w,y,u*h]:[u*w,y,s*h]
    }
    for(const s of S)for(const side of [0,1]){
      const p=(t,u)=>at(s,side,t,u),n=Math.round((side?L:W)*6.3);
      for(let i=0;i<n;i++){
        const a=i*2/n-1,b=(i+1)*2/n-1;
        for(let j=0;j<6;j++){
          const t=j/6,k=(j+1)/6,u=p(t,a),v=p(k,a);
          face(enamel,u,v,p(k,b),p(t,b),[0x224550,0x23535c,0x1e4857][i%3]);
          if(i>0)stick(i%2?0x398080:0x326d78,u,v,.049)
        }
        const u=p(1,a),v=p(1,b);
        stick(C.ox,u,v,.139);u[1]-=.104;v[1]-=.104;stick(C.green,u,v,.082);
        u[1]-=.061;v[1]-=.061;stick(C.gold,u,v,.023);
        const end=p(1,a);
        bead(C.teal,...end,.104);
        end[side?0:2]+=s*.084;bead(C.gold,...end,.043)
      }
    }
    for(const sx of S)for(const sz of S){
      const p=t=>at(sz,0,t,sx);
      for(let i=0;i<8;i++){
        const a=p(i/8),b=p((i+1)/8);
        stick(C.teal,a,b,.125);
        a[1]+=.119;b[1]+=.119;stick(C.brass,a,b,.035)
      }
      const end=p(1),tip=t=>[end[0]+sx*t*.293,end[1]+.522*t*t,end[2]+sz*t*.293];
      for(let j=0;j<4;j++)stick(C.teal,tip(j/4),tip((j+1)/4),.131-j*.016);
      bead(C.gold,...tip(1),.079)
    }
  }
  roof(false);roof(true);
  box(C.cold,0,6.517,0,10.659,.514,6.644);
  for(const s of S){
    for(const side of [0,1]){
      const L=side?3.325:5.33,at=(u,y)=>side?[s*5.344,y,u]:[u,y,s*3.339];
      face(band,at(-L,6.319),at(L,6.319),at(L,6.721),at(-L,6.721),0xffffff,side?4:6);
      for(let j=-3;j<=3;j++)box(C.red,...at(j*L/3,6.515),.145,.412,.152)
    }
  }
  box(C.green,0,8.866,0,4.544,.177,.263);box(C.brass,0,8.974,0,4.624,.058,.157);
  for(const s of S){
    bead(C.teal,s*2.241,9.004,0,.189,.327,.154);
    bead(C.gold,s*2.241,9.326,0,.079);
    for(let j=0;j<4;j++)bead(C.green,s*(1.96-.135*j),9.004,0,.094,.255-.048*j,.104)
  }
  for(const [m,{pts,rgb,uv,idx}] of sheets){
    const g=new T.BufferGeometry();
    for(const [k,a,n] of [['position',pts,3],['color',rgb,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));
    g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;root.add(mesh)
  }
  for(const {owner,k,m,items} of bins.values()){
    const mesh=new T.InstancedMesh(geo[k],m,items.length);
    items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});
    mesh.receiveShadow=m===wood;owner.add(mesh)
  }
  bins.clear();sheets.clear();
  function frame(open=0,night=0){
    const u=min(1,max(0,open));moon.value=min(1,max(0,night));
    for(const {door,s} of leaves)door.position.x=s*(.9+u*1.89);
    lit.color.setScalar(.94+.472*moon.value)
  }
  frame();return {root,frame}
}
