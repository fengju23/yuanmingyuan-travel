// 福海夜航 · 炉香、七弦与绢本长卷。每个案子的局部 +Z 朝向游人，+X 指向游人的右手。
function makeCabin10(T){
  const root=new T.Group();root.name='舟中清供';
  const {sin,cos,PI,sqrt,abs,max,min,pow}=Math,tau=2*PI;
  const V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
  const ebony=0x311b24,wood=0x763328,red=0xae2e22,ruby=0xd84a34,ink=0x23212b,
    brass=0xc18336,gold=0xffcf71,cream=0xffefc8,ivory=0xfff8e3,jade=0x6fbea6,
    blue=0x245794,sea=0x216566,leaf=0x38755a,vermilion=0xe25634;
  let seed=100;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // 一幅纹理图集，包含手卷、团花地毯、髹漆木纹案面和古琴断纹
  const canvas=document.createElement('canvas'),N=1536;canvas.width=canvas.height=N;
  const c=canvas.getContext('2d');c.lineJoin='round';c.lineCap='round';
  function poly(pts,col,stroke=0){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function ellipse(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=col;c.fill()}
  function line(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function frame(x,y,w,h,col,th){c.strokeStyle=col;c.lineWidth=th;c.strokeRect(x,y,w,h)}
  function grad(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function knot(x,y,k){
    c.save();c.translate(x,y);c.scale(k,k);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);ellipse(0,29,10,26,'#ffce75');ellipse(0,26,7,25,i%2?'#b83928':'#267271');ellipse(0,22,3,20,'#f5b44b');
    }
    ellipse(0,0,15,15,'#e9b560');ellipse(0,0,8,8,'#9e2b2d');c.restore();
  }
  line(0,0,1280,512,'#975932');frame(19,19,1242,474,'#fff0a8',10);
  line(27,27,1226,458,grad(27,458,'#f3d7a2','#fff2ce'));
  c.save();c.beginPath();c.rect(27,27,1226,458);c.clip();
  ellipse(709,134,65,65,grad(69,130,'#bd3b25','#f59042'));
  // 远山层峦与水线
  for(let i=0;i<4;i++){
    const color=['#d7c59d','#a1b49e','#80a594','#538078'][i],y=273+12*i;
    c.fillStyle=grad(y-128,120,color,'#f4e3be');c.beginPath();c.moveTo(26,y);
    for(let x=26;x<=1256;x+=3){
      const r=abs(x-690)/680;
      const h=(80+60*sin(x*.008+2.6*i)+32*sin(x*.027-i)+15*sin(x*.061+i)+9*random())*(r+.22)*(1.28-.24*i);
      c.lineTo(x,y-h);
    }
    c.lineTo(1256,y);c.fill();
  }
  line(24,308,1234,180,grad(308,180,'#f8e8c4','#77afa1'));
  for(let i=0;i<230;i++){
    const z=random(),x=random()*1280;
    line(x,312+z*174,6+random()*83,1+random()*2,abs(x-690)<83?'#efac5b90':i%3?'#fff4c786':'#16566a55');
  }
  function pavilion(x,y,s,n){
    c.save();c.translate(x,y);c.scale(s,s);line(-60,-5,120,5,'#532b26');
    for(let i=0;i<n;i++){
      line(-37,-43,74,38,'#e9b86d');
      for(let j=-3;j<=3;j++)line(j*12-2,-43,4,38,'#993629');
      poly([[-67,-51],[-44,-49],[-23,-57],[0,-71],[23,-57],[44,-49],[67,-51],[49,-38],[-49,-38]],'#19474b');
      poly([[-67,-51],[-44,-49],[-23,-57],[0,-71],[23,-57],[44,-49],[67,-51]],'#bb7932',3);
      c.translate(0,-48);c.scale(.79,.83);
    }
    line(-2,-34,4,20,'#4e261a');ellipse(0,-34,5,5,'#b5762d');c.restore();
  }
  function pine(x,y,h){
    poly([[x,y],[x-5,y-h*.5],[x+5,y-h]],'#102f33',h*.05);
    for(let j=0;j<8;j++){
      const d=j%2?1:-1,X=x+d*h*(.3-.026*j),Y=y-h*(.44+.079*j);
      poly([[x,Y+12],[X,Y]],'#1a3e37',h*.025);
      ellipse(X,Y,h*(.18-.01*j),.065*h,'#204946',.12*d);
      for(let a=0;a<9;a++)ellipse(X+h*.27*(random()-.5),Y-h*.07*random(),h*.074,h*.038,'#326357');
    }
  }
  for(const [x,y,w] of [[426,345,211],[991,362,195],[62,463,246],[1179,472,120]]){
    ellipse(x,y,w,13,'#285c55');ellipse(x-14,y-12,w*.83,13,'#557057');
    for(let j=0;j<46;j++)ellipse(x+w*(1.8*random()-.9),y-14,36*random()+3,random()*16,'#2d5850');
  }
  pavilion(408,329,1.22,3);pavilion(507,327,.91,1);pavilion(967,339,.98,2);
  for(const [x,y,h] of [[278,329,72],[319,327,114],[584,328,59],[864,343,80],[1060,345,119],[1079,348,82],[90,443,218],[180,446,127],[1190,465,94]])pine(x,y,h);
  for(let j=0;j<5;j++){
    const x=790+32*j,y=137-16*j+11*sin(j*2);
    poly([[x-14,y-9],[x,y],[x+14,y-7]],'#313531',2.7);
  }
  poly([[599,399],[707,399],[687,409],[618,409]],'#4f2f29');
  line(627,381,50,18,'#e2a355');line(646,381,6,18,'#753226');
  poly([[617,383],[630,374],[673,374],[685,383]],'#27585a');
  poly([[695,391],[714,416]],'#452925',2);
  c.fillStyle='#354339';c.font='bold 38px KaiTi,STKaiti,serif';c.textAlign='center';
  Array.from('福海夜泛').forEach((a,i)=>c.fillText(a,1199,83+i*43));
  frame(1185,226,28,27,'#bf492b',3);line(1191,231,7,17,'#bf492b');line(1201,231,7,17,'#bf492b');
  for(let i=0;i<4400;i++)line(random()*1280,random()*512,random()*6+.5,random()*2+.25,'#97572836');
  c.restore();
  // 地毯和案面
  line(0,512,1280,244,'#502433');line(14,526,1252,216,'#b34034');
  for(const [o,t,k] of [[11,3,'#ffc557'],[24,13,'#144d53'],[32,3,'#f1aa53'],[41,1,'#f3b666']])frame(o,512+o,1280-2*o,244-2*o,k,t);
  for(let j=0;j<48;j++)for(const y of [536,732])ellipse(31+j*26,y,6,3,'#e6ca7c');
  for(let i=-3;i<=3;i++){
    const x=640+177*i;
    if(i%2===0){ellipse(x,634,74,74,'#e5a548');ellipse(x,634,70,70,'#204558');ellipse(x,634,64,64,'#297775');knot(x,634,1.1)}
    else for(const y of [590,678])knot(x,y,.61);
  }
  for(let j=0;j<1280;j+=2)line(j,512,1,244,'#fcdb9633');
  line(0,756,1440,576,grad(756,576,'#a45534','#712e24'));
  for(let j=0;j<355;j++){
    const y=random()*574+757,x0=random()*200-200,step=90+random()*40,w=1+random()*16,p=[];
    for(let x=x0;x<1680;x+=35)p.push([x,y+w*sin((x+y)/step)*.25]);
    poly(p,j%2?'#45152140':'#eeaf5e22',random()*2+.4);
  }
  for(const [o,t,k] of [[10,9,'#572120'],[27,4,'#ffc375'],[44,2,'#ffc375']])frame(o,756+o,1440-2*o,576-2*o,k,t);
  for(let j=0;j<4;j++)knot(70+1300*(j%2),826+436*(j>>1),.6);
  line(0,1332,1440,204,grad(1332,204,'#371821','#792f23'));
  for(let j=0;j<250;j++){
    const x=random()*1440,y=1335+random()*194;
    poly([[x,y],[x+7,y+random()*11],[x+11,y+random()*10],[x+19,y+random()*13]],'#f1b05951',random()*1.5);
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const batch=()=>({p:[],c:[],i:[],u:[]}),obj=batch(),print=batch(),shade=batch(),lights=batch();
  const shades=new Map(),lamps=[[-1.133,1.865,-2.439],[1.133,1.865,-.689],[-1.133,1.865,1.061],[1.045,1.91,-2.86],[1.045,1.91,2.86]];
  let X=0,Z=0,C=1,S=0;
  function at(x=0,z=0,a=0){X=x;Z=z;C=cos(a);S=sin(a)}
  function point(b,x,y,z){b.p.push(X+C*x+S*z,y,Z+C*z-S*x)}
  // 舱室照明不依赖全局时辰，暖点光烘焙进顶点。临窗一侧稍泛蓝。
  function bake(b,color,nx,ny,nz){
    const a=b.p,k=a.length,x=a[k-3],y=a[k-2],z=a[k-1];
    let hot=.08*max(0,ny);
    for(let i=0;i<lamps.length;i++){
      const l=lamps[i],u=l[0]-x,v=l[1]-y,w=l[2]-z,d=u*u+v*v+w*w;
      if(d>4.84)continue;
      const facing=(u*nx+v*ny+w*nz)/sqrt(.0001+d);
      hot+=.39*(.41+.72*max(0,facing))/(.185+d);
    }
    const sky=.16+.09*ny+.07*nx*x,ao=min(1,max(.42,(y-.84)*1.24+.26));
    const light=.12*pow(max(0,.8*ny+.48*nx-.24*nz),12);
    b.c.push(ao*((sky+hot)*color.r+light*.79),ao*((sky+.73*hot)*color.g+light*.78),ao*((sky*1.51+.42*hot)*color.b+light*.66));
  }
  const u=V(),normal=V();
  function add(g,c,x,y,z,q,b=obj){
    if(!shades.has(c))shades.set(c,new T.Color(c));
    const color=shades.get(c),k=b.p.length/3;
    const {position:p,normal:n}=g.attributes;
    for(let j=0;j<p.count;j++){
      u.fromBufferAttribute(p,j);normal.fromBufferAttribute(n,j);
      if(q){u.applyQuaternion(q);normal.applyQuaternion(q)}
      point(b,x+u.x,y+u.y,z+u.z);
      if(b===lights){
        const v=1.24-.48*abs(normal.y);
        b.c.push(color.r*v,color.g*v,color.b*v)
      }else bake(b,color,C*normal.x+S*normal.z,normal.y,C*normal.z-S*normal.x);
    }
    for(let j=0;j<g.index.count;j++)b.i.push(k+g.index.getX(j));
    g.dispose();
  }
  function rot(x=0,y=0,z=0){return new T.Quaternion().setFromEuler(new T.Euler(x,y,z))}
  function box(c,x,y,z,w,h,d,a=0){add(new T.BoxGeometry(w,h,d),c,x,y,z,a?rot(0,0,a):null)}
  function rod(c,a,b,r,R=r,n=8){
    const v=V(...a),dir=V(...b).sub(v);
    add(new T.CylinderGeometry(R,r,dir.length(),n),c,...v.addScaledVector(dir,.5).toArray(),new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function disc(c,x,y,z,r,h,R=r,n=16,b=obj){add(new T.CylinderGeometry(R,r,h,n),c,x,y,z,null,b)}
  function oval(c,x,y,z,w,h=w,d=w,a=0,n=8){add(new T.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),c,x,y,z,a?rot(0,0,a):null)}
  function ring(c,x,y,z,r,w,n=20){add(new T.TorusGeometry(r,w,5,n),c,x,y,z,rot(PI/2))}
  function bow(c,pts,r,n=12){
    const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p)));add(new T.TubeGeometry(curve,n,r,6,false),c,0,0,0);
  }
  function lathe(c,x,y,z,profile,n=24){add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),c,x,y,z)}
  function shadow(x,y,z,w,d,alpha=.72){
    const b=shade,k=b.p.length/3;point(b,x,y+.0012,z);b.c.push(.036,.008,.008,alpha);
    for(let j=0;j<16;j++){
      const a=j*tau/16;point(b,x+w*cos(a),y+.0012,z+d*sin(a));
      const jx=b.p.length-3;b.p[jx]=min(1.356,max(-1.356,b.p[jx]));b.c.push(.036,.008,.008,0);
      b.i.push(k,k+1+(j+1)%16,k+1+j);
    }
  }
  const dull=new T.Color(0xfff5ee);
  function image(x,y,z,w,d,px,py,pw,ph,ns=14,nt=6,paper=0){
    for(let i=0;i<=ns;i++)for(let j=0;j<=nt;j++){
      const a=i/ns,t=j/nt,k=print.p.length/3;
      point(print,x+(a-.5)*w,y,z+(t-.5)*d);
      if(paper)print.c.push(paper,paper*.94,paper*.82);else bake(print,dull,0,1,0);
      print.u.push((px+2+(pw-4)*a)/N,1-(py+2+(ph-4)*t)/N);
      if(i&&j)print.i.push(k-nt-2,k-nt-1,k-1,k-1,k-nt-1,k);
    }
  }
  const Y=1.61;
  // 硬木画案、束腰、榫接牙板、铜脚套
  function table(){
    const w=1.76,d=.69;box(ebony,0,Y-.05,0,w-.055,.08,d-.035);
    box(wood,0,Y-.018,0,w,.036,d);box(brass,0,Y-.035,0,w+.004,.006,d+.004);
    image(0,Y+.0009,0,w,d,0,756,1440,576,24,10);
    for(const s of [-1,1]){
      box(wood,0,Y-.126,s*.278,1.546,.109,.043);
      box(gold,0,Y-.097,s*.302,1.5,.008,.006);
      box(brass,0,Y-.159,s*.301,1.32,.005,.008);
      box(wood,s*.758,1.162,0,.055,.049,.556);
      box(wood,s*.758,Y-.125,0,.055,.108,.556);
      for(const h of [-1,1]){
        const x=s*.76,z=h*.276;
        shadow(x,.902,z,.117,.124,.83);
        box(wood,x,1.22,z,.078,.636,.08);
        box(brass,x,1.239,z+.04*h,.006,.493,.004);
        box(ebony,x,.95,z,.088,.093,.092);
        box(brass,x,.983,z,.095,.019,.095);
        box(brass,x,1.45,z,.083,.022,.087);
        box(wood,x-s*.092,1.379,z,.221,.047,.042,s*.78);
        box(brass,x-s*.092,1.381,z+.022*h,.216,.006,.006,s*.78);
        box(brass,s*.83,Y-.024,.333*h,.092,.042,.03);
      }
    }
    for(let j=-4;j<=4;j++)box(j===0?gold:brass,j*.144,1.476,.305,.033,.033,.008,PI*.25);
  }
  function lantern(x,y,z){
    shadow(x,y,z,.153,.145);
    disc(ebony,x,y+.019,z,.109,.038,.12,8);
    disc(brass,x,y+.041,z,.106,.011,.097,8);
    disc(wood,x,y+.059,z,.081,.028,.074,8);
    disc(gold,x,y+.082,z,.061,.019,.098,8);
    disc(0xffab49,x,y+.118,z,.098,.063,.114,8,lights);
    disc(0xffdb89,x,y+.215,z,.114,.133,.114,8,lights);
    disc(0xffb953,x,y+.315,z,.114,.068,.096,8,lights);
    for(let i=0;i<8;i++){
      const a=i*tau/8,p=(r,h)=>[x+r*cos(a),y+h,z+r*sin(a)];
      for(const [r,h,R,H] of [[.098,.084,.114,.147],[.114,.147,.114,.281],[.114,.281,.098,.35]])rod(wood,p(r,h),p(R,H),.0048,.0048,5);
    }
    for(const h of [.145,.278])disc(brass,x,y+h,z,.116,.009,.116,8);
    disc(brass,x,y+.353,z,.101,.019,.085,8);disc(ebony,x,y+.37,z,.107,.021,.09,8);
    disc(wood,x,y+.387,z,.09,.022,.031,8);oval(gold,x,y+.409,z,.019,.024,.019);
  }
  function bench(x,z){
    at(x,z,-PI/2);
    box(ebony,0,1.272,0,1.135,.092,.527);
    box(brass,0,1.285,0,1.136,.008,.529);
    for(let j=-1;j<=1;j++){
      const x=j*.359;
      box(sea,x,1.349,0,.345,.067,.457);
      oval(0x40877d,x,1.377,0,.176,.041,.219,0,10);
      oval(gold,x,1.418,0,.023,.008,.023);
      for(const d of [-1,1])box(gold,x,1.356,d*.229,.343,.006,.004);
    }
    for(const a of [-1,1])for(const b of [-1,1]){
      box(wood,.496*a,1.067,.183*b,.072,.329,.069);
      box(brass,.496*a,.948,.183*b,.075,.027,.073);
      shadow(.496*a,.902,.183*b,.098,.09);
    }
  }
  // 居中的团花栽绒毯，边缘配穗
  at(0,0,-PI/2);
  box(0x63232c,0,.906,0,5.86,.012,1.05);
  image(0,.914,0,5.86,1.05,0,512,1280,244,28,5,.46);
  for(const s of [-1,1]){
    for(let i=-16;i<=16;i++)box(0xe6bb72,2.963*s,.907,i*.031,.088,.009,.017);
    bench(1.035,s*1.857);
    at(1.045,s*2.86);
    box(wood,0,1.254,0,.327,.706,.34);
    box(ebony,0,.952,0,.362,.089,.374);
    box(brass,0,1.463,0,.334,.018,.347);
    box(wood,0,1.604,0,.407,.044,.406);
    lantern(0,1.626,0);
    at(0,0,-PI/2);
  }
  // 茶席 · 莲瓣纹盖壶、三盏茶与桂花糕
  at(-.97,-1.75,PI/2);table();lantern(.689,Y,-.163);
  const t=Y+.051;
  box(ebony,-.037,Y+.018,.029,.904,.032,.527);
  box(brass,-.037,Y+.028,.029,.908,.007,.533);
  for(let j=-6;j<=6;j++)box(wood,-.037,t-.008,.029+j*.036,.857,.016,.03);
  for(const a of [-1,1]){
    box(wood,-.037,Y+.046,.029+.247*a,.91,.04,.029);
    box(wood,-.037+.437*a,Y+.046,.029,.031,.04,.489);
    box(gold,-.037,Y+.066,.029+.247*a,.847,.002,.005);
  }
  function petals(x,y,z,r,h,n,col){
    for(let i=0;i<n;i++){
      const a=tau*i/n;
      oval(col,x+r*cos(a),y,z+r*sin(a),h*.36,h,h*.36,.33*cos(a),5);
      oval(gold,x+r*cos(a+PI/n),y+h*.68,z+r*sin(a+PI/n),h*.16,h*.16,h*.16,0,5);
    }
  }
  function teapot(x,y,z){
    shadow(x,y,z,.221,.188,.9);
    lathe(ivory,x,y,z,[[.079,0],[.084,.021],[.13,.053],[.146,.094],[.142,.142],[.12,.181],[.083,.208],[.084,.221]],28);
    for(const [r,h,col] of [[.083,.01,blue],[.136,.07,blue],[.143,.143,sea],[.119,.184,blue],[.087,.22,gold]])ring(col,x,y+h,z,r,.004,24);
    petals(x,y+.105,z,.145,.026,16,blue);
    disc(blue,x,y+.226,z,.103,.012,.105,24);
    oval(ivory,x,y+.23,z,.106,.034,.106,0,18);
    ring(blue,x,y+.258,z,.057,.003,16);
    disc(gold,x,y+.27,z,.021,.019,.012);
    oval(blue,x,y+.288,z,.025,.023,.025,0,12);
    bow(ivory,[[x+.109,y+.055,z],[x+.184,y+.062,z],[x+.216,y+.154,z],[x+.174,y+.211,z],[x+.096,y+.196,z]],.018,17);
    for(let j=0;j<4;j++)rod(blue,[x+.216,y+.112+j*.012,z],[x+.217,y+.115+j*.012,z],.0185,.0185,8);
    const pts=[[-.10,.08,.051],[-.164,.104,.041],[-.19,.149,.033],[-.21,.18,.024],[-.258,.20,.025]];
    for(let j=1;j<pts.length;j++){
      const [x0,y0,r0]=pts[j-1],[x1,y1,r1]=pts[j];
      rod(ivory,[x+x0,y+y0,z],[x+x1,y+y1,z],r0,r1,14);
      if(j!==4)oval(ivory,x+x1,y+y1,z,r1,r1,r1,0,10);
    }
    rod(blue,[x-.249,y+.196,z],[x-.259,y+.201,z],.026,.026,16);
    rod(ink,[x-.26,y+.201,z],[x-.261,y+.2015,z],.018,.018,16);
  }
  teapot(-.083,t,-.055);
  function cup(x,y,z){
    shadow(x,y,z,.117,.104,.91);
    disc(blue,x,y+.011,z,.056,.018,.09,20);
    disc(ivory,x,y+.019,z,.089,.008,.09,20);
    ring(blue,x,y+.023,z,.077,.002);
    lathe(ivory,x,y+.023,z,[[.036,0],[.037,.015],[.057,.041],[.069,.079],[.071,.084],[.066,.084],[.06,.064],[.03,.021]],20);
    ring(blue,x,y+.10,z,.069,.0036);
    ring(gold,x,y+.108,z,.069,.0024);
    disc(0xb26020,x,y+.091,z,.059,.003,.061,24);
    oval(0xffba4a,x,y+.093,z-.04,.025,.001,.004);
    petals(x,y+.073,z,.06,.011,11,blue);
  }
  cup(-.299,t,.141);cup(.027,t,.15);cup(.272,t,.079);
  const px=.605,pz=.137;
  shadow(px,Y,pz,.203,.187);
  disc(sea,px,Y+.023,pz,.102,.034,.15,24);
  disc(jade,px,Y+.039,pz,.148,.013,.157,24);ring(gold,px,Y+.047,pz,.154,.004);
  for(let i=0;i<4;i++){
    const a=i*tau/3,x=px+(i===3?0:.072*cos(a)),z=pz+(i===3?0:.072*sin(a)),h=Y+.073+(i===3?.05:0);
    disc(0xffd781,x,h,z,.046,.05,.048,12);disc(cream,x,h+.024,z,.048,.008,.045,12);
    for(let j=0;j<5;j++)oval(0xf39635,x+.016*cos(j*tau/5),h+.029,z+.016*sin(j*tau/5),.009,.004,.009,0,5);
  }
  function blossom(x,y,z){
    shadow(x,y,z,.166,.155);
    lathe(blue,x,y,z,[[.061,0],[.065,.01],[.084,.046],[.091,.106],[.078,.156],[.039,.189],[.033,.243],[.05,.255],[.046,.261],[.026,.247]],18);
    for(const [r,h] of [[.058,.004],[.087,.055],[.086,.141],[.036,.23],[.05,.26]])ring(gold,x,y+h,z,r,.004);
    petals(x,y+.097,z,.091,.024,12,ivory);
    disc(ink,x,y+.24,z,.03,.007);
    for(const d of [-1,0,1]){
      const X=x+.12*d,H=y+.477-.068*d,Z=z-.039*d;
      rod(ebony,[x,y+.206,z],[X,H,Z],.009,.005,6);
      for(let i=0;i<3;i++){
        const xx=X+(i===1?-.058:.05),yy=H+i*.053,zz=Z+.037*(i-1);
        rod(wood,[X,H-.021,Z],[xx,yy,zz],.005,.003,5);
        oval(leaf,xx-.022,yy-.028,zz,.031,.013,.013,.45,6);
        for(let j=0;j<5;j++)oval(i===2?0xffb19c:0xf45f55,xx+.017*cos(j*tau/5),yy+.017*sin(j*tau/5),zz,.016,.015,.01,0,6);
        oval(gold,xx,yy,zz+.011,.009);
      }
    }
  }
  blossom(-.65,Y,-.124);
  for(let j=0;j<2;j++){
    const x=-.709+j*.145,h=.17-j*.035;
    shadow(x,Y,.132,.086,.085);
    disc(j?sea:red,x,Y+h/2,.132,.066,h,.066,16);
    disc(brass,x,Y+h,.132,.07,.021,.071,16);disc(gold,x,Y+h+.01,.132,.052,.009,.048);
    for(const m of [.021,h-.031])ring(gold,x,Y+m,.132,.065,.003);
  }
  // 仲尼式桐琴，弧面、十三徽与七根独立弦。琴首在右，余弦垂在案边。
  at(.97,0,-PI/2);table();lantern(-.689,Y,-.163);
  {
    const z=.089,y=Y+.039;
    const outline=[[-.739,.102],[-.705,.106],[-.629,.108],[-.616,.084],[-.59,.082],[-.528,.085],[-.508,.11],[.323,.14],[.354,.141],[.372,.116],[.448,.116],[.479,.119],[.504,.142],[.648,.146],[.681,.136],[.739,.129]];
    const arc=t=>y+.055+.026*(1-t*t);
    const shine=new T.Color(0xffefd2);
    shadow(0,Y,z,.792,.227,.8);
    for(const a of [-1,1])for(const s of [-1,1]){
      const x=a>0?.572:-.496;
      box(ebony,x,Y+.02,z+.071*s,.082,.04,.036);
      box(gold,x,Y+.015,z+.071*s,.082,.006,.038);
    }
    for(let i=0;i<outline.length;i++){
      const [x,r]=outline[i];
      for(let j=0;j<=12;j++){
        const a=j/6-1,k=print.p.length/3;
        point(print,x,arc(a),z+a*r);bake(print,shine,0,.928,-a*.33);
        print.u.push((4+1430*(x+.739)/1.478)/N,1-(1337+j*16)/N);
        if(i&&j)print.i.push(k-14,k-13,k-1,k-1,k-13,k)
      }
      if(i===0)continue;
      const [u,w]=outline[i-1];
      for(const a of [-1,1]){
        const k=obj.p.length/3;
        for(const [X,R] of [[u,w],[x,r]])for(const h of [y,arc(1)]){
          point(obj,X,h,z+a*R);bake(obj,new T.Color(0x5f2726),0,0,a*S);
        }
        if(a===1)obj.i.push(k,k+2,k+1,k+1,k+2,k+3);else obj.i.push(k,k+1,k+2,k+1,k+3,k+2);
        for(const h of [y+.005,arc(1)-.002])rod(h===y+.005?brass:gold,[u,h,z+a*w],[x,h,z+a*r],.002,.002,6);
      }
    }
    for(const a of [-1,1]){
      const r=a>0?.129:.102,x=a*.738;
      box(ebony,x,y+.027,z,.006,.054,2*r);oval(ebony,x,y+.054,z,.003,.026,r,0,18);
      box(ebony,.667*a,y+.08,z,.022,.039,.174);
      box(cream,.667*a,y+.098,z,.016,.006,.174);
    }
    for(const m of [1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8]){
      const a=.667-1.334*m,r=.108+.032*(a+.5),z0=z-.074;
      disc(ivory,a,arc(.074/r)+.001,z0,m===.5?.0089:.0067,.004,undefined,10);
    }
    for(let j=-3;j<=3;j++){
      const a=z+j*.013,b=z+j*.018,h=y+.102;
      rod(j===0?ivory:cream,[-.667,h,a],[.667,h,b],.00163+j*.00009,.00163+j*.00009,6);
      rod(cream,[-.667,h,a],[-.74,y+.059,a],.0014,.0014,5);
      rod(cream,[.667,h,b],[.724,y+.077,b],.0014,.0014,5);
      oval(gold,.718,y+.078,b,.0068,.006,.0067,0,6);
    }
    for(const a of [-1,1]){
      const x=.656+a*.034;
      bow(a===1?ruby:gold,[[x,y+.026,z+.056],[x,y+.012,z+.186],[x,Y+.002,.363],[x,Y-.165,.373]],.004);
      oval(jade,x,Y-.163,.373,.014);oval(gold,x,Y-.187,.373,.012,.018,.012);
      rod(red,[x,Y-.192,.373],[x,Y-.293,.375],.012,.022);
    }
  }
  // 小香炉与谱册
  {
    const x=.626,z=-.183;
    shadow(x,Y,z,.165,.159);
    for(let j=0;j<3;j++)disc(brass,x+.069*sin(j*tau/3),Y+.024,z+.069*cos(j*tau/3),.013,.048,.026,8);
    lathe(sea,x,Y,z,[[.052,.038],[.098,.052],[.118,.082],[.107,.128],[.083,.144],[.086,.156],[.102,.16],[.099,.172],[.065,.141]],20);
    for(const [r,h] of [[.099,.051],[.114,.101],[.099,.169]])ring(gold,x,Y+h,z,r,.004);
    for(const d of [-1,1])bow(brass,[[x+.083*d,Y+.149,z],[x+.128*d,Y+.189,z],[x+.145*d,Y+.145,z],[x+.104*d,Y+.081,z]],.008);
    disc(0xfed4a1,x,Y+.15,z,.079,.011,.084);
    for(let j=-1;j<=1;j++){
      const tip=[x+j*.054,Y+.362,z];
      rod(brass,[x+j*.014,Y+.15,z],tip,.003,.003,6);
      oval(ruby,...tip,.005);
    }
    for(let j=0;j<3;j++){
      const y=Y+j*.032,x=.236-.016*j;
      box(cream,x,y+.016,z,.365,.029,.207);box(j===2?blue:sea,x,y+.031,z,.371,.005,.218);
      for(let i=0;i<5;i++)box(cream,x-.163,y+.034,z-.081+.041*i,.044,.003,.004);
      box(cream,x+.12,y+.035,z-.021,.036,.003,.121);
      for(let i=0;i<4;i++)box(ink,x+.12,y+.037,z-.065+.028*i,.018,.001,.013);
    }
  }
  // 福海夜泛 · 绫边长卷、湖笔与寿山朱印
  at(-.97,1.75,PI/2);table();lantern(.689,Y,-.163);
  {
    const h=Y+.008;
    box(cream,-.069,h-.004,.022,1.168,.008,.463);
    image(-.069,h+.0007,.022,1.168,.463,0,0,1280,512,6,3,.95);
    for(const d of [-1,1]){
      const x=-.069+.578*d,z=.022,y=h+.036;
      const spin=(c,a,b,r)=>rod(c,[x,y,z+a],[x,y,z+b],r,r,20);
      shadow(x,h,z,.083,.257);
      spin(ebony,-.313,.313,.017);spin(cream,-.233,.233,.041);
      spin(sea,-.224,.224,.042);
      for(const m of [-1,1]){
        spin(brass,.247*m,.263*m,.022);spin(ebony,.263*m,.304*m,.023);
        spin(gold,.292*m,.297*m,.024);spin(gold,.202*m,.215*m,.043);spin(cream,.17*m,.174*m,.0426);
      }
    }
    const x=-.777;
    shadow(x,Y,-.12,.093,.153);
    box(ink,x,h+.019,-.12,.141,.054,.233);disc(ebony,x,h+.051,-.137,.058,.017);
    disc(0x171d22,x,h+.06,-.137,.047,.004);box(gold,x,h+.046,-.04,.083,.005,.006);
    const y=Y+.064;
    for(let j=0;j<2;j++){
      const z=.074+j*.124;
      shadow(x,Y,z,.081,.079);
      box(j?vermilion:jade,x,y-.009,z,.086,.11,.086);
      box(gold,x,y+.031,z,.091,.012,.091);oval(j?gold:sea,x,y+.062,z,.033,.022,.033);
    }
    shadow(.692,Y,.165,.145,.151);
    disc(brass,.692,Y+.029,.165,.099,.056,.106,20);disc(ruby,.692,Y+.06,.165,.091,.01,.091,20);
    ring(gold,.692,Y+.064,.165,.1,.004);
    for(const j of [0,1]){
      const x=-.339+.032*j,z=.295-.031*j;
      for(const [a,b,color,r,R] of [[0,.555,brass,.009,.009],[.02,.051,ink,.01,.01],[.492,.54,ink,.01,.01],[.546,.557,gold,.01,.01],[.557,.594,cream,.009,.012],[.594,.65,j?ink:red,.012,.001]])rod(color,[x+a,Y+.012+a*.05,z],[x+b,Y+.012+b*.05,z],r,R);
    }
    for(let j=0;j<3;j++)oval(jade,.168,Y+.011,.247+.031*j,.018,.024,.017);
  }
  function assemble(b,name,opt){
    const g=new T.BufferGeometry();
    for(const [key,v,n] of [['position',b.p,3],['color',b.c,b===shade?4:3],['uv',b.u,2]]){
      if(v.length)g.setAttribute(key,new T.Float32BufferAttribute(v,n));
    }
    g.setIndex(b.i);g.computeBoundingSphere();
    const m=new T.MeshBasicMaterial({vertexColors:true,...opt}),mesh=new T.Mesh(g,m);
    mesh.name=name;root.add(mesh);return mesh;
  }
  assemble(obj,'漆案与清供');
  assemble(print,'绢画与织纹',{map:tex});
  assemble(lights,'八角宫灯',{toneMapped:false});
  assemble(shade,'案上投影',{transparent:true,depthWrite:false});
  // 单批镜头朝向的烟带。茶面短促，香烟绵长，均锚定于船体而不随镜头平移。
  {
    const b=batch();
    function plumes(x,y,z,h,phase,width){
      const steps=h>0?22:1;
      for(let j=0;j<=steps;j++)for(const a of [-1,1]){
        const i=b.p.length/3;
        b.p.push(x,y,z);b.c.push(h,phase,width);b.u.push(a,j/steps);
        if(j&&a===1)b.i.push(i-3,i-2,i-1,i-1,i-2,i);
      }
    }
    for(const [x,z] of [[-.299,.141],[.027,.15],[.272,.079]]){
      plumes(-.97+z,t+.094,-1.75-x,.228+x*.1,x*11,.044);
      plumes(-.954+z,t+.094,-1.751-x,.179-x*.14,x*11+2.5,.033);
    }
    for(let j=-1;j<=1;j++)plumes(1.153,Y+.366,.626+j*.054,.526,j*.81,.021);
    for(const l of lamps)plumes(l[0],l[1]-.04,l[2],0,0,.438);
    const g=new T.BufferGeometry();
    for(const [attr,array,size] of [['position',b.p,3],['uv',b.u,2],['shape',b.c,3]])g.setAttribute(attr,new T.Float32BufferAttribute(array,size));
    g.setIndex(b.i);
    const tick={value:0},m=new T.ShaderMaterial({
      uniforms:{clock10:tick},transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,
      vertexShader:`
        attribute vec3 shape;
        uniform float clock10;
        varying vec2 coord;
        varying float strength;
        void main(){
          coord=uv;
          vec3 p=position;
          float h=uv.y;
          float phase=shape.y+clock10*1.51;
          if(shape.x>0.){
            p.y+=shape.x*h;
            p.z+=shape.x*h*(.11*sin(phase-7.*h)+.085*sin(.67*phase-12.*h)+.15);
            p.x+=shape.x*h*(.11*cos(.78*phase-9.*h)-.09);
          }
          vec4 mv=modelViewMatrix*vec4(p,1.);
          if(shape.x>0.){
            mv.x+=uv.x*shape.z*(.47+1.1*h);
            strength=(.148+.04*cos(phase-6.*h))*smoothstep(0.,.13,h)*(1.-smoothstep(.14,1.,h));
          }else{
            mv.xy+=vec2(uv.x,h*2.-1.)*shape.z;
            strength=-1.;
          }
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        varying vec2 coord;
        varying float strength;
        void main(){
          if(strength>-.5){
            gl_FragColor=vec4(.96,.87,.70,strength*pow(max(0.,1.-coord.x*coord.x),2.));
          }else{
            float d=length(vec2(coord.x,coord.y*2.-1.));
            gl_FragColor=vec4(1.,.24,.042,.32*pow(max(0.,1.-d),3.5));
          }
          #include <colorspace_fragment>
        }`
    });
    m.forceSinglePass=true;
    const haze=new T.Mesh(g,m);haze.name='茶烟与灯晕';haze.renderOrder=2;haze.frustumCulled=false;
    haze.onBeforeRender=()=>{tick.value=performance.now()*.001};
    root.add(haze);
  }
  return root;
}
