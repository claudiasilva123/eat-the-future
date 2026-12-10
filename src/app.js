document.addEventListener("DOMContentLoaded", () => {

  // =========================
  // ELEMENTOS
  // =========================

  const statusText = document.querySelector("#status");
  const statusIndicator = document.querySelector("#status-indicator");

  const instructionText = document.querySelector("#instruction-text");

  const restartButton = document.querySelector("#restart");
  const buttonText = document.querySelector("#button-text");

  const marker = document.querySelector("#arMarker");

  const salmon = document.querySelector("#salmonGlb");
  const placeholder = document.querySelector("#salmonPlaceholder");

  // =========================
  // ESTADOS
  // =========================

  let cameraReady = false;
  let markerVisible = false;
  let modelLoaded = false;
  let modelError = false;
  let animationPlaying = false;

  let animationNames = [];

  // =========================
  // INTERFACE
  // =========================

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

  // =========================
  // ATUALIZAR MODELO
  // =========================

  function updateModelVisibility() {

    if (!markerVisible) {
      salmon.setAttribute("visible", false);
      placeholder.setAttribute("visible", false);
      return;
    }

    if (modelLoaded) {

      salmon.setAttribute("visible", true);
      placeholder.setAttribute("visible", false);

      restartButton.disabled = false;

      buttonText.textContent = animationPlaying
        ? "Animação em curso"
        : "Reproduzir animação";

      updateStatus("Salmão 3D apresentado", "active");

      instructionText.textContent =
        "O salmão está visível em realidade aumentada.";

    } else if (modelError) {

      salmon.setAttribute("visible", false);
      placeholder.setAttribute("visible", true);

      restartButton.disabled = true;

      updateStatus("Modelo GLB não carregado", "error");

    }

  }

  // =========================
  // CÂMARA
  // =========================

  window.addEventListener("camera-init", () => {

    cameraReady = true;

    updateStatus("Câmara ativa", "active");

    instructionText.textContent =
      "Aponta para o marcador HIRO.";

    console.log("Câmara iniciada.");

  });

  window.addEventListener("camera-error", (event) => {

    cameraReady = false;

    updateStatus("Erro ao iniciar a câmara", "error");

    instructionText.textContent =
      "Verifica as permissões da câmara.";

    console.error("Erro na câmara:", event.detail);

  });

  // =========================
  // CARREGAMENTO DO GLB
  // =========================

  salmon.addEventListener("model-loaded", (event) => {

    modelLoaded = true;
    modelError = false;

    const model = event.detail.model;

    // DETETAR ANIMAÇÕES
    animationNames = model && model.animations
      ? model.animations.map(clip => clip.name)
      : [];

    console.log("Modelo GLB carregado.");
    console.log("Animações encontradas:", animationNames);

    updateModelVisibility();

    if (animationNames.length === 0) {

      console.warn("O modelo não contém animações detetáveis.");

      if (markerVisible) {
        instructionText.textContent =
          "Salmão apresentado. Não foram encontradas animações.";
      }

    }

  });

  // =========================
  // ERRO DO GLB
  // =========================

  salmon.addEventListener("model-error", (event) => {

    modelLoaded = false;
    modelError = true;

    console.error("Erro ao carregar GLB:", event.detail);

    updateStatus("Erro ao carregar salmao.glb", "error");

    updateModelVisibility();

  });

  // =========================
  // MARCADOR ENCONTRADO
  // =========================

  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    updateStatus("Marcador HIRO reconhecido", "active");

    instructionText.textContent =
      "A verificar o modelo 3D...";

    updateModelVisibility();

    console.log("Marcador HIRO encontrado.");

  });

  // =========================
  // MARCADOR PERDIDO
  // =========================

  marker.addEventListener("markerLost", () => {

    markerVisible = false;

    animationPlaying = false;

    salmon.removeAttribute("animation-mixer");

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    restartButton.disabled = true;

    buttonText.textContent = "A aguardar marcador";

    updateStatus("Marcador perdido");

    instructionText.textContent =
      "Aponta novamente para o HIRO.";

  });

  // =========================
  // INICIAR ANIMAÇÃO
  // =========================

  function startAnimation() {

    if (!cameraReady) {

      updateStatus("Câmara não está pronta", "error");

      return;

    }

    if (!markerVisible) {

      updateStatus("Marcador não encontrado", "error");

      return;

    }

    if (!modelLoaded) {

      updateStatus("A carregar o salmão...", "normal");

      return;

    }

    // MOSTRAR MODELO
    salmon.setAttribute("visible", true);

    placeholder.setAttribute("visible", false);

    // REINICIAR ANIMAÇÃO ANTERIOR
    salmon.removeAttribute("animation-mixer");

    // SE EXISTIREM ANIMAÇÕES
    if (animationNames.length > 0) {

      salmon.setAttribute("animation-mixer", {
        clip: animationNames[0],
        loop: "repeat",
        timeScale: 1,
        clampWhenFinished: false,
        crossFadeDuration: 0
      });

      animationPlaying = true;

      updateStatus(
        "A reproduzir: " + animationNames[0],
        "active"
      );

      instructionText.textContent =
        "Animação do salmão em reprodução.";

      buttonText.textContent = "Animação em curso";

    } else {

      animationPlaying = false;

      updateStatus(
        "Salmão apresentado sem animação",
        "active"
      );

      instructionText.textContent =
        "O modelo não contém animações.";

      buttonText.textContent = "Modelo apresentado";

    }

  }

  restartButton.addEventListener("click", startAnimation);

  // =========================
  // INICIALIZAÇÃO
  // =========================

  restartButton.disabled = true;

  updateStatus("A iniciar a câmara...");

  const scene = document.querySelector("a-scene");

  scene.addEventListener("loaded", () => {

    console.log("Cena A-Frame carregada.");

  });

});
