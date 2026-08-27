// Aplicação da demonstração: seleção de unidade -> checklist -> resultado.
// Sem dependências. As regras de nota espelham o motor em src/checklist/.

"use strict";

// ------------------------------ estado ------------------------------------
let lojaAtual = null;
let respostas = {}; // id -> { valor: "sim"|"nao"|"na", obs: string }

// ------------------------------ regras de nota ----------------------------
function notaPonderada(perguntas, resp) {
  let aplicaveis = 0, conformes = 0;
  for (const p of perguntas) {
    const v = resp[p.id] && resp[p.id].valor;
    if (v === "sim" || v === "nao") aplicaveis += p.peso;
    if (v === "sim") conformes += p.peso;
  }
  if (aplicaveis === 0) return null; // tudo N/A: sem nota
  return Math.round((conformes / aplicaveis) * 1000) / 10;
}

function notasPorPilar(resp) {
  const grupos = {};
  for (const p of PERGUNTAS) (grupos[p.pilar] = grupos[p.pilar] || []).push(p);
  const saida = {};
  for (const [pilar, pergs] of Object.entries(grupos)) saida[pilar] = notaPonderada(pergs, resp);
  return saida;
}

function classificar(nota) {
  if (nota === null) return { rotulo: "sem nota", classe: "neutro", cor: "#9aa4b2" };
  if (nota >= META_PCT) return { rotulo: "ok", classe: "ok", cor: "var(--ok)" };
  if (nota >= META_PCT - LIMIAR_CRITICO_PP) return { rotulo: "atenção", classe: "atencao", cor: "var(--atencao)" };
  return { rotulo: "crítico", classe: "critico", cor: "var(--critico)" };
}

function fmtPct(v) {
  return v === null ? "sem nota" : v.toFixed(1).replace(".", ",") + "%";
}

function fmtData(iso) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a.slice(2)}`;
}

// ------------------------------ telas -------------------------------------
function mostrar(tela) {
  document.querySelectorAll(".tela").forEach(t => t.classList.remove("ativa"));
  document.getElementById(tela).classList.add("ativa");
  document.getElementById("rodape").style.display = tela === "tela-checklist" ? "block" : "none";
  window.scrollTo(0, 0);
}

// Tela 1: seleção de unidade
function renderLojas() {
  const grade = document.getElementById("grade-lojas");
  grade.innerHTML = "";
  for (const loja of LOJAS) {
    const ultima = loja.historico[loja.historico.length - 1];
    const cls = ultima ? classificar(ultima.nota) : classificar(null);
    const cartao = document.createElement("button");
    cartao.className = "cartao-loja";
    cartao.innerHTML = `
      <div class="nome">${loja.nome}</div>
      <div class="endereco">${loja.endereco}</div>
      <div class="ultima">Última visita: ${ultima ? fmtData(ultima.data) : "nenhuma"}
        ${ultima ? `<span class="chip ${cls.classe}">${fmtPct(ultima.nota)}</span>` : ""}
      </div>
      <div class="acao">Iniciar visita →</div>`;
    cartao.onclick = () => iniciarVisita(loja);
    grade.appendChild(cartao);
  }
}

function iniciarVisita(loja) {
  lojaAtual = loja;
  respostas = {};
  document.getElementById("loja-atual").textContent = loja.nome;
  renderChecklist();
  mostrar("tela-checklist");
}

// Tela 2: checklist
function renderChecklist() {
  const area = document.getElementById("area-pilares");
  area.innerHTML = "";
  const grupos = {};
  for (const p of PERGUNTAS) (grupos[p.pilar] = grupos[p.pilar] || []).push(p);

  for (const [pilar, pergs] of Object.entries(grupos)) {
    const bloco = document.createElement("section");
    bloco.className = "pilar";
    bloco.innerHTML = `<h3>${pilar}</h3>`;
    for (const p of pergs) {
      const linha = document.createElement("div");
      linha.className = "pergunta";
      linha.id = `pergunta-${p.id}`;
      linha.innerHTML = `
        <div class="texto">${p.texto}</div>
        <div class="opcoes">
          <button data-v="sim">Sim</button>
          <button data-v="nao">Não</button>
          <button data-v="na">N/A</button>
        </div>
        <div class="obs" style="display:none">
          <input type="text" placeholder="Observação (o que foi visto)" value="">
        </div>`;
      linha.querySelectorAll(".opcoes button").forEach(btn => {
        btn.onclick = () => responder(p.id, btn.dataset.v);
      });
      linha.querySelector(".obs input").oninput = e => {
        if (respostas[p.id]) respostas[p.id].obs = e.target.value;
      };
      area.appendChild(bloco);
      bloco.appendChild(linha);
    }
  }
  atualizarProgresso();
}

function responder(id, valor) {
  const anterior = respostas[id];
  respostas[id] = { valor, obs: (anterior && anterior.obs) || "" };
  const linha = document.getElementById(`pergunta-${id}`);
  linha.classList.remove("pendente-destaque");
  linha.querySelectorAll(".opcoes button").forEach(b => {
    b.className = b.dataset.v === valor ? `sel-${valor}` : "";
  });
  // Observação aparece para "não" (obrigatória na prática) e fica opcional em N/A.
  const obs = linha.querySelector(".obs");
  obs.style.display = valor === "nao" || valor === "na" ? "block" : "none";
  if (valor === "nao") obs.querySelector("input").focus();
  atualizarProgresso();
}

function pendentes() {
  return PERGUNTAS.filter(p => !respostas[p.id]);
}

function atualizarProgresso() {
  const total = PERGUNTAS.length;
  const feitas = total - pendentes().length;
  document.getElementById("progresso-texto").textContent = `${feitas} de ${total} respondidas`;
  document.getElementById("barra-progresso").style.width = `${(feitas / total) * 100}%`;
  const btn = document.getElementById("btn-concluir");
  btn.classList.toggle("incompleto", feitas < total);
  btn.textContent = feitas < total ? `Concluir visita (${total - feitas} pendentes)` : "Concluir visita";
}

function preencherExemplo() {
  for (const [id, r] of Object.entries(VISITA_EXEMPLO)) {
    respostas[id] = { valor: r.valor, obs: r.obs || "" };
    const linha = document.getElementById(`pergunta-${id}`);
    linha.querySelectorAll(".opcoes button").forEach(b => {
      b.className = b.dataset.v === r.valor ? `sel-${r.valor}` : "";
    });
    const obs = linha.querySelector(".obs");
    obs.style.display = r.valor === "nao" || r.valor === "na" ? "block" : "none";
    obs.querySelector("input").value = r.obs || "";
  }
  atualizarProgresso();
  aviso("Visita de exemplo preenchida");
}

function concluirVisita() {
  const faltam = pendentes();
  if (faltam.length > 0) {
    // Regra da ferramenta: sem visita completa não existe nota oficial.
    faltam.forEach(p => document.getElementById(`pergunta-${p.id}`).classList.add("pendente-destaque"));
    document.getElementById(`pergunta-${faltam[0].id}`).scrollIntoView({ behavior: "smooth", block: "center" });
    aviso(`${faltam.length} pergunta(s) sem resposta. Nota oficial só com a visita completa.`);
    return;
  }
  renderResultado();
  mostrar("tela-resultado");
}

// Tela 3: resultado
function renderResultado() {
  const geral = notaPonderada(PERGUNTAS, respostas);
  const cls = classificar(geral);

  const anel = document.getElementById("anel");
  anel.style.setProperty("--pct", geral === null ? 0 : geral);
  anel.style.setProperty("--cor", cls.cor);
  document.getElementById("nota-geral").textContent = geral === null ? "s/n" : fmtPct(geral).replace("%", "");
  document.getElementById("resultado-loja").textContent = lojaAtual.nome;
  const status = geral !== null && geral >= META_PCT ? "Acima da meta" : "Abaixo da meta";
  const chipStatus = document.getElementById("chip-status");
  chipStatus.textContent = `${status} (${META_PCT}%)`;
  chipStatus.className = `chip ${cls.classe}`;

  // Pilares
  const areaPilares = document.getElementById("resultado-pilares");
  areaPilares.innerHTML = "";
  for (const [pilar, nota] of Object.entries(notasPorPilar(respostas))) {
    const c = classificar(nota);
    const linha = document.createElement("div");
    linha.className = "linha-pilar";
    linha.innerHTML = `
      <div class="nome">${pilar}</div>
      <div class="trilha"><div class="preenchimento" style="width:${nota === null ? 0 : nota}%; background:${c.cor}"></div></div>
      <div class="valor"><span class="chip ${c.classe}">${fmtPct(nota)}</span></div>`;
    areaPilares.appendChild(linha);
  }

  // Não conformes
  const nc = PERGUNTAS.filter(p => respostas[p.id] && respostas[p.id].valor === "nao");
  const cartaoNc = document.getElementById("cartao-nc");
  const areaNc = document.getElementById("resultado-nc");
  areaNc.innerHTML = "";
  cartaoNc.style.display = nc.length ? "block" : "none";
  for (const p of nc) {
    const obs = respostas[p.id].obs;
    const item = document.createElement("div");
    item.className = "item-nc";
    item.innerHTML = `<div class="marcador">✕</div>
      <div><div><b>[${p.pilar}]</b> ${p.texto}</div>
      ${obs ? `<div class="obs-texto">${obs}</div>` : ""}</div>`;
    areaNc.appendChild(item);
  }

  // Histórico + visita atual
  const historico = [...lojaAtual.historico, { data: "hoje", nota: geral, atual: true }]
    .filter(h => h.nota !== null);
  const areaHist = document.getElementById("resultado-historico");
  areaHist.innerHTML = "";
  const maior = Math.max(...historico.map(h => h.nota), META_PCT);
  for (const h of historico) {
    const col = document.createElement("div");
    col.className = "coluna-hist" + (h.atual ? " atual" : "");
    col.innerHTML = `
      <div class="num">${fmtPct(h.nota).replace("%", "")}</div>
      <div class="barra" style="height:${(h.nota / maior) * 100}%"></div>
      <div class="quando">${h.atual ? "esta visita" : fmtData(h.data)}</div>`;
    areaHist.appendChild(col);
  }
  const anteriores = lojaAtual.historico;
  const delta = document.getElementById("resultado-delta");
  if (geral !== null && anteriores.length) {
    const d = Math.round((geral - anteriores[anteriores.length - 1].nota) * 10) / 10;
    const sinal = d >= 0 ? "+" : "";
    delta.innerHTML = `<b class="${d >= 0 ? "pos" : "neg"}">${sinal}${String(d).replace(".", ",")} pp</b> em relação à visita anterior.`;
  } else {
    delta.textContent = "";
  }
}

function textoRelatorio() {
  const geral = notaPonderada(PERGUNTAS, respostas);
  const L = [];
  L.push(`Visita operacional | ${lojaAtual.nome}`);
  L.push(`Nota geral: ${fmtPct(geral)} (meta ${META_PCT}%)`);
  L.push("");
  L.push("Por pilar:");
  for (const [pilar, nota] of Object.entries(notasPorPilar(respostas))) {
    L.push(`  ${pilar}: ${fmtPct(nota)} (${classificar(nota).rotulo})`);
  }
  const nc = PERGUNTAS.filter(p => respostas[p.id] && respostas[p.id].valor === "nao");
  if (nc.length) {
    L.push("");
    L.push("Itens não conformes:");
    for (const p of nc) {
      const obs = respostas[p.id].obs;
      L.push(`  - [${p.pilar}] ${p.texto}${obs ? `: ${obs}` : ""}`);
    }
  }
  return L.join("\n");
}

function copiarRelatorio() {
  const texto = textoRelatorio();
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(
      () => aviso("Relatório copiado. É este texto que iria para o canal do time."),
      () => aviso("Não foi possível copiar automaticamente.")
    );
  } else {
    aviso("Cópia automática indisponível neste navegador.");
  }
}

// ------------------------------ util ---------------------------------------
let avisoTimer = null;
function aviso(msg) {
  const el = document.getElementById("aviso");
  el.textContent = msg;
  el.classList.add("visivel");
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => el.classList.remove("visivel"), 3200);
}

// ------------------------------ início --------------------------------------
document.getElementById("btn-concluir").onclick = concluirVisita;
document.getElementById("btn-exemplo").onclick = preencherExemplo;
document.getElementById("btn-voltar").onclick = () => mostrar("tela-lojas");
document.getElementById("btn-nova-visita").onclick = () => mostrar("tela-lojas");
document.getElementById("btn-copiar").onclick = copiarRelatorio;
renderLojas();
mostrar("tela-lojas");
