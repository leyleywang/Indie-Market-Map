class RoutePlanner {
    constructor(marketManager) {
        this.marketManager = marketManager;
        this.selectedForRoute = [];
    }

    optimizeRoute(markets, startPoint = null) {
        if (markets.length <= 1) {
            return markets;
        }

        const unvisited = [...markets];
        const route = [];
        
        let currentPoint;
        if (startPoint) {
            currentPoint = startPoint;
        } else {
            currentPoint = unvisited.shift();
            route.push(currentPoint);
        }

        while (unvisited.length > 0) {
            let nearestIndex = 0;
            let nearestDistance = Infinity;

            unvisited.forEach((market, index) => {
                const distance = this.calculateDistance(
                    currentPoint.lat, currentPoint.lng,
                    market.lat, market.lng
                );
                if (distance < nearestDistance) {
                    nearestDistance = distance;
                    nearestIndex = index;
                }
            });

            currentPoint = unvisited.splice(nearestIndex, 1)[0];
            route.push(currentPoint);
        }

        return route;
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

    estimateTime(markets) {
        if (markets.length < 2) return 0;

        let totalDistance = 0;
        for (let i = 0; i < markets.length - 1; i++) {
            const distance = this.calculateDistance(
                markets[i].lat, markets[i].lng,
                markets[i+1].lat, markets[i+1].lng
            );
            totalDistance += distance;
        }

        const averageSpeed = 30;
        const estimatedHours = totalDistance / averageSpeed;
        
        return {
            distance: totalDistance.toFixed(1),
            hours: Math.floor(estimatedHours),
            minutes: Math.round((estimatedHours % 1) * 60)
        };
    }

    generateNavigationUrl(markets) {
        if (markets.length === 0) return null;

        if (markets.length === 1) {
            const market = markets[0];
            return `https://www.amap.com/search?query=${encodeURIComponent(market.name)}&location=${market.lng},${market.lat}`;
        }

        const origin = `${markets[0].lng},${markets[0].lat}`;
        const destination = `${markets[markets.length-1].lng},${markets[markets.length-1].lat}`;
        
        let waypoints = '';
        if (markets.length > 2) {
            waypoints = markets.slice(1, -1).map(m => `${m.lng},${m.lat}`).join('|');
        }

        let url = `https://www.amap.com/direction?origin=${origin}&destination=${destination}`;
        if (waypoints) {
            url += `&waypoints=${waypoints}`;
        }

        return url;
    }

    toggleForRoute(marketId) {
        const index = this.selectedForRoute.indexOf(marketId);
        if (index === -1) {
            this.selectedForRoute.push(marketId);
        } else {
            this.selectedForRoute.splice(index, 1);
        }
        return this.selectedForRoute.includes(marketId);
    }

    getSelectedForRoute() {
        return [...this.selectedForRoute];
    }

    clearSelection() {
        this.selectedForRoute = [];
    }

    getSelectedMarkets() {
        return this.selectedForRoute
            .map(id => this.marketManager.getMarketById(id))
            .filter(Boolean);
    }
}

export default RoutePlanner;
