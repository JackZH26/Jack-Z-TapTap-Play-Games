--[[
    Enemy.lua - 敌人AI系统
    处理敌人生成、行为和状态
]]

local Config = require("scripts.game.Config")
local Physics = require("scripts.game.Physics")

local Enemy = {}

-- ====================================================================
-- 敌人生成
-- ====================================================================

--- 创建敌人
---@param enemyType string 敌人类型
---@param x number 位置X
---@param y number 位置Y
---@return table 敌人数据
function Enemy.Create(enemyType, x, y)
    local typeConfig = Config.ENEMY_TYPES[enemyType] or Config.ENEMY_TYPES.crawler

    return {
        id = math.random(100000, 999999),
        type = enemyType,
        x = x,
        y = y,
        vx = 0,
        vy = 0,
        width = typeConfig.width,
        height = typeConfig.height,
        health = typeConfig.health,
        maxHealth = typeConfig.health,
        damage = typeConfig.damage,
        speed = typeConfig.speed or 60,
        facing = math.random() > 0.5 and 1 or -1,

        -- 状态
        dead = false,
        deathPhase = nil,
        deathTimer = 0,
        flashTime = 0,
        animFrame = 0,

        -- 特殊属性
        isBoss = typeConfig.isBoss or false,
        goldDrop = typeConfig.goldDrop or 10,

        -- 飞行者属性
        flyHeight = typeConfig.flyHeight or 0,
        flyPhase = math.random() * math.pi * 2,
        baseY = y,

        -- 射击者属性
        shootCooldown = typeConfig.shootCooldown or 0,
        shootTimer = 0,
        projectileSpeed = typeConfig.projectileSpeed or 300,

        -- 冲锋者属性
        isCharging = false,
        chargeSpeed = typeConfig.chargeSpeed or 350,
        detectionRange = typeConfig.detectionRange or 200,
        chargeCooldown = 0,

        -- BOSS属性
        shieldActive = false,
        shieldTimer = 0,
        attackPattern = 1,
        patternTimer = 0,
    }
end

--- 生成随机敌人
---@param level table 关卡数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@param count number 敌人数量
---@return table 敌人列表
function Enemy.SpawnRandom(level, levelWidth, levelHeight, count)
    local enemies = {}
    local tileSize = Config.TILE_SIZE
    local types = {"crawler", "flyer", "shooter", "charger"}

    for i = 1, count do
        local attempts = 0
        local spawned = false

        while not spawned and attempts < 50 do
            local tx = math.random(4, levelWidth - 4)
            local ty = math.random(4, levelHeight - 4)

            -- 检查是否是空地
            local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)
            local belowTile = Physics.GetTile(level, tx, ty + 1, levelWidth, levelHeight)

            if tile == Physics.TILE.EMPTY and
               (belowTile == Physics.TILE.SOLID or belowTile == Physics.TILE.ORGANIC) then

                local worldX, worldY = Physics.TileToWorld(tx, ty)
                local enemyType = types[math.random(1, #types)]

                local enemy = Enemy.Create(enemyType, worldX, worldY - 10)
                table.insert(enemies, enemy)
                spawned = true
            end

            attempts = attempts + 1
        end
    end

    return enemies
end

--- 生成小BOSS (练手房间用)
---@param x number 位置X
---@param y number 位置Y
---@return table BOSS数据
function Enemy.SpawnMiniBoss(x, y)
    return Enemy.Create("mini_boss", x, y)
end

--- 创建小BOSS (MatchManager调用)
---@return table BOSS数据
function Enemy.CreateMiniBoss()
    local boss = Enemy.Create("mini_boss", 0, 0)
    boss.health = Config.MINI_BOSS_HEALTH
    boss.maxHealth = Config.MINI_BOSS_HEALTH
    boss.isBoss = true
    boss.goldDrop = Config.BOSS_KILL_GOLD or 100
    return boss
end

-- ====================================================================
-- 敌人AI更新
-- ====================================================================

--- 更新单个敌人
---@param enemy table 敌人数据
---@param level table 关卡数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@param playerX number 玩家X
---@param playerY number 玩家Y
---@param dt number 时间步长
---@return table|nil 生成的投射物
function Enemy.Update(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    -- 死亡处理
    if enemy.dead then
        enemy.deathTimer = enemy.deathTimer + dt
        local flashDuration = enemy.isBoss and 0.4 or 0.15

        if enemy.deathPhase == "flash" and enemy.deathTimer >= flashDuration then
            enemy.deathPhase = "dissolve"
            enemy.deathTimer = 0
        end

        return nil
    end

    -- 受伤闪烁
    if enemy.flashTime > 0 then
        enemy.flashTime = enemy.flashTime - dt
    end

    -- 动画帧
    enemy.animFrame = enemy.animFrame + dt

    -- 根据类型更新AI
    if enemy.type == "crawler" then
        return Enemy.UpdateCrawler(enemy, level, levelWidth, levelHeight, dt)
    elseif enemy.type == "flyer" then
        return Enemy.UpdateFlyer(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    elseif enemy.type == "shooter" then
        return Enemy.UpdateShooter(enemy, playerX, playerY, dt)
    elseif enemy.type == "charger" then
        return Enemy.UpdateCharger(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    elseif enemy.type == "mini_boss" then
        return Enemy.UpdateMiniBoss(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    elseif enemy.type == "boss_giant" then
        return Enemy.UpdateBossGiant(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    elseif enemy.type == "boss_core" then
        return Enemy.UpdateBossCore(enemy, playerX, playerY, dt)
    end

    return nil
end

--- 爬行者AI
function Enemy.UpdateCrawler(enemy, level, levelWidth, levelHeight, dt)
    -- 水平移动
    enemy.vx = enemy.facing * enemy.speed

    -- 检测前方是否有墙或悬崖
    local frontX = enemy.facing > 0 and (enemy.x + enemy.width + 5) or (enemy.x - 5)
    local frontTx, frontTy = Physics.WorldToTile(frontX, enemy.y + enemy.height / 2)
    local frontTile = Physics.GetTile(level, frontTx, frontTy, levelWidth, levelHeight)

    -- 检测脚下是否有地面
    local groundTx, groundTy = Physics.WorldToTile(frontX, enemy.y + enemy.height + 5)
    local groundTile = Physics.GetTile(level, groundTx, groundTy, levelWidth, levelHeight)

    -- 遇到墙或悬崖就转向
    if frontTile == Physics.TILE.SOLID or frontTile == Physics.TILE.ORGANIC or
       groundTile == Physics.TILE.EMPTY then
        enemy.facing = -enemy.facing
    end

    -- 应用重力
    enemy.vy = enemy.vy + Config.GRAVITY * dt * 0.5

    -- 移动
    Physics.MoveEntity(level, enemy, dt, levelWidth, levelHeight)

    return nil
end

--- 飞行者AI
function Enemy.UpdateFlyer(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    -- 飞行动画
    enemy.flyPhase = enemy.flyPhase + dt * 3

    -- 朝玩家方向缓慢移动
    local dx = playerX - enemy.x
    local dy = playerY - enemy.y
    local dist = math.sqrt(dx * dx + dy * dy)

    if dist > 50 then
        enemy.vx = (dx / dist) * enemy.speed * 0.5
        enemy.vy = (dy / dist) * enemy.speed * 0.3 + math.sin(enemy.flyPhase) * 30
    else
        enemy.vx = enemy.vx * 0.9
        enemy.vy = math.sin(enemy.flyPhase) * 50
    end

    -- 更新朝向
    if dx > 0 then
        enemy.facing = 1
    else
        enemy.facing = -1
    end

    -- 直接移动 (飞行者不受地形碰撞)
    enemy.x = enemy.x + enemy.vx * dt
    enemy.y = enemy.y + enemy.vy * dt

    -- 边界限制
    local maxX = levelWidth * Config.TILE_SIZE - enemy.width
    local maxY = levelHeight * Config.TILE_SIZE - enemy.height
    enemy.x = math.max(Config.TILE_SIZE * 2, math.min(enemy.x, maxX - Config.TILE_SIZE * 2))
    enemy.y = math.max(Config.TILE_SIZE * 2, math.min(enemy.y, maxY - Config.TILE_SIZE * 2))

    return nil
end

--- 射击者AI
function Enemy.UpdateShooter(enemy, playerX, playerY, dt)
    -- 静止不动，只射击
    enemy.shootTimer = enemy.shootTimer + dt

    local dx = playerX - enemy.x
    enemy.facing = dx > 0 and 1 or -1

    if enemy.shootTimer >= enemy.shootCooldown then
        enemy.shootTimer = 0

        -- 生成投射物
        local dy = playerY - enemy.y
        local dist = math.sqrt(dx * dx + dy * dy)

        if dist > 0 and dist < 400 then
            return {
                x = enemy.x + enemy.width / 2,
                y = enemy.y + enemy.height / 2,
                vx = (dx / dist) * enemy.projectileSpeed,
                vy = (dy / dist) * enemy.projectileSpeed,
                damage = enemy.damage,
                color = Config.ENEMY_TYPES.shooter.color,
            }
        end
    end

    return nil
end

--- 冲锋者AI
function Enemy.UpdateCharger(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    local dx = playerX - enemy.x
    local dy = playerY - enemy.y
    local dist = math.sqrt(dx * dx + dy * dy)

    -- 冷却中
    if enemy.chargeCooldown > 0 then
        enemy.chargeCooldown = enemy.chargeCooldown - dt
        enemy.isCharging = false
        enemy.vx = enemy.vx * 0.9
    elseif enemy.isCharging then
        -- 冲锋中
        enemy.vx = enemy.facing * enemy.chargeSpeed

        -- 检测碰墙
        local hitWall = Physics.CheckWallCollision(level, enemy.x, enemy.y, enemy.width, enemy.height, enemy.facing, levelWidth, levelHeight)
        if hitWall then
            enemy.isCharging = false
            enemy.chargeCooldown = 2.0
            enemy.vx = 0
        end
    else
        -- 检测玩家
        if dist < enemy.detectionRange and math.abs(dy) < 50 then
            enemy.isCharging = true
            enemy.facing = dx > 0 and 1 or -1
        else
            -- 缓慢巡逻
            enemy.vx = enemy.facing * enemy.speed * 0.5
        end
    end

    -- 应用重力
    enemy.vy = enemy.vy + Config.GRAVITY * dt * 0.5

    -- 移动
    Physics.MoveEntity(level, enemy, dt, levelWidth, levelHeight)

    return nil
end

--- 小BOSS AI (练手房间)
function Enemy.UpdateMiniBoss(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    local dx = playerX - enemy.x
    local dy = playerY - enemy.y
    local dist = math.sqrt(dx * dx + dy * dy)

    -- 朝玩家移动
    if dist > 60 then
        enemy.vx = (dx > 0 and 1 or -1) * enemy.speed
        enemy.facing = dx > 0 and 1 or -1
    else
        enemy.vx = enemy.vx * 0.8
    end

    -- 周期性跳跃
    enemy.patternTimer = enemy.patternTimer + dt
    if enemy.patternTimer > 2.0 and Physics.CheckGroundCollision(level, enemy.x, enemy.y, enemy.width, enemy.height, levelWidth, levelHeight) then
        enemy.vy = -400
        enemy.patternTimer = 0
    end

    -- 应用重力
    enemy.vy = enemy.vy + Config.GRAVITY * dt * 0.5

    -- 移动
    Physics.MoveEntity(level, enemy, dt, levelWidth, levelHeight)

    return nil
end

--- 巨型BOSS AI
function Enemy.UpdateBossGiant(enemy, level, levelWidth, levelHeight, playerX, playerY, dt)
    local dx = playerX - enemy.x

    enemy.facing = dx > 0 and 1 or -1

    -- 攻击模式切换
    enemy.patternTimer = enemy.patternTimer + dt
    if enemy.patternTimer > 5.0 then
        enemy.attackPattern = (enemy.attackPattern % 3) + 1
        enemy.patternTimer = 0
    end

    -- 不同攻击模式
    if enemy.attackPattern == 1 then
        -- 追逐
        enemy.vx = enemy.facing * enemy.speed
    elseif enemy.attackPattern == 2 then
        -- 跳跃攻击
        if enemy.patternTimer < 0.5 then
            enemy.vx = enemy.vx * 0.9
        elseif enemy.patternTimer < 0.7 then
            if enemy.vy >= 0 then
                enemy.vy = -600
            end
        end
    else
        -- 暂停
        enemy.vx = enemy.vx * 0.95
    end

    -- 应用重力
    enemy.vy = enemy.vy + Config.GRAVITY * dt * 0.5

    -- 移动
    Physics.MoveEntity(level, enemy, dt, levelWidth, levelHeight)

    return nil
end

--- 核心BOSS AI
function Enemy.UpdateBossCore(enemy, playerX, playerY, dt)
    -- 浮动
    enemy.flyPhase = enemy.flyPhase + dt * 2
    enemy.vy = math.sin(enemy.flyPhase) * 30

    -- 护盾机制
    enemy.shieldTimer = enemy.shieldTimer + dt
    if enemy.shieldTimer > 8.0 then
        enemy.shieldActive = not enemy.shieldActive
        enemy.shieldTimer = 0
    end

    -- 环绕运动
    local centerX = playerX
    local centerY = playerY - 100
    local orbitRadius = 150

    local targetX = centerX + math.cos(enemy.flyPhase * 0.5) * orbitRadius
    local targetY = centerY + math.sin(enemy.flyPhase * 0.5) * orbitRadius * 0.5

    enemy.x = enemy.x + (targetX - enemy.x) * dt
    enemy.y = enemy.y + (targetY - enemy.y) * dt + enemy.vy * dt

    -- 射击
    enemy.shootTimer = enemy.shootTimer + dt
    if enemy.shootTimer > 2.0 then
        enemy.shootTimer = 0

        -- 发射多个投射物
        -- (返回nil，由调用者处理多投射物)
    end

    return nil
end

-- ====================================================================
-- 敌人受伤和死亡
-- ====================================================================

--- 敌人受伤
---@param enemy table 敌人数据
---@param damage number 伤害值
---@return boolean 是否死亡
function Enemy.TakeDamage(enemy, damage)
    if enemy.dead then
        return false
    end

    -- 护盾检测 (核心BOSS)
    if enemy.shieldActive then
        damage = math.floor(damage * 0.2)
    end

    enemy.health = enemy.health - damage
    enemy.flashTime = 0.1

    if enemy.health <= 0 then
        enemy.health = 0
        enemy.dead = true
        enemy.deathPhase = "flash"
        enemy.deathTimer = 0
        return true
    end

    return false
end

--- 检查敌人是否应该被移除
---@param enemy table 敌人数据
---@return boolean 是否应该移除
function Enemy.ShouldRemove(enemy)
    if not enemy.dead then
        return false
    end

    local dissolveDuration = enemy.isBoss and 1.0 or 0.5
    return enemy.deathPhase == "dissolve" and enemy.deathTimer >= dissolveDuration
end

--- 获取敌人掉落的金币
---@param enemy table 敌人数据
---@return number 金币数量
function Enemy.GetGoldDrop(enemy)
    return enemy.goldDrop or 10
end

-- ====================================================================
-- 按瓦片坐标生成敌人
-- ====================================================================

--- 根据配置列表生成敌人（使用瓦片坐标）
---@param enemyConfigs table 敌人配置列表 {{type, tx, ty}, ...}
---@return table 敌人列表
function Enemy.SpawnFromTileConfigs(enemyConfigs)
    local enemies = {}
    local tileSize = Config.TILE_SIZE

    if not enemyConfigs or #enemyConfigs == 0 then
        print("[Enemy] No enemies to spawn")
        return enemies
    end

    for i, config in ipairs(enemyConfigs) do
        local enemyType = config.type
        local tx = config.tx
        local ty = config.ty

        -- 瓦片坐标转世界坐标
        local worldX = (tx - 1) * tileSize
        local worldY = (ty - 1) * tileSize

        -- 创建敌人
        local enemy = Enemy.Create(enemyType, worldX, worldY)

        print(string.format("[Enemy] Spawned: %s at tile (%d, %d) = world (%.0f, %.0f)",
            enemyType, tx, ty, worldX, worldY))

        table.insert(enemies, enemy)
    end

    print(string.format("[Enemy] Total %d enemies spawned", #enemies))

    return enemies
end

return Enemy
