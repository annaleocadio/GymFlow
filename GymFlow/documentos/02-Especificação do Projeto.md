# Especificação do Projeto

## Perfis de Usuários

<table>
    <tbody>
        <tr align=center>
            <th colspan="2">Perfil 01 : Aluno de Musculação  </th>
        </tr>
        <tr>
            <td width="150px"><b>Descrição</b></td>
            <td width="600px">Pessoa que pratica musculação em academias, buscando melhorar desempenho, saúde ou estética </td>
        </tr>
        <tr>
            <td rowspan="5"><b>Necessidades</b></td>
        </tr>
        <tr><td colspan="2">1. Acessar fichas de treino atualizadas. </td></tr>
        <tr><td colspan="2">2. Registrar e visualizar seu desempenho ao longo do tempo. </td></tr>
        <tr><td colspan="2">3. Receber orientações claras do personal trainer </td></tr>
        <tr><td colspan="2">4. Evitar lesões com treinos bem estruturados </td></tr>
    </tbody>
</table>
<table>
    <tbody>
        <tr align=center>
            <th colspan="2">Perfil 02: Personal Trainer  </th>
        </tr>
        <tr>
            <td width="150px"><b>Descrição</b></td>
            <td width="600px">O personal busca aprimorar a experiência dos usuários nos treinos, garantindo a execução correta dos exercícios para evitar lesões. Notando erros frequentes dos alunos que afetam o desempenho e aumentam riscos, ele quer adicionar vídeos de execução correta e dicas para corrigir falhas comuns </td>
        </tr>
        <tr>
            <td rowspan="4"><b>Necessidades</b></td>
        </tr>
        <tr><td colspan="2">1. Fazer fichas de treinos personalizadas para a necessidade de cada aluno </td></tr>
        <tr><td colspan="2">2. Disponibilizar vídeos com a execução correta de exercícios.  </td></tr>
        <tr><td colspan="2">3. Incluir dicas sobre a postura e os movimentos corretos em cada exercício.  </td></tr>
    </tbody>
</table>

<br>


## Histórias de Usuários

| EU COMO... `QUEM` | QUERO/PRECISO ... `O QUE` | PARA ... `PORQUE` |
| ----------------- | ------------------------- | ----------------- |
| Aluno  | um plano de treino personalizado | evoluir progressivamente e atingir meus objetivos físicos  |
| Personal Trainer   | visualizar o histórico de treinos dos alunos  | entender melhor sua evolução e tomar decisões baseadas em dados |
| Aluno  | registrar meu progresso nos treinos  | acompanhar minha evolução e ajustar a intensidade conforme necessário |
| Aluno | visualizar gráficos de desempenho | ter uma visão clara da minha evolução ao longo do tempo |
| Personal Trainer | criar planilhas de treino personalizadas para meus alunos | ajudá-los no crescimento e evolução conforme suas necessidades|
| Aluno | ter imagens e vídeos explicando a execução dos exercícios | Entender como deve ser executado o exercício e evitar lesões |
| Aluno | Um lugar para anotar dúvidas e anotações dos exercícios | Lembrar quantas repetições já foram feitas, quantas falhei, anotar alguma dúvida para tirar posteriormente com o personal trainer |
| Personal Trainer | Cadastrar os alunos com seus dados como peso, altura, idade, objetivo, dificuldades... | Ter controle dos meus alunos e saber o nível e evolução de cada um |
| Personal Trainer | Compartilhar feedback direto com meus alunos após cada treino | Orientar sobre o que melhorar e motivá-los a continuar progredindo |
| Aluno | Compartilhar meu progresso e conquistas dos treinos em redes sociais | Me manter motivado e inspirar a competitividade em amigos que também têm interesse em musculação |
|Aluno | Disponibilizar meus dados de treinos, progresso e metas do sistema para meu nutricionista | Recomendar uma dieta personalizada que me ajude a atingir meu objetivo, como ganhar músculo ou perder gordura |

<br>

## Requisitos do Projeto


### Requisitos Funcionais



| ID    | Descrição | Prioridade |
| ----- | --------- | ---------- |
| RF-01 | O Sistema deve permitir ao Aluno adicionar feedback ao finalizar uma ficha de treino  | Alta |
| RF-02 | O sistema deve oferecer um sistema de login para separar os dados de cada usuário (personal trainer, aluno)        | Alta   |
| RF-03  | Realizar cadastro de Personal trainer, com acesso exclusivo para cadastro de itens  | Alta |
| RF-04  | Deve ser possivel ao Aluno visualizar detalhes de cada exercício enquanto realiza a ficha  | Alta |
| RF-05  | O sistema deve permitir que o Aluno marque treinos como concluídos ou cancelados e altere datas, se necessário.   | Média |
| RF-06  | O personal trainer deve poder criar planilhas de treino personalizadas para seus alunos. | Alta  |
| RF-07  | O sistema deve permitir o personal trainer agrupar alunos por categorias (ex.: iniciantes, avançados)  | Média  |
| RF-08  | O sistema deve incluir vídeos ou GIFS sobre como executar os treinos  | Alta |
| RF-09  | Envio de alertas configuráveis para lembretes de treino, atualizações de performance e mensagens motivacionais  | Média |
| RF-10  | O site deve permitir que novos usuários se cadastrem, fornecendo informações como: Nome, idade, gênero, altura, peso...  | Alta |
| RF-11  | O sistema deve permitir que o personal trainer cadastre e exclua exercícios  | Média |
| RF-12  | O sistema deve permitir que o usuário modifique os detalhes de um exercício existente para cada ficha de treinamento.  | Média |
| RF-13 | O sistema deve possuir um botao que permita o aluno solicitar uma nova ficha ou uma reavaliaçao da ficha existente | Média |

\*\*Prioridade: Alta / Média / Baixa.

<br>

### Requisitos não Funcionais


| ID     | Descrição | Prioridade |
| ------ | --------- | ---------- |
| RNF-01 | Os formulários devem apresentar mensagens de erro claras e em tempo real, indicando como o usuário pode corrigir o problema       | Média       |
| RNF-02 | O sistema deve empregar o IndexedDB para armazenamento local, assegurando uma maior capacidade de dados disponíveis offline       | Alta         |
| RNF-03 | Compatibilidade mobile e desktop: Sistema com design responsivo e otimizado para todas as plataformas: Desktop (por exemplo, Chrome) e dispositivos móveis Android e iOS através de algum navegador, (ex Chrome e Safari)      | Alta       |
| RNF-04 | O sistema tem que permitir que o aluno consiga completar o cadastro em 2 minutos       | Média       |
| RNF-05 | O Código deve seguir boas práticas de desenvolvimento, com comentários claros e padrões de codificação       | Média         |
| RNF-06 | A interface deve ser intuitiva, permitindo que novos usuários aprendam a usar o sistema rapidamente       | Alta        |
| RNF-07 | A interface deve ter a opção para tema claro e tema escuro       | Média         |
| RNF-08 | O sistema precisa ter uma seção onde o usuário possa ler as políticas de privacidade        | Alta        |
| RNF-09 | Necessidade de um tempo de resposta a página após uma função ser executada        | Alta         |
| RNF-10 | O app deve implementar autenticação multifatorial para garantir a segurança na conta de usuários.   | Alta  |
| RNF-11 | O sistema deve possuir um método para backup manual dos dados do localStorage, iniciável pelo usuário, e implementar restauração automática dos dados ao detectar faltas ou inconsistências, atualizando ou acrescentando os dados necessários para manter a integridade das informações.  | Média |

\*\*Prioridade: Alta / Média / Baixa.
