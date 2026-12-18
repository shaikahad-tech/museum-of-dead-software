import fs from 'node:fs'
import { createHash } from 'node:crypto'
import pg from 'pg'

for (const f of ['.env.development.local', '.env.local', '.env']) {
  if (!fs.existsSync(f)) continue
  for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = line.match(/^([A-Z_0-9]+)=(.*)$/)
    if (m && !process.env[m[1]]) {
      let v = m[2].trim()
      if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) v = v.slice(1, -1)
      process.env[m[1]] = v
    }
  }
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

const seeds = [
  {
    title: "Dave's X-Files Shrine",
    category: 'website',
    eraStart: 1998, eraEnd: 2001,
    image: '/images/seeds/geoshrine.png',
    tags: ['geocities', 'fan-site', 'hit-counter', 'under-construction'],
    placard: {
      origin: 'GeoCities, Area51/Vault neighborhood',
      medium: 'Hand-coded HTML 3.2, tiled GIF backgrounds, MIDI autoplay',
      placard: "A devotional structure typical of the late GeoCities period, this shrine to a television program exhibits all the hallmarks of its era: the starfield background, the flame divider, and a hit counter frozen forever at 4,217 visitors — each of whom, the guestbook suggests, was Dave himself. The 'News' section was last updated three years before the site's demolition, a gap the curators note is standard for the species.",
      cause_of_death: 'GeoCities closure, October 26, 2009. Dave could not be reached for comment.',
    },
  },
  {
    title: 'RingWorld Webring Portal',
    category: 'website',
    eraStart: 2001, eraEnd: 2006,
    image: '/images/seeds/ringworld.png',
    tags: ['webring', 'forum', 'table-layout', 'navigation'],
    placard: {
      origin: 'Independent hosting, connective tissue of the pre-search web',
      medium: 'Table-based layout, Perl CGI, 88x31 pixel badges',
      placard: 'Before algorithms decided what one should read next, there was the webring: a democratic circle of amateur sites joined hand to hand by Previous, Random, and Next buttons. RingWorld administered 340 such circles at its height. Visitors are invited to imagine an internet navigated by trust and adjacency, then to stop imagining, as it upsets the docents.',
      cause_of_death: 'Search engines rendered the ring topology obsolete; the server fee lapsed in 2006.',
    },
  },
  {
    title: 'TuneTracker Pro 4.5',
    category: 'desktop_app',
    eraStart: 2002, eraEnd: 2008,
    image: '/images/seeds/tunetracker.png',
    tags: ['mp3-player', 'skins', 'winamp-era', 'shareware'],
    placard: {
      origin: 'Shareware, $19.95 to remove the nag screen',
      medium: 'Visual Basic 6, brushed-metal skin bitmap, 2MB installer',
      placard: 'A music player from the great Skinning Period, when no rectangle was safe from brushed metal. TuneTracker Pro offered a ten-band equalizer that users adjusted once, dramatically, and never touched again. Its library once held a visitor\u2019s entire adolescence at 128kbps. The registration nag screen, preserved intact, has now asked its question for twenty-two years without answer.',
      cause_of_death: 'Streaming services; the developer\u2019s final forum post reads simply "moving on to other projects."',
    },
  },
  {
    title: 'DeskPal Organizer 2001',
    category: 'desktop_app',
    eraStart: 2000, eraEnd: 2005,
    image: '/images/seeds/deskpal.png',
    tags: ['pim', 'organizer', 'windows-2000', 'productivity'],
    placard: {
      origin: 'CompUSA bargain bin, later a magazine cover CD',
      medium: 'MFC/C++, 16-color toolbar icons, .INI file persistence',
      placard: 'A personal information manager from the era when productivity software believed in you. DeskPal offered a calendar, a task list, and a yellow sticky-note module, each rendered in the beveled gray optimism of Windows 2000. Forensic examination of recovered installations shows the average user created six tasks, completed two, and opened the application a final time in March 2003.',
      cause_of_death: 'Outlook bundling. The sticky notes were not migrated.',
    },
  },
  {
    title: 'Shardfall Online',
    category: 'game',
    eraStart: 2005, eraEnd: 2011,
    image: '/images/seeds/shardfall.png',
    tags: ['mmorpg', 'server-shutdown', 'guilds', 'subscription'],
    placard: {
      origin: 'Mid-tier studio, $14.99/month, three expansion packs',
      medium: 'Proprietary 3D engine, 4GB client, server-side everything',
      placard: 'An entire world, presented here in the only form that survives: a screenshot. Shardfall Online housed 1.2 million characters, 40,000 guilds, and one economy that its developers described as "mostly stable." When the servers closed, every sword, castle, and friendship stored upon them ceased to exist simultaneously — the largest single extinction event in this museum\u2019s catalog. The elf pictured was somebody.',
      cause_of_death: 'Server shutdown, June 30, 2011. The final hours were spent dancing in the capital city.',
    },
  },
  {
    title: 'PixelPets Plaza',
    category: 'game',
    eraStart: 2008, eraEnd: 2020,
    image: '/images/seeds/pixelpets.png',
    tags: ['flash', 'virtual-pets', 'browser-game', 'flash-eol'],
    placard: {
      origin: 'Browser-based, ad-supported, beloved by an entire homeroom',
      medium: 'Adobe Flash (ActionScript 3), 900KB SWF, cookie save data',
      placard: 'A virtual pet plaza of the late Flash period. Millions of children fed, groomed, and occasionally neglected their PixelPets between homework assignments. The pets required daily care; the platform they lived on required a browser plugin. Only one of these obligations was honored. When Flash reached end-of-life, the plaza\u2019s gates closed with the pets still inside.',
      cause_of_death: 'Adobe Flash end-of-life, December 31, 2020. The pets are presumed fed.',
    },
  },
  {
    title: 'Defrag Deluxe 97',
    category: 'desktop_app',
    eraStart: 1997, eraEnd: 2004,
    image: '/images/seeds/defrag.svg',
    tags: ['defragmentation', 'disk-utility', 'shareware', 'windows-97'],
    placard: {
      origin: 'Bundleware on a museum repair-station CD',
      medium: '16-bit disk utility, FAT12/16, beveled dialog boxes',
      placard: 'Defrag Deluxe promised a faster computer by moving files into neat rows. Its recovery console preserved the fragments of a disk that had outlived its owner, one sector at a time.',
      cause_of_death: 'Modern filesystems and quieter PCs; the recovery disk was retired in 2004.',
    },
  },
]

const client = await pool.connect()
try {
  const year = 2026
  const { rows: seqRows } = await client.query(
    'SELECT COALESCE(MAX(accession_seq), 0) AS max FROM exhibits WHERE accession_year = $1', [year])
  let seq = Number(seqRows[0].max)

  for (const s of seeds) {
    const hash = createHash('sha256').update(`seed:${s.title}`).digest('hex')
    const exists = await client.query('SELECT 1 FROM exhibits WHERE content_hash = $1', [hash])
    if (exists.rowCount > 0) { console.log('skip', s.title); continue }
    seq += 1
    const placard = {
      title: s.title,
      era: `${s.eraStart}\u2013${s.eraEnd}`,
      origin: s.placard.origin,
      medium: s.placard.medium,
      placard: s.placard.placard,
      cause_of_death: s.placard.cause_of_death,
      tags: s.tags,
    }
    const { rows } = await client.query(
      `INSERT INTO exhibits (title, category, era_start, era_end, era_confidence, placard, content_hash, status, accession_year, accession_seq, notes)
       VALUES ($1,$2,$3,$4,'high',$5,$6,'published',$7,$8,'Founding collection') RETURNING id`,
      [s.title, s.category, s.eraStart, s.eraEnd, JSON.stringify(placard), hash, year, seq])
    const id = rows[0].id
    await client.query(
      `INSERT INTO exhibit_assets (exhibit_id, kind, storage_key) VALUES ($1,'screenshot',$2)`, [id, s.image])
    for (const t of s.tags) {
      const { rows: tagRows } = await client.query(
        `INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`, [t])
      await client.query(
        `INSERT INTO exhibit_tags (exhibit_id, tag_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`, [id, tagRows[0].id])
    }
    console.log('seeded', s.title, `MDS.${year}.${String(seq).padStart(4, '0')}`)
  }
} finally {
  client.release()
  await pool.end()
}
