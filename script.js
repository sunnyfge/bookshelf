// Book data storage
let books = [];

// DOM elements
const bookForm = document.getElementById('bookForm');
const bookshelf = document.getElementById('bookshelf');
const titleInput = document.getElementById('title');
const imageUrlInput = document.getElementById('imageUrl');
const commentInput = document.getElementById('comment');

// Load books from localStorage on page load
function loadBooks() {
    const savedBooks = localStorage.getItem('bookshelfBooks');
    if (savedBooks) {
        books = JSON.parse(savedBooks);
        renderBooks();
    } else {
        showEmptyBookshelf();
    }
}

// Save books to localStorage
function saveBooks() {
    localStorage.setItem('bookshelfBooks', JSON.stringify(books));
}

// Show empty bookshelf message
function showEmptyBookshelf() {
    bookshelf.innerHTML = '<div class="empty-bookshelf">📚 書架還是空的，快來新增第一本書吧！</div>';
}

// Render all books
function renderBooks() {
    if (books.length === 0) {
        showEmptyBookshelf();
        return;
    }

    bookshelf.innerHTML = '';
    books.forEach((book, index) => {
        const bookElement = createBookElement(book, index);
        bookshelf.appendChild(bookElement);
    });
}

// Create a book element
function createBookElement(book, index) {
    const bookDiv = document.createElement('div');
    bookDiv.className = 'book';
    bookDiv.draggable = true;
    bookDiv.dataset.index = index;

    // Book cover
    const coverDiv = document.createElement('div');
    coverDiv.className = 'book-cover';
    if (book.imageUrl) {
        const img = document.createElement('img');
        img.src = book.imageUrl;
        img.alt = book.title;
        img.className = 'book-cover';
        img.onerror = function() {
            this.style.display = 'none';
            coverDiv.textContent = '📖';
        };
        coverDiv.appendChild(img);
    } else {
        coverDiv.textContent = '📖';
    }

    // Book title
    const titleDiv = document.createElement('div');
    titleDiv.className = 'book-title';
    titleDiv.textContent = book.title;

    // Star rating
    const starsDiv = document.createElement('div');
    starsDiv.className = 'book-stars';
    const stars = parseInt(book.stars) || 0;
    starsDiv.textContent = '⭐'.repeat(stars);

    // Comment
    const commentDiv = document.createElement('div');
    commentDiv.className = 'book-comment';
    commentDiv.textContent = book.comment || '';

    // Assemble book
    bookDiv.appendChild(coverDiv);
    bookDiv.appendChild(titleDiv);
    bookDiv.appendChild(starsDiv);
    bookDiv.appendChild(commentDiv);

    // Drag and drop event listeners
    bookDiv.addEventListener('dragstart', handleDragStart);
    bookDiv.addEventListener('dragend', handleDragEnd);
    bookDiv.addEventListener('dragover', handleDragOver);
    bookDiv.addEventListener('drop', handleDrop);
    bookDiv.addEventListener('dragenter', handleDragEnter);
    bookDiv.addEventListener('dragleave', handleDragLeave);

    return bookDiv;
}

// Handle form submission
bookForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    if (!title) {
        alert('請輸入書名！');
        titleInput.focus();
        return;
    }

    const imageUrl = imageUrlInput.value.trim();
    const stars = document.querySelector('input[name="stars"]:checked')?.value || '3';
    const comment = commentInput.value.trim();

    const newBook = {
        id: Date.now(),
        title: title,
        imageUrl: imageUrl,
        stars: stars,
        comment: comment
    };

    books.push(newBook);
    saveBooks();
    renderBooks();

    // Reset form
    bookForm.reset();
    document.getElementById('star3').checked = true; // Reset to default 3 stars
});

// Drag and Drop functionality
let draggedElement = null;
let draggedIndex = null;

function handleDragStart(e) {
    draggedElement = this;
    draggedIndex = parseInt(this.dataset.index);
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    bookshelf.classList.remove('drag-over');
    
    // Remove drag-over class from all books
    document.querySelectorAll('.book').forEach(book => {
        book.classList.remove('drag-over');
    });
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    if (this !== draggedElement) {
        this.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }

    if (draggedElement !== this) {
        const dropIndex = parseInt(this.dataset.index);
        
        // Reorder books array
        const [removed] = books.splice(draggedIndex, 1);
        books.splice(dropIndex, 0, removed);
        
        // Save and re-render
        saveBooks();
        renderBooks();
    }

    this.classList.remove('drag-over');
    return false;
}

// Initialize bookshelf drag and drop
bookshelf.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    this.classList.add('drag-over');
});

bookshelf.addEventListener('dragleave', function(e) {
    this.classList.remove('drag-over');
});

bookshelf.addEventListener('drop', function(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    
    // If dropped on empty space, move to end
    if (draggedElement && e.target === this) {
        const dropIndex = books.length;
        const draggedIndex = parseInt(draggedElement.dataset.index);
        
        const [removed] = books.splice(draggedIndex, 1);
        books.push(removed);
        
        saveBooks();
        renderBooks();
    }
});

// Load books when page loads
loadBooks();

