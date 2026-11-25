// inventory.js — Pixel Harvest Valley
// Gestión de inventario del jugador, barra de herramientas (Hotbar), caja de envíos y tienda rural

class Inventory {
  constructor() {
    this.capacity = 24; // 24 espacios totales (Hotbar = primeros 9)
    this.slots = new Array(this.capacity).fill(null);
    this.activeSlotIndex = 0; // 0 a 8
    this.shippingBin = []; // Ítems depositados para vender en la noche

    this.initDefaultInventory();
  }

  initDefaultInventory() {
    // Ranura 0: Azada
    this.slots[0] = { id: 'hoe', name: 'Azada', category: 'tool', icon: '⛏️', quantity: 1, maxStack: 1 };
    // Ranura 1: Regadera
    this.slots[1] = { id: 'water_can', name: 'Regadera', category: 'tool', icon: '🪣', quantity: 1, maxStack: 1 };
    // Ranura 2: Hacha
    this.slots[2] = { id: 'axe', name: 'Hacha de Mano', category: 'tool', icon: '🪓', quantity: 1, maxStack: 1 };
    // Ranura 3: Pico
    this.slots[3] = { id: 'pickaxe', name: 'Pico Minero', category: 'tool', icon: '🔨', quantity: 1, maxStack: 1 };
    // Ranura 4: Caña de pescar
    this.slots[4] = { id: 'fishing_rod', name: 'Caña de Pescar', category: 'tool', icon: '🎣', quantity: 1, maxStack: 1 };
    // Ranura 5: Semillas iniciales de Trigo
    this.slots[5] = { id: 'wheat_seed', cropType: 'wheat', name: 'Semillas de Trigo', category: 'seed', icon: '🌱', quantity: 10, maxStack: 99 };
    // Ranura 6: Semillas de Zanahoria
    this.slots[6] = { id: 'carrot_seed', cropType: 'carrot', name: 'Semillas de Zanahoria', category: 'seed', icon: '🌱', quantity: 5, maxStack: 99 };
  }

  getActiveItem() {
    return this.slots[this.activeSlotIndex];
  }

  setActiveSlot(index) {
    if (index >= 0 && index < 9) {
      this.activeSlotIndex = index;
    }
  }

  // Añadir ítem al inventario con apilamiento inteligente
  addItem(item) {
    // Si es apilable, buscar si ya existe en un slot
    if (item.maxStack && item.maxStack > 1) {
      for (let i = 0; i < this.capacity; i++) {
        if (this.slots[i] && this.slots[i].id === item.id && this.slots[i].quantity < this.slots[i].maxStack) {
          const space = this.slots[i].maxStack - this.slots[i].quantity;
          const toAdd = Math.min(space, item.quantity);
          this.slots[i].quantity += toAdd;
          item.quantity -= toAdd;

          if (item.quantity <= 0) return true;
        }
      }
    }

    // Buscar primer slot vacío
    for (let i = 0; i < this.capacity; i++) {
      if (!this.slots[i]) {
        this.slots[i] = { ...item };
        return true;
      }
    }

    return false; // Inventario lleno
  }

  // Consumir 1 unidad del ítem activo (ej. sembrar semilla)
  consumeActiveItem(amount = 1) {
    const item = this.getActiveItem();
    if (!item) return false;

    if (item.category === 'tool') return true; // Las herramientas no se gastan numéricamente

    item.quantity -= amount;
    if (item.quantity <= 0) {
      this.slots[this.activeSlotIndex] = null;
    }
    return true;
  }

  // Depositar producto en la caja de envíos
  depositInShippingBin(slotIndex) {
    const item = this.slots[slotIndex];
    if (!item || item.category === 'tool') return false;

    this.shippingBin.push({ ...item });
    this.slots[slotIndex] = null;
    return true;
  }

  // Procesar ganancias nocturnas de la caja de envíos
  calculateShippingRevenue() {
    let totalRevenue = 0;
    const itemized = [];

    this.shippingBin.forEach(item => {
      let unitPrice = 10;
      if (item.sellPrice) unitPrice = item.sellPrice;
      else if (item.price) unitPrice = item.price;

      const subtotal = unitPrice * item.quantity;
      totalRevenue += subtotal;
      itemized.push({
        name: item.name,
        quantity: item.quantity,
        subtotal: subtotal
      });
    });

    this.shippingBin = []; // Vaciar cofre para el día siguiente
    return { totalRevenue, itemized };
  }
}

window.Inventory = Inventory;
