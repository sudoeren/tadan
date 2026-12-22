"use client"

import { useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const ITEMS = [
  {
    q: "Is tadan still active?",
    a: "No. The project is archived, the hosted version is offline, and there will be no further updates. The code stays public, so you can still self-host it. The bundled ad policies are snapshots and may be out of date.",
  },
  {
    q: "Is tadan open source?",
    a: "Yes. tadan is open source under the GNU AGPL-3.0 license. The repository is archived, but you can browse and fork the code at github.com/sudoeren/tadan. Self-hosting is straightforward — the README covers the full setup.",
  },
  {
    q: "Which platforms do you support?",
    a: "Meta Ads (Facebook + Instagram), Google Ads, TikTok, and Taboola. The policy database is modular, so adding a new network is a single new file plus a one-line addition to the policy map.",
  },
  {
    q: "What does the risk score mean?",
    a: "A 0–100 score where 0–25 is clean, 26–60 needs review, 61–85 is risky, and 86+ is bannable. The score is the maximum across all selected platforms.",
  },
  {
    q: "How fast is a scan?",
    a: "Most scans finish in 10-30 seconds end-to-end. The critic agent runs first to find violations, then the optimizer agent rewrites them in parallel with the database save. You'll see four live stages: loading policies, reading content, analyzing, and rewriting.",
  },
  {
    q: "How are safe variants generated?",
    a: "Our optimizer agent uses 8 distinct copywriting techniques — empowerment framing, curiosity hooks, social proof, specificity, and more. Each variant is split into headline, body, and CTA so you can drop them straight into your ad platform.",
  },
  {
    q: "Does it work on landing pages?",
    a: "Yes. Drop a URL, we scrape with Cheerio, format the content, and run the same pipeline. We also flag metadata issues like missing privacy policies and bait-and-switch headlines.",
  },
  {
    q: "What does the 'Why this passed' section mean?",
    a: "When your ad is clean, the critic agent lists the specific things it did well — quoting the actual headline, CTA, or claim. It's not a generic checklist. If nothing specific comes back, the section stays hidden.",
  },
  {
    q: "Can I delete my scan history?",
    a: "Yes. Open any scan from history to view it, or use the Select button to pick one or many scans and delete them in bulk. Deletion is permanent and also wipes the linked violations and rewrites.",
  },
  {
    q: "How does the RAG matching work?",
    a: "Your ad is embedded with OpenAI's text-embedding-3-small and matched against policy rules stored as pgvector embeddings. Only the most relevant rules are passed to the critic LLM, so the model focuses on what actually matters for your copy.",
  },
  {
    q: "Is my data used to train models?",
    a: "No. Your ad copy, landing pages, and scan history are never used for training. Embeddings live in your own database. Since tadan is open source, you can verify this yourself — or self-host and keep everything entirely on your own infrastructure.",
  },
  {
    q: "Can I self-host tadan?",
    a: "Yes. The repo includes a Docker Compose setup for PostgreSQL + pgvector, a predev script that auto-initializes the database, and a standalone Dockerfile for production. All you need is an OpenRouter API key. See the README for the full guide.",
  },
  {
    q: "Do you have a mobile app?",
    a: "Yes. You can scan ad copy and landing pages, review results, and access your scan history on your phone, tablet, or desktop.",
  },
]

export function Faq() {
  const [open, setOpen] = useState(0)
  const questionRefs = useRef<(HTMLButtonElement | null)[]>([])

  function prev() {
    setOpen((o) => Math.max(0, o - 1))
  }

  function next() {
    setOpen((o) => Math.min(ITEMS.length - 1, o + 1))
  }

  return (
    <>
      {/* Mobile: inline accordion so the answer sits with its question. */}
      <div className="flex flex-col md:hidden">
        {ITEMS.map((item, i) => {
          const isOpen = open === i
          return (
            <div
              key={item.q}
              className="border-t border-gray-200 last:border-b"
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 py-4 text-left"
              >
                <span
                  className={cn(
                    "font-mono text-[11px] tracking-tight transition-colors",
                    isOpen ? "text-orange-500" : "text-gray-400"
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "flex-1 text-[15px] font-medium leading-snug transition-colors",
                    isOpen ? "text-gray-900" : "text-gray-600"
                  )}
                >
                  {item.q}
                </span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-300",
                    isOpen ? "rotate-180 text-orange-500" : "text-gray-400"
                  )}
                />
              </button>
              <div
                className={cn(
                  "grid transition-[grid-template-rows] duration-300 ease-out",
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                )}
              >
                <div className="overflow-hidden">
                  <p className="pb-4 pl-7 pr-2 text-[14px] leading-relaxed text-gray-600">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Desktop: question list with a sticky answer panel. */}
      <div className="hidden grid-cols-1 items-start gap-10 md:grid md:grid-cols-[1.1fr_1fr] md:gap-16">
        <div className="flex flex-col">
          {ITEMS.map((item, i) => {
            const isOpen = open === i
            return (
              <button
                key={item.q}
                ref={(el) => { questionRefs.current[i] = el }}
                onClick={() => setOpen(i)}
                className={cn(
                  "group flex items-start gap-4 sm:gap-5 text-left py-5 sm:py-6 border-t border-gray-200 transition-colors",
                  i === ITEMS.length - 1 && "border-b",
                  isOpen ? "text-gray-900" : "text-gray-500 hover:text-gray-900"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[12px] mt-1 tracking-tight transition-colors",
                    isOpen ? "text-orange-500" : "text-gray-500"
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "text-[15px] sm:text-[17px] leading-snug font-medium",
                    isOpen && "text-gray-900"
                  )}
                >
                  {item.q}
                </span>
              </button>
            )
          })}
        </div>

        <div className="md:sticky md:top-28">
          <div className="rounded-2xl bg-gray-50 p-6 sm:p-8 min-h-[180px] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[11px] tracking-wider text-orange-500 uppercase">
                {String(Math.max(open, 0) + 1).padStart(2, "0")} / {String(ITEMS.length).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prev}
                  disabled={open === 0}
                  aria-label="Previous question"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full text-gray-500 hover:text-gray-900 bg-white ring-1 ring-gray-200 hover:ring-gray-400 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:ring-gray-200 transition-all"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={next}
                  disabled={open === ITEMS.length - 1}
                  aria-label="Next question"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full text-gray-500 hover:text-gray-900 bg-white ring-1 ring-gray-200 hover:ring-gray-400 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:ring-gray-200 transition-all"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
            <h3 className="text-[20px] sm:text-[22px] font-medium text-gray-900 leading-snug">
              {ITEMS[Math.max(open, 0)].q}
            </h3>
            <p className="mt-4 text-[14px] sm:text-[15px] text-gray-600 leading-relaxed flex-1">
              {ITEMS[Math.max(open, 0)].a}
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
