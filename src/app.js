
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

  // CONFIGURAÇÕES
  const PRINT_DURATION = 10;
  const SALMON_SCALE = 0.35;

  // ESTADOS
  let markerVisible = false;
  let modelLoaded = false;
  let modelError = false;
  let animationStarted = false;

  let startTime = 0;

  // ATUALIZAR ESTADO VISUAL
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

    updateStatus("Câmara ativa", "active");

    instructionText.textContent =
      "Procura o marcador HIRO.";

  });

  // ERRO DA CÂMARA
  window.addEventListener("camera-error", (event) => {

    console.error("Erro na câmara:", event.detail);

    updateStatus("Erro ao iniciar a câmara", "error");

    instructionText.textContent =
      "Verifica as permissões da câmara.";

  });

  // MARCADOR ENCONTRADO
  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    restartButton.disabled = false;

    buttonText.textContent = animationStarted
      ? "Repetir animação"
      : "Iniciar experiência";

    updateStatus("Marcador HIRO reconhecido", "active");

    instructionText.textContent =
      "Marcador reconhecido. Inicia a experiência.";

  });

  // MARCADOR PERDIDO
  marker.addEventListener("markerLost", () => {

    markerVisible = false;

    animationStarted = false;

    restartButton.disabled = true;

    buttonText.textContent = "A aguardar marcador";

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    updateStatus("Marcador perdido");

    instructionText.textContent =
      "Aponta novamente para o marcador HIRO.";

  });

  // MODELO GLB CARREGADO
  salmon.addEventListener("model-loaded", () => {

    modelLoaded = true;
    modelError = false;

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    console.log("Salmao.glb carregado corretamente.");

    updateStatus(
      "Modelo 3D carregado",
      "active"
    );

    instructionText.textContent =
      "O salmão está pronto para aparecer.";

  });

  // ERRO DO MODELO
  salmon.addEventListener("model-error", (event) => {

    console.error(
      "Erro ao carregar salmao.glb:",
      event.detail
    );

    modelLoaded = false;
    modelError = true;

    placeholder.setAttribute("visible", false);

    updateStatus("Erro no modelo 3D", "error");

    instructionText.textContent =
      "Verifica o ficheiro salmao.glb.";

  });

  // INICIAR ANIMAÇÃO
  function startAnimation() {

    if (!markerVisible) {

      updateStatus(
        "Marcador HIRO não encontrado",
        "error"
      );

      return;

    }

    animationStarted = true;

    startTime = performance.now();

    // REINICIAR MODELOS
    salmon.setAttribute("scale", "0 0 0");

    placeholder.setAttribute("scale", "0 0 0");

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    buttonText.textContent = "A preparar...";

    updateStatus(
      "A preparar o salmão...",
      "active"
    );

    instructionText.textContent =
      "A experiência está a começar.";

  }

  // BOTÃO
  restartButton.addEventListener(
    "click",
    startAnimation
  );

  // ANIMAÇÃO
  function animate() {

    requestAnimationFrame(animate);

    if (!animationStarted || !markerVisible) {
      return;
    }

    const elapsed =
      (performance.now() - startTime) / 1000;

    const progress = Math.min(
      elapsed / PRINT_DURATION,
      1
    );

    // ESCALA PROGRESSIVA
    if (modelLoaded && !modelError) {

      const scale = SALMON_SCALE * progress;

      salmon.setAttribute("visible", true);

      salmon.setAttribute(
        "scale",
        `${scale} ${scale} ${scale}`
      );

    } else if (!modelError) {

      // MODELO PROVISÓRIO
      placeholder.setAttribute("visible", true);

      placeholder.setAttribute(
        "scale",
        `${progress} ${progress} ${progress}`
      );

    }

    // PROGRESSO
    if (progress >= 1) {

      animationStarted = false;

      buttonText.textContent = "Repetir experiência";

      updateStatus(
        "Experiência concluída!",
        "active"
      );

      instructionText.textContent =
        "YOUR FOOD IS READY.";

    } else {

      const percentage = Math.round(progress * 100);

      buttonText.textContent =
        `A aparecer ${percentage}%`;

      updateStatus(
        `A preparar salmão: ${percentage}%`,
        "active"
      );

    }

  }

  // VERIFICAR CARREGAMENTO DA CENA
  const scene = document.querySelector("a-scene");

  scene.addEventListener("loaded", () => {

    console.log("Cena AR carregada.");

  });

  // INICIALIZAÇÃO
  restartButton.disabled = true;

  updateStatus("A iniciar a câmara...");

  animate();

});
