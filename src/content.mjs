import fs from 'node:fs';
export const essays = JSON.parse(fs.readFileSync(new URL('./essays.json', import.meta.url)));
export const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'’');
const THEMES = [
  ['power','Power & institutions',['politics','institutions','policy','united-states','immigration','organizing']],
  ['philosophy','Philosophy & the self',['philosophy','psychology','religion','taoism']],
  ['money','Money & work',['economics','labor','work','productivity']],
  ['technology','Technology & attention',['technology','attention','design','ai','rag','retrieval','llms']],
  ['place','Place & climate',['environment','urban','community','climate','cities','housing']],
];
export const themes = THEMES.map(([slug,title]) => ({slug,title}));
for (const e of essays) {
  e.theme = 'other';
  for (const t of e.tags.map(x=>x.toLowerCase())) { const h = THEMES.find(x=>x[2].includes(t)); if (h) { e.theme = h[0]; break; } }
}
export const count = essays.length;
export const byTheme = (s) => essays.filter(e=>e.theme===s);
export const homeGroups = ['technology','money','philosophy'].map(s=>({...themes.find(t=>t.slug===s), items: byTheme(s).slice(0,2), n: byTheme(s).length}));
export const fmt = (d) => new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
export const fmtShort = (d) => new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
export const projects = [
  {slug:'cocoon', name:'Cocoon', thesis:'Lower the sensory load of the web', kicker:'Accessibility', blurb:'For people who find the web overwhelming: calmer feeds, less motion, and a breathing exercise one click away. No account, and nothing leaves their browser.', notes:['No account needed','Zero network calls','4 presets']},
  {slug:'verso', name:'Verso', thesis:'A diary for artworks, not visits', kicker:'Consumer app', blurb:'For museum-goers: log each work you stand in front of, even in a basement with no signal, and rate them later that evening. Letterboxd for paintings rather than visits.', notes:['10k Met works preloaded','Works offline','Rate later, in one queue']},
  {slug:'merge-gate', name:'merge-gate', thesis:'Decide what merges without a human', kicker:'Automation', blurb:'Keeps a fleet of repositories patched without one person reading every update. Updates that cannot change behaviour merge on their own; anything that could waits for a human.', notes:['~80 repos kept current','Behaviour changes always wait','163 tests']},
  {slug:'monkey-smp', name:'Monkey SMP', thesis:'A modded server players can join in one command', kicker:'Games', blurb:'For players who want a modded Minecraft season without an afternoon of setup: one installer on any platform, a live map, and a server that updates itself overnight.', notes:['170 server mods','Windows, macOS, Linux','v3.1.0 live']},
];
export const now = [['Latest essay','Five People, Five Phases'],['Reading','Designing Data-Intensive Applications, Martin Kleppmann'],['Last watched','The Princess Bride (1987), 3.5★']];
export const favourites = [['Favorite band','Arctic Monkeys'],['Favorite TV shows','One Piece / SpongeBob (tied)'],['Favorite city','Pasadena, CA'],['Camera','Fujifilm XT30 II']];
export const statement = 'I build AI and web tools that show their sources: retrieval that cites what it read, automation that only decides what it safely can. I also write essays about technology, attention and work.';
export const vivance = (cls='') => `Right now that work is <a class="${cls}" href="#">VivanceData</a>, which brings it to construction, HVAC, logistics and manufacturing businesses.`;
export const madeIntro = 'Four things I built, each written up as who it is for and what changes for them. All of them are running; none of them are demos.';
export const essaysIntro = 'Eighty-eight essays, grouped by what they are actually about. Technology leads here; the archive also argues about politics, philosophy and money.';
export const about = 'Southern California. Absurdism, film as a way of thinking, and music made at home. I climb, run, and surf badly enough to keep enjoying it.';
export const start = [
  ['Mostly arguments','Eighty-eight essays on power, attention, and what institutions are actually built to do.','Read the essays'],
  ['Who is writing this','An engineer and writer in Los Angeles who builds AI tools that show their sources.','About me'],
  ['What I’m doing now','Reading, watching, and building, each line honestly dated.','See now'],
];
export const nav = ['Writing','Projects','Garden','About','Experience','VivanceData'];
export const asks = ['What do you actually do?','How would you build a RAG system?','Why do you write about politics?'];
export const footer = [['Read',['Writing','Topics','Series','Podcast']],['Work',['Projects','Experience','Consulting','Uses']],['Garden',['Books','Movies','Music','Photography']],['Talk',['Ask','Guestbook','Contact','Links']]];

// essay body from the real MDX
const md = fs.readFileSync(new URL('./essay.mdx', import.meta.url),'utf8').replace(/export const meta = \{[\s\S]*?\n\};?/,'');
const inline = (s) => s.replace(/&/g,'&amp;').replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/(^|[\s(\[>])"/g,'$1“').replace(/"/g,(m,o,str)=> '”').replace(/href=[”“]([^”“]+)[”“]/g,'href="$1"').replace(/'/g,'’');
export const essay = essays[0];
export const assumed = 'People who have worked somewhere with more than one team and noticed that the software had the same number of pieces. No background in management theory assumed.';
export const sections = md.replace(/<AssumedAudience>[\s\S]*?<\/AssumedAudience>/,'').split(/^## /m).slice(1).map(b=>{const [h,...r]=b.split('\n');const ps=r.join('\n').trim().split(/\n\s*\n/).map(p=>p.replace(/\n/g,' ').trim()).filter(Boolean);return {h:h.trim(),id:h.trim().toLowerCase().replace(/[^a-z]+/g,'-'),words:ps.join(' ').split(/\s+/).length,ps:ps.map(p=>`<p>${inline(p)}</p>`)}});

export function rng(seed){let h=2166136261;for(const c of String(seed)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
export const base = `
@font-face{font-family:Hand;src:url(fonts/LorenzoHand-Bold.woff2);font-weight:700;size-adjust:125%;font-display:swap}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}body{margin:0;-webkit-font-smoothing:antialiased;overflow-x:clip}
h1,h2,h3,h4,p,ul,ol,figure,blockquote{margin:0;padding:0}ul,ol{list-style:none}img,svg,canvas{display:block;max-width:100%}
.hand{font-family:Hand,cursive;font-weight:700;letter-spacing:-.02em;line-height:1.08}
a{color:inherit}button,input{font:inherit;color:inherit}button{cursor:pointer}
.skip{position:absolute;left:-999px}.skip:focus{left:12px;top:12px;z-index:99;background:#fff;color:#000;padding:8px 12px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
html.still{scrollbar-width:none}html.still vercel-live-feedback{display:none!important}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;transition-duration:.01ms!important;scroll-behavior:auto!important}}
`;
export const page = ({title,css,body,js='',cls='',gl=false}) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>${base}${css}</style><script>{const D=document.documentElement,q=new URLSearchParams(location.search);if(q.has('still'))D.classList.add('still');else if(${gl}&&document.createElement('canvas').getContext('webgl2'))D.classList.add('gl');const b=q.get('bg')||q.get('fr');if(b){D.classList.add('gl','dom');addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.pin canvas,.one>canvas,.gr canvas').forEach(c=>c.style.background=q.has('fr')?'url('+b+') center/cover':'#'+b))}}</script></head><body class="${cls}"><a class="skip" href="#main">Skip to content</a>${body}<script>if(document.documentElement.classList.contains('still')){for(const e of document.body.children)e.setAttribute('aria-hidden','true')}${js}</script></body></html>`;
