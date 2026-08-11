# Plano de Testes de Software

Foram criados casos de Testes separando por Telas e Requisitos.
Os testes funcionais a serem realizados na aplicação são descritos a seguir. 

|Caso de Teste    | CT-01 - Verificar CRUD de Alunos |
|:---|:---|
| Requisitos Associados | RF-07 ; RF-10 |
| Objetivo do Teste | Verificar a Criação, Edição, Listagem de dados e Exclusão dos Alunos cadastrados |
| Passos | 1. Logar no sistema  <br> 2. Acessar Tela de Configuração de usuário  <br> 3. Cadastrar um novo Aluno  <br> 4. Adicionar Nível de Treino  <br> 5. Adicionar demais dados de Cadastro do Aluno  <br> 6. Verificar que o Aluno é exibido na listagem  <br> 7. Clicar em **EDITAR** para visualizar e alterar os dados do Aluno  <br> 8. Clicar em **LIXEIRA** para excluir o Aluno e atualizar a listagem |
| Critérios de êxito | Com o Aluno cadastrado, deve ser possível Editar e Excluir os dados Cadastrados, atualizando e armazendo esses novos dados  |
| Responsável pela elaborar do caso de Teste | Gabriel Marra |


|Caso de Teste    | CT-02 - Verificar CRUD de Personal |
|:---|:---|
| Requisitos Associados | RF-03 |
| Objetivo do Teste | Verificar a Criação, Edição, Listagem de dados e Exclusão dos Personal cadastrados |
| Passos | 1. Logar no sistema  <br> 2. Acessar Tela de Configuração de usuário  <br> 3. Cadastrar um novo Personal  <br> 4. Adicionar dados de Cadastro do Personal  <br> 5. Verificar que o Personal é exibido na listagem  <br> 6. Clicar em **EDITAR** para visualizar e alterar os dados do Personal  <br> 7. Clicar em **LIXEIRA** para excluir o Personal, atualizando a lista e removendo a possibilidade de login com os dados excluídos |
| Critérios de êxito | Com o Personal cadastrado, ele é exibido com uma TAG, diferenciando ele dos Alunos ja cadastrados, deve ser possível Editar e Excluir os dados Cadastrados, atualizando e armazendo esses novos dados  |
| Responsável pela elaborar do caso de Teste | Gabriel Marra |

|Caso de Teste    | CT-03 - Verificar CRUD de exercícios |
|:---|:---|
| Requisitos Associados | RF-11 ; RF-12|
| Objetivo do Teste | Verificar a criação, personalização, exclusão, listagem de dados e inclusão dos exercícios cadastrados na ficha |
| Passos | 1. Logar no sistema com login administrativo  <br> 2. Acessar tela de treinos <br> 3. Acessar nova ficha de treino <br> 4. Cadastrar um novo exercício <br> 5. Verificar se o exercicio é exibido na listagem   <br> 6. Verificar a inclusão do exercício na nova ficha, clicando no botão com o ícone de "+". <br> 7. Verifique a **personalização** do exercício clicando no botão de edição que está incluso no exercício adicionado a ficha. <br> 8. Verifique a **exclusão** de um exercício que está na lista geral de exercícios, clicando no botão de excluir.  |
| Critérios de êxito | O teste será considerado aprovado se for possível criar, listar, personalizar, incluir na ficha e excluir exercícios sem erros, e todas as ações forem refletidas corretamente na interface do sistema  |
| Responsável pela elaborar do caso de Teste | Melquizedeque Santos Lobo |

| Caso de Teste | CT-04 - Verificar CRUD do Central de Alertas|
|:---|:---|
| Requisitos Associados | RF-09 |
| Objetivo do Teste | Verificar a criação, atualização, exclusão e listagem de alertas personalizados pelo painel do personal trainer. Também verificar os alertas notificados no painel do aluno. |
| Passos | 1. Logar no sistema com login administrativo  <br> 2. Acessar tela de perfil de usuários <br> 3. Clicar no botão "Criar Alerta" no canto superior direito <br> 4. Cadastrar um novo alerta <br> 5. Verificar se o alerta é exibido na listagem <br> 6. Verificar a modificação do alerta clicando em um dos alertas da lista. <br> 7. Verificar a **atualização** do alerta clicando no botão de "atualizar que está destacado na cor laranja. <br> 8. Verifique a **exclusão** de um alerta clicando em um dos alertas da lista e, em seguida, clique no botão de excluir, que fica ao lado do botão de atualizar. <br> 9. Verifique se os alertas personalizados e os alertas automáticos do sistema estão aparecendo no painel do aluno. |
| Critérios de êxito | O teste será considerado aprovado se for possível criar, atualizar, excluir e listar alertas personalizados corretamente no painel do personal trainer, e se os alertas forem exibidos corretamente no painel do aluno, sem erros ou falhas durante o processo.  |
| Responsável pela elaborar do caso de Teste | Melquizedeque Santos Lobo |

|Caso de Teste    | CT-05 Verificar alteração de temas |
|:---|:---|
| Requisitos Associados | RNF-07 |
| Objetivo do Teste | Verificar a mudança de temas entre claro e escuro |
| Passos | 1. Logar no sistema  <br> 2. Clicar no botão "Tema" <br> 3. Fazer logout no sistema <br> 4. Logar no sistema <br> 5. Verificar se a preferência de tema foi salva|
| Critérios de êxito | O teste será considerado aprovado se for possível alterar o tema do sistema e a preferência do usuário fique salva no LocalStorage após logout|
| Responsável pela elaborar do caso de Teste | Anna Clara Miguel Leocádio |

|Caso de Teste    | CT-06 Verificar CRUD de Vídeos |
|:---|:---|
| Requisitos Associados |RF-08|
| Objetivo do Teste | Verificar a possibilidade de adicionar e apagar um vídeo utilizando a sua URL|
| Passos | 1. Logar no sistema  <br> 2. Clicar na no icone de vídeo na barra lateral <br> 3. Clicar no botão "Adicionar vídeo" <br> 4.Adicionar nome e a URL do vídeo <br> 5. Clicar no botão "salvar vídeo" 6. Realizar logout no Sistema <br> 7. Logar no sistema novamente <br> 8. Verificar se o vídeo adicionado permaneceu salvo <br> 9.Clicar no botão "Remover" <br> 10. Verificar se o vídeo foi removido|
| Critérios de êxito | O teste será considerado aprovado se for possível adicionar um vídeo via URL, fazer com que ele fique salvo no LocalStorage mesmo após logout do usuário e permitir que ele seja apagado|
| Responsável pela elaborar do caso de Teste | Anna Clara Miguel Leocádio |

|Caso de Teste    | CT-07 Verificar CRUD de Solicitaçoes |
|:---|:---|
| Requisitos Associados |RF-13|
| Objetivo do Teste | Verificar a criaçao de uma solicitaçao de nova ficha por parte do aluno e visualizaçao desta solicitaçao como Professor|
| Passos | 1. Logar no sistema como aluno <br> 2. Clicar na no icone de treino na barra lateral <br> 3. Clicar no botão "Solicitar Nova Ficha" <br> 4.Selecionar a categoria a ser solicitada <br> 5. Clicar no botão "Confirmar" <br> 6. Clicar no botao ao lado "Ver minhas solicitaçoes" e verificar se a solicitaçao se encontra presente <br> 7. Realizar logout no sistema  <br> 8. Logar no sistema como Professor <br> 9.Clicar na no icone de treino na barra lateral <br> 10. Clicar no botao de "Solicitaçoes" <br> 11. Veja se a solciitaçoes feitas como aluno se encontram presentes. <br> 12. Aprove a solicitaçao, e a exclua <br> 13. Verifique se foi a solicitaçao foi Aprovada e Excluida |
| Critérios de êxito | O teste será considerado aprovado se for possível ao Aluno solicitar uma nova ficha e ao Professor Aprova e Excluir fichas solicitadas|
| Responsável pela elaborar do caso de Teste | Arthur Pádua de Carvalho |

|Caso de Teste    | CT-08 Verificar CRUD de Fichas |
|:---|:---|
| Requisitos Associados |RF-06|
| Objetivo do Teste | Verificar a criaçao da ficha |
| Passos | 1. Logar no sistema como professor <br> 2. Clicar na no icone de treino na barra lateral <br> 3. Clicar no botão "Nova Ficha" <br> 4.Crie um exercicio e o adicione aperando "+" <br> 5. Clicar no botao para colocar um nome na ficha e nomea-la <br> 6. Clicar no botao ao lado "Dias" e selecionar os dias <br> 7. Clique no botao ao lado "Usuario" e selecione um usuario para anexar a ficha <br> 8. Clique em salvar ficha <br> 9. Clique no botao de Logout <br> 10. Logue no sistema como professor <br> 11. Veja se a ficha criada se encotra presente no menu de treinos |
| Critérios de êxito | O teste será considerado aprovado se for possível ao Professor criar a ficha ao aluno.|
| Responsável pela elaborar do caso de Teste | Arthur Pádua de Carvalho |


 
> **Links Úteis**:
> - [IBM - Criação e Geração de Planos de Teste](https://www.ibm.com/developerworks/br/local/rational/criacao_geracao_planos_testes_software/index.html)
> -  [Teste de Software: Conceitos e tipos de testes](https://blog.onedaytesting.com.br/teste-de-software/)
> - [Criação e Geração de Planos de Teste de Software](https://www.ibm.com/developerworks/br/local/rational/criacao_geracao_planos_testes_software/index.html)
> - [Ferramentas de Test para Java Script](https://geekflare.com/javascript-unit-testing/)
> - [UX Tools](https://uxdesign.cc/ux-user-research-and-user-testing-tools-2d339d379dc7)
