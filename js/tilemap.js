// tilemap.js — Pixel Harvest Valley
// Motor de renderizado en Canvas 2D con capas, losetas pixel-art procedurales y colisiones

class Tilemap {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;

    this.cols = 30;
    this.rows = 19;
    this.tileSize = 32;

    this.mapWidth = this.cols * this.tileSize;
    this.mapHeight = this.rows * this.tileSize;

    // Capa de Suelo: 'grass', 'water', 'path', 'dirt'
    this.groundLayer = [];
    // Capa de Objetos / Colisiones: null, 'stone', 'tree', 'stump', 'fence', 'house', 'shipping_bin', 'bed'
    this.objectLayer = [];
    // Capa de Labranza: { tilled: boolean, watered: boolean, crop: null | { type, stage, days } }
    this.farmLayer = [];

    this.initMap();
  }

  initMap() {
    for (let y = 0; y < this.rows; y++) {
      this.groundLayer[y] = [];
      this.objectLayer[y] = [];
      this.farmLayer[y] = [];

      for (let x = 0; x < this.cols; x++) {
        // Generar río en la zona derecha (x: 25 a 29)
        if (x >= 26) {
          this.groundLayer[y][x] = 'water';
          this.objectLayer[y][x] = null;
        } 
        // Camino de piedra / tierra frente a la casa
        else if (y === 6 && x >= 4 && x <= 18) {
          this.groundLayer[y][x] = 'path';
          this.objectLayer[y][x] = null;
        } 
        else if (x === 8 && y >= 6 && y <= 16) {
          this.groundLayer[y][x] = 'path';
          this.objectLayer[y][x] = null;
        } 
        // Suelo de pasto por defecto
        else {
          this.groundLayer[y][x] = 'grass';
          this.objectLayer[y][x] = null;
        }

        this.farmLayer[y][x] = {
          tilled: false,
          watered: false,
          crop: null
        };
      }
    }

    // Edificio: Casa del granjero (esquina superior izquierda, x: 2 a 6, y: 1 a 4)
    for (let cy = 1; cy <= 4; cy++) {
      for (let cx = 2; cx <= 6; cx++) {
        this.objectLayer[cy][cx] = 'house';
      }
    }
    // Entrada / Cama de la casa
    this.objectLayer[4][4] = 'door'; // Punto de descanso/dormir

    // Cofre de envíos / Shipping Bin (al lado de la casa en x: 8, y: 4)
    this.objectLayer[4][8] = 'shipping_bin';

    // Parcela agrícola inicial arada en el centro (x: 11 a 17, y: 8 a 13)
    for (let fy = 8; fy <= 13; fy++) {
      for (let fx = 11; fx <= 17; fx++) {
        this.farmLayer[fy][fx].tilled = true;
      }
    }

    // Algunos árboles iniciales
    this.objectLayer[2][12] = 'tree';
    this.objectLayer[2][16] = 'tree';
    this.objectLayer[2][20] = 'tree';
    this.objectLayer[15][3] = 'tree';
    this.objectLayer[17][5] = 'tree';

    // Algunas rocas para picar
    this.objectLayer[10][3] = 'stone';
    this.objectLayer[11][4] = 'stone';
    this.objectLayer[16][15] = 'stone';
    this.objectLayer[16][16] = 'stone';

    // Tocones de madera
    this.objectLayer[14][22] = 'stump';
    this.objectLayer[15][21] = 'stump';

    // Valla de campo
    for (let fx = 10; fx <= 18; fx++) {
      if (fx !== 14) { // Entrada abierta a la parcela
        this.objectLayer[7][fx] = 'fence';
      }
    }
  }

  // Verifica si una coordenada de loseta es transitable
  isWalkable(tileX, tileY) {
    if (tileX < 0 || tileX >= this.cols || tileY < 0 || tileY >= this.rows) {
      return false;
    }

    // Agua no es caminable
    if (this.groundLayer[tileY][tileX] === 'water') {
      return false;
    }

    const obj = this.objectLayer[tileY][tileX];
    if (obj) {
      // La puerta es transitable (permite interactuar para dormir)
      if (obj === 'door') return true;
      return false;
    }

    return true;
  }

  // Comprueba si un tile es agua
  isWater(tileX, tileY) {
    if (tileX < 0 || tileX >= this.cols || tileY < 0 || tileY >= this.rows) return false;
    return this.groundLayer[tileY][tileX] === 'water';
  }

  // Dibujo procedural pixel-art de las capas
  render(player, camera) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const ts = this.tileSize;

    // 1. CAPA DE SUELO
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const px = x * ts;
        const py = y * ts;
        const ground = this.groundLayer[y][x];

        if (ground === 'grass') {
          ctx.fillStyle = '#4c8c2b';
          ctx.fillRect(px, py, ts, ts);

          // Detalles sutiles de hierba
          ctx.fillStyle = '#599f34';
          if ((x + y) % 3 === 0) {
            ctx.fillRect(px + 4, py + 8, 2, 4);
            ctx.fillRect(px + 18, py + 20, 2, 4);
          } else if ((x * y) % 5 === 0) {
            ctx.fillRect(px + 12, py + 6, 3, 2);
            ctx.fillRect(px + 22, py + 14, 2, 3);
          }
        } else if (ground === 'path') {
          ctx.fillStyle = '#9b7653';
          ctx.fillRect(px, py, ts, ts);
          ctx.fillStyle = '#af8964';
          ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4);
          ctx.fillStyle = '#7a5a3a';
          ctx.fillRect(px + 6, py + 8, 4, 3);
          ctx.fillRect(px + 18, py + 18, 5, 4);
        } else if (ground === 'water') {
          ctx.fillStyle = '#2f7bbd';
          ctx.fillRect(px, py, ts, ts);
          // Olas suaves animadas
          const time = Date.now() * 0.003;
          const waveOff = Math.sin(time + y * 0.5) * 4;
          ctx.fillStyle = '#4da2e3';
          ctx.fillRect(px + 4 + waveOff, py + 8, 8, 2);
          ctx.fillRect(px + 14 - waveOff, py + 20, 10, 2);
        }

        // 2. CAPA DE LABRANZA (Tierra arada y regada)
        const farm = this.farmLayer[y][x];
        if (farm.tilled) {
          ctx.fillStyle = farm.watered ? '#422818' : '#6f4e37';
          ctx.fillRect(px + 2, py + 2, ts - 4, ts - 4);

          // Surcos de azada
          ctx.fillStyle = farm.watered ? '#2d1a0e' : '#523824';
          ctx.fillRect(px + 4, py + 8, ts - 8, 3);
          ctx.fillRect(px + 4, py + 16, ts - 8, 3);
          ctx.fillRect(px + 4, py + 24, ts - 8, 3);

          // Renderizar cultivo si existe
          if (farm.crop) {
            this.renderCrop(ctx, px, py, farm.crop);
          }
        }
      }
    }

    // 3. CAPA DE OBJETOS ESTÁTICOS
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        const px = x * ts;
        const py = y * ts;
        const obj = this.objectLayer[y][x];

        if (!obj) continue;

        if (obj === 'stone') {
          // Roca gris pixel-art
          ctx.fillStyle = '#707780';
          ctx.beginPath();
          ctx.roundRect(px + 6, py + 8, 20, 18, 6);
          ctx.fill();
          ctx.fillStyle = '#969da8';
          ctx.fillRect(px + 10, py + 10, 8, 4);
          ctx.fillStyle = '#4b5057';
          ctx.fillRect(px + 12, py + 20, 10, 4);
        } else if (obj === 'stump') {
          // Tocón de madera
          ctx.fillStyle = '#78472a';
          ctx.fillRect(px + 6, py + 12, 20, 16);
          ctx.fillStyle = '#ba825d';
          ctx.beginPath();
          ctx.ellipse(px + 16, py + 12, 10, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#5c331a';
          ctx.fillRect(px + 14, py + 10, 4, 3);
        } else if (obj === 'fence') {
          // Valla de madera
          ctx.fillStyle = '#a66e44';
          ctx.fillRect(px + 4, py + 6, 6, 22);
          ctx.fillRect(px + 22, py + 6, 6, 22);
          ctx.fillStyle = '#be8357';
          ctx.fillRect(px + 2, py + 10, 28, 5);
          ctx.fillRect(px + 2, py + 18, 28, 5);
        } else if (obj === 'shipping_bin') {
          // Cofre grande de envíos
          ctx.fillStyle = '#613318';
          ctx.fillRect(px + 2, py + 4, 28, 24);
          ctx.fillStyle = '#8f4f24';
          ctx.fillRect(px + 4, py + 6, 24, 8); // Tapa
          ctx.fillStyle = '#daa520';
          ctx.fillRect(px + 13, py + 14, 6, 7); // Cerrojo dorado
        } else if (obj === 'tree') {
          // Tronco y copa
          ctx.fillStyle = '#694125';
          ctx.fillRect(px + 12, py + 14, 8, 16);
          // Follaje redondo frondoso
          ctx.fillStyle = '#2d6a23';
          ctx.beginPath();
          ctx.arc(px + 16, py + 8, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#3c8c2f';
          ctx.beginPath();
          ctx.arc(px + 14, py + 6, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#53b842';
          ctx.beginPath();
          ctx.arc(px + 12, py + 4, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. CASA COMPLETA (Renderizada en bloque de 5x4)
    this.renderHouse(ctx, 2 * ts, 1 * ts);

    // 5. RENDERIZAR JUGADOR (GRANJERO)
    player.render(ctx);

    // 6. INDICADOR DE SELECCIÓN / RETÍCULA DE ACCIÓN
    this.renderTargetReticle(ctx, player);
  }

  renderHouse(ctx, hx, hy) {
    // Paredes de cabaña de troncos
    ctx.fillStyle = '#7a421d';
    ctx.fillRect(hx, hy + 32, 160, 96);

    // Techo a dos aguas rojo/teja
    ctx.fillStyle = '#a63328';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy + 36);
    ctx.lineTo(hx + 80, hy - 16);
    ctx.lineTo(hx + 170, hy + 36);
    ctx.closePath();
    ctx.fill();

    // Borde de techo
    ctx.fillStyle = '#782119';
    ctx.fillRect(hx - 12, hy + 32, 184, 8);

    // Ventanas con luz cálida
    ctx.fillStyle = '#ffd56b';
    ctx.fillRect(hx + 24, hy + 50, 24, 24);
    ctx.fillRect(hx + 112, hy + 50, 24, 24);
    ctx.fillStyle = '#5a3014';
    ctx.fillRect(hx + 35, hy + 50, 2, 24);
    ctx.fillRect(hx + 24, hy + 61, 24, 2);
    ctx.fillRect(hx + 123, hy + 50, 2, 24);
    ctx.fillRect(hx + 112, hy + 61, 24, 2);

    // Puerta de entrada (punto para dormir / guardar)
    ctx.fillStyle = '#4a250e';
    ctx.fillRect(hx + 66, hy + 64, 28, 48);
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(hx + 90, hy + 90, 3, 0, Math.PI * 2);
    ctx.fill();

    // Chimenea con humo
    ctx.fillStyle = '#595959';
    ctx.fillRect(hx + 130, hy - 4, 16, 26);
  }

  // Renderiza cultivos según su etapa (0: semilla, 1: brote, 2: crecimiento, 3: maduro)
  renderCrop(ctx, px, py, crop) {
    const stage = crop.stage;
    const type = crop.type;

    if (stage === 0) {
      // Semillas en la tierra
      ctx.fillStyle = '#c79c5e';
      ctx.fillRect(px + 10, py + 14, 3, 3);
      ctx.fillRect(px + 18, py + 16, 3, 3);
      ctx.fillRect(px + 14, py + 20, 3, 3);
    } else if (stage === 1) {
      // Pequeño brote verde
      ctx.fillStyle = '#7ac943';
      ctx.fillRect(px + 15, py + 14, 3, 10);
      ctx.fillRect(px + 12, py + 12, 4, 3);
      ctx.fillRect(px + 17, py + 12, 4, 3);
    } else if (stage === 2) {
      // Planta en crecimiento medio
      ctx.fillStyle = '#51a329';
      ctx.fillRect(px + 14, py + 8, 4, 18);
      ctx.fillRect(px + 9, py + 11, 6, 4);
      ctx.fillRect(px + 17, py + 14, 6, 4);
    } else if (stage >= 3) {
      // Fruto maduro listo para cosechar
      // Tallo
      ctx.fillStyle = '#3e8020';
      ctx.fillRect(px + 14, py + 8, 4, 18);

      if (type === 'wheat') {
        // Trigo dorado
        ctx.fillStyle = '#f5c842';
        ctx.fillRect(px + 11, py + 6, 10, 14);
        ctx.fillStyle = '#e0aa22';
        ctx.fillRect(px + 13, py + 8, 6, 10);
      } else if (type === 'carrot') {
        // Zanahoria naranja asomando
        ctx.fillStyle = '#ff7b1a';
        ctx.fillRect(px + 12, py + 15, 8, 12);
        ctx.fillStyle = '#41a827';
        ctx.fillRect(px + 10, py + 8, 12, 6); // Hojas
      } else if (type === 'strawberry') {
        // Fresa roja brillante
        ctx.fillStyle = '#e82e44';
        ctx.beginPath();
        ctx.arc(px + 16, py + 18, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(px + 14, py + 17, 2, 2);
        ctx.fillRect(px + 17, py + 19, 2, 2);
      } else if (type === 'corn') {
        // Maíz alto
        ctx.fillStyle = '#fcd028';
        ctx.fillRect(px + 13, py + 4, 7, 16);
        ctx.fillStyle = '#479e28';
        ctx.fillRect(px + 8, py + 10, 6, 10);
        ctx.fillRect(px + 18, py + 8, 6, 10);
      } else if (type === 'pumpkin') {
        // Calabaza redonda grande
        ctx.fillStyle = '#e66817';
        ctx.beginPath();
        ctx.ellipse(px + 16, py + 18, 11, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#613812';
        ctx.fillRect(px + 15, py + 8, 3, 4); // Tallo
      }
    }
  }

  // Cuadrícula / Retícula de selección del tile frente al granjero
  renderTargetReticle(ctx, player) {
    const target = player.getTargetTile();
    if (target.x >= 0 && target.x < this.cols && target.y >= 0 && target.y < this.rows) {
      const rx = target.x * this.tileSize;
      const ry = target.y * this.tileSize;

      ctx.strokeStyle = 'rgba(255, 235, 120, 0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 1, ry + 1, this.tileSize - 2, this.tileSize - 2);
    }
  }
}

window.Tilemap = Tilemap;
