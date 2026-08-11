/**
 * Script para carregar alunos no dropdown da página Nova Ficha de Treinamento
 */

// Função para carregar alunos do banco de dados
function carregarAlunosDropdown() {
    console.log("Carregando alunos do localStorage...");
    
    try {
        // Obter a lista de alunos diretamente do localStorage
        const alunosJSON = localStorage.getItem('alunos');
        const alunos = alunosJSON ? JSON.parse(alunosJSON) : [];
        console.log("Alunos encontrados:", alunos);
        
        // Selecionar o elemento onde os alunos serão exibidos
        const userListElement = document.getElementById('user_list_seach');
        
        if (!userListElement) {
            console.error("Elemento 'user_list_seach' não encontrado!");
            return;
        }
        
        // Limpar conteúdo atual
        userListElement.innerHTML = '';
        
        // Verificar se há alunos
        const alunosReais = alunos.filter(a => !a.tipo || a.tipo !== 'personal');
        console.log("Alunos filtrados (apenas alunos, não personals):", alunosReais);
        
        if (alunosReais.length === 0) {
            userListElement.innerHTML = `
                <li>
                    <h6 class="dropdown-header">Nenhum aluno foi cadastrado.</h6>
                </li>
            `;
            return;
        }
        
        // Adicionar cada aluno à lista
        alunosReais.forEach(aluno => {
            const li = document.createElement('li');
            li.className = 'dropdown-item';
            li.onclick = function() {
                selecionarAluno(aluno.id, aluno.nome);
            };
            li.innerHTML = `
                <div class="d-flex align-items-center">
                    <div class="me-2">
                        <i class="bi bi-person-circle"></i>
                    </div>
                    <div>
                        <span>${aluno.nome}</span>
                        <small class="d-block text-muted">Idade: ${aluno.idade} | Nível: ${aluno.nivel || 'N/A'}</small>
                    </div>
                </div>
            `;
            userListElement.appendChild(li);
        });
    } catch (error) {
        console.error("Erro ao carregar alunos:", error);
    }
}

// Função para selecionar um aluno
function selecionarAluno(id, nome) {
    try {
        const idElement = document.getElementById('id_user');
        const nomeElement = document.getElementById('nome_user');
        
        if (idElement && nomeElement) {
            idElement.value = id;
            nomeElement.textContent = nome;
            
            // Fechar o dropdown ao selecionar
            const dropdown = document.querySelector('.dropdown-menu.show');
            if (dropdown) {
                dropdown.classList.remove('show');
            }
            
            console.log(`Aluno selecionado: ${nome} (ID: ${id})`);
        } else {
            console.error("Elementos para ID e/ou nome do usuário não encontrados");
        }
    } catch (error) {
        console.error("Erro ao selecionar aluno:", error);
    }
}

// Função para filtrar alunos ao digitar na pesquisa
function configurarPesquisaAlunos() {
    console.log("Configurando pesquisa de alunos...");
    
    try {
        const inputPesquisa = document.getElementById('buscarUsuarioInput');
        
        if (!inputPesquisa) {
            console.error("Elemento de busca 'buscarUsuarioInput' não encontrado!");
            return;
        }
        
        inputPesquisa.addEventListener('input', function() {
            try {
                const termo = this.value.toLowerCase();
                // Obter alunos diretamente do localStorage
                const alunosJSON = localStorage.getItem('alunos');
                const alunos = alunosJSON ? JSON.parse(alunosJSON) : [];
                
                // Filtrar alunos: excluir personals e filtrar pelo nome
                const alunosFiltrados = alunos.filter(a => 
                    (!a.tipo || a.tipo !== 'personal') && 
                    a.nome.toLowerCase().includes(termo)
                );
                
                const userListElement = document.getElementById('user_list_seach');
                if (!userListElement) return;
                
                userListElement.innerHTML = '';
                
                if (alunosFiltrados.length === 0) {
                    userListElement.innerHTML = `
                        <li>
                            <h6 class="dropdown-header">Nenhum aluno encontrado.</h6>
                        </li>
                    `;
                    return;
                }
                
                console.log("Alunos filtrados:", alunosFiltrados);
                
                alunosFiltrados.forEach(aluno => {
                    const li = document.createElement('li');
                    li.className = 'dropdown-item';
                    li.onclick = function() {
                        selecionarAluno(aluno.id, aluno.nome);
                    };
                    li.innerHTML = `
                        <div class="d-flex align-items-center">
                            <div class="me-2">
                                <i class="bi bi-person-circle"></i>
                            </div>
                            <div>
                                <span>${aluno.nome}</span>
                                <small class="d-block text-muted">Idade: ${aluno.idade} | Nível: ${aluno.nivel || 'N/A'}</small>
                            </div>
                        </div>
                    `;
                    userListElement.appendChild(li);
                });
            } catch (error) {
                console.error("Erro ao filtrar alunos:", error);
            }
        });
    } catch (error) {
        console.error("Erro ao configurar pesquisa:", error);
    }
}

// Inicializar ao carregar a página
function iniciarListaAlunos() {
    console.log("Iniciando carregamento de alunos...");
    carregarAlunosDropdown();
    configurarPesquisaAlunos();
    console.log("Inicialização da lista de alunos concluída");
}

// Garantir que o script seja carregado no momento correto
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM carregado, inicializando funções...");
    setTimeout(iniciarListaAlunos, 500);
});

// Executar imediatamente caso o DOM já esteja carregado
if (document.readyState === 'complete' || document.readyState === 'interactive') {
    console.log("Executando imediatamente pois o DOM já está carregado");
    setTimeout(iniciarListaAlunos, 500);
} 