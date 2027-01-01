import { memo, useId } from 'react'
import { slotMachines } from './arcade-data.mjs'
import { SlotSymbol } from './slot-symbols'
import './slot-stage.css'

const labels = [
  'melancia',
  'cerejas',
  'estrela',
  'diamante',
  'sino',
  'limão',
  'uvas',
  'sete',
  'curinga',
  'coroa',
  'ás',
  'rei',
  'dama',
]

export function SymbolArt({ icon }) {
  if (icon >= 13) return <Medallion cover={icon - 13} />
  return icon < 10 ? (
    <SlotSymbol index={icon} />
  ) : (
    <span className={'vs-letter vs-letter-' + icon} aria-hidden="true">
      {'AKQ'[icon - 10]}
    </span>
  )
}

// As duas faixas extras só existem durante o giro. O resultado é sempre o do servidor.
export const Reels = memo(function Reels({ index, board, before, rolling, speed }) {
  const machine = slotMachines[index]
  if (machine.sectors) return <Wheel {...{ machine, board, before, rolling, speed }} />
  const hits = new Set(rolling ? [] : board.hits.flat())
  const announce = machine.lines.length === 1 ? board.grid.slice(3, 6) : board.grid
  return (
    <div
      className={
        'vs-window' + (machine.lines.length === 1 ? ' vs-center-only' : '') + (rolling ? ' is-spinning' : '')
      }
      role="img"
      aria-label={
        rolling ? 'Rolos girando' : announce.map((n) => labels[n] ?? machine.specialName).join(', ')
      }
    >
      {Array.from({ length: machine.columns }, (_, col) => {
        const cells = [col, col + machine.columns, col + 2 * machine.columns]
        const duration = speed * (0.64 + (0.36 * col) / (machine.columns - 1))
        return (
          <div className="vs-reel" key={col}>
            <div className="vs-strip" key={board.spins} style={{ animationDuration: duration + 'ms' }}>
              {cells.map((n) => (
                <div key={n} className={'vs-cell' + (hits.has(n) ? ' vs-hit' : '')}>
                  <SymbolArt icon={board.grid[n]} />
                </div>
              ))}
              {rolling &&
                cells.map((n) => (
                  <div key={'f' + n}>
                    <SymbolArt icon={machine.symbols[(n + board.spins) % machine.symbols.length]} />
                  </div>
                ))}
              {rolling &&
                cells.map((n) => (
                  <div key={'o' + n}>
                    <SymbolArt icon={before.grid[n]} />
                  </div>
                ))}
            </div>
          </div>
        )
      })}
    </div>
  )
})

export function SlotStage(props) {
  const { index } = props
  const m = slotMachines[index]
  if (index === 0) {
    return (
      <div className="vs-stage">
        <div className="vs-cabinet">
          <div className="vs-marquee" aria-label={m.name}>
            <b>Sete</b>
            <b>de Ouro</b>
          </div>
          <div className="vs-frame">
            <i className="vs-bulbs" aria-hidden="true" />
            <Reels {...props} />
            <i className="vs-bulbs" aria-hidden="true" />
          </div>
        </div>
      </div>
    )
  }
  const badge = m.special ?? (m.sectors ? 2 : 1)
  return (
    <div className="vs-stage vs-theater" data-columns={m.columns}>
      <div className="vs-plaque">
        <SymbolArt icon={badge} />
        <b>{m.name}</b>
        <SymbolArt icon={badge} />
      </div>
      {m.sectors ? (
        <Reels {...props} />
      ) : (
        <div className="vs-case">
          <i className="vs-bulbs" aria-hidden="true" />
          <Reels {...props} />
          <i className="vs-bulbs" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

function Metal({ id }) {
  return (
    <linearGradient id={id} x2=".18" y2="1">
      <stop stopColor="#b05c05" />
      <stop offset=".1" stopColor="#ffe660" />
      <stop offset=".25" stopColor="#ffffe6" />
      <stop offset=".45" stopColor="#ffbb05" />
      <stop offset=".61" stopColor="#f88200" />
      <stop offset=".83" stopColor="#fff588" />
      <stop offset="1" stopColor="#c75d05" />
    </linearGradient>
  )
}

function WheelWings({ fire }) {
  const id = useId()
  return (
    <svg className="vs-wings" viewBox="-260 -180 520 360" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2=".06" y2="0">
          <stop stopColor={fire ? '#eb0923' : '#5e45ff'} />
          <stop offset=".45" stopColor={fire ? '#ff520b' : '#ff23db'} />
          <stop offset=".86" stopColor={fire ? '#ffbf0c' : '#05e7ff'} />
          <stop offset="1" stopColor={fire ? '#ffde49' : '#e2feff'} />
        </linearGradient>
      </defs>
      {[1, -1].map((dir) => (
        <g key={dir} transform={'scale(' + dir + ' 1)'} fill={'url(#' + id + ')'} strokeLinejoin="round">
          {fire ? (
            <>
              <path
                stroke="#de143c"
                strokeWidth="3"
                d="M119 102Q225 89 219 24Q210 34 202 32C231 4 222-24 251-72Q210-63 200-30Q200-48 205-58Q177-52 169-28Q183-58 171-92Q149-61 99-73Z"
              />
              <path
                fill="#ffd83d"
                d="M133 78C180 76 194 47 198 33L182 39Q210-1 217-28C201-4 190-13 175 18L158-7Z"
              />
              <path d="M212-87L221-119L223-94ZM230 8L255-14L242 10L227 19Z" />
              <path fill="#fff2a0" d="M125 70Q167 66 176 23L154 37L132-17Z" />
            </>
          ) : (
            <>
              <path
                d="M116-42L251-80L227-39L174-28L230-20L203 10L166 7L207 32L182 57L141 30Z"
                stroke="#fbb4ff"
                strokeWidth="3"
              />
              <path d="M152-28L230-61L153-39ZM156-10L209-12L162-4ZM150 12L185 36L148 20Z" fill="white" />
              <path
                d="M188-113L194-96L211-90L194-84L188-66L182-84L165-90L182-96ZM225 34L229 46L242 50L229 54L225 67L221 54L208 50L221 46Z"
                stroke="#fff"
                strokeWidth="2"
              />
            </>
          )}
        </g>
      ))}
    </svg>
  )
}

// Cada setor começa no centro do ângulo marcado. Gira apenas o disco, mantendo o ponteiro no topo.
function Wheel({ machine, board, before, rolling, speed }) {
  const id = useId()
  const { sectors, cover, jackpot } = machine
  const step = 360 / sectors.length
  const result = sectors[board.grid[0]]
  const colors =
    cover === 22 ? ['#6c0b37', '#fb1f22', '#ea4314', '#b42134'] : ['#4e1173', '#0075f6', '#de0091', '#00a68a']
  const metal = 'url(#' + id + 'gold)'
  return (
    <div
      className={'vs-wheel' + (rolling ? ' is-spinning' : '')}
      role="img"
      aria-label={
        rolling
          ? 'Roda girando'
          : !board.spins
            ? 'Roda de prêmios'
            : result
              ? 'Multiplicador ' + result + ' vezes'
              : 'Sem prêmio'
      }
    >
      <WheelWings fire={cover === 22} />
      <svg viewBox="-180 -180 360 360" aria-hidden="true">
        <defs>
          <Metal id={id + 'gold'} />
          <radialGradient id={id + 'gloss'}>
            <stop offset=".2" stopColor="#110032" stopOpacity=".8" />
            <stop offset=".45" stopColor="#30051b" stopOpacity=".06" />
            <stop offset=".81" stopColor="#ffffff" stopOpacity=".21" />
            <stop offset=".96" stopColor="#510539" stopOpacity=".39" />
            <stop offset="1" stopColor="#000014" stopOpacity=".7" />
          </radialGradient>
        </defs>
        <circle r="169" fill="#48102f" stroke={metal} strokeWidth="7" />
        <circle r="164" fill={colors[0]} stroke="#341334" strokeWidth="2" />
        {Array.from({ length: 36 }, (_, i) => (
          <circle
            key={i}
            transform={'rotate(' + i * 10 + ')'}
            cy="-157"
            r="4.4"
            fill="#ffffcf"
            stroke="#ffb326"
            strokeWidth="1.8"
          />
        ))}
        <g
          key={board.spins}
          className="vs-disc"
          style={{
            '--from': -step * before.grid[0] + 'deg',
            '--to': (speed > 500 ? 1080 : 720) - step * board.grid[0] + 'deg',
            animationDuration: speed + 'ms',
          }}
        >
          {sectors.map((n, i) => (
            <g key={i} transform={'rotate(' + i * step + ')'}>
              <path
                d="M0 0L-38.3 -142.96A148 148 0 0 1 38.3 -142.96Z"
                fill={n === jackpot ? '#fca100' : !n ? colors[0] : colors[1 + (Math.floor(i / 2) % 3)]}
                stroke="#ffe390"
                strokeWidth="2.6"
              />
              <circle cx="-36" cy="-134.35" r="3.6" fill={metal} />
            </g>
          ))}
          <circle r="148" fill={'url(#' + id + 'gloss)'} stroke={metal} strokeWidth="4.5" />
          {sectors.map((n, i) => (
            <g key={i} transform={'rotate(' + i * step + ')'}>
              <text
                y="-95"
                fontSize={n >= 10 ? 24 : 29}
                stroke="#490425"
                strokeWidth="4"
                fill={n === jackpot ? '#ffff83' : n ? 'white' : '#e0acd7'}
              >
                {n ? n + '×' : '0'}
              </text>
              {n > 0 && <path fill={metal} d="M0-87L3-81L10-80L5-75L6-68L0-71L-6-68L-5-75L-10-80L-3-81Z" />}
            </g>
          ))}
        </g>
        <circle r="54" stroke="#521236" strokeWidth="11" fill="#210d45" />
        <circle r="54" stroke={metal} strokeWidth="8" fill="#250043" />
        <circle r="42" stroke="#ffe996" strokeWidth="1.8" fill={colors[0]} />
        <path d="M-39-5A39 39 0 0 1 39-5Q-12-18-39 14" fill="#fff" opacity=".18" />
        {board.spins && !rolling ? (
          <text y="12" fontSize="35" fill="#ffef8b" stroke="#440114" strokeWidth="3">
            {result}×
          </text>
        ) : (
          <path
            d="M0-32L9-12L32-10L15 6L20 29L0 18L-20 29L-15 6L-32-10L-9-12Z"
            fill={metal}
            stroke="#fff5af"
            strokeWidth="2"
          />
        )}
        <path d="M-21-173Q0-182 21-173L0-129Z" fill="#440421" stroke="#430623" strokeWidth="7" />
        <path d="M-21-174Q0-182 21-174L0-130Z" fill="#ff0e31" stroke={metal} strokeWidth="5" />
        <path d="M-12-170L-5-170L0-146Z" fill="white" />
      </svg>
    </div>
  )
}

// O medalhão dourado identifica o símbolo especial de cada tema, inclusive na tabela de prêmios.
const enamel = [
  'fc2077',
  '243edf',
  'ef4f17',
  '118bf3',
  '4d9a24',
  '6425f6',
  '006754',
  null,
  '0494c8',
  '8714b6',
  '1281d8',
  '056345',
  'ca187a',
  'dc3e09',
  '4d15aa',
  '1172a6',
  '06924d',
  '6430bf',
  '007747',
  'c3358b',
  '840c41',
  '90192a',
  null,
  '3870dc',
  null,
  '0966d6',
  '146a70',
  '3811b7',
  '0084b3',
  '951860',
  'cb243b',
  '0758a8',
  'ad0043',
  '36108d',
  'df027a',
  '076ca9',
  'b52b2b',
  '281a80',
]

function Medallion({ cover }) {
  const id = useId()
  const ink = (paint) => 'url(#' + id + paint + ')'
  return (
    <svg
      className="vs-symbol"
      viewBox="0 0 100 100"
      aria-hidden="true"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <Metal id={id + 'metal'} />
        <radialGradient id={id + 'back'} cx=".4" cy=".22" r=".81">
          <stop stopColor="#fffcff" />
          <stop offset=".35" stopColor={'#' + enamel[cover]} />
          <stop offset=".75" stopColor={'#' + enamel[cover]} />
          <stop offset="1" stopColor="#250534" />
        </radialGradient>
        <radialGradient id={id + 'pearl'} cx=".33" cy=".23" r=".8">
          <stop stopColor="#fff" />
          <stop offset=".52" stopColor="#ffffea" />
          <stop offset=".85" stopColor="#adcefa" />
          <stop offset="1" stopColor="#6f7cb5" />
        </radialGradient>
        <linearGradient id={id + 'red'} x2=".3" y2="1">
          <stop stopColor="#ffafe6" />
          <stop offset=".3" stopColor="#ff315d" />
          <stop offset=".75" stopColor="#bf0038" />
          <stop offset="1" stopColor="#ff1d68" />
        </linearGradient>
        <linearGradient id={id + 'jade'} x2=".5" y2="1">
          <stop stopColor="#ecff82" />
          <stop offset=".4" stopColor="#9be100" />
          <stop offset=".7" stopColor="#00bb64" />
          <stop offset="1" stopColor="#006856" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="52" r="46" fill="#8c3c00" stroke="#45122c" strokeWidth="2" />
      <circle cx="50" cy="49" r="45" fill={ink('metal')} stroke="#ffc236" strokeWidth="2" />
      <circle cx="50" cy="49" r="40" fill={ink('back')} stroke="#863d15" strokeWidth="2" />
      <circle cx="50" cy="49" r="38" stroke="#ffe899" fill="none" strokeWidth="1.4" />
      <path d="M12 39Q23 5 58 11Q26 12 12 39M56 86Q74 81 84 62Q82 79 56 86" fill="#fff" opacity=".8" />
      <g transform="translate(10 8) scale(.8)" stroke="#490c28" strokeWidth="3.2" fill={ink('metal')}>
        <Emblem cover={cover} gold={ink('metal')} red={ink('red')} pearl={ink('pearl')} jade={ink('jade')} />
      </g>
      <path
        fill="#fff"
        d="M22 4Q23 15 33 16Q23 17 22 29Q21 17 11 16Q21 15 22 4M79 70Q80 78 87 79Q80 80 79 88Q78 80 71 79Q78 78 79 70"
      />
    </svg>
  )
}

function Emblem({ cover, gold, red, pearl, jade }) {
  const night = '#221035'
  switch (cover) {
    case 0:
      return (
        <g transform="rotate(25 50 50)">
          <path d="M45 48H55V96H45Z" fill={pearl} />
          <circle cx="50" cy="37" r="34" fill={red} />
          <path
            d="M28 46C15 10 78 2 71 41C66 69 24 55 42 33Q50 26 55 37"
            fill="none"
            stroke="#fff5d8"
            strokeWidth="9"
          />
        </g>
      )
    case 1:
      return (
        <>
          <path d="M49 2H81L57 38H81L28 99L42 56H18Z" />
          <path d="M52 7H71L25 51ZM51 43L69 44L35 84Z" fill="#fffdb7" stroke="none" />
        </>
      )
    case 2:
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} transform={'rotate(' + 45 * i + ' 50 50)'} d="M50 0L59 21L50 23L41 21Z" />
          ))}
          <circle cx="50" cy="50" r="25" />
          <path d="M33 47Q39 30 53 33" fill="none" stroke="white" strokeWidth="5" />
        </>
      )
    case 3:
      return (
        <path d="M44 98V66Q14 63 14 37L8 38L17 12L32 36L25 35Q23 50 44 54V26H36L50 0L64 26H56V54Q77 50 75 35L68 36L83 12L92 38L86 37Q86 63 56 66V98Z" />
      )
    case 4:
      return (
        <>
          <path d="M34 35Q6 40 17 8L33 25H67L83 8Q94 40 66 35" />
          <path
            d="M31 24Q49 17 69 24Q99 19 96 47L78 43L76 72L63 86H37L24 72L22 43L4 47Q1 19 31 24"
            fill={pearl}
          />
          <path d="M48 21Q34 48 24 43L11 39Q14 22 48 21M73 26Q99 33 88 41Q75 40 73 26" fill={night} />
          <ellipse cx="50" cy="73" rx="30" ry="16" fill="#ff989f" />
          <path d="M35 44V50M65 44V50M39 70V73M61 70V73" strokeWidth="7" />
        </>
      )
    case 5:
      return (
        <>
          <path
            d="M30 60C2 68 4 28 29 43L25 49Q13 43 18 55H30ZM48 39Q45 27 57 21Q69 16 62 8Q90 15 68 29Q60 33 61 39"
            fill={pearl}
          />
          <path d="M35 42Q49 18 64 42ZM39 66H59L67 81H31Z" />
          <path d="M18 41Q58 50 92 30Q84 53 71 54C62 78 27 76 18 41Z" />
          <path d="M32 51L53 50L42 58Z" fill="#fff" stroke="none" />
        </>
      )
    case 6:
      return (
        <>
          <path d="M50 3L82 24V72L50 97L18 72V24Z" fill={jade} stroke={gold} strokeWidth="7" />
          <path d="M50 8L66 31H34L50 88L21 70V25ZM78 26V68L50 88L66 31Z" fill="#bbffba" stroke="none" />
          <path d="M35 32H65L50 84Z" fill="#009e71" stroke="#5dffd1" />
        </>
      )
    case 8:
      return (
        <>
          <path d="M22 82C7 58 12 19 42 16Q70 17 70 50L47 65L64 86Z" fill={night} />
          <path d="M53 23Q91 11 96 56Q86 48 58 53Z" />
          <path d="M81 33Q91 37 96 55L82 51Z" fill={red} />
          <path d="M48 21Q60 23 60 35V53Q25 53 54 83L37 79Q8 18 48 21" fill={pearl} />
          <circle cx="43" cy="35" r="5" fill={night} />
        </>
      )
    case 9:
      return (
        <>
          <path d="M39 13H61V32C104 53 83 92 50 92C17 92-4 53 39 32Z" fill={pearl} />
          <path d="M20 56Q40 40 56 54Q70 62 80 52C93 98 10 100 20 56Z" fill={red} />
          <path d="M31 10H69V24H31Z" />
          <circle cx="35" cy="55" r="7" fill="white" stroke="none" />
        </>
      )
    case 10:
      return (
        <>
          <path d="M50 80Q-17 44 18 27Q25 11 38 17Q50 5 62 17Q75 11 82 27Q117 44 50 80" fill="#ff9ad1" />
          <path d="M20 29L50 71L80 29M38 18L50 71L62 18M21 72Q50 80 79 72L68 85H32Z" />
          <circle cx="50" cy="56" r="24" fill={pearl} />
          <ellipse cx="42" cy="45" rx="9" ry="5" transform="rotate(-28 42 45)" fill="#fff" stroke="none" />
        </>
      )
    case 11:
      return (
        <>
          <path d="M17 84Q27 72 23 63Q8 13 85 12Q80 93 36 77L24 91Z" fill={jade} stroke="#ffe79c" />
          <path
            d="M25 76L71 26M36 60V41M36 60L58 57M53 43L65 41"
            stroke="#fff8a6"
            fill="none"
            strokeWidth="4"
          />
        </>
      )
    case 12:
    case 14:
      return (
        <>
          <path d="M50 88C-39 29 27-9 50 27C73-9 139 29 50 88Z" fill={red} stroke={gold} strokeWidth="6" />
          {cover === 12 ? (
            <path d="M12 91L14 73L64 23L58 16L92 8L84 42L77 35L27 85Z" />
          ) : (
            <path
              d="M14 35L30 19L46 32L27 38L50 81L75 38L51 31L72 20L86 35L50 81Z"
              fill="#ffabcd"
              stroke="none"
            />
          )}
        </>
      )
    case 13:
      return (
        <>
          <path
            d="M24 87Q37 59 17 33L36 34L19 8L51 25L62 11L65 32L77 40L75 50L92 57L83 75L68 71L51 63L60 89Z"
            fill={red}
            stroke={gold}
            strokeWidth="5"
          />
          <path d="M31 34L52 39L47 44ZM56 41L73 47L64 52ZM64 68L70 81L75 71" fill={pearl} />
          <path d="M50 48L55 56L42 60L43 78L37 68Z" stroke="none" />
        </>
      )
    case 15:
      return (
        <>
          <path d="M10 36Q50-23 90 36L76 68L83 83L61 80L50 95L39 80L17 83L24 68Z" />
          <path d="M13 39H87M18 52H82M23 65H77M25 75H75" stroke="#0050a2" strokeWidth="6" />
          <path d="M28 37H72L66 70L50 82L34 70Z" />
          <path d="M34 48L44 52L43 47M66 48L56 52L57 47M44 66H56" strokeWidth="4" />
          <path d="M50 8L57 24L50 35L43 24Z" fill={red} />
        </>
      )
    case 16:
      return (
        <>
          <path d="M49 34C-11 41 37-23 49 34C63-23 111 41 49 34Z" />
          <path d="M16 41H84V82H16Z" fill={red} />
          <path d="M11 31H89V48H11Z" fill={jade} />
          <path d="M42 31H58V82H42Z" />
        </>
      )
    case 17:
      return (
        <>
          {[
            [24, 20],
            [4, 50],
            [44, 50],
          ].map(([x, y]) => (
            <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
              <path d="M1 31L8 9L24 0H49L51 21L40 31Z" />
              <path d="M8 9H33L49 0M33 9L40 30" fill="none" stroke="#913b13" />
            </g>
          ))}
        </>
      )
    case 18:
    case 28:
    case 30:
      return (
        <>
          {cover === 30 && (
            <path
              d="M50 0L65 9L83 12L86 29L98 51L85 69L80 85L61 88L50 100L37 88L18 85L14 72L2 54L14 32L20 13L39 9Z"
              fill={red}
            />
          )}
          <g fill={cover === 28 ? pearl : gold}>
            <circle cx="24" cy="31" r="13" />
            <circle cx="76" cy="31" r="13" />
            <path d="M50 18C15 18 5 78 50 84C95 78 85 18 50 18Z" />
          </g>
          <ellipse cx="50" cy="65" rx="20" ry="13" fill={pearl} />
          <path d="M35 45V49M65 45V49" strokeWidth="7" />
          <path d="M39 58Q50 54 61 58L50 67Z" fill={night} />
          {cover === 18 && (
            <path d="M25 28L30 29M49 28H51M70 29L75 28M38 33H39M61 33H62M25 55V57M75 55V57" strokeWidth="6" />
          )}
        </>
      )
    case 19:
      return (
        <>
          <path d="M16 52H84L73 84H27Z" />
          <path d="M31 61L36 80M50 61V80M69 61L64 80" stroke="#ab3811" strokeWidth="5" />
          <path
            d="M15 59Q3 44 21 41Q20 26 34 28Q48 12 62 26Q80 27 78 39Q94 41 85 57L71 54L58 61L42 55L29 61Z"
            fill="#ff81b2"
          />
          <path d="M30 40L39 39M57 38L67 40M48 47H52" stroke="white" strokeWidth="5" />
          <circle cx="50" cy="18" r="11" fill={red} />
        </>
      )
    case 20:
      return (
        <>
          <path d="M50 84Q17 87 12 52Q40 50 50 75Q60 50 88 52Q83 87 50 84" fill={jade} />
          <path d="M50 75Q3 66 23 23L33 29Q52 2 73 28L82 27Q91 65 50 75Z" fill={red} />
          <path
            d="M25 32Q67 37 51 71M75 31L55 45M34 28Q49 18 61 30L48 34"
            fill="none"
            stroke="#ff99a7"
            strokeWidth="5"
          />
        </>
      )
    case 21:
      return (
        <>
          <circle cx="50" cy="50" r="39" fill={red} stroke={pearl} strokeWidth="10" strokeDasharray="14 12" />
          <circle cx="50" cy="50" r="27" fill={night} stroke={gold} strokeWidth="5" />
          <path d="M50 30Q84 55 55 56L60 67H40L45 56Q16 55 50 30Z" stroke="none" />
        </>
      )
    case 23:
      return (
        <>
          <path d="M26 46C-1-3 37-11 45 39H55C63-11 101-3 74 46C114 102-14 102 26 46Z" fill={pearl} />
          <path d="M25 19L33 37M75 19L67 37" stroke="#eb6b93" strokeWidth="7" />
          <path d="M34 56V61M66 56V61" strokeWidth="7" />
          <path d="M42 68H58L50 75Z" fill={red} />
        </>
      )
    case 25:
      return (
        <>
          <path d="M12 23H88L54 55V78L71 84H29L46 78V55Z" fill={pearl} />
          <path d="M25 31H75L50 53Z" fill={red} />
          <circle cx="74" cy="24" r="14" fill={jade} />
          <path d="M64 24H84M74 14V34" stroke="white" strokeWidth="3" />
        </>
      )
    case 26:
      return (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <ellipse
              key={i}
              transform={'rotate(' + i * 60 + ' 50 50)'}
              cx="50"
              cy="26"
              rx="15"
              ry="21"
              fill={red}
              stroke="#fff6ca"
            />
          ))}
          <circle cx="50" cy="50" r="17" />
        </>
      )
    case 27:
      return (
        <>
          <path d="M50 91C-24 36 29 8 50 8C71 8 124 36 50 91" fill={jade} />
          <path d="M22 40Q47 41 44 65Q22 64 22 40M78 40Q53 41 56 65Q78 64 78 40M44 75H56" fill={night} />
          <path d="M30 47H33M68 47H71" stroke="white" strokeWidth="5" />
        </>
      )
    case 29:
      return (
        <>
          <path d="M50 4Q120 78 50 92Q-20 78 50 4Z" stroke={gold} strokeWidth="7" fill={red} />
          <path d="M50 13L39 56L21 63ZM50 14L79 63L59 55ZM39 56L50 86L59 55Z" fill="#ffc2de" stroke="none" />
        </>
      )
    case 31:
      return (
        <>
          <path
            d="M22 43L18 2L39 31H61L82 2L78 43L70 60L64 84L50 94L36 84L30 60Z"
            fill={night}
            stroke={gold}
            strokeWidth="5"
          />
          <path d="M27 42L44 49L42 56L34 53ZM73 42L56 49L58 56L66 53ZM49 55L58 78H42Z" stroke="none" />
          <path d="M50 25L55 35L50 45L45 35Z" fill="#00fcff" />
        </>
      )
    case 32:
      return (
        <>
          <path d="M39 51Q58 44 69 10" fill="none" stroke="#ffd939" strokeWidth="7" />
          <path d="M62 19Q47 0 28 12Q41 40 62 19" fill={jade} />
          <path d="M46 46C4 26 8 86 44 87C84 90 91 31 46 46Z" />
          <ellipse cx="32" cy="54" rx="8" ry="4" transform="rotate(-32 32 54)" fill="white" stroke="none" />
        </>
      )
    case 33:
      return (
        <>
          <path d="M13 83Q19 78 18 47C18 0 82 0 82 47Q81 78 87 83L67 75L50 90L33 75Z" fill={pearl} />
          <path d="M37 40V47M63 40V47" strokeWidth="9" />
          <ellipse cx="50" cy="63" rx="5" ry="8" fill={night} />
        </>
      )
    case 34:
      return (
        <>
          <circle cx="50" cy="50" r="39" fill={pearl} />
          <path d="M19 28H81V45H12ZM19 72H81L88 55H12Z" fill="#40cdff" stroke="none" />
          <path
            d="M50 11V89M50 11C17 17 17 83 50 89C83 83 83 17 50 11M14 35H86M11 53H89M17 72H83"
            stroke="#4b3cbd"
            fill="none"
          />
          <path d="M60 12L65 31L85 36L65 41L60 60L55 41L35 36L55 31Z" fill="#fff" stroke="none" />
        </>
      )
    case 35:
      return (
        <>
          <path d="M12 78V39Q12 19 30 19H70Q88 19 88 39V78Z" fill="#aa401f" stroke={gold} strokeWidth="7" />
          <path d="M25 20V78M75 20V78M12 47H88" stroke={gold} strokeWidth="8" />
          <path d="M38 39H62V63H38Z" />
          <path d="M50 48V55" strokeWidth="6" />
        </>
      )
    case 36:
      return (
        <>
          <path d="M50 21Q79 17 80 45L93 71L73 70L62 90H38L27 70L7 71L20 45Q21 17 50 21Z" fill={red} />
          <path d="M50 46Q18 45 15 9Q27 30 46 30L50 15L54 30Q73 30 85 9Q82 45 50 46" />
          <path d="M27 50H73L65 74L50 81L35 74Z" fill={night} />
          <path d="M32 55L46 61L36 62ZM68 55L54 61L64 62Z" stroke="none" />
        </>
      )
    case 37:
      return (
        <>
          <path d="M60 6C-22 24 32 124 85 66Q26 69 60 6Z" />
          <path d="M72 12L78 26L94 27L81 37L85 54L72 44L59 54L63 37L50 27L66 26Z" fill={pearl} />
        </>
      )
  }
}
