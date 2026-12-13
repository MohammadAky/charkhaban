import { getDictionary } from '@/lib/i18n'

const labels = getDictionary('fa')

const basinCategories = new Set(['wastewater-treatment', 'industrial-wastewater'])

/**
 * Decorative category artwork for places where a real product photo is missing.
 * It is an editorial category illustration, not an exact process schematic.
 */
export function TechnicalIllustration({ category, compact = false }: { category: string; compact?: boolean }) {
  return <figure className={compact ? 'site-technical-figure is-compact' : 'site-technical-figure'}>
    <div className="site-technical-drawing">
      <svg viewBox="0 0 480 240" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {drawing(category)}
      </svg>
    </div>
    {!compact && <figcaption>{labels.catalogUI.schematicLabel}</figcaption>}
  </figure>
}

function drawing(category: string) {
  if (category === 'water-treatment') return <WaterFilters />
  if (basinCategories.has(category)) return <WastewaterBasins />
  if (category === 'treatment-chemicals') return <LabGlassware />
  return <FilterFunnel />
}

function WaterFilters() {
  return <>
    <path d="M16 100h80" />
    <path d="M88 92l8 8-8 8" />
    {[96, 196, 296].map((x) => <g key={x}>
      <rect x={x} y="56" width="76" height="136" rx="12" />
      <path d={`M${x + 12} 96h52M${x + 12} 126h52M${x + 12} 156h52`} strokeWidth={1.5} />
    </g>)}
    <path d="M172 100h24M272 100h24" />
    <circle cx="184" cy="100" r="7" />
    <circle cx="284" cy="100" r="7" />
    <path d="M372 100h60v76" />
    <path d="M424 168l8 8 8-8" />
    <path d="M72 192h332" strokeWidth={1.5} />
  </>
}

function WastewaterBasins() {
  return <>
    <path d="M8 90h40" />
    <path d="M40 82l8 8-8 8" />
    <rect x="48" y="64" width="150" height="112" rx="8" />
    <rect x="282" y="64" width="150" height="112" rx="8" />
    <path d="M56 104h134M290 104h134" strokeWidth={1.5} />
    <path d="M112 64v78M346 64v78" strokeWidth={1.5} />
    <circle cx="82" cy="146" r="5" />
    <circle cx="160" cy="152" r="4" />
    <circle cx="314" cy="146" r="5" />
    <circle cx="394" cy="152" r="4" />
    <path d="M198 90h84" />
    <path d="M274 82l8 8-8 8" />
    <circle cx="240" cy="90" r="9" />
    <path d="M432 90h40" />
    <path d="M464 82l8 8-8 8" />
    <path d="M123 176v28h234v-28" strokeWidth={1.5} strokeDasharray="6 6" />
  </>
}

function LabGlassware() {
  return <>
    <path d="M74 44v48L40 160q-8 16 10 16h52q18 0 10-16L90 92V44" />
    <path d="M68 44h28" />
    <path d="M46 148h72" strokeWidth={1.5} />
    <circle cx="58" cy="164" r="4" />
    <circle cx="80" cy="160" r="3" />
    <circle cx="102" cy="166" r="4" />
    <rect x="210" y="96" width="86" height="84" rx="6" />
    <path d="M206 96h94" />
    <path d="M218 128h70" strokeWidth={1.5} />
    <path d="M276 110h12M276 118h12M276 150h12" strokeWidth={1.5} />
    <circle cx="352" cy="72" r="11" />
    <circle cx="406" cy="52" r="8" />
    <circle cx="398" cy="108" r="9" />
    <path d="M362 67l36-11M360 82l30 21" strokeWidth={1.5} />
  </>
}

function FilterFunnel() {
  return <>
    <path d="M24 56h108" />
    <path d="M124 48l8 8-8 8" />
    <path d="M132 56h216l-86 94v52h-44v-52z" />
    <path d="M154 80h172M181 110h118M209 140h62" strokeWidth={1.5} />
    <path d="M240 212c8 10 8 18 0 18s-8-8 0-18z" />
  </>
}
