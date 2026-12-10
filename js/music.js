// music.js - iPhone Safari-safe music playback.
(function () {
  const music = new Audio("music/snowman.mp3");
  music.loop = true;
  music.preload = "auto";
  music.playsInline = true;

  // iOS Safari does not allow page scripts to control media volume.
  // Setting volume to 0 during a fade can therefore leave the song silent.
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  const savedVolume = localStorage.getItem("gardenMusicVolume");
  let targetVolume = savedVolume !== null
    ? Math.max(0, Math.min(1, Number(savedVolume)))
    : 0.2;

  if (isIOS) {
    document.documentElement.classList.add("ios-audio");
    music.volume = 1;
  } else {
    music.volume = targetVolume;
  }

  let fadeTimer = null;

  function stopFade() {
    if (fadeTimer !== null) {
      clearInterval(fadeTimer);
      fadeTimer = null;
    }
  }

  function fadeIn() {
    if (isIOS) return;
    stopFade();
    music.volume = 0;
    const steps = 30;
    const volumeStep = targetVolume / steps;
    let currentStep = 0;
    fadeTimer = setInterval(() => {
      currentStep++;
      music.volume = Math.min(targetVolume, volumeStep * currentStep);
      if (currentStep >= steps) {
        music.volume = targetVolume;
        stopFade();
      }
    }, 50);
  }

  window.GardenMusic = {
    play: async function () {
      try {
        // Called directly from the user's button tap, as required by iOS Safari.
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
      localStorage.setItem("gardenMusicVolume", String(targetVolume));
      if (!isIOS) {
        if (music.paused) music.volume = targetVolume;
        else {
          stopFade();
          music.volume = targetVolume;
        }
      }
    },

    isPlaying: function () {
      return !music.paused;
    }
  };
})();