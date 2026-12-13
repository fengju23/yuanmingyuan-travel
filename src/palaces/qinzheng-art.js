// Each room keeps a human-sized writing surface at 0.78 above its floor.
// Shell dimensions follow the four local instances of unit 7.
function buildQinzheng(T,X,Z,image){
  const {V,up,axis,tube,ball,rock,wood,red,dark,gold,green,stone,grey,pale,glow,batch}=gardenCraft(T);
  const {sin,cos,PI,abs,hypot}=Math,both=[-1,1];
  const root=new T.Group();root.name='勤政亲贤 · 四札';root.position.set(X,0,Z);an.add(root);
  const rot=(a,dir=axis)=>new T.Quaternion().setFromAxisAngle(dir,a);
  const silk=[0x87382c,0x24534f,0x304e61,0x704333],paper=0xf9e2af,ink=0x223130,teal=0x286768;
  const wall=0xeee6ce,tile=0x415356,black=0x38221c,slate=0x74807c;
  let seed=823;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function picture(group,i,w,x,y,z){
    const tex=new T.Texture(image);tex.colorSpace=T.SRGBColorSpace;
    tex.repeat.set(.495,.494);tex.offset.set(.002+i%2*.5,.003+(i<2?.5:0));
    tex.anisotropy=4;
    const panel=new T.Mesh(new T.PlaneGeometry(w,w/1.5),new T.MeshBasicMaterial({map:tex}));
    panel.position.set(x,y,z);group.add(panel);
    const show=()=>{tex.needsUpdate=true;panel.visible=true};
    panel.visible=false;
    if(image.naturalWidth)show();else image.addEventListener('load',show,{once:true});
    return panel;
  }
  function vase(b,x,y,z,k,col){
    b.add(tube,gold,x,y+.04*k,z,.125*k,.071*k,.125*k);
    b.add(ball,col,x,y+.22*k,z,.193*k,.215*k,.193*k);
    b.add(tube,col,x,y+.407*k,z,.081*k,.18*k,.081*k);
    b.add(tube,gold,x,y+.505*k,z,.111*k,.037*k,.111*k);
    for(let i=-2;i<=2;i++){
      const p=V(x+.21*k*i,y+k*(1.09+rand()*.27),z+sin(i)*.132*k);
      b.rod(wood,V(x,y+.45*k,z),p,.014*k);
      for(let j=0;j<3;j++){
        const a=j*1.9;
        b.add(ball,j===0?0xe1ad9e:0xf6dfc8,p.x+.049*k*cos(a),p.y+.056*k*sin(a),p.z,.059*k,.061*k,.05*k);
      }
    }
  }
  function calligraphy(g,i,x,y,z,width,height){
    const canvas=document.createElement('canvas');canvas.width=896;canvas.height=568;
    const ctx=canvas.getContext('2d');
    const wash=ctx.createLinearGradient(0,0,896,536);
    wash.addColorStop(0,'#dcc597');wash.addColorStop(.53,'#f7e9c2');wash.addColorStop(1,'#cfb382');
    ctx.fillStyle=wash;ctx.fillRect(0,0,896,568);
    ctx.strokeStyle='#96703d';ctx.lineWidth=3;ctx.strokeRect(22,22,852,524);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='normal 248px brush,KaiTi,serif';ctx.fillStyle='#2c3126';
    Array.from(['敬事','无逸','惜物','勤学'][i]).forEach((v,j)=>ctx.fillText(v,610-j*297,264));
    ctx.fillStyle='#a53f28';ctx.fillRect(112,374,72,81);
    ctx.fillStyle='#ffeacc';ctx.font='normal 48px KaiTi,serif';ctx.fillText('阅',148,417);
    const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    const panel=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:texture}));
    panel.position.set(x,y,z);g.add(panel);return panel;
  }
  function cabinet(b,x,depth,col,i){
    b.box(wood,x,1.31,0,.38,2.61,depth);
    const side=Math.sign(x);
    for(const y of [.14,.79,1.33,1.87,2.4,2.66]){
      b.box(black,x-side*.16,y,0,.44,.089,depth+.15);
      b.box(gold,x-side*.383,y,0,.018,.016,depth+.09);
    }
    for(let j=0;j<3;j++){
      for(const s of both){
        const z=s*(.41+rand()*.22);
        for(let k=0;k<3+(i+j)%2;k++){
          b.box(k%2?col:0x365067,x-side*.218,.879+j*.54+k*.093,z,.304,.091,.87);
          b.box(paper,x-side*.376,.88+j*.54+k*.093,z,.021,.061,.71);
        }
      }
    }
    b.box(col,x-side*.245,.44,0,.165,.5,depth-.21);
  }
  function furnish(r,i){
    const g=new T.Group(),b=batch(),l=batch(),{box}=b;
    const {w,h,d,desk}=r,W=8.36*w,D=2.69*d,H=3.95*h,c=silk[i];
    g.position.set(0,r.floor,r.z);g.name=qinNames[i]+' · 书案';root.add(g);
    box(wood,0,H,0,2*W,.14,2*D);
    for(let j=0;j<18;j++){
      const x=(j-8.5)*W/9;
      box(j%3===0?0x9a6a49:0xa4734c,x,.004,0,W/9-.009,.02,2*D);
      if(abs(x)>2.46*w)for(const t of both){
        box(black,x,.343,t*(D-.094),W/9-.012,.652,.098);
        box(gold,x,.669,t*(D-.093),W/9-.003,.021,.113);
      }
    }
    for(let j=-5;j<=5;j++){
      const x=j*W/5;
      box(dark,x,H-.13,0,.126,.198,2*D);
      for(const s of both)box(gold,x,H-.136,s*(D-.49),.135,.209,.139);
    }
    for(const s of both){
      const x=s*W;
      box(wood,x,1.52,0,.15,3.04,2*D);
      box(c,x-s*.092,1.862,0,.04,2.112,2*D-.28);
      cabinet(b,x-s*.27,2.88,c,i);
      box(red,0,H-.26,D*s,2*W,.39,.26);
      box(teal,0,H-.243,D*s,2*W-.15,.237,.281);
      for(const t of both)box(gold,0,H-.243+t*.128,D*s,2*W-.18,.026,.29);
      const a=-desk*s;
      box(c,a,.028,0,3.73,.052,2.95);
      for(const t of both){
        for(const k of [0,.06]){
          box(gold,a+t*(1.77-k),.058,0,.027,.009,2.77-k*2);
          box(gold,a,.058,t*(1.38-k),3.546-k*2,.009,.025);
        }
      }
      // Twin framed panels, finished on the back wall, clear of the north door.
      const wPic=Math.min(3.12,w*3.08),hPic=wPic/1.5;
      const z=-D+.117,y=H*.51;
      box(black,a,y,z,wPic+.34,hPic+.34,.114);
      box(gold,a,y,z+.059,wPic+.24,hPic+.23,.029);
      box(c,a,y,z+.079,wPic+.193,hPic+.177,.016);
      if(s<0)picture(g,i,wPic,a,y,z+.091);
      else{
        calligraphy(g,i,a,y,z+.196,wPic,hPic);
        for(let j=-2;j<=2;j++){
          box(wood,a+j*wPic*.188,y,z+.1,.05,hPic,.064);
          for(const t of both){
            box(gold,a+j*wPic*.188,y+t*.54,z+.143,.203,.203,.03,rot(PI/4));
            box(teal,a+j*wPic*.188,y+t*.54,z+.162,.148,.148,.012,rot(PI/4));
          }
        }
      }
      const lx=2.24*s;
      b.rod(gold,V(lx,H,0),V(lx,H-.39,0),.013);
      l.add(ball,0xffb250,lx,H-.53,0,.164,.23,.164);
      for(const t of both)b.add(tube,gold,lx,H-.53+.21*t,0,.098,.054,.098);
    }
    box(c,0,.015,0,1.77,.03,2*D+.19);
    for(const s of both)box(gold,s*.828,.032,0,.023,.008,2*D+.19);
    for(const x of [desk,-desk]){
      box(dark,x,.719,0,2.75,.12,1.15);
      box(wood,x,.781,0,2.66,.018,1.06);
      for(const s of both){
        box(red,x,.578,s*.455,2.5,.174,.088);
        box(gold,x,.614,s*.503,2.47,.019,.017);
        for(const t of both){
          box(black,x+t*1.175,.37,s*.435,.123,.69,.123);
          box(gold,x+t*1.175,.121,s*.435,.134,.067,.134);
        }
      }
    }
    box(0x9d6639,desk,.8,0,1.58,.023,.881);
    for(let j=-2;j<=2;j++){
      box(paper,desk+j*.22,.826,0,.213,.026,.64,rot(j%2*.09));
      for(let k=0;k<3;k++)box(0x83634d,desk+j*.22+(k-1)*.048,.849,-.067,.009,.006,.38-rand()*.13);
    }
    b.add(tube,ink,desk+.848,.823,0,.134,.059,.134);
    b.add(tube,wood,desk-1.08,.921,-.23,.101,.271,.101);
    for(let j=0;j<5;j++)b.rod(j%2?dark:gold,V(desk-1.08,.94,-.23),V(desk-1.18+j*.047,1.24+rand()*.067,-.19),.013);
    for(let j=0;j<4;j++){
      const x=-desk-.71;
      box(j%2?teal:c,x,.836+j*.09,0,.69,.09,.86);
      box(paper,x,.835+j*.09,.433,.68,.052,.012);
    }
    vase(b,-desk+.57,.783,0,.79,i%2?0x8cc2b3:0xdddcc7);
    const mark=new T.Mesh(new T.BoxGeometry(.128,.023,.128),new T.MeshLambertMaterial({color:0xb32f20}));
    mark.position.set(desk+.46,.853,.196);g.add(mark);
    b.finish(g);l.finish(g,glow);
    return {g,mark};
  }
  const rooms=qinHalls.map(furnish);
  const b=batch(),lit=batch(),{box}=b,beds=[],blooms=new T.Group(),leafMat=new T.MeshLambertMaterial();
  const petals=batch(),leaves=batch();root.add(blooms);
  // Replace the solid western run around the opening, retaining the other
  // pilasters and original corners. The stone jambs leave a 3.06 opening.
  const wx=-40.7;
  for(const s of both){
    const z=s*30.02;
    for(const [c,y,w,h] of [[wall,1.49,.855,2.98],[stone,.32,1.01,.63],[pale,.67,1.04,.09],
      [slate,3.082,1.05,.199],[tile,3.236,1.38,.195],[slate,3.373,1.01,.138],[tile,3.516,.53,.176]]){
      box(c,wx,y,z,w,h,56.64);
    }
    box(wood,wx,1.59,s*1.67,1.04,3.18,.284);
    box(stone,wx,.27,s*1.67,1.16,.54,.37);
    for(const f of both){
      box(red,wx+.55*f,1.58,s*1.67,.16,2.68,.22);
      box(gold,wx+.64*f,2.485,s*1.67,.029,.067,.247);
    }
  }
  box(red,wx,2.993,0,1.22,.51,4.63);
  box(teal,wx,3.021,0,1.28,.292,4.52);
  for(const y of [2.879,3.153])box(gold,wx,y,0,1.3,.028,4.52);
  function lantern(x,y,z){
    b.rod(gold,V(x,y+.62,z),V(x,y+.23,z),.017);
    lit.add(ball,0xff7639,x,y,z,.181,.257,.181);
    for(const s of both)b.add(tube,gold,x,y+s*.236,z,.089,.048,.089);
    b.rod(red,V(x,y-.23,z),V(x,y-.52,z),.027);
  }
  // Sweep a curved two-sided roof in transverse sections. Edge tiles follow
  // the upturn rather than hovering at a constant height.
  function roof(x,z,y,radius,half,alongX){
    const loc=(a,h,t)=>alongX?V(x+a,y+h,z+t):V(x+t,y+h,z+a);
    const arch=(a,t)=>.32*Math.pow(a/half,6)+.58*(1-abs(t)/radius)**2-.22*abs(t)/radius;
    const count=Math.ceil(half*2/.33),step=half*2/count;
    for(let i=0;i<count;i++){
      const a=(i+.5)*step-half;
      for(const s of both){
        for(let j=0;j<5;j++){
          const t=s*radius*j/5,u=s*radius*(j+1)/5,lo=arch(a,t),hi=arch(a,u);
          const p=loc(a,(lo+hi)/2,(t+u)/2),length=hypot(hi-lo,u-t);
          const q=rot((alongX?-1:1)*Math.atan((hi-lo)/(u-t)),alongX?V(1,0,0):axis);
          box(j===4?0x374b4d:tile,p.x,p.y,p.z,alongX?step+.018:length+.018,.142,alongX?length+.018:step+.018,q);
          b.rod(i%2?0x61716d:0x586d6b,loc(a,lo+.064,t),loc(a,hi+.064,u),.066);
        }
        const p=loc(a,arch(a,radius),radius*s);
        b.add(ball,0xb9904d,p.x,p.y,p.z,.068,.068,.068);
      }
      const a1=a-step/2,a2=a+step/2;
      b.rod(grey,loc(a1,arch(a1,0)+.121,0),loc(a2,arch(a2,0)+.121,0),.139);
    }
  }
  roof(wx,0,3.565,1.32,2.83,false);
  for(const s of both)for(const t of both)lantern(wx+s*.921,2.516,t*1.943);
  // West walk. The arc of the outside path follows the low saddle, avoiding the lake.
  for(let i=0;i<101;i++){
    const x=-37.68-i*.56,z=qinTrail(x),h=Math.max(.14,mt.land(X+x,Z+z)+.108);
    if(x> -42&&x< -39.7)continue;
    box(stone,x,h-.167,z,.56,.291,2.52);
    for(const s of both)box(i%3===0?pale:0xc9c2ae,x,h-.033,z+s*.63,.552,.066,1.25);
  }
  box(pale,wx,.066,0,2.67,.148,2.98);
  for(let i=0;i<56;i++){
    const x=-2.407-i*.632;
    for(const s of both)box(i%4===0?stone:0xccc4b0,x,.073,.633*s,.623,.104,1.26);
  }
  for(let i=0;i<142;i++){
    const z=48.65-i*.7;
    if(qinHalls.some(r=>abs(z-r.z)<6.03*r.d))continue;
    for(const s of both)box(i%3?0xd7ccb4:pale,s*1.071,.059,z,2.13,.062,.692);
  }
  const cx=-12.9;
  roof(cx,0,3.63,2.307,9.69,true);
  for(const s of both){
    const z=1.63*s;
    box(wood,cx,3.047,z,18.25,.376,.256);
    box(teal,cx,3.051,z,18.23,.236,.286);
    box(gold,cx,3.119,z,18.22,.026,.292);
    for(let j=-3;j<=3;j++){
      const x=cx+j*2.82;
      b.add(tube,red,x,1.62,z,.122,2.97,.122);
      b.add(tube,stone,x,.199,z,.224,.312,.224);
      b.add(tube,gold,x,.38,z,.158,.06,.158);
      box(teal,x,2.94,z,.43,.17,.39);
      beds.push([x,z,.28,.28]);
      if(j%2)lantern(x,2.356,z-.354*s);
      if(s>0){
        box(wood,x,3.218,0,.207,.228,3.99);
        for(const t of both)b.rod(red,V(x,2.546,1.62*t),V(x,3.207,.94*t),.074);
      }
    }
  }
  // The west side is a linked chain of small courts. Real openings and
  // openwork bars let the view move against the trees beyond the wall.
  function screen(x,a,c){
    const mid=(a+c)/2,n=Math.max(1,Math.round((c-a)/4.48)),step=(c-a)/n;
    const span=c-a;
    box(stone,x,.295,mid,.454,.53,span);
    box(wall,x,.721,mid,.353,.322,span);
    box(slate,x,.875,mid,.416,.07,span);
    box(wall,x,2.452,mid,.353,.418,span);
    box(grey,x,2.69,mid,.475,.11,span+.17);
    box(tile,x,2.83,mid,.747,.204,span+.43);
    box(slate,x,2.983,mid,.35,.123,span+.27);
    for(let j=0;j<n;j++){
      const o=a+step*(j+.5),plain=(step-1.63)/2;
      for(const s of both){
        box(wall,x,1.575,o+s*(.815+plain/2),.354,1.365,plain+.011);
        box(grey,x,1.575,o+s*.832,.386,1.45,.12);
        box(wood,x,1.575,o+s*.757,.174,1.389,.049);
        box(wood,x,1.575+s*.632,o,.169,.053,1.534);
        box(teal,x,1.575+s*.424,o,.091,.049,.853);
        box(teal,x,1.575,o+s*.421,.091,.866,.054);
        for(const t of both){
          box(red,x,1.575+t*.318,o+s*.318,.088,.899,.049,rot(-s*t*PI/4,V(1,0,0)));
          box(teal,x,1.575+t*.198,o+s*.198,.068,.56,.037,rot(-s*t*PI/4,V(1,0,0)));
          box(wood,x,1.575+t*.365,o+s*.365,.114,.227,.036,rot(s*t*PI/4,V(1,0,0)));
          box(wood,x,1.575+t*.519,o+s*.585,.084,.239,.041);
          box(wood,x,1.575+t*.411,o+s*.587,.084,.046,.324);
        }
      }
    }
    for(const z of [a,c]){
      box(wall,x,1.339,z,.529,2.584,.331);
      box(stone,x,.247,z,.539,.464,.392);
      box(tile,x,2.753,z,.773,.171,.462);
    }
  }
  for(const [x,a,c] of qinScreens)screen(x,a,c);
  // Stone paths across the side courts stop short of the existing steps.
  for(const z of [-26.4,26.4])for(const s of both){
    for(let j=0;j<41;j++){
      const x=s*(2.43+.629*j);
      box(j%3===0?0xb2ada2:0xc9c5b6,x,.052,z,.617,.044,1.61);
      for(const t of both)box(slate,x,.05,z+t*.875,.611,.063,.09);
    }
  }
  // Geometric fretwork on the two sides of the southern approach.
  for(const s of both){
    for(let k=0;k<7;k++){
      const a=s*(9.82+4.13*k);
      box(wood,a,1.631,57.73,4.13,.078,.129);
      box(wood,a,.211,57.73,4.13,.129,.218);
      box(red,a,1.017,57.73,4.08,1.54,.081);
      for(const t of both){
        box(dark,a+t*1.984,1.19,57.73,.116,2.32,.174);
        box(teal,a,1.12+t*.475,57.625,3.86,.096,.074);
        for(let j=0;j<8;j++){
          const x=a+t*(.127+.241*j);
          box(wood,x,1.132,57.622,.041,.855,.071);
        }
      }
      box(tile,a,2.38,57.73,4.131,.178,.73);
      box(wall,a,2.037,57.73,4.119,.528,.162);
      box(slate,a,2.52,57.73,4.131,.102,.29);
    }
  }
  // Stone diamonds in the paving catch the light between the white walls.
  for(const z of [-26.4,26.4,0])for(const s of both){
    const a=s*(z===0?2.8:4.57);
    if(z===0&&s>0)continue;
    for(let i=0;i<3;i++){
      const l=1.066-.215*i;
      box([slate,pale,grey][i],a,(z===0?.129:.081)+.006*i,z,l,.01,l,rot(PI/4,up));
    }
  }
  // Frame the successive doorways with alternating trees, low planting and
  // pierced weathered stones. No flat backdrops along the walking route.
  const ring=new T.TorusGeometry(1,.347,7,15);
  const peaches=[];
  function bed(x,z,k,scholar){
    const y=.062;
    beds.push([x,z,2.56*k,1.78*k]);
    b.add(tube,stone,x,y+.117,z,2.59*k,.276,1.86*k);
    b.add(tube,pale,x,y+.277,z,2.68*k,.108,1.92*k);
    b.add(tube,0x596746,x,y+.343,z,2.43*k,.044,1.734*k);
    if(scholar){
      const p=V(x,.35,z);
      for(const [a,h,w,d,r] of [[-.23,1.08,.71,.95,-.26],[.41,2.25,.51,.76,.57],[-.49,3.03,.433,.542,-.733]]){
        b.add(ring,0x747d74,x+a*k,p.y+h*k,z,w*k,d*k,.746*k,rot(r));
      }
      for(let i=0;i<27;i++){
        const u=i/27;
        b.add(rock,i%2?0x889086:0x67736f,x+(.451*sin(u*10)-.26)*k,p.y+u*3.8*k,z-.18*k,k*(.127+rand()*.248),k*.44,k*(.17+.18*rand()),rot(u*3));
      }
    }else{
      const g=new T.Group();g.position.set(x,.39,z);g.rotation.y=x*.12;
      g.scale.setScalar(.78*k);root.add(g);
      peaches.push({g,seed:Math.floor(rand()*10001)});
    }
    for(let j=0;j<30;j++){
      const theta=PI*2*rand(),r=k*(.42+.496*rand()),a=x+cos(theta)*2.19*r,t=z+sin(theta)*1.45*r;
      if(j<12)b.add(rock,j%2?grey:slate,a,.46,t,.374*k,.355*k,.408*k,rot(theta,up));
      leaves.add(rock,0xffffff,a,.573,t,.428*k,.36*k,.399*k,rot(theta,up));
      for(let h=0;h<3;h++)petals.add(rock,h%2?0xe3868d:0xffdcc2,a+rand()*.25-.123,.59+k*.273+rand()*.08,t+rand()*.216-.109,.093,.067,.074);
    }
  }
  bed(-7.85,23.03,.93,false);bed(9.65,29.98,1.11,true);
  bed(-12,5.35,.97,true);bed(-7.73,-5.18,.84,false);
  bed(7.7,.35,1.22,false);bed(14.84,-1.24,1.01,true);
  bed(-9.62,-22.83,1.13,false);bed(6.81,-29.83,.908,true);
  box(wood,0,3.28,55,4.9,.13,6.37);
  for(let j=-4;j<=4;j++)box(teal,j*.55,3.19,55,.068,.097,6.34);
  bed(-18.9,51.82,.91,false);bed(13.2,51.34,.9,true);
  for(const s of both){
    bed(s*13.58,-51.22,.93,false);
    for(const t of both)lantern(1.87*s,2.774,55+3.356*t);
  }
  b.finish(root);lit.finish(root,glow);leaves.finish(root,leafMat);petals.finish(blooms);
  const update=(x,z,season,night,state)=>{
    rooms.forEach(({g,mark},i)=>{
      g.visible=abs(qinHalls[i].z-z)<41&&abs(x)<52;mark.visible=state[i]>=0;
    });
    glow.emissiveIntensity=.154+night*1.17;
    leafMat.color.setHex([0x709249,0x3e7048,0xa58a43,0xd1d2bf][season]||0x709249);
    blooms.visible=season<2;
    for(const p of peaches){
      const g=p.g;
      g.visible=hypot(g.position.x-x,g.position.z-z)<105;
      if(!g.visible)continue;
      if(!p.frame)p.frame=plantPeach(T,g,p.seed);
      p.frame(Kt,season,night);
    }
  };
  return {root,beds,update};
}
