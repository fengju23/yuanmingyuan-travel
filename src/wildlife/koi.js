function koiMap9(T,k){
  return canvas9(T,k,1024,1024,(g,rand,gradient,oval,line)=>{
    const [belly,body,back,blaze,fin,ray]=[
      ['#f5cab3','#fff5e4','#fff5db','#f3380a','#ffeedb','#dd854f'],
      ['#f7cead','#fef5d8','#fff1d5','#fb4a0d','#fff2d1','#b5794d'],
      ['#ffd589','#ffab19','#f3960a','#ffc13a','#ffe885','#df6509']
    ][k];
    g.fillStyle=gradient(0,0,0,768,belly,body,back,body,belly);g.fillRect(0,0,1024,770);
    function patch(x,y,w,h,col){
      oval(x,y,w,h,col);
      for(let i=0;i<19;i++){
        const a=i*Math.PI*2/19,r=.096+rand()*.33;
        oval(x+w*Math.sin(a)*.87,y+h*Math.cos(a)*.88,r*w,r*h,col);
      }
    }
    if(k<2){
      for(const [x,y,w,h] of [[165,376,85,117],[407,300,97,139],[494,403,104,111],[720,442,86,104],[798,339,59,93]]){
        patch(x,y,w,h,blaze);
      }
      if(k===1)for(const [x,y,w,h] of [[289,438,34,53],[375,378,41,56],[469,539,65,37],[584,335,49,81],[675,454,46,47],[759,265,48,36],[873,397,39,48]]){
        patch(x,y,w,h,'#152134');
      }
    }
    for(let i=0;i<46;i++)for(let j=0;j<31;j++){
      const x=265+j*24+i%2*12,y=16+16*i;
      g.save();g.translate(x,y);
      const glint=gradient(0,-13,6,13,'#67341c36','#8b593e0d','#fffcd54d','#fffbea20');
      line('M-9 -11 C21 -12 21 12 -9 11','#63230c52',1.6,glint);
      line('M1 -8 Q16 -4 6 7','#ffffdd8c',2);
      if(k===2)line('M-5 -6 Q2 0 -5 6','#c15f1956',2);
      g.restore();
    }
    for(const d of [-1,1]){
      g.save();g.translate(0,384);g.scale(1,d);
      line('M213 63 Q300 132 217 273','#7d341e79',6);
      line('M208 66 Q294 132 212 273','#fff8deb8',3);
      line('M114 161 Q170 172 222 234','#9e5e4344',4);
      for(let j=0;j<29;j++)oval(273+j*22,175+17*Math.sin(.2*j),2.4,2.1,'#68281168');
      g.restore();
    }
    for(let i=0;i<7300;i++){
      const x=rand()*1024,y=rand()*762;
      g.fillStyle=i%2?'#fffdfc60':'#62261b23';g.fillRect(x,y,1+rand()*2,1+rand()*2);
    }
    g.fillStyle=gradient(0,0,0,768,'#5b20323f','#ffe1b311','#fffaaa28','#fffdfc0a','#5b20323f');
    g.fillRect(0,0,1024,768);
    // A separate strip contains the delicate rays of all fins. White below it tints the eyes and lips.
    g.fillStyle=gradient(0,784,0,990,ray,fin,fin,'#fff2d2');g.fillRect(0,776,1024,216);
    for(let i=0;i<=32;i++){
      const x=i*32;
      line('M'+x+' 780q-12 111 0 204',ray,3.7);
      line('M'+(x+5)+' 780q-12 111 0 204','#fffceb',3);
      line('M'+(x-5)+' 902l-9 80',ray,1.6);
    }
    g.fillStyle='white';g.fillRect(0,996,1024,28);
  });
}
function carpShape9(T,k){
  const {sin,cos,PI,pow,abs,sqrt}=Math;
  const {p,grid,tube,orb,finish}=surfaces9(T);
  // Half-width, half-height and elevation at transverse stations, from lips to peduncle.
  const profile=[
    [.326,.014,.010,-.009],[.312,.024,.021,-.006],[.288,.037,.035,-.002],
    [.254,.048,.049,.001],[.206,.062,.062,.003],[.15,.067,.074,.004],
    [.092,.067,.077,.005],[.035,.061,.073,.006],[-.025,.049,.060,.005],
    [-.084,.036,.044,.003],[-.141,.024,.031,.002],[-.179,.016,.024,.003],[-.202,.007,.016,.003]
  ];
  function section(u){
    const s=u*(profile.length-1),i=Math.floor(s),t=s-i;
    const a=profile[Math.max(0,i-1)],b=profile[i],c=profile[Math.min(i+1,12)],d=profile[Math.min(i+2,12)];
    return b.map((v,h)=>v+.5*t*((c[h]-a[h])+t*((2*a[h]-5*v+4*c[h]-d[h])+t*(3*(v-c[h])+d[h]-a[h]))));
  }
  const ring=Array.from({length:49},(_,i)=>section(i/48));
  grid(32,48,(u,t,i,j)=>{
    const [z,w,h,y]=ring[j],a=(u-.5)*2*PI;
    return [w*sin(a),y+h*cos(a),z,0xffffff,.008+.969*(.326-z)/.528,.003+.742*u];
  });
  const lip=[0xf3a688,0xf6b88d,0xef8423][k],ivory=k===2?0xffe19a:0xffe8c6;
  orb(lip,0,-.009,.326,.016,.010,.007,14,8);
  orb(0x64272a,0,-.008,.332,.012,.0036,.002,14,6);
  orb(ivory,0,-.012,.332,.011,.002,.0017,14,5);
  orb(ivory,0,.003,-.201,.009,.016,.004,8,6);
  for(const d of [-1,1]){
    // Rounded cornea, bronze iris, specular glint and a tiny nostril.
    orb(0xbd6426,d*.04,.025,.259,.011,.013,.012,14,8);
    orb(0xffd677,d*.043,.026,.261,.010,.011,.011,14,8);
    orb(0x0b1621,d*.046,.028,.263,.008,.009,.009,14,8);
    orb(0xf7ffff,d*.048,.034,.265,.0029,.0029,.003,8,6);
    orb(0x712f1f,d*.019,.023,.298,.0025,.0023,.0037,8,5);
    tube(lip,[[.013*d,-.009,.326],[.022*d,-.015,.323],[.032*d,-.021,.31],[.047*d,-.023,.285],[.055*d,-.027,.271]],
      [.0026,.0022,.0016,.0011,.00023],5);
    tube(ivory,[[.017*d,-.005,.32],[.025*d,-.006,.318],[.031*d,-.008,.311],[.033*d,-.013,.302]],
      [.0017,.0014,.0009,.00025],5);
  }
  function fan(cols,rows,shape){
    grid(cols,rows,(u,v)=>[...shape(u,v),0xffffff,.018+.964*u,.77+.19*v]);
  }
  fan(44,10,(u,v)=>{
    const a=u*2-1,b=abs(a);
    const r=pow(b,1.25),tip=-.26-.073*r+.0025*cos(28*PI*u);
    return [.009*v*v*sin(a*PI),.003+a*(.018+(.086-.017*r)*v),-.167+(tip+.167)*v-.008*sin(v*PI)];
  });
  // The dorsal fin follows the back precisely, with a slightly arched leading ray.
  fan(30,6,(u,v)=>{
    const [z,w,h,y]=section(.40+.38*u),height=.049*pow(Math.max(0,sin(u*PI)),.51)*(1.33-.82*u);
    return [.003*v*sin(u*PI),y+h-.004+v*(height+.002*sin(13*PI*u)),z-v*.036];
  });
  fan(15,5,(u,v)=>[0,-.028-.017*(1-u)-v*.033*sin(PI*u),-.052-.065*u-.042*v]);
  const fins=[];
  for(const d of [-1,1]){
    for(let j=0;j<2;j++){
      const start=p.length/3;
      const x0=j?.026:.048,y0=j?-.052:-.028,z0=j?.055:.201;
      fan(20,6,(u,v)=>{
        const curve=pow(Math.max(0,sin(u*PI)),.55),s=j?.7:1;
        const x=x0+v*s*(.042+.061*curve-.022*u),y=y0-.013*u-.019*v*s+.008*sin(v*PI);
        const z=z0-.056*u-.102*v*s*pow(u,.74)-.015*v*s*curve;
        return [x*d,y,z];
      });
      fins.push({start,end:p.length/3,d,x0,y0,j});
    }
  }
  const g=finish();
  // Average the duplicated UV seam normal at the belly.
  const N=g.attributes.normal;
  for(let j=0;j<49;j++){
    const a=j*33,b=a+32,n=new T.Vector3().fromBufferAttribute(N,a);
    n.add(new T.Vector3().fromBufferAttribute(N,b)).normalize();
    N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z);
  }
  const map=koiMap9(T,k);
  const material=new T.MeshPhongMaterial({map,vertexColors:true,side:T.DoubleSide,
    specular:0x53453d,shininess:48,emissive:0x292521,emissiveMap:map});
  return {g,material,fins};
}
function makeKoi9(T,k=0){
  k=Math.max(0,Math.min(2,k|0));
  const root=new T.Group();root.name=['红白锦鲤','三色锦鲤','黄金锦鲤'][k];
  const assets=makeKoi9.assets||(makeKoi9.assets=[]);
  if(!assets[k])assets[k]=carpShape9(T,k);
  const {g,material,fins}=assets[k],geom=g.clone();
  geom.boundingSphere.radius+=.18;
  const fish=new T.Mesh(geom,material);fish.castShadow=true;root.add(fish);
  const pos=geom.attributes.position,nor=geom.attributes.normal;
  pos.setUsage(T.DynamicDrawUsage);nor.setUsage(T.DynamicDrawUsage);
  const P=g.attributes.position.array,N=g.attributes.normal.array,A=pos.array,B=nor.array;
  const {sin,cos,min,max}=Math,stops=128,step=.68/stops;
  const C=new Float32Array(stops+1),S=new Float32Array(stops+1);
  const X=new Float32Array(stops+1),Z=new Float32Array(stops+1);
  const bin=new Uint8Array(pos.count),fraction=new Float32Array(pos.count);
  for(let i=0;i<pos.count;i++){
    const u=min(stops-.00001,max(0,(.34-P[3*i+2])/step));
    bin[i]=Math.floor(u);fraction[i]=u-bin[i];
  }
  function update(t,energy=.5){
    const e=max(0,min(1,energy)),phase=t*(5.46+k*.4)+k*2.1;
    // Integrate the moving tangent along the spine. Length stays fixed while the caudal fin sweeps.
    for(let j=0;j<=stops;j++){
      const u=j/stops;
      const angle=(.016+.089*e)*sin(phase-u*5)+(.12+.83*e)*u*u*sin(phase-u*7.4);
      C[j]=cos(angle);S[j]=sin(angle);
      if(j){
        X[j]=X[j-1]-.5*step*(S[j]+S[j-1]);
        Z[j]=Z[j-1]+step*(1-.5*(C[j]+C[j-1]));
      }
    }
    A.set(P);B.set(N);
    for(const {start,end,d,x0,y0,j} of fins){
      const angle=.071+(.205+.11*e)*sin(phase*.76-j*1.2+.23*d),c=cos(angle),s=sin(angle);
      for(let i=3*start;i<end*3;i+=3){
        const x=P[i]-x0*d,y=P[i+1]-y0;
        A[i]=x0*d+c*x-d*s*y;A[i+1]=y0+c*y+d*s*x;
        B[i]=c*N[i]-d*s*N[i+1];B[i+1]=c*N[i+1]+d*s*N[i];
      }
    }
    for(let i=0,j=0;i<pos.count;i++,j+=3){
      const a=bin[i],b=a+1,v=fraction[i],u=1-v,c=C[a]*u+C[b]*v,s=S[a]*u+S[b]*v;
      const x=A[j],nx=B[j],nz=B[j+2];
      A[j]=x*c+X[a]*u+X[b]*v-X[stops/2];
      A[j+2]=P[j+2]-s*x+Z[a]*u+Z[b]*v-Z[stops/2];
      B[j]=nx*c+nz*s;B[j+2]=nz*c-nx*s;
    }
    pos.needsUpdate=nor.needsUpdate=true;
  }
  update(0,0);return {root,update};
}
