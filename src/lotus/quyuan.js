// 曲院风荷 · 图咏第三十九景. X and Z are registered to the painting, not surveyed.
function buildQuyuan39(T,live=false) {
  const footprints=[],fences=[];
  const {PI,sin,cos,abs,min,max,sqrt,pow}=Math, tau=PI*2, pitch=Math.asin(.45);
  const scene=new T.Scene(), V=(x,y,z)=>new T.Vector3(x,y,z);
  const pos=[],rgb=[], ink=new T.Color(), leafXYZ=[],leafRGB=[], sizes=[];
  let seed=174439;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*r(),Z=y=>(y-720)/.45;
  const clamp=(n,a,b)=>max(a,min(b,n));
  const up=V(0,1,0), tmp=V(), side=V();
  function tri(a,b,c,col,shade=1) {
    const n=tmp.subVectors(b,a).cross(side.subVectors(c,a)).normalize();
    const k=shade*(.88+.19*n.y*n.y+.14*n.y*n.x+.12*n.z*n.z);
    ink.set(col).multiplyScalar(k);
    pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
    for(let i=0;i<3;i++)rgb.push(ink.r,ink.g,ink.b);
  }
  function quad(a,b,c,d,col,k=1){tri(a,b,c,col,k);tri(c,d,a,col,k)}
  function bar(a,b,w,h,col,k=1){
    const d=b.clone().sub(a).normalize(),u=d.clone().cross(abs(d.y)>.995?V(1,0,0):up).normalize().multiplyScalar(w/2);
    const v=u.clone().cross(d).normalize().multiplyScalar(h/2);
    const ends=[a,b].map(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p.clone().addScaledVector(u,i).addScaledVector(v,j)));
    const [s,t]=ends;
    for(let i=0;i<4;i++){const j=(i+1)%4;quad(s[i],s[j],t[j],t[i],col,k*[.74,.8,1,.97][i])}
    quad(...s,col,k);quad(...t,col,k);
  }
  const box=(x,y,z,w,h,d,c,k)=>bar(V(x-w/2,y,z),V(x+w/2,y,z),d,h,c,k);
  const pick=a=>a[Math.floor(r()*a.length)];
  function oval(x,y,z,w,d,c,n=20){
    let p=V(x+w,y,z);
    for(let i=1;i<=n;i++){
      let q=V(x+w*cos(tau*i/n),y,z+d*sin(tau*i/n));
      tri(V(x,y,z),p,q,c);p=q
    }
  }
  // One continuous, open soffit per arch, two archivolts and cut stone voussoirs.
  function crossing(){
    const top=x=>9+62*Math.exp(-(((x-524)/164)**2)),X=i=>524+Math.sign(i)*[0,61,114,160,195][abs(i)];
    const deck=0xb2ac93, pale=0xe0dcc4, lead=0x8c8973;
    function strip(a,b,lo,hi) {
      for(const sign of [-1,1]){
        let z=sign*31;
        quad(V(a,lo,z),V(b,hi,z),V(b,top(b),z),V(a,top(a),z),0xb8985a,range(.92,1.06));
      }
      quad(V(a,top(a),-31),V(b,top(b),-31),V(b,top(b),31),V(a,top(a),31),deck);
    }
    let last=261;
    for(let i=-4;i<=4;i++){
      const cx=X(i),w=[24,20,16,13,10][abs(i)],h=top(cx)-10,outer=w+4;
      for(let x=last;x<cx-outer;x+=5)strip(x,min(x+5,cx-outer),-8,-8);
      const pt=(angle,t,z)=>V(cx-(w+t)*cos(angle),-4+(h+t)*sin(angle),z);
      for(let j=0;j<24;j++){
        const a=j*PI/24,b=(j+1)*PI/24,A=pt(a,4,31),B=pt(b,4,31);
        strip(A.x,B.x,A.y,B.y);
        quad(pt(a,0,-31),pt(b,0,-31),pt(b,0,31),pt(a,0,31),0xaaa18a,.56+.2*sin(a));
        for(let sign of [-1,1]){
          let z=sign*31.2;
          quad(pt(a,0,z),pt(b,0,z),pt(b,4,z),pt(a,4,z),pale,range(.83,1.08));
          bar(pt(a,4,z),pt(b,4,z),1,1,lead);
          if(!(j%2))bar(pt(a,0,z),pt(a,4,z),.53,.53,lead)
        }
      }
      last=cx+outer;
    }
    for(let x=last;x<787;x+=5)strip(x,min(x+5,787),-8,-8);
    for(let sign of [-1,1]){
      const rail=(x,h)=>V(x,top(x)+h,sign*30);
      for(let j=0;j<=48;j++){
        const x=261+526*j/48,b=x+526/48;
        box(x,top(x)+7,sign*30,2.45,14,2.45,pale);
        box(x,top(x)+14,sign*30,3.2,2.1,3.2,pale);
        if(j===48)continue;
        for(let h of [0,3,10])bar(rail(x,h),rail(b,h),h?1.8:4,h?1.45:3.4,pale);
        for(let f of [.28,.5,.72])bar(rail(x+(b-x)*f,3),rail(x+(b-x)*f,10),1,1,pale)
      }
    }
    for(let x=264;x<787;x+=7){
      let dx=abs(x-524);
      if(dx>220)continue;
      for(let h=5;h<top(x)-3;h+=7){
        if(Array.from({length:9},(_,i)=>i-4).some(i=>((x-X(i))/([24,20,16,13,10][abs(i)]+6))**2+((h+4)/(top(X(i))-4))**2<1))continue;
        let p=(a,b)=>V(x+a,h+b,31.35);
        quad(p(-3,0),p(0,3),p(3,0),p(0,-3),0xe2c182,range(.7,1.03))
      }
    }
    for(let [x,d] of [[261,-1],[787,1]]) {
      bar(V(x,top(x),0),V(x+d*62,7,0),61,3,0xc1b499);
      gate(x+d*25,0);
    }
  }
  // Hipped tile courses with concave slopes, lifted corners and capped ridges.
  function roof(x,y,z,w,d,rise,hip=.57,c=0x61645a,turn=0){
    function p(a,t,s){
      const u=a*(w-d*hip*t)/2,l=d*.5*s*(1-t);
      return V(x+u*cos(turn)-l*sin(turn),y+rise*(.57*t+.43*t*t+.21*pow(abs(a),5)*(1-t)),z+u*sin(turn)+l*cos(turn))
    }
    for(const s of [-1,1]){
      for(let j=0;j<12;j++){
        const a=j/6-1,b=a+1/6;
        for(let k=0;k<5;k++)quad(p(a,k/5,s),p(b,k/5,s),p(b,(k+1)/5,s),p(a,(k+1)/5,s),c,.9+.14*k/5);
        bar(p(a,0,s),p(b,0,s),2,2.3,0x3e433b)
      }
      for(let a=-1;a<=1;a+=3.8/w)for(let k=0;k<3;k++)
        bar(p(a,k/3,s),p(a,(k+1)/3,s),.64,.63,0x888774);
      for(let k=0;k<5;k++){
        const t=k/5,u=(k+1)/5;
        quad(p(s,t,1),p(s,t,-1),p(s,u,-1),p(s,u,1),c,.76);
        for(const end of [-1,1])bar(p(s,t,end),p(s,u,end),2.2,2.2,0x979380);
      }
    }
    bar(p(-1,1,1),p(1,1,1),3,3,0x646458)
  }
  function gate(x,z){
    for(const side of [-1,1]){
      for(let i of [12,34]){
        let a=z+i*side,h=i===12?50:40;
        box(x,7+h/2,a,2.5,h,2.6,0x833d2c);
        for(let k of [-1,1])bar(V(x+k*12,7,a),V(x,32,a),2,2,0x693829);
        box(x,7+h,a,3.6,3,3.6,0xb48547);
      }
      box(x,38,z+side*23,3.8,5,23,0x316858);
      roof(x,41,z+side*23,29,12,7,.6,0x437562,PI/2)
    }
    box(x,44,z,4,8,25,0x833e2a);box(x,45,z,5,4,16,0x395c51);
    roof(x,49,z,32,14,8,.6,0x376457,PI/2)
  }
  function house(x,z,w,d,bays,h=27,y=9,wall=0xd1b786){
    const upper=y>9;
    if(live&&!upper)footprints.push([x,z,w,d]);
    const timber=0x80542c;
    if(!upper)box(x,y-2,z,w+8,6,d+8,0xa8a08a);
    box(x,y+.7,z,w+6,1.9,d+6,0xdad0b1);
    box(x,y+h/2,z,w-4,h,d-5,wall);
    for(let s of [-1,1]){
      const front=z+s*d/2;
      for(let i=0;i<=bays;i++){
        let a=x-w/2+w*i/bays,b=w/bays;
        box(a,y+h*.5,front,2.1,h,2,timber);
        if(i===bays)continue;
        let door=i===Math.floor(bays/2);
        box(a+b/2,y+h*.5,front-s*2,b-1,h*(door?.94:.63),1.3,door?0x483d32:0x786744);
        for(let k=1;k<=4;k++)box(a+b*k/5,y+h*.51,front-s*1.2,.58,h*.6,.67,0xc5ae77);
        for(let t of [.31,.66])box(a+b/2,y+h*t,front-s,b,.8,1,timber)
      }
      box(x,y+h-2,front,w+4,4,3,0x665438);
      box(x,y+h-1,front+s*1.8,w,1,1,0x45665d);
      box(x+s*w/2,y+h*.5,z,2,h,d,0xd1c7aa)
    }
    if(live){
      const f=z+d/2,main=x===842;
      // Sill, steps, leaf panels and pierced timber transoms.
      if(!upper)for(let j=0;j<3;j++)box(x,7.4+j*1.12,f+8-j*2.2,main?26:14,1.19,2.4,0xb3ac96);
      {
        const e=f+1.36;
        if(!upper)bar(V(x+(main?14:8),7.9,f+9),V(x+(main?14:8),10.6,f+3),1.48,1.4,0xc8c1a7);
        for(let k=0;k<=bays;k++){
          const u=x-w/2+w*k/bays;
          box(u,y+1.39,f,2.86,1.48,2.92,0xaba698);
          box(u,y+h-4.4,f,3.1,1.05,3,0x4d6351);
          box(u,y+h-3.2,f,5,1.1,4,0x6d4327);
          box(u,y+h-1.2,f+1,6.2,1.6,5.6,0x355648);
          box(u,y+h-1.24,e+2,5.3,.22,.31,0xd3ae70);
          if(k===bays)continue;
          const step=w/bays,o=u+step*.5;
          for(let j=1;j<12;j++)box(u+step*j/12,y+h*.512,f-.89,.16,h*.584,.2,0xbb9760);
          for(let j=0;j<10;j++)box(o,y+h*(.23+j*.061),f-.87,step-.65,.16,.22,0xc6a065);
          box(o,y+h*.14,f-1.24,step-1.5,h*.233,1.1,0x694025);
          for(let i of [-1,1]){
            const t=o+i*step*.228;
            box(t,y+h*.14,f-.6,step*.38,h*.163,.34,0x9c6937);
            box(t,y+h*.14,f-.39,step*.316,h*.126,.27,0x774729);
          }
          if(k===Math.floor(bays/2))for(let i of [-1,1]){
            box(o+i*.8,y+h*.35,f-.38,1,2,.5,0xb38a44);
            box(o+i*.8,y+h*.344,f+.04,.45,1.32,.27,0xe1b866)
          }
        }
      }
      if(!upper)bar(V(x- (main?14:8),7.9,f+9),V(x-(main?14:8),10.6,f+3),1.48,1.4,0xc8c1a7);
      box(x,y+h-.04,f+3.2,w+10,.58,1.9,0xa0793f);
      box(x,y+h-4.85,f+.62,w+2,.57,.9,0x4e6552);
    }
    if(x===763&&!upper){
      // Keep the lower eaves outside the upper walls. A full roof would cut into the upper windows.
      for(let s of [-1,1]){
        const e=y+h;
        const a=V(x-w/2-6,e-2,z+s*(d/2+6)), b=V(x+w/2+6,e-2,a.z);
        const c=V(x+w/2,e+1,z+s*d/2), f=V(x-w/2,e+1,c.z);
        quad(a,b,c,f,0x626554);bar(a,b,1.6,1.9,0x434639);
        for(let t of [-1,1]){
          const l=V(x+s*(w/2+6),e-2,z+t*(d/2+6)),u=V(x+s*w/2,e+1,z+t*d/2);
          bar(l,u,1.5,1.5,0x919075);
          if(t===1)quad(l,u,V(u.x,u.y,z-d/2),V(l.x,l.y,z-d/2-6),0x626554);
        }
        box(x+s*(w/2+6),e-2,z,1.5,1.9,d+12,0x434639)
      }
    }else roof(x,y+h,z,w+13,d+13,h*.51,.54)
  }
  function wall(a,b,open=false){
    if(live&&!open)fences.push([a,b]);
    const n=Math.ceil(a.distanceTo(b)/17);
    for(let i=0;i<n;i++){
      const A=a.clone().lerp(b,i/n),B=a.clone().lerp(b,(i+1)/n);
      if(!open)bar(A,B,3,16,0xe0d6b8);
      for(let s of [-1,1]){
        const offset=V(B.z-A.z,0,A.x-B.x).normalize().multiplyScalar(s);
        if(open)bar(A.clone().addScaledVector(offset,6).add(V(0,-8,0)),A.clone().addScaledVector(offset,6).add(V(0,9,0)),1.6,1.6,0x785433);
        const e=p=>p.clone().addScaledVector(offset,open?10:4).add(V(0,8,0)),top=p=>p.clone().add(V(0,13,0));
        quad(e(A),e(B),top(B),top(A),0x656556)
      }
    }
  }
  function court(onlyNorth=false){
    // South-facing five-bay hall, staggered courts and the western upper storey.
    house(842,Z(458),91,37,5,25);
    house(751,Z(479),49,30,3,21);
    house(949,Z(465),41,26,3,21);
    house(763,Z(402),42,33,3,24,9,0x99967c);
    house(763,Z(402),38,31,3,18,34,0xa19d83);
    for(let [x,y,w] of [[810,414,44],[854,417,39],[900,411,50],[953,413,48]])house(x,Z(y),w,28,3,21);
    for(let run of [[[634,438],[730,399],[743,399]],[[977,405],[1003,415],[973,467]],[[778,476],[802,452]],[[886,452],[931,459]]]){
      for(let i=1;i<run.length;i++)wall(V(run[i-1][0],16,Z(run[i-1][1])),V(run[i][0],16,Z(run[i][1])),run[0][1]>450)
    }
    // The walkable end lands on the path east of the west wing, clear of the steps.
    const rail=(t,h,d=0)=>V(bridge39.x(t)+d,h,Z(bridge39.b(t)));
    for(let d of [-9.5,9.5]){
      bar(rail(0,8,d),rail(1,8,d),1.8,4,0x755235);
      for(let i=0;i<=14;i++)bar(rail(i/14,9,d),rail(i/14,18,d),1.5,1.5,0x516853);
      for(let h of [12,17])bar(rail(0,h,d),rail(1,h,d),1.6,1.4,0x506953);
      for(let i of [5,8]){
        const t=i/14,p=rail(t,38,d);
        bar(rail(t,9,d),rail(t,40,d),2.5,2.5,0x325646);
        box(p.x,36,p.z,4.1,1.4,4.1,0x90683c);
        box(p.x,38,p.z,5.2,1.1,5.2,0x3a6250);
      }
      bar(rail(5/14,38,d),rail(8/14,38,d),2.6,3,0x395948);
    }
    for(let j=0;j<42;j++){
      const t=(j+.5)/42;
      bar(rail(t,9.8,-10),rail(t,9.8,10),3.1,.72,j%2?0xac8650:0xb38e57)
    }
    for(let j of [5,8])bar(rail(j/14,38,-12),rail(j/14,38,12),2.3,3,0x37604b);
    const cap=rail(6.5/14,39);
    roof(cap.x,39,cap.z,42,39,21,.98,0x856139);
    for(let end of [0,1])for(let step=0;step<3;step++){
      const at=rail(end,9.6-step);
      box(at.x,at.y,at.z+(end?-1:1)*(1.5+3*step),22,1.1,3.1,0xafa88f)
    }
    if(onlyNorth)return;
    house(866,43,39,35,3,24);roof(866,46,43,39,38,16,.95);
    house(193,Z(656),56,28,3,23);house(88,Z(1080),280,113,7,75);
    house(905,Z(1088),90,54,3,45);
    for(let i=0;i<3;i++)house(1030-i*21,Z(750+i*23),38,28,2,20);
    for(let i=0;i<3;i++){
      let a=V(716+60*i,i===0?8:32,Z(964-i*14)),b=V(776+60*i,i===2?8:32,Z(950-i*14));
      bar(a,b,19,4,0x967349);
      for(let s of [-1,1]){
        for(let k=0;k<5;k++){
          let q=a.clone().lerp(b,k/5).add(V(0,0,s*10));bar(q,q.clone().add(V(0,14,0)),2,2,0xd7c59b)
        }
        bar(a.clone().add(V(0,12,s*10)),b.clone().add(V(0,12,s*10)),2.3,3,0x40566a)
      }
    }
  }
  // Low earthen islands, shallow stone margins, individually folded ridgelines.
  function bank(cx,cy,rx,ry,h,tint=0xa3a069,rocky=false,flat=false){
    const n=76,phase=r()*6,peak=r()*.47-.235;
    let prev;
    for(const f of [0,.075,.145,.22,.31,.38,.46,.54,.61,.68,.74,.8,.86,.9,.92,.96,.98,1,1.03]){
      const row=[];
      for(let i=0;i<n;i++){
        const a=tau*i/n,scale=1+.052*sin(a*5+phase)+.026*cos(a*8+phase*3)+.016*sin(a*17);
        const x=cx+rx*(f*cos(a)*scale+peak*(1-f)),z=Z(cy+ry*f*sin(a)*scale);
        const y=flat?(f<.92?h:f<.99?h*.7:-4):h*pow(.5+.5*cos(f*PI),1.27)*(1+.28*sin(5*a+phase+f*4)*f+.105*cos(11*a+f*6)*f)+range(-1.5,1.5)+1.5;
        row.push(V(x,f>1?-8:y,z))
      }
      if(prev)for(let i=0;i<n;i++){
        let j=(i+1)%n;
        const k=(flat?1:1-.24*sin(i*tau/n+1.4)-.17*cos(i*8*tau/n+f*4)-.12*sin(i*19*tau/n+f*6)+.13*cos(f*26))*(f>.97?.79:1);
        quad(prev[i],prev[j],row[j],row[i],f>=1?0x867b57:tint,k*range(.94,1.045))
      }
      prev=row
    }
    if(rocky)for(let i=0;i<n;i+=2){
      let p=prev[i],w=range(4,12);
      if(abs(p.x-524)<260&&abs(p.z)<26)continue;
      const center=V(p.x,range(2,6),p.z);
      for(let j=0;j<6;j++){
        const q=t=>V(p.x+w*cos(t),-1,p.z+w*sin(t));
        tri(center,q(j*PI/3),q((j+1)*PI/3),0x716b50,range(.76,1.3))
      }
    }
  }
  function terrain(){
    for(const [x,y,a,b] of [
      [-100,740,226,380],[75,663,111,180],[198,686,83,86],[282,610,122,81],[370,571,118,55],[490,552,110,38],
      [668,536,158,20],[826,549,102,17],[927,591,54,69],[891,664,57,60],[885,720,94,68],
      [835,800,84,76],[747,862,80,48],[610,918,140,59],[466,956,118,58],
      [809,443,227,77],[1145,891,162,342],[946,1024,71,138],[38,1042,208,120],[466,1156,153,66],
      [127,448,289,105],[119,584,138,102],[996,767,52,96],[858,926,66,51],[733,957,38,25],[468,407,104,22],[793,335,700,44],[1115,449,84,90]
    ])bank(x,y,a,b,7,0xbfb079,true,true);
    for(const [x,y,a,b,h] of [
      [271,439,276,73,206],[542,363,187,39,62],[795,377,144,33,71],[974,367,196,34,112],
      [93,509,243,126,160],[293,603,139,68,110],[503,552,95,33,70],[605,545,63,28,49],
      [624,474,70,43,71],[699,479,55,31,36],[859,545,79,22,47],[955,578,78,50,92],[1011,475,61,76,100],
      [1082,935,75,111,110],[1162,770,119,204,156],[1097,1090,117,174,135],[12,1198,213,93,120],
      [1198,540,105,128,165],[-76,641,166,115,94],[488,1164,133,65,53]
    ])bank(x,y,a,b,h,pick([0x909056,0x888d57,0x798457,0x7d875c]));
  }
  function dab(p,c,size,k=1){
    leafXYZ.push(p.x,p.y,p.z);ink.set(c).multiplyScalar(k);leafRGB.push(ink.r,ink.g,ink.b);sizes.push(size)
  }
  function tree(x,b,h,kind=0,y=6){
    const tones=[[0x545e35,0x687540,0x4f5f40],[0x273e39,0x30413b,0x384936],[0xab665a,0xbb8374,0xcf9278]][kind];
    const base=V(x,y,Z(b)),offset=h*range(-.17,.17),bark=kind===1?0x453a2e:0x56462f;
    oval(x,y+.8,base.z,h*.26,h*.16,0x817e4c);
    const P=t=>base.clone().add(V(offset*t+sin(t*10)*h*.036,t*h,0));
    for(let i=0;i<5;i++)bar(P(i*.135),P((i+1)*.135),h*(.048-.006*i),h*(.04-.004*i),bark);
    for(let i=0;i<12;i++){
      const a=2.4*i,dist=range(.19,.4)*h,t=.24+i*.036;
      let p=P(t),end=P(t+range(.19,.39)).add(V(dist*cos(a),0,dist*sin(a)));
      if(kind===1)end.y-=.14*h;
      let fork=p.clone().lerp(end,.59).add(V(0,-.05*h,.02*h));
      bar(p,fork,.019*h,.016*h,bark);bar(fork,end,.011*h,.012*h,bark);
      for(let j=0;j<3;j++){
        const target=end.clone().add(V(h*range(-.1,.1),h*range(.018,.12),h*range(-.1,.1)));
        bar(fork,target,.007*h,.008*h,bark);
        const c=pick(tones);
        for(let k=0;k<10;k++){
          let d=h*.1*sqrt(r()),a=r()*tau;
          const z=sin(a)*d,dy=h*range(-.037,.056)*(kind===1?.5:1);
          dab(target.clone().add(V(d*cos(a),dy,z)),c,h*range(.048,.128),.82+dy*5/h+r()*.21)
        }
      }
    }
  }
  function grove(){
    for(let i=0;i<34;i++)tree(368+i*23,range(357,379),range(37,72),i%8===2?2:0);
    for(let [x,y,h,t] of [[75,817,135],[145,697,104],[203,683,67,1],[168,740,89,1],[268,682,59,1],[320,620,112],
      [402,576,49,2],[472,556,48,2],[520,553,81,1],[580,545,40,2],[671,541,36,2],[789,544,36,2],
      [836,534,52,2],[951,563,48,2],[987,537,53,2],[900,481,38,2],[960,423,48],[698,425,51],
      [608,464,56,2],[424,413,66,2],[318,491,94],[209,588,95,2],[85,648,79,2],[122,774,52,2],
      [942,702,122],[953,744,135],[932,800,72,2],[824,783,65,1],[794,844,89,1],[706,866,52,2],
      [430,969,184],[532,957,130],[608,941,143],[819,1072,187],[924,1156,157],[96,1055,176],
      [161,1070,170],[348,972,69],[473,1144,122],[122,931,72,2],[1047,838,90,2]])tree(x,y,h,t);
    for(let i=0;i<18;i++){
      const x=range(299,756),z=pick([range(49,345),range(-337,-62)]);
      if(abs(x-527)<136&&abs(z)<185)continue;
      for(let j=0;j<75;j++){
        let a=r()*tau,w=sqrt(r()),X=x+w*47*cos(a),Y=z+w*34*sin(a),s=range(1.2,4.5);
        oval(X,range(.24,1.1),Y,s,s*.87,pick([0x738450,0x849057,0x99a065]),8);
        if(r()<.09)dab(V(X,5,Y),0xe69286,range(3,7))
      }
    }
  }
  // In the walkable garden use the same architecture with a shared shore/physics profile.
  function liveCourt(){
    const root=new T.Group();root.name='曲院风荷 · 北岛与曲廊';
    const sx=.139,sz=.132,sy=.144;
    root.scale.set(sx,sy,sz);root.position.set(-373-820*sx,-.65,-133-Z(443)*sz);
    const coast=shoreQuyuan39;
    const point=(a,f,y)=>{
      const q=u=>Math.sign(u)*abs(u)**.61;
      return V(820+f*218*coast(a)*q(cos(a)),y,Z(443)+f*144*coast(a)*q(sin(a)))
    };
    const profile=[[0,7],[.88,7],[.96,6.1],[1,3],[1.05,-2.2]];
    for(let i=0;i<144;i++){
      let a=tau*i/144,b=tau*(i+1)/144;
      for(let j=1;j<profile.length;j++){
        let inner=profile[j-1],outer=profile[j];
        quad(point(a,...inner),point(b,...inner),point(b,...outer),point(a,...outer),[0,0xa4a467,0x8a9050,0x787849,0x79745a][j],j===1?1:range(.9,1.1))
      }
      const p=point(a,1.003,1);
      if(sin(a*7)+cos(a*11)>.12)stone(p.x,p.z,range(4,9),range(3,7));
    }
    // Irregular weathered stones with a smaller, off-centre crown.
    function stone(x,z,w,h){
      const start=r()*tau,col=pick([0x706d5b,0x848475,0x989582,0x70715e]);
      const pt=(i,k,y)=>V(x+w*(cos(start+i*tau/7)*k+.14*y/h),y,z+w*.61*sin(start+i*tau/7)*k);
      for(let i=0;i<7;i++){
        const a=pt(i,.62,h*.68),b=pt(i+1,.62,h*.68);
        quad(pt(i,1,-2),pt(i+1,1,-2),b,a,col,.84);
        tri(a,b,V(x+.24*w,h,z-.16*w),col,1.12)
      }
    }
    // Narrow planted bank separating the stream from the open pond in plate 39.
    // The surface and collision model use the same cross sections.
    let prev;
    for(let i=0;i<=108;i++){
      const x=512+i*4,{mid,width}=bank39(x),row=[];
      for(let j=-12;j<=12;j++){
        const u=j/12,B=mid+u*width,y=bankLevel39(x,u);
        row.push(V(x,y,Z(B)));
        if(!prev||j===-12)continue;
        const k=j+12,edge=abs(j-.5);
        const col=edge>10?0x8d8560:edge>8?0x9d9a61:y>14?0x738249:0x969950;
        quad(prev[k-1],prev[k],row[k],row[k-1],col,range(.975,1.025));
      }
      if(i%3!==0){
        const sign=i%2?1:-1;
        stone(x,Z(mid+sign*width*.97),range(3,7),range(2,6));
      }
      prev=row
    }
    for(const [x,u,h,kind] of [[550,-.2,48,1],[599,.21,36,0],[632,-.29,47,1],[659,.56,35,2],
        [689,-.36,31,0],[715,.38,27,2],[780,.21,37,0],[805,-.32,34,2],[839,.12,42,1],
        [884,-.26,41,0],[919,.25,34,1]]){
      const {mid,width}=bank39(x);
      tree(x,mid+u*width,h,kind,bankLevel39(x,u)-1)
    }
    // Leave the approaches unobstructed and group sedges along the waterline.
    for(let j=0;j<175;j++){
      const x=range(538,927),{mid,width}=bank39(x),u=(r()<.5?1:-1)*range(.76,.94);
      const y=bankLevel39(x,u),z=Z(mid+width*u);
      for(let n=0;n<7;n++){
        const a=x+range(-1.3,1.3),b=z+range(-1.6,1.6),h=range(1.8,5.2);
        tri(V(a-.23,y-1,b),V(a+.23,y-1,b),V(a+range(-1,1),y+h,b+2*u),pick([0x667333,0x858843,0x99a34f]))
      }
    }
    function path(x,z,X,B,w){
      bar(V(x,7.03,Z(z)),V(X,7.03,Z(B)),w,.18,0xc1af8b)
    }
    path(842,460,842,491,17);path(842,490,765,496,13);path(842,490,949,484,12);
    path(797,487,798,424,12);path(765,495,753,487,10);
    path(948,485,946,476,11);path(750,427,928,427,10);
    path(748,428,763,409,10);path(705,458,750,427,10);
    for(let at of [[654,465,60,1],[693,446,40,2],[701,487,49,0],[729,449,46,0],
       [741,498,31,2],[877,493,37,2],[908,475,44,2],[967,437,44,0],[1004,450,48,0],
       [992,480,40,1],[724,412,36,2],[882,389,38,0],[785,390,40,0]])tree(...at);
    path(793,485,797,494,15);
    for(let t of [.31,.51,.72,.92])for(let d of [-1,1])box(bridge39.x(t)+d*8,2,Z(bridge39.b(t)),2.6,13,2.6,0x664532);
    court(true);
    // Handmade tiles across the main approach.
    for(let i=0;i<18;i++)for(let j=0;j<4;j++){
      const z=Z(458)+29+i*3.25;
      box(842+(j-1.5)*4.14,7.24,z,4.05,.16,3.14,0xbab5a0,range(.86,1.08))
    }
    for(let i=0;i<460;i++){
      let a=range(645,997),b=range(399,493);
      if(abs(a-842)<14||abs(a-797)<9||abs(b-426)<6||abs(b-489)<5||
         footprints.some(([x,z,w,d])=>abs(a-x)<w/2+6&&abs(Z(b)-z)<d/2+6))continue;
      for(let j=0;j<9;j++){
        const d=range(-3,3),k=range(1.4,3.7);
        tri(V(a+d,7,Z(b)+j*.5),V(a+d+.66,7,Z(b)+j*.5),V(a+d*.63,7+k,Z(b)+j*.5+1),pick([0x6a7d37,0x99a358,0x737f3a]));
      }
    }
    const g=geometry(pos,rgb);g.computeVertexNormals();
    const island=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    island.castShadow=true;island.receiveShadow=false;root.add(island);
    const board=document.createElement('canvas');board.width=768;board.height=188;
    const paint=board.getContext('2d');paint.fillStyle='#142e36';paint.fillRect(0,0,768,188);
    paint.strokeStyle=paint.fillStyle='#d3ae6d';paint.lineWidth=7;paint.strokeRect(6,6,756,176);
    paint.lineWidth=2;paint.strokeRect(16,16,736,156);
    paint.textAlign='center';paint.textBaseline='middle';paint.font='124px KaiTi,serif';
    [...'荷風院曲'].forEach((ch,i)=>paint.fillText(ch,134+i*166,94));
    const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;
    const plaque=new T.Mesh(new T.PlaneGeometry(24,5.88),new T.MeshLambertMaterial({map}));
    plaque.position.set(842,31.4,Z(458)+22.74);root.add(plaque);
    const canopy=geometry(leafXYZ,leafRGB);
    const dots=new T.Points(canopy,new T.PointsMaterial({vertexColors:true,size:.64,sizeAttenuation:true}));
    const pad=document.createElement('canvas');pad.width=pad.height=64;
    const ctx=pad.getContext('2d');ctx.fillStyle='white';
    for(let k=0;k<55;k++){let a=r()*tau,d=23*sqrt(r());ctx.beginPath();ctx.ellipse(32+d*cos(a),32+d*sin(a),8,5,a,0,tau);ctx.fill()}
    dots.material.map=new T.CanvasTexture(pad);dots.material.alphaTest=.48;root.add(dots);
    an.add(root);
    function floor(x,z){
      if(x< -417||x> -339||z< -156||z> -90)return null;
      const a=(x-root.position.x)/sx,b=(z-root.position.z)/sz,B=b*.45+720;
      const at=(549-B)/60,span=abs(a-bridge39.x(at));
      if(at>=0&&at<=1&&span<=10)return span>8.2?2:.813;
      for(const end of [0,1]){
        const step=(b-Z(bridge39.b(end)))*(end?-1:1);
        if(step>=0&&step<=9&&abs(a-bridge39.x(end))<=11)
          return sy*(10.15-min(2,Math.floor(step/3)))-.65
      }
      if(B>514&&a>=512&&a<=944){
        const {mid,width}=bank39(a),u=(B-mid)/width;
        if(abs(u)<=1)return sy*bankLevel39(a,u)-.65;
      }
      const X=(a-820)/218,Y=(b-Z(443))/144,F=q=>Math.sign(q)*pow(abs(q),1/.61);
      const f=Math.hypot(F(X),F(Y))**.61/coast(Math.atan2(F(Y),F(X)));
      if(f>=1.05)return null;
      for(const [u,v] of fences){
        const dx=v.x-u.x,dz=v.z-u.z,t=clamp(((a-u.x)*dx+(b-u.z)*dz)/(dx*dx+dz*dz),0,1);
        if(Math.hypot(a-u.x-t*dx,b-u.z-t*dz)<2.4)return 3
      }
      for(const [cx,cz,w,d] of footprints){
        if(abs(a-cx)<w/2+1&&abs(b-cz)<d/2+.9)return 5.5;
        const step=b-cz-d/2;
        if(abs(a-cx)<(cx===842?14:8)&&step>3&&step<9.2)return .37+.51*(9.2-step)/6.2;
        if(abs(a-cx)<w/2+3&&abs(b-cz)<d/2+3)return .88
      }
      for(let i=1;i<profile.length;i++){
        const [l,y]=profile[i-1],[h,t]=profile[i];
        if(f<=h)return sy*(y+(t-y)*(f-l)/(h-l))-.65
      }
      return null
    }
    return {root,floor}
  }
  if(live)return liveCourt();

  terrain();crossing();court();grove();
  function geometry(xyz,colors){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));return g;
  }
  const land=new T.Mesh(geometry(pos,rgb),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  scene.add(land);
  const unit={value:1},leaves=geometry(leafXYZ,leafRGB);
  leaves.setAttribute('radius',new T.Float32BufferAttribute(sizes,1));
  const crowns=new T.Points(leaves,new T.ShaderMaterial({
    vertexColors:true,uniforms:{unit},
    vertexShader:`attribute float radius; uniform float unit; varying vec3 tint;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(radius*unit,1.5,56.);tint=color;}`,
    fragmentShader:`varying vec3 tint;
      void main(){vec2 p=gl_PointCoord*2.-1.;float a=atan(p.y,p.x);
        float d=length(p)+.09*cos(7.*a)+.07*cos(11.*a);
        if(d>.95)discard; gl_FragColor=vec4(tint*(1.-.25*p.y-.38*smoothstep(.68,.98,d)),1.);
        #include <colorspace_fragment>
      }`
  }));
  scene.add(crowns);
  const sky=0xe6d6ad;scene.background=new T.Color(sky);
  const mirror=new T.WebGLRenderTarget(800,600),reflected=new T.OrthographicCamera();
  const ripple=new T.ShaderMaterial({
    uniforms:{reflection:{value:mirror.texture}},
    vertexShader:`varying vec4 screen;varying vec3 world;
      void main(){world=(modelMatrix*vec4(position,1.)).xyz;
      screen=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=screen;}`,
    fragmentShader:`uniform sampler2D reflection;varying vec4 screen;varying vec3 world;
      void main(){vec2 uv=screen.xy/screen.w*.5+.5;
      float t=world.z+.23*world.x,w=sin(t*.41+sin(world.x*.25))+sin(.87*t+cos(world.x*.31));
      vec3 ref=texture2D(reflection,vec2(uv.x,1.-uv.y)+vec2(.0009,.0028)*w).rgb;
      float depth=.5+.26*sin(.024*t)+.13*sin(.046*world.x)+.06*w;
      vec3 col=mix(vec3(.428,.442,.25),vec3(.63,.558,.34),depth);
      gl_FragColor=vec4(mix(col,ref,.23)+.016*w,1.);
      #include <colorspace_fragment>
      }`,side:T.DoubleSide
  });
  const pool=new T.Mesh(new T.PlaneGeometry(6000,5400),ripple);
  pool.rotation.x=-PI/2;scene.add(pool);
  const cam=new T.OrthographicCamera();
  function draw(renderer,x,z,angle,alt,height,w,h){
    const aspect=w/h;
    unit.value=h/height;
    cam.left=-height*aspect/2;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top;
    cam.near=1;cam.far=5200;cam.updateProjectionMatrix();
    const target=V(x,0,z);
    cam.position.setFromSphericalCoords(2650,PI/2-alt,angle).add(target);
    cam.lookAt(target);

    scene.fog=new T.Fog(sky,2660,3820);
    reflected.copy(cam);reflected.position.y*=-1;reflected.lookAt(target);
    pool.visible=false;mirror.setSize(Math.ceil(w/2),Math.ceil(h/2));unit.value*=.5;
    renderer.setRenderTarget(mirror);renderer.render(scene,reflected);
    renderer.setRenderTarget(null);pool.visible=true;unit.value*=2;
    renderer.render(scene,cam)
  }
  return {draw,pitch}
}

// A separate renderer leaves the live garden's camera and saved position intact.
function installQuyuan39(){
  const $=id=>document.getElementById(id),book=$('quyuan39'),canvas=$('q39Scene'),plate=$('q39Plate');
  const presets=[[596,-247,0,Math.asin(.45),1120],[524,-38,-.14,.47,325],[822,-565,.14,.485,320],[747,-435,-.24,.42,230]];
  let view,renderer,scene,frame=0;
  const touches=new Map();
  function paint(){
    frame=0;if(!book.open||!scene)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    let ratio=Math.min(2,devicePixelRatio,2080/Math.max(w,h));
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false);
    const [x,z,a,p,k]=view;
    scene.draw(renderer,x,z,a,p,k,width,height)
  }
  function update(){if(!frame)frame=requestAnimationFrame(paint)}
  function preset(i){
    view=presets[i].slice();
    const width=[1130,660,493,285][i];
    view[4]=Math.max(view[4],width*canvas.clientHeight/Math.max(1,canvas.clientWidth));
    [...$('q39Views').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    update()
  }
  function compare(show){
    plate.hidden=!show;canvas.style.visibility=show?'hidden':'visible';
    $('q39Compare').setAttribute('aria-pressed',String(show));
    $('q39Compare').textContent=show?'回到三维':'对照原图';
    $('q39Views').hidden=show;$('q39Zoom').hidden=show;
    if(show&&!plate.hasAttribute('src'))plate.src='assets/images/quyuan1744.jpg';
    if(!show)update()
  }
  function open(){
    cancelAnimationFrame(rf);Wo.clear();dc=false;document.exitPointerLock?.();
    $('q39Court').hidden=lake.moving;
    book.showModal();compare(false);
    try{
      if(!renderer)renderer=new Mr.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
      if(!scene)scene=buildQuyuan39(Mr);
      preset(0);paint()
    }catch(err){console.error(err);compare(true);$('q39Compare').textContent='三维暂不可用';$('q39Compare').disabled=true}
  }
  function close(){
    touches.clear();book.close();
    nf=performance.now();if(!Xn)rf=requestAnimationFrame(cm);
  }
  const zoom=f=>{view[4]=Math.min(2160,Math.max(135,view[4]*f));update()};
  $('pondScroll').onclick=open;
  $('q39Court').onclick=()=>{close();lake.north()};
  $('q39Back').onclick=close;
  $('q39Compare').onclick=()=>compare(plate.hidden);
  $('q39In').onclick=()=>zoom(.78);$('q39Out').onclick=()=>zoom(1/.78);
  $('q39Save').onclick=()=>{
    paint();const a=document.createElement('a');
    a.download='曲院风荷·图咏拟景.png';a.href=canvas.toDataURL('image/png');book.append(a);a.click();a.remove()
  };
  [...$('q39Views').children].forEach((b,i)=>b.onclick=()=>preset(i));
  book.oncancel=e=>{e.preventDefault();close()};
  window.addEventListener('keydown',e=>{
    if(!book.open)return;e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();close();return}
    if(!plate.hidden)return;
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){view[2]+=e.code==='ArrowLeft'?-.09:.09;update()}
    if(e.code==='ArrowUp'||e.code==='ArrowDown')zoom(e.code==='ArrowUp'?.9:1.11);
  },true);
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.max(-.25,Math.min(.25,e.deltaY*.001))))};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)};
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>touches.delete(e.pointerId);
  canvas.onpointermove=e=>{
    const prev=touches.get(e.pointerId);if(!prev)return;
    touches.set(e.pointerId,e);
    if(touches.size>1){
      const other=[...touches.values()].find(p=>p.pointerId!==e.pointerId);
      const dist=p=>Math.max(4,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
      zoom(dist(prev)/dist(e));return
    }
    view[2]-=(e.clientX-prev.clientX)*.005;
    view[3]=Math.max(.14,Math.min(1.24,view[3]+(e.clientY-prev.clientY)*.004));update()
  };
  window.addEventListener('resize',()=>{if(book.open)update()});
}
installQuyuan39();

// Composite once on the in-memory atlas. Keep the source painting and terrain data intact.
let northAtlas39;
function quyuanMap39(paper){
  if(northAtlas39)return northAtlas39;
  const map=document.createElement('canvas');map.width=paper.naturalWidth;map.height=paper.naturalHeight;
  const g=map.getContext('2d');g.drawImage(paper,0,0);
  g.scale(map.width/2800,map.height/2200);g.translate(1400-373,1100-133);
  g.beginPath();
  for(let i=0;i<=144;i++){
    const a=i*Math.PI/72,f=shoreQuyuan39(a),q=t=>Math.sign(t)*Math.abs(t)**.61;
    g.lineTo(218*.139*f*q(Math.cos(a)),144*.132*f*q(Math.sin(a)));
  }
  g.closePath();g.fillStyle='#baa875';g.fill();g.strokeStyle='#d2bf8c';g.lineWidth=1.6;g.stroke();
  g.beginPath();
  for(const side of [1,-1])for(let i=0;i<=108;i++){
    const x=side===1?512+i*4:944-i*4,{mid,width}=bank39(x);
    g.lineTo((x-820)*.139,(mid+side*width*.96-443)*.132/.45)
  }
  g.closePath();g.fill();g.stroke();
  g.beginPath();
  for(let t of [0,1])g.lineTo((bridge39.x(t)-820)*.139,(bridge39.b(t)-443)*.132/.45);
  g.strokeStyle='#946541';g.lineWidth=2.7;g.stroke();
  g.fillStyle='#735836';
  for(let [x,y,w,d] of [[842,458,91,37],[751,479,49,30],[949,465,41,26],[763,402,42,33],[885,414,185,28]]){
    g.fillRect((x-820-w/2)*.139,((y-443)/.45-d/2)*.132,w*.139,d*.132)
  }
  northAtlas39=map;return map
}
function shoreQuyuan39(a){
  return 1+.024*Math.sin(5*a)+.021*Math.sin(9*a+.52)+.017*Math.cos(14*a)
}

// Image-plane units, inferred from plate 39 and constrained by the playable paths.
const bridge39={x:t=>738+55*t,b:t=>549-60*t};
function bank39(x){
  const d=(x-738)/100;
  return {mid:548+4*Math.sin(2*d)+3*Math.sin(5*d),
    width:(14+4*Math.cos(4*d)+1.5*Math.sin(10*d))*Math.sqrt(Math.max(.001,1-((x-728)/216)**2))}
}
function bankLevel39(x,u){
  const mound=(cx,w)=>Math.exp(-(((x-cx)/w)**2));
  const ridge=12*mound(576,31)+8*mound(635,40)+15*mound(854,39)+6*mound(898,17);
  const bank=7+ridge*Math.max(0,1-u*u)**2*(1+.11*Math.cos(.15*x+u*3));
  return bank-(bank+3)*Math.max(0,(Math.abs(u)-.67)/.33)**1.45
    -10*Math.max(0,1-Math.min(x-512,944-x)/20)
}

// 图三十九。以原桥模型为基准，保留原有桥面、桥洞和通行判定。
function fitQuyuanBridge39(T,units,scene,trees,land){
  const bridge=units[56];
  if(!bridge?.lods[2]?.name.includes('九孔青石券体'))return;
  const group=new T.Group();
  group.name='曲院风荷｜金鳌玉蝀桥';
  group.position.fromArray(bridge.ms,12);
  scene.add(group);
  fitBridgeStone39(T,bridge.lods[2].geometry,group);

  // 原植点按东西、北向记录。只退让挤入两座坊侧檐的松树。
  for(const pine of trees.pine||[]){
    const x=Math.abs(pine[0]-group.position.x), north=pine[1]+group.position.z;
    const offset=Math.abs(north);
    if((Math.abs(x-45)<.1 && Math.abs(offset-6)<.1)||
       (Math.abs(x-51)<.1 && Math.abs(offset-8)<.1))pine[1]+=Math.sign(north)*4;
  }
  fitJinaoBank39(trees,land);
  const board=new T.BoxGeometry(.08,1.65,2.89);
  const edge=new T.MeshLambertMaterial({color:0x704422});
  const face=new T.PlaneGeometry(2.86,1.62);
  for(const [x,title] of [[-45.84,'金鰲'],[45.84,'玉蝀']]){
    const ink=new T.MeshBasicMaterial({map:bridgePlaque39(T,title),toneMapped:false});
    for(const side of [-1,1]){
      const frame=new T.Mesh(board,edge), panel=new T.Mesh(face,ink);
      frame.position.set(x+side*.275,6.109,0);
      panel.position.set(x+side*.32,6.109,0);
      panel.rotation.y=side*Math.PI/2;
      panel.name=title;
      group.add(frame,panel);
    }
  }
}

function bridgePlaque39(T,title){
  const canvas=document.createElement('canvas');
  canvas.width=1024; canvas.height=576;
  const ctx=canvas.getContext('2d');
  const lacquer=ctx.createRadialGradient(490,210,60,512,288,560);
  lacquer.addColorStop(0,'#19454b'); lacquer.addColorStop(1,'#081f2b');
  ctx.fillStyle=lacquer; ctx.fillRect(0,0,1024,576);
  ctx.strokeStyle='#af803c';
  for(const [margin,width] of [[10,18],[34,4],[49,3]]){
    ctx.lineWidth=width;
    ctx.strokeRect(margin,margin,1024-2*margin,576-2*margin);
  }
  for(const sx of [-1,1])for(const sy of [-1,1]){
    ctx.save(); ctx.translate(sx<0?1024:0,sy<0?576:0); ctx.scale(sx,sy);
    ctx.lineWidth=6; ctx.beginPath();
    ctx.moveTo(48,151); ctx.lineTo(91,151); ctx.lineTo(91,91);
    ctx.lineTo(151,91); ctx.lineTo(151,48); ctx.stroke();
    ctx.strokeRect(66,66,50,50); ctx.restore();
  }
  const gold=ctx.createLinearGradient(0,95,0,472);
  gold.addColorStop(0,'#ffeaa1'); gold.addColorStop(.65,'#edc56b'); gold.addColorStop(1,'#c48c39');
  ctx.font='bold 350px KaiTi, STKaiti, SimSun, "Microsoft YaHei", serif';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle=gold; ctx.shadowColor='#040e10'; ctx.shadowOffsetY=8; ctx.shadowBlur=6;
  // 两面均从观者右手起读。
  [...title].forEach((ch,i)=>ctx.fillText(ch,705-i*386,295,350));
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace; texture.anisotropy=4;
  return texture;
}

// 只取南北两个竖直面，排除同色的拱腹、顶面和侧边。沿用原券洞的三角形边界。
function fitBridgeStone39(T,geometry,group){
  const {position:p,color:c}=geometry.attributes, index=geometry.index.array;
  const faces=[], uv=[], bosses=[];
  const matches=(i,r,g,b)=>Math.abs(c.getX(i)-(r/255)**2)<.0001 &&
    Math.abs(c.getY(i)-(g/255)**2)<.0001 && Math.abs(c.getZ(i)-(b/255)**2)<.0001;
  const wall=(i,z)=>Math.abs(p.getZ(i)-z)<.001 && matches(i,126,142,144);
  for(let j=0;j<index.length;j+=3){
    const a=index[j], b=index[j+1], d=index[j+2], side=Math.sign(p.getZ(a));
    const z=side*2.28;
    if(!wall(a,z)||!wall(b,z)||!wall(d,z))continue;
    for(const i of [a,b,d]){
      const x=p.getX(i), y=p.getY(i);
      faces.push(x,y,z+side*.007);
      uv.push(x/4,y/3.6);
    }
  }
  // 旧模型的八角星饰在图中无据，将其收进桥墙。网格版本不符时保留原貌。
  for(let i=0;i<p.count;i++){
    const z=Math.abs(p.getZ(i));
    if(p.getY(i)<2.3 && Math.abs(p.getX(i))<31 &&
       (Math.abs(z-2.327)<.001||Math.abs(z-2.401)<.001) && matches(i,201,205,193))bosses.push(i);
  }
  if(faces.length!==940*9||bosses.length!==1024)return;
  for(const i of bosses)p.setZ(i,p.getZ(i)*.93);
  p.needsUpdate=true;
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.BufferAttribute(new Float32Array(faces),3));
  surface.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
  surface.computeVertexNormals();
  const stone=new T.MeshLambertMaterial({map:bridgeBlocks39(T),side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const wallMesh=new T.Mesh(surface,stone);
  wallMesh.name='九孔桥｜券间砌面';
  wallMesh.receiveShadow=true;
  group.add(wallMesh);
}

function bridgeBlocks39(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#b18a4e'; ctx.fillRect(0,0,512,512);
  // 错缝铺排，边角跨出贴图的石块与对边共用同一组顶点和颜色。
  function point(i,j){
    const u=i&7, v=j&7;
    return [i*64+7*Math.sin(32*u+9*v),j*64+6*Math.cos(11*u-31*v)];
  }
  ctx.lineJoin='round';
  for(let j=-1;j<=9;j++)for(let i=j&1;i<=8;i+=2){
    const shade=Math.round(9*Math.sin(43*(i&7)+17*(j&7)));
    const tint=ctx.createLinearGradient(0,j*64-64,0,j*64+64);
    tint.addColorStop(0,`rgb(${230+shade},${204+shade},${150+shade})`);
    tint.addColorStop(1,`rgb(${195+shade},${166+shade},${110+shade})`);
    const corners=[point(i,j-1),point(i+1,j),point(i,j+1),point(i-1,j)];
    ctx.beginPath();
    for(let k=0;k<4;k++){
      const [x,y]=corners[k], [u,v]=corners[(k+1)%4];
      const cut=.21+.035*Math.sin((i&7)*7+(j&7)*13+k);
      ctx.lineTo(x+(u-x)*cut,y+(v-y)*cut);
      ctx.lineTo(u+(x-u)*cut,v+(y-v)*cut);
    }
    ctx.closePath(); ctx.fillStyle=tint; ctx.fill();
    ctx.strokeStyle='#9a7846';ctx.lineWidth=7;ctx.stroke();
    ctx.strokeStyle='#c3a466';ctx.lineWidth=3;ctx.stroke();
  }
  // 固定种子的浅色砂点，重载时不改变砌面。
  let seed=1744;
  const next=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
  for(let i=0;i<17000;i++){
    ctx.fillStyle=i%2?'rgba(255,241,191,.22)':'rgba(88,65,36,.14)';
    ctx.fillRect(next()*512,next()*512,1+next()*3,1+next()*2);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.colorSpace=T.SRGBColorSpace; texture.anisotropy=4;
  return texture;
}

// 图三十九东岸。仅围合原八角亭的石座，保留亭内地面与南北各四级台阶。
const eastTerrace39={x:-296.1,z:-56.4,w:6,d:8.4,top:.14,ready:false};
function terraceFloor39(X,Z){
  const t=eastTerrace39,x=Math.abs(X-t.x),z=Math.abs(Z-t.z);
  if(!t.ready||x>t.w||z>t.d)return null;
  if((Math.max(x,z)<4.14 && x+z<5.85)||(x<1.71 && z<5.71))return null;
  return t.top;
}
function terraceEdge39(X,Z){
  const t=eastTerrace39,x=Math.abs(X-t.x),z=Math.abs(Z-t.z);
  return t.ready && x<t.w+.15 && z>t.d-.54 && z<t.d+.15;
}

function fitEastTerrace39(T,units,scene){
  const t=eastTerrace39, unit=units[4], base=39*16;
  t.ready=false;
  if(!unit?.lods[2]?.name.includes('八角石座') || unit.ms.length<base+16 ||
     Math.abs(unit.ms[base+12]-t.x)>.02 || Math.abs(unit.ms[base+14]-t.z)>.02 ||
     Math.abs(unit.ms[base]-1.2)>.01)return;
  const parts=[], mat=new T.Matrix4(), shade=new T.Color();
  function slab(x,y,z,w,h,d,color,k=1){
    parts.push([mat.makeScale(w,h,d).setPosition(x,y,z).clone(),shade.set(color).multiplyScalar(k).clone()]);
  }
  const {w,d,top}=t;
  const pale=0xd4cbb3, ash=0xb2ad9e, damp=0x797d6f;
  // 水下压脚、两皮条石与压顶。墙身退进，露出石沿的阴影线。
  slab(0,-1.02,0,2*w-.12,1.7,2*d-.24,damp);
  slab(0,-.065,0,2*w-.06,.22,2*d-.06,0x847e6d);
  for(const sign of [-1,1]){
    for(let row=0;row<2;row++){
      const n=8+row, width=(2*w-.12)/n;
      for(let i=0;i<n;i++){
        slab((i-(n-1)/2)*width,-.55+row*.321,sign*(d-.22),
          width-.014,.309,.31,row?ash:damp,.92+.065*Math.sin(4*i+row));
      }
    }
    for(let i=0;i<8;i++){
      const x=(i-3.5)*1.5;
      slab(x,top+.088,sign*(d-.18),1.493,.18,.34,pale,.97+.04*Math.sin(i));
      slab(x,top+.204,sign*(d-.18),1.493,.056,.37,0xe2d9c3);
    }
  }
  // 接缝在行走面以下，东西两侧留通路。
  for(const sign of [-1,1])for(let i=0;i<12;i++){
    slab(sign*(w-.29),top-.055,(i-5.5)*1.4,.57,.11,1.39,pale,.97+.028*Math.sin(i));
  }
  const span=w-.58, tile=span/5;
  for(let j=0;j<21;j++){
    const z=(j-10)*.8;
    for(let i=0;i<=(j%2?10:9);i++){
      const left=Math.max(-span,-span+(i-.5*(j%2))*tile),right=Math.min(span,left+(i===0 && j%2 ? .5 : 1)*tile);
      const x=(left+right)/2;
      if(Math.abs(x)<2.4&&Math.abs(z)<2.4)continue;
      slab(x,top-.055,z,right-left-.009,.11,.791,
        Math.abs(z)>7.5?pale:ash,.98+.045*Math.sin(i*16+j*7));
    }
  }
  const deck=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  parts.forEach(([matrix,color],i)=>{deck.setMatrixAt(i,matrix);deck.setColorAt(i,color)});
  deck.name='曲院风荷｜东亭临水石台';
  deck.position.set(t.x,0,t.z);
  deck.receiveShadow=true;
  scene.add(deck);
  fitEastTiles39(T,units,scene,unit,39);
  t.ready=true;
}

// 第 118 页右侧，坊亭间疏松、亭东高树、入水处短石岸。
// 各植点使用游戏原地形高程。石台、东西通道和六角听荷亭都在种植范围之外。
function plantEastBank39(forest,land){
  if(!eastTerrace39.ready)return;
  const clusters=[
    ['pine',-308.8,-46.9,1.8,.68,.78],
    ['pine',-307.3,-62.4,4.3,.92,1.04],
    ['pine',-314.7,-43.8,.3,.59,.67],
    ['elm',-277.8,-56.3,2.2,1.14,1.26],
    ['elm',-272.6,-52.1,.7,.94,1.03],
    ['elm',-277.2,-46.8,5.2,.82,.91],
    ['rock',-312.7,-41.2,1.2,.59,.55],
    ['rock',-311.3,-42.1,.4,.83,.69],
    ['rock',-309.6,-42.8,2.8,.57,.41],
    ['rock',-305.6,-43.6,4.4,.68,.52],
    ['rock',-304.5,-43.4,5.7,.46,.38],
    ['rock',-287.1,-45.4,2.4,.51,.44],
    ['rock',-286.5,-44.2,3.1,.76,.61],
    ['rock',-285.1,-43,1.7,.49,.38]
  ];
  for(const [kind,x,z,angle,width,height] of clusters){
    const y=land(x,z);
    if(y<=-.65||!forest[kind])continue;
    forest[kind].push([x,-z,y-.11,angle,width,height]);
  }
}

// 只调整东亭这一处实例。原模型按索引前缀分远中近三档，前两档漏掉屋心和宝顶。
function fitEastTiles39(T,units,scene,source,slot){
  const g=source.lods[2].geometry, pos=g.attributes.position;
  const color=g.attributes.color.clone(), shade=new T.Color();
  const tiles=new Map([
    [0x1f5d54,0x535452], // 瓦垄间的底面
    [0x3b7e70,0x79796d], // 瓦垄和脊
    [0x245c50,0x54493a], // 檐下
    [0x90291f,0x855332], // 柱和檐口
    [0x571c18,0x53382a],
    [0xb34028,0xa07848],
    [0xdfa148,0xc09757]
  ]);
  const byte=c=>Math.round(255*Math.sqrt(c));
  const crown=new Uint8Array(pos.count);
  for(let i=0;i<pos.count;i++){
    const rgb=(byte(color.getX(i))<<16)|(byte(color.getY(i))<<8)|byte(color.getZ(i));
    // 在本地坐标中筛出顶层连续瓦面及金属件，不复制近景逐条瓦垄。
    if((rgb===0x1f5d54&&pos.getY(i)>8.1)||(rgb===0xdfa148&&pos.getY(i)>9.2))crown[i]=1;
    if(!tiles.has(rgb))continue;
    shade.setHex(tiles.get(rgb));
    color.setXYZ(i,shade.r,shade.g,shade.b);
  }
  const full=g.index.array, counts=[];
  const lods=source.lods.map((original,level)=>{
    const geometry=new T.BufferGeometry(), stop=source.counts[level];
    geometry.attributes={...g.attributes,color};
    geometry.boundingSphere=g.boundingSphere;
    if(level===2)geometry.setIndex(g.index);
    else{
      const indices=Array.from(full.subarray(0,stop));
      for(let j=stop;j<full.length;j+=3){
        const a=full[j],b=full[j+1],c=full[j+2];
        if(crown[a]||crown[b]||crown[c])indices.push(a,b,c);
      }
      geometry.setIndex(indices);
    }
    counts.push(geometry.index.count);
    const mesh=new T.InstancedMesh(geometry,original.material,1);
    mesh.name='曲院风荷｜东亭灰瓦重檐';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.visible=false;
    mesh.receiveShadow=true;mesh.castShadow=level>0;
    scene.add(mesh);
    return mesh;
  });
  (source.retired??=new Set()).add(slot);
  units.push({lods,counts,ctr:[source.ctr[slot]],ms:source.ms.slice(16*slot,16*slot+16),num:1,tree:false});
}

// 图三十九左侧。西坊以北松树近水，西南松树向岸角偏出，桥前仍可正望匾额。
function fitJinaoBank39(forest,land){
  const pines=forest.pine||[];
  // 只改西坊已从檐下退开的四个植点，不替换其他景区共用的树。
  const positions=[
    [-411.6,66.4,-410.9,-65.1],
    [-417.6,68.4,-416.2,-67.7],
    [-411.6,46.4,-414.2,-47.3],
    [-417.6,44.4,-422.9,-46.4]
  ];
  for(const [oldX,north,x,z] of positions){
    const pine=pines.find(t=>Math.abs(t[0]-oldX)<.1 && Math.abs(t[1]-north)<.1);
    if(!pine)continue;
    pine[0]=x;pine[1]=-z;pine[2]=land(x,z)-.11;
  }
  // 南侧洲头的低石贴着水线，北侧留出一段空岸。
  for(const [x,z,angle,w,h] of [
    [-428.9,-43.6,1.3,.53,.33],[-427.7,-43.4,3.9,.68,.44],
    [-426.3,-43.55,2.5,.38,.29],[-415.2,-43.45,5.3,.43,.31],
    [-413.9,-43.7,3.1,.61,.37],[-412.6,-43.8,4.7,.49,.28],
    [-409.6,-45.5,.8,.53,.39],[-408.8,-46.8,2.1,.42,.27],
    [-410.2,-68.3,4.4,.48,.32],[-411.5,-68.9,1.9,.66,.43]
  ]){
    const y=land(x,z);
    if(y>-.65)forest.rock.push([x,-z,y-.11,angle,w,h]);
  }
}
