
// ==========================================
// AMIGO OCULTO DA FAMÍLIA
// Conexão com Supabase
// Sorteios independentes por categoria
// ==========================================


// 1. CONEXÃO COM O BANCO

const SUPABASE_URL = "https://ojmljfbikcjmwpdzpprc.supabase.co";

const SUPABASE_KEY = "sb_publishable_7cxkn6bEJWlHDzFMeapC-A_30jY2IIW";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// 2. PARTICIPANTES
// Somente os participantes ativos do sorteio.

const participantes = {
    adultos: [
        "Cristiana",
        "Regina",
        "Cleusa",
        "Nívia",
        "Nivaldo",
        "Wellington",
        "Reginaldo",
        "Janaina",
        "Nícolas"
    ],

    criancas: [
        "Thiago",
        "Pedro",
        "Lucas",
        "Miguel",
        "Camila"
    ]
};


// 3. ELEMENTOS DO HTML

const listaParticipantes = document.getElementById("listaParticipantes");
const nomeConsulta = document.getElementById("nomeConsulta");
const codigoConsulta = document.getElementById("codigoConsulta");
const btnEntrar = document.getElementById("btnEntrar");
const btnSair = document.getElementById("btnSair");
const mensagemConsulta = document.getElementById("mensagemConsulta");
const areaAnimais = document.getElementById("areaAnimais");
const painelAnimais = document.getElementById("painelAnimais");
const resultadoIndividual = document.getElementById("resultadoIndividual");
const contadorAnimais = document.getElementById("contadorAnimais");
const estoqueAnimais = document.getElementById("estoqueAnimais");
const contadorEstoque = document.getElementById("contadorEstoque");


// 4. SESSÃO

let tokenAtual = localStorage.getItem("amigoOcultoToken");
let nomeAtual = localStorage.getItem("amigoOcultoNome");


// 5. MOSTRAR PARTICIPANTES

function mostrarParticipantes() {

    listaParticipantes.innerHTML = "";

    function criarGrupo(titulo, nomes, emoji) {

        const cabecalho = document.createElement("div");

        cabecalho.className = "col-12 mt-3";

        const subtitulo = document.createElement("h3");

        subtitulo.className = "text-center";
        subtitulo.textContent = emoji + " " + titulo;

        cabecalho.appendChild(subtitulo);
        listaParticipantes.appendChild(cabecalho);

        nomes.forEach(function(nome) {

            const coluna = document.createElement("div");

            coluna.className = "col";

            const item = document.createElement("div");

            item.className = "participant-item";
            item.textContent = "🎄 " + nome;

            coluna.appendChild(item);
            listaParticipantes.appendChild(coluna);

        });

    }

    criarGrupo(
        "Adultos",
        participantes.adultos,
        "🎁"
    );

    criarGrupo(
        "Crianças",
        participantes.criancas,
        "🧸"
    );

}


// 6. MENSAGENS

function mostrarMensagem(elemento, mensagem, tipo = "info") {

    if (!elemento) {
        return;
    }

    elemento.innerHTML = "";

    const alerta = document.createElement("div");

    alerta.className = "alert alert-" + tipo;
    alerta.textContent = mensagem;

    elemento.appendChild(alerta);

}


// 7. ENTRAR

async function entrar() {

    const nome = nomeConsulta.value.trim();
    const codigo = codigoConsulta.value.trim();

    if (!nome || !codigo) {

        mostrarMensagem(
            mensagemConsulta,
            "Informe seu nome e seu código de acesso.",
            "warning"
        );

        return;
    }

    btnEntrar.disabled = true;
    btnEntrar.textContent = "Verificando...";

    try {

        const { data, error } = await supabaseClient.rpc(
            "login_participant",
            {
                p_name: nome,
                p_code: codigo
            }
        );

        if (error) {
            throw error;
        }

        if (!data || typeof data !== "string") {
            throw new Error("Não foi possível iniciar sua sessão.");
        }

        tokenAtual = data;
        nomeAtual = nome;

        localStorage.setItem("amigoOcultoToken", tokenAtual);
        localStorage.setItem("amigoOcultoNome", nomeAtual);

        codigoConsulta.value = "";

        await carregarConta();

    } catch (erro) {

        mostrarMensagem(
            mensagemConsulta,
            erro.message || "Não foi possível entrar. Confira seus dados.",
            "danger"
        );

    } finally {

        btnEntrar.disabled = false;
        btnEntrar.textContent = "Entrar";

    }

}


// 8. CARREGAR CONTA

async function carregarConta() {

    if (!tokenAtual) {
        return;
    }

    mensagemConsulta.innerHTML = "";

    areaAnimais.classList.remove("hidden");

    btnEntrar.classList.add("hidden");
    btnSair.classList.remove("hidden");

    nomeConsulta.disabled = true;
    codigoConsulta.disabled = true;

    mostrarMensagem(
        mensagemConsulta,
        "Olá, " + (nomeAtual || "participante") + "! Sua sessão está ativa.",
        "success"
    );

    await carregarResultado();

}


// 9. CONSULTAR RESULTADO INDIVIDUAL

async function carregarResultado() {

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_my_result",
            {
                p_token: tokenAtual
            }
        );

        if (error) {
            throw error;
        }

        const resultado = data && data.length > 0
            ? data[0]
            : null;

        resultadoIndividual.innerHTML = "";
        painelAnimais.innerHTML = "";

        // O sorteio ainda não foi realizado.

        if (!resultado || !resultado.drawn_name) {

            contadorAnimais.textContent =
                "O sorteio ainda não foi liberado. Aguarde! ❤️";

            await carregarEstoque();

            return false;

        }

        // O participante já escolheu seu animal.

        if (resultado.animal_name && resultado.drawn_name) {

            mostrarResultado(resultado);

            await carregarEstoque();

            return true;

        }

        // O sorteio foi realizado, mas o participante
        // ainda precisa escolher seu animal.

        await carregarAnimaisDisponiveis();

        await carregarEstoque();

        return false;

    } catch (erro) {

        mostrarMensagem(
            mensagemConsulta,
            erro.message || "Não foi possível consultar seu resultado.",
            "danger"
        );

        return false;

    }

}


// 10. CARREGAR ANIMAIS DISPONÍVEIS

async function carregarAnimaisDisponiveis() {

    painelAnimais.innerHTML = "";
    resultadoIndividual.innerHTML = "";

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_available_animals",
            {
                p_token: tokenAtual
            }
        );

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {

            contadorAnimais.textContent =
                "Não existem animais disponíveis para sua categoria.";

            return;

        }

        contadorAnimais.textContent =
            data.length + " animais disponíveis para escolha.";

        data.forEach(function(animal) {

            const coluna = document.createElement("div");

            coluna.className = "col";

            const botao = document.createElement("button");

            botao.type = "button";
            botao.className = "animal-card";

            const emoji = document.createElement("span");

            emoji.className = "animal-emoji";
            emoji.textContent = animal.animal_emoji;

            const nome = document.createElement("span");

            nome.className = "animal-name";
            nome.textContent = animal.animal_name;

            botao.appendChild(emoji);
            botao.appendChild(nome);

            botao.addEventListener("click", function() {

                escolherAnimal(animal.animal_id, botao);

            });

            coluna.appendChild(botao);

            painelAnimais.appendChild(coluna);

        });

    } catch (erro) {

        contadorAnimais.textContent =
            "Não foi possível carregar os animais.";

        mostrarMensagem(
            mensagemConsulta,
            erro.message || "Não foi possível carregar os animais.",
            "warning"
        );

    }

}


// 11. ESCOLHER ANIMAL

async function escolherAnimal(animalId, botao) {

    const confirmar = confirm(
        "Deseja escolher este animal? Essa escolha não poderá ser desfeita."
    );

    if (!confirmar) {
        return;
    }

    const botoes = painelAnimais.querySelectorAll("button");

    botoes.forEach(function(item) {
        item.disabled = true;
    });

    botao.textContent = "Escolhendo...";

    try {

        const { data, error } = await supabaseClient.rpc(
            "choose_animal",
            {
                p_token: tokenAtual,
                p_animal_id: animalId
            }
        );

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            throw new Error("Não foi possível confirmar sua escolha.");
        }

        await carregarResultado();

        mostrarMensagem(
            mensagemConsulta,
            "Sua escolha foi registrada com sucesso!",
            "success"
        );

    } catch (erro) {

        mostrarMensagem(
            mensagemConsulta,
            erro.message || "Erro ao escolher o animal.",
            "danger"
        );

        await carregarAnimaisDisponiveis();
        await carregarEstoque();

    }

}


// 12. MOSTRAR RESULTADO

function mostrarResultado(resultado) {

    painelAnimais.innerHTML = "";

    contadorAnimais.textContent =
        "Você já realizou sua escolha!";

    const caixa = document.createElement("div");

    caixa.className = "animal-result";

    const titulo = document.createElement("h3");

    titulo.textContent = "🎉 Seu amigo oculto é...";

    const emoji = document.createElement("div");

    emoji.style.fontSize = "65px";
    emoji.textContent = resultado.animal_emoji;

    const animal = document.createElement("h4");

    animal.textContent = resultado.animal_name;

    const nome = document.createElement("h2");

    nome.className = "titulo mt-3";
    nome.textContent = resultado.drawn_name;

    const aviso = document.createElement("p");

    aviso.className = "mt-3 mb-0";

    aviso.textContent =
        "Guarde essa surpresa! Não conte a ninguém quem você tirou. ❤️";

    caixa.appendChild(titulo);
    caixa.appendChild(emoji);
    caixa.appendChild(animal);
    caixa.appendChild(nome);
    caixa.appendChild(aviso);

    resultadoIndividual.innerHTML = "";

    resultadoIndividual.appendChild(caixa);

}


// 13. ESTOQUE DE ANIMAIS

async function carregarEstoque() {

    if (!tokenAtual) {
        return;
    }

    estoqueAnimais.innerHTML = "";

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_animal_stock",
            {
                p_token: tokenAtual
            }
        );

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {

            contadorEstoque.textContent =
                "Todos os animais da sua categoria já foram escolhidos!";

            return;

        }

        contadorEstoque.textContent =
            data.length + " animais ainda disponíveis na sua categoria.";

        data.forEach(function(animal) {

            const coluna = document.createElement("div");

            coluna.className = "col";

            const card = document.createElement("div");

            card.className = "animal-card";
            card.style.cursor = "default";

            const emoji = document.createElement("span");

            emoji.className = "animal-emoji";
            emoji.textContent = animal.animal_emoji;

            const nome = document.createElement("span");

            nome.className = "animal-name";
            nome.textContent = animal.animal_name;

            card.appendChild(emoji);
            card.appendChild(nome);

            coluna.appendChild(card);

            estoqueAnimais.appendChild(coluna);

        });

    } catch (erro) {

        contadorEstoque.textContent =
            "Não foi possível consultar o estoque.";

    }

}


// 14. SAIR

function sair() {

    const confirmar = confirm(
        "Deseja sair da sua conta?"
    );

    if (!confirmar) {
        return;
    }

    localStorage.removeItem("amigoOcultoToken");
    localStorage.removeItem("amigoOcultoNome");

    tokenAtual = null;
    nomeAtual = null;

    nomeConsulta.disabled = false;
    codigoConsulta.disabled = false;

    nomeConsulta.value = "";
    codigoConsulta.value = "";

    btnEntrar.classList.remove("hidden");
    btnSair.classList.add("hidden");

    areaAnimais.classList.add("hidden");

    painelAnimais.innerHTML = "";
    resultadoIndividual.innerHTML = "";
    estoqueAnimais.innerHTML = "";

    contadorAnimais.textContent = "";

    contadorEstoque.textContent =
        "Entre com seu código para consultar o estoque.";

    mensagemConsulta.innerHTML = "";

}


// 15. EVENTOS

btnEntrar.addEventListener("click", entrar);

btnSair.addEventListener("click", sair);


// 16. INICIALIZAÇÃO

mostrarParticipantes();

if (tokenAtual) {

    carregarConta();

}
