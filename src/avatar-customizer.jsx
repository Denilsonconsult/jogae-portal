import { WRIST_FIT } from './avatar-accessories.mjs'
import { SHOE_CUTOFF } from './avatar-shoes.mjs'
import {
  AVATAR_BY_ID,
  BG_BY_ID,
  BG_OPTIONS,
  BODY_BY_ID,
  EYE_BY_ID,
  FACE_BY_ID,
  KIT_BY_ID,
  SKIN_BY_ID,
  avatarForProfile,
  itemForProfile,
  normalizeAvatarConfig,
} from './avatar-catalog.mjs'
import './avatar-customizer.css'

// O plano tem 60 px de folga acima da base 420 × 620 para as coroas e a auréola.
function rect(x, y, width, height) {
  return {
    left: (x / 420) * 100 + '%',
    top: ((y + 60) / 680) * 100 + '%',
    width: (width / 420) * 100 + '%',
    height: (height / 680) * 100 + '%',
  }
}
const full = rect(0, 0, 420, 620)

// Deslocamento do eixo entre os olhos, altura do topo, largura e altura de cada arte.
const hairFit = {
  hair_short: [0, -3, 110, 91],
  hair_spiky: [0, -14, 114, 100],
  hair_afro: [0, -8, 116, 94],
  hair_mohawk: [0, -28, 96, 113],
  hair_bob: [1, -12, 151, 132],
  hair_long: [0, 0, 185, 200],
  hair_cleopatra: [0, -2, 150, 175],
  hair_bun: [0, -41, 130, 166],
  hair_pony: [23, -34, 154, 171],
}
const hatFit = {
  m: {
    hat_cap_red: [0, -14, 105, 80],
    hat_cap_white: [0, -14, 105, 80],
    hat_nemes: [0, -17, 180, 176],
    hat_crown: [0, -34, 113, 83],
    hat_santa: [11, -34, 142, 117],
    hat_pirate: [6, -31, 159, 125],
    hat_cangaceiro: [0, -20, 151, 136],
    hat_sombrero: [0, -25, 183, 78],
    hat_viking: [0, -42, 137, 100],
  },
  f: {
    hat_cap_red: [0, -25, 126, 106],
    hat_cap_white: [0, -17, 120, 81],
    hat_nemes: [0, -12, 117, 97],
    hat_crown: [0, -21, 111, 73],
    hat_santa: [9, -27, 149, 113],
    hat_pirate: [5, -31, 155, 125],
    hat_cangaceiro: [0, -17, 148, 132],
    hat_sombrero: [0, -16, 168, 104],
    hat_viking: [0, -16, 126, 108],
  },
}
const glassesFit = {
  glass_aviator: [0, -15, 84, 33],
  glass_juliet: [0, -14, 91, 29],
  glass_round: [0, -16, 80, 33],
  glass_visor: [0, -16, 87, 32],
  glass_eyepatch: [0, -16, 96, 32],
}
const neckFit = {
  m: {
    neck_usekh: [0, -3, 89, 63],
    neck_gold: [0, 0, 65, 54],
    neck_medal: [0, 1, 68, 86],
    neck_bowtie: [0, 10, 40, 24],
  },
  f: {
    neck_usekh: [0, -1, 63, 40],
    neck_gold: [0, 0, 46, 44],
    neck_medal: [0, 0, 57, 47],
    neck_bowtie: [0, 0, 50, 52],
  },
}
const hairFilters = {
  hc_black: 'grayscale(1) brightness(.67) contrast(1.1)',
  hc_brown: 'none',
  hc_blonde: 'grayscale(1) contrast(.73) brightness(2.24) sepia(.9) saturate(1.9)',
  hc_red: 'grayscale(1) brightness(1.5) sepia(1) saturate(4.5) hue-rotate(-32deg)',
  hc_white: 'grayscale(1) contrast(.65) brightness(2.35)',
  hc_blue: 'grayscale(1) brightness(1.6) sepia(1) saturate(5) hue-rotate(182deg)',
  hc_pink: 'grayscale(1) brightness(1.9) sepia(1) saturate(4) hue-rotate(275deg)',
  hc_green: 'grayscale(1) brightness(1.4) sepia(1) saturate(4) hue-rotate(92deg)',
  hc_purple: 'grayscale(1) brightness(1.5) sepia(1) saturate(5) hue-rotate(217deg)',
  hc_cocoa: 'grayscale(1) brightness(.96) sepia(.8) saturate(2) hue-rotate(-33deg)',
  hc_copper: 'grayscale(1) brightness(1.6) sepia(1) saturate(4) hue-rotate(-17deg)',
  hc_mahogany: 'grayscale(1) brightness(1.1) sepia(1) saturate(4.8) hue-rotate(-58deg)',
  hc_platinum: 'grayscale(1) contrast(.55) brightness(2.45) sepia(.3)',
  hc_smoke: 'grayscale(1) brightness(1.32)',
  hc_lavender: 'grayscale(1) contrast(.63) brightness(2) sepia(.72) saturate(2.8) hue-rotate(225deg)',
  hc_teal: 'grayscale(1) brightness(1.69) sepia(1) saturate(5) hue-rotate(125deg)',
  hc_peach: 'grayscale(1) contrast(.7) brightness(2.1) sepia(1) saturate(2.8) hue-rotate(-34deg)',
  hc_navy: 'grayscale(1) brightness(.97) sepia(1) saturate(4.5) hue-rotate(185deg)',
  hc_lime: 'grayscale(1) brightness(1.95) sepia(1) saturate(4.7) hue-rotate(40deg)',
  hc_gold: 'grayscale(1) brightness(1.8) sepia(1) saturate(4) hue-rotate(-12deg)',
}
function hairStyle(item, color) {
  if (item.tint) return { filter: item.tint }
  if (item.slot === 'hair' && !item.colors) return { filter: hairFilters[color] }
}

function layer(item, cx, y, fit, style, className) {
  fit = fit || item?.fit
  if (!item?.img || !fit) return null
  const [dx, dy, w, h] = fit
  return (
    <img
      key={item.img}
      data-slot={item.slot}
      className={className}
      src={item.img}
      alt=""
      style={{ ...rect(cx + dx - w / 2, y + dy, w, h), filter: item.tint, ...style }}
    />
  )
}

function Eyes({ body, cfg, cx, features }) {
  if (cfg.eyes === 'eye_brown') return null
  const { lx, rx, eyeY } = body.metrics
  const eye = EYE_BY_ID.get(cfg.eyes)
  const female = body.gender === 'f'
  const size = female ? 13 : 10
  const [left, right, width, height] = features.irisFit || [lx - cx, rx - cx, size, size]
  const winkWidth = female ? 41 : 36
  return [cx + left, cx + right].map((x, i) =>
    eye.style === 'wink' && i === 1 ? (
      <span
        key={i}
        className="mod-wink"
        style={{
          ...rect(x - winkWidth / 2, eyeY - 12, winkWidth, 25),
          '--skin': SKIN_BY_ID.get(cfg.skin).hex,
        }}
      />
    ) : (
      <span
        key={i}
        className={'mod-iris ' + eye.style}
        style={{ ...rect(x - width / 2, eyeY - height / 2, width, height), '--iris': eye.hex }}
      />
    ),
  )
}

function Hair({ body, hair, hat, color, cx }) {
  const female = body.gender === 'f'
  if (!hair.img || (!female && hat.id === 'hat_nemes')) return null
  const fit = hair.colors ? (female ? [0, -5, 164, 174] : [0, -9, 118, 94]) : hair.fit || hairFit[hair.id]
  const style = { ...hairStyle(hair, color) }
  if (hat.img) {
    const tiara = female && ['hat_nemes', 'hat_crown', 'hat_viking'].includes(hat.id)
    // O recorte acompanha as têmporas e o contorno da aba até as laterais.
    if (!tiara) {
      const [dx, top, w, h] = fit
      const low = hat.id === 'hat_crown' ? 18 : 26
      const side = female ? 55 : 69
      const point = (x, y) => 50 + ((x - dx) / w) * 100 + '% ' + ((y - top) / h) * 100 + '%'
      const right =
        hair.id === 'hair_pony'
          ? [
              [49, 24],
              [61, 25],
              [69, 28],
              [74, 33],
              [77, 42],
              [89, 48],
              [105, 56],
            ]
          : [
              [66, side - 10],
              [117, side + 15],
            ]
      const edge = hair.hatEdge || [[-117, side + 15], [-66, side - 10], [-43, low], [43, low], ...right]
      style.clipPath = 'polygon(' + edge.map(([x, y]) => point(x, y)).join(',') + ',110% 110%, -10% 110%)'
    }
  }
  return layer(hair, cx, 0, fit, style)
}

// A origem de rotação fica no punho da peça. Os dedos passam à frente do cabo.
const handFit = {
  hand_mic: [40, 108, 0.5, 0.71, 26],
  hand_wand: [27, 155, 0.5, 0.82, 22],
  hand_tennis: [83, 186, 0.5, 0.86, 26],
  hand_umbrella: [42, 190, 0.41, 0.9, 21],
  hand_basketball: [86, 86, 0.04, 0.38, 0],
  hand_volleyball: [79, 79, 0.04, 0.38, 0],
  hand_football: [93, 59, 0.1, 0.5, 16],
  hand_ankh: [58, 152, 0.5, 0.71, 23],
  hand_guitar: [87, 223, 0.5, 0.42, 24],
  hand_ball: [83, 83, 0.03, 0.38, 0],
  hand_cards: [73, 54, 0.38, 0.91, 68],
  hand_trophy: [83, 94, 0.5, 0.69, 34],
}
function Hand({ item, metrics, src }) {
  if (!item.img) return null
  const { handX: x, handY: y } = metrics
  const [w, h, u, v, angle] = handFit[item.id]
  const style = {
    ...rect(x - w * u, y - h * v, w, h),
    transform: 'rotate(' + angle + 'deg)',
    transformOrigin: u * 100 + '% ' + v * 100 + '%',
  }
  const clipPath = 'ellipse(4.4% 2.8% at ' + (x - 1) / 4.2 + '% ' + (y + 10) / 6.2 + '%)'
  return (
    <>
      <img key={item.img} data-slot="hand" src={item.img} style={style} alt="" />
      {src && <img alt="" src={src} style={{ ...full, clipPath }} />}
    </>
  )
}

function Wrist({ body, item }) {
  if (!item.img) return null
  const [x, y, angle, scale] = WRIST_FIT[body.id][item.slot]
  const [dx, dy, w, h] = item.fit
  const width = w * scale
  const height = h * scale
  const style = {
    ...rect(x + dx - width / 2, y + dy - height / 2, width, height),
    transform: 'rotate(' + angle + 'deg)',
    filter: item.tint,
  }
  return <img alt="" key={item.id} data-slot={item.slot} style={style} src={item.img} />
}

function Fitted({ item, body }) {
  if (!item.img) return null
  const src = '/art/modular/fit/' + body.id + '/' + (item.baseId || item.id) + '.webp'
  return <img key={src} alt="" data-slot={item.slot} style={{ ...full, filter: item.tint }} src={src} />
}

function Makeup({ item, features, cx, y }) {
  if (!item.lip) return null
  const [dx, dy, width, height] = features.lipFit || [0, 28.5, 32, 11.5]
  const [left, right] = features.irisFit || [-21, 21]
  return (
    <>
      <span
        className="mod-lip"
        data-slot="makeup"
        style={{ ...rect(cx + dx - width / 2, y + dy, width, height), '--lip': item.lip }}
      />
      {[left, right].map((x) => (
        <span
          key={x}
          className="mod-shadow"
          style={{
            ...rect(cx + x - 16, y - 14, 32, 12),
            '--shadow': item.shadow,
            transform: 'rotate(' + -Math.sign(x) * 9 + 'deg)',
          }}
        />
      ))}
      {[-25, 25].map((x) => (
        <span
          key={x}
          className="mod-blush"
          style={{ ...rect(cx + x - 11, y + 7, 22, 13), '--blush': item.lip }}
        />
      ))}
    </>
  )
}

function Doll({ cfg, body, mode }) {
  const { gender, metrics } = body
  const face = FACE_BY_ID.get(cfg.faceShape)
  const scale = cfg.faceShape !== 'face_oval'
  const cx = (metrics.lx + metrics.rx) / 2
  const item = (slot) => itemForProfile(AVATAR_BY_ID.get(cfg[slot]), gender)
  const src = '/art/modular/bodies/' + cfg.body + '_' + cfg.skin + '.webp'
  const hasFace = cfg.face !== 'face_none'
  const features = item('face')
  const hasShoes = cfg.shoes !== 'shoes_none'
  const facePath = '/art/modular/faces/' + (hasFace ? cfg.face : cfg.body) + '_' + cfg.skin
  const start = hasFace ? 20.2 : scale ? 21.7 : 0
  const end = hasShoes ? (620 - SHOE_CUTOFF[body.id]) / 6.2 : 0
  const extra = item('extra')
  const hat = item('hat')
  const behindHand = [
    'hand_ball',
    'hand_cards',
    'hand_basketball',
    'hand_volleyball',
    'hand_football',
  ].includes(cfg.hand)
  return (
    <span className={'mod-figure is-' + mode} aria-hidden="true">
      <span className="mod-canvas">
        {extra.id.startsWith('extra_wings_') && layer(extra, 210, 0, [0, 59, 416, 256])}
        {behindHand && <Hand item={item('hand')} metrics={metrics} />}
        <img
          data-slot="body"
          src={src}
          alt=""
          style={{ ...full, clipPath: 'inset(' + start + '% 0 ' + end + '%)' }}
        />
        <Fitted item={item('tattoo')} body={body} />
        {hasShoes && (
          <>
            <img alt="" style={full} src={'/art/modular/feet/' + cfg.body + '_' + cfg.skin + '.webp'} />
            <Fitted item={item('shoes')} body={body} />
          </>
        )}
        {cfg.outfit !== 'outfit_none' ? (
          <Fitted item={item('outfit')} body={body} />
        ) : (
          <>
            <Fitted item={item('bottom')} body={body} />
            {cfg.jersey !== 'jrs_none' && <Fitted item={item('jersey')} body={body} />}
          </>
        )}
        {layer(
          item('neck'),
          cx,
          metrics.neckY,
          item('neck').fitByBody?.[body.id] || neckFit[gender][cfg.neck],
        )}
        <span
          className="mod-head"
          style={scale ? { transform: 'scale(' + face.scaleX + ',' + face.scaleY + ')' } : undefined}
        >
          {hasFace && (
            <img
              alt=""
              data-slot="face"
              src={facePath + '.webp'}
              style={rect(cx - 52, metrics.eyeY - (gender === 'f' ? 61 : 58), 104, 122)}
            />
          )}
          {!hasFace && scale && <img src={src} alt="" style={{ ...full, clipPath: 'inset(0 0 77.85%)' }} />}
          {cfg.brows !== 'brows_none' && (
            <>
              <img alt="" src={facePath + '_brows.webp'} style={rect(cx - 41, metrics.eyeY - 32, 82, 30)} />
              {layer(item('brows'), cx, metrics.eyeY, null, { filter: 'brightness(.74)' })}
            </>
          )}
          <Makeup item={item('makeup')} features={features} cx={cx} y={metrics.eyeY} />
          {layer(item('ink'), cx, metrics.eyeY, null, { opacity: 0.85, objectFit: 'contain' })}
          <Eyes body={body} cfg={cfg} features={features} cx={cx} />
          <Hair body={body} hair={item('hair')} hat={hat} color={cfg.hairColor} cx={cx} />
          {layer(
            item('glasses'),
            cx,
            metrics.eyeY,
            glassesFit[cfg.glasses],
            null,
            cfg.glasses === 'glass_round' ? 'mod-lenses' : undefined,
          )}
          <Fitted item={item('earrings')} body={body} />
          {layer(hat, cx, 0, hatFit[gender][cfg.hat])}
        </span>
        {extra.id === 'extra_halo_stars' && layer(extra, cx, 0, [0, -57, 137, 49])}
        {extra.id === 'extra_halo' && layer(extra, cx, 0, [0, -56, 108, 21])}
        <Wrist item={item('watch')} body={body} />
        <Wrist item={item('bracelet')} body={body} />
        {!behindHand && <Hand item={item('hand')} metrics={metrics} src={src} />}
      </span>
    </span>
  )
}

export function AvatarFigure({ config, mode = 'full' }) {
  const norm = normalizeAvatarConfig(config)
  if (norm.mode === 'kit') {
    const kit = KIT_BY_ID.get(norm.avatarId)
    return (
      <img
        key={kit.id}
        className={kit.category === 'retratos' ? 'mod-legacy' : 'jg-full-avatar-img is-' + mode}
        src={kit.img}
        alt=""
      />
    )
  }
  const body = BODY_BY_ID.get(norm.body)
  return <Doll body={body} cfg={avatarForProfile(norm, body.gender)} mode={mode} />
}

export const avatarBackground = (bg) => 'linear-gradient(155deg, ' + bg.c1 + ', ' + bg.c2 + ')'

export function AvatarPortrait({ config, className = '', mode = 'head' }) {
  const cfg = normalizeAvatarConfig(config)
  return (
    <span
      className={'custom-avatar-fullwrap is-' + mode + ' ' + className}
      style={{ background: avatarBackground(BG_BY_ID.get(cfg.bg) || BG_OPTIONS[0]) }}
      aria-hidden="true"
    >
      <AvatarFigure config={cfg} mode={mode} />
    </span>
  )
}

export function ModularPreview({ item, config }) {
  if (
    ['skin', 'faceShape', 'eyes', 'body', 'face', 'makeup', 'brows', 'ink'].includes(item.slot) &&
    !item.id.endsWith('_none')
  ) {
    const cfg = {
      ...config,
      mode: 'custom',
      face: item.slot === 'body' ? 'face_none' : config.face,
      brows: 'brows_none',
      ink: 'ink_none',
      makeup: 'makeup_none',
      tattoo: 'tattoo_none',
      earrings: 'earrings_none',
      bottom: 'bottom_none',
      outfit: 'outfit_none',
      shoes: 'shoes_none',
      watch: 'watch_none',
      bracelet: 'bracelet_none',
      [item.slot]: item.id,
      hair: 'hair_none',
      jersey: 'jrs_none',
      hat: 'hat_none',
      glasses: 'glass_none',
      neck: 'neck_none',
      hand: 'hand_none',
      extra: 'extra_none',
    }
    return <AvatarFigure config={cfg} mode={item.slot === 'body' ? 'full' : 'swatch'} />
  }
  if (!item.img)
    return (
      <span className="mod-none" aria-hidden="true">
        ×
      </span>
    )
  return <img loading="lazy" src={item.img} alt="" style={hairStyle(item, config.hairColor)} />
}
