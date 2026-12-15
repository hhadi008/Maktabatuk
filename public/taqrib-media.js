'use strict';

const episodes = document.getElementById('taqrib-episode');
const audio = document.getElementById('taqrib-audio');
const youtubeLink = document.getElementById('taqrib-youtube');
const pdfDetails = document.getElementById('taqrib-pdf-details');
const pdf = pdfDetails.querySelector('iframe');

episodes.addEventListener('change', () => {
  const videoId = episodes.value;
  audio.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?rel=0&autoplay=1';
  youtubeLink.href = 'https://www.youtube.com/watch?v=' + videoId + '&list=PLGmJAooO_nSL_yzqhJkHfkrOIy-gbwNne';
});

pdfDetails.addEventListener('toggle', () => {
  if (pdfDetails.open && !pdf.hasAttribute('src')) pdf.src = pdf.dataset.src;
});

