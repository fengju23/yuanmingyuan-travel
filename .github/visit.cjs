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
      const slopes=[[420.2,699.78,434.91,689.295,1],[420.2,699.78,434.91,689.295,-1],[524.75,697.04,512.61,689.295,-1]];
      const tests=slopes.map(([x,z,X,Z,f])=>{
        const l=Math.hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l,k=Math.abs(dx)+Math.abs(dz);
        const w=l-1.233*k,pitch=w/Math.ceil(w/.225),roll=.568*k+16.5*pitch,seam=roll+pitch/2;
        return [[seam,0,2.938,true],[seam,0,2.94,false],[seam,.32,2.72,true],[seam,.32,2.73,false],
          [roll,.32,2.78,true],[roll,.32,2.8,false],[roll,.53,2.69,true],[roll,.55,2.5,false],
          [seam,.52,2.58,true],[seam,.54,2.5,false],[roll,.59,1,false]]
          .map(([a,b,y,ok])=>window.probeRoof(x+a*dx-f*b*dz,y,z+a*dz+f*b*dx)===ok);
      });
      for(const yard of [true,false]){
        const len=Math.hypot(12.14,7.745),dx=12.14/len,dz=7.745/len;
        tests.push([[1.64,0,2.938,true],[1.64,0,2.94,false],[1.64,.32,2.78,true],[1.64,.32,2.8,false],
          [1.53,.32,2.72,true],[1.53,.32,2.73,false],[2.08,.53,2.69,true],[2.08,.55,2.5,false],
          [1.97,.52,2.58,true],[1.97,.54,2.5,false],[1.64,.47,2.71,false],[1.64,.47,2.65,true]]
          .map(([r,d,y,ok])=>window.probeRoof(512.61+(yard?r:r*dx+d*dz),y,689.295+(yard?d:r*dz-d*dx))===ok));
      }
      return tests;
    });
    console.log("Crossing cover",JSON.stringify(cover));
    assert(cover.flat().every(Boolean));
    await place(525.35,698.19);
    assert((await state())[1]<.8);
    await walk("d",527.69);
    await page.screenshot({path:"dist/qa-play.jpg",type:"jpeg",quality:90});
    console.log("PASS Windows Chrome: walk east in front of the southeast cross gate and check the five tile slopes");
    for(const [name,...coords] of [
      ["ridge",431.84,4.6,689.01,433.4,2.38,690.21],
      ["fork",420.79,3.94,701.41,420.54,2.74,699.64],
      ["west",421.34,3.85,701.44,420,2.09,699.54],
      ["gate",526.48,4.05,695,524.87,2.48,697.02],
      ["outer",520.86,3.18,697.32,521.7,2.46,695.29],
      ["inside",428.6,3.24,691.18,429.4,2.47,693.22],
      ["low",424.08,1.1,698.98,423.7,2.53,697.36],
      ["gutter",515.43,3.28,690.11,513.68,2.72,689.6],
      ["seam",515.88,3.01,690.24,514.71,2.64,689.91],
      ["east",520.14,3.15,690.8,519.24,2.51,689.35],
      ["cap",525.13,3.51,690.32,526.75,2.63,689.29]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk east in front of the southeast cross gate and check the five tile slopes, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
