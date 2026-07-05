import { motion } from 'framer-motion'
import { AlertTriangle, Phone } from 'lucide-react'

export function DisclaimerBanner({ text }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-amber-300 bg-amber-50 p-4"
      role="alert"
    >
      <div className="flex gap-3">
        <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-sm font-semibold text-amber-800">AI-generated — not a certified translation</p>
          <p className="text-sm text-amber-700 leading-relaxed">{text}</p>
          <div className="flex items-center gap-1.5 pt-1">
            <Phone size={13} className="text-amber-600" />
            <a
              href="tel:0800331551"
              className="text-sm font-medium text-amber-800 underline underline-offset-2
                         hover:text-amber-900 focus:outline-none focus-visible:ring-2
                         focus-visible:ring-amber-600 rounded"
            >
              Language Line: 0800 331 551
            </a>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
