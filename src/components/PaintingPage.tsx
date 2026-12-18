import { useEffect, useState, type CSSProperties } from 'react'
import './PaintingPage.css'

const sakuraPetals = Array.from({ length: 42 }, (_, i) => {
  const seed = (i * 37 % 101) / 100
  const near = i % 9 === 5
  return {
    left: (-8 + seed * 21) + '%',
    top: (-15 + (i * 19 % 42)) + 'vh',
    delay: (i < 3 ? i * .18 : .6 + (i * 7 % 12) * .09) + 's',
    duration: (near ? 4.9 + seed * .5 : 4.3 + seed * .9) + 's',
    size: (near ? 70 + seed * 18 : 18 + seed * 28) + 'px',
    blur: near ? '1.8px' : '0px',
    opacity: near ? '.52' : '.78',
    rotate: (-50 + seed * 100) + 'deg',
    flutter: (1.6 + seed * 2) + 's',
    phase: (-seed * 4) + 's',
    drift: (-9 + seed * 18) + 'vh',
  }
})

export default function PaintingPage() {
  const [isEntering, setIsEntering] = useState(() =>
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [entranceKey, setEntranceKey] = useState(0)
  const [replayKey, setReplayKey] = useState(0)

  useEffect(() => {
    let timer = 0

    const finishEntrance = () => {
      const url = new URL(window.location.href)
      if (url.searchParams.get('entrance') === 'gift') {
        url.searchParams.delete('entrance')
        window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
      }
      setIsEntering(false)
    }

    const startEntrance = (replay = false) => {
      window.clearTimeout(timer)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        finishEntrance()
        return
      }

      if (replay) setEntranceKey((key) => key + 1)
      setIsEntering(true)
      timer = window.setTimeout(finishEntrance, 7_000)
    }

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) startEntrance(true)
    }

    startEntrance(replayKey > 0)
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [replayKey])

  return (
    <main className={`painting-page${isEntering ? ' is-entering' : ''}`}>
      {isEntering && (
        <div className="painting-petals" key={`petals-${entranceKey}`} aria-hidden="true">
          {sakuraPetals.map((petal, index) => (
            <span
              className="painting-petal"
              key={index}
              style={{
                '--petal-left': petal.left,
                '--petal-delay': petal.delay,
                '--petal-duration': petal.duration,
                '--petal-size': petal.size,
                '--petal-top': petal.top,
                '--petal-blur': petal.blur,
                '--petal-opacity': petal.opacity,
                '--petal-rotate': petal.rotate,
                '--petal-flutter': petal.flutter,
                '--petal-phase': petal.phase,
                '--petal-drift': petal.drift,
              } as CSSProperties}
            >
              <img src="/falling-petal.webp" alt="" />
            </span>
          ))}
        </div>
      )}
      <header className="painting-header" key={`header-${entranceKey}`}>
        <a className="painting-back" href="/" aria-label="Return to the Christmas page">
          <span aria-hidden="true">←</span> ホームへ戻る
        </a>
      </header>

      <section className="painting-exhibition" key={`exhibition-${entranceKey}`} aria-labelledby="painting-dedication-title">
        <div className={`painting-art-wrap${isEntering ? ' is-revealing' : ''}`}>
          <div className="painting-mat">
            <img
              className="painting-art"
              src="/remi-spring-painting.png"
              alt="An original calligraphic spring landscape painted for Remi"
            />
          </div>
          <span className="painting-seal" aria-hidden="true">春</span>
        </div>

        <div className="painting-dedication" lang="ja">
          <p className="painting-dedication-kicker">冬の夜に、心をこめて</p>
          <h1 id="painting-dedication-title">クリスマスの贈りもの</h1>
          <p className="painting-recipient">れみさんへ</p>
          <span className="painting-ornament" aria-hidden="true">—　✦　—</span>
          <p className="painting-message">
            <span className="painting-message-line" style={{ '--line-index': 0 } as CSSProperties}>メリークリスマス。</span>
            <span className="painting-message-line" style={{ '--line-index': 1 } as CSSProperties}>いつも笑顔とあたたかな時間をありがとう。</span>
            <span className="painting-message-line" style={{ '--line-index': 2 } as CSSProperties}>感謝の気持ちを込めて、この絵を贈ります。</span>
            <span className="painting-message-line" style={{ '--line-index': 3 } as CSSProperties}>れみさんに、心あたたまる素敵なクリスマスが訪れますように。</span>
          </p>
          <p className="painting-signoff">心をこめて、ハクより</p>
        </div>
      </section>

      <footer className="painting-closing" lang="ja">
        <p>そっと、幸せが続きますように。</p>
        <div className="painting-closing-actions">
          <button type="button" className="painting-replay" onClick={() => setReplayKey((key) => key + 1)}>
            もう一度見る
          </button>
          <a className="painting-home-action" href="/">ハクに戻る <span aria-hidden="true">↗</span></a>
        </div>
      </footer>
    </main>
  )
}
