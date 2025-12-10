// js/dashboard-adotante.js - Dashboard do Adotante Sincronizado - VERSÃO CORRIGIDA
document.addEventListener('DOMContentLoaded', function () {
    console.log('Dashboard Adotante iniciando...');
    initDashboardAdotante();
});

function initDashboardAdotante() {
    console.log('Inicializando dashboard adotante...');
    
    // Verificar autenticação
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
    
    if (!usuarioLogado) {
        console.log('Usuário não logado, redirecionando...');
        window.location.href = 'login.html';
        return;
    }
    
    console.log('Usuário logado:', usuarioLogado.nome);
    
    // Verificar se é adotante
    if (usuarioLogado.tipo !== 'adotante') {
        console.log('Usuário não é adotante, ajustando tipo...');
        usuarioLogado.tipo = 'adotante';
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
    }

    // Carregar dados completos do usuário
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.id === usuarioLogado.id);

    if (!usuario) {
        console.log('Usuário não encontrado no banco, redirecionando...');
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'login.html';
        return;
    }

    console.log('Usuário carregado:', usuario.nome);

    // Inicializar estruturas se não existirem
    inicializarEstruturasDados();

    // Inicializar interface
    setupInterfaceAdotante(usuario);
    carregarDadosDashboardAdotante(usuario);
    setupEventListenersAdotante();
}

function inicializarEstruturasDados() {
    console.log('Inicializando estruturas de dados...');
    
    if (!localStorage.getItem('dogs')) {
        console.log('Criando array de dogs vazio...');
        localStorage.setItem('dogs', JSON.stringify([]));
    }
    
    if (!localStorage.getItem('favoritos')) {
        console.log('Criando array de favoritos vazio...');
        localStorage.setItem('favoritos', JSON.stringify([]));
    }
    
    if (!localStorage.getItem('solicitacoesAdotante')) {
        console.log('Criando array de solicitações vazio...');
        localStorage.setItem('solicitacoesAdotante', JSON.stringify([]));
    }
    
    // Adicionar alguns dogs de exemplo se estiver vazio
    const dogs = JSON.parse(localStorage.getItem('dogs'));
    if (dogs.length === 0) {
        console.log('Criando dogs de exemplo...');
        criarDogsExemplo();
    }
}

function criarDogsExemplo() {
    const mockDogs = [
        {
            id: 'dog_' + Date.now() + '_1',
            nome: 'Rex',
            idade: '3 anos',
            porte: 'grande',
            status: 'disponivel',
            descricao: 'Rex é um labrador muito brincalhão e dócil. Adora crianças e passeios no parque.',
            divulgadorId: 'doador_1',
            divulgadorNome: 'ONG Amigos dos Animais',
            foto: 'img/dog-default.jpg',
            dataCadastro: new Date().toISOString(),
            vacinado: true,
            castrado: true,
            vermifugado: true,
            temperamento: 'Brincalhão e dócil',
            doador: 'ONG com mais de 10 anos de experiência em resgate animal.'
        },
        {
            id: 'dog_' + Date.now() + '_2',
            nome: 'Luna',
            idade: '2 anos',
            porte: 'medio',
            status: 'urgente',
            descricao: 'Luna precisa de um lar urgente! É muito carinhosa e está castrada.',
            divulgadorId: 'doador_1',
            divulgadorNome: 'ONG Amigos dos Animais',
            foto: 'img/dog-default.jpg',
            dataCadastro: new Date().toISOString(),
            vacinado: true,
            castrado: true,
            vermifugado: true,
            temperamento: 'Carinhosa e tranquila',
            doador: 'Resgatada das ruas, precisa de um lar amoroso.'
        },
        {
            id: 'dog_' + Date.now() + '_3',
            nome: 'Thor',
            idade: '1 ano',
            porte: 'pequeno',
            status: 'disponivel',
            descricao: 'Thor é um vira-lata pequeno muito inteligente e carinhoso.',
            divulgadorId: 'doador_2',
            divulgadorNome: 'Protetora Independente',
            foto: 'img/dog-default.jpg',
            dataCadastro: new Date().toISOString(),
            vacinado: false,
            castrado: true,
            vermifugado: true,
            temperamento: 'Inteligente e carinhoso'
        }
    ];

    localStorage.setItem('dogs', JSON.stringify(mockDogs));
    console.log(mockDogs.length + ' dogs de exemplo criados');
}

function setupInterfaceAdotante(usuario) {
    console.log('Configurando interface para:', usuario.nome);
    
    // Atualizar saudação
    const greetingElement = document.getElementById('userGreeting');
    if (greetingElement) {
        const firstName = usuario.nome?.split(' ')[0] || 'Adotante';
        greetingElement.textContent = `Olá, ${firstName}!`;
        console.log('Saudação atualizada para:', firstName);
    }
    
    // Configurar botão de troca de perfil
    const switchBtn = document.getElementById('switchProfileBtn');
    if (switchBtn) {
        switchBtn.addEventListener('click', function () {
            alternarPerfilParaDoador(usuario);
        });
        console.log('Botão de troca configurado');
    }
    
    // Atualizar nome na seção de boas-vindas
    const welcomeTitle = document.getElementById('userName');
    if (welcomeTitle) {
        welcomeTitle.textContent = usuario.nome?.split(' ')[0] || 'Adotante';
    }
}

function alternarPerfilParaDoador(usuario) {
    if (confirm('Deseja trocar para o modo Doador? Você poderá cadastrar cães para adoção.')) {
        const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
        usuarioLogado.tipo = 'doador';
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
        window.location.href = 'dashboard.html';
    }
}

function setupEventListenersAdotante() {
    console.log('Configurando event listeners...');
    
    // Notificações
    const notificationBell = document.getElementById('notificationBell');
    const notificationDropdown = document.getElementById('notificationDropdown');

    if (notificationBell && notificationDropdown) {
        notificationBell.addEventListener('click', function (e) {
            e.stopPropagation();
            notificationDropdown.classList.toggle('active');
        });

        document.addEventListener('click', function () {
            notificationDropdown.classList.remove('active');
        });
    }

    // Dropdown do usuário
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.querySelector('.dropdown-content');

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
        });

        document.addEventListener('click', function () {
            userDropdown.classList.remove('active');
        });
    }

    // Fechar modais
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', function (e) {
            if (e.target === this) {
                modal.classList.remove('active');
            }
        });
    });

    // Filtros
    const searchInput = document.getElementById('searchDogs');
    if (searchInput) {
        searchInput.addEventListener('input', filtrarDogsAdotante);
    }
    
    console.log('Event listeners configurados');
}

function carregarDadosDashboardAdotante(usuario) {
    console.log('Carregando dados do dashboard para:', usuario.nome);
    
    // Carregar estatísticas
    atualizarEstatisticasAdotante(usuario);

    // Carregar notificações
    atualizarNotificacoesAdotante(usuario);

    // Carregar dogs disponíveis
    carregarDogsAdotante(usuario);
    
    // Carregar contadores
    atualizarContadores(usuario);
}

function atualizarEstatisticasAdotante(usuario) {
    console.log('Atualizando estatísticas...');
    
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
    const solicitacoes = JSON.parse(localStorage.getItem('solicitacoesAdotante') || '[]');

    // Calcular estatísticas
    const dogsDisponiveis = dogs.filter(d => d.status === 'disponivel').length;
    const dogsUrgentes = dogs.filter(d => d.status === 'urgente').length;
    const favoritosCount = favoritos.filter(f => f.adotanteId === usuario.id).length;
    const solicitacoesCount = solicitacoes.filter(s => s.adotanteId === usuario.id).length;

    console.log('Estatísticas calculadas:', {
        dogsDisponiveis,
        dogsUrgentes,
        favoritosCount,
        solicitacoesCount
    });

    // Atualizar interface - usando IDs do seu HTML
    const totalDogsElement = document.getElementById('totalDogsAvailable');
    if (totalDogsElement) {
        totalDogsElement.textContent = dogsDisponiveis + dogsUrgentes;
    }
    
    const favoritesCountElement = document.getElementById('favoritesCount');
    if (favoritesCountElement) {
        favoritesCountElement.textContent = favoritosCount;
    }
    
    const favoritesCountStatElement = document.getElementById('favoritesCountStat');
    if (favoritesCountStatElement) {
        favoritesCountStatElement.textContent = favoritosCount;
    }
    
    const requestsCountElement = document.getElementById('requestsCount');
    if (requestsCountElement) {
        requestsCountElement.textContent = solicitacoesCount;
    }
    
    // Atualizar contador de cães disponíveis
    const availableDogsCountElement = document.getElementById('availableDogsCount');
    if (availableDogsCountElement) {
        availableDogsCountElement.textContent = dogsDisponiveis + dogsUrgentes;
    }
}

function atualizarNotificacoesAdotante(usuario) {
    const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
    const solicitacoes = JSON.parse(localStorage.getItem('solicitacoesAdotante') || '[]');
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');

    // Calcular notificações
    const novosUrgentes = dogs.filter(d => 
        d.status === 'urgente' && 
        !favoritos.some(f => f.dogId === d.id && f.adotanteId === usuario.id)
    ).length;

    const solicitacoesAtualizadas = solicitacoes.filter(s => 
        s.adotanteId === usuario.id && 
        s.status === 'aprovado' && 
        !s.lida
    ).length;

    const totalNotificacoes = novosUrgentes + solicitacoesAtualizadas;

    console.log('Notificações calculadas:', totalNotificacoes);

    // Atualizar badge
    const notificationCount = document.getElementById('notificationCount');
    if (notificationCount) {
        notificationCount.textContent = totalNotificacoes;
        notificationCount.style.display = totalNotificacoes > 0 ? 'flex' : 'none';
    }
}

function carregarDogsAdotante(usuario) {
    console.log('Carregando dogs para adotante...');
    
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
    const dogsDisponiveis = dogs.filter(dog => 
        dog.status === 'disponivel' || dog.status === 'urgente'
    );

    console.log('Dogs disponíveis encontrados:', dogsDisponiveis.length);

    const dogsGrid = document.getElementById('dogsGrid');

    if (!dogsGrid) {
        console.error('Elemento dogsGrid não encontrado!');
        return;
    }

    // Remover loading
    dogsGrid.innerHTML = '';

    if (dogsDisponiveis.length === 0) {
        dogsGrid.innerHTML = `
            <div class="empty-state" style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                <i class="fas fa-dog fa-3x" style="color: #666; margin-bottom: 20px;"></i>
                <h3 style="margin-bottom: 10px;">Nenhum dog disponível no momento</h3>
                <p style="color: #888;">Volte mais tarde para encontrar seu novo amigo!</p>
            </div>
        `;
        console.log('Nenhum dog disponível');
        return;
    }

    let html = '';
    dogsDisponiveis.forEach(dog => {
        const isFavorito = favoritos.some(f => 
            f.dogId === dog.id && f.adotanteId === usuario.id
        );
        
        const descricaoResumida = dog.descricao && dog.descricao.length > 100 
            ? dog.descricao.substring(0, 100) + '...' 
            : dog.descricao || 'Sem descrição disponível.';

        html += `
            <div class="dog-card" data-id="${dog.id}" data-status="${dog.status}">
                <div class="dog-card-header">
                    <span class="dog-status ${dog.status}">
                        ${dog.status === 'urgente' ? 'URGENTE 🔥' : 'DISPONÍVEL ✓'}
                    </span>
                    <button class="dog-favorite-btn ${isFavorito ? 'favorited' : ''}" 
                            onclick="toggleFavorito('${dog.id}', this)">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
                
                <div class="dog-card-image">
                    <img src="${dog.foto || 'img/dog-default.jpg'}" 
                         alt="${dog.nome}" 
                         onerror="this.src='img/dog-default.jpg'"
                         onclick="verDetalhesDogAdotante('${dog.id}')">
                </div>
                
                <div class="dog-card-body">
                    <h3 class="dog-name" onclick="verDetalhesDogAdotante('${dog.id}')">${dog.nome}</h3>
                    <div class="dog-info">
                        <span><i class="fas fa-birthday-cake"></i> ${dog.idade || 'Idade não informada'}</span>
                        <span><i class="fas fa-weight"></i> ${dog.porte || 'Porte não informado'}</span>
                    </div>
                    <p class="dog-description">${descricaoResumida}</p>
                    <div class="dog-ong">
                        <i class="fas fa-home"></i> ${dog.divulgadorNome || 'ONG não informada'}
                    </div>
                </div>
                
                <div class="dog-card-footer">
                    <button class="btn-view" onclick="verDetalhesDogAdotante('${dog.id}')">
                        <i class="fas fa-eye"></i> Detalhes
                    </button>
                    <button class="btn-solicitar" onclick="solicitarAdocao('${dog.id}')">
                        <i class="fas fa-heart"></i> Adotar
                    </button>
                </div>
            </div>
        `;
    });

    dogsGrid.innerHTML = html;
    console.log('Dogs carregados:', dogsDisponiveis.length);
}

function atualizarContadores(usuario) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsDisponiveis = dogs.filter(dog => 
        dog.status === 'disponivel' || dog.status === 'urgente'
    ).length;
    
    // Atualizar contadores visuais
    const totalDogsElement = document.getElementById('totalDogsAvailable');
    if (totalDogsElement) {
        totalDogsElement.textContent = dogsDisponiveis;
    }
    
    const availableDogsCountElement = document.getElementById('availableDogsCount');
    if (availableDogsCountElement) {
        availableDogsCountElement.textContent = dogsDisponiveis;
    }
    
    const recommendationsCountElement = document.getElementById('recommendationsCount');
    if (recommendationsCountElement) {
        recommendationsCountElement.textContent = Math.min(dogsDisponiveis, 5); // Exemplo
    }
}

// Funções específicas do adotante
function filtrarDogsAdotante() {
    const termo = document.getElementById('searchDogs').value.toLowerCase();
    const cards = document.querySelectorAll('#dogsGrid .dog-card');

    cards.forEach(card => {
        const nome = card.querySelector('.dog-name').textContent.toLowerCase();
        const ong = card.querySelector('.dog-ong')?.textContent.toLowerCase() || '';
        const descricao = card.querySelector('.dog-description')?.textContent.toLowerCase() || '';
        
        if (nome.includes(termo) || ong.includes(termo) || descricao.includes(termo) || termo === '') {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function filtrarPorStatusAdotante(status) {
    const cards = document.querySelectorAll('#dogsGrid .dog-card');
    const tabs = document.querySelectorAll('.filter-tab');

    // Atualizar tabs ativas
    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    cards.forEach(card => {
        if (status === 'all') {
            card.style.display = 'block';
        } else {
            const cardStatus = card.dataset.status;
            card.style.display = cardStatus === status ? 'block' : 'none';
        }
    });
}

function verDetalhesDogAdotante(dogId) {
    console.log('Abrindo detalhes do dog:', dogId);
    
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dog = dogs.find(d => d.id === dogId);
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
    
    const isFavorito = favoritos.some(f => 
        f.dogId === dogId && f.adotanteId === usuario.id
    );

    if (!dog) {
        showToast('Dog não encontrado.', 'error');
        return;
    }

    const modalHTML = `
        <div class="modal-header">
            <h2><i class="fas fa-dog"></i> ${dog.nome}</h2>
            <button class="modal-close" onclick="fecharModalDetalhesAdotante()">&times;</button>
        </div>
        <div class="modal-body">
            <div class="dog-detail-view">
                <div class="dog-detail-gallery">
                    <img src="${dog.foto || 'img/dog-default.jpg'}" alt="${dog.nome}">
                </div>
                
                <div class="dog-detail-info">
                    <div class="detail-header">
                        <h3>${dog.nome}</h3>
                        <span class="dog-status ${dog.status}">
                            ${dog.status === 'urgente' ? 'URGENTE 🔥' : 'DISPONÍVEL ✓'}
                        </span>
                        <button class="btn-favorite-detailed ${isFavorito ? 'favorited' : ''}" 
                                onclick="toggleFavorito('${dog.id}', this)">
                            <i class="fas fa-heart"></i>
                        </button>
                    </div>
                    
                    <div class="detail-section">
                        <h4><i class="fas fa-info-circle"></i> Informações</h4>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">Idade:</span>
                                <span class="info-value">${dog.idade || 'Não informada'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Porte:</span>
                                <span class="info-value">${dog.porte || 'Não informado'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Temperamento:</span>
                                <span class="info-value">${dog.temperamento || 'Não informado'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">ONG/Resgatador:</span>
                                <span class="info-value">${dog.divulgadorNome || 'Não informado'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4><i class="fas fa-heart"></i> Saúde</h4>
                        <div class="info-grid">
                            <div class="info-item">
                                <span class="info-label">Vacinado:</span>
                                <span class="info-value">${dog.vacinado ? '✓ Sim' : '✗ Não'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Castrado:</span>
                                <span class="info-value">${dog.castrado ? '✓ Sim' : '✗ Não'}</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">Vermifugado:</span>
                                <span class="info-value">${dog.vermifugado ? '✓ Sim' : '✗ Não'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4><i class="fas fa-align-left"></i> Descrição</h4>
                        <p>${dog.descricao || 'Sem descrição disponível.'}</p>
                    </div>
                    
                    <div class="detail-section">
                        <h4><i class="fas fa-home"></i> Sobre o Resgatador</h4>
                        <p>${dog.doador || 'Informações não disponíveis.'}</p>
                    </div>
                </div>
            </div>
            
            <div class="detail-actions">
                <button class="btn-secondary" onclick="solicitarContato('${dogId}')">
                    <i class="fas fa-phone"></i> Contatar ONG
                </button>
                <button class="btn-primary" onclick="solicitarAdocao('${dogId}')">
                    <i class="fas fa-heart"></i> Solicitar Adoção
                </button>
            </div>
        </div>
    `;

    const modal = document.getElementById('dogDetailModal');
    if (modal) {
        modal.querySelector('.modal-content').innerHTML = modalHTML;
        modal.classList.add('active');
        console.log('Modal aberto com sucesso');
    } else {
        console.error('Modal não encontrado!');
    }
}

function fecharModalDetalhesAdotante() {
    const modal = document.getElementById('dogDetailModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function toggleFavorito(dogId, button) {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const favoritos = JSON.parse(localStorage.getItem('favoritos') || '[]');
    
    const index = favoritos.findIndex(f => 
        f.dogId === dogId && f.adotanteId === usuario.id
    );
    
    if (index > -1) {
        // Remover dos favoritos
        favoritos.splice(index, 1);
        button.classList.remove('favorited');
        showToast('Removido dos favoritos', 'info');
    } else {
        // Adicionar aos favoritos
        favoritos.push({
            id: 'fav_' + Date.now(),
            dogId: dogId,
            adotanteId: usuario.id,
            data: new Date().toISOString()
        });
        button.classList.add('favorited');
        showToast('Adicionado aos favoritos!', 'success');
    }
    
    localStorage.setItem('favoritos', JSON.stringify(favoritos));
    
    // Recarregar dados
    atualizarEstatisticasAdotante(usuario);
}

function solicitarAdocao(dogId) {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dog = dogs.find(d => d.id === dogId);
    
    if (!dog) {
        showToast('Dog não encontrado.', 'error');
        return;
    }
    
    const motivo = prompt(`Por que você quer adotar ${dog.nome}? (Descreva em poucas palavras)`);
    
    if (!motivo || motivo.trim() === '') {
        showToast('Solicitação cancelada.', 'info');
        return;
    }
    
    // Adicionar solicitação ao dog (para o doador)
    const dogIndex = dogs.findIndex(d => d.id === dogId);
    if (dogIndex > -1) {
        if (!dogs[dogIndex].solicitacoes) {
            dogs[dogIndex].solicitacoes = [];
        }
        
        dogs[dogIndex].solicitacoes.push({
            id: 'sol_' + Date.now(),
            adotanteId: usuario.id,
            adotanteNome: usuario.nome,
            adotanteEmail: usuario.email,
            status: 'pendente',
            motivo: motivo,
            data: new Date().toISOString()
        });
        
        localStorage.setItem('dogs', JSON.stringify(dogs));
    }
    
    // Registrar solicitação para o adotante
    const solicitacoes = JSON.parse(localStorage.getItem('solicitacoesAdotante') || '[]');
    solicitacoes.push({
        id: 'sol_' + Date.now(),
        dogId: dogId,
        dogNome: dog.nome,
        adotanteId: usuario.id,
        divulgadorId: dog.divulgadorId,
        status: 'pendente',
        motivo: motivo,
        data: new Date().toISOString(),
        lida: false
    });
    
    localStorage.setItem('solicitacoesAdotante', JSON.stringify(solicitacoes));
    
    showToast(`Solicitação enviada para ${dog.nome}! A ONG entrará em contato.`, 'success');
    
    // Recarregar dados
    atualizarEstatisticasAdotante(usuario);
}

function solicitarContato(dogId) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dog = dogs.find(d => d.id === dogId);
    
    if (dog && dog.divulgadorNome) {
        alert(`Contate a ONG ${dog.divulgadorNome} para mais informações sobre ${dog.nome}.\n\nEmail e telefone disponíveis apenas para solicitações de adoção.`);
    } else {
        alert('Informações de contato não disponíveis para este dog.');
    }
}

// Funções de suporte
function verMinhasSolicitacoes() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const solicitacoes = JSON.parse(localStorage.getItem('solicitacoesAdotante') || '[]');
    const minhasSolicitacoes = solicitacoes.filter(s => s.adotanteId === usuario.id);
    
    if (minhasSolicitacoes.length === 0) {
        alert('Você ainda não fez nenhuma solicitação de adoção.');
        return;
    }
    
    let mensagem = 'Minhas Solicitações:\n\n';
    minhasSolicitacoes.forEach(s => {
        mensagem += `• ${s.dogNome}\n`;
        mensagem += `  Status: ${s.status === 'pendente' ? '⏳ Pendente' : 
                                  s.status === 'aprovado' ? '✅ Aprovada' : '❌ Recusada'}\n`;
        mensagem += `  Data: ${new Date(s.data).toLocaleDateString('pt-BR')}\n\n`;
    });
    
    alert(mensagem);
}

// Funções de utilidade
function showToast(message, type = 'info') {
    console.log(`Toast [${type}]:`, message);
    alert(message); // Substitua por um sistema de toast real se tiver
}

// Exportar funções para escopo global
window.verDetalhesDogAdotante = verDetalhesDogAdotante;
window.fecharModalDetalhesAdotante = fecharModalDetalhesAdotante;
window.toggleFavorito = toggleFavorito;
window.solicitarAdocao = solicitarAdocao;
window.solicitarContato = solicitarContato;
window.filtrarDogsAdotante = filtrarDogsAdotante;
window.filtrarPorStatusAdotante = filtrarPorStatusAdotante;
window.verMinhasSolicitacoes = verMinhasSolicitacoes;

console.log('Dashboard adotante carregado e pronto');