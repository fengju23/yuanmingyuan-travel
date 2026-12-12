// 花间小筑 · 藕荷色竹棚，局部 +Z 朝向客人。几何按材质合批。
function makeBlooms11(T){
  const root=new T.Group();root.name='花间小筑';
  const {PI,sin,cos,max,min,abs,sqrt}=Math,tau=PI*2,S=[-1,1];
  let seed=63181;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),jitter=()=>rand()-.5;
  const V=(...a)=>new T.Vector3(...a),up=V(0,1,0),temp=new T.Object3D(),pos=V(),norm=V(),nm=new T.Matrix3();
  const batch=()=>({p:[],n:[],c:[],uv:[],f:[],i:[]});
  const timber=batch(),garden=batch(),cloth=batch(),silk=batch(),lights=batch(),label=batch(),haze=batch(),shade=batch();
  const cache=new Map();
  const rgb=k=>{if(typeof k!=='number')return k;if(!cache.has(k))cache.set(k,new T.Color(k));return cache.get(k)};
  const elm=0x6a3525,cedar=0x8a4328,mahogany=0x4a2b24,reed=0xd99752,reed2=0xe5ba76,
    seal=0xab422a,brass=0xd49742,gold=0xf2ca82,creme=0xffebbe,sea=0x125557,turquoise=0x277a71,
    navy=0x244c74,ink=0x102b30,leaf=0x417754;
  function put(b,x,y,z,c,k=1,u=0,v=0,f=0){
    const t=rgb(c);b.p.push(x,y,z);b.c.push(k*t.r,k*t.g,k*t.b);b.uv.push(u,v);b.f.push(f)
  }
  function grid(b,n,m,fn){
    const step=n+1;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      fn(i/n,j/m,i,j);
      if(i&&j){let k=b.p.length/3-1;b.i.push(k-step-1,k-step,k,k-step-1,k,k-1)}
    }
  }
  const unit=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,5,1,true),ball=new T.SphereGeometry(1,7,5),bud=new T.SphereGeometry(1,4,3);
  function shape(g,color,x,y,z,w,h,d,a=null){
    temp.position.set(x,y,z);temp.scale.set(w,h,d);
    if(a)temp.quaternion.copy(a);else temp.quaternion.identity();
    temp.updateMatrix();nm.getNormalMatrix(temp.matrix);
    const p=g.attributes.position,n=g.attributes.normal,k=timber.p.length/3;
    for(let i=0;i<p.count;i++){
      pos.fromBufferAttribute(p,i).applyMatrix4(temp.matrix);
      norm.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
      put(timber,pos.x,pos.y,pos.z,color,1-.105*max(0,-norm.y));
      timber.n.push(norm.x,norm.y,norm.z)
    }
    for(const i of g.index.array)timber.i.push(i+k)
  }
  const box=(...args)=>shape(unit,...args),bead=(c,x,y,z,r,h=r,d=r)=>shape(ball,c,x,y,z,r,h,d),
    dot=(c,x,y,z,r,h=r,d=r)=>shape(bud,c,x,y,z,r,h,d),Q=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c));
  function pole(c,a,b,w,flat=false){
    const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length();
    shape(flat?unit:rod,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,l+.0008,w,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
  }
  function turn(B,x,y,z,profile,n=16){
    const start=B.p.length/3;
    profile.forEach(([r,h,c,t=1],j)=>{
      for(let i=0;i<=n;i++){
        const a=tau*i/n;put(B,x+r*cos(a),y+h,z-r*sin(a),c,t,i/n,j/(profile.length-1));
        if(i&&j){let k=start+j*(n+1)+i;B.i.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
      }
    })
  }
  const soft=(x,y,z,w,d,alpha=.4)=>grid(shade,1,1,(u,v)=>put(shade,x+(u-.5)*w,y,z+(.5-v)*d,0x271215,alpha,u,v));
  // The rear is an open lattice with a circular 'borrowed view' between two shelves.
  for(let s of S){
    for(const z of [-1.79,.74]){
      const x=s*2.66;
      box(mahogany,x,.142,z,.32,.284,.32);
      box(cedar,x,1.609,z,.164,2.886,.164);
      for(let h of [.31,.445,2.454,2.667,2.8]){
        box(h===.31?sea:elm,x,h,z,.201,.085,.201);
        box(brass,x,h+.047,z,.212,.014,.212);
      }
      for(let x1 of [-.038,.038])box(brass,x+x1,1.466,z+.082,.009,1.827,.003)
    }
    const x=s*2.66;
    box(elm,x,2.814,-.514,.142,.144,2.98);
    for(let z of [-1.75,.72]){
      pole(elm,[x,2.139,z],[s*1.994,2.81,z],.112,true);
      pole(cedar,[x,2.37,z],[x,2.81,z+(z<0?.49:-.49)],.097,true)
    }
    // Fretted back panels and inlaid fretwork.
    const xx=s*1.874;
    for(let h of [.18,1.11,2.47])box(elm,xx,h,-1.783,1.477,.078,.092);
    box(cedar,s*1.154,1.356,-1.785,.067,2.554,.063);
    for(let h of [1.206,2.374])box(gold,xx,h,-1.789,1.39,.024,.042);
    for(let j=0;j<7;j++){
      box(cedar,xx+(j-3)*.197,1.78,-1.785,.023,1.292,.036);
      for(let h of [1.345,2.23]){
        box(brass,xx+(j-3)*.197,h,-1.756,.108,.108,.018,Q(0,0,PI/4));
        box(cedar,xx+(j-3)*.197,h,-1.74,.082,.082,.018,Q(0,0,PI/4))
      }
    }
    for(let j=0;j<12;j++)box(j%3?elm:cedar,xx+(j-5.5)*.112,.647,-1.79,.107,.85,.032)
  }
  for(let z of [-1.782,.753]){
    box(elm,0,2.791,z,5.87,.172,.147);
    for(let h of [2.727,2.861])box(brass,0,h,z+.077,5.91,.014,.015);
    for(let i=-7;i<=7;i++){
      const x=i*.373;
      box(sea,x,2.805,z+.083,.341,.105,.017);
      box(reed2,x,2.804,z+.099,.067,.067,.014,Q(0,0,.7854))
    }
  }
  for(let i=0;i<52;i++){
    const pt=(a,r)=>[r*sin(a),1.52+r*cos(a),-1.776];
    pole(cedar,pt(i*tau/52,1.124),pt((i+1)*tau/52,1.124),.055);
    pole(gold,pt(i*tau/52,1.065),pt((i+1)*tau/52,1.065),.012)
  }
  box(elm,0,.357,-1.778,2.358,.112,.105);
  // Canvas roof follows bamboo ribs, stitched panels, scallops and two silk streamers.
  function roof(x,z){
    const t=(z+.554)/1.47;
    return 2.94+.542*(1-abs(t))-.072*cos(t*PI*2)+.106*(x/3.221)**4+.012*cos(x*12)
  }
  for(let i=-3;i<=3;i++){
    const x=i*.974;
    for(const z of [-1.926,.82])pole(elm,[x,roof(x,z)-.056,z],[x,3.33,-.554],.055)
  }
  for(const z of [-1.976,-.554,.895])pole(elm,[-3.194,roof(-3,z)-.075,z],[3.194,roof(3,z)-.075,z],.063);
  for(let j=0;j<10;j++){
    const at=u=>-3.214+.6428*(j+u);
    grid(cloth,6,14,(u,v)=>{
      const x=at(u),z=.952-v*2.965;
      put(cloth,x,roof(x,z)-.044*sin(PI*u),z,[0xffedcd,0xf1d3a2][j%2],1-.08*sin(PI*u))
    });
    for(let k=0;k<4;k++){
      grid(cloth,8,1,(u,v)=>{
        const x=at(u),t=[0,.13,.156,.176,.19],drop=t[k]+v*(t[k+1]-t[k]),wave=.099*(1-(u*2-1)**2);
        put(cloth,x,roof(x,.952)-drop-drop*wave/.19,.953+.051*drop+.017*cos(u*tau*2),[0xffe2b6,sea,brass,creme][k],1-.08*sin(tau*u*2),0,0,drop)
      })
    }
  }
  for(let s of S)for(let j=0;j<2;j++){
    grid(cloth,5,14,(u,v)=>{
      const x=s*(2.845+.164*j+(u-.5)*.215+.14*sin(v*4.2+j));
      put(cloth,x,2.778-1.49*v+v*.11*abs(2*u-1),.89+.036*sin(u*8)+.115*sin(5*v+j),j?0xd17472:0xffddad,1-.1*cos(8*u),0,0,v*v*.86)
    })
  }
  // Inlaid sign, hand-painted flowers and a small vermilion seal.
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
  const c=canvas.getContext('2d');
  let gradient=c.createLinearGradient(0,0,0,256);gradient.addColorStop(0,'#19363a');gradient.addColorStop(.54,'#1b5757');gradient.addColorStop(1,'#102c36');
  c.fillStyle=gradient;c.fillRect(0,0,1024,256);
  c.strokeStyle='#fac780';
  for(const d of [12,21]){c.lineWidth=d===12?4:1.6;c.strokeRect(d,d,1024-2*d,256-2*d)}
  for(let s of S){
    for(let d of S){
      c.lineWidth=3;c.strokeRect(512+s*466-26,128+d*82-26,52,52);
      c.lineWidth=2;c.strokeRect(512+s*456-17,128+d*72-17,34,34)
    }
    c.save();c.translate(512+s*400,128);
    for(let j=0;j<10;j++){
      c.rotate(PI*.2);c.beginPath();c.ellipse(0,-28,11,28,0,0,tau);
      c.fillStyle=j%2?'#d68569':'#ffdb94';c.fill();c.stroke()
    }
    c.fillStyle='#ffd17c';c.beginPath();c.arc(0,0,13,0,tau);c.fill();c.restore()
  }
  c.font='bold 163px KaiTi, STKaiti, "Noto Serif CJK SC", serif';c.textAlign='center';c.textBaseline='middle';
  c.shadowColor='#221512';c.shadowBlur=4;c.shadowOffsetY=5;c.fillStyle='#ffdf9d';
  [...'花间小筑'].forEach((w,i)=>c.fillText(w,512+(i-1.5)*167,140));
  const inkMap=new T.CanvasTexture(canvas);inkMap.colorSpace=T.SRGBColorSpace;inkMap.anisotropy=4;
  box(mahogany,0,2.563,.974,2.142,.573,.116);
  grid(label,1,1,(u,v)=>put(label,(u-.5)*2.104,2.563+(v-.5)*.526,1.036,0xffffff,1,u,v));
  for(let s of S){
    box(brass,s*1.065,2.563,1.043,.019,.576,.042);
    box(brass,0,2.563+s*.279,1.043,2.135,.02,.042)
  }
  // Woven bamboo and white porcelain. Shape coordinates are fractions of the radius and height.
  function pot(x,y,z,r,h,woven,glaze=navy){
    const p=woven?
      [[.79,0,elm],[.84,.055,cedar],[.85,.1,reed2],[.81,.15,reed],[.96,.86,reed2],[1,.88,elm],[1.03,.96,reed2],[1,1,reed],[.88,1,cedar],[.83,.83,elm],[0,.81,mahogany]]:
      [[.46,0,glaze],[.49,.07,glaze],[.5,.09,creme],[.5,.145,gold],[.66,.19,glaze],[.89,.35,creme],[1,.59,creme],[.93,.78,creme],[.87,.81,glaze],[.77,.87,glaze],[.7,.9,creme],[.72,.95,gold],[.79,.97,glaze],[.8,1,glaze],[.6,1,creme],[.55,.93,elm],[0,.91,mahogany]];
    turn(silk,x,y,z,p.map(([a,b,c])=>[r*a,h*b,c]),16);
    if(woven){
      grid(silk,28,7,(u,v,i,j)=>{
        const a=u*tau,R=r*(.851+.119*v+(i%2===j%2?.031:0));
        put(silk,x+R*cos(a),y+h*(.14+.74*v),z-R*sin(a),j%2?0xe7a052:0xba6734,i%2===j%2?.72:1)
      });
      for(let w of S){
        const p=t=>[x+r*cos(t),y+h*(.89+.85*sin(t)),z+w*r*.068];
        for(let i=0;i<13;i++)pole(reed,p(i*PI/13),p((i+1)*PI/13),r*.037)
      }
    }else{
      for(let i=0;i<9;i++){
        const a=tau*i/9;
        box(glaze,x+r*.977*cos(a),y+h*.558,z-r*.977*sin(a),r*.244,r*.244,r*.027,Q(0,a+PI/2,PI/4));
        dot(brass,x+r*cos(a),y+h*.558,z-r*sin(a),r*.052)
      }
    }
    soft(x,y+.004,z,3.05*r,2.46*r);
  }
  const leaves=[0x469466,0x5e9348,0x24644e,0x679c5b,0x2c8060,0x83ae53];
  function blade(x,y,z,a,r,bend=0,f=.06){
    const ca=cos(a),sa=sin(a),k=leaves[Math.floor(rand()*leaves.length)],s=.11+jitter()*.08;
    grid(garden,2,3,(u,t,i)=>{
      const v=(u*2-1)*(.029+.224*sin(t*PI)),d=t-bend*s*sin(t*PI),h=t*bend+.178*sin(t*PI);
      put(garden,x+r*(ca*d-sa*v),y+r*(h+.4*abs(v)),z+r*(sa*d+ca*v),k,(.53+.51*t)*(i===1?1.28:.98),0,0,f*t)
    })
  }
  // A petal has a concave centre, raised sides and a scalloped outer lip.
  const flowerColors=[[0xe6727f,0xffb8b2,0xffe2db],[0xa62559,0xff5680,0xffb4af],[0xff9955,0xffce85,0xfff3d7],[0xe1b2cd,0xffe5e8,0xfffef0],[0x654899,0x9879da,0xe6ccff]];
  function bloom(x,y,z,r,type){
    const pink=flowerColors[type],magnolia=type===3;
    const tilt=.29+.57*rand(),spin=.53*jitter(),c=cos(tilt),s=sin(tilt);
    const levels=magnolia?[6,4]:[9,7,5];
    for(let level=0;level<levels.length;level++){
      let count=levels[level];
      for(let j=0;j<count;j++){
        let a=tau*j/count+level*2.25+spin+.166*jitter(),u0=cos(a),u1=sin(a),variation=1+.22*jitter();
        grid(garden,2,magnolia?3:2,(u,t,i,k)=>{
          const dir=2*u-1;
          const w=(magnolia?.411:.365)*dir*(.11+.9*sin(PI*t*(magnolia?.852:.758)))*(1-.17*level);
          const out=(magnolia?.767:1.047)*t*(1-.273*level)*variation*(1-.136*dir*dir);
          const h=magnolia?(t*t*.25+t*(.635+.47*level)+.136*dir*dir*t)*variation:
            (.633*sin(t*2.46)+t*(.014+.274*level)+.145*dir*dir*t+.044*(j%2)*t)*variation;
          const X=u0*out-u1*w,Y=h,Z=u1*out+u0*w;
          put(garden,x+r*(X+spin*Y),y+r*(Y*c-Z*s),z+r*(Z*c+Y*s),pink[min(2,k)],(1-.116*level+.097*dir)*(k===0?.84:1),0,0,.081)
        })
      }
    }
    dot(0xffce55,x+r*.72*spin,y+.735*r*c,z+.735*r*s,.178*r,.166*r,.175*r)
  }
  function peonies(x,y,z,r,h,pal,count,woven=true){
    pot(x,y,z,r,h,woven);
    const bottom=y+h*.8;
    for(let j=0;j<count;j++){
      const a=j*2.4+.3,b=j?1.01*r:0,d=h*(.87+.27*rand()+(j?0:.55));
      const u=x+b*cos(a),v=z+.73*b*sin(a),t=bottom+d;
      pole(leaf,[x,bottom,z],[u,t+.025,v],.012);
      for(let k=0;k<3;k++){
        const f=.27+.194*k;
        blade(x+(u-x)*f,bottom+d*f,z+(v-z)*f,a+(k-1)*1.29,r*(1.18+.69*rand()),jitter()-.11)
      }
      bloom(u,t,v,r*(.545+.131*rand()),pal[j%pal.length])
    }
  }
  function spray(x,y,z,r,h){
    pot(x,y,z,r,h,false,sea);
    const start=y+.91*h;
    for(let j=0;j<12;j++){
      const a=j*2.4,dist=r*(.45+rand()),u=x+dist*cos(a),v=z+dist*sin(a),len=h*(.8+rand()*.95);
      pole(leaf,[x,start,z],[u,start+len+.075,v],.006);
      blade((x+u)*.5,start+len*.38,(z+v)*.5,a,r*1.63,jitter()*.96);
      for(let i=0;i<6;i++){
        const t=i/6,l=r*(.2-.11*t);
        dot([0x7157b7,0x778dd3,0xcba5e9][i>>1],u+l*.65*cos(i*2.4),start+len+t*r*.79,v+l*.65*sin(i*2.4),l,l*1.07,l)
      }
    }
  }
  function magnolia(x,y,z,s){
    pot(x,y,z,.276,.62,false);
    const g=[x,y+.594,z],fork=[x-.066*s,y+.83,z+.019];
    pole(elm,g,fork,.048);
    for(let j=0;j<5;j++){
      const side=(j-2)*.313,dx=s*side;
      const bend=[x+dx*.44,y+.926+.047*j,z-.29+j*.123];
      const end=[x+dx,y+1.324+rand()*.494-abs(dx*.56),bend[2]+jitter()*.15];
      pole(cedar,fork,bend,.022);pole(elm,bend,end,.015);
      for(let i=0;i<4;i++){
        const a=i*2.4+j,d=i===3?.025:.178,t=.24+.252*i;
        let from=bend.map((b,k)=>b+(end[k]-b)*t),to=[from[0]+d*cos(a),from[1]+.076,from[2]+d*sin(a)];
        pole(elm,from,to,.009);
        blade(...to,a+.761,.148,.31);blade(...to,a-.732,.163,.71);
        if(i===0&&j%2)dot(0xe6b2c9,...to,.038,.059,.038);
        else bloom(...to,.123+rand()*.049,3)
      }
    }
  }
  function stand(x,y,z,w,d){
    for(let s of S)for(let q of S){
      const u=x+s*(w*.5-.093),v=z+q*(d*.5-.087);
      box(elm,u,y*.46,v,.088,y*.94,.088);
      for(let h of [.09,.17])box(brass,u,h,v,.096,.024,.096);
      box(sea,u,y-.191,v,.104,.147,.104,Q(0,0,.086*s))
    }
    box(cedar,x,y-.101,z,w-.093,.111,d-.089);
    box(elm,x,y-.044,z,w,.083,d);
    box(gold,x,y-.031,z+d*.5,.96*w,.011,.006);
    for(let j=-2;j<=2;j++)box(j%2?0xa35939:0xb5683f,x,y-.006,z+d*j*.2,w-.008,.012,d*.197)
  }
  for(let s of S){
    stand(s*1.334,.538,.89,1.071,.681);
    stand(s*1.629,.862,-.235,1.664,.886);
    stand(s*2.759,.492,-1.322,.726,.747);
    soft(s*1.93,.014,.103,2.37,2.59);
    peonies(s*1.397,.538,.829,.295,.262,s<0?[1,0,0,1,1,0]:[0,2,0,2,1],6);
    peonies(s*2.174,.005,1.002,.226,.281,s<0?[2,0,2]:[1,0,1],5,false);
    spray(s*2.762,.015,.917,.226,.394);
    if(s<0){magnolia(-1.891,.862,-.227,-1);spray(-1.121,.862,-.138,.202,.345)}
    else{magnolia(1.795,.862,-.298,1);peonies(1.178,.862,-.199,.211,.222,[1,0],5)}
    peonies(2.733*s,.5,-1.345,.232,.394,[1,0,2],6,false)
  }
  stand(0,.689,-1.244,2.282,.675);
  spray(-.733,.689,-1.249,.179,.263);peonies(.662,.689,-1.278,.245,.201,[0,1,0],5);

  // A short spray of wisteria in the eave corners.
  for(let side of S)for(let j=0;j<8;j++){
    const x=side*(1.948+j*.148),z=1.014+.066*sin(j*1.96),top=roof(x,.92)-.187;
    let base=[x,top,z];
    if(j!==7)pole(elm,base,[x+side*.19,top+.052,z],.014);
    for(let i=0;i<5;i++)blade(x,top+rand()*.106,z,i*2.4+j,.132+.081*rand(),-.711+.92*rand(),.164);
    if(j===6||j===3)continue;
    const len=.23+rand()*.495;
    for(let k=0;k<14;k++){
      const t=k/14,u=x+.062*sin(t*3.7+j),v=z+.137*t,h=top-.024-t*len;
      const width=.055*(1.27-t),a=k*2.4;
      dot(k<3?0x9681c6:k<10?0xcaa9dd:0xe5c4e7,u+width*cos(a),h,v+width*sin(a),width,width*1.3,width)
    }
  }
  function lantern(x,y,z,r){
    pole(elm,[x,y+r*1.08,z],[x,2.756,z],.013);
    for(let d of S){
      turn(silk,x,y+r*d*1.027,z,[[0,-.021,elm],[.67*r,-.021,elm],[.72*r,0,brass],[.64*r,.012,elm],[.59*r,.031,seal],[0,.031,seal]],14)
    }
    grid(lights,24,10,(u,v,i,j)=>{
      const a=u*tau,R=r*(.623+.432*Math.pow(max(0,sin(v*PI)),.68))*(1-i%2*.018);
      put(lights,x+R*cos(a),y+(v-.5)*r*2.028,z-R*sin(a),j===5?0xffdda1:(j===0||j===10?0xe84731:0xff8949),i%2?.94:.732)
    });
    for(let j=0;j<8;j++){
      const a=tau*j/8,fn=t=>[x+r*(.661+.404*sin(t*PI))*cos(a),y+(t-.5)*r*2.021,z+r*(.661+.404*sin(t*PI))*sin(a)];
      for(let k=0;k<6;k++)pole(0xb9662b,fn(k/6),fn((k+1)/6),.004)
    }
    const b=y-r*1.06;
    bead(gold,x,b-.057,z,.047,.045,.047);
    turn(silk,x,b,z,[[.057,-.331,seal],[.033,-.203,0xe14030],[.028,-.14,seal],[.032,-.123,gold],[.017,-.092,seal]]);
    grid(haze,1,1,(u,v)=>put(haze,x+(u-.5)*r*6.18,y+(v-.5)*r*6.18,z+r*1.06,0xff9547,1,u,v))
  }
  for(let s of S){
    lantern(s*1.279,2.18,1.006,.178);
    lantern(s*2.788,1.922,.46,.143)
  }
  const halo=document.createElement('canvas');halo.width=halo.height=96;
  const cx=halo.getContext('2d'),rad=cx.createRadialGradient(48,48,0,48,48,48);
  for(const [t,col] of [[0,'#ffffffff'],[.18,'#ffffffbc'],[.45,'#ffffff48'],[1,'#ffffff00']])rad.addColorStop(t,col);
  cx.fillStyle=rad;cx.fillRect(0,0,96,96);
  const aura=new T.CanvasTexture(halo);
  const opt={vertexColors:true,side:T.DoubleSide},tick={value:0};
  function bake(b,m,name,moving=false){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setIndex(b.i);
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
    if(b.n.length)g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));else g.computeVertexNormals();
    if(m.map)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    const mesh=new T.Mesh(g,m);mesh.name=name;
    if(moving){
      g.setAttribute('flow11',new T.Float32BufferAttribute(b.f,1));
      mesh.onBeforeRender=()=>{tick.value=(performance.now()*.001)%65536};
      m.onBeforeCompile=shader=>{
        shader.uniforms.t11=tick;
        shader.vertexShader='attribute float flow11; uniform float t11;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float phase11=position.x*1.7+position.y*.82+.69*position.z+t11*2.18;
          transformed.x+=flow11*(.066*sin(phase11)+.047*cos(1.42*phase11));
          transformed.z+=flow11*.096*sin(phase11*.88);
        `)
      }
    }
    m.forceSinglePass=true;root.add(mesh)
  }
  bake(timber,new T.MeshLambertMaterial({...opt,emissive:0x26150d}),'杉木与曲槅');
  bake(silk,new T.MeshLambertMaterial({...opt,emissive:0x281b11}),'竹篮瓷器');
  bake(garden,new T.MeshLambertMaterial({...opt,emissive:0x211215}),'芍药与玉兰',true);
  bake(cloth,new T.MeshLambertMaterial({...opt,emissive:0x341e14}),'杏色绸棚',true);
  bake(lights,new T.MeshBasicMaterial(opt),'绢灯');
  bake(label,new T.MeshBasicMaterial({...opt,map:inkMap}),'花间小筑匾');
  const fade={...opt,map:aura,transparent:true,depthWrite:false};
  bake(haze,new T.MeshBasicMaterial({...fade,blending:T.AdditiveBlending,opacity:.58}),'灯晕');
  bake(shade,new T.MeshBasicMaterial({...fade,opacity:.67}),'案下暗影');
  return root
}
