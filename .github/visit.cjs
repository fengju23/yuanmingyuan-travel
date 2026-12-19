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
    await place(481.72,692.15);
    await page.keyboard.down("Shift");
    const [,y]=await walk("w",689.36);
    const [,back]=await walk("s",691.24);
    await page.keyboard.up("Shift");
    assert([y,back].every(v=>v>.79&&v<.81));
    console.log("PASS Windows Chrome: approach the east splayed wall and walk back across the platform");
    for(const [name,...coords] of [
      ["east",485.5,1.92,691.84,483.84,0.74,688.73],
      ["west",462.45,1.94,693.94,465.74,0.66,689.08],
      ["base",485.38,2.03,695.22,481.03,0.72,691.43],
      ["rear",485.28,1.37,686.62,483.98,0.61,688.68],
      ["joint",485.15,1.12,691.27,485,0.67,689.3],
      ["step",477.54,1.28,696.77,476.17,0.63,692.7],
      ["south",473.76,2.25,706.5,473.76,4,687.195],
      ["gate",489.81,2,695.3,486.54,1.51,689.21],
      ["north",464.4,2.5,679.1,466.8,0.5,683]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: approach the east splayed wall and walk back across the platform, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
