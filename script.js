document.addEventListener('DOMContentLoaded', () => {
    // 1. Seleção de elementos DOM
    const gallery = document.getElementById('gallery');
    const favorites = document.getElementById('favorites');
    const favoritesCountSpan = document.getElementById('favorites-count');
    let draggedItem = null; // Variável para armazenar a imagem que está sendo arrastada

    // Função para atualizar a contagem de favoritos e o estado do placeholder
    function updateFavoritesCount() {
        const count = favorites.querySelectorAll('.image-wrapper').length;
        favoritesCountSpan.textContent = `(${count})`;

        if (count > 0) {
            favorites.classList.add('has-favorites');
        } else {
            favorites.classList.remove('has-favorites');
        }
    }

    // Função para adicionar eventos de drag a um container (galeria ou favoritos)
    function addDragEvents(container) {
        // Seleciona apenas os itens que são arrastáveis (evita re-adicionar eventos)
        const draggables = container.querySelectorAll('.draggable:not([data-events-added])');

        draggables.forEach(draggable => {
            // Marca o elemento para evitar duplicidade de eventos
            draggable.setAttribute('data-events-added', 'true');

            // Evento dragstart: Início do arrasto
            draggable.addEventListener('dragstart', (e) => {
                draggedItem = draggable;
                e.dataTransfer.setData('text/plain', draggable.dataset.imgId); // Armazena o ID
                e.dataTransfer.effectAllowed = 'move';
                setTimeout(() => {
                    draggable.classList.add('dragging');
                }, 0);
            });

            // Evento dragend: Fim do arrasto
            draggable.addEventListener('dragend', () => {
                if (draggedItem) {
                    draggedItem.classList.remove('dragging');
                }
                draggedItem = null;
            });
        });
    }

    // Função que aplica a remoção ao clique (para itens em favoritos)
    function addRemoveOnClick(item) {
        item.addEventListener('click', function() {
            // Remove o item da seção de favoritos
            item.remove();
            updateFavoritesCount();

            // Opcional: Aqui você pode decidir se quer ou não mover a imagem de volta para a galeria principal (o desafio extra de arrastar já cobre isso, mas esta é a remoção por clique).
        });
    }

    // 2. Implementação dos eventos Dropzone (Área de Favoritos)

    function setupDropzone(dropzoneElement) {
        // Permite o drop
        dropzoneElement.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropzoneElement.classList.add('drag-over');
            e.dataTransfer.dropEffect = 'move';
        });

        // Sair da área de drop
        dropzoneElement.addEventListener('dragleave', () => {
            dropzoneElement.classList.remove('drag-over');
        });

        // Soltar o item
        dropzoneElement.addEventListener('drop', (e) => {
            e.preventDefault();
            dropzoneElement.classList.remove('drag-over');

            if (!draggedItem) return;

            const imgId = draggedItem.dataset.imgId;
            const isComingFromFavorites = draggedItem.closest('#favorites');

            // Lógica para a seção FAVORITOS
            if (dropzoneElement.id === 'favorites') {
                const existingItem = favorites.querySelector(`[data-img-id="${imgId}"]`);

                if (existingItem && !isComingFromFavorites) {
                    alert('Esta imagem já está nos seus favoritos!');
                    return;
                }
                
                // Se estiver sendo movido *dentro* da galeria de favoritos (reorganizar - desafio avançado)
                if (isComingFromFavorites) {
                    // Lógica de reorganização é complexa. Para manter simples: apenas re-apenda o item.
                    favorites.appendChild(draggedItem);
                } else {
                    // Mover da galeria principal para favoritos
                    const favoriteItem = draggedItem.cloneNode(true);
                    
                    // Remove o evento 'click' anterior se houver e aplica o de remoção
                    favoriteItem.removeEventListener('click', addRemoveOnClick); 
                    addRemoveOnClick(favoriteItem);

                    favorites.appendChild(favoriteItem);
                }
                
                updateFavoritesCount();
                
            // Lógica para a seção GALERIA (Desafio Extra: Mover de volta)
            } else if (dropzoneElement.id === 'gallery') {
                if (isComingFromFavorites) {
                    // Remove o item da seção de favoritos
                    draggedItem.remove(); 
                    updateFavoritesCount();
                    // Como a galeria principal tem o item original, apenas removemos dos favoritos.
                }
            }
        });
    }

    // Inicializa os eventos
    setupDropzone(favorites);
    setupDropzone(gallery); // Adiciona a Galeria como um dropzone para mover de volta
    addDragEvents(gallery);
    
    // Inicializa a contagem ao carregar a página
    updateFavoritesCount();
});