// Shared vocabularies. The client offers the same options when a visitor
// corrects an AI assessment.

export const OPTIONS = {
  skin_depth: ['fair', 'light', 'medium', 'tan', 'deep', 'not_assessable'],
  undertone: ['warm', 'cool', 'neutral', 'olive', 'uncertain'],
  face_shape: ['oval', 'round', 'square', 'heart', 'oblong', 'diamond', 'not_assessable'],
  proportions: ['balanced', 'broader_shoulders', 'broader_hips', 'straight', 'not_assessable'],
}

export const CATEGORIES = [
  'Shirts and T-shirts',
  'Trousers and jeans',
  'Jackets and blazers',
  'Dresses and ethnic wear',
  'Casual outfits',
  'Formal outfits',
  'Party wear',
  'Seasonal fashion',
]

export const OCCASIONS = ['Daily wear', 'Office wear', 'Party wear', 'Wedding wear', 'Streetwear', 'Smart casual']

const attribute = (values, description) => ({
  type: 'object',
  description,
  properties: {
    value: { type: 'string', enum: values },
    confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
    note: { type: 'string', description: 'One short sentence on what in the photo supports or limits this.' },
  },
  required: ['value', 'confidence', 'note'],
})

export const analysisTool = {
  name: 'record_style_profile',
  description: 'Record the styling-relevant visual assessment of the uploaded photo.',
  input_schema: {
    type: 'object',
    properties: {
      suitable: { type: 'boolean', description: 'False if the photo cannot be used (see system rules).' },
      unsuitable_reason: { type: 'string', description: 'Plain-language reason and what photo to upload instead. Empty when suitable.' },
      photo_type: { type: 'string', enum: ['face_only', 'upper_body', 'full_body', 'unclear'] },
      image_notes: { type: 'string', description: 'Lighting, filters or cropping that limit accuracy. One or two sentences.' },
      skin_depth: attribute(OPTIONS.skin_depth, 'Apparent skin depth as it shows in this photo.'),
      undertone: attribute(OPTIONS.undertone, 'Estimated undertone. Use "uncertain" when lighting or filters make it unreliable.'),
      face_shape: attribute(OPTIONS.face_shape, 'Use not_assessable unless the face is clear, front-facing and unobstructed.'),
      proportions: attribute(OPTIONS.proportions, 'Shoulder-to-hip balance. Use not_assessable unless the photo is full body.'),
    },
    required: ['suitable', 'unsuitable_reason', 'photo_type', 'image_notes', 'skin_depth', 'undertone', 'face_shape', 'proportions'],
  },
}

const swatch = {
  type: 'object',
  properties: { name: { type: 'string' }, hex: { type: 'string', pattern: '^#[0-9A-Fa-f]{6}$' } },
  required: ['name', 'hex'],
}
const swatches = (description) => ({ type: 'array', description, minItems: 3, maxItems: 5, items: swatch })
/** Built per request so the stylist can only choose products that exist. */
export function recommendationTool(productIds) {
  const product = { type: 'string', enum: productIds }
  return {
    name: 'record_recommendations',
    description: 'Record the personalised palette, fits, product picks and complete outfits.',
    input_schema: {
      type: 'object',
      properties: {
        summary: { type: 'string', description: 'Two sentences describing the overall direction, addressed to the user as "you".' },
        palette: {
          type: 'object',
          properties: {
            best: swatches('Colours that flatter most.'),
            neutrals: swatches('Wardrobe neutrals.'),
            complementary: swatches('Accent colours that pair with the best colours.'),
            experiment: swatches('Bolder colours worth trying.'),
          },
          required: ['best', 'neutrals', 'complementary', 'experiment'],
        },
        fits: {
          type: 'array', minItems: 3, maxItems: 4,
          items: { type: 'object', properties: { title: { type: 'string' }, why: { type: 'string' } }, required: ['title', 'why'] },
        },
        styles: {
          type: 'array', minItems: 2, maxItems: 3,
          items: { type: 'object', properties: { name: { type: 'string' }, why: { type: 'string' } }, required: ['name', 'why'] },
        },
        categories: {
          type: 'array',
          description: `Exactly one entry for each of: ${CATEGORIES.join('; ')}.`,
          items: {
            type: 'object',
            properties: {
              category: { type: 'string', enum: CATEGORIES },
              items: {
                type: 'array', minItems: 1, maxItems: 2,
                items: {
                  type: 'object',
                  properties: {
                    product_id: product,
                    why: { type: 'string', description: 'One sentence tying this product to the profile or stated preferences.' },
                  },
                  required: ['product_id', 'why'],
                },
              },
            },
            required: ['category', 'items'],
          },
        },
        outfits: {
          type: 'array',
          description: `Exactly one complete outfit for each of: ${OCCASIONS.join('; ')}.`,
          items: {
            type: 'object',
            properties: {
              occasion: { type: 'string', enum: OCCASIONS },
              name: { type: 'string' },
              piece_ids: {
                type: 'array', minItems: 3, maxItems: 5, items: product,
                description: 'A top and bottom (or one dress or ethnic piece), shoes, and one or two of layer or accessory.',
              },
              why: { type: 'string' },
            },
            required: ['occasion', 'name', 'piece_ids', 'why'],
          },
        },
      },
      required: ['summary', 'palette', 'fits', 'styles', 'categories', 'outfits'],
    },
  }
}
