--[[
    Physics.lua - 物理和碰撞检测系统
    处理所有碰撞检测逻辑
]]

local Config = require("scripts.game.Config")

local Physics = {}

-- ====================================================================
-- 瓦片类型
-- ====================================================================
-- 瓦片类型值与 main.lua 的 TILE_TYPES 保持一致
Physics.TILE = {
    EMPTY = 0,
    SOLID = 1,           -- 对应 main.lua 的 STONE
    PLATFORM = 2,        -- 单向平台
    DANGER = 3,          -- 危险区域
    ORGANIC = 6,         -- 有机物 (对应 main.lua 的 ORGANIC)
    BREAKABLE = 2,       -- 可破坏 (旧版兼容)
    LADDER = 15,         -- 梯子 (未使用)
    SAVE_POINT = 16,     -- 存档点 (未使用)
    DOOR = 14,           -- 门 (与 main.lua TILE_TYPES.DOOR 一致)
    HIDDEN_BREAKABLE = 11,  -- 隐藏可破坏
    SECRET_PASSAGE = 12,    -- 秘密通道入口
}

-- ====================================================================
-- 基础碰撞检测
-- ====================================================================

--- 矩形碰撞检测
---@param x1 number 矩形1 X
---@param y1 number 矩形1 Y
---@param w1 number 矩形1 宽度
---@param h1 number 矩形1 高度
---@param x2 number 矩形2 X
---@param y2 number 矩形2 Y
---@param w2 number 矩形2 宽度
---@param h2 number 矩形2 高度
---@return boolean 是否碰撞
function Physics.RectCollision(x1, y1, w1, h1, x2, y2, w2, h2)
    return x1 < x2 + w2 and
           x1 + w1 > x2 and
           y1 < y2 + h2 and
           y1 + h1 > y2
end

--- 点与矩形碰撞检测
---@param px number 点 X
---@param py number 点 Y
---@param rx number 矩形 X
---@param ry number 矩形 Y
---@param rw number 矩形宽度
---@param rh number 矩形高度
---@return boolean 是否在矩形内
function Physics.PointInRect(px, py, rx, ry, rw, rh)
    return px >= rx and px <= rx + rw and
           py >= ry and py <= ry + rh
end

--- 圆形碰撞检测
---@param x1 number 圆心1 X
---@param y1 number 圆心1 Y
---@param r1 number 半径1
---@param x2 number 圆心2 X
---@param y2 number 圆心2 Y
---@param r2 number 半径2
---@return boolean 是否碰撞
function Physics.CircleCollision(x1, y1, r1, x2, y2, r2)
    local dx = x2 - x1
    local dy = y2 - y1
    local distSq = dx * dx + dy * dy
    local radiusSum = r1 + r2
    return distSq <= radiusSum * radiusSum
end

-- ====================================================================
-- 地形碰撞
-- ====================================================================

--- 获取瓦片 (需要传入关卡数据)
---@param level table 关卡数据
---@param tx number 瓦片X坐标
---@param ty number 瓦片Y坐标
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return number 瓦片类型
function Physics.GetTile(level, tx, ty, levelWidth, levelHeight)
    if tx < 1 or tx > levelWidth or ty < 1 or ty > levelHeight then
        return Physics.TILE.SOLID  -- 边界外视为实心
    end
    local row = level[ty]
    if row then
        return row[tx] or Physics.TILE.EMPTY
    end
    return Physics.TILE.EMPTY
end

--- 设置瓦片
---@param level table 关卡数据
---@param tx number 瓦片X坐标
---@param ty number 瓦片Y坐标
---@param tile number 瓦片类型
function Physics.SetTile(level, tx, ty, tile)
    if level[ty] then
        level[ty][tx] = tile
    end
end

--- 世界坐标转瓦片坐标
---@param worldX number 世界X
---@param worldY number 世界Y
---@return number, number 瓦片坐标
function Physics.WorldToTile(worldX, worldY)
    local tx = math.floor(worldX / Config.TILE_SIZE) + 1
    local ty = math.floor(worldY / Config.TILE_SIZE) + 1
    return tx, ty
end

--- 瓦片坐标转世界坐标
---@param tx number 瓦片X
---@param ty number 瓦片Y
---@return number, number 世界坐标
function Physics.TileToWorld(tx, ty)
    local worldX = (tx - 1) * Config.TILE_SIZE
    local worldY = (ty - 1) * Config.TILE_SIZE
    return worldX, worldY
end

--- 检查矩形与地形碰撞
---@param level table 关卡数据
---@param x number 矩形X
---@param y number 矩形Y
---@param w number 矩形宽度
---@param h number 矩形高度
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean 是否碰撞
function Physics.CheckTerrainCollision(level, x, y, w, h, levelWidth, levelHeight)
    local tileSize = Config.TILE_SIZE

    -- 检查四个角和中心点
    local checkPoints = {
        {x = x + 2, y = y + 2},           -- 左上
        {x = x + w - 2, y = y + 2},       -- 右上
        {x = x + 2, y = y + h - 2},       -- 左下
        {x = x + w - 2, y = y + h - 2},   -- 右下
        {x = x + w/2, y = y + h/2},       -- 中心
    }

    for _, point in ipairs(checkPoints) do
        local tx, ty = Physics.WorldToTile(point.x, point.y)
        local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)
        if tile == Physics.TILE.SOLID or tile == Physics.TILE.ORGANIC or tile == Physics.TILE.BREAKABLE or tile == Physics.TILE.HIDDEN_BREAKABLE then
            return true
        end
    end

    return false
end

--- 检查地面碰撞 (脚下)
---@param level table 关卡数据
---@param x number 位置X
---@param y number 位置Y
---@param w number 宽度
---@param h number 高度
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean 是否站在地面上
function Physics.CheckGroundCollision(level, x, y, w, h, levelWidth, levelHeight)
    local tileSize = Config.TILE_SIZE
    local footY = y + h + 1  -- 脚下一像素

    -- 检查左脚和右脚
    local leftTx, leftTy = Physics.WorldToTile(x + 4, footY)
    local rightTx, rightTy = Physics.WorldToTile(x + w - 4, footY)

    local leftTile = Physics.GetTile(level, leftTx, leftTy, levelWidth, levelHeight)
    local rightTile = Physics.GetTile(level, rightTx, rightTy, levelWidth, levelHeight)

    local solidTiles = {
        [Physics.TILE.SOLID] = true,
        [Physics.TILE.ORGANIC] = true,
        [Physics.TILE.PLATFORM] = true,
        [Physics.TILE.BREAKABLE] = true,
        [Physics.TILE.HIDDEN_BREAKABLE] = true,
    }

    return solidTiles[leftTile] or solidTiles[rightTile]
end

--- 检查墙壁碰撞 (左右)
---@param level table 关卡数据
---@param x number 位置X
---@param y number 位置Y
---@param w number 宽度
---@param h number 高度
---@param direction number 方向 (-1左, 1右)
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean 是否碰到墙壁
function Physics.CheckWallCollision(level, x, y, w, h, direction, levelWidth, levelHeight)
    local checkX = direction > 0 and (x + w + 1) or (x - 1)

    -- 检查多个高度点
    local checkYs = {y + 4, y + h/2, y + h - 4}

    for _, checkY in ipairs(checkYs) do
        local tx, ty = Physics.WorldToTile(checkX, checkY)
        local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)
        if tile == Physics.TILE.SOLID or tile == Physics.TILE.ORGANIC or tile == Physics.TILE.BREAKABLE or tile == Physics.TILE.HIDDEN_BREAKABLE then
            return true
        end
    end

    return false
end

--- 检查头顶碰撞
---@param level table 关卡数据
---@param x number 位置X
---@param y number 位置Y
---@param w number 宽度
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean 是否碰到头顶
function Physics.CheckCeilingCollision(level, x, y, w, levelWidth, levelHeight)
    local headY = y - 1

    local leftTx, leftTy = Physics.WorldToTile(x + 4, headY)
    local rightTx, rightTy = Physics.WorldToTile(x + w - 4, headY)

    local leftTile = Physics.GetTile(level, leftTx, leftTy, levelWidth, levelHeight)
    local rightTile = Physics.GetTile(level, rightTx, rightTy, levelWidth, levelHeight)

    local solidTiles = {
        [Physics.TILE.SOLID] = true,
        [Physics.TILE.ORGANIC] = true,
        [Physics.TILE.BREAKABLE] = true,
        [Physics.TILE.HIDDEN_BREAKABLE] = true,
    }

    return solidTiles[leftTile] or solidTiles[rightTile]
end

--- 检查边缘攀爬点（增强版：多采样点 + 支持 PLATFORM 类型）
---@param level table 关卡数据
---@param x number 位置X
---@param y number 位置Y
---@param w number 宽度
---@param h number 高度
---@param direction number 面向方向
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean, number, number 是否可攀爬, 边缘X, 边缘Y
function Physics.CheckLedgeGrab(level, x, y, w, h, direction, levelWidth, levelHeight)
    local tileSize = Config.TILE_SIZE
    -- 前方检测距离增大到 12px，增大触发窗口
    local checkX = direction > 0 and (x + w + 12) or (x - 12)

    -- 可抓取的实心瓦片类型（增加 PLATFORM）
    local grabableTiles = {
        [Physics.TILE.SOLID] = true,
        [Physics.TILE.ORGANIC] = true,
        [Physics.TILE.PLATFORM] = true,
    }

    -- 多采样点：从头顶 (y+4) 到腰部 (y+h*0.45) 扫描
    local sampleTop = y + 4
    local sampleBottom = y + h * 0.45
    local sampleStep = 6

    for sampleY = sampleTop, sampleBottom, sampleStep do
        local tx, ty = Physics.WorldToTile(checkX, sampleY)

        -- 手部位置必须是空的
        local handTile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)
        if handTile == Physics.TILE.EMPTY then
            -- 手下面必须是可抓取的实心表面
            local belowTile = Physics.GetTile(level, tx, ty + 1, levelWidth, levelHeight)
            if grabableTiles[belowTile] then
                -- 额外检查：头顶上方必须有空间站立（至少2格空）
                local aboveTile = Physics.GetTile(level, tx, ty - 1, levelWidth, levelHeight)
                if aboveTile == Physics.TILE.EMPTY or aboveTile == Physics.TILE.PLATFORM then
                    -- 计算边缘位置
                    local ledgeWorldX, ledgeWorldY = Physics.TileToWorld(tx, ty + 1)
                    return true, ledgeWorldX, ledgeWorldY
                end
            end
        end
    end

    return false, 0, 0
end

-- ====================================================================
-- 移动解算
-- ====================================================================

--- 移动实体并处理碰撞（含 Corner Correction）
---@param level table 关卡数据
---@param entity table 实体 {x, y, vx, vy, width, height}
---@param dt number 时间步长
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean, boolean 是否碰到地面, 是否碰到墙壁
function Physics.MoveEntity(level, entity, dt, levelWidth, levelHeight)
    local hitGround = false
    local hitWall = false
    local tileSize = Config.TILE_SIZE

    -- Corner Correction 最大偏移量（像素）
    local CORNER_CORRECTION_MAX = 6

    -- 水平移动
    local newX = entity.x + entity.vx * dt
    if not Physics.CheckTerrainCollision(level, newX, entity.y, entity.width, entity.height, levelWidth, levelHeight) then
        entity.x = newX
    else
        -- 水平碰撞时尝试 Corner Correction：
        -- 如果实体正在向上跳跃，检查上下微调几像素后能否通过
        if entity.vy < 0 then
            local corrected = false
            for offset = 1, CORNER_CORRECTION_MAX do
                -- 尝试向上微调
                if not Physics.CheckTerrainCollision(level, newX, entity.y - offset, entity.width, entity.height, levelWidth, levelHeight) then
                    entity.x = newX
                    entity.y = entity.y - offset
                    corrected = true
                    break
                end
            end
            if not corrected then
                -- 无法修正，正常贴墙
                if entity.vx > 0 then
                    entity.x = math.floor((entity.x + entity.width) / tileSize) * tileSize - entity.width - 1
                else
                    entity.x = math.ceil(entity.x / tileSize) * tileSize + 1
                end
                entity.vx = 0
                hitWall = true
            end
        else
            -- 非跳跃状态，正常贴墙
            if entity.vx > 0 then
                entity.x = math.floor((entity.x + entity.width) / tileSize) * tileSize - entity.width - 1
            else
                entity.x = math.ceil(entity.x / tileSize) * tileSize + 1
            end
            entity.vx = 0
            hitWall = true
        end
    end

    -- 垂直移动
    local newY = entity.y + entity.vy * dt
    if not Physics.CheckTerrainCollision(level, entity.x, newY, entity.width, entity.height, levelWidth, levelHeight) then
        entity.y = newY
    else
        -- 垂直碰撞时尝试 Corner Correction：
        -- 如果实体正在向上跳跃且撞头，检查左右微调几像素后能否通过
        if entity.vy < 0 then
            local corrected = false
            for offset = 1, CORNER_CORRECTION_MAX do
                -- 尝试向左微调
                if not Physics.CheckTerrainCollision(level, entity.x - offset, newY, entity.width, entity.height, levelWidth, levelHeight) then
                    entity.x = entity.x - offset
                    entity.y = newY
                    corrected = true
                    break
                end
                -- 尝试向右微调
                if not Physics.CheckTerrainCollision(level, entity.x + offset, newY, entity.width, entity.height, levelWidth, levelHeight) then
                    entity.x = entity.x + offset
                    entity.y = newY
                    corrected = true
                    break
                end
            end
            if not corrected then
                -- 无法修正，正常撞头
                entity.y = math.ceil(entity.y / tileSize) * tileSize
                entity.vy = 0
            end
        else
            -- 落地
            entity.y = math.floor((entity.y + entity.height) / tileSize) * tileSize - entity.height
            entity.vy = 0
            hitGround = true
        end
    end

    -- 边界限制
    local maxX = levelWidth * tileSize - entity.width
    local maxY = levelHeight * tileSize - entity.height
    entity.x = math.max(0, math.min(entity.x, maxX))
    entity.y = math.max(0, math.min(entity.y, maxY))

    return hitGround, hitWall
end

-- ====================================================================
-- 射线检测
-- ====================================================================

--- 射线与地形检测
---@param level table 关卡数据
---@param startX number 起点X
---@param startY number 起点Y
---@param endX number 终点X
---@param endY number 终点Y
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean, number, number 是否命中, 命中点X, 命中点Y
function Physics.RaycastTerrain(level, startX, startY, endX, endY, levelWidth, levelHeight)
    local dx = endX - startX
    local dy = endY - startY
    local dist = math.sqrt(dx * dx + dy * dy)

    if dist < 1 then
        return false, endX, endY
    end

    local step = Config.TILE_SIZE / 2
    local steps = math.ceil(dist / step)

    for i = 1, steps do
        local t = i / steps
        local checkX = startX + dx * t
        local checkY = startY + dy * t

        local tx, ty = Physics.WorldToTile(checkX, checkY)
        local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)

        if tile == Physics.TILE.SOLID or tile == Physics.TILE.ORGANIC or tile == Physics.TILE.BREAKABLE or tile == Physics.TILE.HIDDEN_BREAKABLE then
            return true, checkX, checkY
        end
    end

    return false, endX, endY
end

--- 检查秘密通道碰撞（仅形态球可触发）
---@param level table 关卡数据
---@param x number 位置X
---@param y number 位置Y
---@param w number 宽度
---@param h number 高度
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean, number, number 是否触发, 通道瓦片X, 通道瓦片Y
function Physics.CheckSecretPassage(level, x, y, w, h, levelWidth, levelHeight)
    -- 检查中心点
    local cx = x + w / 2
    local cy = y + h / 2
    local tx, ty = Physics.WorldToTile(cx, cy)
    local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)

    if tile == Physics.TILE.SECRET_PASSAGE then
        return true, tx, ty
    end

    return false, 0, 0
end

--- 检查门碰撞（用于教程关卡出口）
--- 检测玩家是否触碰到 DOOR 类型的瓦片
---@param level table 关卡数据
---@param x number 位置X
---@param y number 位置Y
---@param w number 宽度
---@param h number 高度
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean, number, number 是否触发, 门瓦片X, 门瓦片Y
function Physics.CheckDoorCollision(level, x, y, w, h, levelWidth, levelHeight)
    -- 检查多个点：右侧中心和右侧上下
    local checkPoints = {
        {x = x + w - 2, y = y + h / 2},      -- 右侧中心
        {x = x + w - 2, y = y + 8},          -- 右上
        {x = x + w - 2, y = y + h - 8},      -- 右下
        {x = x + w / 2, y = y + h / 2},      -- 中心点
    }

    for _, point in ipairs(checkPoints) do
        local tx, ty = Physics.WorldToTile(point.x, point.y)
        local tile = Physics.GetTile(level, tx, ty, levelWidth, levelHeight)

        if tile == Physics.TILE.DOOR then
            return true, tx, ty
        end
    end

    return false, 0, 0
end

return Physics
