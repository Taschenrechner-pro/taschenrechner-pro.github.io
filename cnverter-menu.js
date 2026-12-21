(() => {
  const panel = document.getElementById("converterPanel");
  const category = document.getElementById("converterCategory");
  const tab = document.getElementById("converterTab");

  if (!panel || !category) return;

  const menu = document.createElement("div");
  menu.id = "converterMenu";

  const header = document.createElement("div");
  header.id = "converterMenuHeader";

  const back = document.createElement("button");
  back.type = "button";
  back.id = "converterMenuBack";

  const title = document.createElement("h2");
  title.id = "converterMenuTitle";

  header.append(back, title);
  panel.prepend(menu, header);

  const items = [
    ["currency", "€"],
    ["length", "↔"],
    ["mass", "kg"],
    ["area", "m²"],
    ["time", "◷"],
    ["finance", "↗"],
    ["data", "GB"],
    ["date", "▦"],
    ["discount", "−%"],
    ["volume", "L"],
    ["bases", "01"],
    ["speed", "km/h"],
    ["temperature", "°C"],
    ["bmi", "BMI"]
  ];

  const aliases = {
    weight: "mass",
    numbersystem: "bases",
    numbersystems: "bases",
    numberbase: "bases",
    base: "bases",
    financial: "finance",
    loan: "finance"
  };

  function categoryKey(value) {
    const key = value.toLowerCase().replace(/[-_ ]/g, "");
    return aliases[key] || key;
  }

  const backLabels = {
    de: "Zurück",
    en: "Back",
    ar: "رجوع",
    tr: "Geri",
    fr: "Retour",
    es: "Volver",
    it: "Indietro",
    pt: "Voltar",
    ru: "Назад",
    zh: "返回",
    ja: "戻る",
    hi: "वापस",
    ko: "뒤로"
  };

  function updateHeader() {
    const lang = document.documentElement.lang.split("-")[0];

    const arrow = document.documentElement.dir === "rtl"
      ? "→"
      : "←";

    back.textContent = arrow + " " +
      (backLabels[lang] || backLabels.en);

    title.textContent =
      category.selectedOptions[0]?.textContent || "";
  }

  let previousSignature = "";

  function renderMenu() {
    const options = Array.from(category.options)
      .filter(option => option.value && !option.disabled);

    const signature = JSON.stringify(
      options.map(option => [option.value, option.textContent])
    );

    updateHeader();

    if (signature === previousSignature) return;

    previousSignature = signature;
    menu.replaceChildren();

    function rank(value) {
      const index = items.findIndex(
        item => item[0] === categoryKey(value)
      );

      return index < 0 ? 99 : index;
    }

    options.sort((a, b) => rank(a.value) - rank(b.value));

    options.forEach(option => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "converter-tile";

      const symbol = document.createElement("span");
      symbol.className = "converter-tile-icon";
      symbol.setAttribute("aria-hidden", "true");

      const item = items.find(
        item => item[0] === categoryKey(option.value)
      );

      symbol.textContent = item ? item[1] : "⇄";

      const label = document.createElement("span");
      label.textContent = option.textContent;

      button.append(symbol, label);

      button.addEventListener("click", () => {
        category.value = option.value;

        category.dispatchEvent(
          new Event("change", { bubbles: true })
        );

        panel.classList.remove("converter-menu-open");

        menu.hidden = false;
        header.hidden = false;

        updateHeader();
      });

      menu.appendChild(button);
    });
  }

  function openMenu() {
    renderMenu();

    menu.hidden = false;
    header.hidden = false;

    panel.classList.add("converter-menu-open");
  }

  back.addEventListener("click", openMenu);

  tab?.addEventListener("click", openMenu);

  new MutationObserver(renderMenu).observe(category, {
    childList: true,
    subtree: true,
    characterData: true
  });

  new MutationObserver(renderMenu).observe(
    document.documentElement,
    {
      attributes: true,
      attributeFilter: ["lang", "dir"]
    }
  );

  openMenu();
})();
