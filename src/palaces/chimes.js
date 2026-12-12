// An original concert display. One draw for the furniture and one per swinging bell.
function furnishChimes(T,root,kit){
  const {sin,cos,PI}=Math;
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const gold=0xe7af56, light=0xffda84, brass=0xb67830, cyan=0x498e7c, jade=0x24655e;
  const patina=0x204746, dark=0x321915, wood=0x6f2b1b, red=0xa33723, silk=0xd3361b;
  const cube=new T.BoxGeometry(), pearl=new T.SphereGeometry(1,9,6);
  const pole=new T.CylinderGeometry(1,1,1,10), taper=new T.CylinderGeometry(.16,1,1,9);
  const ring=new T.TorusGeometry(1,.09,5,20);
  const q0=new T.Quaternion(), up=v(0,1,0), zAxis=v(0,0,1);
  const rot=(axis,angle)=>new T.Quaternion().setFromAxisAngle(axis,angle);
  const forward=rot(v(1,0,0),PI/2);
  const pt=v(),normal=v(),tint=new T.Color();
  function meshBin(){
    const pos=[],nor=[],rgb=[],idx=[];
    function add(shape,color,x,y,z,w,h,d,q=q0){
      const {position:p,normal:n}=shape.attributes;
      tint.set(color);
      const offset=pos.length/3;
      for(let i=0;i<p.count;i++){
        pt.fromBufferAttribute(p,i); pt.set(pt.x*w,pt.y*h,pt.z*d).applyQuaternion(q);
        normal.fromBufferAttribute(n,i); normal.set(normal.x/w,normal.y/h,normal.z/d).normalize().applyQuaternion(q);
        pos.push(x+pt.x,y+pt.y,z+pt.z);nor.push(normal.x,normal.y,normal.z);rgb.push(tint.r,tint.g,tint.b);
      }
      if(shape.index)for(const i of shape.index.array)idx.push(i+offset);
      else for(let i=0;i<p.count;i++)idx.push(i+offset);
    }
    function finish(label){
      const g=new T.BufferGeometry();
      for(const [name,data] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
      g.setIndex(idx);g.computeBoundingSphere();
      const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:21,specular:0x423124,emissive:0x160e08});
      const m=new T.Mesh(g,mat);m.name=label;m.receiveShadow=true;
      root.add(m);return m;
    }
    return {add,finish};
  }
  const still=meshBin(),bells=[];
  let dest=still;
  const box=(...args)=>dest.add(cube,...args);
  const oval=(c,x,y,z,a,b=a,d=a,q)=>dest.add(pearl,c,x,y,z,a,b,d,q);
  const post=(c,x,y,z,r,h)=>dest.add(pole,c,x,y,z,r,h,r);
  const hoop=(c,x,y,z,r,q)=>dest.add(ring,c,x,y,z,r,r,r,q);
  function line(c,x,y,z,a,b,d,r,cone=false){
    const vec=v(a-x,b-y,d-z);
    dest.add(cone?taper:pole,c,(a+x)/2,(b+y)/2,(d+z)/2,r,vec.length(),r,
      new T.Quaternion().setFromUnitVectors(up,vec.normalize()));
  }
  function tassel(x,y,z,k){
    line(red,x,y,z,x,y-.21*k,z,.018*k);
    oval(cyan,x,y-.22*k,z,.055*k);oval(gold,x,y-.29*k,z,.048*k,.03*k,.048*k);
    for(let i=-2;i<=2;i++)line(i%2?silk:red,x+i*.029*k,y-.66*k,z,x,y-.29*k,z,.032*k,true);
  }
  // Flattened bronze shells, hollow at the bottom. The crown of the lip rises at the centre.
  const profile=[[.418,-1.49],[.463,-1.49],[.463,-1.443],[.438,-1.427],[.395,-1.16],
    [.383,-1.1],[.366,-.59],[.334,-.482],[.246,-.43],[.127,-.417],[.127,-.448],
    [.30,-.503],[.33,-.602],[.35,-1.1],[.418,-1.49]];
  function bronzeShape(points,n){
    const g=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n),p=g.attributes.position;
    for(let i=0;i<p.count;i++)if(p.getY(i)< -1.15)p.setY(i,p.getY(i)+.149*(p.getZ(i)/.463)**2);
    g.computeVertexNormals();return g;
  }
  const shell=bronzeShape(profile,28),lip=bronzeShape([[.466,-1.491],[.466,-1.44]],28);
  function bell(x,y,z,k,hero){
    const body=hero?jade:patina;
    dest.add(shell,body,x,y,z,k,k,.8*k);dest.add(lip,gold,x,y,z,k,k,.8*k);
    post(brass,x,y-.238*k,z,.048*k,.45*k);
    for(const a of [.116,.19,.345,.405])post(gold,x,y-a*k,z,.084*k,.034*k);
    for(const [a,r,h] of [[.455,.302,.043],[.586,.37,.022],[.953,.388,.023],[1.104,.393,.056],[1.172,.406,.027]])
      dest.add(pole,a===1.104?brass:gold,x,y-k*a,z,r*k,h*k,.8*r*k);
    for(const side of [-1,1]){
      box(brass,x,y-.772*k,z+.302*k*side,.088*k,.344*k,.019*k);
      box(light,x,y-.785*k,z+.321*k*side,.077*k,.077*k,.015*k,rot(zAxis,PI/4));
      for(const s of [-1,1]){
        const step=hero?1:2;
        for(let i=0;i<3;i+=step)for(let j=0;j<3;j+=step){
          const a=.344+i*.256;
          oval((j+i)%2?brass:gold,x+s*.376*k*sin(a),y-(.664+j*.105)*k,z+side*.303*k*cos(a),.038*k,.038*k,.038*k);
        }
        if(hero){
          for(let i=0;i<5;i++){
            const a=.21+i*.31;
            oval(i%2?brass:gold,x+s*.419*k*sin(a),y-k*(1.25+.082*sin(a)**2),z+side*.338*k*cos(a),
              .026*k,.07*k,.026*k,rot(zAxis,.42*s));
          }
          hoop(brass,x+s*.122*k,y-.336*k,z,.087*k);
        }
      }
    }
  }
  const Z=-3.2;
  for(const s of [-1,1]){
    const x=s*3.035;
    for(const [y,w,h,d,c] of [[.078,.72,.156,1.57,dark],[.174,.661,.04,1.498,brass],
      [.262,.6,.15,1.4,red],[.37,.56,.066,.74,gold],[2.34,.29,3.95,.32,wood]])box(c,x,y,Z,w,h,d);
    for(const side of [-1,1]){
      box(gold,x+.112*side,2.33,Z+.164,.019,3.86,.018);
      line(red,x,.34,Z+side*.61,x,.944,Z+side*.061,.081);
    }
    for(const y of [.47,.55,1.09,2.11,2.57,3.76,4.19]){
      box(brass,x,y,Z,.36,.094,.39);
      box(gold,x,y,Z,.37,.036,.405);
    }
    for(const y of [1.42,1.67,1.92,2.88,3.13,3.38,3.63]){
      box(jade,x,y,Z+.171,.149,.149,.024,rot(zAxis,PI/4));oval(gold,x,y,Z+.2,.042);
    }
    // Paired gilded dragon finials, with a swept crest, horns, whiskers and pendant knots.
    for(const y of [2.35,3.985]){
      const a=3.205*s;
      oval(brass,a,y+.063,Z,.227,.2,.213);oval(gold,a+s*.197,y+.03,Z,.18,.096,.136);
      oval(wood,a+s*.2,y-.028,Z,.154,.037,.148);oval(light,a+s*.161,y-.076,Z,.174,.037,.122);
      for(const d of [-1,1]){
        const z=Z+d*.164;
        oval(patina,a+s*.058,y+.127,z,.066);oval(light,a+s*.068,y+.134,z+d*.048,.03);
        line(gold,a-s*.085,y+.151,z,a-s*.269,y+.472,z,.066,true);
        line(light,a-s*.153,y+.264,z,a-s*.079,y+.399,z,.036,true);
        for(let i=0;i<3;i++)line(gold,a-s*.121,y+.125-i*.069,z,a-s*.408,y+.241-i*.127,z,.05,true);
        line(gold,a+s*.29,y+.01,z,a+s*.384,y+.186,z,.026,true);
      }
      tassel(a+s*.243,y-.098,Z,1.31);
    }
  }
  for(const y of [2.35,3.985]){
    box(red,0,y,Z,6.35,.301,.31);
    for(const h of [-.15,.15])box(brass,0,y+h,Z,6.24,.045,.347);
    for(const s of [-1,1]){
      box(jade,0,y,Z+s*.159,5.79,.198,.02);
      for(let j=-12;j<=12;j++){
        box(j%2?gold:cyan,j*.226,y,Z+s*.172,.123,.123,.026,rot(zAxis,PI/4));
        oval(j%2?red:gold,j*.226,y,Z+s*.194,.04);
      }
    }
  }
  for(let i=0;i<8;i++)bell((i-3.5)*.687,3.84,Z,.785-i*.028,false);
  for(let i=0;i<4;i++){
    dest=meshBin();bell(0,0,0,1.184-i*.076,true);
    const mesh=dest.finish('编钟 · '+(i+1));mesh.position.set((i-1.5)*1.36,2.202,Z);
    bells.push({mesh,t:5});
  }
  dest=still;
  function stand(x,w,h,d){
    for(const [dy,c,f] of [[-.121,wood,.96],[-.081,gold,.985],[-.043,dark,1],[.013,wood,.988]])
      box(c,x,h+dy,0,w*f,.047,d*f);
    for(const s of [-1,1]){
      const a=x+s*(w/2-.143);
      for(const t of [-1,1]){
        const z=t*(d/2-.113);
        box(dark,a,h/2,z,.102,h,.102);box(brass,a,.092,z,.112,.071,.112);
        box(red,a,.042,z,.139,.078,.139);
        line(wood,a,h-.404,z,a-s*.242,h-.141,z,.041);
      }
      box(wood,a,.242,0,.076,.077,d-.18);
    }
  }
  // Seven silk strings on a waisted lacquered soundboard. Thirteen shell inlays.
  stand(-7,2.59,.867,.918);
  box(jade,-7,.911,0,2.335,.026,.712);
  for(const z of [-.321,.321])box(gold,-7,.929,z,2.264,.009,.016);
  const outline=new T.Shape();
  outline.moveTo(-1.07,-.147);outline.lineTo(-.88,-.152);
  outline.bezierCurveTo(-.832,-.087,-.71,-.117,-.614,-.15);
  outline.lineTo(.44,-.193);outline.bezierCurveTo(.527,-.115,.64,-.14,.691,-.199);
  outline.lineTo(1.043,-.217);outline.lineTo(1.043,.217);outline.lineTo(.691,.199);
  outline.bezierCurveTo(.64,.14,.527,.115,.44,.193);outline.lineTo(-.614,.15);
  outline.bezierCurveTo(-.71,.117,-.832,.087,-.88,.152);outline.lineTo(-1.07,.147);outline.closePath();
  const board=new T.ExtrudeGeometry(outline,{depth:.092,bevelThickness:.022,bevelSize:.02,bevelSegments:2,curveSegments:6});
  dest.add(board,0x331517,-7,.965,0,1,1,1,rot(v(1,0,0),-PI/2));
  for(const s of [-1,1])box(brass,-7+s*.941,1.098,0,.036,.039,.286);
  for(let i=-3;i<=3;i++){
    const z=i*.029;
    line(0xffdb9e,-7.954,1.122,z*.72,-6.054,1.122,z,.0048);
    line(gold,-6.054,1.122,z,-5.944,.965,z,.006);
    oval(gold,-5.94,.959,z,.014,.026,.014);
  }
  for(let i=0;i<13;i++)post(0xfff4c9,-7.806+i*.136,1.08,-.115-i*.003,.013,.011);
  // Barrel drum on an x-frame with brass tacks and two beaters.
  for(const t of [-1,1]){
    const z=t*.406;
    for(const s of [-1,1]){
      line(red,7+s*.727,.089,z,7-s*.698,1.202,z,.079);
      oval(gold,7+s*.698,1.202,z,.093);
    }
    box(dark,7,.069,z,1.784,.136,.278);oval(brass,7,.66,z+t*.065,.09);
  }
  const barrel=new T.LatheGeometry([[-.49,.596],[-.39,.66],[-.195,.72],[0,.737],[.195,.72],
    [.39,.66],[.49,.596]].map(([a,r])=>new T.Vector2(r,a)),40);
  dest.add(barrel,0xaf291f,7,1.575,0,1,1,1,forward);
  for(const s of [-1,1]){
    dest.add(pole,0xf2ca86,7,1.575,s*.494,.606,.028,.606,forward);
    hoop(brass,7,1.575,s*.48,.591);
    for(const [r,c] of [[.49,red],[.432,brass],[.192,wood],[.147,red]]){
      dest.add(new T.TorusGeometry(r,.012,4,42),c,7,1.575,s*.513,1,1,1);
    }
    for(let i=0;i<28;i++){
      const a=i*PI/14;
      oval(light,7+.661*cos(a),1.575+.661*sin(a),s*.377,.027);
      if(i%2===0)oval(i%4?brass:red,7+.299*cos(a),1.575+.299*sin(a),s*.513,.049,.118,.011,rot(zAxis,a-1.28));
    }
    hoop(gold,7+s*.741,1.436,0,.121,rot(up,PI/2));
    line(wood,7+s*.672,.085,.645,7-s*.11,.148,.539,.027);
    oval(red,7-s*.11,.148,.539,.069);
  }
  // Matching side stands with bundles of bamboo pipes.
  for(const s of [-1,1]){
    const x=12.65*s;
    stand(x,1.319,.842,.776);
    box(dark,x,.914,0,1.092,.073,.469);
    for(let i=-6;i<=6;i++){
      const h=1.139+.52*cos(i*.433)+.032*i*s;
      const a=x+i*.077;
      post(i%3?0xd29543:gold,a,.946+h/2,0,.036,h);
      post(dark,a,.947+h,0,.027,.005);
      for(const y of [1.044,h+.921])post(brass,a,y,0,.041,.021);
    }
    for(const y of [1.162,1.346])for(const d of [-1,1])box(red,x,y,d*.05,1.036,.063,.051);
    for(const t of [-1,1])tassel(x+t*.498,1.316,.088,.62);
  }
  still.finish('鎏金钟架、琴案与鼓乐陈设');
  function update(dt){
    for(const bell of bells){
      if(bell.t>=3.6)continue;
      const t=bell.t=Math.min(3.6,bell.t+dt);
      const decay=t<3.6?Math.exp(-1.91*t):0;
      bell.mesh.rotation.x=.173*decay*sin(11.1*t);
      bell.mesh.rotation.z=.085*decay*sin(8.7*t);
      bell.mesh.material.emissive.setRGB(.008+decay*.83,.004+decay*.335,.002+decay*.043);
    }
  }
  return {strike(i){if(bells[i]){bells[i].t=0;update(0)}},update};
}
