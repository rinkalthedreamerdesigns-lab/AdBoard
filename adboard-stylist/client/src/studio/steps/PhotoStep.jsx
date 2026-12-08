import { useEffect, useId, useState } from 'react'
import { ArrowRight, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react'
import { useStudio } from '../StudioContext'
import { ErrorNote, FileDrop, Spinner, StepHeader } from '../components/bits'

export default function PhotoStep({ goTo }) {
  const consentId = useId()
  const { photo, busy, errors, uploadPhoto, deletePhoto, ttlHours, services } = useStudio()
  const [draft, setDraft] = useState(null) // { file, url } chosen but not yet uploaded
  const [consent, setConsent] = useState(false)

  useEffect(() => () => draft && URL.revokeObjectURL(draft.url), [draft])

  const choose = (file) => setDraft({ file, url: URL.createObjectURL(file) })
  const confirm = async () => {
    const ok = await uploadPhoto(draft.file)
    if (ok) setDraft(null)
  }

  return (
    <div className="flex flex-col gap-8">
      <StepHeader eyebrow="Step 1 of 6" title="Upload" accent="your" after=" photo">
        A clear, well-lit photo of you alone. A full-length picture lets the stylist assess proportions and gives the
        best try-on; a portrait still works for colours.
      </StepHeader>

      <div className="flex flex-wrap items-start gap-8">
        <div className="min-w-0 flex-[1_1_340px]">
          {draft ? (
            <div className="panel flex flex-col items-center gap-5">
              <img src={draft.url} alt="Preview of the photo you chose" className="max-h-[420px] w-auto max-w-full rounded-[22px] object-contain" />
              <label htmlFor={consentId} className="flex cursor-pointer items-start gap-3 text-[15px] leading-normal">
                <input id={consentId} type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-cobalt" />
                <span>I am 18 or older, this is a photo of me, and I agree to it being processed to give me style recommendations.</span>
              </label>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className="btn-primary" disabled={!consent || busy.photo} onClick={confirm}>
                  {busy.photo ? <Spinner label="Uploading" /> : 'Use this photo'}
                </button>
                <button type="button" className="btn-ghost" disabled={busy.photo} onClick={() => setDraft(null)}>Choose another</button>
              </div>
            </div>
          ) : photo ? (
            <div className="panel flex flex-col items-center gap-5">
              <img src={photo.url} alt="Your uploaded photo" className="max-h-[420px] w-auto max-w-full rounded-[22px] object-contain" />
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className="btn-primary" onClick={() => goTo(1)}>Continue to analysis <ArrowRight aria-hidden="true" size={16} /></button>
                <button type="button" className="btn-danger" disabled={busy.photo} onClick={deletePhoto}><Trash2 aria-hidden="true" size={16} /> Delete photo</button>
              </div>
              <FileDrop onFile={choose} title="Change photo" hint="Drop a new picture or click to browse" className="w-full !p-5" />
            </div>
          ) : (
            <FileDrop onFile={choose} title="Upload your photo" hint="Drop a file here or click to browse. JPG, PNG or WebP, up to 10 MB" className="min-h-[340px]" />
          )}
          <div className="mt-4"><ErrorNote>{errors.photo}</ErrorNote></div>
        </div>

        <aside className="panel flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <h2 className="flex items-center gap-2 text-[17px] font-bold"><ShieldCheck aria-hidden="true" size={20} className="text-cobalt" /> What happens to your photo</h2>
          <ul className="flex list-disc flex-col gap-2.5 pl-5 text-[15px] leading-normal text-body">
            <li>It is stored privately on the AdBoard server and only this browser can open it.</li>
            <li>Location and camera details are removed when it is saved.</li>
            <li>It is sent to an AI service only when you press Analyse or Generate try-on, and each button says where it goes.</li>
            {services.analysisProvider === 'gemini' && <li><strong className="text-ink">Free-tier notice:</strong> analysis uses Google's Gemini API. On its free tier, Google may use submitted content to improve its products.</li>}
            <li>It is deleted automatically after {ttlHours} hours without a visit, or straight away when you press Delete.</li>
          </ul>
          <p className="flex items-center gap-2 text-sm text-mute"><RefreshCw aria-hidden="true" size={14} /> Changing the photo clears the previous analysis.</p>
        </aside>
      </div>
    </div>
  )
}
