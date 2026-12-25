/** `login` : la maison doit se connecter ; `stale` : dernière mise à jour ratée, l'affichage peut dater. */
export type Connection = 'loading' | 'ready' | 'stale' | 'offline' | 'login'
export type LoginResult = 'ok' | 'password' | 'busy' | 'offline'

/** Données des pages de réservation : serveur de test, ou démo dans le navigateur. Le build n'embarque que l'un des deux. */
const store = import.meta.env.VITE_BOOKING === 'api' ? await import('./bookingApi') : await import('./bookingDemo')

export const { useBooking, useConnection, connect, refresh, login, logout, book, saveByStaff, setStatus, moveTime, seat, setClosed, saveSettings, resetDemo } = store
