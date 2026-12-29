// Cenas originais, quatro de tema e as restantes por assunto: contorno fino, cores pastel, pessoas a três quartos viradas para a direita.
// Grelha de 340 x 320, chão em y = 298. Cada pessoa é desenhada com a origem nos pés.
const BONECOS = (() => {
  const T = "#3a4238"; // cor do traço
  const p = (d, cor = "none", extra = "") => `<path d="${d}" fill="${cor}" ${extra}/>`;
  const bola = (x, y, r, cor, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}" ${extra}/>`;
  const fino = (d, o = 1) => p(d, "none", `stroke-width="1.7" opacity="${o}"`);
  const sombra = (d, o = 0.13) => p(d, T, `stroke="none" opacity="${o}"`);
  const vara = (d, cor, l) => p(d, "none", `stroke-width="${l + 4.4}"`) + p(d, "none", `stroke="${cor}" stroke-width="${l}"`);

  // --- Membros: pontos [x, y, raio] unidos numa só forma com contorno ---
  function membro(pontos, cor) {
    const formas = pontos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("") +
      pontos.slice(1).map(([x2, y2, r2], i) => {
        const [x1, y1, r1] = pontos[i];
        const c = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / c, ny = (x2 - x1) / c;
        const f = (n) => n.toFixed(1);
        return `<path d="M${f(x1 + nx * r1)} ${f(y1 + ny * r1)}L${f(x2 + nx * r2)} ${f(y2 + ny * r2)}L${f(x2 - nx * r2)} ${f(y2 - ny * r2)}L${f(x1 - nx * r1)} ${f(y1 - ny * r1)}z"/>`;
      }).join("");
    return `<g fill="${T}" stroke-width="4.6">${formas}</g><g fill="${cor}" stroke="none">${formas}</g>`;
  }

  // Braço completo. O de perto nasce dentro do tronco e funde-se com o ombro.
  // O de longe desenha-se antes do tronco, por isso o ombro fica tapado.
  function braco([ox, oy], [cx, cy], [px, py], pele, cor, perto) {
    const t = 0.24, mx = cx + (px - cx) * t, my = cy + (py - cy) * t;
    const a = (Math.atan2(py - cy, px - cx) * 180) / Math.PI;
    return membro([[cx, cy, 6.2], [px, py, 4.7]], pele) +
      membro([[ox, oy, 10], [cx, cy, 8], [mx, my, 7.6]], cor) +
      (perto ? bola(ox, oy, 13.2, cor, 'stroke="none"') : "") +
      `<rect x="-3.6" y="-9.6" width="7.2" height="19.2" rx="2.6" transform="translate(${mx} ${my}) rotate(${a})" fill="${cor}"/>` +
      `<g transform="translate(${cx} ${cy}) rotate(${a})">${fino("M-4-3q4 1 6 5")}</g>`;
  }
  const punho = (x, y, a, pele) => `<g transform="translate(${x} ${y}) rotate(${a})">
    <rect x="-8" y="-7" width="16" height="14.5" rx="5.5" fill="${pele}"/>
    ${fino("M-3.6 1v6M.4 1v6M4.4 1v6")}${p("M-7-3c5-3 9-1 11 2", pele)}</g>`;

  // --- Corpo ---
  const bota = (x, cor) => `
    ${p(`M${x - 9}-26h18l1 10c4 5 9 6 14 8 4 2 5 4 5 8h-39z`, cor)}
    ${sombra(`M${x - 9}-20h6v17h-7z`)}
    ${p(`M${x - 11}-3h41v2c0 2-1 3-3 3h-6v-1h-14v1h-15c-2 0-3-1-3-3z`, T)}
    <rect x="${x - 11}" y="-30" width="22" height="7" rx="2.5" fill="${cor}"/>
    ${fino(`M${x + 5}-19l7-2M${x + 7}-15l7-2M${x + 11}-11l6-2M${x + 19}-4q1-4 5-3`)}`;
  const galocha = (x, cor) => `
    ${p(`M${x - 10}-54h20v36c2 6 8 8 14 10 4 1 5 4 5 8h-39z`, cor)}
    ${sombra(`M${x - 10}-46h6v43h-6z`)}
    ${p(`M${x - 11}-3h41v2c0 2-1 3-3 3h-35c-2 0-3-1-3-3z`, T)}
    ${p(`M${x - 10}-47h20`)}${fino(`M${x - 4}-15q5 3 10 0M${x + 4}-40v14`)}`;
  const calcas = (cor) => `
    ${p("M0-140 5-94c4 24 5 46 6 66h20c-1-42-4-78-12-112z", cor)}${sombra("M0-140 5-94c4 24 5 46 6 66h20c-1-42-4-78-12-112z")}
    ${p("M11-35h20")}${fino("M17-82q6 3 10-1")}
    ${p("M-18-142c-5 30-2 72-3 114H0c1-30 4-58 8-82l11-32z", cor)}
    ${sombra("M-18-142c-5 30-2 72-3 114h6c0-42-3-84 0-114z")}
    ${p("M-21-35H0M5-140c-1 10-6 14-13 13")}${fino("M-14-78q6 4 12 0M-12-73q4 2 8 0M8-110l-7 5M-17-128h6v9h-6")}`;
  const tronco = (cor) => `
    ${p("M-18-139c-3-20-8-42-3-58 3-9 10-13 18-15H9c8 3 12 10 13 20 1 18-2 36-3 53z", cor)}
    ${sombra("M-18-139c-3-20-8-42-3-58l6-9c-2 24-1 46 3 67z")}${fino("M19-150q-7 5-14 3M18-158q-4 3-8 3")}`;
  const pescoco = (pele) => p("M-6-226v15c4 6 12 6 16-1v-12z", pele) + sombra("M-3-217q8 6 13 2v-6h-13z", 0.16);
  const cabeca = (pele) => `
    ${p("M-14-244c0-23 32-23 33-1l1 6 3 7c0 2-2 2-3 2v5c0 8-7 13-15 13-12 0-18-9-19-20z", pele)}
    ${bola(8, -228, 3.6, "#d98a72", 'stroke="none" opacity=".45"')}
    ${bola(6, -239, 1.9, T, 'stroke="none"')}${bola(15.5, -239, 1.7, T, 'stroke="none"')}
    ${fino("M2-245q4-3 8-1M13-246q3-1 5 1")}`;
  const orelha = (pele) => p("M-5-241c-8-4-12 11-3 13 3 0 4-2 4-4", pele) + fino("M-6-237q-4-1-3 4");
  const sorriso = p("M8-222q5 4 10-1") + fino("M7-224v2");

  // --- Cenário ---
  const pessoa = (x, s) => `<g transform="translate(${x} 296)">${s}</g>`;
  const passaro = (x, y) => p(`M${x} ${y}q4-5 7 0q3-5 7 0`, "none", 'stroke-width="2" opacity=".6"');
  const tufo = (x) => p(`M${x} 298l-3-8M${x + 3} 298v-11M${x + 6} 298l4-8`, "none", 'stroke-width="2" opacity=".75"');
  const cena = (fundo, s) => `<svg class="boneco" viewBox="0 0 340 320" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
    <g fill="#fff" stroke="none">${fundo}</g>
    <g stroke="${T}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    ${p("M-400 298H292M300 298h10M318 298H740")}${s}</g></svg>`;
  // Os montes prolongam-se para fora da grelha, para encherem o cartão até às margens.
  const monte = (d, o = 0.38) => {
    const [, e] = d.match(/^M0 298v-(\d+)/), [, f] = d.match(/v(\d+)z$/);
    return `<path d="${d}M-400 ${298 - e}H1V460H-400zM339 ${298 - f}H740V460H339zM0 297H340V460H0z" opacity="${o}"/>`;
  };
  const sol = (x, y) => `<circle cx="${x}" cy="${y}" r="21" opacity=".6"/>`;
  const caixa = (x, l, fruta) => `${fruta}${p(`M${x} 264h${l}l-4 34h${8 - l}z`, "#e2bd8f")}
    ${sombra(`M${x} 264h${l}l-1 6h${2 - l}z`)}${p(`M${x + 2} 276h${l - 4}M${x + 3} 287h${l - 6}M${x + 14} 265l1 33M${x + l - 14} 265l-1 33`)}
    ${fino(`M${x + 22} 270h10M${x + 28} 282h12M${x + 20} 293h8`, 0.6)}`;
  const maca = (x, y, cor = "#e39a84") => `
    ${p(`M${x} ${y - 6}c-4-4-11-1-11 6 0 8 6 12 11 10 5 2 11-2 11-10 0-7-7-10-11-6z`, cor)}
    ${p(`M${x} ${y - 6}q0-5 3-7`)}${p(`M${x + 2} ${y - 9}q5-5 9-1-4 4-9 1z`, "#a9c596", 'stroke-width="1.6"')}${p(`M${x - 6} ${y + 1}q-1-4 2-5`, "none", 'stroke="#fff" opacity=".8"')}`;

  // --- Pomar: colher maçãs debaixo da rede ---
  let rede = "";
  const funda = (x) => 28 + 88 * ((x - 176) / 152) * (1 - (x - 176) / 152);
  for (let x = 186; x < 326; x += 10) rede += `M${x} 28V${funda(x).toFixed(1)}`;
  for (const y of [34, 40, 46]) {
    const d = Math.sqrt(0.25 - (y - 28) / 88) * 152;
    rede += `M${(252 - d).toFixed(1)} ${y}H${(252 + d).toFixed(1)}`;
  }
  const pomar = cena(`${sol(40, 60)}${monte("M0 298v-92c40-34 90-30 140 4 60-40 130-44 200-10v98z")}${monte("M0 298v-52c60-26 110-14 170 6 60-20 110-22 170-4v50z", .35)}`, `
    ${passaro(8, 112)}${passaro(140, 34)}
    ${p("M172 24h9v274h-9zM323 24h9v274h-9z", "#d9b48c")}${sombra("M172 24h3v274h-3zM323 24h3v274h-3z")}${fino("M178 90v20M178 210v24M329 120v22M329 226v14")}
    ${p("M176 28q76 44 152 0z", "#fff", 'opacity=".55" stroke="none"')}${fino(rede, 0.55)}${p("M170 28h164M176 28q76 44 152 0")}
    ${fino("M181 184h142M181 232h142")}
    ${p("M244 298c5-50 4-90-6-140l9-4 6 24 8-28 9 3c-10 50-8 100-1 145z", "#b98d68")}${sombra("M244 298c5-50 4-90-6-140l5-2c10 50 10 92 8 142z")}${fino("M258 200q-3 18 0 34M255 250v20M261 266v16")}
    ${p("M204 148c-16-4-18-28-2-34-6-20 12-34 28-26 8-20 42-20 48 0 20-6 34 12 26 30 14 10 8 32-8 34-4 16-28 20-38 8-14 12-44 8-54-12z", "#bcd3a6")}
    ${sombra("M204 148c-10-3-14-12-12-21 18 18 78 26 116 2-1 12-6 21-12 23-4 16-28 20-38 8-14 12-44 8-54-12z", .1)}
    ${p("M214 104q6-7 13-3M262 90q8-5 14 1M286 124q7 1 9-5M232 154q8 5 14-1")}${fino("M236 96l4 5 4-5M222 128l4 5 4-5M274 146l4 5 4-5M254 118l4 5 4-5M292 112l3 4 4-4")}
    ${maca(214, 124)}${maca(250, 96)}${maca(284, 110)}${maca(242, 142, "#efc08c")}${maca(280, 138)}
    ${vara("M204 296 236 140M226 296 252 140", "#e2bd8f", 3)}${p("M209 272h21M214 248h20M219 224h19M224 200h18M229 176h17", "none", 'stroke-width="3.4"')}
    ${caixa(262, 62, maca(276, 262) + maca(298, 260, "#efc08c") + maca(312, 263) + maca(287, 256))}
    ${pessoa(82, `
      ${braco([12, -192], [32, -154], [47, -124], "#f0c6a6", "#f0e4cd")}
      ${p("M26-92c2-40 46-40 48 0")}${maca(38, -98)}${maca(60, -98, "#efc08c")}${maca(49, -102)}
      ${p("M20-94h60l-7 34c-1 4-3 6-7 6H34c-4 0-6-2-7-6z", "#e2bd8f")}${sombra("M20-94h8l6 40c-4 0-6-2-7-6z")}
      ${p("M22-82h56M25-70h51")}${fino("M34-94l3 40M50-94v40M66-94l-3 40")}${punho(49, -121, 0, "#f0c6a6")}
      ${bota(20, "#b98d68")}${bota(-10, "#b98d68")}${calcas("#9dbccb")}
      ${tronco("#fbf3e4")}
      ${p("M-10-172h28l1 33h-37l1-8c5-4 7-14 7-25z", "#9dbccb")}${p("M-1-160h14v10c0 5-14 5-14 0z", "#b5d0da")}${fino("M-1-156h14M-15-150v7")}
      ${vara("M-8-171-5-210M15-171 12-209", "#9dbccb", 3)}${bola(-8, -170, 2.4, "#f3dda0", 'stroke-width="1.5"')}${bola(15, -170, 2.4, "#f3dda0", 'stroke-width="1.5"')}
      ${pescoco("#f0c6a6")}${p("M-7-213l8 8 9-7 4 6-9 7-4-4-7 5-5-10z", "#fbf3e4")}
      ${cabeca("#f0c6a6")}${sorriso}
      ${p("M-14-246c-1 9 0 14 2 20 7-3 10-12 10-22z", "#a8705a")}
      ${p("M-13-238c-12 2-20 16-18 30 2 10-2 14-6 18 14 2 22-8 22-22 0-8 4-16 4-22z", "#a8705a")}${fino("M-16-230q-9 10-8 26M-29-206l12 3")}${orelha("#f0c6a6")}
      ${p("M-16-252c-1-20 4-27 18-27s20 7 20 26z", "#f3dda0")}${p("M-16-259q19 6 38-1v7q-19 6-38 0z", "#e39a84")}${fino("M-9-271q10-4 22 0M-11-265h7M6-266h10")}
      ${p("M-37-251c12-6 24 0 40 0s28-6 40 1c-8 10-66 10-80-1z", "#f3dda0")}${fino("M-26-248q10 3 20 3M16-245q10 0 18-3")}
      ${braco([-5, -193], [32, -171], [60, -204], "#f0c6a6", "#fbf3e4", true)}
      ${maca(68, -221)}${punho(64, -209, 30, "#f0c6a6")}`)}
    ${tufo(24)}${tufo(148)}`);

  // --- Horta: cavar com a enxada ---
  const couve = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})">
    ${p("M-6 0c-24 2-36-14-28-28-6-14 8-24 18-18 6-10 26-10 32 0 12-6 24 6 18 18 8 14-4 30-28 28z", "#a9c596")}
    ${p("M-18-2c-10-16-2-34 18-34s28 18 18 34q-18 6-36 0z", "#cfe0bd")}
    ${p("M0-2v-28M0-12l-9-8M0-16l9-8")}${fino("M-27-26q-2-6 3-10M27-26q2-6-3-10M-24-10q-6-2-6-8M24-10q6-2 6-8")}</g>`;
  const tomateiro = (x, e) => `<g transform="translate(${x} 292) scale(${e}) translate(-264 -292)">${p("M264 292v-104", "none", 'stroke-width="7"')}${p("M264 292v-104", "none", 'stroke="#d9b48c" stroke-width="3"')}
    ${p("M264 286c-14-20 14-34 0-54s6-26 2-40")}${fino("M260 250h8M260 218h8")}
    ${p("M264 252c-20 2-28-8-28-19 15-2 28 5 28 19zM265 230c17 0 26-8 26-21-15 0-26 7-26 21zM264 208c-15 0-21-8-21-17 13-2 21 5 21 17zM266 194c12 0 18-6 18-14-10 0-18 5-18 14z", "#a9c596")}${fino("M241 238l14 8M286 214l-14 9M247 195l11 8")}
    ${[[250, 264, 9.5, "#e39a84"], [279, 246, 9, "#e39a84"], [254, 222, 7, "#efc08c"]].map(([x, y, r, c]) => bola(x, y, r, c) + p(`M${x} ${y - r}l-4-2M${x} ${y - r}l4-2M${x} ${y - r}v-4`)).join("")}</g>`;
  const horta = cena(`${sol(286, 58)}${monte("M0 298v-80c60-40 120-34 180-6 60-24 110-24 160-4v90z")}${monte("M0 298v-46c70-22 200-22 340 0v46z", .35)}`, `
    ${passaro(40, 84)}${passaro(214, 60)}
    <g opacity=".75">${p("M214 214v-36l24-20 24 20v36z", "#fbf3e4")}${p("M208 182l30-26 30 26", "none", 'stroke-width="4"')}${p("M208 182l30-26 30 26", "none", 'stroke="#e39a84" stroke-width="2"')}${p("M232 214v-18h12v18zM250 164v-10h7v16", "#b5d0da")}</g>
    ${p("M176 214h158M176 230h158", "none", 'stroke-width="6"')}${p("M176 214h158M176 230h158", "none", 'stroke="#fbf3e4" stroke-width="2.4"')}
    ${[186, 214, 242, 270, 298, 326].map((x) => p(`M${x - 4} 246v-38l4-5 4 5v38z`, "#fbf3e4")).join("")}
    ${tomateiro(264, 1)}
    ${p("M166 298c8-13 22-15 34-9 14-9 30-7 40 1 14-8 34-6 48 8z", "#c9a383")}${fino("M184 293h8M246 293h7M206 295h4M266 294h6")}
    ${couve(222, 292, .74)}
    ${p("M306 292v6M314 292v6M303 298h6M311 298h6")}
    ${p("M291 262c-2-12 12-14 14-4 2 8 8 10 14 6 4-4 8-6 12-8 2 20-6 36-22 36-14 0-20-12-18-22-4 0-6-2-7-4z", "#fbf3e4")}
    ${p("M292 255c-2-5 2-7 4-4 1-5 6-4 6 1", "#e39a84")}${p("M291 262l-7 2 7 3z", "#efc08c")}${bola(297, 260, 1.5, T, 'stroke="none"')}${p("M293 267c-2 5 3 7 4 2z", "#e39a84")}${p("M307 272c2 9 12 9 16 0")}${fino("M311 277h7")}
    ${pessoa(92, `
      ${galocha(18, "#8fae7c")}${galocha(-10, "#8fae7c")}
      ${p("M-19-142c-9 26-14 58-15 88 22 9 48 9 70 0-2-30-8-60-16-88z", "#b7a6cf")}${sombra("M-19-142c-9 26-14 58-15 88l9 3c1-30 4-62 12-91z")}
      ${fino("M-24-66l3-28M30-64l-4-26M-33-60q34 11 68 0")}
      <g transform="rotate(7 0 -140)">
      ${braco([12, -192], [38, -152], [43, -104], "#ecbd9b", "#e2ae9b")}
      ${tronco("#efc1b0")}
      ${pescoco("#ecbd9b")}${p("M-7-213c4 10 14 10 18 0l4 5c-5 13-22 13-27 0z", "#fbf3e4")}
      ${p("M-1-186h19c2 14 2 32 1 47H-6c4-14 5-32 5-47z", "#fbf3e4")}${p("M0-186-4-207M17-186 14-206")}${fino("M2-180h13")}
      ${cabeca("#ecbd9b")}${sorriso}${p("M-12-236q2 5 5 6", "none")}
      ${p("M-14-232c-9-32 4-46 20-46 13 0 20 10 17 28-9-7-18-5-23 0-2 8-6 18-14 18z", "#e39a84")}${sombra("M-14-232c-9-32 4-46 20-46-12 6-16 22-12 45-2 1-5 2-8 1z")}
      ${p("M-15-238c-11 0-18 8-18 18 5-1 8-2 11-5 0 5-1 8-3 12 9-3 15-12 14-21z", "#e39a84")}${fino("M-17-234l-8 8")}
      ${p("M-5-268h.1M6-270h.1M-8-256h.1M2-259h.1M13-262h.1M-10-245h.1", "none", 'stroke="#fbf3e4" stroke-width="4"')}
      </g>
      ${p("M-14-140h34c8 24 12 48 12 72-16 7-34 7-50 0 0-26 0-50 4-72z", "#fbf3e4")}${p("M-20-142c13 4 28 4 41 1v6c-13 3-28 3-42-1z", "#fbf3e4")}
      ${p("M-8-112h24v12c0 9-24 9-24 0zM4-112v18")}${fino("M-8-107h24M24-78q-3-14-6-24M-20-138l-10 14 3 6 9-17")}
      <g transform="rotate(7 0 -140)">
      ${vara("M2-165 97-14", "#d9b48c", 4.2)}
      ${p("M92-22l12-6 8 12-9 9-30 9 3-16z", "#b4c0c4")}${fino("M96-13l9-5M80-3l12-5")}
      ${punho(42, -101, 58, "#ecbd9b")}
      ${braco([-5, -193], [-18, -150], [20, -136], "#ecbd9b", "#efc1b0", true)}
      ${punho(23, -133, 58, "#ecbd9b")}
      </g>`)}
    ${p("M18 262h28l3 36H15z", "#b5d0da")}${p("M46 276l16-16M44 284l19-22")}${p("M58 254l11 10-4 4-11-10z", "#b5d0da")}${p("M20 262c0-18 24-18 24 0M17 278c-14-2-12-20 2-14")}${sombra("M18 262h6l-2 36h-7z")}${fino("M17 272h30")}
    ${tufo(66)}`);

  // --- Vinha: vindimar ---
  const folha = (x, y, a, cor) => `<g transform="translate(${x} ${y}) rotate(${a})">
    ${p("M0 13c-3-4-8-1-11-3 1-4-4-6-4-10 4 0 3-6 7-9 3 2 5-2 8-6 3 4 5 8 8 6 4 3 3 9 7 9 0 4-5 6-4 10-3 2-8-1-11 3z", cor)}${fino("M0 12V-6M0 4l-7-5M0 4l7-5M0 9l-6-1M0 9l6-1")}</g>`;
  const cacho = (x, y, alto = 26) => p(`M${x} ${y - 6}v-${alto}`) +
    [[-10, 0], [0, -2], [10, 0], [-6, 9], [5, 9], [-10, 17], [0, 18], [10, 16], [-5, 26], [5, 26], [0, 34]]
      .map(([dx, dy], i) => bola(x + dx, y + dy, 6.6, i % 3 ? "#a593c9" : "#c3b4de") + p(`M${x + dx - 3} ${y + dy - 1}q0-3 3-3`, "none", 'stroke="#fff" stroke-width="1.5" opacity=".75"')).join("");
  const socalco = (y) => `<path d="M150 ${y}q90-26 190-8" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="1 8" stroke-linecap="round" opacity=".8"/>`;
  const videira = `${p("M316 78h10v220h-10z", "#d9b48c")}${sombra("M316 78h3v220h-3z")}${fino("M322 200v22M322 250v12")}
    ${fino("M146 112h188M146 154h188M146 196h188")}
    ${p("M262 298c-8-34 12-50 2-84-6-30 2-66 4-100h12c0 40-8 70-2 98 8 34-8 54 3 86z", "#b98d68")}${sombra("M262 298c-8-34 12-50 2-84-6-30 2-66 4-100h4c-3 40-8 70-2 100 6 32-8 50-1 84z")}${fino("M272 226q5 14-1 28M274 160q-3 16 0 30M273 262q-3 12 0 22")}
    ${vara("M142 116c40-14 90 10 186-8", "#b98d68", 3.4)}
    ${folha(146, 100, -20, "#bcd3a6")}${folha(172, 88, 10, "#a9c596")}${folha(200, 98, -8, "#bcd3a6")}${folha(228, 86, 14, "#a9c596")}${folha(256, 98, 4, "#bcd3a6")}${folha(284, 86, -12, "#a9c596")}${folha(312, 98, 20, "#bcd3a6")}
    ${folha(178, 128, 160, "#a9c596")}${folha(236, 128, 190, "#bcd3a6")}${folha(298, 126, 170, "#a9c596")}`;
  const vinha = cena(`${sol(44, 58)}${monte("M0 298v-70c50-60 110-60 160-20 50-60 120-90 180-70v160z")}${monte("M0 298v-40c80-30 220-30 340-6v46z", .35)}${socalco(196)}${socalco(214)}${socalco(232)}`, `
    ${passaro(176, 44)}${passaro(16, 108)}
    ${videira}
    ${p("M206 114c8 8-6 12 2 18s8-6 2-6M330 104c8-4 8-14 2-14")}
    ${cacho(206, 154)}${cacho(300, 156)}
    ${caixa(178, 74, [[190, 263], [204, 259], [218, 262], [232, 259], [242, 264], [197, 252], [225, 251], [211, 250]].map(([x, y], i) => bola(x, y, 7.5, i % 2 ? "#a593c9" : "#c3b4de")).join("") + folha(236, 248, 30, "#a9c596"))}
    ${p("M12 298c-5-18-5-36 0-54h40c5 18 5 36 0 54z", "#d9b48c")}${p("M10 256h44M9 286h46", "none", 'stroke-width="4"')}${fino("M22 245q-4 26 0 52M32 245v52M42 245q4 26 0 52")}${bola(32, 271, 3.2, "#8a6552")}${sombra("M12 298c-5-18-5-36 0-54h7c-4 18-4 36 0 54z")}
    ${pessoa(90, `
      ${braco([12, -192], [33, -151], [54, -106], "#e5b592", "#e3daf0")}
      ${cacho(63, -138, 38)}
      ${p("M50-103c2 12 24 14 30-1 1-4-4-5-6-2-4 4-10 4-14 0-3-3-11-2-10 3z", "#e5b592")}${fino("M58-98q8 4 14-1")}
      ${bota(20, "#a07f6b")}${bota(-10, "#a07f6b")}${calcas("#a9a4bd")}
      ${tronco("#f4eefb")}
      ${p("M-4-212c-8 2-14 6-17 15-5 16 0 38 3 60l14 1c5-24 5-50 0-76zM12-210c7 3 9 9 10 18 1 18-2 36-3 53h-6c3-24 3-48-1-71z", "#9583ba")}${sombra("M-21-197c-5 16 0 38 3 60h7c-4-20-6-44-3-68z")}
      ${bola(6, -192, 1.5, T)}${bola(7, -178, 1.5, T)}${bola(7, -164, 1.5, T)}${bola(7, -150, 1.5, T)}
      ${p("M-18-143c13 3 26 3 37 0v7c-12 3-25 3-37 0z", "#6b5444")}<rect x="3" y="-143" width="9" height="8" rx="1.5" fill="#f3dda0"/>
      ${pescoco("#e5b592")}${p("M-7-213l9 9 8-9 4 6-8 11-5-5-8 6-5-13z", "#f4eefb")}
      ${cabeca("#e5b592")}
      ${p("M-14-242c0 24 3 35 18 35 14 0 18-10 17-22-3 2-5 3-8 1-4-2-8-1-10 2-4 0-7-7-8-16z", "#8a6552")}${fino("M-6-222q3 6 8 8M4-216q4 4 9 1M-8-230v5")}${p("M9-222q4 2 8-1", "none", 'stroke="#f7dcc8"')}${orelha("#e5b592")}
      ${p("M-18-247c-11-18 6-32 26-29 19 1 31 11 23 21-15-4-34-3-49 8z", "#75669c")}${sombra("M-18-247c-11-18 6-32 26-29-16 4-24 14-20 25z")}${p("M7-276v-6M-15-247q19-12 40-8")}${fino("M12-270q8 1 13 6")}
      ${p("M55-172l19-6M55-170l20 1", "none", 'stroke-width="4.4"')}${p("M55-172l19-6M55-170l20 1", "none", 'stroke="#dfeaee" stroke-width="1.6"')}
      ${braco([-5, -193], [20, -157], [46, -168], "#e5b592", "#f4eefb", true)}
      ${p("M54-166c-8 10-14 8-14 2M50-164c-4 12-12 12-14 6", "none", 'stroke="#b3564a" stroke-width="3"')}${punho(50, -170, -12, "#e5b592")}`)}
    ${tufo(160)}`);

  // --- Olival: varejar ---
  const ramo = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${p("M-18 0h34")}
    ${p("M-12-1c0-7 6-11 12-11 0 7-5 11-12 11zM2-1c0-7 6-11 12-11 0 7-5 11-12 11zM-10 1c0 7 6 11 12 11 0-7-5-11-12-11zM4 1c0 7 6 11 12 11 0-7-5-11-12-11z", "#dde3bf")}</g>`;
  const azeitona = (x, y, cor = "#7f8a55") => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="6" fill="${cor}"/>${p(`M${x - 2} ${y - 1}q0-2 2-3`, "none", 'stroke="#fff" stroke-width="1.4" opacity=".7"')}`;
  const roxa = "#6f6382";
  const oliveira = `${p("M230 298c12-26 4-56-6-84-8-22-20-42-32-58l12-8c12 14 24 30 32 50 0-24 0-46-4-64h15c0 22 0 46 4 64 8-18 20-34 34-48l9 9c-16 22-28 46-28 74 0 24 8 46 22 65z", "#b9a283")}
    ${sombra("M230 298c12-26 4-56-6-84-8-22-20-42-32-58l6-4c16 20 28 40 36 64 10 30 14 56 2 82z")}${fino("M254 284q-5-28 2-54M268 284q-4-18 0-34M242 212q6 6 5 18M262 208q2-12 8-20M246 262q6-4 4-12")}${bola(256, 226, 4, "#8f7a60")}
    ${p("M182 146c-20-4-22-30-6-38-8-22 14-42 34-32 8-26 52-30 64-6 22-8 44 10 36 32 22 8 20 38-2 44-8 18-38 22-52 6-16 18-60 16-74-6z", "#c3cda2")}
    ${sombra("M182 146c-14-3-19-16-15-27 34 22 110 26 158-6 1 15-4 29-17 33-8 18-38 22-52 6-16 18-60 16-74-6z", .1)}${p("M196 92q7-7 15-3M262 70q9-4 15 3M308 124q8 0 10-7M214 152q9 5 16-1")}
    ${ramo(208, 106, -12)}${ramo(250, 90, 8)}${ramo(284, 112, -16)}${ramo(236, 134, 12)}${ramo(284, 144, 6)}
    ${azeitona(192, 128)}${azeitona(230, 112, roxa)}${azeitona(262, 114)}${azeitona(272, 88, roxa)}${azeitona(258, 148)}${azeitona(306, 134, roxa)}${azeitona(212, 134, roxa)}`;
  const olival = cena(`${sol(300, 44)}${monte("M0 298v-84c60-36 120-30 180-4 60-24 110-20 160-2v90z")}${monte("M0 298v-46c90-24 220-20 340 0v46z", .35)}`, `
    ${passaro(30, 74)}${passaro(140, 30)}
    <g opacity=".75">${p("M288 226v-24h40v24z", "#fff")}${p("M284 203l8-14h32l8 14z", "#e39a84")}${p("M288 226v-5h40v5z", "#b5d0da")}${p("M304 226v-14h8v14zM318 189v-11h6v11", "#b5d0da")}</g>
    ${oliveira}
    ${p("M152 300c24-14 60-10 90-12 32-2 62 0 88 12z", "#fbf3e4")}${fino("M178 296l14-6M214 298l12-9M250 298l10-9M286 297l8-6M200 289l12 9M262 288l12 10")}
    ${azeitona(194, 286)}${azeitona(222, 284, roxa)}${azeitona(280, 285)}${azeitona(298, 288, roxa)}${azeitona(208, 214)}${azeitona(192, 240, roxa)}${azeitona(218, 256)}
    ${fino("M208 200v-7M192 226v-7M218 242v-7", .7)}
    ${p("M14 298c-2-12 2-22 6-28-4-8 0-18 8-20l3-7 6 6c8 0 12 4 17 8 1 4-3 6-8 6 0 10 2 24 2 35z", "#e2bd8f")}${p("M29 251c-6-1-9 8-6 14 5 0 7-6 6-14z", "#b98d68")}${bola(40, 256, 1.6, T, 'stroke="none"')}${bola(53, 257, 2, T)}${p("M22 272q8 4 22-2", "none", 'stroke="#b3564a" stroke-width="3.4"')}${p("M38 298v-16M14 296c-8 0-10-8-6-12")}${fino("M44 262q3 0 5-1M20 288q6-6 12 0")}
    ${pessoa(98, `
      ${braco([12, -192], [45, -160], [60, -186], "#eebf9d", "#cfd6ab")}
      ${bota(20, "#a07f6b")}${bota(-10, "#a07f6b")}${calcas("#b8a88a")}
      ${tronco("#dfe5c0")}
      ${fino("M8-206c3 22 3 44 1 66M8-190h.1M9-174h.1M9-158h.1")}${p("M11-186h9v10h-9z", "#dfe5c0", 'stroke-width="1.7"')}
      ${vara("M-7-210c-3 24-2 48 0 70M13-209c5 24 4 48 2 70", "#b98d68", 3)}
      ${p("M-18-144c13 3 26 3 37 0v8c-12 3-25 3-37 0z", "#8b8146")}
      ${pescoco("#eebf9d")}${p("M-7-213l9 9 8-9 4 6-8 11-5-5-8 6-5-13z", "#dfe5c0")}
      ${cabeca("#eebf9d")}
      ${p("M-14-246c-2 10-1 16 2 21 6-3 9-12 9-22z", "#efece4")}${fino("M-10-242v10M-6-243v7")}${orelha("#eebf9d")}
      ${p("M4-226c2-6 7-7 10-3 3-4 8-2 9 3-3 4-6 4-9 1-3 4-7 3-10-1z", "#efece4")}${p("M10-218q3 2 6 0")}${fino("M-1-240l-3-2M-1-237h-4")}
      ${p("M-17-248c-4-22 7-30 22-30s24 9 22 24c-15-4-28-3-44 6z", "#bdb170")}${sombra("M-17-248c-4-22 7-30 22-30-14 6-18 16-15 27z")}${p("M10-257c13-2 27 1 31 8-9 3-20 2-28-1z", "#bdb170")}${p("M6-278v2")}${fino("M6-276q-5 10-4 20M-4-274q6-2 12 0")}
      ${vara("M8-106 108-260", "#d9b48c", 3.8)}
      ${punho(62, -189, -57, "#eebf9d")}
      ${braco([-5, -193], [-19, -151], [20, -132], "#eebf9d", "#dfe5c0", true)}
      ${punho(24, -130, -57, "#eebf9d")}`)}
    ${tufo(148)}`);

  // ======================================================================
  // Mais cenas: uma pessoa configurável e adereços, combinados por assunto.
  // As cenas não devem dar a resposta da pergunta a que estão ligadas.
  // ======================================================================
  const CHAPEUS = {
    palha: () => `${p("M-16-252c-1-20 4-27 18-27s20 7 20 26z", "#f3dda0")}${p("M-16-259q19 6 38-1v7q-19 6-38 0z", "#a593c9")}
      ${p("M-37-251c12-6 24 0 40 0s28-6 40 1c-8 10-66 10-80-1z", "#f3dda0")}${fino("M-26-248q10 3 20 3M16-245q10 0 18-3M-9-271q10-4 22 0")}`,
    bone: (c) => `${p("M-17-248c-4-22 7-30 22-30s24 9 22 24c-15-4-28-3-44 6z", c)}${sombra("M-17-248c-4-22 7-30 22-30-14 6-18 16-15 27z")}${p("M10-257c13-2 27 1 31 8-9 3-20 2-28-1z", c)}${fino("M6-276q-5 10-4 20")}`,
    boina: (c) => `${p("M-18-247c-11-18 6-32 26-29 19 1 31 11 23 21-15-4-34-3-49 8z", c)}${sombra("M-18-247c-11-18 6-32 26-29-16 4-24 14-20 25z")}${p("M7-276v-6")}${fino("M12-270q8 1 13 6")}`,
    gorro: (c) => `${bola(4, -281, 5.5, "#fbf3e4")}${p("M-17-250c-2-20 8-27 21-27 14 0 21 9 20 25z", c)}${p("M-19-257q21-6 45-2v9q-23-4-45 2z", "#fbf3e4")}${fino("M-10-257v7M-1-259v7M9-259v7M18-258v7")}`,
    lenco: (c) => `${p("M-14-232c-9-32 4-46 20-46 13 0 20 10 17 28-9-7-18-5-23 0-2 8-6 18-14 18z", c)}${sombra("M-14-232c-9-32 4-46 20-46-12 6-16 22-12 45-2 1-5 2-8 1z")}
      ${p("M-15-238c-11 0-18 8-18 18 5-1 8-2 11-5 0 5-1 8-3 12 9-3 15-12 14-21z", c)}${p("M-5-268h.1M6-270h.1M-8-256h.1M2-259h.1M13-262h.1M-10-245h.1", "none", 'stroke="#fbf3e4" stroke-width="4"')}`,
    veu: () => `${p("M-22-252h52l-3 40c-10 9-36 9-46 0z", "#fff", 'opacity=".5"')}${p("M-22-252l3 40c10 9 36 9 46 0l3-40")}${fino("M-12-250l2 42M-2-250l1 45M8-250v45M18-250l-1 43M-21-240h50M-20-228h48M-19-217h46", .35)}
      ${p("M-16-256c-1-17 5-23 18-23s20 6 20 23z", "#fbf3e4")}${p("M-34-254c12-5 60-5 74 0-10 8-62 8-74 0z", "#fbf3e4")}`,
  };
  const CABELOS = {
    curto: (c) => p("M-13-227c-9-14-7-45 17-45 14 0 20 8 17 18-9-3-17-3-23 0 0 9-2 14-4 17-3-1-6 2-7 10z", c),
    carrapito: (c) => bola(-17, -258, 8.5, c) + CABELOS.curto(c) + fino("M-21-262q4-3 8 0"),
    caracois: (c) => p("M-10-224c-10-1-12-11-7-16-8-5-6-16 3-18-1-10 10-15 17-10 7-7 19-2 19 6 7 3 6 11 1 13-8-6-18-5-24-1 1 8-1 13-3 16-1 5-3 8-6 10z", c),
    nuca: (c) => p("M-14-246c-2 10-1 16 2 21 6-3 9-12 9-22z", c),
    rabo: (c) => p("M-13-238c-12 2-20 16-18 30 2 10-2 14-6 18 14 2 22-8 22-22 0-8 4-16 4-22z", c) + CABELOS.nuca(c),
  };
  // o: aspeto da pessoa; s: pose. Braços: [cotovelo, pulso, ângulo da mão].
  function gente(x, o, s = {}) {
    const { pele = "#f0c6a6", camisa = "#fbf3e4", calca = "#9dbccb", botas = "#a07f6b", cabelo = ["curto", "#8a6552"], chapeu } = o;
    const mao = ([[cx, cy], [px, py], a]) => {
      const c = Math.hypot(px - cx, py - cy) / 5;
      return punho((px + (px - cx) / c).toFixed(1), (py + (py - cy) / c).toFixed(1), a || 0, pele);
    };
    const maoLonge = s.longe ? mao(s.longe) : "";
    const pernas = o.saia
      ? galocha(18, botas) + galocha(-10, botas) + p("M-19-142c-9 26-14 58-15 88 22 9 48 9 70 0-2-30-8-60-16-88z", calca) +
        sombra("M-19-142c-9 26-14 58-15 88l9 3c1-30 4-62 12-91z") + fino("M-24-66l3-28M30-64l-4-26M-33-60q34 11 68 0")
      : bota(20, botas) + bota(-10, botas) + calcas(calca);
    return `<g transform="translate(${x} ${s.y || 296}) scale(${s.vira ? -(s.e || 1) : s.e || 1} ${s.e || 1})">
      ${s.longe ? braco([12, -192], s.longe[0], s.longe[1], pele, camisa) : ""}${s.atras || ""}${s.objeto ? "" : maoLonge}
      ${s.semPernas ? "" : pernas}${tronco(camisa)}
      ${o.riscas ? p("M-22-190q20 6 43 0M-23-178q22 6 45 0M-22-166q20 6 43 0M-20-154q20 5 41 0", "none", `stroke="${o.riscas}" stroke-width="3.6" stroke-linecap="butt"`) : ""}
      ${o.colete ? p("M-4-212c-8 2-14 6-17 15-5 16 0 38 3 60l14 1c5-24 5-50 0-76zM12-210c7 3 9 9 10 18 1 18-2 36-3 53h-6c3-24 3-48-1-71z", o.colete) : ""}
      ${o.suspensorios ? vara("M-7-210c-3 24-2 48 0 70M13-209c5 24 4 48 2 70", o.suspensorios, 3) : ""}
      ${o.jardineiras ? p("M-10-172h28l1 33h-37l1-8c5-4 7-14 7-25z", calca) + p("M-1-160h14v10c0 5-14 5-14 0z", calca) + vara("M-8-171-5-210M15-171 12-209", calca, 3) : ""}
      ${o.avental ? p("M-17-141h37c4 24 8 46 8 68-15 6-33 6-48 0 0-24 1-46 3-68z", o.avental) + p("M-3-186h20c2 14 2 32 2 47H-8c4-14 5-32 5-47zM-3-186l-3-22M17-186l-4-22", o.avental) + p("M-8-112h24v12c0 9-24 9-24 0zM4-112v18") : ""}
      ${o.saia || o.avental || o.jardineiras ? "" : p("M-18-144c13 3 26 3 37 0v7c-12 3-25 3-37 0z", "#8a6f58")}
      ${pescoco(pele)}${o.cachecol ? p("M-10-214c8 6 20 6 26 0l2 9c-8 7-22 7-30 0zM-6-204l-4 26 11 2 3-25z", o.cachecol) : p("M-7-213l9 9 8-9 4 6-8 11-5-5-8 6-5-13z", camisa)}
      ${cabeca(pele)}
      ${o.barba ? p("M-14-242c0 24 3 35 18 35 14 0 18-10 17-22-3 2-5 3-8 1-4-2-8-1-10 2-4 0-7-7-8-16z", o.barba) + p("M9-222q4 2 8-1", "none", 'stroke="#f7dcc8"') : o.bigode ? p("M4-226c2-6 7-7 10-3 3-4 8-2 9 3-3 4-6 4-9 1-3 4-7 3-10-1z", o.bigode) + p("M10-218q3 2 6 0") : sorriso}
      ${CABELOS[cabelo[0]](cabelo[1])}${orelha(pele)}
      ${o.oculos ? bola(6, -239, 4.8, "#fff", 'fill-opacity=".45" stroke-width="1.7"') + bola(16.5, -239, 4.3, "#fff", 'fill-opacity=".45" stroke-width="1.7"') + fino("M1-240l-8-1") : ""}
      ${chapeu ? CHAPEUS[chapeu[0]](chapeu[1]) : ""}
      ${s.sobre || ""}${s.objeto || ""}${s.objeto ? maoLonge : ""}
      ${s.perto ? braco([-5, -193], s.perto[0], s.perto[1], pele, camisa, true) + mao(s.perto) : ""}${s.frente || ""}</g>`;
  }

  const E = "#ecbd9b", F = "#e9bc9b", M = "#f3ceb2"; // tons de pele
  const alice = { camisa: "#c3b4de", calca: "#8fa9b8", jardineiras: true, cabelo: ["carrapito", "#6b5444"] };
  const bento = { pele: F, camisa: "#b5d0da", calca: "#b8a88a", suspensorios: "#b98d68", cabelo: ["nuca", "#efece4"], bigode: "#efece4", chapeu: ["boina", "#8b8f86"] };
  const carla = { pele: E, camisa: "#f3dda0", calca: "#8fae7c", cabelo: ["caracois", "#5b4438"], botas: "#b98d68" };
  const duarte = { camisa: "#fbf3e4", riscas: "#8fb0c0", calca: "#7f8fa3", cabelo: ["curto", "#c98a5a"], barba: "#c98a5a" };
  const elsa = { pele: M, camisa: "#efc1b0", calca: "#9583ba", cabelo: ["rabo", "#4a3a34"], chapeu: ["palha"], botas: "#8a6552" };
  const fausto = { pele: E, camisa: "#dfe5c0", calca: "#8a8f9e", cabelo: ["nuca", "#5b4438"], barba: "#5b4438", chapeu: ["bone", "#e39a84"] };
  const graca = { pele: "#f0c6a6", camisa: "#b5d0da", calca: "#e39a84", saia: true, avental: "#fbf3e4", botas: "#a07f6b", cabelo: ["carrapito", "#d8d4cc"], oculos: true };
  const helio = { pele: M, camisa: "#f4eefb", colete: "#8fae7c", calca: "#a99a86", cabelo: ["curto", "#40352f"], oculos: true };
  const irene = { pele: F, camisa: "#e39a84", calca: "#75669c", cabelo: ["nuca", "#8a6552"], chapeu: ["gorro", "#8fb0c0"], cachecol: "#f3dda0" };
  const joao = { pele: "#f0c6a6", camisa: "#a9c596", calca: "#9c8468", cabelo: ["nuca", "#a8705a"], chapeu: ["gorro", "#e39a84"], cachecol: "#8fb0c0", bigode: "#a8705a" };
  const lurdes = { pele: E, camisa: "#dbd1ec", calca: "#8fae7c", saia: true, avental: "#f3dda0", botas: "#8a6f58", cabelo: ["nuca", "#efece4"], chapeu: ["lenco", "#9583ba"] };
  const apicultor = { pele: F, camisa: "#fbf8f1", calca: "#f4efe2", botas: "#8fae7c", cabelo: ["nuca", "#8a6552"], chapeu: ["veu"] };

  // --- Fundos ---
  const campoA = sol(286, 58) + monte("M0 298v-80c60-40 120-34 180-6 60-24 110-24 160-4v90z") + monte("M0 298v-46c70-22 200-22 340 0v46z", .35);
  const campoB = sol(36, 56) + monte("M0 298v-92c40-34 90-30 140 4 60-40 130-44 200-10v98z") + monte("M0 298v-52c60-26 110-14 170 6 60-20 110-22 170-4v50z", .35);
  const serra = sol(150, 50) + monte("M0 298v-70l70-70 60 44 80-90 130 96v90z", .3) + monte("M0 298v-46c70-22 200-22 340 0v46z", .4);
  const parede = `<path d="M-400-900H740V298H-400z" opacity=".3"/><path d="M-400 298H740V460H-400z" opacity=".6"/>`;
  const janela = (x, y) => p(`M${x} ${y}h48v44h-48z`, "#dfeaee") + p(`M${x + 24} ${y}v44M${x} ${y + 22}h48M${x - 5} ${y + 44}h58`);
  const espelho = (s) => `<g transform="translate(340 0) scale(-1 1)">${s}</g>`;
  const mover = (x, y, s, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${s}</g>`;

  // --- Adereços ---
  const galhos = (lista, cor) => lista.map(([d, l]) => p(d, "none", `stroke-width="${l + 4.4}"`)).join("") + lista.map(([d, l]) => p(d, "none", `stroke="${cor}" stroke-width="${l}"`)).join("");
  const arvore = (dentro, cor = "#bcd3a6") => `
    ${p("M244 298c5-50 4-90-6-140l9-4 6 24 8-28 9 3c-10 50-8 100-1 145z", "#b98d68")}${sombra("M244 298c5-50 4-90-6-140l5-2c10 50 10 92 8 142z")}${fino("M258 200q-3 18 0 34M255 250v20")}
    ${p("M204 148c-16-4-18-28-2-34-6-20 12-34 28-26 8-20 42-20 48 0 20-6 34 12 26 30 14 10 8 32-8 34-4 16-28 20-38 8-14 12-44 8-54-12z", cor)}
    ${sombra("M204 148c-10-3-14-12-12-21 18 18 78 26 116 2-1 12-6 21-12 23-4 16-28 20-38 8-14 12-44 8-54-12z", .1)}
    ${p("M214 104q6-7 13-3M262 90q8-5 14 1M232 156q8 5 14-1")}${dentro}`;
  const folhinha = (x, y) => p(`M${x} ${y}q5-6 10-1-5 5-10 1z`, "#a9c596", 'stroke-width="1.6"');
  const pera = (x, y) => p(`M${x} ${y - 11}c-4 0-4 5-6 9-6 6-4 15 6 15s12-9 6-15c-2-4-2-9-6-9z`, "#d9d98f") + p(`M${x} ${y - 11}q0-4 2-6`) + folhinha(x + 2, y - 14) + p(`M${x - 5} ${y + 5}q-1-3 1-5`, "none", 'stroke="#fff" opacity=".8"');
  const laranja = (x, y) => bola(x, y, 8.6, "#f0b071") + folhinha(x, y - 9) + p(`M${x - 5} ${y}q0-4 3-5`, "none", 'stroke="#fff" opacity=".8"');
  const pessego = (x, y) => bola(x, y, 8.4, "#f2b59b") + p(`M${x + 1} ${y - 8}q5 7 0 14`, "none", 'stroke-width="1.6"') + folhinha(x, y - 9);
  const cereja = (x, y) => p(`M${x - 5} ${y + 3}q1-9 6-13q3 6 4 12`, "none", 'stroke-width="1.7"') + bola(x - 5, y + 5, 5, "#c9605c") + bola(x + 5, y + 4, 5, "#d6766c") + folhinha(x + 1, y - 10);
  const castanha = (x, y) => p(`M${x} ${y - 8}c7 3 10 8 8 14q-8 4-16 0c-2-6 1-11 8-14z`, "#8a5a44") + p(`M${x - 7} ${y + 4}q7-3 14 0`, "none", 'stroke="#e2bd8f" stroke-width="2.4"');
  const ourico = (x, y) => bola(x, y, 8, "#bdb170", 'stroke-width="6" stroke-dasharray="1.3 3.4" stroke-linecap="butt"') + bola(x, y, 7.4, "#cfc682", 'stroke-width="1.6"') + p(`M${x - 4} ${y}q4-5 8 0-4 5-8 0z`, "#8a5a44", 'stroke-width="1.6"');
  const flor = (x, y) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - 4.4}" r="3.4" fill="#fff" stroke-width="1.3" transform="rotate(${a} ${x} ${y})"/>`).join("") + bola(x, y, 2.2, "#f3dda0", 'stroke-width="1"');
  const sitios = [[214, 124], [250, 96], [284, 110], [242, 142], [280, 138], [226, 104], [300, 132]];
  const cesto = (f) => `${p("M26-92c2-40 46-40 48 0")}${f(38, -98)}${f(60, -98)}${f(49, -102)}
    ${p("M20-94h60l-7 34c-1 4-3 6-7 6H34c-4 0-6-2-7-6z", "#e2bd8f")}${sombra("M20-94h8l6 40c-4 0-6-2-7-6z")}${p("M22-82h56M25-70h51")}${fino("M34-94l3 40M50-94v40M66-94l-3 40")}`;
  const cheia = (x, f) => caixa(x, 62, f(x + 14, 262) + f(x + 36, 260) + f(x + 50, 263) + f(x + 25, 256));
  const poseCesto = (f) => ({ longe: [[32, -154], [47, -124]], atras: cesto(f), perto: [[32, -171], [60, -204], 30], frente: "" });
  const colher = (quem, f, copa, arv) => `${passaro(140, 34)}${arv || arvore(sitios.map(([x, y]) => f(x, y)).join(""), copa)}${cheia(266, f)}
    ${gente(82, quem, { ...poseCesto(f), sobre: f(68, -221) })}${tufo(24)}${tufo(160)}`;
  const poste = (x, y) => p(`M${x} ${y}h9v${298 - y}h-9z`, "#d9b48c") + sombra(`M${x} ${y}h3v${298 - y}h-3z`) + fino(`M${x + 6} ${y + 20}v18` + (y < 170 ? `M${x + 6} ${y + 90}v20` : ""));
  const muda = (x) => p(`M${x} 298V170`, "none", 'stroke-width="6"') + p(`M${x} 298V170`, "none", 'stroke="#b98d68" stroke-width="2"') +
    [[0, 170, -90], [0, 196, -150], [0, 206, -30], [0, 226, -155], [0, 238, -25]].map(([, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})">${p("M0 0c6-10 18-10 24 0-6 10-18 10-24 0z", "#a9c596")}${fino("M2 0h14")}</g>`).join("");
  const gota = (x, y) => p(`M${x} ${y}c5 6 5 11 0 11s-5-5 0-11z`, "#b5d0da", 'stroke-width="1.7"');

  const bater = (quem, planta) => `${passaro(196, 60)}${fino("M240 130h500M240 180h500M240 230h500")}${planta}${poste(236, 104)}${poste(316, 104)}
    ${bola(14, 289, 9, "#d9b48c")}${bola(33, 289, 9, "#e2bd8f")}${bola(23.5, 273, 9, "#d9b48c")}${fino("M14 286v5M33 286v5M23 270v5")}
    ${p("M122 298c4-10 28-10 34 0z", "#c9a383")}${p("M134 130h9v164h-9z", "#d9b48c")}${sombra("M134 130h3v164h-3z")}
    ${gente(80, quem, { longe: [[46, -160], [70, -180], 90], perto: [[16, -155], [37, -181], 90],
      objeto: `${p("M50-202h-8v34h8M67-202h8v34h-8", "none", 'stroke-width="4.5"')}${p("M50-216h17v60H50z", "#b4c0c4")}${sombra("M50-216h5v60h-5z")}${fino("M50-206h17")}` })}
    ${fino("M112 74l-7-7M138 64v-10M164 74l7-7", .7)}${tufo(180)}`;

  const podar = (quem, alvo) => `${alvo}${gente(82, quem, { longe: [[44, -176], [58, -212], -20], perto: [[22, -158], [46, -172], -40],
    objeto: `${vara("M46-172 88-206M56-221 88-206", "#c9685a", 3.2)}${p("M88-206c5-13 15-18 24-16-3 10-12 17-24 16zM88-206c10-3 19 0 23 7-9 4-18 1-23-7z", "#cdd6d8")}${bola(88, -206, 2.4, "#fbf3e4")}` })}${tufo(20)}
    ${p("M150 294l22-5M166 296l18-8M190 295l16-3", "none", 'stroke="#8a6552" stroke-width="3"')}`;
  const nua = galhos([["M252 284C256 250 248 220 252 180", 15], ["M252 210C236 176 214 160 200 92", 7], ["M252 196C258 150 248 110 256 58", 7], ["M253 204C280 176 298 150 312 92", 7],
    ["M222 158C206 150 192 150 180 130", 3], ["M208 124C216 104 222 96 224 78", 3], ["M253 130C240 112 236 100 234 84", 3], ["M253 110C266 96 272 84 276 66", 3], ["M290 158C308 150 318 148 330 134", 3], ["M303 126C296 108 294 98 292 84", 3]], "#b39c88") + p("M242 278c0 9-4 15-9 20h37c-5-5-9-11-9-20", "#b39c88");
  const cepaNua = `${poste(322, 92)}${fino("M150 120h190M150 160h190M150 200h190")}` + galhos([["M268 288C274 260 260 220 268 166", 10], ["M196 162C230 156 300 168 326 160", 7],
    ["M204 160C200 130 208 110 202 84", 2.4], ["M226 158C230 130 222 110 228 78", 2.4], ["M250 160C246 130 254 112 250 88", 2.4], ["M290 162C294 136 286 112 292 80", 2.4], ["M310 162C308 136 316 116 312 94", 2.4]], "#b39c88") + p("M261 282c0 7-3 12-7 16h29c-4-4-7-9-7-16", "#b39c88");

  const pulverizar = (quem, alvo) => `${alvo}${gente(72, quem, { longe: [[42, -152], [68, -164], -40], perto: [[6, -150], [42, -146], -40],
    atras: `<rect x="-46" y="-202" width="32" height="62" rx="9" fill="#f3dda0"/>${sombra("M-46-190q0-12 9-12v62q-9 0-9-9z")}${p("M-38-208h16v6h-16z", "#8a8f9e")}${fino("M-40-170h16M-40-160h16")}`,
    sobre: vara("M-8-208C6-194 6-168-10-150", "#8a8f9e", 3),
    objeto: `${p("M-24-140C-14-112 22-112 44-140", "none", 'stroke-width="3.4"')}${vara("M44-142 104-194", "#b4c0c4", 2.2)}`,
    frente: p("M110-198l34-24M112-194l42-6M110-189l36 12M120-212l14-14M122-184l18 14", "none", 'stroke="#fff" stroke-width="4.4" stroke-dasharray=".5 8"') + bola(106, -196, 3.4, "#c9685a") })}${tufo(150)}`;

  const prancheta = `<g transform="translate(62 -150) rotate(14)">${p("M-14-20h28v38h-28z", "#d9b48c")}${p("M-10-14h20v28h-20z", "#fff", 'stroke-width="1.6"')}${fino("M-6-7h12M-6-1h12M-6 5h8")}${p("M-5-23h10v6h-10z", "#b4c0c4")}</g>`;
  const lupa = (quem, alvo) => `${passaro(130, 30)}${alvo}${gente(90, quem, { longe: [[32, -152], [54, -136], 14], atras: prancheta, perto: [[27, -164], [60, -186], -40],
    sobre: `${vara("M62-186 80-204", "#8a6552", 4)}${bola(90, -214, 14, "#fff", 'fill-opacity=".6" stroke-width="3.4"')}${p("M82-216q2-7 8-8", "none", 'stroke="#fff" stroke-width="3"')}` })}${tufo(20)}${tufo(168)}`;

  const regar = (quem, plantas) => `${p("M150 292H740", "none", 'stroke-width="8"')}${p("M150 292H740", "none", 'stroke="#8a8f9e" stroke-width="3.6"')}${plantas}
    ${p("M144 298v-116h12v116z", "#b4c0c4")}${sombra("M144 298v-116h4v116z")}${p("M140 226h20v9h-20zM140 288h22v10h-22z", "#b4c0c4")}
    ${gente(84, quem, { longe: [[46, -150], [74, -122], 0], perto: [[16, -154], [48, -122], 0], objeto: `${p("M66-112v-8")}<ellipse cx="66" cy="-120" rx="22" ry="6.5" fill="none" stroke-width="7"/><ellipse cx="66" cy="-120" rx="22" ry="6.5" fill="none" stroke="#c9685a" stroke-width="3"/>` })}${tufo(24)}`;
  const gotas = [186, 206, 236, 256, 286, 306].map((x, i) => gota(x, 270 + (i % 2) * 6)).join("");

  const mesa = (dentro, pano = "#fbf3e4") => `${p("M172 226h9v72h-9zM318 226h9v72h-9z", "#b98d68")}${p("M158 214h184v12H158z", "#d9b48c")}${p("M166 214h168v20l-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10z", pano)}${dentro}`;
  const garrafa = (x, y, cor, rot = "#fbf3e4") => p(`M${x - 4} ${y - 56}h8v14c0 5 6 6 6 13v29h-20v-29c0-7 6-8 6-13z`, cor) + p(`M${x - 5} ${y - 60}h10v7h-10z`, "#8a6552") + p(`M${x - 10} ${y - 24}h20v14h-20z`, rot, 'stroke-width="1.7"') + p(`M${x - 6} ${y - 30}v2`, "none", 'stroke="#fff"');
  const copo = (x, y, cor) => p(`M${x - 8} ${y - 34}c-2 14 1 20 8 20s10-6 8-20z`, "#fff", 'fill-opacity=".7"') + p(`M${x - 8.4} ${y - 27}h16.8c0 8-2 13-8.4 13s-8.4-5-8.4-13z`, cor, 'stroke="none"') + p(`M${x - 8} ${y - 34}c-2 14 1 20 8 20s10-6 8-20zM${x} ${y - 14}v14M${x - 6} ${y}h12`);
  const TINTO = "#a5586c", BRANCO = "#eee0a0", OURO = "#d8c25a";
  const barril = (x) => mover(x, 0, `${p("M12 298c-5-18-5-36 0-54h40c5 18 5 36 0 54z", "#d9b48c")}${p("M10 256h44M9 286h46", "none", 'stroke-width="4"')}${fino("M22 245q-4 26 0 52M32 245v52M42 245q4 26 0 52")}${sombra("M12 298c-5-18-5-36 0-54h7c-4 18-4 36 0 54z")}`);
  const pipa = (x, y, r) => bola(x, y, r, "#c9a27c") + bola(x, y, r - 6, "#e2bd8f") + fino([-.6, -.3, 0, .3, .6].map((k) => { const h = Math.sqrt(1 - k * k) * (r - 6); return `M${x + k * (r - 6)} ${y - h}v${2 * h}`; }).join("")) + p(`M${x - r * .5} ${y - 6}h${r}v12h${-r}z`, "#d9b48c") + bola(x, y + r * .55, 4, "#8a6552");

  // --- Animais e plantas ---
  const galinha = (x, vira, cor = "#fbf3e4") => `<g transform="translate(${x} 298) scale(${vira ? -1 : 1} 1) translate(-309 -298)">${p("M306 292v6M314 292v6M303 298h6M311 298h6")}
    ${p("M291 262c-2-12 12-14 14-4 2 8 8 10 14 6 4-4 8-6 12-8 2 20-6 36-22 36-14 0-20-12-18-22-4 0-6-2-7-4z", cor)}
    ${p("M292 255c-2-5 2-7 4-4 1-5 6-4 6 1", "#e39a84")}${p("M291 262l-7 2 7 3z", "#efc08c")}${bola(297, 260, 1.5, T, 'stroke="none"')}${p("M293 267c-2 5 3 7 4 2z", "#e39a84")}${p("M307 272c2 9 12 9 16 0")}</g>`;
  const coelho = (x, y, cor, vira) => `<g transform="translate(${x} ${y}) scale(${vira ? -1 : 1} 1)">${bola(-20, -10, 5.5, "#fff")}${p("M-18 0c-6-18 6-30 20-28 6 0 10 4 12 8l4 20z", cor)}
    ${p("M10-36c-4-14-8-20-4-24 6 0 8 12 9 23zM17-37c0-14 2-22 7-23 3 6-1 16-3 24z", cor)}${p("M6-24c0-10 8-15 16-13 8 1 10 8 9 13-2 6-22 8-25 0z", cor)}${bola(22, -29, 1.7, T, 'stroke="none"')}${fino("M31-25l6-2M31-23l6 1M-6-2q0-10 10-10")}${p("M2 0h16")}</g>`;
  const porco = `${p("M208 276l2 22h14l3-20zM272 276l3 22h14l4-24z", "#e6ab9e")}${p("M304 244c12-2 14-14 6-14s-4 14 8 10")}
    ${p("M198 262c-6-30 20-46 52-46 36 0 58 14 56 40-2 22-18 30-32 30h-56c-12 0-18-10-20-24z", "#f2c3b6")}${sombra("M200 266c30 14 80 14 106-6-4 18-18 26-32 26h-56c-10 0-16-8-18-20z")}
    ${p("M222 232c-14-10-38-2-42 16l-10 3c-3 6-2 12 1 17l12 1c8 10 28 10 38-2 8-10 9-26 1-35z", "#f2c3b6")}${p("M170 251c5 4 6 12 1 17")}${bola(166.5, 260, 0, T)}${p("M174 257v.1M175 263v.1", "none", 'stroke-width="3"')}
    ${p("M206 232c-4-10-2-18 4-20 8 4 12 12 12 22z", "#e6ab9e")}${bola(194, 247, 2.1, T, 'stroke="none"')}${p("M186 264q6 5 14 2")}${fino("M262 228q14 0 24 8M236 274q8 3 16 0")}`;
  const espiga = (x, y, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a})">${p("M-6 6c-3-16 0-26 6-28 6 2 9 12 6 28z", "#f0d078")}${fino("M-6-4h12M-7 2h14M-5-11h10M0-22V6M-3.5-16V6M3.5-16V6", .55)}${p("M-7-2c-4 10 0 18 7 20-1-8-3-14-7-20zM7-2c4 10 0 18-7 20 1-8 3-14 7-20z", "#a9c596")}</g>`;
  const milheiro = (x, y) => p(`M${x} 298V${y}`, "none", 'stroke-width="8"') + p(`M${x} 298V${y}`, "none", 'stroke="#a9c596" stroke-width="3.6"') +
    p(`M${x} ${y}l-7-16M${x} ${y}v-20M${x} ${y}l7-16`, "none", 'stroke="#b98d68" stroke-width="3"') +
    [[40, -1], [66, 1], [104, -1], [128, 1]].map(([d, s]) => p(`M${x} ${y + d}c${s * 6}-22 ${s * 24}-30 ${s * 36}-2c${s * -13}-10 ${s * -26}-4 ${s * -36} 18z`, "#bcd3a6")).join("") + espiga(x + 9, y + 84, 24);
  const batateira = (x) => p(`M${x - 28} 298c6-14 50-14 56 0z`, "#c9a383") + p(`M${x} 288v-22`) + p(`M${x - 4} 284c-22 4-28-12-18-20-4-14 12-20 18-12 6-10 22-6 20 6 12 6 6 24-8 24z`, "#a9c596") + fino(`M${x - 14} 270q6-2 8-8M${x + 10} 272q-6-2-6-8M${x - 2} 280v-14`) + flor(x - 6, 252) + flor(x + 10, 256);
  const batata = (x, y) => p(`M${x - 8} ${y}c-2-8 6-11 11-8 8 0 9 8 4 11-5 4-13 3-15-3z`, "#dcb98c") + fino(`M${x - 2} ${y - 3}h.1M${x + 4} ${y}h.1`);
  const abobora = (x) => p(`M${x} 274c-14-6-28 2-26 13 1 10 14 13 26 9 12 4 25 1 26-9 2-11-12-19-26-13z`, "#efb27c") + p(`M${x} 274c-9 6-9 16 0 22 9-6 9-16 0-22zM${x} 274q0-8 6-10`);
  const colmeia = (x, cor) => p(`M${x + 5} 288v10M${x + 49} 288v10`, "none", 'stroke-width="5"') + p(`M${x} 214h54v74h-54z`, cor) + p(`M${x} 250h54`) + sombra(`M${x} 214h8v74h-8z`) + p(`M${x - 5} 204h64v11h-64z`, "#b4c0c4") + p(`M${x + 14} 278h26v5h-26z`, T) + p(`M${x + 20} 230h14M${x + 20} 262h14`, "none", 'stroke-width="4"');
  const abelha = (x, y) => `<ellipse cx="${x - 1}" cy="${y - 5}" rx="3" ry="4.4" fill="#fff" stroke-width="1.3"/><ellipse cx="${x}" cy="${y}" rx="5.4" ry="3.8" fill="#f0d078" stroke-width="1.6"/>${p(`M${x - 1} ${y - 3}v6M${x + 2} ${y - 3}v6`, "none", 'stroke-width="1.5"')}`;
  const talha = (x, e) => mover(x, 298, `${p("M-17-150h34c0 12 6 18 18 32 18 24 16 62-6 100l-7 18h-44l-7-18c-22-38-24-76-6-100 12-14 18-20 18-32z", "#d9a583")}${sombra("M-17-150h10c-2 40-30 60-10 150h-5l-7-18c-22-38-24-76-6-100 12-14 18-20 18-32z")}
    ${p("M-21-156h42v8h-42z", "#d9a583")}${fino("M-36-112q36 10 72 0M-41-94q41 11 82 0M10-60q12 0 18-8")}${bola(0, -22, 4.5, "#8a6552")}`, e);

  const forca = (dir, ponta) => ({ longe: [[38, -154], [57, -168], 90], perto: [[14, -152], [54, -138], 90],
    objeto: `${vara("M62-178V-40", "#d9b48c", 4)}${p("M53-190h18v12H53z", "none", 'stroke-width="4"')}${ponta}` });
  const forquilha = p("M50-42h24M50-42v38M58-42v40M66-42v40M74-42v38", "none", 'stroke-width="5.4"') + p("M50-42h24M50-42v38M58-42v40M66-42v40M74-42v38", "none", 'stroke="#b4c0c4" stroke-width="1.8"');
  const pa = p("M50-44h24v26c0 10-6 16-12 20-6-4-12-10-12-20z", "#b4c0c4") + fino("M62-40v24");

  const trator = (cor, quem) => `
    ${p("M84 196V96M84 96h70", "none", 'stroke-width="6"')}
    ${gente(108, quem, { y: 346, semPernas: true, longe: [[40, -160], [62, -166], 60], perto: [[18, -154], [50, -166], 60], objeto: `<ellipse cx="64" cy="-168" rx="6" ry="17" fill="none" stroke-width="4" transform="rotate(20 64 -168)"/>${p("M66-164l12 24", "none", 'stroke-width="5"')}` })}
    ${p("M210 176v-44h8v44", "#8a8f9e")}${p("M168 178h84c10 0 14 6 14 16v52H150l-4-34h16z", cor)}${sombra("M150 236h116v10H150z")}${p("M254 190h12M254 200h12M254 210h12M176 192h54M176 202h54")}${p("M262 180h8v10h-8z", "#fbf3e4")}
    ${p("M70 214c10-24 70-28 90 6l4 26h-30z", cor)}
    ${bola(114, 252, 45, "#6b6f66")}${bola(114, 252, 26, "#f3dda0")}${bola(114, 252, 7, "#fbf3e4")}${bola(114, 252, 39, "none", 'stroke-dasharray="7 8" stroke-width="5"')}
    ${bola(240, 270, 27, "#6b6f66")}${bola(240, 270, 14, "#f3dda0")}${bola(240, 270, 4, "#fbf3e4")}`;
  const nuvem = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="none" opacity=".8"/><circle cx="${x + 9}" cy="${y - 13}" r="9" fill="#fff" stroke="none" opacity=".6"/><circle cx="${x + 2}" cy="${y - 30}" r="11" fill="#fff" stroke="none" opacity=".45"/>`;
  const lume = (x) => p(`M${x - 24} 298c-8-14 6-20 6-32 10 6 10 12 12 14 2-10 6-16 6-24 12 10 12 20 12 26 4-2 4-6 4-8 10 8 12 18 6 24z`, "#f0b071") + p(`M${x - 10} 298c-4-8 4-12 6-20 8 6 12 14 8 20z`, "#f3dda0") + p(`M${x - 34} 296l68-6M${x - 34} 290l68 6`, "none", 'stroke-width="8"') + p(`M${x - 34} 296l68-6M${x - 34} 290l68 6`, "none", 'stroke="#b98d68" stroke-width="3.6"');
  const prateleira = (y) => p(`M176 ${y}h150v7h-150z`, "#d9b48c") + p(`M190 ${y + 7}l0 10M312 ${y + 7}v10`);
  const pote = (x, y, cor) => p(`M${x - 10} ${y}v-22q0-4 4-4h12q4 0 4 4v22z`, cor) + p(`M${x - 8} ${y - 32}h16v6h-16z`, "#fbf3e4");

  const novas = {
    // Pomar
    pera: cena(campoB, colher(carla, pera)),
    laranja: cena(campoA, espelho(colher(duarte, laranja, "#a9c596"))),
    pessego: cena(campoB, colher(alice, pessego)),
    cereja: cena(serra, espelho(colher(elsa, cereja))),
    castanha: cena(serra, colher({ ...bento, camisa: "#e0c08f" }, castanha, "#cfc78e", arvore(sitios.map(([x, y]) => ourico(x, y)).join(""), "#c9cf98") + ourico(190, 290) + castanha(212, 292) + ourico(232, 289))),
    mirtilo: cena(campoA, `${passaro(200, 60)}${[196, 262, 326].map((x, k) => mover(x, 298, `${p("M-4 0c-2-20-10-30-14-40M4 0c2-20 10-30 14-40M0 0v-50", "none", 'stroke="#8a6552" stroke-width="3"')}
      ${p("M-26-24c-14-10-8-28 2-30-4-18 12-28 22-22 10-8 26 0 24 16 14 4 14 26 2 34-14 12-38 12-50 2z", k % 2 ? "#a9c596" : "#bcd3a6")}${[[-18, -36], [-8, -58], [6, -44], [16, -62], [20, -34], [-2, -28], [-12, -44]].map(([a, b]) => bola(a, b, 5, "#8ea2d0") + fino(`M${a - 1} ${b - 1}h2`)).join("")}`, 1.25)).join("")}
      ${gente(84, elsa, { longe: [[30, -150], [44, -118]], atras: p("M30-100c2-24 34-24 36 0") + p("M28-98h40l-5 40H33z", "#b5d0da") + [[36, -100], [46, -103], [57, -100]].map(([a, b]) => bola(a, b, 5.5, "#8ea2d0")).join("") + p("M28-98h40l-5 40H33z", "#b5d0da"), perto: [[26, -160], [66, -148], 20], sobre: bola(84, -146, 5, "#8ea2d0") })}${tufo(20)}`),
    flor: cena(campoB, lupa(helio, arvore([...sitios, [262, 118], [232, 124], [270, 154], [206, 136], [264, 82], [294, 148]].map(([x, y]) => flor(x, y)).join(""), "#f3dcd8") + flor(214, 290) + flor(286, 292) + abelha(186, 160) + abelha(318, 74))),
    postes: cena(campoA, bater(fausto, muda(280))),
    podaPomar: cena(serra, podar(irene, nua)),
    lupaPomar: cena(campoB, lupa(alice, arvore(sitios.map(([x, y]) => maca(x, y)).join("")) + maca(214, 290) + maca(292, 290, "#efc08c"))),
    mercado: cena(campoA, `${poste(162, 96)}${poste(322, 96)}${p("M158 226h178v72H158z", "#fbf3e4")}${p("M182 226v72M206 226v72M230 226v72M254 226v72M278 226v72M302 226v72M322 226v72", "none", 'stroke="#e39a84" stroke-width="7" stroke-linecap="butt" opacity=".7"')}${p("M158 226h178v72H158z")}
      ${mover(0, -84, cheia(172, maca) + cheia(256, pera))}${p("M150 214h194v13H150z", "#d9b48c")}
      ${p("M146 86l12-24h178l12 24z", "#fbf3e4")}${[0, 1, 2, 3, 4, 5, 6].map((i) => p(`M${146 + i * 29} 86h29v22c0 12-29 12-29 0z`, i % 2 ? "#fbf3e4" : "#e39a84")).join("")}
      ${p("M192 182v-20h22v14h-22M276 182v-20h22v14h-22", "#fff")}${fino("M197 168h12M281 168h12")}
      ${gente(82, { ...duarte, avental: "#a9c596", riscas: "#e39a84" }, { longe: [[26, -150], [30, -112]], perto: [[32, -166], [62, -192], 30], sobre: maca(70, -209) })}${tufo(20)}`),
    camara: cena(parede, `${p("M160 70h182v228H160z", "#cfe0e6")}${mover(0, 0, cheia(172, maca))}${mover(0, -46, cheia(172, (x, y) => maca(x, y, "#c9d79a")))}${mover(0, -92, cheia(172, maca))}
      ${p("M242 62h104v236H242z", "#f4f7f8")}${sombra("M242 62h8v236h-8z")}${p("M150 56h200v10H150z", "#b4c0c4")}${p("M256 170v40", "none", 'stroke-width="6"')}${p("M298 106v44M279 117l38 22M279 139l38-22M298 114l-6-6M298 114l6-6M298 142l-6 6M298 142l6 6", "none", 'stroke="#8fb0c0" stroke-width="3.6"')}
      ${gente(86, irene, { longe: [[32, -152], [54, -136], 14], atras: prancheta, perto: [[20, -152], [48, -158], 40], sobre: p("M52-160l8-14", "none", 'stroke-width="4"') })}`),
    regaPomar: cena(campoB, regar(carla, muda(196) + muda(246) + muda(296) + gotas)),

    // Horta
    batata: cena(campoA, `${passaro(170, 50)}${batateira(214)}${batateira(268)}${batateira(322)}${caixa(4, 54, batata(18, 262) + batata(34, 260) + batata(46, 263) + batata(26, 256))}
      ${gente(96, joao, forca(1, forquilha))}${p("M138 298c6-8 34-8 42 0z", "#c9a383")}${batata(146, 294)}${batata(176, 292)}`),
    galinhas: cena(campoB, `${passaro(150, 50)}${p("M26 250v48M104 250v48", "none", 'stroke-width="7"')}${p("M18 178h94v76H18z", "#e2bd8f")}${sombra("M18 178h94v8H18z")}${fino("M18 204h94M18 229h94")}${p("M8 180l57-46 57 46z", "#e39a84")}${fino("M34 170h62M50 156h30")}${p("M50 254v-40c0-14 30-14 30 0v40z", "#6b5444")}
      ${vara("M78 254 128 296", "#d9b48c", 5)}${fino("M92 262l-6 8M104 272l-6 8M116 282l-6 8")}${galinha(44, false)}${galinha(152, false, "#e0a98a")}${galinha(196, true)}
      ${p("M176 270h.1M186 262h.1M170 282h.1M190 280h.1M204 252h.1M180 246h.1M206 284h.1", "none", 'stroke="#e0b95a" stroke-width="4"')}
      ${gente(270, lurdes, { vira: true, longe: [[46, -164], [76, -142], 20], perto: [[6, -150], [30, -136], 0], objeto: p("M28-152h42c0 16-8 24-21 24s-21-8-21-24z", "#b5d0da") + p("M32-153q16-9 34 0", "#f0d078") })}${tufo(318)}`),
    porco: cena(campoA, `${p("M158 206h190M158 236h190", "none", 'stroke-width="10"')}${p("M158 206h190M158 236h190", "none", 'stroke="#d9b48c" stroke-width="5.6"')}${poste(158, 188)}${poste(330, 188)}${porco}${p("M196 298c10-5 90-5 104 0z", "#c9a383")}
      ${gente(78, { ...fausto, chapeu: ["palha"], camisa: "#efc1b0" }, { longe: [[30, -150], [44, -116]], atras: p("M30-92c2-26 32-26 34 0") + p("M28-92h38l-5 40H33z", "#b4c0c4") + sombra("M28-92h8l3 40h-6z") + fino("M30-80h34"), perto: [[14, -152], [40, -172], -20] })}${tufo(24)}`),
    coelhos: cena(campoB, `${p("M174 250v48M322 250v48", "none", 'stroke-width="9"')}${p("M164 132h168v120H164z", "#fbf3e4")}${coelho(202, 246, "#d9c3ae")}${coelho(292, 246, "#fff", true)}${coelho(210, 188, "#b9aea4")}
      ${fino([176, 188, 200, 212, 224, 236, 260, 272, 284, 296, 308, 320].map((x) => `M${x} 136v112`).join("") + "M168 148h160M168 162h160M168 176h160M168 206h160M168 220h160M168 234h160", .4)}${p("M164 190h168M248 132v120", "none", 'stroke-width="7"')}${p("M164 190h168M248 132v120", "none", 'stroke="#d9b48c" stroke-width="3"')}${p("M164 132h168v120H164z")}${p("M154 132l12-18h164l12 18z", "#e39a84")}
      ${gente(82, { ...graca, saia: false, calca: "#8fa9b8", cabelo: ["curto", "#d8d4cc"] }, { longe: [[28, -150], [34, -110]], perto: [[24, -160], [60, -146], 10], sobre: mover(74, -150, p("M-6 6C-10-10 0-20 14-20c4 12-4 26-20 26z", "#a9c596") + fino("M-4 4 8-12")) })}${tufo(20)}`),
    milho: cena(campoA, `${passaro(130, 30)}${milheiro(188, 100)}${milheiro(238, 86)}${milheiro(290, 98)}${milheiro(336, 90)}${abobora(262)}
      ${gente(82, lurdes, { longe: [[32, -154], [47, -124]], atras: cesto((x, y) => espiga(x, y, (x - 49) * 2)), perto: [[32, -168], [58, -198], 10], sobre: espiga(66, -216, 16) })}${tufo(24)}`),
    regador: cena(campoB, `${passaro(190, 60)}${p("M152 298c30-12 160-12 188 0z", "#c9a383")}${couve(186, 294, .62)}${couve(240, 294, .7)}${couve(296, 294, .66)}
      ${gente(80, { ...carla, chapeu: ["palha"], cabelo: ["rabo", "#5b4438"] }, { longe: [[38, -154], [56, -124], 20], perto: [[16, -156], [46, -174], 10],
        objeto: `<g transform="rotate(16 60 -140)">${p("M44-158c0-20 30-20 30 0")}${p("M72-126l34-18M72-134l32-15", "none")}${p("M102-154l9 15-5 3-9-15z", "#b5d0da")}${p("M40-158h36l2 42H38z", "#b5d0da")}${sombra("M40-158h8l-2 42h-8z")}${fino("M40-148h36")}</g>`,
        frente: p("M108-120l4 88M114-122l14 84M102-120l-8 84", "none", 'stroke="#8fb0c0" stroke-width="3" stroke-dasharray="7 9"') })}${tufo(24)}`),
    composto: cena(campoA, `${p("M186 232c10-34 34-44 66-44 34 0 60 12 70 44z", "#a98a6c")}${fino("M210 218l12-8M236 206h12M270 204l12 6M292 220h12M250 222l10 4")}${folhinha(222, 204)}${folhinha(258, 194)}${folhinha(284, 212)}${p("M240 200q8-8 14 0", "none", 'stroke="#efb27c" stroke-width="4"')}
      ${[228, 250, 272].map((y) => p(`M182 ${y}h146v15H182z`, "#d9b48c") + fino(`M200 ${y + 7}h20M270 ${y + 8}h26`, .6)).join("")}${poste(180, 214)}${poste(320, 214)}
      ${gente(78, { ...bento, camisa: "#e39a84", chapeu: ["palha"] }, { longe: [[44, -156], [68, -152], -26], perto: [[4, -150], [28, -128], -26], objeto: vara("M12-122 100-166", "#d9b48c", 4) + p("M100-166l8-12M100-166l10 6M108-178l24-8M106-170l26-8M110-160l24-10", "none", 'stroke-width="3.4"') + p("M108-180c6-12 22-12 28-4-6 10-20 12-28 4z", "#e0cb8c") })}${tufo(24)}`),
    colmeias: cena(campoA, `${colmeia(188, "#b5d0da")}${colmeia(272, "#f3dda0")}${abelha(180, 170)}${abelha(226, 186)}${abelha(262, 150)}${abelha(304, 184)}${abelha(212, 128)}${fino("M172 178q-10 10-4 20M254 156q-10 8-18 2", .5)}${flor(176, 288)}${flor(258, 290)}
      ${gente(82, apicultor, { longe: [[32, -150], [48, -120], 0], perto: [[18, -156], [50, -152], 0], sobre: `${p("M52-168h22v34H52z", "#b4c0c4")}${p("M52-168l12-14 16 4-6 10z", "#b4c0c4")}${p("M44-164h8v26h-8z", "#b98d68")}${nuvem(90, -186)}` })}${tufo(24)}`),
    tomate: cena(campoB, `${passaro(140, 40)}${tomateiro(206, 1.35)}${tomateiro(276, 1.5)}${tomateiro(338, 1.3)}
      ${gente(80, { ...joao, chapeu: ["bone", "#8fb0c0"], cachecol: null, cabelo: ["nuca", "#40352f"], pele: M, bigode: null, camisa: "#fbf3e4", riscas: "#e39a84" }, { ...poseCesto((x, y) => bola(x, y, 9, "#e39a84") + p(`M${x} ${y - 9}l-4-2M${x} ${y - 9}l4-2`)), perto: [[28, -164], [64, -170], 0] })}${tufo(24)}`),
    cozinha: cena(parede, `${prateleira(110)}${pote(196, 110, "#e0a98a")}${pote(224, 110, "#a9c596")}${pote(252, 110, "#f3dda0")}${garrafa(286, 110, "#bcc98a")}${p("M330 100v60", "none", 'stroke-width="3"')}${[112, 128, 144, 160].map((y, i) => bola(330 + (i % 2 ? 6 : -6), y, 8, "#eec9a0")).join("")}
      ${lume(236)}${p("M188 210c-8 40 6 56 48 56s56-16 48-56z", "#7a7f86")}${sombra("M188 210c-8 40 6 56 48 56-26-8-34-30-32-56z")}<ellipse cx="236" cy="210" rx="49" ry="9" fill="#c9d79a"/>${p("M184 220c-10-2-10 12 2 12M288 220c10-2 10 12-2 12")}${nuvem(252, 190)}
      ${gente(80, graca, { longe: [[40, -152], [66, -138], 24], perto: [[8, -150], [38, -148], 24], objeto: vara("M34-154 140-94", "#d9b48c", 3.6) })}`),
    ferramentas: cena(parede, `${p("M170 96h170v12H170z", "#d9b48c")}${[196, 236, 276, 316].map((x) => vara(`M${x} 112V232`, "#d9b48c", 4) + bola(x, 102, 2.6, T)).join("")}
      ${p("M184 232h24v24c0 10-6 16-12 20-6-4-12-10-12-20z", "#b4c0c4")}${p("M218 232h36M220 232v16M228 232v16M236 232v16M244 232v16M252 232v16", "none", 'stroke-width="4"')}${p("M262 226h32l-3 16h-14l-6-5z", "#b4c0c4")}${mover(254, 276, forquilha)}
      ${gente(88, { ...alice, chapeu: ["palha"], cabelo: ["rabo", "#6b5444"] }, { longe: [[24, -150], [30, -108]], perto: [[24, -160], [18, -198], 90] })}`),
    regaHorta: cena(campoA, regar({ ...joao, chapeu: ["palha"], cachecol: null }, [196, 246, 296].map((x) => couve(x, 288, .56)).join("") + [176, 222, 270, 320].map((x) => gota(x, 274)).join(""))),
    pulverizarHorta: cena(campoA, pulverizar(fausto, batateira(196) + batateira(250) + batateira(304))),

    // Vinha
    postesVinha: cena(campoB, bater({ ...helio, chapeu: ["palha"], cabelo: ["nuca", "#40352f"] }, muda(280))),
    podaVinha: cena(campoB, podar({ ...bento, camisa: "#dbd1ec" }, cepaNua)),
    pulverizarVinha: cena(campoA, pulverizar({ ...carla, chapeu: ["bone", "#9583ba"], cabelo: ["rabo", "#5b4438"], calca: "#8a8f9e" }, videira)),
    adega: cena(parede, `${janela(150, 46)}${p("M166 288h180v10H166z", "#b98d68")}${pipa(212, 246, 42)}${pipa(300, 246, 42)}${pipa(256, 172, 42)}${p("M322 172h12v-22h-12z", "#fbf3e4")}${p("M328 150v-5")}${p("M328 146c-5-5-1-9 0-13 4 5 5 9 0 13z", "#f0b071")}${p("M316 172h24v6h-24z", "#d9b48c")}
      ${gente(82, helio, { longe: [[26, -150], [30, -110]], perto: [[30, -164], [56, -190], 0], sobre: copo(62, -196, TINTO) })}`),
    prova: cena(campoA, `${mesa(garrafa(196, 214, "#8fa07a") + garrafa(224, 214, "#75566a") + copo(252, 214, BRANCO) + copo(276, 214, TINTO) + p("M292 214c0-14 36-14 40 0z", "#f3dda0") + fino("M302 208h.1M314 206h.1M322 210h.1"), "#dbd1ec")}${folha(190, 60, 20, "#a9c596")}${folha(216, 48, -10, "#bcd3a6")}${cacho(204, 78, 14)}${vara("M150 44q60-10 590 0", "#b98d68", 4)}
      ${gente(84, { ...elsa, chapeu: null, cabelo: ["caracois", "#4a3a34"], calca: "#7f8fa3" }, { longe: [[26, -150], [30, -110]], perto: [[32, -170], [56, -200], 0], sobre: copo(62, -206, BRANCO) })}`),
    pisa: cena(parede, `${janela(28, 60)}${gente(188, { ...duarte, riscas: "#c3b4de" }, { y: 284, longe: [[36, -160], [58, -186], -30] , perto: [[14, -152], [26, -118]] })}${gente(280, { ...carla, chapeu: ["lenco", "#9583ba"], cabelo: ["nuca", "#5b4438"] }, { y: 284, vira: true, longe: [[38, -166], [60, -192], -30], perto: [[12, -152], [28, -120]] })}
      ${Array.from({ length: 17 }, (_, i) => bola(140 + i * 12, 220 - (i % 3) * 4, 7.5, i % 2 ? "#a593c9" : "#c3b4de")).join("")}${p("M126 222h220v76H126z", "#e4dfd6")}${sombra("M126 222h220v9H126z")}${fino("M126 248h220M126 274h220M170 222v26M230 222v26M290 222v26M150 248v26M210 248v26M270 248v26M320 248v26M180 274v24M250 274v24")}
      ${caixa(14, 72, [[26, 263], [40, 259], [54, 262], [70, 260], [34, 252], [60, 251], [47, 249]].map(([x, y], i) => bola(x, y, 7.5, i % 2 ? "#a593c9" : "#c3b4de")).join(""))}`),
    talha: cena(parede, `${p("M150 298V120c0-60 180-60 180 0v178", "#fff", 'opacity=".5"')}${talha(300, 1.08)}${talha(212, 1.2)}${p("M212 272c-20 0-24 2-24 10", "none", `stroke="${TINTO}" stroke-width="4"`)}${p("M174 282h26l-3 16h-20z", "#e0a98a")}
      ${gente(84, { ...bento, colete: "#75669c", suspensorios: null, camisa: "#fbf3e4" }, { longe: [[26, -150], [32, -110]], perto: [[30, -166], [56, -192], 0], sobre: copo(62, -198, TINTO) })}`),
    alambique: cena(parede, `${lume(212)}${p("M176 262h72v12h-72z", "#c98a68")}${p("M212 176c-10-30 4-58 34-56 40 2 50 30 52 86", "none", 'stroke-width="15"')}${p("M212 176c-10-30 4-58 34-56 40 2 50 30 52 86", "none", 'stroke="#dda17c" stroke-width="10.4"')}
      ${p("M174 264c-16-40 4-84 38-88 34 4 54 48 38 88z", "#dda17c")}${sombra("M174 264c-16-40 4-84 38-88-24 16-32 50-22 88z")}${p("M172 222q40 10 80 0")}${p("M194 200q4-10 12-14", "none", 'stroke="#fff" opacity=".8"')}${barril(266)}${mover(0, -46, barril(266))}${p("M272 288h-12v6", "none", 'stroke-width="4"')}${p("M250 290h16v8h-16z", "#fff")}
      ${gente(80, { ...fausto, chapeu: ["boina", "#8b8146"], barba: null, bigode: "#5b4438", avental: "#b5d0da" }, { longe: [[38, -154], [62, -134], 0], perto: [[10, -150], [38, -132], 0], objeto: `${p("M28-142h50v13H28z", "#b98d68")}${p("M34-155h46v13H34z", "#c9a383")}${bola(78, -135.5, 6.5, "#e2bd8f")}${bola(80, -148.5, 6.5, "#e2bd8f")}` })}`),
    sobreiro: cena(campoB, `${galhos([["M250 262C246 240 246 210 250 170", 34], ["M246 176C232 150 218 140 206 112", 16], ["M254 176C270 150 286 140 300 112", 16]], "#a89a8c")}${p("M226 298c4-46 1-72 3-106h42c-2 40-2 66 4 106z", "#cf8f6c")}${sombra("M226 298c4-46 1-72 3-106h9c-2 40 0 66-2 106z")}${p("M229 192l8 5 8-5 8 5 8-5 9 4")}${fino("M250 214v24M258 250v22M244 262v14M206 132l8 8M292 132l-8 8")}
      ${p("M182 118c-22-6-20-32-2-36 0-24 28-34 44-22 12-20 52-20 62 0 20-10 44 4 40 24 18 6 14 32-6 34-10 14-34 14-44 2-12 12-36 12-48 0-12 12-36 12-46-2z", "#a9bf94")}${p("M206 78q8-7 15-2M256 62q9-5 16 1M296 96q9 4 14-3M232 104q8 5 15-1")}
      ${[[284, 290], [288, 280], [284, 270]].map(([x, y]) => p(`M${x} ${y}q26-8 50 0v8q-24-8-50 0z`, "#c9a383")).join("")}
      ${gente(80, { ...duarte, riscas: null, camisa: "#e39a84", chapeu: ["bone", "#8b8146"], cabelo: ["nuca", "#c98a5a"] }, { longe: [[44, -160], [66, -174], -48], perto: [[14, -152], [38, -146], -48], objeto: vara("M30-134 92-202", "#d9b48c", 4) + p("M84-204l18-14c12 4 18 14 16 26l-12-2-14 0z", "#cdd6d8") })}${tufo(24)}`),
    tratorVinha: cena(campoB, `${fino("M-400 150H740M-400 190H740")}${[8, 60, 292, 334].map((x) => vara(`M${x} 296V150`, "#b98d68", 5)).join("")}${[-10, 14, 36, 58, 270, 292, 314, 336].map((x, i) => folha(x, 142 + (i % 2) * 14, i * 25 - 60, i % 2 ? "#a9c596" : "#bcd3a6")).join("")}${cacho(26, 176, 10)}${cacho(312, 176, 10)}
      ${trator("#e39a84", { ...fausto, chapeu: ["bone", "#75669c"] })}${tufo(300)}`),

    // Olival
    lagar: cena(parede, `${janela(270, 40)}${p("M250 260V104", "none", 'stroke-width="13"')}${p("M250 260V104", "none", 'stroke="#b98d68" stroke-width="8.6"')}${p("M170 190h160", "none", 'stroke-width="11"')}${p("M170 190h160", "none", 'stroke="#b98d68" stroke-width="6.6"')}
      ${bola(208, 200, 42, "#d8d4cc")}${bola(208, 200, 33, "none", 'stroke-width="1.7" opacity=".5"')}${bola(208, 200, 7, "#b98d68")}${bola(292, 200, 42, "#d8d4cc")}${bola(292, 200, 33, "none", 'stroke-width="1.7" opacity=".5"')}${bola(292, 200, 7, "#b98d68")}
      ${Array.from({ length: 13 }, (_, i) => azeitona(172 + i * 13, 240, i % 3 ? "#7f8a55" : roxa)).join("")}${p("M156 242h188l-10 56H166z", "#e4dfd6")}${sombra("M156 242h188l-2 9H158z")}${fino("M162 270h176M210 242l2 28M280 242v28")}
      ${gente(78, { ...fausto, chapeu: ["gorro", "#8b8146"], avental: "#fbf3e4" }, { longe: [[40, -152], [64, -142], 0], perto: [[8, -150], [28, -138], 0], objeto: mover(0, -438, caixa(24, 58, [32, 42, 52, 62, 74].map((x, i) => azeitona(x, 260 - (i % 2) * 5, i % 2 ? roxa : "#7f8a55")).join(""))) })}`),
    provaAzeite: cena(parede, `${janela(270, 60)}${mesa([200, 232, 264].map((x) => p(`M${x - 11} 194c-4 12-1 20 4 20h14c5 0 8-8 4-20z`, "#7f9fd0") + p(`M${x - 6} 200q-1 5 1 8`, "none", 'stroke="#fff"')).join("") + garrafa(300, 214, "#bcc06a") + garrafa(324, 214, "#8b9450"))}
      ${gente(84, { ...helio, colete: null, camisa: "#fff", calca: "#8b8146", avental: "#dfe5c0" }, { longe: [[32, -152], [54, -136], 14], atras: prancheta, perto: [[32, -166], [32, -200], 0], frente: p("M20-222c-4 12-1 19 4 19h14c5 0 8-7 4-19z", "#7f9fd0") })}`),
    azeite: cena(parede, `${janela(200, 40)}${p("M288 60h50v60h-50z", "#fbf3e4")}${ramo(312, 90, -40)}${mesa(p("M178 214c-4-20 10-26 30-26 22 0 34 6 30 26z", "#e2bd8f") + fino("M194 194l6 12M208 192l6 12M222 194l5 12") + p("M272 196h48c0 14-10 18-24 18s-24-4-24-18z", "#b5d0da") + azeitona(282, 194) + azeitona(294, 191, roxa) + azeitona(306, 194) + azeitona(312, 193, roxa))}
      ${gente(82, { ...graca, avental: "#e39a84", calca: "#8b8146", camisa: "#fbf3e4" }, { longe: [[28, -150], [36, -112]], perto: [[26, -162], [64, -166], 0], sobre: `<g transform="translate(66 -170) rotate(112)">${mover(0, 24, garrafa(0, 0, "#c9c46a"))}</g>`, frente: p("M104-152q10 6 10 42", "none", `stroke="${OURO}" stroke-width="4"`) })}`),
    sebe: cena(campoA, `${Array.from({ length: 19 }, (_, i) => i * 60 - 420).map((x) => vara(`M${x + 30} 296V210`, "#b9a283", 5)).join("")}${p(`M-416 240V150${Array.from({ length: 21 }, () => "c4-26 52-26 56 0").join("")}V240${Array.from({ length: 21 }, () => "c-6 14-50 14-56 0").join("")}z`, "#c3cda2")}
      ${[[-20, 170], [30, 200], [180, 160], [290, 176], [320, 210], [34, 156]].map(([x, y], i) => ramo(x, y, i * 17 - 40)).join("")}${[[14, 180], [50, 222], [300, 196], [326, 168], [276, 220], [190, 178]].map(([x, y], i) => azeitona(x, y, i % 2 ? roxa : "#7f8a55")).join("")}
      ${trator("#a9c0a0", { ...carla, chapeu: ["bone", "#e39a84"], cabelo: ["rabo", "#5b4438"] })}${tufo(300)}`),
    plantar: cena(campoB, `${passaro(200, 50)}${p("M178 298c12-14 74-14 88 0z", "#c9a383")}${vara("M236 290V130", "#d9b48c", 4)}${p("M222 292C224 240 220 200 222 150", "none", 'stroke-width="7"')}${p("M222 292C224 240 220 200 222 150", "none", 'stroke="#b9a283" stroke-width="3"')}
      ${mover(222, 140, ramo(0, 0, -90))}${ramo(204, 172, -150)}${ramo(244, 166, -30)}${ramo(206, 204, -160)}${ramo(242, 200, -24)}${p("M218 220q12-6 22 0")}
      ${p("M286 262h40l-6 36h-28z", "#e0a98a")}${p("M282 254h48v9h-48z", "#e0a98a")}${p("M306 254v-60")}${ramo(306, 200, -90)}${ramo(294, 226, -150)}${ramo(320, 224, -30)}
      ${gente(82, { ...alice, camisa: "#f3dda0", chapeu: ["bone", "#8fae7c"], cabelo: ["rabo", "#a8705a"] }, forca(1, pa))}${p("M122 298c6-9 34-9 42 0z", "#c9a383")}${tufo(24)}`),
    milenar: cena(campoA, `${p("M168 298c20-14 22-40 14-70-8-28 2-52-14-80l22-10c10 14 16 26 18 40 8-16 10-34 6-58h26c-2 24 2 42 12 58 4-20 14-34 30-46l18 14c-18 20-22 44-18 70 6 34 20 62 46 82z", "#b9a283")}${sombra("M168 298c20-14 22-40 14-70-8-28 2-52-14-80l10-4c18 30 10 54 20 84 8 30 4 54-8 70z")}
      ${fino("M206 292c10-30-4-54 6-88M232 294c-8-30 6-60-2-96M256 292c-10-34 4-54-2-78M278 294c-8-20-14-34-14-56")}${p("M218 262c-4-20 4-36 12-36s12 20 6 40c-4 10-14 8-18-4z", "#8f7a60")}
      ${p("M150 150c-20-4-20-28-4-34-6-22 16-38 34-28 12-26 52-28 64-6 18-14 50-6 50 16 22-4 36 18 24 34 12 14-2 34-20 28-12 14-38 12-46-2-14 14-42 12-52-4-14 14-42 12-50-4z", "#c3cda2")}${p("M170 104q7-7 15-3M250 90q9-4 15 3M214 128q8 5 15-1")}${ramo(196, 118, -12)}${ramo(240, 112, 10)}${ramo(284, 122, -14)}${ramo(170, 134, 8)}${azeitona(220, 104, roxa)}${azeitona(262, 138)}${azeitona(304, 138, roxa)}
      ${gente(58, { ...bento, camisa: "#dfe5c0" }, { longe: [[42, -172], [74, -196], -30], perto: [[2, -150], [22, -124]] })}${gente(118, { ...carla, cabelo: ["carrapito", "#8a6552"], pele: F, jardineiras: true, calca: "#e39a84", camisa: "#fbf3e4" }, { e: .6, longe: [[36, -170], [62, -198], -30], perto: [[8, -150], [26, -118]] })}`),
    podaOlival: cena(campoB, podar({ ...elsa, chapeu: ["bone", "#e39a84"], camisa: "#f3dda0" }, oliveira) ),
    lupaOlival: cena(campoB, lupa({ ...duarte, riscas: "#a9c596", oculos: true }, oliveira)),
    cestoOlival: cena(campoA, `${passaro(130, 30)}${oliveira}${gente(80, { ...lurdes, chapeu: ["lenco", "#e39a84"], camisa: "#fbf3e4", calca: "#8fb0c0" }, { ...poseCesto((x, y) => azeitona(x - 4, y) + azeitona(x + 5, y - 2, roxa) + azeitona(x, y - 5)), perto: [[32, -168], [66, -182], 0] })}${tufo(24)}${tufo(160)}`),
    regaOlival: cena(campoA, regar({ ...helio, camisa: "#efc1b0", chapeu: ["palha"], cabelo: ["nuca", "#40352f"] }, [196, 250, 304].map((x) => vara(`M${x} 290V200`, "#b9a283", 4) + p(`M${x - 18} 214c-12-8-8-24 2-26 0-16 14-22 20-14 12-6 22 6 18 18 10 6 6 20-4 22-10 8-28 8-36 0z`, "#c3cda2") + ramo(x, 196, -20)).join("") + gotas)),
  };

  return { pomar, horta, vinha, olival, ...novas };
})();
