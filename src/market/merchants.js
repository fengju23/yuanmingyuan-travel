// 市井人物。以活动关节为单位合并网格，面部和襟纹沿曲面排布。
function makeMerchant(T,type,variant=0){
  const {sin,cos,sqrt,PI,abs,pow,min,max}=Math,tau=2*PI;
  const girl=type===5,woman=type===1||type===3||girl,old=type===2,porter=type===4,parasol=type===3;
  const palette=[
    [0x24595a,0x17313a,0x65ad9b,0xba412e,0xfdce98],
    [0xc0494d,0x712543,0xffb08b,0x397776,0xffdab3],
    [0x546084,0x202d4a,0xa2c7d2,0xb56136,0xf3be87],
    [0x3b9297,0x214f65,0xadddd6,0xfb8471,0xffd8ac],
    [0x93724f,0x463237,0xceb37e,0x356a74,0xe2a36d],
    [0xe1524c,0x8d273f,0xffb176,0x298e89,0xffcf9e],
    [0xdb8143,0x823851,0xffcd8f,0x537e79,0xfed2a2],
    [0x385670,0x242e4a,0x8db5bf,0xc37839,0xeeb47e],
    [0x7a7abe,0x402e6b,0xdab7ec,0xd74544,0xffd0a1]
  ];
  const [cloth,dark,light,sash,skin]=palette[type+(variant&&type>=3?3:0)];
  const hair=old?0x9e9586:0x231e2a,hairLux=old?0xdcd5bd:0x483748,ink=0x1e1421,
    jade=0x72d7b1,gold=0xf8c063,cream=0xffedc8,red=0xc73e31,bamboo=0xb47139,shoe=0x262638;
  const root=new T.Group();
  root.name=['松风 · 茶掌柜','云锦 · 绸庄掌柜','瑞彩 · 灯师傅','撑伞游人','负篓行商','风车小客'][type];
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,metalness:.018});
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const colors=new Map(),units=new Map(),pieces=[];
  function part(parent,name,x=0,y=0,z=0){
    const node=new T.Group();node.name=name;node.position.set(x,y,z);parent.add(node);
    const batch={node,p:[],n:[],c:[],i:[]};pieces.push(batch);return batch;
  }
  function add(b,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){
    if(!colors.has(c))colors.set(c,new T.Color(c));
    const color=colors.get(c),off=b.p.length/3;
    const p=g.attributes.position.array,n=g.attributes.normal.array;
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),u=v();
    for(let j=0;j<p.length;j+=3){
      u.set(p[j]*sx,p[j+1]*sy,p[j+2]*sz).applyQuaternion(q);b.p.push(u.x+x,u.y+y,u.z+z);
      u.set(n[j]/sx,n[j+1]/sy,n[j+2]/sz).applyQuaternion(q).normalize();b.n.push(u.x,u.y,u.z);
      b.c.push(color.r,color.g,color.b);
    }
    for(const i of g.index.array)b.i.push(i+off);
  }
  function oval(b,c,x,y,z,a,d,e,rz=0,ry=0,rx=0,count=7){
    if(!units.has(count))units.set(count,new T.SphereGeometry(1,count,max(4,Math.ceil(count*.6))));
    add(b,units.get(count),c,x,y,z,rx,ry,rz,a,d,e);
  }
  function skinMesh(b,c,p,i){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals();add(b,g,c);
  }
  // Rows from hem to collar: height, half-width, half-depth, Z offset, pleat depth.
  function layers(b,c,rows,n=14,capped=true){
    const p=[],i=[];
    for(let j=0;j<rows.length;j++){
      const [y,w,d=w,z=0,fold=0]=rows[j];
      for(let a=0;a<n;a++){
        const k=a*tau/n,f=(a%2?1:-1)*fold;p.push(sin(k)*(w+f),y,z+cos(k)*(d+f));
        if(j){const u=(j-1)*n+a,q=(j-1)*n+(a+1)%n;i.push(u,q,u+n,q,q+n,u+n)}
      }
    }
    const last=n*(rows.length-1);
    if(capped)for(let j=2;j<n;j++)i.push(0,j,j-1,last,last+j-1,last+j);
    skinMesh(b,c,p,i);
  }
  function trim(b,c,r,coords,n=5){
    const path=coords.map(a=>v(...a));
    if(path.length===2){
      const [a,d]=path,delta=d.clone().sub(a),center=a.lerp(d,.5);
      const g=new T.CylinderGeometry(r,r,delta.length(),n,1,true);
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),delta.normalize()));
      add(b,g,c,center.x,center.y,center.z);
    }else add(b,new T.TubeGeometry(new T.CatmullRomCurve3(path),coords.length*2-2,r,n,false),c);
  }
  function flower(b,x,y,z,c,size){
    for(let i=0;i<5;i++){
      const k=i*tau/5;oval(b,c,x-sin(k)*size*.61,y+cos(k)*size*.61,z,.35*size,.57*size,.25*size,k,0,0,5);
    }
    oval(b,gold,x,y,z+size*.23,.33*size,.33*size,.25*size,0,0,0,6);
  }
  const hip=part(root,'腰胯',0,.864),body=part(hip.node,'对襟'),head=part(body.node,'面容',0,.679,.016),
    eyes=part(head.node,'眼神'),mouth=part(head.node,'笑意',0,-.076);
  const rw=woman?.91:old?.97:1;
  const scale=[1,.96,.97,.965,1,.72][type];root.scale.setScalar(scale);
  body.node.scale.x=rw;head.node.scale.set((girl?1.24:1)/rw,girl?1.18:1,girl?1.2:1);
  const hem=porter?-.25:woman?-.54:-.43;
  layers(hip,dark,[[hem-.072,.266,.219,0,.01],[hem,.264,.213,0,.009],[hem+.025,.227,.166]],24);
  layers(hip,cloth,[[hem,.27,.215,0,.01],[hem+.105,.253,.206,0,.008],[-.14,.222,.173,0,.007],[.045,.178,.128]],24);
  layers(hip,light,[[hem,.273,.219,0,.01],[hem+.034,.269,.216,0,.01]],24);
  layers(hip,gold,[[hem+.047,.269,.216,0,.01],[hem+.055,.268,.216,0,.01]],24);
  layers(body,cloth,[[-.016,.195,.141],[.073,.181,.131],[.235,.188,.134],[.36,.222,.142],[.433,.225,.123],[.478,.165,.089],[.498,.097,.075]]);
  layers(body,skin,[[.445,.068,.062],[.619,.076,.064]]);
  layers(body,cream,[[.467,.112,.094],[.531,.096,.082]]);
  layers(body,dark,[[.446,.139,.106],[.51,.105,.093]]);
  layers(body,gold,[[.497,.116,.098],[.505,.111,.097]]);
  // Piped lapels, knotted frog fastenings, woven sash with pendant.
  for(const s of [-1,1]){
    const path=[[s*.074,.493,.068],[s*.053,.427,.122],[0,.354,.147],[-s*.111,.249,.12],[-s*.162,.175,.081]];
    trim(body,dark,.023,path,6);
    trim(body,light,.008,path.map(([x,y,z])=>[x,y+.003,z+.018]));
    trim(body,gold,.003,path.map(([x,y,z])=>[x+s*.011,y,z+.02]));
    trim(body,dark,.009,[[s*.143,.45,-.071],[s*.165,.411,-.096],[s*.166,.311,-.094],[s*.138,.102,-.09]]);
  }
  for(const [x,y,z] of [[.016,.341,.164],[.084,.277,.148],[.125,.216,.123],[.141,.16,.102]]){
    trim(body,gold,.005,[[x-.024,y,z+.009],[x+.024,y,z-.015]],5);
    oval(body,cream,x,y,z+.007,.01,.009,.011);
  }
  layers(body,dark,[[-.02,.219,.161],[.1,.198,.149]]);
  layers(body,sash,[[-.005,.222,.164],[.081,.203,.152]]);
  for(const y of [0,.072])layers(body,gold,[[y,.225-y*.2,.167-y*.13],[y+.006,.223-y*.2,.167-y*.13]]);
  oval(body,gold,0,.041,.163,.055,.041,.012);oval(body,jade,0,.041,.175,.036,.029,.011);
  trim(hip,red,.005,[[-.112,.043,.125],[-.158,-.052,.139],[-.144,-.127,.161]]);
  oval(hip,gold,-.144,-.125,.164,.039,.04,.012);oval(hip,jade,-.144,-.125,.175,.028,.03,.009);
  for(let j=-1;j<=1;j++)oval(hip,sash,-.143+.014*j,-.203,.162,.011,.05,.009,j*.11);
  if(woman){
    flower(body,-.112,.31,.132,light,.029);flower(body,-.152,.334,.109,gold,.016);
    for(let j=0;j<4;j++)flower(hip,.114+.023*j,hem+.099+.053*j,.196-.021*j,j%2?light:cream,.026-j*.003);
  }

  // Face in local coordinates. Rounded skull, high cheeks and tapered jaw.
  const face=[[-.154,.027,.054,.035],[-.138,.064,.077,.032],[-.11,.093,.097,.025],[-.068,.123,.112,.016],[-.028,.136,.128,.008],[.025,.138,.136,.002],[.082,.132,.128],[.129,.106,.11],[.16,.056,.061],[.171,.006,.006]];
  layers(head,skin,face,28);
  function contour(x,y,pad=0){
    let j=1;while(j<face.length-1&&face[j][0]<y)j++;
    const a=face[j-1],d=face[j],k=(y-a[0])/(d[0]-a[0]),f=i=>(a[i]||0)*(1-k)+(d[i]||0)*k;
    return f(3)+f(2)*sqrt(max(0,1-(x/f(1))**2))+pad;
  }
  const shade=old?0x695847:ink;
  for(const s of [-1,1]){
    oval(head,skin,s*.132,-.018,.001,.025,.037,.019);
    oval(head,woman?0xe99879:0xcf8457,s*.138,-.021,.016,.012,.021,.005);
    if(woman){
      oval(head,gold,s*.142,-.046,.018,.011,.012,.009);
      trim(head,gold,.0025,[[s*.142,-.044,.018],[s*.142,-.081,.02]]);
      oval(head,jade,s*.143,-.086,.021,.009,.016,.01);
      oval(head,0xf29b83,s*.083,-.04,contour(s*.083,-.04),.022,.008,.003,0,s*.66);
    }
    const brow=[[.021,.034],[.047,old?.048:.043],[.073,.046],[.094,.035]];
    trim(head,shade,woman?.004:.0065,brow.map(([x,y])=>[s*x,y,contour(x,y,.004)]),6);
    const x=.055*s,z=contour(x,0);
    oval(eyes,0xfff5e4,x,0,z,.032,.013,.005,s*.076,s*.415,0,12);
    oval(eyes,0x552f29,x,0,z+.003,.014,.014,.006,0,s*.415,0,10);
    oval(eyes,ink,x,.001,z+.007,.009,.012,.004,0,s*.415);
    oval(eyes,0xfff7de,x-.004,.005,z+.012,.0036,.0036,.002);
    const lash=[[.024,-.001],[.04,.01],[.058,.014],[.077,.011],[.09,.006],[.095,woman?.01:.005]];
    trim(eyes,ink,woman?.004:.003,lash.map(([x,y])=>[s*x,y,contour(x,y,.008)]));
    if(old)for(let j=0;j<2;j++)trim(head,0xc38a6b,.0018,[[s*.087,-.005,contour(.087,-.005,.003)],[s*.107,-.021+j*.018,contour(.107,-.021+j*.018,.003)]]);
  }
  oval(head,skin,0,-.025,.135,.012,.03,.009);
  oval(head,skin,0,-.044,.14,.016,.011,.012);
  for(const s of [-1,1])oval(head,0xc57a50,s*.008,-.05,.146,.004,.002,.002);
  oval(mouth,woman?0xbe4244:0x9b4638,0,-.002,.129,.024,.006,.004);
  trim(mouth,0x803630,.0028,[[-.03,.005,.126],[-.016,0,.132],[0,-.002,.134],[.016,0,.132],[.03,.005,.126]]);
  if(!woman&&!porter){
    for(const s of [-1,1]){
      oval(head,hair,s*.029,-.065,.13,.031,.008,.009,-s*.26);
      trim(head,hair,.007,[[s*.044,-.068,.126],[s*.058,-.074,.121],[s*.072,-.068,.106]]);
    }
    if(old){
      layers(head,hair,[[-.27,.006,.009,.153],[-.241,.034,.034,.136],[-.186,.056,.055,.107],[-.137,.074,.072,.068],[-.094,.058,.046,.067]]);
      for(let j=-2;j<=2;j++)trim(head,hairLux,.004,[[j*.024,-.114,.125],[j*.023,-.157,.145],[j*.014,-.215,.171],[j*.006,-.25,.166]]);
    }else oval(head,hair,0,-.141,.094,.043,.026,.021);
  }
  // Hair clusters follow the cranium. Accents differ by craft and age.
  oval(head,hair,0,.048,-.043,.151,.145,.119,0,0,0,14);
  for(const s of [-1,1]){
    oval(head,hair,s*.12,woman?.068:.046,.028,.028,woman?.086:.056,.039,-s*.26);
    trim(head,hair,.009,[[s*.122,.089,.063],[s*.137,.026,.034],[s*.127,-.046,.034]]);
  }
  if(woman){
    for(const s of [-1,1]){
      oval(head,hair,s*.062,.123,.056,.092,.058,.077,-s*.35,0,0,12);
      trim(head,hairLux,.004,[[s*.006,.135,.125],[s*.068,.118,.138],[s*.117,.084,.096],[s*.138,.033,.044]]);
      if(girl){
        oval(head,hair,s*.12,.157,-.041,.067,.066,.073,0,0,0,10);
        trim(head,sash,.011,[[s*.097,.123,.028],[s*.122,.106,.003],[s*.145,.11,-.055]]);
        flower(head,s*.133,.137,.029,red,.034);
      }else{
        oval(head,hair,s*.065,.17,-.061,.081,.087,.076,0,0,0,10);
        oval(head,hair,s*.05,.115,-.142,.074,.087,.051,0,0,0,9);
      }
    }
    if(!girl){
      trim(head,gold,.007,[[-.205,.149,-.037],[.195,.199,-.038]]);
      flower(head,.129,.168,.024,sash,.052);flower(head,.083,.18,.04,cream,.028);
      for(let j=0;j<3;j++){
        const x=.151+j*.018,y=.09+j*.018;
        trim(head,gold,.002,[[x,.19,-.01],[x,y,.012]]);
        oval(head,j%2?jade:cream,x,y,.013,.009,.014,.009);
      }
    }
  }else if(porter){
    layers(head,bamboo,[[.092,.303,.278],[.111,.309,.282],[.204,.088,.087],[.214,.049,.049]],24);
    layers(head,0xe5b262,[[.111,.309,.282],[.119,.295,.268],[.205,.093,.09]],24);
    layers(head,dark,[[.095,.308,.283],[.11,.314,.284]],24);
    for(let j=0;j<14;j++){const k=tau*j/14;trim(head,bamboo,.004,[[.302*sin(k),.117,.273*cos(k)],[.09*sin(k),.21,.09*cos(k)]],4)}
  }else{
    layers(head,old?dark:0x242132,[[.072,.149,.143],[.113,.153,.149],[.17,.125,.122],[.205,.061,.064],[.211,.012,.012]],20);
    layers(head,old?sash:dark,[[.074,.155,.149],[.113,.158,.153]],20);
    layers(head,gold,[[.074,.156,.15],[.081,.157,.151]],20);
    oval(head,gold,0,.098,.151,.022,.017,.006);
    oval(head,old?red:jade,0,.098,.156,.014,.012,.006);
    oval(head,red,0,.217,0,.029,.02,.029);
  }

  const joints=[];
  for(const s of [-1,1]){
    const arm=part(body.node,'袍袖',.218*s,.386),wrist=part(arm.node,'袖口',0,-.267),
      thigh=part(hip.node,'膝裳',.098*s,0),leg=part(thigh.node,'布履',0,-.39);
    joints.push({s,a:arm.node,b:wrist.node,h:thigh.node,k:leg.node});
    layers(arm,cloth,[[-.312,.096,.101],[-.258,.104,.113],[-.155,.096,.096],[-.017,.09,.098],[.045,.076,.081],[.081,.038,.04]],12);
    layers(wrist,cloth,[[-.245,.121,.131,0,.004],[-.12,.108,.112,0,.006],[-.041,.103,.11],[.019,.096,.102]],14);
    layers(wrist,dark,[[-.252,.124,.136],[-.19,.12,.127]]);
    layers(wrist,light,[[-.243,.126,.137],[-.218,.124,.135]]);
    layers(wrist,gold,[[-.204,.122,.133],[-.194,.121,.131]]);
    layers(wrist,cream,[[-.269,.073,.074],[-.25,.078,.081]]);
    oval(wrist,skin,0,-.296,.005,.036,.061,.049);
    oval(wrist,skin,-s*.031,-.299,.036,.018,.036,.022,s*.25);
    for(let i=0;i<4;i++)oval(wrist,skin,-s*.011,-.34+.003*abs(i-1.5),-.03+.021*i,.019,.031,.012,-s*.22);
    if(woman)flower(wrist,.104*s,-.156,.058,cream,.024);
    layers(thigh,dark,[[-.45,.093,.095],[-.353,.094,.095],[-.224,.076,.063],[-.08,.059,.046],[0,.045,.039]],10);
    layers(leg,dark,[[-.347,.065,.069],[-.224,.083,.086],[-.07,.095,.099],[.038,.094,.099]],10);
    layers(leg,shoe,[[-.445,.063,.074],[-.24,.078,.085]],10);
    layers(leg,light,[[-.26,.079,.086],[-.239,.079,.086]],10);
    layers(leg,cream,[[-.474,.065,.124,.047],[-.454,.07,.127,.047]],12);
    layers(leg,shoe,[[-.454,.07,.127,.047],[-.413,.068,.123,.047],[-.382,.063,.082,.017],[-.354,.061,.065]],12);
    if(woman)oval(leg,sash,0,-.407,.136,.035,.018,.031);
  }
  let wheel;
  if(parasol){
    const canopy=part(body.node,'梅花纸伞',.303,.087,.384);
    canopy.node.rotation.set(-.353,0,-.103);
    trim(canopy,bamboo,.013,[[0,-.145,0],[0,1.135,0]],7);
    oval(canopy,dark,0,-.14,0,.022,.047,.022);
    const tint=variant?0xf9b37b:0xf7d7a2;
    layers(canopy,tint,[[.931,.551],[.959,.53],[1.032,.404],[1.115,.066]],24,false);
    layers(canopy,variant?0xe58863:0xffbc94,[[1.113,.066],[1.03,.404],[.957,.53],[.929,.551]],24,false);
    // Underside battens, outer piping and printed flowers.
    layers(canopy,sash,[[.92,.553],[.944,.548]],24,false);
    for(let j=0;j<24;j++){
      const k=j*tau/24,a=sin(k),d=cos(k);
      trim(canopy,bamboo,.0045,[[0,1.086,0],[.385*a,1.02,.385*d],[.545*a,.924,.545*d]],4);
      if(j%2===0)trim(canopy,bamboo,.006,[[0,.836,0],[.297*a,1.027,.297*d]],4);
      if(j%4===0)flower(canopy,.534*a,.943,.534*d,red,.022);
    }
    oval(canopy,sash,0,1.136,0,.028,.033,.028);
  }else if(porter){
    const pack=part(body.node,'竹篓',0,.041,-.307);
    layers(pack,bamboo,[[-.154,.159,.119],[.32,.237,.178],[.424,.222,.166]],16);
    for(let j=0;j<10;j++){
      const y=-.15+.054*j,r=.165+.0086*j;
      layers(pack,j%3===0?0x784630:0xe2a560,[[y,r,r*.76],[y+.015,r+.004,r*.76+.002]],16);
    }
    for(let j=0;j<12;j++){const k=j*tau/12;trim(pack,0xeac889,.007,[[.167*sin(k),-.15,.13*cos(k)],[.247*sin(k),.386,.187*cos(k)]],4)}
    for(const s of [-1,1]){
      trim(body,0xd8a963,.018,[[s*.18,.342,-.214],[s*.168,.474,-.044],[s*.155,.43,.103],[s*.144,.229,.102],[s*.186,.08,0],[s*.173,.03,-.196]],7);
      oval(pack,s===1?sash:light,s*.086,.432,0,.101,.138,.121,-s*.164);
      oval(pack,red,s*.091,.561,0,.052,.026,.046);
    }
  }else if(girl){
    trim(body,bamboo,.009,[[.297,-.037,.382],[.414,.63,.388]],6);
    wheel=part(body.node,'五色风车',.414,.63,.418);
    for(let j=0;j<5;j++){
      const k=j*tau/5;oval(wheel,[red,jade,gold,light,sash][j],-.112*sin(k),.112*cos(k),0,.056,.097,.018,k+.36,.36,0,9);
    }
    oval(wheel,gold,0,0,.029,.037,.037,.022);
  }
  let pleats,hemSteps;
  for(const {node,p,n,c,i} of pieces){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(i);g.computeBoundingSphere();
    if(node===hip.node){
      pleats=g.attributes.position;pleats.setUsage(T.DynamicDrawUsage);
      hemSteps=[];
      for(let j=0;j<p.length;j+=3){
        if(p[j+1]>-.1)continue;
        const weight=pow(max(0,-p[j+1]-.08)*2.3,1.4);
        hemSteps.push([j/3,p[j+2],weight*min(1,max(-1,p[j+2]*7))]);
      }
      g.boundingSphere.radius+=.22;
    }
    const mesh=new T.Mesh(g,material);mesh.name=node.name;mesh.receiveShadow=true;mesh.castShadow=true;node.add(mesh);
  }
  pieces.length=0;units.clear();colors.clear();
  const offset=type*2.13+variant*1.69;
  let lastStep=0;
  function update(t,walk=0,talk=0){
    const time=t+offset,pace=time*(girl?6.69:5.37),wave=sin(pace),sway=wave*walk,breathe=sin(time*2.19);
    const gesture=(.5+.5*sin(t*3.92))*talk,still=1-walk;
    let support=0;
    hip.node.position.x=.012*sway;hip.node.rotation.y=-.096*sway;
    body.node.position.y=breathe*.004;body.node.rotation.z=.023*sway+.011*sin(time)*still;
    body.node.rotation.y=.206*sway+still*.067*sin(time*.83);
    body.node.rotation.x=(old?.076:porter?.094:.016)+.042*walk+.044*gesture;
    head.node.rotation.y=.189*still*sin(.86*time)*(1-talk)-.119*sway;
    head.node.rotation.x=(old?-.064:porter?-.061:0)+.027*sin(2.074*time)+.063*talk*sin(t*5.9);
    head.node.rotation.z=.032*sin(time*.9)+.039*gesture;
    eyes.node.scale.y=1-.948*pow(max(0,cos(time*1.747)),228);
    mouth.node.scale.y=1+talk*(.39+.37*sin(t*18));
    for(const {s,a,b,h,k} of joints){
      const swing=wave*s,up=max(0,-s*cos(pace)),holding=(girl||parasol)&&s===1;
      h.rotation.x=walk*(-.366*swing-.217*up);
      k.rotation.x=walk*(.057+.675*up);
      // Keep the lowest shoe on the street even at full stride.
      const shank=h.rotation.x+k.rotation.x;
      support=max(support,.39*cos(h.rotation.x)+.474*cos(shank)+sin(shank)*(shank>0?.171:-.077));
      const hello=talk*(type===1?s<0:s>0);
      a.rotation.z=s*(.131+.025*breathe+.093*hello+.025*walk);
      a.rotation.x=holding?-.355:.375*sway*s-.054-.178*hello;
      b.rotation.x=holding?-.966:-.232-.063*breathe-.105*walk-hello*(.727+.42*gesture)-.094*talk;
      b.rotation.z=holding?0:-s*(.084+.186*hello);
      if(holding)a.rotation.z=.111;
    }
    hip.node.position.y=support;
    const step=walk*(.033+.124*abs(wave));
    if(abs(lastStep-step)>.001){
      for(let j=0;j<hemSteps.length;j++){
        const [index,z,w]=hemSteps[j];
        pleats.setZ(index,z+w*step);
      }
      pleats.needsUpdate=true;lastStep=step;
    }
    if(wheel)wheel.node.rotation.z=time*2.8+sin(time*2.31)*.53;
  }
  update(0);return {root,update};
}
