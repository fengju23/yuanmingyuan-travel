// Plate 13. Work in one arm (east, then north), rotate the same plan four times.
const wanSite={X:-958.8,Z:-205.86,bay:4.245};
const wanTitles=['桃汀归燕','荷风翠羽','枫浦白鹭','寒梅双雀'];
const wanArms=['东','北','西','南'];
const wanBays=(()=>{
  const u=wanSite.bay,bays=[];
  const add=(x,z,side,style)=>bays.push({x:x*u,z:z*u,side,style});
  for(let i=1;i<=4;i++)add(i,.5,false,['wide','round','door','wide'][i-1]);
  for(let i=0;i<=4;i++)add(4.5,-i,true,['door','entry','round','door','wide'][i]);
  add(4,-4.5,false,'screen');
  for(let i=4;i>0;i--)add(3.5,-i,true,['wide','door','wide','round'][i-1]);
  for(let i=3;i>0;i--)add(i,-.5,false,['wide','door','wide'][i-1]);
  return bays;
})();

// Existing park.bin unit 31 has four banks of 17 closed bays. Keep every
// original pier, roof, outer railing, stair and bridge at all detail levels.
function fitWan(T,units){
  const site=units[31],source=site.lods[2].geometry.index;
  const bases=[4784,40789,47453,54117],size=392*wanBays.length;
  const target=new source.array.constructor(source.count),counts=[];
  let n=0,tier=0;
  for(let i=0;i<source.count;i+=3){
    const j=source.array[i];
    if(!bases.some(k=>j>=k&&j<k+size)){
      target[n++]=j;target[n++]=source.array[i+1];target[n++]=source.array[i+2];
    }
    if(i+3===site.counts[tier]){counts.push(n);tier++}
  }
  const open=new T.BufferAttribute(target.subarray(0,n),1);
  let near=false,model;
  return camera=>{
    const p=camera.position,d=Math.hypot(p.x-wanSite.X,p.z-wanSite.Z);
    const show=d<(near?167:156);
    if(show!==near){
      near=show;
      if(!model)model=buildWanHall(T);
      model.root.visible=near;
      site.lods.forEach((mesh,i)=>{
        mesh.geometry.setIndex(near?open:source);
        mesh.geometry.setDrawRange(0,near?counts[i]:site.counts[i]);
      });
    }
    if(near)model.update(d,gn,garden.season.value);
  };
}

function createWanRoute(){
  const {X,Z}=wanSite,{abs,max,min,hypot}=Math,$=id=>document.getElementById(id);
  const bar=$('nineWalk'),album=wanAlbum();
  const near=(x,z)=>abs(x)<21.38&&abs(z)<21.38||x>20&&x<40&&abs(z+3)<3.07||x>34&&x<48&&z>=-6&&z<28;
  const active=()=>!_t&&!Nt&&!At&&!ln&&!ft&&Pt<0&&!worldPoet.active&&!garden.active&&near(we.x-X,we.z-Z);
  const desk=createNearbyDesk(album,active);
  let focused=false;
  function wing(x,z){
    if(abs(x)<2.124&&abs(z)<2.124)return 4;
    for(let i=0;i<4;i++){
      if(x>=2.12&&x<19.104&&abs(z)<2.124||abs(x-16.98)<2.124&&z<0&&z> -19.104)return i;
      [x,z]=[-z,x];
    }
    return -1;
  }
  function inside(x,z){
    return abs(x-X)<19.11&&abs(z-Z)<19.11&&wing(x-X,z-Z)>=0;
  }
  function height(xx,zz){
    let x=xx-X,z=zz-Z;
    if(x>32.15&&x<48&&z> -8&&z<28){
      if(hypot(x-39.52,z-4.45)<.75||hypot(x-37.68,z-17.93)<.65||hypot(x-34.77,z-22.92)<.39)return 4;
      for(const row of [wanGrove,wanApricots])for(const [a,b] of row)
        if(hypot(x-a,z-b)<(row===wanGrove?.376:.169))return 4;
      for(const p of wanLane){
        const a=x-p.x,b=z-p.z,t=max(0,min(p.d,a*p.dx+b*p.dz));
        if((a-t*p.dx)**2+(b-t*p.dz)**2<1.24**2)return p.h;
      }
      return null;
    }
    if(abs(x)>32.16||abs(z)>21.2)return null;
    // Fill the gaps between sampled planks without altering the adjacent water.
    if(x>20&&x<=32.15&&abs(z+3)<1.24){
      if(abs(z+3)>.889&&x>20.83)return 4;
      return .36*(1-Math.pow(max(0,(x-21.15)/11),3));
    }
    if(abs(x)>21.18)return null;
    if(max(abs(x),abs(z))<1.87)return .395;
    let deck=false,clear=false;
    for(let i=0;i<4;i++){
      if(x>=0&&z<4.17&&z> -21.16&&(z> -4.17||x>12.81))deck=true;
      if(x>=0&&x<=20.19&&z>=-20.19&&z<=3.22&&(z>=-3.22||x>=13.76)){
        for(const b of wanBays){
          const a=b.side?z-b.z:x-b.x,r=b.side?x-b.x:z-b.z;
          if(abs(r)>.161||abs(a)>2.219)continue;
          if(b.style==='door'&&abs(a)<1.32||b.style==='entry'&&abs(a)<1.74)continue;
          return 4;
        }
        if(abs(x-16.98)<.95&&z< -18.28)return 4;
        if(abs(x-8.49)<1.18&&abs(z-1.53)<.42)return 4;
        if(abs(x-6.367)<.16&&abs(z)>1.37&&abs(z)<2.15)return 4;
        if(abs(x-18.54)<.4&&abs(z+8.49)<1.26)return 4;
        clear=true;
      }
      const t=x;x=-z;z=t;
    }
    if(clear)return wing(xx-X,zz-Z)<0?.36:.395;
    return deck?4:null;
  }
  function atScreen(x,z){
    for(let i=0;i<4;i++){
      if(abs(x-16.98)<1.77&&z< -15.71&&z> -18.87)return i;
      [x,z]=[-z,x];
    }
    return -1;
  }
  function stop(){desk.hide();focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(album.visible()){album.close();return true}
    const at=atScreen(we.x-X,we.z-Z);
    if(at<0)return false;
    desk.open(at);return true;
  }
  function camera(){
    if(!active())return false;
    return courtyardCamera(min(1,(33.5-we.x+X)/8),1.59);
  }
  function frame(){
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    focused=true;
    const x=we.x-X,z=we.z-Z,at=atScreen(x,z),arm=wing(x,z);
    const label=at>=0?wanTitles[at]:x>32.15?'东岸桃径':x>21.15?'万方安和 · 东桥':
      x>17.54&&abs(z+3)<1.5?'水殿东门':arm===4?'万方安和 · 中殿':
      arm>=0?'万方安和 · '+wanArms[arm]+'翼':'临水回廊';
    if($('region').textContent!==label)$('region').textContent=label;
    // Guided visits open with E. Automatic desks normally dismiss on guide
    // mode, so keep a manually opened screen until the visitor steps away.
    if(!gardenGuides())desk.update(at);
    else if(at<0)desk.hide();
    bar.hidden=!gardenGuides()||at<0||album.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent='赏画';$('mission').textContent=label;$('tip').textContent='按 E 赏画，走开自动收起。'}
    // Keep the original east bridge seal available in the normal map mode.
    if(!gardenGuides()||x<18.14){$('goal').hidden=true;Nn.visible=false}
    if(x<18.14||abs(z+3)>4)$('prompt').hidden=true;
    return true;
  }
  return {height,inside,frame,camera,stop,action};
}
