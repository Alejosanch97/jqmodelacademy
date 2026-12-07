import { useState, useEffect, useRef, useCallback } from "react";
import "../Styles/home.css";

/* ════════════════════════════════════════════════════════════════
   JQ MODEL ACADEMY — Linktree "Le Studio"
   ────────────────────────────────────────────────────────────────
   • Set de fotografía: toca un rollo de papel y se desenrolla un fondo
     nuevo; toda la página cambia de color.
   • La luz del estudio sigue el dedo/mouse y el logo proyecta sombra.
   • Polaroid de casting: usa la cámara del celular, toma la foto en
     blanco y negro con el marco JQ y se puede guardar o compartir.
     La foto NO se sube a ningún lado: se queda en el celular.
   Todo lo editable está en DATA.
   ════════════════════════════════════════════════════════════════ */

/* ═══════════════ DATA ═══════════════ */
const WHATSAPP = "573009436949";
const SITE = "https://www.jqmodelmanagement.com";
const wa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const WA_INSCRIBIR = wa("Hola JQ Model Academy ✨ quiero inscribirme. ¿Cuándo empieza la próxima cohorte?");
const WA_ASESORIA = wa("Hola JQ ✨ quiero agendar la asesoría virtual “¿Puedo ser modelo?”.");

const LINKS = [
	{ t: "Inscríbete", s: "Reserva tu cupo por WhatsApp", url: WA_INSCRIBIR, icon: "whatsapp", star: true },
	{ t: "¿Puedo ser modelo?", s: "Agenda una asesoría virtual", url: WA_ASESORIA, icon: "chat" },
	{ t: "Curso virtual", s: "Aprende desde cualquier ciudad", url: `${SITE}/services-5-1`, icon: "play" },
	{ t: "Casting virtual", s: "Postúlate a JQ Model Management", url: SITE, icon: "star" },
	{ t: "Página web", s: "jqmodelmanagement.com", url: SITE, icon: "globe" },
];

const SOCIAL = [
	{ k: "instagram", label: "Academia", url: "https://www.instagram.com/jqmodelacademy/" },
	{ k: "instagram", label: "Agencia", url: "https://www.instagram.com/jqmodelmgmt/" },
	{ k: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@jhobaneldelmodelaje" },
	{ k: "youtube", label: "YouTube", url: "https://www.youtube.com/@JQmodelmgmt" },
];

const SEDES = [
	{ c: "Bogotá", dir: "Calle 37 #13a-26, local 2", q: "JQ Management Bogotá Calle 37 13a-26" },
	{ c: "Medellín", dir: "Transversal 39B #72-117, int. 201, Laureles", q: "JQ Management Medellín Transversal 39B 72-117" },
];

// La "comp card" de la academia (como la ficha de un modelo). Edita libremente.
const FICHA = [
	["Sedes", "Bogotá y Medellín"],
	["Modalidad", "Presencial y virtual"],
	["Formación", "Pasarela, pose y seguridad"],
	["Profesores", "Modelos en ejercicio"],
	["Comunidad", "13,8 mil en Instagram"],
];

const TAPE = ["Pasarela", "Pose", "Casting", "Polaroids", "Actitud", "Presencia", "Tu mejor versión"];

// Fondos de estudio. Cada uno cambia TODA la página.
const PAPERS = [
	{ id: "salvia", name: "Salvia", paper: "#b9c3be", paper2: "#9aa8a2", light: "#e8ecea", ink: "#17211f", soft: "#46524f", acc: "#1f3b35", accInk: "#eef2ef", card: "#f4f6f4", glow: "rgba(255,255,255,0.6)", shade: "rgba(23,33,31,0.42)" },
	{ id: "lino", name: "Lino", paper: "#e3d6c2", paper2: "#cbb99d", light: "#f6f0e6", ink: "#2a2017", soft: "#6d5c48", acc: "#6f4429", accInk: "#fbf6ee", card: "#fdfaf4", glow: "rgba(255,252,244,0.7)", shade: "rgba(60,40,20,0.38)" },
	{ id: "rosa", name: "Palo de rosa", paper: "#d9b2ab", paper2: "#c0918a", light: "#f5e6e3", ink: "#3a1a1d", soft: "#7a4b4e", acc: "#6b1f2b", accInk: "#fbeeed", card: "#fdf5f3", glow: "rgba(255,246,244,0.65)", shade: "rgba(70,20,25,0.36)" },
	{ id: "oliva", name: "Oliva", paper: "#5b5f3d", paper2: "#44472d", light: "#e9e4cf", ink: "#f1ecda", soft: "#cfc9ad", acc: "#e3cf86", accInk: "#2b2c18", card: "#f3eedd", cardInk: "#2b2c18", glow: "rgba(255,246,210,0.3)", shade: "rgba(15,16,6,0.55)" },
	{ id: "noche", name: "Noche", paper: "#1c1b1a", paper2: "#0f0e0e", light: "#2a2826", ink: "#efe9df", soft: "#a39b90", acc: "#c9ae7c", accInk: "#1b1a19", card: "#f1ebe1", cardInk: "#1b1a19", glow: "rgba(255,236,205,0.16)", shade: "rgba(0,0,0,0.7)" },
];
const DEFAULT_PAPER = "salvia";
const STORE = "jq-paper";

/* ═══════════════ HELPERS ═══════════════ */
const vars = (t) => ({
	"--paper": t.paper, "--paper2": t.paper2, "--light": t.light, "--ink": t.ink, "--soft": t.soft,
	"--acc": t.acc, "--acc-ink": t.accInk, "--card": t.card, "--card-ink": t.cardInk || t.ink, "--glow": t.glow, "--shade": t.shade,
});
const loadPaper = () => {
	try {
		const id = localStorage.getItem(STORE);
		return PAPERS.find((p) => p.id === id) || PAPERS.find((p) => p.id === DEFAULT_PAPER);
	} catch {
		return PAPERS.find((p) => p.id === DEFAULT_PAPER);
	}
};
const maps = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* sin vibración */ } };

/* ═══════════════ ICONS ═══════════════ */
const Icon = ({ name, size = 20 }) => {
	const p = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
	switch (name) {
		case "instagram": return <svg {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" /></svg>;
		case "tiktok": return <svg {...p}><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 3c.5 2.6 2.4 4.4 5 4.6" /></svg>;
		case "youtube": return <svg {...p}><rect x="2.5" y="5.5" width="19" height="13" rx="3.5" /><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" /></svg>;
		case "whatsapp": return <svg {...p}><path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 15.7-4.5z" /><path d="M9 8.6c.2-.5.9-.6 1.2-.1l.7 1.3c.2.3.1.7-.2.9l-.5.4c.5 1.1 1.4 2 2.5 2.5l.4-.5c.2-.3.6-.4.9-.2l1.3.7c.5.3.4 1-.1 1.2-2.9 1.3-7.5-3.3-6.2-6.2z" fill="currentColor" stroke="none" /></svg>;
		case "chat": return <svg {...p}><path d="M4 5h16v11H9l-5 4z" /><path d="M9 10h6" /></svg>;
		case "play": return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 9.5v5l4.2-2.5z" fill="currentColor" /></svg>;
		case "star": return <svg {...p}><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /></svg>;
		case "globe": return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" /></svg>;
		case "arrow": return <svg {...p}><path d="M7 17L17 7M9 7h8v8" /></svg>;
		case "pin": return <svg {...p}><path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z" /><circle cx="12" cy="9.8" r="2.3" /></svg>;
		case "share": return <svg {...p}><path d="M12 15V3M7.5 7.5L12 3l4.5 4.5" /><path d="M5 12v7h14v-7" /></svg>;
		case "camera": return <svg {...p}><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z" /><circle cx="12" cy="13.2" r="3.4" /></svg>;
		case "download": return <svg {...p}><path d="M12 3v12M7.5 10.5L12 15l4.5-4.5" /><path d="M5 19h14" /></svg>;
		case "redo": return <svg {...p}><path d="M4 12a8 8 0 1 0 2.5-5.8" /><path d="M4 4v5h5" /></svg>;
		default: return null;
	}
};

/* ═══════════════ LOGO ═══════════════
   Q: óvalo alto (gruesa a los lados, fina arriba/abajo).
   J: el palito. Su remate se apoya SOBRE el borde superior del óvalo,
   baja, cruza la base de la Q y se vuelve la cola.                   */
const Monogram = ({ className = "", draw = false }) => (
	<svg className={`jq-logo ${className} ${draw ? "draw" : ""}`} viewBox="0 0 200 262" role="img" aria-label="JQ">
		<path className="jq-logo-q" fillRule="evenodd" d="M90 13 A75 112 0 1 1 89.9 13 Z M90 20 A57 105 0 1 0 90.1 20 Z" />
		<path className="jq-logo-j" d="M71 21 Q90 18.6 109 21 V27.5 H71 Z" />
		<path className="jq-logo-j jq-logo-stem" d="M75 27 H93 L105 196 C108 220 124 231 149 232 H176 L173 244 H145 C112 244 92 229 87 203 Z" />
		<path className="jq-logo-hair" d="M72 28 L87 186" />
	</svg>
);

/* Sello giratorio */
const Seal = () => (
	<svg className="jq-seal" viewBox="0 0 120 120" aria-hidden="true">
		<defs><path id="jq-circle" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" /></defs>
		<circle cx="60" cy="60" r="58" className="jq-seal-bg" />
		<circle cx="60" cy="60" r="33" className="jq-seal-ring" />
		<text><textPath href="#jq-circle" textLength="274" lengthAdjust="spacing">Escuela de modelaje ✦ Bogotá ✦ Medellín ✦</textPath></text>
		<g transform="translate(47 43) scale(0.13)"><path className="jq-seal-q" fillRule="evenodd" d="M90 13 A75 112 0 1 1 89.9 13 Z M90 20 A57 105 0 1 0 90.1 20 Z" /><path className="jq-seal-q" d="M75 27 H93 L105 196 C108 220 124 231 149 232 H176 L173 244 H145 C112 244 92 229 87 203 Z" /><path className="jq-seal-q" d="M71 21 Q90 18.6 109 21 V27.5 H71 Z" /></g>
	</svg>
);

/* ═══════════════ SET DE FOTOGRAFÍA ═══════════════ */
const StudioSet = ({ paper, next, onPick }) => {
	const ref = useRef(null);
	const touched = useRef(0);

	useEffect(() => {
		const set = ref.current;
		if (!set) return;
		const piece = set.querySelector(".jq-piece");
		const place = (x, y) => {
			const r = set.getBoundingClientRect();
			const lx = Math.max(0, Math.min(r.width, x - r.left));
			const ly = Math.max(0, Math.min(r.height, y - r.top));
			const pr = piece.getBoundingClientRect();
			const dx = (lx - (pr.left - r.left + pr.width / 2)) / r.width;
			const dy = (ly - (pr.top - r.top + pr.height / 2)) / r.height;
			set.style.setProperty("--x", `${lx}px`);
			set.style.setProperty("--y", `${ly}px`);
			set.style.setProperty("--sx", `${(-dx * 80).toFixed(1)}px`);
			set.style.setProperty("--sk", `${(-dx * 40).toFixed(1)}deg`);
			set.style.setProperty("--ss", `${(1 + Math.abs(dx) * 0.8 + Math.max(0, -dy) * 0.5).toFixed(2)}`);
			set.style.setProperty("--lx", `${(-dx * 16).toFixed(1)}px`);
			set.style.setProperty("--ly", `${(8 - dy * 14).toFixed(1)}px`);
			set.style.setProperty("--rot", `${(Math.atan2(ly - 70, lx - 30) * 57.3 - 90).toFixed(1)}deg`);
		};
		const move = (e) => {
			touched.current = performance.now();
			place(e.clientX, e.clientY);
		};
		window.addEventListener("pointermove", move, { passive: true });
		window.addEventListener("pointerdown", move, { passive: true });

		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		let raf;
		const t0 = performance.now();
		const loop = (now) => {
			if (!reduce && now - touched.current > 2600) {
				const r = set.getBoundingClientRect();
				const t = (now - t0) / 1000;
				place(r.left + r.width * (0.5 + 0.34 * Math.sin(t * 0.5)), r.top + r.height * (0.35 + 0.12 * Math.sin(t * 0.8 + 1)));
			}
			raf = requestAnimationFrame(loop);
		};
		const r0 = set.getBoundingClientRect();
		place(r0.left + r0.width * 0.3, r0.top + r0.height * 0.3);
		raf = requestAnimationFrame(loop);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener("pointermove", move);
			window.removeEventListener("pointerdown", move);
		};
	}, []);

	return (
		<div className="jq-set" ref={ref}>
			{/* papel actual + papel nuevo que se desenrolla */}
			<div className="jq-sweep" style={{ "--c": paper.paper, "--c2": paper.paper2, "--cl": paper.light }} />
			{next && <div key={next.id} className="jq-sweep unroll" style={{ "--c": next.paper, "--c2": next.paper2, "--cl": next.light }} />}
			<div className="jq-set-light" aria-hidden="true" />

			{/* barra con los rollos */}
			<div className="jq-bar" aria-hidden="true" />
			<div className="jq-rolls" role="radiogroup" aria-label="Color del fondo">
				{PAPERS.map((p) => {
					const on = (next || paper).id === p.id;
					return (
						<button
							key={p.id}
							type="button"
							role="radio"
							aria-checked={on}
							aria-label={`Fondo ${p.name}`}
							className={`jq-roll ${on ? "on" : ""}`}
							style={{ "--c": p.paper, "--c2": p.paper2 }}
							onClick={() => onPick(p)}
						/>
					);
				})}
			</div>

			{/* trípodes */}
			<span className="jq-stand l" aria-hidden="true"><i /></span>
			<span className="jq-stand r" aria-hidden="true"><i /></span>

			{/* softbox que apunta hacia la luz */}
			<span className="jq-softbox" aria-hidden="true"><i /></span>

			<div className="jq-piece">
				<span className="jq-shadow" aria-hidden="true" />
				<Monogram draw />
			</div>

			<p className="jq-set-cap"><span key={(next || paper).id}>Fondo <em>{(next || paper).name}</em></span> · toca un rollo</p>
		</div>
	);
};

/* ═══════════════ POLAROID DE CASTING (cámara real) ═══════════════ */
// Pasa la imagen del lienzo a blanco y negro píxel por píxel (funciona también en iPhone)
const toBW = (ctx, x, y, w, h) => {
	const im = ctx.getImageData(x, y, w, h);
	const d = im.data;
	for (let i = 0; i < d.length; i += 4) {
		let g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
		g = (g - 128) * 1.15 + 132; // un poco más de contraste, tipo polaroid
		g = g < 0 ? 0 : g > 255 ? 255 : g;
		d[i] = d[i + 1] = d[i + 2] = g;
	}
	ctx.putImageData(im, x, y);
};

const Polaroid = () => {
	const [state, setState] = useState("idle"); // idle | starting | live | flash | shot | error
	const [photo, setPhoto] = useState(null);
	const [err, setErr] = useState("");
	const videoRef = useRef(null);
	const streamRef = useRef(null);
	const num = useRef(String(Math.floor(Math.random() * 900) + 100));
	const d = new Date();
	const fecha = `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`;

	const stop = () => {
		streamRef.current?.getTracks().forEach((t) => t.stop());
		streamRef.current = null;
	};
	useEffect(() => stop, []);

	// Conecta la cámara al <video> cuando ya existe en pantalla
	useEffect(() => {
		const v = videoRef.current;
		if ((state === "starting" || state === "live") && v && streamRef.current && v.srcObject !== streamRef.current) {
			v.srcObject = streamRef.current;
			const go = () => v.play().then(() => setState("live")).catch(() => {});
			if (v.readyState >= 1) go();
			else v.onloadedmetadata = go;
		}
	}, [state]);

	const open = async () => {
		setErr("");
		if (!navigator.mediaDevices?.getUserMedia) {
			setErr("Tu navegador no permite usar la cámara aquí. Abre la página en Chrome o Safari.");
			setState("error");
			return;
		}
		try {
			const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
			streamRef.current = s;
			setState("starting");
		} catch (e) {
			setErr(e?.name === "NotAllowedError"
				? "Necesitamos permiso para usar la cámara. Actívalo en el candado de la barra de direcciones."
				: "No pudimos abrir la cámara. Revisa que ninguna otra app la esté usando.");
			setState("error");
		}
	};

	const shoot = async () => {
		const v = videoRef.current;
		if (!v || !v.videoWidth) {
			setErr("La cámara todavía no muestra imagen. Espera un segundo y vuelve a intentar.");
			return;
		}
		buzz(30);
		setState("flash");
		try { await document.fonts?.ready; } catch { /* ok */ }
		const W = 1080, H = 1320, P = 64, S = W - P * 2;
		const c = document.createElement("canvas");
		c.width = W; c.height = H;
		const x = c.getContext("2d");
		x.fillStyle = "#fbf9f4"; x.fillRect(0, 0, W, H);
		const side = Math.min(v.videoWidth, v.videoHeight);
		x.save();
		x.translate(P + S, P); x.scale(-1, 1); // espejo, como un selfie
		x.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, S, S);
		x.restore();
		toBW(x, P, P, S, S);
		x.fillStyle = "#2b241e";
		x.font = "italic 66px 'Bodoni Moda', Didot, serif";
		x.fillText("JQ Model Academy", P + 6, P + S + 104);
		x.font = "italic 40px 'Bodoni Moda', Didot, serif";
		x.fillStyle = "#6d6258";
		x.fillText(`Casting n.º ${num.current}`, P + 6, P + S + 164);
		x.textAlign = "right";
		x.fillText(fecha, W - P - 6, P + S + 164);
		setPhoto(c.toDataURL("image/jpeg", 0.92));
		stop();
		setTimeout(() => setState("shot"), 600);
	};

	const save = () => {
		const a = document.createElement("a");
		a.href = photo;
		a.download = `polaroid-jq-casting-${num.current}.jpg`;
		a.click();
	};
	const share = async () => {
		try {
			const blob = await (await fetch(photo)).blob();
			const file = new File([blob], `polaroid-jq-${num.current}.jpg`, { type: "image/jpeg" });
			if (navigator.canShare?.({ files: [file] })) {
				await navigator.share({ files: [file], title: "Mi polaroid de casting · JQ Model Academy", text: "@jqmodelacademy" });
			} else save();
		} catch { /* cancelado */ }
	};
	const again = () => { setPhoto(null); open(); };
	const camOn = state === "starting" || state === "live" || state === "flash";

	return (
		<section className="jq-cast">
			{state === "flash" && <div className="jq-flash" aria-hidden="true" />}
			<header className="jq-head">
				<h2>Tu <em>polaroid</em><br />de casting</h2>
				<p>Las agencias piden polaroids: fotos sin filtros ni maquillaje. Tómate la tuya con la cámara del celular. La foto se queda en tu teléfono.</p>
			</header>

			<div className={`jq-pola ${state}`}>
				<div className="jq-pola-pic">
					{state === "idle" && (
						<button type="button" className="jq-pola-open" onClick={open}>
							<span className="jq-pola-lens"><Icon name="camera" size={24} /></span>
							<b>Abrir cámara</b>
						</button>
					)}
					{camOn && <video ref={videoRef} playsInline muted autoPlay />}
					{state === "starting" && <span className="jq-pola-wait">Encendiendo cámara…</span>}
					{state === "shot" && photo && <img src={photo} alt="Tu polaroid de casting" />}
					{state === "error" && (
						<div className="jq-pola-err">
							<span className="jq-pola-you">Tú.</span>
							<button type="button" className="jq-chip light" onClick={open}><Icon name="redo" size={15} /> Intentar de nuevo</button>
						</div>
					)}
				</div>
				<div className="jq-pola-cap">
					<span>Casting n.º {num.current}</span>
					<span>{fecha}</span>
				</div>
			</div>

			{err && <p className="jq-pola-msg" role="status">{err}</p>}

			<div className="jq-pola-actions">
				{state === "live" && (
					<button type="button" className="jq-shutter" onClick={shoot} aria-label="Tomar foto"><i /></button>
				)}
				{state === "shot" && (
					<>
						<button type="button" className="jq-chip" onClick={share}><Icon name="share" size={16} /> Compartir</button>
						<button type="button" className="jq-chip" onClick={save}><Icon name="download" size={16} /> Guardar</button>
						<button type="button" className="jq-chip ghost" onClick={again}><Icon name="redo" size={16} /> Otra</button>
					</>
				)}
			</div>

			<div className={`jq-verdict ${state === "shot" ? "in" : ""}`}>
				<p><b>Sí, tienes lo que buscan.</b> No buscamos un molde, buscamos ganas de crecer. El primer paso es una asesoría.</p>
				<a className="jq-verdict-cta" href={WA_ASESORIA} target="_blank" rel="noreferrer">
					Agendar mi asesoría <Icon name="arrow" size={16} />
				</a>
			</div>
		</section>
	);
};

/* ═══════════════ HOME ═══════════════ */
export const Home = () => {
	const [paper, setPaper] = useState(loadPaper);
	const [next, setNext] = useState(null);
	const [lit, setLit] = useState(false);
	const [swing, setSwing] = useState(null);
	const [dock, setDock] = useState(false);
	const [toast, setToast] = useState("");
	const timers = useRef([]);
	const railRef = useRef(null);

	useEffect(() => {
		const t = setTimeout(() => setLit(true), 300);
		return () => { clearTimeout(t); timers.current.forEach(clearTimeout); };
	}, []);

	useEffect(() => {
		try { localStorage.setItem(STORE, paper.id); } catch { /* sin storage */ }
		document.body.style.background = paper.paper;
		const meta = document.querySelector('meta[name="theme-color"]');
		if (meta) meta.content = paper.paper;
	}, [paper]);

	// Botón flotante: aparece cuando el riel de links sale de pantalla
	// y se esconde mientras ves la polaroid o el cierre (para no tapar sus botones)
	useEffect(() => {
		const rail = railRef.current;
		const others = [...document.querySelectorAll(".jq-cast, .jq-final")];
		if (!rail) return;
		const st = { past: false, busy: new Set() };
		const update = () => setDock(st.past && st.busy.size === 0);
		const io = new IntersectionObserver((entries) => {
			entries.forEach((e) => {
				if (e.target === rail) st.past = !e.isIntersecting && e.boundingClientRect.top < 0;
				else if (e.isIntersecting) st.busy.add(e.target);
				else st.busy.delete(e.target);
			});
			update();
		}, { threshold: 0 });
		io.observe(rail);
		others.forEach((o) => io.observe(o));
		return () => io.disconnect();
	}, []);

	const pick = useCallback((p) => {
		if (p.id === paper.id || next) return;
		buzz([10, 40, 10]);
		timers.current.forEach(clearTimeout);
		setNext(p);
		timers.current = [
			setTimeout(() => setPaper(p), 900),
			setTimeout(() => setNext(null), 1000),
		];
	}, [paper.id, next]);

	const touchTag = (k) => {
		setSwing(null);
		requestAnimationFrame(() => setSwing(k));
		buzz(12);
	};

	const share = async () => {
		const data = { title: "JQ Model Academy", text: "Escuela de modelaje · Bogotá y Medellín ✨", url: window.location.href };
		try {
			if (navigator.share) return await navigator.share(data);
			await navigator.clipboard.writeText(data.url);
			setToast("Link copiado");
			setTimeout(() => setToast(""), 2200);
		} catch { /* cancelado */ }
	};

	return (
		<div className={`jq paper-${paper.id} ${lit ? "lit" : ""}`} style={vars(paper)}>
			<main className="jq-page">
				{/* ─── CABECERA ─── */}
				<header className="jq-top">
					<span className="jq-pill"><i /> Inscripciones abiertas</span>
					<button type="button" className="jq-round" onClick={share} aria-label="Compartir"><Icon name="share" size={18} /></button>
				</header>

				<section className="jq-hero">
					<p className="jq-kicker">JQ <span>escuela de modelaje</span></p>
					<h1 className="jq-word" aria-label="JQ Model Academy">
						<span className="m">Model</span>
						<span className="a">Academy</span>
					</h1>
					<p className="jq-motto">No prometemos convertirte en modelo.<br /><em>Sí en tu mejor versión.</em></p>
				</section>

				<div className="jq-set-wrap">
					<StudioSet paper={paper} next={next} onPick={pick} />
					<Seal />
				</div>

				<div className="jq-tape" aria-hidden="true">
					<div>{[...TAPE, ...TAPE, ...TAPE].map((t, k) => <span key={k}>{t}<i>✦</i></span>)}</div>
				</div>

				{/* ─── LINKS ─── */}
				<section className="jq-links" ref={railRef}>
					<header className="jq-sh">
						<h2>Empieza <em>aquí</em></h2>
						<small>Toca una etiqueta</small>
					</header>
					<div className="jq-rail">
						<ol>
							{LINKS.map((l, k) => (
								<li key={k} style={{ "--d": `${1.4 + k * 0.1}s` }}>
									<a
										href={l.url}
										target="_blank"
										rel="noreferrer"
										className={`jq-tag ${l.star ? "star" : ""} ${swing === k ? "swing" : ""}`}
										onPointerDown={() => touchTag(k)}
									>
										<span className="jq-tag-eye" aria-hidden="true" />
										<span className="jq-tag-ic"><Icon name={l.icon} size={19} /></span>
										<span className="jq-tag-t">
											{l.star && <em className="jq-tag-badge">Cupos abiertos</em>}
											<b>{l.t}</b>
											<small>{l.s}</small>
										</span>
										<span className="jq-tag-a"><Icon name="arrow" size={17} /></span>
									</a>
								</li>
							))}
						</ol>
					</div>
				</section>

				{/* ─── COMP CARD ─── */}
				<section className="jq-comp-wrap">
					<header className="jq-sh">
						<h2>La <em>ficha</em></h2>
						<small>Comp card de la academia</small>
					</header>
					<article className="jq-comp">
						<div className="jq-comp-top">
							<div className="jq-comp-photo"><Monogram /></div>
							<div className="jq-comp-name">
								<small>Comp card · {new Date().getFullYear()}</small>
								<h3>JQ Model<br /><em>Academy</em></h3>
							</div>
						</div>
						<dl>
							{FICHA.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
						</dl>
						<p className="jq-comp-foot">El modelaje como herramienta de transformación.</p>
					</article>
				</section>

				<Polaroid />

				{/* ─── CIERRE ─── */}
				<section className="jq-final">
					<h2>¿Listo para tu <em>primera pasarela?</em></h2>
					<a className="jq-big" href={WA_INSCRIBIR} target="_blank" rel="noreferrer">
						<span className="jq-big-ic"><Icon name="whatsapp" size={22} /></span>
						<span className="jq-big-t"><small>WhatsApp · +57 300 943 6949</small><b>Quiero inscribirme</b></span>
						<span className="jq-big-a"><Icon name="arrow" size={18} /></span>
					</a>
					<div className="jq-socials">
						{SOCIAL.map((s, k) => (
							<a key={k} href={s.url} target="_blank" rel="noreferrer"><Icon name={s.k} size={16} /> {s.label}</a>
						))}
					</div>
					<div className="jq-sedes">
						{SEDES.map((s) => (
							<a key={s.c} href={maps(s.q)} target="_blank" rel="noreferrer">
								<Icon name="pin" size={16} />
								<span><b>{s.c}</b><small>{s.dir}</small></span>
								<em>Cómo llegar</em>
							</a>
						))}
					</div>
					<footer className="jq-foot">
						<Monogram className="sm" />
						<small>© {new Date().getFullYear()} JQ Model Management · diseño <a href="https://github.com/Alejosanch97" target="_blank" rel="noreferrer">Nébula Estudio</a></small>
					</footer>
				</section>
			</main>

			{/* ─── BOTÓN FLOTANTE ─── */}
			<a className={`jq-dock ${dock ? "on" : ""}`} href={WA_INSCRIBIR} target="_blank" rel="noreferrer" aria-hidden={!dock} tabIndex={dock ? 0 : -1}>
				<span className="jq-dock-dot" />
				<span>Inscríbete · cupos abiertos</span>
				<i><Icon name="whatsapp" size={18} /></i>
			</a>

			{toast && <div className="jq-toast">{toast}</div>}
			<div className="jq-dark" aria-hidden="true" />
		</div>
	);
};
