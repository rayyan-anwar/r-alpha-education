"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type ToolId = "focus" | "calculator" | "convert" | "writing" | "flashcards" | "citation" | "listen";
const toolTabs: Array<{ id: ToolId; label: string; detail: string }> = [
  { id: "focus", label: "Focus timer", detail: "Pomodoro study sessions" },
  { id: "calculator", label: "Calculator", detail: "Basic scientific calculations" },
  { id: "convert", label: "Unit converter", detail: "Common science units" },
  { id: "writing", label: "Word counter", detail: "Words, characters and reading time" },
  { id: "flashcards", label: "Flashcards", detail: "Create and revise cards locally" },
  { id: "citation", label: "Citation maker", detail: "APA 7 website and book references" },
  { id: "listen", label: "Read aloud", detail: "Browser text-to-speech" },
];

const unitGroups = {
  Length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048, in: 0.0254 },
  Mass: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.028349523125 },
  Speed: { "m/s": 1, "km/h": 0.2777777778, mph: 0.44704 },
  Area: { "m²": 1, "km²": 1000000, "cm²": 0.0001, "ft²": 0.09290304, acre: 4046.8564224 },
  Volume: { L: 1, mL: 0.001, "m³": 1000, "US gal": 3.785411784 },
  Data: { B: 1, KB: 1000, MB: 1000000, GB: 1000000000, KiB: 1024, MiB: 1048576, GiB: 1073741824 },
} as const;

type UnitGroup = keyof typeof unitGroups | "Temperature";
type Flashcard = { id: number; front: string; back: string };

function convert(value: number, group: UnitGroup, from: string, to: string) {
  if (group === "Temperature") {
    const c = from === "°C" ? value : from === "°F" ? (value - 32) * 5 / 9 : value - 273.15;
    return to === "°C" ? c : to === "°F" ? c * 9 / 5 + 32 : c + 273.15;
  }
  const units = unitGroups[group as Exclude<UnitGroup, "Temperature">] as Record<string, number>;
  return value * units[from] / units[to];
}

function formatNumber(value: number) {
  return Number.isFinite(value) ? new Intl.NumberFormat("en-IN", { maximumFractionDigits: 8 }).format(value) : "Invalid value";
}

export function StudyTools() {
  const [active, setActive] = useState<ToolId>("focus");
  const [minutes, setMinutes] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [calcA, setCalcA] = useState("12");
  const [calcB, setCalcB] = useState("3");
  const [calcOperation, setCalcOperation] = useState("multiply");
  const [unitGroup, setUnitGroup] = useState<UnitGroup>("Length");
  const [unitValue, setUnitValue] = useState("1");
  const [fromUnit, setFromUnit] = useState("km");
  const [toUnit, setToUnit] = useState("m");
  const [writing, setWriting] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [cardsReady, setCardsReady] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [citationType, setCitationType] = useState<"website" | "book">("website");
  const [author, setAuthor] = useState("");
  const [year, setYear] = useState("");
  const [title, setTitle] = useState("");
  const [publisher, setPublisher] = useState("");
  const [url, setUrl] = useState("");
  const [listenText, setListenText] = useState("");

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSecondsLeft((current) => {
      if (current <= 1) { window.clearInterval(timer); setRunning(false); return 0; }
      return current - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const hydrate = window.setTimeout(() => {
      const saved = window.localStorage.getItem("ra-study-flashcards-v1");
      if (saved) {
        try { const parsed = JSON.parse(saved) as Flashcard[]; if (Array.isArray(parsed)) setCards(parsed); } catch { /* ignore invalid local data */ }
      }
      setCardsReady(true);
    }, 0);
    return () => window.clearTimeout(hydrate);
  }, []);

  useEffect(() => {
    if (cardsReady) window.localStorage.setItem("ra-study-flashcards-v1", JSON.stringify(cards));
  }, [cards, cardsReady]);

  const unitOptions = unitGroup === "Temperature" ? ["°C", "°F", "K"] : Object.keys(unitGroups[unitGroup]);
  const converted = useMemo(() => convert(Number(unitValue), unitGroup, fromUnit, toUnit), [unitValue, unitGroup, fromUnit, toUnit]);
  const calculated = useMemo(() => {
    const a = Number(calcA), b = Number(calcB);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return NaN;
    switch (calcOperation) {
      case "add": return a + b;
      case "subtract": return a - b;
      case "multiply": return a * b;
      case "divide": return b === 0 ? NaN : a / b;
      case "power": return a ** b;
      case "percentage": return a * b / 100;
      case "sqrt": return a < 0 ? NaN : Math.sqrt(a);
      default: return NaN;
    }
  }, [calcA, calcB, calcOperation]);
  const words = writing.trim() ? writing.trim().split(/\s+/).length : 0;
  const characters = writing.length;
  const readingMinutes = Math.max(1, Math.ceil(words / 200));
  const currentCard = cards[cardIndex];

  function changeGroup(group: UnitGroup) {
    setUnitGroup(group);
    const options = group === "Temperature" ? ["°C", "°F", "K"] : Object.keys(unitGroups[group]);
    setFromUnit(options[0]);
    setToUnit(options[1] ?? options[0]);
  }

  function addCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setCards((items) => [...items, { id: Date.now(), front: front.trim(), back: back.trim() }]);
    setFront(""); setBack("");
    setCardIndex(cards.length);
    setFlipped(false);
  }

  const citation = citationType === "website"
    ? (author.trim() ? author.trim() : "Author").concat(". (", year.trim() || "n.d.", "). ", title.trim() || "Title of page", ". ", publisher.trim() ? publisher.trim() + ". " : "", url.trim() || "[URL]")
    : (author.trim() ? author.trim() : "Author").concat(". (", year.trim() || "n.d.", "). ", title.trim() || "Title of book", ". ", publisher.trim() || "Publisher", ".");

  function speak() {
    if (!("speechSynthesis" in window) || !listenText.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(listenText);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }

  return <section className="study-tools" aria-label="Free study tools">
    <div className="study-tools-heading"><div><span className="eyebrow">FREE STUDENT UTILITIES</span><h2>Small tools.<br /><em>Better study habits.</em></h2></div><p>These tools run in your browser. No subscription, paid API or account upgrade is required.</p></div>
    <div className="study-tools-layout">
      <nav className="study-tools-nav" aria-label="Study tool selection">{toolTabs.map((tool) => <button type="button" key={tool.id} className={active === tool.id ? "is-active" : ""} onClick={() => setActive(tool.id)}><strong>{tool.label}</strong><span>{tool.detail}</span></button>)}</nav>
      <div className="study-tool-panel">
        {active === "focus" && <div className="study-tool-content"><span className="eyebrow">FOCUS SESSION</span><h3>Make time for deep work.</h3><div className="focus-clock" aria-live="polite">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</div><div className="tool-actions"><button type="button" onClick={() => { if (secondsLeft === 0) { setSecondsLeft(minutes * 60); setRunning(true); } else setRunning((value) => !value); }}>{running ? "Pause" : secondsLeft === 0 ? "Start again" : "Start focus"}</button><button type="button" className="tool-secondary" onClick={() => { setRunning(false); setSecondsLeft(minutes * 60); }}>Reset</button></div><label className="tool-field">Session length<select value={minutes} onChange={(event) => { const next = Number(event.target.value); setMinutes(next); setRunning(false); setSecondsLeft(next * 60); }}><option value={15}>15 minutes</option><option value={25}>25 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={50}>50 minutes</option></select></label><p className="tool-note">Try a short break between sessions. Keep this tab open while the timer runs.</p></div>}
        {active === "calculator" && <div className="study-tool-content"><span className="eyebrow">MATH WORKSPACE</span><h3>Calculate without leaving your lesson.</h3><div className="tool-unit-row"><label className="tool-field">First number<input inputMode="decimal" value={calcA} onChange={(event) => setCalcA(event.target.value)} /></label><label className="tool-field">Second number<input inputMode="decimal" value={calcB} onChange={(event) => setCalcB(event.target.value)} disabled={calcOperation === "sqrt"} /></label></div><label className="tool-field">Operation<select value={calcOperation} onChange={(event) => setCalcOperation(event.target.value)}><option value="add">Addition (+)</option><option value="subtract">Subtraction (−)</option><option value="multiply">Multiplication (×)</option><option value="divide">Division (÷)</option><option value="power">Power (a raised to b)</option><option value="percentage">Percentage (a% of b)</option><option value="sqrt">Square root (√a)</option></select></label><div className="tool-result"><span>RESULT</span><strong>{formatNumber(calculated)}</strong></div><p className="tool-note">For learning and checking arithmetic. Verify high-stakes calculations independently.</p></div>}
        {active === "convert" && <div className="study-tool-content"><span className="eyebrow">SCIENCE & MATH</span><h3>Convert common units.</h3><label className="tool-field">Measurement<select value={unitGroup} onChange={(event) => changeGroup(event.target.value as UnitGroup)}>{[...Object.keys(unitGroups), "Temperature"].map((group) => <option key={group} value={group}>{group}</option>)}</select></label><label className="tool-field">Value<input inputMode="decimal" value={unitValue} onChange={(event) => setUnitValue(event.target.value)} /></label><div className="tool-unit-row"><label className="tool-field">From<select value={fromUnit} onChange={(event) => setFromUnit(event.target.value)}>{unitOptions.map((unit) => <option key={unit}>{unit}</option>)}</select></label><label className="tool-field">To<select value={toUnit} onChange={(event) => setToUnit(event.target.value)}>{unitOptions.map((unit) => <option key={unit}>{unit}</option>)}</select></label></div><div className="tool-result"><span>RESULT</span><strong>{formatNumber(converted)} {toUnit}</strong></div><p className="tool-note">Data conversions distinguish decimal SI units from binary IEC units.</p></div>}
        {active === "writing" && <div className="study-tool-content"><span className="eyebrow">WRITING DESK</span><h3>Check your writing length.</h3><label className="tool-field">Paste or write your text<textarea rows={8} value={writing} onChange={(event) => setWriting(event.target.value)} placeholder="Start writing or paste your notes here..." /></label><div className="writing-stats"><div><strong>{words}</strong><span>Words</span></div><div><strong>{characters}</strong><span>Characters</span></div><div><strong>{characters - writing.replace(/\s/g, "").length}</strong><span>Spaces</span></div><div><strong>{readingMinutes} min</strong><span>Reading time</span></div></div><button type="button" className="tool-secondary" onClick={() => setWriting("")}>Clear text</button></div>}
        {active === "flashcards" && <div className="study-tool-content"><span className="eyebrow">ACTIVE RECALL</span><h3>Build your own flashcards.</h3><form className="flashcard-form" onSubmit={addCard}><label className="tool-field">Question or term<input value={front} onChange={(event) => setFront(event.target.value)} maxLength={240} placeholder="e.g. What is photosynthesis?" /></label><label className="tool-field">Answer<input value={back} onChange={(event) => setBack(event.target.value)} maxLength={500} placeholder="Write a short explanation..." /></label><button type="submit">Save flashcard</button></form>{cards.length > 0 ? <><button type="button" className="flashcard-preview" onClick={() => setFlipped((value) => !value)}><span>{flipped ? "ANSWER" : "QUESTION"}</span><strong>{flipped ? currentCard?.back : currentCard?.front}</strong><small>Tap to flip · {cardIndex + 1} of {cards.length}</small></button><div className="tool-actions"><button type="button" className="tool-secondary" onClick={() => { setCardIndex((cardIndex + cards.length - 1) % cards.length); setFlipped(false); }}>Previous</button><button type="button" onClick={() => { setCardIndex((cardIndex + 1) % cards.length); setFlipped(false); }}>Next</button><button type="button" className="tool-danger" onClick={() => { const remaining = cards.filter((_, index) => index !== cardIndex); setCards(remaining); setCardIndex(0); setFlipped(false); }}>Delete</button></div><p className="tool-note">Your flashcards are saved in this browser on this device. They do not sync across devices.</p></> : <p className="tool-note">No cards yet. Create your first question and answer above.</p>}</div>}
        {active === "citation" && <div className="study-tool-content"><span className="eyebrow">REFERENCING SUPPORT</span><h3>Create a basic APA 7 reference.</h3><label className="tool-field">Source type<select value={citationType} onChange={(event) => setCitationType(event.target.value as "website" | "book")}><option value="website">Web page</option><option value="book">Book</option></select></label><label className="tool-field">Author or organisation<input value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Surname, A. A. or organisation" /></label><div className="tool-unit-row"><label className="tool-field">Year<input value={year} onChange={(event) => setYear(event.target.value)} placeholder="2026" /></label><label className="tool-field">Title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title of source" /></label></div><label className="tool-field">{citationType === "website" ? "Website name" : "Publisher"}<input value={publisher} onChange={(event) => setPublisher(event.target.value)} placeholder="Publisher or website" /></label>{citationType === "website" && <label className="tool-field">URL<input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://..." /></label>}<div className="citation-output"><span>REFERENCE PREVIEW · APA 7 DRAFT</span><p>{citation}</p><button type="button" className="tool-secondary" onClick={() => void navigator.clipboard?.writeText(citation)}>Copy reference</button></div><p className="tool-note">Check author order, italics, retrieval dates and source-specific rules before submitting academic work.</p></div>}
        {active === "listen" && <div className="study-tool-content"><span className="eyebrow">ACCESSIBILITY SUPPORT</span><h3>Listen to your notes.</h3><label className="tool-field">Text to read aloud<textarea rows={8} value={listenText} onChange={(event) => setListenText(event.target.value)} placeholder="Paste notes or a short passage here..." /></label><div className="tool-actions"><button type="button" onClick={speak}>Read aloud</button><button type="button" className="tool-secondary" onClick={() => window.speechSynthesis?.cancel()}>Stop</button></div><p className="tool-note">Uses voices installed in your browser or operating system. Voice availability and language support vary by device.</p></div>}
      </div>
    </div>
  </section>;
}
