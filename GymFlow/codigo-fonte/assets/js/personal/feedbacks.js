
    document.addEventListener('DOMContentLoaded', function () {
      // Carregar e exibir o nome do usuário atual
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
      const userNameElement = document.getElementById('userName');
      const feedbacksContainer = document.getElementById('feedbacksContainer');

      console.log(currentUser);

      if (currentUser && currentUser.nome) {
        userNameElement.textContent = currentUser.nome;
      }

      // Verificar se o usuário tem permissão para acessar feedbacks
      if (!currentUser) {
        window.location.href = '../../../index.html';
        return;
      }

      // Carregar feedbacks baseado no tipo de usuário
      if (currentUser.tipo === 'personal') {
        // Show feedbacks received by this personal trainer
        loadPersonalTrainerFeedbacks(currentUser.id);
      } else if (currentUser.tipo === 'trainer') {
        // Show feedbacks sent by this trainer (different from personal)
        loadTrainerFeedbacks(currentUser.id);
      } else {
        feedbacksContainer.innerHTML = '<div class="alert alert-warning">Você não tem permissão para acessar esta página.</div>';
        return;
      }
    });

    // Function for personal trainers to view feedbacks received from students
    function loadPersonalTrainerFeedbacks(personalId) {
      const feedbacksContainer = document.getElementById('feedbacksContainer');
      const db = new GymFlowStorage('gymflow');

      // Update page header for personal trainers
      document.querySelector('h2').textContent = 'Feedbacks dos Alunos';

      // Obter todos os feedbacks
      const allFeedbacks = db.get('feedbacks') || [];

      // Filtrar feedbacks para este personal
      const myFeedbacks = allFeedbacks.filter(feedback => feedback.personalId === personalId);

      // Ordenar por data (mais recentes primeiro)
      myFeedbacks.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));

      // Exibir os feedbacks
      if (myFeedbacks.length === 0) {
        feedbacksContainer.innerHTML = '<div class="no-feedbacks">Nenhum feedback recebido ainda.</div>';
        return;
      }

      displayFeedbacks(myFeedbacks, 'personal');
    }

    // Function for trainers to view feedbacks they sent
    function loadTrainerFeedbacks(trainerId) {
      const feedbacksContainer = document.getElementById('feedbacksContainer');
      const db = new GymFlowStorage('gymflow');

      // Update page header for trainers
      document.querySelector('h2').textContent = 'Meus Feedbacks Enviados';

      // Obter todos os feedbacks
      const allFeedbacks = db.get('feedbacks') || [];

      // Filtrar feedbacks enviados por este trainer
      const myFeedbacks = allFeedbacks.filter(feedback => feedback.alunoId === trainerId);

      // Ordenar por data (mais recentes primeiro)
      myFeedbacks.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));

      // Exibir os feedbacks
      if (myFeedbacks.length === 0) {
        feedbacksContainer.innerHTML = '<div class="no-feedbacks">Você ainda não enviou nenhum feedback.</div>';
        return;
      }

      displayFeedbacks(myFeedbacks, 'trainer');
    }

    // Enhanced function to display feedbacks with user info
    function displayFeedbacks(feedbacks, userType) {
      const feedbacksContainer = document.getElementById('feedbacksContainer');
      let feedbacksHTML = '';

      feedbacks.forEach(feedback => {
        // Enhance feedback with user information
        const enhancedFeedback = enhanceFeedbackWithUserInfo(feedback);

        // Formatar a data
        const data = new Date(feedback.dataCriacao);
        const dataFormatada = data.toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        // Emoji baseado na avaliação
        let emoji = '❓';
        switch (feedback.avaliacao) {
          case '1': emoji = '😞'; break;
          case '2': emoji = '😐'; break;
          case '3': emoji = '😊'; break;
          case '4': emoji = '😍'; break;
        }

        // Formatar o tempo total
        const minutos = Math.floor(feedback.estatisticas.tempoTotal / 60);
        const segundos = feedback.estatisticas.tempoTotal % 60;
        const tempoFormatado = `${minutos}m ${segundos}s`;

        // Different display based on user type
        if (userType === 'personal') {
          // Personal trainer viewing feedbacks received from students
          feedbacksHTML += `
            <div class="feedback-card">
              <div class="feedback-header">
                <div>
                  <h5 class="mb-0">${enhancedFeedback.alunoNome}</h5>
                  <div class="small">${feedback.treinoNome}</div>
                </div>
                <div class="feedback-rating">${emoji}</div>
              </div>
              <div class="feedback-text">${feedback.texto || 'Sem comentários.'}</div>
              <div class="feedback-stats">
                <div class="feedback-stat">
                  <i class="bi bi-stopwatch stat-icon"></i>
                  <span>Tempo: ${tempoFormatado}</span>
                </div>
                <div class="feedback-stat">
                  <i class="bi bi-check-circle stat-icon"></i>
                  <span>Concluído: ${feedback.estatisticas.exerciciosConcluidos}/${feedback.estatisticas.totalExercicios} (${feedback.estatisticas.percentualConcluido}%)</span>
                </div>
                <div class="feedback-date">
                  <i class="bi bi-calendar stat-icon"></i>
                  ${dataFormatada}
                </div>
              </div>
            </div>
          `;
        } else if (userType === 'trainer') {
          // Trainer viewing feedbacks they sent
          feedbacksHTML += `
            <div class="feedback-card">
              <div class="feedback-header">
                <div>
                  <h5 class="mb-0">${feedback.treinoNome}</h5>
                  <div class="small" style="background: rgba(233, 93, 44, 0.1); border-left: 3px solid #E95D2C; padding: 5px; margin-top: 5px; border-radius: 3px;">
                    Enviado para: <strong>${enhancedFeedback.personalTrainerNome}</strong>
                  </div>
                </div>
                <div class="feedback-rating">${emoji}</div>
              </div>
              <div class="feedback-text">${feedback.texto || 'Sem comentários.'}</div>
              <div class="feedback-stats">
                <div class="feedback-stat">
                  <i class="bi bi-stopwatch stat-icon"></i>
                  <span>Tempo: ${tempoFormatado}</span>
                </div>
                <div class="feedback-stat">
                  <i class="bi bi-check-circle stat-icon"></i>
                  <span>Concluído: ${feedback.estatisticas.exerciciosConcluidos}/${feedback.estatisticas.totalExercicios} (${feedback.estatisticas.percentualConcluido}%)</span>
                </div>
                <div class="feedback-date">
                  <i class="bi bi-calendar stat-icon"></i>
                  ${dataFormatada}
                </div>
              </div>
            </div>
          `;
        }
      });

      feedbacksContainer.innerHTML = feedbacksHTML;
    }

    // Enhanced function to add cross-reference user information
    function enhanceFeedbackWithUserInfo(feedback) {
      const db = new GymFlowStorage('gymflow');
      const users = db.get('users') || [];

      // Get personal trainer info
      const personalTrainer = users.find(user => user.id === feedback.personalId);
      feedback.personalTrainerNome = personalTrainer ? personalTrainer.nome : 'Personal não encontrado';

      // Get student info if not already present
      if (!feedback.alunoNome) {
        const student = users.find(user => user.id === feedback.alunoId);
        feedback.alunoNome = student ? student.nome : 'Aluno não encontrado';
      }

      return feedback;
    }
