function makeStudio15(T){
  const $=id=>document.getElementById(id),stage=$('stage15'),canvas=$('model15'),btn=$('switch15'),book=$('portraits14'),size=$('range15');
  const {sin,cos,min,max,PI}=Math;
  let renderer,scene,cam,rig,kite,ticket,active=false,index=0,level=1,theta=-.22,tilt=.02,grab=null,salute=0,prev=0,t=0,pixels=0;
  const cast=[],pads=[],clamp=(x,a,b)=>max(a,min(b,x));
  function build(){
    renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setClearColor(0,0);
    scene=new T.Scene();cam=new T.PerspectiveCamera(29,1,.035,15);
    rig=new T.Group();scene.add(rig);
    scene.add(new T.HemisphereLight(0xfff4df,0xb1bfc7,1.61));
    for(const [c,w,x,y,z] of [[0xffefda,2.13,-3,5,5],[0xffe3c4,2.88,2.2,3.15,-3],[0xe0eeff,.53,3.65,.5,2]]){
      const l=new T.DirectionalLight(c,w);l.position.set(x,y,z);scene.add(l)
    }
    const shadow=document.createElement('canvas');shadow.width=shadow.height=96;
    const g=shadow.getContext('2d'),s=g.createRadialGradient(48,48,0,48,48,48);
    s.addColorStop(0,'rgba(59,42,27,.51)');s.addColorStop(.4,'rgba(69,49,27,.24)');s.addColorStop(1,'rgba(70,63,41,0)');g.fillStyle=s;g.fillRect(0,0,96,96);
    const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false,side:T.DoubleSide});
    for(let i=0;i<3;i++){
      const o=new T.Mesh(new T.PlaneGeometry(.98,.69),mat);o.rotation.x=-PI/2;pads[i]=o;rig.add(o)
    }
  }
  function ensure(i){
    if(cast[i])return cast[i];
    const a=i?makeActor11(T,i):makePerson7(T,0);cast[i]=a;rig.add(a.root);
    if(!i){
      kite=makeKite7(T,0);kite.root.scale.setScalar(.382);
      a.offer.add(kite.root);kite.root.rotation.x=-.135
    }
    return a
  }
  function fit(k){
    level=clamp(k,0,2);tilt=[.134,.046,.012][level];theta=index===3?0:[-.28,-.27,.15][index];
    [...size.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(level===i)))
  }
  function choose(k){
    index=k;salute=0;grab=null;
    for(let i=0;i<3;i++){
      if(i!==k&&k!==3){if(cast[i])cast[i].root.visible=false;pads[i].visible=false;continue}
      const a=ensure(i),all=k===3;
      a.root.visible=pads[i].visible=true;
      a.root.position.set(all?[.74,-.74,0][i]:0,0,all&&i===2?-.22:0);
      a.root.rotation.y=all?[-.34,.26,0][i]:0;
      pads[i].position.copy(a.root.position)
    }
    fit(k===3?0:level)
  }
  function frame(ms){
    if(!active||!book.open)return;
    ticket=requestAnimationFrame(frame);if(ms-prev<30)return;
    const dt=clamp((ms-prev)*.001,0,.056);prev=ms;t+=dt;
    const dim=clamp(Math.ceil(canvas.clientWidth*min(devicePixelRatio*1.28,2.2)),250,1120);
    if(dim!==pixels){pixels=dim;renderer.setSize(dim,dim,false)}
    const all=index===3;
    for(let i=0;i<3;i++){
      const a=cast[i];if(!a?.root.visible)continue;
      const watch=t<salute;
      a.update(t+.65*i,0,watch?.76:0,watch?.99:.54,watch?1:i===0?3:0);
      if(!i){kite.root.visible=!watch;kite.update(t,.24)}
    }
    const d=(all?[5.14,4.15,3.48]:[4.44,2.45,index===2?1.39:1.14])[level];
    const center=(all?[.9,1.13,1.4]:[.828,1.24,1.546])[level];
    const offset=level===2&&!all?.028:0;
    cam.position.set(d*cos(tilt)*sin(theta),center+d*sin(tilt),offset+d*cos(tilt)*cos(theta));
    cam.lookAt(0,center,offset);
    renderer.render(scene,cam)
  }
  function set(v,k=index){
    cancelAnimationFrame(ticket);active=v;
    if(v){
      try{if(!renderer)build();choose(k)}
      catch(e){active=false;btn.textContent='三维暂不可用';btn.disabled=true;return}
    }
    stage.hidden=!active;$('plate14').hidden=active;btn.textContent=active?'看画笺':'看三维';
    btn.setAttribute('aria-pressed',String(active));if(active){prev=performance.now()-40;frame(performance.now())}
  }
  function install(get){
    btn.onclick=()=>set(!active,get());
    $('hello15').onclick=()=>salute=t+2.55;
    [...size.children].forEach((b,k)=>b.onclick=()=>fit(k));
    book.addEventListener('close',()=>{if(active)set(false)});
    canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);grab=[e.pointerId,e.clientX,e.clientY,theta,tilt]});
    canvas.addEventListener('pointermove',e=>{
      if(grab?.[0]!==e.pointerId)return;
      theta=grab[3]+(grab[1]-e.clientX)*5.85/canvas.clientWidth;
      tilt=clamp(grab[4]+(e.clientY-grab[2])*2.16/canvas.clientWidth,-.33,.61)
    });
    canvas.onlostpointercapture=()=>grab=null;
    let wheel=0;
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();if(performance.now()-wheel<205)return;
      wheel=performance.now();const a=theta,b=tilt;fit(level-Math.sign(e.deltaY));theta=a;tilt=b
    },{passive:false});
  }
  return {install,change:k=>{if(active)choose(k)}}
}
