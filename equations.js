(() => {
  const calculator = document.querySelector(".calculator");
  const nav = document.getElementById("converterNav");
  const calculatorTab = document.getElementById("calculatorTab");
  const converterTab = document.getElementById("converterTab");

  if (!calculator || !nav || !calculatorTab || !converterTab) return;

  const mathTab = document.createElement("button");
  mathTab.id = "mathTab";
  mathTab.type = "button";
  mathTab.textContent = "Mathe";
  mathTab.setAttribute("aria-pressed", "false");
  nav.append(mathTab);

  const panel = document.createElement("section");
  panel.id = "mathPanel";
  panel.hidden = true;

  panel.innerHTML = `
    <div id="equationPanel">
      <h2 id="equationTitle">Gleichungslöser</h2>

      <form id="equationForm">
        <label id="equationLabel" for="equationInput">
          Gleichung eingeben
        </label>

        <input id="equationInput"
          type="text"
          dir="ltr"
          maxlength="200"
          autocomplete="off"
          placeholder="2x + 6 = 14">

        <button id="equationSolve" type="submit">
          Lösen
        </button>
      </form>

      <div id="equationOutput" aria-live="polite"></div>
    </div>
  `;

  nav.after(panel);

  const form = panel.querySelector("#equationForm");
  const input = panel.querySelector("#equationInput");
  const output = panel.querySelector("#equationOutput");

  function closeMath() {
    calculator.classList.remove("math-open");
    panel.hidden = true;
    mathTab.setAttribute("aria-pressed", "false");
  }

  calculatorTab.addEventListener("click", closeMath);
  converterTab.addEventListener("click", closeMath);

  mathTab.addEventListener("click", () => {
    calculatorTab.click();
    calculator.classList.add("math-open");
    panel.hidden = false;
    calculatorTab.setAttribute("aria-pressed", "false");
    converterTab.setAttribute("aria-pressed", "false");
    mathTab.setAttribute("aria-pressed", "true");
  });

  panel.addEventListener("keydown", event => {
    event.stopPropagation();
  });

  function gcd(a, b) {
    a = a < 0n ? -a : a;
    while (b) {
      [a, b] = [b, a % b];
    }
    return a || 1n;
  }

  function R(n, d = 1n) {
    if (!d) throw new Error();

    if (d < 0n) {
      n = -n;
      d = -d;
    }

    const g = gcd(n, d);
    n /= g;
    d /= g;

    if (
      n.toString().length > 102 ||
      d.toString().length > 101
    ) throw new Error();

    return { n, d };
  }

  const Z = R(0n);
  const O = R(1n);

  const zero = a => a.n === 0n;
  const neg = a => R(-a.n, a.d);

  const add = (a, b) =>
    R(a.n * b.d + b.n * a.d, a.d * b.d);

  const mul = (a, b) =>
    R(a.n * b.n, a.d * b.d);

  const div = (a, b) =>
    R(a.n * b.d, a.d * b.n);

  function decimal(t) {
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(t || ""))
      throw new Error();

    const [a, b = ""] = t.split(".");

    return R(
      BigInt((a || "0") + b),
      10n ** BigInt(b.length)
    );
  }

  function plus(p, q, minus = false) {
    return p.map((a, i) =>
      add(a, minus ? neg(q[i]) : q[i])
    );
  }

  function times(p, q) {
    const result = [Z, Z, Z, Z, Z];

    p.forEach((v, i) => {
      q.forEach((w, j) => {
        result[i + j] = add(
          result[i + j], mul(v, w)
        );
      });
    });

    if (!zero(result[3]) || !zero(result[4]))
      throw new Error();

    return result.slice(0, 3);
  }

  function parse(source) {
    const tokens = source.match(
      /\d+\.?\d*|\.\d+|x|[()+*/^-]/g
    ) || [];

    if (!source || tokens.join("") !== source)
      throw new Error();

    let i = 0;

    function primary() {
      const t = tokens[i++];

      if (t === "x") return [Z, O, Z];

      if (t === "(") {
        const p = sum();
        if (tokens[i++] !== ")") throw new Error();
        return p;
      }

      return [decimal(t), Z, Z];
    }

    function power() {
      const p = primary();

      if (tokens[i] !== "^") return p;

      i++;
      const exponent = tokens[i++];

      if (exponent === "1") return p;
      if (exponent === "2") return times(p, p);

      throw new Error();
    }

    function unary() {
      if (tokens[i] === "+") {
        i++;
        return unary();
      }

      if (tokens[i] === "-") {
        i++;
        return unary().map(neg);
      }

      return power();
    }

    function product() {
      let p = unary();

      while (["*", "/", "x", "("].includes(tokens[i])) {
        const op = tokens[i];

        if (op === "*" || op === "/") i++;

        const q = unary();

        if (op === "/") {
          if (
            zero(q[0]) ||
            !zero(q[1]) ||
            !zero(q[2])
          ) throw new Error();

          p = p.map(a => div(a, q[0]));
        } else {
          p = times(p, q);
        }
      }

      return p;
    }

    function sum() {
      let p = product();

      while (tokens[i] === "+" || tokens[i] === "-") {
        const op = tokens[i++];
        p = plus(p, product(), op === "-");
      }

      return p;
    }

    const result = sum();

    if (i !== tokens.length) throw new Error();

    return result;
  }

  function f(r) {
    return r.d === 1n
      ? String(r.n)
      : `${r.n}/${r.d}`;
  }

  function polynomial(p) {
    let result = "";

    for (let i = 2; i >= 0; i--) {
      if (zero(p[i])) continue;

      const negative = p[i].n < 0n;
      const a = negative ? neg(p[i]) : p[i];

      let coefficient = f(a);

      if (i > 0) {
        if (a.n === a.d) coefficient = "";
        else if (a.d !== 1n)
          coefficient = `(${coefficient})`;
      }

      const variable = i === 2 ? "x²" : i === 1 ? "x" : "";

      result += negative
        ? (result ? " − " : "−")
        : (result ? " + " : "");

      result += coefficient + variable;
    }

    return result || "0";
  }

  function integerSqrt(n) {
    if (n < 2n) return n;

    let x = 1n << BigInt(
      Math.ceil(n.toString(2).length / 2)
    );

    while (true) {
      const y = (x + n / x) / 2n;
      if (y >= x) return x;
      x = y;
    }
  }

  function toNumber(r) {
    return Number(r.n) / Number(r.d);
  }

  function rounded(n) {
    return String(Number(n.toPrecision(12)))
      .replace(".", ",");
  }

  function solve(raw) {
    const source = raw.toLowerCase()
      .replace(/\s/g, "")
      .replace(/,/g, ".")
      .replace(/−/g, "-")
      .replace(/[×·]/g, "*")
      .replace(/÷/g, "/")
      .replace(/²/g, "^2");

    const sides = source.split("=");

    if (source.length > 200 || sides.length !== 2)
      throw new Error();

    const left = parse(sides[0]);
    const right = parse(sides[1]);

    const p = plus(left, right, true);
    const [c, b, a] = p;

    const lines = [
      `${polynomial(left)} = ${polynomial(right)}`,
      `${polynomial(p)} = 0`
    ];

    if (zero(a)) {
      if (zero(b)) {
        lines.push(
          zero(c)
            ? "Alle reellen Zahlen sind Lösungen."
            : "Keine Lösung."
        );
        return lines;
      }

      lines.push(`${polynomial([Z, b, Z])} = ${f(neg(c))}`);
      lines.push(`x = (${f(neg(c))}) ÷ (${f(b)})`);
      lines.push(`x = ${f(div(neg(c), b))}`);

      return lines;
    }

    const D = add(
      mul(b, b),
      neg(mul(R(4n), mul(a, c)))
    );

    lines.push("D = b² − 4ac");

    lines.push(
      `D = (${f(b)})² − 4 · (${f(a)}) · (${f(c)})`
    );

    lines.push(`D = ${f(D)}`);

    if (D.n < 0n) {
      lines.push("Keine reelle Lösung.");
      return lines;
    }

    const denominator = mul(R(2n), a);

    lines.push(
      `x = (${f(neg(b))} ± √(${f(D)})) ÷ (${f(denominator)})`
    );

    if (zero(D)) {
      lines.push(`x = ${f(div(neg(b), denominator))}`);
      return lines;
    }

    const n = integerSqrt(D.n);
    const d = integerSqrt(D.d);

    if (n * n === D.n && d * d === D.d) {
      const root = R(n, d);

      let x1 = div(add(neg(b), root), denominator);
      let x2 = div(add(neg(b), neg(root)), denominator);

      if (x1.n * x2.d > x2.n * x1.d) {
        [x1, x2] = [x2, x1];
      }

      lines.push(`x₁ = ${f(x1)}`);
      lines.push(`x₂ = ${f(x2)}`);

    } else {
      const B = toNumber(b);
      const A = toNumber(a);
      const C = toNumber(c);
      const root = Math.sqrt(toNumber(D));

      const q = -0.5 * (B + (B >= 0 ? root : -root));

      const roots = [q / A, C / q].sort((a, b) => a - b);

      lines.push(`x₁ ≈ ${rounded(roots[0])}`);
      lines.push(`x₂ ≈ ${rounded(roots[1])}`);
    }

    return lines;
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    output.replaceChildren();

    try {
      const lines = solve(input.value);
      const list = document.createElement("ol");

      lines.forEach(line => {
        const item = document.createElement("li");
        item.textContent = line;
        list.append(item);
      });

      output.append(list);

    } catch {
      output.textContent =
        "Ungültige oder nicht unterstützte Gleichung. Nutze x und x².";
    }
  });

  input.addEventListener("input", () => {
    output.replaceChildren();
  });
})();
