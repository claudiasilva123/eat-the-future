document.addEventListener('DOMContentLoaded', () => {

  const statusText = document.querySelector('#status');
  const statusIndicator = document.querySelector('#status-indicator');

  const instructionText = document.querySelector('#instruction-text');

  const restartButton = document.querySelector('#restart');
  const buttonText = document.querySelector('#button-text');
  const buttonIcon = document.querySelector('#button-icon');

  const panelTitle = document.querySelector('#panel-title');
  const panelDescription = document.querySelector('#panel-description');

  const marker = document.querySelector('#arMarker');
  const salmon = document.querySelector('#salmonGlb');
  const scene = document.querySelector('a-scene');


  let cameraReady = false;
  let markerVisible = false;
  let modelLoaded = false;
  let animationPlaying = false;

  let animationNames = [];


  // STATUS

  function setStatus(message, state = 'waiting') {

    statusText.textContent = message;

    statusIndicator.className = `status-dot ${state}`;

  }


  // BUTTON

  function setButton(label, icon = '▶', disabled = false) {

    buttonText.textContent = label;

    buttonIcon.textContent = icon;

    restartButton.disabled = disabled;

  }


  // INTERFACE

  function refreshInterface() {

    if (!markerVisible) {

      salmon.setAttribute('visible', false);

      setButton('À espera do marcador', '◎', true);

      panelTitle.textContent = 'Descobre o salmão';

      panelDescription.textContent =
        'Alinha o marcador com a câmara para começar.';

      return;

    }


    if (!modelLoaded) {

      setStatus('A carregar modelo 3D...', 'loading');

      instructionText.textContent =
        'O marcador foi reconhecido. A preparar o modelo 3D.';

      setButton('A carregar experiência', '…', true);

      return;

    }


    salmon.setAttribute('visible', true);

    setStatus('Marcador HIRO reconhecido', 'ready');

    instructionText.textContent =
      'Mantém o marcador visível para explorar o modelo.';

    panelTitle.textContent = 'O futuro está aqui';

    panelDescription.textContent =
      `${animationNames.length} camadas 3D prontas para explorar.`;

    setButton(
      animationPlaying
        ? 'Animação em reprodução'
        : 'Reproduzir animação',
      animationPlaying ? 'Ⅱ' : '▶',
      false
    );

  }


  // CAMERA EVENTS

  window.addEventListener('camera-init', () => {

    cameraReady = true;

    setStatus('Câmara ativa · procura o marcador', 'ready');

    instructionText.textContent =
      'Aponta a câmara para o marcador HIRO.';

  });


  window.addEventListener('camera-error', (event) => {

    cameraReady = false;

    setStatus('Não foi possível iniciar a câmara', 'error');

    instructionText.textContent =
      'Verifica as permissões da câmara e abre o site através de HTTPS.';

    console.error('AR camera error:', event.detail || event);

  });


  // MODEL LOADED

  salmon.addEventListener('model-loaded', (event) => {

    modelLoaded = true;

    const model = event.detail.model;

    animationNames = model?.animations?.map(
      clip => clip.name
    ) || [];


    // Esconder objeto auxiliar Cube

    model.traverse((object) => {

      const name = (object.name || '').toLowerCase();

      if (
        name === 'cube' ||
        name.includes('cube.001')
      ) {

        object.visible = false;

      }

    });


    console.info(
      'Modelo GLB carregado.',
      'Animações:',
      animationNames
    );

    refreshInterface();

  });


  // MODEL ERROR

  salmon.addEventListener('model-error', (event) => {

    modelLoaded = false;

    setStatus('Erro ao carregar o modelo 3D', 'error');

    instructionText.textContent =
      'Não foi possível carregar salmao.glb. Confirma se o ficheiro existe no projeto.';

    setButton('Modelo indisponível', '!', true);

    console.error(
      'GLB loading error:',
      event.detail || event
    );

  });


  // MARKER FOUND

  marker.addEventListener('markerFound', () => {

    markerVisible = true;

    refreshInterface();

  });


  // MARKER LOST

  marker.addEventListener('markerLost', () => {

    markerVisible = false;

    animationPlaying = false;

    salmon.removeAttribute('animation-mixer');

    salmon.setAttribute('visible', false);

    setStatus('Marcador não detetado', 'waiting');

    instructionText.textContent =
      'Volta a apontar a câmara para o marcador HIRO.';

    refreshInterface();

  });


  // START ANIMATION

  function startAnimation() {

    if (!cameraReady) {

      setStatus('A câmara ainda não está pronta', 'error');

      instructionText.textContent =
        'Aguarda pela ativação da câmara e confirma as permissões.';

      return;

    }


    if (!markerVisible) {

      setStatus('Marcador HIRO não encontrado', 'waiting');

      instructionText.textContent =
        'Coloca o marcador HIRO dentro da imagem da câmara.';

      return;

    }


    if (!modelLoaded) return;


    salmon.setAttribute('visible', true);

    salmon.removeAttribute('animation-mixer');


    if (animationNames.length) {

      // Reproduzir todas as animações do GLB

      salmon.setAttribute('animation-mixer', {

        clip: '*',

        loop: 'repeat',

        timeScale: 1,

        clampWhenFinished: false,

        crossFadeDuration: 0

      });


      animationPlaying = true;

      setStatus(
        `A reproduzir ${animationNames.length} animações`,
        'ready'
      );

      instructionText.textContent =
        'As camadas do salmão estão em movimento.';

      setButton(
        'Reproduzir novamente',
        '↻',
        false
      );

      panelDescription.textContent =
        'Animação das camadas em reprodução.';

    } else {

      animationPlaying = false;

      setStatus(
        'Modelo apresentado · sem clips de animação',
        'ready'
      );

      instructionText.textContent =
        'O modelo está visível, mas não contém animações detetáveis.';

      setButton(
        'Sem animação disponível',
        '✓',
        true
      );

    }

  }


  // BUTTON EVENT

  restartButton.addEventListener(
    'click',
    startAnimation
  );


  // SCENE LOADED

  scene.addEventListener('loaded', () => {

    console.info('A-Frame scene loaded');

  });


  // INITIAL STATE

  setStatus('A iniciar a câmara...', 'loading');

  setButton(
    'À espera do marcador',
    '◎',
    true
  );


  // HTTPS CHECK

  if (!window.isSecureContext) {

    setStatus(
      'É necessária uma ligação segura',
      'error'
    );

    instructionText.textContent =
      'Abre esta experiência através de HTTPS para permitir o acesso à câmara.';

  }

});
