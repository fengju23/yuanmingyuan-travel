// Plate 05: a long stair at the near end and a two-storey gallery against water.
// Local horizontal axes are those of the existing five-bay hall.
const tianWest={x:-30.35,base:.42,deck:3.74,end:10.8,tread:.33,steps:22,
  pictures:[7.2,2.4,-2.4,-7.2]};

function tianWestHeight(x,z){
  const {x:X,base,deck,end,tread,steps}=tianWest;
  const dx=x-X,a=Math.abs(dx),b=Math.abs(z),high=we.y>2.5;
  if(a<2.02&&b<=end){
    // Separate floors at the same x,z. Only the south stair changes level.
    if(z< -end+.27||z>end-.27&&(!high||a>1.14))return 9;
    const opening=!high&&dx>0&&Math.abs(b-7.2)<1.01;
    if(a>1.52&&!opening)return 9;
    if(high&&dx>1.329)return 9;
    if(!high&&dx< -1.21&&tianWest.pictures.some(p=>Math.abs(z-p)<1.173))return 9;
    return high?deck:base;
  }
  if(dx>=2.02&&dx<2.84&&Math.abs(b-7.2)<1.2)return dx<2.42?.305:.19;
  if(z>end&&z<end+steps*tread&&a<1.66){
    if(a>1.13)return 9;
    return deck-Math.floor((z-end)/tread)*(deck-.09)/steps;
  }
  if(a<1.68&&z>=end+steps*tread&&z<22.1)return a>1.44&&dx<0?9:.09;
  if(x>X&&x<1.17&&Math.abs(z-20.1)<1.06)return .09;
  if(dx>2.78&&x< -19.6&&Math.abs(z-7.2)<.88)return .076;
  if(z>18)return tianFrontHeight(x,z);
  return null;
}

function buildTianWest(T,root,image){
  const {x:X,base,deck,end,tread,steps,pictures}=tianWest;
  const g=new T.Group();g.name='天然图画 · 西面临水楼廊';g.position.x=X;root.add(g);
  const {V,up,axis,tube,ball,dark,red,wood,gold,green,stone,grey,pale,glow,batch}=gardenCraft(T);
  const b=batch(),fine=batch(),light=batch(),tiles=batch();
  const {PI,abs,sin}=Math,across=V(1,0,0),walnut=0x6c3022,blue=0x204a51,ochre=0xb99252;
  const q=(axis,a)=>new T.Quaternion().setFromAxisAngle(axis,a);
  const post=(x,z,y,h,r,c)=>b.add(tube,c,x,y+h/2,z,r,h,r);
  const span=2.4;
  // Stone substructure, timber floor joists and a sheltered landing.
  b.box(grey,0,-.24,0,4.07,1.16,21.6);
  b.box(stone,0,base-.061,0,4.17,.122,21.6);
  b.box(walnut,0,deck-.114,0,4.06,.222,21.6);
  for(let j=0;j<18;j++){
    b.box([0xbbb29d,0xc1baa8,0xc5bda7][j%3],0,base-.001,j*1.2-10.2,3.71,.012,1.186);
    for(let l=0;l<4;l++)b.box([0x965b38,0xa16947,0x955938][(j+l)%3],0,deck-.006,j*1.2+l*.3-10.65,3.68,.019,.295);
  }
  for(const s of [-1,1]){
    for(let n=0;n<2;n++){
      const d=n?.305:.19;
      b.box(stone,2.22+n*.41,d/2,7.2*s,.415,d,2.38);
    }
    b.box(walnut,s*1.91,deck-.27,0,.22,.34,21.77);
    b.box(gold,s*2.024,deck-.18,0,.022,.035,21.79);
  }
  // Raised stone courses continue up the cheeks of the stair.
  for(const s of [-1,1]){
    for(let row=0;row<12;row++){
      const y=.135+.281*row,run=(deck-y-.164)*tread*steps/(deck-.09);
      const count=Math.max(1,Math.round(run/.76));
      for(let j=0;j<count;j++){
        b.box([0x9c978c,0xada999,0xa5a095][(j+row)%3],1.451*s,y,end+(j+.5)*run/count,.038,.271,run/count-.011);
      }
    }
    // A solid end bay braces the stair without closing the side entrances.
    b.box(0xe6d9bc,1.79*s,1.839,9.6,.151,2.92,2.33);
    for(let i=0;i<4;i++)b.box(stone,1.79*s,.55+.221*i,9.6,.18,.208,2.33);
    for(const d of [1.381,2.819])b.box(blue,1.79*s,d,9.6,.192,.086,2.36);
    for(let i=-4;i<=4;i++)b.box(walnut,1.79*s,2.087,9.6+i*.227,.19,1.36,.036);
    for(const d of [1.761,2.452])b.box(walnut,1.79*s,d,9.6,.195,.035,2.22);
  }
  for(let n=0;n<steps;n++){
    const h=.09+(deck-.09)*(n+1)/steps,z=end+(steps-n-.5)*tread;
    b.box(grey,0,h/2-.27,z,2.89,h+.54,tread+.002);
    b.box(n%2?pale:stone,0,h-.052,z,2.91,.104,tread+.006);
    b.box(pale,0,h-.033,z+.16,2.93,.066,.044);
    for(const s of [-1,1]){
      const x=s*1.322;
      b.box(stone,x,h+.067,z,.237,.148,tread+.01);
      if(n%3===0||n===steps-1){
        post(x,z,h,.92,.088,walnut);post(x,z,h,.237,.121,stone);
        post(x,z,h+.86,.044,.109,gold);
        b.add(ball,ochre,x,h+.993,z,.094,.122,.094);
      }
    }
  }
  for(const s of [-1,1]){
    for(const [dy,c,r] of [[.89,red,.066],[.437,wood,.043],[.832,gold,.017]]){
      b.rod(c,V(1.322*s,deck+dy+.081,end),V(1.322*s,.09+dy+.081,end+steps*tread),r);
    }
  }
  b.box(grey,0,-.451,20.08,3.48,1.036,4.1);
  b.box(stone,0,.03,20.08,3.5,.12,4.1);
  for(let i=0;i<4;i++)post(-1.59,18.24+i*1.2,.09,1,.085,stone);
  for(const y of [.47,.94])b.box(stone,-1.59,y,20,.11,.089,3.77);

  function rail(x,z,len,y,turn=false){
    const strip=(c,o,h,w,d,t)=>b.box(c,x+(turn?o:0),y+h,z+(turn?0:o),turn?w:t,d,turn?t:w);
    strip(red,0,.887,len,.086,.126);strip(walnut,0,.14,len,.098,.113);
    strip(ochre,0,.79,len,.039,.091);
    const count=Math.round(len/.39);
    for(let i=1;i<count;i++)strip(wood,i*len/count-len/2,.46,.044,.61,.052);
  }
  for(const floor of [base,deck]){
    const upper=floor===deck,h=upper?6.65:3.5;
    for(const s of [-1,1]){
      const x=s*1.803;
      b.box(blue,x,h-.208,0,.22,.34,21.83);
      for(const d of [.08,.339])b.box(ochre,x+s*.116,h-d,0,.026,.028,21.86);
      for(let i=0;i<=9;i++){
        const z=(i-4.5)*span;
        post(x,z,floor,h-floor,.119,red);
        post(x,z,floor,.157,.179,upper?dark:stone);
        post(x,z,floor+.157,.046,.153,ochre);
        post(x,z,h-.62,.076,.149,green);
        for(let j=0;j<3;j++){
          const w=.32+j*.216;
          b.box(j===1?red:green,x,h-.521+.112*j,z,w,.108,.198);
          b.box(j===1?ochre:blue,x,h-.48+.112*j,z,.22,.101,w);
        }
        if(s===1)b.box(walnut,0,h-.086,z,3.94,.195,.151);
        if(i===9)continue;
        const mid=z+span/2;
        if(upper||s<0||abs(abs(mid)-7.2)>.01)rail(x,mid,span,floor);
        for(const a of [-1,1]){
          fine.box(walnut,x,h-.599,mid+.81*a,.094,.082,.85,q(across,a*.703));
          fine.box(ochre,x+s*.124,h-.2,mid+.35*a,.037,.069,.53);
        }
        fine.box(gold,x+s*.136,h-.21,mid,.024,.146,.146,q(across,PI/4));
      }
    }
    rail(0,-end,3.58,floor,true);
    if(!upper)rail(0,end,3.58,floor,true);
    else for(const s of [-1,1])rail(s*1.56,end,.48,floor,true);
    for(const z of [-9.6,0,9.6]){
      const y=h-.72;
      post(0,z,y+.16,.49,.018,wood);
      light.add(ball,0xffbf68,0,y,z,.176,.234,.176);
      for(const s of [-1,1])post(0,z,y+s*.224-.026,.052,.098,walnut);
      post(0,z,y-.439,.187,.021,red);
    }
  }
  // Four vertical silk paintings, each on its own backboard, separated by open bays.
  const map=new T.Texture(image);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  if(image.complete&&image.naturalWidth)map.needsUpdate=true;
  else image.addEventListener('load',()=>map.needsUpdate=true,{once:true});
  const silk=new T.MeshBasicMaterial({map});
  pictures.forEach((z,i)=>{
    const y=deck+1.478;
    b.box(dark,1.686,y,z,.102,2.399,1.34);
    b.box(0xf0dbad,1.62,y,z,.038,2.27,1.2);
    for(const s of [-1,1]){
      b.rod(wood,V(1.56,y+1.087*s,z-.689),V(1.56,y+1.087*s,z+.689),.043);
      b.box(ochre,1.594,y,z+s*.561,.018,2.14,.022);
    }
    const panel=new T.PlaneGeometry(1,2),uv=panel.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setX(j,(i+.008+uv.getX(j)*.984)/4);
    const work=new T.Mesh(panel,silk);work.rotation.y=-PI/2;work.position.set(1.59,y,z);
    g.add(work);
  });
  // Split the long elevation into three stepped roof ridges. Each roof is a
  // ruled surface with a swept hip and raised corners, including its end slopes.
  const tile=0x4d5b61,edge=0x303d40;
  function roof(center,len,rise,skirt=false){
    const side=skirt?1.98:0,half=len/2,depth=skirt?.66:2.68;
    const peak=skirt?.405:1.38,n=skirt?3:10,count=Math.ceil(len/.218);
    function at(s,t,u){
      const x=side+depth*t;
      const z=u*(half+(skirt?0:1.67*t-.98));
      const h=rise+peak*(1-t)**1.61+(skirt?.06:.12+.437*t)*u**8;
      return V(s*x,h,center+z);
    }
    function patch(rows,cols,point,flip){
      const verts=[],idx=[];
      for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
        const v=point(i/rows,j/cols);
        verts.push(v.x,v.y,v.z);
        if(i&&j){
          const k=verts.length/3-1,a=k-cols-2,b=k-1,c=k-cols-1;
          if(flip)idx.push(a,b,c,b,k,c);else idx.push(a,c,b,c,k,b);
        }
      }
      const face=new T.BufferGeometry();
      face.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      face.setIndex(idx);face.computeVertexNormals();tiles.add(face,tile,0,0,0,1,1,1);
    }
    for(const s of [-1,1]){
      patch(n,count,(t,u)=>at(s,t,2*u-1),s<0);
      for(let j=0;j<=count;j++){
        const u=2*j/count-1;
        for(let i=0;i<n;i++){
          const a=at(s,i/n,u),b=at(s,(i+1)/n,u);
          if(j===0||j===count)tiles.rod(edge,a,b,.087);
          else fine.rod(0x607175,a,b,.039);
        }
        if(!j)continue;
        const A=at(s,1,u),B=at(s,1,u-2/count);
        tiles.rod(edge,A,B,.097);
        A.y-=.127;B.y-=.127;b.rod(walnut,A,B,.071);
      }
      if(skirt)continue;
      patch(n,20,(t,u)=>{
        const a=at(1,t,s);
        return V((2*u-1)*a.x,a.y-.34*t*(1-(2*u-1)**2),a.z);
      },s>0);
      for(let j=0;j<20;j++){
        const point=u=>{
          const a=at(1,1,s);
          return V(u*a.x,a.y-.34*(1-u*u),a.z);
        };
        const a=point(j/10-1),c=point((j+1)/10-1);
        tiles.rod(edge,a,c,.096);a.y-=.127;c.y-=.127;b.rod(walnut,a,c,.071);
      }
      const corner=at(1,1,s);
      for(const a of [-1,1]){
        const x=corner.x*a,y=corner.y,z=corner.z;
        tiles.rod(edge,V(x,y,z),V(x*1.047,y+.216,z+s*.15),.072);
        fine.rod(ochre,V(x,y-.139,z),V(x,y-.436,z),.014);
        fine.add(ball,ochre,x,y-.486,z,.071,.086,.071);
      }
    }
    if(skirt)return;
    tiles.box(edge,0,rise+peak+.099,center,.216,.204,len-1.69);
    for(const s of [-1,1]){
      const z=center+s*(half-.87);
      tiles.box(edge,0,rise+peak+.25,z,.263,.288,.237);
      tiles.rod(edge,V(0,rise+peak+.33,z),V(0,rise+peak+.529,z+.139*s),.062);
    }
    // Coloured ridge band and short lattice clerestory beneath the raised bays.
    const height=rise-6.56;
    b.box(blue,0,6.57+height/2,center,3.84,height,len);
    for(const s of [-1,1]){
      b.box(ochre,1.928*s,rise-.081,center,.039,.035,len);
      if(height<.38)continue;
      b.box(0xdfbc84,1.927*s,6.53+height/2,center,.029,height-.194,len-.15);
      for(let i=0;i<=Math.round(len/.208);i++)
        b.box(wood,1.949*s,6.53+height/2,center-half+i*len/Math.round(len/.208),.052,height-.176,.048);
    }
  }
  roof(0,21.72,3.32,true);
  roof(8.4,4.8,6.76);
  roof(2.4,7.2,7.16);
  roof(-6,9.6,7.54);
  // Exposed beams on both levels, painted ceiling and narrow eave mouldings.
  for(const h of [3.5,6.65]){
    b.box(h>4?0x714432:walnut,0,h-.03,0,3.65,.111,21.6);
    for(let i=-5;i<=5;i++)b.box(wood,i*.297,h-.103,0,.065,.068,21.62);
    for(let j=0;j<=9;j++){
      const z=(j-4.5)*span;
      b.box(blue,0,h-.236,z,3.74,.244,.178);
      b.box(gold,0,h-.294,z,3.54,.018,.191);
      for(const a of [-1,1]){
        b.box(ochre,a*.78,h-.213,z,.86,.021,.194);
        b.box(green,a*1.41,h-.32,z,.62,.105,.209);
      }
      b.box(ochre,0,h-.215,z,.122,.122,.203,q(axis,PI/4));
    }
  }
  for(const z of [-7.2,-2.4,2.4,7.2]){
    b.box(walnut,-1.567,base+.451,z,.45,.082,2.14);
    b.box(ochre,-1.341,base+.439,z,.022,.019,2.09);
    for(const s of [-1,1])b.box(wood,-1.576,base+.201,z+s*.787,.287,.44,.094);
  }
  b.finish(g).castShadow=true;
  const high=fine.finish(g);light.finish(g,glow);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const covering=tiles.finish(g,mat);covering.castShadow=true;
  const colors=covering.geometry.attributes.color,initial=colors.array.slice();
  let last=-1;
  return (time,season,night)=>{
    glow.emissiveIntensity=.114+night*(.83+.048*sin(3.1*time));
    high.visible=Math.hypot(we.x+524.52-X,we.z+94.74)<66;
    if(last!==season){
      colors.array.set(initial);
      if(season===3)for(let i=0;i<colors.count;i++){
        if(covering.geometry.attributes.normal.getY(i)>.28)colors.setXYZ(i,.76,.83,.86);
      }
      last=season;colors.needsUpdate=true;
    }
  };
}
