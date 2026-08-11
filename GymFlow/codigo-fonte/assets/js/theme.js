document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    
    // Verificar tema salvo ou preferência do sistema
    const getPreferredTheme = () => {
        const storedTheme = localStorage.getItem('theme');
        const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        return storedTheme || (systemDark ? 'dark' : 'light');
    };

    // Aplicar tema inicial
    const initialTheme = getPreferredTheme();
    document.documentElement.setAttribute('data-theme', initialTheme);
    
    // Atualizar texto/ícone do botão
    const updateButton = (theme) => {
        if (themeToggle) {
            themeToggle.innerHTML = theme === 'dark' 
                ? '☀️ Tema Claro' 
                : '🌙 Tema Escuro';
        }
    };

    // Alternar tema
    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateButton(newTheme);
    };

    // Event listeners
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
        updateButton(initialTheme); // Atualiza o botão no carregamento
    }

    // Observar mudanças na preferência do sistema
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem('theme')) { // Só muda se o usuário não tiver preferência salva
            const newTheme = e.matches ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            updateButton(newTheme);
        }
    });
});