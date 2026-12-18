import { useId, useRef, useState } from 'react'
import BouquetButterflies from './BouquetButterflies'
import './FlowerGarden.css'

export default function FlowerGarden() {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [visible, setVisible] = useState(false)
  const [cycle, setCycle] = useState(0)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  function replay() {
    setReady(false)
    setFailed(false)
    setCycle(value => value + 1)
  }
  function open() {
    if (dialog.current?.open) return
    replay()
    setVisible(true)
    dialog.current?.showModal()
  }
  function close() { dialog.current?.close() }

  return <>
    <button className="flower-garden-launch" onClick={open} type="button"
      aria-haspopup="dialog" lang="ja">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M12 13.5c-2.3-1.8-5.9-2.1-5.9-5.1 0-1.6 1.2-2.8 2.8-2.8 1.4 0 2.4.8 3.1 2.2.7-1.4 1.7-2.2 3.1-2.2 1.6 0 2.8 1.2 2.8 2.8 0 3-3.6 3.3-5.9 5.1Z" />
        <path d="M12 13.5v7m0-4.5c-1.6-1.7-3-2-4.7-1.7m4.7 1.7c1.5-1.7 3-2 4.7-1.7" />
      </svg>
      <span>花束をひらく</span>
    </button>
    <dialog ref={dialog} className="flower-garden-dialog" aria-labelledby={titleId}
      onClose={() => setVisible(false)}>
      <div className="flower-garden-scene" lang="ja">
        <div className="fg-soft-light" aria-hidden="true" />
        <header className="fg-header">
          <span className="fg-wordmark">月の花束 <small>A GIFT FROM HAKU</small></span>
          <button type="button" onClick={close} aria-label="閉じる">×</button>
        </header>
        <div className="fg-content">
          <section className="fg-message">
            <span className="fg-eyebrow">FOR REMI, WITH GRATITUDE</span>
            <h2 id={titleId}>れみさんへ、<br />いつもありがとう。</h2>
            <span className="fg-rule" aria-hidden="true" />
            <p>すずらんのような、小さな幸せが、<br />れみさんの毎日に、そっと咲きますように。</p>
            <span className="fg-signature">Haku</span>
          </section>
          <div className="fg-bouquet-area" aria-busy={visible && !ready && !failed}>
            {visible && <figure key={cycle} className={`fg-photo-reveal${ready ? ' fg-is-ready' : ''}`}>
              <div className="fg-bouquet-world">
                <div className="fg-bouquet-aura" aria-hidden="true" />
                <div className="fg-bouquet-drift">
                <img className="fg-real-bouquet" src="/remi-bouquet-cutout.webp"
                  alt="白いすずらんと淡いピンクの花を、やわらかな紙とリボンで包んだ花束"
                  width="1024" height="1024" decoding="async" fetchPriority="high"
                  onLoad={() => setReady(true)} onError={() => setFailed(true)} />
                </div>
                {ready && <BouquetButterflies />}
              </div>
            </figure>}
            {visible && !ready && !failed && <p className="fg-status" role="status">花束を、準備しています…</p>}
            {failed && <div className="fg-status" role="alert">
              <p>花束を読み込めませんでした。</p>
              <button type="button" onClick={replay}>読み込み直す</button>
            </div>}
          </div>
        </div>
        <footer className="fg-footer">
          <span>そっと、幸せが咲きますように。</span>
          <div>
            <button type="button" onClick={replay} disabled={!ready && !failed}>
              <span aria-hidden="true">↻</span> もう一度見る
            </button>
            <button type="button" className="fg-back" onClick={close}>ハクに戻る <span aria-hidden="true">↗</span></button>
          </div>
        </footer>
      </div>
    </dialog>
  </>
}
