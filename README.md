# 圆明游记 · 开发与维护手册

[打开游戏](https://fengju23.github.io/yuanmingyuan-travel/)　·　[游园实景](gallery/)　·　[人物与锦缎原画](originals/paintings/)　·　[Blender 工程](originals/blender/圆明园_Blender工程.zip)　·　[版本索引](archive/versions.json)

**开发从本仓库的 `main` 分支开始。** 网页直接读取本仓库的源文件。修改后先预览，再提交并推送。GitHub Pages 从 `main` 的根目录发布，游戏网址保持不变。单独在电脑上执行 `git commit` 只会生成本地提交，还要执行 `git push`。

![涵光门框住春日的后湖、花树与远塔](gallery/三殿穿行/gate.jpg)

### 一卷九洲 · 穿三殿看后湖

首页点「游园活动 → 风雅手作 → 一卷九洲」。从[南面的园路](gallery/三殿穿行/front.jpg)走上石阶，前殿的门框里露出[下一重殿](gallery/三殿穿行/doors.jpg)。过了后殿，透过涵光门才看清水面。原来的九洲园印留在前殿后的院子里，经过时按 **E** 或点「拓九洲印」。园印与画上的朱印分别记录。

| 地点 | 走到西案前可以做什么 |
| --- | --- |
| 圆明园殿 | 在[笔砚旁](gallery/三殿穿行/desk.jpg)选一幅题签。确认后点「离席」 |
| 奉三无私殿 | 选朱文、白文或圆印。轻点[画中留白](gallery/三殿穿行/seal.jpg)落印，再点可以挪动。回身看[灯下的屏风](gallery/三殿穿行/screen.jpg) |
| 九洲清晏殿 | 在[卷轴前](gallery/三殿穿行/mount.jpg)选绫绢，装裱收藏。可把[成画](gallery/三殿穿行/scroll.jpg)保存为 1680 × 1120 的 PNG |

可以自己走，也可点画面下方的金色按钮引路。按方向键、WASD、推动摇杆或点「停步自游」可随时接手。到案前按 **E** 或点工序名，做过的步骤可以再改。先前的题签、印记和装裱随手记一起保存，旧存档仍可使用。

不做画也能走到水边。向西看[夏日风荷](gallery/三殿穿行/lotus.jpg)，转身看[秋天的来路](gallery/三殿穿行/autumn.jpg)，或回到涵光门看[雪树和远塔](gallery/三殿穿行/snow.jpg)。画卷完成后，观景台上还能点「看画卷」重新打开并保存。三座殿堂沿用原园区模型的位置。涵光门、临水平台、陈设、画卷与工序是游戏创作。

![月洞门里的莲池和听泉轩](gallery/九洲游赏/moon.jpg)

### 从月洞门走到听泉轩

从「游园活动 → 湖山游赏 → 听泉别院」进园。入口两层门洞相错，先看见水柱和一点屋檐。穿过花窗之间的月洞门，绕到池侧，可以看见龙首吐水、荷叶和游鱼。沿廊北行，跨上石阶进听泉轩，点「坐看流泉」回望莲池。

想让镜头带路就点「漫步赏景」。按方向键、WASD、推动摇杆或点「自由走动」都能随时接手。四季切换会改变院内花木。可从[侧廊观水](gallery/九洲游赏/side.jpg)，也可看[轩前台阶](gallery/九洲游赏/porch.jpg)和[回望来路](gallery/九洲游赏/return.jpg)。

**九洲分图**　按 M 打开舆图，选 02 九洲清晏，点景名旁的「九洲分图」。分图提供后湖九景落脚点，可逐景前往或在地面自由行走。别院在杏花春馆以北，单列为支线。原来的十二枚园印与存档仍可用。[看分图](gallery/九洲游赏/atlas.jpg)　·　[手机入口](gallery/九洲游赏/mobile.jpg)

**两座新开放的殿堂**　从「游园活动 → 风雅手作」选画阁或乐堂，也可以从舆图传送到景点后自己步行入殿。正门两侧悬有对联，走近案台按 E，或点下方金色按钮。两个场景之间可以直接往来。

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
| 后湖九洲 | 九洲分图、听泉别院、三殿穿行、画卷题签与钤印、湖岸观景。另开放瑶台画阁与方壶乐堂 | [游线](src/palaces/nine.js)、[三殿](src/palaces/axis.js)、[殿内互动](src/palaces/visit.js) |

[福海三人](gallery/四时茶约·实景/02%20福海三人.jpg)的三维人物已调整脸型、眼神、发髻、衣料、肩线和手指。首页选「福海人物笺」，点击「看三维」，可切换人物、拖动旋转、看全身或面容、招手。绘画和游戏中的角色共用服饰、发饰和职业特征。

### 游园活动与三园舆图

[查看舆图](gallery/游园活动/map.jpg)　·　[电脑活动册](gallery/游园活动/guide.jpg)　·　[手机竖屏](gallery/游园活动/mobile.jpg)

首页点「游园活动」可直接选玩法。入园后用 **M** 或屏幕上的舆图按钮打开地图，右上角也有「游园活动」。点一幅画即可开始。看完想继续找路时，点「返回舆图」、点窗口外或按 **Esc**、**M**，原来选中的景点和路线会保留。再按一次 **M** 返回园中。

| 分类 | 收录内容 |
| --- | --- |
| 园中故事 | 四时茶约、御苑人生、纸鸢春信、福海人物笺 |
| 湖山游赏 | 听泉别院、福海夜航、曲院听荷、御苑生灵、四时入画 |
| 风雅手作 | 一卷九洲、瑶台画阁、方壶乐堂、灯市奇缘、丹青鸢坊、四时别院、入殿寻画 |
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
git sparse-checkout set src styles assets tools
git status -sb
```

已有工作副本时先检查 `git status`，确认自己的修改已保存，再执行 `git pull --ff-only`。需要查看原画时执行 `git sparse-checkout add originals/paintings`。需要建模时再取 `originals/blender`。

### 2. 找到要改的内容

**下一步先走一遍园路。** 选一处九洲院落，记录从水岸、门洞、转角及入室后回望的视线。每次先完善一个空间的外檐、门窗、陈设和游玩内容。保留现有湖岸及院落位置，核对出入口与印章的通路。

- [分图与景点](src/palaces/atlas.js) 负责游览示意，[路线](src/palaces/nine.js) 里的 stops 对应九景与别院三维落点，walk 定义位置和视线。地面单位为米，向北走时 Z 减小。增加观景点时检查传送和徒步两条路径。
- [三殿游线](src/palaces/axis.js) 控制步行、台阶与家具碰撞、视角和引路。[中轴殿门](src/palaces/axis-doors.js) 只处理园区模型第 7 组的 29、30、31 号实例，[涵光门](src/palaces/axis-lake.js) 在第 23 组原墙上开洞。更换园区模型时须核对网格索引、三个显示精度下的门洞与集市共用实例。[陈设](src/palaces/axis-objects.js) 在各殿局部坐标中摆放，[湖岸](src/palaces/axis-pier.js) 随季节更新荷花。
- [画卷](src/palaces/axis-scroll.js) 与活动封面、殿内挂画共用[网页图](assets/images/axis.jpg)。[《九洲春晓》原画](originals/paintings/九洲春晓.png)单独归档。只有确认后才记录进度，浏览器键为 `YuanMing.axisScroll.1`，手记中通过 `palace.save().axis` 导出。画卷界面使用[独立样式](styles/axis-scroll.css)。
- [听泉别院](src/palaces/listening.js) 用局部坐标组织场景，世界中心为 (-851, 0.52, -197)。[瓦顶](src/palaces/roofs.js)、[泉池](src/palaces/watercourt.js)和[花木](src/palaces/planting.js)单独建模。新构件需同步登记碰撞边界。基础世界的树木按院墙范围避让。
- [开门](src/palaces/architecture.js) 按原始实例变换获取每座殿的三个轴向比例，保留封闭原型。其他原型须先核对门板网格。新增殿堂先检查柱网、台阶和行走面，再修改[室内摆设](src/palaces/studio.js)和[通行、交互与存档](src/palaces/visit.js)。
- [套印](src/palaces/printing.js) 共用[四季原画](originals/paintings/山水四印.png)的网页版本。[乐器](src/palaces/chimes.js)负责造型与摆动，[演奏](src/palaces/ensemble.js)负责音色、曲谱和输入。测试时确认印版进度、已学曲目以及旧存档可恢复。

**新增玩法统一放进活动册。** 首页和舆图的可见按钮数量保持不变。每个分类每页至多四项，第五项起自动显示翻页按钮。接入新玩法时按以下顺序检查。

1. 在 [index.html](index.html) 的隐藏区域 `#guideActions` 放启动按钮，由对应场景的初始化函数绑定。首页进入时要解锁声音，舆图进入时要能退出原场景。两者共用逻辑时可以只用一个按钮。
2. 在 [guide.js](src/core/guide.js) 的 `sections` 中选择分类，依次填入名称、玩法短句、插画编号或样式类名、首页启动按钮 ID、可选的舆图启动按钮 ID。保留原有 ID，避免破坏其他场景跳转。
3. [首批十六幅插画](assets/images/activities.jpg) 从左到右、从上到下编号 0 至 15。新图可在 [guide.css](styles/guide.css) 用 `#guideList i.类名::before` 指定单幅背景图及居中裁切方式。保存网页图到 `assets/images/`，[原画](originals/paintings/游园活动.png) 等源文件归入 `originals/paintings/`。
4. 从首页、舆图分别进入新玩法并退出。在手机横竖屏上检查翻页、触控、返回后所选景点和旧存档。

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

测试会使用临时浏览器资料，检查启动、资源、活动翻页、步行穿三殿到后湖、题签与重访、九洲分图、别院漫步、人物切换、手机横竖屏布局、选茶和刷新后存档。还要实际玩一遍改动过的任务，检查旧进度和跨场景切换。手机模拟不能代替真机性能检查。

### 4. 提交与上线

以下示例只提交茶舍玩法和样式。按本次改动选择文件，新加的素材也要加入 Git。

```sh
git status --short
git add -- src/tea/story.js styles/tea.css
git diff --cached --stat
git diff --cached --check
git commit -m "调整茶舍斟茶手感与手机布局"
git push origin main
git rev-parse HEAD
```

若推送被拒绝，先获取并核对远端更新，合并后重新测试。保留双方工作，避免强制覆盖。发布后打开 [线上游戏](https://fengju23.github.io/yuanmingyuan-travel/)，确认改动已生效，浏览器没有资源加载错误；核对线上文件和刚推送的版本。缓存未刷新时可在网址后加 `?v=本次提交短号`。

### 5. 恢复和本地清理

- 最近一次改动有问题时，可用 `git revert 提交号` 生成撤销提交，测试之后再推送。浅克隆缺少历史时先执行 `git fetch --unshallow`。
- [版本索引](archive/versions.json) 按中文文件名记录原始网页与 13 辑的提交号和 SHA-256。旧版的单文件网页可以在对应提交中下载。例如 [第十三辑原始离线版](https://raw.githubusercontent.com/fengju23/yuanmingyuan-travel/4d7d149a7cc7348ad61b6314f95fe7fabb414520/index.html)。
- 远端是长期存放位置。每次完成后先确认推送成功、网页可用、未提交文件都已处理，再清理本轮创建的临时工作副本、测试截图和 `dist/`。密钥、浏览器资料、玩家存档与个人留影不进入公开仓库。
