// js/shared-functions.js - Funções compartilhadas entre adotante e doador

// Função AJUSTAR TIPO DE USUÁRIO (compartilhada)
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

// Função SHOW TOAST (compartilhada)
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

// Função LOGOUT (compartilhada)
function logout() {
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'index.html';
    }
}

// Função PREVIEW IMAGE (compartilhada)
function previewImage(event) {
    const preview = document.getElementById('imagePreview');
    const file = event.target.files[0];

    if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
            preview.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button onclick="removerImagem()">&times;</button>
            `;
        }
        reader.readAsDataURL(file);
    }
}

// Função REMOVER IMAGEM (compartilhada)
function removerImagem() {
    document.getElementById('imagePreview').innerHTML = '';
    document.getElementById('dogPhoto').value = '';
}

// Exportar funções compartilhadas para escopo global
window.ajustarTipoUsuario = ajustarTipoUsuario;
window.showToast = showToast;
window.logout = logout;
window.previewImage = previewImage;
window.removerImagem = removerImagem;