document.addEventListener("DOMContentLoaded", () => {

    // ================================================
    // 1. USUÁRIO LOGADO
    // TODO: substituir pelo dado real vindo do backend/localStorage
    // ================================================
    const usuarioLogado = {
        nome:  localStorage.getItem("nomeUsuario")  || "João Silva",
        cargo: localStorage.getItem("cargoUsuario") || "coordenador"
        // cargos possíveis: "diretor" | "coordenador" | "professor"
    };

    const subNav = document.getElementById("subNav");
    if (["diretor", "coordenador"].includes(usuarioLogado.cargo)) {
        subNav.style.display = "flex";
    }

    const podeEditarObs = ["diretor", "coordenador"].includes(usuarioLogado.cargo);


    // ================================================
    // 2. OBSERVAÇÕES
    // Estrutura por aluno, usando o RA como chave.
    // TODO: substituir por chamada à API.
    // ================================================
    const observacoesPorAluno = {
        "20240001": [
            {
                id: 1,
                texto: "Hoje conseguiu manter mais foco durante a aula.",
                criadoPor: "Carlos Mendes",
                criadoEm: new Date("2024-05-10T14:22:00").toLocaleString("pt-BR"),
                editadoPor: null,
                editadoEm: null
            }
        ],
        "20240002": []
    };

    // RA do aluno cujo modal está aberto no momento
    let raAtivo = null;


    // ================================================
    // 3. SELETORES FIXOS DO DOM
    // ================================================
    const cards         = document.querySelectorAll(".card");
    const modalAluno    = document.getElementById("modalAluno");
    const fecharModal   = document.getElementById("fecharModal");
    const listaObs      = document.getElementById("listaObservacoes");
    const inputNovaObs  = document.getElementById("novaObservacao");
    const btnAddObs     = document.getElementById("btnAdicionarObs");
    const inputBusca    = document.getElementById("searchAlunos");
    const filtroTurma   = document.getElementById("filterTurma");
    const filtroPeriodo = document.getElementById("filterPeriodo");
    const themeToggle   = document.getElementById("theme-toggle");
    const iconLua       = document.getElementById("theme-icon-dark");
    const iconSol       = document.getElementById("theme-icon-light");


    // ================================================
    // 4. ABRIR MODAL — popula todos os campos com data-*
    // ================================================
    document.querySelectorAll(".btn-open-profile").forEach(btn => {
        btn.addEventListener("click", (e) => {
            // Impede que o clique propague para outros listeners
            e.stopPropagation();

            const card = btn.closest(".card");
            const d    = card.dataset; // atalho para card.dataset

            raAtivo = d.ra;

            // — Topo —
            document.getElementById("modalFoto").src      = d.foto    || "";
            document.getElementById("modalNome").textContent  = d.nome || "—";
            document.getElementById("modalIdade").textContent = d.idade || "—";

            // — Dados do Aluno —
            document.getElementById("modalRA").value        = d.ra          || "—";
            document.getElementById("modalTurma").value     = d.turma       || "—";
            document.getElementById("modalPeriodo").value   = d.periodo     || "—";
            document.getElementById("modalSexo").value      = d.sexo        || "—";
            document.getElementById("modalDataNasc").value  = d.nascimento  || "—";
            document.getElementById("modalCPF").value       = d.cpf         || "—";
            document.getElementById("modalRG").value        = d.rg          || "—";

            // — Endereço —
            document.getElementById("modalCEP").value         = d.cep         || "—";
            document.getElementById("modalRua").value         = d.rua         || "—";
            document.getElementById("modalNumero").value      = d.numero      || "—";
            document.getElementById("modalComplemento").value = d.complemento || "—";
            document.getElementById("modalBairro").value      = d.bairro      || "—";
            document.getElementById("modalCidadeUF").value    = d.cidade      || "—";

            // — Responsáveis (placeholder até integração com backend) —
            document.getElementById("modalResponsaveis").innerHTML = `
                <p style="font-size:13px; color:var(--text-muted);">
                    Dados dos responsáveis disponíveis após integração com o backend.
                </p>`;

            // — Informações Especiais —
            document.getElementById("modalTranstorno").value    = d.transtorno    || "—";
            document.getElementById("modalNivel").value         = d.nivel         || "—";
            document.getElementById("modalMedicacao").value     = d.medicacao     || "—";
            document.getElementById("modalRecomendacoes").value = d.recomendacoes || "—";

            // — Histórico de Crises —
            document.getElementById("modalHistorico").value = d.historico || "—";

            // — Observações —
            renderObservacoes();

            modalAluno.classList.add("active");
        });
    });


    // ================================================
    // 5. FECHAR MODAL
    // ================================================
    fecharModal.addEventListener("click", fechar);

    modalAluno.addEventListener("click", (e) => {
        if (e.target === modalAluno) fechar();
    });

    function fechar() {
        modalAluno.classList.remove("active");
        raAtivo = null;
    }


    // ================================================
    // 6. RENDER DE OBSERVAÇÕES
    // ================================================
    function renderObservacoes() {
        listaObs.innerHTML = "";

        const obs = observacoesPorAluno[raAtivo] || [];

        if (obs.length === 0) {
            listaObs.innerHTML = `
                <p style="font-size:13px; color:var(--text-muted);">
                    Nenhuma observação registrada ainda.
                </p>`;
            return;
        }

        obs.forEach(o => {
            const div = document.createElement("div");
            div.className = "obs-item";

            // Linha de metadados: quem criou e quando
            let meta = `Registrado por <strong>${o.criadoPor}</strong> em ${o.criadoEm}`;
            if (o.editadoPor) {
                meta += `<br>Editado por <strong>${o.editadoPor}</strong> em ${o.editadoEm}`;
            }

            div.innerHTML = `
                <p>${o.texto}</p>
                <small>${meta}</small>
            `;

            // Botões de editar/excluir — só para diretor e coordenador
            if (podeEditarObs) {
                const acoes = document.createElement("div");
                acoes.className = "obs-actions";
                acoes.innerHTML = `
                    <button class="btn-edit">Editar</button>
                    <button class="btn-delete">Excluir</button>
                `;

                acoes.querySelector(".btn-edit").addEventListener("click", () => {
                    const novoTexto = prompt("Editar observação:", o.texto);
                    if (!novoTexto || novoTexto.trim() === o.texto) return;

                    o.texto     = novoTexto.trim();
                    o.editadoPor = usuarioLogado.nome;
                    o.editadoEm  = new Date().toLocaleString("pt-BR");
                    renderObservacoes();
                });

                acoes.querySelector(".btn-delete").addEventListener("click", () => {
                    if (!confirm("Excluir esta observação?")) return;

                    observacoesPorAluno[raAtivo] =
                        observacoesPorAluno[raAtivo].filter(x => x.id !== o.id);
                    renderObservacoes();
                });

                div.appendChild(acoes);
            }

            listaObs.appendChild(div);
        });
    }


    // ================================================
    // 7. ADICIONAR OBSERVAÇÃO (via modal)
    // ================================================
    btnAddObs.addEventListener("click", () => {
        const texto = inputNovaObs.value.trim();
        if (!texto) { alert("Digite uma observação antes de adicionar."); return; }

        if (!observacoesPorAluno[raAtivo]) observacoesPorAluno[raAtivo] = [];

        observacoesPorAluno[raAtivo].push({
            id:         Date.now(),
            texto:      texto,
            criadoPor:  usuarioLogado.nome,
            criadoEm:   new Date().toLocaleString("pt-BR"),
            editadoPor: null,
            editadoEm:  null
        });

        inputNovaObs.value = "";
        renderObservacoes();
    });


    // ================================================
    // 8. OBSERVAÇÃO RÁPIDA (direto no card)
    // ================================================
    document.querySelectorAll(".quick-obs-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation(); // evita abrir modal

            const card  = btn.closest(".card");
            const ra    = card.dataset.ra;
            const input = card.querySelector(".quick-obs-input");
            const texto = input.value.trim();

            if (!texto) { alert("Digite uma observação."); return; }

            if (!observacoesPorAluno[ra]) observacoesPorAluno[ra] = [];

            observacoesPorAluno[ra].unshift({
                id:         Date.now(),
                texto:      texto,
                criadoPor:  usuarioLogado.nome,
                criadoEm:   new Date().toLocaleString("pt-BR"),
                editadoPor: null,
                editadoEm:  null
            });

            input.value = "";
            alert(`Observação registrada para ${card.dataset.nome}!`);
        });
    });

    // Impede que clicar no textarea da obs rápida propague eventos indesejados
    document.querySelectorAll(".quick-obs-input").forEach(el => {
        el.addEventListener("click", e => e.stopPropagation());
    });


    // ================================================
    // 9. BUSCA E FILTROS
    // ================================================
    function filtrar() {
        const texto   = inputBusca.value.toLowerCase().trim();
        const turma   = filtroTurma.value;
        const periodo = filtroPeriodo.value;

        cards.forEach(card => {
            const nome  = card.querySelector(".card-header strong")?.textContent.toLowerCase() || "";
            const corpo = card.querySelector(".card-body")?.textContent || "";

            const ok = nome.includes(texto)
                    && (turma   === "" || corpo.includes(turma))
                    && (periodo === "" || corpo.includes(periodo));

            card.style.display = ok ? "flex" : "none";
        });
    }

    inputBusca.addEventListener("input",   filtrar);
    filtroTurma.addEventListener("change", filtrar);
    filtroPeriodo.addEventListener("change", filtrar);


    // ================================================
    // 10. TEMA
    // ================================================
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


    // ================================================
    // 11. LOGOUT
    // ================================================
    document.getElementById("btnLogout")?.addEventListener("click", () => {
        if (confirm("Tem certeza que deseja sair?")) {
            localStorage.clear();
            window.location.href = "../Login/index.html";
        }
    });

});