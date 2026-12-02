// StageCall showcase, 72 s at 30 fps, 1920x1080.
// Every app image is a real screenshot of the live app (evidence/screenshots/guide), captured 2 Dec 2026.
import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
  delayRender, continueRender, Easing, Audio,
} from 'remotion';

const C = { wall: '#121014', ink: '#1A1714', paper: '#FFFFFF', pink: '#FF1F8E', green: '#39FF14', yellow: '#FFF200', red: '#E0001B', mute: '#D4D4D4' };
const F = { display: 'Anton, Impact, sans-serif', body: 'Archivo, Helvetica, Arial, sans-serif', mono: '"Space Mono", Menlo, monospace', hand: 'Caveat, cursive' };

// scene boundaries (frames)
const S = { problem: [0, 330], post: [330, 750], apply: [750, 1170], book: [1170, 1590], result: [1590, 1950], outro: [1950, 2160] } as const;
export const TOTAL = 2160;

const useFonts = () => {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.ready.then(() => setTimeout(() => continueRender(h), 300)); }, [h]);
};

const Tape: React.FC<{ top?: boolean }> = ({ top }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, [top ? 'top' : 'bottom']: 0, height: 22,
    background: `repeating-linear-gradient(-45deg, ${C.yellow} 0 14px, ${C.wall} 14px 28px)` }} />
);

const pop = (frame: number, fps: number, delay = 0) => spring({ frame: frame - delay, fps, config: { damping: 12, stiffness: 140 } });

// a phone screenshot that slides in, then slowly pushes in (purposeful zoom)
const Phone: React.FC<{ src: string; delay?: number; x: number; tilt?: number; zoomTo?: number; originY?: string; h?: number; top?: number }> = ({ src, delay = 0, x, tilt = 0, zoomTo = 1.06, originY = '50%', h = 900, top = 90 }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = pop(frame, fps, delay);
  const z = interpolate(frame, [delay + 20, delay + 200], [1, zoomTo], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad) });
  const w = h * 390 / 844;
  return (
    <div style={{ position: 'absolute', left: x, top: top + (1 - p) * 700, width: w, height: h, opacity: p,
      transform: `rotate(${tilt * p}deg)`, border: `6px solid ${C.ink}`, borderRadius: 26, overflow: 'hidden',
      boxShadow: `14px 14px 0 ${C.pink}`, background: C.ink }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: `50% ${originY}` }} />
    </div>
  );
};

// left-hand caption block, readable at a glance
const Caption: React.FC<{ step: string; title: string; lines: string[]; color: string; who: string }> = ({ step, title, lines, color, who }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = pop(frame, fps, 4);
  return (
    <div style={{ position: 'absolute', left: 110, top: 170, width: 760 }}>
      <div style={{ display: 'inline-block', background: color, color: C.ink, border: `4px solid ${C.ink}`, padding: '8px 18px',
        fontFamily: F.mono, fontWeight: 700, fontSize: 30, letterSpacing: 4, transform: `rotate(-2deg) translateX(${(1 - a) * -400}px)` }}>{who}</div>
      <div style={{ fontFamily: F.display, color: '#fff', fontSize: 112, lineHeight: 1, marginTop: 30, opacity: a, transform: `translateY(${(1 - a) * 40}px)` }}>
        <span style={{ color: C.yellow }}>{step}</span> {title}
      </div>
      {lines.map((l, i) => {
        const b = pop(frame, fps, 24 + i * 14);
        return <div key={i} style={{ fontFamily: F.body, color: C.mute, fontSize: 40, lineHeight: 1.3, marginTop: 22, opacity: b, transform: `translateX(${(1 - b) * 60}px)` }}>{l}</div>;
      })}
    </div>
  );
};

// hazard-tape wipe between scenes
const Wipe: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [at - 12, at, at + 12], [-2300, -200, 2100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (frame < at - 12 || frame > at + 12) return null;
  return <div style={{ position: 'absolute', top: -200, left: x, width: 2000, height: 1500, transform: 'skewX(-18deg)',
    background: `repeating-linear-gradient(-45deg, ${C.yellow} 0 60px, ${C.ink} 60px 120px)`, zIndex: 50 }} />;
};

const Problem: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const letters = 'STAGECALL'.split('');
  const bgs = [C.paper, C.yellow, C.pink, C.paper, C.green, C.yellow, C.paper, C.pink, C.yellow];
  const lines = [
    { t: 'Small-town venues need an act for Friday night.', d: 70 },
    { t: 'Local artists need paid gigs they can drive to.', d: 110 },
    { t: 'Today it happens by word of mouth.', d: 150, hi: true },
  ];
  const sub = pop(frame, fps, 200);
  return (
    <AbsoluteFill style={{ padding: '120px 140px' }}>
      <div style={{ display: 'flex', gap: 10 }}>
        {letters.map((l, i) => {
          const p = pop(frame, fps, 6 + i * 4);
          return <div key={i} style={{ fontFamily: i % 2 ? F.display : 'Georgia, serif', fontWeight: 900, fontSize: 130, lineHeight: 1, color: C.ink,
            background: bgs[i], border: `4px solid ${C.ink}`, padding: '6px 14px', transform: `scale(${p}) rotate(${(i % 3 - 1) * 4}deg)` }}>{l}</div>;
        })}
      </div>
      <div style={{ fontFamily: F.hand, color: C.yellow, fontSize: 64, marginTop: 18, opacity: pop(frame, fps, 50) }}>gigs for local artists &amp; venues</div>
      <div style={{ marginTop: 50 }}>
        {lines.map((l, i) => {
          const p = pop(frame, fps, l.d);
          return <div key={i} style={{ fontFamily: F.body, fontWeight: 700, fontSize: 56, color: l.hi ? C.yellow : '#fff', marginTop: 16, opacity: p, transform: `translateX(${(1 - p) * 80}px)` }}>{l.t}</div>;
        })}
      </div>
      <div style={{ position: 'absolute', right: 140, bottom: 110, background: C.pink, border: `4px solid ${C.ink}`, padding: '16px 26px',
        fontFamily: F.display, fontSize: 54, color: C.ink, transform: `rotate(-3deg) scale(${sub})` }}>StageCall puts them on one board.</div>
    </AbsoluteFill>
  );
};

const Result: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  const stamp = pop(frame, fps, 150);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 110, top: 70, fontFamily: F.display, fontSize: 96, color: '#fff', opacity: pop(frame, fps, 0) }}>
        <span style={{ color: C.yellow }}>4</span> THE RESULT
      </div>
      <Phone src="guide-10-artist-booked.png" x={110} top={210} delay={10} tilt={-2} h={780} />
      <Phone src="guide-11-artist-upcoming.png" x={560} top={210} delay={40} tilt={1.5} h={780} originY="40%" />
      <Phone src="13-map.png" x={1010} top={210} delay={70} tilt={-1} h={780} originY="45%" />
      <div style={{ position: 'absolute', left: 1440, top: 260, width: 400, fontFamily: F.body, color: C.mute, fontSize: 38, lineHeight: 1.35, opacity: pop(frame, fps, 100) }}>
        The artist sees it on the gig and under <b style={{ color: '#fff' }}>Upcoming</b>. The show goes on the <b style={{ color: '#fff' }}>Map</b>.
      </div>
      <div style={{ position: 'absolute', left: 1400, top: 640, background: C.green, border: `5px solid ${C.ink}`, padding: '18px 26px', fontFamily: F.display, fontSize: 64,
        color: C.ink, transform: `rotate(-6deg) scale(${stamp})` }}>BOOKED.<br />SEE YOU THERE!</div>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ fontFamily: F.display, fontSize: 150, color: '#fff', transform: `scale(${pop(frame, fps, 0)})` }}>STAGE<span style={{ color: C.pink }}>CALL</span></div>
      <div style={{ fontFamily: F.mono, fontSize: 40, color: C.yellow, marginTop: 20, opacity: pop(frame, fps, 20) }}>jmainord-cell.github.io/StageCall-App</div>
      <div style={{ fontFamily: F.body, fontSize: 32, color: C.mute, marginTop: 40, lineHeight: 1.5, opacity: pop(frame, fps, 40) }}>
        Prototype · Arkansas sample data · real screens from the live app, tested 2 Dec 2026<br />
        Sample artists &amp; venues are fictional · "Try as…" demo buttons not switched on yet: create an account
      </div>
    </AbsoluteFill>
  );
};

export const Showcase: React.FC = () => {
  useFonts();
  const seq = (k: keyof typeof S) => ({ from: S[k][0], durationInFrames: S[k][1] - S[k][0] });
  return (
    <AbsoluteFill style={{ background: C.wall }}>
      <style>{"@import url('https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;700;800&family=Space+Mono:wght@700&family=Caveat:wght@700&display=block');"}</style>
      {/* original track, synthesized by music/make_music.py (no third-party audio) */}
      <Audio src={staticFile('music.wav')} volume={0.55} />
      <Sequence {...seq('problem')}><Problem /></Sequence>
      <Sequence {...seq('post')}>
        <Caption who="VENUE" color={C.pink} step="1" title="POST A GIG" lines={['Pick the act: DJ, band, solo, singer.', 'Set the date, pay, style and how far to reach.', 'Tap Post gig.']} />
        <Phone src="guide-03-venue-post-tile.png" x={980} delay={20} tilt={-2} originY="40%" />
        <Phone src="guide-04-venue-post-form.png" x={1420} delay={120} tilt={2} originY="85%" />
      </Sequence>
      <Sequence {...seq('apply')}>
        <Caption who="ARTIST" color={C.green} step="2" title="FIND & APPLY" lines={['Gigs near you: within 15 mi, 75 mi or statewide.', 'Pay, distance and travel help up front.', 'Tap Apply. It waits on the venue.']} />
        <Phone src="guide-05-artist-apply.png" x={980} delay={20} tilt={-2} originY="30%" />
        <Phone src="guide-06-artist-applied.png" x={1420} delay={120} tilt={2} originY="30%" />
      </Sequence>
      <Sequence {...seq('book')}>
        <Caption who="VENUE" color={C.pink} step="3" title="BOOK" lines={['Tap your gig to see who applied.', 'Tap Book. Everyone else sees "Not selected".', 'Changed your mind? Undo booking.']} />
        <Phone src="guide-08-venue-book.png" x={980} delay={20} tilt={-2} originY="85%" />
        <Phone src="guide-09-venue-booked.png" x={1420} delay={120} tilt={2} originY="70%" />
      </Sequence>
      <Sequence {...seq('result')}><Result /></Sequence>
      <Sequence {...seq('outro')}><Outro /></Sequence>
      {[S.post[0], S.apply[0], S.book[0], S.result[0], S.outro[0]].map(f => <Wipe key={f} at={f} />)}
      <Tape top /><Tape />
    </AbsoluteFill>
  );
};
