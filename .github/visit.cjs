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
      window.checkCover=()=>{
        const rows=[];
        an.traverse(o=>{
          if(!o.isPoints||o.geometry.attributes.position.count!==420)return;
          const p=o.geometry.attributes.position;
          let inside=0,masked=0,outside=0;
          for(let i=0;i<o.geometry.drawRange.count&&i<420;i++){
            const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
            if(y===-100)masked++;
            else if(y>0&&y<8.5&&Math.abs(z-599.7)<4.6&&Math.abs(x-473.76)<13.2)inside++;
            else if(y>0)outside++;
          }
          rows.push([inside,masked,outside]);
        });
        return rows;
      };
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
    const inspect=async(name)=>{
      const counts=await page.evaluate(()=>window.checkCover());
      console.log("Crossing "+name,JSON.stringify(counts));
      await page.screenshot({path:"dist/qa-"+name+".jpg"});
    };
    await place(485.02,602.22);
    await walk("w",600.61);
    await inspect("stairs");
    await walk("w",597.33);
    await walk("a",478.53);
    await page.keyboard.up("Shift");
    await inspect("player");
    console.log("PASS Windows Chrome: walk up east stairs and west beneath the upper eaves");
    for(const [name,...coords] of [
      ["roof",481.33,10.19,611.11,473.76,7.92,599.7],
      ["eave",477.22,7.34,606.15,475.37,8.45,604.01],
      ["beam",465.35,6.48,605.68,470.11,8.15,604.24],
      ["north",478.6,6.86,591.5,474.5,8.28,595.5],
      ["wing",490,7.8,609,486.5,4.6,601],
      ["inside",468.24,2.51,601.27,478.37,2.84,600.2],
      ["floor",473.76,6.17,601.62,473.76,6.46,599.2]
    ]){
      const img=await page.evaluate(c=>window.viewGate(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();assert.deepEqual(errors,[]);
    console.log("PASS: walk up east stairs and west beneath the upper eaves, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
