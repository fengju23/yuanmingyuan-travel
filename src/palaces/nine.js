// Hooks into the same three-garden world as the original twelve seal destinations.
function createLakeWalk(T){
  const $=id=>document.getElementById(id);
  const banks=gardenBanks(T);
  const gao=createGaoRoute(T),wuling=createWulingRoute(T),wan=createWanRoute(),chang=createChangRoute(T),ru=createRuRoute(T),tan=createTanRoute(T),xing=createXingRoute(T),sky=createSkyRoute(T),atlas=createNineAtlas(),axis=createAxisRoute(T),peony=createPeonyRoute(T),tian=createTianRoute(T),bitong=createBitongRoute(T),ciyun=createCiyunRoute(T),forecourt=createForecourt(T),qianhu=createQianhu(T),qin=createQinzheng(T);
  const X=-851,Z=-197,Y=.52,bar=$('nineWalk');
  const stops=[
    [-671.16,106.86,0],[-517.25,53.35,-.42],[-524.52,-75.96,0],
    [-549.9,-171.74,0],[-639.44,-178.16,0],[skySite.X,skySite.Z+16.55,Math.PI],
    [...xingWorld(xingSite.gate,20.85),-xingSite.a],[...tanWorld(.297,47.6),-tanSite.a],[ruSite.X,ruSite.Z+62,0],[-853,-164,0],[...changWorld(0,38),-changSite.a]
  ];
  const names=['九洲清晏','镂月开云','天然图画','碧桐书院','慈云普护','上下天光','杏花春馆','坦坦荡荡','茹古涵今','听泉别院','长春仙馆'];
  // x,z along the walk, x,z at the centre of the view and the eye pitch.
  const walk=[
    [-2,33,-2,24,-.19],[-2,27,-1.5,16,-.12],[-2,22,-.72,15.2,-.086],
    [-.76,16.1,0,4.1,-.046],[-.42,13,0,4.1,-.096],[2.75,11.86,0,4.1,-.085],
    [5.85,9.86,0,4.1,-.06],[7.76,6.88,0,4.1,-.02],[11.68,6.28,0,4.1,-.01],
    [11.68,2.17,0,4.1,-.036],
    [8.0,1.01,-1,3.3,-.09],[5.93,-1.9,-1,-2.8,-.12],[3.08,-3.92,0,-16,-.14],
    [.25,-5,0,-17,-.19],[0,-10.4,0,-16,-.22],[0,-14.88,0,-18,-.01],
    [0,-17.35,2,-19,.22],[0,-17.35,4,-17.35,.05],[0,-17.35,2,-12,.03],
    [0,-17.35,0,4,.024]
  ];
  let model,root,spot=-1,step=-1,frac=0,sitting=false,previous='';
  const inCourt=(x,z)=>Math.abs(x-X)<15.65&&z-Z>=-26.21&&z-Z<33.6;
  const active=()=>!_t&&!Nt&&!At&&!ft&&!ln&&Pt<0&&inCourt(we.x,we.z)&&!worldPoet.active;
  function surface(x,z){
    if(z>27.2)return z<29.1&&Math.abs(x+2)<2.97?Y-.116*Math.floor((z-27.2)/.45):0;
    if(Math.abs(x)<5.83&&Math.abs(z+17.95)<3.86)return Y+.85;
    if(Math.abs(x)<2.42&&z<=-12.21&&z>=-14.14)return Y+.228+.15*Math.floor((-z-12.21)/.389);
    return Y+.084;
  }
  function height(x,z){
    const bank=banks.floor(x,z);if(bank!==null)return bank;
    const tower=gao.height(x,z);if(tower!==null)return tower;
    const gorge=wuling.height(x,z);if(gorge!==null)return gorge;
    const pavilion=wan.height(x,z);if(pavilion!==null)return pavilion;
    const courtHeight=chang.height(x,z);if(courtHeight!==null)return courtHeight;
    const library=ru.height(x,z);if(library!==null)return library;
    const fish=tan.height(x,z);if(fish!==null)return fish;
    const farm=xing.height(x,z);if(farm!==null)return farm;
    const deck=sky.height(x,z);if(deck!==null)return deck;
    const study=qin.height(x,z);if(study!==null)return study;
    const shore=qianhu.height(x,z);if(shore!==null)return shore;
    const wing=forecourt.height(x,z);if(wing!==null)return wing;
    const level=ciyun.height(x,z);if(level!==null)return level;
    const stepHeight=bitong.height(x,z);if(stepHeight!==null)return stepHeight;
    const tile=tian.height(x,z);if(tile!==null)return tile;
    const ground=peony.height(x,z);if(ground!==null)return ground;
    const floor=axis.height(x,z);if(floor!==null)return floor;
    x-=X;z-=Z;
    if(Math.abs(x)>15.9||z<-27.2||z>29.1)return null;
    if(z>27.2&&Math.abs(x+2)>2.96)return null;
    if(Math.hypot(x,z-4.1)<6.71)return Y+3.6;
    if(Math.abs(z-15.24)<.24&&Math.abs(x+.72)>1.5&&Math.abs(x+.72)<2.51)return Y+5;
    if(model)for(const [a,b,w,d] of model.obstacles)if(Math.abs(x-a)<w&&Math.abs(z-b)<d)return Y+4.8;
    return surface(x,z);
  }
  function setup(){
    if(root)return;
    root=new T.Group();root.name='杏花春馆北 · 听泉别院';root.position.set(X,Y,Z);
    model=buildListeningCourt(T,root);an.add(root);
  }
  function stop(){step=-1;sitting=false;previous=''}
  function hide(){qin.stop();qianhu.stop();forecourt.stop();document.body.classList.remove('freeGarden');axis.stop();peony.stop();tian.stop();bitong.stop();ciyun.stop();sky.stop();xing.stop();tan.stop();ru.stop();chang.stop();wan.stop();wuling.stop();gao.stop();if(spot<0)return;stop();bar.hidden=true;mi()}
  function go(i){
    stop();axis.stop();peony.stop();tian.stop();bitong.stop();ciyun.stop();sky.stop();xing.stop();tan.stop();ru.stop();chang.stop();wan.stop();wuling.stop();gao.stop();lake.cancel();document.exitPointerLock?.();
    if(i===9)setup();
    xc(1,false);df(...stops[i]);wn=i===5?-.2:i===4?-.165:i===9?-.19:i===0?-.145:-.08;
    spot=i;mi();$i();Xt.play('warp');
  }
  function install(unlock){
    $('huayueGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(flowerStudy.x,33,0);wn=-.066;mi();$i();Xt.play('warp');
    };
    $('qinGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(0,false);df(-504.78,296.42,0);wn=-.066;mi();$i();Xt.play('warp');
    };
    $('qianhuGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(-662.7,215.6,0);wn=.085;mi();$i();Xt.play('warp');
    };
    $('forecourtGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(0,false);df(-662.7,406.44,0);wn=-.089;mi();$i();Xt.play('warp');
    };
    $('ciyunGo').onclick=()=>{unlock();go(4)};
    $('gaoGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(2,false);df(gaoSite.X-29.5,gaoSite.Z+gaoSite.stair,Math.PI/2);wn=-.127;mi();$i();Xt.play('warp');
    };
    $('wulingGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(2,false);df(...wulingWorld(0,84),-wulingSite.a);wn=-.041;mi();$i();Xt.play('warp');
    };
    $('wanGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(2);wn=-.046;mi();$i();Xt.play('warp');
    };
    $('changGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(...changWorld(0,-16.8),-Math.PI/2-changSite.a);wn=.135;mi();$i();Xt.play('warp');
    };
    $('ruGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(ruSite.X,ruSite.Z-24.6,-Math.PI/2);wn=-.285;mi();$i();Xt.play('warp');
    };
    $('tanGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(...tanWorld(.297,14.7),-tanSite.a);wn=-.08;mi();$i();Xt.play('warp');
    };
    $('xingGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(...xingWorld(-8.42,5.22),-Math.PI/2-xingSite.a);wn=-.11;mi();$i();Xt.play('warp');
    };
    $('skyGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(skySite.X-6,skySite.Z+16.55,Math.PI);wn=-.14;mi();$i();Xt.play('warp');
    };
    $('tongyuGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(tongCourt.X+tongCourt.gate.x,tongCourt.Z+56.4,0);wn=-.095;mi();$i();Xt.play('warp');
    };
    $('bitongGo').onclick=()=>{unlock();go(3)};
    $('xilouGo').onclick=()=>{
      unlock();hide();spot=-1;lake.cancel();document.exitPointerLock?.();
      xc(1,false);df(-524.52+tianWest.x,-94.74+21,0);wn=-.19;mi();$i();Xt.play('warp');
    };
    $('tianGo').onclick=()=>{unlock();go(2)};
    $('peonyGo').onclick=()=>{unlock();go(1)};
    $('axisGo').onclick=()=>{unlock();go(0)};
    $('springGo').onclick=()=>{unlock();go(9)};
    $('nineMapButton').onclick=()=>atlas.open(0,go,()=>{});
    $('nineReturn').onclick=()=>{
      axis.stop();peony.stop();tian.stop();bitong.stop();ciyun.stop();sky.stop();xing.stop();tan.stop();ru.stop();chang.stop();wan.stop();wuling.stop();gao.stop();Wo.clear();dc=false;document.exitPointerLock?.();cancelAnimationFrame(rf);Xn='nine';
      atlas.open(spot<0?9:spot,go,()=>{$i()});
    };
    $('nineAction').onclick=action;
  }
  function action(){
    if(axis.action()||peony.action()||tian.action()||bitong.action()||ciyun.action()||sky.action()||xing.action()||tan.action()||ru.action()||gao.action()||wuling.action()||wan.action()||chang.action()||forecourt.action()||qianhu.action()||qin.action())return;
    if(!gardenGuides()&&!active())return;
    if(spot>=0&&spot<9){go(spot===8?9:spot+1);return}
    if(!active())return;
    if(step>=0||sitting){stop();return}
    Wo.clear();on.set(0,0,0);dc=false;document.exitPointerLock?.();
    if(we.z<Z-14&&Math.abs(we.x-X)<5.5){
      sitting=true;if(gardenGuides()){xt=Math.PI;wn=.024}return;
    }
    if(gardenGuides()){df(...stops[9]);step=0;frac=0;}
  }
  function motion(dt){
    if(qianhu.motion(dt)||ciyun.motion(dt)||axis.motion(dt)||peony.motion(dt))return true;
    if(step<0&&!sitting)return false;
    if(!active()||Wo.has('KeyW')||Wo.has('KeyS')||Wo.has('KeyA')||Wo.has('KeyD')||
       Wo.has('ArrowUp')||Wo.has('ArrowDown')||Wo.has('ArrowLeft')||Wo.has('ArrowRight')||
       Math.abs(palace.stick.x)+Math.abs(palace.stick.z)>.1){stop();return false}
    if(sitting)return true;
    const a=walk[step],b=walk[step+1];
    frac+=dt/Math.max(.95,Math.hypot(a[0]-b[0],a[1]-b[1])/gardenStride.walk);
    const u=Math.min(1,frac),v=u*u*(3-2*u);
    const x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u;
    we.set(X+x,surface(x,z),Z+z);
    const angle=p=>Math.atan2(p[2]-p[0],p[1]-p[3]),diff=angle(b)-angle(a);
    xt=angle(a)+Math.atan2(Math.sin(diff),Math.cos(diff))*v;
    wn=a[4]+(b[4]-a[4])*v;
    if(frac>=1){step++;frac=0;if(step===walk.length-1){step=-1;sitting=true}}
    return true;
  }
  function camera(){
    if(axis.camera()||peony.camera()||tian.camera()||bitong.camera()||ciyun.camera()||sky.camera()||xing.camera()||tan.camera()||ru.camera()||gao.camera()||wuling.camera()||wan.camera()||chang.camera()||forecourt.camera()||qianhu.camera()||qin.camera())return true;
    if(!active())return false;
    if(!gardenGuides())return courtyardCamera(Math.min((33.6-we.z+Z)/5,(15.65-Math.abs(we.x-X))/2.3),sitting?1.12:1.62);
    const eye=we.y+gardenEye(sitting?1.12:1.62);
    Kn.position.set(we.x,eye,we.z);
    Kn.lookAt(we.x+Math.sin(xt)*Math.cos(wn),eye-Math.sin(wn),we.z-Math.cos(xt)*Math.cos(wn));
    pt.root.visible=false;return true;
  }
  function frame(){
    banks.frame();
    const dist=Math.hypot(we.x-X,we.z-Z);
    if(dist<180)setup();
    if(root){
      root.visible=dist<185&&!worldPoet.active;
      if(root.visible)model.update(Kt,garden.season.value);
    }
    // Keep unrelated seal and travel prompts away from workshop doors and counters.
    const free=!gardenGuides()&&!Nt&&!At&&!_t&&!ft&&Pt<0;
    const byTea=Math.hypot(we.x-165,we.z+111)<18;
    const byKite=Math.hypot(we.x-62.57,we.z+86.16)<10.2;
    const onStreet=Math.abs(we.x+360.96)<41&&Math.abs(we.z+236.88)<14;
    const shop=free&&(byTea||byKite||onStreet);
    document.body.classList.toggle('freeShops',shop);
    if(shop){
      Nn.visible=false;
      if(!Ji)$('region').textContent=byTea?'听雪茶舍':byKite?'丹青鸢坊':'买卖街';
    }
    const atNorth=free&&!!northWalkName(we.x,we.z);
    if(atNorth)Nn.visible=false;
    const atGao=gao.frame(),atGorge=wuling.frame(),atWan=wan.frame(),atChang=chang.frame();
    const here=axis.frame()?0:peony.frame()?1:tian.frame()?2:bitong.frame()?3:ciyun.frame()?4:sky.frame()?5:xing.frame()?6:tan.frame()?7:ru.frame()?8:atChang?10:-1;
    const court=forecourt.frame()||qianhu.frame()||qin.frame();
    document.body.classList.toggle('freeGarden',!gardenGuides()&&(here>=0||court||active()||atWan||atGorge||atGao||atNorth));
    if(atGao||atGorge||atWan||court){spot=-1;previous='';return}
    if(here>=0){spot=here;previous='';return}
    if(active())spot=9;
    if(spot>=0&&(!active()&&(spot>=9||Math.hypot(we.x-stops[spot][0],we.z-stops[spot][1])>49)
       ||ft||Pt>=0||At||_t||Nt||garden.active||worldPoet.active)){hide();spot=-1}
    bar.hidden=spot<0||Ji||!!Xn||Vo!=='play';
    if(!gardenGuides()){
      const bench=active()&&we.z<Z-14&&Math.abs(we.x-X)<5.5;
      bar.hidden=bar.hidden||!bench;
      if(!bar.hidden)$('nineAction').textContent=sitting?'起身':'坐看流泉';
      if(active()){$('region').textContent='听泉别院';$('prompt').hidden=true;Nn.visible=false}
      return;
    }
    if(bar.hidden)return;
    $('region').textContent=spot===9?'听泉别院':names[spot];
    const inside=spot===9&&we.z<Z-14&&Math.abs(we.x-X)<5.5;
    const edge=we.z-Z;
    const part=sitting?'凭栏听泉':inside?'听泉轩':edge>16?'花径入院':edge>10?'月洞观澜':edge> -6?'绕池听泉':'竹影入帘';
    const title=spot===9?part:names[spot],action=spot!==9?(spot===8?'去别院':'下一景'):sitting?'起身':step>=0?'自由走动':inside?'坐看流泉':edge>20?'漫步赏景':'从门口漫步';
    if(previous!==title+action||$('mission').textContent!==title){
      previous=title+action;
      $('nineAction').textContent=action;
      $('task').textContent=spot===9?'听泉别院　·　杏花春馆北':'后湖九景　·　'+(spot+1)+' / 9';
      $('mission').textContent=title;
      $('tip').textContent=spot!==9?'点「九洲分图」可改选游览地点。':
        sitting?'拖动画面环顾，起身后可自由走动。':
        step>=0?'随时按方向键或推摇杆接手。':inside?'回身透过朱柱，望向莲池。':
        edge>10?'穿过月洞门，沿池畔绕行。':'沿曲廊向北，进听泉轩看水。';
    }
    $('goal').hidden=true;Nn.visible=false;
    if(spot===9)$('prompt').hidden=true;
  }
  return {install,frame,motion,camera,height,hide,inside:(x,z)=>inCourt(x,z)||axis.inside(x,z)||peony.inside(x,z)||tian.inside(x,z)||bitong.inside(x,z)||ciyun.inside(x,z)||sky.inside(x,z)||xing.inside(x,z)||tan.inside(x,z)||ru.inside(x,z)||gao.inside(x,z)||wuling.inside(x,z)||wan.inside(x,z)||chang.inside(x,z)||forecourt.inside(x,z)||qin.inside(x,z),
    save:axis.save,restore:axis.restore,qin,peony,bitong,ciyun,forecourt,interact:()=>axis.interact()||peony.interact()||tian.action()||bitong.action()||ciyun.action()||sky.action()||xing.action()||tan.action()||ru.action()||gao.action()||wuling.action()||wan.action()||chang.action()||forecourt.action()||qianhu.action()||qin.action()};
}
