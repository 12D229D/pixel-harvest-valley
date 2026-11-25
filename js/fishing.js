// fishing.js — Pixel Harvest Valley
// Minijuego interactivo de pesca en el río con medidor de tensión y tipos de peces

const FISH_SPECIES = [
  { id: 'carp', name: 'Carpa Dorada', difficulty: 1.2, value: 45, icon: '🐟', season: 'Todas' },
  { id: 'trout', name: 'Trucha Arcoíris', difficulty: 1.6, value: 80, icon: '🐠', season: 'Primavera' },
  { id: 'salmon', name: 'Salmón Real', difficulty: 2.0, value: 130, icon: '🐟', season: 'Otoño' },
  { id: 'bass', name: 'Perca de Río', difficulty: 1.4, value: 65, icon: '🐟', season: 'Verano' },
  { id: 'legendary', name: 'Pez Espada Místico', difficulty: 2.8, value: 350, icon: '✨', season: 'Todas' }
];

class FishingMinigame {
  constructor(audio) {
    this.audio = audio;
    this.isActive = false;
    this.currentFish = null;

    // Estado de la física del minijuego
    this.barPosition = 50; // 0 (abajo) a 100 (arriba)
    this.barVelocity = 0;
    this.fishPosition = 40;
    this.fishTarget = 40;
    this.fishTimer = 0;

    this.catchProgress = 30; // 0 a 100 (100 = pescado atrapado, 0 = se escapa)
    this.isReeling = false;

    this.onCompleteCallback = null;
  }

  start(currentSeason, onComplete) {
    this.onCompleteCallback = onComplete;
    this.isActive = true;

    // Seleccionar pez según la estación
    const eligible = FISH_SPECIES.filter(f => f.season === 'Todas' || f.season === currentSeason);
    this.currentFish = eligible[Math.floor(Math.random() * eligible.length)];

    // Inicializar variables
    this.barPosition = 30;
    this.barVelocity = 0;
    this.fishPosition = 50;
    this.fishTarget = 50;
    this.catchProgress = 35;
    this.isReeling = false;

    if (this.audio) this.audio.playFishSplash();
  }

  setReeling(active) {
    this.isReeling = active;
  }

  update(deltaTime) {
    if (!this.isActive) return;

    // 1. Movimiento del pez hacia metas aleatorias
    this.fishTimer -= deltaTime;
    if (this.fishTimer <= 0) {
      this.fishTarget = Math.random() * 85 + 5; // Entre 5 y 90
      this.fishTimer = Math.random() * 1.2 + 0.6; // Nuevo cambio de rumbo cada 0.6-1.8s
    }

    const fishSpeed = 35 * (this.currentFish ? this.currentFish.difficulty : 1.2);
    if (this.fishPosition < this.fishTarget) {
      this.fishPosition = Math.min(this.fishTarget, this.fishPosition + fishSpeed * deltaTime);
    } else if (this.fishPosition > this.fishTarget) {
      this.fishPosition = Math.max(this.fishTarget, this.fishPosition - fishSpeed * deltaTime);
    }

    // 2. Física de la barra de captura del jugador (inercia y gravedad)
    const gravity = 120;
    const reelPower = 180;

    if (this.isReeling) {
      this.barVelocity += reelPower * deltaTime;
    } else {
      this.barVelocity -= gravity * deltaTime;
    }

    // Fricción / Amortiguación
    this.barVelocity *= 0.94;
    this.barPosition += this.barVelocity * deltaTime;

    // Límites de la barra (0 a 100)
    if (this.barPosition < 0) {
      this.barPosition = 0;
      this.barVelocity = 0;
    } else if (this.barPosition > 80) { // Barra mide aprox 20%
      this.barPosition = 80;
      this.barVelocity = 0;
    }

    // 3. Comprobar si el pez está dentro del área de la barra verde
    const barSize = 25; // Tamaño del área de captura
    const isInside = this.fishPosition >= this.barPosition && this.fishPosition <= (this.barPosition + barSize);

    if (isInside) {
      this.catchProgress += 28 * deltaTime;
    } else {
      this.catchProgress -= 18 * deltaTime;
    }

    // 4. Condiciones de Victoria o Derrota
    if (this.catchProgress >= 100) {
      this.endGame(true);
    } else if (this.catchProgress <= 0) {
      this.endGame(false);
    }
  }

  endGame(success) {
    this.isActive = false;
    const caught = success ? this.currentFish : null;
    if (success && this.audio) {
      this.audio.playHarvest();
    }
    if (this.onCompleteCallback) {
      this.onCompleteCallback(success, caught);
    }
  }
}

window.FishingMinigame = FishingMinigame;
