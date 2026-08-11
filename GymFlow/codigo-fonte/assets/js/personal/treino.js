try {
    class Exercicios {
        constructor() {
            // Container principal da seção de exercícios
            this.exerciciosSectionContainer = document.querySelector('#fieldset-exercicios');
            if (!this.exerciciosSectionContainer) {
                console.error("Container da seção de exercícios não encontrado.");
                return;
            }

            // Elementos para listar exercícios
            this.listaExerciciosElement = this.exerciciosSectionContainer.querySelector("#lista-exercicios");
            this.searchInput = this.exerciciosSectionContainer.querySelector('.list-header input[type="text"]');

            // Elementos do modal "Novo Exercício"
            this.novoExercicioModalElement = document.getElementById('novoExercicioModal');
            if (this.novoExercicioModalElement) {
                this.formNameExercicioElement = this.novoExercicioModalElement.querySelector("#form_name_exercicio");
                this.formNameGrupoElement = this.novoExercicioModalElement.querySelector("#form_name_grupo");
                this.formUrlImageElement = this.novoExercicioModalElement.querySelector("#form_img_exercicio");
                this.errorTextNovoExercicio = this.novoExercicioModalElement.querySelector('#emptyInput');
            } else {
                console.warn("Modal de Novo Exercício não encontrado. Algumas funcionalidades podem não funcionar.");
            }

            this.init();
            this.showListaExercicios(); // Exibição inicial
        }

        init() {
            // Delegação de eventos para toda a seção de exercícios
            this.exerciciosSectionContainer.addEventListener('click', (event) => {
                const target = event.target;

                // botão "Salvar" no modal "Novo Exercício"
                const salvarExercicioButton = target.closest('#salvarExercicio');
                if (salvarExercicioButton && this.novoExercicioModalElement) {
                    this.handleSaveExercicio();
                }

                // botão de deletar exercício
                const deleteButton = target.closest('.btn-delete-exercicio');
                if (deleteButton) {
                    const exercicioId = deleteButton.getAttribute('data-id');
                    this.handleDeleteExercicio(exercicioId);
                }

                // botão "adicionar à ficha" para um exercício
                const addButtonToFicha = target.closest('.btn-add-exercicio-ficha');
                if (addButtonToFicha) {
                    const exercicioId = addButtonToFicha.getAttribute('data-id');
                    this.handleAddExercicioToFicha(exercicioId);
                }
             
            });

            // Listener para o campo de busca exercícios
            if (this.searchInput) {
                this.searchInput.addEventListener('input', (event) => {
                    const searchTerm = event.target.value.trim().toLowerCase();
                    this.showListaExercicios(searchTerm);
                });
            }

            // Novo: Listener para o input de imagem
            if (this.formUrlImageElement) {
                this.formUrlImageElement.addEventListener('input', () => {
                    const url = this.formUrlImageElement.value.trim();
                    if (url !== "") {
                        this.formUrlImageElement.disabled = true; // Bloqueia o input
                        this.handleSetImagemExercicio(() => {
                            this.formUrlImageElement.disabled = false; // Libera após carregar
                        });
                    }
                });
            }
        }

        handleSetImagemExercicio(callback) {
            const imagemUrl = document.querySelector("#form_img_exercicio").value.trim();
            if (imagemUrl === "") {
                Toast.show("Por favor, insira uma URL de imagem.", 2000);
                if (callback) callback();
                return;
            } else {
                if (!this.isUrlImagemValida(imagemUrl)) {
                    Toast.show("URL de imagem inválida. Por favor, insira uma URL válida.", 2000);
                    document.querySelector("#form_img_exercicio").value = ""; // Limpa o campo de URL
                    document.querySelector(".img-view").innerHTML = "";
                    if (callback) callback();
                    return;
                } else {
                    let imagemContainer = document.querySelector(".img-view");
                    imagemContainer.innerHTML = `
                        <div class="loading-img">
                           <div class="spinner-border text-info" role="status">
                            <span class="visually-hidden">Loading...</span>
                            </div> 
                        </div>
                    `;
                    const img = new Image();
                    img.onload = () => {
                        imagemContainer.innerHTML = `<img src="${imagemUrl}" alt="Imagem do Exercício" class="img-fluid">`;
                        Toast.show("Imagem carregada com sucesso!", 2000);
                        if (callback) callback();
                    };
                    img.onerror = () => {
                        imagemContainer.innerHTML = "";
                        document.querySelector("#form_img_exercicio").value = ""; // Limpa o campo de URL
                        Toast.show("Erro ao carregar a imagem. Verifique a URL.", 3000);
                        if (callback) callback();
                    };
                    img.src = imagemUrl;
                }
            }
        }

        isUrlImagemValida(url) {
            // Extensões de imagem aceitas
            const imageExtensoes = [
                'jpg', 'jpeg', 'png', 'gif', 'webp',
                'bmp', 'svg', 'ico', 'tiff', 'tif'
            ];

            try {
                // Verifica se é uma URL válida
                const urlObj = new URL(url);

                // Verifica se o protocolo é http ou https
                if (!['http:', 'https:'].includes(urlObj.protocol)) {
                    return false;
                }

                // Extrai o pathname e remove query parameters e fragments
                const pathname = urlObj.pathname.toLowerCase();

                // Verifica se termina com extensão de imagem
                const hasImageExtension = imageExtensoes.some(ext =>
                    pathname.endsWith('.' + ext)
                );

                return hasImageExtension;

            } catch (error) {
                // URL inválida
                return false;
            }
        }

        showListaExercicios(searchTerm = "") {
            if (!this.listaExerciciosElement) return;

            let todosExercicios = db.get("exercicios");
            let exerciciosFiltrados = todosExercicios;

            if (searchTerm) {
                exerciciosFiltrados = todosExercicios.filter(ex =>
                    ex.nome.toLowerCase().includes(searchTerm) ||
                    ex.grupo.toLowerCase().includes(searchTerm)
                );
            }

            this.listaExerciciosElement.innerHTML = ""; // Limpa a lista atual

            if (exerciciosFiltrados.length === 0) {
                this.listaExerciciosElement.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício encontrado</span></div></li>";
            } else {
                exerciciosFiltrados.forEach(exercicio => {
                    const li = document.createElement("li");
                    li.className = "list-item";
                    // 
                    li.innerHTML = `
                    <div class="item-icon">
                        <img src="${exercicio.imagem != "" ? exercicio.imagem : "../../../assets/img/empty.jpg"}"  alt="Ícone do Exercício">
                    </div>
                    <div class="item-title">
                        <span>${exercicio.nome}</span>
                        <span>Grupo Muscular: ${exercicio.grupo}</span>
                    </div>
                    <div class="item-actions">
                        <div class="dropdown">
                            <button class="btn-action-add bgg-primary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" style="font-size: 16px;" >
                                <i class="bi bi-trash3"></i>
                            </button>
                             <div class="dropdown-menu p-2 ">
                                <div class="d-flex ">
                                    <h6 class="pe-1 m-0">Deseja excluir?</h6>
                                    <div class="btn-group btn-group-sm" role="group" aria-label="">
                                        <button type="button" class="btn btn-secondary btn-delete-exercicio" data-id="${exercicio.id}" >Sim</button>
                                    </div>
                                </div>
                                
                            </div>
                        </div>
                        <button class="btn-action-add btn-add-exercicio-ficha" data-id="${exercicio.id}">
                            <i class="bi bi-plus"></i>
                        </button>
                    </div>
                `;
                    this.listaExerciciosElement.appendChild(li);
                });
            }
        }

        handleSaveExercicio() {
            
            if (!this.formNameExercicioElement || !this.formNameGrupoElement) {
                console.error("Elementos do formulário para novo exercício não encontrados.");
                return;
            }
            const nome = this.formNameExercicioElement.value.trim();
            const grupo = this.formNameGrupoElement.value.trim();

            if (nome === "" || grupo === "") {
                this.errorTextNovoExercicio.style.opacity = "1";
                setTimeout(() => {
                    this.errorTextNovoExercicio.style.opacity = "0";
                }, 2000);
                return;
            }

            db.insert("exercicios", {
                nome: nome,
                grupo: grupo,
                imagem: this.formUrlImageElement ? this.formUrlImageElement.value.trim() : "",
            });

            this.formNameExercicioElement.value = "";
            this.formNameGrupoElement.value = "";
            // *** Correção de bug identificado por Gabriel no Caso de Teste | CT-03 #30 commit de00be7  ****
            this.formUrlImageElement.value = ""; 
            document.querySelector(".img-view").innerHTML = "";
            /*  **********************   */
            Toast.show("Exercício salvo com sucesso!", 3000);

            // Fecha o modal
            const modalInstance = bootstrap.Modal.getInstance(this.novoExercicioModalElement);
            if (modalInstance) {
                modalInstance.hide();
            } else {
                // Alternativa caso a instância não seja encontrada, embora o Bootstrap geralmente cuide disso
                this.novoExercicioModalElement.classList.remove('show');
                this.novoExercicioModalElement.style.display = 'none';
                const backdrop = document.querySelector('.modal-backdrop');
                if (backdrop) backdrop.remove();
                document.body.classList.remove('modal-open');
                document.body.style.overflow = '';
                document.body.style.paddingRight = '';
            }

            this.showListaExercicios(); // Atualiza a lista de exercícios
        }

        handleDeleteExercicio(id) {
            db.delete("exercicios", id);
            this.showListaExercicios();
            Toast.show("Exercício excluído com sucesso!", 3000);
        }

        handleAddExercicioToFicha(exercicioId) {
            // A 'ficha' é uma instância globalmente acessível da classe Fichas
            // Esta interação é definida conforme a implementação da sua classe 'Fichas'.
            if (typeof ficha !== 'undefined' && ficha && typeof ficha.adicionarExercicio === 'function') {
                if (!ficha.exercicios.some(ex => ex.exercicio_id === exercicioId)) {
                    ficha.adicionarExercicio(exercicioId); // Adiciona o exercício à ficha
                    // alert("Exercício adicionado à ficha!"); // Opcional: dar feedback ao usuário
                    console.log("outo teste");
                } else {
                    console.log("teste");
                    Toast.show("Este exercício já está na ficha.", 2000); // Exibe mensagem de erro

                }
            } else {
                console.error("Instância global 'ficha' ou método 'ficha.adicionarExercicio' não encontrados.");
                Toast.show("Erro ao adicionar exercício à ficha. A funcionalidade de fichas não está pronta.", 3000);
            }
        }
    }

    const exercicios = new Exercicios();




    class Fichas {

        constructor() {

            this.dias = [];
            this.user_id = "";
            this.dataCriacao = new Date().toLocaleDateString();
            this.exercicios = [];
            this.fichaIdUpdate = sessionStorage.getItem('fichaUpdate') || null; // Obtém o ID da ficha a ser atualizada, se existir


            this.init(); // Chama o método init para configurar os listeners de eventos
        }


        // Configura os listeners de eventos uma única vez / Delegação de Eventos
        init() {
             const session = JSON.parse(sessionStorage.getItem('session'));
             

            if (this.fichaIdUpdate) {
                // Se houver um ID de ficha para atualizar, busca os dados da ficha
                const ficha = db.getById("fichas", this.fichaIdUpdate);
                if (ficha) {
                    this.user_id = ficha.alunoId;
                    document.querySelector("#nome_user").innerText = ficha.alunoNome;
                    document.querySelector("#form_nome_ficha").value = ficha.nome;
                    this.dias = ficha.diasSemana || [];
                    this.exercicios = ficha.exercicios || [];
                    this.dataCriacao = ficha.dataCriacao
                    this.updateInputDias(); // Atualiza o input oculto com os dias selecionados 
                    this.listarExercicios(); // Lista os exercícios já adicionados na ficha
                    sessionStorage.removeItem('fichaUpdate');
                } else {
                    console.error(`Ficha com ID ${this.fichaIdUpdate} não encontrada.`);
                    Toast.show(`Ficha com ID ${this.fichaIdUpdate} não encontrada.`, 3000);
                    sessionStorage.removeItem('fichaUpdate');

                }
            }



            const FichaTreino = document.querySelector("#ficha-treino");
            const self = this;
            FichaTreino.addEventListener('click', (event) => {


                // *******************************
                // REMOVER EXERCICIO DA FICHA
                const btn_remove_exercicio_ficha = event.target.closest('.btn-remove-exercicio-ficha');
                if (btn_remove_exercicio_ficha) {
                    const exercicioId = btn_remove_exercicio_ficha.getAttribute('data-id');
                    self.removerExercicio(exercicioId);
                }

                // *******************************
                // PREPARAR O MODAL PARA ATUALIZAR EXERCICIO NA FICHA
                const btn_update_instrucoes_exercicio = event.target.closest('.btn-update-instrucoes-ficha');
                if (btn_update_instrucoes_exercicio) {
                    const exercicioId = btn_update_instrucoes_exercicio.getAttribute('data-id');


                    document.querySelector("#form_id_exercicio").value = exercicioId;
                    // Preenche o modal com os dados
                    let instrucoes = self.getInstrucoesExercicio(exercicioId);
                    if (instrucoes) {
                        document.querySelector("#form_series_repeticao").value = instrucoes.seriesReps || '';
                        document.querySelector("#form_carga").value = instrucoes.carga || '';
                        document.querySelector("#form_descanso").value = instrucoes.descanso || '';
                    }

                }

                // *******************************
                // ATUALIZAR EXERCICIO NA FICHA
                const btn_save_update_instrucoes = event.target.closest('#atualizarExercicioFicha');
                if (btn_save_update_instrucoes) {
                    const exercicioId = document.querySelector("#form_id_exercicio").value;
                    const seriesReps = document.querySelector("#form_series_repeticao").value;
                    const carga = document.querySelector("#form_carga").value;
                    const descanso = document.querySelector("#form_descanso").value;

                    if (!seriesReps || !carga || !descanso) {
                        document.querySelector('.form-text-erro').style.opacity = "1";
                        setTimeout(() => document.querySelector('.form-text-erro').style.opacity = "0", 2000);
                        return;
                    }

                    // Atualiza o exercício na ficha
                    self.atualizarInstrucoes(exercicioId, { instrucoes: { seriesReps, carga, descanso } });

                    self.listarExercicios();
                    bootstrap.Modal.getInstance(document.getElementById('updateExercicioModal')).hide();
                }


                // *******************************
                // SELECIONAR USUÁRIO
                let selected_user = event.target.closest(".selected-user");
                if (selected_user) {
                    const userId = selected_user.getAttribute('data-id');
                    const userName = selected_user.innerText;
                    this.user_id = userId; // Armazena o ID do usuário selecionado               
                    document.querySelector("#nome_user").innerText = userName;

                }


                // *******************************
                // SALVAR FICHA
                const btn_salvar_ficha = event.target.closest("#salvarFicha");
                if (btn_salvar_ficha) {

                    console.log(this.exercicios);
                    const nomeFicha = document.querySelector("#form_nome_ficha").value;
                            
                    if (!nomeFicha || !this.user_id || this.dias.length === 0 || this.exercicios.length === 0) {
                        Toast.show('Preencha todos os campos obrigatórios.', 3000);
                        return;
                    }

                    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

                    // Cria a ficha
                    const novaFicha = {
                        nome: nomeFicha,
                        alunoId: this.user_id,
                        alunoNome: document.querySelector("#nome_user").innerText,
                        diasSemana: this.dias,
                        exercicios: this.exercicios,
                        dataCriacao: this.dataCriacao,
                        personalNome: session.nome ? session.nome : "Não identificado",
                        createdBy: currentUser.id
                    };

                    if (this.fichaIdUpdate) {
                        // Se for uma atualização, substitui a ficha existente
                        db.update("fichas", this.fichaIdUpdate, novaFicha);
                         Toast.show(`Ficha "${nomeFicha}" foi atualizada com sucesso!`, 2000);
                        setTimeout(() => {
                            window.location.href = './treino.html'
                        }, 2000);
                        
                    } else {
                        // Se for uma nova ficha, insere no banco de dados
                        db.insert("fichas", novaFicha);
                        Toast.show(`Ficha "${nomeFicha}" foi salva com sucesso!`, 2000);
                        setTimeout(() => {
                            window.location.href = './treino.html'
                        }, 2000);

                    }


                }
            });




            // *******************************
            // FILTRAR USUÁRIOS
            let input_search_user = document.querySelector("#input_search_user");
            if (input_search_user) {
                input_search_user.addEventListener("input", (event) => {
                    const busca = event.target.value.trim();
                    this.listusers(busca);
                });
            }

            this.listusers(); // Chama a função para listar os usuários ao carregar a página
        }

        listusers(busca) {
            let listaAlunos = [];

            // Seleciona a tabela onde os alunos serão exibidos
            let tabela = document.querySelector("#user_list_seach");
            tabela.innerHTML = "";

            // Verifica se há um termo de busca
            if (busca) {
                // Usa a função find para buscar alunos pelo nome
                const alunoEncontrado = db.find("alunos", "nome", busca, 3);
                listaAlunos = alunoEncontrado.filter(aluno => aluno.tipo === "aluno");

            } else {
                // Se não há busca, obtém os 3 primeiros alunos
                listaAlunos = db.find("alunos", "tipo", "aluno", 10);

            }

            // Verifica se há alunos para exibir
            if (listaAlunos.length === 0) {
                tabela.innerHTML = "<li class='list-item'><h6 class='dropdown-header'>Nenhum aluno encontrado</h6></li>";
            } else {
                listaAlunos.forEach(aluno => {
                    let li = document.createElement("li");
                    li.className = "dropdown-item selected-user";
                    li.setAttribute('data-id', aluno.id);
                    li.innerHTML = aluno.nome;
                    tabela.appendChild(li);
                });
            }
        }


        updateInputDias() {
            const form_input_dias = document.querySelector("#form_input_dias");
            if (this.dias.length > 0) {
                form_input_dias.innerText = this.dias.join(", "); // Atualiza o valor do input oculto com os dias selecionados
            } else {
                form_input_dias.innerText = "Dias"; // Limpa o valor do input oculto se nenhum dia estiver selecionado
            }

        }

        // ************************************************************
        // METODOS PARA MANIPULAR EXERCICIOS NA FICHA
        adicionarExercicio(exercicio_id) {
            // Get the exercise information from the database
            const exercicioInfo = db.getById("exercicios", exercicio_id);

            console.log(exercicioInfo);
            
            this.exercicios.push({
                exercicio_id: exercicio_id,
                instrucoes: {
                    seriesReps: "3x10", // Valor padrão
                    carga: "10kg",      // Valor padrão
                    descanso: "1:00"    // Valor padrão
                },
                nome: exercicioInfo ? exercicioInfo.nome : "Exercício não encontrado",
                imagem: exercicioInfo ? exercicioInfo.imagem : "../../../assets/img/empty.jpg"
            });


            this.listarExercicios();

        }
        removerExercicio(exercicio_id) {

            this.exercicios = this.exercicios.filter(ex => {

                console.log(ex, String(exercicio_id))
                return String(ex.exercicio_id) !== String(exercicio_id);
            });
            this.listarExercicios();
        }
        listarExercicios() {

            const listaFicha = document.querySelector("#lista-exercicios-ficha");
            listaFicha.innerHTML = "";

            if (this.exercicios.length === 0) {
                listaFicha.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício na ficha</span></div></li>";
                return;
            }

            this.exercicios.forEach(data => {
                let exercicioInfo = db.getById("exercicios", data.exercicio_id);
                let exercicioInstrucoes = data.instrucoes;
                if (!exercicioInfo) {
                    console.error(`Exercício com ID ${exercicioInfo.exercicio_id} não encontrado.`);
                    return;
                }

                const li = document.createElement("li");
                li.className = "list-item";
                li.innerHTML = `
                <div class="item-icon">
                    <img src="${exercicioInfo.imagem != "" ? exercicioInfo.imagem : "../../../assets/img/empty.jpg"}" alt="Exercício">
                </div>
                <div class="item-title">
                    <span>${exercicioInfo.nome}</span>
                    <span>Grupo Muscular: ${exercicioInfo.grupo}</span>
                    <small>Séries: ${exercicioInstrucoes.seriesReps} | Carga: ${exercicioInstrucoes.carga} | Descanso: ${exercicioInstrucoes.descanso}</small>
                </div>
                <div class="item-actions">
                    <button class="btn-action-add btn-update-instrucoes-ficha" data-bs-toggle="modal" 
                        data-bs-target="#updateExercicioModal" data-id="${data.exercicio_id}" 
                        style="font-size:16px;">
                        <i class="bi bi-pencil-square"></i>
                    </button>
                    <button class="btn-action-add bgg-primary btn-remove-exercicio-ficha" data-id="${data.exercicio_id}">
                        <i class="bi bi-x"></i>
                    </button>
                </div>
            `;
                listaFicha.appendChild(li);
            });
        }
        // FIM METODOS PARA MANIPULAR EXERCICIOS NA FICHA



        // ************************************************************
        // METODOS PARA MANIPULAR INSTRUÇÕES DE EXERCICIOS NA FICHA
        getInstrucoesExercicio(exercicio_id) {
            const exercicio = this.exercicios.find(ex => ex.exercicio_id === exercicio_id);
            if (exercicio) {
                return exercicio.instrucoes;
            }
            return null; // Retorna null se o exercício não for encontrado

        }
        atualizarInstrucoes(exercicio_id, dadosAtualizados) {
            const index = this.exercicios.findIndex(ex => ex.exercicio_id === exercicio_id);
            if (index !== -1) {
                this.exercicios[index] = { ...this.exercicios[index], ...dadosAtualizados };
            }
        }
        // FIM METODOS PARA MANIPULAR INSTRUÇÕES DE EXERCICIOS NA FICHA


    }


    const ficha = new Fichas(); // Cria uma nova instância da classe Ficha


    document.querySelectorAll('.form_option_day').forEach(option => {
        option.addEventListener('click', function () {
            const dia = this.getAttribute('data-value'); // Obtém o dia selecionado

            if (this.checked) {
                ficha.dias.push(dia); // Adiciona o dia à lista de dias
            } else {
                ficha.dias = ficha.dias.filter(d => d !== dia); // Remove o dia da lista de dias    
            }
            ficha.updateInputDias(); // Atualiza o input oculto com os dias selecionados

        });
    });



} catch (error) {
    sessionStorage.removeItem('fichaUpdate');
    console.error("Erro ao inicializar o módulo de treino:", error); // Exibe o erro no console
}



try {


    let listFichas = document.querySelector("#listFichas");
    if (listFichas) {
        listFichas.innerHTML = '';
        let users = db.get("alunos");

        let fichas_length = 0;
        users.forEach((user, index) => {
            let fichas = db.get("fichas").filter(ficha => ficha.alunoId === user.id);
            if (fichas.length === 0) {
                return;
            }

            fichas_length += 1;

            let diasMap = {
                "seg": "Seg", "ter": "Ter", "qua": "Qua", "qui": "Qui",
                "sex": "Sex", "sab": "Sáb", "dom": "Dom"
            };

            let html = `
            <div class="accordion-item">
                <h2 class="accordion-header">
                    <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse"
                        data-bs-target="#flush-collapse-${user.id}" aria-expanded="false"
                        aria-controls="flush-collapse-${user.id}">
                        #${index + 1} - Aluno: ${user.nome}
                    </button>
                </h2>
                <div id="flush-collapse-${user.id}" class="accordion-collapse collapse"
                    data-bs-parent="#listFichas">
                    <div class="accordion-body">
                        <div class="accordion" id="subfichas-${user.id}">
                            ${fichas.map(ficha => {
                let diasArray = Array.isArray(ficha.diasSemana) ? ficha.diasSemana : ficha.dias?.split(",");
                return `
                                    <div class="accordion-item">
                                        <h2 class="accordion-header">
                                            <button class="accordion-button" type="button" 
                                                data-bs-target="#collapse-${ficha.id}" aria-expanded="true"
                                                aria-controls="collapse-${ficha.id}">
                                                <ul class="list-group list-group-horizontal list-ficha-header">
                                                    <li class="list-group-item flex-fill">Ficha: ${ficha.nome}</li>
                                                    <li class="list-group-item flex-fill">Dias da Semana:
                                                        <div class="groupDays" style="margin-left: 5px;">
                                                            ${diasArray.map(dia => `<span class="badge bgg-primary">${diasMap[dia.trim()] || dia.trim()}</span>`).join(' ')}
                                                        </div>
                                                    </li>
                                                    <li class="list-group-item flex-fill">Data de Criação: ${ficha.dataCriacao}</li>
                                                    <li class="list-group-item flex-fill">
                                                        <div class="btngroup">
                                                            <span class="badge  btn-update-ficha text-bg-light" data-id="${ficha.id}">Editar</span>
                                                              <div class="dropdown" style=" display: inline; ">
                                                                <span class="badge text-bg-danger  dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" >Excluir</span>
                                                                <div class="dropdown-menu p-2 ">
                                                                    <div class="d-flex ">
                                                                        <h6 class="pe-1 m-0">Deseja excluir?</h6>
                                                                        <div class="btn-group btn-group-sm" role="group" aria-label="">
                                                                            <span class="badge text-bg-danger btn-delete-ficha" style=" display: flex; align-items: center;" data-id="${ficha.id}">Excluir</span>
                                                                             
                                                                        </div>
                                                                    </div>
                                                                    
                                                                </div>
                                                            </div>
                                                           
                                                        </div>
                                                    </li>
                                                </ul>
                                            </button>
                                        </h2>
                                        <div id="collapse-${ficha.id}" class="accordion-collapse collapse show"
                                            data-bs-parent="#subfichas-${user.id}">
                                            <div class="accordion-body">
                                                <table class="table table-dark table-striped list-ficha-exercicio">  
                                                 <thead>
                                                        <tr>
                                                        <th scope="col">Exercício</th>
                                                        <th scope="col">Séries/Reps</th>
                                                        <th scope="col">Carga</th>
                                                        <th scope="col">Descanso</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                    ${ficha.exercicios.map(ex => {
                    let exercise = db.get("exercicios").find(e => e.id === (ex.exercicio_id || ex.id));
                    if (!exercise) {
                        console.warn(`Exercício com ID ${ex.exercicio_id || ex.id} não encontrado.`);
                        return
                    }
                    let instrucoes = ex.instrucoes || ex;
                    return `
                                                            <tr >                                                                 
                                                                <td >${exercise.nome} (${exercise.grupo})</td>
                                                                <td  >${instrucoes.seriesReps}</td>
                                                                <td  >${instrucoes.carga}</td>
                                                                <td >${instrucoes.descanso}</td>
                                                            </tr>
                                                        `;
                }).join('')}
                                                 </tbody>
                                                 </table>
                                            </div>
                                        </div>
                                    </div>
                                `;
            }).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;

            listFichas.insertAdjacentHTML('beforeend', html);
        });

        if (fichas_length === 0) {
            listFichas.innerHTML = "<h6>Nenhuma ficha encontrada!</h6>";
        }

        let btnDeleteFichas = document.querySelectorAll(".btn-delete-ficha");
        btnDeleteFichas.forEach(btn => {
            btn.addEventListener("click", function () {
                let fichaId = this.getAttribute("data-id");

                db.delete("fichas", fichaId);
                Toast.show("Ficha excluída com sucesso!", 2000);
                setTimeout(() => {
                    window.location.reload(); // Recarrega a página para atualizar a lista de fichas
                }, 2000);


            });
        });

        let btnUpdateFichas = document.querySelectorAll(".btn-update-ficha");
        btnUpdateFichas.forEach(btn => {
            btn.addEventListener("click", function () {
                let fichaId = this.getAttribute("data-id");
                if (fichaId) {
                    // Armazenar temporariamente para edição
                    sessionStorage.setItem('fichaUpdate', fichaId);
                    window.location.href = 'nova-ficha.html';
                }




            });
        });
    }

} catch (error) {
    console.error("Erro ao listar fichas:", error); // Exibe o erro no console

}
// Botão para visualizar solicitações (professor)
document.addEventListener('DOMContentLoaded', function() {
  const btnVerSolicitacoesProfessor = document.getElementById('btnVerSolicitacoesProfessor');
  
  if (btnVerSolicitacoesProfessor) {
    btnVerSolicitacoesProfessor.addEventListener('click', function() {
      const modalElement = document.getElementById('modalSolicitacoesProfessor');
      if (!modalElement) {
        console.error('Modal não encontrado no DOM');
        return;
      }
      
      const modal = new bootstrap.Modal(modalElement);
      const listaSolicitacoes = document.getElementById('listaSolicitacoesProfessor');
      
      // Mostrar spinner de carregamento
      listaSolicitacoes.innerHTML = `
        <div class="d-flex justify-content-center">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Carregando...</span>
          </div>
        </div>
      `;
      
      // Abrir o modal
      modal.show();
      
      // Obter todas as solicitações do localStorage
      const todasSolicitacoes = JSON.parse(localStorage.getItem('solicitacoes')) || [];
      
      // Ordenar por data (mais recente primeiro)
      todasSolicitacoes.sort((a, b) => new Date(b.dataSolicitacao) - new Date(a.dataSolicitacao));
      
      // Renderizar lista
      if (todasSolicitacoes.length === 0) {
        listaSolicitacoes.innerHTML = '<div class="alert alert-info">Nenhuma solicitação encontrada</div>';
      } else {
        let html = '<div class="list-group">';
        
        todasSolicitacoes.forEach(solicitacao => {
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
                <h6 class="mb-1">Aluno: ${solicitacao.alunoNome}</h6>
                <small>${data}</small>
              </div>
              <p class="mb-1">Foco: ${solicitacao.foco}</p>
              <p class="mb-1">Status: <span class="badge ${solicitacao.status === 'Aprovada' ? 'bg-success' : 'bg-warning'}">${solicitacao.status || 'Pendente'}</span></p>
              <div class="d-flex justify-content-end mt-2">
                ${solicitacao.status === 'Pendente' ? 
                  `<button class="btn btn-sm btn-success me-2 aprovar-solicitacao" data-id="${solicitacao.id}">Aprovar</button>` : 
                  ''}
                <button class="btn btn-sm btn-danger excluir-solicitacao" data-id="${solicitacao.id}">Excluir</button>
              </div>
            </div>
          `;
        });
        
        html += '</div>';
        listaSolicitacoes.innerHTML = html;
        
        // Adicionar eventos aos botões
        document.querySelectorAll('.aprovar-solicitacao').forEach(btn => {
          btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const solicitacoes = JSON.parse(localStorage.getItem('solicitacoes')) || [];
            const index = solicitacoes.findIndex(s => s.id === id);
            
            if (index !== -1) {
              solicitacoes[index].status = 'Aprovada';
              localStorage.setItem('solicitacoes', JSON.stringify(solicitacoes));
              Toast.show("Solicitação aprovada com sucesso!", 2000);
              setTimeout(() => {
                this.closest('.list-group-item').querySelector('.badge').className = 'badge bg-success';
                this.closest('.list-group-item').querySelector('.badge').textContent = 'Aprovada';
                this.remove();
              }, 2000);
            }
          });
        });
        
        document.querySelectorAll('.excluir-solicitacao').forEach(btn => {
          btn.addEventListener('click', function() {
            if (confirm("Tem certeza que deseja excluir esta solicitação?")) {
              const id = this.getAttribute('data-id');
              const solicitacoes = JSON.parse(localStorage.getItem('solicitacoes')) || [];
              const novasSolicitacoes = solicitacoes.filter(s => s.id !== id);
              
              localStorage.setItem('solicitacoes', JSON.stringify(novasSolicitacoes));
              Toast.show("Solicitação excluída com sucesso!", 2000);
              setTimeout(() => {
                this.closest('.list-group-item').remove();
                if (novasSolicitacoes.length === 0) {
                  listaSolicitacoes.innerHTML = '<div class="alert alert-info">Nenhuma solicitação encontrada</div>';
                }
              }, 2000);
            }
          });
        });
      }
    });
  }
});

/*
function showListaExerciciosFicha() {

    let listaExercicios = db.get("exercicios"); // Obtém a lista de exercícios do banco de dados
    let tabela = document.querySelector("#lista-exercicios-ficha"); // Seleciona a tabela onde os exercícios serão exibidos
    tabela.innerHTML = ""; // Limpa o conteúdo da tabela

    if (listaExercicios.length == 0) {
        tabela.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício encontrado</span></div></li>"; // Exibe mensagem se não houver exercícios
    } else {
        listaExercicios.forEach(exercicio => { // Itera sobre cada exercício na lista
            let li = document.createElement("li"); // Cria um novo item de lista
            li.className = "list-item"; // Adiciona a classe ao item de lista
            li.innerHTML = `
                <div class="item-icon">
                    <img src="../../../assets/img/treinos/subindo.png" alt="Exercício">
                </div>
                <div class="item-title">
                    <span>${exercicio.nome}</span>
                    <span>Grupo Muscular: ${exercicio.grupo}</span>
                </div>
                <div class="item-actions">
                  <button class="btn-action-add"  data-bs-toggle="modal" data-bs-target="#updateExercicioModal" data-id="${exercicio.id}"  style=" font-size: 16px; " ><i class="bi bi-pencil-square"></i></i></button>
                  <button class="btn-action-add bgg-primary"  ><i class="bi bi-x"></i></button>
                </div>
            `; // Adiciona os dados do exercício ao item de lista
            tabela.appendChild(li); // Adiciona o item de lista à tabela
        });
    }

}
showListaExerciciosFicha(); // Chama a função para exibir a lista de exercícios ao carregar a página






// Variável global para armazenar os exercícios da ficha
let exerciciosNaFicha = [];
let exercicioEditando = null;

// Função para adicionar exercício na ficha
function adicionarNaFicha(exercicioId) {
    const exercicio = db.get("exercicios").find(ex => ex.id == exercicioId);
    
    if (exercicio) {
        // Verifica se o exercício já está na ficha
        if (!exerciciosNaFicha.some(ex => ex.id === exercicioId)) {
            exerciciosNaFicha.push({
                ...exercicio,
                seriesReps: "3x10", // Valor padrão
                carga: "10kg",      // Valor padrão
                descanso: "1:00"    // Valor padrão
            });
            atualizarFichaTreinamento();
            alert(`${exercicio.nome} adicionado à ficha!`);
        } else {
            alert("Este exercício já está na ficha!");
        }
    }
}

// Função para atualizar a exibição da ficha
function atualizarFichaTreinamento() {
    const listaFicha = document.querySelector("#lista-exercicios-ficha");
    listaFicha.innerHTML = "";

    if (exerciciosNaFicha.length === 0) {
        listaFicha.innerHTML = "<li class='list-item'><div class='item-title'><span>Nenhum exercício na ficha</span></div></li>";
        return;
    }

    exerciciosNaFicha.forEach(exercicio => {
        const li = document.createElement("li");
        li.className = "list-item";
        li.innerHTML = `
            <div class="item-icon">
                <img src="${exercicio.imagem}" alt="Exercício">
            </div>
            <div class="item-title">
                <span>${exercicio.nome}</span>
                <span>Grupo Muscular: ${exercicio.grupo}</span>
                <small>Séries: ${exercicio.seriesReps} | Carga: ${exercicio.carga} | Descanso: ${exercicio.descanso}</small>
            </div>
            <div class="item-actions">
                <button class="btn-action-add" data-bs-toggle="modal" 
                    data-bs-target="#updateExercicioModal" data-id="${exercicio.id}" 
                    style="font-size:16px;">
                    <i class="bi bi-pencil-square"></i>
                </button>
                <button class="btn-action-add bgg-primary" onclick="removerDaFicha('${exercicio.id}')">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        `;
        listaFicha.appendChild(li);
    });
}


// Função para remover exercício da ficha
function removerDaFicha(exercicioId) {
    if (confirm("Remover este exercício da ficha?")) {
        exerciciosNaFicha = exerciciosNaFicha.filter(ex => ex.id !== exercicioId);
        atualizarFichaTreinamento();
    }
}

// Inicializa a ficha quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    atualizarFichaTreinamento();
});

// Função para salvar a ficha (atualizada)
function salvarConfigFicha() {
    console.log("Função salvarConfigFicha do treino.js foi chamada");
    
    // Obter os dados da ficha
    const nomeFicha = document.getElementById('nomeFicha').value;
    console.log("Valor do campo nomeFicha:", nomeFicha);
    
    const userId = document.getElementById('id_user').value;
    console.log("Valor do campo id_user:", userId);
    
    const diasSelecionados = document.getElementById('id_dias').value;
    console.log("Valor do campo id_dias:", diasSelecionados);
    
    // Verificar se o elemento nomeFicha existe
    console.log("Elemento nomeFicha:", document.getElementById('nomeFicha'));
    
    // Validações básicas
    if (!nomeFicha) {
        console.log("Nome da ficha não foi preenchido");
        alert('Digite um nome para a ficha de treino');
        return;
    }
    
    if (!userId) {
        alert('Selecione um aluno para esta ficha de treino');
        return;
    }
    
    if (!diasSelecionados) {
        alert('Selecione pelo menos um dia da semana para o treino');
        return;
    }
    
    if (exerciciosNaFicha.length === 0) {
        alert('Adicione pelo menos um exercício à ficha de treino');
        return;
    }
    
    // Obter informações sobre os dias selecionados
    const diasCheckboxes = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
    const diasCompletos = {
        'seg': 'Segunda',
        'ter': 'Terça',
        'qua': 'Quarta',
        'qui': 'Quinta',
        'sex': 'Sexta',
        'sab': 'Sábado',
        'dom': 'Domingo'
    };
    
    const diasArray = diasSelecionados.split(',');
    const diasTexto = diasArray.map(dia => diasCompletos[dia]).join(', ');

    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) { 
        alert('Usuário não identificado. Por favor, faça login novamente.');
        return;
    }
    
    // Criar objeto de ficha de treino
    const novaFicha = {
        nome: nomeFicha,
        alunoId: userId,
        alunoNome: document.getElementById('nome_user').textContent,
        diasSemana: diasArray,
        diasTexto: diasTexto,
        exercicios: [...exerciciosNaFicha],
        dataCriacao: new Date().toLocaleDateString(),
        createdBy: currentUser.id
    };

    console.log(currentUser);
    
    // Salvar no banco de dados
    db.insert("fichas", novaFicha);
    
    console.log('Ficha salva:', novaFicha);
    alert(`Ficha "${nomeFicha}" foi salva com sucesso!`);
    
    // Limpar o formulário após salvar
    limparFormularioFicha();
}

// Função para limpar o formulário de ficha
function limparFormularioFicha() {
    // Limpar campos
    document.getElementById('nomeFicha').value = '';
    document.getElementById('id_user').value = '';
    document.getElementById('nome_user').textContent = 'Usuario';
    document.getElementById('id_dias').value = '';
    document.getElementById('nome_dias').textContent = 'Dias';
    
    // Desmarcar todos os checkboxes
    const diasCheckboxes = ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom'];
    diasCheckboxes.forEach(dia => {
        const checkbox = document.getElementById(dia);
        if (checkbox) checkbox.checked = false;
    });
    
    // Limpar lista de exercícios
    exerciciosNaFicha = [];
    atualizarFichaTreinamento();
}

// Função para visualizar fichas
function visualizarFichas() {
    const fichas = db.get("fichas");
    if (fichas.length === 0) {
        alert('Nenhuma ficha salva ainda!');
        return;
    }
    
    let mensagem = "Fichas salvas:\n\n";
    fichas.forEach((ficha, index) => {
        mensagem += `▶ ${ficha.nome} (${ficha.dias})\n`;
        mensagem += `   📅 Criada em: ${ficha.dataCriacao || 'Data não informada'}\n`;
        mensagem += `   💪 Exercícios: ${ficha.exercicios?.length || 0}\n\n`;
    });
    
    // Cria um modal para exibir as fichas
    const modalHTML = `
        <div class="modal fade" id="visualizarFichasModal" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content modal_container">
                    <div class="modal-body">
                        <fieldset class="fieldset">
                            <legend>Fichas Salvas</legend>
                            <div style="max-height: 300px; overflow-y: auto;">
                                ${fichas.map(ficha => `
                                    <div class="mb-3 p-2 border-bottom">
                                        <h5>${ficha.nome}</h5>
                                        <small>Dias: ${ficha.dias}</small><br>
                                        <small>Exercícios: ${ficha.exercicios?.length || 0}</small>
                                    </div>
                                `).join('')}
                            </div>
                            <div class="modal-footer mt-3">
                                <button type="button" class="tema-botao" data-bs-dismiss="modal">Fechar</button>
                            </div>
                        </fieldset>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Adiciona o modal ao DOM
    const modalContainer = document.createElement('div');
    modalContainer.innerHTML = modalHTML;
    document.body.appendChild(modalContainer);
    
    // Mostra o modal
    const modal = new bootstrap.Modal(document.getElementById('visualizarFichasModal'));
    modal.show();
    
    // Remove o modal do DOM quando fechado
    document.getElementById('visualizarFichasModal').addEventListener('hidden.bs.modal', function() {
        document.body.removeChild(modalContainer);
    });

    
}*/