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
      const spot=(x,d,y,ok)=>window.probeRoof(x,y,689.295+d)===ok;
      const tests=[[513.275,515.56,-1],[518.60,526.643,1],[518.60,526.643,-1]].map(([first,stop,f])=>{
        const pitch=(stop-first)/Math.ceil((stop-first)/.225),roll=first+5.5*pitch,seam=roll+pitch/2;
        return [[seam,0,2.938,true],[seam,0,2.94,false],[seam,.32,2.72,true],[seam,.32,2.73,false],
          [roll,.32,2.78,true],[roll,.32,2.8,false],[roll,.53,2.69,true],[roll,.55,2.5,false],
          [seam,.52,2.58,true],[seam,.54,2.5,false]].map(([x,d,y,ok])=>spot(x,d*f,y,ok));
      });
      for(const x of [515.652,518.508])tests.push([[0,2.942,true],[0,2.943,false],[.32,2.785,true],
        [.32,2.8,false],[-.53,2.68,true],[-.55,2.4,false]].map(([d,y,want])=>spot(x,d,y,want)));
      tests.push([spot(515.72,0,1,false),spot(517.08,.2,1,false),spot(518.44,0,1,false),
        spot(526.91,0,2.938,true),spot(526.691,.36,2.77,true),spot(526.691,.36,2.8,false)]);
      return tests;
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(516.26,688.1);
    assert((await state())[1]<.8);
    await walk("s",690.13);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: walk south near the west jamb and check cover on both sides of the opening");
    for(const [name,...coords] of [
      ["east",520.14,3.15,690.8,519.24,2.51,689.35],
      ["cap",525.13,3.51,690.32,526.75,2.63,689.29],
      ["return",513.69,3.2,687.12,514.33,2.73,689.31],
      ["edge",516.69,2.94,688.66,515.43,2.47,689.29],
      ["foot",519.44,0.83,690.46,518.85,0.42,689.3],
      ["base",516.45,0.78,689.86,515.32,0.38,689.32],
      ["cross",517.67,0.82,688.57,518.93,0.42,689.3],
      ["step",515.51,1.34,688.18,514.02,0.38,689.26],
      ["heel",525.18,1.26,687.78,526.81,0.44,689.3],
      ["outside",529.3,1.26,690.87,526.79,0.26,689.28]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk south near the west jamb and check cover on both sides of the opening, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
