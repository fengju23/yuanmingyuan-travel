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
    const cover=await page.evaluate(()=>[
      [0,7.88,629.99],[0,7.92,629.99],[6.42,6.14,626.86],[-6.42,6.31,626.86],
      [0,6.11,626.86],[6.51,2,629.99],[0,2,626.74],[0,7.14,631.24],[0,7.02,631.24],
      [0,11.98,639.5],[0,12.1,639.5],[13.41,7.56,647.77],[-13.49,2,639.5],
      [0,7.39,647.74],[-13.38,7.33,639.5],[0,2,647.88],[0,7.21,633.05]
    ].map(([x,y,z])=>window.probeRoof(473.76+x,y,z)));
    console.log("Entry probes",JSON.stringify(cover));
    assert.deepEqual(cover,[true,false,true,false,false,false,false,false,true,true,false,true,false,false,false,false,true]);
    await place(473.76,630.44);
    await walk("s",638.18);
    await walk("w",631.21);
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: check both hip roofs at seventeen points and enter the hall from the annex and back");
    for(const [name,...coords] of [
      ["door",484.22,3.07,629.71,478.06,3.36,630.51],
      ["top",475.56,3.07,630.38,479.33,4.37,630.47],
      ["outside",466.05,2.33,630.24,470.68,3.62,630.51],
      ["roof",483.37,12.76,621.41,475.45,6.73,630.25],
      ["joins",488.4,8.56,628.89,478.23,6.28,632.11],
      ["entry",473.78,3.03,637.85,473.73,3.85,632.38],
      ["porch",478.33,2.04,653.14,476.89,1.08,651.24],
      ["south",468.23,2.86,655.71,472.25,1.24,651.13]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check both hip roofs at sixteen points and enter the hall from the annex and back, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
