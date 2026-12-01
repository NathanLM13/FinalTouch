// Hero : coupe la vidéo de fond si l'utilisateur préfère moins d'animations
(() => {
  const video = document.getElementById('heroVideo');
  if (!video) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  }
})();
