import { SmoothScroll } from './components/SmoothScroll'
import { Nav } from './components/Nav'
import { Act1HeroCanvas } from './components/acts/Act1HeroCanvas'
import { Act2HunanStory } from './components/acts/Act2HunanStory'
import { Act3Dishes } from './components/acts/Act3Dishes'

function App() {
  return (
    <SmoothScroll>
      <Nav />
      <main>
        <Act1HeroCanvas />
        <Act2HunanStory />
        <Act3Dishes />
        {/* Acte 4 à venir : la Carte Secrète */}
      </main>
    </SmoothScroll>
  )
}

export default App
