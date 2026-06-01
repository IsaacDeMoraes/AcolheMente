document.addEventListener("DOMContentLoaded", () => {
    // 1. SELETORES GERAIS
    const sectionResponsaveis = document.getElementById("sectionResponsaveis");
    const btnAdd = document.getElementById("addResponsavel");
    const fotoUpload = document.getElementById("foto-upload");
    const fotoPreview = document.getElementById("foto-preview");
    const photoBox = document.getElementById("photo-box");
    const form = document.getElementById("formCadastro");
    const cargo  = localStorage.getItem("cargoUsuario") || "";
    const subNav = document.getElementById("subNav");

    if (["diretor", "coordenador"].includes(cargo)) {
    subNav.style.display = "flex";
    }

    // 2. FUNÇÃO PARA CRIAR RESPONSÁVEIS (Dinâmico)
    function criarCamposResponsavel() {
        const div = document.createElement("div");
        div.className = "responsavel-entry";
        div.innerHTML = `
            <div class="row">
                <select required class="parentesco-select">
                    <option value="">Parentesco</option>
                    <option>Mãe</option>
                    <option>Pai</option>
                    <option>Avó/Avô</option>
                    <option>Tia/Tio</option>
                    <option>Outro</option>
                </select>
                <input type="text" placeholder="Nome do Responsável" required class="grow" maxlength="60">
                <input type="tel" placeholder="Telefone" required class="mask-tel">
                <button type="button" class="btn-remove">×</button>
            </div>
            <div class="row">
                <input type="text" placeholder="CPF" required class="mask-cpf" maxlength="14">
                <input type="text" placeholder="RG" required class="mask-rg" maxlength="12">
                <input type="date" required>
            </div>
        `;

        // Adiciona evento para remover (Reversão fácil da ação)
        div.querySelector(".btn-remove").addEventListener("click", () => div.remove());

        // Aplica as máscaras nos novos campos criados
        aplicarMascaras(div);
        
        sectionResponsaveis.appendChild(div);
    }

    // 3. FUNÇÃO DE MÁSCARAS (Melhora a correspondência com o mundo real)
    function aplicarMascaras(container) {
        const cpfs = container.querySelectorAll(".mask-cpf");
        const rgs = container.querySelectorAll(".mask-rg");
        const tels = container.querySelectorAll(".mask-tel");
        const ceps = container.querySelectorAll(".mask-cep");

        cpfs.forEach(input => {
            input.addEventListener("input", (e) => {
                let v = e.target.value.replace(/\D/g, "");
                v = v.replace(/(\d{3})(\d)/, "$1.$2");
                v = v.replace(/(\d{3})(\d)/, "$1.$2");
                v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
                e.target.value = v;
            });
        });

        ceps.forEach(input => {
            input.addEventListener("input", (e) => {
                let v = e.target.value.replace(/\D/g, "");
                v = v.replace(/(\d{5})(\d)/, "$1-$2");
                e.target.value = v.substring(0, 9);
            });
        });        

        rgs.forEach(input => {
            input.addEventListener("input", (e) => {
                let v = e.target.value.replace(/\D/g, "");
                v = v.replace(/(\d{2})(\d)/, "$1.$2");
                v = v.replace(/(\d{3})(\d)/, "$1.$2");
                v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
                e.target.value = v;
            });
        });

        tels.forEach(input => {
            input.addEventListener("input", (e) => {
                let v = e.target.value.replace(/\D/g, ""); // Remove tudo que não é número
                v = v.replace(/^(\d{2})(\d)/g, "($1) $2"); // Coloca parênteses no DDD
                v = v.replace(/(\d{5})(\d)/, "$1-$2");    // Coloca hífen no número
                e.target.value = v.substring(0, 15);      // Limita o tamanho máximo
            });
        });
    }

    // 4. LÓGICA DA FOTO (Feedback visual imediato)
    if (fotoUpload) {
        fotoUpload.addEventListener("change", function() {
            const arquivo = this.files[0];
            const photoText = document.getElementById("photo-text");

            if (arquivo) {
                const leitor = new FileReader();
                leitor.onload = (e) => {
                    fotoPreview.src = e.target.result;
                    fotoPreview.style.display = "block"; // Mostra a imagem
                    photoText.style.display = "none";    // Esconde o texto
                    photoBox.style.borderStyle = "solid"; // Muda de dashed para solid
                };
                leitor.readAsDataURL(arquivo);
                photoBox.classList.remove("missing");
            }
        });
    }

    // 5. EVENTOS INICIAIS
    btnAdd.addEventListener("click", criarCamposResponsavel);
    criarCamposResponsavel(); // Inicia com um responsável pronto
    aplicarMascaras(document); // Aplica máscaras nos campos fixos do Aluno

    // 6. SUBMISSÃO ÚNICA (Prevenção de erros e encerramento)
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Validação da Foto (Obrigatória)
        if (fotoUpload.files.length === 0) {
            photoBox.classList.add("missing");
            alert("Erro: A foto do aluno é obrigatória!");
            return;
        }

        // Se passar, feedback final e redireciona
        alert("Cadastro realizado com sucesso! Lembre-se: prazo de 1 semana para o laudo.");
        window.location.href = "../Alunos/index.html";
    });

    document.getElementById("btnLogout")?.addEventListener("click", () => {
    if (confirm("Tem certeza que deseja sair?")) {
        localStorage.clear();
        window.location.href = "../Login/index.html";
    }
});

    // --- TEMA ---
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
        } else {
            document.documentElement.setAttribute("data-theme", "dark");
            localStorage.setItem("theme", "dark");
        }
        atualizarIcone(!isDark);
    });

});