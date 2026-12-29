-- ====================================================================
-- Constants.lua - 游戏常量定义
-- ====================================================================
--
-- 集中管理所有游戏常量，供各模块引用
--
-- ====================================================================

local M = {}

-- ====================================================================
-- 设计分辨率
-- ====================================================================
M.DESIGN_WIDTH = 1280
M.DESIGN_HEIGHT = 720

-- ====================================================================
-- 物理常量
-- ====================================================================
M.GRAVITY = 1800
M.PLAYER_SPEED = 280
M.PLAYER_JUMP_SPEED = 878
M.WALL_JUMP_SPEED_X = 220
M.WALL_JUMP_SPEED_Y = 220
M.WALL_SLIDE_SPEED = 80

-- ====================================================================
-- 关卡验证用的跳跃范围常量（以瓦片为单位）
-- ====================================================================
M.PLAYER_MAX_JUMP_HEIGHT = 7
M.PLAYER_MAX_JUMP_DISTANCE = 6
M.PLAYER_WALL_CLIMB_HEIGHT = 8

-- ====================================================================
-- 银河战士风格跳跃攀爬系统常量
-- ====================================================================
M.WALL_JUMP_BUFFER_TIME = 0.1
M.WALL_JUMP_COYOTE_TIME = 0.08
M.WALL_JUMP_COOLDOWN = 0.15
M.SPIN_JUMP_ROTATION_SPEED = 720

-- 边缘攀爬
M.LEDGE_GRAB_ENABLED = true
M.LEDGE_DETECT_DISTANCE = 14
M.LEDGE_CLIMB_SPEED = 200
M.LEDGE_HANG_OFFSET_Y = 8

-- 墙壁攀爬
M.WALL_CLIMB_ENABLED = false
M.WALL_CLIMB_SPEED = 100

-- ====================================================================
-- 世界常量
-- ====================================================================
M.TILE_SIZE = 32
M.LEVEL_WIDTH = 60
M.LEVEL_HEIGHT = 22

-- ====================================================================
-- 武器常量
-- ====================================================================
M.BEAM_SPEED = 800
M.MISSILE_SPEED = 600
M.BEAM_DAMAGE = 10
M.MISSILE_DAMAGE = 30
M.BEAM_COOLDOWN = 0.15
M.MISSILE_COOLDOWN = 0.5

-- ====================================================================
-- 变球炸弹常量
-- ====================================================================
M.BOMB_DAMAGE = 20
M.BOMB_FUSE_TIME = 2.0
M.BOMB_COOLDOWN = 0.5
M.BOMB_RADIUS = 40

-- ====================================================================
-- 敌人常量
-- ====================================================================
M.ENEMY_SPEED = 60
M.ENEMY_HEALTH = 30
M.ENEMY_RESPAWN_TIME_BASE = 8
M.ENEMY_RESPAWN_TIME_MIN = 2
M.BOSS_RESPAWN_TIME_BASE = 15
M.BOSS_RESPAWN_TIME_MIN = 5

-- ====================================================================
-- 敌人类型配置
-- ====================================================================
M.ENEMY_TYPES = {
    -- 摇摆虫（最弱敌人）
    wobbler = {
        width = 24,
        height = 24,
        health = 15,
        speed = 35,
        damage = 8,
        color = {80, 160, 80},
        score = 5,
    },
    -- 爬行者（基础敌人）
    crawler = {
        width = 28,
        height = 28,
        health = 30,
        speed = 60,
        damage = 15,
        color = {120, 60, 140},
        score = 10,
    },
    -- 飞行者（空中追踪）
    flyer = {
        width = 48,
        height = 48,
        health = 20,
        speed = 80,
        damage = 10,
        color = {60, 140, 180},
        score = 15,
    },
    -- 射击者（远程攻击）
    shooter = {
        width = 32,
        height = 32,
        health = 40,
        speed = 40,
        damage = 10,
        shootCooldown = 1.5,
        shootRange = 300,
        color = {180, 80, 60},
        score = 25,
    },
    -- 冲锋者（高速冲刺）
    charger = {
        width = 36,
        height = 28,
        health = 50,
        speed = 50,
        chargeSpeed = 350,
        damage = 25,
        chargeRange = 200,
        color = {140, 100, 60},
        score = 30,
    },
    -- BOSS: 巨型爬虫
    boss_giant = {
        width = 84,
        height = 64,
        health = 300,
        speed = 40,
        damage = 30,
        jumpCooldown = 3.0,
        summonCooldown = 8.0,
        color = {100, 40, 120},
        isBoss = true,
        score = 500,
    },
    -- BOSS: X核心
    boss_core = {
        width = 60,
        height = 60,
        health = 250,
        speed = 60,
        damage = 20,
        shootCooldown = 0.8,
        shieldDuration = 3.0,
        shieldCooldown = 10.0,
        color = {180, 60, 100},
        isBoss = true,
        score = 500,
    },
    -- 分数触发 BOSS
    score_boss = {
        width = 72,
        height = 72,
        health = 400,
        speed = 50,
        damage = 15,
        color = {200, 50, 50},
        isBoss = true,
        score = 200,
    },

    -- ====================================================================
    -- 隐藏关专属怪物（生物实验室 - STAGE 2）
    -- ====================================================================
    mutant_slime = {
        width = 32,
        height = 24,
        health = 25,
        speed = 35,
        damage = 12,
        color = {80, 200, 100},
        score = 20,
        splitOnDeath = true,
        splitCount = 2,
        isHiddenStage = true,
    },
    mini_slime = {
        width = 18,
        height = 14,
        health = 10,
        speed = 50,
        damage = 8,
        color = {100, 220, 120},
        score = 5,
        isHiddenStage = true,
    },
    bio_spider = {
        width = 52,
        height = 44,
        health = 35,
        speed = 70,
        damage = 18,
        color = {60, 60, 80},
        score = 25,
        canClimbWalls = true,
        ambushRange = 150,
        isHiddenStage = true,
    },
    toxic_spitter = {
        width = 30,
        height = 34,
        health = 45,
        speed = 30,
        damage = 8,
        shootCooldown = 2.0,
        shootRange = 280,
        color = {140, 180, 50},
        score = 35,
        poisonDamage = 3,
        poisonDuration = 3.0,
        isHiddenStage = true,
    },
    parasite_swarm = {
        width = 16,
        height = 16,
        health = 8,
        speed = 120,
        damage = 5,
        color = {180, 80, 180},
        score = 8,
        swarmSize = 4,
        isHiddenStage = true,
    },
    experiment_x = {
        width = 28,
        height = 40,
        health = 60,
        speed = 55,
        damage = 20,
        color = {200, 100, 50},
        score = 50,
        canMimic = true,
        mimicCooldown = 5.0,
        isHiddenStage = true,
    },

    -- ====================================================================
    -- 隐藏关专属 BOSS
    -- ====================================================================
    boss_nightmare = {
        width = 96,
        height = 80,
        health = 500,
        speed = 45,
        damage = 35,
        color = {40, 40, 60},
        isBoss = true,
        score = 800,
        gravityPulse = true,
        gravityRange = 200,
        phaseCooldown = 8.0,
        isHiddenStage = true,
    },
    boss_sax = {
        width = 32,
        height = 48,
        health = 450,
        speed = 65,
        damage = 25,
        color = {180, 180, 200},
        isBoss = true,
        score = 1000,
        canShoot = true,
        shootCooldown = 0.6,
        canJump = true,
        jumpForce = 400,
        iceBeam = true,
        isHiddenStage = true,
    },
    boss_omega = {
        width = 120,
        height = 100,
        health = 800,
        speed = 35,
        damage = 45,
        color = {100, 20, 40},
        isBoss = true,
        score = 1500,
        phases = 3,
        summonCooldown = 6.0,
        laserCooldown = 4.0,
        isHiddenStage = true,
    },
}

-- ====================================================================
-- 颜色定义（银河战士风格）
-- ====================================================================
M.COLORS = {
    -- 萨姆斯配色（Varia Suit 经典风格）
    SUIT_ORANGE = {220, 140, 50},
    SUIT_ORANGE_LIGHT = {255, 180, 80},
    SUIT_ORANGE_DARK = {160, 90, 30},
    SUIT_YELLOW = {200, 190, 80},
    SUIT_YELLOW_LIGHT = {230, 220, 120},
    SUIT_YELLOW_DARK = {140, 130, 50},
    SUIT_RED = {180, 60, 80},
    SUIT_RED_LIGHT = {220, 100, 120},
    SUIT_RED_DARK = {120, 40, 50},
    SUIT_CYAN = {60, 160, 180},
    SUIT_CYAN_LIGHT = {100, 200, 220},
    SUIT_CYAN_DARK = {30, 100, 120},
    VISOR = {80, 255, 120},
    VISOR_GLOW = {120, 255, 150},

    -- 场景配色
    METAL_DARK = {40, 50, 55},
    METAL_LIGHT = {80, 90, 100},
    METAL_ACCENT = {60, 70, 80},
    GLOW_GREEN = {80, 255, 120},
    GLOW_RED = {255, 80, 80},
    GLOW_BLUE = {80, 180, 255},
    WARNING = {255, 150, 50},

    -- 瓦片配色 - 石砖
    STONE_DARK = {35, 45, 55},
    STONE_MID = {50, 65, 80},
    STONE_LIGHT = {70, 85, 100},
    STONE_HIGHLIGHT = {90, 105, 120},

    -- 瓦片配色 - 金属
    METAL_PLATE_DARK = {30, 40, 50},
    METAL_PLATE_MID = {50, 60, 75},
    METAL_PLATE_LIGHT = {75, 90, 110},
    METAL_RIVET = {100, 115, 130},

    -- 瓦片配色 - 冰块
    ICE_DARK = {40, 100, 140},
    ICE_MID = {80, 160, 200},
    ICE_LIGHT = {150, 210, 240},
    ICE_SHINE = {220, 245, 255},

    -- 瓦片配色 - 熔岩/感染区
    LAVA_DARK = {100, 20, 30},
    LAVA_MID = {180, 50, 50},
    LAVA_LIGHT = {255, 100, 80},
    LAVA_GLOW = {255, 150, 100},

    -- 瓦片配色 - 有机物/X感染
    ORGANIC_DARK = {60, 20, 40},
    ORGANIC_MID = {120, 40, 70},
    ORGANIC_LIGHT = {180, 60, 100},
    ORGANIC_GLOW = {255, 80, 120},

    -- 可破坏砖块
    BREAKABLE = {100, 80, 60},
    DOOR = {60, 180, 100},

    -- 尖刺
    SPIKE_BASE = {60, 70, 80},
    SPIKE_TIP = {200, 210, 220},

    -- X寄生体
    X_YELLOW = {255, 220, 80},
    X_GREEN = {80, 255, 120},
    X_RED = {255, 100, 100},

    -- 背景
    BG_DARK = {15, 20, 25},
    BG_MID = {25, 35, 45},
}

-- ====================================================================
-- 瓦片类型定义
-- ====================================================================
M.TILE_TYPES = {
    AIR = 0,
    STONE = 1,
    BREAKABLE = 2,
    METAL = 3,
    ICE = 4,
    LAVA = 5,
    ORGANIC = 6,
    SPIKE_UP = 7,
    SPIKE_DOWN = 8,
    CRACKED = 9,
    MISSILE_ONLY = 10,
    HIDDEN_BREAKABLE = 11,
    SECRET_PASSAGE = 12,
    REVEALED_BREAKABLE = 13,
}

return M
