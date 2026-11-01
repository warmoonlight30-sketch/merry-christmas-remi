import { useId, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import './FlowerGallery.css'

const memories = [
  { file: 'remi-family-flower.png', title: 'れみさんへ', note: 'A garden of little memories' },
  { file: 'haku-flower.png', title: 'ハクからの花束', note: 'A quiet gift beneath the blossoms' },
  { file: 'nori-flower.png', title: '\u30CE\u30EA\u3055\u3093\u304B\u3089', note: 'A bouquet offered with a smile' },
  { file: 'mitchan-flower.png', title: 'みっちゃんから', note: 'A rose chosen just for you' },
  { file: 'makibao-flower.png', title: 'マキバオーから', note: 'A little friend, a big feeling' },
  { file: 'leon-flower.png', title: '\u308C\u304A\u3093\u304B\u3089', note: 'A flower offered with care' },
  { file: 'puppy-flower.png', title: '\u611b\u72ac\u304b\u3089\u306e\u8d08\u308a\u3082\u306e', note: 'A rose from her little companion' },
]

export default function FlowerGallery() {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [imageDimensions, setImageDimensions] = useState<Record<string, { width: number; height: number }>>({})

  function open() { dialog.current?.showModal() }
  function close() { dialog.current?.close() }

  return <>
    <button className="remi-gallery-launch" type="button" onClick={open}
      aria-haspopup="dialog" aria-label="れみさんへの花のギャラリーを開く" lang="ja">
      <span className="remi-gallery-mark" aria-hidden="true"><svg className="remi-gallery-album-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><circle cx="9" cy="9.5" r="1.4"/><path d="m5.5 17 4.6-4.6a1.5 1.5 0 0 1 2.1 0l2.1 2.1 1.5-1.5a1.5 1.5 0 0 1 2.1 0l2.6 2.6"/><path d="M18.5 2.5v2.8M17.1 3.9h2.8"/></svg></span>
      <span>思い出を見る</span>
      <span className="remi-gallery-count" aria-hidden="true">07</span>
    </button>
    <dialog ref={dialog} className="remi-gallery-dialog" aria-labelledby={titleId}>
      <div className="remi-gallery-shell" lang="ja">
        <div className="remi-gallery-sakura" aria-hidden="true">
          {Array.from({ length: 22 }, (_, index) => (
            <i key={index} style={{
              left: `${(index * 43 + 5) % 100}%`,
              width: `${7 + (index * 3) % 7}px`,
              height: `${10 + (index * 5) % 8}px`,
              animationDelay: `${-((index * 1.7) % 18)}s`,
              animationDuration: `${13 + (index % 8) * 1.5}s`,
            } as CSSProperties} />
          ))}
        </div>
        <header className="remi-gallery-header">
          <div className="remi-gallery-brand">
            <span className="remi-gallery-mark" aria-hidden="true">✿</span>
            <span>REMI'S FLOWER GALLERY</span>
          </div>
          <button className="remi-gallery-close" type="button" onClick={close} aria-label="閉じる">×</button>
        </header>
        <main className="remi-gallery-main">
          <div className="remi-gallery-intro">
            <span className="remi-gallery-kicker">A LITTLE GARDEN, MADE FOR YOU</span>
            <h2 id={titleId}>れみさんへ、<br /><em>花咲く思い出を。</em></h2>
            <p>みんなからの花束と、心を込めた小さな贈りもの。</p>
            <span className="remi-gallery-rule" aria-hidden="true"><i /></span>
          </div>
          <section className="remi-gallery-grid" aria-label="花の贈りもの">
            {memories.map((memory, index) => {
              const dimensions = imageDimensions[memory.file]
              const isLandscape = !!dimensions && dimensions.width / dimensions.height > 1.2
              return <figure className={`remi-gallery-card${isLandscape ? ' is-landscape' : ''}`} key={memory.file}>
                <div className="remi-gallery-photo" style={dimensions
                  ? { aspectRatio: `${dimensions.width} / ${dimensions.height}` } : undefined}>
                  <img src={`/remi-gallery/${memory.file}`} alt={memory.title} loading="lazy"
                    onLoad={event => {
                      const { naturalWidth: width, naturalHeight: height } = event.currentTarget
                      setImageDimensions(current => current[memory.file]?.width === width && current[memory.file]?.height === height
                        ? current : { ...current, [memory.file]: { width, height } })
                    }} />
                  <span className="remi-gallery-index">{String(index + 1).padStart(2, '0')}</span>
                </div>
                <figcaption>
                  <strong>{memory.title}</strong>
                  <span>{memory.note}</span>
                </figcaption>
              </figure>
            })}
          </section>
        </main>
        <footer className="remi-gallery-footer">
          <span>花のように、やさしい時間が続きますように。</span>
          <button type="button" onClick={close}>閉じる <span aria-hidden="true">↗</span></button>
        </footer>
      </div>
    </dialog>
  </>
}