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
      const bad=[],points=[[1.81,.04,3.53,true],[1.81,.12,3,false],[1.76,.5,3,false],
        [1.71,.5,3.245,true],[1.71,.5,3.26,false],[1.71,1.058,2.93,true],[1.71,1.067,2.83,false],
        [1.6,.50,3.26,true],[1.6,.50,3.28,false],[.7,.50,3.21,true],[.7,.50,3.23,false],
        [1.6,1.057,2.995,true],[1.6,1.057,3.03,false],[1.6,1.079,2.3,false],
        [.7,1.052,2.91,true],[.7,1.052,2.94,false],[.7,1.06,2.7,false],
        [.4,.09,3.534,true],[.4,.09,3.54,false],[.2,1.06,2.97,true]];
      for(const s of [-1,1])for(const f of [-1,1])for(const [u,d,y,yes] of points)
        if(window.probeRoof(517.08+s*u,y,660.18+f*d)!==yes)bad.push([s*u,f*d,y,yes]);
      return [points.length*4,bad];
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert.deepEqual(cover,[80,[]]);
    await place(517.42,658.79);
    await walk("s",661.51);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: check courtyard gate cover and walk south beneath it");
    for(const [name,...coords] of [
      ["west",514.39,3.55,659.43,515.51,3.11,660.17],
      ["east",519.68,3.44,661.31,518.73,3.08,660.4],
      ["eave",518.51,2.38,662.02,518.42,2.93,660.74],
      ["stairs",519.17,0.85,658.81,521.38,0.36,658.81],
      ["rear",519.5,1.7,673.17,521.64,0.48,671.45],
      ["flat",518.99,1.33,612.28,520.33,0.33,611.59]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check courtyard gate cover and walk south beneath it, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
