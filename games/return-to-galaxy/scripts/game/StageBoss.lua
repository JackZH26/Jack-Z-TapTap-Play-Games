--[[
    StageBoss.lua - 关底BOSS系统 (Stage 1-10)
    当玩家接近出口门时触发BOSS战，击杀后门解锁
]]
---@diagnostic disable: undefined-global

local StageBoss = {}

-- 安全播放音效（PlaySound 定义在 main.lua，可能未加载时不可用）
local function SafePlaySound(name, gain, pitch)
    if PlaySound then
        PlaySound(name, gain, pitch)
    end
end

-- ====================================================================
-- BOSS 配置 (Stage 1-10, 难度递增)
-- ====================================================================
StageBoss.CONFIGS = {
    -- Stage 1: 感染训练机器人 (★☆☆☆☆)
    [1] = {
        name = "感染训练机器人",
        width = 64, height = 56,
        health = 240,
        speed = 70,
        damage = 10,
        color = {200, 60, 60},
        accentColor = {255, 120, 40},
        score = 300,
        aiType = "ground",
        skills = {"emp_blast", "charge_rush"},
        shootCooldown = 2.5,
        skillChangeInterval = 2,
        phases = 1,
    },
    -- Stage 2: 走廊巡逻者 (★★☆☆☆)
    [2] = {
        name = "走廊巡逻者",
        width = 68, height = 60,
        health = 360,
        speed = 55,
        damage = 12,
        color = {50, 140, 200},
        accentColor = {100, 200, 255},
        score = 400,
        aiType = "ground",
        skills = {"triple_shot", "laser_sweep", "shield_deploy"},
        shootCooldown = 2.0,
        skillChangeInterval = 2,
        phases = 1,
    },
    -- Stage 3: 堆叠巨蟹 (★★☆☆☆)
    [3] = {
        name = "堆叠巨蟹",
        width = 84, height = 56,
        health = 450,
        speed = 40,
        damage = 15,
        color = {160, 100, 50},
        accentColor = {200, 160, 80},
        score = 500,
        aiType = "ground",
        skills = {"claw_swipe", "ground_pound", "shell_guard"},
        shootCooldown = 2.2,
        skillChangeInterval = 2,
        phases = 1,
    },
    -- Stage 4: 警灯怪 (★★★☆☆) - 红蓝警灯，激光技能
    [4] = {
        name = "警灯怪",
        width = 56, height = 56,
        health = 540,
        speed = 90,
        damage = 50,                        -- 红色激光伤害
        color = {220, 40, 40},              -- 红色主色
        accentColor = {40, 80, 220},        -- 蓝色强调色
        score = 600,
        aiType = "siren_light",             -- 警灯怪专用AI
        skills = {"siren_laser"},           -- 唯一技能：红蓝激光
        shootCooldown = 5.0,                -- 每5秒释放一次
        skillChangeInterval = 1,
        phases = 1,
        -- 警灯怪专属参数
        sirenGravity = 1800,                -- 重力
        jumpForce = 700,                    -- 跳跃力度
        jumpCooldown = 1.2,                 -- 跳跃冷却
        laserDuration = 1.2,                -- 激光持续时间（秒）
        laserRedDamage = 50,                -- 红色激光伤害
        laserBlueDamage = 10,               -- 蓝色激光伤害
        laserFreezeTime = 3.0,              -- 蓝色激光冰冻时间（秒）
        laserRange = 600,                   -- 激光射程（像素）
        laserWidth = 8,                     -- 激光宽度
    },
    -- Stage 5: 狂暴实验猩猩 (★★★☆☆) - 2阶段
    [5] = {
        name = "狂暴实验猩猩",
        width = 68, height = 62,
        health = 660,
        speed = 60,
        damage = 16,
        color = {90, 60, 40},              -- 深棕色（猩猩皮毛）
        accentColor = {180, 100, 50},      -- 橙棕强调色
        score = 700,
        aiType = "gorilla",                -- 大猩猩专用AI
        skills = {"gorilla_stomp", "tile_throw"},
        phase2Skills = {"gorilla_stomp", "tile_throw", "gorilla_stomp"},
        shootCooldown = 2.5,
        skillChangeInterval = 2,
        phases = 2,
        phaseThresholds = {0.5},
        -- 大猩猩专属参数
        jumpForce = 800,                   -- 跳砸力度
        stompDamage = 35,                  -- 砸地伤害
        stompShockRange = 120,             -- 震波范围
        tileThrowSpeed = 450,              -- 瓦片投掷速度
        tileRestoreDelay = 5.0,            -- 瓦片恢复延迟（秒）
        gorillaGravity = 1800,             -- 重力
    },
    -- Stage 6: 深渊垂钓者 (★★★☆☆)
    [6] = {
        name = "深渊垂钓者",
        width = 72, height = 88,
        health = 750,
        speed = 45,
        damage = 16,
        color = {40, 80, 120},
        accentColor = {80, 200, 255},
        score = 800,
        aiType = "float",
        skills = {"tentacle_slam", "lure_trap", "ink_cloud"},
        shootCooldown = 1.6,
        skillChangeInterval = 2,
        phases = 1,
    },
    -- Stage 7: 共振双子 (★★★★☆) - 双子Boss，对称攻防
    [7] = {
        name = "共振双子",
        width = 56, height = 64,
        health = 600,                       -- 每个双子600血（总计1200）
        speed = 40,
        damage = 18,
        color = {80, 40, 160},              -- 紫色主色
        accentColor = {160, 80, 255},       -- 亮紫强调色
        score = 900,
        aiType = "twin",                    -- 双子专用AI
        skills = {"twin_cross_fire"},
        shootCooldown = 2.0,
        skillChangeInterval = 1,
        phases = 1,
        -- 双子专属参数
        twinSeparation = 18 * 32,           -- 双子间距：18瓦片=576像素
        twinLaserInterval = 10.0,           -- 激光间隔（秒）
        twinLaserDuration = 5.0,            -- 激光持续（秒）
        twinLaserDamage = 30,               -- 激光每次伤害
        twinLaserHitInterval = 0.3,         -- 激光伤害间隔
        twinBulletSpeed = 160,              -- 互射子弹速度
        twinBulletDamage = 12,              -- 互射子弹伤害
        isTwin = true,                      -- 双子标记
    },
    -- Stage 8: X核心战争形态 (★★★★☆) - 2阶段
    [8] = {
        name = "X核心战争形态",
        width = 72, height = 80,
        health = 1050,
        speed = 60,
        damage = 16,
        color = {200, 40, 80},
        accentColor = {255, 100, 150},
        score = 1000,
        aiType = "float",
        skills = {"mirror_beam", "phase_shift"},
        phase2Skills = {"x_charge", "mirror_beam", "void_nova"},
        shootCooldown = 1.4,
        skillChangeInterval = 2,
        phases = 2,
        phaseThresholds = {0.4},
    },
    -- Stage 9: 安全系统欧米伽 (★★★★★) - 3阶段
    [9] = {
        name = "安全系统欧米伽",
        width = 96, height = 88,
        health = 1200,
        speed = 50,
        damage = 15,
        color = {255, 180, 30},
        accentColor = {255, 230, 100},
        score = 1200,
        aiType = "float",
        skills = {"turret_burst", "laser_grid"},
        phase2Skills = {"turret_burst", "laser_grid", "system_overload"},
        phase3Skills = {"system_overload", "laser_grid", "omega_barrage"},
        shootCooldown = 1.3,
        skillChangeInterval = 2,
        phases = 3,
        phaseThresholds = {0.66, 0.33},
    },
    -- Stage 10: SA-X 终极体 (★★★★★) - 4阶段 - 玩家克隆体
    [10] = {
        name = "SA-X 终极体",
        width = 38, height = 77,           -- 玩家 32x64 × 1.2
        health = 1500,
        speed = 260,                        -- 接近玩家速度(280)
        damage = 18,
        color = {220, 40, 40},             -- 深红色
        accentColor = {255, 80, 60},       -- 红橙强调色
        score = 1500,
        aiType = "clone_samus",            -- 克隆体专用AI
        skills = {"clone_missile", "clone_laser"},
        phase2Skills = {"clone_missile", "clone_laser", "clone_missile"},
        phase3Skills = {"clone_missile", "clone_laser", "clone_laser"},
        phase4Skills = {"clone_missile", "clone_laser", "clone_laser", "clone_missile"},
        shootCooldown = 3.0,               -- 技能间隔3秒
        skillChangeInterval = 1,
        phases = 4,
        phaseThresholds = {0.75, 0.5, 0.25},
        -- 克隆体专属参数
        jumpForce = 735,                   -- 与玩家一致
        cloneGravity = 1800,               -- 与玩家一致
        jumpCooldown = 1.0,                -- 跳跃冷却（积极追击）
        shootRange = 400,                  -- 射击范围
        -- 激光参数（与警灯怪相同机制）
        laserDuration = 1.5,               -- 激光持续时间
        laserRedDamage = 40,               -- 红色激光伤害
        laserBlueDamage = 8,               -- 蓝色激光伤害
        laserFreezeTime = 2.5,             -- 蓝色激光冰冻时间
        laserRange = 600,                  -- 激光射程
        laserWidth = 8,                    -- 激光宽度
    },
}

-- ====================================================================
-- BOSS 创建
-- ====================================================================
function StageBoss.SpawnBoss(stageNum, doorInfo, levelHeight, tileSize, levelWidth)
    local config = StageBoss.CONFIGS[stageNum]
    if not config then return nil end

    -- ground/siren_light/clone_samus BOSS落在底部边界墙上方(Y=levelHeight-2为底部边界)
    -- float BOSS则在空中生成
    local groundPixelY = (levelHeight - 2) * tileSize  -- 底部边界墙顶部
    -- 刷新位置：宽关卡靠近门（右侧），普通关卡居中
    local lvlW = levelWidth or 60
    local spawnX
    if lvlW > 100 then
        -- 超宽关卡（如Stage6=180格）：BOSS在门前约10格
        spawnX = (lvlW - 10) * tileSize
    else
        spawnX = math.floor(lvlW / 2) * tileSize
    end
    local spawnY
    if config.aiType == "ground" or config.aiType == "clone_samus" or config.aiType == "siren_light" then
        spawnY = groundPixelY - config.height
    else
        spawnY = groundPixelY - config.height - 80
    end

    -- 第4关起Boss血量上调30%
    local bossHealth = config.health
    if stageNum >= 4 then
        bossHealth = math.floor(config.health * 1.3)
    end

    local boss = {
        x = spawnX,
        y = spawnY,
        vx = 0,
        vy = 0,
        width = config.width,
        height = config.height,
        health = bossHealth,
        maxHealth = bossHealth,
        type = "stage_boss",
        bossStage = stageNum,
        isBoss = true,
        isStageBoss = true,

        -- 标准敌人字段
        animFrame = 0,
        animTime = 0,
        dead = false,
        deathPhase = nil,
        deathTimer = 0,
        flashTime = 0,
        spawnIndex = nil,

        -- BOSS状态
        facingRight = false,
        phase = 1,
        phaseTransitioning = false,
        phaseTransitionTimer = 0,
        invulnerable = false,

        -- 技能状态
        shootCooldown = config.shootCooldown,
        shootTimer = 0,
        skillTimer = 0,
        skillIndex = 1,
        attackCount = 0,
        skillChangeInterval = config.skillChangeInterval,
        skills = config.skills,
        patternPhase = 0,
        spiralAngle = 0,

        -- 特殊状态
        isCharging = false,
        chargeTimer = 0,
        chargeDir = 0,
        shieldActive = false,
        shieldTimer = 0,
        shieldCooldownTimer = 0,
        stealthActive = false,
        stealthTimer = 0,
        teleportTargetX = nil,
        teleportTargetY = nil,
        summonCooldown = 0,
        onGround = false,
        flyPhase = math.random() * math.pi * 2,
        jumpTimer = 0,
        summonTimer = 0,

        -- 克隆体专属状态（仅 Stage 10）
        cloneState = "idle",            -- idle/run/jump/fall
        cloneAnimFrame = 0,
        cloneAnimTime = 0,
        cloneAimAngle = 0,              -- 0/45/90/-45/-90

        -- 配置引用
        speed = config.speed,
        damage = config.damage,
        color = config.color,
        accentColor = config.accentColor,
        score = config.score,
        bossName = config.name,
        aiType = config.aiType,
    }

    print(string.format("[StageBoss] Spawned '%s' (Stage %d) at (%.0f, %.0f) HP=%d",
        config.name, stageNum, spawnX, spawnY, bossHealth))
    return boss
end

-- ====================================================================
-- 双子BOSS 创建（Stage 7专用）
-- ====================================================================
function StageBoss.SpawnTwinBoss(stageNum, doorInfo, levelHeight, tileSize, levelWidth)
    local config = StageBoss.CONFIGS[stageNum]
    if not config or not config.isTwin then return nil, nil end

    local separation = config.twinSeparation or (6 * tileSize)
    local lvlW = levelWidth or 60
    -- 中心位置
    local centerX = math.floor(lvlW / 2) * tileSize
    local groundPixelY = (levelHeight - 2) * tileSize  -- 底部边界墙顶部
    local spawnY = groundPixelY - config.height - 80

    -- Boss A（左侧）
    local spawnXA = centerX - separation / 2
    -- Boss B（右侧）
    local spawnXB = centerX + separation / 2

    local bossHealth = config.health
    if stageNum >= 4 then
        bossHealth = math.floor(config.health * 1.3)
    end

    local function createTwin(sx, sy, index)
        return {
            x = sx,
            y = sy,
            vx = 0,
            vy = 0,
            width = config.width,
            height = config.height,
            health = bossHealth,
            maxHealth = bossHealth,
            type = "stage_boss",
            bossStage = stageNum,
            isBoss = true,
            isStageBoss = true,
            isTwinBoss = true,
            twinIndex = index,      -- 1=主控, 2=副控
            twinRef = nil,          -- 指向另一个双子（创建后设置）

            -- 标准字段
            animFrame = 0,
            animTime = 0,
            dead = false,
            deathPhase = nil,
            deathTimer = 0,
            flashTime = 0,
            spawnIndex = nil,

            -- BOSS状态
            facingRight = (index == 1),  -- A朝右(朝内), B朝左(朝内)
            phase = 1,
            phaseTransitioning = false,
            phaseTransitionTimer = 0,
            invulnerable = false,

            -- 技能状态
            shootCooldown = config.shootCooldown,
            shootTimer = 0,
            skillTimer = 0,
            skillIndex = 1,
            attackCount = 0,
            skillChangeInterval = config.skillChangeInterval,
            skills = config.skills,
            patternPhase = 0,
            spiralAngle = 0,

            -- 特殊状态
            isCharging = false,
            chargeTimer = 0,
            chargeDir = 0,
            shieldActive = false,
            shieldTimer = 0,
            shieldCooldownTimer = 0,
            stealthActive = false,
            stealthTimer = 0,
            summonCooldown = 0,
            onGround = false,
            flyPhase = math.random() * math.pi * 2,
            jumpTimer = 0,
            summonTimer = 0,

            -- 双子激光状态
            twinLaserActive = false,
            twinLaserTimer = config.twinLaserInterval or 10.0,
            twinLaserRemaining = 0,
            twinLaserHitCooldown = 0,

            -- 配置引用
            speed = config.speed,
            damage = config.damage,
            color = config.color,
            accentColor = config.accentColor,
            score = config.score,
            bossName = config.name .. (index == 1 and " Alpha" or " Beta"),
            aiType = config.aiType,
        }
    end

    local bossA = createTwin(spawnXA, spawnY, 1)
    local bossB = createTwin(spawnXB, spawnY, 2)
    -- 互相引用
    bossA.twinRef = bossB
    bossB.twinRef = bossA

    print(string.format("[StageBoss] Spawned Twin Boss '%s' (Stage %d) A=(%.0f,%.0f) B=(%.0f,%.0f) HP=%d each",
        config.name, stageNum, spawnXA, spawnY, spawnXB, spawnY, bossHealth))

    return bossA, bossB
end

-- ====================================================================
-- 弹幕模式函数 (参数化, 可复用)
-- ====================================================================

-- 环形弹幕
local function PatternRing(boss, projRef, count, speed, color, radius, dmgMult)
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    dmgMult = dmgMult or 1.0
    for i = 1, count do
        local angle = (i - 1) * (math.pi * 2 / count) + (boss.patternPhase or 0)
        table.insert(projRef, {
            x = cx, y = cy,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = math.floor(boss.damage * dmgMult),
            radius = radius or 10,
            color = color,
            type = "stage_boss_proj",
            lifetime = 4.0,
            glow = true,
        })
    end
    boss.patternPhase = (boss.patternPhase or 0) + 0.2
end

-- 瞄准弹幕（朝玩家方向）
local function PatternAimed(boss, player, projRef, count, spread, speed, color, radius, dmgMult)
    if not player or not player.x then return end
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    local dx = (player.x + (player.width or 32) / 2) - cx
    local dy = (player.y + (player.height or 48) / 2) - cy
    local baseAngle = math.atan2(dy, dx)
    dmgMult = dmgMult or 1.0
    for i = 1, count do
        local offset = (i - (count + 1) / 2) * spread
        local angle = baseAngle + offset
        table.insert(projRef, {
            x = cx, y = cy,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = math.floor(boss.damage * dmgMult),
            radius = radius or 8,
            color = color,
            type = "stage_boss_proj",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- 扇形弹幕
local function PatternFan(boss, player, projRef, count, totalAngle, speed, color, radius, dmgMult)
    if not player or not player.x then return end
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    local dx = (player.x + (player.width or 32) / 2) - cx
    local dy = (player.y + (player.height or 48) / 2) - cy
    local baseAngle = math.atan2(dy, dx)
    dmgMult = dmgMult or 1.0
    for i = 1, count do
        local angle = baseAngle - totalAngle / 2 + (i - 1) * (totalAngle / math.max(count - 1, 1))
        local spd = speed + math.random(-15, 15)
        table.insert(projRef, {
            x = cx, y = cy,
            vx = math.cos(angle) * spd,
            vy = math.sin(angle) * spd,
            damage = math.floor(boss.damage * dmgMult),
            radius = radius or 10,
            color = color,
            type = "stage_boss_proj",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- 雨滴弹幕（从上方降落）
local function PatternRain(boss, player, projRef, count, areaWidth, speed, color, radius, dmgMult)
    if not player or not player.x then return end
    local playerX = player.x + (player.width or 32) / 2
    local spawnY = boss.y - 30
    dmgMult = dmgMult or 1.0
    for i = 1, count do
        local spawnX = playerX + (i - (count + 1) / 2) * (areaWidth / count) + math.random(-15, 15)
        table.insert(projRef, {
            x = spawnX, y = spawnY,
            vx = math.random(-15, 15),
            vy = speed + math.random(-20, 20),
            damage = math.floor(boss.damage * dmgMult),
            radius = radius or 8,
            color = color,
            type = "stage_boss_proj",
            lifetime = 4.0,
            glow = true,
        })
    end
end

-- 地面波（水平方向弹幕）
local function PatternGroundWave(boss, projRef, speed, color, radius, dmgMult)
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height - 10
    dmgMult = dmgMult or 1.0
    for _, dir in ipairs({-1, 1}) do
        for i = 0, 2 do
            table.insert(projRef, {
                x = cx, y = cy - i * 8,
                vx = dir * (speed + i * 20),
                vy = -20,
                damage = math.floor(boss.damage * dmgMult),
                radius = radius or 12,
                color = color,
                type = "stage_boss_proj",
                lifetime = 3.5,
                gravity = 100,
                glow = true,
            })
        end
    end
end

-- 螺旋弹幕
local function PatternSpiral(boss, projRef, armCount, speed, color, radius, dmgMult)
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    dmgMult = dmgMult or 1.0
    for i = 0, armCount - 1 do
        local angle = (boss.spiralAngle or 0) + i * (math.pi * 2 / armCount)
        table.insert(projRef, {
            x = cx, y = cy,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = math.floor(boss.damage * dmgMult),
            radius = radius or 10,
            color = color,
            type = "stage_boss_proj",
            lifetime = 4.0,
            glow = true,
        })
    end
    boss.spiralAngle = (boss.spiralAngle or 0) + 0.15
end

-- ====================================================================
-- 技能定义
-- ====================================================================
local SKILL_EXEC = {}

-- Boss 1: 感染训练机器人
SKILL_EXEC.emp_blast = function(boss, ctx)
    PatternRing(boss, ctx.enemyProjectiles, 8, 140, {255, 100, 100}, 10, 1.0)
end
SKILL_EXEC.charge_rush = function(boss, ctx)
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    for _, dir in ipairs({-1, 1}) do
        table.insert(ctx.enemyProjectiles, {
            x = cx, y = cy, vx = dir * 120, vy = -80,
            damage = boss.damage, radius = 8,
            color = boss.accentColor or {255, 120, 40},
            type = "stage_boss_proj", lifetime = 2.0, glow = true,
        })
    end
    boss.isCharging = true
    boss.chargeTimer = 1.0
    if ctx.player and ctx.player.x then
        boss.chargeDir = ctx.player.x > boss.x and 1 or -1
    end
end

-- Boss 2: 走廊巡逻者
SKILL_EXEC.triple_shot = function(boss, ctx)
    PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 3, 0.15, 180, {100, 200, 255}, 8, 1.0)
end
SKILL_EXEC.laser_sweep = function(boss, ctx)
    PatternFan(boss, ctx.player, ctx.enemyProjectiles, 7, math.pi * 0.6, 160, {80, 180, 255}, 10, 0.9)
end
SKILL_EXEC.shield_deploy = function(boss, ctx)
    boss.shieldActive = true
    boss.shieldTimer = 3.0
end

-- Boss 3: 堆叠巨蟹
SKILL_EXEC.claw_swipe = function(boss, ctx)
    PatternFan(boss, ctx.player, ctx.enemyProjectiles, 5, math.pi * 0.5, 150, {200, 160, 80}, 12, 1.2)
end
SKILL_EXEC.ground_pound = function(boss, ctx)
    PatternGroundWave(boss, ctx.enemyProjectiles, 160, {180, 120, 60}, 14, 1.1)
end
SKILL_EXEC.shell_guard = function(boss, ctx)
    boss.shieldActive = true
    boss.shieldTimer = 2.5
end

-- Boss 4: 警灯怪 - 红蓝激光技能
SKILL_EXEC.siren_laser = function(boss, ctx)
    if boss.sirenLaserActive then return end  -- 激光中不重复触发
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end

    -- 随机决定左右颜色（左红右蓝 或 左蓝右红）
    local leftIsRed = math.random() > 0.5
    boss.sirenLaserActive = true
    boss.sirenLaserTimer = config.laserDuration or 1.2
    boss.sirenLaserLeftRed = leftIsRed
    boss.sirenLaserHitCooldown = 0  -- 伤害判定冷却

    SafePlaySound("siren_laser", 0.9)
end

-- Boss 5: 狂暴实验猩猩
SKILL_EXEC.gorilla_stomp = function(boss, ctx)
    -- 跳砸技能：高跳后快速下砸
    if boss.gorillaState == "stomp" or boss.gorillaState == "jump"
       or boss.gorillaState == "recover" then
        return -- 已在跳砸中，不重复触发
    end
    -- 卡墙时不释放跳砸，让AI自动跳跃脱困
    if boss.gorillaStuckTimer and boss.gorillaStuckTimer > 0.3 then
        return
    end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end
    boss.gorillaState = "jump"
    boss.vy = -(config.jumpForce or 800)
    -- 跳跃时朝玩家方向施加水平速度
    if ctx.player and ctx.player.x then
        local dx = (ctx.player.x + (ctx.player.width or 32) / 2) - (boss.x + boss.width / 2)
        boss.vx = (dx > 0 and 1 or -1) * 180
    end
    boss.gorillaStompTriggered = true
    SafePlaySound("gorilla_jump", 0.8)
end

SKILL_EXEC.tile_throw = function(boss, ctx)
    -- 瓦片投掷技能：搬起屏幕中央悬空的一个瓦片，变成炽热弹幕扔向玩家
    if boss.gorillaState == "jump" or boss.gorillaState == "stomp" then
        return -- 跳砸中不投掷
    end
    -- 卡墙时不投掷，优先脱困
    if boss.gorillaStuckTimer and boss.gorillaStuckTimer > 0.3 then
        return
    end
    if not ctx.player or not ctx.player.x then return end
    if not ctx.level then return end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end
    local levelW = ctx.levelWidth or 60
    local levelH = ctx.levelHeight or 22

    -- 搜索屏幕中央区域的悬空瓦片（排除四周边界3格）
    local candidates = {}
    local borderMargin = 3
    for ty = borderMargin + 1, levelH - borderMargin do
        for tx = borderMargin + 1, levelW - borderMargin do
            local tile = ctx.level[ty] and ctx.level[ty][tx]
            if tile and tile ~= 0 and tile ~= 14 then -- 非空气、非门
                -- 检查是否是"悬空"的瓦片（上方或下方有空气）
                local above = (ty > 1) and ctx.level[ty - 1] and ctx.level[ty - 1][tx] or 1
                local below = (ty < levelH) and ctx.level[ty + 1] and ctx.level[ty + 1][tx] or 1
                if above == 0 or below == 0 then
                    table.insert(candidates, {tx = tx, ty = ty, tile = tile})
                end
            end
        end
    end

    if #candidates == 0 then
        -- 没有可投掷的瓦片，改为发射岩石弹幕
        PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 3, 0.2, 200, {200, 80, 30}, 12, 1.0)
        return
    end

    -- 随机选择一个瓦片
    local chosen = candidates[math.random(1, #candidates)]
    local tileSize = 32

    -- 移除该瓦片（变成空气）
    ctx.level[chosen.ty][chosen.tx] = 0

    -- 记录待恢复的瓦片
    if not boss.pendingTileRestores then
        boss.pendingTileRestores = {}
    end
    table.insert(boss.pendingTileRestores, {
        tx = chosen.tx, ty = chosen.ty,
        tileType = chosen.tile,
        timer = config.tileRestoreDelay or 5.0,
    })

    -- 计算瓦片世界坐标（中心）
    local tileCX = (chosen.tx - 1) * tileSize + tileSize / 2
    local tileCY = (chosen.ty - 1) * tileSize + tileSize / 2

    -- 计算朝玩家方向的速度
    local px = ctx.player.x + (ctx.player.width or 32) / 2
    local py = ctx.player.y + (ctx.player.height or 64) / 2
    local dx = px - tileCX
    local dy = py - tileCY
    local d = math.sqrt(dx * dx + dy * dy)
    if d < 1 then d = 1 end
    local speed = config.tileThrowSpeed or 450

    -- 创建特殊的瓦片弹幕（忽略地形碰撞，红热视觉）
    table.insert(ctx.enemyProjectiles, {
        x = tileCX, y = tileCY,
        vx = (dx / d) * speed,
        vy = (dy / d) * speed,
        damage = math.floor(boss.damage * 1.5),
        radius = 16,
        color = {255, 80, 30},
        type = "stage_boss_proj",
        subtype = "hot_tile",              -- 特殊子类型：炽热瓦片
        ignoreTerrain = true,              -- 无视地形碰撞
        lifetime = 4.0,
        glow = true,
        tileSize = tileSize,               -- 用于渲染方形瓦片
        originTX = chosen.tx,              -- 原始位置（用于粒子拖尾定位）
        originTY = chosen.ty,
    })

    -- 进入投掷姿态
    boss.gorillaState = "throw"
    boss.gorillaThrowTimer = 0.6
    boss.facingRight = dx > 0
    SafePlaySound("gorilla_throw", 0.9)
end

-- Boss 6: 深渊垂钓者
SKILL_EXEC.tentacle_slam = function(boss, ctx)
    PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 5, 0.1, 200, {60, 160, 200}, 10, 1.2)
end
SKILL_EXEC.lure_trap = function(boss, ctx)
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    table.insert(ctx.enemyProjectiles, {
        x = cx, y = cy, vx = 0, vy = 60,
        damage = boss.damage * 2, radius = 18,
        color = {100, 220, 255},
        type = "stage_boss_proj", lifetime = 5.0, glow = true,
    })
end
SKILL_EXEC.ink_cloud = function(boss, ctx)
    PatternRing(boss, ctx.enemyProjectiles, 10, 110, {30, 30, 60}, 12, 0.8)
end

-- Boss 7: 共振双子 - 互射子弹技能
SKILL_EXEC.twin_cross_fire = function(boss, ctx)
    -- 朝双子对面方向发射子弹
    local twin = boss.twinRef
    if not twin or twin.dead then
        -- 双子已死，改为向玩家射击
        PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 3, 0.15, 180, {160, 80, 255}, 8, 1.0)
        return
    end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    local tx = twin.x + twin.width / 2
    local ty = twin.y + twin.height / 2
    local dx = tx - cx
    local dy = ty - cy
    local d = math.sqrt(dx * dx + dy * dy)
    if d < 1 then return end
    local speed = config.twinBulletSpeed or 160
    local dmg = config.twinBulletDamage or 12
    -- 发射3发扇形子弹朝对方方向
    for i = -1, 1 do
        local angle = math.atan2(dy, dx) + i * 0.2
        table.insert(ctx.enemyProjectiles, {
            x = cx, y = cy,
            vx = math.cos(angle) * speed,
            vy = math.sin(angle) * speed,
            damage = dmg,
            radius = 8,
            color = boss.accentColor or {160, 80, 255},
            type = "stage_boss_proj",
            lifetime = 3.0,
            glow = true,
        })
    end
end

-- Boss 8: X核心战争形态
SKILL_EXEC.mirror_beam = function(boss, ctx)
    PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 5, 0.1, 200, {255, 80, 120}, 10, 1.0)
end
SKILL_EXEC.phase_shift = function(boss, ctx)
    if ctx.player and ctx.player.x then
        local offsetX = (math.random() > 0.5 and 1 or -1) * (100 + math.random(0, 80))
        boss.x = ctx.player.x + offsetX
        boss.y = ctx.player.y - 60 - math.random(0, 40)
    end
    PatternRing(boss, ctx.enemyProjectiles, 8, 130, {255, 100, 150}, 8, 0.8)
end
SKILL_EXEC.x_charge = function(boss, ctx)
    PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 1, 0, 160, {255, 200, 220}, 22, 2.0)
    PatternFan(boss, ctx.player, ctx.enemyProjectiles, 5, math.pi * 0.3, 140, {255, 80, 120}, 8, 0.7)
end
SKILL_EXEC.void_nova = function(boss, ctx)
    PatternRing(boss, ctx.enemyProjectiles, 16, 140, {200, 50, 100}, 10, 1.0)
end

-- Boss 9: 安全系统欧米伽
SKILL_EXEC.turret_burst = function(boss, ctx)
    PatternAimed(boss, ctx.player, ctx.enemyProjectiles, 5, 0.08, 200, {255, 200, 50}, 8, 1.0)
end
SKILL_EXEC.laser_grid = function(boss, ctx)
    local cx = boss.x + boss.width / 2
    local cy = boss.y + boss.height / 2
    local dirs = {{0,-1},{0,1},{-1,0},{1,0},{0.707,-0.707},{0.707,0.707},{-0.707,-0.707},{-0.707,0.707}}
    for _, dir in ipairs(dirs) do
        table.insert(ctx.enemyProjectiles, {
            x = cx, y = cy, vx = dir[1] * 170, vy = dir[2] * 170,
            damage = boss.damage, radius = 10,
            color = {255, 230, 80},
            type = "stage_boss_proj", lifetime = 4.0, glow = true,
        })
    end
end
SKILL_EXEC.system_overload = function(boss, ctx)
    PatternRing(boss, ctx.enemyProjectiles, 16, 150, {255, 200, 30}, 12, 1.1)
end
SKILL_EXEC.omega_barrage = function(boss, ctx)
    PatternSpiral(boss, ctx.enemyProjectiles, 6, 160, {255, 220, 80}, 10, 1.2)
    PatternRing(boss, ctx.enemyProjectiles, 8, 120, {255, 180, 40}, 14, 0.9)
end

-- Boss 10: SA-X 终极体 - 枪口位置计算（根据瞄准角度和朝向）
local function GetCloneMuzzlePos(boss)
    local facingDir = boss.facingRight and 1 or -1
    local aimAngle = boss.cloneAimAngle or 0
    local cx = boss.x + boss.width / 2
    local cy = boss.y + 20  -- 手臂炮基准Y

    if aimAngle == 45 then
        -- 斜上方
        return cx + facingDir * 20, cy - 14
    elseif aimAngle == 90 then
        -- 正上方
        return cx + facingDir * 4, cy - 20
    elseif aimAngle == -45 then
        -- 斜下方
        return cx + facingDir * 20, cy + 8
    else
        -- 水平
        return cx + facingDir * 24, cy + 4
    end
end

-- Boss 10: SA-X 终极体 - 根据瞄准角度获取发射方向向量
local function GetCloneAimDir(boss)
    local facingDir = boss.facingRight and 1 or -1
    local aimAngle = boss.cloneAimAngle or 0

    if aimAngle == 45 then
        local v = 0.7071  -- cos(45°)
        return facingDir * v, -v
    elseif aimAngle == 90 then
        return 0, -1
    elseif aimAngle == -45 then
        local v = 0.7071
        return facingDir * v, v
    else
        return facingDir, 0
    end
end

-- Boss 10: SA-X 终极体 - 3枚平行导弹（从枪口沿瞄准方向发射）
SKILL_EXEC.clone_missile = function(boss, ctx)
    if not ctx.player or not ctx.player.x then return end

    -- 先确保面向玩家
    local playerCX = ctx.player.x + (ctx.player.width or 32) / 2
    local bossCX = boss.x + boss.width / 2
    boss.facingRight = (playerCX - bossCX) > 0

    local mx, my = GetCloneMuzzlePos(boss)
    local dirX, dirY = GetCloneAimDir(boss)
    local speed = 450
    local phaseSpeedMult = 1.0 + (boss.phase - 1) * 0.08

    -- 3枚平行导弹，沿垂直于发射方向偏移12像素
    -- 垂直方向 = (-dirY, dirX) 归一化
    local perpX, perpY = -dirY, dirX
    for i = -1, 1 do
        table.insert(ctx.enemyProjectiles, {
            x = mx + perpX * i * 12,
            y = my + perpY * i * 12,
            vx = dirX * speed * phaseSpeedMult,
            vy = dirY * speed * phaseSpeedMult,
            damage = boss.damage,
            radius = 7, color = {255, 100, 40},
            type = "stage_boss_proj", lifetime = 3.0, glow = true,
            isMissile = true,
        })
    end
    SafePlaySound("missile_fire", 0.7)
end

-- Boss 10: SA-X 终极体 - 单色激光（从枪口朝面朝方向发射，随机红或蓝）
SKILL_EXEC.clone_laser = function(boss, ctx)
    if boss.cloneLaserActive then return end  -- 激光中不重复触发
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end

    -- 先确保面向玩家
    if ctx.player and ctx.player.x then
        local playerCX = ctx.player.x + (ctx.player.width or 32) / 2
        local bossCX = boss.x + boss.width / 2
        boss.facingRight = (playerCX - bossCX) > 0
    end

    boss.cloneLaserActive = true
    boss.cloneLaserTimer = config.laserDuration or 1.5
    boss.cloneLaserIsRed = math.random() > 0.5  -- 随机红或蓝
    boss.cloneLaserHitCooldown = 0
    boss.cloneAimAngle = 0  -- 激光时枪口水平

    SafePlaySound("siren_laser", 0.9)
end

-- 技能分发器
local function ExecuteSkill(boss, skillName, ctx)
    local fn = SKILL_EXEC[skillName]
    if fn then fn(boss, ctx) end
end

-- ====================================================================
-- Stage 5 大猩猩 AI（地面追踪 + 跳砸 + 瓦片投掷）
-- ====================================================================
local function GorillaAI(boss, dt, ctx)
    local player = ctx.player
    if not player or not player.x then return end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end

    local playerCX = player.x + (player.width or 32) / 2
    local bossCX = boss.x + boss.width / 2
    local dx = playerCX - bossCX
    local dist = math.abs(dx)
    boss.facingRight = dx > 0

    -- 初始化状态
    if not boss.gorillaState then
        boss.gorillaState = "idle"
    end

    -- 更新瓦片恢复计时器
    if boss.pendingTileRestores then
        for i = #boss.pendingTileRestores, 1, -1 do
            local restore = boss.pendingTileRestores[i]
            restore.timer = restore.timer - dt
            if restore.timer <= 0 then
                -- 恢复瓦片
                if ctx.level and ctx.level[restore.ty] then
                    ctx.level[restore.ty][restore.tx] = restore.tileType
                end
                -- 恢复特效粒子：在瓦片位置生成闪光
                local tileSize = 32
                local restoreCX = (restore.tx - 1) * tileSize + tileSize / 2
                local restoreCY = (restore.ty - 1) * tileSize + tileSize / 2
                table.insert(ctx.enemyProjectiles, {
                    x = restoreCX, y = restoreCY,
                    vx = 0, vy = 0,
                    damage = 0, radius = 4,
                    color = {100, 200, 255},
                    type = "stage_boss_proj",
                    lifetime = 0.3,
                    glow = true,
                })
                SafePlaySound("gorilla_tile_restore", 0.5)
                table.remove(boss.pendingTileRestores, i)
            end
        end
    end

    -- 投掷动作计时
    if boss.gorillaState == "throw" then
        boss.gorillaThrowTimer = (boss.gorillaThrowTimer or 0) - dt
        boss.vx = 0
        if boss.gorillaThrowTimer <= 0 then
            boss.gorillaState = "idle"
        end
        -- 投掷时不移动，直接return（重力仍然生效，见下方）
        goto applyPhysics
    end

    -- 跳砸状态机
    if boss.gorillaState == "jump" then
        -- 空中追踪玩家水平位置
        local trackDx = playerCX - bossCX
        if math.abs(trackDx) > 10 then
            boss.vx = (trackDx > 0 and 1 or -1) * 160
        end
        -- 开始下落时切换到砸地状态
        if boss.vy >= 0 then
            boss.gorillaState = "stomp"
            boss.vy = 100
        end
        goto applyPhysics
    end

    if boss.gorillaState == "stomp" then
        -- 快速下砸（加速下落，不水平移动）
        boss.vy = boss.vy + (config.gorillaGravity or 1800) * 2.5 * dt
        boss.vx = 0
        -- 着地检测
        if boss.onGround then
            boss.gorillaState = "recover"
            boss.gorillaRecoverTimer = 0.8
            boss.vy = 0
            boss.vx = 0

            -- 砸地震波伤害
            local shockRange = config.stompShockRange or 120
            local shockDist = math.abs(playerCX - bossCX)
            if shockDist < shockRange and (player.invincible or 0) <= 0 then
                if math.abs(player.y - boss.y) < boss.height + 30 then
                    player.energy = (player.energy or 100) - (config.stompDamage or 35)
                    player.invincible = 1.0
                    SafePlaySound("player_hit", 0.8)
                end
            end

            -- 砸地弹幕（地面波）
            PatternGroundWave(boss, ctx.enemyProjectiles, 180, {200, 100, 40}, 14, 0.8)
            SafePlaySound("gorilla_stomp_land", 1.0)
        end
        goto applyPhysics
    end

    if boss.gorillaState == "recover" then
        boss.gorillaRecoverTimer = (boss.gorillaRecoverTimer or 0) - dt
        boss.vx = 0
        if boss.gorillaRecoverTimer <= 0 then
            boss.gorillaState = "idle"
        end
        goto applyPhysics
    end

    -- idle状态：追踪玩家
    do
        local phaseSpeedMult = 1.0 + (boss.phase - 1) * 0.15
        local dir = dx > 0 and 1 or -1

        -- 卡墙检测：如果持续撞墙超过阈值，跳跃脱困
        if boss.gorillaStuckTimer and boss.gorillaStuckTimer > 0.6 and boss.onGround then
            -- 撞墙时间过长，跳跃尝试翻越
            boss.gorillaState = "jump"
            boss.vy = -(config.jumpForce or 800) * 0.7
            boss.vx = dir * 180
            boss.gorillaStuckTimer = 0
            SafePlaySound("gorilla_jump", 0.6)
            goto applyPhysics
        end

        if dist > 60 then
            boss.vx = dir * config.speed * phaseSpeedMult
        elseif dist < 30 then
            boss.vx = -dir * config.speed * 0.5
        else
            boss.vx = 0
        end
    end

    ::applyPhysics::
    -- 重力
    if boss.gorillaState ~= "stomp" then
        boss.vy = (boss.vy or 0) + (config.gorillaGravity or 1800) * dt
    end

    -- 物理移动
    if ctx.Physics and ctx.level then
        local levelW = ctx.levelWidth or 60
        local levelH = ctx.levelHeight or 22
        local hitGround, hitWall = ctx.Physics.MoveEntity(ctx.level, boss, dt, levelW, levelH)
        boss.onGround = hitGround

        -- 追踪撞墙状态（idle时才累计）
        if hitWall and boss.gorillaState == "idle" then
            boss.gorillaStuckTimer = (boss.gorillaStuckTimer or 0) + dt
        else
            boss.gorillaStuckTimer = 0
        end
        boss.gorillaHitWall = hitWall
    end
end

-- ====================================================================
-- Stage 10 克隆体 AI（地面追踪 + 跳跃 + 瞄准）
-- ====================================================================
local function CloneSamusAI(boss, dt, ctx)
    local player = ctx.player
    if not player or not player.x then return end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end

    local playerCX = player.x + (player.width or 32) / 2
    local playerCY = player.y + (player.height or 64) / 2
    local bossCX = boss.x + boss.width / 2
    local bossCY = boss.y + boss.height / 2
    local dx = playerCX - bossCX
    local dy = playerCY - bossCY
    local dist = math.abs(dx)
    boss.facingRight = dx > 0

    -- 速度随阶段增加
    local phaseSpeedMult = 1.0 + (boss.phase - 1) * 0.12

    -- ===== 激光状态更新（单色单方向，从枪口发射） =====
    if boss.cloneLaserActive then
        boss.cloneLaserTimer = (boss.cloneLaserTimer or 0) - dt
        boss.vx = 0  -- 激光期间停止移动

        -- 激光伤害判定（每0.2秒）
        boss.cloneLaserHitCooldown = (boss.cloneLaserHitCooldown or 0) - dt
        if boss.cloneLaserHitCooldown <= 0 then
            boss.cloneLaserHitCooldown = 0.2
            local laserRange = config.laserRange or 600
            local laserW = config.laserWidth or 8
            local muzzleX, muzzleY = GetCloneMuzzlePos(boss)
            local playerInvincible = player.invincible or 0

            if playerInvincible <= 0 and not (player.frozen and player.frozen > 0) then
                local playerTop = player.y
                local playerBot = player.y + (player.height or 64)
                local laserTop = muzzleY - laserW
                local laserBot = muzzleY + laserW

                if playerBot > laserTop and playerTop < laserBot then
                    -- 单方向激光：从枪口朝面朝方向
                    local laserStartX, laserEndX
                    if boss.facingRight then
                        laserStartX = muzzleX
                        laserEndX = muzzleX + laserRange
                    else
                        laserStartX = muzzleX - laserRange
                        laserEndX = muzzleX
                    end
                    if player.x + (player.width or 32) > laserStartX and player.x < laserEndX then
                        if boss.cloneLaserIsRed then
                            player.energy = (player.energy or 100) - (config.laserRedDamage or 40)
                            player.invincible = 1.0
                            SafePlaySound("player_hit", 0.8)
                        else
                            player.energy = (player.energy or 100) - (config.laserBlueDamage or 8)
                            player.invincible = 1.0
                            player.frozen = config.laserFreezeTime or 2.5
                            SafePlaySound("siren_freeze", 0.9)
                        end
                    end
                end
            end
        end

        if boss.cloneLaserTimer <= 0 then
            boss.cloneLaserActive = false
        end

        -- 激光期间仍受重力
        boss.vy = (boss.vy or 0) + (config.cloneGravity or 1800) * dt
        if ctx.Physics and ctx.level then
            local hitGround = ctx.Physics.MoveEntity(
                ctx.level, boss, dt,
                ctx.levelWidth or 60, ctx.levelHeight or 22)
            boss.onGround = hitGround
        end

        boss.cloneState = "idle"
        return
    end

    -- ===== 追踪移动（积极追击） =====
    local dir = dx > 0 and 1 or -1
    if dist > 50 then
        boss.vx = dir * config.speed * phaseSpeedMult
    elseif dist < 25 then
        boss.vx = -dir * config.speed * 0.5
    else
        boss.vx = 0
    end

    -- 重力
    boss.vy = (boss.vy or 0) + (config.cloneGravity or 1800) * dt

    -- ===== 跳跃逻辑 =====
    boss.jumpTimer = (boss.jumpTimer or 0) + dt
    local jumpCD = (config.jumpCooldown or 1.0) / (1 + (boss.phase - 1) * 0.15)

    if boss.onGround and boss.jumpTimer >= jumpCD then
        local shouldJump = false

        if player.y < boss.y - 48 then
            shouldJump = true
        end

        if ctx.Physics and ctx.level then
            local wallDir = boss.facingRight and 1 or -1
            local hitWall = ctx.Physics.CheckWallCollision(
                ctx.level, boss.x, boss.y, boss.width, boss.height,
                wallDir, ctx.levelWidth or 60, ctx.levelHeight or 22)
            if hitWall then
                shouldJump = true
            end
        end

        if dist > 100 and math.random() < 0.03 then
            shouldJump = true
        end

        if dist < 120 and math.random() < 0.01 then
            shouldJump = true
        end

        if shouldJump then
            boss.vy = -(config.jumpForce or 735)
            boss.jumpTimer = 0
            boss.onGround = false
            boss.cloneIsMorphBall = true  -- 跳跃时变形球
            boss.cloneBallRotation = boss.cloneBallRotation or 0
            SafePlaySound("spin_jump", 0.6)
        end
    end

    -- 落地时退出变形球
    if boss.onGround and boss.cloneIsMorphBall then
        boss.cloneIsMorphBall = false
    end

    -- 变形球旋转动画
    if boss.cloneIsMorphBall then
        local rotSpeed = boss.facingRight and 720 or -720
        boss.cloneBallRotation = (boss.cloneBallRotation or 0) + rotSpeed * dt
    end

    -- 物理移动
    if ctx.Physics and ctx.level then
        local hitGround, hitWall = ctx.Physics.MoveEntity(
            ctx.level, boss, dt,
            ctx.levelWidth or 60, ctx.levelHeight or 22)
        boss.onGround = hitGround
    end

    -- ===== 瞄准角度（根据玩家位置调整枪口方向） =====
    if not boss.cloneIsMorphBall then
        local armY = boss.y + 20
        local aimDy = playerCY - armY
        local aimDeg = math.deg(math.atan2(aimDy, math.abs(dx)))
        if aimDeg < -30 then
            boss.cloneAimAngle = 45    -- 斜上方
        elseif aimDeg > 30 then
            boss.cloneAimAngle = -45   -- 斜下方
        else
            boss.cloneAimAngle = 0     -- 水平
        end
    end

    -- ===== 动画状态 =====
    if boss.cloneIsMorphBall then
        boss.cloneState = "morphball"
    elseif not boss.onGround then
        boss.cloneState = boss.vy < 0 and "jump" or "fall"
    elseif math.abs(boss.vx) > 10 then
        boss.cloneState = "run"
    else
        boss.cloneState = "idle"
    end

    -- 动画帧更新
    boss.cloneAnimTime = (boss.cloneAnimTime or 0) + dt
    if boss.cloneAnimTime > 0.08 then
        boss.cloneAnimFrame = (boss.cloneAnimFrame or 0) + 1
        boss.cloneAnimTime = 0
    end
end

-- ====================================================================
-- Stage 4 警灯怪 AI（地面追踪 + 跳跃上平台 + 激光技能）
-- ====================================================================
local function SirenLightAI(boss, dt, ctx)
    local player = ctx.player
    if not player or not player.x then return end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end

    local playerCX = player.x + (player.width or 32) / 2
    local playerCY = player.y + (player.height or 64) / 2
    local bossCX = boss.x + boss.width / 2
    local bossCY = boss.y + boss.height / 2
    local dx = playerCX - bossCX
    local dist = math.abs(dx)
    boss.facingRight = dx > 0

    -- 激光状态更新（激光期间停止移动）
    if boss.sirenLaserActive then
        boss.sirenLaserTimer = (boss.sirenLaserTimer or 0) - dt
        boss.vx = 0

        -- 激光伤害判定（每0.2秒判定一次）
        boss.sirenLaserHitCooldown = (boss.sirenLaserHitCooldown or 0) - dt
        if boss.sirenLaserHitCooldown <= 0 then
            boss.sirenLaserHitCooldown = 0.2
            -- 检测玩家是否在激光范围内
            local laserRange = config.laserRange or 600
            local laserW = config.laserWidth or 8
            local laserY = bossCY
            local playerInvincible = player.invincible or 0

            if playerInvincible <= 0 and not (player.frozen and player.frozen > 0) then
                -- 检查玩家纵向是否在激光宽度内
                local playerTop = player.y
                local playerBot = player.y + (player.height or 64)
                local laserTop = laserY - laserW
                local laserBot = laserY + laserW

                if playerBot > laserTop and playerTop < laserBot then
                    -- 判断左侧激光
                    local leftEnd = boss.x - laserRange
                    local rightEnd = boss.x
                    if player.x + (player.width or 32) > leftEnd and player.x < rightEnd then
                        local isRed = boss.sirenLaserLeftRed
                        if isRed then
                            player.energy = (player.energy or 100) - (config.laserRedDamage or 50)
                            player.invincible = 1.0
                            SafePlaySound("player_hit", 0.8)
                        else
                            player.energy = (player.energy or 100) - (config.laserBlueDamage or 10)
                            player.invincible = 1.0
                            player.frozen = config.laserFreezeTime or 3.0
                            SafePlaySound("siren_freeze", 0.9)
                        end
                    end

                    -- 判断右侧激光
                    local rLeftEnd = boss.x + boss.width
                    local rRightEnd = boss.x + boss.width + laserRange
                    if player.x + (player.width or 32) > rLeftEnd and player.x < rRightEnd then
                        local isRed = not boss.sirenLaserLeftRed
                        if isRed then
                            player.energy = (player.energy or 100) - (config.laserRedDamage or 50)
                            player.invincible = 1.0
                            SafePlaySound("player_hit", 0.8)
                        else
                            player.energy = (player.energy or 100) - (config.laserBlueDamage or 10)
                            player.invincible = 1.0
                            player.frozen = config.laserFreezeTime or 3.0
                            SafePlaySound("siren_freeze", 0.9)
                        end
                    end
                end
            end
        end

        if boss.sirenLaserTimer <= 0 then
            boss.sirenLaserActive = false
        end

        -- 激光期间仍受重力
        boss.vy = (boss.vy or 0) + (config.sirenGravity or 1800) * dt
        if ctx.Physics and ctx.level then
            local hitGround, hitWall = ctx.Physics.MoveEntity(
                ctx.level, boss, dt,
                ctx.levelWidth or 60, ctx.levelHeight or 22)
            boss.onGround = hitGround
        end
        return
    end

    -- 追踪移动
    local dir = dx > 0 and 1 or -1
    if dist > 50 then
        boss.vx = dir * config.speed
    elseif dist < 25 then
        boss.vx = -dir * config.speed * 0.5
    else
        boss.vx = 0
    end

    -- 重力
    boss.vy = (boss.vy or 0) + (config.sirenGravity or 1800) * dt

    -- 跳跃逻辑（追踪玩家上平台）
    boss.jumpTimer = (boss.jumpTimer or 0) + dt
    local jumpCD = config.jumpCooldown or 1.2

    if boss.onGround and boss.jumpTimer >= jumpCD then
        local shouldJump = false

        -- 玩家在上方时跳
        if player.y < boss.y - 60 then
            shouldJump = true
        end

        -- 撞墙时跳
        if ctx.Physics and ctx.level then
            local wallDir = boss.facingRight and 1 or -1
            local hitWall = ctx.Physics.CheckWallCollision(
                ctx.level, boss.x, boss.y, boss.width, boss.height,
                wallDir, ctx.levelWidth or 60, ctx.levelHeight or 22)
            if hitWall then
                shouldJump = true
            end
        end

        -- 追击中偶尔随机跳
        if dist > 120 and math.random() < 0.02 then
            shouldJump = true
        end

        if shouldJump then
            boss.vy = -(config.jumpForce or 700)
            boss.jumpTimer = 0
            boss.onGround = false
            SafePlaySound("siren_jump", 0.6)
        end
    end

    -- 物理移动
    if ctx.Physics and ctx.level then
        local hitGround, hitWall = ctx.Physics.MoveEntity(
            ctx.level, boss, dt,
            ctx.levelWidth or 60, ctx.levelHeight or 22)
        boss.onGround = hitGround
    end
end

-- ====================================================================
-- Stage 7 共振双子 AI（浮动+同步移动+激光连线）
-- ====================================================================
local function TwinBossAI(boss, dt, ctx)
    local player = ctx.player
    if not player or not player.x then return end
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config then return end

    local twin = boss.twinRef
    local twinAlive = twin and not twin.dead

    -- ===== 复活机制：同伴死亡后10秒复活 =====
    if boss.twinPartnerDead and twin then
        boss.twinReviveCountdown = (boss.twinReviveCountdown or 0) - dt
        if boss.twinReviveCountdown <= 0 then
            -- 复活死亡的同伴！
            twin.dead = false
            twin.deathPhase = nil
            twin.deathTimer = 0
            twin.twinWaitingRevive = false
            twin.health = twin.maxHealth
            twin.flashTime = 0
            twin.invulnerable = true   -- 复活后短暂无敌

            -- 复活位置：在存活boss附近，保持间距
            local sep = config.twinSeparation or 192
            if boss.twinIndex == 1 then
                twin.x = boss.x + sep - twin.width
            else
                twin.x = boss.x - sep
            end
            twin.y = boss.y

            -- 清除复活相关状态
            boss.twinPartnerDead = false
            boss.twinReviveCountdown = 0

            -- 复活后1秒无敌保护
            twin.twinReviveInvulTimer = 1.0

            -- 重置激光计时器（给玩家一些喘息）
            boss.twinLaserTimer = config.twinLaserInterval or 10.0
            boss.twinLaserActive = false
            twin.twinLaserActive = false
            twin.twinLaserRemaining = 0

            SafePlaySound("boss_warning", 0.8)
            print(string.format("[StageBoss] Twin '%s' REVIVED at full HP!", twin.bossName or "Twin"))

            -- 刷新twinAlive
            twinAlive = true
        end
    end

    -- 复活无敌计时器递减
    if boss.twinReviveInvulTimer and boss.twinReviveInvulTimer > 0 then
        boss.twinReviveInvulTimer = boss.twinReviveInvulTimer - dt
        if boss.twinReviveInvulTimer <= 0 then
            boss.invulnerable = false
            boss.twinReviveInvulTimer = 0
        end
    end

    -- 初始化双子状态（仅在主控boss上执行）
    if not boss.twinLaserTimer then
        boss.twinLaserTimer = config.twinLaserInterval or 10.0
    end
    if not boss.twinLaserActive then
        boss.twinLaserActive = false
    end
    if not boss.twinLaserRemaining then
        boss.twinLaserRemaining = 0
    end
    if not boss.twinLaserHitCooldown then
        boss.twinLaserHitCooldown = 0
    end

    local separation = config.twinSeparation or 192

    -- 确定哪个是"主控"（twinIndex == 1 为主控，负责同步逻辑）
    local isMaster = (boss.twinIndex == 1)

    -- ===== 激光阶段逻辑（仅主控执行） =====
    if isMaster and twinAlive then
        if boss.twinLaserActive then
            -- 激光进行中
            boss.twinLaserRemaining = boss.twinLaserRemaining - dt
            -- 同步到副控
            twin.twinLaserActive = true
            twin.twinLaserRemaining = boss.twinLaserRemaining

            -- 激光伤害判定
            boss.twinLaserHitCooldown = (boss.twinLaserHitCooldown or 0) - dt
            if boss.twinLaserHitCooldown <= 0 then
                boss.twinLaserHitCooldown = config.twinLaserHitInterval or 0.3

                -- 计算激光线段（两boss中心连线）
                local ax = boss.x + boss.width / 2
                local ay = boss.y + boss.height / 2
                local bx = twin.x + twin.width / 2
                local by = twin.y + twin.height / 2

                -- 检测玩家是否在激光线段内
                local px = player.x + (player.width or 32) / 2
                local py = player.y + (player.height or 64) / 2
                local playerInvincible = player.invincible or 0

                if playerInvincible <= 0 then
                    -- 点到线段距离
                    local laserDx = bx - ax
                    local laserDy = by - ay
                    local laserLen = math.sqrt(laserDx * laserDx + laserDy * laserDy)
                    if laserLen > 1 then
                        local t = ((px - ax) * laserDx + (py - ay) * laserDy) / (laserLen * laserLen)
                        t = math.max(0, math.min(1, t))
                        local closestX = ax + t * laserDx
                        local closestY = ay + t * laserDy
                        local distToLaser = math.sqrt((px - closestX)^2 + (py - closestY)^2)

                        local laserWidth = 20  -- 激光碰撞宽度
                        if distToLaser < laserWidth then
                            local laserDmg = config.twinLaserDamage or 30
                            player.energy = (player.energy or 100) - laserDmg
                            player.invincible = 0.5
                            SafePlaySound("player_hit", 0.9)
                        end
                    end
                end
            end

            if boss.twinLaserRemaining <= 0 then
                boss.twinLaserActive = false
                boss.twinLaserTimer = config.twinLaserInterval or 10.0
                twin.twinLaserActive = false
                twin.twinLaserRemaining = 0
            end

            -- 激光期间静止不动
            boss.vx = 0
            boss.vy = 0
            if twinAlive then
                twin.vx = 0
                twin.vy = 0
            end
            -- 只做浮动动画
            boss.y = boss.y + math.sin((boss.flyPhase or 0) * 3) * 8 * dt
            if twinAlive then
                twin.y = twin.y + math.sin((twin.flyPhase or 0) * 3) * 8 * dt
            end
            return
        else
            -- 激光冷却计时
            boss.twinLaserTimer = boss.twinLaserTimer - dt
            if boss.twinLaserTimer <= 0 then
                boss.twinLaserActive = true
                boss.twinLaserRemaining = config.twinLaserDuration or 5.0
                boss.twinLaserHitCooldown = 0
                SafePlaySound("siren_laser", 0.9)
            end
        end
    end

    -- ===== 副控不自己执行移动（由主控同步） =====
    if not isMaster and twinAlive then
        -- 副控直接return，移动由主控驱动
        -- 只更新浮动动画
        boss.y = boss.y + math.sin((boss.flyPhase or 0) * 2) * 15 * dt
        return
    end

    -- ===== 移动逻辑（主控执行，带动副控） =====
    local cx = boss.x + boss.width / 2
    local px = player.x + (player.width or 32) / 2
    local py = player.y + (player.height or 48) / 2
    boss.facingRight = px > cx

    -- 朝玩家方向水平移动
    local dx = px - cx
    local idealDist = 120
    local dist = math.abs(dx)

    if dist > idealDist + 40 then
        boss.vx = (dx > 0 and 1 or -1) * config.speed
    elseif dist < idealDist - 40 then
        boss.vx = (dx > 0 and -1 or 1) * config.speed * 0.5
    else
        boss.vx = 0
    end

    -- 垂直跟踪玩家
    local dy = py - (boss.y + boss.height / 2)
    local targetY = py - 40  -- 略高于玩家
    local yDiff = targetY - (boss.y + boss.height / 2)
    boss.vy = yDiff * 1.5

    -- 浮动效果
    boss.y = boss.y + math.sin((boss.flyPhase or 0) * 2) * 15 * dt

    -- 应用移动
    boss.x = boss.x + boss.vx * dt
    boss.y = boss.y + boss.vy * dt

    -- 同步副控位置：始终在主控右侧保持固定距离
    if twinAlive then
        twin.x = boss.x + separation - twin.width
        twin.y = boss.y  -- 同高度
        twin.facingRight = not boss.facingRight  -- 面向方向：两个面对面
        twin.vx = boss.vx
        twin.vy = boss.vy
    end

    -- 如果双子已死，改为标准浮动AI
    if not twinAlive then
        local dyF = py - (boss.y + boss.height / 2)
        local dxF = px - cx
        local distF = math.sqrt(dxF * dxF + dyF * dyF)
        if distF > 100 then
            boss.x = boss.x + (dxF / distF) * config.speed * dt
            boss.y = boss.y + (dyF / distF) * config.speed * dt * 0.5
        end
    end
end

-- ====================================================================
-- AI 更新
-- ====================================================================

-- 基础地面AI（重力+追踪+物理碰撞）
local function BaseGroundAI(boss, dt, ctx)
    local player = ctx.player
    if not player or not player.x then return end

    boss.facingRight = player.x > boss.x
    local dir = boss.facingRight and 1 or -1

    if not boss.isCharging then
        boss.vx = dir * boss.speed
    end

    -- 重力（与玩家一致1800，避免下落过慢导致蹦跳感）
    boss.vy = (boss.vy or 0) + 1800 * dt

    -- 物理移动 (MoveEntity 直接修改 entity 表的 x/y/vx/vy)
    if ctx.Physics and ctx.level then
        local levelW = ctx.levelWidth or 60
        local levelH = ctx.levelHeight or 22
        local hitGround, hitWall = ctx.Physics.MoveEntity(ctx.level, boss, dt, levelW, levelH)
        boss.onGround = hitGround
    end
end

-- 基础浮动AI（悬浮+距离保持）
local function BaseFloatingAI(boss, dt, ctx)
    local player = ctx.player
    if not player or not player.x then return end

    local cx = boss.x + boss.width / 2
    local px = player.x + (player.width or 32) / 2
    local py = player.y + (player.height or 48) / 2

    boss.facingRight = px > cx

    local dx = px - cx
    local dy = py - (boss.y + boss.height / 2)
    local dist = math.sqrt(dx * dx + dy * dy)

    local idealDist = 160
    if dist > idealDist + 50 then
        boss.x = boss.x + (dx / dist) * boss.speed * dt
        boss.y = boss.y + (dy / dist) * boss.speed * dt * 0.5
    elseif dist < idealDist - 50 then
        boss.x = boss.x - (dx / dist) * boss.speed * dt
        boss.y = boss.y - (dy / dist) * boss.speed * dt * 0.5
    end

    -- 上下漂浮
    boss.y = boss.y + math.sin((boss.skillTimer or 0) * 2) * 20 * dt
end

-- 技能冷却和执行逻辑
local function UpdateSkillRotation(boss, dt, ctx)
    boss.skillTimer = (boss.skillTimer or 0) + dt
    boss.shootCooldown = boss.shootCooldown - dt

    if boss.shootCooldown <= 0 then
        -- 获取当前阶段的技能列表
        local skills = boss.skills
        local config = StageBoss.CONFIGS[boss.bossStage]
        if config then
            if boss.phase == 2 and config.phase2Skills then
                skills = config.phase2Skills
            elseif boss.phase == 3 and config.phase3Skills then
                skills = config.phase3Skills
            elseif boss.phase == 4 and config.phase4Skills then
                skills = config.phase4Skills
            end
        end

        if skills and #skills > 0 then
            local idx = ((boss.skillIndex - 1) % #skills) + 1
            local skill = skills[idx]
            ExecuteSkill(boss, skill, ctx)

            boss.attackCount = (boss.attackCount or 0) + 1
            if boss.attackCount >= (boss.skillChangeInterval or 2) then
                boss.attackCount = 0
                boss.skillIndex = (boss.skillIndex or 1) + 1
                if boss.skillIndex > #skills then
                    boss.skillIndex = 1
                end
            end
        end

        -- 根据血量调整冷却（血量越低攻击越快）
        local healthRatio = boss.health / boss.maxHealth
        local baseCooldown = config and config.shootCooldown or 2.0
        boss.shootCooldown = baseCooldown * (0.6 + healthRatio * 0.4)
    end
end

-- 阶段检查（多阶段BOSS）
local function UpdatePhaseTransition(boss, dt)
    local config = StageBoss.CONFIGS[boss.bossStage]
    if not config or not config.phaseThresholds then return false end

    -- 阶段转换中
    if boss.phaseTransitioning then
        boss.phaseTransitionTimer = boss.phaseTransitionTimer - dt
        if boss.phaseTransitionTimer <= 0 then
            boss.phaseTransitioning = false
            boss.invulnerable = false
        end
        return true
    end

    -- 检查阶段变化
    local hpRatio = boss.health / boss.maxHealth
    local newPhase = 1
    for i, threshold in ipairs(config.phaseThresholds) do
        if hpRatio <= threshold then
            newPhase = i + 1
        end
    end

    if newPhase > boss.phase then
        boss.phase = newPhase
        boss.phaseTransitioning = true
        boss.phaseTransitionTimer = 1.0
        boss.invulnerable = true
        boss.skillIndex = 1
        boss.attackCount = 0
        print(string.format("[StageBoss] '%s' entered Phase %d!", boss.bossName or "Boss", newPhase))
        return true
    end

    return false
end

-- 特殊状态更新
local function UpdateSpecialStates(boss, dt, ctx)
    -- 冲刺状态
    if boss.isCharging then
        boss.chargeTimer = boss.chargeTimer - dt
        boss.vx = boss.chargeDir * (boss.speed * 4)
        if boss.chargeTimer <= 0 then
            boss.isCharging = false
            boss.vx = 0
        end
    end

    -- 护盾状态
    if boss.shieldActive then
        boss.shieldTimer = boss.shieldTimer - dt
        if boss.shieldTimer <= 0 then
            boss.shieldActive = false
        end
    end

    -- 隐身状态
    if boss.stealthActive then
        boss.stealthTimer = boss.stealthTimer - dt
        if boss.teleportTargetX then
            local dx = boss.teleportTargetX - boss.x
            local dy = (boss.teleportTargetY or boss.y) - boss.y
            boss.x = boss.x + dx * dt * 3
            boss.y = boss.y + dy * dt * 3
        end
        if boss.stealthTimer <= 0 then
            boss.stealthActive = false
            PatternRing(boss, ctx.enemyProjectiles, 6, 120, boss.accentColor or {150, 100, 200}, 8, 0.8)
        end
    end
end

-- 主AI更新入口
function StageBoss.UpdateAI(boss, dt, ctx)
    if boss.dead then return end
    if not ctx.player or not ctx.player.x then return end

    -- 阶段转换检查
    if UpdatePhaseTransition(boss, dt) then
        return
    end

    -- 特殊状态更新
    UpdateSpecialStates(boss, dt, ctx)

    -- 基础移动AI
    local aiType = boss.aiType or "ground"

    if aiType == "ground" then
        BaseGroundAI(boss, dt, ctx)
    elseif aiType == "gorilla" then
        GorillaAI(boss, dt, ctx)
    elseif aiType == "clone_samus" then
        CloneSamusAI(boss, dt, ctx)
    elseif aiType == "siren_light" then
        SirenLightAI(boss, dt, ctx)
    elseif aiType == "twin" then
        TwinBossAI(boss, dt, ctx)
    else
        BaseFloatingAI(boss, dt, ctx)
    end

    -- 技能释放
    UpdateSkillRotation(boss, dt, ctx)

    -- 飞行动画相位
    boss.flyPhase = (boss.flyPhase or 0) + dt
end

-- ====================================================================
-- 伤害修正
-- ====================================================================
function StageBoss.GetDamageMultiplier(boss, projX)
    if boss.invulnerable then return 0 end
    if boss.shieldActive then return 0.3 end

    -- 双子Boss方向性受击：子弹必须在两个Boss连线内部才能造成伤害
    if boss.isTwinBoss and projX then
        local twin = boss.twinRef
        if twin and not twin.dead then
            local bossCX = boss.x + boss.width / 2
            local twinCX = twin.x + twin.width / 2
            local minX = math.min(bossCX, twinCX)
            local maxX = math.max(bossCX, twinCX)
            -- 子弹必须在两个Boss中心X之间才能造成伤害
            if projX < minX or projX > maxX then
                return 0  -- 连线外部，不可攻击
            end
        end
        -- 双子已死，全方位可攻击
    end

    return 1.0
end

return StageBoss
