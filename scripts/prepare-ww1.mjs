import fs from "node:fs";
import path from "node:path";

const INPUT = "ww1-input";
const OUT = "video";
const DURATION = 114.55;
const sourcePath = path.join(INPUT, "source.html");
const audioPath = path.join(INPUT, "narration.wav");

if (!fs.existsSync(sourcePath) || !fs.existsSync(audioPath)) {
  throw new Error("Upload ww1-input/source.html and ww1-input/narration.wav first.");
}

let html = fs.readFileSync(sourcePath, "utf8");

// Make browser GSAP visible to HyperFrames and deterministic across frame workers.
html = html.replace("import {gsap} from 'gsap';", "const gsap=window.gsap;");
html = html.replace("</head>", '<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>\n</head>');
html = html.replace("const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));", `const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let rngState=0x6d2b79f5;
const rand=()=>{rngState=(rngState+0x6D2B79F5)|0;let t=rngState;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};`);
html = html.replaceAll("Math.random()", "rand()");
const tickStart = html.indexOf("function tick(now){");
const tickEnd = html.indexOf("function togglePlay()", tickStart);
if (tickStart < 0 || tickEnd < 0) throw new Error("Could not locate realtime tick loop.");
html = html.slice(0, tickStart) + html.slice(tickEnd);
html = html.replace("await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));", "");
html = html.replaceAll("cancelAnimationFrame(recordRAF)", "clearTimeout(recordRAF)");
const exportStart = html.indexOf("$('#export').addEventListener('click'");
const exportEnd = html.indexOf("// Optional VO upload", exportStart);
if (exportStart < 0 || exportEnd < 0) throw new Error("Could not locate browser-only MediaRecorder export handler.");
html = html.slice(0, exportStart) + "// Browser-only MediaRecorder export disabled; HyperFrames owns final rendering.\n" + html.slice(exportEnd);

html = html.replaceAll("setTimeout(()=>recLoop(performance.now()),1000/FPS)", "requestAnimationFrame(recLoop)");
html = html.replace("resize();draw(0);tick(0);", "resize();draw(0);");

function replaceOnce(from, to, label) {
  if (!html.includes(from)) throw new Error("Missing expected source fragment: " + label);
  html = html.replace(from, to);
}

replaceOnce(
  '<div id="stage"><main id="frame">',
  '<div id="stage" data-composition-id="main" data-start="0" data-duration="114.55" data-width="1080" data-height="1920"><main id="frame">',
  "composition root"
);
replaceOnce(
  '<audio id="vo" preload="auto"></audio>',
  '<audio id="vo" preload="auto" src="./narration.wav" data-start="0" data-duration="114.55" data-track-index="0"></audio>',
  "narration audio element"
);
replaceOnce("#controls{position:absolute;", "#controls{display:none!important;position:absolute;", "hide interactive controls");
replaceOnce("const DURATION=60, FPS=30, W=540,H=960;", "const DURATION=114.55, FPS=30, W=540,H=960;", "composition duration");

const sceneTween = /;gsap\.fromTo\('#copy',\{y:14,opacity:\.25\},\{y:0,opacity:1,duration:\.7,ease:'power2\.out',overwrite:true\}\);/;
if (!sceneTween.test(html)) throw new Error("Could not locate setScene transition.");
html = html.replace(sceneTween, ";");

const drawReplacement = `function draw(t){
  const sourceT = clamp(t * 60 / DURATION, 0, 60);
  const i = sceneIndex(sourceT);
  setScene(i);
  const s = scenes[i];
  const shot = sampleShot(s, sourceT);
  camera.position.set(...shot.p);
  camera.lookAt(...shot.l);

  el.status.textContent = String(Math.floor(t/60)).padStart(2,'0') + ':' +
    String(Math.floor(t%60)).padStart(2,'0') + ' / 01:55';
  el.bar.style.width = (t / DURATION * 100) + '%';
  gradePass.uniforms.uTime.value = sourceT;

  world.rotation.y = Math.sin(sourceT*.12)*.012;
  people.forEach((f,i) => {
    f.position.y = -.62 + Math.sin(sourceT*1.55+i)*.025;
    f.rotation.y = Math.sin(sourceT*.48+i)*.055;
  });
  smoke.forEach((m,i) => {
    const base = smokeSeeds[i];
    m.position.y = base.y + ((sourceT*.52+i*1.13)%7);
    m.position.x = base.x + Math.sin(sourceT*.19+i)*.35;
    m.scale.set(1.25+(sourceT%3)*.11,2.1+(sourceT%4)*.19,1.25);
    m.material.opacity = .09 + Math.sin(sourceT*.7+i)*.018;
  });
  mist.forEach((m,i) => {
    const base = mistSeeds[i];
    m.position.x = base.x + Math.sin(sourceT*.08+i)*2;
    m.material.opacity = .035 + Math.sin(sourceT*.5+i)*.012;
  });
  dust.forEach((p,i) => {
    const base = dustSeeds[i];
    p.x = ((base.x + p.vx*sourceT*30) % frame.clientWidth + frame.clientWidth) % frame.clientWidth;
    p.y = ((base.y + p.vy*sourceT*30) % frame.clientHeight + frame.clientHeight) % frame.clientHeight;
  });
  label.alpha = .72 + .2*Math.sin(sourceT*2);
  label.y = frame.clientHeight*.205 + Math.sin(sourceT*.6)*4;
  composer.render();
  pixi.renderer.render({container:pixi.stage});
}`;
const drawPattern = /function draw\(t\)\{[\s\S]*?\}(?=\s*function resize)/;
if (!drawPattern.test(html)) throw new Error("Could not locate draw(t) function.");
html = html.replace(drawPattern, drawReplacement);

replaceOnce(
  "const label=new Text(",
  "const dustSeeds = dust.map(p => ({x:p.x,y:p.y}));\nconst label=new Text(",
  "dust seed positions"
);
replaceOnce(
  "scene.add(m);mist.push(m);}",
  "scene.add(m);mist.push(m);}\nconst mistSeeds = mist.map(m => ({x:m.position.x,y:m.position.y}));",
  "mist seed positions"
);
replaceOnce(
  "scene.add(puff);smoke.push(puff);}",
  "scene.add(puff);smoke.push(puff);}\nconst smokeSeeds = smoke.map(m => ({x:m.position.x,y:m.position.y}));",
  "smoke seed positions"
);

replaceOnce(
  "resize();draw(0);",
  `resize();
draw(0);
const hfClock = { time: 0 };
const hfTimeline = gsap.timeline({paused:true});
hfTimeline.to(hfClock, {
  time: DURATION,
  duration: DURATION,
  ease: "none",
  onUpdate: () => draw(hfClock.time)
}, 0);
window.__timelines = window.__timelines || {};
window.__timelines.main = hfTimeline;`,
  "HyperFrames timeline registration"
);

if (html.includes("tick(0);")) throw new Error("Realtime animation loop still starts.");
if (!html.includes('src="./narration.wav"')) throw new Error("Narration source was not embedded.");

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), html);
fs.copyFileSync(audioPath, path.join(OUT, "narration.wav"));
fs.writeFileSync(path.join(OUT, "package.json"), JSON.stringify({name:"ww1-hybrid-hyperframes",private:true,type:"module"},null,2)+"\n");
console.log("Prepared latest WW1 HTML: 1080x1920, 30 FPS, 114.55s with full narration.");
