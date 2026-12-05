/**
 * L039（叹气结束 137.62s）→ L050（170.717s，衔接 L051 终局副歌）
 * D045 人机协作研究黎曼猜想连续喜剧分镜时间常量与共用坐标。
 */

export const RIEMANN_START_SEC = 137.62;
export const RIEMANN_END_SEC = 170.717;

// S004 · L039 (136.835 → 139.290)：137.62s 叹气结束 → #2 搬出提箱到主角身前 → #3 开始递数字 11, 13
export const S004_START = 137.62;
export const S004_CASE_IN = 137.68;
export const S004_CASE_SETTLE = 138.24;
export const S004_CHIP1_TOSS = 138.32;
export const S004_CHIP2_TOSS = 138.92;
export const S004_END = 139.32;

// S005 · L040 (139.320 → 143.987)：继续递 17, 19 → 19 卡在槽口 → #3 拨正亮 184,756 → 主角得意 → 翻出大小检查页
export const S005_START = 139.32;
export const S005_CHIP3_TOSS = 139.52;
export const S005_CHIP4_TOSS = 140.12;
export const S005_JAM_HIT = 140.62;
export const S005_FIX_19 = 141.16;
export const S005_SNAP_184756 = 141.58;
export const S005_PROUD_START = 141.72;
export const S005_FLIP_SIZE_PAGE = 142.32;
export const S005_END = 143.987;

// S006 · L041 (143.987 → 146.239)：Step by step — #2/#3 背对主角埋头写厚草稿本 → L041 靠后 #2 撕页踱步递给主角左手并抱本留旁
export const S006_START = 143.987;
export const S006_LEFT_TEAR = 145.18;
export const S006_LEFT_WALK_START = 145.42;
export const S006_LEFT_HANDOFF = 145.95;
export const S006_END = 146.239;

// S007 · L042 (146.239 → 148.440)：高く高く登る — 主角先看一阵左草稿 → 右侧 #3 撕页踱步递给主角右手并抱本留旁 → 背景垂直进度条左右交替插入
export const S007_START = 146.239;
export const S007_BAR_START = 146.3;
export const S007_RIGHT_TEAR = 146.72;
export const S007_RIGHT_WALK_START = 146.96;
export const S007_RIGHT_HANDOFF = 147.48;
export const S007_END = 148.44;

// S008 · L043 (148.440 → 150.780)：登 V04 平台 → #2 塞超大块 → 大小代价挡板逼近缩脖子 → #3 伸爪拦住
export const S008_START = 148.44;
export const S008_BIG_BLOCK = 148.92;
export const S008_RULER_PRESS = 149.42;
export const S008_END = 150.78;

// S009 · L044 (150.825 → 152.930)：挡板退开留刻度 → 主角坐小凳 → #2 放下大块 → 互避视线 → 句尾 Levent 提示
export const S009_START = 150.78;
export const S009_SIT_DOWN = 151.12;
export const S009_PUT_BLOCK_DOWN = 151.68;
export const S009_LEVENT_PING = 152.45;
export const S009_END = 152.93;

// S010 · L045 (152.930 → 155.063)：V05 展开“增益/代价”提示 → m ≍ √x → 轻按回超大块递薄块 → #2 认真点头
export const S010_START = 152.93;
export const S010_HINT_OPEN = 153.1;
export const S010_WRITE_SQRT = 153.62;
export const S010_SWAP_THIN = 154.18;
export const S010_END = 155.063;

// S011 · L046 (155.063 → 157.440)：三次顺滑接力登阶，第三块一个眼神让 #2 收力轻放
export const S011_START = 155.063;
export const S011_STEP_1 = 155.35;
export const S011_STEP_2 = 156.05;
export const S011_STEP_3_GLANCE = 156.68;
export const S011_STEP_3_PLACE = 157.02;
export const S011_END = 157.44;

// S012 · L047 (157.440 → 159.695)：V06 左右双纸卷挤出中缝 → 对齐主项 h → 纸卷高速回卷 → 轻晃接住短余项条
export const S012_START = 157.44;
export const S012_SQUEEZE_IN = 157.72;
export const S012_ALIGN_H = 158.38;
export const S012_RETRACT_SCROLLS = 158.82;
export const S012_CATCH_REM = 159.14;
export const S012_END = 159.695;

// S013 · L048 (159.695 → 162.480)：余项铺成短桥 → 主角抬脚要跨 → #3 递来未锁 Landau 连接扣 → 收脚先扣好
export const S013_START = 159.695;
export const S013_STEP_ATTEMPT = 160.15;
export const S013_CLASP_SHOW = 160.68;
export const S013_CLASP_LOCK = 161.58;
export const S013_END = 162.48;

// S014 · L049 (162.480 → 165.970)：三张真实研究公式卡外围向主角收拢，#2 想递又收回，#3 待命
export const S014_START = 162.48;
export const S014_CARD1 = 162.72;
export const S014_CARD2 = 163.52;
export const S014_CARD3 = 164.35;
export const S014_CONVERGE = 165.35;
export const S014_END = 165.97;

// S015 · L050 (165.970 → 170.717)：statement / axioms / kernels 三格核对 → #2 过早举爪又放下 → 真正等待 → ✓ Lean verified → Q.E.D.
export const S015_START = 165.97;
export const S015_CHK_STATEMENT = 166.55;
export const S015_CHK_AXIOMS = 167.25;
export const S015_PREMATURE_CHEER = 167.45;
export const S015_WAIT_HUSH = 168.02;
export const S015_CHK_KERNELS = 168.78;
export const S015_QED_STAMP = 169.18;
export const S015_EXIT_START = 170.18;
export const S015_END = RIEMANN_END_SEC;

export const LEVENT_AVATAR_PATH = "private/images/levent-avatar.png";
