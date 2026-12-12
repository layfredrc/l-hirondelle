import { SmoothScroll } from './components/SmoothScroll'
import { Act1HeroCanvas } from './components/acts/Act1HeroCanvas'

function App() {
  return (
    <SmoothScroll>
      <main>
        <Act1HeroCanvas />
        {/* Acte 2 à venir : on atterrit sur le papier après la porte */}
        <div className="h-svh" aria-hidden="true" />
      </main>
    </SmoothScroll>
  )
}

export default App
