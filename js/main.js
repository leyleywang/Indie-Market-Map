import MapModule from './modules/map.js';
import MarketManager from './modules/marketManager.js';
import FavoritesManager from './modules/favoritesManager.js';
import RoutePlanner from './modules/routePlanner.js';
import UIModule from './modules/uiModule.js';
import Toast from './modules/toast.js';

class IndieMarketApp {
    constructor() {
        this.mapModule = new MapModule();
        this.marketManager = new MarketManager();
        this.favoritesManager = new FavoritesManager();
        this.routePlanner = new RoutePlanner(this.marketManager);
        this.toast = new Toast();
        this.uiModule = null;
    }

    init() {
        this.marketManager.init();
        this.favoritesManager.init();
        
        this.mapModule.init();
        
        this.uiModule = new UIModule(
            this.mapModule,
            this.marketManager,
            this.favoritesManager,
            this.routePlanner,
            this.toast
        );
        
        this.uiModule.init();
        
        this.renderInitialMarkets();
        
        console.log('🏪 城市小众市集地图 App 已启动！');
    }

    renderInitialMarkets() {
        const markets = this.marketManager.getAllMarkets();
        
        markets.forEach(market => {
            this.mapModule.addMarketMarker(market, (m) => {
                this.uiModule.showMarketDetail(m.id);
            });
        });

        this.mapModule.locateUser();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new IndieMarketApp();
    app.init();
});

export default IndieMarketApp;
