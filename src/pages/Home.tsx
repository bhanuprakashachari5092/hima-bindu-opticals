import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import type { Prescription } from '../components/PrescriptionPDF';

const LazyPrescriptionPDFViewerPanel = lazy(() =>
  import('../components/PrescriptionPDF').then((m) => ({ default: m.PrescriptionPDFViewerPanel }))
);
import {
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Pause,
  Play,
  X,
  Menu,
  Lock,
  Search,
  FileText,
  Loader2,
  ShieldAlert,
  Download,
  ExternalLink
} from 'lucide-react';

interface HomeProps {
  onNavigateToLogin: () => void;
  onSelectFrameType: (id: string) => void;
}

// [PLACEHOLDER] Replace with final verified clinic phone & WhatsApp
const CLINIC_PHONE_DISPLAY = '+91 90104 08092';
const CLINIC_PHONE_RAW = '919010408092';
const CLINIC_WHATSAPP_URL = `https://wa.me/${CLINIC_PHONE_RAW}?text=${encodeURIComponent(
  'Hello Hima Bindu Eye Testing Center & Opticals, I would like to enquire about an eye check-up.'
)}`;

const editorialServices = [
  {
    num: '01',
    title: 'Computerized Eye Testing',
    te: 'కంప్యూటరైజ్డ్ కంటి పరీక్ష',
    desc: 'Calm, calibrated auto-refraction and subjective power verification for crisp clarity.',
    image: '/clinic_slit_lamp_1.jpg',
  },
  {
    num: '02',
    title: 'Comprehensive Eye Examination',
    te: 'సంపూర్ణ కంటి పరీక్ష',
    desc: 'Unhurried distance, near vision, and ocular health screening for adults and seniors.',
    image: '/clinic_slit_lamp_2.jpg',
  },
  {
    num: '03',
    title: "Kids' Eye Care",
    te: 'పిల్లల కంటి సంరక్షణ',
    desc: 'Gentle vision screening for school-going children with comfortable, flexible frames.',
    image: '/frames/round.png',
  },
  {
    num: '04',
    title: 'Spectacles',
    te: 'కళ్ళద్దాలు',
    desc: 'Curated optical frames paired with single-vision, bifocal, progressive, and blue-cut lenses.',
    image: '/clinic_frames_close.jpg',
  },
  {
    num: '05',
    title: 'Contact Lenses',
    te: 'కాంటాక్ట్ లెన్స్',
    desc: 'Daily, monthly, and toric contact lenses with personalized first-time fitting care.',
    image: '/clinic_interior.jpg',
  },
  {
    num: '06',
    title: 'Repairs and Fitting',
    te: 'రిపేర్లు & ఫిట్టింగ్',
    desc: 'Precision frame alignment, nose-pad replacement, screw care, and lens cleaning.',
    image: '/clinic_sunglasses.jpg',
  },
];

const eyewearMasonry = [
  { id: 'rectangle', title: 'Men', sub: 'Titanium & Executive Silhouettes', image: '/frames/rectangle.png', span: 'md:col-span-6 md:row-span-2 min-h-[340px]' },
  { id: 'cateye', title: 'Women', sub: 'Sculpted Acetate & Rose-Gold Wire', image: '/frames/cateye.png', span: 'md:col-span-6 min-h-[240px]' },
  { id: 'round', title: 'Kids', sub: 'Flexible Everyday Comfort', image: '/frames/round.png', span: 'md:col-span-4 min-h-[240px]' },
  { id: 'aviator', title: 'Sunglasses', sub: 'Polarized UV400 Protection', image: '/clinic_sunglasses.jpg', span: 'md:col-span-4 min-h-[240px]' },
  { id: 'geometric', title: 'Contact Lenses', sub: 'Daily & Monthly Breathable Fit', image: '/clinic_frames_close.jpg', span: 'md:col-span-4 min-h-[240px]' },
];

const galleryItems = [
  { url: '/clinic_slit_lamp_1.jpg', alt: 'Computerized eye testing equipment — Replace with clinic photo if needed', caption: 'Diagnostic Refraction Suite' },
  { url: '/clinic_interior.jpg', alt: 'Boutique optical showroom in Dharmavaram', caption: 'Optical Showroom & Lounge' },
  { url: '/clinic_sunglasses.jpg', alt: 'Sunwear and designer frames display', caption: 'Curated Sunwear Gallery' },
  { url: '/clinic_slit_lamp_2.jpg', alt: 'Slit-lamp clinical eye examination room', caption: 'Clinical Examination Desk' },
  { url: '/clinic_frames_close.jpg', alt: 'Close-up of handcrafted optical frames', caption: 'Frame Craftsmanship' },
];

const testimonials = [
  {
    quote: '“An unhurried, deeply reassuring eye examination for my parents. Everything was explained with quiet patience, and the spectacles fit effortlessly.”',
    author: '[PLACEHOLDER: Patient Name]',
    detail: 'Progressive Spectacles • Dharmavaram',
  },
  {
    quote: '“Spotless clinic, modern computerized testing, and a calm optical showroom where choosing frames for our daughter felt completely relaxed.”',
    author: '[PLACEHOLDER: Patient Name]',
    detail: "Kids' Eye Care • Dharmavaram",
  },
  {
    quote: '“Thoughtful guidance on contact lenses and blue-cut glasses. They still adjust my frames whenever I drop by.”',
    author: '[PLACEHOLDER: Patient Name]',
    detail: 'Contact Lenses • Dharmavaram',
  },
];

const faqs = [
  {
    q: 'How often should I schedule a comprehensive eye check-up?',
    a: 'Adults are advised to test once every 12 months. Children, seniors over 60, and individuals with diabetes should visit every 6 months.',
  },
  {
    q: 'Do you welcome walk-in visitors without a prior booking?',
    a: 'Yes. Walk-in patients are welcome throughout our morning and evening hours. You may also reserve a preferred time using the booking bar above.',
  },
  {
    q: 'How long does it take to craft new prescription spectacles?',
    a: 'Standard single-vision powers are typically ready within 24 hours. Custom progressive or blue-cut lenses take 2 to 3 working days.',
  },
  {
    q: 'Do you provide contact lens fitting and first-time guidance?',
    a: 'Yes. We carry daily, monthly, and toric lenses and walk first-time wearers through safe insertion, removal, and lens hygiene.',
  },
  {
    q: 'Can I bring an existing prescription to select new frames?',
    a: 'Certainly. We can craft eyewear from your recent valid prescription, or verify your power on our computerized refractometer.',
  },
];

export default function Home({ onNavigateToLogin, onSelectFrameType }: HomeProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOverlayOpen, setMobileOverlayOpen] = useState(false);
  const [hoveredServiceIdx, setHoveredServiceIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [lightboxItem, setLightboxItem] = useState<{ url: string; caption: string; alt: string } | null>(null);

  // Hero video state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [allowVideo, setAllowVideo] = useState(false);
  const [isVideoPaused, setIsVideoPaused] = useState(false);

  // Clinic schedule
  const [morningHours, setMorningHours] = useState('9:00 AM – 2:00 PM');
  const [eveningHours, setEveningHours] = useState('4:00 PM – 9:00 PM');
  const [clinicStatus, setClinicStatus] = useState<'open' | 'half-day' | 'closed'>('open');
  const [customNotice, setCustomNotice] = useState('');

  // Hero Booking Bar + Visit Us Enquiry Form
  const [bookName, setBookName] = useState('');
  const [bookPhone, setBookPhone] = useState('');
  const [bookService, setBookService] = useState('Computerized Eye Testing');
  const [bookDate, setBookDate] = useState('');
  const [bookConfirmed, setBookConfirmed] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);

  // Patient Rx Finder
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Prescription[]>([]);
  const [searched, setSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);
  const [cachedRecords, setCachedRecords] = useState<Prescription[] | null>(null);

  // Enable smooth hero video on both mobile and desktop (respecting prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setAllowVideo(!prefersReduced);
  }, []);

  // Load clinic schedule from AdminSettings localStorage
  useEffect(() => {
    const loadSchedule = () => {
      const saved = localStorage.getItem('hb_clinic_schedule');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.morningHours) setMorningHours(parsed.morningHours);
          if (parsed.eveningHours) setEveningHours(parsed.eveningHours);
          if (parsed.status) setClinicStatus(parsed.status);
          if (parsed.customNotice !== undefined) setCustomNotice(parsed.customNotice);
        } catch {
          // ignore
        }
      }
    };
    loadSchedule();
    window.addEventListener('storage', loadSchedule);
    return () => window.removeEventListener('storage', loadSchedule);
  }, []);

  // Scroll listener for transparent -> ivory navbar (only updates state when threshold crosses)
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const nextScrolled = window.scrollY > 48;
        setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll reveal via IntersectionObserver
  useEffect(() => {
    const els = document.querySelectorAll('.reveal-on-scroll');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Background fetch for Rx Finder
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const res = await fetch('https://script.google.com/macros/s/AKfycbwin877dfuTnQuvzaSifRtDBtkqbsUG7ULF2RxwJH9-t65AUOC9QAs_quXTgPdmncJW/exec');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const mapped: Prescription[] = data.map((item: any) => ({
              prescriptionId: item['Prescription ID'] || item.PrescriptionID || item.prescriptionId || '',
              patientId: item['Patient ID'] || item.PatientID || item.patientId || '',
              patientName: item['Patient Name'] || item.PatientName || item.patientName || item.name || '',
              mobile: String(item['Mobile'] || item.mobile || ''),
              age: Number(item['Age'] || item.age || 0),
              gender: item['Gender'] || item.gender || 'Male',
              date: (item['Date'] || item.date || '').split('T')[0],
              pd: String(item['PD'] || item.pd || ''),
              advice: item['Advice'] || item.advice ? String(item['Advice'] || item.advice).split(',').map((s: string) => s.trim()) : [],
              notes: item['Notes'] || item.notes || '',
              frameName: item['FrameName'] || item['Frame Name'] || item.frameName || '',
              lensType: item['LensType'] || item['Lens Type'] || item.lensType || '',
              orderStatus: item['DeliveryStatus'] || item['Delivery Status'] || item.orderStatus || '',
              rightEyeData: {
                distance: { sph: String(item['RE SPH'] || item.RESPH || ''), cyl: String(item['RE CYL'] || item.RECYL || ''), axis: String(item['RE AXIS'] || item.REAXIS || ''), vision: item['RE Vision'] || item.REVision || '' },
                near: { sph: '', cyl: '', axis: '', vision: item['RE Near Vision'] || item.RENearVision || '' },
                add: String(item['RE Add'] || item.REAdd || '')
              },
              leftEyeData: {
                distance: { sph: String(item['LE SPH'] || item.LESPH || ''), cyl: String(item['LE CYL'] || item.LECYL || ''), axis: String(item['LE AXIS'] || item.LEAXIS || ''), vision: item['LE Vision'] || item.LEVision || '' },
                near: { sph: '', cyl: '', axis: '', vision: item['LE Near Vision'] || item.LENearVision || '' },
                add: String(item['LE Add'] || item.LEAdd || '')
              }
            }));
            setCachedRecords(mapped);
          }
        }
      } catch {
        // fallback to localStorage
      }
    };
    fetchAll();
  }, []);

  // Dynamic live search as user types in #prescription-finder
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchResults([]);
      setSearched(false);
      setSearchError(null);
      return;
    }

    const timer = setTimeout(() => {
      const records: Prescription[] =
        cachedRecords || JSON.parse(localStorage.getItem('hb_demo_prescriptions') || '[]');
      const cleanDigits = q.replace(/\D/g, '');
      const filtered = records.filter(
        (rx) =>
          (rx.patientId && String(rx.patientId).toLowerCase().includes(q)) ||
          (cleanDigits.length >= 3 && rx.mobile && String(rx.mobile).replace(/\D/g, '').includes(cleanDigits)) ||
          (rx.patientName && String(rx.patientName).toLowerCase().includes(q))
      );
      setSearchResults(filtered);
      setSearched(true);
      setSearchError(
        filtered.length === 0 ? 'No matching clinical records found. Check Patient ID or mobile number.' : null
      );
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery, cachedRecords]);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsVideoPaused(false);
    } else {
      videoRef.current.pause();
      setIsVideoPaused(true);
    }
  };

  const scrollTo = (id: string) => {
    setMobileOverlayOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBookError(null);
    if (bookName.trim().length < 2) {
      setBookError('Please enter your full name.');
      return;
    }
    if (bookPhone.replace(/\D/g, '').length < 10) {
      setBookError('Please enter a valid 10-digit phone number.');
      return;
    }
    setBookConfirmed(true);
  };

  const handlePatientSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      setSearchError('Enter your Patient ID or Mobile Number.');
      return;
    }
    setSearching(true);
    setSearchError(null);
    setSearched(true);

    let records: Prescription[] = cachedRecords || [];
    if (!cachedRecords) {
      try {
        const res = await fetch('https://script.google.com/macros/s/AKfycbwin877dfuTnQuvzaSifRtDBtkqbsUG7ULF2RxwJH9-t65AUOC9QAs_quXTgPdmncJW/exec');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            records = data.map((item: any) => ({
              prescriptionId: item['Prescription ID'] || item.PrescriptionID || item.prescriptionId || '',
              patientId: item['Patient ID'] || item.PatientID || item.patientId || '',
              patientName: item['Patient Name'] || item.PatientName || item.patientName || item.name || '',
              mobile: String(item['Mobile'] || item.mobile || ''),
              age: Number(item['Age'] || item.age || 0),
              gender: item['Gender'] || item.gender || 'Male',
              date: (item['Date'] || item.date || '').split('T')[0],
              pd: String(item['PD'] || item.pd || ''),
              advice: item['Advice'] || item.advice ? String(item['Advice'] || item.advice).split(',').map((s: string) => s.trim()) : [],
              notes: item['Notes'] || item.notes || '',
              frameName: item['FrameName'] || item['Frame Name'] || item.frameName || '',
              lensType: item['LensType'] || item['Lens Type'] || item.lensType || '',
              orderStatus: item['DeliveryStatus'] || item['Delivery Status'] || item.orderStatus || '',
              rightEyeData: {
                distance: { sph: String(item['RE SPH'] || item.RESPH || ''), cyl: String(item['RE CYL'] || item.RECYL || ''), axis: String(item['RE AXIS'] || item.REAXIS || ''), vision: item['RE Vision'] || item.REVision || '' },
                near: { sph: '', cyl: '', axis: '', vision: item['RE Near Vision'] || item.RENearVision || '' },
                add: String(item['RE Add'] || item.REAdd || '')
              },
              leftEyeData: {
                distance: { sph: String(item['LE SPH'] || item.LESPH || ''), cyl: String(item['LE CYL'] || item.LECYL || ''), axis: String(item['LE AXIS'] || item.LEAXIS || ''), vision: item['LE Vision'] || item.LEVision || '' },
                near: { sph: '', cyl: '', axis: '', vision: item['LE Near Vision'] || item.LENearVision || '' },
                add: String(item['LE Add'] || item.LEAdd || '')
              }
            }));
            setCachedRecords(records);
          }
        }
      } catch {
        records = JSON.parse(localStorage.getItem('hb_demo_prescriptions') || '[]');
      }
    }

    const cleanDigits = q.replace(/\D/g, '');
    const filtered = records.filter(
      (rx) =>
        (rx.patientId && String(rx.patientId).toLowerCase().includes(q)) ||
        (cleanDigits.length >= 3 && rx.mobile && String(rx.mobile).replace(/\D/g, '').includes(cleanDigits)) ||
        (rx.patientName && String(rx.patientName).toLowerCase().includes(q))
    );
    setSearchResults(filtered);
    if (filtered.length === 0) setSearchError('No matching clinical records found.');
    setSearching(false);
  };

  const navItems = [
    { id: 'services', label: 'Services' },
    { id: 'eyewear', label: 'Eyewear' },
    { id: 'experience', label: 'Experience' },
    { id: 'doctor', label: 'Optometrist' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'visit', label: 'Visit Us' },
  ];

  const serifStyle = { fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif" };

  return (
    <div
      className="min-h-screen bg-[var(--ivory)] text-[var(--ink)] selection:bg-[var(--navy)] selection:text-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Live Working Hours Marquee Bar (Left-to-Right, Synced with Admin Panel) */}
      <div
        role="region"
        aria-label="Clinic Working Hours and Status"
        className="fixed top-0 left-0 right-0 z-50 h-9 bg-[var(--navy-deep)] text-white/90 border-b border-[var(--champagne)]/35 overflow-hidden flex items-center"
      >
        <div className="animate-marquee-ltr flex items-center whitespace-nowrap text-[11px] tracking-[0.12em] font-medium">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8 px-4 shrink-0">
              <span className="inline-flex items-center gap-2 font-semibold text-white">
                <span
                  className={`w-2 h-2 rounded-full ${
                    clinicStatus === 'open'
                      ? 'bg-emerald-400 animate-pulse'
                      : clinicStatus === 'half-day'
                      ? 'bg-amber-400'
                      : 'bg-rose-400'
                  }`}
                />
                {clinicStatus === 'open'
                  ? 'CLINIC OPEN TODAY'
                  : clinicStatus === 'half-day'
                  ? 'HALF WORKING DAY TODAY'
                  : 'CLINIC CLOSED TODAY'}
              </span>
              <span className="text-[var(--champagne)]">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--champagne)]" />
                Morning: <strong className="text-white font-semibold">{morningHours}</strong>
              </span>
              <span className="text-[var(--champagne)]">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--champagne)]" />
                Evening: <strong className="text-white font-semibold">{eveningHours}</strong>
              </span>
              <span className="text-[var(--champagne)]">•</span>
              <span>Hima Bindu Eye Testing Center &amp; Opticals — Dharmavaram</span>
              {customNotice && (
                <>
                  <span className="text-[var(--champagne)]">•</span>
                  <span className="text-amber-200 font-semibold">{customNotice}</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 1. Minimal Transparent-to-Ivory Navbar */}
      <header
        className={`fixed top-9 left-0 right-0 z-40 transition-all duration-400 ${
          isScrolled
            ? 'bg-[var(--ivory)]/95 backdrop-blur-md border-b border-[var(--line)] text-[var(--ink)]'
            : 'bg-transparent text-white'
        }`}
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-3">
          {/* Highlighted Brand Left */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollTo('hero');
            }}
            className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0 lg:flex-initial group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--navy-deep)] border border-[var(--champagne)]/60 p-1.5 flex items-center justify-center shadow-md group-hover:border-[var(--champagne)] transition shrink-0">
              <img
                src="/hima-logo.png"
                alt="Hima Bindu Eye Testing Center & Opticals"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <span
                className={`block text-base sm:text-xl font-semibold tracking-tight leading-none truncate ${
                  isScrolled ? 'text-[var(--navy-deep)]' : 'text-white'
                }`}
                style={serifStyle}
              >
                Hima Bindu{' '}
                <span className="text-[var(--champagne)]">Opticals</span>
              </span>
              <span
                className={`block text-[8.5px] sm:text-[9px] uppercase tracking-[0.16em] sm:tracking-[0.2em] font-semibold mt-1 truncate ${
                  isScrolled ? 'text-[var(--muted)]' : 'text-sky-100/85'
                }`}
              >
                Eye Testing Center • Dharmavaram
              </span>
            </div>
          </a>

          {/* Spacious Centered Navigation Pill */}
          <nav
            aria-label="Primary Navigation"
            className={`hidden lg:flex items-center gap-1 px-2 py-1 rounded-full border transition-colors ${
              isScrolled
                ? 'bg-white/85 border-[var(--line)] shadow-2xs'
                : 'bg-white/10 backdrop-blur-md border-white/15'
            }`}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] font-medium transition cursor-pointer whitespace-nowrap ${
                  isScrolled
                    ? 'text-[var(--ink)] hover:bg-[var(--sand)] hover:text-[var(--navy)]'
                    : 'text-white/90 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onNavigateToLogin}
              className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] font-medium px-3.5 py-2 rounded-full border transition cursor-pointer whitespace-nowrap ${
                isScrolled
                  ? 'border-[var(--line)] bg-white text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--champagne)]'
                  : 'border-white/25 bg-white/10 text-white/90 hover:bg-white/20 hover:text-white'
              }`}
            >
              <Lock className="w-3 h-3" />
              Staff
            </button>
            <button
              type="button"
              onClick={() => scrollTo('prescription-finder')}
              className="hidden sm:inline-flex items-center justify-center min-h-[38px] px-4.5 py-2 rounded-full bg-[var(--navy)] hover:bg-[var(--navy-deep)] border border-white/20 text-white text-[11px] uppercase tracking-[0.14em] font-semibold shadow-sm transition cursor-pointer whitespace-nowrap"
            >
              Find Rx
            </button>
            <button
              type="button"
              onClick={() => setMobileOverlayOpen(true)}
              aria-label="Open navigation menu"
              className={`lg:hidden w-10 h-10 rounded-full border flex items-center justify-center shadow-md transition cursor-pointer shrink-0 ${
                isScrolled
                  ? 'bg-[var(--navy)] border-[var(--navy)] text-white hover:bg-[var(--navy-deep)]'
                  : 'bg-[var(--navy-deep)]/85 backdrop-blur-md border-white/35 text-white hover:bg-[var(--navy)]'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Overlay Menu */}
      {mobileOverlayOpen && (
        <div className="fixed inset-0 z-50 bg-[var(--navy-deep)] text-white flex flex-col justify-between p-6">
          <div className="flex items-center justify-between">
            <span className="text-xl font-medium" style={serifStyle}>Hima Bindu</span>
            <button
              type="button"
              onClick={() => setMobileOverlayOpen(false)}
              aria-label="Close navigation menu"
              className="p-2.5 border border-white/25 rounded-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-5 my-auto">
            {navItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="text-left text-3xl font-normal flex items-baseline gap-4 text-white/90 hover:text-[var(--champagne)] transition cursor-pointer"
                style={serifStyle}
              >
                <span className="text-xs font-sans text-[var(--champagne)] tracking-widest">0{idx + 1}</span>
                {item.label}
              </button>
            ))}
          </nav>
          <div className="flex flex-wrap gap-3 pt-6 border-t border-white/15">
            <button
              type="button"
              onClick={() => scrollTo('prescription-finder')}
              className="flex-1 min-h-[44px] rounded-full bg-[var(--champagne)] text-[var(--navy-deep)] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
            >
              Find Rx
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOverlayOpen(false);
                onNavigateToLogin();
              }}
              className="px-5 min-h-[44px] rounded-full border border-white/25 text-xs uppercase tracking-[0.16em] cursor-pointer"
            >
              Staff Portal
            </button>
          </div>
        </div>
      )}

      <main>
        {/* 2. CINEMATIC VIDEO HERO */}
        <section
          id="hero"
          className="relative min-h-[90vh] sm:min-h-screen flex flex-col justify-center pb-14 pt-28 px-5 sm:px-8 overflow-hidden bg-[var(--navy-deep)] text-white"
        >
          <img
            src="/eye_testing_bg.png"
            alt="Hima Bindu Eye Testing Center & Opticals boutique interior — Replace with clinic photo if needed"
            className="absolute inset-0 w-full h-full object-cover scale-[1.16] origin-top-left"
          />
          {allowVideo && (
            <video
              ref={videoRef}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/eye_testing_bg.png"
              className="absolute inset-0 w-full h-full object-cover scale-[1.16] origin-top-left will-change-transform transform-gpu"
            >
              <source src="/eye_testing_video.mp4" type="video/mp4" />
            </video>
          )}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(15,31,77,0.55) 0%, rgba(15,31,77,0.68) 55%, rgba(15,31,77,0.92) 100%)',
            }}
          />

          <div className="relative z-10 max-w-[1280px] mx-auto w-full">
            <div className="max-w-3xl space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--champagne)] font-medium">
                Eye Testing Centre &amp; Opticals, Dharmavaram
              </p>
              <h1
                className="font-normal leading-[1.06] tracking-[-0.02em] text-white"
                style={{ ...serifStyle, fontSize: 'clamp(2.6rem, 5.5vw, 5rem)' }}
              >
                Clear Vision, Beautifully Cared For
              </h1>
              <p className="text-base sm:text-lg text-white/85 max-w-xl font-normal leading-relaxed">
                Quiet clinical precision meets curated eyewear in Dharmavaram — computerized eye testing, calm consultations, and crafted spectacles.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => scrollTo('services')}
                  className="min-h-[48px] px-7 rounded-full bg-[var(--navy)] hover:bg-blue-800 border border-white/25 text-white text-xs uppercase tracking-[0.16em] font-medium transition cursor-pointer flex items-center gap-2"
                >
                  Explore Services
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('eyewear')}
                  className="min-h-[48px] px-7 rounded-full bg-transparent hover:bg-white/10 border border-white/45 text-white text-xs uppercase tracking-[0.16em] font-medium transition cursor-pointer"
                >
                  Explore Eyewear
                </button>
              </div>
            </div>
          </div>

          {allowVideo && (
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={isVideoPaused ? 'Play hero video' : 'Pause hero video'}
              className="absolute top-24 right-6 z-20 p-2.5 rounded-full bg-black/35 hover:bg-black/55 border border-white/25 text-white transition cursor-pointer"
            >
              {isVideoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          )}
        </section>

        {/* 3. INTRO / PHILOSOPHY */}
        <section className="py-16 md:py-28 px-5 sm:px-8 border-b border-[var(--line)]">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 reveal-on-scroll">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">
                Our Philosophy
              </p>
              <h2
                className="font-normal leading-[1.15] tracking-[-0.015em] text-[var(--ink)]"
                style={{ ...serifStyle, fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
              >
                An unhurried space where clinical eye care feels calm, personal, and reassuring.
              </h2>
              <p className="text-base text-[var(--muted)] max-w-xl leading-relaxed">
                At Hima Bindu Eye Testing Center &amp; Opticals in Dharmavaram, we believe an eye check-up should never feel rushed. Every visit pairs calibrated computerized diagnostics with attentive guidance for families, children, and seniors.
              </p>
              <p className="text-xs text-[var(--muted)] tracking-wide">మీ కళ్ళ ఆరోగ్యం మా బాధ్యత</p>
            </div>
            <div className="lg:col-span-5 reveal-on-scroll">
              <div className="overflow-hidden rounded-sm border border-[var(--line)]">
                <img
                  src="/clinic_slit_lamp_2.jpg"
                  alt="Calm clinical eye examination room — Replace with clinic photo if needed"
                  loading="lazy"
                    decoding="async"
                  className="w-full h-80 sm:h-96 object-cover hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. COMPREHENSIVE EYE TESTING & OPTICAL CARE (Editorial List 01-06 + Hover Image Preview) */}
        <section id="services" className="scroll-mt-20 py-16 md:py-28 px-5 sm:px-8 bg-[var(--sand)] border-b border-[var(--line)]">
          <div className="max-w-[1280px] mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--line)] reveal-on-scroll">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">01 — Services</p>
                <h2
                  className="font-normal tracking-[-0.015em] text-[var(--ink)] mt-2"
                  style={{ ...serifStyle, fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
                >
                  Comprehensive Eye Testing &amp; Optical Care
                </h2>
              </div>
              <p className="text-sm text-[var(--muted)] max-w-md">
                Hover or focus any service below to preview our Dharmavaram clinic capabilities.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7 divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
                {editorialServices.map((srv, idx) => (
                  <div
                    key={srv.num}
                    onMouseEnter={() => setHoveredServiceIdx(idx)}
                    onFocus={() => setHoveredServiceIdx(idx)}
                    tabIndex={0}
                    className="group py-5 flex items-start justify-between gap-6 cursor-pointer focus:outline-none"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="text-xs font-medium text-[var(--champagne)] tracking-widest">{srv.num}</span>
                      <div>
                        <h3
                          className="text-2xl font-normal text-[var(--ink)] group-hover:text-[var(--navy)] transition-colors"
                          style={serifStyle}
                        >
                          {srv.title}
                        </h3>
                        <p className="text-xs text-[var(--muted)] mt-1 max-w-md">{srv.desc}</p>
                        <p className="text-[11px] text-[var(--muted)]/80 mt-0.5">{srv.te}</p>
                      </div>
                    </div>
                    <a
                      href={`https://wa.me/${CLINIC_PHONE_RAW}?text=${encodeURIComponent(`Hello, I would like to enquire about ${srv.title}.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-[var(--navy)] border-b border-transparent group-hover:border-[var(--champagne)] shrink-0"
                    >
                      Enquire <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>

              {/* Sticky Image Preview on Desktop */}
              <div className="hidden lg:block lg:col-span-5 sticky top-28">
                <div className="overflow-hidden rounded-sm border border-[var(--line)] bg-[var(--ivory)]">
                  <img
                    src={editorialServices[hoveredServiceIdx].image}
                    alt={editorialServices[hoveredServiceIdx].title}
                    className="w-full h-[420px] object-cover transition-opacity duration-300"
                  />
                  <div className="p-4 border-t border-[var(--line)] flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      {editorialServices[hoveredServiceIdx].num} — {editorialServices[hoveredServiceIdx].title}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. EYEWEAR COLLECTION (Asymmetric Masonry Grid) */}
        <section id="eyewear" className="scroll-mt-20 py-16 md:py-28 px-5 sm:px-8 border-b border-[var(--line)]">
          <div className="max-w-[1280px] mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 reveal-on-scroll">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">02 — Eyewear Boutique</p>
                <h2
                  className="font-normal tracking-[-0.015em] text-[var(--ink)] mt-2"
                  style={{ ...serifStyle, fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
                >
                  Optical Collections in Dharmavaram
                </h2>
              </div>
              <p className="text-sm text-[var(--muted)] max-w-md">
                Select any collection to inspect frame silhouettes curated for comfort and clarity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {eyewearMasonry.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => onSelectFrameType(item.id)}
                  className={`group relative overflow-hidden rounded-sm border border-[var(--line)] bg-white text-left cursor-pointer ${item.span}`}
                >
                  <img
                    src={item.image}
                    alt={`${item.title} eyewear at Hima Bindu Opticals Dharmavaram`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: 'linear-gradient(180deg, transparent 40%, rgba(15,31,77,0.85) 100%)' }}
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--champagne)]">{item.sub}</p>
                    <h3 className="text-2xl font-normal mt-1 flex items-center justify-between" style={serifStyle}>
                      {item.title}
                      <ArrowRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 transition-transform" />
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 6. THE EXPERIENCE (4-Step Horizontal Timeline) */}
        <section id="experience" className="scroll-mt-20 py-16 md:py-28 px-5 sm:px-8 bg-[var(--sand)] border-b border-[var(--line)]">
          <div className="max-w-[1280px] mx-auto space-y-14">
            <div className="text-center max-w-xl mx-auto reveal-on-scroll">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">03 — The Experience</p>
              <h2
                className="font-normal tracking-[-0.015em] text-[var(--ink)] mt-2"
                style={{ ...serifStyle, fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
              >
                Four Quiet Steps to Clarity
              </h2>
            </div>

            <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="hidden lg:block absolute top-5 left-[10%] right-[10%] h-px bg-[var(--champagne)]/60" aria-hidden="true" />
              {[
                { step: '01', title: 'Book', desc: 'Reserve a convenient time online or walk in during clinic hours.' },
                { step: '02', title: 'Test', desc: 'Unhurried computerized refraction and clinical power verification.' },
                { step: '03', title: 'Select', desc: 'Choose frames and protective lenses guided by our optician.' },
                { step: '04', title: 'Collect', desc: 'Precision alignment check and ongoing after-sales support.' },
              ].map((item) => (
                <div key={item.step} className="relative z-10 space-y-3 reveal-on-scroll">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--ivory)] border border-[var(--champagne)] text-xs font-medium text-[var(--navy)]">
                    {item.step}
                  </span>
                  <h3 className="text-2xl font-normal text-[var(--ink)]" style={serifStyle}>
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. WHY HIMA BINDU */}
        <section className="py-16 md:py-28 px-5 sm:px-8 border-b border-[var(--line)]">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 reveal-on-scroll">
              <div className="overflow-hidden rounded-sm border border-[var(--line)]">
                <img
                  src="/clinic_interior.jpg"
                  alt="Hima Bindu Opticals interior — Replace with clinic photo if needed"
                  loading="lazy"
                    decoding="async"
                  className="w-full h-[460px] object-cover"
                />
              </div>
            </div>
            <div className="lg:col-span-7 space-y-8 reveal-on-scroll">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">04 — Why Hima Bindu</p>
                <h2
                  className="font-normal tracking-[-0.015em] text-[var(--ink)] mt-2"
                  style={{ ...serifStyle, fontSize: 'clamp(2rem, 3.8vw, 3rem)' }}
                >
                  Clinical Rigour, Boutique Warmth
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  'Calibrated computerized eye testing equipment',
                  'Patient-first, unhurried optometry consultations',
                  'Transparent pricing with no hidden lens charges',
                  'Curated eyewear for children, adults, and seniors',
                  'Prompt delivery on standard single-vision powers',
                  'Complimentary frame alignment & after-sales care',
                ].map((pt, i) => (
                  <div key={pt} className="pt-4 border-t border-[var(--line)]">
                    <span className="text-[10px] text-[var(--champagne)] tracking-widest">0{i + 1}</span>
                    <p className="text-sm font-medium text-[var(--ink)] mt-1">{pt}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 p-6 bg-[var(--sand)] border border-[var(--line)] rounded-sm">
                <div>
                  <p className="text-2xl sm:text-3xl font-normal text-[var(--navy)]" style={serifStyle}>[PLACEHOLDER]</p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--muted)] mt-1">Years Serving</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-normal text-[var(--navy)]" style={serifStyle}>[PLACEHOLDER]</p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--muted)] mt-1">Frame Styles</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-normal text-[var(--navy)]" style={serifStyle}>[PLACEHOLDER]</p>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--muted)] mt-1">Patients Cared For</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. MEET THE OPTOMETRIST */}
        <section id="doctor" className="scroll-mt-20 py-16 md:py-28 px-5 sm:px-8 bg-[var(--sand)] border-b border-[var(--line)]">
          <div className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 reveal-on-scroll">
              <div className="overflow-hidden rounded-sm border border-[var(--line)] bg-white">
                <img
                  src="/doctor_1.jpg"
                  alt="[PLACEHOLDER: Optometrist portrait — Replace with clinic photo]"
                  loading="lazy"
                    decoding="async"
                  className="w-full h-96 object-cover"
                />
              </div>
            </div>
            <div className="md:col-span-7 space-y-5 reveal-on-scroll">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">05 — Chief Optometrist</p>
              <h2 className="text-3xl sm:text-4xl font-normal text-[var(--ink)]" style={serifStyle}>
                M. Nagaraja Achari
              </h2>
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--navy)] font-medium">
                DOA, Ophthalmic Optom • Reg. No. 73/001412
              </p>
              <blockquote className="text-xl sm:text-2xl italic text-[var(--ink)] leading-relaxed pt-2 border-t border-[var(--line)]" style={serifStyle}>
                “Every pair of eyes deserves unhurried attention. Accurate refraction and honest frame advice make all the difference in daily comfort.”
              </blockquote>
            </div>
          </div>
        </section>

        {/* 9. GALLERY WITH LIGHTBOX + PATIENT RX FINDER */}
        <section id="gallery" className="scroll-mt-20 py-16 md:py-28 px-5 sm:px-8 border-b border-[var(--line)]">
          <div className="max-w-[1280px] mx-auto space-y-16">
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 reveal-on-scroll">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">06 — Inside the Clinic</p>
                  <h2 className="text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-2" style={serifStyle}>
                    Clinic &amp; Optical Gallery
                  </h2>
                </div>
                <p className="text-xs text-[var(--muted)]">Click any photograph to view full size.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {galleryItems.map((g) => (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => setLightboxItem(g)}
                    className="group text-left overflow-hidden rounded-sm border border-[var(--line)] bg-white cursor-pointer"
                  >
                    <div className="overflow-hidden h-64">
                      <img
                        src={g.url}
                        alt={g.alt}
                        loading="lazy"
                    decoding="async"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <p className="px-4 py-3 text-xs uppercase tracking-[0.16em] text-[var(--muted)] border-t border-[var(--line)]">
                      {g.caption}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Patient Rx Finder (Preserved Clinic Portal) */}
            <div id="prescription-finder" className="max-w-2xl mx-auto bg-white border border-[var(--line)] rounded-sm p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[var(--navy)]">
                <FileText className="w-4 h-4 text-[var(--champagne)]" />
                <span className="text-xs uppercase tracking-[0.2em] font-semibold">Patient Rx &amp; Spectacles Status</span>
              </div>
              <p className="text-sm text-[var(--muted)]">
                Enter your Patient ID or registered mobile number to view your prescription and delivery status.
              </p>
              <form onSubmit={handlePatientSearch} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Patient ID or Mobile Number..."
                  className="flex-1 min-h-[44px] px-4 border border-[var(--line)] rounded-sm text-sm focus:outline-none focus:border-[var(--champagne)]"
                />
                <button
                  type="submit"
                  disabled={searching}
                  className="min-h-[44px] px-6 rounded-full bg-[var(--navy)] text-white text-xs uppercase tracking-[0.15em] font-medium flex items-center justify-center gap-2 cursor-pointer"
                >
                  {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  Lookup
                </button>
              </form>
              {searchError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  {searchError}
                </div>
              )}
              {searched && searchResults.length > 0 && (
                <div className="space-y-2.5 pt-2 max-h-72 overflow-y-auto">
                  {searchResults.map((rx) => (
                    <button
                      key={rx.prescriptionId}
                      type="button"
                      onClick={() => setSelectedRx(rx)}
                      className="w-full p-4 border border-[var(--line)] hover:border-[var(--champagne)] bg-[var(--ivory)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer rounded-sm transition"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-[var(--ink)]">
                          {rx.patientName}{' '}
                          <span className="font-mono text-xs text-[var(--muted)]">({rx.patientId})</span>
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Date: {rx.date} • Mobile: {rx.mobile}
                        </p>
                        <div className="pt-0.5">
                          {rx.orderStatus === 'Ready' ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold uppercase tracking-wider">
                              Specs Ready
                            </span>
                          ) : rx.orderStatus === 'Crafting' || rx.orderStatus === 'Pending' || rx.frameName || rx.lensType ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold uppercase tracking-wider">
                              Crafting
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-semibold uppercase tracking-wider">
                              Checked
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--navy)] text-white text-xs uppercase tracking-wider font-medium shrink-0 w-fit">
                        <Download className="w-3.5 h-3.5" />
                        View &amp; Download
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 10. TESTIMONIALS (Large Serif Quote Carousel) */}
        <section className="py-16 md:py-28 px-5 sm:px-8 bg-[var(--sand)] border-b border-[var(--line)]">
          <div className="max-w-3xl mx-auto text-center space-y-8 reveal-on-scroll">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">07 — Patient Stories</p>
            <blockquote
              className="text-2xl sm:text-3xl md:text-4xl font-normal text-[var(--ink)] leading-snug"
              style={serifStyle}
            >
              {testimonials[testimonialIdx].quote}
            </blockquote>
            <div>
              <p className="text-sm font-medium text-[var(--ink)]">{testimonials[testimonialIdx].author}</p>
              <p className="text-xs text-[var(--muted)] mt-0.5">{testimonials[testimonialIdx].detail}</p>
            </div>
            <div className="flex items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => setTestimonialIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length)}
                aria-label="Previous review"
                className="w-11 h-11 rounded-full border border-[var(--line)] bg-white flex items-center justify-center hover:border-[var(--champagne)] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Hima+Bindu+Eye+Testing+Center+Opticals+Dharmavaram"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[var(--navy)] border-b border-[var(--champagne)] pb-1"
              >
                Google Reviews <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setTestimonialIdx((prev) => (prev + 1) % testimonials.length)}
                aria-label="Next review"
                className="w-11 h-11 rounded-full border border-[var(--line)] bg-white flex items-center justify-center hover:border-[var(--champagne)] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 11. FAQ (Minimal Accordion with +/-) */}
        <section className="py-16 md:py-28 px-5 sm:px-8 border-b border-[var(--line)]">
          <div className="max-w-3xl mx-auto space-y-10">
            <div className="text-center reveal-on-scroll">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">08 — Questions</p>
              <h2 className="text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-2" style={serifStyle}>
                Frequently Asked
              </h2>
            </div>

            <div className="divide-y divide-[var(--line)] border-t border-b border-[var(--line)]">
              {faqs.map((f, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={f.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full py-5 text-left flex items-center justify-between gap-4 text-base font-medium text-[var(--ink)] cursor-pointer"
                    >
                      <span>{f.q}</span>
                      {isOpen ? <Minus className="w-4 h-4 text-[var(--champagne)] shrink-0" /> : <Plus className="w-4 h-4 text-[var(--champagne)] shrink-0" />}
                    </button>
                    {isOpen && <p className="pb-5 text-sm text-[var(--muted)] leading-relaxed">{f.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 12. VISIT US (Map, Address, Timings, Phone, WhatsApp, Enquiry) */}
        <section id="visit" className="scroll-mt-20 py-16 md:py-28 px-5 sm:px-8 bg-[var(--sand)]">
          <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--champagne)] font-medium">09 — Visit Us</p>
                <h2 className="text-3xl sm:text-4xl font-normal text-[var(--ink)] mt-2" style={serifStyle}>
                  Dharmavaram Clinic &amp; Boutique
                </h2>
                {customNotice && <p className="text-sm text-[var(--muted)] mt-2">{customNotice}</p>}
              </div>

              <div className="bg-[var(--ivory)] border border-[var(--line)] p-6 space-y-4 rounded-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[var(--champagne)] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Address</p>
                    <p className="text-sm text-[var(--ink)] mt-0.5">[PLACEHOLDER: Street &amp; Landmark], Dharmavaram, Andhra Pradesh 515671</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[var(--champagne)] shrink-0 mt-1" />
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">Hours (Mon – Sat)</p>
                    <p className="text-sm text-[var(--ink)] mt-0.5">Morning: {morningHours} • Evening: {eveningHours}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={`tel:+${CLINIC_PHONE_RAW}`}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[var(--cta)] text-white text-xs uppercase tracking-[0.15em] font-medium"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call {CLINIC_PHONE_DISPLAY}
                  </a>
                  <a
                    href={CLINIC_WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full bg-[var(--cta)] text-white text-xs uppercase tracking-[0.15em] font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp Us
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[340px] border border-[var(--line)] rounded-sm overflow-hidden bg-white">
                <iframe
                  title="Hima Bindu Eye Testing Center & Opticals Dharmavaram Map"
                  src="https://www.google.com/maps?q=Dharmavaram,Andhra+Pradesh&output=embed"
                  className="w-full h-full min-h-[340px] border-0"
                  loading="lazy"
                    decoding="async"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 13. DEEP NAVY FOOTER WITH CHAMPAGNE DIVIDER */}
      <footer className="bg-[var(--navy-deep)] text-white/80 py-16 px-5 sm:px-8">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-[var(--champagne)]/35">
            <div className="space-y-3">
              <span className="text-2xl text-white font-normal block" style={serifStyle}>
                Hima Bindu
              </span>
              <p className="text-xs text-white/65 leading-relaxed">
                Eye Testing Center &amp; Opticals, Dharmavaram. Calm, computerized eye care and curated spectacles.
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--champagne)] mb-3">Navigation</p>
              <ul className="space-y-2 text-xs">
                {navItems.map((n) => (
                  <li key={n.id}>
                    <button type="button" onClick={() => scrollTo(n.id)} className="hover:text-white transition cursor-pointer">
                      {n.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--champagne)] mb-3">Services</p>
              <ul className="space-y-2 text-xs">
                {editorialServices.map((s) => (
                  <li key={s.num}>{s.title}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-2 text-xs">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--champagne)] mb-3">Contact</p>
              <p>Dharmavaram, Andhra Pradesh 515671</p>
              <p>
                <a href={`tel:+${CLINIC_PHONE_RAW}`} className="text-white hover:text-[var(--champagne)]">
                  {CLINIC_PHONE_DISPLAY}
                </a>
              </p>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/55">
            <p>© {new Date().getFullYear()} Hima Bindu Eye Testing Center &amp; Opticals.</p>
            <p>Developed by Shaivika Groups</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp & Call Buttons (Mobile) */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2.5 md:hidden">
        <a
          href={CLINIC_WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Clinic"
          className="w-12 h-12 rounded-full bg-[var(--cta)] text-white shadow-lg flex items-center justify-center"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <a
          href={`tel:+${CLINIC_PHONE_RAW}`}
          aria-label="Call Clinic"
          className="w-12 h-12 rounded-full bg-[var(--cta)] text-white shadow-lg flex items-center justify-center"
        >
          <Phone className="w-5 h-5" />
        </a>
      </div>

      {/* Gallery Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div className="max-w-3xl w-full bg-[var(--ivory)] rounded-sm overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--line)]">
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--ink)]">{lightboxItem.caption}</span>
              <button type="button" onClick={() => setLightboxItem(null)} aria-label="Close lightbox" className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <img src={lightboxItem.url} alt={lightboxItem.alt} className="w-full max-h-[75vh] object-contain bg-black" />
          </div>
        </div>
      )}

      {/* Patient Rx Modal */}
      {selectedRx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-white rounded-sm shadow-2xl border border-[var(--line)] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="bg-[var(--navy-deep)] text-white px-5 py-4 flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.18em]">
                Clinical Prescription • {selectedRx.prescriptionId}
              </span>
              <button type="button" onClick={() => setSelectedRx(null)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto">
              <Suspense
                fallback={
                  <div className="py-12 text-center text-xs text-[var(--muted)]">
                    Loading prescription preview...
                  </div>
                }
              >
                <LazyPrescriptionPDFViewerPanel prescription={selectedRx} hideWhatsApp={true} />
              </Suspense>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
