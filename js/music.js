
(function () {
  const music = new Audio("music/snowman.mp3");

  music.loop = true;

  // Restore saved volume
  const savedVolume = localStorage.getItem("gardenMusicVolume");
  let targetVolume = savedVolume !== null
    ? Math.max(0, Math.min(1, Number(savedVolume)))
    : 0.2;

  music.volume = targetVolume;

  let fadeTimer = null;

  function stopFade() {
    if (fadeTimer !== null) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeIn() {
    stopFade();

    music.volume = 0;

    const steps = 30;
    const duration = 50;
    const volumeStep = targetVolume / steps;
    let currentStep = 0;

    fadeTimer = setInterval(() => {
      currentStep++;

      music.volume = Math.min(
        targetVolume,
        volumeStep * currentStep
      );

      if (currentStep >= steps) {
        music.volume = targetVolume;
        stopFade();
      }
    }, duration);
  }

  window.GardenMusic = {
    play: async function () {
      try {
        await music.play();
        fadeIn();
        return true;
      } catch (error) {
        console.error("Music playback failed:", error);
        return false;
      }
    },

    pause: function () {
      stopFade();
      music.pause();
    },

    setVolume: function (value) {
      targetVolume = Math.max(0, Math.min(1, value));

      localStorage.setItem(
        "gardenMusicVolume",
        String(targetVolume)
      );

      if (music.paused) {
        music.volume = targetVolume;
      } else {
        stopFade();
        music.volume = targetVolume;
      }
    },

    isPlaying: function () {
      return !music.paused;
    }
  };
})();
