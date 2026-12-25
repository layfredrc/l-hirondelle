/** Commandes à emporter : serveur de test, ou démo dans le navigateur (comme bookingStore.ts). `shop` : le client ; `board` : la maison. */
const store = import.meta.env.VITE_BOOKING === 'api' ? await import('./orderApi') : await import('./orderDemo')

export const { useShop, useShopConnection, connectShop, useProgress, placeOrder, useBoard, useBoardConnection, connectBoard, setOrderStatus, reprintTicket, setPaused, setSoldOut, saveOrderSettings, resetOrders } = store
