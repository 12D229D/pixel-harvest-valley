// farm.js — Pixel Harvest Valley
// Lógica de agricultura, labranza, riego diario y crecimiento estacional de cultivos

const CROP_DATA = {
  wheat: {
    id: 'wheat',
    name: 'Trigo',
    seedId: 'wheat_seed',
    seedName: 'Semillas de Trigo',
    growthDays: 3, // Días totales para madurar
    seasons: ['Primavera', 'Verano', 'Otoño'],
    sellPrice: 35,
    seedPrice: 15,
    icon: '🌾',
    seedIcon: '🌱'
  },
  carrot: {
    id: 'carrot',
    name: 'Zanahoria',
    seedId: 'carrot_seed',
    seedName: 'Semillas de Zanahoria',
    growthDays: 4,
    seasons: ['Primavera', 'Otoño'],
    sellPrice: 50,
    seedPrice: 20,
    icon: '🥕',
    seedIcon: '🌱'
  },
  strawberry: {
    id: 'strawberry',
    name: 'Fresa',
    seedId: 'strawberry_seed',
    seedName: 'Semillas de Fresa',
    growthDays: 5,
    seasons: ['Primavera'],
    sellPrice: 85,
    seedPrice: 40,
    icon: '🍓',
    seedIcon: '🌱'
  },
  corn: {
    id: 'corn',
    name: 'Maíz',
    seedId: 'corn_seed',
    seedName: 'Semillas de Maíz',
    growthDays: 6,
    seasons: ['Verano', 'Otoño'],
    sellPrice: 110,
    seedPrice: 50,
    icon: '🌽',
    seedIcon: '🌱'
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Calabaza',
    seedId: 'pumpkin_seed',
    seedName: 'Semillas de Calabaza',
    growthDays: 7,
    seasons: ['Otoño'],
    sellPrice: 180,
    seedPrice: 80,
    icon: '🎃',
    seedIcon: '🌱'
  }
};

class FarmManager {
  constructor(tilemap) {
    this.tilemap = tilemap;
  }

  // Arar la tierra con la azada
  tillTile(x, y) {
    if (x < 0 || x >= this.tilemap.cols || y < 0 || y >= this.tilemap.rows) return false;
    
    // Solo se puede arar en pasto sin obstáculos
    if (this.tilemap.groundLayer[y][x] === 'grass' && !this.tilemap.objectLayer[y][x]) {
      const tile = this.tilemap.farmLayer[y][x];
      if (!tile.tilled) {
        tile.tilled = true;
        tile.watered = false;
        tile.crop = null;
        return true;
      }
    }
    return false;
  }

  // Regar la tierra con la regadera
  waterTile(x, y) {
    if (x < 0 || x >= this.tilemap.cols || y < 0 || y >= this.tilemap.rows) return false;
    
    const tile = this.tilemap.farmLayer[y][x];
    if (tile.tilled && !tile.watered) {
      tile.watered = true;
      return true;
    }
    return false;
  }

  // Sembrar una semilla en tierra arada
  plantSeed(x, y, cropType) {
    if (x < 0 || x >= this.tilemap.cols || y < 0 || y >= this.tilemap.rows) return false;
    
    const tile = this.tilemap.farmLayer[y][x];
    if (tile.tilled && !tile.crop) {
      tile.crop = {
        type: cropType,
        stage: 0,
        days: 0,
        totalDays: CROP_DATA[cropType].growthDays
      };
      return true;
    }
    return false;
  }

  // Cosechar fruto maduro
  harvestCrop(x, y) {
    if (x < 0 || x >= this.tilemap.cols || y < 0 || y >= this.tilemap.rows) return null;
    
    const tile = this.tilemap.farmLayer[y][x];
    if (tile.tilled && tile.crop && tile.crop.stage >= 3) {
      const harvestedType = tile.crop.type;
      tile.crop = null; // Cosechado y removido de la parcela
      return CROP_DATA[harvestedType];
    }
    return null;
  }

  // Limpiar rocas / tocones con pico o hacha
  clearObstacle(x, y, toolType) {
    if (x < 0 || x >= this.tilemap.cols || y < 0 || y >= this.tilemap.rows) return null;

    const obj = this.tilemap.objectLayer[y][x];
    if (!obj) return null;

    if (toolType === 'pickaxe' && obj === 'stone') {
      this.tilemap.objectLayer[y][x] = null;
      return { id: 'stone_item', name: 'Piedra', quantity: 2, icon: '🪨', price: 5 };
    }

    if (toolType === 'axe' && (obj === 'stump' || obj === 'tree')) {
      this.tilemap.objectLayer[y][x] = null;
      return { id: 'wood_item', name: 'Madera', quantity: 4, icon: '🪵', price: 8 };
    }

    return null;
  }

  // Avanzar un día en la granja: los cultivos regados crecen y el suelo se seca
  advanceDay(isRaining = false) {
    let cropsGrown = 0;
    let cropsReady = 0;

    for (let y = 0; y < this.tilemap.rows; y++) {
      for (let x = 0; x < this.tilemap.cols; x++) {
        const tile = this.tilemap.farmLayer[y][x];
        if (!tile.tilled) continue;

        // Si llovió, el suelo se riega automáticamente
        if (isRaining) {
          tile.watered = true;
        }

        // Si el cultivo estuvo regado, progresa su crecimiento
        if (tile.crop && tile.watered) {
          tile.crop.days += 1;
          const progress = tile.crop.days / tile.crop.totalDays;

          if (progress >= 1.0) {
            tile.crop.stage = 3; // Maduro
            cropsReady++;
          } else if (progress >= 0.6) {
            tile.crop.stage = 2; // Crecimiento avanzado
          } else if (progress >= 0.3) {
            tile.crop.stage = 1; // Pequeño brote
          }
          cropsGrown++;
        }

        // Secar la tierra para el nuevo día (a menos que siga lloviendo)
        tile.watered = isRaining;
      }
    }

    return { cropsGrown, cropsReady };
  }
}

window.CROP_DATA = CROP_DATA;
window.FarmManager = FarmManager;
