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
      window.cornerAir=(x,y,z)=>[palace.inDoor(x,z),underSummitRoof(x,y,z)];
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
    const prior=await page.evaluate(()=>{
      const n=[0,0,0];
      for(const center of [688.77,704.31])for(const dx of [-2.03,-1.92,-1.5,-1.11,-.6,0,.6,1.11,1.5,1.92,2.03])
        for(const dz of [-1,-.94,-.52,0,.52,.94,1]){
          const [inside,roof]=window.cornerAir(center+dx,2.6,627.58+dz);
          n[0]++;if(inside)n[1]++;if(roof)n[2]++;
        }
      return n;
    });
    console.log("Crossing checks total, palace, roof",JSON.stringify(prior));
    const checks=await page.evaluate(()=>{
      let n=0;
      for(const center of [688.77,704.31])for(const a of [-1,1])for(const b of [-1,1]){
        for(const [u,d,h] of [[0,0,3.527],[2.031,.08,3.527],[.1015,.5,3.1825],[1.91,.5,3.2212],[.203,.5,3.242],[1.827,.72,3.13],[.1015,.99,2.9035],[.406,1.014,2.969],[0,.965,3.014]]){
          for(const t of [-.01,.01]){
            const [inside,cover]=window.cornerAir(center+a*u,h+t,627.58+b*d);
            if(inside||cover!==(t<0))throw Error(JSON.stringify({center,a,b,u,d,h,t,inside,cover}));
            n++;
          }
        }
        for(const [u,d] of [[2.04,0],[2,.16],[1.971,.7],[.1,1.01],[1.92,1.002],[.609,1.05]]){
          const [inside,covered]=window.cornerAir(center+a*u,2.5,627.58+b*d);
          if(inside||covered)throw Error("eave "+JSON.stringify([u,d]));
          n++;
        }
      }
      return n;
    });
    console.log("Crossing cover checks",checks);
    await place(703.86,625.89);
    await page.keyboard.down("Shift");
    await walk("s",630.38);
    await page.keyboard.up("Shift");
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: check both roofs and walk south through the east gate");
    for(const [name,...coords] of [
      ["ridge",706.76,4.3,629.22,705,3.09,627.53],
      ["end",707.8,3.3,627.66,705,3.04,627.67],
      ["lip",688.46,3.12,629.84,688.47,2.91,628.52],
      ["beam",704.42,2.12,625.85,705.49,2.85,626.82],
      ["edge",686,3.36,626,687.12,3.15,627.41],
      ["join",706.4,1,628.4,705.94,0.28,627.62],
      ["west",686.3,1.9,625.6,687.19,1.2,627.74],
      ["south",704.1,2.21,630,704.4,0,627.64],
      ["inside",689.2,1.95,624.8,688.83,0,626.97]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: check both roofs and walk south through the east gate, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
