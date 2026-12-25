/** Chiffres et historique de la maison : serveur de test, ou démo dans le navigateur (comme bookingStore.ts). */
const store = import.meta.env.VITE_BOOKING === 'api' ? await import('./historyApi') : await import('./historyDemo')

export const { importCustomers, loadCustomer, loadCustomers, loadDirectory, removeCustomers, resetCustomers, loadDays, loadOrders, loadReservations } = store
