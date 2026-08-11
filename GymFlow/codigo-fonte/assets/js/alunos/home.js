class PainelAlertasAluno {
    constructor() {
        // Inicializar o storage
        this.db = new GymFlowStorage("gymflow");

        this.alertasMotivacionais = [
            "💪 A diferença entre o possível e o impossível está na sua determinação!",
            "🔥 Cada gota de suor hoje é um passo mais perto do seu objetivo!",
            "⚡ Seus únicos limites são aqueles que você aceita!",
            "🎯 O sucesso é a soma de pequenos esforços repetidos dia após dia!",
            "🚀 Não pare quando estiver cansado, pare quando terminar!",
            "💎 Diamantes são formados sob pressão. Você também!",
            "🏆 Champions train, losers complain. Qual você escolhe ser hoje?",
            "🌟 A motivação te coloca em movimento, o hábito te mantém indo!",
            "⭐ Seja mais forte que suas desculpas!",
            "🔋 Energia positiva, resultados extraordinários!"
        ];

        this.diasSemana = {
            'dom': 0, 'seg': 1, 'ter': 2, 'qua': 3,
            'qui': 4, 'sex': 5, 'sab': 6
        };
        // Configurações de tempo de vida dos alertas (em dias)
        this.tempoVidaAlertas = {
            'treino': 1,        // Alertas de treino expiram em 1 dia
            'motivacional': 1,
            'performance': 1
        };

        this.init();
    }

    init() {

        this.atualizarAlertas();

        // Atualizar alertas a cada 5 minutos
        setInterval(() => this.atualizarAlertas(), 5 * 60 * 1000);
    }

    obterAlunoLogado() {

        const session = JSON.parse(sessionStorage.getItem('session'));

        if (!session.id) return null;

        return this.db.getById('alunos', session.id);
    }

    obterDiaAtual() {
        const hoje = new Date();
        const dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
        return dias[hoje.getDay()];
    }

    obterHoraAtual() {
        const agora = new Date();
        return agora.getHours().toString().padStart(2, '0') + ':' +
            agora.getMinutes().toString().padStart(2, '0');
    }

    formatarTempo(data) {
        const agora = new Date();
        const dataAlerta = new Date(data);
        const diferenca = agora - dataAlerta;
        const minutos = Math.floor(diferenca / (1000 * 60));
        const horas = Math.floor(diferenca / (1000 * 60 * 60));
        const dias = Math.floor(diferenca / (1000 * 60 * 60 * 24));

        if (minutos < 60) {
            return `${minutos} min atrás`;
        } else if (horas < 24) {
            return `${horas}h atrás`;
        } else if (dias === 1) {
            return 'Ontem';
        } else if (dias < 7) {
            return `${dias} dias atrás`;
        } else {
            return dataAlerta.toLocaleDateString('pt-BR');
        }
    }

    criarAlertaTreino(aluno, ficha) {
        const diaAtual = this.obterDiaAtual();
        const horaAtual = this.obterHoraAtual();

        // Verificar se hoje é dia de treino
        console.log(diaAtual, ficha.diasSemana)
        if (!ficha.diasSemana.includes(diaAtual)) {
            console.log("deu null")
            return null;
        }



        // Verificar se já existe um alerta de treino para hoje
        const hoje = new Date().toDateString();
        const alertasHoje = this.db.find('alertas', 'user_id', aluno.id).filter(alerta => {
            return alerta.tipo === 'treino' && new Date(alerta.created).toDateString() === hoje && alerta.titulo != undefined
        }

        );

        if (alertasHoje.length > 0) {
            return null;
        }

        // Criar novo alerta de treino
        const novoAlerta = {
            user_id: aluno.id,
            tipo: 'treino',
            titulo: 'Lembrete de Treino',
            texto: `Não se esqueça do seu treino de hoje! ${ficha.nome} - ${this.obterExerciciosFicha(ficha)}`,
            agenda_dia: diaAtual,
            agenda_hora: horaAtual,
            created: new Date().toISOString(),
            expireAt: this.calcularDataExpiracao('treino'), // Data de expiração
            lido: false
        };

        this.db.insert('alertas', novoAlerta);
        return novoAlerta;
    }

    criarAlertaMotivacional(aluno) {
        // Criar alerta motivacional aleatório uma vez por dia
        const hoje = new Date().toDateString();
        const alertasHoje = this.db.find('alertas', 'user_id', aluno.id)
            .filter(alerta =>
                alerta.tipo === 'motivacional' &&
                new Date(alerta.created).toDateString() === hoje
            );

        if (alertasHoje.length > 0) {
            return null;
        }

        const mensagemAleatoria = this.alertasMotivacionais[
            Math.floor(Math.random() * this.alertasMotivacionais.length)
        ];

        const novoAlerta = {
            user_id: aluno.id,
            tipo: 'motivacional',
            titulo: 'Mensagem Motivacional',
            texto: mensagemAleatoria,
            created: new Date().toISOString(),
            expireAt: this.calcularDataExpiracao('motivacional'), // Data de expiração
            lido: false
        };

        this.db.insert('alertas', novoAlerta);
        return novoAlerta;
    }

    criarAlertaPerformance(aluno, mensagem) {
        const novoAlerta = {
            user_id: aluno.id,
            tipo: 'performance',
            titulo: 'Atualização de Performance',
            texto: mensagem,
            created: new Date().toISOString(),
            expireAt: this.calcularDataExpiracao('performance'), // Data de expiração
            lido: false
        };

        this.db.insert('alertas', novoAlerta);
        return novoAlerta;
    }

    obterExerciciosFicha(ficha) {
        if (!ficha.exercicios || ficha.exercicios.length === 0) {
            return "";
        }

        const nomesExercicios = ficha.exercicios.slice(0, 2).map(ex => {
            const exercicio = this.db.getById('exercicios', ex.exercicio_id);
            return exercicio ? exercicio.nome : "Exercicio excluído";
        });

        if (ficha.exercicios.length > 2) {
            return nomesExercicios.join(', ') + ' e mais...';
        }

        return nomesExercicios.join(' e ');
    }

    obterAlertasAluno(alunoId) {
        // Buscar todos os alertas do aluno
        const alertasAluno = this.db.find('alertas', 'user_id', alunoId);

        // Filtrar alertas agendados que ainda não devem ser exibidos
        const alertasFiltrados = alertasAluno.filter(alerta => {
            // Se o alerta está expirado, não exibir
            if (alerta.agendado && this.alertaAgendadoExpirado(alerta)) {
                return false;
            } else if (!alerta.agendado && this.alertaExpirado(alerta)) {
                return false;
            }

            // Se tem agendamento, verificar se deve ser exibido
            if (alerta.agenda_dia) {
                return this.deveExibirAlertaAgendado(alerta);
            }

            // Alertas sem agendamento sempre são exibidos (se não estão expirados)
            return true;
        });

        // Ordenar por data (mais recentes primeiro) e limitar a 10
        return alertasFiltrados
            .sort((a, b) => new Date(b.created) - new Date(a.created))
            .slice(0, 10);
    }

    // Verificar se um alerta agendado deve ser exibido agora
    deveExibirAlertaAgendado(alerta) {
        // Se não tem agendamento, exibe normalmente
        if (!alerta.agenda_dia) {
            return true;
        }

        const diaAtual = this.obterDiaAtual();


        // Verificar se é o dia correto
        if (alerta.agenda_dia !== diaAtual) {
            return false;
        }
        return true;

    }

    // Verificar se alerta agendado está expirado
    alertaAgendadoExpirado(alerta) {
        if (!alerta.agenda_dia) {
            // Para alertas sem agendamento, usar verificação normal
            return this.alertaExpirado(alerta);
        }

        // Para alertas agendados, verificar se já passou do período de vida após o dia agendado
        if (!alerta.expireAt) {
            return false;
        }

        const agora = new Date();
        const dataExpiracao = new Date(alerta.expireAt);
        return agora > dataExpiracao;
    }


    marcarComoLido(alertaId) {
        // Atualizar o alerta para marcado como lido
        this.db.update('alertas', alertaId, { lido: true });
        this.renderizarAlertas();
    }

    excluirAlerta(alertaId) {
        // Excluir o alerta
        this.db.delete('alertas', alertaId);
        this.renderizarAlertas();
    }

    obterIconeAlerta(tipo) {
        const icones = {
            'treino': '🏋️',
            'performance': '📈',
            'motivacional': '🔥'
        };
        return icones[tipo] || '📢';
    }

    renderizarAlertas() {
        const alunoLogado = this.obterAlunoLogado();
        if (!alunoLogado) {
            console.log('Nenhum aluno logado encontrado');
            return;
        }

        const alertasAluno = this.obterAlertasAluno(alunoLogado.id);
        const container = document.querySelector('.painel-alerta-content');

        if (!container) {
            console.log('Container de alertas não encontrado');
            return;
        }

        if (alertasAluno.length === 0) {
            container.innerHTML = `
                <div class="sem-alertas">
                    <div class="sem-alertas-icon">📭</div>
                    <div class="sem-alertas-texto">Nenhum alerta no momento</div>
                </div>
            `;
            return;
        }

        const alertasHtml = alertasAluno.map(alerta => `
            <div class="alerta ${alerta.tipo} ${alerta.lido ? 'read' : 'unread'}" data-alerta-id="${alerta.id}">
                <div class="alerta-icon">${this.obterIconeAlerta(alerta.tipo)}</div>
                <div class="alerta-content">
                    <div class="alerta-title">${alerta.titulo ? alerta.titulo : 'Alerta do personal trainer'}</div>
                    <div class="alerta-message">${alerta.texto}</div>
                    <div class="alerta-time">${this.formatarTempo(alerta.created)}</div>
                </div>
                <div class="alerta-actions">
                    ${!alerta.lido ? `<div class="action-btn mark-read" title="Marcar como lida" onclick="painelAlertaAluno.marcarComoLido('${alerta.id}')">✓</div>` : ''}
                    <div class="action-btn delete" title="Excluir" onclick="painelAlertaAluno.excluirAlerta('${alerta.id}')">×</div>
                </div>
            </div>
        `).join('');

        container.innerHTML = alertasHtml;
    }
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async atualizarAlertas() {
        const alunoLogado = this.obterAlunoLogado();
        if (!alunoLogado) return;


        // Limpar alertas expirados antes de atualizar
        this.limparAlertasExpirados();

        // Buscar fichas do aluno usando a função find
        const fichasAluno = this.db.find('fichas', 'alunoId', alunoLogado.id);

        // Criar alertas de treino para cada ficha
        fichasAluno.forEach(ficha => {
            this.criarAlertaTreino(alunoLogado, ficha);
        });


        await this.delay(1000); // como o id é gerado por timestamp Date.now().toString(), esperar um tempo para garantir que os IDs dos alertas sejam únicos

        // Criar alerta motivacional (uma vez por dia)
        this.criarAlertaMotivacional(alunoLogado);

        // Renderizar os alertas atualizados
        this.renderizarAlertas();
    }



    // Método para adicionar alerta de performance personalizado
    adicionarAlertaPerformance(mensagem) {
        const alunoLogado = this.obterAlunoLogado();
        if (alunoLogado) {
            this.criarAlertaPerformance(alunoLogado, mensagem);
            this.renderizarAlertas();
        }
    }
    // Calcular data de expiração baseada no tipo de alerta
    calcularDataExpiracao(tipoAlerta) {
        const agora = new Date();
        const diasVida = this.tempoVidaAlertas[tipoAlerta] || 7; // Padrão: 7 dias
        const dataExpiracao = new Date(agora.getTime() + (diasVida * 24 * 60 * 60 * 1000));
        return dataExpiracao.toISOString();
    }

    // Verificar se um alerta está expirado
    alertaExpirado(alerta) {
        if (!alerta.expireAt) {
            return false; // Se não tem data de expiração, não expira
        }

        const agora = new Date();
        const dataExpiracao = new Date(alerta.expireAt);
        return agora > dataExpiracao;
    }


    limparAlertasExpirados() {
        const todosAlertas = this.db.get('alertas');
        let removidos = 0;

        todosAlertas.forEach(alerta => {
            if (this.alertaExpirado(alerta)) {
                this.db.delete('alertas', alerta.id);
                removidos++;
            }
        });

        if (removidos > 0) {
            console.log(`🗑️ ${removidos} alertas expirados foram removidos automaticamente`);
            // Atualizar a renderização se houver alertas removidos
            this.renderizarAlertas();
        }
        console.log(`Total de alertas expirados removidos: ${removidos}`);

        return removidos;
    }

    // Obter todos os alertas não lidos de um aluno
    obterAlertasNaoLidos(alunoId) {
        return this.db.find('alertas', 'user_id', alunoId)
            .filter(alerta => !alerta.lido);
    }

    // Marcar todos os alertas como lidos
    marcarTodosComoLidos(alunoId) {
        const alertasNaoLidos = this.obterAlertasNaoLidos(alunoId);
        alertasNaoLidos.forEach(alerta => {
            this.db.update('alertas', alerta.id, { lido: true });
        });
        this.renderizarAlertas();
    }


}
// Inicializar o sistema quando a página carregar
let painelAlertaAluno = new PainelAlertasAluno();

class CalendarioSemana {
    constructor(alunoId) {
        this.alunoId = alunoId;
        this.storage = new GymFlowStorage("gymflow");
        this.diasSemana = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
        this.nomesDias = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
        this.hoje = new Date();
        this.fichasAluno = this.getFichasAluno();
        this.init();
    }


    init() {


        this.showFichasHeader();
        this.gerarHTMLFichasTreinoHoje();
        this.atualizarProgressoAluno();



    }

    showFichasHeader() {
        const fichasHoje = this.getFichasTreinoHoje();
        const header = document.querySelector('#titulo-fichas-hoje');
        if (fichasHoje.length > 0) {
            header.innerHTML = `
                  <span>  ${fichasHoje.map(ficha => `${ficha.nome} - ${painelAlertaAluno.obterExerciciosFicha(ficha)}`).join(' | ')} </span>
                   `;
        } else {
            header.innerHTML = `
                <span>Hoje não há treinos agendados</span>
            `;
        }
    }

    // Busca todas as fichas do aluno
    getFichasAluno() {
        const fichas = this.storage.get('fichas');
        return fichas.filter(ficha => ficha.alunoId === this.alunoId);
    }

    // Retorna o dia da semana atual no formato usado nas fichas
    getDiaAtual() {
        return this.diasSemana[this.hoje.getDay()];
    }

    // Verifica se um dia tem treino em alguma ficha
    temTreino(dia) {
        return this.fichasAluno.some(ficha =>
            ficha.diasSemana && ficha.diasSemana.includes(dia)
        );
    }

   


    getStatusTreino(dia) {

        // verificar posibilidade de um status de treino

        const fichaComTreino = this.fichasAluno.find(ficha =>
            ficha.diasSemana && ficha.diasSemana.includes(dia)
        );
        if (!fichaComTreino) return '';

        return "treino"
    }

    // Retorna os dados da semana atual
    getDadosSemana() {
        const inicioSemana = new Date(this.hoje);
        const diaAtual = this.hoje.getDay();

        // Calcula o início da semana (domingo)
        inicioSemana.setDate(this.hoje.getDate() - diaAtual);

        const dadosSemana = [];

        for (let i = 0; i < 7; i++) {
            const data = new Date(inicioSemana);
            data.setDate(inicioSemana.getDate() + i);

            const diaSemana = this.diasSemana[i];
            const isHoje = data.toDateString() === this.hoje.toDateString();
            const temTreino = this.temTreino(diaSemana);
            const statusTreino = this.getStatusTreino(diaSemana);

            // Define as classes CSS
            let classes = ['day-semana'];
            if (isHoje) classes.push('hoje');
            if (temTreino && isHoje) classes.push('treino');
            if (temTreino && !isHoje) classes.push('agenda');

            dadosSemana.push({
                nome: this.nomesDias[i],
                numero: data.getDate().toString().padStart(2, '0'),
                dia: diaSemana,
                classes: classes.join(' '),
                status: statusTreino,
                isHoje: isHoje,
                temTreino: temTreino
            });
        }

        return dadosSemana;
    }

    // Gera o HTML do calendário
    gerarHTML() {
        const dadosSemana = this.getDadosSemana();

        let html = '<div class="calendario-semana">';

        dadosSemana.forEach(dia => {
            html += `
                <div class="${dia.classes}">
                    <span class="nome-dia">${dia.nome}</span>
                    <span class="numero-dia">${dia.numero}</span>
                    ${dia.status ? `<span class="status-dia">${dia.status}</span>` : ''}
                </div>
            `;
        });

        html += '</div>';

        return html;
    }

    // Renderiza o calendário em um elemento específico
    renderizar(elementoId) {
        const elemento = document.getElementById(elementoId);
        if (elemento) {
            elemento.innerHTML = this.gerarHTML();
        } else {
            console.error(`Elemento com ID '${elementoId}' não encontrado`);
        }
    }

    // Atualiza o calendário (útil quando as fichas são modificadas)
    atualizar() {
        this.fichasAluno = this.getFichasAluno();
    }

    // Métodos utilitários adicionais

    // Retorna todas as fichas com treino hoje
    getFichasTreinoHoje() {
        const diaAtual = this.getDiaAtual();
        return this.fichasAluno.filter(ficha =>
            ficha.diasSemana && ficha.diasSemana.includes(diaAtual)
        );
    }

    // Verifica se hoje é dia de treino
    isTreinoHoje() {
        return this.temTreino(this.getDiaAtual());
    }

    // Retorna quantos dias de treino tem na semana
    getQuantidadeTreinosSemana() {
        let contador = 0;
        this.diasSemana.forEach(dia => {
            if (this.temTreino(dia)) contador++;
        });
        return contador;
    }

    // Retorna os próximos dias de treino
    getTreinosDaSemana() {
        const treinosDaSemana = [];
        const inicioSemana = new Date(this.hoje);
        inicioSemana.setDate(this.hoje.getDate() - this.hoje.getDay());

        for (let i = 0; i < this.diasSemana.length; i++) {
            if (this.temTreino(this.diasSemana[i])) {
                // Calcula a data correspondente ao dia da semana
                const data = new Date(inicioSemana);
                data.setDate(inicioSemana.getDate() + i);

                treinosDaSemana.push({
                    data: data.toISOString().split('T')[0], // formato YYYY-MM-DD
                    nome: this.diasSemana[i],
                    fichas: this.fichasAluno.filter(ficha =>
                        ficha.diasSemana && ficha.diasSemana.includes(this.diasSemana[i])
                    ),
                });
            }
        }

        return treinosDaSemana;
    }

    // Gera HTML das fichas de treino de hoje
    gerarHTMLFichasTreinoHoje() {


        let content = document.querySelector('.painel-ficha-content');
        if (content) {

          
            content.innerHTML = ''; // Limpa o conteúdo atual   
            const fichasHoje = this.getFichasTreinoHoje();
            if (fichasHoje.length === 0) {
                content.innerHTML = '<p>Nenhum treino programado para hoje.</p>';
                return;
            }



            fichasHoje.forEach(ficha => {
                const quantidadeExercicios = ficha.exercicios ? ficha.exercicios.length : 0;
                const nomePersonal = ficha.personalNome || 'Personal';
                content.insertAdjacentHTML('beforeend', `
                <div class="ficha-item">
                    <div class="ficha-imagem">
                        <img src="../../assets/img/empty.jpg" alt="Treino de Força">
                    </div>
                    <div class="ficha-info">
                        <span class="ficha-titulo">${ficha.nome}</span>
                        <div class="ficha-detalhes">
                            <span class="ficha-personal">Prof. ${nomePersonal}</span>
                            <span class="ficha-quantidade-exercicio">${quantidadeExercicios} Exercício${quantidadeExercicios !== 1 ? 's' : ''}</span>
                        </div>
                    </div>
                </div>
            `);

            });

         

        }

    }

    atualizarProgressoAluno() {
        // Obter todos os dias da semana
        const diasSemana = this.diasSemana;

        // Obter todas as fichas do aluno
        const fichasSemana = this.fichasAluno.filter(ficha =>
            ficha.diasSemana && ficha.diasSemana.some(dia => diasSemana.includes(dia))
        );

        // Montar lista de treinos programados na semana (considerando cada ficha em cada dia programado)
        let treinosSemana = [];
        fichasSemana.forEach(ficha => {
            ficha.diasSemana.forEach(dia => {
                if (diasSemana.includes(dia)) {
                    treinosSemana.push({
                        fichaId: ficha.id,
                        diaSemana: dia
                    });
                }
            });
        });

        const totalTreinosSemana = treinosSemana.length;

        // Data do início da semana atual (domingo)
        const dataInicio = new Date(this.hoje);
        dataInicio.setDate(this.hoje.getDate() - this.hoje.getDay());
        dataInicio.setHours(0, 0, 0, 0);

        // Data do fim da semana atual (sábado 23:59:59)
        const dataFim = new Date(dataInicio);
        dataFim.setDate(dataInicio.getDate() + 7);
        dataFim.setHours(0, 0, 0, 0);

        // Obter feedbacks do aluno na semana atual
        const feedbacks = this.storage.find('feedbacks', 'alunoId', this.alunoId)
            .filter(feedback => {
                const dataFeedback = new Date(feedback.dataCriacao);
                return dataFeedback >= dataInicio && dataFeedback < dataFim;
            });

        // Para cada treino programado na semana, verificar se há feedback concluído correspondente
        let treinosConcluidos = 0;
        treinosSemana.forEach(treino => {
            // Procurar feedback para essa ficha, nesse dia da semana, na semana atual
            const feedback = feedbacks.find(fb => {
                // Verifica se o feedback é da ficha
                if (fb.treinoId !== treino.fichaId) return false;
                // Verifica se o feedback foi feito no dia correto da semana
                const dataFeedback = new Date(fb.dataCriacao);
                const diaFeedback = diasSemana[dataFeedback.getDay()];
                if (diaFeedback !== treino.diaSemana) return false;
                // Verifica se o treino foi concluído
                return fb.estatisticas &&
                    fb.estatisticas.exerciciosConcluidos === fb.estatisticas.totalExercicios &&
                    fb.estatisticas.totalExercicios > 0;
            });
            if (feedback) treinosConcluidos++;
        });

        // Calcular a porcentagem de conclusão
        const percentualConcluido = totalTreinosSemana > 0
            ? Math.round((treinosConcluidos / totalTreinosSemana) * 100)
            : 0;

        // Atualizar o painel de progresso
        const painelProgressoHeader = document.querySelector('.painel-progresso-sessoes');
        if (painelProgressoHeader) {
            painelProgressoHeader.innerHTML = `Sessões: <strong>${treinosConcluidos}/${totalTreinosSemana}</strong>`;
        }

        const barraPreenchimento = document.querySelector('.barra-preenchimento');
        if (barraPreenchimento) {
            // Limitar o preenchimento a 100% máximo
            const largura = Math.min(percentualConcluido, 100);
            barraPreenchimento.style.width = `${largura}%`;
        }

        const progressoTexto = document.querySelector('.progresso-texto');
        if (progressoTexto) {
            progressoTexto.textContent = `${percentualConcluido}% concluído`;
        }
    }

    
}

let calendario;
try {

    const session = JSON.parse(sessionStorage.getItem('session'));

    if (session.id) {
        calendario = new CalendarioSemana(session.id);
        calendario.renderizar('calendario-container');
   
        
    } else {
        alert('ERRO no calendario, nenhum aluno logado encontrado. Verifique a sessão.');
    }

} catch (error) {
    console.error('Erro ao iniciar calendario', error);
}

// Verificar se hoje é dia de treino
//console.log('Hoje é dia de treino:', calendario.isTreinoHoje());

// Obter ID da ficha do treino de hoje
console.log('ID da ficha de hoje:', calendario.getFichasTreinoHoje());

// Obter próximos treinos
console.log('Próximos treinos:', calendario.getTreinosDaSemana());



