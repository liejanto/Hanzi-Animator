import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { CharacterData } from './lib/hanzi';
import {
  CharacterNotFound,
  PRESETS,
  extractHanzi,
  fetchCharacter,
  getCharInfo,
  loadDictionary,
  resolvePinyin,
  splitReadings,
} from './lib/hanzi';
import Studio from './components/Studio';
import type { CanvasSize } from './components/CalligraphyCanvas';

type Mode = 'animation' | 'practice';

const QUICK_PICKS = ['永', '学', '愛', '龍', '心', '水'];

const RULES: { glyph: string; text: string }[] = [
  { glyph: '一', text: 'Horizontal strokes before vertical ones' },
  { glyph: '丿', text: 'Left-falling before right-falling' },
  { glyph: '丶', text: 'Top before bottom, left before right' },
  { glyph: '口', text: 'Outside before inside, then close the frame' },
];

export default function App() {
  const [inputValue, setInputValue] = useState('永');
  const [character, setCharacter] = useState('永');
  const [data, setData] = useState<CharacterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('animation');
  const [showGrid, setShowGrid] = useState(true);
  const [showGhost, setShowGhost] = useState(true);
  const [canvasSize, setCanvasSize] = useState<CanvasSize>(() => {
    const stored = localStorage.getItem('hanzi-stroke:canvas-size');
    return stored === 'small' || stored === 'medium' || stored === 'large' ? stored : 'large';
  });
  const [reloadKey, setReloadKey] = useState(0);
  const [dictReady, setDictReady] = useState(false);
  const [fallbackPinyin, setFallbackPinyin] = useState('');

  const changeCanvasSize = (size: CanvasSize) => {
    setCanvasSize(size);
    localStorage.setItem('hanzi-stroke:canvas-size', size);
  };

  useEffect(() => {
    let alive = true;
    loadDictionary().then(() => {
      if (alive) setDictReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setData(null);

    fetchCharacter(character)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        if (cause instanceof CharacterNotFound) {
          setError(cause.message);
        } else if (cause instanceof Error) {
          setError(cause.message);
        } else {
          setError('Could not load stroke data. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [character, reloadKey]);

  const choose = (next: string) => {
    setInputValue(next);
    setInputError(null);
    if (next !== character) setCharacter(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const found = extractHanzi(inputValue);
    if (!found) {
      setInputError('Please enter a Chinese character.');
      return;
    }
    setInputError(null);
    choose(found);
  };

  const surprise = () => {
    const pool = PRESETS.filter((preset) => preset.char !== character);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) choose(pick.char);
  };

  useEffect(() => {
    setFallbackPinyin('');
    if (!dictReady) return;

    const base = getCharInfo(character);
    if (base?.pinyin) return;

    let alive = true;
    resolvePinyin(character).then((value) => {
      if (alive) setFallbackPinyin(value);
    });
    return () => {
      alive = false;
    };
  }, [character, dictReady]);

  const baseInfo = getCharInfo(character);
  const info = baseInfo ?? (fallbackPinyin ? { pinyin: fallbackPinyin, meaning: '' } : undefined);
  const readings = splitReadings(info?.pinyin ?? '');
  const primary = readings[0] ?? '';
  const secondary = readings.slice(1).join(' · ');
  const fullMeaning = info?.meaning ?? '';
  const strokeCount = data?.strokeCount ?? 0;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-ink-900/10 bg-parchment-50/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <span className="seal" aria-hidden="true">
              墨
            </span>
            <div>
              <div className="font-hanzi text-base font-semibold tracking-wide text-ink-900">
                漢字筆順
              </div>
              <div className="text-[10px] font-medium uppercase tracking-[0.22em] text-ink-800/45">
                Hanzi Stroke Studio
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-parchment-50 px-3 py-1 text-[11px] font-medium text-ink-800/55">
              <span className="h-1.5 w-1.5 rounded-full bg-vermilion-500" />
              Canvas · Open data
            </span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:pt-14">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-vermilion-700">
            <span className="h-px w-6 bg-vermilion-500/50" />
            汉字笔顺
            <span className="h-px w-6 bg-vermilion-500/50" />
          </div>

          <h1 className="mt-4 font-hanzi text-4xl leading-[1.12] tracking-tight text-ink-900 sm:text-[3.1rem]">
            The art of writing,
            <span className="block text-vermilion-600">one stroke at a time.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-800/60 sm:text-base">
            Enter any Chinese character to watch its stroke order unfold — with pinyin, meaning, and
            a guided practice sheet.
          </p>

          <form onSubmit={handleSubmit} className="mx-auto mt-7 max-w-md">
            <div className="flex items-stretch gap-2 rounded-2xl border border-ink-900/10 bg-parchment-50/90 p-1.5 shadow-[0_18px_40px_-30px_rgba(60,45,30,0.6)] transition focus-within:border-vermilion-500/40 focus-within:ring-2 focus-within:ring-vermilion-500/15">
              <input
                value={inputValue}
                onChange={(event) => {
                  setInputValue(event.target.value);
                  if (inputError) setInputError(null);
                }}
                placeholder="永"
                maxLength={8}
                aria-label="Chinese character"
                className="min-w-0 flex-1 bg-transparent px-4 text-center font-hanzi text-3xl text-ink-900 outline-none placeholder:text-ink-800/25"
              />
              <button type="submit" className="btn-primary">
                Load
              </button>
            </div>

            {inputError && <p className="mt-2 text-xs font-medium text-red-600">{inputError}</p>}

            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-1 gap-y-1 text-xs text-ink-800/45">
              <span className="mr-1">Try</span>
              {QUICK_PICKS.map((char) => (
                <button
                  key={char}
                  type="button"
                  onClick={() => choose(char)}
                  className="rounded-md px-1.5 py-0.5 font-hanzi text-base text-ink-800/70 transition hover:bg-vermilion-50 hover:text-vermilion-700"
                >
                  {char}
                </button>
              ))}
              <span className="mx-1 h-3 w-px bg-ink-900/10" />
              <button
                type="button"
                onClick={surprise}
                className="rounded-md px-1.5 py-0.5 font-medium transition hover:bg-vermilion-50 hover:text-vermilion-700"
              >
                Surprise me
              </button>
            </div>
          </form>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 pb-16">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Studio
              character={character}
              data={data}
              info={info}
              loading={loading}
              error={error}
              mode={mode}
              onModeChange={setMode}
              showGrid={showGrid}
              showGhost={showGhost}
              onToggleGrid={() => setShowGrid((value) => !value)}
              onToggleGhost={() => setShowGhost((value) => !value)}
              onRetry={() => setReloadKey((value) => value + 1)}
              canvasSize={canvasSize}
              onCanvasSizeChange={changeCanvasSize}
            />
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <section className="panel p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-hanzi text-sm font-semibold text-ink-900">Choose a character</h2>
                <span className="text-[11px] font-medium text-ink-800/40">{PRESETS.length}</span>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {PRESETS.map((preset) => {
                  const active = preset.char === character;
                  return (
                    <button
                      key={preset.char}
                      type="button"
                      onClick={() => choose(preset.char)}
                      aria-pressed={active}
                      title={`${preset.pinyin} — ${preset.meaning}`}
                      className={`flex flex-col items-center justify-center rounded-xl border px-1 py-2 transition active:scale-95 ${
                        active
                          ? 'border-vermilion-600/30 bg-vermilion-600 text-parchment-50 shadow-[0_8px_18px_-10px_rgba(166,44,36,0.85)]'
                          : 'border-ink-900/10 bg-parchment-50/70 text-ink-900 hover:border-vermilion-500/30 hover:bg-vermilion-50'
                      }`}
                    >
                      <span className="font-hanzi text-xl leading-none">{preset.char}</span>
                      <span
                        className={`mt-1 text-[9px] leading-none ${
                          active ? 'text-parchment-100/80' : 'text-ink-800/40'
                        }`}
                      >
                        {preset.pinyin}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="panel p-5">
              <h2 className="font-hanzi text-sm font-semibold text-ink-900">Dictionary</h2>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-hanzi text-2xl leading-none text-ink-900">{character}</span>
                <span className="font-hanzi text-lg leading-none text-vermilion-700">
                  {primary || '—'}
                </span>
                {secondary && (
                  <span className="font-hanzi text-xs text-ink-800/45">{secondary}</span>
                )}
              </div>

              <p className="mt-2.5 text-xs leading-relaxed text-ink-800/60">
                {fullMeaning || (dictReady ? 'No definition available for this character.' : 'Loading dictionary…')}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-ink-900/10 bg-parchment-50/70 px-3 py-2">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-ink-800/40">
                    Strokes
                  </div>
                  <div className="font-hanzi text-lg text-ink-900">{strokeCount || '—'}</div>
                </div>
                <div className="rounded-xl border border-ink-900/10 bg-parchment-50/70 px-3 py-2">
                  <div className="text-[10px] font-medium uppercase tracking-wide text-ink-800/40">
                    Readings
                  </div>
                  <div className="font-hanzi text-lg text-ink-900">{readings.length || '—'}</div>
                </div>
              </div>
            </section>

            <section className="panel p-5">
              <h2 className="font-hanzi text-sm font-semibold text-ink-900">Stroke order basics</h2>
              <ul className="mt-4 space-y-3">
                {RULES.map((rule) => (
                  <li key={rule.glyph} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-vermilion-600/15 bg-vermilion-50 font-hanzi text-sm text-vermilion-700">
                      {rule.glyph}
                    </span>
                    <span className="text-xs leading-snug text-ink-800/65">{rule.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </main>

      <footer className="border-t border-ink-900/10 bg-parchment-50/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-[11px] text-ink-800/45 sm:flex-row">
          <p>
            Stroke geometry from{' '}
            <a
              href="https://github.com/chanind/hanzi-writer-data"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-ink-800/70 underline decoration-ink-800/20 underline-offset-2 transition hover:text-vermilion-700"
            >
              Hanzi Writer Data
            </a>{' '}
            · definitions from{' '}
            <a
              href="https://github.com/skishore/makemeahanzi"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-ink-800/70 underline decoration-ink-800/20 underline-offset-2 transition hover:text-vermilion-700"
            >
              Make Me a Hanzi
            </a>
            .
          </p>
          <p className="font-hanzi">以字为友 · 日进一步</p>
        </div>
      </footer>
    </div>
  );
}
