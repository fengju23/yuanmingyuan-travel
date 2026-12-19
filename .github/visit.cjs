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
      const samples=[],pitch=(526.643-513.185)/60,roll=513.185+30.5*pitch,seam=roll+pitch/2;
      for(const f of [-1,1]){
        for(const [x,d,y,ok] of [[seam,0,2.938,true],[seam,0,2.94,false],[seam,.32,2.72,true],
          [seam,.32,2.73,false],[roll,.32,2.78,true],[roll,.32,2.8,false],[roll,.53,2.69,true],
          [roll,.55,2.5,false],[seam,.52,2.58,true],[seam,.54,2.5,false],[526.91,0,2.938,true],
          [526.691,.36,2.77,true],[526.691,.36,2.8,false],[513.062,.26,2.81,true],
          [513.062,.26,2.83,false],[513.126,.32,2.81,true],[513.126,.32,2.84,false]]){
          samples.push([x,y,594.32+d*f,ok]);
        }
        for(const [d,y,ok] of [[0,2.948,true],[0,2.95,false],[.38,2.80,true],[.38,2.81,false],[.40,2.6,false]]){
          samples.push([527.08+d*f,y,640,ok]);
        }
        const z=f<0?594.32:689.295;
        samples.push([527.08,2.94,z+f*.52,true],[527.08,2.94,z+f*.53,false]);
      }
      return samples.map(([x,y,z,ok])=>window.probeRoof(x,y,z)===ok);
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.every(Boolean));
    await place(525.91,595.4);
    assert((await state())[1]<.8);
    await walk("s",598.08);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: check north roof and grey coping then walk south beside the east wall");
    for(const [name,...coords] of [
      ["seam",525.92,3.45,594.88,526.69,2.75,594.51],
      ["long",518.39,5.1,598.15,519.12,1.6,594.32],
      ["plinth",514.42,1,595.62,513.32,0.47,594.64],
      ["foot",525.46,0.86,595.61,526.6,0.46,594.64],
      ["cap",528.44,3.61,595.81,527.07,2.66,594.42],
      ["wall",520.4,0.91,595.73,518.6,0.38,594.6],
      ["bank",522.81,1.94,591.26,520.62,0.5,594.13],
      ["step",514.21,0.62,595,513.61,0.49,594.65]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check north roof and grey coping then walk south beside the east wall, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
