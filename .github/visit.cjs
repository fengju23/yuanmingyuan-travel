const { chromium } = require("playwright-core");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const assert = require("node:assert/strict");

(async () => {
  assert.equal(process.platform, "win32");
  const browser = await chromium.launch({channel:"chrome", headless:true,
    args:["--disable-background-networking","--enable-unsafe-swiftshader","--disable-sync"]});
  const errors = [];
  const page = await browser.newPage({viewport:{width:1040,height:660}, offline:true, serviceWorkers:"block"});
  try {
    page.setDefaultTimeout(90000);
    page.on("pageerror", err=>{ errors.push(err.message); console.error("Error:",err.message.slice(0,300)) });
    page.on("console", msg=>{if(/Shader Error|VALIDATE_STATUS|shader failed/i.test(msg.text())) errors.push(msg.text().slice(0,500))});
    const click = id=>page.locator("#"+id).click();
    const visible = id=>page.locator("#"+id).waitFor({state:"visible"});
    const key = k=>page.keyboard.press(k);
    const start = async file=>{
      await page.goto(pathToFileURL(path.resolve("dist",file)).href);
      await visible("start");await click("start");await page.locator("#splash").waitFor({state:"hidden"});
    };
    const home = async ()=>{
      for(let i=0;i<3&&!await page.locator("#help").isVisible();i++){
        await key("Escape");await page.waitForTimeout(400);
      }
      await visible("help");await click("exit");await visible("splash");
    };
    await start("index.html");
    await key("w");await home();
    const src=fs.readFileSync("dist/index.html","utf8").replace("weather(k,Kt,Kn.position,rainLevel.value,n);","window.qaAir=weather;weather(k,Kt,Kn.position,rainLevel.value,n);");
    const mark="queueMicrotask(() => a_()";
    assert.equal(src.split(mark).length,2);
    fs.writeFileSync("dist/qa.html",src.replace(mark,`
      window.place=([x,z])=>df(x,z,0);
      window.stateGate=()=>[we.x,we.y,we.z,mt.ground(474,728),mt.ground(541,726),mt.ground(474,736)];
      window.checkCover=(side)=>{
        const sheet=an.getObjectByName("风物 · 雨雪与花信");
        const hit=(x,y,z)=>underSummitRoof(473.76+side*x,y,z);
        const probes=[];
        for(const [u,d,y] of [[1.77,.85,2],[1.72,.85,2.8],[0,0,3.5],[0,0,3.56],[.2,.96,2.97],[.2,.96,3.06],[0,.31,3.28],[0,1.06,2.7]]){
          probes.push(hit(18.25+u,y,643.02+d),hit(25.72+d,y,636.14+u));
        }
        const counts=[0,2,3].map(k=>{
          window.qaAir(k,12,{x:473.76+side*22,y:2.4,z:639.1},k===0?0:.8,0);
          let inside=0,outside=0;
          function sample(x,y,z){
            if(y<-1)return;
            const a=side*(x-473.76);
            if(y<2.95&&((Math.abs(a-18.25)<1.75&&Math.abs(z-643.02)<1.01)||(Math.abs(a-25.72)<1.01&&Math.abs(z-636.14)<1.75)))inside++;
            else outside++;
          }
          for(const o of sheet.children){
            if(!o.visible)continue;
            if(k===2&&o.isLineSegments){
              const a=o.geometry.attributes.position.array;
              for(let i=0;i<o.geometry.drawRange.count*3;i+=3)sample(a[i],a[i+1],a[i+2]);
            }else if(k!==2&&o.isInstancedMesh){
              const m=o.instanceMatrix.array;
              for(let i=12;i<o.count*16;i+=16)sample(m[i],m[i+1],m[i+2]);
            }
          }
          return [inside,outside];
        });
        return {probes,counts};
      };
      window.viewGate=(x,y,z,u,v,w)=>{
        Kn.position.set(x,y,z);Kn.lookAt(u,v,w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);stillWater.frame(rainLevel.value);di.render(an,Kn);
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await start("qa.html");
    const state=()=>page.evaluate(()=>window.stateGate().slice(0,3));
    const place=async(x,z)=>{
      await page.evaluate(c=>window.place(c),[x,z]);
      console.log("Crossing start",JSON.stringify(await state()));
      await page.keyboard.down("Shift");
    };
    const walk=async(k,t)=>{
      await page.keyboard.down(k);
      try{
        await page.waitForFunction(([k,t])=>{
          const [x,y,z]=window.stateGate();
          return k==="w"?z<t:k==="s"?z>t:k==="a"?x<t:x>t;
        },[k,t],{timeout:145000});
      }finally{
        await page.keyboard.up(k);
        console.log("Crossing "+k,JSON.stringify(await state()));
      }
      const p=await state();
      assert(p.every(Number.isFinite));
      return p;
    };
    await place(455.51,646.38);
    await walk("w",639.87);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg"});
    for(const side of [-1,1]){
      const {counts,probes}=await page.evaluate(s=>window.checkCover(s),side);
      console.log("Crossing "+side,JSON.stringify({counts,probes}));
      assert.deepEqual(probes,[false,true,true,false,true,false,true,false].flatMap(v=>[v,v]));
      assert(counts.every(([a,b])=>a===0&&b>0));
    }
    console.log("PASS Windows Chrome: walk north through west wall gate and check falling weather at all four gates");
    for(const [name,...coords] of [
      ["westdoor",455.31,2.5,644.98,455.44,3.06,643.12],
      ["drip",453.68,3.27,644.8,455.01,2.91,643.99],
      ["east",497,2.42,636.87,499.17,2.95,636.18],
      ["wall",492.84,2.63,640.94,491.89,2.86,642.41],
      ["post",449.61,2.33,637.67,447.89,2.74,636.17],
      ["link",505.9,2.6,622.61,503.88,2.14,620.47],
      ["gap",505.44,1.44,622.69,503.74,1.13,621.11],
      ["join",496.83,2.47,622.65,499.37,2.28,621.36]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk north through west wall gate and check falling weather at all four gates, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
