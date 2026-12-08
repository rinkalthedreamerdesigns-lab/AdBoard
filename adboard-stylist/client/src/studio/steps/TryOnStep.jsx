import { useEffect, useState } from 'react'
import { Download, Shirt, Wand2 } from 'lucide-react'
import { useStudio } from '../StudioContext'
import { CompareSlider, ErrorNote, FileDrop, ScanOverlay, ServiceNotice, StepHeader } from '../components/bits'

const CATEGORIES = [['auto', 'Detect automatically'], ['tops', 'Top'], ['bottoms', 'Bottom'], ['one-pieces', 'Dress or one-piece']]

export default function TryOnStep({ goTo }) {
  const { services, photo, tryOn, busy, errors, startTryOn, recommendations: recs, product } = useStudio()
  const [garment, setGarment] = useState(null) // { file, url }
  const [category, setCategory] = useState('auto')
  useEffect(() => () => garment && URL.revokeObjectURL(garment.url), [garment])

  const working = busy.tryon || tryOn?.status === 'pending'
  const picks = (recs?.categories?.flatMap((c) => c.items) || []).map((it) => product(it.product_id)).filter((p) => p && ['top', 'bottom', 'layer', 'dress', 'ethnic'].includes(p.type)).slice(0, 4)

  return (
    <div className="flex flex-col gap-8">
      <StepHeader eyebrow="Step 6 of 6" title="Virtual" accent="try-on">
        Add a picture of a garment and the try-on service places it on your photo. The result is an AI-generated
        preview: it aims to keep your face, pose and background, but fit and fabric are approximate.
      </StepHeader>

      {!services.tryon && (
        <ServiceNotice title="Virtual try-on is not connected" envNames={['FASHN_API_KEY']}>
          No try-on image can be generated until a try-on key is set.
        </ServiceNotice>
      )}

      {!photo ? (
        <div className="panel flex flex-col items-start gap-4 text-[15px] text-body">
          Try-on needs your photo.
          <button type="button" className="btn-primary" onClick={() => goTo(0)}>Upload a photo</button>
        </div>
      ) : (
        <div className="flex flex-wrap items-start gap-8">
          <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
            <h2 className="flex items-center gap-2 text-[17px] font-bold"><Shirt aria-hidden="true" size={19} className="text-cobalt" /> 1. Choose a garment picture</h2>
            {garment ? (
              <div className="panel flex flex-col items-center gap-4">
                <img src={garment.url} alt="Garment you chose" className="max-h-[260px] w-auto max-w-full rounded-2xl object-contain" />
                <button type="button" className="btn-ghost" disabled={working} onClick={() => setGarment(null)}>Choose another</button>
              </div>
            ) : (
              <FileDrop onFile={(file) => setGarment({ file, url: URL.createObjectURL(file) })} title="Add a garment photo" hint="A product photo on a plain background works best" />
            )}
            {picks.length > 0 && (
              <p className="text-sm leading-normal text-mute">Ideas from your recommendations: {picks.map((p) => p.name).join(', ')}. Find a product photo of one and add it here.</p>
            )}
            <label className="flex flex-col gap-2"><span className="label">2. Garment type</span>
              <select className="field" value={category} disabled={working} onChange={(e) => setCategory(e.target.value)}>{CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            </label>
            <button type="button" className="btn-primary" disabled={!services.tryon || !garment || working} onClick={() => startTryOn(garment.file, category)}>
              <Wand2 aria-hidden="true" size={18} /> Generate try-on
            </button>
            <p className="text-sm leading-normal text-mute">
              {services.testMode ? 'Test mode: nothing is sent. After a few seconds you get your own photo back, unchanged, so you can try the comparison slider.' : 'Pressing this sends your photo and the garment picture to the FASHN try-on API. A result usually takes under a minute.'}
            </p>
            <ErrorNote>{errors.tryon}</ErrorNote>
            {tryOn?.status === 'failed' && <ErrorNote>{tryOn.error}</ErrorNote>}
          </div>

          <div className="min-w-0 flex-[1_1_380px]">
            {tryOn?.status === 'done' ? (
              <div className="flex flex-col gap-4">
                <CompareSlider before={photo.url} after={tryOn.url} />
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a href={tryOn.url} target="_blank" rel="noreferrer" className="btn-ghost"><Download aria-hidden="true" size={16} /> Open full image</a>
                  {tryOn.test ? <span className="rounded-full bg-[#FDECEA] px-3 py-1.5 text-sm font-bold text-[#8C1D18]">Test mode: this is your original photo, not a try-on</span> : <span className="text-sm text-mute">AI-generated preview</span>}
                </div>
              </div>
            ) : (
              <div className="relative mx-auto aspect-[3/4] w-full max-w-[460px] overflow-hidden rounded-[28px] bg-white">
                <img src={photo.url} alt="Your uploaded photo" className="h-full w-full object-contain" />
                {working && <ScanOverlay label="Generating your try-on" />}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
