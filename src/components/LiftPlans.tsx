import { useId, useState, type ReactNode } from 'react';
import { LIFT_PLANS, type LiftPlan } from '../data/liftPlans';

const NAVY = '#0B1F3B';
const BLUE = '#1E5EFF';
const STEEL = '#8794A8';
const SLATE = '#475569';
const MUTED = '#64748B';
const TINT = '#F2F6FF';
const LADDER = '#B47B2B';

/** Diagonal hatching used for masonry shaft walls, matching architectural drawings. */
function WallHatch({ id }: { id: string }) {
  return (
    <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="7" height="7" fill="#E3E8F0" />
      <line x1="0" y1="0" x2="0" y2="7" stroke="#A9B4C5" strokeWidth="1.5" />
    </pattern>
  );
}

/** Denser cross-hatch used to distinguish concrete floor and roof slabs from masonry walls. */
function SlabHatch({ id }: { id: string }) {
  return (
    <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="6" height="6" fill="#CBD5E1" />
      <line x1="0" y1="0" x2="0" y2="6" stroke="#64748B" strokeWidth="1.2" />
      <circle cx="3" cy="3" r="0.7" fill="#475569" />
    </pattern>
  );
}

/** Dimension line with end ticks and a white-backed label, horizontal or vertical. */
function Dimension({
  from,
  to,
  at,
  label,
  vertical = false,
  color = NAVY,
  fontSize = 13,
  tick = 5,
}: {
  from: number;
  to: number;
  at: number;
  label: string;
  vertical?: boolean;
  color?: string;
  fontSize?: number;
  tick?: number;
}) {
  const mid = (from + to) / 2;
  const point = (along: number, across: number) => (vertical ? [across, along] : [along, across]);
  const line = (a: number[], b: number[]) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
  const [tx, ty] = point(mid, at);
  const width = label.length * (fontSize * 0.56) + 10;
  const height = fontSize + 5;
  return (
    <g stroke={color} strokeWidth="1.15">
      {line(point(from, at), point(to, at))}
      {line(point(from, at - tick), point(from, at + tick))}
      {line(point(to, at - tick), point(to, at + tick))}
      <g transform={`translate(${tx} ${ty})${vertical ? ' rotate(-90)' : ''}`} stroke="none">
        <rect x={-width / 2} y={-height / 2} width={width} height={height} fill="#fff" />
        <text textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight="600" fill={color}>
          {label}
        </text>
      </g>
    </g>
  );
}

/** Extension line connecting a drawn edge out to a dimension line. */
function ExtLine({
  x1,
  y1,
  x2,
  y2,
  color = '#94A3B8',
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
}) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="0.9" />;
}

/** Thin arrowed vertical dimension used on sectional elevations. */
function ElevDim({
  x,
  y1,
  y2,
  label,
  fontSize = 8.5,
  color = SLATE,
}: {
  x: number;
  y1: number;
  y2: number;
  label: string;
  fontSize?: number;
  color?: string;
}) {
  const mid = (y1 + y2) / 2;
  const width = label.length * (fontSize * 0.54) + 6;
  return (
    <g>
      <line x1={x} y1={y1 + 1.5} x2={x} y2={y2 - 1.5} stroke={color} strokeWidth="0.85" />
      <path d={`M${x - 2.2} ${y1 + 4.8}L${x} ${y1 + 0.5}L${x + 2.2} ${y1 + 4.8}z`} fill={color} />
      <path d={`M${x - 2.2} ${y2 - 4.8}L${x} ${y2 - 0.5}L${x + 2.2} ${y2 - 4.8}z`} fill={color} />
      <g transform={`translate(${x} ${mid}) rotate(-90)`}>
        <rect x={-width / 2} y={-fontSize * 0.65} width={width} height={fontSize * 1.3} fill="#fff" />
        <text textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight="600" fill={color}>
          {label}
        </text>
      </g>
    </g>
  );
}

/** Compact helical spring buffer used inside traction and bed lift pits. */
function SpringBuffer({ x, floorY, height = 22, width = 10, pedestal = false }: {
  x: number;
  floorY: number;
  height?: number;
  width?: number;
  pedestal?: boolean;
}) {
  const pedH = pedestal ? height * 0.36 : 0;
  const springTop = floorY - height;
  const springBot = floorY - pedH;
  const sh = springBot - springTop;
  const hw = width / 2;
  const coils = [0.18, 0.36, 0.54, 0.72, 0.9].map((f, idx) =>
    `${idx % 2 === 0 ? x - hw : x + hw} ${(springTop + sh * f).toFixed(1)}`
  );
  return (
    <g>
      {pedestal && <rect x={x - hw * 0.9} y={springBot} width={width * 0.9} height={pedH} fill={NAVY} />}
      <rect x={x - hw - 1.5} y={springTop - 2} width={width + 3} height="2.6" rx="0.8" fill={NAVY} />
      <polyline
        points={`${x} ${springTop + 0.6} ${coils.join(' ')} ${x} ${springBot}`}
        fill="none"
        stroke={NAVY}
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <rect x={x - hw - 2} y={floorY - 2} width={width + 4} height="2" fill={NAVY} />
    </g>
  );
}

/** Small hoistway wall lamp sconce matching sectional elevation drawings. */
function ShaftLamp({ x, y, side = 'left' }: { x: number; y: number; side?: 'left' | 'right' }) {
  const dir = side === 'left' ? 1 : -1;
  return (
    <g stroke={NAVY} strokeWidth="0.9" fill="#FFFBEB">
      <line x1={x} y1={y} x2={x + dir * 4.5} y2={y} />
      <circle cx={x + dir * 6.5} cy={y} r="2.2" />
    </g>
  );
}

/** Subtle L-shaped staircase wrapping the left and rear of the hydraulic shaft plan. */
function HydraulicStairsWrap({
  outerLeft,
  outerTop,
  outerRight,
  outerBottom,
}: {
  outerLeft: number;
  outerTop: number;
  outerRight: number;
  outerBottom: number;
}) {
  const stairW = 72;
  const stairTopH = 66;
  const wallT = 9;
  const leftEdge = outerLeft - stairW;
  const topEdge = outerTop - stairTopH;
  const leftTreadCount = 6;
  const topTreadCount = 7;
  const leftStepH = (outerBottom - outerTop) / leftTreadCount;
  const topStepW = (outerRight - outerLeft) / topTreadCount;
  const col = 16;

  return (
    <g>
      {/* Outer stair perimeter wall */}
      <rect
        x={leftEdge - wallT}
        y={topEdge - wallT}
        width={outerRight - leftEdge + wallT}
        height={wallT}
        fill="#E2E8F0"
        stroke={STEEL}
        strokeWidth="1"
      />
      <rect
        x={leftEdge - wallT}
        y={topEdge}
        width={wallT}
        height={outerBottom - topEdge}
        fill="#E2E8F0"
        stroke={STEEL}
        strokeWidth="1"
      />

      {/* Top-left stair landing */}
      <rect x={leftEdge} y={topEdge} width={stairW} height={stairTopH} fill="#F8FAFC" stroke={STEEL} strokeWidth="0.9" />
      <text
        x={leftEdge + stairW / 2}
        y={topEdge + stairTopH / 2}
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(-90 ${leftEdge + stairW / 2} ${topEdge + stairTopH / 2})`}
        fontSize="11"
        fontWeight="600"
        letterSpacing="0.08em"
        fill={MUTED}
      >
        STAIRS
      </text>

      {/* Left flight treads */}
      <rect x={leftEdge} y={outerTop} width={stairW} height={outerBottom - outerTop} fill="#F8FAFC" stroke={STEEL} strokeWidth="0.9" />
      {Array.from({ length: leftTreadCount - 1 }, (_, i) => {
        const y = outerTop + (i + 1) * leftStepH;
        return <line key={`lt-${i}`} x1={leftEdge} y1={y} x2={outerLeft} y2={y} stroke="#CBD5E1" strokeWidth="1" />;
      })}

      {/* Top flight treads */}
      <rect x={outerLeft} y={topEdge} width={outerRight - outerLeft} height={stairTopH} fill="#F8FAFC" stroke={STEEL} strokeWidth="0.9" />
      {Array.from({ length: topTreadCount - 1 }, (_, i) => {
        const x = outerLeft + (i + 1) * topStepW;
        return <line key={`tt-${i}`} x1={x} y1={topEdge} x2={x} y2={outerTop} stroke="#CBD5E1" strokeWidth="1" />;
      })}

      {/* Structural corner columns around shaft, matching architectural column markers */}
      {[
        [outerLeft - col / 2, outerTop - col / 2],
        [outerRight - col / 2, outerTop - col / 2],
        [outerLeft - col / 2, outerBottom - col / 2],
        [outerRight - col / 2, outerBottom - col / 2],
      ].map(([cx, cy], idx) => (
        <g key={`col-${idx}`}>
          <rect x={cx} y={cy} width={col} height={col} fill="#fff" stroke={NAVY} strokeWidth="1.2" />
          <line x1={cx} y1={cy} x2={cx + col} y2={cy + col} stroke={STEEL} strokeWidth="0.9" />
          <line x1={cx + col} y1={cy} x2={cx} y2={cy + col} stroke={STEEL} strokeWidth="0.9" />
        </g>
      ))}
    </g>
  );
}

/** Looking down into the lift well, drawn to scale. */
function PlanView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const isHydraulic = plan.id === 'hydraulic';
  const isBed = plan.id === 'bed';
  const isAutoTrack = plan.id === 'mrl' || isBed || isHydraulic;
  const [wellW, wellD] = plan.well;
  const [cabinW, cabinD] = plan.cabin;
  const scale = isHydraulic ? Math.min(300 / wellW, 240 / wellD) : Math.min(330 / wellW, 355 / wellD);
  const wall = isHydraulic ? 18 : 22;
  const px = (mm: number) => mm * scale;

  const x0 = (isHydraulic ? 96 : 68) + wall;
  const y0 = (isHydraulic ? 88 : 50) + wall;
  const w = px(wellW);
  const d = px(wellD);
  // The Bed Lift working drawing depicts the cabin extending close to the rear wall
  // (its template gap callouts do not sum to 3200 mm with a 2400 mm cabin), so we
  // draw a tight rear margin schematically while preserving every verified mm label
  // and printing no unverified clearance numbers; final clearances are set on survey.
  const bedRearVisualGap = 12;
  const cabinBottom = y0 + d - px(plan.doorZone);
  const cabinY = isBed ? y0 + bedRearVisualGap : cabinBottom - px(cabinD);
  const cabin = {
    x: x0 + px(plan.cabinX),
    y: cabinY,
    w: px(cabinW),
    h: isBed ? cabinBottom - cabinY : px(cabinD),
  };
  const door = { x: x0 + px(plan.openingX), w: px(plan.opening) };
  const cx = cabin.x + cabin.w / 2;
  const cy = cabin.y + cabin.h / 2;
  const rearGap = cabin.y - y0;
  const rightGap = x0 + w - (cabin.x + cabin.w);
  const viewW = isHydraulic ? x0 + w + wall + 64 : x0 + w + wall + 56;
  const viewH = isHydraulic ? y0 + d + wall + 94 : y0 + d + wall + 74;
  const outerLeft = x0 - wall;
  const outerTop = y0 - wall;
  const outerRight = x0 + w + wall;
  const outerBottom = y0 + d + wall;
  const pistonX = x0 + px(plan.cabinX) * 0.42;

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label={`${plan.title} plan: lift well ${wellW} by ${wellD} mm, cabin ${cabinW} by ${cabinD} mm, door opening ${plan.opening} mm${isHydraulic ? ', wrapped by an L-shaped staircase with hydraulic piston on the left' : ''}`}
      className="w-full h-auto max-h-[500px]"
    >
      <defs>
        <WallHatch id={hatch} />
      </defs>

      {/* Hydraulic L-shaped staircase wrapping left and top outside shaft walls */}
      {isHydraulic && (
        <HydraulicStairsWrap
          outerLeft={outerLeft}
          outerTop={outerTop}
          outerRight={outerRight}
          outerBottom={outerBottom}
        />
      )}

      {/* Well walls, open at the doorway */}
      <path
        d={`M${outerLeft} ${outerTop}h${w + 2 * wall}v${d + 2 * wall}h${-(outerRight - door.x - door.w)}v${-wall}h${x0 + w - door.x - door.w}v${-d}h${-w}v${d}h${door.x - x0}v${wall}h${-(door.x - outerLeft)}z`}
        fill={`url(#${hatch})`}
        stroke={NAVY}
        strokeWidth="1.5"
      />

      {/* Counterweight and guide rails */}
      {plan.balance === 'rear' && plan.counterweightDbg && (
        <g>
          {[-1, 1].map((side) => {
            const rx = cx + (side * px(plan.counterweightDbg!)) / 2;
            const cwY = y0 + rearGap * 0.48;
            return (
              <g key={`cwr-${side}`} stroke={NAVY} strokeWidth="2.2">
                <line x1={rx} y1={y0} x2={rx} y2={cwY - 6} strokeWidth="1.4" stroke={STEEL} />
                <path d={`M${rx - 5} ${cwY - 4}h10M${rx} ${cwY - 4}v7`} fill="none" />
              </g>
            );
          })}
          <rect
            x={cx - px(plan.counterweightDbg) / 2 + 8}
            y={y0 + rearGap * 0.3}
            width={Math.max(px(plan.counterweightDbg) - 16, 40)}
            height={Math.max(rearGap * 0.36, 12)}
            rx="2"
            fill={STEEL}
            stroke={NAVY}
            strokeWidth="0.9"
          />
          {rearGap >= 42 && (
            <text
              x={cx}
              y={y0 + rearGap * 0.48}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="9"
              fontWeight="700"
              fill="#fff"
              letterSpacing="0.06em"
            >
              C/W
            </text>
          )}
        </g>
      )}
      {plan.balance === 'right' && plan.counterweightDbg && (
        <g>
          {[-1, 1].map((side) => {
            const ry = cy + (side * px(plan.counterweightDbg!)) / 2;
            const cwX = cabin.x + cabin.w + rightGap * 0.6;
            return (
              <g key={`cwrr-${side}`} stroke={NAVY} strokeWidth="2">
                <line x1={x0 + w} y1={ry} x2={cwX + 6} y2={ry} strokeWidth="1.4" stroke={STEEL} />
                <path d={`M${cwX + 4} ${ry - 5}v10M${cwX + 4} ${ry}h-6`} fill="none" />
              </g>
            );
          })}
          <rect
            x={cabin.x + cabin.w + rightGap * 0.34}
            y={cy - px(plan.counterweightDbg) / 2 + 6}
            width={Math.max(rightGap * 0.34, 14)}
            height={Math.max(px(plan.counterweightDbg) - 12, 36)}
            rx="2"
            fill={STEEL}
            stroke={NAVY}
            strokeWidth="0.9"
          />
          <text
            x={cabin.x + cabin.w + rightGap * 0.51}
            y={cy}
            textAnchor="middle"
            dominantBaseline="central"
            transform={`rotate(-90 ${cabin.x + cabin.w + rightGap * 0.51} ${cy})`}
            fontSize="8.5"
            fontWeight="700"
            fill="#fff"
            letterSpacing="0.06em"
          >
            C/W
          </text>
        </g>
      )}
      {plan.balance === 'piston' && (
        <g>
          {/* Twin T-shaped hydraulic rail brackets flanking the piston on the left wall */}
          {[-1, 1].map((side) => {
            const ry = cy + side * 52;
            return (
              <g key={`hbr-${side}`} stroke={NAVY} strokeWidth="1.6" fill="none">
                <line x1={x0} y1={ry} x2={x0 + px(plan.cabinX) * 0.62} y2={ry} stroke={STEEL} />
                <line x1={x0 + px(plan.cabinX) * 0.42} y1={ry} x2={x0 + px(plan.cabinX) * 0.42} y2={ry - side * 12} />
                <line x1={x0 + px(plan.cabinX) * 0.42 - 6} y1={ry - side * 12} x2={x0 + px(plan.cabinX) * 0.42 + 6} y2={ry - side * 12} />
              </g>
            );
          })}
          {/* Circled P matching hydraulic drawing */}
          <circle cx={pistonX} cy={cy} r="14" fill="#fff" stroke={NAVY} strokeWidth="2.4" />
          <circle cx={pistonX} cy={cy} r="10.5" fill="none" stroke={BLUE} strokeWidth="1" />
          <text x={pistonX} y={cy + 0.5} textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="700" fill={NAVY}>
            P
          </text>
        </g>
      )}

      {/* Car guide rails with wall brackets */}
      {plan.carDbg &&
        [-1, 1].map((side) => {
          const railX = cx + (side * px(plan.carDbg!)) / 2;
          const wallX = side === -1 ? x0 : x0 + w;
          return (
            <g key={`cr-${side}`}>
              <path
                d={`M${wallX} ${cy - 7}H${railX + side * 4}M${wallX} ${cy + 7}H${railX + side * 4}`}
                stroke={STEEL}
                strokeWidth="1.4"
              />
              <path
                d={`M${railX} ${cy}h${side * 7}M${railX + side * 7} ${cy - 9}v18`}
                stroke={NAVY}
                strokeWidth="2.8"
              />
            </g>
          );
        })}

      {/* Cabin with subtle ceiling detail and downlights */}
      <rect x={cabin.x} y={cabin.y} width={cabin.w} height={cabin.h} rx="3" fill={TINT} stroke={BLUE} strokeWidth="2.8" />
      <rect
        x={cabin.x + cabin.w * 0.12}
        y={cabin.y + cabin.h * 0.12}
        width={cabin.w * 0.76}
        height={cabin.h * 0.76}
        rx="3"
        fill="none"
        stroke={BLUE}
        strokeOpacity="0.24"
        strokeWidth="1.1"
      />
      {/* Subtle ceiling grille bar near rear of cabin */}
      <rect
        x={cx - cabin.w * 0.18}
        y={cabin.y + cabin.h * 0.19}
        width={cabin.w * 0.36}
        height="3.5"
        rx="1.5"
        fill={BLUE}
        fillOpacity="0.22"
      />
      {/* Subtle circular ceiling medallion outline behind text */}
      <circle cx={cx} cy={cy} r={Math.min(cabin.w, cabin.h) * 0.19} fill="none" stroke={BLUE} strokeOpacity="0.1" strokeWidth="1.4" strokeDasharray="3 3" />
      {[0.22, 0.78].map((fx) =>
        (plan.cabin[1] > 2000 ? [0.2, 0.5, 0.8] : [0.22, 0.78]).map((fy) => (
          <circle
            key={`${fx}-${fy}`}
            cx={cabin.x + cabin.w * fx}
            cy={cabin.y + cabin.h * fy}
            r="4.5"
            fill={BLUE}
            fillOpacity="0.32"
          />
        ))
      )}
      <text x={cx} y={cy - 9} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill={NAVY}>
        Cabin
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={SLATE}>
        {cabinW} × {cabinD}
      </text>

      {/* Car and landing door panels */}
      {isAutoTrack ? (
        <g>
          {/* Telescopic / auto door twin tracks */}
          <rect
            x={cabin.x + 2}
            y={cabin.y + cabin.h + 1}
            width={cabin.w - 4}
            height="4"
            fill="#CBD5E1"
            stroke={NAVY}
            strokeWidth="0.9"
          />
          <rect
            x={door.x}
            y={cabin.y + cabin.h - 2}
            width={door.w * 0.54}
            height="3.5"
            fill={NAVY}
          />
          <rect
            x={door.x + door.w * 0.46}
            y={y0 + d + 2}
            width={door.w * 0.54}
            height="3.5"
            fill={NAVY}
          />
          <rect
            x={door.x}
            y={y0 + d + 6.5}
            width={Math.min(door.w * 1.12, x0 + w - door.x)}
            height="3"
            fill="#CBD5E1"
            stroke={NAVY}
            strokeWidth="0.7"
          />
        </g>
      ) : (
        <g>
          <rect x={door.x} y={cabin.y + cabin.h - 2.5} width={door.w} height="5" fill={NAVY} />
          <rect x={door.x} y={y0 + d + 2} width={door.w} height="5" fill={NAVY} />
        </g>
      )}

      {/* Dimension lines positioned cleanly outside staircase for Hydraulic */}
      {isHydraulic ? (
        <g>
          <ExtLine x1={x0 + w} y1={y0} x2={outerRight + 38} y2={y0} />
          <ExtLine x1={x0 + w} y1={y0 + d} x2={outerRight + 38} y2={y0 + d} />
          <Dimension from={y0} to={y0 + d} at={outerRight + 28} label={`Well depth ${wellD}`} vertical />

          <ExtLine x1={x0} y1={y0 + d} x2={x0} y2={outerBottom + 72} />
          <ExtLine x1={x0 + w} y1={y0 + d} x2={x0 + w} y2={outerBottom + 72} />
          <Dimension from={door.x} to={door.x + door.w} at={outerBottom + 24} label={`${plan.opening}`} color={BLUE} />
          <text x={door.x + door.w / 2} y={outerBottom + 42} textAnchor="middle" fontSize="11.5" fontWeight="600" fill={BLUE}>
            Door opening
          </text>
          <Dimension from={x0} to={x0 + w} at={outerBottom + 66} label={`Well width ${wellW}`} />
        </g>
      ) : (
        <g>
          <ExtLine x1={x0} y1={y0} x2={x0} y2={20} />
          <ExtLine x1={x0 + w} y1={y0} x2={x0 + w} y2={20} />
          <Dimension from={x0} to={x0 + w} at={24} label={`Well width ${wellW}`} />

          <ExtLine x1={x0} y1={y0} x2={20} y2={y0} />
          <ExtLine x1={x0} y1={y0 + d} x2={20} y2={y0 + d} />
          <Dimension from={y0} to={y0 + d} at={24} label={`Well depth ${wellD}`} vertical />

          <Dimension from={door.x} to={door.x + door.w} at={outerBottom + 24} label={`${plan.opening}`} color={BLUE} />
          <text x={door.x + door.w / 2} y={outerBottom + 47} textAnchor="middle" fontSize="12.5" fontWeight="600" fill={BLUE}>
            Door opening
          </text>
        </g>
      )}
    </svg>
  );
}

/**
 * MRL (G+2) side elevation matching the working drawing:
 * raised parapet cap (no machine room), gearless motor + sheave + frame inside top of shaft,
 * suspension ropes to car & rear counterweight, landing doors G–2, Top floor 10 ft dimension,
 * and clean Pit base with no depth number.
 */
function MrlSectionView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const slab = useId();
  const wall = 13;
  const left = 26;
  const inner = 114;
  const right = left + wall + inner; // 153
  const rightOuter = right + wall; // 166
  const capTop = 26;
  const roofY = 44; // top slab level around cap
  const floorY = (i: number) => 390 - i * 106; // G=390, 1=284, 2=178
  const pitY = 438;
  const carW = 62;
  const carH = 74;
  const carX = right - carW - 8; // 83
  const carTop = floorY(0) - carH; // 316
  const cwX = left + wall + 12; // 51
  const cwY = floorY(1) - 42; // 242
  const sheaveX = left + wall + 58; // 97
  const sheaveY = 63; // mounted right near the underside of the roof cap slab (y=38)
  const deflX = cwX + 7; // 58
  const deflY = 82;

  return (
    <svg
      viewBox="0 0 304 472"
      role="img"
      aria-label={`${plan.title} side view, ground plus ${plan.upperFloors} floors, gearless motor mounted inside the shaft top with no machine room`}
      className="w-full h-auto max-h-[500px]"
    >
      <defs>
        <WallHatch id={hatch} />
        <SlabHatch id={slab} />
      </defs>

      {/* Hatched brick/RCC shaft walls with raised shaft parapet cap (no machine room) */}
      <g fill={`url(#${hatch})`} stroke={NAVY} strokeWidth="1.2">
        {/* Continuous left shaft wall & raised parapet cap */}
        <rect x={left} y={capTop} width={wall} height={pitY - capTop} />
        <rect x={left} y={capTop} width={rightOuter - left} height="12" />
        {/* Continuous right wall broken only by clean white doorway cutouts below */}
        <rect x={right} y={capTop} width={wall} height={pitY - capTop} />
      </g>

      {/* Concrete roof overhang slabs & landing floor slabs */}
      <g fill={`url(#${slab})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={left - 10} y={roofY} width={24} height="10" />
        <rect x={rightOuter - 10} y={roofY} width="64" height="10" />
        {[0, 1, 2].map((i) => (
          <rect key={`ms-${i}`} x={right} y={floorY(i)} width="56" height="10" />
        ))}
        <rect x={left} y={pitY} width={inner + 2 * wall} height={wall} />
      </g>

      {/* Landing doorway frames and floor labels */}
      {[0, 1, 2].map((i) => (
        <g key={`md-${i}`}>
          <rect
            x={right - 0.5}
            y={floorY(i) - 68}
            width={wall + 1}
            height="68"
            fill="#fff"
            stroke={NAVY}
            strokeWidth="1"
          />
          <line x1={right + 3} y1={floorY(i) - 68} x2={right + 3} y2={floorY(i)} stroke={BLUE} strokeWidth="1.8" />
          <text x={rightOuter + 24} y={floorY(i) - 9} textAnchor="middle" fontSize="12" fontWeight="700" fill={NAVY}>
            {i === 0 ? 'G' : i}
          </text>
        </g>
      ))}

      {/* Vertical steel guide rails inside shaft */}
      <g stroke={STEEL} strokeWidth="2">
        <line x1={cwX + 7} y1={capTop + 16} x2={cwX + 7} y2={pitY} />
        <line x1={carX + carW / 2} y1={capTop + 18} x2={carX + carW / 2} y2={pitY} stroke={STEEL} strokeWidth="1.6" />
        <line x1={carX + carW + 3} y1={floorY(2) - 96} x2={carX + carW + 3} y2={pitY} stroke={NAVY} strokeWidth="1.3" />
      </g>

      {/* Horizontal MRL steel support frame mounted near the roof top */}
      <g fill="#E2E8F0" stroke={NAVY} strokeWidth="1.1">
        <rect x={left + wall + 4} y={94} width={inner - 14} height="5" />
        <rect x={left + wall + 4} y={103} width={inner - 14} height="4.5" />
        {/* Mounting stanchions */}
        <rect x={sheaveX - 18} y={78} width="6" height="16" fill={STEEL} />
        <rect x={sheaveX + 12} y={78} width="6" height="16" fill={STEEL} />
      </g>

      {/* Compact shaft-mounted control box at upper right near roof slab */}
      <rect x={right - 14} y={48} width="10" height="30" rx="1" fill="#fff" stroke={NAVY} strokeWidth="1.2" />
      <line x1={right - 11.5} y1={54} x2={right - 6.5} y2={54} stroke={BLUE} strokeWidth="1.2" />
      <line x1={right - 11.5} y1={59} x2={right - 6.5} y2={59} stroke={STEEL} strokeWidth="1" />

      {/* Suspension ropes: sheave -> car crosshead, and deflection pulley -> counterweight */}
      <g stroke={NAVY} strokeWidth="1.2" fill="none">
        <line x1={sheaveX + 10} y1={sheaveY} x2={sheaveX + 10} y2={carTop} />
        <line x1={sheaveX + 13} y1={sheaveY} x2={sheaveX + 13} y2={carTop} />
        <path d={`M${sheaveX - 12} ${sheaveY + 4}L${deflX - 4} ${deflY}V${cwY}`} />
        <path d={`M${sheaveX - 9} ${sheaveY + 6}L${deflX - 1} ${deflY + 2}V${cwY}`} />
      </g>

      {/* Deflection pulley */}
      <circle cx={deflX} cy={deflY + 2} r="7" fill="#fff" stroke={NAVY} strokeWidth="1.6" />
      <circle cx={deflX} cy={deflY + 2} r="2.2" fill={NAVY} />

      {/* Gearless MRL traction motor + grooved sheave + brake housing */}
      <rect x={sheaveX - 24} y={sheaveY - 9} width="14" height="18" rx="2" fill={NAVY} />
      <rect x={sheaveX + 14} y={sheaveY - 6} width="8" height="12" rx="1" fill={STEEL} stroke={NAVY} strokeWidth="1" />
      <circle cx={sheaveX} cy={sheaveY} r="17" fill="#fff" stroke={BLUE} strokeWidth="2.8" />
      <circle cx={sheaveX} cy={sheaveY} r="12.5" fill="none" stroke={NAVY} strokeWidth="1" strokeDasharray="3 2" />
      <circle cx={sheaveX} cy={sheaveY} r="4.5" fill={BLUE} />

      {/* Rear counterweight on left rail */}
      <rect x={cwX} y={cwY} width="14" height="54" rx="1.5" fill={STEEL} stroke={NAVY} strokeWidth="1.2" />
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={`cwl-${f}`} x1={cwX + 2} y1={cwY + 54 * f} x2={cwX + 12} y2={cwY + 54 * f} stroke={NAVY} strokeWidth="0.9" />
      ))}

      {/* Car cabin parked at Ground floor with frame & bottom apron/safety block */}
      <rect x={carX} y={carTop} width={carW} height={carH} rx="2" fill={TINT} stroke={BLUE} strokeWidth="2.4" />
      <rect x={carX + carW - 5} y={carTop + 4} width="4" height={carH - 6} fill="#CBD5E1" stroke={NAVY} strokeWidth="0.8" />
      <line x1={carX - 2} y1={carTop} x2={carX + carW + 2} y2={carTop} stroke={NAVY} strokeWidth="2.2" />
      <line x1={carX - 2} y1={carTop + carH} x2={carX + carW + 2} y2={carTop + carH} stroke={NAVY} strokeWidth="2.2" />
      {/* Bottom safety gear block & ribbed apron + buffers in pit zone */}
      <rect x={carX + 6} y={floorY(0)} width="34" height="24" fill="#E2E8F0" stroke={NAVY} strokeWidth="1.1" />
      {[4, 8, 12, 16, 20].map((dy) => (
        <line key={`ap-${dy}`} x1={carX + 6} y1={floorY(0) + dy} x2={carX + 40} y2={floorY(0) + dy} stroke={STEEL} strokeWidth="0.9" />
      ))}
      <SpringBuffer x={carX + 23} floorY={pitY} height={22} width={10} />
      <SpringBuffer x={cwX + 7} floorY={pitY} height={18} width={8} />

      {/* Top floor 10 ft dimension line matching PDF — NO pit depth number */}
      <ExtLine x1={rightOuter} y1={capTop + 12} x2={292} y2={capTop + 12} />
      <ExtLine x1={right + 56} y1={floorY(2)} x2={292} y2={floorY(2)} />
      <ElevDim x={284} y1={capTop + 12} y2={floorY(2)} label="Top floor 10 ft" fontSize={9.6} color={NAVY} />

      {/* Clean motor callout (no machine room), positioned clear of roof slab & Top floor 10 ft dim */}
      <line x1={sheaveX + 22} y1={sheaveY} x2={rightOuter + 10} y2={68} stroke={BLUE} strokeWidth="0.9" strokeDasharray="2 2" />
      <text x={rightOuter + 14} y={71} fontSize="10" fontWeight="700" fill={BLUE}>
        Gearless motor
      </text>
      <text x={rightOuter + 14} y={84} fontSize="9.2" fontWeight="500" fill={SLATE}>
        Inside shaft
      </text>
      <text x={rightOuter + 14} y={96} fontSize="9.2" fontWeight="500" fill={SLATE}>
        No machine room
      </text>

      {/* Pit label only, without depth number */}
      <text x={rightOuter + 16} y={pitY - 12} fontSize="12" fontWeight="700" fill={NAVY}>
        Pit
      </text>
    </svg>
  );
}

/**
 * Traction single-slab (G+3) Hoistway Sectional Elevation faithfully matching the PDF:
 * Hook on ceiling, Control panel, Motor on C-channels, car & sling with diagonal braces at Top Floor,
 * wavy mid-shaft break, counterweight & pulley at Bottom Floor, hoistway lighting & switch,
 * water proofing, pit outlet, Entrance height 2100, Overhead / Travel / Total height / Pit depth,
 * and upward foundation reaction markers R1 / R2.
 */
function TractionSectionView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const slab = useId();
  const wallL = 94;
  const wall = 11;
  const innerL = wallL + wall; // 105
  const innerW = 104;
  const innerR = innerL + innerW; // 209
  const wallR = innerR + wall; // 220

  const roofBot = 58;
  const roofTop = 46;
  const cChanY = 114;
  const topFloorY = 212;
  const topDoorTop = 140; // Entrance height 2100 = 72px
  const midFloorY = 304;
  const botFloorY = 398;
  const botDoorTop = 326; // Entrance height 2100 = 72px
  const pitFloorY = 456;
  const pitSlabBot = 468;

  const motorX = 142;
  const motorY = 89;
  const cwX = 124;
  const cwW = 36;
  const cwTop = 350;
  const cwH = 62;
  const cwCenterX = cwX + cwW / 2; // 142
  const carLeft = 114;
  const carW = 84;
  const carTop = 128;
  const carH = 82;
  const carCenterX = carLeft + carW / 2; // 156

  return (
    <svg
      viewBox="0 0 380 522"
      role="img"
      aria-label={`${plan.title} hoistway sectional elevation, ground plus ${plan.upperFloors} floors, motor on C-channels inside shaft overhead, control panel, hook on ceiling, hoistway lighting, pit outlet, waterproofing, and reaction markers R1 and R2`}
      className="w-full h-auto max-h-[520px]"
    >
      <defs>
        <WallHatch id={hatch} />
        <SlabHatch id={slab} />
      </defs>

      {/* Ceiling & pit slabs */}
      <g fill={`url(#${slab})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={wallL - 10} y={roofTop} width={innerW + 2 * wall + 20} height={roofBot - roofTop} />
        <rect x={wallL} y={pitFloorY} width={innerW + 2 * wall} height={pitSlabBot - pitFloorY} />
        {/* Floor slab stubs on right */}
        <rect x={innerR} y={topFloorY} width="42" height="9" />
        <rect x={innerR} y={midFloorY} width="42" height="9" />
        <rect x={innerR} y={botFloorY} width="42" height="9" />
      </g>

      {/* Shaft masonry walls */}
      <g fill={`url(#${hatch})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={wallL} y={roofBot} width={wall} height={pitFloorY - roofBot} />
        {/* Right wall broken for Top, mid, and Bottom entrances */}
        <rect x={innerR} y={roofBot} width={wall} height={topDoorTop - roofBot} />
        <rect x={innerR} y={topFloorY + 9} width={wall} height={midFloorY - 56 - (topFloorY + 9)} />
        <rect x={innerR} y={midFloorY + 9} width={wall} height={botDoorTop - (midFloorY + 9)} />
        <rect x={innerR} y={botFloorY + 9} width={wall} height={pitFloorY - (botFloorY + 9)} />
      </g>

      {/* Landing doorway frames */}
      {[
        [topDoorTop, topFloorY],
        [midFloorY - 56, midFloorY],
        [botDoorTop, botFloorY],
      ].map(([dy1, dy2], idx) => (
        <g key={`td-${idx}`}>
          <rect x={innerR - 0.5} y={dy1} width={wall + 1} height={dy2 - dy1} fill="#fff" stroke={NAVY} strokeWidth="0.9" />
          <line x1={innerR + 2.5} y1={dy1} x2={innerR + 2.5} y2={dy2} stroke={BLUE} strokeWidth="1.5" />
        </g>
      ))}

      {/* Ceiling lifting U-hooks */}
      <g fill="none" stroke={NAVY} strokeWidth="1.3">
        <path d="M138 58v5a3.5 3.5 0 0 0 7 0v-5" />
        <path d="M164 58v5a3.5 3.5 0 0 0 7 0v-5" />
      </g>

      {/* Control panel mounted inside overhead right wall, clear above C-channel beam */}
      <rect x={180} y={62} width="24" height="49" rx="1.5" fill="#fff" stroke={NAVY} strokeWidth="1.25" />
      <g
        transform="translate(192 86.5) rotate(-90)"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="6.7"
        fontWeight="700"
        fill={NAVY}
        letterSpacing="0.05em"
      >
        <text y="-4.5">CONTROL</text>
        <text y="4.5">PANEL</text>
      </g>

      {/* Horizontal steel C-channels supporting the motor inside hoistway */}
      <g fill="#CBD5E1" stroke={NAVY} strokeWidth="1">
        <rect x={innerL} y={cChanY} width={innerW} height="6" />
        <rect x={innerL} y={cChanY + 6} width={innerW} height="3.5" fill={STEEL} />
      </g>

      {/* Traction motor & sheave sitting on C-channels */}
      <rect x={motorX - 18} y={motorY - 12} width="36" height="24" rx="2.5" fill="#fff" stroke={NAVY} strokeWidth="1.2" />
      <circle cx={motorX} cy={motorY} r="13.5" fill="#fff" stroke={BLUE} strokeWidth="2.4" />
      <circle cx={motorX} cy={motorY} r="5" fill={BLUE} />
      <rect x={motorX - 15} y={motorY + 13} width="7" height="12" fill={STEEL} stroke={NAVY} strokeWidth="0.9" />
      <rect x={motorX + 8} y={motorY + 13} width="7" height="12" fill={STEEL} stroke={NAVY} strokeWidth="0.9" />

      {/* Suspension ropes down to counterweight pulley (through break line) */}
      <g stroke={NAVY} strokeWidth="1.05" opacity="0.85">
        <line x1={cwCenterX - 6} y1={motorY + 4} x2={cwCenterX - 6} y2={cwTop - 10} />
        <line x1={cwCenterX + 6} y1={motorY + 4} x2={cwCenterX + 6} y2={cwTop - 10} />
      </g>

      {/* Car parked at Top Floor inside sling with diagonal brace struts */}
      <rect x={carLeft} y={carTop} width={carW} height={carH} rx="2" fill={TINT} stroke={BLUE} strokeWidth="2" />
      <rect x={carLeft + carW - 5} y={carTop + 4} width="4" height={carH - 6} fill="#CBD5E1" stroke={NAVY} strokeWidth="0.7" />
      {/* Car sling upright & diagonal brace struts matching PDF */}
      <rect x={carCenterX - 4} y={cChanY - 8} width="8" height="106" fill="#fff" fillOpacity="0.85" stroke={NAVY} strokeWidth="1.1" />
      <g stroke={NAVY} strokeWidth="1.2">
        <line x1={carCenterX - 4} y1={carTop + 42} x2={carLeft + 4} y2={carTop + carH} />
        <line x1={carCenterX + 4} y1={carTop + 42} x2={carLeft + carW - 4} y2={carTop + carH} />
      </g>
      <rect x={carLeft + 18} y={carTop + carH} width="12" height="10" fill={STEEL} stroke={NAVY} strokeWidth="0.8" />
      <rect x={carLeft + carW - 30} y={carTop + carH} width="12" height="10" fill={STEEL} stroke={NAVY} strokeWidth="0.8" />

      {/* Counterweight frame & top deflection pulley at Bottom Floor */}
      <rect x={cwX} y={cwTop} width={cwW} height={cwH} rx="1.5" fill="#F1F5F9" stroke={NAVY} strokeWidth="1.3" />
      <rect x={cwX + 4} y={cwTop + 14} width={cwW - 8} height={cwH - 22} fill={STEEL} stroke={NAVY} strokeWidth="0.9" />
      <circle cx={cwCenterX} cy={cwTop - 6} r="7.5" fill="#fff" stroke={BLUE} strokeWidth="1.9" />
      <circle cx={cwCenterX} cy={cwTop - 6} r="2.2" fill={BLUE} />

      {/* Subtle wavy mid-shaft break line */}
      <g fill="none">
        <path d="M84 244c26-10 56 12 86 2s42-8 60-2" stroke="#fff" strokeWidth="6" />
        <path d="M84 241c26-10 56 12 86 2s42-8 60-2" stroke={NAVY} strokeWidth="1" />
        <path d="M84 247c26-10 56 12 86 2s42-8 60-2" stroke={NAVY} strokeWidth="1" />
      </g>

      {/* Pit buffers directly aligned above R2 (counterweight) and R1 (car) */}
      <SpringBuffer x={cwCenterX} floorY={pitFloorY} height={26} width={10} pedestal />
      <SpringBuffer x={carCenterX + 18} floorY={pitFloorY} height={36} width={10} pedestal />

      {/* Hoistway lighting sconces (top, mid, pit) */}
      <ShaftLamp x={innerL} y={76} side="left" />
      <ShaftLamp x={innerL} y={268} side="left" />
      <ShaftLamp x={innerL} y={434} side="left" />

      {/* Pit outlet & lighting switch symbols on inner right pit wall */}
      <g stroke={NAVY} strokeWidth="1" fill="#fff">
        <circle cx={innerR - 6} cy={426} r="4" />
        <circle cx={innerR - 6} cy={426} r="1.2" fill={NAVY} />
        <line x1={innerR} y1={442} x2={innerR - 7} y2={442} />
        <circle cx={innerR - 8} cy={442} r="2" fill={NAVY} />
      </g>

      {/* Floor labels right above slabs */}
      <text x={wallR + 3} y={topFloorY - 3} fontSize="7.6" fontWeight="700" fill={NAVY}>
        Top Floor
      </text>
      <text x={wallR + 3} y={midFloorY - 3} fontSize="7.5" fontWeight="600" fill={MUTED}>
        Mid (G+3)
      </text>
      <text x={wallR + 3} y={botFloorY - 3} fontSize="7.2" fontWeight="700" fill={NAVY}>
        Bottom Floor
      </text>

      {/* Stacked vertical dimensions on right matching PDF elevation */}
      <ExtLine x1={wallR} y1={roofBot} x2={332} y2={roofBot} />
      <ExtLine x1={wallR} y1={topDoorTop} x2={284} y2={topDoorTop} />
      <ExtLine x1={wallR + 42} y1={topFloorY} x2={312} y2={topFloorY} />
      <ExtLine x1={wallR} y1={botDoorTop} x2={284} y2={botDoorTop} />
      <ExtLine x1={wallR + 42} y1={botFloorY} x2={312} y2={botFloorY} />
      <ExtLine x1={wallR} y1={pitFloorY} x2={332} y2={pitFloorY} />

      <ElevDim x={278} y1={topDoorTop} y2={topFloorY} label="Ent. 2100" fontSize={7.8} color={BLUE} />
      <ElevDim x={278} y1={botDoorTop} y2={botFloorY} label="Ent. 2100" fontSize={7.8} color={BLUE} />
      <ElevDim x={278} y1={botFloorY} y2={pitFloorY} label="Pit depth" fontSize={7.8} color={NAVY} />
      <ElevDim x={303} y1={roofBot} y2={topFloorY} label="Overhead" fontSize={8} color={SLATE} />
      <ElevDim x={303} y1={topFloorY} y2={botFloorY} label="Travel" fontSize={8} color={SLATE} />
      <ElevDim x={326} y1={roofBot} y2={pitFloorY} label="Total height" fontSize={8.2} color={NAVY} />

      {/* Left-side crisp leader callouts */}
      <g fontSize="8.5" fontWeight="600" fill={NAVY}>
        {/* Motor on C-channels */}
        <polyline points={`${innerL + 2},${cChanY + 3} 82,${cChanY - 4} 64,${cChanY - 4}`} fill="none" stroke={BLUE} strokeWidth="0.9" />
        <circle cx={innerL + 2} cy={cChanY + 3} r="1.8" fill={BLUE} />
        <text x={80} y={cChanY - 17} textAnchor="end" fill={BLUE}>Motor on</text>
        <text x={80} y={cChanY - 7} textAnchor="end" fill={BLUE}>C-channels</text>

        {/* Hoistway lighting */}
        <polyline points={`${innerL + 3},268 78,260 12,260`} fill="none" stroke={SLATE} strokeWidth="0.85" />
        <text x={78} y={256} textAnchor="end">Hoistway lighting</text>

        {/* Water proofing */}
        <polyline points={`${innerL + 6},${pitFloorY - 2} 80,446 16,446`} fill="none" stroke={SLATE} strokeWidth="0.85" />
        <text x={78} y={442} textAnchor="end">Water proofing</text>
      </g>

      {/* Top ceiling hook callout */}
      <g fontSize="8.5" fontWeight="600" fill={NAVY}>
        <polyline points="141,58 176,26 244,26" fill="none" stroke={SLATE} strokeWidth="0.85" />
        <line x1="168" y1="58" x2="176" y2="26" stroke={SLATE} strokeWidth="0.85" />
        <text x="178" y="22">Hook on ceiling</text>
      </g>

      {/* Pit outlet & hoistway lighting switch callouts on bottom-right */}
      <g fontSize="8.2" fontWeight="600" fill={NAVY}>
        <polyline points={`${innerR - 3},426 238,426 248,476 286,476`} fill="none" stroke={SLATE} strokeWidth="0.75" strokeDasharray="2 1.5" />
        <text x={290} y={479} fill={SLATE}>Pit outlet</text>

        <polyline points={`${innerR - 6},444 226,488 260,488`} fill="none" stroke={SLATE} strokeWidth="0.8" />
        <text x={264} y={491} fill={SLATE}>Lighting switch</text>
      </g>

      {/* Reaction arrows R2 and R1 beneath pit slab */}
      {[
        { x: cwCenterX, label: 'R2' },
        { x: carCenterX + 18, label: 'R1' },
      ].map(({ x, label }) => (
        <g key={label}>
          <line x1={x} y1={pitSlabBot + 16} x2={x} y2={pitSlabBot + 3} stroke={NAVY} strokeWidth="2.2" />
          <path d={`M${x - 4} ${pitSlabBot + 8}L${x} ${pitSlabBot + 1.5}L${x + 4} ${pitSlabBot + 8}z`} fill={NAVY} />
          <text x={x} y={pitSlabBot + 27} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={NAVY}>
            {label}
          </text>
        </g>
      ))}

      {/* Underlined drawing title matching PDF */}
      <text x="160" y="513" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={NAVY}>
        Hoistway Sectional Elevation
      </text>
      <line x1="88" y1="517" x2="232" y2="517" stroke={NAVY} strokeWidth="1" />
    </svg>
  );
}

/**
 * Bed Lift / Traction (G+5) side elevation matching the PDF:
 * wider Machine room above shaft roof slab containing traction motor, sheave & bedplate frame;
 * shaft spanning G+5 (6 stops) with counterweight, car sling, pit ladder, and spring buffers inside Pit.
 */
function BedLiftSectionView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const slab = useId();
  const wall = 12;
  const left = 26;
  const inner = 112;
  const right = left + wall + inner; // 150
  const rightOuter = right + wall; // 162
  const mrRight = 236;
  const mrRoofY = 24;
  const mrFloorY = 96; // top slab of shaft / floor of machine room
  const floors = plan.upperFloors + 1; // 6 stops: G..5
  const floorGap = 49;
  const groundY = 390;
  const floorY = (i: number) => groundY - i * floorGap; // G=390, 5=145
  const pitY = 442;

  const cwX = left + wall + 10; // 48
  const cwTop = 278;
  const cwH = 54;
  const carX = left + wall + 32; // 70
  const carW = 64;
  const carH = 38;
  const carFloor = 3; // mid-upper stop
  const carTop = floorY(carFloor) - carH;
  const sheaveX = carX + carW / 2; // 102

  return (
    <svg
      viewBox="0 0 288 472"
      role="img"
      aria-label={`${plan.title} side view, ground plus ${plan.upperFloors} floors, machine room above the shaft with pit ladder and spring buffers`}
      className="w-full h-auto max-h-[500px]"
    >
      <defs>
        <WallHatch id={hatch} />
        <SlabHatch id={slab} />
      </defs>

      {/* Machine room enclosure walls & ceiling above shaft roof slab */}
      <g fill={`url(#${hatch})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={left} y={mrRoofY} width={wall} height={mrFloorY - mrRoofY} />
        <rect x={mrRight - wall} y={mrRoofY} width={wall} height={mrFloorY - mrRoofY} />
      </g>
      <g fill={`url(#${slab})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={left} y={mrRoofY} width={mrRight - left} height="9" />
        {/* Extended machine room floor slab */}
        <rect x={left - 8} y={mrFloorY} width={mrRight - left + 16} height="10" />
      </g>
      {/* Ceiling lifting hook inside machine room */}
      <path d="M98 33v5a3.5 3.5 0 0 0 7 0v-5" fill="none" stroke={NAVY} strokeWidth="1.2" />

      {/* Machine room traction motor, bedplate frame & sheaves */}
      <g>
        <rect x={left + wall + 8} y={mrFloorY - 9} width="98" height="9" fill="#CBD5E1" stroke={NAVY} strokeWidth="1.1" />
        <rect x={left + wall + 22} y={mrFloorY - 26} width="54" height="17" fill="#E2E8F0" stroke={NAVY} strokeWidth="1.1" />
        {/* Main traction motor housing */}
        <rect x={sheaveX - 28} y={mrFloorY - 46} width="26" height="20" rx="2" fill={NAVY} />
        {/* Main grooved traction sheave */}
        <circle cx={sheaveX} cy={mrFloorY - 36} r="13" fill="#fff" stroke={BLUE} strokeWidth="2.5" />
        <circle cx={sheaveX} cy={mrFloorY - 36} r="4" fill={BLUE} />
        {/* Secondary deflection sheave */}
        <circle cx={cwX + 7} cy={mrFloorY - 19} r="10" fill="#fff" stroke={NAVY} strokeWidth="1.8" />
        <circle cx={cwX + 7} cy={mrFloorY - 19} r="3" fill={NAVY} />
      </g>

      {/* Shaft walls & floor slabs spanning G+5 */}
      <g fill={`url(#${hatch})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={left} y={mrFloorY + 10} width={wall} height={pitY - (mrFloorY + 10)} />
        <rect x={right} y={mrFloorY + 10} width={wall} height={pitY - (mrFloorY + 10)} />
      </g>
      <g fill={`url(#${slab})`} stroke={NAVY} strokeWidth="1.2">
        {Array.from({ length: floors }, (_, i) => (
          <rect key={`bs-${i}`} x={right} y={floorY(i)} width="54" height="8" />
        ))}
        <rect x={left} y={pitY} width={inner + 2 * wall} height={wall} />
      </g>

      {/* Guide rails & suspension ropes through machine room slab openings */}
      <g stroke={STEEL} strokeWidth="1.6">
        <line x1={cwX + 7} y1={mrFloorY + 10} x2={cwX + 7} y2={pitY} />
        <line x1={carX + carW / 2} y1={mrFloorY + 10} x2={carX + carW / 2} y2={pitY} />
      </g>
      <g stroke={NAVY} strokeWidth="1.15">
        <line x1={cwX + 7} y1={mrFloorY - 10} x2={cwX + 7} y2={cwTop} />
        <line x1={sheaveX} y1={mrFloorY - 24} x2={sheaveX} y2={carTop - 16} />
      </g>

      {/* Landing doorways and G..5 labels */}
      {Array.from({ length: floors }, (_, i) => (
        <g key={`bd-${i}`}>
          <rect x={right - 0.5} y={floorY(i) - 36} width={wall + 1} height="36" fill="#fff" stroke={NAVY} strokeWidth="0.95" />
          <line x1={right + 2.5} y1={floorY(i) - 36} x2={right + 2.5} y2={floorY(i)} stroke={BLUE} strokeWidth="1.6" />
          <text x={rightOuter + 24} y={floorY(i) - 8} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={NAVY}>
            {i === 0 ? 'G' : i}
          </text>
        </g>
      ))}

      {/* Counterweight frame */}
      <rect x={cwX} y={cwTop} width="14" height={cwH} rx="1.5" fill={STEEL} stroke={NAVY} strokeWidth="1.1" />

      {/* Bed lift car inside long vertical sling */}
      <rect x={carX} y={carTop} width={carW} height={carH} rx="2" fill={TINT} stroke={BLUE} strokeWidth="2.3" />
      <rect x={carX + carW - 5} y={carTop + 3} width="4" height={carH - 5} fill="#CBD5E1" stroke={NAVY} strokeWidth="0.7" />
      <rect x={sheaveX - 3.5} y={carTop - 16} width="7" height={carH + 22} fill="#fff" fillOpacity="0.85" stroke={NAVY} strokeWidth="1.1" />

      {/* Pit ladder (vertical rails + amber-bronze rungs matching PDF) */}
      <g stroke={LADDER} strokeWidth="2.1" strokeLinecap="round">
        <line x1={right - 22} y1={groundY - 22} x2={right - 22} y2={pitY - 3} />
        <line x1={right - 10} y1={groundY - 22} x2={right - 10} y2={pitY - 3} />
        {[0, 1, 2, 3, 4, 5, 6].map((r) => {
          const ry = groundY - 14 + r * 10;
          return <line key={`rung-${r}`} x1={right - 22} y1={ry} x2={right - 10} y2={ry} strokeWidth="1.7" />;
        })}
      </g>

      {/* Pit spring buffers (left counterweight + right car pedestal buffer) */}
      <SpringBuffer x={cwX + 7} floorY={pitY} height={24} width={9} />
      <SpringBuffer x={sheaveX - 6} floorY={pitY} height={32} width={10} pedestal />

      {/* Labels */}
      <text x={mrRight + 6} y={56} fontSize="10.5" fontWeight="700" fill={NAVY}>
        Machine
      </text>
      <text x={mrRight + 6} y={69} fontSize="10.5" fontWeight="700" fill={NAVY}>
        room
      </text>
      <text x={rightOuter + 14} y={pitY - 16} fontSize="12" fontWeight="700" fill={NAVY}>
        Pit
      </text>
    </svg>
  );
}

/**
 * Hydraulic (G+2) side elevation (PDF contains plan only):
 * side-acting multi-stage cylinder & piston on the left (matching P on PlanView),
 * hydraulic yoke bracket, G+2 telescopic landing doors, no machine room, and pit buffer.
 */
function HydraulicSectionView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const slab = useId();
  const wall = 13;
  const left = 36;
  const inner = 114;
  const right = left + wall + inner; // 163
  const rightOuter = right + wall; // 176
  const roofY = 36;
  const floorGap = 108;
  const groundY = 390;
  const floorY = (i: number) => groundY - i * floorGap; // G=390, 1=282, 2=174
  const pitY = 440;
  const carX = left + wall + 34; // 83
  const carW = 66;
  const carH = 74;
  const carTop = floorY(1) - carH; // 208
  const cylX = left + wall + 14; // 63

  return (
    <svg
      viewBox="0 0 288 472"
      role="img"
      aria-label={`${plan.title} side view, ground plus ${plan.upperFloors} floors, hydraulic cylinder and piston on the left side with no machine room`}
      className="w-full h-auto max-h-[500px]"
    >
      <defs>
        <WallHatch id={hatch} />
        <SlabHatch id={slab} />
      </defs>

      {/* Shaft masonry walls — flat single slab roof, no machine room */}
      <g fill={`url(#${hatch})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={left} y={roofY} width={wall} height={pitY - roofY} />
        <rect x={right} y={roofY} width={wall} height={pitY - roofY} />
      </g>
      <g fill={`url(#${slab})`} stroke={NAVY} strokeWidth="1.2">
        <rect x={left - 6} y={roofY} width={inner + 2 * wall + 12} height="11" />
        {[0, 1, 2].map((i) => (
          <rect key={`hs-${i}`} x={right} y={floorY(i)} width="56" height="10" />
        ))}
        <rect x={left} y={pitY} width={inner + 2 * wall} height={wall} />
      </g>

      {/* Telescopic landing doors on right & G/1/2 labels */}
      {[0, 1, 2].map((i) => (
        <g key={`hd-${i}`}>
          <rect x={right - 0.5} y={floorY(i) - 68} width={wall + 1} height="68" fill="#fff" stroke={NAVY} strokeWidth="0.95" />
          <line x1={right + 2.5} y1={floorY(i) - 68} x2={right + 2.5} y2={floorY(i)} stroke={BLUE} strokeWidth="1.5" />
          <line x1={right + 6} y1={floorY(i) - 68} x2={right + 6} y2={floorY(i)} stroke={STEEL} strokeWidth="1.2" />
          <text x={rightOuter + 24} y={floorY(i) - 9} textAnchor="middle" fontSize="12" fontWeight="700" fill={NAVY}>
            {i === 0 ? 'G' : i}
          </text>
        </g>
      ))}

      {/* Vertical guide rail behind cylinder on left wall */}
      <line x1={cylX - 7} y1={roofY + 14} x2={cylX - 7} y2={pitY} stroke={STEEL} strokeWidth="2.2" />

      {/* Multi-stage hydraulic cylinder & piston on left (matching P on PlanView) */}
      <g>
        {/* Base anchor plate */}
        <rect x={cylX - 10} y={pitY - 5} width="20" height="5" fill={NAVY} />
        {/* Outer cylinder barrel */}
        <rect x={cylX - 6.5} y={326} width="13" height={pitY - 331} fill="#94A3B8" stroke={NAVY} strokeWidth="1.2" />
        {/* Cylinder packing collar */}
        <rect x={cylX - 8.5} y={321} width="17" height="5.5" rx="1" fill={NAVY} />
        {/* Mid ram stage */}
        <rect x={cylX - 4.2} y={266} width="8.4" height="55" fill="#CBD5E1" stroke={NAVY} strokeWidth="1" />
        <rect x={cylX - 5.6} y={262} width="11.2" height="4.5" rx="0.8" fill={NAVY} />
        {/* Inner polished piston rod */}
        <rect x={cylX - 2.4} y={carTop + 26} width="4.8" height={262 - (carTop + 26)} fill="#F1F5F9" stroke={NAVY} strokeWidth="0.95" />
        {/* Side-acting hydraulic bracket / yoke arm attached to car sling */}
        <path d={`M${cylX - 5} ${carTop + 26}H${carX}v8H${cylX - 5}z`} fill={STEEL} stroke={NAVY} strokeWidth="1" />
        <path d={`M${cylX} ${carTop + 34}L${carX} ${carTop + 56}`} stroke={NAVY} strokeWidth="1.8" />
        {/* Subtle hydraulic supply line */}
        <path d={`M${cylX - 6.5} ${pitY - 14}H${left - 12}V${pitY - 38}`} fill="none" stroke={BLUE} strokeWidth="1.4" strokeDasharray="3 2" />
        <circle cx={left - 12} cy={pitY - 40} r="2.5" fill={BLUE} />
      </g>

      {/* Cabin with telescopic door panels */}
      <rect x={carX} y={carTop} width={carW} height={carH} rx="2" fill={TINT} stroke={BLUE} strokeWidth="2.4" />
      <rect x={carX + carW - 7} y={carTop + 4} width="3" height={carH - 6} fill="#CBD5E1" stroke={NAVY} strokeWidth="0.7" />
      <rect x={carX + carW - 3.5} y={carTop + 4} width="2.5" height={carH - 6} fill={NAVY} />
      <line x1={carX - 2} y1={carTop} x2={carX + carW + 2} y2={carTop} stroke={NAVY} strokeWidth="2" />
      <line x1={carX - 2} y1={carTop + carH} x2={carX + carW + 2} y2={carTop + carH} stroke={NAVY} strokeWidth="2" />

      {/* Pit buffer pedestal under cabin center */}
      <SpringBuffer x={carX + carW / 2} floorY={pitY} height={24} width={10} pedestal />

      {/* P indicator badge linking visually to PlanView */}
      <circle cx={18} cy={356} r="10.5" fill="#fff" stroke={NAVY} strokeWidth="1.8" />
      <text x={18} y={356.5} textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="700" fill={NAVY}>
        P
      </text>
      <text x={18} y={302} textAnchor="middle" transform="rotate(-90 18 302)" fontSize="10" fontWeight="600" fill={SLATE}>
        Hydraulic piston
      </text>
      <text x={20} y={441} textAnchor="middle" fontSize="8.2" fontWeight="600" fill={BLUE}>
        Oil line
      </text>

      {/* Clean labels on right */}
      <text x={rightOuter + 14} y={66} fontSize="10" fontWeight="600" fill={SLATE}>
        No machine
      </text>
      <text x={rightOuter + 14} y={78} fontSize="10" fontWeight="600" fill={SLATE}>
        room
      </text>
      <text x={rightOuter + 14} y={pitY - 14} fontSize="12" fontWeight="700" fill={NAVY}>
        Pit
      </text>
    </svg>
  );
}

/** Side view through the shaft, matched to each lift type's engineering drawing. */
function SectionView({ plan }: { plan: LiftPlan }) {
  if (plan.id === 'mrl') return <MrlSectionView plan={plan} />;
  if (plan.id === 'traction') return <TractionSectionView plan={plan} />;
  if (plan.id === 'bed') return <BedLiftSectionView plan={plan} />;
  return <HydraulicSectionView plan={plan} />;
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-[#0B1F3B] text-right tabular-nums">{children}</dd>
    </div>
  );
}

/** One sample plan: plan view, side view and its key sizes. */
export function LiftPlanCard({ plan }: { plan: LiftPlan }) {
  const size = ([w, d]: [number, number]) => `${w} × ${d}`;
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center p-5 sm:p-8">
        <figure className="sm:col-span-7">
          <PlanView plan={plan} />
          <figcaption className="mt-3 text-center text-xs font-medium text-slate-500">
            {plan.id === 'hydraulic' ? 'Plan view with staircase (mm)' : 'Plan view (mm)'}
          </figcaption>
        </figure>
        <figure className="sm:col-span-5 max-w-[340px] w-full mx-auto">
          <SectionView plan={plan} />
          <figcaption className="mt-3 text-center text-xs font-medium text-slate-500">
            Side view, G+{plan.upperFloors}
            {plan.id === 'hydraulic' ? ' (illustrative)' : ''}
          </figcaption>
        </figure>
      </div>
      <div className="lg:col-span-4 p-6 sm:p-8 bg-[#FAFBFD] border-t lg:border-t-0 lg:border-l border-slate-200">
        <h3 className="text-xl font-semibold text-[#0B1F3B]">{plan.title}</h3>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{plan.summary}</p>
        <dl className="mt-5">
          <Fact label="Floors">G+{plan.upperFloors}</Fact>
          <Fact label="Lift well">{size(plan.well)}</Fact>
          <Fact label="Cabin">{size(plan.cabin)}</Fact>
          <Fact label="Door opening">{plan.opening}</Fact>
          {plan.wallOpening && <Fact label="Wall opening">{plan.wallOpening}</Fact>}
          {plan.doors && <Fact label="Doors">{plan.doors}</Fact>}
          {plan.carDbg && <Fact label="Car guide rails (DBG)">{plan.carDbg}</Fact>}
          {plan.counterweightDbg && <Fact label="Counterweight rails (DBG)">{plan.counterweightDbg}</Fact>}
          {plan.topFloor && <Fact label="Top floor height">{plan.topFloor}</Fact>}
          {plan.pit && <Fact label="Pit">{plan.pit}</Fact>}
          <Fact label="Machine room">{plan.machine === 'room' ? 'Above the shaft' : 'Not required'}</Fact>
        </dl>
        <p className="mt-4 text-xs text-slate-500 leading-relaxed">
          Sizes in mm unless marked. Sample layout only: we confirm final sizes after a site survey.
        </p>
      </div>
    </div>
  );
}

/** All sample plans with a switch between lift types. */
export function LiftPlansExplorer() {
  const [activeId, setActiveId] = useState(LIFT_PLANS[0].id);
  const active = LIFT_PLANS.find((p) => p.id === activeId) ?? LIFT_PLANS[0];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a lift plan">
        {LIFT_PLANS.map((plan) => (
          <button
            key={plan.id}
            type="button"
            aria-pressed={plan.id === active.id}
            onClick={() => setActiveId(plan.id)}
            className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
              plan.id === active.id
                ? 'bg-[#1E5EFF] text-white'
                : 'bg-white border border-slate-200 text-[#0B1F3B] hover:border-[#1E5EFF]/50'
            }`}
          >
            {plan.label}
          </button>
        ))}
      </div>
      <LiftPlanCard plan={active} />
    </div>
  );
}
