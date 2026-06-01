document.addEventListener("DOMContentLoaded", () => {

    // ================================================
    // 1. CONTROLE DE ACESSO
    // Lê o cargo salvo no localStorage pela tela Home.
    // Apenas diretor e coordenador podem ver esta tela.
    // ================================================
    const contexto = JSON.parse(localStorage.getItem("userContext") || "{}");
    const cargoLogado = (contexto.cargo || "").toLowerCase();
    const cargosPermitidos = ["diretor", "coordenador"];
    const cargo  = localStorage.getItem("cargoUsuario") || "";
    const subNav = document.getElementById("subNav");

    if (["diretor", "coordenador"].includes(cargo)) {
    subNav.style.display = "flex";
    }


    if (!cargosPermitidos.includes(cargoLogado)) {
        document.getElementById("conteudoPrincipal").style.display = "none";
        document.getElementById("acessoNegado").style.display = "block";
        configurarHeaderApenas(); // ainda configura tema/logout
        return;
    }

    // Exibe o nome do usuário logado no header
    if (contexto.nomeUsuario) {
        document.getElementById("nomeUsuarioLogado").textContent = contexto.nomeUsuario;
    }


    // ================================================
    // 2. DADOS DE DEMONSTRAÇÃO
    // Substituir por chamada à API do backend futuramente.
    // Estrutura: { id, nome, cargo, email, telefone, status }
    // ================================================
    let usuarios = [
        { id: 1, nome: "Ana Paula Ferreira",  cargo: "coordenador", email: "ana@escola.com",   telefone: "(11) 99999-1111", status: "ativo"   },
        { id: 2, nome: "Carlos Eduardo Lima", cargo: "professor",    email: "carlos@escola.com", telefone: "(11) 98888-2222", status: "ativo"   },
        { id: 3, nome: "Fernanda Costa",      cargo: "professor",    email: "fer@escola.com",    telefone: "(11) 97777-3333", status: "inativo" },
        { id: 4, nome: "Roberto Alves",       cargo: "coordenador",  email: "rob@escola.com",    telefone: "(11) 96666-4444", status: "ativo"   },
    ];

    let proximoId = 5;        // simula auto-increment do banco
    let idEditando = null;    // null = criação, número = edição
    let idExcluindo = null;   // id do usuário na fila de exclusão


    // ================================================
    // 3. SELETORES DO DOM
    // ================================================
    const tbody          = document.getElementById("tbodyUsuarios");
    const emptyMsg       = document.getElementById("emptyMsg");
    const searchInput    = document.getElementById("searchUsuarios");
    const filterCargo    = document.getElementById("filterCargo");
    const filterStatus   = document.getElementById("filterStatus");

    const modalUsuario   = document.getElementById("modalUsuario");
    const modalExcluir   = document.getElementById("modalExcluir");
    const formUsuario    = document.getElementById("formUsuario");

    const inputNome      = document.getElementById("inputNome");
    const inputCargo     = document.getElementById("inputCargo");
    const inputStatus    = document.getElementById("inputStatus");
    const inputEmail     = document.getElementById("inputEmail");
    const inputTelefone  = document.getElementById("inputTelefone");
    const inputSenha     = document.getElementById("inputSenha");
    const grupoCampoSenha = document.getElementById("grupoCampoSenha");
    const modalTitulo    = document.getElementById("modalTitulo");


    // ================================================
    // 4. RENDERIZAÇÃO DA TABELA
    // ================================================
    function renderizarTabela(lista) {
        tbody.innerHTML = "";

        if (lista.length === 0) {
            emptyMsg.style.display = "block";
            return;
        }

        emptyMsg.style.display = "none";

        lista.forEach(u => {
            const iniciais = u.nome.split(" ").slice(0, 2).map(p => p[0]).join("").toUpperCase();

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>
                    <div class="user-cell">
                        <div class="user-avatar">${iniciais}</div>
                        <div>
                            <div class="user-cell-name">${u.nome}</div>
                            <div class="user-cell-email">${u.email}</div>
                        </div>
                    </div>
                </td>
                <td><span class="badge-cargo badge-${u.cargo}">${capitalizar(u.cargo)}</span></td>
                <td>${u.email}</td>
                <td>${u.telefone || "—"}</td>
                <td><span class="badge-status badge-${u.status}">${capitalizar(u.status)}</span></td>
                <td>
                    <div class="acoes-cell">
                        <button class="btn-acao btn-editar"  data-id="${u.id}">Editar</button>
                        <button class="btn-acao btn-excluir" data-id="${u.id}">Excluir</button>
                    </div>
                </td>
            `;

            // Eventos dos botões de ação desta linha
            tr.querySelector(".btn-editar").addEventListener("click",  () => abrirModalEdicao(u.id));
            tr.querySelector(".btn-excluir").addEventListener("click", () => abrirModalExcluir(u.id));

            tbody.appendChild(tr);
        });
    }


    // ================================================
    // 5. BUSCA E FILTROS
    // ================================================
    function filtrar() {
        const texto  = searchInput.value.toLowerCase().trim();
        const cargo  = filterCargo.value;
        const status = filterStatus.value;

        const resultado = usuarios.filter(u => {
            const bateTexto  = u.nome.toLowerCase().includes(texto) || u.email.toLowerCase().includes(texto);
            const bateCargo  = cargo  === "" || u.cargo  === cargo;
            const bateStatus = status === "" || u.status === status;
            return bateTexto && bateCargo && bateStatus;
        });

        renderizarTabela(resultado);
    }

    searchInput.addEventListener("input",  filtrar);
    filterCargo.addEventListener("change", filtrar);
    filterStatus.addEventListener("change", filtrar);


    // ================================================
    // 6. MODAL: CRIAR USUÁRIO
    // ================================================
    document.getElementById("btnNovoUsuario").addEventListener("click", () => {
        idEditando = null;
        modalTitulo.textContent = "Novo Usuário";
        formUsuario.reset();
        grupoCampoSenha.style.display = "flex"; // senha obrigatória na criação
        inputSenha.required = true;
        abrirModal(modalUsuario);
    });


    // ================================================
    // 7. MODAL: EDITAR USUÁRIO
    // ================================================
    function abrirModalEdicao(id) {
        const u = usuarios.find(u => u.id === id);
        if (!u) return;

        idEditando = id;
        modalTitulo.textContent = "Editar Usuário";

        // Preenche os campos com os dados atuais
        inputNome.value     = u.nome;
        inputCargo.value    = u.cargo;
        inputStatus.value   = u.status;
        inputEmail.value    = u.email;
        inputTelefone.value = u.telefone || "";

        // Na edição, senha não é obrigatória
        grupoCampoSenha.style.display = "none";
        inputSenha.required = false;
        inputSenha.value    = "";

        abrirModal(modalUsuario);
    }


    // ================================================
    // 8. SALVAR (CRIAR OU EDITAR)
    // ================================================
    formUsuario.addEventListener("submit", (e) => {
        e.preventDefault();

        const dadosForm = {
            nome:     inputNome.value.trim(),
            cargo:    inputCargo.value,
            status:   inputStatus.value,
            email:    inputEmail.value.trim(),
            telefone: inputTelefone.value.trim(),
        };

        if (idEditando === null) {
            // CRIAR
            usuarios.push({ id: proximoId++, ...dadosForm });
        } else {
            // EDITAR — encontra e atualiza
            const idx = usuarios.findIndex(u => u.id === idEditando);
            if (idx !== -1) usuarios[idx] = { ...usuarios[idx], ...dadosForm };
        }

        fecharModal(modalUsuario);
        filtrar(); // re-renderiza com os filtros ativos
    });


    // ================================================
    // 9. MODAL: CONFIRMAR EXCLUSÃO
    // ================================================
    function abrirModalExcluir(id) {
        const u = usuarios.find(u => u.id === id);
        if (!u) return;

        idExcluindo = id;
        document.getElementById("nomeExcluir").textContent = u.nome;
        abrirModal(modalExcluir);
    }

    document.getElementById("btnConfirmarExcluir").addEventListener("click", () => {
        usuarios = usuarios.filter(u => u.id !== idExcluindo);
        idExcluindo = null;
        fecharModal(modalExcluir);
        filtrar();
    });

    document.getElementById("btnCancelarExcluir").addEventListener("click", () => fecharModal(modalExcluir));


    // ================================================
    // 10. FECHAR MODAIS
    // ================================================
    document.getElementById("btnFecharModal").addEventListener("click",   () => fecharModal(modalUsuario));
    document.getElementById("btnCancelarModal").addEventListener("click", () => fecharModal(modalUsuario));

    // Fecha ao clicar no fundo escuro
    window.addEventListener("click", (e) => {
        if (e.target === modalUsuario) fecharModal(modalUsuario);
        if (e.target === modalExcluir) fecharModal(modalExcluir);
    });


    // ================================================
    // 11. MÁSCARA DE TELEFONE (reutiliza padrão do projeto)
    // ================================================
    inputTelefone.addEventListener("input", (e) => {
        let v = e.target.value.replace(/\D/g, "");
        v = v.replace(/^(\d{2})(\d)/g, "($1) $2");
        v = v.replace(/(\d{5})(\d)/, "$1-$2");
        e.target.value = v.substring(0, 15);
    });


    // ================================================
    // 12. RENDER INICIAL
    // ================================================
    renderizarTabela(usuarios);


    // ================================================
    // HELPERS
    // ================================================
    function abrirModal(modal)  { modal.style.display = "flex"; }
    function fecharModal(modal) { modal.style.display = "none"; }
    function capitalizar(str)   { return str.charAt(0).toUpperCase() + str.slice(1); }


    // ================================================
    // CONFIGURAÇÕES DO HEADER (tema + logout)
    // Chamada separada para funcionar mesmo no acesso negado
    // ================================================
    function configurarHeaderApenas() {
        configurarTema();
        configurarLogout();
    }

    configurarTema();
    configurarLogout();

    function configurarTema() {
        const themeToggle = document.getElementById("theme-toggle");
        const iconLua     = document.getElementById("theme-icon-dark");
        const iconSol     = document.getElementById("theme-icon-light");

        function atualizarIcone(isDark) {
            iconLua.style.display = isDark ? "none"  : "block";
            iconSol.style.display = isDark ? "block" : "none";
        }

        if (localStorage.getItem("theme") === "dark") {
            document.documentElement.setAttribute("data-theme", "dark");
            atualizarIcone(true);
        }

        themeToggle?.addEventListener("click", () => {
            const isDark = document.documentElement.getAttribute("data-theme") === "dark";
            if (isDark) {
                document.documentElement.removeAttribute("data-theme");
                localStorage.setItem("theme", "light");
                themeToggle.title = "Alternar para modo escuro";
            } else {
                document.documentElement.setAttribute("data-theme", "dark");
                localStorage.setItem("theme", "dark");
                themeToggle.title = "Alternar para modo claro";
            }
            atualizarIcone(!isDark);
        });
    }

    function configurarLogout() {
        document.getElementById("btnLogout")?.addEventListener("click", () => {
            if (confirm("Tem certeza que deseja sair?")) {
                localStorage.clear();
                window.location.href = "../Login/index.html";
            }
        });
    }

});