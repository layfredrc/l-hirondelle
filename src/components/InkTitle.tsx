import { useEffect, useRef } from 'react'
import gsap from 'gsap'

function Letters({ text }: { text: string }) {
  // mots insécables en inline-block, espaces en texte normal : un espace dans un inline-block s'écrase
  return text.split(' ').map((word, w) => (
    <span key={w}>
      {w > 0 && ' '}
      <span className="inline-block whitespace-nowrap">
        {[...word].map((char, c) => (
          <span key={c} data-ink-char className="inline-block">
            {char}
          </span>
        ))}
      </span>
    </span>
  ))
}

/**
 * Contenu d'un titre de section, encré lettre à lettre quand il entre à l'écran (même geste que le hero).
 * `tail` : seconde ligne en italique. Le texte complet reste lisible par les lecteurs d'écran.
 */
export function InkTitle({ text, tail }: { text: string; tail?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tween = gsap.from(el.querySelectorAll('[data-ink-char]'), {
      autoAlpha: 0,
      yPercent: 14,
      filter: 'blur(12px)',
      duration: 0.7,
      stagger: 0.02,
      ease: 'power2.out',
      clearProps: 'filter', // pas de filtre résiduel sur le texte une fois posé
      scrollTrigger: { trigger: el, start: 'top 85%' },
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.revert()
    }
  }, [])

  return (
    <span ref={ref}>
      <span className="sr-only">{tail ? `${text} ${tail}` : text}</span>
      <span aria-hidden="true">
        <Letters text={text} />
        {tail && (
          <>
            <br />
            <em className="font-normal">
              <Letters text={tail} />
            </em>
          </>
        )}
      </span>
    </span>
  )
}
