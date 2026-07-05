import { useState, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, X, Loader2, ArrowRight } from 'lucide-react'
import { translate } from '../api.js'

const MAX_FILE_MB = 10
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
const ALLOWED_EXT = '.jpg, .jpeg, .png, .webp, .gif, .pdf'

export function TranslateForm({ onResult, onLoading }) {
  const [mode, setMode] = useState('text')
  const [text, setText] = useState('')
  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [loading, setLoading] = useState(false)
  const fileInputRef = useRef(null)

  const validateFile = useCallback((f) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      setFileError(`Unsupported file type. Please upload: ${ALLOWED_EXT}`)
      return false
    }
    if (f.size > MAX_FILE_MB * 1024 * 1024) {
      setFileError(`File too large. Maximum size is ${MAX_FILE_MB} MB.`)
      return false
    }
    setFileError('')
    return true
  }, [])

  const handleFileSelect = useCallback(
    (f) => {
      if (f && validateFile(f)) setFile(f)
    },
    [validateFile],
  )

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setIsDragging(false)
      const f = e.dataTransfer.files[0]
      if (f) handleFileSelect(f)
    },
    [handleFileSelect],
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    if (mode === 'text' && !text.trim()) return
    if (mode === 'file' && !file) return

    setLoading(true)
    onLoading(true)

    try {
      const result = await translate(mode === 'file' ? { file } : { text })
      onResult(result)
    } catch (err) {
      setSubmitError(
        err.status === 429
          ? 'Rate limit reached — please wait a moment and try again.'
          : err.status === 503
            ? 'The AI service is temporarily unavailable. Please try again shortly.'
            : err.message || 'Something went wrong. Please try again.',
      )
    } finally {
      setLoading(false)
      onLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Mode tabs */}
      <div className="flex rounded-lg bg-slate-100 p-1 gap-1">
        {[
          { id: 'text', label: 'Paste text', icon: FileText },
          { id: 'file', label: 'Upload file', icon: Upload },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => { setMode(id); setSubmitError(''); setFileError('') }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md
                        text-sm font-medium transition-all focus:outline-none
                        focus-visible:ring-2 focus-visible:ring-teal-500
                        ${mode === id
                          ? 'bg-white text-teal-700 shadow-sm'
                          : 'text-slate-500 hover:text-slate-700'
                        }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Text input */}
      {mode === 'text' && (
        <div>
          <label htmlFor="medical-text" className="sr-only">
            Medical text to translate
          </label>
          <textarea
            id="medical-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your medical text here — a discharge summary, GP letter, medication instructions, lab result…"
            rows={7}
            className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3
                       text-sm text-slate-800 placeholder-slate-400 resize-none
                       focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
                       leading-relaxed"
          />
          <p className="text-xs text-slate-400 mt-1 text-right">
            {text.length.toLocaleString()} / 50,000 characters
          </p>
        </div>
      )}

      {/* File upload */}
      {mode === 'file' && (
        <div>
          {!file ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
              aria-label="Upload medical document"
              className={`relative border-2 border-dashed rounded-xl p-10 text-center cursor-pointer
                          transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500
                          ${isDragging
                            ? 'border-teal-400 bg-teal-50'
                            : 'border-slate-300 hover:border-teal-400 hover:bg-teal-50/40'
                          }`}
            >
              <Upload
                size={32}
                className={`mx-auto mb-3 ${isDragging ? 'text-teal-500' : 'text-slate-400'}`}
              />
              <p className="text-sm font-medium text-slate-700">
                Click to upload or drag & drop
              </p>
              <p className="text-xs text-slate-400 mt-1">{ALLOWED_EXT} · max {MAX_FILE_MB} MB</p>
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_TYPES.join(',')}
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files[0])}
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3">
              <FileText size={20} className="text-teal-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setFile(null); setFileError('') }}
                className="p-1 rounded-full hover:bg-teal-100 text-slate-400 hover:text-slate-600
                           focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                aria-label="Remove file"
              >
                <X size={16} />
              </button>
            </div>
          )}
          {fileError && (
            <p className="text-xs text-red-600 mt-1.5" role="alert">{fileError}</p>
          )}
        </div>
      )}

      {submitError && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
          role="alert"
        >
          {submitError}
        </motion.p>
      )}

      <motion.button
        type="submit"
        disabled={loading || (mode === 'text' && !text.trim()) || (mode === 'file' && (!file || !!fileError))}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full flex items-center justify-center gap-2 rounded-xl
                   bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300
                   text-white font-semibold py-3 px-6 transition-colors
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500
                   focus-visible:ring-offset-2 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Translating…
          </>
        ) : (
          <>
            Make it clear
            <ArrowRight size={18} />
          </>
        )}
      </motion.button>
    </form>
  )
}
