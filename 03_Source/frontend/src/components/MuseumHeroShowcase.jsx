import React, { useState } from 'react'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  ShieldCheck,
  Landmark,
  Layers,
  Shield,
  Feather,
  ScrollText,
  X,
  Sun,
  Moon,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import logoImg from '../assets/logo.jpg'

// Data timeline & pameran
const EXHIBIT_DATA = [
  {
    subtitle: 'Ancient Maritime Heritage',
    title: 'Kutai Kingdom',
    era: 'ERA: 0400–1300 CE',
    desc: 'Fajar sejarah aksara Nusantara tertua yang diabadikan melalui 7 tiang batu Prasasti Yupa di Muara Kaman, menandai kemakmuran upacara persembahan Raja Mulawarman.',
    activeCardIdx: 3,
  },
  {
    subtitle: 'Royal Ceramics & Porcelain',
    title: 'Ming Dynasty',
    era: 'ERA: 1368–1644 CE',
    desc: 'Bejana keramik porselen glasir biru-putih kobalt yang menjadi bukti kuat kontak diplomasi, perdagangan rempah maritim, serta status bangsawan keraton.',
    activeCardIdx: 0,
  },
  {
    subtitle: 'Sacred Metallurgy & Pamor',
    title: 'Mandau Dayak',
    era: 'ERA: 1500–1900 CE',
    desc: 'Senjata pusaka berbilah baja tempa bertatahkan kuningan dengan hulu ukiran tanduk rusa, melambangkan keberanian, perlindungan kosmik, dan marwah leluhur.',
    activeCardIdx: 1,
  },
  {
    subtitle: 'Shamanic Ritual & Masking',
    title: 'Topeng Hudoq',
    era: 'ERA: TRADITIONAL LIVING',
    desc: 'Topeng ukiran kayu jelutung bermotif paruh burung enggang sakral penari ritual penolak hama dan pembawa berkat kemakmuran panen padi Dayak Bahau.',
    activeCardIdx: 2,
  },
  {
    subtitle: 'Sultanate Maritime Era',
    title: 'Kutai Sultanate',
    era: 'ERA: 1605–1945 CE',
    desc: 'Transformasi pusat kekuasaan Islam di pesisir Tenggarong dengan perpaduan arsitektur keraton Belanda-Melayu, panji kebesaran, dan takhta emas permata.',
    activeCardIdx: 0,
  },
  {
    subtitle: 'Decentralized AI Preservation',
    title: 'Web3 Archive',
    era: 'ERA: DIGITAL ERA (NOW)',
    desc: 'Integrasi mutakhir Computer Vision MobileNetV2, AI RAG Docent, dan sertifikasi hak cipta digital ERC-721 di blockchain publik untuk pelestarian abadi.',
    activeCardIdx: 0,
  },
]

const CARDS = [
  {
    id: 0,
    number: '01',
    title: 'Tajau Dinasti Ming',
    tag: 'Koleksi Keramik & Guci Antik',
    desc: 'Keramik porselen glasir biru kobalt abad ke-15 diplomasi maritim Tiongkok-Kutai.',
    fullDesc:
      'Tajau dan tempayan porselen adalah komoditas bernilai tinggi yang dibawa saudagar Tiongkok melalui jalur sutra maritim Selat Makassar menuju muara Sungai Mahakam pada abad ke-14 hingga ke-17. Menjadi simbol kehormatan dan bekal adat sakral.',
    token: 'ERC-721 #002 (KRM-002)',
  },
  {
    id: 1,
    number: '02',
    title: 'Mandau Kehormatan',
    tag: 'Koleksi Senjata Tradisional',
    desc: 'Bilah tempa pamor berhulu tanduk rusa ukiran burung enggang sakral Dayak.',
    fullDesc:
      'Bilah mandau buatan pandai besi rumpun Ot Danum. Gagang diukir motif aso (naga anjing) bertatahkan helai rambut ksatria dan hiasan manik purba pada sarung kayu ulin.',
    token: 'ERC-721 #001 (MND-002)',
  },
  {
    id: 2,
    number: '03',
    title: 'Topeng Ritual Hudoq',
    tag: 'Koleksi Seni Ritual Etnik',
    desc: 'Kayu jelutung representasi roh pelindung dalam ritus permohonan kesuburan tani.',
    fullDesc:
      'Dikenakan dalam tarian Hudoq sesudah menugal padi. Sosok paruh burung melambangkan utusan roh dewa kesuburan Apo Kayan yang mengusir roh perusak tanaman hama.',
    token: 'ERC-721 #003 (TPG-001)',
  },
  {
    id: 3,
    number: '04',
    title: 'Prasasti Yupa Pallawa',
    tag: 'Koleksi Epigrafi & Prasasti',
    desc: 'Tujuh tiang batu bersurat Sanskerta persembahan 20.000 ekor lembu Raja Mulawarman.',
    fullDesc:
      'Menyebut silsilah Maharaja Kundungga, Asvavarman (pembentuk dinasti), dan Mulawarman yang dermawan. Titik tolak berhentinya zaman praaksara di Indonesia.',
    token: 'ERC-721 #004 (YPA-001)',
  },
]

export function MuseumHeroShowcase({ onEnterApp }) {
  const { theme, toggleTheme } = useTheme()
  const [activeCategory, setActiveCategory] = useState(1)
  const [activeCard, setActiveCard] = useState(0)
  const [modalOpen, setModalOpen] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  const currentExhibit = EXHIBIT_DATA[activeCategory]
  const currentCardData = CARDS[activeCard]

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14
    setTilt({ x, y })
  }

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-screen w-full text-slate-100 flex flex-col justify-between select-none animate-page-enter"
    >
      {/* HEADER / NAVIGATION (Clean Luxury Style) */}
      <header className="relative z-30 w-full px-6 md:px-14 py-5 flex items-center justify-between border-b border-white/10 bg-[#0f172a]/55 backdrop-blur-xl">
        {/* Brand */}
        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="w-10 h-10 rounded-xl overflow-hidden p-[1px] bg-slate-800 border border-slate-700 shadow-sm shrink-0">
            <img src={logoImg} alt="Mulawarman Logo" width={40} height={40} className="w-full h-full object-cover rounded-[10px]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-2xl tracking-[0.16em] font-medium text-white uppercase group-hover:text-amber-300 transition-colors">
                Mulawarman
              </span>
            </div>
            <div className="text-[10px] tracking-[0.3em] uppercase text-amber-400 font-semibold">
              Digital Heritage
            </div>
          </div>
        </div>

        {/* Center Links (Interactive Action Buttons, No Dead Links) */}
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium tracking-wider">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-slate-300 hover:text-white transition-colors relative py-1 cursor-pointer"
          >
            Exhibitions
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveCategory(1)
              setActiveCard(0)
            }}
            className="text-slate-300 hover:text-white transition-colors relative py-1 cursor-pointer"
          >
            Catalogues
          </button>
          <button
            type="button"
            onClick={onEnterApp || (() => setModalOpen(true))}
            className="text-slate-300 hover:text-white transition-colors relative py-1 cursor-pointer"
          >
            Web3 Ledger
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="text-slate-300 hover:text-white transition-colors relative py-1 cursor-pointer"
          >
            About
          </button>
        </nav>

        {/* Right CTA */}
        <div className="flex items-center gap-4">
          {/* Theme Toggle Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-amber-500/20 hover:border-amber-400/60 text-xs font-semibold text-slate-300 hover:text-white transition-all cursor-pointer shadow-xs"
            title={theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline text-[11px]">Terang</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-amber-600" />
                <span className="hidden sm:inline text-[11px]">Gelap</span>
              </>
            )}
          </button>

          {onEnterApp && (
            <button
              onClick={onEnterApp}
              className="px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-slate-950 bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] hover:from-[#dfbe4c] hover:to-[#b89142] shadow-sm transition-all cursor-pointer active:scale-[0.98]"
            >
              Buka Workspace
            </button>
          )}

          <button
            onClick={() => setModalOpen(true)}
            className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex flex-col items-center justify-center gap-1.5 hover:border-amber-400 transition-colors cursor-pointer"
            aria-label="Menu"
          >
            <span className="w-5 h-[1.5px] bg-white" />
            <span className="w-3.5 h-[1.5px] bg-amber-400 self-end mr-2.5" />
            <span className="w-5 h-[1.5px] bg-white" />
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="relative z-10 w-full flex-1 max-w-[1720px] mx-auto px-6 md:px-14 pt-4 pb-8 flex flex-col justify-between">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center min-h-[500px]">
          
          {/* LEFT COLUMN: Large Serif Title & Narrative */}
          <div className="lg:col-span-4 z-20 flex flex-col justify-center space-y-6 max-w-lg">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-amber-400" />
                <span className="text-xs uppercase tracking-[0.35em] text-amber-400 font-semibold">
                  {currentExhibit.subtitle}
                </span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl xl:text-6xl font-normal leading-[1.1] text-white tracking-tight">
                Welcome to the<br />
                <span className="font-bold italic text-amber-400">
                  {currentExhibit.title}
                </span>
              </h1>
            </div>

            <p className="text-slate-300 text-sm xl:text-base leading-relaxed font-light border-l border-amber-500/30 pl-4">
              {currentExhibit.desc}
            </p>

            {/* CTA Continue Reading */}
            <div className="pt-2 flex items-center gap-6">
              <button
                onClick={() => setModalOpen(true)}
                className="group flex items-center gap-3 text-xs tracking-[0.25em] uppercase font-bold text-white hover:text-amber-300 transition-colors cursor-pointer"
              >
                <span className="border-b border-white/40 group-hover:border-amber-400 pb-1 transition-colors">
                  CONTINUE READING
                </span>
                <span className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center group-hover:translate-x-1 group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:to-amber-600 group-hover:border-amber-400 transition-all">
                  <ArrowRight className="w-3.5 h-3.5 text-white group-hover:text-slate-950 transition-colors" />
                </span>
              </button>

              <span className="text-xs text-slate-500 tracking-wider">|</span>
              <span className="text-xs text-amber-300 font-mono tracking-widest">
                {currentExhibit.era}
              </span>
            </div>
          </div>

          {/* CENTER COLUMN: Classical Bust Sculpture with Clean Blue Liquid Swirl Ribbon */}
          <div className="lg:col-span-5 relative flex items-center justify-center z-10 py-4">
            <div
              style={{
                transform: `perspective(1000px) rotateY(${tilt.x}deg) rotateX(${-tilt.y}deg)`,
                transition: 'transform 0.3s ease-out',
              }}
              className="relative w-full max-w-[420px] h-[440px] xl:h-[510px] flex items-center justify-center"
            >
              {/* Classical Sculpture with Blue Fluid Ribbon SVG (No Neon Blur) */}
              <svg
                className="w-full h-full"
                viewBox="0 0 400 520"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="marbleLightR" cx="45%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="25%" stopColor="#e2e8f0" />
                    <stop offset="55%" stopColor="#94a3b8" />
                    <stop offset="85%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </radialGradient>

                  <linearGradient id="goldFluidFrontR" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff8db" />
                    <stop offset="25%" stopColor="#f5d47a" />
                    <stop offset="50%" stopColor="#d4af37" />
                    <stop offset="75%" stopColor="#b8860b" />
                    <stop offset="100%" stopColor="#8c6204" />
                  </linearGradient>

                  <linearGradient id="goldFluidBackR" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#926605" />
                    <stop offset="50%" stopColor="#614302" />
                    <stop offset="100%" stopColor="#3b2801" />
                  </linearGradient>

                  <linearGradient id="glassSheenR" x1="0%" y1="50%" x2="100%" y2="50%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
                    <stop offset="30%" stopColor="rgba(254,243,199,0.7)" />
                    <stop offset="70%" stopColor="rgba(212,175,55,0.25)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                  </linearGradient>
                </defs>

                {/* Pedestal */}
                <path d="M140 470 L260 470 L275 510 L125 510 Z" fill="#131c31" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />

                {/* Bust Torso */}
                <path
                  d="M120 460 C120 410, 140 370, 160 350 C175 335, 225 335, 240 350 C260 370, 280 410, 280 460 C250 475, 150 475, 120 460 Z"
                  fill="url(#marbleLightR)"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="1"
                />

                {/* Neck & Chin */}
                <path d="M175 345 L175 285 C175 285, 185 295, 200 295 C215 295, 225 285, 225 285 L225 345 Z" fill="#94a3b8" opacity="0.95" />
                <path d="M180 340 L180 290 L220 290 L220 340 Z" fill="url(#marbleLightR)" />

                {/* Classical Head Structure */}
                <path d="M160 210 C155 245, 175 288, 200 290 C225 288, 245 245, 240 210 C240 160, 160 160, 160 210 Z" fill="url(#marbleLightR)" />

                {/* Facial Features */}
                <ellipse cx="182" cy="205" rx="10" ry="5" fill="#334155" opacity="0.6" />
                <ellipse cx="218" cy="205" rx="10" ry="5" fill="#334155" opacity="0.6" />
                <path d="M174 198 Q182 194 190 198" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                <path d="M210 198 Q218 194 226 198" stroke="#1e293b" strokeWidth="2" strokeLinecap="round" />
                <path d="M198 198 L197 228 L204 228 Z" fill="#64748b" />
                <path d="M192 248 Q200 244 208 248 Q200 254 192 248 Z" fill="#475569" />

                {/* Hair Curls */}
                <path d="M152 185 C145 150, 165 115, 200 115 C235 115, 255 150, 248 185 C242 165, 230 155, 200 155 C170 155, 158 165, 152 185 Z" fill="#cbd5e1" />
                <circle cx="165" cy="145" r="14" fill="#94a3b8" opacity="0.8" />
                <circle cx="190" cy="130" r="16" fill="#e2e8f0" opacity="0.9" />
                <circle cx="215" cy="135" r="15" fill="#cbd5e1" opacity="0.85" />
                <circle cx="235" cy="155" r="13" fill="#64748b" opacity="0.9" />
                <circle cx="155" cy="170" r="11" fill="#64748b" opacity="0.9" />

                {/* GOLD LIQUID SWIRL RIBBON (Clean, No Neon Blur) */}
                <path
                  d="M120 280 C80 230, 90 160, 150 140 C190 125, 220 145, 240 120 C270 90, 310 110, 315 170 C320 230, 280 270, 240 280"
                  fill="none"
                  stroke="url(#goldFluidBackR)"
                  strokeWidth="28"
                  strokeLinecap="round"
                  opacity="0.8"
                />

                {/* Front Liquid Ribbon Swirl */}
                <g>
                  <path
                    d="M155 130 C165 95, 220 90, 250 125 C275 155, 290 190, 265 230 C245 260, 215 250, 185 270 C160 290, 135 320, 140 365 C145 400, 120 420, 95 390 C70 360, 85 310, 115 280 C145 250, 175 240, 195 210 C210 185, 205 160, 175 145 Z"
                    fill="url(#goldFluidFrontR)"
                  />
                  <path
                    d="M170 120 C195 105, 230 115, 245 135 C230 140, 200 135, 180 150"
                    fill="none"
                    stroke="url(#glassSheenR)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M255 160 C265 185, 255 220, 230 245 C210 235, 220 210, 240 185"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="285" cy="140" r="7" fill="url(#goldFluidFrontR)" />
                  <circle cx="286" cy="138" r="2.5" fill="#ffffff" />
                  <circle cx="110" cy="240" r="9" fill="url(#goldFluidFrontR)" />
                  <circle cx="108" cy="237" r="3" fill="#ffffff" />
                  <circle cx="300" cy="210" r="5" fill="#f5d47a" />
                  <circle cx="100" cy="380" r="6" fill="#d4af37" />
                </g>
              </svg>

              {/* Badges di Samping Patung */}
              <div className="absolute -right-2 top-10 hidden xl:flex flex-col gap-1.5 p-3 rounded-2xl bg-slate-900/95 border border-amber-500/25 text-left max-w-[160px] shadow-sm">
                <div>
                  <span className="text-[9px] uppercase tracking-widest text-amber-300 font-semibold">AUTHENTICITY</span>
                </div>
                <div className="text-[11px] font-mono text-white/90 font-medium">SHA-256 HASH</div>
                <div className="text-[10px] font-mono text-amber-200/70 truncate">0x9f8c...3a1e</div>
              </div>

              <div className="absolute -left-4 bottom-14 hidden xl:flex items-center gap-3 p-3 rounded-2xl bg-slate-900/95 border border-amber-500/25 shadow-sm">
                <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Standard</div>
                  <div className="text-xs font-semibold text-white">ERC-721 Token</div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Vertical Category Navigation Index */}
          <div className="lg:col-span-3 z-20 flex flex-col justify-center lg:items-end">
            <div className="w-full max-w-xs space-y-4">
              <div className="text-[11px] uppercase tracking-[0.3em] text-slate-400 font-semibold mb-2 lg:text-right">
                Historical Catalogues
              </div>

              <ul className="space-y-1 text-sm tracking-wider">
                {[
                  'Kerajaan Kutai Kuno',
                  'Keramik Kuno & Tajau',
                  'Senjata Tradisional Mandau',
                  'Topeng Sakral Hudoq',
                  'Era Kesultanan Kutai',
                  'AI & Digital Museum',
                ].map((cat, idx) => {
                  const isActive = activeCategory === idx
                  return (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCategory(idx)
                          setActiveCard(EXHIBIT_DATA[idx]?.activeCardIdx ?? 0)
                        }}
                        className={`w-full group py-2.5 transition-colors lg:text-right cursor-pointer focus:outline-hidden focus:ring-1 focus:ring-amber-400 rounded-sm ${
                          isActive
                            ? 'border-b-2 border-amber-400 bg-amber-500/10 px-2'
                            : 'border-b border-slate-700/60 hover:border-amber-400/40'
                        }`}
                      >
                        <div className="flex items-center justify-between lg:justify-end gap-3">
                          <span
                            className={`text-xs font-mono ${
                              isActive ? 'text-amber-400 font-bold' : 'text-slate-400 group-hover:text-amber-200'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <span
                            className={`font-medium transition-colors ${
                              isActive
                                ? 'text-white font-semibold'
                                : 'text-slate-300 group-hover:text-amber-200'
                            }`}
                          >
                            {cat}
                          </span>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>

              <div className="pt-3 lg:text-right">
                <button
                  onClick={() => setModalOpen(true)}
                  className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
                >
                  <span>BROWSE ALL</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION: Carousel Cards */}
        <div className="relative z-20 mt-6 pt-4 border-t border-slate-700/60">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-[0.25em] text-slate-300 font-semibold">
                Featured Exhibits
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveCard((prev) => (prev > 0 ? prev - 1 : CARDS.length - 1))}
                className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white hover:border-amber-400 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveCard((prev) => (prev < CARDS.length - 1 ? prev + 1 : 0))}
                className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white hover:border-amber-400 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CARDS.map((card, idx) => {
              const isSelected = activeCard === idx
              const CardIcon = [Layers, Shield, Feather, ScrollText][idx] || Landmark
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveCard(idx)}
                  className={`text-left rounded-2xl p-4 flex gap-4 items-center cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-400 shadow-md ring-1 ring-amber-400/30'
                      : 'bg-slate-900/90 border-slate-800 hover:border-amber-400/50 hover:bg-slate-900'
                  }`}
                >
                  <div
                    className={`font-serif text-3xl font-bold shrink-0 ${
                      isSelected ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  >
                    {card.number}
                  </div>
                  <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-950 border border-amber-500/25 flex items-center justify-center p-2 text-amber-400">
                    <CardIcon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-white truncate tracking-wide">
                      {card.title}
                    </div>
                    <div className="text-[11px] text-slate-300 line-clamp-2 mt-0.5 font-light">
                      {card.desc}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </main>

      {/* POPUP MODAL (iPhone Translucent Glassmorphism) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 ios-blur-backdrop animate-in fade-in-0 duration-200">
          <div className="relative w-full max-w-2xl ios-modal rounded-[28px] p-6 sm:p-8 animate-modal-pop">
            
            {/* iOS Grabber Pill */}
            <div className="flex justify-center -mt-2 mb-4">
              <div className="w-10 h-1 rounded-full bg-amber-400/40" />
            </div>

            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 rounded-full w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/15 text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
              aria-label="Tutup"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mb-3">
              <span className="text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
                {currentCardData.tag}
              </span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-4">
              {currentCardData.title}
            </h2>

            <div className="space-y-4 text-slate-200 text-sm leading-relaxed max-h-[60vh] overflow-y-auto pr-2">
              <p>{currentCardData.fullDesc}</p>
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-amber-500/20 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-amber-300 font-mono">
                    Blockchain Provenance
                  </div>
                  <div className="text-xs font-semibold text-white">{currentCardData.token}</div>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-amber-500/15 text-amber-200 border border-amber-400/30">
                  Verified On-Chain
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/10 flex justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] via-[#c5a059] to-[#a88238] hover:from-[#dfbe4c] hover:to-[#b89142] text-xs font-semibold tracking-wider uppercase text-slate-950 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
