// Each study is built in the unscaled five-bay shell. The three western desks
// share a footprint, so the path down the centre stays open in both directions.
function furnishBitong(T,room,index,image){
  const {PI,sin,cos}=Math,turn=PI*2,west=-4.75,east=4.75;
  const wood=[0x693921,0x553127,0x4c261b][index],edge=[0x985330,0x81432e,0x753322][index];
  const silk=[0x395c4d,0x295466,0x743432][index],border=[0x739072,0x609799,0xb57b46][index];
  const ink=0x241c19,black=0x32201c,red=0xab3324,bronze=0xb5844a,gold=0xf3c774;
  const jade=0x86c0ab,paper=0xf7e8be,blue=0x224969,tea=0xb88756;
  const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0),P=V(),N=V(),C=new T.Color();
  const axis=(v,t)=>new T.Quaternion().setFromAxisAngle(v,t),ry=t=>axis(Y,t);
  const rx=t=>axis(V(1,0,0),t),rz=t=>axis(V(0,0,1),t);
  const id=new T.Quaternion(),block=new T.BoxGeometry(),ball=new T.SphereGeometry(1,8,5);
  const shaft=new T.CylinderGeometry(1,1,1,8),disk=new T.CylinderGeometry(1,1,1,28);
  // Furniture and the lit paper of the lanterns have independent materials.
  // Keep the old book, screen and table dimensions independent of the room.
  let furnishing=false;
  const fixY=.7/bitongSize[1],fixZ=.63/bitongSize[2];
  function batch(){
    const pts=[],ns=[],rgb=[],ids=[];
    function put(g,c,x,y,z,w,h,d,q=id){
      const {position,normal}=g.attributes,offset=pts.length/3;
      C.set(c);
      for(let i=0;i<position.count;i++){
        P.fromBufferAttribute(position,i);P.set(P.x*w,P.y*h,P.z*d).applyQuaternion(q);
        N.fromBufferAttribute(normal,i);N.set(N.x/w,N.y/h,N.z/d).normalize().applyQuaternion(q);
        if(furnishing){
          pts.push(P.x+x,(P.y+y)*fixY,(P.z+z)*fixZ);
          N.y/=fixY;N.z/=fixZ;N.normalize();
        }else pts.push(P.x+x,P.y+y,P.z+z);
        ns.push(N.x,N.y,N.z);rgb.push(C.r,C.g,C.b);
      }
      for(const i of g.index.array)ids.push(offset+i);
    }
    function build(name,mat){
      const geo=new T.BufferGeometry();
      for(const [k,data] of [['position',pts],['normal',ns],['color',rgb]])
        geo.setAttribute(k,new T.Float32BufferAttribute(data,3));
      geo.setIndex(ids);geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.receiveShadow=true;room.add(mesh);
      return geo;
    }
    return {put,build,ids};
  }
  const timber=batch(),lights=batch();
  const box=(...args)=>timber.put(block,...args);
  const bead=(c,x,y,z,r,h=r,d=r,q=id)=>timber.put(ball,c,x,y,z,r,h,d,q);
  function rod(c,a,b,r){
    const delta=b.clone().sub(a),o=a.clone().lerp(b,.5);
    timber.put(shaft,c,o.x,o.y,o.z,r,delta.length(),r,new T.Quaternion().setFromUnitVectors(Y,delta.normalize()));
  }
  function lathe(c,x,y,z,k,profile){
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),24);
    timber.put(g,c,x,y,z,k,k,k);g.dispose();
  }

  // One shared texture atlas for the painting, the six original lines of verse
  // and the facsimile lying open on the reading stand.
  function getAtlas(){
    const cache=furnishBitong.atlas;
    if(cache?.image===image)return cache.map;
    const tile=document.createElement('canvas');tile.width=tile.height=1536;
    const g=tile.getContext('2d'),map=new T.CanvasTexture(tile);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const poems=['一窗桐影静','半榻墨痕香','雨落青瓷浅','风翻碧叶轻','朱丝穿旧简','素纸护新诗'];
    function letter(){
      g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='#f4e5bb';g.fillRect(0,1024,1536,512);
      poems.forEach((line,n)=>{
        const x=n*128+64;
        g.fillStyle='#372e24';g.font='76px brush,KaiTi,serif';
        [...line].forEach((ch,i)=>g.fillText(ch,x,1094+89*i));
        g.fillStyle='#b33822';g.fillRect(x-16,1490,32,32);
        g.fillStyle='#ffe1b5';g.font='24px brush,KaiTi,serif';g.fillText('桐',x,1507);
      });
      g.lineWidth=4;g.strokeStyle='#a86b46';
      g.strokeRect(801,1050,700,460);g.strokeRect(811,1061,680,438);
      g.font='62px brush,KaiTi,serif';
      for(let j=0;j<6;j++){
        const x=1435-j*112;
        g.fillStyle='#43362a';[...poems[j]].forEach((ch,i)=>g.fillText(ch,x,1112+i*84));
        g.lineWidth=1.5;g.strokeStyle='#bf8860';g.strokeRect(x-56,1061,112,438);
      }
      map.needsUpdate=true;
    }
    function mount(){g.drawImage(image,0,0,1536,1024);map.needsUpdate=true}
    letter();
    if(document.fonts)document.fonts.ready.then(letter);
    if(image.naturalWidth)mount();else image.addEventListener('load',mount,{once:true});
    furnishBitong.atlas={image,map};
    return map;
  }
  const points=[],uv=[],faces=[];
  function print(corners,x=0,y=0,w=1536,h=1024){
    const a=points.length/3;
    for(let i=0;i<4;i++){
      const [a,b,c]=corners[i];
      points.push(a,furnishing?b*fixY:b,furnishing?c*fixZ:c);
      uv.push((x+(i>1?w-2:2))/1536,1-(y+(i===1||i===2?h-2:2))/1536);
    }
    faces.push(a,a+1,a+2,a,a+2,a+3);
  }
  function sheet(x,y,z,w,h,...part){
    print([[x-w/2,y+h/2,z],[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z]],...part);
  }
  function lamp(x,z){
    const y=3.036;
    rod(bronze,V(x,3.68,z),V(x,y+.29,z),.015);
    lights.put(shaft,index===1?0xffdfad:0xffbf6b,x,y,z,.194,.433,.194);
    for(const s of [-1,1]){
      timber.put(shaft,wood,x,y+s*.237,z,.233,.055,.233);
      timber.put(shaft,gold,x,y+s*.269,z,.164,.019,.164);
      timber.put(shaft,bronze,x,y+s*.292,z,.097,.047,.097);
    }
    for(let k=0;k<8;k++){
      const a=k*PI/4,u=x+.195*cos(a),v=z+.195*sin(a);
      timber.put(shaft,edge,u,y,v,.012,.45,.012);
      box(wood,u,y,v,.042,.042,.042,rz(PI/4));
    }
    bead(jade,x,y-.36,z,.053,.068,.053);
    for(let j=-2;j<=2;j++)rod(j?red:gold,V(x,y-.401,z),V(x+j*.022,y-.59-.029*cos(j),z),.012);
  }
  function roomShell(){
    // Soft patches of daylight between the two dark woven mats.
    for(let i=-10;i<10;i++)for(let j=-3;j<3;j++){
      const x=(i+.5)*.81,z=(j+.5)*.866;
      const light=.63+.29*Math.exp(-.23*x*x)+.065*sin(i*5+j*9);
      box(C.set(0xb2ab98).multiplyScalar(light).getHex(),x,.001,z,.802,.011,.855);
    }
    box(black,0,3.811,0,16.34,.146,5.19);
    for(let i=-4;i<=4;i++){
      const x=i*1.947;
      box(wood,x,3.631,0,.16,.253,5.24);
      box(silk,x,3.517,0,.176,.086,5.252);
      for(const s of [-1,1]){
        box(gold,x,3.507,s*1.99,.189,.094,.051);
        box(edge,x,3.414,s*2.32,.237,.129,.55);
        box(bronze,x,3.353,s*2.368,.194,.037,.34);
      }
    }
    for(const s of [-1,1]){
      const x=s*4.75;
      // End screens with nested diamond fretwork and a central band of silk.
      box(wood,s*8.137,1.905,0,.086,3.81,5.198);
      box(0xeed5a5,s*8.07,2.054,0,.044,2.49,4.985);
      for(let i=-5;i<=5;i++)box(edge,s*8.03,2.054,i*.448,.064,2.499,.033);
      for(const h of [.762,.978,1.235,1.607,2.501,2.873,3.13,3.348])
        box(wood,s*8.02,h,0,.072,.046,5.059);
      for(let i=-2;i<=2;i++)for(const [c,r] of [[silk,.612],[gold,.431],[edge,.364],[paper,.281]])
        box(c,s*(7.995-.065*(1-r)),2.054,i*.896,.057,r,r,rx(PI/4));
      for(const t of [-1,1]){
        box(wood,x,.302,t*2.61,6.25,.616,.084);
        box(black,x,.113,t*2.551,6.36,.134,.071);
        box(bronze,x,.573,t*2.552,6.319,.032,.064);
        box(silk,x,3.271,t*2.562,6.3,.346,.143);
        box(border,x,3.179,t*2.533,6.298,.104,.243);
        box(gold,x,3.115,t*2.529,6.298,.017,.246);
        for(let i=-2;i<=2;i++)box(edge,x+i*1.245,.367,t*2.549,.067,.387,.058);
      }
      box(silk,x,.016,0,4.16,.018,2.69);
      for(let i=-15;i<=15;i++)
        box(i%2?0xb39a67:0xa38958,x,.027,i*.073,3.778,.009,.068);
      for(const t of [-1,1]){
        box(gold,x,.031,t*1.259,4.001,.016,.02);
        box(bronze,x+t*1.886,.032,0,.062,.012,2.282);
        box(gold,x+t*1.997,.031,0,.02,.016,2.544);
        for(let k=-8;k<=8;k++)
          box(k%2?border:gold,x+k*.219,.032,t*1.19,.06,.009,.06,ry(PI/4));
      }
      lamp(s*2.414,-1.599);lamp(s*6.947,1.59);
    }
  }
  function scrolls(){
    const x=west,y=1.901;
    box(silk,x,y,-2.563,3.181,2.236,.081);
    box(bronze,x,y,-2.517,2.953,1.943,.023);
    sheet(x,y,-2.501,2.877,1.897);
    for(const t of [-1,1]){
      const a=x+2.071*t;
      box(silk,a,y,-2.563,.669,2.153,.062);
      box(gold,a,y,-2.526,.523,1.983,.022);
      sheet(a,y,-2.51,.481,1.946,(2*index+(t<0?1:0))*128,1024,128,512);
      for(const s of [-1,1]){
        const h=y+s*1.083;
        if(t<0)rod(black,V(x-1.71,h,-2.491),V(x+1.71,h,-2.491),.046);
        bead(gold,x+t*1.702,h,-2.491,.057);
        rod(wood,V(a-.397,h,-2.524),V(a+.397,h,-2.524),.027);
      }
    }
  }

  function table(x,y,w=3.367,d=1.42){
    box(black,x,y-.177,0,w-.059,.069,d-.086);
    box(edge,x,y-.088,0,w,.134,d);
    box(gold,x,y-.106,0,w+.012,.012,d+.012);
    box(wood,x,y-.013,0,w-.057,.026,d-.056);
    for(const s of [-1,1]){
      const a=x+s*(w/2-.262);
      box(black,a,.041,0,.46,.019,d-.077);
      box(edge,a,.117,0,.244,.141,d-.119);
      box(edge,a,.314,0,.072,.064,d-.192);
      box(silk,x,y-.272,s*(d/2-.213),w-.403,.147,.087);
      box(bronze,x,y-.333,s*(d/2-.212),w-.443,.04,.103);
      for(const t of [-1,1]){
        const z=t*(d/2-.213);
        box(wood,a,(y-.039)/2,z,.152,y-.147,.147);
        box(bronze,a,.221,z,.158,.045,.16);
        box(edge,a-s*.135,y-.424,z,.354,.073,.091);
        box(bronze,a-s*.246,y-.378,z,.027,.16,.087);
        rod(wood,V(a-s*.136,y-.544,z),V(a-s*.324,y-.368,z),.054);
      }
    }
  }
  function volume(x,y,z,c,w=.791,d=.519){
    box(c,x,y+.057,z,w,.114,d);
    box(paper,x+.014,y+.057,z,w-.034,.073,d+.004);
    box(c,x-w*.43,y+.057,z,w*.154,.096,d+.017);
    for(const j of [-1,0,1])box(gold,x-w*.444,y+.067,z+d*j*.332,w*.128,.107,.012);
    box(0xf3dca8,x+w*.306,y+.116,z-.083,w*.138,.006,d*.468);
    for(let j=-1;j<2;j++)box(ink,x+w*.316,y+.121,z-.083+j*.051,w*.051,.007,.022);
  }
  function roll(x,y,z,k,c){
    const a=V(x-k*.5,y,z),b=V(x+k*.5,y,z);
    rod(paper,a,b,.103);
    rod(wood,V(a.x-.063,y,z),V(b.x+.063,y,z),.033);
    for(const s of [-1,1])rod(c,V(x+s*.2*k-.046,y,z),V(x+s*.2*k+.046,y,z),.109);
  }
  function vase(x,y,z,k){
    lathe(jade,x,y,z,k,[[0,0],[.172,0],[.15,.086],[.223,.244],[.227,.383],[.188,.47],[.096,.538],
      [.092,.723],[.131,.773],[.119,.805],[.088,.797],[.069,.74],[.07,.578]]);
    for(const [h,r] of [[.034,.177],[.551,.104],[.783,.13]])timber.put(disk,bronze,x,y+h*k,z,r*k,.022*k,r*k);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      bead(0x296564,x+.218*k*sin(a),y+.366*k,z+.218*k*cos(a),.035*k,.068*k,.031*k);
    }
  }
  function writingTools(x,y){
    lathe(tea,x,y,-.247,1,[[.009,0],[.168,0],[.158,.435],[.142,.442],[.128,.407],[.128,.203]]);
    for(const h of [.059,.335])timber.put(shaft,bronze,x,y+h,-.247,.174,.039,.174);
    for(let i=-1;i<=1;i++){
      const b=V(x+i*.203,y+.829+.101*cos(3*i),-.271+.116*sin(i*3.7));
      rod(wood,V(x+.034*i,y+.261,-.251),b,.023);
      rod(gold,b,b.clone().add(V(i*.009,.061,0)),.027);
      bead(ink,b.x+i*.013,b.y+.108,b.z,.033,.104,.033,rz(-i*.21));
    }
    // Inkstone cut down to a shallow well, next to the bronze paper weight.
    timber.put(disk,0x453e36,x,y+.042,.351,.211,.086,.245);
    timber.put(disk,0x635e52,x,y+.089,.351,.186,.014,.208);
    timber.put(disk,0x1b201f,x,y+.1,.366,.164,.014,.16);
  }
  function poem(x,y){
    box(0x2e5047,x,y+.009,0,2.072,.02,1.201);
    box(paper,x,y+.034,0,1.661,.029,1.024);
    print([[x-.722,y+.051,-.46],[x-.722,y+.051,.46],[x+.722,y+.051,.46],[x+.722,y+.051,-.46]],768,1024,768,512);
    for(const s of [-1,1]){
      const u=x+s*.878;
      rod(tea,V(u,y+.088,-.514),V(u,y+.088,.514),.073);
      rod(wood,V(u,y+.088,-.596),V(u,y+.088,.596),.04);
      bead(gold,u,y+.088,s*.556,.043);
    }
    writingTools(x+1.315,y);
    for(let j=0;j<3;j++){
      const v=x-1.25+j*.035;
      volume(v,y+j*.115,-.251,[silk,wood,blue][j],.511,.394);
    }
    box(red,x-1.251,y+.063,.311,.259,.126,.244);
    bead(jade,x-1.251,y+.177,.311,.096,.078,.081);
  }
  function water(x,y){
    const celadon=0x8ebca8;
    timber.put(disk,black,x,y+.026,0,.621,.049,.621);
    lathe(celadon,x,y+.046,0,1,[[0,0],[.309,0],[.309,.051],[.372,.063],[.499,.158],
      [.587,.328],[.592,.39],[.566,.386],[.547,.312],[.471,.188],[.331,.087],[0,.085]]);
    timber.put(disk,0x366961,x,y+.117,0,.387,.019,.387);
    lathe(0x366961,x,y,0,1,[[.591,.397],[.597,.412],[.583,.427],[.563,.423],[.562,.41],[.591,.397]]);
    // Both the water and the leaves sit inside the porcelain lip.
    timber.put(disk,0x598e8b,x,y+.374,0,.541,.013,.541);
    for(let i=0;i<10;i++){
      const a=i*turn/10;
      bead(0x376861,x+.529*sin(a),y+.268,.529*cos(a),.035,.061,.038);
    }
    for(const [u,v,c,k] of [[-.158,.128,0x76973e,1],[.193,-.141,0xb2bc50,.71]]){
      for(let i=-2;i<=2;i++){
        const a=i*.607;
        bead(c,x+u+.097*k*sin(a),y+.391-.001*i,v-.104*k*cos(a),.061*k,.009,.136*k,ry(-a));
      }
      rod(0xd9b755,V(x+u,y+.404,v+.111*k),V(x+u,y+.404,v-.177*k),.008);
    }
    vase(x-1.148,y,-.23,1.126);
    roll(x-1.158,y+.111,.326,.748,red);
    box(tea,x+1.138,y+.045,.02,.721,.096,.915);
    box(paper,x+1.138,y+.101,.02,.675,.018,.869);
    for(const s of [-1,1])rod(bronze,V(x+1.138+s*.253,y+.152,-.31),V(x+1.138+s*.253,y+.152,.351),.031);
    for(let i=0;i<4;i++)bead(silk,x+1.138+.079*sin(i*PI/2),y+.111,.02+.079*cos(i*PI/2),.064,.008,.093,ry(i*PI/2));
  }
  function binding(x,y){
    box(0xa07a45,x,y+.016,0,1.888,.033,1.223);
    box(blue,x,y+.113,0,1.246,.16,1.071);
    box(paper,x+.022,y+.113,0,1.211,.114,1.079);
    box(0x245066,x-.553,y+.122,0,.146,.146,1.096);
    box(gold,x+.347,y+.196,-.141,.254,.008,.604);
    box(paper,x+.347,y+.201,-.141,.223,.006,.581);
    for(let j=-2;j<=2;j++)box(ink,x+.348,y+.208,-.141+j*.093,.074,.008,.046);
    for(const v of [-.437,-.148,.148,.437]){
      timber.put(shaft,ink,x-.472,y+.197,v,.034,.01,.034);
      rod(gold,V(x-.644,y+.206,v),V(x-.472,y+.206,v),.012);
      rod(gold,V(x-.641,y+.206,v),V(x-.641,y+.044,v),.012);
    }
    rod(gold,V(x-.471,y+.207,-.438),V(x-.471,y+.207,.438),.012);
    // Waxed thread curves off the last stitch to a silver needle.
    let start=V(x-.471,y+.208,.438);
    for(let i=1;i<=15;i++){
      const t=i/15,end=V(x-.471+1.223*t,y+.208-.135*Math.pow(t,9),.438+.107*sin(6.2*t));
      rod(0xde622d,start,end,.011);start=end;
    }
    rod(0xdadfd8,start,V(x+.825,y+.061,-.367),.012);
    for(const s of [-1,1]){
      const u=x-1.261+s*.146,v=s*.176;
      timber.put(shaft,tea,u,y+.174,v,.118,.349,.118);
      timber.put(disk,s<0?red:gold,u,y+.174,v,.141,.245,.141);
      for(let i=0;i<4;i++)timber.put(disk,s<0?0xdd7348:0xd39845,u,y+.089+i*.049,v,.145,.013,.145);
    }
    for(let j=0;j<3;j++)volume(x+1.282,y+j*.113,.143,j%2?blue:silk,.598,.752);
  }

  function readingStand(x){
    const y=.971;
    table(x,y);
    box(edge,x,y+.066,.055,1.837,.117,.998);
    for(const s of [-1,1]){
      const a=x+s*.456;
      box(wood,a,y+.284,.055,.967,.089,1.073,rx(.318));
      box(0xf2d9a9,a,y+.371,.085,.876,.119,.983,rx(.318));
      const corners=[];
      for(const [u,v] of [[-.429,-.474],[-.429,.474],[.429,.474],[.429,-.474]]){
        const rise=.079+(s*u+.429)*.071;
        corners.push([a+u,y+.371+rise*cos(.318)-v*sin(.318),.085+rise*sin(.318)+v*cos(.318)]);
      }
      print(corners,s<0?768:1152,1024,384,512);
    }
    box(bronze,x,y+.208,.642,1.966,.066,.061);
    vase(x+1.297,y,-.126,.947);
    for(let j=0;j<3;j++)roll(x-1.274,y+.109+(j===2?.186:0),[.05,.262,.156][j],.562,blue);
  }
  function foldingScreen(x){
    const y=.833;
    table(x,y);
    for(let i=-2;i<=2;i++){
      const a=x+i*.594,depth=.051,fold=i%2?1:-1;
      const l=depth+fold*.136,r=depth-fold*.136;
      const t=ry(fold*.429);
      const bottom=y+.328,top=y+2.146;
      box(wood,a,y+1.17,depth,.655,2.286,.065,t);
      box(bronze,a,y+1.237,depth+.046,.607,1.875,.024,t);
      const d=.116*fold;
      print([[a-.259,top,depth+d+.07],[a-.259,bottom,depth+d+.07],
        [a+.259,bottom,depth-d+.07],[a+.259,top,depth-d+.07]],(i+2)*307.2,0,307.2,1024);
      for(const s of [-1,1])box(gold,a+.286*s,y+.21,s<0?l:r,.039,.258,.059);
      box(border,a,y+.177,depth+.041,.568,.226,.031,t);
      box(gold,a,y+.18,depth+.077,.114,.114,.021,t.clone().multiply(rz(PI/4)));
      box(wood,a,y+.093,depth,.121,.182,.81);
    }
  }
  function library(x){
    box(black,x,.142,0,3.386,.237,1.251);
    box(wood,x,.454,0,3.187,.565,1.16);
    for(let i=-1;i<=1;i++){
      const a=x+1.037*i;
      for(const s of [-1,1]){
        box(edge,a,.453,s*.579,.964,.402,.053);
        box(wood,a,.453,s*.61,.893,.323,.024);
        bead(bronze,a,.469,s*.631,.087,.087,.037);
        bead(gold,a,.469,s*.676,.037,.037,.028);
      }
    }
    for(const h of [.782,1.468,2.145,2.855]){
      box(edge,x,h,0,3.378,.113,1.084);
      for(const s of [-1,1])box(bronze,x,h-.011,s*.544,3.318,.023,.017);
    }
    for(const a of [-1.583,-.498,.498,1.583])box(wood,x+a,1.82,0,.092,2.089,.967);
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      const a=x+1.04*i,h=[.839,1.525,2.202][j];
      if(j===1&&i===0){vase(a,h,0,.666);continue}
      if(i===j-1){
        for(const s of [-1,1])for(let k=0;k<2;k++)roll(a,h+.113+k*.211,s*.142,.62,edge);
      }else{
        for(let k=0;k<3+(j%2);k++)volume(a+.037*sin(k),h+k*.115,.023,[blue,silk,edge][(k+j+1)%3]);
      }
    }
    box(wood,x,2.937,0,3.294,.067,1.094);
  }
  function backRack(){
    for(let i=0;i<3;i++){
      const y=.75+i*.761;
      box(wood,east,y,-2.533,4.781,.09,.187);
      for(let j=-9;j<=9;j++){
        const k=(j+9+3*i+index)%6,c=[blue,bronze,silk,edge,0x70432b,0x3c6356][k];
        const x=east+.238*j,h=.487+.077*cos(3*i+j);
        box(c,x,y+.041+h/2,-2.532,.213,h,.148);
        box(paper,x,y+h-.08,-2.452,.082,.189,.015);
        box(gold,x,y+.092,-2.453,.206,.024,.014);
      }
    }
    for(const s of [-1,1])box(black,east+s*2.39,1.906,-2.531,.106,2.307,.192);
  }

  roomShell();scrolls();backRack();
  furnishing=true;
  const y=[1.16,1.02,1.13][index];
  table(west,y);
  [poem,water,binding][index](west,y);
  [readingStand,foldingScreen,library][index](east);
  // The little scholar's chop appears beside the work once that desk is done.
  const always=lights.ids.length;
  const x=west+[.606,.95,.139][index],z=[.283,.231,.264][index],h=y+[.059,.119,.201][index];
  lights.put(block,0xc13b23,x,h,z,.139,.011,.139);
  for(const a of [-.037,.037]){
    lights.put(block,paper,x+a,h+.009,z,.012,.009,.098);
    lights.put(block,paper,x,h+.009,z+a,.093,.009,.012);
  }
  const lacquer=new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x35271c,emissive:0x342216});
  timber.build(['书案笔墨与读架','青瓷印池与五折屏','线装册和书橱'][index],lacquer);
  const glow=new T.MeshLambertMaterial({vertexColors:true,emissive:0xff9236});
  const lamps=lights.build('八角宫灯与朱记',glow);
  const artwork=new T.BufferGeometry();
  artwork.setAttribute('position',new T.Float32BufferAttribute(points,3));
  artwork.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  artwork.setIndex(faces);artwork.computeBoundingSphere();
  const silkArt=new T.MeshBasicMaterial({map:getAtlas(),color:0xffedcf,side:T.DoubleSide});
  const mounted=new T.Mesh(artwork,silkArt);
  mounted.name='桐荫书院 · 题联与书画';room.add(mounted);
  for(const g of [block,shaft,disk,ball])g.dispose();
  const litCount=lights.ids.length;
  function update(time,season,night,done){
    const pulse=sin(2.18*time+index);
    glow.emissiveIntensity=.139+night*(.91+.057*pulse)+(done?.051:0);
    lacquer.emissiveIntensity=.092+night*.641;
    silkArt.color.setHex(0xffedcf).multiplyScalar(1-night*.38);
    lamps.setDrawRange(0,done?litCount:always);
  }
  update(0,0,0,false);return update;
}
