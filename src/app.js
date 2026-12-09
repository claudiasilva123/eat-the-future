(() => {
  const marker = document.querySelector('#arMarker');
  const head = document.querySelector('#printHead');
  const glb = document.querySelector('#salmonGlb');
  const placeholder = document.querySelector('#salmonPlaceholder');
  const status = document.querySelector('#status');
  const restart = document.querySelector('#restart');

  let printing = false;
  let frame = null;
  let markerVisible = false;
  let usingGlb = false;

  // Se o GLB carregar corretamente, usa o modelo do Blender.
  glb.addEventListener('model-loaded', () => {
    usingGlb = true;
    placeholder.setAttribute('visible', 'false');
    glb.setAttribute('visible', 'true');
    glb.setAttribute('scale', '0 0 0');
  });

  glb.addEventListener('model-error', () => {
    console.warn('Não foi possível carregar salmao.glb. A usar o modelo provisório.');
    usingGlb = false;
  });

  marker.addEventListener('markerFound', () => {
    markerVisible = true;
    status.textContent = printing ? 'A imprimir o filete de salmão…' : 'Marcador reconhecido — pronto!';
    if (!printing) startPrint();
  });

  marker.addEventListener('markerLost', () => {
    markerVisible = false;
    status.textContent = 'Marcador fora de vista. Aponte novamente para o marcador.';
  });

  function setSalmonScale(value) {
    const s = `${value} ${value} ${value}`;
    (usingGlb ? glb : placeholder).setAttribute('scale', s);
  }

  function startPrint() {
    if (printing) return;
    printing = true;
    cancelAnimationFrame(frame);
    setSalmonScale(0);
    head.setAttribute('position', '-0.42 1.20 0');
    status.textContent = 'A imprimir o filete de salmão…';

    const duration = 8000;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      // Crescimento progressivo e ligeiro movimento de varrimento do cabeçote.
      const eased = t * t * (3 - 2 * t);
      setSalmonScale(0.001 + eased * 0.62);
      const x = -0.42 + (t * 0.84);
      head.setAttribute('position', `${x} ${1.20 - (eased * 0.30)} 0`);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        printing = false;
        status.textContent = 'Impressão concluída! Filete de salmão pronto.';
      }
    };
    frame = requestAnimationFrame(tick);
  }

  restart.addEventListener('click', () => {
    if (!markerVisible) {
      status.textContent = 'Aponte primeiro a câmara para o marcador Hiro.';
      return;
    }
    printing = false;
    cancelAnimationFrame(frame);
    startPrint();
  });

  window.addEventListener('load', () => {
    status.textContent = 'Permita o acesso à câmara e aponte para o marcador Hiro.';
  });
})();
