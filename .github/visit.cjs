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
      const samples=[];
      for(const z of [608.42,620.18,660.18]){
        const gate=z===660.18,pitch=gate?2.14/10:1.595/8;
        const seam=513.185+4*pitch,roll=seam+pitch/2;
        for(const f of [1,-1]){
          for(const [x,d,y,ok] of [[513.062,.26,2.81,true],[513.062,.26,2.83,false],
            [513.126,.32,2.81,true],[513.126,.32,2.84,false],[roll,.32,2.78,true],
            [roll,.32,2.80,false],[seam,.32,2.72,true],[seam,.32,2.73,false],
            [roll,.53,2.69,true],[roll,.55,2.5,false],[seam,.52,2.58,true],[seam,.54,2.5,false]]){
            samples.push([x,y,z+f*d,ok]);
          }
          if(!gate)samples.push([514.872,2.94,z,true],[514.872,2.68,z+.51*f,true],
            [514.93,2.59,z,false],[515.38,2,z,false]);
          else samples.push([515.28,2.99,z,true],[515.28,2.99,z+.2*f,false],[515.36,2.99,z+.2*f,true]);
        }
      }
      return samples.map(([x,y,z,ok])=>window.probeRoof(x,y,z)===ok);
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.every(Boolean));
    await place(517.57,661.75);
    assert((await state())[1]<.8);
    await walk("w",658.62);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: check six tiled faces and cross the side court gate northbound");
    for(const [name,...coords] of [
      ["close",513.99,3.14,619.13,514.7,2.68,620.12],
      ["low",514.68,2.36,621.28,514.16,2.62,620.52],
      ["roof",514.23,3.44,659.02,515.42,2.72,660.06],
      ["lid",515.61,3.19,607.98,514.8,2.71,608.43],
      ["gate",516.5,1.62,662.58,516,0.7,660.18],
      ["base",516.97,0.96,658.63,517.72,0.35,660],
      ["latch",517.66,1.53,661.84,518.11,1.26,660.06],
      ["hinge",516.7,1.01,658.31,516.05,0.46,660],
      ["post",516.86,2.15,662.37,517.17,1.37,660.24]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check six tiled faces and cross the side court gate northbound, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
