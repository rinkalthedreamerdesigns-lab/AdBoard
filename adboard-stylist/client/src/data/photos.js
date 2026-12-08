/**
 * Sample photography from Unsplash (https://unsplash.com/license).
 * Each entry is an Unsplash photo id plus the photographer's handle.
 * Replace with your own campaign and product photography before launch.
 */
export const unsplash = (id, w, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces,entropy&w=${w}&h=${h}&q=75`

// Hero mirror: studio model photography.
export const heroLooks = [
  { id: 'cream-dress', name: 'Cream column dress', photo: '1793363953729-fc79753f8bf2', by: 'sima_koocheki' },
  { id: 'black-tailoring', name: 'Black-on-black tailoring', photo: '1794978316058-7c729cc4725c', by: 'prateek_sxn' },
  { id: 'marbled-maxi', name: 'Marbled orange maxi', photo: '1785698549849-1ce1a3e3c19d', by: 'thisismcfollis' },
  { id: 'grey-utility', name: 'Grey utility suit', photo: '1784817552041-5f7d793a92d3', by: 'thisismcfollis' },
]

// "Tap an outfit" section: lifestyle looks.
export const demoLooks = [
  { id: 'denim-layer', name: 'Denim jacket and tee', tag: 'Street', photo: '1587155471946-9e8d4d1132fa', by: 'apostolosv' },
  { id: 'blue-suit', name: 'Royal blue suit', tag: 'Workwear', photo: '1617137984095-74e4e5e3613f', by: 'mohamadkhosravi' },
  { id: 'red-midi', name: 'Black shirt, red midi skirt', tag: 'Occasion', photo: '1547116180-3872338a567b', by: 'rusky_pasha' },
  { id: 'mono-smart', name: 'White shirt, black trousers', tag: 'Smart casual', photo: '1584865288642-42078afe6942', by: 'santoshvaithiyanathan' },
]

// One model photographed in two outfits. Sample photography, not an AI result.
export const comparison = {
  before: { photo: '1779400205156-e21b3d8d1e4f', label: 'Black playsuit', by: 'olaszkolda' },
  after: { photo: '1779400202112-f1661a4c8637', label: 'Tailored blazer', by: 'olaszkolda' },
}

export const styleTiles = [
  { name: 'Ethnic', blurb: 'Kurtas, lehengas, sarees', photo: '1610030469839-f909584b43f1', by: 'bulbul252', size: 'flex-[1.5_1_260px] h-[340px]' },
  { name: 'Street', blurb: 'Tees, denim, co-ords', photo: '1549237511-bbe6a0979d6a', by: 'heftiba', size: 'flex-[1_1_220px] h-[280px]' },
  { name: 'Workwear', blurb: 'Blazers, shirts, trousers', photo: '1622497170185-5d668f816a56', by: 'mohamadkhosravi', size: 'flex-[1_1_220px] h-[310px]' },
  { name: 'Occasion', blurb: 'Weddings, festivals, parties', photo: '1601432093209-8af1fd74b054', by: 'bhurnal', size: 'flex-[1.2_1_240px] h-[260px]' },
]

export const categories = ['All', 'Ethnic', 'Street', 'Workwear', 'Occasion']

// Sample products. No prices: these are not real inventory.
export const trending = [
  { id: 'blue-kurta-set', name: 'Royal blue kurta set', cat: 'Ethnic', photo: '1770359993283-a2c2f386584e', by: 'itsmenoor2022' },
  { id: 'denim-jacket', name: 'Denim jacket with cord collar', cat: 'Street', photo: '1611312449408-fcece27cdbb7', by: 'smokthebikini' },
  { id: 'mustard-maxi-dress', name: 'Mustard maxi dress', cat: 'Occasion', photo: '1609695813802-3c443be34359', by: 'insvezia' },
  { id: 'plaid-blazer', name: 'Plaid blazer', cat: 'Workwear', photo: '1598915850252-fb07ad1e6768', by: 'lgnwvr' },
  { id: 'light-tie-jeans', name: 'Light-wash tie-waist jeans', cat: 'Street', photo: '1789110854969-94d36ba7636e', by: 'enginakyurt' },
  { id: 'pink-orange-saree', name: 'Pink and orange silk saree', cat: 'Ethnic', photo: '1617627143750-d86bc21e42bb', by: 'sabesh' },
  { id: 'embellished-pumps', name: 'Embellished pointed pumps', cat: 'Occasion', photo: '1518049362265-d5b2a6467637', by: 'marcusvlewis' },
  { id: 'grey-check-blazer', name: 'Grey check blazer', cat: 'Workwear', photo: '1608234808654-2a8875faa7fd', by: 'laurachouette' },
]

export const navLinks = [
  { href: '#how', label: 'How it works' },
  { href: '#tryon', label: 'Try-on' },
  { href: '#styles', label: 'Styles' },
  { href: '#trending', label: 'Trending' },
]
