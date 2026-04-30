class FavoritesManager {
    constructor() {
        this.favorites = [];
        this.storageKey = 'indie_market_favorites';
    }

    init() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                this.favorites = JSON.parse(stored);
            } catch (e) {
                this.favorites = [];
            }
        }
    }

    save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.favorites));
    }

    isFavorite(marketId) {
        return this.favorites.includes(marketId);
    }

    toggleFavorite(marketId) {
        const index = this.favorites.indexOf(marketId);
        if (index === -1) {
            this.favorites.push(marketId);
        } else {
            this.favorites.splice(index, 1);
        }
        this.save();
        return this.isFavorite(marketId);
    }

    addFavorite(marketId) {
        if (!this.isFavorite(marketId)) {
            this.favorites.push(marketId);
            this.save();
        }
        return true;
    }

    removeFavorite(marketId) {
        const index = this.favorites.indexOf(marketId);
        if (index !== -1) {
            this.favorites.splice(index, 1);
            this.save();
        }
        return true;
    }

    getFavorites() {
        return [...this.favorites];
    }

    clearAll() {
        this.favorites = [];
        this.save();
    }

    reorderFavorites(newOrder) {
        this.favorites = newOrder;
        this.save();
    }
}

export default FavoritesManager;
