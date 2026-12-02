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
  const tile = document.createElement('button');
  tile.setAttribute('aria-label', 'Open ' + label);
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
  tile.append(media(id,false)); tile.onclick = () => show(index);
  document.querySelector('.grid').append(tile);
});
$('next').onclick = () => show(current+1);
$('prev').onclick = () => show(current-1);
$('close').onclick = () => dialog.close();
dialog.onclose = () => $('viewer').replaceChildren();
dialog.onkeydown = e => {if(e.key==='ArrowRight')show(current+1);if(e.key==='ArrowLeft')show(current-1);};
const intro = $('intro');
const envelope = $('envelope');
const flowers = $('flowers');
const song = $('song');
const toggle = $('song-toggle');
function updatePlayer() {
  toggle.textContent = song.paused ? '▶' : 'Ⅱ';
  toggle.setAttribute('aria-label', (song.paused ? 'Play' : 'Pause') + ' Jo Tum Mere Ho');
}
song.onplay = song.onpause = song.onended = updatePlayer;
toggle.onclick = () => {
  if (song.paused) song.play().catch(updatePlayer);
  else song.pause();
};
function play() {
  song.pause();
  intro.classList.remove('revealing');
  flowers.load();
  intro.hidden = false;
  envelope.hidden = false;
  document.querySelector('header').inert = true;
  document.querySelector('main').inert = true;
  document.body.style.overflow = 'hidden';
  if (document.activeElement === $('replay')) envelope.focus({preventScroll:true});
}
function finishFlowers() {
  if (intro.hidden) return;
  flowers.pause();
  song.play().catch(updatePlayer);
  intro.hidden = true;
  document.querySelector('header').inert = false;
  document.querySelector('main').inert = false;
  document.body.style.overflow = '';
  $('replay').focus({preventScroll:true});
}
envelope.onclick = async () => {
  envelope.hidden = true;
  try { await flowers.play(); }
  catch { envelope.hidden = false; envelope.focus(); }
};
flowers.ontimeupdate = () => {
  if (flowers.currentTime >= 6.7 && !intro.classList.contains('revealing')) {
    intro.classList.add('revealing');
    setTimeout(finishFlowers, 430);
  }
};
flowers.onended = finishFlowers;
$('replay').onclick = play;
play();
