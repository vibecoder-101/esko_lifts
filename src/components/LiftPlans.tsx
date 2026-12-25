import { useId, useState, type ReactNode } from 'react';
import { LIFT_PLANS, type LiftPlan } from '../data/liftPlans';

const NAVY = '#0B1F3B';
const BLUE = '#1E5EFF';
const STEEL = '#8794A8';

/** Diagonal hatching used for walls, as on a building drawing. */
function WallHatch({ id }: { id: string }) {
  return (
    <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="7" height="7" fill="#E3E8F0" />
      <line x1="0" y1="0" x2="0" y2="7" stroke="#A9B4C5" strokeWidth="1.6" />
    </pattern>
  );
}

/** Dimension line with end ticks and a label, horizontal or vertical. */
function Dimension({
  from,
  to,
  at,
  label,
  vertical = false,
  color = NAVY,
}: {
  from: number;
  to: number;
  at: number;
  label: string;
  vertical?: boolean;
  color?: string;
}) {
  const mid = (from + to) / 2;
  const point = (along: number, across: number) => (vertical ? [across, along] : [along, across]);
  const line = (a: number[], b: number[]) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
  const [tx, ty] = point(mid, at);
  const width = label.length * 7.2 + 12;
  return (
    <g stroke={color} strokeWidth="1.2">
      {line(point(from, at), point(to, at))}
      {line(point(from, at - 5), point(from, at + 5))}
      {line(point(to, at - 5), point(to, at + 5))}
      <g transform={`translate(${tx} ${ty})${vertical ? ' rotate(-90)' : ''}`} stroke="none">
        <rect x={-width / 2} y={-9} width={width} height={18} fill="#fff" />
        <text textAnchor="middle" dominantBaseline="central" fontSize="13" fontWeight="600" fill={color}>
          {label}
        </text>
      </g>
    </g>
  );
}

/** Looking down into the lift well, drawn to scale. */
function PlanView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const [wellW, wellD] = plan.well;
  const [cabinW, cabinD] = plan.cabin;
  const scale = Math.min(330 / wellW, 360 / wellD);
  const wall = 22;
  const px = (mm: number) => mm * scale;

  const x0 = 70 + wall;
  const y0 = 50 + wall;
  const w = px(wellW);
  const d = px(wellD);
  const cabin = {
    x: x0 + px(plan.cabinX),
    y: y0 + d - px(plan.doorZone + cabinD),
    w: px(cabinW),
    h: px(cabinD),
  };
  const door = { x: x0 + px(plan.openingX), w: px(plan.opening) };
  const cx = cabin.x + cabin.w / 2;
  const cy = cabin.y + cabin.h / 2;
  const rearGap = cabin.y - y0;
  const rightGap = x0 + w - (cabin.x + cabin.w);
  const viewW = x0 + w + wall + 62;
  const viewH = y0 + d + wall + 72;

  return (
    <svg
      viewBox={`0 0 ${viewW} ${viewH}`}
      role="img"
      aria-label={`${plan.title} plan: lift well ${wellW} by ${wellD} mm, cabin ${cabinW} by ${cabinD} mm, door opening ${plan.opening} mm`}
      className="w-full h-auto max-h-[500px]"
    >
      <defs>
        <WallHatch id={hatch} />
      </defs>

      {/* Well walls, open at the doorway */}
      <path
        d={`M${x0 - wall} ${y0 - wall}h${w + 2 * wall}v${d + 2 * wall}h${-(x0 + w + wall - door.x - door.w)}v${-wall}h${x0 + w - door.x - door.w}v${-d}h${-w}v${d}h${door.x - x0}v${wall}h${-(door.x - x0 + wall)}z`}
        fill={`url(#${hatch})`}
        stroke={NAVY}
        strokeWidth="1.6"
      />

      {/* Counterweight or piston */}
      {plan.balance === 'rear' && plan.counterweightDbg && (
        <rect
          x={cx - px(plan.counterweightDbg) / 2}
          y={y0 + rearGap * 0.26}
          width={px(plan.counterweightDbg)}
          height={rearGap * 0.46}
          rx="2"
          fill={STEEL}
        />
      )}
      {plan.balance === 'right' && plan.counterweightDbg && (
        <rect
          x={cabin.x + cabin.w + rightGap * 0.42}
          y={cy - px(plan.counterweightDbg) / 2}
          width={rightGap * 0.4}
          height={px(plan.counterweightDbg)}
          rx="2"
          fill={STEEL}
        />
      )}
      {plan.balance === 'piston' && (
        <g>
          <circle cx={x0 + px(plan.cabinX) * 0.42} cy={cy} r="14" fill="#fff" stroke={STEEL} strokeWidth="4" />
          <circle cx={x0 + px(plan.cabinX) * 0.42} cy={cy} r="5" fill={STEEL} />
        </g>
      )}

      {/* Car guide rails */}
      {plan.carDbg &&
        [-1, 1].map((side) => {
          const railX = cx + (side * px(plan.carDbg!)) / 2;
          return (
            <path
              key={side}
              d={`M${railX} ${cy}h${side * 7}M${railX + side * 7} ${cy - 9}v18`}
              stroke={NAVY}
              strokeWidth="3"
            />
          );
        })}

      {/* Cabin with ceiling lights */}
      <rect x={cabin.x} y={cabin.y} width={cabin.w} height={cabin.h} rx="3" fill="#F2F6FF" stroke={BLUE} strokeWidth="3" />
      <rect
        x={cabin.x + cabin.w * 0.13}
        y={cabin.y + cabin.h * 0.13}
        width={cabin.w * 0.74}
        height={cabin.h * 0.74}
        rx="3"
        fill="none"
        stroke={BLUE}
        strokeOpacity="0.28"
      />
      {[0.22, 0.78].map((fx) =>
        (plan.cabin[1] > 2000 ? [0.2, 0.5, 0.8] : [0.22, 0.78]).map((fy) => (
          <circle
            key={`${fx}-${fy}`}
            cx={cabin.x + cabin.w * fx}
            cy={cabin.y + cabin.h * fy}
            r="4.5"
            fill={BLUE}
            fillOpacity="0.3"
          />
        ))
      )}
      <text x={cx} y={cy - 9} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill={NAVY}>
        Cabin
      </text>
      <text x={cx} y={cy + 10} textAnchor="middle" dominantBaseline="central" fontSize="13" fill="#475569">
        {cabinW} × {cabinD}
      </text>

      {/* Car and landing doors */}
      <rect x={door.x} y={cabin.y + cabin.h - 2.5} width={door.w} height="5" fill={NAVY} />
      <rect x={door.x} y={y0 + d + 2} width={door.w} height="5" fill={NAVY} />

      <Dimension from={x0} to={x0 + w} at={24} label={`Well width ${wellW}`} />
      <Dimension from={y0} to={y0 + d} at={24} label={`Well depth ${wellD}`} vertical />
      <Dimension from={door.x} to={door.x + door.w} at={y0 + d + wall + 24} label={`${plan.opening}`} color={BLUE} />
      <text x={door.x + door.w / 2} y={y0 + d + wall + 48} textAnchor="middle" fontSize="13" fontWeight="600" fill={BLUE}>
        Door opening
      </text>
    </svg>
  );
}

/** Side view through the shaft: floors, machine position and pit. Not to scale. */
function SectionView({ plan }: { plan: LiftPlan }) {
  const hatch = useId();
  const floors = plan.upperFloors + 1;
  const room = plan.machine === 'room';
  const hydraulic = plan.machine === 'hydraulic';
  const wall = 14;
  const left = 34;
  const inner = 92;
  const right = left + wall + inner;
  const roofY = room ? 96 : 30;
  const pitY = 442;
  const groundY = 396;
  const headroom = hydraulic ? 16 : 40;
  const gap = (groundY - roofY - headroom) / floors;
  const floorY = (i: number) => groundY - i * gap;
  const carH = Math.min(gap * 0.74, 78);
  const carFloor = hydraulic ? 1 : Math.floor(plan.upperFloors / 2);
  const carX = left + wall + 30;
  const carW = 56;
  const carTop = floorY(carFloor) - carH;
  const machineY = room ? roofY - 26 : roofY + 25;
  // Doors are on the right here, so a rear counterweight hangs on the left, reached over a small pulley
  const rear = plan.balance === 'rear';
  const carMid = carX + carW / 2;
  const sheaveX = rear ? carMid - 15 : carMid;
  const carRopeX = rear ? carMid : carMid - 15;
  const weightX = rear ? left + wall + 11 : carMid + 15;
  const weightTop = floorY(plan.upperFloors - carFloor) - carH * 0.7;
  const label = { fontSize: 12.5, fontWeight: 600, fill: NAVY } as const;

  return (
    <svg
      viewBox="0 0 250 470"
      role="img"
      aria-label={`${plan.title} side view, ground plus ${plan.upperFloors} floors, ${
        room ? 'machine room above the shaft' : 'no machine room'
      }`}
      className="w-full h-auto max-h-[500px]"
    >
      <defs>
        <WallHatch id={hatch} />
      </defs>
      <g fill={`url(#${hatch})`} stroke={NAVY} strokeWidth="1.4">
        {room && <path d={`M${left} ${roofY}V26h${inner + 2 * wall}v${roofY - 26}h${-wall}V${26 + wall}H${left + wall}V${roofY}z`} />}
        {/* Shaft walls, roof slab and pit */}
        <path
          d={`M${left} ${roofY}h${inner + 2 * wall}V${pitY + wall}H${left}zM${left + wall} ${roofY + (room ? 8 : wall)}V${pitY}H${right}V${roofY + (room ? 8 : wall)}z`}
          fillRule="evenodd"
        />
        {Array.from({ length: floors }, (_, i) => (
          <rect key={i} x={right} y={floorY(i)} width="66" height="9" />
        ))}
      </g>

      {/* Doorways and floor names */}
      {Array.from({ length: floors }, (_, i) => (
        <g key={i}>
          <rect x={right - 0.7} y={floorY(i) - carH * 0.86} width={wall + 1.4} height={carH * 0.86} fill="#fff" stroke={NAVY} strokeWidth="1" />
          <text x={right + 40} y={floorY(i) - 9} textAnchor="middle" {...label}>
            {i === 0 ? 'G' : i}
          </text>
        </g>
      ))}

      {hydraulic ? (
        <g stroke={STEEL}>
          <line x1={left + wall + 14} y1={pitY} x2={left + wall + 14} y2={carTop + carH * 0.45} strokeWidth="5" />
          <line x1={left + wall + 14} y1={pitY} x2={left + wall + 14} y2={groundY - gap * 0.5} strokeWidth="11" />
          <line x1={left + wall + 14} y1={carTop + carH * 0.45} x2={carX} y2={carTop + carH * 0.45} strokeWidth="5" />
        </g>
      ) : (
        <g>
          <g stroke={NAVY} strokeWidth="1.3" fill="none">
            <path d={`M${carRopeX} ${machineY}V${carTop}`} />
            <path d={rear ? `M${sheaveX - 14} ${machineY + 6}L${weightX} ${machineY + 24}V${weightTop}` : `M${weightX} ${machineY}V${weightTop}`} />
            {rear && <circle cx={weightX + 5} cy={machineY + 25} r="4.5" fill="#fff" />}
          </g>
          <rect x={weightX - 6} y={weightTop} width="12" height={carH * 0.7} rx="2" fill={STEEL} />
          <circle cx={sheaveX} cy={machineY} r="15" fill="#fff" stroke={BLUE} strokeWidth="3" />
          <circle cx={sheaveX} cy={machineY} r="4" fill={BLUE} />
        </g>
      )}
      <rect x={carX} y={carTop} width={carW} height={carH} rx="3" fill="#F2F6FF" stroke={BLUE} strokeWidth="2.6" />

      {room && (
        <text x={right + wall + 8} y={62} {...label}>
          Machine room
        </text>
      )}
      {!room && !hydraulic && (
        <text x={right + wall + 8} y={machineY + 4} {...label} fill={BLUE}>
          Motor
        </text>
      )}
      {hydraulic && (
        <text x={left - 10} y={floorY(0) - gap * 0.25} transform={`rotate(-90 ${left - 10} ${floorY(0) - gap * 0.25})`} textAnchor="middle" {...label} fill="#475569">
          Piston
        </text>
      )}
      <text x={right + wall + 8} y={pitY - 4} {...label}>
        Pit
      </text>
    </svg>
  );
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
      <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-5 gap-6 items-center p-5 sm:p-8">
        <figure className="sm:col-span-3">
          <PlanView plan={plan} />
          <figcaption className="mt-3 text-center text-xs font-medium text-slate-500">Plan view (mm)</figcaption>
        </figure>
        <figure className="sm:col-span-2 max-w-[260px] w-full mx-auto">
          <SectionView plan={plan} />
          <figcaption className="mt-3 text-center text-xs font-medium text-slate-500">
            Side view, G+{plan.upperFloors}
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
