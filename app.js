const $ = id => document.getElementById(id);
const memories = [[5,'The two of us'],[7,'A flower for you'],[2,'Kisses'],[6,'In the sunshine'],[1,'Pretty in pink'],[3,'A quiet moment'],[4,'All dressed up'],[0,'Birthday girl'],[8,'A little film'],[9,'One more moment']];
const dialog = document.querySelector('dialog');
function media(id, expanded) {
  const video = id >= 8;
  const item = document.createElement(video ? 'video' : 'img');
  item.src = 'media/' + id + (video ? '.mp4' : '.jpeg');
  if (video) {item.muted = true; item.autoplay = true; item.loop = true; item.playsInline = true; item.controls = expanded; item.preload = 'metadata'; if(!expanded)item.poster='media/'+id+'.jpg';}
  else item.alt = memories.find(entry => entry[0] === id)[1];
  return item;
}
let current = 0;
function show(index) {
  current = (index + memories.length) % memories.length;
  const [id,label] = memories[current];
  $('viewer').replaceChildren(media(id,true));
  $('caption').textContent = label;
  if (!dialog.open) dialog.showModal();
}
// Each row shares a height; its prints divide the width by their native proportions.
const proportions = [960/1280, 1092/1280, 900/1600, 960/1280, 900/1599,
  960/1280, 1180/1572, 976/1599, 540/960, 360/640];
memories.forEach(([id,label],index) => {
  const tile = document.createElement('button'), caption = document.createElement('span');
  caption.textContent = (id >= 8 ? '▷  ' : '') + label;
  tile.style.setProperty('--ratio', proportions[id]);
  if ([3, 7].includes(index)) {
    const rowBreak = document.createElement('i');
    rowBreak.className = 'row-break';
    rowBreak.setAttribute('aria-hidden', 'true');
    document.querySelector('.grid').append(rowBreak);
  }
  if (index && index % 2 === 0) {
    const rowBreak = document.createElement('i');
    rowBreak.className = 'mobile-break';
    rowBreak.setAttribute('aria-hidden', 'true');
    document.querySelector('.grid').append(rowBreak);
  }
  tile.append(media(id,false),caption); tile.onclick = () => show(index);
  document.querySelector('.grid').append(tile);
});
$('next').onclick = () => show(current+1);
$('prev').onclick = () => show(current-1);
$('close').onclick = () => dialog.close();
dialog.onclose = () => $('viewer').replaceChildren();
dialog.onkeydown = e => {if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1);};
const intro = $('intro');
const opening = $('opening');
function finish() {
  opening.pause();
  intro.hidden = true;
  document.querySelector('header').inert = false;
  document.querySelector('main').inert = false;
  document.body.style.overflow = '';
  $('replay').focus({preventScroll:true});
}
async function startPlayback() {
  $('start').hidden = true;
  try {
    await opening.play();
  } catch (error) {
    if (error.name !== 'AbortError') $('start').hidden = false;
  }
}
function play() {
  intro.hidden = false;
  document.querySelector('header').inert = true;
  document.querySelector('main').inert = true;
  document.body.style.overflow = 'hidden';
  opening.currentTime = 0;
  $('skip').focus({preventScroll:true});
  startPlayback();
}
opening.onended = finish;
$('start').onclick = startPlayback;
$('skip').onclick = finish;
$('replay').onclick = play;
play();
