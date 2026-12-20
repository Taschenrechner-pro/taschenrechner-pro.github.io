const display = document.getElementById("display");
const buttons = document.querySelectorAll(".buttons button");

let expression = "";
let lastFormula = "";
let finished = false;

const formulaLine = document.createElement("div");
formulaLine.style.cssText =
  "color:#94a3b8;text-align:right;font-size:18px;margin-bottom:8px;overflow-wrap:anywhere;";

display.before(formulaLine);

function format(text) {
  return text.replace(/\d+(?:\.\d*)?(?:e[+-]?\d+)?|[+\-*/]/gi, token => {
    const signs = {
      "+": " + ",
      "-": " − ",
      "*": " × ",
      "/": " ÷ "
    };

    return signs[token] || token.replace(".", ",");
  }).trim();
}

function updateDisplay() {
  formulaLine.textContent = format(lastFormula);
  formulaLine.hidden = !lastFormula;

  display.value = format(expression || "0");
  display.style.fontSize =
    display.value.length > 12 ? "25px" : "40px";

  display.scrollLeft = display.scrollWidth;
}

function calculate(text) {
  let index = 0;

  function number() {
    let sign = 1;

    if (text[index] === "-") {
      sign = -1;
      index++;
    }

    const match = text.slice(index).match(
      /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i
    );

    if (!match) throw new Error();

    index += match[0].length;
    return sign * Number(match[0]);
  }

  function multiply() {
    let result = number();

    while (text[index] === "*" || text[index] === "/") {
      const op = text[index++];
      const next = number();

      result = op === "*" ? result * next : result / next;
    }

    return result;
  }

  let result = multiply();

  while (text[index] === "+" || text[index] === "-") {
    const op = text[index++];
    const next = multiply();

    result = op === "+" ? result + next : result - next;
  }

  if (index !== text.length || !Number.isFinite(result)) {
    throw new Error();
  }

  return String(Number(result.toPrecision(12)));
}

function clear() {
  expression = "";
  lastFormula = "";
  finished = false;
}

function handle(value) {
  const signs = {
    "×": "*",
    "÷": "/",
    "−": "-"
  };

  value = signs[value] || value;

  if (value === "C") {
    clear();
  }

  else if (value === "⌫") {
    if (expression === "Fehler") {
      clear();
    } else {
      expression = expression.slice(0, -1);
      lastFormula = "";
      finished = false;
    }
  }

  else if (/^\d$/.test(value) || value === ",") {
    if (finished) clear();

    if (value === ",") {
      const last = expression.match(/\d*\.?\d+\.?$/);

      if (last && last[0].includes(".")) return;

      if (!expression || /[+\-*/]$/.test(expression)) {
        expression += "0";
      }

      expression += ".";
    } else {
      expression += value;
    }
  }

  else if (["+", "-", "*", "/"].includes(value)) {
    if (expression === "Fehler") clear();

    lastFormula = "";
    finished = false;

    if (!expression) {
      if (value === "-") expression = "-";
    } else {
      const base = expression.replace(/[+\-*/]+$/, "");

      expression = base ? base + value : value === "-" ? "-" : "";
    }
  }

  else if (value === "%" || value === "±") {
    const match = expression.match(
      /(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i
    );

    if (match) {
      let prefix = expression.slice(0, match.index);
      let num = match[0];

      if (value === "%") {
        num = String(Number((Number(num) / 100).toPrecision(12)));
      } else {
        if (prefix.endsWith("-") &&
            (prefix.length === 1 ||
            /[+\-*/]$/.test(prefix.slice(0, -1)))) {
          prefix = prefix.slice(0, -1);
        } else {
          prefix += "-";
        }
      }

      expression = prefix + num;
      lastFormula = "";
      finished = false;
    }
  }

  else if (value === "=") {
    if (!expression || finished) return;

    lastFormula = expression + " =";

    try {
      expression = calculate(expression);
    } catch {
      expression = "Fehler";
    }

    finished = true;
  }

  updateDisplay();
}

buttons.forEach(button => {
  button.addEventListener("click", () => {
    handle(button.textContent.trim());
  });
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  const keys = {
    "Enter": "=",
    "Backspace": "⌫",
    "Escape": "C",
    "Delete": "C",
    "*": "×",
    "/": "÷",
    "-": "−",
    ".": ","
  };

  const value = keys[event.key] || event.key;

  const button = Array.from(buttons).find(
    b => b.textContent.trim() === value
  );

  if (button) {
    event.preventDefault();
    button.click();
  }
});

updateDisplay();
999999999999999
