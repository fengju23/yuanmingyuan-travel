// 小白鹭。脚底为局部原点，沿 +Z 方向，单位为米。
// 身体与头部用刚性变换，颈、蓑羽及飞羽分别沿曲线变形，共用一张网格。
// The crane uses the same joints, with a longer, straighter neck, dark remiges and a red crown.
function makeEgret9(T,variant=0,crane=false){
  const {sin,cos,sqrt,PI,min,max,abs}=Math,tau=PI*2;
  const mix=(a,b,t)=>a+(b-a)*t,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const white=0xfffef5,silk=variant?0xeef7fb:0xf6faf7,shade=variant?0xc0d5e1:0xcddde3,
    grey=0xadc5d3,slate=0x263640,ink=0x101a24,iris=variant?0xf8b836:0xf8c745,
    skin=variant?0xb1d385:0xf1c451,legs=0x324044,feet=crane?0x354045:variant?0xdeb432:0xe5b332;
  const root=new T.Group();root.name=crane?'长春仙馆 · 丹顶鹤':'汀兰 · 小白鹭';
  const xyz=[],rgb=[],idx=[],runs=[],colors=new Map();
  function point(x,y,z,c,q=1){
    if(!colors.has(c))colors.set(c,new T.Color(c));
    const v=colors.get(c);
    xyz.push(x,y,z);rgb.push(v.r*q,v.g*q,v.b*q);
    return xyz.length/3-1;
  }
  // 固定部位。每段索引对应一套局部姿态。
  const chest=new T.Matrix4(),head=new T.Matrix4(),shin=new T.Matrix4();
  const legsRig=[-1,1].map(s=>({s,low:new T.Matrix4(),toe:new T.Matrix4()}));
  let joint=chest;
  function add(g,c,x,y,z,rot){
    const p=g.attributes.position,u=V(),k=xyz.length/3;
    for(let j=0;j<p.count;j++){
      u.fromBufferAttribute(p,j);if(rot)u.applyQuaternion(rot);
      point(x+u.x,y+u.y,z+u.z,c);
    }
    for(const j of g.index.array)idx.push(k+j);
    g.dispose();
    const last=runs[runs.length-1];
    if(last&&last.joint===joint)last.end=xyz.length;
    else runs.push({start:3*k,end:xyz.length,joint});
  }
  function egg(c,x,y,z,w,h,l,tilt=0,n=8){
    add(new T.SphereGeometry(1,n,Math.ceil(n*.68)).scale(w,h,l),c,x,y,z,
        tilt?new T.Quaternion().setFromAxisAngle(V(1),tilt):null);
  }
  function rod(c,a,b,r,R=r,n=6){
    const u=V(...a),v=V(...b),d=v.clone().sub(u);
    add(new T.CylinderGeometry(R,r,d.length(),n),c,...u.lerp(v,.5).toArray(),
      new T.Quaternion().setFromUnitVectors(V(0,1),d.normalize()));
  }
  egg(silk,0,0,0,.076,.089,.163,-.104,16);
  egg(white,0,.001,.086,.069,.081,.083,-.15,12);
  egg(shade,0,-.008,-.13,.049,.04,.077,.06,9);
  for(let j=-3;j<=3;j++){
    egg(j%2?silk:white,.009*j,-.007-abs(j)*.002,-.165,.014,.01,.087-abs(j)*.009,.102,6);
  }
  for(const {s,low,toe} of legsRig){
    joint=shin;
    egg(shade,.031*s,.021,-.005,.024,.059,.035,.24,8);
    const a=[s*.031,0,0],b=[s*.036,-.134,-.063],d=[s*.039,-.184,.11+s*.021];
    rod(legs,a,b,.007,.0049);
    egg(slate,...b,.008,.009,.008);
    joint=low;
    rod(legs,[b[0],0,0],d,.0054,.0038);
    rod(feet,[d[0],d[1]+.013,d[2]-.009],d,.0041,.0049);
    joint=toe;
    const x=.039*s,z=0;
    egg(feet,x,.002,z,.008,.006,.013);
    for(const j of [-1,0,1,2]){
      const end=[x+(j===2?s*.012:j*.027),-.003,z+([.054,.069,.053,-.033][j+1])];
      const p=[(x+end[0])*.5,.0005,(z+end[2])*.5];
      rod(feet,[x,.003,z],p,.0036,.0028,5);rod(feet,p,end,.0029,.0018,5);
      rod(legs,end,[end[0],-.004,end[2]+(j===2?-.004:.004)],.0018,.0003,5);
    }
  }
  joint=head;
  egg(crane?ink:white,0,0,-.006,.033,.035,.052,-.11,15);
  egg(crane?ink:silk,0,-.013,.009,.027,.018,.036,0,9);
  if(crane){
    egg(white,0,0,-.032,.032,.034,.033,-.095,13);
    egg(0xd12921,0,.027,-.005,.026,.014,.033,-.097,13);
  }
  // 黑喙的上下缘和鼻孔，眼先裸皮、金色虹膜与角膜高光。
  rod(crane?0xb19867:slate,[0,-.001,.022],[0,-.008,.145],.013,.0008,9);
  rod(crane?0x66523b:ink,[0,-.009,.024],[0,-.009,.143],.0085,.0007,8);
  for(const s of [-1,1]){
    egg(crane?ink:skin,s*.022,.001,.027,.006,.009,.025,.136,9);
    egg(ink,s*.0125,-.001,.047,.0017,.0014,.008,.12,7);
    egg(slate,s*.029,.005,.011,.0052,.0107,.0113,0,11);
    egg(iris,s*.032,.005,.011,.0042,.0088,.0093,0,10);
    egg(ink,s*.035,.005,.012,.003,.0059,.0055,0,10);
    egg(white,s*.037,.0073,.0136,.00155,.00165,.00165,0,7);
  }
  // 动态网格的拓扑只建立一次。
  function grid(nx,ny,cb,wrap=false){
    const pitch=nx+(wrap?0:1);
    for(let j=0;j<=ny;j++)for(let i=0;i<pitch;i++){
      const k=cb(i/nx,j/ny,j,i);
      if(j&&(i||wrap)){
        const a=i?k-1:k+pitch-1;
        idx.push(a-pitch,k-pitch,a,a,k-pitch,k);
      }
    }
  }
  const neckStart=xyz.length/3,neckN=22,ring=10;
  grid(ring,neckN,(u,h)=>point(0,0,0,crane&&h>.16&&cos(u*tau)<.53?ink:silk,.93+.07*cos(u*tau)),true);
  const wisps=[];
  function strand(type,s,j,c,width){
    const k=xyz.length/3;
    grid(2,6,(u,h)=>point(0,0,0,c,u===.5?1:.87));
    wisps.push({type,s,j,k,width});
  }
  for(const s of [-1,1]){
    if(!crane){strand(0,s,0,white,.0041);strand(0,s,1,silk,.0028)}
    for(let j=0;j<5;j++)strand(1,s,j,j%2?white:silk,.008);
    for(let j=0;j<4;j++)strand(2,s,j,crane?slate:j%2?silk:white,.005);
  }
  // 展翅的二维样板。每根初级飞羽有独立的尖端和滞后量。
  const feathers=[];
  for(const s of [-1,1]){
    function feather(x,z,X,Z,r,h,c,row){
      const ax=X-x,az=Z-z,len=Math.hypot(ax,az);
      grid(4,6,(u,v)=>{
        const w=r*(2*u-1)*sqrt(max(.002,1-((v-.32)/.68)**2));
        const a=x+ax*v-az*w/len,b=z+az*v+ax*w/len;
        const k=point(0,0,0,crane&&row<3?ink:c,.865+.135*sin(PI*u));
        feathers.push({k,s,a,b,h:h+.006*sin(PI*u)-.009*v*v,flex:v*v,row});
        return k;
      });
    }
    // 前缘、肱羽与腕羽的连续覆面
    grid(10,12,(u,v)=>{
      const a=.028+.374*v,b=.11-.19*u+.044*sin(v*PI)-.041*v;
      const k=point(0,0,0,silk,.88+.12*sin(PI*u));
      feathers.push({k,s,a,b,h:.018+.027*sin(PI*u),flex:0,row:0});
      return k;
    });
    grid(7,12,(u,v)=>{
      const t=tau*u,a=.026+.387*v,width=.016*(1-v**4)+.001;
      const b=.104+.044*sin(v*PI)-.041*v+width*cos(t);
      const k=point(0,0,0,silk);
      feathers.push({k,s,a,b,h:.026+width*sin(t),flex:0,row:0});
      return k;
    },true);
    for(let j=0;j<10;j++){
      const t=j/9;
      feather(.023+.252*t,.067,.081+.283*t,-.176-.025*sin(t*PI),.028,.013,j%2?silk:white,1);
    }
    for(let j=0;j<10;j++){
      const t=j/9;
      feather(.247+.104*t,.014+.065*t,.36+.223*sin(t*1.53),-.197+.238*t,.031,.012+.004*t,j%2?white:silk,2);
    }
    for(let j=0;j<13;j++){
      const t=j/12;
      feather(.035+.297*t,.089+.028*sin(PI*t),.057+.406*t,-.088+.069*t**4,.029,.038,j%2?white:silk,3);
    }
    for(let j=0;j<10;j++){
      const t=j/9;
      feather(.029+.292*t,.094+.029*sin(t*PI),.056+.318*t,.008+.012*sin(PI*t),.026,.047,white,4);
    }
  }
  const geom=new T.BufferGeometry();
  const pos=new T.Float32BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('position',pos);
  geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geom.setIndex(idx);geom.boundingSphere=new T.Sphere(V(0,.38,0),.78);
  const norm=new T.BufferAttribute(new Float32Array(xyz.length),3).setUsage(T.DynamicDrawUsage);
  geom.setAttribute('normal',norm);
  function normals(){
    const n=norm.array,p=pos.array,ix=geom.index.array;
    n.fill(0);
    for(let j=0;j<ix.length;j+=3){
      const a=3*ix[j],b=3*ix[j+1],c=3*ix[j+2];
      const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
      const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];
      const dx=y*w-z*v,dy=z*u-x*w,dz=x*v-y*u;
      n[a]+=dx;n[b]+=dx;n[c]+=dx;
      n[a+1]+=dy;n[b+1]+=dy;n[c+1]+=dy;
      n[a+2]+=dz;n[b+2]+=dz;n[c+2]+=dz;
    }
    for(let j=0;j<n.length;j+=3){
      const x=n[j],y=n[j+1],z=n[j+2],d=1/sqrt(x*x+y*y+z*z+1e-30);
      n[j]=d*x;n[j+1]=d*y;n[j+2]=d*z;
    }
    norm.needsUpdate=true;
  }
  const mesh=new T.Mesh(geom,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='雪羽';root.add(mesh);
  const nodes=Array.from({length:5},()=>V()),curve=new T.CatmullRomCurve3(nodes);
  const u=V(),v=V(),w=V(),orient=new T.Euler();
  const cp=Array.from({length:neckN+1},()=>V());
  const phase=variant*1.88;
  function update(t,fly=0,peck=0,beat=0){
    const f=fly,p=peck*(1-f),osc=t*(variant?21.4:20.2)+phase;
    const breath=sin(t*2.3+phase),flutter=sin(osc),pop=beat*f;
    const y=.39+.0027*breath*(1-f)-.025*p+.012*pop*flutter;
    chest.makeRotationX(.48*p-.045*f+.023*pop*cos(osc)).setPosition(0,y,0);
    shin.makeRotationX(1.128*f).setPosition(0,.322+.032*f+.054*sin(PI*f)+.012*pop*flutter,-.044);
    u.set(0,-.134,-.063).applyMatrix4(shin);
    for(const {s,low,toe} of legsRig){
      low.makeRotationX((2.093+.082*s)*f).setPosition(u);
      v.set(0,-.184,.11+.021*s).applyMatrix4(low);
      toe.makeRotationX(3.1*f).setPosition(v);
    }
    const yaw=(.21*sin(t*1.3+phase)+.076*sin(t*3.26))*(1-f)*(1-p);
    nodes[0].set(0,.027,.085).applyMatrix4(chest);
    function neck(j,Y,Z,A,B,H,D){
      nodes[j].set(yaw*.116*j/4,mix(mix(Y,A,p),H,f)+.008*pop*flutter+.004*breath*(1-p),
        mix(mix(Z,B,p),D,f));
    }
    neck(1,.521,crane?.126:.164,.31,.171,.4,.141);
    neck(2,crane?.647:.609,crane?.101:.076,.255,.194,.463,.093);
    neck(3,crane?.758:.674,crane?.118:.087,.198,.299,.492,.131);
    neck(4,crane?.813:.711,crane?.168:.155,.105,.341,.493,.204);
    head.makeRotationFromEuler(orient.set(.759*p+.041*sin(2.93*t+phase)*(1-p)*(1-f),yaw,-.061*breath*(1-p),'YXZ')).setPosition(nodes[4]);
    for(const run of runs){
      const m=run.joint.elements,d=pos.array;
      for(let k=run.start;k<run.end;k+=3){
        const x=xyz[k],y=xyz[k+1],z=xyz[k+2];
        d[k]=m[0]*x+m[4]*y+m[8]*z+m[12];
        d[k+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
        d[k+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
      }
    }
    for(let i=0;i<=neckN;i++)curve.getPoint(i/neckN,cp[i]);
    for(let i=0;i<=neckN;i++){
      const h=i/neckN,a=cp[i],r=.022+.035*(1-h)**4+.006*h**7;
      v.subVectors(cp[min(i+1,neckN)],cp[max(0,i-1)]).normalize();
      w.set(0,-v.z,v.y).normalize();
      for(let j=0;j<ring;j++){
        const b=tau*j/ring,k=r*cos(b);
        pos.setXYZ(neckStart+i*ring+j,a.x+r*sin(b),a.y+w.y*k,a.z+w.z*k);
      }
    }
    // 枕羽、胸饰羽和背部长蓑羽
    for(const {k,type,s,j,width} of wisps)for(let i=0;i<=6;i++){
      const h=i/6,q=sin(4.8*t+phase+j*.85+h*2+s)*h*h;
      for(let b=-1;b<=1;b++){
        const d=b*width*sqrt(1-h*h);
        if(!type){
          u.set(s*(.009+.013*h+.003*q)+d,.016+.052*h-.074*h*h+.008*q+.016*h*f,-.018-h*(.142-j*.043)).applyMatrix4(head);
        }else if(type===1){
          u.set(s*(.009+.009*j+.013*h)+d,.045-.156*h+.02*h*j+.004*q,.132+.056*h-.038*h*h-.005*j+.005*q).applyMatrix4(chest);
        }else{
          u.set(s*(.014+.011*j+.005*q)+d,.061-.016*j+.029*sin(PI*h)-.046*h*h+.009*q,-.052-.228*h+.017*h*j).applyMatrix4(chest);
        }
        pos.setXYZ(k+i*3+b+1,u.x,u.y,u.z);
      }
    }
    // 折翼先后掠再贴身。飞行时腕部略迟于肩部，羽尖最后翻转。
    const lift=.107+.048*sin(t*1.57)+.85*beat*sin(osc);
    const elbow=lift-.119+.48*beat*(sin(osc-.79)-sin(osc));
    const ca=cos(lift),sa=sin(lift),cb=cos(elbow),sb=sin(elbow);
    const open=sin(f*PI*.5),sweep=sin(f*PI);
    for(const {k,s,a,b,h,flex,row} of feathers){
      const first=min(.287,a),last=max(0,a-.287);
      const twist=(row===2?.037:.014)*flex*pop*cos(osc-a*2.1);
      const farX=.027+ca*first+cb*last;
      const farY=.019+sa*first+sb*last+h+twist;
      const nearX=.045+.024*sin(a*5.6)+.26*h-.032*max(0,a-.31)*3;
      const nearY=.006+.438*b+.34*h-.018*a;
      const nearZ=.105-.547*a+.446*b;
      u.set(s*mix(nearX,farX,open),mix(nearY,farY,open)+.049*sweep,
        mix(nearZ,b,open)-sweep*a*.27).applyMatrix4(chest);
      pos.setXYZ(k,u.x,u.y,u.z);
    }
    pos.needsUpdate=true;normals();
  }
  update(0,0,0,0);
  return {root,update};
}
