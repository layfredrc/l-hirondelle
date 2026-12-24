/** « 0612345678 » se lit « 06 12 34 56 78 » ; les autres formats restent tels que saisis. */
const readable = (phone: string) => (/^0\d{9}$/.test(phone.replace(/[\s.-]/g, '')) ? phone.replace(/\D/g, '').replace(/(\d\d)(?=\d)/g, '$1 ') : phone)

export function Phone({ phone, className = '' }: { phone: string; className?: string }) {
  return <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`whitespace-nowrap tabular-nums underline-offset-4 hover:underline ${className}`}>{readable(phone)}</a>
}
