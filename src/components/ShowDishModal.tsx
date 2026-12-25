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
      className="m-0 h-dvh max-h-none w-full max-w-none bg-paper text-ink opacity-100 transition-opacity duration-300 backdrop:bg-ink/60 starting:open:opacity-0 motion-reduce:transition-none"
    >
      {dish && (
        <div className="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto px-6 py-10 text-center md:gap-8">
          {/* taille calculée sur le nombre de caractères : le nom tient toujours sur une ligne */}
          <h2
            id="montrer-titre"
            lang="zh-Hans"
            style={{ fontSize: `min(calc(86vw / ${n}), 34vh, 13rem)` }}
            className="font-cn leading-none whitespace-nowrap text-cobalt"
          >
            {dish.cn}
          </h2>
          <div>
            <p className="text-lg text-ink-soft md:text-xl">{dish.pinyin}</p>
            <p className="mt-2 max-w-[24ch] font-display text-2xl leading-tight font-light text-balance uppercase md:text-4xl">{dish.name}</p>
          </div>
          {dish.spice !== undefined && (dish.spice > 0 ? <SpiceGauge level={dish.spice} /> : <p className="text-lg text-ink-soft">{secretMenu.show.noSpice}</p>)}
          <button
            type="button"
            autoFocus
            onClick={onClose}
            className="mt-2 inline-flex h-12 cursor-pointer items-center justify-center border border-ink px-6 text-base uppercase tracking-[0.06em] transition-colors duration-200 ease-in-out hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {secretMenu.show.close}
          </button>
        </div>
      )}
    </dialog>
  )
}
