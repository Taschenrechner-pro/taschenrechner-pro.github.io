(() => {
  const panel = document.createElement("details");
  panel.id = "stepsPanel";

  const summary = document.createElement("summary");
  summary.textContent = "📝 Rechenweg";

  const list = document.createElement("ol");
  list.id = "stepsList";

  const message = document.createElement("p");

  panel.append(summary, list, message);

  const history = document.getElementById("historyPanel");
  if (!history) return;
  history.before(panel);

  function number(n) {
    return String(Number(n.toPrecision(14)))
      .replace(".", ",");
  }

  function solveSteps(formula) {
    const source = formula
      .replace(/\s/g, "")
      .replace(/=$/, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/,/g, ".")
      .replace(/\*\*/g, "^");

    const tokens = source.match(
      /\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|sqrt|cbrt|[()+*/^-]/gi
    ) || [];

    if (
      source.length > 500 ||
      tokens.join("") !== source
    ) throw new Error();

    let i = 0;
    const steps = [];

    function operation(a, symbol, b, result) {
      if (!Number.isFinite(result))
        throw new Error();

      steps.push(
        `${number(a)} ${symbol} ${number(b)} = ${number(result)}`
      );

      return result;
    }

    function primary() {
      const token = tokens[i++];

      if (token === "(") {
        const value = add();
        if (tokens[i++] !== ")") throw new Error();
        return value;
      }

      if (token === "sqrt" || token === "cbrt") {
        if (tokens[i++] !== "(") throw new Error();

        const value = add();

        if (tokens[i++] !== ")") throw new Error();

        const result = token === "sqrt"
          ? Math.sqrt(value)
          : Math.cbrt(value);

        steps.push(
          `${token === "sqrt" ? "√" : "∛"}(${number(value)}) = ${number(result)}`
        );

        return result;
      }

      if (!token || !Number.isFinite(Number(token)))
        throw new Error();

      return Number(token);
    }

    function power() {
      let a = primary();

      if (tokens[i] === "^") {
        i++;
        const b = unary();
        a = operation(a, "^", b, a ** b);
      }

      return a;
    }

    function unary() {
      if (tokens[i] === "+") {
        i++;
        return unary();
      }

      if (tokens[i] === "-") {
        i++;
        return -unary();
      }

      return power();
    }

    function multiply() {
      let a = unary();

      while (["*", "/"].includes(tokens[i])) {
        const op = tokens[i++];
        const b = unary();

        a = op === "*"
          ? operation(a, "×", b, a * b)
          : operation(a, "÷", b, a / b);
      }

      return a;
    }

    function add() {
      let a = multiply();

      while (["+", "-"].includes(tokens[i])) {
        const op = tokens[i++];
        const b = multiply();

        a = op === "+"
          ? operation(a, "+", b, a + b)
          : operation(a, "−", b, a - b);
      }

      return a;
    }

    const result = add();

    if (i !== tokens.length ||
        !Number.isFinite(result))
      throw new Error();

    return { result, steps };
  }

  let previousState = "";

  function refresh() {
    if (!panel.open) return;

    const state = JSON.stringify([
      expression, lastFormula, answer,
      finished, failed
    ]);

    if (state === previousState) return;
    previousState = state;

    list.replaceChildren();
    message.textContent = "";

    if (!finished || failed || !lastFormula) {
      message.textContent =
        "Berechne zuerst eine Aufgabe mit =.";
      return;
    }

    try {
      const result = solveSteps(lastFormula);

      if (number(result.result) !== number(answer))
        throw new Error();

      result.steps.forEach(step => {
        const item = document.createElement("li");
        item.textContent = step;
        list.append(item);
      });

      message.textContent =
        "Ergebnis: " + number(answer);

    } catch {
      message.textContent =
        "Für diese Rechnung ist noch kein Rechenweg verfügbar.";
    }
  }

  panel.addEventListener("toggle", refresh);

  document.addEventListener("click", () => {
    if (panel.open) setTimeout(refresh, 0);
  });

  document.addEventListener("keydown", () => {
    if (panel.open) setTimeout(refresh, 0);
  });
})();
