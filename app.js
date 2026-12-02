const $ = id => document.getElementById(id);
const memories = [[5,'The two of us'],[7,'A flower for you'],[2,'Kisses'],[6,'In the sunshine'],[1,'Pretty in pink'],[3,'A quiet moment'],[4,'All dressed up'],[0,'Birthday girl'],[8,'A little film'],[9,'One more moment']];
// Shuffle in a single cycle so every print moves on each refresh.
const photos = memories.filter(([id]) => id < 8);
let order = photos.map(([id]) => id);
try {
  const saved = JSON.parse(sessionStorage.getItem('birthday-photo-order'));
  if (Array.isArray(saved) && saved.length === photos.length &&
      new Set(saved).size === photos.length && saved.every(id => order.includes(id))) order = saved;
} catch {}
for (let i = order.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * i);
  [order[i], order[j]] = [order[j], order[i]];
}
try { sessionStorage.setItem('birthday-photo-order', JSON.stringify(order)); } catch {}
memories.splice(0, photos.length, ...order.map(id => photos.find(photo => photo[0] === id)));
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
  flowers.getContext('2d').clearRect(0, 0, 960, 540);
  intro.hidden = false;
  envelope.hidden = false;
  envelope.querySelector('span').textContent = 'Tap the envelope to open';
  document.querySelector('header').inert = true;
  document.querySelector('main').inert = true;
  document.body.style.overflow = 'hidden';
  if (document.activeElement === $('replay')) envelope.focus({preventScroll:true});
}
function finishFlowers() {
  if (intro.hidden) return;

  song.play().catch(updatePlayer);
  intro.hidden = true;
  document.querySelector('header').inert = false;
  document.querySelector('main').inert = false;
  document.body.style.overflow = '';
  $('replay').focus({preventScroll:true});
}
const sheets = [];
function loadSheet(index) {
  if (!sheets[index]) {
    sheets[index] = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => { sheets[index] = null; reject(new Error('Flower image unavailable')); };
      image.src = 'media/bloom-' + String(index).padStart(2, '0') + '.jpg';
    });
  }
  return sheets[index];
}
envelope.onclick = async () => {
  if (envelope.disabled) return;
  envelope.disabled = true;
  const context = flowers.getContext('2d');
  try {
    for (let index = 0; index < 11; index++) {
      const sheet = await loadSheet(index);
      if (index < 10) loadSheet(index + 1).catch(() => {});
      envelope.hidden = true;
      for (let frame = 0; frame < 8; frame++) {
        await new Promise(requestAnimationFrame);
        context.drawImage(sheet, frame % 4 * 960, Math.floor(frame / 4) * 540,
          960, 540, 0, 0, 960, 540);
        if (index === 10 && frame === 3) intro.classList.add('revealing');
        await new Promise(resolve => setTimeout(resolve, 72));
      }
    }
    finishFlowers();
  } catch {
    context.clearRect(0, 0, 960, 540);
    envelope.hidden = false;
    envelope.querySelector('span').textContent = 'Tap to try again';
  } finally {
    envelope.disabled = false;
  }
};
loadSheet(0).catch(() => {});
$('replay').onclick = play;
play();
