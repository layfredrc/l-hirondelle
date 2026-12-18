import { secretMenu, type SecretDish } from '../data/content'
import { useDialog } from '../lib/useDialog'
import { SpiceGauge } from './SpiceGauge'

/**
 * « Montrer en salle » : plein écran papier, le nom chinois du plat en très grand pour tendre
 * le téléphone à Jing ou Chen. Pinyin, nom français et piment dessous, un seul bouton Fermer.
 */
export function ShowDishModal({ dish, onClose }: { dish: SecretDish | null; onClose: () => void }) {
  const { ref, onBackdrop } = useDialog(dish !== null, onClose)
  const n = dish ? [...dish.cn].length : 1

  return (
    <dialog
      ref={ref}
      data-lenis-prevent
      aria-labelledby="montrer-titre"
      onClose={onClose}
      onClick={onBackdrop}
      className="m-0 h-dvh max-h-none w-full max-w-none bg-paper text-night opacity-100 transition-opacity duration-300 backdrop:bg-night/60 starting:open:opacity-0 motion-reduce:transition-none"
    >
      {dish && (
        <div className="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto px-6 py-10 text-center md:gap-8">
          <p className="font-caps text-base font-semibold tracking-[0.04em] text-ink-muted md:text-lg">{secretMenu.show.eyebrow}</p>
          {/* taille calculée sur le nombre de caractères : le nom tient toujours sur une ligne */}
          <h2
            id="montrer-titre"
            lang="zh-Hans"
            style={{ fontSize: `min(calc(86vw / ${n}), 34vh, 13rem)` }}
            className="font-cn leading-none font-bold whitespace-nowrap text-night"
          >
            {dish.cn}
          </h2>
          <div>
            <p className="font-serif text-2xl italic text-ink-soft md:text-3xl">{dish.pinyin}</p>
            <p className="mt-2 font-serif text-3xl leading-tight text-ink md:text-4xl">{dish.name}</p>
          </div>
          <div className="flex min-h-9 items-center">
            {dish.spice > 0 ? <SpiceGauge level={dish.spice} /> : <p className="font-caps text-lg font-semibold text-ink-muted">{secretMenu.show.noSpice}</p>}
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="mt-2 inline-flex h-12 min-w-40 cursor-pointer items-center justify-center bg-night px-8 font-caps text-lg font-semibold tracking-[0.04em] text-paper transition-[background-color,scale] duration-300 hover:bg-cobalt active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-vermilion"
          >
            {secretMenu.show.close}
          </button>
        </div>
      )}
    </dialog>
  )
}
