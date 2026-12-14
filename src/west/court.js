function courtBuilder(T,root){
  const geometries={box:new T.BoxGeometry(),ball:new T.SphereGeometry(1,13,9),rod:new T.CylinderGeometry(1,1,1,14),
    tapered:new T.CylinderGeometry(.57,1,1,12),horn:new T.ConeGeometry(1,1,9),ring:new T.TorusGeometry(1,.075,5,24),oct:new T.CylinderGeometry(1,1,1,8),leaf:new T.DodecahedronGeometry(1,0)};
  const clay=new T.MeshStandardMaterial({roughness:.8}),gold=new T.MeshStandardMaterial({roughness:.36,metalness:.24}),lit=new T.MeshBasicMaterial();
  const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),tmp=new T.Object3D(),group=new T.Object3D(),rows={};
  function pivot(x=0,y=0,z=0,r=0){
    group.position.set(x,y,z);group.rotation.y=r;group.updateMatrix();
  }
  function add(k,c,x,y,z,w=1,h=w,d=w,rx=0,ry=0,rz=0,finish=0){
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(rx?.isQuaternion)tmp.quaternion.copy(rx);else tmp.rotation.set(rx,ry,rz);
    tmp.updateMatrix();const key=k+finish;
    (rows[key]??=[]).push([group.matrix.clone().multiply(tmp.matrix),new T.Color(c)]);
  }
  const box=(...a)=>add('box',...a),ball=(...a)=>add('ball',...a);
  function bar(c,r,a,b,taper='rod',finish=0){
    const A=V(...a),B=V(...b),d=B.clone().sub(A),q=new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize());
    add(taper,c,...A.lerp(B,.5).toArray(),r,d.length(),r,q,0,0,finish);
  }
  function finish(){
    for(const [type,items] of Object.entries(rows)){
      const k=Number(type.at(-1)),g=new T.InstancedMesh(geometries[type.slice(0,-1)],[clay,gold,lit][k],items.length);
      items.forEach(([a,c],i)=>{g.setMatrixAt(i,a);g.setColorAt(i,c)});
      g.castShadow=k<2&&items.length<1500;g.receiveShadow=k<2;root.add(g);
    }
  }
  return {add,box,ball,bar,pivot,finish,group};
}
function zodiacCourt(T,root){
  const {add,box,ball,bar,pivot,finish,group}=courtBuilder(T,root);
  const brass=0xdbab58,jade=0x2b5652,patina=0x37665d,walnut=0x493929,ink=0x161f20,cream=0xf1d9a9;
  const jets=[],marks=[],mouths=[],catchment={x:-34.36,y:1.79,z:0};
  const gold=(...args)=>bar(brass,...args,'rod',1);
  const metal=(x,y,z,a,b,d,c,r=0,t=0,u=0)=>ball(c,x,y,z,a,b,d,r,t,u,1);
  function line(c,r,arr){
    for(let j=1;j<arr.length;j++)bar(c,r,arr[j-1],arr[j],j===arr.length-1?'horn':'tapered',1);
  }
  const names='鼠牛虎兔龙蛇马羊猴鸡狗猪',keys='子丑寅卯辰巳午未申酉戌亥';
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=256;const ctx=canvas.getContext('2d');
  const stamp=new T.Group();root.add(stamp);
  for(let i=0;i<12;i++){
    // 北为牛兔蛇羊鸡猪，南为鼠虎龙马猴狗。保留时辰索引与兽口的对应。
    const {x,z,yaw,pitch}=haiyanPool.seat(i);
    const s=Math.sign(z),a=(7+14.5*Math.floor(i/2))*Math.PI/180;
    pivot(x,.76,z,yaw);
    const c=i%3===0?0x997044:i%3===1?0x624b36:0x805736;
    box(0xb8a07c,0,-.14,0,pitch,.98,1.48);
    box(cream,0,.07,0,pitch,.13,1.72);
    box(0xd2bb97,0,.54,0,pitch,.82,1.49);
    box(0xa78c69,0,.91,0,pitch,.08,1.56);
    box(0xf5e5c6,0,1,0,pitch,.12,1.72);
    box(0xc6ab85,0,1.1,0,1.41,.1,1.26);
    // 切角开光与兽座题签。题签保留为辨时玩法提示。
    box(jade,0,.54,.75,.96,.54,.025);
    const panel=[[-.48,.34],[.48,.34],[.69,.17],[.69,-.17],[.48,-.34],[-.48,-.34],[-.69,-.17],[-.69,.17]];
    panel.forEach(([u,v],j)=>{
      const [a,b]=panel[(j+1)%8];
      bar(cream,.035,[u,.54+v,.786],[a,.54+b,.786]);
    });
    for(const k of [-1,1])box(cream,k*(pitch/2-.07),.53,.774,.085,.81,.1);
    const off=i*166;ctx.fillStyle='#ffdf98';ctx.font='bold 82px KaiTi, serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(keys[i]+names[i],off+83,133,154);
    const tag=new T.PlaneGeometry(.83,.76),uv=tag.attributes.uv;
    for(let j=0;j<4;j++)uv.setX(j,(uv.getX(j)*166+off)/2048);
    const glyph=new T.Mesh(tag);glyph.position.set(0,.54,.797);glyph.applyMatrix4(group.matrix);stamp.add(glyph);
    // Robed seated figures with cast-bronze animal heads.
    box(jade,0,1.31,-.146,.8,.35,.64);
    metal(0,1.67,-.11,.445,.59,.354,c);
    metal(0,1.29,.235,.425,.21,.31,patina);
    for(let k of [-1,1]){
      metal(k*.212,1.34,.354,.195,.198,.229,c);
      metal(k*.205,1.22,.46,.137,.087,.161,jade);
      metal(k*.389,1.696,.088,.165,.37,.206,c,-.58,0,k*.15);
      metal(k*.319,1.51,.303,.149,.124,.192,patina,.26);
      metal(k*.266,1.517,.416,.111,.088,.121,0xb88a4c);
      gold(.018,[k*.23,2.117,.062],[-k*.159,1.638,.244]);
      for(let b=0;b<3;b++)bar(patina,.015,[k*(.19+.059*b),1.6,.208],[k*(.15+.058*b),1.36,.415]);
    }
    add('ring',brass,0,2.052,-.07,.307,.268,.318,Math.PI/2,0,0,1);
    const long=[0,4,6,10].includes(i),muzzle=i===6?.51:long?.425:i===11?.391:.319;
    const ch=i===6?.428:i===5?.247:.342;
    metal(0,2.34,-.008,i===6?.261:.342,ch,.323,c);
    metal(0,2.266,muzzle*.6,i===11?.231:i===6?.206:.191,i===6?.235:.143,muzzle*.62,c,i===6?.42:.008);
    metal(0,2.325,muzzle,i===11?.171:.109,i===11?.09:.065,.07,i===11?0xb77c49:walnut);
    for(let k of [-1,1]){
      metal(k*.165,2.42,.266,.074,.084,.054,0xc4924c);
      metal(k*.167,2.426,.303,.052,.057,.037,ink);
      metal(k*.168,2.439,.335,.017,.018,.009,0xf7dc95);
      if(i!==5&&i!==9)metal(k*.208,2.509,.226,.124,.044,.05,c,0,0,k*.302);
      if(i===0||i===8){
        metal(k*.323,i===0?2.616:2.36,0,.173,.164,.07,c);
        metal(k*.323,i===0?2.616:2.36,.051,.116,.112,.038,patina);
      }else if(i===3){
        metal(k*.187,2.815,-.045,.108,.436,.085,c,-.097,0,-k*.236);
        metal(k*.191,2.837,.013,.061,.339,.044,patina,-.11,0,-k*.236);
      }else if(i===7){
        add('ring',brass,k*.301,2.433,.04,.187,.211,.21,0,.79*k,0,1);
        metal(k*.365,2.435,-.022,.112,.219,.167,c);
      }else if(i===10||i===11){
        metal(k*.29,i===10?2.398:2.595,-.03,.129,i===10?.263:.165,.117,walnut,.228,0,-k*.414);
      }else if(i!==9&&i!==5)bar(c,.125,[k*.201,2.539,-.04],[k*.32,2.798,-.13],'horn',1);
      if(i===1||i===4||i===7){
        line(brass,.081,[[k*.182,2.515,-.04],[k*.395,2.7,-.13],[k*.498,2.914,-.16],[k*.465,3.043,-.094]]);
        if(i===4)line(brass,.047,[[k*.425,2.781,-.12],[k*.597,2.84,-.02],[k*.64,2.966,0]]);
      }
      if(i===2||i===4||i===0){
        for(let j=0;j<3;j++)line(i===2?walnut:brass,.015,[[k*.119,2.27,.306],[k*.33,2.247+j*.04,.36],[k*.498,2.148+j*.085,.43]]);
      }
      if(i===2)for(let j=0;j<3;j++)bar(walnut,.04,[k*.07,2.596-j*.107,.155+j*.02],[k*.341,2.61-j*.107,.134],'horn');
      if(i===11)metal(.076*k,2.334,.462,.029,.04,.023,ink);
    }
    if(i===4||i===6)for(let j=0;j<7;j++)metal(0,2.115+j*.084,-.274,.157,.16,.13,j%2?patina:walnut);
    if(i===4||i===7)bar(patina,.115,[0,2.179,.216],[0,1.887,.241],'horn');
    if(i===5)for(let j=0;j<4;j++)add('ring',j%2?jade:brass,0,1.55+j*.139,0,.448-j*.037,.352,.39,Math.PI/2,0,0,1);
    if(i===9){
      for(let j=0;j<4;j++)metal(0,2.711-j*.025,.164-j*.11,.075,.113+j*.01,.094,0xb76a38);
      bar(brass,.135,[0,2.281,.257],[0,2.236,.578],'horn',1);
      metal(0,2.091,.291,.064,.135,.057,0xa25a3c);
    }
    const tip=i===9?.529:muzzle+.095;
    add('ring',brass,0,2.218,tip,.067,.066,.068,0,0,0,1);
    metal(0,2.218,tip-.012,.067,.061,.024,ink);
    const mark=new T.Vector3(0,2.218,tip).applyMatrix4(group.matrix);
    jets.push({from:mark.toArray(),to:[catchment.x+.49*Math.cos(a),catchment.y,.73*Math.sin(a)*s],
      arc:1.49+.43*Math.sin(a),r:.083,kind:'sign',id:i});
    mouths.push({x,z,yaw});
    const light=new T.Sprite(new T.SpriteMaterial({map:TCanvasBloom(T),color:0xffbb55,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    light.position.copy(mark).add(new T.Vector3(0,.46,0));light.scale.setScalar(2.43);root.add(light);marks.push(light);
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
  stamp.children.forEach(mesh=>mesh.material=mat);
  // 图50池心花盆状集水盆。十二兽按时辰向同一盆内聚水。
  pivot(catchment.x,.68,catchment.z);
  add('oct',0xb79b78,0,.13,0,.81,.25,.81);
  add('oct',cream,0,.32,0,.59,.18,.59);
  add('tapered',cream,0,.65,0,.47,.58,.47,0,0,Math.PI);
  add('ring',brass,0,.87,0,.51,.51,.51,Math.PI/2,0,0,1);
  add('oct',0xb79b78,0,.96,0,1.27,.2,1.27);
  add('oct',cream,0,1.055,0,1.43,.13,1.43);
  for(let j=0;j<12;j++){
    const q=j*Math.PI/6;
    add('leaf',j%2?cream:0xe4cda8,.96*Math.cos(q),.99,.96*Math.sin(q),
      .54,.075,.33,0,-q,0);
  }
  add('oct',jade,0,1.105,0,1.13,.025,1.13,0,0,0,2);
  add('ring',brass,0,1.12,0,1.34,1.34,1.34,Math.PI/2,0,0,1);
  finish();
  const {mouth,basin,spill}=haiyanSpring;
  jets.push({from:mouth,to:basin,arc:.28,r:.126,kind:'shell'});
  for(let i=-2;i<=2;i++){
    const z=i*.146;
    jets.push({from:[spill[0]+.55*z*z,spill[1],z],to:[-26.14+1.75*z*z,.675,z*3],
      arc:.14,r:.116-.012*Math.abs(i),kind:'shell'});
  }
  return {jets,mouths,highlight(i,t,all){marks.forEach((m,j)=>{m.visible=all||i===j;m.material.opacity=.38+.14*Math.cos(t*3.2)})}};
}
function westernTerrace(T,root,hall){
  const {add,bar,ball,box,pivot,finish}=courtBuilder(T,root);
  const ivory=0xe3d7bf,sand=0xb4a583,cream=0xffe4b7,dark=0x696049,bronze=0x8c7143,green=0x37674f;
  let seed=47;function rng(){return (seed=seed*16807%2147483647)/2147483647}
  const W=hall?55:36,D=hall?38:45;
  box(sand,0,-.016,0,W*2,.246,D*2);
  const step=2;
  for(let i=-W+1;i<W;i+=step)for(let j=-D+1;j<D;j+=step){
    if(!hall&&Math.abs(i)<20&&j< -8)continue;
    // Fill the former footprint without shifting the seeded garden planting.
    const infill=hall&&i> -12&&i<12&&Math.abs(j)<23;
    let tile=hall?Math.abs(j)<=7:Math.abs(i)<=10;
    const tone=infill?.5+.46*Math.sin(i*17+j*53):rng();
    box(new T.Color(tile?0xe1d0b1:0xc6bda8).multiplyScalar(.87+tone*.148),i,.11,j,1.983,.023,1.984);
  }
  const blooms=[];
  function garden(x,z,w,d){
    box(sand,x,.242,z,w+.47,.23,d+.44);
    box(ivory,x,.375,z,w+.52,.106,d+.54);
    box(0x53714a,x,.481,z,w,.24,d);
    for(let i=0;i<Math.round(w*d*1.42);i++){
      const a=x+(rng()-.5)*(w-.43),b=z+(rng()-.5)*(d-.4),h=.615+rng()*.218;
      add('leaf',rng()>.54?green:0x78904a,a,.56,b,.37,h-.43,.32,0,i*.4);
      if(i%2)blooms.push([a,h,b,i]);
    }
  }
  function topiary(x,z,h){
    add('oct',sand,x,.306,z,.77,.41,.77);add('oct',cream,x,.55,z,.834,.15,.834);
    add('tapered',ivory,x,1.04,z,.739,.91,.739,Math.PI);
    add('oct',bronze,x,1.42,z,.778,.111,.778);
    bar(dark,.129,[x,1.4,z],[x,h,z]);
    for(let j=0;j<7;j++){
      const r=1-.087*j;add('leaf',j%2?0x3f6240:0x51744a,x,1.96+j*(h-1.42)/7,z,r,.89,r,0,.3*j);
    }
    add('horn',green,x,h+.28,z,.46,1.31,.46);
  }
  const globes=[];
  function finial(x,y,z,s=1){
    let h=(v)=>y+v*s;
    box(sand,x,h(.41),z,.52*s,.82*s,.52*s);box(cream,x,h(.91),z,.63*s,.19*s,.63*s);
    add('tapered',bronze,x,h(1.19),z,.2*s,.38*s,.2*s);
    ball(cream,x,h(1.54),z,.307*s,.337*s,.307*s,0,0,0,2);
    add('ring',bronze,x,h(1.53),z,.31*s,.314*s,.31*s,Math.PI/2);
    add('horn',bronze,x,h(1.91),z,.17*s,.33*s,.17*s);
    globes.push([x,h(1.54),z,s]);
  }
  for(let s of [-1,1]){
    if(hall){
      for(let x of [-45,-31,-17,-3,11,25,39]){topiary(x+5.38,s*24.64,3.35)}
      garden(-46,s*30,9.8,5.6);
      for(let x of [-49,-37,-22,-8])finial(x,.12,s*21.5,1.11);
      for(let x of [-49,-46])garden(x,s*13.87,2.18,9.66);
      for(let j=0;j<2;j++)box(j?bronze:cream,-37,.126,s*(7.36+.19*j),33,.012,.13);
      garden(46,s*29,7.87,5.6);
    }else{
      for(let z of [-35,-22,-9,4,17,30,41]){topiary(s*31,z,4.7);finial(s*27,.12,z,1.16)}
      for(let z of [22.8,32.74,41.3]){
        garden(s*18,z,13.14,5.9);
        for(let k of [-1,1])topiary(s*18+5.5*k,z,3.15);
      }
      for(let x of [9,9.21,10.15])box(x===9.21?bronze:cream,s*x,.128,29.22,x===10.15?.72:.1,.014,31.4);
      for(let j=0;j<4;j++)finial(s*9.84,.12,18.76+j*7.68,1.21);
    }
  }
  // Elevated stone esplanade at the rear of the great fountain.
  if(!hall){
    box(0xb7a287,0,2.742,-24.5,43,5.38,33);
    for(let y of [.46,.79,1.16,4.25,4.68,4.89,5.26])box(y===4.68?bronze:ivory,0,y,-24.5,43.34,.173,33.4);
    box(cream,0,5.414,-24.59,43.53,.213,33.15);
    for(let x=-21;x<22;x++){
      if(Math.abs(x)>4&&Math.abs(x)<13){
        box(ivory,x,2.85,-7.82,.991,3.1,.32);
        if(x%2===0){add('ring',sand,x,2.86,-7.64,.45,.66,.45);ball(0x9d774c,x,2.86,-7.651,.221,.44,.143)}
      }
      if(Math.abs(x)<13||Math.abs(x)>19){
        box(sand,x,5.63,-8.3,1.012,.23,.34);box(cream,x,6.56,-8.3,1.012,.19,.36);
        for(let j of [-1,1]){add('tapered',ivory,x+j*.248,6.137,-8.3,.139,.895,.139);ball(cream,x+j*.248,6.22,-8.3,.15,.22,.15)}
      }
    }
    for(let s of [-1,1]){
      const x=16*s;
      for(let i=0;i<32;i++){
        const h=(i+1)*.16875,z=3.2-.35*(i+.5);
        box(i%2?ivory:0xe3d4b8,x,.12+h*.5,z,6.18,h,.37);
        box(cream,x,.115+h,z+.147,6.2,.049,.089);
        for(let b of [-1,1]){
          const a=x+b*3.205;
          box(sand,a,.26+h*.5,z,.46,h+.29,.376);
          if(i%2)bar(ivory,.117,[a,h+.29,z],[a,h+1.17,z],'tapered');
          if(i%8===0)box(cream,a,.78+h,z,.48,1.23,.5);
        }
      }
      for(let k of [-1,1]){
        const a=x+k*3.205;
        bar(cream,.18,[a,1.38,3.25],[a,6.79,-8.18]);bar(bronze,.087,[a,1.56,3.25],[a,6.97,-8.18]);
        finial(a,.12,3.5,1.14);finial(a,5.52,-8.35);
      }
      for(let j=0;j<5;j++){const z=-10.2-j*1.24;add('oct',bronze,s*20.97,5.967,z,.184,.93,.194)}
      for(let j=0;j<3;j++)box(j===1?bronze:sand,0,5.535,-10.92-j*.243,26,.018,.081);
    }
    // Compass rose in the forecourt.
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      const r=j%2?2.24:3.13;
      add('horn',j%2?0xae8a59:0x54736b,r*.5*Math.sin(a),.144,25.44+r*.5*Math.cos(a),.328,r,.015,new T.Quaternion().setFromEuler(new T.Euler(Math.PI*.5,a,0,'YXZ')));
    }
    for(let j=0;j<2;j++)add('ring',j?bronze:ivory,0,.148,25.44,3.49+j*.44,3.49+j*.44,.026,Math.PI*.5);
  }
  finish();
  const colors=[[0xffced8,0xe47177,0xfff1d5],[0xfffaeb,0xa980bc,0xca6365],[0xffb735,0xbc5429,0xfce7ac],[0xf5f4ec,0xd8e7ea,0xe5edf5]];
  const flowers=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),blooms.length*5);
  const dummy=new T.Object3D();let season=-1;root.add(flowers);
  const glow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:TCanvasBloom(T),color:0xffb452,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),globes.length);root.add(glow);
  return (k,n)=>{
    if(k!==season){
      season=k;
      blooms.forEach(([x,y,z,j],i)=>{
        for(let b=0;b<5;b++){
          const a=b*1.256;
          dummy.position.set(x+.078*Math.sin(a),y+.037,z+.078*Math.cos(a));dummy.scale.set(.107,.084,.101);
          dummy.updateMatrix();flowers.setMatrixAt(i*5+b,dummy.matrix);flowers.setColorAt(i*5+b,new T.Color(colors[k][j%3]));
        }
      });flowers.instanceMatrix.needsUpdate=flowers.instanceColor.needsUpdate=true;
    }
    glow.visible=n>.07;glow.material.opacity=.92*n;
    if(glow.visible)globes.forEach(([x,y,z,s],i)=>{dummy.position.set(x,y,z);dummy.scale.setScalar(3.51*s);dummy.quaternion.copy(Kn.quaternion);dummy.updateMatrix();glow.setMatrixAt(i,dummy.matrix)});
    glow.instanceMatrix.needsUpdate=true;
  };
}

