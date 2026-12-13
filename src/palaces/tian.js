// The three original buildings share a courtyard, not a separate game scene.
// x and z are measured from the five-bay hall. Each wing turns twelve degrees.
function createTianRoute(T){
  const $=id=>document.getElementById(id),{abs,sin,cos,hypot}=Math;
  const X=-524.52,Z=-94.74,bar=$('nineWalk'),album=createTianScroll();
  const homes=[[0,0,0,.99],[-20.7,2.7,Math.PI/15,.801],[20.7,2.7,-Math.PI/15,.801]]
    .map(([x,z,a,k],i)=>({x,z,a,k,c:cos(a),s:sin(a),floor:.044996+k*(i?.456:.696)}));
  const bamboo=[[-1.19,-4.75],[.48,-5.86],[1.83,-4.36]];
  const west=createTianBirds(T);
  const near=(x,z)=>x>X-35&&x<X+28.6&&z>Z-21.3&&z<Z+33;
  const active=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&!worldPoet.active&&!garden.active&&near(we.x,we.z);
  const set=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
  const names=['天然图画殿','听松轩','映竹斋'],motifs=['月门','松窗','竹影'];
  let root,pond,pine,bank,tower,focus=false,last=-1,since=0;
  const rooms=[],leaves=[];
  function at(x,z){
    x-=X;z-=Z;
    if(abs(x)<8.45&&abs(z)<3.09)return 0;
    for(let i=1;i<3;i++){
      const h=homes[i],u=x-h.x,v=z-h.z;
      if(abs(u*h.c-v*h.s)<3.96&&abs(v*h.c+u*h.s)<2.07)return i;
    }
    return -1;
  }
  function height(x,z){
    if(!near(x,z))return null;
    x-=X;z-=Z;
    if(x< -19||z>18){
      const walk=tianWestHeight(x,z);
      if(walk!==null)return walk;
    }
    if(pond&&z< -6&&abs(x)<12.3){
      const y=pond.height(x,z);
      if(y!==null)return y;
    }
    const dz=abs(z-13.5);
    if(dz<2.59&&x> -15.35&&x<13.53){
      if(abs(x-.3)<1.01){
        if(dz<1.91)return .38;
        return dz<2.24?.27:.16;
      }
      if(abs(dz-1.332)<.122)return 4;
    }
    if(abs(x)<10.53&&abs(z)<6.13){
      const d=abs(z)/.99,w=abs(x)/.99,base=homes[0].floor;
      if(w<1.125&&d<4.33)return base;
      if(d<2.531&&w<8.09){
        if(abs(w-4.75)<1.62&&d<.72)return 4;
        return base;
      }
      if(d<3.13&&w<8.63)return 4;
      if(d<4.71&&w<10.29){
        if(abs(d-4.17)<.22&&[1.92,5.53,8.35,10.07].some(p=>abs(w-p)<.21))return 4;
        if(abs(w-10.07)<.22&&(d<.22||abs(d-2.87)<.22))return 4;
        return base;
      }
      if(w<2&&d<6.1)return .045+.99*(d<5.04?.68:d<5.38?.51:d<5.72?.34:.17);
    }
    if(abs(x)>13.2){
      const i=x<0?1:2,h=homes[i],dx=x-h.x,d=z-h.z;
      const a=dx*h.c-d*h.s,b=dx*h.s+d*h.c;
      if(abs(b+8)<.2&&abs(a)<4.62)return 4;
      if(i===1&&a> -1.91&&a<.94&&abs(b+6.27)<.9)return 4;
      if(i===2&&b< -3.5&&bamboo.some(([u,v])=>(a-u)**2+(b-v)**2<.16))return 4;
      const u=abs(a/h.k),v=b/h.k,w=abs(v);
      if(w<2.11&&u<4.78){
        if(abs(u-3.34)<1.18&&abs(v+.38)<.52)return 4;
        return h.floor;
      }
      if(w<2.51&&u<5.18)return u<1.33&&v>0?h.floor:4;
      if(w<3.76&&u<6.55){
        if(abs(u-1.92)<.23&&abs(w-3.215)<.23)return 4;
        return h.floor;
      }
      if(v>=3.76&&v<4.8&&u<1.9)return .045+h.k*(v<4.096?.441:v<4.436?.294:.147);
    }
    if(abs(x)<1.18&&(z>5.98&&z<10.95||z>16.06&&z<18.09))return .075;
    // The pre-existing rocks at (+/-15.3, 9.9) keep their original collision surface.
    if(abs(x)<11.1&&abs(z-8.61)<.95||abs(x)>=11.1&&abs(x)<20.18&&
      abs(z-Math.max(7.36,8.61-(abs(x)-10.78)*.264))<.93)return .071;
    return null;
  }
  function setup(){
    album.restore();
    root=new T.Group();root.position.set(X,0,Z);root.name='天然图画 · 借景三折';an.add(root);
    function group(h,u,v,y){
      const g=new T.Group();
      g.position.set(h.x+u*h.c+v*h.s,y,h.z-u*h.s+v*h.c);
      g.rotation.y=h.a;root.add(g);return g;
    }
    for(const [i,h] of homes.entries()){
      const g=group(h,0,0,h.floor);g.name=names[i];g.scale.setScalar(h.k);
      rooms.push([g,furnishTianHalls(T,g,i)]);
    }
    buildTianCourt(T,root);
    tower=buildTianWest(T,root,west.image);
    bank=buildTianFront(T,root);
    pond=buildTianGarden(T,group(homes[0],0,0,0));
    const rocks=group(homes[1],.06,-6.27,0);
    rocks.scale.set(.88,.81,.93);
    pine=buildTianPine(T,rocks);
    for(const [i,[x,z]] of bamboo.entries()){
      const grove=group(homes[2],x,z,0);
      leaves.push(bambooGrove(T,grove,19+i));
    }
  }
  function camera(){
    if(!active())return false;
    const x=we.x-X,z=we.z-Z;
    const main=Math.min((14-abs(x))/4,(10-abs(z))/4.2);
    const wing=Math.min((10-abs(abs(x)-20.7))/4,(8-abs(z-2.7))/3.35);
    const passage=Math.min((18-abs(x+1))/3.5,(6.2-abs(z-13.5))/3.7);
    const view=Math.min((6.7-abs(x))/4,(20.9+z)/4.1,(1-z)/5);
    const gallery=Math.min((6.55-abs(x-tianWest.x))/3.7,(z+15)/3.9,(24-z)/3);
    const footbridge=Math.min((6-abs(x))/4,(33-z)/3.1,(z-18)/3);
    return courtyardCamera(Math.max(main,wing,passage,view,gallery,footbridge),1.59-.251*Math.max(0,Math.min(1,wing)));
  }
  function stop(){west.stop();album.close();last=-1}
  function position(){
    const i=at(we.x,we.z);
    if(i<0)return -1;
    const h=homes[i],u=we.x-X-h.x,v=we.z-Z-h.z;
    if(abs(u*h.c-v*h.s)>(i?2.08:2.98))return -1;
    return i;
  }
  function action(){
    if(!active())return false;
    if(album.visible()){album.close();return true}
    if(west.action(we.x-X,we.z-Z))return true;
    const i=position();
    if(i<0||Xn||Ji||Vo!=='play')return false;
    album.capture(i);return true;
  }
  function frame(){
    const distance=hypot(we.x-X,we.z-Z);
    if(distance<108&&!root)setup();
    if(root){
      root.visible=distance<111&&!worldPoet.active;
      if(root.visible){
        const season=garden.season.value,night=Li(.52-sin((gn-6)*Math.PI/12)*3.5,0,1);
        tower(Kt,season,night);bank(Kt,season,night);
        pond.update(Kt,season,night);pine(Kt,season,night);
        for(const item of leaves)item.update(Kt,season);
        for(const [g,update] of rooms){
          g.visible=distance<62;if(g.visible)update(Kt,night);
        }
      }
    }
    if(!active()){
      if(focus){focus=false;stop();mi();bar.hidden=true}
      return false;
    }
    focus=true;
    const x=we.x-X,z=we.z-Z;
    const nearby=west.update(x,z);
    if(nearby){
      last=-1;album.close();set('region',nearby);$('prompt').hidden=true;$('goal').hidden=true;Nn.visible=false;
      bar.hidden=!gardenGuides()||!west.ready()||Ji||!!Xn||Vo!=='play';
      if(!bar.hidden){set('nineAction','赏画');set('mission',nearby);set('tip','按 E 看花鸟画。走开即收起。')}
      return true;
    }
    const i=position(),quiet=!Ji&&!Xn&&Vo==='play'&&Zn&&hypot(on.x,on.z)<.29;
    if(i!==last||!quiet){last=i;since=Kt;album.close()}
    const ready=i>=0&&quiet&&Kt-since>.24;
    const h=at(we.x,we.z),place=h>=0?names[h]:we.z<Z-5.91&&abs(x)<12.2?'月门小池':'天然图画';
    set('region',place);$('prompt').hidden=true;$('goal').hidden=true;Nn.visible=false;
    bar.hidden=!ready||album.visible();
    if(ready)set('nineAction','收景 · '+motifs[i]+'　'+album.count()+'/3');
    if(gardenGuides()){
      set('mission',place);set('task','借景成卷　·　'+album.count()+' / 3');
      set('tip',i<0?'走进正殿或两侧小筑，在屋子中央稍停。':'转身选取景色，按 E 或点「收景」。走动即可收起画卷。');
    }
    return true;
  }
  return {height,camera,frame,action,stop,inside:(x,z)=>near(x,z)&&(at(x,z)>=0||Math.abs(x-X-tianWest.x)<1.88&&Math.abs(z-Z)<10.8)};
}
