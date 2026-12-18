import { useCallback, useState } from 'react'
import { SmoothScroll } from './components/SmoothScroll'
import { Nav } from './components/Nav'
import { Act1HeroCanvas } from './components/acts/Act1HeroCanvas'
import { Act2HunanStory } from './components/acts/Act2HunanStory'
import { Act3Dishes } from './components/acts/Act3Dishes'
import { Act4SecretMenu } from './components/acts/Act4SecretMenu'
import { Act5Footer } from './components/acts/Act5Footer'
import { Reviews } from './components/acts/Reviews'
import { FullMenuModal } from './components/FullMenuModal'
import { shouldPlayIntro } from './lib/intro'

function App() {
  // ouverture de la Carte Secrète : partagée entre l'Acte 4 et le header, qui en adopte le bleu nuit
  const [secretOpen, setSecretOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = () => setMenuOpen(true)
  // intro auto-play : décidée une fois au montage (mouvement réduit) ; le header attend l'atterrissage
  const [playIntro] = useState(shouldPlayIntro)
  const [heroRevealed, setHeroRevealed] = useState(!playIntro)
  const revealHero = useCallback(() => setHeroRevealed(true), [])

  return (
    <SmoothScroll>
      <Nav secretOpen={secretOpen} revealed={heroRevealed} onOpenMenu={openMenu} />
      <main>
        <Act1HeroCanvas playIntro={playIntro} onReveal={revealHero} onOpenMenu={openMenu} />
        <Act2HunanStory />
        <Act3Dishes onOpenMenu={openMenu} />
        <Act4SecretMenu onUnlock={() => setSecretOpen(true)} />
        <Reviews />
      </main>
      <Act5Footer />
      <FullMenuModal open={menuOpen} onClose={() => setMenuOpen(false)} />
    </SmoothScroll>
  )
}

export default App
