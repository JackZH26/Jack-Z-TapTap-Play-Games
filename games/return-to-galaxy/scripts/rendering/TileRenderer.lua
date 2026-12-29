-- ====================================================================
-- TileRenderer.lua - 瓦片渲染模块
-- ====================================================================
--
-- 负责渲染所有类型的瓦片（石砖、金属、冰块、熔岩、有机物等）
--
-- 使用方法:
--   local TileRenderer = require "scripts.rendering.TileRenderer"
--   TileRenderer.Init(COLORS, TILE_TYPES, tileHealth, bgTime, State)
--   TileRenderer.DrawStoneBrickTile(vg, x, y, size, tileX, tileY)
--
-- ====================================================================

local M = {}

-- ====================================================================
-- 模块依赖（由 Init 注入）
-- ====================================================================
local COLORS = nil
local TILE_TYPES = nil
local tileHealthRef = nil
local bgTimeRef = nil
local StateRef = nil

-- ====================================================================
-- 初始化（由 main.lua 调用）
-- ====================================================================
function M.Init(colors, tileTypes, tileHealth, getBgTime, state)
    COLORS = colors
    TILE_TYPES = tileTypes
    tileHealthRef = tileHealth
    bgTimeRef = getBgTime  -- 函数或值
    StateRef = state
end

-- ====================================================================
-- 辅助函数 - 获取背景时间
-- ====================================================================
local function GetBgTime()
    if type(bgTimeRef) == "function" then
        return bgTimeRef()
    else
        return bgTimeRef or 0
    end
end

-- ====================================================================
-- 辅助函数 - 获取瓦片耐久度
-- ====================================================================
local function GetTileHealth(tileX, tileY)
    if tileHealthRef then
        local key = tileX .. "," .. tileY
        return tileHealthRef[key] or 3
    end
    return 3
end

-- ====================================================================
-- 辅助函数 - 绘制光晕效果
-- ====================================================================
function M.DrawGlow(vg, x, y, radius, r, g, b, alpha)
    local gradient = nvgRadialGradient(vg, x, y, 0, radius,
        nvgRGBA(r, g, b, alpha),
        nvgRGBA(r, g, b, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, radius)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)
end

-- ====================================================================
-- 石砖瓦片（不规则砖块纹理）
-- ====================================================================
function M.DrawStoneBrickTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local C = COLORS

    -- 基础填充
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(C.STONE_DARK[1], C.STONE_DARK[2], C.STONE_DARK[3], 255))
    nvgFill(vg)

    -- 绘制不规则砖块
    local brickPatterns = {
        {0, 0, 0.6, 0.5},
        {0.6, 0, 0.4, 0.5},
        {0, 0.5, 0.4, 0.5},
        {0.4, 0.5, 0.6, 0.5},
    }

    for i, brick in ipairs(brickPatterns) do
        local bx = x + brick[1] * size + 1
        local by = y + brick[2] * size + 1
        local bw = brick[3] * size - 2
        local bh = brick[4] * size - 2

        local shade = math.random(-10, 10)
        nvgBeginPath(vg)
        nvgRect(vg, bx, by, bw, bh)
        nvgFillColor(vg, nvgRGBA(
            C.STONE_MID[1] + shade,
            C.STONE_MID[2] + shade,
            C.STONE_MID[3] + shade, 255))
        nvgFill(vg)

        -- 高光边
        nvgBeginPath(vg)
        nvgMoveTo(vg, bx, by + bh)
        nvgLineTo(vg, bx, by)
        nvgLineTo(vg, bx + bw, by)
        nvgStrokeColor(vg, nvgRGBA(C.STONE_LIGHT[1], C.STONE_LIGHT[2], C.STONE_LIGHT[3], 180))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)

        -- 阴影边
        nvgBeginPath(vg)
        nvgMoveTo(vg, bx + bw, by)
        nvgLineTo(vg, bx + bw, by + bh)
        nvgLineTo(vg, bx, by + bh)
        nvgStrokeColor(vg, nvgRGBA(20, 25, 30, 200))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end

    -- 随机裂纹
    if math.random() < 0.3 then
        nvgBeginPath(vg)
        local cx = x + math.random(8, 24)
        local cy = y + math.random(8, 24)
        nvgMoveTo(vg, cx, cy)
        nvgLineTo(vg, cx + math.random(-6, 6), cy + math.random(4, 10))
        nvgStrokeColor(vg, nvgRGBA(25, 30, 35, 200))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end
end

-- ====================================================================
-- 金属板瓦片
-- ====================================================================
function M.DrawMetalPlateTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local C = COLORS

    -- 主体
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(C.METAL_PLATE_DARK[1], C.METAL_PLATE_DARK[2], C.METAL_PLATE_DARK[3], 255))
    nvgFill(vg)

    -- 内嵌面板
    nvgBeginPath(vg)
    nvgRect(vg, x + 3, y + 3, size - 6, size - 6)
    nvgFillColor(vg, nvgRGBA(C.METAL_PLATE_MID[1], C.METAL_PLATE_MID[2], C.METAL_PLATE_MID[3], 255))
    nvgFill(vg)

    -- 高光边
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, 2)
    nvgRect(vg, x, y, 2, size)
    nvgFillColor(vg, nvgRGBA(C.METAL_PLATE_LIGHT[1], C.METAL_PLATE_LIGHT[2], C.METAL_PLATE_LIGHT[3], 255))
    nvgFill(vg)

    -- 阴影边
    nvgBeginPath(vg)
    nvgRect(vg, x, y + size - 2, size, 2)
    nvgRect(vg, x + size - 2, y, 2, size)
    nvgFillColor(vg, nvgRGBA(15, 20, 25, 255))
    nvgFill(vg)

    -- 铆钉
    local rivetPositions = {{6, 6}, {size - 6, 6}, {6, size - 6}, {size - 6, size - 6}}
    for _, pos in ipairs(rivetPositions) do
        nvgBeginPath(vg)
        nvgCircle(vg, x + pos[1], y + pos[2], 2)
        nvgFillColor(vg, nvgRGBA(C.METAL_RIVET[1], C.METAL_RIVET[2], C.METAL_RIVET[3], 255))
        nvgFill(vg)
        nvgBeginPath(vg)
        nvgCircle(vg, x + pos[1] - 0.5, y + pos[2] - 0.5, 0.8)
        nvgFillColor(vg, nvgRGBA(140, 155, 170, 255))
        nvgFill(vg)
    end

    -- 随机划痕
    if math.random() < 0.4 then
        nvgBeginPath(vg)
        local sx = x + math.random(6, size - 10)
        local sy = y + math.random(6, size - 10)
        nvgMoveTo(vg, sx, sy)
        nvgLineTo(vg, sx + math.random(4, 12), sy + math.random(-2, 2))
        nvgStrokeColor(vg, nvgRGBA(C.METAL_PLATE_LIGHT[1], C.METAL_PLATE_LIGHT[2], C.METAL_PLATE_LIGHT[3], 100))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end
end

-- ====================================================================
-- 冰块瓦片
-- ====================================================================
function M.DrawIceTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local C = COLORS

    -- 主体渐变
    local gradient = nvgLinearGradient(vg, x, y, x + size, y + size,
        nvgRGBA(C.ICE_DARK[1], C.ICE_DARK[2], C.ICE_DARK[3], 255),
        nvgRGBA(C.ICE_MID[1], C.ICE_MID[2], C.ICE_MID[3], 255))
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 冰晶纹理
    nvgStrokeColor(vg, nvgRGBA(C.ICE_LIGHT[1], C.ICE_LIGHT[2], C.ICE_LIGHT[3], 100))
    nvgStrokeWidth(vg, 1)

    for i = 1, 3 do
        nvgBeginPath(vg)
        local sx = x + math.random(2, size - 8)
        local sy = y + math.random(2, size - 8)
        nvgMoveTo(vg, sx, sy)
        local angle = math.random() * math.pi
        local len = math.random(8, 16)
        nvgLineTo(vg, sx + math.cos(angle) * len, sy + math.sin(angle) * len)
        nvgStroke(vg)
    end

    -- 高光亮点
    for i = 1, 2 do
        local hx = x + math.random(6, size - 6)
        local hy = y + math.random(6, size - 6)
        local hs = math.random(2, 4)
        nvgBeginPath(vg)
        nvgRect(vg, hx, hy, hs, hs)
        nvgFillColor(vg, nvgRGBA(C.ICE_SHINE[1], C.ICE_SHINE[2], C.ICE_SHINE[3], 200))
        nvgFill(vg)
    end

    -- 边缘高光
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, 1)
    nvgRect(vg, x, y, 1, size)
    nvgFillColor(vg, nvgRGBA(C.ICE_LIGHT[1], C.ICE_LIGHT[2], C.ICE_LIGHT[3], 150))
    nvgFill(vg)

    -- 雪花点缀
    if math.random() < 0.5 then
        local fx = x + math.random(8, size - 8)
        local fy = y + math.random(8, size - 8)
        nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 180))
        nvgStrokeWidth(vg, 1)
        for angle = 0, 5 do
            nvgBeginPath(vg)
            local a = angle * math.pi / 3
            nvgMoveTo(vg, fx, fy)
            nvgLineTo(vg, fx + math.cos(a) * 4, fy + math.sin(a) * 4)
            nvgStroke(vg)
        end
    end
end

-- ====================================================================
-- 熔岩瓦片
-- ====================================================================
function M.DrawLavaTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local C = COLORS
    local bgTime = GetBgTime()

    local pulse = math.sin(bgTime * 3 + tileX * 0.5 + tileY * 0.3) * 0.2 + 0.8

    -- 基底
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(C.LAVA_DARK[1], C.LAVA_DARK[2], C.LAVA_DARK[3], 255))
    nvgFill(vg)

    -- 熔岩脉络
    nvgBeginPath(vg)
    for i = 1, 4 do
        local vx = x + math.random(4, size - 4)
        local vy = y + math.random(4, size - 4)
        local vw = math.random(3, 8)
        local vh = math.random(3, 8)
        nvgRect(vg, vx, vy, vw, vh)
    end
    nvgFillColor(vg, nvgRGBA(
        C.LAVA_MID[1] * pulse,
        C.LAVA_MID[2] * pulse,
        C.LAVA_MID[3], 255))
    nvgFill(vg)

    -- 发光热点
    local hotspots = math.random(2, 4)
    for i = 1, hotspots do
        local hx = x + math.random(6, size - 6)
        local hy = y + math.random(6, size - 6)
        local hr = math.random(3, 6)

        M.DrawGlow(vg, hx, hy, hr * 2, C.LAVA_GLOW[1], C.LAVA_GLOW[2], C.LAVA_GLOW[3], 100 * pulse)

        nvgBeginPath(vg)
        nvgCircle(vg, hx, hy, hr * 0.5)
        nvgFillColor(vg, nvgRGBA(
            C.LAVA_LIGHT[1] * pulse,
            C.LAVA_LIGHT[2] * pulse,
            C.LAVA_LIGHT[3], 255))
        nvgFill(vg)
    end

    -- 边缘
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, 2)
    nvgRect(vg, x, y, 2, size)
    nvgFillColor(vg, nvgRGBA(80, 30, 30, 200))
    nvgFill(vg)
end

-- ====================================================================
-- X感染有机物瓦片
-- ====================================================================
function M.DrawOrganicTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local C = COLORS
    local bgTime = GetBgTime()

    local pulse = math.sin(bgTime * 2 + tileX * 0.3 + tileY * 0.5) * 0.15 + 0.85

    -- 基底
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(C.ORGANIC_DARK[1], C.ORGANIC_DARK[2], C.ORGANIC_DARK[3], 255))
    nvgFill(vg)

    -- 有机纹理
    for i = 1, 5 do
        local ox = x + math.random(2, size - 10)
        local oy = y + math.random(2, size - 10)
        local ow = math.random(6, 14)
        local oh = math.random(6, 14)

        nvgBeginPath(vg)
        nvgRoundedRect(vg, ox, oy, ow, oh, 3)
        nvgFillColor(vg, nvgRGBA(
            C.ORGANIC_MID[1] * pulse,
            C.ORGANIC_MID[2] * pulse,
            C.ORGANIC_MID[3] * pulse, 255))
        nvgFill(vg)
    end

    -- 发光节点
    local nodes = math.random(2, 3)
    for i = 1, nodes do
        local nx = x + math.random(8, size - 8)
        local ny = y + math.random(8, size - 8)

        M.DrawGlow(vg, nx, ny, 8, C.ORGANIC_GLOW[1], C.ORGANIC_GLOW[2], C.ORGANIC_GLOW[3], 80 * pulse)

        nvgBeginPath(vg)
        nvgCircle(vg, nx, ny, 2)
        nvgFillColor(vg, nvgRGBA(C.ORGANIC_LIGHT[1], C.ORGANIC_LIGHT[2], C.ORGANIC_LIGHT[3], 255 * pulse))
        nvgFill(vg)
    end

    -- 触须
    nvgStrokeColor(vg, nvgRGBA(C.ORGANIC_MID[1], C.ORGANIC_MID[2], C.ORGANIC_MID[3], 150))
    nvgStrokeWidth(vg, 2)
    for i = 1, 2 do
        nvgBeginPath(vg)
        local sx = x + math.random(4, size - 4)
        local sy = y + math.random(4, size - 4)
        nvgMoveTo(vg, sx, sy)
        nvgBezierTo(vg,
            sx + math.random(-10, 10), sy + math.random(-10, 10),
            sx + math.random(-10, 10), sy + math.random(-10, 10),
            sx + math.random(-8, 8), sy + math.random(-8, 8))
        nvgStroke(vg)
    end
end

-- ====================================================================
-- 尖刺瓦片
-- ====================================================================
function M.DrawSpikeTile(vg, x, y, size, pointUp)
    local C = COLORS
    local spikeCount = 4
    local spikeWidth = size / spikeCount

    for i = 0, spikeCount - 1 do
        local sx = x + i * spikeWidth

        nvgBeginPath(vg)
        if pointUp then
            nvgMoveTo(vg, sx, y + size)
            nvgLineTo(vg, sx + spikeWidth / 2, y + 4)
            nvgLineTo(vg, sx + spikeWidth, y + size)
        else
            nvgMoveTo(vg, sx, y)
            nvgLineTo(vg, sx + spikeWidth / 2, y + size - 4)
            nvgLineTo(vg, sx + spikeWidth, y)
        end
        nvgClosePath(vg)

        local gradient
        if pointUp then
            gradient = nvgLinearGradient(vg, sx, y + size, sx, y,
                nvgRGBA(C.SPIKE_BASE[1], C.SPIKE_BASE[2], C.SPIKE_BASE[3], 255),
                nvgRGBA(C.SPIKE_TIP[1], C.SPIKE_TIP[2], C.SPIKE_TIP[3], 255))
        else
            gradient = nvgLinearGradient(vg, sx, y, sx, y + size,
                nvgRGBA(C.SPIKE_BASE[1], C.SPIKE_BASE[2], C.SPIKE_BASE[3], 255),
                nvgRGBA(C.SPIKE_TIP[1], C.SPIKE_TIP[2], C.SPIKE_TIP[3], 255))
        end
        nvgFillPaint(vg, gradient)
        nvgFill(vg)

        -- 高光边
        nvgBeginPath(vg)
        if pointUp then
            nvgMoveTo(vg, sx + 2, y + size)
            nvgLineTo(vg, sx + spikeWidth / 2, y + 6)
        else
            nvgMoveTo(vg, sx + 2, y)
            nvgLineTo(vg, sx + spikeWidth / 2, y + size - 6)
        end
        nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 100))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end
end

-- ====================================================================
-- 可破坏砖块
-- ====================================================================
function M.DrawBreakableTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local C = COLORS
    local bgTime = GetBgTime()

    -- 主体
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(C.BREAKABLE[1], C.BREAKABLE[2], C.BREAKABLE[3], 255))
    nvgFill(vg)

    -- 砖块纹理
    nvgBeginPath(vg)
    nvgRect(vg, x + 2, y + 2, size/2 - 3, size/2 - 3)
    nvgRect(vg, x + size/2 + 1, y + 2, size/2 - 3, size/2 - 3)
    nvgRect(vg, x + 2, y + size/2 + 1, size/2 - 3, size/2 - 3)
    nvgRect(vg, x + size/2 + 1, y + size/2 + 1, size/2 - 3, size/2 - 3)
    nvgFillColor(vg, nvgRGBA(C.BREAKABLE[1] + 15, C.BREAKABLE[2] + 10, C.BREAKABLE[3] + 5, 255))
    nvgFill(vg)

    -- 裂纹
    nvgStrokeColor(vg, nvgRGBA(60, 50, 40, 255))
    nvgStrokeWidth(vg, 1)
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size/4, y + 2)
    nvgLineTo(vg, x + size/3, y + size/2)
    nvgLineTo(vg, x + size/4, y + size - 2)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size*3/4, y + 2)
    nvgLineTo(vg, x + size*2/3, y + size/2)
    nvgLineTo(vg, x + size*3/4, y + size - 2)
    nvgStroke(vg)

    -- 高光边
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, 2)
    nvgRect(vg, x, y, 2, size)
    nvgFillColor(vg, nvgRGBA(C.BREAKABLE[1] + 30, C.BREAKABLE[2] + 25, C.BREAKABLE[3] + 20, 200))
    nvgFill(vg)

    -- 闪烁指示
    local flash = math.sin(bgTime * 4 + tileX) * 0.5 + 0.5
    M.DrawGlow(vg, x + size/2, y + size/2, 10, 255, 200, 100, 30 * flash)
end

-- ====================================================================
-- 裂纹砖块
-- ====================================================================
function M.DrawCrackedTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local bgTime = GetBgTime()

    local baseR, baseG, baseB = 90, 70, 50
    local lightR, lightG, lightB = 120, 95, 70
    local darkR, darkG, darkB = 60, 45, 30
    local crackR, crackG, crackB = 35, 25, 15

    local health = GetTileHealth(tileX, tileY)
    local damageLevel = 3 - health

    -- 主体
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(baseR, baseG, baseB, 255))
    nvgFill(vg)

    -- 砖块纹理
    local brickW = size / 2 - 2
    local brickH = size / 2 - 2
    for row = 0, 1 do
        for col = 0, 1 do
            local bx = x + col * (size/2) + 2
            local by = y + row * (size/2) + 2
            local shade = math.random(-8, 8)

            nvgBeginPath(vg)
            nvgRect(vg, bx, by, brickW, brickH)
            nvgFillColor(vg, nvgRGBA(lightR + shade, lightG + shade, lightB + shade, 255))
            nvgFill(vg)
        end
    end

    -- 裂纹
    nvgStrokeColor(vg, nvgRGBA(crackR, crackG, crackB, 255))
    nvgStrokeWidth(vg, 1.5)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size/2 - 3, y + 3)
    nvgLineTo(vg, x + size/2, y + size/3)
    nvgLineTo(vg, x + size/2 + 4, y + size/2 - 2)
    nvgStroke(vg)

    if damageLevel >= 1 then
        nvgBeginPath(vg)
        nvgMoveTo(vg, x + 4, y + size/2)
        nvgLineTo(vg, x + size/4, y + size/2 + 3)
        nvgLineTo(vg, x + size/3, y + size - 5)
        nvgStroke(vg)

        nvgBeginPath(vg)
        nvgMoveTo(vg, x + size - 5, y + size/3)
        nvgLineTo(vg, x + size*2/3, y + size/2)
        nvgStroke(vg)
    end

    if damageLevel >= 2 then
        nvgStrokeWidth(vg, 2)
        nvgBeginPath(vg)
        nvgMoveTo(vg, x + size/4, y + 2)
        nvgLineTo(vg, x + size/3, y + size/4)
        nvgLineTo(vg, x + size/5, y + size/2)
        nvgLineTo(vg, x + size/4, y + size*3/4)
        nvgStroke(vg)

        nvgBeginPath(vg)
        nvgMoveTo(vg, x + size*3/4, y + size - 3)
        nvgLineTo(vg, x + size*2/3, y + size*2/3)
        nvgLineTo(vg, x + size*3/4, y + size/3)
        nvgStroke(vg)

        nvgBeginPath(vg)
        nvgCircle(vg, x + size/4, y + size*3/4, 2)
        nvgCircle(vg, x + size*2/3, y + size/4, 2)
        nvgFillColor(vg, nvgRGBA(darkR, darkG, darkB, 200))
        nvgFill(vg)
    end

    -- 边框
    nvgBeginPath(vg)
    nvgMoveTo(vg, x, y + size)
    nvgLineTo(vg, x, y)
    nvgLineTo(vg, x + size, y)
    nvgStrokeColor(vg, nvgRGBA(lightR + 30, lightG + 25, lightB + 20, 150))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size, y)
    nvgLineTo(vg, x + size, y + size)
    nvgLineTo(vg, x, y + size)
    nvgStrokeColor(vg, nvgRGBA(darkR - 10, darkG - 10, darkB - 10, 200))
    nvgStroke(vg)

    local pulse = math.sin(bgTime * 3 + tileX * 0.5) * 0.5 + 0.5
    M.DrawGlow(vg, x + size/2, y + size/2, 8, 180, 140, 80, 20 * pulse)
end

-- ====================================================================
-- 导弹专用砖块
-- ====================================================================
function M.DrawMissileOnlyTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local bgTime = GetBgTime()

    local baseR, baseG, baseB = 100, 35, 40
    local lightR, lightG, lightB = 140, 55, 60
    local darkR, darkG, darkB = 60, 20, 25
    local warnR, warnG, warnB = 255, 200, 50

    -- 金属底板
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(baseR, baseG, baseB, 255))
    nvgFill(vg)

    -- 斜向条纹
    nvgStrokeColor(vg, nvgRGBA(darkR, darkG, darkB, 180))
    nvgStrokeWidth(vg, 2)
    for i = 0, 4 do
        nvgBeginPath(vg)
        nvgMoveTo(vg, x + i * 8, y)
        nvgLineTo(vg, x, y + i * 8)
        nvgStroke(vg)
        nvgBeginPath(vg)
        nvgMoveTo(vg, x + size, y + i * 8)
        nvgLineTo(vg, x + size - i * 8, y + size)
        nvgStroke(vg)
    end

    -- 中心警告圆
    local cx, cy = x + size/2, y + size/2
    local radius = size * 0.35

    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, radius)
    nvgFillColor(vg, nvgRGBA(warnR, warnG, warnB, 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, radius)
    nvgStrokeColor(vg, nvgRGBA(darkR, darkG, darkB, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 导弹图标
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx, cy - radius * 0.6)
    nvgLineTo(vg, cx - radius * 0.3, cy - radius * 0.1)
    nvgLineTo(vg, cx + radius * 0.3, cy - radius * 0.1)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(darkR, darkG, darkB, 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRect(vg, cx - radius * 0.2, cy - radius * 0.1, radius * 0.4, radius * 0.5)
    nvgFillColor(vg, nvgRGBA(darkR, darkG, darkB, 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, cx - radius * 0.4, cy + radius * 0.6)
    nvgLineTo(vg, cx - radius * 0.2, cy + radius * 0.4)
    nvgLineTo(vg, cx + radius * 0.2, cy + radius * 0.4)
    nvgLineTo(vg, cx + radius * 0.4, cy + radius * 0.6)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(darkR, darkG, darkB, 255))
    nvgFill(vg)

    -- 铆钉
    local rivetR = 3
    local rivetOffset = 5
    local rivetPositions = {
        {x + rivetOffset, y + rivetOffset},
        {x + size - rivetOffset, y + rivetOffset},
        {x + rivetOffset, y + size - rivetOffset},
        {x + size - rivetOffset, y + size - rivetOffset},
    }
    for _, pos in ipairs(rivetPositions) do
        nvgBeginPath(vg)
        nvgCircle(vg, pos[1], pos[2], rivetR)
        nvgFillColor(vg, nvgRGBA(lightR + 40, lightG + 30, lightB + 30, 255))
        nvgFill(vg)
        nvgBeginPath(vg)
        nvgCircle(vg, pos[1], pos[2], rivetR)
        nvgStrokeColor(vg, nvgRGBA(darkR, darkG, darkB, 255))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end

    -- 高光边
    nvgBeginPath(vg)
    nvgMoveTo(vg, x, y + size)
    nvgLineTo(vg, x, y)
    nvgLineTo(vg, x + size, y)
    nvgStrokeColor(vg, nvgRGBA(lightR + 20, lightG + 15, lightB + 15, 150))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 脉冲效果
    local pulse = math.sin(bgTime * 5 + tileX) * 0.5 + 0.5
    M.DrawGlow(vg, cx, cy, radius + 5, warnR, warnG * 0.7, 0, 40 * pulse)
    M.DrawGlow(vg, x + size/2, y + size/2, size * 0.6, 255, 60, 60, 25 + 15 * pulse)
end

-- ====================================================================
-- 秘密通道瓦片
-- ====================================================================
function M.DrawSecretPassageTile(vg, x, y, size, tileX, tileY)
    local bgTime = GetBgTime()

    -- 深黑色背景
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(5, 8, 12, 255))
    nvgFill(vg)

    -- 边缘框架
    local frameWidth = 3
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, frameWidth)
    nvgRect(vg, x, y + size - frameWidth, size, frameWidth)
    nvgRect(vg, x, y, frameWidth, size)
    nvgRect(vg, x + size - frameWidth, y, frameWidth, size)
    nvgFillColor(vg, nvgRGBA(60, 70, 80, 255))
    nvgFill(vg)

    -- 内部光效
    local pulse = math.sin(bgTime * 2 + tileX * 0.5) * 0.5 + 0.5
    local cx, cy = x + size/2, y + size/2

    local gradient = nvgRadialGradient(vg, cx, cy, 0, size * 0.5,
        nvgRGBA(30, 60, 100, 80 + 40 * pulse),
        nvgRGBA(5, 8, 12, 0))
    nvgBeginPath(vg)
    nvgRect(vg, x + frameWidth, y + frameWidth, size - frameWidth * 2, size - frameWidth * 2)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 箭头提示
    if StateRef and StateRef.secretExitRevealed then
        local arrowPulse = (math.sin(bgTime * 4) * 0.5 + 0.5)
        local alpha = math.floor(100 + 100 * arrowPulse)

        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - 6, cy - 5)
        nvgLineTo(vg, cx + 4, cy)
        nvgLineTo(vg, cx - 6, cy + 5)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(100, 180, 255, alpha))
        nvgFill(vg)
    end
end

-- ====================================================================
-- 揭示后的可破坏瓦片
-- ====================================================================
function M.DrawRevealedBreakableTile(vg, x, y, size, tileX, tileY)
    math.randomseed(tileX * 1000 + tileY)
    local bgTime = GetBgTime()

    local baseR, baseG, baseB = 90, 30, 35
    local lightR, lightG, lightB = 130, 50, 55
    local darkR, darkG, darkB = 50, 15, 20
    local crackR, crackG, crackB = 20, 5, 5

    -- 主体
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(baseR, baseG, baseB, 255))
    nvgFill(vg)

    -- 内嵌面板
    nvgBeginPath(vg)
    nvgRect(vg, x + 2, y + 2, size - 4, size - 4)
    nvgFillColor(vg, nvgRGBA(baseR + 15, baseG + 10, baseB + 10, 255))
    nvgFill(vg)

    -- 裂纹
    nvgStrokeColor(vg, nvgRGBA(crackR, crackG, crackB, 255))
    nvgStrokeWidth(vg, 2)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + 3, y + 5)
    nvgLineTo(vg, x + size * 0.3, y + size * 0.35)
    nvgLineTo(vg, x + size * 0.5, y + size * 0.5)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size - 4, y + size - 6)
    nvgLineTo(vg, x + size * 0.65, y + size * 0.6)
    nvgLineTo(vg, x + size * 0.5, y + size * 0.5)
    nvgStroke(vg)

    nvgStrokeWidth(vg, 1.5)
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size * 0.3, y + size * 0.35)
    nvgLineTo(vg, x + size * 0.2, y + size * 0.55)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size * 0.5, y + size * 0.5)
    nvgLineTo(vg, x + size * 0.7, y + size * 0.35)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size * 0.5, y + size * 0.5)
    nvgLineTo(vg, x + size * 0.35, y + size * 0.75)
    nvgStroke(vg)

    -- 导弹小图标
    local iconX = x + size - 10
    local iconY = y + 8

    nvgBeginPath(vg)
    nvgMoveTo(vg, iconX, iconY - 3)
    nvgLineTo(vg, iconX - 3, iconY + 1)
    nvgLineTo(vg, iconX + 3, iconY + 1)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(255, 200, 50, 200))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRect(vg, iconX - 2, iconY + 1, 4, 5)
    nvgFillColor(vg, nvgRGBA(255, 200, 50, 200))
    nvgFill(vg)

    -- 边框
    nvgBeginPath(vg)
    nvgMoveTo(vg, x, y + size)
    nvgLineTo(vg, x, y)
    nvgLineTo(vg, x + size, y)
    nvgStrokeColor(vg, nvgRGBA(lightR, lightG, lightB, 150))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size, y)
    nvgLineTo(vg, x + size, y + size)
    nvgLineTo(vg, x, y + size)
    nvgStrokeColor(vg, nvgRGBA(darkR, darkG, darkB, 200))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 脉冲光效
    local pulse = math.sin(bgTime * 6 + tileX) * 0.5 + 0.5
    M.DrawGlow(vg, x + size/2, y + size/2, size * 0.5, 255, 80, 80, 30 + 30 * pulse)
end

-- ====================================================================
-- Bio Lab 太空植物园主题瓦片
-- ====================================================================

-- 当前瓦片风格（由外部设置）
local currentTileStyle = "default"

function M.SetTileStyle(style)
    currentTileStyle = style or "default"
end

function M.GetTileStyle()
    return currentTileStyle
end

-- Bio Lab 石砖瓦片（明亮科技面板）
function M.DrawBioLabStoneTile(vg, x, y, size, tileX, tileY)
    -- 明亮青白色面板（高对比度）
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(60, 90, 100, 255))
    nvgFill(vg)

    -- 内面板
    nvgBeginPath(vg)
    nvgRect(vg, x + 2, y + 2, size - 4, size - 4)
    nvgFillColor(vg, nvgRGBA(80, 115, 125, 255))
    nvgFill(vg)

    -- 明亮边缘
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgStrokeColor(vg, nvgRGBA(120, 170, 180, 220))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
end

-- Bio Lab 金属瓦片（银白面板）
function M.DrawBioLabMetalTile(vg, x, y, size, tileX, tileY)
    -- 银白色金属面板
    local gradient = nvgLinearGradient(vg, x, y, x, y + size,
        nvgRGBA(100, 120, 130, 255),
        nvgRGBA(70, 90, 100, 255))
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 明亮边框
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgStrokeColor(vg, nvgRGBA(150, 180, 200, 230))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 中心线条装饰
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + size * 0.3, y + size * 0.5)
    nvgLineTo(vg, x + size * 0.7, y + size * 0.5)
    nvgStrokeColor(vg, nvgRGBA(140, 200, 220, 100))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)
end

-- Bio Lab 有机瓦片（绿色生物面板）
function M.DrawBioLabOrganicTile(vg, x, y, size, tileX, tileY)
    -- 深绿色面板
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(40, 80, 55, 255))
    nvgFill(vg)

    -- 内面板
    nvgBeginPath(vg)
    nvgRect(vg, x + 2, y + 2, size - 4, size - 4)
    nvgFillColor(vg, nvgRGBA(55, 100, 70, 255))
    nvgFill(vg)

    -- 亮绿色边框
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgStrokeColor(vg, nvgRGBA(100, 200, 130, 200))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
end

-- Bio Lab 可破坏瓦片（玻璃容器）
function M.DrawBioLabBreakableTile(vg, x, y, size, tileX, tileY)
    local health = GetTileHealth(tileX, tileY)

    -- 半透明玻璃容器
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 1, y + 1, size - 2, size - 2, 3)
    nvgFillColor(vg, nvgRGBA(70, 130, 110, 200))
    nvgFill(vg)

    -- 明亮边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 1, y + 1, size - 2, size - 2, 3)
    nvgStrokeColor(vg, nvgRGBA(130, 220, 180, 230))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 损坏裂痕
    if health < 3 then
        nvgStrokeColor(vg, nvgRGBA(220, 255, 240, 180))
        nvgStrokeWidth(vg, 1)
        nvgBeginPath(vg)
        nvgMoveTo(vg, x + size * 0.3, y + size * 0.2)
        nvgLineTo(vg, x + size * 0.5, y + size * 0.5)
        nvgLineTo(vg, x + size * 0.7, y + size * 0.4)
        nvgStroke(vg)
    end
end

-- Bio Lab 冰块瓦片
function M.DrawBioLabIceTile(vg, x, y, size, tileX, tileY)
    local gradient = nvgLinearGradient(vg, x, y, x + size, y + size,
        nvgRGBA(120, 200, 230, 230),
        nvgRGBA(80, 160, 200, 240))
    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgStrokeColor(vg, nvgRGBA(160, 220, 245, 220))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
end

-- Bio Lab 熔岩瓦片（反应炉）
function M.DrawBioLabLavaTile(vg, x, y, size, tileX, tileY)
    local bgTime = GetBgTime()
    local pulse = math.sin(bgTime * 2 + tileX * 0.3) * 0.3 + 0.7

    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgFillColor(vg, nvgRGBA(60, 30, 20, 255))
    nvgFill(vg)

    -- 发光核心
    local glow = nvgRadialGradient(vg, x + size/2, y + size/2, 0, size * 0.5,
        nvgRGBA(255, 160, 60, math.floor(180 * pulse)),
        nvgRGBA(180, 60, 20, math.floor(100 * pulse)))
    nvgBeginPath(vg)
    nvgRect(vg, x + 2, y + 2, size - 4, size - 4)
    nvgFillPaint(vg, glow)
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRect(vg, x, y, size, size)
    nvgStrokeColor(vg, nvgRGBA(200, 100, 50, 200))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
end

-- 根据当前风格选择瓦片渲染函数
function M.DrawStyledStoneTile(vg, x, y, size, tileX, tileY)
    if currentTileStyle == "bio_lab" then
        M.DrawBioLabStoneTile(vg, x, y, size, tileX, tileY)
    else
        M.DrawStoneBrickTile(vg, x, y, size, tileX, tileY)
    end
end

function M.DrawStyledMetalTile(vg, x, y, size, tileX, tileY)
    if currentTileStyle == "bio_lab" then
        M.DrawBioLabMetalTile(vg, x, y, size, tileX, tileY)
    else
        M.DrawMetalPlateTile(vg, x, y, size, tileX, tileY)
    end
end

function M.DrawStyledOrganicTile(vg, x, y, size, tileX, tileY)
    if currentTileStyle == "bio_lab" then
        M.DrawBioLabOrganicTile(vg, x, y, size, tileX, tileY)
    else
        M.DrawOrganicTile(vg, x, y, size, tileX, tileY)
    end
end

function M.DrawStyledBreakableTile(vg, x, y, size, tileX, tileY)
    if currentTileStyle == "bio_lab" then
        M.DrawBioLabBreakableTile(vg, x, y, size, tileX, tileY)
    else
        M.DrawBreakableTile(vg, x, y, size, tileX, tileY)
    end
end

function M.DrawStyledIceTile(vg, x, y, size, tileX, tileY)
    if currentTileStyle == "bio_lab" then
        M.DrawBioLabIceTile(vg, x, y, size, tileX, tileY)
    else
        M.DrawIceTile(vg, x, y, size, tileX, tileY)
    end
end

function M.DrawStyledLavaTile(vg, x, y, size, tileX, tileY)
    if currentTileStyle == "bio_lab" then
        M.DrawBioLabLavaTile(vg, x, y, size, tileX, tileY)
    else
        M.DrawLavaTile(vg, x, y, size, tileX, tileY)
    end
end

return M
