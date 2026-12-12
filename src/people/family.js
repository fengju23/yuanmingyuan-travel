function makeActor11(T,i){
  const role=i===2?1:2;
  const {abs,min,max,pow,sin,cos,sqrt,acos,atan2,PI}=Math,tau=2*PI,man=role===1;
  const colors=man?[0x3c5a68,0x224051,0xafc6ac,0x273e4b,0xb36038,0x678593]:[0x9d6da5,0x552f65,0xe0cbf3,0x744f90,0xffc5dc,0xe7c0e2];
  const [coat,dark,pale,skirt,petal,band]=colors,skin=man?0xd89362:0xffcfad;
  const gold=man?0xae955c:0xf6bc58,ivory=0xffebc7,jade=man?0x80694e:0x51c4a4,wine=0xa84a48,ink=0x242337,white=0xffffff;
  const root=new T.Group();root.name=man?'船工 · 祝伯':'花匠 · 阿蘅';
  const vec=(...p)=>new T.Vector3(...p),palette=new Map(),cache=new Map(),batches=[];
  const material=new T.MeshStandardMaterial({map:actorSilk11(T,man,colors),vertexColors:true,roughness:.79,metalness:.015,side:T.DoubleSide});
  function node(parent,name,x=0,y=0,z=0){
    const group=new T.Group();group.name=name;parent.add(group);group.position.set(x,y,z);return group
  }
  function batch(parent,name,x=0,y=0,z=0){
    const b={g:node(parent,name,x,y,z),p:[],n:[],colors:[],idx:[],uv:[]};batches.push(b);return b
  }
  function push(b,geo,c,origin=[0,0,0],rot=[0,0,0],s=[1,1,1],uv){
    if(!palette.has(c))palette.set(c,new T.Color(c));
    const {r,g,b:blue}=palette.get(c),o=b.p.length/3,pt=geo.attributes.position.array,nm=geo.attributes.normal.array;
    const v=vec(),q=new T.Quaternion().setFromEuler(new T.Euler(...rot));
    for(let i=0;i<pt.length;i+=3){
      v.set(pt[i]*s[0],pt[i+1]*s[1],pt[i+2]*s[2]).applyQuaternion(q);
      b.p.push(v.x+origin[0],v.y+origin[1],v.z+origin[2]);b.colors.push(r,g,blue);
      v.set(nm[i]/s[0],nm[i+1]/s[1],nm[i+2]/s[2]).applyQuaternion(q).normalize();b.n.push(v.x,v.y,v.z);
      if(uv)b.uv.push(uv[i/3*2],uv[i/3*2+1]);else b.uv.push(.5,.025)
    }
    for(const id of geo.index.array)b.idx.push(id+o)
  }
  function bead(b,c,x,y,z,a,h=a,d=a,rz=0,ry=0,rx=0,n=8){
    if(!cache.has(n))cache.set(n,new T.SphereGeometry(1,n,max(4,n>>1)));
    push(b,cache.get(n),c,[x,y,z],[rx,ry,rz],[a,h,d])
  }
  function line(b,c,w,points){
    const curve=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
    push(b,new T.TubeGeometry(curve,max(3,Math.ceil(points.length*1.35)),w,4,false),c)
  }
  // At each row the radii, drape, fold depth and vertical scallop can vary.
  function cloth(b,c,rows,n=20,tex=null,cap=true){
    const p=[],uv=[],idx=[];
    for(let j=0;j<rows.length;j++){
      const [y,w,d=w,z=0,fold=0,ripple=0]=rows[j];
      for(let l=0;l<=n;l++){
        const u=l/n,a=(u-.5)*tau,sa=sin(a),ca=cos(a);
        const arm15=tex&&tex[0]>=640&&tex[0]<800;
        const shift15=arm15?y*3.7:.18*y;
        const f=fold*(arm15
          ?.76*cos(6*a+shift15)+.38*sin(4*a-4*shift15)+.15*cos(9*a+2.1)
          :.73*cos(14*a+shift15)+.22*sin(7*a+.39)+.12*cos(21*a-.2));
        const fall15=ripple<0?-ripple*max(0,ca)**26:ripple*(.49+.35*cos(8*a)+.16*cos(16*a));
        p.push(sa*(w+f),y-fall15,z+ca*(d+f));
        const frac=(y-rows[0][0])/(rows[rows.length-1][0]-rows[0][0]);
        uv.push(u,tex?1-(tex[1]+frac*(tex[0]-tex[1]))/1024:.025);
        if(j&&l<n){let k=(j-1)*(n+1)+l;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
      }
    }
    const top=(rows.length-1)*(n+1);
    if(cap)for(let l=2;l<n;l++)idx.push(0,l,l-1,top,top+l-1,top+l);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();
    // Adjacent columns on the back seam share a normal, but keep distinct UVs.
    if(tex||c===skin){
      const normal=g.attributes.normal.array;
      for(let j=0;j<rows.length;j++){
        const a=j*(n+1)*3,k=a+n*3;
        for(let i=0;i<3;i++)normal[a+i]=normal[k+i]=(normal[a+i]+normal[k+i])*.5
      }
    }
    push(b,g,c,undefined,undefined,undefined,tex?uv:null)
  }
  const hip=batch(root,'绣裳',0,.84),body=batch(hip.g,'右衽衣襟'),head=node(body.g,'颈项',0,.523,.018);
  const neck=man?.061:.052;
  head.scale.set(man?.854:.805,man?.886:.86,man?.86:.83);
  head.position.y=man?.529:.535;
  body.g.scale.set(man?1:.96,man?1.04:1.026,man?1:.965);
  cloth(body,skin,[[.435,neck+.008,neck,.004],[.611,neck,neck,.016],[.637,neck*.9,neck*.95,.017]],32,null,false);
  const headUpdate=portrait11(T,head,role);
  const hem=man?-.465:-.59,D=man?1.09:1;
  // Three independent hems share the original moving skirt batch.
  cloth(hip,dark,[[hem-.043,.247,.192,0,.011],[hem+.064,.241,.184,0,.010],[-.011,.162,.128]],56);
  cloth(hip,ivory,[[hem-.026,.254,.199,0,.011],[hem-.016,.258,.201,0,.012],[hem+.047,.251,.195,0,.011]],56,null,false);
  cloth(hip,white,[
    [hem,.261,.207,0,.014,.007],[hem+.036,.264,.208,0,.014,.005],[hem+.128,.255,.196,0,.013],
    [hem+.217,.242,.181,0,.012],[-.179,.217,.156,0,.009],[-.11,.20,.148,0,.006],
    [-.027,.182,.140,0,.003],[.04,.164,.121]],70,[4,345]);
  cloth(hip,gold,[[hem-.003,.263,.209,0,.014,.007],[hem+.002,.264,.210,0,.014,.007]],70,null,false);
  const seam15=man?0xd1b48c:role===0?0xf3d499:0xf7dbb5;
  const robe15=[
    [-.111,.211*D,.167,0,.004],[-.084,.207*D,.161,0,.003],[-.046,.20*D,.146,0,.004],
    [-.014,.189*D,.14],[.071,.169*D,.123],[.093,.164*D,.119],
    [.128,.169*D,.124,.001,.003],[.187,.179*D,.131,.004,.002],
    [.24,.185*D,.139,.007],[.311,.194*D,.14,.008],
    [.354,.20*D,.133,.006],[.397,.207*D,.118,.003],[.42,.196*D,.108,.002],
    [.439,.182*D,.101,.002],[.453,.148*D,.09,.003],[.466,.114*D,.082,.006],
    [.475,.082,.075,.007]
  ];
  cloth(body,white,robe15,40,[364,632]);
  for(const [tint,y,h,w,d] of [[dark,-.115,.028,.214,.168],[seam15,-.096,.005,.213,.168],[pale,-.107,.003,.215,.17]])
    cloth(body,tint,[[y,w*D,d,0,.004],[y+h,(w-.004*h/.028)*D,d-.004*h/.028,0,.004]],40,null,false);
  // A shallow lobed stand collar with separately rolled facing, lining and braid.
  const throat15=man?1.075:1;
  const cr15=(y,w,d,drop)=>[y,w*throat15,d*throat15,.009,0,-drop];
  cloth(body,ivory,[cr15(.457,.097,.087,.003),cr15(.515,.082,.074,.022),cr15(.529,.079,.072,.025)],40,null,false);
  cloth(body,white,[cr15(.451,.115,.096,0),cr15(.466,.107,.094,.006),
      cr15(.49,.093,.084,.013),cr15(.513,.087,.078,.021),cr15(.524,.084,.075,.025)],40,[851,955],false);
  for(const [tone,y,w,d,drop,h] of [[seam15,.516,.088,.079,.024,.004],[dark,.458,.113,.097,.003,.007],[seam15,.466,.109,.095,.006,.003]])
    cloth(body,tone,[cr15(y,w,d,drop),cr15(y+h,w-.002,d-.001,drop+.001)],40,null,false);
  for(const k of [-1,1]){
    line(body,seam15,.0024,[[k*.031,.521,.084],[k*.014,.508,.088],[k*.007,.492,.096],[k*.006,.463,.106]]);
  }
  // Depth follows the chest profile so the diagonal piping stays on the fabric.
  function front15(x,y,pad=.004){
    let j=1;while(j<robe15.length-1&&robe15[j][0]<y)j++;
    const a=robe15[j-1],b=robe15[j],u=max(0,min(1,(y-a[0])/(b[0]-a[0])));
    const at=i=>(a[i]||0)*(1-u)+(b[i]||0)*u;
    return [x,y,pad+at(3)+at(2)*sqrt(max(0,1-(x/at(1))**2))]
  }
  const panel15=man?[[0,.465],[0,.444],[0,.40],[0,.354],[0,.311],[0,.24],[0,.187],[0,.13],[0,.088]]:
    [[0,.466],[-.01,.446],[-.047,.427],[-.09,.407],[-.118,.378],[-.139,.341],
     [-.151,.296],[-.155,.245],[-.153,.19],[-.145,.123],[-.146,.088]];
  for(const [tone,width,dx,lift] of [[dark,.008,0,.005],[seam15,.0024,.003,.013],[pale,.0016,-.003,.012]])
    line(body,tone,width,panel15.map(([x,y])=>front15(x+dx,y,lift)));
  if(man)for(const side of [-1,1]){
    const edging=panel15.map(([x,y])=>front15(side*(.056+.006*cos(18*y)),y,.004));
    line(body,dark,.009,edging);
    line(body,seam15,.0017,edging.map(([x,y,z])=>[x,y,z+.009]));
  }
  function frog15(x,y,angle,span){
    const p=(u,v,t=.012)=>front15(x+span*(u*cos(angle)-v*sin(angle)),y+span*(u*sin(angle)+v*cos(angle)),t);
    for(const sign of [-1,1]){
      const loop=[p(.002*sign,.001,.015),p(.018*sign,.004),p(.034*sign,.008,.007),
        p(.039*sign,.001,.009),p(.03*sign,-.005,.010),p(.014*sign,-.003,.015),p(.002*sign,-.001,.014)];
      line(body,seam15,.0031,loop);
    }
    const [a,b,d]=p(0,0,.017);
    bead(body,gold,a,b,d,.009,.009,.007);
    bead(body,man?seam15:ivory,a,b,d+.006,.006,.006,.005)
  }
  frog15(0,.449,0,.98);
  if(man){
    frog15(0,.359,0,1.19);frog15(0,.268,0,1.19);frog15(0,.176,0,1.19);
  }else{
    frog15(-.094,.404,-1.04,.87);frog15(-.139,.341,-.46,.69);
  }
  cloth(body,dark,[[-.009,.195*D,.148],[.048,.187*D,.143],[.092,.173*D,.13]]);
  cloth(body,man?0x593c2d:0x4a7472,[[.007,.196*D,.15],[.078,.181*D,.138]]);
  for(const y of [.003,.07])cloth(body,gold,[[y,(.2-y*.215)*D,.154-y*.18],[y+.006,(.199-y*.215)*D,.153-y*.18]],28,null,false);
  for(let j=-1;j<=1;j++){
    const z=.154-abs(j)*.019,x=j*.087;
    bead(body,gold,x,.04,z,j?.023:.042,.032,.011,0,j*.39);
    bead(body,jade,x,.04,z+.007,j?.015:.034,.023,.011,0,j*.39);
  }
  const tassel=batch(body.g,'双穗玉佩',-.103,.038,.136);
  for(const sign of [-1,1]){
    line(tassel,wine,.0035,[[sign*.006,0,0],[-.015+sign*.009,-.057,.026],[sign*.005,-.111,.035]]);
    const x=sign*.015;
    line(tassel,seam15,.0026,[[0,-.144,.041],[x,-.153,.046],[x,-.174,.049]]);
    bead(tassel,gold,x,-.17,.049,.009,.011,.009);
    bead(tassel,petal,x,-.22,.049,.012,.045,.011,sign*.088);
    for(let i=-1;i<=1;i++){
      line(tassel,i?wine:seam15,.0019,[[x,-.178,.053],[x+i*.007,-.212,.059],[x+sign*.003+i*.009,-.26,.054]])
    }
  }
  bead(tassel,gold,0,-.125,.036,.032,.033,.009);
  bead(tassel,jade,0,-.125,.044,.027,.028,.008);
  bead(tassel,ivory,0,-.125,.051,.009,.009,.005);
  for(let i=0;i<4;i++){
    const a=tau*i/4;
    bead(tassel,seam15,.015*sin(a),-.125+.015*cos(a),.052,.0038,.007,.0028,-a,0,0,6)
  }
  // The two silk tails share the skirt's deformation, with a delayed sway at the tips.
  const tails=hip.p.length;
  if(!man){
    const silk=0x427875,tint=0x83cbbc;
    for(const s of [-1,1]){
      bead(hip,silk,.065*s,.034,-.157,.083,.043,.027,.24*s,.2*s,0,12);
      bead(hip,tint,.068*s,.038,-.176,.062,.028,.017,.24*s,.2*s,0,10);
      line(hip,gold,.003,[[.021*s,.036,-.193],[.112*s,.078,-.174],[.13*s,.052,-.164],[.08*s,.019,-.183],[.03*s,.026,-.192]]);
      for(const [color,pad,z] of [[gold,.005,0],[silk,0,-.002],[tint,-.012,-.003]]){
        const g=new T.BufferGeometry(),p=[],idx=[];
        for(let i=0;i<=16;i++){
          const a=i/16,x=s*(.023+.081*a+.023*sin(5*a)),d=-.18-.076*a-.019*sin(10*a)**2+z;
          for(const u of [-1,1]){
            const y=.026-a*(s>0?.466:.381)+.016*u*s*a**4;
            p.push(x+u*(.024+.008*a+pad),y,d+u*.006*cos(a*8))
          }
          const j=i*2;if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
        }
        g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();push(hip,g,color)
      }
    }
    bead(hip,silk,0,.034,-.184,.036,.037,.029);
    bead(hip,gold,0,.034,-.205,.021,.027,.01);
    bead(hip,jade,0,.034,-.213,.015,.021,.008);
  }
  const joints=[];
  for(const s of [-1,1]){
    const upper=batch(body.g,'袍袖',.181*s*D,.368,.003),fore=batch(body.g,'镶滚袖口'),hand=batch(body.g,'手');
    // Soft shoulder and elbow folds run in opposite directions. A hollow cuff
    // has separate inner and outer lips to retain its thickness when raised.
    cloth(upper,white,[
      [-.283,.063,.069,0,.003],[-.248,.085,.084,0,.006],[-.22,.081,.086,0,.006],
      [-.189,.087,.092,0,.008],[-.166,.08,.088,0,.006],[-.12,.084,.091,0,.004],
      [-.069,.087,.097,0,.004],[-.018,.088,.097,0,.002],[.016,.079,.088],
      [.028,.059,.076],[.036,.039,.059],[.041,.019,.032]],24,[650,793]);
    cloth(fore,white,[
      [-.235,.094,.098],[-.212,.094,.097],[-.18,.091,.095,0,.003],
      [-.16,.091,.095,0,.005],[-.124,.085,.089,0,.006],[-.079,.079,.086,0,.005],
      [-.052,.084,.088,0,.008],[-.037,.08,.086,0,.006],[-.015,.085,.088,0,.003],
      [.012,.079,.084],[.039,.065,.068],[.06,.031,.034]],24,[649,839],false);
    cloth(fore,dark,[[-.239,.094,.097],[-.235,.097,.101],[-.219,.096,.1]],24,null,false);
    cloth(fore,dark,[[-.239,.094,.097],[-.232,.078,.082],[-.199,.064,.067]],24,null,false);
    for(const [color15,y15,r15] of [[seam15,-.235,.098],[pale,-.225,.097],[seam15,-.188,.094]])
      cloth(fore,color15,[[y15,r15,r15+.004],[y15+.004,r15,r15+.004]],24,null,false);
    cloth(fore,ivory,[[-.256,.059],[-.25,.065],[-.237,.066],[-.198,.072]],24);
    cloth(fore,skin,[[-.276,.031,.027],[-.262,.032,.029],[-.239,.038,.035],[-.213,.040,.04]],24);
    const flexHand=sculptPalm15(T,hand,s,skin,man);
    const thigh=batch(hip.g,'裤装',.084*s,0),shin=batch(thigh.g,'绑腿',0,-.398),shoe=batch(shin.g,'千层底',0,-.375);
    cloth(thigh,dark,[[-.427,.066],[-.36,.065],[-.072,.081],[0,.07]],12);
    cloth(shin,dark,[[-.294,.056],[-.238,.068],[-.18,.063],[-.04,.073],[.03,.061]],14);
    cloth(shin,man?ink:ivory,[[-.401,.042],[-.26,.056],[-.225,.061]],14);
    cloth(shin,band,[[-.261,.059],[-.244,.064]],14,null,false);
    cloth(shoe,ink,[[-.075,.053,.117,.042],[-.056,.059,.123,.042]],18);
    cloth(shoe,ivory,[[-.066,.058,.122,.042],[-.055,.06,.125,.042]],18);
    cloth(shoe,man?ink:dark,[[-.055,.06,.124,.042],[-.018,.059,.123,.046],[.002,.057,.103,.026],[.022,.052,.065,.001]],18);
    line(shoe,gold,.003,[[0,.002,.131],[0,-.008,.151],[0,-.021,.17]]);
    if(!man){
      for(let i=0;i<5;i++)bead(shoe,petal,.013*cos(tau*i/5),.007+.009*sin(tau*i/5),.113-.011*sin(tau*i/5),.01,.007,.012);
      bead(shoe,gold,0,.013,.114,.008)
    }
    joints.push({flexHand,s,a:upper.g,b:fore.g,h:hand.g,u:thigh.g,k:shin.g,foot:shoe.g})
  }
  const tool=batch(body.g,man?'箍绳竹篙':'编藤花提篮');
  if(man){
    const cane=0xab773f,raw=0xe9bf79,green=0x77693b;
    cloth(tool,cane,[[-.85,.018],[-.72,.019],[.67,.016],[1.16,.013]],12);
    for(let i=0;i<8;i++){
      const y=-.73+.25*i,w=.019-.0005*i;
      cloth(tool,green,[[y-.007,w],[y-.003,w+.003],[y+.004,w+.003],[y+.008,w]],12,null,false);
      cloth(tool,raw,[[y,w+.0031],[y+.002,w+.0031]],12,null,false)
    }
    for(let j=0;j<6;j++){
      let a=tau*j/6;
      line(tool,j%2?raw:0xbf965e,.0012,[[-.018*sin(a),-.841,.018*cos(a)],[-.018*sin(a),-.43,.018*cos(a)],[-.016*sin(a),.5,.016*cos(a)],[-.013*sin(a),1.14,.013*cos(a)]])
    }
    cloth(tool,0x3c3731,[[-.88,.011],[-.84,.021],[-.775,.021]],12);
    cloth(tool,raw,[[1.14,.018],[1.18,.017],[1.19,.011]],12);
    for(let j=-8;j<=8;j++){
      const y=.011*j;
      cloth(tool,j%3?0x6d4d36:0xc69c66,[[y-.005,.021],[y+.004,.021]],10,null,false)
    }
    line(tool,0x8e3427,.004,[[0,1.084,0],[.03,1.031,.01],[.035,.957,0],[.026,.91,0]]);
    bead(tool,raw,.024,.907,0,.009);bead(tool,0xc74936,.027,.874,0,.011,.029,.012);
  }else{
    const basket=0xb36534,rim=0xe4a657,cane=0xd18b44;
    cloth(tool,basket,[[-.307,.106,.079],[-.289,.119,.09],[-.213,.148,.11],[-.184,.145,.107]],24);
    for(let k=0;k<13;k++){
      const t=k/12,y=-.3+t*.11,r=.117+t*.032;
      cloth(tool,k%4?cane:rim,[[y-.003,r,r*.753],[y+.003,r,r*.753]],20,null,false);
    }
    for(let k=0;k<19;k++){
      const a=tau*k/19,c=cos(a),s=sin(a);
      line(tool,k%2?0x9e5c2d:rim,.0028,[[.11*s,-.304,.085*c],[.128*s,-.269,.097*c],[.147*s,-.22,.109*c],[.15*s,-.184,.114*c]])
    }
    cloth(tool,rim,[[-.195,.15,.115],[-.188,.155,.117],[-.179,.15,.113]],28);
    cloth(tool,0x85512d,[[-.187,.156,.119],[-.184,.155,.119]],28,null,false);
    for(let j=-1;j<=1;j++){
      const knots=Array.from({length:17},(_,k)=>{
        const a=k*PI/16;
        return [.144*cos(a),-.189+sin(a)*.19,j*.007+.003*cos(a*21)]
      });
      line(tool,j?cane:rim,.0059,knots);
    }
    for(let j=0;j<14;j++){
      const a=j*2.4,x=.109*cos(a),z=.081*sin(a);
      const tone=[0x357462,0x578648,0x397464][j%3];
      bead(tool,tone,x,-.171,z,.019,.067,.011,.7*sin(a),a,.77*cos(a),6);
      if(j%2)continue;
      const xx=x*.8,zz=z*.94,yy=-.151+.02*cos(a*2.5),hue=[0xf59abd,0xffdd9c,0xfff6ef][j%3];
      for(let k=0;k<5;k++){
        const b=tau*k/5;
        bead(tool,hue,xx+sin(b)*.021,yy,zz+cos(b)*.021,.015,.014,.024,.21,b,.72,7)
      }
      bead(tool,gold,xx,yy+.009,zz,.013)
    }
    for(let j=-1;j<=1;j++){
      const x=j*.032;
      line(tool,0x508958,.003,[[x,-.195,0],[x,-.12,-.013],[x+.018,-.095,-.025]]);
      bead(tool,0xfff1e1,x+.018,-.095,-.025,.014,.021,.013,-.39);
    }
    for(const s of [-1,1]){
      bead(tool,0x925475,.14*s,-.191,0,.022,.011,.023,0,0,.32);
      bead(tool,ivory,.14*s,-.191,.018,.008)
    }
  }

  let drape,rest;
  for(const {g,p,n,colors,idx,uv} of batches){
    const geo=new T.BufferGeometry();
    for(const [attr,data,size] of [['position',p,3],['normal',n,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(attr,new T.Float32BufferAttribute(data,size));
    geo.setIndex(idx);
    const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
    if(g===hip.g){
      drape=geo.attributes.position;rest=drape.array.slice();
      drape.setUsage(T.DynamicDrawUsage);geo.computeBoundingSphere();geo.boundingSphere.radius+=.27
    }
  }
  batches.length=0;cache.clear();palette.clear();
  const ax15=vec(),ay15=vec(),az15=vec(),basis15=new T.Matrix4();
  const down=vec(0,-1,0),arm=vec(),sleeve=vec(),palm=vec(),v=vec();
  let prev,weights=[0,0,0,0],wasMoving=false;
  function update(t,walk=0,talk=0,smile=0,gesture=0){
    const dt=prev===undefined?1:max(0,t-prev),ease=1-Math.exp(-dt*11);
    prev=t;
    for(let i=1;i<4;i++)weights[i]+=((i===gesture?1:0)-weights[i])*ease;
    const phase=t/.68,tick=t+role*1.87,gait=tau*phase+.145,idle=1-walk;
    const bendWork=weights[2],breath=sin(tick*2.26);
    const nod=.052*talk*sin(6*tick)+.024*sin(2.3*tick);
    hip.g.position.y=.844-.083*walk*(.2+.8*cos(gait)**2);
    hip.g.position.x=.015*sin(gait)*walk;
    body.g.position.y=.004*breath;
    body.g.position.x=(man?.008:.012)*idle*sin(.76*tick);
    hip.g.rotation.y=(man?-.032:.042)*idle*cos(tick*.54);
    body.g.rotation.set(.035*walk+.016*talk+(man?.064:0)+bendWork*(.09+.043*breath),.095*cos(gait)*walk+.12*bendWork+.047*sin(tick)*idle,.019*sin(gait)*walk+.011*breath);
    head.rotation.set(nod+(man?-.08:0)+bendWork*.237,.18*bendWork+.117*sin(1.44*tick)*idle,.045*sin(tick*1.42)*idle-.032*walk*sin(gait));
    head.rotation.z+=.022*idle*sin(.79*tick+role);
    headUpdate(t,talk,smile);
    tassel.g.rotation.set(-.092-.18*walk*(1+cos(gait+.65)),.07*breath,.054*breath+.18*walk*sin(gait-.7));
    let front=0,rear=0;
    for(const {flexHand,s,a,b,h,u,k,foot} of joints){
      // The contact foot travels backwards at the walk speed. Solve hip and
      // knee angles for a planted heel and lift the free foot on the return.
      const phaseSide=phase+(s===1?.5:0),cycle=phaseSide-Math.floor(phaseSide),swing=max(0,(cycle-.45)/.55);
      const z=walk*(swing>0?-.34425*cos(PI*swing):.34425-1.53*cycle);
      const lift=walk*.119*sin(PI*swing)**2,height=hip.g.position.y-.075-lift;
      const bend=acos(max(-.999,min(.999,(height*height+z*z-.398**2-.375**2)/(.796*.375))));
      const flex=atan2(-z,height)-atan2(.375*sin(bend),.398+.375*cos(bend));
      u.rotation.x=flex;k.rotation.x=bend;foot.rotation.x=-flex-bend+lift*sin(tau*swing)*1.6;
      front=max(front,z,-.398*sin(flex)*walk);rear=max(rear,-z);
      const wave=s<0?weights[1]:0,give=weights[3],osc=sin(t*7.9),speak=talk*(.55+.45*sin(t*3.8+s));
      arm.set(s*(.275+.03*breath),-1,-z*1.14+.09*idle+.12*speak).normalize();
      sleeve.set(s*(.04-.22*idle),-1,.32-z*1.28+.19*idle+.7*speak).normalize();
      palm.copy(sleeve);
      arm.lerp(v.set(-.69,-.47,.55),wave).lerp(v.set(s*.03,-.79,.62),give).normalize();
      sleeve.lerp(v.set(.04+.21*osc,.91,.34),wave).lerp(v.set(-s*.39,.42,.92),give).normalize();
      palm.lerp(v.set(.4*osc,.97,.14),wave).lerp(v.set(-s*.2,.22,.97),give).normalize();
      const work=weights[2],effort=.5+.5*sin(t*2.15),hold=s>0;
      if(hold){
        const ext=man?.127:.27,aim=man?effort*.36:effort*.15;
        arm.set(.32+(man?.04:0),-.87,.29+ext+.06*sin(gait)*walk).normalize();
        sleeve.set(man?.21:.12,man?.18:-.26,.96).normalize();
        arm.lerp(v.set(man?.41:.125,-.67,.64+aim),work).lerp(v.set(man?.41:.12,-.73,.73),give).normalize();
        sleeve.lerp(v.set(man?.27:-.65,.09+aim,.73),work).lerp(v.set(man?.19:-.23,.16,.95),give).normalize();
        palm.copy(sleeve)
      }else if(work>.002){
        arm.lerp(v.set(.19,-.77,.71),work).normalize();
        sleeve.lerp(v.set(man?.7:.76,man?-.06:.16+effort*.39,.69),work).normalize();
        palm.copy(sleeve)
      }
      a.quaternion.setFromUnitVectors(down,arm);
      b.position.copy(a.position).addScaledVector(arm,.255);
      b.quaternion.setFromUnitVectors(down,sleeve);
      h.position.copy(b.position).addScaledVector(sleeve,.258);
      h.quaternion.setFromUnitVectors(down,palm);
      flexHand(hold?1:max(0,.23+.14*walk+.42*work-.22*wave));
      if(!hold)h.rotateY(-s*1.35*(1-wave-give)+wave*PI+give*2.28);
      if(hold){

        if(man)tool.g.rotation.set(-.18+work*.52*cos(t*2.15)+.056*walk*sin(gait),.08,-.094-.072*work);
        else tool.g.rotation.set(.01+.054*walk*sin(gait+.48)-work*.086,.16*sin(t*.8),.067*sin(gait)*walk-.035*work);
        ax15.set(man?0:-1,man?1:0,0).applyQuaternion(tool.g.quaternion);
        ay15.copy(palm).negate();
        az15.crossVectors(ax15,ay15).normalize();
        ay15.crossVectors(az15,ax15).normalize();
        h.quaternion.setFromRotationMatrix(basis15.makeBasis(ax15,ay15,az15));
        tool.g.position.copy(v.set(0,-.072,man?.038:.035).applyQuaternion(h.quaternion)).add(h.position);
      }
    }
    if(walk||wasMoving||!man){
      for(let j=walk||wasMoving?0:tails;j<rest.length;j+=3){
        const y=rest[j+1],depth=rest[j+2],amount=max(0,-y/.59),side=max(-1,min(1,depth*7));
        if(j>=tails)drape.array[j]=rest[j]+amount*amount*(.025*sin(tick*2-amount*3)+.067*walk*sin(gait-amount*4));
        drape.array[j+2]=depth+amount*side*(side>0?front*.78:rear*.58);
        drape.array[j+1]=y+amount*amount*walk*(.022+.019*cos(gait*2+rest[j]*8));
      }
      drape.needsUpdate=true;wasMoving=!!walk
    }
  }
  update(0);prev=undefined;
  return {root,update}
}
