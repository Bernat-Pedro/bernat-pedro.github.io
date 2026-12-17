import { useRef, useState } from 'react'
import { ImagePlus, Loader2, RefreshCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { MAX_IMAGE_BYTES } from '@/lib/constants'
import { cn, errorMessage } from '@/lib/utils'
import { uploadImage, validateImage } from '@/services/storage'

/** Drag-and-drop cover photo uploader with preview. */
export function ImageUpload({ value, onChange }: { value: string | null; onChange: (url: string | null) => void }) {
  const { user } = useAuth()
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file || !user) return
    const problem = validateImage(file, MAX_IMAGE_BYTES)
    if (problem) {
      toast.error(problem)
      return
    }
    const local = URL.createObjectURL(file)
    setPreview(local)
    setUploading(true)
    try {
      const url = await uploadImage('recipe-images', user.id, file)
      onChange(url)
    } catch (e) {
      toast.error(errorMessage(e, "We couldn't upload that photo. Please try again."))
    } finally {
      setUploading(false)
      setPreview(null)
      URL.revokeObjectURL(local)
    }
  }

  const shown = preview ?? value

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
        aria-label="Upload a cover photo"
      />
      {shown ? (
        <div className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-cream-200">
          <img src={shown} alt="Recipe cover preview" className={cn('h-full w-full object-cover', uploading && 'opacity-60')} />
          {uploading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-card">
                <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
              </span>
            </div>
          ) : (
            <div className="absolute bottom-3 right-3 flex gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-sm font-semibold shadow-card hover:bg-white"
              >
                <RefreshCw className="h-4 w-4" /> Replace
              </button>
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-2 text-sm font-semibold text-terracotta-600 shadow-card hover:bg-white"
              >
                <Trash2 className="h-4 w-4" /> Remove
              </button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            handleFile(e.dataTransfer.files?.[0])
          }}
          className={cn(
            'flex aspect-[16/10] w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed text-center transition',
            dragging ? 'border-forest-500 bg-forest-50' : 'border-sage-300 bg-cream-50 hover:border-forest-400 hover:bg-white',
          )}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-sage-100 text-forest-700">
            <ImagePlus className="h-6 w-6" />
          </span>
          <span className="font-semibold text-charcoal">Add a mouth-watering photo</span>
          <span className="text-sm text-stone-warm">Drag it here or click to browse · JPG, PNG or WebP up to 5 MB</span>
        </button>
      )}
    </div>
  )
}
