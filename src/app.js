
document.addEventListener("DOMContentLoaded", () => {

  // ELEMENTOS DA INTERFACE
  const statusText = document.querySelector("#status");
  const statusIndicator = document.querySelector("#status-indicator");

  const instructionText = document.querySelector("#instruction-text");

  const restartButton = document.querySelector("#restart");
  const buttonText = document.querySelector("#button-text");

  // ELEMENTOS AR
  const marker = document.querySelector("#arMarker");
  const salmon = document.querySelector("#salmonGlb");
  const placeholder = document.querySelector("#salmonPlaceholder");

  // CONFIGURAÇÕES
  const ANIMATION_DURATION = 10000;
  const SALMON_SCALE = 0.35;

  // ESTADOS
  let cameraReady = false;
  let markerVisible = false;
  let modelLoaded = false;
  let modelError = false;
  let animating = false;

  let animationStart = 0;

  // ATUALIZAR INTERFACE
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

  // EVENTO: CÂMARA INICIADA
  window.addEventListener("camera-init", () => {

    cameraReady = true;

    console.log("Câmara iniciada com sucesso.");

    updateStatus("Câmara ativa", "active");

    instructionText.textContent =
      "Aponta a câmara para o marcador HIRO.";

  });

  // EVENTO: ERRO NA CÂMARA
  window.addEventListener("camera-error", (event) => {

    cameraReady = false;

    console.error("Erro na câmara:", event.detail);

    updateStatus("Erro ao iniciar a câmara", "error");

    instructionText.textContent =
      "Verifica as permissões da câmara no Chrome.";

  });

  // MARCADOR RECONHECIDO
  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    restartButton.disabled = false;

    buttonText.textContent = animating
      ? "A decorrer..."
      : "Iniciar experiência";

    updateStatus("Marcador HIRO reconhecido", "active");

    instructionText.textContent =
      "Marcador reconhecido. Inicia a experiência.";

  });

  // MARCADOR PERDIDO
  marker.addEventListener("markerLost", () => {

    markerVisible = false;
    animating = false;

    restartButton.disabled = true;

    salmon.setAttribute("visible", false);
    placeholder.setAttribute("visible", false);

    buttonText.textContent = "A aguardar marcador";

    updateStatus("Marcador perdido");

    instructionText.textContent =
      "Aponta novamente para o marcador HIRO.";

  });

  // MODELO 3D CARREGADO
  salmon.addEventListener("model-loaded", () => {

    modelLoaded = true;
    modelError = false;

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    console.log("Modelo salmao.glb carregado.");

    updateStatus(
      "Modelo 3D carregado",
      "active"
    );

  });

  // ERRO NO MODELO 3D
  salmon.addEventListener("model-error", (event) => {

    modelLoaded = false;
    modelError = true;

    console.error("Erro no GLB:", event.detail);

    updateStatus("Erro ao carregar salmao.glb", "error");

    instructionText.textContent =
      "Não foi possível carregar o modelo 3D.";

  });

  // INICIAR ANIMAÇÃO
  function startAnimation() {

    if (!cameraReady) {

      updateStatus("Câmara ainda não está pronta", "error");

      return;

    }

    if (!markerVisible) {

      updateStatus("Marcador HIRO não encontrado", "error");

      return;

    }

    animating = true;

    animationStart = performance.now();

    salmon.setAttribute("visible", false);
    placeholder.setAttribute("visible", false);

    salmon.setAttribute("scale", "0 0 0");
    placeholder.setAttribute("scale", "0 0 0");

    updateStatus("A iniciar experiência...", "active");

    instructionText.textContent =
      "O salmão está a aparecer.";

  }

  // BOTÃO
  restartButton.addEventListener("click", startAnimation);

  // ANIMAÇÃO
  function animate() {

    requestAnimationFrame(animate);

    if (!animating || !markerVisible) {
      return;
    }

    const elapsed = performance.now() - animationStart;

    const progress = Math.min(
      elapsed / ANIMATION_DURATION,
      1
    );

    // ANIMAR MODELO REAL
    if (modelLoaded && !modelError) {

      const scale = SALMON_SCALE * progress;

      salmon.setAttribute("visible", true);

      salmon.setAttribute(
        "scale",
        `${scale} ${scale} ${scale}`
      );

    }

    // MODELO PROVISÓRIO
    else if (!modelError) {

      placeholder.setAttribute("visible", true);

      placeholder.setAttribute(
        "scale",
        `${progress} ${progress} ${progress}`
      );

    }

    // ATUALIZAR PROGRESSO
    const percentage = Math.round(progress * 100);

    if (progress >= 1) {

      animating = false;

      buttonText.textContent = "Repetir experiência";

      updateStatus("Experiência concluída!", "active");

      instructionText.textContent =
        "YOUR FOOD IS READY.";

    } else {

      buttonText.textContent =
        `A aparecer ${percentage}%`;

      updateStatus(
        `A preparar salmão: ${percentage}%`,
        "active"
      );

    }

  }

  // INICIALIZAÇÃO DA CENA
  const scene = document.querySelector("a-scene");

  scene.addEventListener("loaded", () => {

    console.log("Cena A-Frame carregada.");

  });

  // ESTADO INICIAL
  restartButton.disabled = true;

  updateStatus("A iniciar a câmara...");

  animate();

});
