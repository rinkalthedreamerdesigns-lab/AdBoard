import { catalogueFor } from '../catalogue.js'
import { CATEGORIES, OCCASIONS } from './schemas.js'

// Fixed sample data for TEST_MODE. It is the same for every photo and is
// labelled as test data everywhere it appears in the Studio.

const NOTE = 'Test data. Not based on your photo.'

export const testAnalysis = () => ({
  suitable: true,
  unsuitable_reason: '',
  photo_type: 'unclear',
  image_notes: 'Test mode is on, so your photo was not analysed. These values are fixed samples.',
  skin_depth: { value: 'medium', confidence: 'low', note: NOTE },
  undertone: { value: 'warm', confidence: 'low', note: NOTE },
  face_shape: { value: 'oval', confidence: 'low', note: NOTE },
  proportions: { value: 'balanced', confidence: 'low', note: NOTE },
})

const CATEGORY_TYPES = [['top'], ['bottom'], ['layer'], ['dress', 'ethnic'], ['top', 'bottom'], ['layer', 'shoes'], ['dress', 'ethnic', 'accessory'], ['layer', 'top']]
const sw = (name, hex) => ({ name, hex })

export function testRecommendations(preferences) {
  const products = catalogueFor(preferences?.range)
  const used = new Set()
  const take = (types, n) => {
    const fresh = products.filter((p) => types.includes(p.type) && !used.has(p.id)).slice(0, n)
    const picked = fresh.length ? fresh : products.filter((p) => types.includes(p.type)).slice(0, n)
    picked.forEach((p) => used.add(p.id))
    return picked
  }
  const byType = (type, i) => {
    const list = products.filter((p) => p.type === type)
    return list.length ? list[i % list.length].id : null
  }

  return {
    summary: 'Test mode: this is fixed sample output so you can try every screen. Connect an AI key to get recommendations written for you.',
    palette: {
      best: [sw('Marigold', '#F2A900'), sw('Deep teal', '#0F6B6B'), sw('Terracotta', '#C4552D'), sw('Olive', '#6B7A3A')],
      neutrals: [sw('Ivory', '#F4EDE0'), sw('Camel', '#C19A6B'), sw('Chocolate', '#4B3222')],
      complementary: [sw('Indigo', '#27348B'), sw('Rust', '#A6452B'), sw('Sage', '#9DB8A0')],
      experiment: [sw('Fuchsia', '#C2185B'), sw('Emerald', '#0F7B5F'), sw('Coral', '#FF6F59')],
    },
    fits: [
      { title: 'Sample fit one', why: NOTE },
      { title: 'Sample fit two', why: NOTE },
      { title: 'Sample fit three', why: NOTE },
    ],
    styles: [
      { name: 'Sample style one', why: NOTE },
      { name: 'Sample style two', why: NOTE },
    ],
    categories: CATEGORIES.map((category, i) => ({
      category,
      items: take(CATEGORY_TYPES[i], 2).map((p) => ({ product_id: p.id, why: NOTE })),
    })),
    outfits: OCCASIONS.map((occasion, i) => {
      const onePiece = i % 3 === 2 ? byType('ethnic', i) || byType('dress', i) : null
      const pieces = onePiece
        ? [onePiece, byType('shoes', i), byType('accessory', i)]
        : [byType('top', i), byType('bottom', i), byType('shoes', i), byType(i % 2 ? 'layer' : 'accessory', i)]
      return { occasion, name: `Sample ${occasion.toLowerCase()} outfit`, piece_ids: [...new Set(pieces.filter(Boolean))], why: NOTE }
    }),
  }
}
