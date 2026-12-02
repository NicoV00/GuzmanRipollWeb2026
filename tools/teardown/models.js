/* Piezas de mano de la sección Tecnología (BodyTite, Morpheus8, INDIBA).
   Modelos conceptuales: proporciones estimadas de fotos de producto, sin planos del fabricante
   (ver evidence.md). Unidades en mm; el eje largo de cada pieza va sobre X y la punta de
   trabajo mira a +X. Corre en Node (require) y en el worker del visor (self.DrawingModels). */
(function (root) {
  const G = root.TechnicalGeometry || require('./assets/geometry.js');
  const P = root.TechnicalProjection || require('./assets/projection.js');
  const CAMERA = {azimuth: -58, elevation: 24, roll: 0};

  const rod = (p, x0, x1, r) => G.lathe(p, [[x0, 0], [x0, r], [x1, r], [x1, 0]]);

  // Mango común: cuerpo torneado con cintura de agarre y dos anillos de detalle
  function grip(p, x0, x1, r) {
    const L = x1 - x0;
    G.lathe(p, [[x0, 0], [x0, r * 0.82], [x0 + L * 0.06, r], [x0 + L * 0.38, r * 0.9], [x0 + L * 0.7, r * 0.9], [x0 + L * 0.94, r], [x1, r * 0.96], [x1, 0]], {creaseAngle: 30});
    G.ring(p, x0 + L * 0.3, r * 0.925, {role: 'detail'});
    G.ring(p, x0 + L * 0.78, r * 0.925, {role: 'detail'});
  }

  function strainRelief(p, x0, x1, r0, r1) {
    G.lathe(p, [[x0, 0], [x0, r0], [x1, r1], [x1, 0]]);
    for (let i = 1; i < 5; i++) G.ring(p, x0 + (x1 - x0) * i / 5, r0 + (r1 - r0) * i / 5 + 0.02, {role: 'detail'});
  }

  /* ── Morpheus8: punta descartable con matriz de 24 microagujas ── */
  function morpheus(options) {
    const cord = G.part('cord', 'Cable', [-34, 0, 0]);
    rod(cord, -70, -24, 3.2);
    strainRelief(cord, -24, -2, 3.2, 7.5);

    const body = G.part('body', 'Pieza de mano', [0, 0, 0]);
    grip(body, -2, 118, 12);

    const trig = G.part('trigger', 'Gatillo de disparo', [0, 0, 22]);
    G.box(trig, [52, -4, 11.2], [76, 4, 14.4], {radius: 2.5});

    const collar = G.part('collar', 'Anillo de acople', [24, 0, 0]);
    G.lathe(collar, [[118, 0], [118, 11.6], [126, 11.6], [126, 10.6], [128, 10.6], [128, 0]]);

    const tip = G.part('tip', 'Punta descartable', [50, 0, 0]);
    G.lathe(tip, [[128, 0], [128, 10.4], [146, 8], [150, 8], [150, 0]], {creaseAngle: 30});
    G.box(tip, [150, -5.2, -5.2], [152, 5.2, 5.2]);

    const needles = G.part('needles', 'Microagujas RF (24)', [78, 0, 0]);
    const plate = G.piece();
    G.box(plate, [152.4, -4.6, -4.6], [153.6, 4.6, 4.6]);
    G.merge(needles, plate);
    const cols = [-3.15, -1.05, 1.05, 3.15], rows = [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5];
    for (const z of cols) for (const y of rows) {
      const n = G.piece();
      G.lathe(n, [[0, 0], [0, 0.32], [3.4, 0.22], [4.6, 0], ], {segments: 12});
      G.transform(n, {origin: [153.5, y * 0.92, z]});
      G.merge(needles, n);
    }
    return P.render([cord, body, trig, collar, tip, needles], {...options, camera: CAMERA});
  }

  /* ── BodyTite: cánula interna + electrodo externo que corre sobre la piel ── */
  function bodytite(options) {
    const cord = G.part('cord', 'Cable', [-30, 0, 0]);
    rod(cord, -64, -22, 3.2);
    strainRelief(cord, -22, -2, 3.2, 8);

    const body = G.part('body', 'Pieza de mano', [0, 0, 0]);
    grip(body, -2, 96, 13);

    const nose = G.part('nose', 'Conector de cánula', [18, 0, 0]);
    G.lathe(nose, [[96, 0], [96, 11], [108, 6], [112, 3], [112, 0]], {creaseAngle: 30});

    const cannula = G.part('cannula', 'Cánula interna RF', [44, 0, 0]);
    rod(cannula, 112, 236, 1.6);
    G.lathe(cannula, [[236, 0], [236, 1.6], [240, 1.4], [242, 0]], {creaseAngle: 30});
    G.ring(cannula, 228, 1.62, {role: 'detail'});

    const arm = G.part('arm', 'Brazo del electrodo', [0, 0, 26]);
    G.box(arm, [70, -5, 13.5], [206, 5, 18]);
    G.box(arm, [70, -5, 9], [82, 5, 13.6]);

    const pad = G.part('pad', 'Electrodo externo', [0, 0, 46]);
    G.lathe(pad, [[0, 0], [0, 12], [3, 12], [4.2, 10.6], [4.2, 0]], {axis: [0, 0, 1], at: [212, 0, 14]});
    G.lathe(pad, [[0, 0], [0, 7], [12, 7], [12, 0]], {axis: [0, 0, 1], at: [212, 0, 18.2]});

    return P.render([cord, body, nose, cannula, arm, pad], {...options, camera: CAMERA});
  }

  /* ── INDIBA: cabezal con electrodo capacitivo/resistivo intercambiable ── */
  function indiba(options) {
    const cord = G.part('cord', 'Cable', [-30, 0, 0]);
    rod(cord, -66, -22, 3.2);
    strainRelief(cord, -22, -2, 3.2, 8);

    const body = G.part('body', 'Pieza de mano', [0, 0, 0]);
    grip(body, -2, 104, 14);

    const head = G.part('head', 'Cabezal', [22, 0, 0]);
    G.lathe(head, [[104, 0], [104, 13.4], [116, 18], [126, 30], [130, 30], [130, 0]], {creaseAngle: 30});

    const disc = G.part('dielectric', 'Capa dieléctrica', [42, 0, 0]);
    G.lathe(disc, [[130.4, 0], [130.4, 28.6], [132.4, 28.6], [132.4, 0]]);

    const electrode = G.part('electrode', 'Electrodo 448 kHz', [62, 0, 0]);
    G.lathe(electrode, [[132.8, 0], [132.8, 27.4], [135.4, 27.4], [137.2, 24], [137.6, 0]], {creaseAngle: 30});
    G.ring(electrode, 137.25, 16, {role: 'detail'});
    G.ring(electrode, 137.42, 8, {role: 'detail'});

    return P.render([cord, body, head, disc, electrode], {...options, camera: CAMERA});
  }

  const models = {bodytite, morpheus, indiba};
  root.DrawingModels = Object.assign(root.DrawingModels || {}, models);
  if (typeof module !== 'undefined' && module.exports) module.exports = {models, CAMERA};
})(globalThis);
