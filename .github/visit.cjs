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
      let n=0;const bad=[];
      for(const [a,b,f] of [[608.86,614.39,520.26],[614.49,619.74,519.29],[628.53,634.02,520.18],
        [634.14,641.11,519.97],[648.92,655.92,520.08],[656.04,659.73,521.32],[662.9,669.98,520.32],[670.1,674.48,521.55]]){
        const x=(f+524.32)/2,run=x-f+.31,h=3.32+run*.427;
        for(const s of [-1,1]){
          const z=s>0?b:a;
          for(const [d,u,y,want] of [[0,.042,h+.226,true],[0,.042,h+.23,false],[0,.049,h-.3,false],
            [.42,.041,h-.4,false],[.42,-.02,h-.05,true],[.42,-.02,h-.03,false],
            [.42,-.13,h-.105,true],[.42,-.13,h-.09,false],
            [run+.06,-.13,3.36,true],[run+.06,-.13,3.37,false],[run+.085,-.02,3.43,true],
            [run+.085,-.02,3.45,false],[run+.091,-.02,3.41,true],[run+.095,-.02,3.21,false],
            [run+.083,-.13,3.21,false]]){
            n++;if(window.probeRoof(x+s*d,y,z+s*u)!==want)bad.push([a,s,d,u,y,want]);
          }
        }
      }
      return [n,bad];
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert.deepEqual(cover,[240,[]]);
    await place(518.45,615.11);
    await walk("s",617.51);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: check eight roof edges and walk south along the eaves");
    for(const [name,...coords] of [
      ["roof",517.91,4.65,615.16,522.39,3.44,614.44],
      ["joint",521.09,5.57,614.17,522.26,4.06,614.44],
      ["tile",518.46,3.97,615.42,519.33,3.39,615.52],
      ["east",526.6,4.21,660.61,524.36,3.42,659.28],
      ["ridge",520.96,5.29,673.46,522.93,4.03,674.24],
      ["corner",520.14,2.84,659.98,521.7,3.36,659.57],
      ["north",519.01,2.2,608.87,521.09,3.35,609.34]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check eight roof edges and walk south along the eaves, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
