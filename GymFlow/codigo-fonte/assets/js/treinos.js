document.addEventListener('DOMContentLoaded', function() {
    // Elementos do DOM
  
const elements = {
    treinosContainer: document.getElementById('treinosContainer'),
    focoTreino: document.getElementById('focoTreino') // Adicione esta linha
};

// Corrigir a função de confirmação
document.getElementById("confirmarSolicitacao").addEventListener("click", () => {
    const foco = elements.focoTreino.value; // Usar elements.focoTreino em vez de focoInput
    if (!foco) {
        alert("Selecione um foco para o treino.");
        return;
    }

    const user = JSON.parse(sessionStorage.getItem('session'));
    if (!user || !user.id) {
        alert("Usuário não identificado. Faça login novamente.");
        return;
    }

    // Obter solicitações existentes ou array vazio
    const solicitacoes = JSON.parse(localStorage.getItem('solicitacoes')) || [];
    
    const novaSolicitacao = {
        id: Date.now().toString(),
        alunoId: user.id,
        alunoNome: user.nome,
        foco: foco,
        dataSolicitacao: new Date().toISOString(),
        status: "Pendente"
    };

    solicitacoes.push(novaSolicitacao);
    localStorage.setItem('solicitacoes', JSON.stringify(solicitacoes));

    // Atualizar última solicitação
    user.ultimaFicha = new Date().toISOString();
    sessionStorage.setItem('session', JSON.stringify(user));
    
    // alert(`Ficha solicitada com foco em: ${foco}`);
    bootstrap.Modal.getInstance(document.getElementById('modalFicha')).hide();
    
    // Debug
    console.log("Solicitação salva:", novaSolicitacao);
    console.log("Todas solicitações:", JSON.parse(localStorage.getItem('solicitacoes')));
});

    // Inicialização
    init();

    function init() {
        // Verificar se estamos na página de treinos do aluno
        if (elements.treinosContainer) {
            loadTreinosEFichas();
        }
    }

    function loadTreinosEFichas() {
        // Recuperar o usuário atual do localStorage
    
        const currentUser = JSON.parse(sessionStorage.getItem('session'))
        
        if (!currentUser || !currentUser.id) {
            elements.treinosContainer.innerHTML = '<div class="alert alert-warning">Usuário não identificado. Por favor, faça login novamente.</div>';
            return;
        }
        
        // Criar uma instância do GymFlowStorage
        const db = new GymFlowStorage('gymflow');
        
        // Buscar treinos relacionados ao aluno atual
        const todosTreinos = db.get('treinos') || [];
        const treinosDoAluno = todosTreinos.filter(treino => treino.alunoId === currentUser.id);
        
        // Buscar fichas relacionadas ao aluno atual
        const todasFichas = db.get('fichas') || [];
        const fichasDoAluno = todasFichas.filter(ficha => ficha.alunoId === currentUser.id);
        
        // Imprimir fichas no console para debug
        console.log('Usuário atual:', currentUser);
        console.log('ID do usuário atual:', currentUser.id);
        console.log('Todas as fichas:', todasFichas);
        console.log('Fichas do aluno:', fichasDoAluno);
        
        // Renderizar os treinos e fichas
        if (fichasDoAluno.length > 0) {
            renderFichas(fichasDoAluno);
        } else if (treinosDoAluno.length > 0) {
            renderTreinos(treinosDoAluno);
        } else {
            elements.treinosContainer.innerHTML = '<div class="alert alert-info">Nenhum treino ou ficha cadastrado para você ainda.</div>';
        }
    }
    
    function renderFichas(fichas) {
        // Limpar o container
        elements.treinosContainer.innerHTML = '';
        
        // Título da seção
        const tituloSection = document.createElement('h2');
        tituloSection.className = 'mb-4';
        tituloSection.textContent = 'Minhas Fichas de Treino';
        elements.treinosContainer.appendChild(tituloSection);
        
        // Container para as fichas
        const fichasContainer = document.createElement('div');
        fichasContainer.className = 'fichas-container';
        
        // Ordenar por data de criação (mais recentes primeiro)
        fichas.sort((a, b) => {
            return new Date(b.dataCriacao || 0) - new Date(a.dataCriacao || 0);
        });
        
        // Definir cores para os tipos de treino (fallback para imagens)
        const coresTreino = {
            'A': '#6C4D7C', // Roxo para pernas
            'B': '#4D7C6C', // Verde para peito/bíceps
            'C': '#7C4D4D', // Vermelho para costas/tríceps
            'default': '#45586C' // Cor padrão
        };
        
        // Letras para atribuir sequencialmente
        const letras = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
        
        // Renderizar cada ficha com a letra correspondente à sua posição
        fichas.forEach((ficha, index) => {
            // Atribuir letra baseada na posição (A para o primeiro, B para o segundo, etc.)
            const letra = index < letras.length ? letras[index] : '';
            
            // Criar ficha card com a letra atribuída
            const fichaCard = createFichaCard(ficha, coresTreino, letra);
            fichasContainer.appendChild(fichaCard);
        });
        
        elements.treinosContainer.appendChild(fichasContainer);
    }
    
    function createFichaCard(ficha, coresTreino, letraAtribuida) {
        // Usar a letra atribuída em vez da letra da ficha
        const letra = letraAtribuida || '';
        const numExercicios = ficha.exercicios ? ficha.exercicios.length : 0;
        const professor = `Prof. ${ficha.personalNome || 'Personal'}`;
        const corFundo = letra && coresTreino[letra] ? coresTreino[letra] : coresTreino['default'];
        
        // Determinar qual imagem usar com base no nome do treino
        let imagemUrl = '../../assets/img/treinos/braço.png'; // Imagem padrão
        const nomeTreino = ficha.nome ? ficha.nome.toLowerCase() : '';
        
        // Verificar palavras-chave no nome do treino para selecionar a imagem apropriada
        if (nomeTreino.includes('perna') || nomeTreino.includes('leg') || 
            nomeTreino.includes('inferiores') || nomeTreino.includes('glúteo') || 
            nomeTreino.includes('gluteo') || nomeTreino.includes('quadrícep') || 
            nomeTreino.includes('quadricep')) {
            imagemUrl = '../../assets/img/treinos/perna.png';
        } 
        else if (nomeTreino.includes('costa') || nomeTreino.includes('dors') || 
            nomeTreino.includes('back') || nomeTreino.includes('puxada') || 
            nomeTreino.includes('remada') || nomeTreino.includes('trap')) {
            imagemUrl = '../../assets/img/treinos/costas.png';
        }
        else if (nomeTreino.includes('braço') || nomeTreino.includes('braco') || 
            nomeTreino.includes('bicep') || nomeTreino.includes('bícep') || 
            nomeTreino.includes('tricep') || nomeTreino.includes('trícep') || 
            nomeTreino.includes('peito') || nomeTreino.includes('chest') || 
            nomeTreino.includes('superiores')) {
            imagemUrl = '../../assets/img/treinos/braço.png';
        }
        
        // Criar card container
        const card = document.createElement('div');
        card.className = 'ficha-card';
        card.dataset.id = ficha.id;
        
        // Imagem da ficha - com fallback para cor de fundo
        const imagem = document.createElement('div');
        imagem.className = 'ficha-image';
        
        // Tenta carregar a imagem, se falhar usa a cor de fundo
        const imgTemp = new Image();
        imgTemp.onload = () => {
            imagem.style.backgroundImage = `url('${imagemUrl}')`;
        };
        imgTemp.onerror = () => {
            imagem.style.backgroundColor = corFundo;
            // Adicionar um ícone ou texto para indicar o tipo de treino
            const iconeContainer = document.createElement('div');
            iconeContainer.style.display = 'flex';
            iconeContainer.style.alignItems = 'center';
            iconeContainer.style.justifyContent = 'center';
            iconeContainer.style.height = '100%';
            iconeContainer.style.color = '#ffffff';
            iconeContainer.style.fontSize = '24px';
            iconeContainer.textContent = letra || 'T';
            imagem.appendChild(iconeContainer);
        };
        imgTemp.src = imagemUrl;
        
        // Enquanto aguarda, define a cor de fundo como fallback
        imagem.style.backgroundColor = corFundo;
        
        card.appendChild(imagem);
        
        // Título da ficha
        const titulo = document.createElement('div');
        titulo.className = 'ficha-title';
        titulo.textContent = 'FICHA DE TREINAMENTO';
        card.appendChild(titulo);
        
        // Professor
        const professorElement = document.createElement('div');
        professorElement.className = 'ficha-professor';
        professorElement.textContent = professor;
        card.appendChild(professorElement);
        
        // Nome do treino
        const nome = document.createElement('div');
        nome.className = 'ficha-nome';
        nome.textContent = ficha.nome || 'Ficha de Treino';
        card.appendChild(nome);
        
        // Número de exercícios
        const exercicios = document.createElement('div');
        exercicios.className = 'ficha-exercicios';
        exercicios.textContent = `${numExercicios.toString().padStart(2, '0')} exercícios`;
        card.appendChild(exercicios);
        
        // Label com a letra
        if (letra) {
            const label = document.createElement('div');
            label.className = 'ficha-label';
            label.textContent = letra;
            card.appendChild(label);
        }
        
        // Adicionar evento de clique para visualizar detalhes
        card.addEventListener('click', () => {
            // Log para depuração
            console.log('Ficha clicada:', ficha);
            
            // Criar URL amigável baseada no nome do treino
            let urlTreino = ficha.id; // Usar ID como fallback
            
            // Se houver um nome de treino, usar para criar um parâmetro mais amigável
            if (ficha.nome) {
                // Normalizar o nome para URL (remover acentos, espaços, caracteres especiais)
                urlTreino = ficha.nome
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, '-') // Substitui caracteres especiais por hífens
                    .replace(/-+/g, '-') // Remove hífens duplicados
                    .replace(/^-|-$/g, ''); // Remove hífens no início e fim
            }
            
            // Navegar para a página de detalhes do treino usando query parameter
            window.location.href = `./treino/treino-detalhe.html?treino=${encodeURIComponent(urlTreino)}&id=${ficha.id}`;
        });
        
        return card;
    }
    
    function renderTreinos(treinos) {
        // Limpar o container
        elements.treinosContainer.innerHTML = '';
        
        if (treinos.length === 0) {
            elements.treinosContainer.innerHTML = '<div class="alert alert-info">Nenhum treino cadastrado para você ainda.</div>';
            return;
        }
        
        // Ordenar por data (mais recente primeiro)
        treinos.sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao));
        
        // Container para os cards de treino
        const treinosGrid = document.createElement('div');
        treinosGrid.className = 'treinos-grid';
        
        // Renderizar cada treino
        treinos.forEach(treino => {
            const treinoCard = createTreinoCard(treino);
            treinosGrid.appendChild(treinoCard);
        });
        
        elements.treinosContainer.appendChild(treinosGrid);
    }
    
    function createTreinoCard(treino) {
        const card = document.createElement('div');
        card.className = 'card treino-card';
        card.dataset.id = treino.id;
        
        const cardHeader = document.createElement('div');
        cardHeader.className = 'card-header';
        cardHeader.innerHTML = `<h5>${treino.nome}</h5>`;
        
        const cardBody = document.createElement('div');
        cardBody.className = 'card-body';
        
        // Adicionar descrição do treino
        if (treino.descricao) {
            const descricao = document.createElement('p');
            descricao.className = 'card-text';
            descricao.textContent = treino.descricao;
            cardBody.appendChild(descricao);
        }
        
        // Adicionar exercícios do treino
        if (treino.exercicios && treino.exercicios.length > 0) {
            const exerciciosList = document.createElement('ul');
            exerciciosList.className = 'list-group mt-3';
            
            treino.exercicios.forEach(exercicio => {
                const item = document.createElement('li');
                item.className = 'list-group-item';
                item.textContent = exercicio.nome;
                exerciciosList.appendChild(item);
            });
            
            cardBody.appendChild(exerciciosList);
        }
        
        // Adicionar metadados do treino
        const metaData = document.createElement('div');
        metaData.className = 'card-footer text-muted';
        metaData.innerHTML = `
            <small>Criado em: ${new Date(treino.dataCriacao).toLocaleDateString()}</small>
            <small class="float-end">${treino.exercicios ? treino.exercicios.length : 0} exercícios</small>
        `;
        
        card.appendChild(cardHeader);
        card.appendChild(cardBody);
        card.appendChild(metaData);
        
        // Adicionar evento de clique para abrir detalhes
        card.addEventListener('click', () => {
            console.log('Treino clicado:', treino);
            
            // Criar URL amigável baseada no nome do treino
            let urlTreino = treino.id; // Usar ID como fallback
            
            // Se houver um nome de treino, usar para criar um parâmetro mais amigável
            if (treino.nome) {
                // Normalizar o nome para URL (remover acentos, espaços, caracteres especiais)
                urlTreino = treino.nome
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '') // Remove acentos
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, '-') // Substitui caracteres especiais por hífens
                    .replace(/-+/g, '-') // Remove hífens duplicados
                    .replace(/^-|-$/g, ''); // Remove hífens no início e fim
            }
            
            // Navegar para a página de detalhes do treino usando query parameter
            window.location.href = `./treino/treino-detalhe.html?treino=${encodeURIComponent(urlTreino)}&id=${treino.id}`;
        });
        
        return card;
    }
});
document.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById("btnSolicitarFicha");
    const modal = new bootstrap.Modal(document.getElementById('modalFicha'));
    const focoInput = document.getElementById('focoTreino');

    const diasEntre = (d1, d2) => Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));

    btn.addEventListener('click', () => {
      const user = JSON.parse(localStorage.getItem("currentUser"));
      const ultimaFicha = user?.ultimaFicha ? new Date(user.ultimaFicha) : null;
      const hoje = new Date();

      if (!ultimaFicha || diasEntre(ultimaFicha, hoje) >= 0) {
        modal.show();
      } else {
        alert("Você só pode solicitar uma nova ficha após 7 dias da última.");
      }
    });

    document.getElementById("confirmarSolicitacao").addEventListener("click", () => {
      const foco = focoInput.value;
      if (!foco) {
        alert("Selecione um foco para o treino.");
        return;
      }

      let user = JSON.parse(sessionStorage.getItem('session'))
      user.ultimaFicha = new Date().toISOString();
      localStorage.setItem("currentUser", JSON.stringify(user));
      alert("Ficha solicitada com foco em: " + foco);
      modal.hide();
      
    });  
    /*  sulução de bug html "Uncaught ReferenceError: html is not defined" linha 395
    html += '</div>';
    listaSolicitacoes.innerHTML = html;*/
  }); 
  // Botao para solicitar nova ficha // 
document.getElementById("confirmarSolicitacao").addEventListener("click", () => {
  const foco = focoInput.value;
  if (!foco) {
    alert("Selecione um foco para o treino.");
    return;
  }

  // Obter usuário atual do sessionStorage
  const user = JSON.parse(sessionStorage.getItem('session'));
  if (!user || !user.id) {
    alert("Usuário não identificado. Faça login novamente.");
    return;
  }

  // Obter solicitações existentes do localStorage ou criar array vazio
  const solicitacoes = JSON.parse(localStorage.getItem('solicitacoes')) || [];
  
  // Criar nova solicitação
  const novaSolicitacao = {
    id: Date.now().toString(),
    alunoId: user.id,
    alunoNome: user.nome,
    foco: foco,
    dataSolicitacao: new Date().toISOString(),
    status: "Pendente"
  };

  // Adicionar nova solicitação ao array
  solicitacoes.push(novaSolicitacao);
  
  // Salvar no localStorage
  localStorage.setItem('solicitacoes', JSON.stringify(solicitacoes));

  // Atualizar data da última solicitação no sessionStorage
  user.ultimaFicha = new Date().toISOString();
  sessionStorage.setItem('session', JSON.stringify(user));
  
  alert(`Ficha solicitada com foco em: ${foco}`);
  modal.hide();
  
  // Debug: Verificar no console
  console.log("Solicitação salva:", novaSolicitacao);
  console.log("Todas solicitações:", JSON.parse(localStorage.getItem('solicitacoes')));
});

document.getElementById('btnVerSolicitacoes').addEventListener('click', function() {
  const modalSolicitacoes = new bootstrap.Modal(document.getElementById('modalSolicitacoes'));
  const listaSolicitacoes = document.getElementById('listaSolicitacoes');
  
  // Mostrar spinner de carregamento
  listaSolicitacoes.innerHTML = `
    <div class="d-flex justify-content-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Carregando...</span>
      </div>
    </div>
  `;
  
  // Abrir o modal primeiro
  modalSolicitacoes.show();
  
  // Obter usuário atual
  const currentUser = JSON.parse(sessionStorage.getItem('session'));
  console.log("Usuário atual:", currentUser); // Debug
  
  if (!currentUser || !currentUser.id) {
    listaSolicitacoes.innerHTML = '<div class="alert alert-warning">Usuário não identificado</div>';
    return;
  }
  
  // Obter solicitações do localStorage
  const todasSolicitacoes = JSON.parse(localStorage.getItem('solicitacoes')) || [];
  console.log("Todas solicitações:", todasSolicitacoes); // Debug
  
  // Filtrar solicitações do usuário atual
  const solicitacoesDoAluno = todasSolicitacoes.filter(s => s.alunoId === currentUser.id);
  console.log("Solicitações do aluno:", solicitacoesDoAluno); // Debug
  
  // Ordenar por data (mais recente primeiro)
  solicitacoesDoAluno.sort((a, b) => new Date(b.dataSolicitacao) - new Date(a.dataSolicitacao));
  
  // Renderizar lista
  if (solicitacoesDoAluno.length === 0) {
    listaSolicitacoes.innerHTML = '<div class="alert alert-info">Nenhuma solicitação encontrada</div>';
  } else {
    let html = '<div class="list-group">';
    
    solicitacoesDoAluno.forEach(solicitacao => {
      const data = new Date(solicitacao.dataSolicitacao).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
      
      html += `
        <div class="list-group-item">
          <div class="d-flex w-100 justify-content-between">
            <h6 class="mb-1">Foco: ${solicitacao.foco}</h6>
            <small>${data}</small>
          </div>
          <p class="mb-1">Status: <span class="badge ${solicitacao.status === 'Aprovada' ? 'bg-success' : 'bg-warning'}">${solicitacao.status || 'Pendente'}</span></p>
        </div>
      `;
    });
    
    html += '</div>';
    listaSolicitacoes.innerHTML = html;
  }
});
