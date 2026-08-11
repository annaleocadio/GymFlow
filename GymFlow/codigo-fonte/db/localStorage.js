class GymFlowStorage {
    constructor(dbNome) {

        this.dbNome = dbNome;
        this.db = JSON.parse(localStorage.getItem(dbNome)) || {};
    }


    _save() {
        localStorage.setItem(this.dbNome, JSON.stringify(this.db));
    }

    get(tabela, limit = Infinity, offset = 0) {
        if (this.db[tabela] == undefined) {
            return []; // Se a tabela não existir, retorna um array vazio
        }

        // Validações básicas
        if (!Number.isInteger(limit) || limit < 1) {
            limit = Infinity; // Se limit for inválido, retorna todos
        }
        if (!Number.isInteger(offset) || offset < 0) {
            offset = 0; // Se offset for inválido, começa do início
        }

        // Retorna a fatia dos dados com base em limit e offset
        return this.db[tabela].slice(offset, offset + limit);
    }
    getById(tabela, id) {
        if (this.db[tabela] == undefined) {
            return null; // Se a tabela não existir, retorna null
        }
        return this.db[tabela].find(item => item.id === id) || null; // Retorna o item com o ID especificado ou null se não existir
    }
    find(tabela, campo, valor, limit = Infinity) {
        if (!this.db[tabela]) {
            return []; // Se a tabela não existir, retorna array vazio
        }
        // Procura por itens onde o campo contém o valor (case-insensitive)
        return this.db[tabela]
            .filter(item => {
                const itemValue = String(item[campo]).toLowerCase(); // Converte para string e minúsculas
                const searchValue = String(valor).toLowerCase(); // Converte o valor buscado para minúsculas
                return itemValue.includes(searchValue); // Verifica se o valor está contido
            })
            .slice(0, limit); // Limita o número de resultados retornados
    }


    insert(tabela, dados) {

        if (this.db[tabela] == undefined) {
            this.db[tabela] = []; // Cria a tabela se não existir
        }
        let linha = {
            id: Date.now().toString(), // Adiciona um ID único aos dados
            ...dados // Adiciona os dados passados como parâmetro

        }

        this.db[tabela].push(linha); // Adiciona o novo dado à tabela

        this._save(); // Salva as alterações no localStorage
    }


    delete(tabela, id) {
        if (this.db[tabela] == undefined) {
            return; // Se a tabela não existir, não faz nada
        }
        this.db[tabela] = this.db[tabela].filter(item => item.id !== id); // Remove o item com o ID especificado
        this._save(); // Salva as alterações no localStorage

    }
    update(tabela, id, dados) {
        if (this.db[tabela] == undefined) {
            return; // Se a tabela não existir, não faz nada
        }
        let index = this.db[tabela].findIndex(item => item.id === id); // Encontra o índice do item com o ID especificado
        if (index !== -1) {
            this.db[tabela][index] = { ...this.db[tabela][index], ...dados }; // Atualiza os dados do item
            this._save(); // Salva as alterações no localStorage
        }
    }
    clearDb(){
      
        this.db = {};        
        localStorage.removeItem(this.dbNome);
        
    }

    // Função para criar um backup em arquivo JSON
    criarBackup() {
        // Pega todos os dados do banco
        const dados = this.db;

        // Transforma os dados em texto JSON bem formatado
        const textoJSON = JSON.stringify(dados, null, 2);

        // Cria um arquivo para download
        const blob = new Blob([textoJSON], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        // Cria um link invisível para baixar o arquivo
        const link = document.createElement('a');
        link.href = url;
        // Nome do arquivo com a data atual
        link.download = `backup_gymflow_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();

        // Remove o link depois do download
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
    // Função para restaurar dados de um arquivo JSON
    restaurarBackup(arquivo) {
        // Promessa para lidar com a leitura do arquivo
        return new Promise((resolve, reject) => {
            const leitor = new FileReader();

            // Quando o arquivo for lido
            leitor.onload = () => {
                try {
                    // Converte o texto do arquivo em objeto
                    const dadosBackup = JSON.parse(leitor.result);

                    // Para cada tabela no backup
                    for (const tabela in dadosBackup) {
                        if (!this.db[tabela]) {
                            // Se a tabela não existe, cria com os dados do backup
                            this.db[tabela] = dadosBackup[tabela];
                        } else {
                            // Para cada item na tabela do backup
                            dadosBackup[tabela].forEach(itemBackup => {
                                // Verifica se o item já existe pelo ID
                                const itemExistente = this.db[tabela].find(
                                    item => item.id === itemBackup.id
                                );

                                if (!itemExistente) {
                                    // Se não existe, adiciona o item
                                    this.db[tabela].push(itemBackup);
                                } else {
                                    // Se existe, atualiza só os dados diferentes
                                    const index = this.db[tabela].findIndex(
                                        item => item.id === itemBackup.id
                                    );
                                    this.db[tabela][index] = {
                                        ...itemExistente,
                                        ...itemBackup
                                    };
                                }
                            });
                        }
                    }

                    // Salva as alterações no localStorage
                    this._save();
                    resolve('Backup restaurado com sucesso!');
                } catch (erro) {
                    reject('Erro ao ler o arquivo JSON: ' + erro.message);
                }
            };

            // Se der erro na leitura
            leitor.onerror = () => {
                reject('Erro ao ler o arquivo');
            };

            // Começa a ler o arquivo
            leitor.readAsText(arquivo);
        });
    }

}