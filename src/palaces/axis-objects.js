// Original teaching displays for the three halls. Floor level is local y = 0.
function furnishAxis(T,root,index){
  const {sin,cos,PI}=Math;
  const gold=0xe0a858,light=0xffdd8e,brass=0xae6935,black=0x251612;
  const wood=[0x5c2820,0x602019,0x482718][index],edge=[0x934634,0x9a3927,0x7c4829][index];
  const teal=0x1f5052,celadon=0x89b9a0,jade=0x41786b,white=0xfff3db,blue=0x254d7f,red=0xab3025;
  const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const rx=a=>new T.Quaternion().setFromAxisAngle(V(1,0,0),a);
  const ry=a=>new T.Quaternion().setFromAxisAngle(up,a);
  const rz=a=>new T.Quaternion().setFromAxisAngle(V(0,0,1),a);
  const unit=new T.Quaternion(),color=new T.Color(),p=V(),n=V();
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,14);
  const taper=new T.CylinderGeometry(.04,1,1,10),orb=new T.SphereGeometry(1,10,7);
  const hoop=new T.TorusGeometry(1,.085,5,24);
  // Furniture, vessels, inlays and fine details share a single indexed mesh.
  const pos=[],norm=[],rgb=[],ids=[];
  function part(g,c,x,y,z,w,h,d,q=unit){
    const {position,normal}=g.attributes,base=pos.length/3;
    color.set(c);
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
      n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
      pos.push(x+p.x,y+p.y,z+p.z);norm.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b);
    }
    for(const i of g.index.array)ids.push(base+i);
  }
  function box(...args){part(cube,...args)}
  function ball(c,x,y,z,w,h=w,d=w,q){part(orb,c,x,y,z,w,h,d,q)}
  function post(c,x,y,z,r,h,d=r,q){part(tube,c,x,y,z,r,h,d,q)}
  function ring(c,x,y,z,r,q){part(hoop,c,x,y,z,r,r,r,q)}
  function bar(c,x,y,z,a,b,f,r,pointed=false){
    const v=V(a-x,b-y,f-z);
    part(pointed?taper:tube,c,(a+x)*.5,(b+y)*.5,(f+z)*.5,r,v.length(),r,new T.Quaternion().setFromUnitVectors(up,v.normalize()));
  }
  function vessel(c,x,y,z,k,profile){
    const g=new T.LatheGeometry(profile.map(t=>new T.Vector2(...t)),24);
    part(g,c,x,y,z,k,k,k);
  }
  function fret(x,y,z,s,w,d){
    // Small pierced, stepped corner spandrel.
    box(edge,x+s*w*.45,y,z,w,.036,d);
    box(edge,x+s*w*.20,y-.08,z,.033,.168,d);
    box(edge,x+s*w*.43,y-.116,z,w*.51,.034,d);
    box(edge,x+s*w*.68,y-.069,z,.036,.119,d);
    box(gold,x+s*w*.44,y-.057,z,.054,.057,d+.006,rz(PI/4));
  }
  function table(x,z,w,d,h){
    const r=w*.5-.153,f=d*.5-.128;
    box(wood,x,h-.045,z,w,.09,d);
    box(brass,x,h-.073,z,w+.002,.012,d+.002);
    box(edge,x,h-.012,z,w-.022,.024,d-.022);
    box(black,x,h-.113,z,w-.135,.046,d-.121);
    box(wood,x,h-.155,z,w-.071,.063,d-.074);
    for(const s of [-1,1]){
      const a=x+s*r;
      box(wood,a,h*.273,z,.069,.063,f*2);
      for(const t of [-1,1]){
        const b=z+t*f;
        box(wood,a,(h-.16)/2,b,.116,h-.16,.116);
        box(edge,a,h*.393,b+.059*t,.078,h*.48,.007);
        box(brass,a,.106,b,.122,.043,.122);
        box(black,a,.045,b,.136,.09,.136);
        fret(a,h-.197,b,-s,.297,.072);
        fret(a+s*.01,h-.203,b,-s,.156,.038);
        ball(gold,a,h-.183,b+t*.058,.027,.027,.009);
      }
    }
  }
  function stack(x,y,z,count,k){
    for(let i=0;i<count;i++){
      const c=[teal,blue,red,wood][i%4],a=x+sin(i*4.2)*.034,b=y+k*i*.052;
      box(c,a,b+.026*k,z,.477*k,.052*k,.303*k);
      box(0xf2d9ab,a+.012*k,b+.026*k,z,.461*k,.036*k,.307*k);
      box(c,a-.218*k,b+.026*k,z,.043*k,.047*k,.31*k);
      for(let j=-2;j<=2;j++)box(white,a-.218*k,b+.044*k,z+j*.057*k,.045*k,.021*k,.006*k);
      box(white,a+.15*k,b+.053*k,z-.031*k,.06*k,.004*k,.182*k);
    }
  }
  function brush(x,y,z,a,b,d,k=1){
    bar(0xb76d2f,x,y,z,a,b,d,.014*k);
    const u=V(a-x,b-y,d-z).normalize();
    function section(c,f,t,r,tip){
      const p=V(a,b,d).addScaledVector(u,f*k),q=V(a,b,d).addScaledVector(u,t*k);
      bar(c,p.x,p.y,p.z,q.x,q.y,q.z,r*k,tip);
    }
    section(black,-.07,.011,.019);section(gold,-.052,-.044,.02);
    section(white,.011,.095,.018,true);section(0x212222,.057,.102,.009,true);
    ball(black,x,y,z,.016*k);
  }
  function pigment(x,y,z,k,c){
    vessel(white,x,y,z,k,[[0,0],[.092,0],[.119,.03],[.124,.074],[.111,.083],[.106,.067],[0,.067]]);
    post(c,x,y+.071*k,z,.107*k,.011*k);
    ring(blue,x,y+.066*k,z,.118*k,rx(PI/2));
    ring(blue,x,y+.038*k,z,.113*k,rx(PI/2));
  }
  function seal(x,y,z,k,c){
    box(c,x,y+.057*k,z,.148*k,.113*k,.148*k);
    box(brass,x,y+.113*k,z,.155*k,.02*k,.155*k);
    box(red,x,y+.011*k,z,.15*k,.018*k,.15*k);
    ball(c,x,y+.159*k,z,.064*k,.06*k,.05*k);
    ring(gold,x,y+.208*k,z,.043*k);
    box(gold,x,y+.062*k,z+.075*k,.047*k,.047*k,.003*k,rz(PI/4));
  }
  const A=-4.75,B=4.75;
  table(A,0,2.998,1.048,.97);
  box(index===0?teal:index===1?0x392621:0x577668,A,.974,0,2.807,.008,.953);
  for(const s of [-1,1]){
    box(gold,A,.979,s*.444,2.751,.002,.009);
    box(gold,A+1.372*s,.979,0,.009,.002,.893);
  }
  if(index===0){
    // Writing desk. The sheet stays blank for the player's first brushwork.
    box(0xd4b179,A,1.002,0,1.296,.043,.806);
    box(white,A,1.026,0,1.298,.008,.801);
    for(const s of [-1,1]){
      box(0x94b798,A+s*.553,1.051,0,.061,.04,.503);
      for(const z of [-.203,.203])box(gold,A+s*.553,1.053,z,.064,.042,.024);
    }
    const x=A-.99;
    box(0x2a2225,x,1.021,.152,.427,.079,.442);
    box(0x53423b,x,1.067,.152,.389,.017,.411);
    post(0x312f30,x,1.077,.124,.169,.009,.182);
    post(0x11171b,x,1.085,.076,.135,.008,.117);
    box(0x171718,x,1.095,.267,.258,.042,.041,ry(-.07));
    post(jade,x,1.122,-.242,.127,.286);
    post(black,x,1.267,-.242,.105,.006);
    for(const y of [1.012,1.224,1.264])post(gold,x,y,-.242,.13,.012);
    for(let i=-2;i<=2;i++)brush(x+i*.019,1.242,-.242,x+i*.073,1.587+.052*cos(i*3),-.254+sin(i*2.1)*.108,.87);
    pigment(A+1.167,.98,.176,1.34,red);seal(A+1.104,.98,-.148,1.16,celadon);
    for(let i=-1;i<=1;i++)ball(white,A+.819,1.014,.097+.059*i,.037,i===0?.045:.079,.039);
    brush(A+.854,1.093,-.267,A+.805,1.058,.284);
  }else if(index===1){
    box(0xa46334,A,1.027,0,1.388,.094,.747);
    box(0x633724,A,1.079,0,1.336,.017,.704);
    for(const s of [-1,1]){
      box(0xc18948,A+.638*s,1.096,0,.017,.019,.66);
      box(0xc18948,A,1.096,.315*s,1.292,.019,.016);
    }
    for(let j=-1;j<=1;j++)pigment(A-.927,.98,j*.281,1.036,[0x15171a,jade,red][j+1]);
    seal(A+.925,.98,.228,1.41,0x8c3826);seal(A+1.172,.98,.214,1.173,celadon);
    stack(A+1.021,.98,-.199,3,.977);
    for(const x of [A-1.268,A-1.174]){
      bar(wood,x,1.003,-.318,x,1.003,.051,.032);
      bar(gold,x,1.003,.016,x,1.003,.058,.036);
      box(0xada392,x,1.002,.154,.036,.022,.192);
    }
  }else{
    box(0xb99a62,A,.998,0,1.468,.036,.787);
    box(white,A,1.019,0,1.302,.006,.594);
    for(const s of [-1,1]){
      const x=A+s*.726;
      post(0xd7ba85,x,1.069,0,.095,.793,.095,rx(PI/2));
      for(const t of [-1,1]){
        post(wood,x,1.069,t*.422,.048,.067,.048,rx(PI/2));
        post(brass,x,1.069,t*.449,.055,.017,.055,rx(PI/2));
        post(light,x,1.069,t*.394,.096,.012,.096,rx(PI/2));
      }
    }
    pigment(A-1.125,.98,-.163,1.37,0xffedbb);
    box(0xe8bb77,A-1.125,1.014,.22,.282,.059,.144);
    box(0x74371f,A-1.125,1.016,.159,.297,.068,.071);
    bar(wood,A-1.125,1.025,.136,A-1.125,1.031,-.054,.027);
    for(let i=0;i<12;i++)box(0xf7e6bd,A-1.248+i*.022,1.014,.279,.013,.051,.07);
    box(0xd9b567,A+1.261,1.006,0,.083,.049,.787);
    for(let i=0;i<23;i++)box(wood,A+1.242,1.032,-.343+i*.031,.022+(i%5===0?.036:0),.003,.004);
    brush(A+.964,1.002,-.316,A+1.063,1.007,.221);
  }
  function porcelain(x,y,z,k,c,accent){
    vessel(c,x,y,z,k,[[0,0],[.135,0],[.14,.043],[.095,.068],[.145,.109],[.207,.231],[.209,.318],
      [.181,.371],[.124,.412],[.077,.443],[.064,.535],[.087,.601],[.112,.624],[.11,.649],[.089,.649],
      [.071,.611],[.057,.539],[.081,.439],[0,.414]]);
    for(const [a,r] of [[.036,.132],[.122,.145],[.38,.164],[.585,.081],[.641,.108]])
      ring(accent,x,y+a*k,z,r*k,rx(PI/2));
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      ball(accent,x+sin(a)*.204*k,y+.261*k,z+cos(a)*.204*k,.029*k,.077*k,.011*k,ry(a).multiply(rz(.374)));
    }
  }
  function cabinet(){
    const W=3.017;
    box(wood,B,.356,0,W,.442,.596);
    for(let i=-1;i<=1;i++)for(const s of [-1,1]){
      const x=B+i*.966,z=s*.313;
      box(edge,x,.347,z,.902,.347,.053);
      box(wood,x,.347,z+.033*s,.847,.281,.026);
      box(brass,x,.347,z+.049*s,.126,.126,.011,rz(PI/4));
      ring(gold,x,.304,z+.071*s,.055);
    }
    for(const s of [-1,1]){
      for(const t of [-1,1])box(black,B+s*1.368,.085,t*.221,.119,.17,.118);
      box(wood,B+s*1.478,1.671,0,.073,2.223,.596);
      for(const t of [-1,1])for(const h of [1.373,2.038,2.764])fret(B+s*1.442,h,t*.266,-s,.25,.042);
    }
    for(const y of [.598,1.391,2.078,2.814]){
      box(wood,B,y,0,W,.074,.627);
      for(const s of [-1,1])box(brass,B,y+.016,.315*s,W,.011,.008);
    }
    box(edge,B,2.874,0,W+.152,.058,.706);
    box(wood,B,2.918,0,W+.236,.035,.739);
    for(const [y,h,a,b] of [[1.002,.744,-.639,.372],[1.735,.637,-.324,.71],[2.451,.692,-.74,.148]]){
      for(const x of [a,b])box(wood,B+x,y,0,.058,h,.59);
    }
    stack(B-1.035,.636,0,6,1.097);
    porcelain(B-.142,.636,0,1.047,white,blue);
    porcelain(B+.719,.636,0,.756,jade,gold);porcelain(B+1.131,.636,.074,.55,celadon,white);
    porcelain(B-.897,1.428,0,.84,0x638596,gold);
    stack(B+.192,1.428,0,4,.925);pigment(B+.192,1.623,0,.948,red);
    porcelain(B+1.075,1.428,0,.746,white,blue);
    porcelain(B-1.106,2.115,0,.831,celadon,jade);
    const x=B-.287;
    box(wood,x,2.164,0,.479,.091,.34);
    ring(jade,x,2.469,0,.228);ring(gold,x,2.469,0,.194);
    ball(red,x,2.469,0,.079);
    bar(brass,x,2.54,0,x,2.696,0,.009);
    for(let i=-1;i<2;i++){
      const a=B+.791+i*.285;
      post(i===0?jade:0xd8ad67,a,2.381,0,.089,.525);
      post(gold,a,2.44,0,.093,.052);
      for(const j of [-1,1])post(wood,a,2.381+.273*j,0,.071,.057);
    }
  }
  function lanterns(){
    // Openwork feet, brocade panel and a pair of ribbed pendant lanterns.
    const silk=new T.MeshPhongMaterial({color:0xffbe69,emissive:0xd75818,shininess:4});
    const shade=new T.SphereGeometry(1,16,12);
    box(wood,B,.403,0,2.037,.319,.176);
    box(wood,B,1.571,0,1.942,2.166,.136);
    box(teal,B,1.577,0,1.863,2.061,.15);
    for(const s of [-1,1]){
      const x=B+s*1.001;
      box(wood,x,.083,0,.305,.166,1.077);
      box(edge,x,.197,0,.233,.063,.925);
      box(wood,x,1.448,0,.142,2.543,.166);
      for(const t of [-1,1]){
        bar(edge,x,.192,t*.381,x,.688,0,.054);
        box(gold,x,1.568,.086*t,.012,2.173,.009);
        if(s===1)for(let i=0;i<6;i++){
          box(gold,B+(i-2.5)*.297,.406,.094*t,.132,.132,.015,rz(PI/4));
          ball(red,B+(i-2.5)*.297,.406,.106*t,.049,.049,.012);
        }
      }
      ball(gold,x,2.761,0,.077,.109,.077);
      const a=B+s*1.367;
      box(wood,B+s*1.285,2.469,0,.536,.074,.112);
      bar(edge,x,2.153,0,a,2.477,0,.039);
      bar(gold,a,2.46,0,a,2.093,0,.013);
      const globe=new T.Mesh(shade,silk);
      globe.position.set(a,1.884,0);globe.scale.set(.226,.303,.226);root.add(globe);
      for(let j=0;j<10;j++){
        const t=j*PI/5;
        for(let k=-3;k<=2;k++){
          const q=k*.432,r=q+.432;
          bar(brass,a+.229*cos(q)*sin(t),1.884+.304*sin(q),.229*cos(q)*cos(t),
            a+.229*cos(r)*sin(t),1.884+.304*sin(r),.229*cos(r)*cos(t),.007);
        }
      }
      for(const t of [-1,1]){
        post(wood,a,1.884+.293*t,0,.119,.071);
        post(gold,a,1.884+.301*t,0,.124,.012);
      }
      bar(red,a,1.559,0,a,1.383,0,.015);ball(gold,a,1.424,0,.046);
      for(let j=-2;j<=2;j++)bar(red,a+j*.024,1.076,0,a,1.411,0,.031,true);
    }
    for(const y of [.529,2.632])box(edge,B,y,0,2.277,.087,.193);
    for(const s of [-1,1]){
      box(gold,B+.849*s,1.58,0,.022,1.935,.165);
      box(gold,B,1.58+.957*s,0,1.72,.021,.165);
    }
  }
  function couch(){
    table(B,0,3.17,1.46,.517);
    box(0xbe9254,B,.546,0,2.892,.058,1.29);
    box(0xdbbb84,B,.58,0,2.809,.026,1.211);
    for(const s of [-1,1]){
      const x=B+s*1.461;
      for(const t of [-1,1]){
        post(wood,x,.733,t*.618,.047,.438);
        ball(brass,x,.956,t*.618,.064);
      }
      box(edge,x,.91,0,.082,.081,1.262);
      for(let i=-3;i<=3;i++)box(wood,x,.744,.151*i,.047,.31,.039);
      const a=B+.928*s;
      box(teal,a,.649,0,.721,.117,.927);
      box(jade,a,.711,0,.672,.033,.89);
      for(const t of [-1,1]){
        box(gold,a+.293*t,.729,0,.018,.005,.792);
        box(gold,a,.729,.399*t,.609,.005,.019);
      }
      for(let j=0;j<8;j++){
        const u=j*PI/4;
        ball(0xf0c478,a+.121*sin(u),.733,.121*cos(u),.032,.005,.078,ry(u));
      }
      post(red,B+1.245*s,.821,0,.118,.815,.118,rx(PI/2));
      for(const t of [-1,1])post(gold,B+1.245*s,.821,.33*t,.12,.034,.12,rx(PI/2));
    }
    box(wood,B,.831,-.628,2.927,.076,.096);
    for(let j=-7;j<=7;j++)box(edge,B+j*.179,.72,-.628,.041,.319,.041);
    box(wood,B,.879,0,.929,.08,.826);
    box(brass,B,.921,0,.873,.012,.759);box(teal,B,.93,0,.829,.012,.701);
    for(const s of [-1,1])for(const t of [-1,1]){
      box(wood,B+s*.345,.73,t*.283,.073,.285,.072);
      box(brass,B+s*.345,.622,t*.283,.089,.035,.083);
    }
    const potX=B+.053;
    ball(0x99432b,potX,1.042,-.095,.143,.113,.143);
    post(0x6c3023,potX,1.129,-.095,.111,.028);
    ball(0xb65230,potX,1.156,-.095,.107,.029,.107);
    ball(0x6f321e,potX,1.191,-.095,.029);
    ring(0x823120,potX+.158,1.056,-.095,.076);
    bar(0x99432b,potX-.085,1.028,-.095,potX-.192,1.073,-.095,.039);
    bar(0x99432b,potX-.192,1.073,-.095,potX-.228,1.144,-.095,.027);
    for(const s of [-1,1])pigment(B+s*.19,.941,.169,.719,0xa96226);
  }
  if(index===0)cabinet();else if(index===1)lanterns();else couch();
  const geometry=new T.BufferGeometry();
  for(const [key,arr] of [['position',pos],['normal',norm],['color',rgb]])geometry.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  geometry.setIndex(ids);geometry.computeBoundingSphere();
  const mesh=new T.Mesh(geometry,new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x322920,emissive:0x0c0703}));
  mesh.name=['笔墨与博古架','雕版与灯屏','装裱与茶榻'][index];mesh.receiveShadow=true;root.add(mesh);
  // The carved key block and the mounted painting share the same lake silhouette.
  if(!index||typeof document==='undefined')return;
  function panel(w,h,x,y,z,width,height,flat,paint){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');paint(ctx);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x493829});
    const g=new T.PlaneGeometry(width,height);
    for(const side of flat?[1]:[-1,1]){
      const plane=new T.Mesh(g,mat);plane.position.set(x,y,z*side);
      if(flat)plane.rotation.x=-PI/2;else if(side<0)plane.rotation.y=PI;
      root.add(plane);
    }
  }
  if(index===1)panel(512,640,B,1.58,.081,1.662,1.874,false,c=>{
    const bg=c.createLinearGradient(0,0,0,640);
    bg.addColorStop(0,'#0d353b');bg.addColorStop(1,'#377168');c.fillStyle=bg;c.fillRect(0,0,512,640);
    c.fillStyle='#f6d692';c.beginPath();c.arc(307,221,145,0,PI*2);c.fill();
    c.strokeStyle='#e6bd75';c.lineWidth=4;c.strokeRect(10,10,492,620);
    c.lineWidth=1.6;c.strokeRect(17,17,478,606);
    function branch(x,y,d,a,k){
      const u=x+d*cos(a),v=y+d*sin(a);
      c.strokeStyle='#36211c';c.lineWidth=2.4*k;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
      if(k>1){
        branch(u,v,d*.8,a+.316+.114*cos(x),k-1);
        branch(u,v,d*.72,a-.567+.144*sin(y),k-1);return;
      }
      for(let i=0;i<5;i++){
        const phi=i*PI*.4;
        c.fillStyle=i%2?'#f9a885':'#cc4732';c.beginPath();c.arc(u+8*cos(phi),v+8*sin(phi),6.4,0,PI*2);c.fill();
      }
      c.fillStyle='#ffd076';c.beginPath();c.arc(u,v,3.7,0,PI*2);c.fill();
    }
    branch(21,576,132,-.846,6);branch(483,418,112,-2.041,5);
  });
  const block=index===1;
  panel(768,320,A,block?1.091:1.023,0,block?1.227:1.258,.563,true,c=>{
    const ink=block?'#e0ab6a':'#374d43';
    c.fillStyle=block?'#5b331e':'#ffe9bd';c.fillRect(0,0,768,320);
    for(let j=0;j<3;j++){
      c.fillStyle=block?['#8b512d','#a8683d','#c6874d'][j]:['#b6bfac','#769d90','#426c5a'][j];
      c.beginPath();c.moveTo(0,182+j*11);
      for(let x=0;x<=768;x+=4)c.lineTo(x,87+j*41+32*sin(x*.018+2*j)+17*cos(x*.045+j)+4*cos(x*.26));
      c.lineTo(768,194+j*11);c.lineTo(0,194+j*11);c.fill();
    }
    c.fillStyle=block?ink:'#b95233';c.beginPath();c.arc(552,52,25,0,PI*2);c.fill();
    c.fillStyle=ink;
    for(let i=0;i<28;i++)c.fillRect(349+318*cos(i*1.48),226+(i*37)%82,74+15*sin(i),2);
    for(let i=0;i<5;i++)c.fillRect(294+i*39,155,6,72);
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(249+16*j,154-j*45);c.quadraticCurveTo(301,160-j*41,375,85-j*26);
      c.quadraticCurveTo(461,160-j*41,503-16*j,154-j*45);c.lineTo(469-18*j,166-j*45);
      c.lineTo(276+18*j,166-j*45);c.fill();
    }
    c.fillStyle=block?ink:'#9a352b';c.fillRect(691,246,35,39);
  });
}
