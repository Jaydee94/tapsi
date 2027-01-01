import type { AnimalId } from '../art/animals.ts'

/** Schwierigkeit, gilt für alle Spiele. `normal` muss schon mit 3 Jahren gehen. */
export const MODES = ['normal', 'hard'] as const
export type Mode = (typeof MODES)[number]

export interface Game {
  /** Nur Kleinbuchstaben und Bindestrich, unter diesem Namen liegen die Spielstände auf dem Server. */
  id: string
  /** Nur für Eltern und Screenreader, Kinder sehen das Icon. */
  name: string
  /** SVG-Markup */
  icon: string
  /** Anzahl Stufen je Schwierigkeit, dargestellt als 1 bis n Pfoten. */
  levels: number
  /** Eigene Kacheln statt Pfoten, eine je Stufe. Dann bestimmt allein die Schwierigkeit, wie schwer es ist. */
  variants?: { name: string; icon: string }[]
  /** Hat zusätzlich eine freie Spielart ohne Ende und Sterne. `start` bekommt dafür Stufe 0. */
  free?: boolean
  /**
   * Startet eine Runde in `stage` und gibt die Stopp-Funktion zurück.
   * Stopp muss alle Timer und Listener aufräumen; das DOM leert die App.
   * Am Rundenende `onDone` aufrufen, dann übernimmt die App Feier und Spielstand. Wer mitgespielt hat, tanzt dort.
   */
  start(stage: HTMLElement, mode: Mode, level: number, onDone: (dancers?: AnimalId[]) => void): () => void
}
