// 丹青鸢坊 · 紫檀画案、百宝格、晾纸架。所有陈设共用几何批次。
function makeFurniture8(T){
  const root=new T.Group();root.name='丹青鸢坊 · 画案陈设';
  const {sin,cos,PI}=Math,tau=2*PI;
  const wood=0x733426,dark=0x471e1e,edge=0x9c4930,gold=0xe4a74d,brass=0xba7633,
    red=0xc83228,pink=0xf27679,paper=0xffebbd,blue=0x245484,white=0xfff6dc,
    teal=0x236563,jade=0x6fc3a3,ink=0x231e2b,ochre=0xe1a553,bamboo=0xbf803f;
  const dyes=[0xd92e28,0xffbb24,0x167f70,0x26499f,0xbb3972,0x522e70,0x222438,0xfff2cf];
  const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const batch=()=>({p:[],n:[],c:[],i:[]}),body=batch(),glow=batch(),shade=batch();
  let dst=body,X=0,Z=0,co=1,si=0;
  function origin(x,z,a=0){X=x;Z=z;co=cos(a);si=sin(a)}
  function push(p,x,y,z){p.push(X+x*co+z*si,y,Z+z*co-x*si)}
  const hues=new Map();
  function append(g,c,x,y,z,q){
    if(!hues.has(c))hues.set(c,new T.Color(c));
    const a=hues.get(c),{p,n,i}=dst,k=p.length/3,u=V();
    const {position,normal}=g.attributes;
    for(let j=0;j<position.count;j++){
      u.fromBufferAttribute(position,j);if(q)u.applyQuaternion(q);
      push(p,u.x+x,u.y+y,u.z+z);
      u.fromBufferAttribute(normal,j);if(q)u.applyQuaternion(q);
      n.push(u.x*co+u.z*si,u.y,u.z*co-u.x*si);dst.c.push(a.r,a.g,a.b);
    }
    for(let j=0;j<g.index.count;j++)i.push(k+g.index.getX(j));
    g.dispose();
  }
  const rot=(z,x=0,y=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
  const box=(c,x,y,z,w,h,d,a=0)=>append(new T.BoxGeometry(w,h,d),c,x,y,z,a?rot(a):null);
  const oval=(c,x,y,z,w,h=w,d=w,a=0,n=8)=>append(new T.SphereGeometry(1,n,Math.ceil(n*.58)).scale(w,h,d),c,x,y,z,a?rot(a):null);
  function rod(c,a,b,r,r2=r,n=8){
    const u=V(...a),v=V(...b),dir=v.clone().sub(u);
    append(new T.CylinderGeometry(r2,r,dir.length(),n),c,...u.lerp(v,.5).toArray(),new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  const disc=(c,x,y,z,r,h,R=r,n=18)=>append(new T.CylinderGeometry(R,r,h,n),c,x,y,z);
  const ring=(c,x,y,z,R,r,flat=true,n=18)=>append(new T.TorusGeometry(R,r,5,n),c,x,y,z,flat?rot(0,PI/2):null);
  function contact(x,y,z,w,d,alpha=.38){
    const {p,c,i}=shade,k=p.length/3;
    push(p,x,y+.002,z);c.push(.045,.012,.012,alpha);
    for(let j=0;j<20;j++){
      const a=j*tau/20;push(p,x+w*cos(a),y+.002,z+d*sin(a));c.push(.045,.012,.012,0);
      i.push(k,k+1+(j+1)%20,k+1+j);
    }
  }
  function drawer(x,y,z,w,h){
    box(wood,x,y,z,w,h,.048);box(edge,x,y,z+.028,w-.034,h-.032,.013);
    box(wood,x,y,z+.037,w-.06,h-.052,.009);
    const r=Math.min(.042,h*.19);
    rod(brass,[x,y,z+.04],[x,y,z+.053],r,r,12);
    oval(gold,x,y,z+.055,r*.45);ring(gold,x,y-r*.78,z+.065,r*.76,.005,false,10);
  }
  function scroll(x,y,z,length,r,dyec){
    const axle=(a,b,v,c)=>rod(c,[x+a,y,z],[x+b,y,z],v,v,12);
    const h=length/2;
    axle(-h-.045,h+.045,r*.44,dark);axle(-h,h,r,paper);axle(-h+.01,h-.01,r+.001,dyec);
    for(const s of [-1,1]){
      axle(h*s-.008,h*s+.008,r+.002,white);
      axle((h-.035)*s-.006,(h-.035)*s+.006,r+.003,gold);
      axle((h+.035)*s-.007,(h+.035)*s+.007,r*.53,brass);
    }
    axle(-.021,.021,r+.003,red);axle(-.004,.004,r+.004,gold);
  }
  function porcelain(x,y,z,s,c=blue){
    const lathe=(color,pts)=>append(new T.LatheGeometry(pts.map(([r,h])=>new T.Vector2(r*s,h*s)),24),color,x,y,z);
    lathe(white,[[.105,0],[.11,.025],[.098,.05],[.146,.16],[.155,.23],[.142,.283],[.083,.328],[.056,.366],[.059,.442],[.087,.48],[.079,.488],[.049,.45],[.047,.39]]);
    for(const [r,h] of [[.11,.022],[.114,.082],[.132,.129],[.15,.266],[.14,.288],[.059,.4],[.086,.482]])ring(c,x,y+h*s,z,r*s,.005*s);
    disc(ink,x,y+.412*s,z,.052*s,.009*s);
    for(let j=0;j<10;j++){
      const a=j*tau/10;
      oval(c,x+.148*s*sin(a),y+.2*s,z+.148*s*cos(a),.012*s,.049*s,.012*s,0,6);
      oval(c,x+.145*s*sin(a+.3),y+.248*s,z+.145*s*cos(a+.3),.012*s);
    }
    contact(x,y,z,s*.23,s*.205);
  }
  function plum(x,y,z,s){
    const pt=(a,b,d)=>[x+a*s,y+b*s,z+d*s];
    for(let i=0;i<3;i++){
      const a=[-.34,.12,.38][i],b=[.86,1.07,.82][i],d=.08*(i-1);
      const p=pt(0,.41,0),q=pt(a*.36,.7,d*.4),r=pt(a,b,d);
      rod(dark,p,q,.015*s,.012*s);rod(dark,q,r,.012*s,.006*s);
      for(let j=0;j<3;j++){
        const end=pt(a*(.74+.18*j)+(j===1?-.07:.04),b+.08*(j-1),d+.045*(1-j));
        rod(dark,j?r:q,end,.006*s,.002*s,5);
        const [xx,yy,zz]=end;
        for(let k=0;k<5;k++){
          const t=k*tau/5;
          oval((j+i)%2?pink:0xffaf9d,xx+s*.026*cos(t),yy+s*.026*sin(t),zz,.025*s,.019*s,.013*s,t,5);
        }
        oval(gold,xx,yy,zz+s*.014,s*.014);
        oval(teal,xx+.04*s,yy-.037*s,zz,.045*s,.014*s,.017*s,-.42,5);
      }
    }
  }
  // 桌案攒边、卷草牙板、铜包角与嵌线
  origin(0,-.75);
  contact(0,.321,0,2,1.02,.5);
  box(dark,0,1.096,0,3.16,.065,1.316);
  box(edge,0,1.136,0,3.2,.044,1.35);
  box(wood,0,1.145,0,3.062,.03,1.23);
  for(const s of [-1,1]){
    box(gold,0,1.158,s*.632,3.113,.005,.006);
    box(gold,s*1.553,1.158,0,.006,.005,1.27);
    box(brass,0,1.097,s*.661,3.14,.009,.008);
    box(dark,0,.995,s*.532,2.91,.144,.077);
    box(edge,0,1.03,s*.574,2.72,.027,.014);
    box(brass,0,.958,s*.575,2.12,.009,.01);
    for(let j=-3;j<=3;j++)box(j?brass:gold,j*.285,.963,s*.583,.055,.055,.014,PI/4);
    for(const d of [-1,1]){
      const x=s*1.406,z=.53*d;
      contact(x,.321,z,.24,.22,.69);
      box(wood,x,.705,z,.136,.765,.136);box(edge,x,.71,z,.113,.59,.151);
      box(dark,x,.37,z,.16,.094,.16);box(brass,x,.405,z,.166,.021,.166);
      box(gold,x,.962,z,.151,.024,.155);box(brass,s*1.528,1.121,.642*d,.147,.063,.07);
      box(edge,x-s*.16,.881,z,.33,.079,.096,s*.77);
      for(let k=0;k<3;k++)box(gold,x-s*(.18+k*.042),.928,z+.064*d,.018,.087-.025*k,.018);
    }
    box(wood,1.405*s,.575,0,.08,.068,1.09);
    box(wood,1.405*s,.999,0,.096,.152,1.09);
  }
  // 画具。一笔一色，笔锋可在俯视下分辨。
  function brush(a,b,r,c){
    const at=h=>a.map((v,j)=>v+(b[j]-v)*h);
    rod(bamboo,a,at(.81),r,r*.9);
    for(const h of [.06,.66,.78])rod(dark,at(h),at(h+.03),r*1.06);
    rod(gold,at(.76),at(.78),r*1.09);
    rod(white,at(.81),at(.91),r,r*1.32);
    rod(c,at(.91),b,r*1.32,.0007);
  }
  const bx=-1.288,bz=-.372;
  contact(bx,1.16,bz,.24,.19);
  disc(white,bx,1.279,bz,.112,.238,.122);
  for(const h of [1.18,1.205,1.332,1.374,1.398])ring(blue,bx,h,bz,.112+(h-1.16)*.044,.005);
  disc(dark,bx,1.398,bz,.104,.002);
  for(let i=0;i<12;i++){
    const a=i*tau/12;
    oval(blue,bx+.115*sin(a),1.267,bz+.115*cos(a),.009,.036,.009,.19*sin(a),6);
    if(i<8){
      const t=i*tau/8;
      brush([bx,1.199,bz],[bx+.162*cos(t),1.64+.06*sin(i*4),bz+.162*sin(t)],.01+.003*(i%3),i%3?ink:red);
    }
  }
  box(ink,-1.232,1.183,.014,.34,.045,.231);box(0x50434a,-1.232,1.204,.014,.325,.014,.217);
  disc(ink,-1.26,1.213,.014,.089,.008);
  box(gold,-1.106,1.21,.014,.011,.006,.171);
  contact(-1.23,1.16,.018,.32,.228);
  box(jade,-1.218,1.184,.347,.064,.05,.224);
  for(let i=0;i<3;i++)brush([-1.53,1.175,.27+i*.073],[-.916,1.249,.27+i*.073],.013,i===1?ink:red);
  for(let i=0;i<2;i++){
    const x=-1.482+.118*i;
    box(red,x,1.206,.521,.084,.09,.084);box(gold,x,1.243,.521,.091,.019,.091);
    oval(i?jade:gold,x,1.279,.521,.041,.039,.041);
  }
  box(dark,1.228,1.176,.147,.553,.032,.894);
  box(teal,1.228,1.195,.147,.527,.009,.87);
  for(let j=0;j<8;j++){
    const x=1.111+.237*(j%2),z=.469-.214*Math.floor(j/2);
    disc(white,x,1.224,z,.061,.056,.095);
    ring(blue,x,1.245,z,.092,.0048);
    ring(white,x,1.254,z,.094,.0065);
    disc(dyes[j],x,1.254,z,.084,.005);
    oval(dyes[j],x+.017,1.256,z-.012,.048,.009,.04);
    contact(x,1.2,z,.147,.133,.52);
  }
  scroll(1.236,1.219,-.514,.471,.058,teal);
  scroll(1.236,1.218,-.39,.452,.057,0xe59e5d);
  // 左侧百宝格。层板分区收纳纸笺、画筒和瓷器
  origin(-4.412,-.48,PI/2);
  contact(0,.321,.05,2.17,.521);
  box(dark,0,1.558,-.32,3.47,2.297,.045);
  for(let i=-1;i<=1;i++){
    for(let j=0;j<3;j++)drawer(i*1.132,.573+.195*j,.284,1.081,.18);
    for(const h of [.431,1.087,1.618,2.153,2.695]){
      if(!i)box(wood,0,h,0,3.49,.066,.694);
      if(!i)box(brass,0,h,.349,3.48,.009,.009);
    }
    for(let j=0;j<6;j++){
      const y=1.155+j*.073;
      box(dyes[(i+8+j)%8],i*1.13+.019*sin(j*3),y,-.015,.9,.054,.524);
      box(white,i*1.13+.019*sin(j*3),y+.024,-.015,.902,.013,.528);
      box(gold,i*1.13+.31,y,.257,.07,.049,.017);
    }
    for(let j=0;j<3;j++)scroll(i*1.13,1.726+.139*j,.15,.872,.069,[teal,pink,paper][(j+i+3)%3]);
    if(i===0)porcelain(0,2.187,.048,.96);
    else for(let k=-1;k<=1;k++)porcelain(i*1.13+k*.284,2.187,.015,.66+.18*cos(k*2),k?teal:blue);
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.132;
    box(wood,x,1.532,0,.061,2.423,.71);box(edge,x,1.564,.358,.075,2.313,.027);
    for(const h of [.418,1.09,2.684])box(gold,x,h,.365,.077,.052,.024);
  }
  box(edge,0,2.762,0,3.61,.081,.789);
  // 右侧晾笺架和案几
  origin(4.38,.536,-PI/2);
  contact(0,.321,0,1.205,.492);
  for(const s of [-1,1]){
    box(dark,s*.916,.385,0,.178,.127,.75);box(wood,s*.916,1.447,0,.073,2.184,.083);
    oval(gold,s*.916,2.541,0,.058,.082,.058);
  }
  for(let j=0;j<2;j++){
    const y=2.392-j*.85;
    rod(bamboo,[-1.095,y,0],[1.095,y,0],.041);
    for(let i=-1;i<=1;i++){
      const x=i*.562,c=[pink,ochre,jade,0x699dc4,0xe67845,0x9f739a][3*j+i+1];
      box(c,x,y-.314,.055,.491,.705,.023);box(c,x,y-.205,-.044,.491,.449,.024);
      for(const s of [-1,1]){
        box(gold,x+s*.211,y-.326,.072,.009,.63,.008);
        box(gold,x,y-.326+s*.315,.072,.43,.011,.008);
        box(dark,x+s*.169,y,.036,.031,.14,.068);
      }
      for(let k=0;k<8;k++){
        const t=tau*k/8;
        oval(paper,x+.087*cos(t),y-.316+.087*sin(t),.077,.066,.026,.007,t,6);
      }
      oval(gold,x,y-.316,.08,.045,.045,.009);
    }
  }
  origin(4.34,-1.559,-PI/2);
  box(wood,0,1.035,0,1.611,.092,.714);box(brass,0,1.044,.36,1.603,.012,.009);
  contact(0,.321,0,1.06,.523);
  for(const s of [-1,1])for(const d of [-1,1])box(dark,.68*s,.667,.272*d,.078,.692,.079);
  porcelain(.303,1.081,0,1.14);plum(.303,1.081,0,1.14);
  for(let i=0;i<4;i++)scroll(-.41,1.143+.114*i,.06,.512,.057,[paper,teal,red,ochre][i]);
  // 后墙洒金山水立轴与小灯
  origin(0,-2.865);
  box(teal,0,1.934,-.13,1.761,1.829,.044);
  box(gold,0,1.96,-.101,1.618,1.576,.015);
  box(paper,0,1.96,-.09,1.575,1.533,.015);
  for(const y of [1.024,2.856]){
    rod(dark,[-.994,y,-.118],[.994,y,-.118],.042);
    for(const s of [-1,1])rod(gold,[.931*s,y,-.118],[.978*s,y,-.118],.048);
  }
  oval(red,.328,2.404,-.066,.152,.152,.01,0,22);
  for(let i=0;i<3;i++){
    const c=[0xa1b59e,0x518887,0x245758][i];
    const ridge=x=>1.48+.42-.18*i+.17*sin(6*x+1.94*i)+.081*cos(12*x+i*4)+.035*sin(24*x);
    const col=new T.Color(c),z=-.046+.017*i;
    for(let j=0;j<=96;j++){
      const x=-.754+j*(1.508/96),k=body.p.length/3;
      push(body.p,x,1.222,z);push(body.p,x,ridge(x),z);
      body.n.push(0,0,1,0,0,1);
      body.c.push(col.r*.65,col.g*.7,col.b*.76,col.r,col.g,col.b);
      if(j)body.i.push(k-2,k,k-1,k-1,k,k+1);
    }
  }
  // 绢本留白，淡墨几笔写松枝和云气
  for(let j=0;j<4;j++)oval(white,.224+.095*j,2.255+.014*cos(j*2),-.052,.128,.012,.003,0,10);
  for(let j=0;j<3;j++){
    const x=-.59+j*.137,y=1.49+.11*sin(j*3.53),h=.72-j*.152,z=.007;
    rod(ink,[x,y,z],[x-.045,y+h*.55,z],.019,.011,6);
    rod(ink,[x-.045,y+h*.55,z],[x+.008,y+h,z],.012,.004,6);
    for(let k=0;k<5;k++){
      const d=k%2?-1:1,u=x+d*(.114-.019*k),v=y+h*(.35+.158*k);
      rod(ink,[x-.02,v-.056,z],[u,v,z],.007,.003,5);
      oval(0x153637,u,v,z+.009,.084-.007*k,.026,.009,.17*d);
      oval(0x244841,u-.034,v+.012,z+.017,.056,.022,.008,.2*d);
    }
  }
  for(let i=0;i<5;i++){
    const x=-.52+i*.09,y=2.31+.078*sin(i*1.5),z=-.046;
    for(const s of [-1,1])rod(ink,[x,y,z],[x+.052*s,y+.039-.01*s,z],.009,.001,5);
  }
  box(red,.618,2.493,-.061,.077,.103,.014);
  for(const s of [-1,1]){
    const x=1.318*s;
    contact(x,.322,0,.485,.226);
    box(dark,x,.733,0,.509,.813,.381);drawer(x,.773,.169,.432,.604);
    box(edge,x,1.152,0,.614,.076,.439);
    disc(dark,x,1.234,0,.154,.09,.142);
    dst=glow;disc(0xffb858,x,1.47,0,.161,.424,.161,8);dst=body;
    for(let j=0;j<8;j++){
      const t=j*tau/8;
      box(red,x+.162*sin(t),1.47,.162*cos(t),.017,.422,.017);
    }
    for(const y of [1.268,1.669])disc(dark,x,y,0,.19,.052,.192,8);
    for(const y of [1.304,1.635])disc(gold,x,y,0,.166,.017,.166,8);
    oval(gold,x,1.721,0,.049,.062,.049);
  }
  function join(b,m,name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    if(b.n.length)g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,b===shade?4:3));
    g.setIndex(b.i);const obj=new T.Mesh(g,m);obj.name=name;root.add(obj);return obj;
  }
  const furniture=join(body,new T.MeshStandardMaterial({vertexColors:true,roughness:.74}),'画具与陈设');
  furniture.castShadow=true;furniture.receiveShadow=true;
  const lamp=new T.MeshBasicMaterial({vertexColors:true});
  join(glow,lamp,'绢纱灯');
  join(shade,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),'接触阴影');
  return {root,update(t,night){lamp.color.setScalar(.93+(night?.46:.08)+.035*sin(3.2*t)+.016*sin(8.4*t))}};
}
