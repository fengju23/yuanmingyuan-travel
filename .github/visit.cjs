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
    const src=fs.readFileSync("dist/index.html","utf8");
    const mark="queueMicrotask(() => a_()";
    assert.equal(src.split(mark).length,2);
    fs.writeFileSync("dist/qa.html",src.replace(mark,`
      window.place=([x,z])=>df(x,z,0);
      window.probeRoof=underSummitRoof;
      window.stateGate=()=>[we.x,we.y,we.z,mt.ground(474,728),mt.ground(541,726),mt.ground(474,736)];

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
      await page.keyboard.up("Shift");
    };
    const walk=async(k,t)=>{
      await page.keyboard.down(k);
      let crossed;
      try{
        crossed=await page.waitForFunction(([k,t])=>{
          const [x,y,z]=window.stateGate();
          return (k==="w"?z<t:k==="s"?z>t:k==="a"?x<t:x>t)?[x,y,z]:false;
        },[k,t],{timeout:145000});
      }finally{
        await page.keyboard.up(k);
        console.log("Crossing "+k,JSON.stringify(await state()));
      }
      const p=await crossed.jsonValue();
      console.log("Crossing target",JSON.stringify(p));
      assert(p.every(Number.isFinite));
      return p;
    };
    const cover=await page.evaluate(()=>{
      const samples=[],x=524.64;
      for(const z of [608.42,620.18,660.18]){
        for(const [r,d,y,ok] of [[0,0,2.938,true],[0,0,2.94,false],[.30,.30,2.77,true],
          [.30,.30,2.79,false],[.436,.25,2.81,true],[.436,.25,2.83,false],
          [.436,.53,2.5,true],[.656,.53,2.68,true],[.656,.55,2.5,false],
          [.766,.52,2.58,true],[.766,.54,2.5,false]]){
          if(z===608.42&&r>.40)continue;
          samples.push([x-d,y,z+r,ok]);
        }
      }
      for(const z of [608.42,620.18]){
        for(const f of [-1,1]){
          samples.push([518.1,2.72,z+.3*f,true],[518.1,2.95,z+.3*f,false],
            [516.968,2.941,z,true],[516.90,2.6,z,false],[515.92,2,z,false],
            [516.968,2.68,z+.51*f,true],[516.968,2.6,z+.55*f,false]);
        }
      }
      samples.push([x+.3,2.77,608.12,true],[x+.3,2.81,608.12,false],
        [x+.53,2.68,608.306,true],[x+.55,2.5,608.306,false],
        [x,2.941,675.862,true],[x,2.6,675.93,false],[x+.6,2.49,644,false]);
      return samples.map(([x,y,z,ok])=>window.probeRoof(x,y,z)===ok);
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.every(Boolean));
    await place(516.42,618.66);
    assert((await state())[1]<.8);
    await walk("s",621.32);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: check the joint and short tile shadows and walk south through the second opening");
    for(const [name,...coords] of [
      ["corner",525.91,4.56,607.21,524.55,2.68,608.56],
      ["joint",523.18,3.68,621.3,524.38,2.68,620.18],
      ["end",525.59,3.66,677.21,524.64,2.53,675.68],
      ["south",523.16,3.78,661.84,524.6,2.68,660.19],
      ["outer",525.73,3.67,661.55,524.46,2.64,660.19],
      ["entry",515.91,3.51,618.14,515.84,2.15,620.18],
      ["foot",515.98,1.05,621.84,514.78,0.41,620.3],
      ["step",515.3,0.81,607.18,514.12,0.4,608.24],
      ["door",515.61,3.86,661.76,515.21,2.57,660.1]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check the joint and short tile shadows and walk south through the second opening, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
