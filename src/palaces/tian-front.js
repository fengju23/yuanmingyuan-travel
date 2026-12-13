// Small raised forepool fitted between the existing south walk and the slope.
// The historic shoreline cannot be read to scale from the painted view.
function tianTrees(forest,land){
  const X=-524.52,Z=-94.74;
  for(const [kind,u,v,x,z] of [
    ['elm',-11.28,28,-23.9,26.8],['pine',-2.82,26.12,-16.3,30.9],
    ['autumn',-4.7,28,7.32,24.1],['pine',-.94,31.76,9.4,32.31],
    ['willow',-26.1,13.5,-23.6,13.8]
  ]){
    for(const t of forest[kind]||[]){
      if(Math.abs(t[0]-X-u)>.13||Math.abs(t[1]+Z+v)>.13)continue;
      t[0]=X+x;t[1]=-Z-z;t[2]=land(X+x,Z+z)-.06;
    }
  }
}
const tianPool={x:-8.8,z:25.91,w:13.21,d:3.84};
function tianRim(t){return 1+.075*Math.sin(3*t+.24)+.067*Math.cos(5*t)-.04*Math.sin(7*t)}
function bridgeTop(z){
  const i=Math.min(19,Math.max(0,Math.floor((z-21.1)/.54)));
  return .214+.352*Math.sin(Math.PI*i/19);
}
function tianFrontHeight(x,z){
  if(Math.abs(x)<1.33&&z>=21.1&&z<=31.9){
    if(Math.abs(x)>1&&z>21.87&&z<30.86)return 4;
    return bridgeTop(z);
  }
  if(Math.abs(x)<1.17&&z>=18&&z<21.1)return .09;
  const p=tianPool,u=(x-p.x)/p.w,v=(z-p.z)/p.d;
  if(Math.hypot(u,v)<=tianRim(Math.atan2(v,u))+.035)return 4;
  return null;
}

function buildTianFront(T,root){
  const {V,up,ball,tube,rock,grey,pale,stone,batch}=gardenCraft(T);
  const {PI,sin,cos}=Math,p=tianPool,b=batch(),leaves=batch(),blooms=batch();
  // Offset the side walk from the old willow and preserve the through-route.
  for(let i=0;i<28;i++){
    const x=-28.33+i*1.058;
    for(let j=-1;j<=1;j++)b.box([0xbcb49f,0xc7bfa9,0xcfc5ac][(i+j+1)%3],x,.02,20.1+j*.681,1.048,.14,.673);
  }
  b.box(stone,0,.02,18.57,2.29,.14,1.02);
  for(let i=0;i<7;i++)b.box(stone,-27.09+i*1.177,.013,7.2,1.164,.126,1.76);
  for(let i=0;i<20;i++){
    const z=21.37+i*.54,y=bridgeTop(z);
    b.box(i%3?stone:pale,0,y-.084,z,2.59,.168,.538);
    if(i%4!==2)continue;
    for(const s of [-1,1]){
      const x=1.167*s;
      b.box(grey,x,(y+.73)/2-.021,z,.143,y+.93,.157);
      b.box(pale,x,y+.781,z,.179,.08,.192);
      b.add(ball,stone,x,y+.876,z,.092,.103,.092);
      if(i>2){
        const last=z-2.16;
        for(const h of [.34,.715])b.rod(pale,V(x,y+h,z),V(x,bridgeTop(last)+h,last),.052);
      }
    }
  }
  const v=[p.x,.173,p.z],ix=[],N=132;
  function edge(a){
    const r=tianRim(a);
    return V(p.x+p.w*r*cos(a),.173,p.z+p.d*r*sin(a));
  }
  for(let i=0;i<N;i++){
    const t=i*PI*2/N,A=edge(t),B=edge(t+2*PI/N);
    v.push(A.x,A.y,A.z);ix.push(0,(i+1)%N+1,i+1);
    if(Math.abs(A.x)<1.3)continue;
    const len=A.distanceTo(B);
    const rot=new T.Quaternion().setFromAxisAngle(up,Math.atan2(A.z-B.z,B.x-A.x));
    const x=(A.x+B.x)/2,z=(A.z+B.z)/2;
    b.box(0x897e69,x,.085,z,len+.048,.262,.29,rot);
    b.add(rock,i%4?0xa39d89:0x85887b,x,.198+.057*sin(i*3),z,len*.763+.088,.137+.055*cos(3*i),.26+.075*cos(i),rot);
  }
  const surface=new T.BufferGeometry();surface.setAttribute('position',new T.Float32BufferAttribute(v,3));
  surface.setIndex(ix);surface.computeVertexNormals();
  // Colour falls off toward the rocky edge, with small broken highlights.
  const flow={value:0},frozen={value:0};
  const jade=new T.MeshPhongMaterial({color:0x47867f,specular:0x364c46,shininess:49});
  jade.onBeforeCompile=shader=>{
    shader.uniforms.southTime=flow;shader.uniforms.southIce=frozen;
    shader.vertexShader='varying vec2 bankXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nbankXZ=position.xz;');
    shader.fragmentShader='varying vec2 bankXZ;uniform float southTime,southIce;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 q=bankXZ+vec2(8.8,-25.91);
      float t=southTime*(1.-southIce);
      vec2 e=q/vec2(13.21,3.84);
      float ripple=sin(q.x*5.+t*.7)+sin(q.y*7.2-t*.6);
      float a=sin(13.*q.y+t*1.4+1.65*ripple)+sin(8.*q.x+23.*q.y-t+ripple);
      float b=sin(5.*q.x+sin(11.*q.y-t)+sin(4.*q.y+t));
      float shade=.87-.37*dot(e,e)+.051*a+.042*b;
      shade*=.68+.32*smoothstep(1.18,1.72,abs(bankXZ.x)+.07*a);
      shade*=.62+.38*smoothstep(.9,2.6,length((q-vec2(-2.,.52))*vec2(.74,1.))+.076*b);
      diffuseColor.rgb*=mix(shade,.79+.024*a,southIce);
      diffuseColor.rgb+=vec3(.14,.18,.19)*smoothstep(1.81,2.,a)*(1.-southIce);
    `);
  };
  const water=new T.Mesh(surface,jade);
  water.name='天然图画 · 南汀';root.add(water);
  // A small stone islet, keeping the central bridge sightline clear.
  const island=new T.Group();island.position.set(-10.8,.376,26.43);
  island.scale.set(1.06,1.22,1.04);root.add(island);
  const pine=buildTianPine(T,island);
  b.add(rock,0x747761,-10.8,.244,26.43,2.34,.34,1.08);
  for(let i=0;i<15;i++){
    const a=i*2*PI/15;
    b.add(rock,i%3?0x858875:0x747867,-10.8+2.02*cos(a),.31+.059*sin(7*a),26.43+.807*sin(a),.53,.235,.395);
  }
  for(const [x,z,k] of [[-20.5,23.86,.92],[-5.61,28.77,.68],[3.18,25.56,.81],[-14.64,22.98,.54]]){
    for(const [a,y,c,w,h,d] of [[0,.38,0,.64,.42,.42],[-.29,.69,0,.23,.613,.317],
      [.207,.71,.048,.204,.52,.243],[.063,1.105,-.08,.512,.191,.241],[-.076,1.38,0,.24,.389,.237]]){
      b.add(rock,y>1?0x898b82:0x6d7973,x+a*k,y*k+.13,z+c*k,w*k,h*k,d*k);
    }
  }
  for(let i=0;i<146;i++){
    const a=i*2.398,r=(.692+.164*cos(i*1.47)+.077*sin(i*3.21))*tianRim(a);
    const x=p.x+p.w*r*cos(a),z=p.z+p.d*r*sin(a);
    if(Math.abs(x)<1.86)continue;
    const h=.199+.031*cos(i);
    leaves.add(tube,i%3?0x68844a:0x97ae62,x,h,z,.154+.055*sin(i),.011,.146+.034*cos(i));
    if(i%6)continue;
    for(let j=0;j<7;j++){
      const c=j*PI*2/7;
      blooms.add(ball,j%2?0xf3aeae:0xffe0c9,x+.074*cos(c),h+.063,z+.074*sin(c),.058,.082,.055);
    }
    blooms.add(ball,0xe9aa42,x,h+.109,z,.055,.056,.055);
  }
  b.finish(root).castShadow=true;
  const lilies=leaves.finish(root),lotus=blooms.finish(root),ripples=[];
  const rings=new T.MeshBasicMaterial({color:0xd4eee5,transparent:true,opacity:.46,depthWrite:false});
  for(const [x,z] of [[-7,26],[-18,25],[-11,24],[2.41,26.5]]){
    const mesh=new T.Mesh(new T.RingGeometry(.964,1,42),rings);mesh.rotation.x=-PI/2;
    mesh.position.set(x,.181,z);root.add(mesh);ripples.push(mesh);
  }
  let last=-1;
  return (time,season,night)=>{
    pine(time,season,night);flow.value=time;
    if(last!==season){
      frozen.value=season===3?1:0;
      water.material.color.setHex([0x498783,0x397e76,0x658780,0xb4d3d9][season]);
      lilies.visible=season!==3;lotus.visible=season===1;last=season;
    }
    for(let i=0;i<ripples.length;i++){
      const mesh=ripples[i];mesh.visible=season!==3;
      mesh.scale.setScalar(.17+.73*((time*.26+i*.32)%1));
    }
  };
}
