class MarketManager {
    constructor() {
        this.markets = [];
        this.storageKey = 'indie_markets';
        this.sampleMarkets = [
            {
                id: 'market_001',
                name: '周末手作市集',
                category: 'handmade',
                address: '朝阳区798艺术区',
                lat: 39.9847,
                lng: 116.4950,
                openTime: '周六周日 10:00-18:00',
                features: '独立设计师品牌、手工皮具、陶瓷制品、原创首饰'
            },
            {
                id: 'market_002',
                name: '复古时光市集',
                category: 'vintage',
                address: '东城区南锣鼓巷',
                lat: 39.9420,
                lng: 116.4060,
                openTime: '每周六 11:00-19:00',
                features: '60-80年代服饰、复古相机、黑胶唱片、老玩具'
            },
            {
                id: 'market_003',
                name: '深夜食堂市集',
                category: 'food',
                address: '海淀区五道口',
                lat: 39.9920,
                lng: 116.3450,
                openTime: '周五周六 18:00-23:00',
                features: '各国美食、手作甜品、精酿啤酒、深夜食堂'
            },
            {
                id: 'market_004',
                name: '书香文创市集',
                category: 'cultural',
                address: '西城区什刹海',
                lat: 39.9470,
                lng: 116.3850,
                openTime: '周日 10:00-17:00',
                features: '独立出版物、手账本、插画周边、印章收集'
            },
            {
                id: 'market_005',
                name: '春日花卉手作市集',
                category: 'handmade',
                address: '丰台区世界公园',
                lat: 39.8060,
                lng: 116.2890,
                openTime: '春季周末 9:00-17:00',
                features: '干花制作、花艺教学、手工蜡烛、香皂制作'
            },
            {
                id: 'market_006',
                name: '老北京古着市集',
                category: 'vintage',
                address: '朝阳区三里屯',
                lat: 39.9330,
                lng: 116.4520,
                openTime: '每月第一周末 12:00-20:00',
                features: '民国服饰、军品收藏、复古配饰、品牌古着'
            }
        ];
    }

    init() {
        const stored = localStorage.getItem(this.storageKey);
        if (stored) {
            try {
                this.markets = JSON.parse(stored);
            } catch (e) {
                this.markets = this.sampleMarkets;
                this.save();
            }
        } else {
            this.markets = this.sampleMarkets;
            this.save();
        }
    }

    save() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.markets));
    }

    getAllMarkets() {
        return [...this.markets];
    }

    getMarketsByCategory(category) {
        if (category === 'all') {
            return this.getAllMarkets();
        }
        return this.markets.filter(m => m.category === category);
    }

    getMarketById(id) {
        return this.markets.find(m => m.id === id);
    }

    addMarket(marketData) {
        const market = {
            id: `market_${Date.now()}`,
            name: marketData.name,
            category: marketData.category,
            address: marketData.address,
            lat: marketData.lat,
            lng: marketData.lng,
            openTime: marketData.openTime || '',
            features: marketData.features || ''
        };

        this.markets.push(market);
        this.save();
        return market;
    }

    updateMarket(id, updates) {
        const index = this.markets.findIndex(m => m.id === id);
        if (index !== -1) {
            this.markets[index] = { ...this.markets[index], ...updates };
            this.save();
            return this.markets[index];
        }
        return null;
    }

    deleteMarket(id) {
        const index = this.markets.findIndex(m => m.id === id);
        if (index !== -1) {
            this.markets.splice(index, 1);
            this.save();
            return true;
        }
        return false;
    }

    searchMarkets(keyword) {
        const lowerKeyword = keyword.toLowerCase();
        return this.markets.filter(m => 
            m.name.toLowerCase().includes(lowerKeyword) ||
            m.address.toLowerCase().includes(lowerKeyword) ||
            m.features.toLowerCase().includes(lowerKeyword)
        );
    }

    getMarketsNearby(lat, lng, radiusKm = 5) {
        return this.markets.filter(market => {
            const distance = this.calculateDistance(lat, lng, market.lat, market.lng);
            return distance <= radiusKm;
        }).sort((a, b) => {
            const distA = this.calculateDistance(lat, lng, a.lat, a.lng);
            const distB = this.calculateDistance(lat, lng, b.lat, b.lng);
            return distA - distB;
        });
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLng = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLng/2) * Math.sin(dLng/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    getCategoryInfo(category) {
        const categories = {
            handmade: { name: '手作', icon: '🎨', color: '#ff6b6b' },
            vintage: { name: '古着', icon: '👜', color: '#a855f7' },
            food: { name: '美食', icon: '🍜', color: '#f59e0b' },
            cultural: { name: '文创', icon: '📚', color: '#4ecdc4' }
        };
        return categories[category] || categories.handmade;
    }
}

export default MarketManager;
