// Mensagens de suporte
const supportMessages = {
    antestes: {
        title: "Antes das Provas",
        message: "Querida Yasmin,\n\nVocê se preparou para este momento com dedicação e esforço. Confie no seu conhecimento e na sua capacidade. Você é mais forte do que imagina e está pronta para este desafio.\n\nLembre-se que eu acredito em você, não importa o resultado. O importante é que você deu o seu melhor.\n\nCom todo o meu amor,\nSeu namorado"
    },
    cansaco: {
        title: "Quando estiver cansada",
        message: "Minha querida Yasmin,\n\nSeu cansaço é compreensível e totalmente válido. Você está se dedicando muito e isso é admirável.\n\nLembre-se de que está tudo bem fazer uma pausa quando precisar. Seu bem-estar é o mais importante. Descanse um pouco, tome um chá, respire fundo. Você merece esse cuidado.\n\nEstou aqui para o que precisar.\n\nCom carinho,\nSeu namorado"
    },
    duvida: {
        title: "Quando duvidar do seu potencial",
        message: "Minha amada Yasmin,\n\nVocê é mais capaz do que imagina. Cada desafio que enfrentou até agora só provou sua força e resiliência.\n\nNão deixe que a dúvida ofusque todo o seu brilho. Você é inteligente, dedicada e merece todo o sucesso do mundo.\n\nAcredite em você como eu acredito.\n\nCom todo o meu amor,\nSeu namorado"
    },
    amor: {
        title: "Só pra lembrar que eu te amo",
        message: "Minha querida Yasmin,\n\nEm meio a tantos compromissos e estudos, quero que você saiba o quanto é amada.\n\nVocê ilumina meus dias com seu sorriso e me inspira com sua determinação. Sou a pessoa mais sortuda do mundo por ter você ao meu lado.\n\nNão importa o que aconteça, estarei aqui para te apoiar e amar incondicionalmente.\n\nPara sempre seu,\nSeu namorado"
    }
};

// Temporizador "Juntos desde" no cabeçalho
function initLoveTimer() {
    try {
        const el = document.getElementById('love-timer');
        if (!el) return;
        // Evitar múltiplos intervalos
        if (window.__loveTimerInterval) {
            clearInterval(window.__loveTimerInterval);
            window.__loveTimerInterval = null;
        }
        // Data de início: 25/08/2025 (mês é 0-indexado)
        const startDate = new Date(2025, 7, 25, 0, 0, 0);
        const pad = (n) => String(n).padStart(2, '0');
        const render = () => {
            const now = new Date();
            let diff = Math.max(0, now - startDate);
            const seconds = Math.floor(diff / 1000) % 60;
            const minutes = Math.floor(diff / (1000 * 60)) % 60;
            const hours = Math.floor(diff / (1000 * 60 * 60)) % 24;
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            el.textContent = `• ${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
        };
        render();
        window.__loveTimerInterval = setInterval(render, 1000);
    } catch (e) {
        console.warn('Falha ao iniciar temporizador do cabeçalho:', e);
    }
}

// Variáveis globais
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let currentEventId = null;
let currentTab = 'flashcards';
let isStudyMode = false;
let flashcards = [];
let events = [];
let currentCardIndex = 0;
let isFlipped = false;
let memoryGame = {
    cards: [],
    flippedCards: [],
    matchedPairs: 0,
    moves: 0,
    canFlip: true
};

// Função para inicializar as abas
function initTabs() {
    console.log('Iniciando initTabs...');
    const tabButtons = document.querySelectorAll('.tab-button');
    console.log('Botões de abas encontrados:', tabButtons.length);
    
    // Primeiro, configure os event listeners sem clicar em nada
    tabButtons.forEach((button) => {
        // Remover event listeners existentes para evitar duplicação
        const newButton = button.cloneNode(true);
        button.parentNode.replaceChild(newButton, button);
        
        newButton.addEventListener('click', function(e) {
            // Prevenir comportamento padrão e propagação
            e.preventDefault();
            e.stopPropagation();
            
            // Verificar se o elemento ainda está no DOM
            if (!document.body.contains(this)) {
                console.error('ERRO: O botão não está mais no DOM!');
                return;
            }
            
            // Obter o alvo da aba
            const targetTab = this.getAttribute('data-tab');
            if (!targetTab) {
                console.error('Botão de aba sem atributo data-tab:', this);
                return;
            }
            
            // Ativar a aba
            activateTab(targetTab);
        });
    });
    
    // Função para ativar uma aba específica
    function activateTab(tabId) {
        console.log('Ativando aba:', tabId);
        
        try {
            // Desativar todas as abas
            document.querySelectorAll('.tab-button').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Esconder todos os painéis
            document.querySelectorAll('.tab-pane').forEach(pane => {
                pane.classList.remove('active');
                pane.style.display = 'none';
            });
            
            // Ativar o botão da aba
            const activeButton = document.querySelector(`.tab-button[data-tab="${tabId}"]`);
            if (activeButton) {
                activeButton.classList.add('active');
            } else {
                console.error('Botão de aba não encontrado para:', tabId);
            }
            
            // Mostrar o painel correspondente
            const targetPane = document.getElementById(tabId);
            if (targetPane) {
                targetPane.classList.add('active');
                targetPane.style.display = 'block';
                console.log('Painel ativado:', tabId);
            } else {
                console.error('Painel não encontrado para a aba:', tabId);
            }
            
            // Atualizar a aba atual
            currentTab = tabId;
            
        } catch (error) {
            console.error('Erro ao ativar a aba:', tabId, error);
        }
    }
    
    // Ativar a primeira aba por padrão, mas apenas se não houver uma aba ativa
    if (!document.querySelector('.tab-button.active') && tabButtons.length > 0) {
        const firstTab = tabButtons[0].getAttribute('data-tab');
        if (firstTab) {
            console.log('Ativando primeira aba por padrão:', firstTab);
            activateTab(firstTab);
        }
    }
}

// Oculta o indicador de carregamento e libera animações
function hideLoadingIndicator(force = false) {
    try {
        // Remover classe que pausa animações
        document.documentElement.classList.remove('js-loading');
        const loadingEl = document.getElementById('loading-indicator');
        if (!loadingEl) return;
        // Se já estiver oculto, não fazer nada
        const style = window.getComputedStyle(loadingEl);
        if (style.display === 'none' || style.opacity === '0') return;
        // Aplicar fade-out
        loadingEl.style.transition = 'opacity 300ms ease';
        loadingEl.style.opacity = '0';
        // Desabilitar interação imediatamente
        loadingEl.style.pointerEvents = 'none';
        setTimeout(() => {
            try {
                loadingEl.remove();
            } catch (e) {
                // Fallback
                loadingEl.style.display = 'none';
            }
        }, 350);
    } catch (e) {
        console.warn('Falha ao ocultar indicador de carregamento:', e);
    }
}

// Função para salvar anotações
function saveNotes() {
    const notesContent = document.getElementById('notes-content');
    const statusElement = document.getElementById('notes-status');
    const datePicker = document.getElementById('notes-date');
    
    // Obter a data selecionada ou usar a data atual
    const selectedDate = datePicker.value || new Date().toISOString().split('T')[0];
    
    // Carregar anotações existentes
    const allNotes = JSON.parse(localStorage.getItem('notes') || '{}');
    
    // Atualizar anotações para a data selecionada
    allNotes[selectedDate] = notesContent.innerHTML;
    
    // Salvar de volta no localStorage
    localStorage.setItem('notes', JSON.stringify(allNotes));
    
    // Mostrar mensagem de sucesso
    statusElement.textContent = 'Anotações salvas com sucesso!';
    statusElement.style.color = '#28a745';
    
    // Esconder a mensagem após 3 segundos
    setTimeout(() => {
        statusElement.textContent = '';
    }, 3000);
}

// Funções dos Flashcards
function initFlashcards() {
    console.log('=== INICIANDO INICIALIZAÇÃO DE FLASHCARDS ===');
    console.log('Variáveis globais:', { 
        currentTab, 
        isStudyMode, 
        flashcardsLength: flashcards.length,
        eventsLength: events.length
    });
    
    // Verificar se os elementos críticos existem
    const criticalElements = {
        'newCardBtn': document.getElementById('new-card-btn'),
        'saveCardBtn': document.getElementById('save-card'),
        'cancelCardBtn': document.getElementById('cancel-card'),
        'studyModeBtn': document.getElementById('study-mode-btn'),
        'memoryGameBtn': document.getElementById('memory-game-btn'),
        'shuffleCardsBtn': document.getElementById('shuffle-cards')
    };
    
    console.log('Elementos críticos encontrados:', Object.entries(criticalElements).reduce((acc, [key, el]) => {
        acc[key] = el ? 'ENCONTRADO' : 'NÃO ENCONTRADO';
        return acc;
    }, {}));
    
    // Carregar flashcards salvos
    console.log('Carregando flashcards salvos...');
    try {
        loadFlashcards();
        console.log('Flashcards carregados com sucesso');
    } catch (error) {
        console.error('Erro ao carregar flashcards:', error);
    }
    
    console.log('=== CONFIGURANDO EVENT LISTENERS ===');
    
    // Novo Card
    console.log('=== CONFIGURANDO BOTÃO NOVO CARD ===');
    const newCardBtn = criticalElements.newCardBtn;
    
    if (newCardBtn) {
        // Remover event listeners existentes
        const newBtn = newCardBtn.cloneNode(true);
        newCardBtn.parentNode.replaceChild(newBtn, newCardBtn);
        
        console.log('Adicionando event listener ao botão Novo Card...');
        newBtn.addEventListener('click', function(e) {
            console.log('=== BOTÃO NOVO CARD CLICADO ===');
            console.log('Evento:', e);
            console.log('Elemento:', this);
            console.log('Estilo display:', window.getComputedStyle(this).display);
            console.log('Estilo visibility:', window.getComputedStyle(this).visibility);
            console.log('Estilo opacity:', window.getComputedStyle(this).opacity);
            
            e.preventDefault();
            e.stopPropagation();
            
            console.log('Chamando showFlashcardForm...');
            try {
                showFlashcardForm();
                console.log('showFlashcardForm concluído com sucesso');
            } catch (error) {
                console.error('ERRO em showFlashcardForm:', error);
            }
        }, true); // Usando captura para pegar o evento mais cedo
        
        // Adicionar estilo para feedback visual
        newBtn.style.transition = 'all 0.2s ease';
        newBtn.addEventListener('mousedown', () => newBtn.style.transform = 'scale(0.95)');
        newBtn.addEventListener('mouseup', () => newBtn.style.transform = '');
        newBtn.addEventListener('mouseleave', () => newBtn.style.transform = '');
        
        console.log('Event listener adicionado ao botão Novo Card');
    } else {
        console.error('ERRO: Botão Novo Card não encontrado!');
        // Tentar novamente após um curto atraso
        setTimeout(() => {
            const retryBtn = document.getElementById('new-card-btn');
            console.log('Tentando novamente encontrar o botão Novo Card...', retryBtn);
            if (retryBtn) {
                console.log('Botão encontrado na segunda tentativa, reiniciando flashcards...');
                initFlashcards();
            }
        }, 500);
    }
    
    // Outros listeners
    const saveCardBtn = document.getElementById('save-card');
    const cancelCardBtn = document.getElementById('cancel-card');
    const studyModeBtn = document.getElementById('study-mode-btn');
    const memoryGameBtn = document.getElementById('memory-game-btn');
    const exitStudyBtn = document.getElementById('exit-study');
    const flipCardBtn = document.getElementById('flip-card');
    const nextCardBtn = document.getElementById('next-card');
    const prevCardBtn = document.getElementById('prev-card');
    const shuffleCardsBtn = document.getElementById('shuffle-cards');
    const exitMemoryGameBtn = document.getElementById('exit-memory-game');
    const restartMemoryGameBtn = document.getElementById('restart-memory-game');
    
    console.log('Elementos encontrados:', {
        saveCardBtn, cancelCardBtn, studyModeBtn, memoryGameBtn,
        exitStudyBtn, flipCardBtn, nextCardBtn, prevCardBtn,
        shuffleCardsBtn, exitMemoryGameBtn, restartMemoryGameBtn
    });
    
    // Adicionar listeners apenas para elementos existentes
    if (saveCardBtn) saveCardBtn.addEventListener('click', saveFlashcard);
    if (cancelCardBtn) cancelCardBtn.addEventListener('click', hideFlashcardForm);
    if (studyModeBtn) studyModeBtn.addEventListener('click', startStudyMode);
    if (memoryGameBtn) memoryGameBtn.addEventListener('click', startMemoryGame);
    if (exitStudyBtn) exitStudyBtn.addEventListener('click', exitStudyMode);
    if (flipCardBtn) flipCardBtn.addEventListener('click', flipCard);
    if (nextCardBtn) nextCardBtn.addEventListener('click', showNextCard);
    if (prevCardBtn) prevCardBtn.addEventListener('click', showPreviousCard);
    if (shuffleCardsBtn) shuffleCardsBtn.addEventListener('click', shuffleFlashcards);
    if (exitMemoryGameBtn) exitMemoryGameBtn.addEventListener('click', exitMemoryGame);
    if (restartMemoryGameBtn) restartMemoryGameBtn.addEventListener('click', startMemoryGame);
    
    // Renderizar lista inicial
    renderFlashcardList();
}

function showFlashcardForm() {
    console.log('Função showFlashcardForm chamada');
    console.trace('Stack trace de showFlashcardForm');
    try {
        const form = document.querySelector('.flashcard-form');
        const list = document.querySelector('.flashcard-list');
        const input = document.getElementById('card-front');
        
        console.log('Elementos encontrados:', { form, list, input });
        
        if (form) form.classList.add('active');
        if (list) list.style.display = 'none';
        if (input) {
            input.value = ''; // Limpar campo ao abrir
            input.focus();
        }
        
        // Limpar campo de verso também
        const backInput = document.getElementById('card-back');
        if (backInput) backInput.value = '';
        
        console.log('Formulário de novo card deve estar visível agora');
    } catch (error) {
        console.error('Erro em showFlashcardForm:', error);
    }
}

function hideFlashcardForm() {
    console.log('Ocultando formulário de flashcard');
    try {
        const form = document.querySelector('.flashcard-form');
        const list = document.querySelector('.flashcard-list');
        
        if (form) form.classList.remove('active');
        if (list) list.style.display = 'block';
        
        // Limpar campos
        const frontInput = document.getElementById('card-front');
        const backInput = document.getElementById('card-back');
        
        if (frontInput) frontInput.value = '';
        if (backInput) backInput.value = '';
        
        console.log('Formulário de flashcard ocultado');
    } catch (error) {
        console.error('Erro ao ocultar formulário de flashcard:', error);
    }
}

function saveFlashcard() {
    console.log('Salvando novo flashcard...');
    try {
        const frontInput = document.getElementById('card-front');
        const backInput = document.getElementById('card-back');
        
        if (!frontInput || !backInput) {
            console.error('Elementos de entrada não encontrados');
            showMessage('Erro: Elementos do formulário não encontrados', 'error');
            return;
        }
        
        const front = frontInput.value.trim();
        const back = backInput.value.trim();
        
        console.log('Conteúdo do flashcard:', { front, back });
        
        if (front && back) {
            const newCard = { 
                id: Date.now(), 
                front, 
                back,
                createdAt: new Date().toISOString()
            };
            
            console.log('Novo card criado:', newCard);
            
            // Adiciona o novo card ao array de flashcards
            flashcards.push(newCard);
            console.log('Total de flashcards agora:', flashcards.length);
            
            // Salva no localStorage
            saveFlashcardsToStorage();
            console.log('Flashcards salvos no armazenamento local');
            
            // Atualiza a interface
            renderFlashcardList();
            updateCardCounter();
            hideFlashcardForm();
            
            console.log('Flashcard salvo com sucesso!');
            showMessage('Flashcard salvo com sucesso!', 'success');
        } else {
            console.warn('Campos obrigatórios não preenchidos');
            showMessage('Por favor, preencha ambos os lados do flashcard.', 'error');
        }
    } catch (error) {
        console.error('Erro ao salvar flashcard:', error);
        showMessage('Ocorreu um erro ao salvar o flashcard. Por favor, tente novamente.', 'error');
    }
}

function renderFlashcardList() {
    const flashcardList = document.getElementById('flashcard-list');
    
    if (flashcards.length === 0) {
        flashcardList.innerHTML = `
            <div class="no-cards">
                <p>Nenhum flashcard criado ainda. Clique em "Novo Card" para começar!</p>
            </div>
        `;
        return;
    }
    
    let html = `
        <h3>Seus Flashcards (${flashcards.length})</h3>
        <div class="flashcard-items">
    `;
    
    flashcards.forEach((card, index) => {
        const frontPreview = card.front.length > 50 ? card.front.substring(0, 47) + '...' : card.front;
        const backPreview = card.back.length > 50 ? card.back.substring(0, 47) + '...' : card.back;
        
        html += `
            <div class="flashcard-item" data-id="${card.id}">
                <div class="flashcard-preview">
                    <div class="flashcard-preview-front">${frontPreview}</div>
                    <div class="flashcard-preview-separator">→</div>
                    <div class="flashcard-preview-back">${backPreview}</div>
                </div>
                <div class="flashcard-actions">
                    <button class="btn btn-sm edit-card" data-id="${card.id}">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn btn-sm btn-danger delete-card" data-id="${card.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    flashcardList.innerHTML = html;
    
    // Adicionar event listeners para os botões de editar e excluir
    document.querySelectorAll('.edit-card').forEach(btn => {
        btn.addEventListener('click', function() {
            const cardId = parseInt(this.getAttribute('data-id'));
            editFlashcard(cardId);
        });
    });
    
    document.querySelectorAll('.delete-card').forEach(btn => {
        btn.addEventListener('click', function() {
            const cardId = parseInt(this.getAttribute('data-id'));
            deleteFlashcard(cardId);
        });
    });
}

function editFlashcard(cardId) {
    const card = flashcards.find(c => c.id === cardId);
    if (!card) return;
    
    document.getElementById('card-front').value = card.front;
    document.getElementById('card-back').value = card.back;
    
    // Remove o card antigo
    flashcards = flashcards.filter(c => c.id !== cardId);
    
    // Mostra o formulário para edição
    showFlashcardForm();
    
    // Atualiza o texto do botão
    const saveButton = document.getElementById('save-card');
    saveButton.textContent = 'Atualizar';
    
    // Remove event listeners antigos e adiciona um novo
    saveButton.replaceWith(saveButton.cloneNode(true));
    document.getElementById('save-card').addEventListener('click', saveFlashcard);
}

function saveFlashcardsToStorage() {
    try {
        console.log('Salvando flashcards no localStorage:', flashcards);
        localStorage.setItem('flashcards', JSON.stringify(flashcards));
        console.log('Flashcards salvos com sucesso no localStorage');
    } catch (error) {
        console.error('Erro ao salvar flashcards no localStorage:', error);
    }
}

function loadFlashcards() {
    try {
        console.log('Carregando flashcards do localStorage...');
        const savedFlashcards = localStorage.getItem('flashcards');
        
        if (savedFlashcards) {
            console.log('Flashcards encontrados no localStorage');
            flashcards = JSON.parse(savedFlashcards);
            console.log('Total de flashcards carregados:', flashcards.length);
            
            // Garantir que cada flashcard tenha um ID
            flashcards = flashcards.map(card => ({
                ...card,
                id: card.id || Date.now() + Math.floor(Math.random() * 1000),
                createdAt: card.createdAt || new Date().toISOString()
            }));
            
            // Ordenar por data de criação (mais recentes primeiro)
            flashcards.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            
            // Renderizar a lista de flashcards
            renderFlashcardList();
            return true;
        } else {
            console.log('Nenhum flashcard encontrado no localStorage');
            flashcards = []; // Inicializa como array vazio se não houver dados
            return false;
        }
    } catch (error) {
        console.error('Erro ao carregar flashcards do localStorage:', error);
        flashcards = []; // Inicializa como array vazio em caso de erro
        return false;
    }
}

function deleteFlashcard(cardId) {
    if (confirm('Tem certeza que deseja excluir este flashcard?')) {
        console.log('Excluindo flashcard com ID:', cardId);
        const initialLength = flashcards.length;
        flashcards = flashcards.filter(card => card.id !== cardId);
        
        if (flashcards.length < initialLength) {
            console.log('Flashcard removido. Total agora:', flashcards.length);
            saveFlashcardsToStorage();
            renderFlashcardList();
            showMessage('Flashcard excluído com sucesso!', 'success');
        } else {
            console.warn('Nenhum flashcard foi removido. ID não encontrado:', cardId);
            showMessage('Não foi possível encontrar o flashcard para excluir.', 'error');
        }
        showMessage('Flashcard excluído com sucesso!', 'success');
    }
}

function startStudyMode() {
    if (flashcards.length === 0) {
        showMessage('Crie alguns flashcards primeiro!', 'error');
        return;
    }
    
    isStudyMode = true;
    currentCardIndex = 0;
    
    // Esconder lista, formulário e jogo da memória
    document.querySelector('.flashcard-list').style.display = 'none';
    document.querySelector('.flashcard-form').style.display = 'none';
    document.querySelector('.flashcard-controls').style.display = 'none';
    document.querySelector('.memory-game-container').style.display = 'none';
    
    // Mostrar área de estudo
    const studyArea = document.querySelector('.flashcard-study');
    studyArea.style.display = 'block';
    
    // Atualizar contadores
    updateCardCounters();
    
    // Mostrar primeiro card
    showCurrentCard();
}

function showCurrentCard() {
    if (flashcards.length === 0) {
        exitStudyMode();
        return;
    }
    
    const card = flashcards[currentCardIndex];
    const cardFront = document.querySelector('.flashcard-front p');
    const cardBack = document.querySelector('.flashcard-back p');
    
    cardFront.textContent = card.front;
    cardBack.textContent = card.back;
    
    // Garante que o card não fique virado ao mudar para o próximo
    document.querySelector('.flashcard').classList.remove('flipped');
    
    // Atualizar contadores
    updateCardCounters();
}

function flipCard() {
    document.querySelector('.flashcard').classList.toggle('flipped');
}

function showNextCard() {
    if (currentCardIndex < flashcards.length - 1) {
        currentCardIndex++;
        showCurrentCard();
    } else {
        // Volta para o primeiro card se estiver no último
        currentCardIndex = 0;
        showCurrentCard();
    }
}

function showPreviousCard() {
    if (currentCardIndex > 0) {
        currentCardIndex--;
    } else {
        // Vai para o último card se estiver no primeiro
        currentCardIndex = flashcards.length - 1;
    }
    showCurrentCard();
}

function shuffleFlashcards() {
    if (flashcards.length === 0) return;
    
    // Algoritmo de Fisher-Yates para embaralhar
    for (let i = flashcards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [flashcards[i], flashcards[j]] = [flashcards[j], flashcards[i]];
    }
    
    saveFlashcardsToStorage();
    
    if (isStudyMode) {
        currentCardIndex = 0;
        showCurrentCard();
    } else {
        renderFlashcardList();
    }
    
    showMessage('Flashcards embaralhados com sucesso!', 'success');
}

function updateCardCounters() {
    const currentCardElement = document.getElementById('current-card');
    const totalCardsElement = document.getElementById('total-cards');
    
    if (currentCardElement) {
        currentCardElement.textContent = currentCardIndex + 1;
    }
    
    if (totalCardsElement) {
        totalCardsElement.textContent = flashcards.length;
    }
}

function exitStudyMode() {
    isStudyMode = false;
    document.querySelector('.flashcard-study').style.display = 'none';
    document.querySelector('.flashcard-list').style.display = 'block';
    document.querySelector('.flashcard-controls').style.display = 'flex';
    
    // Remove a classe 'flipped' do card atual
    document.querySelector('.flashcard').classList.remove('flipped');
}

// Iniciar jogo da memória
function startMemoryGame() {
    if (flashcards.length < 4) {
        showMessage('Crie pelo menos 4 flashcards para jogar!', 'error');
        return;
    }
    
    // Esconder lista, formulário e área de estudo
    document.querySelector('.flashcard-list').style.display = 'none';
    document.querySelector('.flashcard-form').style.display = 'none';
    document.querySelector('.flashcard-controls').style.display = 'none';
    document.querySelector('.flashcard-study').style.display = 'none';
    
    // Mostrar área do jogo da memória
    const memoryGameContainer = document.querySelector('.memory-game-container');
    memoryGameContainer.style.display = 'block';
    
    // Inicializar jogo
    initializeMemoryGame();
}

// Inicializar jogo da memória
function initializeMemoryGame() {
    // Criar pares de cartas
    const cardsToUse = [...flashcards];
    memoryGame.cards = [];
    
    // Embaralhar cartas
    while (cardsToUse.length > 0 && memoryGame.cards.length < 8) {
        const randomIndex = Math.floor(Math.random() * cardsToUse.length);
        const card = cardsToUse.splice(randomIndex, 1)[0];
        
        // Adicionar par (frente e verso)
        memoryGame.cards.push({
            id: card.id * 2,
            text: card.front,
            isFlipped: false,
            isMatched: false
        });
        
        memoryGame.cards.push({
            id: card.id * 2 + 1,
            text: card.back,
            isFlipped: false,
            isMatched: false
        });
    }
    
    // Embaralhar as cartas
    memoryGame.cards = memoryGame.cards.sort(() => Math.random() - 0.5);
    
    // Resetar estado do jogo
    memoryGame.flippedCards = [];
    memoryGame.matchedPairs = 0;
    memoryGame.moves = 0;
    memoryGame.canFlip = true;
    
    // Renderizar o jogo
    renderMemoryGame();
}

// Renderizar jogo da memória
function renderMemoryGame() {
    const gameContainer = document.querySelector('.memory-game');
    gameContainer.innerHTML = '';
    
    memoryGame.cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = `memory-card ${card.isFlipped ? 'flipped' : ''} ${card.isMatched ? 'matched' : ''}`;
        cardElement.dataset.index = index;
        
        cardElement.innerHTML = `
            <div class="memory-card-inner">
                <div class="memory-card-front">
                    <span>${card.isMatched ? '✓' : '?'}</span>
                </div>
                <div class="memory-card-back">
                    <p>${card.text}</p>
                </div>
            </div>
        `;
        
        if (!card.isMatched) {
            cardElement.addEventListener('click', () => flipMemoryCard(index));
        }
        
        gameContainer.appendChild(cardElement);
    });
    
    // Atualizar estatísticas
    updateMemoryGameStats();
}

// Virar carta no jogo da memória
function flipMemoryCard(cardIndex) {
    const card = memoryGame.cards[cardIndex];
    
    // Não fazer nada se a carta já estiver virada, já foi combinada ou não pode virar
    if (card.isFlipped || card.isMatched || !memoryGame.canFlip) {
        return;
    }
    
    // Virar a carta
    card.isFlipped = true;
    memoryGame.flippedCards.push(cardIndex);
    
    // Atualizar a interface
    renderMemoryGame();
    
    // Verificar se temos um par virado
    if (memoryGame.flippedCards.length === 2) {
        memoryGame.moves++;
        checkForMatch();
    }
}

// Verificar se as cartas viradas formam um par
function checkForMatch() {
    memoryGame.canFlip = false;
    
    const [firstIndex, secondIndex] = memoryGame.flippedCards;
    const firstCard = memoryGame.cards[firstIndex];
    const secondCard = memoryGame.cards[secondIndex];
    
    // Verificar se as cartas são um par (mesmo ID dividido por 2)
    const isMatch = Math.floor(firstCard.id / 2) === Math.floor(secondCard.id / 2);
    
    if (isMatch) {
        // Par encontrado!
        firstCard.isMatched = true;
        secondCard.isMatched = true;
        memoryGame.matchedPairs++;
        
        // Verificar se o jogo acabou
        if (memoryGame.matchedPairs === memoryGame.cards.length / 2) {
            setTimeout(() => {
                showMessage(`Parabéns! Você completou o jogo em ${memoryGame.moves} jogadas!`, 'success');
            }, 500);
        }
        
        // Limpar cartas viradas
        memoryGame.flippedCards = [];
        memoryGame.canFlip = true;
        renderMemoryGame();
    } else {
        // Virar as cartas de volta após um atraso
        setTimeout(() => {
            firstCard.isFlipped = false;
            secondCard.isFlipped = false;
            memoryGame.flippedCards = [];
            memoryGame.canFlip = true;
            renderMemoryGame();
        }, 1000);
    }
    
    // Atualizar estatísticas
    updateMemoryGameStats();
}

// Atualizar estatísticas do jogo
function updateMemoryGameStats() {
    const statsElement = document.querySelector('.memory-stats');
    if (statsElement) {
        statsElement.textContent = `Jogadas: ${memoryGame.moves} | Pares Encontrados: ${memoryGame.matchedPairs}/${memoryGame.cards.length / 2}`;
    }
}

// Sair do jogo da memória
function exitMemoryGame() {
    // Esconder área do jogo
    document.querySelector('.memory-game-container').style.display = 'none';
    
    // Mostrar lista e controles
    document.querySelector('.flashcard-list').style.display = 'block';
    document.querySelector('.flashcard-controls').style.display = 'flex';
}

// Inicialização das anotações
function initNotes() {
    const notesContent = document.getElementById('notes-content');
    const datePicker = document.getElementById('notes-date');
    const prevDayBtn = document.getElementById('prev-day');
    const nextDayBtn = document.getElementById('next-day');
    const currentDateElement = document.getElementById('current-notes-date');
    const charCountElement = document.getElementById('char-count');
    
    // Elementos do editor
    const editor = document.getElementById('notes-content');
    
    // Botões de formatação
    const boldBtn = document.getElementById('bold-btn');
    const italicBtn = document.getElementById('italic-btn');
    const underlineBtn = document.getElementById('underline-btn');
    const strikeBtn = document.getElementById('strike-btn');
    const ulBtn = document.getElementById('ul-btn');
    const olBtn = document.getElementById('ol-btn');
    const textColor = document.getElementById('text-color');
    const bgColor = document.getElementById('bg-color');
    const clearFormatBtn = document.getElementById('clear-format');
    const undoBtn = document.getElementById('undo-btn');
    const redoBtn = document.getElementById('redo-btn');
    const linkBtn = document.getElementById('link-btn');
    const imageBtn = document.getElementById('image-btn');
    const tableBtn = document.getElementById('table-btn');
    const codeBtn = document.getElementById('code-btn');
    const quoteBtn = document.getElementById('quote-btn');
    const hrBtn = document.getElementById('hr-btn');
    const alignLeftBtn = document.getElementById('align-left');
    const alignCenterBtn = document.getElementById('align-center');
    const alignRightBtn = document.getElementById('align-right');
    const alignJustifyBtn = document.getElementById('align-justify');
    const indentIncreaseBtn = document.getElementById('indent-increase');
    const indentDecreaseBtn = document.getElementById('indent-decrease');
    
    // Histórico de ações para desfazer/refazer
    let history = [];
    let historyIndex = -1;
    
    // Salvar estado no histórico
    const saveState = () => {
        const html = editor.innerHTML;
        if (history[historyIndex] === html) return;
        
        historyIndex++;
        history[historyIndex] = html;
        history = history.slice(0, historyIndex + 1);
        
        // Limitar o histórico a 100 itens
        if (history.length > 100) {
            history.shift();
            historyIndex--;
        }
        
        updateUndoRedoButtons();
    };
    
    // Atualizar estado dos botões desfazer/refazer
    const updateUndoRedoButtons = () => {
        undoBtn.disabled = historyIndex <= 0;
        redoBtn.disabled = historyIndex >= history.length - 1;
    };
    
    // Inicializar histórico
    saveState();
    
    // Definir data atual como padrão
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    datePicker.value = todayString;
    currentDateElement.textContent = formatDate(today);
    
    // Carregar anotações da data atual
    loadNotesForDate(todayString);
    
    // Evento para mudar a data
    datePicker.addEventListener('change', (e) => {
        const selectedDate = e.target.value;
        const date = new Date(selectedDate);
        currentDateElement.textContent = formatDate(date);
        loadNotesForDate(selectedDate);
    });
    
    // Navegação entre dias
    prevDayBtn.addEventListener('click', () => {
        const currentDate = new Date(datePicker.value);
        currentDate.setDate(currentDate.getDate() - 1);
        const newDateString = currentDate.toISOString().split('T')[0];
        datePicker.value = newDateString;
        currentDateElement.textContent = formatDate(currentDate);
        loadNotesForDate(newDateString);
    });
    
    nextDayBtn.addEventListener('click', () => {
        const currentDate = new Date(datePicker.value);
        currentDate.setDate(currentDate.getDate() + 1);
        const newDateString = currentDate.toISOString().split('T')[0];
        datePicker.value = newDateString;
        currentDateElement.textContent = formatDate(currentDate);
        loadNotesForDate(newDateString);
    });
    
    // Atualizar contagem de caracteres
    const updateCharCount = () => {
        const text = notesContent.innerText;
        charCountElement.textContent = text.length;
    };
    
    // Função para formatar texto
    const formatText = (command, value = null) => {
        // Salvar a seleção atual
        const selection = window.getSelection();
        const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
        
        // Salvar o foco atual
        const activeElement = document.activeElement;
        
        // Aplicar o comando
        document.execCommand(command, false, value);
        
        // Restaurar o foco na área de edição
        notesContent.focus();
        
        // Restaurar a seleção
        if (range) {
            selection.removeAllRanges();
            selection.addRange(range);
        }
        
        // Salvar o estado após a formatação
        saveState();
    };

    // Adiciona classe ao tocar em um botão para feedback visual
    const addTouchFeedback = (element) => {
        element.addEventListener('touchstart', function() {
            this.classList.add('touch-active');
        }, false);
        
        element.addEventListener('touchend', function() {
            this.classList.remove('touch-active');
        }, false);
        
        element.addEventListener('touchcancel', function() {
            this.classList.remove('touch-active');
        }, false);
    };
    
    // Configurar eventos de toque e clique para os botões
    const setupButton = (element, command, value = null) => {
        // Clique normal (mouse)
        element.addEventListener('click', (e) => {
            e.preventDefault();
            formatText(command, value);
        });
        
        // Toque (dispositivos móveis)
        element.addEventListener('touchstart', (e) => {
            e.preventDefault();
            formatText(command, value);
        }, { passive: false });
        
        // Feedback visual ao tocar
        addTouchFeedback(element);
    };
    
    // Eventos de formatação
    setupButton(boldBtn, 'bold');
    setupButton(italicBtn, 'italic');
    setupButton(underlineBtn, 'underline');
    setupButton(strikeBtn, 'strikeThrough');
    setupButton(ulBtn, 'insertUnorderedList');
    setupButton(olBtn, 'insertOrderedList');
    setupButton(alignLeftBtn, 'justifyLeft');
    setupButton(alignCenterBtn, 'justifyCenter');
    setupButton(alignRightBtn, 'justifyRight');
    setupButton(alignJustifyBtn, 'justifyFull');
    setupButton(indentIncreaseBtn, 'indent');
    setupButton(indentDecreaseBtn, 'outdent');
    
    // Cores
    textColor.addEventListener('input', (e) => formatText('foreColor', e.target.value));
    bgColor.addEventListener('input', (e) => formatText('hiliteColor', e.target.value));
    
    // Limpar formatação
    clearFormatBtn.addEventListener('click', () => formatText('removeFormat'));
    
    // Desfazer/Refazer
    undoBtn.addEventListener('click', () => {
        if (historyIndex > 0) {
            historyIndex--;
            editor.innerHTML = history[historyIndex];
            updateUndoRedoButtons();
        }
    });
    
    redoBtn.addEventListener('click', () => {
        if (historyIndex < history.length - 1) {
            historyIndex++;
            editor.innerHTML = history[historyIndex];
            updateUndoRedoButtons();
        }
    });
    
    // Inserir link
    linkBtn.addEventListener('click', () => {
        const url = prompt('Digite a URL do link:', 'https://');
        if (url) {
            formatText('createLink', url);
        }
    });
    
    // Inserir imagem
    imageBtn.addEventListener('click', () => {
        const url = prompt('Digite a URL da imagem:', 'https://');
        if (url) {
            formatText('insertImage', url);
        }
    });
    
    // Inserir tabela
    tableBtn.addEventListener('click', () => {
        const rows = prompt('Número de linhas:', '3');
        const cols = prompt('Número de colunas:', '3');
        if (rows && cols) {
            const table = document.createElement('table');
            table.border = '1';
            table.style.width = '100%';
            table.style.borderCollapse = 'collapse';
            
            for (let i = 0; i < parseInt(rows); i++) {
                const tr = table.insertRow();
                for (let j = 0; j < parseInt(cols); j++) {
                    const td = tr.insertCell();
                    td.innerHTML = '&nbsp;';
                    td.style.border = '1px solid #ddd';
                    td.style.padding = '8px';
                }
            }
            
            formatText('insertHTML', table.outerHTML);
        }
    });
    
    // Inserir código
    codeBtn.addEventListener('click', () => {
        const code = prompt('Digite seu código:');
        if (code) {
            formatText('insertHTML', `<pre><code>${code}</code></pre>`);
        }
    });
    
    // Inserir citação
    quoteBtn.addEventListener('click', () => {
        formatText('formatBlock', '<blockquote>');
    });
    
    // Inserir linha horizontal
    hrBtn.addEventListener('click', () => {
        formatText('insertHorizontalRule');
    });
    
    // Atalhos de teclado
    document.addEventListener('keydown', (e) => {
        // Ctrl+Z - Desfazer
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            if (e.shiftKey) {
                // Ctrl+Shift+Z - Refazer
                redoBtn.click();
            } else {
                // Ctrl+Z - Desfazer
                undoBtn.click();
            }
        }
        // Ctrl+Y - Refazer
        else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
            e.preventDefault();
            redoBtn.click();
        }
        // Ctrl+B - Negrito
        else if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
            e.preventDefault();
            boldBtn.click();
        }
        // Ctrl+I - Itálico
        else if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
            e.preventDefault();
            italicBtn.click();
        }
        // Ctrl+U - Sublinhado
        else if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
            e.preventDefault();
            underlineBtn.click();
        }
    });
    
    // Salvar automaticamente ao digitar (com debounce)
    let saveTimeout;
    notesContent.addEventListener('input', () => {
        updateCharCount();
        saveState();
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(saveNotes, 1000);
    });
    
    // Salvar estado quando o foco sai do editor
    notesContent.addEventListener('blur', saveState);
    
    // Botão de salvar manual
    document.getElementById('save-notes').addEventListener('click', saveNotes);
    
    // Atualizar contagem inicial
    updateCharCount();
}

// Atualizar botões de desfazer/refazer
function updateUndoRedoButtons() {
    const undoBtn = document.getElementById('undo-btn');
    const redoBtn = document.getElementById('redo-btn');
    
    if (undoBtn) {
        undoBtn.disabled = historyIndex <= 0;
    }
    
    if (redoBtn) {
        redoBtn.disabled = historyIndex >= history.length - 1;
    }
}

// Carregar anotações para uma data específica
function loadNotesForDate(dateString) {
    const notesContent = document.getElementById('notes-content');
    if (!notesContent) return;
    
    const allNotes = JSON.parse(localStorage.getItem('notes') || '{}');
    
    // Salvar o estado atual antes de carregar novas anotações
    const html = allNotes[dateString] || '';
    notesContent.innerHTML = html;
    
    // Inicializar histórico se não existir
    if (typeof history === 'undefined') {
        history = [html];
        historyIndex = 0;
    } else {
        history = [html];
        historyIndex = 0;
    }
    
    // Atualizar botões de desfazer/refazer
    updateUndoRedoButtons();
    
    // Atualizar contagem de caracteres
    const charCountElement = document.getElementById('char-count');
    if (charCountElement) {
        charCountElement.textContent = notesContent.innerText.length;
    }
}

// Formatar data para exibição
function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('pt-BR', options);
}

// Funções do Calendário
function initCalendar() {
    // Event listeners para navegação do calendário
    document.getElementById('prev-month').addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderCalendar();
    });
    
    document.getElementById('next-month').addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderCalendar();
    });
    
    // Botão para adicionar evento
    document.getElementById('add-event-btn').addEventListener('click', () => {
        openEventModal();
    });
    
    // Fechar modal ao clicar no X
    document.querySelector('.modal .close').addEventListener('click', closeEventModal);
    
    // Fechar modal ao clicar fora dele
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeEventModal();
        }
    });
    
    // Formulário de evento
    document.getElementById('event-form').addEventListener('submit', (e) => {
        e.preventDefault();
        saveEvent();
    });
    
    // Botão de cancelar no modal
    document.getElementById('cancel-event').addEventListener('click', closeEventModal);
    
    // Botão de deletar evento
    document.getElementById('delete-event').addEventListener('click', deleteEvent);
    
    // Renderizar o calendário inicial
    renderCalendar();
    renderEvents();
}

function renderCalendar() {
    const calendarGrid = document.getElementById('calendar-grid');
    const monthYearElement = document.getElementById('current-month');
    
    // Limpar o grid (exceto os cabeçalhos dos dias)
    while (calendarGrid.children.length > 7) {
        calendarGrid.removeChild(calendarGrid.lastChild);
    }
    
    // Atualizar o cabeçalho com mês/ano
    const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                       'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    monthYearElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    
    // Obter o primeiro dia do mês e o número de dias
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysInLastMonth = new Date(currentYear, currentMonth, 0).getDate();
    
    // Adicionar dias do mês anterior
    for (let i = firstDay - 1; i >= 0; i--) {
        const dayElement = createDayElement(daysInLastMonth - i, true);
        calendarGrid.appendChild(dayElement);
    }
    
    // Adicionar dias do mês atual
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === currentYear && today.getMonth() === currentMonth;
    
    for (let i = 1; i <= daysInMonth; i++) {
        const dayElement = createDayElement(i, false);
        
        // Destacar o dia atual
        if (isCurrentMonth && i === today.getDate()) {
            dayElement.classList.add('today');
        }
        
        // Verificar se há eventos neste dia
        const hasEvent = events.some(event => {
            const eventDate = new Date(event.date);
            return eventDate.getDate() === i && 
                   eventDate.getMonth() === currentMonth && 
                   eventDate.getFullYear() === currentYear;
        });
        
        if (hasEvent) {
            dayElement.classList.add('has-event');
        }
        
        calendarGrid.appendChild(dayElement);
    }
    
    // Adicionar dias do próximo mês para completar a grade
    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
    const remainingDays = totalCells - (firstDay + daysInMonth);
    
    for (let i = 1; i <= remainingDays; i++) {
        const dayElement = createDayElement(i, true);
        calendarGrid.appendChild(dayElement);
    }
}

function createDayElement(day, isOtherMonth) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day' + (isOtherMonth ? ' other-month' : '');
    dayElement.textContent = day;
    
    if (!isOtherMonth) {
        dayElement.addEventListener('click', () => {
            const selectedDate = new Date(currentYear, currentMonth, day);
            openEventModal(selectedDate);
        });
    }
    
    return dayElement;
}

function openEventModal(date = null) {
    const modal = document.getElementById('event-modal');
    const form = document.getElementById('event-form');
    const deleteBtn = document.getElementById('delete-event');
    
    // Resetar o formulário
    form.reset();
    
    // Configurar a data se fornecida
    if (date) {
        const dateString = date.toISOString().split('T')[0];
        document.getElementById('event-date').value = dateString;
    } else {
        // Usar a data atual como padrão
        const today = new Date();
        const todayString = today.toISOString().split('T')[0];
        document.getElementById('event-date').value = todayString;
    }
    
    // Esconder o botão de deletar (será mostrado apenas ao editar)
    deleteBtn.style.display = 'none';
    
    // Mostrar o modal
    modal.style.display = 'flex';
    
    // Focar no título
    document.getElementById('event-title').focus();
}

function closeEventModal() {
    const modal = document.getElementById('event-modal');
    modal.style.display = 'none';
    
    // Resetar o ID do evento atual
    currentEventId = null;
}

function saveEvent() {
    const title = document.getElementById('event-title').value.trim();
    const date = document.getElementById('event-date').value;
    const description = document.getElementById('event-description').value.trim();
    
    if (!title || !date) {
        showMessage('Por favor, preencha pelo menos o título e a data do evento.', 'error');
        return;
    }
    
    const eventData = {
        id: currentEventId || Date.now(),
        title,
        date,
        description
    };
    
    if (currentEventId) {
        // Atualizar evento existente
        const index = events.findIndex(e => e.id === currentEventId);
        if (index !== -1) {
            events[index] = eventData;
        }
        showMessage('Evento atualizado com sucesso!');
    } else {
        // Adicionar novo evento
        events.push(eventData);
        showMessage('Evento adicionado com sucesso!');
    }
    
    // Salvar e atualizar a interface
    saveEventsToStorage();
    renderCalendar();
    renderEvents();
    closeEventModal();
}

function deleteEvent() {
    if (currentEventId && confirm('Tem certeza que deseja excluir este evento?')) {
        events = events.filter(e => e.id !== currentEventId);
        saveEventsToStorage();
        renderCalendar();
        renderEvents();
        closeEventModal();
        showMessage('Evento excluído com sucesso!');
    }
}

function renderEvents() {
    const eventsList = document.getElementById('events-list');
    
    if (events.length === 0) {
        eventsList.innerHTML = '<p class="no-events">Nenhum evento agendado.</p>';
        return;
    }
    
    // Ordenar eventos por data
    const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let html = '';
    
    sortedEvents.forEach(event => {
        const eventDate = new Date(event.date);
        const formattedDate = eventDate.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
        
        html += `
            <div class="event-item" data-id="${event.id}">
                <div class="event-date">${formattedDate}</div>
                <div class="event-title">${event.title}</div>
                ${event.description ? `<div class="event-description">${event.description}</div>` : ''}
                <div class="event-actions">
                    <button class="btn btn-sm edit-event" data-id="${event.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-danger delete-event" data-id="${event.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    eventsList.innerHTML = html;
    
    // Adicionar event listeners para os botões de editar e excluir
    document.querySelectorAll('.edit-event').forEach(btn => {
        btn.addEventListener('click', function() {
            const eventId = parseInt(this.getAttribute('data-id'));
            editEvent(eventId);
        });
    });
    
    document.querySelectorAll('.delete-event').forEach(btn => {
        btn.addEventListener('click', function() {
            const eventId = parseInt(this.getAttribute('data-id'));
            if (confirm('Tem certeza que deseja excluir este evento?')) {
                events = events.filter(e => e.id !== eventId);
                saveEventsToStorage();
                renderCalendar();
                renderEvents();
                showMessage('Evento excluído com sucesso!');
            }
        });
    });
}

function editEvent(eventId) {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    
    currentEventId = eventId;
    
    // Preencher o formulário com os dados do evento
    document.getElementById('event-title').value = event.title;
    document.getElementById('event-date').value = event.date.split('T')[0];
    document.getElementById('event-description').value = event.description || '';
    
    // Mostrar o botão de deletar
    document.getElementById('delete-event').style.display = 'inline-block';
    
    // Abrir o modal
    const modal = document.getElementById('event-modal');
    modal.style.display = 'flex';
    
    // Focar no título
    document.getElementById('event-title').focus();
}

function saveEventsToStorage() {
    localStorage.setItem('events', JSON.stringify(events));
}

// Funções da Cápsula de Apoio
function initSupportCapsule() {
    // Adicionar event listeners para os envelopes
    document.querySelectorAll('.envelope').forEach(envelope => {
        envelope.addEventListener('click', function() {
            const messageType = this.getAttribute('data-message');
            openSupportMessage(messageType);
        });
    });
    
    // Fechar o modal de mensagem
    document.querySelector('.modal .close').addEventListener('click', function() {
        document.getElementById('message-modal').style.display = 'none';
    });
    
    // Fechar o modal ao clicar fora
    window.addEventListener('click', function(e) {
        const modal = document.getElementById('message-modal');
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function openSupportMessage(messageType) {
    const message = supportMessages[messageType];
    if (!message) return;
    
    const modal = document.getElementById('message-modal');
    const titleElement = document.getElementById('message-title');
    const textElement = document.getElementById('message-text');
    
    titleElement.textContent = message.title;
    textElement.innerHTML = message.message.replace(/\n/g, '<br>');
    
    modal.style.display = 'flex';
}

// Funções auxiliares
function showMessage(message, type = 'success') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `notification ${type}`;
    messageDiv.textContent = message;
    
    document.body.appendChild(messageDiv);
    
    // Remover a notificação após 3 segundos
    setTimeout(() => {
        messageDiv.classList.add('fade-out');
        setTimeout(() => {
            document.body.removeChild(messageDiv);
        }, 300);
    }, 3000);
}

function loadSavedData() {
    try {
        // Carregar flashcards
        const savedFlashcards = localStorage.getItem('flashcards');
        if (savedFlashcards) {
            flashcards = JSON.parse(savedFlashcards);
            if (typeof renderFlashcardList === 'function') {
                renderFlashcardList();
            }
        }
        
        // Carregar anotações
        const savedNotes = localStorage.getItem('notes');
        if (savedNotes) {
            const notesTextElement = document.getElementById('notes-text');
            if (notesTextElement) {
                notesTextElement.value = savedNotes;
            }
        }
        
        // Carregar eventos
        const savedEvents = localStorage.getItem('events');
        if (savedEvents) {
            events = JSON.parse(savedEvents);
            if (typeof renderEvents === 'function') {
                renderEvents();
            }
        }
    } catch (error) {
        console.error('Erro ao carregar dados salvos:', error);
    }
    
    // Atualizar contador de cards
    updateCardCounter();
}

// Função para verificar se um elemento existe e está visível
function isElementVisible(selector) {
    try {
        const el = document.querySelector(selector);
        if (!el) {
            return { visible: false, reason: 'not_found', selector };
        }
        
        // Verificar se o elemento está no DOM
        if (!document.body.contains(el)) {
            return { visible: false, reason: 'not_in_dom', element: el };
        }
        
        // Verificar estilos que podem ocultar o elemento
        const style = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
        const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
        
        // Verificar visibilidade básica
        if (style.display === 'none' || 
            style.visibility === 'hidden' || 
            style.opacity === '0' ||
            rect.width === 0 ||
            rect.height === 0) {
            return {
                visible: false,
                reason: 'hidden_by_style',
                element: el,
                style: {
                    display: style.display,
                    visibility: style.visibility,
                    opacity: style.opacity,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`
                }
            };
        }
        
        // Verificar se está fora da viewport
        if (rect.right < 0 || 
            rect.bottom < 0 || 
            rect.left > viewportWidth || 
            rect.top > viewportHeight) {
            return {
                visible: false,
                reason: 'outside_viewport',
                element: el,
                rect: rect,
                viewport: { width: viewportWidth, height: viewportHeight }
            };
        }
        
        // Verificar pais para visibilidade
        let parent = el.parentElement;
        while (parent && parent !== document.body) {
            const parentStyle = window.getComputedStyle(parent);
            if (parentStyle.display === 'none' || 
                parentStyle.visibility === 'hidden' ||
                parentStyle.opacity === '0') {
                return {
                    visible: false,
                    reason: 'hidden_by_parent',
                    element: el,
                    parent: parent,
                    parentStyle: {
                        display: parentStyle.display,
                        visibility: parentStyle.visibility,
                        opacity: parentStyle.opacity
                    }
                };
            }
            parent = parent.parentElement;
        }
        
        // Se passou por todas as verificações, está visível
        return { 
            visible: true, 
            reason: 'visible',
            element: el,
            rect: rect
        };
        
    } catch (error) {
        console.error(`Erro ao verificar visibilidade de ${selector}:`, error);
        return { 
            visible: false, 
            reason: 'error', 
            error: error.message,
            selector: selector
        };
    }
}

// Função para verificar se um elemento é clicável
function isElementClickable(element) {
    if (!element) return false;
    
    // Verificar se o elemento está visível
    const style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        return false;
    }
    
    // Verificar se o elemento está dentro de um contêiner com overflow: hidden
    let parent = element.parentElement;
    while (parent && parent !== document.body) {
        const parentStyle = window.getComputedStyle(parent);
        if (parentStyle.overflow === 'hidden' || parentStyle.overflowX === 'hidden' || parentStyle.overflowY === 'hidden') {
            const parentRect = parent.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();
            
            if (
                elementRect.right < parentRect.left ||
                elementRect.left > parentRect.right ||
                elementRect.bottom < parentRect.top ||
                elementRect.top > parentRect.bottom
            ) {
                return false; // Elemento está fora dos limites do contêiner com overflow: hidden
            }
        }
        parent = parent.parentElement;
    }
    
    // Verificar se o elemento está sobreposto por outro elemento
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + (rect.width / 2);
    const centerY = rect.top + (rect.height / 2);
    const topElement = document.elementFromPoint(centerX, centerY);
    
    if (topElement === element || element.contains(topElement)) {
        return true;
    }
    
    // Se o elemento no ponto de clique for um filho do nosso elemento, ainda é considerado clicável
    let current = topElement;
    while (current && current !== document.body) {
        if (current === element) return true;
        current = current.parentElement;
    }
    
    return false;
}

// Função para verificar a visibilidade de múltiplos elementos
function checkElementsVisibility(selectors) {
    const results = {
        timestamp: new Date().toISOString(),
        viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
            pixelRatio: window.devicePixelRatio
        },
        elements: {}
    };
    
    selectors.forEach(selector => {
        const result = isElementVisible(selector);
        results.elements[selector] = result;
        
        // Adicionar sugestões de correção baseadas no motivo da invisibilidade
        if (!result.visible) {
            result.suggestions = [];
            
            switch(result.reason) {
                case 'not_found':
                    result.suggestions.push(`Verifique se o seletor '${selector}' está correto`);
                    result.suggestions.push('Verifique se o elemento foi adicionado ao DOM');
                    break;
                    
                case 'not_in_dom':
                    result.suggestions.push('O elemento não está mais no DOM');
                    result.suggestions.push('Verifique se o elemento foi removido ou não foi adicionado corretamente');
                    break;
                    
                case 'hidden_by_style':
                    result.suggestions.push('Verifique as propriedades CSS do elemento:');
                    if (result.style.display === 'none') 
                        result.suggestions.push('- display está definido como "none"');
                    if (result.style.visibility === 'hidden')
                        result.suggestions.push('- visibility está definido como "hidden"');
                    if (result.style.opacity === '0')
                        result.suggestions.push('- opacity está definido como 0');
                    result.suggestions.push('Use o inspetor do navegador para verificar e modificar os estilos');
                    break;
                    
                case 'outside_viewport':
                    result.suggestions.push('O elemento está fora da área visível da tela');
                    result.suggestions.push(`Posição: left=${result.rect.left}px, top=${result.rect.top}px`);
                    result.suggestions.push(`Tamanho: width=${result.rect.width}px, height=${result.rect.height}px`);
                    result.suggestions.push('Verifique o posicionamento CSS (position, top, left, etc.)');
                    break;
                    
                case 'hidden_by_parent':
                    result.suggestions.push('Um elemento pai está ocultando este elemento');
                    result.suggestions.push('Elemento pai:', result.parent);
                    result.suggestions.push('Estilos do pai que podem estar afetando:', result.parentStyle);
                    result.suggestions.push('Verifique os estilos dos elementos pais na hierarquia');
                    break;
                    
                case 'error':
                    result.suggestions.push(`Ocorreu um erro ao verificar o elemento: ${result.error}`);
                    break;
            }
        }
    });
    
    // Adicionar resumo
    const visibleCount = Object.values(results.elements).filter(r => r.visible).length;
    results.summary = {
        total: selectors.length,
        visible: visibleCount,
        hidden: selectors.length - visibleCount,
        hiddenReasons: {}
    };
    
    // Contar razões de elementos ocultos
    Object.values(results.elements)
        .filter(r => !r.visible)
        .forEach(r => {
            results.summary.hiddenReasons[r.reason] = (results.summary.hiddenReasons[r.reason] || 0) + 1;
        });
    
    console.group('Relatório de Visibilidade de Elementos');
    console.log(`Visibilidade: ${visibleCount} de ${selectors.length} elementos visíveis`);
    console.log('Resumo:', results.summary);
    
    // Log detalhado apenas para elementos ocultos
    Object.entries(results.elements).forEach(([selector, result]) => {
        if (!result.visible) {
            console.group(`❌ ${selector} (${result.reason})`);
            console.log('Elemento:', result.element);
            console.log('Detalhes:', result);
            
            if (result.suggestions && result.suggestions.length > 0) {
                console.log('Sugestões de correção:');
                result.suggestions.forEach(s => console.log(`- ${s}`));
            }
            
            console.groupEnd();
        }
    });
    
    console.groupEnd();
    
    return results;
}

// Inicialização ao carregar a página
function setupApp() {
    console.log('Iniciando configuração da aplicação...');
    
    // Elementos críticos que precisam estar disponíveis
    const criticalElements = [
        { id: '#flashcards', desc: 'Aba de flashcards', required: true },
        { id: '#notes', desc: 'Aba de anotações', required: true },
        { id: '#calendar', desc: 'Aba de calendário', required: true },
        { id: '#support', desc: 'Aba de suporte', required: true },
        { id: '#new-card-btn', desc: 'Botão Novo Card', required: true },
        { id: '.tab-button', desc: 'Botões de navegação', required: true },
        { id: '#flashcard-list', desc: 'Lista de flashcards', required: true },
        { id: '#save-card', desc: 'Botão Salvar Card', required: false },
        { id: '#cancel-card', desc: 'Botão Cancelar', required: false },
        { id: '.flashcard-form', desc: 'Formulário de flashcard', required: false },
        { id: '#study-mode-btn', desc: 'Botão Modo Estudo', required: false },
        { id: '#memory-game-btn', desc: 'Botão Jogo da Memória', required: false },
        { id: '#shuffle-cards', desc: 'Botão Embaralhar', required: false }
    ];
    
    // Verificar presença dos elementos críticos
    console.log('Verificando elementos críticos...');
    let missingElements = [];
    
    criticalElements.forEach(item => {
        const element = document.querySelector(item.id);
        const status = element ? '✅' : '❌';
        console.log(`${status} ${item.desc} (${item.id}): ${element ? 'Encontrado' : 'Não encontrado'}`);
        
        if (!element && item.required) {
            missingElements.push(item.id);
        }
    });
    
    // Se faltarem elementos críticos, tentar novamente
    if (missingElements.length > 0) {
        console.warn(`Elementos críticos ausentes: ${missingElements.join(', ')}`);
        console.log('Tentando novamente em 500ms...');
        setTimeout(setupApp, 500);
        return;
    }
    
    // Verificar visibilidade dos elementos
    console.log('Verificando visibilidade dos elementos...');
    const allSelectors = criticalElements.map(item => item.id);
    const visibilityReport = checkElementsVisibility(allSelectors);
    
    // Tentar corrigir problemas de visibilidade comuns
    console.log('Aplicando correções de visibilidade...');
    Object.entries(visibilityReport.elements).forEach(([selector, result]) => {
        if (!result.visible && result.element) {
            console.log(`Tentando corrigir visibilidade de ${selector}...`);
            
            // Obter estilos atuais
            const style = window.getComputedStyle(result.element);
            const elementStyle = result.element.style;
            
            // Registrar estado atual
            console.log(`Estado atual de ${selector}:`, {
                display: style.display,
                visibility: style.visibility,
                opacity: style.opacity,
                position: style.position,
                zIndex: style.zIndex
            });
            
            // Aplicar correções baseadas no motivo da invisibilidade
            switch(result.reason) {
                case 'hidden_by_style':
                    if (style.display === 'none') {
                        console.log(`- Alterando display de 'none' para 'block'`);
                        elementStyle.display = 'block';
                    }
                    if (style.visibility === 'hidden') {
                        console.log(`- Alterando visibilidade para 'visible'`);
                        elementStyle.visibility = 'visible';
                    }
                    if (style.opacity === '0') {
                        console.log(`- Ajustando opacidade para 1`);
                        elementStyle.opacity = '1';
                    }
                    break;
                    
                case 'outside_viewport':
                    console.log(`- Elemento fora da viewport:`, result.rect);
                    console.log(`- Viewport: ${window.innerWidth}x${window.innerHeight}`);
                    // Tentar rolar para o elemento
                    if ('scrollIntoView' in result.element) {
                        console.log('- Rolando para o elemento...');
                        result.element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                    break;
                    
                case 'hidden_by_parent':
                    console.log(`- Elemento oculto por um pai:`, result.parent);
                    // Tentar tornar os pais visíveis
                    let parent = result.element.parentElement;
                    while (parent && parent !== document.body) {
                        const parentStyle = window.getComputedStyle(parent);
                        if (parentStyle.display === 'none') {
                            parent.style.display = 'block';
                            console.log(`  - Alterando display do pai para 'block':`, parent);
                        }
                        parent = parent.parentElement;
                    }
                    break;
            }
            
            // Forçar repintura
            if (result.element.offsetHeight) { /* trigger reflow */ }
        }
    });
    
    // Verificar novamente após as correções
    console.log('Verificando visibilidade após correções...');
    const finalCheck = checkElementsVisibility(allSelectors);
    
    // Inicializar a aplicação
    console.log('Inicializando aplicação...');
    try {
        initializeApp();
        console.log('Aplicação inicializada com sucesso!');
    } catch (error) {
        console.error('Erro durante a inicialização da aplicação:', error);
        // Tentar novamente em caso de erro
        console.log('Tentando reinicializar em 1 segundo...');
        setTimeout(setupApp, 1000);
    }
}

// Função para verificar se o DOM está totalmente carregado
function isDOMReady() {
    return document.readyState === 'complete' || 
           (document.readyState !== 'loading' && !document.documentElement.doScroll);
}

// Inicialização segura com tratamento de erros
function initializeApplication() {
    try {
        // Verificar se o DOM está pronto
        if (!isDOMReady()) {
            // Se não estiver pronto, tentar novamente em breve
            console.log('Aguardando o DOM carregar...');
            setTimeout(initializeApplication, 100);
            return;
        }
        
        console.log('DOM totalmente carregado. Iniciando configuração...');
        // Watchdog: forçar ocultar o indicador de carregamento após um tempo limite
        try {
            setTimeout(() => {
                if (document.getElementById('loading-indicator')) {
                    console.warn('Watchdog: ocultando indicador de carregamento por tempo limite.');
                    hideLoadingIndicator(true);
                }
            }, 8000);
        } catch (e) {
            console.warn('Falha ao configurar watchdog do loading:', e);
        }
        // Iniciar temporizador do cabeçalho
        initLoveTimer();
        setupApp();
    } catch (error) {
        console.error('Erro durante a inicialização do aplicativo:', error);
        // Exibir mensagem de erro na interface
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = 'position:fixed;top:10px;left:10px;right:10px;background:#ffebee;padding:15px;border:1px solid #f44336;border-radius:4px;z-index:9999;';
        errorDiv.innerHTML = `
            <h3 style="margin-top:0;color:#d32f2f;">Erro na inicialização</h3>
            <p><strong>Mensagem:</strong> ${error.message}</p>
            <p><small>Verifique o console para mais detalhes.</small></p>
        `;
        document.body.appendChild(errorDiv);
    }
}

// Iniciar a aplicação
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApplication);
} else {
    setTimeout(initializeApplication, 0);
}

function initializeApp() {
    console.log('Inicializando aplicação...');
    console.log('URL da página:', window.location.href);
    console.log('Navegador:', navigator.userAgent);
    
    // Verificar se o DOM está pronto
    if (!document.body) {
        console.error('Erro: O corpo do documento não está pronto.');
        setTimeout(initializeApp, 100);
        return;
    }
    
    // Função para verificar elementos críticos
    function checkCriticalElements() {
        const elements = {
            'tabButtons': document.querySelectorAll('.tab-button'),
            'flashcardControls': document.getElementById('new-card-btn'),
            'flashcardForm': document.querySelector('.flashcard-form'),
            'flashcardList': document.getElementById('flashcard-list')
        };
        
        console.log('Verificando elementos críticos:', {
            tabButtons: elements.tabButtons.length,
            flashcardControls: !!elements.flashcardControls,
            flashcardForm: !!elements.flashcardForm,
            flashcardList: !!elements.flashcardList
        });
        
        return elements;
    }
    
    // Inicializar componentes de forma assíncrona para não travar a UI
    async function initializeComponents() {
        try {
            // Verificar elementos críticos primeiro
            const criticalElements = checkCriticalElements();
            
            if (criticalElements.tabButtons.length === 0) {
                console.warn('Nenhum botão de aba encontrado. Tentando novamente...');
                throw new Error('Elementos de navegação não encontrados');
            }
            
            // Inicializar abas primeiro
            console.log('Inicializando abas...');
            initTabs();
            console.log('Abas inicializadas com sucesso');
            
            // Inicializar outros componentes em sequência
            const components = [
                { name: 'flashcards', init: initFlashcards },
                { name: 'anotações', init: initNotes },
                { name: 'calendário', init: initCalendar },
                { name: 'cápsula de apoio', init: initSupportCapsule }
            ];
            
            for (const component of components) {
                try {
                    console.log(`Inicializando ${component.name}...`);
                    await Promise.resolve(component.init());
                    console.log(`${component.name} inicializado com sucesso`);
                } catch (e) {
                    console.error(`Erro ao inicializar ${component.name}:`, e);
                    // Continuar com outros componentes mesmo se um falhar
                }
            }
            
            // Carregar dados salvos
            console.log('Carregando dados salvos...');
            loadSavedData();
            
            // Atualizar a interface
            console.log('Atualizando interface do usuário...');
            updateUI();
            
            // Ocultar indicador de carregamento após sucesso
            hideLoadingIndicator();
            console.log('Inicialização concluída com sucesso!');
            
        } catch (error) {
            console.error('Erro durante a inicialização:', error);
            showError('Erro ao carregar a aplicação', error);
            
            // Tentar novamente após um curto atraso
            console.log('Tentando reinicializar em 1 segundo...');
            setTimeout(initializeComponents, 1000);
        }
    }
    
    // Função para exibir erros na interface
    function showError(title, error) {
        try {
            // Remover mensagens de erro anteriores
            const existingError = document.getElementById('app-error-message');
            if (existingError) existingError.remove();
            
            const errorDiv = document.createElement('div');
            errorDiv.id = 'app-error-message';
            errorDiv.style.position = 'fixed';
            errorDiv.style.top = '10px';
            errorDiv.style.left = '10px';
            errorDiv.style.right = '10px';
            errorDiv.style.background = '#ffebee';
            errorDiv.style.padding = '15px';
            errorDiv.style.border = '1px solid #f44336';
            errorDiv.style.borderRadius = '4px';
            errorDiv.style.zIndex = '9999';
            errorDiv.style.maxWidth = '500px';
            errorDiv.style.margin = '0 auto';
            errorDiv.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
            
            errorDiv.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <h3 style="margin: 0; color: #d32f2f; font-size: 16px;">${title}</h3>
                    <button id="dismiss-error" style="background: none; border: none; cursor: pointer; font-size: 18px;">×</button>
                </div>
                <div style="margin-bottom: 10px; font-size: 14px;">
                    <p style="margin: 5px 0;"><strong>Mensagem:</strong> ${error.message || 'Erro desconhecido'}</p>
                    ${error.stack ? `<pre style="font-size: 12px; overflow: auto; max-height: 100px; background: rgba(0,0,0,0.05); padding: 8px; border-radius: 4px; margin: 5px 0 0 0;">${error.stack}</pre>` : ''}
                </div>
                <div style="font-size: 12px; color: #666;">
                    <p style="margin: 5px 0;">A aplicação tentará recarregar automaticamente. Se o problema persistir, por favor recarregue a página.</p>
                </div>
            `;
            
            document.body.appendChild(errorDiv);
            
            // Adicionar evento para fechar a mensagem de erro
            const dismissBtn = document.getElementById('dismiss-error');
            if (dismissBtn) {
                dismissBtn.addEventListener('click', () => {
                    errorDiv.remove();
                });
            }
            
        } catch (e) {
            console.error('Não foi possível exibir o erro na interface:', e);
        }
    }
    
    // Iniciar o processo de inicialização
    initializeComponents();
}

function updateCardCounter() {
    const totalCards = flashcards.length;
    const totalCardsElement = document.getElementById('total-flashcards');
    
    if (totalCardsElement) {
        totalCardsElement.textContent = totalCards;
    }
    
    // Atualizar contador no modo de estudo
    const totalStudyCards = document.getElementById('total-cards');
    if (totalStudyCards) {
        totalStudyCards.textContent = totalCards;
    }
}

function updateUI() {
    try {
        console.log('Atualizando interface do usuário...');
        
        // Atualizar contador de cards
        updateCardCounter();
        
        try {
            // Atualizar calendário e eventos
            if (typeof renderCalendar === 'function') {
                renderCalendar();
            }
            if (typeof renderEvents === 'function') {
                renderEvents();
            }
        } catch (e) {
            console.error('Erro ao atualizar calendário/eventos:', e);
        }
        
        // Verificar se a aba atual ainda existe e está visível
        if (currentTab) {
            const tabPane = document.getElementById(currentTab);
            const tabButton = document.querySelector(`.tab-button[data-tab="${currentTab}"]`);
            
            if (tabButton && tabPane) {
                // Verificar se a aba já está ativa para evitar loops
                if (!tabButton.classList.contains('active') || tabPane.style.display !== 'block') {
                    console.log(`Ativando a aba: ${currentTab}`);
                    tabButton.click();
                }
            } else {
                console.warn(`Aba ${currentTab} não encontrada. Procurando por abas disponíveis...`);
                // Tentar ativar a primeira aba disponível
                const firstTabButton = document.querySelector('.tab-button');
                if (firstTabButton) {
                    const firstTabId = firstTabButton.getAttribute('data-tab');
                    if (firstTabId) {
                        console.log(`Ativando a primeira aba disponível: ${firstTabId}`);
                        currentTab = firstTabId;
                        firstTabButton.click();
                    }
                }
            }
        }
        
        console.log('Interface do usuário atualizada com sucesso');
    } catch (error) {
        console.error('Erro ao atualizar a interface do usuário:', error);
    }
}
