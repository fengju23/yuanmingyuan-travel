// One on-foot scale for outfits, the walking camera and clearance probes.
// Keep horses, boats and the detached flying camera at their original size.
const gardenStride=Object.freeze({scale:.8,walk:2.16,inside:1.34,run:5.45,radius:.192,probe:.104});
function gardenEye(height){return height*gardenStride.scale}

// Free exploration is the default. The route helper is available only by opt-in in the journal.
const routePreference=document.getElementById('gardenGuides');
function gardenGuides(){return routePreference.checked}
try{routePreference.checked=localStorage.getItem('YuanMing.guides.1')==='yes'}catch{}
routePreference.addEventListener('change',()=>{
  try{localStorage.setItem('YuanMing.guides.1',gardenGuides()?'yes':'no')}catch{}
});

// Never open a work surface as the visitor passes it. A dismissed surface stays closed
// until the visitor walks away. No pointer lock, teleport or simulation pause is needed.
function createNearbyDesk(sheet,visible){
  let zone=-1,shown=-1,since=0,dismissed=false;
  const keys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
  function close(){
    if(shown!==-1)sheet.close();
    shown=-1;
  }
  function hide(){close();zone=-1;dismissed=false;since=0}
  function open(i){
    if(i<0||shown===i||!visible())return;
    close();document.exitPointerLock?.();dc=false;
    zone=shown=i;dismissed=false;
    document.body.classList.add('nearArtwork');
    sheet.open(i,()=>{
      document.body.classList.remove('nearArtwork');
      shown=-1;dismissed=true;
    },true);
  }
  function update(i){
    if(!visible()||gardenGuides()||Ji||Xn||Vo!=='play'){hide();return}
    if(zone!==i){hide();zone=i;since=Kt}
    if(i<0)return;
    const walking=keys.some(k=>Wo.has(k))||Math.hypot(palace.stick.x,palace.stick.z)>.12||
      Math.hypot(on.x,on.z)>.23||!Zn;
    if(walking){
      since=Kt;
      if(shown!==-1){close();dismissed=false}
    }else if(!dismissed&&shown<0&&Kt-since>.46)open(i);
  }
  return {hide,open,update};
}

// Blend from the standard trailing camera to eye level at an open threshold.
// A wall or a column can shorten the available distance at any time.
function courtyardCamera(weight,eye=1.59,pitch=wn){
  if(weight<=0)return false;
  const t=Math.min(1,weight),u=t*t*(3-2*t);
  const y=we.y+gardenEye(Rs?eye:1.19+(eye-1.19)*u);
  const a=-Math.sin(xt)*Math.cos(pitch),b=Math.cos(xt)*Math.cos(pitch),p=Math.sin(pitch);
  let gap=Rs?.02:Ho*(1-u)+.02*u;
  for(let d=.25;d<gap;d+=.19)if(mt.ground(we.x+d*a,we.z+d*b)>y+d*p-.2){gap=Math.max(.13,d-.17);break}
  Kn.position.set(we.x+gap*a,Math.max(-.32,y+gap*p),we.z+gap*b);
  Kn.lookAt(we.x-a*.2,y-p*.2,we.z-b*.2);
  pt.root.visible=!Rs&&gap>1.55;
  return true;
}
