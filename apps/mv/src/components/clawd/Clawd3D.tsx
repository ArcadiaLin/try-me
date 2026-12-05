import React from "react";
import type { ClawdEyes } from "./types";

export interface Clawd3DProps {
  /** 渲染宽度（像素），高度按 16×10 舞台比例自动计算 */
  width?: number;
  /** 水平旋转角（度）：0=正脸，+90=右侧面（相机在左看右），180=背面，-90=左侧面 */
  yawDeg?: number;
  /** 垂直仰俯角（度）：0=平视，>0=俯视/低头（露出顶面），<0=仰视/仰头（露出底面） */
  pitchDeg?: number;
  /** 眼部表情 */
  eyes?: ClawdEyes;
  /** 可选轻微视线偏移（贴合正面局部坐标） */
  lookOffset?: { x: number; y: number };
  /** 躯干垂直偏移（用于呼吸/弹跳测试） */
  bodyOffsetY?: number;
  /** 左右臂垂直偏移 */
  leftArmOffsetY?: number;
  rightArmOffsetY?: number;
  /** 四条腿离地抬升 [外左, 内左, 内右, 外右] */
  legLifts?: [number, number, number, number];
  /** 透视焦距（默认 52，越小透视越强，越大越接近等轴测） */
  focalLength?: number;
  /** 是否显示地面投影椭圆 */
  showGroundShadow?: boolean;
  /** 身体各面色板（默认无外部深色粗框线，纯面片光影区分体积） */
  palette?: {
    front: string;
    top: string;
    side: string;
    back: string;
    bottom: string;
    eye: string;
  };
}

const DEFAULT_3D_PALETTE = {
  front: "#D87757",
  top: "#EC9878",
  side: "#BE684D",
  back: "#C86D50",
  bottom: "#A4533B",
  eye: "#141413",
};

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Box3D {
  id: string;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  /** 仅正面绘制眼睛的标记 */
  isTorso?: boolean;
}

interface FaceDef {
  name: "front" | "back" | "left" | "right" | "top" | "bottom";
  normal: Vec3;
  verts: [Vec3, Vec3, Vec3, Vec3];
  color: string;
}

const DEG2RAD = Math.PI / 180;

/**
 * 将模型局部坐标 (x: 左负右正, y: 上负下正 居中于 y=5, z: 后负前正)
 * 旋转到相机空间（先绕 Y 轴 yaw，再绕 X 轴 pitch）。
 * 约定：
 * - yawDeg > 0：角色向右转（等价于相机绕到左侧观察，露出左侧面）
 * - pitchDeg > 0：相机抬高俯视 / 角色低头（露出顶面）
 * - pitchDeg < 0：相机降低仰视 / 角色仰头（露出底面）
 */
function rotateToCamera(p: Vec3, yawRad: number, pitchRad: number): Vec3 {
  const cy = Math.cos(yawRad);
  const sy = Math.sin(yawRad);
  const x1 = p.x * cy + p.z * sy;
  const z1 = -p.x * sy + p.z * cy;

  const cp = Math.cos(pitchRad);
  const sp = Math.sin(pitchRad);
  // 注意 SVG y 轴向下：相机抬高 (pitch > 0) 时，顶部 (+up 即 y<0) 应向屏幕内收、正面下移
  const y2 = p.y * cp + z1 * sp;
  const z2 = -p.y * sp + z1 * cp;

  return { x: x1, y: y2, z: z2 };
}

function projectPoint(
  cam: Vec3,
  focalLength: number,
  centerX: number,
  centerY: number,
): { x: number; y: number } {
  const scale = focalLength / Math.max(8, focalLength - cam.z);
  return {
    x: centerX + cam.x * scale,
    y: centerY + cam.y * scale,
  };
}

function getBoxFaces(
  box: Box3D,
  palette: typeof DEFAULT_3D_PALETTE,
): FaceDef[] {
  const { x0, x1, y0, y1, z0, z1 } = box;
  return [
    {
      name: "front",
      normal: { x: 0, y: 0, z: 1 },
      verts: [
        { x: x0, y: y0, z: z1 },
        { x: x1, y: y0, z: z1 },
        { x: x1, y: y1, z: z1 },
        { x: x0, y: y1, z: z1 },
      ],
      color: palette.front,
    },
    {
      name: "back",
      normal: { x: 0, y: 0, z: -1 },
      verts: [
        { x: x1, y: y0, z: z0 },
        { x: x0, y: y0, z: z0 },
        { x: x0, y: y1, z: z0 },
        { x: x1, y: y1, z: z0 },
      ],
      color: palette.back,
    },
    {
      name: "left",
      normal: { x: -1, y: 0, z: 0 },
      verts: [
        { x: x0, y: y0, z: z0 },
        { x: x0, y: y0, z: z1 },
        { x: x0, y: y1, z: z1 },
        { x: x0, y: y1, z: z0 },
      ],
      color: palette.side,
    },
    {
      name: "right",
      normal: { x: 1, y: 0, z: 0 },
      verts: [
        { x: x1, y: y0, z: z1 },
        { x: x1, y: y0, z: z0 },
        { x: x1, y: y1, z: z0 },
        { x: x1, y: y1, z: z1 },
      ],
      color: palette.side,
    },
    {
      name: "top",
      normal: { x: 0, y: -1, z: 0 },
      verts: [
        { x: x0, y: y0, z: z0 },
        { x: x1, y: y0, z: z0 },
        { x: x1, y: y0, z: z1 },
        { x: x0, y: y0, z: z1 },
      ],
      color: palette.top,
    },
    {
      name: "bottom",
      normal: { x: 0, y: 1, z: 0 },
      verts: [
        { x: x0, y: y1, z: z1 },
        { x: x1, y: y1, z: z1 },
        { x: x1, y: y1, z: z0 },
        { x: x0, y: y1, z: z0 },
      ],
      color: palette.bottom,
    },
  ];
}

/**
 * 真 3D 多立方体 Clawd 矢量渲染器（纯 SVG + 4 平面精确 BSP 遮挡排序，无外部粗黑框线）：
 *
 * 完整几何由 7 个严格对齐的 3D 长方体构成（居中于 x=0, y=-5..+5, z=0）：
 * - 躯干：12 × 8 × 4.0（x∈[-6,6], y∈[-5,3], z∈[-2,2]）
 * - 左/右臂：2 × 2 × 2.0（居中于躯干侧面 z∈[-1,1]，与实体玩偶完全一致）
 * - 四条腿：1 × 2 × 1.4（外侧两足偏前 z∈[-0.1,1.3]，内侧两足偏后 z∈[-1.3,0.1]；
 *   正视图严格对齐原版 [3,5,10,12]，侧视图呈现真实前后双排立体站姿！）
 * - 双眼：贴合在躯干正面 z=+2.02，随躯干同步 3D 透视旋转，转到背面自动隐藏。
 */
export const Clawd3D: React.FC<Clawd3DProps> = ({
  width = 360,
  yawDeg = 0,
  pitchDeg = 0,
  eyes = "normal",
  lookOffset = { x: 0, y: 0 },
  bodyOffsetY = 0,
  leftArmOffsetY = 0,
  rightArmOffsetY = 0,
  legLifts = [0, 0, 0, 0],
  focalLength = 52,
  showGroundShadow = true,
  palette = DEFAULT_3D_PALETTE,
}) => {
  const yawRad = yawDeg * DEG2RAD;
  const pitchRad = pitchDeg * DEG2RAD;

  // 相机在模型局部空间中的真实 3D 位置（用于相对各真实分割平面的精确 BSP 遮挡排序，360° 零穿帮）
  // rotateToCamera(v) 的逆变换作用于相机位置 (0, 0, +focalLength)：
  const camPosModel: Vec3 = {
    x: -Math.sin(yawRad) * Math.cos(pitchRad) * focalLength,
    y: -Math.sin(pitchRad) * focalLength,
    z: Math.cos(yawRad) * Math.cos(pitchRad) * focalLength,
  };

  // 模型坐标系以 (0, 0, 0) 为中心，对应 16×10 网格的 (8, 5)
  const torsoY0 = -5 + bodyOffsetY;
  const torsoY1 = 3 + bodyOffsetY;

  const torsoBox: Box3D = {
    id: "torso",
    x0: -6,
    x1: 6,
    y0: torsoY0,
    y1: torsoY1,
    z0: -2.0,
    z1: 2.0,
    isTorso: true,
  };

  const leftArmBox: Box3D = {
    id: "left-arm",
    x0: -8,
    x1: -6,
    y0: -1 + bodyOffsetY + leftArmOffsetY,
    y1: 1 + bodyOffsetY + leftArmOffsetY,
    z0: -1.0,
    z1: 1.0,
  };

  const rightArmBox: Box3D = {
    id: "right-arm",
    x0: 6,
    x1: 8,
    y0: -1 + bodyOffsetY + rightArmOffsetY,
    y1: 1 + bodyOffsetY + rightArmOffsetY,
    z0: -1.0,
    z1: 1.0,
  };

  // 四条腿：正视图精确对应 x=[-5..-4, -3..-2, +2..+3, +4..+5]（即 16×10 网格的 3,5,10,12）
  // 纵深方向外侧双足偏前 (z∈[-0.1, 1.3])、内侧双足偏后 (z∈[-1.3, 0.1])，侧面观察呈稳定前后四足支撑！
  const legOuterLeft: Box3D = {
    id: "leg-ol",
    x0: -5,
    x1: -4,
    y0: torsoY1,
    y1: 5 - legLifts[0],
    z0: -0.1,
    z1: 1.3,
  };
  const legInnerLeft: Box3D = {
    id: "leg-il",
    x0: -3,
    x1: -2,
    y0: torsoY1,
    y1: 5 - legLifts[1],
    z0: -1.3,
    z1: 0.1,
  };
  const legInnerRight: Box3D = {
    id: "leg-ir",
    x0: 2,
    x1: 3,
    y0: torsoY1,
    y1: 5 - legLifts[2],
    z0: -1.3,
    z1: 0.1,
  };
  const legOuterRight: Box3D = {
    id: "leg-or",
    x0: 4,
    x1: 5,
    y0: torsoY1,
    y1: 5 - legLifts[3],
    z0: -0.1,
    z1: 1.3,
  };

  // 4 平面精确 BSP 排序（以真实相机位置 camPosModel 相对各接触分割平面判定，由远及近绘制）：
  // 1. 腿部内部：先按 z=0 分前后排，再按 x=0 分左右远近
  const frontLegs =
    camPosModel.x >= 0
      ? [legOuterLeft, legOuterRight]
      : [legOuterRight, legOuterLeft];
  const backLegs =
    camPosModel.x >= 0
      ? [legInnerLeft, legInnerRight]
      : [legInnerRight, legInnerLeft];
  const orderedLegs =
    camPosModel.z >= 0 ? [...backLegs, ...frontLegs] : [...frontLegs, ...backLegs];

  // 2. 上半身内部：严格以 x = -6 与 x = +6 两个真实接触平面判定左右臂与躯干遮挡顺序
  // 当相机位于 [-6, +6] 正前/正后区间（例如小角度 yaw ≈ 0°~6°）时，躯干凸出更近，双臂均应先于躯干绘制
  const orderedUpper =
    camPosModel.x < -6
      ? [rightArmBox, torsoBox, leftArmBox]
      : camPosModel.x > 6
        ? [leftArmBox, torsoBox, rightArmBox]
        : [leftArmBox, rightArmBox, torsoBox];

  // 3. 整体上下：严格以躯干底面 y = torsoY1 判定腿部与上半身遮挡顺序
  const orderedBoxes =
    camPosModel.y <= torsoY1
      ? [...orderedLegs, ...orderedUpper]
      : [...orderedUpper, ...orderedLegs];

  const viewBoxW = 24;
  const viewBoxH = 18;
  const centerX = viewBoxW / 2;
  const centerY = viewBoxH / 2 + 0.3;
  const height = Math.round(width * (viewBoxH / viewBoxW));

  const project3D = (p: Vec3) =>
    projectPoint(rotateToCamera(p, yawRad, pitchRad), focalLength, centerX, centerY);

  // 判断躯干正面是否朝向相机（用于渲染 3D 透视眼睛）
  const frontNormalCam = rotateToCamera({ x: 0, y: 0, z: 1 }, yawRad, pitchRad);
  const isFrontVisible = frontNormalCam.z > 0.04;

  const renderEyesOnFront = () => {
    if (!isFrontVisible) return null;
    const zEye = 2.02;
    const lx0 = -4 + lookOffset.x;
    const rx0 = 3 + lookOffset.x;
    const ey0 = -3 + bodyOffsetY + lookOffset.y;

    const polyFromRect = (x0: number, x1: number, y0: number, y1: number) => {
      const pts = [
        project3D({ x: x0, y: y0, z: zEye }),
        project3D({ x: x1, y: y0, z: zEye }),
        project3D({ x: x1, y: y1, z: zEye }),
        project3D({ x: x0, y: y1, z: zEye }),
      ];
      return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
    };

    if (eyes === "happy") {
      const makeArc = (cx: number) => {
        const pts = [
          project3D({ x: cx - 0.85, y: ey0 + 1.25, z: zEye }),
          project3D({ x: cx, y: ey0 + 0.1, z: zEye }),
          project3D({ x: cx + 0.85, y: ey0 + 1.25, z: zEye }),
        ];
        return pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");
      };
      return (
        <g
          fill="none"
          stroke={palette.eye}
          strokeWidth={0.52}
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <polyline points={makeArc(lx0 + 0.5)} />
          <polyline points={makeArc(rx0 + 0.5)} />
        </g>
      );
    }

    if (eyes === "closed") {
      const makeClosed = (cx: number) => {
        const p0 = project3D({ x: cx - 0.9, y: ey0 + 0.95, z: zEye });
        const pm = project3D({ x: cx, y: ey0 + 1.35, z: zEye });
        const p1 = project3D({ x: cx + 0.9, y: ey0 + 0.95, z: zEye });
        return `M ${p0.x.toFixed(2)} ${p0.y.toFixed(2)} Q ${pm.x.toFixed(2)} ${pm.y.toFixed(2)} ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`;
      };
      return (
        <g
          fill="none"
          stroke={palette.eye}
          strokeWidth={0.5}
          strokeLinecap="round"
        >
          <path d={makeClosed(lx0 + 0.5)} />
          <path d={makeClosed(rx0 + 0.5)} />
        </g>
      );
    }

    return (
      <g fill={palette.eye}>
        <polygon points={polyFromRect(lx0, lx0 + 1, ey0, ey0 + 2)} />
        <polygon points={polyFromRect(rx0, rx0 + 1, ey0, ey0 + 2)} />
      </g>
    );
  };

  // 地面柔和投影（位于 y = 5.05 平面）
  const groundCenter = project3D({ x: 0, y: 5.08, z: 0 });
  const groundRx = 5.4 + Math.abs(Math.cos(yawRad)) * 2.2;
  const groundRy = Math.max(0.55, Math.abs(Math.sin(pitchRad)) * 3.1 + 0.55);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${viewBoxW} ${viewBoxH}`}
      style={{ display: "block", overflow: "visible" }}
    >
      {showGroundShadow && (
        <ellipse
          cx={groundCenter.x}
          cy={groundCenter.y}
          rx={groundRx}
          ry={groundRy}
          fill="#090812"
          opacity={0.42}
        />
      )}

      {orderedBoxes.map((box) => {
        const faces = getBoxFaces(box, palette);
        const visibleFaces = faces
          .map((face) => {
            const nCam = rotateToCamera(face.normal, yawRad, pitchRad);
            // 透视背面剔除：计算面中心指向相机的向量与法线点积
            const centerModel: Vec3 = {
              x: (face.verts[0].x + face.verts[2].x) * 0.5,
              y: (face.verts[0].y + face.verts[2].y) * 0.5,
              z: (face.verts[0].z + face.verts[2].z) * 0.5,
            };
            const centerCam = rotateToCamera(centerModel, yawRad, pitchRad);
            const toCam: Vec3 = {
              x: -centerCam.x,
              y: -centerCam.y,
              z: focalLength - centerCam.z,
            };
            const dot =
              nCam.x * toCam.x + nCam.y * toCam.y + nCam.z * toCam.z;
            return { face, dot, zDepth: centerCam.z };
          })
          .filter((item) => item.dot > 0.001)
          .sort((a, b) => a.zDepth - b.zDepth);

        return (
          <g key={box.id}>
            {visibleFaces.map(({ face }) => {
              const pts = face.verts
                .map(project3D)
                .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
                .join(" ");
              return (
                <g key={face.name}>
                  <polygon
                    points={pts}
                    fill={face.color}
                    stroke={face.color}
                    strokeWidth={0.04}
                    strokeLinejoin="round"
                  />
                  {box.isTorso && face.name === "front" && renderEyesOnFront()}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
};
