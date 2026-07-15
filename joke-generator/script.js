// ============================================================================
// RANDOM JOKE GENERATOR - Professional Interactive Experience
// ============================================================================

class JokeGenerator {
    constructor() {
        this.apiUrl = 'https://v2.jokeapi.dev/joke';
        this.jokes = [];
        this.currentJoke = null;
        this.jokeCount = 0;
        this.favorites = [];
        this.isLoading = false;
        this.showingFavorites = false;
        
        this.init();
    }

    init() {
        this.loadFavorites();
        this.setupEventListeners();
        this.displayWelcomeMessage();
    }

    setupEventListeners() {
        // Main buttons
        document.getElementById('getJokeBtn').addEventListener('click', () => this.fetchJoke());
        document.getElementById('toggleFavBtn').addEventListener('click', () => this.toggleFavorites());
        document.getElementById('closeFavBtn').addEventListener('click', () => this.toggleFavorites());
        document.getElementById('clearFavBtn').addEventListener('click', () => this.clearAllFavorites());

        // Joke actions
        document.getElementById('copyBtn').addEventListener('click', () => this.copyJoke());
        document.getElementById('shareBtn').addEventListener('click', () => this.shareJoke());
        document.getElementById('favoriteBtn').addEventListener('click', () => this.toggleFavorite());

        // Category select
        document.getElementById('category').addEventListener('change', () => this.fetchJoke());
    }

    async fetchJoke() {
        if (this.isLoading) return;
        this.isLoading = true;

        const category = document.getElementById('category').value;
        const spinner = document.getElementById('loadingSpinner');
        spinner.style.display = 'flex';

        try {
            const url = category === 'any' 
                ? `${this.apiUrl}/Any?type=single,twopart`
                : `${this.apiUrl}/${this.capitalize(category)}?type=single,twopart`;

            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Failed to fetch joke');
            }

            const data = await response.json();

            if (data.error) {
                this.showToast('No jokes found in this category!');
                return;
            }

            this.currentJoke = data;
            this.jokeCount++;
            this.displayJoke(data);
            this.updateStats();

        } catch (error) {
            console.error('Error fetching joke:', error);
            this.showToast('Error fetching joke. Try again!', 'error');
        } finally {
            spinner.style.display = 'none';
            this.isLoading = false;
        }
    }

    displayJoke(joke) {
        const jokeTypeEl = document.getElementById('jokeType');
        const difficultyEl = document.getElementById('difficulty');
        const jokeTextEl = document.getElementById('jokeText');
        const jokeSetupEl = document.getElementById('jokeSetup');
        const jokePunchlineEl = document.getElementById('jokePunchline');

        // Set joke type
        jokeTypeEl.textContent = joke.category;

        // Set difficulty
        const difficultyColor = joke.difficulty === 'easy' ? 'easy' : 
                               joke.difficulty === 'medium' ? 'medium' : 'hard';
        difficultyEl.textContent = joke.difficulty ? joke.difficulty.toUpperCase() : 'UNKNOWN';
        difficultyEl.style.display = joke.difficulty ? 'inline-block' : 'none';

        // Display joke content
        if (joke.type === 'single') {
            jokeTextEl.textContent = joke.joke;
            jokeSetupEl.style.display = 'none';
            jokePunchlineEl.style.display = 'none';
        } else if (joke.type === 'twopart') {
            jokeTextEl.style.display = 'none';
            jokeSetupEl.textContent = joke.setup;
            jokeSetupEl.style.display = 'block';
            jokePunchlineEl.textContent = joke.delivery;
            jokePunchlineEl.style.display = 'block';
        }

        // Update favorite button
        this.updateFavoriteButton();

        // Animation
        jokeTextEl.style.animation = 'none';
        setTimeout(() => {
            jokeTextEl.style.animation = 'fadeIn 0.5s ease';
        }, 10);
    }

    displayWelcomeMessage() {
        const jokeTextEl = document.getElementById('jokeText');
        const jokeSetupEl = document.getElementById('jokeSetup');
        const jokePunchlineEl = document.getElementById('jokePunchline');
        const jokeTypeEl = document.getElementById('jokeType');
        const difficultyEl = document.getElementById('difficulty');

        jokeTextEl.textContent = '😂 Welcome to Joke Generator!';
        jokeSetupEl.style.display = 'none';
        jokePunchlineEl.style.display = 'none';
        jokeTypeEl.textContent = 'READY';
        difficultyEl.style.display = 'none';
    }

    copyJoke() {
        if (!this.currentJoke) return;

        let jokeText = '';
        if (this.currentJoke.type === 'single') {
            jokeText = this.currentJoke.joke;
        } else {
            jokeText = `${this.currentJoke.setup}\n${this.currentJoke.delivery}`;
        }

        navigator.clipboard.writeText(jokeText).then(() => {
            this.showToast('✓ Joke copied to clipboard!');
        }).catch(() => {
            this.showToast('Failed to copy', 'error');
        });
    }

    shareJoke() {
        if (!this.currentJoke) return;

        let jokeText = '';
        if (this.currentJoke.type === 'single') {
            jokeText = this.currentJoke.joke;
        } else {
            jokeText = `${this.currentJoke.setup}\n${this.currentJoke.delivery}`;
        }

        if (navigator.share) {
            navigator.share({
                title: 'Check out this joke!',
                text: jokeText
            }).catch(err => console.log('Share cancelled'));
        } else {
            this.showToast('Sharing not supported on this device');
        }
    }

    toggleFavorite() {
        if (!this.currentJoke) return;

        const isFavorited = this.favorites.some(fav => this.jokeEqual(fav, this.currentJoke));

        if (isFavorited) {
            this.favorites = this.favorites.filter(fav => !this.jokeEqual(fav, this.currentJoke));
            this.showToast('♡ Removed from favorites');
        } else {
            this.favorites.push(this.currentJoke);
            this.showToast('♥ Added to favorites!');
        }

        this.saveFavorites();
        this.updateFavoriteButton();
        this.updateStats();
    }

    jokeEqual(joke1, joke2) {
        if (joke1.type === 'single' && joke2.type === 'single') {
            return joke1.joke === joke2.joke;
        }
        if (joke1.type === 'twopart' && joke2.type === 'twopart') {
            return joke1.setup === joke2.setup && joke1.delivery === joke2.delivery;
        }
        return false;
    }

    updateFavoriteButton() {
        const favoriteBtn = document.getElementById('favoriteBtn');
        if (!this.currentJoke) return;

        const isFavorited = this.favorites.some(fav => this.jokeEqual(fav, this.currentJoke));
        if (isFavorited) {
            favoriteBtn.innerHTML = '<i class="fas fa-heart"></i> Favorited';
            favoriteBtn.style.background = 'var(--highlight-color)';
            favoriteBtn.style.color = 'white';
            favoriteBtn.style.borderColor = 'var(--highlight-color)';
        } else {
            favoriteBtn.innerHTML = '<i class="far fa-heart"></i> Favorite';
            favoriteBtn.style.background = 'rgba(0, 212, 255, 0.2)';
            favoriteBtn.style.color = 'var(--success-color)';
            favoriteBtn.style.borderColor = 'var(--success-color)';
        }
    }

    toggleFavorites() {
        const favSection = document.getElementById('favoritesSection');
        this.showingFavorites = !this.showingFavorites;

        if (this.showingFavorites) {
            this.displayFavorites();
            favSection.style.display = 'block';
        } else {
            favSection.style.display = 'none';
        }
    }

    displayFavorites() {
        const favoritesList = document.getElementById('favoritesList');

        if (this.favorites.length === 0) {
            favoritesList.innerHTML = '<p style="text-align: center; color: var(--text-color);">No favorites yet!</p>';
            return;
        }

        favoritesList.innerHTML = this.favorites.map((joke, index) => {
            let jokeText = '';
            if (joke.type === 'single') {
                jokeText = joke.joke;
            } else {
                jokeText = `${joke.setup} — ${joke.delivery}`;
            }

            return `
                <div class="favorite-item">
                    <div class="favorite-text">${this.escapeHtml(jokeText)}</div>
                    <div class="favorite-actions">
                        <button class="btn btn-secondary btn-small" onclick="jg.loadFavorite(${index})" title="Load this joke">
                            <i class="fas fa-share"></i>
                        </button>
                        <button class="btn btn-secondary btn-small" onclick="jg.removeFavorite(${index})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    loadFavorite(index) {
        this.currentJoke = this.favorites[index];
        this.displayJoke(this.currentJoke);
        this.toggleFavorites();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    removeFavorite(index) {
        this.favorites.splice(index, 1);
        this.saveFavorites();
        this.displayFavorites();
        this.updateStats();
        this.updateFavoriteButton();
        this.showToast('♡ Removed from favorites');
    }

    clearAllFavorites() {
        if (confirm('Are you sure? This will delete all your favorite jokes.')) {
            this.favorites = [];
            this.saveFavorites();
            this.displayFavorites();
            this.updateStats();
            this.updateFavoriteButton();
            this.showToast('✓ All favorites cleared');
        }
    }

    saveFavorites() {
        localStorage.setItem('jokeGeneratorFavorites', JSON.stringify(this.favorites));
    }

    loadFavorites() {
        const saved = localStorage.getItem('jokeGeneratorFavorites');
        if (saved) {
            this.favorites = JSON.parse(saved);
        }
    }

    updateStats() {
        document.getElementById('jokeCount').textContent = this.jokeCount;
        document.getElementById('favCount').textContent = this.favorites.length;
    }

    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.style.background = type === 'error' ? 'var(--danger-color)' : 'var(--success-color)';
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the Joke Generator
let jg;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        jg = new JokeGenerator();
    });
} else {
    jg = new JokeGenerator();
}
