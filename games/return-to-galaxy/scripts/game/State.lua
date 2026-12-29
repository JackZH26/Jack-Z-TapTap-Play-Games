--[[
    State.lua - 游戏全局状态
    存储所有游戏运行时状态
]]

local Config = require("scripts.game.Config")
local Shared = require("scripts.network.Shared")

local State = {}

-- ====================================================================
-- 游戏模式
-- ====================================================================
State.isMultiplayer = false         -- 是否多人模式
State.isServer = false              -- 是否为服务端
State.isClient = false              -- 是否为客户端

-- ====================================================================
-- 比赛状态
-- ====================================================================
State.matchPhase = Shared.MATCH_PHASE.WAITING
State.matchTimer = 0                -- 比赛剩余时间
State.matchStartTime = 0            -- 比赛开始时间
State.currentLevelIndex = 1         -- 当前关卡索引 (1-5)

-- ====================================================================
-- Stage 系统 (关卡切换)
-- ====================================================================
State.currentStage = 1              -- 当前Stage (1=Stage1, 2=Stage2)
State.stageTransition = {
    active = false,                 -- 是否正在过渡
    phase = "none",                 -- "fadeOut", "loading", "fadeIn", "none"
    timer = 0,                      -- 过渡计时器
    targetStage = 1,                -- 目标Stage
}
State.secretExitFound = false       -- 是否发现了秘密出口
State.secretExitRevealed = false    -- 秘密出口是否已显露（被炸弹攻击过）

-- ====================================================================
-- 本地玩家
-- ====================================================================
State.localPlayerId = nil           -- 本地玩家ID
State.localPlayer = nil             -- 本地玩家引用

-- ====================================================================
-- 所有玩家 (多人模式)
-- ====================================================================
State.players = {}                  -- 玩家列表 {[id] = playerData}
State.playerCount = 0               -- 当前玩家数
State.aiPlayers = {}                -- AI玩家列表

-- ====================================================================
-- 单机模式玩家状态
-- ====================================================================
State.player = {
    x = 200,
    y = 400,
    vx = 0,
    vy = 0,
    width = Config.PLAYER_WIDTH,
    height = Config.PLAYER_HEIGHT,
    facing = 1,
    onGround = false,
    onWall = false,
    wallDirection = 0,
    isCrouching = false,
    isMorphBall = false,
    isSpinJumping = false,

    -- 蹲下/形态球过渡状态
    crouchTransition = 0,       -- 蹲下过渡进度 (0-1)
    morphTransition = 0,        -- 变球过渡进度 (0-1)
    wantsCrouch = false,        -- 想要蹲下 (输入意图)
    wantsMorph = false,         -- 想要变球 (输入意图)
    isLedgeGrabbing = false,
    isLedgeClimbing = false,
    ledgeClimbTimer = 0,
    ledgeX = 0,
    ledgeY = 0,
    ledgeDirection = 0,

    -- 战斗属性
    currentWeapon = "beam",
    missiles = Config.PLAYER_MAX_MISSILES,
    maxMissiles = Config.PLAYER_MAX_MISSILES,
    energy = Config.PLAYER_MAX_ENERGY,
    maxEnergy = Config.PLAYER_MAX_ENERGY,
    invincible = 0,

    -- 瞄准
    aimAngle = 0,

    -- 跳跃相关
    coyoteTime = 0,
    jumpBufferTime = 0,
    wallJumpCoyoteTime = 0,
    lastWallDirection = 0,

    -- 射击
    shootCooldown = 0,

    -- 动画
    animFrame = 0,
    lastAction = "",

    -- 多人模式属性
    id = 1,
    colorIndex = 1,
    name = "Player",
    avatarUrl = "",
    kills = 0,
    deaths = 0,
    gold = 0,
    equipment = {nil, nil, nil, nil, nil, nil}, -- 6个装备槽

    -- 复活相关
    respawnTimer = 0,
    isAlive = true,
}

-- ====================================================================
-- 输入状态
-- ====================================================================
State.inputState = {
    left = false,
    right = false,
    up = false,
    down = false,
    jump = false,
    jumpPressed = false,
    shoot = false,
    aim = false,
    prevJump = false,
    prevShoot = false,
    prevDown = false,           -- 上一帧下键状态 (用于双击检测)
    downTapTime = 0,            -- 上次按下下键的时间
    downTapCount = 0,           -- 连续按下下键的次数
}

-- ====================================================================
-- 关卡数据
-- ====================================================================
State.level = {}                    -- 当前关卡瓦片数据
State.levelWidth = Config.LEVEL_WIDTH
State.levelHeight = Config.LEVEL_HEIGHT

-- ====================================================================
-- 实体列表
-- ====================================================================
State.enemies = {}                  -- 敌人列表
State.projectiles = {}              -- 玩家投射物列表
State.enemyProjectiles = {}         -- 敌人投射物列表
State.xParasites = {}               -- X寄生虫列表
State.particles = {}                -- 粒子列表

-- ====================================================================
-- 背景元素
-- ====================================================================
State.stars = {}                    -- 星星
State.nebulae = {}                  -- 星云
State.planets = {}                  -- 行星
State.flyingObjects = {}            -- 飞行物体

-- ====================================================================
-- 相机
-- ====================================================================
State.cameraX = 0
State.cameraY = 0
State.camera = nil  -- 相机对象 {node, camera, x, y}

-- ====================================================================
-- 场景
-- ====================================================================
State.scene = nil   -- 场景对象

-- ====================================================================
-- 时间
-- ====================================================================
State.bgTime = 0                    -- 背景动画时间
State.gameTime = 0                  -- 游戏运行时间

-- ====================================================================
-- 游戏状态
-- ====================================================================
State.gameState = "playing"         -- playing, gameover, paused

-- ====================================================================
-- 排行榜
-- ====================================================================
State.leaderboard = {}              -- 排行榜数据

-- ====================================================================
-- 商店状态
-- ====================================================================
State.shopOpen = false
State.shopItems = {}                -- 当前商店可选道具
State.buffShopOpen = false          -- Buff 商店是否打开
State.buffShopItems = {}            -- 当前 Buff 商店的 3 个选项
State.buffShopSelectedIndex = 1     -- 当前选中的 Buff 索引
State.bossRewardShop = false        -- 是否为Boss奖励商店模式（全部1金币，不可关闭）
State.purchaseNotification = nil    -- 购买成功提示 {buffName, buffIcon, timer}

-- ====================================================================
-- 路径提示
-- ====================================================================
State.showPathHint = false
State.pathHintTarget = nil

-- ====================================================================
-- 手柄调试
-- ====================================================================
State.showGamepadDebug = false
State.showGamepadDebugPage = false
State.gamepadDebugButtonHovered = false

-- ====================================================================
-- 输入调试 (按 F3 切换显示)
-- ====================================================================
State.showInputDebug = false

-- ====================================================================
-- 初始化
-- ====================================================================

--- 初始化游戏状态
function State.Initialize()
    State.players = {}
    State.aiPlayers = {}
    State.playerCount = 0
    State.localPlayerId = nil
    State.localPlayer = nil
    State.enemies = {}
    State.projectiles = {}
    State.enemyProjectiles = {}
    State.xParasites = {}
    State.particles = {}
    State.level = {}
    State.leaderboard = {}
    State.gameTime = 0
    State.gameState = "playing"

    print("[State] Initialized")
end

-- ====================================================================
-- 工具函数
-- ====================================================================

--- 重置玩家状态
function State.ResetPlayer()
    local p = State.player
    p.x = 200
    p.y = 400
    p.vx = 0
    p.vy = 0
    p.facing = 1
    p.onGround = false
    p.onWall = false
    p.isCrouching = false
    p.isMorphBall = false
    p.isSpinJumping = false
    p.isLedgeGrabbing = false
    p.isLedgeClimbing = false
    -- 重置蹲下/形态球过渡状态
    p.crouchTransition = 0
    p.morphTransition = 0
    p.wantsCrouch = false
    p.wantsMorph = false
    p.width = Config.PLAYER_WIDTH
    p.height = Config.PLAYER_HEIGHT
    -- 重置其他属性
    p.energy = p.maxEnergy
    p.missiles = p.maxMissiles
    p.invincible = 0
    p.isAlive = true
    p.respawnTimer = 0
end

--- 创建新的玩家数据 (多人模式)
---@param id number 玩家ID
---@param name string 玩家名称
---@param colorIndex number 颜色索引
---@param isAI boolean 是否为AI
---@return table 玩家数据
function State.CreatePlayer(id, name, colorIndex, isAI)
    return {
        id = id,
        colorIndex = colorIndex or 1,
        x = 200,
        y = 400,
        vx = 0,
        vy = 0,
        width = Config.PLAYER_WIDTH,
        height = Config.PLAYER_HEIGHT,
        facing = 1,
        onGround = false,
        onWall = false,
        wallDirection = 0,
        isCrouching = false,
        isMorphBall = false,
        isSpinJumping = false,

        -- 蹲下/形态球过渡状态
        crouchTransition = 0,
        morphTransition = 0,
        wantsCrouch = false,
        wantsMorph = false,

        isLedgeGrabbing = false,
        isLedgeClimbing = false,
        ledgeClimbTimer = 0,
        ledgeX = 0,
        ledgeY = 0,
        ledgeDirection = 0,

        currentWeapon = "beam",
        missiles = Config.PLAYER_MAX_MISSILES,
        maxMissiles = Config.PLAYER_MAX_MISSILES,
        health = Config.PLAYER_MAX_HEALTH,
        maxHealth = Config.PLAYER_MAX_HEALTH,
        energy = Config.PLAYER_MAX_ENERGY,
        maxEnergy = Config.PLAYER_MAX_ENERGY,
        invincible = 0,
        invincibleTimer = 0,

        aimAngle = 0,
        animFrame = 0,

        -- 跳跃相关
        coyoteTime = 0,
        jumpBufferTime = 0,
        wallJumpCoyoteTime = 0,
        lastWallDirection = 0,

        -- 射击
        shootCooldown = 0,

        -- 动画/调试
        lastAction = "",

        name = name or ("Player " .. id),
        avatarUrl = "",
        kills = 0,
        deaths = 0,
        gold = 0,
        equipment = {nil, nil, nil, nil, nil, nil},

        respawnTimer = 0,
        isAlive = true,
        isDead = false,
        isAI = isAI or false,

        -- 网络同步
        connection = nil,
        lastInputSeq = 0,

        -- 练手房间状态
        inSoloRoom = true,
        soloRoomId = nil,
        bossKilled = false,
        soloLobbyTimer = 0,
    }
end

--- 获取随机出生点
---@return table {x, y}坐标
function State.GetRandomSpawnPoint()
    local points = Config.SPAWN_POINTS
    if points and #points > 0 then
        local point = points[math.random(1, #points)]
        return {x = point.x, y = point.y}
    end
    -- 默认出生点（基于关卡尺寸）
    local levelWidth = State.levelWidth or Config.LEVEL_WIDTH
    local levelHeight = State.levelHeight or Config.LEVEL_HEIGHT
    return {
        x = math.random(4, levelWidth - 4) * Config.TILE_SIZE,
        y = (levelHeight - 5) * Config.TILE_SIZE,
    }
end

--- 清空所有实体
function State.ClearEntities()
    State.enemies = {}
    State.projectiles = {}
    State.enemyProjectiles = {}
    State.xParasites = {}
    State.particles = {}
end

--- 重置比赛状态
function State.ResetMatch()
    State.matchPhase = Shared.MATCH_PHASE.WAITING
    State.matchTimer = Config.MATCH_DURATION
    State.leaderboard = {}
    State.shopOpen = false
    State.shopItems = {}

    -- 重置所有玩家
    for _, player in pairs(State.players) do
        player.kills = 0
        player.deaths = 0
        player.gold = 0
        player.equipment = {nil, nil, nil, nil, nil, nil}
        player.isAlive = true
        player.respawnTimer = 0
        player.inSoloLobby = true
        player.bossKilled = false
        player.soloLobbyTimer = 0
    end

    State.ClearEntities()
end

return State
