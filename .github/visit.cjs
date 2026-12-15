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
        const probes=[hit(24.66,3,654.84),hit(24.83,4.23,654.84),hit(28.38,6.79,654.88),
          hit(28.38,6.87,654.88),hit(31.84,4.48,661.14),hit(31.84,4.59,661.14),
          hit(29.54,4.43,648.14),hit(29.54,4.51,648.14)];
        const counts=[0,2,3].map(k=>{
          window.qaAir(k,12,{x:473.76+side*28.34,y:2.4,z:654.84},k===0?0:.8,0);
          let inside=0,outside=0;
          function sample(x,y,z){
            if(y<-1)return;
            const a=side*(x-473.76);
            if(y<4.17&&a>24.78&&a<31.9&&z>647.86&&z<661.82)inside++;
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
    await place(447.885,657.86);
    await walk("w",651.08);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg"});
    for(const side of [-1,1]){
      const {counts,probes}=await page.evaluate(s=>window.checkCover(s),side);
      console.log("Crossing "+side,JSON.stringify({counts,probes}));
      assert.deepEqual(probes,[false,true,true,false,true,false,true,false]);
      assert(counts.every(([a,b])=>a===0&&b>0));
    }
    console.log("PASS Windows Chrome: walk south court west porch and check both hip and gable roofs for petals rain and snow");
    for(const [name,...coords] of [
      ["hip",494.2,8.43,646.29,502.1,3.63,654.84],
      ["south",498.55,2.27,650,499.27,3.97,654.84],
      ["eaves",497.53,4.55,654.32,498.51,4.13,654.65],
      ["curve",497.78,4.47,647.03,498.64,4.23,650.2],
      ["west",452.24,4.1,658.03,448.79,4.12,653.11],
      ["corridor",508.62,4.3,647,505.58,3.29,655.43],
      ["north",493.1,6.9,633.1,501,2.51,624],
      ["rooms",494.31,1.98,625.29,501.2,2.2,625.01]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk south court west porch and check both hip and gable roofs for petals rain and snow, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
