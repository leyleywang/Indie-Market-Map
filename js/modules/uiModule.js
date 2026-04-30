class UIModule {
    constructor(mapModule, marketManager, favoritesManager, routePlanner, toast) {
        this.map = mapModule;
        this.marketManager = marketManager;
        this.favorites = favoritesManager;
        this.routePlanner = routePlanner;
        this.toast = toast;
        this.currentCategory = 'all';
        this.currentMarket = null;
        this.selectedLocation = null;
        this.currentRoute = null;
        this.elements = {};
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.renderMarketList();
    }

    cacheElements() {
        this.elements = {
            addMarketBtn: document.getElementById('addMarketBtn'),
            showFavoritesBtn: document.getElementById('showFavoritesBtn'),
            showRouteBtn: document.getElementById('showRouteBtn'),
            locateMeBtn: document.getElementById('locateMeBtn'),
            refreshMarkersBtn: document.getElementById('refreshMarkersBtn'),
            categoryBtns: document.querySelectorAll('.category-btn'),
            marketList: document.getElementById('marketList'),
            addMarketModal: document.getElementById('addMarketModal'),
            addMarketForm: document.getElementById('addMarketForm'),
            selectedLocation: document.getElementById('selectedLocation'),
            marketName: document.getElementById('marketName'),
            marketCategory: document.getElementById('marketCategory'),
            marketAddress: document.getElementById('marketAddress'),
            marketOpenTime: document.getElementById('marketOpenTime'),
            marketFeatures: document.getElementById('marketFeatures'),
            favoritesModal: document.getElementById('favoritesModal'),
            favoritesList: document.getElementById('favoritesList'),
            createRouteBtn: document.getElementById('createRouteBtn'),
            routeModal: document.getElementById('routeModal'),
            routeContent: document.getElementById('routeContent'),
            navigateBtn: document.getElementById('navigateBtn'),
            marketDetailModal: document.getElementById('marketDetailModal'),
            detailMarketName: document.getElementById('detailMarketName'),
            detailCategoryIcon: document.getElementById('detailCategoryIcon'),
            detailCategoryName: document.getElementById('detailCategoryName'),
            detailAddress: document.getElementById('detailAddress'),
            detailOpenTime: document.getElementById('detailOpenTime'),
            detailFeatures: document.getElementById('detailFeatures'),
            toggleFavoriteBtn: document.getElementById('toggleFavoriteBtn'),
            favoriteText: document.getElementById('favoriteText'),
            navigateToMarketBtn: document.getElementById('navigateToMarketBtn'),
            modalCloses: document.querySelectorAll('.modal-close'),
            btnCancels: document.querySelectorAll('.btn-cancel')
        };
    }

    bindEvents() {
        this.elements.addMarketBtn.addEventListener('click', () => this.openAddMarketModal());
        
        this.elements.showFavoritesBtn.addEventListener('click', () => this.openFavoritesModal());
        
        this.elements.showRouteBtn.addEventListener('click', () => this.showCurrentRoute());
        
        this.elements.locateMeBtn.addEventListener('click', () => {
            this.map.locateUser((latlng) => {
                const nearbyMarkets = this.marketManager.getMarketsNearby(latlng[0], latlng[1], 10);
                this.renderMarketList(nearbyMarkets);
            });
        });

        this.elements.refreshMarkersBtn.addEventListener('click', () => {
            this.refreshMarkers();
        });

        this.elements.categoryBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setCategory(btn.dataset.category);
            });
        });

        this.elements.addMarketForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddMarket();
        });

        this.elements.createRouteBtn.addEventListener('click', () => {
            this.createOptimizedRoute();
        });

        this.elements.navigateBtn.addEventListener('click', () => {
            this.navigateToRoute();
        });

        this.elements.toggleFavoriteBtn.addEventListener('click', () => {
            if (this.currentMarket) {
                this.toggleMarketFavorite(this.currentMarket.id);
            }
        });

        this.elements.navigateToMarketBtn.addEventListener('click', () => {
            if (this.currentMarket) {
                this.navigateToMarket(this.currentMarket);
            }
        });

        this.elements.modalCloses.forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        this.elements.btnCancels.forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeAllModals();
            });
        });

        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.classList.remove('active');
                    if (modal === this.elements.addMarketModal) {
                        this.map.disableLocationSelection();
                    }
                }
            });
        });

        document.addEventListener('click', (e) => {
            const detailBtn = e.target.closest('.popup-btn-detail');
            const favoriteBtn = e.target.closest('.popup-btn-favorite');
            
            if (detailBtn) {
                const marketId = detailBtn.dataset.id;
                this.showMarketDetail(marketId);
            }
            
            if (favoriteBtn) {
                const marketId = favoriteBtn.dataset.id;
                this.toggleMarketFavorite(marketId);
            }
        });
    }

    setCategory(category) {
        this.currentCategory = category;
        
        this.elements.categoryBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });

        const markets = this.marketManager.getMarketsByCategory(category);
        this.renderMarketList(markets);
        this.refreshMarkers(markets);
    }

    renderMarketList(markets = null) {
        const marketsToRender = markets || this.marketManager.getMarketsByCategory(this.currentCategory);
        
        if (marketsToRender.length === 0) {
            this.elements.marketList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🔍</div>
                    <div class="empty-state-text">暂无市集</div>
                    <div class="empty-state-hint">点击"发现新市集"添加第一个市集</div>
                </div>
            `;
            return;
        }

        this.elements.marketList.innerHTML = marketsToRender.map(market => {
            const category = this.marketManager.getCategoryInfo(market.category);
            const isFavorite = this.favorites.isFavorite(market.id);
            
            return `
                <div class="market-card" data-id="${market.id}">
                    <div class="market-card-header">
                        <div>
                            <h4 class="market-card-title">${market.name}</h4>
                            <div class="market-card-category">
                                <span>${category.icon}</span>
                                <span>${category.name}</span>
                            </div>
                        </div>
                        <button class="market-card-favorite ${isFavorite ? 'active' : ''}" data-id="${market.id}">
                            ${isFavorite ? '❤️' : '🤍'}
                        </button>
                    </div>
                    <div class="market-card-address">
                        📍 ${market.address}
                    </div>
                    ${market.openTime ? `<div class="market-card-time">⏰ ${market.openTime}</div>` : ''}
                </div>
            `;
        }).join('');

        this.bindMarketListEvents();
    }

    bindMarketListEvents() {
        const cards = this.elements.marketList.querySelectorAll('.market-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.market-card-favorite')) {
                    const marketId = card.dataset.id;
                    const market = this.marketManager.getMarketById(marketId);
                    if (market) {
                        this.map.showMarket(market);
                    }
                }
            });
        });

        const favoriteBtns = this.elements.marketList.querySelectorAll('.market-card-favorite');
        favoriteBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const marketId = btn.dataset.id;
                this.toggleMarketFavorite(marketId);
            });
        });
    }

    toggleMarketFavorite(marketId) {
        const isFavorite = this.favorites.toggleFavorite(marketId);
        this.renderMarketList();
        
        const market = this.marketManager.getMarketById(marketId);
        if (market) {
            this.refreshMarkers();
        }

        if (this.currentMarket && this.currentMarket.id === marketId) {
            this.updateFavoriteButton(isFavorite);
        }
    }

    updateFavoriteButton(isFavorite) {
        const btn = this.elements.toggleFavoriteBtn;
        const text = this.elements.favoriteText;
        
        btn.classList.toggle('active', isFavorite);
        text.textContent = isFavorite ? '已收藏' : '收藏';
    }

    refreshMarkers(markets = null) {
        const marketsToRender = markets || this.marketManager.getMarketsByCategory(this.currentCategory);
        this.map.clearMarkers();
        
        marketsToRender.forEach(market => {
            this.map.addMarketMarker(market, (m) => {
                this.showMarketDetail(m.id);
            });
        });
    }

    openAddMarketModal() {
        this.elements.addMarketModal.classList.add('active');
        this.elements.addMarketForm.reset();
        this.selectedLocation = null;
        this.elements.selectedLocation.textContent = '未选择位置';
        this.elements.selectedLocation.parentElement.classList.remove('active');
        
        this.map.enableLocationSelection((latlng) => {
            this.selectedLocation = latlng;
            this.elements.selectedLocation.textContent = `纬度: ${latlng.lat.toFixed(4)}, 经度: ${latlng.lng.toFixed(4)}`;
            this.elements.selectedLocation.parentElement.classList.add('active');
        });
    }

    handleAddMarket() {
        if (!this.selectedLocation) {
            this.toast.warning('请在地图上点击选择市集位置');
            return;
        }

        const marketData = {
            name: this.elements.marketName.value.trim(),
            category: this.elements.marketCategory.value,
            address: this.elements.marketAddress.value.trim(),
            lat: this.selectedLocation.lat,
            lng: this.selectedLocation.lng,
            openTime: this.elements.marketOpenTime.value.trim(),
            features: this.elements.marketFeatures.value.trim()
        };

        if (!marketData.name || !marketData.category || !marketData.address) {
            this.toast.warning('请填写必填项');
            return;
        }

        const newMarket = this.marketManager.addMarket(marketData);
        
        this.closeAllModals();
        this.map.disableLocationSelection();
        
        this.setCategory('all');
        this.map.showMarket(newMarket);
        this.toast.success('市集添加成功！');
    }

    openFavoritesModal() {
        this.routePlanner.clearSelection();
        this.renderFavoritesList();
        this.elements.favoritesModal.classList.add('active');
    }

    renderFavoritesList() {
        const favoriteIds = this.favorites.getFavorites();
        
        if (favoriteIds.length === 0) {
            if (this.currentRoute && this.currentRoute.length > 0) {
                this.map.clearRoute();
                this.currentRoute = null;
                this.toast.info('收藏已清空，打卡路线已移除');
            }
            
            this.elements.favoritesList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">💝</div>
                    <div class="empty-state-text">暂无收藏</div>
                    <div class="empty-state-hint">点击市集卡片上的心形图标收藏喜欢的市集</div>
                </div>
            `;
            return;
        }

        const markets = favoriteIds
            .map(id => this.marketManager.getMarketById(id))
            .filter(Boolean);

        const selectedForRoute = this.routePlanner.getSelectedForRoute();

        this.elements.favoritesList.innerHTML = markets.map(market => {
            const category = this.marketManager.getCategoryInfo(market.category);
            const isSelected = selectedForRoute.includes(market.id);
            
            return `
                <div class="favorite-item ${isSelected ? 'selected' : ''}" data-id="${market.id}">
                    ${isSelected ? `<div class="favorite-number">${selectedForRoute.indexOf(market.id) + 1}</div>` : ''}
                    <div class="favorite-info">
                        <div class="favorite-name">${market.name}</div>
                        <div class="favorite-address">${category.icon} ${category.name} | ${market.address}</div>
                    </div>
                    <button class="favorite-remove" data-id="${market.id}">✕</button>
                </div>
            `;
        }).join('');

        this.bindFavoritesEvents();
    }

    bindFavoritesEvents() {
        const items = this.elements.favoritesList.querySelectorAll('.favorite-item');
        items.forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.favorite-remove')) {
                    const marketId = item.dataset.id;
                    this.routePlanner.toggleForRoute(marketId);
                    this.renderFavoritesList();
                }
            });
        });

        const removeBtns = this.elements.favoritesList.querySelectorAll('.favorite-remove');
        removeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const marketId = btn.dataset.id;
                const market = this.marketManager.getMarketById(marketId);
                
                this.favorites.removeFavorite(marketId);
                
                const wasInRoute = this.routePlanner.selectedForRoute.includes(marketId);
                this.routePlanner.selectedForRoute = this.routePlanner.selectedForRoute.filter(id => id !== marketId);
                
                if (wasInRoute && this.currentRoute) {
                    const marketInRoute = this.currentRoute.some(m => m.id === marketId);
                    if (marketInRoute) {
                        this.map.clearRoute();
                        this.currentRoute = null;
                        this.toast.info('由于市集已移除，打卡路线已清空');
                    }
                }
                
                this.renderFavoritesList();
                this.renderMarketList();
                this.toast.success(`已取消收藏「${market?.name || '市集'}」`);
            });
        });
    }

    createOptimizedRoute() {
        const selectedMarkets = this.routePlanner.getSelectedMarkets();
        
        if (selectedMarkets.length === 0) {
            this.toast.warning('请先选择要加入路线的市集');
            return;
        }

        const optimizedRoute = this.routePlanner.optimizeRoute(selectedMarkets);
        
        this.map.drawRoute(optimizedRoute);
        
        this.renderRouteModal(optimizedRoute);
        
        this.elements.favoritesModal.classList.remove('active');
        this.elements.routeModal.classList.add('active');
    }

    renderRouteModal(markets) {
        const estimate = this.routePlanner.estimateTime(markets);
        
        let html = `
            <div class="route-summary">
                <div class="summary-item">
                    <span class="summary-icon">📍</span>
                    <span class="summary-text">共 ${markets.length} 个市集</span>
                </div>
                ${estimate ? `
                <div class="summary-item">
                    <span class="summary-icon">🚗</span>
                    <span class="summary-text">约 ${estimate.distance} 公里</span>
                </div>
                <div class="summary-item">
                    <span class="summary-icon">⏱</span>
                    <span class="summary-text">预计 ${estimate.hours > 0 ? estimate.hours + '小时' : ''} ${estimate.minutes} 分钟</span>
                </div>
                ` : ''}
            </div>
            <div class="route-steps">
        `;

        markets.forEach((market, index) => {
            const category = this.marketManager.getCategoryInfo(market.category);
            const isFirst = index === 0;
            const isLast = index === markets.length - 1;
            html += `
                <div class="route-step" data-first="${isFirst}" data-last="${isLast}">
                    <div class="route-step-indicator">
                        <div class="route-step-dot"></div>
                        ${!isLast ? '<div class="route-step-line"></div>' : ''}
                    </div>
                    <div class="route-step-number">${index + 1}</div>
                    <div class="route-step-info">
                        <div class="route-step-name">${market.name}</div>
                        <div class="route-step-address">${category.icon} ${category.name} | ${market.address}</div>
                        ${market.openTime ? `<div class="route-step-time">⏰ ${market.openTime}</div>` : ''}
                    </div>
                </div>
            `;
        });

        html += '</div>';
        
        this.elements.routeContent.innerHTML = html;
        this.currentRoute = markets;
    }

    showCurrentRoute() {
        const selectedForRoute = this.routePlanner.getSelectedForRoute();
        
        if (selectedForRoute.length === 0) {
            this.toast.warning('请先在"我的收藏"中选择要加入路线的市集');
            return;
        }

        const markets = this.routePlanner.getSelectedMarkets();
        const optimizedRoute = this.routePlanner.optimizeRoute(markets);
        
        this.map.drawRoute(optimizedRoute);
        this.renderRouteModal(optimizedRoute);
        this.elements.routeModal.classList.add('active');
    }

    navigateToRoute() {
        if (this.currentRoute && this.currentRoute.length > 0) {
            const url = this.routePlanner.generateNavigationUrl(this.currentRoute);
            if (url) {
                window.open(url, '_blank');
            }
        }
    }

    navigateToMarket(market) {
        const url = this.routePlanner.generateNavigationUrl([market]);
        if (url) {
            window.open(url, '_blank');
        }
    }

    showMarketDetail(marketId) {
        const market = this.marketManager.getMarketById(marketId);
        if (!market) return;

        this.currentMarket = market;
        const category = this.marketManager.getCategoryInfo(market.category);
        const isFavorite = this.favorites.isFavorite(market.id);

        this.elements.detailMarketName.textContent = market.name;
        this.elements.detailCategoryIcon.textContent = category.icon;
        this.elements.detailCategoryName.textContent = category.name;
        this.elements.detailAddress.textContent = market.address;
        this.elements.detailOpenTime.textContent = market.openTime || '暂无信息';
        this.elements.detailFeatures.textContent = market.features || '暂无描述';

        this.updateFavoriteButton(isFavorite);

        this.elements.marketDetailModal.classList.add('active');
        this.map.showMarket(market);
    }

    closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        this.map.disableLocationSelection();
    }
}

export default UIModule;
