const display = document.getElementById("display");
const standard = document.getElementById("standard");
const scientific = document.getElementById("scientific");
const pageToggle = document.getElementById("pageToggle");
const angleMode = document.getElementById("angleMode");

let expression = "";
let lastFormula = "";
let answer = 0;
let finished = false;
let degreeMode = true;
let showFraction = false;
let failed = false;

const formulaLine = document.createElement("div");

formulaLine.style.cssText =
  "color:#94a3b8;text-align:right;font-size:18px;margin-bottom:8px;overflow-wrap:anywhere;";

display.before(formulaLine);

pageToggle.addEventListener("click", () => {
  const advanced = scientific.hidden;

  scientific.hidden = !advanced;
  standard.hidden = advanced;

  pageToggle.textContent = advanced
    ? "← Zurück"
    : "Weitere Funktionen →";

  pageToggle.setAttribute("aria-expanded", advanced);
});

function format(text) {
  return text.replace(
    /\d+(?:\.\d*)?(?:e[+-]?\d+)?|sqrt|cbrt|[+\-*/⁄]/gi,
    token => {
      const symbols = {
        "+": " + ",
        "-": " − ",
        "*": " × ",
        "/": " ÷ ",
        "⁄": "/",
        "sqrt": "√",
        "cbrt": "∛"
      };

      return symbols[token] || token.replace(".", ",");
    }
  ).trim();
}

function asFraction(n) {
  if (Number.isInteger(n)) return String(n);

  const x = Math.abs(n);
  let b = x;
  let h0 = 0, h1 = 1;
  let k0 = 1, k1 = 0;

  for (let i = 0; i < 20; i++) {
    const a = Math.floor(b);
    const h = a * h1 + h0;
    const k = a * k1 + k0;

    if (k > 10000 || !Number.isSafeInteger(h)) break;

    if (h !== 0 && Math.abs(x - h / k) < 1e-12) {
      return (n < 0 ? "-" : "") + h + "/" + k;
    }

    h0 = h1;
    h1 = h;
    k0 = k1;
    k1 = k;

    const rest = b - a;
    if (rest === 0) break;

    b = 1 / rest;
  }

  return null;
}

function updateDisplay() {
  let text = format(expression || "0");

  formulaLine.textContent = format(lastFormula);
  formulaLine.hidden = !lastFormula;

  if (finished && !failed) {
    text = String(Number(answer.toPrecision(14))).replace(".", ",");

    if (showFraction) {
      const fraction = asFraction(answer);

      if (fraction) {
        text = fraction;
      } else {
        formulaLine.textContent += " · Kein einfacher Bruch";
      }
    }
  }

  if (failed) text = "Fehler";

  display.value = text;
  display.style.fontSize = text.length > 12 ? "23px" : "40px";
  display.scrollLeft = display.scrollWidth;
}

function calculate(text) {
  let i = 0;

  function val(n, p = false) {
    if (!Number.isFinite(n)) throw new Error();
    return { n, p };
  }

  function take(s) {
    if (text.startsWith(s, i)) {
      i += s.length;
      return true;
    }
    return false;
  }

  const rad = x => degreeMode ? x * Math.PI / 180 : x;
  const tidy = x => Math.abs(x) < 1e-15 ? 0 : x;

  const functions = {
    sqrt: Math.sqrt,
    cbrt: Math.cbrt,
    sin: x => tidy(Math.sin(rad(x))),
    cos: x => tidy(Math.cos(rad(x))),
    tan: x => {
      if (Math.abs(Math.cos(rad(x))) < 1e-12) {
        throw new Error();
      }
      return tidy(Math.tan(rad(x)));
    },
    log: Math.log10,
    ln: Math.log
  };

  function primary() {
    if (take("(")) {
      const a = sum();
      if (!take(")")) throw new Error();
      return a;
    }

    for (const name of Object.keys(functions)) {
      if (take(name + "(")) {
        const a = sum();
        if (!take(")")) throw new Error();
        return val(functions[name](a.n));
      }
    }

    if (take("π")) return val(Math.PI);
    if (take("e")) return val(Math.E);
    if (take("Ans")) return val(answer);

    const m = text.slice(i).match(
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i
    );

    if (!m) throw new Error();

    i += m[0].length;
    return val(Number(m[0]));
  }

  function postfix() {
    let a = primary();

    while (true) {
      if (take("%")) {
        a = val(a.n / 100, true);
      } else if (take("²")) {
        a = val(a.n ** 2);
      } else if (take("³")) {
        a = val(a.n ** 3);
      } else if (take("!")) {
        if (!Number.isInteger(a.n) || a.n < 0 || a.n > 170) {
          throw new Error();
        }

        let f = 1;

        for (let j = 2; j <= a.n; j++) {
          f *= j;
        }

        a = val(f);
      } else {
        return a;
      }
    }
  }

  function power() {
    let a = postfix();

    if (take("^")) {
      a = val(a.n ** unary().n);
    }

    return a;
  }

  function unary() {
    if (take("-")) {
      const a = unary();
      return val(-a.n, a.p);
    }

    if (take("+")) return unary();

    return power();
  }

  function term() {
    let a = unary();

    while (true) {
      if (take("*")) {
        a = val(a.n * unary().n);
      } else if (take("/") || take("⁄")) {
        a = val(a.n / unary().n);
      } else {
        return a;
      }
    }
  }

  function sum() {
    let a = term();

    while (text[i] === "+" || text[i] === "-") {
      const op = text[i++];
      const b = term();
      const n = b.p ? a.n * b.n : b.n;

      a = val(op === "+" ? a.n + n : a.n - n);
    }

    return a;
  }

  const result = sum();

  if (i !== text.length) throw new Error();

  return result.n;
}

function clear() {
  expression = "";
  lastFormula = "";
  finished = false;
  failed = false;
  showFraction = false;
}

function begin(fresh = false) {
  if (failed || (finished && fresh)) {
    clear();
  } else if (finished) {
    finished = false;
    lastFormula = "";
  }

  showFraction = false;
}

function lastOperandStart() {
  let end = expression.length;

  while (end > 0 && /[!%²³]/.test(expression[end - 1])) {
    end--;
  }

  if (!end) return -1;

  let start = -1;

  if (expression[end - 1] === ")") {
    let depth = 0;

    for (let j = end - 1; j >= 0; j--) {
      if (expression[j] === ")") depth++;

      if (expression[j] === "(") {
        depth--;

        if (depth === 0) {
          start = j;
          break;
        }
      }
    }

    if (start >= 0) {
      const fn = expression.slice(0, start).match(
        /(?:sqrt|cbrt|sin|cos|tan|log|ln)$/
      );

      if (fn) start -= fn[0].length;
    }
  } else {
    const m = expression.slice(0, end).match(
      /(?:(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|π|e|Ans)$/
    );

    if (m) start = m.index;
  }

  if (
    start > 0 &&
    expression[start - 1] === "-" &&
    (start === 1 || /[+\-*/^⁄(]/.test(expression[start - 2]))
  ) {
    start--;
  }

  return start;
}

function calculateResult() {
  if (!expression || finished) return;

  const open = (expression.match(/\(/g) || []).length;
  const close = (expression.match(/\)/g) || []).length;

  expression += ")".repeat(Math.max(0, open - close));
  lastFormula = expression + " =";

  try {
    answer = calculate(expression);
    expression = String(answer);
    failed = false;
  } catch {
    failed = true;
    expression = "Fehler";
  }

  finished = true;
  showFraction = false;
}

function handle(key) {
  const symbols = {
    "×": "*",
    "÷": "/",
    "−": "-",
    "fraction": "⁄",
    "power": "^"
  };

  key = symbols[key] || key;

  if (key === "angle") {
    degreeMode = !degreeMode;
    angleMode.textContent = degreeMode ? "DEG" : "RAD";
  }

  else if (key === "C") {
    clear();
  }

  else if (key === "⌫") {
    begin();

    expression = expression.replace(
      /(?:sqrt|cbrt|sin|cos|tan|log|ln)\($|Ans$|.$/u,
      ""
    );
  }

  else if (/^\d$/.test(key) || key === ",") {
    begin(true);

    const m = expression.match(
      /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/
    );

    if (!m && lastOperandStart() >= 0) {
      expression += "*";
    }

    if (key === ",") {
      if (m && /[.e]/i.test(m[0])) return;

      if (!m) expression += "0";

      expression += ".";
    } else {
      expression += key;
    }
  }

  else if (["+", "-", "*", "/", "^", "⁄"].includes(key)) {
    begin();

    if (lastOperandStart() >= 0) {
      expression += key;
    } else if (key === "-" &&
        (!expression || /[+\-*/^⁄(]$/.test(expression))) {
      expression += "-";
    } else if (/[+\-*/^⁄]$/.test(expression)) {
      const base = expression.replace(/[+\-*/^⁄]+$/, "");

      if (base && !base.endsWith("(")) {
        expression = base + key;
      }
    }
  }

  else if (["(", "π", "e", "answer"].includes(key)) {
    begin(true);

    if (lastOperandStart() >= 0) expression += "*";

    expression += key === "answer" ? "Ans" : key;
  }

  else if (key === ")") {
    begin();

    const open = (expression.match(/\(/g) || []).length;
    const close = (expression.match(/\)/g) || []).length;

    if (open > close && lastOperandStart() >= 0) {
      expression += ")";
    }
  }

  else if (["sqrt", "cbrt", "sin", "cos", "tan", "log", "ln"].includes(key)) {
    begin();

    const start = lastOperandStart();

    if (start >= 0) {
      expression = expression.slice(0, start) +
        key + "(" + expression.slice(start) + ")";
    } else {
      expression += key + "(";
    }
  }

  else if (["square", "cube", "factorial", "%", "±", "reciprocal"].includes(key)) {
    begin();

    const start = lastOperandStart();

    if (start >= 0) {
      const prefix = expression.slice(0, start);
      let value = expression.slice(start);

      if (key === "±") {
        value = value.startsWith("-")
          ? value.slice(1)
          : "-" + value;

        expression = prefix + value;
      } else if (key === "reciprocal") {
        expression = prefix + "(1/(" + value + "))";
      } else {
        const suffix = {
          square: "²",
          cube: "³",
          factorial: "!",
          "%": "%"
        }[key];

        if (key !== "%" && value.startsWith("-")) {
          value = "(" + value + ")";
        }

        expression = prefix + value + suffix;
      }
    }
  }

  else if (key === "=") {
    calculateResult();
  }

  else if (key === "fractionToggle") {
    if (!finished) calculateResult();

    if (finished && !failed) {
      showFraction = !showFraction;
    }
  }

  updateDisplay();
}

document.querySelectorAll(".keypads button").forEach(button => {
  button.addEventListener("click", () => {
    handle(button.dataset.key || button.textContent.trim());
  });
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  const keys = {
    "Enter": "=",
    "Backspace": "⌫",
    "Escape": "C",
    "Delete": "C",
    ".": ",",
    "!": "factorial"
  };

  const key = keys[event.key] || event.key;

  if (/^[0-9]$/.test(key) ||
      ["+", "-", "*", "/", "^", "%", "(", ")", ",",
       "=", "C", "⌫", "factorial"].includes(key)) {
    event.preventDefault();
    handle(key);
  }
});

updateDisplay();
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

if (historyList && clearHistoryButton) {
  const historyKey = "taschenrechner-verlauf";
  let calcHistory = [];

  try {
    const saved = JSON.parse(
      localStorage.getItem(historyKey) || "[]"
    );

    if (Array.isArray(saved)) {
      calcHistory = saved.filter(
        entry => typeof entry === "string"
      ).slice(0, 50);
    }
  } catch {
    calcHistory = [];
  }

  function renderHistory() {
    historyList.replaceChildren();

    if (calcHistory.length === 0) {
      const item = document.createElement("li");
      item.textContent = "Noch keine Rechnungen";
      historyList.appendChild(item);
    }

    calcHistory.forEach(entry => {
      const item = document.createElement("li");
      item.textContent = entry;
      historyList.appendChild(item);
    });
  }

  function saveHistory() {
    try {
      localStorage.setItem(
        historyKey,
        JSON.stringify(calcHistory)
      );
    } catch {
      console.warn("Verlauf konnte nicht gespeichert werden.");
    }

    renderHistory();
  }

  const originalCalculateResult = calculateResult;

  calculateResult = function() {
    const shouldSave = expression !== "" && !finished;

    originalCalculateResult();

    if (shouldSave && finished && !failed) {
      const result = String(
        Number(answer.toPrecision(14))
      ).replace(".", ",");

      calcHistory.unshift(
        format(lastFormula) + " " + result
      );

      calcHistory = calcHistory.slice(0, 50);

      saveHistory();
    }
  };

  clearHistoryButton.addEventListener("click", () => {
   if (confirm(window.calculatorTranslate?.("Gesamten Verlauf löschen?") || "Gesamten Verlauf löschen?")) {
      calcHistory = [];
      saveHistory();
    }
  });

  renderHistory();
}
const themeButton = document.getElementById("themeToggle");

if (themeButton) {
  function applyTheme(light) {
    document.body.classList.toggle("light-mode", light);

    themeButton.textContent = light
      ? "🌙 Dark Mode"
      : "☀️ Light Mode";

    themeButton.setAttribute("aria-pressed", String(light));

    formulaLine.style.color = light
      ? "#475569"
      : "#94a3b8";

    try {
      localStorage.setItem("calculatorTheme", light ? "light" : "dark");
    } catch {}
  }

  let savedTheme = "dark";

  try {
    savedTheme = localStorage.getItem("calculatorTheme");
  } catch {}

  applyTheme(savedTheme === "light");

  themeButton.addEventListener("click", () => {
    applyTheme(!document.body.classList.contains("light-mode"));
  });
}
// Neue Tastenanordnung
(() => {
  const oldKeys = standard.querySelectorAll("button");

  const basic = {
    "AC": oldKeys[0],
    "±": oldKeys[1],
    "%": oldKeys[2],
    "÷": oldKeys[3],
    "7": oldKeys[4],
    "8": oldKeys[5],
    "9": oldKeys[6],
    "×": oldKeys[7],
    "4": oldKeys[8],
    "5": oldKeys[9],
    "6": oldKeys[10],
    "−": oldKeys[11],
    "1": oldKeys[12],
    "2": oldKeys[13],
    "3": oldKeys[14],
    "+": oldKeys[15],
    "0": oldKeys[16],
    ",": oldKeys[17],
    "⌫": oldKeys[18],
    "=": oldKeys[19]
  };

  let advanced = false;
  let second = false;

  const normalLayout = [
    "AC", "⌫", "%", "÷",
    "7", "8", "9", "×",
    "4", "5", "6", "−",
    "1", "2", "3", "+",
    "⇄", "0", ",", "="
  ];

  const scientificLayout = [
    "2nd", "angle", "sin", "cos", "tan",
    "power", "log", "ln", "(", ")",
    "sqrt", "AC", "⌫", "%", "÷",
    "factorial", "7", "8", "9", "×",
    "reciprocal", "4", "5", "6", "−",
    "π", "1", "2", "3", "+",
    "⇄", "e", "0", ",", "="
  ];

  const secondLayout = [
    "2nd", "angle", "square", "cube", "cbrt",
    "fraction", "fractionToggle", "answer", "(", ")",
    "±", "AC", "⌫", "%", "÷",
    "factorial", "7", "8", "9", "×",
    "reciprocal", "4", "5", "6", "−",
    "π", "1", "2", "3", "+",
    "⇄", "e", "0", ",", "="
  ];

  const labels = {
    power: "xʸ",
    sqrt: "√x",
    factorial: "x!",
    reciprocal: "1/x",
    square: "x²",
    cube: "x³",
    cbrt: "∛x",
    fraction: "a/b",
    fractionToggle: "S↔D",
    answer: "Ans"
  };

  function originalButton(key) {
    return basic[key] ||
      [...scientific.querySelectorAll("button")].find(
        b => b.dataset.key === key ||
             b.textContent.trim() === key
      );
  }

  const allKeys = [
    ...normalLayout,
    ...scientificLayout,
    ...secondLayout
  ];

  if (!allKeys.every(key =>
    key === "⇄" ||
    key === "2nd" ||
    originalButton(key)
  )) return;

  const pad = document.createElement("div");
  pad.className = "calc-pad-v2";

  const oldPad = standard.closest(".keypads");

  oldPad.after(pad);

  function renderKeys() {
    pad.replaceChildren();

    pad.style.gridTemplateColumns =
      `repeat(${advanced ? 5 : 4}, minmax(0, 1fr))`;

    const layout = advanced
      ? second ? secondLayout : scientificLayout
      : normalLayout;

    layout.forEach(key => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "calc-key-v2";
      button.textContent = labels[key] || key;

      if (key === "angle") {
        button.textContent = angleMode.textContent;
      }

      if (key === "2nd" && second) {
        button.textContent = "1st";
      }

      if (key === "=") {
        button.dataset.kind = "equal";
      } else if (
        ["AC", "⌫", "±", "%", "÷", "×",
         "−", "+", "⇄", "2nd"].includes(key)
      ) {
        button.dataset.kind = "operator";
      }

      if (key === "⇄") {
        button.setAttribute("aria-label",
          "Rechnermodus wechseln");
        button.setAttribute("aria-pressed",
          String(advanced));
      }

      button.addEventListener("click", event => {
        event.stopPropagation();

        if (key === "⇄") {
          advanced = !advanced;
          second = false;
          renderKeys();
        } else if (key === "2nd") {
          second = !second;
          renderKeys();
        } else {
          originalButton(key).click();

          if (key === "angle") {
            button.textContent = angleMode.textContent;
          }
        }
      });

      pad.appendChild(button);
    });
  }

  renderKeys();
  oldPad.hidden = true;
  pageToggle.hidden = true;
})();
// Einheitenumrechner
(() => {
  const panel = document.getElementById("converterPanel");
  const nav = document.getElementById("converterNav");

  if (!panel || !nav) return;

  const calculator = panel.closest(".calculator");
  const category = document.getElementById("converterCategory");
  const input = document.getElementById("converterInput");
  const from = document.getElementById("converterFrom");
  const to = document.getElementById("converterTo");
  const result = document.getElementById("converterResult");
  const swap = document.getElementById("converterSwap");

  const calculatorTab = document.getElementById("calculatorTab");
  const converterTab = document.getElementById("converterTab");

  const units = {
    length: {
      "km": 1000,
      "m": 1,
      "dm": 0.1,
      "cm": 0.01,
      "mm": 0.001,
      "µm": 0.000001,
      "Zoll": 0.0254,
      "Fuß": 0.3048,
      "Yard": 0.9144,
      "Meile": 1609.344
    },

    mass: {
      "kg": 1,
      "g": 0.001,
      "mg": 0.000001,
      "µg": 0.000000001,
      "t": 1000,
      "lb": 0.45359237,
      "oz": 0.028349523125
    },

    temperature: {
      "°C": 1,
      "°F": 1,
      "K": 1
    },

    time: {
      "h": 3600,
      "min": 60,
      "s": 1,
      "ms": 0.001,
      "Tag": 86400,
      "Woche": 604800
    },

    area: {
      "m²": 1,
      "cm²": 0.0001,
      "mm²": 0.000001,
      "dm²": 0.01,
      "km²": 1000000,
      "ha": 10000
    },

    volume: {
      "l": 1,
      "ml": 0.001,
      "cl": 0.01,
      "dl": 0.1,
      "m³": 1000,
      "cm³": 0.001
    },

    speed: {
      "km/h": 1 / 3.6,
      "m/s": 1,
      "mph": 0.44704,
      "Knoten": 1852 / 3600
    },

    data: {
      "GB": 1000000000,
      "MB": 1000000,
      "kB": 1000,
      "TB": 1000000000000,
      "Byte": 1,
      "Bit": 0.125,
      "KiB": 1024,
      "MiB": 1048576,
      "GiB": 1073741824
    }
  };

  function updateUnits() {
    from.replaceChildren();
    to.replaceChildren();

    Object.keys(units[category.value]).forEach(unit => {
      from.add(new Option(unit, unit));
      to.add(new Option(unit, unit));
    });

    from.selectedIndex = 0;
    to.selectedIndex = 1;

    convert();
  }

  function convert() {
    const text = input.value.trim().replace(",", ".");
    const value = Number(text);

    if (text === "" || !Number.isFinite(value)) {
      result.textContent = "—";
      return;
    }

    let converted;

    if (category.value === "temperature") {
      let celsius = value;

      if (from.value === "°F") {
        celsius = (value - 32) * 5 / 9;
      }

      if (from.value === "K") {
        celsius = value - 273.15;
      }

      converted = celsius;

      if (to.value === "°F") {
        converted = celsius * 9 / 5 + 32;
      }

      if (to.value === "K") {
        converted = celsius + 273.15;
      }

    } else {
      const currentUnits = units[category.value];

      converted = value *
        currentUnits[from.value] /
        currentUnits[to.value];
    }

    if (!Number.isFinite(converted)) {
      result.textContent = "Fehler";
      return;
    }

    result.textContent =
      converted.toLocaleString("de-DE", {
        maximumSignificantDigits: 12
      }) + " " + to.value;
  }

  function switchView(open) {
    calculator.classList.toggle("converter-open", open);

    panel.hidden = !open;

    calculatorTab.setAttribute(
      "aria-pressed", String(!open)
    );

    converterTab.setAttribute(
      "aria-pressed", String(open)
    );
  }

  calculatorTab.addEventListener("click", () => {
    switchView(false);
  });

  converterTab.addEventListener("click", () => {
    switchView(true);
  });

  category.addEventListener("change", updateUnits);
  input.addEventListener("input", convert);
  from.addEventListener("change", convert);
  to.addEventListener("change", convert);

  swap.addEventListener("click", () => {
    const previous = from.value;
    from.value = to.value;
    to.value = previous;
    convert();
  });

  calculator.addEventListener("keydown", event => {
    if (
      calculator.classList.contains("converter-open") ||
      nav.contains(event.target)
    ) {
      event.stopPropagation();
    }
  });

  updateUnits();
  nav.hidden = false;
  switchView(false);
})();
// Weitere sechs Umrechner
(() => {
  const panel = document.getElementById("converterPanel");
  const category = document.getElementById("converterCategory");

  if (!panel || !category) return;

  const extraCategories = {
    currency: "Währung",
    finance: "Finanzen",
    date: "Datum",
    discount: "Rabatt",
    bases: "Zahlensysteme",
    bmi: "BMI"
  };

  const oldFields = [...panel.children].filter(
    el => el !== category &&
    el.getAttribute("for") !== "converterCategory"
  );

  const extra = document.createElement("div");
  extra.id = "extraConverter";
  extra.hidden = true;
  panel.appendChild(extra);

  Object.entries(extraCategories).forEach(([key, name]) => {
    category.add(new Option(name, key));
  });

  function number(input) {
    const text = input.value.trim().replace(",", ".");
    return text === "" ? NaN : Number(text);
  }

  function format(value) {
    return Number.isFinite(value)
      ? value.toLocaleString("de-DE", {
          maximumSignificantDigits: 12
        })
      : "Ungültige Eingabe";
  }

  function money(value) {
    return Number.isFinite(value)
      ? value.toLocaleString("de-DE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }) + " €"
      : "Ungültige Eingabe";
  }

  let rateCache = null;
  let cacheTime = 0;

  async function loadRates() {
    if (rateCache && Date.now() - cacheTime < 1800000) {
      return rateCache;
    }

    const response = await fetch(
      "https://api.frankfurter.dev/v2/rates?base=EUR"
    );

    if (!response.ok) throw new Error("Keine Kurse");

    const data = await response.json();

    const rates = {
      EUR: { rate: 1, date: "" }
    };

    for (const row of data) {
      if (
        /^[A-Z]{3}$/.test(row.quote) &&
        Number.isFinite(row.rate) &&
        row.rate > 0
      ) {
        rates[row.quote] = {
          rate: row.rate,
          date: row.date
        };
      }
    }

    if (Object.keys(rates).length < 2) {
      throw new Error("Keine Kurse");
    }

    rateCache = rates;
    cacheTime = Date.now();

    return rates;
  }

  function renderExtra() {
    const type = category.value;
    const special = type in extraCategories;

    oldFields.forEach(el => {
      el.hidden = special;
    });

    extra.hidden = !special;
    extra.replaceChildren();

    if (!special) return;

    const view = document.createElement("div");
    view.className = "extra-converter-view";
    extra.appendChild(view);

    const result = document.createElement("output");
    result.className = "extra-converter-result";
    result.setAttribute("aria-live", "polite");

    function field(name, type, value, options = []) {
      const label = document.createElement("label");
      label.textContent = name;

      const input = document.createElement(
        type === "select" ? "select" : "input"
      );

      if (type === "select") {
        options.forEach(([key, text]) => {
          input.add(new Option(text, key));
        });
      } else {
        input.type = type === "decimal" ? "text" : type;

        if (type === "decimal") {
          input.inputMode = "decimal";
        }
      }

      input.value = value;
      input.id = "extraField" + view.children.length;
      label.htmlFor = input.id;

      view.append(label, input);
      return input;
    }

    function bind(inputs, calculate) {
      inputs.forEach(input => {
        input.addEventListener("input", calculate);
        input.addEventListener("change", calculate);
      });

      calculate();
    }

    // Rabatt
    if (type === "discount") {
      const price = field("Originalpreis (€)", "decimal", "100");
      const discount = field("Rabatt (%)", "decimal", "20");

      bind([price, discount], () => {
        const p = number(price);
        const d = number(discount);

        if (!(p >= 0 && d >= 0 && d <= 100)) {
          result.textContent = "Ungültige Eingabe";
          return;
        }

        result.textContent =
          "Endpreis: " + money(p * (1 - d / 100)) +
          "\nErsparnis: " + money(p * d / 100);
      });
    }

    // Finanzen
    if (type === "finance") {
      const start = field("Startkapital (€)", "decimal", "1000");
      const rate = field("Zinsen pro Jahr (%)", "decimal", "3");
      const years = field("Laufzeit (Jahre)", "decimal", "5");

      bind([start, rate, years], () => {
        const k = number(start);
        const p = number(rate);
        const n = number(years);

        if (!(k >= 0 && p >= -100 &&
              Number.isInteger(n) && n >= 0)) {
          result.textContent = "Ungültige Eingabe";
          return;
        }

        const end = k * Math.pow(1 + p / 100, n);

        result.textContent =
          "Endkapital: " + money(end) +
          "\nZinsbetrag: " + money(end - k);
      });
    }

    // Datum
    if (type === "date") {
      const start = field("Startdatum", "date", "");
      const end = field("Enddatum", "date", "");

      bind([start, end], () => {
        const a = Date.parse(start.value + "T00:00:00Z");
        const b = Date.parse(end.value + "T00:00:00Z");

        const days = Math.abs(b - a) / 86400000;

        result.textContent = Number.isFinite(days)
          ? format(days) + " Tage"
          : "Bitte zwei Daten auswählen";
      });
    }

    // Zahlensysteme
    if (type === "bases") {
      const systems = [
        ["2", "Binär"],
        ["8", "Oktal"],
        ["10", "Dezimal"],
        ["16", "Hexadezimal"]
      ];

      const value = field("Zahl", "text", "10");
      const from = field("Von", "select", "10", systems);
      const to = field("Nach", "select", "2", systems);

      bind([value, from, to], () => {
        try {
          const text = value.value.trim().toUpperCase();
          const negative = text.startsWith("-");
          const digits = negative ? text.slice(1) : text;
          const base = Number(from.value);

          if (!digits || digits.length > 256) throw Error();

          let total = 0n;

          for (const char of digits) {
            const digit = "0123456789ABCDEF".indexOf(char);

            if (digit < 0 || digit >= base) throw Error();

            total = total * BigInt(base) + BigInt(digit);
          }

          if (negative) total = -total;

          result.textContent =
            total.toString(Number(to.value)).toUpperCase();

        } catch {
          result.textContent = "Ungültige Zahl";
        }
      });
    }

    // BMI
    if (type === "bmi") {
      const weight = field("Gewicht (kg)", "decimal", "");
      const height = field("Größe (cm)", "decimal", "");

      bind([weight, height], () => {
        const w = number(weight);
        const h = number(height) / 100;

        result.textContent = w > 0 && h > 0
          ? "BMI: " + format(Math.round(w / (h * h) * 10) / 10)
          : "Bitte Werte eingeben";
      });
    }

    // Währung
    if (type === "currency") {
      const amount = field("Betrag", "decimal", "1");
      const from = field("Von", "select", "");
      const to = field("Nach", "select", "");

      const swap = document.createElement("button");
      swap.type = "button";
      swap.textContent = "⇅ Währungen tauschen";
      view.appendChild(swap);

      result.textContent = "Wechselkurse werden geladen...";

      loadRates().then(rates => {
        if (!view.isConnected) return;

        const names = new Intl.DisplayNames(
          ["de"], { type: "currency" }
        );

        Object.keys(rates).sort().forEach(code => {
          const label = code + " – " + names.of(code);

          from.add(new Option(label, code));
          to.add(new Option(label, code));
        });

        from.value = "EUR";
        to.value = rates.USD ? "USD" :
          Object.keys(rates).find(code => code !== "EUR");

        function convertCurrency() {
          const value = number(amount);

          if (!Number.isFinite(value)) {
            result.textContent = "Ungültiger Betrag";
            return;
          }

          const a = rates[from.value];
          const b = rates[to.value];

          const dates = [a.date, b.date].filter(Boolean).sort();

          result.textContent =
            format(value / a.rate * b.rate) + " " + to.value +
            (dates.length ? "\nKursstand: " + dates[0] : "");
        }

        swap.addEventListener("click", () => {
          const previous = from.value;
          from.value = to.value;
          to.value = previous;
          convertCurrency();
        });

        bind([amount, from, to], convertCurrency);

      }).catch(() => {
        result.textContent =
          "Keine Wechselkurse verfügbar. Internet prüfen.";
      });

      const source = document.createElement("small");
      source.hidden = true;
      view.appendChild(source);
    }

    view.appendChild(result);
  }

  category.addEventListener("change", event => {
    if (category.value in extraCategories) {
      event.stopImmediatePropagation();
    }

    renderExtra();
  }, true);

  // Wechselkurse zwischenspeichern
  const currencyCacheKey = "calculatorCurrencyRates";

  try {
    const saved = JSON.parse(
      localStorage.getItem(currencyCacheKey) || "null"
    );

    if (saved && saved.rates && saved.rates.EUR &&
        Number.isFinite(saved.time)) {
      rateCache = saved.rates;
      cacheTime = saved.time;
    }
  } catch {}

  const requestRates = loadRates;
  let pendingRates = null;

  loadRates = async function() {
    if (rateCache && Date.now() - cacheTime < 1800000) {
      return rateCache;
    }

    if (!pendingRates) {
      pendingRates = requestRates()
        .then(rates => {
          try {
            localStorage.setItem(
              currencyCacheKey,
              JSON.stringify({
                rates: rates,
                time: cacheTime
              })
            );
          } catch {}

          return rates;
        })
        .catch(error => {
          if (rateCache) return rateCache;
          throw error;
        })
        .finally(() => {
          pendingRates = null;
        });
    }

    return pendingRates;
  };

  setTimeout(() => {
    loadRates().catch(() => {});
  }, 0); })();
// Rechenspeicher
(() => {
  const storageKey = "calculatorMemory";
  let memory = 0;

  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (Number.isFinite(saved)) memory = saved;
  } catch {}

  const panel = document.createElement("div");
  panel.id = "memoryPanel";

  panel.innerHTML = `
    <div id="memoryValue" aria-live="polite"></div>

    <div id="memoryButtons">
      <button type="button" class="calc-key-v2" data-memory="MC">MC</button>
      <button type="button" class="calc-key-v2" data-memory="MR">MR</button>
      <button type="button" class="calc-key-v2" data-memory="M+">M+</button>
      <button type="button" class="calc-key-v2" data-memory="M-">M−</button>
    </div>
  `;

  display.after(panel);

  function updateMemory() {
    document.getElementById("memoryValue")
      .textContent = "M = " + format(String(memory));

    try {
      localStorage.setItem(storageKey, String(memory));
    } catch {}
  }

  function currentValue() {
    if (failed) return null;

    if (!finished) {
      if (!expression) return 0;

      const equal = document.querySelector(
        '.calc-pad-v2 [data-kind="equal"]'
      );

      if (!equal) return null;
      equal.click();
    }

    if (failed || !finished) return null;

    return Number.isFinite(answer) ? answer : null;
  }

  panel.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", event => {
      event.stopPropagation();

      const action = button.dataset.memory;

      if (action === "MC") {
        memory = 0;
      }

      if (action === "MR") {
        const value = String(memory);

        if (
          !finished &&
          !failed &&
          /[+\-*/^(]$/.test(expression.trim())
        ) {
          expression += memory < 0
            ? "(" + value + ")"
            : value;
        } else {
          expression = value;
        }

        finished = false;
        failed = false;
        showFraction = false;
        lastFormula = "";

        updateDisplay();
      }

      if (action === "M+" || action === "M-") {
        const value = currentValue();

        if (value !== null) {
          const next = action === "M+"
            ? memory + value
            : memory - value;

          if (Number.isFinite(next)) {
            memory = Number(next.toPrecision(14));
          }
        }
      }

      updateMemory();
    });
  });

  updateMemory();
})();
