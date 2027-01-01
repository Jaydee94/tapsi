// Drei kurze Vorstellungen je Bild, rund zehn Sekunden. Orte in Bildmaßen, Zeiten ab offenem Vorhang.
import { motif } from '../../art/stickers.ts'
import { noise, play, tone } from '../../audio.ts'
import { animal, beam, butterfly, castle, chest, conductor, dragon, DROPS, hatBack, hatFront, lid, lookout, NIGHT_STARS, rider, SNEEZES, soapBubble, sticker, tapsi, TREASURES } from './art.ts'
import { bounce } from '../../effects.ts'
import type { Actor, Show, Theatre } from './theatre.ts'

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!
const [C, D, E, F, G, A, B, HIGH] = [523, 587, 659, 698, 784, 880, 988, 1047]
/** Alle auf der Bühne, oder nur die genannten, in eine Stimmung versetzen */
const all = (t: Theatre, mood: string) => Object.values(t.cast).forEach((a) => a.mood(mood))

/** Eine Note steigt auf und verweht */
function note(t: Theatre, x: number, y: number) {
  const n = t.put(sticker('note', x, y, 80, x % 30 - 15)).mood('rise')
  t.at(1700, () => n.el.remove())
}

// --- Drachenburg

/** Angetippt niest der Drache ganz klein. */
const tickle = (t: Theatre, bits: string[]) => {
  t.cast.dragon!.onPoke = () => {
    noise('raspberry')
    t.spray(880, 545, bits, 6, [170, 230], 240)
  }
}

const sneeze: Show = (t) => {
  const { dragon: beast, tapsi: bear, balloon, frog } = t.cast as Record<string, Actor>
  const bits = pick(SNEEZES)
  tickle(t, bits)
  t.at(1600, () => {
    beast!.swap(dragon('inhale')).mood('shiver')
    noise('whoosh')
    t.crowd('hungry')
  })
  t.at(2700, () => {
    beast!.go(0, 0, { scale: 1.07, ms: 900 })
    noise('whoosh')
  })
  t.at(3200, () => t.crowd('duck'))
  t.at(3900, () => {
    beast!.swap(dragon('sneeze')).mood().go(-30, 0, { turn: -6, ms: 120 })
    noise('raspberry')
    noise('puff')
    t.quake()
    t.spray(880, 545, bits, 90, [155, 250], 850)
    bear!.go(-20, 0, { turn: -14, ms: 200 })
    balloon!.go(50, -40, { turn: 16, ms: 300 })
    frog!.go(0, 50, { scale: 0.85, ms: 150 })
  })
  t.at(5600, () => {
    beast!.swap(dragon('joy')).go(0, 0)
    for (const a of [bear!, balloon!, frog!]) a.go(0, 0)
    all(t, 'dance happy')
    t.crowd('happy')
    play('giggle')
  })
  // Einer kommt noch hinterher
  t.at(7700, () => {
    beast!.swap(dragon('sneeze')).mood()
    noise('raspberry')
    t.spray(880, 545, bits, 14, [170, 230], 260)
  })
  t.at(8300, () => {
    beast!.swap(dragon('joy')).mood('dance')
    play('giggle')
  })
  return 10_000
}

const concert: Show = (t) => {
  const { dragon: beast, tapsi: bear, cat, owl, frog, balloon } = t.cast as Record<string, Actor>
  tickle(t, pick(SNEEZES))
  const tune = [C, E, G, E, C, E, G, G, A, A, G, E, D, D, C, C, C, E, G, E, C, E, G, G, A, B, HIGH, HIGH]
  /** Ab diesem Schlag macht jeder mit, samt Instrument */
  const joins: [beat: number, who: Actor, instrument?: [id: string, x: number, y: number, size: number, turn?: number]][] = [
    [0, frog!], [4, cat!, ['trumpet', 410, 410, 120, -8]], [8, bear!, ['guitar', 190, 655, 170, 12]], [12, beast!, ['drum', 960, 740, 200]], [16, owl!], [18, balloon!],
  ]
  for (const [beat, who, instrument] of joins)
    t.at(1600 + beat * 300, () => {
      who.mood('dance happy')
      play('plop')
      if (instrument) t.put(sticker(...instrument)).go(0, 40, { scale: 0.2, ms: 0 }).go(0, 0, { ms: 300 }).mood('sway')
    })
  tune.forEach((hz, i) =>
    t.at(1600 + i * 300, () => {
      tone(hz)
      if (i % 2 === 0) note(t, [560, 380, 200, 860, 700, 1000][(i / 2) % 6]!, 300 + ((i * 37) % 120))
      // Der Drache trommelt zu fest
      if (i >= 12 && i % 2 === 0) {
        noise('knead')
        t.quake()
      }
    }),
  )
  t.at(1600 + 12 * 300, () => {
    beast!.swap(dragon('joy'))
    t.crowd('happy')
  })
  return 1600 + 28 * 300 + 700
}

const nightFlight: Show = (t) => {
  const { dragon: beast, tapsi: bear, owl, cat, frog } = t.cast as Record<string, Actor>
  t.at(1400, () => {
    t.backdrop(castle(true))
    t.crowd('hungry')
    ;[G, E, C].forEach((hz, i) => t.at(i * 260, () => tone(hz)))
  })
  let stars: Actor[] = []
  t.at(2400, () => {
    stars = NIGHT_STARS.map(([x, y], i) => t.put(sticker('star', x, y, 40), beast).go(0, 0, { scale: 0.1, ms: 0 }).go(0, 0, { ms: 400 + i * 120 }))
    bear!.arc(800, -350, 120, { scale: 0.6, ms: 900 })
    play('boing')
  })
  let flight: Actor
  t.at(3300, () => {
    beast!.el.remove()
    bear!.el.remove()
    flight = t.put(rider()).go(0, 175, { ms: 0 }).mood('float happy').go(20, -20, { ms: 800, turn: -4 })
    t.crowd('')
    noise('fan')
  })
  t.at(4100, () => flight.go(-420, -130, { scale: 0.62, turn: -10, ms: 1500 }))
  t.at(5200, () => {
    stars.forEach((s) => s.mood('dance'))
    ;[C, E, G, HIGH].forEach((hz, i) => t.at(i * 220, () => tone(hz)))
    owl!.mood('dance happy')
    cat!.mood('dance happy')
  })
  t.at(5600, () => flight.go(-840, 60, { scale: 0.62, turn: 8, ms: 1400 }))
  t.at(7000, () => {
    noise('fan')
    flight.go(-420, -60, { scale: 0.8, turn: -8, ms: 1300 })
  })
  t.at(8300, () => flight.go(0, 175, { ms: 1100 }))
  t.at(9300, () => {
    play('match')
    frog!.mood('dance')
    t.crowd('happy')
  })
  return 10_800
}

// --- Piratenschiff

/** Aus dem Meer, hinter den Wellen */
const DEEP = 470

const behindYou: Show = (t) => {
  const { tapsi: bear, whale: small } = t.cast as Record<string, Actor>
  const whale = t.put(sticker('whale', 1000, 440, 470), t.front).go(0, DEEP, { ms: 0 })
  t.at(1300, () => {
    small!.go(0, 330, { ms: 900 })
    bear!.swap(lookout(false))
    play('hello')
  })
  const up = (ms: number, y: number) =>
    t.at(ms, () => {
      whale.go(0, y, { ms: 900 })
      noise('pour')
      t.crowd('hungry')
    })
  const down = (ms: number) =>
    t.at(ms, () => {
      whale.go(0, DEEP, { ms: 350 })
      play('plop')
    })
  const turn = (ms: number, right: boolean) => t.at(ms, () => bear!.swap(lookout(right)))
  up(2400, 150)
  down(3700)
  turn(4000, true)
  turn(5000, false)
  t.at(5000, () => t.crowd(''))
  up(5200, 80)
  down(6500)
  turn(6800, true)
  turn(7700, false)
  up(7900, 0)
  t.at(9200, () => {
    bear!.swap(tapsi('pirate', 790, 590, 250, { up: true })).arc(-120, 0, 130)
    whale.mood('dance')
    play('boing')
    noise('rain')
    t.spray(975, 190, DROPS, 50, [215, 325], 330)
  })
  t.at(10_000, () => {
    all(t, 'dance happy')
    t.crowd('happy')
    play('giggle')
  })
  return 11_600
}

const treasure: Show = (t) => {
  const { tapsi: bear } = t.cast as Record<string, Actor>
  const top = t.put(lid())
  const inside = t.put(pick(TREASURES), top).go(0, 20, { scale: 0.7, ms: 0 })
  const box = t.put(chest())
  inside.el.style.visibility = 'hidden'
  const parts = [top, box]
  // Antippen: Da rappelt etwas in der Truhe
  for (const a of parts)
    a.onPoke = () => {
      noise('shake')
      for (const { el } of parts) bounce(el.firstElementChild, ['rotate(0)', 'rotate(-4deg)', 'rotate(4deg)', 'rotate(-3deg)'], 400)
    }
  parts.forEach((a) => a.go(0, -800, { ms: 0 }))
  t.at(1400, () => {
    noise('whoosh')
    bear!.go(90, 0)
    parts.forEach((a) => a.arc(0, 0, 0, { ms: 600 }))
  })
  t.at(2000, () => {
    noise('knead')
    play('boing')
    t.quake()
    t.crowd('hungry')
  })
  for (const ms of [3000, 4200, 5200]) {
    t.at(ms, () => {
      parts.forEach((a) => a.mood('shiver'))
      noise('shake')
    })
    t.at(ms + 600, () => parts.forEach((a) => a.mood()))
  }
  t.at(6300, () => {
    // Der offene Deckel steht hinter dem Inhalt
    top.swap(lid(true)).go(0, -50, { ms: 200 })
    inside.el.before(top.el)
    inside.el.style.visibility = ''
    inside.arc(0, -170, 60, { ms: 500 })
    play('match')
    t.spray(590, 480, [0, 1].map(() => `<svg viewBox="0 0 100 100">${motif('star')}</svg>`), 24, [200, 340], 380)
    t.crowd('happy')
  })
  t.at(7900, () => {
    bear!.swap(tapsi('pirate', 790, 590, 250, { up: true }))
    inside.arc(290, -265, 120, { scale: 0.62, ms: 700 })
    noise('whoosh')
  })
  t.at(8600, () => {
    play('giggle')
    inside.mood('happy')
    all(t, 'dance happy')
  })
  return 10_600
}

const waterBall: Show = (t) => {
  const { tapsi: bear, mouse, cat, dolphin } = t.cast as Record<string, Actor>
  t.at(1000, () => t.cast.whale!.go(0, 330, { ms: 700 }))
  const kraken = t.put(sticker('octopus', 1010, 560, 380), t.front).go(0, DEEP, { ms: 0 })
  t.at(1700, () => {
    kraken.go(0, 0, { ms: 1400 })
    noise('pour')
    t.crowd('hungry')
    bear!.mood('shiver')
  })
  const ball = t.put(sticker('beachball', 1010, 330, 130), kraken).go(0, 130, { ms: 0, scale: 0.6 })
  ball.el.style.visibility = 'hidden'
  /** Geworfen wird von einem zum anderen, am Ende bleibt der Ball auf dem Kraken liegen. */
  const throws: [who: Actor, x: number, y: number][] = [[bear!, -220, -60], [mouse!, -510, -270], [cat!, -680, 80], [dolphin!, -450, 380], [bear!, -220, -60], [kraken, 0, 0]]
  t.at(4200, () => {
    ball.el.style.visibility = ''
    kraken.el.after(ball.el)
    t.crowd('')
  })
  throws.forEach(([who, x, y], i) => {
    t.at(4200 + i * 850, () => {
      ball.arc(x, y, 120, { turn: 180 * (i + 1), ms: 800 })
      noise('whoosh')
    })
    t.at(5000 + i * 850, () => {
      who.mood('dance happy')
      tone([C, E, G, A, B, HIGH][i]!)
    })
  })
  t.at(4200 + 6 * 850, () => {
    ball.mood('dance')
    play('giggle')
    t.crowd('happy')
    all(t, 'dance happy')
  })
  return 11_300
}

// --- Unterwasserwelt

const offKey: Show = (t) => {
  const { octopus, puffer, clownfish, crab, jelly, tapsi: diver } = t.cast as Record<string, Actor>
  const horn = t.put(sticker(pick(['trumpet', 'maracas', 'xylo']), 985, 355, 110, 14)).go(0, 0, { scale: 0.1, ms: 0 })
  t.at(1200, () => {
    octopus!.swap(conductor()).mood('sway')
    horn.go(0, 0, { ms: 300 })
    play('hello')
  })
  const tune = (start: number, notes: number[]) =>
    notes.forEach((hz, i) =>
      t.at(start + i * 330, () => {
        tone(hz)
        const who = [jelly, clownfish, crab, diver][i % 4]!
        who.mood('dance')
        note(t, [390, 190, 300, 1030][i % 4]!, [120, 330, 560, 420][i % 4]!)
      }),
    )
  const wrong = (ms: number) =>
    t.at(ms, () => {
      noise('raspberry')
      puffer!.go(0, 0, { turn: 24, scale: 1.25, ms: 150 }).mood('shiver')
      horn.go(10, 10, { turn: 20, ms: 150 })
      // Alle halten inne und staunen
      for (const a of [jelly!, clownfish!, crab!, diver!]) a.mood()
      octopus!.mood()
      t.crowd('hungry')
    })
  const again = (ms: number) =>
    t.at(ms, () => {
      puffer!.go(0, 0).mood()
      horn.go(0, 0)
      octopus!.mood('sway')
      t.crowd('')
    })
  tune(1700, [C, D, E, F, G, G])
  wrong(3750)
  again(4900)
  tune(5000, [A, A, A, A, G])
  wrong(6700)
  // Statt zu schimpfen, machen es ihm alle nach
  ;[jelly!, clownfish!, crab!, diver!, octopus!].forEach((a, i) =>
    t.at(7900 + i * 320, () => {
      noise('raspberry')
      a.mood('shiver happy')
    }),
  )
  t.at(9700, () => {
    play('giggle')
    puffer!.go(0, 0, { scale: 1.1 })
    all(t, 'dance happy')
    octopus!.mood('sway')
    t.crowd('happy')
  })
  return 11_400
}

const bubbles: Show = (t) => {
  const { octopus, puffer, clownfish, crab, jelly, tapsi: diver } = t.cast as Record<string, Actor>
  /** Wen die Blase wo fängt, wie groß sie ist und wohin sie ihn trägt */
  const rides: [who: Actor, x: number, y: number, radius: number, dx: number, dy: number][] = [
    [crab!, 300, 640, 120, -20, -160], [clownfish!, 190, 400, 115, -20, -235], [puffer!, 905, 290, 100, -105, -140], [jelly!, 390, 170, 110, 40, 25], [diver!, 1030, 570, 195, -30, -170],
  ]
  const floating: (Actor | undefined)[] = []
  /** Platzt von selbst oder schon vorher, wenn das Kind sie antippt. */
  const pop = (i: number) => {
    const [who, x, y, , dx, dy] = rides[i]!
    if (!floating[i]) return
    floating[i]!.el.remove()
    floating[i] = undefined
    play('plop')
    t.spray(x + dx, y + dy, DROPS, 10, [180, 360], 160)
    who.mood('happy').arc(0, 0, 30, { turn: 360, ms: 900 })
  }
  rides.forEach(([who, x, y, radius, dx, dy], i) => {
    const bubble = t.put(soapBubble(x, y, radius)).go(0, 950 - y, { scale: 0.3, ms: 0 })
    floating[i] = bubble
    t.at(1400 + i * 750, () => {
      bubble.go(0, 0, { ms: 750 })
      noise('pour')
    })
    t.at(2200 + i * 750, () => {
      play('plop')
      for (const a of [who, bubble]) a.go(dx, dy, { ms: 2200 }).mood('float happy')
      // Erst jetzt sitzt jemand darin
      bubble.onPoke = () => pop(i)
    })
  })
  t.at(1400, () => t.crowd('hungry'))
  // Der Krake ist zu schwer
  const big = t.put(soapBubble(590, 420, 215)).go(0, 600, { scale: 0.3, ms: 0 })
  t.at(5200, () => big.go(0, 0, { ms: 800 }))
  t.at(6000, () => [octopus!, big].forEach((a) => a.go(0, -50, { ms: 700 })))
  t.at(6900, () => {
    big.el.remove()
    play('plop')
    play('boing')
    t.spray(590, 400, DROPS, 16, [200, 340], 200)
    octopus!.go(0, 0, { ms: 250 })
  })
  rides.forEach((_, i) => t.at(7700 + i * 380, () => pop(i)))
  t.at(10_500, () => {
    Object.values(t.cast).forEach((a) => a.go(0, 0, { ms: 0 }))
    all(t, 'dance happy')
    t.crowd('happy')
    play('giggle')
  })
  return 11_900
}

const disco: Show = (t) => {
  const { tapsi: diver, octopus } = t.cast as Record<string, Actor>
  const first = Object.values(t.cast)[0]!
  const ball = t.put(sticker('disco', 600, 110, 190)).go(0, -320, { ms: 0 })
  t.at(1300, () => {
    t.put({ body: '<rect width="1200" height="900" fill="#14143c" opacity=".62"/>', box: [0, 0, 1200, 900] }, first).el.className = 'puzzle-actor puzzle-fade'
    t.crowd('hungry')
  })
  t.at(2200, () => {
    ball.go(0, 0, { ms: 1400 })
    noise('chug')
  })
  t.at(3700, () => {
    ;['#ff9fc0', '#ffe07a', '#8fe3c0', '#8fb8ff'].forEach((color, i) => {
      t.put(beam(color), first).el.className = `puzzle-actor puzzle-beam beam-${i}`
    })
    all(t, 'dance happy')
    ball.mood('sway')
    t.crowd('happy')
    play('match')
  })
  const beat = [C, C, G, G, A, A, G, E, F, F, E, E, D, D, C, G, C, E, G, HIGH]
  beat.forEach((hz, i) =>
    t.at(3900 + i * 320, () => {
      tone(hz)
      if (i % 2) noise('shake')
      else noise('knead')
    }),
  )
  t.at(6400, () => diver!.go(0, 0, { turn: 360, ms: 1300 }))
  t.at(8000, () => {
    octopus!.arc(0, 0, 90, { turn: 0 })
    play('boing')
  })
  return 10_900
}

// --- Zirkus

const tower: Show = (t) => {
  const { tapsi: boss, elephant, lion, clown, cat, mouse } = t.cast as Record<string, Actor>
  /** Von unten nach oben: wohin im Turm und wohin beim Purzeln */
  const climb: [who: Actor, x: number, y: number, scale: number, fallX: number, fallY: number, turn: number][] = [
    [elephant!, -385, 155, 1.1, -190, 180, 0], [lion!, 385, -50, 0.85, 90, 215, 360], [clown!, 200, -465, 0.85, 0, 20, -360], [cat!, -5, -80, 0.9, -130, 510, 360], [mouse!, -385, -262, 0.9, -725, 130, -360],
  ]
  mouse!.el.after(boss!.el)
  t.at(1300, () => boss!.go(-350, 20, { ms: 700 }))
  climb.forEach(([who, x, y, scale], i) =>
    t.at(2000 + i * 850, () => {
      // Wer klettert, kommt nach vorne
      who.el.parentElement!.append(who.el)
      who.arc(x, y, 70, { scale, ms: 750 })
      tone([C, E, G, B, HIGH][i]!)
      if (i === 2) t.crowd('hungry')
    }),
  )
  const lean = (ms: number, by: number) => t.at(ms, () => climb.forEach(([who, x, y, scale], i) => who.go(x + by * i * i, y, { scale, turn: by * i * 0.3, ms: 500 })))
  lean(6300, 4)
  lean(6900, -4)
  lean(7500, 2)
  const fly = t.put(butterfly()).go(720, 120, { ms: 0 })
  t.at(6500, () => fly.go(8, -62, { ms: 1500 }))
  t.at(8100, () => {
    play('ding')
    climb.forEach(([who]) => who.mood('shiver'))
  })
  t.at(8900, () => {
    fly.go(-300, -40, { ms: 1400 })
    play('boing')
    noise('puff')
    t.quake()
    t.crowd('happy')
    climb.forEach(([who, , , , x, y, turn], i) => who.mood('happy').arc(x, y, 40 + i * 20, { turn, ms: 800 + i * 60 }))
  })
  t.at(10_000, () => {
    play('giggle')
    for (const [who] of climb) who.mood('dance happy')
    boss!.mood('dance happy')
    // Zum Schluss sitzt der Schmetterling auf Tapsis Hut
    fly.go(-350, 285, { ms: 700 })
  })
  return 11_700
}

const magicHat: Show = (t) => {
  const { tapsi: boss, elephant, mouse, lion, clown } = t.cast as Record<string, Actor>
  const back = t.put(hatBack())
  const front = t.put(hatFront())
  const hat = [back, front]
  clown!.el.before(boss!.el)
  hat.forEach((a) => a.go(0, 500, { ms: 0 }))
  const rabbit = t.put(animal('rabbit', 600, 640, 170), front).go(0, 60, { scale: 0.3, ms: 0 })
  rabbit.el.style.visibility = 'hidden'
  t.at(1200, () => {
    boss!.go(-285, 25, { ms: 700 })
    lion!.go(-65, 0)
    clown!.go(-290, -25, { ms: 700 })
    // Beide verstecken sich, bis sie aus dem Hut kommen
    mouse!.go(300, 0, { ms: 700 })
    elephant!.go(420, 0, { ms: 900 })
  })
  t.at(1700, () => {
    hat.forEach((a) => a.go(0, 0, { ms: 500 }))
    play('plop')
  })
  const wand = (ms: number) =>
    t.at(ms, () => {
      hat.forEach((a) => a.mood('shiver'))
      ;[E, G, B].forEach((hz, i) => t.at(i * 130, () => tone(hz)))
      t.at(600, () => hat.forEach((a) => a.mood()))
    })
  /** Erst verkleinert in den Hut, dann hinaus */
  const out = (ms: number, who: Actor, x: number, y: number, landX: number, landY: number, scale: number) =>
    t.at(ms, () => {
      front.el.before(who.el)
      who.el.style.visibility = ''
      who.go(x, y + 60, { scale: 0.3, ms: 0 }).go(x, y - 130, { ms: 350 })
      play('match')
      t.at(380, () => {
        front.el.after(who.el)
        who.arc(landX, landY, 120, { scale, ms: 700 })
        noise('whoosh')
      })
    })
  wand(2500)
  out(3200, mouse!, -385, 290, -240, 440, 1.2)
  wand(4300)
  out(5000, rabbit, 0, 0, 280, 130, 1)
  t.at(5300, () => t.crowd('hungry'))
  wand(6000)
  // Der Elefant bleibt stecken
  t.at(6700, () => {
    front.el.before(elephant!.el)
    elephant!.go(-385, 190, { scale: 0.3, ms: 0 }).go(-385, 20, { scale: 1.05, ms: 500 })
    play('boing')
  })
  t.at(7200, () => {
    boss!.go(-235, 20, { turn: -8 })
    lion!.go(0, 90)
    clown!.go(-290, -45)
  })
  for (const [i, ms] of [7800, 8400, 9000].entries())
    t.at(ms, () => {
      elephant!.go(-385 + (i % 2 ? 24 : -24), 10 - i * 12, { scale: 1.05, turn: i % 2 ? 7 : -7, ms: 220 })
      noise('knead')
    })
  t.at(9600, () => {
    front.el.after(elephant!.el)
    elephant!.arc(0, 0, 160, { ms: 900 })
    play('plop')
    noise('puff')
    // Der Hut fliegt hinterher und landet auf seinem Kopf
    elephant!.el.after(...hat.map((a) => a.el))
    hat.forEach((a) => a.arc(385, -345, 120, { scale: 0.5, turn: 370, ms: 1000 }))
  })
  t.at(10_700, () => {
    all(t, 'dance happy')
    rabbit.mood('dance happy')
    play('giggle')
    t.crowd('happy')
  })
  return 12_200
}

const juggling: Show = (t) => {
  const { tapsi: boss, clown } = t.cast as Record<string, Actor>
  const items: [id: string, size: number][] = [['beachball', 110], ['icecream', 105], ['clownfish', 115], ['bonbon', 105], ['star', 110]]
  t.at(1300, () => {
    boss!.swap(tapsi('director', 600, 790, 310, { up: true })).mood('sway')
    clown!.go(-90, 20)
  })
  const flying = items.map(([id, size], i) => t.put(sticker(id, 600, 650, size)).go([-420, 380, -300, 460, 0][i]!, 370, { ms: 0 }))
  flying.forEach((a, i) => {
    t.at(1800 + i * 1150, () => {
      a.arc((i - 2) * 80, 0, 260, { ms: 700 })
      noise('whoosh')
      // Die Zuschauer werfen immer Verrückteres dazu
      if (i === 2) t.crowd('hungry')
    })
    t.at(2500 + i * 1150, () => {
      a.mood(`juggle juggle-${i}`)
      tone([C, E, G, B, HIGH][i]!)
    })
  })
  const back = t.put(hatBack(), flying[0]).go(0, 420, { ms: 0 })
  const front = t.put(hatFront()).go(0, 420, { ms: 0 })
  t.at(8400, () => [back, front].forEach((a) => a.go(0, 60, { ms: 500 })))
  flying.forEach((a, i) => {
    t.at(9100 + i * 260, () => a.mood().go((i - 2) * 80, -280, { ms: 0 }).arc(0, 60, 40, { scale: 0.5, ms: 420 }))
    t.at(9520 + i * 260, () => {
      a.el.remove()
      play('plop')
    })
  })
  t.at(10_800, () => {
    play('match')
    boss!.mood('dance happy')
    all(t, 'dance happy')
    t.crowd('happy')
    t.spray(600, 600, SNEEZES[0]!, 50, [220, 320], 620)
  })
  return 12_400
}

/** Je Bild in der Reihenfolge von `PICTURES` */
export const SHOWS: Show[][] = [
  [sneeze, concert, nightFlight],
  [behindYou, treasure, waterBall],
  [offKey, bubbles, disco],
  [tower, magicHat, juggling],
]
