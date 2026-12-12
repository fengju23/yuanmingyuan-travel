// Portraits in millimetres. The jaw, cheeks and nose share a continuous surface.
// Eye and lip ribbons carry their own blink, smile and speech deformations.
function portrait11(T,parent,role){
  const {PI,sin,cos,pow,exp,sqrt,max,min,abs}=Math,turn=2*PI;
  const lady=role!==1,young=role===0,ink=0x23192a,gold=0xfac466,light=0xffe5a7,pearl=0xfff4df;
  const jade=0x74c7ac,coral=0xc2a3f6;
  const hair=lady?0x201c2b:0xbfb8ac,streak=lady?0x49384a:0x7f7770,sheen=lady?0x685568:0xfff2dd;
  const skin=lady?0xffcfad:0xd89362;
  const v=(x,y,z)=>new T.Vector3(x,y,z),clr=val=>new T.Color(val);
  const hues=new Map(),P=[],C=[],I=[],bones=[];
  const color=k=>{if(typeof k!=='number')return k;if(!hues.has(k))hues.set(k,clr(k));return hues.get(k)};
  function point(x,y,z,c){
    const i=P.length/3;P.push(x,y,z);const a=color(c);C.push(a.r,a.g,a.b);return i;
  }
  function add(g,c,p,rx=0,ry=0,rz=0){
    const at=P.length/3,u=v(),rot=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
    const a=g.attributes.position;
    for(let j=0;j<a.count;j++){
      u.fromBufferAttribute(a,j).applyQuaternion(rot);
      point(u.x+p[0],u.y+p[1],u.z+p[2],c);
    }
    for(const i of g.index.array)I.push(at+i);
    g.dispose();
  }
  function oval(c,p,a,b=a,d=a,rz=0,ry=0,rx=0,n=9){
    add(new T.SphereGeometry(1,n,max(4,Math.ceil(n*.63))).scale(a,b,d),c,p,rx,ry,rz);
  }
  function draw(c,w,points,quality=4){
    const line=new T.CatmullRomCurve3(points.map(p=>v(...p)));
    add(new T.TubeGeometry(line,points.length>20?points.length-1:Math.ceil(points.length*1.33),w,quality,false),c,[0,0,0]);
  }
  function surface(nx,ny,fn,closed=false){
    const steps=nx+Number(!closed);
    for(let j=0;j<=ny;j++)for(let i=0;i<steps;i++){
      const at=fn(i/nx,j/ny);
      if(j&&(i||closed)){
        const a=i?at-1:at+steps-1;
        I.push(a-steps,at-steps,a,a,at-steps,at);
      }
    }
  }
  // Cross sections follow the chin, mandibular angle, zygoma and temples.
  const profile=[
    [11,3,3,81],[13,15,19,78],[18,29,37,70],[30,48,58,57],
    [48,67,86,39],[70,85,104,27],[92,101,111,22],[115,115,117,19],
    [142,128,125,14],[166,133,131,11],[184,135,134,9],
    [208,139,139,6],[245,143,139,2],[286,132,128,0],[320,113,110,0],
    [349,80,79,0],[367,46,44,-2],[374,4,4,-2]];
  for(const p of profile){
    const y=p[0],bell=(c,w)=>exp(-(((y-c)/w)**2));
    p[1]*=1+(young?.063*bell(98,56):lady?-.02*bell(89,47):.136*bell(71,53)+.032*bell(169,52));
    p[2]*=1+(lady?0:.049*bell(77,52));
    if(young&&y<90)p[0]+=6*bell(11,40)
  }
  const slopes=profile.map((p,i)=>{
    const a=profile[i-1],b=profile[i+1];
    return p.map((val,k)=>{
      const u=a?(val-a[k])/(p[0]-a[0]):0,v=b?(b[k]-val)/(b[0]-p[0]):0;
      return !a?v:!b?u:u*v>0?2*u*v/(u+v):0
    })
  });
  const section=y=>{
    let j=1;while(j<profile.length-1&&y>profile[j][0])j++;
    const a=profile[j-1],b=profile[j],d=b[0]-a[0],u=min(1,max(0,(y-a[0])/d)),v=1-u;
    const f=k=>a[k]*v*v*(1+2*u)+b[k]*u*u*(3-2*u)+d*u*v*(v*slopes[j-1][k]-u*slopes[j][k]);
    return [f(1),f(2),f(3)];
  };
  const blend=(x,y,w,h)=>exp(-x*x/(w*w)-y*y/(h*h));
  // The bridge, tip and alae belong to the skin mesh. The orbital rim flows
  // into the temple and cheekbone, and the philtrum connects the nose to the lip.
  const nose=young?126:lady?124:128,alar=lady?18:21;
  function muzzle(x,y){
    const a=abs(x),h=y-nose,w=14+.078*abs(h);
    const nasal=(lady?14.4:17.8)*blend(x,h-29,w,38)
     +(young?19:lady?21:24)*blend(x,h-6,lady?15:18,12)
     +(lady?10:13)*blend(a-alar,h-3,9.6,9)
     +5.7*blend(x,h+3,6.8,7)-1.4*blend(a-alar-9,h,4,9);
    const socket=6.6*blend(a-50,y-208,44,18)-6.6*blend(a-56,y-180,39,16)
      -2.8*blend(a-102,y-191,24,30)+2.3*blend(a-49,y-154,30,9);
    const cheek=(young?9.1:lady?6.9:6.3)*blend(a-72,y-138,42,25)
      +(lady?2.4:3.7)*blend(a-98,y-147,28,18)
      -(lady?1.5:3.2)*blend(a-93,y-89,19,26);
    const lip=4.2*blend(x,y-94,43,18)+1.1*blend(a-7,y-106,4,11)
      -.9*blend(x,y-109,5,9)-1.9*blend(x,y-68,24,7)+6*blend(x,y-40,36,19)
      -(lady?1.4:2.3)*blend(a-47,y-100,6,8);
    return nasal+socket+cheek+lip;
  }
  function face(x,y,z=0){
    const [w,d,k]=section(y);
    return k+d*pow(max(.00001,1-x*x/(w*w)),.417)+muzzle(x,y)+z;
  }
  const complexion=clr(skin),blush=clr(lady?0xe98272:0xbd6552),shadow=clr(lady?0xb65f47:0x8a4d38);
  const pearlSkin=clr(lady?0xfff1db:0xffd5a9),crease=clr(lady?0xb97962:0x95543c);
  surface(84,82,(u,h)=>{
    // Cluster samples at the nose, eyes and lower jaw.
    const k=pow(h,1.3),y=profile[0][0]+k*(374-profile[0][0]),theta=(u-.5)*turn;
    const a=theta-.58*sin(theta),[w,d,z]=section(y),x=sin(a)*w;
    const front=cos(a)>0;
    const c=complexion.clone();
    if(front){
      const u=abs(x),n=y-nose;
      c.lerp(pearlSkin,.18*blend(x,y-175,10,51)+.33*blend(x,n-9,7,6)
        +.19*blend(u-75,y-151,31,12)+.12*blend(x,y-46,29,15)+.13*blend(x,y-229,72,34));
      c.lerp(blush,(young?.29:lady?.21:.145)*blend(u-82,y-134,43,28)
        +.17*blend(u-15,n-3,17,9)+.11*blend(x,y-87,40,13));
      c.lerp(shadow,.22*pow(abs(sin(a)),6)+.12*blend(u-93,y-96,21,24)
        +.23*blend(u-55,y-190,40,15)+.16*blend(u-29,y-172,16,18));
      c.lerp(crease,.26*blend(x,n+3,21,5)+.14*blend(u-alar-8,n+1,6,8)
        +.15*blend(x,y-71,28,6)+.245*blend(u-45,y-99,6,6)+.17*blend(u-76,y-165,24,5));
    }
    return point(x,y,front?face(x,y):z+d*cos(a),c);
  },true);
  for(const s of [-1,1]){
    oval(skin,[s*138,153,0],21,37,17,-s*.21,0,0,15);
    oval(lady?0xe49b7f:0xb47151,[s*144,155,13],11,22,4,-s*.22);
    oval(skin,[s*143,142,17],8,8,4);
    draw(lady?0xffceb1:0xe29a69,2.5,[[s*143,136,14],[s*152,149,14],[s*154,169,12],[s*147,175,13],[s*136,171,16]]);
    // Tapered nostrils closely follow the lower edge of each alar fold.
    surface(14,3,(u,v)=>{
      const x=s*(7+u*(alar-1)),a=sin(u*PI),y=nose-4-.5*u+2.72*a+(v-.5)*3.45*a;
      return point(x,y,face(x,y,1.8),clr(lady?0x773d31:0x633524).lerp(complexion,.72*(1-a)+v*.16))
    });
    surface(12,1,(u,v)=>{
      const t=u*2.38,x=s*(alar+1.9+7.5*sin(t)),y=nose+3.6-8.3*cos(t)+1.7*v*sin(PI*u);
      return point(x,y,face(x,y,1.5),crease.clone().lerp(complexion,.29+.64*abs(2*u-1)))
    });
    if(lady){
      oval(gold,[s*146,125,15],7);oval(pearl,[s*146,125,19],5.2);
      draw(gold,1.7,[[s*146,126,15],[s*149,108,14],[s*148,100,15]]);
      oval(gold,[s*148,106,15],4);
      oval(young?jade:coral,[s*148,94,15],6.5,10,6.5);
      oval(pearl,[s*146,97,20],1.6,2.3,1.3);
      oval(gold,[s*148,83,15],3.2);
    }
  }

  // Local scalp coordinates follow a swept hairline. Offset the natural part
  // and draw the strands in the direction of the coils, not along meridians.
  function waterComb15(junior){
    const base=clr(junior?0x211921:0x201821),warm=clr(junior?0x63463a:0x5b403d);
    const part=junior?-.135:.075;
    const strand=(a,u,lift=0)=>{
      const t=a+part*cos(a)*cos(u*PI*.5),ca=cos(t),sa=sin(t);
      const rim=142+143*max(ca,0)**1.44-55*max(-ca,0)
        -11*exp(-57*a*a)+4*sin(6*t)+3*cos(11*t);
      const phi=(1-u)*Math.acos((rim-204)/188);
      const crest=sin(PI*u)*(.6+.4*cos(2*a));
      const puff=(1-exp(-u*31))*(12+6*cos(a*3+u*4)+4*sin(11*a-u*6))*(1-.77*u)
        -6*exp(-130*a*a)*cos(u*2);
      const r=puff+lift;
      return [(154+r)*sin(phi)*sa-8*u*u,204+(189+r+crest*5)*cos(phi),-4+(160+r)*sin(phi)*ca-5*u*u]
    };
    const tone=(j,u)=>base.clone().lerp(warm,.07+.07*sin(5*j)+.42*exp(-(((u-.24+.035*cos(j*3))/.103)**2)));
    surface(80,23,(x,u)=>{
      const a=(x-.5)*turn;
      return point(...strand(a,u),tone(8*a+u,u))
    },true);
    for(const side of [-1,1]){
      // Tapered rolls gathered back from each temple.
      for(let j=0;j<8;j++){
        const p=(t,h)=>{
          const w=pow(max(.0001,sin(PI*t)),.42);
          const a=(.023+1.76*t-.025*j*t+.02*j);
          const u=.004+.067*j+.036*j*t+.148*t*t-.068*sin(PI*t)+.165*t+
              .09*w*(h-.5)+.024*sin(2*PI*t+j*.44);
          return strand(side*a,max(.002,min(.96,u)),w*(.7+7*sin(h*PI))+1)
        };
        surface(14,4,(t,h)=>point(...p(t,h),tone(j+h*.7,t*.72+.02*j)));
        for(const h of [.31,.57]){
          draw(j%4===0&&h>.5?0x63483c:0x3d2c2b,.93,Array.from({length:9},(_,k)=>p(.055+.108*k,h)),3)
        }
      }
      oval(0x2a2022,[side*139,210,43],15,53,18,-.16*side,0,0,10);
      // Fine temple and nape wisps curl away from the main volume.
      for(let q=0;q<4;q++){
        const x=(v)=>side*v;
        const curve=[[x(97+q*5),279,116-q*3],[x(126+q*3),228,102-q*5],
          [x(127+q*3),182,87-q*5],[x(122+q*4),145,86-q*6],
          [x(131+q),111-q*5,62-q*3],[x(125+q*4),91-q*6,56-q*3]];
        draw(q%2?0x3f2c28:0x271b1f,1.1+q*.34,curve,4);
        draw(q%2?0x372322:0x2e2325,1.25,[[x(96),206,-116],[x(111+q),148,-119],[x(93+q*4),102,-118],[x(101+q*3),70+q*7,-91]],3);
      }
      for(let q=0;q<3;q++){
        const m=junior?-16:8;
        const xy=[[m+2*side,310,126],[m+side*(21+q*8),286,137],[m+side*(53+q*10),277-q*4,140-q*6],
                  [m+side*(77+q*8),255-q*4,129-q*6],[m+side*(74+q*12),234+q*5,136-q*8]];
        draw(q===2?0x553732:0x342427,q===2?.76:1.12,xy,3)
      }
    }
    // A knot of plaited loops. Its hollow and tilted axis remain visible from
    // behind; the lower roll supports the bun instead of floating above it.
    oval(0x231a20,[0,235,-112],112,134,72,0,0,0,16);
    function knot(x,y,z,w,h,d,skew,twist,large){
      const path=(t,q)=>{
        const a=t*turn,b=q*turn+twist*a,rad=.748+.29*cos(b)+.057*sin(3*a)+.027*cos(7*b-4*a);
        const u=w*rad*sin(a),v=h*rad*cos(a);
        return [x+u*cos(skew)-v*sin(skew),y+v*cos(skew)+u*sin(skew),z+d*(sin(b)+.18*cos(3*a)+.058*sin(9*b-3*a))]
      };
      surface(large?40:28,large?16:12,(t,q)=>point(...path(t,q),tone(t*turn*4+q*18,.71*q)),true);
      for(let j=0;j<(large?10:6);j++){
        const p=(j+.44)/(large?10:6),r=j*.11;
        draw(j%3===1?0x513a32:0x392729,1.5,Array.from({length:13},(_,k)=>path(r+k*.025,p)),3);
      }
    }
    if(junior){
      knot(1,307,-142,125,95,70,-.18,1,false);
      knot(-29,367,-70,111,82,69,.43,-1,true)
    }else{
      knot(-25,219,-168,116,93,63,.31,1,false);
      knot(12,328,-107,130,98,74,-.41,-1,true)
    }
    // Fan-shaped hair comb and silk-wrapped teeth behind the upper knot.
    const nY=junior?303:223,nX=junior?1:-21,nZ=junior?-204:-224;
    for(let j=-5;j<=5;j++){
      const x=nX+j*5,off=j*j*.19;
      draw(0xa87945,1.18,[[x,nY+8-off,nZ-3],[x+j*.25,nY-7-off,nZ],[x+j*.47,nY-21-off,nZ+11]],4)
    }
    draw(gold,2.4,Array.from({length:13},(_,i)=>[nX+5.1*(i-6),nY+9-.16*(i-6)**2,nZ-4]),5);
    for(const s of [-1,1]){
      draw(0xdb9d4f,1.47,[[nX+2*s,nY+9,nZ-4],[nX+16*s,nY+22,nZ-6],[nX+25*s,nY+18,nZ-6],[nX+17*s,nY+12,nZ-6]],5);
      for(let i=0;i<4;i++)oval(i%2?pearl:jade,[nX+s*(14+i*5.5),nY+8-i*1.32,nZ-6],2.7,3,2.7);
      for(let c=0;c<9;c++){
        const a=.8+c*.17;
        draw(c%4?0x39262a:0x533732,1.03,Array.from({length:9},(_,j)=>strand(s*(a+.67*j/8),.016+j*.046,1.2)),3)
      }
    }
    for(let j=0;j<6;j++){
      const a=j*turn/6;
      oval(junior?0xe88980:0xfff2cd,[nX+8.5*sin(a),nY+12+8.5*cos(a),nZ-7],4.7,7,3.56,-a)
    }
    oval(gold,[nX,nY+12,nZ-8],5.6);oval(pearl,[nX,nY+12,nZ-11],4.1);

  }

  if(lady){waterComb15(false);oval(0x93523c,[-86,145,face(86,145,1.25)],1.58)}
  else{
    const temple=(a,t,extra=0)=>{
      const c=cos(a),h=sin(a);
      const line=141+142*max(0,c)**1.36-29*max(0,-c)-9*exp(-h*h*25)+3*sin(13*a)+2*sin(18*a);
      const y=line+(374-line)*t, [w,d,o]=section(y);
      const thick=(7.8+extra+1.7*cos(20*a+7*t)+3*sin(9*a-2*t))*pow(1.0001-t,.32);
      return [(w+thick)*h,y+8*t*t,o+(d+thick)*(c>0?pow(c,.834):c)+(c>0?muzzle(w*h,y):0)]
    };
    surface(68,17,(a,t)=>{
      const q=(a-.5)*turn;
      return point(...temple(q,t),clr(0x6a625d).lerp(clr(0xbdb4a3),.36+.16*sin(27*q+13*t)+.18*cos(16*q-t*7)))
    },true);
    for(const side of [-1,1]){
      oval(0x857973,[side*136,207,44],15,57,17,-.07*side,.14*side,0,11);
      for(let j=0;j<17;j++){
        const a=.038+.094*j,span=.33+.113*cos(j*1.6);
        const locks=Array.from({length:6},(_,k)=>{
          const u=k/5;
          return temple(side*(a+.28*u-.065*sin(5*u+.11*j)),.01+span*u,.91)
        });
        draw([0xaba194,0x726b64,0x988c80,0xbdb3a3][j%4],1.03+.23*cos(j*1.2),locks,3)
      }
    }
  }
  // Jasmine comb with carved jade petals and a fine comb on the far side.
  if(lady){

    draw(gold,2.2,[[-117,297,80],[-101,329,93],[-87,350,84]]);
    for(let j=0;j<5;j++)oval(j%2?jade:pearl,[-115+6*j,305+9*j,92],3.8);
    function jasmine(x,y,z,w,slant){
      for(let i=0;i<7;i++){
        const a=slant+i*turn/7;
        const h=[14,11,13,9,12,11,14][i]*w;
        oval(i%2?0xfffdf4:0xfff1e3,[x-sin(a)*h,y+cos(a)*h,z],8*w,h*1.22,5*w,a,.09*sin(a),.28,10);
        draw(0xe4c9b9,1.2*w,[[x,y,z+5*w],[x-sin(a)*h,y+cos(a)*h,z+4*w],[x-sin(a)*h*1.7,y+cos(a)*h*1.7,z+3*w]]);
      }
      for(let i=0;i<6;i++)oval(gold,[x+w*4*sin(i*turn/6),y+w*4*cos(i*turn/6),z+7*w],2.6*w);
      oval(pearl,[x,y,z+9*w],3*w)
    }
    draw(gold,3.5,[[-54,326,74],[73,348,90],[171,378,85]]);
    oval(coral,[167,376,86],14,6,7,.33);
    draw(gold,1.85,[[134,332,97],[153,310,101],[183,302,91],[189,276,86],[193,244,89]]);
    for(let i=0;i<5;i++)oval(i%2?coral:pearl,[186+i*1.45,300-12*i,90],3.8);
    oval(0xa983cd,[193,237,89],7.8,12,6);
    oval(pearl,[191,240,94],2.6,3.3,2);
    for(const [x,y,z,a] of [[84,327,109,.72],[91,350,107,1],[163,349,74,-1],[155,299,78,-1.5],[146,273,80,-2.48]]){
      oval(0x428a78,[x,y,z],7,21,5,a);
      oval(jade,[x,y,z+3],3.2,16,3.8,a)
    }
    jasmine(130,317,98,1.49,.11);
    jasmine(126,316,112,.79,.52);
    jasmine(-119,298,103,.95,.2);
    jasmine(93,343,108,.76,.85);
    jasmine(159,342,79,.73,-.1);
    draw(gold,1.3,[[142,305,96],[167,284,94],[169,196,79]]);
    for(let j=0;j<5;j++)oval(j%2?jade:pearl,[168,282-15*j,91-2*j],4.1);
    oval(gold,[169,213,83],4.4);oval(0xc4a9fa,[169,200,81],6.8,12,6.8);
    for(let j=0;j<2;j++){
      draw(light,2.9,[[-143,283+j*16,74],[-118,303+j*15,82],[-99,323+j*13,93]]);
      oval(jade,[-142,285+16*j,76],5,6.3,5)
    }
  }else{
    // Split reed hat: a ruled conical surface, laths, reinforcing rings and braided edge.
    const brim=(a,k,off=0)=>{
      const r=12+k*283;
      return [r*sin(a),499-171*pow(k,.77)+k*k*(10*cos(a)-5*sin(4*a)+6*cos(3*a))+off,cos(a)*r-13]
    };
    surface(96,12,(u,h)=>{
      const a=u*turn;
      const ochre=clr(0xb16a36).lerp(clr(0xebc683),.52+.26*cos(48*a+Math.round(h*12)*PI)+.19*cos(h*12*PI));
      return point(...brim(a,h),ochre)
    },true);
    // Let the outside of the hat catch direct light.
    for(let j=I.length-96*12*6;j<I.length;j+=3)[I[j+1],I[j+2]]=[I[j+2],I[j+1]];
    for(let j=0;j<24;j++){
      const a=j*turn/24;
      draw(j%2?0xe7c079:0x976239,2.36,Array.from({length:6},(_,k)=>brim(a,k*.2,1.6)));
      if(!(j%2))draw(0x9c6033,3,Array.from({length:5},(_,k)=>brim(a,k*.11+.55,-3)));
    }
    for(const [h,off,r,col] of [[.1,1,6,0x563723],[.23,2,2,0xd18d42],[.83,1,2,0xdcb16a],[.95,1,4,0x9d6434],[1,0,8,0x714529],[1,3.5,3.5,0xe1b76e],[.71,-4,4,0x77552d]]){
      draw(col,r,Array.from({length:43},(_,k)=>brim(k*turn/42,h,off)),6)
    }

    // Crossing strips alternate over and under each spoke.
    for(let d of [-1,1])for(let j=0;j<36;j++){
      const p=(u,w)=>{
        const a=turn*j/36+d*.26*u+w*.008;
        return brim(a,.24+.738*u,2.75+1.44*d*cos(5*PI*u))
      };
      surface(9,1,(u,w)=>point(...p(u,w),j%3===0?0xc99251:d>0?0xecbb73:0xae6d38))
    }
    for(let j=0;j<72;j++){
      const a=turn*j/72;
      draw(j%3===0?0x875b30:0xe2ac64,1.5,[brim(a,.963,6),brim(a+.01,1,8),brim(a+.019,1.028,4),brim(a+.033,1,-7)],3);
    }
    // Soft inner cap secured under the reed laths.
    add(new T.SphereGeometry(1,30,10,0,turn,0,PI/2).scale(145,100,149),0x514638,[0,312,-9]);
    add(new T.TorusGeometry(143,9,6,34),0x8f643a,[0,313,-9],PI/2);
    oval(0x77502e,[0,487,-13],31,14,31,0,0,0,15);
    oval(0xb98e52,[0,498,-13],20,6,20);
    for(let j=0;j<16;j++)oval(j%2?hair:streak,[(-1)**j*6,163-13*j,-140-j*.86],18-j*.42,24,16,(-1)**j*.4);
    for(const s of [-1,1]){
      const rope=[[s*198,367,-2],[s*170,216,14],[s*147,112,28],[s*107,49,57],[s*34,22,62],[0,17,58]];
      draw(0x543c29,5.3,rope);
      draw(0xa08451,1.25,rope.map(([x,y,z])=>[x+1,y+2,z+4]));

      for(let j=0;j<8;j++){
        const x=144-2.3*j;
        draw([0x766960,0xb3a694,0x958678][j%3],1.83,[[s*x,222+j*5,61],[s*(x-5),174,70+j*2.8],[s*(x-10),137,64+j*3.7],[s*(x-22),102+9*sin(5*j),68+j*2.7]],3)
      }
      // Flecks of grey emerge from the underlying brow, with an uneven edge.
      for(let j=0;j<15;j++){
        const start=.021+j*.057;
        const q=sin(j*8.39+s);
        surface(4,1,(t,v)=>{
          const f=start+(.114+.052*cos(j*2))*t;
          const x=22+75*f, y=208+12*sin(PI*.93*f)-9*f+q*4-1.5+5.1*t+
            (v-.5)*2.18*sin(t*PI);
          return point(s*x,y,face(x,y,4.05),[0x665c56,0x978a80,0xb8aa96,0x988b7e][j%4])
        })
      }
      // Short overlapping, tapered locks follow the cheeks and expose the smile.
      for(let j=0;j<11;j++){
        const q=j/10,a=cos(7.14*j+s),length=45+13*q+3*a;
        surface(12,3,(t,u)=>{
          const lift=sin(PI*t),r=(1.45+1.4*lift)*pow(1.001-t,.57);
          const x=2+length*sin(1.51*t)+.45*a*t;
          const y=117-9*q-7.4*t-8*t*t-18*t**5+(2*u-1)*r+1.89*a*t;
          const z=face(x,y,4.5+2.34*lift+1.4*sin(PI*u)+.98*cos(j*1.81)+3*t);
          return point(s*x,y,z,[0x8e8175,0xb3a794,0x9d9086,0xd5c9b5][j%4])
        })
      }
      for(const [x,y,x1,y1] of [[87,169,110,160],[86,175,103,177],[87,164,105,153],[63,158,82,157],[24,130,43,114],[40,109,42,92]]){
        draw(0xb37253,1.18,[[s*x,y,face(x,y,1.6)],[s*(x+x1)/2,(y+y1)/2-1.3,face((x+x1)/2,(y+y1)/2-1.3,1.4)],[s*x1,y1,face(x1,y1,1.3)]])
      }
      for(let j=0;j<2;j++)draw(0xbc7853,1.22,[[s*5,237+j*12,face(5,237+j*12,1.7)],[s*34,239+j*12,face(34,239+j*12,1.52)],[s*72,234+j*12,face(72,234+j*12,1.7)]]);
    }

    // Uneven silver whiskers are clustered around a tapered chin goatee.
    oval(0xb0a499,[0,27,108],35,38,18,0,0,-.23,14);
    for(let j=-12;j<=12;j++){
      const x=j*3.12,z=face(x,62,3),phase=7.97*j;
      const tint=[0x948779,0xa69587,0xbeb3a2,0xc3b6a2,0xaaa291][(j+15)%5];
      surface(6,8,(a,t)=>{
        const r=(5.5+1.3*cos(phase))*(1+.33*sin(PI*t))*pow(1.001-t,.65);
        const tx=x*(1-.49*t)+t*(6.2*sin(phase+4*t)+3*cos(phase));
        const ty=59+.22*abs(x)-t*(89+12*cos(phase)-.47*abs(x));
        return point(tx+r*sin(turn*a),ty,z+14*sin(2.42*t)+r*cos(turn*a),tint)
      },true);
      draw(j%2?0xd7c9b4:0x958472,.84,[[x,60+.21*abs(x),z+3],[x+3*sin(phase),45,z+12],
        [x*.84+6*sin(phase+1),19,z+20],[x*.63,1,z+19],[x*.51+6*sin(phase),-27+11*sin(phase)+.45*abs(x),z+16]],3)
    }
  }
  // Track the exact iris ranges so glances never move lashes or the sclera.
  const irises=[];
  const moveFrom=P.length;
  function rig(x,y,lift,c,blink=0,happy=0,voice=0){
    const idx=point(x,y,face(x,y,lift),c);
    bones.push([y,blink,happy,voice]);return idx;
  }
  for(const side of [-1,1]){
    const centre=young?55:lady?56:55,r=young?27:lady?26.9:26.5,eye=lady?178:175;
    const up=young?11.35:lady?10.3:8.6,down=young?8.35:lady?7.5:6.4;
    const sclera=u=>eye+(young?2.35:lady?2.15:-.8)*u;
    const arch=u=>pow(max(.0001,1-u*u),.85)*(1-.095*u);
    const dome=(u,v)=>3.3*max(0,1-u*u-v*v/245);
    const smileEye=(u,v)=>1.52*u+.27-arch(u)*(v>=0?.62:-1.45)*min(1,abs(v)/7.5);
    function eyePt(u,v,lift,tint){
      const base=sclera(u),h=base+v;
      return rig(side*(centre+r*u),h,lift+dome(u,v),tint,1.32*arch(u)-v,smileEye(u,v));
    }
    const china=clr(lady?0xffeee2:0xedddcf),warm=clr(0xb98374);
    surface(26,7,(u,v)=>{
      u=2*u-1;
      const y=arch(u)*(-down+(up+down)*v);
      return eyePt(u,y,1.8,china.clone().lerp(warm,.54*abs(u)+.33*pow(v,5)));
    });
    const irisStart=bones.length;
    const pupilAt=-.04,irisRadius=young?10.6:lady?10.35:9.6;
    function iris(width,height,y,lift,top,bottom){
      surface(20,8,(u,v)=>{
        const a=(2*u-1),q=pupilAt+width*a/r,h=height*sqrt(max(0,1-a*a));
        const l=max(-arch(q)*down,y-h),b=min(arch(q)*up,y+h);
        return eyePt(q,l*(1-v)+b*v,lift,clr(bottom).lerp(clr(top),v));
      });
    }
    iris(irisRadius+.76,irisRadius+.84,1.5,2.63,0x281b17,0x40231e);
    iris(irisRadius-.72,irisRadius-.24,1.5,3.46,0x251717,young?0x955332:0x75432d);
    iris(irisRadius*.58,irisRadius*.62,2,4.27,0x191114,0x251517);
    function gleam(a,b,size,c){
      surface(10,3,(u,v)=>{
        u=2*u-1;
        return eyePt(pupilAt+(a*side+u*size)/r,b+size*(2*v-1)*sqrt(max(0,1-u*u)),5.22,c);
      });
    }
    gleam(-3.8,lady?4.2:3.3,young?2.35:lady?1.98:1.65,0xfff9f2);
    gleam(4.6,-3,1.1,0xf5c28c);
    for(let k=irisStart;k<bones.length;k++){
      const offset=moveFrom+k*3,x=P[offset],u=(abs(x)-centre)/r;
      // Limit travel close to the lids so the curved outline remains intact.
      const offsetY=P[offset+1]-sclera(u);
      const d=1-abs(offsetY)/(arch(u)*(offsetY>0?up:down));
      irises.push([offset,max(0,min(1,d*3.2))*.75+.25,(face(x+1,P[offset+1])-face(x-1,P[offset+1]))*.5])
    }
    // The upper and lower lids wrap the cornea, moving with the blink rig.
    for(const sign of [-1,1]){
      const top=sign===1;
      surface(28,5,(p,q)=>{
        const a=p*2-1,t=arch(a),v=(top?up:-down)*t;
        const y=sclera(a)+v+sign*(q*(top?8:5.4)-.6)*sqrt(t);
        const z=1.11+(1-q)*(3.3+dome(a,v))+1.32*sin(PI*q);
        const tint=complexion.clone().lerp(crease,(top?.24:.21)*(1-q)+.05)
          .lerp(pearlSkin,sin(PI*q)*.19);
        return rig(side*(centre+r*a),y,z,tint,(1.32*t-v)*(1-.55*q),smileEye(a,v))
      });
      surface(28,1,(p,q)=>{
        const a=p*2-1,t=arch(a),v=(top?up:-down)*t;
        const thick=top?(lady?3.55:2.1)*pow(sin(PI*.83*p),.7):1.32*sin(PI*p);
        const y=sclera(a)+v+(q-.33)*thick;
        return rig(side*(centre+r*a),y,5.48+dome(a,v),top?0x3a241e:0xa96550,1.32*t-v,smileEye(a,v))
      });
    }
    surface(25,1,(p,q)=>{
      const a=p*1.89-.91,t=arch(a),y=sclera(a)+up*t+5.35*sqrt(t)+q*1.75*sin(PI*p);
      return rig(side*(centre+r*a),y,4.38,crease.clone().lerp(complexion,.1+.55*abs(2*p-1)),(1.32-up)*t*.61,smileEye(a,up*t))
    });
    if(lady){
      surface(8,1,(p,q)=>{
        const x=centre+r-3+p*10,h=sclera(1)+p*4.65+(q-.25)*3.22*(1-p);
        return rig(side*x,h,4.89,0x47281f,-1.25,1.8)
      });
      for(let j=0;j<4;j++){
        const a=.56+.107*j,y=sclera(a)+up*arch(a);
        surface(4,1,(u,v)=>rig(side*(centre+r*a+u*(3+j)),y+u*(4.1-j*.6)+(v-.5)*(1-u)*1.54,6+dome(a,y-sclera(a)),0x4b3027,(1.32-up)*arch(a),1.5))
      }
    }else{
      surface(14,1,(u,v)=>{
        const a=u*1.28-.48;
        return rig(side*(centre+a*r),sclera(a)-down*arch(a)-6.5+sin(u*PI)*(1.7*v-.7),1.75,0xbb7954,(down+1.32)*arch(a)*.16,3.7*arch(a))
      })
    }
    surface(28,4,(u,v)=>{
      const x=23+73*u,y=(lady?207:208)+(young?9.3:lady?10.6:12)*sin(PI*.93*u)-(lady?3.5:9)*u;
      const width=(lady?7.45:13.5)*min(1,.30+u*3.15)*min(1,2.43*(1-u))+.41;
      const tint=clr(lady?0x493027:0x6e5e54).lerp(complexion,.12*pow(2*v-1,2)+.28*exp(-u*12));
      return rig(side*x,y+(v-.5)*width,2.3+1.1*sin(v*PI),tint,-1.12,2.3*(1-u),1.25);
    });
  }
  const mouth=young?88:lady?86:89,span=young?39:lady?37.6:41.5;
  const gap=young?8.8:lady?1.38:7.6;
  const lipTop=clr(young?0xc26357:lady?0xb65f54:0x9c5841);
  const lipBase=clr(young?0xe78b78:lady?0xd77c6b:0xba7053);
  const seam=u=>mouth+3.36*u*u+.51*exp(-u*u*32);
  // Each oral surface has its own motion. The Cupid's bow and the upper
  // teeth follow the maxilla while the lower lip moves with the jaw.
  const mouthStart=bones.length;
  function oral(u,dy,z,c,s,v){
    const x=u*span,y=seam(u)+dy;
    const j=rig(x,y,z,c,0,5.5*u*u+s,v);
    bones[bones.length-1].push(P[j*3+2],(face(x,y+2)-face(x,y-2))*.25);
    return j;
  }
  surface(32,3,(a,b)=>{
    const u=a*2-1,g=pow(1-u*u,.81);
    return oral(u,(b-.5)*2.8*g,2.14,clr(0x5d2e29).lerp(clr(0x834035),b),g*(b-.78)*gap,g*(b*13-10));
  });
  surface(52,4,(a,b)=>{
    const u=(2*a-1)*.91,g=pow(1-u*u,.81);
    const tint=clr(lady?0xffefda:0xf4d9b3).lerp(clr(0x914b39),.45*pow(abs(u),3)+.18*b+.18*pow(abs(cos(u*PI*4)),26));
    return oral(u,(b-.38)*1.6*g,2.89,tint,g*(gap*(.22-.76*(1-b))+.15*cos(u*PI*8)),g*(b*2.7-.15));
  });
  for(const sign of [-1,1]){
    const upper=sign>0;
    surface(34,6,(a,b)=>{
      const u=a*2-1,g=pow(1-u*u,.81);
      const thick=upper?6.4+2.2*exp(-(((abs(u)-.29)/.18)**2)):8.44-1.55*u*u;
      const y=sign*g*(.54+thick*b);
      const z=2.13+g*(1.47*(1-b)+(upper?1.82:2.08)*sin(PI*b));
      const c=(upper?lipTop:lipBase).clone().lerp(clr(0x74362e),.34*pow(1-b,4)+.17*u*u);
      c.lerp(complexion,.38*pow(b,5)+.19*pow(abs(u),4));
      if(!upper)c.lerp(pearlSkin,.33*blend(u+.06,b-.52,.42,.17));
      return oral(u,y,z,c,g*gap*(upper?.22:-.78)*(1-.11*b),g*(upper?3:-10)*(1-.1*b))
    });
  }
  for(const s of [-1,1]){
    surface(10,2,(u,v)=>{
      const x=s*(span-1+5.6*u),h=seam(1)-2+u*5.54+(v-.5)*4.5*(1-u);
      return rig(x,h,2.52,crease.clone().lerp(complexion,.84*u),0,5.53)
    });
  }
  const geometry=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(P,3);
  geometry.setAttribute('position',pos);geometry.setAttribute('color',new T.Float32BufferAttribute(C,3));
  geometry.setIndex(I);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.69,side:T.DoubleSide,emissive:0x261821,emissiveIntensity:.25}));
  mesh.name=lady?'阿蘅 · 茉莉簪':'祝伯 · 江蓑笠';
  mesh.scale.setScalar(.001);mesh.receiveShadow=true;mesh.castShadow=true;parent.add(mesh);
  // Keep only the mobile tail of the source positions for glances.
  for(const it of irises)it.push(P[it[0]],P[it[0]+2]);
  P.length=C.length=I.length=0;
  let prevBlink=-1,prevSmile=-1,prevTalk=-1,prevGaze=-12;
  function pose(t,talk=0,smile=0){
    const blink=pow(max(0,cos(t*1.61+role*2.14+sin(t*.41)*.65+.96)),282);
    const phase=t+role*1.87;
    const voice=talk*(.44+.28*sin(t*15.8+role)+.18*sin(t*25.3+.46));
    const glance=(young?1.64:lady?1.45:1.16)*Math.tanh(2.15*sin(phase*1.13)+.67*sin(phase*3.7));
    const gaze=(glance-.51*sin(phase*1.44))*(1-blink)*(1-talk*.45);
    smile=min(1,smile*.85+.085+.053*sin(phase*2.22));
    if(abs(blink-prevBlink)<.004&&abs(smile-prevSmile)<.004&&abs(voice-prevTalk)<.005&&abs(gaze-prevGaze)<.06)return;
    prevBlink=blink;prevSmile=smile;prevTalk=voice;
    for(let j=0;j<bones.length;j++){
      const [y,b,h,o]=bones[j];
      const shift=blink*b+h*smile+o*voice;
      pos.array[moveFrom+3*j+1]=y+shift;
      if(j>=mouthStart&&bones[j].length>4){
        pos.array[moveFrom+3*j+2]=bones[j][4]+shift*bones[j][5];
      }
    }
    prevGaze=gaze;
    for(const [offset,amount,slope,x,z] of irises){
      const dx=amount*gaze;
      pos.array[offset]=x+dx;
      pos.array[offset+2]=z+dx*slope;
    }
    pos.clearUpdateRanges?.();pos.addUpdateRange?.(moveFrom,pos.array.length-moveFrom);
    pos.needsUpdate=true;
  }
  return pose;
}
