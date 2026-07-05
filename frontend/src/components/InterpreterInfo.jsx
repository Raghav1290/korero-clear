import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Info, ChevronDown } from 'lucide-react'

const CASES = [
  'Official medical appointments or referrals',
  'Consent forms before surgery or procedures',
  'Legal or ACC documents',
  'Prescriptions you are uncertain about',
  'Any situation where getting it wrong could harm you',
]

export function InterpreterInfo() {
  const [open, setOpen] = useState(false)

  return (
    <div className="rounded-xl border border-teal-200 bg-teal-50/60 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 text-left
                   hover:bg-teal-100/50 transition-colors focus:outline-none
                   focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-inset"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2">
          <Info size={16} className="text-teal-600 shrink-0" />
          <span className="text-sm font-semibold text-teal-800">
            When to use a certified interpreter instead
          </span>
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
            <div className="px-4 pb-4 pt-1 border-t border-teal-100">
              <p className="text-sm text-teal-900 mb-2 font-medium">
                Use a certified health interpreter (not this tool) for:
              </p>
              <ul className="space-y-1.5">
                {CASES.map((c) => (
                  <li key={c} className="flex items-start gap-2 text-sm text-teal-800">
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                    {c}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-teal-700">
                Free NZ health interpreting:{' '}
                <a
                  href="tel:0800331551"
                  className="font-semibold underline underline-offset-2 hover:text-teal-900"
                >
                  Whakarongorau Aotearoa / Language Line 0800 331 551
                </a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
