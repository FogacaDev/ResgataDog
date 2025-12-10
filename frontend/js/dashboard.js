// js/dashboard.js - Dashboard do Doador Moderno Sincronizado
document.addEventListener('DOMContentLoaded', function () {
    initDashboard();
});

function ajustarTipoUsuario(usuarioLogado, tipoDesejado) {
    if (usuarioLogado.tipo === tipoDesejado) {
        return true;
    }
    
    if (!usuarioLogado.tipo) {
        usuarioLogado.tipo = tipoDesejado;
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
        return true;
    }
    
    const tipoAtualTexto = usuarioLogado.tipo === 'doador' ? 'Doador' : 'Adotante';
    const tipoNovoTexto = tipoDesejado === 'doador' ? 'Doador' : 'Adotante';
    
    const confirmar = confirm(`Você está atualmente no modo: ${tipoAtualTexto}
    
Deseja trocar para o modo: ${tipoNovoTexto}?

Esta mudança permitirá que você:
${tipoDesejado === 'doador' ? 
    '• Cadastre cães para adoção\n• Gerencie solicitações\n• Veja estatísticas da sua ONG' : 
    '• Encontre cães para adoção\n• Salve favoritos\n• Solicite adoções'}`);
    
    if (confirmar) {
        usuarioLogado.tipo = tipoDesejado;
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
        
        setTimeout(() => {
            showToast(`Modo alterado para: ${tipoNovoTexto}`, 'success');
        }, 300);
        
        return true;
    }
    
    return false;
}

function initDashboard() {
    const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));

    if (!usuarioLogado) {
        window.location.href = 'login.html';
        return;
    }

    if (!ajustarTipoUsuario(usuarioLogado, 'doador')) {
        window.location.href = 'index.html';
        return;
    }

    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.id === usuarioLogado.id);

    if (!usuario) {
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'login.html';
        return;
    }
    
    // Inicializar estruturas se não existirem
    if (!localStorage.getItem('dogs')) {
        localStorage.setItem('dogs', JSON.stringify([]));
    }
    if (!localStorage.getItem('solicitacoesAdotante')) {
        localStorage.setItem('solicitacoesAdotante', JSON.stringify([]));
    }
    if (!localStorage.getItem('favoritos')) {
        localStorage.setItem('favoritos', JSON.stringify([]));
    }

    setupInterface(usuario);
    carregarDadosDashboard(usuario);
    setupEventListeners();
}

function setupInterface(usuario) {
    document.getElementById('userGreeting').textContent = `Olá, ${usuario.nome?.split(' ')[0] || 'Doador'}!`;

    if (usuario.nomeONG) {
        document.getElementById('ongName').textContent = usuario.nomeONG;
    } else if (usuario.ong) {
        document.getElementById('ongName').textContent = usuario.ong;
    }

    const switchBtn = document.getElementById('switchProfileBtn');
    if (switchBtn) {
        switchBtn.addEventListener('click', function () {
            alternarPerfil(usuario);
        });
    }

    const emergencyBtn = document.getElementById('emergencyBtn');
    if (emergencyBtn) {
        emergencyBtn.addEventListener('click', ativarModoEmergencia);
    }
}

function setupEventListeners() {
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

    const fabMain = document.getElementById('fabMain');
    const fabMenu = document.getElementById('fabMenu');

    if (fabMain && fabMenu) {
        fabMain.addEventListener('click', function () {
            fabMenu.classList.toggle('active');
        });

        document.addEventListener('click', function (e) {
            if (!fabMain.contains(e.target) && !fabMenu.contains(e.target)) {
                fabMenu.classList.remove('active');
            }
        });
    }

    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', function (e) {
            if (e.target === this) {
                modal.classList.remove('active');
            }
        });
    });
}

function carregarDadosDashboard(usuario) {
    atualizarEstatisticas(usuario);
    atualizarNotificacoes(usuario);
    carregarDogs(usuario);
    inicializarGraficos(usuario);
}

function atualizarEstatisticas(usuario) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);

    const totalDogs = dogsUsuario.length;
    const dogsDisponiveis = dogsUsuario.filter(d => d.status === 'disponivel').length;
    const dogsEmProcesso = dogsUsuario.filter(d => d.status === 'processo').length;
    const dogsUrgentes = dogsUsuario.filter(d => d.status === 'urgente').length;
    const adocoesConcluidas = dogsUsuario.filter(d => d.status === 'adotado').length;
    
    const solicitacoesPendentes = dogsUsuario.reduce((total, dog) =>
        total + (dog.solicitacoes?.filter(s => s.status === 'pendente').length || 0), 0);

    document.getElementById('dogsCount').textContent = totalDogs;
    document.getElementById('adocoesCount').textContent = adocoesConcluidas;
    document.getElementById('pendentesCount').textContent = solicitacoesPendentes;
    document.getElementById('avaliacaoCount').textContent = calcularAvaliacao(usuario);
    document.getElementById('totalDogsBadge').textContent = totalDogs;
    document.getElementById('solicitacoesBadge').textContent = solicitacoesPendentes;
}

function calcularAvaliacao(usuario) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);

    if (dogsUsuario.length === 0) return '4.8';

    const adocoesConcluidas = dogsUsuario.filter(d => d.status === 'adotado').length;
    const taxaAdocao = (adocoesConcluidas / dogsUsuario.length) * 100;

    let baseScore = 4.0;
    if (taxaAdocao > 50) baseScore += 0.5;
    if (taxaAdocao > 70) baseScore += 0.3;

    return (baseScore + Math.random() * 0.4 - 0.2).toFixed(1);
}

function atualizarNotificacoes(usuario) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);

    const dogsUrgentes = dogsUsuario.filter(d => d.status === 'urgente').length;
    const solicitacoesPendentes = dogsUsuario.reduce((total, dog) =>
        total + (dog.solicitacoes?.filter(s => s.status === 'pendente').length || 0), 0);

    const totalNotificacoes = dogsUrgentes + solicitacoesPendentes;

    const notificationCount = document.getElementById('notificationCount');
    if (notificationCount) {
        notificationCount.textContent = totalNotificacoes;
        notificationCount.style.display = totalNotificacoes > 0 ? 'flex' : 'none';
    }

    const notificationList = document.getElementById('notificationList');
    if (notificationList) {
        let notificationsHTML = '';

        if (dogsUrgentes > 0) {
            notificationsHTML += `
                <div class="notification-item urgent unread">
                    <i class="fas fa-exclamation-triangle"></i>
                    <div class="notification-content">
                        <p><strong>${dogsUrgentes} cão(s) precisa(m) de atenção urgente!</strong></p>
                        <span class="notification-time">Agora mesmo</span>
                    </div>
                </div>
            `;
        }

        if (solicitacoesPendentes > 0) {
            notificationsHTML += `
                <div class="notification-item unread">
                    <i class="fas fa-envelope"></i>
                    <div class="notification-content">
                        <p><strong>${solicitacoesPendentes} nova(s) solicitação(ões) de adoção</strong></p>
                        <span class="notification-time">Hoje</span>
                    </div>
                </div>
            `;
        }

        const adocoesRecentes = dogsUsuario.filter(d =>
            d.status === 'adotado' &&
            new Date(d.dataAdocao) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        ).length;

        if (adocoesRecentes > 0) {
            notificationsHTML += `
                <div class="notification-item">
                    <i class="fas fa-heart"></i>
                    <div class="notification-content">
                        <p><strong>${adocoesRecentes} adoção(ões) concluída(s) esta semana!</strong></p>
                        <span class="notification-time">Esta semana</span>
                    </div>
                </div>
            `;
        }

        if (!notificationsHTML) {
            notificationsHTML = `
                <div class="notification-item">
                    <i class="fas fa-check-circle"></i>
                    <div class="notification-content">
                        <p>Tudo em dia! Não há novas notificações.</p>
                        <span class="notification-time">Agora</span>
                    </div>
                </div>
            `;
        }

        notificationList.innerHTML = notificationsHTML;
    }
}

function carregarDogs(usuario) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);
    const dogsGrid = document.getElementById('dogsGrid');

    if (!dogsGrid) return;

    if (dogsUsuario.length === 0) {
        dogsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-dog fa-3x"></i>
                <h3>Nenhum dog cadastrado ainda</h3>
                <p>Comece cadastrando seu primeiro dog para adoção!</p>
                <button class="btn-primary" onclick="cadastrarNovoDog()">
                    <i class="fas fa-plus"></i> Cadastrar Primeiro Dog
                </button>
            </div>
        `;
        return;
    }

    let html = '';
    dogsUsuario.forEach(dog => {
        const statusClass = `status-${dog.status}`;
        const solicitacoes = dog.solicitacoes?.length || 0;
        const descricao = dog.descricao || 'Sem descrição disponível.';
        const descricaoResumida = descricao.length > 100 ? descricao.substring(0, 100) + '...' : descricao;

        html += `
            <div class="dog-card ${statusClass}" data-id="${dog.id}" data-status="${dog.status}">
                <div class="dog-card-header">
                    <span class="dog-status ${dog.status}">
                        ${dog.status === 'urgente' ? 'URGENTE 🔥' :
                dog.status === 'processo' ? 'EM PROCESSO ⏳' :
                    dog.status === 'adotado' ? 'ADOTADO ❤️' :
                        'DISPONÍVEL ✓'}
                    </span>
                    <button class="dog-menu-btn" onclick="toggleDogMenu('${dog.id}')">
                        <i class="fas fa-ellipsis-v"></i>
                    </button>
                    <div class="dog-menu" id="menu-${dog.id}">
                        <button onclick="editarDog('${dog.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button onclick="verSolicitacoesDog('${dog.id}')">
                            <i class="fas fa-envelope"></i> Solicitações (${solicitacoes})
                        </button>
                        <button onclick="marcarComoAdotado('${dog.id}')">
                            <i class="fas fa-heart"></i> Marcar como Adotado
                        </button>
                        <button onclick="alterarStatusDog('${dog.id}', 'urgente')" class="urgent">
                            <i class="fas fa-exclamation-triangle"></i> Marcar como Urgente
                        </button>
                        <button onclick="excluirDog('${dog.id}')" class="danger">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    </div>
                </div>
                
                <div class="dog-card-image">
                    <img src="${dog.foto || 'img/dog-default.jpg'}" 
                         alt="${dog.nome}" 
                         onerror="this.src='img/dog-default.jpg'"
                         onclick="verDetalhesDog('${dog.id}')">
                </div>
                
                <div class="dog-card-body">
                    <h3 class="dog-name" onclick="verDetalhesDog('${dog.id}')">${dog.nome}</h3>
                    <div class="dog-info">
                        <span class="dog-age">
                            <i class="fas fa-birthday-cake"></i> ${dog.idade || 'Idade não informada'}
                        </span>
                        <span class="dog-size">
                            <i class="fas fa-weight"></i> ${dog.porte || 'Porte não informado'}
                        </span>
                    </div>
                    <p class="dog-description">${descricaoResumida}</p>
                </div>
                
                <div class="dog-card-footer">
                    <button class="btn-view" onclick="verDetalhesDog('${dog.id}')">
                        <i class="fas fa-eye"></i> Detalhes
                    </button>
                    <button class="btn-solicitacoes" onclick="verSolicitacoesDog('${dog.id}')">
                        <i class="fas fa-envelope"></i> ${solicitacoes}
                    </button>
                </div>
            </div>
        `;
    });

    dogsGrid.innerHTML = html;
}

function toggleDogMenu(dogId) {
    const menu = document.getElementById(`menu-${dogId}`);
    const allMenus = document.querySelectorAll('.dog-menu');

    allMenus.forEach(m => {
        if (m.id !== `menu-${dogId}`) {
            m.classList.remove('active');
        }
    });

    menu.classList.toggle('active');

    const fecharMenuHandler = function (e) {
        if (!menu.contains(e.target) && !e.target.closest(`.dog-menu-btn[onclick*="${dogId}"]`)) {
            menu.classList.remove('active');
            document.removeEventListener('click', fecharMenuHandler);
        }
    };

    setTimeout(() => {
        document.addEventListener('click', fecharMenuHandler);
    }, 0);
}

function filtrarPorStatus(status) {
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.filter === status) {
            tab.classList.add('active');
        }
    });

    const dogCards = document.querySelectorAll('.dog-card');
    dogCards.forEach(card => {
        if (status === 'all' || card.dataset.status === status) {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 10);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

function filtrarDogs() {
    const searchTerm = document.getElementById('searchDogs').value.toLowerCase();
    const dogCards = document.querySelectorAll('.dog-card');

    dogCards.forEach(card => {
        const dogName = card.querySelector('.dog-name').textContent.toLowerCase();
        if (dogName.includes(searchTerm) || searchTerm === '') {
            card.style.display = 'block';
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 10);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(10px)';
            setTimeout(() => {
                card.style.display = 'none';
            }, 300);
        }
    });
}

function cadastrarNovoDog() {
    const modal = document.getElementById('dogModal');
    const form = document.getElementById('dogForm');

    form.reset();
    document.getElementById('imagePreview').innerHTML = '';

    modal.classList.add('active');

    form.onsubmit = function (e) {
        e.preventDefault();
        salvarDog();
    };
}

function salvarDog() {
    const fotoInput = document.getElementById('dogPhoto');
    const reader = new FileReader();

    const formData = {
        nome: document.getElementById('dogName').value,
        idade: document.getElementById('dogAge').value,
        porte: document.getElementById('dogSize').value,
        status: document.getElementById('dogStatus').value,
        temperamento: document.getElementById('dogTemperamento').value,
        descricao: document.getElementById('dogDescription').value,
        doador: document.getElementById('doadorDescription').value,
        vacinado: document.getElementById('dogVacinado').checked,
        castrado: document.getElementById('dogCastrado').checked,
        vermifugado: document.getElementById('dogVermifugado').checked
    };

    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));

    if (fotoInput.files.length > 0) {
        reader.onload = () => {
            salvarDogNoStorage(formData, usuario, reader.result);
        };
        reader.readAsDataURL(fotoInput.files[0]);
    } else {
        salvarDogNoStorage(formData, usuario, 'img/dog-default.jpg');
    }
}

function salvarDogNoStorage(formData, usuario, fotoBase64) {
    const novoDog = {
        id: 'dog_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
        ...formData,
        divulgadorId: usuario.id,
        divulgadorNome: usuario.nomeONG || usuario.nome || usuario.ong || 'Resgatador',
        foto: fotoBase64,
        dataCadastro: new Date().toISOString(),
        solicitacoes: [],
        visualizacoes: 0,
        favoritos: 0
    };

    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    dogs.push(novoDog);
    localStorage.setItem('dogs', JSON.stringify(dogs));

    document.getElementById('dogModal').classList.remove('active');
    showToast(`Dog "${formData.nome}" cadastrado com sucesso!`, 'success');

    setTimeout(() => {
        carregarDadosDashboard(usuario);
    }, 300);
}

function verDetalhesDog(dogId) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dog = dogs.find(d => d.id === dogId);

    if (!dog) {
        showToast('Dog não encontrado.', 'error');
        return;
    }

    const modal = document.getElementById('dogDetailModal');
    const modalContent = modal.querySelector('.modal-content');

    modalContent.innerHTML = `
        <div class="modal-header">
            <h2><i class="fas fa-dog"></i> ${dog.nome}</h2>
            <button class="modal-close" onclick="fecharModalDetalhes()">&times;</button>
        </div>
        <div class="modal-body">
            <div class="dog-detail">
                <div class="dog-detail-image">
                    <img src="${dog.foto || 'img/dog-default.jpg'}" alt="${dog.nome}">
                </div>
                <div class="dog-detail-info">
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-info-circle"></i> Status:</span>
                        <span class="info-value status-badge ${dog.status}">
                            ${dog.status === 'urgente' ? 'URGENTE 🔥' :
            dog.status === 'processo' ? 'EM PROCESSO ⏳' :
                dog.status === 'adotado' ? 'ADOTADO ❤️' :
                    'DISPONÍVEL ✓'}
                        </span>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-birthday-cake"></i> Idade:</span>
                        <span class="info-value">${dog.idade || 'Não informada'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-weight"></i> Porte:</span>
                        <span class="info-value">${dog.porte || 'Não informado'}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-calendar"></i> Cadastrado em:</span>
                        <span class="info-value">${formatarData(dog.dataCadastro)}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-eye"></i> Visualizações:</span>
                        <span class="info-value">${dog.visualizacoes || 0}</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-heart"></i> Favoritado:</span>
                        <span class="info-value">${dog.favoritos || 0} vezes</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-align-left"></i> Descrição:</span>
                        <p class="info-description">${dog.descricao || 'Sem descrição disponível.'}</p>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-user"></i> Sobre o Doador:</span>
                        <p class="info-description">${dog.doador || 'Não informado.'}</p>
                    </div>
                    <div class="info-row">
                        <span class="info-label"><i class="fas fa-heartbeat"></i> Saúde:</span>
                        <div class="health-info">
                            <span class="health-item ${dog.vacinado ? 'active' : ''}">Vacinado</span>
                            <span class="health-item ${dog.castrado ? 'active' : ''}">Castrado</span>
                            <span class="health-item ${dog.vermifugado ? 'active' : ''}">Vermifugado</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="dog-actions">
                <button class="btn-secondary" onclick="editarDog('${dog.id}')">
                    <i class="fas fa-edit"></i> Editar Dog
                </button>
                <button class="btn-primary" onclick="verSolicitacoesDog('${dog.id}')">
                    <i class="fas fa-envelope"></i> Ver Solicitações (${dog.solicitacoes?.length || 0})
                </button>
            </div>
        </div>
    `;

    modal.classList.add('active');
}

function fecharModalDetalhes() {
    document.getElementById('dogDetailModal').classList.remove('active');
}

function editarDog(dogId) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dog = dogs.find(d => d.id === dogId);

    if (!dog) {
        showToast('Dog não encontrado.', 'error');
        return;
    }

    document.getElementById('dogName').value = dog.nome;
    document.getElementById('dogAge').value = dog.idade || '';
    document.getElementById('dogSize').value = dog.porte || 'medio';
    document.getElementById('dogStatus').value = dog.status || 'disponivel';
    document.getElementById('dogDescription').value = dog.descricao || '';
    document.getElementById('dogTemperamento').value = dog.temperamento || '';
    document.getElementById('doadorDescription').value = dog.doador || '';
    document.getElementById('dogVacinado').checked = dog.vacinado || false;
    document.getElementById('dogCastrado').checked = dog.castrado || false;
    document.getElementById('dogVermifugado').checked = dog.vermifugado || false;

    const modal = document.getElementById('dogModal');
    modal.classList.add('active');

    const form = document.getElementById('dogForm');
    form.onsubmit = function (e) {
        e.preventDefault();
        atualizarDog(dogId);
    };
}

function atualizarDog(dogId) {
    const formData = {
        nome: document.getElementById('dogName').value,
        idade: document.getElementById('dogAge').value,
        porte: document.getElementById('dogSize').value,
        status: document.getElementById('dogStatus').value,
        descricao: document.getElementById('dogDescription').value,
        temperamento: document.getElementById('dogTemperamento').value,
        doador: document.getElementById('doadorDescription').value,
        vacinado: document.getElementById('dogVacinado').checked,
        castrado: document.getElementById('dogCastrado').checked,
        vermifugado: document.getElementById('dogVermifugado').checked
    };

    if (!formData.nome.trim()) {
        showToast('Por favor, informe o nome do dog.', 'error');
        return;
    }

    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogIndex = dogs.findIndex(d => d.id === dogId);

    if (dogIndex !== -1) {
        dogs[dogIndex] = {
            ...dogs[dogIndex],
            ...formData
        };

        localStorage.setItem('dogs', JSON.stringify(dogs));

        document.getElementById('dogModal').classList.remove('active');

        showToast(`Dog "${formData.nome}" atualizado com sucesso!`, 'success');

        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        setTimeout(() => {
            carregarDogs(usuario);
            atualizarEstatisticas(usuario);
        }, 500);
    }
}

function marcarComoAdotado(dogId) {
    if (!confirm('Tem certeza que deseja marcar este dog como adotado?')) {
        return;
    }

    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogIndex = dogs.findIndex(d => d.id === dogId);

    if (dogIndex !== -1) {
        dogs[dogIndex].status = 'adotado';
        dogs[dogIndex].dataAdocao = new Date().toISOString();

        localStorage.setItem('dogs', JSON.stringify(dogs));

        showToast('Dog marcado como adotado! Parabéns! 🎉', 'success');

        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        setTimeout(() => {
            carregarDogs(usuario);
            atualizarEstatisticas(usuario);
            atualizarNotificacoes(usuario);
        }, 500);
    }
}

function alterarStatusDog(dogId, novoStatus) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogIndex = dogs.findIndex(d => d.id === dogId);

    if (dogIndex !== -1) {
        dogs[dogIndex].status = novoStatus;

        localStorage.setItem('dogs', JSON.stringify(dogs));

        const statusTexto = {
            'urgente': 'urgente',
            'disponivel': 'disponível',
            'processo': 'em processo'
        }[novoStatus];

        showToast(`Status alterado para ${statusTexto}!`, 'success');

        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        setTimeout(() => {
            carregarDogs(usuario);
            atualizarEstatisticas(usuario);
            atualizarNotificacoes(usuario);
        }, 500);
    }
}

function excluirDog(dogId) {
    if (!confirm('Tem certeza que deseja excluir este dog? Esta ação não pode ser desfeita.')) {
        return;
    }

    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogIndex = dogs.findIndex(d => d.id === dogId);

    if (dogIndex !== -1) {
        const dogNome = dogs[dogIndex].nome;
        dogs.splice(dogIndex, 1);
        localStorage.setItem('dogs', JSON.stringify(dogs));

        showToast(`Dog "${dogNome}" excluído com sucesso!`, 'success');

        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        setTimeout(() => {
            carregarDogs(usuario);
            atualizarEstatisticas(usuario);
        }, 500);
    }
}

function verSolicitacoesDog(dogId) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dog = dogs.find(d => d.id === dogId);

    if (!dog) {
        showToast('Dog não encontrado.', 'error');
        return;
    }

    const solicitacoes = dog.solicitacoes || [];

    if (solicitacoes.length === 0) {
        alert(`O dog "${dog.nome}" ainda não recebeu solicitações de adoção.`);
        return;
    }

    let mensagem = `Solicitações para ${dog.nome}:\n\n`;
    solicitacoes.forEach((solicitacao, index) => {
        const statusIcon = solicitacao.status === 'pendente' ? '⏳' :
                         solicitacao.status === 'aprovado' ? '✅' : '❌';
        
        mensagem += `${index + 1}. ${solicitacao.adotanteNome} (${solicitacao.adotanteEmail})\n`;
        mensagem += `   Status: ${statusIcon} ${solicitacao.status}\n`;
        mensagem += `   Motivo: ${solicitacao.motivo || 'Não informado'}\n`;
        mensagem += `   Data: ${formatarData(solicitacao.data)}\n\n`;
    });

    mensagem += '\nAções disponíveis:\n';
    mensagem += '1. Aprovar solicitação\n';
    mensagem += '2. Recusar solicitação\n';
    mensagem += '3. Entrar em contato\n\n';
    
    const acao = prompt(mensagem + 'Digite o número da ação desejada (1-3) ou "cancelar" para sair:');
    
    if (acao === '1') {
        const numero = prompt('Digite o número da solicitação que deseja aprovar:');
        if (numero && !isNaN(numero)) {
            const indice = parseInt(numero) - 1;
            if (indice >= 0 && indice < solicitacoes.length) {
                aprovarSolicitacao(dogId, indice);
            }
        }
    } else if (acao === '2') {
        const numero = prompt('Digite o número da solicitação que deseja recusar:');
        if (numero && !isNaN(numero)) {
            const indice = parseInt(numero) - 1;
            if (indice >= 0 && indice < solicitacoes.length) {
                recusarSolicitacao(dogId, indice);
            }
        }
    } else if (acao === '3') {
        const numero = prompt('Digite o número da solicitação para obter contato:');
        if (numero && !isNaN(numero)) {
            const indice = parseInt(numero) - 1;
            if (indice >= 0 && indice < solicitacoes.length) {
                const solicitacao = solicitacoes[indice];
                alert(`Contato do adotante:\n\nNome: ${solicitacao.adotanteNome}\nEmail: ${solicitacao.adotanteEmail}\n\nEntre em contato para combinar os detalhes da adoção!`);
            }
        }
    }
}

function aprovarSolicitacao(dogId, indiceSolicitacao) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogIndex = dogs.findIndex(d => d.id === dogId);
    
    if (dogIndex > -1 && dogs[dogIndex].solicitacoes && dogs[dogIndex].solicitacoes[indiceSolicitacao]) {
        dogs[dogIndex].solicitacoes[indiceSolicitacao].status = 'aprovado';
        localStorage.setItem('dogs', JSON.stringify(dogs));
        
        // Atualizar também na lista do adotante
        const solicitacoesAdotante = JSON.parse(localStorage.getItem('solicitacoesAdotante') || '[]');
        const solicitacaoId = dogs[dogIndex].solicitacoes[indiceSolicitacao].id;
        const solicitacaoIndex = solicitacoesAdotante.findIndex(s => s.id === solicitacaoId);
        
        if (solicitacaoIndex > -1) {
            solicitacoesAdotante[solicitacaoIndex].status = 'aprovado';
            localStorage.setItem('solicitacoesAdotante', JSON.stringify(solicitacoesAdotante));
        }
        
        showToast('Solicitação aprovada com sucesso!', 'success');
        
        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        setTimeout(() => {
            carregarDogs(usuario);
            atualizarEstatisticas(usuario);
            atualizarNotificacoes(usuario);
        }, 500);
    }
}

function recusarSolicitacao(dogId, indiceSolicitacao) {
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogIndex = dogs.findIndex(d => d.id === dogId);
    
    if (dogIndex > -1 && dogs[dogIndex].solicitacoes && dogs[dogIndex].solicitacoes[indiceSolicitacao]) {
        dogs[dogIndex].solicitacoes[indiceSolicitacao].status = 'recusado';
        localStorage.setItem('dogs', JSON.stringify(dogs));
        
        // Atualizar também na lista do adotante
        const solicitacoesAdotante = JSON.parse(localStorage.getItem('solicitacoesAdotante') || '[]');
        const solicitacaoId = dogs[dogIndex].solicitacoes[indiceSolicitacao].id;
        const solicitacaoIndex = solicitacoesAdotante.findIndex(s => s.id === solicitacaoId);
        
        if (solicitacaoIndex > -1) {
            solicitacoesAdotante[solicitacaoIndex].status = 'recusado';
            localStorage.setItem('solicitacoesAdotante', JSON.stringify(solicitacoesAdotante));
        }
        
        showToast('Solicitação recusada.', 'info');
        
        const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
        setTimeout(() => {
            carregarDogs(usuario);
            atualizarEstatisticas(usuario);
            atualizarNotificacoes(usuario);
        }, 500);
    }
}

function verSolicitacoes() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);

    let totalSolicitacoes = 0;
    let mensagem = 'Solicitações de adoção:\n\n';

    dogsUsuario.forEach(dog => {
        const solicitacoes = dog.solicitacoes || [];
        if (solicitacoes.length > 0) {
            totalSolicitacoes += solicitacoes.length;
            mensagem += `${dog.nome}:\n`;
            solicitacoes.forEach(s => {
                const statusIcon = s.status === 'pendente' ? '⏳' :
                                 s.status === 'aprovado' ? '✅' : '❌';
                mensagem += `  • ${s.adotanteNome} ${statusIcon} ${s.status}\n`;
            });
            mensagem += '\n';
        }
    });

    if (totalSolicitacoes === 0) {
        mensagem = 'Você ainda não recebeu solicitações de adoção.';
    }

    alert(mensagem);
}

function inicializarGraficos(usuario) {
    const ctx1 = document.getElementById('statusChart');
    if (ctx1) {
        const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
        const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);

        const disponiveis = dogsUsuario.filter(d => d.status === 'disponivel').length;
        const processo = dogsUsuario.filter(d => d.status === 'processo').length;
        const urgentes = dogsUsuario.filter(d => d.status === 'urgente').length;
        const adotados = dogsUsuario.filter(d => d.status === 'adotado').length;

        new Chart(ctx1, {
            type: 'doughnut',
            data: {
                labels: ['Disponíveis', 'Em Processo', 'Urgentes', 'Adotados'],
                datasets: [{
                    data: [disponiveis, processo, urgentes, adotados],
                    backgroundColor: [
                        'rgba(76, 201, 240, 0.8)',
                        'rgba(248, 150, 30, 0.8)',
                        'rgba(249, 65, 68, 0.8)',
                        'rgba(156, 39, 176, 0.8)'
                    ],
                    borderColor: [
                        '#4cc9f0',
                        '#f8961e',
                        '#f94144',
                        '#9c27b0'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const label = context.label || '';
                                const value = context.parsed;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '65%'
            }
        });
    }

    const ctx2 = document.getElementById('adoptionsChart');
    if (ctx2) {
        const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
        const adocoes = [3, 5, 4, 7, 6, 8];

        new Chart(ctx2, {
            type: 'line',
            data: {
                labels: meses,
                datasets: [{
                    label: 'Adoções',
                    data: adocoes,
                    borderColor: '#4cc9f0',
                    backgroundColor: 'rgba(76, 201, 240, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#4cc9f0',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 2
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'nearest'
                }
            }
        });
    }
}

function ativarModoEmergencia() {
    const modoEmergencia = document.body.classList.toggle('modo-emergencia');

    if (modoEmergencia) {
        showToast('Modo emergência ativado! Todos os dogs urgentes serão destacados.', 'warning');
        document.title = '🚨 EMERGÊNCIA - Dashboard Doador';
    } else {
        showToast('Modo emergência desativado.', 'info');
        document.title = 'Dashboard Doador - ResgataDog';
    }
}

function gerarRelatorio() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    const dogs = JSON.parse(localStorage.getItem('dogs') || '[]');
    const dogsUsuario = dogs.filter(dog => dog.divulgadorId === usuario.id);

    const totalDogs = dogsUsuario.length;
    const adocoesConcluidas = dogsUsuario.filter(d => d.status === 'adotado').length;
    const taxaAdocao = totalDogs > 0 ? ((adocoesConcluidas / totalDogs) * 100).toFixed(1) : 0;

    let relatorio = `RELATÓRIO DOADOR - ${usuario.nomeONG || usuario.nome || 'Resgatador'}\n`;
    relatorio += `Data: ${new Date().toLocaleDateString('pt-BR')}\n`;
    relatorio += `Hora: ${new Date().toLocaleTimeString('pt-BR')}\n`;
    relatorio += '='.repeat(50) + '\n\n';
    relatorio += `Total de Dogs: ${totalDogs}\n`;
    relatorio += `Adoções Concluídas: ${adocoesConcluidas}\n`;
    relatorio += `Taxa de Adoção: ${taxaAdocao}%\n\n`;

    relatorio += 'Dogs por Status:\n';
    relatorio += `  • Disponíveis: ${dogsUsuario.filter(d => d.status === 'disponivel').length}\n`;
    relatorio += `  • Em Processo: ${dogsUsuario.filter(d => d.status === 'processo').length}\n`;
    relatorio += `  • Urgentes: ${dogsUsuario.filter(d => d.status === 'urgente').length}\n`;
    relatorio += `  • Adotados: ${adocoesConcluidas}\n\n`;

    const topVisualizados = [...dogsUsuario]
        .sort((a, b) => (b.visualizacoes || 0) - (a.visualizacoes || 0))
        .slice(0, 5);

    if (topVisualizados.length > 0) {
        relatorio += 'Top 5 Dogs Mais Visualizados:\n';
        topVisualizados.forEach((dog, index) => {
            relatorio += `  ${index + 1}. ${dog.nome} - ${dog.visualizacoes || 0} visualizações\n`;
        });
    }

    const blob = new Blob([relatorio], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_${usuario.nomeONG || 'doador'}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Relatório gerado com sucesso!', 'success');
}

function agendarVisita() {
    const data = prompt('Para quando gostaria de agendar a visita? (DD/MM/AAAA)');
    if (data) {
        const horario = prompt('Qual horário? (HH:MM)');
        if (horario) {
            showToast(`Visita agendada para ${data} às ${horario}!`, 'success');
        }
    }
}

function criarCampanha() {
    const titulo = prompt('Título da campanha:');
    if (titulo) {
        const descricao = prompt('Descrição da campanha:');
        if (descricao) {
            showToast(`Campanha "${titulo}" criada com sucesso!`, 'success');
        }
    }
}

function alternarPerfil(usuario) {
    if (confirm('Deseja realmente trocar para o modo Adotante?')) {
        const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));
        usuarioLogado.tipo = 'adotante';
        localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
        window.location.href = 'adotante.html';
    }
}

function logout() {
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'index.html';
    }
}

function abrirMeusDados() {
    const usuario = JSON.parse(localStorage.getItem('usuarioLogado'));
    let mensagem = `Meus Dados:\n\n`;
    mensagem += `Nome: ${usuario.nome}\n`;
    mensagem += `Email: ${usuario.email}\n`;
    if (usuario.nomeONG) mensagem += `ONG: ${usuario.nomeONG}\n`;
    if (usuario.ong) mensagem += `ONG: ${usuario.ong}\n`;
    if (usuario.endereco) mensagem += `Endereço: ${usuario.endereco}\n`;
    if (usuario.telefone) mensagem += `Telefone: ${usuario.telefone}\n`;

    alert(mensagem);
}

function abrirConfiguracoes() {
    alert('Configurações - Em desenvolvimento...');
}

function abrirRelatorios() {
    gerarRelatorio();
}

function abrirChatSuporte() {
    alert('Chat de suporte - Em desenvolvimento...');
}

function marcarTodasLidas() {
    const notificationCount = document.getElementById('notificationCount');
    if (notificationCount) {
        notificationCount.style.display = 'none';
        notificationCount.textContent = '0';
    }

    document.querySelectorAll('.notification-item.unread').forEach(item => {
        item.classList.remove('unread');
    });

    showToast('Todas as notificações marcadas como lidas.', 'success');
}

function verTodasNotificacoes() {
    alert('Histórico completo de notificações - Em desenvolvimento...');
}

function formatarData(dataString) {
    if (!dataString) return 'Data não disponível';

    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icon = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    }[type] || 'info-circle';

    toast.innerHTML = `
        <i class="fas fa-${icon}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }, 3000);
}

// Adicionar estilo para modo emergência
document.addEventListener('DOMContentLoaded', function () {
    const style = document.createElement('style');
    style.textContent = `
        .modo-emergencia .dog-status.urgente {
            animation: emergencyBlink 0.5s infinite alternate;
            font-weight: 900;
        }
        
        @keyframes emergencyBlink {
            from { background-color: #f94144; color: white; }
            to { background-color: #ff6b6b; color: white; }
        }
        
        .modo-emergencia .dog-card.status-urgente {
            border: 3px solid #f94144;
            box-shadow: 0 0 20px rgba(249, 65, 68, 0.5);
        }
    `;
    document.head.appendChild(style);
});

// Exportar funções para escopo global
window.cadastrarNovoDog = cadastrarNovoDog;
window.verSolicitacoes = verSolicitacoes;
window.gerarRelatorio = gerarRelatorio;
window.agendarVisita = agendarVisita;
window.criarCampanha = criarCampanha;
window.filtrarDogs = filtrarDogs;
window.filtrarPorStatus = filtrarPorStatus;
window.toggleDogMenu = toggleDogMenu;
window.verDetalhesDog = verDetalhesDog;
window.editarDog = editarDog;
window.verSolicitacoesDog = verSolicitacoesDog;
window.marcarComoAdotado = marcarComoAdotado;
window.alterarStatusDog = alterarStatusDog;
window.excluirDog = excluirDog;
window.fecharModalDetalhes = fecharModalDetalhes;
window.abrirMeusDados = abrirMeusDados;
window.abrirConfiguracoes = abrirConfiguracoes;
window.abrirRelatorios = abrirRelatorios;
window.abrirChatSuporte = abrirChatSuporte;
window.ativarModoEmergencia = ativarModoEmergencia;
window.marcarTodasLidas = marcarTodasLidas;
window.verTodasNotificacoes = verTodasNotificacoes;
window.logout = logout;
window.trocarParaAdotante = alternarPerfil;