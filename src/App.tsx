import FlowerGallery from './components/gallery/FlowerGallery'
import FlowerGarden from './components/FlowerGarden'
import SceneSound from './components/SceneSound'
import GiftExperience from './components/GiftExperience'
import Lanterns from './components/Lanterns'
import Fireworks from './components/Fireworks'
import './App.css'

export default function App() {
  return (
    <main className="hanabi">
      <FlowerGarden />
      <FlowerGallery />
      <SceneSound />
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