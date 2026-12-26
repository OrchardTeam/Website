const $ = id => document.getElementById(id), still = matchMedia("(prefers-reduced-motion:reduce)").matches;

const shots = $("shots"), go = by => shots.scrollBy({ left: by * (shots.firstElementChild.offsetWidth + 18), behavior: still ? "auto" : "smooth" });
const slide = $("slide"), far = () => shots.scrollWidth - shots.clientWidth;
const follow = () => { const at = far() > 0 ? shots.scrollLeft / far() : 0; slide.value = at * 1000; slide.style.setProperty("--at", at * 100 + "%"); };
slide.oninput = () => { shots.style.scrollSnapType = "none"; shots.scrollLeft = slide.value / 1000 * far(); };
slide.onchange = () => {
    const stops = [...shots.children].map(f => Math.max(0, Math.min(far(), f.offsetLeft - shots.offsetLeft + (f.offsetWidth - shots.clientWidth) / 2)));
    const near = stops.reduce((a, b) => Math.abs(b - shots.scrollLeft) < Math.abs(a - shots.scrollLeft) ? b : a);
    shots.scrollTo({ left: near, behavior: still ? "auto" : "smooth" });
    setTimeout(() => shots.style.scrollSnapType = "", 500);
};
shots.addEventListener("scroll", follow, { passive: true });
$("prev").onclick = () => go(-1);
$("next").onclick = () => go(1);
shots.onkeydown = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(e.key === "ArrowLeft" ? -1 : 1); } };

const shade = () => { const t = Math.min(1, scrollY / innerHeight); $("shade").style.opacity = .3 + .12 * t; $("nav").classList.toggle("low", t > .1); };
addEventListener("scroll", shade, { passive: true });
shade();

const bar = $("scroll"), thumb = bar.firstElementChild, page = document.documentElement;
const fit = () => {
    const all = page.scrollHeight, tall = bar.clientHeight, size = Math.max(40, tall * innerHeight / all);
    bar.style.visibility = all > innerHeight + 1 ? "" : "hidden";
    thumb.style.height = size + "px";
    thumb.style.top = (tall - size) * scrollY / Math.max(1, all - innerHeight) + "px";
};
let grab = null;
bar.onpointerdown = e => {
    e.preventDefault();
    bar.setPointerCapture(e.pointerId);
    bar.classList.add("held");
    const box = thumb.getBoundingClientRect();
    grab = e.clientY >= box.top && e.clientY <= box.bottom ? e.clientY - box.top : box.height / 2;
    drag(e);
};
const drag = e => {
    if (grab === null) return;
    const box = bar.getBoundingClientRect(), at = (e.clientY - box.top - grab) / (box.height - thumb.offsetHeight);
    scrollTo({ top: at * (page.scrollHeight - innerHeight), behavior: "instant" });
};
bar.onpointermove = drag;
bar.onpointerup = bar.onpointercancel = () => { grab = null; bar.classList.remove("held"); };
addEventListener("scroll", fit, { passive: true });
const sized = new ResizeObserver(fit);
sized.observe(document.body);
sized.observe(bar);