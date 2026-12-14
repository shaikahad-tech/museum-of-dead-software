import { Ledger, type SceneProps } from './game'
import { receipt } from './evidence'
export default function Pets({ steps, act }: SceneProps) {
  const t = steps.length,
    due = receipt(steps),
    proof = due > 0 && t >= due,
    care = steps.includes('Feed'),
    name = steps.includes('Copy nickname'),
    wave = steps.includes('Record gesture')
  return (
    <>
      <section>
        <small>Plaza / Cache 04</small>
        <h2>Four turns before shutdown</h2>Preserve a meal, a name or a gesture.
        A receipt takes two more turns.
        <button
          className="pet-stage"
          disabled={t >= 4}
          aria-label={care ? 'Pet Pip and record gesture' : 'Feed Pip'}
          onClick={() => act(care ? 'Record gesture' : 'Feed')}
        >
          <svg
            key={t}
            viewBox="0 0 32 24"
            className="pet"
            aria-label="Pip smiling in a cached loop"
            role="img"
          >
            <path fill="#b5f4cd" d="M0 18H32V24H0Z" />
            <path fill="#6cbd96" d="M0 20h32v4H0Z" />
            <g fill="#ffefb7">
              <path d="M3 4h1v1H3zm24 4h1v1h-1zm-1 4h2v1h-2zM4 15h1v1H4z" />
            </g>
            <ellipse cx="16" cy="21" rx="11" ry="1" fill="#233445" />
            <path
              fill="#ffc97a"
              d="M7 18V9H9V6H23V9H25V18H22V21H18V19H14V21H10V18Z"
            />
            <path
              className="ears"
              fill="#ffc97a"
              d="M8 9V2H11V4H13V8ZM19 8V4H21V2H24V9Z"
            />
            {steps.at(-1) === 'Record gesture' && (
              <path
                fill="#ff5684"
                className="heart"
                d="M25 3l2-2 2 2 2-2 1 2-3 4Z"
              />
            )}
            {care && <path fill="#be5446" d="M19 19h9l-2 3h-5Z" />}
            <path stroke="#351e33" d="M12 10v3m8-3v3m-6 1v1h4v-1" />
            <path stroke="salmon" strokeWidth="2" d="M9 14h3m8 0h3" />
          </svg>
          <span>
            {t === 4 ? 'Plaza closed' : care ? 'Pet Pip ♥' : 'Tap Pip to feed'}
          </span>
        </button>
        <p role="status">
          {proof
            ? 'Meal delivered ✓'
            : steps.at(-1) === 'Feed'
              ? 'Pip found the bowl. Request a receipt to confirm.'
              : steps.at(-1) === 'Record gesture'
                ? 'Pip leans into your hand.'
                : 'Cached smile · Pip'}{' '}
          · {4 - t} turns left
        </p>
        {[
          'Feed',
          'Request receipt',
          'Copy nickname',
          'Record gesture',
          'Wait',
        ].map((a) => (
          <button
            key={a}
            disabled={t >= 4 || (a === 'Request receipt' && !care)}
            onClick={() => act(a)}
          >
            {a}
            {a === 'Request receipt' && t < 4 ? ' · due ' + (t + 3) : ''}
          </button>
        ))}
      </section>
      <Ledger
        steps={steps}
        hint="Feed on one, request on two. You can save both other traces while waiting."
        result={
          t === 4
            ? {
                fact: proof
                  ? 'Meal confirmed on turn four.'
                  : name
                    ? 'Nickname Pip copied.'
                    : wave
                      ? 'A gesture survives.'
                      : 'The runtime closed without a receipt.',
                memory: steps.join(' → '),
                loss:
                  [!wave && 'gesture', !name && 'nickname', !proof && 'receipt']
                    .filter(Boolean)
                    .join(', ') || 'The living plaza',
                question: 'Did Pip know who visited?',
              }
            : undefined
        }
      >
        <h2>Turn {t} / 4</h2>Care · {care ? 'feed sent' : 'unknown'}
        <p>Identity · {name ? 'Pip' : 'uncopied'}</p>Gesture ·{' '}
        {wave ? 'recorded' : 'cached only'}
        {proof ? (
          <div className="paper">#004 / Meal delivered ✓</div>
        ) : (
          <p>Meal unconfirmed {due ? '· due ' + due : ''}</p>
        )}
      </Ledger>
    </>
  )
}
