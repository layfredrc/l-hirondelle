import { readablePhone } from '../../src/lib/customers'

export function Phone({ phone, className = '' }: { phone: string; className?: string }) {
  return <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={`whitespace-nowrap tabular-nums underline-offset-4 hover:underline ${className}`}>{readablePhone(phone)}</a>
}
