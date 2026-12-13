// A 3.30 x 1.55 m planting bed. Its origin is on the garden path at ground level.
function plantPeonies(T,root,seed=0){
  const {sin,cos,PI}=Math,tau=2*PI,V=(x,y,z)=>new T.Vector3(x,y,z);
  const radial=(a,r,h)=>V(r*cos(a),h,r*sin(a));
  let state=(seed*65179+405011)>>>0;
  function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const between=(a,b)=>a+(b-a)*rand();
  const colors=new Map();
  function tone(c){
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  // One draw per material/season group. Sway the entire branch and its leaves together.
  const wind=new T.Group();wind.position.y=.208;root.add(wind);
  const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const silk=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x18080a});
  function batch(){
    const pos=[],rgb=[],indices=[];
    function vertex(p,c,k=1){
      const color=typeof c==='number'?tone(c):c;
      pos.push(p.x,p.y,p.z);rgb.push(k*color.r,k*color.g,k*color.b);
      return pos.length/3-1;
    }
    function quad(a,b,c,d){indices.push(a,b,c,a,c,d)}
    function mesh(name,moving=true,mat=stone){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
      const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;
      if(moving){m.position.y=-wind.position.y;wind.add(m)}else root.add(m);
      return m;
    }
    return {vertex,quad,indices,mesh};
  }
  const bed=batch(),wood=batch(),green=batch(),flower=batch(),snow=batch();
  function block(b,c,x,y,z,w,h,d){
    const v=(a,e,f,k)=>b.vertex(V(x+a*w/2,y+e*h/2,z+f*d/2),c,k);
    for(const s of [-1,1]){
      b.quad(v(-1,-1,s,.72),v(1,-1,s,.72),v(1,1,s,.93),v(-1,1,s,.93));
      b.quad(v(s,-1,-1,.66),v(s,-1,1,.66),v(s,1,1,.82),v(s,1,-1,.82));
    }
    b.quad(v(-1,1,-1,1),v(-1,1,1,1),v(1,1,1,1),v(1,1,-1,1));
  }
  // Blue-grey stone, rebated panels and a pair of interlocking lozenges on each face.
  block(bed,0x858681,0,.004,0,3.30,.135,1.55);
  block(bed,0xc1b9a2,0,.125,0,3.239,.118,1.49);
  block(bed,0x9f9d90,0,.188,0,3.265,.027,1.51);
  block(bed,0x4c372a,0,.204,0,3.025,.043,1.267);
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      const x=.65*i,z=s*.748;
      block(bed,i%2?0xd6d0bb:0xddd8c6,x,.222,s*.700,.647,.047,.141);
      block(bed,0x8c928a,x,.127,z,.575,.083,.009);
      block(bed,0xb5b4a3,x,.127,z+s*.005,.551,.066,.01);
      for(const t of [-1,1]){
        const v=(u,h)=>bed.vertex(V(x+.045*t+u,.127+h,s*.76),0xf0e6ce);
        bed.quad(v(-.085,0),v(0,.031),v(.085,0),v(0,-.031));
      }
    }
    block(bed,0xd5d2c3,s*1.568,.222,0,.142,.047,1.255);
    for(const t of [-1,1]){
      block(bed,0xaaa795,s*1.563,.14,t*.678,.149,.146,.147);
      block(bed,0xf0ead7,s*1.563,.252,t*.678,.172,.063,.172);
    }
  }
  const terrace=bed.mesh('牡丹台 · 青石连方纹',false).geometry.attributes;
  const summerStone=terrace.color.array.slice();

  function shoot(b,a,end,r,R,c,N=4){
    const dir=end.clone().sub(a).normalize();
    const u=V(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u);
    let first;
    for(let j=0;j<N;j++){
      const angle=tau*j/N;
      const n=u.clone().multiplyScalar(cos(angle)).addScaledVector(v,sin(angle));
      const k=.85+.23*sin(angle);
      const id=b.vertex(a.clone().addScaledVector(n,r),c,k);
      if(!j)first=id;
      b.vertex(end.clone().addScaledVector(n,R),c,1.13*k);
    }
    for(let j=0;j<N;j++){
      const l=first+j*2,m=first+(j+1)%N*2;
      b.quad(l,m,m+1,l+1);
    }
  }
  // A folded midrib and unequal side lobes on each leaflet of the compound leaf.
  function leaflet(o,a,len,h,c){
    const f=radial(a,len,h),side=radial(a+PI/2,len*between(.18,.27),len*between(-.15,.15));
    const v=(t,w,y,k)=>green.vertex(o.clone().addScaledVector(f,t)
      .addScaledVector(side,w).add(V(0,y*len,0)),c,k);
    const root=v(0,0,0,.44);
    v(.29,-.81,.118,.73);v(.37,0,.146,1.13);v(.34,.91,.10,.75);
    v(.735,-.94,.034,.84);v(.69,0,.115,1.33);v(.756,.89,.024,.93);
    v(.663,-.462,.063,.91);v(1,0,0,1.29);v(.723,.38,.055,1.07);
    for(const i of [0,1,2,0,2,3,1,4,7,1,7,5,1,5,2,2,5,9,2,9,3,3,9,6,7,8,5,5,8,9])
      green.indices.push(root+i);
  }
  function spray(o,a,k){
    const end=o.clone().add(radial(a,.106*k,between(.057,.134)*k));
    shoot(wood,o,end,.007,.004,0x756235,3);
    const color=[0x36623e,0x466b32,0x679644,0x52844d,0x39735c][Math.floor(rand()*5)];
    for(const s of [-1,0,1]){
      leaflet(end,a+s*between(.61,.94),between(.17,.223)*k*(s?.89:1.19),
        between(-.076,.086)*k,color);
    }
    if(rand()<.54)shoot(snow,o.clone().add(V(0,.009,0)),end.clone().add(V(0,.005,0)),.013,.009,0xf7fcff);
  }
  const paints=[
    [0x761533,0xd82b52,0xff9b95],[0x991445,0xfa7793,0xffdad1],
    [0xae555d,0xffeddb,0xfffce7],[0x681e53,0xbd538c,0xfab9d9],
    [0xb15d33,0xffc053,0xfff6b8],[0xb74e69,0xffaeb0,0xffe8d9]
  ];
  const palette=paints[Math.abs(seed|0)%paints.length];
  function peony(o,r,az,tilt,bud){
    const up=radial(az,sin(tilt),cos(tilt)),u=radial(az+PI/2,1,0),v=up.clone().cross(u);
    const point=(a,x,z,y)=>o.clone().addScaledVector(up,r*y)
      .addScaledVector(u,r*(x*cos(a)-z*sin(a))).addScaledVector(v,r*(x*sin(a)+z*cos(a)));
    const [base,face,rim]=rand()<.82?palette:paints[5],phase=rand()*tau;
    // Broad guard petals, then shorter crowded folds. Each rim curves inward,
    // rising at its shoulders and splitting into two unequal, fluttering lobes.
    function petal(a,d,h,w,roll,calyx){
      const shadow=calyx?0x395331:base,middle=calyx?0x72873e:face,tip=calyx?0xa0ad65:rim;
      const tint=between(.83,1.1),twist=between(-.17,.17);
      const id=flower.vertex(point(a,.082,0,.012),shadow,.63);
      for(let i=0;i<3;i++){
        for(let j=-2;j<=2;j++){
          const f=j*.5,sq=f*f;
          const x=d*([.57,.945,1][i]-sq*(.12+.04*i)-(i===2?roll:0));
          const y=h*([.17,.615,1][i]+.16*sq+twist*f+(i===2?(.07*sin(4*f+phase)-.075*(j===0)):0));
          const z=w*f*[.58,1,.86][i];
          const c=i===0?tone(shadow).clone().lerp(tone(middle),.29):
            i===1?middle:tone(middle).clone().lerp(tone(tip),.51+.28*sq);
          flower.vertex(point(a,x,z,y),c,tint*(.94-.105*sq));
        }
      }
      for(let j=0;j<4;j++){
        const l=id+1+j;flower.indices.push(id,l,l+1);
        flower.quad(l,l+5,l+6,l+1);flower.quad(l+5,l+10,l+11,l+6);
      }
    }
    const tiers=bud?[[5,.694,1.07,.456,.41,true],[6,.606,1.42,.421,.62,false]]:
      [[9,1,.35,.426,.04,false],[8,.806,.536,.377,.065,false],
       [7,.592,.63,.303,.16,false],[5,.383,.604,.218,.23,false]];
    for(const [n,d,h,w,roll,calyx] of tiers){
      const a=rand()*tau;
      for(let j=0;j<n;j++)petal(a+tau*j/n+between(-.07,.07),d*between(.93,1.045),
        h*between(.77,1.115),w*between(.91,1.14),roll,calyx);
    }
    if(bud)return;
    for(let j=0;j<16;j++){
      const a=phase+j*2.4,d=between(.052,.236),h=between(.49,.787);
      const l=flower.vertex(point(a,.048,0,.07),0x933e26);
      flower.vertex(point(a,d,-.032,h-.068),0xffad1c);
      flower.vertex(point(a,d,.038,h-.042),0xffc239);
      flower.vertex(point(a,d-.011,.016,h+.038),0xffec81,1.18);
      flower.indices.push(l,l+1,l+2,l+2,l+1,l+3);
    }
  }
  for(let i=0;i<5;i++){
    const base=V((i-2)*.547+between(-.04,.04),.218,between(-.077,.077));
    const fork=base.clone().add(V(between(-.028,.028),.183,between(-.05,.05)));
    shoot(wood,base,fork,.043,.031,0x634632,6);
    const phase=rand()*tau;
    for(let j=0;j<3;j++){
      const a=phase+j*tau/3;
      const elbow=fork.clone().add(radial(a,between(.13,.20),between(.148,.224)));
      const bud=j===2&&(i+seed)%3!==0;
      const crown=base.clone().add(radial(a,between(.213,.306),
        (j===0?.874:j===1?.67:.552)+between(-.07,.068)));
      shoot(wood,fork,elbow,.021,.015,0x80613c,5);
      shoot(wood,elbow,crown,.013,.007,0x6d7137);
      for(let l=0;l<4;l++){
        const p=l===0?fork.clone().lerp(elbow,.47):elbow.clone().lerp(crown,(l-1)*.28);
        spray(p,a+2.39*l+between(-.3,.3),between(.82,1.12));
      }
      peony(crown,bud?.079:between(.142,.204),a,between(.34,.98),bud);
    }
  }
  wood.mesh('牡丹 · 木质枝干');
  const leaves=green.mesh('牡丹 · 复叶'),petals=flower.mesh('牡丹 · 千层重瓣',true,silk);
  const frost=snow.mesh('牡丹 · 枝上积雪');
  const color=leaves.geometry.attributes.color,initial=color.array.slice();
  let last=-1;
  function update(t,season){
    if(last!==season){
      // Snow on branches sways, while the dusting on the stone stays still.
      if(season===3||last===3){
        terrace.color.array.set(summerStone);
        if(season===3)for(let i=0;i<terrace.position.count;i++){
          if(terrace.position.getY(i)>.218)terrace.color.setXYZ(i,.84,.912,.975);
        }
        terrace.color.needsUpdate=true;
      }
      last=season;leaves.visible=season!==3;petals.visible=season===0;frost.visible=season===3;
      if(leaves.visible){
        const rgb=color.array;
        for(let i=0;i<rgb.length;i+=3){
          const r=initial[i],g=initial[i+1],b=initial[i+2];
          rgb[i]=season===2?2.8*g+r:season===1?.58*r:r;
          rgb[i+1]=season===2?.65*r+.18*g:season===1?.83*g:g;
          rgb[i+2]=season===2?.32*b:season===1?1.27*b:b;
        }
        color.needsUpdate=true;
      }
    }
    wind.rotation.z=.017*sin(1.39*t+seed)+.009*sin(2.71*t+seed*.64);
    wind.rotation.x=.012*cos(1.23*t+seed*.83);
  }
  update(0,0);
  return {update};
}
