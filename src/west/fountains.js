// Local axes: the deer looks across the central basin. The south terrace is at +z.
function buildDashuifa(T,root){
  const {sin,cos,PI,sqrt}=Math, tau=PI*2, V=(x,y,z)=>new T.Vector3(x,y,z), jets=[];
  const shell=0xf4e7cb,chalk=0xfff5df,stone=0xd0b994,ochre=0xb89a6d,
    gold=0xe2ae51,glint=0xffdb86,band=0x966130,jade=0x306864,blue=0x1c4b55,
    copper=0x935333,copperLight=0xb87643,aged=0x603825,dark=0x3c3028,
    patina=0x316660,green=0x49847c,shadow=0x214744;
  const matte=new T.MeshPhongMaterial({vertexColors:true,specular:0x28261e,shininess:16,side:T.DoubleSide});
  const cast=new T.MeshPhongMaterial({vertexColors:true,specular:0xd4ab7c,shininess:32,side:T.DoubleSide});
  const gilt=new T.MeshPhongMaterial({vertexColors:true,specular:0xffe3a7,shininess:38,side:T.DoubleSide});
  const lamp=new T.MeshBasicMaterial({vertexColors:true});
  const surfaces=new Map(), colors=new Map();
  let frame=new T.Matrix4(),basis=new T.Quaternion(),origin=V(0,0,0),up=V(0,1,0),scalar=1;
  function local(x,y,z,yaw=0,s=1){
    scalar=s;basis.setFromAxisAngle(up,yaw);origin.set(x,y,z);
    frame.compose(origin,basis,V(s,s,s));
  }
  const world=a=>V(...a).applyMatrix4(frame).toArray();
  function jet(kind,a,b,h,r){jets.push({kind,from:world(a),to:world(b),arc:h*scalar,r:r*scalar})}
  function batch(mat){
    if(!surfaces.has(mat))surfaces.set(mat,{p:[],c:[],idx:[]});
    return surfaces.get(mat);
  }
  function tint(c){
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  function vertex(b,p,c,k=1){
    const t=tint(c);p.applyMatrix4(frame);
    b.p.push(p.x,p.y,p.z);b.c.push(k*t.r,k*t.g,k*t.b);
  }
  function grid(mat,col,n,m,point,closed=true,shade=null){
    const b=batch(mat),base=b.p.length/3,stride=n+(closed?0:1);
    for(let j=0;j<=m;j++)for(let i=0;i<stride;i++){
      vertex(b,point(i/n,j/m,i,j),col,shade?shade(i/n,j/m,i,j):1);
      if(j===m||i===n)continue;
      const a=base+j*stride+i,h=base+j*stride+(i+1)%stride;
      b.idx.push(a,h,a+stride,h,h+stride,a+stride);
    }
  }
  // Turn a profile around Y. Varying the radius with longitude gives carved flutes.
  function turn(mat,c,x,z,profile,n=24,rz=1,flutes=0,gain=.035){
    grid(mat,c,n,profile.length-1,(u,v,i,j)=>{
      const a=u*tau,[y,r]=profile[j],d=r*(1+gain*cos(a*flutes)*(flutes?1:0));
      return V(x+sin(a)*d,y,z+cos(a)*d*rz);
    },true,(u,v)=>.86+.14*v+(flutes?.06*cos(u*tau*flutes):0));
  }
  function disk(mat,c,x,y,z,r,h,n=18,rz=1){
    turn(mat,c,x,z,[[y-h/2,0],[y-h/2,r],[y+h/2,r],[y+h/2,0]],n,rz);
  }
  function oval(mat,c,x,y,z,rx,ry,rz,tilt=0,n=10,m=6,lean=0){
    const a=cos(tilt),b=sin(tilt),d=sin(lean),e=cos(lean);
    grid(mat,c,n,m,(u,v)=>{
      const p=PI*(v-.5),l=cos(p),w=rx*sin(u*tau)*l,t=ry*sin(p),q=rz*cos(u*tau)*l;
      const h=t*e-q*d;
      return V(x+a*w-h*b,y+a*h+w*b,z+q*e+t*d);
    },true,(u,v)=>.75+.28*v);
  }
  function block(c,x,y,z,w,h,d,angle=0,mat=matte){
    const b=batch(mat),X=cos(angle),Y=sin(angle);
    for(let [i,j,k]of [[0,1,2],[1,2,0],[2,0,1]])for(const s of [-1,1]){
      const l=b.p.length/3;
      for(const [u,v]of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        const a=[0,0,0];a[i]=u*.5;a[j]=v*.5;a[k]=s*.5;
        const p=a[0]*w,q=a[1]*h;
        vertex(b,V(x+p*X-q*Y,y+p*Y+q*X,z+a[2]*d),c,k===1&&s<0?.73:1);
      }
      if(s>0)b.idx.push(l,l+1,l+2,l,l+2,l+3);else b.idx.push(l,l+2,l+1,l,l+3,l+2);
    }
  }
  // Smooth anatomical sections follow the tangent without twisting at the knees.
  function sweep(mat,c,rows,n=8){
    const path=rows.map(a=>V(a[0],a[1],a[2])),slices=[];
    let b=V(0,0,1);
    for(let j=0;j<rows.length;j++){
      const f=path[Math.min(j+1,path.length-1)].clone().sub(path[Math.max(j-1,0)]).normalize();
      if(Math.abs(f.dot(b))>.95)b=V(1,0,0);
      const a=V().crossVectors(b,f).normalize();
      b=V().crossVectors(f,a).normalize();
      slices.push([a.multiplyScalar(rows[j][3]),b.clone().multiplyScalar(rows[j][4]??rows[j][3])]);
    }
    grid(mat,c,n,rows.length-1,(u,v,i,j)=>{
      const [a,b]=slices[j];
      return path[j].clone().addScaledVector(a,cos(u*tau)).addScaledVector(b,sin(u*tau));
    },true,(u,v)=>.93+.07*cos(u*tau));
  }
  const line=(mat,c,r,...p)=>sweep(mat,c,p.map(a=>[...a,r]),6);
  // Segmented mouldings, thin brass fillets and fluted plinths.
  function basin(x,z,rx,rz,n){
    const trim=[[.105,.48],[.26,.48],[.31,.385],[.36,.305],[.58,.305],[.64,.395],[.73,.401],[.8,.325],[.8,-.128],[.75,-.18],[.3,-.18]];
    const bands=[stone,shell,ochre,stone,shell,gold,chalk,shell,chalk,stone];
    for(let i=0;i<trim.length-1;i++){
      const c=bands[i];
      grid(c===gold?gilt:matte,c,n,1,(u,v)=>{
        const [y,d]=trim[i+v],a=tau*u;
        return V(x+(rx+d)*sin(a),y,z+(rz+d)*cos(a));
      },true,(u,v,k)=>i===3?.85+.15*v:.985+.025*sin(k*3.1));
    }
    for(let i=0;i<n;i+=2){
      const a=i*tau/n,p=(k,y)=>V(x+(rx+k)*sin(a),y,z+(rz+k)*cos(a));
      const b=batch(matte),j=b.p.length/3;
      for(const s of [-1,1])for(let k of [-.12,.328]){
        const v=p(k,.802);v.x+=cos(a)*s*.008;v.z-=sin(a)*s*.008;vertex(b,v,stone);
      }
      b.idx.push(j,j+2,j+1,j+1,j+2,j+3);
    }
  }
  basin(0,5,11,8,104);
  for(let x of [-16,16])basin(x,10,4.3,4.3,56);
  // The central stag is a single burnished casting in a lively, half-raised gait.
  function stag(){
    turn(matte,stone,0,0,[[-1.1,2.37],[-.76,2.37],[-.72,2.17],[-.61,2.17],[-.54,2.32],[-.19,1.98],[-.12,2.11],[0,2.11],[0,0]],32,.52);
    disk(gilt,gold,0,-.115,0,2.135,.076,36,.52);
    turn(cast,jade,0,0,[[-.67,2.24],[-.48,2.24],[-.46,2.06]],32,.52);
    sweep(cast,copper,[[-1.45,1.4,0,.025],[-1.38,1.46,0,.35,.29],[-1.14,1.48,0,.565,.444],[-.78,1.5,0,.54,.436],[-.4,1.46,0,.476,.386],[.14,1.414,0,.551,.45],[.53,1.43,0,.629,.469],[.789,1.505,0,.549,.402],[.988,1.643,0,.41,.357],[1.21,1.9,0,.325,.275]],16);
    sweep(cast,copper,[[.52,1.55,0,.508,.406],[.771,1.832,0,.427,.365],[.878,2.087,0,.362,.303],[.948,2.342,0,.292,.241],[1.071,2.683,0,.26,.21],[1.126,2.861,0,.257,.204]],14);
    sweep(cast,copperLight,[[1.1,2.563,0,.115],[1.1,2.748,0,.271,.248],[1.142,2.94,0,.274,.237],[1.224,3.08,0,.227,.198],[1.346,3.29,0,.16,.135],[1.43,3.485,0,.132,.126],[1.453,3.54,0,.084]],14);
    oval(cast,dark,1.45,3.508,0,.117,.095,.114,-.4);
    oval(cast,aged,1.548,3.418,0,.089,.078,.097,-.4);
    for(const s of [-1,1]){
      const f=s>0;
      // Sloped haunches, hocks, fetlocks and cloven hooves.
      const hoof=f?-1.451:-.728;
      oval(cast,copper,-.954,1.32,s*.252,.393,.558,.221,.369,12,8);
      sweep(cast,copper,[[-1.126,1.58,.266*s,.273,.196],[-.952,1.205,.288*s,.288,.192],[-.846,1.031,.289*s,.198,.15],[hoof+.068,.619,.325*s,.095],[hoof,.547,.338*s,.092],[hoof,.234,.341*s,.065],[hoof+.015,.169,.342*s,.092],[hoof+.04,.1,.344*s,.074]],10);
      oval(cast,dark,hoof+.083,.078,.344*s,.131,.091,.081,.15);
      oval(cast,copper,.616,1.486,.29*s,.247,.432,.176,.148,12,7);
      const leg=f?[[.6,1.453,.296,.194],[.65,1.09,.324,.14],[.89,.87,.324,.097],[1.194,.848,.325,.088],[1.097,.696,.325,.07],[.929,.544,.325,.058],[.868,.481,.325,.073],[.939,.35,.325,.069]]:
        [[.613,1.42,.29,.184],[.668,1.09,.32,.144],[.589,.699,.33,.078],[.61,.594,.338,.093],[.643,.265,.341,.051],[.671,.184,.342,.084],[.714,.105,.344,.07]];
      sweep(cast,copperLight,leg.map(([x,y,z,r])=>[x,y,z*s,r]),10);
      oval(cast,dark,f?.964:.767,f?.344:.073,.341*s,.126,.084,.078,f?-.82:.07);
      // Eyes, slim brow lines and swept ears.
      oval(cast,band,1.194,2.966,s*.212,.117,.088,.041,.17);
      oval(cast,dark,1.205,2.97,s*.236,.082,.05,.03,.4);
      oval(gilt,glint,1.23,2.985,s*.264,.017,.02,.009);
      sweep(cast,copper,[[1.063,2.86,.151*s,.077],[.892,2.907,.255*s,.113],[.748,2.882,.411*s,.082],[.635,2.871,.506*s,.006]]);
      line(cast,aged,.025,[.93,2.989,.243*s],[.77,2.95,.389*s],[.655,2.896,.49*s]);
      // Forked antlers graduate from dark ochre at the burr to light gold at the tips.
      const rack=(a,c=gold)=>sweep(gilt,c,a.map(([x,y,z,r])=>[x,y,z*s,r]),9);
      rack([[1.014,3,.122,.105],[.951,3.24,.177,.089],[.786,3.52,.272,.078],[.456,3.745,.361,.07],[.19,3.979,.444,.055],[.064,4.271,.503,.033],[.078,4.48,.531,.001]]);
      rack([[.889,3.336,.215,.059],[.946,3.585,.295,.056],[1.117,3.84,.31,.037],[1.197,4.041,.319,.002]],glint);
      rack([[.5,3.717,.355,.058],[.57,4.057,.447,.044],[.751,4.286,.465,.028],[.81,4.528,.471,.001]]);
      rack([[.202,3.959,.439,.052],[-.09,4.036,.549,.042],[-.348,4.254,.58,.024],[-.43,4.404,.571,.002]]);
      rack([[.576,4.044,.44,.03],[.44,4.239,.503,.026],[.452,4.406,.552,.002]],glint);
      for(let j=0;j<9;j++){
        const x=-1.16+.117*j,p=1.655+.073*sin(j*.89),z=.397-.066*Math.pow(j/9,3);
        oval(gilt,gold,x,p,s*(z-.028*sin(j*.89)),.039,.031,.036);
      }
    }
    sweep(cast,copperLight,[[-1.233,1.813,0,.125],[-1.432,1.72,0,.088],[-1.587,1.54,-.064,.086],[-1.562,1.41,-.072,.01]]);
    line(gilt,gold,.047,[.687,2.278,0],[.765,2.221,.237],[.998,2.15,.305],[1.241,2.067,.21],[1.286,2.061,0],[1.222,2.062,-.211],[.994,2.159,-.305],[.771,2.227,-.236],[.687,2.278,0]);
    oval(gilt,glint,1.291,1.989,0,.069,.107,.099);
    jet('deer',[1.554,3.462,0],[2.91,-.83,.36],6.38,.091);
  }
  local(-.27,1.5,5,-.32,1.09);stag();

  function hound(i,dist){
    const q=(i%5)/4,lead=i%2?1:-1;
    turn(matte,stone,0,0,[[-.44,1.02],[-.2,1.02],[-.16,.941],[-.068,.968],[0,.994],[0,0]],16,.49);
    disk(gilt,gold,0,-.107,0,.977,.045,16,.49);
    sweep(cast,patina,[[-.73,.787,0,.053],[-.607,.785,0,.249,.205],[-.378,.788,0,.248,.191],[.028,.722,0,.252,.221],[.296,.721,0,.337,.23],[.468,.783,0,.26,.21],[.54,.938,0,.175]],10);
    sweep(cast,green,[[.278,.764,0,.278,.203],[.45,.925,0,.208,.187],[.52,1.128,0,.161],[.612,1.224,0,.169]],9);
    sweep(cast,patina,[[.458,1.154,0,.083],[.568,1.259,0,.169,.174],[.683,1.29,0,.17,.164],[.794,1.295,0,.107,.111],[.949,1.389,0,.078,.087],[1.01,1.423,0,.066]],10);
    oval(cast,dark,1.009,1.435,0,.063,.054,.088,.63,8,5);
    sweep(cast,shadow,[[.66,1.183,0,.066],[.853,1.208,0,.047],[.989,1.298,0,.035]]);
    for(const s of [-1,1]){
      const z=s*.149,u=s===lead;
      oval(cast,patina,-.429,.586,z,.159,.278,.121,.52,8,5);
      const back=u?-.717:-.352;
      sweep(cast,patina,[[-.494,.76,z,.146],[-.385,.476,z,.105],[back-.072,.243,z,.057],[back-.036,.128,z,.043],[back,.058,z,.045]],7);
      oval(cast,green,back+.046,.043,z,.1,.05,.046,.04,7,4);
      const foot=!u?.447:.264,raised=q>.2&&u,fx=raised?.71+q*.063:foot;
      sweep(cast,green,[[.314,.803,z,.144],[.327,.59,z,.126],[.291,.47,z,.074],[raised?.566:foot-.047,raised?.381:.24,z,.062],[fx-.022,raised?.25:.091,z,.046],[fx,raised?.222:.036,z,.05]],7);
      oval(cast,patina,fx+.048,raised?.213:.04,z,.096,.047,.051,raised?-.4:.02,7,4);
      oval(gilt,glint,.733,1.343,z*.962,.04,.036,.024,.22,7,4);
      oval(cast,dark,.742,1.344,z*1.073,.026,.024,.015,.2,6,4);
      sweep(cast,shadow,[[.595,1.329,z,.039],[.513,1.289,z*1.28,.087,.048],[.472,1.172,z*1.38,.077,.042],[.461,1.082,z*1.302,.015]],7);
    }
    sweep(cast,green,[[-.607,.886,0,.065],[-.82,1.047,.06*lead,.061],[-.945,1.3-q*.23,.136*lead,.047],[-1.12,1.33-q*.25,.17*lead,.036],[-1.23,1.172-q*.21,.155*lead,.005]],7);
    sweep(gilt,gold,[[.453,.982,0,.209,.19],[.493,1.065,0,.192,.18]],12);
    oval(gilt,gold,.659,.902,0,.049,.065,.057);
    jet('dog',[1.013,1.355,0],[dist-1.69,-.288,.17*lead],1.07+q*.39,.045);
  }
  for(let i=0;i<10;i++){
    const a=tau*(i+.5)/10,x=9.219*sin(a),z=6.51*cos(a);
    const s=1.09+.073*sin(i*2.356);
    local(x,.966,z+5,Math.atan2(z,-x),s);hound(i,sqrt(x*x+z*z)/s);
  }

  // Scale and alternate stones of the two symmetrical water towers.
  const finial=(x,z,y,s)=>{
    turn(gilt,gold,x,z,[[0,.28],[.09,.3],[.15,.226],[.28,.177],[.36,.232],[.46,.27],[.55,.206],[.68,.157],[.84,.085],[1,.016]].map(([a,r])=>[y+a*s,r*s]),18,1,6,.11);
    oval(lamp,glint,x,y+.948*s,z,.075*s,.119*s,.075*s);
  };
  function tower(){
    turn(matte,stone,0,0,[[.39,1.92],[.81,1.92],[.915,1.83],[.985,1.83],[1.052,1.597],[1.251,1.597],[1.391,1.495],[1.425,1.495],[1.429,0]],32,1,8,.063);
    turn(matte,shell,0,0,[[1.368,1.35],[1.619,1.04],[1.766,.976],[2.313,.85],[2.511,.624],[2.913,.547],[3.078,.649],[3.167,.626],[3.779,.491],[4.364,.396],[5.831,.382],[6.401,.24],[7.237,.185]],32,1,8,.068);
    for(const [y,r,h] of [[.921,1.862,.06],[1.285,1.641,.056],[1.541,1.18,.104],[1.749,1.014,.055],[2.425,.849,.056],[3.156,.744,.089],[5.669,.478,.089]]){
      disk(gilt,gold,0,y,0,r,h,24);
    }
    for(let i=0;i<8;i++){
      const a=i*tau/8,dx=sin(a),dz=cos(a);
      oval(matte,chalk,dx*.954,2.015,dz*.954,.159,.31,.159,0,8,5);
      oval(gilt,gold,dx*1.059,1.961,dz*1.059,.106,.13,.106,0,8,5);
      const trail=[[.732,2.341],[.88,2.194],[1.002,2.071],[1.014,1.97],[.963,1.92]];
      line(gilt,gold,.053,...trail.map(([r,y])=>[dx*r,y,dz*r]));
      if(i%2===0)finial(dx*1.456,dz*1.456,1.384,.718);
    }
    for(let j=0;j<3;j++){
      const y=[3.427,5.48,7.339][j],r=[1.811,1.321,.956][j],s=[1,.882,.772][j];
      const plate=(mat,c,profile)=>turn(mat,c,0,0,profile.map(([k,a])=>[y+k*s,a*r]),40,1,10,.037);
      plate(matte,shell,[[-.823,.297],[-.794,.48],[-.71,.504],[-.635,.597],[-.593,.703],[-.516,.781],[-.289,.94],[-.224,1],[-.04,1],[.021,.964],[.021,.897],[-.138,.854],[-.43,.394]]);
      plate(gilt,gold,[[-.258,.951],[-.201,1.031],[-.173,1.038],[-.118,.989]]);
      plate(matte,blue,[[-.609,.667],[-.513,.815],[-.329,.922]]);
      plate(gilt,glint,[[-.83,.303],[-.795,.501],[-.74,.513],[-.7,.493]]);
      for(let i=0;i<10;i++){
        const a=tau*(i+.5)/10,dx=sin(a),dz=cos(a);
        const pt=(v,k)=>[dx*r*v,y+k*s,dz*r*v];
        const bot=pt(.368,-.759),mid=pt(.758,-.575),top=pt(.963,-.242);
        line(gilt,gold,.051*s,bot,mid,top);
        oval(gilt,gold,...pt(.83,-.444),.083*s,.117*s,.083*s,0,7,4);
        if(i%2===0)jet('tower',pt(.979,-.05),j===0?[dx*3.531,.66,dz*3.531]:[dx*r*1.173,[0,3.34,5.39][j],dz*r*1.173],j===0?.403:.158,.05*s);
      }
      if(j!==2){
        turn(cast,jade,0,0,[[y-.182,.1],[y-.152,.667*s],[y+.102,.75*s],[y+.232,.543*s],[y+.337,.396*s],[y+.812,.343*s],[y+.931,.509*s],[y+1.219,.46*s]],28,1,7,.09);
        for(let k of [0,.229,.921])disk(gilt,gold,0,y+k,0,(k===0?.741:.573)*s,.104*s,20);
        for(let i=0;i<4;i++){
          const a=i*PI*.5,dx=sin(a),dz=cos(a),pt=(r,b)=>[dx*r*s,y+b,dz*r*s];
          sweep(matte,chalk,[[...pt(.701,.173),.094],[...pt(.808,.411),.101],[...pt(.732,.736),.102],[...pt(.541,1.09),.134],[...pt(.462,1.227),.067]],7);
        }
      }
    }
    turn(cast,jade,0,0,[[7.152,.372],[7.513,.523],[7.672,.392],[7.891,.262],[8.004,.321],[8.078,.224]],24,1,8,.105);
    disk(gilt,gold,0,7.555,0,.54,.093,20);finial(0,0,8.003,1.06);
    for(let j=0;j<5;j++){
      const a=j*tau/5;jet('tower',[.184*sin(a),8.09,.184*cos(a)],[3.161*sin(a),.67,3.161*cos(a)],3.44,.055);
    }
    jet('tower',[0,9.074,0],[.76,.67,3.333],5.74,.078);
  }
  for(let s of [-1,1]){local(16*s,0,10,s*.571);tower()}
  local(0,0,0);

  // Niche behind the deer: layered courses around a ribbed scallop,
  // suspended shell basins stepping forward to the reflecting pond.
  const archY=6.667;
  function arch(c,r1,r2,front,back,mat=matte,start=0,end=PI,n=44){
    for(let [R,d,L,e]of [[r2,front,r1,front],[r1,back,r2,back],[r2,back,r2,front],[r1,front,r1,back]]){
      grid(mat,c,n,1,(u,v)=>{
        const a=start+u*(end-start),r=v?L:R;
        return V(cos(a)*r,archY+r*sin(a),v?e:d);
      },false);
    }
  }
  block(stone,0,3.373,-7.604,6.27,6.61,.56);
  block(blue,0,3.681,-7.229,4.9,5.999,.16);
  arch(blue,0,2.31,-7.154,-7.547);
  arch(stone,2.24,3.413,-6.585,-7.924);
  arch(chalk,2.255,2.4,-6.331,-6.69);
  arch(gold,2.419,2.494,-6.305,-6.691,gilt);
  arch(ochre,2.498,2.563,-6.524,-6.706);
  for(let j=0;j<21;j++){
    const p=j*PI/21+.005,q=(j+1)*PI/21-.005,a=.5*(p+q);
    arch(j%2?shell:chalk,2.56,3.13,-6.51,-6.69,matte,p,q,3);
    oval(gilt,gold,cos(a)*2.821,archY+sin(a)*2.821,-6.483,.088,.164,.082,a-PI/2,8,5);
  }
  arch(chalk,3.099,3.201,-6.363,-6.687);
  arch(gold,3.20,3.261,-6.321,-6.681,gilt);
  arch(shell,3.261,3.411,-6.423,-6.926);
  arch(ochre,3.411,3.52,-6.494,-7.777);
  arch(chalk,3.491,3.643,-6.307,-7.884);
  grid(matte,shell,68,14,(u,v)=>{
    const a=PI*u,b=v*PI/2,d=2.241*sin(b)*(1+.027*cos(a*34));
    return V(cos(a)*d,6.581+d*sin(a),-7.078+.55*v+.088*cos(a*34)*sin(b));
  },false,(u,v)=>.78+.14*v+.15*cos(u*34*PI));
  for(let j=0;j<18;j++){
    const a=PI*j/17;
    line(gilt,gold,.025,[.361*cos(a),6.59+.361*sin(a),-6.81],[1.62*cos(a),6.59+1.62*sin(a),-6.693],[2.225*cos(a),6.59+2.225*sin(a),-6.413]);
  }
  function curl(x,y,z,s,r,c=gold){
    let p=[];
    for(let j=0;j<15;j++){
      const a=j*.502,d=(1-j*.06)*r;
      p.push([x+s*d*sin(a),y+d*cos(a),z+.012*j,r*(.154-.069*j/14)]);
    }
    sweep(gilt,c,p,6);
  }
  for(const s of [-1,1]){
    block(shell,s*3.301,3.327,-7.288,2.102,6.574,1.313);
    block(ochre,s*3.305,5.013,-6.579,1.775,4.191,.195);
    for(let i=0;i<2;i++){
      const x=s*(2.677+i*1.269),z=-6.13-i*.097;
      for(let [y,h,w,c]of [[.248,.391,1.31,stone],[.504,.148,1.192,shell],[1.073,1.069,.977,chalk],[1.64,.15,1.186,shell],[1.799,.143,1.063,stone],[6.181,.227,1.146,shell],[6.362,.158,1.27,stone],[6.483,.109,1.362,gold],[6.659,.212,1.43,chalk],[6.899,.24,1.191,shell]]){
        block(c,x,y,z,w,h,w,0,c===gold?gilt:matte);
      }
      block(ochre,x,1.073,z-.02+.55,.749,.811,.122);
      block(chalk,x,1.073,z+.594,.65,.704,.09);
      oval(gilt,gold,x,1.072,z+.654,.14,.22,.067);
      turn(matte,chalk,x,z,[[1.836,.429],[1.919,.487],[2.075,.416],[2.191,.358],[5.723,.305],[5.804,.379],[5.96,.401],[6.222,.51]],40,1,10,.074);
      for(let [y,r,h,c]of [[1.908,.501,.081,gold],[2.05,.439,.084,stone],[2.174,.404,.052,gold],[5.627,.381,.154,shell],[5.712,.4,.065,gold],[5.969,.457,.119,stone]])disk(c===gold?gilt:matte,c,x,y,z,r,h,20);
      for(let j=-3;j<=3;j++){
        const a=j*.469,h=5.984-.05*(j%2);
        oval(matte,chalk,x+.439*sin(a),h,z+.439*cos(a),.133,.257,.107,-.441*sin(a),7,4,.39*cos(a));
        oval(gilt,gold,x+.517*sin(a),h,z+.517*cos(a),.057,.176,.057,-.46*sin(a),7,4,.51*cos(a));
      }
      for(let d of [-1,1])curl(x+.362*d,6.142,z+.47,d,.189);
    }
    for(let [y,h,w,c]of [[.34,.338,2.72,shell],[1.59,.18,2.64,shell],[6.718,.14,2.821,stone],[7.024,.2,2.692,chalk]])block(c,s*3.274,y,-6.319,w,h,1.626);
    const ad=3.964*s;
    turn(matte,shell,ad,-6.4,[[7.094,.461],[7.286,.467],[7.51,.301],[7.677,.394],[7.943,.501],[8.093,.409],[8.17,.311],[8.279,.466],[8.37,.443],[8.37,.01]],24,1,8,.075);
    disk(gilt,gold,ad,7.573,-6.401,.424,.092);
    disk(gilt,gold,ad,8.277,-6.401,.487,.061);
    finial(ad,-6.406,8.376,.771);
    curl(3.453*s,7.568,-6.135,s,.366,stone);
    curl(1.718*s,10.072,-6.694,s,.531,stone);
    curl(.758*s,10.704,-6.581,-s,.544);
    sweep(matte,shell,[[2.466*s,9.528,-6.917,.037],[2.081*s,9.862,-6.917,.149],[1.631*s,9.958,-6.917,.286],[1.241*s,10.106,-6.917,.324],[.6*s,10.902,-6.917,.257]]);
    for(let j=0;j<5;j++){
      oval(matte,chalk,s*(1.12+j*.221),10.327-j*.135,-6.715,.123,.327,.127,-s*.82,8,5);
    }
  }
  // Gilded crest and a floret at the arch keystone.
  for(const [z,r,c,mat]of [[-6.855,.816,stone,matte],[-6.686,.763,chalk,matte],[-6.591,.596,gold,gilt],[-6.515,.531,blue,matte]]){
    oval(mat,c,0,10.682,z,r,1.33*r,.222,0,18,10);
  }
  for(let j=0;j<8;j++){
    const a=tau*j/8;
    oval(gilt,gold,sin(a)*.245,10.681+cos(a)*.313,-6.293,.073,.217,.064,-a,7,5);
  }
  oval(lamp,glint,0,10.68,-6.228,.151,.17,.085);
  finial(0,-6.789,11.561,.692);

  // Lion's head spout and shell relief.
  for(let i=0;i<19;i++){
    const a=tau*i/19;
    oval(gilt,i%2?band:gold,.511*sin(a),7.041+.493*cos(a),-6.428,.146,.36,.19,-a,8,5);
  }
  oval(cast,copperLight,0,7.04,-6.175,.507,.592,.317,0,16,9);
  for(let s of [-1,1]){
    oval(gilt,gold,.247*s,7.107,-5.9,.217,.122,.085,.38*s,9);
    oval(cast,dark,.221*s,7.042,-5.856,.111,.068,.063,.41*s,7);
    oval(lamp,glint,.206*s,7.044,-5.793,.047,.051,.02,0,7,4);
    oval(gilt,gold,.145*s,6.801,-5.897,.214,.171,.154);
    curl(.377*s,6.713,-6.082,-s,.191);
  }
  oval(cast,dark,0,6.903,-5.771,.155,.11,.096);
  oval(cast,dark,0,6.674,-5.815,.154,.146,.137);
  jet('shell',[0,6.679,-5.714],[0,5.891,-5.074],.105,.123);
  const courses=[[5.962,1.215,1.256],[4.397,1.647,2.091],[2.792,2.025,3.198],[1.467,2.333,4.359]];
  for(let j=0;j<courses.length;j++){
    const [y,rx,depth]=courses[j];
    const point=(u,r=1,h=0)=>{
      const a=(u-.5)*PI,f=1+.031*cos(26*a);
      return [rx*f*r*sin(a),y+h,-6.111+depth*f*r*cos(a)];
    };
    const prof=[[-.937,.167],[-.802,.394],[-.622,.579],[-.437,.779],[-.224,.944],[-.191,.984],[-.105,1],[0,1],[0,.924],[-.13,.918],[-.438,.615],[-.683,0]];
    grid(matte,chalk,52,prof.length-1,(u,v,k,m)=>V(...point(u,prof[m][1],prof[m][0])),false,(u,v)=>.72+v*.31+.091*cos(u*26*PI));
    grid(gilt,gold,52,1,(u,v)=>V(...point(u,1.004,-.106+.069*v)),false);
    grid(matte,jade,52,1,(u,v)=>V(...point(u,.925*v,-.069)),false);
    for(let k=0;k<=12;k++){
      const u=(k+.5)/13;
      line(matte,shell,.044,point(u,.219,-.931),point(u,.622,-.6),point(u,.774,-.456),point(u,.938,-.206));
    }
    block(stone,0,y-.439,-6.489,rx*1.302,.583,1.153);
    for(let k=-2;k<=2;k++){
      const u=.5+k*.091;
      const dest=j===3?[k*.913,.67,-1.065+.223*Math.abs(k)]:[k*.31,y-(courses[j][0]-courses[j+1][0])-.059,-6.111+(courses[j+1][2]-.218)*cos(k*.234)];
      jet('shell',point(u,1,.001),dest,.103,.078);
    }
  }
  for(const [mat,b] of surfaces){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    g.setIndex(b.idx);g.computeVertexNormals();g.computeBoundingSphere();
    const mesh=new T.Mesh(g,mat);mesh.name=mat===matte?'石龛与水盘':mat===gilt?'鎏金花饰':mat===cast?'鹿犬与青铜器':'铜灯';
    mesh.castShadow=mat!==lamp;mesh.receiveShadow=mat!==lamp;root.add(mesh);
  }
  matte.emissive.setHex(0xffbe7d);cast.emissive.setHex(0xaa774d);gilt.emissive.setHex(0xffad42);
  return {jets,update(t,season,night){
    matte.emissiveIntensity=.011+.174*night;
    cast.emissiveIntensity=.019+.144*night;
    gilt.emissiveIntensity=.037+(.309+.025*sin(t*2.13))*night;
    lamp.color.setScalar(.75+night*(1.38+.13*sin(t*2.6)));
  }};
}
