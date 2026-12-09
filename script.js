
// ==========================================
// AMIGO OCULTO DA FAMÍLIA CARVALHO 2026
// JavaScript + Supabase
// ==========================================


// 1. CONEXÃO COM O SUPABASE

const SUPABASE_URL = "https://ojmljfbikcjmwpdzpprc.supabase.co";

const SUPABASE_KEY = "sb_publishable_7cxkn6bEJWlHDzFMeapC-A_30jY2IIW";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// 2. PARTICIPANTES

const adultos = [
    "Cristiana",
    "Regina",
    "Cleusa",
    "Nívia",
    "Nivaldo",
    "Wellington",
    "Reginaldo",
    "Janaina"
];

const criancas = [
    "Thiago",
    "Pedro",
    "Lucas",
    "Miguel",
    "Camila"
];


// 3. ELEMENTOS DO HTML

const listaAdultos = document.getElementById("listaAdultos");
const listaCriancas = document.getElementById("listaCriancas");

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


// 4. SESSÃO DO PARTICIPANTE

let tokenAtual = localStorage.getItem("amigoOcultoToken");
let nomeAtual = localStorage.getItem("amigoOcultoNome");


// 5. EXIBIR PARTICIPANTES

function mostrarGrupo(elemento, nomes) {

    if (!elemento) return;

    elemento.innerHTML = "";

    nomes.forEach(nome => {

        const item = document.createElement("div");

        item.className = "participant-item";
        item.textContent = nome;

        elemento.appendChild(item);

    });

}


function mostrarParticipantes() {

    mostrarGrupo(listaAdultos, adultos);
    mostrarGrupo(listaCriancas, criancas);

}


// 6. MENSAGENS

function mostrarMensagem(texto, tipo = "info") {

    if (!mensagemConsulta) return;

    mensagemConsulta.textContent = texto;

    mensagemConsulta.className = `alert alert-${tipo}`;
    mensagemConsulta.classList.remove("d-none");

}


function limparMensagem() {

    if (!mensagemConsulta) return;

    mensagemConsulta.textContent = "";
    mensagemConsulta.className = "d-none";

}


// 7. CONTROLE DA TELA

function mostrarAreaAnimais(exibir) {

    if (!areaAnimais) return;

    areaAnimais.classList.toggle("d-none", !exibir);

}


function atualizarTelaLogado() {

    if (btnEntrar) {
        btnEntrar.classList.add("d-none");
    }

    if (btnSair) {
        btnSair.classList.remove("d-none");
    }

    if (nomeConsulta) {
        nomeConsulta.disabled = true;
    }

    if (codigoConsulta) {
        codigoConsulta.disabled = true;
    }

}


function atualizarTelaDeslogado() {

    if (btnEntrar) {
        btnEntrar.classList.remove("d-none");
    }

    if (btnSair) {
        btnSair.classList.add("d-none");
    }

    if (nomeConsulta) {
        nomeConsulta.disabled = false;
    }

    if (codigoConsulta) {
        codigoConsulta.disabled = false;
    }

    mostrarAreaAnimais(false);

    if (painelAnimais) {
        painelAnimais.innerHTML = "";
    }

    if (estoqueAnimais) {
        estoqueAnimais.innerHTML = "";
    }

    if (contadorAnimais) {
        contadorAnimais.textContent = "";
    }

    if (contadorEstoque) {
        contadorEstoque.textContent = "Consultando estoque...";
    }

    if (resultadoIndividual) {
        resultadoIndividual.innerHTML = "";
        resultadoIndividual.classList.add("d-none");
    }

}


// 8. LOGIN

async function entrar() {

    limparMensagem();

    const nome = nomeConsulta.value.trim();
    const codigo = codigoConsulta.value.trim();

    if (!nome || !codigo) {

        mostrarMensagem(
            "Informe seu nome e seu código de acesso.",
            "warning"
        );

        return;

    }

    if (btnEntrar) {
        btnEntrar.disabled = true;
        btnEntrar.textContent = "Entrando...";
    }

    try {

        const { data, error } = await supabaseClient.rpc(
            "login_participant",
            {
                p_name: nome,
                p_code: codigo
            }
        );

        if (error) throw error;

        let token = null;

        if (typeof data === "string") {

            token = data;

        } else if (Array.isArray(data) && data.length > 0) {

            token = data[0].token || data[0].session_token;

        } else if (data && typeof data === "object") {

            token = data.token || data.session_token;

        }

        if (!token) {

            mostrarMensagem(
                "Não foi possível iniciar sua sessão. Confira seus dados.",
                "danger"
            );

            return;

        }

        tokenAtual = token;
        nomeAtual = nome;

        localStorage.setItem("amigoOcultoToken", tokenAtual);
        localStorage.setItem("amigoOcultoNome", nomeAtual);

        atualizarTelaLogado();

        mostrarMensagem(
            `Olá, ${nomeAtual}! Que bom ter você na brincadeira! ❤️`,
            "success"
        );

        await carregarConta();

    } catch (erro) {

        console.error("Erro no login:", erro);

        mostrarMensagem(
            "Nome ou código incorreto. Confira seus dados e tente novamente.",
            "danger"
        );

    } finally {

        if (btnEntrar) {
            btnEntrar.disabled = false;
            btnEntrar.innerHTML =
                'Entrar na brincadeira <i class="bi bi-arrow-right-short ms-1"></i>';
        }

    }

}


// 9. SAIR DA CONTA

function sair() {

    localStorage.removeItem("amigoOcultoToken");
    localStorage.removeItem("amigoOcultoNome");

    tokenAtual = null;
    nomeAtual = null;

    atualizarTelaDeslogado();
    limparMensagem();

    if (nomeConsulta) nomeConsulta.value = "";
    if (codigoConsulta) codigoConsulta.value = "";

    mostrarMensagem(
        "Você saiu da sua conta.",
        "info"
    );

}


// 10. CARREGAR CONTA

async function carregarConta() {

    if (!tokenAtual) return;

    atualizarTelaLogado();

    if (nomeConsulta) {
        nomeConsulta.value = nomeAtual || "";
    }

    await carregarResultado();

}


// 11. CARREGAR RESULTADO INDIVIDUAL

async function carregarResultado() {

    if (!tokenAtual) return false;

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_my_result",
            {
                p_token: tokenAtual
            }
        );

        if (error) throw error;

        const resultado = Array.isArray(data) ? data[0] : data;

        // O SORTEIO AINDA NÃO FOI LIBERADO

        if (!resultado || !resultado.drawn_name) {

            if (resultadoIndividual) {

                resultadoIndividual.innerHTML = `
                    <div class="alert alert-info text-center">
                        <h5>O sorteio ainda não foi liberado!</h5>
                        <p class="mb-0">
                            Aguarde a liberação do resultado. ❤️
                        </p>
                    </div>
                `;

                resultadoIndividual.classList.remove("d-none");

            }

            mostrarAreaAnimais(true);

            // Mostra o estoque da categoria do participante.
            await carregarEstoque();

            // Não permite escolher animais antes do sorteio.
            if (painelAnimais) {
                painelAnimais.innerHTML = "";
            }

            if (contadorAnimais) {
                contadorAnimais.textContent =
                    "A escolha será liberada após o sorteio.";
            }

            return false;

        }

        // O SORTEIO JÁ FOI LIBERADO

        mostrarAreaAnimais(true);

        if (resultado.animal_name) {

            mostrarResultadoFinal(resultado);

            return true;

        }

        if (resultadoIndividual) {

            resultadoIndividual.innerHTML = `
                <div class="alert alert-success text-center">
                    <h5>Seu sorteio está pronto! 🎁</h5>
                    <p class="mb-0">
                        Escolha um animal para descobrir quem você tirou.
                    </p>
                </div>
            `;

            resultadoIndividual.classList.remove("d-none");

        }

        await carregarAnimaisDisponiveis();
        await carregarEstoque();

        return true;

    } catch (erro) {

        console.error("Erro ao carregar resultado:", erro);

        mostrarMensagem(
            "Não foi possível carregar seu resultado. Tente novamente.",
            "danger"
        );

        return false;

    }

}


// 12. CARREGAR ANIMAIS DISPONÍVEIS

async function carregarAnimaisDisponiveis() {

    if (!tokenAtual || !painelAnimais) return;

    painelAnimais.innerHTML = `
        <p class="text-center">Carregando animais...</p>
    `;

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_available_animals",
            {
                p_token: tokenAtual
            }
        );

        if (error) throw error;

        painelAnimais.innerHTML = "";

        const animais = data || [];

        if (contadorAnimais) {
            contadorAnimais.textContent =
                `${animais.length} animais disponíveis para escolha.`;
        }

        if (animais.length === 0) {

            painelAnimais.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-secondary text-center">
                        Não há animais disponíveis no momento.
                    </div>
                </div>
            `;

            return;

        }

        animais.forEach(animal => {

            const coluna = document.createElement("div");
            coluna.className = "col";

            const botao = document.createElement("button");

            botao.type = "button";
            botao.className = "animal-card";

            botao.innerHTML = `
                <span class="animal-emoji">${animal.animal_emoji}</span>
                <span class="animal-name">${animal.animal_name}</span>
            `;

            botao.addEventListener("click", () => {
                escolherAnimal(animal.animal_id);
            });

            coluna.appendChild(botao);
            painelAnimais.appendChild(coluna);

        });

    } catch (erro) {

        console.error("Erro ao carregar animais:", erro);

        painelAnimais.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    Não foi possível carregar os animais.
                </div>
            </div>
        `;

    }

}


// 13. ESCOLHER ANIMAL

async function escolherAnimal(animalId) {

    if (!tokenAtual) return;

    const confirmar = confirm(
        "Deseja escolher este animal? Essa escolha não poderá ser desfeita."
    );

    if (!confirmar) return;

    try {

        const botoes = painelAnimais.querySelectorAll("button");

        botoes.forEach(botao => {
            botao.disabled = true;
        });

        const { data, error } = await supabaseClient.rpc(
            "choose_animal",
            {
                p_token: tokenAtual,
                p_animal_id: animalId
            }
        );

        if (error) throw error;

        const resultado = Array.isArray(data) ? data[0] : data;

        if (!resultado || !resultado.drawn_name) {

            mostrarMensagem(
                "Não foi possível confirmar sua escolha.",
                "warning"
            );

            await carregarAnimaisDisponiveis();

            return;

        }

        mostrarResultadoFinal(resultado);

        await carregarEstoque();

    } catch (erro) {

        console.error("Erro ao escolher animal:", erro);

        mostrarMensagem(
            "Não foi possível escolher esse animal. Tente novamente.",
            "danger"
        );

        await carregarAnimaisDisponiveis();

    }

}


// 14. MOSTRAR RESULTADO FINAL

function mostrarResultadoFinal(resultado) {

    if (!resultadoIndividual) return;

    resultadoIndividual.innerHTML = `
        <div class="result-card text-center">
            <div class="result-animal">
                <span class="result-emoji">
                    ${resultado.animal_emoji || "🎁"}
                </span>
                <h3>${resultado.animal_name || "Seu animal"}</h3>
            </div>

            <p class="result-intro">
                Você tirou...
            </p>

            <h2 class="result-name">
                ${resultado.drawn_name}
            </h2>

            <p class="result-message">
                Guarde esse segredo e prepare seu presente! ❤️
            </p>
        </div>
    `;

    resultadoIndividual.classList.remove("d-none");

    if (painelAnimais) {
        painelAnimais.innerHTML = "";
    }

    if (contadorAnimais) {
        contadorAnimais.textContent = "0";
    }

}


// 15. CARREGAR ESTOQUE DE ANIMAIS

async function carregarEstoque() {

    if (!tokenAtual) return;

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_animal_stock",
            {
                p_token: tokenAtual
            }
        );

        if (error) throw error;

        const animais = data || [];

        if (contadorEstoque) {
            contadorEstoque.textContent =
                `${animais.length} animais disponíveis`;
        }

        if (!estoqueAnimais) return;

        estoqueAnimais.innerHTML = "";

        if (animais.length === 0) {

            estoqueAnimais.innerHTML = `
                <div class="col-12">
                    <p class="text-center">
                        Todos os animais já foram escolhidos.
                    </p>
                </div>
            `;

            return;

        }

        animais.forEach(animal => {

            const coluna = document.createElement("div");
            coluna.className = "col";

            const item = document.createElement("div");

            item.className = "stock-item";

            item.textContent =
                `${animal.animal_emoji} ${animal.animal_name}`;

            coluna.appendChild(item);
            estoqueAnimais.appendChild(coluna);

        });

    } catch (erro) {

        console.error("Erro ao carregar estoque:", erro);

        if (contadorEstoque) {
            contadorEstoque.textContent =
                "Não foi possível consultar o estoque.";
        }

        if (estoqueAnimais) {
            estoqueAnimais.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger">
                        Não foi possível carregar os animais.
                    </div>
                </div>
            `;
        }

    }

}


// 16. EVENTOS DOS BOTÕES

if (btnEntrar) {
    btnEntrar.addEventListener("click", entrar);
}

if (btnSair) {
    btnSair.addEventListener("click", sair);
}

if (codigoConsulta) {

    codigoConsulta.addEventListener("keydown", evento => {

        if (evento.key === "Enter") {
            entrar();
        }

    });

}

if (nomeConsulta) {

    nomeConsulta.addEventListener("keydown", evento => {

        if (evento.key === "Enter") {

            if (codigoConsulta) {
                codigoConsulta.focus();
            }

        }

    });

}


// 17. INICIALIZAÇÃO

mostrarParticipantes();

atualizarTelaDeslogado();

if (tokenAtual) {
    carregarConta();
}
