import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HeroScene } from './components/HeroScene.jsx'
import { TranslateForm } from './components/TranslateForm.jsx'
import { ResultPanel } from './components/ResultPanel.jsx'
import { InterpreterInfo } from './components/InterpreterInfo.jsx'

function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleResult = (data) => {
    setResult(data)
    setTimeout(() => {
      document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
  }

  const handleReset = () => {
    setResult(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="hero-gradient relative overflow-hidden" style={{ minHeight: '60vh' }}>
        {/* 3D canvas — decorative background, aria-hidden */}
        <div
          className="absolute inset-0 opacity-70"
          aria-hidden="true"
        >
          <HeroScene />
        </div>

        {/* Hero content */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center
                        px-4 py-20 sm:py-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-teal-300 text-sm font-semibold tracking-widest
                             uppercase mb-4 px-3 py-1 rounded-full border border-teal-400/40
                             bg-teal-900/30">
              Health literacy · Aotearoa
            </span>
            <h1 className="text-4xl sm:text-6xl font-extrabold text-white leading-tight mb-4">
              Kōrero Clear
            </h1>
            <p className="text-lg sm:text-xl text-teal-100 max-w-xl mx-auto leading-relaxed">
              Medical documents, made clear.
              <br />
              <span className="text-teal-200 text-base">
                Plain English explanations and te reo Māori glossary — for every patient.
              </span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Main content ─────────────────────────────────────────── */}
      <main className="max-w-2xl mx-auto px-4 py-10 space-y-6">

        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              {/* Form card */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-1">
                  Translate your medical document
                </h2>
                <p className="text-sm text-slate-500 mb-5">
                  Paste text or upload a photo/PDF of a clinic letter, discharge summary, or pamphlet.
                </p>
                <TranslateForm onResult={handleResult} onLoading={setLoading} />
              </div>

              {/* Interpreter info — always visible */}
              <InterpreterInfo />
            </motion.div>
          ) : (
            <motion.div
              key="result"
              id="result-section"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ResultPanel result={result} onReset={handleReset} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading overlay pulse */}
        {loading && !result && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-slate-500"
          >
            Analysing with Gemini — this takes 5–15 seconds…
          </motion.p>
        )}
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="border-t border-slate-100 py-8 mt-10">
        <div className="max-w-2xl mx-auto px-4 text-center space-y-1">
          <p className="text-xs text-slate-400">
            Kōrero Clear — a health literacy portfolio project · 100% AI-generated, not a certified
            medical service
          </p>
          <p className="text-xs text-slate-400">
            For certified health interpreting:{' '}
            <a
              href="tel:0800331551"
              className="underline underline-offset-2 hover:text-teal-600"
            >
              Whakarongorau Aotearoa / Language Line 0800 331 551
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
