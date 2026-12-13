# Last Working Copy curator guide

The six playable reconstructions attach only to the six seeded exhibits. Each registration in `lib/play/cases.ts` matches the SHA-256 hash of `seed:` followed by the exact title in `scripts/seed.mjs`. A published record with another hash remains a normal exhibit. The play route checks publication on every request.

Start at `/play`, or follow “Play reconstruction” from an exhibit. Reports are stored in the visitor's browser and can be cleared from the drawer. Each game is a fictional reconstruction. None reads or executes submitted artifacts.

To register a seventh case, add the seeded title and key to `lib/play/cases.ts`, then add its scene, success rule, report text and hint to `components/play/game.tsx`. Keep game evidence deterministic and identify invented material.

## Current playable scope

DeskPal has a three-note evidence puzzle. RingWorld has a seven-page cycle. PixelPets uses a four-turn receipt queue. Shardfall has a six-beat shutdown. TuneTracker uses a control recovery checklist. Dave's shrine asks visitors to classify three claims. The drawer lets visitors select three reports for a printable label after all six cases are filed.

These are compact first versions. The Shardfall residents and scheduling, TuneTracker movable hit regions, RingWorld documented-edge scoring, and cross-run ghost replay described in the design brief remain future work.
