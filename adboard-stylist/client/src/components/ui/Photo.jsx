import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import { unsplash } from '../../data/photos'

/**
 * Responsive photo from the Unsplash CDN, cropped to the requested ratio.
 * Fades in when loaded and shows a labelled tile if the image cannot load,
 * so a card is never left with a broken-image icon.
 */
export default function Photo({ id, alt, w = 480, h = 640, eager = false, className = '', imgClassName = '' }) {
  const [state, setState] = useState('loading')
  return (
    <div className={`relative overflow-hidden bg-[#E4E7EC] ${className}`}>
      {state === 'error' ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center text-xs font-semibold text-mute">
          <ImageOff aria-hidden="true" size={22} />
          {alt}
        </div>
      ) : (
        <img
          src={unsplash(id, w, h)}
          srcSet={`${unsplash(id, w, h)} 1x, ${unsplash(id, w * 2, h * 2)} 2x`}
          alt={alt}
          width={w}
          height={h}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          onLoad={() => setState('ready')}
          onError={() => setState('error')}
          className={`h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out ${state === 'ready' ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  )
}
