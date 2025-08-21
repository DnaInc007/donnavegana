// i18next initialization
(function(){
  const defaultLang = 'en';
  i18next
    .use(i18nextHttpBackend)
    .use(i18nextBrowserLanguageDetector)
    .init({
      supportedLngs: ['en','de'],
      nonExplicitSupportedLngs: true,
      load: 'languageOnly',
      fallbackLng: defaultLang,
      debug: false,
      backend: {
        loadPath: 'locales/{{lng}}/translation.json'
      }
    }, function(err, t) {
      if (err) return console.error(err);
      translatePage();
      showLangModal();
    });

  function translatePage(){
    document.querySelectorAll('[data-i18n]').forEach(el=>{
      const key = el.getAttribute('data-i18n');
      if(!key) return;
      if(el.tagName.toLowerCase()==='title'){
        document.title = i18next.t(key);
      } else {
        el.innerHTML = i18next.t(key);
      }
    });
  }

  function showLangModal(){
    if(localStorage.getItem('langSelected')) return;
    const overlay=document.createElement('div');
    overlay.id='lang-overlay';
    overlay.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.9);display:flex;align-items:center;justify-content:center;z-index:10000;';
    overlay.innerHTML=`<div style="background:#fff;color:#000;padding:2rem 3rem;border-radius:12px;text-align:center;max-width:90%;">
      <p style=\"margin-bottom:1rem;font-size:1.2rem;\">Please select language</p>
      <button data-lang=\"en\" style=\"margin:0.5rem 1rem;padding:0.5rem 1rem;background:#000;color:#fff;border:none;border-radius:4px;cursor:pointer;\">English</button>
      <button data-lang=\"de\" style=\"margin:0.5rem 1rem;padding:0.5rem 1rem;background:#000;color:#fff;border:none;border-radius:4px;cursor:pointer;\">Deutsch</button>
    </div>`;
    document.body.appendChild(overlay);
    overlay.querySelectorAll('button').forEach(btn=>{
      btn.addEventListener('click',e=>{
        const lang=e.target.getAttribute('data-lang');
        window.changeLang(lang);
        localStorage.setItem('langSelected',lang);
        overlay.remove();
      });
    });
  }

  // expose globally
  window.translatePage = translatePage;
  window.changeLang = function(lang){
    i18next.changeLanguage(lang, translatePage);
  };
})();
