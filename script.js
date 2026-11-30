const API_BASE_URL = "https://dragonball-api.com/api/characters";

// Elementos da interface (DOM)
const statusEl = document.getElementById("status");
const conteudoQuizEl = document.getElementById("conteudo-quiz");
const imgEl = document.getElementById("personagem-img");
const dicaEl = document.getElementById("dica");
const opcoesEl = document.getElementById("opcoes");
const feedbackEl = document.getElementById("feedback");
const btnProximo = document.getElementById("btn-proximo");
const pontosEl = document.getElementById("pontos");
const sequenciaEl = document.getElementById("sequencia");

// Estado do jogo
let listaPersonagens = [];
let personagemAtual = null;
let pontos = 0;
let sequencia = 0;

// 1. Busca personagens da Dragon Ball API
async function carregarPersonagens() {
  try {
    statusEl.textContent = "Carregando personagens da API...";
    statusEl.classList.remove("escondido");
    conteudoQuizEl.classList.add("escondido");

    const resposta = await fetch(`${API_BASE_URL}?limit=58`);

    if (!resposta.ok) {
      throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    const json = await resposta.json();

    // Na Dragon Ball API, o array de personagens fica dentro de "items"
    listaPersonagens = json.items.filter(
      (p) => typeof p.image === "string" && p.image.startsWith("http")
    );

    if (listaPersonagens.length < 4) {
      throw new Error("Poucos personagens retornados pela API.");
    }

    statusEl.classList.add("escondido");
    conteudoQuizEl.classList.remove("escondido");
    novaRodada();
  } catch (erro) {
    statusEl.innerHTML = `Erro ao conectar: <strong>${erro.message}</strong>.<br>Abra o Console (F12) para mais detalhes.`;
    console.error("Detalhe do erro:", erro);
  }
}

// 2. Monta uma nova rodada
// 2. Monta uma nova rodada
function novaRodada() {
  feedbackEl.textContent = "";
  btnProximo.classList.add("escondido");
  opcoesEl.innerHTML = "";

  const embaralhados = [...listaPersonagens].sort(() => Math.random() - 0.5);
  const selecionados = embaralhados.slice(0, 4);

  // CORREÇÃO AQUI: adicionado o [0]
  personagemAtual = selecionados[0];
  const alternativas = [...selecionados].sort(() => Math.random() - 0.5);

  imgEl.src = personagemAtual.image;
  dicaEl.textContent = gerarDica(personagemAtual);

  alternativas.forEach((personagem) => {
    const botao = document.createElement("button");
    botao.className = "opcao-btn";
    botao.textContent = personagem.name;
    botao.addEventListener("click", () => verificarResposta(botao, personagem));
    opcoesEl.appendChild(botao);
  });
}


// 3. Gera dica com base nos atributos da API
function gerarDica(personagem) {
  const raca = personagem.race ? `Raça: ${personagem.race}` : "";
  const afiliacao = personagem.affiliation ? `Afiliação: ${personagem.affiliation}` : "";

  if (raca && afiliacao) {
    return `Dica: ${raca} | ${afiliacao}`;
  }
  return raca || afiliacao || "Dica: Guerreiro do universo Dragon Ball!";
}

// 4. Valida a resposta
function verificarResposta(botaoClicado, escolhido) {
  const todosBotoes = document.querySelectorAll(".opcao-btn");
  todosBotoes.forEach((btn) => (btn.disabled = true));

  if (escolhido.id === personagemAtual.id) {
    botaoClicado.classList.add("correta");
    pontos += 10;
    sequencia += 1;
    feedbackEl.textContent = "🎉 Acertou!";
    feedbackEl.style.color = "#27ae60";
  } else {
    botaoClicado.classList.add("errada");
    sequencia = 0;
    feedbackEl.textContent = `❌ Errou! Era ${personagemAtual.name}.`;
    feedbackEl.style.color = "#c0392b";

    todosBotoes.forEach((btn) => {
      if (btn.textContent === personagemAtual.name) {
        btn.classList.add("correta");
      }
    });
  }

  pontosEl.textContent = pontos;
  sequenciaEl.textContent = sequencia;
  btnProximo.classList.remove("escondido");
}

btnProximo.addEventListener("click", novaRodada);
carregarPersonagens();
