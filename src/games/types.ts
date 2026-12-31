/** 6 steht für „6 und älter“. */
export const AGES = [3, 4, 5, 6] as const
export type Age = (typeof AGES)[number]

export interface Game {
  /** Nur Kleinbuchstaben und Bindestrich, unter diesem Namen liegen die Spielstände auf dem Server. */
  id: string
  /** Nur für Eltern und Screenreader, Kinder sehen das Icon. */
  name: string
  /** SVG-Markup */
  icon: string
  /** Anzahl Stufen je Alter, dargestellt als 1 bis n Pfoten. */
  levels: number
  /** Eigene Kacheln statt Pfoten, eine je Stufe. Dann bestimmt allein das Alter, wie schwer es ist. */
  variants?: { name: string; icon: string }[]
  /** Hat zusätzlich eine freie Spielart ohne Ende und Sterne. `start` bekommt dafür Stufe 0. */
  free?: boolean
  /**
   * Startet eine Runde in `stage` und gibt die Stopp-Funktion zurück.
   * Stopp muss alle Timer und Listener aufräumen; das DOM leert die App.
   * Am Rundenende `onDone` aufrufen, dann übernimmt die App Feier und Spielstand.
   */
  start(stage: HTMLElement, age: Age, level: number, onDone: () => void): () => void
}
