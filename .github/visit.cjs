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
    const cover=await page.evaluate(()=>[[528.33,697.04,.04],[416.62,699.78,.105]].map(([x,z,h])=>
      [[0,3.53,0],[0,3.55,0],[1.6,2.8,.91],[1.6,3.1,-.91],[0,2.7,1.13]].map(([u,y,d])=>window.probeRoof(x+u,y+h,z+d))));
    console.log("Qichun roof",JSON.stringify(cover));
    for(const row of cover)assert.deepEqual(row,[true,false,true,false,false]);
    await place(528.96,700.12);
    await walk("w",694.71);
    await page.keyboard.up("Shift");
    await place(416.01,697.18);
    await walk("s",701.88);
    await page.keyboard.up("Shift");
    console.log("PASS Windows Chrome: walk north beside the east gate leaf then south through the west gate");
    for(const [name,...coords] of [
      ["door",528.33,1.79,700.68,528.33,1.37,697.04],
      ["east",527.97,0.99,694.22,529.1,0.21,697.03],
      ["gable",525.86,3.33,694.71,526.83,3.26,697.04],
      ["west",416.62,1.71,703.83,416.62,1.32,699.78],
      ["sill",417.28,0.97,696.66,415.79,0.26,699.71],
      ["side",418.98,3.82,701.92,418.13,3.26,699.78],
      ["elbow",523.74,5.41,700.11,524.75,2.35,697.04],
      ["bend",422.6,4.61,701.49,420.2,2.45,699.78],
      ["post",523.33,1.46,699.78,524.75,0.35,697.04],
      ["shore",536.73,3.38,700.56,536.79,1.48,697.04]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk north beside the east gate leaf then south through the west gate, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
