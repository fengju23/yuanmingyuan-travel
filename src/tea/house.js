// 听雪茶舍。前门朝 +Z，推开后隔着湖畔长窗望远。
function makeTeaHouse13(T){
  const root=new T.Group(),snow=new T.Group(),doors=[],batches=new Map(),surfaces=new Map();
  root.name='听雪茶舍';snow.name='屋瓦积雪';root.add(snow);
  const {PI,abs,min,max,cos,sin,exp,sqrt}=Math,S=[-1,1],tau=2*PI;
  const dark=0x382420,elm=0x714027,cedar=0x945730,honey=0xb87d48,bamboo=0xd4a45a,
    brass=0xe5ae62,green=0x2c5a50,pale=0x85a68b,clay=0x384148,lead=0x555d62,
    snowBlue=0xd9e6ef,paper=0xf8eed9;
  // Reflected light from the paper lanterns warms timber without washing out the shadows.
  const lamps={value:0};
  function satin(opts={}){
    const m=new T.MeshLambertMaterial(opts);
    m.onBeforeCompile=s=>{
      s.uniforms.teaWarm13=lamps;
      s.fragmentShader='uniform float teaWarm13;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*mix(vec3(.117,.096,.082),vec3(.58,.425,.297),teaWarm13);')
    };
    m.customProgramCacheKey=()=>'teaWood13';return m
  }
  const wood=satin(),silk=satin({vertexColors:true,side:T.DoubleSide}),glow=new T.MeshBasicMaterial();
  const powder=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x212e3b});
  const G={b:new T.BoxGeometry(),c:new T.CylinderGeometry(1,1,1,14),r:new T.CylinderGeometry(1,1,1,6,1,true),
    a:new T.SphereGeometry(1,8,5),t:new T.TorusGeometry(1,.048,5,26),d:new T.CylinderGeometry(1,1,1,7)};
  const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),temp=new T.Object3D(),rotation=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));
  let owner=root;
  function part(shape,color,x,y,z,w,h,d,angle=0,m=wood){
    const name=owner.id+'-'+shape+'-'+m.id;
    if(!batches.has(name))batches.set(name,{g:G[shape],m,o:owner,a:[]});
    temp.position.set(x,y,z);temp.scale.set(w,h,d);
    if(typeof angle==='number')temp.rotation.set(0,angle,0);else temp.quaternion.copy(angle);
    temp.updateMatrix();batches.get(name).a.push([temp.matrix.clone(),color])
  }
  const box=(...args)=>part('b',...args),pole=(c,x,y,z,r,h)=>part('c',c,x,y,z,r,h,r),
    ball=(c,x,y,z,r,h=r,d=r,m=wood)=>part('a',c,x,y,z,r,h,d,0,m);
  function stick(c,a,b,r,k='r'){
    const p=V(...a),v=V(...b).sub(p),l=v.length();if(l<.0001)return;
    p.addScaledVector(v,.5);
    part(k,c,p.x,p.y,p.z,r,l+.004,r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  }
  function sheet(m,a,b,c,d,color=0xffffff,tile=1,lo=0,hi=1){
    if(!surfaces.has(m))surfaces.set(m,{o:owner,p:[],uv:[],col:[],idx:[]});
    const {p,uv,col,idx}=surfaces.get(m),i=p.length/3,q=new T.Color(color);
    for(const v of [a,b,c,d]){p.push(...v);col.push(q.r,q.g,q.b)}
    uv.push(lo,0,hi*tile,0,hi*tile,1,lo,1);
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function textile(w,h,painter,lit=false){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;painter(cv.getContext('2d'),w,h);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
    const o={map,side:T.DoubleSide,vertexColors:true};
    return lit?new T.MeshBasicMaterial(o):satin(o)
  }
  let seed=39481;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function ground(g,w,h,colors){
    const k=g.createLinearGradient(0,0,0,h);
    colors.forEach((c,i)=>k.addColorStop(i/(colors.length-1),c));g.fillStyle=k;g.fillRect(0,0,w,h)
  }
  function plum(g,x,y,r,c){
    g.save();g.translate(x,y);g.fillStyle=c;g.strokeStyle='#fde9bb';g.lineWidth=.1*r;
    for(let j=0;j<5;j++){
      g.rotate(tau/5);g.beginPath();g.arc(0,r*.58,r*.423,0,tau);g.fill();g.stroke()
    }
    g.fillStyle='#f7c66d';g.beginPath();g.arc(0,0,.263*r,0,tau);g.fill();g.restore()
  }
  function limb(g,x,y,size,dir,tint){
    g.save();g.translate(x,y);g.scale(dir*size,size);
    const twigs=[[0,0,38,-19,72,-11,120,-42],[41,-15,46,-41,63,-39,69,-63],[81,-24,111,-50,130,-32,163,-58],[71,-16,88,-5,111,-17,117,-13],[98,-31,89,-45,116,-56,109,-72],[122,-42,132,-63,139,-57,147,-78]];
    g.strokeStyle='#56362e';g.lineCap='round';
    twigs.forEach(([a,b,...c],i)=>{g.beginPath();g.moveTo(a,b);g.lineWidth=i?2.9:6;g.bezierCurveTo(...c);g.stroke()});
    for(let i=0;i<14;i++){
      const [x,y,r]=[[28,-9,9],[53,-39,7],[66,-66,12],[62,-50,6],[107,-67,8],[100,-69,4],[108,-46,11],[98,-30,5],[114,-15,11],[93,-9,4],[144,-53,11],[162,-59,7],[139,-80,6],[149,-74,8]][i];
      plum(g,x,y,r,i%3?tint:'#df9d78')
    }
    g.restore()
  }
  const board=textile(1024,288,(g,w,h)=>{
    ground(g,w,h,['#122821','#22433a','#192c2b']);
    g.strokeStyle='#d6ab73';g.lineWidth=6;g.strokeRect(10,10,w-20,h-20);
    g.lineWidth=2;g.strokeRect(21,21,w-42,h-42);
    for(const s of S){
      g.save();g.translate(512+s*434,144);g.rotate(PI/4);g.lineWidth=3;g.strokeRect(-30,-30,60,60);g.restore();
      plum(g,512+s*434,144,24,'#c47447')
    }
    g.textBaseline='middle';g.textAlign='center';g.font='bold 187px KaiTi, STKaiti, "Noto Serif SC", serif';
    g.fillStyle='#ffe4a6';g.shadowColor='#1b0e09';g.shadowBlur=5;g.shadowOffsetX=3;g.shadowOffsetY=5;
    [...'听雪茶舍'].forEach((s,i)=>g.fillText(s,512+(i-1.5)*182,152))
  },true);
  const planks=textile(1024,128,(g,w,h)=>{
    ground(g,w,h,['#814020','#bf8755','#b17246','#9e5f35','#bb8653','#95542d']);
    for(let i=0;i<244;i++){
      const u=1250*rand()-270,v=rand()*h,t=rand()*11-5;
      g.beginPath();g.moveTo(u,v);g.bezierCurveTo(u+127,v+t,u+233,v-t*.8,u+403,v);
      g.strokeStyle=i%3?'#502e2361':'#edc68947';g.lineWidth=rand()*1.45;g.stroke()
    }
    g.strokeStyle='#4f3024';g.lineWidth=5;g.strokeRect(0,0,w,h)
  });
  const scroll=textile(512,640,(g,w,h)=>{
    ground(g,w,h,['#e4d2ac','#faf1db','#d4c7a1']);
    g.fillStyle='#c76646';g.beginPath();g.arc(350,157,60,0,tau);g.fill();
    for(let i=0;i<5;i++){
      g.beginPath();g.moveTo(0,h);
      for(let j=0;j<=w;j+=4)g.lineTo(j,305+78*i+48*sin(j*.014+6*i)+13*cos(j*.054+i)+rand()*9);
      g.lineTo(w,h);g.fillStyle=['#bdc6ae','#98b0a0','#759786','#587667','#27453d'][i];g.fill()
    }
    g.save();g.translate(6,544);g.rotate(-.685);limb(g,0,0,2.79,1,'#bd3531');g.restore();
    g.fillStyle='#903427';g.fillRect(422,501,41,47);g.strokeStyle='#e6bf8a';g.lineWidth=2;g.strokeRect(427,506,31,37);
    g.textAlign='center';g.fillStyle='#e6bf8a';g.font='25px KaiTi,STKaiti,serif';g.fillText('雪',442,534)
  });
  const frieze=textile(768,112,(g,w,h)=>{
    ground(g,w,h,['#92724a','#ebb875','#f8e6c3','#ecd1a3','#a58359']);
    g.fillStyle='#533321';for(const k of [6,100])g.fillRect(0,k,w,4);
    for(let i=0;i<2;i++)limb(g,384*i,89,1.03,1,'#b43933');
    for(let i=1;i<=2;i++)limb(g,384*i,89,1.03,-1,'#b43933');
    for(const x of [192,576])plum(g,x,55,19,'#2d5a49')
  });
  const curtain=textile(384,512,(g,w,h)=>{
    ground(g,w,h,['#c2d6ab','#9aaa7c','#869d7e','#79927a','#57796b']);
    for(let j=0;j<24;j++){
      g.fillStyle=j%2?'#d9e3b422':'#29463c26';g.fillRect(j*16,0,8,h)
    }
    for(let j=0;j<16;j++)plum(g,rand()*w,rand()*h,6+rand()*8,'#83977b');
    for(let y of [19,32,h-37,h-22]){g.fillStyle='#e9ce92';g.fillRect(0,y,w,4)}
  });
  // Slender timber boards and a lightly ornamented exposed roof frame.
  box(dark,0,-.079,0,11.2,.151,7.8);
  for(let i=0;i<26;i++){
    const z=-3.9+i*.3;
    for(let j=0;j<5;j++){
      const x=max(-5.6,j*2.8-.9*(i%3)-5.6),a=min(5.6,(j+1)*2.8-.9*(i%3)-5.6);
      if(a>x)sheet(planks,[x,0,z+.3],[a,0,z+.3],[a,0,z],[x,0,z],[0xffeed3,0xedcdb5,0xf9e5c4,0xecd9bf][(j*5+i*3)%4])
    }
  }
  box(elm,0,4.489,0,11.47,.12,7.97);
  for(let i=0;i<32;i++){
    const z=-4+i*.25;
    sheet(planks,[-5.68,4.421,z],[5.68,4.421,z],[5.68,4.421,z+.25],[-5.68,4.421,z+.25],0xd3b490,3)
  }
  for(let j=-4;j<=4;j++){
    box(elm,j*1.296,4.302,0,.134,.26,7.86);
    box(honey,j*1.296,4.17,0,.151,.048,7.86)
  }
  for(let j=-2;j<=2;j++){
    box(dark,0,4.126,j*1.717,11.23,.212,.185);
    box(cedar,0,4.038,j*1.717,11.25,.071,.207);
    for(const s of S)sheet(frieze,[-5.6,4.051,j*1.717+s*.097],[5.6,4.051,j*1.717+s*.097],[5.6,4.192,j*1.717+s*.097],[-5.6,4.192,j*1.717+s*.097],0xe3c790,5)
  }
  // Plum patterned lower panels and open diamond lattice along the sides.
  function bay(x,z,angle,width){
    const A=cos(angle),B=sin(angle),W=width*.5,p=(u,y,d=0)=>[x+A*u+B*d,y,z-B*u+A*d];
    const bar=(c,u,y,d,w,h,t)=>box(c,...p(u,y,d),w,h,t,angle);
    bar(paper,0,.45,0,width,.9,.168);bar(dark,0,.122,0,width,.244,.221);
    bar(elm,0,.86,0,width,.174,.266);bar(brass,0,.925,0,width,.021,.283);
    bar(elm,0,3.484,0,width,.167,.228);
    const count=Math.round(width/.47),spacing=width/count;
    for(let i=0;i<=count;i++){
      const u=i*spacing-W;
      if(i%2===0||i===count)bar(cedar,u,.511,0,.065,.562,.204);
      bar(elm,u,2.177,0,.041,2.501,.068);
      if(i!==count){
        for(const y of [1.267,3.112]){
          const m=u+spacing*.5;
          for(const s of S)for(const t of S)stick(cedar,p(m+t*spacing*.49,y),p(m,y+s*.23),.033,'b');
          part('b',bamboo,...p(m,y),.104,.104,.069,rotation(0,angle,PI/4))
        }
      }
    }
    for(const y of [1.049,1.492,1.563,2.808,2.882,3.344])bar(elm,0,y,0,width,.044,.077);
    for(const s of S){
      bar(dark,W*s,2.184,0,.116,2.605,.142);
      bar(cedar,(W-.075)*s,2.184,0,.048,2.605,.092)
    }
  }
  for(const s of S){
    bay(3.263*s,3.9,0,2.74);
    for(const q of S)bay(5.6*s,q*1.95,s*PI/2,3.81);
    box(paper,s*5.11,1.819,3.9,.966,3.64,.18);
    box(elm,s*5.11,.237,3.9,.958,.472,.245);
    for(const x of [1.687,1.837])box(elm,s*x,1.8,3.9,.171,3.6,.288);
    box(brass,s*1.631,1.8,3.9,.026,3.6,.307)
  }
  // The long, uninterrupted lakeside aperture is framed by two stepped cloud curves.
  const contour=t=>{
    const a=abs(t);
    return [t*3.765,1.525-.109*a*a-.138*exp(-((a-.736)**2)/.0039)-1.423*max(0,(a-.79)/.21)**2.2+.007*a]
  };
  const lines=[];
  for(let i=0;i<=80;i++){
    const a=i*PI/80,t=-cos(a),[x,h]=contour(t);lines.push([x,max(0,h)])
  }
  for(const s of S){
    const z=-3.9,edge=s<0?0:3.767,mid=2.1;
    for(let i=0;i<lines.length-1;i++){
      const [x,h]=lines[i],[u,k]=lines[i+1],a=mid+s*h,b=mid+s*k;
      sheet(silk,[x,edge,z],[u,edge,z],[u,b,z],[x,a,z],paper);
      for(const [r,c,d] of [[.104,dark,0],[.059,cedar,.069],[.019,brass,.116]])stick(c,[x,a,z+d],[u,b,z+d],r);
      sheet(silk,[x,a,z-.085],[u,b,z-.085],[u,b,z+.085],[x,a,z+.085],elm)
    }
    const x=4.68*s;
    box(paper,x,1.879,z,1.831,3.76,.137);
    box(elm,x,.313,z,1.82,.611,.192);
    box(elm,x,2.045,z+.121,1.362,2.40,.07);
    sheet(scroll,[x-.61,.917,z+.166],[x+.61,.917,z+.166],[x+.61,3.172,z+.166],[x-.61,3.172,z+.166]);
    for(const y of [.87,3.195])stick(dark,[x-.781,y,z+.185],[x+.781,y,z+.185],.055)
  }
  box(elm,0,.095,-3.9,11.19,.19,.24);box(cedar,0,.238,-3.884,10.87,.09,.196);
  for(const s of S){
    // Pleated tied-back fabric. Keep the middle of the window completely clear.
    const pos=(u,v)=>{
      const hi=v-.351,w=.283+1.42*hi**2;
      return [s*(3.94-w*u-.045*cos(u*PI*10)),.497+v*3.218+.057*sin(PI*u*8)*abs(hi),-3.642+.076*sin(PI*u*10)]
    };
    for(let j=0;j<12;j++)for(let k=0;k<30;k++){
      const a=k/30,b=(k+1)/30,v=j/12,w=(j+1)/12,col=[0xfff7d7,0xc0ca9b,0x91af93][k%3];
      sheet(curtain,pos(a,v),pos(b,v),pos(b,w),pos(a,w),col,1,a,b);
      const uv=surfaces.get(curtain).uv,n=uv.length;
      uv[n-7]=uv[n-5]=v;uv[n-3]=uv[n-1]=w
    }
    for(const y of [1.597,1.64,1.68])stick(brass,[s*3.53,y,-3.547],[s*4.041,y-.053,-3.55],.022);
    ball(brass,s*3.606,1.53,-3.5,.072);pole(0x9f3c23,3.606*s,1.343,-3.5,.043,.279)
  }
  // Sliding screens. The metal pulls sit over a solid panel below the fretwork.
  for(const s of S){
    owner=new T.Group();doors.push({s,o:owner});root.add(owner);owner.position.z=4.18;
    box(cedar,0,.561,0,1.604,1.125,.093);
    for(const d of S){
      box(elm,d*.747,1.609,0,.124,3.218,.136);
      box(dark,d*.354,.583,0,.617,.771,.128);
      box(honey,d*.354,.582,0,.555,.702,.133);
      box(elm,d*.354,.582,0,.525,.679,.147);
      for(const [w,c] of [[.248,bamboo],[.192,green],[.083,brass]])
        box(c,d*.354,.572,0,w,w,.18-.114*w,rotation(0,0,PI/4));
      box(brass,-s*.679,1.221,d*.081,.145,.324,.042);
      ball(brass,-s*.679,1.244,d*.126,.044);
      part('t',brass,-s*.679,1.16,d*.143,.088,.108,.313)
    }
    for(const y of [1.062,3.154])box(elm,0,y,0,1.608,.157,.151);
    for(const y of [1.208,1.611,2.641,3.022])box(cedar,0,y,0,1.442,.048,.086);
    for(let j=-3;j<=3;j++)box(elm,j*.204,2.101,0,.039,2.039,.084);
    for(const y of [1.41,2.83])for(let j=-1;j<=1;j++){
      box(cedar,j*.412,y,0,.263,.263,.096,rotation(0,0,PI/4));
      box(green,j*.412,y,0,.154,.154,.107,rotation(0,0,PI/4))
    }
    owner=root
  }
  box(paper,0,3.421,3.9,3.278,.424,.151);
  box(dark,0,3.287,4.036,3.77,.141,.564);
  box(elm,0,3.73,4.409,3.351,.895,.144);
  box(brass,0,3.73,4.483,3.245,.833,.035);
  sheet(board,[-1.596,3.33,4.506],[1.596,3.33,4.506],[1.596,4.134,4.506],[-1.596,4.134,4.506]);
  function corbel(x,z,a){
    const X=cos(a),Z=sin(a),p=(u,y,d)=>[x+X*u+Z*d,y,z-Z*u+X*d];
    for(let j=0;j<3;j++){
      const y=3.659+j*.198,k=.269+.162*j;
      box(elm,...p(0,y,.178*j),k*1.9,.164,.414,a);
      box(cedar,...p(0,y+.072,.146*j),.218,.138,.685+.346*j,a);
      for(const s of S){
        box(j===1?green:honey,...p(s*(k-.087),y+.046,.178*j),.161,.136,.461,a);
        box(bamboo,...p(s*(k-.087),y+.104,.178*j),.183,.026,.466,a)
      }
    }
    box(cedar,...p(0,4.206,.672),.27,.205,1.365,a);
    box(green,...p(0,4.257,1.32),.294,.102,.127,a);
    box(brass,...p(0,4.311,1.32),.277,.028,.135,a)
  }
  function column(x,z,angle){
    pole(elm,x,1.915,z,.138,3.831);
    for(const [y,r,h,c] of [[.072,.214,.144,0x908679],[.171,.184,.084,0xc2b5a3],[.236,.146,.052,dark],[.278,.144,.028,brass],[3.438,.147,.046,honey],[3.49,.152,.042,dark],[3.554,.175,.089,green]])pole(c,x,y,z,r,h);
    corbel(x,z,angle)
  }
  for(const s of S){
    for(const x of [1.821,5.564])column(s*x,3.9,0);
    for(const x of [3.84,5.564])column(s*x,-3.9,PI);
    column(s*5.604,0,s*PI/2);
    for(const x of [3.695])corbel(x*s,3.9,0);
    corbel(1.612*s,-3.9,PI);
    for(const j of S)corbel(5.6*s,j*2.527,s*PI/2);
    for(const side of [false,true]){
      const w=side?3.9:5.6,p=(u,y,d)=>side?[s*(5.6+d),y,-u]:[u,y,s*(3.9+d)],a=side?PI/2:0;
      box(elm,...p(0,3.982,0),w*2,.826,.231,a);
      box(dark,...p(0,3.603,0),w*2+.245,.104,.347,a);
      box(brass,...p(0,3.644,0),w*2+.248,.028,.35,a);
      box(green,...p(0,4.263,0),w*2+.247,.204,.339,a);
      for(const d of S)sheet(frieze,p(-w,3.719,d*.122),p(w,3.719,d*.122),p(w,4.054,d*.122),p(-w,4.054,d*.122),0xfff5df,side?3:4);
      const n=side?25:35;
      for(let j=0;j<n;j++){
        const u=w*((j+.5)*2/n-1);
        box(elm,...p(u,4.392,.717),.108,.129,1.468,a);
        box(honey,...p(u,4.395,1.422),.106,.127,.038,a)
      }
    }
  }
  // Handwoven shades with fine crossing slats, circular bindings and a silk tassel.
  function lantern(x,y,z,r){
    const p=(a,h,R)=>[x+r*R*sin(a),y+r*h,z+r*R*cos(a)];
    pole(elm,x,(y+4.386)/2,z,.023,4.38-y);
    for(let j=-4;j<=4;j++){
      const rad=r*sqrt(1.02-.025*j*j);
      part('c',[0xffefb0,0xffdf8e,0xffd174,0xffbf56,0xec8d36][abs(j)],x,y+j*.204*r,z,rad,.206*r,rad,0,glow)
    }
    for(let j=0;j<16;j++)for(const s of S){
      const a=j*PI/8;
      stick(0x7c4725,p(a,0,1.036),p(a+s*.179,.961,.763),.011);
      stick(0x865329,p(a,0,1.036),p(a+s*.179,-.961,.763),.011)
    }
    for(const s of S){
      for(const [h,w,c] of [[.574,.937,honey],[.927,.806,elm],[1.038,.721,brass]])pole(c,x,y+h*r*s,z,r*w,r*(h>.9?.121:.04))
    }
    ball(bamboo,x,y-1.205*r,z,.054);pole(0xb03b20,x,y-1.675*r,z,.035,.726*r)
  }
  for(const s of S){
    lantern(s*2.638,3.086,4.842,.378);
    lantern(s*4.481,3.037,-2.721,.313);
    lantern(s*4.467,3.11,2.685,.27)
  }
  // One swept grey tile roof. Snow follows both the dipped pitches and raised hips.
  const slope=(side,s,t,u)=>{
    const w=3.71+3.31*t,d=5.301*t,y=4.668+1.723*(1-t)**1.87+.599*t**4*abs(u)**5;
    return side?[s*w,y,u*d]:[u*w,y,s*d]
  };
  const above=(a,h)=>[a[0],a[1]+h,a[2]];
  for(const s of S)for(const side of [false,true]){
    const p=(t,u)=>slope(side,s,t,u),n=side?38:52;
    for(let j=0;j<n;j++){
      const a=j*2/n-1,b=(j+1)*2/n-1;
      for(let k=0;k<7;k++){
        const t=k/7,v=(k+1)/7,L=p(t,a),R=p(t,b),P=p(v,a),Q=p(v,b);
        sheet(silk,L,P,Q,R,[clay,0x42494d,0x495258][j%3]);
        if(j)stick(j%2?0x657074:lead,L,P,.055);
        const h=.084+.013*sin(39*a),g=.084+.013*sin(39*b);
        owner=snow;sheet(powder,above(L,h),above(P,h),above(Q,g),above(R,g),j%2?snowBlue:0xd1e0ed);owner=root
      }
      const A=p(1,a),B=p(1,b);
      stick(dark,above(A,-.104),above(B,-.104),.119);
      stick(lead,A,B,.081);stick(honey,above(A,-.213),above(B,-.213),.029);
      const head=A.slice();head[side?0:2]+=.068*s;
      part('d',0x647070,...head,.085,.082,.085,rotation(PI/2,side?PI/2:0,0));
      head[side?0:2]+=.034*s;ball(0x9fa299,...head,.038);
      owner=snow;
      stick(snowBlue,above(A,.067),above(B,.067),.057);
      if(j%4===1)ball(0xe9eff1,...above(A,.06),.196,.086,.174);
      owner=root
    }
  }
  for(const s of S)for(const f of S){
    const p=t=>slope(false,f,t,s);
    for(let k=0;k<9;k++){
      const a=p(k/9),b=p((k+1)/9);
      stick(lead,a,b,.135);stick(clay,above(a,.097),above(b,.097),.071);
      owner=snow;stick(snowBlue,above(a,.164),above(b,.164),.081);owner=root
    }
    const A=p(1),tip=t=>[A[0]+s*.282*t,A[1]+.455*t*t,A[2]+f*.282*t];
    for(let i=0;i<5;i++)stick(clay,tip(i/5),tip((i+1)/5),.125-.017*i);
    ball(lead,...tip(1),.073)
  }
  box(clay,0,6.468,0,7.473,.235,.31);box(lead,0,6.595,0,7.68,.087,.381);
  for(const s of S){
    for(let j=0;j<6;j++)box(lead,s*(3.319+j*.128),6.608+.013*j*j,0,.178,.159,.331,rotation(0,0,s*.106*j));
    ball(clay,4.009*s,7.012,0,.095,.143,.131)
  }
  owner=snow;box(0xeff5f6,0,6.685,0,7.331,.104,.409);
  for(const {g,m,o,a} of batches.values()){
    const inst=new T.InstancedMesh(g,m,a.length);
    a.forEach(([matrix,c],i)=>{inst.setMatrixAt(i,matrix);inst.setColorAt(i,new T.Color(c))});
    inst.receiveShadow=m===wood;o.add(inst)
  }
  for(const [m,{p,uv,col,idx,o}] of surfaces){
    const g=new T.BufferGeometry();
    for(const [name,data,n] of [['position',p,3],['color',col,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
    g.setIndex(idx);g.computeVertexNormals();const mesh=new T.Mesh(g,m);mesh.receiveShadow=true;o.add(mesh)
  }
  batches.clear();surfaces.clear();
  function frame(open=0,season=0,night=0){
    const u=min(1,max(0,open));snow.visible=season===3;lamps.value=min(1,max(0,night));
    glow.color.setScalar(.92+.62*lamps.value);
    for(const {s,o} of doors)o.position.x=s*(.801+1.657*u)
  }
  frame();return {root,frame}
}
