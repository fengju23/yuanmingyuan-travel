# 圆明游记 · 开发与维护手册

[打开游戏](https://fengju23.github.io/yuanmingyuan-travel/)　·　[游园实景](gallery/)　·　[人物与锦缎原画](originals/paintings/)　·　[Blender 工程](originals/blender/圆明园_Blender工程.zip)　·　[版本索引](archive/versions.json)

**开发从本仓库的 `main` 分支开始。** 网页直接读取本仓库的源文件。修改后先预览，再提交并推送。GitHub Pages 从 `main` 的根目录发布，游戏网址保持不变。单独在电脑上执行 `git commit` 只会生成本地提交，还要执行 `git push`。

![福海人物笺中的三维人物](gallery/四时茶约·实景/02%20福海三人.jpg)

## 已完成的工作

在原有三园游览玩法的基础上，游戏已扩展到第十三辑。玩家可以走进殿堂、夜航福海、看四季景色，还能在故事里亲手制灯、画风筝、煮茶。茶舍、人物和任务含原创设计，历史复原程度因场景而异。

| 进度 | 游戏内容 | 主要代码目录 |
| --- | --- | --- |
| 第 1 至 3 辑 | 四时别院、一卷四时、曲院听荷。进殿、听曲、寻画、赏荷与放灯 | [殿堂](src/palaces/)、[荷塘](src/lotus/)、[核心](src/core/) |
| 第 4 至 6 辑 | 灯市奇缘、水法寻踪、四时入画。茶庄赚灯钱、买绢拼灯、喷泉和迷宫、四季留影 | [市集](src/market/)、[西洋楼](src/west/)、[四季](src/seasons/) |
| 第 7 至 9 辑 | 纸鸢春信、丹青鸢坊、御苑生灵。扎鸢、自由绘制、放飞和观察动物 | [纸鸢](src/kite/)、[鸢坊](src/atelier/)、[生灵](src/wildlife/) |
| 第 10 至 12 辑 | 福海夜航、御苑人生、蓬岛寻月。画舫、人物日常与团圆故事、望月阁机关 | [夜航](src/cruise/)、[人物故事](src/life/)、[望月阁](src/moon/) |
| 第 13 辑 | 四时茶约与福海人物笺。选茶、添火、斟茶、四季来客、保存画笺与三维人物查看 | [茶舍](src/tea/)、[人物](src/people/) |

三维人物已调整脸型、眼神、发髻、衣料、肩线和手指。首页选「福海人物笺」，点击「看三维」，可切换人物、拖动旋转、看全身或面容、招手。绘画和游戏中的角色共用服饰、发饰和职业特征。

### 游园活动与三园舆图

[查看舆图](gallery/游园活动/map.jpg)　·　[电脑活动册](gallery/游园活动/guide.jpg)　·　[手机竖屏](gallery/游园活动/mobile.jpg)

首页点「游园活动」可直接选玩法。入园后用 **M** 或屏幕上的舆图按钮打开地图，右上角也有「游园活动」。点一幅画即可开始。看完想继续找路时，点「返回舆图」、点窗口外或按 **Esc**、**M**，原来选中的景点和路线会保留。再按一次 **M** 返回园中。

| 分类 | 收录内容 |
| --- | --- |
| 园中故事 | 四时茶约、御苑人生、纸鸢春信、福海人物笺 |
| 湖山游赏 | 福海夜航、曲院听荷、御苑生灵、四时入画 |
| 风雅手作 | 灯市奇缘、丹青鸢坊、四时别院、入殿寻画 |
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

测试会使用临时浏览器资料，检查启动、资源、人物切换、手机横竖屏布局、选茶和刷新后存档。还要实际玩一遍改动过的任务，检查旧进度和跨场景切换。手机模拟不能代替真机性能检查。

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
