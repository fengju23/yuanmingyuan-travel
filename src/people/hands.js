// Create two poses with the same topology, and blend their joint arcs in one batch.
function sculptPalm15(T,b,s,skin,man){
  const tau=Math.PI*2,scale=man?1.07:.986,neutral=new T.Color(skin),flush=new T.Color(man?0xb7755a:0xe5927a),nail=neutral.clone().lerp(new T.Color(0xffddc5),.46);
  let rest,closed;
  function build(grip){
    const pos=[],rgb=[],idx=[];
    const tone=neutral.clone();
    function skinLoop(rows,n=10,axis=false,shell=false){
      const at=pos.length/3;
      for(let j=0;j<rows.length;j++){
        const [x,y,z,w,d,red=0]=rows[j];
        const a=rows[Math.max(0,j-1)],k=rows[Math.min(j+1,rows.length-1)];
        const dy=k[1]-a[1],dz=k[2]-a[2],L=Math.hypot(dy,dz)||1;
        for(let l=0;l<n;l++){
          const q=tau*l/n,u=Math.sin(q),v=Math.cos(q);
          const zz=shell?d*v*(1-.16*u*u):d*v;
          const xx=x+w*u,yy=y+(axis?dz/L*zz:0);
          pos.push(s*scale*xx,scale*yy,scale*(z+(axis?-dy/L*zz:zz)));
          tone.copy(neutral).lerp(flush,red+(shell?.085*Math.max(0,v):0));
          if(axis&&j>=rows.length-4&&j<=rows.length-2&&v<-.62)tone.lerp(nail,j===rows.length-3?.89:.43);
          rgb.push(tone.r,tone.g,tone.b);
          if(!j)continue;
          const i=at+j*n+l,o=at+j*n+(l+1)%n;
          if(s>0)idx.push(i-n,i,o-n,i,o,o-n);else idx.push(i-n,o-n,i,i,o-n,o)
        }
      }
    }
    skinLoop([[0,.022,0,.03,.025],[0,.006,0,.031,.022],[.001,-.012,0,.032,.021],[.003,-.026,0,.037,.0225],[.002,-.045,.0004,.042,.023],[.001,-.061,.001,.042,.0205,.045],[0,-.075,.001,.0395,.017,.08],[0,-.084,.003,.032,.011,.08],[0,-.087,.003,.018,.002,.1]],20,false,true);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.0192,f=[.74,.928,1,.91][i],r=[.0084,.0093,.0099,.0095][i];
      const d=[-.004,-.002,0,.002][i],y=-.073+d;
      let rows=[],Y=y,Z=.002,X=x;
      const ring=(k,t)=>rows.push([X,Y,Z,k*r,k*r*1.08,t]);
      ring(1.06,.08);
      const arcs=grip?[.30,.77,1.09,1.28,1.76,2.10,2.47,2.67,2.88,3.16]:[.02,.07,.125,.19,.27,.35,.42,.465,.51,.56];
      const lengths=[.011,.014,.010,.005,.004,.012,.006,.004,.008,.006];
      const sizes=[1.07,1,.98,1.018,.95,.86,.89,.83,.78,.52];
      for(let j=0;j<arcs.length;j++){
        const arc=arcs[j]+(grip?-.13:.09)*(1.7-i),step=f*lengths[j];
        Y-=Math.cos(arc)*step;Z+=Math.sin(arc)*step;X+=step*(grip?.011:(i-1.4)*.085);
        ring(sizes[j],j===3||j===6?.16:j>=8?.14:.055)
      }
      X+=.0003;Y-=Math.cos(arcs[9])*.0022;Z+=Math.sin(arcs[9])*.0022;ring(.07,.16);
      skinLoop(rows,10,true)
    }
    const thumb=grip?
      [[.020,-.016,.008,.011,.01],[.027,-.028,.013,.017,.014],[.034,-.038,.019,.016,.014],[.037,-.044,.03,.013,.013],[.036,-.048,.042,.012,.012],[.030,-.053,.052,.012,.011],[.022,-.058,.061,.011,.009],[.014,-.062,.065,.008,.007],[.009,-.065,.067,.002,.002]]:
      [[.02,-.014,.005,.009,.008],[.029,-.027,.009,.013,.012],[.035,-.039,.014,.015,.014],[.04,-.046,.017,.013,.012],[.047,-.055,.021,.012,.011],[.052,-.064,.025,.011,.011],[.054,-.073,.029,.010,.01],[.055,-.080,.033,.008,.007],[.055,-.085,.034,.002,.002]];
    skinLoop(thumb,12,true);
    const mesh=new T.BufferGeometry();mesh.setIndex(idx);mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3));mesh.computeVertexNormals();
    const n=mesh.attributes.normal.array;
    if(!grip){
      b.p.push(...pos);b.n.push(...n);b.colors.push(...rgb);b.idx.push(...idx);for(let i=0;i<pos.length;i+=3)b.uv.push(.5,.025)
    }
    return {p:pos,n}
  }
  rest=build(false);closed=build(true);
  let prev=-1;
  return value=>{
    if(Math.abs(value-prev)<.003)return;prev=value;
    const geometry=b.g.children[0].geometry,{position,normal}=geometry.attributes;
    for(let j=0;j<rest.p.length;j++){
      position.array[j]=rest.p[j]+(closed.p[j]-rest.p[j])*value;
      normal.array[j]=rest.n[j]+(closed.n[j]-rest.n[j])*value
    }
    position.needsUpdate=normal.needsUpdate=true;
    if(!geometry.boundingSphere)geometry.boundingSphere=new T.Sphere(new T.Vector3(0,-.07,.01),.152)
  }
}
