// Figure 07 shows water below the east pavilion. The shallow court,
// crossing stones and the fish are interpretive details in the playable version.
function buildCiyunPool(T,root){
  const {PI,cos,sin,abs,hypot,max}=Math,X=14,Z=8.4,rx=5.23,rz=4.59;
  const pond=new T.Group();pond.name='慈云东院 · 镜池';root.add(pond);
  let state=2447;
  function rnd(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const distance=(x,z)=>hypot((x-X)/rx,(z-Z)/rz);
  const offset=z=>.49*sin((z-Z)*PI/4.64);
  const box=new T.BoxGeometry(),grain=new T.SphereGeometry(1,7,5);
  const flat=new T.CylinderGeometry(1,.93,1,8),stone=new T.IcosahedronGeometry(1,0);
  const flag=[0xc2bdab,0xacafa2,0xc9c6b7,0xb8b6a5],V=(...a)=>new T.Vector3(...a);
  const p=V(),n=V(),rgb=new T.Color();
  const pos=[],norm=[],tint=[],faces=[];
  function put(shape,c,x,y,z,w,h,d,a=0,lean=0){
    const at=pos.length/3,q=new T.Quaternion().setFromEuler(new T.Euler(0,a,lean,'YXZ'));
    rgb.setHex(c);
    const {position,normal}=shape.attributes;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
      n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
      pos.push(x+p.x,y+p.y,z+p.z);norm.push(n.x,n.y,n.z);tint.push(rgb.r,rgb.g,rgb.b);
      if(!shape.index)faces.push(at+i);
    }
    if(shape.index)for(const i of shape.index.array)faces.push(at+i);
  }
  function finish(name){
    const g=new T.BufferGeometry();
    for(const [key,values] of [['position',pos],['normal',norm],['color',tint]])
      g.setAttribute(key,new T.Float32BufferAttribute(values,3));
    g.setIndex(faces.slice());pos.length=norm.length=tint.length=faces.length=0;
    g.computeBoundingSphere();
    const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
    mesh.name=name;mesh.receiveShadow=true;pond.add(mesh);return mesh;
  }
  function path(x,a,b,width){
    const count=Math.ceil((b-a)/.69),length=(b-a)/count;
    for(let i=0;i<count;i++)for(const side of [-1,1]){
      put(box,flag[(i+(side+1))%4],x+side*width*.25,.009,a+length*(i+.5),width*.5-.014,.132,length-.012);
    }
  }
  path(X,.45,3.46,2.29);path(X,13.36,22.26,2.06);
  // Join the vine wall's gate to the existing shoreside path behind the trees.
  for(let i=0;i<15;i++){
    const x=1.47+(i+.5)*.78;
    put(box,flag[i%4],x,.001,26,.762,.139,1.59);
  }
  for(let i=0;i<4;i++)put(box,flag[(i+1)%4],14,.002,25.4+.4*i,1.66,.146,.387);
  // The western spur is tangent to the north end of the curved corridor.
  for(let i=0;i<13;i++){
    const x=-12+(i+.5)*.72;
    put(box,flag[i%4],x,.004,11.45,.704,.144,1.857);
  }
  // An ellipse made of curved masonry segments rather than overlapping cubes.
  const ring=new T.BoxGeometry(1,1,1,3,1,1),segments=48;
  function sector(i,r,w,y,h,c){
    const {position}=ring.attributes;
    for(let j=0;j<position.count;j++){
      const a=(i+.5-.978*boxPoint[j].x)*2*PI/segments;
      const rad=r+w*boxPoint[j].z;
      position.setXYZ(j,X+rx*rad*cos(a),y+h*boxPoint[j].y,Z+rz*rad*sin(a));
    }
    ring.computeVertexNormals();
    put(ring,c,0,0,0,1,1,1);
  }
  const boxPoint=Array.from({length:ring.attributes.position.count},(_,i)=>V().fromBufferAttribute(ring.attributes.position,i));
  for(let i=0;i<segments;i++){
    sector(i,1.03,.065,.068,.297,0x767c70);
    sector(i,1.027,.084,.223,.102,flag[i%4]);
    sector(i,.992,.012,.186,.052,0x92968a);
  }
  for(let i=0;i<13;i++){
    const z=Z+(i-6)*.71,x=X+offset(z);
    put(flat,0x63716d,x,.104,z,.909,.248,.44,0);
    put(flat,flag[(i+2)%4],x,.235,z,1.003,.109,.431,0);
    put(flat,0xe4d7b3,x,.29,z,.091,.004,.091,PI/8);
  }
  // Pebbles and reed clumps leave the two main views across the pond open.
  for(let i=0;i<270;i++){
    const a=2*PI*rnd(),r=Math.sqrt(rnd()),s=.05+.13*rnd();
    put(stone,[0x37585a,0x487974,0x62857b,0x8d9b7c][i%4],X+rx*r*cos(a),.04,Z+rz*r*sin(a),s,.042,s*.73,a);
  }
  for(const a of [.6,1.05,2.45,3.42,4,5.23,5.74]){
    const x=X+rx*1.088*cos(a),z=Z+rz*1.09*sin(a);
    if(x<9.8)continue;
    for(let i=0;i<4;i++){
      const s=.27+.38*rnd();
      put(stone,flag[i%4],x+.72*(rnd()-.5),.159,z+.67*(rnd()-.5),s,s*.73,s*.65,i*.73);
    }
    for(let i=0;i<36;i++){
      const b=i*2.4,R=.41+.42*rnd();
      put(stone,i%2?0x637c44:0x77984e,x+R*sin(b),.247,z+R*cos(b),.05,.21+rnd()*.4,.041,b,.57*rnd());
    }
  }
  finish('池沿 · 青石汀步与水草');
  // The pond sits just above the original lawn. One shared wave surface
  // catches narrow moving highlights without rendering a second camera.
  const base=new T.Mesh(new T.CircleGeometry(1,72),new T.MeshLambertMaterial({color:0x335d59}));
  base.rotation.x=-PI/2;base.scale.set(rx+.03,rz+.03,1);base.position.set(X,.034,Z);
  pond.add(base);
  const uniforms={tick:{value:0},sun:{value:1},ice:{value:0},walker:{value:new T.Vector2()}};
  const water=new T.Mesh(base.geometry,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 q;
      void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;uniform float tick,sun,ice;uniform vec2 walker;
      void main(){
        vec2 p=vec2(5.23,-4.59)*q;
        float d=distance(p,walker),r=length(q);
        float t=tick*(1.-ice);
        float a=sin(11.*p.y+2.*sin(p.x*3.+t)+t*1.8)+sin(16.*p.y-3.*p.x+t*.9)+cos(p.x*7.+p.y*2.-t);
        float glint=smoothstep(2.26,3.,a);
        float ripples=smoothstep(.88,1.,sin(d*17.-t*4.))*max(0.,1.-.51*d);
        vec3 col=mix(vec3(.22,.54,.49),vec3(.66,.83,.79),.38+.24*q.y+.12*a);
        col+=vec3(.38,.36,.22)*(glint+.52*ripples);
        col=mix(col,vec3(.78,.87,.90)+a*.031,ice);
        gl_FragColor=vec4(col*sun,.52+.18*r+.27*ice);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  water.position.set(X,.162,Z);water.rotation.copy(base.rotation);water.scale.copy(base.scale);pond.add(water);
  // All six fish share the same two small meshes, turning away from the
  // nearest footstep. Winter ice hides the school without losing its phase.
  put(grain,0xffe9b7,.01,0,0,.235,.055,.096);
  put(grain,0xe24f15,.097,.023,0,.114,.046,.084);
  put(grain,0xf05619,-.098,.018,.02,.057,.042,.051);
  for(const s of [-1,1]){
    put(grain,0x352018,.175,.022,s*.055,.017,.018,.017);
    put(grain,0xe9a553,.031,0,s*.107,.087,.013,.028,s*.45);
  }
  const fish=finish('游鱼'),body=new T.InstancedMesh(fish.geometry,fish.material,6);
  for(const s of [-1,1])put(grain,0xf59843,-.068,0,s*.034,.11,.016,.035,s*.54);
  const tail=finish('鱼尾'),fan=new T.InstancedMesh(tail.geometry,tail.material,6);
  pond.remove(fish,tail);pond.add(body,fan);body.frustumCulled=fan.frustumCulled=false;
  for(const g of [grain,ring,box,flat,stone])g.dispose();
  const pose=new T.Matrix4(),fin=new T.Matrix4(),turn=new T.Matrix4();
  const school=Array.from({length:6},()=>({away:0,x:0,z:0}));
  function update(t,season,night,x,z){
    const frozen=season===3;
    uniforms.tick.value=t;uniforms.ice.value=+frozen;uniforms.sun.value=1-night*.82;
    uniforms.walker.value.set(x-X,z-Z);
    body.visible=fan.visible=!frozen&&hypot(x-X,z-Z)<30;
    if(!body.visible)return;
    for(const [i,f] of school.entries()){
      const s=i%2?-1:1,a=t*(.51+.036*i)+2.4*i;
      const u=X+s*(2.56+.83*cos(a)),v=Z+2.42*sin(a);
      const near=max(0,1-hypot(u-x,v-z)/2.69);
      f.away+=.115*(near-f.away);
      const cx=u+s*f.away*.71,dz=f.z-v,dx=cx-f.x;
      if(hypot(dx,dz)>.0001)f.angle=Math.atan2(dz,dx);
      f.x=cx;f.z=v;pose.makeRotationY(f.angle||0).setPosition(cx,.094,v);
      body.setMatrixAt(i,pose);
      fin.makeTranslation(-.186,0,0).multiply(turn.makeRotationY(.51*sin(t*7+i)));
      fan.setMatrixAt(i,pose.multiply(fin));
    }
    body.instanceMatrix.needsUpdate=fan.instanceMatrix.needsUpdate=true;
  }
  function height(x,z){
    if(x< -2.62&&x>=-12&&abs(z-11.45)<.93)return .076;
    if(x>=1.47&&x<14.83&&abs(z-26)<.8)return .075;
    if(x<=7.7||x>20.3||z<.45||z>25.23)return null;
    const r=distance(x,z);
    if(r<.988)return abs(x-X-offset(z))<.975?.29:4;
    if(r<1.08)return .274;
    if(abs(x-X)<1.04&&z<22.26)return .075;
    return null;
  }
  return {update,height};
}
