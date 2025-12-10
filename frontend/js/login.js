// Adicionar feedback visual no login
function login() {
    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('senha').value;
    const tipoUsuario = document.getElementById('tipoUsuario').value;
    
    // Validação básica
    if (!email || !senha) {
        alert('Por favor, preencha todos os campos');
        return;
    }
    
    // Feedback visual antes da requisição
    const btn = document.querySelector('.login-btn');
    const originalText = btn.textContent;
    
    btn.textContent = 'Entrando...';
    btn.disabled = true;
    btn.style.opacity = '0.8';
    
    // Simulação de requisição (substituir pelo fetch real)
    setTimeout(() => {
        // Buscar usuários no localStorage
        const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
        
        // Procurar usuário com email e senha correspondentes
        const usuarioEncontrado = usuarios.find(u => 
            u.email === email && u.senha === senha
        );
        
        if (usuarioEncontrado) {
            // Login bem-sucedido
            const usuarioLogado = {
                id: usuarioEncontrado.id,
                nome: usuarioEncontrado.nome,
                email: usuarioEncontrado.email,
                tipo: usuarioEncontrado.tipo,
                nomeONG: usuarioEncontrado.nomeONG || null,
                endereco: usuarioEncontrado.endereco || null
            };
            
            localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
            
            // Feedback visual de sucesso
            btn.textContent = '✅ Login realizado!';
            btn.style.background = 'linear-gradient(135deg, var(--success) 0%, #06D6A0 100%)';
            
            // Redirecionar após breve delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);
            
        } else {
            // Login falhou
            btn.textContent = '❌ Login falhou';
            btn.style.background = 'linear-gradient(135deg, var(--error) 0%, #EF476F 100%)';
            
            // Restaurar botão após 2 segundos
            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
                btn.style.opacity = '1';
                btn.style.background = 'linear-gradient(135deg, var(--primary) 0%, #FF8E8E 100%)';
                
                // Mostrar mensagem de erro
                const errorDiv = document.createElement('div');
                errorDiv.className = 'login-error';
                errorDiv.textContent = 'E-mail ou senha incorretos';
                errorDiv.style.color = 'var(--error)';
                errorDiv.style.textAlign = 'center';
                errorDiv.style.marginTop = '1rem';
                errorDiv.style.padding = '0.8rem';
                errorDiv.style.background = 'rgba(239, 71, 111, 0.1)';
                errorDiv.style.borderRadius = '8px';
                
                // Remover erro anterior se existir
                const erroAnterior = document.querySelector('.login-error');
                if (erroAnterior) erroAnterior.remove();
                
                document.querySelector('.login-box').appendChild(errorDiv);
            }, 2000);
        }
    }, 1500);
}

function abrirCadastro() {
    // Adicionar animação de transição
    const box = document.querySelector('.login-box');
    box.style.animation = 'slideOut 0.5s ease forwards';
    
    setTimeout(() => {
        // Redirecionar para página de cadastro
        window.location.href = 'cadastro.html';
    }, 500);
}

// Adicionar animação CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-30px);
        }
    }
    
    /* Animação de shake para erro */
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
    
    .shake {
        animation: shake 0.5s ease-in-out;
    }
`;
document.head.appendChild(style);

// Adicionar validação em tempo real
document.addEventListener('DOMContentLoaded', function() {
    const emailInput = document.getElementById('email');
    const senhaInput = document.getElementById('senha');
    const loginBtn = document.querySelector('.login-btn');
    
    // Verificar se campos estão preenchidos
    function verificarCampos() {
        if (emailInput.value.trim() && senhaInput.value) {
            loginBtn.disabled = false;
            loginBtn.style.opacity = '1';
        } else {
            loginBtn.disabled = true;
            loginBtn.style.opacity = '0.6';
        }
    }
    
    emailInput.addEventListener('input', verificarCampos);
    senhaInput.addEventListener('input', verificarCampos);
    
    // Permitir login com Enter
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            login();
        }
    });
    
    // Verificar inicial
    verificarCampos();
});