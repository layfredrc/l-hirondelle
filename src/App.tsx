import { useState } from 'react'
import { SmoothScroll } from './components/SmoothScroll'
import { Nav } from './components/Nav'
import { Act1HeroCanvas } from './components/acts/Act1HeroCanvas'
import { Act2HunanStory } from './components/acts/Act2HunanStory'
import { Act3Dishes } from './components/acts/Act3Dishes'
import { Act4SecretMenu } from './components/acts/Act4SecretMenu'
import { Act5Footer } from './components/acts/Act5Footer'

function App() {
  // ouverture de la Carte Secrète : partagée entre l'Acte 4 et le header, qui en adopte le bleu nuit
  const [secretOpen, setSecretOpen] = useState(false)

  return (
    <SmoothScroll>
      <Nav secretOpen={secretOpen} />
      <main>
        <Act1HeroCanvas />
        <Act2HunanStory />
        <Act3Dishes />
        <Act4SecretMenu onUnlock={() => setSecretOpen(true)} />
      </main>
      <Act5Footer />
    </SmoothScroll>
  )
}

export default App
