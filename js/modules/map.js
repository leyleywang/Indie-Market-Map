class MapModule {
    constructor() {
        this.map = null;
        this.markers = [];
        this.routeLayer = null;
        this.isSelectingLocation = false;
        this.selectedLocation = null;
        this.onLocationSelect = null;
    }

    init() {
        this.map = L.map('map', {
            zoomControl: true,
            attributionControl: true
        }).setView([39.9042, 116.4074], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors | 城市小众市集地图',
            maxZoom: 19
        }).addTo(this.map);

        this.bindEvents();
    }

    bindEvents() {
        this.map.on('click', (e) => {
            if (this.isSelectingLocation) {
                this.selectLocation(e.latlng);
            }
        });
    }

    enableLocationSelection(callback) {
        this.isSelectingLocation = true;
        this.onLocationSelect = callback;
        this.map.getContainer().style.cursor = 'crosshair';
    }

    disableLocationSelection() {
        this.isSelectingLocation = false;
        this.onLocationSelect = null;
        this.map.getContainer().style.cursor = '';
        this.clearSelectionMarker();
    }

    selectLocation(latlng) {
        this.selectedLocation = latlng;
        this.clearSelectionMarker();
        
        this.selectionMarker = L.marker(latlng, {
            icon: L.divIcon({
                className: 'selection-marker',
                html: `<div style="
                    width: 30px;
                    height: 30px;
                    background: linear-gradient(135deg, #ff6b6b, #ff8787);
                    border-radius: 50%;
                    border: 3px solid white;
                    box-shadow: 0 4px 15px rgba(255, 107, 107, 0.5);
                    animation: pulse 1.5s infinite;
                "></div>`,
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            })
        }).addTo(this.map);

        if (this.onLocationSelect) {
            this.onLocationSelect(latlng);
        }
    }

    clearSelectionMarker() {
        if (this.selectionMarker) {
            this.map.removeLayer(this.selectionMarker);
            this.selectionMarker = null;
        }
    }

    addMarketMarker(market, onClick) {
        const categoryIcons = {
            handmade: { icon: '🎨', color: '#ff6b6b' },
            vintage: { icon: '👜', color: '#a855f7' },
            food: { icon: '🍜', color: '#f59e0b' },
            cultural: { icon: '📚', color: '#4ecdc4' }
        };

        const category = categoryIcons[market.category] || categoryIcons.handmade;

        const customIcon = L.divIcon({
            className: 'market-marker',
            html: `<div style="
                width: 40px;
                height: 40px;
                background: ${category.color};
                border-radius: 50%;
                border: 3px solid white;
                box-shadow: 0 4px 15px ${category.color}40;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 18px;
                cursor: pointer;
                transition: transform 0.3s ease;
            ">${category.icon}</div>`,
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            popupAnchor: [0, -20]
        });

        const marker = L.marker([market.lat, market.lng], {
            icon: customIcon,
            title: market.name
        });

        marker.marketId = market.id;
        marker.market = market;

        const popupContent = this.createPopupContent(market);
        marker.bindPopup(popupContent, {
            maxWidth: 300,
            className: 'market-popup'
        });

        marker.on('click', () => {
            if (onClick) {
                onClick(market);
            }
        });

        marker.addTo(this.map);
        this.markers.push(marker);

        return marker;
    }

    createPopupContent(market) {
        const categoryNames = {
            handmade: '手作',
            vintage: '古着',
            food: '美食',
            cultural: '文创'
        };

        return `
            <div class="popup-content">
                <h3 class="popup-title">${market.name}</h3>
                <span class="popup-category">${categoryNames[market.category]}</span>
                <p class="popup-address">📍 ${market.address}</p>
                ${market.openTime ? `<p class="popup-time">⏰ ${market.openTime}</p>` : ''}
                <div class="popup-actions">
                    <button class="popup-btn popup-btn-detail" data-id="${market.id}">查看详情</button>
                    <button class="popup-btn popup-btn-favorite" data-id="${market.id}">收藏</button>
                </div>
            </div>
        `;
    }

    clearMarkers() {
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }

    showMarket(market) {
        const marker = this.markers.find(m => m.marketId === market.id);
        if (marker) {
            this.map.setView([market.lat, market.lng], 15);
            marker.openPopup();
        }
    }

    drawRoute(markets) {
        this.clearRoute();

        if (markets.length < 2) return;

        const latlngs = markets.map(m => [m.lat, m.lng]);

        this.routeLayer = L.polyline(latlngs, {
            color: '#ff6b6b',
            weight: 5,
            opacity: 0.8,
            smoothFactor: 1
        }).addTo(this.map);

        markets.forEach((market, index) => {
            L.divIcon({
                className: 'route-number',
                html: `<div style="
                    width: 28px;
                    height: 28px;
                    background: #ff6b6b;
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    font-weight: bold;
                    border: 3px solid white;
                    box-shadow: 0 4px 15px rgba(255, 107, 107, 0.5);
                ">${index + 1}</div>`,
                iconSize: [28, 28],
                iconAnchor: [14, 14]
            });
        });

        this.map.fitBounds(this.routeLayer.getBounds(), {
            padding: [50, 50]
        });
    }

    clearRoute() {
        if (this.routeLayer) {
            this.map.removeLayer(this.routeLayer);
            this.routeLayer = null;
        }
    }

    locateUser(callback) {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const latlng = [position.coords.latitude, position.coords.longitude];
                    this.map.setView(latlng, 14);
                    
                    L.marker(latlng, {
                        icon: L.divIcon({
                            className: 'user-location',
                            html: `<div style="
                                width: 20px;
                                height: 20px;
                                background: #4ecdc4;
                                border-radius: 50%;
                                border: 3px solid white;
                                box-shadow: 0 0 0 10px rgba(78, 205, 196, 0.3);
                            "></div>`,
                            iconSize: [20, 20],
                            iconAnchor: [10, 10]
                        })
                    }).addTo(this.map);

                    if (callback) {
                        callback(latlng);
                    }
                },
                (error) => {
                    console.error('无法获取位置:', error);
                    this.map.setView([39.9042, 116.4074], 12);
                }
            );
        } else {
            this.map.setView([39.9042, 116.4074], 12);
        }
    }

    setView(latlng, zoom = 14) {
        this.map.setView(latlng, zoom);
    }
}

export default MapModule;
