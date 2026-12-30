export interface Score {
  slug: string
  title: string
  subtitle: string
  composer: string
  keyName: string
  meterName: string
  tempoName: string
  bpm: number
  bars: number
  abc: string
}

/**
 * 乐谱数据：ABC 记谱由 src/lib/staff.ts 交给 abcjs 渲染与播放。
 * Caravan 的 ABC 由 ~/acco/caravan.ly（LilyPond）转写，音高、时值与原 MIDI 逐一核对过。
 */
export const caravanScore: Score = {
  slug: 'caravan',
  title: 'Caravan',
  subtitle: 'Piano accompaniment for whistling · E♭ major',
  composer: 'a_hisa',
  keyName: 'E♭ major',
  meterName: '4/4 · Common time',
  tempoName: 'Light and bouncy',
  bpm: 120,
  bars: 64,
  abc: `X:1
T:Caravan
T:Piano accompaniment for whistling · E♭ major
C:a_hisa
M:C
L:1/8
Q:"Light and bouncy" 1/4=120
K:Eb
%%score Whistle { RH LH }
V:Whistle clef=treble name="Whistle"
V:RH clef=treble
V:LH clef=bass
V:Whistle
| "Cm" z8 | "Eb" z8 | "Bb" z8 | "Cm" z4 z2 G B | "Cm" c6 e f | "Eb" g6 b g | "Bb" f6 e f | "Cm" c6 G B | "Cm" c6 e f | "Eb" g6 b g | "Bb" f4 z {f}g e d | "Cm" c6 G B | "Ab" c'4 z B g f | "Eb" g6 e g | "Bb" f4 z e f g | "Cm" e3 d c2 g b | "Ab" c'4 z d' b f | "Eb" g6 e g | "Bb" f4 z e f g | "Cm" c6 G B | "Cm" c6 e f | "Eb" g6 b g | "Bb" f6 e f | "Cm" c6 G B | "Cm" c6 e f | "Eb" g6 b g | "Bb" f4 z {f}g e d | "Cm" c6 G B | "Ab" c'4 z B g f | "Eb" g6 e g | "Bb" f4 z e f g | "Cm" e3 d c2 g b | "Ab" c'4 z d' b f | "Eb" g6 e g | "Bb" f4 z e f g | "Cm" c6 G B | "Fm" z8 | "Ab" z8 | "Bb" z8 | "Cm" z8 | "Fm" z8 | "Ab" z8 | "Bb7" z8 | "Bb7" z8 | "Cm" c6 e f | "Eb" g6 b g | "Bb" f6 e f | "Cm" c6 G B | "Cm" c6 e f | "Eb" g6 b g | "Bb" f4 z {f}g e d | "Cm" c6 G B | "Ab" c'4 z B g f | "Eb" g6 e g | "Bb" f4 z e f g | "Cm" e3 d c2 g b | "Ab" c'4 z d' b f | "Eb" g6 e g | "Bb" f4 z e f g | "Cm" c6 G B | "Cm" z8 | "Eb" z8 | "Bb" z8 | "Cm" z8 |]
V:RH
| !mp!.[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | !mf!.[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | .[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | !mf!.[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | .[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | !f!.[FAc] [FAc]2 .[FAc] .[FAc] [FAc]2 .[FAc] | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | .[FAc] [FAc]2 .[FAc] .[FAc] [FAc]2 .[FAc] | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[FAd] [FAd]2 .[FAd] .[FAd] [FAd]2 .[FAd] | z2 z .[FAd] .D .F .A .d | !mf!.[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | .[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .c .G .E .C | .[EAc] [EAc]2 .[EAc] .[EAc] [EAc]2 .[EAc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z2 z .[EGc] .C .E .G .c | !mp!.[EGc] [EGc]2 .[EGc] .[EGc] [EGc]2 .[EGc] | .[GBe] [GBe]2 .[GBe] .[GBe] [GBe]2 .[GBe] | .[FBd] [FBd]2 .[FBd] .[FBd] [FBd]2 .[FBd] | z .[EGc] z .[EGc] H[EGc]2 z2 |]
V:LH
| .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .F,,2 .[C,F,A,]2 .F,,2 z .[C,F,A,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .F,,2 .[C,F,A,]2 .F,,2 z .[C,F,A,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .B,,2 .[D,F,A,]2 .B,,2 z .[D,F,A,] | .B,,2 .[D,F,A,]2 .B,,2 z .[D,F,A,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .A,,2 .[C,E,A,]2 .A,,2 z .[C,E,A,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .C,,2 .[C,E,G,]2 .C,,2 z .[C,E,G,] | .E,,2 .[E,G,B,]2 .E,,2 z .[E,G,B,] | .B,,2 .[D,F,B,]2 .B,,2 z .[D,F,B,] | .C,,2 .[C,E,G,]2 H.C,,2 z2 |]`,
}
