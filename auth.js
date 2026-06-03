(function () {
    const clientId = window.CODESTART_GOOGLE_CLIENT_ID || "";
    const isConfigured = clientId && !clientId.includes("COLE_SEU_CLIENT_ID");

    function decodeJwtPayload(token) {
        const payload = token.split(".")[1];
        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
        const decoded = decodeURIComponent(
            atob(normalized)
                .split("")
                .map(function (char) {
                    return "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2);
                })
                .join("")
        );

        return JSON.parse(decoded);
    }

    function updateAuthUI() {
        const user = JSON.parse(localStorage.getItem("codestart_user") || "null");

        document.querySelectorAll("[data-auth-message]").forEach(function (element) {
            element.textContent = isConfigured
                ? "Use sua conta Google para salvar seu progresso neste navegador."
                : "Configure seu client_id em auth-config.js para ativar o login real com Google.";
        });

        document.querySelectorAll("[data-user-name]").forEach(function (element) {
            element.textContent = user ? user.name : "Visitante";
        });

        document.querySelectorAll("[data-user-email]").forEach(function (element) {
            element.textContent = user ? user.email : "Progresso local ainda nao vinculado.";
        });

        document.querySelectorAll("[data-user-picture]").forEach(function (element) {
            if (user && user.picture) {
                element.src = user.picture;
                element.alt = "Foto de " + user.name;
            }
        });

        document.querySelectorAll("[data-authenticated]").forEach(function (element) {
            element.classList.toggle("oculto", !user);
        });
    }

    window.handleGoogleCredential = function (response) {
        const profile = decodeJwtPayload(response.credential);
        localStorage.setItem(
            "codestart_user",
            JSON.stringify({
                name: profile.name,
                email: profile.email,
                picture: profile.picture
            })
        );
        updateAuthUI();
    };

    function initGoogleLogin() {
        updateAuthUI();

        document.querySelectorAll("[data-logout]").forEach(function (button) {
            button.addEventListener("click", function () {
                localStorage.removeItem("codestart_user");
                if (window.google && google.accounts && google.accounts.id) {
                    google.accounts.id.disableAutoSelect();
                }
                updateAuthUI();
            });
        });

        if (!isConfigured || !window.google || !google.accounts || !google.accounts.id) {
            return;
        }

        google.accounts.id.initialize({
            client_id: clientId,
            callback: window.handleGoogleCredential
        });

        document.querySelectorAll(".google-signin-slot").forEach(function (slot) {
            google.accounts.id.renderButton(slot, {
                theme: "filled_black",
                size: "large",
                shape: "rectangular",
                text: "signin_with",
                locale: "pt-BR"
            });
        });
    }

    window.addEventListener("load", initGoogleLogin);
})();
