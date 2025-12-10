// js/index.js - Preparado para banco de dados futuro
let renderizando = false;


document.addEventListener('DOMContentLoaded', function () {

    // Se ainda não existe banco local, criar dogs iniciais
    if (!localStorage.getItem('dogs')) {
        inicializarDogsMock();
    }

    requestAnimationFrame(() => {
        carregarTodosDogs();
    });
});

function inicializarDogsMock() {
    const dogs = [
        {
            nome: "Luna",
            idade: "2 anos",
            porte: "Médio",
            descricao: "Muito dócil, ama brincar e gosta de crianças.",
            foto: "img/luna.jpg"
        },
        {
            nome: "Thor",
            idade: "1 ano",
            porte: "Grande",
            descricao: "Energia pura! Ideal para famílias ativas.",
            foto: "img/thor.jpg"
        },
        {
            nome: "Rex",
            idade: "5 anos",
            porte: "Pequeno",
            descricao: "Calmo, ótimo para apartamento e muito carinhoso.",
            foto: "img/rex.jpg"
        }
    ];

    localStorage.setItem('dogs', JSON.stringify(dogs));
}

function carregarTodosDogs() {

    const dogsLocal = JSON.parse(localStorage.getItem('dogs') || '[]');

    const container = document.querySelector('.dogs-container');
    container.innerHTML = '';

    if (dogsLocal.length > 0) {
        renderizarDogs(container, dogsLocal);
    } else {
        container.innerHTML = `
            <div class="no-dogs-message">
                <p>Nenhum dog disponível no momento 😢</p>
            </div>
        `;
    }
}

function renderizarDogs(container, dogs) {
    dogs.forEach(dog => {
        const card = document.createElement('div');
        card.className = 'dog-card';

        const descricaoCurta = dog.descricao.length > 80
            ? dog.descricao.substring(0, 80) + "..."
            : dog.descricao;

        card.innerHTML = `
            <img src="${dog.foto}" onerror="this.src='img/dog-default.jpg'">
            <h3>${dog.nome}</h3>
            <p><strong>Idade:</strong> ${dog.idade}</p>
            <p><strong>Porte:</strong> ${dog.porte}</p>
            <p>${descricaoCurta}</p>
            <button onclick="location.href='login.html'">Quero Adotar</button>
        `;

        container.appendChild(card);
    });
}


// Função auxiliar para futura integração com API
async function carregarDogsAPI() {
    try {
        // Futuramente: const response = await fetch('/api/dogs');
        // return await response.json();
        return []; // Retorno vazio por enquanto
    } catch (error) {
        console.error('Erro ao carregar dogs da API:', error);
        return [];
    }
}