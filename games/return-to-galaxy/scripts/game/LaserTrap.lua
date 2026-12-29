--[[
    LaserTrap.lua - 可伸缩激光陷阱系统
    魂斗罗风格的环境激光，安装在T型结构茎端，周期性伸缩
    状态机: IDLE → WARNING → FIRING → COOLDOWN → IDLE
]]

local Config = require("scripts.game.Config")
local Physics = require("scripts.game.Physics")

local LaserTrap = {}

---@type table[]
LaserTrap.traps = {}

-- ====================================================================
-- 常量
-- ====================================================================
local TILE_SIZE = Config.TILE_SIZE
local WARNING_TIME = 0.6         -- 预警阶段时长
local COOLDOWN_TIME = 0.3        -- 冷却阶段时长
local EXTEND_TIME = 0.2          -- 激光伸出时长
local RETRACT_TIME = 0.2         -- 激光缩回时长
local LASER_RANGE_TILES = 12     -- 射程(格数)
local LASER_RANGE_PX = LASER_RANGE_TILES * TILE_SIZE  -- 384px
local LASER_HIT_HALF_H = 16     -- 碰撞半高(像素)
local DAMAGE = 25                -- 伤害值
local INVINCIBLE_TIME = 1.5      -- 无敌时间
local KNOCKBACK_VY = -250        -- 击退垂直速度
local HIT_COOLDOWN = 0.2         -- 伤害判定间隔

-- ====================================================================
-- 激光配置表 (8个激光, 4组)
-- ====================================================================
local LASER_CONFIGS = {
    -- 组A: 引入区教学
    { tileX = 24,  tileY = 8,  dir = "left",  group = "A", phase = 0.0, idle = 2.5, fire = 1.5 },  -- L1: T2茎顶
    { tileX = 38,  tileY = 11, dir = "right", group = "A", phase = 0.0, idle = 2.5, fire = 1.5 },  -- L2: T3茎底

    -- 组B: 密集区
    { tileX = 66,  tileY = 7,  dir = "left",  group = "B", phase = 0.0, idle = 2.0, fire = 2.0 },  -- L3: T5茎底
    { tileX = 74,  tileY = 7,  dir = "right", group = "B", phase = 0.0, idle = 2.0, fire = 2.0 },  -- L4: T6茎顶

    -- 组C: 与B组交错
    { tileX = 91,  tileY = 8,  dir = "left",  group = "C", phase = 1.5, idle = 2.0, fire = 2.0 },  -- L5: T8茎顶
    { tileX = 109, tileY = 9,  dir = "right", group = "C", phase = 1.5, idle = 2.0, fire = 2.0 },  -- L6: T9茎底

    -- 组D: 终局区
    { tileX = 128, tileY = 9,  dir = "left",  group = "D", phase = 0.8, idle = 2.5, fire = 1.8 },  -- L7: T11茎底
    { tileX = 160, tileY = 7,  dir = "right", group = "D", phase = 0.8, idle = 2.5, fire = 1.8 },  -- L8: T14茎顶
}

-- ====================================================================
-- 辅助函数
-- ====================================================================

--- 计算激光实际射程（遇SOLID tile截断）
---@param level table
---@param tileX number 发射器tile坐标
---@param tileY number 发射器tile坐标
---@param dir string "left" 或 "right"
---@param levelWidth number
---@return number 实际射程(像素)
local function calcActualRange(level, tileX, tileY, dir, levelWidth)
    local range = 0
    if dir == "left" then
        for i = 1, LASER_RANGE_TILES do
            local checkX = tileX - i
            if checkX < 1 then break end
            if level[tileY] and level[tileY][checkX] == Physics.TILE.SOLID then
                break
            end
            range = range + 1
        end
    else
        for i = 1, LASER_RANGE_TILES do
            local checkX = tileX + i
            if checkX > levelWidth then break end
            if level[tileY] and level[tileY][checkX] == Physics.TILE.SOLID then
                break
            end
            range = range + 1
        end
    end
    return range * TILE_SIZE
end

--- easeOutQuad: 快速启动，缓慢停止
local function easeOutQuad(t)
    return 1 - (1 - t) * (1 - t)
end

--- easeInQuad: 缓慢启动，快速停止
local function easeInQuad(t)
    return t * t
end

-- ====================================================================
-- 公开接口
-- ====================================================================

--- 初始化激光陷阱（仅Stage 6）
---@param level table 关卡数据
---@param levelWidth number
---@param levelHeight number
function LaserTrap.Init(level, levelWidth, levelHeight)
    LaserTrap.traps = {}

    for i, cfg in ipairs(LASER_CONFIGS) do
        local actualRange = calcActualRange(level, cfg.tileX, cfg.tileY, cfg.dir, levelWidth)

        -- 发射器像素坐标（tile中心）
        local pixelX = (cfg.tileX - 1) * TILE_SIZE + TILE_SIZE / 2
        local pixelY = (cfg.tileY - 1) * TILE_SIZE + TILE_SIZE / 2

        -- 计算初始状态：根据相位偏移跳过对应时间
        local totalCycle = cfg.idle + WARNING_TIME + cfg.fire + COOLDOWN_TIME
        local startOffset = cfg.phase % totalCycle

        -- 从idle开始，跳过phase对应的时间
        local state = "idle"
        local timer = cfg.idle
        local remaining = startOffset

        if remaining > 0 then
            -- 跳过idle
            if remaining < cfg.idle then
                timer = cfg.idle - remaining
                remaining = 0
            else
                remaining = remaining - cfg.idle
                state = "warning"
                timer = WARNING_TIME
                if remaining > 0 then
                    if remaining < WARNING_TIME then
                        timer = WARNING_TIME - remaining
                        remaining = 0
                    else
                        remaining = remaining - WARNING_TIME
                        state = "firing"
                        timer = cfg.fire
                        if remaining > 0 then
                            if remaining < cfg.fire then
                                timer = cfg.fire - remaining
                                remaining = 0
                            else
                                remaining = remaining - cfg.fire
                                state = "cooldown"
                                timer = COOLDOWN_TIME
                                if remaining > 0 then
                                    timer = math.max(0.01, COOLDOWN_TIME - remaining)
                                end
                            end
                        end
                    end
                end
            end
        end

        local trap = {
            id = i,
            tileX = cfg.tileX,
            tileY = cfg.tileY,
            pixelX = pixelX,
            pixelY = pixelY,
            dir = cfg.dir,
            group = cfg.group,
            idleTime = cfg.idle,
            fireTime = cfg.fire,
            maxRange = LASER_RANGE_PX,
            actualRange = actualRange,
            state = state,
            timer = timer,
            laserProgress = 0.0,
            hitCooldown = 0,
        }

        table.insert(LaserTrap.traps, trap)
        print(string.format("[LaserTrap] #%d at tile(%d,%d) dir=%s group=%s range=%dpx state=%s",
            i, cfg.tileX, cfg.tileY, cfg.dir, cfg.group, actualRange, state))
    end

    print(string.format("[LaserTrap] Initialized %d laser traps", #LaserTrap.traps))
end

--- 更新所有激光陷阱
---@param dt number 帧时间
---@param player table 玩家对象
function LaserTrap.Update(dt, player)
    if #LaserTrap.traps == 0 then return end

    for _, trap in ipairs(LaserTrap.traps) do
        trap.timer = trap.timer - dt

        -- 状态机切换
        if trap.state == "idle" then
            trap.laserProgress = 0
            if trap.timer <= 0 then
                trap.state = "warning"
                trap.timer = WARNING_TIME
            end

        elseif trap.state == "warning" then
            trap.laserProgress = 0
            if trap.timer <= 0 then
                trap.state = "firing"
                trap.timer = trap.fireTime
            end

        elseif trap.state == "firing" then
            -- 计算激光伸缩进度
            local elapsed = trap.fireTime - trap.timer
            if elapsed < EXTEND_TIME then
                -- 伸出阶段
                trap.laserProgress = easeOutQuad(elapsed / EXTEND_TIME)
            elseif trap.timer < RETRACT_TIME then
                -- 缩回阶段
                trap.laserProgress = easeInQuad(trap.timer / RETRACT_TIME)
            else
                -- 保持满射程
                trap.laserProgress = 1.0
            end

            -- 碰撞检测（仅伸出>80%时）
            if trap.laserProgress > 0.8 and player and not player.isDead then
                trap.hitCooldown = trap.hitCooldown - dt
                if trap.hitCooldown <= 0 then
                    trap.hitCooldown = HIT_COOLDOWN

                    local pInvincible = player.invincible or 0
                    if pInvincible <= 0 then
                        local hit = LaserTrap._checkHit(trap, player)
                        if hit then
                            player.energy = (player.energy or 100) - DAMAGE
                            player.invincible = INVINCIBLE_TIME
                            player.vy = KNOCKBACK_VY

                            -- main.lua 在本次更新返回后统一处理死亡。
                        end
                    end
                end
            end

            if trap.timer <= 0 then
                trap.state = "cooldown"
                trap.timer = COOLDOWN_TIME
            end

        elseif trap.state == "cooldown" then
            -- 冷却阶段：激光快速缩回
            trap.laserProgress = easeInQuad(trap.timer / COOLDOWN_TIME) * 0.3
            if trap.timer <= 0 then
                trap.state = "idle"
                trap.timer = trap.idleTime
                trap.laserProgress = 0
            end
        end
    end
end

--- 检测激光是否命中玩家 (AABB)
---@param trap table
---@param player table
---@return boolean
function LaserTrap._checkHit(trap, player)
    local pw = player.width or 32
    local ph = player.height or 64
    local px1 = player.x
    local py1 = player.y
    local px2 = px1 + pw
    local py2 = py1 + ph

    local laserLen = trap.actualRange * trap.laserProgress
    if laserLen <= 0 then return false end

    -- 激光矩形
    local lx1, lx2, ly1, ly2
    ly1 = trap.pixelY - LASER_HIT_HALF_H
    ly2 = trap.pixelY + LASER_HIT_HALF_H

    if trap.dir == "left" then
        lx1 = trap.pixelX - laserLen
        lx2 = trap.pixelX
    else
        lx1 = trap.pixelX
        lx2 = trap.pixelX + laserLen
    end

    -- AABB 相交检测
    return px1 < lx2 and px2 > lx1 and py1 < ly2 and py2 > ly1
end

--- 重置所有激光陷阱
function LaserTrap.Reset()
    LaserTrap.traps = {}
end

return LaserTrap
