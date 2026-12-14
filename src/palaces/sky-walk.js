function buildSkyWalkways(T,root,ways,craft,f,roof,lamp,post){
  root.userData.bankMirror=true;
  const b=craft.batch();
  const {V,red,green,wood,stone,dark,gold,ball}=craft,{base}=skySite;
  const vertices=[],rgb=[],color=new T.Color();
  function face(a,b,c,d,col){
    color.setHex(col);
    for(const p of [a,b,c,c,d,a]){
      vertices.push(p.x,p.y,p.z);rgb.push(color.r,color.g,color.b);
    }
  }
  const mix=(a,b,t)=>a.clone().lerp(b,t);
  for(const s of [-1,1]){
    const point=([x,z])=>V(s*x,z>=30?base:base-(30-z)*(s<0?.214:.074),z);
    const raise=(v,y)=>V(v.x,v.y+y,v.z);
    for(const [i,path] of ways.entries()){
      const [a,c,d,e]=path.deck.map(point);
      const n=Math.ceil(Math.max(a.distanceTo(c),e.distanceTo(d))/.275);
      // Split the last stretch at the start of its ramp.
      const at=(a,b,t)=>point([s*(a.x+(b.x-a.x)*t),a.z+(b.z-a.z)*t]);
      for(let j=0;j<n;j++){
        const l=(j+.008)/n,r=(j+.992)/n;
        face(at(a,c,l),at(a,c,r),at(e,d,r),at(e,d,l),[0xaa7142,0xad7446,0x9c6235][(i+j)%3]);
      }
      for(const side of [-1,1]){
        const l=point(path.start(side*1.18)),r=point(path.end(side*1.18));
        const count=Math.ceil(l.distanceTo(r)/1.88);
        for(let j=0;j<count;j++){
          const p=at(l,r,j/count),q=at(l,r,(j+1)/count);
          face(raise(p,-.006),raise(q,-.006),raise(q,-.245),raise(p,-.245),wood);
          for(const [y,t,col] of [[.86,.06,red],[.785,.017,gold],[.171,.049,wood],[.568,.043,green],[-.227,.089,dark]]){
            b.rod(col,raise(p,y),raise(q,y),t);
          }
          if(j%2===0){
            b.add(craft.tube,wood,p.x,(p.y-2.21)/2,p.z,.113,p.y+1.93,.113);
            b.add(craft.tube,0x473327,p.x,-.62,p.z,.122,.55,.122);
            b.rod(wood,raise(p,-.87),raise(mix(p,q,.51),-.207),.066);
            const opposite=point(path.start(-side*1.18)),other=point(path.end(-side*1.18));
            if(side===1)b.rod(dark,raise(p,-.319),raise(at(opposite,other,j/count),-.319),.098);
            post(p.x,p.z,p.y-.53,.09,.149,stone);
          }
          for(let k=0;k<4;k++){
            const v=mix(p,q,k/4);
            if(!k){
              post(v.x,v.z,v.y-.079,1.044,.077,red);
              post(v.x,v.z,v.y+.881,.06,.099,gold);
              f.add(ball,0xcd9144,v.x,v.y+1,v.z,.069,.09,.069);
            }else f.box(red,v.x,v.y+.369,v.z,.061,.421,.061);
          }
          const mid=raise(mix(p,q,.5),.376);
          for(const dir of [-1,1])for(const dy of [-1,1])
            f.rod(gold,raise(mid,.173*dy),raise(mix(p,q,.5+dir*.213),.376),.017);
        }
      }
    }
    // The western gateway and the eastern roof have separate profiles.
    const x=s<0?-22.28:24,z=42.5;
    if(s<0){
      for(const q of [-1,1]){
        post(x,z+q*.99,base,3.49,.131,red);
        post(x,z+q*.99,base,.313,.217,stone);
      }
      for(const h of [2.38,2.72,3.24]){
        b.box(green,x,base+h,z,.33,.174,3.54);
        b.box(gold,x,base+h-.085,z,.35,.028,3.58);
      }
      for(let j=-3;j<=3;j++)b.box(red,x,base+2.978,z+j*.281,.219,.41,.081);
      const gate=new T.Group();gate.position.set(x,base+3.29,z);gate.rotation.y=Math.PI*.5;
      root.add(gate);buildGardenRoofs(T,gate,[{x:0,y:0,z:0,w:4.12,d:1.86,kind:'gate'}]);
    }else{
      for(const [a,v] of [[-1.47,-1.5],[.986,-1.64],[-1.64,1],[.982,1]]){
        post(x+a,z+v,base,2.95,.103,red);post(x+a,z+v,base,.118,.152,stone);
      }
      for(const a of [-1.49,.986]){
        b.box(green,x+a,base+2.792,z-.27,.21,.225,3.31);
        b.box(wood,x-.26,base+2.86,z+a,3.33,.164,.22);
      }
      roof.push({x:x-.25,y:base+2.942,z:z-.25,w:4.71,d:4.51});
    }
    for(const v of [-1,1])lamp(x-.34,z+v*.846,base+2.86);
  }
  const deck=new T.BufferGeometry();
  deck.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  deck.setAttribute('color',new T.Float32BufferAttribute(rgb,3));deck.computeVertexNormals();
  const planks=new T.Mesh(deck,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  planks.receiveShadow=true;planks.userData.riverside=true;root.add(planks);
  const stringers=b.finish(root);stringers.name='折廊 · 排桩与撑木';
  stringers.userData.riverside=true;stringers.castShadow=true;
}
