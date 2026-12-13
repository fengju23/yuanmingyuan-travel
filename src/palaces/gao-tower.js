// Grey rolled roofs, exposed brick gables, paneled side rooms and gold latticework.
// Build far silhouettes separately from the joinery and furniture.
function buildGao(T,root,silk){
  const craft=gardenCraft(T),{V,axis,batch,ball,tube,wood,dark,green,red,stone,gold,pale}=craft;
  const {base,high,start,run,steps,stair}=gaoSite,{abs,PI,cos,sin,pow}=Math;
  const frame=batch(),trim=batch(),light=batch(),{add,box,rod}=frame;
  const {post,lantern,fence,path}=gardenJoinery(T,craft,frame,light,trim);
  const grey=0x676863,blue=0x254549,ivory=0xeee1c4,ochre=0xc7863d,bronze=0x996236;
  const turn=a=>new T.Quaternion().setFromAxisAngle(axis,a);
  function roof(x,w,d,y,rise){
    // Cross-section is a smooth roll at the ridge with slightly swept tips.
    const n=30,profile=t=>y+rise*pow(1-abs(t),1.8)*(1+1.8*abs(t));
    const lift=u=>pow(abs(u),16)*.56;
    const at=(u,t)=>V(x+u*w/2,profile(t)+lift(u),t*d/2);
    const skin=[],idx=[];
    for(let j=0;j<=n;j++){
      const t=j*2/n-1;
      for(let i=0;i<=32;i++){
        const a=at(i/16-1,t),id=skin.length/3;
        skin.push(a.x,a.y,a.z);
        if(i&&j)idx.push(id-34,id-1,id,id-34,id,id-33);
      }
      if(!j)continue;
      const prev=t-2/n;
      for(const s of [-1,1]){
        const a=at(s,t),b=at(s,prev);
        rod(0x455052,a,b,.109);
        rod(stone,a.clone().add(V(0,.076,0)),b.clone().add(V(0,.076,0)),.066);
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(skin,3));
    g.setIndex(idx);g.computeVertexNormals();
    const cover=new T.Mesh(g,new T.MeshLambertMaterial({color:0x505e61,side:T.DoubleSide}));
    cover.castShadow=cover.receiveShadow=true;root.add(cover);
    const count=Math.ceil(w/.29);
    for(let i=0;i<=count;i++){
      const u=2*i/count-1;
      for(let j=0;j<n;j+=3)trim.rod(0x667478,at(u,2*j/n-1),at(u,2*(j+3)/n-1),.046);
      for(const s of [-1,1]){
        const a=at(u,s);
        trim.add(ball,grey,a.x,a.y,a.z,.071,.079,.064);
        trim.add(ball,0xc7af71,a.x,a.y,a.z+s*.05,.034,.034,.02);
      }
    }
    for(const s of [-1,1])for(let i=0;i<32;i++){
      const a=at(i/16-1,s),b=at((i+1)/16-1,s);
      for(const [dy,c,r] of [[-.155,dark,.11],[-.086,ochre,.049],[0,blue,.081]]){
        const v=V(0,dy,0);rod(c,a.clone().add(v),b.clone().add(v),r);
      }
    }
    // Two solid end walls follow the same curved roof line.
    for(const s of [-1,1])for(let j=0;j<54;j++){
      const z=(j-26.5)*(d-2.4)/54,h=profile(z*2/d)+lift(1-2.6/w)-y;
      box(grey,x+s*(w/2-1.3),y-.19+h/2,z,.32,h+.37,(d-2.4)/54+.002);
    }
  }
  function band(x,y,z,w){
    box(blue,x,y-.185,z,w,.37,.233);
    for(const h of [-.347,-.05])trim.box(gold,x,y+h,z,w,.026,.25);
    trim.box(green,x,y-.188,z,w*.72,.173,.25);
    trim.box(gold,x,y-.188,z,.167,.167,.276,turn(PI/4));
    for(const i of [-1,1])trim.box(ochre,x+i*w*.33,y-.188,z,.123,.123,.27,turn(PI/4));
  }
  function lattice(x,y,z,w,h,paper){
    if(paper)box(0xffe3b0,x,y,z,w,h,.049);
    for(const s of [-1,1]){
      box(bronze,x+s*w/2,y,z,.086,h+.12,.135);
      box(ochre,x,y+s*h/2,z,w+.09,.078,.134);
      trim.box(wood,x,y+s*(h/2-.178),z,w,.046,.099);
    }
    const n=Math.round(w/.297);
    for(let j=1;j<n;j++)trim.box(j%3?bronze:ochre,x+w*(j/n-.5),y,z,j%3?.032:.068,h,.095);
    for(const t of [-.32,0,.32])trim.box(bronze,x,y+t*h,z,w,.034,.085);
  }
  function door(x,y,z,w,open){
    if(!open){
      box(ivory,x,y+1.76,z,w,3.52,.218);
      box(grey,x,y+.227,z,w,.451,.248);
      for(const s of [-1,1])lattice(x,y+1.736,z+s*.13,w*.63,1.536,true);
    }else{
      for(const s of [-1,1]){
        box(wood,x+s*1.49,y+1.408,z,.164,2.823,.21);
        box(red,x+s*(.74+w/4),y+1.378,z,w/2-1.48,2.75,.143);
        trim.box(gold,x+s*1.59,y+1.336,z,.055,.36,.167);
      }
      lattice(x,y+3.124,z,w-.198,.573,true);
    }
    band(x,y+3.75,z,w);
  }
  function stepsAt(x,z,s,w,count,dy,depth,floor){
    for(let j=0;j<count;j++){
      const y=floor-j*dy;
      box(j%2?stone:0xc7beaa,x,(y-.28)/2,z+s*(j+.5)*depth,w,y+.28,depth+.001);
      trim.box(pale,x,y-.037,z+s*((j+1)*depth-.014),w,.07,.049);
    }
    for(const k of [-1,1]){
      const a=x+k*(w/2+.096);
      rod(stone,V(a,floor+.068,z),V(a,floor+.068-count*dy,z+s*count*depth),.132);
    }
  }
  // Plinth and covered walks on both storeys.
  box(0x918877,0,.185,0,35.21,.98,12.92);
  box(stone,0,.686,0,35.34,.172,13.012);
  for(let j=-4;j<=4;j++){
    const x=j*3.9;
    for(let k=0;k<8;k++)box((j+k)%2?0xb4ada0:0xada79a,x,.767,(k-3.5)*1.611,3.888,.066,1.6);
    for(const s of [-1,1]){
      door(x,base,s*4.52,3.9,(abs(j)===3||!j)&&(s>0||j!==-3));
      band(x,high-.18,s*6.03,3.9);band(x,8.63,s*6.03,3.9);
      if(s>0||j!==-1&&j!==-2)fence(x-1.947,s*6.086,x+1.947,s*6.086,high,3);
      if((abs(j)===3||!j)&&(s>0||j!==-3))stepsAt(x,6.45*s,s,3.63,5,.15,.36,base);
      if(j%2===0){lantern(x,8.295,s*5.985);if(j)lantern(x,4.237,s*5.741)}
    }
    // Recessed upper doors: keep the central, second and third bays open.
    if(abs(j)===1||abs(j)===4){
      box(wood,x,high+.41,3.79,3.88,.82,.125);
      lattice(x,high+1.847,3.79,3.726,2.02,false);
      for(let i=-1;i<=1;i++)trim.box(ochre,x+i*1.19,high+.426,3.79,1.06,.585,.141);
    }else lattice(x,high+3.089,3.79,3.74,.516,false);
    band(x,8.51,3.79,3.9);
    if(j&&j!==-1&&j!==-2)lattice(x,high+2.031,-6.07,3.781,2.05,false);
    if(j===-1||j===-2)box(wood,x,high+1.89,-6.18,3.92,3.71,.159);
    for(const z of [-4.43,3.79])box(dark,x,8.533,z,3.92,.184,.28);
  }
  for(let j=0;j<10;j++){
    const x=(j-4.5)*3.9;
    for(const s of [-1,1]){
      post(x,s*6.04,base,high-.18,.15);post(x,s*6.04,high,8.63,.13);
      box(red,x,2.676,s*4.52,.191,3.776,.312);
    }
    box(red,x,6.66,3.79,.153,3.72,.183);
    box(dark,x,8.56,0,.192,.226,12.12);
    if(j!==1&&j!==2)box(wood,x,4.42,0,.169,.27,12.21);
  }
  for(const s of [-1,1]){
    box(grey,s*17.55,4.73,0,.295,7.99,12.17);
    for(let j=0;j<32;j++)trim.box(0x7f7f74,s*17.699,.825+j*.244,0,.008,.016,12.17);
    for(const z of [-6.2,6.2])box(blue,s*17.56,4.65,z,.36,7.98,.26);
  }
  roof(0,37.7,14.54,8.69,2.974);
  box(0x985d37,0,8.697,0,35.13,.16,12.31);
  // Cut the landing out of the actual floor. No separate interior scene.
  function floor(x,z,w,d){
    box(wood,x,high-.129,z,w,.23,d);
    const n=Math.ceil(w/.47);
    for(let j=0;j<n;j++)box(j%2?0xaa6841:0xa46239,x-w/2+(j+.5)*w/n,high-.031,z,w/n-.009,.062,d);
  }
  for(const s of [-1,1]){
    const edge=stair+s*1.52;
    floor((edge+s*17.6)/2,0,17.6-s*edge,12.8);
  }
  floor(stair,-5.24,3.04,2.32);floor(stair,5,3.04,2.8);
  for(let j=0;j<steps;j++){
    const z=start-(j+.5)*run/steps,y=base+(high-base)*(j+1)/steps;
    box(j%2?0x9a5736:0x965237,stair,(y+base)/2,z,3.04,y-base,run/steps+.002);
    box(ochre,stair,y-.027,z+.154,3.05,.054,.038);
    for(const s of [-1,1])if(j%2===0)box(red,stair+s*1.51,y+.427,z,.077,.924,.075);
  }
  for(const s of [-1,1]){
    const x=stair+s*1.52;
    for(const h of [.17,1.01])rod(wood,V(x,base+h,start),V(x,high+h,start-run),.072);
    fence(x,start-run,x,start,high,6);
  }
  fence(stair-1.52,start,stair+1.52,start,high,3);
  for(const s of [-1,1])lantern(1.49*s,4.245,5.87);
  // Painted panels and furniture are anchored to the gallery, even with the puzzle closed.
  function panel(x,y,z,w,h,back=false){
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),silk);
    mesh.position.set(x,y,z);if(back)mesh.rotation.y=PI;
    root.add(mesh);
    for(const s of [-1,1]){
      box(gold,x+s*w/2,y,z,.042,h,.033);box(wood,x+s*(w/2+.064),y,z,.097,h+.23,.092);
      box(gold,x,y+s*h/2,z,w,.042,.033);box(wood,x,y+s*(h/2+.057),z,w,.086,.081);
    }
  }
  panel(-5.85,high+1.871,-5.891,3.63,2.42);
  function desk(x,y,z,w,d){
    box(wood,x,y+.729,z,w,.093,d);
    box(ochre,x,y+.655,z,w-.043,.039,d-.016);
    for(const s of [-1,1]){
      for(const t of [-1,1])box(dark,x+s*(w/2-.123),y+.33,z+t*(d/2-.107),.094,.66,.085);
      box(red,x,y+.565,z+s*(d/2-.102),w-.21,.126,.054);
      box(dark,x+s*(w/2-.126),y+.178,z,.082,.074,d-.055);
    }
    box(0xe9d2a0,x,y+.784,z,1.12,.012,.57);
    for(const s of [-1,1])rod(0xad7c43,V(x+s*.547,y+.824,z-.328),V(x+s*.547,y+.824,z+.328),.041);
    for(let j=0;j<4;j++)trim.box(blue,x-.32+.081*j,y+.792,z,.013,.004,.238+j*.049);
    const u=x+w/2-.299;
    add(tube,green,u,y+.929,z,.139,.302,.139);add(tube,gold,u,y+1.038,z,.144,.029,.144);
    for(let j=-1;j<=1;j++)rod(wood,V(u,y+.977,z),V(u+j*.146,y+1.393+j*.066,z+.042*j),.018);
  }
  function shelf(x){
    box(wood,x,2.184,-4.072,2.428,2.766,.114);
    for(let j=-1;j<=1;j++)box(dark,x+j*1.196,2.184,-3.728,.092,2.766,.756);
    for(let j=0;j<=4;j++){
      box(wood,x,base+.677*j,-3.728,2.42,.077,.772);
      if(j===4)continue;
      const s=j%2?1:-1,y=base+.677*j;
      for(let k=0;k<=3;k++){
        const u=x+.56*s+.028*sin(j+k);
        box(k%2?blue:green,u,y+.092+k*.112,-3.658,.728,.109,.512);
        trim.box(ivory,u,y+.092+k*.112,-3.399,.697,.076,.01);
      }
      add(ball,0x63aea5,x-.563*s,y+.249,-3.71,.207,.209,.207);
      add(tube,0x63aea5,x-.563*s,y+.45,-3.71,.095,.18,.095);
      add(tube,gold,x-.563*s,y+.53,-3.71,.11,.026,.11);
    }
  }
  for(const s of [-1,1]){
    desk(7.8*s,base,0,2.983,1.29);desk(s>0?11.7:-4.55,high,-.28,3.68,1.277);shelf(s*15.6);
    // Short side houses, with a glimpse of the hillside through their back doors.
    const x=s*25.2;
    box(grey,x,.096,0,11.04,.722,9.82);
    box(stone,x,.493,0,11.06,.134,9.82);
    roof(x,13.44,11.52,4.353,1.765);
    box(wood,x,4.324,0,10.82,.156,9.04);
    for(const q of [-1,1]){
      box(ivory,x+5.4*q,2.464,0,.222,3.81,9.14);
      stepsAt(x,4.9*q,q,3.125,3,.16,.407,.56);
      for(let j=-1;j<=1;j++){
        door(x+3.6*j,.56,q*3.7,3.6,!j);
        band(x+3.6*j,4.286,q*4.54,3.6);
      }
      for(let j=0;j<4;j++)post(x+(j-1.5)*3.6,q*4.54,.56,4.276);
      lantern(x+q*1.26,4.032,4.59);
      desk(x+q*3.6,.56,0,2.011,.891);
      const a=x+q*6.46;
      box(ivory,a,1.201,0,2.18,2.81,.356);box(grey,a,2.654,0,2.26,.18,.461);
      box(blue,a,2.818,0,2.33,.162,.286);
    }
    box(ivory,s*33.37,1.216,0,1.43,2.78,.356);
    box(grey,s*33.37,2.654,0,1.43,.18,.461);
    box(blue,s*33.37,2.818,0,1.43,.162,.286);
    path(s*11.7,8.76,2.92,1.02,4,.082);path(s*25.2,7.697,2.44,3.16,3,.082);
    path(s*14.2,10.4,24.627,2.268,25,.082);
  }
  path(0,11.37,3.781,6.24,7,.082);
  // Keep the open lawn in the middle; let blossom and stone frame the edges.
  const grove=xingOrchard(T,root,craft,gaoSite.trees),stones=batch();
  for(const [i,[x,z]] of gaoSite.trees.entries()){
    const flip=x>0?1:-1;
    for(let j=0;j<7;j++){
      const a=j*2.4+i,h=(1.21-j*.143)*(.88+.17*cos(i*8));
      const u=x+flip*(.77+.393*Math.sqrt(j)*sin(a)),v=z+.507*Math.sqrt(j)*cos(a);
      const tilt=new T.Quaternion().setFromAxisAngle(V(0,0,1),.12*sin(a));
      stones.add(craft.rock,[0x76766d,0x999888,0x848579][j%3],u,h*.29,v,.43,h*.65,.51,tilt);
      stones.add(craft.rock,0x859957,u+.07,h*.742,v,.34,h*.241,.447,tilt);
    }
  }
  const stonebeds=stones.finish(root,craft.material.clone());
  function sign(x,z,y,title,w){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=204;
    const c=canvas.getContext('2d');
    c.fillStyle='#132e35';c.fillRect(0,0,768,204);
    c.lineWidth=7;c.strokeStyle='#d4a35b';c.strokeRect(9,9,750,186);
    c.lineWidth=2;c.strokeRect(20,20,728,164);
    c.font='bold 124px KaiTi,STKaiti,serif';c.fillStyle='#ffe2a0';
    c.textAlign='center';c.textBaseline='middle';
    [...title].reverse().forEach((v,i)=>c.fillText(v,384+(i-(title.length-1)/2)*156,103));
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const board=new T.Mesh(new T.PlaneGeometry(w,w*204/768),new T.MeshBasicMaterial({map}));
    board.position.set(x,y,z);root.add(board);box(dark,x,y,z-.09,w+.09,w*.265+.09,.171);
  }
  sign(0,6.386,4.336,'山高水長',3.22);
  // Pierced apron boards and blue-green coffered ceiling panels.
  for(const s of [-1,1])for(let j=1;j<=4;j++){
    const x=j*s*3.9;
    if(abs(x-stair)<1)continue;
    for(const z of [-2.15,2.15]){
      box(blue,x,4.496,z,3.62,.069,3.698);
      box(green,x,4.454,z,3.34,.041,3.436);
      trim.box(gold,x,4.427,z,1.968,.019,1.968,new T.Quaternion().setFromAxisAngle(V(0,1,0),PI/4));
      trim.box(blue,x,4.405,z,1.863,.028,1.863,new T.Quaternion().setFromAxisAngle(V(0,1,0),PI/4));
      for(let j=0;j<8;j++){
        const a=j*PI*.25;
        trim.add(ball,j%2?ochre:gold,x+.449*cos(a),4.383,z+.449*sin(a),.334,.056,.139,
          new T.Quaternion().setFromAxisAngle(V(0,1,0),-a));
      }
      trim.add(tube,red,x,4.353,z,.201,.071,.201);
    }
    for(const f of [-1,1]){
      trim.box(green,x,3.827,f*6.04,3.73,.13,.197);
      for(let k=-4;k<=4;k++)trim.box(ochre,x+k*.36,3.99,f*6.04,.183,.183,.077,turn(PI/4));
    }
  }
  // Lanterns illuminate at dusk; long-distance views keep only the silhouette.
  const shell=frame.finish(root);shell.castShadow=true;
  const detail=trim.finish(root),lamps=light.finish(root,craft.glow);
  return (d,hour)=>{
    grove(d,garden.season.value,Kt);
    stonebeds.visible=d<136;
    stonebeds.material.color.setHex(garden.season.value===3?0xc4d7dd:0xffffff);
    detail.visible=d<89;lamps.visible=d<132;
    const sunset=Math.max(0,Math.min(1,(Math.abs(hour-12)-4.5)*.72));
    craft.glow.emissiveIntensity=.12+sunset*1.46;
  };
}
