document.addEventListener("DOMContentLoaded", function() {
    const form = document.getElementById("loginForm");
    const msg = document.getElementById("msg");

    // Credenciais de teste
    const emailAutorizado = "teste@email.com";
    const senhaAutorizada = "123456";

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const emailDigitado = document.getElementById("email").value;
        const senhaDigitada = document.getElementById("password").value;

        if (emailDigitado === emailAutorizado && senhaDigitada === senhaAutorizada) {
            msg.textContent = "Login realizado com sucesso! Redirecionando... ✅";
            msg.style.color = "green";

            // Aguarda 1.5 segundos para o usuário ver a mensagem e redireciona
            setTimeout(() => {
                window.location.href = "../Home/index.HTML"; 
            }, 1500);

        } else {
            msg.textContent = "E-mail ou senha inválidos ❌";
            msg.className = "msg msg-erro";
        }
    });
});