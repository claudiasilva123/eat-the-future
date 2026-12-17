(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {

    const scene = document.querySelector("#ar-scene");
    const marker = document.querySelector("#hiro-marker");
    const model = document.querySelector("#salmon-model");

    const statusText = document.querySelector("#status");
    const statusDot = document.querySelector("#status-indicator");
    const instructionText = document.querySelector("#instruction-text");

    const state = {
      cameraReady: false,
      markerVisible: false,
      modelLoaded: false,
      modelError: false
    };

    function setStatus(message, type = "waiting") {
      statusText.textContent = message;
      statusDot.className = "status-dot";

      if (type === "ready") {
        statusDot.classList.add("is-ready");
      }

      if (type === "error") {
        statusDot.classList.add("is-error");
      }
    }

    function updateInterface() {

      const showModel =
        state.cameraReady &&
        state.markerVisible &&
        state.modelLoaded &&
        !state.modelError;

      model.setAttribute("visible", showModel);

      if (state.modelError) {
        setStatus("Erro ao carregar o modelo 3D.", "error");

        instructionText.textContent =
          "Verifica se salmao.glb está na pasta assets/models.";

        return;
      }

      if (!state.cameraReady) {
        setStatus("A aguardar acesso à câmara...");

        instructionText.textContent =
          "Permite o acesso à câmara no navegador. A página tem de estar em HTTPS.";

        return;
      }

      if (!state.markerVisible) {
        setStatus("Câmara ativa — à procura do HIRO", "ready");

        instructionText.textContent =
          "Aponta a câmara para o marcador HIRO e mantém-no visível.";

        return;
      }

      if (!state.modelLoaded) {
        setStatus("Marcador reconhecido — a carregar o salmão...");

        instructionText.textContent =
          "O marcador foi encontrado. Aguarda pelo carregamento do modelo.";

        return;
      }

      setStatus("Salmão apresentado em realidade aumentada", "ready");

      instructionText.textContent =
        "Mantém o marcador HIRO dentro do enquadramento para visualizar o modelo.";
    }

    // CÂMARA INICIALIZADA
    function onCameraReady() {
      state.cameraReady = true;
      updateInterface();
    }

    // ERRO DA CÂMARA
    function onCameraError(event) {
      state.cameraReady = false;

      setStatus("Não foi possível iniciar a câmara.", "error");

      instructionText.textContent =
        "Confirma as permissões da câmara e abre o site através de HTTPS.";

      console.error("Erro da câmara:", event.detail || event);

      updateInterface();
    }

    [window, document, scene].forEach((target) => {
      target.addEventListener("camera-init", onCameraReady);
      target.addEventListener("camera-error", onCameraError);
    });

    // MODELO CARREGADO
    model.addEventListener("model-loaded", (event) => {

      state.modelLoaded = true;
      state.modelError = false;

      const root = event.detail && event.detail.model;

      // Preservar materiais e texturas originais
      if (root && window.THREE) {

        root.traverse((object) => {

          if (!object.isMesh || !object.material) return;

          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach((material) => {

            if (material.map) {

              if (THREE.SRGBColorSpace) {
                material.map.colorSpace = THREE.SRGBColorSpace;
              } else if (THREE.sRGBEncoding) {
                material.map.encoding = THREE.sRGBEncoding;
              }

              material.map.needsUpdate = true;
            }

            // Não substituir o material original
            material.needsUpdate = true;
          });
        });
      }

      console.info("Modelo GLB carregado com sucesso.");

      updateInterface();
    });

    // ERRO NO MODELO
    model.addEventListener("model-error", (event) => {

      state.modelLoaded = false;
      state.modelError = true;

      console.error(
        "Erro ao carregar o GLB:",
        event.detail || event
      );

      updateInterface();
    });

    // MARCADOR DETETADO
    marker.addEventListener("markerFound", () => {

      state.markerVisible = true;

      console.info("Marcador HIRO detetado.");

      updateInterface();
    });

    // MARCADOR PERDIDO
    marker.addEventListener("markerLost", () => {

      state.markerVisible = false;

      updateInterface();
    });

    scene.addEventListener("loaded", () => {

      console.info("Cena A-Frame carregada.");

      updateInterface();
    });

    updateInterface();

  });
})();
