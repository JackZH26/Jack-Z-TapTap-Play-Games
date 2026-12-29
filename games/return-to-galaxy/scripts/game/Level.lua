--[[
    Level.lua - 关卡生成系统
    包含12个正式关卡的生成逻辑
]]

local Config = require("scripts.game.Config")
local Physics = require("scripts.game.Physics")

local Level = {}

-- ====================================================================
-- 关卡配置 (Stage 1-12)
-- ====================================================================
Level.TOTAL_STAGES = 12

-- 关卡尺寸
Level.DEFAULT_WIDTH = 60
Level.DEFAULT_HEIGHT = 22

-- 全部12个关卡配置
-- Stage 1-10 使用统一的 training 结构，难度通过怪物配置区分
Level.STAGES = {
    -- Stage 1-10: 统一结构，难度递增
    { id = 1,  name = "训练基地",   style = "training1", difficulty = 1 },
    { id = 2,  name = "外围走廊",   style = "training2", difficulty = 2 },
    { id = 3,  name = "存储区域",   style = "training3", difficulty = 3 },
    { id = 4,  name = "通风管道",   style = "training4", difficulty = 4 },
    { id = 5,  name = "实验区A",    style = "training5", difficulty = 5 },
    { id = 6,  name = "深层通道",   style = "training6", difficulty = 6 },
    { id = 7,  name = "有机洞穴",   style = "training7", difficulty = 7 },
    { id = 8,  name = "战斗竞技场", style = "training8", difficulty = 8 },
    { id = 9,  name = "高安区域",   style = "training9", difficulty = 9 },
    { id = 10, name = "核心地带",   style = "training10", difficulty = 10 },
    -- Stage 11-12: 最终关卡（使用与前10关相同的结构，难度通过怪物配置区分）
    { id = 11, name = "太空站",     style = "training", difficulty = 11 },
    { id = 12, name = "Etheria Restart", style = "gallery", difficulty = 0 },
}

-- 兼容旧代码的 PRESETS（指向 STAGES 的最后两个）
Level.PRESETS = {
    Level.STAGES[11],
    Level.STAGES[12],
}

-- ====================================================================
-- 关卡生成
-- ====================================================================

--- 创建空关卡
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.CreateEmpty(width, height)
    local level = {}
    for y = 1, height do
        level[y] = {}
        for x = 1, width do
            level[y][x] = Physics.TILE.EMPTY
        end
    end
    return level
end

--- 生成边界墙壁
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
function Level.GenerateBorders(level, width, height)
    -- 顶部和底部
    for x = 1, width do
        level[1][x] = Physics.TILE.SOLID
        level[2][x] = Physics.TILE.SOLID
        level[height][x] = Physics.TILE.SOLID
        level[height - 1][x] = Physics.TILE.SOLID
    end

    -- 左右墙壁
    for y = 1, height do
        level[y][1] = Physics.TILE.SOLID
        level[y][2] = Physics.TILE.SOLID
        level[y][width] = Physics.TILE.SOLID
        level[y][width - 1] = Physics.TILE.SOLID
    end
end

--- 生成随机平台
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
---@param density number 平台密度 (0-1)
function Level.GeneratePlatforms(level, width, height, density)
    local platformCount = math.floor(width * height * density / 20)

    for _ = 1, platformCount do
        local px = math.random(4, width - 4)
        local py = math.random(4, height - 4)
        local pwidth = math.random(3, 8)

        -- 确保不会覆盖边界
        for x = px, math.min(px + pwidth - 1, width - 3) do
            if level[py][x] == Physics.TILE.EMPTY then
                level[py][x] = Physics.TILE.SOLID
            end
        end
    end
end

--- 生成危险区域
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
---@param density number 危险密度 (0-1)
function Level.GenerateHazards(level, width, height, density)
    local hazardCount = math.floor(width * height * density / 20)

    for _ = 1, hazardCount do
        local hx = math.random(4, width - 4)
        local hy = math.random(4, height - 4)

        if level[hy][hx] == Physics.TILE.EMPTY then
            local hasAdjacentSolid = false
            for dy = -1, 1 do
                for dx = -1, 1 do
                    local ny, nx = hy + dy, hx + dx
                    if level[ny] and level[ny][nx] == Physics.TILE.SOLID then
                        hasAdjacentSolid = true
                        break
                    end
                end
                if hasAdjacentSolid then break end
            end

            if hasAdjacentSolid then
                level[hy][hx] = Physics.TILE.DANGER
            end
        end
    end
end

--- 验证并修复关卡 (确保可通过，平台不超过10格)
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
function Level.ValidateAndFix(level, width, height)
    local MAX_PLATFORM_LEN = 10

    -- 1. 地面层：交错短平台 + 门通道（不再整行填充）
    local groundY = height - 3
    -- 清除已有地面（避免与随机生成的冲突）
    for x = 3, width - 2 do
        if level[groundY][x] == Physics.TILE.SOLID then
            level[groundY][x] = Physics.TILE.EMPTY
        end
    end
    -- 放置 4~5 段短平台，每段 6~10 格，间隔 3~5 格
    local gx = 4
    while gx < width - 8 do
        local platLen = math.random(6, MAX_PLATFORM_LEN)
        local endX = math.min(gx + platLen - 1, width - 3)
        for x = gx, endX do
            level[groundY][x] = Physics.TILE.SOLID
        end
        gx = endX + math.random(3, 5) + 1
    end
    -- 保证门通道可达
    for x = width - 8, width - 2 do
        level[groundY][x] = Physics.TILE.SOLID
    end

    -- 2. 确保每个区域都有多层可达平台（每段限制在 MAX_PLATFORM_LEN 内）
    local sectionCount = 4
    local sectionWidth = math.floor(width / sectionCount)
    local layerCount = 3

    for section = 0, sectionCount - 1 do
        local sectionStart = section * sectionWidth + 3
        local sectionEnd = math.min((section + 1) * sectionWidth, width - 2)

        for layer = 1, layerCount do
            local platformY = math.floor(height / 4) + (layer - 1) * math.floor(height / 5)
            local maxLen = math.min(6, MAX_PLATFORM_LEN)
            local platformLen = math.random(4, maxLen)
            local maxStartX = math.max(sectionStart, sectionEnd - platformLen)
            local platformX = math.random(sectionStart, maxStartX)

            for x = platformX, math.min(platformX + platformLen - 1, sectionEnd) do
                if level[platformY][x] == Physics.TILE.EMPTY then
                    level[platformY][x] = Physics.TILE.SOLID
                end
            end
        end
    end

    -- 3. 确保相邻区域之间有连接桥（5格宽，不超过限制）
    for section = 0, sectionCount - 2 do
        local bridgeX = (section + 1) * sectionWidth
        local bridgeY = math.random(math.floor(height / 3), math.floor(height * 2 / 3))

        for x = bridgeX - 2, bridgeX + 2 do
            if x > 2 and x < width - 1 then
                level[bridgeY][x] = Physics.TILE.SOLID
            end
        end
    end

    -- 4. 打断超过 MAX_PLATFORM_LEN 的连续平台段
    for y = 3, height - 2 do
        local runStart = nil
        for x = 3, width - 1 do
            local isSolid = (level[y][x] == Physics.TILE.SOLID or level[y][x] == Physics.TILE.ORGANIC)
            if isSolid then
                if not runStart then runStart = x end
                local runLen = x - runStart + 1
                if runLen > MAX_PLATFORM_LEN then
                    -- 在第11格打一个2格宽的洞
                    level[y][x] = Physics.TILE.EMPTY
                    if x + 1 <= width - 2 and level[y][x + 1] ~= Physics.TILE.EMPTY then
                        level[y][x + 1] = Physics.TILE.EMPTY
                    end
                    runStart = nil
                end
            else
                runStart = nil
            end
        end
    end

    -- 5. 移除孤立的危险瓦片
    for y = 3, height - 2 do
        for x = 3, width - 2 do
            if level[y][x] == Physics.TILE.DANGER then
                local hasSupport = false
                for dy = -1, 1 do
                    for dx = -1, 1 do
                        local tile = level[y + dy] and level[y + dy][x + dx]
                        if tile == Physics.TILE.SOLID or tile == Physics.TILE.ORGANIC then
                            hasSupport = true
                            break
                        end
                    end
                    if hasSupport then break end
                end
                if not hasSupport then
                    level[y][x] = Physics.TILE.EMPTY
                end
            end
        end
    end
end

-- ====================================================================
-- 训练关卡基础布局（共享）
-- ====================================================================

--- 训练关卡基础布局（共享）
--- 交错布局：相邻层平台在X轴上完全错开，每段最长10格
---@param width number
---@param height number
---@return table
local function generateTrainingBase(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 下层 (Y = height - 3) 已移除：玩家直接落在底部边界上

    -- 中层 (Y = height - 7): 2 段，与上层错开
    local midY = height - 7
    for x = 3, 12 do level[midY][x] = Physics.TILE.SOLID end   -- 段1 (10格)
    for x = 26, 35 do level[midY][x] = Physics.TILE.SOLID end  -- 段2 (10格)

    -- 上层 (Y = height - 11): 2 段，与中层错开
    local topY = height - 11
    for x = 14, 23 do level[topY][x] = Physics.TILE.SOLID end  -- 段1 (10格)
    for x = 38, 47 do level[topY][x] = Physics.TILE.SOLID end  -- 段2 (10格)

    return level
end

-- ====================================================================
-- 各风格关卡生成函数
-- ====================================================================

--- 生成训练基地风格关卡 (Stage 11 继续使用)
--- 与 generateTrainingBase 相同的交错布局
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateTraining(width, height)
    return generateTrainingBase(width, height)
end

-- ====================================================================
-- Stage 1-10 独立生成函数
-- ====================================================================

--- Stage 1: 训练基地（去掉下层Y=19平台，仅保留中层和上层）
function Level.GenerateTraining1(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 中层 (Y = height - 7): 2 段，与上层错开
    local midY = height - 7
    for x = 3, 12 do level[midY][x] = Physics.TILE.SOLID end   -- 段1 (10格)
    for x = 26, 35 do level[midY][x] = Physics.TILE.SOLID end  -- 段2 (10格)

    -- 上层 (Y = height - 11): 2 段，与中层错开
    local topY = height - 11
    for x = 14, 23 do level[topY][x] = Physics.TILE.SOLID end  -- 段1 (10格)
    for x = 38, 47 do level[topY][x] = Physics.TILE.SOLID end  -- 段2 (10格)

    return level
end

--- Stage 2: 外围走廊
function Level.GenerateTraining2(width, height)
    return generateTrainingBase(width, height)
end

--- Stage 3: 存储区域 —— 无上层，中层上移到Y=14，门通道在中层
--- 门位于 Y=12-13 (customDoorY=13)，玩家从中层 Y=14 进门
--- 添加中间平台确保玩家能从地面到达门通道
function Level.GenerateTraining3(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 下层 (Y = height - 3) 已移除：玩家直接落在底部边界上

    -- 中间跳板层 (Y = height - 5 = 17): 供玩家从地面(Y=20)跳上去
    -- 从地面跳到Y=17需要3格(96px)，在玩家跳跃范围内(~150px)
    local stepY1 = height - 5
    for x = 38, 47 do level[stepY1][x] = Physics.TILE.SOLID end  -- 右侧跳板 (10格)
    for x = 14, 23 do level[stepY1][x] = Physics.TILE.SOLID end  -- 左侧跳板 (10格)

    -- 中层 (Y = height - 8 = 14): 2 段 + 门通道
    -- 从Y=17跳到Y=14需要3格(96px)，在跳跃范围内
    local midY = height - 8
    for x = 3, 12 do level[midY][x] = Physics.TILE.SOLID end   -- 段1 (10格)
    for x = 26, 35 do level[midY][x] = Physics.TILE.SOLID end  -- 段2 (10格)
    for x = 48, width - 2 do level[midY][x] = Physics.TILE.SOLID end  -- 门通道 (向左扩展到x=48，便于从跳板跳上来)

    -- 无上层

    return level
end

--- Stage 4: 通风管道
function Level.GenerateTraining4(width, height)
    return generateTrainingBase(width, height)
end

--- Stage 5: 实验区A
function Level.GenerateTraining5(width, height)
    return generateTrainingBase(width, height)
end

--- Stage 6: 深层通道 — 180×20 T型迷宫 + 可伸缩激光
--- 高度20: 边界 y=1,2(顶) y=19,20(底), 可行走 y=3-18
function Level.GenerateTraining6(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 24个T型结构（1 tile厚，非对称）
    -- 上层区域 y=3-12 (原15个) + 下层区域 y=13-18 (新增9个)
    local tStructures = {
        -- ======== 上层区域 (y:3-12) — 原有15个 ========
        -- 区域A (x:0-60) 引入区，疏
        { barY = 5,  barX1 = 8,   barX2 = 22,  stemX = 12,  stemY1 = 6,  stemY2 = 8  },  -- T1 正T
        { barY = 11, barX1 = 16,  barX2 = 27,  stemX = 24,  stemY1 = 8,  stemY2 = 10 },  -- T2 反T
        { barY = 6,  barX1 = 33,  barX2 = 40,  stemX = 38,  stemY1 = 7,  stemY2 = 11 },  -- T3 正T
        { barY = 10, barX1 = 45,  barX2 = 58,  stemX = 51,  stemY1 = 7,  stemY2 = 9  },  -- T4 反T

        -- 区域B (x:60-120) 密集区
        { barY = 3,  barX1 = 62,  barX2 = 75,  stemX = 66,  stemY1 = 4,  stemY2 = 7  },  -- T5 正T(天花板)
        { barY = 12, barX1 = 66,  barX2 = 77,  stemX = 74,  stemY1 = 7,  stemY2 = 11 },  -- T6 反T
        { barY = 5,  barX1 = 80,  barX2 = 99,  stemX = 89,  stemY1 = 6,  stemY2 = 8  },  -- T7 正T(超长20)
        { barY = 11, barX1 = 84,  barX2 = 95,  stemX = 91,  stemY1 = 8,  stemY2 = 10 },  -- T8 反T
        { barY = 7,  barX1 = 103, barX2 = 112, stemX = 109, stemY1 = 8,  stemY2 = 9  },  -- T9 正T(短茎)
        { barY = 10, barX1 = 106, barX2 = 119, stemX = 115, stemY1 = 5,  stemY2 = 9  },  -- T10 反T(长茎)

        -- 区域C (x:120-180) 终局区
        { barY = 5,  barX1 = 124, barX2 = 139, stemX = 128, stemY1 = 6,  stemY2 = 9  },  -- T11 正T
        { barY = 11, barX1 = 133, barX2 = 146, stemX = 141, stemY1 = 8,  stemY2 = 10 },  -- T12 反T
        { barY = 6,  barX1 = 150, barX2 = 157, stemX = 153, stemY1 = 7,  stemY2 = 12 },  -- T13 正T(长茎)
        { barY = 10, barX1 = 155, barX2 = 170, stemX = 160, stemY1 = 7,  stemY2 = 9  },  -- T14 反T(超宽)
        { barY = 3,  barX1 = 164, barX2 = 173, stemX = 169, stemY1 = 4,  stemY2 = 5  },  -- T15 正T(天花板短茎)

        -- ======== 下层区域 (y:13-18) — 新增9个，保持疏密度 ========
        -- 区域A下层
        { barY = 17, barX1 = 6,   barX2 = 18,  stemX = 11,  stemY1 = 14, stemY2 = 16 },  -- T16 反T
        { barY = 14, barX1 = 20,  barX2 = 32,  stemX = 27,  stemY1 = 15, stemY2 = 17 },  -- T17 正T
        { barY = 17, barX1 = 42,  barX2 = 55,  stemX = 48,  stemY1 = 13, stemY2 = 16 },  -- T18 反T(长茎)

        -- 区域B下层
        { barY = 14, barX1 = 60,  barX2 = 72,  stemX = 65,  stemY1 = 15, stemY2 = 18 },  -- T19 正T(茎到地)
        { barY = 17, barX1 = 78,  barX2 = 92,  stemX = 85,  stemY1 = 14, stemY2 = 16 },  -- T20 反T
        { barY = 13, barX1 = 100, barX2 = 112, stemX = 106, stemY1 = 14, stemY2 = 16 },  -- T21 正T

        -- 区域C下层
        { barY = 17, barX1 = 120, barX2 = 134, stemX = 127, stemY1 = 13, stemY2 = 16 },  -- T22 反T(长茎)
        { barY = 14, barX1 = 145, barX2 = 158, stemX = 151, stemY1 = 15, stemY2 = 18 },  -- T23 正T(茎到地)
        { barY = 17, barX1 = 160, barX2 = 174, stemX = 167, stemY1 = 14, stemY2 = 16 },  -- T24 反T
    }

    for _, t in ipairs(tStructures) do
        -- 放置横条
        for x = t.barX1, t.barX2 do
            if x >= 1 and x <= width then
                level[t.barY][x] = Physics.TILE.SOLID
            end
        end
        -- 放置竖茎
        for y = t.stemY1, t.stemY2 do
            if y >= 1 and y <= height then
                level[y][t.stemX] = Physics.TILE.SOLID
            end
        end
    end

    return level
end

--- Stage 7: 有机洞穴 —— 中层只保留段1，增加难度
function Level.GenerateTraining7(width, height)
    local level = generateTrainingBase(width, height)
    -- 移除中层段2 (x=26~35)
    local midY = height - 7
    for x = 26, 35 do
        level[midY][x] = Physics.TILE.EMPTY
    end
    return level
end

--- Stage 8: 战斗竞技场 (6层平台, 高度=40)
function Level.GenerateTraining8(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- Ground (Y=37): 完整地面（避免玩家掉到底层时看不到地面悬空）
    for x = 3, width - 2 do level[37][x] = Physics.TILE.SOLID end

    -- L1 (Y=33): x=13~22, x=36~45
    for x = 13, 22 do level[33][x] = Physics.TILE.SOLID end
    for x = 36, 45 do level[33][x] = Physics.TILE.SOLID end

    -- L2 (Y=29): x=3~12, x=25~34
    for x = 3, 12 do level[29][x] = Physics.TILE.SOLID end
    for x = 25, 34 do level[29][x] = Physics.TILE.SOLID end

    -- L3 (Y=25): x=14~23, x=37~46
    for x = 14, 23 do level[25][x] = Physics.TILE.SOLID end
    for x = 37, 46 do level[25][x] = Physics.TILE.SOLID end

    -- L4 (Y=21): x=3~12, x=25~34
    for x = 3, 12 do level[21][x] = Physics.TILE.SOLID end
    for x = 25, 34 do level[21][x] = Physics.TILE.SOLID end

    -- L5 (Y=17): x=14~23, x=37~46
    for x = 14, 23 do level[17][x] = Physics.TILE.SOLID end
    for x = 37, 46 do level[17][x] = Physics.TILE.SOLID end

    -- L6 (Y=13): x=3~12, 门廊段 x=48~58(延伸到右墙)
    for x = 3, 12 do level[13][x] = Physics.TILE.SOLID end
    for x = 48, 58 do level[13][x] = Physics.TILE.SOLID end

    return level
end

--- Stage 9: 高安区域
function Level.GenerateTraining9(width, height)
    return generateTrainingBase(width, height)
end

--- Stage 10: 核心地带
function Level.GenerateTraining10(width, height)
    return generateTrainingBase(width, height)
end

--- 生成走廊风格关卡 (Stage 2)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateCorridors(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 多层水平走廊
    local layerCount = 4
    for layer = 1, layerCount do
        local layerY = math.floor(height * layer / (layerCount + 1))
        for x = 3, width - 2 do
            if math.random() > 0.1 then
                level[layerY][x] = Physics.TILE.SOLID
            end
        end
        -- 开口
        local gapX = math.random(10, width - 15)
        for x = gapX, gapX + 4 do
            level[layerY][x] = Physics.TILE.EMPTY
        end
    end

    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成存储区风格关卡 (Stage 3)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateStorage(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 规整的箱子堆叠布局
    local boxSize = 3
    local spacing = 5

    for bx = 4, width - 6, spacing do
        for by = height - 4, 5, -spacing do
            if math.random() > 0.3 then
                for dy = 0, boxSize - 1 do
                    for dx = 0, boxSize - 1 do
                        if by + dy < height - 1 and bx + dx < width - 1 then
                            level[by + dy][bx + dx] = Physics.TILE.SOLID
                        end
                    end
                end
            end
        end
    end

    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成通风管道风格关卡 (Stage 4)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateVentilation(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 狭窄的水平通道
    local corridorHeight = 3
    local corridors = {
        math.floor(height * 0.25),
        math.floor(height * 0.5),
        math.floor(height * 0.75)
    }

    for _, cy in ipairs(corridors) do
        -- 通道地板
        for x = 3, width - 2 do
            level[cy][x] = Physics.TILE.SOLID
        end
    end

    -- 垂直连接管道
    for i = 1, 3 do
        local vx = math.floor(width * i / 4)
        for y = corridors[1], corridors[#corridors] do
            if level[y][vx] == Physics.TILE.EMPTY then
                -- 侧壁
                level[y][vx - 1] = Physics.TILE.SOLID
                level[y][vx + 1] = Physics.TILE.SOLID
            end
        end
    end

    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成实验室风格关卡 (Stage 5)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateLaboratory(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 规整的房间布局
    local roomWidth = math.floor(width / 4)
    local roomHeight = math.floor(height / 3)

    for roomY = 0, 2 do
        for roomX = 0, 3 do
            local startX = roomX * roomWidth + 3
            local startY = roomY * roomHeight + 3
            local endX = math.min(startX + roomWidth - 2, width - 2)
            local endY = math.min(startY + roomHeight - 2, height - 2)

            -- 房间地板
            for x = startX, endX do
                level[endY][x] = Physics.TILE.SOLID
            end

            -- 门洞
            local minDoorX = startX + 2
            local maxDoorX = endX - 2
            if minDoorX <= maxDoorX then
                local doorX = math.random(minDoorX, maxDoorX)
                for x = doorX, math.min(doorX + 2, endX) do
                    level[endY][x] = Physics.TILE.EMPTY
                end
            end
        end
    end

    -- 中央走廊
    local corridorY = math.floor(height / 2)
    for x = 4, width - 3 do
        level[corridorY][x] = Physics.TILE.SOLID
    end

    Level.GenerateHazards(level, width, height, 0.01)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成深渊风格关卡 (Stage 6)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateAbyss(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 按层生成平台
    local layerHeight = 4
    local layerCount = math.floor((height - 6) / layerHeight)

    for layer = 1, layerCount do
        local layerY = layer * layerHeight + 3
        local platformsPerLayer = math.random(2, 4)
        local sectionWidth = math.floor((width - 6) / platformsPerLayer)

        for i = 1, platformsPerLayer do
            local sectionStart = (i - 1) * sectionWidth + 4
            local px = math.random(sectionStart, sectionStart + sectionWidth - 6)
            local pwidth = math.random(4, 7)

            for x = px, math.min(px + pwidth - 1, width - 3) do
                level[layerY][x] = Physics.TILE.SOLID
            end
        end
    end

    Level.GenerateHazards(level, width, height, 0.02)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成有机洞穴风格关卡 (Stage 7)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateOrganicCave(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 用有机物替换部分边界
    for y = 1, height do
        for x = 1, width do
            if level[y][x] == Physics.TILE.SOLID then
                if math.random() > 0.75 then
                    level[y][x] = Physics.TILE.ORGANIC
                end
            end
        end
    end

    -- 有机团块
    local blobCount = math.floor(width * height / 120)
    for _ = 1, blobCount do
        local cx = math.random(5, width - 5)
        local cy = math.random(5, height - 5)
        local radius = math.random(2, 3)

        for dy = -radius, radius do
            for dx = -radius, radius do
                if dx * dx + dy * dy <= radius * radius then
                    local ny, nx = cy + dy, cx + dx
                    if ny > 2 and ny < height - 1 and nx > 2 and nx < width - 1 then
                        if math.random() > 0.6 then
                            if math.random() > 0.7 then
                                level[ny][nx] = Physics.TILE.ORGANIC
                            else
                                level[ny][nx] = Physics.TILE.SOLID
                            end
                        end
                    end
                end
            end
        end
    end

    -- 主要通行平台
    local layerCount = math.floor(height / 6)
    for layer = 1, layerCount - 1 do
        local layerY = layer * 6 + 2
        local startX = math.random(4, 8)
        local platformLen = math.random(width / 3, width / 2)
        for x = startX, math.min(startX + platformLen, width - 3) do
            if level[layerY][x] == Physics.TILE.EMPTY then
                level[layerY][x] = Physics.TILE.SOLID
            end
        end
    end

    Level.GenerateHazards(level, width, height, 0.02)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成竞技场风格关卡 (Stage 8)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateArena(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 中心大平台
    local centerX = math.floor(width / 2)
    local centerY = math.floor(height / 2)
    local platformHalfWidth = math.floor(width / 6)

    for x = centerX - platformHalfWidth, centerX + platformHalfWidth do
        level[centerY][x] = Physics.TILE.SOLID
        level[centerY + 1][x] = Physics.TILE.SOLID
    end

    -- 四角平台
    local corners = {
        {x = math.floor(width * 0.2), y = math.floor(height * 0.3)},
        {x = math.floor(width * 0.8), y = math.floor(height * 0.3)},
        {x = math.floor(width * 0.2), y = math.floor(height * 0.7)},
        {x = math.floor(width * 0.8), y = math.floor(height * 0.7)},
    }

    for _, corner in ipairs(corners) do
        for dx = -3, 3 do
            local x = corner.x + dx
            if x > 2 and x < width - 1 then
                level[corner.y][x] = Physics.TILE.SOLID
            end
        end
    end

    -- 中层侧边平台
    local sideY = math.floor(height / 2)
    for x = 4, 10 do
        level[sideY][x] = Physics.TILE.SOLID
    end
    for x = width - 10, width - 4 do
        level[sideY][x] = Physics.TILE.SOLID
    end

    -- 顶部和底部连接平台
    local topY = math.floor(height * 0.2)
    local bottomY = math.floor(height * 0.8)

    for x = math.floor(width * 0.35), math.floor(width * 0.65) do
        level[topY][x] = Physics.TILE.SOLID
        level[bottomY][x] = Physics.TILE.SOLID
    end

    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成高安全区风格关卡 (Stage 9)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateHighSecurity(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 密集平台 + 危险区
    local layerCount = math.floor(height / 4)
    for layer = 1, layerCount - 1 do
        local layerY = layer * 4 + 2

        for x = 3, width - 2 do
            if math.random() > 0.2 then
                level[layerY][x] = Physics.TILE.SOLID
            end
        end

        -- 多个小开口
        local gapCount = math.random(2, 4)
        for _ = 1, gapCount do
            local gapX = math.random(6, width - 8)
            local gapWidth = math.random(2, 3)
            for x = gapX, math.min(gapX + gapWidth, width - 4) do
                level[layerY][x] = Physics.TILE.EMPTY
            end
        end
    end

    Level.GenerateHazards(level, width, height, 0.03)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成核心区风格关卡 (Stage 10)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateCore(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 环形中心区域
    local centerX = math.floor(width / 2)
    local centerY = math.floor(height / 2)
    local outerRadius = math.min(width, height) / 3
    local innerRadius = outerRadius - 3

    for y = 3, height - 2 do
        for x = 3, width - 2 do
            local dx = x - centerX
            local dy = y - centerY
            local dist = math.sqrt(dx * dx + dy * dy)

            if dist >= innerRadius and dist <= outerRadius then
                level[y][x] = Physics.TILE.SOLID
            end
        end
    end

    -- 四个方向的通道
    for x = 3, centerX - innerRadius do
        level[centerY][x] = Physics.TILE.SOLID
    end
    for x = centerX + innerRadius, width - 2 do
        level[centerY][x] = Physics.TILE.SOLID
    end

    Level.GenerateHazards(level, width, height, 0.03)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成太空站风格关卡 (Stage 11)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateSpaceStation(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 多层水平平台
    local layerCount = math.floor(height / 5)
    for layer = 1, layerCount - 1 do
        local layerY = layer * 5 + 2

        for x = 3, width - 2 do
            if math.random() > 0.15 then
                level[layerY][x] = Physics.TILE.SOLID
            end
        end

        local gapCount = math.random(1, 2)
        for _ = 1, gapCount do
            local gapX = math.random(6, width - 8)
            local gapWidth = math.random(2, 3)
            for x = gapX, math.min(gapX + gapWidth, width - 4) do
                level[layerY][x] = Physics.TILE.EMPTY
            end
        end
    end

    -- 垂直连接
    local ladderCount = math.floor(width / 15)
    for i = 1, ladderCount do
        local ladderX = math.floor(width * i / (ladderCount + 1))
        for layer = 1, layerCount - 1 do
            local layerY = layer * 5 + 2
            level[layerY][ladderX] = Physics.TILE.SOLID
            level[layerY][ladderX + 1] = Physics.TILE.SOLID
        end
    end

    Level.GenerateHazards(level, width, height, 0.01)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成生物实验室风格关卡 (Stage 12)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateBioLab(width, height)
    local level = Level.CreateEmpty(width, height)
    Level.GenerateBorders(level, width, height)

    -- 去掉顶部天花板内侧的瓦片（保留最外层边界，清除第2-3行）
    for y = 2, 3 do
        for x = 3, width - 2 do
            level[y][x] = Physics.TILE.EMPTY
        end
    end

    -- 稀疏平台层：每10行一层，从较低位置开始，上部保持空旷
    local layerSpacing = 10
    local startY = math.floor(height * 0.4) -- 上部40%完全留空
    local layerIndex = 0
    local y = startY
    while y < height - 3 do
        layerIndex = layerIndex + 1
        -- 每层仅1-2段短平台（长度3-5）
        local platformCount = math.random(1, 2)
        local usedPositions = {}
        for _ = 1, platformCount do
            local platLen = math.random(3, 5)
            local platX = math.random(4, width - platLen - 3)
            local overlap = false
            for _, pos in ipairs(usedPositions) do
                if math.abs(platX - pos.x) < pos.len + 4 then
                    overlap = true
                    break
                end
            end
            if not overlap then
                table.insert(usedPositions, { x = platX, len = platLen })
                for x = platX, platX + platLen - 1 do
                    if x > 2 and x < width - 1 then
                        level[y][x] = Physics.TILE.SOLID
                    end
                end
            end
        end
        y = y + layerSpacing
    end

    Level.GenerateHazards(level, width, height, 0.008)
    Level.ValidateAndFix(level, width, height)
    return level
end

--- 生成画廊关卡 (Stage 12 - 非战斗展示关卡)
--- 超长水平走廊，只有边界墙和地面，用于展示画框
---@param width number 关卡宽度（600瓦片）
---@param height number 关卡高度（22瓦片）
---@return table 关卡数据
function Level.GenerateGallery(width, height)
    local level = Level.CreateEmpty(width, height)

    -- 顶部边界 (行 1-2)
    for x = 1, width do
        level[1][x] = Physics.TILE.SOLID
        level[2][x] = Physics.TILE.SOLID
    end
    -- 底部边界 (行 height-1 到 height)
    for x = 1, width do
        level[height][x] = Physics.TILE.SOLID
        level[height - 1][x] = Physics.TILE.SOLID
    end
    -- 地面 (行 height-3 到 height-2，即行 19-20)
    for x = 1, width do
        level[height - 3][x] = Physics.TILE.SOLID
        level[height - 2][x] = Physics.TILE.SOLID
    end
    -- 左墙 (列 1-2)
    for y = 1, height do
        level[y][1] = Physics.TILE.SOLID
        level[y][2] = Physics.TILE.SOLID
    end
    -- 右墙 (列 width-1 到 width)
    for y = 1, height do
        level[y][width] = Physics.TILE.SOLID
        level[y][width - 1] = Physics.TILE.SOLID
    end

    -- 在画廊末尾放置出口门（与第一关相同的门）
    Level.PlaceExitDoor(level, width, height)

    print(string.format("[Level] Gallery level created: %dx%d (flat corridor with exit door)", width, height))
    return level
end

-- ====================================================================
-- 统一生成接口
-- ====================================================================

--- 根据关卡索引生成关卡
---@param stageIndex number 关卡索引 (1-12)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.Generate(stageIndex, width, height)
    width = width or Level.DEFAULT_WIDTH
    height = height or Level.DEFAULT_HEIGHT

    local config = Level.STAGES[stageIndex]
    if not config then
        print(string.format("[Level] Warning: Stage %d not found, using stage 1", stageIndex))
        config = Level.STAGES[1]
    end

    print(string.format("[Level] Generating Stage %d: '%s' (style: %s, %dx%d)",
        stageIndex, config.name, config.style, width, height))

    local generators = {
        training = Level.GenerateTraining,
        training1 = Level.GenerateTraining1,
        training2 = Level.GenerateTraining2,
        training3 = Level.GenerateTraining3,
        training4 = Level.GenerateTraining4,
        training5 = Level.GenerateTraining5,
        training6 = Level.GenerateTraining6,
        training7 = Level.GenerateTraining7,
        training8 = Level.GenerateTraining8,
        training9 = Level.GenerateTraining9,
        training10 = Level.GenerateTraining10,
        corridors = Level.GenerateCorridors,
        storage = Level.GenerateStorage,
        ventilation = Level.GenerateVentilation,
        laboratory = Level.GenerateLaboratory,
        abyss = Level.GenerateAbyss,
        organic_cave = Level.GenerateOrganicCave,
        arena = Level.GenerateArena,
        high_security = Level.GenerateHighSecurity,
        core = Level.GenerateCore,
        space_station = Level.GenerateSpaceStation,
        bio_lab = Level.GenerateBioLab,
        gallery = Level.GenerateGallery,
    }

    local generator = generators[config.style] or Level.GenerateSpaceStation
    return generator(width, height)
end

--- 获取关卡配置
---@param stageIndex number 关卡索引 (1-12)
---@return table|nil 关卡配置
function Level.GetStageConfig(stageIndex)
    return Level.STAGES[stageIndex]
end

--- 获取关卡名称
---@param stageIndex number 关卡索引 (1-12)
---@return string 关卡名称
function Level.GetStageName(stageIndex)
    local config = Level.STAGES[stageIndex]
    return config and config.name or "未知关卡"
end

-- ====================================================================
-- 兼容旧代码的函数
-- ====================================================================

--- 根据预设索引生成关卡（兼容旧代码）
---@param presetIndex number 预设索引 (1-2 对应 Stage 11-12)
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 关卡数据
function Level.GenerateFromPreset(presetIndex, width, height)
    local stageIndex = presetIndex + 10  -- 1->11, 2->12
    return Level.Generate(stageIndex, width, height)
end

--- 判断是否为有效关卡
---@param stageIndex number 关卡索引
---@return boolean
function Level.IsValidStage(stageIndex)
    return stageIndex >= 1 and stageIndex <= Level.TOTAL_STAGES
end

-- ====================================================================
-- 秘密出口放置
-- ====================================================================

--- 在关卡右上角放置隐藏出口
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 秘密出口信息 {tileX, tileY, passageX, passageY}
function Level.PlaceSecretExit(level, width, height)
    local minX = math.floor(width * 0.80)
    local maxX = math.floor(width * 0.90)
    local minY = math.floor(height * 0.20)
    local maxY = math.floor(height * 0.35)

    local bestX, bestY = nil, nil

    for attempt = 1, 50 do
        local tryX = math.random(minX, maxX)
        local tryY = math.random(minY, maxY)

        local currentTile = level[tryY] and level[tryY][tryX]
        local belowTile = level[tryY + 1] and level[tryY + 1][tryX]
        local leftTile = level[tryY] and level[tryY][tryX - 1]
        local rightTile = level[tryY] and level[tryY][tryX + 1]

        local isSolid = (currentTile == Physics.TILE.SOLID or currentTile == Physics.TILE.ORGANIC)
        local hasSupport = (belowTile == Physics.TILE.SOLID or belowTile == Physics.TILE.ORGANIC)
        local hasAccess = (leftTile == Physics.TILE.EMPTY or rightTile == Physics.TILE.EMPTY)

        if isSolid and hasSupport and hasAccess then
            bestX, bestY = tryX, tryY
            break
        end
    end

    if not bestX then
        bestX = math.floor(width * 0.85)
        bestY = math.floor(height * 0.25)
        level[bestY + 1][bestX] = Physics.TILE.SOLID
        level[bestY + 1][bestX + 1] = Physics.TILE.SOLID
    end

    level[bestY][bestX] = Physics.TILE.HIDDEN_BREAKABLE
    level[bestY][bestX + 1] = Physics.TILE.HIDDEN_BREAKABLE

    local passageX = bestX + 2
    local passageY = bestY

    if passageX < width - 1 then
        level[passageY][passageX] = Physics.TILE.SECRET_PASSAGE
    end

    print(string.format("[Level] Secret exit placed at (%d, %d), passage at (%d, %d)",
        bestX, bestY, passageX, passageY))

    return {
        tileX = bestX,
        tileY = bestY,
        passageX = passageX,
        passageY = passageY,
    }
end

--- 显露隐藏出口
---@param level table 关卡数据
---@param tx number 瓦片X
---@param ty number 瓦片Y
---@return boolean 是否成功显露
function Level.RevealHiddenTile(level, tx, ty)
    if level[ty] and level[ty][tx] == Physics.TILE.HIDDEN_BREAKABLE then
        level[ty][tx] = Physics.TILE.BREAKABLE
        return true
    end
    return false
end

-- ====================================================================
-- 出口门放置
-- ====================================================================

--- 在关卡右侧放置出口门
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
---@param customDoorY number|nil 自定义门底部Y坐标（可选，默认 height-4）
---@return table 门信息 {tileX, tileY, worldX, worldY}
function Level.PlaceExitDoor(level, width, height, customDoorY)
    local doorX = width - 2
    local groundY = height - 3
    local doorY = customDoorY or (groundY - 1)  -- 默认行为不变

    level[doorY][doorX] = Physics.TILE.DOOR
    level[doorY - 1][doorX] = Physics.TILE.DOOR

    level[doorY][doorX - 1] = Physics.TILE.EMPTY
    level[doorY - 1][doorX - 1] = Physics.TILE.EMPTY

    local worldX = (doorX - 1) * Config.TILE_SIZE
    local worldY = (doorY - 2) * Config.TILE_SIZE

    print(string.format("[Level] Exit door placed at tile (%d, %d-%d)", doorX, doorY - 1, doorY))

    return {
        tileX = doorX,
        tileY = doorY,
        worldX = worldX,
        worldY = worldY,
    }
end

--- 在关卡右侧放置隐藏通道（第11关专用）
--- 机制：炸弹炸出隐藏瓦片 -> 导弹摧毁 -> 显示1格高窄通道 -> 球形态通过
---@param level table 关卡数据
---@param width number 关卡宽度
---@param height number 关卡高度
---@return table 通道信息 {tileX, tileY, passageX, passageY}
function Level.PlaceSecretPassage(level, width, height)
    -- 通道位置：关卡右侧，地面高度（与普通门类似位置）
    local passageX = width - 2
    local groundY = height - 3
    local passageY = groundY + 1  -- 下移两个瓦片高度（原为 groundY - 1）

    -- 放置隐藏可破坏瓦片（需要炸弹先炸出，然后导弹摧毁）
    -- 2格宽的隐藏墙壁，挡住通道入口
    level[passageY][passageX] = Physics.TILE.HIDDEN_BREAKABLE
    level[passageY][passageX - 1] = Physics.TILE.HIDDEN_BREAKABLE

    -- 确保隐藏墙上方是实心的（看起来像普通墙壁）
    level[passageY - 1][passageX] = Physics.TILE.SOLID
    level[passageY - 1][passageX - 1] = Physics.TILE.SOLID

    -- 通道后面放置秘密通道触发器（用于检测玩家通过）
    local triggerX = passageX + 1
    if triggerX <= width - 1 then
        -- 确保触发区域是空的，可以让球形态通过
        level[passageY][triggerX] = Physics.TILE.SECRET_PASSAGE
    end

    -- 确保通道入口前方有足够空间让玩家放炸弹
    level[passageY][passageX - 2] = Physics.TILE.EMPTY
    level[passageY - 1][passageX - 2] = Physics.TILE.EMPTY

    local worldX = (passageX - 1) * Config.TILE_SIZE
    local worldY = (passageY - 1) * Config.TILE_SIZE

    print(string.format("[Level] Secret passage placed at tile (%d, %d), trigger at (%d, %d)",
        passageX, passageY, triggerX, passageY))
    print("[Level] Mechanism: Bomb -> Missile -> 1-tile passage -> Morph Ball only")

    return {
        tileX = passageX,
        tileY = passageY,
        passageX = triggerX,
        passageY = passageY,
        worldX = worldX,
        worldY = worldY,
    }
end

-- ====================================================================
-- 序列化
-- ====================================================================

--- 序列化关卡数据
---@param level table 关卡数据
---@return string 序列化字符串
function Level.Serialize(level)
    local rows = {}
    for y, row in ipairs(level) do
        local rowStr = ""
        for x, tile in ipairs(row) do
            rowStr = rowStr .. tostring(tile)
        end
        table.insert(rows, rowStr)
    end
    return table.concat(rows, "|")
end

--- 反序列化关卡数据
---@param data string 序列化字符串
---@return table 关卡数据
function Level.Deserialize(data)
    local level = {}
    local rows = {}
    for row in string.gmatch(data, "[^|]+") do
        table.insert(rows, row)
    end

    for y, rowStr in ipairs(rows) do
        level[y] = {}
        for x = 1, #rowStr do
            level[y][x] = tonumber(rowStr:sub(x, x)) or 0
        end
    end

    return level
end

return Level
