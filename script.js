
// =====================================
// MY READING JOURNAL
// =====================================

// LOAD BOOKS
let books = [];

try {
    books = JSON.parse(localStorage.getItem("myBooks")) || [];
} catch (error) {
    books = [];
}

// HTML ELEMENTS
const bookList = document.getElementById("bookList");
const modal = document.getElementById("bookModal");
const form = document.getElementById("bookForm");
const searchInput = document.getElementById("searchInput");

const addBookBtn = document.getElementById("addBookBtn");
const closeModalBtn = document.getElementById("closeModal");

const coverUpload = document.getElementById("coverUpload");
const coverInput = document.getElementById("cover");
const coverPreview = document.getElementById("coverPreview");

const genreInput = document.getElementById("genre");

const genreStats = document.getElementById("genreStats");
const calendarGrid = document.getElementById("calendarGrid");
const calendarMonth = document.getElementById("calendarMonth");

const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

let editingId = null;
let selectedCoverData = "";
let originalCover = "";

// CALENDAR DATE
let calendarDate = new Date();

const today = new Date();


// =====================================
// DATE HELPERS
// =====================================

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// =====================================
// SAVE BOOKS
// =====================================

function saveBooks() {
    localStorage.setItem("myBooks", JSON.stringify(books));
}


// =====================================
// IMAGE PREVIEW
// =====================================

function showCoverPreview(src) {
    if (!src) {
        coverPreview.style.display = "none";
        coverPreview.removeAttribute("src");
        return;
    }

    coverPreview.src = src;
    coverPreview.style.display = "block";

    coverPreview.onerror = () => {
        coverPreview.style.display = "none";
    };
}


// =====================================
// COMPRESS IMAGE
// =====================================

function compressImage(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = function(event) {
            const image = new Image();

            image.onload = function() {
                const maxWidth = 600;
                const maxHeight = 800;

                let width = image.width;
                let height = image.height;

                const scale = Math.min(
                    maxWidth / width,
                    maxHeight / height,
                    1
                );

                width = Math.round(width * scale);
                height = Math.round(height * scale);

                const canvas = document.createElement("canvas");

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, width, height);

                context.drawImage(image, 0, 0, width, height);

                resolve(
                    canvas.toDataURL("image/jpeg", 0.75)
                );
            };

            image.onerror = () => reject(
                new Error("Unable to load image.")
            );

            image.src = event.target.result;
        };

        reader.onerror = () => reject(
            new Error("Unable to read image.")
        );

        reader.readAsDataURL(file);
    });
}


// =====================================
// UPLOAD IMAGE
// =====================================

coverUpload.addEventListener("change", async function() {
    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Please select an image file.");
        this.value = "";
        return;
    }

    try {
        selectedCoverData = await compressImage(file);

        showCoverPreview(selectedCoverData);

        coverInput.value = "";

    } catch (error) {
        alert("Unable to upload this image. Please try another one.");
        console.error(error);
    }
});


// =====================================
// PREVIEW URL IMAGE
// =====================================

coverInput.addEventListener("input", function() {
    if (this.value.trim()) {
        selectedCoverData = "";
        showCoverPreview(this.value.trim());

    } else if (selectedCoverData) {
        showCoverPreview(selectedCoverData);

    } else {
        showCoverPreview(originalCover);
    }
});


// =====================================
// DASHBOARD
// =====================================

function updateDashboard() {
    document.getElementById("totalBooks").textContent =
        books.length;

    document.getElementById("readingBooks").textContent =
        books.filter(book => book.status === "Reading").length;

    document.getElementById("completedBooks").textContent =
        books.filter(book => book.status === "Completed").length;
}


// =====================================
// DISPLAY BOOKS
// =====================================

function displayBooks() {
    const keyword = searchInput.value.toLowerCase();

    const filtered = books.filter(book =>
        (book.title || "").toLowerCase().includes(keyword) ||
        (book.author || "").toLowerCase().includes(keyword) ||
        (book.genre || "").toLowerCase().includes(keyword)
    );

    bookList.innerHTML = "";

    if (filtered.length === 0) {
        bookList.textContent = books.length === 0
            ? "Your bookshelf is empty. Add your first book!"
            : "No books found.";
    }

    filtered.forEach(book => {
        const card = document.createElement("div");

        card.className = "book-card";

        // BOOK COVER
        if (book.cover) {
            const image = document.createElement("img");

            image.className = "book-cover";
            image.src = book.cover;
            image.alt = "Book cover";

            image.onerror = () => image.remove();

            card.appendChild(image);
        }

        // TITLE
        const title = document.createElement("h3");

        title.textContent = book.title || "Untitled";

        // AUTHOR
        const author = document.createElement("p");

        author.textContent =
            "Author: " + (book.author || "Unknown");

        // GENRE
        const genre = document.createElement("p");

        genre.textContent =
            "Genre: " + (book.genre || "Other");

        // STATUS
        const status = document.createElement("p");

        status.textContent =
            "Status: " + (book.status || "Want to Read");

        // READING PROGRESS
        const total = Number(book.totalPages) || 0;
        const read = Number(book.pagesRead) || 0;

        const progress = total > 0
            ? Math.min(100, Math.round(read / total * 100))
            : 0;

        const progressText = document.createElement("p");

        progressText.className = "progress-text";

        progressText.textContent = total > 0
            ? `${Math.min(read, total)} / ${total} pages (${progress}%)`
            : "Progress not set";

        const progressContainer = document.createElement("div");

        progressContainer.className = "progress-container";

        const progressBar = document.createElement("div");

        progressBar.className = "progress-bar";
        progressBar.style.width = progress + "%";

        progressContainer.appendChild(progressBar);

        // RATING
        const rating = document.createElement("p");

        rating.textContent =
            "Rating: " +
            (book.rating ? "⭐".repeat(book.rating) : "Not rated");

        // NOTES
        const notes = document.createElement("p");

        notes.textContent =
            "Notes: " + (book.notes || "No notes");

        // EDIT BUTTON
        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.onclick = () => editBook(book.id);

        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.onclick = () => deleteBook(book.id);

        card.append(
            title,
            author,
            genre,
            status,
            progressText,
            progressContainer,
            rating,
            notes,
            editButton,
            deleteButton
        );

        bookList.appendChild(card);
    });

    updateDashboard();
    updateGenreStatistics();
    renderCalendar();
}


// =====================================
// GENRE STATISTICS
// =====================================

function updateGenreStatistics() {
    genreStats.innerHTML = "";

    if (books.length === 0) {
        genreStats.textContent = "No reading statistics yet.";
        return;
    }

    const genreCounts = {};

    books.forEach(book => {
        const genre = book.genre || "Other";

        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
    });

    const sortedGenres = Object.entries(genreCounts)
        .sort((a, b) => b[1] - a[1]);

    sortedGenres.forEach(([genre, count]) => {
        const row = document.createElement("div");

        row.className = "genre-row";

        const name = document.createElement("span");

        name.textContent = genre;

        const track = document.createElement("div");

        track.className = "genre-track";

        const fill = document.createElement("div");

        fill.className = "genre-fill";

        fill.style.width =
            (count / books.length * 100) + "%";

        const number = document.createElement("span");

        number.textContent = count;

        track.appendChild(fill);

        row.append(name, track, number);

        genreStats.appendChild(row);
    });
}


// =====================================
// READING CALENDAR
// =====================================

function renderCalendar() {
    calendarGrid.innerHTML = "";

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    calendarMonth.textContent =
        calendarDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });

    const weekdays = [
        "Sun", "Mon", "Tue", "Wed",
        "Thu", "Fri", "Sat"
    ];

    // WEEKDAY HEADINGS
    weekdays.forEach(day => {
        const heading = document.createElement("div");

        heading.className = "calendar-weekday";
        heading.textContent = day;

        calendarGrid.appendChild(heading);
    });

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // EMPTY CELLS BEFORE DAY 1
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");

        calendarGrid.appendChild(empty);
    }

    // GET BOOK ACTIVITY DATES
    const activityDates = new Set();

    books.forEach(book => {
        if (book.createdAt) {
            activityDates.add(book.createdAt);
        }

        if (book.completedAt) {
            activityDates.add(book.completedAt);
        }
    });

    // CALENDAR DAYS
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);

        const dateKey = getDateKey(date);

        const dayElement = document.createElement("div");

        dayElement.className = "calendar-day";
        dayElement.textContent = day;

        if (activityDates.has(dateKey)) {
            dayElement.classList.add("has-activity");

            dayElement.title = "Book added or completed";
        }

        if (dateKey === getDateKey(today)) {
            dayElement.classList.add("today");
        }

        calendarGrid.appendChild(dayElement);
    }
}


// =====================================
// CALENDAR NAVIGATION
// =====================================

prevMonthBtn.addEventListener("click", function() {
    calendarDate.setMonth(calendarDate.getMonth() - 1);

    renderCalendar();
});

nextMonthBtn.addEventListener("click", function() {
    calendarDate.setMonth(calendarDate.getMonth() + 1);

    renderCalendar();
});


// =====================================
// OPEN ADD BOOK MODAL
// =====================================

function openModal() {
    form.reset();

    editingId = null;

    selectedCoverData = "";
    originalCover = "";

    document.getElementById("modalTitle").textContent =
        "Add New Book";

    showCoverPreview("");

    modal.classList.remove("hidden");
}


// =====================================
// CLOSE MODAL
// =====================================

function closeModal() {
    modal.classList.add("hidden");

    form.reset();

    editingId = null;

    selectedCoverData = "";
    originalCover = "";

    showCoverPreview("");
}


// ADD BUTTON
addBookBtn.addEventListener("click", openModal);


// CANCEL BUTTON
closeModalBtn.addEventListener("click", closeModal);


// =====================================
// SAVE BOOK
// =====================================

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();

    const author = document.getElementById("author").value.trim();

    const coverURL = coverInput.value.trim();

    const cover = coverURL ||
        selectedCoverData ||
        originalCover;

    const genre = genreInput.value;

    const status = document.getElementById("status").value;

    const totalPages =
        Number(document.getElementById("totalPages").value) || 0;

    const pagesRead =
        Number(document.getElementById("pagesRead").value) || 0;

    const rating =
        Number(document.getElementById("rating").value) || 0;

    const notes = document.getElementById("notes").value.trim();

    // VALIDATION
    if (!title || !author) {
        alert("Please enter book title and author.");
        return;
    }

    if (totalPages < 0 || pagesRead < 0 || pagesRead > totalPages) {
        alert("Please check your page numbers.");
        return;
    }

    if (rating < 0 || rating > 5) {
        alert("Rating must be between 1 and 5.");
        return;
    }

    const existingBook = editingId
        ? books.find(book => book.id === editingId)
        : null;

    const todayKey = getDateKey(new Date());

    const book = {
        id: editingId || String(Date.now()),

        title,
        author,
        cover,
        genre,
        status,

        totalPages,
        pagesRead,
        rating,
        notes,

        // KEEP ORIGINAL DATE WHEN EDITING
        createdAt: existingBook?.createdAt || todayKey,

        // RECORD COMPLETION DATE
        completedAt: status === "Completed"
            ? (existingBook?.completedAt || todayKey)
            : ""
    };

    if (status === "Completed" && totalPages > 0) {
        book.pagesRead = totalPages;
    }

    if (editingId) {
        const index = books.findIndex(b => b.id === editingId);

        if (index !== -1) {
            books[index] = book;
        }

    } else {
        books.push(book);
    }

    try {
        saveBooks();

        displayBooks();

        closeModal();

    } catch (error) {
        alert("Storage is full. Try using a smaller image.");

        console.error(error);
    }
});


// =====================================
// EDIT BOOK
// =====================================

function editBook(id) {
    const book = books.find(b => b.id === id);

    if (!book) return;

    editingId = id;

    selectedCoverData = "";

    originalCover = book.cover || "";

    document.getElementById("title").value =
        book.title || "";

    document.getElementById("author").value =
        book.author || "";

    coverInput.value = originalCover.startsWith("data:")
        ? ""
        : originalCover;

    genreInput.value = book.genre || "Other";

    document.getElementById("status").value =
        book.status || "Want to Read";

    document.getElementById("totalPages").value =
        book.totalPages || "";

    document.getElementById("pagesRead").value =
        book.pagesRead || "";

    document.getElementById("rating").value =
        book.rating || "";

    document.getElementById("notes").value =
        book.notes || "";

    showCoverPreview(originalCover);

    coverUpload.value = "";

    document.getElementById("modalTitle").textContent =
        "Edit Book";

    modal.classList.remove("hidden");
}


// =====================================
// DELETE BOOK
// =====================================

function deleteBook(id) {
    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    books = books.filter(book => book.id !== id);

    try {
        saveBooks();

        displayBooks();

    } catch (error) {
        alert("Unable to save changes.");

        console.error(error);
    }
}


// =====================================
// SEARCH
// =====================================

searchInput.addEventListener("input", displayBooks);


// =====================================
// INITIAL DISPLAY
// =====================================

displayBooks();

