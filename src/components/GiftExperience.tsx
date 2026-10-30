import { useRef } from 'react'
import './GiftExperience.css'

export default function GiftExperience() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const letterRef = useRef<HTMLElement>(null)

  function openGift() {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return

    dialog.showModal()
    letterRef.current?.scrollTo({ top: 0 })

    // Restart the reveal when the gift is opened again.
    dialog.classList.remove('gift-revealing')
    void dialog.offsetWidth
    dialog.classList.add('gift-revealing')
  }

  function closeGift() {
    dialogRef.current?.close()
  }

  function replay() {
    const dialog = dialogRef.current
    if (!dialog) return

    letterRef.current?.scrollTo({ top: 0 })
    dialog.classList.remove('gift-revealing')
    void dialog.offsetWidth
    dialog.classList.add('gift-revealing')
  }

  return (
    <>
      <button
        className="haku-gift-trigger"
        type="button"
        aria-label="ハクからのプレゼントを開く"
        aria-haspopup="dialog"
        onClick={openGift}
      >
        <span className="haku-tap-hint">プレゼントを開く ✧</span>
      </button>

      <dialog
        ref={dialogRef}
        className="gift-dialog"
        aria-labelledby="christmas-letter-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeGift()
        }}
      >
        <div className="gift-experience">
          <button
            className="gift-close"
            type="button"
            aria-label="閉じる"
            onClick={closeGift}
          >
            ×
          </button>

          <div className="gift-opening" aria-hidden="true">
            <div className="gift-aura" />

            <div className="gift-box">
              <div className="gift-box-lid">
                <span className="gift-bow left" />
                <span className="gift-bow right" />
              </div>
              <div className="gift-box-body" />
            </div>

            <span className="gift-butterfly b1">🦋</span>
            <span className="gift-butterfly b2">🦋</span>
            <span className="gift-butterfly b3">🦋</span>

            <span className="gift-spark s1">✧</span>
            <span className="gift-spark s2">✦</span>
            <span className="gift-spark s3">✧</span>
            <span className="gift-spark s4">✦</span>
          </div>

          <article className="christmas-letter" ref={letterRef} lang="ja">
            <div className="letter-topline">
              <span>A LITTLE GIFT FOR YOU</span>
              <span className="letter-flower" aria-hidden="true">✿</span>
            </div>

            <div className="letter-heading">
              <span className="letter-recipient">れみさんへ</span>
              <h2 id="christmas-letter-title">
                メリークリスマス
                <span className="letter-star" aria-hidden="true">✧</span>
              </h2>
              <div className="letter-rule" />
            </div>

            <div className="letter-body">
              <p>
                いつもたくさんの笑いと、<br />
                素敵な時間をありがとう。
              </p>

              <p>
                忙しい日や、ちょっと疲れた日も、<br />
                れみさんの声を聞いて、配信を見るのが<br />
                楽しみになっています。
              </p>

              <p>
                一緒に笑っているときもあれば、<br />
                仕事をしながら、そっと見ているときもあるけど、<br />
                いつも「見に来てよかったな」って思っています。
              </p>

              <p>
                れみさんにとっては、<br />
                いつもの配信のひとときかもしれないけど、<br />
                僕にとっては、大切な時間です。
              </p>

              <p>
                いつももらっている幸せを、<br />
                今度は僕からも少し届けられたらいいなと思って、<br />
                この小さなプレゼントを作りました。
              </p>

              <p>
                クリスマスは、ゆっくり休んで、<br />
                おいしいものを食べて、<br />
                大切な人たちと、あたたかい時間を過ごしてね。
              </p>

              <p>
                いつもみんなを笑顔にしてくれるれみさんにも、<br />
                思わず笑顔になれる瞬間が、<br />
                たくさんありますように。
              </p>

              <p>
                ささやかな贈り物だけど、<br />
                れみさんのことを思いながら作りました。<br />
                楽しんでもらえたら嬉しいです。
              </p>

              <p className="letter-last-line">
                れみさん、メリークリスマス。<br />
                いつも僕の毎日を、<br />
                少し明るくしてくれてありがとう。
              </p>
            </div>

            <div className="letter-signature">
              <span>感謝と、あたたかなクリスマスの願いを込めて</span>
              <strong>Haku</strong>
              <span className="signature-butterflies" aria-hidden="true">
                🦋
              </span>
            </div>

            <div className="letter-bottomline">
              <span>あなたに、ちいさな幸せを。</span>
            </div>

            <div className="letter-actions">
              <button type="button" onClick={replay}>
                <span aria-hidden="true">↻</span> もう一度見る
              </button>
              <button type="button" onClick={closeGift}>
                夜空に戻る <span aria-hidden="true">✧</span>
              </button>
            </div>
          </article>
        </div>
      </dialog>
    </>
  )
}