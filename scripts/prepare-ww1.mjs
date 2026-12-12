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
function replaceOnce(from, to, label) {
  if (!html.includes(from)) throw new Error("Missing expected source fragment: " + label);
  html = html.replace(from, to);
}
replaceOnce(
  '<div id="stage"><div id="frame">',
  '<div id="stage" data-composition-id="main" data-start="0" data-duration="114.55" data-width="1080" data-height="1920"><audio id="narration" data-start="0" data-duration="114.55" data-track-index="0" src="./narration.wav"></audio><div id="frame">',
  "composition root"
);
replaceOnce("#controls{position:absolute;", "#controls{display:none!important;position:absolute;", "hide controls");
replaceOnce(
  "import { gsap } from 'gsap';",
  "import { gsap } from 'gsap';\nconst DURATION = 114.55;",
  "duration constant"
);

const drawReplacement = [
"function draw(t){",
"  const sourceT = Math.min(60, Math.max(0, t * 60 / DURATION));",
"  const found = scenes.findIndex(s => sourceT >= s.a && sourceT < s.b);",
"  const sidx = found < 0 ? scenes.length - 1 : found;",
"  setScene(sidx);",
"  const s = scenes[sidx];",
"  const local = Math.max(0, Math.min(1, (sourceT - s.a) / (s.b - s.a)));",
"  el.status.textContent = String(Math.floor(t/60)).padStart(2,'0') + ':' + String(Math.floor(t%60)).padStart(2,'0') + ' / 01:55';",
"  el.bar.style.width = (t / DURATION * 100) + '%';",
"  const previous = scenes[Math.max(0, sidx - 1)];",
"  const transition = sidx === 0 ? 1 : Math.min(1, Math.max(0, (sourceT - s.a) / 1.8));",
"  const eased = transition * transition * (3 - 2 * transition);",
"  const fromCam = sidx === 0 ? s.cam : previous.cam;",
"  const fromLook = sidx === 0 ? s.look : previous.look;",
"  camera.position.set(fromCam[0] + (s.cam[0]-fromCam[0])*eased, fromCam[1] + (s.cam[1]-fromCam[1])*eased, fromCam[2] + (s.cam[2]-fromCam[2])*eased);",
"  camera.lookAt(fromLook[0] + (s.look[0]-fromLook[0])*eased, fromLook[1] + (s.look[1]-fromLook[1])*eased, fromLook[2] + (s.look[2]-fromLook[2])*eased);",
"  const fade = Math.min(1, Math.max(0, (sourceT - s.a) / 0.8));",
"  document.querySelector('#copy').style.opacity = String(0.15 + 0.85 * fade);",
"  flash.alpha = sidx === 5 ? Math.max(0, 1 - (sourceT - s.a) / 1.8) : 0;",
"  world.rotation.y = Math.sin(sourceT * .12) * .025;",
"  figures.children.forEach((f,i) => { f.position.y = -.6 + Math.sin(sourceT*1.8+i)*.035; f.rotation.y = Math.sin(sourceT*.6+i)*.08; });",
"  smoke.forEach((m,i) => { m.position.y = 2 + ((sourceT*.35+i*1.7)%5); m.scale.set(1.1+(sourceT%3)*.08,1.7+(sourceT%4)*.18,1.1); m.material.opacity = .1+Math.sin(sourceT+i)*.025; });",
"  dust.forEach(p => { p.x += p.vx; p.y += p.vy; if(p.y<0){p.y=frame.clientHeight;p.x=Math.random()*frame.clientWidth;} });",
"  pText.alpha = .7 + .25 * Math.sin(sourceT*2.2);",
"  pText.y = frame.clientHeight*.205 + Math.sin(sourceT*.7)*5;",
"  composer.render();",
"  pixi.renderer.render({container:pixi.stage});",
"}"
].join("\n");
const drawPattern = /function draw\(t\)\{[\s\S]*?\n\}/;
if (!drawPattern.test(html)) throw new Error("Could not locate draw(t) function.");
html = html.replace(drawPattern, drawReplacement);

const cameraTweenPattern = /gsap\.to\(camera\.position,\{x:s\.cam\[0\],[\s\S]*?gsap\.to\(camera\.userData,\{tx:target\.x,ty:target\.y,tz:target\.z,duration:1\.8,ease:'power2\.inOut'\}\);/;
if (!cameraTweenPattern.test(html)) throw new Error("Could not locate camera transition code.");
html = html.replace(cameraTweenPattern, "");

const copyTweenPattern = /gsap\.fromTo\('#copy',\{y:18,opacity:\.15\},\{y:0,opacity:1,duration:\.8,ease:'power2\.out'\}\);if\(idx===5\)\{gsap\.fromTo\(flash,\{alpha:\.45\},\{alpha:0,duration:1\.8\}\)\}/;
if (!copyTweenPattern.test(html)) throw new Error("Could not locate scene overlay tween code.");
html = html.replace(copyTweenPattern, "");

const timelineReplacement = [
"resize();",
"draw(0);",
"const hfClock = { time: 0 };",
"const hfTimeline = gsap.timeline({ paused: true });",
"hfTimeline.to(hfClock, { time: DURATION, duration: DURATION, ease: 'none', onUpdate: () => draw(hfClock.time) }, 0);",
"window.__timelines = window.__timelines || {};",
"window.__timelines.main = hfTimeline;"
].join("\n");
replaceOnce("resize();draw(0);tick(0);", timelineReplacement, "HyperFrames timeline registration");
if (html.includes("tick(0);")) throw new Error("Interactive RAF loop still starts.");

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "index.html"), html);
fs.copyFileSync(audioPath, path.join(OUT, "narration.wav"));
fs.writeFileSync(path.join(OUT, "package.json"), JSON.stringify({name:"ww1-hybrid-hyperframes",private:true,type:"module"},null,2)+"\n");
console.log("Prepared 1080x1920 / 30 FPS / 114.55s HyperFrames composition.");
