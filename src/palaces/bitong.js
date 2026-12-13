// Keep all three centres and the gallery openings. Only the study shells grow,
// so a visitor can walk around the original desks on both sides.
const bitongSize=[.735,.755,1.03];
function fitBitong(T,units){
  const source=units[7];
  for(const slot of [35,36,37]){
    const offset=slot*16,m=new T.Matrix4().fromArray(source.ms,offset);
    m.elements[0]=bitongSize[0];m.elements[5]=bitongSize[1];m.elements[10]=bitongSize[2];
    m.toArray(source.ms,offset);
    source.ctr[slot]=source.lods[2].geometry.boundingSphere.clone().applyMatrix4(m);
  }
}

// Three open reading rooms and both existing side galleries in one continuous world.
function createBitongRoute(T){
  const $=id=>document.getElementById(id),{sin,cos,abs,hypot,PI}=Math;
  const [sx,sy,sz]=bitongSize;
  const {X,Z}=tongCourt,base=.03499+.696*sy,rooms=[14,0,-14];
  const names=['碧桐书院','听雨堂','藏书斋'],tasks=['摘句','拓叶','装订'];
  const trees=[[-4.72,8.97],[5.37,5.61],[4.69,-9.05],[-5.14,-5.64]];
  const image=new Image();image.src='assets/images/bitong.jpg';
  const book=createBitongBook(image),bar=$('nineWalk');
  const west=createTongCourt(T);
  const near=(x,z)=>abs(x-X)<14.85&&z>Z-31.35&&z<Z+27.4||west.near(x-X,z-Z);
  const active=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active&&near(we.x,we.z);
  const desks=createNearbyDesk(book,active);
  const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
  let root,court,focused=false,lastDrop=-1;
  const studios=[],crowns=[];
  function inside(x,z){
    return west.inside(x-X,z-Z)||abs(x-X)<6.22&&rooms.some(d=>abs(z-Z-d)<3.1*sz);
  }
  function height(x,z){
    if(!near(x,z))return null;
    x-=X;z-=Z;
    const floor=west.height(x,z);
    if(floor!==null)return floor;
    const w=abs(x);
    if(z< -20.32&&court){
      const stone=court.height(x,z+16.23);
      return stone===null?null:stone+.09;
    }
    for(const center of rooms){
      const d=abs(z-center)/sz,u=w/sx;
      if(d>6.12||u>10.51)continue;
      if(u<1.12&&d<4.34)return base;
      if(d<2.55&&u<8.08){
        if(abs(u-4.75)<1.78&&abs(z-center)<.529)return 4;
        if(u>2.25&&u<7.48&&z-center< -2.28*sz)return 4;
        return base;
      }
      if(d<3.15&&u<8.64)return 4;
      if(d<4.7&&u<10.29){
        if(abs(d-4.17)<.2&&[1.92,5.52,8.35,10.07].some(p=>abs(u-p)<.22))return 4;
        if(abs(u-10.07)<.22&&(d<.22||abs(d-2.87)<.22))return 4;
        return base;
      }
      if(u<2.016&&d<6.1)return .035+sy*(d<5.04?.68:d<5.38?.51:d<5.72?.34:.17);
    }
    for(const [a,b] of trees)if((x-a)**2+(z-b)**2<.61)return 4;
    const gap=abs(abs(z)-7.35),cross=abs(w-10.5);
    if(cross<1.964&&gap<.842){
      return cross<1.36?.298:cross<1.665?.219:.136;
    }
    if(cross<1.286&&abs(z)<16.86){
      // Column lines at intervals of 2.10 m. The open bays align with the two cross paths.
      if(abs(cross-1.036)<.151){
        const along=z+16.8;
        if(abs(along-2.1*Math.round(along/2.1))<.143)return 4;
        if(abs((along+8.4)%8.4-3.15)>.87)return 4;
      }
      return .298;
    }
    if(gap<.824&&w<8.66)return .076;
    if(w<1.293&&z> -20.47&&z<25.1)return .079;
    return null;
  }
  function setup(){
    root=new T.Group();root.name='碧桐书院 · 三进';root.position.set(X,0,Z);an.add(root);
    function group(name,x,y,z){
      const g=new T.Group();g.name=name;g.position.set(x,y,z);root.add(g);return g;
    }
    rooms.forEach((z,i)=>{
      const g=group(names[i],0,base,z);g.scale.set(sx,sy,sz);
      studios.push([g,furnishBitong(T,g,i,image)]);
    });
    trees.forEach(([x,z],i)=>crowns.push(growBitong(T,group('庭梧',x,0,z),i)));
    court=buildRainCourt(T,group('竹引清泉',0,.09,-16.23));
    west.build(root);
    const blocks=[],stone=[0xbcb9a4,0xb2b29f,0xc0baaa,0xb9b7aa];
    const brick=(c,x,y,z,w,h,d,a=0)=>blocks.push([c,x,y,z,w,h,d,a]);
    for(const [a,b] of [[-20.47,-20.26],[-7.74,-6.26],[6.26,7.74],[20.26,25.08]]){
      const count=Math.ceil((b-a)/.64),dz=(b-a)/count;
      for(let i=0;i<count;i++){
        const z=a+(i+.5)*dz;
        brick(stone[i%4],0,.002,z,2.28,.15,dz-.01);
        for(const s of [-1,1])brick(0x767f70,s*1.22,.003,z,.144,.15,dz-.007);
      }
    }
    for(const z of [-7.35,7.35]){
      for(const s of [-1,1]){
        for(let i=0;i<13;i++){
          const x=s*(1.29+(i+.5)*.566);
          brick(stone[(i+2)%4],x,-.003,z,.555,.15,1.446);
          for(const j of [-1,1])brick(0x767969,x,0,z+j*.772,.557,.15,.096);
        }
        for(const q of [-1,1])for(let i=0;i<3;i++){
          const h=.301-.084*i;
          brick(0x9f9d8f,(10.5+q*(1.21+i*.301))*s,h/2,z,.31,h,1.69);
          brick(0xcecab3,(10.5+q*(1.319+i*.301))*s,h-.022,z,.108,.051,1.699);
        }
      }
      // Small lozenge inlays mark the two places to turn towards a gallery.
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        brick(0x48675f,.42*sin(a),.082,z+.42*cos(a),.13,.01,.41,a+.12);
        brick(0xf4dfaa,.42*sin(a),.088,z+.42*cos(a),.028,.007,.325,a+.12);
        brick(0x777764,.735*sin(a),.081,z+.735*cos(a),.594,.012,.034,a);
      }
      brick(0x775744,0,.082,z,.26,.014,.26,PI/4);
    }
    const m=new T.Matrix4(),c=new T.Color(),size=new T.Vector3();
    const path=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),blocks.length);
    blocks.forEach(([color,x,y,z,w,h,d,a],i)=>{
      path.setMatrixAt(i,m.makeRotationY(a).scale(size.set(w,h,d)).setPosition(x,y,z));
      path.setColorAt(i,c.setHex(color));
    });
    path.receiveShadow=true;path.name='铺地与穿廊踏步';root.add(path);
  }
  function desk(){
    if(abs(we.x-X+3.491)>1.82)return -1;
    return rooms.findIndex(z=>abs(we.z-Z-z)<1.56);
  }
  function stop(){west.stop();desks.hide();book.close()}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(west.action())return true;
    const i=desk();if(i<0)return false;
    if(book.visible())book.close();
    else desks.open(i);
    return true;
  }
  function camera(){
    if(!active())return false;
    const x=abs(we.x-X),z=we.z-Z;
    const factor=Math.min((14.85-x)/3.2,(27.4-z)/6.1,(31.35+z)/3);

    const blend=west.camera(we.x-X,z);
    return courtyardCamera(Math.max(factor,blend),1.57);
  }
  function frame(){
    const range=hypot(we.x-X,we.z-Z);
    if(range<110&&!root)setup();
    const season=garden.season.value;
    if(root){
      root.visible=range<112&&!worldPoet.active;
      if(root.visible){
        const night=Li(.52-sin((gn-6)*PI/12)*3.5,0,1);
        west.draw(Kt,season,night);
        court.update(Kt,season,night);
        for(const update of crowns)update(Kt,season,night);
        for(const [i,[g,update]] of studios.entries()){
          g.visible=range<64;if(g.visible)update(Kt,season,night,book.done(i));
        }
      }
    }
    if(!active()){
      if(focused){focused=false;stop();mi();bar.hidden=true}
      return false;
    }
    focused=true;
    const x=we.x-X,z=we.z-Z,h=rooms.findIndex(d=>abs(z-d)<3.08*sz&&abs(x)<6.16),i=desk();
    const guide=gardenGuides(),quiet=!Ji&&!Xn&&Vo==='play';
    const label=west.frame(x,z);
    if(label){
      desks.hide();set('region',label);$('goal').hidden=true;$('prompt').hidden=true;Nn.visible=false;
      bar.hidden=!guide||!quiet||!west.offer();
      if(!bar.hidden){set('nineAction','听雨');set('mission',label);set('tip','按 E 调整雨声，走开即收起。')}
      return true;
    }
    if(!guide)desks.update(i);
    else if(i<0||!quiet||hypot(on.x,on.z)>.23)desks.hide();
    const tick=Math.floor(Kt*.626*3);
    if(tick!==lastDrop&&season!==3&&z< -20.6&&abs(z+24.33)<3.58&&abs(x)<4.83&&quiet){
      if(tick%3===0)Xt.play('porcelainL');
      if(tick%3===2)Xt.play('porcelainR');
    }
    lastDrop=tick;
    const place=h>=0?names[h]:z< -20.28?'竹引清泉':abs(x)>9?'书院回廊':z<10.2?'梧桐庭':'书院南径';
    set('region',place);$('goal').hidden=true;$('prompt').hidden=true;Nn.visible=false;
    bar.hidden=!guide||!quiet||book.visible()||i<0;
    if(guide){
      set('task','桐叶诗册　·　'+book.count()+' / 3');set('mission',place);
      if(i>=0)set('nineAction',tasks[i]);
      set('tip',i>=0?'按 E 或轻点「'+tasks[i]+'」。走开即可收起。':'三间屋子的西案各有一道工序，先做哪一道都可以。');
    }
    return true;
  }
  return {height,frame,camera,inside,action,stop,save:book.save,restore:book.restore};
}
