import { useState } from 'react'
import { SmoothScroll } from './components/SmoothScroll'
import { Nav } from './components/Nav'
import { Act1HeroCanvas } from './components/acts/Act1HeroCanvas'
import { House } from './components/acts/House'
import { Day, PressQuote } from './components/acts/Day'
import { Offers } from './components/acts/Offers'
import { Reviews } from './components/acts/Reviews'
import { Act4SecretMenu } from './components/acts/Act4SecretMenu'
import { Act5Footer } from './components/acts/Act5Footer'
import { Reserve } from './components/acts/Reserve'
import { FullMenuModal } from './components/FullMenuModal'
import { shouldPlayIntro } from './lib/intro'

function App() {
  // ouverture de la Carte Secrète : partagée entre l'Acte 4 et le header, qui en adopte le bleu nuit
  const [secretOpen, setSecretOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = () => setMenuOpen(true)
  // intro auto-play : décidée une fois au montage (mouvement réduit, lien profond, déjà vue dans la session)
  const [playIntro] = useState(shouldPlayIntro)

  return (
    <SmoothScroll>
      <Nav secretOpen={secretOpen} onOpenMenu={openMenu} />
      <main>
        <Act1HeroCanvas playIntro={playIntro} onOpenMenu={openMenu} />
        <House onOpenMenu={openMenu} />
        {/* E5 (Fleur) : la mention reste épinglée sous tout ce qui suit ; chaque section, positionnée et opaque, la recouvre */}
        <div>
          <PressQuote />
          <Day />
          {/* un seul fond opaque sous les sections qui recouvrent la citation : aux jointures à demi-pixel, elle ne transparaît plus */}
          <div className="relative bg-paper">
            <Offers onOpenMenu={openMenu} />
            <Reviews />
            <Act4SecretMenu onUnlock={() => setSecretOpen(true)} />
            <Reserve />
          </div>
        </div>
      </main>
      <Act5Footer />
      <FullMenuModal open={menuOpen} onClose={() => setMenuOpen(false)} />
    </SmoothScroll>
  )
}

export default App
