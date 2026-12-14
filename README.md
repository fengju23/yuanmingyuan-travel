# 圆明游记 · 开发与维护手册

[打开游戏](https://fengju23.github.io/yuanmingyuan-travel/)　·　[参考网址与 77 幅图出处](docs/references.md)　·　[游园实景](gallery/)　·　[人物与锦缎原画](originals/paintings/)　·　[Blender 工程](originals/blender/圆明园_Blender工程.zip)　·　[版本索引](archive/versions.json)

**开发从本仓库的 `main` 分支开始。** 网页直接读取本仓库的源文件。修改后先预览，再提交并推送。GitHub Pages 从 `main` 的根目录发布，游戏网址保持不变。单独在电脑上执行 `git commit` 只会生成本地提交，还要执行 `git push`。

![山高水长，隔河看向平川与重楼](gallery/平川松汀/stream.jpg)

### 平川松汀 · 从山高水长到水木明瑟

登楼向西望，平川一直延伸到柳岸。过北曲桥时顺着朱栏转弯，到松树下回望桥身。想看四季变化，可以从澹泊宁静的田埂起步，看看春秧如何长成低头的秋穗。

[山高水长](https://fengju23.github.io/yuanmingyuan-travel/?walk=gao)　·　[北曲桥](https://fengju23.github.io/yuanmingyuan-travel/?walk=bend)　·　[鸿慈永祜](https://fengju23.github.io/yuanmingyuan-travel/?walk=anyou)　·　[澹泊宁静](https://fengju23.github.io/yuanmingyuan-travel/?walk=rice)　·　[映水兰香](https://fengju23.github.io/yuanmingyuan-travel/?walk=brook)　·　[水木明瑟](https://fengju23.github.io/yuanmingyuan-travel/?walk=grove)

[六处实景与新旧对照](gallery/平川松汀/)　·　[看原画及分景参考资料](docs/references.md)　·　[本轮复原范围](docs/atlas-77.md#平川松汀)

![前湖近岸，隔着荷叶看向九洲](gallery/御河西渡/shore.jpg)

### 从御河到西渡 · 图 01 至 07

**看三座桥的差别**　从正大光明的大宫门进来，看御河石桥两侧的栏板和树荫。到碧桐书院走西侧平桥，站在南岸就能看到桐荫门。到慈云普护，从塔西侧上三折坡桥，转身看垂柳与塔影。

**循水看园**　在前湖南渡登船，望着树木间的缺口靠岸。去天然图画看石桥旁的池岸和松岛。春日沿镂月开云的花台走到殿侧，回看松枝与屋脊。勤政亲贤的几块庭石可以绕着看，孔眼随角度时隐时现。

[七景实景与新旧对照](gallery/御河西渡/)　·　[原画页码与建模说明](docs/atlas-77.md)

![茹古涵今，垂柳下望朱桥](gallery/松岸五景/bendru.jpg)

### 松岸五景 · 从水廊到桥亭

**想看桥和山石，先去长春仙馆。** 从正馆往北穿过月洞，沿石路走到松枝下。上桥到亭子里回头，能看见月洞和屋顶。继续过桥，在北岸右转，再向北上茹古涵今的朱桥。两座桥之间可步行，途中不用打开菜单。

**想看花，去杏花春馆。** 到南廊外沿小路往坡上看，春日花树高低错开，夏天变成绿叶和果实。上下天光适合从两侧折廊看柳，坦坦荡荡适合从桥边沿水岸看松石。

「游园活动 → 湖山游赏」第四页有天光寻影、杏畦引水，第五页有鱼乐观澜、书阁缀卷、松鹤题笺。[查看五景新旧对照](gallery/松岸五景/)　·　[核对原画与复原说明](docs/atlas-77.md)

![武陵春色，溪边回望朱栏桥](gallery/柳岸桃溪/reach.jpg)

### 水岸重构 · 万方安和与武陵春色

**隔柳看水殿**　从舆图点「万方安和」，或在「游园活动 → 湖山游赏」第五页选「四时花窗」。面向东桥时往左看，沿[石径](gallery/柳岸桃溪/lane.jpg)南行。经过两处弯道，在柳枝低垂的地方回头，能从[树干和细叶之间](gallery/柳岸桃溪/path.jpg)望见东桥、荷叶和水殿。树叶随风摆动，入冬后能看清卧向水面的主枝。

**过桥看落花**　在同一分类第六页选「桃溪拂雾」。走过南面的长桥，穿门，走上第二座[朱栏桥](gallery/柳岸桃溪/head.jpg)。向右看映在水里的桃枝，转向另一侧看柳树。春天在桥上停一会儿，能看到花瓣从枝头飘下，落水后顺溪漂走。继续向前可步行进正馆。桥头和案头仍按原方式交互。

**看画与实景**　这轮按照乾隆九年《四十景图咏》第 13、14 景调整树形、石岸、桥面与视线，保留原有的通行路线。桥梁位置、尺寸与植株数量含游览设计，证据范围见[重构记录](docs/atlas-77.md)。[同机位改造前后与四季实景](gallery/柳岸桃溪/) · [岸柳、山石和落花的实现](src/seasons/riverside.js)

![从西侧平川望向山高水长楼](gallery/平川叠翠/field.jpg)

### 依图重构 · 山高水长

**隔水望楼**　从「游园活动 → 湖山游赏」[第六页](gallery/平川叠翠/guide.jpg)选「平川叠翠」。起点在西侧草场，正对楼前偏左的木梯。先回身朝西走到河边，再回看[柳帘下的重楼](gallery/平川叠翠/meadow.jpg)。想直接登楼，起步按住 **W** 就能走到二层，普通步速约 19 秒游戏时间。

**登楼望山**　走完[木梯](gallery/平川叠翠/up.jpg)，在上层沿窗向右走。经过画屏继续到楼中央，转身穿过敞开的明间，走到[前廊](gallery/平川叠翠/porch.jpg)。隔着[草场与河道](gallery/平川叠翠/high.jpg)看远山。回到楼下还能穿过正中的门和偏南的门，或走进[北侧](gallery/平川叠翠/north-room.jpg)、[南侧](gallery/平川叠翠/south-room.jpg)两所厢房。

**拼合山水**　在[二层画屏](gallery/平川叠翠/desk.jpg)前停步，等[画卷](gallery/平川叠翠/puzzle.jpg)展开。左右两端固定，依次点两扇就能交换它们的位置。沿着山脊、屋脊与水岸拼回全景，可[保存画卷](gallery/平川叠翠/complete.jpg)。**Esc** 收起，**E** 再看，走开也会自然收起。拼到一半可以下次接着玩。手记中已开启引路时，靠近后按 **E** 展开。

**复原原则**　以清代园林为依据。先明确年代，再核对图咏、档案、测绘与遗址研究。既有模型和此前的意向图都可以让位于可靠证据。图 15 保留九开间、西向、前临平川与河流、背靠山岗的关系。台阶位置、厢房布置、家具和彩画仍属推定。画屏使用原创画作，供游玩欣赏。[依据与取舍](docs/atlas-77.md) · [实景前后对照](gallery/平川叠翠/) · [平川叠翠原画](originals/paintings/平川叠翠.png)

![桃溪两岸，朱桥与武陵春色正馆](gallery/桃溪拂雾/brook.jpg)

### 依图重构 · 武陵春色

**从桃林走上山**　打开「游园活动 → 湖山游赏」[第六页](gallery/桃溪拂雾/guide.jpg)，选「桃溪拂雾」。从[南岸](gallery/桃溪拂雾/start.jpg)沿石路向前走，过木桥、穿南门。第二座[朱桥](gallery/桃溪拂雾/bridge.jpg)下是新疏出的桃花涧，春天能看见落花顺水漂。过涧登阶，穿过正馆，继续上山就到[望溪亭](gallery/桃溪拂雾/stair.jpg)。这段路普通步速约需 66 秒游戏时间。

**去高处回望**　在望溪亭向右转，沿[东岭石阶](gallery/桃溪拂雾/climb.jpg)上行，到顶再向右转。走到揽胜台南边的石栏前，向右下方看，可以[俯瞰两座朱桥](gallery/桃溪拂雾/look.jpg)。想从低处看水，就回南门外，沿两侧的横路绕去临溪斋和映霞轩，从[月窗](gallery/桃溪拂雾/moon.jpg)看对岸。

**拂开画上薄雾**　正馆进门后向左走，在[西案](gallery/桃溪拂雾/desk.jpg)旁停步。按住鼠标在[画面](gallery/桃溪拂雾/mist.jpg)上拂过，找到渔舟、朱桥和山馆，就能[保存画卷](gallery/桃溪拂雾/clear.jpg)。也可用 Tab 选中画面，配合方向键和空格拂雾。走开自动收起，**Esc** 暂收，**E** 再看。找到的景物会保存在当前浏览器。若已在手记开启引路，到案边按 **E** 展卷。

[图 14 尺度与取舍](docs/atlas-77.md) · [改造前后实景](gallery/桃溪拂雾/) · [桃溪拂雾原画](originals/paintings/桃溪拂雾.png)

![从水面回看万方安和东桥与四翼](gallery/四时花窗/boat.jpg)

### 依图重构 · 万方安和

**从东岸走进水殿**　在舆图选「万方安和」，或在「游园活动 → 湖山游赏」[第五页](gallery/四时花窗/guide.jpg)选「四时花窗」。两处都从东岸出发。沿[桃树下的石路](gallery/四时花窗/peach.jpg)走上朱栏桥，靠近[桥头](gallery/四时花窗/seal.jpg)按 **E** 可拓「安和」印。过桥直接走进东门。想先看水殿全貌，沿桥南的[柳岸](gallery/四时花窗/lane.jpg)转个弯，再隔水回望。

**顺窗找画**　进东门先向右转，顺长案走到[桃汀归燕](gallery/四时花窗/spring.jpg)。在画屏前停步，点画中的燕子。走开时画册自动收起，**Esc** 暂收，**E** 重看。回到[中殿](gallery/四时花窗/hub.jpg)，其余三翼也都能走通。四条路上分别能看见[古琴](gallery/四时花窗/qin.jpg)、[棋盘](gallery/四时花窗/qi.jpg)、[诗册](gallery/四时花窗/shu.jpg)与[画卷](gallery/四时花窗/hua.jpg)。找到四种鸟后，在画册下方点[保存四联画](gallery/四时花窗/complete.jpg)即可下载。收藏进度保存在当前浏览器。

[图 13 对照与尺度](docs/atlas-77.md) · [游戏实景](gallery/四时花窗/) · [四时花窗原画](originals/paintings/四时花窗.png)

![从长春仙馆岸边看桥亭与双鹤](gallery/松鹤题笺/shore.jpg)

### 依图重构 · 长春仙馆

**从一座桥走到另一座桥**　在[九洲分图](gallery/松鹤题笺/atlas.jpg)下沿选「长春仙馆」，从南门外沿中路向前走。穿过[松石庭](gallery/松鹤题笺/court.jpg)和正馆，从[月洞门](gallery/松鹤题笺/moon.jpg)里能看见水上的亭子。出门沿石径走，桥头右侧的蒲草间有[一对丹顶鹤](gallery/松鹤题笺/cranes.jpg)。从南门外走到[桥亭](gallery/松鹤题笺/bridge.jpg)约需 50 秒游戏时间。过桥后沿柳树下的石路右转，就是茹古涵今的朱栏木桥。

**走进两侧院子**　从正馆前的十字路向西或向东穿廊，能进静松堂和照花堂。沿[折廊](gallery/松鹤题笺/walk.jpg)回到前院，顺石径绕到两座小轩南面，走进听桐斋或涵芳斋，在[月窗](gallery/松鹤题笺/window.jpg)前看竹。院门、屋门和桥亭都可直接步行通过。

**题一张松鹤笺**　在正馆[西案](gallery/松鹤题笺/desk.jpg)前停步，或从「游园活动 → 湖山游赏」[第五页](gallery/松鹤题笺/catalog.jpg)选「松鹤题笺」，向前走到案边。选题字、印文和印色，点画面落印，再点一次可换位置。[保存画笺](gallery/松鹤题笺/stamped.jpg)会导出 1536 × 1024 的 PNG 图片。走开时自动收起，**Esc** 暂收，**E** 重看。再来时案头画笺会保留上一次的题字和落印位置。

[图 12 对照与尺度](docs/atlas-77.md) · [游戏实景](gallery/松鹤题笺/) · [松鹤题笺原画](originals/paintings/松鹤题笺.png)

![从花间长廊看重檐书阁](gallery/书阁缀卷/court.jpg)

### 依图重构 · 茹古涵今

**从南岸登阁**　在九洲分图选「茹古涵今」，沿[朱栏木桥](gallery/书阁缀卷/bridge.jpg)向前过南门，穿过[花间长廊](gallery/书阁缀卷/walk.jpg)。正对你的是重檐书阁，透过[前后两道门](gallery/书阁缀卷/room.jpg)能看见北墙的圆窗。穿过正堂，走到[窗前](gallery/书阁缀卷/window.jpg)向左转，上四十级[木梯](gallery/书阁缀卷/stairs.jpg)。在顶端往左转，沿[回廊](gallery/书阁缀卷/upper.jpg)折回，到楼上正门再往右转。进屋绕过书案，往南走到[栏边](gallery/书阁缀卷/view.jpg)可以俯看前院。

**修画与藏画**　想直接从楼梯脚下起步，可以在「游园活动 → 湖山游赏」[第五页](gallery/书阁缀卷/catalog.jpg)选「书阁缀卷」。登楼后在[书案](gallery/书阁缀卷/desk.jpg)前停一下，散页就会展开。点两段交换位置，松瀑靠左、柳舟靠右，顺着山脊和水岸[接回五段长卷](gallery/书阁缀卷/solved.jpg)。走开自动收起，**Esc** 暂收，**E** 重看。浏览器记住已经拼好的部分，完成后可保存画卷，重排也保留收藏资格。

**顺路看两边**　沿正院横路可分别穿过西书斋和东书斋。沿长廊向两端走，顺石径绕到南面，可以进松风轩、花影轩，从[月窗](gallery/书阁缀卷/moon.jpg)看竹影。窗下没有进出按钮。

[图 11 对照与尺度](docs/atlas-77.md) · [游戏实景](gallery/书阁缀卷/) · [书阁缀卷原画](originals/paintings/书阁缀卷.png)

![从观鱼池西岸望向东亭](gallery/鱼乐观澜/pool.jpg)

### 依图重构 · 坦坦荡荡

**从石桥看进去**　在九洲分图选「坦坦荡荡」，按 **W** 走过[石拱桥](gallery/鱼乐观澜/bridge.jpg)，穿过两棵花树和[南廊](gallery/鱼乐观澜/gate.jpg)，沿正殿中间直走，从[北门](gallery/鱼乐观澜/room.jpg)出来就是鱼池。从桥南走到池边，普通步速约需 30 秒游戏时间。沿横路还能走进西边的[听水轩](gallery/鱼乐观澜/qin.jpg)和东边的[临渊斋](gallery/鱼乐观澜/fan.jpg)。两屋与正殿之间各有一条[通往水亭的小路](gallery/鱼乐观澜/lane.jpg)。

**看鱼，收画**　也可以在「游园活动 → 湖山游赏」[第五页](gallery/鱼乐观澜/catalog.jpg)选「鱼乐观澜」，直接从南廊前起步。走到池边，面向水面，用 **A / D** 沿岸走。在三块不同颜色的[花砖](gallery/鱼乐观澜/landing.jpg)上各停一会儿，看朱鳞、丹顶和墨金游近。三种鱼没有先后顺序。返回正殿，靠近西侧的[画案](gallery/鱼乐观澜/table.jpg)就能赏画，见齐三种鱼还能[保存画卷](gallery/鱼乐观澜/album.jpg)。走开自动收起，**Esc** 暂收，**E** 重看。观鱼记录存在当前浏览器里。

[图 10 对照与尺度](docs/atlas-77.md) · [游戏实景](gallery/鱼乐观澜/) · [鱼乐观澜原画](originals/paintings/鱼乐观澜.png)

![从春馆南廊看杏花与菜畦](gallery/杏畦引水/passage.jpg)

### 依图重构 · 杏花春馆

**穿堂走到听泉别院**　在九洲分图选「杏花春馆」，正对[南廊新开的门洞](gallery/杏畦引水/entry.jpg)。按 **W** 穿廊，经过杏树，进入[正屋](gallery/杏畦引水/room.jpg)。走到左手边的书案可看整幅《杏村小景》。从后门出去，杏树前向左拐，沿[短石径](gallery/杏畦引水/alley.jpg)走到[听泉别院门前](gallery/杏畦引水/spring.jpg)。南廊另一处开口通往菜畦。走过小木桥，到藤棚下歇脚，回来可以走另一条田埂。

**给三排菜畦引水**　从院中横路往西，或在「游园活动 → 湖山游赏」[第四页](gallery/杏畦引水/catalog.jpg)选「杏畦引水」。向前走进[分水斋](gallery/杏畦引水/west.jpg)，靠近月窗前的木案，停步就能[转动木片](gallery/杏畦引水/start.jpg)。从左侧的泉眼接到右侧三个出口，有水的渠会变蓝。走开收起，**Esc** 暂收，**E** 重看。回到[田边](gallery/杏畦引水/water.jpg)能看见刚刚接通的水路。三排都接通后可以[保存画卷](gallery/杏畦引水/done.jpg)。布渠进度保存在当前浏览器，重新布渠后仍可收藏画卷。

[图 09 对照与尺寸](docs/atlas-77.md) · [游戏实景](gallery/杏畦引水/) · [杏畦引水原画](originals/paintings/杏畦引水.png)

![上下天光临湖重楼和两翼曲廊](gallery/天光寻影/shore.jpg)

### 依图重构 · 上下天光

**登楼寻影**　打开「游园活动 → 湖山游赏」[第四页](gallery/天光寻影/catalog.jpg)的「天光寻影」。从柳径按 **W** 走上[木梯](gallery/天光寻影/stairs.jpg)，走到[画屏](gallery/天光寻影/screen.jpg)前停步。《天光寻影》会自行展开。移动鼠标可以[放大画中细节](gallery/天光寻影/lens.jpg)，依照下方题签，点出小舟、白鹭、水中楼脊和粉荷。四景找齐后可[保存画卷](gallery/天光寻影/solved.jpg)。点过的题签保存在当前浏览器。**Esc** 收卷，**E** 重看，走开自动收起。沿画屏左边的敞口进[二层厅](gallery/天光寻影/upper.jpg)，可以走到[白石栏](gallery/天光寻影/balcony.jpg)前看湖。

**走一圈水廊**　从九洲分图选「上下天光」，起点正对[水厅](gallery/天光寻影/axis.jpg)。沿中路穿堂，直行下六级短阶是[临水平台](gallery/天光寻影/landing.jpg)，夏季可以低头看[荷花](gallery/天光寻影/lotus.jpg)。在短阶上方往西走会经过[牌楼](gallery/天光寻影/gate.jpg)，往东走会经过[水亭](gallery/天光寻影/kiosk.jpg)。两边都可以沿折廊回到岸上，经横向石径走回正门。

[图 08 依据、尺寸与局限](docs/atlas-77.md) · [本期游戏实景](gallery/天光寻影/) · [原创画卷](originals/paintings/天光寻影.png)

![绕过碧桐书院长案看向另一间](gallery/桐院听雨/width.jpg)

### 慢走入院 · 碧桐书院

**试走三进**　在「游园活动 → 湖山游赏」里选「碧桐书院」，沿中路按 **W** 进屋。过门槛后向左走，绕到[书案背后](gallery/桐院听雨/behind.jpg)，回头可以看见另一间。摘句、拓叶、装订都在原来的位置。[前后门之间](gallery/桐院听雨/room.jpg)普通步行约需 4.7 秒。想赶路可以按住 **Shift**。

**去西庭听雨**　从第一进院子向左穿过[侧廊](gallery/桐院听雨/cross.jpg)，也可以从湖山游赏[第四页](gallery/桐院听雨/catalog.jpg)选「桐院听雨」。从南岸沿[木桥](gallery/桐院听雨/river.jpg)直行，穿过[桐荫门](gallery/桐院听雨/porch.jpg)，到横路向左走几步，对准[听桐轩](gallery/桐院听雨/study.jpg)的敞门。走到青瓷盂前停步，[听雨画](gallery/桐院听雨/mix.jpg)会自然展开。点桐叶、檐水和瓷盂可分别调到静、轻或浓，选择会保存在当前浏览器。听不到时可检查手记里的声音开关。走远即收，**Esc** 收起，**E** 重看。

**后续建模按新的步行比例校准**　[步行设置](src/core/stroll.js)统一控制身量、视点、步速和碰撞。人物及步行视点取旧值的 80%，室外普通步速 2.16，识别到室内时 1.34，按住 Shift 为 5.45，单位为游戏长度单位每秒。骑马、行船、游泳与飞览保留原速。新屋用默认人物实走，检查能否从书案背面绕行、能否看清案面和院景，记录过门时间。此前各期数据为当时的测量值。详见[图 06 对照与取舍](docs/atlas-77.md)和[本期实景](gallery/桐院听雨/)。

![天然图画西岸的长阶和双层楼廊](gallery/西楼四时/shore.jpg)

### 依图重构 · 天然图画

从「游园活动 → 湖山游赏」的[第四页](gallery/西楼四时/catalog.jpg)选「西楼四时」，起点就在[长阶](gallery/西楼四时/stair.jpg)下。按 **W** 登楼。一路沿[廊心](gallery/西楼四时/upper.jpg)走，左边可以[看湖](gallery/西楼四时/lake.jpg)，右边挂着[四幅花鸟画](gallery/西楼四时/panel.jpg)。走到画前，按 **D** 靠近右侧，停步就能细看。走开即收画，**Esc** 暂收，**E** 重看。看齐春夏秋冬以后，画旁出现「保存四屏」，可以把整幅原创画存到电脑。四幅顺序不限，已赏记录随当前浏览器保存。

[杏岸双燕](gallery/西楼四时/swallow.jpg)　·　[荷梗栖翠](gallery/西楼四时/kingfisher.jpg)　·　[枫汀晚照](gallery/西楼四时/ducks.jpg)　·　[雪里闻鹤](gallery/西楼四时/crane.jpg)　·　[四屏原画](originals/paintings/西楼四时.png)

也可以从「天然图画」的旧入口出发。面朝正殿，后退几步到[汀桥](gallery/西楼四时/bridge.jpg)，沿池北的小路向西就能找到楼梯。想走[下层水廊](gallery/西楼四时/lower.jpg)，从听松轩门前向西穿过两根朱柱即可。南北两端各有一处侧门。原有正殿与两轩的「收景」照常使用。

[改造前后、游戏尺度与原画依据](docs/atlas-77.md#05-天然图画--西楼与南汀)　·　[松石小岛](gallery/西楼四时/islet.jpg)　·　[夏荷](gallery/西楼四时/summer.jpg)　·　[秋色](gallery/西楼四时/autumn.jpg)　·　[冬雪](gallery/西楼四时/winter.jpg)　·　[入夜](gallery/西楼四时/night.jpg)

![穿月门望向花月轩与案后圆窗](gallery/花月长卷/gate.jpg)

### 依图重构 · 镂月开云

从「游园活动 → 湖山游赏」翻到[第三页](gallery/花月长卷/catalog.jpg)，选「花月长卷」。按 **W** 穿月门，走上石阶到[画案](gallery/花月长卷/desk.jpg)前，松开方向键稍停即可展卷。向右拖画或滚轮向下，从[朱桥待月](gallery/花月长卷/bridge.jpg)读到[松下看花](gallery/花月长卷/pine.jpg)，最后看[一窗湖山](gallery/花月长卷/window.jpg)。走开即合卷，也可以按 **Esc** 合卷，留在案前按 **E** 再看。三段赏阅进度单独保存在当前浏览器中。

沿原路退到石阶下，往西穿过侧门即可登上折廊。向北绕到临湖亭，往南穿过[镂月开云正殿](gallery/花月长卷/hall.jpg)。也可从「镂月寻芳」沿旧路看花、描香篆，再从正殿后面的折廊向东进院。全程可以自己走。

[春花](gallery/花月长卷/spring.jpg)　·　[夏荫](gallery/花月长卷/summer.jpg)　·　[秋色](gallery/花月长卷/autumn.jpg)　·　[冬雪](gallery/花月长卷/winter.jpg)　·　[院落全景](gallery/花月长卷/overview.jpg)　·　[长卷原画](originals/paintings/花月长卷.png)　·　[图 04 的比例与创作说明](docs/atlas-77.md#04-镂月开云--花庭月洞与折廊)

![穿过勤政殿望向后面三重门](gallery/勤政四札/portal.jpg)

### 依图重构 · 勤政亲贤

从「游园活动 → 湖山游赏」翻到[第二页](gallery/勤政四札/catalog.jpg)，选「勤政四札」。由南门一直向北，穿过勤政殿、无逸斋、岚庭和澄怀堂。走到第二进和第三进之间向西转，可沿[朱柱廊](gallery/勤政四札/walk.jpg)走出[西门](gallery/勤政四札/gate.jpg)，从[山脚的小路](gallery/勤政四札/hill.jpg)回望院墙。

每进的[西案](gallery/勤政四札/desk.jpg)上各有一封图札，东侧的[书屏](gallery/勤政四札/screen.jpg)题了两个字。靠近稍停即展开，按 **1** 或 **2** 选择批语，也可以用鼠标点选。四个故事都能改批，彼此独立。退开即收起，**Esc** 暂收，**E** 在原处重看。走中路不会打断游览。选择随本机进度保存。

[春日放粮](gallery/勤政四札/spring.jpg)　·　[夏日断桥](gallery/勤政四札/summer.jpg)　·　[秋日叠石](gallery/勤政四札/autumn.jpg)　·　[冬日护书](gallery/勤政四札/winter.jpg)　·　[四景原画](originals/paintings/勤政四札.png)

四进院落的布局取意于图录 02。后几进的命名、四份奏札和处理结果为游戏创作。[比例校正与依据](docs/atlas-77.md)　·　[改造前](gallery/勤政四札/before.jpg)　·　[改造后](gallery/勤政四札/after.jpg)　·　[灯下长廊](gallery/勤政四札/night.jpg)

![前湖兰舟与隔岸的九洲清晏](gallery/前湖晚渡/boat.jpg)

### 依图重构 · 前湖晚渡

在「游园活动 → 湖山游赏」翻到[第二页](gallery/前湖晚渡/guide.jpg)，选「前湖晚渡」。从[南岸石径](gallery/前湖晚渡/approach.jpg)沿路向北走，穿过两盏石灯，直接踏上船板。按 **E** 或点「舟行九洲」开船。航行时能拖动视角，也能在篷下走动。[靠岸](gallery/前湖晚渡/northGate.jpg)后继续向前，沿[花树间的石径](gallery/前湖晚渡/landing.jpg)进圆明园殿，再穿奉三无私和九洲清晏到[后湖观景台](gallery/前湖晚渡/rear.jpg)。

从「一卷九洲」出发也可以转身往回走。船停在对岸时，走到石埠尽头按 **E** 唤舟。走离渡口，提示自动收起。前湖与后湖各有自己的岸线，不必切换地图。

[从船篷看前殿](gallery/前湖晚渡/canopy.jpg)　·　[暮色行舟](gallery/前湖晚渡/sunset.jpg)　·　[两岸俯瞰](gallery/前湖晚渡/lake.jpg)　·　[冬夜石灯](gallery/前湖晚渡/night.jpg)　·　[活动原画](originals/paintings/前湖晚渡.png)　·　[图录依据与尺寸](docs/atlas-77.md)

![从御路看大宫门、石阶与檐下彩画](gallery/重门春晓/gate.jpg)

### 依图重构 · 重门春晓

从「游园活动 → 风雅手作 → 重门春晓」到大宫门外，也可以自己走来。进门后，西边是[舆图馆](gallery/重门春晓/west.jpg)，东边是[木作馆](gallery/重门春晓/timber.jpg)。两座配殿前后都能进出。到北案前按 E 或轻点，西案上会[亮起御路](gallery/重门春晓/light.jpg)，东案上的大宫门会[分层展开](gallery/重门春晓/layers.jpg)。再按一次或走远，模型就复原。沿中路过[石桥](gallery/重门春晓/bridge.jpg)，穿二宫门，可以走到[正大光明](gallery/重门春晓/hall.jpg)。

对照图录 01、61、62、68，先修正大宫门屋面高度，保留原门洞和台阶。两馆陈设与互动为游戏创作。[查看比例与依据](docs/atlas-77.md)　·　[游园实景](gallery/重门春晓/)　·　[重门春晓原画](originals/paintings/重门春晓.png)

![从后湖北岸的石灯间望向慈云普护，两侧海棠正开](gallery/慈云普护/spring.jpg)

### 依图重构 · 慈云普护

[全园 77 幅对照记录](docs/atlas-77.md)列出四十景、西洋楼、建筑复原和历史测绘的图号、现有模型坐标与待核实之处。首轮对照《圆明园四十景图咏》第 22 页的慈云普护，沿用原有岛岸和塔址，调整三重檐瓦色，添上图中塔右的临水楼，西边用木桥通到水汊对岸。[俯看这一带](gallery/慈云普护/full.jpg)。

站在南径面向塔，右转沿石路走，会先经过[紫藤下的小轩](gallery/慈云普护/vine.jpg)，再看见灰瓦压顶的[起伏粉墙](gallery/慈云普护/courts.jpg)。朝右数到第三扇花窗，往前一步，能看见[窗中楼](gallery/慈云普护/window.jpg)。从旁边的小门进去，沿[池面汀步](gallery/慈云普护/court.jpg)走，低头能看到[游鱼](gallery/慈云普护/fish.jpg)。楼里两侧有[靠窗的茶案](gallery/慈云普护/balcony.jpg)，从一层能一直穿到后庭。冬季镜池结冰，入夜能看到[楼窗亮起](gallery/慈云普护/blue.jpg)。临水楼二层目前只做了外观。

从塔前的半月廊北端向西走，跨三折木桥可以抵达西边小洲。在[桥上回望](gallery/慈云普护/bridge.jpg)能看清三层塔，走回来从[池边](gallery/慈云普护/pondWest.jpg)还能看到临水楼和塔的高低关系。门、桥、藤架都能直接步行穿过。

### 登塔听铃

打开「游园活动 → 湖山游赏 → 慈云听铃」，也可以在「舆图 → 九洲清晏 → 九洲分图」选慈云普护。落脚处在后湖北岸，转身几步就到听荷台。往前走，南门里能看见[镶铜边的木梯](gallery/慈云普护/stair.jpg)。从右手边上楼，在小平台折返一次就到二层。再往上一层，向南看[朱栏外的后湖](gallery/慈云普护/lake.jpg)。下楼沿原梯返回，底层绕过木梯两侧就能穿到北门。

| 到哪儿听 | 铃下的景色 |
| --- | --- |
| 一层西侧 · [松风](gallery/慈云普护/pine.jpg) | 青绿背屏托着深铜色的铃 |
| 二层东侧 · [水纹](gallery/慈云普护/water.jpg) | 从灯下看水边的拱桥和春树 |
| 三层西侧 · [云影](gallery/慈云普护/cloud.jpg) | 越过树梢，望见对岸 |

走近时铃自动摇响，开着游戏声音可以听出三种音高。每听一只，一层东墙的[工笔画](gallery/慈云普护/painting.jpg)下就添一方红印。听齐后，在任一铃旁按 **E** 或轻点「三铃合奏」，能听到一段八音小曲。回到画前按 **E** 或点「留存画笺」，可保存带有当季题款的 1620 × 1080 PNG。走开即可收起操作，人物一直留在园中。

从南门下来，沿西侧[半月廊](gallery/慈云普护/gallery.jpg)绕过花坞，过石桥到[听荷台](gallery/慈云普护/lotus.jpg)。换季再回头，可以看到[秋叶衬青瓦](gallery/慈云普护/autumn.jpg)和[冬夜灯影](gallery/慈云普护/night.jpg)。三层塔的折梯、回栏、三铃曲、廊汀、镜池汀步、茶案与[《慈云听铃》原画](originals/paintings/慈云听铃.png)是游戏创作，未作史实复原。

![秋日碧桐书院，梧桐掩映着从东廊通向西廊的石径](gallery/碧桐书院/orange.jpg)

### 碧桐书院 · 在三张书案上做一册书

打开「游园活动 → 湖山游赏 → 碧桐书院」，或从「舆图 → 九洲清晏 → 九洲分图」选碧桐书院。沿南径往北进门，在前殿能透过[重重门扇](gallery/碧桐书院/doors.jpg)看到尽头。走进[梧桐庭](gallery/碧桐书院/leaves.jpg)后可以从中路继续向北，也能转进东西[回廊](gallery/碧桐书院/wing.jpg)，从下一座院子的侧面回来。

在任意一间屋子的西案旁站定，书页就会展开。三项工序没有先后之分。走开自动收起，按 **Esc** 可留在案前看摆设，按 **E** 可再次展开。开启游览引导时，走到书案旁按 **E** 或点工序名。

| 从南往北 | 在西案可以做什么 |
| --- | --- |
| 碧桐书院 | [读诗简](gallery/碧桐书院/brush.jpg)，选「桐影」「雨声」或「书香」。从右往左看淡墨，按顺序点选[四枚诗简](gallery/碧桐书院/thin.jpg) |
| 听雨堂 | 在[浮叶水盂](gallery/碧桐书院/cups.jpg)旁选石绿、朱砂或花青。在叶子上来回擦拓，或点「补拓一处」。转身可见[五折画屏](gallery/碧桐书院/fan.jpg) |
| 藏书斋 | 在[线装册](gallery/碧桐书院/collect.jpg)旁选封面颜色，按金圈提示从上向下[穿过四孔](gallery/碧桐书院/thread.jpg)。能滑动穿线，也能逐孔点按 |

每完成一道工序，书案上会添一方朱印。集齐三方即可在任意西案点「翻看诗册」，保存[诗画跨页](gallery/碧桐书院/spread.png)（1920 × 1152 PNG）。完成的选择随手记保存。重做时，新页完成才会替换旧页。

穿过藏书斋，北庭有[两架竹槽和六角景门](gallery/碧桐书院/north.jpg)。打开游戏声音，走近[青瓷缸](gallery/碧桐书院/copper.jpg)，可听到两种音高的水滴声。[夜里石灯亮起](gallery/碧桐书院/lamps.jpg)，[冬季水面结冰](gallery/碧桐书院/frost.jpg)，滴水声也会停下。

三座殿堂和两侧游廊沿用园区已有模型。听雨堂和藏书斋的题名、梧桐与水景、陈设、三联诗句、简化的装订玩法和[《桐阴书院》工笔画](originals/paintings/桐阴书院.png)是游戏创作，未作史实复原。

![走到天然图画北门，透过汀步看见月门外的春树](assets/images/tian.jpg)

### 天然图画 · 借三景成一卷

从「游园活动 → 湖山游赏 → 天然图画」来到南廊外。也可以从「舆图 → 九洲清晏 → 九洲分图」选天然图画。沿石阶往北走，穿过南廊就是[正殿](gallery/天然图画/south.jpg)。走到[殿中](gallery/天然图画/interior.jpg)，两道门框里渐渐露出远处的月洞门。再往北，沿汀步走过浅池，从月门另一侧回头看。两边都能直接走，不用点进门或离开。

| 走到哪里 | 能看见什么 |
| --- | --- |
| 西边的听松轩 | [琴案](gallery/天然图画/music.jpg)旁有一扇圆窗，松枝横过粉墙，冬天枝头落雪 |
| 天然图画正殿 | 从画案与博古架之间穿过，北庭有[夏荷和游鱼](gallery/天然图画/lotus.jpg)、[秋叶](gallery/天然图画/fall.jpg)和[雪中月门](gallery/天然图画/snow.jpg) |
| 东边的映竹斋 | 青花瓶旁有折扇，圆窗外疏竹随风轻摇 |

在任一间屋子中央停一下，转身选景，按 **E** 或轻点「收景」。画卷截取屏幕正中的方形画面，盖上当季印记。走动、按 **Esc** 或点「收起」即可继续游园。重拍后若更喜欢原来那张，收卷前点「留原景」。三幅可分季拍、任意顺序拍，凑齐后可保存[三景长卷](gallery/天然图画/scroll.png)，也能点选其中一幅单独保存。

取景照留在当前浏览器中，不随手记导出。换设备、清理浏览器数据前，请先保存 PNG。三座建筑沿用原模型位置。两翼题名、开门与圆窗、陈设、松竹和北庭水景都是游园创作。

![从听香斋圆窗望见窗外的牡丹和竹子](gallery/镂月开云/windowlow.jpg)

### 镂月开云 · 隔窗看花，穿廊听水

从「游园活动 → 湖山游赏 → 镂月寻芳」到园路上。也能从舆图选「九洲清晏 → 九洲分图 → 镂月开云」。进门不需要点按钮。

沿[花径](gallery/镂月开云/garden.jpg)绕过湖石，走上[正殿台阶](gallery/镂月开云/front.jpg)。从前门已经能看见[北门外的朱柱](gallery/镂月开云/door.jpg)。想看水就穿堂而过。走到[折廊的拐角](gallery/镂月开云/bend.jpg)，先从两柱之间望见远塔，转过身才看见[湖面的倒影](gallery/镂月开云/shore.jpg)。也可回头看[临水亭](gallery/镂月开云/wide.jpg)和[雪中的回廊](gallery/镂月开云/winter.jpg)。

| 在哪里停一停 | 可以做什么 |
| --- | --- |
| 正殿左手的牡丹花案 | [画页](gallery/镂月开云/closeup.jpg)自动展开。按题意在画里找白牡丹、蝴蝶、石桥和月亮。找不到时点「指点一二」 |
| 西边听香斋的[香炉旁](gallery/镂月开云/scroll.jpg) | 从上方金点开始描[梅花香篆](gallery/镂月开云/tray.jpg)，也可顺时针逐瓣轻点。两处都完成后，可展开[折扇](gallery/镂月开云/keepsake.jpg)并保存 PNG |
| 正殿后面的[临水折廊](gallery/镂月开云/hallway.jpg) | 北行、西折，再向北。到[临湖亭](gallery/镂月开云/still.jpg)才显示小坐选项，起身或走动即可继续 |

两处小游戏没有先后顺序。寻芳每找到一景即保存，香篆描完五瓣后保存。房屋沿用原园区中的两座小筑。听香斋题名、圆窗、花台、陈设、折廊、临湖亭、工笔画及玩法均为游园创作。

### 自由走动

默认用 **WASD**、方向键或[手机左下角摇杆](gallery/镂月开云/phone.jpg)走路，拖动画面转身。走近案台稍停，操作区浮现在原景上。退开就收起。按 **Esc** 可暂时收起，原地按 **E** 可重看。路过时不必停下来。

九洲三殿、正大光明、瑶台画阁和方壶乐堂采用近案操作。敷春堂花案、听雪茶舍茶席、丹青鸢坊画案和买卖街柜台在近处显示可做的事。泡茶、作画和交易需要主动选择，结束后仍在原地。若希望由游戏引路，打开「游园手记」勾选「显示游览引导和带路按钮」。这个偏好只保存在当前浏览器。

![涵光门框住春日的后湖、花树与远塔](gallery/三殿穿行/gate.jpg)

### 一卷九洲 · 穿三殿看后湖

首页点「游园活动 → 风雅手作 → 一卷九洲」。从[南面的园路](gallery/三殿穿行/front.jpg)走上石阶，前殿的门框里露出[下一重殿](gallery/三殿穿行/doors.jpg)。过了后殿，透过涵光门才看清水面。原来的九洲园印留在前殿后的院子里，经过时按 **E** 或在手机点「拓印」。园印与画上的朱印分别记录。

| 地点 | 走到西案前可以做什么 |
| --- | --- |
| 圆明园殿 | 在[笔砚旁](gallery/三殿穿行/desk.jpg)选一幅题签。确认后可直接走开 |
| 奉三无私殿 | 选朱文、白文或圆印。轻点[画中留白](gallery/三殿穿行/seal.jpg)落印，再点可以挪动。回身看[灯下的屏风](gallery/三殿穿行/screen.jpg) |
| 九洲清晏殿 | 在[卷轴前](gallery/三殿穿行/mount.jpg)选绫绢，装裱收藏。可把[成画](gallery/三殿穿行/scroll.jpg)保存为 1680 × 1120 的 PNG |

三步按顺序完成，随时可以回到案前修改。开启引导后点金色按钮引路，走动就能接手。先前的题签、印记和装裱随手记一起保存，旧存档仍可使用。

不做画也能走到水边。向西看[夏日风荷](gallery/三殿穿行/lotus.jpg)，转身看[秋天的来路](gallery/三殿穿行/autumn.jpg)，或回到涵光门看[雪树和远塔](gallery/三殿穿行/snow.jpg)。开启引导并完成画卷后，观景台上还能点「看画卷」重新打开并保存。三座殿堂沿用原园区模型的位置。涵光门、临水平台、陈设、画卷与工序是游戏创作。

![月洞门里的莲池和听泉轩](gallery/九洲游赏/moon.jpg)

### 从月洞门走到听泉轩

从「游园活动 → 湖山游赏 → 听泉别院」进园。入口两层门洞相错，先看见水柱和一点屋檐。穿过花窗之间的月洞门，绕到池侧，可以看见龙首吐水、荷叶和游鱼。沿廊北行，跨上石阶进听泉轩，点「坐看流泉」回望莲池。

在手记开启引导后可点「漫步赏景」。按方向键、WASD、推动摇杆或点「自由走动」都能随时接手。四季切换会改变院内花木。可从[侧廊观水](gallery/九洲游赏/side.jpg)，也可看[轩前台阶](gallery/九洲游赏/porch.jpg)和[回望来路](gallery/九洲游赏/return.jpg)。

**九洲分图**　按 M 打开舆图，选 02 九洲清晏，点景名旁的「九洲分图」。分图提供后湖九景落脚点，可逐景前往或在地面自由行走。别院在杏花春馆以北，单列为支线。原来的十二枚园印与存档仍可用。[看分图](gallery/九洲游赏/atlas.jpg)　·　[手机入口](gallery/九洲游赏/mobile.jpg)

**画阁和乐堂**　可在「游园活动 → 风雅手作」选画阁或乐堂，也可由舆图到达附近。穿过门前的对联，走近案台稍停。

| 建筑 | 正中 | 左侧 | 右侧 |
| --- | --- | --- | --- |
| 蓬岛瑶台 · [瑶台画阁](gallery/九洲游赏/studio.jpg) | 在纸面来回擦印墨线、青绿、朱彩，也能逐版辅助完成 | 选择春夏秋冬的画样 | 翻看[画册](gallery/九洲游赏/print.jpg)，保存成品 PNG |
| 方壶胜境 · [方壶乐堂](gallery/九洲游赏/chimes.jpg) | 跟着发亮的编钟复奏三曲，支持点按和数字键 1 至 4 | [七弦古琴](gallery/九洲游赏/qin.jpg) | [鼓心、鼓边和鼓框](gallery/九洲游赏/drum.jpg) |

**取舍与依据**　九洲九景沿用原三维地形和院落，分图用于游览，方位参照[圆明园遗址公园有关后湖九洲的介绍](https://www.yuanmingyuanpark.cn/ymyyj/yj019/201012/t20101226_229500.html)。听泉别院属于新增创作庭院。画阁和乐堂在园内原有两座殿堂的基础上开门，室内陈设、题名、曲调与套印流程均为游戏创作。图中景点可到达，尚有许多单体建筑只开放外景。

## 已完成的工作

第十三辑之后，游戏继续扩展了九洲分图和可入室的建筑。玩家可以走进殿堂、夜航福海、看四季景色，还能在故事里亲手制灯、画风筝、煮茶。茶舍、人物和任务含原创设计，历史复原程度因场景而异。

| 进度 | 游戏内容 | 主要代码目录 |
| --- | --- | --- |
| 第 1 至 3 辑 | 四时别院、一卷四时、曲院听荷。进殿、听曲、寻画、赏荷与放灯 | [殿堂](src/palaces/)、[荷塘](src/lotus/)、[核心](src/core/) |
| 第 4 至 6 辑 | 灯市奇缘、水法寻踪、四时入画。茶庄赚灯钱、买绢拼灯、喷泉和迷宫、四季留影 | [市集](src/market/)、[西洋楼](src/west/)、[四季](src/seasons/) |
| 第 7 至 9 辑 | 纸鸢春信、丹青鸢坊、御苑生灵。扎鸢、自由绘制、放飞和观察动物 | [纸鸢](src/kite/)、[鸢坊](src/atelier/)、[生灵](src/wildlife/) |
| 第 10 至 12 辑 | 福海夜航、御苑人生、蓬岛寻月。画舫、人物日常与团圆故事、望月阁机关 | [夜航](src/cruise/)、[人物故事](src/life/)、[望月阁](src/moon/) |
| 第 13 辑 | 四时茶约与福海人物笺。选茶、添火、斟茶、四季来客、保存画笺与三维人物查看 | [茶舍](src/tea/)、[人物](src/people/) |
| 平川叠翠 | 山高水长、西侧平川与重楼 | [山岗与通路](src/palaces/gao.js)、[重楼与两厢](src/palaces/gao-tower.js)、[六扇山水](src/palaces/gao-art.js) |
| 桃溪拂雾 | 武陵春色、桃溪与东岭 | [地形与通路](src/palaces/wuling.js)、[桥亭与桃林](src/palaces/wuling-hills.js)、[画卷](src/palaces/wuling-art.js) |
| 四时花窗 | 万方安和、临水回廊与四翼画屏 | [通行与门窗](src/palaces/wan.js)、[水殿与岸路](src/palaces/wan-hall.js)、[赏画寻鸟](src/palaces/wan-art.js) |
| 松鹤题笺 | 长春仙馆、双廊和桥亭 | [通行与尺度](src/palaces/chang.js)、[院落与桥亭](src/palaces/chang-court.js)、[题字落印](src/palaces/chang-card.js) |
| 书阁缀卷 | 茹古涵今、藏书阁、两斋两轩与南桥 | [步行和尺度](src/palaces/ru.js)、[廊桥与重檐](src/palaces/ru-house.js)、[拼画与存档](src/palaces/ru-scroll.js) |
| 鱼乐观澜 | 坦坦荡荡、南廊、双亭与三群游鱼 | [步行、观鱼与存档](src/palaces/tan.js)、[池岸、鱼群与陈设](src/palaces/tan-pool.js) |
| 杏畦引水 | 杏花春馆、分水斋、菜畦和听泉别院之间的石径 | [穿堂与尺度](src/palaces/xing.js)、[屋内和田间](src/palaces/xing-farm.js)、[杏树](src/palaces/xing-trees.js)、[分水图](src/palaces/xing-water.js) |
| 天光寻影 | 临湖重楼、东西折廊、观荷石阶、画中寻景 | [步行路线](src/palaces/sky.js)、[重楼与阶](src/palaces/sky-hall.js)、[曲廊](src/palaces/sky-walk.js)、[寻影](src/palaces/sky-art.js) |
| 桐院听雨 | 南岸桥、穿堂门、西庭、调雨与三进书屋 | [木桥](src/palaces/bitong-bridge.js)、[西庭](src/palaces/bitong-west.js)、[听雨](src/palaces/bitong-sound.js)、[正屋](src/palaces/bitong.js) |
| 西楼四时 | 临水上下廊、长阶、南汀与花鸟四屏 | [西楼](src/palaces/tian-west.js)、[池岸与汀桥](src/palaces/tian-front.js)、[赏画与保存](src/palaces/tian-birds.js) |
| 花月长卷 | 月门、后院、画案读卷、西门通折廊 | [房屋与路径](src/palaces/huayue.js)、[月洞与陈设](src/palaces/huayue-art.js)、[展卷与记录](src/palaces/huayue-scroll.js) |
| 勤政四札 | 四进穿行、廊下看花、西门出山、四案批札 | [通行与比例](src/palaces/qinzheng.js)、[庭院与陈设](src/palaces/qinzheng-art.js)、[奏札与存档](src/palaces/qinzheng-book.js) |
| 前湖晚渡 | 步行登船、唤舟、双向行渡，沿石径接三殿 | [地形与行船](src/palaces/qianhu.js)、[石埠与兰舟](src/palaces/qianhu-art.js) |
| 重门春晓 | 大宫门过桥至正大光明，东西配殿穿行、点亮沙盘、分看梁架 | [行走与展桌](src/palaces/forecourt.js)、[屋面与木构](src/palaces/forecourt-art.js) |
| 慈云听铃 | 两门穿行、折梯登楼、听三铃与合奏、画笺留存、半月廊与听荷台 | [楼内行走](src/palaces/ciyun.js)、[铃与画](src/palaces/ciyun-bells.js)、[水岸](src/palaces/ciyun-shore.js) |
| 碧桐书院 | 三进穿堂、两侧游廊、竹引清泉、摘句、手拓桐叶和四孔装订 | [步行](src/palaces/bitong.js)、[诗册](src/palaces/bitong-book.js)、[绘制与导出](src/palaces/bitong-paper.js) |
| 天然图画 | 南廊、正殿、听松轩、映竹斋、月门小池与三景长卷 | [步行与取景](src/palaces/tian.js)、[庭园](src/palaces/tian-garden.js)、[装裱](src/palaces/tian-scroll.js) |
| 镂月开云 | 牡丹庭、花案寻芳、听香斋、描香篆、收藏画扇、折廊与湖亭 | [游线](src/palaces/peony.js)、[案头操作](src/palaces/peony-album.js)、[自由游览](src/core/stroll.js) |
| 后湖九洲 | 九洲分图、听泉别院、三殿穿行、画卷题签与钤印、湖岸观景。另开放瑶台画阁与方壶乐堂 | [游线](src/palaces/nine.js)、[三殿](src/palaces/axis.js)、[殿内互动](src/palaces/visit.js) |

[福海三人](gallery/四时茶约·实景/02%20福海三人.jpg)的三维人物已调整脸型、眼神、发髻、衣料、肩线和手指。首页选「福海人物笺」，点击「看三维」，可切换人物、拖动旋转、看全身或面容、招手。绘画和游戏中的角色共用服饰、发饰和职业特征。

### 游园活动与三园舆图

[查看舆图](gallery/游园活动/map.jpg)　·　[电脑活动册](gallery/游园活动/guide.jpg)　·　[手机竖屏](gallery/游园活动/mobile.jpg)

首页点「游园活动」可直接选玩法。入园后用 **M** 或屏幕上的舆图按钮打开地图，右上角也有「游园活动」。点一幅画即可开始。看完想继续找路时，点「返回舆图」、点窗口外或按 **Esc**、**M**，原来选中的景点和路线会保留。再按一次 **M** 返回园中。

| 分类 | 收录内容 |
| --- | --- |
| 园中故事 | 四时茶约、御苑人生、纸鸢春信、福海人物笺 |
| 湖山游赏 | 慈云听铃、碧桐书院、天然图画、镂月寻芳、前湖晚渡、勤政四札、听泉别院、福海夜航、曲院听荷、御苑生灵、四时入画、花月长卷、西楼四时、桐院听雨、天光寻影、杏畦引水 |
| 风雅手作 | 重门春晓、一卷九洲、瑶台画阁、方壶乐堂、灯市奇缘、丹青鸢坊、四时别院、入殿寻画 |
| 解谜挑战 | 蓬岛寻月、水法寻踪、福海竞渡、宫门传画 |

舆图保留十二景、景点说明、设为目标与前往此景。首页保留入园、活动册及茶约和人物笺两个快捷入口。活动册在手机竖屏每行两幅，横屏及电脑通常每行四幅。选过的分类在本次打开游戏期间保留。

### 迁移记录

迁移前，每次要从旧网页出发，逐辑运行脚本，再上传一整份内嵌全部资源的 HTML。现在页面、样式、场景逻辑和原始素材可分别提交。游戏以静态文件发布，网站更新无需先制作离线版。保留了原网址、游戏存档键和原有 Git 提交历史。

| 位置 | 内容和用途 |
| --- | --- |
| [index.html](index.html) | 首页、游戏界面和脚本加载顺序 |
| [guide.js](src/core/guide.js) 与 [guide.css](styles/guide.css) | 游园活动分类、分页、插画和舆图布局 |
| [src/](src/) 与 [styles/](styles/) | 分场景的 JavaScript、程序化模型和样式。Three.js 在 [src/vendor/](src/vendor/) |
| [assets/world/park.bin](assets/world/park.bin) | 旧版内嵌的园林数据，保留 gzip 压缩。解压后与原始世界数据一致 |
| [assets/images/](assets/images/) 与 [assets/fonts/](assets/fonts/) | 地表、纸张、封面、人物、店铺、茶材、锦缎和 20 个书法字体分片 |
| [originals/](originals/) | 人物、锦缎、活动插画等原画图集与独立 Blender 工程。游戏启动时不下载这些文件 |
| [gallery/](gallery/) | 按篇章保存的项目实景、界面预览与纪念图。个人游园留影不在仓库内 |
| [archive/](archive/) | 初版与 13 辑旧版的提交编号和校验值、迁移前的源码及构建脚本归档。日常开发使用当前目录结构 |
| [tools/](tools/) | 离线打包和浏览器冒烟测试。字体与 Three.js 许可见 [第三方声明](THIRD-PARTY-NOTICES.txt) |

## 以后如何开发

### 1. 取回需要的文件

磁盘空间较小时，可以在一个空闲目录下执行以下命令。它只取最近的版本，按需下载网页开发用的文件，保留根目录下的说明和首页。

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/fengju23/yuanmingyuan-travel.git
cd yuanmingyuan-travel
git sparse-checkout set src styles assets tools docs
git status -sb
```

已有工作副本时先检查 `git status`，确认自己的修改已保存，再执行 `git pull --ff-only`。需要查看原画时执行 `git sparse-checkout add originals/paintings`。需要建模时再取 `originals/blender`。

### 2. 找到要改的内容

**下一步先走一遍园路。** 选一处九洲院落，记录从水岸、门洞、转角及入室后回望的视线。每次先完善一个空间的外檐、门窗、陈设和游玩内容。保留现有湖岸及院落位置，核对出入口与印章的通路。

- [分图与景点](src/palaces/atlas.js) 负责游览示意，[路线](src/palaces/nine.js) 里的 stops 对应九景与别院三维落点，walk 定义位置和视线。地面单位为米，向北走时 Z 减小。增加观景点时检查传送和徒步两条路径。
- [自由漫游](src/core/stroll.js) 处理近案停留、移动收起、手记偏好和入门镜头。新建筑先在原地接通行走面与门洞。让桌案、花木和人物在靠近前就可见。导航、跨景跳转和自动带路只在玩家主动选择后出现。不能用强制入场和出门传送代替正常步行。
- [图录 02](docs/atlas-77.md) 的四进尺寸见 `qinSizes`。四座主屋与八座厢房各有自己的放置矩阵，其余共享同一模型的建筑保持原样。改动前后要同步检查包围盒、门洞、门扇、碰撞和桌面。前湖与勤政亲贤共用[静态几何合并函数](src/palaces/garden-craft.js)。
- [图录 01、61、62、68](docs/atlas-77.md) 的比例检查可用 `python tools/measure_park.py`。也可给出模型组和实例号，如 `python tools/measure_park.py 0/6 7/3`。读数包含原模型的挑檐和台基，另加的灯具、树木等不计。改动运行时变形时须同步量尺逻辑。
- [图录 07](docs/atlas-77.md) 的[粉墙](src/palaces/ciyun-wall.js)、[藤架](src/palaces/ciyun-vines.js)、[池面](src/palaces/ciyun-pool.js)、[临水楼](src/palaces/ciyun-pavilion.js)及[木桥](src/palaces/ciyun-bridge.js)以塔心为水平原点，使用米制坐标。复测从南门沿 X=14 穿过汀步到北阶，从 X=5.24 穿过藤架，从 Z=11.49 往返西洲，并从 Z=8.72 走出东门。改图时检查桥端与旧岸、窗格与楼、踏石与实际脚底的对应关系。
- [慈云普护](src/palaces/ciyun.js) 以 (-640.14, 0.065991, -205.86) 为楼心，比例为 0.759。[开门与回栏](src/palaces/ciyun-shell.js) 单独处理第 27 组的 0 号楼，保留另外五座楼。[折梯](src/palaces/ciyun-stair.js) 的三层楼面高度为 1.29、8.31、14.94，半层平台高度为 4.8、11.625，均为楼内坐标。四段梯共 56 级，行走时根据上一步脚底高度判定当前梯段。[岸边](src/palaces/ciyun-shore.js) 按世界坐标的米制尺度搭建。[三铃与画笺](src/palaces/ciyun-bells.js) 的进度存入浏览器 `YuanMing.ciyun.1` 和手记 `palace.ciyun.heard`，低三位分别代表松风、水纹和云影。旧存档可缺省。改动后要双向走过两个转身平台，检查俯看天井、步行穿过南北门、退开收起、刷新重听与画笺导出。
- [碧桐书院](src/palaces/bitong.js) 以中进中心 (-549.9, -200.22) 为原点，前后两进各相距 14 米。第 13 组 33、34、37、38 号游廊在两院石径交汇处留出入口。两进间的[梧桐](src/palaces/bitong-trees.js)、[陈设](src/palaces/bitong-interiors.js)和[北庭](src/palaces/bitong-rain.js)按距离加载。三张书案的操作使用同一张[工笔画](assets/images/bitong.jpg)与[交互样式](styles/bitong.css)。完成后写入浏览器 `YuanMing.bitong.1` 和手记的 `palace.bitong`。旧存档可不含此项。
- [天然图画](src/palaces/tian.js) 以正殿中心 (-524.52, -94.74) 为原点，两翼按原矩阵旋转。第 13 组的 30 号[游廊](src/palaces/tian-passage.js) 在正对台阶的一跨卸去南北两段栏杆。[室内](src/palaces/tian-interiors.js)、[松石](src/palaces/tian-pine.js)与北庭在靠近时才创建。取景照按房屋存入浏览器的 `YuanMing.tianViews.1.0` 至 `YuanMing.tianViews.1.2`，保留各自季节。切换房屋和地图时检查画卷收起、旧景恢复与移动端的[取景样式](styles/tian.css)。
- [小筑门窗](src/palaces/peony-doors.js) 处理园区第 8 组的第 38、39 号实例（镂月开云）和第 40、41 号实例（天然图画）。[室内](src/palaces/peony-interiors.js) 随原房屋缩放和旋转。[牡丹](src/palaces/peony-beds.js)、[疏竹](src/palaces/peony-bamboo.js)、[花径与蝶](src/palaces/peony-path.js) 从世界坐标放置。[折廊](src/palaces/peony-gallery.js) 以 (-530.19, 0, 25) 为南端原点，沿两处转折到临湖亭。更换地形时检查台阶、转角、大门中线和窗外视线。
- [原画](originals/paintings/镂月寻芳.png) 对应的[网页图](assets/images/peony.jpg) 供挂画、活动册、寻芳和扇面共用。寻芳点位按 1536 × 1024 映射。[香篆](src/palaces/peony-incense.js) 使用独立 1024 × 768 画布。浏览器键为 `YuanMing.louyue.1`，导入导出使用 `palace.peony`，旧手记可以不含这个字段。
- [三殿游线](src/palaces/axis.js) 控制步行、台阶与家具碰撞、视角和引路。[中轴殿门](src/palaces/axis-doors.js) 处理园区模型第 7 组的 29、30、31 号实例，天然图画第 34 号实例和碧桐书院第 35、36、37 号实例，[涵光门](src/palaces/axis-lake.js) 在第 23 组原墙上开洞。更换园区模型时须核对网格索引、三个显示精度下的门洞与集市共用实例。[陈设](src/palaces/axis-objects.js) 在各殿局部坐标中摆放，[湖岸](src/palaces/axis-pier.js) 随季节更新荷花。
- [画卷](src/palaces/axis-scroll.js) 与活动封面、殿内挂画共用[网页图](assets/images/axis.jpg)。[《九洲春晓》原画](originals/paintings/九洲春晓.png)单独归档。只有确认后才记录进度，浏览器键为 `YuanMing.axisScroll.1`，手记中通过 `palace.save().axis` 导出。画卷界面使用[独立样式](styles/axis-scroll.css)。
- [听泉别院](src/palaces/listening.js) 用局部坐标组织场景，世界中心为 (-851, 0.52, -197)。[瓦顶](src/palaces/roofs.js)、[泉池](src/palaces/watercourt.js)和[花木](src/palaces/planting.js)单独建模。新构件需同步登记碰撞边界。基础世界的树木按院墙范围避让。
- [开门](src/palaces/architecture.js) 按原始实例变换获取每座殿的三个轴向比例，保留封闭原型。其他原型须先核对门板网格。新增殿堂先检查柱网、台阶和行走面，再修改[室内摆设](src/palaces/studio.js)和[通行、交互与存档](src/palaces/visit.js)。
- [套印](src/palaces/printing.js) 共用[四季原画](originals/paintings/山水四印.png)的网页版本。[乐器](src/palaces/chimes.js)负责造型与摆动，[演奏](src/palaces/ensemble.js)负责音色、曲谱和输入。测试时确认印版进度、已学曲目以及旧存档可恢复。

**新增玩法统一放进活动册。** 首页和舆图的可见按钮数量保持不变。每个分类每页至多四项，第五项起自动显示翻页按钮。接入新玩法时按以下顺序检查。

1. 在 [index.html](index.html) 的隐藏区域 `#guideActions` 放启动按钮，由对应场景的初始化函数绑定。首页进入时要解锁声音，舆图进入时要能退出原场景。两者共用逻辑时可以只用一个按钮。
2. 在 [guide.js](src/core/guide.js) 的 `sections` 中选择分类，依次填入名称、玩法短句、插画编号或样式类名、首页启动按钮 ID、可选的舆图启动按钮 ID。保留原有 ID，避免破坏其他场景跳转。
3. [首批十六幅插画](assets/images/activities.jpg) 从左到右、从上到下编号 0 至 15。新图可在 [guide.css](styles/guide.css) 用 `#guideList i.类名::before` 指定单幅背景图及居中裁切方式。保存网页图到 `assets/images/`，[原画](originals/paintings/游园活动.png) 等源文件归入 `originals/paintings/`。
4. 从首页、舆图分别进入新玩法并退出。以电脑端键盘和鼠标操作验收，检查翻页、返回后所选景点和旧存档。

- **人物**　阿棠面部在 [tang-face.js](src/people/tang-face.js)，阿蘅和祝伯面部在 [family-faces.js](src/people/family-faces.js)。手型在 [hands.js](src/people/hands.js)，人物查看器在 [viewer.js](src/people/viewer.js)，人物笺在 [album.js](src/people/album.js)。修改后同时看近景、侧面、背面、走动、挥手和握物。
- **小游戏**　例如改煮茶手感，先看 [tea/story.js](src/tea/story.js) 中的分季目标、按住和松手逻辑。改茶壶造型则看 [tea/teapot.js](src/tea/teapot.js)。入口文字和按钮布局见 [活动册](src/core/guide.js) 与 [界面样式](styles/guide.css)。
- **新美术**　适合细看的角色、店铺、花灯、书信和任务插画可用生图模型创作。延续中式工笔设色，保留原画和网页使用的小图。纹样要跟随玩家的选择，风筝上仍能手绘，场景和可操作物件仍用三维模型。图片路径在 [core/art.js](src/core/art.js) 等相应引用处修改。
- **建模**　压缩包内有 `圆明三园.blend`、建模底稿、说明和渲染图。它是独立的 Blender 工程。改动后要另行导出并对接网页中的几何或贴图，压缩包不会自动重建 `park.bin`。
- **新场景**　在 `src/` 下按主题建立目录。按依赖顺序把普通脚本以 `<script defer src="src/目录/文件.js"></script>` 加入首页，放在 [boot.js](src/core/boot.js) 前面。现有脚本共享作用域，函数和变量名应避免冲突。进入场景、退出、镜头、触屏和存档都要接通，新增存档字段给旧进度提供默认值。

### 3. 本地预览和验证

在仓库根目录运行下面命令，浏览器访问 [本机预览](http://127.0.0.1:8000/)。Windows 若使用 Python 启动器，可把 `python` 换为 `py`。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

网页启动时若必需的脚本下载失败，在浏览器允许会话存储时会自动重新载入一次。若仍失败，可检查网络后点「重新载入」。离线单页不经过这一步。

开发版需要通过 HTTP 读取园林数据。想双击打开游戏时，运行以下命令，用浏览器打开生成的 `dist/index.html`。只需 Python 3.10 或更新版本，打包使用标准库。新资源使用 `assets/` 下的明确文件路径，新增文件格式或动态拼接地址时同步更新 [offline.py](tools/offline.py)。

```sh
python tools/offline.py
```

自动检查需要 Chrome、Edge 或 Chromium，以及 Python 的 `websocket-client`。浏览器不在默认位置时，可在测试命令后添加 `--browser "浏览器可执行文件路径"`。

```sh
python -m pip install websocket-client
python tools/smoke.py
python tools/smoke.py --offline
```

测试会使用临时浏览器资料，检查启动、资源、活动翻页、从园路步行进入茶舍、大宫门过桥穿二宫门到前庭、慈云普护沿南径进门和上下首段木梯、碧桐书院过桥穿门到西庭、穿三进到北庭、上下天光登楼寻影并下楼复查存档、杏花春馆进西厢引水并重开检查、坦坦荡荡观鱼、茹古涵今缀卷、长春仙馆钤印、万方安和寻鸟、武陵春色过桥入馆拂雾、山高水长登楼拼画与存档、天然图画穿堂收景、西楼登阶看画和进度保存、自由与引导模式切换、镂月开云寻芳、花月轩进门与展卷合卷、步行穿三殿到后湖、题签与重访、九洲分图、别院漫步、人物切换、前湖登船与启航、勤政亲贤四进穿行、选茶和刷新后存档。还要实际玩一遍改动过的任务，检查旧进度和跨场景切换。默认只测试电脑端。原有触屏操作保留，旧的布局检查可选加 `--phones`。

### 4. 提交与上线

以下示例只提交茶舍玩法和样式。按本次改动选择文件，新加的素材也要加入 Git。

```sh
git status --short
git add -- src/tea/story.js styles/tea.css
git diff --cached --stat
git diff --cached --check
git commit -m "调整茶舍斟茶手感与桌面布局"
git push origin main
git rev-parse HEAD
```

若推送被拒绝，先获取并核对远端更新，合并后重新测试。保留双方工作，避免强制覆盖。发布后打开 [线上游戏](https://fengju23.github.io/yuanmingyuan-travel/)，确认改动已生效，浏览器没有资源加载错误；核对线上文件和刚推送的版本。缓存未刷新时可在网址后加 `?v=本次提交短号`。

### 5. 恢复和本地清理

- 最近一次改动有问题时，可用 `git revert 提交号` 生成撤销提交，测试之后再推送。浅克隆缺少历史时先执行 `git fetch --unshallow`。
- [版本索引](archive/versions.json) 按中文文件名记录原始网页与 13 辑的提交号和 SHA-256。旧版的单文件网页可以在对应提交中下载。例如 [第十三辑原始离线版](https://raw.githubusercontent.com/fengju23/yuanmingyuan-travel/4d7d149a7cc7348ad61b6314f95fe7fabb414520/index.html)。
- 远端是长期存放位置。每次完成后先确认推送成功、网页可用、未提交文件都已处理，再清理本轮创建的临时工作副本、测试截图和 `dist/`。密钥、浏览器资料、玩家存档与个人留影不进入公开仓库。
