import { continueRender, delayRender, staticFile } from "remotion";

export const CJK_FONT_FAMILY = "LXGW Neo XiHei";

let fontLoadPromise: Promise<void> | null = null;

/**
 * 加载随仓库分发的开源中文字体（霞鹜新晰黑 LXGW Neo XiHei，SIL OFL 1.1），
 * 使用 Remotion `delayRender` 保证 Studio 预览与无头渲染前字体 100% 就绪。
 */
export function ensureMvFontsLoaded(): Promise<void> {
  if (typeof window === "undefined" || typeof FontFace === "undefined") {
    return Promise.resolve();
  }
  if (fontLoadPromise) {
    return fontLoadPromise;
  }

  const handle = delayRender("Loading LXGW Neo XiHei font");
  const face = new FontFace(
    CJK_FONT_FAMILY,
    `url('${staticFile("assets/fonts/LXGWNeoXiHei.ttf")}') format('truetype')`,
    { weight: "100 900", style: "normal" },
  );

  fontLoadPromise = face
    .load()
    .then((loaded) => {
      document.fonts.add(loaded);
      continueRender(handle);
    })
    .catch(() => {
      continueRender(handle);
    });

  return fontLoadPromise;
}
