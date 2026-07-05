import { motion } from 'framer-motion'
import { ShieldAlert, BookOpen, FileCheck, RotateCcw } from 'lucide-react'
import { DisclaimerBanner } from './DisclaimerBanner.jsx'
import { GlossaryItem } from './GlossaryItem.jsx'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
}

const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

export function ResultPanel({ result, onReset }) {
  const { plain_english_summary, glossary, flagged_high_stakes_items, disclaimer_text } = result

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="space-y-5"
    >
      {/* Disclaimer — always first, always prominent */}
      <DisclaimerBanner text={disclaimer_text} />

      {/* High-stakes flags */}
      {flagged_high_stakes_items.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-orange-300 bg-orange-50 p-4 space-y-2"
          aria-label="High-stakes items requiring professional review"
        >
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert size={18} className="text-orange-600 shrink-0" />
            <h3 className="font-semibold text-orange-800 text-sm">
              Review these with a health professional
            </h3>
          </div>
          {flagged_high_stakes_items.map((flag, i) => (
            <p key={i} className="text-sm text-orange-700 leading-relaxed pl-6">
              {flag}
            </p>
          ))}
        </motion.section>
      )}

      {/* Plain English summary */}
      <section
        className="glass-card rounded-2xl p-5 space-y-2"
        aria-label="Plain English summary"
      >
        <div className="flex items-center gap-2 mb-2">
          <FileCheck size={18} className="text-teal-600 shrink-0" />
          <h3 className="font-semibold text-slate-800">Plain English summary</h3>
        </div>
        <p className="text-slate-700 leading-relaxed text-sm whitespace-pre-line">
          {plain_english_summary}
        </p>
      </section>

      {/* Glossary */}
      {glossary.length > 0 && (
        <section aria-label="Medical terms glossary">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen size={18} className="text-teal-600 shrink-0" />
            <h3 className="font-semibold text-slate-800">
              Medical terms — English & te reo Māori
            </h3>
          </div>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-2"
          >
            {glossary.map((entry, i) => (
              <motion.div key={i} variants={item}>
                <GlossaryItem
                  term={entry.term}
                  englishExplanation={entry.english_explanation}
                  teReoExplanation={entry.te_reo_explanation}
                />
              </motion.div>
            ))}
          </motion.div>
        </section>
      )}

      {/* Reset */}
      <motion.button
        onClick={onReset}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full flex items-center justify-center gap-2 rounded-xl border
                   border-slate-200 bg-white hover:bg-slate-50 text-slate-600
                   font-medium py-3 px-6 transition-colors text-sm
                   focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
      >
        <RotateCcw size={16} />
        Translate another document
      </motion.button>
    </motion.div>
  )
}
