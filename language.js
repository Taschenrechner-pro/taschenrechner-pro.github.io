(() => {
  const calculator = document.querySelector(".calculator");
  const nav = document.getElementById("converterNav");

  if (!calculator || !nav) return;

  const languages = {
    de: "Deutsch",
    en: "English",
    ar: "العربية",
    tr: "Türkçe",
    fr: "Français",
    es: "Español",
    it: "Italiano",
    pt: "Português",
    ru: "Русский",
    zh: "中文",
    ja: "日本語",
    hi: "हिन्दी",
    ko: "한국어"
  };

  const rows = `
Taschenrechner|Calculator|آلة حاسبة|Hesap Makinesi|Calculatrice|Calculadora|Calcolatrice|Calculadora|Калькулятор|计算器|電卓|कैलकुलेटर|계산기
Rechner|Calculator|الحاسبة|Hesap Makinesi|Calculatrice|Calculadora|Calcolatrice|Calculadora|Калькулятор|计算器|電卓|कैलकुलेटर|계산기
Umrechner|Converter|المحول|Dönüştürücü|Convertisseur|Conversor|Convertitore|Conversor|Конвертер|单位换算|変換|परिवर्तक|변환기
Mathe|Math|الرياضيات|Matematik|Maths|Matemáticas|Matematica|Matemática|Математика|数学|数学|गणित|수학
Gleichungslöser|Equation solver|حل المعادلات|Denklem çözücü|Résolveur d’équations|Resolución de ecuaciones|Risolutore di equazioni|Resolvedor de equações|Решение уравнений|方程求解器|方程式ソルバー|समीकरण हलकर्ता|방정식 풀이
Gleichung eingeben|Enter equation|أدخل المعادلة|Denklem gir|Saisir une équation|Introduce una ecuación|Inserisci un’equazione|Digite uma equação|Введите уравнение|输入方程|方程式を入力|समीकरण दर्ज करें|방정식 입력
Lösen|Solve|حل|Çöz|Résoudre|Resolver|Risolvi|Resolver|Решить|求解|解く|हल करें|풀기
Ungültige oder nicht unterstützte Gleichung. Nutze x und x².|Invalid or unsupported equation. Use x and x².|معادلة غير صالحة أو غير مدعومة. استخدم x و x².|Geçersiz veya desteklenmeyen denklem. x ve x² kullanın.|Équation invalide ou non prise en charge. Utilisez x et x².|Ecuación no válida o no compatible. Usa x y x².|Equazione non valida o non supportata. Usa x e x².|Equação inválida ou não suportada. Use x e x².|Недопустимое или неподдерживаемое уравнение. Используйте x и x².|无效或不支持的方程。请使用 x 和 x²。|無効または未対応の方程式です。x と x² を使用してください。|अमान्य या असमर्थित समीकरण। x और x² का उपयोग करें।|잘못되었거나 지원하지 않는 방정식입니다. x와 x²를 사용하세요.
Rechenweg|Calculation steps|خطوات الحل|Çözüm adımları|Étapes de calcul|Pasos del cálculo|Passaggi di calcolo|Etapas do cálculo|Ход решения|计算步骤|計算手順|गणना के चरण|계산 과정
📝 Rechenweg|📝 Calculation steps|📝 خطوات الحل|📝 Çözüm adımları|📝 Étapes de calcul|📝 Pasos del cálculo|📝 Passaggi di calcolo|📝 Etapas do cálculo|📝 Ход решения|📝 计算步骤|📝 計算手順|📝 गणना के चरण|📝 계산 과정
Sprache|Language|اللغة|Dil|Langue|Idioma|Lingua|Idioma|Язык|语言|言語|भाषा|언어
Automatisch|Automatic|تلقائي|Otomatik|Automatique|Automático|Automatico|Automático|Автоматически|自动|自動|स्वचालित|자동
Light Mode|Light Mode|الوضع الفاتح|Açık Mod|Mode clair|Modo claro|Tema chiaro|Modo claro|Светлая тема|浅色模式|ライトモード|लाइट मोड|라이트 모드
Dark Mode|Dark Mode|الوضع الداكن|Koyu Mod|Mode sombre|Modo oscuro|Tema scuro|Modo escuro|Тёмная тема|深色模式|ダークモード|डार्क मोड|다크 모드
Rechnungsverlauf|History|سجل الحسابات|Geçmiş|Historique|Historial|Cronologia|Histórico|История|历史记录|履歴|इतिहास|계산 기록
Verlauf löschen|Clear history|مسح السجل|Geçmişi sil|Effacer historique|Borrar historial|Cancella cronologia|Limpar histórico|Очистить историю|清除记录|履歴を削除|इतिहास मिटाएँ|기록 지우기
Kategorie|Category|الفئة|Kategori|Catégorie|Categoría|Categoria|Categoria|Категория|类别|カテゴリ|श्रेणी|카테고리
Wert|Value|القيمة|Değer|Valeur|Valor|Valore|Valor|Значение|数值|値|मान|값
Von|From|من|Başlangıç|De|De|Da|De|Из|从|変換元|से|변환 전
Nach|To|إلى|Hedef|Vers|A|A|Para|В|到|変換先|तक|변환 후
Ergebnis|Result|النتيجة|Sonuç|Résultat|Resultado|Risultato|Resultado|Результат|结果|結果|परिणाम|결과
Einheiten tauschen|Swap units|تبديل الوحدات|Birimleri değiştir|Inverser unités|Intercambiar unidades|Scambia unità|Trocar unidades|Поменять единицы|交换单位|単位を交換|इकाइयाँ बदलें|단위 교환
Länge|Length|الطول|Uzunluk|Longueur|Longitud|Lunghezza|Comprimento|Длина|长度|長さ|लंबाई|길이
Gewicht|Weight|الوزن|Ağırlık|Poids|Peso|Peso|Peso|Вес|重量|重量|वजन|무게
Masse|Mass|الكتلة|Kütle|Masse|Masa|Massa|Massa|Масса|质量|質量|द्रव्यमान|질량
Temperatur|Temperature|درجة الحرارة|Sıcaklık|Température|Temperatura|Temperatura|Temperatura|Температура|温度|温度|तापमान|온도
Zeit|Time|الوقت|Zaman|Temps|Tiempo|Tempo|Tempo|Время|时间|時間|समय|시간
Fläche|Area|المساحة|Alan|Surface|Área|Area|Área|Площадь|面积|面積|क्षेत्रफल|면적
Volumen|Volume|الحجم|Hacim|Volume|Volumen|Volume|Volume|Объём|体积|体積|आयतन|부피
Geschwindigkeit|Speed|السرعة|Hız|Vitesse|Velocidad|Velocità|Velocidade|Скорость|速度|速度|गति|속도
Datengröße|Data size|حجم البيانات|Veri boyutu|Taille des données|Tamaño de datos|Dimensione dati|Tamanho de dados|Размер данных|数据大小|データ容量|डेटा आकार|데이터 크기
Währung|Currency|العملة|Para birimi|Devise|Moneda|Valuta|Moeda|Валюта|货币|通貨|मुद्रा|통화
Finanzen|Finance|المالية|Finans|Finance|Finanzas|Finanza|Finanças|Финансы|金融|金融|वित्त|금융
Datum|Date|التاريخ|Tarih|Date|Fecha|Data|Data|Дата|日期|日付|तारीख|날짜
Rabatt|Discount|الخصم|İndirim|Réduction|Descuento|Sconto|Desconto|Скидка|折扣|割引|छूट|할인
Zahlensysteme|Number systems|أنظمة الأعداد|Sayı sistemleri|Systèmes numériques|Sistemas numéricos|Sistemi numerici|Sistemas numéricos|Системы счисления|进制转换|進数変換|संख्या पद्धति|진법 변환
Betrag|Amount|المبلغ|Tutar|Montant|Importe|Importo|Valor|Сумма|金额|金額|राशि|금액
Währungen tauschen|Swap currencies|تبديل العملات|Para birimlerini değiştir|Inverser devises|Intercambiar monedas|Scambia valute|Trocar moedas|Поменять валюты|交换货币|通貨を交換|मुद्राएँ बदलें|통화 교환
Originalpreis (€)|Original price (€)|السعر الأصلي (€)|Orijinal fiyat (€)|Prix initial (€)|Precio original (€)|Prezzo originale (€)|Preço original (€)|Исходная цена (€)|原价 (€)|元の価格 (€)|मूल कीमत (€)|원래 가격 (€)
Rabatt (%)|Discount (%)|الخصم (%)|İndirim (%)|Réduction (%)|Descuento (%)|Sconto (%)|Desconto (%)|Скидка (%)|折扣 (%)|割引 (%)|छूट (%)|할인 (%)
Endpreis|Final price|السعر النهائي|Son fiyat|Prix final|Precio final|Prezzo finale|Preço final|Итоговая цена|最终价格|最終価格|अंतिम कीमत|최종 가격
Ersparnis|Savings|التوفير|Tasarruf|Économies|Ahorro|Risparmio|Economia|Экономия|节省|節約額|बचत|절약 금액
Startkapital (€)|Initial capital (€)|رأس المال الأولي (€)|Başlangıç sermayesi (€)|Capital initial (€)|Capital inicial (€)|Capitale iniziale (€)|Capital inicial (€)|Начальный капитал (€)|初始本金 (€)|元本 (€)|प्रारंभिक पूंजी (€)|초기 자본 (€)
Zinsen pro Jahr (%)|Annual interest (%)|الفائدة السنوية (%)|Yıllık faiz (%)|Intérêt annuel (%)|Interés anual (%)|Interesse annuo (%)|Juros anuais (%)|Годовая ставка (%)|年利率 (%)|年利率 (%)|वार्षिक ब्याज (%)|연이율 (%)
Laufzeit (Jahre)|Duration (years)|المدة (سنوات)|Süre (yıl)|Durée (années)|Duración (años)|Durata (anni)|Duração (anos)|Срок (лет)|期限 (年)|期間 (年)|अवधि (वर्ष)|기간 (년)
Endkapital|Final capital|رأس المال النهائي|Son sermaye|Capital final|Capital final|Capitale finale|Capital final|Итоговый капитал|最终本金|最終金額|अंतिम पूंजी|최종 자본
Zinsbetrag|Interest|مبلغ الفائدة|Faiz tutarı|Intérêts|Intereses|Interessi|Juros|Проценты|利息|利息|ब्याज|이자
Startdatum|Start date|تاريخ البداية|Başlangıç tarihi|Date de début|Fecha inicial|Data di inizio|Data inicial|Начальная дата|开始日期|開始日|आरंभ तिथि|시작일
Enddatum|End date|تاريخ النهاية|Bitiş tarihi|Date de fin|Fecha final|Data finale|Data final|Конечная дата|结束日期|終了日|समाप्ति तिथि|종료일
Tage|Days|أيام|Gün|Jours|Días|Giorni|Dias|дн.|天|日|दिन|일
Tag|Day|يوم|Gün|Jour|Día|Giorno|Dia|День|天|日|दिन|일
Woche|Week|أسبوع|Hafta|Semaine|Semana|Settimana|Semana|Неделя|周|週|सप्ताह|주
Zahl|Number|عدد|Sayı|Nombre|Número|Numero|Número|Число|数字|数値|संख्या|숫자
Binär|Binary|ثنائي|İkili|Binaire|Binario|Binario|Binário|Двоичная|二进制|二進数|बाइनरी|이진법
Oktal|Octal|ثماني|Sekizli|Octal|Octal|Ottale|Octal|Восьмеричная|八进制|八進数|ऑक्टल|팔진법
Dezimal|Decimal|عشري|Onlu|Décimal|Decimal|Decimale|Decimal|Десятичная|十进制|十進数|दशमलव|십진법
Hexadezimal|Hexadecimal|سداسي عشري|Onaltılı|Hexadécimal|Hexadecimal|Esadecimale|Hexadecimal|Шестнадцатеричная|十六进制|十六進数|हेक्साडेसिमल|십육진법
Gewicht (kg)|Weight (kg)|الوزن (كغ)|Ağırlık (kg)|Poids (kg)|Peso (kg)|Peso (kg)|Peso (kg)|Вес (кг)|体重 (kg)|体重 (kg)|वजन (kg)|체중 (kg)
Größe (cm)|Height (cm)|الطول (سم)|Boy (cm)|Taille (cm)|Altura (cm)|Altezza (cm)|Altura (cm)|Рост (см)|身高 (cm)|身長 (cm)|ऊंचाई (cm)|키 (cm)
Ungültige Eingabe|Invalid input|إدخال غير صالح|Geçersiz giriş|Saisie invalide|Entrada inválida|Input non valido|Entrada inválida|Неверный ввод|输入无效|無効な入力|अमान्य इनपुट|잘못된 입력
Ungültige Zahl|Invalid number|عدد غير صالح|Geçersiz sayı|Nombre invalide|Número inválido|Numero non valido|Número inválido|Неверное число|数字无效|無効な数値|अमान्य संख्या|잘못된 숫자
Ungültiger Betrag|Invalid amount|مبلغ غير صالح|Geçersiz tutar|Montant invalide|Importe inválido|Importo non valido|Valor inválido|Неверная сумма|金额无效|無効な金額|अमान्य राशि|잘못된 금액
Bitte zwei Daten auswählen|Select two dates|اختر تاريخين|İki tarih seçin|Sélectionnez deux dates|Selecciona dos fechas|Seleziona due date|Selecione duas datas|Выберите две даты|请选择两个日期|日付を2つ選択|दो तारीखें चुनें|날짜 두 개를 선택하세요
Bitte Werte eingeben|Enter values|أدخل القيم|Değerleri girin|Saisissez les valeurs|Introduce los valores|Inserisci i valori|Insira os valores|Введите значения|请输入数值|数値を入力|मान दर्ज करें|값을 입력하세요
Wechselkurse werden geladen...|Loading exchange rates...|جارٍ تحميل أسعار الصرف...|Kurlar yükleniyor...|Chargement des taux...|Cargando tipos de cambio...|Caricamento dei tassi...|Carregando taxas...|Загрузка курсов...|正在加载汇率...|為替レートを読み込み中...|विनिमय दरें लोड हो रही हैं...|환율을 불러오는 중...
Keine Wechselkurse verfügbar. Internet prüfen.|Rates unavailable. Check your internet.|أسعار الصرف غير متاحة. تحقق من الإنترنت.|Kurlar kullanılamıyor. İnterneti kontrol edin.|Taux indisponibles. Vérifiez Internet.|Tipos no disponibles. Comprueba Internet.|Tassi non disponibili. Controlla Internet.|Taxas indisponíveis. Verifique a internet.|Курсы недоступны. Проверьте интернет.|汇率不可用。请检查网络。|レートを取得できません。通信を確認してください。|दरें उपलब्ध नहीं हैं। इंटरनेट जाँचें।|환율을 불러올 수 없습니다. 인터넷을 확인하세요.
Kursstand|Rate date|تاريخ سعر الصرف|Kur tarihi|Date du taux|Fecha del cambio|Data del cambio|Data da taxa|Дата курса|汇率日期|レート日付|दर की तारीख|환율 기준일
Fehler|Error|خطأ|Hata|Erreur|Error|Errore|Erro|Ошибка|错误|エラー|त्रुटि|오류
Rechenanzeige|Display|شاشة الحساب|Ekran|Écran|Pantalla|Display|Visor|Дисплей|显示|表示|डिस्प्ले|화면
Rechnermodus wechseln|Switch calculator mode|تبديل وضع الحاسبة|Hesap makinesi modunu değiştir|Changer le mode|Cambiar modo|Cambia modalità|Mudar modo|Сменить режим|切换计算模式|計算モード切替|कैलकुलेटर मोड बदलें|계산기 모드 전환
Gesamten Verlauf löschen?|Clear all history?|مسح السجل بالكامل؟|Tüm geçmiş silinsin mi?|Effacer tout l’historique ?|¿Borrar todo el historial?|Cancellare tutta la cronologia?|Limpar todo o histórico?|Удалить всю историю?|清除全部记录？|履歴をすべて削除しますか？|पूरा इतिहास मिटाएँ?|전체 기록을 삭제할까요?
  `.trim().split("\n");

  const codes = Object.keys(languages);
  const dictionary = new Map(
    rows.map(row => {
      const values = row.split("|");
      return [values[0], values];
    })
  );

  const control = document.createElement("label");
  control.id = "languageControl";

  const languageSelect = document.createElement("select");
  languageSelect.id = "languageSelect";

  const automatic = new Option("🌐 Automatisch", "auto");
  languageSelect.add(automatic);

  Object.entries(languages).forEach(([code, name]) => {
    languageSelect.add(new Option(name, code));
  });

  control.appendChild(languageSelect);
  nav.prepend(control);

  let preference = "auto";

  try {
    preference =
      localStorage.getItem("calculatorLanguage") || "auto";
  } catch {}

  if (preference !== "auto" && !codes.includes(preference)) {
    preference = "auto";
  }

  languageSelect.value = preference;

  function detectLanguage() {
    const available =
      navigator.languages || [navigator.language];

    for (const locale of available) {
      const code = locale.toLowerCase().split("-")[0];

      if (codes.includes(code)) return code;
    }

    return "en";
  }

  let lang = preference === "auto"
    ? detectLanguage()
    : preference;

  function word(text) {
    if (lang === "de" && text === "Light Mode") {
      return "Heller Modus";
    }

    if (lang === "de" && text === "Dark Mode") {
      return "Dunkler Modus";
    }

    const values = dictionary.get(text);

    return values?.[codes.indexOf(lang)] || text;
  }

  function translate(text) {
    const clean = text.trim();

    if (dictionary.has(clean)) {
      return text.replace(clean, word(clean));
    }

    const currency = clean.match(/^([A-Z]{3}) – /);

    if (currency) {
      try {
        const names = new Intl.DisplayNames(
          [lang], { type: "currency" }
        );

        return currency[1] + " – " + names.of(currency[1]);
      } catch {}
    }

    const phrases = [
      "Rechnungsverlauf",
      "Einheiten tauschen",
      "Währungen tauschen",
      "Light Mode",
      "Dark Mode",
      "Endpreis",
      "Ersparnis",
      "Endkapital",
      "Zinsbetrag",
      "Kursstand",
      "Tage"
    ];

    let output = text;

    phrases.forEach(phrase => {
      output = output.split(phrase).join(word(phrase));
    });

    return output;
  }

  const originals = new WeakMap();

  function updatePage() {
    observer.disconnect();

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.title = word("Taschenrechner");

    automatic.textContent = "🌐 " + word("Automatisch");

    languageSelect.setAttribute("aria-label", word("Sprache"));

    calculator.querySelectorAll(".calc-pad-v2, #display").forEach(el => {
      el.dir = "ltr";
    });

    const walker = document.createTreeWalker(
      calculator, NodeFilter.SHOW_TEXT
    );

    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;

      if (!parent || parent.closest(
        "#standard, #scientific, #languageControl, #pageToggle"
      )) continue;

      const previous = originals.get(node);

      const original = previous &&
        node.nodeValue === previous.rendered
        ? previous.original
        : node.nodeValue;

      const rendered = translate(original);

      if (node.nodeValue !== rendered) {
        node.nodeValue = rendered;
      }

      originals.set(node, { original, rendered });
    }

    observer.observe(calculator, {
      childList: true,
      subtree: true,
      characterData: true
    });
  }

  const observer = new MutationObserver(updatePage);

  languageSelect.addEventListener("change", () => {
    preference = languageSelect.value;

    lang = preference === "auto"
      ? detectLanguage()
      : preference;

    try {
      localStorage.setItem("calculatorLanguage", preference);
    } catch {}

    updatePage();
  });

  window.calculatorTranslate = translate;

  updatePage();
})();
