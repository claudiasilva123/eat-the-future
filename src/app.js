document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS
  const statusText = document.querySelector("#status");
  const statusIndicator = document.querySelector("#status-indicator");

  const instructionText = document.querySelector("#instruction-text");

  const restartButton = document.querySelector("#restart");
  const buttonText = document.querySelector("#button-text");

  const marker = document.querySelector("#arMarker");
  const salmon = document.querySelector("#salmonGlb");
  const placeholder = document.querySelector("#salmonPlaceholder");
  const printHead = document.querySelector("#printHead");

  // CONFIGURAÇÕES
  const PRINT_DURATION = 10;
  const SALMON_SCALE = 0.35;

  // ESTADOS
  let markerVisible = false;
  let modelLoaded = false;
  let modelError = false;

  let printing = false;
  let startTime = 0;

  // ESTADO VISUAL
  function updateStatus(message, state = "normal") {

    statusText.textContent = message;

    statusIndicator.classList.remove("active", "error");

    if (state === "active") {
      statusIndicator.classList.add("active");
    }

    if (state === "error") {
      statusIndicator.classList.add("error");
    }

  }

  // INICIALIZAÇÃO DA CÂMARA
  window.addEventListener("camera-init", () => {

    updateStatus("Câmara ativada", "active");

  });

  window.addEventListener("camera-error", (event) => {

    console.error("Erro na câmara:", event.detail);

    updateStatus("Não foi possível iniciar a câmara", "error");

    instructionText.textContent =
      "Verifica as permissões da câmara.";

  });

  // RECONHECIMENTO DO MARCADOR
  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    restartButton.disabled = false;

    buttonText.textContent = "Iniciar impressão";

    updateStatus("Marcador HIRO reconhecido", "active");

    instructionText.textContent =
      "Marcador reconhecido. Podes iniciar a impressão.";

  });

  marker.addEventListener("markerLost", () => {

    markerVisible = false;

    restartButton.disabled = true;

    buttonText.textContent = "A procurar marcador";

    if (printing) {
      printing = false;
    }

    updateStatus("Marcador perdido");

    instructionText.textContent =
      "Aponta novamente para o marcador HIRO.";

  });

  // MODELO GLB CARREGADO
  salmon.addEventListener("model-loaded", () => {

    modelLoaded = true;
    modelError = false;

    placeholder.setAttribute("visible", false);

    salmon.setAttribute("visible", false);

    console.log("Salmao.glb carregado corretamente.");

    if (markerVisible) {
      updateStatus("Modelo carregado. Pronto!", "active");
    }

  });

  // ERRO NO MODELO
  salmon.addEventListener("model-error", (event) => {

    console.error("Erro ao carregar o GLB:", event.detail);

    modelLoaded = false;
    modelError = true;

    placeholder.setAttribute("visible", false);

    updateStatus("Erro no modelo 3D", "error");

    instructionText.textContent =
      "Verifica o ficheiro salmao.glb.";

  });

  // REINICIAR IMPRESSÃO
  function restartPrinting() {

    if (!markerVisible) {

      updateStatus("Marcador HIRO não encontrado", "error");

      return;

    }

    printing = true;

    startTime = performance.now();

    // REINICIAR CABEÇOTE
    printHead.setAttribute(
      "position",
      "-0.42 1.20 0"
    );

    // ESCONDER MODELOS
    salmon.setAttribute("visible", false);
    placeholder.setAttribute("visible", false);

    // REINICIAR ESCALAS
    salmon.setAttribute("scale", "0 0 0");
    placeholder.setAttribute("scale", "0 0 0");

    // MOSTRAR ESTADO
    buttonText.textContent = "A imprimir...";

    updateStatus("Impressão iniciada", "active");

    instructionText.textContent =
      "O salmão está a ser produzido.";

  }

  restartButton.addEventListener("click", restartPrinting);

  // ANIMAÇÃO
  function animate() {

    requestAnimationFrame(animate);

    if (!printing || !markerVisible) {
      return;
    }

    const elapsed =
      (performance.now() - startTime) / 1000;

    const progress = Math.min(
      elapsed / PRINT_DURATION,
      1
    );

    // MOVIMENTO DO CABEÇOTE
    const headX = -0.42 + (0.84 * progress);

    printHead.setAttribute(
      "position",
      `${headX} 1.20 0`
    );

    // APARECIMENTO DO SALMÃO
    if (modelLoaded && !modelError) {

      const scale = SALMON_SCALE * progress;

      salmon.setAttribute("visible", true);

      salmon.setAttribute(
        "scale",
        `${scale} ${scale} ${scale}`
      );

    } else if (modelError) {

      // Não mostrar um modelo falso quando o GLB falha.
      placeholder.setAttribute("visible", false);

    } else {

      // PROTÓTIPO ENQUANTO O GLB CARREGA
      placeholder.setAttribute("visible", true);

      placeholder.setAttribute(
        "scale",
        `${progress} ${progress} ${progress}`
      );

    }

    // IMPRESSÃO CONCLUÍDA
    if (progress >= 1) {

      printing = false;

      printHead.setAttribute(
        "position",
        "0.42 1.20 0"
      );

      buttonText.textContent = "Imprimir novamente";

      updateStatus("Impressão concluída!", "active");

      instructionText.textContent =
        "O teu salmão está pronto!";

    } else {

      buttonText.textContent =
        `A imprimir ${Math.round(progress * 100)}%`;

      updateStatus(
        `Impressão em curso: ${Math.round(progress * 100)}%`,
        "active"
      );

    }

  }

  // INICIAR ANIMAÇÃO
  animate();

  // ESTADO INICIAL
  restartButton.disabled = true;

  updateStatus("A iniciar a câmara...");

});
