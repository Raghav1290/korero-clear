import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, BookOpen } from 'lucide-react'

export function GlossaryItem({ term, englishExplanation, teReoExplanation }) {
  const [open, setOpen] = useState(false)

  return (
    <motion.div
      className="border border-teal-100 rounded-xl overflow-hidden bg-white/60"
      layout
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left
                   hover:bg-teal-50/60 transition-colors focus:outline-none
                   focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-inset"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <BookOpen size={15} className="text-teal-600 shrink-0" />
          <span className="font-medium text-slate-800 text-sm">{term}</span>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={16} className="text-teal-500" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            <div className="px-4 pb-4 pt-1 border-t border-teal-50 space-y-3">
              <div>
                <p className="text-xs font-semibold text-teal-700 uppercase tracking-wide mb-1">
                  English
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">{englishExplanation}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wide mb-1">
                  Te Reo Māori
                </p>
                <p className="text-sm text-slate-700 leading-relaxed italic">{teReoExplanation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
