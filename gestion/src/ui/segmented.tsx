/** Choix unique entre quelques options courtes. */
export function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: { value: T; text: string }[] }) {
  return (
    <div role="group" aria-label={label} className="flex rounded-lg bg-muted p-1 text-sm font-medium">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className="h-9 cursor-pointer rounded-md px-3 whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs">
          {o.text}
        </button>
      ))}
    </div>
  )
}
