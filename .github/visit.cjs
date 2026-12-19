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
    const cover=await page.evaluate(()=>[[416.62,699.78,.105],[528.33,697.04,.04]].flatMap(([x,z,base])=>
      [-1,1].map(s=>[
        [2.17,0,2.938,true],[2.17,0,2.94,false],[2.17,.32,2.72,true],[2.17,.32,2.73,false],
        [2.17,-.32,2.72,true],[2.17,-.32,2.73,false],[2.279,.32,2.78,true],[2.279,.32,2.80,false],
        [2.279,-.32,2.78,true],[2.279,-.32,2.80,false],[2.279,.53,2.69,true],[2.279,.55,2.50,false],
        [2.17,-.52,2.58,true],[2.17,-.54,2.5,false],[3.58,.44,3.015,true],[3.58,.44,3.025,false],
        [3.58,.56,2.94,true],[3.58,.56,2.95,false],[3.58,.58,2.5,false]
      ].map(([u,d,h,want])=>window.probeRoof(x+s*u,h+base,z+d)===want))));
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(528.52,698.56);
    await walk("w",695.83);
    console.log("PASS Windows Chrome: walk north through east gate and check 76 positions on short walls and caps");
    for(const [name,...coords] of [
      ["short",524.99,3.7,698.51,526.46,2.55,697.04],
      ["inner",525.51,3.84,695.11,526.26,2.7,697.12],
      ["outer",529.48,3.93,699.11,530.74,2.92,696.89],
      ["bend",414.45,4.35,698.54,414.34,2.72,699.82],
      ["east",528.15,1.78,700.22,528.33,1.57,696.23],
      ["west",416.61,1.85,702.88,416.56,1.5,699.7],
      ["ramp",528.96,1.92,698.93,528.52,0.21,696.76],
      ["hinge",416.52,1.18,698.01,415.55,0.44,699.64],
      ["step",415.16,1.15,701.31,416.19,0.22,699.7]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk north through east gate and check 76 positions on short walls and caps, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
