import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Cpu,
  Download,
  FileVideo,
  HelpCircle,
  MousePointerClick,
  Play,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react'
import Logo from '../components/Logo.jsx'
import { cn } from '../lib/utils.js'

gsap.registerPlugin(ScrollTrigger)

const steps = [
  {
    num: '01',
    icon: Upload,
    title: 'Upload Video',
    desc: 'Upload your video file.',
  },
  {
    num: '02',
    icon: MousePointerClick,
    title: 'Select Watermark',
    desc: 'Select the watermark area.',
  },
  {
    num: '03',
    icon: Cpu,
    title: 'Remove Watermark',
    desc: 'Clean the selected area seamlessly.',
  },
  {
    num: '04',
    icon: Download,
    title: 'Download Video',
    desc: 'Preview and download the cleaned video.',
  },
]

const formats = [
  { ext: 'MP4', note: 'H.264 / H.265' },
  { ext: 'MOV', note: 'QuickTime' },
  { ext: 'M4V', note: 'Apple Video' },
  { ext: 'WEBM', note: 'VP8 / VP9' },
  { ext: 'MKV', note: 'Matroska' },
  { ext: 'AVI', note: 'Audio Video' },
]

const faqs = [
  {
    q: 'How does removal work?',
    a: 'Smart Fill reconstructs the selected area from surrounding pixels, or Blur softens it—while automatically stripping AI provenance metadata.',
  },
  {
    q: 'Are videos uploaded to the cloud?',
    a: 'No. Your videos are processed locally on your machine and never sent to third-party servers.',
  },
  {
    q: 'Can I select multiple watermarks?',
    a: 'Yes, up to 8 regions in a single pass.',
  },
]

const highlights = ['Private local processing', 'Up to 8 regions', 'Original audio kept']

export default function Home() {
  const rootRef = useRef(null)
  const [split, setSplit] = useState(52)
  const [openFaq, setOpenFaq] = useState(0)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })

      gsap.fromTo(
        '.hero-mockup',
        {
          x: 260,
          z: -360,
          scale: 0.62,
          rotateY: -22,
          opacity: 0,
          transformPerspective: 1000,
        },
        {
          x: 0,
          z: 0,
          scale: 1,
          rotateY: 0,
          opacity: 1,
          duration: 1.25,
          delay: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
      )

      gsap.to('.wm-pulse', {
        scale: 1.04,
        duration: 1.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })

      gsap.from('.step-card', {
        scrollTrigger: {
          trigger: '#how-it-works',
          start: 'top 82%',
          once: true,
        },
        y: 24,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      })

      gsap.from('.format-chip', {
        scrollTrigger: {
          trigger: '#formats',
          start: 'top 85%',
          once: true,
        },
        scale: 0.92,
        y: 16,
        opacity: 0,
        duration: 0.45,
        stagger: 0.06,
        ease: 'back.out(1.4)',
        clearProps: 'transform,opacity',
      })
    }, rootRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={rootRef} className="relative overflow-x-clip">
      {/* Hero Section */}
      <section className="relative pb-8 pt-4 sm:pb-14 sm:pt-6 lg:pb-24 lg:pt-8">
        <div className="grid-bg pointer-events-none absolute inset-0" />

        {/* Compact Top Brand Strip */}
        <div className="container-x relative mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-10 lg:mb-14">
          <Logo />
          <span className="hidden items-center gap-1.5 rounded-full border border-black/15 bg-white/85 px-3 py-1 text-[11px] font-semibold text-black backdrop-blur-xs sm:inline-flex sm:text-xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#EB3E1B]" />
            100% Local Processing
          </span>
        </div>

        <div className="container-x relative grid items-center gap-8 sm:gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
          {/* Left column */}
          <div className="text-center lg:text-left">
            <span className="hero-stagger hidden items-center gap-2 rounded-full border border-black/15 bg-white px-3.5 py-1 text-xs font-semibold text-black shadow-xs sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5 text-[#EB3E1B]" />
              Video Watermark Remover
            </span>

            <h1 className="hero-stagger text-3xl font-extrabold tracking-tight text-black sm:mt-5 sm:text-4xl md:text-5xl lg:leading-[1.08]">
              Remove Video Watermarks{' '}
              <span className="text-[#EB3E1B]">in Seconds</span>
            </h1>

            <p className="hero-stagger mx-auto mt-3.5 max-w-lg text-sm leading-relaxed text-black/80 sm:mt-4 sm:text-base lg:mx-0">
              Select any logo, badge, or text overlay directly on your video. Clean pixels in one
              click while preserving crisp video and audio quality.
            </p>

            <div className="hero-stagger mt-6 flex items-center justify-center sm:mt-8 lg:justify-start">
              <Link
                to="/studio"
                className="btn-primary rounded-xl px-5 py-2.5 text-sm font-bold shadow-lg shadow-[#EB3E1B]/30 transition-transform hover:-translate-y-0.5 sm:rounded-2xl sm:px-9 sm:py-4 sm:text-base"
              >
                <Upload className="h-4 w-4 sm:h-5 sm:w-5" />
                Upload Video
                <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
            </div>

            <div className="hero-stagger mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-black/75 lg:justify-start">
              {highlights.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#EB3E1B]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Right column: Realistic Video Editing Workspace Mockup */}
          <div className="hero-mockup mx-auto w-full max-w-2xl">
            <div className="overflow-hidden rounded-2xl border border-black/15 bg-white shadow-2xl shadow-black/12">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-white px-3 py-2 sm:px-4 sm:py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EB3E1B]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FAEBAA] ring-1 ring-black/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-black/25" />
                  <span className="ml-1 font-mono text-[11px] font-semibold text-black sm:ml-2">
                    studio-clip.mp4
                  </span>
                </div>
                <span className="rounded-md bg-[#EB3E1B] px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                  1920×1080 · Smart Fill
                </span>
              </div>

              <div className="relative aspect-video w-full overflow-hidden bg-white">
                <img
                  src="/images/hero-frame.jpg"
                  alt="VMarks video editing workspace preview"
                  className="h-full w-full object-cover"
                />

                <div className="wm-pulse absolute bottom-3 right-3 rounded-lg border-2 border-[#EB3E1B] bg-[#EB3E1B]/20 px-2.5 py-1.5 shadow-lg backdrop-blur-[2px] sm:bottom-5 sm:right-5 sm:px-3.5 sm:py-2">
                  <span className="pointer-events-none absolute -top-5 left-0 whitespace-nowrap rounded bg-[#EB3E1B] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white sm:-top-6 sm:text-[10px]">
                    #1 · 240×64
                  </span>
                  <span className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 rounded-xs border border-black bg-white" />
                  <span className="absolute -right-1.5 -top-1.5 h-2.5 w-2.5 rounded-xs border border-black bg-white" />
                  <span className="absolute -bottom-1.5 -left-1.5 h-2.5 w-2.5 rounded-xs border border-black bg-white" />
                  <span className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 rounded-xs border border-black bg-white" />
                  <span className="font-mono text-[10px] font-bold tracking-widest text-white select-none sm:text-xs">
                    SAMPLE·WM
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-black/10 bg-white px-4 py-2.5 text-xs text-black/75">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#FAEBAA]/75 text-black">
                    <Play className="h-3.5 w-3.5 fill-current" />
                  </span>
                  <span className="font-mono text-[11px]">0:04 / 0:12</span>
                </div>
                <div className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 sm:block">
                  <div className="h-full w-1/3 rounded-full bg-[#EB3E1B]" />
                </div>
                <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#EB3E1B]" /> Ready to clean
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="container-x py-7 sm:py-12 lg:py-16">
        <div className="text-center" data-aos="fade-up">
          <span className="label text-[#EB3E1B]">Workflow</span>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-black sm:mt-2 sm:text-3xl">
            How It Works
          </h2>
          <p className="mx-auto mt-1.5 max-w-lg text-xs text-black/70 sm:mt-2 sm:text-sm">
            Four focused steps from raw footage to a clean MP4.
          </p>
        </div>

        <div className="relative mt-6 sm:mt-10">
          <div className="pointer-events-none absolute left-[12%] right-[12%] top-7 hidden h-px bg-black/12 lg:block" />

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {steps.map((s) => (
              <div
                key={s.num}
                className="step-card card relative flex flex-col items-center p-4 text-center transition duration-300 hover:-translate-y-1 hover:border-[#EB3E1B]/40 hover:shadow-lg sm:p-6"
              >
                <div className="relative z-10 grid h-10 w-10 place-items-center rounded-xl bg-[#EB3E1B] text-white shadow-xs sm:h-12 sm:w-12">
                  <s.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <span className="mt-2.5 font-mono text-[10px] font-bold text-[#EB3E1B] sm:mt-3 sm:text-[11px]">
                  STEP {s.num}
                </span>
                <h3 className="mt-1 text-sm font-semibold text-black sm:text-base">{s.title}</h3>
                <p className="mt-1 text-[11px] leading-relaxed text-black/70 sm:text-xs">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before and After Section */}
      <section id="before-after" className="container-x py-7 sm:py-12 lg:py-16" data-aos="fade-up">
        <div className="card overflow-hidden p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="label text-[#EB3E1B]">Comparison Preview</span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                Before &amp; After
              </h2>
              <p className="mt-1 text-sm text-black/70">
                Drag the slider to compare a watermarked frame with a cleaned frame.
              </p>
            </div>
            <Link to="/studio" className="btn-primary px-5 py-2.5 text-xs">
              Try in Studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            className="relative mt-6 aspect-video w-full overflow-hidden rounded-xl border border-black/15 bg-white"
            data-aos="zoom-in"
            data-aos-delay="100"
          >
            <img
              src="/images/compare-frame.jpg"
              alt="Cleaned video frame preview"
              className="h-full w-full object-cover select-none"
            />

            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            >
              <img
                src="/images/compare-frame.jpg"
                alt="Original video frame with watermark"
                className="h-full w-full object-cover select-none"
              />
              <div className="absolute bottom-3 right-3 rounded-lg border border-dashed border-black/40 bg-white/85 px-2.5 py-1 backdrop-blur-xs sm:bottom-6 sm:right-6 sm:px-4 sm:py-2">
                <span className="font-mono text-[11px] font-bold tracking-widest text-black sm:text-sm">
                  WATERMARK · DEMO
                </span>
              </div>
            </div>

            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-lg border border-black/15 bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-black backdrop-blur-xs sm:left-4 sm:top-4 sm:px-3 sm:text-xs">
              Before
            </span>
            <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-lg bg-[#EB3E1B] px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs sm:right-4 sm:top-4 sm:px-3 sm:text-xs">
              After
            </span>

            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-md"
              style={{ left: `${split}%` }}
            >
              <div className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-black/20 bg-white text-black shadow-lg">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
            </div>

            <input
              type="range"
              min={5}
              max={95}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              aria-label="Before and after comparison slider"
              className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
            />
          </div>

          <p className="mt-3 text-xs text-black/65">
            Interactive UI preview illustrating region removal. Upload your video in{' '}
            <Link to="/studio" className="font-semibold text-[#EB3E1B] hover:underline">
              Studio
            </Link>{' '}
            to process your own footage.
          </p>
        </div>
      </section>

      {/* Supported Formats Section */}
      <section id="formats" className="container-x py-6 sm:py-10" data-aos="fade-up">
        <div className="card flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-md">
            <span className="label text-[#EB3E1B]">Compatibility</span>
            <h2 className="mt-1 text-xl font-bold text-black sm:text-2xl">
              Supported Formats
            </h2>
            <p className="mt-1.5 text-sm text-black/75">
              Upload any standard video container. Every job outputs a clean, browser-ready{' '}
              <span className="font-semibold text-black">H.264 / AAC MP4</span>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {formats.map((f) => (
              <div
                key={f.ext}
                className="format-chip flex flex-col items-center rounded-xl border border-black/12 bg-[#FAEBAA]/60 px-3 py-3 text-center transition hover:-translate-y-0.5 hover:border-[#EB3E1B]/60"
              >
                <FileVideo className="h-4 w-4 text-[#EB3E1B]" />
                <span className="mt-1.5 font-mono text-xs font-bold text-black">
                  {f.ext}
                </span>
                <span className="mt-0.5 text-[10px] text-black/65">{f.note}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container-x pb-10 pt-7 sm:pb-16 sm:pt-12 lg:pb-24 lg:pt-16">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
          <div className="text-center lg:sticky lg:top-16 lg:text-left" data-aos="fade-right">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-3 py-1 text-xs font-semibold text-black">
              <HelpCircle className="h-3.5 w-3.5 text-[#EB3E1B]" />
              FAQ
            </span>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-black sm:text-3xl">
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-black/70 lg:mx-0">
              Everything you need to know about watermark removal, privacy, and multi-region selection.
            </p>
            <div className="mt-6 hidden lg:block">
              <Link to="/studio" className="btn-primary px-5 py-2.5 text-xs">
                Open Studio <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="space-y-3" data-aos="fade-left">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={item.q}
                  className={cn(
                    'rounded-2xl border bg-white transition-all duration-200',
                    isOpen
                      ? 'border-[#EB3E1B]/40 shadow-md shadow-black/8'
                      : 'border-black/12 shadow-xs hover:border-black/25',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          'grid h-7 w-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-bold transition-colors',
                          isOpen
                            ? 'bg-[#EB3E1B] text-white'
                            : 'bg-[#FAEBAA] text-black',
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-black sm:text-[15px]">
                        {item.q}
                      </span>
                    </div>

                    <span
                      className={cn(
                        'grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-all duration-200',
                        isOpen
                          ? 'rotate-45 border-[#EB3E1B]/30 bg-[#EB3E1B]/10 text-[#EB3E1B]'
                          : 'border-black/15 bg-[#FAEBAA]/50 text-black',
                      )}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div
                    className={cn(
                      'grid transition-all duration-200 ease-out',
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="border-t border-black/10 px-4 pb-4 pt-3 text-sm leading-relaxed text-black/75 sm:px-5 sm:pl-[3.75rem]">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
