"use client";
import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════
   VOYAGER — Trip Creation + Viewing Prototype
   Warm editorial luxury aesthetic
   v3: + Drag reorder, day notes, color picker
   ═══════════════════════════════════════════════════════ */

const SAMPLE_TRIP = {
  name: "España",
  subtitle: "Madrid · Valencia · Summer 2026",
  days: [
    {
      date: "2026-06-04", label: "Departure", accent: "#D4A574", notes: "Pack chargers and travel adapters. Jose has the printouts.",
      events: [
        { time: "14:00", title: "Depart for JFK", type: "transfer", note: "Uber from apartment, ~45 min" },
        { time: "16:30", title: "Terminal 4 Check-in", type: "transfer", note: "Delta Airlines, international terminal" },
        { time: "18:20", title: "Flight to Madrid", type: "flight", from: "JFK", fromFull: "New York", to: "MAD", toFull: "Madrid", depart: "6:20 PM", arrive: "7:45 AM +1", carrier: "Delta Air Lines", flightNo: "DL 123", seat: "14A · Window", conf: "DL-7X9K2M", duration: "7h 25m", note: "" },
      ],
    },
    {
      date: "2026-06-05", label: "Madrid", accent: "#C4785B", notes: "Museum tickets are timed entry. Don't be late!",
      events: [
        { time: "09:00", title: "Breakfast at hotel", type: "food", note: "Included with room" },
        { time: "10:30", title: "Museo del Prado", type: "activity", note: "Timed entry, allow 2.5 hrs", conf: "PRADO-2026-8812" },
        { time: "13:30", title: "Sobrino de Botín", type: "food", note: "World's oldest restaurant. Party of 3.", conf: "BOTIN-4421" },
        { time: "15:30", title: "Retiro Park", type: "activity", note: "Crystal Palace, rowing boats" },
        { time: "19:00", title: "Tapas in La Latina", type: "food", note: "Bar hop through Cava Baja" },
      ],
    },
    {
      date: "2026-06-06", label: "The Train South", accent: "#7B9E6B", notes: "Checkout is at 9am sharp. Train leaves from Atocha.",
      events: [
        { time: "09:00", title: "Hotel checkout", type: "lodging", note: "Westin Palace Madrid" },
        { time: "11:15", title: "AVE to Valencia", type: "train", from: "Atocha", fromFull: "Madrid", to: "Joaquín Sorolla", toFull: "Valencia", depart: "11:15 AM", arrive: "1:05 PM", carrier: "Renfe AVE", trainNo: "AVE 6123", seat: "Car 4 · 7B", conf: "RENFE-88X2K", duration: "1h 50m", note: "" },
        { time: "14:00", title: "Hotel check-in", type: "lodging", note: "The Westin Valencia", conf: "WESTIN-VLC-901" },
        { time: "16:30", title: "City of Arts & Sciences", type: "activity", note: "Oceanogràfic + Hemisfèric" },
        { time: "21:00", title: "Paella at La Pepica", type: "food", note: "Beachfront, party of 3", conf: "PEPICA-3302" },
      ],
    },
    {
      date: "2026-06-07", label: "The Coast", accent: "#6B8FA3", notes: "",
      events: [
        { time: "09:00", title: "Horchatería Santa Catalina", type: "food", note: "Traditional horchata + fartons" },
        { time: "10:30", title: "Malvarrosa Beach", type: "activity", note: "Morning swim + sunbathing" },
        { time: "13:00", title: "Chiringuito lunch", type: "food", note: "Seafood on the sand" },
        { time: "15:30", title: "Mercat Central", type: "activity", note: "Souvenirs, spices, local produce" },
        { time: "18:00", title: "Turia Gardens bike ride", type: "activity", note: "Rent bikes near Torres de Serranos" },
        { time: "21:00", title: "Dinner at Riff", type: "food", note: "Farewell dinner, tasting menu", conf: "RIFF-1192" },
      ],
    },
    {
      date: "2026-06-08", label: "Home", accent: "#8B7B9E", notes: "",
      events: [
        { time: "07:00", title: "Hotel checkout", type: "lodging", note: "The Westin Valencia" },
        { time: "10:45", title: "Flight to New York", type: "flight", from: "VLC", fromFull: "Valencia", to: "JFK", toFull: "New York", depart: "10:45 AM", arrive: "2:30 PM", carrier: "Delta Air Lines", flightNo: "DL 456", seat: "22C · Aisle", conf: "DL-3M8W1P", duration: "9h 45m", note: "" },
        { time: "14:30", title: "Arrive home", type: "transfer", note: "Welcome back" },
      ],
    },
  ],
};

const COLOR_SWATCHES = [
  { value: "#D4A574", name: "Sand" },
  { value: "#C4785B", name: "Terracotta" },
  { value: "#7B9E6B", name: "Olive" },
  { value: "#6B8FA3", name: "Slate Blue" },
  { value: "#8B7B9E", name: "Lavender" },
  { value: "#A3856B", name: "Sienna" },
  { value: "#6B9E8F", name: "Sage" },
  { value: "#9E6B7B", name: "Rose" },
  { value: "#8B8B6B", name: "Moss" },
  { value: "#7B7BA3", name: "Periwinkle" },
];

const DAY_ACCENTS = COLOR_SWATCHES.map(c => c.value);
const EVENT_TYPES = [
  { value: "activity", label: "Activity" },
  { value: "food", label: "Dining" },
  { value: "flight", label: "Flight" },
  { value: "train", label: "Train" },
  { value: "lodging", label: "Lodging" },
  { value: "transfer", label: "Transport" },
];

const formatTime12 = (t24) => {
  if (!t24) return "";
  const [h, m] = t24.split(":");
  const hr = parseInt(h);
  const suffix = hr >= 12 ? "p" : "a";
  const hr12 = hr === 0 ? 12 : hr > 12 ? hr - 12 : hr;
  return `${hr12}:${m}${suffix}`;
};

const formatDateShort = (ds) => {
  if (!ds) return "";
  const d = new Date(ds + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

const getWeekday = (ds) => {
  if (!ds) return "";
  const d = new Date(ds + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long" });
};

const S = {
  label: { fontSize: 9, letterSpacing: 2.5, textTransform: "uppercase", color: "#A0937D", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, marginBottom: 6, display: "block" },
  input: { width: "100%", padding: "10px 14px", fontSize: 14, color: "#2C2520", background: "#FFFCF8", border: "1px solid #E0D8CC", borderRadius: 10, outline: "none", fontFamily: "'Nunito Sans', sans-serif", transition: "border-color 0.2s ease" },
  textarea: { width: "100%", padding: "10px 14px", fontSize: 14, color: "#2C2520", background: "#FFFCF8", border: "1px solid #E0D8CC", borderRadius: 10, outline: "none", fontFamily: "'Nunito Sans', sans-serif", resize: "vertical", minHeight: 80, lineHeight: 1.6, transition: "border-color 0.2s ease" },
  select: { width: "100%", padding: "10px 14px", fontSize: 14, color: "#2C2520", background: "#FFFCF8", border: "1px solid #E0D8CC", borderRadius: 10, outline: "none", fontFamily: "'Nunito Sans', sans-serif", appearance: "none", cursor: "pointer" },
  btnPrimary: { padding: "10px 22px", fontSize: 13, fontWeight: 600, color: "#FFFCF8", background: "#2C2520", border: "none", borderRadius: 10, cursor: "pointer", letterSpacing: 0.3, fontFamily: "'Nunito Sans', sans-serif", transition: "all 0.25s ease" },
  btnSecondary: { padding: "10px 22px", fontSize: 13, fontWeight: 600, color: "#8B7B6B", background: "none", border: "1px solid #D0C8BC", borderRadius: 10, cursor: "pointer", letterSpacing: 0.3, fontFamily: "'Nunito Sans', sans-serif", transition: "all 0.25s ease" },
  card: { background: "#FFFCF8", border: "1px solid #EAE2D6", borderRadius: 16, boxShadow: "0 6px 24px rgba(120,90,60,0.04)" },
};

// ── Transport Ticket ──
function TransportTicket({ event }) {
  const [progress, setProgress] = useState(0);
  const accent = event.type === "flight" ? "#D4A574" : "#7B9E6B";
  useEffect(() => {
    const iv = setInterval(() => setProgress(p => p >= 1 ? 0 : p + 0.002), 16);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{ ...S.card, overflow: "hidden" }}>
      <div style={{ padding: "22px 24px 18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: 3, textTransform: "uppercase", color: accent, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{event.carrier || (event.type === "flight" ? "Airline" : "Rail")}</div>
            <div style={{ fontSize: 11, color: "#C0B5A5", fontFamily: "'IBM Plex Mono', monospace", marginTop: 3 }}>{event.flightNo || event.trainNo || ""}</div>
          </div>
          {event.duration && <div style={{ padding: "4px 12px", background: `${accent}10`, borderRadius: 20, border: `1px solid ${accent}20`, fontSize: 10, letterSpacing: 1.5, color: accent, fontWeight: 600, fontFamily: "'IBM Plex Mono', monospace" }}>{event.duration}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 36, fontWeight: 300, letterSpacing: -2, color: "#2C2520", fontFamily: "'Cormorant Garamond', serif", lineHeight: 1 }}>{event.from || "---"}</div>
            <div style={{ fontSize: 11, color: "#A0937D", marginTop: 5 }}>{event.fromFull || ""}</div>
            <div style={{ fontSize: 12, color: "#6B5E50", marginTop: 2, fontFamily: "'IBM Plex Mono', monospace" }}>{event.depart || ""}</div>
          </div>
          <div style={{ flex: 1, margin: "0 24px", paddingBottom: 10 }}>
            <svg width="100%" height="20" viewBox="0 0 200 20" preserveAspectRatio="none" style={{ overflow: "visible" }}>
              <line x1="0" y1="10" x2="200" y2="10" stroke="#E8E0D4" strokeWidth="1" strokeDasharray="2,4" />
              <line x1="0" y1="10" x2={progress * 200} y2="10" stroke={accent} strokeWidth="1.5" />
              <circle cx="0" cy="10" r="3" fill={accent} />
              <circle cx="200" cy="10" r="3" fill="none" stroke="#D8CFC0" strokeWidth="1.5" />
              <circle cx={progress * 200} cy="10" r="7" fill={`${accent}15`} />
              <circle cx={progress * 200} cy="10" r="3" fill={accent} />
            </svg>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 36, fontWeight: 300, letterSpacing: -2, color: "#2C2520", fontFamily: "'Cormorant Garamond', serif", lineHeight: 1 }}>{event.to || "---"}</div>
            <div style={{ fontSize: 11, color: "#A0937D", marginTop: 5 }}>{event.toFull || ""}</div>
            <div style={{ fontSize: 12, color: "#6B5E50", marginTop: 2, fontFamily: "'IBM Plex Mono', monospace" }}>{event.arrive || ""}</div>
          </div>
        </div>
      </div>
      <div style={{ position: "relative", height: 18 }}>
        <div style={{ position: "absolute", left: -10, top: 1, width: 18, height: 18, borderRadius: "50%", background: "#F0EBE3" }} />
        <div style={{ position: "absolute", right: -10, top: 1, width: 18, height: 18, borderRadius: "50%", background: "#F0EBE3" }} />
        <div style={{ borderTop: "1.5px dashed #DDD5C8", margin: "9px 18px 0" }} />
      </div>
      <div style={{ padding: "8px 24px 18px", display: "flex", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 8, letterSpacing: 2.5, textTransform: "uppercase", color: "#C0B5A5", marginBottom: 3, fontFamily: "'IBM Plex Mono', monospace" }}>Seat</div>
          <div style={{ fontSize: 13, color: "#4A3F35", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500 }}>{event.seat || "---"}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 8, letterSpacing: 2.5, textTransform: "uppercase", color: "#C0B5A5", marginBottom: 3, fontFamily: "'IBM Plex Mono', monospace" }}>Confirmation</div>
          <div style={{ fontSize: 13, color: "#4A3F35", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500 }}>{event.conf || "---"}</div>
        </div>
      </div>
    </div>
  );
}

// ── Color Picker ──
function ColorPicker({ value, onChange, accent }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <label style={{ ...S.label, fontSize: 8 }}>Color</label>
      <button onClick={() => setOpen(!open)} style={{
        width: "100%", padding: "8px 12px", background: "#FFFCF8",
        border: "1px solid #E0D8CC", borderRadius: 10, cursor: "pointer",
        display: "flex", alignItems: "center", gap: 10,
        transition: "border-color 0.2s ease",
      }}>
        <div style={{ width: 20, height: 20, borderRadius: 6, background: value, border: "1px solid rgba(0,0,0,0.08)", flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: "#6B5E50" }}>
          {COLOR_SWATCHES.find(c => c.value === value)?.name || "Custom"}
        </span>
      </button>
      {open && (
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0, marginTop: 6, zIndex: 20,
          background: "#FFFCF8", border: "1px solid #EAE2D6", borderRadius: 14, padding: 12,
          boxShadow: "0 12px 36px rgba(120,90,60,0.12)",
          animation: "fadeSlideIn 0.2s ease",
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
            {COLOR_SWATCHES.map(c => (
              <button key={c.value} onClick={() => { onChange(c.value); setOpen(false); }} style={{
                width: "100%", aspectRatio: "1", borderRadius: 10, background: c.value,
                border: value === c.value ? "2.5px solid #2C2520" : "2px solid transparent",
                cursor: "pointer", transition: "all 0.15s ease",
                boxShadow: value === c.value ? "0 0 0 2px #FFFCF8" : "none",
              }}
                title={c.name}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Draggable Event Row (Edit Mode) ──
function DraggableEventRow({ event, index, dayAccent, onRemove, onDragStart, onDragOver, onDrop, isDragTarget }) {
  return (
    <div
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; onDragStart(index); }}
      onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; onDragOver(index); }}
      onDrop={(e) => { e.preventDefault(); onDrop(index); }}
      onDragEnd={(e) => { e.preventDefault(); }}
      style={{
        ...S.card,
        padding: "10px 8px 10px 0",
        marginBottom: 4,
        display: "flex", alignItems: "center", gap: 0,
        cursor: "grab",
        transition: "all 0.2s ease",
        borderColor: isDragTarget ? dayAccent : "#EAE2D6",
        background: isDragTarget ? `${dayAccent}08` : "#FFFCF8",
        transform: isDragTarget ? "scale(1.01)" : "scale(1)",
      }}
    >
      {/* Drag Handle */}
      <div style={{
        width: 32, display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0, color: "#D0C8BC", cursor: "grab",
      }}>
        <svg width="12" height="18" viewBox="0 0 12 18" fill="currentColor">
          <circle cx="3.5" cy="3" r="1.5" /><circle cx="8.5" cy="3" r="1.5" />
          <circle cx="3.5" cy="9" r="1.5" /><circle cx="8.5" cy="9" r="1.5" />
          <circle cx="3.5" cy="15" r="1.5" /><circle cx="8.5" cy="15" r="1.5" />
        </svg>
      </div>

      <span style={{ width: 44, fontSize: 11, color: "#B8A99A", fontFamily: "'IBM Plex Mono', monospace", flexShrink: 0 }}>{formatTime12(event.time)}</span>
      <div style={{ width: 6, height: 6, borderRadius: "50%", background: dayAccent, flexShrink: 0, margin: "0 8px" }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#2C2520" }}>{event.title}</div>
        {event.note && <div style={{ fontSize: 11, color: "#B8A99A", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{event.note}</div>}
      </div>
      <span style={{ fontSize: 9, letterSpacing: 1, textTransform: "uppercase", color: "#A0937D", fontFamily: "'IBM Plex Mono', monospace", padding: "2px 7px", background: "#F5F0E8", borderRadius: 5, flexShrink: 0, marginRight: 6 }}>{event.type}</span>
      <button onClick={(e) => { e.stopPropagation(); onRemove(); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#C8BEB0", fontSize: 14, padding: "2px 6px" }}>×</button>
    </div>
  );
}

// ── Smart Paste Modal ──
function SmartPasteModal({ onClose, onParsed }) {
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState(null);

  const handleParse = async () => {
    if (!text.trim()) return;
    setParsing(true);
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: `Parse this travel information into structured events. Return ONLY a JSON array, no markdown, no backticks, no explanation. Each object should have: "time" (24h format like "14:00"), "title" (string), "type" (one of: flight, train, food, activity, lodging, transfer), "note" (optional string with extra details).
For flights/trains also include: "from" (airport/station code), "fromFull" (city name), "to" (code), "toFull" (city), "depart" (12h format), "arrive" (12h format), "carrier" (airline/rail company), "flightNo" or "trainNo", "seat" (if mentioned), "conf" (confirmation code if mentioned), "duration" (if mentioned or calculable).
If any field is not available, omit it. Here is the text to parse:\n\n${text}` }],
        }),
      });
      const data = await resp.json();
      const raw = data.content?.map(i => i.text || "").join("") || "";
      const clean = raw.replace(/```json|```/g, "").trim();
      const events = JSON.parse(clean);
      setParsed(Array.isArray(events) ? events : [events]);
    } catch (e) {
      setParsed([{ time: "12:00", title: "Could not parse. Try again or add manually.", type: "activity", note: text }]);
    }
    setParsing(false);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(44,37,32,0.4)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "flex-end", justifyContent: "center", animation: "fadeIn 0.2s ease" }}>
      <div style={{ width: "100%", maxWidth: 520, background: "#F0EBE3", borderRadius: "20px 20px 0 0", maxHeight: "85vh", overflow: "auto", animation: "slideUp 0.35s cubic-bezier(0.22,1,0.36,1)" }}>
        <div style={{ padding: "20px 24px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 18, fontWeight: 500, fontFamily: "'Cormorant Garamond', serif", color: "#2C2520" }}>Smart Paste</span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#A0937D", fontSize: 20, padding: 4 }}>×</button>
        </div>
        <div style={{ padding: "16px 24px 24px" }}>
          <p style={{ fontSize: 12, color: "#A0937D", marginBottom: 14, lineHeight: 1.6 }}>
            Paste confirmation emails, booking details, or just describe your plans. AI will extract the events.
          </p>
          {!parsed ? (
            <>
              <textarea value={text} onChange={e => setText(e.target.value)}
                placeholder={"Flight DL123\nJFK to Madrid\nJune 4, departs 6:20pm\nConfirmation: DL-7X9K2M\n\nHotel: Westin Palace Madrid\nCheck-in June 4\n\nDinner at Sobrino de Botin, 1:30pm\nReservation for 3, conf BOTIN-4421"}
                style={{ ...S.textarea, minHeight: 160, fontSize: 13 }} />
              <div style={{ display: "flex", gap: 10, marginTop: 14, justifyContent: "flex-end" }}>
                <button onClick={onClose} style={S.btnSecondary}>Cancel</button>
                <button onClick={handleParse} disabled={parsing || !text.trim()} style={{ ...S.btnPrimary, opacity: parsing || !text.trim() ? 0.5 : 1 }}>
                  {parsing ? "Parsing..." : "Extract Events"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ ...S.label, marginBottom: 12 }}>Extracted {parsed.length} event{parsed.length !== 1 ? "s" : ""}</div>
              {parsed.map((ev, i) => (
                <div key={i} style={{ ...S.card, padding: "12px 16px", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 11, color: "#B8A99A", fontFamily: "'IBM Plex Mono', monospace", width: 44 }}>{formatTime12(ev.time)}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#2C2520", flex: 1 }}>{ev.title}</span>
                    <span style={{ fontSize: 9, letterSpacing: 1.5, textTransform: "uppercase", color: "#A0937D", fontFamily: "'IBM Plex Mono', monospace", padding: "2px 7px", background: "#F5F0E8", borderRadius: 5 }}>{ev.type}</span>
                  </div>
                  {ev.note && <div style={{ fontSize: 11, color: "#A0937D", marginTop: 4, paddingLeft: 54 }}>{ev.note}</div>}
                </div>
              ))}
              <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "flex-end" }}>
                <button onClick={() => setParsed(null)} style={S.btnSecondary}>Re-paste</button>
                <button onClick={() => { onParsed(parsed); onClose(); }} style={S.btnPrimary}>Add {parsed.length} Event{parsed.length !== 1 ? "s" : ""}</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Add Event Form ──
function AddEventForm({ onAdd, onCancel }) {
  const [form, setForm] = useState({ time: "12:00", title: "", type: "activity", note: "", from: "", fromFull: "", to: "", toFull: "", depart: "", arrive: "", carrier: "", flightNo: "", trainNo: "", seat: "", conf: "", duration: "" });
  const isTransport = form.type === "flight" || form.type === "train";
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={{ ...S.card, padding: "20px 22px", animation: "fadeSlideIn 0.35s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <span style={{ fontSize: 16, fontWeight: 500, fontFamily: "'Cormorant Garamond', serif", color: "#2C2520" }}>New Event</span>
        <button onClick={onCancel} style={{ background: "none", border: "none", cursor: "pointer", color: "#B8A99A", fontSize: 18 }}>×</button>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <div style={{ flex: 1 }}>
          <label style={S.label}>Time</label>
          <input type="time" value={form.time} onChange={e => set("time", e.target.value)} style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} />
        </div>
        <div style={{ flex: 1 }}>
          <label style={S.label}>Type</label>
          <div style={{ position: "relative" }}>
            <select value={form.type} onChange={e => set("type", e.target.value)} style={S.select}>
              {EVENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#B8A99A" }}>
              <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/></svg>
            </div>
          </div>
        </div>
      </div>
      <div style={{ marginBottom: 14 }}>
        <label style={S.label}>Title</label>
        <input type="text" value={form.title} onChange={e => set("title", e.target.value)} placeholder={isTransport ? "Flight to Madrid" : "Museo del Prado"} style={S.input} />
      </div>
      {isTransport && (
        <div style={{ background: "#F7F3EC", borderRadius: 12, padding: 16, marginBottom: 14, border: "1px solid #EAE2D6" }}>
          <div style={{ ...S.label, marginBottom: 12, color: form.type === "flight" ? "#D4A574" : "#7B9E6B" }}>{form.type === "flight" ? "Flight" : "Train"} Details</div>
          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>From Code</label><input type="text" value={form.from} onChange={e => set("from", e.target.value.toUpperCase())} placeholder="JFK" maxLength={5} style={{ ...S.input, textTransform: "uppercase", fontFamily: "'IBM Plex Mono', monospace", textAlign: "center" }} /></div>
            <div style={{ flex: 2 }}><label style={{ ...S.label, fontSize: 8 }}>From City</label><input type="text" value={form.fromFull} onChange={e => set("fromFull", e.target.value)} placeholder="New York" style={S.input} /></div>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>To Code</label><input type="text" value={form.to} onChange={e => set("to", e.target.value.toUpperCase())} placeholder="MAD" maxLength={5} style={{ ...S.input, textTransform: "uppercase", fontFamily: "'IBM Plex Mono', monospace", textAlign: "center" }} /></div>
            <div style={{ flex: 2 }}><label style={{ ...S.label, fontSize: 8 }}>To City</label><input type="text" value={form.toFull} onChange={e => set("toFull", e.target.value)} placeholder="Madrid" style={S.input} /></div>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Depart</label><input type="text" value={form.depart} onChange={e => set("depart", e.target.value)} placeholder="6:20 PM" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Arrive</label><input type="text" value={form.arrive} onChange={e => set("arrive", e.target.value)} placeholder="7:45 AM +1" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Duration</label><input type="text" value={form.duration} onChange={e => set("duration", e.target.value)} placeholder="7h 25m" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
            <div style={{ flex: 2 }}><label style={{ ...S.label, fontSize: 8 }}>Carrier</label><input type="text" value={form.carrier} onChange={e => set("carrier", e.target.value)} placeholder="Delta Air Lines" style={S.input} /></div>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>{form.type === "flight" ? "Flight #" : "Train #"}</label><input type="text" value={form.type === "flight" ? form.flightNo : form.trainNo} onChange={e => set(form.type === "flight" ? "flightNo" : "trainNo", e.target.value)} placeholder="DL 123" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Seat</label><input type="text" value={form.seat} onChange={e => set("seat", e.target.value)} placeholder="14A" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
            <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Confirmation</label><input type="text" value={form.conf} onChange={e => set("conf", e.target.value)} placeholder="DL-7X9K2M" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
          </div>
        </div>
      )}
      {!isTransport && (
        <>
          <div style={{ marginBottom: 14 }}><label style={S.label}>Notes</label><input type="text" value={form.note} onChange={e => set("note", e.target.value)} placeholder="Any details, links, addresses..." style={S.input} /></div>
          <div style={{ marginBottom: 14 }}><label style={S.label}>Confirmation (optional)</label><input type="text" value={form.conf} onChange={e => set("conf", e.target.value)} placeholder="BOTIN-4421" style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
        </>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
        <button onClick={onCancel} style={S.btnSecondary}>Cancel</button>
        <button onClick={() => { if (form.title.trim()) onAdd(form); }} style={{ ...S.btnPrimary, opacity: form.title.trim() ? 1 : 0.4 }}>Add Event</button>
      </div>
    </div>
  );
}

// ── View Mode: Event Row ──
function EventRow({ event, dayAccent, isExpanded, onToggle, delay }) {
  const [vis, setVis] = useState(false);
  const hasTicket = event.type === "flight" || event.type === "train";
  useEffect(() => { setVis(false); const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div onClick={onToggle} style={{ opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(10px)", transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)", cursor: "pointer", marginBottom: isExpanded ? 12 : 2 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "14px 16px", borderRadius: 14, background: isExpanded ? "#FFFCF8" : "transparent", border: "1px solid", borderColor: isExpanded ? "#EAE2D6" : "transparent", boxShadow: isExpanded ? "0 6px 24px rgba(120,90,60,0.05)" : "none", transition: "all 0.35s ease" }}>
        <div style={{ width: 50, flexShrink: 0, paddingTop: 3, fontSize: 11, color: "#B8A99A", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 500 }}>{formatTime12(event.time)}</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 14, flexShrink: 0, paddingTop: 5 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: isExpanded ? dayAccent : `${dayAccent}40`, border: `2px solid ${isExpanded ? dayAccent : dayAccent + "30"}`, transition: "all 0.3s ease", boxShadow: isExpanded ? `0 0 10px ${dayAccent}30` : "none" }} />
          <div style={{ width: 1.5, flex: 1, minHeight: 16, background: `${dayAccent}15`, marginTop: 4 }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#2C2520", flex: 1 }}>{event.title}</span>
            <span style={{ fontSize: 9, letterSpacing: 1.5, textTransform: "uppercase", color: "#A0937D", fontFamily: "'IBM Plex Mono', monospace", padding: "3px 8px", background: isExpanded ? `${dayAccent}10` : "#F5F0E8", borderRadius: 6, flexShrink: 0 }}>{event.type}</span>
          </div>
          {!isExpanded && event.note && <div style={{ fontSize: 12, color: "#B8A99A", marginTop: 3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{event.note}</div>}
          {isExpanded && (
            <div style={{ marginTop: 14, animation: "fadeSlideIn 0.35s ease" }}>
              {hasTicket ? <TransportTicket event={event} /> : (
                <div style={{ padding: "12px 14px", background: "#F7F3EC", borderRadius: 10, border: "1px solid #EAE2D6" }}>
                  {event.note && <div style={{ fontSize: 13, color: "#6B5E50", lineHeight: 1.7 }}>{event.note}</div>}
                  {event.conf && (
                    <div style={{ marginTop: event.note ? 10 : 0, display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 12px", background: "#FFFCF8", borderRadius: 8, border: "1px solid #EAE2D6" }}>
                      <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase", color: "#B8A99A", fontFamily: "'IBM Plex Mono', monospace" }}>Conf</span>
                      <span style={{ fontSize: 12, color: "#4A3F35", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600 }}>{event.conf}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════
// MAIN APP
// ═══════════════════════════
export default function Voyager() {
  const [trip, setTrip] = useState(SAMPLE_TRIP);
  const [screen, setScreen] = useState("view");
  const [activeDay, setActiveDay] = useState(null);
  const [expandedEvent, setExpandedEvent] = useState(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [editingDayIdx, setEditingDayIdx] = useState(null);
  const [newDayDate, setNewDayDate] = useState("");
  const [newDayLabel, setNewDayLabel] = useState("");
  const [entered, setEntered] = useState(false);
  const [dragFrom, setDragFrom] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  useEffect(() => { setTimeout(() => setEntered(true), 80); }, []);

  const currentDay = activeDay !== null ? trip.days[activeDay] : null;

  const updateDay = (idx, patch) => {
    setTrip(t => {
      const days = [...t.days];
      days[idx] = { ...days[idx], ...patch };
      return { ...t, days };
    });
  };

  const addDay = () => {
    if (!newDayDate) return;
    const newDay = { date: newDayDate, label: newDayLabel || formatDateShort(newDayDate), accent: DAY_ACCENTS[trip.days.length % DAY_ACCENTS.length], events: [], notes: "" };
    const days = [...trip.days, newDay].sort((a, b) => a.date.localeCompare(b.date));
    setTrip(t => ({ ...t, days }));
    setNewDayDate(""); setNewDayLabel("");
  };

  const removeDay = (idx) => {
    setTrip(t => ({ ...t, days: t.days.filter((_, i) => i !== idx) }));
    if (editingDayIdx === idx) setEditingDayIdx(null);
  };

  const addEventToDay = (dayIdx, event) => {
    updateDay(dayIdx, { events: [...trip.days[dayIdx].events, event].sort((a, b) => (a.time || "").localeCompare(b.time || "")) });
    setShowAddEvent(false);
  };

  const addParsedEvents = (dayIdx, events) => {
    updateDay(dayIdx, { events: [...trip.days[dayIdx].events, ...events].sort((a, b) => (a.time || "").localeCompare(b.time || "")) });
  };

  const removeEvent = (dayIdx, evIdx) => {
    updateDay(dayIdx, { events: trip.days[dayIdx].events.filter((_, i) => i !== evIdx) });
  };

  const handleDrop = (dayIdx, toIdx) => {
    if (dragFrom === null || dragFrom === toIdx) { setDragFrom(null); setDragOver(null); return; }
    const events = [...trip.days[dayIdx].events];
    const [moved] = events.splice(dragFrom, 1);
    events.splice(toIdx, 0, moved);
    updateDay(dayIdx, { events });
    setDragFrom(null); setDragOver(null);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F0EBE3", fontFamily: "'Nunito Sans', sans-serif", color: "#2C2520" }}>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Nunito+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes fadeSlideIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes slideUp { from { transform:translateY(40px); opacity:0; } to { transform:translateY(0); opacity:1; } }
        * { box-sizing:border-box; margin:0; padding:0; }
        ::-webkit-scrollbar { height:0; width:0; }
        button, input, select, textarea { font-family:inherit; }
        input:focus, textarea:focus, select:focus { border-color: #D4A574 !important; outline: none; }
      `}</style>

      {/* Header */}
      <div style={{ padding: "16px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #E0D8CC", background: "#F0EBE3ee", position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(16px)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {(activeDay !== null || editingDayIdx !== null) && (
            <button onClick={() => { setActiveDay(null); setEditingDayIdx(null); setExpandedEvent(null); setShowAddEvent(false); }} style={{ background: "none", border: "none", cursor: "pointer", color: "#A0937D", display: "flex", padding: 4 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
          )}
          <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: 4, textTransform: "uppercase", fontFamily: "'Cormorant Garamond', serif", color: "#8B7B6B" }}>Voyager</span>
        </div>
        <button onClick={() => { setScreen(screen === "view" ? "edit" : "view"); setEditingDayIdx(null); setActiveDay(null); }} style={{
          background: "none", border: "1px solid", borderRadius: 10, padding: "7px 18px",
          fontSize: 11, fontWeight: 600, letterSpacing: 0.5, cursor: "pointer",
          color: screen === "edit" ? "#D4A574" : "#8B7B6B",
          borderColor: screen === "edit" ? "#D4A574" : "#D0C8BC",
          transition: "all 0.25s ease",
        }}>{screen === "edit" ? "View" : "Edit"}</button>
      </div>

      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        {/* Title */}
        <div style={{ padding: "32px 24px 16px", opacity: entered ? 1 : 0, transform: entered ? "translateY(0)" : "translateY(16px)", transition: "all 0.9s cubic-bezier(0.22,1,0.36,1)" }}>
          {screen === "edit" && activeDay === null && editingDayIdx === null ? (
            <div>
              <label style={S.label}>Trip Name</label>
              <input type="text" value={trip.name} onChange={e => setTrip(t => ({ ...t, name: e.target.value }))} style={{ ...S.input, fontSize: 28, fontWeight: 300, fontFamily: "'Cormorant Garamond', serif", letterSpacing: -1, padding: "8px 14px", background: "transparent", borderColor: "#D0C8BC" }} />
              <div style={{ marginTop: 10 }}><label style={S.label}>Subtitle</label><input type="text" value={trip.subtitle} onChange={e => setTrip(t => ({ ...t, subtitle: e.target.value }))} placeholder="Madrid · Valencia · Summer 2026" style={{ ...S.input, background: "transparent", borderColor: "#D0C8BC" }} /></div>
            </div>
          ) : (
            <>
              <h1 style={{ fontSize: 48, fontWeight: 300, letterSpacing: -2, fontFamily: "'Cormorant Garamond', serif", color: "#2C2520", lineHeight: 1, marginBottom: 8 }}>{trip.name}</h1>
              <p style={{ fontSize: 14, color: "#A0937D", fontWeight: 400 }}>{trip.subtitle}</p>
            </>
          )}
        </div>

        {/* ═══ EDIT: Day list ═══ */}
        {screen === "edit" && editingDayIdx === null && (
          <div style={{ padding: "8px 20px 80px", animation: "fadeSlideIn 0.4s ease" }}>
            <div style={{ ...S.label, marginBottom: 12, paddingLeft: 2 }}>Days ({trip.days.length})</div>
            {trip.days.map((day, i) => (
              <div key={i} style={{ ...S.card, padding: "14px 18px", marginBottom: 6, display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: `${day.accent}12`, border: `1px solid ${day.accent}22`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: day.accent }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: -0.2 }}>{day.label}</div>
                  <div style={{ fontSize: 11, color: "#A0937D", marginTop: 2, fontFamily: "'IBM Plex Mono', monospace" }}>{formatDateShort(day.date)} · {day.events.length} event{day.events.length !== 1 ? "s" : ""}</div>
                </div>
                <button onClick={() => setEditingDayIdx(i)} style={{ ...S.btnSecondary, padding: "6px 14px", fontSize: 11 }}>Edit</button>
                <button onClick={() => removeDay(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#C8BEB0", fontSize: 16, padding: "4px" }}>×</button>
              </div>
            ))}
            <div style={{ ...S.card, padding: "18px 20px", marginTop: 16 }}>
              <div style={{ ...S.label, marginBottom: 12 }}>Add a Day</div>
              <div style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Date</label><input type="date" value={newDayDate} onChange={e => setNewDayDate(e.target.value)} style={{ ...S.input, fontFamily: "'IBM Plex Mono', monospace" }} /></div>
                <div style={{ flex: 1 }}><label style={{ ...S.label, fontSize: 8 }}>Label</label><input type="text" value={newDayLabel} onChange={e => setNewDayLabel(e.target.value)} placeholder="Beach Day" style={S.input} /></div>
              </div>
              <button onClick={addDay} style={{ ...S.btnPrimary, width: "100%", opacity: newDayDate ? 1 : 0.4 }}>Add Day</button>
            </div>
          </div>
        )}

        {/* ═══ EDIT: Day detail ═══ */}
        {screen === "edit" && editingDayIdx !== null && trip.days[editingDayIdx] && (() => {
          const day = trip.days[editingDayIdx];
          const di = editingDayIdx;
          return (
            <div style={{ padding: "8px 20px 80px", animation: "fadeSlideIn 0.35s ease" }}>
              {/* Day header with color picker */}
              <div style={{ padding: "18px 20px", borderRadius: 16, background: `${day.accent}0a`, border: `1px solid ${day.accent}18`, marginBottom: 16 }}>
                <div style={{ display: "flex", gap: 12, marginBottom: 12 }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ ...S.label, fontSize: 8 }}>Date</label>
                    <div style={{ fontSize: 13, color: "#6B5E50", fontFamily: "'IBM Plex Mono', monospace", paddingTop: 4 }}>{formatDateShort(day.date)} · {getWeekday(day.date)}</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ ...S.label, fontSize: 8 }}>Label</label>
                    <input type="text" value={day.label} onChange={e => updateDay(di, { label: e.target.value })} style={{ ...S.input, padding: "6px 10px", fontSize: 15, fontWeight: 600, background: "transparent" }} />
                  </div>
                </div>
                {/* Color Picker Row */}
                <div style={{ display: "flex", gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <ColorPicker value={day.accent} onChange={(c) => updateDay(di, { accent: c })} />
                  </div>
                </div>
              </div>

              {/* Day Notes */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ ...S.label, paddingLeft: 2 }}>Day Notes</label>
                <div style={{ position: "relative" }}>
                  <textarea
                    value={day.notes || ""}
                    onChange={e => updateDay(di, { notes: e.target.value })}
                    placeholder="General notes for this day... packing reminders, meeting points, tips."
                    style={{ ...S.textarea, minHeight: 56, fontSize: 13, background: "#FFFCF8" }}
                  />
                  {day.notes && (
                    <div style={{ position: "absolute", top: 10, right: 10, width: 6, height: 6, borderRadius: "50%", background: day.accent, opacity: 0.5 }} />
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <button onClick={() => setShowAddEvent(true)} style={{ ...S.btnPrimary, flex: 1, fontSize: 12 }}>+ Add Event</button>
                <button onClick={() => setShowPaste(true)} style={{ ...S.btnSecondary, flex: 1, fontSize: 12, borderColor: "#D4A574", color: "#D4A574" }}>Paste & Extract</button>
              </div>

              {/* Draggable Event List */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, paddingLeft: 2, paddingRight: 2 }}>
                <span style={S.label}>Events ({day.events.length})</span>
                <span style={{ fontSize: 10, color: "#C8BEB0", fontStyle: "italic" }}>drag to reorder</span>
              </div>

              {day.events.length === 0 && (
                <div style={{ textAlign: "center", padding: "40px 20px", color: "#C8BEB0" }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>~</div>
                  <div style={{ fontSize: 13 }}>No events yet. Add one or paste your booking details.</div>
                </div>
              )}

              {day.events.map((ev, i) => (
                <DraggableEventRow
                  key={`${di}-${i}-${ev.title}`}
                  event={ev} index={i} dayAccent={day.accent}
                  onRemove={() => removeEvent(di, i)}
                  onDragStart={(idx) => setDragFrom(idx)}
                  onDragOver={(idx) => setDragOver(idx)}
                  onDrop={(idx) => handleDrop(di, idx)}
                  isDragTarget={dragOver === i && dragFrom !== null && dragFrom !== i}
                />
              ))}

              {showAddEvent && (
                <div style={{ marginTop: 12 }}>
                  <AddEventForm onAdd={(ev) => addEventToDay(di, ev)} onCancel={() => setShowAddEvent(false)} />
                </div>
              )}

              {showPaste && (
                <SmartPasteModal onClose={() => setShowPaste(false)} onParsed={(events) => addParsedEvents(di, events)} />
              )}
            </div>
          );
        })()}

        {/* ═══ VIEW MODE ═══ */}
        {screen === "view" && (
          <>
            {/* Day Nav */}
            <div style={{ padding: "4px 20px 16px", display: "flex", gap: 4, overflowX: "auto", opacity: entered ? 1 : 0, transition: "all 0.8s ease 0.1s" }}>
              {trip.days.map((day, i) => (
                <button key={i} onClick={() => { setActiveDay(i); setExpandedEvent(null); }} style={{
                  display: "flex", flexDirection: "column", alignItems: "center",
                  padding: "10px 14px 12px", minWidth: 58,
                  background: activeDay === i ? "#FFFCF8" : "transparent",
                  border: "1px solid", borderColor: activeDay === i ? "#E0D8CC" : "transparent",
                  borderRadius: 14, cursor: "pointer",
                  transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)",
                  position: "relative", overflow: "hidden",
                  boxShadow: activeDay === i ? "0 4px 16px rgba(120,90,60,0.06)" : "none",
                }}>
                  {activeDay === i && <div style={{ position: "absolute", bottom: 0, left: "25%", right: "25%", height: 2.5, background: day.accent, borderRadius: "2px 2px 0 0" }} />}
                  <span style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: activeDay === i ? day.accent : "#B8A99A", fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, marginBottom: 3 }}>{getWeekday(day.date).slice(0, 3)}</span>
                  <span style={{ fontSize: 18, fontWeight: activeDay === i ? 600 : 400, color: activeDay === i ? "#2C2520" : "#A0937D", fontFamily: "'Cormorant Garamond', serif", lineHeight: 1 }}>{formatDateShort(day.date).split(" ")[1]}</span>
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeDay === null && (
              <div style={{ padding: "8px 20px 80px", opacity: entered ? 1 : 0, transition: "opacity 0.6s ease 0.2s" }}>
                {trip.days.map((day, i) => (
                  <button key={i} onClick={() => { setActiveDay(i); setExpandedEvent(null); }} style={{
                    display: "flex", alignItems: "center", gap: 16, width: "100%", textAlign: "left",
                    padding: "16px 18px", background: "#FFFCF8", border: "1px solid #EAE2D6",
                    borderRadius: 14, cursor: "pointer", marginBottom: 5, transition: "all 0.3s ease", color: "#2C2520",
                  }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = `${day.accent}55`; e.currentTarget.style.transform = "translateX(3px)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#EAE2D6"; e.currentTarget.style.transform = "translateX(0)"; }}
                  >
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: `${day.accent}0e`, border: `1px solid ${day.accent}20`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: day.accent }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: -0.2 }}>{day.label}</div>
                      <div style={{ fontSize: 12, color: "#A0937D", marginTop: 2 }}>{day.events.length} event{day.events.length !== 1 ? "s" : ""}</div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: day.accent, fontFamily: "'IBM Plex Mono', monospace" }}>{formatDateShort(day.date)}</div>
                      <div style={{ fontSize: 10, color: "#C8BEB0", marginTop: 3 }}>{getWeekday(day.date)}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Day Detail */}
            {activeDay !== null && currentDay && (
              <div style={{ padding: "0 20px 80px", animation: "fadeSlideIn 0.4s ease" }}>
                <div style={{ padding: "20px 22px", borderRadius: 16, background: `linear-gradient(145deg, ${currentDay.accent}0a, ${currentDay.accent}04)`, border: `1px solid ${currentDay.accent}18`, marginBottom: 18, position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: -30, right: -30, width: 100, height: 100, borderRadius: "50%", background: `${currentDay.accent}06` }} />
                  <div style={{ fontSize: 10, letterSpacing: 2.5, textTransform: "uppercase", color: currentDay.accent, fontFamily: "'IBM Plex Mono', monospace", fontWeight: 600, marginBottom: 8, position: "relative" }}>{getWeekday(currentDay.date)} · {formatDateShort(currentDay.date)}</div>
                  <div style={{ fontSize: 28, fontWeight: 400, letterSpacing: -1, fontFamily: "'Cormorant Garamond', serif", color: "#2C2520", position: "relative" }}>{currentDay.label}</div>
                </div>

                {/* Day Notes (view mode) */}
                {currentDay.notes && (
                  <div style={{
                    padding: "14px 18px", borderRadius: 12, marginBottom: 18,
                    background: `${currentDay.accent}06`,
                    border: `1px solid ${currentDay.accent}12`,
                    display: "flex", gap: 12, alignItems: "flex-start",
                  }}>
                    <div style={{ width: 3, minHeight: 20, borderRadius: 2, background: currentDay.accent, opacity: 0.4, flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: 13, color: "#6B5E50", lineHeight: 1.65, fontStyle: "italic" }}>{currentDay.notes}</div>
                  </div>
                )}

                <div style={{ ...S.label, marginBottom: 8, paddingLeft: 4 }}>Schedule</div>
                {currentDay.events.length === 0 && (
                  <div style={{ textAlign: "center", padding: "40px 20px", color: "#C8BEB0" }}>
                    <div style={{ fontSize: 13 }}>No events. Switch to Edit mode to add some.</div>
                  </div>
                )}
                {currentDay.events.map((ev, i) => (
                  <EventRow key={`${activeDay}-${i}`} event={ev} dayAccent={currentDay.accent} isExpanded={expandedEvent === i} onToggle={() => setExpandedEvent(expandedEvent === i ? null : i)} delay={60 + i * 45} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
