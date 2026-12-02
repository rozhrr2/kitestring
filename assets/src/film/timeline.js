// The composition is seekable. Every visual change belongs to this paused GSAP timeline.
(() => {
  const tl=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}});
  if (!document.querySelector('#illustration')) {
    tl.to({}, {duration:1});
    window.__timelines={film:tl};
    return;
  }
  gsap.set('#fixed-feed',{y:-545});
  gsap.set('#person',{x:200,y:48});
  gsap.set('#request',{y:8});
  gsap.set('#q1,#q2,#q3,#five,#brand',{opacity:0});
  gsap.set('#rip',{strokeDasharray:1,strokeDashoffset:1});
  gsap.set('#hook-thread',{strokeDasharray:420,strokeDashoffset:420});
  // Start on a readable ticket. The last short printer advance settles into the joke.
  tl.fromTo('#first-ticket',{y:-40},{y:0,duration:.43,ease:'back.out(1.3)'},0)
    .to('#hook-thread',{strokeDashoffset:0,duration:.85},.05)
    .to('#request',{y:0,duration:.55},.35)
    .to('#roller',{x:19,duration:.2,yoyo:true,repeat:1},1.65)
    .to('#request',{x:-115,opacity:0,duration:.33},1.88)
    .to('#first-ticket',{y:125,rotation:-5,svgOrigin:'349 470',opacity:0,duration:.34},1.92)
    .to('#fixed-feed',{y:0,duration:.61,ease:'power3.out'},1.97)
    .to('#person',{x:0,y:0,duration:.52,ease:'power2.out'},4.03)
    .to('#strip',{rotation:-2,svgOrigin:'111 764',duration:.22},4.47)
    .to('#rip',{strokeDashoffset:0,duration:.23},4.58)
    .to('#strip',{x:190,y:102,rotation:10,duration:.53,ease:'power2.in'},4.71)
    .to('#person',{x:190,y:102,rotation:9,svgOrigin:'560 945',duration:.53,ease:'power2.in'},4.71)
    .to('#strip,#person',{opacity:0,duration:.15},5.13)
    .to('#curtain',{attr:{y:0},duration:.33,ease:'power1.inOut'},5.25);
  // The real request has a separate page and two persistent cards. The headline stays legible during flight.
  tl.to('#q1',{opacity:1,duration:.13},7.24)
    .to('#q2',{opacity:1,duration:.13},8.62)
    .to('#q3',{opacity:1,duration:.13},10.00)
    .to('#air',{x:424,y:-47,rotation:8,svgOrigin:'203 877',duration:3.1,ease:'sine.inOut'},7.35)
    .to('#string',{attr:{d:'M87 938C177 958 264 872 331 891S430 921 478 901C528 879 567 867 627 880'},duration:3.1,ease:'sine.inOut'},7.35)
    .to('#five',{opacity:1,duration:.21},10.08)
    .to('#field',{opacity:0,duration:.36},11.30)
    .fromTo('#brand',{y:12,opacity:0},{y:0,opacity:1,duration:.42,immediateRender:false},11.38)
    .to({}, {duration:.1},13.9);
  window.__timelines={film:tl};
})();
