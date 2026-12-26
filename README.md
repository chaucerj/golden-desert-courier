![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/chaucerj/golden-desert-courier/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/chaucerj/golden-desert-courier/reward.svg)

[Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000)

# 金色荒漠信使 Golden Desert Courier

一封送往日落的急件。废弃瞭望塔的守望者病了——骑上摩托，在**绿洲集市**从药师手中接过药箱，沿虚线信使路线横穿金色荒漠、钻过**峡谷拱门**，在天黑之前把药送到**废弃瞭望塔**。

A delivery against the sunset. The keeper of the Abandoned Watchtower is ill — take the medicine crate from the pharmacist at **Oasis Market**, ride the dashed courier route across a golden desert and under **Canyon Arch**, and deliver it to the **Abandoned Watchtower** before night falls.

## 开放世界 The open world

- 4800×3200 的可穿越荒漠，镜头跟随骑手；小地图常驻，N / Tab 打开全图。
  A traversable 4800×3200 desert with a following camera, an always-on minimap, and a full-map overlay (N / Tab).
- 九个具名地标：绿洲集市、峡谷拱门、废弃瞭望塔、棕榈林、盐滩、驼队驿站、沙丘海、古井、沉沙废墟。
  Nine named landmarks: Oasis Market, Canyon Arch, Abandoned Watchtower, Palm Grove, Salt Flats, Camel Post, Dune Sea, Ancient Well, Sunken Ruins.
- 全部画面由代码绘制：沙丘等高带、棕榈、市集摊位、骆驼、峡谷岩壁、瞭望塔、扬尘与车辙；送药途中天色由午后渐入夕阳。
  Everything is code-drawn — dune contour bands, palms, market stalls, camels, canyon walls, the watchtower, dust and tire tracks — and the light shifts from afternoon to sunset as you ride.
- WebAudio 合成音效：引擎轰鸣、荒漠风声、拾取与送达铃声（首次按键后启动，M 静音）。
  Synthesized WebAudio: engine hum, desert wind, pickup and delivery chimes (starts on first input, M to mute).

## 玩法 How to play

1. 在绿洲集市骑进药师旁的金色光圈，按 **E** 领取药箱（+150 分）。
   Ride into the gold ring by the pharmacist at Oasis Market and press **E** to take the medicine (+150).
2. 沿虚线路线穿越峡谷拱门，210 秒内把药送到瞭望塔守望者手中。
   Follow the dashed route through Canyon Arch and deliver within 210 seconds.
3. 沿途收集金色包裹（+100）与水壶（补水 +40）；避开沙尘暴（减速抖屏）与岩石/仙人掌（碰撞减速）。
   Collect golden parcels (+100) and water flasks (+40 water); avoid sandstorms (drag + shake) and rocks/cacti (collision slowdown).
4. 燃油与饮水持续消耗，在绿洲集市、驼队驿站、古井可补给。送达按剩余时间与包裹结算得分与评级（S/A/B/C）；超时则天黑失败，可重来。
   Fuel and water drain as you ride; refill at Oasis Market, Camel Post, or the Ancient Well. Delivery scores by time left and parcels, with an S/A/B/C rank; run out of daylight and you retry.

## 操作 Controls

| 按键 Key | 作用 Action |
| --- | --- |
| W A S D / 方向键 Arrows | 驾驶摩托 Drive |
| Shift | 加速 Boost |
| E | 互动（接药 / 送达）Interact (pick up / deliver) |
| N / Tab | 全图开关 Full map |
| R | 回到信使路线（结算后重开）Reset to route (restart after ending) |
| P | 暂停 Pause |
| M | 静音 Mute |
| Enter / 点击 Click | 开始 / 再来一趟 Start / ride again |

## 运行 Run

无需构建、无外部资源。用任意静态服务器打开 `game/` 即可：

No build step, no external assets. Serve `game/` with any static server:

```sh
cd game
python3 -m http.server 8000
# 打开 http://127.0.0.1:8000/
```

截图模式（确定性摆放，同一套渲染代码）：`?shot=map`、`?shot=oasis`、`?shot=canyon`、`?shot=tower`。
Screenshot modes (deterministic placement, same render code): `?shot=map`, `?shot=oasis`, `?shot=canyon`, `?shot=tower`.

## 结构 Structure

```
game/
  index.html        入口 Entry
  style.css         页面样式 Page style
  src/
    world.js        地标、虚线路线、障碍、沙尘暴、包裹 World data
    render.js       全部代码绘制美术 All code-drawn art
    hud.js          任务面板、小地图、全图、仪表 HUD & maps
    audio.js        WebAudio 合成音效 Synthesized audio
    main.js         状态、输入、物理、任务链 Game logic
screenshots/        1-map.jpg · 2-oasis.jpg · 3-canyon.jpg · 4-tower.jpg
main.ts             打包入口（复制 game/ 与 screenshots/，生成 dossier.json）
LICENSE             MIT
```

## 许可 License

MIT — see [LICENSE](LICENSE).
