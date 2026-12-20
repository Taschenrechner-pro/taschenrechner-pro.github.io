const display = document.getElementById("display");
const buttons = document.querySelectorAll("button");

let current = "0";
let previous = null;
let operator = null;
let newNumber = false;

function updateDisplay() {
  display.value = current.replace(".", ",");
}

function calculate() {
  const a = Number(previous);
  const b = Number(current);
  let result;

  switch (operator) {
    case "+": result = a + b; break;
    case "−": result = a - b; break;
    case "×": result = a * b; break;
    case "÷": result = a / b; break;
  }

  current = Number.isFinite(result)
    ? String(Number(result.toPrecision(12)))
    : "Fehler";

  previous = null;
  operator = null;
  newNumber = true;
}

buttons.forEach(button => {
  button.addEventListener("click", () => {
    const value = button.textContent.trim();

    if (value === "C") {
      current = "0";
      previous = null;
      operator = null;
      newNumber = false;
    }

    else if (/^[0-9]$/.test(value)) {
      if (current === "0" || newNumber || current === "Fehler") {
        current = value;
        newNumber = false;
      } else {
        current += value;
      }
    }

    else if (value === ",") {
      if (newNumber || current === "Fehler") {
        current = "0";
        newNumber = false;
      }
      if (!current.includes(".")) {
        current += ".";
      }
    }

    else if (value === "±") {
      if (current !== "Fehler") {
        current = String(Number(current) * -1);
      }
    }

    else if (value === "%") {
      if (current !== "Fehler") {
        current = String(Number(current) / 100);
      }
    }

    else if (["+", "−", "×", "÷"].includes(value)) {
      if (current === "Fehler") return;

      if (operator !== null && !newNumber) {
        calculate();
      }

      if (current !== "Fehler") {
        previous = current;
        operator = value;
        newNumber = true;
      }
    }

    else if (value === "=") {
      if (operator !== null) {
        calculate();
      }
    }
if (value === "⌫") {
  if (!newNumber || operator === null) {
    current = current.slice(0, -1);

    if (current === "" || current === "-") {
      current = "0";
    }

    newNumber = false;
  }
}
    updateDisplay();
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
