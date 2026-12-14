// 图50。右半边从壁泉到前弧，负 Z 为北。游戏尺寸，供水面、石沿、兽座和行走共用。
const haiyanPool=(()=>{
  const east=[-22.8,3.8],west=[-33.9,11.6];
  const dx=west[0]-east[0],dz=west[1]-east[1],pitch=Math.hypot(dx,dz)/6;
  const half=[[-21,0],east,west,[-35.4,11.6]];
  for(let i=1;i<=12;i++){
    const a=i*Math.PI/24;
    half.push([-35.4-2.2*Math.sin(a),9.4+2.2*Math.cos(a)]);
  }
  for(let i=0;i<=32;i++){
    const a=i*Math.PI/64;
    half.push([-37.6-4.8*Math.sin(a),8.2*Math.cos(a)]);
  }
  const rim=half.concat(half.slice(1,-1).reverse().map(([x,z])=>[x,-z]));
  function seat(i){
    const side=i%2?-1:1,t=(Math.floor(i/2)+.5)/6;
    return {x:east[0]+dx*t,z:side*(east[1]+dz*t),yaw:Math.atan2(-dz,dx*side),pitch};
  }
  function contains(x,z,pad){
    if(x< -42.4-pad||x> -21+pad||Math.abs(z)>11.6+pad)return false;
    const b=Math.abs(z);
    for(let i=1;i<half.length;i++){
      const [u,v]=half[i-1],[a,c]=half[i];
      const f=Math.max(0,Math.min(1,((x-u)*(a-u)+(b-v)*(c-v))/((a-u)**2+(c-v)**2)));
      if((x-u-f*(a-u))**2+(b-v-f*(c-v))**2<=(i===2?pad+.53:pad)**2)return true;
      if(x<=u&&x>a&&b<v+(c-v)*(x-u)/(a-u))return true;
    }
    return false;
  }
  return {rim,seat,contains};
})();

const haiyanSpring={
  mouth:[-20.68,4.44,0],basin:[-22.39,2.07,0],spill:[-24.11,2.07,0]
};

// Haiyan Hall. Local west is -X. Architecture and access are a game interpretation.
function buildHaiyan(T,root){
  const {PI,sin,cos,hypot,abs,atan2,floor,min,max}=Math,turn=PI*2,sides=[-1,1];
  const stone=0xead8b5,white=0xffefcf,shade=0xae9376,edge=0xcab18a,ash=0x9b8a7c,
    amber=0xe9aa43,brass=0xa16c2d,pale=0xffd876,seam=0x775943,
    teal=0x1f645d,blue=0x164457,ink=0x10323c,clay=0xa14c36;
  const v=(x,y,z)=>new T.Vector3(x,y,z),Y=v(0,1,0),X=v(1,0,0),Z=v(0,0,1),dummy=new T.Object3D();
  const base=new T.MeshLambertMaterial(),shiny=new T.MeshPhongMaterial({specular:0xbf9863,shininess:27}),
    frost=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:32,specular:0x96bbb7}),
    relief=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const buf=new Map(),grids=new Map();
  const forms={
    block:new T.BoxGeometry(),pill:new T.CylinderGeometry(1,1,1,12),base:new T.CylinderGeometry(.68,1,1,12),
    bead:new T.SphereGeometry(1,9,6),stone:new T.SphereGeometry(1,7,5),
    rod:new T.CylinderGeometry(1,1,1,6,1,true),
    urn:new T.LatheGeometry([[0,0],[.51,0],[.58,.075],[.47,.14],[.25,.25],[.24,.42],[.49,.51],[.67,.73],[.72,.91],[.67,1.12],[.52,1.28],[.65,1.36],[.64,1.45],[0,1.45]].map(p=>new T.Vector2(...p)),12)
  };
  function part(key,c,x,y,z,w,h,d,q=0,m=base){
    const id=key+m.id;
    if(!buf.has(id))buf.set(id,{key,m,instances:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    if(typeof q==='number')dummy.rotation.set(0,q,0);else dummy.quaternion.copy(q);
    // Keep large forms first so distant views can omit thin mouldings and beadwork.
    const major=key==='rod'?w>=.105&&h>=.45:max(w,h,d)>=.51&&min(w+h,w+d,h+d)>=.31;
    dummy.updateMatrix();buf.get(id).instances.push([dummy.matrix.clone(),new T.Color(c),major]);
  }
  const box=(x,y,z,w,h,d,c,a=0)=>part('block',c,x,y,z,w,h,d,a);
  const gold=(c)=>c===amber||c===brass||c===pale;
  const bead=(x,y,z,w,h,d,c,a=0)=>part(gold(c)?'bead':'stone',c,x,y,z,w,h,d,new T.Quaternion().setFromAxisAngle(X,a),gold(c)?shiny:base);
  const peg=(x,y,z,r,h,c,shape='pill')=>part(shape,c,x,y,z,r,h,r,0,gold(c)?shiny:base);
  function line(p,q,r,c,m=base){
    let d=q.clone().sub(p),l=d.length();if(l<.001)return;
    let u=p.clone().lerp(q,.5);
    part('rod',c,u.x,u.y,u.z,r,l+.009,r,new T.Quaternion().setFromUnitVectors(Y,d.normalize()),m);
  }
  function curve(n,p,r,c,m=base){
    let a=p(0);for(let i=1;i<=n;i++){let b=p(i/n);line(a,b,r,c,m);a=b}
  }
  function quad(a,b,c,d,color,m=relief){
    if(!grids.has(m))grids.set(m,{p:[],idx:[],rgb:[],uv:[]});
    let {p,idx,rgb,uv}=grids.get(m),j=p.length/3;
    p.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z);
    idx.push(j,j+1,j+2,j,j+2,j+3);uv.push(0,0,1,0,1,1,0,1);
    if(m.vertexColors){const co=new T.Color(color);for(let k=0;k<4;k++)rgb.push(co.r,co.g,co.b)}
  }
  function pathBand(a,b,c,d,offset,tint,shadow){
    const shift=p=>p.clone().add(offset),aa=shift(a),bb=shift(b),cc=shift(c),dd=shift(d);
    quad(a,b,c,d,tint);quad(aa,a,b,bb,shadow);quad(c,cc,dd,d,shadow);quad(b,c,cc,bb,shadow);quad(aa,dd,d,a,shadow);
  }
  function paint(w,h,f,lum){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');ctx.lineJoin='round';f(ctx);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:lum,side:T.DoubleSide,alphaTest:.34});
  }
  function facing(x,y,z,w,h,m){
    quad(v(x,y-h*.5,z-w*.5),v(x,y-h*.5,z+w*.5),v(x,y+h*.5,z+w*.5),v(x,y+h*.5,z-w*.5),0xffffff,m);
  }
  const glass=paint(320,544,g=>{
    g.beginPath();g.arc(160,160,159,PI,turn);g.lineTo(319,544);g.lineTo(1,544);g.closePath();g.clip();
    let grad=g.createLinearGradient(0,0,94,520);
    for(let [k,c]of [[0,'#509799'],[.21,'#3798a2'],[.44,'#255573'],[.75,'#253e58'],[1,'#11253a']])grad.addColorStop(k,c);
    g.fillStyle=grad;g.fillRect(0,0,320,544);
    g.fillStyle='#c4faff29';g.beginPath();g.moveTo(0,34);g.lineTo(320,257);g.lineTo(320,334);g.lineTo(0,124);g.fill();
    g.lineWidth=6;g.strokeStyle='#f3c775';
    for(let i=0;i<10;i++){const a=PI*i/9;g.beginPath();g.moveTo(160,160);g.lineTo(160+158*cos(a),160-158*sin(a));g.stroke()}
    for(let r of [57,140,155]){g.beginPath();g.arc(160,160,r,PI,turn);g.stroke()}
    for(let i=0;i<5;i++){
      let x=32+i*64;
      for(let j=0;j<5;j++){
        let y=197+j*76;
        g.beginPath();g.moveTo(x,y-38);g.lineTo(x+31,y);g.lineTo(x,y+38);g.lineTo(x-31,y);g.closePath();g.strokeStyle='#e3e7ce99';g.lineWidth=2;g.stroke();
        g.beginPath();g.arc(x,y,3.5,0,turn);g.fillStyle='#dd9861';g.fill();
      }
    }
  },0xffcc73);
  const scroll=paint(512,112,g=>{
    g.fillStyle='#194551';g.fillRect(0,0,512,112);
    g.lineWidth=4;g.strokeStyle='#d99b46';g.strokeRect(1,3,510,106);
    g.translate(256,56);g.fillStyle='#e8bd6f';
    for(let i=0;i<8;i++){g.rotate(PI/4);g.beginPath();g.ellipse(0,22,6,18,0,0,turn);g.fill()}
    for(let side of sides){
      g.save();g.scale(side,1);g.lineWidth=4;g.strokeStyle='#ffdc91';g.beginPath();g.moveTo(42,0);g.bezierCurveTo(124,-98,159,94,239,-4);g.stroke();
      for(let [x,y,d] of [[73,5,-.68],[106,10,.45],[122,-27,.66],[162,-4,-.34],[185,-17,-.76],[215,19,-.33]]){
        g.beginPath();g.ellipse(x,y,23,8,d,0,turn);g.fill();
      }g.restore();
    }
  },0xffcb7d);
  // Rotated balusters, pineapple finials and carved stone handrails.
  forms.pier=new T.LatheGeometry([[.12,0],[.13,.13],[.085,.19],[.132,.29],[.12,.4],[.07,.54],[.066,.72],[.123,.81],[.116,.91]].map(p=>new T.Vector2(...p)),8);
  function finial(x,y,z,u=1){
    peg(x,y+.077*u,z,.209*u,.153*u,edge);peg(x,y+.247*u,z,.124*u,.218*u,white);
    bead(x,y+.531*u,z,.239*u,.313*u,.239*u,amber);
    peg(x,y+.852*u,z,.073*u,.267*u,pale,'base');
  }
  function rail(p,q,n=8,ends=true){
    const a=p.clone().add(v(0,.129,0)),b=q.clone().add(v(0,.129,0));
    for(let [h,r,c]of [[0,.152,edge],[.823,.096,stone],[.951,.114,white],[1.047,.031,brass]]){
      line(a.clone().add(v(0,h,0)),b.clone().add(v(0,h,0)),r,c)
    }
    for(let i=0;i<n;i++){
      const s=a.clone().lerp(b,(i+.5)/n);part('pier',stone,s.x,s.y,s.z,1,.918,1);
    }
    if(ends)for(const s of [p,q]){
      box(s.x,s.y+.61,s.z,.39,1.26,.39,edge);box(s.x,s.y+1.23,s.z,.48,.099,.48,white);
      finial(s.x,s.y+1.28,s.z,.62);
    }
  }
  // Fan-shaped scallop and mouldings beneath the principal landing.
  function shell(x,y,z,r){
    const pt=(a,t)=>v(x-r*(.13+t*.09+.06*sin(t*PI)),y+r*t*(.17+.83*cos(a)),z+t*r*sin(a));
    for(let i=0;i<17;i++){
      const u=(i-8)/9*PI*.49,h=PI*.49/18;
      const a=pt(u-h,1),b=pt(u+h,1),c=pt(u,1.072);
      const start=pt(u,.06),mid=pt(u,.48);mid.x-=r*.09;
      quad(start,a,c,mid,i%2?stone:white);quad(start,mid,c,b,i%2?edge:stone);
      line(start,a,.023*r,i%2?brass:amber);bead(c.x,c.y,c.z,.071*r,.085*r,.079*r,white,u);
    }
    bead(x-.196*r,y,z,.18*r,.18*r,.246*r,pale);
  }

  const floorY=.12,top=5.72,N=32,half=PI*.5;
  const path=(a,r,y,s)=>v(-17.5-cos(a)*r,y,s*(17.5-sin(a)*r));
  // 图51、53。西楼以东另起工字形蓄水楼。坐标仅适用于现有近景。
  // 组合示意图3只用于比例推定。固定西正面，让背墙、连廊、蓄水楼与东阶共用定位。
  const front=-12,bodyDepth=9,back=front+bodyDepth,hallMid=(front+back)/2;
  const porch=-15.77,wingStart=14.7,wingEnd=22.82,wingMid=(wingStart+wingEnd)/2;
  const bay=2,tankWest=back+8,tankX=tankWest+6.5*bay,tankEast=tankX+6.5*bay;
  const blocks=[[-5,3,6.2],[0,7,4.7],[5,3,6.2]];
  // 图51、53。角池沿两条南北向水道配对，池址为近景中的相对位置。
  const cornerX=11.85,cornerZ=14.9,inner=1.84,outer=2.23;
  const courtTrees=[];
  for(const f of sides){
    for(const b of [8.6,21.2])for(const a of [2.35,7.52])courtTrees.push([tankX+f*a,b]);
    for(const b of [12.1,17.7])courtTrees.push([tankX+f*5.91,b]);
  }
  // 图52。每侧四跑，前两跑和后两跑各共用一处外平台。
  const flights=[1.55,6.55,2.95,6.55,1.55],runWidth=1.4,runEdge=i=>tankEast+5.8-runWidth*i;
  const rise=.175,steps=9,runY=i=>floorY+i*steps*rise;
  function height(x,z,y=floorY){
    const b=abs(z);
    const dx=abs(abs(x-tankX)-cornerX),dz=abs(b-cornerZ),limit=outer+.37;
    if(dx<limit&&dz<limit&&dx+dz<limit*Math.SQRT2)return 30;
    if(b>7.6&&b<22.1&&abs(x-tankX)<9){
      if(hypot(x-tankX,b-cornerZ)<2.48)return 30;
      for(const [u,w] of courtTrees)if((u-x)**2+(w-b)**2<.52)return 30;
    }
    // The top landing bridges the lower doorway. Keep the two walking levels separate.
    const east=x-tankEast;
    if(east>-.28&&east<1.26&&b<1.55&&y>5)return runY(4);
    if(east>=.2&&east<=6.12&&b<8.28){
      if(b<1.55){
        if(y>5||b>1.24&&abs(east-5.1)>.37)return 30;
      }else{
        if(b>7.66||east>5.48||east<.52)return 30;
        const i=floor((5.8-east)/runWidth),u=(b-flights[i])/(flights[i+1]-flights[i]);
        if(b>6.83&&abs(east-3)>.32)return runY(i<2?1:3);
        if(b>1.86&&b<2.69&&abs(east-3)<1.06)return runY(2);
        if(abs(x-runEdge(i)+runWidth/2)>.37)return 30;
        return runY(i)+rise*(u<0?0:min(steps,1+floor(u*steps)));
      }
    }
    for(const [offset,count,depth] of blocks){
      const dx=abs(x-tankX-offset*bay);
      if(dx<count*bay/2+.46 && b<depth+.49)return 30;
      if(dx<1.08 && b<depth+1.02)return 30;
    }
    if(x>=back&&((x<tankWest&&b<2.55)||(x<back+2.47&&b<7.05)))return 30;
    if(x>front-.66&&x<back+.68&&b<23.46)return 30;
    if(b>wingStart-.52&&b<wingEnd+.52&&x>=porch-1.09&&x<=front){
      if(x>porch-.56&&x<porch+.56&&
          min(abs(b-wingStart),abs(b-wingMid),abs(b-wingEnd))<.61)return 30;
      if(x<porch-.72)return floorY+.15;
      if(x<porch-.38)return floorY+.30;
      return floorY+.45;
    }
    if(x>=-14.14&&x< -11.7&&b<6.67)return 30;
    if(x>=-14.32&&x<=-12&&b>6.31&&b<9.05)return 30;
    if(x>=-17.5&&x< -12&&b<=9.6){
      if(b>=8.74)return 30;
      return top;
    }
    if(x>=-20.22&&x< -17.49&&b<=5.08){
      if(x<=-19.85||b>=4.81)return 30;
      return top;
    }
    if(x< -17.5&&x> -30.21&&b<=17.5){
      const dx=-17.5-x,dz=17.5-b,r=hypot(dx,dz);
      if(r>=8.31&&r<=12.69){
        if(r<8.88||r>12.12)return 30;
        return floorY+.175*min(N,1+floor(atan2(dz,dx)*N/half+1e-7));
      }
    }
    return null;
  }
  // West terrace ledge. Wide landing connects both stairways.
  for(const [x,z,w,d]of [[-14.75,0,5.5,18.2],[-18.849,0,2.7,10.2]]){
    box(x,2.85,z,w,5.47,d,edge);
    for(const [y,h,ext,c] of [[.38,.5,.21,ash],[.69,.16,.15,white],[4.86,.32,.09,shade],[5.12,.15,.19,stone],[5.33,.19,.28,white],[5.546,.17,.35,shade],[5.665,.11,.32,stone]])
      box(x,y,z,w+ext,h,d+ext,c);
    for(let i=0;i<d;i++)box(x,5.721,z+i+.45-d*.5,w,.008,.012,shade);
  }
  // 图50。壁泉先入有起伏的贝壳，再从西侧低唇跌入池中。
  box(-20.242,2.853,0,.14,4.12,9.61,stone);
  box(-20.345,2.806,0,.115,3.86,8.84,shade);
  box(-20.425,2.81,0,.086,3.65,8.66,edge);
  // 图50。壁面两端收作折角，压顶线脚顺着阶墙下转，正中留环形泉眼。
  for(const s of sides){
    const z=3.88*s;
    box(-20.462,2.42,z,.31,3.34,.73,stone);
    box(-20.543,2.43,3.57*s,.18,3.19,.085,white);
    for(const [y,h,d,c] of [[.77,.52,1.02,stone],[1.08,.12,.94,white],[3.99,.19,.85,edge]]){
      box(-20.49,y,z,.45,h,d,c);
    }
    for(const [dy,r,c] of [[-.19,.071,shade],[-.07,.094,stone],[.095,.054,white]]){
      curve(20,t=>v(-20.564,4.63+dy-.99*(2*t-t*t),s*(2.34+2.05*t)),r,c);
      line(v(-20.564,4.63+dy,s*.74),v(-20.564,4.63+dy,s*2.34),r,c);
    }
    curve(19,t=>{
      const a=t*turn*.92,r=.31-.24*t;
      return v(-20.58,4.88+r*sin(a),s*(2.01-r*cos(a)));
    },.049,white);
    for(let j=0;j<3;j++){
      bead(-20.54,4.94+j*.126,s*(1.56-j*.13),.089,.105,.25,stone,s*(.37+j*.16));
    }
  }
  const {mouth,spill,basin}=haiyanSpring;
  const [mx,my]=mouth;
  bead(mx+.146,my,0,.14,.783,.783,shade);
  for(const [r,w,tint] of [[.787,.059,stone],[.694,.052,white],[.576,.045,edge],[.198,.048,brass]]){
    curve(40,t=>v(mx+.056,my+r*cos(turn*t),r*sin(turn*t)),w,tint);
  }
  for(let i=0;i<10;i++){
    const a=turn*i/10;
    bead(mx+.037,my+.373*cos(a),.373*sin(a),.086,.187,.099,stone,a);
    bead(mx-.04,my+.451*cos(a),.451*sin(a),.039,.046,.046,white);
  }
  bead(mx+.047,my,0,.079,.16,.16,ink);
  function shellPoint(a,t){
    const back=cos(a),rib=cos(18*a);
    const height=.86*(1+back)+.28*max(0,back)+.083*(rib-1)*(1+back)
      +.26*max(0,-back)*min(1,12*sin(a)**2);
    if(t===undefined)t=Math.sqrt(.34/(.34+height));
    const r=t*(1+.036*rib*t);
    return v(basin[0]+1.66*r*back,spill[1]-.34+(.34+height)*t*t,2.81*r*sin(a));
  }
  // Impact rings and a faster tongue of water run to the same low lip as the spill jets.
  const shellWater=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{impact:{value:v(...basin)},outlet:{value:v(...spill)},time:{value:0},night:{value:0}},
    vertexShader:`
      uniform vec3 impact;
      varying vec2 offset;
      void main(){
        offset=position.xz-impact.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform vec3 impact,outlet;
      uniform float time,night;
      varying vec2 offset;
      void main(){
        vec2 axis=outlet.xz-impact.xz;
        float u=dot(offset,axis)/dot(axis,axis);
        float z=offset.y, d=length(offset);
        float eddy=sin(z*23.+time*2.)*sin(offset.x*16.-time*3.);
        float wave=cos(29.*d-6.*time+.64*eddy+sin(7.*z+time));
        float glint=pow(max(0.,wave),7.)*(.2+.8*exp(-1.8*d));
        float current=smoothstep(.05,.94,u)*(1.-smoothstep(.15,.47,abs(z+.026*eddy)));
        float foam=(1.-smoothstep(.09,.36,d+.038*eddy))*(.82+.16*eddy);
        vec3 water=mix(vec3(.036,.19,.21),vec3(.17,.49,.47),.52+.18*wave+.27*eddy+.21*u);
        water=mix(water,vec3(.79,.96,1.),clamp(foam+.63*glint+current*(.58+.25*eddy),0.,1.));
        gl_FragColor=vec4(water*mix(vec3(1.),vec3(.23,.36,.54),night),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  // 图5遗存。壳腹自下向外鼓起，各瓣与内壁共用口沿，正中留溢水槽。
  function shellOutside(a,t){
    const rim=shellPoint(a,1), r=sin(t*half);
    return v(basin[0]+(rim.x-basin[0])*r,1.03+(rim.y-.158-1.03)*(1-cos(t*half)),rim.z*r);
  }
  for(let i=0;i<108;i++){
    const a=turn*i/108,b=turn*(i+1)/108;
    const center=v(...basin);
    quad(center,shellPoint(b),shellPoint((a+b)/2),shellPoint(a),0,shellWater);
    for(let k=0;k<8;k++){
      const t=k/8,u=(k+1)/8;
      const A=shellPoint(a,t),B=shellPoint(a,u),C=shellPoint(b,u),D=shellPoint(b,t);
      const tint=[white,stone,edge,edge,stone,white][i%6];
      quad(A,D,C,B,tint);
      if(k===7)line(B,C,.053,white);
      const P=shellOutside(a,t),Q=shellOutside(a,u),R=shellOutside(b,u),S=shellOutside(b,t);
      quad(P,Q,R,S,[white,stone,edge,edge,stone,white][i%6]);
      if(k===7)quad(Q,R,C,B,edge);
      if(i%6===0&&k>1)line(P,Q,.038,stone);
    }
  }
  // 内侧珠列随壳肋上行。前唇下的叠扇只作石雕，不另开水口。
  for(let j=-2;j<=2;j++){
    const a=j*turn/18;
    for(let k=0;k<8;k++){
      const p=shellPoint(a,.59+.053*k);
      bead(p.x-.019,p.y+.012,p.z,.048,.056,.046,k%2?white:stone);
    }
  }
  for(const [radius,x,c] of [[.77,-24.08,edge],[.578,-24.14,stone],[.374,-24.19,white],[.207,-24.241,stone]]){
    const fan=(a,r)=>v(x+.115*(r/radius)**2*sin(a)**2,1.982-r*cos(a),1.132*r*sin(a));
    for(let i=-5;i<=5;i++){
      const a=i*.246,p=fan(a,radius);
      line(fan(a,.02),p,.043*radius+.018,c);
      quad(fan(a,0),fan(a-.123,radius*.937),p,fan(a+.123,radius*.937),c);
      if(radius>.7){
        const q=fan(a,.676);
        bead(q.x-.045,q.y,q.z,.05,.05,.05,white);
      }
    }
  }
  // 图50。壳下石群两肩斜收，近水处露出错列的小峰，中央留跌水口。
  function crag(x,z,h,w,phase){
    const ring=(k,rise,scale)=>{
      const a=turn*k/7+phase, r=w*scale*(1+.19*sin(3*a+phase));
      return v(x+r*cos(a)+rise*w*.32*sin(phase),
        .48+h*rise*(1+.13*cos(2*a+phase)),z+.81*r*sin(a)+rise*w*.25*cos(phase));
    };
    const peak=v(x+.29*w*sin(phase),.48+h,z+.31*w*cos(phase));
    for(let k=0;k<7;k++){
      const a=ring(k,0,1.18),b=ring(k+1,0,1.18),c=ring(k,.59,.92),d=ring(k+1,.59,.92);
      const e=ring(k,.86,.49),f=ring(k+1,.86,.49);
      quad(a,c,d,b,0x797970);
      quad(c,e,f,d,sin(phase+k)>.2?0xbab3a2:0x9e9889);
      quad(e,peak,peak,f,cos(phase)>.1?0xd6cbb1:0xbdb59f);
    }
  }
  for(let row=0;row<5;row++){
    for(let j=-6;j<=6;j++){
      const phase=1.82*j+row*2.24+sin(4*j-row),z=j*.596+.13*sin(phase);
      const shoulder=abs(z)/3.7,front=row/4;
      const x=-21.33-3.66*front+.18*cos(phase)+.45*shoulder;
      const h=.43+1.14*(1-front*.85)*(1-shoulder**2)+.19*sin(phase);
      crag(x,z,abs(z)<.74&&row>=3?.43:h,.62+.11*cos(phase),phase);
    }
  }
  // 图50。平台正中为异形实栏板。翻尾鱼和后方的阶槽起点分开建模。
  function fishScreen(){
    const face=(z,h,d=0)=>v(-20.406-d,top+h,z);
    const profile=[[0,1.39],[.72,1.432],[1.47,1.545],[1.68,1.55],[1.96,1.29],
      [2.36,1.093],[2.88,1.018],[3.35,1.04],[3.51,.83],[3.91,.694],[4.59,.663],[4.96,.737]];
    for(const s of sides){
      for(let j=1;j<profile.length;j++){
        const [z,h]=profile[j-1],[u,k]=profile[j];
        const a=face(s*z,h),b=face(s*u,k);
        pathBand(a,b,face(s*u,-.27),face(s*z,-.27),v(.476,0,0),stone,edge);
        line(a,b,.091,white);
        line(face(s*z,h-.123,.032),face(s*u,k-.123,.032),.039,shade);
      }
      // Scrolls at both shoulders, with a fan of alternating quills below the fish.
      for(const [z,h,r] of [[3.08,.838,.279],[4.62,.449,.235]]){
        curve(22,t=>face(s*(z+r*(1-.79*t)*cos(turn*t)),h+r*(1-.79*t)*sin(turn*t),.118),.064,white);
        curve(16,t=>face(s*(z+r-.331*sin(t*PI)),h-.89*t,.094),.089,edge);
      }
      curve(22,t=>face(s*1.72*t,.086+1.058*t*t,.117),.076,white);
      for(let i=0;i<5;i++){
        const a=(i+.5)*.275;
        const z=1.55*sin(a),h=1.113-.843*cos(a);
        curve(9,t=>face(s*(z*t+.078*sin(PI*t)),1.152+(h-1.152)*t,.137),.057,white);
        bead(-20.561,top+h,s*z,.079,.089,.089,edge);
      }
      // Elliptical body sections narrow and cross before opening into separate fins.
      const center=t=>v(-20.17+s*.137*t,top+1.751+.151*sin(t*PI)+.44*t**5,s*(1.519-1.728*t));
      const skin=(t,a)=>{
        const r=.091+.27*sin(PI*(.153+.84*t))**.69;
        return center(t).add(v(.83*r*cos(a),r*sin(a),0));
      };
      for(let i=0;i<20;i++)for(let j=0;j<16;j++){
        const a=j*turn/16,b=(j+1)*turn/16,t=i/20,u=(i+1)/20;
        quad(skin(t,a),skin(t,b),skin(u,b),skin(u,a),j%2?stone:0xe2cfaf);
      }
      for(let i=0;i<7;i++)for(let j=0;j<5;j++){
        const t=.19+i*.087+.035*(j%2),a=PI+(j-2)*.43;
        curve(5,u=>skin(t+.041*sin(u*PI),a+.209*(2*u-1)),.014,white);
      }
      const p=center(.073);
      bead(p.x,p.y,p.z,.278,.317,.427,stone);
      bead(p.x,p.y-.064,s*1.765,.178,.083,.104,shade);
      for(const f of sides){
        bead(p.x+f*.251,p.y+.077,s*1.485,.044,.083,.083,white);
        bead(p.x+f*.287,p.y+.077,s*1.485,.028,.047,.047,seam);
      }
      const tail=center(1),tip=t=>tail.clone().add(v(0,.396*sin(PI*t)+.107*t,s*(.163-.632*t)));
      for(let j=0;j<9;j++){
        const a=tip(j/9),b=tip((j+1)/9);
        quad(tail,a,b,tail,stone);line(tail,a,.025,white);line(a,b,.038,white);
      }
    }
  }
  fishScreen();
  for(const s of sides){
    rail(v(-20.01,top,4.96*s),v(-17.47,top,4.96*s),5,false);
    rail(v(-17.47,top,8.97*s),v(-12.44,top,8.97*s),10);
    for(let i=0;i<N;i++){
      const a=half*i/N,b=half*(i+1)/N,y=floorY+(i+1)*.175;
      const step=(u,r=8.6,h=y)=>path(u,r,h,s);
      const l=step(a),r=step(a,12.4),p=step(b,12.4),q=step(b);
      quad(l,r,p,q,i%2?0xe3d0ae:0xeeddbc);
      quad(l,r,step(a,12.4,y-.175),step(a,8.6,y-.175),shade);
      const dd=v(0,.008,0);
      line(l.clone().add(dd),r.clone().add(dd),.027,white);
      for(const w of [8.6,12.4]){
        const t=step(a,w),u=step(b,w),shadow=step(b,w,.12),sh2=step(a,w,.12);
        quad(t,u,shadow,sh2,i%2?0xd8c09d:edge);
        const outward=w>10?1:-1;
        for(let h=.46;h<y-.21;h+=.54){
          const off=w+.008*outward;
          line(step(a,off,h),step(b,off,h),.019,shade);
        }
        if(i>=4){
          const r=w+.022*outward;
          for(const [h,th,c] of [[.24,.048,white],[.4,.025,brass]]){
            line(step(a,r,y-h-.09),step(b,r,y-h+.085),th,c);
          }
          if(i%4===2){
            const angle=(a+b)*.5;
            const u=step(angle,w+outward*.046,y-.574);
            bead(u.x,u.y,u.z,.082,.096,.082,amber);
          }
        }
        line(t,u,.109,edge);
        const amid=(a+b)*.5,coord=step(amid,w);
        part('pier',white,coord.x,coord.y+.047,coord.z,1,.95,1);
        const end=step(b,w,y+.071),start=step(a,w,y-.093);
        for(const [h,r,c]of [[.092,.09,stone],[.956,.131,white],[1.063,.038,brass]]){
          const dy=v(0,h,0);line(start.clone().add(dy),end.clone().add(dy),r,c);
        }
        if(i%8===0){
          box(t.x,y+.508,t.z,.45,1.31,.45,stone,-s*a);
          box(t.x,y+1.166,t.z,.532,.155,.532,white,-s*a);
          finial(t.x,y+1.239,t.z,.77);
        }
      }
    }
    // 图50、研究图6。内侧栏边为逐级承水盆与窄水槽，二层石鱼为水源。
    for(let i=0;i<N;i++){
      const a=half*i/N,b=half*(i+1)/N,y=floorY+(i+1)*.175+.035;
      quad(path(a,12.49,y,s),path(a,12.78,y,s),path(b,12.78,y,s),path(b,12.49,y,s),0x62a7aa,frost);
      line(path(a,12.44,y+.035,s),path(b,12.44,y+.035,s),.045,white);
      line(path(a,12.83,y+.035,s),path(b,12.83,y+.035,s),.045,white);
    }
    for(let i=2;i<N;i+=4){
      const a=half*(i+.5)/N,y=floorY+(i+1)*.175;
      const p=path(a,12.65,y+.135,s);
      part('pill',stone,p.x,p.y,p.z,.48,.17,.48);
      part('pill',0x62a7aa,p.x,p.y+.105,p.z,.37,.026,.37,0,shiny);
      const r=path(a,12.65,y+.25,s);
      for(let j=0;j<12;j++){
        const q=turn*j/12,u=turn*(j+1)/12;
        line(v(r.x+.47*cos(q),r.y,r.z+.47*sin(q)),v(r.x+.47*cos(u),r.y,r.z+.47*sin(u)),.048,j%2?white:edge);
      }
    }
    const fishMouth=path(half-.035,12.68,top+.62,s);
    const fishTail=v(-16.66,top+.91,5.12*s);
    line(fishTail,fishMouth,.205,stone);
    bead(fishMouth.x,fishMouth.y,fishMouth.z,.28,.24,.31,white,.12*s);
    for(const f of sides)line(fishTail,v(-16.31,top+.91+f*.23,5.12*s),.105,edge);
    bead(fishMouth.x-.08,fishMouth.y+.11,fishMouth.z+.16*s,.037,.041,.037,ink);
    const first=path(half-.11,12.65,top-.09,s);
    curve(12,t=>fishMouth.clone().lerp(first,t).add(v(0,.17*sin(PI*t),0)),.055,0x62a7aa,frost);

    // 外侧由石狮经水槽、承水盆跌入阶脚小池，和内侧石鱼水路分开。
    for(let i=0;i<N;i++){
      const a=half*i/N,b=half*(i+1)/N,y=floorY+(i+1)*.175+.035;
      quad(path(a,8.22,y,s),path(a,8.51,y,s),path(b,8.51,y,s),path(b,8.22,y,s),0x62a7aa,frost);
      line(path(a,8.17,y+.035,s),path(b,8.17,y+.035,s),.045,white);
      line(path(a,8.56,y+.035,s),path(b,8.56,y+.035,s),.045,white);
    }
    for(let i=2;i<N;i+=4){
      const a=half*(i+.5)/N,y=floorY+(i+1)*.175,p=path(a,8.35,y+.135,s);
      part('pill',stone,p.x,p.y,p.z,.48,.17,.48);
      part('pill',0x62a7aa,p.x,p.y+.105,p.z,.37,.026,.37,0,shiny);
      for(let j=0;j<12;j++){
        const q=turn*j/12,u=turn*(j+1)/12;
        line(v(p.x+.47*cos(q),p.y+.25,p.z+.47*sin(q)),v(p.x+.47*cos(u),p.y+.25,p.z+.47*sin(u)),.048,j%2?white:edge);
      }
    }
    const lion=path(half-.03,8.26,top+.43,s),lionMouth=path(half-.055,8.33,top+.76,s);
    bead(lion.x,lion.y,lion.z,.44,.49,.53,stone);
    bead(lionMouth.x,lionMouth.y,lionMouth.z,.31,.3,.34,white);
    for(let j=0;j<8;j++){
      const q=turn*j/8;
      bead(lionMouth.x,lionMouth.y+.27*cos(q),lionMouth.z+.31*sin(q),.1,.12,.1,j%2?edge:shade);
    }
    for(const f of sides)bead(lion.x-.2,lion.y-.39,lion.z+f*.29,.13,.28,.14,edge);
    const outerFirst=path(half-.12,8.35,top-.12,s);
    curve(12,t=>lionMouth.clone().lerp(outerFirst,t).add(v(0,.16*sin(PI*t),0)),.055,0x62a7aa,frost);
    const foot=path(.035,8.05,.19,s);
    part('pill',stone,foot.x,foot.y,foot.z,1.08,.2,1.08);
    part('pill',0x62a7aa,foot.x,foot.y+.125,foot.z,.86,.032,.86,0,shiny);
    for(let j=0;j<16;j++){
      const q=turn*j/16,u=turn*(j+1)/16;
      line(v(foot.x+1.05*cos(q),foot.y+.22,foot.z+1.05*sin(q)),v(foot.x+1.05*cos(u),foot.y+.22,foot.z+1.05*sin(u)),.06,j%2?white:edge);
    }
  }
  // 折角与前弧连成一圈，后侧两列石座另设连续压顶。
  const rim=haiyanPool.rim;
  function lip(j,k,y){
    const [x,z]=rim[j%rim.length],d=hypot(x+32,z);
    return v(x+k*(x+32)/d,y,z+k*z/d);
  }
  for(let j=0;j<rim.length;j++){
    for(const [r,h,R,H,c]of [
      [-.36,.14,-.36,.78,edge],[-.36,.78,.42,.78,white],[.42,.78,.42,.64,stone],
      [.42,.64,.32,.59,edge],[.32,.59,.32,.29,shade],[.32,.29,.52,.2,stone],[.52,.2,.52,.107,ash]
    ])quad(lip(j,r,h),lip(j+1,r,h),lip(j+1,R,H),lip(j,R,H),c);
    if(j%2===0)line(lip(j,-.36,.783),lip(j,.42,.783),.01,shade);
  }
  // Classical windows with sculpted voussoirs, seam joints, fanlights and gilded sills.
  function arch(x,y,z,r,rise,t,c,depth=.134,n=16){
    const pt=(u,k)=>v(x,y+(rise+k)*sin(u),z+(r+k)*cos(u));
    for(let j=0;j<n;j++){
      let a=PI*j/n,b=PI*(j+1)/n;
      pathBand(pt(a,0),pt(b,0),pt(b,t),pt(a,t),v(depth,0,0),j%3?c:edge,shade);
    }
  }
  function windowBay(x,y,z,w,h,light=true){
    const r=w*.5,t=y+h-r,b=y+.03;
    facing(x-.045,y+h*.5,z,w,h,glass);
    arch(x-.184,t,z,r,r,.222,white);
    arch(x-.217,t,z,r+.229,r+.229,.05,amber,.064,15);
    for(const s of sides){
      const u=z+s*(r+.095);
      box(x-.129,(t+b)/2,u,.308,t-b,.206,white);
      box(x-.255,(t+b)/2,u-s*.116,.076,t-b,.049,brass);
      box(x-.19,t,u,.402,.141,.372,edge);
    }
    for(let i=-1;i<=1;i++)box(x-.093,(t+y)/2,z+i*r*.505,.087,t-y,.067,brass);
    for(let i=0;i<3;i++)box(x-.074,t-i*(t-y)/3,z,.091,.074,w+.097,amber);
    box(x-.219,y,z,.53,.221,w+.86,white);box(x-.184,y-.166,z,.422,.096,w+.596,shade);
    box(x-.288,y-.073,z,.459,.049,w+.939,amber);
    box(x-.224,t+r+.115,z,.284,.361,.282,stone);
    if(light)shell(x-.198,t+r+.058,z,.407);
    if(light)for(const s of sides){
      const u=z+s*r*.826;
      box(x-.26,y-.306,u,.178,.34,.227,edge);bead(x-.354,y-.235,u,.118,.136,.136,amber);
    }
  }
  function col(x,z,b,h,r,flutes=true){
    box(x,b+h*.041,z,3.06*r,h*.082,3.06*r,edge);
    peg(x,b+.132*h,z,r*1.08,h*.103,stone,'base');
    peg(x,b+h*.504,z,r,h*.701,white);
    for(let [y,a,d,c]of [[.082,1.57,.023,white],[.094,1.39,.013,amber],[.153,1.19,.027,edge],[.181,1.14,.017,amber],[.836,1.096,.018,amber],[.864,1.24,.041,stone],[.929,1.44,.089,white],[.972,1.58,.029,amber]]){
      peg(x,b+y*h,z,r*a,h*d,c);
    }
    box(x,b+h*.988,z,r*3.45,.049*h,r*3.45,white);
    if(flutes){
      for(let j=-3;j<=3;j++){
        const a=j*.43;line(v(x-r*cos(a),b+.22*h,z+r*sin(a)),v(x-r*cos(a),b+.81*h,z+r*sin(a)),r*.037,edge);
      }
      for(const s of sides){
        let a=z+s*r*1.19;
        bead(x-r,b+h*.914,a,r*.316,r*.477,r*.456,amber);
        bead(x-1.3*r,b+h*.914,a,r*.097,r*.214,r*.214,shade);
        bead(x-r,b+h*.867,z+s*.514*r,r*.23,r*.75,r*.337,pale,.41*s);
      }
    }
  }
  // Main mass and coupled engaged columns. A projecting central portal crowns the west stairs.
  box(hallMid,6.891,0,bodyDepth,13.552,46,edge);
  for(let y of [.34,.75,4.85,5.12,5.47,5.66,6.1,12.49,12.83,13.22,13.53]){
    const over=y===5.47||y===13.22?1.62:1.13;
    box(hallMid,y,0,bodyDepth+over,y===5.66?.088:.216,46+over,y===5.66?amber:y===13.22?white:stone);
  }
  // 图50与水法研究图3、4：两翼下层向西出廊，上部为可由门扇通向的露台。
  function wing(s){
    const z=wingMid*s,width=wingEnd-wingStart+.92;
    const slab=(x,y,h,w,c)=>box((x+front)/2,y,z,front-x,h,w,c);
    for(let j=0;j<3;j++)slab(porch-1.09+.355*j,floorY+.075+j*.15,.15,width+.12-.06*j,stone);
    for(const [y,h,over,c] of [[4.97,.28,.38,edge],[5.17,.13,.46,white],
      [5.32,.18,.42,shade],[5.52,.22,.54,stone],[5.673,.094,.58,white]]){
      slab(porch-over,y,h,width,c);
    }
    for(const b of [wingStart,wingMid,wingEnd]){
      col(porch,s*b,.57,4.31,.264);
      if(b!==wingMid)rail(v(porch-.24,top,b*s),v(front-.53,top,b*s),7,false);
    }
    rail(v(porch-.24,top,wingStart*s),v(porch-.24,top,wingEnd*s),18);
    for(const b of [wingStart,wingEnd]){
      box(porch-.24,top+.56,b*s,.59,1.15,.646,stone);
      box(porch-.544,top+.56,b*s,.037,.837,.478,shade);
      bead(porch-.58,top+.56,b*s,.045,.341,.169,white);
    }
    // Projecting upper bays with glazed double doors and triangular pediments.
    box(front-.235,9.128,z,.47,6.802,width-.28,edge);
    for(const f of sides){
      const u=z+f*2.03;
      windowBay(front-.01,1.12,u,1.82,2.975,false);
      box(front-.526,8.42,u,.156,5.31,2.28,white);
      for(const k of sides){
        const b=u+k*.519;
        box(front-.649,8.42,b,.107,5.11,1.026,teal);
        box(front-.724,9.063,b,.07,3.61,.886,blue);
        for(let j=-4;j<=4;j++)box(front-.778,9.063+.368*j,b,.05,.036,.917,amber);
        for(let j=-1;j<=1;j++)box(front-.777,9.063,b+.219*j,.05,3.6,.033,amber);
        box(front-.716,6.495,b,.084,1.154,.872,brass);
        box(front-.772,6.495,b,.042,1.018,.735,teal);
        bead(front-.808,7.063,u+k*.139,.073,.094,.076,amber);
        line(v(front-.79,11.152,u+k*1.35),v(front-.79,11.957,u),.116,white);
        line(v(front-.787,11.067,u+k*1.15),v(front-.787,11.737,u),.043,brass);
      }
      box(front-.683,11.069,u,.413,.162,2.71,stone);
      shell(front-.792,11.114,u,.483);
    }
  }
  // 图50：两翼与中央三间之间，各有两扇方格窗。双弧窗眉独立于窗框。
  function pairedWindow(z){
    const at=(u,y,d)=>v(front-d,y,z+u);
    box(front-.104,8.951,z,.251,4.51,2.116,white);
    box(front-.251,8.951,z,.086,4.184,1.794,blue);
    for(let i=-2;i<=2;i++)box(front-.325,8.951,z+.301*i,.053,4.2,.039,brass);
    for(let j=-6;j<=6;j++)box(front-.328,8.951+j*.302,z,.06,.041,1.818,amber);
    for(const y of [6.816,11.143])box(front-.229,y,z,.448,.145,2.275,stone);
    const scrollEnd=(u,h,k,dir)=>curve(14,t=>{
      const a=turn*t*1.18,r=.182*(1-.81*t);
      return at(u+k*r*cos(a),h+dir*r*sin(a),.456);
    },.051,white);
    for(const k of sides){
      curve(20,t=>at(k*(.221+1.243*sin(t*half)),11.20+1.037*cos(t*half)**1.55,.437),.105,white);
      curve(20,t=>at(k*(.223+1.226*sin(t*half)),11.20+1.045*cos(t*half)**1.55,.537),.023,shade);
      scrollEnd(.217*k,12.056,k,1);
      scrollEnd(1.282*k,11.207,k,-1);
      curve(20,t=>at(k*(.821*t+.098*sin(3*PI*t)),11.878-.59*t,.268),.046,stone);
      for(let j=0;j<3;j++){
        const q=at(k*(.269+j*.235),11.84-.202*j,.267);
        bead(q.x,q.y,q.z,.057,.123,.069,white,-k*.48);
      }
    }
    bead(front-.32,11.581,z,.136,.24,.105,brass);
  }
  function westPier(z,plane){
    box(plane-.19,9.225,z,.381,6.14,.514,stone);
    for(let j=0;j<4;j++){
      const y=6.24+j*1.51;
      box(plane-.326,y,z,.488,.176,.71,white);
      for(const k of [-1,0,1])box(plane-.401,y+.694,z+.139*k,.117,1.079,.073,edge);
      curve(10,t=>v(plane-.45,y+1.177+.173*sin(PI*t),z+.195*cos(PI*t)),.046,white);
    }
    for(const k of sides)curve(12,t=>{
      const r=.164-.115*t;
      return v(plane-.48,12.083+r*sin(turn*t),z+k*(.156+r*cos(turn*t)));
    },.048,stone);
  }
  for(const s of sides){
    wing(s);
    for(let i=0;i<2;i++){
      let z=s*(8.61+i*4.06);
      pairedWindow(z);
      windowBay(-12.01,1.12,z,1.82,2.975,false);
      box(-12.224,6.31,z,.165,.482,3.13,teal);
      facing(-12.314,6.308,z,3.08,.45,scroll);
    }
    for(let i=0;i<=4;i++){
      let z=s*(6.58+i*4.06);
      if(i===3){
        for(const f of sides)curve(22,t=>v(front-.709,7.46+3.41*t,z+f*.48*sin(turn*t)),.073,white);
        for(const y of [7.46,9.165,10.87])bead(front-.731,y,z,.159,.224,.171,brass);
      }else if(i===1){
        box(front-.22,9.12,z,.408,5.84,.58,stone);
        for(const y of [6.34,10.894,11.201])box(front-.31,y,z,.569,.192,1.048,white);
        for(const k of sides)curve(16,t=>{
          const r=.224-.16*t;
          return v(front-.56,10.57+r*sin(turn*t),z+k*(.318+r*cos(turn*t)));
        },.062,white);
        peg(front-.282,11.82,z,.219,.915,edge,'base');
      }else{
        const projection=i===0?.132:.463;
        box(front-projection/2,9.214,z,projection,6.236,1.264,edge);
        for(const k of sides)westPier(z+.344*k,front-projection);
      }
      box(-12.25,2.835,z,.869,4.916,.9,stone);
      for(let k=1;k<8;k++)box(-12.32,.397+k*.547,z,.807,.036,.903,shade);
      box(-12.429,4.723,z,.822,.189,1.27,white);
    }
    // 图51、53端墙上下两层均为实壁，中央留折角壁心。
    for(let j=0;j<9;j++)box(hallMid,.904+j*.458,s*23.042,bodyDepth,.428,.13,stone);
    for(const [y,h,w] of [[2.81,3.86,2.32],[9.29,5.08,3.19]]){
      box(hallMid,y,s*23.141,w+.29,h+.24,.124,white);
      box(hallMid,y,s*23.218,w,h,.066,edge);
      // The lower field is plain. The upper moulding steps inward at the waist.
      const border=(a,b,r,c)=>{
        const p=(u,h)=>v(hallMid+u,y+h,s*23.284);
        for(const f of sides){
          line(p(-a+r,f*b),p(a-r,f*b),.057,c);
          for(const k of sides){
            const waist=y>6?.128:0;
            line(p(f*(a-waist),0),p(f*a,k*.38),.057,c);
            line(p(f*a,k*.38),p(f*a,k*(b-r)),.057,c);
            curve(7,t=>p(f*(a-r*cos(half*t)),k*(b-r*sin(half*t))),.057,c);
          }
        }
      };
      border(w/2,h/2,y>6?.505:.283,white);
      if(y>6)border(w/2-.34,h/2-.36,.375,stone);
    }
    // 图51、53局部：花心上下各有一组交叉卷草，北南两侧按同一轮廓处理。
    const motif=(u,h,d=.348)=>v(hallMid+u,9.29+h,s*(23+d));
    curve(32,t=>motif(.51*cos(turn*t),.51*sin(turn*t)),.065,shade);
    curve(48,t=>{
      const r=.341+.076*cos(turn*t*8);
      return motif(r*cos(turn*t),r*sin(turn*t),.396);
    },.061,white);
    bead(hallMid,9.29,s*23.429,.175,.175,.082,stone);
    for(const f of sides)for(const k of sides){
      curve(20,t=>motif(f*(.807*cos(PI*t)-.118),k*(1.074*t+.161*sin(PI*t))),.052,stone);
      curve(20,t=>motif(f*(.511*sin(PI*t)),k*(.762+.91*t+.208*sin(turn*t)),.397),.058,white);
      curve(16,t=>{
        const r=.22-.16*t;
        return motif(f*(.245+r*cos(turn*t)),k*(1.425+r*sin(turn*t)),.386);
      },.046,stone);
      bead(hallMid+f*.655,9.29+k*.765,s*23.357,.077,.196,.084,white);
    }
    for(const f of sides)for(const d of [2.39,3.63]){
      const x=hallMid+f*d;
      box(x,9.25,s*23.12,.516,6.16,.312,stone);
      for(let j=0;j<6;j++){
        const y=6.38+j*1.15;
        box(x,y,s*23.211,.702,.197,.464,white);
        if(j===5)break;
        box(x,y+.514,s*23.285,.319,.711,.063,shade);
        for(const k of [-1,0,1])box(x+.104*k,y+.517,s*23.325,.058,.662,.06,stone);
        curve(10,t=>v(x+.161*cos(PI*t),y+.841+.156*sin(PI*t),s*23.335),.042,white);
      }
      for(const k of sides)curve(14,t=>{
        const r=.156-.103*t;
        return v(x+k*(.157+r*cos(turn*t)),11.953+r*sin(turn*t),s*23.419);
      },.046,stone);
      box(x,12.995,s*23.597,.402,.32,.17,stone);
      curve(12,t=>v(x,12.992+.158*sin(turn*t),s*(23.69+.13*cos(turn*t))),.059,white);
    }
  }
  for(const s of sides){
    for(let j=0;j<40;j++)box(-12.612,13.011,(j+.5)*.582*s,.344,.281,.304,white);
    for(let j=0;j<7;j++){
      let z=s*(1.656+j*3.28);
      facing(-12.589,12.673,z,3.256,.211,scroll);
    }
  }

  box(-12.615,7.847,0,1.351,15.31,12.81,stone);
  box(-13.331,9.485,0,.147,7.512,12.269,edge);
  // 图50：二层中央方门，两扇各作上下花饰。匾额位置未定。
  for(const s of sides){
    col(-13.856,s*2.58,top,7.752,.414);
    col(-13.561,s*5.747,top,7.752,.381);
    const z=s*4.169;
    box(-13.515,9.315,z,.242,4.937,1.977,white);
    box(-13.654,9.315,z,.108,4.555,1.645,blue);
    for(let i=-2;i<=2;i++)box(-13.723,9.315,z+i*.277,.057,4.555,.052,brass);
    for(let i=-6;i<=6;i++)box(-13.724,9.315+i*.324,z,.057,.049,1.66,amber);
    box(-13.663,6.881,z,.402,.162,2.084,stone);
    arch(-13.699,11.811,z,.664,.566,.159,white,.281);
    shell(-13.734,11.824,z,.438);
    box(-13.681,6.395,z,.302,.61,1.719,teal);
    facing(-13.844,6.395,z,1.671,.58,scroll);

    const leaf=.86*s;
    box(-13.524,8.52,leaf,.213,5.56,1.716,0x4f6b60);
    for(const k of sides){
      box(-13.67,8.524,leaf+k*.743,.133,5.53,.076,brass);
      const cy=8.52+k*1.217;
      curve(32,t=>{
        const a=turn*t,r=1+.126*cos(6*a);
        return v(-13.705,cy+.846*r*sin(a),leaf+.489*r*cos(a));
      },.045,brass);
      for(const f of sides)curve(16,t=>v(-13.735,cy+.636*(2*t-1),leaf+f*.313*sin(turn*t)),.032,amber);
      bead(-13.76,cy,leaf,.046,.183,.134,brass);
    }
    box(-13.633,8.55,s*1.886,.438,5.723,.287,white);
    bead(-13.748,8.284,s*.189,.097,.147,.102,brass);
    bead(-13.838,8.284,s*.189,.077,.089,.077,pale);
  }
  for(const [y,w,h,c] of [[11.291,3.56,.097,brass],[11.43,4.208,.195,stone],[11.565,4.38,.104,white]]){
    box(-13.659,y,0,.458,h,w,c);
  }
  for(let [h,w,t,c]of [[13.43,13.57,.214,edge],[13.592,13.981,.097,amber],[13.771,14.159,.258,white],[14.018,13.737,.245,shade]]){
    box(-13.15,h,0,2.023,t,w,c);
  }
  // The paired side panels sit behind a central shell and the pinched neck of the crest.
  box(-13.015,15.253,0,1.76,2.367,13.41,stone);
  for(const s of sides){
    const z=s*4.262;
    for(const b of [2.52,6.37]){
      box(-13.784,15.265,s*b,.63,2.439,.624,white);
      box(-13.831,16.492,s*b,.76,.155,.813,stone);
      part('urn',stone,-13.831,16.569,s*b,.529,.696,.529);
      finial(-13.831,17.573,s*b,.508);
    }
    box(-13.93,15.237,z,.165,1.646,1.914,edge);
    for(const f of sides){
      curve(12,t=>v(-14.053,15.24+f*(.534+.284*sin(PI*t)),z+.812*(2*t-1)),.088,white);
      box(-14.057,15.24,z+f*.808,.156,1.116,.16,white);
    }
    curve(20,t=>v(-13.983,16.438+.438*sin(PI*t),z+1.674*cos(PI*t)),.119,white);
    shell(-13.944,16.482,z,.588);
  }
  for(let j=0;j<40;j++){
    const arc=t=>v(-14.093,16.37+1.625*(1-t*t)**3,2.573*t);
    const a=arc(j/20-1),b=arc((j+1)/20-1);
    pathBand(a,b,v(b.x,14.08,b.z),v(a.x,14.08,a.z),v(2.23,0,0),stone,edge);
    line(a,b,.138,white);
  }
  const profile=[[11.61,1.24],[11.99,1.57],[12.48,1.61],[12.92,1.24],[13.37,.67],
    [13.66,.83],[13.97,1.37],[14.48,1.647],[15.04,1.52],[15.58,1.116],[16.14,.611],[16.61,.504]];
  for(let j=1;j<profile.length;j++){
    const [y,r]=profile[j-1],[h,w]=profile[j];
    const a=v(-14.31,y,r),b=v(-14.31,h,w),c=v(-14.31,h,-w),d=v(-14.31,y,-r);
    pathBand(a,b,c,d,v(.931,0,0),j>5?edge:stone,shade);
    line(a,b,.089,white);line(c,d,.089,white);
  }
  shell(-14.338,13.678,0,1.296);
  for(const s of sides)curve(24,t=>{
    const r=.59-.479*t;
    return v(-14.427,12.435+r*sin(turn*t),s*(.615+r*cos(turn*t)));
  },.077,brass);
  for(const [y,w] of [[11.652,2.54],[13.464,1.585],[16.637,1.198]])box(-14.301,y,0,.221,.145,w,white);
  part('urn',stone,-14.115,16.69,0,.48,.723,.48);
  box(-13.861,18.077,0,.98,.245,1.46,white);
  shell(-14.185,18.18,0,.606);
  // Turquoise tiled roof over each wheel house.
  // The X-facing run uses depth as length. The end hips are compact ruled surfaces.
  function roof(x,z,y,w,d,h,R,tint){
    let at=(side,u,t)=>v(x+side*w*(1-t)*.5,y+h*t**1.558+(.731-.59*t)*abs(u)**7,z+u*(R*t+d*(1-t)/2));
    for(const side of sides){
      let pieces=Math.ceil(d/.328);
      for(let i=0;i<pieces;i++){
        const a=i/pieces*2-1,b=(i+1)/pieces*2-1;
        for(let j=0;j<6;j++){
          let p=j/6,q=(j+1)/6;
          quad(at(side,a,p),at(side,b,p),at(side,b,q),at(side,a,q),i%2?tint:0x23766b,frost);
          line(at(side,a,p),at(side,a,q),.044,0x56a393);
        }
        line(at(side,a,0),at(side,b,0),.193,blue);
        line(at(side,a,0).add(v(0,-.199,0)),at(side,b,0).add(v(0,-.199,0)),.064,amber);
      }
      for(let j=0;j<12;j++){
        const q=j/12,p=(j+1)/12;
        quad(at(-1,side,q),at(1,side,q),at(1,side,p),at(-1,side,p),j%2?teal:tint,frost);
      }
      for(let f of sides){
        curve(11,t=>at(f,side,t),.194,brass);
        finial(x+f*w/2,y+.764,z+side*d/2,.921);
      }
      finial(x,y+h+.204,z+side*R,1.014);
    }
    line(v(x,y+h+.12,z-R),v(x,y+h+.12,z+R),.243,amber);
  }
  // 水法研究图3、4与图50–53。中三段两坡贯通，两翼为独立四坡顶。
  function hallRoof(){
    const eaves=13.76,ridge=eaves+2.26,hip=eaves+3.17;
    const halfWidth=bodyDepth/2+1.16,end=24,join=14.34,centre=(end+join)/2;
    const span=(end-join)/2,shoulder=halfWidth-span;
    const tile=0x235764,rib=0x387474,glaze=0x256558;
    // Taper tile courses towards the hips; the lower ridge dies inside each wing.
    function slope(a,b,c,d){
      const n=Math.ceil(a.distanceTo(b)/.27);
      for(let j=0;j<n;j++){
        const p=a.clone().lerp(b,j/n),q=a.clone().lerp(b,(j+1)/n);
        const u=c.clone().lerp(d,j/n),w=c.clone().lerp(d,(j+1)/n);
        quad(p,q,w,u,j%2?tile:0x245964,frost);
        line(p,u,.044,rib);
        bead(p.x,p.y-.041,p.z,.086,.077,.086,glaze);
      }
    }
    const apex=z=>v(hallMid,ridge,z);
    for(const f of sides){
      const e=z=>v(hallMid+f*halfWidth,eaves,z);
      slope(e(-centre),e(centre),apex(-centre),apex(centre));
      line(e(-join),e(join),.132,glaze);
    }
    line(apex(-centre),apex(centre),.156,glaze);
    for(const s of sides){
      const corner=(f,k)=>v(hallMid+f*halfWidth,eaves,s*(centre+k*span));
      const peak=f=>v(hallMid+f*shoulder,hip,s*centre);
      for(const f of sides){
        slope(corner(-1,f),corner(1,f),peak(-1),peak(1));
        slope(corner(f,-1),corner(f,1),peak(f),peak(f));
        line(corner(-1,f),corner(1,f),.145,glaze);
        line(corner(f,-1),corner(f,1),.145,glaze);
        for(const k of sides){
          const a=corner(f,k),b=peak(f);
          line(a,b,.141,glaze);
          for(let j=0;j<4;j++){
            const p=a.clone().lerp(b,.038+.049*j);
            bead(p.x,p.y+.162,p.z,.117,.155,.117,glaze);
          }
        }
        // Raised tail on the short ridge, an interpretation of the small silhouettes.
        const p=peak(f);
        bead(p.x,hip+.16,p.z,.32,.187,.179,glaze);
        curve(12,t=>v(p.x+f*(.27+.21*sin(PI*t)),hip+.14+.62*t,p.z),.098,glaze);
        for(const k of sides)line(v(p.x+f*.27,hip+.73,p.z),v(p.x+f*.15,hip+.91,p.z+.18*k),.074,glaze);
      }
      line(peak(-1),peak(1),.193,glaze);
      part('urn',glaze,hallMid,hip+.12,s*centre,.43,.488,.43);
    }
  }
  hallRoof();
  // 图51、53中斜见的十一间楼东墙。沿用西侧的开间轴线。
  function rearHall(){
    function light(z,y,w,h,arched=false){
      box(back+0.087,y,z,.19,h+.34,w+.31,stone);
      box(back+0.193,y,z,.08,h,w,blue);
      for(let k=-1;k<=1;k++)box(back+0.259,y,z+k*w/4,.045,h,.038,amber);
      const rows=h>3?10:7;
      for(let j=1;j<rows;j++)box(back+0.258,y+h*(j/rows-.5),z,.045,.034,w,amber);
      for(const f of sides){
        const yy=y+f*(h/2+.158);
        box(back+0.21,yy,z,.27,.155,w+.48,white);
        curve(16,t=>v(back+0.28,yy+f*.354*sin(PI*t),z+.51*w*cos(PI*t)),.063,stone);
        bead(back+0.298,yy+.216*f,z,.094,.196,.145,brass);
      }
      if(arched)curve(18,t=>v(back+0.251,y+h/2+.23+.775*sin(PI*t),z+1.369*cos(PI*t)),.105,white);
    }
    for(const s of sides){
      for(let j=0;j<4;j++){
        const z=s*(8.61+j*4.06);
        light(z,2.8,1.32,2.54);
        light(z,8.822,1.57,3.91,j===1||j===2);
      }
      for(const z of [2.12,6.58,14.7,22.82]){
        box(back+0.126,2.8,s*z,.26,4.06,.88,stone);
        for(let k=1;k<8;k++)box(back+0.265,.43+k*.55,s*z,.038,.044,.89,shade);
        for(const f of sides){
          const b=s*z+f*.293;
          col(back+0.253,b,6.18,6.22,.164,false);
          for(let k=0;k<4;k++)box(back+0.25,7.54+k*1.064,b,.45,.18,.446,edge);
        }
      }
      light(s*4.35,8.822,1.72,3.91);
    }
    // Central upper doorway and the three curved panels visible above the cornice.
    box(back+0.106,8.625,0,.216,4.84,2.57,stone);
    for(const s of sides){
      box(back+0.264,8.625,s*.555,.14,4.68,1.071,teal);
      for(const y of [7.534,9.72]){
        box(back+0.356,y,s*.555,.072,1.87,.913,brass);
        box(back+0.403,y,s*.555,.046,1.716,.78,teal);
      }
      bead(back+0.482,8.54,s*.158,.092,.11,.09,amber);
    }
    // Keep the relief in front of the roof lip at the east eave.
    const face=back+1.48;
    box(back+0.82,13.35,0,1.45,.28,13.86,white);
    for(let k=-1;k<=1;k++){
      const z=4.35*k;
      box(face-.49,13.933,z,.98,1.18,4.35,stone);
      const arc=(t,d,x=face)=>v(x,14.5+d*sin(t*PI),z+1.41*cos(t*PI));
      for(let i=0;i<18;i++){
        const a=i/18,b=(i+1)/18;
        quad(arc(a,0),arc(a,1.08),arc(b,1.08),arc(b,0),stone);
        quad(arc(a,0,back+0.5),arc(b,0,back+0.5),arc(b,1.08,back+0.5),arc(a,1.08,back+0.5),edge);
        quad(arc(a,1.08),arc(a,1.08,back+0.5),arc(b,1.08,back+0.5),arc(b,1.08),white);
      }
      curve(18,t=>arc(t,1.08),.136,white);
      curve(18,t=>v(face+.048,14.46+.83*sin(t*PI),z+1.13*cos(t*PI)),.065,brass);
      for(const f of sides)box(face+.048,14.114,z+f*1.13,.111,.717,.115,brass);
      box(face+.048,13.785,z,.12,.109,2.34,brass);
      bead(face,15.671,z,.132,.28,.277,amber);
    }
    for(const j of [-3,-1,1,3]){
      box(back+1.12,13.986,j*2.175,.89,1.39,.52,white);
      part('urn',stone,back+1.12,14.68,j*2.175,.465,.643,.465);
    }
  }
  rearHall();
  // The two projecting wheel houses flank a recessed seven-bay range.
  function waterHouse(){
    for(const [offset,count,depth] of blocks){
      const mid=tankX+offset*bay,width=count*bay;
      box(mid,3.01,0,width,5.78,2*depth,edge);
      for(const [y,h,over,c] of [[.32,.38,.17,ash],[.57,.12,.21,shade],
        [5.61,.15,.12,stone],[5.82,.21,.24,white],[6.01,.13,.19,shade],
        [6.19,.14,.26,stone]])box(mid,y,0,width+over,h,2*depth+over,c);
      for(const s of sides){
        const face=(x,y,d=0)=>v(x,y,s*(depth+d));
        const tile=(x,y,d,w,h,t,c)=>box(x,y,s*(depth+d),w,h,t,c);
        // 发掘简报图十九至二十三。台基石分层，外缘留半米散水，门阶压住铺砖。
        const slate=0x888b86,cap=0xb1b2a8;
        tile(mid,.192,.141,width,.12,.282,slate);
        tile(mid,.349,.101,width,.198,.202,0x666d70);
        for(let j=0;j<count;j++){
          const u=mid-width/2+(j+.5)*bay;
          tile(u,.35,.109,bay-.017,.19,.215,slate);
          tile(u,.527,.138,bay-.012,.164,.276,cap);
        }
        const bricks=Math.round(width/.21),pitch=width/bricks;
        tile(mid,.135,.534,width,.022,.50,0x555d60);
        for(let j=0;j<bricks;j++){
          tile(mid-width/2+(j+.5)*pitch,.147,.489,pitch-.011,.022,.407,j%3?0x858b8c:0x919797);
        }
        for(let j=0;j<bricks;j+=2){
          const n=min(2,bricks-j);
          tile(mid-width/2+(j+n/2)*pitch,.149,.742,pitch*n-.009,.026,.084,slate);
        }
        tile(mid,6.64,0,width,.81,.22,stone);
        tile(mid,7.05,0,width+.13,.117,.35,white);
        for(let j=0;j<=count;j++){
          const x=mid-width/2+j*bay;
          tile(x,3.1,.082,.214,5,.21,stone);
          for(const y of [5.28,5.48,6.62])tile(x,y,.14,.32,y===6.62?.77:.16,.26,white);
          // Square foot and stepped half-profile. Return the corner stones into the side walls.
          const end=j===0||j===count;
          const inset=end?(j===0?1:-1):0;
          for(const [y,h,w,d,c] of [[.69,.16,.834,.21,slate],[.794,.048,.70,.20,cap],
            [.841,.046,.62,.19,slate],[.892,.056,.49,.17,cap],[.93,.02,.43,.16,slate]]){
            tile(x+inset*(w/2-.126),y,d/2,w,h,d,c);
            if(end)tile(x-inset*.055,y,-w/2+.03,.141,h,w,c);
          }
          part('urn',stone,x,7.1,s*depth,.285,.305,.285);
        }
        for(let j=0;j<count;j++){
          const x=mid+(j-(count-1)/2)*bay;
          tile(x,6.62,.118,1.51,.51,.045,shade);
          for(const f of sides)curve(10,t=>face(x+.62*cos(t*PI),6.62+f*.202*sin(t*PI),.155),.036,white);
          bead(x,6.62,s*(depth+.17),.118,.126,.07,amber);
          if(x===mid){
            // 门址2、5是非实用门。保留图上的门形，退入墙面，不装门环。
            const blind=offset===0;
            tile(x,1.77,.045,1.39,2.36,.14,blind?0x566e68:teal);
            tile(x,.584,.325,1.82,.107,.65,cap);
            for(const f of sides){
              tile(x+f*.75,1.8,.145,.174,2.34,.245,stone);
              tile(x+f*.75,.748,.165,.236,.22,.3,cap);
              for(let k=0;k<3;k++)tile(x+f*.75,2.833+k*.086,.176,.24+.049*k,.086,.271+k*.034,white);
              for(const y of [1.17,2.19]){
                tile(x+f*.34,y,.13,.574,.83,.062,blind?ash:brass);
                tile(x+f*.34,y,.176,.485,.739,.042,blind?0x62756b:teal);
              }
              if(!blind)bead(x+f*.098,1.66,s*(depth+.22),.062,.08,.057,amber);
            }
            for(let k=0;k<12;k++){
              const fan=q=>face(x+.695*cos(q*PI/12),2.94+.695*sin(q*PI/12),.127);
              const hub=face(x,2.94,.127);
              quad(hub,fan(k),fan(k+1),hub,blue);
              if(k%2===0)line(hub,fan(k),.027,amber);
            }
            curve(20,t=>face(x+.754*cos(PI*t),2.94+.754*sin(PI*t),.158),.091,white);
            tile(x,2.949,.174,1.68,.125,.214,stone);
            for(let k=0;k<3;k++)tile(x,.198+k*.145,.49-k*.095,1.83,.157,.96-k*.19,cap);
            continue;
          }
          tile(x,2.24,.065,.99,2.65,.183,white);
          tile(x,2.24,.174,.767,2.36,.065,blue);
          for(let k=-1;k<=1;k++)tile(x+.192*k,2.24,.216,.025,2.37,.032,amber);
          for(let k=-4;k<=4;k++)tile(x,2.24+k*.262,.216,.78,.028,.031,amber);
          for(const y of [.926,3.57])tile(x,y,.176,1.17,.137,.25,stone);
          tile(x,4.36,.08,1.44,1.05,.084,shade);
          tile(x,4.36,.139,1.27,.91,.06,stone);
          bead(x,4.36,s*(depth+.185),.297,.202,.075,teal);
          curve(20,t=>face(x+.357*cos(turn*t),4.36+.24*sin(turn*t),.262),.05,white);
        }
      }
      if(offset){
        box(mid,7.96,0,4.52,3.32,10.8,stone);
        for(const s of sides){
          box(mid,8.29,s*5.46,3.72,2.24,.15,edge);
          for(const f of sides)col(mid+1.94*f,s*5.51,6.39,3.13,.136,false);
          if(offset>0&&s>0)continue; // East entrance faces the return stairs.
          for(let k=-2;k<=2;k++){
            const x=mid+s*2.29,z=k*2.08;
            box(x,8.17,z,.17,1.96,1.45,white);
            box(x+s*.105,8.17,z,.088,1.73,1.2,blue);
          }
        }
        roof(mid,0,9.68,5.42,11.64,1.56,3.81,teal);
      }else{
        box(mid,6.35,0,width-.32,.18,8.24,ash);
        box(mid,6.448,0,width-.6,.022,7.91,0x568e92);
      }
    }
    // 图51、53。背面平台与蓄水楼之间三券，居中开门。
    const landing=6.18,depth=6.54,neck=2.04,turnX=back+2;
    const span=tankWest-turnX,mid=(tankWest+turnX)/2;
    box(back+1,(landing+floorY)/2,0,2,landing-floorY,depth*2,edge);
    box(mid,(landing+floorY)/2,0,span,landing-floorY,neck*2,stone);
    for(const [y,h,out,c] of [[.37,.48,.1,shade],[.68,.16,.12,white],
      [5.61,.17,.11,stone],[5.85,.22,.16,white],[6.061,.23,.1,stone]]){
      box(back+1,y,0,2+out*2,h,2*(depth+out),c);
      box(mid,y,0,span,h,2*(neck+out),c);
    }
    for(let k=0;k<3;k++)box(turnX+(k+.5)*span/3,landing+.03*(k+1),0,span/3,.06*(k+1),2*neck,white);
    for(const s of sides){
      rail(v(back+.22,landing,s*depth),v(turnX,landing,s*depth),4,false);
      rail(v(turnX,landing,s*depth),v(turnX,landing,s*neck),10);
      rail(v(turnX,landing,s*neck),v(tankWest-.07,landing+.18,s*neck),12,false);
      for(const [x,z,along,door] of [[turnX,3.165,true,false],[turnX,5.415,true,false],
        [back+1,depth,false,false],[mid-span/3,neck,false,false],
        [mid,neck,false,true],[mid+span/3,neck,false,false]]){
        const at=(u,y,d)=>along?v(x+d,y,s*(z+u)):v(x+u,y,s*(z+d));
        const tile=(u,y,d,w,h,t,c)=>{
          const p=at(u,y,d);
          box(p.x,y,p.z,along?t:w,h,along?w:t,c);
        };
        tile(0,2.47,.024,1.76,3.47,.08,shade);
        tile(0,2.47,.072,1.59,3.47,.047,stone);
        for(const f of sides){
          tile(f*.876,2.418,.104,.16,3.63,.218,white);
          for(const y of [.87,4.09])tile(f*.876,y,.138,.268,.203,.277,stone);
        }
        curve(20,t=>at(.873*cos(PI*t),4.2+.973*sin(PI*t),.105),.113,white);
        curve(16,t=>at(.716*cos(PI*t),4.2+.807*sin(PI*t),.109),.041,brass);
        tile(0,5.067,.196,.27,.423,.15,stone);
        if(door){
          tile(0,2.036,.109,1.39,3.77,.091,teal);
          for(const f of sides){
            for(const y of [1.176,2.928]){
              tile(f*.344,y,.165,.553,1.54,.056,brass);
              tile(f*.344,y,.198,.464,1.45,.038,teal);
            }
            line(at(0,4.42,.213),at(f*.77,3.946,.213),.077,white);
          }
          tile(0,3.956,.178,1.59,.104,.173,white);
        }else{
          const p=at(0,3.197,.146);
          part('urn',white,p.x,p.y,p.z,.392,.463,.392);
          for(const f of sides){
            curve(22,t=>at(f*.377*sin(turn*t),1.11+2.13*t,.166),.056,white);
            curve(16,t=>at(f*.52*sin(PI*t),3.78+.593*t,.158),.049,brass);
          }
          for(const y of [1.136,2.195,3.16]){
            const q=at(0,y,.191);
            bead(q.x,q.y,q.z,.133,.181,.133,brass);
          }
        }
      }
    }
  }
  waterHouse();
  function eastStairs(){
    const upper=runY(4);
    // Central landing and the paved approach beneath it.
    box(tankEast+0.42,upper-.115,0,2.38,.23,3.1,stone);
    rail(v(tankEast+1.6,upper,-1.55),v(tankEast+1.6,upper,1.55),7);
    box(tankEast+3.56,.126,0,6.64,.022,3.1,stone);
    for(let k=-2;k<=2;k++)box(tankEast+3.56,.141,k*.62,6.64,.008,.019,shade);
    for(let k=0;k<=10;k++)box(tankEast+0.3+k*.65,.141,0,.016,.008,3.1,shade);
    for(const [x,y,h] of [[tankEast+0.17,.14,2.57],[tankEast-0.68,upper,2.31]]){
      box(x,y+h/2,0,.15,h,1.92,teal);
      for(const s of sides){
        box(x+.08,y+h/2,1.02*s,.27,h,.16,white);
        for(const f of [.25,.74]){
          box(x+.095,y+f*h,.46*s,.066,.414*h,.8,brass);
          box(x+.136,y+f*h,.46*s,.039,.35*h,.68,teal);
        }
        bead(x+.19,y+h*.51,.112*s,.067,.079,.067,amber);
      }
      box(x+.12,y+h,0,.24,.15,2.26,white);
      const center=v(x+.09,y+h,0),arc=t=>v(x+.09,y+h+.81*sin(PI*t),.97*cos(PI*t));
      for(let i=0;i<16;i++){
        quad(center,arc(i/16),arc((i+1)/16),center,blue);
        if(i%2===0)line(center,arc(i/16),.032,amber);
      }
      curve(20,arc,.116,white);
    }
    for(const s of sides){
      for(const z of [1.57,3.91,5.09])col(tankEast-0.57,s*z,upper,3.08,.12,false);
      box(tankEast-0.65,8.03,s*2.81,.17,2.24,1.51,white);
      box(tankEast-0.52,8.03,s*2.81,.1,1.98,1.28,blue);
      for(let j=-2;j<=2;j++)box(tankEast-0.45,8.03,s*2.81+.21*j,.043,2,.024,amber);
      for(let j=-3;j<=3;j++)box(tankEast-0.45,8.03+.25*j,s*2.81,.043,.024,1.29,amber);
      // Stepped masonry, with continuous sloped copings on each exposed edge.
      for(let i=0;i<4;i++){
        const x=runEdge(i),a=flights[i],b=flights[i+1],dz=(b-a)/steps;
        for(let j=0;j<steps;j++){
          const h=runY(i)+rise*(j+1)-floorY,z=s*(a+dz*(j+.5));
          box(x-runWidth/2,floorY+h/2,z,runWidth,h,abs(dz),edge);
          box(x-runWidth/2,floorY+h-.036,z,runWidth+.026,.072,abs(dz)+.022,white);
        }
        rail(v(x,runY(i),s*a),v(x,runY(i+1),s*b),i===0||i===3?12:9);
      }
      for(const i of [1,2,3]){
        const x=runEdge(i),h=runY(i)-floorY,b=i===2?1.55:7.95,z=b+(i===2?.7:-.7);
        box(x,floorY+h/2,s*z,2*runWidth,h,runWidth,edge);
        box(x,runY(i)-.061,s*z,2*runWidth+.05,.122,runWidth+.05,white);
        rail(v(x+runWidth,runY(i),s*b),v(x-runWidth,runY(i),s*b),6,false);
        rail(v(x+runWidth,runY(i),s*b),v(x+runWidth,runY(i),s*flights[i]),3,false);
        // Recessed cartouches below the landings.
        const face=x+runWidth+.04,cy=floorY+h*.5;
        box(face,cy,s*z,.073,min(h*.72,2.28),1.15,shade);
        box(face+.046,cy,s*z,.045,min(h*.6,2.04),.99,stone);
        curve(32,t=>{
          const r=.37+.055*cos(6*turn*t);
          return v(face+.09,cy+min(1.9,h*.66)*r*sin(turn*t),s*z+r*cos(turn*t));
        },.042,white);
        bead(face+.114,cy,s*z,.084,.225,.15,brass);
      }
    }
  }
  eastStairs();
  const pools=[],jets=[];
  function cornerPool(x,z,s,tree){
    // A common apothem fixes the joint between the eight coping stones and the water.
    const point=(j,d,h)=>{
      const a=(j+.5)*PI/4,r=d/cos(PI/8);
      return v(x+r*cos(a),h,z+r*sin(a));
    };
    const rim=[];
    for(let j=0;j<8;j++){
      const p=point(j,inner+.015,.675);
      rim.push([p.x,p.z]);
      for(const [a,b,lo,hi,c] of [[inner,outer,.12,.27,shade],[inner,outer-.12,.27,.66,edge],
        [inner,outer-.045,.66,.735,stone],[inner-.035,outer-.01,.735,.805,white]]){
        const A=point(j,a,hi),B=point(j+1,a,hi),C=point(j+1,b,hi),D=point(j,b,hi);
        quad(D,C,B,A,c);
        quad(A,B,point(j+1,a,lo),point(j,a,lo),c);
        quad(C,D,point(j,b,lo),point(j+1,b,lo),c);
        if(hi===.805)line(A,D,.012,shade);
      }
    }
    pools.push([x,z,1,1,rim]);
    const bronze=0x537568,light=0x82a28a;
    const pt=(u,y,d)=>v(x+u,y,z+s*d);
    const limb=(a,b,r,c=bronze)=>line(pt(...a),pt(...b),r,c);
    peg(x,.765,z,.52,.19,stone);
    part('urn',bronze,x,.84,z,.6,.49,.6);
    for(const f of sides){
      curve(13,t=>pt(f*(.36+.18*cos(t*PI*1.5)),1.22+.22*sin(t*PI*1.5),.07),.056,light);
    }
    // Only the silhouettes are legible: two seats beside a tree, or one under a fan of water.
    for(const u of tree?[-.41,.41]:[0]){
      bead(x+u,1.55,z,.16,.265,.133,bronze);
      bead(x+u,1.87,z,.135,.154,.142,light);
      bead(x+u,1.84,z+s*.108,.098,.073,.078,bronze);
      for(const f of sides){
        const hand=u+f*.124,knee=u+f*.135;
        limb([u,1.42,0],[knee,1.53,.19],.078);
        limb([knee,1.53,.19],[knee,1.26,.22],.055);
        limb([hand,1.68,0],[u+f*.25,1.61,.08],.049);
        limb([u+f*.25,1.61,.08],[hand,1.87,.09],.042,light);
      }
    }
    if(tree){
      peg(x,2.09,z,.051,1.31,bronze);
      for(let j=0;j<17;j++){
        const a=j*2.4,h=2.07+j*.044,r=.47-.018*j;
        const q=pt(r*cos(a),h+.21,r*sin(a));
        line(pt(0,h,0),q,.024,light);
        bead(q.x,q.y,q.z,.105,.174,.099,j%2?bronze:light,.7*sin(a));
      }
    }else{
      peg(x,1.96,z-.13*s,.038,1.11,bronze);
      bead(x,2.52,z-.13*s,.082,.12,.082,brass);
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      jets.push({kind:'corner',from:[x,tree?2.77:2.57,z-(tree?0:.13*s)],
        to:[x+1.04*cos(a),.675,z+1.04*sin(a)],arc:tree?.73:.25,r:.024});
    }
  }
  for(const s of sides)for(const f of sides)cornerPool(tankX+f*cornerX,s*cornerZ,s,s!==f);
  // 图51、53。南北中门外的环形石座与透空栏板。图中未见足以判断用途的内部结构。
  function roundCourt(s){
    const z=cornerZ*s,patina=0x44635a;
    const at=(a,r,y)=>v(tankX+r*cos(a),y,z+r*sin(a));
    function ring(r,d,y,h,n,c){
      for(let j=0;j<n;j++){
        const a=turn*(j+.5)/n,p=at(a,r,y);
        box(p.x,p.y,p.z,d,h,2*(r+d/2)*Math.tan(PI/n),c,-a);
      }
    }
    // Radial paving meets the three door approaches and the two cross paths.
    for(const f of [-1,0,1]){
      const start=f?7.13:5.61,end=f?cornerZ-inner:cornerZ-3.47;
      const point=(t,u)=>v(tankX+f*(10+(cornerX-10)*t)+u,.143,s*(start+(end-start)*t));
      for(let j=0;j<12;j++){
        const a=j/12,b=(j+1)/12;
        quad(point(a,-.93),point(a,.93),point(b,.93),point(b,-.93),j%2?0xd9c8a8:0xe3d2b3);
        line(point(a,-.93),point(a,.93),.009,shade);
      }
      for(const u of [-.92,-.62,.62,.92])line(point(0,u),point(1,u),.013,shade);
    }
    for(const f of sides){
      const distance=cornerX-inner;
      for(let j=0;j<13;j++){
        const length=(distance-3.52)/13;
        box(tankX+f*(3.52+(j+.5)*length),.135,z,length-.012,.027,1.86,j%2?0xe3d2b3:0xd9c8a8);
      }
    }
    for(let j=0;j<56;j++){
      const a=turn*j/56,b=a+turn/56-.004,p=(t,r)=>at(t,r,.155);
      quad(p(a,1.95),p(a,3.78),p(b,3.78),p(b,1.95),j%2?0xd8c5a7:0xe6d6b8);
    }
    ring(3.77,.08,.16,.03,56,shade);
    ring(1.91,.38,.47,.63,48,edge);
    ring(1.91,.46,.217,.11,48,stone);
    ring(1.91,.47,.79,.103,48,white);
    for(const y of [.91,1.58])curve(64,t=>at(turn*t,1.91,y),.047,patina);
    for(let j=0;j<10;j++){
      const a=turn*j/10,p=at(a,1.91,.83);
      part('pier',patina,p.x,p.y,p.z,.71,.83,.71);
      part('urn',brass,p.x,1.58,p.z,.157,.206,.157);
      const mid=a+PI/10;
      line(at(mid,1.91,.91),at(mid,1.91,1.58),.023,patina);
      for(const f of sides){
        line(at(mid,1.91,1.246),at(mid+f*.274,1.91,1.246),.023,patina);
        curve(18,t=>{
          const angle=turn*t*1.24,r=.277-.218*t;
          return at(mid+f*(.144+.47*r*cos(angle)),1.91,1.246+r*sin(angle));
        },.026,patina);
      }
      const q=at(mid,1.91,1.246);
      bead(q.x,q.y,q.z,.083,.147,.083,brass);
    }
    for(const [x,b] of courtTrees){
      const h=1+.1*cos(7*x+b);
      peg(x,.68,s*b,.092,1.14,0x604735);
      for(let j=0;j<3;j++){
        const r=.83-j*.106;
        bead(x,.92+h*j*.61,s*b,r,h*(j===2?.84:.53),r,[0x365e40,0x42744c,0x578049][j]);
      }
    }
  }
  for(const s of sides)roundCourt(s);
  // Paired sunken parterres leave the water clock clear on the west side.
  const beds=[];
  for(let s of sides)for(let [x,z,w,d]of [[-25,29,26,5.6],[2.5,29,20,5.6],[32,29,14,5.6]]){
    z*=s;
    box(x,.165,z,w,.113,d,stone);
    box(x,.236,z,w-.39,.068,d-.39,0x514630);
    for(let k of sides){
      box(x,.46,z+k*(d-.951)/2,w-.478,.439,.511,0x426344);
      box(x+k*(w-.971)/2,.46,z,.49,.449,d-1,0x405d43);
    }
    for(let q=0;q<17;q++){
      let a=turn*q/17,u=x+(w/2-1.98)*cos(a),b=z+(d/2-1.62)*sin(a);
      bead(u,.542,b,.666,.498,.627,q%2?0x5e823b:0x7e993f);
      for(let j=0;j<3;j++)beds.push([u+cos(turn*j/3)*.317,1.033+.037*cos(q),b+sin(turn*j/3)*.317]);
    }
    for(let k of sides){
      let u=x+k*(w/2-.632);
      part('urn',stone,u,.32,z,.685,.781,.685);bead(u,1.792,z,.736,.893,.736,0x2a654d);bead(u,2.772,z,.574,.624,.574,0x38765b);
    }
  }
  const florets=new T.InstancedMesh(new T.SphereGeometry(1,5,4),base,beds.length);root.add(florets);
  beds.forEach(([x,y,z],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,i,0);dummy.scale.set(.159,.148,.159);dummy.updateMatrix();florets.setMatrixAt(i,dummy.matrix)});
  for(const [m,{p,rgb,idx,uv}]of grids){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    if(rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    const mesh=new T.Mesh(g,m);mesh.castShadow=m===relief||m===frost;mesh.receiveShadow=true;root.add(mesh);
  }
  const ranges=[];
  for(const {key,m,instances}of buf.values()){
    const mesh=new T.InstancedMesh(forms[key],m,instances.length);
    instances.sort((a,b)=>Number(b[2])-Number(a[2]));
    instances.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,c)});
    mesh.computeBoundingSphere();
    ranges.push([mesh,instances.length,instances.filter(row=>row[2]).length]);
    mesh.castShadow=key==='block'||key==='pill';mesh.receiveShadow=true;root.add(mesh);
  }
  function detail(close){
    for(const [mesh,full,large] of ranges)mesh.count=close?full:large;
    florets.visible=close;
  }
  let last=-1;
  function update(t=0,season=0,night=0){
    shellWater.uniforms.time.value=t;
    shellWater.uniforms.night.value=night;
    const winter=season===3;
    if(last!==season){
      const colors=[[0xffc3be,0xcd644a,0xffecd2],[0xf9974d,0xcb4264,0xffd979],[0xfab844,0xdda03e,0xf06525],[0xf1efeb,0xf2f0e8,0xfcfafa]][season];
      if(colors)beds.forEach((_,i)=>florets.setColorAt(i,new T.Color(colors[i%3])));
      if(florets.instanceColor)florets.instanceColor.needsUpdate=true;
      last=season;
    }
    frost.emissive.setHex(winter?0xb7c7c9:0);frost.emissiveIntensity=1-.844*night;

    glass.emissive.setHex(night>.316?0xffae58:0x7ab3b8);
    glass.emissiveIntensity=.056+night*(.922+.036*sin(t*1.57));
    scroll.emissiveIntensity=.073+night*.581;
  }
  glass.emissiveMap=null;update();return {update,height,pools,jets,detail};
}

