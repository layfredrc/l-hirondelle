/**
 * Contenu d'un titre de section. `tail` : seconde ligne en italique.
 * Plus d'encrage lettre à lettre : le flou n'est pas un geste d'encre, le titre est posé d'emblée.
 */
export function InkTitle({ text, tail }: { text: string; tail?: string }) {
  return (
    <>
      {text}
      {tail && (
        <>
          <br />
          <em className="font-normal">{tail}</em>
        </>
      )}
    </>
  )
}
