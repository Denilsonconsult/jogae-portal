import { useId } from 'react'

// Cada símbolo define apenas as tintas que usa. Os gradientes acompanham o tamanho da peça.
function Paint({ id, colors, light, horizontal = false }) {
  const stops = colors.split(' ')
  const shades = stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={'#' + c} />)
  return light ? (
    <radialGradient id={id} cx={light[0]} cy={light[1]} r={light[2]}>
      {shades}
    </radialGradient>
  ) : (
    <linearGradient id={id} x2={horizontal ? 1 : 0} y2={horizontal ? 0 : 1}>
      {shades}
    </linearGradient>
  )
}

function Shine({ x, y, size = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      fill="white"
      d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"
    />
  )
}

function Leaf({ transform }) {
  return (
    <g transform={transform}>
      <path d="M0 0Q1-24 38-18C26 3 11 6 0 0Z" fill="#14a135" stroke="#076442" strokeWidth="2" />
      <path d="M2-2Q5-21 36-17C25-15 14-12 2-2" fill="#a5ec22" />
      <path d="M2 0Q17-12 31-14Q20-10 2 0" fill="#cfff53" />
      <path d="M8-9Q15-16 25-16Q14-14 8-9" fill="white" />
    </g>
  )
}

function Watermelon({ id, ink }) {
  return (
    <>
      <defs>
        <Paint id={id + 'rind'} colors="24c04f 0b9a38 036d4b 0cbd52" />
        <Paint id={id + 'flesh'} colors="ff8984 ff4b57 fb152f c60138" light={[0.35, 0.25, 0.8]} />
      </defs>
      <g transform="rotate(-12 50 52)">
        <path
          d="M6 63L47 11Q49 8 53 11L94 62L92 72Q51 115 8 73Z"
          fill={ink('rind')}
          stroke="#065d43"
          strokeWidth="2.3"
        />
        <path
          d="M14 72L22 78L24 84L17 79ZM31 83L39 85L41 90L34 88ZM49 87L56 86L54 92L49 92ZM66 84L73 80L71 87L64 90ZM82 74L89 68L87 76L80 82"
          fill="#81dd1f"
        />
        <path d="M6 63Q50 106 94 62L89 56L11 56Z" fill="#94eb2e" stroke="#067235" strokeWidth="2.4" />
        <path d="M9 61Q50 102 91 61L85 54H15Z" fill="#faffbe" />
        <path
          d="M13 58L47 11Q50 7 53 11L87 58Q50 94 13 58Z"
          fill={ink('flesh')}
          stroke="#ff674f"
          strokeWidth="1.5"
        />
        <path d="M15 57L48 11Q50 10 52 12L68 34L50 16L24 54Z" fill="#ffb499" />
        <path d="M27 45L44 20Q41 30 27 45" fill="#fff" />
        <path d="M23 62Q49 78 77 62Q50 84 23 62" fill="#ad0032" opacity=".4" />
        {[
          [50, 31, 0],
          [38, 43, 24],
          [61, 43, -24],
          [27, 54, 34],
          [42, 60, 14],
          [57, 60, -14],
          [73, 54, -34],
        ].map(([x, y, r]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path d="M0-5C-11 8 11 8 0-5" fill="#ff7e6c" transform="translate(0 1.5)" />
            <path d="M0-5C-10 7 10 7 0-5" fill="#390e30" />
            <ellipse cx="-1" cy="0" rx=".8" ry="1.4" fill="#f8cff7" />
          </g>
        ))}
      </g>
    </>
  )
}

function Cherries({ id, ink }) {
  return (
    <>
      <defs>
        <Paint
          id={id + 'red'}
          colors="ff7565 ff303d fa0032 c40025 80002e ff2450"
          light={[0.32, 0.25, 0.81]}
        />
      </defs>
      {[
        [68, 67, 21],
        [32, 71, -11],
      ].map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path
            d="M0-21C-19-30-30-7-21 10C-14 25 7 30 20 13C31-3 21-29 0-21Z"
            fill={ink('red')}
            stroke="#930125"
            strokeWidth="2.5"
          />
          <path d="M-18 6Q-9 26 11 15Q-6 30-18 6" fill="#ff5669" />
          <path d="M-9-18Q-4-11 10-18Q0-10-9-18" fill="#98012a" />
          <ellipse cx="-12" cy="-11" rx="6" ry="3" fill="#fff7ee" transform="rotate(-43 -12 -11)" />
          <circle cx="-17" cy="-3" r="1.8" fill="white" />
        </g>
      ))}
      <path d="M33 55Q34 25 60 9Q74 25 74 52" fill="none" stroke="#4b5310" strokeWidth="6" />
      <path d="M33 54Q36 25 60 10Q72 25 73 50" fill="none" stroke="#a0c623" strokeWidth="2.5" />
      <Leaf transform="translate(56 13) scale(-1.12 1.12) rotate(48)" />
      <path d="M55 8L62 4L66 11L59 15Z" fill="#b97523" stroke="#713308" strokeWidth="2" />
      <Shine x={83} y={60} size={0.7} />
    </>
  )
}

const gold = 'bd5a05 ffe647 ffffbe f5ae13 ffe347 fff7a2 c36500'
function Star({ id, ink }) {
  const shape =
    'M46 9Q50 1 54 9L65 30L90 34Q98 35 92 42L74 59L78 84Q79 91 72 88L50 76L28 88Q21 91 22 84L26 59L8 42Q2 35 10 34L35 30Z'
  return (
    <>
      <defs>
        <Paint id={id + 'edge'} colors={gold} horizontal />
        <Paint id={id + 'face'} colors="fffee0 fff551 ffc310 f68a00 e85100" />
      </defs>
      <path d={shape} transform="translate(0 4)" fill="#c95b05" stroke="#983401" strokeWidth="3" />
      <path d={shape} fill={ink('edge')} stroke="#e88603" strokeWidth="2.2" />
      <g transform="translate(7 7) scale(.86)">
        <path d={shape} fill={ink('face')} stroke="#de8200" strokeWidth="2" />
        <path
          d="M50 9L36 31L8 37L50 53ZM50 53L74 59L75 87ZM24 86L50 53L26 59Z"
          fill="#fff8a3"
          opacity=".85"
        />
        <path d="M50 9L65 31L50 53ZM50 53L50 76L24 87ZM50 53L91 37L74 59Z" fill="#ff9200" opacity=".73" />
        <path d="M9 37L36 31L50 8L40 35Z" fill="#fff" />
      </g>
      <Shine x={35} y={33} size={1.25} />
      <Shine x={75} y={72} size={0.6} />
    </>
  )
}

function Diamond({ id, ink }) {
  return (
    <>
      <defs>
        <Paint id={id + 'gold'} colors={gold} horizontal />
        <Paint id={id + 'gem'} colors="bbffff 00d4fd 1574fc 1531ce 341491" />
      </defs>
      <path d="M4 39L23 14H77L96 39L50 90Z" stroke="#af5306" strokeWidth="4" fill="#c86c07" />
      <path d="M4 37L23 13H77L96 37L50 87Z" stroke={ink('gold')} strokeWidth="5" fill={ink('gem')} />
      <path d="M50 87L5 37H29Z" fill="#2044c0" />
      <path d="M50 87L72 37H95Z" fill="#111893" />
      <path d="M5 37L24 13L29 37Z" fill="#59ecff" />
      <path d="M29 37L24 13H50Z" fill="#fff" />
      <path d="M29 37L50 13L72 37Z" fill="#15bdff" />
      <path d="M50 13H76L72 37Z" fill="#8ffaff" />
      <path d="M72 37L76 13L95 37Z" fill="#108af5" />
      <path d="M5 37H29L22 51Z" fill="#48b3fd" />
      <path d="M22 51L29 37L50 87Z" fill="#0461ee" />
      <path d="M72 37H95L78 53Z" fill="#04d8ff" />
      <path d="M29 37L50 87L50 51Z" fill="#51e6ff" />
      <path d="M72 37L50 87V51Z" fill="#147af3" />
      <path d="M29 37H72L50 51Z" fill="#ccffff" />
      <path
        d="M6 37H94M24 14L29 37L50 14L72 37L76 14M29 37L50 86L72 37"
        fill="none"
        stroke="#e3ffff"
        opacity=".75"
        strokeWidth="1.3"
      />
      <Shine x={29} y={36} size={1.5} />
      <Shine x={74} y={16} size={0.9} />
    </>
  )
}

function Bell({ id, ink }) {
  return (
    <>
      <defs>
        <Paint id={id + 'body'} colors="ce6d01 ffd62f fffbc5 ffd018 ffa109 c74d04 ffc000" horizontal />
        <Paint id={id + 'bell'} colors={gold} horizontal />
        <Paint id={id + 'red'} colors="a70b1f ff4243 ffb276 ff243e 8a0715 ff2443" horizontal />
      </defs>
      <g transform="rotate(13 50 50)" stroke="#a84908" strokeWidth="2.7">
        <circle cx="50" cy="14" r="9" fill={ink('bell')} />
        <circle cx="50" cy="14" r="4" fill="#803510" />
        <path d="M13 71C30 56 12 18 50 18S70 56 87 71Z" fill={ink('body')} />
        <path d="M23 47Q49 40 77 47L79 57Q50 51 21 57Z" fill={ink('red')} strokeWidth="1.7" />
        <ellipse cx="50" cy="75" rx="40" ry="10" fill="#793006" />
        <circle cx="50" cy="83" r="11" fill={ink('bell')} />
        <path d="M10 76Q5 64 23 63Q51 58 78 63Q95 64 90 76Q48 83 10 76" fill={ink('bell')} />
        <path d="M16 67Q44 58 82 66M36 36Q38 27 48 25" fill="none" stroke="white" strokeWidth="3" />
        <path d="M32 71Q49 74 82 70Q71 78 32 71" fill="#fefac1" stroke="none" />
      </g>
      <Shine x={39} y={30} size={0.85} />
    </>
  )
}

function Lemon({ id, ink }) {
  return (
    <>
      <defs>
        <Paint
          id={id + 'lemon'}
          colors="fffec6 fffd4d ffd40b ff9701 ffb500 fff05a"
          light={[0.34, 0.28, 0.79]}
        />
      </defs>
      <Leaf transform="translate(72 24) scale(-1.24 1.05) rotate(7)" />
      <Leaf transform="translate(73 21) rotate(82) scale(1.12 1)" />
      <path
        d="M17 71C12 50 35 19 66 24Q78 13 81 24Q83 28 81 33C89 63 59 92 31 86Q18 96 13 84Q11 77 17 71Z"
        fill={ink('lemon')}
        stroke="#d17a01"
        strokeWidth="3"
      />
      <path d="M25 64Q30 32 63 30Q32 32 25 64" stroke="#fffadb" strokeWidth="4" fill="none" />
      <path d="M27 82Q64 88 79 44Q70 85 27 82" fill="#fff254" />
      <ellipse cx="42" cy="45" rx="11" ry="4" transform="rotate(-36 42 45)" fill="#fffcda" />
      <g fill="#db7411" opacity=".5">
        <circle cx="66" cy="55" r="1.6" />
        <circle cx="60" cy="62" r="1.4" />
        <circle cx="67" cy="61" r="1.4" />
        <circle cx="55" cy="69" r="1" />
        <circle cx="62" cy="68" r="1" />
      </g>
      <Shine x={27} y={55} size={0.7} />
    </>
  )
}

function Grapes({ id, ink }) {
  return (
    <>
      <defs>
        <Paint
          id={id + 'grape'}
          colors="f0a6fc b84cff 8728e7 521398 340f82 8247ff"
          light={[0.34, 0.21, 0.84]}
        />
      </defs>
      <path d="M54 31Q58 17 70 8" stroke="#593406" strokeWidth="7" fill="none" />
      <path d="M54 29Q58 16 70 7" stroke="#ac8d1c" strokeWidth="3" fill="none" />
      <Leaf transform="translate(55 23) scale(-1.17 1.1) rotate(3)" />
      <Leaf transform="translate(55 23) rotate(25) scale(.9 .75)" />
      {[
        [46, 81],
        [36, 64],
        [60, 64],
        [28, 44],
        [74, 44],
        [53, 35],
        [49, 64],
        [66, 50],
        [46, 47],
        [33, 31],
        [62, 30],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r="13.5" fill={ink('grape')} stroke="#411273" strokeWidth="2.2" />
          <ellipse cx="-4.5" cy="-7" rx="4.4" ry="2.2" fill="#fdecff" transform="rotate(-32 -5 -7)" />
        </g>
      ))}
      <Shine x={33} y={42} size={0.69} />
    </>
  )
}

function Seven({ id, ink }) {
  const seven = 'M14 10H83L90 26Q59 59 57 88H23Q28 58 54 34H31L28 41H10Z'
  return (
    <>
      <defs>
        <Paint id={id + 'edge'} colors="d77800 fff66b ffffe7 e69b0c ffea77 d68900 fffd99" />
        <Paint id={id + 'seven'} colors="ff6871 ff0618 c20222 a2042e ff1427 eb0023" />
      </defs>
      <path d={seven} transform="translate(1 5)" fill="#290d1a" stroke="#2c1010" strokeWidth="6" />
      <path d={seven} transform="translate(0 2)" fill="#832508" stroke="#933203" strokeWidth="6" />
      <path d={seven} fill={ink('seven')} stroke={ink('edge')} strokeWidth="7" />
      <path d="M15 37L18 14H80L84 23L77 18H21ZM29 83Q36 58 66 29Q43 61 34 80Z" fill="#ffac89" />
      <path d="M18 25L19 15H71L36 17L23 19Z" fill="#fff4e4" />
      <path
        d="M13 37L26 37L29 31H64L58 36H33L30 39H13ZM53 84L30 84L46 79Q53 54 84 27Q56 61 53 84"
        fill="#8c0016"
      />
      <path d="M21 23Q43 30 81 20L79 17H24Z" fill="#ff7e71" opacity=".66" />
      <path d="M38 63Q46 48 58 40Q44 55 38 63Z" fill="#fff3dc" />
      <Shine x={18} y={15} size={1.1} />
      <Shine x={53} y={85} size={0.8} />
    </>
  )
}

function Wild({ id, ink }) {
  const frame = 'M50 6L91 26V74L50 94L9 74V26Z'
  const letters =
    'M8 38H16L18 54L21 40H27L30 54L32 38H40L35 64H26L24 52L22 64H13ZM42 38H50V64H42ZM53 38H61V57H70V64H53ZM72 38H82Q94 38 94 51Q94 64 82 64H72ZM80 45V57H82Q86 57 86 51Q86 45 82 45Z'
  return (
    <>
      <defs>
        <Paint id={id + 'gold'} colors={gold} horizontal />
        <Paint id={id + 'purple'} colors="ff97f2 ce4cff 712ae8 3a1191 200854" light={[0.5, 0.3, 0.74]} />
        <Paint id={id + 'wild'} colors="ffffe9 fff6a2 ffc121 ff8c00 ffda32" />
      </defs>
      <path d={frame} fill="#411759" stroke="#6d2608" strokeWidth="8" />
      <path d={frame} fill={ink('purple')} stroke={ink('gold')} strokeWidth="6" />
      <path
        d="M13 28L50 10L26 32L50 39ZM87 28L50 10L74 32L50 39ZM13 72L50 90L28 67L50 59ZM87 72L50 90L72 67L50 59Z"
        fill="#ab64ff"
        opacity=".74"
      />
      <path d="M13 28L26 32L13 48ZM87 28L74 32L87 48ZM13 72L28 67L13 54ZM87 72L72 67L87 54Z" fill="#7630ff" />
      <path d="M13 28L50 10L87 28L50 13ZM13 72L50 90L87 72L50 86Z" fill="#f8d5ff" />
      <path
        d="M50 13L54 21L63 22L56 28L58 36L50 32L42 36L44 28L37 22L46 21Z"
        fill={ink('wild')}
        stroke="#fff293"
        strokeWidth="1.3"
      />
      <path d="M39 71L50 75L61 71L50 81Z" fill={ink('gold')} />
      <g transform="translate(-1 -1)" fillRule="evenodd">
        <path d={letters} transform="translate(0 2)" stroke="#240547" strokeWidth="6" fill="#240547" />
        <path d={letters} stroke="#4b1565" fill="#95400e" strokeWidth="4" />
        <path d={letters} stroke="#fff684" fill={ink('wild')} strokeWidth="1" />
      </g>
      <Shine x={23} y={19} size={0.9} />
      <Shine x={86} y={66} size={0.8} />
    </>
  )
}

function Crown({ id, ink }) {
  return (
    <>
      <defs>
        <Paint id={id + 'gold'} colors={gold} horizontal />
        <Paint id={id + 'ball'} colors="fffef4 ffe252 ff9d00 ae4300" light={[0.32, 0.21, 0.9]} />
        <Paint id={id + 'red'} colors="ffd7c1 ff2a3b c3002c 710913" light={[0.36, 0.3, 0.76]} />
      </defs>
      <g stroke="#873704" strokeWidth="2.3">
        <path d="M16 58L23 28L42 43L50 26L58 43L77 28L84 58Z" fill="#ce7107" />
        <path d="M17 59Q12 28 50 30Q88 28 83 59Z" fill={ink('red')} />
        <path d="M9 32Q35 68 50 17Q65 68 91 32L80 82Q50 92 20 82Z" fill={ink('gold')} />
        <path d="M21 75Q50 82 79 75L81 84Q50 94 19 84Z" fill={ink('gold')} />
        <path d="M17 68Q50 76 83 68L82 76Q50 83 18 76Z" fill={ink('ball')} />
        {[
          [10, 31, 6],
          [50, 14, 8],
          [90, 31, 6],
        ].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={ink('ball')} />
        ))}
        <path d="M50 33L62 53L50 69L38 53Z" fill={ink('ball')} stroke="#ffe274" />
        <path d="M50 39L58 53L50 64L42 53Z" fill={ink('red')} strokeWidth="1.6" />
        <ellipse cx="25" cy="58" rx="5" ry="7" transform="rotate(-19 25 58)" fill={ink('red')} />
        <ellipse cx="75" cy="58" rx="5" ry="7" transform="rotate(19 75 58)" fill={ink('red')} />
      </g>
      <path
        d="M16 46Q38 61 49 24Q40 64 16 46ZM83 46Q64 61 51 24Q60 64 83 46ZM19 69Q50 76 81 69Q50 79 19 69"
        fill="#fffbb7"
      />
      <Shine x={42} y={48} size={0.82} />
      <Shine x={53} y={12} size={0.77} />
      <Shine x={71} y={73} size={0.75} />
    </>
  )
}

const symbols = [Watermelon, Cherries, Star, Diamond, Bell, Lemon, Grapes, Seven, Wild, Crown]

export function SlotSymbol({ index }) {
  const id = useId()
  const Art = symbols[index]
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className="vs-symbol"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <Art id={id} ink={(color) => `url(#${id}${color})`} />
    </svg>
  )
}
