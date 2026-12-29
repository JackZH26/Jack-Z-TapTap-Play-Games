--[[
    Config.lua - 游戏核心配置
    包含所有常量、颜色定义、敌人配置等
]]

local Config = {}

-- ====================================================================
-- 屏幕和关卡尺寸
-- ====================================================================
Config.SCREEN_WIDTH = 1280
Config.SCREEN_HEIGHT = 720
Config.TILE_SIZE = 32

-- 原始关卡尺寸 (单机模式)
Config.LEVEL_WIDTH_SINGLE = 60
Config.LEVEL_HEIGHT_SINGLE = 22

-- 扩大两倍的关卡尺寸 (多人模式)
Config.LEVEL_WIDTH_MULTI = 120
Config.LEVEL_HEIGHT_MULTI = 44

-- 当前使用的关卡尺寸 (根据模式动态设置)
Config.LEVEL_WIDTH = Config.LEVEL_WIDTH_SINGLE
Config.LEVEL_HEIGHT = Config.LEVEL_HEIGHT_SINGLE

-- ====================================================================
-- 玩家物理参数
-- ====================================================================
Config.PLAYER_SPEED = 280
Config.PLAYER_JUMP_SPEED = 878
Config.PLAYER_WALL_JUMP_SPEED_X = 400
Config.PLAYER_WALL_JUMP_SPEED_Y = 650
Config.PLAYER_WALL_SLIDE_SPEED = 100
Config.GRAVITY = 1800
Config.COYOTE_TIME = 0.12
Config.JUMP_BUFFER_TIME = 0.15
Config.WALL_JUMP_COYOTE_TIME = 0.15
Config.PLAYER_WIDTH = 32               -- 1 瓦片宽度
Config.PLAYER_HEIGHT = 64              -- 2 瓦片高度（站立）

-- ====================================================================
-- 移动手感优化参数
-- ====================================================================
Config.PLAYER_ACCELERATION = 2400        -- 地面加速度 (像素/秒²)
Config.PLAYER_AIR_ACCELERATION = 1800    -- 空中加速度 (像素/秒²)
Config.PLAYER_DECELERATION = 2000        -- 地面减速度 (主动刹车)
Config.PLAYER_FRICTION = 1600            -- 地面摩擦力 (无输入时)
Config.PLAYER_AIR_FRICTION = 200         -- 空中摩擦力 (无输入时)
Config.PLAYER_TURN_BOOST = 1.5           -- 转向加速倍率 (更灵敏的转向)

-- ====================================================================
-- 蹲下和形态球参数
-- ====================================================================
Config.CROUCH_HEIGHT = 38                -- 蹲下时的高度 (1.2 瓦片)
Config.MORPH_BALL_SIZE = 22              -- 形态球尺寸 (0.7 瓦片)
Config.MORPH_BALL_SPEED = 350            -- 形态球移动速度
Config.MORPH_BALL_JUMP_SPEED = 400       -- 形态球跳跃速度 (较弱)

-- 射击高度 (从脚底算起)
Config.STAND_SHOOT_HEIGHT = 48           -- 站立射击高度 (1.5 瓦片)
Config.CROUCH_SHOOT_HEIGHT = 22          -- 蹲下射击高度 (0.7 瓦片)

-- 双击检测
Config.DOUBLE_TAP_WINDOW = 0.25          -- 双击时间窗口 (秒)
Config.CROUCH_TO_MORPH_DELAY = 0.15      -- 蹲下后快速再按变球的延迟

-- 过渡动画
Config.CROUCH_TRANSITION_TIME = 0.08     -- 蹲下过渡时间 (秒)
Config.MORPH_TRANSITION_TIME = 0.12      -- 变球过渡时间 (秒)

-- ====================================================================
-- 战斗参数
-- ====================================================================
Config.BEAM_SPEED = 800
Config.BEAM_DAMAGE = 10
Config.MISSILE_SPEED = 600
Config.MISSILE_DAMAGE = 50
Config.PLAYER_MAX_ENERGY = 99
Config.PLAYER_MAX_MISSILES = 30

-- ====================================================================
-- 玩家生命值
-- ====================================================================
Config.PLAYER_MAX_HEALTH = 100        -- 玩家最大血量

-- ====================================================================
-- Deathmatch 规则
-- ====================================================================
Config.MATCH_DURATION = 180           -- 3分钟 (秒)
Config.RESPAWN_DELAY = 5              -- 死亡后5秒复活
Config.RESPAWN_INVINCIBLE = 2         -- 复活无敌时间2秒
Config.MAX_PLAYERS = 6                -- 最大玩家数
Config.SOLO_LOBBY_TIMEOUT = 15        -- 独立练手房间超时15秒
Config.BOSS_SPAWN_DELAY = 5           -- 进入练手房间5秒后出现BOSS
Config.AI_FILL_DELAY = 15             -- 第一人进竞技场15秒后AI填充
Config.ARENA_MONSTER_COUNT = 10       -- 竞技场怪物数量
Config.MINI_BOSS_HEALTH = 50          -- 小BOSS血量 (3-5次攻击)
Config.BOSS_KILL_GOLD = 100           -- 击杀BOSS获得金币
Config.PLAYER_KILL_GOLD = 100         -- 击杀玩家获得金币
Config.MONSTER_KILL_GOLD = 20         -- 击杀怪物获得金币
Config.SHOP_THRESHOLD = 1000          -- 商店开启金币阈值

-- ====================================================================
-- 6 种玩家配色方案
-- ====================================================================
Config.PLAYER_COLORS = {
    {
        id = 1,
        name = "橙色 (萨姆斯)",
        SUIT_ORANGE = {220, 140, 50},
        SUIT_ORANGE_LIGHT = {255, 180, 80},
        SUIT_YELLOW = {200, 190, 80},
        SUIT_RED = {180, 60, 60},
        SUIT_RED_LIGHT = {220, 100, 100},
        SUIT_CYAN = {80, 180, 200},
        SUIT_CYAN_LIGHT = {140, 220, 240},
        VISOR = {0, 255, 180},
        VISOR_GLOW = {0, 200, 150},
    },
    {
        id = 2,
        name = "蓝色",
        SUIT_ORANGE = {60, 140, 220},
        SUIT_ORANGE_LIGHT = {100, 180, 255},
        SUIT_YELLOW = {80, 160, 200},
        SUIT_RED = {40, 80, 160},
        SUIT_RED_LIGHT = {80, 120, 200},
        SUIT_CYAN = {100, 200, 255},
        SUIT_CYAN_LIGHT = {150, 220, 255},
        VISOR = {255, 200, 50},
        VISOR_GLOW = {255, 180, 30},
    },
    {
        id = 3,
        name = "绿色",
        SUIT_ORANGE = {80, 180, 80},
        SUIT_ORANGE_LIGHT = {120, 220, 120},
        SUIT_YELLOW = {150, 220, 100},
        SUIT_RED = {40, 120, 60},
        SUIT_RED_LIGHT = {80, 160, 100},
        SUIT_CYAN = {100, 220, 150},
        SUIT_CYAN_LIGHT = {150, 255, 180},
        VISOR = {255, 100, 100},
        VISOR_GLOW = {255, 80, 80},
    },
    {
        id = 4,
        name = "紫色",
        SUIT_ORANGE = {150, 80, 180},
        SUIT_ORANGE_LIGHT = {190, 120, 220},
        SUIT_YELLOW = {180, 140, 200},
        SUIT_RED = {100, 40, 120},
        SUIT_RED_LIGHT = {140, 80, 160},
        SUIT_CYAN = {200, 140, 255},
        SUIT_CYAN_LIGHT = {220, 180, 255},
        VISOR = {0, 255, 100},
        VISOR_GLOW = {0, 220, 80},
    },
    {
        id = 5,
        name = "红色",
        SUIT_ORANGE = {200, 60, 60},
        SUIT_ORANGE_LIGHT = {255, 100, 100},
        SUIT_YELLOW = {220, 120, 80},
        SUIT_RED = {160, 40, 40},
        SUIT_RED_LIGHT = {200, 80, 80},
        SUIT_CYAN = {255, 150, 100},
        SUIT_CYAN_LIGHT = {255, 180, 140},
        VISOR = {100, 255, 255},
        VISOR_GLOW = {80, 220, 220},
    },
    {
        id = 6,
        name = "白色",
        SUIT_ORANGE = {200, 200, 210},
        SUIT_ORANGE_LIGHT = {240, 240, 250},
        SUIT_YELLOW = {220, 220, 230},
        SUIT_RED = {180, 180, 190},
        SUIT_RED_LIGHT = {210, 210, 220},
        SUIT_CYAN = {230, 240, 255},
        SUIT_CYAN_LIGHT = {245, 250, 255},
        VISOR = {50, 200, 255},
        VISOR_GLOW = {30, 180, 240},
    },
}

-- ====================================================================
-- 默认颜色 (单机模式使用橙色)
-- ====================================================================
Config.COLORS = {
    -- 玩家装甲颜色
    SUIT_ORANGE = {220, 140, 50},
    SUIT_ORANGE_LIGHT = {255, 180, 80},
    SUIT_YELLOW = {200, 190, 80},
    SUIT_RED = {180, 60, 60},
    SUIT_RED_LIGHT = {220, 100, 100},
    SUIT_CYAN = {80, 180, 200},
    SUIT_CYAN_LIGHT = {140, 220, 240},
    VISOR = {0, 255, 180},
    VISOR_GLOW = {0, 200, 150},

    -- 特效颜色
    GLOW_GREEN = {0, 255, 120},
    GLOW_BLUE = {100, 180, 255},
    GLOW_RED = {255, 80, 60},

    -- X寄生虫颜色
    X_YELLOW = {255, 220, 100},
    X_GREEN = {100, 255, 150},

    -- 背景颜色
    SPACE_BG = {8, 12, 24},
    NEBULA_PURPLE = {60, 20, 80},
    NEBULA_BLUE = {20, 40, 100},
    STAR_WHITE = {255, 255, 255},

    -- 地形颜色 (Stage 1 - 太空站)
    TILE_METAL = {60, 65, 80},
    TILE_METAL_LIGHT = {90, 95, 110},
    TILE_ORGANIC = {40, 60, 50},
    TILE_DANGER = {120, 40, 40},
    TILE_HIDDEN = {55, 60, 75},         -- 隐藏可破坏瓦片（略暗于普通）
    TILE_BREAKABLE_REVEALED = {100, 80, 60},  -- 显露后的可破坏瓦片

    -- UI 颜色
    HUD_BG = {20, 25, 35},
    HUD_TEXT = {200, 200, 200},
    HUD_ACCENT = {0, 200, 150},
}

-- ====================================================================
-- Stage 2 配色方案 (生物实验室主题)
-- ====================================================================
Config.STAGE2_COLORS = {
    -- 背景颜色
    SPACE_BG = {12, 20, 15},            -- 深绿色背景
    NEBULA_PURPLE = {40, 80, 50},       -- 绿色星云
    NEBULA_BLUE = {20, 60, 40},         -- 暗绿星云

    -- 地形颜色
    TILE_METAL = {45, 70, 55},          -- 生锈金属绿
    TILE_METAL_LIGHT = {65, 100, 75},   -- 亮绿金属
    TILE_ORGANIC = {60, 90, 45},        -- 有机物绿
    TILE_ORGANIC_LIGHT = {80, 120, 60}, -- 亮有机物
    TILE_DANGER = {140, 60, 80},        -- 紫红色危险
    TILE_VEIN = {100, 50, 120},         -- 紫色脉络
    TILE_SLIME = {80, 150, 60},         -- 黏液绿

    -- 特效颜色
    GLOW_GREEN = {60, 255, 100},        -- 生物发光绿
    GLOW_PURPLE = {150, 80, 200},       -- 紫色发光
    SPORE = {120, 200, 80},             -- 孢子颜色
}

-- ====================================================================
-- 敌人类型配置
-- ====================================================================
Config.ENEMY_TYPES = {
    wobbler = {
        width = 24,
        height = 24,
        health = 15,
        speed = 35,
        damage = 8,
        color = {80, 160, 80},
        goldDrop = 8,
    },
    crawler = {
        width = 28,
        height = 28,
        health = 30,
        speed = 60,
        damage = 15,
        color = {100, 60, 120},
        goldDrop = 15,
    },
    flyer = {
        width = 48,
        height = 48,
        health = 20,
        speed = 80,
        damage = 10,
        flyHeight = 100,
        color = {60, 100, 140},
        goldDrop = 20,
    },
    shooter = {
        width = 32,
        height = 32,
        health = 40,
        speed = 0,
        damage = 20,
        shootCooldown = 1.5,
        projectileSpeed = 300,
        color = {140, 80, 60},
        goldDrop = 30,
    },
    charger = {
        width = 36,
        height = 28,
        health = 50,
        speed = 80,
        damage = 25,
        chargeSpeed = 350,
        detectionRange = 200,
        color = {80, 100, 60},
        goldDrop = 35,
    },
    -- 练手房间小BOSS
    mini_boss = {
        width = 48,
        height = 48,
        health = 50,           -- 3-5次攻击可击杀
        speed = 40,
        damage = 15,
        isBoss = true,
        color = {180, 100, 60},
        goldDrop = 100,
    },
    -- 正式关卡BOSS
    boss_giant = {
        width = 84,
        height = 64,
        health = 300,
        speed = 50,
        damage = 30,
        isBoss = true,
        color = {120, 60, 100},
        goldDrop = 200,
    },
    boss_core = {
        width = 60,
        height = 60,
        health = 250,
        speed = 0,
        damage = 25,
        isBoss = true,
        color = {80, 120, 160},
        goldDrop = 250,
    },
}

-- ====================================================================
-- 多人生成点配置 (扩大后的地图)
-- ====================================================================
Config.SPAWN_POINTS = {
    -- 左侧区域
    {x = 200, y = 300},
    {x = 400, y = 500},
    -- 中央区域
    {x = 960, y = 300},
    {x = 1200, y = 600},
    -- 右侧区域
    {x = 1800, y = 400},
    {x = 2000, y = 500},
    -- 顶部区域
    {x = 600, y = 200},
    {x = 1400, y = 200},
    -- 底部区域
    {x = 800, y = 700},
    {x = 1600, y = 700},
}

-- ====================================================================
-- 音效路径
-- ====================================================================
Config.SOUND_PATHS = {
    beam = "Sounds/laser.ogg",
    missile = "Sounds/explosion.ogg",
    jump = "Sounds/jump.ogg",
    hurt = "Sounds/hurt.ogg",
    pickup = "Sounds/pickup.ogg",
    door = "Sounds/door.ogg",
}

Config.BGM_PATH = "Sounds/bgm_space.ogg"

-- ====================================================================
-- 手柄配置
-- ====================================================================
Config.GAMEPAD_DEADZONE = 0.25
Config.GAMEPAD_AXIS_LEFT_X = 0
Config.GAMEPAD_AXIS_LEFT_Y = 1
Config.GAMEPAD_AXIS_RIGHT_X = 2
Config.GAMEPAD_AXIS_RIGHT_Y = 3
Config.GAMEPAD_AXIS_LT = 4
Config.GAMEPAD_AXIS_RT = 5
Config.GAMEPAD_BUTTON_A = 0
Config.GAMEPAD_BUTTON_B = 1
Config.GAMEPAD_BUTTON_X = 2
Config.GAMEPAD_BUTTON_Y = 3
Config.GAMEPAD_BUTTON_LB = 4
Config.GAMEPAD_BUTTON_RB = 5

-- ====================================================================
-- 工具函数
-- ====================================================================

--- 获取指定玩家的颜色配置
---@param playerIndex number 玩家索引 (1-6)
---@return table 颜色配置
function Config.GetPlayerColors(playerIndex)
    local index = math.max(1, math.min(playerIndex, #Config.PLAYER_COLORS))
    return Config.PLAYER_COLORS[index]
end

--- 设置关卡尺寸 (单机/多人)
---@param isMultiplayer boolean 是否多人模式
function Config.SetLevelSize(isMultiplayer)
    if isMultiplayer then
        Config.LEVEL_WIDTH = Config.LEVEL_WIDTH_MULTI
        Config.LEVEL_HEIGHT = Config.LEVEL_HEIGHT_MULTI
    else
        Config.LEVEL_WIDTH = Config.LEVEL_WIDTH_SINGLE
        Config.LEVEL_HEIGHT = Config.LEVEL_HEIGHT_SINGLE
    end
end

return Config
