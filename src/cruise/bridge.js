// 月洞桥 · water plane y=0. Relief, masonry and baked lantern light share three draw calls.
function makeMoonBridge10(T){
  const root=new T.Group();root.name='月洞桥';
  const {sin,cos,abs,PI,max,min,sqrt,hypot}=Math,tau=2*PI,both=[-1,1];
  const top=x=>1.5+9.55*cos(x*PI/58),crown=8.8+.235;
  const solid={p:[],c:[],i:[]},wall={p:[],c:[],i:[],uv:[]},bloom={p:[],c:[],i:[],uv:[]};
  const palette=new Map(),white=0xc2d9dd,jade=0x8baab5,blue=0x648595,deep=0x355467,ink=0x1d3843;
  const brass=0xdf964a,gold=0xffce78,bronze=0x995235,red=0xab4028;
  let seed=923;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function rgb(num){
    if(!palette.has(num))palette.set(num,new T.Color(num));
    return palette.get(num)
  }
  function quad(a,b,c,d,color,k=1,batch=solid,uv){
    const {p,c:colors,i}=batch,ix=p.length/3,t=rgb(color);
    for(const pt of [a,b,c,d]){
      p.push(...pt);
      if(typeof k==='function')colors.push(...k(...pt,t));
      else colors.push(t.r*k,t.g*k,t.b*k)
    }
    i.push(ix,ix+1,ix+2,ix,ix+2,ix+3);
    if(uv)batch.uv.push(...uv)
  }
  // Warm pools beneath lamp niches and blue indirect light beside the water.
  function shade(x,y,z,t){
    const u=abs(x),h=top(x)-y;
    const r=(u-11.25)**2+(y-2.18)**2,s=(u-24.3)**2+(y-1.82)**2;
    const l=1/(1+r*.88)+.62/(1+s*.94)+.46/(1+.63*(h+1)**2+.62*((u+1.8)%10.8-5.4)**2);
    const f=.54+.19*min(1,max(0,y*.46))-.18*max(0,1-abs(h-.56)*1.4);
    return [t.r*f*.72+.51*l,t.g*f*.9+.189*l,t.b*f+.035*l]
  }
  function halo(x,y,z,w,col,k){
    const at=[x,y,z];
    quad(at,at,at,at,col,k,bloom,[-w,-w,w,-w,w,w,-w,w])
  }
  // Horizontal rectangular prism, optionally sloped along the length.
  function beam(x0,y0,x1,y1,z,h,d,c,k=1){
    const a=[x0,y0,z-d/2],b=[x1,y1,z-d/2],u=[x1,y1,z+d/2],v=[x0,y0,z+d/2];
    const e=[x0,y0-h,z-d/2],f=[x1,y1-h,z-d/2],g=[x1,y1-h,z+d/2],j=[x0,y0-h,z+d/2];
    quad(a,b,u,v,c,k*1.17);quad(v,u,g,j,c,k*.82);quad(a,b,f,e,c,k*.79);
    quad(a,v,j,e,c,k*.7);quad(b,u,g,f,c,k*.93);quad(e,f,g,j,c,k*.46)
  }
  const box=(x,y,z,w,h,d,c,k)=>beam(x-w/2,y,x+w/2,y,z,h,d,c,k);
  function profile(x,y,z,n,rings,off=0,lit=false){
    const P=(a,b)=>[x+a[1]*cos(b),y+a[0],z+a[1]*sin(b)];
    for(let j=1;j<rings.length;j++){
      let a=rings[j-1],b=rings[j];
      for(let i=0;i<n;i++){
        const t=tau*i/n+off,t1=t+tau/n;
        quad(P(a,t),P(a,t1),P(b,t1),P(b,t),b[2],(b[3]||1)*(lit?1:.81+.19*cos(t+.8)))
      }
    }
  }
  // Staggered blocks with chiseled edges; one repeating texture on the spandrels.
  function ashlar(){
    const cv=document.createElement('canvas');cv.width=1024;cv.height=512;
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#91a2aa';ctx.fillRect(0,0,1024,512);
    for(let i=0;i<6;i++)for(let j=-1;j<5;j++){
      let x=(j+(i%2)*.5)*256,y=i*512/6,w=256,h=512/6;
      const g=ctx.createLinearGradient(x,y,x,y+h),a=221+Math.floor(rand()*17);
      g.addColorStop(0,'rgb('+(a-18)+','+(a-15)+','+(a-13)+')');
      g.addColorStop(.15,'rgb('+a+','+(a+2)+','+(a+4)+')');g.addColorStop(1,'#d5d9d9');
      ctx.fillStyle=g;ctx.fillRect(x+1.3,y+1.3,w-2.6,h-2.6);
      ctx.fillStyle='#ffffff94';ctx.fillRect(x+1.3,y+1.5,w-2.6,1.6);ctx.fillRect(x+1.5,y+1.5,1.6,h-3);
      ctx.fillStyle='#2435373d';ctx.fillRect(x+3,y+h-3,w-5,1.8);
      for(let k=0;k<52;k++){
        const X=x+rand()*200,Y=y+rand()*h;
        ctx.strokeStyle=k%2?'#ffffff24':'#64828d17';ctx.lineWidth=rand()*1.9;
        ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(X+29,Y+rand()*7,X+rand()*58,Y+rand()*14-2);ctx.stroke()
      }
    }
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    map.wrapS=map.wrapT=T.RepeatWrapping;return map
  }
  function fill(x0,y0,x1,y1){
    const z0=2.706,n=8,H=x=>top(x)-.25;
    for(let j=0;j<n;j++)for(let sign of both){
      let z=sign*z0;
      const point=(x,y,t)=>[x,y+(H(x)-y)*t/n,z];
      const a=point(x0,y0,j),b=point(x1,y1,j),c=point(x1,y1,j+1),d=point(x0,y0,j+1);
      quad(a,b,c,d,0x9cafb6,shade,wall,[a[0]/5.8,a[1]/2.67,b[0]/5.8,b[1]/2.67,c[0]/5.8,c[1]/2.67,d[0]/5.8,d[1]/2.67])
    }
  }
  // Each opening has its own continuous soffit, dressed voussoirs and raised archivolt.
  for(const center of [0,-17.5,17.5]){
    const R=center?4.55:9.55,H=center?4.52:crown,n=center?23:41,scale=center?.67:1;
    const arch=(a,u,z)=>[center+(R+u*scale)*sin(a),(H+u*scale)*cos(a),z];
    for(let i=0;i<n;i++){
      const a=PI*(i/n-.5),b=PI*((i+1)/n-.5),mid=(a+b)/2;
      const [x,y]=arch(a,0,0),[X,Y]=arch(b,0,0);
      fill(x,y,X,Y);
      for(let k=0;k<6;k++){
        const z=-2.84+k*5.68/6,Z=z+5.68/6;
        const shadeK=(.44+.31*abs(k-2.5)/2.5)*(.84+.22*rand());
        quad(arch(a,0,z),arch(b,0,z),arch(b,0,Z),arch(a,0,Z),0x466777,shadeK);
        let h=.0015,e=.018;
        quad(arch(a+h,-.017,z+e),arch(b-h,-.017,z+e),arch(b-h,-.017,Z-e),arch(a+h,-.017,Z-e),0x698991,shadeK)
      }
      for(const s of both){
        function face(u,v,d,D,c,k=1,gap=0){
          quad(arch(a+gap,u,d*s),arch(b-gap,u,d*s),arch(b-gap,v,D*s),arch(a+gap,v,D*s),c,k)
        }
        const keystone=i===(n-1)/2,c=keystone?white:rand()>.5?jade:0x99b4bb;
        const f=.83+.12*rand(),d=keystone?2.944:2.871;
        face(0,1.05,2.725,2.725,deep,.76);
        face(0,.06,2.832,2.902,jade);face(.06,.132,2.902,2.902,white,.95);
        face(.132,.174,2.902,2.827,blue,.88);
        face(.174,.227,2.827,d,white,.76);
        face(.227,.811,d,d,c,f,.0014);
        face(.811,.864,d,2.83,deep,.83);
        face(.864,.925,2.832,2.903,white,.97);
        face(.925,1.012,2.903,2.903,jade,.83);face(1.012,1.05,2.903,2.699,blue,.68);
        if(i%2===0){
          const [x,y]=arch(mid,.52,0),r=scale*(keystone?.245:.106);
          const p=(t,k,z)=>[x+cos(t)*r*k,y+sin(t)*r*k,(d+z)*s];
          for(let k=0;k<8;k++){
            const t=tau*k/8,T=t+PI/4;
            quad(p(t,1,.01),p(T,1,.01),p(T,.73,.051),p(t,.73,.051),k<4?gold:bronze);
            quad(p(t,.73,.051),p(T,.73,.051),p(T,0,.084),p(t,0,.084),keystone?0xffedb6:0xffbe6d)
          }
          halo(x,y,s*(d+.115),r*3.2,0xff8933,.29)
        }
      }
    }
  }
  for(const sign of both){
    for(const [a,b] of [[9.55,12.95],[22.05,29]]){
      const steps=Math.ceil((b-a)/.42);
      for(let j=0;j<steps;j++)fill(sign*(a+(b-a)*j/steps),-.58,sign*(a+(b-a)*(j+1)/steps),-.58);
      box(sign*(a+b)/2,.398,0,b-a,.986,5.56,deep);
      box(sign*(a+b)/2,.508,0,b-a,.121,5.64,blue)
    }
    quad([sign*29,-.58,-2.708],[sign*29,-.58,2.708],[sign*29,1.24,2.708],[sign*29,1.24,-2.708],jade,.63)
  }
  // A boat passing beneath the crown sees a recessed lotus boss and two smaller blooms.
  for(const t of [-.57,0,.57]){
    const r=t?.76:1.386;
    function boss(a,m,k){
      const u=t+r*m*cos(a)/9.55;
      return [(9.55-k)*sin(u),(crown-k)*cos(u),r*m*sin(a)]
    }
    for(let i=0;i<32;i++){
      const a=tau*i/32,b=a+PI/16;
      for(const [m,M,d,D,c] of [[1,.955,.043,.087,jade],[.955,.926,.087,.092,brass],[.926,.884,.092,.052,blue],[.884,0,.052,.061,0x325461]])
        quad(boss(a,m,d),boss(b,m,d),boss(b,M,D),boss(a,M,D),c,.81)
    }
    for(let j=0;j<2;j++)for(let i=0;i<12;i++){
      const a=(i+j*.5)*PI/6,k=j?.58:1,h=j?.042:0;
      for(let s of both)quad(boss(a,.13,.109+h),boss(a+.24*s,.54*k,.088+h),boss(a,.844*k,.118+h),boss(a,.55*k,.148+h),s>0?(j?gold:white):(j?bronze:jade),.83)
    }
    for(let i=0;i<12;i++){
      const a=tau*i/12,b=a+PI/6;
      quad(boss(a,.166,.114),boss(b,.166,.114),boss(b,.117,.203),boss(a,.117,.203),brass);
      quad(boss(a,.117,.203),boss(b,.117,.203),boss(b,0,.235),boss(a,0,.235),0xffdf9f)
    }
  }
  // A folded lotus lantern, with two rows of warm faceted silk petals.
  function lotus(x,y,z,r){
    profile(x,y,z,12,[[0,.33*r],[.09*r,.72*r,brass],[.125*r,.77*r,gold],[.19*r,.5*r,bronze]]);
    for(const j of [0,1])for(let i=0;i<8;i++){
      const az=(i+j*.5)*tau/8;
      const p=(angle,u,h)=>[x+r*u*cos(az+angle),y+h*r,z+r*u*sin(az+angle)];
      const a=p(0,.14,.15),b=p(-.38,j?.49:.76,j?.66:.41),c=p(0,j?.61:1,j?1.12:.68),
        d=p(.38,j?.49:.76,j?.66:.41),e=p(0,j?.58:.82,j?.61:.36);
      for(const [u,v,k] of [[a,b,0],[b,c,1],[c,d,2],[d,a,3]])
        quad(u,v,e,e,(j?[0xff9d48,0xffe299,0xffc974,0xf98037]:[0xe44b2d,0xff8255,0xffaf72,0xf44532])[k]);
    }
    profile(x,y,z,8,[[.38*r,.22*r],[.88*r,.42*r,0xffcd5b],[1.17*r,.29*r,0xffec9e],[1.42*r,0,0xfff7c6]],0,true);
    halo(x,y+.83*r,z,2.54*r,0xff8831,.57);
    halo(x,y+1.18*r,z,1.17*r,0xffaa44,.87)
  }
  // Cutwaters and oval rosettes on both elevations.
  function carving(x,y,z,s,r){
    const p=(a,u,k)=>[x+r*u*cos(a),y+r*u*sin(a),s*(z+r*k)];
    for(let i=0;i<24;i++){
      const a=tau*i/24,b=tau*(i+1)/24,f=.72+.24*sin(a+.47);
      for(const [m,n,u,w,c] of [[1,.916,0,.125,white],[.916,.83,.125,.128,jade],[.83,.76,.128,.092,deep],[.76,0,.092,.092,ink]])
        quad(p(a,m,u),p(b,m,u),p(b,n,w),p(a,n,w),c,f)
    }
    for(let i=0;i<12;i++){
      const a=tau*i/12,b=p(a,.72,.148),center=p(a,.2,.163);
      for(const k of both)quad(center,p(a+k*.228,.46,.121),b,p(a,.49,.216),k>0?0xd3b483:0x739199)
    }
    for(let i=0;i<8;i++){
      const a=tau*i/8,b=a+PI/4;
      quad(p(a,.227,.163),p(b,.227,.163),p(b,.12,.224),p(a,.12,.224),brass);
      quad(p(a,.12,.224),p(b,.12,.224),p(b,0,.25),p(a,0,.25),gold)
    }
  }
  for(const s of both)for(const q of both)for(const near of [true,false]){
    const x=q*(near?11.25:24.3),r=near?1:.76,z=2.71*s,y=near?1.32:1.08;
    function pier(h,H,w,W,c){
      const p=(i,R,t)=>[x+R*r*sin(i*PI/4),t,z+s*r*R*1.31*cos(i*PI/4)];
      for(let k=-2;k<2;k++){
        quad(p(k,w,h),p(k+1,w,h),p(k+1,W,H),p(k,W,H),c,.77+.12*k);
        quad(p(k,W,H),p(k+1,W,H),p(k+1,0,H),p(k,0,H),c)
      }
    }
    pier(-.65,.264,1.43,1.43,deep);pier(.264,.35,1.43,1.36,blue);
    pier(.35,y-.227,1.34,1.25,0x8b9593);
    pier(y-.227,y-.102,1.25,1.39,0xb79363);pier(y-.102,y,1.39,1.39,0xe8c584);
    const a=z+s*r*.81;
    profile(x,y,a,8,[[0,.49*r],[.142,.45*r,bronze],[.19,.51*r,gold]]);
    lotus(x,y+.19,a,.756*r);
    carving(x,near?5.34:2.98,2.71,s,near?1.07:.59)
  }
  // Vertical red cords, a six-faceted painted shade, gilt corner ribs and a swept canopy.
  function palaceLantern(x,y,z){
    profile(x,y,z,8,[[0,.168],[.16,.108,ink],[.31,.081,brass],[.413,.108,bronze],[.48,.278,red],[.542,.396,gold],[.612,.346,red]]);
    const p=(a,r,t)=>[x+cos(a)*r,y+t,z+sin(a)*r];
    for(let i=0;i<6;i++){
      const a=i*PI/3,b=(i+1)*PI/3,m=a+PI/6;
      for(const [l,L,r,R,c] of [[.602,.723,.31,.377,0xe05622],[.723,.902,.377,.419,0xff9635],[.902,1.115,.419,.42,0xffd065],[1.115,1.322,.42,.371,0xffad42],[1.322,1.44,.371,.31,0xed6325]]){
        quad(p(a,r,l),p(b,r,l),p(b,R,L),p(a,R,L),c,.96+.04*cos(a));
        quad(p(a-.044,r+.008,l),p(a+.044,r+.008,l),p(a+.044,R+.008,L),p(a-.044,R+.008,L),bronze)
      }
      quad(p(m,.373,.854),p(m-.284,.394,1.01),p(m,.373,1.167),p(m+.284,.394,1.01),0xffeea6);
      for(const [e,f] of [[a,m],[b,m]]){
        quad(p(e,.487,1.601),p(f,.439,1.525),p(f,.174,1.721),p(e,.199,1.721),i%2?0x32666a:0x235156);
        quad(p(e,.491,1.553),p(f,.443,1.477),p(f,.443,1.525),p(e,.491,1.601),brass)
      }
    }
    profile(x,y,z,6,[[1.411,.319],[1.469,.372,gold],[1.571,.372,ink],[1.729,.171,blue],[1.778,.124,gold],[1.896,0,brass]]);
    halo(x,y+1.04,z,1.67,0xff6d22,.67);halo(x,y+1.03,z,.847,0xffb642,.54)
  }
  // Stair nosings and continuous layered cornice. Keep the top three flags almost level.
  for(let sign of both){
    const n=80;
    for(let i=0;i<n;i++){
      const a=sign*29*i/n,b=sign*29*(i+1)/n,Y=top(b);
      box((a+b)/2,Y,0,abs(a-b),.32,5.12,i%3===0?0xb3c7c9:0xa5bbc1);
      box(b-.051*sign,Y+.004,0,.102,.051,5.14,white)
    }
  }
  // Sixteen bays per half. Rounded stone finials alternate with lotus and palace lanterns.
  const step=28.678/16;
  for(const s of both)for(let j=-16;j<=16;j++){
    const x=j*step,y=top(x),z=2.582*s,d=abs(j);
    const lamp=d===2||d===8||d===14,lily=d===5||d===11||d===16||!d;
    const r=lamp?.39:.314;
    box(x,y+.21,z,r+.09,.34,r+.1,jade);
    box(x,y+.27,z,r+.03,.073,r+.03,white);
    box(x,y+1.147,z,r-.064,.9,r-.064,lamp?0xb8b1a6:jade);
    box(x,y+1.218,z,r+.05,.106,r+.05,lamp?0xffce8d:white);
    box(x,y+1.302,z,r+.092,.098,r+.092,white);
    if(lamp)palaceLantern(x,y+1.303,z);
    else if(lily)lotus(x,y+1.305,z,.322);
    else profile(x,y+1.3,z,8,[[0,.113],[.084,.16,blue],[.165,.128,white],[.22,.141,jade],[.332,.076,white],[.433,0,jade]]);
    if(j===16)continue;
    const X=x+step,Y=top(X);
    const rail=(h,w,b,c,v=0,off=0)=>beam(x+step*v,y+(Y-y)*v+h,X-step*v,Y+(y-Y)*v+h,z+s*off,w,b,c);
    rail(-.089,.224,.46,blue,0,.043);
    rail(-.258,.098,.49,deep,0,.046);
    rail(-.35,.074,.58,white,0,.034);
    rail(-.42,.095,.41,blue,0,.061);
    rail(.092,.193,.624,white,0,.006);
    rail(.319,.159,.185,jade);
    rail(.866,.115,.174,jade);
    rail(1.039,.085,.216,white);
    for(const a of [.173,.353,.647,.827])box(x+step*a,y+(Y-y)*a+.771,z,.071,.462,.114,0x9bb9c3);
    for(const sign of both){
      const mx=x+step*.5,my=(y+Y)/2;
      const t=.212;
      for(const k of both)beam(mx,my+.564+t*k,mx+sign*.212,my+.576+(Y-y)*.117*sign,z,.051,.137,white)
    }
    box(x+step*.5,.5*(y+Y)+.631,z,.124,.124,.134,0xbbd4d8)
  }
  function combine(batch,material,name){
    const g=new T.BufferGeometry();
    if(batch===solid){
      // Cool moonlight is strongest on the treads. Keep lacquer and gilt warm.
      for(let j=0;j<batch.c.length;j+=3){
        const colors=batch.c;
        if(colors[j+2]<colors[j]*.94)continue;
        const x=abs(batch.p[j]),y=batch.p[j+1],h=y-top(x);
        const d=((x+1.8)%10.8-5.4)**2+(h-1.96)**2;
        const warm=h>-.68?.52/(1+d*1.59):0;
        colors[j]=colors[j]*.59+warm;
        colors[j+1]=colors[j+1]*.755+.39*warm;
        colors[j+2]=colors[j+2]*.891+.05*warm;
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));
    if(batch.uv)g.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2));
    g.setIndex(batch.i);g.computeBoundingSphere();
    const mesh=new T.Mesh(g,material);mesh.name=name;root.add(mesh)
  }
  const opts={vertexColors:true,side:T.DoubleSide};
  combine(solid,new T.MeshBasicMaterial(opts),'月洞桥 · 石券与灯彩');
  combine(wall,new T.MeshBasicMaterial({...opts,map:ashlar()}),'月洞桥 · 青玉石墙');
  const aura=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,
    vertexShader:`varying vec2 pt; varying vec3 power;
      void main(){
        float r=abs(uv.x);
        vec4 view=modelViewMatrix*vec4(position,1.);
        view.xy+=uv; view.z+=r*.27;
        gl_Position=projectionMatrix*view;
        pt=uv/r; power=color*clamp(1.-abs(view.z)*.0045,0.,1.);
      }`,
    fragmentShader:`varying vec2 pt;varying vec3 power;
      void main(){
        float s=dot(pt,pt);
        gl_FragColor=vec4(power,exp(-7.*s)*.57+exp(-19.*s)*.36);
      }`
  });
  combine(bloom,aura,'月洞桥 · 灯晕');
  return root
}
