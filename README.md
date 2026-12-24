# 格物VS万象（暂定名）

原创的像素风 2D 格斗网页游戏：历史科学家用自己的学问当招式。共 12 名角色（格物院：牛顿、法拉第、伽利略、张衡、富兰克林、海什木；万象坊：安宁、墨子、达芬奇、阿基米德、洛芙莱斯、门捷列夫）、3 名援助（伏特、达尔文、哥白尼）、5 张场景（苹果园天文台、雷雨电学馆、墨家机关城、星空浑天台、文艺复兴工坊），可以闯关、生存、三人小队、对战电脑、双人同屏、练习和看电脑互打。

![对战画面](docs/images/03-fight.jpg)

![十二名角色](docs/images/13-roster.jpg)

## 直接玩

- **在线试玩**：<https://waffing.github.io/gewu-vs-wanxiang/>，电脑和手机都能打开。仓库主人要先打开一次 GitHub Pages，步骤见[下面](#打开在线试玩)。
- **离线玩**：`npm run build` 会生成一个文件 `dist/index.html`，双击就能玩。

## 截图

| | |
|---|---|
| ![标题](docs/images/01-title.jpg) 标题 | ![选人](docs/images/02-select.jpg) 选人 |
| ![技能](docs/images/04-technique.jpg) 法拉第的 W+J | ![空中必杀](docs/images/05-air-special.jpg) 伽利略的空中 I |
| ![大必杀](docs/images/06-great-special.jpg) 牛顿的 S+I | ![闯关](docs/images/08-stage-run.jpg) 闯关 |
| ![生存](docs/images/09-survival.jpg) 生存模式 | ![出招表](docs/images/10-move-list.jpg) 出招表 |
| ![练习场](docs/images/11-hit-boxes.jpg) 练习场的判定框 | ![手机](docs/images/12-phone.jpg) 手机触屏 |

十二人的 S+I：

![十二人的 S+I](docs/images/07-all-twelve.jpg)

## 交给其他 AI 修改

让它先读 [AGENTS.md](AGENTS.md) 和 [docs/AI交接说明.md](docs/AI交接说明.md)。里面有文件地图、数据格式、每类修改的步骤、加新角色的清单和平衡标准，开头还有一段可以直接复制给 AI 的话。

## 开发

需要 Node 22.18 以上。

```bash
npm install
```

```bash
npm run dev
```

手机连同一个 Wi-Fi，打开终端里显示的 Network 地址。

| 命令 | 作用 |
|---|---|
| `npm run build` | 类型检查、战斗测试、打包 |
| `npm test` | 只跑战斗测试 |
| `npm run balance 1000 3` | 电脑互打，每组 1000 局，难度 0–3；加 `-t` 测小队，加 `-a` 测援助 |
| `node tools/ladder.mjs 40 1` | 同水平电脑闯关，每关 40 局的通过率 |
| `node tools/survive.mjs 40 1` | 电脑玩生存模式，每人 40 趟能撑过几位；加 `-i` 看每样东西值多少 |
| `npm run art` | 重新生成全部像素图（需要 Python 3、numpy、Pillow） |
| `node tools/shots.mjs` | 重拍 `docs/images` 里的截图（需要 Playwright，先打包） |

## 打开在线试玩

`.github/workflows/pages.yml` 会在每次合并到 `main` 后自动检查、打包并更新在线试玩。第一次要由仓库主人打开：

1. 仓库页面 → Settings → Pages。
2. Build and deployment 下面的 Source 选 **GitHub Actions**。
3. 仓库页面 → Actions → “检查并更新在线试玩” → Run workflow，约两分钟后就能打开上面的网址。

GitHub 免费账号只能给公开仓库开 Pages，私有仓库需要 GitHub Pro。不管仓库是否公开，在线试玩的网址任何人都能打开。

## 操作

| | 1P | 2P |
|---|---|---|
| 左右移动 / 防御 | A D / S | ← → / ↓ |
| 攻击、跳跃、冲刺 | J K L | 小键盘 1 2 3（或 , . /） |
| 远攻、必杀、召唤援助 | U I O | 小键盘 4 5 6（或 ; ' ]） |

- 按住 W 或 S 再按 J、U、I 会出另外两招，每名角色的用途都不同：有的 S+J 能架住攻击反打，有的能弹回远攻，有的能破防。
- 跳起来以后，J 能连按三下，S+J 俯冲，U、S+U、W+U 是三种空中远攻，I 是空中必杀。
- 普攻第 2、3 下打中后可以接任意招式，也可以冲刺再接必杀，例如 J J J → L → S+I。招式之间也能互接，例如 J J → W+J → W+U。
- 同一招再按一次有追加段：W+J 命中后再按 W+J（或 J）追到空中，S+J、U、S+U 同理。
- 远攻出手后可以马上按 L 冲上去，趁对手被打中时接连段。
- 贴身时前+J、前+U 是投技，防御挡不住；刚被抓住时按 J 能挣脱。
- J+K 变身，变身后 U、W+J、S+J 换成更大的三招。
- 伤害分四档（血量 1000）：单个技能约 25–90，一套普攻约 110–160，一瓶气的必杀约 190–260，三瓶气的 S+I 约 390–470。出招表里每招后面都写着数字。
- S+L 瞬步到对手身后，W+L 瞬步到对手头顶，各花半瓶气。
- 有四名角色的 S+U 比较特别：富兰克林放风筝，再按一次引雷；海什木放倒影，再按一次换位；洛芙莱斯让机器按孔卡替自己出招；门捷列夫集满三张元素牌放大招。练习场的出招表最后一页有说明。
- 连跳两次上高台，S+K 跳下来。达芬奇能跳三次，下落时按住 K 会滑翔。
- 挨打时按 O 花一瓶气脱身，平时按 O 是召唤援助（图标攒满才能用）。
- 三人小队：倒下一个换下一个，赢的人留在场上并回一些血。
- 手机上在攻击、远攻、必杀键上往上或往下滑，会出另外两招。

## 目录

- `src/data`：招式数值（`roster` 每人一个文件，`combos` 是组合技、追加段、投技、空中和变身招式）、场地、八关的安排和台词（`story.ts`）
- `src/sim`：战斗规则，每秒 60 步，同样输入得到同样结果，不依赖画面
- `src/ai`：电脑对手，只输出按键
- `src/render/body`：人物。游戏里实时计算骨架、衣摆和头发，再画成像素图，不是预先画好的帧
- `src/render/vfx.ts`、`domain.ts`、`moves.ts`：着色器大型特效、必杀领域背景、每招用哪些特效
- `src/render/props.ts`、`src/data/combos/sets.ts`：十六种大道具的画法，以及每招用哪一件
- `src/render`、`src/audio`、`src/input`、`src/ui`：画面、合成音效、键盘和触屏、界面
- `art`：生成场景、特效、头像和动作数据的脚本。头像在 `faces1.py` 到 `faces4.py`，每人一个绘制函数，只改头像时运行 `python3 art/build.py faces`。改了招式时间后，先运行 `node tools/moves.mjs`，再运行 `python3 art/clips.py`，普攻、技能和必杀还要改 `art/anims*.py` 里的动作长度；改了伤害后，运行 `node tools/damage.mjs -w` 更新出招表里的数字
- `docs/AI交接说明.md`：给其他 AI 或程序员的修改说明
- `docs/计划.md`：完整计划、人物红线和每一轮改动的记录

全部美术、音效和代码都在本仓库里制作，没有使用任何第三方游戏的素材。构建工具 Vite（MIT）和 TypeScript（Apache-2.0）只在开发时使用，不进入成品。
