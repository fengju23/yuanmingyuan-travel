// Furniture is in the local floor coordinates of the original main hall and
// two angled cottages. Keep the central doorway and round window unobstructed.
function furnishTianHalls(T,room,which,depth=1,scroll=null){
  const {sin,cos,PI}=Math,tau=PI*2,main=which===0,pine=which===1;
  const x0=main?4.75:3.34,z0=main?0:-.38;
  const plank=[0x683024,0x4c2b1d,0x6b3723][which],edge=[0xa04c31,0x825237,0x9b5e37][which];
  const dark=0x381b14,ink=0x21191a,gold=0xe7b869,bronze=0xad7849,cinnabar=0x9b3224;
  const silk=[0x195357,0x364e42,0x2d6357][which],trim=[0x5e9684,0x849967,0x8bb193][which];
  const ivory=0xffefcc,jade=0x89bbaa,blue=0x234e75;
  const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0),p=V(),n=V(),rgb=new T.Color();
  const turn=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const rx=a=>turn(V(1,0,0),a),ry=a=>turn(up,a),rz=a=>turn(V(0,0,1),a),zero=new T.Quaternion();
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,8);
  const bead=new T.SphereGeometry(1,8,5),hoop=new T.TorusGeometry(1,.067,5,24);
  // One static batch for the shell and furniture, one for illuminated lantern paper.
  function batch(){
    const xyz=[],normals=[],colors=[],ids=[];
    function add(g,c,x,y,z,w,h,d,q=zero){
      const first=xyz.length/3,{position,normal}=g.attributes;
      rgb.set(c);
      for(let j=0;j<position.count;j++){
        p.fromBufferAttribute(position,j);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
        n.fromBufferAttribute(normal,j);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
        xyz.push(x+p.x,y+p.y,z+p.z);normals.push(n.x,n.y,n.z);colors.push(rgb.r,rgb.g,rgb.b);
      }
      for(const i of g.index.array)ids.push(first+i);
    }
    function finish(name,material){
      const g=new T.BufferGeometry();
      for(const [key,data] of [['position',xyz],['normal',normals],['color',colors]])
        g.setAttribute(key,new T.Float32BufferAttribute(data,3));
      g.setIndex(ids);g.computeBoundingSphere();
      const obj=new T.Mesh(g,material);obj.name=name;obj.receiveShadow=true;room.add(obj);
    }
    return {add,finish};
  }
  const body=batch(),paper=batch();
  const box=(...args)=>body.add(cube,...args);
  const post=(c,x,y,z,r,h)=>body.add(tube,c,x,y,z,r,h,r);
  const ball=(c,x,y,z,w,h=w,d=w,q)=>body.add(bead,c,x,y,z,w,h,d,q);
  const ring=(c,x,y,z,r,q)=>body.add(hoop,c,x,y,z,r,r,r,q);
  function rod(c,x,y,z,a,b,f,r){
    const v=V(a-x,b-y,f-z);
    body.add(tube,c,(x+a)/2,(y+b)/2,(z+f)/2,r,v.length(),r,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function pot(c,x,y,z,k,profile){
    const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),16);
    body.add(g,c,x,y,z,k,k,k);g.dispose();
  }

  // Wall scrolls, handscroll and fan use different regions of the same four-season atlas.
  const pos=[],uv=[],faces=[];
  function corner(x,y,z,i,u,v){
    pos.push(x,y,z);uv.push((i%2+.012+.976*u)/2,1-(Math.floor(i/2)+.012+.976*v)/2);
  }
  function picture(i,x,y,z,w,h,flat=false){
    const b=pos.length/3;
    for(const [u,v] of [[0,0],[0,1],[1,1],[1,0]]){
      const a=(.5-v)*h;
      corner(x+(u-.5)*w,y+(flat?0:a),z-(flat?a:0),i,u,v);
    }
    faces.push(b,b+1,b+2,b,b+2,b+3);
  }
  function lantern(x,y,z,ceiling){
    rod(bronze,x,ceiling,z,x,y+.26,z,.013);
    paper.add(tube,pine?0xffdb96:0xffb35d,x,y,z,.178,.426,.178);
    for(const s of [-1,1]){
      post(plank,x,y+.228*s,z,.205,.044);post(gold,x,y+.205*s,z,.188,.013);
      post(bronze,x,y+.263*s,z,.125,.041);
    }
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      post(edge,x+.178*cos(a),y,z+.178*sin(a),.009,.413);
    }
    ball(jade,x,y-.322,z,.042,.061,.042);
    for(let j=-2;j<=2;j++)rod(j===0?gold:cinnabar,x,y-.365,z,x+j*.021,y-.562+.017*Math.abs(j),z,.013);
  }
  function trimRoom(){
    const w=main?8.16:4.75,d=(main?2.59:2.07)*depth,h=main?3.81:3.078;
    box(dark,0,h,0,2*w,.121,2*d);
    // Grey square paving with narrow seams. Slight changes of tone make the
    // strip of light at an open door visible without another shadow map.
    const nx=main?20:12,nz=main?6:5,dx=w*2/nx,dz=d*2/nz;
    const stone=[0x817c70,0x969080,0xaaa292,0xbdb4a2,0xcec3b0];
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=(i+.5)*dx-w,v=(j+.5)*dz-d;
      const daylight=3.25*Math.exp(-.33*u*u)+.62*cos(i*3+j*4);
      const k=Math.max(0,Math.min(4,Math.round(.62+daylight)));
      box(stone[k],u,.002,v,dx-.012,.011,dz-.012);
    }
    const step=main?1.59:1.47;
    for(let i=main?-5:-3;i<=(main?5:3);i++){
      box(plank,i*step,h-.139,0,.142,.18,2*d);
      box(silk,i*step,h-.239,0,.17,.077,2*d);
      for(const s of [-1,1])box(gold,i*step,h-.24,s*(d-.482),.174,.083,.053);
    }
    for(const s of [-1,1]){
      const x=x0*s,half=main?3.19:1.358;
      // Amber clerestory panels on the two gable walls.
      box(plank,s*(w+.045),h/2,0,.084,h,2*d);
      box(pine?0xdfbb85:0xf2d5a4,s*(w-.012),h*.547,0,.045,h*.573,2*d-.22);
      for(let j=-6;j<=6;j++)box(edge,s*(w-.06),h*.547,j*d/7,.069,h*.587,.033);
      for(const f of [.25,.34,.55,.76,.84])box(plank,s*(w-.064),h*f,0,.088,.058,2*d);
      for(const t of [-1,1]){
        box(plank,x,.314,t*d,2*half,.607,.075);box(edge,x,.627,t*d,2*half,.074,.107);
        for(const i of [-1,1]){
          const a=x+i*(half-.067);
          box(edge,a,.336,t*(d-.05),.065,.608,.072);
          box(bronze,a,.589,t*(d-.08),.07,.022,.041);
        }
        box(silk,x,.138,t*(d-.044),2*half,.083,.063);
        box(bronze,x,.531,t*(d-.044),2*half,.023,.066);
        box(silk,x,h-.347,t*d,2*half,.276,.2);box(gold,x,h-.461,t*d,2*half,.022,.218);
      }
      const span=main?3.05:2.073,cy=main?1.96:1.707;
      const ph=span/1.5,sh=ph+.401;
      box(silk,x,cy,-d+.041,span+.269,sh,.07);
      box(gold,x,cy,-d+.085,span+.047,ph+.047,.032);
      picture((s<0?0:1)+[0,2,0][which],x,cy,-d+.109,span,ph);
      for(const t of [-1,1]){
        rod(dark,x-span*.5-.212,cy+t*sh/2,-d+.084,x+span*.5+.212,cy+t*sh/2,-d+.084,.038);
        ball(gold,x+t*(span*.5+.218),cy-sh/2,-d+.084,.052);
      }
      lantern(s*(w-.632),h-.68,d-.482,h);
      // Bordered floor brocade leaves the central stone runner free.
      const width=main?3.85:2.64,depth=main?2.36:1.96;
      box(silk,x,.013,z0,width,.023,depth);
      box(0x1c3332,x,.026,z0,width-.492,.007,depth-.788);
      for(const t of [-1,1]){
        box(gold,x+t*(width/2-.096),.028,z0,.019,.006,depth-.19);
        box(gold,x,.028,z0+t*(depth/2-.096),width-.19,.006,.019);
        for(let k=-4;k<=4;k++)box(k%2?trim:bronze,x+k*width*.094,.03,z0+t*(depth/2-.254),.119,.006,.119,ry(PI/4));
      }
    }
  }
  function table(x,h,w,d){
    box(dark,x,h-.116,z0,w-.132,.085,d-.104);
    box(plank,x,h-.048,z0,w,.096,d);box(bronze,x,h-.079,z0,w+.012,.012,d+.012);
    box(edge,x,h-.009,z0,w-.02,.02,d-.021);box(silk,x,h+.005,z0,w-.16,.009,d-.113);
    for(const s of [-1,1]){
      const a=x+s*(w/2-.151);
      box(plank,a,.237,z0,.068,.064,d-.222);
      box(gold,x,h+.012,z0+s*(d/2-.081),w-.224,.004,.009);
      for(const t of [-1,1]){
        const z=z0+t*(d/2-.131);
        box(plank,a,h*.448,z,.095,h*.889,.095);box(dark,a,.078,z,.112,.114,.112);
        box(bronze,a,.134,z,.113,.022,.113);
        box(edge,a-s*.117,h-.183,z,.289,.051,.073);
        box(edge,a-s*.101,h-.302,z,.193,.042,.066);
        for(const j of [.057,.191])box(plank,a-s*j,h-.234,z,.033,.139,.071);
        box(gold,a-s*.124,h-.238,z,.043,.043,.076,rz(PI/4));
      }
    }
    return h+.014;
  }
  function vase(x,y,z,k,c,band){
    pot(c,x,y,z,k,[[0,0],[.128,0],[.129,.044],[.088,.063],[.187,.186],[.221,.336],
      [.199,.419],[.127,.467],[.078,.512],[.065,.683],[.119,.74],[.121,.766],[.09,.766],[.057,.689],[.057,.632],[0,.622]]);
    for(const [h,r] of [[.037,.13],[.437,.175],[.649,.071],[.748,.122]])ring(band,x,y+h*k,z,r*k,rx(PI/2));
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      ball(band,x+sin(a)*.212*k,y+.309*k,z+cos(a)*.212*k,.041*k,.086*k,.013*k,ry(a).multiply(rz(.39)));
    }
  }
  function books(x,y,z,count){
    for(let i=0;i<count;i++){
      const a=x+sin(i*3.72)*.031,b=y+.062*i,c=[blue,plank,silk][i%3];
      box(c,a,b+.03,z,.494,.06,.335);box(ivory,a+.012,b+.03,z,.468,.041,.34);
      box(c,a-.221,b+.029,z,.051,.061,.344);box(ivory,a+.173,b+.062,z,.064,.004,.213);
      for(let j=-1;j<=1;j++)box(gold,a-.218,b+.056,z+j*.092,.058,.018,.01);
    }
  }
  function scrollDesk(x){
    const y=table(x,.808,3.113,1.239);
    box(0xcba469,x,y+.023,0,1.96,.044,.936);
    box(ivory,x,y+.046,0,1.634,.01,.858);if(scroll){
        const width=scroll.map.isCanvasTexture?1.17:1.56;
        const paper=new T.Mesh(new T.PlaneGeometry(width,.78),scroll);
        paper.rotation.x=-PI/2;paper.position.set(x,y+.055,0);room.add(paper);
      }else picture(2,x,y+.053,0,1.422,.796,true);
    for(const s of [-1,1]){
      const a=x+s*.963;
      rod(0xdab17a,a,y+.09,-.47,a,y+.09,.47,.09);
      for(const t of [-1,1]){
        rod(dark,a,y+.09,t*.47,a,y+.09,t*.556,.053);
        rod(gold,a,y+.09,t*.532,a,y+.09,t*.554,.056);
      }
      box(jade,x+s*.766,y+.079,0,.082,.051,.616);
      for(const t of [-1,1])box(gold,x+s*.766,y+.081,t*.226,.086,.058,.027);
    }
    const a=x-1.231;
    post(plank,a,y+.162,-.212,.127,.324);post(ink,a,y+.327,-.212,.116,.007);
    for(const b of [.033,.292])post(bronze,a,y+b,-.212,.131,.022);
    for(let j=-2;j<=2;j++){
      const px=a+j*.081,py=y+.681+.063*cos(3*j),pz=-.226+.132*sin(j*2);
      rod(0xdf9e57,a+j*.033,y+.316,-.212,px,py,pz,.016);
      ball(ink,px,py,pz,.022,.041,.022);
    }
    box(ink,a,y+.033,.22,.345,.066,.457);
    ball(0x474041,a,y+.082,.22,.147,.024,.181);ball(ink,a,y+.104,.214,.103,.009,.122);
    box(cinnabar,x+1.21,y+.079,-.091,.218,.158,.218);
    box(bronze,x+1.21,y+.15,-.091,.226,.024,.226);ring(jade,x+1.21,y+.221,-.091,.089);
    post(ivory,x+1.23,y+.039,.25,.158,.078);post(cinnabar,x+1.23,y+.081,.25,.13,.014);
  }
  function cabinet(x){
    const h=table(x,.569,3.092,.914);
    for(const s of [-1,1]){
      for(const t of [-1,1])box(plank,x+s*1.478,1.548,t*.311,.073,1.983,.072);
      box(plank,x+s*.735,1.544,0,.065,1.943,.632);
      const a=x+s*1.106;
      box(edge,a,1.488,0,.741,.078,.676);
      books(a,h,0,s<0?5:3);vase(a,1.528,0,s<0?.929:1.1,s<0?ivory:0x487685,s<0?blue:gold);
    }
    box(plank,x,2.546,0,3.098,.087,.771);box(bronze,x,2.597,0,3.146,.019,.789);
    ring(edge,x,1.552,0,.693);ring(bronze,x,1.552,0,.623);
    box(plank,x,.984,0,.785,.175,.523);box(bronze,x,1.078,0,.742,.018,.512);
    vase(x,1.088,0,1.236,jade,0x35666b);
  }
  function qin(x){
    const y=table(x,.835,2.282,.949);
    // Seven taut strings across a cambered lacquer body. The shoulder narrows
    // twice towards the tail. Pearl markers follow the harmonic divisions.
    const shape=new T.Shape(),profile=[[-.92,.123],[-.73,.145],[-.65,.114],[-.59,.154],
      [.34,.201],[.39,.17],[.568,.172],[.613,.217],[.922,.217]];
    shape.moveTo(-.92,-.123);
    for(const [a,d] of profile)shape.lineTo(a,d);
    for(const [a,d] of profile.slice().reverse())shape.lineTo(a,-d);
    shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:.068,bevelThickness:.018,bevelSize:.011,bevelSegments:2});
    // Three.js returns non-indexed triangles for bevelled extrusions.
    g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    body.add(g,0x341a19,x,y+.052,z0,1,1,1,rx(-PI/2));g.dispose();
    for(const s of [-1,1]){
      box(dark,x+s*.624,y+.018,z0,.111,.036,.249);
      box(bronze,x+s*.819,y+.148,z0,.037,.027,s<0?.252:.434);
    }
    for(let i=-3;i<=3;i++){
      rod(ivory,x-.818,y+.166,z0+i*.025,x+.816,y+.166,z0+i*.045,.0038);
      ball(bronze,x+.866,y+.08,z0+i*.045,.029);
    }
    for(const f of [1/8,1/6,1/5,1/4,1/3,2/5,1/2,3/5,2/3,3/4,4/5,5/6,7/8])
      ball(ivory,x-.819+f*1.638,y+.14,z0-.097-.066*f,.013,.006,.013);
  }
  function bonsai(x){
    const y=table(x,.842,2.222,.986);
    box(plank,x,y+.065,z0,1.279,.126,.596);box(bronze,x,y+.132,z0,1.241,.014,.584);
    box(0x426e67,x,y+.234,z0,1.196,.202,.526);
    box(jade,x,y+.347,z0,1.239,.057,.55);box(0x505937,x,y+.377,z0,1.166,.014,.486);
    for(const s of [-1,1])ball(0x879271,x+s*.343,y+.4,z0+s*.046,.163,.103,.154);
    const branch=(x1,h1,x2,h2,r)=>rod(0x583821,x+x1,y+h1,z0,x+x2,y+h2,z0,r);
    branch(.153,.371,-.182,.785,.071);branch(-.182,.785,.177,1.006,.048);branch(.177,1.006,.041,1.312,.033);
    for(const [a,h,u,v,r] of [[-.155,.771,-.593,.816,.386],[.158,1.003,.532,1.087,.337],
      [.064,1.239,-.292,1.141,.245],[.036,1.313,.103,1.414,.358]]){
      branch(a,h,u,v,.026);
      for(let j=0;j<9;j++){
        const angle=j*2.4;
        ball([0x23523c,0x426442,0x648244][j%3],x+u+r*.64*cos(angle),y+v+.064+.047*(j%3),
          z0+.111*sin(angle),r*.495,.082,.141,rz(.111*sin(angle)));
      }
    }
  }
  function bamboo(x){
    const y=table(x,.888,2.267,.931);
    vase(x,y,z0,1.074,ivory,blue);
    for(const [a,h,s] of [[-.534,1.521,-1],[-.174,1.982,1],[.367,1.855,1]]){
      for(let i=0;i<4;i++){
        const u=x+a*i/4,v=y+.76+(h-.76)*i/4,w=x+a*(i+1)/4,b=y+.76+(h-.76)*(i+1)/4;
        rod(0x60753f,u,v,z0,w,b,z0,.013);
        ball(0x354629,w,b,z0,.021,.014,.022);
        if(!i)continue;
        const side=i===2?-s:s,f=w+.236*side;
        rod(0x55783b,w,b,z0,f,b+.116,z0,.009);
        for(let j=-2;j<=2;j++){
          const r=side*(.437+j*.391);
          ball([0x2e6449,0x66843d,0x4f7948][(j+2)%3],f+side*.132*cos(r),b+.126-.132*side*sin(r),
            z0+j*.029,.178,.029,.043,rz(-r).multiply(ry(j*.15)));
        }
      }
    }
    vase(x-.776,y,z0,.672,jade,0x3c6961);vase(x+.737,y,z0+.043,.526,0x2f6574,gold);
  }
  function fan(x){
    const y=table(x,.755,2.273,.945);
    box(plank,x,y+.061,z0,1.05,.121,.446);box(bronze,x,y+.131,z0,1.084,.024,.451);
    const h=y+.263;
    post(dark,x,y+.227,z0,.066,.203);ball(gold,x,h,z0+.021,.057);
    // Pleats fold in depth. Map the summer garden continuously across the fan.
    for(let j=0;j<=24;j++){
      const a=(j-12)*.096,t=z0+(j%2?.021:-.022),b=pos.length/3;
      for(const r of [.361,1.023]){
        const u=r*sin(a),v=r*cos(a);
        corner(x+u,h+v,t,1,.5+u*.511,.99-v*.898);
      }
      if(j)faces.push(b-2,b-1,b,b,b-1,b+1);
      if(!(j%2))rod(j===0||j===24?dark:bronze,x,h,z0,x+1.024*sin(a),h+1.024*cos(a),t,.013);
    }
    books(x-.712,y,z0+.104,3);vase(x+.779,y,z0,.482,ivory,blue);
  }
  trimRoom();
  if(main){scrollDesk(-x0);cabinet(x0)}
  else if(pine){qin(-x0);bonsai(x0)}
  else{bamboo(-x0);fan(x0)}
  const finish=new T.MeshPhongMaterial({vertexColors:true,specular:0x30251e,shininess:23,emissive:0x291911});
  const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff8c34});
  body.finish(['天然图画 · 长卷与博古格','听松轩 · 七弦古琴与盆松','映竹斋 · 瓶竹与折扇'][which],finish);
  paper.finish('八角纱灯',glow);
  for(const g of [cube,tube,bead,hoop])g.dispose();

  // The print studio has already loaded this image. Share a single GPU copy.
  function mount(){
    if(!furnishTianHalls.map){
      const map=new T.Texture(hallPrintImage);map.colorSpace=T.SRGBColorSpace;
      map.anisotropy=4;map.needsUpdate=true;furnishTianHalls.map=map;
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);
    const art=new T.Mesh(g,new T.MeshBasicMaterial({map:furnishTianHalls.map,side:T.DoubleSide,color:0xf1ddbe}));
    art.name='山水四印 · 画心';room.add(art);
  }
  if(hallPrintImage.naturalWidth)mount();else hallPrintImage.addEventListener('load',mount,{once:true});
  return (time,night=0)=>{
    glow.emissiveIntensity=.143+night*(.834+.037*sin(time*2.23+which));
    finish.emissiveIntensity=.21+night*.792;
  };
}
