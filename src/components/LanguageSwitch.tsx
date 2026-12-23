import type { MouseEvent } from 'react'
import { locale } from '../lib/locale'
import { type Page, pageHref } from '../lib/page'

/** Section lue en ce moment (à 40 % de l'écran), sinon rien : en haut de page, on change de langue en haut de page. */
function sectionInView(): string {
  const line = Math.max(window.innerHeight * 0.4, 200)
  const section = [...document.querySelectorAll<HTMLElement>('main section[id]:not(#accueil)')].find((el) => {
    const box = el.getBoundingClientRect()
    return box.top <= line && box.bottom > line
  })
  return section ? `#${section.id}` : ''
}

/**
 * La même page dans l'autre langue, nommée dans cette langue (« 中文 » / « Français ») et sans drapeau. Un vrai lien
 * (/zh/…), qu'on peut partager ; au clic il emporte la section en cours, le visiteur retrouve sa place.
 */
export function LanguageSwitch({ page, short = false, className = '' }: { page: Page; /** « FR » sous 768 px : le header n'a pas la place de « Français ». */ short?: boolean; className?: string }) {
  const keepPlace = (e: MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.hash = sectionInView()
  }
  const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current'

  if (locale === 'fr')
    return (
      <a href={pageHref(page, 'zh')} hrefLang="zh-Hans" lang="zh-Hans" onClick={keepPlace} className={`inline-flex h-11 min-w-11 items-center justify-center font-cn text-xl whitespace-nowrap md:text-2xl ${focus} ${className}`}>
        中文
      </a>
    )
  return (
    <a href={pageHref(page, 'fr')} hrefLang="fr" lang="fr" onClick={keepPlace} aria-label="Français" className={`inline-flex h-11 min-w-11 items-center justify-center text-sm tracking-[0.08em] whitespace-nowrap uppercase md:text-base ${focus} ${className}`}>
      {short && <span className="md:hidden">FR</span>}
      <span className={short ? 'max-md:hidden' : ''}>Français</span>
    </a>
  )
}
