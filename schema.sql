-- schema.sql — Pixel Harvest Valley (SQLite 3.45+)
-- Esquema declarativo para persistencia de la simulación de granja

CREATE TABLE IF NOT EXISTS save_states (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    save_name TEXT NOT NULL DEFAULT 'default_save',
    day_number INTEGER NOT NULL DEFAULT 1,
    current_season TEXT NOT NULL DEFAULT 'Primavera', -- Primavera, Verano, Otoño, Invierno
    in_game_time INTEGER NOT NULL DEFAULT 360, -- Minutos desde medianoche (06:00 = 360)
    weather TEXT NOT NULL DEFAULT 'Soleado', -- Soleado, Lluvioso, Tormentoso
    player_gold INTEGER NOT NULL DEFAULT 500,
    stamina_current REAL NOT NULL DEFAULT 100.0,
    stamina_max REAL NOT NULL DEFAULT 100.0,
    player_x INTEGER NOT NULL DEFAULT 12,
    player_y INTEGER NOT NULL DEFAULT 10,
    total_harvests INTEGER NOT NULL DEFAULT 0,
    total_fish_caught INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS farm_tiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tile_x INTEGER NOT NULL,
    tile_y INTEGER NOT NULL,
    tile_type TEXT NOT NULL, -- grass, dirt, tilled, water, path, stone, tree, wood_stump
    is_watered INTEGER NOT NULL DEFAULT 0, -- 0 o 1 (booleano)
    crop_type TEXT DEFAULT NULL, -- wheat, carrot, strawberry, corn, pumpkin
    crop_stage INTEGER NOT NULL DEFAULT 0, -- 0 (semilla), 1 (brote), 2 (crecimiento), 3 (maduro)
    days_in_stage INTEGER NOT NULL DEFAULT 0,
    UNIQUE(tile_x, tile_y)
);

CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slot_index INTEGER NOT NULL UNIQUE,
    item_id TEXT NOT NULL,
    item_name TEXT NOT NULL,
    item_category TEXT NOT NULL, -- tool, seed, produce, fish, material
    quantity INTEGER NOT NULL DEFAULT 1,
    is_equipped INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS economy_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    day_number INTEGER NOT NULL,
    record_type TEXT NOT NULL, -- sale, purchase
    item_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_farm_tiles_coords ON farm_tiles(tile_x, tile_y);
CREATE INDEX IF NOT EXISTS idx_inventory_slot ON inventory(slot_index);
