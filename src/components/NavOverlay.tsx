import { nav, ui } from '../data/content'
import { locale } from '../lib/locale'
import { type Page, sectionHref } from '../lib/page'
import { useDialog } from '../lib/useDialog'
import { LanguageSwitch } from './LanguageSwitch'

/**
 * Menu plein écran de Fleur (docs/fleur-audit.md §2) : aplat gris opaque, liens centrés en capitales, sans
 * animation d'entrée ni de sortie. Seule la croix pivote (0 → 90°, 200 ms, ease), au survol : posée au même
 * endroit que le burger, elle naît sous le curseur et pivote donc dès l'ouverture à la souris, pas au clavier.
 * Elle suit les liens dans le DOM : le focus arrive sur le premier lien, comme chez Fleur.
 */
export function NavOverlay({ page, open, current, onClose }: { page: Page; open: boolean; current: string | null; onClose: () => void }) {
  // pas de fermeture au clic sur le fond : chez Fleur, seules la croix, Échap et les liens ferment
  const { ref } = useDialog(open, onClose)

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      aria-label={nav.navigationLabel}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-mist text-ink"
    >
      {/* mobile : 16 px comme Fleur, dans des lignes de 44 px (cible tactile) ; desktop : 4,3 % de la largeur (62 px à 1440) */}
      <nav aria-label={nav.navigationLabel} className="pt-[113px] pb-14 md:pt-[9.44vw]">
        <ul className="flex flex-col items-center md:gap-3">
          {nav.overlayLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href.startsWith('#') ? sectionHref(page, link.href) : link.href}
                onClick={onClose}
                aria-current={link.href !== current ? undefined : link.href.startsWith('#') ? 'location' : 'page'}
                className="flex min-h-11 items-center font-display text-base leading-[1.4] font-light uppercase hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt aria-[current]:text-cobalt md:text-[clamp(2rem,4.297vw,6rem)]"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* les deux langues, à la taille du texte : la langue lue est soulignée comme le nom dans le header, l'autre est un lien */}
      <div role="group" aria-label={ui.languages} className="-mt-6 flex items-center justify-center gap-5 pb-10 md:-mt-4">
        {locale === 'fr' ? (
          <>
            <span className="border-b border-current text-sm tracking-[0.08em] uppercase md:text-base">Français</span>
            <LanguageSwitch page={page} className="text-cobalt" />
          </>
        ) : (
          <>
            <LanguageSwitch page={page} className="text-cobalt" />
            <span className="border-b border-current font-cn text-xl leading-tight md:text-2xl md:leading-tight">中文</span>
          </>
        )}
      </div>

      {/* même gabarit que le header : la croix prend la place du burger */}
      <div className="absolute inset-x-0 top-0 mx-auto flex h-14 max-w-[1440px] items-center justify-end px-4 md:h-16 md:justify-start md:px-10">
        <button
          type="button"
          onClick={onClose}
          aria-label={nav.closeLabel}
          className="group -mr-0.5 grid size-11 cursor-pointer place-items-center focus-visible:outline-2 focus-visible:outline-cobalt md:mr-0 md:-ml-2.5"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-6 transition-[rotate] duration-200 ease-[ease] motion-safe:group-hover:rotate-90 motion-reduce:transition-none"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            aria-hidden="true"
          >
            <path d="M1 1l22 22M23 1L1 23" />
          </svg>
        </button>
      </div>
    </dialog>
  )
}
