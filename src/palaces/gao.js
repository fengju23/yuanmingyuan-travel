// Plate 15. The long facade faces the Western Hills. Local +x is south.
// The stair edges, deck openings and collision checks use these same dimensions.
const gaoSite={X:-971.36,Z:39.48,stair:-11.7,base:.8,high:4.8,run:7.68,start:3.6,steps:24,
  trees:[[-18.78,7.04],[18.87,7.73],[-30.48,7.87],[30.68,8.43],[-27.67,15.41],[29.74,18.33],[-23.8,21.63],
    [-18.4,-8.3],[17.87,-9.33],[-7.9,-9.273],[6.4,-8.373]]};
function gaoLocal(x,z){return [z-gaoSite.Z,gaoSite.X-x]}
// The western river and the old north bridge remain in place. Lower the
// grassed berm on the field, leaving the existing garden path untouched.
// Behind the tower a graded ridge rises between the back walk and branch canal.
function gaoBank(xx,zz,land){
  const [x,z]=gaoLocal(xx,zz),{abs,min,max,sin}=Math;
  const ramp=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
  if(abs(x)>39)return land;
  if(z>26&&z<50){
    const smooth=ramp((36-abs(x))/13)*ramp((z-26)/8)*ramp((50-z)/9);
    return land+smooth*(min(land,.088)-land);
  }
  if(z>=-11||z<=-27)return land;
  const rise=ramp(min((-z-11)/8,(z+27)/7))*ramp((39-abs(x))/12);
  return land+rise*(5.8+1.47*sin(.302*x)+1.26*sin(.129*x+.49)+.63*sin(.518*x+.707*z));
}
function gaoGround(grid){
  for(let z=0;z<=79;z++)for(let x=-1022;x<=-944;x++){
    const i=(z+1100)*2800+x+1400;
    grid[i]=Math.round(100*gaoBank(x,z,grid[i]*.01));
  }
}
function gaoShape(mesh,v){
  const b=mesh.boundingSphere;
  if(Math.abs(b.center.x-gaoSite.X)>b.radius+51||Math.abs(b.center.z-gaoSite.Z)>b.radius+40)return;
  let any=false;
  for(let j=0;j<v.length;j+=3){
    const y=gaoBank(v[j],v[j+2],v[j+1]);
    if(y!==v[j+1]){v[j+1]=y;any=true}
  }
  if(any){mesh.deleteAttribute('normal');mesh.computeVertexNormals();mesh.computeBoundingSphere()}
}
function gaoTrees(d,land){
  for(const kind in d)d[kind]=d[kind].filter(t=>{
    const [x,z]=gaoLocal(t[0],-t[1]);
    if(Math.abs(x)>40||z< -28||z>50)return true;
    if(Math.abs(x)<32&&z> -13.9&&z<29||Math.abs(x)<17&&z>=29&&z<45)return false;
    t[2]=land(t[0],-t[1])-.118;
    return true;
  });
}
function fitGao(units){
  // Keep indices stable for other courtyards using the same units.
  units[41].num=0;
  units[7].retired=new Set([57,58,59]);
  units[13].retired=new Set([68,69,70,71,72,73,74,75]);
}
function createGaoRoute(T){
  const {abs,hypot,min}=Math,{X,Z,base,high,run,start,steps}=gaoSite;
  const $=id=>document.getElementById(id),bar=$('nineWalk'),scroll=gaoScroll();
  const near=(x,z)=>abs(x)<35&&z> -15&&z<39;
  const active=()=>!_t&&!At&&!Nt&&!ft&&!ln&&Pt<0&&!garden.active&&!worldPoet.active&&near(...gaoLocal(we.x,we.z));
  const desk=createNearbyDesk(scroll,active);
  const main=(x,z)=>abs(x)<17.55&&abs(z)<6.4;
  const loft=()=>we.y>=high-.24&&main(...gaoLocal(we.x,we.z));
  const side=(x,z)=>abs(abs(x)-25.2)<5.4&&abs(z)<3.7;
  function inside(xx,zz){
    if(abs(xx-X)>7||abs(zz-Z)>31)return false;
    const [x,z]=gaoLocal(xx,zz);
    return main(x,z)||side(x,z);
  }
  const door=u=>min(u,abs(u-11.7))<1.4;
  function height(xx,zz){
    if(abs(xx-X)>38||abs(zz-Z)>34)return null;
    const [x,z]=gaoLocal(xx,zz),u=abs(x),v=abs(z),wing=abs(u-25.2);
    if(u<17.6&&v<6.45){
      const gap=abs(x-gaoSite.stair);
      if(u>17.28||abs(gap-1.53)<.137&&z>=start-run&&z<=start||abs(v-6.04)<.22&&abs(u%3.9-1.95)<.22)return 12;
      if(z>=start-run&&z<=start&&gap<1.54)
        return base+min(steps,1+Math.floor((start-z)*steps/run))*(high-base)/steps;
      if(loft()){
        if(v>6.09||gap<1.64&&z>start&&z<start+.26)return 12;
        // A continuous stop at the rear balustrade lets the visitor
        // turn along it without catching a post or the mounted scroll.
        if(z< -5.72)return 12;
        if(abs(z-3.79)<.19&&!door(u)&&abs(u-7.8)>1.43)return 12;
        if(abs(z+.28)<.86&&(abs(x-11.7)<1.95||abs(x+4.55)<1.95))return 12;
        return high;
      }
      if(gap<1.61&&z<start-run&&z>start-run-.24)return 12;
      if(abs(v-4.52)<.18&&!(door(u)&&(z>0||x> -8)))return 12;
      if(abs(u-7.8)<1.55&&v<.77)return 12;
      if(abs(u-15.6)<1.27&&z< -2.88&&z> -4.54)return 12;
      return base;
    }
    if(v>=6.45&&v<8.25&&min(u,abs(u-11.7))<1.83&&(z>0||x> -8))
      return base-.15*Math.floor((v-6.45)/.36);
    for(const [a,b] of gaoSite.trees)if(abs(x-a)<1.45&&abs(z-b)<1.41&&(hypot(x-a,z-b)<.22||hypot(x-a-Math.sign(a)*.76,z-b)<.52))return 5;
    if(wing<5.52&&v<4.9){
      if(wing>5.19||abs(v-3.7)<.177&&wing>1.34||abs(v-4.54)<.2&&abs(wing-1.8)<.21)return 7;
      if(abs(wing-3.6)<1.09&&v<.55)return 7;
      return .56;
    }
    if(wing<1.62&&v>=4.9&&v<6.12)return .56-.16*Math.floor((v-4.9)/.407);
    if(u>=17.6&&u<=19.7&&v<.24||u>=30.64&&u<34&&v<.25)return 5;
    if(u<1.87&&z>=8.25&&z<14.5||u<26.55&&abs(z-10.4)<1.13||
      (abs(u-11.7)<1.46||wing<1.22)&&z>=6.1&&z<10.4)return .082;
    if(u<31.5&&z> -10.7&&z<25.44)return -5;
    return null;
  }
  const at=(x,z)=>loft()&&abs(x+5.85)<1.98&&z< -3.28?0:-1;
  function camera(){
    if(!active())return false;
    const [x,z]=gaoLocal(we.x,we.z);
    return courtyardCamera(min((35-abs(x))/4,(39-z)/9,(z+15)/4),1.59);
  }
  let root,update,focused=false;
  function stop(){desk.hide();focused=false}
  function action(){
    if(!active()||Ji||Xn||Vo!=='play')return false;
    if(scroll.visible()){scroll.close();return true}
    if(at(...gaoLocal(we.x,we.z))<0)return false;
    desk.open(0);return true;
  }
  function frame(){
    const d=hypot(we.x-X,we.z-Z);
    if(!root&&d<294){
      root=new T.Group();root.position.set(X,0,Z);root.rotation.y=-Math.PI/2;root.name='山高水长 · 重楼';
      an.add(root);update=buildGao(T,root,scroll.material(T));
    }
    if(root){root.visible=d<305;if(root.visible)update(d,gn)}
    if(!active()){
      if(focused){stop();bar.hidden=true;mi()}
      return false;
    }
    const [x,z]=gaoLocal(we.x,we.z),u=abs(x),i=at(x,z);
    const label=i===0?'平川叠翠':side(x,z)?(x>0?'南侧厢房':'北侧厢房'):
      main(x,z)?abs(x-gaoSite.stair)<1.51&&z>=start-run-.28&&z<=start?'登楼木梯':loft()?(z>3.84?'凭栏远眺':'山高水长 · 上层'):
      z>4.47?'重楼前廊':'山高水长 · 下层':z>12?'山前平川':z< -5?'楼后松径':'山高水长';
    focused=true;
    if($('region').textContent!==label)$('region').textContent=label;
    if(!gardenGuides())desk.update(i);else if(i<0)desk.hide();
    $('prompt').hidden=$('goal').hidden=true;Nn.visible=false;
    bar.hidden=!gardenGuides()||i<0||scroll.visible()||Ji||!!Xn||Vo!=='play';
    if(!bar.hidden){$('nineAction').textContent='合景';$('mission').textContent=label;$('tip').textContent='按 E 拼合山水，走开自动收起。'}
    return true;
  }
  return {frame,height,inside,camera,stop,action};
}
