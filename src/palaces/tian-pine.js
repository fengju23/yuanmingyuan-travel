// A low, windswept pine seen from the round window of Ting-song Xuan.
// All measures are in the window's local axes. Two draws, one for the
// stationary roots, limbs and rocks, the other for the moving sprays.
function buildTianPine(T,group){
  const {sin,cos,PI}=Math,tau=PI*2;
  const vec=(x,y,z)=>new T.Vector3(x,y,z),rad=(a,r,h)=>vec(cos(a)*r,h,sin(a)*r);
  let seed=1771;
  function random(a=0,b=1){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return a+(b-a)*seed/4294967296;
  }
  // Heartwood, bark, deep shade, needles, new tips, upward faces, stone,
  // moss, ferns, flowers, stamens. The uppermost surfaces hold winter snow.
  const inks=[
    [0x412d23,0x81543b,0x15392e,0x36644a,0x88ac60,0x60925c,0x757c72,0x9dba6e,0x75a441,0xef9b98,0xffda70],
    [0x402f27,0x896246,0x103b32,0x23624c,0x639a66,0x43875a,0x6f807f,0x92a65a,0x419451,0xfff2cf,0xffba36],
    [0x543527,0x986a45,0x1d3b34,0x426840,0xbaa64c,0x738941,0x8c8378,0xbd9a52,0xb5762c,0xe76636,0xffcc52],
    [0x3a302f,0x896a56,0x1e393a,0x476962,0xa9c9c1,0xf2faff,0x819198,0xeaf6ff,0x7f8f72,0xc63236,0xf4d79b]
  ].map(row=>row.map(c=>new T.Color(c)));
  function batch(){
    const vertices=[],ids=[],tones=[],index=[];
    function v(p,id,k=1){
      vertices.push(p.x,p.y,p.z);ids.push(id);tones.push(k);return ids.length-1;
    }
    function triangle(a,b,c,id,k){
      index.push(v(a,id,k*.62),v(b,id,k),v(c,id,k*1.18));
    }
    function finish(name){
      const geo=new T.BufferGeometry();
      const rgb=new T.BufferAttribute(new Float32Array(ids.length*3),3);
      geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      geo.setAttribute('color',rgb);geo.setIndex(index);geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
      mesh.name=name;mesh.receiveShadow=true;group.add(mesh);
      const kinds=Uint8Array.from(ids),light=Float32Array.from(tones);
      function color(palette){
        for(let i=0;i<kinds.length;i++){
          const c=palette[kinds[i]],k=light[i];
          rgb.setXYZ(i,c.r*k,c.g*k,c.b*k);
        }
        rgb.needsUpdate=true;
      }
      return {mesh,color};
    }
    return {v,index,triangle,finish};
  }
  const wood=batch(),green=batch();
  // Parallel-transport the ring normals along each crooked stem. The fluting
  // twists slowly, keeping long furrows intact as they wrap around the bends.
  function limb(nodes,r,end,n=7,sub=2){
    const curve=new T.CatmullRomCurve3(nodes),steps=(nodes.length-1)*sub;
    const tangent=curve.getTangent(0);
    let u=vec(0,0,1).cross(tangent).normalize(),last;
    const flutes=Array.from({length:n},(_,j)=>(j%2?.94:1.08)*random(.93,1.09));
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=curve.getPoint(t),d=curve.getTangent(t);
      u.addScaledVector(d,-u.dot(d)).normalize();
      const w=d.clone().cross(u),ring=[];
      const radius=end+(r-end)*Math.pow(1-t,.9);
      for(let j=0;j<n;j++){
        const theta=j*tau/n+.75*t+.087*sin(11*t+j);
        const normal=u.clone().multiplyScalar(cos(theta)).addScaledVector(w,sin(theta));
        const point=p.clone().addScaledVector(normal,radius*flutes[j]*random(.93,1.05));
        ring.push(wood.v(point,(j%3&&random()>.15)?1:0,random(.7,1.25)+.27*normal.y));
      }
      if(i)for(let j=0;j<n;j++){
        const m=(j+1)%n;
        wood.index.push(last[j],last[m],ring[j],last[m],ring[m],ring[j]);
      }
      last=ring;
    }
  }
  const base=vec(-1.16,.13,.08);
  limb([vec(-1.23,-.14,.09),base,vec(-.99,.62,.14),vec(-1.1,1.06,.15),
    vec(-.54,1.64,.04),vec(-.71,2.08,-.05),vec(-.19,2.61,.11),
    vec(-.36,3.15,0),vec(.08,3.54,.08)],.221,.033,18,4);
  for(let j=0;j<8;j++){
    const a=j*tau/8;
    limb([base.clone().add(rad(a,.044,.285)),base.clone().add(rad(a,.27,.04)),
      base.clone().add(rad(a+.17,.49,-.031)),base.clone().add(rad(a,.696,-.175))],.099,.019,7);
  }
  // Each cloud is assembled from small, overlapping domes with an uneven
  // outline, short spring candles and long downturned tufts along the rim.
  function spray(p,r){
    const phase=random(0,tau),n=11,k=random(.72,1.14);
    const top=green.v(p.clone().add(vec(0,.415*r,0)),5,k*1.36);
    const bottom=green.v(p.clone().add(vec(0,-.25*r,0)),2,k*.76);
    const lip=[],shoulder=[];
    for(let j=0;j<n;j++){
      const a=j*tau/n+phase,rr=r*random(.73,1.09);
      const start=p.clone().add(rad(a,rr*.59,r*random(.16,.33)));
      const edge=p.clone().add(rad(a,rr,r*random(-.155,.08)));
      shoulder.push(green.v(start,5,k*random(.83,1.12)));
      lip.push(green.v(edge,3,k*random(.63,1.21)));
      for(let l=-3;l<=3;l++){
        const b=a+l*.2,up=l===0||l===2,stem=up?start:edge;
        const tip=stem.clone().add(rad(b,r*random(.22,.61),r*(up?random(.03,.34):random(-.56,-.06))));
        const width=rad(b+PI/2,.064*r,random(-.051,.071)*r);
        green.triangle(stem,stem.clone().add(width),tip,up?(j%3===0?4:5):(l<0?2:3),k);
      }
      // Needle tips against the sky. Offset the finer blades from the broad
      // fans beneath, so the silhouette breaks up even at arm's length.
      const root=edge.clone().lerp(start,.31);
      for(let l=0;l<6;l++){
        const b=a-.7+.26*l,fall=.33*cos(2.64*l+phase);
        const end=root.clone().add(rad(b,r*(.72+.117*sin(b*7)),r*(fall-.12)));
        const width=rad(b+PI/2,.022*r,.013*r);
        green.triangle(root,root.clone().add(width),end,fall>0?4:3,k*1.2);
      }
    }
    for(let j=0;j<n;j++){
      const m=(j+1)%n;
      green.index.push(top,shoulder[m],shoulder[j],shoulder[j],shoulder[m],lip[j],
        lip[j],shoulder[m],lip[m],bottom,lip[j],lip[m]);
    }
  }
  function cloud(x,y,z,w){
    const center=vec(x,y,z),twist=random(0,tau);
    for(let i=0;i<8;i++){
      const a=twist+i*2.4,f=Math.sqrt(i/7);
      const end=center.clone().add(vec(w*.64*f*cos(a),w*(.129-.195*f*f+random(-.06,.05)),w*.49*f*sin(a)));
      const crotch=center.clone().add(vec(0,-w*.24,0));
      limb([crotch,crotch.clone().lerp(end,.59).add(vec(0,-.06,0)),end],w*.024,.006,4,1);
      spray(end,w*random(.242,.39));
    }
  }
  function branch(points,w,r){
    const nodes=points.map(p=>vec(...p)),tip=nodes[nodes.length-1];
    cloud(tip.x,tip.y,tip.z,w);
    tip.y-=w*.2;
    limb(nodes,r,.016,r>.07?10:6,3);
  }
  // The long arm dips, then rises in two forks. Leave the spaces below it
  // open so the far garden reads between the branches and the stone peaks.
  branch([[-.58,1.71,.04],[.04,1.58,.08],[.58,1.65,0],[1.32,1.41,.13],[1.94,1.39,.11],[2.43,1.78,.1]],.673,.113);
  branch([[1.32,1.41,.13],[1.57,1.04,.31],[1.95,1.08,.44]],.46,.049);
  branch([[.58,1.65,0],[.98,1.85,-.16],[1.39,2.04,-.25]],.661,.056);
  branch([[.04,1.58,.08],[.1,1.95,.23],[.45,2.16,.36]],.579,.049);
  branch([[-1.1,1.06,.15],[-1.36,1.3,.26],[-1.8,1.34,.17],[-1.94,1.66,.22]],.602,.069);
  branch([[-.71,2.08,-.05],[-1.28,2.09,-.09],[-1.76,2.4,-.1]],.732,.087);
  branch([[-1.28,2.09,-.09],[-1.18,2.49,.23],[-.9,2.67,.43]],.46,.037);
  branch([[-.19,2.61,.11],[.37,2.42,-.14],[.87,2.53,-.18],[1.07,2.89,-.14]],.892,.071);
  branch([[-.36,3.15,0],[-.79,2.92,-.12],[-1.11,3.17,-.08]],.568,.057);
  cloud(.08,3.61,.08,.942);
  // Angular stones and weathered, green upper facets.
  const rock=new T.IcosahedronGeometry(1,1),pts=rock.attributes.position;
  function stone(x,y,z,w,h,d,lean){
    for(let i=0;i<pts.count;i++){
      const a=pts.getX(i),b=pts.getY(i),c=pts.getZ(i);
      const f=1+.12*sin(a*12+b*7)*cos(c*11-a*2);
      const p=vec(x+w*(a*f+b*lean),y+h*b*f,z+d*c*f);
      const j=wood.v(p,b>.49?7:6,random(.78,1.07)*(.87+.31*b));
      if(i%3===2)wood.index.push(j-2,j-1,j);
    }
  }
  stone(.22,.44,-.12,.237,.68,.32,.39);
  stone(.58,.26,.09,.218,.405,.274,.32);
  stone(-.084,.153,.116,.334,.347,.251,.23);
  stone(-.23,.06,.435,.303,.171,.245,-.29);
  stone(-1.56,.175,.141,.288,.385,.308,.26);
  stone(-1.19,.069,.42,.173,.185,.186,-.41);
  stone(.609,.074,.535,.199,.141,.241,.21);
  rock.dispose();
  function herbs(x,z){
    const p=vec(x,-.032,z);
    for(let i=0;i<8;i++){
      const a=tau*i/8,r=random(.119,.247),h=random(.14,.323);
      const along=t=>p.clone().add(rad(a,t*t*r,(1.62*t-.81*t*t)*h));
      const normal=rad(a+PI/2,.009,0);
      for(let j=1;j<=6;j++){
        const q=along(j/6),start=along((j-1)/6);
        wood.triangle(start,start.clone().add(normal),q,8,.93);
        wood.triangle(q,q.clone().add(normal),start.clone().add(normal),8,1);
        if(j>1)for(const s of [-1,1]){
          const tip=q.clone().add(rad(a+s*.99,r*(.52-.051*j),.034));
          wood.triangle(start,q,tip,j===6?7:8,random(.79,1.16));
        }
      }
    }
    const bud=p.clone().add(rad(random(0,tau),.106,random(.238,.45)));
    limb([p,p.clone().lerp(bud,.61).add(vec(.025,0,0)),bud],.005,.003,3,1);
    for(let j=0;j<5;j++){
      const a=j*tau/5;
      const petal=(angle,len)=>bud.clone().add(vec(cos(angle)*len,sin(angle)*len,.017));
      const l=petal(a-.42,.037),r=petal(a+.42,.037);
      wood.triangle(bud,l,r,9,1.1);wood.triangle(l,petal(a,.05),r,9,1.32);
      wood.triangle(bud,petal(a-.75,.015),petal(a+.75,.015),10,1.24);
    }
  }
  for(const [x,z] of [[-.78,.45],[-.58,.336],[.129,.571],[.352,.439],[.756,.143],
    [-1.71,.551],[-1.4,.637],[-.875,.63],[-.42,-.24],[.62,-.26]])herbs(x,z);
  const trunk=wood.finish('听松轩 · 苍干石根'),crown=green.finish('听松轩 · 松针叠翠');
  let current=-1;
  function update(time,season,night){
    if(season!==current){
      const palette=inks[season]||inks[0];
      trunk.color(palette);crown.color(palette);current=season;
    }
    crown.mesh.rotation.z=(.004*sin(1.8*time)+.002*sin(3.89*time))*(1-night*.37);
    crown.mesh.rotation.x=.004*sin(time*2.11+.32);
  }
  update(0,0,0);return update;
}
