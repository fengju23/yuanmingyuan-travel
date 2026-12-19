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
      const nodes=[[413.04,699.78],[410.4,703.05],[405.3,706.17],[392.2,710.6]];
      return [[.68967,.21815,-1],[.61425,.22309,1],[.56719,.22466,1]].map(([short,pitch,f],i)=>{
        const [x,z]=nodes[i],[u,v]=nodes[i+1],len=Math.hypot(u-x,v-z);
        const dx=(u-x)/len,dz=(v-z)/len,roll=short+4*pitch,seam=roll+pitch/2;
        return [
          [len,.43,3.015,true],[len,.43,3.024,false],[len,.55,2.94,true],[len,.55,2.95,false],
          [seam,0,2.938,true],[seam,0,2.94,false],[seam,-.32,2.72,true],[seam,-.32,2.73,false],
          [roll,.32,2.78,true],[roll,.32,2.8,false],[roll,-.53,2.69,true],[roll,-.55,2.5,false],
          [seam,.52,2.58,true],[seam,.54,2.5,false],[seam,-.59,.9,false],
          [short,f*.48,2.71,true],[short,f*.48,2.74,false],[short,f*.53,2.69,true],
          [short,f*.565,2.45,false],[short+pitch/2,f*.52,2.58,true]
        ].map(([a,b,y,want])=>window.probeRoof(x+a*dx-b*dz,.105+y,z+a*dz+b*dx)===want);
      });
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(390.94,709.43);
    await walk("s",711.66);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: walk south around the west end and check 60 roof samples");
    for(const [name,...coords] of [
      ["return",412.47,4.11,698.64,413.1,2.39,699.95],
      ["joint",406.18,4.22,707.31,405.25,2.76,706.08],
      ["end",391.9,4.15,712.16,392.7,2.82,710.38],
      ["inner",409.02,3.29,702.21,410.4,2.8,703.05],
      ["toe",406.68,1.06,707.78,405.39,0.4,706.22],
      ["edge",410.94,0.8,701.52,410.53,0.42,702.97],
      ["stone",412.62,0.83,698.14,413.01,0.38,699.79],
      ["last",393.44,0.7,711.79,392.45,0.38,710.51]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk south around the west end and check 60 roof samples, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
