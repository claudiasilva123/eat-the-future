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

  // ESTADOS
  let cameraReady = false;
  let markerVisible = false;
  let modelLoaded = false;
  let modelError = false;
  let animationPlaying = false;

  // ANIMAÇÕES DO GLB
  let animationClips = [];
  let selectedClip = null;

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

  // CÂMARA INICIADA
  window.addEventListener("camera-init", () => {

    cameraReady = true;

    updateStatus("Câmara ativa", "active");

    instructionText.textContent =
      "Aponta a câmara para o marcador HIRO.";

    console.log("Câmara iniciada.");

  });

  // ERRO DA CÂMARA
  window.addEventListener("camera-error", (event) => {

    cameraReady = false;

    updateStatus("Erro ao iniciar a câmara", "error");

    instructionText.textContent =
      "Verifica as permissões da câmara.";

    console.error("Erro na câmara:", event.detail);

  });

  // MODELO GLB CARREGADO
  salmon.addEventListener("model-loaded", (event) => {

    modelLoaded = true;
    modelError = false;

    salmon.setAttribute("visible", false);

    placeholder.setAttribute("visible", false);

    // OBTER ANIMAÇÕES DO MODELO
    const model =
      event.detail.model || salmon.getObject3D("mesh");

    animationClips = model && model.animations
      ? model.animations
      : [];

    console.log(
      "Modelo carregado:",
      model
    );

    console.log(
      "Animações encontradas:",
      animationClips.map(clip => clip.name)
    );

    if (animationClips.length > 0) {

      selectedClip = animationClips[0].name;

      updateStatus(
        `${animationClips.length} animação(ões) encontrada(s)`,
        "active"
      );

      instructionText.textContent =
        "Modelo preparado. Procura o marcador HIRO.";

    } else {

      selectedClip = null;

      updateStatus(
        "Modelo carregado sem animações",
        "active"
      );

      instructionText.textContent =
        "O modelo está pronto para ser apresentado.";

    }

  });

  // ERRO NO MODELO
  salmon.addEventListener("model-error", (event) => {

    modelLoaded = false;
    modelError = true;

    console.error("Erro no GLB:", event.detail);

    updateStatus("Erro ao carregar salmao.glb", "error");

    instructionText.textContent =
      "Verifica o ficheiro do modelo 3D.";

  });

  // MARCADOR ENCONTRADO
  marker.addEventListener("markerFound", () => {

    markerVisible = true;

    restartButton.disabled = false;

    buttonText.textContent = animationPlaying
      ? "Animação em curso"
      : "Iniciar animação";

    updateStatus(
      "Marcador HIRO reconhecido",
      "active"
    );

    instructionText.textContent =
      "Marcador reconhecido. Podes iniciar a animação.";

  });

  // MARCADOR PERDIDO
  marker.addEventListener("markerLost", () => {

    markerVisible = false;
    animationPlaying = false;

    restartButton.disabled = true;

    salmon.setAttribute("visible", false);
    placeholder.setAttribute("visible", false);

    // PARAR ANIMAÇÃO
    salmon.removeAttribute("animation-mixer");

    buttonText.textContent = "A aguardar marcador";

    updateStatus("Marcador perdido");

    instructionText.textContent =
      "Aponta novamente para o marcador HIRO.";

  });

  // PARAR ANIMAÇÃO
  function stopAnimation() {

    salmon.removeAttribute("animation-mixer");

    animationPlaying = false;

  }

  // INICIAR ANIMAÇÃO
  function startAnimation() {

    if (!cameraReady) {

      updateStatus(
        "Câmara ainda não está pronta",
        "error"
      );

      return;

    }

    if (!markerVisible) {

      updateStatus(
        "Marcador HIRO não encontrado",
        "error"
      );

      return;

    }

    if (!modelLoaded) {

      updateStatus(
        "A carregar o modelo 3D...",
        "normal"
      );

      return;

    }

    // MOSTRAR SALMÃO
    salmon.setAttribute("visible", true);

    placeholder.setAttribute("visible", false);

    // SEM ANIMAÇÕES NO GLB
    if (!selectedClip) {

      updateStatus(
        "Salmão apresentado. GLB sem animações.",
        "active"
      );

      instructionText.textContent =
        "O modelo está visível, mas não contém animações.";

      buttonText.textContent = "Modelo apresentado";

      animationPlaying = false;

      return;

    }

    // REINICIAR ANIMAÇÃO ANTERIOR
    stopAnimation();

    // CONFIGURAR ANIMATION MIXER
    salmon.setAttribute("animation-mixer", {
      clip: selectedClip,
      loop: "repeat",
      timeScale: 1,
      clampWhenFinished: false,
      crossFadeDuration: 0
    });

    animationPlaying = true;

    buttonText.textContent = "Animação em curso";

    updateStatus(
      "A reproduzir: " + selectedClip,
      "active"
    );

    instructionText.textContent =
      "Animação do salmão em reprodução.";

    console.log(
      "A reproduzir animação:",
      selectedClip
    );

  }

  // BOTÃO DE ANIMAÇÃO
  restartButton.addEventListener(
    "click",
    startAnimation
  );

  // EVENTO: ANIMAÇÃO TERMINADA
  salmon.addEventListener("animation-finished", () => {

    animationPlaying = false;

    buttonText.textContent = "Reproduzir novamente";

    updateStatus(
      "Animação terminada",
      "active"
    );

  });

  // EVENTO: ANIMAÇÃO EM LOOP
  salmon.addEventListener("animation-loop", () => {

    console.log("Animação repetida.");

  });

  // INICIALIZAÇÃO
  restartButton.disabled = true;

  updateStatus("A iniciar a câmara...");

});
