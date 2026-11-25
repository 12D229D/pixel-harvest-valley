// app.js — Pixel Harvest Valley
// Bucle principal a 60fps, reloj del mundo (1s real = 1min in-game), iluminación ambiental y control del granjero

class Player {
  constructor(x, y, tilemap) {
    this.tilemap = tilemap;
    this.x = x; // Coordenada en píxeles
    this.y = y;
    this.width = 24;
    this.height = 28;
    this.speed = 130; // Píxeles por segundo

    this.direction = 'down'; // 'up', 'down', 'left', 'right'
    this.isMoving = false;
    this.animFrame = 0;
    this.animTimer = 0;

    // Métricas del jugador
    this.stamina = 100;
    this.maxStamina = 100;
    this.health = 100;
    this.maxHealth = 100;
    this.gold = 500;
  }

  update(deltaTime, keys) {
    let dx = 0;
    let dy = 0;

    if (keys['KeyW'] || keys['ArrowUp']) {
      dy -= 1;
      this.direction = 'up';
    }
    if (keys['KeyS'] || keys['ArrowDown']) {
      dy += 1;
      this.direction = 'down';
    }
    if (keys['KeyA'] || keys['ArrowLeft']) {
      dx -= 1;
      this.direction = 'left';
    }
    if (keys['KeyD'] || keys['ArrowRight']) {
      dx += 1;
      this.direction = 'right';
    }

    if (dx !== 0 && dy !== 0) {
      dx *= 0.7071;
      dy *= 0.7071;
    }

    this.isMoving = (dx !== 0 || dy !== 0);

    if (this.isMoving) {
      this.animTimer += deltaTime;
      if (this.animTimer > 0.15) {
        this.animFrame = (this.animFrame + 1) % 4;
        this.animTimer = 0;
      }

      // Probar movimiento con colisiones por loseta
      const nextX = this.x + dx * this.speed * deltaTime;
      const nextY = this.y + dy * this.speed * deltaTime;

      if (this.canMoveTo(nextX, this.y)) {
        this.x = nextX;
      }
      if (this.canMoveTo(this.x, nextY)) {
        this.y = nextY;
      }
    } else {
      this.animFrame = 0;
    }
  }

  canMoveTo(px, py) {
    const ts = this.tilemap.tileSize;
    // Bounding box en los pies del personaje
    const left = Math.floor((px + 4) / ts);
    const right = Math.floor((px + this.width - 4) / ts);
    const top = Math.floor((py + 14) / ts);
    const bottom = Math.floor((py + this.height) / ts);

    return this.tilemap.isWalkable(left, top) &&
           this.tilemap.isWalkable(right, top) &&
           this.tilemap.isWalkable(left, bottom) &&
           this.tilemap.isWalkable(right, bottom);
  }

  // Obtener coordenada de la loseta situada frente al granjero
  getTargetTile() {
    const ts = this.tilemap.tileSize;
    const centerTileX = Math.floor((this.x + this.width / 2) / ts);
    const centerTileY = Math.floor((this.y + this.height / 2) / ts);

    let tx = centerTileX;
    let ty = centerTileY;

    if (this.direction === 'up') ty -= 1;
    else if (this.direction === 'down') ty += 1;
    else if (this.direction === 'left') tx -= 1;
    else if (this.direction === 'right') tx += 1;

    return { x: tx, y: ty };
  }

  // Renderizar al Granjero en pixel-art con sombrero de paja y peto azul
  render(ctx) {
    const px = Math.round(this.x);
    const py = Math.round(this.y);
    const bob = this.isMoving && (this.animFrame % 2 === 1) ? 1 : 0;

    // Sombra del personaje
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(px + 12, py + 26, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Piernas / Pantalón azul marino
    ctx.fillStyle = '#22385c';
    if (this.isMoving) {
      if (this.animFrame === 1) {
        ctx.fillRect(px + 6, py + 18 - bob, 5, 9);
        ctx.fillRect(px + 13, py + 19 + bob, 5, 7);
      } else {
        ctx.fillRect(px + 6, py + 19 + bob, 5, 7);
        ctx.fillRect(px + 13, py + 18 - bob, 5, 9);
      }
    } else {
      ctx.fillRect(px + 6, py + 19, 5, 8);
      ctx.fillRect(px + 13, py + 19, 5, 8);
    }

    // Botas de campo marrón
    ctx.fillStyle = '#4a250a';
    ctx.fillRect(px + 5, py + 25, 6, 3);
    ctx.fillRect(px + 13, py + 25, 6, 3);

    // Torso: Camisa a cuadros roja y peto vaquero
    ctx.fillStyle = '#b83b32';
    ctx.fillRect(px + 5, py + 10 - bob, 14, 10);
    // Peto
    ctx.fillStyle = '#2b4774';
    ctx.fillRect(px + 7, py + 13 - bob, 10, 7);

    // Cabeza y rostro
    ctx.fillStyle = '#f7cf99';
    ctx.fillRect(px + 7, py + 4 - bob, 10, 8);

    // Ojos según dirección
    ctx.fillStyle = '#1e1e1e';
    if (this.direction === 'down') {
      ctx.fillRect(px + 9, py + 8 - bob, 2, 2);
      ctx.fillRect(px + 13, py + 8 - bob, 2, 2);
    } else if (this.direction === 'right') {
      ctx.fillRect(px + 13, py + 8 - bob, 2, 2);
    } else if (this.direction === 'left') {
      ctx.fillRect(px + 9, py + 8 - bob, 2, 2);
    }

    // Sombrero de paja de granjero
    ctx.fillStyle = '#dfaf41';
    ctx.fillRect(px + 1, py + 3 - bob, 22, 3); // Ala
    ctx.fillRect(px + 6, py - 2 - bob, 12, 5); // Copa
    // Cinta roja del sombrero
    ctx.fillStyle = '#a62424';
    ctx.fillRect(px + 6, py + 2 - bob, 12, 1);
  }
}

class GameApp {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.tilemap = new Tilemap(this.canvas);
    this.farm = new FarmManager(this.tilemap);
    this.inventory = new Inventory();
    this.fishing = new FishingMinigame(window.farmAudio);

    // Granjero en posición inicial cerca del camino
    this.player = new Player(12 * 32, 7 * 32, this.tilemap);

    // Ciclo de Mundo y Tiempo
    // 1 segundo real = 1 minuto in-game (1 día in-game = 24 minutos reales, o acelerado al dormir)
    this.dayTime = 360; // 06:00 AM (360 minutos desde 00:00)
    this.dayNumber = 1;
    this.seasonIndex = 0;
    this.seasons = ['Primavera', 'Verano', 'Otoño', 'Invierno'];
    this.weather = 'Soleado'; // 'Soleado', 'Lluvioso'

    this.keys = {};
    this.lastTime = 0;

    this.initUI();
    this.bindEvents();
    this.loadState();

    // Iniciar loop
    requestAnimationFrame((t) => this.loop(t));
    window.farmAudio.startAmbient(() => this.isNightTime());
  }

  isNightTime() {
    const hour = Math.floor(this.dayTime / 60);
    return hour >= 20 || hour < 6;
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      // Atajos de Hotbar (1 a 9)
      if (e.code.startsWith('Digit')) {
        const num = parseInt(e.code.replace('Digit', ''), 10);
        if (num >= 1 && num <= 9) {
          this.inventory.setActiveSlot(num - 1);
          this.updateHotbarUI();
        }
      }

      // Tecla Espacio / E para interactuar con la loseta enfrente
      if (e.code === 'Space' || e.code === 'KeyE') {
        this.interact();
      }

      // Tecla I o Tab para abrir Inventario
      if (e.code === 'KeyI' || e.code === 'Tab') {
        e.preventDefault();
        this.toggleModal('inventoryModal');
      }

      // Tecla M para mutear sonido
      if (e.code === 'KeyM') {
        const muted = window.farmAudio.toggleMute();
        this.showToast(muted ? '🔇 Sonido desactivado' : '🔊 Sonido activado');
        const muteBtn = document.getElementById('muteBtn');
        if (muteBtn) muteBtn.innerHTML = muted ? '🔇 Mudo' : '🔊 Sonido';
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Clic en el lienzo para interactuar directamente con la casilla clickeada
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      const clickX = (e.clientX - rect.left) * scaleX;
      const clickY = (e.clientY - rect.top) * scaleY;

      const tileX = Math.floor(clickX / this.tilemap.tileSize);
      const tileY = Math.floor(clickY / this.tilemap.tileSize);

      this.interactWithTile(tileX, tileY);
    });

    // Control del botón de pesca en modal
    const reelBtn = document.getElementById('fishingReelBtn');
    if (reelBtn) {
      reelBtn.addEventListener('mousedown', () => this.fishing.setReeling(true));
      reelBtn.addEventListener('mouseup', () => this.fishing.setReeling(false));
      reelBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.fishing.setReeling(true); });
      reelBtn.addEventListener('touchend', (e) => { e.preventDefault(); this.fishing.setReeling(false); });
    }

    // Controles táctiles en pantalla para móviles
    this.bindTouchControls();
  }

  bindTouchControls() {
    const bindBtn = (id, key) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => { e.preventDefault(); this.keys[key] = true; });
      el.addEventListener('touchend', (e) => { e.preventDefault(); this.keys[key] = false; });
      el.addEventListener('mousedown', () => { this.keys[key] = true; });
      el.addEventListener('mouseup', () => { this.keys[key] = false; });
    };

    bindBtn('touchUp', 'ArrowUp');
    bindBtn('touchDown', 'ArrowDown');
    bindBtn('touchLeft', 'ArrowLeft');
    bindBtn('touchRight', 'ArrowRight');

    const touchAction = document.getElementById('touchAction');
    if (touchAction) {
      touchAction.addEventListener('click', () => this.interact());
    }

    const touchInv = document.getElementById('touchInv');
    if (touchInv) {
      touchInv.addEventListener('click', () => this.toggleModal('inventoryModal'));
    }
  }

  // Interacción principal: herramienta o semilla en el tile enfrente
  interact() {
    const target = this.player.getTargetTile();
    this.interactWithTile(target.x, target.y);
  }

  interactWithTile(tx, ty) {
    if (tx < 0 || tx >= this.tilemap.cols || ty < 0 || ty >= this.tilemap.rows) return;

    // Verificar si el jugador tiene suficiente energía
    if (this.player.stamina <= 0) {
      this.showToast('¡Estás exhausto! Duerme en la casa para recuperar energía 🛏️');
      return;
    }

    // 1. Interacción especial con Puerta de la Casa (Dormir / Guardar)
    if (this.tilemap.objectLayer[ty][tx] === 'door' || (tx === 4 && ty === 4)) {
      this.sleepAndAdvanceDay();
      return;
    }

    // 2. Interacción con el Cofre de Envíos (Shipping Bin)
    if (this.tilemap.objectLayer[ty][tx] === 'shipping_bin') {
      this.toggleModal('shippingModal');
      return;
    }

    // 3. Pesca en el Río
    if (this.tilemap.isWater(tx, ty)) {
      const active = this.inventory.getActiveItem();
      if (active && active.id === 'fishing_rod') {
        this.startFishing();
        return;
      } else {
        this.showToast('Equipa la Caña de Pescar para lanzar el sedal al río 🎣');
        return;
      }
    }

    // 4. Cosechar si hay un cultivo maduro
    const cropYield = this.farm.harvestCrop(tx, ty);
    if (cropYield) {
      this.inventory.addItem({
        id: cropYield.id,
        name: cropYield.name,
        category: 'produce',
        icon: cropYield.icon,
        quantity: 1,
        sellPrice: cropYield.sellPrice,
        maxStack: 99
      });
      window.farmAudio.playHarvest();
      this.player.stamina = Math.max(0, this.player.stamina - 2);
      this.showToast(`¡Cosechaste ${cropYield.name}! +${cropYield.sellPrice}g en valor`);
      this.updateHUD();
      this.saveState();
      return;
    }

    const activeItem = this.inventory.getActiveItem();
    if (!activeItem) {
      this.showToast('No tienes ninguna herramienta o semilla equipada.');
      return;
    }

    // 5. Usar Azada
    if (activeItem.id === 'hoe') {
      const success = this.farm.tillTile(tx, ty);
      if (success) {
        window.farmAudio.playHoe();
        this.player.stamina = Math.max(0, this.player.stamina - 3);
        this.updateHUD();
        this.saveState();
      }
      return;
    }

    // 6. Usar Regadera
    if (activeItem.id === 'water_can') {
      const success = this.farm.waterTile(tx, ty);
      if (success) {
        window.farmAudio.playWater();
        this.player.stamina = Math.max(0, this.player.stamina - 2);
        this.updateHUD();
        this.saveState();
      }
      return;
    }

    // 7. Usar Hacha o Pico para despejar obstáculos
    if (activeItem.id === 'axe' || activeItem.id === 'pickaxe') {
      const dropped = this.farm.clearObstacle(tx, ty, activeItem.id);
      if (dropped) {
        if (activeItem.id === 'axe') window.farmAudio.playAxe();
        else window.farmAudio.playPickaxe();

        this.inventory.addItem(dropped);
        this.player.stamina = Math.max(0, this.player.stamina - 5);
        this.showToast(`Obtuviste x${dropped.quantity} ${dropped.name}`);
        this.updateHUD();
        this.saveState();
      }
      return;
    }

    // 8. Sembrar semillas
    if (activeItem.category === 'seed' && activeItem.cropType) {
      const success = this.farm.plantSeed(tx, ty, activeItem.cropType);
      if (success) {
        window.farmAudio.playPlant();
        this.inventory.consumeActiveItem(1);
        this.player.stamina = Math.max(0, this.player.stamina - 1);
        this.updateHUD();
        this.saveState();
      } else {
        this.showToast('La tierra debe estar arada primero para sembrar.');
      }
      return;
    }
  }

  startFishing() {
    if (this.fishing.isActive) return;

    const season = this.seasons[this.seasonIndex];
    this.openModal('fishingModal');
    this.fishing.start(season, (success, fish) => {
      this.closeModal('fishingModal');
      if (success && fish) {
        this.inventory.addItem({
          id: fish.id,
          name: fish.name,
          category: 'fish',
          icon: fish.icon,
          quantity: 1,
          sellPrice: fish.value,
          maxStack: 99
        });
        this.player.stamina = Math.max(0, this.player.stamina - 8);
        this.showToast(`¡Pescaste un ${fish.name}! (+${fish.value}g)`);
      } else {
        this.showToast('¡El pez tiró del anzuelo y se escapó!');
        this.player.stamina = Math.max(0, this.player.stamina - 4);
      }
      this.updateHUD();
      this.saveState();
    });
  }

  // Avanzar al día siguiente al dormir
  sleepAndAdvanceDay() {
    this.dayNumber++;
    this.dayTime = 360; // Despertar a las 06:00 AM

    // Cada 28 días avanza la estación
    if (this.dayNumber % 28 === 0) {
      this.seasonIndex = (this.seasonIndex + 1) % this.seasons.length;
    }

    // Determinar clima del día (25% lluvia)
    this.weather = (Math.random() < 0.25) ? 'Lluvioso' : 'Soleado';

    // Recuperar stamina y salud
    this.player.stamina = this.player.maxStamina;
    this.player.health = this.player.maxHealth;

    // Crecimiento de cultivos
    const isRaining = (this.weather === 'Lluvioso');
    const farmResult = this.farm.advanceDay(isRaining);

    // Calcular ganancias de la caja de envíos
    const revenue = this.inventory.calculateShippingRevenue();
    this.player.gold += revenue.totalRevenue;

    if (revenue.totalRevenue > 0) {
      window.farmAudio.playCoin();
      this.showToast(`¡Buenos días! Ganaste +${revenue.totalRevenue}g vendiendo productos.`);
    } else {
      this.showToast(`¡Día ${this.dayNumber}! Despiertas lleno de energía ☀️`);
    }

    this.updateHUD();
    this.saveState();
  }

  // Actualizar el bucle de iluminación según la hora del día
  updateLighting() {
    const overlay = document.getElementById('ambientOverlay');
    if (!overlay) return;

    const hour = this.dayTime / 60;

    // Amanecer (06:00 - 08:00): tinte ámbar
    if (hour >= 6 && hour < 8) {
      overlay.style.backgroundColor = 'rgba(235, 170, 90, 0.25)';
    }
    // Día pleno (08:00 - 17:00): sin filtro
    else if (hour >= 8 && hour < 17) {
      if (this.weather === 'Lluvioso') {
        overlay.style.backgroundColor = 'rgba(50, 70, 90, 0.35)';
      } else {
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.0)';
      }
    }
    // Atardecer (17:00 - 19:30): dorado y naranja
    else if (hour >= 17 && hour < 19.5) {
      overlay.style.backgroundColor = 'rgba(220, 110, 40, 0.35)';
    }
    // Noche (19:30 - 06:00): azul oscuro noche
    else {
      overlay.style.backgroundColor = 'rgba(15, 20, 50, 0.65)';
    }
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const deltaTime = Math.min((timestamp - this.lastTime) / 1000, 0.1);
    this.lastTime = timestamp;

    // 1. Progresión del tiempo in-game (1 seg = 1 minuto de juego)
    this.dayTime += deltaTime * 1.0;
    if (this.dayTime >= 1440) { // 24h
      this.sleepAndAdvanceDay();
    }

    // 2. Actualizar jugador
    this.player.update(deltaTime, this.keys);

    // 3. Minijuego de pesca
    if (this.fishing.isActive) {
      this.fishing.update(deltaTime);
      this.updateFishingUI();
    }

    // 4. Renderizar mapa, casa, cultivos y jugador
    this.tilemap.render(this.player);

    // 5. Iluminación ambiental
    this.updateLighting();

    // 6. Actualizar reloj HUD
    this.updateTimeHUD();

    requestAnimationFrame((t) => this.loop(t));
  }

  updateTimeHUD() {
    const hours = Math.floor(this.dayTime / 60);
    const mins = Math.floor(this.dayTime % 60);
    const timeStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    const timeEl = document.getElementById('hudTime');
    if (timeEl) timeEl.textContent = timeStr;
  }

  updateHUD() {
    // Oro
    const goldEl = document.getElementById('hudGold');
    if (goldEl) goldEl.textContent = `${this.player.gold}g`;

    // Día y Estación
    const seasonEl = document.getElementById('hudSeason');
    if (seasonEl) {
      const seasonIcons = { 'Primavera': '🌸', 'Verano': '🌻', 'Otoño': '🍂', 'Invierno': '❄️' };
      const curSeason = this.seasons[this.seasonIndex];
      seasonEl.textContent = `${seasonIcons[curSeason]} ${curSeason} Día ${this.dayNumber}`;
    }

    // Clima
    const weatherEl = document.getElementById('hudWeather');
    if (weatherEl) {
      weatherEl.textContent = (this.weather === 'Soleado') ? '☀️ Soleado' : '🌧️ Lluvia';
    }

    // Stamina
    const staminaFill = document.getElementById('staminaFill');
    const staminaVal = document.getElementById('staminaVal');
    if (staminaFill && staminaVal) {
      const pct = Math.max(0, Math.min(100, (this.player.stamina / this.player.maxStamina) * 100));
      staminaFill.style.width = `${pct}%`;
      staminaVal.textContent = `${Math.round(this.player.stamina)} / ${this.player.maxStamina}`;
    }

    this.updateHotbarUI();
    this.updateInventoryGrid();
  }

  updateHotbarUI() {
    const hotbarEl = document.getElementById('hotbarSlots');
    if (!hotbarEl) return;

    hotbarEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const item = this.inventory.slots[i];
      const slot = document.createElement('div');
      slot.className = `hotbar-slot ${i === this.inventory.activeSlotIndex ? 'active' : ''}`;
      slot.dataset.index = i;

      const numSpan = document.createElement('span');
      numSpan.className = 'slot-number';
      numSpan.textContent = i + 1;
      slot.appendChild(numSpan);

      if (item) {
        const iconSpan = document.createElement('span');
        iconSpan.className = 'slot-icon';
        iconSpan.textContent = item.icon;
        slot.appendChild(iconSpan);

        if (item.quantity > 1) {
          const qtySpan = document.createElement('span');
          qtySpan.className = 'slot-count';
          qtySpan.textContent = item.quantity;
          slot.appendChild(qtySpan);
        }
      }

      slot.addEventListener('click', () => {
        this.inventory.setActiveSlot(i);
        this.updateHotbarUI();
      });

      hotbarEl.appendChild(slot);
    }

    const active = this.inventory.getActiveItem();
    const tooltip = document.getElementById('hotbarTooltip');
    if (tooltip) {
      tooltip.textContent = active ? `${active.name} ${active.quantity > 1 ? `(x${active.quantity})` : ''}` : 'Mano vacía';
    }
  }

  updateInventoryGrid() {
    const grid = document.getElementById('inventoryGrid');
    if (!grid) return;

    grid.innerHTML = '';
    this.inventory.slots.forEach((item, index) => {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      slot.dataset.index = index;

      if (item) {
        const icon = document.createElement('div');
        icon.className = 'inv-slot-icon';
        icon.textContent = item.icon;
        slot.appendChild(icon);

        if (item.quantity > 1) {
          const qty = document.createElement('span');
          qty.className = 'inv-slot-qty';
          qty.textContent = item.quantity;
          slot.appendChild(qty);
        }

        slot.title = `${item.name} (${item.category})`;
      }

      // Al hacer clic en un ítem del inventario se equipa en la ranura activa o se puede mover
      slot.addEventListener('click', () => {
        if (index < 9) {
          this.inventory.setActiveSlot(index);
          this.updateHotbarUI();
        }
      });

      grid.appendChild(slot);
    });
  }

  updateFishingUI() {
    const targetZone = document.getElementById('fishingTargetZone');
    const bobber = document.getElementById('fishingBobber');
    const tensionFill = document.getElementById('fishingTensionFill');

    if (targetZone) targetZone.style.bottom = `${this.fishing.barPosition}%`;
    if (bobber) bobber.style.bottom = `${this.fishing.fishPosition}%`;
    if (tensionFill) tensionFill.style.width = `${this.fishing.catchProgress}%`;
  }

  showToast(msg) {
    const toast = document.getElementById('gameToast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 2800);
  }

  toggleModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    if (m.classList.contains('open')) {
      this.closeModal(id);
    } else {
      this.openModal(id);
    }
  }

  openModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.add('open');
    if (id === 'shopModal') this.renderShopItems();
    if (id === 'shippingModal') this.renderShippingBin();
  }

  closeModal(id) {
    const m = document.getElementById(id);
    if (m) m.classList.remove('open');
  }

  renderShopItems() {
    const list = document.getElementById('shopList');
    if (!list) return;
    list.innerHTML = '';

    const curSeason = this.seasons[this.seasonIndex];
    Object.values(window.CROP_DATA).forEach(crop => {
      const card = document.createElement('div');
      card.className = 'shop-item-card';

      const inSeason = crop.seasons.includes(curSeason);

      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-icon">${crop.seedIcon}</div>
          <div>
            <div class="shop-item-name">${crop.seedName} ${inSeason ? '✨' : '<small>(Fuera de temporada)</small>'}</div>
            <div class="shop-item-desc">Tarda ${crop.growthDays} días en crecer. Se vende por ${crop.sellPrice}g.</div>
          </div>
        </div>
        <div class="shop-item-buy">
          <div class="shop-price">${crop.seedPrice}g</div>
          <button class="btn-buy" ${this.player.gold < crop.seedPrice ? 'disabled' : ''}>Comprar</button>
        </div>
      `;

      card.querySelector('.btn-buy').addEventListener('click', () => {
        if (this.player.gold >= crop.seedPrice) {
          this.player.gold -= crop.seedPrice;
          this.inventory.addItem({
            id: crop.seedId,
            name: crop.seedName,
            cropType: crop.id,
            category: 'seed',
            icon: crop.seedIcon,
            quantity: 1,
            maxStack: 99
          });
          window.farmAudio.playCoin();
          this.updateHUD();
          this.renderShopItems();
          this.saveState();
        }
      });

      list.appendChild(card);
    });
  }

  renderShippingBin() {
    const container = document.getElementById('shippingContent');
    if (!container) return;
    container.innerHTML = `
      <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:12px;">
        Haz clic en cualquier producto o pez de tu inventario para depositarlo en el cofre. Se venderá automáticamente al dormir.
      </p>
      <div class="inventory-grid" id="shippingDepositGrid"></div>
      <div style="margin-top:16px; border-top:1px solid var(--ui-border); padding-top:10px;">
        <strong>Envíos pendientes para hoy:</strong> ${this.inventory.shippingBin.length} productos guardados.
      </div>
    `;

    const grid = container.querySelector('#shippingDepositGrid');
    this.inventory.slots.forEach((item, index) => {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      if (item && item.category !== 'tool') {
        slot.innerHTML = `<span class="inv-slot-icon">${item.icon}</span><span class="inv-slot-qty">${item.quantity}</span>`;
        slot.title = `Vender ${item.name} (${item.sellPrice || item.price || 10}g c/u)`;
        slot.style.borderColor = 'var(--gold-accent)';
        slot.addEventListener('click', () => {
          this.inventory.depositInShippingBin(index);
          window.farmAudio.playCoin();
          this.renderShippingBin();
          this.updateHUD();
        });
      } else if (item && item.category === 'tool') {
        slot.innerHTML = `<span class="inv-slot-icon" style="opacity:0.3">${item.icon}</span>`;
        slot.title = 'No puedes vender herramientas';
      }
      grid.appendChild(slot);
    });
  }

  initUI() {
    // Botones de cabecera
    const muteBtn = document.getElementById('muteBtn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const muted = window.farmAudio.toggleMute();
        muteBtn.innerHTML = muted ? '🔇 Mudo' : '🔊 Sonido';
      });
    }

    const shopBtn = document.getElementById('shopBtn');
    if (shopBtn) {
      shopBtn.addEventListener('click', () => this.openModal('shopModal'));
    }

    const helpBtn = document.getElementById('helpBtn');
    if (helpBtn) {
      helpBtn.addEventListener('click', () => this.openModal('helpModal'));
    }

    const sleepBtn = document.getElementById('sleepBtn');
    if (sleepBtn) {
      sleepBtn.addEventListener('click', () => this.sleepAndAdvanceDay());
    }

    // Botones de cierre de modales
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-backdrop');
        if (modal) modal.classList.remove('open');
      });
    });

    this.updateHUD();
  }

  // Persistencia completa en localStorage
  saveState() {
    try {
      const data = {
        dayNumber: this.dayNumber,
        seasonIndex: this.seasonIndex,
        dayTime: this.dayTime,
        weather: this.weather,
        gold: this.player.gold,
        stamina: this.player.stamina,
        inventorySlots: this.inventory.slots,
        shippingBin: this.inventory.shippingBin,
        farmLayer: this.tilemap.farmLayer,
        objectLayer: this.tilemap.objectLayer
      };
      localStorage.setItem('pixel_harvest_valley_save', JSON.stringify(data));
    } catch (e) {
      console.warn('No se pudo guardar la partida:', e);
    }
  }

  loadState() {
    try {
      const raw = localStorage.getItem('pixel_harvest_valley_save');
      if (!raw) return;

      const data = JSON.parse(raw);
      if (data.dayNumber) this.dayNumber = data.dayNumber;
      if (data.seasonIndex !== undefined) this.seasonIndex = data.seasonIndex;
      if (data.dayTime !== undefined) this.dayTime = data.dayTime;
      if (data.weather) this.weather = data.weather;
      if (data.gold !== undefined) this.player.gold = data.gold;
      if (data.stamina !== undefined) this.player.stamina = data.stamina;
      if (data.inventorySlots) this.inventory.slots = data.inventorySlots;
      if (data.shippingBin) this.inventory.shippingBin = data.shippingBin;
      if (data.farmLayer) this.tilemap.farmLayer = data.farmLayer;
      if (data.objectLayer) this.tilemap.objectLayer = data.objectLayer;

      this.updateHUD();
    } catch (e) {
      console.warn('Error al cargar la partida:', e);
    }
  }
}

// Iniciar aplicación al cargar el DOM
window.addEventListener('DOMContentLoaded', () => {
  window.game = new GameApp();
});
