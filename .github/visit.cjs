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
    page.on("pageerror", err=>{ errors.push(err.message); console.error(err.message.slice(0,300)) });
    page.on("console", msg=>{if(/Shader Error|VALIDATE_STATUS|shader failed/i.test(msg.text())) errors.push(msg.text().slice(0,500))});
    const click = id=>page.locator("#"+id).click();
    const visible = id=>page.locator("#"+id).waitFor({state:"visible"});
    const key = k=>page.keyboard.press(k);
    const visit = async file=>{
      await page.goto(pathToFileURL(path.resolve("dist",file)).href);
      await visible("openGuide");await click("openGuide");await click("guideTab3");
      await page.locator('#guideList [data-launch="westGo"]').click();
      await visible("westUI");await visible("westAct");
      assert.equal(await page.locator("#westTitle").textContent(),"海晏堂");
    };
    const home = async ()=>{
      for(let i=0;i<3&&!await page.locator("#help").isVisible();i++){
        await key("Escape");await page.waitForTimeout(400);
      }
      await visible("help");await click("exit");await visible("splash");
    };
    await visit("index.html");
    await click("westAct");await visible("westPuzzle");await click("closeWater");
    await visible("westNext");await click("westNext");
    await page.waitForFunction(()=>document.querySelector("#westAct").textContent==="停下脚步");
    await page.waitForTimeout(1500);await click("westAct");await home();
    console.log("PASS Windows Chrome: enter Haiyan, open water clock, start and stop stair walk, return");
    const src = fs.readFileSync("dist/index.html","utf8");
    assert(src.includes("catchment={x:-34.36,y:1.79,z:0}"));
    assert(src.includes("fishMouth=path(half-.035,12.68,top+.62,s)"));
    assert(src.includes("lionMouth=path(half-.055,8.33,top+.76,s)"));
    const mark = "queueMicrotask(() => a_()";
    assert.equal(src.split(mark).length,2);
    fs.writeFileSync("dist/qa.html",src.replace(mark,`
      window.viewCourt=(x,y,z,u,v,w,px=-46,pz=0,old=false)=>{
        const saved=we.clone();
        we.set(738.84+px,.12,-733.2+pz);
        Kn.position.set(738.84+x,y,-733.2+z);Kn.lookAt(738.84+u,v,-733.2+w);Kn.updateMatrixWorld();
        mt.update(Kn,Kt,0,Fn);
        const hall=an.getObjectByName("海晏堂 · 十二时泉");
        const legacy=()=>an.children.some(m=>m.name==="海晏堂 · 庭园与花坛"&&m.visible);
        if(old){hall.visible=false;if(!legacy())throw Error("missing legacy hall");}
        else {
          west.frame(.03);
          if(!hall.visible||legacy())throw Error("missing or duplicate hall");
          if(west.near()!==1&&west.where()===1)throw Error("clock outside court");
        }
        di.render(an,Kn);
        we.copy(saved);
        return di.domElement.toDataURL('image/jpeg',.94);
      };
    `+mark));
    await visit("qa.html");
    for(const [name,...coords] of [
      ["west",-56,7.8,0,-22,5.45,0],
      ["old",-90,27,0,0,5,0,-84,0,true],
      ["far",-90,27,0,0,5,0,-84],
      ["near",-90,27,0,0,5,0,-82],
      ["prior",0,62,-94,0,1,0,0,-84,true],
      ["north",0,62,-94,0,1,0,0,-84],
      ["east",64,22,-7,0,5,0,61],
      ["back",-30,6.4,0,-20,5.3,0]
    ]){
      const img=await page.evaluate(c=>window.viewCourt(...c),coords);
      assert(img.length>15000);
      fs.writeFileSync("dist/qa-"+name+".jpg",Buffer.from(img.split(",")[1],"base64"));
    }
    await home();
    assert.deepEqual(errors,[]);
    console.log("PASS: old and revised west and north, east boundary, return to near, return to title");
  } catch(err) {
    await page.screenshot({path:"dist/qa-failure.jpg",timeout:8000}).catch(()=>{});
    throw err;
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
