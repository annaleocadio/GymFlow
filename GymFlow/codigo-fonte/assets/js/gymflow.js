let db = new GymFlowStorage("gymflow");

document.addEventListener('DOMContentLoaded', function () {
    // Elementos do DOM
    const elements = {
        openBtn: document.getElementById('openVideoForm'),
        closeBtn: document.getElementById('closeVideoForm'),
        modal: document.getElementById('videoFormModal'),
        form: document.getElementById('videoForm'),
        videoContainer: document.getElementById('videoContainer'),
        titleInput: document.getElementById('videoTitle'),
        urlInput: document.getElementById('videoUrl'),
        fileInput: document.getElementById('videoFile')
    };

    // Inicialização
    init();

    function init() {
        // Verificar se estamos na página de vídeos antes de inicializar
        if (elements.form) {
            setupEventListeners();
            loadVideos();
        }
    }

    function setupEventListeners() {
        // Modal - verificar se os elementos existem
        if (elements.openBtn) elements.openBtn.addEventListener('click', openModal);
        if (elements.closeBtn) elements.closeBtn.addEventListener('click', closeModal);

        // Verificar se o modal existe antes de adicionar o evento de clique fora
        if (elements.modal) {
            window.addEventListener('click', outsideClick);
        }

        // Formulário
        if (elements.form) elements.form.addEventListener('submit', handleFormSubmit);
    }

    function openModal() {
        elements.modal.style.display = 'block';
        elements.titleInput.focus();
    }

    function closeModal() {
        elements.modal.style.display = 'none';
        elements.form.reset();
    }

    function outsideClick(e) {
        if (elements.modal && e.target === elements.modal) {
            closeModal();
        }
    }

    function loadVideos() {
        const savedVideos = getVideosFromStorage();

        // Limpa o container antes de recarregar
        elements.videoContainer.innerHTML = '';

        if (savedVideos.length === 0) {
            elements.videoContainer.innerHTML = '<p>Nenhum vídeo cadastrado ainda.</p>';
            return;
        }

        // Ordena por timestamp (mais recente primeiro)
        savedVideos.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // Renderiza cada vídeo
        savedVideos.forEach(video => {
            try {
                renderVideo(video);
            } catch (error) {
                console.error('Erro ao renderizar vídeo:', video, error);
            }
        });
    }

    function getVideosFromStorage() {
        try {
            return JSON.parse(localStorage.getItem('videos')) || [];
        } catch (error) {
            console.error('Erro ao carregar vídeos do localStorage:', error);
            return [];
        }
    }

    async function handleFormSubmit(e) {
        e.preventDefault();

        const videoData = await getVideoData();
        if (!videoData) return;

        saveVideo(videoData);
        renderVideo(videoData);

        closeModal();
    }

    async function getVideoData() {
        const title = elements.titleInput.value.trim();
        if (!title) {
            alert('Por favor, insira um título para o vídeo');
            elements.titleInput.focus();
            return null;
        }

        if (elements.urlInput.value) {
            return createVideoDataObject('url', title, elements.urlInput.value);
        }

        if (elements.fileInput.files[0]) {
            const file = elements.fileInput.files[0];
            return createVideoDataObject('file', title, URL.createObjectURL(file), file.name);
        }

        alert('Por favor, insira uma URL ou selecione um arquivo');
        return null;
    }

    function createVideoDataObject(type, title, src, filename = null) {
        return {
            type,
            title,
            src,
            filename,
            id: Date.now().toString(),
            timestamp: new Date().toISOString()
        };
    }

    function saveVideo(videoData) {
        const videos = getVideosFromStorage();
        videos.unshift(videoData); // Adiciona no início do array
        localStorage.setItem('videos', JSON.stringify(videos));
    }

    function renderVideo(videoData) {
        const videoCard = createVideoCardElement(videoData);
        elements.videoContainer.prepend(videoCard);

        // Adiciona evento para remover vídeo
        const deleteBtn = videoCard.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => handleDeleteVideo(videoData.id, videoCard));
    }

    function createVideoCardElement(videoData) {
        const videoCard = document.createElement('div');
        videoCard.className = 'video-card';
        videoCard.dataset.id = videoData.id;

        const videoElement = document.createElement('div');
        videoElement.className = 'video-wrapper';
        videoElement.innerHTML = createVideoContent(videoData);

        const videoInfo = document.createElement('div');
        videoInfo.className = 'video-info';
        videoInfo.innerHTML = createVideoInfoContent(videoData);

        videoCard.append(videoElement, videoInfo);
        return videoCard;
    }

    function createVideoContent(videoData) {
        if (videoData.type === 'url') {
            const youtubeId = getYouTubeId(videoData.src);
            if (youtubeId) {
                return `
                    <iframe src="https://www.youtube.com/embed/${youtubeId}" 
                            frameborder="0" 
                            allowfullscreen
                            title="${videoData.title}"></iframe>
                `;
            }
            return `
                <video controls>
                    <source src="${videoData.src}" type="video/mp4">
                    Seu navegador não suporta vídeos HTML5.
                </video>
            `;
        }

        return `
            <video controls>
                <source src="${videoData.src}" type="video/${getVideoType(videoData.filename)}">
                Seu navegador não suporta vídeos HTML5.
            </video>
        `;
    }

    function createVideoInfoContent(videoData) {
        const date = new Date(videoData.timestamp);
        const formattedDate = date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        return `
            <h3>${videoData.title}</h3>
            ${videoData.filename ? `<p>Arquivo: ${videoData.filename}</p>` : ''}
            <p><small>Adicionado em: ${formattedDate}</small></p>
            <button class="delete-btn" data-id="${videoData.id}">
                <i class="bi bi-trash"></i> Remover
            </button>
        `;
    }

    function handleDeleteVideo(videoId, videoCard) {
        if (confirm('Tem certeza que deseja remover este vídeo?')) {
            removeVideo(videoId);
            videoCard.remove();

            // Atualiza a mensagem se não houver mais vídeos
            if (elements.videoContainer.children.length === 0) {
                elements.videoContainer.innerHTML = '<p>Nenhum vídeo cadastrado ainda.</p>';
            }
        }
    }

    function removeVideo(videoId) {
        let videos = getVideosFromStorage();
        const videoIndex = videos.findIndex(v => v.id === videoId);

        if (videoIndex !== -1) {
            const videoToRemove = videos[videoIndex];
            if (videoToRemove.type === 'file') {
                URL.revokeObjectURL(videoToRemove.src);
            }

            videos.splice(videoIndex, 1);
            localStorage.setItem('videos', JSON.stringify(videos));
        }
    }

    // Helper functions
    function getYouTubeId(url) {
        if (!url) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    }

    function getVideoType(filename) {
        if (!filename) return 'mp4';
        const extension = filename.split('.').pop().toLowerCase();
        return extension === 'webm' ? 'webm' : 'mp4';
    }
});

// Função para alternar visibilidade de senha
function togglePassword() {
    const passwordInput = document.getElementById('floatingPassword');
    const toggleIcon = document.getElementById('toggleIcon');

    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    toggleIcon.classList.toggle('bi-eye', !isPassword);
    toggleIcon.classList.toggle('bi-eye-slash', isPassword);
}

// Helper para base URL
function getBaseUrl() {
    const { origin, hostname } = window.location;
    if (
        hostname === 'localhost' ||
        hostname === '127.0.0.1'
    ) {
        return `${origin}/codigo-fonte`;
    }
    // GitHub Pages
    return 'https://icei-puc-minas-pmv-ads.github.io/pmv-ads-2025-1-e1-proj-web-t2-gymflow/codigo-fonte';
}


// Função de validação de login
window.validarLogin = function () {
    const login = document.getElementById('floatingInput');
    const senha = document.getElementById('floatingPassword');
    const errorDiv = document.getElementById('loginError');

    
    if (!login || !senha || !errorDiv) {
        console.error('Elementos do formulário não encontrados');
        return false;
    }

    // Validação básica
    if (login.value.trim() === '' || senha.value.trim() === '') {
        errorDiv.classList.remove('d-none');
        return false;
    }
    // Default admin login check
    if (login.value === 'admin' && senha.value === 'admin') {
        sessionStorage.setItem('session', JSON.stringify({
            id: 1,
            usuario: 'admin',
            nome: 'Administrador',
            tipo: "admin"
        }))
        window.location.href = `${getBaseUrl()}/pages/personal/treino/treino.html`;
        errorDiv.classList.add('d-none');
        return true;
    }

    // Verificar credenciais no localStorage
    const users = db.get('alunos');
    const user = users.find(u => u.usuario === login.value && u.senha === senha.value);

    if (!user) {
        errorDiv.classList.remove('d-none');
        return false;
    }

    sessionStorage.setItem('session', JSON.stringify({
        id: user.id,
        usuario: user.usuario,
        nome: user.nome,
        tipo: user.tipo
    }));

    // Armazenar usuário logado
    localStorage.setItem('currentUser', JSON.stringify(user));
    if (user.tipo == 'personal') {
        window.location.href = `${getBaseUrl()}/pages/personal/treino/treino.html`;
        errorDiv.classList.add('d-none');
        return true;
    }
    if (user.tipo == 'aluno') {
        window.location.href = `${getBaseUrl()}/pages/aluno/home.html`;
        errorDiv.classList.add('d-none');
        return true;
    }

    errorDiv.classList.add('d-none');
    // Return user type - if tipo is not set or is not 'personal', it's an 'aluno'
    return user.tipo === 'personal' ? 'personal' : 'aluno';
}

// verificar se o usuário está logado
try {

    const session = JSON.parse(sessionStorage.getItem('session'));
    if (!session) {
        // Se não há sessão, redireciona para a página de login
        if (!window.location.pathname.endsWith('/index.html')) {
            window.location.href = `${getBaseUrl()}/index.html`;
        }
    } else {
        if (window.location.pathname.endsWith('/index.html')) {
            sessionStorage.removeItem('session');
        } else {
            const userType = session.tipo;
            const currentPath = window.location.pathname;

            // Selecionar a div com a classe acadPuc
            const acadPuc = document.querySelector('.acadPuc');
            // Selecionar o primeiro e o segundo span dentro da div
            const userNamePerfil = acadPuc ? acadPuc.querySelector('span:nth-child(1)') : null;
            const userTipoPerfil = acadPuc ? acadPuc.querySelector('span:nth-child(2)') : null;

            if (userNamePerfil && userTipoPerfil) {
                userNamePerfil.textContent = session.nome;
                userTipoPerfil.textContent = userType.charAt(0).toUpperCase() + userType.slice(1);
            }

            if (userType === 'admin' || userType === 'personal') {
                // Verifica se já está na rota correta para evitar loop
                if (!currentPath.includes('/pages/personal/')) {
                    window.location.href = `${getBaseUrl()}/pages/personal/treino/treino.html`;
                }
            } else if (userType === 'aluno') {
                // Verifica se já está na rota correta para evitar loop
                if (!currentPath.includes('/pages/aluno/')) {
                    window.location.href = `${getBaseUrl()}/pages/aluno/home.html`;
                }
            }
        }
    }
} catch (error) {
    console.error('Erro ao verificar login:', error);
}

/*  
*******************************************
Toast personalizado para funcionar em todas as paginas através
do arquivo gymflow.js

Exemplo de uso em qualquer pagina: Toast.show('Mensagem de teste!', 2000);

*/

class BootstrapToastPersonalizado {
    constructor(options = {}) {
        this.containerId = options.containerId || 'dynamic-toast-container';
        this.defaultDuration = options.defaultDuration || 1000; // 1 segundo por padrão
        this.position = options.position || 'top-0 end-0'; // Posição padrão: canto superior direito
    }

    // Método para garantir que o container do toast exista no DOM
    _isContainer() {
        let container = document.getElementById(this.containerId);
        if (!container) {
            container = document.createElement('div');
            container.id = this.containerId;
            container.className = `toast-container position-fixed ${this.position} p-3`;
            document.body.appendChild(container);
        }
        return container;
    }

    // Método para criar e exibir o toast
    show(message, duration = this.defaultDuration) {
        // Criar o elemento do toast
        const toastId = `toast-${Date.now()}`; // ID único baseado no timestamp
        const toastElement = document.createElement('div');
        toastElement.id = toastId;
        toastElement.className = 'toast';
        toastElement.setAttribute('role', 'alert');
        toastElement.setAttribute('aria-live', 'assertive');
        toastElement.setAttribute('aria-atomic', 'true');

        // Estrutura interna do toast
        toastElement.innerHTML = `
      <div class="toast-header">
        <strong class="me-auto">Notificação</strong>
        <small>Agora</small>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Fechar"></button>
      </div>
      <div class="toast-body  text-body-secondary">
      <strong> ${message} </strong>
        
      </div>
    `;

        // Adicionar o toast ao container
        const container = this._isContainer();
        container.appendChild(toastElement);

        // Inicializar o toast com Bootstrap
        const toast = new bootstrap.Toast(toastElement, {
            animation: true,
            autohide: true,
            delay: duration
        });


        toast.show();

        // Remover o elemento do DOM após o tempo de vida
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    }
}

let Toast = new BootstrapToastPersonalizado({ position: 'top-0 end-0' })

