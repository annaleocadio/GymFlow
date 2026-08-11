
let indiceEditando = null;

// Função para calcular IMC
function calcularIMC() {
  const altura = parseFloat(document.getElementById('altura').value.replace(',', '.')) / 100;
  const peso = parseFloat(document.getElementById('peso').value.replace(',', '.'));

  if (isNaN(altura) || isNaN(peso) || altura === 0) {
    document.getElementById('resultadoIMC').value = '';
    return;
  }

  const imc = peso / (altura * altura);
  let classificacao = '';

  if (imc < 18.6) classificacao = 'Abaixo do peso';
  else if (imc < 25) classificacao = 'Normal';
  else if (imc < 30) classificacao = 'Sobrepeso';
  else classificacao = 'Obesidade';

  document.getElementById('resultadoIMC').value = classificacao;
}

// Função para renderizar alunos na tela
function renderizarAlunos() {
  const lista = document.getElementById('listaAlunos');
  lista.innerHTML = '';

  // Obter alunos da tabela 'alunos' no GymFlowStorage
  const alunos = db.get('alunos');

  alunos.forEach((aluno, index) => {
    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td class="text-start fw-semibold">
  ${aluno.nome} ${aluno.tipo === 'personal' ? '<span class="badge bg-info ms-1">PERSONAL</span>' : ''}
</td>
      <td class="text-uppercase">${aluno.tipo === 'personal' ? '-' : aluno.genero}</td>
      <td>${aluno.tipo === 'personal' ? '-' : aluno.nivel}</td>
      <td>${aluno.idade} Anos</td>
      <td>${aluno.tipo === 'personal' ? '-' : aluno.imc}</td>
      <td>
        <button class="btn btn-sm btn-warning me-2" onclick="editarAluno('${aluno.id}')">Editar</button>
        <button class="btn btn-sm btn-danger" onclick="excluirAluno('${aluno.id}')">
          <i class="bi-trash"></i>
        </button>
      </td>
    `;

    lista.appendChild(tr);
  });
}

// Função para excluir aluno
function excluirAluno(id) {
  if (confirm('Tem certeza que deseja excluir este aluno?')) {
    // Usar o método delete do GymFlowStorage
    db.delete('alunos', id);
    renderizarAlunos();
  }
}

// Função para editar aluno
function editarAluno(id) {
  // Buscar aluno pelo ID usando o método getById do GymFlowStorage
  const pessoa = db.getById('alunos', id);
  indiceEditando = id;

  if (pessoa.tipo === 'personal') {
    // Preencher modal de Personal
    document.getElementById('nomePersonal').value = pessoa.nome;
    document.getElementById('idadePersonal').value = pessoa.idade;
    document.getElementById('usuarioPersonal').value = pessoa.usuario;
    document.getElementById('senhaPersonal').value = pessoa.senha;

    document.getElementById('modalPersonalLabel').textContent = 'Editar Personal';
    document.getElementById('btnSalvarPersonal').textContent = 'Salvar Edição';

    const modal = new bootstrap.Modal(document.getElementById('modalPersonal'));
    modal.show();
  } else {
    // Preencher modal de Aluno
    document.getElementById('nome').value = pessoa.nome;
    document.getElementById('genero').value = pessoa.genero;
    document.getElementById('idade').value = pessoa.idade;
    document.getElementById('nivel').value = pessoa.nivel;
    document.getElementById('altura').value = pessoa.altura || '';
    document.getElementById('peso').value = pessoa.peso || '';
    document.getElementById('resultadoIMC').value = pessoa.imc || '';
    document.getElementById('usuario').value = pessoa.usuario;
    document.getElementById('senha').value = pessoa.senha;

    document.getElementById('modalAlunoLabel').textContent = 'Editar Aluno';
    document.getElementById('btnSalvarAluno').textContent = 'Salvar Edição';

    const modal = new bootstrap.Modal(document.getElementById('modalAluno'));
    modal.show();
  }
}

// Botão Salvar (Cadastrar ou Editar)
document.getElementById('btnSalvarAluno').addEventListener('click', function () {
  const nome = document.getElementById('nome').value.trim();
  const genero = document.getElementById('genero').value;
  const idade = document.getElementById('idade').value;
  const nivel = document.getElementById('nivel').value;
  const altura = document.getElementById('altura').value;
  const peso = document.getElementById('peso').value;
  const imc = document.getElementById('resultadoIMC').value;
  const usuario = document.getElementById('usuario').value.trim();
  const senha = document.getElementById('senha').value.trim();
  const tipo = 'aluno';

  if (!nome || !usuario || !senha) {
    alert('Preencha Nome, Usuário e Senha.');
    return;
  }

  const novoAluno = { nome, genero, idade, nivel, altura, peso, imc, usuario, senha, tipo };

  if (indiceEditando !== null) {
    // Atualizar aluno existente usando o método update do GymFlowStorage
    db.update('alunos', indiceEditando, novoAluno);
    indiceEditando = null;
  } else {
    // Inserir novo aluno usando o método insert do GymFlowStorage
    db.insert('alunos', novoAluno);
  }

  renderizarAlunos();

  const modal = bootstrap.Modal.getInstance(document.getElementById('modalAluno'));
  modal.hide();

  // Resetar campos
  document.querySelectorAll('#modalAluno input').forEach(input => input.value = '');
  document.querySelectorAll('#modalAluno select').forEach(select => select.selectedIndex = 0);

  // Resetar o botão para "Salvar"
  document.getElementById('btnSalvarAluno').textContent = 'Salvar';
});

// Carregar os alunos quando abrir a página
// Já não precisamos carregar do localStorage pois GymFlowStorage faz isso automaticamente
renderizarAlunos();

const modalAluno = document.getElementById('modalAluno');

// Para fechar o modal e resetar o índice de edição evitando o BUG
modalAluno.addEventListener('hidden.bs.modal', function () {
  indiceEditando = null; // Resetar ao fechar o modal
  document.getElementById('btnSalvarAluno').textContent = 'Salvar'; // Voltar botão para "Salvar"

  // Também pode limpar o formulário se quiser
  document.querySelectorAll('#modalAluno input').forEach(input => input.value = '');
  document.querySelectorAll('#modalAluno select').forEach(select => select.selectedIndex = 0);
});

function abrirModalPersonal() {
  const modal = new bootstrap.Modal(document.getElementById('modalPersonal'));
  modal.show();
}

// Botão Salvar Personal
document.getElementById('btnSalvarPersonal').addEventListener('click', function () {
  const nome = document.getElementById('nomePersonal').value.trim();
  const idade = document.getElementById('idadePersonal').value;
  const usuario = document.getElementById('usuarioPersonal').value.trim();
  const senha = document.getElementById('senhaPersonal').value.trim();

  if (!nome || !usuario || !senha) {
    alert('Preencha Nome, Usuário e Senha.');
    return;
  }

  const novoPersonal = { nome, idade, usuario, senha, tipo: 'personal' };

  if (indiceEditando !== null) {
    // Atualizar personal existente usando o método update do GymFlowStorage
    db.update('alunos', indiceEditando, novoPersonal);
    indiceEditando = null;
  } else {
    // Inserir novo personal usando o método insert do GymFlowStorage
    db.insert('alunos', novoPersonal);
  }

  renderizarAlunos();

  const modal = bootstrap.Modal.getInstance(document.getElementById('modalPersonal'));
  modal.hide();

  // Resetar campos
  document.querySelectorAll('#modalPersonal input').forEach(input => input.value = '');
  document.getElementById('btnSalvarPersonal').textContent = 'Salvar';
  document.getElementById('modalPersonalLabel').textContent = 'Cadastrar Personal';
});

// Modal de Personal - resetar ao fechar
document.getElementById('modalPersonal').addEventListener('hidden.bs.modal', function () {
  indiceEditando = null;
  document.querySelectorAll('#modalPersonal input').forEach(input => input.value = '');
  document.getElementById('btnSalvarPersonal').textContent = 'Salvar';
  document.getElementById('modalPersonalLabel').textContent = 'Cadastrar Personal';
});


/**
 * ================================
 * Central de Alertas - GymFlow
 * ================================
 * 
 * A partir desta linha, encontra-se a implementação da classe CentralAlerta,
 * responsável por gerenciar e exibir alertas no sistema GymFlow.
 * 
 * @class CentralAlerta
 * @classdesc Classe para centralização e exibição de alertas customizados na aplicação.
 */
class CentralAlerta {
  constructor() {
    this.alerta_id = "" // ID do alerta selecionado apenas para edição
    this.user_id = ""
    this.alerta_type = ""
    this.agenda_dia = ""



    this.init()
  }
  init() {

    /**********************************/
    // Configura os listeners de eventos uma única vez / Delegação de Eventos
    document.querySelector("#modalCriarAlerta").addEventListener("click", (e) => {

      const criarAlerta = e.target.closest('#criarAlerta');
      if (criarAlerta) {


        let form_alerta_texto = document.querySelector("#form_alerta_texto")

        const camposObrigatorios = [
          { nome: "Usuário", valor: this.user_id },
          { nome: "Dia da agenda", valor: this.agenda_dia },
          { nome: "Tipo de alerta", valor: this.alerta_type },
          { nome: "Texto do alerta", valor: form_alerta_texto.value }
        ];

        for (const campo of camposObrigatorios) {
          if (!campo.valor || campo.valor.trim() === "") {
            this.showErroForm(`Preencha o campo obrigatório: ${campo.nome}.`);
            return;
          }
        }

        let alerta = {
          user_id: this.user_id,
          agenda_dia: this.agenda_dia,
          tipo: this.alerta_type,
          texto: form_alerta_texto.value,
          created: new Date().toISOString(),
          expireAt: this.calcularDataExpiracaoAgendado(this.agenda_dia)
        }


        db.insert('alertas', alerta)
        this.clearForm()
        this.listAlertas()

      }

      // *******************************
      // SELECIONAR USUÁRIO
      let selected_user = e.target.closest(".selected-user");
      if (selected_user) {
        const userId = selected_user.getAttribute('data-id');
        this.user_id = userId; // Armazena o ID do usuário selecionado               
        document.querySelector("#form_alerta_user").innerText = selected_user.innerText;

      }

      // *******************************
      // SELECIONAR ITEM DE ALERTA
      let selected_item_alerta = e.target.closest(".item-alerta");
      if (selected_item_alerta) {
        const alertaId = selected_item_alerta.getAttribute('data-id');
        let alerta = db.getById("alertas", alertaId);
        let user = db.getById("alunos", alerta.user_id);

        this.alerta_id = alertaId;
        this.user_id = alerta.user_id;
        this.agenda_dia = alerta.agenda_dia;
        this.alerta_type = alerta.tipo;
        const diasSemana = {
          dom: "Domingo",
          seg: "Segunda",
          ter: "Terça",
          qua: "Quarta",
          qui: "Quinta",
          sex: "Sexta",
          sab: "Sábado"
        }

        document.querySelector("#form_alerta_user").innerText = user ? user.nome : "Usuário desconhecido";
        document.querySelector("#form_alerta_tipo").innerText = alerta.tipo.charAt(0).toUpperCase() + alerta.tipo.slice(1);
        document.querySelector("#form_alerta_texto").value = alerta.texto;
        document.querySelector("#form_alerta_agenda_view").innerText = diasSemana[alerta.agenda_dia].charAt(0).toUpperCase() + diasSemana[alerta.agenda_dia].slice(1)

        document.querySelector("#alerta-btn-group").classList.add("update");

      }
      // *******************************
      // SELECIONAR BOTÃO DE CANCELAR UPDATE ALERTA
      let cancelarAtualizacao = e.target.closest("#cancelarAtualizacao");
      if (cancelarAtualizacao) {
        this.clearForm();
      }

      // *******************************
      // SELECIONAR BOTÃO DE EXCLUIR ALERTA
      let excluirAlerta = e.target.closest("#excluirAlerta");
      if (excluirAlerta) {
        if (this.alerta_id != "") {
          db.delete("alertas", this.alerta_id);
          this.clearForm();
          this.listAlertas();
        }
      }

      // *******************************
      // SELECIONAR BOTÃO DE ATUALIZAR ALERTA
      let atualizarAlerta = e.target.closest("#atualizarAlerta");
      if (atualizarAlerta) {
        if (this.alerta_id != "") {
          let form_alerta_texto = document.querySelector("#form_alerta_texto")

          const camposObrigatorios = [
            { nome: "Usuário", valor: this.user_id },
            { nome: "Dia da agenda", valor: this.agenda_dia },
            { nome: "Tipo de alerta", valor: this.alerta_type },
            { nome: "Texto do alerta", valor: form_alerta_texto.value }
          ];

          for (const campo of camposObrigatorios) {
            if (!campo.valor || campo.valor.trim() === "") {
              this.showErroForm(`Preencha o campo obrigatório: ${campo.nome}.`);
              return;
            }
          }

          let alerta = {
            user_id: this.user_id,
            agenda_dia: this.agenda_dia,
            tipo: this.alerta_type,
            texto: form_alerta_texto.value,

          }
          db.update("alertas", this.alerta_id, alerta);
          this.clearForm()
          this.listAlertas()
        }
      }


      // *******************************
      // SELECIONAR TIPO DE ALERTA
      let form_alerta_tipo_selected = e.target.closest(".form_alerta_tipo_selected");
      if (form_alerta_tipo_selected) {
        const data_type = form_alerta_tipo_selected.getAttribute('data-type');
        this.alerta_type = data_type;
        document.querySelector("#form_alerta_tipo").innerText = data_type.charAt(0).toUpperCase() + data_type.slice(1);

      }
      // *******************************
      // SELECIONAR DATA
      let form_alerta_agenda_dia = e.target.closest(".form_alerta_agenda_dia")
      if (form_alerta_agenda_dia) {
        this.agenda_dia = form_alerta_agenda_dia.getAttribute('value');
        let view = document.querySelector("#form_alerta_agenda_view")
        if (view) {
          view.innerText = form_alerta_agenda_dia.textContent.charAt(0).toUpperCase() + form_alerta_agenda_dia.textContent.slice(1)
        }
      }



    })
    // fim delegação de Eventos


    let contador = document.querySelector("#contador");
    document.querySelector("#form_alerta_texto").addEventListener('input', function (e) {
      const caracteresDigitados = e.target.value.length;
      const caracteresRestantes = 80 - caracteresDigitados;

      if (caracteresRestantes < 0) {
        // Trunca o texto se exceder o limite
        e.target.value = e.target.value.substring(0, 80);
        contador.textContent = 0;
      } else {
        contador.textContent = caracteresRestantes;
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
    this.listAlertas()



  }
  calcularDataExpiracaoAgendado(agenda_dia) {
    const diasSemana = {
      dom: 0,
      seg: 1,
      ter: 2,
      qua: 3,
      qui: 4,
      sex: 5,
      sab: 6
    };

    const agora = new Date();
    const diaAtual = agora.getDay();
    const diaAgendado = diasSemana[agenda_dia];

    let diasAteAgendamento = diaAgendado - diaAtual;

    if (diasAteAgendamento < 0) {
      diasAteAgendamento += 7; // próxima semana
    }

    // Se for o mesmo dia da semana, continua como hoje
    const dataAgendada = new Date(agora);
    dataAgendada.setDate(agora.getDate() + diasAteAgendamento);

    // Expiração = 24h a partir da data e hora atual + deslocamento do dia agendado
    const expiracao = new Date(dataAgendada.getTime() + 24 * 60 * 60 * 1000);

    return expiracao.toISOString();
  }



  clearForm() {
    let form_alerta_user = document.querySelector("#form_alerta_user")


    let form_alerta_tipo = document.querySelector("#form_alerta_tipo")
    let form_alerta_texto = document.querySelector("#form_alerta_texto")
    document.querySelector("#form_alerta_agenda_view").innerText = "Dia"

    form_alerta_user.innerText = "Selecione o usuário"  
    form_alerta_tipo.innerText = "Tipo alerta"
    form_alerta_texto.value = ""
    this.alerta_id = "";
    this.user_id = ""
    this.alerta_type = ""
    this.agenda_dia = ""

    document.querySelector("#alerta-btn-group").classList.remove("update");
  }

  listAlertas() {
    let alertas = db.get("alertas");
    let listaAlertas = document.querySelector(".list-alertas");
    listaAlertas.innerHTML = "";

    if (alertas.length === 0) {
      listaAlertas.innerHTML = "<li class='list-group-item'>Nenhum alerta encontrado</li>";
    } else {
      alertas.forEach(alerta => {

        if (alerta.titulo && alerta.titulo.length > 0)
          return; // Ignora alertas com título definido

        let user = db.getById("alunos", alerta.user_id);
        let created = new Date(alerta.created).toLocaleDateString('pt-BR', {
          day: '2-digit',
          month: '2-digit'
        })

        let li = document.createElement("li");
        li.className = "list-group-item item-alerta d-flex justify-content-between align-items-start";
        li.setAttribute('data-id', alerta.id);
        li.innerHTML = `
                <div class="me-auto">
                    <div class="item-header">
                        <span class="fw-bold text-truncate mr-2">${user ? user.nome : 'Usuário desconhecido'}</span> 
                        <span class="created">${created}</span>
                    </div>
                    <div class="item-footer">
                        <div class="tag-grupo">
                            <div class="tag tag-blue conectado"><span>${alerta.agenda_dia}</span></div>
                            <div class="tag tag-red"><span>${alerta.tipo}</span></div>
                        </div>
                    </div>
                    <div class="text-msg">${alerta.texto}</div>
                </div>
            `;

        // Adicionar o item à lista de alertas
        listaAlertas.appendChild(li);
      });
    }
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
      listaAlunos = db.find("alunos", "tipo", "aluno", 3);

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

  showErroForm(text) {
    let form_error = document.querySelector('.form-text-erro');
    form_error.innerHTML = text;
    form_error.style.opacity = "1";
    setTimeout(() => form_error.style.opacity = "0", 2000);

  }


}

new CentralAlerta();


/* *********** Botões para baixar e subir backup do localstorage *****************  */

document.querySelector("#dow_db_json").addEventListener("click", function () {
  db.criarBackup()
  Toast.show("Backup baixado com sucesso!", 2000);

})

document.querySelector("#input_db_json").addEventListener("change", function (event) {
  const arquivo = event.target.files[0]; // Pega o primeiro arquivo selecionado
  if (arquivo) {
    db.restaurarBackup(arquivo)
      .then(mensagem => {
        console.log(mensagem);

        Toast.show("Backup restaurado com sucesso!", 2000);
        setTimeout(() => {
          window.location.reload();
        }, 2000)

      })
      .catch(erro => {
        console.error(erro);

        Toast.show(erro, 2000);
        setTimeout(() => {
          window.location.reload();
        }, 2000)

      });
  }
});

document.querySelector("#up_db_json").addEventListener("click", function () {

  document.querySelector("#input_db_json").click();

})

document.querySelector("#clear_localstorage").addEventListener("click", function () {

  db.clearDb()
  Toast.show("localStorage limpo!", 2000);
  setTimeout(() => {
    window.location.reload();
  }, 2000)


})