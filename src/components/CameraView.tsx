import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  Camera,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  LayoutGrid,
  Music,
  RefreshCw,
  Sparkles,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { CAMERA_FILTERS, CameraFilter } from '../data/vybeData';

export interface CapturedMoment {
  id: string;
  dataUrl: string;
  filterName: string;
  timestamp: string;
  prompt?: string;
}

interface CameraViewProps {
  onBack: () => void;
  challengePrompt?: string;
  capturedMoments: CapturedMoment[];
  onCaptureMoment: (moment: CapturedMoment) => void;
}

type CameraMode = 'Capture' | 'Filters' | 'Create';

const SCENE_BACKDROPS = [
  { id: 'sunset', label: 'Sunset Ridge', src: '/images/camera-sunset.jpg' },
  { id: 'campus', label: 'Campus Dusk', src: '/images/campus-vibes.jpg' },
  { id: 'mountain', label: 'Mountain Pass', src: '/images/roadtrip-reels.jpg' },
];

const MUSIC_TRACKS = [
  'Off',
  'Iridescent Dusk — Lo-fi',
  'Prism Rain — Ambient',
  'Campus Golden Hour',
];

export const CameraView: React.FC<CameraViewProps> = ({
  onBack,
  challengePrompt,
  capturedMoments,
  onCaptureMoment,
}) => {
  const [flashMode, setFlashMode] = useState<'auto' | 'on' | 'off'>('auto');
  const [bubblesEnabled, setBubblesEnabled] = useState(true);
  const [gridEnabled, setGridEnabled] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState<0 | 3 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [musicIndex, setMusicIndex] = useState(0);
  const [showMusicPill, setShowMusicPill] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [useLiveWebcam, setUseLiveWebcam] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<CameraFilter>(CAMERA_FILTERS[0]);
  const [cameraMode, setCameraMode] = useState<CameraMode>('Capture');
  const [filterIntensity, setFilterIntensity] = useState<number>(0.85);
  const [createCaption, setCreateCaption] = useState<string>(challengePrompt || '');
  const [isFlashing, setIsFlashing] = useState(false);
  const [captureToast, setCaptureToast] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (!useLiveWebcam) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      return;
    }

    let cancelled = false;
    setWebcamError(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setWebcamError('Live camera unavailable in this browser; using Sunset Ridge scene.');
      setUseLiveWebcam(false);
      return;
    }

    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((stream) => {
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWebcamError('Camera permission declined; previewing Sunset Ridge.');
          setUseLiveWebcam(false);
        }
      });

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [useLiveWebcam]);

  const drawBubblesAndFinish = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Apply subtle color-grade tint matching selectedFilter
    if (!selectedFilter.isNone) {
      ctx.save();
      ctx.globalAlpha = 0.22 * filterIntensity;
      const tint = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      if (selectedFilter.id === 'sunset') {
        tint.addColorStop(0, '#FFB6D5');
        tint.addColorStop(1, '#F8F0A0');
      } else if (selectedFilter.id === 'alpine') {
        tint.addColorStop(0, '#9BE7FF');
        tint.addColorStop(1, 'transparent');
      } else if (selectedFilter.id === 'golden') {
        tint.addColorStop(0, '#F8F0A0');
        tint.addColorStop(1, '#FFB6D5');
      } else if (selectedFilter.id === 'nebula') {
        tint.addColorStop(0, '#C8A9FF');
        tint.addColorStop(1, '#FFB6D5');
      } else {
        tint.addColorStop(0, '#9BE7FF');
        tint.addColorStop(0.5, '#C8A9FF');
        tint.addColorStop(1, '#FFB6D5');
      }
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    if (bubblesEnabled) {
      ctx.filter = 'none';
      const bubbles = [
        { x: 460, y: 240, r: 62 },
        { x: 185, y: 290, r: 34 },
        { x: 25, y: 520, r: 120 },
        { x: 705, y: 660, r: 118 },
      ];
      bubbles.forEach((b) => {
        const g = ctx.createRadialGradient(
          b.x - b.r * 0.35,
          b.y - b.r * 0.35,
          b.r * 0.08,
          b.x,
          b.y,
          b.r
        );
        g.addColorStop(0, 'rgba(255,255,255,0.45)');
        g.addColorStop(0.5, 'rgba(155,231,255,0.12)');
        g.addColorStop(0.85, 'rgba(255,182,213,0.22)');
        g.addColorStop(1, 'rgba(248,240,160,0.32)');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.stroke();
      });
    }

    finishSave(canvas.toDataURL('image/jpeg', 0.9));
  };

  const executeCapture = () => {
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 220);

    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.filter = selectedFilter.cssFilter === 'none' ? 'none' : selectedFilter.cssFilter;
      if (useLiveWebcam && videoRef.current && videoRef.current.readyState >= 2) {
        const vw = videoRef.current.videoWidth || canvas.width;
        const vh = videoRef.current.videoHeight || canvas.height;
        const scale = Math.max(canvas.width / vw, canvas.height / vh);
        const w = vw * scale;
        const h = vh * scale;
        ctx.drawImage(videoRef.current, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
        drawBubblesAndFinish(ctx, canvas);
      } else {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
          const w = img.width * scale;
          const h = img.height * scale;
          ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
          drawBubblesAndFinish(ctx, canvas);
        };
        img.src = SCENE_BACKDROPS[sceneIndex].src;
      }
    }
  };

  const finishSave = (dataUrl: string) => {
    onCaptureMoment({
      id: `cap-${Date.now()}`,
      dataUrl,
      filterName: selectedFilter.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      prompt: createCaption.trim() || challengePrompt,
    });
    setCaptureToast(true);
    setTimeout(() => setCaptureToast(false), 2000);
  };

  const handleShutter = () => {
    if (countdown !== null) return;
    if (timerSeconds === 0) {
      executeCapture();
      return;
    }
    let remaining = timerSeconds;
    setCountdown(remaining);
    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(interval);
        setCountdown(null);
        executeCapture();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const cycleFlash = () => {
    setFlashMode((m) => (m === 'auto' ? 'on' : m === 'on' ? 'off' : 'auto'));
  };

  const cycleTimer = () => {
    setTimerSeconds((t) => (t === 0 ? 3 : t === 3 ? 10 : 0));
  };

  const handleFlip = () => {
    if (useLiveWebcam) {
      setUseLiveWebcam(false);
      setSceneIndex(0);
    } else {
      setSceneIndex((idx) => (idx + 1) % SCENE_BACKDROPS.length);
    }
  };

  const latestThumb = capturedMoments[0]?.dataUrl || '/images/roadtrip-reels.jpg';

  return (
    <div className="fixed inset-0 z-50 bg-[#0D0F14] flex items-center justify-center sm:p-4">
      {/* Centered 9:16 Iridescent Camera Frame on Desktop, Full-bleed on Mobile */}
      <div className="relative w-full h-full sm:w-[420px] sm:h-[min(850px,94vh)] sm:rounded-[38px] overflow-hidden bg-[#111318] sm:vybe-camera-bezel shadow-[0_28px_80px_rgba(0,0,0,0.9)] select-none">
        {/* VIEWFINDER MEDIA */}
        {useLiveWebcam ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              filter: selectedFilter.cssFilter,
            }}
          />
        ) : (
          <img
            src={SCENE_BACKDROPS[sceneIndex].src}
            alt={SCENE_BACKDROPS[sceneIndex].label}
            className="absolute inset-0 w-full h-full object-cover transition-all duration-300"
            style={{
              filter: selectedFilter.cssFilter,
            }}
          />
        )}

        {/* Filter color grade atmospheric overlay */}
        {selectedFilter.overlayGradient !== 'none' && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              background: selectedFilter.overlayGradient,
              opacity: filterIntensity,
            }}
          />
        )}

        {/* Subtle bottom dark gradient for controls legibility */}
        <div
          className="absolute inset-x-0 bottom-0 h-[44%] pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(17,19,24,0.42) 55%, rgba(17,19,24,0.88) 100%)',
          }}
        />

        {/* FLOATING REALISTIC IRIDESCENT SOAP BUBBLES (Matching Image 3) */}
        {bubblesEnabled && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {/* Upper-right medium iridescent bubble */}
            <div className="soap-bubble animate-bubble-slow absolute top-[14%] right-[24%] w-20 h-20 opacity-90" />
            {/* Upper-left small bubble */}
            <div className="soap-bubble animate-bubble-alt absolute top-[21%] left-[19%] w-12 h-12 opacity-85" />
            {/* Tiny center bubble */}
            <div className="soap-bubble animate-bubble-slow absolute top-[32%] left-[53%] w-4 h-4 opacity-80" />
            {/* Large cropped bubble on left edge */}
            <div className="soap-bubble animate-bubble-alt absolute top-[26%] -left-16 w-44 h-44 opacity-90" />
            {/* Large cropped bubble on right edge */}
            <div className="soap-bubble animate-bubble-slow absolute top-[41%] -right-14 w-44 h-44 opacity-90" />
            {/* Lower-left soft edge bubble */}
            <div className="soap-bubble animate-bubble-alt absolute bottom-[8%] -left-12 w-32 h-32 opacity-65" />
          </div>
        )}

        {/* Rule of Thirds Grid Overlay */}
        {gridEnabled && (
          <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="border border-white/15" />
            ))}
          </div>
        )}

        {/* Shutter Flash */}
        {isFlashing && <div className="absolute inset-0 z-40 bg-white/80 pointer-events-none" />}

        {/* Countdown Overlay */}
        {countdown !== null && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#111318]/25 backdrop-blur-[2px]">
            <span className="font-display text-7xl font-bold text-[#F5F4F2] drop-shadow-2xl animate-pulse">
              {countdown}
            </span>
          </div>
        )}

        {/* TOP BAR: Flash (Left), Back/Challenge Pill (Center), Sparkles (Right) */}
        <div className="relative z-20 px-4 pt-4 sm:pt-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to Home"
              className="w-10 h-10 rounded-full bg-[#181B24]/45 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#F5F4F2] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={cycleFlash}
              aria-label={`Flash mode: ${flashMode}`}
              className="relative w-10 h-10 rounded-full bg-[#181B24]/45 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#F5F4F2] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Zap
                className={`w-[18px] h-[18px] ${
                  flashMode === 'on'
                    ? 'text-[#F8F0A0] fill-[#F8F0A0]'
                    : flashMode === 'off'
                      ? 'text-[#F5F4F2]/45'
                      : 'text-[#F5F4F2] fill-[#F5F4F2]'
                }`}
              />
              <span className="sr-only">{flashMode}</span>
            </button>
          </div>

          {challengePrompt && (
            <div className="px-3 py-1 rounded-full bg-[#181B24]/55 backdrop-blur-md border border-white/20 text-[11px] font-medium text-[#F8F0A0] truncate max-w-[165px]">
              {challengePrompt}
            </div>
          )}

          <button
            type="button"
            onClick={() => setBubblesEnabled((b) => !b)}
            aria-label="Toggle Iridescent Bubble Effects"
            className={`w-10 h-10 rounded-full backdrop-blur-md border flex items-center justify-center transition-all cursor-pointer ${
              bubblesEnabled
                ? 'bg-[#181B24]/50 border-white/35 text-[#F5F4F2]'
                : 'bg-[#181B24]/35 border-white/15 text-[#F5F4F2]/50'
            }`}
          >
            <Sparkles className="w-[18px] h-[18px]" />
          </button>
        </div>

        {/* RIGHT VERTICAL GLASS PILL TOOLBAR (Matching Image 3) */}
        <div className="absolute right-4 top-20 z-20 flex flex-col items-end gap-2">
          <div className="rounded-full bg-[#1B1E28]/55 backdrop-blur-xl border border-white/15 py-3 px-2 flex flex-col items-center gap-4 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setMusicIndex((m) => (m + 1) % MUSIC_TRACKS.length);
                setShowMusicPill(true);
                setTimeout(() => setShowMusicPill(false), 2400);
              }}
              aria-label="Select background sound"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                musicIndex > 0 ? 'text-[#9BE7FF]' : 'text-[#F5F4F2]'
              }`}
            >
              <Music className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={cycleTimer}
              aria-label={`Self timer: ${timerSeconds}s`}
              className={`relative w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                timerSeconds > 0 ? 'text-[#F8F0A0]' : 'text-[#F5F4F2]'
              }`}
            >
              <Clock className="w-[18px] h-[18px]" />
              {timerSeconds > 0 && (
                <span className="absolute -bottom-1 -right-1 text-[9px] font-bold bg-[#111318] text-[#F8F0A0] px-1 rounded-full">
                  {timerSeconds}s
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setGridEnabled((g) => !g)}
              aria-label="Toggle layout grid"
              className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                gridEnabled ? 'text-[#FFB6D5]' : 'text-[#F5F4F2]'
              }`}
            >
              <LayoutGrid className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setToolbarExpanded((e) => !e)}
              aria-label="More camera tools"
              className="w-7 h-7 rounded-full flex items-center justify-center text-[#F5F4F2]/90 cursor-pointer"
            >
              {toolbarExpanded ? (
                <ChevronUp className="w-[18px] h-[18px]" />
              ) : (
                <ChevronDown className="w-[18px] h-[18px]" />
              )}
            </button>

            {toolbarExpanded && (
              <button
                type="button"
                onClick={() => setUseLiveWebcam((w) => !w)}
                title="Toggle Live Device Camera"
                aria-label="Toggle Live Device Camera"
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  useLiveWebcam ? 'text-[#9BE7FF]' : 'text-[#F5F4F2]/85'
                }`}
              >
                <Video className="w-[17px] h-[17px]" />
              </button>
            )}
          </div>

          {showMusicPill && (
            <div className="px-3 py-1.5 rounded-full vybe-glass text-[11px] font-medium text-[#F5F4F2] whitespace-nowrap">
              ♪ {MUSIC_TRACKS[musicIndex]}
            </div>
          )}

          {webcamError && (
            <div className="max-w-[210px] px-3 py-1.5 rounded-xl vybe-glass text-[11px] text-[#F8F0A0]">
              {webcamError}
            </div>
          )}
        </div>

        {/* Capture Saved Toast */}
        {captureToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-full vybe-glass text-xs font-semibold text-[#9BE7FF] whitespace-nowrap shadow-lg">
            Saved to Moments ✓
          </div>
        )}

        {/* BOTTOM CAPTURE CONTROLS & FILTER STRIP (Matching Image 3) */}
        <div className="absolute bottom-0 inset-x-0 z-20 px-4 pb-4 space-y-3.5">
          {cameraMode === 'Filters' && (
            <div className="mx-auto max-w-[300px] px-3.5 py-2 rounded-2xl vybe-glass flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold text-[#F5F4F2] truncate">
                {selectedFilter.name}
              </span>
              <div className="flex items-center gap-1.5">
                {[0.45, 0.85, 1].map((level, i) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setFilterIntensity(level)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold cursor-pointer ${
                      filterIntensity === level
                        ? 'iridescent-pill-active text-[#111318]'
                        : 'bg-white/10 text-[#F5F4F2]/75'
                    }`}
                  >
                    {i === 0 ? 'Soft' : i === 1 ? 'Balanced' : 'Vivid'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {cameraMode === 'Create' && (
            <div className="mx-auto max-w-[320px] px-3.5 py-2 rounded-2xl vybe-glass space-y-1.5">
              <div className="flex items-center justify-between text-[10px] text-[#9BE7FF] font-semibold uppercase tracking-wider">
                <span>Story Tag</span>
                <span>{SCENE_BACKDROPS[sceneIndex].label}</span>
              </div>
              <input
                type="text"
                value={createCaption}
                onChange={(e) => setCreateCaption(e.target.value)}
                placeholder="Add a mood tag (e.g. Golden Hour)..."
                className="w-full bg-white/[0.08] border border-white/15 rounded-full px-3 py-1 text-xs text-[#F5F4F2] placeholder:text-[#F5F4F2]/45 focus:outline-none"
              />
            </div>
          )}

          {/* Gallery Thumb + Iridescent Shutter + Flip Button */}
          <div className="flex items-center justify-around px-3">
            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              aria-label="Open Captured Moments Gallery"
              className="w-11 h-11 rounded-xl border-2 border-white/85 overflow-hidden shadow-lg transition-transform hover:scale-105 cursor-pointer relative"
            >
              <img src={latestThumb} alt="Recent capture" className="w-full h-full object-cover" />
              {capturedMoments.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9BE7FF] text-[#111318] text-[9px] font-bold px-1 rounded-bl-md">
                  {capturedMoments.length}
                </span>
              )}
            </button>

            {/* Large Iridescent Ring Shutter */}
            <button
              type="button"
              onClick={handleShutter}
              aria-label="Capture photo"
              className="group relative w-[78px] h-[78px] rounded-full p-[4.5px] vybe-shutter-ring transition-transform duration-150 active:scale-90 cursor-pointer"
            >
              <div className="w-full h-full rounded-full bg-white/[0.14] backdrop-blur-md border border-white/30 group-hover:bg-white/[0.22] transition-colors" />
            </button>

            <button
              type="button"
              onClick={handleFlip}
              aria-label="Switch scene or camera"
              className="w-11 h-11 rounded-full bg-[#1C202B]/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#F5F4F2] hover:bg-white/20 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Circular Filter Selector Strip */}
          <div className="flex items-center justify-center gap-2.5 overflow-x-auto no-scrollbar py-0.5">
            {CAMERA_FILTERS.map((filter) => {
              const isSelected = selectedFilter.id === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedFilter(filter)}
                  aria-label={`Filter: ${filter.name}`}
                  className={`relative w-12 h-12 rounded-full shrink-0 overflow-hidden transition-transform cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#F5F4F2] scale-105'
                      : 'ring-1 ring-white/30 opacity-85 hover:opacity-100'
                  }`}
                >
                  {filter.isNone ? (
                    <div className="w-full h-full bg-[#1A1D26]/65 backdrop-blur-md flex items-center justify-center text-[#F5F4F2]">
                      <Ban className="w-5 h-5 stroke-[1.75]" />
                    </div>
                  ) : (
                    <>
                      <img
                        src={filter.previewImage}
                        alt={filter.name}
                        className="w-full h-full object-cover"
                        style={{ filter: filter.cssFilter }}
                      />
                      {filter.overlayGradient !== 'none' && (
                        <div
                          className="absolute inset-0"
                          style={{ background: filter.overlayGradient }}
                        />
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Mode Bar: Pill + Camera + Capture • Filters • Create */}
          <div className="flex flex-col items-center pt-0.5 space-y-1.5">
            <div className="w-14 h-1 rounded-full bg-[#F5F4F2]/85" />
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#F5F4F2]">
              <Camera className="w-4 h-4 text-[#9BE7FF]" />
              <span>Camera</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium text-[#F5F4F2]/75">
              {(['Capture', 'Filters', 'Create'] as CameraMode[]).map((mode, idx) => (
                <React.Fragment key={mode}>
                  {idx > 0 && <span className="text-[#F5F4F2]/40">•</span>}
                  <button
                    type="button"
                    onClick={() => setCameraMode(mode)}
                    className={`transition-colors cursor-pointer ${
                      cameraMode === mode ? 'text-[#F5F4F2] font-semibold' : 'text-[#F5F4F2]/60'
                    }`}
                  >
                    {mode}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* CAPTURED GALLERY DRAWER */}
        {galleryOpen && (
          <div className="absolute inset-0 z-40 bg-[#111318]/92 backdrop-blur-xl p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#F5F4F2]">
                Captured Moments ({capturedMoments.length})
              </h3>
              <button
                type="button"
                onClick={() => setGalleryOpen(false)}
                className="w-9 h-9 rounded-full vybe-glass flex items-center justify-center text-[#F5F4F2] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {capturedMoments.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-6 space-y-3">
                <div className="soap-bubble w-16 h-16" />
                <p className="text-sm text-[#F5F4F2]/80">
                  Tap the iridescent shutter ring to capture a frame with your active filter &amp;
                  bubble aura.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 overflow-y-auto no-scrollbar">
                {capturedMoments.map((cap) => (
                  <div
                    key={cap.id}
                    className="relative rounded-2xl overflow-hidden border border-white/15 aspect-[3/4]"
                  >
                    <img src={cap.dataUrl} alt={cap.filterName} className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-[#111318]/90 to-transparent flex items-center justify-between">
                      <div>
                        <div className="text-[11px] font-semibold text-[#F5F4F2]">
                          {cap.filterName}
                        </div>
                        <div className="text-[10px] text-[#F5F4F2]/65">{cap.timestamp}</div>
                      </div>
                      <a
                        href={cap.dataUrl}
                        download={`vybechat-${cap.id}.jpg`}
                        aria-label="Download photo"
                        className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-[#F5F4F2]"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
