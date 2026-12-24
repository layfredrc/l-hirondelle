import type { DishPhoto } from '../lib/order.ts'

/**
 * Photos d'illustration de la commande à emporter, par nom chinois du plat (Wikimedia Commons, licences libres).
 * Ce ne sont pas les plats de la maison : à remplacer par le shooting. Un plat sans photo garde son nom chinois au pinceau.
 */
export const dishPhotos: Record<string, DishPhoto> = {
  辣子鸡: { src: '/photos/plats/laziji.webp', by: 'Suginami', licence: 'CC0', href: 'https://commons.wikimedia.org/wiki/File:Laziji_%E8%BE%A3%E5%AD%90%E9%B8%A1.jpg' },
  水煮鱼: { src: '/photos/plats/shuizhuyu.webp', by: '我乃野云鹤', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Sliced_Fish_in_Hot_Chili_Oil.jpg' },
  宫保鸡丁: { src: '/photos/plats/gongbao.webp', by: 'N509FZ', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Kung_Pao_chicken_at_Meizhou_Dongpo_Restaurant_Shangdi_(20190818101610).jpg' },
  京酱肉丝: { src: '/photos/plats/porcpekin.webp', by: 'Дмитрий Журавлев (dejur)', licence: 'CC BY-SA 3.0', href: 'https://commons.wikimedia.org/wiki/File:%E4%BA%AC%E9%85%B1%E8%82%89%E4%B8%9D.jpg' },
  农家小炒肉: { src: '/photos/plats/porc-piments.webp', by: 'Huangdan2060', licence: 'CC BY 3.0', href: 'https://commons.wikimedia.org/wiki/File:Fried_Pork_with_Pepper_20210630.jpg' },
  麻婆豆腐: { src: '/photos/plats/mapo.webp', by: 'Kos88', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Mapo_doufu_by_Chen_Mapo_Restaurant_in_Chengdu_Sichuan%EF%BC%88%E9%99%B3%E9%BA%BB%E5%A9%86%E8%B1%86%E8%85%90%E5%BA%97%E3%81%AE%E9%BA%BB%E5%A9%86%E8%B1%86%E8%85%90%EF%BC%89.JPG' },
  野山椒牛肉: { src: '/photos/plats/boeuf-piments.webp', by: 'Liuxingy', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:%E6%B9%98%E8%8F%9C%E9%A6%86%E4%B9%8B%E5%B0%8F%E7%82%92%E9%BB%84%E7%89%9B%E8%82%89.jpg' },
  清蒸鱼: { src: '/photos/plats/barvapeur.webp', by: 'Peachyeung316', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Steam_fish_in_home.jpg' },
  热干面: { src: '/photos/plats/wuhan.webp', by: 'ZhengZhou', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Hot_Dry_Noodles.jpg' },
  清炒上海青: { src: '/photos/plats/pakchoi.webp', by: 'Ralff Nestor Nacor', licence: 'CC BY-SA 4.0', href: 'https://commons.wikimedia.org/wiki/File:Stir_Fried_Bok_Choy,_Aug_2025.jpg' },
  干煸四季豆: { src: '/photos/plats/haricots.webp', by: 'ProtoplasmaKid', licence: 'CC BY 4.0', href: 'https://commons.wikimedia.org/wiki/File:Ejotes_verdes_cocidos_en_seco_con_pimienta_de_Sichu%C3%A1n.jpg' },
}
