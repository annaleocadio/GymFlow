document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
    const elements = {
        exerciciosContainer: document.getElementById('exerciciosContainer'),
        treinoNome: document.getElementById('treino-nome'),
        breadcrumbTreinoNome: document.getElementById('breadcrumb-treino-nome'),
        startButton: document.querySelector('.start-training-btn'),
        endButton: document.querySelector('.end-training-btn'),
        timerDisplay: document.querySelector('.timer-display'),
        progressBar: document.querySelector('.progress-bar'),
        progressText: document.querySelector('.progress-text'),
        treinoContainer: document.getElementById('treinoContainer')
    };

    // Estado do treino
    let trainingState = {
        active: false,
        startTime: null,
        timerInterval: null,
        totalExercises: 0,
        completedExercises: 0,
        exerciseCards: [],
        currentTreinoId: null,
        completedExerciseIds: []
    };

    // Chave para armazenar o estado no sessionStorage
    const TRAINING_STATE_KEY = 'gymflow_training_state';

    // Chave para armazenar se o timer está ativo
    const TIMER_ACTIVE_KEY = 'gymflow_timer_active';

    // Inicialização
    init();

    function init() {
        // Verificar se já existe um treino em andamento
        loadTrainingStateFromStorage();
        
        // Verificar se estamos na página de detalhes do treino
        if (elements.exerciciosContainer) {
            // Obter os parâmetros da URL
            const urlParams = new URLSearchParams(window.location.search);
            const treinoNome = urlParams.get('treino');
            const treinoId = urlParams.get('id');
            
            if (treinoNome || treinoId) {
                loadExerciciosPorTreino(treinoNome, treinoId);
            } else {
                elements.exerciciosContainer.innerHTML = '<div class="alert alert-warning">Treino não especificado ou inválido.</div>';
            }
        }
        
        // Atualizar estado do botão após carregar o estado
        updateStartButtonState();
        
        // Adicionar event listeners para os botões de controle
        if (elements.startButton) {
            elements.startButton.addEventListener('click', startTraining);
        }
        
        if (elements.endButton) {
            elements.endButton.addEventListener('click', endTraining);
        }
    }

    // Função para salvar o estado do treino no sessionStorage
    function saveTrainingStateToStorage() {
        const stateToSave = {
            active: trainingState.active,
            realStartTime: trainingState.realStartTime, // Salvar o tempo de início REAL do treino
            totalExercises: trainingState.totalExercises,
            completedExercises: trainingState.completedExercises,
            currentTreinoId: trainingState.currentTreinoId,
            completedExerciseIds: trainingState.completedExerciseIds
        };
        
        sessionStorage.setItem(TRAINING_STATE_KEY, JSON.stringify(stateToSave));
    }

    // Função para carregar o estado do treino do sessionStorage
    function loadTrainingStateFromStorage() {
        const savedState = sessionStorage.getItem(TRAINING_STATE_KEY);
        if (savedState) {
            try {
                const parsedState = JSON.parse(savedState);
                
                // Restaurar o estado
                trainingState.active = parsedState.active;
                trainingState.realStartTime = parsedState.realStartTime; // Restaurar tempo real de início
                trainingState.totalExercises = parsedState.totalExercises || 0;
                trainingState.completedExercises = parsedState.completedExercises || 0;
                trainingState.currentTreinoId = parsedState.currentTreinoId;
                trainingState.completedExerciseIds = parsedState.completedExerciseIds || [];
                
                // Se houver um treino ativo, restaurar a interface e reiniciar o timer
                if (trainingState.active) {
                    restoreTrainingInterface();
                }
            } catch (error) {
                console.error('Erro ao carregar estado do treino:', error);
                clearTrainingStateFromStorage();
            }
        }
    }

    // Função para limpar o estado do treino do sessionStorage
    function clearTrainingStateFromStorage() {
        sessionStorage.removeItem(TRAINING_STATE_KEY);
    }

    // Função para atualizar o estado visual do botão de iniciar treino
    function updateStartButtonState() {
        if (!elements.startButton) return;
        
        // Obter o ID do treino atual
        const urlParams = new URLSearchParams(window.location.search);
        const currentTreinoId = urlParams.get('id');
        
        // Remover todas as classes de estado
        elements.startButton.classList.remove('has-active-training', 'training-active');
        
        if (trainingState.active) {
            if (trainingState.currentTreinoId === currentTreinoId) {
                // Treino ativo para esta ficha - mas timer só inicia ao clicar
                if (trainingState.startTime) {
                    elements.startButton.classList.add('training-active');
                    elements.startButton.textContent = 'Treino em andamento';
                } else {
                    elements.startButton.textContent = 'Continuar treino';
                }
            } else {
                // Treino ativo para outra ficha
                elements.startButton.classList.add('has-active-training');
                elements.startButton.textContent = 'Novo treino';
            }
        } else {
            // Nenhum treino ativo
            elements.startButton.textContent = 'Iniciar treino';
        }
    }

    // Função para restaurar a interface do treino
    function restoreTrainingInterface() {
        if (elements.treinoContainer) {
            elements.treinoContainer.classList.add('training-mode-active');
        }
        
        // Verificar se deve continuar o timer (vindo de exercicio-detalhe)
        const timerActiveState = sessionStorage.getItem(TIMER_ACTIVE_KEY);
        if (timerActiveState === 'true' && trainingState.active && trainingState.realStartTime) {
            // Continuar timer baseado no tempo real de início
            startTimer();
            sessionStorage.removeItem(TIMER_ACTIVE_KEY);
        }
        
        // Atualizar o progresso
        updateTrainingProgress();
        
        // Atualizar o estado do botão
        updateStartButtonState();
    }

    // Função para verificar se já existe um treino em andamento para outro treino
    function hasActiveTrainingForDifferentWorkout(currentTreinoId) {
        return trainingState.active && 
               trainingState.currentTreinoId && 
               trainingState.currentTreinoId !== currentTreinoId;
    }

    // Função para iniciar o modo de treino
    function startTraining() {
        // Obter o ID do treino atual
        const urlParams = new URLSearchParams(window.location.search);
        const currentTreinoId = urlParams.get('id');
        
        // Verificar se já existe um treino ativo para outro treino
        if (hasActiveTrainingForDifferentWorkout(currentTreinoId)) {
            if (!confirm('Já existe um treino em andamento para outra ficha. Deseja finalizar o treino anterior e iniciar este?')) {
                return;
            }
            // Finalizar o treino anterior
            resetTrainingState();
        }
        
        // Se já estiver ativo para este treino E já tiver timer rodando, não fazer nada
        if (trainingState.active && trainingState.currentTreinoId === currentTreinoId && trainingState.realStartTime) {
            return;
        }
        
        // Configurar estado do treino
        trainingState.active = true;
        trainingState.realStartTime = new Date().toISOString(); // Tempo real absoluto do início do treino
        trainingState.currentTreinoId = currentTreinoId;
        
        // Se não temos exercícios completados ainda, inicializar array vazio
        if (!trainingState.completedExerciseIds) {
            trainingState.completedExerciseIds = [];
        }
        
        // Adicionar classe para ativar o modo de treino
        elements.treinoContainer.classList.add('training-mode-active');
        
        // Marcar timer como ativo
        sessionStorage.setItem(TIMER_ACTIVE_KEY, 'true');
        
        // Iniciar o timer
        startTimer();
        
        // Atualizar os cards de exercício para o modo de treino
        updateExerciseCardsForTraining();
        
        // Atualizar estado do botão
        updateStartButtonState();
        
        // Salvar estado
        saveTrainingStateToStorage();
    }
    
    // Função para iniciar o timer
    function startTimer() {
        // Limpar qualquer intervalo existente
        if (trainingState.timerInterval) {
            clearInterval(trainingState.timerInterval);
        }
        
        // Atualizar o timer imediatamente
        updateTimer();
        
        // Configurar o intervalo para atualizar o timer a cada segundo
        trainingState.timerInterval = setInterval(updateTimer, 1000);
    }
    
    // Função para atualizar o timer
    function updateTimer() {
        if (!trainingState.active || !trainingState.realStartTime) return;
        
        const currentTime = new Date();
        const realStartTime = new Date(trainingState.realStartTime);
        
        // Calcular tempo decorrido baseado no tempo real absoluto
        const totalElapsedTime = Math.floor((currentTime - realStartTime) / 1000);
        
        const minutes = Math.floor(totalElapsedTime / 60);
        const seconds = totalElapsedTime % 60;
        
        // Formatar o tempo para exibição (MM:SS)
        const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        // Atualizar o display do timer
        if (elements.timerDisplay) {
            elements.timerDisplay.textContent = formattedTime;
        }
    }
    
    // Função para finalizar o treino
    function endTraining() {
        if (!trainingState.active) return;
        
        // Calcular estatísticas do treino para uso posterior
        const endTime = new Date();
        const totalTime = Math.floor((endTime - trainingState.startTime) / 1000); // em segundos
        const minutes = Math.floor(totalTime / 60);
        const seconds = totalTime % 60;
        const percentCompleted = Math.round((trainingState.completedExercises / trainingState.totalExercises) * 100);
        
        // Mostrar o modal de feedback
        feedbackModal.show();
    }
    
    // Função para limpar todos os checkboxes e elementos de treino
    function clearAllExerciseCheckboxes() {
        if (elements.exerciciosContainer) {
            const allExerciseCards = elements.exerciciosContainer.querySelectorAll('.exercise-card');
            allExerciseCards.forEach(card => {
                // Remover classe de completado
                card.classList.remove('completed');
                
                // Remover todos os elementos de check (pode haver múltiplos)
                const checkElements = card.querySelectorAll('.exercise-check');
                checkElements.forEach(element => element.remove());
                
                // Remover todos os números do exercício (pode haver múltiplos)
                const exerciseNumbers = card.querySelectorAll('.exercise-number');
                exerciseNumbers.forEach(element => element.remove());
                
                // Log para debug
                console.log('Limpeza de exercício:', {
                    cardId: card.dataset.exercicioId,
                    checkElementsRemoved: checkElements.length,
                    numbersRemoved: exerciseNumbers.length
                });
            });
        }
    }

    // Função para resetar o estado do treino
    function resetTrainingState() {
        // Salvar referência aos cards antes de limpar o estado
        const currentExerciseCards = trainingState.exerciseCards || [];
        
        // Limpar o timer
        if (trainingState.timerInterval) {
            clearInterval(trainingState.timerInterval);
            trainingState.timerInterval = null;
        }
        
        // Limpar todos os checkboxes e elementos visuais do treino
        clearAllExerciseCheckboxes();
        
        // Resetar estado
        trainingState = {
            active: false,
            startTime: null,
            timerInterval: null,
            totalExercises: 0,
            completedExercises: 0,
            exerciseCards: [],
            currentTreinoId: null,
            completedExerciseIds: []
        };

        // Remover classe do modo de treino
        if (elements.treinoContainer) {
            elements.treinoContainer.classList.remove('training-mode-active');
        }
        
        // Resetar UI
        if (elements.progressBar) {
            elements.progressBar.style.width = '0%';
        }
        if (elements.progressText) {
            elements.progressText.textContent = '0%';
        }
        if (elements.timerDisplay) {
            elements.timerDisplay.textContent = '00:00';
        }
        
        // Limpar do storage
        clearTrainingStateFromStorage();
        
        // Limpar estado do timer
        sessionStorage.removeItem(TIMER_ACTIVE_KEY);
        
        // Atualizar estado do botão
        updateStartButtonState();
    }
    
    // Função para atualizar os cards de exercício para o modo de treino
    function updateExerciseCardsForTraining() {
        // Obter todos os cards de exercício
        const exerciseCards = elements.exerciciosContainer.querySelectorAll('.exercise-card');
        trainingState.totalExercises = exerciseCards.length;
        trainingState.exerciseCards = Array.from(exerciseCards);
        
        // Adicionar elementos de check e número para cada card
        exerciseCards.forEach((card, index) => {
            // Obter o ID do exercício
            const exercicioId = card.dataset.exercicioId;
            
            // Adicionar número do exercício
            const exerciseNumber = document.createElement('div');
            exerciseNumber.className = 'exercise-number';
            exerciseNumber.textContent = (index + 1).toString();
            
            // Se o card já não tiver o número, adicionar
            if (!card.querySelector('.exercise-number')) {
                const imageContainer = card.querySelector('.exercise-image');
                if (imageContainer) {
                    imageContainer.appendChild(exerciseNumber);
                }
            }
            
            // Adicionar botão de check
            if (!card.querySelector('.exercise-check')) {
                const checkButton = document.createElement('div');
                checkButton.className = 'exercise-check';
                
                const checkIcon = document.createElement('i');
                checkIcon.className = 'bi bi-check-lg';
                checkButton.appendChild(checkIcon);
                
                // Verificar se este exercício já foi completado (estado persistido)
                if (exercicioId && trainingState.completedExerciseIds.includes(exercicioId)) {
                    card.classList.add('completed');
                    checkButton.classList.add('completed');
                }
                
                // Adicionar evento de clique para marcar como concluído
                checkButton.addEventListener('click', function(event) {
                    event.stopPropagation(); // Prevenir navegação quando clicar no check
                    toggleExerciseCompletion(card, index, exercicioId);
                });
                
                card.appendChild(checkButton);
            }
        });
        
        // Contar exercícios completados baseado no estado persistido
        trainingState.completedExercises = trainingState.completedExerciseIds.length;
        
        // Atualizar o progresso
        updateTrainingProgress();
        
        // Salvar estado
        saveTrainingStateToStorage();
    }
    
    // Função para alternar a conclusão de um exercício
    function toggleExerciseCompletion(card, index, exercicioId) {
        // Se o treino não estiver ativo, não fazer nada
        if (!trainingState.active) return;
        
        const checkElement = card.querySelector('.exercise-check');
        
        if (card.classList.contains('completed')) {
            // Se já estiver completo, desmarcar
            card.classList.remove('completed');
            checkElement.classList.remove('completed');
            trainingState.completedExercises--;
            
            // Remover do array de exercícios completados
            if (exercicioId) {
                const idIndex = trainingState.completedExerciseIds.indexOf(exercicioId);
                if (idIndex > -1) {
                    trainingState.completedExerciseIds.splice(idIndex, 1);
                }
            }
        } else {
            // Se não estiver completo, marcar
            card.classList.add('completed');
            checkElement.classList.add('completed');
            trainingState.completedExercises++;
            
            // Adicionar ao array de exercícios completados
            if (exercicioId && !trainingState.completedExerciseIds.includes(exercicioId)) {
                trainingState.completedExerciseIds.push(exercicioId);
            }
        }
        
        // Atualizar o progresso
        updateTrainingProgress();
        
        // Salvar estado
        saveTrainingStateToStorage();
    }
    
    // Função para atualizar o progresso do treino
    function updateTrainingProgress() {
        // Calcular a porcentagem de conclusão
        const percentCompleted = trainingState.totalExercises > 0 
            ? Math.round((trainingState.completedExercises / trainingState.totalExercises) * 100) 
            : 0;
        
        // Atualizar a barra de progresso
        if (elements.progressBar) {
            elements.progressBar.style.width = `${percentCompleted}%`;
        }
        if (elements.progressText) {
            elements.progressText.textContent = `${percentCompleted}%`;
        }
    }

    function loadExerciciosPorTreino(treinoNome, treinoId) {
        // Recuperar o usuário atual do localStorage
        const currentUser = JSON.parse(sessionStorage.getItem('session'))
        
        if (!currentUser || !currentUser.id) {
            elements.exerciciosContainer.innerHTML = '<div class="alert alert-warning">Usuário não identificado. Por favor, faça login novamente.</div>';
            return;
        }
        
        // Buscar fichas relacionadas ao aluno atual
        const todasFichas = db.get('fichas') || [];
        const fichasDoAluno = todasFichas.filter(ficha => ficha.alunoId === currentUser.id);
        
        // Tentar encontrar a ficha pelo ID primeiro (mais confiável)
        let ficha = null;
        
        if (treinoId) {
            ficha = fichasDoAluno.find(f => f.id === treinoId);
        }

        console.log(fichasDoAluno);
        
        // Se não encontrou pelo ID, tenta pelo nome na URL (normalizado para comparação)
        if (!ficha && treinoNome) {
            const treinoNomeNormalizado = normalizarTexto(treinoNome);
            ficha = fichasDoAluno.find(f => {
                const fichaNomeNormalizado = normalizarTexto(f.nome || '');
                return fichaNomeNormalizado === treinoNomeNormalizado || 
                       fichaNomeNormalizado.includes(treinoNomeNormalizado) || 
                       treinoNomeNormalizado.includes(fichaNomeNormalizado);
            });
        }
        
        if (ficha) {
            console.log('ficha');
            console.log(ficha);
            // Atualizar o título da página com o nome do treino
            updateTreinoNome(ficha.nome || 'Treino');
            
            // Renderizar exercícios
            renderExercicios(ficha);
            
            // Se há um treino ativo para esta ficha, restaurar o estado
            if (trainingState.active && trainingState.currentTreinoId === treinoId) {
                setTimeout(() => {
                    updateExerciseCardsForTraining();
                    
                    // Verificar se deve iniciar o timer (se vier de exercicio-detalhe)
                    const timerActiveState = sessionStorage.getItem(TIMER_ACTIVE_KEY);
                    if (timerActiveState === 'true') {
                        trainingState.startTime = new Date();
                        startTimer();
                    }
                }, 100);
            }
        } else {
            elements.exerciciosContainer.innerHTML = '<div class="alert alert-warning">Treino não encontrado ou você não tem permissão para acessá-lo.</div>';
        }
    }
    
    function normalizarTexto(texto) {
        // Normaliza um texto para comparação (remove acentos, espaços e converte para minúsculas)
        return texto
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Remove acentos
            .toLowerCase() // Converte para minúsculas
            .replace(/[^a-z0-9]/g, '') // Remove caracteres especiais
            .trim(); // Remove espaços em branco
    }
    
    function updateTreinoNome(nome) {
        // Atualizar o título da página
        if (elements.treinoNome) {
            elements.treinoNome.textContent = nome;
        }
        
        // Atualizar o breadcrumb
        if (elements.breadcrumbTreinoNome) {
            elements.breadcrumbTreinoNome.textContent = nome;
        }
        
        // Atualizar o título do documento
        document.title = `GymFlow - ${nome}`;
    }
    
    function renderExercicios(ficha) {
        // Limpar o container
        elements.exerciciosContainer.innerHTML = '';
        
        // Verificar se existem exercícios
        const exercicios = ficha.exercicios || [];
        console.log('exercicios');
        console.log(exercicios);
        
        if (exercicios.length === 0) {
            elements.exerciciosContainer.innerHTML = '<div class="alert alert-info">Não há exercícios cadastrados para este treino.</div>';
            return;
        }
        
        // Adicionar cada exercício ao container
        exercicios.forEach((exercicio, index) => {
            console.log('exercicio on renderExercicios');
            console.log(exercicio)
            const exercicioCard = createExercicioCard(exercicio, index);
            elements.exerciciosContainer.appendChild(exercicioCard);
        });
    }
    
    function createExercicioCard(exercicio, index) {
        console.log('exercicio on createExercicioCard');
        console.log(exercicio);
        console.log('carga: ' + exercicio.carga);
        // Criar o card do exercício
        const card = document.createElement('div');
        card.className = 'exercise-card';
        card.dataset.exercicioId = exercicio.exercicio_id; // Adicionar ID do exercício como data attribute
        
        // Adicionar cursor pointer e evento de clique
        card.style.cursor = 'pointer';
        card.addEventListener('click', (event) => {
            // Check if the click was on the exercise-check element or its children
            if (event.target.closest('.exercise-check')) {
                // If clicking the checkbox, don't navigate
                return;
            }
            
            // Marcar que está navegando para exercicio-detalhe (para manter estado)
            if (trainingState.active) {
                sessionStorage.setItem('gymflow_keep_training_state', 'true');
            }
            
            const urlParams = new URLSearchParams(window.location.search);
            const treinoId = urlParams.get('id');
            window.location.href = `exercicio-detalhe.html?treino=${treinoId}&exercicio=${exercicio.exercicio_id}`;
        });
        
        // Criar a área da imagem
        const imageContainer = document.createElement('div');
        imageContainer.className = 'exercise-image';
       
        exercicio.nome = (db.getById('exercicios', exercicio.exercicio_id)).nome
        // Tentar carregar uma imagem para o exercício ou usar um ícone de placeholder
        const imageSrc = exercicio.imagem;
        if (imageSrc) {
            const img = document.createElement('img');
            img.src = imageSrc;
            img.alt = exercicio.nome;
            imageContainer.appendChild(img);
        } else {
            // Se não tiver imagem, usar um ícone placeholder
            const icon = document.createElement('i');
            icon.className = 'bi bi-body-text placeholder-icon';
            imageContainer.appendChild(icon);
        }
        
        // Criar a área de detalhes
        const detailsContainer = document.createElement('div');
        detailsContainer.className = 'exercise-details';
        
        // Nome do exercício
        const exercicioNome = document.createElement('div');
        exercicioNome.className = 'exercise-name';
        exercicioNome.textContent = `#${(index + 1)} ${exercicio.nome}` || 'Exercício ' + (index + 1);
        
        // Metadados do exercício
        const metaContainer = document.createElement('div');
        metaContainer.className = 'exercise-meta';
        
        // Séries
        const seriesElement = document.createElement('div');
        seriesElement.className = 'exercise-series';
        seriesElement.innerHTML = `
            <i class="bi bi-bar-chart meta-icon"></i>
            Series: ${exercicio.instrucoes.seriesReps || '-'}
        `;
        
        // Carga
        const weightElement = document.createElement('div');
        weightElement.className = 'exercise-weight';
        weightElement.innerHTML = `
            <i class="bi bi-fire meta-icon"></i>
            Carga: ${exercicio.carga || '-'}
        `;
        
        // Descanso
        const restElement = document.createElement('div');
        restElement.className = 'exercise-rest';
        restElement.innerHTML = `
            <i class="bi bi-stopwatch meta-icon"></i>
            Descanso: ${exercicio.instrucoes.descanso || '-'}
        `;
        
        // Adicionar os elementos ao card
        metaContainer.appendChild(seriesElement);
        metaContainer.appendChild(weightElement);
        metaContainer.appendChild(restElement);
        
        detailsContainer.appendChild(exercicioNome);
        detailsContainer.appendChild(metaContainer);
        
        card.appendChild(imageContainer);
        card.appendChild(detailsContainer);
        
        return card;
    }

    // Feedback Modal Functionality
    const endTrainingBtn = document.querySelector('.end-training-btn');
    const feedbackModal = new bootstrap.Modal(document.getElementById('feedbackModal'));
    const emojiOptions = document.querySelectorAll('.emoji-option');
    const submitFeedbackBtn = document.getElementById('submitFeedback');
    let selectedEmoji = null;

    // Show feedback modal when end training button is clicked
    if (endTrainingBtn) {
        endTrainingBtn.addEventListener('click', function() {
            feedbackModal.show();
        });
    }

    // Handle emoji selection
    emojiOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            emojiOptions.forEach(opt => opt.classList.remove('selected'));
            // Add selected class to clicked option
            this.classList.add('selected');
            selectedEmoji = this.getAttribute('data-value');
        });
    });

    // Handle feedback submission
    if (submitFeedbackBtn) {
        submitFeedbackBtn.addEventListener('click', function() {
            const feedbackText = document.getElementById('feedbackText').value;
            
            // Get the current user and ficha information
            const currentUser = JSON.parse(localStorage.getItem('currentUser'));
            if (!currentUser || !currentUser.id) {
                console.error('Usuário não identificado. Por favor, faça login novamente.');
                return;
            }
            
            // Get URL parameters to find the current treino
            const urlParams = new URLSearchParams(window.location.search);
            const treinoId = urlParams.get('id');
            
            // Create a database instance
            const db = new GymFlowStorage('gymflow');
            
            // Find the current ficha to get the personal trainer ID
            const todasFichas = db.get('fichas') || [];
            const ficha = todasFichas.find(f => f.id === treinoId && f.alunoId === currentUser.id);
            
            if (!ficha) {
                console.error('Treino não encontrado ou você não tem permissão para acessá-lo.');
                return;
            }
            
            // Calcular estatísticas do treino
            const endTime = new Date();
            const totalTime = Math.floor((endTime - trainingState.startTime) / 1000); // em segundos
            const percentCompleted = Math.round((trainingState.completedExercises / trainingState.totalExercises) * 100);
            console.log(ficha);
            // Create the feedback object
            const feedback = {
                treinoId: treinoId,
                treinoNome: ficha.nome,
                alunoId: currentUser.id,
                alunoNome: currentUser.nome,
                personalId: ficha.createdBy, // Link to the personal trainer
                texto: feedbackText,
                avaliacao: selectedEmoji,
                dataCriacao: new Date().toISOString(),
                estatisticas: {
                    tempoTotal: totalTime,
                    exerciciosConcluidos: trainingState.completedExercises,
                    totalExercicios: trainingState.totalExercises,
                    percentualConcluido: percentCompleted
                }
            };

            console.log(feedback);
            
            // Get existing feedbacks or create a new array
            const feedbacks = db.get('feedbacks') || [];
            
            // Add the new feedback
            feedbacks.push(feedback);
            
            // Save back to storage
            db.db['feedbacks'] = feedbacks;
            db._save();
            
            // Log the feedback for debugging
            console.log('Feedback saved:', feedback);
            
            // Close the modal
            feedbackModal.hide();
            
            // Reset the training state and clear checkboxes
            resetTrainingState();
            
            // Limpar campos do modal de feedback
            document.getElementById('feedbackText').value = '';
            emojiOptions.forEach(opt => opt.classList.remove('selected'));
            selectedEmoji = null;
            
            // Garantir que todos os checkboxes foram limpos
            setTimeout(() => {
                clearAllExerciseCheckboxes();
            }, 100);
        });
    }
    
    // Salvar estado ao sair da página
    window.addEventListener('beforeunload', function() {
        // Sempre resetar estado quando sair da página
        if (trainingState.active) {
            // Verificar se está navegando para exercicio-detalhe
            const isNavigatingToExercise = sessionStorage.getItem('gymflow_keep_training_state') === 'true';
            
            if (isNavigatingToExercise) {
                // Manter estado mas limpar flag
                sessionStorage.setItem(TIMER_ACTIVE_KEY, 'true');
                saveTrainingStateToStorage();
                sessionStorage.removeItem('gymflow_keep_training_state');
            } else {
                // Resetar estado completamente
                clearTrainingStateFromStorage();
                sessionStorage.removeItem(TIMER_ACTIVE_KEY);
            }
        }
    });
    
    // Detectar navegação para fora das páginas de treino
    window.addEventListener('beforeunload', function(event) {
        // Parar o timer quando sair da página
        if (trainingState.timerInterval) {
            clearInterval(trainingState.timerInterval);
            trainingState.timerInterval = null;
        }
    });
}); 