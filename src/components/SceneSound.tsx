import { useEffect, useRef, useState } from 'react'
import {
  pauseSound,
  playExplosion,
  resumeSound,
  setSoundEnabled,
} from '../lib/sceneAudio'
import './SceneSound.css'

export default function SceneSound() {
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const enabledRef = useRef(false)

  useEffect(() => {
    function onExplosion(event: Event) {
      const detail = (event as CustomEvent<{ x: number }>).detail
      playExplosion(detail.x, 0.75 + Math.random() * 0.25)
    }

    function onVisibility() {
      const action = document.hidden
        ? pauseSound()
        : enabledRef.current
          ? resumeSound()
          : Promise.resolve()
      void action.catch(console.error)
    }

    window.addEventListener('hanabi-explosion', onExplosion)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      window.removeEventListener('hanabi-explosion', onExplosion)
      document.removeEventListener('visibilitychange', onVisibility)
      void setSoundEnabled(false)
    }
  }, [])

  async function toggle() {
    if (busy) return
    setBusy(true)
    setFailed(false)

    try {
      const next = !enabled
      await setSoundEnabled(next)
      enabledRef.current = next
      setEnabled(next)
    } catch (error) {
      console.error(error)
      enabledRef.current = false
      setEnabled(false)
      setFailed(true)
      await setSoundEnabled(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button data-scene-control="music"
      type="button"
      className="scene-sound"
      onClick={() => void toggle()}
      aria-pressed={enabled}
      disabled={busy}
      lang="ja"
      title={failed ? '音声を開始できませんでした。もう一度お試しください。' : undefined}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M9 18V5l11-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="17" cy="16" r="3" />
      </svg>
      {busy ? '準備中…' : enabled ? '音楽をオフ' : '音楽をオン'}
    </button>
  )
}
