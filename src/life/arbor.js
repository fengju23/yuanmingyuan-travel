// Open on both sides and towards the water. All dimensions are in metres.
function makeArbor11(T){
  const root=new T.Group();root.name='紫藤花架 · 湖畔小宴';
  const {sin,cos,PI,abs,min,max,pow}=Math,tau=2*PI,S=[-1,1];
  let seed=43489;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647),noise=()=>2*rand()-1;
  const V=(...v)=>new T.Vector3(...v);
  const swatches=new Map();
  function paint(c){
    if(c.isColor)return c;
    if(!swatches.has(c))swatches.set(c,new T.Color(c));
    return swatches.get(c)
  }
  // One atlas for trailing racemes, compound leaves, brocade and silk.
  const board=document.createElement('canvas');board.width=board.height=1024;
  const pen=board.getContext('2d');
  pen.lineCap=pen.lineJoin='round';
  function oval(x,y,rx,ry,a,c){
    pen.fillStyle=c;pen.beginPath();pen.ellipse(x,y,rx,ry,a,0,tau);pen.fill()
  }
  function line(c,w,...points){
    pen.lineWidth=w;pen.strokeStyle=c;pen.beginPath();pen.moveTo(...points[0]);
    for(const p of points.slice(1))pen.lineTo(...p);pen.stroke()
  }
  function petal(x,y,R,t,h){
    pen.save();pen.translate(x,y);pen.rotate(t);pen.scale(R,R);
    oval(0,5,22,16,0,h[0]);oval(-11,-3,15,13,.4,h[1]);oval(11,-3,15,13,-.4,h[1]);
    oval(-8,5,9,14,-.57,h[2]);oval(8,7,8,12,.51,h[2]);oval(0,12,7,12,0,h[0]);
    oval(1,-2,4.9,3.1,0,'#fff2ac');pen.restore()
  }
  const petals=[['#7947b2','#ecdcff','#b581e4'],['#6849b2','#cec6ff','#a69af0'],['#965eb1','#fff1ff','#da9ae2'],['#593880','#b193de','#885ec9']];
  for(let j=0;j<3;j++){
    const x0=128+256*j,spine=u=>x0+11*sin(u*6.6+j)*u;
    pen.save();pen.beginPath();pen.rect(j*256+6,5,244,754);pen.clip();
    pen.beginPath();pen.lineWidth=5;pen.strokeStyle='#749548';pen.moveTo(x0,8);
    pen.bezierCurveTo(x0-4,80,x0+11,560,spine(1),737);pen.stroke();
    for(let i=0;i<132;i++){
      const u=1-i/132,w=pow(1-u,.71)*.9+.2;
      const t=i*2.39996,dx=75*sin(t)*w,y=63+662*u+noise()*8;
      const R=w*(.81+.56*rand());
      line('#765568',3,[spine(u),y-30],[spine(u)+dx,y]);
      petal(spine(u)+dx,y,R,noise()*.65,(cos(t)<-.55||rand()<.15)?petals[3]:petals[j])
    }
    pen.restore()
  }
  pen.save();pen.beginPath();pen.rect(775,6,244,753);pen.clip();
  for(let p=0;p<3;p++){
    const bend=(p-1)*45,ax=u=>896+u*bend+11*sin(u*5+p),h=p===1?660:420;
    for(let i=0;i<14;i++){
      const t=i/14,x=ax(t),y=9+h*t,k=i%2===0?1:-1;
      line('#627d35',5,[x,y],[ax(t+1/14),y+h/14]);
      pen.save();pen.translate(x,y);pen.rotate(-k*(1.1-.62*t));
      const s=.78+rand()*.37;pen.scale(s,s);
      pen.fillStyle=['#7fb35b','#52976c','#9dc868','#65904f'][i%4];
      pen.beginPath();pen.moveTo(0,0);pen.bezierCurveTo(-32,21,-19,73,3,104);
      pen.bezierCurveTo(18,70,33,11,0,0);pen.fill();
      line('#d9e89199',2.5,[0,0],[-3,51],[3,97]);pen.restore();
    }
  }
  pen.restore();
  function bandGradient(x,y,w,h,A,B){
    const g=pen.createLinearGradient(x,y,x,y+h);
    g.addColorStop(0,A);g.addColorStop(.5,B);g.addColorStop(1,A);
    pen.fillStyle=g;pen.fillRect(x,y,w,h)
  }
  function blossom(x,y,s,t,p,q){
    for(let j=0;j<6;j++){
      const a=t+j*PI/3;oval(x+cos(a)*s,y+sin(a)*s,s*.87,s*.63,a,p)
    }
    oval(x,y,s*.54,s*.54,0,q)
  }
  for(let j=0;j<2;j++){
    const y=772+j*126;
    bandGradient(3,y,752,118,...(j?['#701c26','#bd3d28']:['#173c45','#217875']));
    for(const i of S)for(const h of [43,50])line('#ffcb71',h===43?2:4,[10,y+59+i*h],[749,y+59+i*h]);
    for(let i=0;i<6;i++){
      const x=69+i*124;
      line('#e9ad51',2,[x-62,y+60],[x,y+20],[x+62,y+60],[x,y+98],[x-62,y+60]);
      blossom(x,y+59,15,i*.25,j?'#f5c477':'#fdd098',j?'#b34324':'#b3482d');
      for(const s of S)oval(x+s*38,y+59,10,6,s*.11,j?'#f8de92':'#9cde9d')
    }
  }
  bandGradient(771,772,249,249,'#ec7628','#fff6b5');
  for(let j=0;j<22;j++)line('#8c370b28',1,[776,784+10*j],[1016,784+10*j]);
  line('#9f421c',5,[774,976],[852,937],[894,878],[988,841]);
  line('#9f421c',3,[854,932],[934,922],[976,886]);
  for(const [x,y] of [[828,939],[879,889],[930,859],[968,887],[925,920],[898,863]]){
    blossom(x,y,11+rand()*7,.29,'#d44d24','#ffcf50');
  }
  const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const batch=()=>({p:[],c:[],i:[],uv:[],wind:[]});
  const solid=batch(),floral=batch(),light=batch(),cloth=batch(),paper=batch(),halo=batch();
  function point(g,x,y,z,col,shade=1,u=0,v=0,wind=0){
    const c=paint(col),i=g.p.length/3;
    g.p.push(x,y,z);g.c.push(c.r*shade,c.g*shade,c.b*shade);
    if(g===floral||g===cloth||g===paper||g===halo)g.uv.push(u/1024,1-v/1024);
    if(g===floral)g.wind.push(wind);
    return i
  }
  function quad(g,A,B,C,D,c,U=0,V=0,W=0,H=0){
    const i=point(g,...A,c,1,U,V+H);
    point(g,...B,c,1,U+W,V+H);point(g,...C,c,1,U+W,V);point(g,...D,c,1,U,V);
    g.i.push(i,i+1,i+2,i,i+2,i+3)
  }
  const shapes=[new T.BoxGeometry(),new T.SphereGeometry(1,8,4),new T.CylinderGeometry(1,1,1,12),
      new T.SphereGeometry(1,6,3),new T.CylinderGeometry(1,1,1,6),new T.CylinderGeometry(1,1,1,5,1,true)];
  const tmp=new T.Object3D(),norm=new T.Matrix3(),xyz=V(),up=V(0,1,0);
  function shape(i,c,x,y,z,w,h,d,axis=0,g=solid){
    // Small petals, hinges and cords do not need the resolution of posts or crockery.
    if(i===1&&w<.048)i=3;
    if(i===2&&w<.086)i=w<.015?5:4;
    const geo=shapes[i],a=geo.attributes,offset=g.p.length/3;
    tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
    if(axis.isQuaternion)tmp.quaternion.copy(axis);else tmp.rotation.set(0,axis,0);
    tmp.updateMatrix();norm.getNormalMatrix(tmp.matrix);
    for(let n=0;n<a.position.count;n++){
      xyz.fromBufferAttribute(a.normal,n).applyNormalMatrix(norm);
      const k=(g===light?1:.92+xyz.y*.14+xyz.z*.072+xyz.x*.13);
      xyz.fromBufferAttribute(a.position,n).applyMatrix4(tmp.matrix);
      point(g,xyz.x,xyz.y,xyz.z,c,k)
    }
    for(const j of geo.index.array)g.i.push(offset+j)
  }
  const box=(...a)=>shape(0,...a),egg=(...a)=>shape(1,...a),disc=(c,x,y,z,r,h)=>shape(2,c,x,y,z,r,h,r);
  function bar(c,A,B,w,d=w,square=false){
    const p=V(...A),dir=V(...B).sub(p),h=dir.length();p.addScaledVector(dir,.5);
    shape(square?0:2,c,p.x,p.y,p.z,w,h+.002,d,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function twig(c,pts,s,e,n=12,sides=6){
    const path=new T.CatmullRomCurve3(pts.map(p=>V(...p))),samples=path.getPoints(n);
    let side=V(1,0,0);
    for(let j=0;j<=n;j++){
      const q=samples[j],axis=samples[min(n,j+1)].clone().sub(samples[max(0,j-1)]).normalize();
      if(abs(side.dot(axis))>.995)side=V(0,0,1);
      const ortho=axis.clone().cross(side).normalize();side=ortho.clone().cross(axis).normalize();
      const width=s+(e-s)*j/n;
      for(let k=0;k<sides;k++){
        const a=tau*k/sides;
        const b=q.clone().addScaledVector(side,cos(a)*width).addScaledVector(ortho,sin(a)*width);
        const i=point(solid,b.x,b.y,b.z,c,.87+.18*cos(a));
        if(j){const m=i+(k+1===sides?1-sides:1);solid.i.push(i-sides,m-sides,m,i-sides,m,i)}
      }
    }
  }
  function spun(x,y,z,list,n=18,g=solid){
    for(let j=0;j<list.length;j++){
      const [h,r,c]=list[j];
      for(let k=0;k<n;k++){
        const a=k*tau/n;
        const i=point(g,x+cos(a)*r,y+h,z+sin(a)*r,c,.89+.16*cos(a-.7));
        if(j){const l=(k+1===n?i+1-n:i+1);g.i.push(i-n,i,l,l,l-n,i-n)}
      }
    }
  }
  const umber=0x5b2821,red=0x9b392c,rust=0xc45634,bronze=0xb77a31,gold=0xf7c771,ivory=0xffebc2,
        teal=0x155858,leaf=0x388778,lime=0x94bf69,stone=0xd5cabe,ash=0x9b968a,ink=0x233f65;
  // Paired post and beam trellis, with curved openwork shoulders and painted spandrels.
  for(const s of S){
    const z=1.495*s;
    box(umber,0,3.29,z,7.68,.272,.198);
    box(teal,0,3.316,z,7.74,.19,.211);
    for(const h of [3.214,3.417])box(bronze,0,h,z,7.79,.024,.224);
    for(let j=-2;j<=2;j++){
      const l=1.41*j-.7,r=l+1.4,v=z+s*.106;
      quad(cloth,[l,3.223,v],[r,3.223,v],[r,3.409,v],[l,3.409,v],0xffffff,8,778,741,106)
    }
    for(const f of S){
      const X=f*3.525;
      box(ash,X,.048,z,.54,.124,.54);
      box(stone,X,.125,z,.502,.063,.502);
      spun(X,.156,z,[[0,.204,ash],[.04,.219,stone],[.09,.179,ash],[.14,.213,stone],[.169,.149,ash]]);
      disc(red,X,1.844,z,.136,3.048);
      for(const h of [.37,2.866,3.117]){
        disc(umber,X,h,z,.153,.109);
        disc(gold,X,h+.02,z,.155,.012);
        disc(bronze,X,h-.039,z,.156,.01)
      }
      for(let k=0;k<3;k++){
        box(k===1?teal:red,X-f*.09*k,3.013+.062*k,z,.36+.25*k,.066,.33);
        box(k===1?leaf:rust,X-f*.09*k,3.026+.062*k,z,.345+.25*k,.023,.337)
      }
      for(const a of [0,.066]){
        const bend=[];
        for(let n=0;n<=7;n++){
          const t=n*PI/14;
          bend.push([X-f*(.094+1.12*(1-cos(t))+a),2.113+.904*sin(t)+a,z])
        }
        twig(a?bronze:umber,bend,.062,.037,16)
      }
      for(let n=0;n<6;n++){
        const t=.18+n*.196,h=.85*cos(t);
        const x=X-f*(.18+1.1*(1-cos(t)));
        bar(red,[x,2.19+.92*sin(t),z],[x,3.14,z],.043,.087,true);
        if(h>.39)egg(gold,x,2.68+.42*sin(t),z,.047,.055,.052)
      }
      // Twisted mature vines root around the foot, not in the centre of the walking path.
      for(let k=0;k<2;k++){
        const branch=[];
        for(let n=0;n<=16;n++){
          const t=n/16,a=t*10.7+f*1.2+s*.63+k*3.02;
          branch.push([X+.206*cos(a),.092+2.85*t,z+.2*sin(a)])
        }
        branch.push([X-f*.51,3.051,z+.15*s],[X-f*1.08,3.36,z+.25*s],[X-f*2.37,3.39,z+.19*s],[X-f*3.75,3.49,z+.11*s]);
        twig(k?0x764b34:0x5c3927,branch,k?.043:.065,.019,42,6)
      }
    }
    box(umber,s*3.525,3.211,0,.19,.211,3.823);
    box(bronze,s*3.525,3.239,0,.206,.042,3.868)
  }
  for(let k=-8;k<=8;k++){
    const x=k*.437;
    box(red,x,3.495,0,.111,.143,3.82);
    for(const s of S){
      box(teal,x,3.498,s*1.884,.115,.146,.095);
      box(bronze,x,3.499,s*1.933,.078,.083,.009)
    }
  }
  function lamp(x,z,y,k){
    // Eight painted silk panels above an enamel skirt.
    const Y=h=>y+h*k;
    bar(umber,[x,3.17,z],[x,Y(.258),z],.014);
    for(const d of S){
      shape(2,umber,x,Y(d*.207),z,.214*k,.074*k,.214*k,PI/8);
      shape(2,bronze,x,Y(d*.244),z,.21*k,.018*k,.21*k,PI/8);
      shape(2,gold,x,Y(d*.176),z,.222*k,.013*k,.222*k,PI/8,light);
      shape(2,teal,x,Y(d*.268),z,.141*k,.044*k,.141*k);
      shape(2,bronze,x,Y(d*.301),z,.087*k,.031*k,.087*k)
    }
    for(let n=0;n<8;n++){
      const a=(n+.5)*PI/4,X=x+.219*k*cos(a),Z=z+.219*k*sin(a);
      const P=(angle,h)=>[x+.218*k*cos(angle),Y(h),z+.218*k*sin(angle)];
      quad(paper,P(a,-.173),P(a+PI/4,-.173),P(a+PI/4,.173),P(a,.173),0xffffff,779,781,231,231);
      shape(2,bronze,X,y,Z,.012*k,.398*k,.012*k);
      shape(1,gold,X,Y(.215),Z,.019*k,.019*k,.019*k,0,light)
    }
    for(let j=0;j<5;j++){
      const p=(j===0?0:.167)*k,a=j*PI/2+PI/8;
      const X=x+cos(a)*p,Z=z+sin(a)*p,h=j===0?-.461:-.324;
      shape(2,red,X,Y(h+.063),Z,.006*k,.174*k,.006*k);
      shape(1,gold,X,Y(h),Z,.031*k,.036*k,.031*k);
      shape(1,teal,X,Y(h-.043),Z,.019*k,.023*k,.019*k);
      shape(2,rust,X,Y(h-.143),Z,.025*k,.173*k,.025*k);
      shape(2,gold,X,Y(h-.093),Z,.026*k,.021*k,.026*k)
    }
    const q=halo.p.length/3;
    for(const [a,b] of [[0,1],[1,1],[1,0],[0,0]])point(halo,x,y,z,0xffac42,k,a*1024,b*1024);
    halo.i.push(q,q+1,q+2,q,q+2,q+3)
  }
  for(const s of S){
    lamp(s*2.718,1.52,2.293,1.15);
    lamp(s*2.126,-1.516,2.23,1);
    lamp(s*3.522,-.308,2.52,.87)
  }
  // Curved crosses keep individual inflorescences volumetric when looking down the arcade.
  const white=0xffffff;
  function spray(x,y,z,az,spread,drop,width,column,brightness,fall,tint){
    const h=fall?6:4,a0=rand()*tau,twist=noise()*.83,lean=noise()*.079;
    for(let part=0;part<(fall?2:1);part++){
      const a=az+part*1.44;
      for(let n=0;n<=h;n++){
        const t=n/h,s=1-t,run=spread*(1-s*s),bend=.054*sin(a0+t*4)*t+lean*t;
        const X=x+run*cos(az)+bend,Z=z+run*sin(az)+.5*bend;
        const Y=y-drop*t+(fall?.009:.122)*sin(t*PI);
        const W=width*(.92+.08*cos(t*3));
        const wt=fall?a+twist*t:az+PI/2+.26*sin(t*PI);
        const shade=brightness*(fall?.7+.53*t:.75+.31*sin(t*PI));
        for(const e of S){
          const i=point(floral,X+e*W*cos(wt),Y+e*(fall?.003:.021),Z+e*W*sin(wt),
            tint,shade,column*256+(e<0?5:251),4+752*t,t*t*(fall?drop:.36));
          if(n&&e===1)floral.i.push(i-3,i-1,i-2,i-2,i-1,i)
        }
      }
    }
  }
  const greens=[0xa5bc84,0xb8d88a,0xe6f0a3,0xe0ffe4,0xc5edcd,0xc2ebc6];
  const shades=[0xe2d3ff,0xffe7ff,0xffffff,0xffedfa,0xe5e2ff];
  function bloom(x,y,z,d){
    const w=.102+.068*rand();
    const col=rand()<.49?0:rand()<.67?1:2;
    spray(x,y,z,rand()*tau,rand()*.096,d,w,col,.86+.41*rand(),true,shades[(rand()*5)|0])
  }
  function leaves(x,y,z,az,len,drop,w){
    spray(x,y,z,az,len,drop,w,3,.72+.52*rand(),false,greens[(rand()*6)|0])
  }
  // A long, shallow garland in the middle. Larger pendant sprays at the shoulders.
  for(const s of S)for(let j=0;j<=39;j++){
    const x=-3.68+j*.189;
    const l=abs(x)/3.8;
    for(let k=0;k<4;k++)leaves(x,3.55+.09*rand(),s*(1.47+.081*noise()),rand()*tau,.31+rand()*.37,.18+rand()*.34,.134+.081*rand());
    for(let j=0;j<2;j++){
      const X=x+noise()*.068,Z=s*(j?1.789:1.348)+.066*noise();
      const d=.41+rand()*.41+l*l*.62+sin(X*4.47+s)*.111;
      const cap=abs(X)<1.79?(s>0?.912:1.296):abs(X)<2.5?1.24:1.595;
      const lampX=s>0?2.718:2.126;
      bloom(X,3.49+.07*rand(),Z,min(cap,d,abs(abs(X)-lampX)<.249?.777:1.51))
    }
  }
  for(let j=0;j<13;j++){
    const x=-3.54+j*.59;
    for(let n=0;n<9;n++){
      const z=-1.23+.302*n;
      leaves(x+noise()*.161,3.539+rand()*.19,z,rand()*tau,.51+rand()*.45,.144+rand()*.399,.19+.086*rand());
      leaves(x,3.511,z+noise()*.11,rand()*tau,.38+rand()*.33,.08+rand()*.13,.16+.097*rand());
      if(rand()<.65)bloom(x+noise()*.22,3.54,z,.472+rand()*(abs(x)>2.32?.9:.49))
    }
  }
  for(const s of S){
    for(let j=0;j<=20;j++){
      const z=-1.26+.126*j;
      leaves(s*3.496,3.54,z,rand()*tau,.29+rand()*.36,.302+rand()*.158,.195);
      if(abs(z+.3)>.21)bloom(s*(3.46+noise()*.187),3.503,z,.47+rand()*.984)
    }
    for(const f of S){
      const x=3.525*s,z=f*1.495;
      for(let n=0;n<7;n++){
        const y=2.579-.258*n;
        if(n!==3)for(let j=0;j<5;j++)leaves(x,y+.124*rand(),z,rand()*tau,.29+rand()*.38,.14+.37*rand(),.093+.069*rand());
        if(n%2===0)bloom(x+.216*noise(),y,z+f*.187,.26+.261*rand());
      }
    }
  }
  // Lacquer rails, hand-woven silk runner, inset gilded drawer pulls.
  const cz=1.337;
  for(const s of S)for(const f of S){
    const x=s*1.565,z=cz+f*.316;
    box(umber,x,.335,z,.119,.66,.118);
    box(red,x,.317,z,.089,.544,.122);
    for(const h of [.072,.56])box(bronze,x,h,z,.123,.018,.125);
    box(umber,x,.045,z,.151,.068,.153);
    bar(umber,[x,.356,z],[x-s*.243,.59,z],.058,.065,true);
    bar(umber,[x,.337,z],[x,.565,z-f*.218],.05,.053,true)
  }
  box(umber,0,.588,cz,3.288,.161,.759);
  box(umber,0,.677,cz,3.601,.08,.887);
  box(red,0,.705,cz,3.624,.03,.91);
  box(gold,0,.694,cz,3.631,.008,.914);
  for(const s of S){
    box(bronze,0,.531,cz+s*.379,3.172,.013,.014);
    for(let j=-2;j<=2;j++){
      const x=j*.595;
      box(rust,x,.584,cz+s*.388,.571,.091,.023);
      box(umber,x,.584,cz+s*.401,.556,.074,.012);
      box(teal,x,.584,cz+s*.41,.369,.059,.009);
      for(let k=-1;k<=1;k++)egg(gold,x+.125*k,.584,cz+s*.421,.024,.026,.012)
    }
  }
  const table=.723;
  for(let k=-1;k<=1;k++)quad(cloth,[(k-.5)*1.14,table,cz+.252],[(k+.5)*1.14,table,cz+.252],
    [(k+.5)*1.14,table,cz-.252],[(k-.5)*1.14,table,cz-.252],white,8,901,743,112);
  for(const s of S){
    box(bronze,0,table,cz+s*.405,3.563,.002,.007);
    box(bronze,s*1.753,table,cz,.006,.002,.813)
  }
  const porcelain=0xfaf5e7,blue=0x24558b,biscuit=0xe79341,matcha=0x9cb747;
  function saucer(x,z,r,k){
    const body=k?porcelain:0x88c5b1;
    spun(x,table,z,[[0,.57*r,body],[.012,.62*r,body],[.031,r,body],[.035,.997*r,blue],
      [.037,.959*r,blue],[.033,.9*r,body],[.031,.833*r,body],[.03,.811*r,blue],[.021,.691*r,body],[.021,0,body]],20)
  }
  function gildedRoll(x,z,y,h,r,tint){
    disc(tint,x,y+h/2,z,r,h);
    disc(gold,x,y+h*.95,z,r*.973,h*.1);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      box(tint,x+r*.48*sin(a),y+h+.003,z+r*.48*cos(a),r*.36,.008,r*.716,a)
    }
    disc(0xbc481f,x,y+h+.004,z,r*.184,.013)
  }
  for(const s of S){
    for(let i=0;i<2;i++){
      const x=s*(.48+i*.753),z=cz+.262;
      saucer(x,z,.121,1);
      spun(x,table+.019,z,[[0,.04,blue],[.015,.044,blue],[.023,.058,porcelain],[.051,.064,porcelain],[.058,.069,blue],
        [.063,.071,porcelain],[.083,.075,porcelain],[.087,.075,gold],[.085,.069,porcelain],[.069,.067,0x8a4923],[.069,0,0xd68534]],16)
    }
    for(let j=0;j<2;j++){
      const x=s*(j?.976:.522),z=cz-.07;
      saucer(x,z,.214,j===1);
      for(let i=0;i<7;i++){
        const a=i*PI/3,u=x+(i===6?0:.114)*sin(a),v=z+(i===6?0:.114)*cos(a);
        const h=table+.023;
        if((s<0)===!!j){
          const c=j?0xe9821e:0xc93729;
          egg(c,u,h+.046,v,.056,.053,.056);
          egg(0x52823b,u+.018,h+.096,v,.036,.009,.018,i)
        }else gildedRoll(u,v,h,.046,.053,j?biscuit:matcha)
      }
    }
  }
  // Blue and white teapot and small stem cups.
  const z=cz-.023,y=table+.026;
  saucer(0,z,.233,1);
  spun(0,y,z,[[0,.096,blue],[.013,.122,blue],[.03,.141,porcelain],[.095,.167,porcelain],[.16,.139,porcelain],
    [.173,.119,blue],[.177,.112,porcelain],[.186,.121,blue],[.202,.102,ivory],[.221,.071,porcelain],
    [.225,.03,porcelain],[.234,.032,blue],[.246,.039,blue],[.26,.022,porcelain],[.262,0,porcelain]],24);
  twig(porcelain,[[-.127,y+.071,z],[-.18,y+.087,z],[-.218,y+.16,z],[-.266,y+.17,z]],.048,.023,8);
  twig(blue,[[.085,y+.139,z],[.184,y+.171,z],[.237,y+.135,z],[.195,y+.051,z],[.133,y+.04,z]],.019,.013,12);
  for(let i=0;i<9;i++){
    const a=tau*i/9;
    egg(blue,.162*sin(a),y+.091,z+.162*cos(a),.026,.033,.011,a)
  }
  for(const s of S){
    const x=s*1.523,z=cz-.065;
    disc(umber,x,table+.017,z,.162,.032);
    const h=table+.032;
    spun(x,h,z,[[0,.081,blue],[.03,.087,porcelain],[.14,.135,porcelain],[.197,.138,blue],[.21,.136,ivory],
      [.228,.128,porcelain],[.3,.05,porcelain],[.379,.052,porcelain],[.386,.069,blue],[.402,.072,porcelain],[.412,.064,gold],[.406,0,ink]],24);
    for(let i=0;i<14;i++){
      const a=tau*i/14;
      egg(blue,x+.132*sin(a),h+.156,z+.132*cos(a),.021,.034,.011,a)
    }
    for(let i=0;i<6;i++){
      const a=tau*i/6,r=i===0?0:.098+.112*rand();
      const u=x+r*sin(a),v=z+r*cos(a),w=h+.558+rand()*.192;
      bar(0x497540,[x,h+.402,z],[u,w,v],.004);
      egg(0x579149,(u+x)*.5,w-.068,(v+z)*.5,.033,.018,.084,a);
      for(let j=0;j<6;j++){
        const t=tau*j/6;
        egg(i%2?0xf58a93:0xffefe8,u+.038*sin(t),w,v+.038*cos(t),.029,.033,.043,t)
      }
      egg(gold,u,w+.024,v,.03,.023,.03)
    }
  }
  // Contact under the serving ware and at shaded feet.
  const occlusion=batch();
  function contact(x,y,z,w,d,opacity){
    const b=point(occlusion,x,y,z,white,opacity);
    for(let i=0;i<20;i++){
      const a=i*PI/10;
      point(occlusion,x+w*cos(a),y,z+d*sin(a),white,0);
      occlusion.i.push(b,b+1+i,b+1+(i+1)%20)
    }
  }
  contact(.017,.016,.03,4.18,2.017,.27);
  contact(0,.019,cz,2.24,.704,.41);
  for(const s of S){
    for(const f of S){
      contact(s*3.525,.021,1.495*f,.58,.55,.57);
      contact(s*1.565,.021,cz+f*.316,.23,.164,.48)
    }
    for(let i=0;i<2;i++){
      contact(s*(.48+i*.753),.725,cz+.262,.176,.128,.62);
      contact(s*(i?.976:.522),.725,cz-.07,.244,.234,.71)
    }
    contact(s*1.523,.725,cz-.065,.23,.206,.68)
  }
  contact(0,.725,cz-.023,.299,.271,.66);
  const vtx={vertexColors:true,side:T.DoubleSide};
  function pack(g,material,name){
    const geo=new T.BufferGeometry();
    for(const [key,arr,n] of [['position',g.p,3],['color',g.c,3],['uv',g.uv,2],['swing11',g.wind,1]]){
      if(arr.length)geo.setAttribute(key,new T.Float32BufferAttribute(arr,n))
    }
    geo.setIndex(g.i);geo.computeBoundingSphere();
    if(g===solid||g===cloth)geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);mesh.name=name;
    mesh.receiveShadow=g===solid||g===cloth;
    root.add(mesh);
    return mesh
  }
  const silk=pack(paper,new T.MeshBasicMaterial({...vtx,map,color:0xffffff}),'绢画宫灯');
  pack(light,new T.MeshBasicMaterial(vtx),'鎏金灯饰');
  const carvings=pack(solid,new T.MeshLambertMaterial({...vtx,emissive:0x1c100b}),'彩木花架与茶宴');
  const carvingColor=new T.Color(0x1c100b);
  pack(cloth,new T.MeshLambertMaterial({...vtx,map,emissive:0x63381f,emissiveMap:map}),'织锦花纹');
  const flowers=new T.MeshBasicMaterial({...vtx,map,alphaTest:.32});
  const t={value:0},dusk={value:0};
  flowers.onBeforeCompile=shader=>{
    shader.uniforms.arborTime=t;
    shader.vertexShader='uniform float arborTime;attribute float swing11;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float phase=arborTime*1.37+position.x*2.1+position.z;
    transformed.x+=swing11*(.042*sin(phase)+.018*sin(phase*1.33));
    transformed.z+=swing11*(.02*cos(phase)+.011*sin(phase*.39));`)
  };
  const blooms=pack(floral,flowers,'垂藤花瀑');
  const glow=new T.ShaderMaterial({
    uniforms:{dusk11:dusk},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;vec4 v=modelViewMatrix*vec4(position,1.);v.xy+=.869*p;gl_Position=projectionMatrix*v;}',
    fragmentShader:'uniform float dusk11;varying vec2 p;void main(){float a=dot(p,p);gl_FragColor=vec4(1.,.397,.069,(.12+dusk11*.52)*exp(-a*5.1));}'
  });
  glow.forceSinglePass=true;
  pack(halo,glow,'柔光');
  const shadow=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:'attribute vec3 color;varying float a;void main(){a=color.r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.067,.027,.051,a);}'
  });
  shadow.forceSinglePass=true;
  pack(occlusion,shadow,'案下花阴');
  blooms.onBeforeRender=(renderer,scene)=>{
    t.value=performance.now()*.001;
    const hemisphere=scene.children.find(o=>o.isHemisphereLight);
    const k=hemisphere?min(1,max(0,(1.66-hemisphere.intensity)*1.1)):0;
    dusk.value=k;
    flowers.color.setRGB(1-.68*k,1-.71*k,1-.44*k);
    silk.material.color.setRGB(1+.6*k,1+.14*k,1-k*.19);
    carvings.material.emissive.copy(carvingColor).multiplyScalar(1+1.04*k)
  };
  return root
}
