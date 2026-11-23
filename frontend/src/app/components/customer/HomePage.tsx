import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { PromoPopup } from './Promopopup ';
import { ProductSection } from '../../components/Productssection';

// Demo images and catalogue remain unchanged.
const DEMO_SLIDES = [
  {
    id: 'demo-slide-1',
    image: 'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=1600&q=85',
    title: 'Discover Beautiful Gold & Silver Jewellery',
    subtitle: 'Explore timeless jewellery designs in gold and silver.',
    cta: 'Explore Jewellery',
  },
  {
    id: 'demo-slide-2',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1600&q=85',
    title: 'Elegant Designs for Every Occasion',
    subtitle: 'Rings, necklaces, bangles, bracelets and more.',
    cta: 'View Collection',
  },
  {
    id: 'demo-slide-3',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600&q=85',
    title: 'Find Your Next Favourite Piece',
    subtitle: 'Browse 40 sample Gold and Silver jewellery products.',
    cta: 'Browse Products',
  },
];

const METAL_RATES_API = 'https://suvarnagold-16e5.vercel.app/api/rates';
const RATES_REFRESH_MS = 5 * 60 * 1000;

type RateValue = string | number | null | undefined;

interface MetalRates {
  gold24?: RateValue;
  gold22?: RateValue;
  gold18?: RateValue;
  silver?: RateValue;
  source?: string;
  updatedAt?: string;
  cached?: boolean;
}

const RATE_ITEMS: Array<{ label: string; key: 'gold24' | 'gold22' | 'gold18' | 'silver' }> = [
  { label: 'Gold 24K', key: 'gold24' },
  { label: 'Gold 22K', key: 'gold22' },
  { label: 'Gold 18K', key: 'gold18' },
  { label: 'Silver', key: 'silver' },
];

function displayRate(value: RateValue): string {
  if (value === undefined || value === null || value === '') return '—';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? `₹${value.toLocaleString('en-IN')}` : '—';
  }
  const formatted = value.trim();
  if (!formatted) return '—';
  // Preserve already-formatted values, e.g. "₹11,000" or "11,000 / gram".
  if (/[^\d.,\s]/.test(formatted)) return formatted;
  const numberValue = Number(formatted.replace(/,/g, ''));
  return Number.isFinite(numberValue)
    ? `₹${numberValue.toLocaleString('en-IN')}`
    : formatted;
}

export function HomePage() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [metalRates, setMetalRates] = useState<MetalRates | null>(null);
  const [isLoadingRates, setIsLoadingRates] = useState(true);
  const [ratesError, setRatesError] = useState(false);

  // Real-time API: fetch once on mount, then refresh every five minutes.
  useEffect(() => {
    let active = true;
    let controller: AbortController | null = null;

    async function fetchMetalRates() {
      controller?.abort();
      const currentController = new AbortController();
      controller = currentController;

      try {
        const response = await fetch(METAL_RATES_API, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: currentController.signal,
        });
        if (!response.ok) throw new Error(`Rates API returned ${response.status}`);

        const data: MetalRates = await response.json();
        if (!data || typeof data !== 'object' ||
            RATE_ITEMS.every(({ key }) => data[key] == null)) {
          throw new Error('Rates API returned no recognised metal-rate fields');
        }

        if (active && !currentController.signal.aborted) {
          setMetalRates(data);
          setRatesError(false);
        }
      } catch (error) {
        if (active && !currentController.signal.aborted) {
          console.error('[METAL RATES] Unable to fetch live rates:', error);
          setRatesError(true);
        }
      } finally {
        if (active && !currentController.signal.aborted) {
          setIsLoadingRates(false);
        }
      }
    }

    void fetchMetalRates();
    const refreshTimer = window.setInterval(() => void fetchMetalRates(), RATES_REFRESH_MS);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      controller?.abort();
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((index) => (index + 1) % DEMO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const slide = DEMO_SLIDES[heroIndex];
  const scrollToProducts = () => {
    document.getElementById('home-products')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f9f7ee]" style={{ fontFamily: 'var(--font-family-sans)' }}>
      <PromoPopup
        imageUrl="/images/gift-box.jpg"
        eyebrow="FREE"
        title="GIFT BOX"
        subtitle="Shop For ₹1200+ and Get"
        highlightedText="FREE Gift Box"
        note="Demo Offer — Worth ₹299"
        ctaText="Shop Now"
        ctaLink="/products"
      />

      {/* REAL-TIME METAL RATES */}
      <div className="sticky top-[75px] z-[40] w-full border-b border-[#d6b85f]/30 bg-[#04091e]/95 shadow-md backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3 py-2.5 sm:justify-center sm:gap-3 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="shrink-0 pr-1 sm:pr-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#d6b85f]">
              {ratesError ? 'Metal Rates' : 'Live Metal Rates'}
            </p>
            <p className="mt-0.5 text-[10px] text-white/50">Per gram</p>
          </div>

          {RATE_ITEMS.map(({ label, key }) => (
            <div
              key={key}
              className="flex min-w-[112px] shrink-0 items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 sm:min-w-[126px]"
            >
              <span className="whitespace-nowrap text-[10px] font-medium text-white/65 sm:text-xs">{label}</span>
              <span className="whitespace-nowrap text-xs font-bold text-[#f4d675] sm:text-sm">
                {isLoadingRates && !metalRates ? 'Loading…' : displayRate(metalRates?.[key])}
              </span>
            </div>
          ))}
        </div>
        {ratesError && (
          <p className="px-3 pb-1 text-center text-[10px] text-amber-200">
            Unable to refresh rates. {metalRates ? 'Showing last fetched rates.' : 'Please try again later.'}
          </p>
        )}
      </div>

      {/* Demo hero slider */}
      <div className="group relative h-[230px] overflow-hidden bg-[#04091e] xs:h-[260px] sm:h-[330px] md:h-[430px] lg:h-[520px] xl:h-[560px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            <img src={slide.image} alt={slide.title} className="h-full w-full object-cover object-center" draggable={false} />
            <div className="absolute inset-0 bg-gradient-to-r from-[#04091e]/90 via-[#04091e]/55 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 md:px-12 lg:px-16">
                <motion.div
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.16, duration: 0.55 }}
                  className="flex max-w-[82%] flex-col gap-3 sm:max-w-md md:max-w-lg md:gap-4"
                >
                  <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl lg:text-[44px]">
                    {slide.title}
                  </h1>
                  <p className="line-clamp-2 text-xs text-white/90 sm:text-sm md:text-base lg:text-lg">
                    {slide.subtitle}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={scrollToProducts}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#04091e] transition-colors hover:bg-gray-100 sm:px-6 sm:py-3 sm:text-sm"
                    >
                      {slide.cta} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setHeroIndex((index) => (index - 1 + DEMO_SLIDES.length) % DEMO_SLIDES.length)}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md hover:bg-black/60 md:left-8"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setHeroIndex((index) => (index + 1) % DEMO_SLIDES.length)}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md hover:bg-black/60 md:right-8"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/30 px-3 py-2 backdrop-blur-sm">
          {DEMO_SLIDES.map((item, index) => (
            <button
              type="button"
              key={item.id}
              onClick={() => setHeroIndex(index)}
              aria-label={`Show slide ${index + 1}`}
              className={`h-2 rounded-full transition-all ${index === heroIndex ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'}`}
            />
          ))}
        </div>
      </div>

      {/* The existing ProductSection supplies its own 40 dummy products and enquiry popup. */}
      <div id="home-products">
        <ProductSection />
      </div>
    </div>
  );
}

export default HomePage;
