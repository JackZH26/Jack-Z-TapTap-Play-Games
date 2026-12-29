-- ====================================================================
-- MetroidFusion.lua - 银河战士融合风格核心原型
-- ====================================================================
--
-- 这是一个银河战士风格的2D横版动作游戏核心原型
--
-- 【核心机制】:
-- 1. 角色控制：移动、跳跃、蹬墙跳、8向瞄准
-- 2. 武器系统：光束 + 导弹切换
-- 3. 瓦片地图：可破坏砖块、门
-- 4. X寄生体：击杀敌人后吸收恢复能量
--
-- 【操作说明】:
-- - 方向键/WASD: 移动
-- - 空格: 跳跃（空中靠墙可蹬墙跳）
-- - 下方向键/S: 下蹲（下蹲时可射击）
-- - J/Z/鼠标左键: 射击
-- - K/X/鼠标右键: 按住+射击发射导弹（长按模式）
-- - L键: 瞄准模式（按住 + 方向键调整角度）
--
-- ====================================================================

require "LuaScripts/Utilities/Sample"
require "urhox-libs.UI.GameHUD"
local ShopManager = require "scripts.game.ShopManager"
local Buffs = require "scripts.game.Buffs"
local GameUI = require "scripts.rendering.GameUI"
local State = require "scripts.game.State"
local BuffEffects = require "scripts.rendering.BuffEffects"
local Combat = require "scripts.game.Combat"
local StageManager = require "scripts.game.StageManager"
local Level = require "scripts.game.Level"
Physics = require "scripts.game.Physics"  -- 全局变量避免局部变量限制
Enemy = require "scripts.game.Enemy"      -- 全局变量避免局部变量限制

-- ====================================================================
-- 新模块（模块化重构）
-- ====================================================================
local Constants = require "scripts.game.Constants"
local TileRenderer = require "scripts.rendering.TileRenderer"
local BackgroundRenderer = require "scripts.rendering.BackgroundRenderer"
local PlayerRenderer = require "scripts.rendering.PlayerRenderer"
local EnemyRenderer = require "scripts.rendering.EnemyRenderer"
local HUDRenderer = require "scripts.rendering.HUDRenderer"
StageBoss = require "scripts.game.StageBoss"
StageBossRenderer = require "scripts.rendering.StageBossRenderer"
LaserTrap = require "scripts.game.LaserTrap"
LaserTrapRenderer = require "scripts.rendering.LaserTrapRenderer"
GalleryRenderer = require "scripts.rendering.GalleryRenderer"
CreditsRenderer = require "scripts.rendering.CreditsRenderer"

-- ====================================================================
-- 游戏常量
-- ====================================================================
-- 设计分辨率（游戏逻辑基于此分辨率）
local DESIGN_WIDTH = 1280
local DESIGN_HEIGHT = 720

-- 当前屏幕尺寸（运行时更新，使用全局变量）
SCREEN_WIDTH = 1280
SCREEN_HEIGHT = 720

-- 缩放适配相关（使用全局变量减少局部变量数量）
scaleFactor = 1.0      -- 缩放因子
offsetX = 0            -- X方向偏移（用于居中）
offsetY = 0            -- Y方向偏移（用于居中）
menuTopOffset = 0      -- 菜单顶部安全区偏移（NO_BORDER 策略下顶部被裁剪时向下偏移）
menuRightOffset = 0    -- 菜单右侧安全区偏移
menuBottomOffset = 0   -- 菜单底部安全区偏移

-- 更新缩放因子（NO_BORDER 策略：填满屏幕，可能裁剪边缘）
local function UpdateScaleFactor(physicalWidth, physicalHeight)
    local scaleX = physicalWidth / DESIGN_WIDTH
    local scaleY = physicalHeight / DESIGN_HEIGHT
    scaleFactor = math.max(scaleX, scaleY)  -- NO_BORDER 策略：填满屏幕

    -- 计算居中偏移（可能为负值，表示裁剪）
    local scaledWidth = DESIGN_WIDTH * scaleFactor
    local scaledHeight = DESIGN_HEIGHT * scaleFactor
    offsetX = (physicalWidth - scaledWidth) / 2
    offsetY = (physicalHeight - scaledHeight) / 2
    CreditsRenderer.SetVisibleBounds(-offsetX / scaleFactor, -offsetY / scaleFactor,
        physicalWidth / scaleFactor, physicalHeight / scaleFactor)
end

-- 将物理坐标转换为设计坐标（用于鼠标输入）
local function PhysicalToDesign(px, py)
    local dx = (px - offsetX) / scaleFactor
    local dy = (py - offsetY) / scaleFactor
    return dx, dy
end

-- 物理常量
local GRAVITY = 1800
local PLAYER_SPEED = 280
local PLAYER_JUMP_SPEED = 878  -- 增加约2个瓦片高度（原735 → 878，最大跳跃≈6.7瓦片）
local WALL_JUMP_SPEED_X = 220  -- 蹬墙跳水平速度（45度斜向上）
local WALL_JUMP_SPEED_Y = 220  -- 蹬墙跳垂直速度（与X相等=45度）
local WALL_SLIDE_SPEED = 80

-- 关卡验证用的跳跃范围常量（以瓦片为单位）
local PLAYER_MAX_JUMP_HEIGHT = 7     -- 玩家最大跳跃高度（瓦片）
local PLAYER_MAX_JUMP_DISTANCE = 6   -- 玩家最大跳跃水平距离（瓦片）
local PLAYER_WALL_CLIMB_HEIGHT = 8   -- 蹬墙跳能达到的高度（瓦片）

-- ====================================================================
-- 银河战士风格跳跃攀爬系统常量
-- ====================================================================
-- 墙跳增强
local WALL_JUMP_BUFFER_TIME = 0.1        -- 墙跳输入缓冲时间（100ms）
local WALL_JUMP_COYOTE_TIME = 0.08       -- 离开墙壁后仍可墙跳的时间（80ms）
local WALL_JUMP_COOLDOWN = 0.15          -- 墙跳冷却时间，防止连续触发
local SPIN_JUMP_ROTATION_SPEED = 720     -- 旋转跳跃旋转速度（度/秒）

-- 边缘攀爬（Ledge Grab）
local LEDGE_GRAB_ENABLED = true          -- 是否启用边缘攀爬
local LEDGE_DETECT_DISTANCE = 14         -- 边缘检测距离（增大以提高吸附灵敏度）
local LEDGE_CLIMB_SPEED = 200            -- 翻上边缘的速度
local LEDGE_HANG_OFFSET_Y = 8            -- 悬挂时相对边缘的Y偏移

-- 墙壁攀爬（Wall Climb）- 可选功能
local WALL_CLIMB_ENABLED = false         -- 是否启用墙壁攀爬（默认关闭，银河战士原版无此功能）
local WALL_CLIMB_SPEED = 100             -- 墙壁攀爬速度

-- UTF-8 安全截取（按字符数而非字节数）
local function Utf8Sub(s, maxChars)
    local charCount = 0
    local bytePos = 1
    while bytePos <= #s and charCount < maxChars do
        local b = string.byte(s, bytePos)
        if b < 128 then
            bytePos = bytePos + 1
        elseif b < 224 then
            bytePos = bytePos + 2
        elseif b < 240 then
            bytePos = bytePos + 3
        else
            bytePos = bytePos + 4
        end
        charCount = charCount + 1
    end
    return string.sub(s, 1, bytePos - 1)
end

-- UTF-8 字符数计算
local function Utf8Len(s)
    local len = 0
    local bytePos = 1
    while bytePos <= #s do
        local b = string.byte(s, bytePos)
        if b < 128 then
            bytePos = bytePos + 1
        elseif b < 224 then
            bytePos = bytePos + 2
        elseif b < 240 then
            bytePos = bytePos + 3
        else
            bytePos = bytePos + 4
        end
        len = len + 1
    end
    return len
end

-- 世界常量
local TILE_SIZE = 32
local LEVEL_WIDTH = 60
local LEVEL_HEIGHT = 22

-- 当前关卡实际尺寸（教程关卡可能使用不同尺寸）- 全局变量避免局部变量限制
currentLevelWidth = LEVEL_WIDTH
currentLevelHeight = LEVEL_HEIGHT

-- 前向声明（这些函数/变量在后面定义，但需要在其他地方提前使用）
local GetTile
local IsSolidTile
local level = {}  -- 关卡数据，在 CreateLevel 等函数中填充

-- 武器常量
local BEAM_SPEED = 800
local MISSILE_SPEED = 600
local BEAM_DAMAGE = 10
local MISSILE_DAMAGE = 30
local BEAM_COOLDOWN = 0.15
local MISSILE_COOLDOWN = 0.5

-- 性能保护常量
local MAX_PLAYER_PROJECTILES = 80    -- 玩家投射物总数上限
local MAX_PARTICLES = 300            -- 粒子总数上限
local MAX_RICOCHET_PER_FRAME = 6     -- 每帧弹射产生的新投射物上限

-- 变球炸弹常量
local BOMB_DAMAGE = 20          -- 炸弹伤害（2倍普通子弹）
local BOMB_FUSE_TIME = 2.0      -- 炸弹延时（秒）
local BOMB_COOLDOWN = 0.5       -- 炸弹放置间隔（秒）
local BOMB_RADIUS = 40          -- 爆炸半径

-- 敌人常量
local ENEMY_SPEED = 60
local ENEMY_HEALTH = 30
local ENEMY_RESPAWN_TIME_BASE = 8   -- 基础刷新时间（秒）- 从20秒缩短到8秒
local ENEMY_RESPAWN_TIME_MIN = 2    -- 最小刷新时间（高积分时）
local BOSS_RESPAWN_TIME_BASE = 15   -- BOSS基础刷新时间（秒）
local BOSS_RESPAWN_TIME_MIN = 5     -- BOSS最小刷新时间

---@type table|nil 玩家对象前向声明（在后面初始化）
local player = nil

-- 根据玩家积分计算动态刷新时间
-- 积分越高，刷新越快
local function GetDynamicRespawnTime(isBoss)
    local score = player and player.score or 0
    local baseTime = isBoss and BOSS_RESPAWN_TIME_BASE or ENEMY_RESPAWN_TIME_BASE
    local minTime = isBoss and BOSS_RESPAWN_TIME_MIN or ENEMY_RESPAWN_TIME_MIN

    -- 每1000分减少1秒刷新时间，最低不低于最小值
    local reduction = math.floor(score / 1000)
    local respawnTime = math.max(minTime, baseTime - reduction)

    return respawnTime
end

-- 敌人类型配置
local ENEMY_TYPES = {
    -- 摇摆虫（最弱敌人，缓慢摇摆前进）
    wobbler = {
        width = 24,
        height = 24,
        health = 15,
        speed = 35,
        damage = 8,
        color = {80, 160, 80},   -- 浅绿色
        score = 5,   -- 击杀积分
    },
    -- 爬行者（基础敌人）
    crawler = {
        width = 28,
        height = 28,
        health = 30,
        speed = 60,
        damage = 15,
        color = {120, 60, 140},  -- 紫色
        score = 10,  -- 击杀积分
    },
    -- 飞行者（空中追踪）
    flyer = {
        width = 48,
        height = 48,
        health = 20,
        speed = 80,
        damage = 10,
        color = {60, 140, 180},  -- 青蓝色
        score = 15,  -- 击杀积分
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
        color = {180, 80, 60},  -- 橙红色
        score = 25,  -- 击杀积分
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
        color = {140, 100, 60},  -- 棕色
        score = 30,  -- 击杀积分
    },
    -- BOSS: 巨型爬虫
    boss_giant = {
        width = 84,
        height = 64,
        health = 900,
        speed = 40,
        damage = 30,
        jumpCooldown = 3.0,
        summonCooldown = 8.0,
        color = {100, 40, 120},  -- 深紫色
        isBoss = true,
        score = 500,  -- BOSS击杀积分
    },
    -- BOSS: X核心
    boss_core = {
        width = 60,
        height = 60,
        health = 750,
        speed = 60,
        damage = 20,
        shootCooldown = 0.8,
        shieldDuration = 3.0,
        shieldCooldown = 10.0,
        color = {180, 60, 100},  -- 粉红色
        isBoss = true,
        score = 500,  -- BOSS击杀积分
    },
    -- 分数触发 BOSS（通用配置，具体属性在 SCORE_BOSS_TYPES 中覆盖）
    score_boss = {
        width = 72,
        height = 72,
        health = 1200,
        speed = 50,
        damage = 15,
        color = {200, 50, 50},
        isBoss = true,
        score = 200,
    },
    -- 关底 BOSS（Stage 1-10，动态配置来自 StageBoss.CONFIGS）
    stage_boss = {
        width = 72,
        height = 64,
        health = 600,
        speed = 60,
        damage = 15,
        color = {200, 60, 60},
        isBoss = true,
        score = 300,
    },

    -- ====================================================================
    -- 竞技场 BOSS (Stage 8) - 闪现+多弹幕
    -- ====================================================================
    arena_boss = {
        width = 72,
        height = 72,
        health = 1500,
        speed = 0,       -- 不做常规移动，通过闪现位移
        damage = 18,
        color = {150, 30, 180},  -- 暗紫色
        isBoss = true,
        beamImmune = true,
        score = 800,
        teleportInterval = 5.0,  -- 每5秒闪现
        skillCooldown = 1.8,     -- 弹幕间隔
    },

    -- ====================================================================
    -- 隐藏关专属怪物（生物实验室 - STAGE 2）
    -- ====================================================================

    -- 变异黏液怪（死亡时分裂成2个小型黏液）
    mutant_slime = {
        width = 32,
        height = 24,
        health = 25,
        speed = 35,
        damage = 12,
        color = {80, 200, 100},  -- 毒绿色
        score = 20,
        splitOnDeath = true,     -- 死亡分裂
        splitCount = 2,          -- 分裂数量
        isHiddenStage = true,    -- 隐藏关专属
    },
    -- 小型黏液（分裂产物）
    mini_slime = {
        width = 18,
        height = 14,
        health = 10,
        speed = 50,
        damage = 8,
        color = {100, 220, 120}, -- 浅绿色
        score = 5,
        isHiddenStage = true,
    },
    -- 生化蜘蛛（可以爬墙，从天花板突袭）
    bio_spider = {
        width = 52,
        height = 44,
        health = 35,
        speed = 70,
        damage = 18,
        color = {60, 60, 80},    -- 深灰蓝色
        score = 25,
        canClimbWalls = true,    -- 可爬墙
        ambushRange = 150,       -- 突袭范围
        isHiddenStage = true,
    },
    -- 毒液喷射者（远程毒素攻击，造成持续伤害）
    toxic_spitter = {
        width = 30,
        height = 34,
        health = 45,
        speed = 30,
        damage = 8,
        shootCooldown = 2.0,
        shootRange = 280,
        color = {140, 180, 50},  -- 黄绿色
        score = 35,
        poisonDamage = 3,        -- 每秒毒素伤害
        poisonDuration = 3.0,    -- 中毒持续时间
        isHiddenStage = true,
    },
    -- 寄生虫群（小型快速，成群出现）
    parasite_swarm = {
        width = 16,
        height = 16,
        health = 8,
        speed = 120,
        damage = 5,
        color = {180, 80, 180},  -- 紫红色
        score = 8,
        swarmSize = 4,           -- 群体大小
        isHiddenStage = true,
    },
    -- X实验体（变形者，模仿玩家行为）
    experiment_x = {
        width = 28,
        height = 40,
        health = 60,
        speed = 55,
        damage = 20,
        color = {200, 100, 50},  -- 橙褐色
        score = 50,
        canMimic = true,         -- 可模仿
        mimicCooldown = 5.0,     -- 模仿冷却
        isHiddenStage = true,
    },

    -- ====================================================================
    -- 隐藏关专属 BOSS（生物实验室 - STAGE 2）
    -- ====================================================================

    -- BOSS: 噩梦体（重力控制，银河战士经典BOSS）
    boss_nightmare = {
        width = 96,
        height = 80,
        health = 1500,
        speed = 45,
        damage = 35,
        color = {40, 40, 60},    -- 深蓝灰色
        isBoss = true,
        score = 800,
        gravityPulse = true,     -- 重力脉冲攻击
        gravityRange = 200,      -- 重力影响范围
        phaseCooldown = 8.0,     -- 阶段切换冷却
        isHiddenStage = true,
    },
    -- BOSS: SA-X（玩家克隆体，使用相同武器）
    boss_sax = {
        width = 32,
        height = 48,
        health = 1350,
        speed = 65,
        damage = 25,
        color = {180, 180, 200}, -- 银白色
        isBoss = true,
        score = 1000,
        canShoot = true,         -- 可射击（冰冻光束）
        shootCooldown = 0.6,
        canJump = true,          -- 可跳跃
        jumpForce = 400,
        iceBeam = true,          -- 冰冻光束
        isHiddenStage = true,
    },
    -- BOSS: 欧米茄变异体（最终BOSS，多阶段战斗）
    boss_omega = {
        width = 120,
        height = 100,
        health = 2400,
        speed = 35,
        damage = 45,
        color = {100, 20, 40},   -- 深红色
        isBoss = true,
        score = 1500,
        phases = 3,              -- 3个战斗阶段
        summonCooldown = 6.0,    -- 召唤小怪冷却
        laserCooldown = 4.0,     -- 激光攻击冷却
        isHiddenStage = true,
    },

    -- ====================================================================
    -- 装甲怪物（普通子弹免疫，仅导弹/炸弹有效）
    -- ====================================================================

    -- 跳砸怪（接近玩家后跳起砸地攻击）- 1.5倍尺寸
    stomper = {
        width = 60,
        height = 54,
        health = 350,
        speed = 55,
        damage = 30,
        color = {100, 80, 60},   -- 棕灰色（岩石感）
        score = 200,
        isBoss = true,           -- 按积分Boss标准掉落（5个X寄生体）
        beamImmune = false,      -- 普通子弹可击中
        jumpForce = -750,        -- 跳跃力度（更强，跳得更高更远）
        stompRange = 350,        -- 触发跳砸的距离（更远就能起跳）
        stompDamage = 40,        -- 砸地伤害
        stompCooldown = 3.0,     -- 跳砸冷却
        shockwaveRange = 100,    -- 震波伤害范围（缩小后范围相应缩小）
        platformHuntInterval = 4.0, -- 跨平台追踪检查间隔
    },
    -- 毛毛虫怪（平时蠕动，发现玩家后冲刺）- 2倍尺寸
    caterpillar = {
        width = 96,
        height = 40,
        health = 300,
        speed = 30,              -- 平时蠕动速度（略快些弥补体型缩小）
        rushSpeed = 280,         -- 冲刺速度
        damage = 25,
        color = {60, 140, 50},   -- 黄绿色（毛毛虫）
        score = 200,
        isBoss = true,           -- 按积分Boss标准掉落（5个X寄生体）
        beamImmune = false,      -- 普通子弹可击中
        detectRange = 280,       -- 发现玩家的距离
        rushDuration = 1.5,      -- 冲刺持续时间
        rushCooldown = 2.0,      -- 冲刺冷却
        platformHuntInterval = 3.5, -- 跨平台追踪检查间隔
    },
}

-- 颜色定义（银河战士风格）
local COLORS = {
    -- 萨姆斯配色（Varia Suit 经典风格）
    SUIT_ORANGE = {220, 140, 50},         -- 橙色主体
    SUIT_ORANGE_LIGHT = {255, 180, 80},   -- 橙色高光
    SUIT_ORANGE_DARK = {160, 90, 30},     -- 橙色阴影
    SUIT_YELLOW = {200, 190, 80},         -- 黄绿色内衬
    SUIT_YELLOW_LIGHT = {230, 220, 120},  -- 黄绿高光
    SUIT_YELLOW_DARK = {140, 130, 50},    -- 黄绿阴影
    SUIT_RED = {180, 60, 80},             -- 红色头盔
    SUIT_RED_LIGHT = {220, 100, 120},     -- 红色高光
    SUIT_RED_DARK = {120, 40, 50},        -- 红色阴影
    SUIT_CYAN = {60, 160, 180},           -- 青蓝色手臂炮
    SUIT_CYAN_LIGHT = {100, 200, 220},    -- 青蓝高光
    SUIT_CYAN_DARK = {30, 100, 120},      -- 青蓝阴影
    VISOR = {80, 255, 120},               -- 绿色面罩发光
    VISOR_GLOW = {120, 255, 150},         -- 面罩光晕

    -- 场景配色
    METAL_DARK = {40, 50, 55},
    METAL_LIGHT = {80, 90, 100},
    METAL_ACCENT = {60, 70, 80},
    GLOW_GREEN = {80, 255, 120},
    GLOW_RED = {255, 80, 80},
    GLOW_BLUE = {80, 180, 255},
    WARNING = {255, 150, 50},             -- 警告橙色（炸弹用）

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

-- 瓦片类型定义
local TILE_TYPES = {
    AIR = 0,
    STONE = 1,        -- 石砖
    BREAKABLE = 2,    -- 可破坏（旧版，保留兼容）
    METAL = 3,        -- 金属板
    ICE = 4,          -- 冰块
    LAVA = 5,         -- 熔岩岩石
    ORGANIC = 6,      -- X感染有机物
    SPIKE_UP = 7,     -- 向上尖刺
    SPIKE_DOWN = 8,   -- 向下尖刺
    CRACKED = 9,      -- 裂纹砖块（普通攻击3次破坏）- 棕色裂纹图案
    MISSILE_ONLY = 10, -- 导弹专用砖块（只能导弹破坏）- 红色警告图案
    HIDDEN_BREAKABLE = 11, -- 隐藏可破坏（外观同 METAL，炸弹攻击后变 REVEALED_BREAKABLE）
    SECRET_PASSAGE = 12,   -- 秘密通道入口（仅形态球可通过，触发关卡切换）
    REVEALED_BREAKABLE = 13, -- 揭示后的可破坏瓦片（红色警告 + 裂纹，一发导弹可摧毁）
    DOOR = 14,             -- 门（教程关卡出口）
}

-- 瓦片耐久度表（key = "x,y", value = 剩余耐久）
local tileHealth = {}

-- ====================================================================
-- 全局变量
-- ====================================================================
local nvg_ = nil
local scene_ = nil
local cameraNode_ = nil

-- 游戏状态: "menu", "playing", "gameover"
local gameState = "menu"

-- 前向声明（函数和变量在后面定义）
local PlaySound
local joystick_  -- 虚拟摇杆（前向声明，用于检查是否已创建）

-- ====================================================================
-- 更新日志系统
-- ====================================================================
local changelogVisible = false        -- 是否显示更新日志窗口
local changelogButtonHovered = false  -- 更新日志按钮悬停状态
local changelogScrollY = 0            -- 滚动位置
local changelogMaxScroll = 0          -- 最大滚动距离
local changelogDragging = false       -- 触摸拖拽滚动中
local changelogDragLastY = 0          -- 上一帧触摸Y坐标（设计坐标）
changelogDetailBtnRect = nil          -- "查看详情"按钮的实际屏幕矩形（由绘制函数更新）

-- 主菜单排行榜系统
menuLeaderboardVisible = false       -- 是否显示排行榜窗口
menuLeaderboardHovered = false       -- 排行榜按钮悬停状态
menuLeaderboardLoading = false       -- 排行榜是否加载中
menuLeaderboardData = {}             -- 排行榜数据（独立于游戏结束排行榜）
menuLeaderboardMyRank = nil          -- 我的排名

-- 更新日志数据（最新的在前）
local changelogEntries = {
    {
        version = "1.4.9",
        date = "2026-02-16",
        summary = "毛毛虫和跳砸怪不再免疫普通子弹，光束炮即可击伤；前6关不再刷新积分Boss，第7关起才会出现，降低前期难度；击杀关底Boss时若所有Buff已满级，不再弹出购买选择框"
    },
    {
        version = "1.4.0",
        date = "2026-02-11",
        summary = "第六关「深层通道」全面改造：关卡扩展为180×20超宽T型迷宫布局，新增24组非对称T型结构；引入魂斗罗风格可伸缩激光陷阱系统，8道激光分4组交替发射，需要观察-等待-冲刺通过；激光发射器增大并添加呼吸灯效果，激光射程和宽度翻倍；全关卡均匀分布小怪，毛毛虫和跳砸怪仅在终局区激光前出现；关底Boss刷新位置移至右侧门前区域"
    },
    {
        version = "1.3.0",
        date = "2026-02-09",
        summary = "修复第十关Boss击杀后闪退问题（防止同帧重复击杀、Boss无敌期不再被炸弹和燃烧伤害穿透）；优化手机虚拟摇杆：下按只触发下蹲，不再误触变球（变球请使用专用按钮）；修复返回启动界面时关卡音乐未停止的问题"
    },
    {
        version = "1.2.9",
        date = "2026-02-09",
        summary = "跳跃高度提升两个瓦片，更容易跨越平台间隔；边缘吸附大幅增强，跳跃接近平台边缘时自动抓取，检测范围更广、触发窗口更宽容；不同屏幕分辨率UI安全区适配，底部操作提示、右侧武器信息、菜单按钮等在非16:9屏幕上不再被裁切"
    },
    {
        version = "1.2.0",
        date = "2026-02-09",
        summary = "第八关「战斗竞技场」大幅扩展：从3层平台升级为6层立体平台，关卡高度翻倍；新增竞技场Boss，悬浮无视地形，每5秒闪现到玩家视野内随机位置，循环释放散射、螺旋、十字、扇形四种弹幕，低血量时攻击加速；stomper和caterpillar各3只同时出场，怪物总数从14只增至23只；出口门移至最高层右侧平台"
    },
    {
        version = "1.1.9",
        date = "2026-02-09",
        summary = "共振双子Boss优化：间距加倍至12瓦片；伤害判定改为严格连线内部判定，子弹必须在两个Boss之间才能造成伤害；外侧命中的所有子弹（含穿透弹、导弹）物理弹开。修复激光渲染超出连线范围、双杀后门未解锁、闪电链击杀缺少死亡动画等问题"
    },
    {
        version = "1.1.7",
        date = "2026-02-08",
        summary = "商店按钮红点提示：当玩家金币足够购买2个或以上buff时显示红点徽标，购买后金币不足时自动消失"
    },
    {
        version = "1.1.6",
        date = "2026-02-08",
        summary = "第一关路径提示：玩家在关卡左侧停留超8秒未向右探索时，屏幕出现带动画的箭头提示引导玩家向右寻找出口门"
    },
    {
        version = "1.1.4",
        date = "2026-02-08",
        summary = "修复双子Boss被击杀时游戏卡住的崩溃问题；修复双杀成功后已死亡Boss无法移除的问题；修复Stage Boss死亡时重复掉落X寄生体"
    },
    {
        version = "1.1.0",
        date = "2026-02-08",
        summary = "关卡生成系统重构：第1-10关拆分为独立生成函数支持逐关自定义布局；第3关和第7关布局调整优化战斗空间；修复移动端虚拟按钮无响应问题"
    },
    {
        version = "1.0.43",
        date = "2026-02-08",
        summary = "第七关关底BOSS替换为「共振双子」：两个Boss同时出现同步移动，仅内侧可攻击外侧免疫；互射散射子弹+每10秒激光连线；击杀后10秒内需双杀否则满血复活"
    },
    {
        version = "1.0.40",
        date = "2026-02-08",
        summary = "怪物体系调整：飞行者和生物蜘蛛体积翻倍；第1、2关移除跳砸怪和毛毛虫，新增摇摆虫（低血量低伤害的入门级怪物），降低前期难度"
    },
    {
        version = "1.0.39",
        date = "2026-02-07",
        summary = "排行榜优化：昵称UTF-8安全截取不再截断中文、关卡数据修复（改用底层API请求max_stage）；关底BOSS改为从关卡中央刷新；第4关起BOSS血量+30%；Buff升级价格倍率1.5→1.8；攻速Buff每级-25%下调至-17.5%"
    },
    {
        version = "1.0.29",
        date = "2026-02-07",
        summary = "修复HUD左侧安全区适配：能量条、盾牌等左上角信息在手机上不再被裁切；修复Restart后关底BOSS门状态未重置导致无法通关的问题；更新日志窗口支持触摸拖拽滚动"
    },
    {
        version = "1.0.28",
        date = "2026-02-07",
        summary = "修复大猩猩BOSS (Stage 5) 的goto跳转导致脚本加载失败的崩溃问题"
    },
    {
        version = "1.0.27",
        date = "2026-02-07",
        summary = "装甲怪物调整：跳砸怪和毛毛虫体型缩小一半，新增跨平台追踪AI，怪物能主动跳跃或掉落追踪玩家所在平台层"
    },
    {
        version = "1.0.26",
        date = "2026-02-06",
        summary = "新增装甲怪物系统：跳砸怪（接近后跳砸+震波）和毛毛虫（多节蠕动+冲刺），免疫普通光束，仅导弹/炸弹可伤害，全12关配置出场"
    },
    {
        version = "1.0.25",
        date = "2026-02-06",
        summary = "关底BOSS系统：每关出口门前触发BOSS战，击败后解锁出口门+200金币+BOSS奖励商店；新增Buff商店系统（Archero风格），支持多重射击、弹射、火焰弹、冰霜弹、闪电链、穿透、吸血等Buff"
    },
    {
        version = "1.2.2",
        date = "2026-02-07",
        summary = "主菜单排行榜系统：启动界面新增排行榜按钮，可查看全球前10名玩家排名、昵称、最高积分与最远关卡，高亮显示自己的排名"
    },
    {
        version = "1.2.1",
        date = "2026-02-07",
        summary = "UI安全区适配：启动页右侧按钮（更新日志、排行榜）下移避免被手机刘海/状态栏遮挡，优化按钮布局适配不同屏幕尺寸"
    },
    {
        version = "1.2.0",
        date = "2026-02-06",
        summary = "生物实验室主题系统：第12关全新视觉风格，6种生物实验室专属瓦片，太空植物园背景，3种新敌人（变异史莱姆、迷你史莱姆、生物蜘蛛）"
    },
    {
        version = "1.1.1",
        date = "2026-02-05",
        summary = "稳定性修复：修复22处数值显示可能导致崩溃的问题（HUD能量、导弹、金币、积分，多人模式生命值、击杀、死亡等），确保BOSS战斗和商店系统更加稳定"
    },
    {
        version = "1.1.0",
        date = "2026-02-04",
        summary = "BOSS系统大更新：新增冰霜寒龙、暗影刺客、熔岩巨兽、雷霆领主4种全新BOSS，每种BOSS拥有4种独特弹幕技能（共16种新技能），优化BOSS刷新逻辑避免连续重复"
    },
    {
        version = "1.0.9",
        date = "2026-02-03",
        summary = "新增积分触发隐藏BOSS系统（每500分触发强力BOSS，多种弹幕技能），新增隐藏房间探索机制"
    },
    {
        version = "1.0.8",
        date = "2026-02-03",
        summary = "死亡界面RESTART按钮改为金色像素风格（与启动界面一致），修复双击下键变球误触发问题"
    },
    {
        version = "1.0.7",
        date = "2026-02-03",
        summary = "整理更新日志，补充历史版本功能记录，完善版本追溯"
    },
    {
        version = "1.0.6",
        date = "2026-02-03",
        summary = "全新启动界面：2D像素风太空背景、图片Logo、外星战舰风格飞船、精美过渡动画、启动背景音乐与点击音效"
    },
    {
        version = "1.0.5",
        date = "2026-02-02",
        summary = "新增手柄支持：适配XInput/DirectInput手柄，支持所有轴和按钮输入，优化手柄操作体验"
    },
    {
        version = "1.0.4",
        date = "2026-02-02",
        summary = "将路径演示功能替换为更新日志功能，支持滚动查看历史更新"
    },
    {
        version = "1.0.3",
        date = "2026-02-01",
        summary = "新增声音控制功能：右上角静音开关按钮，一键切换全局音效状态"
    },
    {
        version = "1.0.2",
        date = "2026-01-30",
        summary = "新增Buff商店系统：Archero风格Buff（多重射击、弹射、火焰、冰霜、闪电链等），支持稀有度和堆叠机制"
    },
    {
        version = "1.0.1",
        date = "2026-01-25",
        summary = "优化敌人AI行为，新增X寄生体掉落机制，修复蹬墙跳偶发失效问题，增加积分排行榜功能，接入云存储"
    },
    {
        version = "1.0.0",
        date = "2026-01-15",
        summary = "银河战士风格核心原型首次发布，包含角色控制、武器系统、瓦片地图、物理碰撞检测"
    },
}

-- ====================================================================
-- 主菜单系统
-- ====================================================================
local menuState = {
    -- 动画时间
    time = 0,

    -- 模式选择: 1 = 单人模式, 2 = 多人对战
    selectedMode = 1,

    -- 按钮悬停状态
    singlePlayerHovered = false,
    multiPlayerHovered = false,
    startButtonHovered = false,

    -- 提示消息
    showToast = false,
    toastMessage = "",
    toastTimer = 0,

    -- 飞船动画
    shipY = 0,
    shipFlamePhase = 0,

    -- 2D背景图片
    bgImage = -1,           -- 背景图片handle
    bgImageWidth = 0,       -- 背景图片原始宽度
    bgImageHeight = 0,      -- 背景图片原始高度

    -- Logo图片
    logoImage = -1,         -- Logo图片handle
    logoImageWidth = 0,     -- Logo图片原始宽度
    logoImageHeight = 0,    -- Logo图片原始高度

    -- 前层闪烁星星（覆盖在背景图片上方）
    frontStars = {},

    -- 初始化标志
    initialized = false,

    -- 菜单背景音乐
    bgmNode = nil,
    bgmSource = nil,

    -- ===== 过渡动画状态 =====
    transition = {
        active = false,         -- 是否正在过渡
        phase = 0,              -- 动画阶段: 0=未开始, 1=闪烁, 2=飞出, 3=黑屏
        timer = 0,              -- 当前阶段计时器
        blinkCount = 0,         -- 闪烁次数计数
        blinkVisible = true,    -- 闪烁时文字是否可见

        -- 飞出动画偏移量
        logoOffsetY = 0,        -- Logo向上飞出偏移
        textOffsetY = 0,        -- 文字向下飞出偏移
        shipOffsetX = 0,        -- 飞船向右飞出偏移
        shipFlameScale = 1.0,   -- 飞船火焰放大倍数

        -- 黑屏透明度
        fadeAlpha = 0,
    },
}

-- 初始化菜单资源
local function InitMenuAssets()
    if menuState.initialized then return end
    menuState.initialized = true

    -- 加载2D背景图片
    if nvg_ then
        -- 尝试从.tmp目录加载用户上传的图片
        menuState.bgImage = nvgCreateImage(nvg_, "assets/space_bg_20260202233724.png", 0)
        if menuState.bgImage > 0 then
            menuState.bgImageWidth, menuState.bgImageHeight = nvgImageSize(nvg_, menuState.bgImage)
            print("[Menu] Background image loaded: " .. menuState.bgImageWidth .. "x" .. menuState.bgImageHeight)
        else
            print("[Menu] Warning: Failed to load background image")
        end

        -- 加载Logo图片（透明背景，最终版本）
        menuState.logoImage = nvgCreateImage(nvg_, "assets/edited_logo_final_20260202234910.png", 0)
        if menuState.logoImage > 0 then
            menuState.logoImageWidth, menuState.logoImageHeight = nvgImageSize(nvg_, menuState.logoImage)
            print("[Menu] Logo image loaded: " .. menuState.logoImageWidth .. "x" .. menuState.logoImageHeight)
        else
            print("[Menu] Warning: Failed to load logo image")
        end
    end

    -- 生成前层闪烁星星（覆盖在背景图片上方，数量适中）
    for i = 1, 80 do
        -- 避免在中央区域（飞船和Logo区域）放置太多星星
        local x = math.random(0, DESIGN_WIDTH)
        local y = math.random(0, DESIGN_HEIGHT)

        -- 调整分布：边缘区域星星更多
        if math.random() > 0.4 then
            -- 60%的星星在边缘区域
            if math.random() > 0.5 then
                x = math.random() > 0.5 and math.random(0, 200) or math.random(DESIGN_WIDTH - 200, DESIGN_WIDTH)
            else
                y = math.random() > 0.5 and math.random(0, 150) or math.random(DESIGN_HEIGHT - 150, DESIGN_HEIGHT)
            end
        end

        table.insert(menuState.frontStars, {
            x = x,
            y = y,
            size = 1 + math.random() * 3,               -- 星星大小 1-4
            brightness = 150 + math.random(105),        -- 基础亮度 150-255
            twinkleSpeed = 1.5 + math.random() * 4,     -- 闪烁速度（较慢到快）
            twinkleOffset = math.random() * math.pi * 2, -- 随机相位
            hasGlow = math.random() > 0.7,              -- 30%的星星有光晕
            glowSize = 3 + math.random() * 5,           -- 光晕大小
            color = math.random(4),                     -- 1=白, 2=淡蓝, 3=淡黄, 4=淡粉
        })
    end

    -- 加载并播放菜单背景音乐
    if scene_ then
        local menuBgm = cache:GetResource("Sound", "audio/newbackground-atart.ogg")
        if menuBgm then
            menuBgm.looped = true
            menuState.bgmNode = scene_:CreateChild("MenuBGM")
            menuState.bgmSource = menuState.bgmNode:CreateComponent("SoundSource")
            menuState.bgmSource.soundType = "Music"
            menuState.bgmSource.gain = 0.8
            menuState.bgmSource:Play(menuBgm)
            print("[Menu] Background music started!")
        else
            print("[Menu] Warning: Failed to load menu background music")
        end
    end

    print("[Menu] Assets initialized with " .. #menuState.frontStars .. " front stars")
end

-- 游戏背景音乐变量（前向声明，确保 StartGameBGM/RestartGame 引用同一变量）
-- 背景音乐节点/播放源 (存入 State 表以减少 upvalue)
-- State.bgmNode / State.bgmSource

-- 停止菜单背景音乐
local function StopMenuBGM()
    if menuState.bgmSource then
        menuState.bgmSource:Stop()
    end
    if menuState.bgmNode then
        menuState.bgmNode:Remove()
        menuState.bgmNode = nil
        menuState.bgmSource = nil
    end
end

-- 启动游戏背景音乐
local function StartGameBGM()
    if State.bgmSource then return end  -- 已经在播放

    local bgm = cache:GetResource("Sound", "audio/music_1770011760018.ogg")
    if bgm and scene_ then
        bgm.looped = true
        State.bgmNode = scene_:CreateChild("BGM")
        State.bgmSource = State.bgmNode:CreateComponent("SoundSource")
        State.bgmSource.soundType = "Music"
        State.bgmSource.gain = 0.4
        State.bgmSource:Play(bgm)
        print("[Audio] Game background music started!")
    end
end

-- ====================================================================
-- 画廊关卡 BGM（使用 State 表存储，避免增加 upvalue 数量）
-- ====================================================================
-- State.galleryBgmNode / State.galleryBgmSource

local function StartGalleryBGM()
    if State.galleryBgmSource then return end
    local bgm = cache:GetResource("Sound", "audio/ending.ogg")
    if bgm and scene_ then
        bgm.looped = true
        State.galleryBgmNode = scene_:CreateChild("GalleryBGM")
        State.galleryBgmSource = State.galleryBgmNode:CreateComponent("SoundSource")
        State.galleryBgmSource.soundType = "Music"
        State.galleryBgmSource.gain = 0.3
        State.galleryBgmSource:Play(bgm)
        print("[Audio] Gallery background music started!")
    end
end

local function StopGalleryBGM()
    if State.galleryBgmSource then State.galleryBgmSource:Stop() end
    if State.galleryBgmNode then State.galleryBgmNode:Remove() end
    State.galleryBgmNode = nil
    State.galleryBgmSource = nil
end

-- 判断当前是否为画廊关卡
local function IsGalleryStage()
    local stageIndex = State.currentStage or 1
    local stageConfig = Level.STAGES[stageIndex]
    return stageConfig and stageConfig.style == "gallery"
end

-- 更新菜单动画
local function UpdateMenu(dt)
    menuState.time = menuState.time + dt

    -- 飞船浮动动画（只在非过渡状态下浮动）
    if not menuState.transition.active then
        menuState.shipY = math.sin(menuState.time * 1.5) * 8
    end
    menuState.shipFlamePhase = menuState.shipFlamePhase + dt * 15

    -- 更新提示消息
    if menuState.showToast then
        menuState.toastTimer = menuState.toastTimer - dt
        if menuState.toastTimer <= 0 then
            menuState.showToast = false
        end
    end

    -- ===== 过渡动画更新 =====
    local trans = menuState.transition
    if trans.active then
        -- 播放点击音效（只播放一次）
        if not trans.soundPlayed then
            trans.soundPlayed = true
            -- 使用 pcall 安全调用，避免 PlaySound 未定义时报错
            if PlaySound then
                PlaySound("menu_click", 1.0)
            end
        end

        trans.timer = trans.timer + dt

        if trans.phase == 1 then
            -- 阶段1: PRESS START 闪烁3次（每次闪烁0.15秒）
            local blinkInterval = 0.15
            local blinkTime = trans.timer
            local currentBlink = math.floor(blinkTime / blinkInterval)
            trans.blinkVisible = (currentBlink % 2) == 0

            if currentBlink >= 6 then  -- 3次闪烁 = 6个切换（亮-暗-亮-暗-亮-暗）
                -- 进入下一阶段
                trans.phase = 2
                trans.timer = 0
                trans.blinkVisible = false  -- 闪烁结束后隐藏
                print("[Menu] Transition phase 2: text fly out + flame grow")
            end

        elseif trans.phase == 2 then
            -- 阶段2: Logo和文字飞出，飞船尾焰变大（飞船不动）- 1.2秒
            local flyDuration = 1.2
            local progress = math.min(trans.timer / flyDuration, 1.0)
            -- 使用 easeOutQuad 减速效果，更自然
            local eased = 1 - (1 - progress) * (1 - progress)

            -- Logo 向上飞出
            trans.logoOffsetY = -eased * (DESIGN_HEIGHT * 0.8)
            -- 文字向下飞出
            trans.textOffsetY = eased * (DESIGN_HEIGHT * 0.8)
            -- 飞船尾焰变大（飞船不动）
            trans.shipFlameScale = 1.0 + eased * 2.5  -- 火焰放大到3.5倍
            trans.shipOffsetX = 0  -- 飞船保持不动

            if progress >= 1.0 then
                -- 进入等待阶段
                trans.phase = 3
                trans.timer = 0
                print("[Menu] Transition phase 3: wait with big flame")
            end

        elseif trans.phase == 3 then
            -- 阶段3: 等待，尾焰保持大（1.0秒）
            local waitDuration = 1.0
            trans.shipFlameScale = 3.5  -- 保持火焰最大

            if trans.timer >= waitDuration then
                trans.phase = 4
                trans.timer = 0
                print("[Menu] Transition phase 4: ship fly out")
            end

        elseif trans.phase == 4 then
            -- 阶段4: 飞船飞出屏幕（1.2秒）
            local shipFlyDuration = 1.2
            local progress = math.min(trans.timer / shipFlyDuration, 1.0)
            -- 使用 easeInQuad 加速效果
            local eased = progress * progress

            -- 飞船向右上飞出
            trans.shipOffsetX = eased * (DESIGN_WIDTH * 1.5)
            trans.shipFlameScale = 3.5  -- 保持火焰大

            if progress >= 1.0 then
                -- 进入黑屏阶段
                trans.phase = 5
                trans.timer = 0
                print("[Menu] Transition phase 5: fade to black")
            end

        elseif trans.phase == 5 then
            -- 阶段5: 渐变黑屏（0.5秒）
            local fadeDuration = 0.5
            local progress = math.min(trans.timer / fadeDuration, 1.0)
            trans.fadeAlpha = progress * 255

            if progress >= 1.0 then
                -- 过渡完成，停止菜单音乐，启动游戏音乐，进入游戏
                StopMenuBGM()
                StartGameBGM()
                gameState = "playing"
                trans.active = false
                trans.phase = 0
                -- 重置过渡状态以备下次使用
                trans.logoOffsetY = 0
                trans.textOffsetY = 0
                trans.shipOffsetX = 0
                trans.shipFlameScale = 1.0
                trans.fadeAlpha = 0
                -- 进入游戏后创建虚拟控件（而不是在启动时）
                -- 使用 joystick_ 变量检查是否已创建（在 CreateGameHUD 中设置）
                if not joystick_ then
                    CreateGameHUD()
                end
                print("[Menu] Transition complete, starting game!")
            end
        end
    end
end

-- 绘制主菜单
local function DrawMenu(vg)
    InitMenuAssets()

    local centerX = DESIGN_WIDTH / 2
    local centerY = DESIGN_HEIGHT / 2

    -- ========== 2D背景图片 ==========
    if menuState.bgImage > 0 then
        -- 计算图片缩放以覆盖整个屏幕（Cover模式）
        local imgW = menuState.bgImageWidth
        local imgH = menuState.bgImageHeight
        local scaleX = DESIGN_WIDTH / imgW
        local scaleY = DESIGN_HEIGHT / imgH
        local scale = math.max(scaleX, scaleY)  -- Cover模式取较大值

        local drawW = imgW * scale
        local drawH = imgH * scale
        local drawX = (DESIGN_WIDTH - drawW) / 2
        local drawY = (DESIGN_HEIGHT - drawH) / 2

        -- 绘制背景图片
        local imgPaint = nvgImagePattern(vg, drawX, drawY, drawW, drawH, 0, menuState.bgImage, 1.0)
        nvgBeginPath(vg)
        nvgRect(vg, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT)
        nvgFillPaint(vg, imgPaint)
        nvgFill(vg)
    else
        -- 回退：如果图片加载失败，显示深蓝色背景
        nvgBeginPath(vg)
        nvgRect(vg, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT)
        local bgGrad = nvgLinearGradient(vg, 0, 0, 0, DESIGN_HEIGHT,
            nvgRGB(5, 15, 35), nvgRGB(10, 25, 50))
        nvgFillPaint(vg, bgGrad)
        nvgFill(vg)
    end

    -- ========== 前层闪烁星星 ==========
    for _, star in ipairs(menuState.frontStars) do
        local twinkle = 0.5 + 0.5 * math.sin(menuState.time * star.twinkleSpeed + star.twinkleOffset)
        local alpha = math.floor(star.brightness * twinkle)

        -- 星星光晕效果（大星星有发光）
        if star.hasGlow then
            nvgBeginPath(vg)
            nvgCircle(vg, star.x, star.y, star.glowSize)
            -- 根据颜色类型选择光晕颜色
            local glowColor
            if star.color == 1 then
                glowColor = nvgRGBA(200, 220, 255, alpha * 0.15)  -- 蓝白色
            elseif star.color == 2 then
                glowColor = nvgRGBA(255, 240, 200, alpha * 0.15)  -- 暖黄色
            elseif star.color == 3 then
                glowColor = nvgRGBA(255, 200, 200, alpha * 0.12)  -- 淡红色
            else
                glowColor = nvgRGBA(255, 255, 255, alpha * 0.15)  -- 白色
            end
            nvgFillColor(vg, glowColor)
            nvgFill(vg)
        end

        -- 星星核心
        nvgBeginPath(vg)
        nvgCircle(vg, star.x, star.y, star.size * 0.5)
        -- 根据颜色类型选择星星颜色
        local starColor
        if star.color == 1 then
            starColor = nvgRGBA(200, 220, 255, alpha)  -- 蓝白色
        elseif star.color == 2 then
            starColor = nvgRGBA(255, 240, 200, alpha)  -- 暖黄色
        elseif star.color == 3 then
            starColor = nvgRGBA(255, 200, 200, alpha)  -- 淡红色
        else
            starColor = nvgRGBA(255, 255, 255, alpha)  -- 白色
        end
        nvgFillColor(vg, starColor)
        nvgFill(vg)

        -- 十字星芒效果（大星星）
        if star.size > 2.5 then
            local rayLen = star.size * 1.5 * twinkle
            nvgBeginPath(vg)
            nvgMoveTo(vg, star.x - rayLen, star.y)
            nvgLineTo(vg, star.x + rayLen, star.y)
            nvgStrokeColor(vg, nvgRGBA(255, 255, 255, alpha * 0.4))
            nvgStrokeWidth(vg, 0.5)
            nvgStroke(vg)

            nvgBeginPath(vg)
            nvgMoveTo(vg, star.x, star.y - rayLen * 0.7)
            nvgLineTo(vg, star.x, star.y + rayLen * 0.7)
            nvgStrokeColor(vg, nvgRGBA(255, 255, 255, alpha * 0.3))
            nvgStrokeWidth(vg, 0.5)
            nvgStroke(vg)
        end
    end

    -- ========== 宇宙飞船（参考外星战舰风格） ==========
    local trans = menuState.transition
    local shipX = DESIGN_WIDTH * 0.32 + trans.shipOffsetX
    local shipY = DESIGN_HEIGHT * 0.48 + menuState.shipY - trans.shipOffsetX * 0.5  -- 向右上飞出
    local shipScale = 1.96  -- 缩小30%（原2.8 * 0.7）

    -- 强力引擎火焰效果（过渡时火焰变大）
    local flamePhase = menuState.shipFlamePhase
    local flameMultiplier = trans.shipFlameScale
    local flameLength = (60 + math.sin(flamePhase) * 15) * flameMultiplier
    local flameWidth = (25 + math.sin(flamePhase * 1.3) * 5) * flameMultiplier

    -- 整体变换：位移 + 旋转45度（船头朝右上）+ 缩放
    nvgSave(vg)
    nvgTranslate(vg, shipX, shipY)
    nvgRotate(vg, -math.pi / 4)  -- 逆时针旋转45度，船头朝右上
    nvgScale(vg, shipScale, shipScale)

    -- 火焰光晕（最外层）- 使用相对坐标
    nvgBeginPath(vg)
    nvgEllipse(vg, -30 - flameLength * 0.3 / shipScale, 0, flameLength * 0.8 / shipScale, flameWidth * 1.2 / shipScale)
    local glowGrad = nvgRadialGradient(vg, -30, 0, 10 / shipScale, flameLength / shipScale,
        nvgRGBA(255, 100, 0, 80), nvgRGBA(255, 50, 0, 0))
    nvgFillPaint(vg, glowGrad)
    nvgFill(vg)

    -- 外层火焰（橙红色）- 使用相对坐标
    nvgBeginPath(vg)
    nvgMoveTo(vg, -28, 0)
    nvgQuadTo(vg, -28 - flameLength * 0.5 / shipScale, -flameWidth * 0.6 / shipScale,
              -28 - flameLength / shipScale, 0)
    nvgQuadTo(vg, -28 - flameLength * 0.5 / shipScale, flameWidth * 0.6 / shipScale,
              -28, 0)
    nvgClosePath(vg)
    local flameGrad = nvgLinearGradient(vg, -28, 0,
        -28 - flameLength / shipScale, 0,
        nvgRGBA(255, 200, 50, 255), nvgRGBA(255, 50, 0, 0))
    nvgFillPaint(vg, flameGrad)
    nvgFill(vg)

    -- 中层火焰（黄色）- 使用相对坐标
    nvgBeginPath(vg)
    nvgMoveTo(vg, -28, 0)
    nvgQuadTo(vg, -28 - flameLength * 0.35 / shipScale, -flameWidth * 0.3 / shipScale,
              -28 - flameLength * 0.7 / shipScale, 0)
    nvgQuadTo(vg, -28 - flameLength * 0.35 / shipScale, flameWidth * 0.3 / shipScale,
              -28, 0)
    nvgClosePath(vg)
    local midFlameGrad = nvgLinearGradient(vg, -28, 0,
        -28 - flameLength * 0.7 / shipScale, 0,
        nvgRGBA(255, 255, 150, 255), nvgRGBA(255, 180, 50, 0))
    nvgFillPaint(vg, midFlameGrad)
    nvgFill(vg)

    -- 内层火焰（白色核心）- 使用相对坐标
    nvgBeginPath(vg)
    nvgMoveTo(vg, -28, 0)
    nvgQuadTo(vg, -28 - flameLength * 0.2 / shipScale, -flameWidth * 0.12 / shipScale,
              -28 - flameLength * 0.4 / shipScale, 0)
    nvgQuadTo(vg, -28 - flameLength * 0.2 / shipScale, flameWidth * 0.12 / shipScale,
              -28, 0)
    nvgClosePath(vg)
    local innerFlameGrad = nvgLinearGradient(vg, -28, 0,
        -28 - flameLength * 0.4 / shipScale, 0,
        nvgRGBA(255, 255, 255, 255), nvgRGBA(255, 255, 200, 0))
    nvgFillPaint(vg, innerFlameGrad)
    nvgFill(vg)

    -- 后部引擎舱（深紫色，低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, -18, -12)
    nvgLineTo(vg, -28, -8)
    nvgLineTo(vg, -28, 8)
    nvgLineTo(vg, -18, 12)
    nvgClosePath(vg)
    local engineGrad = nvgLinearGradient(vg, -28, 0, -18, 0,
        nvgRGB(57, 37, 67), nvgRGB(94, 63, 104))
    nvgFillPaint(vg, engineGrad)
    nvgFill(vg)

    -- 主机身（紫色渐变，低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, 25, 0)       -- 机头尖端
    nvgQuadTo(vg, 20, -6, 10, -10)
    nvgLineTo(vg, -5, -14)
    nvgLineTo(vg, -18, -12)
    nvgLineTo(vg, -18, 12)
    nvgLineTo(vg, -5, 14)
    nvgLineTo(vg, 10, 10)
    nvgQuadTo(vg, 20, 6, 25, 0)
    nvgClosePath(vg)
    local bodyGrad = nvgLinearGradient(vg, 0, -15, 0, 15,
        nvgRGB(128, 83, 138), nvgRGB(74, 43, 84))
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- 机身高光
    nvgBeginPath(vg)
    nvgMoveTo(vg, 20, -2)
    nvgQuadTo(vg, 10, -8, -5, -10)
    nvgLineTo(vg, -5, -6)
    nvgQuadTo(vg, 10, -5, 18, -1)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(190, 150, 200, 100))
    nvgFill(vg)

    -- 上部装甲/武器舱（低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, -8, -14)
    nvgLineTo(vg, -20, -20)
    nvgLineTo(vg, -30, -16)
    nvgLineTo(vg, -25, -12)
    nvgLineTo(vg, -18, -12)
    nvgClosePath(vg)
    local upperArmorGrad = nvgLinearGradient(vg, -20, -20, -20, -12,
        nvgRGB(110, 70, 120), nvgRGB(74, 47, 84))
    nvgFillPaint(vg, upperArmorGrad)
    nvgFill(vg)

    -- 下部装甲/武器舱（低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, -8, 14)
    nvgLineTo(vg, -20, 20)
    nvgLineTo(vg, -30, 16)
    nvgLineTo(vg, -25, 12)
    nvgLineTo(vg, -18, 12)
    nvgClosePath(vg)
    local lowerArmorGrad = nvgLinearGradient(vg, -20, 12, -20, 20,
        nvgRGB(65, 40, 75), nvgRGB(93, 60, 103))
    nvgFillPaint(vg, lowerArmorGrad)
    nvgFill(vg)

    -- 侧翼（上）- 更锐利的造型（低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, 0, -10)
    nvgLineTo(vg, -12, -28)
    nvgLineTo(vg, -35, -22)
    nvgLineTo(vg, -25, -14)
    nvgLineTo(vg, -10, -12)
    nvgClosePath(vg)
    local wingUpperGrad = nvgLinearGradient(vg, -12, -28, -20, -12,
        nvgRGB(94, 58, 109), nvgRGB(56, 33, 66))
    nvgFillPaint(vg, wingUpperGrad)
    nvgFill(vg)

    -- 侧翼（下）（低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, 0, 10)
    nvgLineTo(vg, -12, 28)
    nvgLineTo(vg, -35, 22)
    nvgLineTo(vg, -25, 14)
    nvgLineTo(vg, -10, 12)
    nvgClosePath(vg)
    local wingLowerGrad = nvgLinearGradient(vg, -12, 12, -12, 28,
        nvgRGB(51, 30, 61), nvgRGB(84, 53, 97))
    nvgFillPaint(vg, wingLowerGrad)
    nvgFill(vg)

    -- 驾驶舱外框（深色，低饱和度）
    nvgBeginPath(vg)
    nvgEllipse(vg, 5, 0, 12, 8)
    nvgFillColor(vg, nvgRGB(31, 23, 41))
    nvgFill(vg)

    -- 驾驶舱（青色发光）
    nvgBeginPath(vg)
    nvgEllipse(vg, 5, 0, 10, 6)
    local cockpitGrad = nvgRadialGradient(vg, 5, -2, 0, 10,
        nvgRGB(100, 255, 220), nvgRGB(30, 150, 130))
    nvgFillPaint(vg, cockpitGrad)
    nvgFill(vg)

    -- 驾驶舱高光
    nvgBeginPath(vg)
    nvgEllipse(vg, 3, -2, 4, 2)
    nvgFillColor(vg, nvgRGBA(200, 255, 255, 180))
    nvgFill(vg)

    -- 引擎喷口装饰
    nvgBeginPath(vg)
    nvgCircle(vg, -26, -5, 3)
    nvgFillColor(vg, nvgRGBA(255, 200, 100, 220))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, -26, 5, 3)
    nvgFillColor(vg, nvgRGBA(255, 200, 100, 220))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, -27, 0, 4)
    nvgFillColor(vg, nvgRGBA(255, 220, 150, 255))
    nvgFill(vg)

    -- 机身细节线条（低饱和度）
    nvgBeginPath(vg)
    nvgMoveTo(vg, 15, -5)
    nvgLineTo(vg, -15, -8)
    nvgStrokeColor(vg, nvgRGBA(170, 130, 180, 100))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, 15, 5)
    nvgLineTo(vg, -15, 8)
    nvgStrokeColor(vg, nvgRGBA(57, 37, 67, 150))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 飞船能量光晕（紫色，低饱和度）- 使用相对坐标
    nvgBeginPath(vg)
    nvgCircle(vg, 0, 0, 45)  -- 缩小后的光晕半径
    local shipGlowGrad = nvgRadialGradient(vg, 0, 0, 15, 45,
        nvgRGBA(147, 112, 172, 25), nvgRGBA(100, 75, 125, 0))
    nvgFillPaint(vg, shipGlowGrad)
    nvgFill(vg)

    nvgRestore(vg)

    -- ========== LOGO: 图片Logo ==========
    local logoY = 200 + trans.logoOffsetY  -- 过渡时向上飞出

    if menuState.logoImage > 0 then
        -- 使用图片Logo（无额外发光效果，保持图片原样）
        local logoDisplayWidth = 500   -- 显示宽度
        local logoDisplayHeight = logoDisplayWidth * menuState.logoImageHeight / menuState.logoImageWidth
        local logoX = centerX - logoDisplayWidth / 2
        local logoDrawY = logoY - logoDisplayHeight / 2

        -- 直接绘制Logo图片
        local logoPaint = nvgImagePattern(vg, logoX, logoDrawY,
                                          logoDisplayWidth, logoDisplayHeight, 0, menuState.logoImage, 1.0)
        nvgBeginPath(vg)
        nvgRect(vg, logoX, logoDrawY, logoDisplayWidth, logoDisplayHeight)
        nvgFillPaint(vg, logoPaint)
        nvgFill(vg)
    else
        -- 备用：如果图片加载失败，使用文字
        nvgFontFace(vg, "sans")
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFontSize(vg, 72)
        nvgFillColor(vg, nvgRGB(100, 200, 255))
        nvgText(vg, centerX, logoY, "重返银河", nil)
        nvgFontSize(vg, 20)
        nvgFillColor(vg, nvgRGBA(150, 180, 220, 200))
        nvgText(vg, centerX, logoY + 50, "RETURN TO THE GALAXY", nil)
    end

    -- ========== 模式选择按钮（像素风格发光文字） ==========
    local modeY = DESIGN_HEIGHT * 0.68 + trans.textOffsetY  -- 过渡时向下飞出
    local btnWidth = 180
    local btnHeight = 50
    local btnSpacing = 200  -- 增大间距避免重叠

    nvgFontFace(vg, "sans")
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 单人模式按钮
    local singleX = centerX - btnSpacing / 2 - btnWidth / 2
    local isSelectedSingle = menuState.selectedMode == 1
    local singleTextX = singleX + btnWidth / 2
    local singleTextY = modeY + btnHeight / 2

    -- 发光效果（选中时更亮）
    if isSelectedSingle or menuState.singlePlayerHovered then
        for i = 3, 1, -1 do
            local glowAlpha = isSelectedSingle and (40 - i * 10) or (25 - i * 6)
            nvgFontSize(vg, 26 + i * 2)
            nvgFillColor(vg, nvgRGBA(255, 180, 50, glowAlpha))
            nvgText(vg, singleTextX, singleTextY, "单人模式", nil)
        end
    end

    -- 文字本体
    nvgFontSize(vg, 26)
    if isSelectedSingle then
        -- 选中：金色渐变效果（通过多层模拟）
        nvgFillColor(vg, nvgRGB(255, 200, 80))  -- 底层橙黄
        nvgText(vg, singleTextX, singleTextY + 1, "单人模式", nil)
        nvgFillColor(vg, nvgRGB(255, 240, 150)) -- 顶层亮黄
        nvgText(vg, singleTextX, singleTextY - 1, "单人模式", nil)
        nvgFillColor(vg, nvgRGB(255, 220, 100)) -- 主体
        nvgText(vg, singleTextX, singleTextY, "单人模式", nil)
    elseif menuState.singlePlayerHovered then
        nvgFillColor(vg, nvgRGB(255, 200, 120))
        nvgText(vg, singleTextX, singleTextY, "单人模式", nil)
    else
        nvgFillColor(vg, nvgRGBA(180, 200, 220, 200))
        nvgText(vg, singleTextX, singleTextY, "单人模式", nil)
    end

    -- 多人对战按钮（灰化不可选）
    local multiX = centerX + btnSpacing / 2 - btnWidth / 2
    local multiTextX = multiX + btnWidth / 2
    local multiTextY = modeY + btnHeight / 2

    nvgFontSize(vg, 26)
    nvgFillColor(vg, nvgRGBA(100, 100, 110, 150))
    nvgText(vg, multiTextX, multiTextY, "多人对战", nil)

    -- 保存按钮区域用于点击检测
    menuState.singleBtnRect = {x = singleX, y = modeY, w = btnWidth, h = btnHeight}
    menuState.multiBtnRect = {x = multiX, y = modeY, w = btnWidth, h = btnHeight}

    -- ========== PRESS START 按钮（像素风格） ==========
    local startY = DESIGN_HEIGHT * 0.82 + trans.textOffsetY  -- 过渡时向下飞出
    local startWidth = 280
    local startHeight = 50
    local startX = centerX - startWidth / 2
    local startTextY = startY + startHeight / 2

    -- 判断是否在过渡闪烁阶段
    local showPressStart = true
    if trans.active then
        if trans.phase == 1 then
            -- 闪烁阶段：根据 blinkVisible 决定是否显示
            showPressStart = trans.blinkVisible
        elseif trans.phase >= 2 then
            -- 飞出阶段后：不显示 PRESS START
            showPressStart = false
        end
    end

    if showPressStart then
        -- 闪烁效果
        local flashAlpha = 180 + math.sin(menuState.time * 3) * 75

        -- 发光效果
        if menuState.startButtonHovered then
            for i = 4, 1, -1 do
                nvgFontSize(vg, 32 + i * 3)
                nvgFillColor(vg, nvgRGBA(255, 150, 50, 50 - i * 10))
                nvgText(vg, centerX, startTextY, "PRESS START", nil)
            end
        else
            for i = 2, 1, -1 do
                nvgFontSize(vg, 32 + i * 2)
                nvgFillColor(vg, nvgRGBA(255, 180, 80, 20 - i * 5))
                nvgText(vg, centerX, startTextY, "PRESS START", nil)
            end
        end

        -- 文字本体（金色像素风格）
        nvgFontSize(vg, 32)
        if menuState.startButtonHovered then
            -- Hover：更亮的金色
            nvgFillColor(vg, nvgRGB(255, 180, 50))
            nvgText(vg, centerX, startTextY + 1, "PRESS START", nil)
            nvgFillColor(vg, nvgRGB(255, 255, 180))
            nvgText(vg, centerX, startTextY - 1, "PRESS START", nil)
            nvgFillColor(vg, nvgRGB(255, 230, 100))
            nvgText(vg, centerX, startTextY, "PRESS START", nil)
        else
            -- 正常：带闪烁的金色
            nvgFillColor(vg, nvgRGBA(255, 200, 80, flashAlpha))
            nvgText(vg, centerX, startTextY, "PRESS START", nil)
        end
    end

    menuState.startBtnRect = {x = startX, y = startY, w = startWidth, h = startHeight}

    -- ========== 提示消息 ==========
    if menuState.showToast then
        local toastAlpha = math.min(1, menuState.toastTimer / 0.3) * 255

        nvgFontSize(vg, 20)
        local bounds = {}
        local textW = nvgTextBounds(vg, 0, 0, menuState.toastMessage, nil, bounds)
        local toastW = textW + 40
        local toastH = 50
        local toastX = centerX - toastW / 2
        local toastY = DESIGN_HEIGHT * 0.55

        nvgBeginPath(vg)
        nvgRoundedRect(vg, toastX, toastY, toastW, toastH, 8)
        nvgFillColor(vg, nvgRGBA(40, 40, 60, toastAlpha * 0.9))
        nvgFill(vg)

        nvgStrokeColor(vg, nvgRGBA(255, 180, 80, toastAlpha))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)

        nvgFillColor(vg, nvgRGBA(255, 200, 100, toastAlpha))
        nvgText(vg, centerX, toastY + toastH / 2, menuState.toastMessage, nil)
    end

    -- ========== 右上角提示 ==========
    nvgFontSize(vg, 14)
    nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_TOP)
    nvgFillColor(vg, nvgRGBA(180, 180, 200, 180))


    -- ========== 底部版本信息 ==========
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFontSize(vg, 14)
    nvgFillColor(vg, nvgRGBA(100, 120, 150, 150))
    local bottomVersion = changelogEntries[1] and changelogEntries[1].version or "1.0.0"
nvgText(vg, centerX, DESIGN_HEIGHT - 20 - menuBottomOffset, "v" .. bottomVersion, nil)

    -- ========== 右上角按钮 ==========
    DrawChangelogButton(vg)
    DrawLeaderboardButton(vg)
    DrawChangelogWindow(vg)
    DrawMenuLeaderboardWindow(vg)

    -- ========== 过渡动画：渐变黑屏 ==========
    if trans.active and trans.fadeAlpha > 0 then
        nvgBeginPath(vg)
        nvgRect(vg, 0, 0, DESIGN_WIDTH, DESIGN_HEIGHT)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, trans.fadeAlpha))
        nvgFill(vg)
    end
end

-- 处理菜单鼠标输入
local function UpdateMenuInput()
    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local mx, my = PhysicalToDesign(physicalX, physicalY)

    -- 更新悬停状态
    if menuState.singleBtnRect then
        local r = menuState.singleBtnRect
        menuState.singlePlayerHovered = mx >= r.x and mx <= r.x + r.w and my >= r.y and my <= r.y + r.h
    end

    -- 多人对战按钮已灰化，不需要 hover 检测

    if menuState.startBtnRect then
        local r = menuState.startBtnRect
        menuState.startButtonHovered = mx >= r.x and mx <= r.x + r.w and my >= r.y and my <= r.y + r.h
    end
end

-- 处理菜单点击
local function HandleMenuClick(mx, my)
    -- 排行榜窗口优先处理点击（如果已打开）
    if HandleLeaderboardClick(mx, my) then
        return true
    end

    -- 更新日志窗口优先处理点击（如果已打开）
    if HandleChangelogClick(mx, my) then
        return true
    end

    -- 更新日志按钮点击
    local clBtnW = 100
    local clBtnH = 32
    local clBtnX = SCREEN_WIDTH - clBtnW - 10 - menuRightOffset
    local clBtnY = 110 + menuTopOffset  -- 适配手机安全区
    if mx >= clBtnX and mx <= clBtnX + clBtnW and my >= clBtnY and my <= clBtnY + clBtnH then
        changelogVisible = not changelogVisible
        if changelogVisible then
            changelogScrollY = 0
        end
        print("[MetroidFusion] Changelog " .. (changelogVisible and "opened" or "closed"))
        return true
    end

    -- 排行榜按钮点击
    local lbBtnW = 100
    local lbBtnH = 32
    local lbBtnX = SCREEN_WIDTH - lbBtnW - 10 - menuRightOffset
    local lbBtnY = 150 + menuTopOffset  -- 适配手机安全区
    if mx >= lbBtnX and mx <= lbBtnX + lbBtnW and my >= lbBtnY and my <= lbBtnY + lbBtnH then
        menuLeaderboardVisible = not menuLeaderboardVisible
        if menuLeaderboardVisible then
            LoadMenuLeaderboard()
        end
        print("[Menu] Leaderboard " .. (menuLeaderboardVisible and "opened" or "closed"))
        return true
    end

    -- 单人模式按钮
    if menuState.singleBtnRect then
        local r = menuState.singleBtnRect
        if mx >= r.x and mx <= r.x + r.w and my >= r.y and my <= r.y + r.h then
            menuState.selectedMode = 1
            return true
        end
    end

    -- 多人对战按钮（不可选中，直接提示）
    if menuState.multiBtnRect then
        local r = menuState.multiBtnRect
        if mx >= r.x and mx <= r.x + r.w and my >= r.y and my <= r.y + r.h then
            -- 不切换选中状态，只显示提示
            menuState.showToast = true
            menuState.toastMessage = "该模式开发中，敬请期待"
            menuState.toastTimer = 2.5
            return true
        end
    end

    -- 开始游戏按钮
    if menuState.startBtnRect then
        local r = menuState.startBtnRect
        if mx >= r.x and mx <= r.x + r.w and my >= r.y and my <= r.y + r.h then
            if menuState.selectedMode == 1 then
                -- 单人模式 - 触发过渡动画
                if not menuState.transition.active then
                    -- 启动过渡动画（音效在 UpdateMenu 中播放）
                    menuState.transition.active = true
                    menuState.transition.phase = 1  -- 开始闪烁阶段
                    menuState.transition.timer = 0
                    menuState.transition.blinkCount = 0
                    menuState.transition.blinkVisible = true
                    menuState.transition.soundPlayed = false  -- 标记音效未播放
                    print("[Menu] Starting transition animation...")
                end
            else
                -- 多人模式 - 提示开发中
                menuState.showToast = true
                menuState.toastMessage = "该模式开发中，敬请期待"
                menuState.toastTimer = 2.5
            end
            return true
        end
    end

    return false
end

-- ====================================================================
-- 音频系统
-- ====================================================================
local sounds_ = {}           -- 音效资源缓存
-- 注意: State.bgmNode 和 State.bgmSource 已在 StartGameBGM 前声明（前向声明）

-- 音效路径配置
local SOUND_PATHS = {
    -- 玩家动作
    jump = "audio/sfx/jump.ogg",
    wall_jump = "audio/sfx/wall_jump.ogg",
    land = "audio/sfx/land.ogg",
    spin_jump = "audio/sfx/spin_jump.ogg",
    wall_slide = "audio/sfx/wall_slide.ogg",
    ledge_grab = "audio/sfx/ledge_grab.ogg",
    footstep = "audio/sfx/footstep.ogg",

    -- 武器
    beam_fire = "audio/sfx/beam_fire.ogg",
    missile_fire = "audio/sfx/missile_fire.ogg",
    weapon_switch = "audio/sfx/weapon_switch.ogg",

    -- 玩家受伤
    player_hit = "audio/sfx/player_hit.ogg",
    player_death = "audio/sfx/player_death.ogg",
    low_health_beep = "audio/sfx/low_health_beep.ogg",

    -- 敌人
    enemy_hit = "audio/sfx/enemy_hit.ogg",
    enemy_death = "audio/sfx/enemy_death.ogg",

    -- 收集物
    x_parasite_spawn = "audio/sfx/x_parasite_spawn.ogg",
    energy_pickup = "audio/sfx/energy_pickup.ogg",
    missile_pickup = "audio/sfx/missile_pickup.ogg",
    powerup_energy = "audio/sfx/powerup_energy.ogg",
    powerup_missile = "audio/sfx/powerup_missile.ogg",

    -- 大猩猩Boss
    gorilla_jump = "audio/sfx/gorilla_jump.ogg",
    gorilla_stomp_land = "audio/sfx/gorilla_stomp_land.ogg",
    gorilla_throw = "audio/sfx/gorilla_throw.ogg",
    gorilla_tile_restore = "audio/sfx/gorilla_tile_restore.ogg",

    -- 警灯怪Boss
    siren_laser = "audio/sfx/siren_laser.ogg",
    siren_freeze = "audio/sfx/siren_freeze.ogg",
    siren_jump = "audio/sfx/siren_jump.ogg",

    -- 环境
    block_break = "audio/sfx/block_break.ogg",
    door_open = "audio/sfx/door_open.ogg",
    spike_damage = "audio/sfx/spike_damage.ogg",

    -- UI
    menu_select = "audio/sfx/menu_select.ogg",
    menu_hover = "audio/sfx/menu_hover.ogg",
    menu_click = "audio/sfx/menu_click.ogg",
}

-- 背景音乐路径
local BGM_PATH = "audio/music_1770011760018.ogg"

-- 播放音效的辅助函数（使用前向声明）
PlaySound = function(soundName, gain, pitch)
    -- 防御性检查：确保 scene_ 和 sounds_ 已初始化
    if not scene_ or not sounds_ then
        return nil
    end

    -- 检查静音状态
    if GameUI.IsMuted() then
        return nil
    end

    gain = gain or 1.0
    pitch = pitch or 1.0

    local sound = sounds_[soundName]
    if not sound then
        print("[Audio] Sound not found: " .. tostring(soundName))
        return nil
    end

    -- 创建临时节点播放音效
    local node = scene_:CreateChild("SFX")
    if not node then
        return nil
    end
    local source = node:CreateComponent("SoundSource")
    if not source then
        return nil
    end
    source.autoRemoveMode = REMOVE_NODE  -- 播放完毕后自动移除节点
    source.gain = gain
    source:Play(sound, sound.frequency * pitch)

    return source
end

-- ====================================================================


-- 玩家状态（使用前面的前向声明）
player = {
    x = 200,
    y = 400,
    vx = 0,
    vy = 0,
    width = 32,              -- 1 瓦片宽度
    height = 64,             -- 2 瓦片高度（站立）
    facing = 1,  -- 1=右, -1=左

    -- 状态标志
    onGround = false,
    onWall = false,
    wallSide = 0,  -- -1=左墙, 1=右墙

    -- 下蹲
    isCrouching = false,
    crouchHeight = 38,       -- 下蹲时的高度（1.2 瓦片）
    normalHeight = 64,       -- 正常高度（2 瓦片）

    -- 射击高度（从脚底算起）
    standShootHeight = 38,   -- 站立射击高度（炮口在 y+26，高于1瓦片）
    crouchShootHeight = 25,  -- 蹲下射击高度（与炮口绘制位置匹配：y + 13）

    -- 动画
    animFrame = 0,
    animTime = 0,
    state = "idle",  -- idle, run, jump, fall, wall_slide, spin_jump, ledge_grab, ledge_climb, crouch

    -- 瞄准（8方向）
    aimAngle = 0,  -- 0=前, 45=斜上, 90=上, -45=斜下, -90=下
    isAiming = false,

    -- 武器
    currentWeapon = "beam",  -- beam, missile
    missiles = 30,
    maxMissiles = 30,
    shootCooldown = 0,

    -- 生命值
    energy = 99,
    maxEnergy = 99,

    -- 无敌时间
    invincible = 0,

    -- 冰冻状态（警灯怪蓝色激光）
    frozen = 0,              -- 冰冻剩余时间（秒），>0 时无法移动/射击

    -- ====================================================================
    -- 银河战士风格跳跃攀爬系统状态
    -- ====================================================================
    -- 旋转跳跃（Spin Jump）
    isSpinJumping = false,       -- 是否处于旋转跳跃状态
    spinRotation = 0,            -- 旋转角度

    -- 输入缓冲系统
    jumpBufferTime = 0,          -- 跳跃输入缓冲剩余时间
    wallJumpCoyoteTime = 0,      -- 离墙后仍可墙跳的宽容时间
    lastWallSide = 0,            -- 最后接触的墙壁方向
    wallJumpCooldown = 0,        -- 墙跳冷却时间

    -- 边缘攀爬（Ledge Grab）
    isLedgeGrabbing = false,     -- 是否正在抓住边缘
    isLedgeClimbing = false,     -- 是否正在翻上边缘
    ledgeX = 0,                  -- 边缘X坐标
    ledgeY = 0,                  -- 边缘Y坐标
    ledgeClimbProgress = 0,      -- 翻上进度（0-1）
    ledgeSide = 0,               -- 边缘方向（1=右边的边缘，-1=左边的边缘）

    -- 墙壁攀爬（Wall Climb）- 可选
    isWallClimbing = false,      -- 是否正在攀爬墙壁

    -- ====================================================================
    -- 球体模式（Morph Ball）- 银河战士经典功能
    -- ====================================================================
    isMorphBall = false,         -- 是否处于球体模式
    morphBallHeight = 22,        -- 球体模式高度（0.7 瓦片）
    morphBallRadius = 11,        -- 球体半径
    morphBallRotation = 0,       -- 球体滚动角度（用于动画）
    morphBallSpeed = 220,        -- 球体移动速度（比正常稍慢）
    morphBallJumpSpeed = 878,    -- 球体跳跃速度（与人形态一致）
    bombCooldown = 0,            -- 炸弹放置冷却时间

    -- 双击下键检测
    lastDownPressTime = 0,       -- 上次按下下键的时间
    downPressCount = 0,          -- 下键按下次数（用于双击检测）
    doubleTapThreshold = 0.18,   -- 双击时间阈值（秒）- 缩短避免误触

    -- 调试/反馈
    lastAction = "",             -- 最后执行的动作（用于调试显示）

    -- 积分系统
    score = 0,                   -- 当前积分

    -- 金币系统
    gold = 0,                    -- 当前金币

    -- Buff 系统
    buffs = {},                  -- 已拥有的 buff {buffId = stackCount}
    buffEffects = {},            -- 计算后的 buff 效果
    health = 100,                -- 当前生命值
    maxHealth = 100,             -- 最大生命值

    -- ====================================================================
    -- 入场动画系统
    -- ====================================================================
    isEntering = true,           -- 是否正在播放入场动画
    enterPhase = "falling",      -- 入场阶段: "falling" / "landing" / "standing"
    enterTimer = 0,              -- 入场动画计时器
    enterTargetX = 200,          -- 入场目标X坐标
    enterTargetY = 300,          -- 入场目标Y坐标（落地点）
    enterStartY = -100,          -- 入场起始Y坐标（屏幕上方）
}

-- ====================================================================
-- 入场动画系统
-- ====================================================================

--- 初始化入场动画
function InitEnterAnimation()
    -- 使用当前关卡的动态尺寸
    local levelH = currentLevelHeight or LEVEL_HEIGHT

    -- 玩家从屏幕上方、靠左侧位置下落
    local targetTileX = 5  -- 左侧区域

    -- 设置初始状态：球形态，在屏幕上方
    player.enterTargetX = (targetTileX - 1) * TILE_SIZE + TILE_SIZE / 2 - player.morphBallHeight / 2
    player.enterStartY = -100  -- 从屏幕上方开始

    player.x = player.enterTargetX
    player.y = player.enterStartY
    player.vx = 0
    player.vy = 0
    player.isMorphBall = true
    player.morphBallRotation = 0
    player.width = player.morphBallHeight
    player.height = player.morphBallHeight

    -- 入场状态（不再预设目标 Y，由碰撞检测决定落地点）
    player.isEntering = true
    player.enterPhase = "falling"
    player.enterTimer = 0

    -- 初始化相机位置到玩家上方（确保能看到下落的玩家）
    cameraX = math.max(0, player.x - SCREEN_WIDTH / 2)
    cameraY = 0  -- 从顶部开始，这样可以看到玩家从上方落下

    print(string.format("[MetroidFusion] Enter animation initialized: player=(%d,%d) camera=(%d,%d) levelSize=%dx%d",
        player.x, player.y, cameraX, cameraY, currentLevelWidth or 0, currentLevelHeight or 0))
    print(string.format("[MetroidFusion] Level data valid: %s, level[1] valid: %s",
        tostring(level ~= nil), tostring(level and level[1] ~= nil)))
end

--- 更新入场动画
function UpdateEnterAnimation(dt)
    player.enterTimer = player.enterTimer + dt

    if player.enterPhase == "falling" then
        -- 阶段1：球形态自由落体
        player.vy = player.vy + GRAVITY * dt
        local newY = player.y + player.vy * dt

        -- 滚动动画
        player.morphBallRotation = player.morphBallRotation + player.vy * 0.5 * dt

        -- 检测瓦片碰撞（在下落过程中检测脚下是否有可站立的瓦片）
        local landed = false
        if player.vy > 0 then  -- 只在下落时检测
            -- 计算玩家底部位置
            local footY = newY + player.height
            local footTileY = math.floor(footY / TILE_SIZE) + 1
            local centerTileX = math.floor((player.x + player.width / 2) / TILE_SIZE) + 1

            -- 检查脚下瓦片是否为实心
            -- 注意：跳过天花板区域（y <= 3），让玩家能穿过天花板下落到地面
            local CEILING_SKIP_Y = 3  -- 天花板通常在 y=1,2，跳过前3行
            if level and level[footTileY] and footTileY > CEILING_SKIP_Y then
                local tile = level[footTileY][centerTileX]
                if tile and tile ~= TILE_TYPES.AIR then
                    -- 找到可站立的瓦片，停止下落
                    local groundY = (footTileY - 1) * TILE_SIZE - player.height
                    player.y = groundY
                    player.vy = 0
                    player.enterPhase = "landing"
                    player.enterTimer = 0
                    landed = true
                    print(string.format("[MetroidFusion] Enter animation: landed on tile at Y=%d, X=%d, tileValue=%s",
                        footTileY, centerTileX, tostring(tile)))
                end
            end
        end

        -- 如果没有落地，继续下落
        if not landed then
            player.y = newY

            -- 安全边界检测：防止掉出关卡底部
            local maxY = (currentLevelHeight - 3) * TILE_SIZE - player.height
            if player.y >= maxY then
                player.y = maxY
                player.vy = 0
                player.enterPhase = "landing"
                player.enterTimer = 0
                print("[MetroidFusion] Enter animation: hit bottom boundary")
            end
        end

    elseif player.enterPhase == "landing" then
        -- 阶段2：落地缓冲（短暂停顿）
        if player.enterTimer >= 0.3 then
            player.enterPhase = "standing"
            player.enterTimer = 0
            print("[MetroidFusion] Enter animation: standing up")
        end

    elseif player.enterPhase == "standing" then
        -- 阶段3：变回人形态
        if player.enterTimer >= 0.1 then
            -- 变回人形态
            player.isMorphBall = false
            player.width = 32
            player.height = player.normalHeight
            -- 调整Y位置（人形态比球形态高）
            player.y = player.y - (player.normalHeight - player.morphBallHeight)

            -- 入场动画结束
            player.isEntering = false
            player.state = "idle"
            player.onGround = true

            print("[MetroidFusion] Enter animation complete! Game started.")
        end
    end
end

-- ====================================================================
-- 积分排行榜系统
-- ====================================================================
local scoreSystem = {
    currentScore = 0,            -- 当前游戏积分
    highScore = 0,               -- 个人最高分
    rankList = {},               -- 排行榜数据
    myRank = nil,                -- 我的排名
    showLeaderboard = false,     -- 是否显示排行榜
    leaderboardLoading = false,  -- 是否正在加载排行榜
    scoreSaved = false,          -- 积分是否已保存
}

-- ====================================================================
-- BOSS 警告系统（每500分触发）
-- ====================================================================

-- 前向声明（变量在后面定义，但 BOSS 函数需要访问）
---@type table
local enemies
---@type table
local enemyProjectiles

local bossWarningSystem = {
    bossCount = 0,               -- 已触发的BOSS数量
    nextThreshold = 500,         -- 下一个BOSS触发分数（首次500，然后+1000, +1500, +2000...）
    warningActive = false,       -- 警告是否激活
    warningTimer = 0,            -- 警告计时器
    warningDuration = 3.0,       -- 警告持续时间（秒）
    scrollOffset = 0,            -- 文字滚动偏移
    bossSpawned = false,         -- BOSS是否已生成
    activeBoss = nil,            -- 当前活跃的BOSS
    lastBossType = nil,          -- 上一次生成的BOSS类型（防止连续重复）
}

-- BOSS 类型配置（多种弹幕技能）- 增强版！更大更快更可怕！
local SCORE_BOSS_TYPES = {
    -- 散射型BOSS（血红色，全方位弹幕）- 恐怖八爪怪
    scatter = {
        name = "深渊八爪魔",
        width = 88,
        height = 88,
        health = 1200,
        speed = 55,
        damage = 14,               -- 子弹伤害
        color = {220, 30, 30},     -- 血红色
        skills = {"scatter", "spiral", "cross", "fan"},  -- 4种技能
        shootCooldown = 1.33,      -- 攻击间隔（原2.0，增加50%射速）
        skillChangeInterval = 2,   -- 每2次攻击切换技能
        score = 200,
    },
    -- 冰霜型BOSS（冰蓝色，冰冻+范围弹幕）- 冰霜寒龙
    dragon = {
        name = "冰霜寒龙",
        width = 85,
        height = 75,
        health = 1140,
        speed = 65,
        damage = 14,
        color = {80, 180, 255},    -- 冰蓝色
        skills = {"ice_breath", "frost_nova", "icicle_rain", "frozen_wave"},  -- 4种冰霜技能
        shootCooldown = 1.3,       -- 攻击间隔
        skillChangeInterval = 2,   -- 每2次攻击切换技能
        score = 220,
    },
    -- 风暴型BOSS（暗金色，大量弹幕覆盖）- 毁灭风暴核心
    storm = {
        name = "毁灭风暴核心",
        width = 96,
        height = 96,
        health = 1350,
        speed = 45,
        damage = 12,               -- 子弹伤害
        color = {255, 180, 30},    -- 暗金色
        skills = {"spiral", "cross", "fan", "burst"},  -- 4种技能
        shootCooldown = 1.0,       -- 攻击间隔（原1.5，增加50%射速）
        skillChangeInterval = 2,
        score = 250,
    },
    -- 暗影型BOSS（深紫/黑色，快速瞬移+突刺）- 暗影刺客
    shadow = {
        name = "暗影刺客",
        width = 70,
        height = 70,
        health = 960,
        speed = 90,                -- 高速移动
        damage = 18,               -- 高伤害
        color = {80, 40, 120},     -- 深紫色
        skills = {"shadow_strike", "void_burst", "phantom_blades", "dark_wave"},
        shootCooldown = 1.1,
        skillChangeInterval = 2,
        score = 230,
    },
    -- 熔岩型BOSS（橙红/岩浆色，爆炸+火焰弹）- 熔岩巨兽
    lava = {
        name = "熔岩巨兽",
        width = 100,
        height = 90,
        health = 1500,
        speed = 35,                -- 慢速但血厚
        damage = 16,
        color = {255, 100, 30},    -- 橙红色
        skills = {"lava_eruption", "flame_burst", "magma_pool", "fire_rain"},
        shootCooldown = 1.4,
        skillChangeInterval = 2,
        score = 280,
    },
    -- 雷电型BOSS（紫电/白光色，闪电链+雷暴）- 雷霆领主
    thunder = {
        name = "雷霆领主",
        width = 80,
        height = 85,
        health = 1080,
        speed = 70,
        damage = 15,
        color = {150, 100, 255},   -- 紫电色
        skills = {"lightning_chain", "thunder_strike", "spark_storm", "electric_field"},
        shootCooldown = 0.9,       -- 快速攻击
        skillChangeInterval = 3,
        score = 240,
    },
}

-- ====================================================================
-- 积分系统函数
-- ====================================================================

-- 保存积分到云端并加载排行榜
local function bestRows()
  return {{rank=1,nickname="探索者",score=math.max(LocalRecord or 0, scoreSystem.highScore or 0),maxStage=State.currentStage or 1,isMe=true}}
end
function LoadLeaderboard()
  scoreSystem.rankList=bestRows()
  scoreSystem.myRank=1
  scoreSystem.leaderboardLoading=false
end
local function SaveScoreAndLoadLeaderboard()
  if scoreSystem.scoreSaved or not player then return end
  scoreSystem.scoreSaved=true
  scoreSystem.highScore=math.max(scoreSystem.highScore or 0,LocalRecord or 0,player.score or 0)
  LocalRecord=scoreSystem.highScore
  scoreSystem.showLeaderboard=true
  LoadLeaderboard()
end

-- 游戏结束处理
local function HandleGameOver()
    -- 防止重复调用
    if gameState == "gameover" then return end
    player.energy = math.max(0, player.energy)
    gameState = "gameover"
    ShopManager.CloseBuffShop(true)
    SaveScoreAndLoadLeaderboard()
end

-- 伤害模块只修改能量；主循环统一结算，先于后续回血、奖励和关卡切换。
local function CheckPlayerDeath()
    if player.energy <= 0 then HandleGameOver() end
    return gameState == "gameover"
end

-- ====================================================================
-- BOSS 警告系统函数
-- ====================================================================

-- 检查是否应该触发 BOSS 警告
-- 触发规则：第1个BOSS 500分，第2个再需1000分(1500)，第3个再需1500分(3000)，第4个再需2000分(5000)...
local function CheckBossWarningTrigger()
    local currentScore = player.score

    -- 如果达到下一个BOSS触发阈值
    if currentScore >= bossWarningSystem.nextThreshold then
        local triggeredThreshold = bossWarningSystem.nextThreshold
        bossWarningSystem.bossCount = bossWarningSystem.bossCount + 1

        -- 计算下一个BOSS的触发分数：当前阈值 + (bossCount + 1) * 500
        -- 第1个BOSS后：500 + 2*500 = 1500
        -- 第2个BOSS后：1500 + 3*500 = 3000
        -- 第3个BOSS后：3000 + 4*500 = 5000
        bossWarningSystem.nextThreshold = triggeredThreshold + (bossWarningSystem.bossCount + 1) * 500

        bossWarningSystem.warningActive = true
        bossWarningSystem.warningTimer = 0
        bossWarningSystem.scrollOffset = 0
        bossWarningSystem.bossSpawned = false
        print(string.format("[BOSS] Warning triggered! Boss #%d at score: %d (next at: %d)",
            bossWarningSystem.bossCount, currentScore, bossWarningSystem.nextThreshold))
        PlaySound("boss_warning", 1.0)
    end
end

-- 在玩家附近找一个空旷位置生成 BOSS
local function FindBossSpawnPosition()
    -- 在玩家前方或上方找位置
    local spawnX = player.x + (player.facingRight and 200 or -200)
    local spawnY = player.y - 100

    -- 确保在地图范围内
    spawnX = math.max(100, math.min(spawnX, LEVEL_WIDTH * TILE_SIZE - 100))
    spawnY = math.max(100, math.min(spawnY, LEVEL_HEIGHT * TILE_SIZE - 200))

    return spawnX, spawnY
end

-- 生成分数触发的 BOSS
local function SpawnScoreBoss()
    if bossWarningSystem.bossSpawned then return end
    bossWarningSystem.bossSpawned = true

    -- 随机选择 BOSS 类型（排除上一次的类型，避免连续重复）
    local allBossTypes = {"scatter", "dragon", "storm", "shadow", "lava", "thunder"}
    local availableBossTypes = {}
    for _, t in ipairs(allBossTypes) do
        if t ~= bossWarningSystem.lastBossType then
            table.insert(availableBossTypes, t)
        end
    end
    -- 如果过滤后为空（不应该发生），使用全部类型
    if #availableBossTypes == 0 then
        availableBossTypes = allBossTypes
    end
    local bossType = availableBossTypes[math.random(1, #availableBossTypes)]
    bossWarningSystem.lastBossType = bossType  -- 记录本次类型
    local config = SCORE_BOSS_TYPES[bossType]

    local spawnX, spawnY = FindBossSpawnPosition()

    -- 创建 BOSS 实体
    local boss = {
        type = "score_boss",
        bossType = bossType,
        x = spawnX,
        y = spawnY,
        width = config.width,
        height = config.height,
        health = config.health,
        maxHealth = config.health,
        speed = config.speed,
        damage = config.damage,
        color = config.color,
        skills = config.skills,
        score = config.score,
        name = config.name,

        -- 状态
        vx = 0,
        vy = 0,
        grounded = false,
        facingRight = (player and player.x) and (player.x > spawnX) or true,
        animFrame = 0,
        flashTime = 0,
        dead = false,
        deathPhase = nil,
        deathTimer = 0,
        isBoss = true,
        isScoreBoss = true,  -- 标记为分数触发的 BOSS

        -- 弹幕技能状态
        shootCooldown = 0,
        skillIndex = 1,
        skillTimer = 0,
        patternPhase = 0,
        spiralAngle = 0,
        attackCount = 0,           -- 攻击次数计数器
        skillChangeInterval = config.skillChangeInterval or 2,  -- 每N次攻击切换技能

        -- 动画时间
        animTime = 0,
    }

    table.insert(enemies, boss)
    bossWarningSystem.activeBoss = boss

    print("[BOSS] Spawned " .. config.name .. " at (" .. spawnX .. ", " .. spawnY .. ")")

    -- 生成特效
    CreateParticles(spawnX + config.width/2, spawnY + config.height/2, config.color, 30)
end

-- 更新 BOSS 警告系统
local function UpdateBossWarningSystem(dt)
    if not bossWarningSystem.warningActive then return end

    bossWarningSystem.warningTimer = bossWarningSystem.warningTimer + dt
    bossWarningSystem.scrollOffset = bossWarningSystem.scrollOffset + dt * 300  -- 滚动速度

    -- 警告结束后生成 BOSS
    if bossWarningSystem.warningTimer >= bossWarningSystem.warningDuration then
        bossWarningSystem.warningActive = false
        SpawnScoreBoss()
    end
end

-- 绘制 BOSS 警告 UI（红色滚动文字 + 红黄条纹）
local function DrawBossWarning(vg, screenWidth, screenHeight)
    if not bossWarningSystem.warningActive then return end

    local progress = bossWarningSystem.warningTimer / bossWarningSystem.warningDuration
    local alpha = 255
    -- 淡入淡出效果
    if progress < 0.2 then
        alpha = math.floor(255 * (progress / 0.2))
    elseif progress > 0.8 then
        alpha = math.floor(255 * ((1 - progress) / 0.2))
    end

    -- ========================================
    -- 绘制红黄斜杠条纹（上下边缘）
    -- ========================================
    local stripeHeight = 40
    local stripeWidth = 30
    local stripeAngle = math.pi / 4  -- 45度斜条纹

    -- 条纹颜色（红黄交替）
    local redColor = nvgRGBA(220, 50, 50, alpha)
    local yellowColor = nvgRGBA(255, 200, 50, alpha)

    -- 上边条纹
    nvgSave(vg)
    nvgScissor(vg, 0, 0, screenWidth, stripeHeight)
    for i = -10, math.ceil(screenWidth / stripeWidth) + 10 do
        local x = i * stripeWidth * 2 - bossWarningSystem.scrollOffset * 0.5
        nvgBeginPath(vg)
        nvgMoveTo(vg, x, 0)
        nvgLineTo(vg, x + stripeWidth + stripeHeight, 0)
        nvgLineTo(vg, x + stripeHeight, stripeHeight)
        nvgLineTo(vg, x - stripeWidth + stripeHeight, stripeHeight)
        nvgClosePath(vg)
        if i % 2 == 0 then
            nvgFillColor(vg, redColor)
        else
            nvgFillColor(vg, yellowColor)
        end
        nvgFill(vg)
    end
    nvgResetScissor(vg)
    nvgRestore(vg)

    -- 下边条纹
    nvgSave(vg)
    nvgScissor(vg, 0, screenHeight - stripeHeight, screenWidth, stripeHeight)
    for i = -10, math.ceil(screenWidth / stripeWidth) + 10 do
        local x = i * stripeWidth * 2 + bossWarningSystem.scrollOffset * 0.5
        nvgBeginPath(vg)
        nvgMoveTo(vg, x, screenHeight - stripeHeight)
        nvgLineTo(vg, x + stripeWidth + stripeHeight, screenHeight - stripeHeight)
        nvgLineTo(vg, x + stripeHeight, screenHeight)
        nvgLineTo(vg, x - stripeWidth + stripeHeight, screenHeight)
        nvgClosePath(vg)
        if i % 2 == 0 then
            nvgFillColor(vg, redColor)
        else
            nvgFillColor(vg, yellowColor)
        end
        nvgFill(vg)
    end
    nvgResetScissor(vg)
    nvgRestore(vg)

    -- ========================================
    -- 绘制红色半透明背景（闪烁效果）
    -- ========================================
    local flashIntensity = 0.3 + 0.2 * math.sin(bossWarningSystem.warningTimer * 10)
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenWidth, screenHeight)
    nvgFillColor(vg, nvgRGBA(150, 0, 0, math.floor(alpha * flashIntensity * 0.3)))
    nvgFill(vg)

    -- ========================================
    -- 绘制滚动警告文字
    -- ========================================
    local warningText = "⚠ WARNING 前方高能！ ⚠ WARNING 前方高能！ "
    local fontSize = 48
    local textY = screenHeight / 2

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, fontSize)
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)

    -- 测量文字宽度
    local textWidth = nvgTextBounds(vg, 0, 0, warningText)

    -- 计算需要多少重复才能填满屏幕
    local repeatCount = math.ceil(screenWidth / textWidth) + 2

    -- 滚动偏移（从右到左）
    local scrollX = -bossWarningSystem.scrollOffset % textWidth

    -- 绘制文字阴影（黑色描边）
    for i = 0, repeatCount do
        local x = scrollX + i * textWidth
        nvgFillColor(vg, nvgRGBA(0, 0, 0, alpha))
        nvgText(vg, x + 2, textY + 2, warningText)
    end

    -- 绘制红色文字
    for i = 0, repeatCount do
        local x = scrollX + i * textWidth
        -- 渐变色效果（红色脉动）
        local pulse = 0.8 + 0.2 * math.sin(bossWarningSystem.warningTimer * 8 + i * 0.5)
        local r = math.floor(255 * pulse)
        nvgFillColor(vg, nvgRGBA(r, 50, 50, alpha))
        nvgText(vg, x, textY, warningText)
    end

    -- ========================================
    -- 绘制 "BOSS INCOMING" 大字
    -- ========================================
    local bossText = "BOSS INCOMING"
    local bigFontSize = 64
    local shakeX = math.sin(bossWarningSystem.warningTimer * 20) * 3
    local shakeY = math.cos(bossWarningSystem.warningTimer * 25) * 2

    nvgFontSize(vg, bigFontSize)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 黑色描边
    nvgFillColor(vg, nvgRGBA(0, 0, 0, alpha))
    nvgText(vg, screenWidth / 2 + shakeX + 3, textY - 60 + shakeY + 3, bossText)

    -- 金色/橙色渐变文字
    local glowPulse = 0.7 + 0.3 * math.sin(bossWarningSystem.warningTimer * 6)
    nvgFillColor(vg, nvgRGBA(255, math.floor(180 * glowPulse), 0, alpha))
    nvgText(vg, screenWidth / 2 + shakeX, textY - 60 + shakeY, bossText)
end

-- BOSS 弹幕技能：散射（全方位）- 子弹大小增加100%！
local function BossSkillScatter(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local bulletCount = 10  -- 增加到10发

    for i = 1, bulletCount do
        local angle = (i - 1) * (math.pi * 2 / bulletCount) + boss.patternPhase
        local speed = 160 + math.random(-20, 20)
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 12,  -- 子弹尺寸缩小40%
            color = boss.color,
            type = "scatter",
            lifetime = 4.0,
            glow = true,  -- 启用高亮发光
        })
    end
    boss.patternPhase = boss.patternPhase + 0.2
end

-- BOSS 弹幕技能：螺旋（螺旋臂）- 子弹大小增加100%！
local function BossSkillSpiral(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local speed = 140
    local armCount = 5  -- 增加到5条螺旋臂

    for i = 0, armCount - 1 do
        local angle = boss.spiralAngle + i * (math.pi * 2 / armCount)
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 14,  -- 子弹尺寸缩小40%
            color = {255, 60, 60},
            type = "spiral",
            lifetime = 4.0,
            glow = true,  -- 启用高亮发光
        })
    end
    boss.spiralAngle = boss.spiralAngle + 0.12
end

-- ====================================================================
-- 冰霜寒龙技能（替换原虚空猎魂者技能）
-- ====================================================================

-- 冰息：向玩家方向喷射扇形冰霜弹幕
local function BossSkillIceBreath(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 朝向玩家
    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射9发扇形冰霜弹幕（覆盖约80度角）
    local bulletCount = 9
    local spreadAngle = math.pi / 2.2  -- 约80度

    for i = 1, bulletCount do
        local angle = baseAngle - spreadAngle/2 + (i - 1) * (spreadAngle / (bulletCount - 1))
        local speed = 140 + math.random(-15, 15)
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 10,
            color = {150, 220, 255},  -- 冰蓝色
            type = "ice_breath",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- 霜冻新星：以自身为中心的环形冰霜爆发
local function BossSkillFrostNova(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local bulletCount = 16  -- 环形16发

    for i = 1, bulletCount do
        local angle = (i - 1) * (math.pi * 2 / bulletCount) + boss.patternPhase
        local speed = 130
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 12,
            color = {100, 200, 255},  -- 浅冰蓝
            type = "frost_nova",
            lifetime = 3.5,
            glow = true,
        })
    end
    boss.patternPhase = boss.patternPhase + 0.15
end

-- 冰锥雨：从上方降落多个冰锥
local function BossSkillIcicleRain(boss)
    if not player or not player.x or not player.width then return end
    local playerX = player.x + player.width/2

    -- 在玩家周围区域降落8个冰锥
    for i = 1, 8 do
        local spawnX = playerX + (i - 4.5) * 40 + math.random(-15, 15)
        local spawnY = boss.y - 50  -- 从BOSS上方生成

        table.insert(enemyProjectiles, {
            x = spawnX,
            y = spawnY,
            vx = 0,
            vy = 180 + math.random(-20, 20),  -- 向下落
            damage = (boss.damage or 10) * 1.1,
            radius = 8,
            color = {180, 240, 255},  -- 亮冰蓝
            type = "icicle",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- 冰冻波：向玩家发射多道冰波
local function BossSkillFrozenWave(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 向玩家方向发射波动冰弹
    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射5发波动冰弹
    for i = -2, 2 do
        local angle = baseAngle + i * 0.2
        local speed = 155
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 14,
            color = {80, 180, 255},  -- 冰蓝色
            type = "frozen_wave",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- ====================================================================
-- 暗影刺客技能
-- ====================================================================

-- 暗影突刺：快速向玩家发射高速暗影弹
local function BossSkillShadowStrike(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射5发高速暗影弹
    for i = -2, 2 do
        local angle = baseAngle + i * 0.12
        local speed = 220  -- 高速
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 8,
            color = {100, 50, 150},  -- 深紫色
            type = "shadow_strike",
            lifetime = 3.0,
            glow = true,
        })
    end
end

-- 虚空爆发：在玩家周围生成虚空弹
local function BossSkillVoidBurst(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local playerX = player.x + player.width/2
    local playerY = player.y + player.height/2

    -- 在玩家周围生成8个虚空弹
    for i = 1, 8 do
        local angle = (i - 1) * (math.pi * 2 / 8)
        local dist = 80 + math.random(-20, 20)
        local spawnX = playerX + math.cos(angle) * dist
        local spawnY = playerY + math.sin(angle) * dist

        -- 向玩家方向飞行
        local toPlayerAngle = math.atan2(playerY - spawnY, playerX - spawnX)
        table.insert(enemyProjectiles, {
            x = spawnX,
            y = spawnY,
            vx = math.cos(toPlayerAngle) * 100,
            vy = math.sin(toPlayerAngle) * 100,
            damage = (boss.damage or 10) * 0.8,
            radius = 10,
            color = {60, 20, 100},  -- 暗紫色
            type = "void_burst",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- 幻影刀刃：发射回旋的刀刃弹
local function BossSkillPhantomBlades(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local bladeCount = 6

    for i = 1, bladeCount do
        local angle = (i - 1) * (math.pi * 2 / bladeCount) + boss.patternPhase
        local speed = 140
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 11,
            color = {120, 60, 180},  -- 紫色
            type = "phantom_blade",
            lifetime = 4.0,
            glow = true,
        })
    end
    boss.patternPhase = boss.patternPhase + 0.3
end

-- 黑暗波动：发射波动状暗影弹
local function BossSkillDarkWave(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射7发暗影波
    for i = -3, 3 do
        local angle = baseAngle + i * 0.15
        local speed = 160
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 12,
            color = {80, 40, 120},  -- 深紫色
            type = "dark_wave",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- ====================================================================
-- 熔岩巨兽技能
-- ====================================================================

-- 岩浆喷发：向上喷射后散落
local function BossSkillLavaEruption(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 向上喷射10发岩浆弹，之后会落下
    for i = 1, 10 do
        local spreadX = (i - 5.5) * 15
        local speed = 200 + math.random(-30, 30)
        table.insert(enemyProjectiles, {
            x = centerX + spreadX,
            y = centerY,
            vx = spreadX * 0.5,
            vy = -speed,  -- 向上
            damage = boss.damage,
            radius = 12,
            color = {255, 150, 50},  -- 橙色
            type = "lava_eruption",
            lifetime = 5.0,
            gravity = 300,  -- 受重力影响
            glow = true,
        })
    end
end

-- 火焰爆发：全方位火焰弹
local function BossSkillFlameBurst(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local bulletCount = 12

    for i = 1, bulletCount do
        local angle = (i - 1) * (math.pi * 2 / bulletCount) + boss.patternPhase
        local speed = 130
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 14,
            color = {255, 80, 30},  -- 火红色
            type = "flame_burst",
            lifetime = 4.0,
            glow = true,
        })
    end
    boss.patternPhase = boss.patternPhase + 0.2
end

-- 岩浆池：向地面发射岩浆
local function BossSkillMagmaPool(boss)
    if not player or not player.x or not player.width then return end
    local playerX = player.x + player.width/2
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 向玩家脚下发射5发岩浆
    for i = -2, 2 do
        local targetX = playerX + i * 50
        local dx = targetX - centerX
        local dy = 100  -- 向下
        local dist = math.sqrt(dx*dx + dy*dy)

        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = (dx / dist) * 150,
            vy = math.abs(dy / dist) * 150,
            damage = (boss.damage or 10) * 0.9,
            radius = 15,
            color = {255, 120, 20},  -- 橙红色
            type = "magma_pool",
            lifetime = 4.5,
            glow = true,
        })
    end
end

-- 火焰雨：从上方降落火焰弹
local function BossSkillFireRain(boss)
    if not player or not player.x or not player.width then return end
    local playerX = player.x + player.width/2

    -- 在玩家周围区域降落10个火焰弹
    for i = 1, 10 do
        local spawnX = playerX + (i - 5.5) * 35 + math.random(-20, 20)
        local spawnY = boss.y - 80

        table.insert(enemyProjectiles, {
            x = spawnX,
            y = spawnY,
            vx = math.random(-20, 20),
            vy = 160 + math.random(-20, 20),
            damage = boss.damage,
            radius = 10,
            color = {255, 60, 20},  -- 火红色
            type = "fire_rain",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- ====================================================================
-- 雷霆领主技能
-- ====================================================================

-- 闪电链：快速连续发射
local function BossSkillLightningChain(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射3发快速闪电弹
    for i = -1, 1 do
        local angle = baseAngle + i * 0.1
        local speed = 250  -- 极高速
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = (boss.damage or 10) * 1.1,
            radius = 6,
            color = {200, 150, 255},  -- 电紫色
            type = "lightning_chain",
            lifetime = 2.5,
            glow = true,
        })
    end
end

-- 雷击：向玩家发射大型雷电弹
local function BossSkillThunderStrike(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local angle = math.atan2(dy, dx)

    -- 发射1发大型雷电弹
    table.insert(enemyProjectiles, {
        x = centerX,
        y = centerY,
        vx = math.cos(angle) * 180,
        vy = math.sin(angle) * 180,
        damage = (boss.damage or 10) * 1.5,
        radius = 20,
        color = {255, 255, 200},  -- 亮白色
        type = "thunder_strike",
        lifetime = 4.0,
        glow = true,
    })
end

-- 电火花风暴：螺旋电弧
local function BossSkillSparkStorm(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local sparkCount = 8

    for i = 1, sparkCount do
        local angle = boss.spiralAngle + (i - 1) * (math.pi * 2 / sparkCount)
        local speed = 145
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 9,
            color = {180, 120, 255},  -- 紫电色
            type = "spark_storm",
            lifetime = 3.5,
            glow = true,
        })
    end
    boss.spiralAngle = boss.spiralAngle + 0.18
end

-- 电场：环形电弧
local function BossSkillElectricField(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local arcCount = 16

    for i = 1, arcCount do
        local angle = (i - 1) * (math.pi * 2 / arcCount)
        local speed = 120
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = (boss.damage or 10) * 0.8,
            radius = 8,
            color = {150, 100, 255},  -- 紫电色
            type = "electric_field",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- BOSS 弹幕技能：爆发 - 子弹大小增加100%！
local function BossSkillBurst(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local bulletCount = 14  -- 增加到14发

    for i = 1, bulletCount do
        local angle = (i - 1) * (math.pi * 2 / bulletCount)
        local speed = 170 + math.random(-20, 20)
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 11,  -- 子弹尺寸缩小40%
            color = {100, 100, 255},
            type = "burst",
            lifetime = 3.5,
            glow = true,  -- 启用高亮发光
        })
    end
end

-- BOSS 弹幕技能：十字弹幕 - 子弹大小增加100%！
local function BossSkillCross(boss)
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 8个方向（上下左右+4个对角）
    local directions = {
        {0, -1}, {0, 1}, {-1, 0}, {1, 0},  -- 上下左右
        {0.707, -0.707}, {0.707, 0.707}, {-0.707, -0.707}, {-0.707, 0.707},  -- 对角
    }

    for _, dir in ipairs(directions) do
        local speed = 150 + math.random(-15, 15)
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = dir[1] * speed,
            vy = dir[2] * speed,
            damage = boss.damage,
            radius = 14,  -- 子弹尺寸缩小40%
            color = {255, 120, 30},
            type = "cross",
            lifetime = 4.0,
            glow = true,  -- 启用高亮发光
        })
    end
end

-- BOSS 弹幕技能：扇形弹幕 - 子弹大小增加100%！
local function BossSkillFan(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 朝向玩家
    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射7发扇形弹幕（覆盖约70度角）
    local bulletCount = 7
    local spreadAngle = math.pi / 2.5  -- 72度

    for i = 1, bulletCount do
        local angle = baseAngle - spreadAngle/2 + (i - 1) * (spreadAngle / (bulletCount - 1))
        local speed = 160
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 13,  -- 子弹尺寸缩小40%
            color = {220, 60, 255},
            type = "fan",
            lifetime = 4.0,
            glow = true,  -- 启用高亮发光
        })
    end
end

-- BOSS 弹幕技能：波动弹 - 子弹大小增加100%！
local function BossSkillWave(boss)
    if not player or not player.x or not player.y or not player.width or not player.height then return end
    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2

    -- 向玩家方向发射波动弹
    local dx = (player.x + player.width/2) - centerX
    local dy = (player.y + player.height/2) - centerY
    local baseAngle = math.atan2(dy, dx)

    -- 发射5发扇形波动弹
    for i = -2, 2 do
        local angle = baseAngle + i * 0.18
        local speed = 150
        table.insert(enemyProjectiles, {
            x = centerX,
            y = centerY,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = boss.damage,
            radius = 16,  -- 子弹尺寸缩小40%
            color = {255, 220, 50},
            type = "wave",
            lifetime = 4.0,
            glow = true,  -- 启用高亮发光
        })
    end
end

-- 执行 BOSS 技能
local function ExecuteBossSkill(boss, skillName)
    if skillName == "scatter" then
        BossSkillScatter(boss)
    elseif skillName == "spiral" then
        BossSkillSpiral(boss)
    elseif skillName == "burst" then
        BossSkillBurst(boss)
    elseif skillName == "cross" then
        BossSkillCross(boss)
    elseif skillName == "fan" then
        BossSkillFan(boss)
    elseif skillName == "wave" then
        BossSkillWave(boss)
    -- 冰霜寒龙技能
    elseif skillName == "ice_breath" then
        BossSkillIceBreath(boss)
    elseif skillName == "frost_nova" then
        BossSkillFrostNova(boss)
    elseif skillName == "icicle_rain" then
        BossSkillIcicleRain(boss)
    elseif skillName == "frozen_wave" then
        BossSkillFrozenWave(boss)
    -- 暗影刺客技能
    elseif skillName == "shadow_strike" then
        BossSkillShadowStrike(boss)
    elseif skillName == "void_burst" then
        BossSkillVoidBurst(boss)
    elseif skillName == "phantom_blades" then
        BossSkillPhantomBlades(boss)
    elseif skillName == "dark_wave" then
        BossSkillDarkWave(boss)
    -- 熔岩巨兽技能
    elseif skillName == "lava_eruption" then
        BossSkillLavaEruption(boss)
    elseif skillName == "flame_burst" then
        BossSkillFlameBurst(boss)
    elseif skillName == "magma_pool" then
        BossSkillMagmaPool(boss)
    elseif skillName == "fire_rain" then
        BossSkillFireRain(boss)
    -- 雷霆领主技能
    elseif skillName == "lightning_chain" then
        BossSkillLightningChain(boss)
    elseif skillName == "thunder_strike" then
        BossSkillThunderStrike(boss)
    elseif skillName == "spark_storm" then
        BossSkillSparkStorm(boss)
    elseif skillName == "electric_field" then
        BossSkillElectricField(boss)
    end
end

-- 更新分数 BOSS AI
local function UpdateScoreBossAI(boss, dt)
    if boss.dead then return end
    if not player or not player.x or not player.y or not player.width or not player.height then return end

    local centerX = boss.x + boss.width / 2
    local centerY = boss.y + boss.height / 2
    local playerCenterX = player.x + player.width / 2
    local playerCenterY = player.y + player.height / 2

    -- 朝向玩家
    boss.facingRight = playerCenterX > centerX

    -- 移动（悬浮式移动）
    local dx = playerCenterX - centerX
    local dy = playerCenterY - centerY
    local dist = math.sqrt(dx*dx + dy*dy)

    -- 保持一定距离
    local idealDist = 150
    if dist > idealDist + 50 then
        boss.x = boss.x + (dx / dist) * boss.speed * dt
        boss.y = boss.y + (dy / dist) * boss.speed * dt * 0.5
    elseif dist < idealDist - 50 then
        boss.x = boss.x - (dx / dist) * boss.speed * dt
        boss.y = boss.y - (dy / dist) * boss.speed * dt * 0.5
    end

    -- 上下漂浮
    boss.y = boss.y + math.sin(boss.skillTimer * 2) * 20 * dt

    -- 技能释放
    boss.shootCooldown = boss.shootCooldown - dt
    boss.skillTimer = boss.skillTimer + dt

    if boss.shootCooldown <= 0 then
        -- 使用当前技能
        local skill = boss.skills[boss.skillIndex]
        ExecuteBossSkill(boss, skill)

        -- 增加攻击计数
        boss.attackCount = (boss.attackCount or 0) + 1

        -- 每 N 次攻击切换技能
        if boss.attackCount >= boss.skillChangeInterval then
            boss.attackCount = 0
            boss.skillIndex = boss.skillIndex + 1
            if boss.skillIndex > #boss.skills then
                boss.skillIndex = 1
            end
            print("[BOSS] Skill changed to: " .. boss.skills[boss.skillIndex])
        end

        -- 根据血量调整冷却时间（血量越低攻击越快）
        local healthRatio = boss.health / boss.maxHealth
        local cooldownMultiplier = 0.6 + healthRatio * 0.4  -- 最快可达 0.6 倍冷却
        boss.shootCooldown = (SCORE_BOSS_TYPES[boss.bossType].shootCooldown or 1.0) * cooldownMultiplier
    end
end

-- 检查分数 BOSS 是否被击杀
local function CheckScoreBossKilled(enemy)
    if enemy.isScoreBoss and enemy.dead then
        -- 清除活跃 BOSS 引用
        if bossWarningSystem.activeBoss == enemy then
            bossWarningSystem.activeBoss = nil
        end

        return true
    end
    return false
end

-- ====================================================================
-- 关底 BOSS 系统 (Stage 1-10)
-- ====================================================================

-- 关底BOSS系统状态
stageBossSystem = {
    active = false,         -- BOSS战是否激活
    doorLocked = false,     -- 门是否锁定
    boss = nil,             -- 当前BOSS引用
    triggered = false,      -- 本关是否已触发过
    warningActive = false,  -- 警告动画是否播放中
    warningTimer = 0,       -- 警告计时
    warningDuration = 2.5,  -- 警告持续时间
    bossName = "",          -- 当前BOSS名
    triggerX = 0,           -- 触发区域X坐标
    -- 双子Boss支持
    isTwinBoss = false,     -- 是否为双子Boss关
    twinBossA = nil,        -- 双子Alpha引用
    twinBossB = nil,        -- 双子Beta引用
}

-- 计算出口门世界坐标（与 Level.PlaceExitDoor 算法一致）
function GetExitDoorWorldPos()
    local doorTileX = currentLevelWidth - 2
    local groundY = currentLevelHeight - 3
    -- Stage 3: 门在 Y=13; Stage 8: 门在 Y=12; 其余下移2格 Y=height-2
    local currentStage = State.currentStage or 1
    local doorTileY
    if currentStage == 3 then doorTileY = 13
    elseif currentStage == 6 then doorTileY = 17
    elseif currentStage == 8 then doorTileY = 12
    else doorTileY = currentLevelHeight - 2 end
    local worldX = (doorTileX - 1) * TILE_SIZE
    local worldY = (doorTileY - 2) * TILE_SIZE
    return { tileX = doorTileX, tileY = doorTileY, worldX = worldX, worldY = worldY }
end

-- 初始化关底BOSS系统（每次进入新关卡时调用）
function InitStageBossSystem()
    local currentStage = State.currentStage or 1

    stageBossSystem.active = false
    stageBossSystem.doorLocked = false
    stageBossSystem.boss = nil
    stageBossSystem.triggered = false
    stageBossSystem.warningActive = false
    stageBossSystem.warningTimer = 0
    stageBossSystem.bossName = ""
    stageBossSystem.triggerX = 0
    stageBossSystem.isTwinBoss = false
    stageBossSystem.twinBossA = nil
    stageBossSystem.twinBossB = nil

    -- 仅 Stage 1-10 有关底BOSS
    if currentStage >= 1 and currentStage <= 10 and StageBoss.CONFIGS[currentStage] then
        local doorInfo = GetExitDoorWorldPos()
        stageBossSystem.triggerX = doorInfo.worldX - 192  -- 门前6格触发
        stageBossSystem.bossName = StageBoss.CONFIGS[currentStage].name

        -- 第一关特殊处理：BOSS 从关卡开始就刷新在右侧，门始终不锁定
        if currentStage == 1 then
            local config = StageBoss.CONFIGS[1]
            local groundPixelY = (currentLevelHeight - 4) * TILE_SIZE
            local spawnX = (currentLevelWidth - 8) * TILE_SIZE  -- 关卡右侧（门前约8格）
            local spawnY = groundPixelY - config.height

            local boss = StageBoss.SpawnBoss(1, doorInfo, currentLevelHeight, TILE_SIZE, currentLevelWidth)
            if boss then
                -- 覆盖生成位置到关卡右侧
                boss.x = spawnX
                boss.y = spawnY
                boss.score = config.score or 300
                boss.damage = config.damage or 15
                table.insert(enemies, boss)
                stageBossSystem.boss = boss
                stageBossSystem.active = true
                stageBossSystem.triggered = true  -- 标记已触发，跳过后续触发检查
                stageBossSystem.doorLocked = false  -- 第一关门始终不锁定
                print(string.format("[StageBoss] Stage 1 boss '%s' spawned immediately at right side (X=%.0f, HP=%d)",
                    stageBossSystem.bossName, spawnX, boss.maxHealth))
            end
        else
            print(string.format("[StageBoss] Stage %d boss '%s' ready, trigger at X=%.0f",
                currentStage, stageBossSystem.bossName, stageBossSystem.triggerX))
        end
    else
        print(string.format("[StageBoss] Stage %d has no stage boss", currentStage))
    end
end

-- 检查玩家是否进入触发区域
function CheckStageBossTrigger()
    if stageBossSystem.triggered then return end
    if not player or not player.x then return end
    local currentStage = State.currentStage or 1
    if currentStage < 1 or currentStage > 10 then return end
    if not StageBoss.CONFIGS[currentStage] then return end

    if player.x + player.width > stageBossSystem.triggerX then
        -- 触发BOSS战！
        stageBossSystem.triggered = true
        stageBossSystem.warningActive = true
        stageBossSystem.warningTimer = 0
        stageBossSystem.doorLocked = true

        print(string.format("[StageBoss] BOSS triggered! Stage %d - %s", currentStage, stageBossSystem.bossName))
        PlaySound("boss_warning", 1.0)
    end
end

-- 更新警告动画 & 生成BOSS
function UpdateStageBossWarning(dt)
    if not stageBossSystem.warningActive then return end

    stageBossSystem.warningTimer = stageBossSystem.warningTimer + dt

    -- 警告结束后生成BOSS
    if stageBossSystem.warningTimer >= stageBossSystem.warningDuration and not stageBossSystem.active then
        local currentStage = State.currentStage or 1
        local doorInfo = GetExitDoorWorldPos()
        local config = StageBoss.CONFIGS[currentStage]

        -- 双子Boss特殊生成
        if config and config.isTwin then
            local bossA, bossB = StageBoss.SpawnTwinBoss(currentStage, doorInfo, currentLevelHeight, TILE_SIZE, currentLevelWidth)
            if bossA and bossB then
                bossA.score = config.score or 300
                bossA.damage = config.damage or 15
                bossB.score = config.score or 300
                bossB.damage = config.damage or 15
                table.insert(enemies, bossA)
                table.insert(enemies, bossB)
                stageBossSystem.boss = bossA  -- 主引用指向Alpha，兼容血条等
                stageBossSystem.isTwinBoss = true
                stageBossSystem.twinBossA = bossA
                stageBossSystem.twinBossB = bossB
                stageBossSystem.active = true
                print(string.format("[StageBoss] Twin Boss spawned: %s A(HP:%d) B(HP:%d)",
                    stageBossSystem.bossName, bossA.maxHealth, bossB.maxHealth))
            end
        else
            -- 普通单Boss生成
            local boss = StageBoss.SpawnBoss(currentStage, doorInfo, currentLevelHeight, TILE_SIZE, currentLevelWidth)
            if boss then
                boss.score = config.score or 300
                boss.damage = config.damage or 15
                table.insert(enemies, boss)
                stageBossSystem.boss = boss
                stageBossSystem.active = true
                print(string.format("[StageBoss] Boss spawned: %s (HP: %d)", stageBossSystem.bossName, boss.maxHealth))
            end
        end
    end

    -- 警告动画结束
    if stageBossSystem.warningTimer >= stageBossSystem.warningDuration + 0.5 then
        stageBossSystem.warningActive = false
    end
end

-- BOSS被击杀时的处理
function OnStageBossKilled(enemy)
    if not enemy.isStageBoss then return end
    -- 防重入：避免同一帧内多次击杀（炸弹+debuff同帧）导致重复奖励/商店
    if enemy.bossKillProcessed then return end
    enemy.bossKillProcessed = true

    -- 掉落X寄生体（单个Boss击杀时立即掉落）
    local cx = enemy.x + enemy.width / 2
    local cy = enemy.y + enemy.height / 2

    -- 双子Boss：复活窗口机制
    if stageBossSystem.isTwinBoss then
        -- 掉落少量寄生体（单个击杀反馈）
        for p = 1, 5 do
            local ox = (p - 3) * 15
            SpawnXParasite(cx + ox, cy, "stage_boss")
        end
        print(string.format("[StageBoss] Twin '%s' defeated!", enemy.bossName or "Twin"))

        local otherTwin = enemy.twinRef

        -- 检查另一个双子是否也在"待复活"窗口期内死亡
        if otherTwin and otherTwin.dead and otherTwin.twinWaitingRevive then
            -- 两个双子都在10秒窗口内死亡 → 真正击杀！
            otherTwin.twinWaitingRevive = false   -- 清除标记，允许正常移除
            enemy.twinWaitingRevive = false
            print("[StageBoss] Both twins killed within revive window! True death!")
            -- 继续往下走，解锁门
        else
            -- 另一个双子还活着 → 进入复活等待期
            enemy.twinWaitingRevive = true       -- 阻止从enemies表移除
            enemy.twinReviveTimer = 10.0         -- 10秒后被复活
            -- 通知存活的双子开始复活倒计时
            if otherTwin and not otherTwin.dead then
                otherTwin.twinPartnerDead = true
                otherTwin.twinReviveCountdown = 10.0
            end
            print("[StageBoss] Twin entering revive window (10s). Kill the other one!")
            PlaySound("boss_defeated", 0.7)
            return  -- 不解锁门
        end
    else
        -- 普通单Boss：掉落大量X寄生体
        for p = 1, 10 do
            local ox = (p - 5) * 15
            SpawnXParasite(cx + ox, cy, "stage_boss")
        end
    end

    -- 解锁门
    stageBossSystem.doorLocked = false
    stageBossSystem.active = false
    stageBossSystem.boss = nil
    stageBossSystem.twinBossA = nil
    stageBossSystem.twinBossB = nil

    -- 奖励：200金币 + 打开Boss奖励商店（全部1金币，必须选择一个Buff）
    player.gold = (player.gold or 0) + 200
    print("[StageBoss] Rewarded 200 gold (total: " .. player.gold .. ")")

    -- 普通首领和双子兜底路径都由商店统一检查是否有可购买奖励。
    ShopManager.OpenBossRewardShop(player)

    print(string.format("[StageBoss] Boss '%s' defeated! Door unlocked.", stageBossSystem.bossName))
    PlaySound("boss_defeated", 1.0)
end

-- ====================================================================
-- 隐藏关新怪物 AI（生物实验室 - STAGE 2）
-- ====================================================================

-- 黏液怪AI（缓慢爬行，死亡分裂）
local function UpdateSlimeAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 缓慢弹跳移动
    enemy.bounceTimer = (enemy.bounceTimer or 0) + dt
    if enemy.bounceTimer > 1.5 then
        enemy.bounceTimer = 0
        enemy.vy = -120  -- 小跳跃
        -- 朝玩家方向移动
        local dirX = player.x > enemy.x and 1 or -1
        enemy.vx = dirX * typeConfig.speed
    end

    -- 应用重力
    enemy.vy = enemy.vy + GRAVITY * dt
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt
    enemy.y = enemy.y + enemy.vy * dt

    -- 地面检测
    local footTile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((enemy.y + enemy.height + 1) / TILE_SIZE) * TILE_SIZE
        enemy.y = groundY - enemy.height
        enemy.vy = 0
        enemy.vx = enemy.vx * 0.9  -- 摩擦力
    end

    -- 墙壁碰撞
    local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2), enemy.y + enemy.height/2)
    if IsSolidTile(wallTile) then
        enemy.vx = -enemy.vx
    end
end

-- 生化蜘蛛AI（墙壁爬行，突袭）
local function UpdateBioSpiderAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 计算到玩家距离
    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local enemyCX = enemy.x + enemy.width/2
    local enemyCY = enemy.y + enemy.height/2
    local dx = playerCX - enemyCX
    local dy = playerCY - enemyCY
    local dist = math.sqrt(dx*dx + dy*dy)

    enemy.ambushState = enemy.ambushState or "crawl"

    if enemy.ambushState == "crawl" then
        -- 墙壁/天花板爬行
        enemy.crawlAngle = (enemy.crawlAngle or 0) + dt * 2
        enemy.x = enemy.x + math.cos(enemy.crawlAngle) * typeConfig.speed * speedMultiplier * dt
        enemy.y = enemy.y + math.sin(enemy.crawlAngle * 0.5) * 20 * dt

        -- 玩家靠近时准备突袭
        if dist < typeConfig.ambushRange then
            enemy.ambushState = "prepare"
            enemy.prepareTimer = 0.5
        end
    elseif enemy.ambushState == "prepare" then
        -- 准备突袭（蓄力）
        enemy.prepareTimer = enemy.prepareTimer - dt
        if enemy.prepareTimer <= 0 then
            enemy.ambushState = "attack"
            -- 计算突袭方向
            enemy.vx = (dx / dist) * typeConfig.speed * 4
            enemy.vy = (dy / dist) * typeConfig.speed * 4
        end
    elseif enemy.ambushState == "attack" then
        -- 高速冲向玩家
        enemy.x = enemy.x + enemy.vx * dt
        enemy.y = enemy.y + enemy.vy * dt
        enemy.vy = enemy.vy + GRAVITY * 0.5 * dt

        -- 碰到地面或墙壁恢复爬行
        local tile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height/2)
        if IsSolidTile(tile) then
            enemy.ambushState = "crawl"
            enemy.vx = 0
            enemy.vy = 0
        end

        -- 超时恢复
        enemy.attackTimer = (enemy.attackTimer or 0) + dt
        if enemy.attackTimer > 2.0 then
            enemy.ambushState = "crawl"
            enemy.attackTimer = 0
        end
    end
end

-- 毒液喷射者AI（远程毒素攻击）
local function UpdateToxicSpitterAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 基础爬行
    UpdateCrawlerAI(enemy, dt)

    -- 射击计时器
    enemy.shootTimer = (enemy.shootTimer or 0) + dt

    -- 计算到玩家距离
    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local enemyCX = enemy.x + enemy.width/2
    local enemyCY = enemy.y + enemy.height/2
    local dx = playerCX - enemyCX
    local dy = playerCY - enemyCY
    local dist = math.sqrt(dx*dx + dy*dy)

    if dist < typeConfig.shootRange and enemy.shootTimer >= typeConfig.shootCooldown then
        enemy.shootTimer = 0
        enemy.vx = 0  -- 停止移动射击

        -- 发射毒液弹
        local dirX = dx / dist
        local dirY = dy / dist
        table.insert(enemyProjectiles, {
            x = enemyCX,
            y = enemyCY,
            vx = dirX * 150,
            vy = dirY * 150,
            damage = typeConfig.damage,
            lifetime = 4.0,
            type = "poison",
            color = {100, 200, 80},
            poisonDamage = typeConfig.poisonDamage,
            poisonDuration = typeConfig.poisonDuration,
        })

        CreateParticles(enemyCX, enemyCY, {100, 200, 80}, 6)
    end
end

-- 寄生虫群AI（快速追踪）
local function UpdateParasiteSwarmAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 快速追踪玩家
    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local enemyCX = enemy.x + enemy.width/2
    local enemyCY = enemy.y + enemy.height/2
    local dx = playerCX - enemyCX
    local dy = playerCY - enemyCY
    local dist = math.sqrt(dx*dx + dy*dy)

    if dist > 10 then
        local dirX = dx / dist
        local dirY = dy / dist
        enemy.vx = enemy.vx + dirX * typeConfig.speed * 3 * dt
        enemy.vy = enemy.vy + dirY * typeConfig.speed * 2 * dt
    end

    -- 限制速度
    local speed = math.sqrt(enemy.vx*enemy.vx + enemy.vy*enemy.vy)
    local maxSpeed = typeConfig.speed * 1.5
    if speed > maxSpeed then
        enemy.vx = enemy.vx / speed * maxSpeed
        enemy.vy = enemy.vy / speed * maxSpeed
    end

    -- 群体摆动（随机偏移使运动更自然）
    enemy.swarmOffset = (enemy.swarmOffset or math.random() * math.pi * 2)
    enemy.swarmTimer = (enemy.swarmTimer or 0) + dt
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt + math.sin(enemy.swarmTimer * 5 + enemy.swarmOffset) * 20 * dt
    enemy.y = enemy.y + enemy.vy * speedMultiplier * dt + math.cos(enemy.swarmTimer * 4 + enemy.swarmOffset) * 15 * dt

    -- 墙壁反弹
    local tile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height/2)
    if IsSolidTile(tile) then
        enemy.vx = -enemy.vx * 0.8
        enemy.vy = -enemy.vy * 0.8
    end
end

-- X实验体AI（模仿玩家移动）
local function UpdateExperimentXAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    enemy.mimicTimer = (enemy.mimicTimer or 0) + dt

    -- 模仿玩家移动方向
    if player.vx ~= 0 then
        enemy.vx = player.vx * 0.8  -- 稍慢于玩家
    end

    -- 模仿玩家跳跃
    if player.vy < -100 and enemy.mimicTimer > 0.5 then
        enemy.vy = -300
        enemy.mimicTimer = 0
    end

    -- 应用物理
    enemy.vy = enemy.vy + GRAVITY * dt
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt
    enemy.y = enemy.y + enemy.vy * dt

    -- 地面检测
    local footTile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((enemy.y + enemy.height + 1) / TILE_SIZE) * TILE_SIZE
        enemy.y = groundY - enemy.height
        enemy.vy = 0
    end

    -- 墙壁碰撞
    local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2), enemy.y + enemy.height/2)
    if IsSolidTile(wallTile) then
        enemy.vx = -enemy.vx
    end
end

-- ====================================================================
-- 隐藏关新BOSS AI（生物实验室 - STAGE 2）
-- ====================================================================

-- BOSS: 噩梦体（重力控制）
local function UpdateBossNightmareAI(boss, dt)
    local typeConfig = ENEMY_TYPES[boss.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(boss)

    boss.phaseTimer = (boss.phaseTimer or 0) + dt
    boss.gravityTimer = (boss.gravityTimer or 0) + dt
    boss.bossPhase = boss.bossPhase or 1

    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local bossCX = boss.x + boss.width/2
    local bossCY = boss.y + boss.height/2

    -- 悬浮移动
    local dx = playerCX - bossCX
    local dy = playerCY - bossCY
    local dist = math.sqrt(dx*dx + dy*dy)

    boss.floatAngle = (boss.floatAngle or 0) + dt * 1.5
    boss.x = boss.x + math.sin(boss.floatAngle) * 50 * dt
    boss.y = boss.y + math.cos(boss.floatAngle * 0.7) * 30 * dt

    -- 靠近玩家
    if dist > 200 then
        boss.x = boss.x + (dx / dist) * typeConfig.speed * speedMultiplier * dt
        boss.y = boss.y + (dy / dist) * typeConfig.speed * 0.5 * speedMultiplier * dt
    end

    -- 重力脉冲攻击
    if boss.gravityTimer >= typeConfig.phaseCooldown then
        boss.gravityTimer = 0
        boss.gravityPulseActive = true
        boss.gravityPulseDuration = 2.0

        -- 重力脉冲效果：减缓玩家移动
        print("[BOSS] Nightmare gravity pulse activated!")
        CreateParticles(bossCX, bossCY, {100, 50, 150}, 30)
    end

    -- 重力脉冲效果持续
    if boss.gravityPulseActive then
        boss.gravityPulseDuration = boss.gravityPulseDuration - dt
        if boss.gravityPulseDuration <= 0 then
            boss.gravityPulseActive = false
        else
            -- 拉扯玩家（吸引效果）
            local pullStrength = 100
            player.vx = player.vx - (dx / dist) * pullStrength * dt
            player.vy = player.vy - (dy / dist) * pullStrength * 0.5 * dt
        end
    end

    -- 阶段切换（血量低于50%进入狂暴）
    local healthRatio = boss.health / typeConfig.health
    if healthRatio < 0.5 and boss.bossPhase == 1 then
        boss.bossPhase = 2
        typeConfig.phaseCooldown = typeConfig.phaseCooldown * 0.6
        print("[BOSS] Nightmare entered rage phase!")
    end
end

-- BOSS: SA-X（玩家克隆体）
local function UpdateBossSaxAI(boss, dt)
    local typeConfig = ENEMY_TYPES[boss.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(boss)

    boss.shootTimer = (boss.shootTimer or 0) + dt
    boss.jumpTimer = (boss.jumpTimer or 0) + dt

    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local bossCX = boss.x + boss.width/2
    local bossCY = boss.y + boss.height/2
    local dx = playerCX - bossCX
    local dy = playerCY - bossCY
    local dist = math.sqrt(dx*dx + dy*dy)

    -- 追踪玩家（像玩家一样移动）
    if dist > 100 then
        boss.vx = (dx > 0 and 1 or -1) * typeConfig.speed
    else
        boss.vx = 0
    end

    -- 跳跃（模仿玩家）
    if boss.jumpTimer > 2.0 and boss.onGround then
        boss.jumpTimer = 0
        boss.vy = -typeConfig.jumpForce
    end

    -- 应用物理
    boss.vy = boss.vy + GRAVITY * dt
    boss.x = boss.x + boss.vx * speedMultiplier * dt
    boss.y = boss.y + boss.vy * dt

    -- 地面检测
    local footTile = GetTile(boss.x + boss.width/2, boss.y + boss.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((boss.y + boss.height + 1) / TILE_SIZE) * TILE_SIZE
        boss.y = groundY - boss.height
        boss.vy = 0
        boss.onGround = true
    else
        boss.onGround = false
    end

    -- 墙壁碰撞
    local wallTile = GetTile(boss.x + (boss.vx > 0 and boss.width + 2 or -2), boss.y + boss.height/2)
    if IsSolidTile(wallTile) then
        boss.vx = -boss.vx
    end

    -- 冰冻光束射击
    if boss.shootTimer >= typeConfig.shootCooldown and dist < 350 then
        boss.shootTimer = 0

        local dirX = dx / dist
        local dirY = dy / dist
        table.insert(enemyProjectiles, {
            x = bossCX,
            y = bossCY,
            vx = dirX * 300,
            vy = dirY * 300,
            damage = typeConfig.damage,
            lifetime = 3.0,
            type = "ice_beam",
            color = {150, 200, 255},
            freezeEffect = true,
        })

        CreateParticles(bossCX, bossCY, {150, 200, 255}, 8)
    end
end

-- BOSS: 欧米茄变异体（最终BOSS，多阶段）
local function UpdateBossOmegaAI(boss, dt)
    local typeConfig = ENEMY_TYPES[boss.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(boss)

    boss.phaseTimer = (boss.phaseTimer or 0) + dt
    boss.summonTimer = (boss.summonTimer or 0) + dt
    boss.laserTimer = (boss.laserTimer or 0) + dt
    boss.bossPhase = boss.bossPhase or 1

    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local bossCX = boss.x + boss.width/2
    local bossCY = boss.y + boss.height/2
    local dx = playerCX - bossCX
    local dy = playerCY - bossCY
    local dist = math.sqrt(dx*dx + dy*dy)

    -- 缓慢移动靠近玩家
    if dist > 250 then
        boss.x = boss.x + (dx / dist) * typeConfig.speed * speedMultiplier * dt
    end

    -- 悬浮效果
    boss.floatAngle = (boss.floatAngle or 0) + dt
    boss.y = boss.y + math.sin(boss.floatAngle * 2) * 20 * dt

    -- 阶段判定
    local healthRatio = boss.health / typeConfig.health
    if healthRatio < 0.33 then
        boss.bossPhase = 3
    elseif healthRatio < 0.66 then
        boss.bossPhase = 2
    end

    -- 阶段1：召唤小怪
    if boss.bossPhase >= 1 and boss.summonTimer >= typeConfig.summonCooldown then
        boss.summonTimer = 0

        -- 召唤寄生虫
        for i = 1, 2 do
            local offsetX = (i - 1.5) * 60
            local summonedEnemy = {
                x = boss.x + boss.width/2 + offsetX,
                y = boss.y + boss.height,
                type = "parasite_swarm",
                width = 16,
                height = 16,
                health = 8,
                maxHealth = 8,
                vx = 0,
                vy = 0,
                animTime = 0,
                animFrame = 0,
                flashTime = 0,
                dead = false,
                deathPhase = nil,
                deathTimer = 0,
                spawnIndex = -1,
            }
            table.insert(enemies, summonedEnemy)
        end

        CreateParticles(bossCX, bossCY + boss.height/2, {180, 80, 180}, 15)
        print("[BOSS] Omega summoned parasites!")
    end

    -- 阶段2+：激光扫射
    if boss.bossPhase >= 2 and boss.laserTimer >= typeConfig.laserCooldown then
        boss.laserTimer = 0

        -- 发射多方向激光
        for angle = -30, 30, 15 do
            local rad = math.atan2(dy, dx) + math.rad(angle)
            table.insert(enemyProjectiles, {
                x = bossCX,
                y = bossCY,
                vx = math.cos(rad) * 250,
                vy = math.sin(rad) * 250,
                damage = typeConfig.damage * 0.6,
                lifetime = 2.5,
                type = "omega_laser",
                color = {255, 50, 50},
            })
        end

        CreateParticles(bossCX, bossCY, {255, 100, 100}, 20)
        print("[BOSS] Omega laser barrage!")
    end

    -- 阶段3：狂暴（加速所有攻击）
    if boss.bossPhase == 3 then
        typeConfig.summonCooldown = 4.0
        typeConfig.laserCooldown = 2.5
    end
end

-- 关卡数据（level 已在文件顶部前向声明）
local doors = {}
enemies = {}  -- 前向声明在 BOSS 系统部分
local enemySpawnPoints = {}  -- 敌人生成点（用于刷新机制）
local projectiles = {}
enemyProjectiles = {}  -- 前向声明在 BOSS 系统部分
local bombs = {}             -- 变球炸弹
local bombFlashEffect = {    -- 炸弹爆炸全屏闪白效果
    active = false,
    timer = 0,
    duration = 0.15,         -- 闪白持续时间
}

-- 路径提示（第一关玩家长时间未向右探索时显示箭头）
local pathHintIdleTimer = 0      -- 空闲计时器
local pathHintMaxX = 0           -- 玩家到达过的最远右侧 X 坐标
local xParasites = {}  -- X寄生体
local powerupItems = {}  -- 能量罐/导弹罐道具
local particles = {}

-- 相机
local cameraX = 0
local cameraY = 0

-- 背景动画时间
local bgTime = 0

-- 背景元素已移至 BackgroundRenderer 模块

-- 重新开始按钮（触控屏用）
local restartButtonRect = nil         -- 重新开始按钮区域
local restartButtonHovered = false    -- 重新开始按钮悬停状态

-- 更新日志系统（变量已前移至主菜单系统区块前，确保 HandleMenuClick 可访问）

-- 虚拟控制
-- joystick_ 已在文件前面前向声明
local jumpButton_ = nil
local morphButton_ = nil  -- 形态切换按钮（变球）
local shootButton_ = nil
local missileButton_ = nil  -- 导弹切换按钮
local isMobile_ = false  -- 是否为移动平台

-- 游戏手柄支持（银河战士风格映射）
-- XBOX/PC 手柄布局：
-- - 左摇杆/十字键: 移动
-- - A (按钮0): 跳跃
-- - X (按钮2): 射击
-- - B (按钮1): 按住+射击发射导弹
-- - LT (轴4): 瞄准模式
-- - 右摇杆: 精确瞄准角度
local GAMEPAD = {
    BUTTON_A = 0,        -- 跳跃
    BUTTON_B = 1,        -- 按住+射击=导弹
    BUTTON_X = 2,        -- 射击
    BUTTON_Y = 3,        -- 备用
    BUTTON_LB = 4,       -- 左肩键
    BUTTON_RB = 5,       -- 右肩键
    AXIS_LEFT_X = 0,     -- 左摇杆 X
    AXIS_LEFT_Y = 1,     -- 左摇杆 Y
    AXIS_RIGHT_X = 2,    -- 右摇杆 X (SDL 默认)
    AXIS_RIGHT_Y = 3,    -- 右摇杆 Y (SDL 默认)
    AXIS_LT = 4,         -- 左扳机 (瞄准)
    AXIS_RT = 5,         -- 右扳机 (备用射击)
    DEADZONE = 0.2,      -- 摇杆死区
}

-- ====================================================================
-- 工具函数
-- ====================================================================

-- 物理坐标转屏幕坐标（取整避免瓦片缝隙）
local function WorldToScreen(wx, wy)
    return math.floor(wx - cameraX + 0.5), math.floor(wy - cameraY + 0.5)
end

-- 绘制像素块
local function DrawPixel(vg, x, y, r, g, b, size)
    size = size or 2
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(r, g, b, 255))
    nvgFill(vg)
end

-- 绘制发光效果
local function DrawGlow(vg, x, y, radius, r, g, b, alpha)
    local gradient = nvgRadialGradient(vg, x, y, 0, radius,
        nvgRGBA(r, g, b, alpha),
        nvgRGBA(r, g, b, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, radius)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)
end

-- ====================================================================
-- 能量罐 / 导弹罐 道具系统
-- ====================================================================

-- 道具尺寸：3/4 瓦片
POWERUP_ITEM_SIZE = TILE_SIZE * 3 / 4

-- 拾取提示状态
powerupPickupNotice = {
    active = false,
    timer = 0,
    duration = 2.0,
    title = "",
    desc = "",
    color = {255, 255, 255},
}

--- 在关卡中生成能量罐和导弹罐（各1个，随机可到达位置）
function SpawnPowerupItems()
    powerupItems = {}
    -- 画廊关卡不生成可拾取道具
    if IsGalleryStage() then
        print("[MetroidFusion] Gallery stage: no powerup items spawned")
        return
    end
    local itemSize = POWERUP_ITEM_SIZE
    local superItemSize = TILE_SIZE  -- 超级能量更大

    -- ========== 预收集所有合法位置 ==========
    local allValidPos = {}
    for ty = 3, currentLevelHeight - 2 do
        for tx = 3, currentLevelWidth - 2 do
            if level[ty] and level[ty][tx] == 0
               and level[ty + 1] and IsSolidTile(level[ty + 1][tx]) then
                table.insert(allValidPos, {tx = tx, ty = ty})
            end
        end
    end

    if #allValidPos == 0 then
        print("[Powerup] No valid positions found, skip spawning")
        return
    end

    -- ========== 按高度分为三个区域 ==========
    -- 上层: 顶部1/3, 中层: 中间1/3, 下层: 底部1/3（包含最下方地面）
    local zoneH = (currentLevelHeight - 4) / 3  -- 去掉边界后三等分
    local zoneTop = 3 + zoneH           -- 上层/中层分界
    local zoneMid = 3 + zoneH * 2       -- 中层/下层分界

    local zones = { {}, {}, {} }  -- 1=上层, 2=中层, 3=下层
    for _, pos in ipairs(allValidPos) do
        if pos.ty < zoneTop then
            table.insert(zones[1], pos)
        elseif pos.ty < zoneMid then
            table.insert(zones[2], pos)
        else
            table.insert(zones[3], pos)
        end
    end

    -- 打乱每个区域的候选位置
    for z = 1, 3 do
        for i = #zones[z], 2, -1 do
            local j = math.random(1, i)
            zones[z][i], zones[z][j] = zones[z][j], zones[z][i]
        end
    end

    print(string.format("[Powerup] Valid positions: %d (upper:%d mid:%d lower:%d)",
        #allValidPos, #zones[1], #zones[2], #zones[3]))

    -- ========== 从指定区域选取不冲突的位置 ==========
    local placed = {}
    local function PickFromZone(zoneIndex)
        local zone = zones[zoneIndex]
        for i, pos in ipairs(zone) do
            local tooClose = false
            for _, p in ipairs(placed) do
                local dx = pos.tx - p.tx
                local dy = pos.ty - p.ty
                if math.sqrt(dx * dx + dy * dy) < 5 then
                    tooClose = true
                    break
                end
            end
            if not tooClose then
                table.remove(zone, i)
                table.insert(placed, pos)
                return pos.tx, pos.ty
            end
        end
        return nil, nil
    end

    -- 从任意有候选的区域选取（兜底）
    local function PickFromAnyZone()
        local order = {1, 2, 3}
        for i = 3, 2, -1 do
            local j = math.random(1, i)
            order[i], order[j] = order[j], order[i]
        end
        for _, z in ipairs(order) do
            local tx, ty = PickFromZone(z)
            if tx then return tx, ty end
        end
        -- 最终兜底
        return math.floor(currentLevelWidth / 2), math.floor(currentLevelHeight * 0.4)
    end

    -- ========== 随机道具组合：2E+1M 或 2M+1E ==========
    local itemTypes
    if math.random() < 0.5 then
        itemTypes = {"energy", "energy", "missile"}
    else
        itemTypes = {"missile", "missile", "energy"}
    end

    -- ========== 分配到3个区域 ==========
    -- 随机打乱区域分配顺序
    local zoneOrder = {1, 2, 3}
    for i = 3, 2, -1 do
        local j = math.random(1, i)
        zoneOrder[i], zoneOrder[j] = zoneOrder[j], zoneOrder[i]
    end

    for i = 1, 3 do
        local zIdx = zoneOrder[i]
        local tx, ty = PickFromZone(zIdx)
        if not tx then
            tx, ty = PickFromAnyZone()
        end
        table.insert(powerupItems, {
            x = (tx - 1) * TILE_SIZE + (TILE_SIZE - itemSize) / 2,
            y = (ty - 1) * TILE_SIZE + (TILE_SIZE - itemSize) / 2,
            width = itemSize,
            height = itemSize,
            type = itemTypes[i],
            pulseTime = 0,
            collected = false,
        })
        print(string.format("[Powerup] %s tank at tile (%d,%d) zone %d",
            itemTypes[i], tx, ty, zIdx))
    end

    -- ========== 超级能量补给：1-11关 60%概率生成 ==========
    local currentStage = State.currentStage or 1
    if currentStage >= 1 and currentStage <= 11 and math.random() < 0.6 then
        local tx, ty = PickFromAnyZone()
        table.insert(powerupItems, {
            x = (tx - 1) * TILE_SIZE + (TILE_SIZE - superItemSize) / 2,
            y = (ty - 1) * TILE_SIZE + (TILE_SIZE - superItemSize) / 2,
            width = superItemSize,
            height = superItemSize,
            type = "super_energy",
            pulseTime = 0,
            collected = false,
        })
        print(string.format("[Powerup] SUPER Energy at tile (%d,%d)", tx, ty))
    end
end

--- 更新道具（碰撞拾取检测 + 暂停提示倒计时）
function UpdatePowerupItems(dt)
    -- 处理拾取提示倒计时（暂停期间仍需倒计时）
    if powerupPickupNotice.active then
        powerupPickupNotice.timer = powerupPickupNotice.timer + dt
        if powerupPickupNotice.timer >= powerupPickupNotice.duration then
            powerupPickupNotice.active = false
        end
        return  -- 提示激活期间跳过碰撞检测（游戏暂停）
    end

    for i = #powerupItems, 1, -1 do
        local item = powerupItems[i]
        if not item.collected then
            item.pulseTime = item.pulseTime + dt

            -- 碰撞检测：玩家触碰即拾取
            local hit = player.x < item.x + item.width
                    and player.x + player.width > item.x
                    and player.y < item.y + item.height
                    and player.y + player.height > item.y
            if hit then
                item.collected = true

                if item.type == "energy" then
                    player.maxEnergy = player.maxEnergy + 10
                    player.energy = math.min(player.energy + 10, player.maxEnergy)
                    PlaySound("powerup_energy", 1.0)
                    powerupPickupNotice.title = "能量扩充装置"
                    powerupPickupNotice.desc = "最大血量 + 10"
                    powerupPickupNotice.color = {80, 200, 255}
                    print("[Powerup] Energy Tank collected! maxEnergy: " .. player.maxEnergy)
                elseif item.type == "missile" then
                    player.maxMissiles = player.maxMissiles + 20
                    player.missiles = math.min(player.missiles + 20, player.maxMissiles)
                    PlaySound("powerup_missile", 1.0)
                    powerupPickupNotice.title = "导弹扩充装置"
                    powerupPickupNotice.desc = "导弹 + 20"
                    powerupPickupNotice.color = {255, 120, 50}
                    print("[Powerup] Missile Tank collected! maxMissiles: " .. player.maxMissiles)
                elseif item.type == "super_energy" then
                    player.maxEnergy = player.maxEnergy + 10
                    player.energy = player.maxEnergy  -- 恢复满血
                    PlaySound("powerup_energy", 1.0)
                    powerupPickupNotice.title = "超级能量补给"
                    powerupPickupNotice.desc = "最大血量 + 10，生命完全恢复"
                    powerupPickupNotice.color = {180, 60, 255}
                    print("[Powerup] SUPER Energy collected! maxEnergy: " .. player.maxEnergy .. ", fully healed")
                end

                -- 激活暂停提示
                powerupPickupNotice.active = true
                powerupPickupNotice.timer = 0

                -- 拾取粒子效果
                local cx = item.x + item.width / 2
                local cy = item.y + item.height / 2
                CreateParticles(cx, cy, powerupPickupNotice.color, 15)

                table.remove(powerupItems, i)
            end
        end
    end
end

--- 渲染道具（NanoVG）
function DrawPowerupItems(vg)
    for _, item in ipairs(powerupItems) do
        if not item.collected then
            local screenX, screenY = WorldToScreen(item.x + item.width / 2, item.y + item.height / 2)
            local pulse = math.sin(item.pulseTime * 4) * 0.15 + 1.0
            local halfSize = (item.width / 2) * pulse

            local r, g, b = 80, 200, 255  -- 默认能量：蓝色
            local label = "E"
            if item.type == "missile" then
                r, g, b = 255, 120, 50     -- 导弹：橙色
                label = "M"
            elseif item.type == "super_energy" then
                r, g, b = 180, 60, 255     -- 超级能量：紫色
                label = "E"
            end

            -- 外发光（超级能量更强烈）
            local isSuper = item.type == "super_energy"
            local glowMul = isSuper and 1.3 or 1.0
            DrawGlow(vg, screenX, screenY, halfSize * 3.5 * glowMul, r, g, b, isSuper and 60 or 40)
            DrawGlow(vg, screenX, screenY, halfSize * 2.2 * glowMul, r, g, b, isSuper and 120 or 80)

            -- 圆角矩形背景
            nvgBeginPath(vg)
            nvgRoundedRect(vg, screenX - halfSize, screenY - halfSize, halfSize * 2, halfSize * 2, isSuper and 6 or 4)
            nvgFillColor(vg, nvgRGBA(r, g, b, 200))
            nvgFill(vg)

            -- 边框（超级能量用金色边框）
            nvgBeginPath(vg)
            nvgRoundedRect(vg, screenX - halfSize, screenY - halfSize, halfSize * 2, halfSize * 2, isSuper and 6 or 4)
            if isSuper then
                nvgStrokeColor(vg, nvgRGBA(255, 220, 100, 255))
                nvgStrokeWidth(vg, 3)
            else
                nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 200))
                nvgStrokeWidth(vg, 2)
            end
            nvgStroke(vg)

            -- 字母 E / M
            nvgFontFace(vg, "sans")
            nvgFontSize(vg, halfSize * 1.5)
            nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
            nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
            nvgText(vg, screenX, screenY + 1, label)
        end
    end
end

--- 渲染拾取提示（全屏居中，半透明遮罩）
function DrawPowerupPickupNotice(vg, screenW, screenH)
    if not powerupPickupNotice.active then return end

    local t = powerupPickupNotice.timer
    local dur = powerupPickupNotice.duration
    local r, g, b = powerupPickupNotice.color[1], powerupPickupNotice.color[2], powerupPickupNotice.color[3]

    -- 淡入淡出: 前0.3秒淡入，后0.4秒淡出
    local alpha = 1.0
    if t < 0.3 then
        alpha = t / 0.3
    elseif t > dur - 0.4 then
        alpha = (dur - t) / 0.4
    end
    alpha = math.max(0, math.min(1, alpha))
    local a = math.floor(alpha * 255)

    -- 半透明暗色遮罩
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenW, screenH)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, math.floor(alpha * 120)))
    nvgFill(vg)

    -- 中央面板
    local panelW = 360
    local panelH = 100
    local px = (screenW - panelW) / 2
    local py = (screenH - panelH) / 2 - 10

    -- 面板背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, px, py, panelW, panelH, 10)
    nvgFillColor(vg, nvgRGBA(20, 25, 40, math.floor(alpha * 220)))
    nvgFill(vg)

    -- 面板边框（道具颜色）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, px, py, panelW, panelH, 10)
    nvgStrokeColor(vg, nvgRGBA(r, g, b, a))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 标题
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 28)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGBA(r, g, b, a))
    nvgText(vg, screenW / 2, py + 36, powerupPickupNotice.title)

    -- 效果描述
    nvgFontSize(vg, 20)
    nvgFillColor(vg, nvgRGBA(220, 230, 240, a))
    nvgText(vg, screenW / 2, py + 68, powerupPickupNotice.desc)
end

-- ====================================================================
-- 关卡生成
-- ====================================================================

function CreateLevel()
    -- 初始化空关卡
    level = {}
    for y = 1, LEVEL_HEIGHT do
        level[y] = {}
        for x = 1, LEVEL_WIDTH do
            level[y][x] = TILE_TYPES.AIR
        end
    end

    local T = TILE_TYPES

    -- ========== 边界墙壁（金属板） ==========
    for x = 1, LEVEL_WIDTH do
        level[1][x] = T.METAL
        level[2][x] = T.METAL
        level[LEVEL_HEIGHT][x] = T.STONE
        level[LEVEL_HEIGHT - 1][x] = T.STONE
    end
    for y = 1, LEVEL_HEIGHT do
        level[y][1] = T.METAL
        level[y][2] = T.METAL
        level[y][LEVEL_WIDTH] = T.METAL
        level[y][LEVEL_WIDTH - 1] = T.METAL
    end

    -- ========== 底层区域（主要使用石砖，更连续） ==========
    -- 扩大石砖覆盖范围，提高连续性
    for x = 3, LEVEL_WIDTH - 2 do
        level[LEVEL_HEIGHT - 3][x] = T.STONE
        level[LEVEL_HEIGHT - 2][x] = T.STONE
    end

    -- ========== 冰冻区域（缩小范围） ==========
    -- 只保留小块冰面
    for x = 40, 45 do
        level[LEVEL_HEIGHT - 3][x] = T.ICE
    end

    -- ========== 中层区域（以普通瓦片为主） ==========
    -- 左侧金属平台（加长）
    for x = 5, 18 do
        level[LEVEL_HEIGHT - 7][x] = T.METAL
    end

    -- 中间石砖平台（新增，连接左右）
    for x = 22, 35 do
        level[LEVEL_HEIGHT - 7][x] = T.STONE
    end

    -- 右侧金属平台（加长）
    for x = 40, 55 do
        level[LEVEL_HEIGHT - 7][x] = T.METAL
    end

    -- ========== 可破坏区域（缩小） ==========
    -- 裂纹砖块（减少数量）
    for x = 19, 20 do
        level[LEVEL_HEIGHT - 6][x] = T.CRACKED
    end

    -- 导弹专用砖块（保留少量）
    level[LEVEL_HEIGHT - 5][21] = T.MISSILE_ONLY

    -- ========== 熔岩区域（大幅缩小） ==========
    -- 只保留小块熔岩作为障碍
    for x = 36, 38 do
        level[LEVEL_HEIGHT - 8][x] = T.LAVA
    end

    -- ========== X感染有机区域（大幅缩小） ==========
    -- 只保留小块有机物
    for x = 48, 50 do
        level[LEVEL_HEIGHT - 6][x] = T.ORGANIC
    end

    -- ========== 上层区域（开放式平台，避免封闭） ==========
    -- 左侧金属走廊（留出大开口）
    for x = 5, 12 do
        level[LEVEL_HEIGHT - 11][x] = T.METAL
    end
    -- 跳过 x=13-19 留出通道
    for x = 20, 28 do
        level[LEVEL_HEIGHT - 11][x] = T.METAL
    end

    -- 中间石砖平台（留出开口）
    for x = 32, 40 do
        level[LEVEL_HEIGHT - 11][x] = T.STONE
    end

    -- 右侧金属平台（延伸至右侧墙面）
    for x = 48, LEVEL_WIDTH - 2 do
        level[LEVEL_HEIGHT - 11][x] = T.METAL
    end

    -- ========== 中高层连接平台（已删除，保持开放） ==========
    -- 删除了 LEVEL_HEIGHT - 9 层的所有平台，避免杂乱

    -- ========== 垂直结构（缩短高度，避免封闭） ==========
    -- 左侧金属墙（不延伸到上层）
    for y = LEVEL_HEIGHT - 8, LEVEL_HEIGHT - 4 do
        level[y][14] = T.METAL
        level[y][15] = T.METAL
    end

    -- 右侧金属墙（不延伸到上层）
    for y = LEVEL_HEIGHT - 8, LEVEL_HEIGHT - 4 do
        level[y][44] = T.METAL
        level[y][45] = T.METAL
    end

    -- ========== 装饰性墙壁细节 ==========
    -- 只保留左侧装饰，删除右侧突出的瓦片
    for y = 4, LEVEL_HEIGHT - 3, 3 do
        level[y][3] = T.STONE
        -- 删除右侧突出瓦片: level[y][LEVEL_WIDTH - 2] = T.STONE
    end

    -- 门
    table.insert(doors, {
        x = 50,
        tileY = LEVEL_HEIGHT - 4,
        height = 3,
        open = false,
        color = "green"
    })

    print("[MetroidFusion] Level created: " .. LEVEL_WIDTH .. "x" .. LEVEL_HEIGHT .. " with optimized terrain")

    -- 验证关卡可通行性并添加必要的辅助平台
    ValidateAndFixLevel()

    -- ========== 秘密出口放置 (Stage 1 only) ==========
    if State.currentStage == 1 then
        PlaceSecretExit()
    end
end

-- ====================================================================
-- 秘密出口放置
-- ====================================================================
function PlaceSecretExit()
    local T = TILE_TYPES

    -- 隐藏入口位置：在平台上方1格高度的右侧墙壁
    -- 平台在 LEVEL_HEIGHT - 11，上方1格为 LEVEL_HEIGHT - 12
    -- 最右侧墙壁在 LEVEL_WIDTH - 1 和 LEVEL_WIDTH - 2

    local exitY = LEVEL_HEIGHT - 12  -- 平台上方1格
    local exitX = LEVEL_WIDTH - 2    -- 最右侧墙体瓦片（紧贴边界墙壁）

    -- 将右侧墙壁的瓦片替换为隐藏可破坏瓦片
    -- 玩家可以从平台跳上来发现并破坏这个入口
    level[exitY][exitX] = T.HIDDEN_BREAKABLE
    level[exitY][exitX - 1] = T.HIDDEN_BREAKABLE  -- 增加入口宽度便于发现

    -- 在隐藏瓦片后方（边界墙壁内）放置秘密通道
    -- 通道连通至最右侧，形态球可以进入触发关卡切换
    level[exitY][LEVEL_WIDTH - 1] = T.SECRET_PASSAGE
    level[exitY][LEVEL_WIDTH] = T.SECRET_PASSAGE  -- 延伸至最右侧

    -- 记录秘密出口位置到 StageManager
    StageManager.secretExit = {
        hiddenTiles = {
            {x = exitX - 1, y = exitY},
            {x = exitX, y = exitY},
        },
        passageX = LEVEL_WIDTH - 1,
        passageY = exitY,
    }

    -- 初始化 Stage 1 状态
    State.currentStage = 1
    State.secretExitFound = false
    State.secretExitRevealed = false

    print(string.format("[MetroidFusion] Secret exit placed at wall (%d, %d), passage to right edge", exitX, exitY))
end

-- ====================================================================

-- ====================================================================
function SwitchToLevel(levelIndex)
    -- 验证关卡索引 (1-12)
    local totalStages = StageManager.TOTAL_STAGES or 12
    if levelIndex < 1 or levelIndex > totalStages then

        return
    end

    local stageName = StageManager.GetStageName(levelIndex)


    -- 更新当前关卡索引
    State.currentLevelIndex = levelIndex
    State.currentStage = levelIndex

    -- 重置游戏状态
    gameState = "playing"

    -- 清空实体
    enemies = {}
    projectiles = {}
    enemyProjectiles = {}
    bombs = {}
    xParasites = {}
    powerupItems = {}
    particles = {}

    -- 使用 StageManager 统一初始化关卡（StageManager内部处理特殊关卡尺寸）
    local retLevel, retW, retH = StageManager.InitStage(levelIndex, LEVEL_WIDTH, LEVEL_HEIGHT)
    level = retLevel
    currentLevelWidth = retW
    currentLevelHeight = retH

    -- 更新渲染风格（根据关卡配置）
    local stageConfig = Level.STAGES[levelIndex]
    local currentStyle = stageConfig and stageConfig.style or "training"
    TileRenderer.SetTileStyle(currentStyle)

    -- 根据风格重新初始化背景元素
    if currentStyle == "gallery" then
        BackgroundRenderer.InitBackgroundElements()  -- Stage 1 太空背景
        GalleryRenderer.InitGalleryElements(nvg_)
        -- 切换到画廊 BGM
        if State.bgmSource then State.bgmSource:Stop() end
        if State.bgmNode then State.bgmNode:Remove(); State.bgmNode = nil; State.bgmSource = nil end
        StartGalleryBGM()
        print("[MetroidFusion] Gallery background initialized")
    elseif currentStyle == "bio_lab" then
        BackgroundRenderer.InitBioLabBackgroundElements()
        print("[MetroidFusion] Bio Lab background initialized (space botanical garden)")
    else
        BackgroundRenderer.InitBackgroundElements()
    end

    -- 重置瓦片耐久度
    tileHealth = {}

    -- 重置玩家状态
    player.vx = 0
    player.vy = 0
    player.energy = player.maxEnergy
    player.missiles = player.maxMissiles
    player.health = player.maxHealth
    player.isAlive = true
    player.isMorphBall = false
    player.isCrouching = false
    player.width = 32
    player.height = player.normalHeight
    player.onGround = false
    player.invincible = 1.0  -- 短暂无敌

    -- 设置出生点（使用 StageManager 统一获取）
    local spawnPoint = StageManager.GetSpawnPoint(currentLevelWidth, currentLevelHeight)
    player.x = spawnPoint.x
    player.y = spawnPoint.y

    -- 重置积分
    player.score = 0
    bossWarningSystem.bossCount = 0
    bossWarningSystem.nextThreshold = 500
    bossWarningSystem.warningActive = false
    bossWarningSystem.activeBoss = nil

    -- 生成敌人
    SpawnEnemies()

    -- 生成能量罐/导弹罐道具
    SpawnPowerupItems()

    -- 初始化关底BOSS系统
    InitStageBossSystem()

    -- 重置路径提示
    pathHintIdleTimer = 0
    pathHintMaxX = 0
    State.showPathHint = false

    -- 初始化入场动画（确保相机跟随正常）
    InitEnterAnimation()

    -- 设置相机位置（如果不使用入场动画，则直接设置相机跟随玩家）
    cameraX = math.max(0, player.x - DESIGN_WIDTH / 2)
    cameraY = math.max(0, player.y - DESIGN_HEIGHT / 2)


end

-- ====================================================================
-- 关卡可达性验证与修复
-- ====================================================================

-- 是否是固体瓦片（前置声明，供关卡验证使用）
IsSolidTile = function(tile)
    local T = TILE_TYPES
    return tile == T.STONE or tile == T.BREAKABLE or tile == T.METAL or
           tile == T.ICE or tile == T.LAVA or tile == T.ORGANIC or
           tile == T.CRACKED or tile == T.MISSILE_ONLY or tile == T.HIDDEN_BREAKABLE or
           tile == T.REVEALED_BREAKABLE
end

-- 是否是秘密通道（仅形态球可通过）
local function IsSecretPassage(tile)
    return tile == TILE_TYPES.SECRET_PASSAGE
end

-- 获取瓦片坐标下方最近的地面Y坐标
local function GetGroundY(tileX)
    for tileY = 3, LEVEL_HEIGHT do
        if IsSolidTile(level[tileY][tileX]) then
            return tileY - 1  -- 返回地面上方的空气位置
        end
    end
    return LEVEL_HEIGHT - 1
end

-- 检查从一个平台是否可以到达另一个平台
local function CanReachPlatform(fromX, fromY, toX, toY)
    local dx = math.abs(toX - fromX)
    local dy = fromY - toY  -- 正值表示目标在上方

    -- 检查是否在跳跃范围内
    if dy > 0 then
        -- 需要向上跳跃
        if dy <= PLAYER_MAX_JUMP_HEIGHT and dx <= PLAYER_MAX_JUMP_DISTANCE then
            return true
        end
        -- 检查是否可以通过蹬墙跳到达
        -- 检查两个位置之间是否有墙壁可用于蹬墙跳
        local minX = math.min(fromX, toX)
        local maxX = math.max(fromX, toX)
        for x = minX, maxX do
            local hasWall = false
            for y = math.max(3, toY), fromY do
                if IsSolidTile(level[y][x]) then
                    hasWall = true
                    break
                end
            end
            if hasWall and dy <= PLAYER_WALL_CLIMB_HEIGHT then
                return true
            end
        end
    else
        -- 向下或平跳，只需检查水平距离
        if dx <= PLAYER_MAX_JUMP_DISTANCE + 2 then
            return true
        end
    end

    return false
end

-- 查找所有可站立的平台位置
local function FindAllPlatforms()
    local platforms = {}

    for x = 3, LEVEL_WIDTH - 2 do
        for y = 3, LEVEL_HEIGHT - 2 do
            -- 如果当前位置是空气，且下方是固体
            if not IsSolidTile(level[y][x]) and IsSolidTile(level[y + 1][x]) then
                -- 确保头顶有空间
                if not IsSolidTile(level[y - 1][x]) then
                    table.insert(platforms, {x = x, y = y})
                end
            end
        end
    end

    return platforms
end

-- 使用BFS验证从起点到所有平台的可达性
local function ValidateLevelReachability(startX, startY)
    local platforms = FindAllPlatforms()
    local reachable = {}
    local unreachable = {}

    -- BFS队列
    local queue = {{x = startX, y = startY}}
    local visited = {}
    visited[startX .. "," .. startY] = true
    reachable[startX .. "," .. startY] = true

    while #queue > 0 do
        local current = table.remove(queue, 1)

        -- 检查从当前位置可以到达哪些其他平台
        for _, platform in ipairs(platforms) do
            local key = platform.x .. "," .. platform.y
            if not visited[key] then
                if CanReachPlatform(current.x, current.y, platform.x, platform.y) then
                    visited[key] = true
                    reachable[key] = true
                    table.insert(queue, platform)
                end
            end
        end
    end

    -- 找出无法到达的平台
    for _, platform in ipairs(platforms) do
        local key = platform.x .. "," .. platform.y
        if not reachable[key] then
            table.insert(unreachable, platform)
        end
    end

    return unreachable
end

-- 添加辅助平台使区域可达
local function AddHelperPlatforms(unreachablePlatforms)
    local T = TILE_TYPES
    local addedPlatforms = 0

    for _, platform in ipairs(unreachablePlatforms) do
        -- 在无法到达的区域下方或附近添加踏脚石
        local helperAdded = false

        -- 策略1：在附近添加垂直墙壁用于蹬墙跳
        for offsetX = -3, 3 do
            local wx = platform.x + offsetX
            if wx >= 3 and wx <= LEVEL_WIDTH - 2 then
                -- 检查是否可以添加墙壁
                local canAddWall = true
                for wy = platform.y, math.min(platform.y + 4, LEVEL_HEIGHT - 2) do
                    if IsSolidTile(level[wy][wx]) then
                        canAddWall = false
                        break
                    end
                end

                if canAddWall and math.abs(offsetX) >= 2 then
                    -- 添加一小段墙壁
                    for wy = platform.y, math.min(platform.y + 3, LEVEL_HEIGHT - 2) do
                        level[wy][wx] = T.METAL
                    end
                    helperAdded = true
                    addedPlatforms = addedPlatforms + 1
                    print("[MetroidFusion] Added wall segment at x=" .. wx .. " for wall jump access")
                    break
                end
            end
        end

        -- 策略2：添加踏脚石平台
        if not helperAdded then
            local stepY = platform.y + math.floor(PLAYER_MAX_JUMP_HEIGHT)
            if stepY <= LEVEL_HEIGHT - 2 and stepY >= 3 then
                -- 在下方添加一个小平台
                for sx = platform.x - 1, platform.x + 1 do
                    if sx >= 3 and sx <= LEVEL_WIDTH - 2 then
                        if not IsSolidTile(level[stepY][sx]) then
                            level[stepY][sx] = T.METAL
                        end
                    end
                end
                addedPlatforms = addedPlatforms + 1
                print("[MetroidFusion] Added stepping stone at y=" .. stepY .. " near x=" .. platform.x)
            end
        end
    end

    return addedPlatforms
end

function ValidateAndFixLevel()
    -- 找到玩家起始位置（在起始区域找一个可站立点）
    local startTileX = math.floor(player.x / TILE_SIZE) + 1
    local startTileY = GetGroundY(startTileX)

    print("[MetroidFusion] Validating level reachability from (" .. startTileX .. ", " .. startTileY .. ")")

    -- 验证可达性
    local unreachable = ValidateLevelReachability(startTileX, startTileY)

    if #unreachable > 0 then
        print("[MetroidFusion] Found " .. #unreachable .. " unreachable platforms, adding helper structures...")
        local added = AddHelperPlatforms(unreachable)
        print("[MetroidFusion] Added " .. added .. " helper structures")

        -- 再次验证
        local stillUnreachable = ValidateLevelReachability(startTileX, startTileY)
        if #stillUnreachable > 0 then
            print("[MetroidFusion] Warning: " .. #stillUnreachable .. " platforms still unreachable after fixes")
        else
            print("[MetroidFusion] All platforms are now reachable!")
        end
    else
        print("[MetroidFusion] All platforms are reachable!")
    end
end

-- ====================================================================
-- 背景生成（银河战士风格）
-- ====================================================================

function CreateBackground()
    -- 使用 BackgroundRenderer 模块初始化背景元素
    BackgroundRenderer.InitBackgroundElements()
    print("[MetroidFusion] Background created via BackgroundRenderer module")
end

-- 创建一个敌人实例
function CreateEnemy(spawnPoint)
    local typeConfig = ENEMY_TYPES[spawnPoint.type]
    if not typeConfig then
        print("[MetroidFusion] Unknown enemy type: " .. tostring(spawnPoint.type))
        return nil
    end

    local enemy = {
        x = spawnPoint.x,
        y = spawnPoint.y,
        vx = typeConfig.speed * (math.random() > 0.5 and 1 or -1),
        vy = 0,
        width = typeConfig.width,
        height = typeConfig.height,
        health = typeConfig.health,
        maxHealth = typeConfig.health,
        type = spawnPoint.type,
        spawnIndex = spawnPoint.index,  -- 关联生成点索引
        animFrame = 0,
        animTime = 0,
        dead = false,
        deathPhase = nil,
        deathTimer = 0,
        flashTime = 0,

        -- 类型特定状态
        shootCooldown = typeConfig.shootCooldown or 0,
        shootTimer = 0,

        -- 冲锋者状态
        isCharging = false,
        chargeTimer = 0,
        chargeCooldown = 2.0,
        chargeDir = 1,

        -- 飞行者状态
        flyAngle = math.random() * math.pi * 2,
        flyPhase = math.random() * math.pi * 2,

        -- BOSS状态
        jumpTimer = 0,
        summonTimer = 0,
        shieldActive = false,
        shieldTimer = 0,
        shieldCooldownTimer = 0,
        phase = 1,  -- BOSS战阶段

        -- 跳砸怪状态
        stompState = "patrol",   -- patrol / approach / jump / stomp / recover / hunt_drop / hunt_jump
        stompCooldownTimer = 0,
        stompRecoverTimer = 0,
        isOnGround = false,
        platformHuntTimer = 0,   -- 跨平台追踪冷却

        -- 毛毛虫怪状态
        isRushing = false,
        rushTimer = 0,
        rushCooldownTimer = 0,
        rushDir = 1,
        wrigglePhase = math.random() * math.pi * 2,  -- 蠕动动画相位
        caterpillarHuntState = nil,  -- 跨平台追踪状态: nil / "drop" / "jump"
    }

    -- 地面型敌人生成时吸附到地面，防止卡入瓦片
    local groundTypes = {crawler=true, wobbler=true, charger=true, shooter=true, stomper=true, caterpillar=true}
    if groundTypes[enemy.type] then
        local centerX = enemy.x + enemy.width / 2
        local startTy = math.floor(enemy.y / TILE_SIZE) + 1
        -- 如果生成点在实心瓦片内，先向上找到空气层
        local tile = GetTile(centerX, enemy.y + enemy.height / 2)
        if IsSolidTile(tile) then
            for ty = startTy, 1, -1 do
                local checkY = (ty - 1) * TILE_SIZE + TILE_SIZE / 2
                if not IsSolidTile(GetTile(centerX, checkY)) then
                    enemy.y = (ty - 1) * TILE_SIZE
                    break
                end
            end
        end
        -- 向下扫描找到脚下第一个实心瓦片，贴地放置
        local footY = enemy.y + enemy.height
        local footTy = math.floor(footY / TILE_SIZE) + 1
        for ty = footTy, currentLevelHeight do
            local checkY = (ty - 1) * TILE_SIZE + TILE_SIZE / 2
            if IsSolidTile(GetTile(centerX, checkY)) then
                enemy.y = (ty - 1) * TILE_SIZE - enemy.height
                break
            end
        end
    end

    return enemy
end

-- 关卡敌人配置 (Stage 1-12，难度递增)
local STAGE_ENEMY_CONFIGS = {
    -- Stage 1: 训练基地 (2只爬行者 + 2只摇摆虫)
    [1] = {
        {x = 500, y = 350, type = "crawler"},
        {x = 800, y = 350, type = "wobbler"},
        {x = 1100, y = 350, type = "wobbler"},
        {x = 1200, y = 350, type = "crawler"},
    },
    -- Stage 2: 外围走廊 (2只爬行者 + 2只摇摆虫)
    [2] = {
        {x = 400, y = 350, type = "wobbler"},
        {x = 700, y = 350, type = "crawler"},
        {x = 1000, y = 350, type = "crawler"},
        {x = 1300, y = 350, type = "wobbler"},
    },
    -- Stage 3: 存储区域 (3只爬行者 + 1只飞行者 + 1只跳砸怪 + 1只毛毛虫)
    [3] = {
        {x = 400, y = 350, type = "crawler"},
        {x = 700, y = 350, type = "crawler"},
        {x = 1000, y = 350, type = "crawler"},
        {x = 600, y = 250, type = "flyer"},
        {x = 1300, y = 350, type = "stomper"},
        {x = 850, y = 350, type = "caterpillar"},
    },
    -- Stage 4: 通风管道 (2只爬行者 + 2只飞行者 + 1只跳砸怪 + 1只毛毛虫)
    [4] = {
        {x = 400, y = 350, type = "crawler"},
        {x = 900, y = 350, type = "crawler"},
        {x = 500, y = 250, type = "flyer"},
        {x = 800, y = 200, type = "flyer"},
        {x = 1200, y = 350, type = "stomper"},
        {x = 650, y = 350, type = "caterpillar"},
    },
    -- Stage 5: 实验区A (3只爬行者 + 2只飞行者 + 1只射击者 + 1只跳砸怪 + 1只毛毛虫)
    [5] = {
        {x = 400, y = 350, type = "crawler"},
        {x = 700, y = 350, type = "crawler"},
        {x = 1000, y = 350, type = "crawler"},
        {x = 500, y = 250, type = "flyer"},
        {x = 900, y = 200, type = "flyer"},
        {x = 750, y = 300, type = "shooter"},
        {x = 1200, y = 350, type = "stomper"},
        {x = 300, y = 350, type = "caterpillar"},
    },
    -- Stage 6: 深层通道 180×20 (毛毛虫和跳砸怪仅在最后激光L8前刷新各1只)
    [6] = {
        -- 前半段 x=300-1300 (引入区)
        {x = 400, y = 350, type = "crawler"},
        {x = 500, y = 250, type = "flyer"},
        {x = 600, y = 320, type = "shooter"},
        {x = 900, y = 200, type = "flyer"},
        {x = 1000, y = 350, type = "crawler"},
        {x = 1100, y = 300, type = "shooter"},
        -- 中段 x=1500-2800 (激光密集区，小怪点缀)
        {x = 1500, y = 350, type = "crawler"},
        {x = 1700, y = 250, type = "flyer"},
        {x = 1900, y = 350, type = "shooter"},
        {x = 2200, y = 350, type = "crawler"},
        {x = 2400, y = 200, type = "flyer"},
        {x = 2550, y = 320, type = "shooter"},
        {x = 2800, y = 350, type = "crawler"},
        -- 后半段 x=3000-4300 (难度递增)
        {x = 3000, y = 350, type = "shooter"},
        {x = 3150, y = 250, type = "flyer"},
        {x = 3450, y = 350, type = "crawler"},
        {x = 3600, y = 200, type = "flyer"},
        {x = 3750, y = 320, type = "shooter"},
        {x = 4050, y = 350, type = "crawler"},
        {x = 4300, y = 250, type = "flyer"},
        -- 终局区: 最后激光L8(tileX=160, ~4800px)前各刷1只毛毛虫+跳砸怪
        {x = 4500, y = 350, type = "shooter"},
        {x = 4650, y = 350, type = "crawler"},
        {x = 4700, y = 350, type = "caterpillar"},
        {x = 4750, y = 350, type = "stomper"},
        {x = 4950, y = 200, type = "flyer"},
        {x = 5050, y = 320, type = "shooter"},
        {x = 5250, y = 250, type = "flyer"},
        {x = 5400, y = 350, type = "crawler"},
    },
    -- Stage 7: 有机洞穴 (3只爬行者 + 2只飞行者 + 2只射击者 + 1只冲锋者 + 2只跳砸怪 + 1只毛毛虫)
    [7] = {
        {x = 400, y = 350, type = "crawler"},
        {x = 700, y = 350, type = "crawler"},
        {x = 1000, y = 350, type = "crawler"},
        {x = 500, y = 250, type = "flyer"},
        {x = 900, y = 200, type = "flyer"},
        {x = 600, y = 320, type = "shooter"},
        {x = 1100, y = 300, type = "shooter"},
        {x = 800, y = 380, type = "charger"},
        {x = 350, y = 350, type = "stomper"},
        {x = 1250, y = 350, type = "stomper"},
        {x = 550, y = 350, type = "caterpillar"},
    },
    -- Stage 8: 战斗竞技场 6层 (5爬行+2摇摆+3飞行+3射击+3冲锋+3跳砸+3毛毛虫+1竞技场Boss = 23)
    [8] = {
        -- Ground (Y=37, surface~1120px): crawler×2, wobbler×2, stomper×1
        {x = 160, y = 1120, type = "crawler"},
        {x = 850, y = 1120, type = "crawler"},
        {x = 270, y = 1120, type = "wobbler"},
        {x = 950, y = 1120, type = "wobbler"},
        {x = 800, y = 1120, type = "stomper"},
        -- L1 (Y=33, surface~992px): crawler×1, charger×1, caterpillar×1
        {x = 480, y = 992, type = "crawler"},
        {x = 1200, y = 992, type = "charger"},
        {x = 1300, y = 992, type = "caterpillar"},
        -- L2 (Y=29, surface~864px): crawler×1, stomper×1, flyer×1
        {x = 200, y = 864, type = "crawler"},
        {x = 850, y = 864, type = "stomper"},
        {x = 600, y = 800, type = "flyer"},
        -- L3 (Y=25, surface~736px): shooter×1, charger×1, caterpillar×1
        {x = 550, y = 736, type = "shooter"},
        {x = 1250, y = 736, type = "charger"},
        {x = 500, y = 736, type = "caterpillar"},
        -- L4 (Y=21, surface~608px): crawler×1, shooter×1, stomper×1, flyer×1
        {x = 200, y = 608, type = "crawler"},
        {x = 900, y = 608, type = "shooter"},
        {x = 300, y = 608, type = "stomper"},
        {x = 700, y = 540, type = "flyer"},
        -- L5 (Y=17, surface~480px): shooter×1, charger×1, flyer×1, caterpillar×1
        {x = 550, y = 480, type = "shooter"},
        {x = 1300, y = 480, type = "charger"},
        {x = 1100, y = 420, type = "flyer"},
        {x = 500, y = 480, type = "caterpillar"},
        -- 竞技场 Boss（初始位置在玩家视野附近，AI会自行闪现）
        {x = 900, y = 700, type = "arena_boss"},
    },
    -- Stage 9: 高安区域 (4只爬行者 + 3只飞行者 + 2只射击者 + 2只冲锋者 + mini_boss + 2只跳砸怪 + 2只毛毛虫)
    [9] = {
        {x = 350, y = 350, type = "crawler"},
        {x = 600, y = 350, type = "crawler"},
        {x = 900, y = 350, type = "crawler"},
        {x = 1150, y = 350, type = "crawler"},
        {x = 400, y = 250, type = "flyer"},
        {x = 750, y = 200, type = "flyer"},
        {x = 1100, y = 220, type = "flyer"},
        {x = 500, y = 320, type = "shooter"},
        {x = 1000, y = 300, type = "shooter"},
        {x = 650, y = 380, type = "charger"},
        {x = 1050, y = 380, type = "charger"},
        {x = 800, y = 280, type = "mini_boss"},
        {x = 300, y = 350, type = "stomper"},
        {x = 1250, y = 350, type = "stomper"},
        {x = 450, y = 350, type = "caterpillar"},
        {x = 950, y = 350, type = "caterpillar"},
    },
    -- Stage 10: 核心地带 (5只爬行者 + 3只飞行者 + 3只射击者 + 2只冲锋者 + 2个mini_boss + 2只跳砸怪 + 2只毛毛虫)
    [10] = {
        {x = 300, y = 350, type = "crawler"},
        {x = 550, y = 350, type = "crawler"},
        {x = 800, y = 350, type = "crawler"},
        {x = 1050, y = 350, type = "crawler"},
        {x = 1300, y = 350, type = "crawler"},
        {x = 400, y = 250, type = "flyer"},
        {x = 700, y = 200, type = "flyer"},
        {x = 1100, y = 220, type = "flyer"},
        {x = 450, y = 320, type = "shooter"},
        {x = 850, y = 300, type = "shooter"},
        {x = 1200, y = 310, type = "shooter"},
        {x = 600, y = 380, type = "charger"},
        {x = 1000, y = 380, type = "charger"},
        {x = 500, y = 280, type = "mini_boss"},
        {x = 1100, y = 280, type = "mini_boss"},
        {x = 350, y = 350, type = "stomper"},
        {x = 1400, y = 350, type = "stomper"},
        {x = 650, y = 350, type = "caterpillar"},
        {x = 1150, y = 350, type = "caterpillar"},
    },
    -- Stage 11: 太空站 (完整怪物配置 + BOSS + 2只跳砸怪 + 2只毛毛虫)
    [11] = {
        {x = 400, y = 300, type = "crawler"},
        {x = 700, y = 400, type = "crawler"},
        {x = 1000, y = 350, type = "crawler"},
        {x = 500, y = 250, type = "flyer"},
        {x = 900, y = 200, type = "flyer"},
        {x = 600, y = 350, type = "shooter"},
        {x = 1100, y = 300, type = "shooter"},
        {x = 800, y = 400, type = "charger"},
        {x = 1200, y = 350, type = "charger"},
        {x = 1400, y = 280, type = "boss_giant"},
        {x = 1600, y = 250, type = "boss_core"},
        {x = 350, y = 350, type = "stomper"},
        {x = 1300, y = 380, type = "stomper"},
        {x = 550, y = 380, type = "caterpillar"},
        {x = 950, y = 380, type = "caterpillar"},
    },
    -- Stage 12: 生物实验室 (全新怪物 + 多BOSS + 2只跳砸怪 + 2只毛毛虫)
    [12] = {
        {x = 350, y = 320, type = "mutant_slime"},
        {x = 650, y = 380, type = "mutant_slime"},
        {x = 1050, y = 300, type = "mutant_slime"},
        {x = 450, y = 200, type = "bio_spider"},
        {x = 850, y = 180, type = "bio_spider"},
        {x = 1250, y = 220, type = "bio_spider"},
        {x = 550, y = 350, type = "toxic_spitter"},
        {x = 950, y = 320, type = "toxic_spitter"},
        {x = 750, y = 400, type = "parasite_swarm"},
        {x = 1150, y = 380, type = "parasite_swarm"},
        {x = 1350, y = 300, type = "experiment_x"},
        {x = 1500, y = 250, type = "boss_nightmare"},
        {x = 1700, y = 280, type = "boss_sax"},
        {x = 1900, y = 200, type = "boss_omega"},
        {x = 400, y = 350, type = "stomper"},
        {x = 1600, y = 350, type = "stomper"},
        {x = 800, y = 350, type = "caterpillar"},
        {x = 1400, y = 350, type = "caterpillar"},
    },
}

function SpawnEnemies()
    enemies = {}
    enemySpawnPoints = {}

    -- 画廊关卡不生成敌人
    if IsGalleryStage() then
        print("[MetroidFusion] Gallery stage: no enemies spawned")
        return
    end

    -- 根据当前关卡选择敌人配置
    local currentStage = State.currentStage or 1

    -- 直接使用对应关卡的敌人配置
    local spawnConfigs = STAGE_ENEMY_CONFIGS[currentStage] or STAGE_ENEMY_CONFIGS[1]

    -- S8 竞技场：stomper 和 caterpillar 全部生成，不做精英限制
    local isArenaStage = (currentStage == 8)
    local eliteType = math.random() < 0.5 and "stomper" or "caterpillar"
    if isArenaStage then
        print(string.format("[MetroidFusion] Spawning enemies for Stage %d (ARENA - all elites spawn)", currentStage))
    else
        print(string.format("[MetroidFusion] Spawning enemies for Stage %d (elite type: %s)", currentStage, eliteType))
    end

    -- 初始化生成点并生成敌人
    local eliteSpawned = false  -- 精英怪（stomper/caterpillar）只生成1个（非竞技场）
    for i, config in ipairs(spawnConfigs) do
        -- 非竞技场关：将所有 stomper/caterpillar 统一替换为本关随机选中的那种
        local spawnType = config.type
        if not isArenaStage and (spawnType == "stomper" or spawnType == "caterpillar") then
            spawnType = eliteType
        end

        local isElite = (spawnType == "stomper" or spawnType == "caterpillar") and not isArenaStage
        local spawnPoint = {
            x = config.x,
            y = config.y,
            type = spawnType,
            index = i,
            active = not isElite or not eliteSpawned,  -- 精英怪只激活第一个（竞技场除外）
            respawnTimer = 0,    -- 刷新计时器
        }
        table.insert(enemySpawnPoints, spawnPoint)

        -- 创建敌人（非竞技场精英怪只生成第一个，其余spawnPoint休眠）
        if isElite and eliteSpawned then
            spawnPoint.active = false
            spawnPoint.killed = false  -- 未被击杀，不会自动刷新
        else
            local enemy = CreateEnemy(spawnPoint)
            if enemy then
                table.insert(enemies, enemy)
                if isElite then
                    eliteSpawned = true
                end
            end
        end
    end

    local bossCount = 0
    local normalCount = 0
    for _, sp in ipairs(enemySpawnPoints) do
        local typeConfig = ENEMY_TYPES[sp.type]
        if typeConfig and typeConfig.isBoss then
            bossCount = bossCount + 1
        else
            normalCount = normalCount + 1
        end
    end

    print("[MetroidFusion] Spawned " .. #enemies .. " enemies (" .. normalCount .. " normal, " .. bossCount .. " bosses)")
end

-- 检查场上是否有指定类型的精英怪存活
local function IsEliteAlive(eliteType)
    for _, enemy in ipairs(enemies) do
        if enemy.type == eliteType and not enemy.dead then
            return true
        end
    end
    return false
end

-- 更新敌人刷新系统
function UpdateEnemyRespawn(dt)
    for _, spawnPoint in ipairs(enemySpawnPoints) do
        if not spawnPoint.active then
            local typeConfig = ENEMY_TYPES[spawnPoint.type]
            local isBoss = typeConfig and typeConfig.isBoss
            local isElite = spawnPoint.type == "stomper" or spawnPoint.type == "caterpillar"

            -- 精英怪规则：
            -- 1. 必须有 killed 标记（说明之前的那个被击杀了）
            -- 2. 场上不能有同类型的精英怪存活（全局唯一）
            if isElite then
                if not spawnPoint.killed then
                    goto continue
                end
                if IsEliteAlive(spawnPoint.type) then
                    goto continue  -- 场上已有同类存活，暂不刷新
                end
            end

            -- 敌人已死亡，更新刷新计时器
            spawnPoint.respawnTimer = spawnPoint.respawnTimer + dt

            -- stomper/caterpillar 固定 10 秒刷新
            local respawnTime = isElite and 10 or GetDynamicRespawnTime(isBoss)

            -- BOSS 和普通敌人都会刷新，但时间不同
            if spawnPoint.respawnTimer >= respawnTime then
                spawnPoint.respawnTimer = 0
                spawnPoint.active = true
                spawnPoint.killed = false  -- 重置击杀标记

                local enemy = CreateEnemy(spawnPoint)
                if enemy then
                    table.insert(enemies, enemy)
                    -- 刷新特效（BOSS用红色，普通敌人用黄色）
                    local particleColor = isBoss and COLORS.GLOW_RED or COLORS.X_YELLOW
                    CreateParticles(spawnPoint.x + 14, spawnPoint.y + 14, particleColor, isBoss and 20 or 10)

                    if isBoss then
                        print(string.format("[MetroidFusion] BOSS respawned: %s (score: %d, time: %.1fs)",
                            spawnPoint.type, player.score, respawnTime))
                    else
                        print(string.format("[MetroidFusion] Enemy respawned: %s (time: %.1fs)",
                            spawnPoint.type, respawnTime))
                    end
                end
            end

            ::continue::
        end
    end
end

-- ====================================================================
-- 碰撞检测
-- ====================================================================

-- 获取瓦片
GetTile = function(x, y)
    local tileX = math.floor(x / TILE_SIZE) + 1
    local tileY = math.floor(y / TILE_SIZE) + 1

    if tileX < 1 or tileX > currentLevelWidth or tileY < 1 or tileY > currentLevelHeight then
        return 1  -- 边界外视为实心
    end

    return level[tileY][tileX]
end

-- 设置瓦片
local function SetTile(x, y, value)
    local tileX = math.floor(x / TILE_SIZE) + 1
    local tileY = math.floor(y / TILE_SIZE) + 1

    if tileX >= 1 and tileX <= currentLevelWidth and tileY >= 1 and tileY <= currentLevelHeight then
        level[tileY][tileX] = value
    end
end

-- 是否是尖刺
local function IsSpikeTile(tile)
    return tile == TILE_TYPES.SPIKE_UP or tile == TILE_TYPES.SPIKE_DOWN
end

-- 是否是危险瓦片（熔岩等）
local function IsDangerousTile(tile)
    return tile == TILE_TYPES.LAVA
end

-- 矩形碰撞检测
local function CheckRectCollision(x1, y1, w1, h1, x2, y2, w2, h2)
    return x1 < x2 + w2 and
           x1 + w1 > x2 and
           y1 < y2 + h2 and
           y1 + h1 > y2
end

-- 玩家与地形碰撞
local function CheckPlayerCollision()
    local wasOnGround = player.onGround
    player.onGround = false
    player.onWall = false
    player.wallSide = 0

    -- 检查四角
    local left = player.x
    local right = player.x + player.width
    local top = player.y
    local bottom = player.y + player.height

    -- 检查脚底（地面检测）
    local footLeft = GetTile(left + 2, bottom + 1)
    local footRight = GetTile(right - 2, bottom + 1)

    if IsSolidTile(footLeft) or IsSolidTile(footRight) then
        -- 找到地面，吸附
        local groundY = math.floor((bottom + 1) / TILE_SIZE) * TILE_SIZE
        if player.vy >= 0 then
            -- 落地音效（只在从空中落下时播放）
            if not player.onGround and player.vy > 100 then
                PlaySound("land", 0.6, 0.9 + math.random() * 0.2)
            end
            player.y = groundY - player.height
            player.vy = 0
            player.onGround = true
        end
    end

    -- 头顶碰撞
    local headLeft = GetTile(left + 2, top - 1)
    local headRight = GetTile(right - 2, top - 1)

    if IsSolidTile(headLeft) or IsSolidTile(headRight) then
        if player.vy < 0 then
            local ceilingY = math.floor(top / TILE_SIZE) * TILE_SIZE + TILE_SIZE
            player.y = ceilingY
            player.vy = 0
        end
    end

    -- 左侧墙壁碰撞
    local wallLeftTop = GetTile(left - 1, top + 5)
    local wallLeftMid = GetTile(left - 1, top + player.height / 2)
    local wallLeftBot = GetTile(left - 1, bottom - 5)

    if IsSolidTile(wallLeftTop) or IsSolidTile(wallLeftMid) or IsSolidTile(wallLeftBot) then
        local wallX = math.floor(left / TILE_SIZE) * TILE_SIZE + TILE_SIZE
        player.x = wallX
        if player.vx < 0 then
            player.vx = 0
        end
        -- 蹬墙跳检测（只要空中碰到墙就触发，无论上升还是下落）
        if not player.onGround then
            player.onWall = true
            player.wallSide = -1
        end
    end

    -- 右侧墙壁碰撞
    local wallRightTop = GetTile(right + 1, top + 5)
    local wallRightMid = GetTile(right + 1, top + player.height / 2)
    local wallRightBot = GetTile(right + 1, bottom - 5)

    if IsSolidTile(wallRightTop) or IsSolidTile(wallRightMid) or IsSolidTile(wallRightBot) then
        local wallX = math.floor(right / TILE_SIZE) * TILE_SIZE - player.width
        player.x = wallX
        if player.vx > 0 then
            player.vx = 0
        end
        -- 蹬墙跳检测（只要空中碰到墙就触发，无论上升还是下落）
        if not player.onGround then
            player.onWall = true
            player.wallSide = 1
        end
    end

    -- 尖刺伤害检测（XY轴翻转开启时无敌）
    -- 防御性检查：确保 player 属性存在
    local spikeInvincible = player.invincible or 0
    if spikeInvincible <= 0 then
        local centerX = (player.x or 0) + (player.width or 0) / 2
        local footY = (player.y or 0) + (player.height or 0)
        local headY = player.y or 0

        -- 检查脚下尖刺
        local footTile = GetTile(centerX, footY + 2)
        if footTile == TILE_TYPES.SPIKE_UP then
            local currentEnergy = player.energy or 0
            player.energy = currentEnergy - 20
            player.invincible = 1.5
            player.vy = -300
            CreateParticles(centerX, footY, COLORS.GLOW_RED, 10)
            PlaySound("spike_damage", 0.9)
            if player.energy <= 0 then
                PlaySound("player_death", 1.0)
                HandleGameOver()
            end
        end

        -- 检查头顶尖刺
        local headTile = GetTile(centerX, headY - 2)
        if headTile == TILE_TYPES.SPIKE_DOWN then
            local currentEnergy = player.energy or 0
            player.energy = currentEnergy - 20
            player.invincible = 1.5
            player.vy = 200
            CreateParticles(centerX, headY, COLORS.GLOW_RED, 10)
            PlaySound("spike_damage", 0.9)
            if player.energy <= 0 then
                PlaySound("player_death", 1.0)
                HandleGameOver()
            end
        end
    end
end

-- ====================================================================
-- 银河战士风格边缘检测（Ledge Detection）
-- ====================================================================

-- 前向声明 inputState（完整定义在后面的输入处理部分）
local inputState = {
    left = false,
    right = false,
    up = false,
    down = false,
    prevDown = false,         -- 上一帧的下键状态（用于边沿检测）
    downPressed = false,      -- 下键按下瞬间（用于双击检测）
    prevVirtualDown = false,  -- 虚拟摇杆上一帧下键状态
    jump = false,
    jumpPressed = false,
    shoot = false,
    shootPressed = false,
    switchWeapon = false,
    switchWeaponPressed = false,
    aim = false,
}

-- 检测玩家前方是否有可抓取的边缘
-- 返回: { found = bool, x = number, y = number, side = number }
local function DetectLedge()
    if not LEDGE_GRAB_ENABLED then
        return { found = false }
    end

    -- 扩大触发窗口：下落时 或 接近跳跃顶点时（vy > -80 即将转为下落）都可触发
    if player.vy < -80 then
        return { found = false }
    end

    -- 已经在墙上滑行时不检测（避免冲突）
    if player.onWall then
        return { found = false }
    end

    -- 在两个水平检测距离上扫描（近距离和远距离），提高吸附率
    local detectDistances = { LEDGE_DETECT_DISTANCE, LEDGE_DETECT_DISTANCE * 0.5 }

    for _, dist in ipairs(detectDistances) do
        local checkX = player.x + (player.facing > 0 and player.width + dist or -dist)

        -- 多采样垂直扫描：从头顶到腰部，每 6 像素一个检测点
        local sampleTop = player.y
        local sampleBottom = player.y + player.height * 0.5
        local sampleStep = 6

        for sampleY = sampleTop, sampleBottom, sampleStep do
            -- 检测点1: 当前高度（应该是空的 = 手部位置）
            local handTile = GetTile(checkX, sampleY)
            local handClear = not IsSolidTile(handTile)

            -- 检测点2: 下方一格（应该是实心 = 平台表面）
            local belowTile = GetTile(checkX, sampleY + TILE_SIZE)
            local belowSolid = IsSolidTile(belowTile)

            if handClear and belowSolid then
                -- 检测点3: 头顶上方也需要有空间（至少1格空）
                local aboveTile = GetTile(checkX, sampleY - TILE_SIZE)
                local aboveClear = not IsSolidTile(aboveTile)

                if aboveClear then
                    -- 计算边缘精确位置
                    local tileX = math.floor(checkX / TILE_SIZE)
                    local tileY = math.floor((sampleY + TILE_SIZE) / TILE_SIZE)

                    -- 边缘Y坐标 = 实心瓦片的顶部
                    local edgeY = tileY * TILE_SIZE
                    -- 边缘X坐标 = 瓦片边缘
                    local edgeX = player.facing > 0 and (tileX * TILE_SIZE) or ((tileX + 1) * TILE_SIZE)

                    -- 扩大手部匹配范围：玩家手部（头部下方10px）到边缘距离在合理范围内
                    local handY = player.y + 10
                    if handY < edgeY + 20 and handY > edgeY - 20 then
                        return {
                            found = true,
                            x = edgeX,
                            y = edgeY,
                            side = player.facing
                        }
                    end
                end
            end
        end
    end

    return { found = false }
end

-- 执行边缘抓取
local function GrabLedge(ledge)
    player.isLedgeGrabbing = true
    player.isLedgeClimbing = false
    player.ledgeX = ledge.x
    player.ledgeY = ledge.y
    player.ledgeSide = ledge.side
    player.ledgeClimbProgress = 0
    PlaySound("ledge_grab", 0.7)

    -- 停止所有运动
    player.vx = 0
    player.vy = 0

    -- 调整玩家位置到边缘
    player.x = ledge.x - (ledge.side > 0 and player.width + 2 or -2)
    player.y = ledge.y - LEDGE_HANG_OFFSET_Y

    -- 重置其他状态
    player.isSpinJumping = false
    player.onWall = false
    player.onGround = false

    player.lastAction = "Ledge Grab!"
    CreateParticles(player.x + player.width/2, player.y, COLORS.GLOW_GREEN, 5)

    print("[MetroidFusion] Ledge grabbed at (" .. ledge.x .. ", " .. ledge.y .. ")")
end

-- 更新边缘攀爬状态
local function UpdateLedgeGrab(dt)
    if not player.isLedgeGrabbing and not player.isLedgeClimbing then
        return
    end

    if player.isLedgeClimbing then
        -- 正在翻上边缘
        player.ledgeClimbProgress = player.ledgeClimbProgress + dt * 4  -- 0.25秒完成

        if player.ledgeClimbProgress >= 1 then
            -- 翻上完成
            player.isLedgeClimbing = false
            player.isLedgeGrabbing = false
            player.x = player.ledgeX + (player.ledgeSide > 0 and 2 or -player.width - 2)
            player.y = player.ledgeY - player.height
            player.onGround = true
            player.state = "idle"
            player.lastAction = "Climbed Up!"
            CreateParticles(player.x + player.width/2, player.y + player.height, COLORS.GLOW_BLUE, 8)
        else
            -- 插值位置（从悬挂位置到站立位置）
            local startX = player.ledgeX - (player.ledgeSide > 0 and player.width + 2 or -2)
            local startY = player.ledgeY - LEDGE_HANG_OFFSET_Y
            local endX = player.ledgeX + (player.ledgeSide > 0 and 2 or -player.width - 2)
            local endY = player.ledgeY - player.height

            -- 使用缓动函数
            local t = player.ledgeClimbProgress
            local easeT = t * t * (3 - 2 * t)  -- smoothstep

            player.x = startX + (endX - startX) * easeT
            player.y = startY + (endY - startY) * easeT
        end
        return
    end

    -- 正在悬挂边缘
    -- 保持位置
    player.x = player.ledgeX - (player.ledgeSide > 0 and player.width + 2 or -2)
    player.y = player.ledgeY - LEDGE_HANG_OFFSET_Y
    player.vx = 0
    player.vy = 0

    -- 输入处理
    if inputState.up or inputState.jumpPressed then
        -- 翻上边缘
        player.isLedgeClimbing = true
        player.ledgeClimbProgress = 0
        inputState.jumpPressed = false
        player.lastAction = "Climbing..."
    elseif inputState.down then
        -- 放开边缘，下落
        player.isLedgeGrabbing = false
        player.vy = 50
        player.lastAction = "Released"
        CreateParticles(player.x + player.width/2, player.y + player.height, COLORS.GLOW_BLUE, 3)
    elseif inputState.jumpPressed then
        -- 跳离边缘
        player.isLedgeGrabbing = false
        player.vy = -PLAYER_JUMP_SPEED * 0.8
        player.vx = -player.ledgeSide * PLAYER_SPEED * 0.5
        player.facing = -player.ledgeSide
        player.isSpinJumping = true
        inputState.jumpPressed = false
        player.lastAction = "Jump Off Ledge!"
        CreateParticles(player.x + player.width/2, player.y, COLORS.GLOW_GREEN, 8)
        PlaySound("jump", 0.8)
    end
end

-- ====================================================================
-- 输入处理
-- ====================================================================

-- inputState 已在前面定义（边缘检测函数需要访问）

-- 手柄上一帧按钮状态（用于检测按下瞬间）
local prevGamepadButtons = {}

function HandleKeyDown(eventType, eventData)
    local key = eventData["Key"]:GetInt()

    -- 商店系统优先处理输入
    if State.buffShopOpen then
        if ShopManager.HandleInput(player, key) then
            return  -- 商店消费了输入
        end
    end

    -- ESC 键：优先关闭打开的窗口，否则退出游戏
    if key == KEY_ESCAPE then
        if menuLeaderboardVisible then
            menuLeaderboardVisible = false
        elseif changelogVisible then
            changelogVisible = false
        else
            engine:Exit()
        end
        return
    end

    -- B 键：打开/关闭商店（第12关无商店）
    if key == KEY_B and State.currentStage ~= 12 then
        ShopManager.ToggleBuffShop(player)
        return
    end
    -- 其他输入（方向、跳跃、射击）在 HandleUpdate 中使用 GetKeyDown 持续检测
end

function HandleKeyUp(eventType, eventData)
    -- 大部分输入状态在每帧开始时重置，通过 GetKeyDown 持续检测
    -- 这个函数保留以备将来扩展
end

-- 处理鼠标点击（用于手柄调试按钮和更新日志按钮）
function HandleMouseClick(eventType, eventData)
    local button = eventData["Button"]:GetInt()
    if button ~= MOUSEB_LEFT then
        return
    end

    -- 获取物理坐标并转换为设计坐标
    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local mx, my = PhysicalToDesign(physicalX, physicalY)

    -- 菜单状态点击处理
    if gameState == "menu" then
        if HandleMenuClick(mx, my) then
            return
        end
        return  -- 菜单状态下不处理其他点击
    end

    -- 致谢名单点击处理
    if CreditsRenderer.IsActive() then
        CreditsRenderer.HandleClick(mx, my)
        return  -- 致谢期间只处理致谢按钮点击
    end

    -- 游戏结束状态点击处理
    if gameState == "gameover" then
        -- 重新开始按钮点击
        if restartButtonRect then
            local r = restartButtonRect
            if mx >= r.x and mx <= r.x + r.w and my >= r.y and my <= r.y + r.h then
                RestartGame()
                return
            end
        end
        return  -- gameover 状态下只处理重新开始按钮
    end

    -- 更新日志窗口优先处理点击
    if HandleChangelogClick(mx, my) then
        return
    end

    -- 商店界面点击处理
    if State.buffShopOpen then
        if ShopManager.HandleMouseClick(player, mx, my, SCREEN_WIDTH, SCREEN_HEIGHT) then
            return
        end
    end

    -- 商店按钮点击（第12关无商店）
    if State.currentStage ~= 12 and GameUI.IsShopButtonHovered(mx, my) then
        ShopManager.ToggleBuffShop(player)
        return
    end

    -- 声音开关按钮点击
    if GameUI.IsSoundButtonHovered(mx, my) then
        local isMuted = GameUI.ToggleMute()
        -- 更新全局静音状态
        if State.bgmSource then
            State.bgmSource.gain = isMuted and 0 or 0.3
        end
        if State.galleryBgmSource then
            State.galleryBgmSource.gain = isMuted and 0 or 0.3
        end
        print("[Audio] Sound " .. (isMuted and "muted" or "unmuted"))
        return
    end

        -- 检查更新日志按钮点击
        local btnW = 100
        local btnH = 32
        local btnX = SCREEN_WIDTH - btnW - 10 - menuRightOffset
        local changelogBtnY = 60
        if mx >= btnX and mx <= btnX + btnW and my >= changelogBtnY and my <= changelogBtnY + btnH then
            changelogVisible = not changelogVisible
            if changelogVisible then
                changelogScrollY = 0
            end
            print("[MetroidFusion] Changelog " .. (changelogVisible and "opened" or "closed"))
            return
        end
end

-- 处理鼠标滚轮（用于更新日志窗口滚动）
function HandleMouseWheel(eventType, eventData)
    local wheel = eventData["Wheel"]:GetInt()
    if wheel ~= 0 then
        HandleChangelogScroll(-wheel)  -- 负号使滚动方向符合直觉
    end
end

-- 处理游戏手柄输入
function UpdateGamepadInput()
    local numJoysticks = input:GetNumJoysticks()
    if numJoysticks == 0 then
        return
    end

    -- 获取第一个手柄
    local joystick = input:GetJoystickByIndex(0)
    if joystick == nil then
        return
    end

    -- 初始化上一帧状态表
    if prevGamepadButtons[0] == nil then
        prevGamepadButtons[0] = {}
    end
    local prevButtons = prevGamepadButtons[0]

    -- 读取左摇杆/十字键 - 移动
    local axisX = 0
    local axisY = 0

    if joystick:GetNumAxes() >= 2 then
        axisX = joystick:GetAxisPosition(GAMEPAD.AXIS_LEFT_X)
        axisY = joystick:GetAxisPosition(GAMEPAD.AXIS_LEFT_Y)
    end

    -- 也检查十字键 (HAT)
    if joystick:GetNumHats() > 0 then
        local hat = joystick:GetHatPosition(0)
        -- HAT_LEFT = 8, HAT_RIGHT = 2, HAT_UP = 1, HAT_DOWN = 4
        if (hat & 8) ~= 0 then axisX = -1 end   -- 左
        if (hat & 2) ~= 0 then axisX = 1 end    -- 右
        if (hat & 1) ~= 0 then axisY = -1 end   -- 上
        if (hat & 4) ~= 0 then axisY = 1 end    -- 下
    end

    -- 应用死区并设置移动状态
    if axisX < -GAMEPAD.DEADZONE then
        inputState.left = true
        inputState.right = false
    elseif axisX > GAMEPAD.DEADZONE then
        inputState.right = true
        inputState.left = false
    end

    -- 检测下键按下瞬间（用于双击检测）
    local prevDown = prevButtons["down"] or false
    local currentDown = axisY > GAMEPAD.DEADZONE

    if axisY < -GAMEPAD.DEADZONE then
        inputState.up = true
    elseif currentDown then
        inputState.down = true
        -- 检测刚按下的瞬间
        if not prevDown then
            inputState.downPressed = true
        end
    end
    prevButtons["down"] = currentDown

    -- 读取按钮 - A: 跳跃（支持持续按住检测新按下）
    local buttonA = joystick:GetButtonDown(GAMEPAD.BUTTON_A)
    if buttonA then
        if not prevButtons[GAMEPAD.BUTTON_A] then
            -- 新按下的瞬间
            inputState.jumpPressed = true
        end
        inputState.jump = true
    end
    prevButtons[GAMEPAD.BUTTON_A] = buttonA

    -- 读取按钮 - X: 射击（支持持续按住连续射击）
    local buttonX = joystick:GetButtonDown(GAMEPAD.BUTTON_X)
    if buttonX then
        if not inputState.shoot then
            -- 新按下的瞬间（基于状态而非上一帧，支持与键盘混用）
            inputState.shootPressed = true
        end
        inputState.shoot = true
    end
    prevButtons[GAMEPAD.BUTTON_X] = buttonX

    -- 读取按钮 - B: 切换武器（长按激活导弹模式）
    local buttonB = joystick:GetButtonDown(GAMEPAD.BUTTON_B)
    if buttonB then
        inputState.switchWeapon = true
    end
    prevButtons[GAMEPAD.BUTTON_B] = buttonB

    -- 读取右摇杆或扳机 - 瞄准
    if joystick:GetNumAxes() >= 5 then
        local lt = joystick:GetAxisPosition(GAMEPAD.AXIS_LT)
        -- 扳机通常范围是 -1 到 1，按下时接近 1
        if lt > 0.3 then
            inputState.aim = true
        end

        -- 右摇杆控制精确瞄准角度
        local rightY = joystick:GetAxisPosition(GAMEPAD.AXIS_RIGHT_Y)
        if math.abs(rightY) > GAMEPAD.DEADZONE then
            if rightY < -0.5 then
                inputState.up = true
            elseif rightY > 0.5 then
                inputState.down = true
                -- 右摇杆向下也触发 downPressed（如果之前没按下）
                local prevRightDown = prevButtons["rightDown"] or false
                if not prevRightDown then
                    inputState.downPressed = true
                end
                prevButtons["rightDown"] = true
            else
                prevButtons["rightDown"] = false
            end
        else
            prevButtons["rightDown"] = false
        end
    end

    -- RB 也可以射击（作为备用，支持持续按住）
    local buttonRB = joystick:GetButtonDown(GAMEPAD.BUTTON_RB)
    if buttonRB then
        if not inputState.shoot then
            inputState.shootPressed = true
        end
        inputState.shoot = true
    end
    prevButtons[GAMEPAD.BUTTON_RB] = buttonRB

    -- LB 切换武器（长按激活导弹模式）
    local buttonLB = joystick:GetButtonDown(GAMEPAD.BUTTON_LB)
    if buttonLB then
        inputState.switchWeapon = true
    end
    prevButtons[GAMEPAD.BUTTON_LB] = buttonLB

    -- 右扳机 RT 也可以射击（备用，支持持续按住）
    if joystick:GetNumAxes() >= 6 then
        local rt = joystick:GetAxisPosition(GAMEPAD.AXIS_RT)
        if rt > 0.3 then
            if not inputState.shoot then
                inputState.shootPressed = true
            end
            inputState.shoot = true
        end
    end
end

-- ====================================================================
-- 游戏逻辑更新
-- ====================================================================

function UpdatePlayer(dt)
    -- 游戏结束后不处理玩家更新
    if gameState == "gameover" then return end

    -- 冰冻状态处理：倒计时，冰冻期间禁止移动/射击/跳跃，但仍可被攻击
    if player.frozen and player.frozen > 0 then
        player.frozen = player.frozen - dt
        if player.frozen <= 0 then
            player.frozen = 0
        end
        -- 冰冻期间：只更新无敌计时器和重力/碰撞，不处理任何输入
        if player.invincible > 0 then
            player.invincible = player.invincible - dt
        end
        -- 冰冻时停止水平移动，但保持重力
        player.vx = 0
        if not player.onGround then
            player.vy = player.vy + GRAVITY * dt
            if player.vy > 800 then
                player.vy = 800
            end
        end
        -- 更新位置和碰撞
        player.x = player.x + player.vx * dt
        player.y = player.y + player.vy * dt
        CheckPlayerCollision()
        -- 动画状态设为idle
        player.state = "idle"
        player.animTime = 0
        return  -- 跳过所有输入处理
    end

    -- 先处理游戏手柄输入
    UpdateGamepadInput()

    -- 读取虚拟控制输入（移动端触摸摇杆）
    -- 移动端：虚拟摇杆控制移动
    -- PC端：键盘已在 HandleUpdate 中处理，这里的摇杆也会响应 WASD（作为备用）
    if joystick_ and isMobile_ then
        local jx = joystick_.x or 0
        local jy = joystick_.y or 0
        local deadZone = 0.25  -- 死区阈值

        -- 水平移动
        if jx < -deadZone then
            inputState.left = true
            inputState.right = false
        elseif jx > deadZone then
            inputState.right = true
            inputState.left = false
        end

        -- 垂直方向（用于瞄准和下蹲）
        if jy < -deadZone then
            inputState.up = true
        elseif jy > deadZone then
            inputState.down = true
            -- 检测下键按下瞬间（边沿检测）
            if not inputState.prevVirtualDown then
                inputState.downPressed = true
                inputState.downFromVirtualJoystick = true  -- 标记来源为虚拟摇杆
            end
            inputState.prevVirtualDown = true
        else
            inputState.prevVirtualDown = false
        end
    end

    -- 虚拟跳跃按钮（移动端）- 同时触发跳跃和射击
    if jumpButton_ and jumpButton_.isPressed then
        if not inputState.jump then
            inputState.jumpPressed = true
        end
        inputState.jump = true
        -- 跳跃按钮同时触发射击
        if not inputState.shoot then
            inputState.shootPressed = true
        end
        inputState.shoot = true
    end

    -- 虚拟射击按钮（移动端）- 注意：shootButton_ 可能为 nil
    if shootButton_ and shootButton_.isPressed then
        if not inputState.shoot then
            inputState.shootPressed = true
        end
        inputState.shoot = true
    end

    -- 虚拟导弹按钮（移动端）- 按下直接发射导弹
    if missileButton_ and missileButton_.isPressed then
        inputState.switchWeapon = true
        -- 手机模式下，导弹按钮按下时直接发射导弹
        if not inputState.shoot then
            inputState.shootPressed = true
        end
        inputState.shoot = true
    end

    -- ====================================================================
    -- 球体模式（Morph Ball）处理
    -- ====================================================================
    local currentTime = bgTime  -- 使用游戏累积时间（os.clock() 在此环境不可用）

    -- 调试：每帧显示关键状态

    --     tostring(inputState.downPressed), tostring(inputState.down),
    --     tostring(player.onGround), tostring(player.isCrouching)))

    -- 检测下键按下（用于双击检测进入球体模式）
    -- 虚拟摇杆的下按不触发双击变球（手机端有专门的变球按钮，摇杆下按仅用于下蹲）
    if inputState.downPressed and not inputState.downFromVirtualJoystick then
        -- 计算距离上次按下的时间间隔
        local timeSinceLastDown = currentTime - player.lastDownPressTime

        -- 判断是否为有效双击：间隔在 [0.02, 0.25] 秒内
        -- 下限 0.02 秒防止同一次按键被多次检测
        local isDoubleTap = timeSinceLastDown >= 0.02 and timeSinceLastDown <= 0.25

        -- 更新上次按下时间（在判断之后更新，避免影响本次判断）
        player.lastDownPressTime = currentTime

        -- 双击下键进入球体模式（需要在地面）
        if isDoubleTap and player.onGround and not player.isMorphBall then
            player.isMorphBall = true
            player.downPressCount = 0
            player.lastAction = "Morph Ball!"

            -- 调整碰撞盒到球体尺寸
            local heightDiff = player.height - player.morphBallHeight
            player.y = player.y + heightDiff  -- 保持脚底位置
            player.height = player.morphBallHeight
            player.width = player.morphBallHeight  -- 球体宽高相等

            -- 退出下蹲状态
            player.isCrouching = false

            -- 变形粒子效果
            CreateParticles(player.x + player.width/2, player.y + player.height/2, COLORS.VISOR, 12)
            print("[MetroidFusion] Entered Morph Ball mode!")
        end
    end

    -- 按上键退出球体模式
    if player.isMorphBall and inputState.up then
        -- 检查头顶是否有空间站起来
        local headCheckY = player.y - (player.normalHeight - player.morphBallHeight)
        local headTile = GetTile(player.x + player.width / 2, headCheckY)
        if not IsSolidTile(headTile) then
            player.isMorphBall = false
            player.lastAction = "Exit Morph Ball!"

            -- 恢复正常碰撞盒
            local heightDiff = player.normalHeight - player.morphBallHeight
            player.y = player.y - heightDiff
            player.height = player.normalHeight
            player.width = 32  -- 恢复正常宽度（1 瓦片）

            -- 变形粒子效果
            CreateParticles(player.x + player.width/2, player.y + player.height/2, COLORS.VISOR, 12)
            print("[MetroidFusion] Exited Morph Ball mode!")
        else
            player.lastAction = "No space to exit!"
        end
    end

    -- 球体模式下的独立逻辑
    if player.isMorphBall then
        UpdateMorphBall(dt)
        return  -- 球体模式有独立的更新逻辑，跳过正常玩家更新
    end

    -- 下蹲处理（地面上按下键时下蹲）
    -- 注意：移除了 "not inputState.up" 条件，因为同时按上下键时应优先处理下蹲
    local wasCrouching = player.isCrouching
    local wantCrouch = inputState.down  -- 简化条件：只要按下就想下蹲



    -- 下蹲逻辑：长按下键下蹲，松开自动站起
    if player.onGround and wantCrouch then
        -- 按住下键时保持下蹲
        if not wasCrouching then

            -- 刚进入下蹲，调整碰撞盒
            local heightDiff = player.normalHeight - player.crouchHeight
            player.y = player.y + heightDiff
        end
        player.isCrouching = true
        player.height = player.crouchHeight
    elseif wasCrouching then
        -- 松开下键或离开地面，尝试站起来
        if player.onGround then
            -- 检查头顶是否有空间站起来
            local headCheckY = player.y - (player.normalHeight - player.crouchHeight)
            local headTile = GetTile(player.x + player.width / 2, headCheckY)
            if not IsSolidTile(headTile) then
                -- 有空间站起来

                player.isCrouching = false
                player.y = player.y - (player.normalHeight - player.crouchHeight)
                player.height = player.normalHeight
            else
                -- 头顶有障碍，保持下蹲
                player.isCrouching = true
                player.height = player.crouchHeight
            end
        else
            -- 离开地面时自动站起来
            player.isCrouching = false
            player.height = player.normalHeight
        end
    else
        -- 不在下蹲状态，保持正常
        player.isCrouching = false
        player.height = player.normalHeight
    end

    -- 水平移动
    local targetVx = 0
    if player.isCrouching then
        -- 下蹲时不能移动，但可以转向
        if inputState.left then
            player.facing = -1
        elseif inputState.right then
            player.facing = 1
        end
        targetVx = 0
    elseif inputState.left then
        targetVx = -PLAYER_SPEED
        player.facing = -1
    elseif inputState.right then
        targetVx = PLAYER_SPEED
        player.facing = 1
    end

    -- 平滑加速/减速
    if player.onGround then
        player.vx = targetVx
    else
        -- 空中控制（减弱）
        player.vx = player.vx + (targetVx - player.vx) * 0.1
    end

    -- 瞄准角度（8向瞄准）
    player.isAiming = inputState.aim
    local hasHorizontal = inputState.left or inputState.right

    if player.isCrouching then
        -- 下蹲状态：只能前方瞄准
        player.aimAngle = 0
    elseif inputState.up and not inputState.down then
        -- 向上瞄准
        if hasHorizontal then
            player.aimAngle = 45  -- 斜上（左上/右上）
        else
            player.aimAngle = 90  -- 正上
        end
    elseif inputState.down and not inputState.up and not player.onGround then
        -- 空中向下瞄准
        if hasHorizontal then
            player.aimAngle = -45  -- 斜下（左下/右下）
        else
            player.aimAngle = -90  -- 正下
        end
    else
        player.aimAngle = 0  -- 前方
    end

    -- ====================================================================
    -- 银河战士风格跳跃系统
    -- ====================================================================

    -- 更新计时器
    if player.jumpBufferTime > 0 then
        player.jumpBufferTime = player.jumpBufferTime - dt
    end
    if player.wallJumpCoyoteTime > 0 then
        player.wallJumpCoyoteTime = player.wallJumpCoyoteTime - dt
    end
    if player.wallJumpCooldown > 0 then
        player.wallJumpCooldown = player.wallJumpCooldown - dt
    end

    -- 记录跳跃输入（输入缓冲）
    if inputState.jumpPressed then
        player.jumpBufferTime = WALL_JUMP_BUFFER_TIME
    end

    -- 记录墙壁接触（Coyote Time）
    if player.onWall then
        player.wallJumpCoyoteTime = WALL_JUMP_COYOTE_TIME
        player.lastWallSide = player.wallSide
    end

    -- 边缘攀爬状态更新
    if player.isLedgeGrabbing or player.isLedgeClimbing then
        UpdateLedgeGrab(dt)
        -- 更新动画状态
        if player.isLedgeClimbing then
            player.state = "ledge_climb"
        else
            player.state = "ledge_grab"
        end
        -- 边缘攀爬期间跳过其他移动逻辑
        goto skip_movement
    end

    -- 检测边缘抓取（扩大触发窗口：下落 + 接近跳跃顶点时均检测）
    if not player.onGround and player.vy > -80 and not player.onWall then
        local ledge = DetectLedge()
        if ledge.found then
            GrabLedge(ledge)
            goto skip_movement
        end
    end

    -- 跳跃逻辑（使用 do...end 块限制局部变量作用域，避免 goto 冲突）
    do
    local canJump = player.jumpBufferTime > 0
    local canWallJump = (player.onWall or player.wallJumpCoyoteTime > 0) and player.wallJumpCooldown <= 0

    if canJump then
        if player.onGround then
            -- 普通跳跃 → 始终进入旋转跳跃状态（球形翻滚）
            player.vy = -PLAYER_JUMP_SPEED
            player.onGround = false
            player.jumpBufferTime = 0

            -- 所有跳跃都触发旋转跳跃（包括原地跳跃）
            player.isSpinJumping = true
            player.spinRotation = 0
            player.lastAction = "Spin Jump!"
            PlaySound("spin_jump", 0.5)

            CreateParticles(player.x + player.width/2, player.y + player.height, COLORS.GLOW_BLUE, 5)
        elseif canWallJump then
            -- 银河战士风格蹬墙跳
            -- 规则：必须先按远离墙壁的方向，然后按跳跃
            local wallSide = player.onWall and player.wallSide or player.lastWallSide
            local pushingAway = (wallSide > 0 and inputState.left) or (wallSide < 0 and inputState.right)

            if pushingAway or true then  -- 简化版：允许任何时候墙跳
                player.vy = -WALL_JUMP_SPEED_Y
                player.vx = -wallSide * WALL_JUMP_SPEED_X
                player.facing = -wallSide
                player.onWall = false
                player.wallJumpCoyoteTime = 0
                player.jumpBufferTime = 0
                player.wallJumpCooldown = WALL_JUMP_COOLDOWN

                -- 墙跳也进入旋转跳跃状态
                player.isSpinJumping = true
                player.spinRotation = 0
                player.lastAction = "Wall Jump!"
                PlaySound("wall_jump", 1.0)

                -- 墙跳粒子效果
                local particleX = player.x + (wallSide > 0 and player.width or 0)
                CreateParticles(particleX, player.y + player.height/2, COLORS.GLOW_GREEN, 10)
                CreateParticles(particleX, player.y + player.height/3, COLORS.SUIT_ORANGE_LIGHT, 5)
            end
        end
        inputState.jumpPressed = false
    end

    -- 墙壁滑行
    if player.onWall and player.vy > 0 then
        player.vy = math.min(player.vy, WALL_SLIDE_SPEED)
        -- 滑行时产生粒子
        if math.random() < 0.3 then
            local particleX = player.x + (player.wallSide > 0 and player.width or 0)
            CreateParticles(particleX, player.y + player.height * 0.7, COLORS.METAL_LIGHT, 1)
        end
    end

    -- 更新旋转跳跃
    if player.isSpinJumping then
        player.spinRotation = player.spinRotation + SPIN_JUMP_ROTATION_SPEED * dt
        if player.spinRotation >= 360 then
            player.spinRotation = player.spinRotation - 360
        end

        -- 银河战士规则：只有在瞄准模式下按上/下才会退出旋转跳跃
        -- 这允许玩家在空中调整瞄准角度
        if player.isAiming and (inputState.up or inputState.down) then
            player.isSpinJumping = false
            player.spinRotation = 0
        end

        -- 落地时退出旋转跳跃
        if player.onGround then
            player.isSpinJumping = false
            player.spinRotation = 0
        end
    end
    end  -- 结束跳跃逻辑的 do 块

    ::skip_movement::

    -- 重力
    if not player.onGround then
        player.vy = player.vy + GRAVITY * dt
        -- 限制下落速度
        if player.vy > 800 then
            player.vy = 800
        end
    end

    -- 更新位置
    player.x = player.x + player.vx * dt
    player.y = player.y + player.vy * dt

    -- 碰撞检测
    CheckPlayerCollision()

    -- 更新状态
    if player.isLedgeGrabbing then
        player.state = "ledge_grab"
    elseif player.isLedgeClimbing then
        player.state = "ledge_climb"
    elseif player.onGround then
        if player.isCrouching then
            player.state = "crouch"
        elseif math.abs(player.vx) > 10 then
            player.state = "run"
        else
            player.state = "idle"
        end
        -- 落地时重置旋转跳跃
        player.isSpinJumping = false
        player.spinRotation = 0
    elseif player.onWall then
        player.state = "wall_slide"
        -- 贴墙时退出旋转跳跃（准备墙跳）
        player.isSpinJumping = false
    elseif player.isSpinJumping then
        player.state = "spin_jump"
    elseif player.vy < 0 then
        player.state = "jump"
    else
        player.state = "fall"
    end

    -- 动画更新
    player.animTime = player.animTime + dt
    if player.animTime > 0.1 then
        player.animFrame = (player.animFrame + 1) % 4
        player.animTime = 0
    end

    -- 武器切换改为长按模式：按住切换键+射击=导弹，否则=光束
    -- 实时更新当前武器显示（用于 HUD 显示）
    if inputState.switchWeapon then
        player.currentWeapon = "missile"
    else
        player.currentWeapon = "beam"
    end

    -- 射击冷却
    if player.shootCooldown > 0 then
        player.shootCooldown = player.shootCooldown - dt
    end

    -- 射击
    if inputState.shoot and player.shootCooldown <= 0 then
        Shoot()
        inputState.shootPressed = false
    end

    -- 无敌时间
    if player.invincible > 0 then
        player.invincible = player.invincible - dt
    end
end

-- ====================================================================
-- 球体模式（Morph Ball）更新逻辑
-- ====================================================================
function UpdateMorphBall(dt)
    -- 球体模式下的移动（左右滚动）
    local targetVx = 0
    if inputState.left then
        targetVx = -player.morphBallSpeed
        player.facing = -1
    elseif inputState.right then
        targetVx = player.morphBallSpeed
        player.facing = 1
    end

    -- 平滑加速/减速
    if player.onGround then
        player.vx = player.vx + (targetVx - player.vx) * 0.15  -- 球体加速更快
    else
        -- 空中控制
        player.vx = player.vx + (targetVx - player.vx) * 0.08
    end

    -- 更新滚动动画（根据速度旋转）
    local rollSpeed = player.vx / player.morphBallRadius  -- 弧度/秒
    player.morphBallRotation = player.morphBallRotation + rollSpeed * dt * (180 / math.pi)
    if player.morphBallRotation >= 360 then
        player.morphBallRotation = player.morphBallRotation - 360
    elseif player.morphBallRotation < 0 then
        player.morphBallRotation = player.morphBallRotation + 360
    end

    -- 高速旋转动画（复用 spinRotation，与跳跃变球相同的效果）
    player.spinRotation = player.spinRotation + SPIN_JUMP_ROTATION_SPEED * dt
    if player.spinRotation >= 360 then
        player.spinRotation = player.spinRotation - 360
    end

    -- 球体跳跃
    if inputState.jumpPressed and player.onGround then
        player.vy = -player.morphBallJumpSpeed
        player.onGround = false
        player.lastAction = "Morph Ball Jump!"
        inputState.jumpPressed = false

        -- 跳跃粒子效果
        CreateParticles(player.x + player.width/2, player.y + player.height, COLORS.VISOR, 8)
    end

    -- 炸弹放置冷却
    if player.bombCooldown > 0 then
        player.bombCooldown = player.bombCooldown - dt
    end

    -- 按攻击键放置炸弹
    if inputState.shootPressed and player.bombCooldown <= 0 then
        -- 在玩家当前位置放置炸弹
        local bomb = {
            x = player.x + player.width / 2,
            y = player.y + player.height,  -- 放在地面上
            timer = BOMB_FUSE_TIME,
            damage = BOMB_DAMAGE,
            radius = BOMB_RADIUS,
            flashTimer = 0,  -- 闪烁计时器
        }
        table.insert(bombs, bomb)
        player.bombCooldown = BOMB_COOLDOWN
        player.lastAction = "Bomb Placed!"
        inputState.shootPressed = false

        -- 放置音效和粒子
        CreateParticles(bomb.x, bomb.y, COLORS.WARNING, 5)
        PlaySound("bomb_place", 0.6)
    end

    -- 重力
    if not player.onGround then
        player.vy = player.vy + GRAVITY * dt
        -- 限制下落速度
        if player.vy > 600 then
            player.vy = 600
        end
    end

    -- 更新位置
    player.x = player.x + player.vx * dt
    player.y = player.y + player.vy * dt

    -- 碰撞检测（使用球体的碰撞盒）
    CheckMorphBallCollision()

    -- 更新状态
    if player.onGround then
        if math.abs(player.vx) > 10 then
            player.state = "morph_ball_roll"
        else
            player.state = "morph_ball_idle"
        end
    else
        player.state = "morph_ball_air"
    end

    -- 无敌时间
    if player.invincible > 0 then
        player.invincible = player.invincible - dt
    end
end

-- 球体模式碰撞检测
function CheckMorphBallCollision()
    player.onGround = false

    local left = player.x
    local right = player.x + player.width
    local top = player.y
    local bottom = player.y + player.height
    local centerX = player.x + player.width / 2
    local centerY = player.y + player.height / 2

    -- 地面检测
    local footTile = GetTile(centerX, bottom + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((bottom + 1) / TILE_SIZE) * TILE_SIZE
        if player.vy >= 0 then
            player.y = groundY - player.height
            player.vy = 0
            player.onGround = true
        end
    end

    -- 头顶碰撞
    local headTile = GetTile(centerX, top - 1)
    if IsSolidTile(headTile) then
        if player.vy < 0 then
            local ceilingY = math.floor(top / TILE_SIZE) * TILE_SIZE + TILE_SIZE
            player.y = ceilingY
            player.vy = 0
        end
    end

    -- 左侧碰撞
    local wallLeftTile = GetTile(left - 1, centerY)
    if IsSolidTile(wallLeftTile) then
        local wallX = math.floor(left / TILE_SIZE) * TILE_SIZE + TILE_SIZE
        player.x = wallX
        if player.vx < 0 then
            player.vx = 0
        end
    end

    -- 右侧碰撞
    local wallRightTile = GetTile(right + 1, centerY)
    if IsSolidTile(wallRightTile) then
        local wallX = math.floor(right / TILE_SIZE) * TILE_SIZE - player.width
        player.x = wallX
        if player.vx > 0 then
            player.vx = 0
        end
    end

    -- 尖刺伤害检测（XY轴翻转开启时无敌）
    -- 防御性检查：确保 player 属性存在
    local morphBallInvincible = player.invincible or 0
    if morphBallInvincible <= 0 then
        local footY = (player.y or 0) + (player.height or 0)
        local footTileSpike = GetTile(centerX, footY + 2)
        if footTileSpike == TILE_TYPES.SPIKE_UP then
            local currentEnergy = player.energy or 0
            player.energy = currentEnergy - 20
            player.invincible = 1.5
            player.vy = -200
            CreateParticles(centerX, footY, COLORS.GLOW_RED, 10)
            if player.energy <= 0 then
                HandleGameOver()
            end
        end
    end

    -- 秘密通道检测（仅形态球可触发）
    CheckSecretPassageTrigger(centerX, centerY)
end

-- 检测并触发秘密通道（进入下一关）
function CheckSecretPassageTrigger(px, py)
    -- 如果已经在过渡中，不检测
    if State.stageTransition and State.stageTransition.active then
        return
    end

    -- 获取玩家中心所在的瓦片
    local tileX = math.floor(px / TILE_SIZE) + 1
    local tileY = math.floor(py / TILE_SIZE) + 1

    -- 检查是否在秘密通道瓦片上
    local tile = level[tileY] and level[tileY][tileX]
    if tile == TILE_TYPES.SECRET_PASSAGE then
        print(string.format("[MetroidFusion] Secret passage triggered at (%d, %d)!", tileX, tileY))

        -- 开始过渡到下一关
        local nextStage = State.currentStage + 1
        StageManager.StartTransition(nextStage)

        -- 播放音效
        PlaySound("powerup", 0.8)

        -- 特效
        CreateParticles(px, py, COLORS.GLOW_BLUE, 20)
    end
end

-- 更新炸弹（倒计时和爆炸）
function UpdateBombs(dt)
    for i = #bombs, 1, -1 do
        local bomb = bombs[i]

        -- 更新倒计时
        bomb.timer = bomb.timer - dt
        bomb.flashTimer = bomb.flashTimer + dt

        -- 爆炸
        if bomb.timer <= 0 then
            -- 爆炸特效
            CreateParticles(bomb.x, bomb.y, COLORS.WARNING, 20)
            CreateParticles(bomb.x, bomb.y, COLORS.GLOW_RED, 15)
            PlaySound("explosion", 0.8)

            -- 触发全屏闪白效果
            bombFlashEffect.active = true
            bombFlashEffect.timer = bombFlashEffect.duration

            -- 对敌人造成伤害
            for _, enemy in ipairs(enemies) do
                if not enemy.dead then
                    local enemyCenterX = enemy.x + enemy.width / 2
                    local enemyCenterY = enemy.y + enemy.height / 2
                    local dx = enemyCenterX - bomb.x
                    local dy = enemyCenterY - bomb.y
                    local dist = math.sqrt(dx * dx + dy * dy)

                    if dist < bomb.radius then
                        -- 伤害随距离衰减
                        local damageFactor = 1 - (dist / bomb.radius) * 0.5
                        local damage = bomb.damage * damageFactor
                        -- 无敌期间（阶段转换等）不受伤害
                        if enemy.invulnerable then
                            damage = 0
                        end
                        enemy.health = enemy.health - damage

                        -- 击退效果
                        local knockback = 200 * (1 - dist / bomb.radius)
                        if dx ~= 0 then
                            enemy.vx = (dx / dist) * knockback
                        end
                        enemy.vy = -knockback * 0.5

                        -- 伤害特效
                        CreateParticles(enemyCenterX, enemyCenterY, COLORS.GLOW_RED, 5)

                        -- 检查敌人死亡
                        if enemy.health <= 0 then
                            enemy.dead = true
                            enemy.deathPhase = "flash"
                            enemy.deathTimer = 0
                            local killScore = enemy.score or 50
                            player.score = player.score + killScore
                            scoreSystem.currentScore = player.score
                            PlaySound("enemy_death", 0.7)
                            CreateParticles(enemyCenterX, enemyCenterY, COLORS.GLOW_BLUE, 15)

                            -- 炸弹击杀也触发吸血效果
                            Combat.ApplyKillBuffEffects(player)

                            -- BOSS被炸弹击杀也给予奖励
                            if enemy.isStageBoss then
                                OnStageBossKilled(enemy)
                            elseif enemy.isScoreBoss then
                                CheckScoreBossKilled(enemy)
                            end
                        end
                    end
                end
            end

            -- 检测并揭示爆炸范围内的隐藏瓦片
            RevealHiddenTilesInRadius(bomb.x, bomb.y, bomb.radius)

            -- 移除炸弹
            table.remove(bombs, i)
        end
    end
end

-- 揭示爆炸范围内的隐藏瓦片
function RevealHiddenTilesInRadius(centerX, centerY, radius)
    local T = TILE_TYPES
    local revealed = false

    -- 计算影响的瓦片范围（使用当前关卡尺寸）
    local minTileX = math.max(1, math.floor((centerX - radius) / TILE_SIZE) + 1)
    local maxTileX = math.min(currentLevelWidth, math.ceil((centerX + radius) / TILE_SIZE) + 1)
    local minTileY = math.max(1, math.floor((centerY - radius) / TILE_SIZE) + 1)
    local maxTileY = math.min(currentLevelHeight, math.ceil((centerY + radius) / TILE_SIZE) + 1)

    for ty = minTileY, maxTileY do
        for tx = minTileX, maxTileX do
            local tile = level[ty] and level[ty][tx]
            if tile == T.HIDDEN_BREAKABLE then
                -- 检查是否在爆炸范围内
                local tileCenterX = (tx - 0.5) * TILE_SIZE
                local tileCenterY = (ty - 0.5) * TILE_SIZE
                local dx = tileCenterX - centerX
                local dy = tileCenterY - centerY
                local dist = math.sqrt(dx * dx + dy * dy)

                if dist <= radius then
                    -- 揭示隐藏瓦片：变为揭示可破坏砖块（红色警告 + 裂纹，一发导弹可摧毁）
                    level[ty][tx] = T.REVEALED_BREAKABLE
                    revealed = true

                    -- 揭示特效 - 闪烁警告效果
                    CreateParticles(tileCenterX, tileCenterY, COLORS.WARNING, 15)
                    CreateParticles(tileCenterX, tileCenterY, COLORS.GLOW_RED, 10)

                    print(string.format("[MetroidFusion] Hidden tile revealed at (%d, %d) - Use MISSILE to destroy!", tx, ty))
                end
            end
        end
    end

    if revealed then
        State.secretExitRevealed = true
        PlaySound("powerup", 0.6)
    end
end

function Shoot()
    -- 性能保护：投射物数量已达上限时不再发射
    if #projectiles >= MAX_PLAYER_PROJECTILES then
        return
    end

    local weapon = player.currentWeapon

    -- 检查导弹数量
    if weapon == "missile" and player.missiles <= 0 then
        -- 没有导弹，自动切换到光束
        weapon = "beam"
    end

    -- 计算射击方向
    local angle = player.aimAngle
    local dirX, dirY = 0, 0

    if angle == 90 then
        dirX, dirY = 0, -1
    elseif angle == -90 then
        dirX, dirY = 0, 1
    elseif angle == 45 then
        dirX = player.facing * 0.707
        dirY = -0.707
    elseif angle == -45 then
        dirX = player.facing * 0.707
        dirY = 0.707
    else
        dirX = player.facing
        dirY = 0
    end

    -- ========================================================================
    -- 发射位置计算（基于瓦片规格）
    -- 站立高度 = 64 像素 (2 瓦片)，射击高度 = 48 像素从脚底 (1.5 瓦片)
    -- 蹲下高度 = 38 像素 (1.2 瓦片)，射击高度 = 22 像素从脚底 (0.7 瓦片)
    -- 射击 Y = player.y + player.height - shootHeight
    -- ========================================================================
    local centerX = player.x + player.width / 2
    local muzzleOffsetX = 24        -- 炮口 X 偏移（与绘制位置 centerX + 24 匹配）

    -- 根据状态选择射击高度
    local shootHeight = player.isCrouching and player.crouchShootHeight or player.standShootHeight
    local baseShootY = player.y + player.height - shootHeight  -- 从脚底算起

    -- 根据瞄准角度计算发射位置
    local startX, startY

    if angle == 0 then
        -- 水平射击：炮口在侧面
        startX = centerX + player.facing * muzzleOffsetX
        startY = baseShootY
    elseif angle == 90 then
        -- 向上射击
        startX = centerX + player.facing * 12
        startY = player.y + 8  -- 头顶附近
    elseif angle == -90 then
        -- 向下射击
        startX = centerX + player.facing * 12
        startY = player.y + player.height - 8  -- 脚部附近
    elseif angle == 45 then
        -- 斜上射击
        startX = centerX + player.facing * 22
        startY = baseShootY - 12
    elseif angle == -45 then
        -- 斜下射击
        startX = centerX + player.facing * 22
        startY = baseShootY + 12
    else
        startX = centerX + player.facing * muzzleOffsetX
        startY = baseShootY
    end

    -- 创建弹道
    local speed = weapon == "beam" and BEAM_SPEED or MISSILE_SPEED
    local damage = weapon == "beam" and BEAM_DAMAGE or MISSILE_DAMAGE

    -- 基础投射物
    local baseProjectile = {
        x = startX,
        y = startY,
        vx = dirX * speed,
        vy = dirY * speed,
        type = weapon,
        damage = damage,
        lifetime = 2.0,
        owner = "player",
    }

    -- 使用 Buff 系统创建投射物（处理多重射击、伤害加成等）
    local buffedProjectiles = Combat.CreateBuffedProjectiles(player, baseProjectile)
    for _, proj in ipairs(buffedProjectiles) do
        -- 性能保护：插入前检查总数上限
        if #projectiles >= MAX_PLAYER_PROJECTILES then
            break
        end
        table.insert(projectiles, proj)
    end

    -- 设置冷却（考虑攻速加成）
    local baseCooldown = weapon == "beam" and BEAM_COOLDOWN or MISSILE_COOLDOWN
    player.shootCooldown = baseCooldown * Buffs.GetFireRateMultiplier(player)

    -- 消耗导弹
    if weapon == "missile" then
        player.missiles = player.missiles - 1
    end

    -- 射击特效
    CreateParticles(startX, startY, weapon == "beam" and COLORS.GLOW_BLUE or COLORS.GLOW_RED, 3)

    -- 射击音效
    if weapon == "beam" then
        PlaySound("beam_fire", 0.7)
    else
        PlaySound("missile_fire", 0.9)
    end
end

function UpdateProjectiles(dt)
    for i = #projectiles, 1, -1 do
        local proj = projectiles[i]

        -- 应用重力（如果有）
        if proj.gravity then
            proj.vy = proj.vy + proj.gravity * dt
        end

        -- 弹飞弹丸处理（被装甲怪物弹开的beam）
        if proj.deflected then
            proj.vy = proj.vy + GRAVITY * dt  -- 受重力影响下落
            proj.x = proj.x + proj.vx * dt
            proj.y = proj.y + proj.vy * dt
            proj.deflectTimer = proj.deflectTimer - dt
            if proj.deflectTimer <= 0 then
                table.remove(projectiles, i)
            end
            goto continue_update_proj
        end

        -- 更新位置
        proj.x = proj.x + proj.vx * dt
        proj.y = proj.y + proj.vy * dt
        proj.lifetime = proj.lifetime - dt

        -- 检查与地形碰撞
        local tile = GetTile(proj.x, proj.y)
        if IsSolidTile(tile) then
            local tileX = math.floor(proj.x / TILE_SIZE) + 1
            local tileY = math.floor(proj.y / TILE_SIZE) + 1
            local tileKey = tileX .. "," .. tileY
            local T = TILE_TYPES

            -- ====================================================================
            -- 可破坏瓦片处理
            -- ====================================================================

            if tile == T.CRACKED then
                -- 裂纹砖块：普通攻击3次可破坏
                if tileHealth[tileKey] == nil then
                    tileHealth[tileKey] = 3  -- 初始耐久度
                end

                tileHealth[tileKey] = tileHealth[tileKey] - 1

                if tileHealth[tileKey] <= 0 then
                    -- 破坏瓦片
                    SetTile(proj.x, proj.y, T.AIR)
                    tileHealth[tileKey] = nil
                    CreateParticles(proj.x, proj.y, COLORS.BREAKABLE, 15)
                    player.lastAction = "Block Destroyed!"
                    PlaySound("block_break", 0.8)
                else
                    -- 显示受损效果
                    CreateParticles(proj.x, proj.y, COLORS.BREAKABLE, 5)
                    player.lastAction = "Cracked! (" .. tileHealth[tileKey] .. " left)"
                end

            elseif tile == T.MISSILE_ONLY then
                -- 导弹专用砖块：只有导弹能破坏
                if proj.type == "missile" then
                    SetTile(proj.x, proj.y, T.AIR)
                    CreateParticles(proj.x, proj.y, COLORS.GLOW_RED, 20)
                    CreateParticles(proj.x, proj.y, COLORS.METAL_LIGHT, 10)
                    player.lastAction = "Missile Block Destroyed!"
                    PlaySound("block_break", 1.0)
                else
                    -- 光束无效，显示反弹效果
                    CreateParticles(proj.x, proj.y, {150, 150, 150}, 3)
                    player.lastAction = "Missile Required!"
                end

            elseif tile == T.REVEALED_BREAKABLE then
                -- 揭示后的隐藏砖块：只有导弹能破坏（一发即毁）
                if proj.type == "missile" then
                    SetTile(proj.x, proj.y, T.AIR)
                    CreateParticles(proj.x, proj.y, COLORS.GLOW_RED, 25)
                    CreateParticles(proj.x, proj.y, COLORS.WARNING, 15)
                    CreateParticles(proj.x, proj.y, {100, 50, 50}, 10)
                    player.lastAction = "Secret Path Opened!"
                    PlaySound("block_break", 1.0)
                else
                    -- 光束无效，显示反弹效果
                    CreateParticles(proj.x, proj.y, {150, 100, 100}, 3)
                    player.lastAction = "Missile Required!"
                end

            elseif tile == T.BREAKABLE and proj.type == "missile" then
                -- 旧版可破坏砖块（兼容）
                SetTile(proj.x, proj.y, T.AIR)
                CreateParticles(proj.x, proj.y, COLORS.BREAKABLE, 10)
                PlaySound("block_break", 0.8)
            end

            -- 弹道命中效果
            CreateParticles(proj.x, proj.y,
                proj.type == "beam" and COLORS.GLOW_BLUE or COLORS.GLOW_RED, 5)
            table.remove(projectiles, i)
        elseif proj.lifetime <= 0 then
            table.remove(projectiles, i)
        end
        ::continue_update_proj::
    end
end

-- ====================================================================
-- 敌人AI行为函数
-- ====================================================================

-- 爬行者AI（基础地面敌人）
function UpdateCrawlerAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 获取减速倍率（冰霜效果）
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 地面移动（应用减速）
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt
    enemy.vy = enemy.vy + GRAVITY * dt
    enemy.y = enemy.y + enemy.vy * dt

    -- 地面检测
    local footTile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((enemy.y + enemy.height + 1) / TILE_SIZE) * TILE_SIZE
        enemy.y = groundY - enemy.height
        enemy.vy = 0
    end

    -- 墙壁碰撞转向
    local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                             enemy.y + enemy.height/2)
    if IsSolidTile(wallTile) then
        enemy.vx = -enemy.vx
    end

    -- 边缘检测（防止掉落）
    local edgeTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 5 or -5),
                             enemy.y + enemy.height + 5)
    if not IsSolidTile(edgeTile) then
        enemy.vx = -enemy.vx
    end
end

-- 飞行者AI（空中追踪敌人）
function UpdateFlyerAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 获取减速倍率（冰霜效果）
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 计算到玩家的距离和方向
    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local enemyCX = enemy.x + enemy.width/2
    local enemyCY = enemy.y + enemy.height/2
    local dx = playerCX - enemyCX
    local dy = playerCY - enemyCY
    local dist = math.sqrt(dx*dx + dy*dy)

    -- 更新飞行动画
    enemy.flyPhase = enemy.flyPhase + dt * 5

    if dist < 400 then
        -- 追踪玩家
        if dist > 10 then
            local dirX = dx / dist
            local dirY = dy / dist
            enemy.vx = enemy.vx + dirX * typeConfig.speed * 2 * dt
            enemy.vy = enemy.vy + dirY * typeConfig.speed * 2 * dt
        end
    else
        -- 悬浮巡逻
        enemy.flyAngle = enemy.flyAngle + dt * 0.5
        enemy.vx = math.cos(enemy.flyAngle) * typeConfig.speed * 0.5
        enemy.vy = math.sin(enemy.flyPhase) * 30
    end

    -- 速度限制
    local maxSpeed = typeConfig.speed * 1.5
    local speed = math.sqrt(enemy.vx*enemy.vx + enemy.vy*enemy.vy)
    if speed > maxSpeed then
        enemy.vx = enemy.vx / speed * maxSpeed
        enemy.vy = enemy.vy / speed * maxSpeed
    end

    -- 更新位置（应用减速）
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt
    enemy.y = enemy.y + enemy.vy * speedMultiplier * dt

    -- 简单的墙壁反弹
    local wallTile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height/2)
    if IsSolidTile(wallTile) then
        enemy.vx = -enemy.vx * 0.5
        enemy.vy = -enemy.vy * 0.5
        enemy.x = enemy.x + enemy.vx * speedMultiplier * dt * 2
        enemy.y = enemy.y + enemy.vy * speedMultiplier * dt * 2
    end
end

-- 射击者AI（远程攻击敌人）
function UpdateShooterAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 基础爬行移动
    UpdateCrawlerAI(enemy, dt)

    -- 射击计时器
    enemy.shootTimer = enemy.shootTimer + dt

    -- 计算到玩家的距离
    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local enemyCX = enemy.x + enemy.width/2
    local enemyCY = enemy.y + enemy.height/2
    local dx = playerCX - enemyCX
    local dy = playerCY - enemyCY
    local dist = math.sqrt(dx*dx + dy*dy)

    -- 在射程内时停止移动并射击
    if dist < typeConfig.shootRange then
        enemy.vx = 0  -- 停止移动瞄准

        if enemy.shootTimer >= typeConfig.shootCooldown then
            enemy.shootTimer = 0

            -- 发射弹幕
            local dirX = dx / dist
            local dirY = dy / dist
            table.insert(enemyProjectiles, {
                x = enemyCX,
                y = enemyCY,
                vx = dirX * 200,
                vy = dirY * 200,
                damage = typeConfig.damage,
                lifetime = 3.0,
                type = "enemy_beam",
                color = typeConfig.color,
            })

            CreateParticles(enemyCX, enemyCY, typeConfig.color, 5)
        end
    else
        -- 不在射程内，恢复移动
        if enemy.vx == 0 then
            enemy.vx = typeConfig.speed * (math.random() > 0.5 and 1 or -1)
        end
    end
end

-- 冲锋者AI（高速冲刺敌人）
function UpdateChargerAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 获取减速倍率（冰霜效果）
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 计算到玩家的距离
    local playerCX = player.x + player.width/2
    local enemyCX = enemy.x + enemy.width/2
    local dx = playerCX - enemyCX
    local dist = math.abs(dx)

    -- 冲锋冷却
    if enemy.chargeCooldown > 0 then
        enemy.chargeCooldown = enemy.chargeCooldown - dt
    end

    if enemy.isCharging then
        -- 冲锋中
        enemy.chargeTimer = enemy.chargeTimer + dt
        enemy.vx = enemy.chargeDir * typeConfig.chargeSpeed

        -- 冲锋持续1秒或撞墙
        local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                 enemy.y + enemy.height/2)
        if enemy.chargeTimer > 1.0 or IsSolidTile(wallTile) then
            enemy.isCharging = false
            enemy.chargeTimer = 0
            enemy.chargeCooldown = 2.0
            enemy.vx = 0

            -- 撞墙时产生震动效果
            if IsSolidTile(wallTile) then
                CreateParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, {200, 150, 100}, 15)
            end
        end
    else
        -- 普通巡逻
        UpdateCrawlerAI(enemy, dt)

        -- 发现玩家且冷却完毕时发起冲锋
        if dist < typeConfig.chargeRange and enemy.chargeCooldown <= 0 then
            enemy.isCharging = true
            enemy.chargeTimer = 0
            enemy.chargeDir = dx > 0 and 1 or -1

            -- 冲锋警告特效
            CreateParticles(enemyCX, enemy.y + enemy.height/2, {255, 200, 100}, 8)
        end
    end

    -- 重力和地面检测
    enemy.vy = enemy.vy + GRAVITY * dt
    enemy.y = enemy.y + enemy.vy * dt

    local footTile = GetTile(enemy.x + enemy.width/2, enemy.y + enemy.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((enemy.y + enemy.height + 1) / TILE_SIZE) * TILE_SIZE
        enemy.y = groundY - enemy.height
        enemy.vy = 0
    end

    -- 应用减速
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt
end

-- 跳砸怪AI（接近玩家 → 跳起 → 砸地）
-- 辅助函数：判断怪物是否需要切换到玩家所在平台层
function ShouldHuntPlatform(enemy, typeConfig, playerCX, playerCY, enemyCX, enemyCY)
    -- 垂直方向差距超过1.5个瓦片才视为不同层
    local dy = playerCY - enemyCY
    if math.abs(dy) < TILE_SIZE * 1.5 then return false, 0 end
    -- 跨平台追踪周期检查
    enemy.platformHuntTimer = (enemy.platformHuntTimer or 0)
    if enemy.platformHuntTimer > 0 then return false, 0 end
    return true, dy
end

-- 辅助函数：怪物跳跃到上层平台
function TryJumpToUpperPlatform(enemy, jumpForce, dirToPlayer)
    if enemy.isOnGround then
        enemy.vy = jumpForce
        enemy.vx = dirToPlayer * 120
        return true
    end
    return false
end

function UpdateStomperAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 计算到玩家的距离
    local playerCX = player.x + player.width / 2
    local playerCY = player.y + player.height / 2
    local enemyCX = enemy.x + enemy.width / 2
    local enemyCY = enemy.y + enemy.height / 2
    local dx = playerCX - enemyCX
    local dist = math.abs(dx)
    local dirToPlayer = dx > 0 and 1 or -1

    -- 冷却计时器
    if enemy.stompCooldownTimer > 0 then
        enemy.stompCooldownTimer = enemy.stompCooldownTimer - dt
    end

    -- 跨平台追猎计时器
    if enemy.platformHuntTimer and enemy.platformHuntTimer > 0 then
        enemy.platformHuntTimer = enemy.platformHuntTimer - dt
    end

    -- 跨平台追踪判断
    local needHunt, dyToPlayer = ShouldHuntPlatform(enemy, typeConfig, playerCX, playerCY, enemyCX, enemyCY)

    if enemy.stompState == "patrol" then
        -- 检查是否需要跨平台追踪玩家
        if needHunt and enemy.isOnGround then
            enemy.platformHuntTimer = typeConfig.platformHuntInterval or 4.0
            if dyToPlayer > 0 then
                -- 玩家在下方：朝玩家方向走到边缘掉落
                enemy.stompState = "hunt_drop"
                enemy.vx = dirToPlayer * typeConfig.speed * 1.2
            else
                -- 玩家在上方：起跳尝试到达上层
                TryJumpToUpperPlatform(enemy, typeConfig.jumpForce, dirToPlayer)
                enemy.stompState = "hunt_jump"
            end
        else
            -- 巡逻状态：像crawler一样移动
            enemy.x = enemy.x + enemy.vx * speedMultiplier * dt

            -- 墙壁碰撞转向
            local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                     enemy.y + enemy.height / 2)
            if IsSolidTile(wallTile) then
                enemy.vx = -enemy.vx
            end

            -- 边缘检测（普通巡逻时不掉落）
            local edgeTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 5 or -5),
                                     enemy.y + enemy.height + 5)
            if not IsSolidTile(edgeTile) then
                enemy.vx = -enemy.vx
            end

            -- 发现玩家且冷却完毕 → 进入接近状态
            if dist < typeConfig.stompRange * 2 and enemy.stompCooldownTimer <= 0 then
                enemy.stompState = "approach"
            end
        end

    elseif enemy.stompState == "hunt_drop" then
        -- 追猎-掉落模式：朝玩家方向走，遇到悬崖主动掉下去
        enemy.vx = dirToPlayer * typeConfig.speed * 1.2
        enemy.x = enemy.x + enemy.vx * speedMultiplier * dt

        -- 墙壁碰撞：撞墙则跳过去
        local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                 enemy.y + enemy.height / 2)
        if IsSolidTile(wallTile) then
            if enemy.isOnGround then
                enemy.vy = typeConfig.jumpForce * 0.7
            end
        end

        -- 不做边缘检测，允许走过悬崖掉落

        -- 到达玩家所在层 → 回到巡逻
        local currentDy = (player.y + player.height / 2) - (enemy.y + enemy.height / 2)
        if math.abs(currentDy) < TILE_SIZE * 1.5 then
            enemy.stompState = "patrol"
            enemy.vx = dirToPlayer * typeConfig.speed
        end

        -- 落地后如果还没到目标层，继续往玩家方向走
        if enemy.isOnGround and math.abs(currentDy) >= TILE_SIZE * 1.5 then
            -- 检查前方有没有悬崖可以掉
            local edgeX = enemy.x + (dirToPlayer > 0 and enemy.width + 5 or -5)
            local edgeTile = GetTile(edgeX, enemy.y + enemy.height + 5)
            -- 如果前方没有悬崖且方向对着玩家，继续走就好
        end

    elseif enemy.stompState == "hunt_jump" then
        -- 追猎-跳跃模式：往上跳到玩家所在平台
        -- 空中追踪玩家水平位置
        local trackDx = playerCX - enemyCX
        if math.abs(trackDx) > 10 then
            enemy.vx = (trackDx > 0 and 1 or -1) * 100
        end

        -- 落地后判断
        if enemy.isOnGround and enemy.vy >= 0 then
            local currentDy = (player.y + player.height / 2) - (enemy.y + enemy.height / 2)
            if math.abs(currentDy) < TILE_SIZE * 1.5 then
                -- 到达玩家所在层
                enemy.stompState = "patrol"
                enemy.vx = dirToPlayer * typeConfig.speed
            else if currentDy < 0 then
                -- 还没到，再跳一次
                TryJumpToUpperPlatform(enemy, typeConfig.jumpForce, dirToPlayer)
            else
                -- 玩家变成了在下方，切换到掉落追踪
                enemy.stompState = "hunt_drop"
                enemy.vx = dirToPlayer * typeConfig.speed * 1.2
            end end
        end

    elseif enemy.stompState == "approach" then
        -- 接近状态：向玩家方向移动
        enemy.vx = dirToPlayer * typeConfig.speed * 1.5
        enemy.x = enemy.x + enemy.vx * speedMultiplier * dt

        -- 到达攻击范围 → 起跳
        if dist < typeConfig.stompRange then
            enemy.stompState = "jump"
            enemy.vy = typeConfig.jumpForce
            enemy.vx = dirToPlayer * 150  -- 跳跃时较大水平速度追踪玩家
            -- 起跳特效：地面碎石飞溅
            CreateParticles(enemyCX, enemy.y + enemy.height, typeConfig.color, 15)
            CreateParticles(enemyCX - 20, enemy.y + enemy.height, {150, 130, 100}, 8)
            CreateParticles(enemyCX + 20, enemy.y + enemy.height, {150, 130, 100}, 8)
            PlaySound("explosion", 0.4)
        end

        -- 墙壁碰撞
        local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                 enemy.y + enemy.height / 2)
        if IsSolidTile(wallTile) then
            -- 撞墙也起跳
            enemy.stompState = "jump"
            enemy.vy = typeConfig.jumpForce
            enemy.vx = 0
        end

        -- 接近时也允许跳下平台追踪（不做边缘检测）

    elseif enemy.stompState == "jump" then
        -- 起跳阶段：上升中
        if enemy.vy >= 0 then
            -- 开始下落 → 切换到砸地状态
            enemy.stompState = "stomp"
            enemy.vy = 100  -- 初始下落速度
        end
        -- 水平追踪玩家（空中较强追踪）
        local trackDx = playerCX - enemyCX
        if math.abs(trackDx) > 5 then
            enemy.vx = (trackDx > 0 and 1 or -1) * 160
        end

    elseif enemy.stompState == "stomp" then
        -- 砸地阶段：快速下落
        enemy.vy = enemy.vy + GRAVITY * 2.5 * dt  -- 加速下落
        enemy.vx = 0  -- 砸下来时不水平移动

        -- 着地检测
        if enemy.isOnGround then
            -- 砸地！产生强烈震波效果
            enemy.stompState = "recover"
            enemy.stompRecoverTimer = 0.8  -- 恢复时间
            enemy.stompCooldownTimer = typeConfig.stompCooldown
            enemy.vy = 0

            -- ===== 砸地特效（大量粒子 + 多层） =====
            local groundY = enemy.y + enemy.height
            -- 中心爆炸粒子（岩石碎片）
            CreateParticles(enemyCX, groundY, {200, 150, 100}, 30)
            CreateParticles(enemyCX, groundY, typeConfig.color, 20)
            -- 左右飞溅碎石
            CreateParticles(enemyCX - 30, groundY, {180, 140, 90}, 10)
            CreateParticles(enemyCX + 30, groundY, {180, 140, 90}, 10)
            -- 震波扩散光环
            CreateParticles(enemyCX - 50, groundY, {255, 200, 100}, 6)
            CreateParticles(enemyCX + 50, groundY, {255, 200, 100}, 6)
            -- 灰尘粒子
            CreateParticles(enemyCX, groundY - 10, {160, 160, 140}, 12)

            -- ===== 砸地音效 =====
            PlaySound("explosion", 0.9)

            -- 记录砸地时间用于渲染震波
            enemy.stompLandTime = 0

            -- 震波对玩家的伤害检测（使用配置的震波范围）
            local shockwaveRange = typeConfig.shockwaveRange or 100
            local playerDist = math.abs(playerCX - enemyCX)
            local playerBottom = player.y + player.height
            local enemyBottom = enemy.y + enemy.height
            if playerDist < shockwaveRange and math.abs(playerBottom - enemyBottom) < 30 then
                if player.invincible <= 0 then
                    player.energy = player.energy - typeConfig.stompDamage
                    player.invincible = 1.5
                    player.vy = -200
                    player.vx = (player.x < enemy.x and -1 or 1) * 250
                    PlaySound("player_hit", 0.9)
                    CreateParticles(player.x + player.width / 2, player.y + player.height / 2,
                                   COLORS.GLOW_RED, 10)
                    if player.energy <= 0 then
                        PlaySound("player_death", 1.0)
                        HandleGameOver()
                    end
                end
            end
        end

    elseif enemy.stompState == "recover" then
        -- 恢复阶段：砸地后短暂停顿
        enemy.stompRecoverTimer = enemy.stompRecoverTimer - dt
        enemy.stompLandTime = (enemy.stompLandTime or 0) + dt
        enemy.vx = 0
        if enemy.stompRecoverTimer <= 0 then
            enemy.stompState = "patrol"
            enemy.vx = dirToPlayer * typeConfig.speed
        end
    end

    -- 重力和地面检测（所有状态通用）
    enemy.vy = enemy.vy + GRAVITY * dt
    enemy.y = enemy.y + enemy.vy * dt

    enemy.isOnGround = false
    local footTile = GetTile(enemy.x + enemy.width / 2, enemy.y + enemy.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((enemy.y + enemy.height + 1) / TILE_SIZE) * TILE_SIZE
        enemy.y = groundY - enemy.height
        enemy.vy = 0
        enemy.isOnGround = true
    end
end

-- 毛毛虫怪AI（平时蠕动，发现玩家后快速冲刺，能跨平台追踪玩家）
function UpdateCaterpillarAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 计算到玩家的距离
    local playerCX = player.x + player.width / 2
    local playerCY = player.y + player.height / 2
    local enemyCX = enemy.x + enemy.width / 2
    local enemyCY = enemy.y + enemy.height / 2
    local dx = playerCX - enemyCX
    local dist = math.abs(dx)
    local dirToPlayer = dx > 0 and 1 or -1

    -- 蠕动动画
    enemy.wrigglePhase = enemy.wrigglePhase + dt * (enemy.isRushing and 15 or 4)

    -- 特效计时器衰减
    if enemy.rushStartTime and enemy.rushStartTime > 0 then
        enemy.rushStartTime = enemy.rushStartTime - dt
    end
    if enemy.wallHitTime and enemy.wallHitTime > 0 then
        enemy.wallHitTime = enemy.wallHitTime - dt
    end

    -- 冲刺冷却
    if enemy.rushCooldownTimer > 0 then
        enemy.rushCooldownTimer = enemy.rushCooldownTimer - dt
    end

    -- 跨平台追猎计时器
    if enemy.platformHuntTimer and enemy.platformHuntTimer > 0 then
        enemy.platformHuntTimer = enemy.platformHuntTimer - dt
    end

    -- 跨平台追踪判断
    local needHunt, dyToPlayer = ShouldHuntPlatform(enemy, typeConfig, playerCX, playerCY, enemyCX, enemyCY)

    -- 判断是否在跨平台追踪状态中
    local isHunting = enemy.caterpillarHuntState ~= nil

    if enemy.isRushing then
        -- 冲刺状态：高速向玩家方向冲刺
        enemy.rushTimer = enemy.rushTimer + dt
        enemy.vx = enemy.rushDir * typeConfig.rushSpeed
        enemy.x = enemy.x + enemy.vx * speedMultiplier * dt

        -- 冲刺特效（尾部大量粒子 + 地面扬尘）
        local tailX = enemy.x + (enemy.rushDir > 0 and 0 or enemy.width)
        local eCY = enemy.y + enemy.height / 2
        -- 尾部拖尾粒子（每帧都有）
        CreateParticles(tailX, eCY, typeConfig.color, 3)
        -- 地面扬尘（底部）
        if math.random() > 0.3 then
            CreateParticles(enemyCX, enemy.y + enemy.height, {180, 160, 120}, 3)
        end
        -- 冲刺持续音效（间隔播放）
        if enemy.rushTimer < 0.05 or (enemy.rushTimer % 0.4 < dt) then
            PlaySound("enemy_hit", 0.3)
        end

        -- 冲刺结束条件
        local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                 enemy.y + enemy.height / 2)
        if enemy.rushTimer >= typeConfig.rushDuration or IsSolidTile(wallTile) then
            enemy.isRushing = false
            enemy.rushTimer = 0
            enemy.rushCooldownTimer = typeConfig.rushCooldown
            enemy.vx = typeConfig.speed * (math.random() > 0.5 and 1 or -1)

            -- 撞墙特效（大量碎石粒子 + 震动音效）
            if IsSolidTile(wallTile) then
                local wallX = enemy.x + (enemy.rushDir > 0 and enemy.width or 0)
                local wallCY = enemy.y + enemy.height / 2
                for i = 1, 12 do
                    local py = wallCY + (math.random() - 0.5) * enemy.height
                    CreateParticles(wallX, py, {200, 150, 100}, 2)
                end
                CreateParticles(wallX, wallCY, {255, 200, 100}, 5)
                PlaySound("explosion", 0.4)
                enemy.wallHitTime = 0.3  -- 用于渲染撞墙闪光
            end
        end

        -- 冲刺时允许掉落悬崖（跨平台追踪时不阻止，普通巡逻时阻止）
        local edgeTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 5 or -5),
                                 enemy.y + enemy.height + 5)
        if not IsSolidTile(edgeTile) and not isHunting then
            enemy.isRushing = false
            enemy.rushTimer = 0
            enemy.rushCooldownTimer = typeConfig.rushCooldown
            enemy.vx = -enemy.vx
        end

    elseif isHunting then
        -- ====== 跨平台追踪状态 ======
        if enemy.caterpillarHuntState == "drop" then
            -- 向玩家方向走，不做边缘检测，允许掉落
            enemy.vx = dirToPlayer * typeConfig.speed * 1.5
            enemy.x = enemy.x + enemy.vx * speedMultiplier * dt

            -- 墙壁碰撞：跳过去
            local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                     enemy.y + enemy.height / 2)
            if IsSolidTile(wallTile) then
                if enemy.isOnGround then
                    enemy.vy = -500  -- 小跳翻墙
                end
            end

            -- 到达玩家层 → 退出追踪
            local currentDy = playerCY - enemyCY
            if math.abs(currentDy) < TILE_SIZE * 1.5 then
                enemy.caterpillarHuntState = nil
                enemy.vx = dirToPlayer * typeConfig.speed
            end

        elseif enemy.caterpillarHuntState == "jump" then
            -- 空中追踪玩家水平位置
            local trackDx = playerCX - enemyCX
            if math.abs(trackDx) > 10 then
                enemy.vx = (trackDx > 0 and 1 or -1) * 80
            end

            -- 落地后判断
            if enemy.isOnGround and enemy.vy >= 0 then
                local currentDy = playerCY - enemyCY
                if math.abs(currentDy) < TILE_SIZE * 1.5 then
                    -- 到达玩家层
                    enemy.caterpillarHuntState = nil
                    enemy.vx = dirToPlayer * typeConfig.speed
                elseif currentDy < 0 then
                    -- 还没到上层，再跳
                    enemy.vy = -600
                    enemy.vx = dirToPlayer * 100
                else
                    -- 玩家变成了在下方
                    enemy.caterpillarHuntState = "drop"
                    enemy.vx = dirToPlayer * typeConfig.speed * 1.5
                end
            end
        end
    else
        -- ====== 普通蠕动巡逻 ======
        -- 检查是否需要跨平台追踪
        if needHunt and enemy.isOnGround then
            enemy.platformHuntTimer = typeConfig.platformHuntInterval or 3.5
            if dyToPlayer > 0 then
                -- 玩家在下方：走到边缘掉下去
                enemy.caterpillarHuntState = "drop"
                enemy.vx = dirToPlayer * typeConfig.speed * 1.5
            else
                -- 玩家在上方：起跳
                enemy.caterpillarHuntState = "jump"
                enemy.vy = -600
                enemy.vx = dirToPlayer * 100
            end
        else
            -- 蠕动巡逻：缓慢移动
            enemy.x = enemy.x + enemy.vx * speedMultiplier * dt

            -- 墙壁碰撞转向
            local wallTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 2 or -2),
                                     enemy.y + enemy.height / 2)
            if IsSolidTile(wallTile) then
                enemy.vx = -enemy.vx
            end

            -- 边缘检测（普通巡逻时不掉落）
            local edgeTile = GetTile(enemy.x + (enemy.vx > 0 and enemy.width + 5 or -5),
                                     enemy.y + enemy.height + 5)
            if not IsSolidTile(edgeTile) then
                enemy.vx = -enemy.vx
            end

            -- 发现玩家且冷却完毕 → 发起冲刺
            if dist < typeConfig.detectRange and enemy.rushCooldownTimer <= 0 then
                enemy.isRushing = true
                enemy.rushTimer = 0
                enemy.rushDir = dirToPlayer
                -- 冲刺启动特效（爆发粒子 + 地面扬尘 + 音效）
                for i = 1, 12 do
                    local angle = (i / 12) * math.pi * 2
                    local px = enemyCX + math.cos(angle) * 15
                    local py = enemy.y + enemy.height / 2 + math.sin(angle) * 10
                    CreateParticles(px, py, {255, 100 + math.random(50), 30}, 2)
                end
                CreateParticles(enemyCX, enemy.y + enemy.height, {200, 180, 120}, 6)
                PlaySound("explosion", 0.5)
                enemy.rushStartTime = 0.3  -- 用于渲染冲刺启动闪光
            end
        end
    end

    -- 重力和地面检测
    enemy.vy = enemy.vy + GRAVITY * dt
    enemy.y = enemy.y + enemy.vy * dt

    enemy.isOnGround = false
    local footTile = GetTile(enemy.x + enemy.width / 2, enemy.y + enemy.height + 1)
    if IsSolidTile(footTile) then
        local groundY = math.floor((enemy.y + enemy.height + 1) / TILE_SIZE) * TILE_SIZE
        enemy.y = groundY - enemy.height
        enemy.vy = 0
        enemy.isOnGround = true
    end
end

-- BOSS: 巨型爬虫AI
function UpdateBossGiantAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 基础移动
    UpdateCrawlerAI(enemy, dt)

    -- 计算到玩家的距离
    local playerCX = player.x + player.width/2
    local enemyCX = enemy.x + enemy.width/2
    local dx = playerCX - enemyCX
    local dist = math.abs(dx)

    -- 面向玩家
    if dx > 0 then
        enemy.vx = math.abs(enemy.vx)
    else
        enemy.vx = -math.abs(enemy.vx)
    end

    -- 跳跃攻击
    enemy.jumpTimer = enemy.jumpTimer + dt
    if enemy.jumpTimer >= typeConfig.jumpCooldown and dist < 200 then
        enemy.jumpTimer = 0
        enemy.vy = -500  -- 高跳
        CreateParticles(enemyCX, enemy.y + enemy.height, typeConfig.color, 15)
    end

    -- 召唤小怪（血量低于50%时）
    if enemy.health < enemy.maxHealth * 0.5 then
        enemy.summonTimer = enemy.summonTimer + dt
        if enemy.summonTimer >= typeConfig.summonCooldown then
            enemy.summonTimer = 0

            -- 召唤2只小爬虫
            for i = 1, 2 do
                local offset = (i == 1) and -50 or 50
                local summon = {
                    x = enemy.x + enemy.width/2 + offset,
                    y = enemy.y,
                    vx = ENEMY_TYPES.crawler.speed * (i == 1 and -1 or 1),
                    vy = -100,
                    width = ENEMY_TYPES.crawler.width,
                    height = ENEMY_TYPES.crawler.height,
                    health = ENEMY_TYPES.crawler.health,
                    maxHealth = ENEMY_TYPES.crawler.health,
                    type = "crawler",
                    spawnIndex = -1,  -- 召唤物没有对应生成点
                    animFrame = 0,
                    animTime = 0,
                    dead = false,
                    deathPhase = nil,
                    deathTimer = 0,
                    flashTime = 0,
                }
                table.insert(enemies, summon)
            end

            CreateParticles(enemyCX, enemy.y + enemy.height/2, COLORS.X_RED, 20)
            print("[MetroidFusion] BOSS summoned minions!")
        end
    end
end

-- BOSS: X核心AI
function UpdateBossCoreAI(enemy, dt)
    local typeConfig = ENEMY_TYPES[enemy.type]

    -- 获取减速倍率（冰霜效果）
    local speedMultiplier = Combat.GetEnemySpeedMultiplier(enemy)

    -- 浮动移动
    enemy.flyPhase = enemy.flyPhase + dt * 3

    -- 计算到玩家的距离
    local playerCX = player.x + player.width/2
    local playerCY = player.y + player.height/2
    local enemyCX = enemy.x + enemy.width/2
    local enemyCY = enemy.y + enemy.height/2
    local dx = playerCX - enemyCX
    local dy = playerCY - enemyCY
    local dist = math.sqrt(dx*dx + dy*dy)

    -- 保持距离的悬浮移动
    local targetDist = 150
    if dist < targetDist then
        -- 远离玩家
        enemy.vx = -dx / dist * typeConfig.speed
        enemy.vy = -dy / dist * typeConfig.speed * 0.5
    elseif dist > targetDist + 100 then
        -- 靠近玩家
        enemy.vx = dx / dist * typeConfig.speed * 0.5
        enemy.vy = dy / dist * typeConfig.speed * 0.3
    else
        -- 环绕移动
        local orbitAngle = math.atan2(dy, dx) + dt * 0.5
        enemy.vx = -math.sin(orbitAngle) * typeConfig.speed * 0.3
    end

    -- 上下浮动
    enemy.vy = enemy.vy + math.sin(enemy.flyPhase) * 50 * dt

    -- 应用减速
    enemy.x = enemy.x + enemy.vx * speedMultiplier * dt
    enemy.y = enemy.y + enemy.vy * speedMultiplier * dt

    -- 护盾机制
    if enemy.shieldActive then
        enemy.shieldTimer = enemy.shieldTimer + dt
        if enemy.shieldTimer >= typeConfig.shieldDuration then
            enemy.shieldActive = false
            enemy.shieldTimer = 0
            enemy.shieldCooldownTimer = 0
        end
    else
        enemy.shieldCooldownTimer = enemy.shieldCooldownTimer + dt
        -- 血量低于30%时激活护盾
        if enemy.health < enemy.maxHealth * 0.3 and enemy.shieldCooldownTimer >= typeConfig.shieldCooldown then
            enemy.shieldActive = true
            enemy.shieldTimer = 0
            CreateParticles(enemyCX, enemyCY, {100, 200, 255}, 20)
            print("[MetroidFusion] BOSS activated shield!")
        end
    end

    -- 多方向射击
    enemy.shootTimer = enemy.shootTimer + dt
    local shootInterval = typeConfig.shootCooldown
    if enemy.health < enemy.maxHealth * 0.5 then
        shootInterval = shootInterval * 0.6  -- 血量低时射击更快
    end

    if enemy.shootTimer >= shootInterval then
        enemy.shootTimer = 0

        -- 发射多方向弹幕
        local bulletCount = enemy.health < enemy.maxHealth * 0.3 and 8 or 5
        for i = 1, bulletCount do
            local angle = (i / bulletCount) * math.pi * 2 + enemy.flyPhase
            table.insert(enemyProjectiles, {
                x = enemyCX,
                y = enemyCY,
                vx = math.cos(angle) * 180,
                vy = math.sin(angle) * 180,
                damage = typeConfig.damage,
                lifetime = 4.0,
                type = "enemy_core",
                color = typeConfig.color,
            })
        end

        CreateParticles(enemyCX, enemyCY, typeConfig.color, 10)
    end
end

-- 竞技场 BOSS AI (Stage 8): 闪现 + 多弹幕循环
do -- Arena-only locals must not consume the main chunk's remaining local slots.
local ARENA_BOSS_SKILLS = {"scatter", "spiral", "cross", "fan"}

local function ArenaBossAxisRange(camera, screenSize, offset, levelSize, bodySize)
    local inset = math.max(0, -offset / scaleFactor)
    local viewMin = camera + inset
    local viewMax = camera + screenSize - inset - bodySize
    local margin = math.min(80, math.max(0, (viewMax - viewMin) / 2))
    local lo = math.max(viewMin + margin, TILE_SIZE * 3)
    local hi = math.min(viewMax - margin, levelSize - TILE_SIZE * 3 - bodySize)
    if lo > hi then
        -- Narrow views may not fit both margins; center in the visible part of the level.
        lo = (math.max(0, viewMin) + math.min(levelSize - bodySize, viewMax)) / 2
        hi = lo
    end
    return lo, hi
end

function UpdateArenaBossAI(boss, dt)
    if boss.dead then return end
    if not player or not player.x or not player.y then return end

    local typeConfig = ENEMY_TYPES.arena_boss

    -- 初始化 Boss 专属状态
    if not boss.arenaInit then
        boss.arenaInit = true
        boss.teleportTimer = 0
        boss.skillTimer = 0
        boss.skillIndex = 1
        boss.patternPhase = 0
        boss.spiralAngle = 0
        boss.facingRight = true
        boss.shootCooldown = typeConfig.skillCooldown
        -- Boss 无重力，不做常规物理移动
        boss.vx = 0
        boss.vy = 0
    end

    local centerX = boss.x + boss.width / 2
    local playerCX = player.x + player.width / 2
    boss.facingRight = playerCX > centerX

    -- 上下缓慢漂浮
    boss.flyPhase = (boss.flyPhase or 0) + dt * 2
    boss.y = boss.y + math.sin(boss.flyPhase) * 15 * dt

    -- 闪现逻辑：每 teleportInterval 秒闪现到玩家视野内的随机位置
    boss.teleportTimer = boss.teleportTimer + dt
    if boss.teleportTimer >= typeConfig.teleportInterval then
        boss.teleportTimer = 0

        -- 按实际可见世界范围选落点，并尽量离开旧位置至少 120px。
        local minX, maxX = ArenaBossAxisRange(cameraX, SCREEN_WIDTH, offsetX, currentLevelWidth * TILE_SIZE, boss.width)
        local minY, maxY = ArenaBossAxisRange(cameraY, SCREEN_HEIGHT, offsetY, currentLevelHeight * TILE_SIZE, boss.height)

        local attempts = 0
        local newX, newY
        repeat
            newX = minX + math.random() * (maxX - minX)
            newY = minY + math.random() * (maxY - minY)
            local dx = newX - boss.x
            local dy = newY - boss.y
            attempts = attempts + 1
        until (dx * dx + dy * dy > 120 * 120) or attempts > 10

        -- 闪现特效（旧位置消失粒子）
        CreateParticles(boss.x + boss.width / 2, boss.y + boss.height / 2, typeConfig.color, 15)

        boss.x = newX
        boss.y = newY

        -- 闪现特效（新位置出现粒子）
        CreateParticles(boss.x + boss.width / 2, boss.y + boss.height / 2, {200, 100, 255}, 15)

        print(string.format("[ArenaBoss] Teleported to (%.0f, %.0f)", newX, newY))
    end

    -- 弹幕技能循环
    boss.skillTimer = boss.skillTimer + dt
    -- 血量比例影响攻击速度：低血量时更快
    local healthRatio = boss.health / boss.maxHealth
    local cooldownMult = 0.5 + healthRatio * 0.5  -- HP满=1.0x, HP空=0.5x

    if boss.skillTimer >= typeConfig.skillCooldown * cooldownMult then
        boss.skillTimer = 0

        local skill = ARENA_BOSS_SKILLS[boss.skillIndex]
        ExecuteBossSkill(boss, skill)

        boss.skillIndex = boss.skillIndex + 1
        if boss.skillIndex > #ARENA_BOSS_SKILLS then
            boss.skillIndex = 1
        end
    end

    -- 保持spiralAngle更新（供螺旋弹幕使用）
    boss.spiralAngle = (boss.spiralAngle or 0) + dt * 3
end
end

function UpdateEnemies(dt)
    -- 游戏结束后不处理敌人碰撞
    if gameState == "gameover" then return end

    -- 每帧弹射产生的新投射物计数（性能保护）
    local ricochetThisFrame = 0

    -- 更新敌人刷新计时器
    UpdateEnemyRespawn(dt)

    for i = #enemies, 1, -1 do
        local enemy = enemies[i]
        local typeConfig = ENEMY_TYPES[enemy.type] or ENEMY_TYPES.crawler

        if enemy.dead then
            -- 死亡动画阶段处理（确保 deathTimer 已初始化）
            enemy.deathTimer = (enemy.deathTimer or 0) + dt

            if enemy.deathPhase == "flash" then
                -- 闪白阶段：0.15秒快速闪白（BOSS持续更久）
                local flashDuration = typeConfig.isBoss and 0.4 or 0.15
                if enemy.deathTimer >= flashDuration then
                    enemy.deathPhase = "explode"
                    enemy.deathTimer = 0

                    -- 生成爆炸粒子（怪物颜色 + 白色）
                    local cx = enemy.x + enemy.width/2
                    local cy = enemy.y + enemy.height/2
                    local particleCount = typeConfig.isBoss and 30 or 12

                    -- 怪物颜色粒子
                    for j = 1, particleCount do
                        local angle = math.random() * math.pi * 2
                        local speed = 80 + math.random() * 120
                        table.insert(particles, {
                            x = cx + (math.random() - 0.5) * enemy.width * 0.5,
                            y = cy + (math.random() - 0.5) * enemy.height * 0.5,
                            vx = math.cos(angle) * speed,
                            vy = math.sin(angle) * speed,
                            lifetime = 0.5 + math.random() * 0.3,
                            size = 4 + math.random() * 4,
                            color = typeConfig.color
                        })
                    end

                    -- 白色爆炸粒子
                    for j = 1, math.floor(particleCount * 0.6) do
                        local angle = math.random() * math.pi * 2
                        local speed = 60 + math.random() * 80
                        table.insert(particles, {
                            x = cx,
                            y = cy,
                            vx = math.cos(angle) * speed,
                            vy = math.sin(angle) * speed,
                            lifetime = 0.3 + math.random() * 0.2,
                            size = 3 + math.random() * 3,
                            color = {255, 255, 255}
                        })
                    end
                end
            elseif enemy.deathPhase == "explode" then
                -- 爆炸后短暂延迟，生成X寄生体
                local explodeDuration = typeConfig.isBoss and 0.3 or 0.1
                if enemy.deathTimer >= explodeDuration then
                    -- 黏液怪死亡分裂逻辑
                    if typeConfig.splitOnDeath and enemy.type == "mutant_slime" then
                        local splitCount = typeConfig.splitCount or 2
                        for s = 1, splitCount do
                            local offsetX = (s - 1 - splitCount/2) * 30
                            local miniSlime = {
                                x = enemy.x + enemy.width/2 + offsetX,
                                y = enemy.y,
                                type = "mini_slime",
                                width = ENEMY_TYPES.mini_slime.width,
                                height = ENEMY_TYPES.mini_slime.height,
                                health = ENEMY_TYPES.mini_slime.health,
                                maxHealth = ENEMY_TYPES.mini_slime.health,
                                vx = offsetX * 2,  -- 向两侧弹开
                                vy = -150,  -- 向上弹起
                                animTime = 0,
                                animFrame = 0,
                                flashTime = 0,
                                dead = false,
                                deathPhase = nil,
                                deathTimer = 0,
                                spawnIndex = -1,  -- 分裂产物不占用生成点
                                score = ENEMY_TYPES.mini_slime.score,
                            }
                            table.insert(enemies, miniSlime)
                        end
                        CreateParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, {80, 200, 100}, 12)
                        print("[MetroidFusion] Mutant slime split into " .. splitCount .. " mini slimes!")
                    else
                        -- 正常掉落X寄生体（isStageBoss在OnStageBossKilled中已掉落，跳过避免重复）
                        if not enemy.isStageBoss then
                            local parasiteCount = typeConfig.isBoss and 5 or 1
                            for p = 1, parasiteCount do
                                local offsetX = (p - 1 - parasiteCount/2) * 20
                                SpawnXParasite(enemy.x + enemy.width/2 + offsetX, enemy.y + enemy.height/2, enemy.type)
                            end
                        end
                    end

                    -- 标记生成点为inactive（触发刷新计时）
                    if enemy.spawnIndex and enemy.spawnIndex > 0 then
                        local spawnPoint = enemySpawnPoints[enemy.spawnIndex]
                        if spawnPoint then
                            spawnPoint.active = false
                            spawnPoint.killed = true   -- 标记已被击杀（精英怪刷新需要此标记）
                            spawnPoint.respawnTimer = 0
                        end
                    end

                    -- 双子Boss等待复活期间不移除，保留在enemies表中
                    if enemy.twinWaitingRevive then
                        -- 检查另一个双子是否也刚死亡（同帧/非标准路径击杀）
                        local twin = enemy.twinRef
                        if twin and twin.dead and twin.twinWaitingRevive then
                            -- 两个都在等待期 → 双杀成功
                            enemy.twinWaitingRevive = false
                            twin.twinWaitingRevive = false
                            if stageBossSystem.doorLocked then
                                stageBossSystem.doorLocked = false
                                stageBossSystem.active = false
                                stageBossSystem.boss = nil
                                stageBossSystem.twinBossA = nil
                                stageBossSystem.twinBossB = nil
                                player.gold = (player.gold or 0) + 200
                                print("[StageBoss] Both twins in waiting state → True death! Door unlocked.")
                                PlaySound("boss_defeated", 1.0)
                                ShopManager.OpenBossRewardShop(player)
                            end
                            table.remove(enemies, i)
                        else
                            enemy.deathPhase = "twin_waiting"
                            enemy.deathTimer = 0
                        end
                    else
                        table.remove(enemies, i)
                    end
                end
            elseif enemy.deathPhase == "twin_waiting" then
                -- 双子Boss等待复活阶段
                local twin = enemy.twinRef
                if not enemy.twinWaitingRevive then
                    -- twinWaitingRevive已被OnStageBossKilled清除，正常移除
                    table.remove(enemies, i)
                elseif twin and twin.dead and not twin.twinWaitingRevive then
                    -- 兜底：另一个双子也已死亡且不在等待期（可能被闪电链等非标准路径击杀）
                    -- 触发门解锁
                    enemy.twinWaitingRevive = false
                    if stageBossSystem.doorLocked then
                        stageBossSystem.doorLocked = false
                        stageBossSystem.active = false
                        stageBossSystem.boss = nil
                        stageBossSystem.twinBossA = nil
                        stageBossSystem.twinBossB = nil
                        player.gold = (player.gold or 0) + 200
                        print("[StageBoss] Twin cleanup: both dead, door unlocked (fallback).")
                        PlaySound("boss_defeated", 1.0)
                        ShopManager.OpenBossRewardShop(player)
                    end
                    table.remove(enemies, i)
                end
                -- 否则继续等待（TwinBossAI中处理复活倒计时）
            end
        else
            -- 更新闪烁
            if enemy.flashTime > 0 then
                enemy.flashTime = enemy.flashTime - dt
            end

            -- ========== Debuff 效果更新（燃烧伤害、减速计时等） ==========
            -- 无敌期间不受 debuff 伤害（阶段转换等）
            local debuffDamage = Combat.UpdateEnemyDebuffs(enemy, dt)
            if debuffDamage > 0 and not enemy.invulnerable then
                enemy.health = enemy.health - debuffDamage
                enemy.flashTime = 0.05  -- 微弱闪烁表示持续伤害

                if enemy.health <= 0 then
                    enemy.dead = true
                    enemy.deathPhase = "flash"
                    enemy.deathTimer = 0
                    PlaySound("enemy_death", 0.7)

                    -- 燃烧致死也触发吸血
                    Combat.ApplyKillBuffEffects(player)

                    -- 添加击杀积分（分数BOSS使用自己的配置）
                    local killScore = enemy.score or 10
                    player.score = player.score + killScore
                    scoreSystem.currentScore = player.score

                    -- BOSS被燃烧击杀也给予奖励
                    if enemy.isStageBoss then
                        OnStageBossKilled(enemy)
                    elseif enemy.isScoreBoss then
                        CheckScoreBossKilled(enemy)
                    end
                    -- 敌人已死，跳过后续AI更新和碰撞检测
                    goto continue_enemy_loop
                end
            end

            -- 根据类型调用不同的AI（需要有效的 player 对象）
            -- 防御性检查：如果 player 不存在或关键属性为 nil，跳过 AI 更新
            if not player or not player.x or not player.y or not player.width or not player.height then
                goto continue_enemy_loop
            end

            if enemy.type == "wobbler" then
                UpdateCrawlerAI(enemy, dt)  -- 摇摆虫使用爬行AI，靠低速和低血量体现弱
            elseif enemy.type == "crawler" then
                UpdateCrawlerAI(enemy, dt)
            elseif enemy.type == "flyer" then
                UpdateFlyerAI(enemy, dt)
            elseif enemy.type == "shooter" then
                UpdateShooterAI(enemy, dt)
            elseif enemy.type == "charger" then
                UpdateChargerAI(enemy, dt)
            elseif enemy.type == "stomper" then
                UpdateStomperAI(enemy, dt)
            elseif enemy.type == "caterpillar" then
                UpdateCaterpillarAI(enemy, dt)
            elseif enemy.type == "boss_giant" then
                UpdateBossGiantAI(enemy, dt)
            elseif enemy.type == "boss_core" then
                UpdateBossCoreAI(enemy, dt)
            elseif enemy.type == "score_boss" then
                UpdateScoreBossAI(enemy, dt)
            elseif enemy.type == "arena_boss" then
                UpdateArenaBossAI(enemy, dt)
            elseif enemy.type == "stage_boss" then
                StageBoss.UpdateAI(enemy, dt, {
                    player = player,
                    enemyProjectiles = enemyProjectiles,
                    enemies = enemies,
                    level = level,
                    Physics = Physics,
                    levelWidth = currentLevelWidth,
                    levelHeight = currentLevelHeight,
                })
            -- 隐藏关新怪物 AI
            elseif enemy.type == "mutant_slime" or enemy.type == "mini_slime" then
                UpdateSlimeAI(enemy, dt)
            elseif enemy.type == "bio_spider" then
                UpdateBioSpiderAI(enemy, dt)
            elseif enemy.type == "toxic_spitter" then
                UpdateToxicSpitterAI(enemy, dt)
            elseif enemy.type == "parasite_swarm" then
                UpdateParasiteSwarmAI(enemy, dt)
            elseif enemy.type == "experiment_x" then
                UpdateExperimentXAI(enemy, dt)
            -- 隐藏关新BOSS AI
            elseif enemy.type == "boss_nightmare" then
                UpdateBossNightmareAI(enemy, dt)
            elseif enemy.type == "boss_sax" then
                UpdateBossSaxAI(enemy, dt)
            elseif enemy.type == "boss_omega" then
                UpdateBossOmegaAI(enemy, dt)
            else
                UpdateCrawlerAI(enemy, dt)  -- 默认爬行行为
            end

            if CheckPlayerDeath() then return end

            -- 动画
            enemy.animTime = enemy.animTime + dt
            if enemy.animTime > 0.15 then
                enemy.animFrame = (enemy.animFrame + 1) % 2
                enemy.animTime = 0
            end

            -- 与玩家碰撞（XY轴翻转开启时无敌）
            -- 防御性检查：确保 player 对象及其关键属性存在
            local playerValidForCollision = player and player.x and player.y and player.width and player.height
            local playerInvincible = player and player.invincible or 0
            if playerValidForCollision and playerInvincible <= 0 then
                -- BOSS护盾激活时碰撞伤害更高（防御性检查：确保 damage 不为 nil）
                local damage = typeConfig.damage or enemy.damage or 10
                if enemy.shieldActive then
                    damage = damage * 1.5
                end

                if CheckRectCollision(player.x, player.y, player.width, player.height,
                                      enemy.x, enemy.y, enemy.width, enemy.height) then
                    -- 玩家受伤（防御性检查：确保 energy 不为 nil）
                    local currentEnergy = player.energy or 0
                    player.energy = currentEnergy - damage
                    player.invincible = 1.5
                    PlaySound("player_hit", 0.9)

                    -- 击退（BOSS击退更强）
                    local knockbackDir = (player.x or 0) < (enemy.x or 0) and -1 or 1
                    local knockbackPower = typeConfig.isBoss and 350 or 200
                    player.vx = knockbackDir * knockbackPower
                    player.vy = typeConfig.isBoss and -250 or -150

                    CreateParticles((player.x or 0) + (player.width or 0)/2, (player.y or 0) + (player.height or 0)/2,
                                   COLORS.GLOW_RED, 8)

                    if player.energy <= 0 then
                        PlaySound("player_death", 1.0)
                        HandleGameOver()
                    end
                end
            end

            if CheckPlayerDeath() then return end

            -- 与弹道碰撞
            for j = #projectiles, 1, -1 do
                local proj = projectiles[j]
                if proj.owner == "player" then
                    -- 穿透检查：跳过已命中的敌人
                    local alreadyHit = proj.hitEnemies and proj.hitEnemies[enemy]

                    if not alreadyHit and not enemy.dead and CheckRectCollision(proj.x - 4, proj.y - 4, 8, 8,
                                         enemy.x, enemy.y, enemy.width, enemy.height) then

                        -- 装甲怪物：普通子弹（beam）免疫，反弹掉落
                        if typeConfig.beamImmune and proj.type == "beam" then
                            -- 子弹反弹效果：向上弹起然后掉落
                            proj.vx = -proj.vx * 0.3 + (math.random() - 0.5) * 100
                            proj.vy = -math.abs(proj.vy) * 0.3 - 150  -- 向上弹
                            proj.owner = "deflected"  -- 标记为已弹飞，不再命中任何目标
                            proj.deflected = true
                            proj.deflectTimer = 0.6   -- 0.6秒后消失
                            -- 金属弹开特效
                            CreateParticles(proj.x, proj.y, {200, 200, 220}, 6)
                            enemy.flashTime = 0.05  -- 轻微闪烁表示命中但无伤害
                            goto continue_projectile_loop
                        end

                        -- BOSS护盾/无敌时减少伤害
                        local actualDamage = proj.damage
                        if enemy.isStageBoss then
                            local mult = StageBoss.GetDamageMultiplier(enemy, proj.x)
                            actualDamage = proj.damage * mult
                            if mult <= 0 then
                                -- 双子Boss连线外部命中：物理弹开（无论子弹类型/穿透均生效）
                                if enemy.isTwinBoss then
                                    proj.vx = -proj.vx * 0.3 + (math.random() - 0.5) * 100
                                    proj.vy = -math.abs(proj.vy) * 0.3 - 150
                                    proj.owner = "deflected"
                                    proj.deflected = true
                                    proj.deflectTimer = 0.6
                                    CreateParticles(proj.x, proj.y, {140, 100, 220}, 8)
                                    enemy.flashTime = 0.05
                                    goto continue_projectile_loop
                                end
                                CreateParticles(proj.x, proj.y, {100, 200, 255}, 8)
                            else
                                CreateParticles(proj.x, proj.y, COLORS.GLOW_BLUE, 5)
                            end
                        elseif enemy.shieldActive then
                            actualDamage = proj.damage * 0.2
                            CreateParticles(proj.x, proj.y, {100, 200, 255}, 8)  -- 护盾反弹特效
                        else
                            CreateParticles(proj.x, proj.y, COLORS.GLOW_BLUE, 5)
                        end

                        enemy.health = enemy.health - actualDamage
                        enemy.flashTime = 0.1
                        PlaySound("enemy_hit", 0.6)

                        -- ========== Buff 效果处理 ==========
                        local newProjectiles = {}
                        -- 性能保护：仅在未达弹射上限且投射物总数未满时才触发弹射
                        if ricochetThisFrame < MAX_RICOCHET_PER_FRAME and #projectiles < MAX_PLAYER_PROJECTILES then
                            Combat.ApplyProjectileBuffEffects(proj, enemy, enemies, newProjectiles)
                        else
                            -- 仍然应用非弹射效果（火焰、冰霜、闪电链）
                            local effects = proj.buffEffects or {}
                            if effects.fireDamagePerSec and effects.fireDamagePerSec > 0 then
                                enemy.debuffs = enemy.debuffs or {}
                                enemy.debuffs.fire = {
                                    damagePerSec = effects.fireDamagePerSec,
                                    duration = effects.fireDuration or 2.0,
                                    timer = 0,
                                }
                            end
                            if effects.slowPercent and effects.slowPercent > 0 then
                                enemy.debuffs = enemy.debuffs or {}
                                enemy.debuffs.ice = {
                                    slowPercent = effects.slowPercent,
                                    duration = effects.slowDuration or 2.0,
                                }
                            end
                            if effects.lightningChance and effects.lightningChance > 0 then
                                if math.random(1, 100) <= effects.lightningChance then
                                    Combat.TriggerLightningChain(enemy, enemies, effects.lightningDamage or 15)
                                end
                            end
                        end

                        -- 添加弹射产生的新投射物
                        for _, newProj in ipairs(newProjectiles) do
                            newProj.owner = "player"
                            table.insert(projectiles, newProj)
                            ricochetThisFrame = ricochetThisFrame + 1
                        end

                        -- 穿透判定：有穿透次数则不移除子弹
                        local buffEffects = proj.buffEffects or {}
                        local piercingCount = buffEffects.piercingCount or 0

                        if piercingCount > 0 then
                            -- 减少穿透次数
                            proj.buffEffects.piercingCount = piercingCount - 1
                            -- 标记已命中的敌人（避免重复命中同一敌人）
                            proj.hitEnemies = proj.hitEnemies or {}
                            proj.hitEnemies[enemy] = true
                        else
                            table.remove(projectiles, j)
                        end

                        if enemy.health <= 0 then
                            enemy.dead = true
                            enemy.deathPhase = "flash"
                            enemy.deathTimer = 0
                            PlaySound("enemy_death", typeConfig.isBoss and 1.0 or 0.8)

                            -- 添加击杀积分（分数BOSS使用自己的配置）
                            local killScore = enemy.score or typeConfig.score or 10
                            player.score = player.score + killScore
                            scoreSystem.currentScore = player.score

                            -- 击杀时触发 buff 效果（吸血等）
                            Combat.ApplyKillBuffEffects(player)

                            -- 检查是否是分数触发的 BOSS，给予随机 Buff 奖励
                            if enemy.isStageBoss then
                                OnStageBossKilled(enemy)
                                print("[StageBoss] Stage BOSS defeated: " .. (enemy.name or enemy.type) .. " +" .. killScore .. " pts")
                            elseif enemy.isScoreBoss then
                                CheckScoreBossKilled(enemy)
                                print("[MetroidFusion] Score BOSS defeated: " .. (enemy.name or enemy.type) .. " +" .. killScore .. " pts")
                            elseif typeConfig.isBoss then
                                print("[MetroidFusion] BOSS defeated: " .. enemy.type .. " +" .. killScore .. " pts")
                            end
                        end
                    end
                    ::continue_projectile_loop::
                end
            end
        end
        ::continue_enemy_loop::
    end
end

-- 更新敌人弹幕
function UpdateEnemyProjectiles(dt)
    -- 游戏结束后不处理弹幕碰撞
    if gameState == "gameover" then return end

    -- 防御性检查：确保 player 对象及其关键属性存在
    local playerValid = player and player.x and player.y and player.width and player.height

    for i = #enemyProjectiles, 1, -1 do
        local proj = enemyProjectiles[i]

        -- 追踪弹逻辑：朝向玩家调整方向（需要有效的玩家对象）
        if proj.homing and playerValid then
            local playerCX = player.x + player.width / 2
            local playerCY = player.y + player.height / 2
            local dx = playerCX - proj.x
            local dy = playerCY - proj.y
            local dist = math.sqrt(dx * dx + dy * dy)
            if dist > 1 then
                local homingStrength = proj.homingStrength or 1.0
                local targetVx = (dx / dist) * 120
                local targetVy = (dy / dist) * 120
                proj.vx = proj.vx + (targetVx - proj.vx) * homingStrength * dt
                proj.vy = proj.vy + (targetVy - proj.vy) * homingStrength * dt
            end
        end

        -- 应用重力（如果有，用于熔岩巨兽的 lava_eruption 技能）
        if proj.gravity then
            proj.vy = proj.vy + proj.gravity * dt
        end

        -- 更新位置
        proj.x = proj.x + proj.vx * dt
        proj.y = proj.y + proj.vy * dt
        proj.lifetime = proj.lifetime - dt

        -- 检查与地形碰撞（ignoreTerrain 弹幕跳过地形检测，如大猩猩投掷的炽热瓦片）
        local hitTerrain = false
        if not proj.ignoreTerrain then
            local tile = GetTile(proj.x, proj.y)
            if IsSolidTile(tile) then
                hitTerrain = true
            end
        end
        if hitTerrain then
            CreateParticles(proj.x, proj.y, proj.color or {255, 100, 100}, 3)
            table.remove(enemyProjectiles, i)
        elseif proj.lifetime <= 0 then
            table.remove(enemyProjectiles, i)
        else
            -- 检查与玩家碰撞（需要有效的玩家对象，XY轴翻转开启时无敌）
            local invincible = player and player.invincible or 0
            if playerValid and invincible <= 0 then
                -- 使用弹幕实际尺寸进行碰撞检测
                local radius = proj.radius or 4
                local projSize = radius * 2
                if CheckRectCollision(proj.x - radius, proj.y - radius, projSize, projSize,
                                     player.x, player.y, player.width, player.height) then
                    -- 防御性检查：确保 damage 和 energy 不为 nil
                    local damage = proj.damage or 10
                    local currentEnergy = player.energy or 0
                    player.energy = currentEnergy - damage
                    player.invincible = 1.0
                    PlaySound("player_hit", 0.8)

                    CreateParticles(proj.x, proj.y, COLORS.GLOW_RED, 8)
                    table.remove(enemyProjectiles, i)

                    if player.energy <= 0 then
                        PlaySound("player_death", 1.0)
                        HandleGameOver()
                    end
                end
            end
        end
    end
end

function SpawnXParasite(x, y, enemyType)
    -- 根据敌人类型生成不同X寄生体
    local parasiteType = "yellow"  -- 默认恢复能量
    if math.random() < 0.3 then
        parasiteType = "green"  -- 恢复导弹
    end

    -- 漂浮时间：2-3秒后开始吸附
    local floatDuration = 2.0 + math.random() * 1.0

    table.insert(xParasites, {
        x = x,
        y = y,
        vx = (math.random() - 0.5) * 80,
        vy = -120 + math.random() * 40,
        type = parasiteType,
        lifetime = 10.0,
        size = 14,
        pulseTime = 0,
        -- DNA 双螺旋动画相位
        helixPhase = math.random() * math.pi * 2,
        twistSpeed = 4 + math.random() * 2,  -- 扭动速度
        -- 漂浮与吸附
        floatTime = 0,            -- 已漂浮时间
        floatDuration = floatDuration,  -- 漂浮持续时间
        seeking = false,          -- 是否正在吸附
        seekSpeed = 0,            -- 吸附速度（渐进加速）
        -- 粒子轨迹
        trailTimer = 0,
    })

    print("[MetroidFusion] X Parasite spawned: " .. parasiteType .. ", float: " .. string.format("%.1f", floatDuration) .. "s")
    PlaySound("x_parasite_spawn", 0.6)
end

function UpdateXParasites(dt)
    for i = #xParasites, 1, -1 do
        local xp = xParasites[i]

        -- 更新动画时间
        xp.pulseTime = xp.pulseTime + dt
        xp.floatTime = xp.floatTime + dt
        xp.lifetime = xp.lifetime - dt

        -- 玩家位置
        local playerCenterX = player.x + player.width/2
        local playerCenterY = player.y + player.height/2
        local dx = playerCenterX - xp.x
        local dy = playerCenterY - xp.y
        local dist = math.sqrt(dx*dx + dy*dy)

        -- 阶段1：漂浮阶段（2-3秒）
        if not xp.seeking then
            -- 轻微重力 + 漂浮
            xp.vy = xp.vy + 30 * dt
            if xp.vy > 20 then xp.vy = 20 end

            -- 轻微水平摇摆
            xp.vx = xp.vx + math.sin(xp.pulseTime * 3) * 20 * dt
            xp.vx = xp.vx * 0.98  -- 阻尼

            -- 近距离时轻微排斥（保持距离感）
            if dist < 80 and dist > 10 then
                local repel = 30 * (1 - dist/80)
                xp.vx = xp.vx - (dx/dist) * repel * dt
                xp.vy = xp.vy - (dy/dist) * repel * dt
            end

            -- 漂浮时间结束，开始吸附
            if xp.floatTime >= xp.floatDuration then
                xp.seeking = true
                xp.seekSpeed = 50  -- 初始吸附速度
                print("[MetroidFusion] X Parasite starts seeking player!")
            end
        else
            -- 阶段2：吸附阶段
            -- 吸附速度逐渐加快
            xp.seekSpeed = math.min(xp.seekSpeed + 300 * dt, 400)

            -- 直接朝向玩家
            if dist > 5 then
                local dirX = dx / dist
                local dirY = dy / dist
                xp.vx = dirX * xp.seekSpeed
                xp.vy = dirY * xp.seekSpeed
            end
        end

        -- 更新位置
        xp.x = xp.x + xp.vx * dt
        xp.y = xp.y + xp.vy * dt

        -- 生成轨迹粒子（吸附时更密集）
        xp.trailTimer = xp.trailTimer + dt
        local trailInterval = xp.seeking and 0.05 or 0.15
        if xp.trailTimer >= trailInterval then
            xp.trailTimer = 0
            local color = xp.type == "yellow" and COLORS.X_YELLOW or COLORS.X_GREEN
            -- 生成小粒子作为轨迹
            table.insert(particles, {
                x = xp.x + (math.random() - 0.5) * 6,
                y = xp.y + (math.random() - 0.5) * 6,
                vx = (math.random() - 0.5) * 20,
                vy = (math.random() - 0.5) * 20,
                lifetime = 0.4,
                size = 2 + math.random() * 2,
                color = color
            })
        end

        -- 与玩家碰撞（吸收）
        local hitSize = xp.size * 0.8
        if CheckRectCollision(player.x, player.y, player.width, player.height,
                             xp.x - hitSize/2, xp.y - hitSize/2, hitSize, hitSize) then
            -- 绿色X寄生体：回复能量（生命）
            -- 黄色X寄生体：转换成金币
            if xp.type == "green" then
                player.energy = math.min(player.energy + 15, player.maxEnergy)
                PlaySound("energy_pickup", 0.8)
                print("[MetroidFusion] Green X absorbed: +15 energy, total: " .. player.energy)
            elseif xp.type == "yellow" then
                local goldAmount = 20
                player.gold = player.gold + goldAmount
                PlaySound("missile_pickup", 0.8)  -- 金币拾取音效
                print("[MetroidFusion] Yellow X absorbed: +" .. goldAmount .. " gold, total: " .. player.gold)
            end

            -- 吸收时产生更多粒子
            CreateParticles(xp.x, xp.y,
                xp.type == "yellow" and COLORS.X_YELLOW or COLORS.X_GREEN, 12)
            table.remove(xParasites, i)
        elseif xp.lifetime <= 0 then
            table.remove(xParasites, i)
        end
    end
end

function CreateParticles(x, y, color, count)
    -- 防御性检查
    if not particles or not x or not y then return end
    color = color or {255, 255, 255}
    count = count or 5

    -- 性能保护：粒子数量已达上限时减少新增量或直接跳过
    local currentCount = #particles
    if currentCount >= MAX_PARTICLES then
        return
    end
    -- 接近上限时减少生成数量
    local remaining = MAX_PARTICLES - currentCount
    if count > remaining then
        count = remaining
    end

    for i = 1, count do
        local angle = math.random() * math.pi * 2
        local speed = 50 + math.random() * 100
        table.insert(particles, {
            x = x,
            y = y,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed - 50,
            color = color,
            lifetime = 0.5 + math.random() * 0.3,
            size = 2 + math.random() * 3,
        })
    end
end

function UpdateParticles(dt)
    for i = #particles, 1, -1 do
        local p = particles[i]
        p.x = p.x + p.vx * dt
        p.y = p.y + p.vy * dt
        p.vy = p.vy + 200 * dt
        p.lifetime = p.lifetime - dt

        if p.lifetime <= 0 then
            table.remove(particles, i)
        end
    end
end

local function FollowCameraAxis(position, size, screenSize, levelSize, inset, camera)
    local minCamera = -inset
    local maxCamera = math.max(minCamera, levelSize - screenSize + inset)
    local target = math.max(minCamera, math.min(position - screenSize / 2 + size / 2, maxCamera))
    camera = camera + (target - camera) * 0.1
    -- Keep the body visible immediately after a jump, spawn or paused resize.
    local margin = math.min(24, math.max(0, (screenSize - 2 * inset - size) / 2))
    camera = math.max(position + size - screenSize + inset + margin,
        math.min(camera, position - inset - margin))
    return math.max(minCamera, math.min(camera, maxCamera))
end

function UpdateCamera()
    -- Use the render transform for both axes: tall windows crop X, short windows crop Y.
    cameraX = FollowCameraAxis(player.x, player.width, SCREEN_WIDTH, currentLevelWidth * TILE_SIZE,
        math.max(0, -offsetX / scaleFactor), cameraX)
    cameraY = FollowCameraAxis(player.y, player.height, SCREEN_HEIGHT, currentLevelHeight * TILE_SIZE,
        math.max(0, -offsetY / scaleFactor), cameraY)
end

-- ====================================================================
-- 主更新循环
-- ====================================================================

-- 每帧开始时重置输入状态（会被键盘/手柄/触摸重新设置）
function ResetInputState()
    -- 保存上一帧的下键状态（用于边沿检测）
    inputState.prevDown = inputState.down

    inputState.left = false
    inputState.right = false
    inputState.up = false
    inputState.down = false
    inputState.aim = false
    inputState.switchWeapon = false  -- 每帧重置，通过持续按键检测设置
    -- 重置按下瞬间标记（但保留持续按住状态用于检测新按下）
    inputState.jumpPressed = false
    inputState.shootPressed = false
    inputState.switchWeaponPressed = false
    inputState.downPressed = false
    inputState.downFromVirtualJoystick = false
end

function HandleUpdate(eventType, eventData)
    local dt = eventData["TimeStep"]:GetFloat()

    if gameState == "playing" and CheckPlayerDeath() then return end

    -- 更新日志触摸拖拽（所有状态通用，changelog可在菜单和游戏中打开）
    UpdateChangelogTouchDrag()


    -- 菜单状态更新
    if gameState == "menu" then
        UpdateMenu(dt)
        UpdateMenuInput()
        return
    end

    -- 致谢名单更新（画廊结尾）
    if CreditsRenderer.IsActive() then
        CreditsRenderer.Update(dt)
        -- 更新鼠标悬停状态
        local physX = input:GetMousePosition().x
        local physY = input:GetMousePosition().y
        local hmx, hmy = PhysicalToDesign(physX, physY)
        CreditsRenderer.UpdateHover(hmx, hmy)
        -- 检查按钮动作
        local action = CreditsRenderer.GetButtonAction()
        if gameMode == 'ai' and CreditsRenderer.IsFinished() then action = 'restart' end
        if action == "restart" then
            CreditsRenderer.Stop()
            CreditsRenderer.CleanupImages(nvg_)
            SetVirtualControlsVisible(true)  -- 恢复虚拟控件
            StopGalleryBGM()
            gameState = "gameover"  -- RestartGame 需要此状态才能执行
            RestartGame()
            print("[Credits] RESTART clicked, returning to menu")
        elseif action == "gallery" then
            CreditsRenderer.Stop()
            CreditsRenderer.CleanupImages(nvg_)
            SetVirtualControlsVisible(true)  -- 恢复虚拟控件
            -- 重置玩家到画廊起点
            if player then
                local spawnPoint = StageManager.GetSpawnPoint(currentLevelWidth, currentLevelHeight)
                player.x = spawnPoint.x
                player.y = spawnPoint.y
                player.vx = 0
                player.vy = 0
                player.isEntering = false
                player.isMorphBall = false
                player.isCrouching = false
                player.width = 32
                player.height = player.normalHeight
                player.onGround = true
                player.state = "idle"
                player.energy = player.maxEnergy
                player.invincible = 0.5
            end
            cameraX = 0
            cameraY = 0
            UpdateCamera()  -- Reapply crop bounds before the first frame back in the gallery.
            -- 清除BOSS警告状态（画廊无BOSS）
            bossWarningSystem.warningActive = false
            bossWarningSystem.bossSpawned = false
            bossWarningSystem.activeBoss = nil
            -- 重新初始化画廊元素和BGM
            GalleryRenderer.InitGalleryElements(nvg_)
            StartGalleryBGM()
            print("[Credits] Back to gallery clicked, resetting to Stage 12 start")
        end
        return  -- 致谢期间跳过所有游戏逻辑
    end

    -- 更新商店系统
    ShopManager.Update(dt)

    -- 更新 Buff 视觉效果（即使暂停也更新，保持动画流畅）
    BuffEffects.Update(dt)

    -- 商店打开时暂停游戏
    if ShopManager.IsGamePaused() then
        -- 只更新鼠标悬停状态，不更新游戏逻辑
        local physicalX = input:GetMousePosition().x
        local physicalY = input:GetMousePosition().y
        local mx, my = PhysicalToDesign(physicalX, physicalY)
        GameUI.shopButtonHovered = State.currentStage ~= 12 and GameUI.IsShopButtonHovered(mx, my)
        GameUI.soundButtonHovered = GameUI.IsSoundButtonHovered(mx, my)
        return
    end

    -- 道具拾取提示激活时暂停游戏（仅倒计时提示）
    if powerupPickupNotice.active then
        UpdatePowerupItems(dt)  -- 内部只做倒计时
        return
    end

    -- ====================================================================
    -- 关卡过渡处理
    -- ====================================================================
    local isTransitioning = StageManager.UpdateTransition(dt)
    if isTransitioning then
        -- 过渡中，跳过正常游戏更新
        -- 但在 fadeIn 阶段需要同时更新入场动画
        local trans = State.stageTransition
        if trans and trans.phase == "fadeIn" and player.isEntering then
            UpdateEnterAnimation(dt)
            UpdateCamera()  -- 让相机跟随下落的玩家
        end
        -- 仍然更新粒子效果以保持视觉
        UpdateParticles(dt)
        return
    end

    if gameState == "playing" then
        -- ====================================================================
        -- 入场动画处理（优先于其他逻辑）
        -- ====================================================================
        if player.isEntering then
            UpdateEnterAnimation(dt)
            -- 入场动画期间跳过正常游戏逻辑
            -- 仍然更新粒子效果和相机
            UpdateParticles(dt)
            UpdateCamera()  -- 让相机跟随下落的玩家
            return
        end

        -- 重置输入状态（每帧重新检测）
        ResetInputState()

        -- 检测键盘方向键状态（持续按住）
        if input:GetKeyDown(KEY_LEFT) or input:GetKeyDown(KEY_A) then
            inputState.left = true
        end
        if input:GetKeyDown(KEY_RIGHT) or input:GetKeyDown(KEY_D) then
            inputState.right = true
        end
        if input:GetKeyDown(KEY_UP) or input:GetKeyDown(KEY_W) then
            inputState.up = true
        end
        if input:GetKeyDown(KEY_DOWN) or input:GetKeyDown(KEY_S) then
            inputState.down = true
            -- 检测下键按下瞬间（边沿检测）
            if not inputState.prevDown then
                inputState.downPressed = true
            end
        end
        if input:GetKeyDown(KEY_L) then
            inputState.aim = true
        end
        -- 检测键盘按钮状态（持续按住 → 支持连续射击）
        if input:GetKeyDown(KEY_J) or input:GetKeyDown(KEY_Z) then
            if not inputState.shoot then
                inputState.shootPressed = true
            end
            inputState.shoot = true
        else
            inputState.shoot = false
        end
        if input:GetKeyDown(KEY_SPACE) then
            if not inputState.jump then
                inputState.jumpPressed = true
            end
            inputState.jump = true
        else
            inputState.jump = false
        end

        -- 鼠标左键：射击（仅PC端，移动端触摸会被映射为鼠标点击导致误触发）
        if not isMobile_ and input:GetMouseButtonDown(MOUSEB_LEFT) then
            if not inputState.shoot then
                inputState.shootPressed = true
            end
            inputState.shoot = true
        end

        -- 导弹模式：长按K键或鼠标右键激活
        if input:GetKeyDown(KEY_K) or input:GetKeyDown(KEY_X) or input:GetMouseButtonDown(MOUSEB_RIGHT) then
            inputState.switchWeapon = true
        end

        UpdatePlayer(dt)
        if CheckPlayerDeath() then return end

        -- 第一关路径提示：玩家长时间未向右探索时显示箭头
        if State.currentStage == 1 then
            if player.x > pathHintMaxX + TILE_SIZE then
                -- 玩家向右推进了，重置计时器
                pathHintMaxX = player.x
                pathHintIdleTimer = 0
                State.showPathHint = false
            else
                pathHintIdleTimer = pathHintIdleTimer + dt
                -- 8秒未向右推进且仍在关卡左侧60%区域内，显示箭头
                if pathHintIdleTimer >= 8.0 and player.x < currentLevelWidth * TILE_SIZE * 0.6 then
                    State.showPathHint = true
                end
            end
            -- 玩家已到达右侧区域，隐藏提示
            if player.x >= currentLevelWidth * TILE_SIZE * 0.6 then
                State.showPathHint = false
            end
        else
            State.showPathHint = false
        end

        -- 出口门碰撞检测（玩家触碰出口门时切换到下一关）
        -- 如果关底BOSS门锁激活，阻止通过
        local doorHit, doorTx, doorTy = Physics.CheckDoorCollision(
            level, player.x, player.y, player.width, player.height,
            currentLevelWidth, currentLevelHeight
        )
        if doorHit and not stageBossSystem.doorLocked then
            -- 画廊关卡：进门后触发致谢名单
            if IsGalleryStage() then
                if not CreditsRenderer.IsActive() then
                    -- 通关奖励：+10000积分（仅首次通关，回到画廊后不重复加分）
                    if not State.galleryBonusAwarded then
                        State.galleryBonusAwarded = true
                        player.score = (player.score or 0) + 10000
                        State.currentStage = 12
                        scoreSystem.scoreSaved = false
                        SaveScoreAndLoadLeaderboard()
                        print(string.format("[Stage] Gallery completion bonus: +10000, total score: %d", player.score))
                    end
                    StopGalleryBGM()
                    CreditsRenderer.InitCreditsElements(nvg_)
                    CreditsRenderer.Start()
                    -- 隐藏虚拟摇杆和按钮（制作名单期间不需要操作）
                    SetVirtualControlsVisible(false)
                    print("[Stage] Gallery door: starting credits sequence")
                end
            else
                local nextStage = (State.currentStage or 1) + 1
                if nextStage <= StageManager.TOTAL_STAGES then
                    print(string.format("[Stage] Door collision! Transitioning to Stage %d", nextStage))
                    StageManager.StartTransition(nextStage)
                else
                    print("[Stage] All stages completed!")
                end
            end
        end

        -- 关底BOSS触发区检测
        CheckStageBossTrigger()
        UpdateStageBossWarning(dt)

        UpdateProjectiles(dt)
        UpdateBombs(dt)
        UpdateEnemies(dt)
        if CheckPlayerDeath() then return end
        UpdateEnemyProjectiles(dt)
        if CheckPlayerDeath() then return end
        UpdateXParasites(dt)
        UpdatePowerupItems(dt)
        if LaserTrap then LaserTrap.Update(dt, player) end
        if CheckPlayerDeath() then return end
        UpdateParticles(dt)
        UpdateCamera()

        -- BOSS 警告系统 — 画廊关卡跳过，前6关不触发积分BOSS（从第7关开始）
        if not IsGalleryStage() then
            if (State.currentStage or 1) >= 7 then
                CheckBossWarningTrigger()
            end
            UpdateBossWarningSystem(dt)
        end

        -- 更新爆炸闪白效果
        if bombFlashEffect.active then
            bombFlashEffect.timer = bombFlashEffect.timer - dt
            if bombFlashEffect.timer <= 0 then
                bombFlashEffect.active = false
            end
        end
    end
end

-- ====================================================================
-- 渲染
-- ====================================================================

-- 战斗信息统一使用可见画布坐标，不跟随世界镜头或裁切偏移。
function DrawCombatOverlay(vg, screenWidth, screenHeight)
    local buffHeight = GameUI.DrawBuffBar(vg, player, 20, 10)
    local bossOffset = buffHeight > 0 and buffHeight + 10 or 0

    DrawBossWarning(vg, screenWidth, screenHeight)
    if stageBossSystem.active then
        if stageBossSystem.isTwinBoss then
            -- 名称、血条和阶段共占一行；两行也避开 Buff 区域。
            local twinA = stageBossSystem.twinBossA
            local twinB = stageBossSystem.twinBossB
            if twinA and not twinA.dead then
                StageBossRenderer.DrawStageBossHealthBar(vg, twinA, screenWidth, bossOffset)
            end
            if twinB and not twinB.dead then
                StageBossRenderer.DrawStageBossHealthBar(vg, twinB, screenWidth, bossOffset + 44)
            end
        elseif stageBossSystem.boss and not stageBossSystem.boss.dead then
            StageBossRenderer.DrawStageBossHealthBar(vg, stageBossSystem.boss, screenWidth, bossOffset)
        end
    end

    if stageBossSystem.warningActive then
        StageBossRenderer.DrawBossWarning(vg, screenWidth, screenHeight,
            stageBossSystem.warningTimer, stageBossSystem.warningDuration, stageBossSystem.bossName)
    end
    if State.purchaseNotification then
        local alpha = math.min(1, State.purchaseNotification.timer / 0.5)
        GameUI.DrawBuffPurchaseNotification(vg, State.purchaseNotification.buffName,
            State.purchaseNotification.buffIcon, alpha, screenWidth, screenHeight)
    end
    DrawPowerupPickupNotice(vg, screenWidth, screenHeight)
end

function HandleNanoVGRender(eventType, eventData)
    if nvg_ == nil then return end

    local graphics = GetGraphics()
    local physicalWidth = graphics:GetWidth()
    local physicalHeight = graphics:GetHeight()

    -- 更新缩放因子
    UpdateScaleFactor(physicalWidth, physicalHeight)

    -- 使用设计分辨率作为逻辑尺寸
    SCREEN_WIDTH = DESIGN_WIDTH
    SCREEN_HEIGHT = DESIGN_HEIGHT

    -- 计算顶部安全区域偏移（NO_BORDER 策略下顶部可能被裁剪）
    -- offsetY 为负值时表示顶部/底部被裁剪，需要将 HUD 下移
    local hudTopOffset = 0
    if offsetY < 0 then
        hudTopOffset = math.ceil(-offsetY / scaleFactor)  -- 转换为设计坐标
    end
    menuTopOffset = hudTopOffset  -- 同步给菜单按钮使用
    -- 计算左侧安全区域偏移（NO_BORDER 策略下左右可能被裁剪）
    -- 额外加 40px 安全边距，避免手机刘海/圆角裁切能量和导弹信息
    local hudLeftOffset = 40
    if offsetX < 0 then
        hudLeftOffset = hudLeftOffset + math.ceil(-offsetX / scaleFactor)  -- 转换为设计坐标
    end
    -- 计算底部安全区域偏移（NO_BORDER 策略下底部可能被裁剪）
    local hudBottomOffset = 0
    if offsetY < 0 then
        hudBottomOffset = math.ceil(-offsetY / scaleFactor)  -- 与顶部对称
    end
    -- 计算右侧安全区域偏移（NO_BORDER 策略下右侧可能被裁剪）
    local hudRightOffset = 0
    if offsetX < 0 then
        hudRightOffset = math.ceil(-offsetX / scaleFactor)
    end
    -- 同步给菜单按钮使用（必须在计算完成后赋值）
    menuRightOffset = hudRightOffset
    menuBottomOffset = hudBottomOffset
    HUDRenderer.SetTopOffset(hudTopOffset)
    HUDRenderer.SetLeftOffset(hudLeftOffset)
    HUDRenderer.SetBottomOffset(hudBottomOffset)
    HUDRenderer.SetRightOffset(hudRightOffset)
    GameUI.SetSafeAreaOffsets(hudTopOffset, hudBottomOffset, hudLeftOffset, hudRightOffset)

    nvgBeginFrame(nvg_, physicalWidth, physicalHeight, 1.0)

    -- 先绘制黑色背景（用于 letterbox 区域）
    nvgBeginPath(nvg_)
    nvgRect(nvg_, 0, 0, physicalWidth, physicalHeight)
    nvgFillColor(nvg_, nvgRGB(0, 0, 0))
    nvgFill(nvg_)

    -- 应用缩放和偏移变换
    nvgSave(nvg_)
    nvgTranslate(nvg_, offsetX, offsetY)
    nvgScale(nvg_, scaleFactor, scaleFactor)

    if gameState == "menu" then
        -- 绘制主菜单
        DrawMenu(nvg_)
    elseif gameState == "playing" then
        DrawGame(nvg_)

        if State.currentStage ~= 12 then
            GameUI.DrawShopButton(nvg_, player, DESIGN_WIDTH - 110 - menuRightOffset, 140, DESIGN_WIDTH, DESIGN_HEIGHT)
        end

        -- 绘制商店界面（如果打开）
        if State.buffShopOpen then
            GameUI.DrawBuffShop(nvg_, State.buffShopItems, player.gold or 0,
                State.buffShopSelectedIndex, DESIGN_WIDTH, DESIGN_HEIGHT)
        end

    elseif gameState == "gameover" then
        DrawGame(nvg_)
        HUDRenderer.DrawGameOver(nvg_)
        -- 同步按钮区域到 main.lua，用于点击检测
        restartButtonRect = HUDRenderer.GetRestartButtonRect()
    end

    -- 恢复变换
    nvgRestore(nvg_)

    -- 与世界保持相同像素比例，但以可见画布左上角为原点。
    -- 窗口改变时由本帧的尺寸直接排版，暂停也无需等待游戏更新。
    if gameState == "playing" and not CreditsRenderer.IsActive() then
        nvgSave(nvg_)
        nvgScale(nvg_, scaleFactor, scaleFactor)
        DrawCombatOverlay(nvg_, physicalWidth / scaleFactor, physicalHeight / scaleFactor)
        nvgRestore(nvg_)
    end

    -- 绘制爆炸闪白效果（在所有内容之上）
    if bombFlashEffect.active and gameState == "playing" then
        local flashProgress = bombFlashEffect.timer / bombFlashEffect.duration
        local alpha = math.floor(255 * flashProgress * flashProgress)  -- 二次衰减，更自然

        nvgBeginPath(nvg_)
        nvgRect(nvg_, 0, 0, physicalWidth, physicalHeight)
        nvgFillColor(nvg_, nvgRGBA(255, 255, 255, alpha))
        nvgFill(nvg_)
    end

    -- ====================================================================
    -- 关卡过渡动画（最上层渲染）
    -- ====================================================================
    DrawStageTransition(nvg_, physicalWidth, physicalHeight)

    nvgEndFrame(nvg_)
end

-- 绘制关卡过渡动画
function DrawStageTransition(vg, screenWidth, screenHeight)
    local transAlpha = StageManager.GetTransitionAlpha()

    if transAlpha > 0 then
        -- 黑屏淡入淡出
        local alpha = math.floor(255 * transAlpha)
        nvgBeginPath(vg)
        nvgRect(vg, 0, 0, screenWidth, screenHeight)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, alpha))
        nvgFill(vg)
    end

    -- 关卡标题
    local title, subtitle, titleAlpha = StageManager.GetStageTitle()
    if title and titleAlpha > 0 then
        local centerX = screenWidth / 2
        local centerY = screenHeight / 2
        local alpha = math.floor(255 * titleAlpha)

        -- 标题背景光晕
        local gradient = nvgRadialGradient(vg, centerX, centerY, 0, 200,
            nvgRGBA(30, 60, 100, alpha * 0.3),
            nvgRGBA(0, 0, 0, 0))
        nvgBeginPath(vg)
        nvgRect(vg, centerX - 250, centerY - 100, 500, 200)
        nvgFillPaint(vg, gradient)
        nvgFill(vg)

        -- 主标题
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 64)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

        -- 标题阴影
        nvgFillColor(vg, nvgRGBA(0, 0, 0, alpha))
        nvgText(vg, centerX + 2, centerY - 20 + 2, title, nil)

        -- 标题正文
        nvgFillColor(vg, nvgRGBA(100, 180, 255, alpha))
        nvgText(vg, centerX, centerY - 20, title, nil)

        -- 副标题
        if subtitle and subtitle ~= "" then
            nvgFontSize(vg, 28)
            nvgFillColor(vg, nvgRGBA(180, 200, 230, alpha))
            nvgText(vg, centerX, centerY + 30, subtitle, nil)
        end
    end

    -- STAGE指示器已移至DrawHUD统一管理
end

function DrawGame(vg)
    -- 背景（根据当前风格选择渲染器）
    local stageIndex = State.currentStage or 1
    local stageConfig = Level.STAGES[stageIndex]
    local currentStyle = stageConfig and stageConfig.style or "training"

    -- 画廊关卡：专用渲染流程（无战斗元素）
    if currentStyle == "gallery" then
        -- 致谢名单激活时：全屏致谢覆盖
        if CreditsRenderer.IsActive() then
            CreditsRenderer.Draw(vg)
            return
        end
        BackgroundRenderer.DrawBackground(vg)  -- Stage 1 太空背景
        GalleryRenderer.DrawGallery(vg)        -- 画廊墙壁、画框、地板
        -- 绘制出口门瓦片（只绘制 DOOR 类型，不绘制 SOLID 避免覆盖画廊装饰）
        local T = TILE_TYPES
        local startX = math.max(1, math.floor(cameraX / TILE_SIZE))
        local endX = math.min(currentLevelWidth, math.ceil((cameraX + SCREEN_WIDTH) / TILE_SIZE) + 1)
        local startY = math.max(1, math.floor(cameraY / TILE_SIZE))
        local endY = math.min(currentLevelHeight, math.ceil((cameraY + SCREEN_HEIGHT) / TILE_SIZE) + 1)
        for y = startY, endY do
            for x = startX, endX do
                if level[y] and level[y][x] == T.DOOR then
                    local sx, sy = WorldToScreen((x-1) * TILE_SIZE, (y-1) * TILE_SIZE)
                    DrawExitDoorTile(vg, sx, sy, TILE_SIZE)
                end
            end
        end
        PlayerRenderer.DrawPlayer(vg)          -- 玩家
        DrawParticles(vg)                      -- 粒子（保留跳跃等效果）
        HUDRenderer.DrawHUD(vg)                -- HUD
        return  -- 跳过所有战斗渲染
    end

    if currentStyle == "bio_lab" then
        BackgroundRenderer.DrawBioLabBackground(vg)
    else
        BackgroundRenderer.DrawBackground(vg)
    end

    -- 关卡
    DrawLevel(vg)

    -- X寄生体
    DrawXParasites(vg)

    -- 能量罐/导弹罐道具
    DrawPowerupItems(vg)

    -- 敌人
    EnemyRenderer.DrawEnemies(vg)

    -- 弹道
    DrawProjectiles(vg)

    -- 变球炸弹
    DrawBombs(vg)

    -- 敌人弹幕
    EnemyRenderer.DrawEnemyProjectiles(vg)

    -- 粒子
    DrawParticles(vg)

    -- Buff 特效（闪电链、治疗弹出等）
    BuffEffects.DrawEffects(vg, cameraX, cameraY, bgTime)

    -- 玩家
    PlayerRenderer.DrawPlayer(vg)

    -- HUD
    HUDRenderer.DrawHUD(vg)
end

-- ====================================================================
-- 更新日志系统
-- ====================================================================

-- 更新日志按钮
-- 调试按钮悬停状态（改为全局以避免局部变量限制）

function DrawChangelogButton(vg)
    local btnW = 100
    local btnH = 32
    local btnX = SCREEN_WIDTH - btnW - 10 - menuRightOffset
    local btnY = 110 + menuTopOffset  -- 适配手机安全区下移

    -- 检测鼠标悬停（转换为设计坐标）
    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local mx, my = PhysicalToDesign(physicalX, physicalY)
    changelogButtonHovered = mx >= btnX and mx <= btnX + btnW and my >= btnY and my <= btnY + btnH

    -- 按钮背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, btnX, btnY, btnW, btnH, 6)
    if changelogVisible then
        nvgFillColor(vg, nvgRGBA(80, 120, 180, 240))
    elseif changelogButtonHovered then
        nvgFillColor(vg, nvgRGBA(60, 100, 160, 240))
    else
        nvgFillColor(vg, nvgRGBA(40, 60, 100, 200))
    end
    nvgFill(vg)

    -- 按钮边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, btnX, btnY, btnW, btnH, 6)
    nvgStrokeColor(vg, nvgRGBA(100, 150, 255, 200))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 按钮文字
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 14)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    local btnText = changelogVisible and "✓ 更新日志" or "📋 更新日志"
    nvgText(vg, btnX + btnW/2, btnY + btnH/2, btnText, nil)
end

-- 更新日志窗口
function DrawChangelogWindow(vg)
    if not changelogVisible then return end

    local winW = 450
    local winH = 400
    local winX = (SCREEN_WIDTH - winW) / 2
    local winY = (SCREEN_HEIGHT - winH) / 2

    -- 半透明背景遮罩
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 150))
    nvgFill(vg)

    -- 窗口背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, winX, winY, winW, winH, 12)
    nvgFillColor(vg, nvgRGBA(25, 35, 55, 250))
    nvgFill(vg)

    -- 窗口边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, winX, winY, winW, winH, 12)
    nvgStrokeColor(vg, nvgRGBA(80, 140, 220, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 标题栏背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, winX, winY, winW, 50, 12)
    nvgFillColor(vg, nvgRGBA(40, 60, 100, 255))
    nvgFill(vg)
    -- 修正底部圆角
    nvgBeginPath(vg)
    nvgRect(vg, winX, winY + 38, winW, 12)
    nvgFillColor(vg, nvgRGBA(40, 60, 100, 255))
    nvgFill(vg)

    -- 标题
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 22)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgText(vg, winX + winW/2, winY + 25, "📋 更新日志", nil)

    -- 关闭按钮
    local closeBtnX = winX + winW - 40
    local closeBtnY = winY + 10
    local closeBtnSize = 30

    nvgBeginPath(vg)
    nvgRoundedRect(vg, closeBtnX, closeBtnY, closeBtnSize, closeBtnSize, 6)
    nvgFillColor(vg, nvgRGBA(180, 60, 60, 200))
    nvgFill(vg)

    nvgFontSize(vg, 18)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgText(vg, closeBtnX + closeBtnSize/2, closeBtnY + closeBtnSize/2, "✕", nil)

    -- 内容区域裁剪
    local contentX = winX + 15
    local contentY = winY + 60
    local contentW = winW - 30
    local contentH = winH - 100

    nvgSave(vg)
    nvgScissor(vg, contentX, contentY, contentW, contentH)

    -- 计算内容总高度（动态计算每个条目高度）
    local entryHeights = {}
    local baseEntryHeight = 35  -- 标题栏高度
    local textBoxWidth = contentW - 45  -- 文本框宽度（留出左侧高亮条和滚动条空间）
    local lineHeight = 18

    -- 预计算每个条目的高度
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 13)
    for i, entry in ipairs(changelogEntries) do
        -- 使用 nvgTextBoxBounds 计算文本高度（返回值是数组）
        local bounds = nvgTextBoxBounds(vg, 0, 0, textBoxWidth, entry.summary)
        local textHeight = 20  -- 默认高度
        if bounds and bounds[4] and bounds[2] then
            textHeight = bounds[4] - bounds[2]
        end
        entryHeights[i] = baseEntryHeight + textHeight + 15  -- 加上底部边距
    end

    -- "查看详情"按钮尺寸（放在内容最底部，随滚动）
    local detailBtnW = 120
    local detailBtnH = 32
    local detailBtnPaddingTop = 15
    local detailBtnPaddingBottom = 10
    local detailBtnTotalH = detailBtnPaddingTop + detailBtnH + detailBtnPaddingBottom

    -- 计算总高度（含底部按钮）
    local totalHeight = 0
    for i = 1, #changelogEntries do
        totalHeight = totalHeight + entryHeights[i]
    end
    totalHeight = totalHeight + detailBtnTotalH
    changelogMaxScroll = math.max(0, totalHeight - contentH)

    -- 绘制日志条目
    local offsetY = contentY - changelogScrollY
    local currentY = offsetY

    for i, entry in ipairs(changelogEntries) do
        local entryHeight = entryHeights[i]
        local entryY = currentY
        currentY = currentY + entryHeight

        -- 只绘制可见的条目
        if entryY + entryHeight > contentY and entryY < contentY + contentH then
            -- 条目背景
            nvgBeginPath(vg)
            nvgRoundedRect(vg, contentX + 5, entryY + 3, contentW - 22, entryHeight - 6, 8)
            nvgFillColor(vg, nvgRGBA(35, 50, 75, 200))
            nvgFill(vg)

            -- 版本号（左侧高亮条）
            nvgBeginPath(vg)
            nvgRoundedRect(vg, contentX + 5, entryY + 3, 5, entryHeight - 6, 2)
            nvgFillColor(vg, nvgRGBA(80, 180, 255, 255))
            nvgFill(vg)

            -- 版本标题
            nvgFontSize(vg, 16)
            nvgFillColor(vg, nvgRGBA(100, 200, 255, 255))
            nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_TOP)
            nvgText(vg, contentX + 18, entryY + 8, "v" .. entry.version, nil)

            -- 日期
            nvgFontSize(vg, 11)
            nvgFillColor(vg, nvgRGBA(150, 150, 150, 255))
            nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_TOP)
            nvgText(vg, contentX + contentW - 28, entryY + 10, entry.date, nil)

            -- 摘要（使用 nvgTextBox 自动换行）
            nvgFontSize(vg, 13)
            nvgFillColor(vg, nvgRGBA(210, 210, 210, 255))
            nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_TOP)
            nvgTextBox(vg, contentX + 18, entryY + 28, textBoxWidth, entry.summary, nil)
        end
    end

    -- "查看详情"按钮（在滚动内容最底部，最后一个条目之后）
    local detailBtnX = contentX + (contentW - detailBtnW) / 2
    local detailBtnY = currentY + detailBtnPaddingTop

    -- 记录按钮矩形供点击检测使用（仅当按钮可见且在裁剪区域内时有效）
    local btnVisible = detailBtnY + detailBtnH > contentY and detailBtnY < contentY + contentH
    if btnVisible then
        changelogDetailBtnRect = { x = detailBtnX, y = detailBtnY, w = detailBtnW, h = detailBtnH,
                                   clipTop = contentY, clipBottom = contentY + contentH }
    else
        changelogDetailBtnRect = nil
    end

    -- 只在可见时绘制
    if btnVisible then
        -- 悬停检测
        local physicalMX = input:GetMousePosition().x
        local physicalMY = input:GetMousePosition().y
        local cmx, cmy = PhysicalToDesign(physicalMX, physicalMY)
        local detailBtnHovered = cmx >= detailBtnX and cmx <= detailBtnX + detailBtnW
            and cmy >= detailBtnY and cmy <= detailBtnY + detailBtnH
            and cmy >= contentY and cmy <= contentY + contentH  -- 在裁剪区域内才算

        -- 按钮背景
        nvgBeginPath(vg)
        nvgRoundedRect(vg, detailBtnX, detailBtnY, detailBtnW, detailBtnH, 6)
        if detailBtnHovered then
            nvgFillColor(vg, nvgRGBA(60, 120, 200, 255))
        else
            nvgFillColor(vg, nvgRGBA(50, 80, 140, 220))
        end
        nvgFill(vg)

        nvgBeginPath(vg)
        nvgRoundedRect(vg, detailBtnX, detailBtnY, detailBtnW, detailBtnH, 6)
        nvgStrokeColor(vg, nvgRGBA(80, 150, 230, 255))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)

        -- 按钮文字
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 14)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgText(vg, detailBtnX + detailBtnW / 2, detailBtnY + detailBtnH / 2, "🔍 查看详情", nil)
    end

    nvgRestore(vg)

    -- 滚动条
    if changelogMaxScroll > 0 then
        local scrollBarX = winX + winW - 18
        local scrollBarY = contentY
        local scrollBarH = contentH
        local thumbH = math.max(30, scrollBarH * (contentH / totalHeight))
        local thumbY = scrollBarY + (changelogScrollY / changelogMaxScroll) * (scrollBarH - thumbH)

        -- 滚动条轨道
        nvgBeginPath(vg)
        nvgRoundedRect(vg, scrollBarX, scrollBarY, 8, scrollBarH, 4)
        nvgFillColor(vg, nvgRGBA(20, 30, 50, 200))
        nvgFill(vg)

        -- 滚动条滑块
        nvgBeginPath(vg)
        nvgRoundedRect(vg, scrollBarX, thumbY, 8, thumbH, 4)
        nvgFillColor(vg, nvgRGBA(80, 140, 220, 200))
        nvgFill(vg)
    end

    -- 底部提示
    nvgFontSize(vg, 12)
    nvgFillColor(vg, nvgRGBA(120, 120, 120, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_BOTTOM)
    nvgText(vg, winX + winW/2, winY + winH - 12, "触摸拖拽或滚轮查看更多  |  点击关闭按钮或按 ESC 关闭", nil)
end

-- 处理更新日志窗口的鼠标滚轮
function HandleChangelogScroll(dy)
    if not changelogVisible then return end
    changelogScrollY = math.max(0, math.min(changelogMaxScroll, changelogScrollY + dy * 30))
end

-- 处理更新日志窗口的点击
function HandleChangelogClick(mx, my)
    if not changelogVisible then return false end

    local winW = 450
    local winH = 400
    local winX = (SCREEN_WIDTH - winW) / 2
    local winY = (SCREEN_HEIGHT - winH) / 2

    -- 检查关闭按钮
    local closeBtnX = winX + winW - 40
    local closeBtnY = winY + 10
    local closeBtnSize = 30

    if mx >= closeBtnX and mx <= closeBtnX + closeBtnSize and
       my >= closeBtnY and my <= closeBtnY + closeBtnSize then
        changelogVisible = false
        return true
    end

    -- 点击窗口外部关闭
    if mx < winX or mx > winX + winW or my < winY or my > winY + winH then
        changelogVisible = false
        return true
    end

    -- 检查"查看详情"按钮（位置由绘制函数记录在 changelogDetailBtnRect 中）
    if changelogDetailBtnRect then
        local r = changelogDetailBtnRect
        if mx >= r.x and mx <= r.x + r.w and
           my >= r.y and my <= r.y + r.h and
           my >= r.clipTop and my <= r.clipBottom then
menuState.showToast=true;menuState.toastMessage="没有更多信息";menuState.toastTimer=2;return true
        end
    end

    -- 内容区域：启动触摸拖拽滚动
    local contentY = winY + 60
    local contentH = winH - 100
    if my >= contentY and my <= contentY + contentH then
        changelogDragging = true
        changelogDragLastY = my
    end

    return true  -- 消费点击事件，防止穿透
end

-- 更新触摸拖拽滚动（在 Update 中调用）
function UpdateChangelogTouchDrag()
    if not changelogVisible then
        changelogDragging = false
        return
    end

    -- 触摸/鼠标松开时停止拖拽
    if not input:GetMouseButtonDown(MOUSEB_LEFT) then
        changelogDragging = false
        return
    end

    if not changelogDragging then return end

    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local _, my = PhysicalToDesign(physicalX, physicalY)

    local deltaY = changelogDragLastY - my  -- 手指向上滑 = deltaY > 0 = 内容向下滚
    changelogDragLastY = my

    if math.abs(deltaY) > 0.5 then
        changelogScrollY = math.max(0, math.min(changelogMaxScroll, changelogScrollY + deltaY))
    end
end

-- ====================================================================
-- 主菜单排行榜系统
-- ====================================================================

-- 加载主菜单排行榜数据
function LoadMenuLeaderboard()
  menuLeaderboardData=bestRows()
  menuLeaderboardMyRank=1
  menuLeaderboardLoading=false
end

-- 绘制排行榜按钮（更新日志按钮下方）
function DrawLeaderboardButton(vg)
    local btnW = 100
    local btnH = 32
    local btnX = SCREEN_WIDTH - btnW - 10 - menuRightOffset
    local btnY = 150 + menuTopOffset  -- 适配手机安全区下移

    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local mx, my = PhysicalToDesign(physicalX, physicalY)
    menuLeaderboardHovered = mx >= btnX and mx <= btnX + btnW and my >= btnY and my <= btnY + btnH

    nvgBeginPath(vg)
    nvgRoundedRect(vg, btnX, btnY, btnW, btnH, 6)
    if menuLeaderboardVisible then
        nvgFillColor(vg, nvgRGBA(100, 140, 60, 240))
    elseif menuLeaderboardHovered then
        nvgFillColor(vg, nvgRGBA(80, 120, 50, 240))
    else
        nvgFillColor(vg, nvgRGBA(50, 80, 40, 200))
    end
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, btnX, btnY, btnW, btnH, 6)
    nvgStrokeColor(vg, nvgRGBA(120, 200, 80, 200))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 14)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    local btnText = menuLeaderboardVisible and "✓ 排行榜" or "🏆 排行榜"
    nvgText(vg, btnX + btnW/2, btnY + btnH/2, btnText, nil)
end

-- 绘制排行榜窗口
function DrawMenuLeaderboardWindow(vg)
    if not menuLeaderboardVisible then return end

    local winW = 500
    local winH = 460
    local winX = (SCREEN_WIDTH - winW) / 2
    local winY = (SCREEN_HEIGHT - winH) / 2

    -- 半透明遮罩
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 150))
    nvgFill(vg)

    -- 窗口背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, winX, winY, winW, winH, 12)
    nvgFillColor(vg, nvgRGBA(20, 30, 50, 250))
    nvgFill(vg)

    -- 窗口边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, winX, winY, winW, winH, 12)
    nvgStrokeColor(vg, nvgRGBA(100, 200, 80, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 标题栏
    nvgBeginPath(vg)
    nvgRoundedRect(vg, winX, winY, winW, 50, 12)
    nvgFillColor(vg, nvgRGBA(40, 70, 50, 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRect(vg, winX, winY + 38, winW, 12)
    nvgFillColor(vg, nvgRGBA(40, 70, 50, 255))
    nvgFill(vg)

    -- 标题文字
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 22)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgText(vg, winX + winW/2, winY + 25, "🏆 排行榜 TOP 10", nil)

    -- 关闭按钮
    local closeBtnX = winX + winW - 40
    local closeBtnY = winY + 10
    local closeBtnSize = 30

    nvgBeginPath(vg)
    nvgRoundedRect(vg, closeBtnX, closeBtnY, closeBtnSize, closeBtnSize, 6)
    nvgFillColor(vg, nvgRGBA(180, 60, 60, 200))
    nvgFill(vg)

    nvgFontSize(vg, 18)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgText(vg, closeBtnX + closeBtnSize/2, closeBtnY + closeBtnSize/2, "✕", nil)

    -- 内容区域
    local contentY = winY + 60

    if menuLeaderboardLoading then
        nvgFontSize(vg, 18)
        nvgFillColor(vg, nvgRGBA(150, 150, 150, 255))
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgText(vg, winX + winW/2, winY + winH/2, "加载中...", nil)
        return
    end

    if #menuLeaderboardData == 0 then
        nvgFontSize(vg, 18)
        nvgFillColor(vg, nvgRGBA(150, 150, 150, 255))
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgText(vg, winX + winW/2, winY + winH/2, "暂无排行数据", nil)
        return
    end

    -- 表头
    nvgFontSize(vg, 13)
    nvgFillColor(vg, nvgRGBA(140, 160, 180, 255))
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
    nvgText(vg, winX + 20, contentY + 6, "排名", nil)
    nvgText(vg, winX + 65, contentY + 6, "玩家", nil)
    nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_MIDDLE)
    nvgText(vg, winX + winW - 130, contentY + 6, "关卡", nil)
    nvgText(vg, winX + winW - 20, contentY + 6, "积分", nil)

    -- 分割线
    nvgBeginPath(vg)
    nvgMoveTo(vg, winX + 15, contentY + 18)
    nvgLineTo(vg, winX + winW - 15, contentY + 18)
    nvgStrokeColor(vg, nvgRGBA(80, 100, 130, 150))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 排行数据
    local rowH = 32
    local startY = contentY + 25

    for i, entry in ipairs(menuLeaderboardData) do
        local entryY = startY + (i - 1) * rowH + rowH / 2

        -- 自己高亮背景
        if entry.isMe then
            nvgBeginPath(vg)
            nvgRoundedRect(vg, winX + 12, entryY - rowH/2 + 2, winW - 24, rowH - 4, 4)
            nvgFillColor(vg, nvgRGBA(60, 100, 60, 150))
            nvgFill(vg)
        end

        -- 排名（前三名特殊颜色）
        local rankColor
        if i == 1 then
            rankColor = nvgRGBA(255, 215, 0, 255)
        elseif i == 2 then
            rankColor = nvgRGBA(192, 192, 192, 255)
        elseif i == 3 then
            rankColor = nvgRGBA(205, 127, 50, 255)
        else
            rankColor = nvgRGBA(150, 150, 150, 255)
        end

        nvgFontSize(vg, 16)
        nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, rankColor)
        nvgText(vg, winX + 20, entryY, "#" .. i, nil)

        local displayName = entry.nickname or ("玩家" .. tostring(entry.playerId):sub(-4))
        if Utf8Len(displayName) > 10 then
            displayName = Utf8Sub(displayName, 9) .. ".."
        end
        nvgFillColor(vg, entry.isMe and nvgRGBA(255, 255, 100, 255) or nvgRGBA(220, 220, 220, 255))
        nvgText(vg, winX + 65, entryY, displayName, nil)

        -- 最远关卡
        nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_MIDDLE)
        local stageText = entry.maxStage > 0 and ("Stage " .. entry.maxStage) or "-"
        nvgFillColor(vg, nvgRGBA(120, 200, 255, 255))
        nvgFontSize(vg, 14)
        nvgText(vg, winX + winW - 130, entryY, stageText, nil)

        -- 分数
        nvgFontSize(vg, 16)
        nvgFillColor(vg, nvgRGBA(255, 220, 100, 255))
        nvgText(vg, winX + winW - 20, entryY, tostring(entry.score), nil)
    end

    -- 我的排名（如果不在前10）
    local bottomY = startY + #menuLeaderboardData * rowH + 10
    if menuLeaderboardMyRank and menuLeaderboardMyRank > 10 then
        nvgFontSize(vg, 15)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(180, 180, 180, 255))
        nvgText(vg, winX + winW/2, bottomY, "你的排名: #" .. menuLeaderboardMyRank, nil)
    end

    -- 底部提示
    nvgFontSize(vg, 12)
    nvgFillColor(vg, nvgRGBA(120, 120, 120, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_BOTTOM)
    nvgText(vg, winX + winW/2, winY + winH - 12, "按积分排序  |  点击关闭按钮或按 ESC 关闭", nil)
end

-- 处理排行榜窗口的点击
function HandleLeaderboardClick(mx, my)
    if not menuLeaderboardVisible then return false end

    local winW = 500
    local winH = 460
    local winX = (SCREEN_WIDTH - winW) / 2
    local winY = (SCREEN_HEIGHT - winH) / 2

    -- 关闭按钮
    local closeBtnX = winX + winW - 40
    local closeBtnY = winY + 10
    local closeBtnSize = 30

    if mx >= closeBtnX and mx <= closeBtnX + closeBtnSize and
       my >= closeBtnY and my <= closeBtnY + closeBtnSize then
        menuLeaderboardVisible = false
        return true
    end

    -- 窗口外部关闭
    if mx < winX or mx > winX + winW or my < winY or my > winY + winH then
        menuLeaderboardVisible = false
        return true
    end

    return true  -- 消费点击
end

function DrawLevel(vg)
    -- 计算可见瓦片范围
    local startX = math.floor(cameraX / TILE_SIZE)
    local endX = math.ceil((cameraX + SCREEN_WIDTH) / TILE_SIZE) + 1
    local startY = math.floor(cameraY / TILE_SIZE)
    local endY = math.ceil((cameraY + SCREEN_HEIGHT) / TILE_SIZE) + 1

    startX = math.max(1, startX)
    endX = math.min(currentLevelWidth, endX)
    startY = math.max(1, startY)
    endY = math.min(currentLevelHeight, endY)

    local T = TILE_TYPES

    for y = startY, endY do
        for x = startX, endX do
            local tile = level[y][x]
            if tile ~= T.AIR then
                local screenX, screenY = WorldToScreen((x-1) * TILE_SIZE, (y-1) * TILE_SIZE)

                -- 根据瓦片类型选择绘制函数（使用 TileRenderer 模块，支持风格切换）
                if tile == T.STONE then
                    TileRenderer.DrawStyledStoneTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.BREAKABLE then
                    TileRenderer.DrawStyledBreakableTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.METAL then
                    TileRenderer.DrawStyledMetalTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.ICE then
                    TileRenderer.DrawStyledIceTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.LAVA then
                    TileRenderer.DrawStyledLavaTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.ORGANIC then
                    TileRenderer.DrawStyledOrganicTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.SPIKE_UP then
                    TileRenderer.DrawSpikeTile(vg, screenX, screenY, TILE_SIZE, true)
                elseif tile == T.SPIKE_DOWN then
                    TileRenderer.DrawSpikeTile(vg, screenX, screenY, TILE_SIZE, false)
                elseif tile == T.CRACKED then
                    TileRenderer.DrawCrackedTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.MISSILE_ONLY then
                    TileRenderer.DrawMissileOnlyTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.HIDDEN_BREAKABLE then
                    -- 隐藏可破坏瓦片：显示为普通金属板（支持风格切换）
                    TileRenderer.DrawStyledMetalTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.SECRET_PASSAGE then
                    -- 秘密通道：暗黑色通道口
                    TileRenderer.DrawSecretPassageTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.REVEALED_BREAKABLE then
                    -- 揭示后的可破坏瓦片：红色警告 + 明显裂纹
                    TileRenderer.DrawRevealedBreakableTile(vg, screenX, screenY, TILE_SIZE, x, y)
                elseif tile == T.DOOR then
                    -- 教程关卡出口门：绿色发光门
                    DrawExitDoorTile(vg, screenX, screenY, TILE_SIZE)
                end
            end
        end
    end

    -- 绘制激光陷阱（瓦片之上、门之前）
    if LaserTrap and LaserTrapRenderer and #LaserTrap.traps > 0 then
        LaserTrapRenderer.Draw(vg, LaserTrap.traps, cameraX, cameraY, DESIGN_WIDTH, DESIGN_HEIGHT)
    end

    -- 绘制门
    for _, door in ipairs(doors) do
        local screenX, screenY = WorldToScreen(door.x * TILE_SIZE, (door.tileY - door.height) * TILE_SIZE)
        DrawDoor(vg, screenX, screenY, TILE_SIZE, door.height * TILE_SIZE, door.open, door.color)
    end
end
function DrawDoor(vg, x, y, width, height, isOpen, color)
    local doorColor = color == "green" and COLORS.DOOR or COLORS.GLOW_RED

    -- 门框
    nvgBeginPath(vg)
    nvgRect(vg, x - 4, y - 4, width + 8, height + 8)
    nvgFillColor(vg, nvgRGBA(COLORS.METAL_LIGHT[1], COLORS.METAL_LIGHT[2], COLORS.METAL_LIGHT[3], 255))
    nvgFill(vg)

    if not isOpen then
        -- 关闭的门
        nvgBeginPath(vg)
        nvgRect(vg, x, y, width, height)
        nvgFillColor(vg, nvgRGBA(doorColor[1], doorColor[2], doorColor[3], 255))
        nvgFill(vg)

        -- 发光效果
        DrawGlow(vg, x + width/2, y + height/2, 20, doorColor[1], doorColor[2], doorColor[3], 100)
    end
end

-- 绘制教程关卡出口门瓦片（绿色=可通行 / 红色=锁定）
function DrawExitDoorTile(vg, x, y, size)
    -- 门框背景（深色金属）
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(30, 40, 50, 255))
    nvgFill(vg)

    -- 门本体颜色：锁定时红色，解锁时绿色
    local doorColor, stripeColor
    if stageBossSystem.doorLocked then
        doorColor = COLORS.GLOW_RED or {255, 60, 60}
        stripeColor = {255, 150, 150, 200}
    else
        doorColor = COLORS.DOOR
        stripeColor = {150, 255, 180, 200}
    end
    nvgBeginPath(vg)
    nvgRect(vg, x + 4, y + 2, size - 8, size - 4)
    nvgFillColor(vg, nvgRGBA(doorColor[1], doorColor[2], doorColor[3], 255))
    nvgFill(vg)

    -- 中心发光条纹
    nvgBeginPath(vg)
    nvgRect(vg, x + size/2 - 2, y + 4, 4, size - 8)
    nvgFillColor(vg, nvgRGBA(stripeColor[1], stripeColor[2], stripeColor[3], stripeColor[4]))
    nvgFill(vg)

    -- 发光效果
    DrawGlow(vg, x + size/2, y + size/2, 20, doorColor[1], doorColor[2], doorColor[3], 120)

    -- 锁定状态：绘制锁头图标
    if stageBossSystem.doorLocked then
        nvgBeginPath(vg)
        nvgRoundedRect(vg, x + size/2 - 5, y + size/2 - 2, 10, 8, 2)
        nvgFillColor(vg, nvgRGBA(200, 180, 50, 220))
        nvgFill(vg)
        nvgBeginPath(vg)
        nvgArc(vg, x + size/2, y + size/2 - 3, 4, math.pi, 0, 2)
        nvgStrokeWidth(vg, 2)
        nvgStrokeColor(vg, nvgRGBA(200, 180, 50, 220))
        nvgStroke(vg)
    end
end


function DrawProjectiles(vg)
    for _, proj in ipairs(projectiles) do
        local screenX, screenY = WorldToScreen(proj.x, proj.y)

        -- ========== 先绘制 Buff 效果（作为底层光效） ==========
        if proj.buffEffects then
            BuffEffects.DrawProjectileEffects(vg, proj, screenX, screenY, bgTime)
        end

        if proj.type == "beam" then
            -- 光束（蓝色能量弹）
            DrawGlow(vg, screenX, screenY, 12, COLORS.GLOW_BLUE[1], COLORS.GLOW_BLUE[2], COLORS.GLOW_BLUE[3], 200)
            nvgBeginPath(vg)
            nvgCircle(vg, screenX, screenY, 4)
            nvgFillColor(vg, nvgRGBA(200, 230, 255, 255))
            nvgFill(vg)
        else
            -- 导弹（红色）
            DrawGlow(vg, screenX, screenY, 15, COLORS.GLOW_RED[1], COLORS.GLOW_RED[2], COLORS.GLOW_RED[3], 200)

            -- 导弹形状
            local angle = math.atan2(proj.vy, proj.vx)
            nvgSave(vg)
            nvgTranslate(vg, screenX, screenY)
            nvgRotate(vg, angle)

            nvgBeginPath(vg)
            nvgMoveTo(vg, 8, 0)
            nvgLineTo(vg, -6, -4)
            nvgLineTo(vg, -4, 0)
            nvgLineTo(vg, -6, 4)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(COLORS.GLOW_RED[1], COLORS.GLOW_RED[2], COLORS.GLOW_RED[3], 255))
            nvgFill(vg)

            nvgRestore(vg)
        end
    end
end

-- 绘制变球炸弹
function DrawBombs(vg)
    for _, bomb in ipairs(bombs) do
        local screenX, screenY = WorldToScreen(bomb.x, bomb.y)

        -- 炸弹闪烁效果（越接近爆炸闪烁越快）
        local flashSpeed = 4 + (BOMB_FUSE_TIME - bomb.timer) * 8
        local flash = math.sin(bomb.flashTimer * flashSpeed) > 0

        -- 炸弹颜色（闪烁时变亮）
        local baseR, baseG, baseB = 255, 100, 50
        if flash then
            baseR, baseG, baseB = 255, 200, 100
        end

        -- 外发光
        local glowIntensity = 150 + (flash and 50 or 0)
        DrawGlow(vg, screenX, screenY - 6, 20, baseR, baseG, baseB, glowIntensity)

        -- 炸弹主体（圆形）
        nvgBeginPath(vg)
        nvgCircle(vg, screenX, screenY - 6, 8)
        nvgFillColor(vg, nvgRGBA(baseR, baseG, baseB, 255))
        nvgFill(vg)

        -- 炸弹高光
        nvgBeginPath(vg)
        nvgCircle(vg, screenX - 2, screenY - 9, 3)
        nvgFillColor(vg, nvgRGBA(255, 255, 200, 180))
        nvgFill(vg)

        -- 倒计时指示器（顶部小圆点）
        local timerRatio = bomb.timer / BOMB_FUSE_TIME
        local indicatorR = flash and 255 or 200
        local indicatorG = flash and 50 or 30
        nvgBeginPath(vg)
        nvgCircle(vg, screenX, screenY - 16, 3 * timerRatio + 1)
        nvgFillColor(vg, nvgRGBA(indicatorR, indicatorG, 0, 255))
        nvgFill(vg)
    end
end

function DrawXParasites(vg)
    for _, xp in ipairs(xParasites) do
        local screenX, screenY = WorldToScreen(xp.x, xp.y)
        local pulse = math.sin(xp.pulseTime * 6) * 0.2 + 1
        local size = xp.size * pulse

        local color = xp.type == "yellow" and COLORS.X_YELLOW or COLORS.X_GREEN
        local phase = xp.helixPhase + xp.pulseTime * xp.twistSpeed

        -- 吸附时效果增强
        local intensity = xp.seeking and 1.3 or 1.0
        local glowSize = xp.seeking and (size * 2.5) or (size * 2)

        -- 多层外发光（更丰富的光晕效果）
        DrawGlow(vg, screenX, screenY, glowSize * 1.5, color[1], color[2], color[3], 60)
        DrawGlow(vg, screenX, screenY, glowSize, color[1], color[2], color[3], 120 * intensity)

        -- ========================================
        -- DNA 双螺旋 X 形状
        -- ========================================
        local armLength = size * 0.9  -- X臂长度
        local nodeCount = 5           -- 每条臂上的节点数
        local helixAmplitude = size * 0.25  -- 螺旋振幅

        nvgSave(vg)
        nvgTranslate(vg, screenX, screenY)

        -- 绘制4条DNA螺旋臂（组成X形状）
        local armAngles = { -45, 45, 135, 225 }  -- 4个方向

        for _, angle in ipairs(armAngles) do
            local rad = math.rad(angle)
            local dirX = math.cos(rad)
            local dirY = math.sin(rad)
            -- 垂直于臂方向的偏移向量
            local perpX = -dirY
            local perpY = dirX

            -- DNA双螺旋：两条交织的链
            for strand = 1, 2 do
                local strandPhase = phase + (strand - 1) * math.pi

                nvgBeginPath(vg)
                for i = 0, nodeCount do
                    local t = i / nodeCount
                    local baseX = dirX * armLength * t
                    local baseY = dirY * armLength * t

                    -- 螺旋偏移
                    local helixOffset = math.sin(strandPhase + t * math.pi * 2) * helixAmplitude * t
                    local px = baseX + perpX * helixOffset
                    local py = baseY + perpY * helixOffset

                    if i == 0 then
                        nvgMoveTo(vg, px, py)
                    else
                        nvgLineTo(vg, px, py)
                    end
                end

                -- 链条渐变颜色
                local alpha = strand == 1 and 255 or 180
                nvgStrokeColor(vg, nvgRGBA(color[1], color[2], color[3], alpha))
                nvgStrokeWidth(vg, 2.5 * intensity)
                nvgLineCap(vg, NVG_ROUND)
                nvgStroke(vg)
            end

            -- DNA 碱基对连接线（横向连接两条链）
            for i = 1, nodeCount - 1 do
                local t = i / nodeCount
                local baseX = dirX * armLength * t
                local baseY = dirY * armLength * t

                local offset1 = math.sin(phase + t * math.pi * 2) * helixAmplitude * t
                local offset2 = math.sin(phase + math.pi + t * math.pi * 2) * helixAmplitude * t

                local x1 = baseX + perpX * offset1
                local y1 = baseY + perpY * offset1
                local x2 = baseX + perpX * offset2
                local y2 = baseY + perpY * offset2

                nvgBeginPath(vg)
                nvgMoveTo(vg, x1, y1)
                nvgLineTo(vg, x2, y2)
                nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 100))
                nvgStrokeWidth(vg, 1.5)
                nvgStroke(vg)
            end
        end

        -- 中心核心（发光核心）
        local coreSize = size * 0.35
        local corePulse = math.sin(xp.pulseTime * 10) * 0.2 + 1

        nvgBeginPath(vg)
        nvgCircle(vg, 0, 0, coreSize * corePulse * intensity)
        nvgFillColor(vg, nvgRGBA(color[1], color[2], color[3], 255))
        nvgFill(vg)

        -- 核心高光
        nvgBeginPath(vg)
        nvgCircle(vg, -coreSize * 0.3, -coreSize * 0.3, coreSize * 0.4)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, 200))
        nvgFill(vg)

        -- 吸附时添加额外能量环
        if xp.seeking then
            local ringPhase = xp.pulseTime * 8
            local ringRadius = size * 0.8 + math.sin(ringPhase) * size * 0.2

            nvgBeginPath(vg)
            nvgCircle(vg, 0, 0, ringRadius)
            nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 150))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)

            -- 旋转的能量点
            for j = 1, 4 do
                local dotAngle = ringPhase + j * math.pi / 2
                local dotX = math.cos(dotAngle) * ringRadius
                local dotY = math.sin(dotAngle) * ringRadius

                nvgBeginPath(vg)
                nvgCircle(vg, dotX, dotY, 3)
                nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
                nvgFill(vg)
            end
        end

        nvgRestore(vg)
    end
end

function DrawParticles(vg)
    for _, p in ipairs(particles) do
        local screenX, screenY = WorldToScreen(p.x, p.y)
        local alpha = (p.lifetime / 0.8) * 255

        nvgBeginPath(vg)
        nvgCircle(vg, screenX, screenY, p.size)
        nvgFillColor(vg, nvgRGBA(p.color[1], p.color[2], p.color[3], alpha))
        nvgFill(vg)
    end
end

-- 调试：绘制手柄状态（增强版 - 显示所有轴和按钮的原始值）

-- ====================================================================
-- 虚拟控制（移动端）
-- ====================================================================

function CreateGameHUD()
    -- 先初始化 VirtualControls 使用游戏的设计分辨率
    require "urhox-libs.UI.VirtualControls"
    VirtualControls.Initialize(DESIGN_WIDTH, DESIGN_HEIGHT)

    GameHUD.Initialize()

    -- 检测平台
    local platform = GetPlatform()
    isMobile_ = (platform == "Android" or platform == "iOS")

    -- 禁用 GameHUD 的默认按钮，我们自己创建统一布局的按钮
    local hud = GameHUD.Create({
        enableJump = false,  -- 禁用默认 Jump 按钮
        enableShoot = false,
    })

    joystick_ = hud.joystick

    -- ====================================================================
    -- 移动端控制按钮布局（右下角区域）
    -- ====================================================================
    -- 优化布局设计（参考银河战士/恶魔城类游戏）:
    --   采用经典的菱形布局，类似任天堂 ABXY
    --
    --              [变球]
    --      [导弹]          [Jump]
    --              [射击]
    --
    -- 主按钮（Jump/射击）大，辅助按钮（导弹/变球）小
    -- ====================================================================

    if isMobile_ then
        -- 统一按钮大小（所有按钮使用相同尺寸）
        local btnRadius = 62        -- 统一按钮半径
        local spacing = btnRadius * 2.2  -- 按钮圆心间距 = 2.2倍半径
        local centerX = -210        -- 菱形中心X（从右边算起，往左移避免右侧裁剪）
        local centerY = -230        -- 菱形中心Y（从底部算起，往上移避免底部裁剪）
        local hSpacing = spacing    -- 水平间距
        local vSpacing = spacing    -- 垂直间距

        -- Jump 按钮 - 右侧
        jumpButton_ = VirtualControls.CreateButton({
            position = Vector2(centerX + hSpacing, centerY),
            alignment = {HA_RIGHT, VA_BOTTOM},
            radius = btnRadius,
            label = "Jump",
            opacity = 0.5,
            activeOpacity = 0.85,
            alwaysShow = true,
            color = {100, 150, 255},  -- 蓝色
            pressedColor = {150, 200, 255},
        })

        -- 射击按钮（Fire）- 下方
        shootButton_ = VirtualControls.CreateButton({
            position = Vector2(centerX, centerY + vSpacing),
            alignment = {HA_RIGHT, VA_BOTTOM},
            radius = btnRadius,
            label = "射击",
            opacity = 0.5,
            activeOpacity = 0.85,
            alwaysShow = true,
            color = {255, 100, 100},  -- 红色
            pressedColor = {255, 150, 150},
        })

        -- 导弹按钮（Missile）- 左侧
        missileButton_ = VirtualControls.CreateButton({
            position = Vector2(centerX - hSpacing, centerY),
            alignment = {HA_RIGHT, VA_BOTTOM},
            radius = btnRadius,
            label = "导弹",
            opacity = 0.5,
            activeOpacity = 0.8,
            alwaysShow = true,
            color = {255, 180, 50},  -- 橙色
            pressedColor = {255, 220, 100},
        })

        -- 变球按钮（Morph）- 上方
        morphButton_ = VirtualControls.CreateButton({
            position = Vector2(centerX, centerY - vSpacing),
            alignment = {HA_RIGHT, VA_BOTTOM},
            radius = btnRadius,
            label = "变球",
            opacity = 0.5,
            activeOpacity = 0.8,
            alwaysShow = true,
            color = {180, 100, 255},  -- 紫色
            pressedColor = {220, 150, 255},
            on_press = function()
                ToggleMorphBall()
            end,
        })

        print("[MetroidFusion] Mobile controls created: Diamond layout (Jump/Fire/Missile/Morph)")
    else
        -- PC端：射击通过鼠标左键，不需要虚拟按钮
        print("[MetroidFusion] PC controls: Keyboard + Mouse")
    end

    print("[MetroidFusion] GameHUD created, isMobile=" .. tostring(isMobile_))
end

-- 显示/隐藏虚拟摇杆和按钮（制作名单等全屏覆盖场景使用）
function SetVirtualControlsVisible(visible)
    if joystick_ then
        joystick_.visible = visible
        joystick_:_updateShouldShow()
    end
    local buttons = { jumpButton_, shootButton_, missileButton_, morphButton_ }
    for _, btn in ipairs(buttons) do
        if btn then
            btn._shouldShow = visible
        end
    end
end

-- 重新开始游戏（供按钮和 R 键调用）
-- 回到启动界面，重置所有角色状态，完全重新从第一关开始
function RestartGame()
    if gameState ~= "gameover" then return end

    -- ====== 1. 切换到菜单状态 ======
    gameState = "menu"
    print("[MetroidFusion] Returning to menu, resetting all state...")

    -- ====== 2. 音乐切换：停止游戏BGM/画廊BGM，播放菜单BGM ======
    if State.bgmSource then
        State.bgmSource:Stop()
    end
    if State.bgmNode then
        State.bgmNode:Remove()
        State.bgmNode = nil
        State.bgmSource = nil
    end
    StopGalleryBGM()
    -- 清理画廊和致谢渲染资源
    if nvg_ then
        GalleryRenderer.CleanupImages(nvg_)
        CreditsRenderer.CleanupImages(nvg_)
    end
    -- 重新播放菜单BGM
    if scene_ then
        local menuBgm = cache:GetResource("Sound", "audio/newbackground-atart.ogg")
        if menuBgm then
            menuBgm.looped = true
            menuState.bgmNode = scene_:CreateChild("MenuBGM")
            menuState.bgmSource = menuState.bgmNode:CreateComponent("SoundSource")
            menuState.bgmSource.soundType = "Music"
            menuState.bgmSource.gain = 0.8
            menuState.bgmSource:Play(menuBgm)
        end
    end

    -- ====== 3. 完全重置玩家状态（恢复到初始值） ======
    player.energy = 99
    player.maxEnergy = 99
    player.missiles = 30
    player.maxMissiles = 30
    player.health = 100
    player.maxHealth = 100
    player.invincible = 0
    player.score = 0
    player.gold = 0
    player.vx = 0
    player.vy = 0
    player.width = 32
    player.height = player.normalHeight
    player.onGround = false
    player.facing = 1
    player.state = "idle"
    player.animFrame = 0
    player.animTime = 0
    player.isCrouching = false
    player.isMorphBall = false
    player.morphBallRotation = 0
    player.isSpinJumping = false
    player.spinRotation = 0
    player.isLedgeGrabbing = false
    player.isLedgeClimbing = false
    player.isWallClimbing = false
    player.frozen = 0
    player.shootCooldown = 0
    player.bombCooldown = 0
    player.currentWeapon = "beam"
    player.aimAngle = 0
    player.isAiming = false
    player.jumpBufferTime = 0
    player.wallJumpCoyoteTime = 0
    player.lastWallSide = 0
    player.wallJumpCooldown = 0
    player.lastAction = ""

    -- 清除已获得的道具（Buff 和装备）
    player.buffs = {}
    player.buffEffects = {}
    player.equipment = {nil, nil, nil, nil, nil, nil}

    -- ====== 4. 重置积分系统 ======
    scoreSystem.currentScore = 0
    scoreSystem.scoreSaved = false
    scoreSystem.showLeaderboard = false
    scoreSystem.rankList = {}
    scoreSystem.myRank = nil

    -- ====== 5. 重置关卡到第1关 ======
    State.currentStage = 1
    State.currentLevelIndex = 1
    State.secretExitFound = false
    State.secretExitRevealed = false
    State.showPathHint = false
    State.galleryBonusAwarded = false

    -- 重置激光陷阱
    if LaserTrap then LaserTrap.Reset() end

    local retLevel, retW, retH = StageManager.InitStage(1, LEVEL_WIDTH, LEVEL_HEIGHT)
    level = retLevel
    currentLevelWidth = retW
    currentLevelHeight = retH

    -- 重置瓦片渲染风格为第1关
    local stageConfig = Level.STAGES[1]
    local currentStyle = stageConfig and stageConfig.style or "training1"
    TileRenderer.SetTileStyle(currentStyle)

    -- 重置背景
    BackgroundRenderer.InitBackgroundElements()

    -- 重置瓦片耐久度
    tileHealth = {}

    -- ====== 6. 重置玩家位置 ======
    local spawnPoint = StageManager.GetSpawnPoint(retW, retH)
    player.x = spawnPoint.x
    player.y = spawnPoint.y

    -- ====== 7. 清空并重新生成所有游戏对象 ======
    enemies = {}
    projectiles = {}
    enemyProjectiles = {}
    bombs = {}
    bombFlashEffect.active = false
    bombFlashEffect.timer = 0
    xParasites = {}
    powerupItems = {}
    particles = {}

    SpawnEnemies()
    SpawnPowerupItems()

    -- ====== 8. 重置BOSS系统 ======
    bossWarningSystem.bossCount = 0
    bossWarningSystem.nextThreshold = 500
    bossWarningSystem.warningActive = false
    bossWarningSystem.warningTimer = 0
    bossWarningSystem.scrollOffset = 0
    bossWarningSystem.bossSpawned = false
    bossWarningSystem.activeBoss = nil
    bossWarningSystem.lastBossType = nil
    InitStageBossSystem()

    -- ====== 9. 重置商店系统 ======
    ShopManager.Reset()

    -- ====== 10. 重置路径提示 ======
    pathHintIdleTimer = 0
    pathHintMaxX = 0

    -- ====== 11. 重置按钮状态 ======
    restartButtonRect = nil
    restartButtonHovered = false

    -- ====== 12. 重置菜单过渡动画状态（确保菜单可正常再次过渡） ======
    menuState.transition.active = false
    menuState.transition.phase = 0
    menuState.transition.timer = 0
    menuState.transition.blinkCount = 0
    menuState.transition.blinkVisible = true
    menuState.transition.logoOffsetY = 0
    menuState.transition.textOffsetY = 0
    menuState.transition.shipOffsetX = 0
    menuState.transition.shipFlameScale = 1.0
    menuState.transition.fadeAlpha = 0
    menuState.soundPlayed = false

    -- ====== 13. 初始化入场动画（菜单过渡完成后播放） ======
    InitEnterAnimation()

    -- ====== 14. 重置相机位置 ======
    cameraX = math.max(0, player.x - DESIGN_WIDTH / 2)
    cameraY = math.max(0, player.y - DESIGN_HEIGHT / 2)


    print("[MetroidFusion] Full reset complete, back to menu!")
end

-- 切换变球形态（供虚拟按钮调用）
function ToggleMorphBall()
    if not player then return end

    if player.isMorphBall then
        -- 尝试退出球体模式
        local headCheckY = player.y - (player.normalHeight - player.morphBallHeight)
        local headTile = GetTile(player.x + player.width / 2, headCheckY)
        if not IsSolidTile(headTile) then
            player.isMorphBall = false
            player.lastAction = "Exit Morph Ball!"

            local heightDiff = player.normalHeight - player.morphBallHeight
            player.y = player.y - heightDiff
            player.height = player.normalHeight
            player.width = 32

            CreateParticles(player.x + player.width/2, player.y + player.height/2, COLORS.VISOR, 12)
            print("[MetroidFusion] Exited Morph Ball mode via button!")
        else
            player.lastAction = "No space to exit!"
        end
    else
        -- 进入球体模式（需要在地面）
        if player.onGround then
            player.isMorphBall = true
            player.lastAction = "Morph Ball!"

            local heightDiff = player.height - player.morphBallHeight
            player.y = player.y + heightDiff
            player.height = player.morphBallHeight
            player.width = player.morphBallHeight

            player.isCrouching = false
            CreateParticles(player.x + player.width/2, player.y + player.height/2, COLORS.VISOR, 12)
            print("[MetroidFusion] Entered Morph Ball mode via button!")
        end
    end
end

-- ====================================================================
-- 关卡切换处理
-- ====================================================================

-- 处理关卡切换（由 StageManager 回调调用）
function HandleStageChange(targetStage)
    local stageName = StageManager.GetStageName(targetStage)
    print(string.format("[MetroidFusion] Switching to Stage %d (%s)...", targetStage, stageName))

    -- 更新当前关卡状态
    State.currentStage = targetStage
    State.currentLevelIndex = targetStage

    -- 清空实体
    enemies = {}
    projectiles = {}
    enemyProjectiles = {}
    xParasites = {}
    powerupItems = {}
    particles = {}
    bombs = {}
    doors = {}
    tileHealth = {}

    -- 重置激光陷阱（离开Stage6时清空，进入Stage6时由StageManager重新初始化）
    if LaserTrap then LaserTrap.Reset() end

    -- 生成关卡（StageManager内部处理特殊关卡尺寸）
    local retLevel, retW, retH = StageManager.InitStage(targetStage, LEVEL_WIDTH, LEVEL_HEIGHT)
    level = retLevel
    currentLevelWidth = retW
    currentLevelHeight = retH

    -- 统一出生点处理
    local spawnPoint = StageManager.GetSpawnPoint(retW, retH)
    player.x = spawnPoint.x
    player.y = spawnPoint.y

    -- 重置玩家状态
    player.vx = 0
    player.vy = 0
    player.onGround = false
    player.invincible = 1.0  -- 短暂无敌
    if player.isMorphBall then
        player.isMorphBall = false
        player.width = 32
        player.height = player.normalHeight
    end

    -- 使用入场动画（与 Stage 1 一样的表现）
    InitEnterAnimation()

    -- 重置相机位置到玩家出生区域
    cameraX = math.max(0, player.x - DESIGN_WIDTH / 2)
    cameraY = math.max(0, player.y - DESIGN_HEIGHT / 2)

    -- 更新瓦片渲染风格
    local stageConfig = Level.STAGES[targetStage]
    local currentStyle = stageConfig and stageConfig.style or "training"
    TileRenderer.SetTileStyle(currentStyle)

    -- 画廊关卡特殊处理
    if currentStyle == "gallery" then
        BackgroundRenderer.InitBackgroundElements()
        GalleryRenderer.InitGalleryElements(nvg_)
        -- 切换BGM：停止战斗BGM，播放画廊BGM
        if State.bgmSource then State.bgmSource:Stop() end
        if State.bgmNode then State.bgmNode:Remove(); State.bgmNode = nil; State.bgmSource = nil end
        StartGalleryBGM()
    else
        -- 非画廊关卡：清理画廊资源
        GalleryRenderer.CleanupImages(nvg_)
        StopGalleryBGM()
        BackgroundRenderer.InitBackgroundElements()
    end

    -- 生成敌人
    SpawnEnemies()

    -- 生成能量罐/导弹罐道具
    SpawnPowerupItems()

    -- 初始化关底BOSS系统
    InitStageBossSystem()

    -- 重置路径提示
    pathHintIdleTimer = 0
    pathHintMaxX = 0
    State.showPathHint = false

    print(string.format("[MetroidFusion] Stage %d (%s) loaded!", targetStage, stageName))
end

-- 重置玩家位置到安全出生点
function ResetPlayerPosition()
    -- 如果是形态球，恢复正常形态
    if player.isMorphBall then
        player.isMorphBall = false
        player.width = 32   -- 1 瓦片宽
        player.height = 64  -- 2 瓦片高
    end

    -- 统一出生点处理
    local spawnPoint = StageManager.GetSpawnPoint(currentLevelWidth, currentLevelHeight)
    player.x = spawnPoint.x
    player.y = spawnPoint.y

    player.vx = 0
    player.vy = 0
    player.onGround = false

    -- 恢复部分能量
    player.energy = math.min(player.maxEnergy, player.energy + 50)

    print(string.format("[MetroidFusion] Player spawned at (%.0f, %.0f) for Stage %d",
        player.x, player.y, State.currentStage))
end

-- 创建生物实验室关卡 (Stage 2)
function CreateBioLabLevel()
    level = {}
    for y = 1, LEVEL_HEIGHT do
        level[y] = {}
        for x = 1, LEVEL_WIDTH do
            level[y][x] = TILE_TYPES.AIR
        end
    end

    local T = TILE_TYPES

    -- ========== 边界墙壁（有机物风格） ==========
    for x = 1, LEVEL_WIDTH do
        level[1][x] = T.ORGANIC
        level[2][x] = T.ORGANIC
        level[LEVEL_HEIGHT][x] = T.ORGANIC
        level[LEVEL_HEIGHT - 1][x] = T.ORGANIC
    end
    for y = 1, LEVEL_HEIGHT do
        level[y][1] = T.ORGANIC
        level[y][2] = T.ORGANIC
        level[y][LEVEL_WIDTH] = T.ORGANIC
        level[y][LEVEL_WIDTH - 1] = T.ORGANIC
    end

    -- ========== 底层区域（有机物地板 + 出生平台） ==========
    for x = 3, LEVEL_WIDTH - 2 do
        level[LEVEL_HEIGHT - 3][x] = T.ORGANIC
        level[LEVEL_HEIGHT - 2][x] = T.ORGANIC
    end

    -- 出生区域使用金属平台（更醒目，位于 x=5 到 x=20）
    for x = 5, 20 do
        level[LEVEL_HEIGHT - 3][x] = T.METAL
    end

    -- ========== 中层平台（混合金属和有机物） ==========
    -- 左侧金属平台（延伸至左墙）
    for x = 3, 15 do
        level[LEVEL_HEIGHT - 7][x] = T.METAL
    end

    -- 中间有机物平台
    for x = 20, 35 do
        level[LEVEL_HEIGHT - 7][x] = T.ORGANIC
    end

    -- 右侧金属平台（延伸至右墙）
    for x = 42, LEVEL_WIDTH - 2 do
        level[LEVEL_HEIGHT - 7][x] = T.METAL
    end

    -- ========== 上层区域（实验设施） ==========
    -- 左侧平台（延伸至左墙）
    for x = 3, 20 do
        level[LEVEL_HEIGHT - 11][x] = T.METAL
    end

    for x = 28, 45 do
        level[LEVEL_HEIGHT - 11][x] = T.ORGANIC
    end

    -- 右侧平台（延伸至右墙）
    for x = 50, LEVEL_WIDTH - 2 do
        level[LEVEL_HEIGHT - 11][x] = T.METAL
    end

    -- ========== 可破坏区域 ==========
    for x = 16, 18 do
        level[LEVEL_HEIGHT - 6][x] = T.CRACKED
    end

    -- ========== 危险区域（熔岩/尖刺） ==========
    for x = 38, 40 do
        level[LEVEL_HEIGHT - 8][x] = T.LAVA
    end

    -- ========== 装饰性有机物脉络 ==========
    -- 垂直有机物柱（仅右侧，左侧移除避免悬浮感）
    for y = 5, LEVEL_HEIGHT - 4, 4 do
        level[y][LEVEL_WIDTH - 10] = T.ORGANIC
    end

    print("[MetroidFusion] Bio Lab level created: " .. LEVEL_WIDTH .. "x" .. LEVEL_HEIGHT)

    -- 验证关卡
    ValidateAndFixLevel()
end

-- ====================================================================
-- 主入口
-- ====================================================================

function Start()
    print("=== Metroid Fusion Style Prototype ===")

    -- 初始化Sample
    SampleStart()

    -- 确保所有平台默认60帧（安卓可能默认30帧）
    engine.maxFps = 60

    -- 平台诊断日志（用于排查PC黑屏等兼容性问题）
    local platform = GetPlatform()
    print("[Platform] Current platform: " .. tostring(platform))
    print("[Platform] maxFps set to: " .. tostring(engine.maxFps))
    print("[Platform] Screen: " .. tostring(graphics:GetWidth()) .. "x" .. tostring(graphics:GetHeight()))

    -- 创建NanoVG上下文
    nvg_ = nvgCreate(1)
    if nvg_ == nil then
        print("ERROR: Failed to create NanoVG context")
        return
    end

    -- 加载字体
    nvgCreateFont(nvg_, "sans", "Fonts/MiSans-Regular.ttf")

    -- 初始化渲染模块
    TileRenderer.Init(COLORS, TILE_TYPES, tileHealth, function() return bgTime end, State)
    BackgroundRenderer.Init({
        COLORS = COLORS,
        TILE_SIZE = TILE_SIZE,
        SCREEN_WIDTH = SCREEN_WIDTH,
        SCREEN_HEIGHT = SCREEN_HEIGHT,
        getCameraX = function() return cameraX end,
        getCameraY = function() return cameraY end,
        getBgTime = function() return bgTime end,
        setBgTime = function(t) bgTime = t end,
        DrawGlow = DrawGlow,
        -- 使用 getter 函数获取动态关卡尺寸
        getLevelWidth = function() return currentLevelWidth end,
        getLevelHeight = function() return currentLevelHeight end,
        -- 获取当前关卡风格
        getCurrentStyle = function()
            local stageIndex = State.currentStage or 1
            local stageConfig = Level.STAGES[stageIndex]
            return stageConfig and stageConfig.style or "training"
        end,
    })
    GalleryRenderer.Init({
        TILE_SIZE = TILE_SIZE,
        SCREEN_WIDTH = SCREEN_WIDTH,
        SCREEN_HEIGHT = SCREEN_HEIGHT,
        getCameraX = function() return cameraX end,
        getCameraY = function() return cameraY end,
        getBgTime = function() return bgTime end,
        getLevelWidth = function() return currentLevelWidth end,
        getLevelHeight = function() return currentLevelHeight end,
    })
    CreditsRenderer.Init({
        SCREEN_WIDTH = SCREEN_WIDTH,
        SCREEN_HEIGHT = SCREEN_HEIGHT,
        getScene = function() return scene_ end,
    })
    PlayerRenderer.Init({
        COLORS = COLORS,
        getPlayer = function() return player end,
        getBgTime = function() return bgTime end,
        WorldToScreen = WorldToScreen,
        DrawGlow = DrawGlow,
        CreateParticles = CreateParticles,
        BuffEffects = BuffEffects,
    })

    EnemyRenderer.Init({
        COLORS = COLORS,
        ENEMY_TYPES = ENEMY_TYPES,
        getEnemies = function() return enemies end,
        getEnemyProjectiles = function() return enemyProjectiles end,
        getPlayer = function() return player end,
        getBgTime = function() return bgTime end,
        WorldToScreen = WorldToScreen,
        DrawGlow = DrawGlow,
        BuffEffects = BuffEffects,
    })

    StageBossRenderer.Init({
        DrawGlow = DrawGlow,
        getPlayer = function() return player end,
    })

    HUDRenderer.Init({
        COLORS = COLORS,
        SCREEN_WIDTH = SCREEN_WIDTH,
        SCREEN_HEIGHT = SCREEN_HEIGHT,
        getPlayer = function() return player end,
        getBgTime = function() return bgTime end,
        getGameState = function() return gameState end,
        getScoreSystem = function() return scoreSystem end,
        getEnemies = function() return enemies end,
        DrawGlow = DrawGlow,
        BuffEffects = BuffEffects,
        GameUI = GameUI,
        PhysicalToDesign = PhysicalToDesign,
        State = State,
        StageManager = StageManager,
        getInputState = function() return inputState end,
    })

    -- 创建场景（仅用于订阅事件）
    scene_ = Scene()
    scene_:CreateComponent("Octree")

    -- 创建相机
    cameraNode_ = scene_:CreateChild("Camera")
    local camera = cameraNode_:CreateComponent("Camera")
    camera.orthographic = true
    camera.orthoSize = SCREEN_HEIGHT / 2
    renderer:SetViewport(0, Viewport:new(scene_, camera))

    -- 创建背景
    CreateBackground()

    -- 初始化第1关
    State.currentStage = 1
    State.currentLevelIndex = 1
    local retLevel, retW, retH = StageManager.InitStage(1, LEVEL_WIDTH, LEVEL_HEIGHT)
    level = retLevel
    currentLevelWidth = retW
    currentLevelHeight = retH

    -- 设置玩家初始位置
    local spawnPoint = StageManager.GetSpawnPoint(retW, retH)
    player.x = spawnPoint.x
    player.y = spawnPoint.y

    -- 生成敌人
    SpawnEnemies()

    -- 生成能量罐/导弹罐道具
    SpawnPowerupItems()

    -- 初始化关底BOSS系统
    InitStageBossSystem()

    -- 注册关卡切换回调
    StageManager.SetStageChangeCallback(HandleStageChange)

    -- 初始化入场动画（玩家从屏幕上方以球形态掉落）
    InitEnterAnimation()

    -- ====================================================================
    -- 加载音频资源
    -- ====================================================================
    print("[Audio] Loading sound effects...")
    for name, path in pairs(SOUND_PATHS) do
        local sound = cache:GetResource("Sound", path)
        if sound then
            sounds_[name] = sound
            print("[Audio] Loaded: " .. name)
        else
            print("[Audio] WARNING: Failed to load " .. path)
        end
    end

    -- 预加载游戏背景音乐（不立即播放，等进入游戏时再播放）
    print("[Audio] Pre-loading game background music...")
    local bgm = cache:GetResource("Sound", BGM_PATH)
    if bgm then
        bgm.looped = true  -- 设置循环播放
        print("[Audio] Game background music loaded (will play when game starts)")
    else
        print("[Audio] WARNING: Failed to load background music")
    end

    -- 虚拟控制在进入游戏后创建（见 UpdateMenu 中的过渡完成逻辑）
    -- 这样可以避免在菜单界面显示虚拟摇杆和按钮


    -- 订阅事件
    SubscribeToEvent("Update", "HandleUpdate")
    SubscribeToEvent(nvg_, "NanoVGRender", "HandleNanoVGRender")
    SubscribeToEvent("KeyDown", "HandleKeyDown")
    SubscribeToEvent("KeyUp", "HandleKeyUp")
    SubscribeToEvent("MouseButtonDown", "HandleMouseClick")
    SubscribeToEvent("MouseWheel", "HandleMouseWheel")


    -- 重新开始处理（R 键）
    SubscribeToEvent("KeyDown", function(eventType, eventData)
        local key = eventData["Key"]:GetInt()
        if key == KEY_R and gameState == "gameover" then
            RestartGame()
        end
    end)

    print("[MetroidFusion] Game started!")
    print("Controls:")
    print("  Arrow Keys / WASD: Move")
    print("  Space: Jump (Wall Jump when against wall)")
    print("  J / Z: Shoot")
    print("  K / X: Switch Weapon")
    print("  Up/Down: Aim angle")
end

function Stop()
    GameHUD.Shutdown()

    if nvg_ ~= nil then
        nvgDelete(nvg_)
        nvg_ = nil
    end
end

-- Browser controls for the standalone edition.
gameMode = 'human'
gameAI = {time=0, stuck=0, x=0, jump=0, dead=0}
gamePersonalScore = 0
function GameInstallCaches()
    local restart=RestartGame
    RestartGame=function()
        if gameState~='gameover' then return end
        restart();GameStart();gamePersonalScore=0;gameClearCaches()
    end
    -- The HTML shop keeps original prices/buffs but is readable at phone size.
    GameUI.DrawBuffShop=function() end
    -- Readouts and the shop control live outside the cropped world in the handheld shell.
    HUDRenderer.DrawHUD=function() end
    GameUI.DrawShopButton=function() end
    GameUI.IsShopButtonHovered=function() return false end
    for _,name in ipairs({'DrawStyledStoneTile','DrawStyledBreakableTile','DrawStyledMetalTile','DrawStyledIceTile','DrawStyledLavaTile','DrawStyledOrganicTile','DrawSpikeTile','DrawCrackedTile','DrawMissileOnlyTile','DrawSecretPassageTile','DrawRevealedBreakableTile'}) do
        local original=TileRenderer[name]
        TileRenderer[name]=function(vg,x,y,size,tx,ty)
            local health=tileHealth[tostring(tx)..','..tostring(ty)] or 3
            local animated=name=='DrawStyledLavaTile' or name=='DrawStyledOrganicTile'
            local phase=animated and math.floor(GameTime*6)%12 or 0
            local id=State.currentStage..name..tostring(tx)..':'..tostring(ty)..':'..health..':'..phase
            if not gameTile(id,x,y,size) then original(vg,0,0,size,tx,ty);gameTileEnd() end
        end
    end
    for _,name in ipairs({'DrawBackground','DrawBioLabBackground'}) do
        local original=BackgroundRenderer[name]
        BackgroundRenderer[name]=function(vg)
            if not gameBackground(State.currentStage,GameTime,cameraX,cameraY) then original(vg);gameBackgroundEnd() end
        end
    end
end
function GameStart()
    StopMenuBGM()
    gameState = 'playing'
    menuState.transition.active = false
    -- Resolve the original spawn animation before ready, so first input works.
    for i=1,180 do
        if not player.isEntering then break end
        UpdateEnterAnimation(1/60)
    end
    UpdateCamera()
    StartGameBGM()
end
function GameResize(width)
    GameViewWidth = width
    UpdateScaleFactor(width, 720)
    UpdateCamera()
end
function GameMode(mode)
    gameMode = mode
    GameKeys = {}
    GamePressed = {}
end
function GameAction(action)
    if action == 'morph' then ToggleMorphBall()
    elseif action == 'shop' then ShopManager.ToggleBuffShop(player)
    elseif action == 'retry' then gameState='gameover';RestartGame()
    elseif string.sub(action,1,4)=='buy:' then ShopManager.PurchaseBuff(player,tonumber(string.sub(action,5)) or 0)
    end
end
function GameState()
    local items={}
    if State.buffShopOpen then
        for i,item in ipairs(State.buffShopItems) do items[i]={name=item.buff.name,description=item.buff.description,price=item.price,affordable=(player.gold or 0)>=item.price} end
    end
    return { stage=State.currentStage, name=StageManager.GetStageName(State.currentStage),
        score=player.score or 0, personalScore=gamePersonalScore, hp=player.energy or 0,
        maxHp=player.maxEnergy or 99, missiles=player.missiles or 0,
        x=player.x, y=player.y, screenX=player.x-cameraX, screenY=player.y-cameraY,
        state=gameState, completed=State.galleryBonusAwarded or false, shop=State.buffShopOpen or false,
        alive=gameState ~= 'gameover', gold=player.gold or 0, projectiles=#projectiles, onGround=player.onGround,
        shopItems=items,bossReward=State.bossRewardShop or false,
        enemies=#enemies, isMorphBall=player.isMorphBall, aim=player.aimAngle,
        aiX=GameKeys[KEY_RIGHT] and 1 or GameKeys[KEY_LEFT] and -1 or 0,
        aiY=GameKeys[KEY_UP] and -1 or GameKeys[KEY_DOWN] and 1 or 0,
        aiJump=GameKeys[KEY_SPACE] or false,aiFire=GameKeys[KEY_J] or false }
end
function GameTick(dt)
    GameTime = GameTime + dt
    bgTime = GameTime
    BackgroundRenderer.UpdateFlyingObjects(dt)
    if gameMode == 'ai' then
        gameAI.time = gameAI.time + dt
        if gameState == 'gameover' then
            gameAI.dead = gameAI.dead + dt
            if gameAI.dead > 2.5 then RestartGame(); GameStart(); gameAI.dead = 0;gamePersonalScore=0 end
        else
            gameAI.dead = 0
            if State.buffShopOpen then
                if State.bossRewardShop then
                    for i,item in ipairs(State.buffShopItems) do
                        if (player.gold or 0)>=item.price then ShopManager.PurchaseBuff(player,i);break end
                    end
                else ShopManager.ToggleBuffShop(player) end
            end
            if math.abs(player.x - gameAI.x) < 1 then gameAI.stuck = gameAI.stuck + dt else gameAI.stuck = 0 end
            gameAI.x = player.x
            local nearest, dist = nil, 430
            for _, enemy in ipairs(enemies) do
                local d = math.abs(enemy.x - player.x)
                if not enemy.dead and d < dist and math.abs(enemy.y-player.y) < 160 then nearest=enemy; dist=d end
            end
            local dir = nearest and (nearest.x < player.x and -1 or 1) or 1
            if gameAI.stuck > 2.5 then dir=-1 end
            if gameAI.stuck > 3.3 then gameAI.stuck=0 end
            local obstacle = IsSolidTile(GetTile(player.x + (dir>0 and player.width+12 or -12), player.y+player.height-8))
            local gap = not IsSolidTile(GetTile(player.x + (dir>0 and player.width+30 or -30), player.y+player.height+25))
            local crouch=nearest~=nil and dist<360 and player.onGround and math.abs((nearest.y+(nearest.height or 24))-(player.y+player.height))<30
            if crouch then gameAI.stuck=0 end
            gameAI.jump = math.max(0, gameAI.jump - dt)
            if not crouch and (obstacle or gap or gameAI.stuck > .5) and (player.onGround or player.onWall or player.isLedgeGrabbing) and gameAI.jump == 0 then gameAI.jump=.30 end
            GameKeys = {[KEY_LEFT]=dir<0, [KEY_RIGHT]=dir>0, [KEY_J]=true,
                [KEY_SPACE]=gameAI.jump>.08, [KEY_UP]=player.isLedgeGrabbing or (nearest~=nil and nearest.y < player.y-50),
                [KEY_DOWN]=crouch,
                [KEY_K]=nearest~=nil and (nearest.type=='boss' or dist<220) and (player.missiles or 0)>0}
        end
    end
    local before = player.score or 0
    HandleUpdate('Update', {TimeStep=Variant(dt)})
    if gameMode == 'human' then gamePersonalScore=gamePersonalScore+math.max(0,(player.score or 0)-before) end
    GamePressed = {}
end
function GameDraw()
    HandleNanoVGRender('NanoVGRender', {})
end
function GameKey(key, on)
    if gameMode ~= 'human' then return end
    if on and not GameKeys[key] then
        GamePressed[key]=true
        GameEmit('KeyDown', {Key=Variant(key)})
    end
    GameKeys[key]=on
end
function GamePointer(x,y,on)
    GameMouse.x=x; GameMouse.y=y; GameMouse.down=on
    if on then GameEmit('MouseButtonDown',{Button=Variant(MOUSEB_LEFT)}) end
end