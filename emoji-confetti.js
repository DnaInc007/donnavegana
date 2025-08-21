// Emoji Confetti Effect
(function(){
  const emojis = ['🍎','🍓','🍒','🍇','🍉','🍍','🥑','🥦','🥕','🍅','🍌','🍑','🍊','🍋','🥝','🍈','🌽','🥔','🥜','🌶️'];

  function createStyle(){
    const styleId = 'emoji-confetti-style';
    if(document.getElementById(styleId)) return;
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `.emoji-confetti{position:fixed;top:110%;pointer-events:none;will-change:transform;font-family:Apple Color Emoji,Segoe UI Emoji,NotoColorEmoji,sans-serif;z-index:9999;}`;
    document.head.appendChild(style);
  }

  function launchEmojiConfetti(count = 80) {
    createStyle();
    const styleEl = document.getElementById('emoji-confetti-style');
    const sheet = styleEl.sheet;
    const body = document.body;
    for (let i = 0; i < count; i++) {
      const id = Date.now() + Math.floor(Math.random()*10000) + i;
      const span = document.createElement('span');
      span.className = `emoji-confetti confetti-${id}`;
      span.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const size = 20 + Math.random() * 20;
      span.style.fontSize = size + 'px';
      const left = Math.random() * 100; // vw percent
      span.style.left = left + 'vw';
      span.style.transform = `rotate(${Math.random()*360}deg)`;
      span.style.opacity = 0.5 + Math.random()*0.5;

      const drift = (Math.random()*30) - 15; // -15% .. +15% horizontal drift
      const duration = 4 + Math.random()*2; // 4-6s total duration with quick rise and slow fall
      const toplimit = 1 + Math.random() * 15;  // 0-10% top limit
      const delay = Math.random()*0.2; // 0-0.2s almost instant
      const animName = `confettiFall${id}`;
      const keyframeRule = `@keyframes ${animName}{0%{top:110%;left:${left}vw;}40%{top:${toplimit}%;left:${left}vw;}100%{top:110%;left:${left+drift}vw;}}`;
      sheet.insertRule(keyframeRule, sheet.cssRules.length);
      span.style.animation = `${animName} ${duration}s ease-in-out ${delay}s forwards`;

      body.appendChild(span);
      // cleanup rule and element after finished
      setTimeout(() => {
        span.remove();
        // remove rule (optional)
      }, (duration+delay)*1000);
    }
  }
window.launchEmojiConfetti = launchEmojiConfetti;

  let confettiIntervalId = null;
  // Shoot confetti only once (no looping)
  window.startEmojiConfettiLoop = function(countEach = 80){
    launchEmojiConfetti(countEach);
  };

})();
