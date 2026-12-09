
document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS
  const scene = document.querySelector("a-scene");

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

    statusIndicator.classList.remove(
      "active",
      "error"
    );

    if (state === "active") {
      statusIndicator.classList.add("active");
    }

    if (state === "error") {
      statusIndicator.classList.add("error");
    }

  }

  // INICIALIZAÇÃO DA CÂMARA
  window.addEventListener("camera-init", () => {

    console.log("Câmara iniciada.");

    updateStatus("Câmara ativada", "active");

    instructionText.textContent =
      "Aponta para o marcador HIRO.";

  });

  // ERRO DA CÂMARA
  window.addEventListener("camera-error", (event) => {

    console.error("Erro na câmara:", event.detail);

    updateStatus("Erro ao iniciar a câmara", "error");

    instructionText.textContent =
      "Verifica as permissões da câmara no Chrome.";

  });

  // VERIFICAR O FLUXO DE VÍDEO
  function monitorCamera() {

    const video = document.querySelector("video");

    if (!video) {
      return;
    }

    const stream = video.srcObject;

    if (!stream) {
      return;
    }

    const tracks = stream.getVideoTracks();

    if (tracks.length === 0) {
      updateStatus("Câmara sem fluxo de vídeo", "error");
      return;
    }

    const track = tracks[0];

    if (track.readyState === "ended") {

      updateStatus("A ligação à câmara foi interrompida", "error");

      console.error("O fluxo da câmara terminou.");

      return;

    }

    if (track.readyState === "live" && !markerVisible) {

      updateStatus("Câmara ativa. Procura o Hiro.", "active");

    }

  }

  // MONITORIZAÇÃO SEM ALTERAR O VÍDEO
  const cameraMonitor = setInterval(monitorCamera, 2000);

  // RECONHECIMENTO DO MARCADOR
  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    restartButton.disabled = false;

    buttonText.textContent = "Iniciar impressão";

    updateStatus("Marcador HIRO reconhecido", "active");

    instructionText.textContent =
      "Marcador reconhecido. Inicia a impressão.";

  });

  // PERDA DO MARCADOR
  marker.addEventListener("markerLost", () => {

    markerVisible = false;

    printing = false;

    restartButton.disabled = true;

    buttonText.textContent = "A aguardar marcador";

    updateStatus("Marcador perdido");

    instructionText.textContent =
      "Aponta novamente para o marcador HIRO.";

  });

  // MODELO CARREGADO
  salmon.addEventListener("model-loaded", () => {

    modelLoaded = true;
    modelError = false;

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    console.log("Modelo salmao.glb carregado.");

    updateStatus(
      markerVisible
        ? "Modelo carregado. Pronto para imprimir."
        : "Modelo 3D carregado.",
      "active"
    );

  });

  // ERRO NO MODELO
  salmon.addEventListener("model-error", (event) => {

    console.error("Erro ao carregar salmao.glb:", event.detail);

    modelLoaded = false;
    modelError = true;

    placeholder.setAttribute("visible", false);

    updateStatus("Erro no carregamento do salmão", "error");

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

    // ESTADO
    buttonText.textContent = "A imprimir...";

    updateStatus("Impressão iniciada", "active");

    instructionText.textContent =
      "O salmão está a ser produzido.";

  }

  restartButton.addEventListener(
    "click",
    restartPrinting
  );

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

    // APARECIMENTO DO MODELO
    if (modelLoaded && !modelError) {

      const scale = SALMON_SCALE * progress;

      salmon.setAttribute("visible", true);

      salmon.setAttribute(
        "scale",
        `${scale} ${scale} ${scale}`
      );

    } else if (!modelError) {

      placeholder.setAttribute("visible", true);

      placeholder.setAttribute(
        "scale",
        `${progress} ${progress} ${progress}`
      );

    }

    // IMPRESSÃO TERMINADA
    if (progress >= 1) {

      printing = false;

      printHead.setAttribute(
        "position",
        "0.42 1.20 0"
      );

      buttonText.textContent = "Imprimir novamente";

      updateStatus("Impressão concluída!", "active");

      instructionText.textContent =
        "YOUR FOOD IS READY.";

    } else {

      const percentage = Math.round(progress * 100);

      buttonText.textContent =
        `A imprimir ${percentage}%`;

      updateStatus(
        `Impressão em curso: ${percentage}%`,
        "active"
      );

    }

  }

  // INICIAR ANIMAÇÃO
  animate();

  // INICIALIZAÇÃO
  restartButton.disabled = true;

  updateStatus("A iniciar a câmara...");

  // DIAGNÓSTICO
  scene.addEventListener("loaded", () => {

    console.log("Cena A-Frame carregada.");

  });

});
