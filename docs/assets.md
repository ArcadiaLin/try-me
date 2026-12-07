# 素材清单

每个使用的素材分配稳定 ID；无法确认可以公开的文件默认放私有目录。登记表不包含购买凭证、私人下载地址或完整歌词。

| ID   | 素材                                 | 本地路径                           | 来源 / 依据                              | 可提交 GitHub | 用途    | 状态                         |
| ---- | ------------------------------------ | ---------------------------------- | ---------------------------------------- | ------------- | ------- | ---------------------------- |
| A001 | Kero Kero Bonito — Try Me，FLAC 音源 | `public/private/audio/try-me.flac` | 用户提供，用户说明已购买正版；凭证不入库 | 否            | MV 音轨 | 本地私有归档，未转码；缺省时自动静音预览 |
| A002 | Feather 眼睛与锁图标（关闭态加斜杠） | `apps/annotator/web/src/components/StateIcon.tsx` | [Feather Icons](https://github.com/feathericons/feather)，MIT，版权与完整许可保留在组件中 | 是 | 标注页显隐与锁定按钮 | 代码内联，无外部图标请求 |
| A003 | Levent 极简头像，用户生成的参考原图 | `local/references/levent-avatar-user-20261205.png`；当前运行时 `public/private/images/levent-avatar.png` | 用户上传；模型与公开许可未确认 | 否 | L037 及后续协作消息卡头像 | 参考原图私有保存；D045 重读确认当前第二副歌已通过 `staticFile()` 接入运行时私有头像，本轮不修改图片 |
| A005 | 霞鹜新晰黑（LXGW Neo XiHei v1.309）开源中文字体 | `public/assets/fonts/LXGWNeoXiHei.ttf`（许可：`public/assets/fonts/LXGWNeoXiHei-OFL.txt`） | [lxgw/LxgwNeoXiHei v1.309](https://github.com/lxgw/LxgwNeoXiHei/releases/tag/v1.309)，SIL OFL 1.1（SHA-256：`2e938517d1bb2d23c452829bac6c2830a4577d9eebbad22445c5c4191eb4308f`） | 是 | 终端中文注释、日文汉字统一与 3D-CN 解说卡正文 | 已通过 `staticFile()` + `FontFace` / `delayRender` 随项目加载，不依赖本机系统字体回退 |
| A006 | 终局谢幕观众掌声音效（可选） | `public/private/audio/audience-clapping.wav` | 本地私有音效素材；公开许可未登记 | 否 | 终局谢幕双轨叠加音效 | 本地私有可选；缺省时自动跳过，不影响渲染 |
| A007 | 终局谢幕观众欢呼音效（可选） | `public/private/audio/audience-cheering.mp3` | 本地私有音效素材；公开许可未登记 | 否 | 终局谢幕双轨叠加音效 | 本地私有可选；缺省时自动跳过，不影响渲染 |
| A008 | README 与设计文档静态预览图（6 张 PNG） | `docs/images/clawd-2d-3d-*.png`、`docs/images/mv-elements-*.png` | 本项目 `ClawdOverview` 与 `MVElementsShowcase` 原创矢量合成直接渲染（CC BY 4.0，不含任何私有音图素材） | 是 | README 与 `docs/design-showcase.md` 视觉预览 | 已随仓归档，不进入 `public/` 运行时构建包 |

| 位置                    | 用途                         | Git                  |
| ----------------------- | ---------------------------- | -------------------- |
| `public/assets/images/` | 原创或可再分发图片、纹理     | 登记来源后提交       |
| `public/assets/fonts/`  | 可再分发字体及对应许可文件   | 登记许可后提交       |
| `public/assets/video/`  | 可再分发视频素材             | 提交前评估体积       |
| `public/assets/audio/`  | 自制或可再分发音效，按需启用 | 默认忽略，逐文件放行 |
| `public/private/`       | 不可公开但运行时要加载的素材 | 整个目录忽略         |
| `local/references/`     | 视觉参考原件                 | 整个目录忽略         |
| `local/source/`         | 不参与运行时加载的源工程     | 整个目录忽略         |
| `local/notes/`          | 私人笔记、购买记录           | 整个目录忽略         |
| `out/`                  | 视频、静帧等生成产物         | 整个目录忽略         |

`public/` 是 Remotion 运行时资源目录，不表示内容可以公开；`private` 只提供 Git 隔离。使用 `staticFile("private/audio/try-me.flac")` 等路径引用，参见 [官方资源说明](https://www.remotion.dev/docs/assets)。

转码时保留原 FLAC，派生文件放同一私有目录并登记参数、裁剪情况和时间零点变化。第一次接入时验证 FLAC 预览与渲染兼容性，不提前假定已经验证。

## A004 — 终局副歌平滑剪辑音轨（私有）

- A001 本地派生：`public/private/audio/try-me-final-chorus-smooth.flac`；不提交或上传，原始 FLAC 保留。
- 44100Hz 双声道 PCM_24 FLAC，删除 791328 采样，181.892993s → 199.836939s，居中 40ms 互补余弦交叉淡化；无变速、变调或全曲增益调整。
- 由 `.venv/Scripts/python.exe tools/audio-analyzer/repair-final-chorus.py` 生成；报告、哈希与前后 A/B WAV 在 `out/final-chorus-audio-repair/`。输出长度约 191.775669s，峰值不增加，读回校验通过；用户确认修复通过，见 D047。

## 公开边界

仓库只公开代码、原创文档、允许再分发的素材与必要署名。歌曲、转码版本、含歌曲的成片及含私有资源的 bundle 不随仓库、Release、Actions artifacts 或 Pages 发布。Git LFS 也会上传文件，不用于存放这首歌。

`.gitignore` 不影响已经跟踪的文件。若发生误提交，先确认暂存区、历史和远端范围，再决定清理方式；增加忽略规则不能移除已有记录。
