import type { PlacardData } from '@/lib/db/schema'

/**
 * The docent streams its output in tagged sections:
 *
 *   [TITLE]GeoCities Homepage of Dave[/TITLE]
 *   [ERA]1997-2001|high[/ERA]
 *   [ORIGIN]Personal homepage, GeoCities "SiliconValley" neighborhood[/ORIGIN]
 *   [MEDIUM]HTML 3.2, animated GIF, MIDI[/MEDIUM]
 *   [PLACARD]...multi-paragraph placard text...[/PLACARD]
 *   [CAUSE_OF_DEATH]Host shutdown, 2009[/CAUSE_OF_DEATH]
 *   [TAGS]geocities, personal-homepage, web-1.0[/TAGS]
 *
 * This parser consumes arbitrary chunks and emits events as sections
 * open, receive text, and close — so the UI can render the placard
 * as it is being written.
 */

export type PlacardSection =
  | 'TITLE'
  | 'ERA'
  | 'ORIGIN'
  | 'MEDIUM'
  | 'PLACARD'
  | 'CAUSE_OF_DEATH'
  | 'TAGS'

export const PLACARD_SECTIONS: PlacardSection[] = [
  'TITLE',
  'ERA',
  'ORIGIN',
  'MEDIUM',
  'PLACARD',
  'CAUSE_OF_DEATH',
  'TAGS',
]

export type ParserEvent =
  | { type: 'section_start'; section: PlacardSection }
  | { type: 'section_delta'; section: PlacardSection; text: string }
  | { type: 'section_end'; section: PlacardSection; text: string }

export class PlacardStreamParser {
  private buffer = ''
  private current: PlacardSection | null = null
  private currentText = ''
  readonly sections: Partial<Record<PlacardSection, string>> = {}

  /** Feed a chunk of model output; returns parser events to forward to the client. */
  push(chunk: string): ParserEvent[] {
    this.buffer += chunk
    const events: ParserEvent[] = []

    // Loop until no complete token boundary can be resolved from the buffer.
    for (;;) {
      if (this.current === null) {
        // Look for an opening tag.
        const match = this.buffer.match(/\[(TITLE|ERA|ORIGIN|MEDIUM|PLACARD|CAUSE_OF_DEATH|TAGS)\]/)
        if (!match || match.index === undefined) {
          // Keep a tail in case a tag is split across chunks.
          if (this.buffer.length > 32) this.buffer = this.buffer.slice(-32)
          break
        }
        this.current = match[1] as PlacardSection
        this.currentText = ''
        this.buffer = this.buffer.slice(match.index + match[0].length)
        events.push({ type: 'section_start', section: this.current })
      } else {
        const closeTag = `[/${this.current}]`
        const closeIdx = this.buffer.indexOf(closeTag)
        if (closeIdx !== -1) {
          const text = this.buffer.slice(0, closeIdx)
          if (text) {
            this.currentText += text
            events.push({ type: 'section_delta', section: this.current, text })
          }
          const full = this.currentText.trim()
          this.sections[this.current] = full
          events.push({ type: 'section_end', section: this.current, text: full })
          this.buffer = this.buffer.slice(closeIdx + closeTag.length)
          this.current = null
          this.currentText = ''
        } else {
          // Emit everything except a possible partial closing tag at the tail.
          const safeLen = this.buffer.length - (closeTag.length - 1)
          if (safeLen > 0) {
            const text = this.buffer.slice(0, safeLen)
            this.currentText += text
            this.buffer = this.buffer.slice(safeLen)
            events.push({ type: 'section_delta', section: this.current, text })
          }
          break
        }
      }
    }
    return events
  }

  /** Build the final placard object from everything parsed. */
  finalize(): { placard: PlacardData; eraStart: number | null; eraEnd: number | null; eraConfidence: 'high' | 'medium' | 'low' | null } {
    const s = this.sections
    const eraRaw = (s.ERA ?? '').trim()
    let eraStart: number | null = null
    let eraEnd: number | null = null
    let eraConfidence: 'high' | 'medium' | 'low' | null = null

    const [range, confidence] = eraRaw.split('|').map((p) => p.trim())
    if (confidence === 'high' || confidence === 'medium' || confidence === 'low') {
      eraConfidence = confidence
    }
    const years = range?.match(/\d{4}/g)
    if (years && years.length >= 1) {
      eraStart = Number.parseInt(years[0], 10)
      eraEnd = years.length > 1 ? Number.parseInt(years[years.length - 1], 10) : eraStart
    }

    const tags = (s.TAGS ?? '')
      .split(',')
      .map((t) =>
        t
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-+|-+$/g, ''),
      )
      .filter((t) => t.length > 1 && t.length <= 40)
      .slice(0, 8)

    const eraDisplay =
      eraStart && eraEnd && eraStart !== eraEnd
        ? `${eraStart}\u2013${eraEnd}`
        : eraStart
          ? `c. ${eraStart}`
          : 'Date unknown'

    return {
      placard: {
        title: (s.TITLE ?? 'Untitled Artifact').slice(0, 200),
        era: eraDisplay,
        origin: s.ORIGIN ?? '',
        medium: s.MEDIUM ?? '',
        placard: s.PLACARD ?? '',
        cause_of_death: s.CAUSE_OF_DEATH ?? '',
        tags,
      },
      eraStart,
      eraEnd,
      eraConfidence,
    }
  }
}
