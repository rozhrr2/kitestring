// Original ticket, printer, hand and kite illustrations. All coordinates are design pixels.
const W = 720, H = 1104, STILL_H = 1774;
const themes = {
  light:{bg:'#f3eee2', paper:'#fffaf0', ink:'#172e3a', sub:'#40565b', line:'#b3b6a9', faint:'#e5e0d0',
    blue:'#174b80', sky:'#b5dbf5', wing:'#4388bd', red:'#a83219', signal:'#ec704c', cut:'#f5d2b7', shadow:'#d0caba',
    metal:'#314e63', metalTop:'#62849a', slot:'#172b38', hand:'#e8a480', finger:'#f4c2a0', sleeve:'#37668b'},
  dark:{bg:'#172530', paper:'#253540', ink:'#f8edd9', sub:'#d0c4b6', line:'#596871', faint:'#2e414c',
    blue:'#a7d3ff', sky:'#8ac3ec', wing:'#467fae', red:'#ffb18a', signal:'#f48155', cut:'#462f2d', shadow:'#10202a',
    metal:'#3d596c', metalTop:'#6d899a', slot:'#101c28', hand:'#db9877', finger:'#f5c5a2', sleeve:'#5282a3'}
};
const enc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
function text(x,y,s,size,role='sans',color='ink',extra='') {
  return `<text x="${x}" y="${y}" class="${role}" font-size="${size}" fill="var(--${color})" ${extra}>${enc(s)}</text>`;
}
const rect=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="var(--${fill})"/>`;
const path=(d,stroke,width=2,fill='none',extra='')=>`<path d="${d}" fill="${fill==='none'?'none':'var(--'+fill+')'}" stroke="var(--${stroke})" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const rule=(x1,x2,y)=>path(`M${x1} ${y}H${x2}`,'line',2);
function kite(x,y,k=1) {
  return `<g transform="translate(${x} ${y}) scale(${k})">${path('M-41 -3 0 -45 46 -8 8 55Z','ink',3,'sky')}
    ${path('M0 -45 46 -8 8 55Z','ink',2,'wing')}${path('M-41 -3 46 -8M0 -45 8 55','ink',2)}
    ${path('M8 55q2 13 15 18t14 20','red',3)}${path('m18 71 -7 -6 -1 9 8 -3 8 7 1 -10Z','red',1,'signal')}</g>`;
}
function badge(label) {
  return rect(38,35,192,55,'ink',27)+text(134,74,label,34,'cond','bg','text-anchor="middle"');
}
function indexMarks() {
  return `<g fill="var(--sub)">${[0,1,2,3,4].map(i=>`<rect x="${587+i*12}" y="49" width="${i===4?16:5}" height="27" rx="2"/>`).join('')}</g>`;
}
function printer() {
  const pins=[88,626].map(x=>`<circle cx="${x}" cy="431" r="7" fill="#172c38"/><path d="m${x-3} 433 6 -4" stroke="#a0adab" stroke-width="2"/>`).join('');
  const vents=Array.from({length:14},(_,i)=>`<path d="m${395+i*11} 373 -8 13" stroke="#344d5b" stroke-width="4"/>`).join('');
  return `<g id="machine">${path('M64 404 112 345 594 345 652 401 652 488 634 508 82 508 62 481Z','slot',4,'metal')}
    ${path('M64 404 111 345 594 345 652 401 634 414 84 414Z','slot',4,'metalTop')}
    ${path('M83 419H631M94 479H625','metalTop',3)}${vents}${pins}
    <g id="roller">${rect(130,383,143,12,'slot',6)}${rect(143,385,89,5,'signal',2)}</g>
    ${rect(104,445,511,35,'slot',14)}<path d="M119 453h479" stroke="#728999" stroke-width="3"/>
    <ellipse cx="580" cy="379" rx="10" ry="6" fill="#ffc48d"/></g>`;
}
function paperOutline(bottom,x=105,w=510) {
  let edge = `M${x} 460H${x+w}V${bottom}`;
  for(let i=0;i<30;i++) edge+=`l-${w/60} 5 -${w/60} -5`;
  return edge+'Z';
}
function holes(y1,y2) {
  return Array.from({length:Math.floor((y2-y1)/33)+1},(_,i)=>[117,603].map(x=>
    `<circle cx="${x}" cy="${y1+i*33}" r="4" fill="var(--line)"/>`).join('')).join('');
}
function ticketBase(bottom) {
  return `<path d="${paperOutline(bottom)}" transform="translate(6 8)" fill="var(--shadow)"/>
    ${path(paperOutline(bottom),'line',2,'paper')}${holes(487,bottom-10)}`;
}
function hand() {
  // A blue cuff, palm, index finger and thumb pinch the paper at its right edge.
  return `<g transform="translate(559 946) rotate(-11)">
   ${path('M82 3 48 -24Q31 -37 19 -34L-14 -25Q-29 -19 -23 -10Q-17 -3 -4 -9L16 -15 29 -7 -6 -2Q-17 0 -12 9Q-9 14 3 13L27 12 53 32 75 30Z','slot',3,'hand')}
   ${path('M60 22Q51 1 33 -7L10 -16Q-3 -21 -8 -14Q-14 -4 -1 2L18 13 29 29 48 38 69 36Z','slot',3,'finger')}
   ${path('M-6 -12q7 -6 14 -1l5 3 -6 6 -11 -4Z','slot',1.3,'hand')}
   ${path('M63 -13 85 -19 150 35 120 76 49 37Z','slot',3,'sleeve')}
   ${path('m60 34 18 -41','sky',3)}</g>`;
}
function illustration() {
  return `<g id="illustration">${badge('Illustration')}${indexMarks()}
    ${text(38,189,'Who ordered',91,'serif')}${text(37,299,'Redis?',114,'italic','red')}
    <path id="hook-thread" d="M356 275C429 309 462 222 538 234S639 282 676 200" fill="none" stroke="var(--red)" stroke-width="4"/>
    <g transform="translate(642 178) rotate(9)">${kite(0,0,.61)}</g>
    ${printer()}
    <g clip-path="url(#feed)"><g id="first-ticket">${ticketBase(685)}
      ${text(139,532,'Your agent → worker brief',34,'cond','sub')}${rule(139,580,550)}
      ${text(137,624,'Install Redis.',59,'serif')}
      ${path('M141 648h87m9 0h17','red',5)}</g></g>
    <g id="request">${path('M62 766H650V987H62Z','line',2,'shadow')}
      ${path('M49 752H640V975H49Z','line',2,'paper')}${rect(49,752,9,223,'signal')}
      ${text(81,809,'You',36,'cond','red')}${text(80,881,'Keep my draft',58,'serif')}
      ${text(80,946,'after refresh.',58,'serif')}</g>
    <g id="fixed" clip-path="url(#feed)"><g id="fixed-feed">
      ${ticketBase(761)}${text(139,518,'Kitestring',36,'cond','blue')}
      ${rule(139,580,538)}${text(138,601,'Keep my draft',53,'serif')}${text(138,662,'after refresh.',53,'serif')}
      ${text(140,730,'Storage is your call.',39,'sans')}
      <g id="strip">${path('M105 762H615V976L598 986 580 977 560 984 535 977 510 987 480 979 459 987 432 979 411 985 386 979 360 985 330 979 309 987 282 979 257 987 233 979 206 985 179 980 153 987 127 979 105 984Z','line',2,'cut')}
      ${path('M112 767H608','red',3,'none','stroke-dasharray="9 10"')}
      ${text(139,825,'What I added that',36,'cond','ink')}${text(139,866,'you did not say',36,'cond','ink')}
      ${text(138,945,'Redis',53,'italic','red')}</g>
      <path id="rip" d="M600 765 575 769 556 763 530 768 506 762 481 767 460 762 435 769 413 763 387 768 360 762 334 768 305 762 280 769 253 764 229 768 204 762 179 768 153 764 129 768 106 763" stroke="var(--bg)" stroke-width="10" fill="none" pathLength="1"/>
    </g></g>
    <g id="person">${hand()}</g>
  </g>`;
}
function meter(x,y,n) {
  return Array.from({length:5},(_,i)=>rect(x+i*21,y,16,10,i<n?'blue':'line',2)).join('');
}
function flight() {
  return `<g id="flying"><g id="field">
    ${path('M49 953H667','line',2,'none','stroke-dasharray="4 10"')}
    ${path('M71 955 86 930 104 955Z','ink',3,'signal')}
    <path id="string" d="M87 938C115 902 140 964 168 932S162 882 150 896C133 915 172 944 210 926" fill="none" stroke="var(--red)" stroke-width="4.5"/>
    </g><g id="air"><g transform="translate(203 877) scale(.9)">${kite(0,0)}</g></g></g>`;
}
function proof(still=false) {
  return `<g id="proof">
    ${text(37,94,'A real request',67,'serif')}
    ${text(41,151,'both judges',34,'cond','sub')}${indexMarks()}
    ${rule(38,681,176)}
    <g id="plain">${rect(38,194,644,300,'paper',14)}${rect(38,209,7,270,'signal',3)}
    ${text(60,241,'plain instruction',35,'cond','red')}${text(657,241,'Room · 1 to 2',35,'cond','ink','text-anchor="end"')}
    ${text(60,295,'Give the model the goal and',39,'serif')}${text(60,341,'let it choose the approach.',39,'serif')}
    ${rule(60,656,359)}${text(60,401,'an agent wrote',33,'cond','sub')}
    ${text(60,441,'do not add ideas of your own',37,'sans')}${text(60,477,'without asking me',37,'sans')}</g>
    <g id="strong">${rect(38,503,644,248,'paper',14)}${rect(38,518,7,218,'wing',3)}
    ${text(60,551,'Kitestring',38,'cond','blue')}<g id="five">${meter(422,532,5)}${text(658,551,'Room · 5',35,'cond','ink','text-anchor="end"')}</g>
    <g id="q1">${text(60,612,'If you see a better way',42,'serif')}</g>
    <g id="q2">${text(60,665,'to reach the same goal,',42,'serif')}</g>
    <g id="q3">${text(60,722,'take it and tell me why in a line.',40,'serif')}</g></g>
    ${rule(38,681,777)}
    ${still?'':flight()}
    <g id="brand">${text(38,855,'Kitestring',77,'serif')}
    ${still?kite(627,830,.9):''}
    ${text(40,904,'Five lines for CLAUDE.md / AGENTS.md',35,'cond','sub')}
    ${text(39,951,'Hold the goal. Let it fly.',40,'italic','blue')}</g>
    <g id="limits">${text(40,1003,'Blind judges, one real request.',34,'sans')}
    ${text(40,1042,'It improves the brief; finished work',34,'sans')}
    ${text(40,1081,'came out about equal.',34,'sans')}</g></g>`;
}
function staticHook() {
  return `<g>${badge('Illustration')}${indexMarks()}
    ${text(38,163,'Who ordered Redis?',64,'serif')}
    ${rect(38,189,644,111,'paper',12)}${text(60,231,'Your agent → worker brief',34,'cond','sub')}
    ${text(60,279,'Install Redis.',46,'serif','red')}
    ${text(41,351,'You',34,'cond','red')}${text(115,351,'Keep my draft after refresh.',40,'serif')}
    ${rect(38,379,644,141,'paper',12)}${text(60,422,'Kitestring',34,'cond','blue')}
    ${text(60,467,'Keep my draft after refresh.',40,'serif')}${text(60,508,'Storage is your call.',36,'sans')}
    <g transform="rotate(-2 350 580)">${rect(64,542,577,84,'cut',3)}
    ${path('M71 547H632','red',2,'none','stroke-dasharray="9 10"')}
    ${text(82,584,'What I added that you did not say',35,'cond')}${text(82,617,'Redis',34,'italic','red')}</g>
    <g transform="translate(622 596) scale(.72) translate(-559 -946)">${hand()}</g>
    ${path('M39 653H681','line',3)}</g>`;
}
function scene(theme,still=false) {
  const colors=Object.entries(themes[theme]).map(([k,v])=>'--'+k+':'+v).join(';');
  const h=still?STILL_H:H;
  const defs=`<defs><clipPath id="feed"><rect x="0" y="459" width="720" height="650"/></clipPath>
  <clipPath id="turn"><rect id="curtain" x="0" y="1104" width="720" height="1104"/></clipPath>
  <pattern id="grain" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="var(--line)"/></pattern></defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="${h}" viewBox="0 0 720 ${h}" style="${colors}">
    <style>.sans{font-family:Arial,sans-serif}.cond{font-family:'Arial Narrow','Liberation Sans Narrow',Arial,sans-serif;font-weight:bold}.serif,.italic{font-family:Georgia,'Liberation Serif',serif;font-weight:bold}.italic{font-style:italic}</style>
    ${defs}${rect(0,0,W,h,'bg')}<rect width="720" height="${h}" fill="url(#grain)" opacity=".32"/>
    ${still?staticHook()+'<g transform="translate(0 670)">'+proof(true)+'</g>':illustration()+'<g clip-path="url(#turn)">'+rect(0,0,W,H,'bg')+'<rect width="720" height="1104" fill="url(#grain)" opacity=".32"/>'+proof()+'</g>'}
    </svg>`;
}
module.exports={W,H,STILL_H,scene};
