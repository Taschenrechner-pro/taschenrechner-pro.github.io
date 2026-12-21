(() => {
  const nav = document.getElementById("converterNav");

  if (!nav) return;

  const defaults = {
    color: "purple",
    size: "normal",
    shape: "rounded"
  };

  const colors = {
    purple: "#5145ac",
    blue: "#1d4ed8",
    teal: "#0f766e",
    orange: "#c2410c",
    pink: "#be185d"
  };

  const sizes = {
    normal: 1,
    large: 1.15,
    extraLarge: 1.3
  };

  const shapes = {
    rounded: "14px",
    square: "5px",
    pill: "35px"
  };

  let settings = { ...defaults };

  try {
    const saved = JSON.parse(
      localStorage.getItem("calculatorSettings") || "{}"
    );

    if (saved.color in colors) {
      settings.color = saved.color;
    }

    if (saved.size in sizes) {
      settings.size = saved.size;
    }

    if (saved.shape in shapes) {
      settings.shape = saved.shape;
    }
  } catch {}

  const toolbar = document.createElement("div");
  toolbar.id = "settingsToolbar";

  const languageControl =
    document.getElementById("languageControl");

  const gear = document.createElement("button");
  gear.id = "settingsButton";
  gear.type = "button";
  gear.textContent = "⚙";

  if (languageControl) {
    languageControl.before(toolbar);
    toolbar.appendChild(languageControl);
  } else {
    nav.prepend(toolbar);
  }

  toolbar.appendChild(gear);

  const dialog = document.createElement("dialog");
  dialog.id = "settingsDialog";

  dialog.setAttribute(
    "aria-labelledby", "settingsTitle"
  );

  dialog.innerHTML = `
    <div class="settings-header">
      <h2 id="settingsTitle">Einstellungen</h2>
      <button type="button" id="settingsClose">×</button>
    </div>

    <label id="colorLabel" for="settingColor">
      Farbe
    </label>
    <select id="settingColor"></select>

    <label id="sizeLabel" for="settingSize">
      Schriftgröße
    </label>
    <select id="settingSize"></select>

    <label id="shapeLabel" for="settingShape">
      Tastenform
    </label>
    <select id="settingShape"></select>

    <div id="settingsExtras"></div>

    <button type="button" id="settingsReset">
      Zurücksetzen
    </button>
  `;

  document.body.appendChild(dialog);

  const colorSelect = document.getElementById("settingColor");
  const sizeSelect = document.getElementById("settingSize");
  const shapeSelect = document.getElementById("settingShape");

  const translations = {
    de: ["Einstellungen","Farbe","Schriftgröße","Tastenform","Zurücksetzen","Schließen","Lila","Blau","Türkis","Orange","Rosa","Normal","Groß","Sehr groß","Abgerundet","Eckig","Rund"],
    en: ["Settings","Color","Font size","Button shape","Reset","Close","Purple","Blue","Teal","Orange","Pink","Normal","Large","Extra large","Rounded","Square","Round"],
    ar: ["الإعدادات","اللون","حجم الخط","شكل الأزرار","إعادة ضبط","إغلاق","بنفسجي","أزرق","فيروزي","برتقالي","وردي","عادي","كبير","كبير جداً","مستدير الزوايا","مربع","دائري"],
    tr: ["Ayarlar","Renk","Yazı boyutu","Tuş şekli","Sıfırla","Kapat","Mor","Mavi","Turkuaz","Turuncu","Pembe","Normal","Büyük","Çok büyük","Yuvarlatılmış","Kare","Yuvarlak"],
    fr: ["Paramètres","Couleur","Taille du texte","Forme des touches","Réinitialiser","Fermer","Violet","Bleu","Turquoise","Orange","Rose","Normal","Grand","Très grand","Arrondie","Carrée","Ronde"],
    es: ["Ajustes","Color","Tamaño de letra","Forma de botones","Restablecer","Cerrar","Morado","Azul","Turquesa","Naranja","Rosa","Normal","Grande","Muy grande","Redondeada","Cuadrada","Circular"],
    it: ["Impostazioni","Colore","Dimensione testo","Forma dei tasti","Ripristina","Chiudi","Viola","Blu","Turchese","Arancione","Rosa","Normale","Grande","Molto grande","Arrotondata","Quadrata","Rotonda"],
    pt: ["Configurações","Cor","Tamanho do texto","Formato dos botões","Redefinir","Fechar","Roxo","Azul","Turquesa","Laranja","Rosa","Normal","Grande","Muito grande","Arredondado","Quadrado","Redondo"],
    ru: ["Настройки","Цвет","Размер текста","Форма кнопок","Сбросить","Закрыть","Фиолетовый","Синий","Бирюзовый","Оранжевый","Розовый","Обычный","Большой","Очень большой","Скруглённая","Квадратная","Круглая"],
    zh: ["设置","颜色","字体大小","按钮形状","重置","关闭","紫色","蓝色","青色","橙色","粉色","正常","大","特大","圆角","方形","圆形"],
    ja: ["設定","色","文字サイズ","ボタンの形","リセット","閉じる","紫","青","青緑","オレンジ","ピンク","標準","大","特大","角丸","四角","丸"],
    hi: ["सेटिंग्स","रंग","फ़ॉन्ट आकार","बटन का आकार","रीसेट","बंद करें","बैंगनी","नीला","फ़िरोज़ी","नारंगी","गुलाबी","सामान्य","बड़ा","बहुत बड़ा","गोल किनारे","चौकोर","गोल"],
    ko: ["설정","색상","글자 크기","버튼 모양","초기화","닫기","보라색","파란색","청록색","주황색","분홍색","보통","크게","매우 크게","둥근 모서리","사각형","원형"]
  };

  function setOptions(select, keys, labels, selected) {
    select.replaceChildren();

    keys.forEach((key, index) => {
      select.add(new Option(labels[index], key));
    });

    select.value = selected;
  }

  let lastLanguage = "";

  function updateLanguage() {
    const language =
      document.documentElement.lang.split("-")[0];

    if (language === lastLanguage) return;

    lastLanguage = language;

    const t = translations[language] || translations.en;

    gear.title = t[0];
    gear.setAttribute("aria-label", t[0]);

    document.getElementById("settingsTitle").textContent = t[0];
    document.getElementById("colorLabel").textContent = t[1];
    document.getElementById("sizeLabel").textContent = t[2];
    document.getElementById("shapeLabel").textContent = t[3];
    document.getElementById("settingsReset").textContent = t[4];

    document.getElementById("settingsClose")
      .setAttribute("aria-label", t[5]);

    setOptions(colorSelect, Object.keys(colors),
      t.slice(6, 11), settings.color);

    setOptions(sizeSelect, Object.keys(sizes),
      t.slice(11, 14), settings.size);

    setOptions(shapeSelect, Object.keys(shapes),
      t.slice(14, 17), settings.shape);
  }

  function applySettings() {
    const root = document.documentElement.style;

    root.setProperty("--calc-accent", colors[settings.color]);
    root.setProperty("--calc-font-scale", sizes[settings.size]);
    root.setProperty("--calc-radius", shapes[settings.shape]);

    try {
      localStorage.setItem(
        "calculatorSettings",
        JSON.stringify(settings)
      );
    } catch {}
  }

  colorSelect.addEventListener("change", () => {
    settings.color = colorSelect.value;
    applySettings();
  });

  sizeSelect.addEventListener("change", () => {
    settings.size = sizeSelect.value;
    applySettings();
  });

  shapeSelect.addEventListener("change", () => {
    settings.shape = shapeSelect.value;
    applySettings();
  });

  gear.addEventListener("click", () => {
    dialog.showModal();
  });

  document.getElementById("settingsClose")
    .addEventListener("click", () => {
      dialog.close();
    });

  document.getElementById("settingsReset")
    .addEventListener("click", () => {
      settings = { ...defaults };

      colorSelect.value = settings.color;
      sizeSelect.value = settings.size;
      shapeSelect.value = settings.shape;

      applySettings();
    });

  dialog.addEventListener("keydown", event => {
    event.stopPropagation();
  });

  const languageObserver = new MutationObserver(updateLanguage);

  languageObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });

  updateLanguage();
  applySettings();
})();
// Tastentöne und Vibration
(() => {
  const extras = document.getElementById("settingsExtras");
  if (!extras) return;

  const key = "calculatorFeedback";

  let feedback = {
    sound: false,
    vibration: false
  };

  try {
    Object.assign(
      feedback,
      JSON.parse(localStorage.getItem(key) || "{}")
    );
  } catch {}

  extras.innerHTML = `
    <label class="feedback-row">
      <span id="soundLabel">Tastentöne</span>
      <input type="checkbox" id="soundToggle">
    </label>

    <label class="feedback-row">
      <span id="vibrationLabel">Vibration</span>
      <input type="checkbox" id="vibrationToggle">
    </label>
  `;

  const sound = document.getElementById("soundToggle");
  const vibration = document.getElementById("vibrationToggle");

  sound.checked = feedback.sound;
  vibration.checked = feedback.vibration;

  if (typeof navigator.vibrate !== "function") {
    vibration.disabled = true;
    vibration.checked = false;
  }

  function save() {
    feedback.sound = sound.checked;
    feedback.vibration = vibration.checked;

    try {
      localStorage.setItem(key, JSON.stringify(feedback));
    } catch {}
  }

  let audioContext;

  async function playSound() {
    try {
      const Audio = window.AudioContext ||
                    window.webkitAudioContext;

      if (!Audio) return;

      if (!audioContext) {
        audioContext = new Audio();
      }

      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;

      oscillator.type = "sine";
      oscillator.frequency.value = 750;

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(
        0.001, now + 0.045
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start(now);
      oscillator.stop(now + 0.05);
    } catch {}
  }

  function vibrate() {
    try {
      navigator.vibrate?.(15);
    } catch {}
  }

  sound.addEventListener("change", () => {
    save();
    if (sound.checked) playSound();
  });

  vibration.addEventListener("change", () => {
    save();
    if (vibration.checked) vibrate();
  });

  document.addEventListener("click", event => {
    if (!event.isTrusted) return;

    if (!event.target.closest?.(".calc-key-v2")) {
      return;
    }

    if (feedback.sound) playSound();
    if (feedback.vibration) vibrate();
  }, true);

  document.getElementById("settingsReset")
    ?.addEventListener("click", () => {
      sound.checked = false;
      vibration.checked = false;
      save();
    });

  // Übersetzungen

  const translations = {
    de: ["Tastentöne", "Vibration"],
    en: ["Key sounds", "Vibration"],
    ar: ["أصوات الأزرار", "الاهتزاز"],
    tr: ["Tuş sesleri", "Titreşim"],
    fr: ["Sons des touches", "Vibration"],
    es: ["Sonidos de teclas", "Vibración"],
    it: ["Suoni dei tasti", "Vibrazione"],
    pt: ["Sons das teclas", "Vibração"],
    ru: ["Звуки клавиш", "Вибрация"],
    zh: ["按键音", "振动"],
    ja: ["キー操作音", "振動"],
    hi: ["बटन की आवाज़", "कंपन"],
    ko: ["버튼 소리", "진동"]
  };

  function updateFeedbackLanguage() {
    const lang = document.documentElement.lang
      .split("-")[0];

    const words = translations[lang] || translations.en;

    document.getElementById("soundLabel")
      .textContent = words[0];

    document.getElementById("vibrationLabel")
      .textContent = words[1];
  }

  new MutationObserver(updateFeedbackLanguage)
    .observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"]
    });

  updateFeedbackLanguage();
})();
