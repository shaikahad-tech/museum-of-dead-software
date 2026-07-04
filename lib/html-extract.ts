/**
 * Extracts docent-relevant evidence from a saved HTML file without
 * executing anything: title, meta tags, generator hints, visible text,
 * and era clues (doctype, table layouts, deprecated tags).
 */
export type HtmlEvidence = {
  title: string
  metaDescription: string
  generator: string
  doctype: string
  eraClues: string[]
  visibleText: string
}

export function extractHtmlEvidence(html: string): HtmlEvidence {
  const clean = html.slice(0, 2_000_000) // hard cap

  const title = matchFirst(clean, /<title[^>]*>([\s\S]{0,300}?)<\/title>/i)
  const metaDescription = matchFirst(
    clean,
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']{0,500})["']/i,
  )
  const generator = matchFirst(
    clean,
    /<meta[^>]+name=["']generator["'][^>]+content=["']([^"']{0,200})["']/i,
  )
  const doctype = matchFirst(clean, /<!DOCTYPE[^>]*>/i, 0)

  const eraClues: string[] = []
  const clueChecks: [RegExp, string][] = [
    [/<font\b/i, 'uses <font> tags'],
    [/<frameset\b/i, 'uses framesets'],
    [/<marquee\b/i, 'uses <marquee>'],
    [/<blink\b/i, 'uses <blink>'],
    [/<table[^>]*>[\s\S]*?<table/i, 'nested table layout'],
    [/bgsound/i, 'uses <bgsound> background music'],
    [/geocities|angelfire|tripod\.com/i, 'hosted on a 90s free host'],
    [/best viewed (in|with) (netscape|internet explorer)/i, '"best viewed in" browser badge'],
    [/under construction/i, '"under construction" notice'],
    [/webring/i, 'member of a webring'],
    [/hit counter|counter\.gif|visitors since/i, 'hit counter'],
    [/<applet\b/i, 'Java applet'],
    [/shockwave|macromedia|\.swf/i, 'Flash / Shockwave content'],
    [/<meta[^>]+viewport/i, 'has a mobile viewport meta (post-2010 clue)'],
    [/jquery/i, 'loads jQuery'],
    [/xmlns=["']http:\/\/www\.w3\.org\/1999\/xhtml/i, 'XHTML document'],
  ]
  for (const [re, label] of clueChecks) {
    if (re.test(clean)) eraClues.push(label)
  }

  const visibleText = clean
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 6000)

  return { title, metaDescription, generator, doctype, eraClues, visibleText }
}

function matchFirst(input: string, re: RegExp, group = 1): string {
  const m = input.match(re)
  return (m?.[group] ?? '').replace(/\s+/g, ' ').trim()
}
