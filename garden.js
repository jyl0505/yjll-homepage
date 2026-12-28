const menu = document.querySelector(".menu-button");
const nav = document.querySelector("nav");
function toggleMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
}
menu.addEventListener("click", () => {
  toggleMenu(!nav.classList.contains("open"));
  if (nav.classList.contains("open")) nav.querySelector("a").focus();
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.querySelector("header").addEventListener("focusout", event => {
  if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
});
document.querySelector("#year").textContent = new Date().getFullYear();

const filters = document.querySelectorAll("[data-filter]");
const entries = document.querySelectorAll("#entries details");
function filterBy(topic) {
  for (const button of filters) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === topic));
  }
  for (const entry of entries) {
    entry.hidden = topic !== "all" && entry.id !== topic;
    if (entry.hidden) entry.open = false;
  }
  const count = document.querySelectorAll("details:not([hidden])").length;
  document.querySelector("[role=status]").textContent = "显示 " + count + " 个主题";
}
for (const button of filters) button.onclick = () => filterBy(button.dataset.filter);
for (const link of document.querySelectorAll('a[href="#focus"]')) {
  link.addEventListener("click", () => {
    filterBy(link.dataset.orbit || "all");
    document.querySelector("#topics").focus({preventScroll:true});
  });
}

// A fixed seed keeps the printed sky stable on resize. No animation loop.
let seed = 127;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const tau = Math.PI * 2;
function sparkle(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size,size);
  ctx.beginPath();
  ctx.moveTo(0,-1);
  for (let i=0; i<4; i++) {
    ctx.quadraticCurveTo(.05,-.05,1,0);
    ctx.rotate(tau/4);
  }
  ctx.fill();
  ctx.restore();
}
const sky = document.querySelector("#sky");
function drawSky() {
  seed = 153;
  if (getComputedStyle(sky).position !== "absolute") return;
  const w = Math.min(3840,sky.clientWidth), h = Math.min(2160,sky.clientHeight);
  sky.width = w*2;
  sky.height = h*2;
  const ctx = sky.getContext("2d");
  ctx.scale(2,2);
  for (let i=0; i<w*h/780; i++) {
    const x=random()*w, y=random()*h;
    ctx.globalAlpha=(.18+random()*.8)*(x < w*.48 ? .42 : 1);
    ctx.fillStyle = i%4 ? "#d5e9ff" : "#ffce89";
    if (i%77 === 0) sparkle(ctx,x,y,random()*4+2);
    else {
      ctx.beginPath();
      ctx.arc(x,y,random()**3*1+.28,0,tau);
      ctx.fill();
    }
  }
}
new ResizeObserver(drawSky).observe(sky);

// Procedural pigment and curved bands on a sphere, lit from upper left.
function planet(ctx, x, y, radius, light, dark) {
  const tile = document.createElement("canvas");
  const side = tile.width = tile.height = radius*4;
  const brush = tile.getContext("2d");
  const img = brush.createImageData(side,side);
  for (let j=0; j<side; j++) {
    for (let i=0; i<side; i++) {
      const u=2*i/side-1, v=2*j/side-1;
      if (u*u+v*v>1) continue;
      const z=Math.sqrt(1-u*u-v*v);
      const lat=.4*u+.91*v-.24*z;
      const ripple=lat*45+1.7*Math.sin(8*u+lat*3)+.6*Math.sin(27*u-5*v);
      const band=.065*Math.sin(ripple)+.034*Math.cos(ripple*3)+.026*Math.sin(lat*260);
      const shade=.44-.36*u-.41*v+.22*z+band+(random()-.5)*.27;
      const lum=Math.max(0,Math.min(1,shade));
      const k=(j*side+i)*4;
      for (let c=0;c<3;c++) img.data[k+c]=dark[c]+lum*(light[c]-dark[c]);
      img.data[k+3]=255;
    }
  }
  brush.putImageData(img,0,0);
  ctx.drawImage(tile,x-radius,y-radius,radius*2,radius*2);
}
const atlas = document.querySelector("#atlas").getContext("2d");
atlas.scale(2,2);
const cx=320, cy=240;
function orbit(rx,ry,angle,color,width=1,front=false) {
  atlas.beginPath();
  atlas.ellipse(cx,cy,rx,ry,angle,front?0:Math.PI,front?Math.PI:tau);
  atlas.strokeStyle=color;
  atlas.lineWidth=width;
  atlas.stroke();
}
function halo(x,y,r,color) {
  const g=atlas.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);
  g.addColorStop(1,"transparent");
  atlas.fillStyle=g;
  atlas.fillRect(x-r,y-r,2*r,2*r);
}
halo(cx,cy,200,"#f1915060");
const paths = [
  [285,126,-.35,"#becfe477"], [243,152,.52,"#a5bfd580"],
  [217,176,-.82,"#c8ddef44"], [150,150,0,"#fbc59266"]
];
for (const path of paths) {
  orbit(...path);
  orbit(...path,1,true);
}
atlas.setLineDash([2,7]);
orbit(182,182,0,"#dee9fc88");
orbit(182,182,0,"#dee9fc88",1,true);
atlas.setLineDash([]);
for (let i=0;i<2500;i++) {
  const t=random()*tau, r=105+random()**2*74;
  atlas.fillStyle="rgba(255,199,136,"+random()*.72+")";
  atlas.fillRect(cx+Math.cos(t)*r,cy+Math.sin(t)*r,1.1,1.1);
}
// Draw the far arc before the globe so the ring passes behind the planet.
for (let i=-14;i<15;i++) {
  orbit(233+i*1.6,43+i*.64,-.34,i%5===0?"#ffdb9dba":"#ffac6455",1);
}
planet(atlas,cx,cy,103,[255,225,161],[148,48,26]);
for (let i=-14;i<15;i++) {
  orbit(233+i*1.6,43+i*.64,-.34,i%5===0?"#ffe2a5ce":"#ffc78166",i%4===0?1.65:.7,true);
}
for (let i=0;i<3000;i++) {
  const t=random()*Math.PI;
  const r=204+random()*56;
  const x=Math.cos(t)*r,y=Math.sin(t)*r*.2;
  atlas.fillStyle="rgba(255,224,185,"+random()+")";
  atlas.fillRect(cx+.943*x+.333*y,cy-.333*x+.943*y,1,1);
}
const moons = [
  [128,106,15,[255,240,210],[145,74,49]],
  [531,122,24,[197,240,255],[25,62,109]],
  [422,379,18,[255,214,137],[148,45,16]]
];
for (const [x,y,r,light,dark] of moons) {
  halo(x,y,r*2.5,"#f8e7a440");
  planet(atlas,x,y,r,light,dark);
}
for (const [x,y,s] of [[482,65,11],[94,315,17],[205,390,8],[552,283,13],[335,64,6],[192,185,5],[505,360,5]]) {
  halo(x,y,s*2,"#fbb76c66");
  atlas.fillStyle="#ffdb9e";
  sparkle(atlas,x,y,s);
}
