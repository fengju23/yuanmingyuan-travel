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
    for(const [x,z,key,ret,goal] of [[491.1,678.70,"d","a",491.46],[456.43,679.10,"a","d",456.06]]){
      await place(x,z);
      await page.keyboard.down(key);
      try{
        await page.waitForFunction(()=>{
          const [x,y]=window.stateGate();
          const stable=window.lastX===x&&Math.abs(y-.48)<.005;
          window.lastX=x;window.framesAtDoor=stable?window.framesAtDoor+1:0;
          return window.framesAtDoor>=4;
        },null,{timeout:100000});
      }finally{await page.keyboard.up(key)}
      const pos=await state(),distance=Math.abs(pos[0]-x);
      console.log("Crossing stop",JSON.stringify(pos));
      assert(distance>1.44&&distance<2.19);
      const [,y]=await walk(ret,goal);
      assert(Math.abs(y-.072)<.01);
      await page.keyboard.up("Shift");
    }
    console.log("PASS Windows Chrome: reach both closed tower doors and retreat to the crossing");
    for(const [name,...coords] of [
      ["door",490.47,1.35,678.59,493.37,1.62,678.89],
      ["base",455.22,0.86,676.16,454,0.44,678.33],
      ["leaf",491.78,0.9,681.43,493.41,0.77,679.62],
      ["wing",494.89,1.41,684.02,493.1,0.47,681.96],
      ["pair",458.5,2.46,679.26,453.85,1.97,678.9],
      ["south",458.57,1.41,683.45,454.58,0.47,682.68],
      ["ring",455.37,1.59,678.62,454.11,1.71,678.98],
      ["side",491.73,0.74,681.67,492.74,0.3,680.76]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: reach both closed tower doors and retreat to the crossing, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
