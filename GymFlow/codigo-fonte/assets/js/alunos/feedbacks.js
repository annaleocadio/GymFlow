
    document.addEventListener('DOMContentLoaded', function () {
      // Carregar e exibir o nome do usuário atual
      const currentUser = JSON.parse(localStorage.getItem('currentUser'));
 
      const feedbacksContainer = document.getElementById('feedbacksContainer');

   

      // Verificar se o usuário é um aluno
      if (!currentUser || (currentUser.tipo !== 'aluno' && currentUser.tipo !== 'trainer')) {
        feedbacksContainer.innerHTML = '<div class="alert alert-warning">Você não tem permissão para acessar esta página.</div>';
        return;
      }

      // Carregar os feedbacks do aluno
      loadMyFeedbacks(currentUser.id);
    });

    function loadMyFeedbacks(alunoId) {
      const feedbacksContainer = document.getElementById('feedbacksContainer');
      const db = new GymFlowStorage('gymflow');

      // Obter todos os feedbacks
      const allFeedbacks = db.get('feedbacks') || [];

      // Filtrar feedbacks enviados por este aluno
      const myFeedbacks = allFeedbacks.filter(feedback => feedback.alunoId === alunoId);

      // Ordenar por data (mais recentes primeiro)
      myFeedbacks.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));

      // Exibir os feedbacks
      if (myFeedbacks.length === 0) {
        feedbacksContainer.innerHTML = '<div class="no-feedbacks">Você ainda não enviou nenhum feedback.</div>';
        return;
      }

      // Montar o HTML dos feedbacks
      let feedbacksHTML = '';

      myFeedbacks.forEach(feedback => {
        // Buscar informações do personal trainer
        const personalTrainerInfo = enhanceFeedbackWithUserInfo(feedback);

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

        feedbacksHTML += `
          <div class="feedback-card">
            <div class="feedback-header">
              <div>
                <h5 class="mb-0">${feedback.treinoNome}</h5>
                <div class="personal-trainer-info">
                  <small>Enviado para: <strong>${personalTrainerInfo.personalTrainerNome}</strong></small>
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
      });

      feedbacksContainer.innerHTML = feedbacksHTML;
    }

    // Função para adicionar informações do personal trainer
    function enhanceFeedbackWithUserInfo(feedback) {
      const db = new GymFlowStorage('gymflow');
      const personals = db.get('alunos') || [];
      console.log(feedback);
      console.log(personals);

      // Get personal trainer info
      const personalTrainer = personals.find(personal => personal.id === feedback.personalId);
      console.log(personalTrainer);
      feedback.personalTrainerNome = personalTrainer ? personalTrainer.nome : 'Personal não encontrado';

      return feedback;
    }
