// A walk-around lotus spring. Local origin is the centre of the paving.
function buildJadeSpring(T,root){
  const {PI,sin,cos}=Math,tau=PI*2;
  const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const stone=0xe5dec7,white=0xfff4d9,shade=0xb2b1a1,shadow=0x83968c;
  const bronze=0x346760,jade=0x518877,gold=0xe5b563;
  const cube=new T.BoxGeometry(),egg=new T.SphereGeometry(1,8,5);
  const stem=new T.CylinderGeometry(1,1,1,7),horn=new T.CylinderGeometry(.06,1,1,8);
  const color=new T.Color(),p=V(),n=V(),identity=new T.Quaternion();
  const turn=a=>new T.Quaternion().setFromAxisAngle(up,a);
  const tilt=a=>new T.Quaternion().setFromAxisAngle(V(1,0,0),a);
  function batch(){
    const xyz=[],normals=[],colors=[],triangles=[];
    return {
      add(g,c,x,y,z,w,h,d,q=identity){
        const {position,normal}=g.attributes,offset=xyz.length/3;
        color.set(c);
        for(let i=0;i<position.count;i++){
          p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
          n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
          xyz.push(x+p.x,y+p.y,z+p.z);normals.push(n.x,n.y,n.z);colors.push(color.r,color.g,color.b);
        }
        for(const i of g.index.array)triangles.push(offset+i);
      },
      mesh(name,properties={}){
        const g=new T.BufferGeometry();
        for(const [k,arr] of [['position',xyz],['normal',normals],['color',colors]])
          g.setAttribute(k,new T.Float32BufferAttribute(arr,3));
        g.setIndex(triangles);g.computeBoundingSphere();
        const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:11,...properties}));
        m.name=name;m.receiveShadow=true;root.add(m);return m;
      }
    };
  }
  const court=batch(),falls=batch(),garden=batch();
  const point=(a,r,h,t=0)=>V(sin(a)*r+cos(a)*t,h,cos(a)*r-sin(a)*t);
  function place(b,g,c,o,w,h,d,q){b.add(g,c,o.x,o.y,o.z,w,h,d,q)}
  const bead=(c,o,w,h=w,d=w,q)=>place(court,egg,c,o,w,h,d,q);
  function stick(b,c,u,v,r,tip=false){
    const dir=v.clone().sub(u),l=dir.length();
    place(b,tip?horn:stem,c,u.clone().lerp(v,.5),r,l,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
  }
  function lathe(c,profile,N=64){
    const g=new T.LatheGeometry(profile.map(pt=>new T.Vector2(...pt)),N);
    court.add(g,c,0,0,0,1,1,1);
  }
  function belt(c,r,y,h,bevel=.02){
    lathe(c,[[r-bevel,y-h],[r,y-h+bevel],[r,y+h-bevel],[r-bevel,y+h],[r-2*bevel,y+h]]);
  }
  // Rounded coping and carved base. Lower bays leave sightlines down to the carp.
  lathe(stone,[[6.55,-.09],[6.55,.075],[6.48,.14],[6.4,.14],[6.35,.21],[6.35,.44],
    [6.46,.49],[6.46,.548],[6.41,.58],[5.99,.58],[5.92,.53],[5.92,.46],[6,.434],[6,.06],[0,.06]],112);
  belt(shade,6.38,.225,.035);belt(white,6.467,.52,.024,.01);
  const bays=24,step=tau/bays;
  for(let i=0;i<bays;i++){
    const a=i*step,b=a+step/2,Q=turn(a);
    if(i%6===0)continue;
    function pillar(y,w,h,c){place(court,cube,c,point(a,6.22,y),w,h,w,Q)}
    pillar(.62,.39,.088,shade);pillar(.68,.32,.052,white);
    pillar(.961,.234,.533,stone);pillar(1.201,.314,.074,white);pillar(1.262,.26,.05,shade);
    for(let j=0;j<6;j++){
      const t=j*tau/6;
      bead(stone,point(a,6.22,1.316).add(point(t,.072,0)),.053,.083,.068,turn(t).multiply(tilt(.53)));
    }
    bead(white,point(a,6.22,1.404),.115,.167,.115);
    if(i%6===0||i%6===5)continue;
    const rail=(y,r,w,h,d,c,x=0)=>place(court,cube,c,point(b,r,y,x),w,h,d,turn(b));
    rail(.768,6.168,1.454,.347,.132,stone);
    rail(.95,6.168,1.45,.066,.175,white);
    rail(1.109,6.168,1.456,.092,.149,stone);
    rail(1.168,6.168,1.456,.027,.096,white);
    for(const s of [-1,1]){
      rail(1.01,6.168,.077,.172,.105,shade,.436*s);
      rail(.78,6.239,.548,.21,.018,shade,.366*s);
      rail(.78,6.256,.492,.149,.024,stone,.366*s);
      for(let j=0;j<3;j++)bead(white,point(b,6.282,.762+(j%2)*.054,s*(.206+j*.121)),.096,.046,.028,turn(b));
    }
    place(court,cube,white,point(b,6.254,.783),.191,.191,.05,turn(b).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),PI/4)));
    bead(shade,point(b,6.285,.783),.066,.066,.022,turn(b));
  }
  // Paired lotus calyx basins over a fluted waisted stem.
  lathe(stone,[[1.39,.12],[1.39,.508],[1.24,.628],[1.19,.732],[.81,.93],[.6,1.036],
    [.5,1.309],[.65,1.505],[1.32,1.725],[1.63,1.94],[1.63,2.035],[1.53,2.069],
    [.536,2.069],[.389,2.269],[.306,2.563],[.48,2.801],[.896,3.032],[.99,3.213],
    [.99,3.296],[.885,3.327],[.212,3.327],[.138,3.521],[.072,3.565],[0,3.565]]);
  for(const [r,y,c] of [[1.398,.47,shade],[1.22,.691,white],[.606,1.187,jade],[.614,1.367,shade],[1.655,2.017,white],
    [.429,2.371,bronze],[.405,2.536,gold],[1.028,3.247,white],[.236,3.455,gold]])belt(c,r,y,.048,.02);
  for(const [r,y,k,count] of [[.834,.873,.788,16],[1.144,1.694,1,20],[.644,2.986,.66,16]]){
    for(let i=0;i<count;i++){
      const a=i*tau/count;
      bead(i%2?stone:white,point(a,r,y),.211*k,.632*k,.134*k,turn(a).multiply(tilt(1.059)));
      bead(shade,point(a,r+.055*k,y-.093*k),.035*k,.514*k,.047*k,turn(a).multiply(tilt(1.061)));
    }
  }
  const paths=[];
  function arc(a,r,y,end,land,rise,w,phase=0){
    const peak=Math.sqrt(rise),drop=Math.sqrt(y+rise-land);
    const curve=t=>point(a,r+(end-r)*t,y+rise-(peak-t*(peak+drop))**2);
    paths.push({curve,phase,w,speed:2.18/(peak+drop)});
    let prev=curve(0);
    for(let i=1;i<=19;i++){
      const next=curve(i/19);
      stick(falls,0xb3eeed,prev,next,w*(1.04-.29*sin(PI*i/19)));prev=next;
    }
  }
  for(let i=0;i<8;i++){
    const a=i*tau/8;
    arc(a,.114,3.474,.849,3.361,1.072,.021,i*.14);
    arc(a+.19,.926,3.349,1.411,2.098,.072,.045,i*.098);
    arc(a,1.596,2.066,2.426,.368,.125,.072,i*.16);
  }
  for(let i=0;i<5;i++)arc(i*tau/5,.013,3.533,.157+i*.037,3.396,1.881+.116*sin(i*2),.034,i*.18);
  for(let i=0;i<4;i++){
    const a=(i+.5)*PI/2,P=(r,y,t=0)=>point(a,r,y,t),q=turn(a);
    place(court,stem,shade,P(4.386,.59),.49,.65,.49);
    place(court,stem,stone,P(4.386,.89),.536,.129,.536);
    bead(jade,P(4.414,1.224),.387,.388,.415,q);
    bead(bronze,P(4.062,1.294),.327,.178,.352,q);
    bead(gold,P(4.044,1.034),.302,.091,.334,q);
    for(const s of [-1,1]){
      stick(court,gold,P(4.483,1.443,s*.18),P(4.894,1.991,s*.271),.087,true);
      stick(court,gold,P(4.658,1.661,s*.23),P(4.494,1.91,s*.31),.056,true);
      bead(gold,P(4.204,1.446,s*.245),.076);
      bead(0x172727,P(4.167,1.462,s*.289),.044);
      bead(bronze,P(3.823,1.402,s*.16),.052,.026,.062,q);
      for(let j=0;j<4;j++)stick(court,j%2?bronze:jade,P(4.351,1.482-.116*j,s*.291),P(4.844,1.627-.183*j,s*.485),.123,true);
      stick(court,gold,P(3.858,1.232,s*.25),P(3.785,1.448,s*.537),.021,true);
      stick(court,white,P(3.869,1.237,s*.216),P(3.845,1.088,s*.206),.035,true);
    }
    arc(a,3.879,1.154,2.737,.368,.365,.046,i*.23);
  }
  for(let j=0;j<7;j++){
    const a=j*tau/7+.345,o=point(a,4.992,.381);
    for(let i=0;i<9;i++){
      const t=i*2.394,leaf=o.clone().add(point(t,.167+i*.074,.01*i));
      place(garden,egg,[0x56864b,0x709e51,0x44754e][i%3],leaf,.341,.027,.269,turn(t).multiply(tilt(.175*sin(t))));
    }
    stick(garden,0x487c37,o,o.clone().add(V(0,.409,0)),.024);
    for(let i=0;i<18;i++){
      const t=i*2.392,k=i<10;
      place(garden,egg,k?0xef89a0:0xffd7d4,o.clone().add(point(t,k?.135:.072,k?.423:.488)),.073,.151,.049,turn(t).multiply(tilt(k?1.098:.556)));
    }
    place(garden,egg,0xffce56,o.clone().add(V(0,.524,0)),.075,.087,.075);
  }
  court.mesh('汉白玉如意栏与双层莲台');
  const leaves=garden.mesh('芙蓉浮叶');
  const flow=falls.mesh('莲心涌泉与螭首吐水',{transparent:true,opacity:.51,depthWrite:false,shininess:78,emissive:0x1f3437});
  const water=new T.Mesh(new T.CircleGeometry(6.004,96),new T.MeshPhongMaterial({
    color:0x509d96,specular:0xbeeede,shininess:58,transparent:true,opacity:.61,depthWrite:false
  }));
  const waterTime={value:0};
  water.material.onBeforeCompile=shader=>{
    shader.uniforms.springTime=waterTime;
    shader.fragmentShader='uniform float springTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p = (vec2(0.5) - vSpringUV) * 12.;
      float w = sin(p.x * 9.7 + sin(6.0*p.y + springTime) + springTime*1.33)
              + sin(34.0*p.y + sin(7.0*p.x) - springTime*1.8)
              + sin(23.0*length(p) - springTime*2.8);
      float glint = smoothstep(1.9, 3.0, w);
      diffuseColor.rgb *= .75 + .22*length(p)/6. + .046*w;
      diffuseColor.rgb += vec3(.25,.30,.28)*glint;
    `);
    shader.vertexShader='varying vec2 vSpringUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSpringUV=uv;');
    shader.fragmentShader='varying vec2 vSpringUV;\n'+shader.fragmentShader;
  };
  water.rotation.x=-PI/2;water.position.y=.368;water.renderOrder=1;root.add(water);flow.renderOrder=2;
  const spark=new T.InstancedMesh(egg,new T.MeshBasicMaterial({color:0xe1ffff,transparent:true,opacity:.82,depthWrite:false}),paths.length*6);
  const ripple=new T.InstancedMesh(new T.TorusGeometry(1,.029,4,22),new T.MeshBasicMaterial({color:0xccffff,transparent:true,opacity:.48,depthWrite:false}),paths.length);
  for(const m of [spark,ripple]){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.renderOrder=3;m.frustumCulled=false;root.add(m)}
  const fish=batch();
  for(let i=0;i<9;i++){
    const a=i*tau/9,r=3.2+.776*sin(i*4.46),q=turn(a),f=(x,z,h=.247)=>point(a,r+z,h,x);
    const c=i%3?0xf76724:0xffb432;
    place(fish,egg,c,f(0,0),.282,.086,.1,q);
    place(fish,egg,0xfff9df,f(-.034,0,.296),.096,.051,.084,q);
    for(const s of [-1,1]){
      place(fish,egg,c,f(-.294,.064*s),.126,.028,.052,turn(a+s*.624));
      place(fish,egg,0xffb566,f(.036,.091*s),.089,.015,.045,turn(a+s*.482));
      place(fish,egg,0x2f291d,f(.189,.052*s,.29),.014,.017,.014);
    }
  }
  const koi=fish.mesh('锦鲤逐波'),matrix=new T.Matrix4(),scale=V(),flat=tilt(-PI/2);
  return {update(time){
    waterTime.value=time;
    koi.rotation.y=.114*time;leaves.position.y=.014*sin(time*2.1);
    for(let i=0;i<paths.length;i++){
      const {curve,phase,w,speed}=paths[i],s=(phase+time*speed)%1;
      for(let j=0;j<6;j++){
        const t=(s+j/6)%1,o=curve(t),r=w*(.28+.38*sin(PI*t));
        o.x+=sin(j*3+i+t*8)*w*.985;o.z+=cos(j*4+i+t*8)*w*.985;
        spark.setMatrixAt(i*6+j,matrix.compose(o,identity,scale.set(r,r*1.428,r)));
      }
      const o=curve(1),r=.048+s*(o.y<1?.465:.119);
      o.y+=.011;
      ripple.setMatrixAt(i,matrix.compose(o,flat,scale.set(r,r,r)));
    }
    ripple.instanceMatrix.needsUpdate=spark.instanceMatrix.needsUpdate=true;
  }};
}
