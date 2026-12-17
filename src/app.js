(() => {
    "use strict";

    document.addEventListener("DOMContentLoaded", () => {

        // ELEMENTOS
        const scene = document.querySelector("#ar-scene");
        const marker = document.querySelector("#hiro-marker");
        const model = document.querySelector("#salmon-model");

        const statusText = document.querySelector("#status");
        const statusDot = document.querySelector("#status-indicator");

        const instructionText =
            document.querySelector("#instruction-text");

        const animationButton =
            document.querySelector("#animation-button");

        const buttonText =
            document.querySelector("#button-text");

        const buttonIcon =
            document.querySelector("#button-icon");


        // ESTADO DA EXPERIÊNCIA
        const state = {
            cameraReady: false,
            markerVisible: false,
            modelLoaded: false,
            modelError: false,
            animationPlaying: false,
            animationAvailable: false
        };


        // ATUALIZAR ESTADO VISUAL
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


        // ATUALIZAR BOTÃO
        function setButton(label, icon = "▶", disabled = true) {

            buttonText.textContent = label;
            buttonIcon.textContent = icon;

            animationButton.disabled = disabled;
        }


        // PARAR ANIMAÇÃO
        function stopAnimation() {

            model.removeAttribute("animation-mixer");

            state.animationPlaying = false;
        }


        // ATUALIZAR INTERFACE
        function syncInterface() {

            const canShowModel =
                state.markerVisible &&
                state.modelLoaded &&
                !state.modelError;

            model.setAttribute("visible", canShowModel);


            if (state.modelError) {

                setStatus(
                    "Não foi possível carregar o modelo 3D.",
                    "error"
                );

                instructionText.textContent =
                    "Confirma se o ficheiro salmao.glb existe.";

                setButton("Modelo indisponível", "!", true);

                return;
            }


            if (!state.cameraReady) {

                setStatus("A aguardar acesso à câmara...");

                instructionText.textContent =
                    "Aceita a permissão de utilização da câmara.";

                setButton("A aguardar câmara", "...", true);

                return;
            }


            if (!state.markerVisible) {

                setStatus(
                    "Câmara ativa — à procura do HIRO",
                    "ready"
                );

                instructionText.textContent =
                    "Aponta a câmara para o marcador HIRO.";

                setButton("À espera do marcador", "⌖", true);

                return;
            }


            if (!state.modelLoaded) {

                setStatus("Marcador reconhecido — a carregar o salmão...");

                instructionText.textContent =
                    "Aguarda pelo carregamento do modelo 3D.";

                setButton("A carregar modelo...", "...", true);

                return;
            }


            setStatus(
                "Salmão detetado em realidade aumentada",
                "ready"
            );


            if (!state.animationAvailable) {

                instructionText.textContent =
                    "O modelo está visível, mas não contém animações.";

                setButton("Modelo apresentado", "✓", true);

                return;
            }


            instructionText.textContent =
                "Carrega no botão para reproduzir a animação.";


            if (state.animationPlaying) {

                setButton("Reiniciar animação", "↻", false);

            } else {

                setButton("Reproduzir animação", "▶", false);

            }

        }


        // CÂMARA INICIALIZADA
        function onCameraReady() {

            state.cameraReady = true;

            syncInterface();
        }


        // ERRO DA CÂMARA
        function onCameraError(event) {

            state.cameraReady = false;

            setStatus("Erro ao iniciar a câmara.", "error");

            instructionText.textContent =
                "Verifica as permissões da câmara e o HTTPS.";

            setButton("Câmara indisponível", "!", true);

            console.error(
                "Erro da câmara:",
                event.detail || event
            );
        }


        // EVENTOS DA CÂMARA
        [window, document, scene].forEach(target => {

            target.addEventListener(
                "camera-init",
                onCameraReady
            );

            target.addEventListener(
                "camera-error",
                onCameraError
            );

        });


        // MODELO 3D CARREGADO
        model.addEventListener("model-loaded", event => {

            state.modelLoaded = true;

            state.modelError = false;

            const loadedObject =
                event.detail && event.detail.model;

            const clips =
                loadedObject &&
                Array.isArray(loadedObject.animations)
                    ? loadedObject.animations
                    : [];

            state.animationAvailable = clips.length > 0;

            console.log("Modelo carregado!");

            console.log(
                "Animações disponíveis:",
                clips.map(clip => clip.name)
            );

            syncInterface();
        });


        // ERRO NO MODELO
        model.addEventListener("model-error", event => {

            state.modelLoaded = false;

            state.modelError = true;

            console.error(
                "Erro ao carregar salmao.glb:",
                event.detail || event
            );

            syncInterface();
        });


        // MARCADOR DETETADO
        marker.addEventListener("markerFound", () => {

            console.log("Marcador HIRO encontrado!");

            state.markerVisible = true;

            syncInterface();
        });


        // MARCADOR PERDIDO
        marker.addEventListener("markerLost", () => {

            console.log("Marcador perdido.");

            state.markerVisible = false;

            stopAnimation();

            syncInterface();
        });


        // BOTÃO DE ANIMAÇÃO
        animationButton.addEventListener("click", () => {

            if (
                !state.cameraReady ||
                !state.markerVisible ||
                !state.modelLoaded
            ) {
                syncInterface();
                return;
            }

            if (!state.animationAvailable) {
                return;
            }

            stopAnimation();

            model.setAttribute("animation-mixer", {
                clip: "*",
                loop: "repeat",
                timeScale: 1,
                clampWhenFinished: false
            });

            state.animationPlaying = true;

            syncInterface();
        });


        // CENA CARREGADA
        scene.addEventListener("loaded", () => {

            console.log("Cena A-Frame carregada.");

            syncInterface();
        });


        // INICIALIZAÇÃO
        setButton("A preparar...", "...", true);

        setStatus("A preparar a experiência...");

        syncInterface();

    });

})();
