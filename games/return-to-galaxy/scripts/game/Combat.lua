--[[
    Combat.lua - 战斗系统
    处理投射物、X寄生虫、粒子和伤害判定
]]

local Config = require("scripts.game.Config")
local Physics = require("scripts.game.Physics")
local Buffs = require("scripts.game.Buffs")
local BuffEffects = require("scripts.rendering.BuffEffects")

local Combat = {}

-- ====================================================================
-- 敌人状态效果
-- ====================================================================

Combat.DEBUFF_TYPES = {
    FIRE = "fire",
    ICE = "ice",
    LIGHTNING = "lightning",
}

-- ====================================================================
-- 投射物管理
-- ====================================================================

--- 创建玩家投射物
---@param x number 位置X
---@param y number 位置Y
---@param vx number 速度X
---@param vy number 速度Y
---@param projectileType string 类型 (beam/missile)
---@param ownerId number 所有者ID
---@param damage number 伤害值
---@return table 投射物数据
function Combat.CreateProjectile(x, y, vx, vy, projectileType, ownerId, damage)
    return {
        x = x,
        y = y,
        vx = vx,
        vy = vy,
        type = projectileType,
        ownerId = ownerId,
        damage = damage,
        lifetime = 3.0,
    }
end

--- 创建敌人投射物
---@param x number 位置X
---@param y number 位置Y
---@param vx number 速度X
---@param vy number 速度Y
---@param damage number 伤害值
---@param color table 颜色 {r, g, b}
---@return table 投射物数据
function Combat.CreateEnemyProjectile(x, y, vx, vy, damage, color)
    return {
        x = x,
        y = y,
        vx = vx,
        vy = vy,
        damage = damage,
        color = color or {255, 100, 100},
        lifetime = 5.0,
    }
end

--- 更新投射物列表
---@param projectiles table 投射物列表
---@param level table 关卡数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@param dt number 时间步长
---@return table 需要移除的索引列表, table 显露的隐藏瓦片列表
function Combat.UpdateProjectiles(projectiles, level, levelWidth, levelHeight, dt)
    local removeList = {}
    local revealedTiles = {}  -- 被导弹攻击显露的隐藏瓦片

    for i, proj in ipairs(projectiles) do
        -- 移动
        proj.x = proj.x + proj.vx * dt
        proj.y = proj.y + proj.vy * dt

        -- 生命周期
        proj.lifetime = proj.lifetime - dt
        if proj.lifetime <= 0 then
            table.insert(removeList, i)
        else
            -- 地形碰撞
            local tx, ty = Physics.WorldToTile(proj.x, proj.y)
            local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)

            if tile == Physics.TILE.SOLID or tile == Physics.TILE.ORGANIC then
                table.insert(removeList, i)
            elseif tile == Physics.TILE.HIDDEN_BREAKABLE then
                -- 导弹/炸弹可以显露隐藏瓦片
                if proj.type == "missile" or proj.type == "bomb" then
                    -- 将隐藏瓦片变为可破坏瓦片
                    Physics.SetTile(level, tx, ty, Physics.TILE.BREAKABLE)
                    table.insert(revealedTiles, {x = tx, y = ty})
                    table.insert(removeList, i)
                    print(string.format("[Combat] Hidden tile revealed at (%d, %d)!", tx, ty))
                else
                    -- 普通光束只会被挡住
                    table.insert(removeList, i)
                end
            end

            -- 边界检查
            if proj.x < 0 or proj.x > levelWidth * Config.TILE_SIZE or
               proj.y < 0 or proj.y > levelHeight * Config.TILE_SIZE then
                table.insert(removeList, i)
            end
        end
    end

    return removeList, revealedTiles
end

--- 检查导弹爆炸范围内的隐藏瓦片
---@param level table 关卡数据
---@param explosionX number 爆炸中心X (世界坐标)
---@param explosionY number 爆炸中心Y (世界坐标)
---@param radius number 爆炸半径 (瓦片数)
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return table 显露的隐藏瓦片列表
function Combat.CheckExplosionHiddenTiles(level, explosionX, explosionY, radius, levelWidth, levelHeight)
    local revealedTiles = {}
    local centerTx, centerTy = Physics.WorldToTile(explosionX, explosionY)

    -- 检查爆炸半径内的所有瓦片
    for dy = -radius, radius do
        for dx = -radius, radius do
            -- 圆形范围检查
            if dx * dx + dy * dy <= radius * radius then
                local tx = centerTx + dx
                local ty = centerTy + dy
                local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)

                if tile == Physics.TILE.HIDDEN_BREAKABLE then
                    Physics.SetTile(level, tx, ty, Physics.TILE.BREAKABLE)
                    table.insert(revealedTiles, {x = tx, y = ty})
                    print(string.format("[Combat] Hidden tile revealed by explosion at (%d, %d)!", tx, ty))
                end
            end
        end
    end

    return revealedTiles
end

--- 检查投射物与实体碰撞
---@param proj table 投射物
---@param entity table 实体 {x, y, width, height}
---@return boolean 是否碰撞
function Combat.CheckProjectileHit(proj, entity)
    return Physics.RectCollision(
        proj.x - 4, proj.y - 4, 8, 8,
        entity.x, entity.y, entity.width, entity.height
    )
end

-- ====================================================================
-- X寄生体管理 (Metroid Fusion 核心设定)
-- ====================================================================

-- X寄生体类型定义
Combat.X_PARASITE_TYPES = {
    -- 黄色：获得金币
    YELLOW = {
        id = "yellow",
        color = {255, 220, 100},
        glowColor = {255, 200, 50},
        healAmount = 0,
        goldAmount = 20,
        size = {min = 8, max = 12},
    },
    -- 绿色：回复生命
    GREEN = {
        id = "green",
        color = {100, 255, 150},
        glowColor = {50, 200, 100},
        healAmount = 15,
        goldAmount = 0,
        size = {min = 10, max = 14},
    },
    -- 大型黄色（击杀玩家/BOSS掉落）
    YELLOW_LARGE = {
        id = "yellow_large",
        color = {255, 200, 50},
        glowColor = {255, 180, 30},
        healAmount = 0,
        goldAmount = 50,
        size = {min = 14, max = 18},
    },
    -- 大型绿色（击杀玩家/BOSS掉落）
    GREEN_LARGE = {
        id = "green_large",
        color = {50, 255, 100},
        glowColor = {30, 220, 80},
        healAmount = 30,
        goldAmount = 0,
        size = {min = 14, max = 18},
    },
}

--- 创建X寄生体
---@param x number 位置X
---@param y number 位置Y
---@param parasiteType string 类型 (yellow/green/yellow_large/green_large)
---@return table X寄生体数据
function Combat.CreateXParasite(x, y, parasiteType)
    local typeConfig = Combat.X_PARASITE_TYPES[string.upper(parasiteType)]
        or Combat.X_PARASITE_TYPES.YELLOW

    return {
        x = x,
        y = y,
        vx = math.random(-80, 80),
        vy = math.random(-120, -60),
        type = typeConfig.id,
        typeConfig = typeConfig,
        size = math.random(typeConfig.size.min, typeConfig.size.max),
        pulseTime = 0,
        helixPhase = math.random() * math.pi * 2,
        twistSpeed = math.random(3, 6),
        lifetime = 12.0,
        seeking = false,
        seekDelay = 0.5,
        -- 视觉效果
        trailParticles = {},
        glowIntensity = 1.0,
    }
end

--- 从击杀敌人生成X寄生体
---@param x number 位置X
---@param y number 位置Y
---@param enemyType string 敌人类型
---@param isBoss boolean 是否BOSS
---@return table X寄生体列表
function Combat.SpawnXParasitesFromEnemy(x, y, enemyType, isBoss)
    local parasites = {}

    if isBoss then
        -- BOSS掉落大量X寄生体
        -- 3个大型黄色（金币）
        for i = 1, 3 do
            local xp = Combat.CreateXParasite(
                x + math.random(-20, 20),
                y + math.random(-10, 10),
                "yellow_large"
            )
            table.insert(parasites, xp)
        end
        -- 2个大型绿色（生命）
        for i = 1, 2 do
            local xp = Combat.CreateXParasite(
                x + math.random(-20, 20),
                y + math.random(-10, 10),
                "green_large"
            )
            table.insert(parasites, xp)
        end
        -- 额外普通X寄生体
        for i = 1, 5 do
            local xpType = math.random() > 0.5 and "yellow" or "green"
            local xp = Combat.CreateXParasite(
                x + math.random(-30, 30),
                y + math.random(-15, 15),
                xpType
            )
            table.insert(parasites, xp)
        end
    else
        -- 普通敌人必定掉落两种X寄生体：黄色（金币）+ 绿色（生命）
        -- 黄色：1-2个
        local yellowCount = math.random(1, 2)
        for i = 1, yellowCount do
            local xp = Combat.CreateXParasite(
                x + math.random(-15, 15),
                y + math.random(-10, 10),
                "yellow"
            )
            table.insert(parasites, xp)
        end

        -- 绿色：1-2个
        local greenCount = math.random(1, 2)
        for i = 1, greenCount do
            local xp = Combat.CreateXParasite(
                x + math.random(-15, 15),
                y + math.random(-10, 10),
                "green"
            )
            table.insert(parasites, xp)
        end
    end

    return parasites
end

--- 从击杀玩家生成X寄生体（类似BOSS奖励）
---@param x number 位置X
---@param y number 位置Y
---@param victimGold number 受害者金币数
---@return table X寄生体列表
function Combat.SpawnXParasitesFromPlayer(x, y, victimGold)
    local parasites = {}

    -- 击杀玩家掉落丰厚奖励（类似BOSS）
    -- 2个大型黄色（金币）
    for i = 1, 2 do
        local xp = Combat.CreateXParasite(
            x + math.random(-20, 20),
            y + math.random(-10, 10),
            "yellow_large"
        )
        table.insert(parasites, xp)
    end

    -- 2个大型绿色（生命）
    for i = 1, 2 do
        local xp = Combat.CreateXParasite(
            x + math.random(-20, 20),
            y + math.random(-10, 10),
            "green_large"
        )
        table.insert(parasites, xp)
    end

    -- 根据受害者金币数额外掉落
    local extraCount = math.min(5, math.floor(victimGold / 200))
    for i = 1, extraCount do
        local xpType = math.random() > 0.5 and "yellow" or "green"
        local xp = Combat.CreateXParasite(
            x + math.random(-25, 25),
            y + math.random(-15, 15),
            xpType
        )
        table.insert(parasites, xp)
    end

    return parasites
end

--- 更新X寄生体列表
---@param xParasites table X寄生体列表
---@param playerX number 玩家X
---@param playerY number 玩家Y
---@param dt number 时间步长
---@return table 需要移除的索引列表, table 被玩家收集的列表
function Combat.UpdateXParasites(xParasites, playerX, playerY, dt)
    local removeList = {}
    local collectedList = {}

    for i, xp in ipairs(xParasites) do
        xp.pulseTime = xp.pulseTime + dt
        xp.lifetime = xp.lifetime - dt
        xp.seekDelay = math.max(0, xp.seekDelay - dt)

        -- 闪烁效果（即将消失时）
        if xp.lifetime < 3 then
            xp.glowIntensity = 0.5 + math.sin(xp.pulseTime * 10) * 0.5
        end

        if xp.lifetime <= 0 then
            table.insert(removeList, i)
        else
            -- 寻找玩家
            local dx = playerX - xp.x
            local dy = playerY - xp.y
            local dist = math.sqrt(dx * dx + dy * dy)

            -- 大型X寄生体吸引范围更大
            local seekRange = xp.size > 13 and 200 or 150

            if xp.seekDelay <= 0 and dist < seekRange then
                xp.seeking = true
                local seekSpeed = xp.size > 13 and 250 or 200
                xp.vx = xp.vx + (dx / dist) * seekSpeed * dt * 5
                xp.vy = xp.vy + (dy / dist) * seekSpeed * dt * 5
            else
                -- 自由浮动 + 螺旋运动
                xp.vy = xp.vy + 30 * dt
                xp.vx = xp.vx * 0.98

                -- 螺旋效果
                xp.helixPhase = xp.helixPhase + xp.twistSpeed * dt
                xp.vx = xp.vx + math.sin(xp.helixPhase) * 20 * dt
            end

            -- 速度限制
            local speed = math.sqrt(xp.vx * xp.vx + xp.vy * xp.vy)
            local maxSpeed = xp.size > 13 and 350 or 300
            if speed > maxSpeed then
                xp.vx = xp.vx / speed * maxSpeed
                xp.vy = xp.vy / speed * maxSpeed
            end

            -- 移动
            xp.x = xp.x + xp.vx * dt
            xp.y = xp.y + xp.vy * dt

            -- 检查与玩家碰撞
            local collectRange = xp.size > 13 and 25 or 20
            if dist < collectRange then
                table.insert(collectedList, xp)
                table.insert(removeList, i)
            end
        end
    end

    return removeList, collectedList
end

--- 应用X寄生体效果到玩家
---@param player table 玩家数据
---@param xParasite table X寄生体
---@return number, number 回复的生命值, 获得的金币
function Combat.ApplyXParasiteEffect(player, xParasite)
    local typeConfig = xParasite.typeConfig or Combat.X_PARASITE_TYPES.YELLOW

    local healAmount = typeConfig.healAmount or 0
    local goldAmount = typeConfig.goldAmount or 0

    -- 应用金币倍率（如果有道具加成）
    if player.goldMultiplier then
        goldAmount = math.floor(goldAmount * player.goldMultiplier)
    end

    -- 回复生命
    if healAmount > 0 and player.health then
        local maxHealth = player.maxHealth or Config.PLAYER_MAX_HEALTH
        player.health = math.min(player.health + healAmount, maxHealth)
    end

    -- 获得金币
    if goldAmount > 0 then
        player.gold = (player.gold or 0) + goldAmount
    end

    return healAmount, goldAmount
end

--- 获取X寄生体的回复/金币值（用于显示）
---@param xParasite table X寄生体
---@return number, number 回复值, 金币值
function Combat.GetXParasiteValues(xParasite)
    local typeConfig = xParasite.typeConfig or Combat.X_PARASITE_TYPES.YELLOW
    return typeConfig.healAmount or 0, typeConfig.goldAmount or 0
end

-- ====================================================================
-- 粒子系统
-- ====================================================================

--- 创建粒子
---@param x number 位置X
---@param y number 位置Y
---@param color table 颜色 {r, g, b}
---@param count number 粒子数量
---@return table 粒子列表
function Combat.CreateParticles(x, y, color, count)
    local particles = {}

    for _ = 1, count do
        table.insert(particles, {
            x = x,
            y = y,
            vx = math.random(-100, 100),
            vy = math.random(-150, -50),
            size = math.random(2, 5),
            color = color,
            lifetime = math.random() * 0.5 + 0.3,
        })
    end

    return particles
end

--- 更新粒子列表
---@param particles table 粒子列表
---@param dt number 时间步长
---@return table 需要移除的索引列表
function Combat.UpdateParticles(particles, dt)
    local removeList = {}

    for i, p in ipairs(particles) do
        p.lifetime = p.lifetime - dt

        if p.lifetime <= 0 then
            table.insert(removeList, i)
        else
            p.vy = p.vy + 200 * dt
            p.x = p.x + p.vx * dt
            p.y = p.y + p.vy * dt
            p.size = p.size * 0.98
        end
    end

    return removeList
end

-- ====================================================================
-- 伤害判定
-- ====================================================================

--- 检查玩家与敌人碰撞
---@param player table 玩家数据
---@param enemies table 敌人列表
---@return table|nil 碰撞的敌人
function Combat.CheckPlayerEnemyCollision(player, enemies)
    if not player.isAlive or player.invincible > 0 then
        return nil
    end

    for _, enemy in ipairs(enemies) do
        if not enemy.dead then
            if Physics.RectCollision(
                player.x, player.y, player.width, player.height,
                enemy.x, enemy.y, enemy.width, enemy.height
            ) then
                return enemy
            end
        end
    end

    return nil
end

--- 检查玩家投射物与敌人碰撞
---@param projectiles table 投射物列表
---@param enemies table 敌人列表
---@return table 碰撞结果列表 {{projIndex, enemy, damage}, ...}
function Combat.CheckProjectileEnemyCollisions(projectiles, enemies)
    local collisions = {}

    for projIndex, proj in ipairs(projectiles) do
        for _, enemy in ipairs(enemies) do
            if not enemy.dead then
                if Combat.CheckProjectileHit(proj, enemy) then
                    table.insert(collisions, {
                        projIndex = projIndex,
                        enemy = enemy,
                        damage = proj.damage,
                        ownerId = proj.ownerId,
                    })
                    break
                end
            end
        end
    end

    return collisions
end

--- 检查敌人投射物与玩家碰撞
---@param enemyProjectiles table 敌人投射物列表
---@param player table 玩家数据
---@return table 碰撞结果列表 {{projIndex, damage}, ...}
function Combat.CheckEnemyProjectilePlayerCollisions(enemyProjectiles, player)
    local collisions = {}

    if not player.isAlive or player.invincible > 0 then
        return collisions
    end

    for projIndex, proj in ipairs(enemyProjectiles) do
        if Combat.CheckProjectileHit(proj, player) then
            table.insert(collisions, {
                projIndex = projIndex,
                damage = proj.damage,
            })
        end
    end

    return collisions
end

--- 检查玩家间碰撞 (多人模式PVP)
---@param projectiles table 投射物列表
---@param players table 玩家列表
---@param localPlayerId number 本地玩家ID (排除自己)
---@return table 碰撞结果列表
function Combat.CheckProjectilePlayerCollisions(projectiles, players, localPlayerId)
    local collisions = {}

    for projIndex, proj in ipairs(projectiles) do
        for _, player in pairs(players) do
            -- 不能打自己
            if player.id ~= proj.ownerId and player.isAlive and player.invincible <= 0 then
                if Combat.CheckProjectileHit(proj, player) then
                    table.insert(collisions, {
                        projIndex = projIndex,
                        playerId = player.id,
                        damage = proj.damage,
                        attackerId = proj.ownerId,
                    })
                    break
                end
            end
        end
    end

    return collisions
end

-- ====================================================================
-- 工具函数
-- ====================================================================

--- 从列表中移除指定索引的元素 (倒序移除避免索引偏移)
---@param list table 列表
---@param indices table 索引列表
function Combat.RemoveByIndices(list, indices)
    -- 倒序排列
    table.sort(indices, function(a, b) return a > b end)

    for _, index in ipairs(indices) do
        table.remove(list, index)
    end
end

-- ====================================================================
-- Buff 效果系统
-- ====================================================================

--- 创建带 buff 效果的投射物（多重射击）
---@param player table 玩家数据
---@param baseProjectile table 基础投射物
---@return table 投射物列表
function Combat.CreateBuffedProjectiles(player, baseProjectile)
    local projectiles = {}
    local effects = player.buffEffects or {}

    -- 计算伤害倍率（狂暴等）
    local damageMultiplier = Buffs.GetDamageMultiplier(player)
    baseProjectile.damage = math.floor(baseProjectile.damage * damageMultiplier)

    -- 添加 buff 标记
    baseProjectile.buffEffects = {
        ricochetCount = effects.ricochetCount or 0,
        piercingCount = effects.piercingCount or 0,
        fireDamagePerSec = effects.fireDamagePerSec or 0,
        fireDuration = effects.fireDuration or 0,
        slowPercent = effects.slowPercent or 0,
        slowDuration = effects.slowDuration or 0,
        lightningChance = effects.lightningChance or 0,
        lightningDamage = effects.lightningDamage or 0,
    }

    -- 主投射物
    table.insert(projectiles, baseProjectile)

    -- 多重射击：添加额外投射物
    local extraCount = effects.extraProjectiles or 0
    if extraCount > 0 then
        local spreadAngle = 8  -- 每发之间的角度差

        for i = 1, extraCount do
            local extraProj = {}
            for k, v in pairs(baseProjectile) do
                if type(v) == "table" then
                    extraProj[k] = {}
                    for k2, v2 in pairs(v) do
                        extraProj[k][k2] = v2
                    end
                else
                    extraProj[k] = v
                end
            end

            -- 计算偏移角度
            local angleOffset = (i % 2 == 1 and 1 or -1) * math.ceil(i / 2) * spreadAngle
            local angleRad = math.atan2(baseProjectile.vy, baseProjectile.vx)
            local newAngle = angleRad + math.rad(angleOffset)
            local speed = math.sqrt(baseProjectile.vx^2 + baseProjectile.vy^2)

            extraProj.vx = math.cos(newAngle) * speed
            extraProj.vy = math.sin(newAngle) * speed

            table.insert(projectiles, extraProj)
        end
    end

    return projectiles
end

--- 处理投射物击中敌人后的 buff 效果
---@param projectile table 投射物
---@param enemy table 敌人
---@param enemies table 敌人列表
---@param newProjectiles table 新投射物列表（弹射用）
function Combat.ApplyProjectileBuffEffects(projectile, enemy, enemies, newProjectiles)
    local effects = projectile.buffEffects or {}

    -- 火焰灼烧
    if effects.fireDamagePerSec and effects.fireDamagePerSec > 0 then
        enemy.debuffs = enemy.debuffs or {}
        enemy.debuffs.fire = {
            damagePerSec = effects.fireDamagePerSec,
            duration = effects.fireDuration or 2.0,
            timer = 0,
        }
    end

    -- 冰霜减速
    if effects.slowPercent and effects.slowPercent > 0 then
        enemy.debuffs = enemy.debuffs or {}
        enemy.debuffs.ice = {
            slowPercent = effects.slowPercent,
            duration = effects.slowDuration or 2.0,
        }
    end

    -- 闪电链
    if effects.lightningChance and effects.lightningChance > 0 then
        if math.random(1, 100) <= effects.lightningChance then
            Combat.TriggerLightningChain(enemy, enemies, effects.lightningDamage or 15)
        end
    end

    -- 弹射
    if effects.ricochetCount and effects.ricochetCount > 0 then
        -- 找最近的敌人
        local nearestEnemy = nil
        local nearestDist = 200  -- 弹射范围

        for _, otherEnemy in ipairs(enemies) do
            if otherEnemy ~= enemy and not otherEnemy.dead then
                local dx = otherEnemy.x - enemy.x
                local dy = otherEnemy.y - enemy.y
                local dist = math.sqrt(dx * dx + dy * dy)

                if dist < nearestDist then
                    nearestDist = dist
                    nearestEnemy = otherEnemy
                end
            end
        end

        if nearestEnemy then
            -- 创建弹射投射物
            local ricochetProj = {
                x = enemy.x + (enemy.width or 0) / 2,
                y = enemy.y + (enemy.height or 0) / 2,
                type = projectile.type,
                ownerId = projectile.ownerId,
                damage = math.floor(projectile.damage * 0.7),  -- -30% 伤害
                lifetime = 2.0,
                buffEffects = {
                    ricochetCount = effects.ricochetCount - 1,
                    piercingCount = effects.piercingCount or 0,
                    fireDamagePerSec = effects.fireDamagePerSec,
                    fireDuration = effects.fireDuration,
                    slowPercent = effects.slowPercent,
                    slowDuration = effects.slowDuration,
                    lightningChance = effects.lightningChance,
                    lightningDamage = effects.lightningDamage,
                },
            }

            -- 计算飞向目标的速度
            local dx = nearestEnemy.x - enemy.x
            local dy = nearestEnemy.y - enemy.y
            local dist = math.sqrt(dx * dx + dy * dy)
            local speed = Config.BEAM_SPEED

            ricochetProj.vx = (dx / dist) * speed
            ricochetProj.vy = (dy / dist) * speed

            table.insert(newProjectiles, ricochetProj)
        end
    end
end

--- 触发闪电链
---@param sourceEnemy table 触发源敌人
---@param enemies table 敌人列表
---@param damage number 闪电伤害
function Combat.TriggerLightningChain(sourceEnemy, enemies, damage)
    local chainRange = 150
    local maxTargets = 3
    local hitTargets = 0

    -- 源敌人中心坐标
    local sourceX = sourceEnemy.x + (sourceEnemy.width or 28) / 2
    local sourceY = sourceEnemy.y + (sourceEnemy.height or 28) / 2

    for _, enemy in ipairs(enemies) do
        if enemy ~= sourceEnemy and not enemy.dead and hitTargets < maxTargets then
            local dx = enemy.x - sourceEnemy.x
            local dy = enemy.y - sourceEnemy.y
            local dist = math.sqrt(dx * dx + dy * dy)

            if dist <= chainRange then
                enemy.health = (enemy.health or 0) - damage
                enemy.lightningFlash = 0.3  -- 闪电视觉效果
                hitTargets = hitTargets + 1

                -- 添加闪电链视觉效果
                local targetX = enemy.x + (enemy.width or 28) / 2
                local targetY = enemy.y + (enemy.height or 28) / 2
                BuffEffects.AddLightningChain(sourceX, sourceY, targetX, targetY)

                -- 更新源点为当前敌人（链式效果）
                sourceX = targetX
                sourceY = targetY

                if enemy.health <= 0 and not enemy.dead then
                    enemy.dead = true
                    enemy.deathPhase = "flash"
                    enemy.deathTimer = 0
                end
            end
        end
    end
end

--- 更新敌人身上的 debuff 效果
---@param enemy table 敌人
---@param dt number 时间步长
---@return number 本帧造成的伤害
function Combat.UpdateEnemyDebuffs(enemy, dt)
    local damage = 0
    local debuffs = enemy.debuffs or {}

    -- 火焰灼烧
    if debuffs.fire then
        debuffs.fire.timer = debuffs.fire.timer + dt
        if debuffs.fire.timer >= 1.0 then
            damage = damage + debuffs.fire.damagePerSec
            debuffs.fire.timer = 0
        end

        debuffs.fire.duration = debuffs.fire.duration - dt
        if debuffs.fire.duration <= 0 then
            debuffs.fire = nil
        end
    end

    -- 冰霜减速
    if debuffs.ice then
        debuffs.ice.duration = debuffs.ice.duration - dt
        if debuffs.ice.duration <= 0 then
            debuffs.ice = nil
        end
    end

    -- 闪电闪烁效果
    if enemy.lightningFlash then
        enemy.lightningFlash = enemy.lightningFlash - dt
        if enemy.lightningFlash <= 0 then
            enemy.lightningFlash = nil
        end
    end

    return damage
end

--- 获取敌人的速度倍率（考虑减速效果）
---@param enemy table 敌人
---@return number 速度倍率 (0-1)
function Combat.GetEnemySpeedMultiplier(enemy)
    local debuffs = enemy.debuffs or {}

    if debuffs.ice then
        return 1 - (debuffs.ice.slowPercent or 0) / 100
    end

    return 1.0
end

--- 处理玩家击杀敌人后的 buff 效果（吸血）
---@param player table 玩家数据
function Combat.ApplyKillBuffEffects(player)
    local effects = player.buffEffects or {}

    -- 吸血效果（使用 energy 作为生命值，银河战士风格）
    if effects.vampireHeal and effects.vampireHeal > 0 then
        local maxEnergy = player.maxEnergy or Config.PLAYER_MAX_HEALTH
        local oldEnergy = player.energy or 0
        player.energy = math.min(oldEnergy + effects.vampireHeal, maxEnergy)

        -- 添加治疗弹出视觉效果
        local actualHeal = player.energy - oldEnergy
        if actualHeal > 0 then
            local playerCenterX = player.x + (player.width or 24) / 2
            local playerCenterY = player.y + (player.height or 32) / 2
            BuffEffects.AddHealPopup(playerCenterX, playerCenterY, actualHeal)
        end
    end
end

--- 计算玩家受到的伤害（考虑护盾减免）
---@param player table 玩家数据
---@param rawDamage number 原始伤害
---@return number 实际伤害
function Combat.CalculatePlayerDamage(player, rawDamage)
    local reduction = Buffs.GetDamageReduction(player)
    return math.floor(rawDamage * (1 - reduction))
end

return Combat
