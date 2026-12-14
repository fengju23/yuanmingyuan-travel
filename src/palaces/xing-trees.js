// Seeded apricot boughs. Branches carry the same buds, leaves or fruit across seasons.
function xingOrchard(T,root,craft,trees=xingSite.trees,land=()=>0){
  const {V,batch}=craft,{sin,cos,PI}=Math;
  const trunks=batch(),tips=batch(),bud=[],fallen=[],levels=[];
  let state=284;
  function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const dir=(a,r,y)=>V(cos(a)*r,y,sin(a)*r);
  const branch=(mesh,a,b,r,color)=>mesh.rod(color,a,b,r);
  for(const [x,z,scale=1] of trees){
    const a=rand()*6.28,k=(.82+rand()*.29)*scale,y=land(x,z);
    const base=V(x,y-.076,z),knee=base.clone().add(dir(a,.129,.756*k));
    const neck=knee.clone().add(dir(a-.54,.215,.746*k));
    branch(trunks,base,knee,.189,0x5a3c31);
    branch(trunks,knee,neck,.141,0x54392f);
    for(let j=0;j<5;j++){
      const angle=a+2.4*j,u=neck.clone().lerp(knee,j===0?.53:rand()*.27);
      const elbow=u.clone().add(dir(angle,.681*k,(.565+rand()*.659)*k));
      const end=elbow.clone().add(dir(angle+.35,.625*k,(.37+rand()*.54)*k));
      branch(trunks,u,elbow,.091,0x604034);branch(trunks,elbow,end,.062,0x654134);
      for(let t=0;t<5;t++){
        const q=angle+(t-2)*.8,from=end.clone().lerp(elbow,t<3?0:.53);
        const p=from.clone().add(dir(q,(.57+rand()*.47)*k,(.13+.94*rand())*k));
        branch(trunks,from,p,.027,0x673e31);
        for(let j=0;j<3;j++){
          const v=q+(j-1)*1.12,start=from.clone().lerp(p,.52+.23*j);
          const tip=start.clone().add(dir(v,.251+rand()*.34,.229+rand()*.39));
          branch(tips,start,tip,.012,0x7b5138);
          for(let m=0;m<5;m++){
            const o=start.clone().lerp(tip,(m+.5)/4.6).add(dir(m*2.4,.061,rand()*.08));
            bud.push([o,v+rand()*5,.054+.048*rand(),rand()]);
          }
        }
      }
    }
    for(let i=0;i<21;i++){
      const u=x+(rand()-.5)*4,v=rand()*4,w=z+(rand()-.5)*3.76;
      fallen.push(u,v,w);levels.push(land(u,w));
    }
  }
  const bark=trunks.finish(root),fine=tips.finish(root);bark.castShadow=true;
  // The same bloom is instanced along all the twigs. Five cupped lobes
  // surround an ochre centre, with a darker throat on the underside.
  const shape=new T.IcosahedronGeometry(1,0);
  const blossom=new T.BufferGeometry(),verts=[],tints=[];
  for(let j=0;j<5;j++){
    const a=j*PI*.4;
    for(const [r,b,h,c] of [[0,0,-.26,.64],[.75,-.57,.23,.92],[1.16,0,.49,1.18],
        [0,0,-.26,.64],[1.16,0,.49,1.18],[.75,.57,.23,1]]){
      verts.push(r*cos(a+b),h,r*sin(a+b));tints.push(c,c*c,c*c);
    }
  }
  verts.push(-.24,.11,-.21,.23,.11,-.17,0,.13,.26);
  tints.push(1,.51,.09,1,.64,.11,1,.73,.23);
  blossom.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  blossom.setAttribute('color',new T.Float32BufferAttribute(tints,3));blossom.computeVertexNormals();
  const petalMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mat=new T.MeshLambertMaterial(),obj=new T.Object3D(),tone=new T.Color();
  const sprigs=new T.InstancedMesh(shape,mat,bud.length*3);
  sprigs.name='文杏 · 花叶果实';sprigs.frustumCulled=false;root.add(sprigs);
  function leaf(p,a,r,u,v,c,tilt){
    obj.position.copy(p);obj.scale.set(r,u,v);obj.rotation.set(tilt,a,.24*sin(a));obj.updateMatrix();
    sprigs.setMatrixAt(sprigs.count,obj.matrix);sprigs.setColorAt(sprigs.count++,tone.setHex(c));
  }
  const petals=new T.BufferGeometry();
  petals.setAttribute('position',new T.Float32BufferAttribute(fallen,3));
  const drift=new T.Points(petals,new T.PointsMaterial({color:0xffc5bf,size:.043}));
  drift.frustumCulled=false;root.add(drift);
  const colors=[[0xffddd9,0xf6aaa9,0xfff3df,0xf7c3b5],[0x739641,0x558849,0x96af4a,0x4c773c],
    [0xd88b31,0xb66829,0xe8aa32,0x909440],[0xe8eeee,0xf9f6f0,0xd6e3e9,0xecf2ee]];
  let last=-1;
  return (distance,season,time)=>{
    fine.visible=distance<54;
    drift.visible=season===0&&distance<44;
    if(drift.visible){
      const pos=petals.attributes.position;
      for(let i=0;i<fallen.length;i+=3){
        const y=4-((fallen[i+1]+time*.414)%4);
        pos.setXYZ(i/3,fallen[i]+.23*sin(i+time*1.2)+.135*(4-y),y+levels[i/3],fallen[i+2]+.247*cos(i+time));
      }
      pos.needsUpdate=true;
    }
    sprigs.visible=distance<84;
    if(last===season||!sprigs.visible)return;
    last=season;sprigs.count=0;
    sprigs.geometry=season===0?blossom:shape;
    sprigs.material=season===0?petalMat:mat;
    sprigs.boundingSphere=null;
    const palette=colors[season];
    for(const [o,a,r,k] of bud){
      const col=palette[Math.floor(k*4)];
      if(season===3){
        if(k<.35)leaf(o,a,r*1.1,.033,r*.9,col,.01);
      }else if(!season){
        leaf(o,a,r*1.16,r,r*1.16,col,a);
        if(k<.39)leaf(o.clone().add(dir(a,.104,.061)),a+.93,r*.73,r*.88,r*.79,palette[1],1.35);
      }else{
        leaf(o,a,r*2.9,r*.525,r*1.31,col,.52);
        leaf(o,a+1.467,r*1.44,r*.39,r*2.47,col,-.57);
        if(season===1&&k<.045)leaf(o.clone().add(V(0,-.137,0)),a,.091,.103,.09,0xffaa37,.16);
      }
    }
    sprigs.instanceMatrix.needsUpdate=true;
    if(sprigs.instanceColor)sprigs.instanceColor.needsUpdate=true;
  };
}
