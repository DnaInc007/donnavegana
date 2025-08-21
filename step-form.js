// Step Form Logic for validation, scoring, and progress

(function () {
  const form = document.getElementById('step-form');
  if (!form) return;

  const steps = Array.from(form.querySelectorAll('.step'));
  const progressBar = form.querySelector('.progress-bar');
  const prevButtons = form.querySelectorAll('.prev-btn');
  const nextButtons = form.querySelectorAll('.next-btn');
  const scoreNextBtn = document.getElementById('score-next-btn');
  const answersBtn = document.querySelector('.fancy-btn-container button');

  const totalSteps = steps.length; // should be 5 after insertion

  // correct answers for first three questions
  const correctAnswers = {
    plant_inserts: '36',
    tower_type: 'Aeroponic',
    water_tank: '72',
  };
  let currentStep = 0;

  // contact info step (second to last)
  const contactStepIndex = totalSteps - 2;
  const contactStep = steps[contactStepIndex];
  const submitBtn = contactStep ? contactStep.querySelector('[type="submit"]') : null;
  if(submitBtn) submitBtn.disabled = true;

  // Disable all next buttons initially (will be enabled when step is valid)
  nextButtons.forEach(btn => btn.disabled = true);

  function updateNextButtonState() {
    const btn = steps[currentStep].querySelector('.next-btn');
    if (!btn) return;
    btn.disabled = !validateCurrentStep();
      if(currentStep === contactStepIndex && submitBtn){
        submitBtn.disabled = !validateCurrentStep();
      }
  }

  function updateProgress() {
    const percent = (currentStep / (totalSteps - 1)) * 100;
    progressBar.style.width = percent + '%';
  }

  function showStep(index) {
    if(index < 0 || index >= steps.length){ console.warn('showStep out of bounds', index); return; }
    steps.forEach((step, i) => step.classList.toggle('active', i === index));
    currentStep = index;
    updateProgress();
    updateNextButtonState();
    // Hide promo button once user reaches score screen (index >= 3)
    const answersBtnContainer = document.querySelector('.fancy-btn-container');
    if(answersBtnContainer){
      answersBtnContainer.style.display = (index >= 3) ? 'none' : '';
    }
    window.translatePage && window.translatePage();
  }

  function toggleWrongMsg(stepEl, show){
    let msg = stepEl.querySelector('.wrong-msg');
    if(show){
      if(!msg){
        msg = document.createElement('p');
        msg.className = 'wrong-msg';
        msg.style.color = '#d32f2f';
        msg.style.marginTop = '0.5rem';
        msg.textContent = window.i18next?.t?.('msg_are_you_sure') || 'Are you sure about that?';
        stepEl.appendChild(msg);
      }
    } else if(msg){
      msg.remove();
    }
  }

  function validateCurrentStep() {
    const required = steps[currentStep].querySelectorAll('input[required]');
    for (const input of required) {
      if (input.type === 'radio') {
        const groupChecked = form.querySelector(`input[name="${input.name}"]:checked`);
        if (!groupChecked) { toggleWrongMsg(steps[currentStep], false); return false; }
        if(correctAnswers[input.name] && groupChecked.value !== correctAnswers[input.name]){
          toggleWrongMsg(steps[currentStep], true);
          return false;
        }
        toggleWrongMsg(steps[currentStep], false);
      } else if (!input.value.trim()) {
        return false;
      }
    }
    return true;
  }

  // Attach events to standard next buttons
  nextButtons.forEach((btn) => {
    if(btn.id === 'score-next-btn') return; // handled separately
    btn.addEventListener('click', () => {
      if (!validateCurrentStep()) return;

      // After third question (index 2) compute score
      if (currentStep === 2) {
        computeScore();
      }

      if (currentStep < totalSteps - 1) {
        showStep(currentStep + 1);
        updateNextButtonState();
      }
    });
  });

  // Prev buttons
  prevButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (currentStep > 0) showStep(currentStep - 1);
    });
  });

  // Form submit on contact info step advances to final screen
  // enable/disable submit as user types
  if(contactStep){
    contactStep.querySelectorAll('input').forEach(inp=>{
      inp.addEventListener('input', ()=>{
        if(currentStep===contactStepIndex && submitBtn){
          submitBtn.disabled = !validateCurrentStep();
        }
      });
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if(!validateCurrentStep()) return;
    if(currentStep === totalSteps - 2){ // contact info step
      showStep(currentStep + 1);
      updateNextButtonState();
    }
  });

  // Score screen logic
  if (scoreNextBtn) {
    scoreNextBtn.addEventListener('click', () => {
      showStep(currentStep + 1);
      updateNextButtonState();
    });
  }

  function computeScore() {
    const correct = {
      plant_inserts: '36',
      tower_type: 'Aeroponic',
      water_tank: '72',
    };
    let score = 0;
    for (const key in correct) {
      const sel = form.querySelector(`input[name="${key}"]:checked`);
      if (sel && sel.value === correct[key]) score++;
    }
    const scoreMsg = document.getElementById('score-message');
    const scoreCircle = document.getElementById('score-count');
    if (!scoreMsg || !scoreCircle) return;

    scoreCircle.textContent = `${score}/3`;

    if (score === 3) {
      const _startConfettiLoop = () => window.startEmojiConfettiLoop && window.startEmojiConfettiLoop(80, 3000, scoreNextBtn);
      if (window.startEmojiConfettiLoop) {
        _startConfettiLoop();
      } else {
        const confettiScript = document.createElement('script');
        confettiScript.src = 'emoji-confetti.js';
        confettiScript.onload = () => _startConfettiLoop();
        document.body.appendChild(confettiScript);
      }
      scoreMsg.textContent = window.i18next?.t?.('score_perfect') || 'Perfect score!';
      scoreNextBtn.textContent = window.i18next?.t?.('btn_next') || 'Next';
      scoreNextBtn.disabled = false;
      scoreNextBtn.dataset.mode = 'proceed';
      if (answersBtn) answersBtn.style.transform = 'scale(1)';
    } else {
      scoreMsg.textContent = window.i18next?.t?.('score_fail') || 'Not correct. Try again!';
      scoreNextBtn.textContent = window.i18next?.t?.('btn_try_again') || 'Try Again';
      scoreNextBtn.disabled = false;
      if (answersBtn) answersBtn.style.transform = 'scale(1.2)';
    }
  }

  // Initialise
  showStep(0);
  updateNextButtonState();
  form.addEventListener('input', updateNextButtonState);
})();
