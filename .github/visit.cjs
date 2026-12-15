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
        const probes=[hit(23.84,3,615.45),hit(23.91,3,615.45),hit(27.46,6.14,615.45),
          hit(27.46,6.22,615.45),hit(30.98,3,615.45),hit(31.09,3,615.45),
          hit(25.81,4.95,609.42),hit(25.81,4.95,609.2)];
        const counts=[0,2,3].map(k=>{
          window.qaAir(k,12,{x:473.76+side*27.46,y:2.4,z:615.45},k===0?0:.8,0);
          let inside=0,outside=0;
          function sample(x,y,z){
            if(y<-1)return;
            const a=side*(x-473.76);
            if(y<4.18&&a>23.91&&a<31.01&&z>609.26&&z<621.64)inside++;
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
    await place(498.755,612.76);
    await walk("s",618.78);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg"});
    for(const side of [-1,1]){
      const {counts,probes}=await page.evaluate(s=>window.checkCover(s),side);
      console.log("Crossing "+side,JSON.stringify({counts,probes}));
      assert.deepEqual(probes,[false,true,true,false,true,false,true,false]);
      assert(counts.every(([a,b])=>a===0&&b>0));
    }
    console.log("PASS Windows Chrome: walk east porch and check both gabled roofs for petals rain and snow");
    for(const [name,...coords] of [
      ["beam",497.02,3.21,610,498.34,3.96,615],
      ["aisle",498.69,1.79,610.11,498.66,1.5,619.98],
      ["ends",497,3.44,615,498.28,3.97,615.97],
      ["far",488.54,3.5,615.45,501.22,2.6,615.45],
      ["cap",496.39,4.62,614.8,497.71,4.12,615.66],
      ["roof",491.24,10.42,609.51,501.22,3.82,615.45],
      ["hip",494.2,8.43,646.29,502.1,3.63,654.84],
      ["south",498.55,2.27,650,499.27,3.97,654.84]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk east porch and check both gabled roofs for petals rain and snow, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
