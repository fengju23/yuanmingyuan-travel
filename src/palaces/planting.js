// Geometry is grown once. The palette alone changes when the season changes.
function plantListeningGarden(T,root){
  const {sin,cos,PI}=Math,tau=PI*2,V=(x,y,z)=>new T.Vector3(x,y,z);
  let seed=314069;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const mix=(a,b)=>a+(b-a)*rnd(),radial=(a,d,h)=>V(cos(a)*d,h,sin(a)*d);
  const pos=[],indices=[],types=[],tones=[];
  function vertex(p,kind,k){
    pos.push(p.x,p.y,p.z);types.push(kind);tones.push(k);return types.length-1;
  }
  function stalk(a,b,r,R,c,N=5){
    const dir=b.clone().sub(a).normalize(),u=V(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u);
    const start=types.length;
    for(let j=0;j<N;j++){
      const t=j*tau/N,n=u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t)),k=.74+.27*rnd();
      vertex(a.clone().addScaledVector(n,r),c,k);vertex(b.clone().addScaledVector(n,R),c,k*1.15);
      const l=start+2*j,m=start+2*((j+1)%N);
      indices.push(l,m,l+1,m,m+1,l+1);
    }
  }
  function leaf(p,a,d,h,w,c,k=1){
    const end=p.clone().add(radial(a,d,h)),mid=p.clone().lerp(end,.6);
    mid.y+=d*.23;
    const e=radial(a+PI/2,w,w*mix(-.8,.8));
    const i=vertex(p,c,k*.59);
    vertex(mid.clone().add(e),c,k);vertex(end,c,k*1.19);vertex(mid.sub(e),c,k*.88);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function blossom(p,r,color){
    const phi=tau*rnd();
    for(let i=0;i<5;i++)leaf(p,phi+i*tau/5,r,mix(-.18,.72)*r,r*.41,color,mix(.86,1.16));
    leaf(p,phi,.44*r,.63*r,r*.29,10);
  }
  function cloud(p,k){
    for(let i=0;i<26;i++){
      const a=rnd()*tau,m=p.clone().add(radial(a,mix(.02,.36)*k,mix(-.156,.178)*k));
      leaf(m,a,mix(.147,.32)*k,mix(-.12,.13)*k,.092*k,rnd()<.4?2:3);
      if(i%7===0)blossom(m,.084*k,4);
    }
  }
  function peach(x,z,k){
    let p=V(x,-.11,z);
    const s=-Math.sign(x);
    for(let i=0;i<6;i++){
      const q=p.clone().add(V(k*(i%2?.368:-.13)*s,mix(.52,.78)*k,mix(-.24,.19)*k));
      stalk(p,q,k*(.18-i*.023),k*(.157-i*.023),0,9);
      if(i>=2)for(let j=0;j<3;j++){
        const a=i*2.294+j*2.1,b=q.clone().add(radial(a,k*mix(.47,.83),k*mix(.19,.61)));
        stalk(q,b,.081*k,.045*k,0);
        const c=b.clone().add(radial(a+mix(-.42,.42),k*mix(.52,.81),k*mix(-.16,.47)));
        stalk(b,c,.048*k,.024*k,0);
        for(let l=-1;l<=1;l++){
          const d=c.clone().add(radial(a+l*.971,k*mix(.25,.72),k*mix(.18,.73)));
          stalk(c,d,.023*k,.007*k,0,4);
          cloud(d,k*mix(.85,1.38));
          for(let m=0;m<3;m++){
            const start=c.clone().lerp(d,mix(.12,.835)),angle=a+l+m*2.3;
            const tip=start.clone().add(radial(angle,.253*k,.223*k));
            stalk(start,tip,.011*k,.003*k,0,3);
            leaf(tip,angle,.161*k,.029*k,.045*k,3);
            blossom(tip,.075*k,4);
          }
        }
      }
      p=q;
    }
  }
  // A pierced limestone silhouette built from irregular, joined stone ribs.
  function limestone(x,z,k){
    const grid=new T.IcosahedronGeometry(1,1).attributes.position;
    function crag(dx,y,dz,w,h,d){
      const start=types.length;
      for(let i=0;i<grid.count;i++){
        const a=grid.getX(i),b=grid.getY(i),c=grid.getZ(i);
        const f=1+.145*sin(7*a+4*b)*cos(6*c+3*b)+.094*cos(12*c-3*b);
        const point=V(x+k*(dx+w*(a*f+.223*b)),k*(y+h*b*f),z+k*(dz+d*c*f));
        vertex(point,b>.48?7:6,(.71+.19*b+.18*f)*(.92+.13*cos(4*a+2*b)));
        if(i%3===2)indices.push(start+i-2,start+i-1,start+i);
      }
    }
    crag(0,.18,0,.743,.448,.48);
    crag(-.339,.781,-.03,.247,.778,.322);crag(.291,.683,0,.207,.691,.26);
    crag(.121,1.281,0,.548,.254,.317);
    crag(-.18,1.483,0,.266,.462,.287);crag(.47,.272,.164,.31,.414,.29);
  }
  function bamboo(x,z,scale){
    for(let i=0;i<9;i++){
      const p=V(x+mix(-.453,.451),-.075,z+mix(-.349,.34));
      const h=mix(2.39,4.979)*scale,lean=mix(-.575,.542),r=mix(.023,.05);
      const node=t=>p.clone().add(V(lean*t*t,h*t,.176*sin(1.05*i)*t));
      stalk(p,node(.5),r,r*.76,8,6);stalk(node(.5),node(1),r*.76,.011,8);
      for(let j=1;j<=9;j++){
        const b=node(j/9);
        stalk(b,b.clone().add(V(0,.023,0)),r*1.025,r*1.025,9);
        if(j<4)continue;
        const a=i+j*2.03,c=b.clone().add(radial(a,mix(.21,.55),mix(.11,.38)));
        stalk(b,c,.014,.003,8,3);
        for(let n=0;n<8;n++)leaf(c.clone().lerp(b,n*.079),a+mix(-1.18,1.18),mix(.16,.419),mix(-.237,.124),mix(.023,.046),n%3?1:9);
      }
    }
  }
  function flowers(x,z,r,k){
    for(let i=0;i<30;i++){
      const p=V(x,.015,z).add(radial(tau*rnd(),r*Math.sqrt(rnd()),0));
      for(let j=0;j<7;j++)leaf(p,tau*rnd(),mix(.069,.289),mix(.108,.311)*k,.036,1);
      if(i%2===0){
        const b=p.clone().add(radial(tau*rnd(),.123,mix(.251,.475)*k));
        stalk(p,b,.009,.006,1,3);blossom(b,mix(.052,.103),i%4===0?4:5);
      }
    }
  }
  for(const [x,z,k] of [[-6.2,21,1.13],[5.4,19.9,.881],[-7.8,12.5,.941],[7.7,-5.6,1.19]]){
    peach(x,z,k);flowers(x,z,.961,1.03);limestone(x+Math.sign(x)*.641,z+.364,k*.78);
  }
  for(const s of [-1,1]){
    for(const [a,z,k] of [[7.9,-17.8,.975],[11,-23.3,.813],[14,8,.94],[14,-9,1.075]]){
      bamboo(a*s,z,k);limestone((a-.534)*s,z+.411,k*.74);flowers(a*s,z,.772,.938);
    }
    flowers(s*5.8,10.4,.748,.76);
  }
  const palettes=[
    [0x593627,0x60983f,0xf2a8b9,0xffd8d8,0xffe6ed,0xfba3be,0x858f86,0xb2bc93,0x759849,0x9dbb55,0xffc55b],
    [0x503322,0x3c7639,0x49894a,0x80ad4c,0x9eb75e,0xfff5ca,0x707e77,0x9aa879,0x557f38,0x84a643,0xe5b84f],
    [0x543022,0x957738,0xc63521,0xf88329,0xfdb039,0xffda65,0x917d67,0xb9a681,0x788944,0xb0a349,0xffcc71],
    [0x513d33,0x648081,0xa4b8c4,0xeff6ff,0xfffbf4,0xbf3143,0x80919e,0xf0f6fa,0x607c62,0xbed3d5,0xffecd0]
  ].map(row=>row.map(c=>new T.Color(c)));
  const geo=new T.BufferGeometry(),rgb=new T.BufferAttribute(new Float32Array(pos.length),3);
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',rgb);
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.receiveShadow=true;mesh.name='花径 · 桃影与竹石';root.add(mesh);
  let current=-1;
  function season(index){
    if(index===current||!palettes[index])return;
    current=index;const palette=palettes[index];
    for(let i=0;i<types.length;i++){
      const c=palette[types[i]],k=tones[i];rgb.setXYZ(i,k*c.r,k*c.g,k*c.b);
    }
    rgb.needsUpdate=true;
  }
  season(0);return {season};
}
