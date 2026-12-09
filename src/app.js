
document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS
  const statusText = document.querySelector("#status");
  const restartButton = document.querySelector("#restart");

  const marker = document.querySelector("#arMarker");
  const salmon = document.querySelector("#salmonGlb");
  const placeholder = document.querySelector("#salmonPlaceholder");
  const printHead = document.querySelector("#printHead");

  // CONFIGURAÇÕES
  const PRINT_DURATION = 10;
  const SALMON_SCALE = 0.35;

  let printing = false;
  let startTime = 0;
  let modelLoaded = false;
  let markerVisible = false;

  // ESTADO INICIAL
  statusText.textContent = "A iniciar a câmara...";

  // RECONHECIMENTO DO MARCADOR
  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    statusText.textContent = modelLoaded
      ? "Marcador reconhecido. Pronto para imprimir."
      : "Marcador reconhecido. A carregar o salmão...";

  });

  marker.addEventListener("markerLost", () => {

    markerVisible = false;

    statusText.textContent = "Marcador perdido. A procurar...";

  });

  // CARREGAMENTO DO MODELO GLB
  salmon.addEventListener("model-loaded", () => {

    modelLoaded = true;

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    statusText.textContent = markerVisible
      ? "Salmão carregado. Pronto para imprimir."
      : "Modelo carregado. Procura o marcador Hiro.";

  });

  // ERRO NO CARREGAMENTO
  salmon.addEventListener("model-error", (event) => {

    console.error("Erro ao carregar salmao.glb:", event.detail);

    modelLoaded = false;

    placeholder.setAttribute("visible", true);

    placeholder.setAttribute("scale", "0 0 0");

    statusText.textContent = "Erro no GLB. A usar modelo provisório.";

  });

  // REINICIAR IMPRESSÃO
  function restartPrinting() {

    if (!markerVisible) {

      statusText.textContent = "Aponta primeiro para o marcador Hiro.";

      return;

    }

    printing = true;

    startTime = performance.now();

    // Repor cabeçote
    printHead.setAttribute(
      "position",
      "-0.42 1.20 0"
    );

    // Esconder ambos os modelos antes de começar
    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    salmon.setAttribute("scale", "0 0 0");

    placeholder.setAttribute("scale", "0 0 0");

    statusText.textContent = "A iniciar impressão...";

  }

  restartButton.addEventListener("click", restartPrinting);

  // ANIMAÇÃO
  function animate() {

    requestAnimationFrame(animate);

    if (!printing) return;

    const elapsed =
      (performance.now() - startTime) / 1000;

    const progress = Math.min(
      elapsed / PRINT_DURATION,
      1
    );

    // Movimento do cabeçote
    const headX = -0.42 + (0.84 * progress);

    printHead.setAttribute(
      "position",
      `${headX} 1.20 0`
    );

    // Crescimento progressivo do modelo
    const scale = SALMON_SCALE * progress;

    if (modelLoaded) {

      salmon.setAttribute("visible", true);

      salmon.setAttribute(
        "scale",
        `${scale} ${scale} ${scale}`
      );

    } else {

      placeholder.setAttribute("visible", true);

      placeholder.setAttribute(
        "scale",
        `${progress} ${progress} ${progress}`
      );

    }

    // Estado da impressão
    if (progress >= 1) {

      printing = false;

      statusText.textContent = "Impressão concluída!";

      printHead.setAttribute(
        "position",
        "0.42 1.20 0"
      );

    } else {

      statusText.textContent =
        `A imprimir salmão... ${Math.round(progress * 100)}%`;

    }

  }

  animate();

});
