import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { usePrefersReducedMotion } from '@/hooks/useInView';
import { useT } from '@/i18n/LanguageProvider';
import delivered from '@/assets/real-estate-reel/delivered-houses.mp4.asset.json';
import deliveredPoster from '@/assets/real-estate-reel/delivered-houses-poster.webp.asset.json';
import siteWork from '@/assets/real-estate-reel/site-work.mp4.asset.json';
import sitePoster from '@/assets/real-estate-reel/site-work-poster.webp.asset.json';
import earthworks from '@/assets/real-estate-reel/structural-work.mp4.asset.json';
import earthworksPoster from '@/assets/real-estate-reel/structural-work-poster.webp.asset.json';
import team from '@/assets/real-estate-reel/site-team.webp.asset.json';
import detail from '@/assets/real-estate-reel/structural-detail.webp.asset.json';
import overview from '@/assets/real-estate-reel/site-overview.webp.asset.json';
import structure from '@/assets/real-estate-reel/building-structure.webp.asset.json';
import interior from '@/assets/real-estate-reel/completed-interior.webp.asset.json';

const media = [
  { title: 'Completed homes', label: 'Delivery archive', image: deliveredPoster.url, video: delivered.url },
  { title: 'Concrete & reinforcement', label: 'Construction archive · 2023', image: sitePoster.url, video: siteWork.url },
  { title: 'On-site expertise', label: 'Construction archive · 2023', image: team.url },
  { title: 'Finished interiors', label: 'Delivery archive', image: interior.url },
  { title: 'From the ground up', label: 'Construction archive · 2023', image: earthworksPoster.url, video: earthworks.url },
  { title: 'Structural experience', label: 'Construction archive · 2024', image: structure.url },
  { title: 'Attention to detail', label: 'Construction archive', image: detail.url },
  { title: 'Building foundations', label: 'Construction archive', image: overview.url },
];
type ReelMedia = { title: string; label: string; image: string; video?: string };

function ReelCard({ item, root, playing, onOpen, duplicate }: {
  item: ReelMedia; root: React.RefObject<HTMLDivElement>; playing: boolean; onOpen: () => void; duplicate: boolean;
}) {
  const t = useT();
  const card = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setLoaded(true);
    }, { root: root.current, threshold: 0.05 });
    if (card.current) observer.observe(card.current);
    return () => observer.disconnect();
  }, [root]);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (visible && playing) void el.play().catch(() => undefined);
    else el.pause();
  }, [visible, playing, loaded]);
  return <button ref={card} type="button" tabIndex={duplicate ? -1 : 0} onClick={onOpen}
    aria-label={`${t('View media')}: ${t(item.title)}`}
    className="group relative w-52 sm:w-64 shrink-0 text-left border border-border bg-card active:scale-[0.98] transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2">
    <div className="relative aspect-[3/4] overflow-hidden bg-muted">
      <img src={item.image} alt={t(item.title)} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      {item.video && loaded && <video ref={video} src={item.video} poster={item.image} muted loop playsInline preload="none"
        aria-hidden="true" className="absolute inset-0 h-full w-full object-cover" />}
      <span className="absolute top-3 left-3 px-2 py-1 bg-background/90 text-foreground font-inter text-[10px] uppercase tracking-widest flex items-center gap-1.5">
        {item.video && <Play size={10} aria-hidden="true" />}{t(item.video ? 'Film' : 'Photo')}
      </span>
      <span className="absolute bottom-3 right-3 bg-background/90 text-foreground p-2" aria-hidden="true"><ArrowUpRight size={16} /></span>
    </div>
    <div className="p-4">
      <p className="font-inter text-[10px] uppercase tracking-wider text-primary mb-2">{t(item.label)}</p>
      <h4 className="font-marcellus text-lg text-foreground">{t(item.title)}</h4>
    </div>
  </button>;
}

export default function RealEstateDeliveryReel() {
  const t = useT();
  const reduced = usePrefersReducedMotion();
  const viewport = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [selected, setSelected] = useState<number | null>(null);
  const playing = onScreen && pageVisible && !paused && !reduced && selected === null;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    if (viewport.current) observer.observe(viewport.current);
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  useEffect(() => {
    if (!playing || interacting) return;
    const el = viewport.current;
    if (!el) return;
    let frame = 0;
    let last = performance.now();
    let position = el.scrollLeft;
    const tick = (now: number) => {
      position += Math.min(now - last, 50) * 0.028;
      const width = el.scrollWidth / 2;
      if (position >= width) position -= width;
      el.scrollLeft = position;
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, interacting]);

  const browse = (direction: number) => {
    setPaused(true);
    viewport.current?.scrollBy({ left: direction * (window.innerWidth < 640 ? 224 : 272), behavior: reduced ? 'instant' : 'smooth' });
  };
  const item = selected === null ? null : media[selected];
  return <div className="mb-12 border-y border-border py-7 sm:py-9" role="region" aria-label={t('Construction heritage & delivery track record')}>
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-6">
      <div className="max-w-2xl">
        <p className="font-inter text-[10px] sm:text-xs uppercase tracking-[0.18em] text-primary mb-3">{t('Construction heritage & delivery track record')}</p>
        <h3 className="font-marcellus text-2xl sm:text-3xl text-foreground mb-3">{t('Proven execution. Built on experience.')}</h3>
        <p className="font-inter text-sm text-muted-foreground leading-relaxed">{t('A quiet look behind our completed projects — the people, the construction expertise, and the attention to detail behind every handover. Bella Riverside is completed; this archive reflects the experience that brought us here.')}</p>
      </div>
      <div className="flex gap-2 shrink-0">
        <Button variant="outline" size="icon" className="rounded-none active:scale-95" aria-label={t('Previous media')} onClick={() => browse(-1)}><ChevronLeft /></Button>
        <Button variant="outline" size="icon" className="rounded-none active:scale-95" aria-label={t('Next media')} onClick={() => browse(1)}><ChevronRight /></Button>
        {!reduced && <Button variant="outline" size="icon" className="rounded-none active:scale-95" aria-label={t(paused ? 'Play delivery reel' : 'Pause delivery reel')} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>}
      </div>
    </div>
    <div ref={viewport} data-testid="delivery-reel" className="overflow-x-auto overscroll-x-contain py-1" style={{ scrollbarWidth: 'none' }}
      onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onTouchStart={() => setPaused(true)} onWheel={() => setPaused(true)}
      onFocusCapture={() => setInteracting(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }}>
      <div className="flex w-max">
        {(reduced ? [0] : [0, 1]).map(copy => <div key={copy} aria-hidden={copy === 1 || undefined} className="flex gap-4 pr-4">
          {media.map((entry, index) => <ReelCard key={entry.title} item={entry} root={viewport} playing={playing} duplicate={copy === 1} onOpen={() => setSelected(index)} />)}
        </div>)}
      </div>
    </div>
    <p className="font-inter text-xs text-muted-foreground mt-4">{t('Real footage from our team. Tap any image or film to take a closer look.')}</p>
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}>
      {item && <DialogContent className="max-w-4xl w-[calc(100%-2rem)] rounded-none sm:rounded-none p-5 sm:p-8 max-h-[90dvh] overflow-y-auto">
        <DialogTitle className="font-marcellus text-2xl pr-6">{t(item.title)}</DialogTitle>
        <DialogDescription className="font-inter">{t(item.label)}</DialogDescription>
        {item.video ? <video key={item.video} src={item.video} poster={item.image} controls autoPlay muted playsInline className="w-full max-h-[60dvh] bg-muted object-contain" />
          : <img src={item.image} alt={t(item.title)} className="w-full max-h-[60dvh] object-contain bg-muted" />}
        <div className="flex justify-between gap-4">
          <Button variant="outline" className="rounded-none" onClick={() => setSelected((selected! + media.length - 1) % media.length)}><ChevronLeft />{t('Previous media')}</Button>
          <Button variant="outline" className="rounded-none" onClick={() => setSelected((selected! + 1) % media.length)}>{t('Next media')}<ChevronRight /></Button>
        </div>
      </DialogContent>}
    </Dialog>
  </div>;
}