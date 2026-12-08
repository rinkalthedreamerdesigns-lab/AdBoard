/**
 * SAMPLE CATALOGUE. These are not real inventory: names are descriptive and
 * there are no prices. Photos are from Unsplash (https://unsplash.com/license),
 * credited by photographer handle. Replace this file with your own products.
 *
 * type:  top | bottom | layer | dress | ethnic | shoes | accessory
 * range: Womenswear | Menswear | Unisex
 */
const p = (id, name, type, range, colour, hex, photo, by) => ({ id, name, type, range, colour, hex, photo, by })

export const CATALOGUE = [
  p('white-tee', 'White crew-neck T-shirt', 'top', 'Unisex', 'White', '#F5F5F3', '1581655353564-df123a1eb820', 'uyk'),
  p('black-graphic-tee', 'Black graphic T-shirt', 'top', 'Unisex', 'Black', '#1B1B1D', '1583743814966-8936f5b7be1a', 'faithandyarn_'),
  p('white-button-shirt', 'White button-up shirt', 'top', 'Menswear', 'White', '#F4F4F2', '1603252109612-24fa03d145c8', 'nimblemade'),
  p('navy-polo', 'Navy polo shirt', 'top', 'Menswear', 'Navy', '#1F2433', '1791573391881-98b6b072e7ff', 'ernestflowerss'),
  p('red-floral-blouse', 'Red floral tie-front blouse', 'top', 'Womenswear', 'Red', '#D7263D', '1789110521592-044c58391f7f', 'enginakyurt'),
  p('oversized-white-tee', 'Oversized white T-shirt', 'top', 'Womenswear', 'White', '#F6F6F4', '1789110854086-fd55cb767e94', 'enginakyurt'),

  p('indigo-jeans', 'Dark indigo jeans', 'bottom', 'Unisex', 'Indigo', '#2B3A55', '1624378439575-d8705ad7ae80', 'mattmoloney'),
  p('black-drawstring-trousers', 'Black drawstring trousers', 'bottom', 'Unisex', 'Black', '#1C1C1C', '1715532098035-a343b26eaeaa', 'alpha_photographer'),
  p('khaki-chinos', 'Khaki chinos', 'bottom', 'Menswear', 'Khaki', '#B49A6C', '1473966968600-fa801b869a1a', 'reddfrancisco'),
  p('light-tie-jeans', 'Light-wash tie-waist jeans', 'bottom', 'Womenswear', 'Light blue', '#9DB7D5', '1789110854969-94d36ba7636e', 'enginakyurt'),
  p('pink-wide-trousers', 'Pink wide-leg trousers', 'bottom', 'Womenswear', 'Pink', '#D8336B', '1789110853487-b886411f11cb', 'enginakyurt'),
  p('beige-mini-skirt', 'Beige denim mini skirt', 'bottom', 'Womenswear', 'Beige', '#D9C7A8', '1594633313515-7ad9334a2349', 'enginakyurt'),

  p('denim-jacket', 'Denim jacket with cord collar', 'layer', 'Unisex', 'Denim blue', '#3F5E8C', '1611312449408-fcece27cdbb7', 'smokthebikini'),
  p('black-leather-jacket', 'Black leather biker jacket', 'layer', 'Unisex', 'Black', '#151515', '1551028719-00167b16eac5', 'lealea_leaa'),
  p('brown-leather-jacket', 'Brown leather jacket', 'layer', 'Unisex', 'Brown', '#8A4B2A', '1623854156816-4c4fc355ffc7', 'derickray'),
  p('charcoal-suit-jacket', 'Charcoal suit jacket', 'layer', 'Menswear', 'Charcoal', '#2E2E32', '1598808503746-f34c53b9323e', 'lgnwvr'),
  p('plaid-blazer', 'Plaid blazer', 'layer', 'Menswear', 'Stone plaid', '#A79A86', '1598915850252-fb07ad1e6768', 'lgnwvr'),
  p('grey-check-blazer', 'Grey check blazer', 'layer', 'Womenswear', 'Grey', '#9A9A9A', '1608234808654-2a8875faa7fd', 'laurachouette'),

  p('white-swing-dress', 'White swing dress', 'dress', 'Womenswear', 'White', '#F2F2F0', '1565462905097-5e701c31dcfb', 'art_maltsev'),
  p('mustard-maxi-dress', 'Mustard maxi dress', 'dress', 'Womenswear', 'Mustard', '#C9A227', '1609695813802-3c443be34359', 'insvezia'),
  p('teal-floral-dress', 'Teal floral strapless dress', 'dress', 'Womenswear', 'Teal', '#2BA6A0', '1617383619176-593fe8bfcde4', 'romewilkersonphotography'),
  p('blue-kurta-set', 'Royal blue kurta set', 'ethnic', 'Menswear', 'Royal blue', '#1E3FA8', '1770359993283-a2c2f386584e', 'itsmenoor2022'),
  p('mint-kurta', 'Mint green kurta', 'ethnic', 'Menswear', 'Mint', '#CFE5C8', '1727835523545-70ee992b5763', 'firangiyarn'),
  p('black-kurta', 'Black kurta', 'ethnic', 'Menswear', 'Black', '#161616', '1744551358303-46edae8b374b', 'shanalirajpoot'),
  p('green-silk-saree', 'Sea-green silk saree', 'ethnic', 'Womenswear', 'Sea green', '#5E9C8B', '1679006831648-7c9ea12e5807', 'sabesh'),
  p('pink-orange-saree', 'Pink and orange silk saree', 'ethnic', 'Womenswear', 'Pink', '#E0457B', '1617627143750-d86bc21e42bb', 'sabesh'),
  p('maroon-lehenga', 'Maroon embroidered lehenga', 'ethnic', 'Womenswear', 'Maroon', '#6E1423', '1756483488645-5973a1a92e33', 'ikshanaproductions'),
  p('yellow-lehenga', 'Yellow lehenga skirt with white top', 'ethnic', 'Womenswear', 'Yellow', '#E8A917', '1574847872646-abff244bbd87', 'kunal_goswami21'),

  p('white-sneakers', 'White low-top sneakers', 'shoes', 'Unisex', 'White', '#F3F3F3', '1625860191460-10a66c7384fb', 'pixelapse'),
  p('black-loafers', 'Black loafers', 'shoes', 'Unisex', 'Black', '#111111', '1760616172899-0681b97a2de3', 'xxtahaxx'),
  p('brown-lace-ups', 'Brown leather lace-ups', 'shoes', 'Menswear', 'Brown', '#6B3A1E', '1603796847227-9183fd69e884', 'romaindancre'),
  p('embellished-pumps', 'Embellished pointed pumps', 'shoes', 'Womenswear', 'Ivory', '#E9E4DA', '1518049362265-d5b2a6467637', 'marcusvlewis'),
  p('black-heels', 'Black pointed heels', 'shoes', 'Womenswear', 'Black', '#111111', '1596703263926-eb0762ee17e4', 'laurachouette'),

  p('woven-tan-handbag', 'Tan woven leather handbag', 'accessory', 'Womenswear', 'Tan', '#B5622F', '1598532163257-ae3c6b2524b6', 'ikredenets'),
  p('red-handbag', 'Red top-handle handbag', 'accessory', 'Womenswear', 'Red', '#D62B1F', '1584917865442-de89df76afd3', 'arnosenoner'),
  p('tan-sling-bag', 'Tan leather sling bag', 'accessory', 'Unisex', 'Tan', '#B0592E', '1600857062241-98e5dba7f214', 'aureliaduboisphotographie'),
  p('leather-strap-watch', 'Chronograph watch with leather strap', 'accessory', 'Unisex', 'Brown', '#8A5A3C', '1524805444758-089113d48a6d', 'ptaylor_'),
  p('black-sunglasses', 'Black-framed sunglasses', 'accessory', 'Unisex', 'Black', '#111111', '1584036553516-bf83210aa16c', 'kiranck123'),
  p('aviator-sunglasses', 'Gold aviator sunglasses', 'accessory', 'Unisex', 'Gold', '#C9A24B', '1567473810954-507d59716c25', 'schluditsch'),
  p('gold-earrings', 'Textured gold earrings', 'accessory', 'Womenswear', 'Gold', '#D4A72C', '1708220040828-9ab1673681d3', 'oscareduardohr'),
  p('gold-drop-earrings', 'Gold drop earrings', 'accessory', 'Womenswear', 'Gold', '#D4A72C', '1727990864588-757416bf8062', 'disfruta_cafe'),
]

const BY_ID = new Map(CATALOGUE.map((item) => [item.id, item]))
export const isProduct = (id) => BY_ID.has(id)

/** Products offered to the stylist for a visitor's chosen clothing range. */
export function catalogueFor(range) {
  if (range !== 'Womenswear' && range !== 'Menswear') return CATALOGUE
  return CATALOGUE.filter((item) => item.range === range || item.range === 'Unisex')
}
