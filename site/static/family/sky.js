(() => {
  const sky = document.querySelector('.sky');
  const ctx = sky.getContext('2d');
  if (!ctx) return;

  // Match the background's coordinate system, including the shorter mobile crop.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let width, height, timer, start;

  function dot(x, y, colour, w = 1, h = 1) {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function star(t) {
    const x = width * (.85 - .19 * t);
    const y = height * (.12 + .22 * t);
    const fade = Math.min(1, t * 6, (1 - t) * 4);
    for (let i = 0; i < width * .072; i++) {
      ctx.globalAlpha = fade * (1 - i / (width * .072)) ** 2;
      dot(x + i, y - i * height / width * .22 / .19, '#d6ecff');
    }
    ctx.globalAlpha = fade;
    dot(x - 1, y, '#fff5da', 3);
    dot(x, y - 1, '#fff5da', 1, 3);
  }

  const feathers = ['#141525', '#523743', '#a96946', '#eed3a0', '#ffb44d', '#fff2d3'];
  const face = [
    '..1.........1..',
    '..12111111121..',
    '.1122222222211.',
    '.1255552555521.',
    '.1550055500551.',
    '.1505005050051.',
    '.1500004000051.',
    '.1550054500551.',
    '..12333533321..'
  ];
  const breast = [
    '.1123333333211.',
    '.1213323233121.',
    '.1212333332121.',
    '.1121323231211.',
    '..11223332211..',
    '...111111111...',
    '....44...44....'
  ];

  function wings(x, y, t, spread) {
    // A long glide between the approach and the braking wingbeats.
    const lift = (t > 1 && t < 2.7 ? .22 : Math.sin(t * 8)) * spread;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 17 * spread; i++) {
        const u = i / (17 * spread);
        const edge = y - 10 - Math.sin(u * Math.PI) * 3 - lift * i * .62;
        const length = Math.round(8 - 6 * u ** 3) - (i > 9 ? i % 3 : 0);
        const column = x + side * (5 + i);
        dot(column, edge, feathers[1], 1, length);
        dot(column, edge, feathers[2], 1, Math.ceil(length * .45));
        if (i % 3 === 0) dot(column, edge + 1, feathers[3]);
      }
    }
  }

  function owl(t) {
    // The branch runs through (154, 331) in the 1254 x 627 night scene.
    const landing = t < 3.6;
    const away = landing ? (1 - t / 3.6) ** 1.6 : Math.max(0, (t - 16) / 3) ** 1.3;
    const x = Math.round(width * (154 / 1254 + (landing ? .23 : -.18) * away));
    const y = Math.round(height * (331 / 627 - .19 * Math.sin(away * Math.PI * .82)));
    ctx.globalAlpha = Math.min(1, t / 1.2);
    if (away > 0) wings(x, y, t, Math.min(1, Math.abs(landing ? 3.6 - t : t - 16) * 3));
    const blink = t > 9 && t < 9.2;
    [...face, ...breast].forEach((row, j) => [...row].forEach((pixel, i) => {
      if (pixel === '.' || (j === 15 && away > .02)) return;
      const eye = (i >= 3 && i <= 6) || (i >= 8 && i <= 11);
      const colour = blink && eye && j >= 4 && j <= 7 ? (j === 6 ? 0 : 5) : Number(pixel);
      dot(x + i - 7, y + j - 16, feathers[colour]);
    }));
  }

  function flock(t) {
    ctx.globalAlpha = .76;
    for (let i = 0; i < 17; i++) {
      const phase = i * 2.4;
      const spread = .04 + .045 * ((i * 7) % 17) / 16;
      const x = width * (1.12 - 1.24 * t + spread * Math.cos(phase) + .022 * Math.sin(t * 8 + i));
      const y = height * (.475 + .06 * Math.sin(9 * t + .4 * Math.cos(phase))
        + spread * .5 * Math.sin(phase) + .015 * Math.sin(t * 17 + phase));
      const flap = Math.round(Math.sin(160 * t + phase));
      const ink = '#233553';
      dot(x - 1, y, ink, 3);
      for (const side of [-1, 1]) {
        dot(x + 2 * side, y + flap, ink);
        dot(x + 3 * side, y + 2 * flap, ink);
      }
    }
  }

  // The trees are painted into the background. Sample the day half once per
  // size, keeping the bright blue sky and excluding darker branch pixels.
  const landscape = new Image();
  const openSky = document.createElement('canvas');
  function mapSky() {
    if (!landscape.naturalWidth || !width || !height) return;
    openSky.width = width;
    openSky.height = height;
    const mask = openSky.getContext('2d');
    mask.drawImage(landscape, 0, 0, width, height * 2);
    const pixels = mask.getImageData(0, 0, width, height);
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i + 3] = pixels.data[i + 2] > 238 ? 255 : 0;
    }
    mask.putImageData(pixels, 0, 0);
  }
  landscape.onload = mapSky;
  landscape.src = new URL('home.png', document.currentScript.src);

  function jet(t) {
    const x = Math.round(width * (1.34 * t - .04));
    const y = Math.round(height * (.402 - .064 * t));
    for (let i = 0; i < width * .25; i++) {
      const trail = y + i * height / width * .064 / 1.34;
      ctx.globalAlpha = .84 * (1 - i / (width * .25)) ** 2;
      dot(x - i - 5, trail - 1, '#fff');
      dot(x - i - 5, trail + 1, '#fff');
    }
    ctx.globalAlpha = .94;
    dot(x - 7, y, '#758fa9', 15);
    dot(x - 7, y - 1, '#fff', 14);
    dot(x - 7, y - 3, '#fff', 2, 5);
    for (let i = 1; i <= 5; i++) {
      dot(x + 1 - i, y - i, '#fff', 2);
      dot(x + 1 - i, y + i, '#e4edf6', 2);
    }
  }

  function maskBranches() {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(openSky, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }

  // Times in seconds. Leave quiet gaps between passes.
  const night = [[2, 1.1, star], [6, 19, owl], [31, 1.1, star]];
  const day = [[2, 8, flock], [14, 21, jet], [39, 8, flock]];
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const events = root.classList.contains('light') ? day : night;
    const time = ((performance.now() - start) / 1000) % 55;
    let wait = 55 - time;
    for (const [at, duration, paint] of events) {
      if (time < at) {
        wait = at - time;
        break;
      }
      if (time < at + duration) {
        const elapsed = time - at;
        if (events === night || landscape.naturalWidth) {
          paint(paint === owl ? elapsed : elapsed / duration);
          if (events === day) maskBranches();
        }
        wait = paint === owl && elapsed >= 3.6 && elapsed < 16 ? .1 : .04;
        break;
      }
    }
    timer = setTimeout(draw, wait * 1000);
  }

  function reset() {
    clearTimeout(timer);
    const scale = Math.min(2.5, Math.max(1, sky.clientWidth / 640));
    const w = Math.round(sky.clientWidth / scale);
    const h = Math.round(sky.clientHeight / scale);
    if (w !== width || h !== height) {
      width = sky.width = w;
      height = sky.height = h;
      mapSky();
    }
    ctx.clearRect(0, 0, width, height);
    start = performance.now();
    if (!document.hidden && !reduced.matches) draw();
  }
  new ResizeObserver(reset).observe(sky);
  new MutationObserver(reset).observe(root, {attributes:true, attributeFilter:['class']});
  reduced.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
})();
