// 图咏「慈云普护」左下的三折坡桥。依图取形，跨度、坡度按游戏现有两岸拟定。
function buildCiyunBridge(T,root){
  const {sin,cos,PI,abs,min,hypot,atan2}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
  const Y=V(0,1,0),Z=V(0,0,1),turn=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const box=new T.BoxGeometry(),log=new T.CylinderGeometry(1,1,1,8);
  const twig=new T.CylinderGeometry(.72,1,1,5,1,true),rock=new T.IcosahedronGeometry(1,0);
  const blade=new T.SphereGeometry(1,4,2),tuft=new T.SphereGeometry(1,5,3),tip=new T.CylinderGeometry(.32,1,1,6);
  const q0=new T.Quaternion(),p=V(),n=V(),color=new T.Color();
  let seed=1744;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function batch(){
    const pos=[],norm=[],rgb=[],idx=[];
    function put(g,c,x,y,z,w,h,d,q=q0){
      const start=pos.length/3,{position,normal}=g.attributes;
      color.setHex(c);
      for(let i=0;i<position.count;i++){
        p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
        n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
        pos.push(x+p.x,y+p.y,z+p.z);norm.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b);
        if(!g.index)idx.push(start+i);
      }
      if(g.index)for(const i of g.index.array)idx.push(start+i);
    }
    function branch(a,b,r,c){
      const v=b.clone().sub(a),m=a.clone().lerp(b,.5);
      put(twig,c,m.x,m.y,m.z,r,v.length(),r,new T.Quaternion().setFromUnitVectors(Y,v.normalize()));
    }
    function finish(name){
      const g=new T.BufferGeometry();
      for(const [key,arr] of [['position',pos],['normal',norm],['color',rgb]])g.setAttribute(key,new T.Float32BufferAttribute(arr,3));
      g.setIndex(idx);g.computeBoundingSphere();
      const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess:7,specular:0x25201a}));
      m.name=name;m.receiveShadow=true;root.add(m);return m;
    }
    return {put,branch,finish};
  }

  const wood=batch(),bank=batch(),leaf=batch(),buds=batch(),obstacles=[];
  const west=-30.4,east=-15.2,axis=12.1,foot=.164,rise=1.52,ramp=5;
  const pine=0xa0774c,dark=0x604633,ochre=0xbd925b,blue=0x405451;
  const verdigris=0x687f78,brass=0xc69b53,stone=0xb3b2a4,ash=0x798077;
  const deck=x=>foot+rise*min(1,(x-west)/ramp,(east-x)/ramp);
  const block=(...args)=>wood.put(box,...args);

  // 两段斜坡接一段平桥，桥板与碰撞共用同一条纵剖面。
  for(const [left,right] of [[west,west+ramp],[west+ramp,east-ramp],[east-ramp,east]]){
    const dx=right-left,dy=deck(right)-deck(left),q=turn(Z,atan2(dy,dx)),ratio=hypot(dx,dy)/dx;
    function member(c,x,z,w,h,d,offset){
      block(c,x,deck(x)+offset,z,w*ratio,h,d,q);
    }
    const mid=(left+right)/2;
    member(dark,mid,axis,dx,.095,2.74,-.123);
    for(let j=0;j<20;j++){
      const x=left+dx*(j+.5)/20;
      member([0xb89366,0xc6a174,0xbf9968,0xc19c70][j%4],x,axis,dx/20-.008,.094,2.786,-.047*ratio);
    }
    for(const s of [-1,1]){
      const z=axis+1.273*s;
      member(pine,mid,z,dx+.03,.204,.236,-.238);
      member(ochre,mid,z+s*.118,dx,.044,.025,-.212);
      member(dark,mid,z,dx,.081,.133,.039);
      member(blue,mid,z,dx,.092,.106,.844);
      member(verdigris,mid,z,dx,.05,.081,.525);
      member(blue,mid,z,dx,.069,.095,.209);
      for(let j=0;j<4;j++){
        const x=left+j*dx/4,y=deck(x);
        if(j>0)block(verdigris,x,y+.457,z,.078,.837,.078);
        for(let k=1;k<4;k++){
          const u=x+dx*k/16;
          block(k===2?blue:verdigris,u,deck(u)+.525,z,.042,.611,.045);
        }
      }
    }
  }
  for(const x of [west,west+ramp,east-ramp,east]){
    const y=deck(x),land=x===west||x===east;
    block(dark,x,y-.357,axis,.238,.16,2.93);
    for(const s of [-1,1]){
      const z=axis+1.273*s;
      block(blue,x,y+.443,z,.136,1.078,.136);
      block(verdigris,x,y+.965,z,.18,.074,.18);
      wood.put(tip,brass,x,y+1.05,z,.092,.102,.092,turn(Y,PI/6));
      if(land)continue;
      const u=axis+1.084*s;
      wood.put(log,pine,x,(y-.407-2.1)/2,u,.117,y-.407+2.1,.117);
      for(const h of [.084,y-.531])wood.put(log,dark,x,h,u,.128,.086,.128);
      wood.branch(V(x,y-1.037,u),V(x-.61,y-.317,u),.069,dark);
      wood.branch(V(x,y-1.037,u),V(x+.61,y-.317,u),.069,dark);
    }
  }
  // 两端压岸石深入坡脚，东侧石径向半月廊北头略折。
  for(const [x,s] of [[west,-1],[east,1]]){
    block(ash,x,.058-.501,axis,.728,1.002,3.035);
    block(stone,x+s*.299,foot-.112,axis,.598,.224,2.934);
    block(0xc8c6b7,x+s*.941,.005,axis,.69,.142,2.314);
  }
  function trail(x){return axis-.65*min(1,(x+13.92)/1.51)}
  block(ash,-12.96,.021,11.775,1.92,.058,1.318);
  for(let j=0;j<7;j++){
    const x=-13.92+(j+.5)*1.92/7;
    block(j%2?0xbcbdb0:0xc6c7b6,x,.021,trail(x),1.92/7-.004,.11,1.92);
  }
  block(0xc2c1b3,-31.889,.002,axis,.44,.104,1.95);
  wood.finish('慈云西渡 · 三折坡木桥');

  // 岸边瘦石。中间留出整幅登桥路，西端可转向北沿小洲行走。
  for(const [x,z,k] of [[-29.93,10.14,.9],[-30.41,14.016,.83],[-31.98,14.28,.76],
    [-16.29,10.01,.82],[-15.51,14.17,1.03],[-14.64,16.65,.72],[-17.23,8.94,.68]]){
    obstacles.push([x,z,.625*k]);
    for(let j=0;j<4;j++){
      const a=j*2.4+x,r=j*.184*k,h=k*(1-j*.202);
      bank.put(rock,[0x737f76,0x99a092,0x65716f,0x999c87][j],x+r*sin(a),.196*h,z+r*cos(a),
        h*.478,h*.845,h*.387,turn(Y,a).multiply(turn(Z,.281)));
    }
    for(let j=0;j<14;j++){
      const a=j*2.4,r=(.393+rand()*.36)*k;
      bank.put(twig,j%2?0x738142:0x91a052,x+r*sin(a),.125*k,z+r*cos(a),
        .027,.263+rand()*.42,.027,turn(Y,a).multiply(turn(Z,.216+rand()*.592)));
    }
  }

  // 柳枝由同一主干向水上挑出，末梢分束低垂。冬日露出曲折枝骨。
  function willow(x,z,s,k){
    const base=V(x,-.17,z),knee=V(x+s*.28*k,1.11*k,z-s*.055),fork=V(x+s*.19*k,1.967*k,z-s*.2);
    obstacles.push([x,z,.41*k]);
    bank.branch(base,knee,.216*k,0x594331);bank.branch(knee,fork,.158*k,0x645038);
    for(let j=0;j<7;j++){
      const a=j*2.4,zoff=sin(a)*1.15-.52;
      const end=V(x+s*k*(.984+cos(a)*1.46),k*(3.18+.279*j),z+s*k*zoff);
      const joint=fork.clone().lerp(end,.541);joint.y-=.242;joint.x+=.208*sin(a);
      bank.branch(fork,joint,.092*k,0x645038);bank.branch(joint,end,.057*k,0x735d41);
      leaf.put(tuft,j%2?0xa8b574:0x9cb077,end.x,end.y,end.z,.778*k,.418*k,.719*k,turn(Y,a));
      for(let m=0;m<6;m++){
        const b=m*PI/3+.21*j,len=(.689+rand()*1.51)*k;
        const head=V(end.x+.549*k*cos(b),end.y+.229*k*rand(),end.z+.492*k*sin(b));
        bank.branch(end,head,.019*k,0x75624c);
        let top=head;
        for(let i=0;i<3;i++){
          const t=(i+1)/3,d=.197*k*sin(t*PI*.83);
          const next=V(head.x+d*cos(b)+t*.113,head.y-len*t,head.z+d*sin(b));
          const c=[0x9fb965,0xc1c17b,0x879857][(m+i)%3];
          leaf.branch(top,next,(.039-.007*i)*k,c);
          for(const sign of [-1,1]){
            const b2=b+sign*1.362;
            leaf.put(blade,c,top.x+.078*k*cos(b2),top.y-len*.187,top.z+.078*k*sin(b2),
              .049*k,.188*k,.041*k,turn(Y,b2).multiply(turn(Z,.486)));
          }
          top=next;
        }
      }
    }
  }
  willow(-30.524,9.161,1,1.053);willow(-14.389,15.278,-1,.959);
  // 东堍疏梅不遮桥面。
  const plum=V(-16.524,-.119,8.72),fork=V(-16.112,1.184,8.429);
  obstacles.push([plum.x,plum.z,.35]);
  bank.branch(plum,fork,.123,0x563a29);
  for(let j=0;j<7;j++){
    const a=j*2.4,v=V(fork.x+1.071*cos(a),1.483+j*.212,fork.z+.917*sin(a));
    bank.branch(fork,v,.055,0x67432f);
    for(let m=0;m<4;m++){
      const b=a+m*1.61,f=V(v.x+.412*cos(b),v.y+.524*rand(),v.z+.412*sin(b));
      bank.branch(v,f,.029,0x6e5343);
      for(let i=0;i<4;i++){
        const t=b+i*1.57;
        buds.put(tuft,i%2?0xffebdb:0xf8c9cd,f.x+.13*cos(t),f.y+.098*rand(),f.z+.13*sin(t),.161,.138,.146);
      }
    }
  }
  bank.finish('溪石 · 双柳与梅枝');
  const fronds=leaf.finish('西渡 · 低垂的柳梢'),flowers=buds.finish('东堍 · 梅影');
  for(const g of [box,log,twig,rock,tuft,tip,blade])g.dispose();

  function height(x,z){
    if(x< -33||x> -12||z<6.4||z>17.4)return null;
    const dz=abs(z-axis);
    if(x>=west&&x<=east&&dz<1.506)return dz>1.068?4:deck(x);
    if(x>=west-1.29&&x<west&&dz<1.14)return x>=west-.6?foot:.076;
    if(x>=west-1.71&&x<west-1.29&&dz<.973)return .054;
    if(x>east&&x< -13.92&&dz<1.14)return x<=east+.6?foot:.076;
    if(x>=-13.92&&abs(z-trail(x))<=.96)return .076;
    for(const [u,v,r] of obstacles)if((x-u)**2+(z-v)**2<r*r)return 4;
    return null;
  }
  let last=-1;
  function update(time,season,night){
    if(season!==last){
      last=season;
      fronds.visible=flowers.visible=season!==3;
      fronds.material.color.setHex([0xeeffbf,0xace798,0xffcd75,0xffffff][season]);
      flowers.material.color.setHex([0xffefeb,0x729858,0xce7642,0xffffff][season]);
    }
    if(fronds.visible){
      fronds.position.x=.023*sin(time*.84)+.011*sin(time*1.74);
      fronds.position.z=.016*sin(time*.94);
    }
  }
  update(0,0,0);
  return {height,update};
}
