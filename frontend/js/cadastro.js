// js/dashboard.js - Dashboard do Doador Aprimorado
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    
    if (!usuarioLogado) {
        window.location.href = 'login.html';
        return;
    }
    
    // Carregar dados completos do usuário
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.id === usuarioLogado.id);
    
    if (!usuario) {
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'login.html';
        return;
    }
    
    // Definir perfil como doador se tiver dados de ONG
    if (usuario.nomeONG && usuario.tipo !== 'divulgador') {
        usuario.tipo = 'divulgador';
        usuarioLogado.tipo = 'divulgador';
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
    }
    
    // Inicializar dashboard para doador
    initDashboardDoador(usuario);
    
    // Configurar FAB
    setupFloatingActions();
});

function initDashboardDoador(usuario) {
    // Atualizar interface para doador
    document.body.setAttribute('data-perfil', 'doador');
    document.getElementById('userGreeting').textContent = `Olá, ${usuario.nome.split(' ')[0]}!`;
    
    // Se for doador/divulgador, carregar dados específicos
    if (usuario.tipo === 'divulgador' && usuario.nomeONG) {
        carregarDashboardDoador(usuario);
    } else {
        // Se não tem perfil doador, mostrar modal de ativação
        setTimeout(() => {
            abrirModalDivulgador();
        }, 1000);
    }
}

function carregarDashboardDoador(usuario) {
    // Atualizar nome da ONG
    const ongNameElement = document.getElementById('ongName');
    if (ongNameElement && usuario.nomeONG) {
        ongNameElement.textContent = usuario.nomeONG;
    }
    
    // Configurar botão de troca
    const switchBtn = document.getElementById('switchProfileBtn');
    const profileBadge = document.getElementById('currentProfile');
    
    profileBadge.textContent = '🏢 Doador';
    profileBadge.style.background = 'linear-gradient(135deg, var(--primary) 0%, #6BB5FF 100%)';
    switchBtn.textContent = 'Trocar para Adotante';
    
    // Evento do botão de troca
    switchBtn.addEventListener('click', function() {
        alternarPerfil(usuario);
    });
    
    // Carregar conteúdo do doador
    carregarConteudoDoador(usuario);
    
    // Carregar estatísticas
    carregarEstatisticasDoador(usuario);
    
    // Configurar notificações
    atualizarNotificacoes(usuario);
}

function carregarConteudoDoador(usuario) {
    const container = document.getElementById('dynamicContent');
    
    // Atualizar título e descrição
    const title = document.getElementById('welcomeTitle');
    const desc = document.getElementById('profileDescription');
    
    if (usuario.nomeONG) {
        title.innerHTML = `Dashboard da <span id="ongName">${usuario.nomeONG}</span> 🏢`;
        desc.innerHTML = `Você está no modo <strong>Doador</strong>. Gerencie seus dogs e solicitações de adoção.`;
    }
    
    container.innerHTML = carregarTemplateDoador(usuario);
    
    // Inicializar funcionalidades do doador
    inicializarFuncionalidadesDoador();
}

function carregarTemplateDoador(usuario) {
    // Buscar dogs do doador
    const todosDogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsDoDoador = todosDogs.filter(dog => dog.divulgadorId === usuario.id);
    
    // Calcular estatísticas
    const dogsDisponiveis = dogsDoDoador.filter(d => d.status === 'disponivel').length;
    const dogsUrgentes = dogsDoDoador.filter(d => d.status === 'urgente').length;
    const dogsEmProcesso = dogsDoDoador.filter(d => d.status === 'processo').length;
    
    // Gerar HTML dos dogs
    let dogsHTML = '';
    let urgentDogsHTML = '';
    
    if (dogsDoDoador.length > 0) {
        dogsDoDoador.forEach(dog => {
            const dogCard = `
                <div class="dog-manage-card" data-id="${dog.id}">
                    <img src="${dog.foto || 'img/dog-default.jpg'}" alt="${dog.nome}" 
                         onerror="this.src='img/dog-default.jpg'">
                    <div class="dog-info">
                        <h3>${dog.nome} ${dog.status === 'urgente' ? '🔥' : ''}</h3>
                        <p><strong>Idade:</strong> ${dog.idade || 'Não informada'}</p>
                        <p><strong>Porte:</strong> ${dog.porte || 'Não informado'}</p>
                        <p>Status: 
                            <span class="status ${dog.status}">
                                ${getStatusText(dog.status)}
                                ${dog.status === 'urgente' ? ' ⚠️' : ''}
                            </span>
                        </p>
                        <p><strong>Solicitações:</strong> ${dog.solicitacoes?.length || 0}</p>
                    </div>
                    <div class="dog-actions">
                        <button class="btn-edit" onclick="editarDog('${dog.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn-requests" onclick="verSolicitacoesDog('${dog.id}')">
                            <i class="fas fa-envelope"></i> ${dog.solicitacoes?.length || 0}
                        </button>
                    </div>
                </div>
            `;
            
            if (dog.status === 'urgente') {
                urgentDogsHTML += dogCard;
            } else {
                dogsHTML += dogCard;
            }
        });
    }
    
    return `
        <div class="divulgador-content">
            <!-- Seção de Ações Rápidas -->
            <div class="quick-actions-bar">
                <button class="quick-action-btn" onclick="cadastrarNovoDog()">
                    <i class="fas fa-plus-circle"></i>
                    <span>Novo Dog</span>
                </button>
                <button class="quick-action-btn" onclick="gerarRelatorioRapido()">
                    <i class="fas fa-file-export"></i>
                    <span>Relatório</span>
                </button>
                <button class="quick-action-btn" onclick="verTodasSolicitacoes()">
                    <i class="fas fa-inbox"></i>
                    <span>Solicitações</span>
                    <span class="badge">${contarSolicitacoesPendentes(usuario)}</span>
                </button>
            </div>
            
            <!-- Dogs Urgentes -->
            ${urgentDogsHTML ? `
                <div class="urgent-section">
                    <h2><i class="fas fa-exclamation-triangle"></i> Cães que Precisam de Atenção Urgente</h2>
                    <div class="dogs-manage-grid urgent-grid">
                        ${urgentDogsHTML}
                    </div>
                </div>
            ` : ''}
            
            <!-- Meus Dogs -->
            <div class="my-dogs-section">
                <div class="section-header">
                    <h2><i class="fas fa-list"></i> Meus Cães (${dogsDoDoador.length})</h2>
                    <div class="section-filters">
                        <button class="filter-btn active" data-filter="all">Todos</button>
                        <button class="filter-btn" data-filter="disponivel">Disponíveis (${dogsDisponiveis})</button>
                        <button class="filter-btn" data-filter="processo">Em Processo (${dogsEmProcesso})</button>
                    </div>
                </div>
                
                ${dogsDoDoador.length > 0 ? `
                    <div class="dogs-manage-grid">
                        ${dogsHTML}
                    </div>
                ` : `
                    <div class="empty-state">
                        <i class="fas fa-dog fa-3x"></i>
                        <h3>Você ainda não cadastrou nenhum dog</h3>
                        <p>Comece cadastrando seu primeiro amigo para adoção!</p>
                        <button class="btn-confirm" onclick="cadastrarNovoDog()">
                            <i class="fas fa-plus"></i> Cadastrar Primeiro Dog
                        </button>
                    </div>
                `}
            </div>
            
            <!-- Estatísticas Detalhadas -->
            <div class="detailed-stats">
                <h2><i class="fas fa-chart-pie"></i> Estatísticas Detalhadas</h2>
                <div class="stats-cards">
                    <div class="stat-card-detailed">
                        <div class="stat-icon"><i class="fas fa-clock"></i></div>
                        <div class="stat-content">
                            <h3>Tempo Médio de Adoção</h3>
                            <p class="stat-number">18 dias</p>
                            <p class="stat-trend positive">-3 dias vs último mês</p>
                        </div>
                    </div>
                    <div class="stat-card-detailed">
                        <div class="stat-icon"><i class="fas fa-heart"></i></div>
                        <div class="stat-content">
                            <h3>Taxa de Sucesso</h3>
                            <p class="stat-number">72%</p>
                            <p class="stat-trend positive">+8% vs último mês</p>
                        </div>
                    </div>
                    <div class="stat-card-detailed">
                        <div class="stat-icon"><i class="fas fa-eye"></i></div>
                        <div class="stat-content">
                            <h3>Visualizações</h3>
                            <p class="stat-number">1,248</p>
                            <p class="stat-trend positive">+24% esta semana</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function carregarEstatisticasDoador(usuario) {
    // Buscar todos os dogs do doador
    const todosDogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsDoDoador = todosDogs.filter(dog => dog.divulgadorId === usuario.id);
    
    // Calcular estatísticas
    const dogsCadastrados = dogsDoDoador.length;
    const adocoesConcluidas = dogsDoDoador.filter(d => d.status === 'adotado').length;
    const solicitacoesPendentes = dogsDoDoador.reduce((total, dog) => 
        total + (dog.solicitacoes?.length || 0), 0);
    
    // Atualizar contadores na interface
    document.getElementById('dogsCount').textContent = dogsCadastrados;
    document.getElementById('adocoesCount').textContent = adocoesConcluidas;
    document.getElementById('pendentesCount').textContent = solicitacoesPendentes;
    document.getElementById('avaliacaoCount').textContent = calcularAvaliacao(usuario);
}

function calcularAvaliacao(usuario) {
    // Simulação de cálculo de avaliação
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsDoDoador = dogs.filter(dog => dog.divulgadorId === usuario.id);
    
    if (dogsDoDoador.length === 0) return '4.8';
    
    // Baseado em adoções concluídas e tempo médio
    const adocoesConcluidas = dogsDoDoador.filter(d => d.status === 'adotado').length;
    const taxaAdocao = (adocoesConcluidas / dogsDoDoador.length) * 100;
    
    // Cálculo simulado
    let baseScore = 4.0;
    if (taxaAdocao > 50) baseScore += 0.5;
    if (taxaAdocao > 70) baseScore += 0.3;
    
    return baseScore.toFixed(1);
}

function atualizarNotificacoes(usuario) {
    // Simulação de notificações
    const notificationCount = document.querySelector('.notification-count');
    const notificationBell = document.getElementById('notificationBell');
    
    // Buscar dogs urgentes
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUrgentes = dogs.filter(dog => 
        dog.divulgadorId === usuario.id && dog.status === 'urgente'
    ).length;
    
    // Buscar solicitações pendentes
    const solicitacoesPendentes = contarSolicitacoesPendentes(usuario);
    
    const totalNotificacoes = dogsUrgentes + solicitacoesPendentes;
    
    if (notificationCount) {
        notificationCount.textContent = totalNotificacoes;
        notificationCount.style.display = totalNotificacoes > 0 ? 'flex' : 'none';
    }
    
    // Atualizar dropdown de notificações
    const notificationDropdown = document.querySelector('.notification-dropdown');
    if (notificationDropdown) {
        let notificationsHTML = '';
        
        if (dogsUrgentes > 0) {
            notificationsHTML += `
                <div class="notification-item urgent">
                    <i class="fas fa-exclamation-circle"></i>
                    <div>
                        <p><strong>${dogsUrgentes} cão(s) precisa(m) de atenção urgente!</strong></p>
                        <small>Status: Urgente</small>
                    </div>
                </div>
            `;
        }
        
        if (solicitacoesPendentes > 0) {
            notificationsHTML += `
                <div class="notification-item">
                    <i class="fas fa-user-check"></i>
                    <div>
                        <p><strong>${solicitacoesPendentes} nova(s) solicitação(ões)</strong></p>
                        <small>Precisam de sua atenção</small>
                    </div>
                </div>
            `;
        }
        
        if (notificationsHTML) {
            notificationsHTML += `<a href="#" class="see-all" onclick="verTodasNotificacoes()">Ver todas</a>`;
        } else {
            notificationsHTML = `<div class="notification-item"><p>Sem notificações no momento</p></div>`;
        }
        
        notificationDropdown.innerHTML = notificationsHTML;
    }
}

function contarSolicitacoesPendentes(usuario) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsDoDoador = dogs.filter(dog => dog.divulgadorId === usuario.id);
    
    return dogsDoDoador.reduce((total, dog) => 
        total + (dog.solicitacoes?.filter(s => s.status === 'pendente').length || 0), 0
    );
}

function getStatusText(status) {
    const statusMap = {
        'disponivel': 'Disponível',
        'processo': 'Em Processo',
        'urgente': 'Urgente',
        'adotado': 'Adotado'
    };
    return statusMap[status] || status;
}

function setupFloatingActions() {
    const fab = document.getElementById('mainFab');
    const fabMenu = document.getElementById('fabMenu');
    
    if (fab && fabMenu) {
        fab.addEventListener('click', toggleFabMenu);
        
        // Fechar menu ao clicar fora
        document.addEventListener('click', (e) => {
            if (!fab.contains(e.target) && !fabMenu.contains(e.target)) {
                fabMenu.style.display = 'none';
            }
        });
    }
}

function toggleFabMenu() {
    const fabMenu = document.getElementById('fabMenu');
    if (fabMenu.style.display === 'flex') {
        fabMenu.style.display = 'none';
    } else {
        fabMenu.style.display = 'flex';
    }
}

function abrirModalDivulgador() {
    const modal = document.getElementById('divulgadorModal');
    modal.classList.add('active');
    
    // Configurar formulário
    document.getElementById('divulgadorForm').onsubmit = function(e) {
        e.preventDefault();
        ativarPerfilDivulgador();
    };
}

function closeModal() {
    document.getElementById('divulgadorModal').classList.remove('active');
}

function ativarPerfilDivulgador() {
    const formData = {
        nomeONG: document.getElementById('modalNomeONG').value,
        cnpj: document.getElementById('modalCNPJ').value,
        endereco: document.getElementById('modalEndereco').value,
        telefone: document.getElementById('modalTelefoneONG').value
    };
    
    // Validação básica
    if (!formData.nomeONG || !formData.endereco || !formData.telefone) {
        alert('Por favor, preencha todos os campos obrigatórios.');
        return;
    }
    
    // Atualizar usuário
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuarioIndex = usuarios.findIndex(u => u.id === usuarioLogado.id);
    
    if (usuarioIndex !== -1) {
        usuarios[usuarioIndex] = {
            ...usuarios[usuarioIndex],
            tipo: 'divulgador',
            nomeONG: formData.nomeONG,
            cnpj: formData.cnpj,
            endereco: formData.endereco,
            telefoneONG: formData.telefone,
            dogs: []
        };
        
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        
        // Atualizar sessão
        usuarioLogado.tipo = 'divulgador';
        usuarioLogado.nomeONG = formData.nomeONG;
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
        
        // Fechar modal e recarregar
        closeModal();
        location.reload();
    }
}

function alternarPerfil(usuario) {
    if (confirm('Deseja realmente trocar para o modo Adotante?')) {
        const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
        usuarioLogado.tipo = 'adotante';
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
        location.reload();
    }
}

function logout() {
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'index.html';
    }
}

function inicializarFuncionalidadesDoador() {
    // Configurar filtros
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filtrarDogs(filter);
        });
    });
}

function filtrarDogs(filter) {
    const cards = document.querySelectorAll('.dog-manage-card');
    
    cards.forEach(card => {
        const status = card.querySelector('.status').className.includes(filter);
        
        if (filter === 'all' || status || card.querySelector('.status').textContent.includes('Urgente')) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// Funções de ação
function cadastrarNovoDog() {
    // Abrir modal rápido
    const modal = document.getElementById('quickAddModal');
    modal.classList.add('active');
    
    // Configurar formulário rápido
    document.getElementById('quickDogForm').onsubmit = function(e) {
        e.preventDefault();
        salvarDogRapido();
    };
}

function closeQuickModal() {
    document.getElementById('quickAddModal').classList.remove('active');
}

function salvarDogRapido() {
    const formData = {
        nome: document.getElementById('quickNome').value,
        idade: document.getElementById('quickIdade').value,
        porte: document.querySelector('input[name="porte"]:checked')?.value || 'medio',
        status: document.getElementById('quickStatus').value
    };
    
    if (!formData.nome) {
        alert('Por favor, informe o nome do dog.');
        return;
    }
    
    // Criar objeto dog
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    const dogId = 'dog_' + Date.now();
    
    const novoDog = {
        id: dogId,
        nome: formData.nome,
        idade: formData.idade,
        porte: formData.porte,
        status: formData.status,
        divulgadorId: usuarioLogado.id,
        divulgadorNome: usuarioLogado.nomeONG || usuarioLogado.nome,
        foto: 'img/dog-default.jpg',
        descricao: 'Dog cadastrado via modal rápido',
        dataCadastro: new Date().toISOString(),
        solicitacoes: []
    };
    
    // Salvar no localStorage
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    dogs.push(novoDog);
    localStorage.setItem('dogs', JSON.stringify(dogs));
    
    // Atualizar lista de dogs do usuário
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuarioIndex = usuarios.findIndex(u => u.id === usuarioLogado.id);
    
    if (usuarioIndex !== -1) {
        if (!usuarios[usuarioIndex].dogs) {
            usuarios[usuarioIndex].dogs = [];
        }
        usuarios[usuarioIndex].dogs.push(dogId);
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
    }
    
    // Fechar modal e atualizar
    closeQuickModal();
    alert(`Dog "${formData.nome}" cadastrado com sucesso!`);
    location.reload();
}

function editarDog(dogId) {
    alert(`Editando dog ${dogId}... (Abriria modal de edição)`);
    // Implementação: Abrir modal com formulário preenchido
}

function verSolicitacoesDog(dogId) {
    alert(`Ver solicitacoes do dog ${dogId}... (Abriria lista de solicitações)`);
}

function verTodasSolicitacoes() {
    alert('Mostrando todas as solicitações... (Abriria página de solicitações)');
}

function verTodasNotificacoes() {
    alert('Abrindo painel de notificações...');
}

function criarCampanha() {
    alert('Criando nova campanha de adoção...');
}

function agendarVisita() {
    alert('Abrindo calendário para agendar visita...');
}

function ativarModoEmergencia() {
    if (confirm('Ativar modo emergência? Isso destacará todos os dogs urgentes.')) {
        document.body.classList.add('modo-emergencia');
        alert('Modo emergência ativado!');
    }
}

function gerarRelatorioRapido() {
    alert('Gerando relatório rápido... (PDF seria baixado)');
}

function abrirChatSuporte() {
    alert('Abrindo chat com suporte...');
}

function abrirMeusDados() {
    alert('Abrindo meus dados...');
}

function abrirConfiguracoes() {
    alert('Abrindo configurações...');
}

function abrirRelatorios() {
    alert('Abrindo relatórios...');
}

function abrirAjuda() {
    alert('Abrindo ajuda...');
}