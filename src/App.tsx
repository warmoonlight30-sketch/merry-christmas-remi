import FlowerGarden from './components/FlowerGarden'
import SceneSound from './components/SceneSound'
import GiftExperience from './components/GiftExperience'
import Lanterns from './components/Lanterns'
import Fireworks from './components/Fireworks'
import PaintingPage from './components/PaintingPage'
import './App.css'

export default function App() {
  if (window.location.pathname.replace(/\/$/, '') === '/remi-painting') {
    return <PaintingPage />
  }

  return (
    <main className="hanabi">
      <nav className="scene-control-group" aria-label="Scene controls">
        <SceneSound />
        <FlowerGarden />
        <a className="painting-link" href="/remi-painting?entrance=gift" lang="ja">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <rect x="2.5" y="3.5" width="19" height="17" rx="1.5" />
            <circle cx="9" cy="9" r="1.7" />
            <path d="m4.5 18 5.2-5.5 3.5 3.5 2.8-2.8 3.5 4.8" />
          </svg>
          <span>絵を見る</span>
        </a>
      </nav>
      <div className="sakura-background" aria-hidden="true" />
      <div className="sakura-light" aria-hidden="true" />
      <div className="sakura-tint" aria-hidden="true" />
      <Lanterns />
      <Fireworks auto={true} />
          <div className="haku-character">
        <GiftExperience />
        <div className="haku-speech">
          <span className="haku-speech-name">Haku</span>
          <p lang="ja">れみさん、メリークリスマス！🎄<br />ささやかなプレゼント、<br />受け取ってね🎁</p><span className="haku-bubble-hint" lang="ja">ハクをタップして開いてね ✧</span>
        </div>
        <div className="haku-ground-shadow" aria-hidden="true" />
        <img
          className="haku-gift-animation"
          src="/haku-gift-optimized.webp"
          alt="Haku wearing a yukata and offering a gift"
          draggable={false}
        />
      </div>
    </main>
  )
}
