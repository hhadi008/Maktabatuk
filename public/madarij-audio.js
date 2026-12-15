const selection = document.getElementById('madarij-wird');
const player = document.querySelector('#listen audio');
const trackTitle = document.getElementById('madarij-track');
const previous = document.getElementById('madarij-prev');
const next = document.getElementById('madarij-next');
const errorNotice = document.getElementById('madarij-error');

function playSelectedWird() {
  const fileNumber = selection.value.padStart(2, '0');
  player.src = 'https://archive.org/download/Madarij_Salikin/' + fileNumber + '.mp3';
  trackTitle.textContent = selection.selectedOptions[0].textContent;
  previous.disabled = selection.selectedIndex === 0;
  next.disabled = selection.selectedIndex === selection.options.length - 1;
  errorNotice.hidden = true;
  player.play().catch(() => {
    // The native Play button remains available if autoplay is blocked.
  });
}

selection.addEventListener('change', playSelectedWird);
previous.addEventListener('click', () => {
  selection.selectedIndex -= 1;
  playSelectedWird();
});
next.addEventListener('click', () => {
  selection.selectedIndex += 1;
  playSelectedWird();
});
player.addEventListener('error', () => { errorNotice.hidden = false; });
player.addEventListener('playing', () => { errorNotice.hidden = true; });

