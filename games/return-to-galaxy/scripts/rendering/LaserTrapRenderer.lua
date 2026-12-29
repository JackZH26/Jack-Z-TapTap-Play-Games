--[[
    LaserTrapRenderer.lua - 激光陷阱NanoVG渲染模块
    移植自StageBossRenderer的4层激光渲染效果
    支持: 发射器装置 + 预警虚线 + 4层激光束(光晕/主束/白芯/电弧)
]]

local Config = require("scripts.game.Config")
local TILE_SIZE = Config.TILE_SIZE

local M = {}

-- 激光颜色 (红色系)
local LASER_R, LASER_G, LASER_B = 255, 60, 40
-- 发射器金属色
local METAL_R, METAL_G, METAL_B = 120, 130, 150

-- ====================================================================
-- 辅助函数
-- ====================================================================

--- 径向光晕
local function drawGlow(vg, x, y, radius, r, g, b, alpha)
    local gradient = nvgRadialGradient(vg, x, y, 0, radius,
        nvgRGBA(r, g, b, alpha),
        nvgRGBA(r, g, b, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, radius)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)
end

-- ====================================================================
-- 绘制发射器装置
-- ====================================================================
local function drawEmitter(vg, sx, sy, trap, t)
    local size = 26
    local half = size / 2

    -- 呼吸灯脉冲（所有状态通用，但幅度随状态变化）
    local breathSpeed = 3.0
    local breathAmp = 0.12
    if trap.state == "warning" then
        breathSpeed = 8.0
        breathAmp = 0.3
    elseif trap.state == "firing" then
        breathSpeed = 12.0
        breathAmp = 0.2
    end
    local breath = 1.0 + math.sin(t * breathSpeed) * breathAmp

    -- 外层呼吸光晕（先画，在底座后面）
    local glowR = size * breath
    if trap.state == "warning" then
        drawGlow(vg, sx, sy, glowR * 1.2, LASER_R, LASER_G, LASER_B, math.floor(60 * breath))
    elseif trap.state == "firing" or trap.state == "cooldown" then
        drawGlow(vg, sx, sy, glowR * 1.5, LASER_R, LASER_G, LASER_B, math.floor(80 * breath))
    else
        drawGlow(vg, sx, sy, glowR * 0.7, LASER_R, LASER_G, LASER_B, math.floor(20 * breath))
    end

    -- 金属底座（渐变质感）
    local baseGrad = nvgLinearGradient(vg, sx - half, sy - half, sx + half, sy + half,
        nvgRGBA(150, 160, 175, 240),
        nvgRGBA(90, 95, 110, 240))
    nvgBeginPath(vg)
    nvgRoundedRect(vg, sx - half, sy - half, size, size, 4)
    nvgFillPaint(vg, baseGrad)
    nvgFill(vg)

    -- 内嵌凹槽（深色内框）
    local inset = 3
    nvgBeginPath(vg)
    nvgRoundedRect(vg, sx - half + inset, sy - half + inset, size - inset * 2, size - inset * 2, 2)
    nvgFillColor(vg, nvgRGBA(40, 45, 55, 200))
    nvgFill(vg)

    -- 边框高光
    nvgBeginPath(vg)
    nvgRoundedRect(vg, sx - half, sy - half, size, size, 4)
    nvgStrokeColor(vg, nvgRGBA(180, 190, 200, 120))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- 发射口（矩形槽口，指向发射方向）
    local slotW = 6
    local slotH = 10
    local slotX
    if trap.dir == "left" then
        slotX = sx - half - 1
    else
        slotX = sx + half - slotW + 1
    end
    nvgBeginPath(vg)
    nvgRoundedRect(vg, slotX, sy - slotH / 2, slotW, slotH, 1)
    nvgFillColor(vg, nvgRGBA(30, 30, 35, 230))
    nvgFill(vg)

    -- 发射口内发光（根据状态）
    if trap.state == "firing" or trap.state == "cooldown" then
        local slotGlow = nvgLinearGradient(vg, slotX, sy - slotH / 2, slotX + slotW, sy + slotH / 2,
            nvgRGBA(LASER_R, LASER_G, LASER_B, 200),
            nvgRGBA(255, 200, 150, 180))
        nvgBeginPath(vg)
        nvgRoundedRect(vg, slotX + 1, sy - slotH / 2 + 1, slotW - 2, slotH - 2, 1)
        nvgFillPaint(vg, slotGlow)
        nvgFill(vg)
    elseif trap.state == "warning" then
        local flashAlpha = math.floor(80 + 120 * (0.5 + 0.5 * math.sin(t * 18)))
        nvgBeginPath(vg)
        nvgRoundedRect(vg, slotX + 1, sy - slotH / 2 + 1, slotW - 2, slotH - 2, 1)
        nvgFillColor(vg, nvgRGBA(LASER_R, LASER_G, LASER_B, flashAlpha))
        nvgFill(vg)
    end

    -- 中心状态指示灯（圆形LED）
    local ledR = 4
    if trap.state == "idle" then
        -- 暗红呼吸
        local idleAlpha = math.floor(80 + 70 * (0.5 + 0.5 * math.sin(t * breathSpeed)))
        nvgBeginPath(vg)
        nvgCircle(vg, sx, sy, ledR)
        nvgFillColor(vg, nvgRGBA(120, 30, 15, idleAlpha))
        nvgFill(vg)

    elseif trap.state == "warning" then
        -- 急速闪烁红光
        local flash = 0.5 + 0.5 * math.sin(t * 18)
        local alpha = math.floor(120 + 135 * flash)
        nvgBeginPath(vg)
        nvgCircle(vg, sx, sy, ledR + 1)
        nvgFillColor(vg, nvgRGBA(255, 40, 20, alpha))
        nvgFill(vg)
        drawGlow(vg, sx, sy, 18 * flash, 255, 40, 20, math.floor(100 * flash))

    elseif trap.state == "firing" or trap.state == "cooldown" then
        -- 亮红常亮 + 光晕
        nvgBeginPath(vg)
        nvgCircle(vg, sx, sy, ledR + 1)
        nvgFillColor(vg, nvgRGBA(255, 100, 50, 255))
        nvgFill(vg)
        drawGlow(vg, sx, sy, 20, 255, 80, 40, 150)
    end

    -- 四角装饰铆钉
    local rivetR = 2
    local rivetOffset = half - 4
    for _, offset in ipairs({{-1,-1},{1,-1},{-1,1},{1,1}}) do
        nvgBeginPath(vg)
        nvgCircle(vg, sx + offset[1] * rivetOffset, sy + offset[2] * rivetOffset, rivetR)
        nvgFillColor(vg, nvgRGBA(170, 180, 195, 180))
        nvgFill(vg)
    end
end

-- ====================================================================
-- 绘制预警虚线
-- ====================================================================
local function drawWarningLine(vg, sx, sy, trap, t)
    local range = trap.actualRange
    if range <= 0 then return end

    local flash = 0.5 + 0.5 * math.sin(t * 14)
    local alpha = math.floor(40 + 60 * flash)
    local dashLen = 8
    local gapLen = 12

    -- 虚线方向
    local dirSign = trap.dir == "left" and -1 or 1
    local startX = sx
    local pos = 0

    while pos < range do
        local segEnd = math.min(pos + dashLen, range)
        local x1 = startX + dirSign * pos
        local x2 = startX + dirSign * segEnd

        nvgBeginPath(vg)
        nvgMoveTo(vg, x1, sy)
        nvgLineTo(vg, x2, sy)
        nvgStrokeColor(vg, nvgRGBA(LASER_R, LASER_G, LASER_B, alpha))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)

        pos = pos + dashLen + gapLen
    end
end

-- ====================================================================
-- 绘制激光束 (4层: 外层光晕 → 主光束 → 白芯 → 电弧)
-- ====================================================================
local function drawLaserBeam(vg, sx, sy, trap, t)
    local progress = trap.laserProgress or 0
    if progress <= 0 then return end

    local laserLen = trap.actualRange * progress
    if laserLen <= 0 then return end

    local laserW = 20
    -- 宽度脉冲
    local widthPulse = 1.0 + math.sin(t * 20) * 0.1
    local curW = laserW * widthPulse

    -- cooldown阶段闪烁衰减
    local laserAlpha = 255
    if trap.state == "cooldown" then
        local ratio = (trap.timer or 0) / 0.3
        laserAlpha = math.floor(255 * ratio * (0.5 + 0.5 * math.sin(t * 30)))
        laserAlpha = math.max(0, math.min(255, laserAlpha))
    end

    -- 激光矩形坐标
    local lx, rx
    if trap.dir == "left" then
        lx = sx - laserLen
        rx = sx
    else
        lx = sx
        rx = sx + laserLen
    end
    local beamW = rx - lx

    -- 1. 外层光晕带 (最宽, alpha 25%)
    local outerW = curW * 2.5
    local outerGrad
    if trap.dir == "left" then
        outerGrad = nvgLinearGradient(vg, lx, sy, rx, sy,
            nvgRGBA(LASER_R, LASER_G, LASER_B, 0),
            nvgRGBA(LASER_R, LASER_G, LASER_B, math.floor(laserAlpha * 0.25)))
    else
        outerGrad = nvgLinearGradient(vg, lx, sy, rx, sy,
            nvgRGBA(LASER_R, LASER_G, LASER_B, math.floor(laserAlpha * 0.25)),
            nvgRGBA(LASER_R, LASER_G, LASER_B, 0))
    end
    nvgBeginPath(vg)
    nvgRect(vg, lx, sy - outerW / 2, beamW, outerW)
    nvgFillPaint(vg, outerGrad)
    nvgFill(vg)

    -- 2. 主光束 (核心, 渐变)
    local mainGrad
    if trap.dir == "left" then
        mainGrad = nvgLinearGradient(vg, lx, sy, rx, sy,
            nvgRGBA(LASER_R, LASER_G, LASER_B, 0),
            nvgRGBA(LASER_R, LASER_G, LASER_B, laserAlpha))
    else
        mainGrad = nvgLinearGradient(vg, lx, sy, rx, sy,
            nvgRGBA(LASER_R, LASER_G, LASER_B, laserAlpha),
            nvgRGBA(LASER_R, LASER_G, LASER_B, 0))
    end
    nvgBeginPath(vg)
    nvgRect(vg, lx, sy - curW / 2, beamW, curW)
    nvgFillPaint(vg, mainGrad)
    nvgFill(vg)

    -- 3. 内芯白线 (高亮, 8px)
    local coreH = 8
    local coreLen = beamW * 0.85
    local coreX = trap.dir == "left" and (rx - coreLen) or lx
    nvgBeginPath(vg)
    nvgRect(vg, coreX, sy - coreH / 2, coreLen, coreH)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, math.floor(laserAlpha * 0.7)))
    nvgFill(vg)

    -- 4. 边缘电弧 (锯齿光点)
    for i = 1, 8 do
        local ratio = i / 9
        local ax = lx + beamW * ratio
        local jitter = math.sin(t * 25 + i * 3.7) * (curW * 0.6)
        nvgBeginPath(vg)
        nvgCircle(vg, ax, sy + jitter, 3.5)
        nvgFillColor(vg, nvgRGBA(
            math.min(255, LASER_R + 80),
            math.min(255, LASER_G + 80),
            math.min(255, LASER_B + 80),
            math.floor(laserAlpha * 0.5)))
        nvgFill(vg)
    end

    -- 沿激光均匀分布光晕
    for i = 1, 2 do
        local gx = lx + beamW * (i / 3)
        drawGlow(vg, gx, sy, curW * 1.5,
            LASER_R, LASER_G, LASER_B, math.floor(laserAlpha * 0.25))
    end

    -- 发射点闪光
    drawGlow(vg, sx, sy, 16, 255, 255, 255, math.floor(laserAlpha * 0.8))
    drawGlow(vg, sx, sy, 8, 255, 255, 255, laserAlpha)
end

-- ====================================================================
-- 公开接口
-- ====================================================================

--- 绘制所有激光陷阱
---@param vg userdata NanoVG上下文
---@param traps table LaserTrap.traps
---@param cameraX number
---@param cameraY number
---@param screenW number 屏幕宽度
---@param screenH number 屏幕高度
function M.Draw(vg, traps, cameraX, cameraY, screenW, screenH)
    if not traps or #traps == 0 then return end

    local t = os.clock()

    for _, trap in ipairs(traps) do
        -- 世界坐标 → 屏幕坐标
        local sx = math.floor(trap.pixelX - cameraX + 0.5)
        local sy = math.floor(trap.pixelY - cameraY + 0.5)

        -- 视口裁剪（含激光射程的扩展范围）
        local margin = trap.actualRange + 32
        if sx < -margin or sx > screenW + margin or
           sy < -64 or sy > screenH + 64 then
            goto continue
        end

        -- 1. 发射器 (所有状态)
        drawEmitter(vg, sx, sy, trap, t)

        -- 2. 预警虚线 (warning状态)
        if trap.state == "warning" then
            drawWarningLine(vg, sx, sy, trap, t)
        end

        -- 3. 激光束 (firing/cooldown状态)
        if trap.state == "firing" or trap.state == "cooldown" then
            drawLaserBeam(vg, sx, sy, trap, t)
        end

        ::continue::
    end
end

return M
