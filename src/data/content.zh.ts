// Version chinoise (/zh/). Seuls les mots sont ici : prix, horaires, piment, liens et photos viennent de content.fr.ts.
// Traduction à faire relire par Jing & Chen : docs/traduction-zh.md (node --experimental-strip-types scripts/export-traduction.ts).
// Jing et Chen restent en lettres latines : leurs noms en caractères ne sont pas connus (TODO(client)).
import * as fr from './content.fr.ts'
import type { HeroContent, InvitationContent, MenuItem, NavContent, Photo, ReviewsContent, SecretMenuContent } from './content.fr.ts'

/** « dès 20,90 € » → « 20.90 € 起 » : le prix n'est saisi qu'une fois, en français. */
const price = (text?: string) => text?.replace(/(\d),(\d)/g, '$1.$2').replace(/^dès (.+)$/, '$1 起')

const MENU_PRICE = price(fr.fullMenu.sections[0].items[0].price)

export const hero: HeroContent = {
  title: fr.hero.title,
  headline: '湖南菜',
  subtitle: '面朝加龙河，辣味十足。',
  facts: ['43 Quai Richelieu, Bordeaux', `套餐 ${MENU_PRICE}`, '可选素食'],
  skipLabel: '跳过动画',
  video: { pause: '暂停视频', play: '播放视频' },
  cnName: fr.hero.cnName,
}

export const contact = fr.contact

export const heroBand = {
  name: fr.heroBand.name,
  kind: '湖南菜',
  lines: [
    '43 Quai Richelieu，面朝加龙河。',
    'Jing 和 Chen 做湖南菜，就像在自己家里：辣得痛快，配白米饭，分着吃。',
    `套餐 ${MENU_PRICE}，可选素食。`,
  ],
}

export const house = {
  title: 'Jing 和 Chen 的店',
  text: 'Jing 和 Chen 原本从事化学工作。他们不顾家人反对，放下一切，在加龙河边开了这家店。辣度可以按您的口味调整，从微辣到特辣。',
  link: '关于我们',
}

export const about = {
  href: '/zh/a-propos/',
  label: '关于我们',
  title: "关于 L'Hirondelle",
  subtitle: '从湖南到波尔多，原汁原味。',
  text: ['在 43 Quai Richelieu 的蓝色门面后，Jing 和 Chen 延续着家乡湖南的味道：鲜活、实在。', house.text],
  photo: { ...fr.about.photo, subject: 'Jing 和 Chen', alt: "夜晚的 L'Hirondelle：招牌下店门敞开，里面灯火通明" } as Photo,
}

const dayWords = [
  { caption: '12:00 · 午市开始', subject: '桌上的一道午餐', alt: '红辣椒青葱炒猪肉' },
  { caption: '13:00 · 铁锅猛火', subject: '炒锅与火焰', alt: '炉火上的炒锅蹿起火焰' },
  { caption: '19:00 · 新鲜的整根辣椒', subject: '新鲜辣椒', alt: '一把新鲜红辣椒' },
  { caption: '20:00 · 一道菜分着吃，配白米饭', subject: '分享的菜', alt: '深盘里的青椒蒜炒鸡肉' },
  { caption: '21:00 · Quai Richelieu 露天座', subject: '夜晚的露天座', alt: "夜晚的 L'Hirondelle 蓝色门面：窗内灯火通明，人行道上摆着两张露天餐桌" },
]

export const day = fr.day.map((item, i) => {
  const { caption, ...photo } = dayWords[i]
  return { caption, photo: { ...item.photo, ...photo } as Photo }
})

export const roomPhoto: Photo = { ...fr.roomPhoto, subject: '店内，餐桌已摆好' }

export const reviewsVisual = fr.reviewsVisual

export const nav: NavContent = {
  menuLabel: '菜单',
  menuHref: '/zh/carte/',
  accessLabel: '时间与交通',
  accessHref: fr.nav.accessHref,
  reserveLabel: '订位',
  visitLabel: '今晚就来',
  visitHref: fr.nav.visitHref,
  navigationLabel: '主导航',
  openLabel: '打开导航',
  closeLabel: '关闭导航',
  overlayLinks: [
    { label: '本店', href: '#maison' },
    { label: about.label, href: about.href },
    { label: '菜单', href: '/zh/carte/' },
    { label: '时间与交通', href: '#acces' },
    { label: '订位', href: '#reserver' },
  ],
}

export const primaryAction = { ...fr.primaryAction, label: contact.phone ? nav.reserveLabel : nav.visitLabel }

/** Textes des plats, par nom chinois. Un plat ajouté en français sans entrée ici s'affiche sans description. */
const notes: Record<string, string> = {
  一碗香: '湖南经典菜。大火快炒，辣得直接，香得有层次。',
  辣子鸡: '鸡块炸得金黄酥脆，与新鲜彩椒、青葱和干辣椒段大火爆炒。',
  姜葱焖鲈鱼: '整条鲈鱼用砂锅焖煮，配鲜姜片、青葱和清淡的酱油。',
  川香口水鸡: '凉菜，浇花生辣油。',
  水煮鱼: '鱼片在红亮的汤里煮熟，配花椒、鲜蒜和整根辣椒。',
  梅菜扣肉: '猪肉铺在梅菜上，长时间蒸至软糯。',
  酸菜肉末: '自家泡菜的酸，正好化解辣椒的烈。让人放不下筷子。',
  米饭: '辣菜的好搭档。',
}

const tags: Record<string, string> = { 'Option végé': '可选素食', 'À partager': '适合分享', 'Sans piment': '不辣' }

export const dishes = {
  ...fr.dishes,
  title: '招牌菜',
  lede: '第一次来，先尝这三道：瓷盘或热砂锅上桌。',
  cta: '查看完整菜单',
  onSite: { label: '套餐与堂食', points: [`套餐 ${MENU_PRICE}`, '辣度可按口味调整，从微辣到特辣', 'Quai Richelieu 露天座'] },
  dishes: fr.dishes.dishes.map((d) => ({ ...d, description: notes[d.cn] ?? '', price: price(d.price), tags: d.tags.map((t) => tags[t] ?? t) })),
}

const words: Record<string, string> = {
  水煮鱼: '配一大碗白米饭点。最重要的是：千万别喝水。',
  梅菜扣肉: '零辣椒，全靠耐心。家里星期天团圆的大菜。',
  湘辣豆腐: '里面嫩，辣得刚好：冬夜里最暖人的一道。',
  川香口水鸡: '凉菜，浇辣油和烤香的花生，最适合开胃。',
  酸菜肉末: notes['酸菜肉末'],
}

export const secretMenu: SecretMenuContent = {
  hook: '不改味的湖南菜，Jing 和 Chen 平时做给家人朋友吃的那种。',
  open: '打开菜单',
  sealLabel: '按下印章，打开菜单',
  title: '隐藏菜单',
  intro: '中文菜单上的五道菜，到店点单。',
  howTo: '跟我们要中文菜单，点\u2060其\u2060中\u2060一\u2060道。', // \u2060 : pas de coupure, la ligne se casse à la virgule
  reflex: { label: '湖南人的点法', text: '一道辣的，一道不辣的，再加白米饭，大家分着吃。' },
  show: { hint: '放大菜名', aria: '放大菜名：', close: '关闭', noSpice: '不辣' },
  wordLabel: '厨房的话',
  dishes: fr.secretMenu.dishes.map((d) => ({ ...d, word: words[d.cn] ?? '', description: d.description && notes[d.cn], price: price(d.price) })),
}

const sectionLabels: Record<string, string> = { menus: '套餐', entrees: '前菜', plats: '主菜', riz: '米饭与配菜', vege: '素食', desserts: '甜点与茶' }
const itemNames: Record<string, string> = { Menu: '套餐' }

/** Le nom français reste sous le nom chinois (utile à table avec des amis français) ; sans nom chinois, il est traduit. */
const menuItem = (item: MenuItem): MenuItem => ({
  ...item,
  name: item.cn ? item.name : (itemNames[item.name] ?? item.name),
  note: item.note && item.cn ? notes[item.cn] : undefined,
  price: price(item.price),
})

export const fullMenu = {
  title: '菜单',
  lede: dishes.onSite.points[1],
  priceTbc: '价格待定',
  sections: fr.fullMenu.sections.map((s) => ({
    ...s,
    label: sectionLabels[s.id] ?? s.label,
    photo: s.photo && (day.find((d) => d.photo.src === s.photo?.src)?.photo ?? s.photo),
    items: s.items.map(menuItem),
  })),
}

export const invitation: InvitationContent = {
  eyebrow: '怎么找到我们',
  title: '来店',
  heading: '推开 43 Quai Richelieu 的门',
  phoneLabel: '电话',
  todayLabel: '今天',
  navLabel: '导航',
  text: '离石桥（Pont de Pierre）几步路，面朝加龙河。',
  addressLabel: '地址',
  address: fr.invitation.address, // en lettres latines : c'est ce qu'on montre au taxi et qu'on tape dans une carte
  hoursLabel: '营业时间',
  hours: [
    { days: '星期二至星期日', slots: fr.invitation.hours[0].slots.map((s) => s.replace(/(\d+)h(\d+)/g, '$1:$2')) },
    { days: '星期一', slots: ['休息'] },
  ],
  accessLabel: '交通',
  access: ['有轨电车 A、C 线：Porte de Bourgogne 站', '有轨电车 C 线：Place de la Bourse 站'],
  callCta: '打电话订位',
  secondaryCta: { label: 'Google 地图路线', href: fr.invitation.secondaryCta.href },
  mapLabel: '在 Google 地图中打开',
  closing: "L'Hirondelle · 波尔多湖南菜",
}

export const reviews: ReviewsContent = {
  title: '他们这样说',
  mentions: fr.reviews.mentions.map((m) => ({
    ...m,
    // citation : traduction signalée comme telle, l'original reste derrière le lien
    quote: '说真的，这是我这辈子吃过最好吃的菜之一。',
    context: '谈「一碗香」（译自法语）',
    source: '观看 Instagram 短视频',
  })),
  rating: { ...fr.reviews.rating, count: '[N] 条评价' },
  reviews: [
    { text: '光是一碗香就值得专程来：香气足，辣得刚好。', author: '[名字 · Google 评价]' },
    { text: '记得要中文菜单！能吃到不一样的，Jing 也很乐意推荐。', author: '[名字 · Google 评价]' },
    { text: '面朝加龙河，招待特别亲切。走的时候就想着再来。', author: '[名字 · Google 评价]' },
  ],
  // vide dès que la note française l'est : le bloc suit la même règle dans les deux langues
  placeholderNote: fr.reviews.placeholderNote && '示例，待替换为真实评价',
  cta: { label: '在 Google 上看评价', href: fr.reviews.cta.href },
}

export const aboutKitchen = {
  title: hero.headline,
  blocks: [
    { name: '辣得痛快', text: '在这里，辣椒不是用来盖味，而是用来提味。鲜的、干的、发酵的，与蒜、姜和慢熬的汤彼此呼应。' },
    { name: '白米饭', text: secretMenu.reflex.text },
    { name: '分着吃', text: '一张有心意的餐桌：每道菜热气腾腾地端到中间，大家一起分享。' },
  ],
  photo: day[2].photo,
}

export const offers = {
  title: '本店供应',
  items: [
    { name: '菜单', text: '本店的菜，从一碗香到砂锅整条鲈鱼。辣度可以按口味调整，从微辣到特辣。', action: '查看菜单', target: nav.menuHref },
    { name: '隐藏菜单', text: '懂行的人点的中文菜单：水煮鱼、梅菜扣肉……我们告诉您怎么点。', action: '打开看看', target: '#carte-secrete' },
    { name: '套餐', text: `套餐 ${MENU_PRICE}。可选素食。Quai Richelieu 露天座。`, action: '时间与交通', target: '#acces' },
  ],
}

export const ui: typeof fr.ui = {
  newTab: '（新标签页）',
  directionsNewTab: '（路线，新标签页）',
  mapsNewTab: '（Google 地图，新标签页）',
  visitShort: '路线',
  quickActions: '快捷操作',
  languages: '语言',
  dayLabel: "L'Hirondelle 的一天",
  heroAlt: `水彩画：${invitation.address.street} 的 L'Hirondelle 蓝色门面，一只燕子停在招牌上。`,
  stockPhoto: '示意图',
  pendingPhoto: '照片待补',
  spice: (level: number) => `辣度：${level}/3`,
  comma: '，',
  quotes: ['「', '」'],
}
