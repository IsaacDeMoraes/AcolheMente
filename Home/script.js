document.addEventListener("DOMContentLoaded", () => {

    // --- VARIÁVEIS GLOBAIS ---
    const inputBusca   = document.getElementById("inputBusca");
    const cards        = document.querySelectorAll(".card");
    const modal        = document.getElementById("modalConfirmacao");
    const btnConfirmar = document.getElementById("btnConfirmar");
    const btnCancelar  = document.getElementById("btnCancelar");
    const themeToggle  = document.getElementById("theme-toggle");
    const iconLua      = document.getElementById("theme-icon-dark");
    const iconSol      = document.getElementById("theme-icon-light");
    let contextoTemp   = {};

    // --- 1. LOGOUT ---
    document.getElementById("btnLogout").addEventListener("click", () => {
        if (confirm("Tem certeza que deseja sair do sistema?")) {
            localStorage.clear();
            window.location.href = "../Login/index.html";
        }
    });

    // --- 2. BUSCA ---
    inputBusca.addEventListener("input", () => {
        const termo = inputBusca.value.toLowerCase().trim();

        cards.forEach(card => {
            const escola      = card.dataset.escola.toLowerCase();
            const cargo       = card.dataset.cargo.toLowerCase();
            const nomeVisivel = card.querySelector("strong")?.textContent.toLowerCase() || "";

            // ← as duas linhas que estavam soltas agora estão aqui dentro, onde devem estar
            const match = escola.includes(termo)
                       || nomeVisivel.includes(termo)
                       || (termo.length >= 3 && cargo.includes(termo));

            card.style.display = match ? "flex" : "none";
        });
    });

    // --- 3. MODAL (CLIQUE NOS CARDS) ---
    cards.forEach(card => {
        card.addEventListener("click", () => {
            contextoTemp = {
                escola: card.dataset.escola,
                cargo:  card.dataset.cargo
            };

            document.getElementById("modalTexto").innerHTML =
                `Deseja entrar na unidade <strong>${contextoTemp.escola}</strong> como <strong>${contextoTemp.cargo}</strong>?`;

            modal.style.display = "flex";
        });
    });

    // --- 4. AÇÕES DO MODAL ---
    btnConfirmar.addEventListener("click", () => {

        // Salva o contexto completo — as outras telas leem daqui
        localStorage.setItem("userContext", JSON.stringify(contextoTemp));

        // Salva separado também para acesso rápido sem JSON.parse
        localStorage.setItem("cargoUsuario", contextoTemp.cargo);
        localStorage.setItem("escolaAtual",  contextoTemp.escola);
        // TODO: substituir "João Silva" pelo nome real vindo do login
        localStorage.setItem("nomeUsuario", "João Silva");

        // Todos os cargos vão primeiro para a tela de alunos
        window.location.href = "../Alunos/index.html";
    });

    btnCancelar.addEventListener("click", () => {
        modal.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === modal) modal.style.display = "none";
    });

    // --- 5. TEMA ---
    function atualizarIcone(isDark) {
        iconLua.style.display = isDark ? "none"  : "block";
        iconSol.style.display = isDark ? "block" : "none";
    }

    // Carrega tema salvo ao abrir a página
    if (localStorage.getItem("theme") === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
        atualizarIcone(true);
    }

    themeToggle.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";

        if (isDark) {
            document.documentElement.removeAttribute("data-theme");
            localStorage.setItem("theme", "light");
            themeToggle.title = "Alterar para modo escuro";
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("theme", "dark");
            themeToggle.title = "Alterar para modo claro";
        }

        atualizarIcone(!isDark);
    });

});