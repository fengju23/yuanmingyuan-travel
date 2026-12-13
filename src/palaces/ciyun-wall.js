// 图七前景的白墙、三扇花窗与小门。窗棂、门坪和接东桥的敞口依游线补绘。
// Local metres, relative to the tower. In each wall section +u runs to the
// viewer's right and +d outwards (south on the front, east on the return).
function buildCiyunWall(T,root){
  const {PI,sin,cos,abs,max,min}=Math,V=(x,y,z)=>new T.Vector3(x,y,z);
  const red=0x983f2e,lacquer=0x612c22,copper=0xd39c55,ink=0x35433f,
    slate=0x65746f,ash=0x838e82,stone=0xbdb9a7,cream=0xfff5dd;
  let seed=70421;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const Y=V(0,1,0),X=V(1,0,0),tint=new T.Color();
  function batch(){
    const pos=[],col=[],idx=[];
    function face(c,a,b,d,e){
      const j=pos.length/3;tint.setHex(c);
      for(const p of e?[a,b,d,e]:[a,b,d]){
        pos.push(p.x,p.y,p.z);
        col.push(tint.r,tint.g,tint.b);
      }
      idx.push(j,j+1,j+2);if(e)idx.push(j,j+2,j+3);
    }
    function rod(c,a,b,r,t=r,n=5){
      const v=b.clone().sub(a).normalize(),h=v.clone().cross(abs(v.y)>.9?X:Y).normalize();
      const k=v.clone().cross(h);
      let p=a.clone().addScaledVector(h,r),q=b.clone().addScaledVector(h,t);
      for(let i=1;i<=n;i++){
        const u=i*PI*2/n,l=h.clone().multiplyScalar(cos(u)).addScaledVector(k,sin(u)),
          m=a.clone().addScaledVector(l,r),o=b.clone().addScaledVector(l,t);
        face(c,p,m,o,q);p=m;q=o;
      }
    }
    function finish(name,shininess=7,twoSided=false){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setAttribute('color',new T.Float32BufferAttribute(col,3));
      g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
      const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,shininess,
        specular:shininess>15?0x524433:0x272420,side:twoSided?T.DoubleSide:T.FrontSide}));
      m.name=name;m.receiveShadow=true;root.add(m);return m;
    }
    return {face,rod,finish};
  }
  const wall=batch(),steps=batch(),petals=batch(),green=batch();
  const front=(u,y,d)=>V(u,y,23+d),east=(u,y,d)=>V(23+d,y,-u);
  const {face,rod}=wall;
  function block(P,c,l,r,b,t,d,e,draw=face){
    const a=P(l,b,d),f=P(r,b,d),g=P(r,t,d),h=P(l,t,d),
      i=P(l,b,e),j=P(r,b,e),k=P(r,t,e),m=P(l,t,e);
    draw(c,i,j,k,m);draw(c,f,a,h,g);draw(c,a,i,m,h);
    draw(c,j,f,g,k);draw(c,m,k,g,h);draw(c,a,f,j,i);
  }
  // Through-cut windows. Each has two moulded reveals, one continuous
  // inner edge and a few recessed bars. No opaque pane behind the tracery.
  const holes=[],arc=(x,a,r)=>[x+r*sin(a),1.18+r*cos(a)];
  function windowFrame(x,y,outline){
    const ring=(scale,d)=>outline.map(([u,v])=>front(x+(u-x)*scale,y+(v-y)*scale,d));
    holes.push(outline.map(([u,v])=>new T.Vector2(u,v)));
    function join(a,b,c){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;face(c,a[i],a[j],b[j],b[i]);
      }
    }
    let rim=ring(1,.155);
    for(const [scale,d,c] of [[1,.191,lacquer],[.968,.211,red],[.941,.212,copper],
      [.9,.196,red],[.845,.157,lacquer],[.845,-.157,red],[.9,-.196,lacquer],
      [.941,-.212,red],[.968,-.211,copper],[1,-.191,red],[1,-.155,lacquer]]){
      const next=ring(scale,d);join(rim,next,c);rim=next;
    }
  }
  const bar=(a,b,r=.016)=>rod(red,front(...a,.009),front(...b,.009),r,r,6);
  const fan=8.92,angles=Array.from({length:17},(_,i)=>(i-8)*.128);
  windowFrame(fan,1.57,[...angles.map(a=>arc(fan,a,.29)),...angles.slice().reverse().map(a=>arc(fan,a,.777))]);
  for(let j=-2;j<=2;j++)bar(arc(fan,j*.304,.277),arc(fan,j*.304,.787));
  for(let i=2;i<=15;i++)bar(arc(fan,angles[i-1],.495),arc(fan,angles[i],.495),.013);
  const lotus=10.43,point=(x,a,r)=>[x+r*cos(a),1.58+r*sin(a)];
  windowFrame(lotus,1.58,Array.from({length:50},(_,j)=>{
    const a=j*PI/25;return point(lotus,a,.505+.07*sin(5*a));
  }));
  for(let j=0;j<5;j++){
    const a=PI/2+j*PI*.4,p=point(lotus,a,.181);
    bar(p,point(lotus,a,.527));bar(p,point(lotus,a+PI*.4,.181));
  }
  const lozenge=11.94;
  const rim=[[.57,0],[.29,.44],[-.29,.44],[-.57,0],[-.29,-.44],[.29,-.44]];
  windowFrame(lozenge,1.58,rim.map(([x,y])=>[lozenge+x,1.58+y]));
  for(const sign of [-1,1])for(const dy of [-1,1]){
    const p=[lozenge+.305*sign,1.58];
    bar(p,[lozenge,1.58+dy*.264]);bar([lozenge+.172*sign,1.58+.115*dy],[lozenge+.354*sign,1.58+.269*dy]);
  }
  function panel(P,l,r,openings=[]){
    const contour=[[l,.395],[r,.395],[r,2.41],[l,2.41]].map(([a,b])=>new T.Vector2(a,b));
    const tris=T.ShapeUtils.triangulateShape(contour,openings);
    const coords=contour.concat(...openings);
    for(const s of [-1,1]){
      const pts=coords.map(v=>P(v.x,v.y,.155*s));
      for(const [a,b,c] of tris)face(cream,pts[a],pts[s===1?b:c],pts[s===1?c:b]);
    }
    block(P,slate,l,r,-.04,.396,-.175,.175);
    for(let row=0;row<2;row++){
      for(let i=l-.246*row;i<r-.012;i+=.492){
        const a=max(i,l)+.004,b=min(i+.492,r)-.004;
        if(b<=a)continue;
        const tint=[0x94988b,0x858d81,0xa0a295][Math.floor(rand()*3)],y=.043+row*.147;
        for(const s of [-1,1]){
          const l=s===1?a:b,h=s===1?b:a,d=s*.178;
          face(tint,P(l,y,d),P(h,y,d),P(h,y+.139,d),P(l,y+.139,d));
        }
      }
    }
    block(P,stone,l,r,.335,.404,-.204,.204);
    block(P,0xe2d9bd,l,r,.404,.473,-.164,.164);
  }
  panel(front,8,12.87,holes);panel(front,15.13,23.155);
  panel(east,-22.845,-11.45);panel(east,-5.99,1);
  // A shallow undulation at the eaves, with the ridge lifted at the ends.
  function coping(P,start,end,gate,radius){
    const n=Math.ceil((end-start)/.188),step=(end-start)/n;
    function top(u){
      const k=(u-start)/(end-start),h=max(0,1-abs(u-gate)/(radius+1.66));
      return 2.77+.122*cos(4*PI*k)+.213*Math.pow(cos(PI*k),16)+.443*h*h*(3-2*h);
    }
    for(let j=0;j<n;j++){
      const l=start+j*step,r=l+step,a=top(l),b=top(r);
      const strip=(c,y0,d0,y1,d1)=>face(c,P(l,a+y0,d0),P(r,b+y0,d0),P(r,b+y1,d1),P(l,a+y1,d1));
      for(const s of [-1,1]){
        const band=(c,y0,d0,y1,d1)=>s===1?strip(c,y0,d0,y1,d1):strip(c,y1,-d1,y0,-d0);
        const A=P(l,2.41,.155*s),B=P(r,2.41,.155*s),C=P(r,b-.103,.155*s),D=P(l,a-.103,.155*s);
        if(s===1)face(cream,A,B,C,D);else face(cream,B,A,D,C);
        band(0xe3d6b8,-.103,.155,-.058,.215);
        band(ash,-.058,.215,-.022,.215);band(ink,-.022,.215,-.03,.364);
        band(slate,-.03,.364,.032,.364);band(0x485953,.032,.364,.185,.042);
        band(ink,.185,.042,.252,.042);
        const c=[0x65716e,0x75817c,0x596861][j%3];
        const left=P(l+.011,a+.035,s*.383),right=P(r-.011,b+.035,s*.383),
          crest=P((l+r)/2,(a+b)/2+.084,s*.383),
          lh=P(l+.011,a+.195,s*.035),rh=P(r-.011,b+.195,s*.035),
          tip=P((l+r)/2,(a+b)/2+.244,s*.035);
        if(s===1){face(c,left,crest,tip,lh);face(c,crest,right,rh,tip);face(ink,left,right,crest)}
        else{face(c,crest,left,lh,tip);face(c,right,crest,tip,rh);face(ink,right,left,crest)}
      }
      strip(slate,.252,.042,.252,-.042);
    }
    for(const u of [start,end])block(P,ash,u-.016,u+.016,.012,top(u)-.025,-.16,.16);
  }
  coping(front,8,23,14,1);coping(east,-23,1,-8.72,2.6);
  function gate(P,x,r){
    // Flat sill at walking height, open below the lintel on both sides.
    for(const s of [-1,1]){
      const a=x+s*(r+.071);
      block(P,lacquer,a-.076,a+.076,.022,2.435,-.206,.206);
      block(P,stone,a-.104,a+.104,.007,.232,-.226,.226);
      block(P,slate,a-.092,a+.092,.232,.267,-.223,.223);
      for(const d of [-1,1]){
        block(P,red,a-.054,a+.054,.267,2.386,d*.206-.018,d*.206+.018);
        block(P,copper,a-.009,a+.009,.31,2.36,d*.225-.007,d*.225+.007);
      }
    }
    block(P,lacquer,x-r-.23,x+r+.23,2.39,2.514,-.221,.221);
    block(P,red,x-r-.257,x+r+.257,2.473,2.544,-.242,.242);
    block(P,copper,x-r-.27,x+r+.27,2.542,2.557,-.247,.247);
    const span=r>2?7:3,w=(r*2+.527)/span,rows=r>2?3:5;
    for(let j=0;j<rows;j++)for(let i=0;i<span;i++){
      const u=x+(i-span/2)*w,d=-.74+j*.588;
      block(P,[0xb5b4a4,0xc0beaa,0xbdbba9,0xc6c2ad][(i+3*j)%4],u+.005,u+w-.005,-.008,.061,d+.005,d+.583,steps.face);
    }
    for(const s of [-1,1]){
      const u=x+s*(r+.155);
      block(P,ash,u-.094,u+.094,.037,.066,-.738,-.74+rows*.588,steps.face);
      block(P,stone,u-.018,u+.018,.066,.069,-.735,-.742+rows*.588,steps.face);
    }
    for(let i=0;i<48;i++){
      const a=i*PI/24,b=(i+1)*PI/24;
      const p=(t,q)=>P(x+q*cos(t),.063,(r>2?.142:.746)+q*sin(t));
      const rim=t=>.274+.076*cos(t*6);
      steps.face(slate,p(a,.391),p(b,.391),p(b,.41),p(a,.41));
      steps.face(ash,p(a,.076),p(b,.076),p(b,.115),p(a,.115));
      steps.face(stone,p(a,.115),p(b,.115),p(b,rim(b)*.76),p(a,rim(a)*.76));
      steps.face(ash,p(a,rim(a)*.76),p(b,rim(b)*.76),p(b,rim(b)),p(a,rim(a)));
    }
  }
  gate(front,14,1);gate(east,-8.72,2.6);
  const stones=[];
  function rock(P,u,d,h){
    const o=P(u,0,d);stones.push([o.x,o.z,h*.494]);
    for(let j=0;j<4;j++){
      const r=.425*h/(1+j*.37),x=u+j*.1*h,y=d+.121*h*j;
      const p=(k,t)=>P(x+r*(cos(k)*(.82+.18*cos(t*PI))-.45*t),r*t*2.52,
        y+r*(.82*sin(k)+.15*cos(t*3.7)));
      for(let k=0;k<7;k++){
        const a=k*PI*2/7,b=(k+1)*PI*2/7;
        face(0x777e73,p(b,0),p(a,0),p(a,.49),p(b,.49));
        face(0x989e90,p(b,.49),p(a,.49),p(a,.77),p(b,.77));
        face(0xb1b2a0,p(b,.77),p(a,.77),P(x-r*.73,r*2.31,y));
      }
    }
  }
  // Thin bamboo and its muted silhouettes lie on the same side of the wall.
  function bamboo(P,u,sign){
    for(let j=0;j<6;j++){
      const h=1.87+rand()*1.55,lean=rand()*1.62-.81,x=u+(j-2.5)*.158;
      const p=t=>P(x+lean*t*t,h*t,sign*(.436+.071*j+.13*sin(t*1.4)));
      for(let i=0;i<7;i++){
        const a=p(i/7),b=p((i+1)/7);
        rod(i%2?0x5f7745:0x798347,a,b,.026,.021,5);
        if(i<2)continue;
        const dx=(i%2?1:-1)*(.25+.28*rand()),k=i/7,base=x+lean*k*k;
        const branch=P(base+dx,a.y+.16,sign*(.714+j*.034));
        rod(0x6a7140,a,branch,.012,.006,4);
        for(let f=0;f<6;f++){
          const dy=.17-f*.066,side=dx*(.42+rand()*.42),z=sign*(.725+j*.034+.19*rand());
          const l=P(base+dx+side*.51,branch.y+dy*.65+.056,z);
          const t=P(base+dx+side,branch.y+dy,z+.045);
          green.face(f%2?0x728841:0x445e38,branch,l,t);
          if(sign===1&&branch.y<2.06&&branch.y>.58&&base+dx+side>15.35&&P===front){
            const shade=v=>P(v.x+.186,v.y-.066,.157);
            face(0xe6dec4,shade(branch),shade(l),shade(t));
          }
        }
      }
    }
  }
  function blossom(P,u,d,k){
    const trunk=P(u,.02,d),split=P(u-.26*k,.54*k,d+.107);
    rod(0x60432e,trunk,split,.074*k,.048*k);
    for(let j=0;j<7;j++){
      const s=j/3-1,w=(.66+.63*rand())*k;
      const elbow=P(u+s*w*.65-.22,.64*k+w*.32,d+.19*sin(j*2.4));
      const end=P(u+s*w,k*(1.73-.83*abs(s))+.31*rand(),d+.25*sin(j*2.1));
      rod(0x70513b,split,elbow,.043*k,.018*k);rod(0x72543d,elbow,end,.022*k,.008*k);
      for(let i=0;i<7;i++){
        const a=elbow.clone().lerp(end,i/6),angle=rand()*PI*2;
        const b=a.clone().add(V(.257*k*cos(angle),.06+rand()*.18,.232*sin(angle)));
        rod(0x825837,a,b,.009,.004,4);
        for(let t=0;t<3;t++){
          const q=angle+t*2.14,l=V(.151*cos(q),.048*cos(q*2),.151*sin(q));
          const m=b.clone().addScaledVector(l,.46).add(V(0,.028,0)),edge=V(-.038*sin(q),.015,.038*cos(q));
          green.face(t===1?0x567339:0x769349,b,m.clone().add(edge),b.clone().add(l),m.sub(edge));
        }
        const normal=V(.52*cos(angle),.2+rand()*.83,.66*sin(angle)).normalize();
        const U=normal.clone().cross(Y).normalize(),W=normal.clone().cross(U),r=.053+.046*rand();
        const p=(t,f,e)=>b.clone().addScaledVector(U,r*f*cos(t)).addScaledVector(W,r*f*sin(t)).addScaledVector(normal,r*e);
        for(let n=0;n<5;n++){
          const t=angle+n*PI*.4;
          const mid=p(t,.938,.32);
          petals.face(i%3?0xffe8e0:0xffbbc1,b,p(t-.59,.646,.27),p(t-.246,1.028,.42),mid);
          petals.face(i%3?0xffd2d8:0xffa4b0,b,mid,p(t+.246,1.028,.42),p(t+.59,.646,.27));
          petals.face(0xffc359,p(t,0,.241),p(t,.253,.13),p(t+PI*.4,.253,.13));
        }
      }
    }
  }
  rock(front,17.16,.89,.81);rock(front,21.44,.77,1.12);rock(east,-15.35,-.92,.79);
  bamboo(front,20.28,1);bamboo(east,-16.1,-1);bamboo(east,-3,1);
  blossom(front,17.38,.723,1.31);blossom(east,-13.62,.84,.94);blossom(front,10.49,.59,.49);
  wall.finish('粉墙 · 朱窗与卷瓦');steps.finish('门坪 · 青石嵌花',35);
  const flowers=petals.finish('花窗 · 海棠',8,true),leaves=green.finish('花窗 · 竹叶',5,true);
  function height(x,z){
    if(x<7.72||x>24.7||z< -1.25||z>25.24)return null;
    if(abs(z-23)<.274&&x>7.88&&x<23.21&&abs(x-14)>.951)return 4;
    if(abs(x-23)<.274&&z> -1.13&&z<23.18&&abs(z-8.72)>2.55)return 4;
    for(const [a,b,r] of stones)if((x-a)**2+(z-b)**2<r*r)return 4;
    if(abs(x-14)<1.26&&z>22.26&&z<25.2||abs(z-8.72)<2.86&&x>22.26&&x<24.024)return .061;
    return null;
  }
  let last=-1;
  function update(time,season,night=0){
    if(last!==season){
      last=season;
      flowers.visible=season!==3;
      flowers.material.color.setHex([0xffc2da,0xa3c65f,0xfa8042,0xe5ebef][season]);
      leaves.material.color.setHex([0xe7f5d5,0xb8debc,0xffd485,0xc4d7d6][season]);
    }
    flowers.position.x=.012*sin(time*1.28);
    leaves.position.x=.009*sin(time*1.38);
    flowers.material.emissive.setRGB(.057*night,.022*night,.011*night);
  }
  update(0,0,0);
  return {height,update};
}
