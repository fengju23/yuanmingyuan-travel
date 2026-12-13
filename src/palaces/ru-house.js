// Plate 11. The gallery, stair, bridge and upper room are part of the park.
function buildRuHouse(T,root,image){
  const {sin,cos,PI}=Math,{top,steps,start,end,stairZ,trees}=ruSite;
  const craft=gardenCraft(T),{batch,axis,V,tube,ball,wood,red,dark,gold,green,stone,grey,pale}=craft;
  const structure=batch(),detail=batch(),light=batch(),{box,rod,add}=structure;
  const tiles=[],rooms=[];
  const grove=xingOrchard(T,root,craft,trees),ink=0x233e42,jade=0x458e83;
  const painting=new T.Texture(image);painting.colorSpace=T.SRGBColorSpace;painting.anisotropy=4;
  if(image.complete&&image.naturalWidth)painting.needsUpdate=true;
  else image.addEventListener('load',()=>painting.needsUpdate=true,{once:true});
  const paper=new T.MeshBasicMaterial({map:painting});
  for(const [i,h] of ruHomes.entries()){
    const g=new T.Group();g.position.set(h.x,h.floor,h.z);g.rotation.y=h.s*PI/2;root.add(g);
    g.scale.set(h.w,h.h,h.w);
    rooms.push([g,furnishTianHalls(T,g,h.small?i-2:0,h.d/h.w,i===0?paper:null)]);
  }
  function post(x,z,base,cap,r=.123){
    const a=base+.195;
    add(tube,stone,x,a-.091,z,r*1.56,.187,r*1.56);
    add(tube,red,x,(a+cap)/2,z,r,cap-a,r);
    for(const [y,c] of [[a,dark],[a+.07,gold],[cap-.368,gold],[cap-.24,ink]])
      add(tube,c,x,y,z,r*1.09,.048,r*1.09);
    for(let j=0;j<3;j++){
      box(j%2?jade:green,x,cap-.29+.107*j,z,r*(3.2+1.88*j),.105,r*(3+2*j));
      box(gold,x,cap-.237+.107*j,z,r*(3.25+1.88*j),.016,r*(3.05+2*j));
    }
  }
  function lantern(x,y,z){
    add(tube,dark,x,y-.223,z,.019,.473,.019);
    light.add(ball,0xffbd73,x,y-.644,z,.204,.276,.204);
    for(let j=0;j<10;j++){
      const a=j*.2*PI;
      for(const s of [-1,1])rod(red,V(x+.209*sin(a),y-.644,z+.209*cos(a)),V(x+.124*sin(a),y-.644+s*.229,z+.124*cos(a)),.008);
    }
    for(const h of [.409,.891])add(tube,gold,x,y-h,z,.127,.061,.127);
    add(tube,red,x,y-1.056,z,.026,.27,.026);
  }
  function fence(x,z,u,v,y,n){
    const dx=(u-x)/n,dz=(v-z)/n;
    for(let j=0;j<=n;j++){
      const a=x+j*dx,b=z+j*dz;
      box(red,a,y+.498,b,.119,.939,.119);box(gold,a,y+.954,b,.148,.048,.148);
      add(ball,wood,a,y+1.045,b,.083,.095,.083);
      if(j===n)continue;
      for(const [h,c,r] of [[.185,wood,.046],[.666,green,.032],[.898,red,.063]])
        rod(c,V(a,y+h,b),V(a+dx,y+h,b+dz),r);
      for(const t of [.25,.5,.75])box(wood,a+dx*t,y+.419,b+dz*t,.052,.487,.052);
      detail.box(gold,a+dx*.5,y+.763,b+dz*.5,.111,.111,.111,new T.Quaternion().setFromAxisAngle(axis,PI/4));
    }
  }
  function path(x,z,w,d,n,h){
    const shades=[0xb8ad98,0xb3ab9a,0xc6bba5,0xc2b79f,0xbab5a6];
    for(let j=0;j<n;j++){
      const y=h-.068;
      if(d>w)box(shades[j%5],x,y,z-d/2+(j+.5)*d/n,w,.136,d/n-.012);
      else box(shades[j%5],x-w/2+(j+.5)*w/n,y,z,w/n-.012,.136,d);
    }
  }
  // Slight crown, paired posts and a continuous walking line from the south bank.
  for(let j=0;j<60;j++){
    const z=39+.35*(j+.5),y=ruBridge(z);
    box([0x945839,0x965332,0x995f41][j%3],0,y-.09,z,3.77,.18,.346);
    for(const s of [-1,1]){
      box(red,s*1.71,y-.22,z,.201,.308,.36);
      box(gold,s*1.71,y-.229,z,.215,.036,.36);
    }
  }
  for(const s of [-1,1]){
    const x=1.78*s;
    for(let j=0;j<=15;j++){
      const z=39+j*1.4,y=ruBridge(z);
      box(red,x,y+.43,z,.139,1.18,.139);
      box(gold,x,y+.998,z,.196,.074,.196);add(ball,stone,x,y+1.098,z,.099,.127,.099);
      if(j%3===0)add(tube,wood,x,y/2-1.22,z,.154,2.55+y,.154);
      if(j===15)continue;
      for(const h of [.215,.664,.901]){
        rod(h===.664?green:red,V(x,y+h,z),V(x,ruBridge(z+1.4)+h,z+1.4),h===.901?.068:.043);
      }
      for(const t of [.36,.7,1.04])box(wood,x,ruBridge(z+t)+.437,z+t,.059,.469,.061);
    }
  }
  path(0,33.78,3.34,10.5,13,.131);
  path(0,15.96,3.28,6.19,8,.089);path(0,5.56,3.28,11.98,15,.089);
  path(0,-4.79,3.28,5.32,7,.089);
  for(const s of [-1,1]){
    path(8.23*s,-1.9,13.16,2.5,16,.089);
    // Low cross-gallery: leave a clear centre bay, two outer passages and cross views.
    for(let j=0;j<7;j++){
      const x=s*(1.7+j*3.26);
      for(const z of [11.2,13.44])post(x,z,.15,2.998,.103);
    }
    for(const z of [11.2,13.44]){
      fence(1.76*s,z,14.74*s,z,.152,8);
      fence(18*s,z,21.25*s,z,.152,2);
    }
    for(const x of [3.33,13.11,19.63])lantern(s*x,2.913,12.32);
    // The round windows are fixed. Continue round both gables to the actual doors.
    path(s*27.55,12.32,6.47,1.87,8,.093);
    path(s*29.86,18.65,1.88,10.79,13,.093);
    path(s*22.77,24.98,16.05,1.87,19,.093);
    path(s*16.37,18.86,1.88,10.32,13,.093);
    path(s*22.8,23.95,2.31,.29,1,.096);
  }
  path(0,12.32,48.6,2.75,56,.151);
  for(const z of [11.2,13.44]){
    for(const [y,h,c] of [[2.883,.209,green],[2.725,.074,red],[2.787,.038,gold],[3.108,.159,wood]])
      box(c,0,y,z,44.44,h,.198);
    for(let j=-35;j<=35;j++)detail.box(j%2?jade:gold,j*.617,2.9,z,.083,.083,.218,
      new T.Quaternion().setFromAxisAngle(axis,PI/4));
  }
  tiles.push({x:0,y:3.21,z:12.32,w:45.62,d:3.83,kind:'gallery'});
  // Forty treads ascending westward. The rear walk doubles back over the eave.
  const riser=(top-.055)/steps,run=(end-start)/steps;
  for(let j=0;j<steps;j++){
    const x=-start-run*(j+.5),y=.055+(j+1)*riser;
    box(j%2?0x83503a:0x93583e,x,y-.093,stairZ,run+.004,.186,2.452);
    box(0xd0a96b,x+run/2-.03,y-.009,stairZ,.05,.022,2.421);
    for(const s of [-1,1]){
      const z=stairZ+1.154*s;
      box(wood,x,y-.29,z,run+.01,.484,.142);
      if(j%2===0)box(red,x,y+.444,z,.079,.936,.079);
      if(j%8===0)box(dark,x,y/2-.21,z,.157,y+.19,.159);
    }
  }
  for(const s of [-1,1]){
    const z=stairZ+1.154*s;
    for(const h of [.325,.746,1.003])rod(h>.8?red:wood,V(-start,h+.153,z),V(-end,top+h-.019,z),h>.8?.068:.042);
    box(red,-start,.664,z,.136,1.25,.136);add(ball,gold,-start,1.347,z,.099,.109,.099);
  }
  box(stone,-.13,.012,stairZ,3.14,.112,2.44);
  box(wood,-16.536,top-.154,-23.26,2.524,.308,5.22);
  box(wood,-7,top-.155,-21.89,16.6,.31,2.34);
  box(wood,0,top-.157,-20.35,2.64,.314,1.19);
  for(const x of [-17.48,-15.49]){
    for(const z of [-25.49,-20.98])post(x,z,.03,top-.31,.166);
  }
  for(const x of [-11.32,-6.66,-2.93])post(x,-22.87,.046,top-.31,.135);
  fence(-17.77,-25.79,-17.77,-20.71,top,4);
  fence(-17.77,-25.79,-15.32,-25.79,top,2);
  fence(-15.36,-23.01,1.25,-23.01,top,12);
  fence(-17.77,-20.71,-1.25,-20.71,top,12);
  fence(1.25,-23.01,1.25,-20.03,top,2);
  // Wraparound balcony and upper room.
  const y=top,z=-15.2;
  box(dark,0,y-.238,z,19.25,.427,10.46);
  for(let j=0;j<26;j++)box([0x865036,0x80492b,0x855136][j%3],0,y-.03,z+(j-12.5)*.398,19.12,.06,.392);
  for(const s of [-1,1]){
    fence(9.49*s,-20.19,9.49*s,-10.11,y,8);fence(1.36*s,-20.18,9.49*s,-20.18,y,6);
    for(const u of [-9.14,-7.66,-4.61,-1.38,1.38,4.61,7.66,9.14])post(u,z+s*4.92,y,y+3.41,.119);
    box(ink,0,y+3.34,z+s*4.92,19.54,.33,.223);
    box(gold,0,y+3.185,z+s*4.92,19.47,.043,.233);
    box(red,0,y+3.568,z+s*4.92,19.64,.148,.271);
    for(const x of [-6.08,0,6.08])lantern(x,y+3.24,z+s*4.92);
    box(wood,7.695*s,y+1.71,z,.183,3.42,6.21);
    for(const sign of [-1,1]){
      const w=sign*4.513,v=z+3.037*s;
      box(wood,w,y+.362,v,6.32,.718,.141);box(green,w,y+2.971,v,6.39,.494,.2);
      for(const k of [-1,1])box(red,sign*(4.524+3.196*k),y+1.636,v,.182,3.26,.217);
      for(const h of [.723,1.068,2.34,2.734])box(h===.723?red:wood,w,y+h,v,6.46,.072,.136);
      for(let j=-10;j<=10;j++){
        const a=w+.295*j;
        box(j%5?wood:red,a,y+1.73,v,j%5?.035:.107,2.053,.098);
        for(const h of [.894,2.533])detail.box(gold,a,y+h,v,.134,.134,.118,new T.Quaternion().setFromAxisAngle(axis,PI/4));
      }
    }
    // Open bookcases, bound fascicles and ivory labels.
    const u=7.23*s;
    for(const h of [.14,.566,.992,1.418,1.844,2.27,2.696])box(dark,u,y+h,z,.752,.071,4.92);
    for(let j=-2;j<=2;j++)box(wood,u,y+1.395,z+j*1.202,.755,2.69,.067);
    for(let j=0;j<4;j++)for(let r=0;r<6;r++){
      const v=z+(j-1.5)*1.201,h=y+.212+.426*r;
      for(let k=0;k<3+(j+r)%2;k++){
        const b=h+k*.079;
        detail.box([0x254659,0x496256,0x8e4730,0xa87545][(r+k+j)%4],u,b,v,.671,.074,.852);
        detail.box(pale,u-.338*s,b,v-.104,.019,.044,.57);
      }
      detail.box(0xecc98d,u-.384*s,h-.06,v,.02,.053,.21);
    }
  }
  fence(-9.49,-10.11,9.49,-10.11,y,13);
  box(dark,0,y+3.521,z,18.77,.177,9.58);
  for(let j=-5;j<=5;j++)box(green,j*1.466,y+3.33,z,.153,.237,9.45);
  tiles.push({x:0,y:y+3.72,z,w:21.95,d:11.84,kind:'hall'});
  // An actual copy of the scroll lies on the desk, visible without the overlay.
  const desk=-14.6;
  box(green,0,y+.011,desk,5.18,.019,2.64);
  for(const s of [-1,1]){
    box(gold,0,y+.023,desk+s*1.187,4.91,.009,.027);
    for(const f of [-1,1]){
      box(wood,1.574*s,y+.398,desk+f*.424,.127,.79,.115);
      box(gold,1.574*s,y+.102,desk+f*.424,.136,.045,.126);
    }
    box(wood,1.574*s,y+.235,desk,.071,.085,.926);
    add(tube,stone,1.006*s,y+.851,desk,.078,1.074,.078,new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2));
    lantern(s*2.51,y+3.398,desk);
  }
  box(dark,0,y+.714,desk,3.299,.099,1.01);box(wood,0,y+.779,desk,3.673,.073,1.203);
  box(pale,0,y+.821,desk,2.02,.014,1.0);
  const scroll=new T.Mesh(new T.PlaneGeometry(1.902,.951),paper);
  scroll.rotation.x=-PI/2;scroll.position.set(0,y+.832,desk);root.add(scroll);
  box(ink,-1.324,y+.838,desk,.315,.042,.244);
  for(let j=0;j<4;j++)box(0xc19a61,1.313,y+.836+j*.043,desk,.414,.041,.354);
  // A moon window frames the trees beyond the north wall, even from the hall.
  const frame=new T.Shape();frame.moveTo(-2.2,.60);frame.lineTo(2.2,.60);
  frame.lineTo(2.2,2.66);frame.lineTo(-2.2,2.66);frame.closePath();
  const hole=new T.Path();hole.absarc(0,1.601,.937,0,2*PI,true);frame.holes.push(hole);
  const plaster=new T.ExtrudeGeometry(frame,{depth:.743,bevelEnabled:false,curveSegments:40});
  add(plaster,0xe4d9c2,0,0,-26.973,1,1,1);
  const ring=new T.TorusGeometry(.94,.061,8,68);
  for(const s of [-1,1]){
    box(0xe4d9c2,s*17.74,1.33,-26.6,31.08,2.66,.742);
    add(ring,wood,0,1.601,-26.6+s*.37,1,1,1.5);
    post(s*1.69,-26.08,.09,2.613,.075);
    lantern(s*2.32,2.655,-25.962);
  }
  for(let k=-2;k<=2;k++){
    const h=Math.sqrt(.91*.91-k*k*.0961);
    box(wood,k*.31,1.601,-26.54,.037,h*2,.039);
    for(const s of [-1,1])box(red,k*.31,1.601+s*(h-.081),-26.54,.087,.087,.061,
      new T.Quaternion().setFromAxisAngle(axis,PI/4));
  }
  plaster.dispose();ring.dispose();
  const bamboo=[-1,1].flatMap(s=>[9.18,-1.88].map(z=>{
    const g=new T.Group();g.position.set(s*(z>0?22.8:30.95),0,z);g.scale.setScalar(z>0?.85:1.02);root.add(g);
    return bambooGrove(T,g,(z>0?16:39)+s);
  }));
  const structureMesh=structure.finish(root);structureMesh.castShadow=true;
  const ornament=detail.finish(root),lanterns=light.finish(root,craft.glow);
  const roof=buildGardenRoofs(T,root,tiles);roof.name='茹古涵今 · 藏书阁与南廊';
  return (distance,season,t,hour)=>{
    const night=Math.max(0,Math.min(1,.52-sin((hour-6)*PI/12)*3.5));
    grove(distance,season,t);
    if(distance<82)for(const item of bamboo)item.update(t,season);
    ornament.visible=distance<73;lanterns.visible=distance<86;
    craft.glow.emissiveIntensity=.168+night*.884;
    for(const [g,update] of rooms){
      g.visible=distance<65;if(g.visible)update(t,night);
    }
  };
}
