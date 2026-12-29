--[[
    StageBossRenderer.lua - 关底BOSS渲染模块
    10个独特BOSS外形，体型大、细节丰富、高光立体
]]

local M = {}

-- 依赖注入
local DrawGlow, getPlayer = nil, nil

function M.Init(params)
    DrawGlow = params.DrawGlow
    getPlayer = params.getPlayer
end

-- ====================================================================
-- 辅助函数
-- ====================================================================

-- 高光球（3D立体效果）
local function DrawHighlight(vg, x, y, size, alpha)
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, size)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, alpha or 180))
    nvgFill(vg)
end

-- 暗影底部（3D立体效果）
local function DrawShadow(vg, cx, cy, w, h)
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, cy + h / 2 + 4, w * 0.4, 6)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 60))
    nvgFill(vg)
end

-- 眼睛（追踪玩家）
local function DrawTrackingEye(vg, ex, ey, size, pupilColor, enemy)
    local eyeAngle = 0
    if getPlayer() and getPlayer().x and getPlayer().y then
        eyeAngle = math.atan2(getPlayer().y - enemy.y, getPlayer().x - enemy.x)
    end
    -- 眼白
    nvgBeginPath(vg)
    nvgCircle(vg, ex, ey, size)
    nvgFillColor(vg, nvgRGBA(255, 245, 230, 255))
    nvgFill(vg)
    -- 瞳孔
    local pd = size * 0.3
    local px = ex + math.cos(eyeAngle) * pd
    local py = ey + math.sin(eyeAngle) * pd
    nvgBeginPath(vg)
    nvgCircle(vg, px, py, size * 0.55)
    nvgFillColor(vg, nvgRGBA(pupilColor[1], pupilColor[2], pupilColor[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, px, py, size * 0.25)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 255))
    nvgFill(vg)
    -- 高光
    DrawHighlight(vg, ex - size * 0.25, ey - size * 0.25, size * 0.18, 220)
end

-- ====================================================================
-- 10个BOSS渲染函数
-- ====================================================================

-- Boss 1: 感染训练机器人 - 方形机体、红色感染纹路、天线、履带
local function DrawBoss1(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    -- 履带
    for i = -1, 1, 2 do
        local tx = cx + i * w * 0.35
        nvgBeginPath(vg)
        nvgRoundedRect(vg, tx - 8, cy + h * 0.2, 16, h * 0.35, 4)
        nvgFillColor(vg, nvgRGBA(60, 60, 70, 255))
        nvgFill(vg)
        -- 履带纹
        for j = 0, 3 do
            local ly = cy + h * 0.22 + j * 8 + (t * 30) % 8
            nvgBeginPath(vg)
            nvgRect(vg, tx - 7, ly, 14, 2)
            nvgFillColor(vg, nvgRGBA(40, 40, 50, 200))
            nvgFill(vg)
        end
    end

    -- 主体（方形机体）
    local bodyGrad = nvgLinearGradient(vg, cx, y, cx, y + h,
        nvgRGBA(120, 130, 140, 255), nvgRGBA(70, 75, 85, 255))
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 8, y + 6, w - 16, h * 0.65, 6)
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- 感染纹路
    for i = 1, 4 do
        local veinX = x + 12 + i * (w - 24) / 5
        local veinWave = math.sin(t * 3 + i * 1.5) * 3
        nvgBeginPath(vg)
        nvgMoveTo(vg, veinX, y + 10)
        nvgQuadTo(vg, veinX + veinWave, y + h * 0.35, veinX - veinWave, y + h * 0.6)
        nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 180 + math.sin(t * 5 + i) * 40))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    -- 天线
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx, y + 6)
    nvgLineTo(vg, cx + math.sin(t * 4) * 5, y - 14)
    nvgStrokeColor(vg, nvgRGBA(100, 100, 110, 255))
    nvgStrokeWidth(vg, 3)
    nvgStroke(vg)
    DrawGlow(vg, cx + math.sin(t * 4) * 5, y - 14, 8, c[1], c[2], c[3], 200)
    nvgBeginPath(vg)
    nvgCircle(vg, cx + math.sin(t * 4) * 5, y - 14, 4)
    nvgFillColor(vg, nvgRGBA(255, 80, 60, 255))
    nvgFill(vg)

    -- 眼睛（扫描器）
    DrawTrackingEye(vg, cx, cy - h * 0.05, 8, {c[1], 30, 30}, enemy)

    -- 高光
    DrawHighlight(vg, cx - w * 0.2, y + 12, 4, 160)
    DrawHighlight(vg, cx + w * 0.15, y + 16, 3, 140)
end

-- Boss 2: 走廊巡逻者 - 军事机器人、炮台头、装甲体、扫描眼
local function DrawBoss2(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    -- 底座
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 6, cy + h * 0.15, w - 12, h * 0.4, 4)
    local baseGrad = nvgLinearGradient(vg, cx, cy, cx, cy + h * 0.5,
        nvgRGBA(80, 100, 130, 255), nvgRGBA(40, 60, 90, 255))
    nvgFillPaint(vg, baseGrad)
    nvgFill(vg)

    -- 装甲板
    for i = 0, 2 do
        local px = x + 10 + i * (w - 20) / 3
        nvgBeginPath(vg)
        nvgRect(vg, px, cy + h * 0.18, (w - 20) / 3 - 2, h * 0.12)
        nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 100))
        nvgFill(vg)
    end

    -- 炮台头（圆形旋转）
    nvgSave(vg)
    nvgTranslate(vg, cx, cy - h * 0.05)
    local turretAngle = 0
    if getPlayer() and getPlayer().x then
        turretAngle = math.atan2((getPlayer().y or 0) - enemy.y, (getPlayer().x or 0) - enemy.x)
    end

    -- 头部
    nvgBeginPath(vg)
    nvgCircle(vg, 0, 0, w * 0.25)
    local headGrad = nvgRadialGradient(vg, -4, -4, 0, w * 0.25,
        nvgRGBA(100, 140, 180, 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, headGrad)
    nvgFill(vg)

    -- 炮管
    nvgRotate(vg, turretAngle)
    nvgBeginPath(vg)
    nvgRect(vg, w * 0.15, -4, w * 0.2, 8)
    nvgFillColor(vg, nvgRGBA(60, 80, 100, 255))
    nvgFill(vg)
    nvgRestore(vg)

    -- 扫描线
    local scanX = cx - w * 0.15 + math.sin(t * 3) * w * 0.3
    nvgBeginPath(vg)
    nvgRect(vg, scanX, cy - h * 0.18, 2, h * 0.15)
    nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 200))
    nvgFill(vg)

    -- 护盾效果
    if enemy.shieldActive then
        DrawGlow(vg, cx, cy, w * 0.6, ac[1], ac[2], ac[3], 150)
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, w * 0.45)
        nvgStrokeColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 180))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    -- 高光
    DrawHighlight(vg, cx - w * 0.1, cy - h * 0.18, 4, 180)
end

-- Boss 3: 堆叠巨蟹 - 宽体蟹壳、大钳、眼柄
local function DrawBoss3(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    -- 阴影
    DrawShadow(vg, cx, cy, w, h)

    -- 腿（4对）
    for i = 1, 4 do
        for side = -1, 1, 2 do
            local legX = cx + side * (w * 0.15 + i * w * 0.08)
            local legWave = math.sin(t * 4 + i * 0.8 + side) * 3
            nvgBeginPath(vg)
            nvgMoveTo(vg, legX, cy + h * 0.2)
            nvgLineTo(vg, legX + side * 8 + legWave, cy + h * 0.5)
            nvgStrokeColor(vg, nvgRGBA(c[1] - 20, c[2] - 20, c[3] - 20, 255))
            nvgStrokeWidth(vg, 4)
            nvgStroke(vg)
        end
    end

    -- 蟹壳（宽椭圆）
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, cy - h * 0.05, w * 0.42, h * 0.35)
    local shellGrad = nvgRadialGradient(vg, cx - 5, cy - h * 0.15, 0, w * 0.45,
        nvgRGBA(ac[1], ac[2], ac[3], 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, shellGrad)
    nvgFill(vg)

    -- 壳纹
    for i = 1, 3 do
        nvgBeginPath(vg)
        nvgArc(vg, cx, cy - h * 0.05, w * 0.2 + i * 6, -math.pi * 0.7, -math.pi * 0.3, NVG_CW)
        nvgStrokeColor(vg, nvgRGBA(c[1] + 30, c[2] + 30, c[3] + 20, 120))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)
    end

    -- 钳子（左右）
    for side = -1, 1, 2 do
        local clawX = cx + side * w * 0.45
        local clawY = cy - h * 0.05
        local clawOpen = math.sin(t * 3 + side) * 5

        -- 钳臂
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx + side * w * 0.35, clawY)
        nvgLineTo(vg, clawX, clawY)
        nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
        nvgStrokeWidth(vg, 6)
        nvgStroke(vg)

        -- 钳夹
        nvgBeginPath(vg)
        nvgMoveTo(vg, clawX, clawY - 6 - clawOpen)
        nvgLineTo(vg, clawX + side * 10, clawY)
        nvgLineTo(vg, clawX, clawY + 6 + clawOpen)
        nvgStrokeColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 255))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)
    end

    -- 眼柄
    for side = -1, 1, 2 do
        local stalkX = cx + side * w * 0.12
        local stalkY = cy - h * 0.35
        nvgBeginPath(vg)
        nvgMoveTo(vg, stalkX, cy - h * 0.15)
        nvgLineTo(vg, stalkX + side * 3, stalkY)
        nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)
        DrawTrackingEye(vg, stalkX + side * 3, stalkY, 5, {c[1] + 40, c[2], c[3]}, enemy)
    end

    -- 高光
    DrawHighlight(vg, cx - 8, cy - h * 0.2, 5, 150)
end

-- Boss 4: 警灯怪 - 红蓝双色警灯，旋转闪烁 + 激光束
local function DrawBoss4(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    local rotSpeed = 4.0
    local rotAngle = t * rotSpeed
    local rotPhase = math.sin(rotAngle)

    local RED = {220, 40, 40}
    local BLUE = {40, 80, 220}

    -- 是否正在发射激光（用于全身危险状态增强）
    local isLasing = enemy.sirenLaserActive

    -- ========== 地面阴影 ==========
    DrawShadow(vg, cx, cy, w, h)

    -- ========== 危险脉冲环（激光蓄力/发射时显示） ==========
    if isLasing then
        local ringPulse = math.sin(t * 12) * 0.4 + 0.6
        DrawGlow(vg, cx, cy, w * 1.2 * ringPulse, 255, 60, 60, math.floor(50 * ringPulse))
        DrawGlow(vg, cx, cy, w * 0.9 * ringPulse, 60, 60, 255, math.floor(40 * ringPulse))
    end

    -- ========== 底座（重型装甲机体） ==========
    -- 底座主体 —— 梯形装甲感
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx - w * 0.35, cy + h * 0.5)
    nvgLineTo(vg, cx + w * 0.35, cy + h * 0.5)
    nvgLineTo(vg, cx + w * 0.28, cy + h * 0.15)
    nvgLineTo(vg, cx - w * 0.28, cy + h * 0.15)
    nvgClosePath(vg)
    local baseGrad = nvgLinearGradient(vg, cx, cy + h * 0.15, cx, cy + h * 0.5,
        nvgRGBA(95, 100, 110, 255), nvgRGBA(45, 48, 55, 255))
    nvgFillPaint(vg, baseGrad)
    nvgFill(vg)

    -- 底座装甲轮廓
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx - w * 0.35, cy + h * 0.5)
    nvgLineTo(vg, cx + w * 0.35, cy + h * 0.5)
    nvgLineTo(vg, cx + w * 0.28, cy + h * 0.15)
    nvgLineTo(vg, cx - w * 0.28, cy + h * 0.15)
    nvgClosePath(vg)
    nvgStrokeColor(vg, nvgRGBA(130, 135, 145, 180))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- 装甲刻线纹理（水平线 + 对角加固线）
    for i = 0, 3 do
        local lineY = cy + h * 0.2 + i * 6
        local inset = w * 0.25 - i * 1.5
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - inset, lineY)
        nvgLineTo(vg, cx + inset, lineY)
        nvgStrokeColor(vg, nvgRGBA(65, 68, 75, 180))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end
    -- V形装甲加固线
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx - w * 0.2, cy + h * 0.45)
    nvgLineTo(vg, cx, cy + h * 0.28)
    nvgLineTo(vg, cx + w * 0.2, cy + h * 0.45)
    nvgStrokeColor(vg, nvgRGBA(75, 78, 85, 200))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- 底座两侧红蓝警告灯带（小灯珠阵列）
    for side = -1, 1, 2 do
        for i = 0, 2 do
            local lx = cx + side * (w * 0.2 + i * 4)
            local ly = cy + h * 0.44
            local ledColor = side < 0 and RED or BLUE
            local ledPulse = math.sin(t * 8 + i * 1.2) * 0.5 + 0.5
            nvgBeginPath(vg)
            nvgCircle(vg, lx, ly, 2)
            nvgFillColor(vg, nvgRGBA(ledColor[1], ledColor[2], ledColor[3], math.floor(120 + 135 * ledPulse)))
            nvgFill(vg)
        end
    end

    -- 中央状态指示灯（激光时变红闪烁）
    local indicatorR, indicatorG, indicatorB
    if isLasing then
        local flash = math.sin(t * 16) * 0.5 + 0.5
        indicatorR = 255
        indicatorG = math.floor(50 * (1 - flash))
        indicatorB = math.floor(30 * (1 - flash))
    else
        indicatorR = 255
        indicatorG = 200
        indicatorB = 50
    end
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy + h * 0.42, 3.5)
    nvgFillColor(vg, nvgRGBA(indicatorR, indicatorG, indicatorB, 230))
    nvgFill(vg)
    DrawGlow(vg, cx, cy + h * 0.42, 8, indicatorR, indicatorG, indicatorB, 100)

    -- ========== 中间连接柱（液压支撑杆） ==========
    -- 外壳
    nvgBeginPath(vg)
    nvgRoundedRect(vg, cx - 5, cy - h * 0.05, 10, h * 0.2, 2)
    nvgFillColor(vg, nvgRGBA(75, 78, 85, 255))
    nvgFill(vg)
    -- 内芯亮线
    nvgBeginPath(vg)
    nvgRect(vg, cx - 1, cy - h * 0.03, 2, h * 0.16)
    nvgFillColor(vg, nvgRGBA(110, 115, 125, 200))
    nvgFill(vg)
    -- 液压铆钉
    for i = 0, 1 do
        local ry = cy + h * 0.01 + i * h * 0.08
        nvgBeginPath(vg)
        nvgCircle(vg, cx - 4, ry, 2)
        nvgFillColor(vg, nvgRGBA(100, 103, 110, 255))
        nvgFill(vg)
        nvgBeginPath(vg)
        nvgCircle(vg, cx + 4, ry, 2)
        nvgFillColor(vg, nvgRGBA(100, 103, 110, 255))
        nvgFill(vg)
    end

    -- ========== 警灯主体（椭圆穹顶） ==========
    local domeY = cy - h * 0.15
    local domeRx = w * 0.38
    local domeRy = h * 0.27

    -- 旋转交替着色
    local leftColor, rightColor
    if rotPhase > 0 then
        leftColor = RED
        rightColor = BLUE
    else
        leftColor = BLUE
        rightColor = RED
    end

    -- 左半穹顶
    nvgSave(vg)
    nvgScissor(vg, x, y, w / 2, h)
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, domeY, domeRx, domeRy)
    local domeAlpha = math.floor(190 + math.abs(rotPhase) * 65)
    local leftGrad = nvgRadialGradient(vg, cx - domeRx * 0.3, domeY - domeRy * 0.2, 0, domeRx,
        nvgRGBA(math.min(255, leftColor[1] + 60), math.min(255, leftColor[2] + 60), math.min(255, leftColor[3] + 60), domeAlpha),
        nvgRGBA(leftColor[1], leftColor[2], leftColor[3], domeAlpha))
    nvgFillPaint(vg, leftGrad)
    nvgFill(vg)
    nvgRestore(vg)

    -- 右半穹顶
    nvgSave(vg)
    nvgScissor(vg, cx, y, w / 2, h)
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, domeY, domeRx, domeRy)
    local rightGrad = nvgRadialGradient(vg, cx + domeRx * 0.3, domeY - domeRy * 0.2, 0, domeRx,
        nvgRGBA(math.min(255, rightColor[1] + 60), math.min(255, rightColor[2] + 60), math.min(255, rightColor[3] + 60), domeAlpha),
        nvgRGBA(rightColor[1], rightColor[2], rightColor[3], domeAlpha))
    nvgFillPaint(vg, rightGrad)
    nvgFill(vg)
    nvgRestore(vg)

    -- 穹顶中线（分割线）
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx, domeY - domeRy)
    nvgLineTo(vg, cx, domeY + domeRy)
    nvgStrokeColor(vg, nvgRGBA(25, 25, 30, 220))
    nvgStrokeWidth(vg, 2.5)
    nvgStroke(vg)

    -- 穹顶金属轮廓
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, domeY, domeRx, domeRy)
    nvgStrokeColor(vg, nvgRGBA(190, 195, 205, 220))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 穹顶底部金属环
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, domeY + domeRy * 0.85, domeRx * 1.05, domeRy * 0.15)
    nvgFillColor(vg, nvgRGBA(80, 83, 90, 200))
    nvgFill(vg)

    -- ========== 闪烁发光效果（增强版） ==========
    local glowSide = rotPhase > 0 and -1 or 1
    local brightColor = rotPhase > 0 and RED or BLUE
    local glowIntensity = math.abs(rotPhase)

    -- 主光晕（更大更亮）
    DrawGlow(vg, cx + glowSide * domeRx * 0.4, domeY,
        domeRx * 1.0 * glowIntensity,
        brightColor[1], brightColor[2], brightColor[3],
        math.floor(220 * glowIntensity))

    -- 二级扩散光晕
    DrawGlow(vg, cx + glowSide * domeRx * 0.3, domeY,
        domeRx * 1.6 * glowIntensity,
        brightColor[1], brightColor[2], brightColor[3],
        math.floor(60 * glowIntensity))

    -- 对面弱光
    local dimColor = rotPhase > 0 and BLUE or RED
    DrawGlow(vg, cx - glowSide * domeRx * 0.4, domeY,
        domeRx * 0.5,
        dimColor[1], dimColor[2], dimColor[3], 70)

    -- 穹顶高光点
    DrawHighlight(vg, cx - domeRx * 0.15, domeY - domeRy * 0.55, 5, 220)
    DrawHighlight(vg, cx + domeRx * 0.25, domeY - domeRy * 0.35, 3.5, 160)

    -- ========== 旋转光线扫射效果（更密集） ==========
    local sweepAngle = rotAngle * 2
    for i = 0, 5 do
        local rayAngle = sweepAngle + i * math.pi / 3
        local rayLen = w * 0.55
        local rayX = cx + math.cos(rayAngle) * rayLen
        local rayY = cy + h * 0.48
        local rayColor = (i % 2 == 0) and RED or BLUE
        local rayAlpha = math.floor(50 + math.abs(math.sin(rayAngle)) * 50)
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx, cy + h * 0.35)
        nvgLineTo(vg, rayX, rayY)
        nvgStrokeColor(vg, nvgRGBA(rayColor[1], rayColor[2], rayColor[3], rayAlpha))
        nvgStrokeWidth(vg, 2.5)
        nvgStroke(vg)
    end

    -- ========== 激光束渲染（大幅增强） ==========
    if isLasing then
        local laserRange = 600
        local laserW = 18  -- 加粗：8 → 18
        local laserY = cy
        local laserTimer = enemy.sirenLaserTimer or 0

        -- 激光消退闪烁
        local laserAlpha = 255
        if laserTimer < 0.3 then
            laserAlpha = math.floor(255 * (laserTimer / 0.3) * (0.5 + 0.5 * math.sin(t * 30)))
        end
        -- 激光宽度脉冲抖动
        local widthPulse = 1.0 + math.sin(t * 20) * 0.1
        local curLaserW = laserW * widthPulse

        local leftIsRed = enemy.sirenLaserLeftRed
        local lc = leftIsRed and RED or BLUE
        local rc = leftIsRed and BLUE or RED

        -- ---- 左侧激光 ----
        -- 外层光晕带（最宽、半透明）
        local outerW = curLaserW * 2.5
        local outerGrad = nvgLinearGradient(vg, cx - laserRange, laserY, cx, laserY,
            nvgRGBA(lc[1], lc[2], lc[3], 0),
            nvgRGBA(lc[1], lc[2], lc[3], math.floor(laserAlpha * 0.25)))
        nvgBeginPath(vg)
        nvgRect(vg, cx - laserRange, laserY - outerW / 2, laserRange, outerW)
        nvgFillPaint(vg, outerGrad)
        nvgFill(vg)

        -- 主光束（加粗核心）
        local mainGrad = nvgLinearGradient(vg, cx - laserRange, laserY, cx, laserY,
            nvgRGBA(lc[1], lc[2], lc[3], 0),
            nvgRGBA(lc[1], lc[2], lc[3], laserAlpha))
        nvgBeginPath(vg)
        nvgRect(vg, cx - laserRange, laserY - curLaserW / 2, laserRange, curLaserW)
        nvgFillPaint(vg, mainGrad)
        nvgFill(vg)

        -- 内芯白线（高亮核心，加粗）
        nvgBeginPath(vg)
        nvgRect(vg, cx - laserRange * 0.85, laserY - 2.5, laserRange * 0.85, 5)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, math.floor(laserAlpha * 0.7)))
        nvgFill(vg)

        -- 激光边缘电弧（锯齿光边）
        for i = 1, 6 do
            local ax = cx - laserRange * (i / 7)
            local jitter = math.sin(t * 25 + i * 3.7) * (curLaserW * 0.6)
            nvgBeginPath(vg)
            nvgCircle(vg, ax, laserY + jitter, 3)
            nvgFillColor(vg, nvgRGBA(math.min(255, lc[1] + 80), math.min(255, lc[2] + 80), math.min(255, lc[3] + 80), math.floor(laserAlpha * 0.5)))
            nvgFill(vg)
        end

        -- 连续光晕（沿激光均匀分布）
        for i = 1, 3 do
            local gx = cx - laserRange * (i / 4)
            DrawGlow(vg, gx, laserY, curLaserW * 1.8,
                lc[1], lc[2], lc[3], math.floor(laserAlpha * 0.3))
        end

        -- ---- 右侧激光 ----
        -- 外层光晕带
        local outerGradR = nvgLinearGradient(vg, cx, laserY, cx + laserRange, laserY,
            nvgRGBA(rc[1], rc[2], rc[3], math.floor(laserAlpha * 0.25)),
            nvgRGBA(rc[1], rc[2], rc[3], 0))
        nvgBeginPath(vg)
        nvgRect(vg, cx, laserY - outerW / 2, laserRange, outerW)
        nvgFillPaint(vg, outerGradR)
        nvgFill(vg)

        -- 主光束
        local mainGradR = nvgLinearGradient(vg, cx, laserY, cx + laserRange, laserY,
            nvgRGBA(rc[1], rc[2], rc[3], laserAlpha),
            nvgRGBA(rc[1], rc[2], rc[3], 0))
        nvgBeginPath(vg)
        nvgRect(vg, cx, laserY - curLaserW / 2, laserRange, curLaserW)
        nvgFillPaint(vg, mainGradR)
        nvgFill(vg)

        -- 内芯白线
        nvgBeginPath(vg)
        nvgRect(vg, cx, laserY - 2.5, laserRange * 0.85, 5)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, math.floor(laserAlpha * 0.7)))
        nvgFill(vg)

        -- 激光边缘电弧
        for i = 1, 6 do
            local ax = cx + laserRange * (i / 7)
            local jitter = math.sin(t * 25 + i * 2.3 + 5) * (curLaserW * 0.6)
            nvgBeginPath(vg)
            nvgCircle(vg, ax, laserY + jitter, 3)
            nvgFillColor(vg, nvgRGBA(math.min(255, rc[1] + 80), math.min(255, rc[2] + 80), math.min(255, rc[3] + 80), math.floor(laserAlpha * 0.5)))
            nvgFill(vg)
        end

        -- 连续光晕
        for i = 1, 3 do
            local gx = cx + laserRange * (i / 4)
            DrawGlow(vg, gx, laserY, curLaserW * 1.8,
                rc[1], rc[2], rc[3], math.floor(laserAlpha * 0.3))
        end

        -- 发射点中心闪光（超亮白光爆发）
        DrawGlow(vg, cx, laserY, 25, 255, 255, 255, math.floor(laserAlpha * 0.9))
        DrawGlow(vg, cx, laserY, 12, 255, 255, 255, laserAlpha)
    end

    -- ========== 眼睛（追踪玩家，激光时变红） ==========
    local eyeColor = isLasing and {255, 80, 40} or {255, 200, 50}
    local eyeSize = isLasing and 7 or 6
    DrawTrackingEye(vg, cx, cy + h * 0.05, eyeSize, eyeColor, enemy)

    -- 激光时眼睛外发红色危险光晕
    if isLasing then
        DrawGlow(vg, cx, cy + h * 0.05, 14, 255, 50, 30, 120)
    end
end

-- Boss 5: 狂暴实验猩猩 - 大猩猩体型、粗壮手臂、愤怒面部、跳砸/投掷姿态
local function DrawBoss5(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    local phase = enemy.phase or 1
    local gorillaState = enemy.gorillaState or "idle"
    local facingRight = enemy.facingRight

    -- 动态参数
    local breathe = math.sin(t * 2.5) * 1.5
    local chestPuff = phase >= 2 and 1.15 or 1.0  -- 阶段2体型膨胀

    -- 根据状态调整姿态
    local bodySquash = 1.0   -- 身体压缩
    local armRaise = 0       -- 手臂抬起角度
    local bodyShakeX = 0     -- 身体震动

    if gorillaState == "jump" then
        bodySquash = 0.9
        armRaise = -0.5      -- 手臂向上
    elseif gorillaState == "stomp" then
        bodySquash = 0.85
        armRaise = 0.8       -- 手臂向下猛砸
    elseif gorillaState == "recover" then
        local recoverFlash = math.sin((enemy.gorillaRecoverTimer or 0) * 12)
        bodyShakeX = recoverFlash * 3
    elseif gorillaState == "throw" then
        armRaise = -0.3
    end

    -- 使用 nvgSave/Restore 实现朝向翻转
    nvgSave(vg)
    if not facingRight then
        nvgTranslate(vg, x + w, 0)
        nvgScale(vg, -1, 1)
        nvgTranslate(vg, -x, 0)
    end

    local centerX = x + w / 2 + bodyShakeX

    -- ========== 阴影 ==========
    DrawShadow(vg, cx, cy, w, h)

    -- ========== 后腿 ==========
    local legY = y + h * 0.65
    local legWalk = math.sin(t * 4) * 3
    for side = -1, 1, 2 do
        local legX = centerX + side * w * 0.15
        -- 大腿
        nvgBeginPath(vg)
        nvgRoundedRect(vg, legX - 8, legY + legWalk * side, 16, h * 0.2, 5)
        nvgFillColor(vg, nvgRGBA(c[1] - 15, c[2] - 10, c[3] - 10, 255))
        nvgFill(vg)
        -- 脚
        nvgBeginPath(vg)
        nvgEllipse(vg, legX, legY + h * 0.2 + legWalk * side + 4, 10, 6)
        nvgFillColor(vg, nvgRGBA(60, 45, 30, 255))
        nvgFill(vg)
    end

    -- ========== 身体（宽阔躯干）==========
    local torsoY = y + h * 0.2 + breathe
    local torsoW = w * 0.45 * chestPuff
    local torsoH = h * 0.5 * bodySquash

    -- 主体（椭圆形躯干）
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX, torsoY + torsoH * 0.5, torsoW, torsoH * 0.55)
    local bodyGrad = nvgRadialGradient(vg, centerX - 4, torsoY + 5, 0, torsoW,
        nvgRGBA(ac[1], ac[2], ac[3], 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- 胸部浅色区域
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX, torsoY + torsoH * 0.45, torsoW * 0.55, torsoH * 0.35)
    nvgFillColor(vg, nvgRGBA(c[1] + 40, c[2] + 30, c[3] + 20, 180))
    nvgFill(vg)

    -- ========== 手臂（粗壮长臂）==========
    for side = -1, 1, 2 do
        local armBaseX = centerX + side * torsoW * 0.85
        local armBaseY = torsoY + torsoH * 0.2

        -- 手臂角度（根据状态调整）
        local armAngle = side * 0.6 + armRaise
        local armLen = w * 0.4 * chestPuff
        local armEndX = armBaseX + math.sin(armAngle) * armLen * side
        local armEndY = armBaseY + math.cos(armAngle) * armLen

        -- 上臂（粗）
        nvgBeginPath(vg)
        nvgMoveTo(vg, armBaseX, armBaseY)
        local midX = (armBaseX + armEndX) / 2 + side * 5
        local midY = (armBaseY + armEndY) / 2
        nvgQuadTo(vg, midX, midY, armEndX, armEndY)
        nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
        nvgStrokeWidth(vg, 14 * chestPuff)
        nvgLineCap(vg, NVG_ROUND)
        nvgStroke(vg)

        -- 拳头（大圆）
        local fistSize = 10 * chestPuff
        nvgBeginPath(vg)
        nvgCircle(vg, armEndX, armEndY, fistSize)
        nvgFillColor(vg, nvgRGBA(60, 45, 30, 255))
        nvgFill(vg)

        -- 拳头高光
        nvgBeginPath(vg)
        nvgCircle(vg, armEndX - 2, armEndY - 2, fistSize * 0.35)
        nvgFillColor(vg, nvgRGBA(100, 80, 60, 180))
        nvgFill(vg)

        -- 投掷状态：右手举起瓦片视觉
        if gorillaState == "throw" and side == 1 then
            -- 举起的炽热瓦片（在拳头上方）
            local tileDrawX = armEndX - 8
            local tileDrawY = armEndY - 18
            -- 红热发光
            DrawGlow(vg, armEndX, armEndY - 12, 20, 255, 80, 30, 180)
            -- 瓦片方块
            nvgBeginPath(vg)
            nvgRect(vg, tileDrawX, tileDrawY, 16, 16)
            local tileGrad = nvgLinearGradient(vg, tileDrawX, tileDrawY,
                tileDrawX + 16, tileDrawY + 16,
                nvgRGBA(255, 120, 40, 255), nvgRGBA(200, 40, 20, 255))
            nvgFillPaint(vg, tileGrad)
            nvgFill(vg)
            nvgStrokeColor(vg, nvgRGBA(255, 200, 100, 200))
            nvgStrokeWidth(vg, 1.5)
            nvgStroke(vg)
        end

        -- 砸地状态：拳头震波
        if gorillaState == "recover" and armRaise > 0 then
            DrawGlow(vg, armEndX, armEndY + 5, 20, ac[1], ac[2], ac[3], 120)
        end
    end

    -- ========== 头部 ==========
    local headY = y + h * 0.05 + breathe * 0.5
    local headW = w * 0.28
    local headH = h * 0.22

    -- 头部主体
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX, headY + headH, headW, headH)
    nvgFillColor(vg, nvgRGBA(c[1] + 10, c[2] + 5, c[3], 255))
    nvgFill(vg)

    -- 眉脊（突出的额头）
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX, headY + headH * 0.5, headW * 1.1, headH * 0.4)
    nvgFillColor(vg, nvgRGBA(c[1] - 10, c[2] - 10, c[3] - 5, 255))
    nvgFill(vg)

    -- 眼睛（愤怒的小眼）
    for side = -1, 1, 2 do
        local eyeX = centerX + side * headW * 0.4
        local eyeY = headY + headH * 0.65
        -- 眼白
        nvgBeginPath(vg)
        nvgEllipse(vg, eyeX, eyeY, 5, 4)
        nvgFillColor(vg, nvgRGBA(255, 240, 220, 255))
        nvgFill(vg)
        -- 瞳孔（红色，阶段2更亮）
        local pupilR = phase >= 2 and 255 or 220
        nvgBeginPath(vg)
        nvgCircle(vg, eyeX + (facingRight and 1 or -1), eyeY, 2.5)
        nvgFillColor(vg, nvgRGBA(pupilR, 40, 20, 255))
        nvgFill(vg)
        -- 眼睛发光
        DrawGlow(vg, eyeX, eyeY, 8, pupilR, 40, 20, 100)

        -- 愤怒的眉毛
        nvgBeginPath(vg)
        nvgMoveTo(vg, eyeX - side * 6, eyeY - 5)
        nvgLineTo(vg, eyeX + side * 4, eyeY - 7)
        nvgStrokeColor(vg, nvgRGBA(c[1] - 20, c[2] - 15, c[3] - 10, 255))
        nvgStrokeWidth(vg, 2.5)
        nvgStroke(vg)
    end

    -- 鼻子（宽扁）
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX, headY + headH * 1.05, 6, 4)
    nvgFillColor(vg, nvgRGBA(50, 35, 25, 255))
    nvgFill(vg)
    -- 鼻孔
    for side = -1, 1, 2 do
        nvgBeginPath(vg)
        nvgCircle(vg, centerX + side * 3, headY + headH * 1.1, 1.5)
        nvgFillColor(vg, nvgRGBA(30, 20, 15, 255))
        nvgFill(vg)
    end

    -- 嘴巴（咆哮状态）
    local mouthOpen = gorillaState == "jump" or gorillaState == "stomp" or gorillaState == "throw"
    if mouthOpen then
        -- 张嘴咆哮
        nvgBeginPath(vg)
        nvgEllipse(vg, centerX, headY + headH * 1.5, 8, 5)
        nvgFillColor(vg, nvgRGBA(40, 15, 10, 255))
        nvgFill(vg)
        -- 牙齿
        for i = -2, 2 do
            nvgBeginPath(vg)
            nvgRect(vg, centerX + i * 3 - 1, headY + headH * 1.3, 2, 3)
            nvgFillColor(vg, nvgRGBA(240, 235, 220, 255))
            nvgFill(vg)
        end
    else
        -- 闭嘴
        nvgBeginPath(vg)
        nvgMoveTo(vg, centerX - 7, headY + headH * 1.35)
        nvgQuadTo(vg, centerX, headY + headH * 1.5 + breathe, centerX + 7, headY + headH * 1.35)
        nvgStrokeColor(vg, nvgRGBA(40, 25, 15, 255))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    -- 恢复翻转
    nvgRestore(vg)

    -- ========== 阶段特效（不受翻转影响） ==========

    -- 跳砸震波（recover状态）
    if gorillaState == "recover" then
        local recoverProgress = 1 - (enemy.gorillaRecoverTimer or 0) / 0.8
        local waveAlpha = math.max(0, math.floor(200 * (1 - recoverProgress)))
        local waveRadius = 40 + recoverProgress * 80
        DrawGlow(vg, cx, cy + h / 2, waveRadius, 200, 120, 50, waveAlpha)
        -- 碎屑粒子环
        for i = 1, 6 do
            local angle = (i / 6) * math.pi * 2 + t * 2
            local dist = waveRadius * 0.7
            local px = cx + math.cos(angle) * dist
            local py = cy + h / 2 - 5 + math.sin(angle + t) * 3
            nvgBeginPath(vg)
            nvgCircle(vg, px, py, 3 - recoverProgress * 2)
            nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], waveAlpha))
            nvgFill(vg)
        end
    end

    -- 阶段2：愤怒红色光环 + 蒸汽
    if phase >= 2 then
        -- 红色脉动光环
        local ringR = w * 0.5 + math.sin(t * 4) * 5
        DrawGlow(vg, cx, cy, ringR, 255, 60, 30, 60 + math.sin(t * 6) * 20)
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, ringR * 0.8)
        nvgStrokeColor(vg, nvgRGBA(255, 80, 30, 50))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)

        -- 蒸汽/热气上升效果
        for i = 1, 3 do
            local steamX = cx + math.sin(t * 2 + i * 2.1) * w * 0.3
            local steamY = y - 5 - (t * 15 + i * 8) % 20
            local steamAlpha = math.max(0, 120 - ((t * 15 + i * 8) % 20) * 6)
            nvgBeginPath(vg)
            nvgCircle(vg, steamX, steamY, 4)
            nvgFillColor(vg, nvgRGBA(255, 200, 150, steamAlpha))
            nvgFill(vg)
        end
    end

    -- 高光
    DrawHighlight(vg, cx - w * 0.1, y + h * 0.15, 5, 140)
end

-- Boss 6: 深渊垂钓者 - 鮟鱇鱼型、诱饵灯、大口、下方触手
local function DrawBoss6(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    -- 下方触手
    for i = 1, 5 do
        local baseX = cx + (i - 3) * 12
        local wave = math.sin(t * 2.5 + i * 1.1) * 8
        nvgBeginPath(vg)
        nvgMoveTo(vg, baseX, cy + h * 0.15)
        nvgQuadTo(vg, baseX + wave, cy + h * 0.35, baseX - wave * 0.5, cy + h * 0.5)
        nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 180))
        nvgStrokeWidth(vg, 4 - i * 0.4)
        nvgLineCap(vg, NVG_ROUND)
        nvgStroke(vg)
    end

    -- 身体（椭圆）
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, cy - h * 0.1, w * 0.35, h * 0.28)
    local bodyGrad = nvgRadialGradient(vg, cx - 4, cy - h * 0.18, 0, w * 0.4,
        nvgRGBA(80, 130, 170, 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- 大口
    local mouthOpen = math.sin(t * 3) * 3
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx - w * 0.2, cy)
    nvgQuadTo(vg, cx, cy + 10 + mouthOpen, cx + w * 0.2, cy)
    nvgStrokeColor(vg, nvgRGBA(20, 20, 30, 255))
    nvgStrokeWidth(vg, 3)
    nvgStroke(vg)
    -- 牙齿
    for i = 0, 3 do
        local toothX = cx - w * 0.15 + i * w * 0.1
        nvgBeginPath(vg)
        nvgMoveTo(vg, toothX, cy + 1)
        nvgLineTo(vg, toothX + 3, cy + 7)
        nvgLineTo(vg, toothX - 3, cy + 7)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(240, 240, 220, 255))
        nvgFill(vg)
    end

    -- 诱饵灯（头顶）
    local lureX = cx + math.sin(t * 2) * 5
    local lureY = y - 8 + math.sin(t * 3) * 3
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx, cy - h * 0.3)
    nvgQuadTo(vg, cx - 5, lureY + 10, lureX, lureY)
    nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 200))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)
    DrawGlow(vg, lureX, lureY, 14, ac[1], ac[2], ac[3], 200 + math.sin(t * 6) * 55)
    nvgBeginPath(vg)
    nvgCircle(vg, lureX, lureY, 5)
    nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 255))
    nvgFill(vg)

    -- 眼睛
    DrawTrackingEye(vg, cx - 8, cy - h * 0.15, 6, {20, 60, c[3]}, enemy)

    -- 高光
    DrawHighlight(vg, cx + 6, cy - h * 0.22, 4, 160)
end

-- Boss 7: 共振双子 - 对称球体、能量核心、共鸣纹路 + 激光连线
local function DrawBoss7(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    local isLasing = enemy.twinLaserActive
    local twinIndex = enemy.twinIndex or 1
    local twin = enemy.twinRef

    -- 相机偏移：屏幕坐标 - 世界坐标（用于将twin世界坐标转为屏幕坐标）
    local camOffX = x - enemy.x
    local camOffY = y - enemy.y

    -- ========== 激光连线渲染（仅主控渲染，避免重复绘制） ==========
    if isLasing and twinIndex == 1 and twin and not twin.dead then
        local ax = cx
        local ay = cy
        local bx = twin.x + camOffX + twin.width / 2
        local by = twin.y + camOffY + twin.height / 2

        local laserRemaining = enemy.twinLaserRemaining or 0
        local laserAlpha = 255
        if laserRemaining < 1.0 then
            laserAlpha = math.floor(255 * (laserRemaining / 1.0) * (0.5 + 0.5 * math.sin(t * 25)))
        end
        local widthPulse = 1.0 + math.sin(t * 15) * 0.15
        local laserW = 14 * widthPulse

        -- 外层光晕（最宽）
        nvgBeginPath(vg)
        local outerW = laserW * 3
        -- 沿连线方向绘制矩形需要旋转
        local ldx = bx - ax
        local ldy = by - ay
        local lLen = math.sqrt(ldx * ldx + ldy * ldy)
        local lAngle = math.atan2(ldy, ldx)

        nvgSave(vg)
        nvgTranslate(vg, ax, ay)
        nvgRotate(vg, lAngle)

        -- 外层红色光晕
        local outerGrad = nvgLinearGradient(vg, 0, -outerW/2, lLen, outerW/2,
            nvgRGBA(255, 40, 40, math.floor(laserAlpha * 0.2)),
            nvgRGBA(255, 40, 40, math.floor(laserAlpha * 0.2)))
        nvgBeginPath(vg)
        nvgRect(vg, 0, -outerW / 2, lLen, outerW)
        nvgFillPaint(vg, outerGrad)
        nvgFill(vg)

        -- 主光束（红色核心）
        nvgBeginPath(vg)
        nvgRect(vg, 0, -laserW / 2, lLen, laserW)
        nvgFillColor(vg, nvgRGBA(255, 50, 30, laserAlpha))
        nvgFill(vg)

        -- 内芯白线
        nvgBeginPath(vg)
        nvgRect(vg, lLen * 0.05, -2, lLen * 0.9, 4)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, math.floor(laserAlpha * 0.7)))
        nvgFill(vg)

        -- 电弧锯齿粒子
        for i = 1, 8 do
            local px = lLen * (i / 9)
            local jitter = math.sin(t * 30 + i * 4.1) * (laserW * 0.8)
            nvgBeginPath(vg)
            nvgCircle(vg, px, jitter, 3)
            nvgFillColor(vg, nvgRGBA(255, 180, 100, math.floor(laserAlpha * 0.6)))
            nvgFill(vg)
        end

        nvgRestore(vg)

        -- 两端发射点闪光
        DrawGlow(vg, ax, ay, 22, 255, 80, 40, math.floor(laserAlpha * 0.9))
        DrawGlow(vg, bx, by, 22, 255, 80, 40, math.floor(laserAlpha * 0.9))
        DrawGlow(vg, ax, ay, 10, 255, 255, 255, laserAlpha)
        DrawGlow(vg, bx, by, 10, 255, 255, 255, laserAlpha)

        -- 沿激光散布光晕
        for i = 1, 4 do
            local gx = ax + ldx * (i / 5)
            local gy = ay + ldy * (i / 5)
            DrawGlow(vg, gx, gy, laserW * 2, 255, 60, 30, math.floor(laserAlpha * 0.25))
        end
    end

    -- ========== 危险脉冲环（激光时显示） ==========
    if isLasing then
        local ringPulse = math.sin(t * 10) * 0.4 + 0.6
        DrawGlow(vg, cx, cy, w * 1.0 * ringPulse, 255, 50, 30, math.floor(50 * ringPulse))
    end

    -- ========== 共鸣光环（连接到双子方向的弧线） ==========
    if twin and not twin.dead and not isLasing then
        local tx = twin.x + camOffX + twin.width / 2
        local ty = twin.y + camOffY + twin.height / 2
        local resonancePulse = math.sin(t * 3) * 0.3 + 0.7
        -- 淡紫色连接线
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx, cy)
        local midX = (cx + tx) / 2
        local midY = (cy + ty) / 2 + math.sin(t * 2) * 10
        nvgQuadTo(vg, midX, midY, tx, ty)
        nvgStrokeColor(vg, nvgRGBA(ac[1], ac[2], ac[3], math.floor(40 * resonancePulse)))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    -- ========== 能量护盾环（内侧可攻击标识） ==========
    if twin and not twin.dead then
        local tx = twin.x + camOffX + twin.width / 2
        local innerSide = (tx > cx) and 1 or -1
        -- 外侧护盾（半圆弧）- 暗色表示不可攻击
        local shieldAngleStart = innerSide > 0 and (math.pi * 0.5) or (-math.pi * 0.5)
        local shieldAngleEnd = innerSide > 0 and (math.pi * 1.5) or (math.pi * 0.5)
        nvgBeginPath(vg)
        nvgArc(vg, cx, cy, w * 0.42, shieldAngleStart, shieldAngleEnd, NVG_CW)
        nvgStrokeColor(vg, nvgRGBA(100, 60, 180, 120 + math.sin(t * 4) * 30))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)
        -- 护盾光晕（外侧）
        local shieldGlowX = cx - innerSide * w * 0.3
        DrawGlow(vg, shieldGlowX, cy, w * 0.3, 100, 60, 180, 40)
    end

    -- ========== 身体主球体 ==========
    local bodyRadius = w * 0.35
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, bodyRadius)
    local bodyGrad = nvgRadialGradient(vg, cx - 4, cy - 6, 0, bodyRadius,
        nvgRGBA(ac[1], ac[2], ac[3], 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- 球体轮廓
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, bodyRadius)
    nvgStrokeColor(vg, nvgRGBA(math.min(255, ac[1] + 40), math.min(255, ac[2] + 40), ac[3], 150))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- ========== 共鸣纹路（能量线条） ==========
    for i = 1, 3 do
        local ringR = bodyRadius * (0.4 + i * 0.15)
        local ringSpeed = 1.5 + i * 0.5
        local ringPhase = t * ringSpeed + i * 1.2
        nvgBeginPath(vg)
        nvgArc(vg, cx, cy, ringR,
            ringPhase, ringPhase + math.pi * 0.8, NVG_CW)
        nvgStrokeColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 100 + math.sin(t * 4 + i) * 40))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)
    end

    -- ========== 能量核心（中心发光点） ==========
    local corePulse = 6 + math.sin(t * 5) * 2
    local coreColor = isLasing and {255, 80, 40} or {ac[1], ac[2], ac[3]}
    DrawGlow(vg, cx, cy, corePulse * 2.5, coreColor[1], coreColor[2], coreColor[3], 160)
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, corePulse)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 220))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, corePulse * 0.6)
    nvgFillColor(vg, nvgRGBA(coreColor[1], coreColor[2], coreColor[3], 255))
    nvgFill(vg)

    -- ========== 追踪眼睛 ==========
    DrawTrackingEye(vg, cx, cy - bodyRadius * 0.3, 6,
        isLasing and {255, 60, 30} or {c[1] + 40, 30, ac[3]}, enemy)
    if isLasing then
        DrawGlow(vg, cx, cy - bodyRadius * 0.3, 12, 255, 50, 30, 100)
    end

    -- ========== Alpha/Beta标识 ==========
    local label = twinIndex == 1 and "A" or "B"
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 10)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 120))
    nvgText(vg, cx, cy + bodyRadius * 0.5, label)

    -- ========== 浮动粒子装饰 ==========
    for i = 1, 4 do
        local orbAngle = t * 1.5 + (i / 4) * math.pi * 2
        local orbDist = bodyRadius * 1.3
        local orbX = cx + math.cos(orbAngle) * orbDist
        local orbY = cy + math.sin(orbAngle) * orbDist * 0.6
        local orbSize = 3 + math.sin(t * 3 + i) * 1
        nvgBeginPath(vg)
        nvgCircle(vg, orbX, orbY, orbSize)
        nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 150))
        nvgFill(vg)
    end

    -- 高光
    DrawHighlight(vg, cx - bodyRadius * 0.3, cy - bodyRadius * 0.4, 5, 180)
    DrawHighlight(vg, cx + bodyRadius * 0.15, cy - bodyRadius * 0.25, 3, 140)

    -- ===== 复活倒计时提示（当同伴死亡等待复活时） =====
    if enemy.twinPartnerDead and enemy.twinReviveCountdown then
        local countdown = math.ceil(enemy.twinReviveCountdown)
        local progress = enemy.twinReviveCountdown / 10.0  -- 0→1 倒计时进度

        -- 复活进度环（Boss上方）
        local ringY = y - 20
        local ringR = 14
        nvgBeginPath(vg)
        nvgCircle(vg, cx, ringY, ringR + 2)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, 160))
        nvgFill(vg)

        -- 进度弧线（从顶部顺时针减少）
        nvgBeginPath(vg)
        nvgArc(vg, cx, ringY, ringR, -math.pi / 2, -math.pi / 2 + (1 - progress) * math.pi * 2, 1)
        local flashR = math.floor(200 + 55 * math.sin(t * 6))
        nvgStrokeColor(vg, nvgRGBA(flashR, 60, 60, 230))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)

        -- 倒计时数字
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 16)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(255, 100, 100, 255))
        nvgText(vg, cx, ringY, tostring(countdown))

        -- "REVIVE" 文字提示
        nvgFontSize(vg, 10)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
        local flashAlpha = math.floor(180 + 75 * math.sin(t * 4))
        nvgFillColor(vg, nvgRGBA(255, 80, 80, flashAlpha))
        nvgText(vg, cx, ringY + ringR + 4, "REVIVE")
    end
end

-- Boss 8: X核心战争形态 - 人形X体、结晶装甲、发光核心
local function DrawBoss8(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    local phase = enemy.phase or 1

    -- 结晶装甲碎片（背后）
    for i = 1, 5 do
        local shardAngle = (i / 5) * math.pi * 2 + t * 0.8
        local dist = w * 0.35 + math.sin(t * 3 + i) * 4
        local sx = cx + math.cos(shardAngle) * dist
        local sy = cy + math.sin(shardAngle) * dist * 0.7
        nvgSave(vg)
        nvgTranslate(vg, sx, sy)
        nvgRotate(vg, shardAngle + t)
        nvgBeginPath(vg)
        nvgMoveTo(vg, 0, -6)
        nvgLineTo(vg, 4, 0)
        nvgLineTo(vg, 0, 6)
        nvgLineTo(vg, -4, 0)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 160))
        nvgFill(vg)
        nvgRestore(vg)
    end

    -- 身体（人形轮廓）
    nvgBeginPath(vg)
    nvgEllipse(vg, cx, cy, w * 0.25, h * 0.38)
    local bodyGrad = nvgRadialGradient(vg, cx, cy - 5, 0, w * 0.3,
        nvgRGBA(ac[1], ac[2], ac[3], 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- X纹标记
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx - 10, cy - 10)
    nvgLineTo(vg, cx + 10, cy + 10)
    nvgMoveTo(vg, cx + 10, cy - 10)
    nvgLineTo(vg, cx - 10, cy + 10)
    nvgStrokeColor(vg, nvgRGBA(255, 255, 200, 200 + math.sin(t * 6) * 55))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 发光核心
    DrawGlow(vg, cx, cy, 15 * pulse, ac[1], ac[2], ac[3], 180)
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, 7)
    nvgFillColor(vg, nvgRGBA(255, 200, 220, 255))
    nvgFill(vg)

    -- 头部
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy - h * 0.32, w * 0.14)
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgFill(vg)

    -- 眼睛
    DrawTrackingEye(vg, cx, cy - h * 0.32, 5, {c[1], 20, c[3] - 20}, enemy)

    -- Phase 2: 能量翼
    if phase >= 2 then
        for side = -1, 1, 2 do
            nvgBeginPath(vg)
            nvgMoveTo(vg, cx + side * w * 0.1, cy - h * 0.15)
            nvgQuadTo(vg, cx + side * w * 0.5, cy - h * 0.35 + math.sin(t * 3) * 5,
                      cx + side * w * 0.45, cy + h * 0.1)
            nvgStrokeColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 150))
            nvgStrokeWidth(vg, 3)
            nvgStroke(vg)
        end
    end

    -- 高光
    DrawHighlight(vg, cx - 5, cy - h * 0.35, 3, 180)
end

-- Boss 9: 安全系统欧米伽 - 机械球体、旋转环、激光眼
local function DrawBoss9(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    local phase = enemy.phase or 1

    -- 旋转环
    for ring = 1, 2 + phase do
        local ringRadius = w * 0.25 + ring * 10
        local ringRot = t * (1.5 - ring * 0.3) * (ring % 2 == 0 and -1 or 1)
        local segments = 8

        nvgSave(vg)
        nvgTranslate(vg, cx, cy)
        nvgRotate(vg, ringRot)
        for i = 1, segments do
            local segAngle = (i / segments) * math.pi * 2
            local segLen = math.pi * 2 / segments * 0.6
            nvgBeginPath(vg)
            nvgArc(vg, 0, 0, ringRadius, segAngle, segAngle + segLen, NVG_CW)
            nvgStrokeWidth(vg, 3)
            nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 200 - ring * 30))
            nvgStroke(vg)
        end
        nvgRestore(vg)
    end

    -- 核心球体
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, w * 0.22)
    local coreGrad = nvgRadialGradient(vg, cx - 4, cy - 4, 0, w * 0.25,
        nvgRGBA(ac[1], ac[2], ac[3], 255), nvgRGBA(c[1], c[2], c[3], 255))
    nvgFillPaint(vg, coreGrad)
    nvgFill(vg)

    -- 激光眼（3个）
    local eyePositions = {{0, -0.18}, {-0.12, 0.08}, {0.12, 0.08}}
    for _, pos in ipairs(eyePositions) do
        local eyeX = cx + pos[1] * w
        local eyeY = cy + pos[2] * h
        nvgBeginPath(vg)
        nvgCircle(vg, eyeX, eyeY, 4)
        nvgFillColor(vg, nvgRGBA(255, 255, 200, 200 + math.sin(t * 8) * 55))
        nvgFill(vg)
        DrawGlow(vg, eyeX, eyeY, 8, ac[1], ac[2], ac[3], 150)
    end

    -- 能量球（orbit）
    local orbCount = 3 + phase
    for i = 1, orbCount do
        local orbAngle = t * 2 + (i / orbCount) * math.pi * 2
        local orbDist = w * 0.35
        local orbX = cx + math.cos(orbAngle) * orbDist
        local orbY = cy + math.sin(orbAngle) * orbDist * 0.7
        nvgBeginPath(vg)
        nvgCircle(vg, orbX, orbY, 4)
        nvgFillColor(vg, nvgRGBA(ac[1], ac[2], ac[3], 220))
        nvgFill(vg)
        DrawGlow(vg, orbX, orbY, 8, ac[1], ac[2], ac[3], 120)
    end

    -- 高光
    DrawHighlight(vg, cx - w * 0.08, cy - w * 0.1, 5, 180)
end

-- Boss 10: SA-X 终极体 - 红色萨姆斯克隆体
local function DrawBoss10(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    local phase = enemy.phase or 1

    -- 红色克隆体配色
    local CL = {
        SUIT_MAIN     = {220, 40, 40},      -- 深红主体（替代橙色）
        SUIT_LIGHT    = {255, 80, 60},       -- 红色高光
        SUIT_DARK     = {140, 20, 20},       -- 暗红阴影
        INNER         = {180, 50, 60},       -- 内衬（替代黄绿）
        INNER_LIGHT   = {220, 80, 90},       -- 内衬高光
        ARM           = {160, 40, 50},       -- 手臂炮（替代青蓝）
        ARM_LIGHT     = {200, 70, 80},       -- 手臂炮高光
        VISOR         = {255, 60, 60},       -- 红色面罩发光（替代绿色）
        VISOR_GLOW    = {255, 100, 80},      -- 面罩光晕
        HELMET        = {180, 30, 50},       -- 头盔
        HELMET_LIGHT  = {220, 60, 80},       -- 头盔高光
    }

    -- 阶段增强：高阶段越来越亮
    local phaseBoost = math.min(phase - 1, 3) * 15
    CL.SUIT_MAIN = {math.min(255, CL.SUIT_MAIN[1] + phaseBoost), CL.SUIT_MAIN[2], CL.SUIT_MAIN[3]}
    CL.VISOR = {255, math.max(30, 60 - phaseBoost), math.max(30, 60 - phaseBoost)}

    -- 读取克隆体动画状态
    local cloneState = enemy.cloneState or "idle"
    local cloneFrame = enemy.cloneAnimFrame or 0
    local aimAngle = enemy.cloneAimAngle or 0
    local facingRight = (enemy.direction or 1) > 0

    -- ========== 变形球状态 ==========
    if cloneState == "morphball" then
        local ballRadius = math.max(w, h) * 0.4  -- 比玩家更大的球
        local rotation = enemy.cloneBallRotation or 0
        local rotRad = rotation * math.pi / 180

        -- 外层闪电光环
        local glowPulse = math.sin(t * 10) * 0.3 + 0.7
        DrawGlow(vg, cx, cy, ballRadius * 3.0, CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 60 * glowPulse)
        DrawGlow(vg, cx, cy, ballRadius * 2.0, CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 80 * glowPulse)

        -- 球体主体（红色渐变）
        local gradient = nvgRadialGradient(vg,
            cx - 2, cy - 2,
            0, ballRadius * 1.3,
            nvgRGBA(CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 255),
            nvgRGBA(CL.SUIT_DARK[1], CL.SUIT_DARK[2], CL.SUIT_DARK[3], 255))
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, ballRadius)
        nvgFillPaint(vg, gradient)
        nvgFill(vg)

        -- 球体轮廓
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, ballRadius)
        nvgStrokeColor(vg, nvgRGBA(CL.SUIT_DARK[1] - 30, CL.SUIT_DARK[2] - 10, CL.SUIT_DARK[3] - 10, 255))
        nvgStrokeWidth(vg, 2.5)
        nvgStroke(vg)

        -- 旋转装甲纹理
        nvgSave(vg)
        nvgTranslate(vg, cx, cy)
        nvgRotate(vg, rotRad)

        -- 水平装甲带
        nvgBeginPath(vg)
        nvgRect(vg, -ballRadius + 3, -3, ballRadius * 2 - 6, 6)
        nvgFillColor(vg, nvgRGBA(CL.INNER[1], CL.INNER[2], CL.INNER[3], 255))
        nvgFill(vg)

        -- 垂直装甲带
        nvgBeginPath(vg)
        nvgRect(vg, -3, -ballRadius + 3, 6, ballRadius * 2 - 6)
        nvgFillColor(vg, nvgRGBA(CL.INNER[1], CL.INNER[2], CL.INNER[3], 200))
        nvgFill(vg)

        nvgRestore(vg)

        -- 中心红色能量核心
        local corePulse = math.sin(t * 6) * 0.2 + 0.8
        DrawGlow(vg, cx, cy, 8, CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 200 * corePulse)
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, 4)
        nvgFillColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 255))
        nvgFill(vg)

        -- ========== 闪电特效 ==========
        local arcCount = 6 + phase  -- 阶段越高闪电越多
        for i = 1, arcCount do
            local angle1 = t * 5 + i * (math.pi * 2 / arcCount)
            local angle2 = angle1 + math.sin(t * 12 + i * 2.3) * 0.8

            local r1 = ballRadius * 0.85
            local r2 = ballRadius * (1.3 + math.sin(t * 8 + i * 1.7) * 0.4)

            local x1 = cx + math.cos(angle1) * r1
            local y1 = cy + math.sin(angle1) * r1
            local x2 = cx + math.cos(angle2) * r2
            local y2 = cy + math.sin(angle2) * r2

            -- 中间折线点（闪电锯齿）
            local mx = (x1 + x2) / 2 + math.sin(t * 20 + i * 5.1) * 6
            local my = (y1 + y2) / 2 + math.cos(t * 18 + i * 3.7) * 6

            -- 外层粗闪电（暗红色）
            nvgBeginPath(vg)
            nvgMoveTo(vg, x1, y1)
            nvgLineTo(vg, mx, my)
            nvgLineTo(vg, x2, y2)
            nvgStrokeColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 120))
            nvgStrokeWidth(vg, 3)
            nvgStroke(vg)

            -- 内层细闪电（白色）
            nvgBeginPath(vg)
            nvgMoveTo(vg, x1, y1)
            nvgLineTo(vg, mx, my)
            nvgLineTo(vg, x2, y2)
            nvgStrokeColor(vg, nvgRGBA(255, 200, 180, 200))
            nvgStrokeWidth(vg, 1.2)
            nvgStroke(vg)

            -- 闪电末端火花
            nvgBeginPath(vg)
            nvgCircle(vg, x2, y2, 2.5)
            nvgFillColor(vg, nvgRGBA(255, 220, 200, 180))
            nvgFill(vg)
        end

        -- 高光点
        nvgBeginPath(vg)
        nvgCircle(vg, cx - ballRadius * 0.3, cy - ballRadius * 0.3, 3)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, 160))
        nvgFill(vg)

        -- 阶段特效仍然渲染（不受翻转影响的部分直接在这里结束）
        if phase >= 2 then
            local ringR = ballRadius * 1.6 + math.sin(t * 3) * 5
            nvgBeginPath(vg)
            nvgCircle(vg, cx, cy, ringR)
            nvgStrokeColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 60))
            nvgStrokeWidth(vg, 1.5)
            nvgStroke(vg)
        end

        return  -- 变形球状态下不渲染人形
    end

    -- ========== 以下为人形渲染 ==========

    -- 动画参数
    local breathe = math.sin(t * 3) * 0.6
    local legOffset = 0
    local armBob = 0

    if cloneState == "run" then
        legOffset = math.sin(cloneFrame * 1.8) * 8
        armBob = math.sin(cloneFrame * 1.8 + 1) * 4
    elseif cloneState == "jump" then
        legOffset = 5
    elseif cloneState == "fall" then
        legOffset = -5
    end

    -- 使用 nvgSave/Restore 实现朝向翻转
    nvgSave(vg)
    if not facingRight then
        nvgTranslate(vg, x + w, 0)
        nvgScale(vg, -1, 1)
        nvgTranslate(vg, -x, 0)
    end

    local headRadius = 11
    local shoulderSize = 9
    local torsoTop = y + 26
    local torsoHeight = 14
    local legTop = torsoTop + torsoHeight
    local centerX = x + w / 2

    -- ========== 腿部 ==========
    local legSpacing = 5

    -- 左腿
    local leftLegX = centerX - legSpacing
    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 4, legTop + legOffset, 8, 8, 2)
    nvgFillColor(vg, nvgRGBA(CL.INNER[1], CL.INNER[2], CL.INNER[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 5, legTop + 7 + legOffset, 10, 8, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 3, legTop + 8 + legOffset, 4, 3, 1)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 180))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 5, legTop + 14 + legOffset, 12, 6, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, leftLegX + 4, legTop + 17 + legOffset, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)

    -- 右腿
    local rightLegX = centerX + legSpacing
    local rLegOff = -legOffset
    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 4, legTop + rLegOff, 8, 8, 2)
    nvgFillColor(vg, nvgRGBA(CL.INNER[1], CL.INNER[2], CL.INNER[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 5, legTop + 7 + rLegOff, 10, 8, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 3, legTop + 8 + rLegOff, 4, 3, 1)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 180))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 7, legTop + 14 + rLegOff, 12, 6, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, rightLegX + 2, legTop + 17 + rLegOff, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)

    -- ========== 躯干 ==========
    local tY = torsoTop + breathe

    -- 下腹（内衬色）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 7, tY + 4, 14, 6, 3)
    nvgFillColor(vg, nvgRGBA(CL.INNER[1], CL.INNER[2], CL.INNER[3], 255))
    nvgFill(vg)

    -- 胸甲
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 9, tY - 2, 18, 10, 4)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)

    -- 胸甲高光
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 5, tY, 10, 4, 2)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 200))
    nvgFill(vg)

    -- 胸口核心（红色发光）
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, tY + 3, 2.5)
    nvgFillColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, centerX, tY + 3, 5, CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 100)

    -- ========== 肩甲 ==========
    local shoulderY = tY + 1

    -- 左肩
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 11, shoulderY, shoulderSize)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 13, shoulderY - 2, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 180))
    nvgFill(vg)

    -- 右肩（随手臂炮摆动）
    local rShoulderX = centerX + 11
    local rShoulderY = shoulderY + armBob
    nvgBeginPath(vg)
    nvgCircle(vg, rShoulderX, rShoulderY, shoulderSize)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, rShoulderX - 2, rShoulderY - 2, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_LIGHT[1], CL.SUIT_LIGHT[2], CL.SUIT_LIGHT[3], 180))
    nvgFill(vg)

    -- ========== 手臂炮 ==========
    local armY = tY - 4 + armBob
    local armRotAngle = 0

    if aimAngle == 45 then
        armY = tY - 10
        armRotAngle = -0.7
    elseif aimAngle == 90 then
        armY = tY - 14
        armRotAngle = -1.57
    elseif aimAngle == -45 then
        armY = tY + 4
        armRotAngle = 0.7
    elseif aimAngle == -90 then
        armY = tY + 8
        armRotAngle = 1.57
    end

    nvgSave(vg)
    local armPivotX = centerX + 8
    local armPivotY = armY + 4
    nvgTranslate(vg, armPivotX, armPivotY)
    nvgRotate(vg, armRotAngle)
    nvgTranslate(vg, -armPivotX, -armPivotY)

    -- 炮身
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX + 8, armY, 16, 8, 4)
    nvgFillColor(vg, nvgRGBA(CL.ARM[1], CL.ARM[2], CL.ARM[3], 255))
    nvgFill(vg)
    -- 炮身高光
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX + 10, armY + 1, 8, 2, 1)
    nvgFillColor(vg, nvgRGBA(CL.ARM_LIGHT[1], CL.ARM_LIGHT[2], CL.ARM_LIGHT[3], 200))
    nvgFill(vg)
    -- 炮口发光
    local muzzleGlow = math.sin(t * 8) * 0.3 + 0.7
    nvgBeginPath(vg)
    nvgCircle(vg, centerX + 24, armY + 4, 3)
    nvgFillColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, centerX + 24, armY + 4, 6, CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], math.floor(100 * muzzleGlow))

    nvgRestore(vg)

    -- ========== 头盔 ==========
    local headY = y + 2 + breathe * 0.5

    -- 头盔主体
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, headY + headRadius, headRadius)
    nvgFillColor(vg, nvgRGBA(CL.HELMET[1], CL.HELMET[2], CL.HELMET[3], 255))
    nvgFill(vg)
    -- 头盔高光
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX - 3, headY + 6, 5, 3)
    nvgFillColor(vg, nvgRGBA(CL.HELMET_LIGHT[1], CL.HELMET_LIGHT[2], CL.HELMET_LIGHT[3], 180))
    nvgFill(vg)

    -- Y形面罩（红色发光）
    nvgBeginPath(vg)
    nvgMoveTo(vg, centerX - 6, headY + 6)
    nvgLineTo(vg, centerX - 1, headY + 12)
    nvgLineTo(vg, centerX + 1, headY + 12)
    nvgLineTo(vg, centerX + 6, headY + 6)
    nvgLineTo(vg, centerX + 4, headY + 8)
    nvgLineTo(vg, centerX + 1.5, headY + 13)
    nvgLineTo(vg, centerX + 1.5, headY + 18)
    nvgLineTo(vg, centerX - 1.5, headY + 18)
    nvgLineTo(vg, centerX - 1.5, headY + 13)
    nvgLineTo(vg, centerX - 4, headY + 8)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, centerX, headY + 12, 10, CL.VISOR_GLOW[1], CL.VISOR_GLOW[2], CL.VISOR_GLOW[3], 120)

    -- 头盔侧面装饰
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 9, headY + 10, 3)
    nvgCircle(vg, centerX + 9, headY + 10, 3)
    nvgFillColor(vg, nvgRGBA(CL.SUIT_MAIN[1], CL.SUIT_MAIN[2], CL.SUIT_MAIN[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 9, headY + 10, 1.5)
    nvgCircle(vg, centerX + 9, headY + 10, 1.5)
    nvgFillColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 255))
    nvgFill(vg)

    -- 恢复翻转变换
    nvgRestore(vg)

    -- ========== 阶段特效（不受翻转影响） ==========
    -- 阶段2+：X寄生能量脉动光环
    if phase >= 2 then
        local ringR = w * 0.55 + math.sin(t * 3) * 5
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, ringR)
        nvgStrokeColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 60))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)
    end

    -- 阶段3+：双肩能量火焰
    if phase >= 3 then
        for side = -1, 1, 2 do
            local flameX = cx + side * 14
            local flameY = y + 26
            for fi = 1, 4 do
                local fy = flameY - fi * 4 - math.sin(t * 6 + fi) * 3
                local fr = 4 - fi * 0.7
                local fa = math.max(0, 200 - fi * 50)
                DrawGlow(vg, flameX, fy, fr * 2, CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], fa)
            end
        end
    end

    -- 阶段4：终极红色光柱 + X标记
    if phase >= 4 then
        -- 从脚下射出的光柱
        local beamW = 3 + math.sin(t * 10) * 1.5
        nvgBeginPath(vg)
        nvgRect(vg, cx - beamW, y + h, beamW * 2, 20)
        local beamGrad = nvgLinearGradient(vg, cx, y + h, cx, y + h + 20,
            nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 120),
            nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 0))
        nvgFillPaint(vg, beamGrad)
        nvgFill(vg)

        -- X 标记（在头顶）
        local xSize = 8
        local xY = y - 6
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - xSize, xY - xSize)
        nvgLineTo(vg, cx + xSize, xY + xSize)
        nvgMoveTo(vg, cx + xSize, xY - xSize)
        nvgLineTo(vg, cx - xSize, xY + xSize)
        nvgStrokeColor(vg, nvgRGBA(CL.VISOR[1], CL.VISOR[2], CL.VISOR[3], 180 + math.sin(t * 5) * 50))
        nvgStrokeWidth(vg, 2.5)
        nvgStroke(vg)
    end
end

-- ====================================================================
-- 渲染分发表
-- ====================================================================
local DRAW_FUNCS = {
    [1] = DrawBoss1, [2] = DrawBoss2, [3] = DrawBoss3,
    [4] = DrawBoss4, [5] = DrawBoss5, [6] = DrawBoss6,
    [7] = DrawBoss7, [8] = DrawBoss8, [9] = DrawBoss9,
    [10] = DrawBoss10,
}

-- ====================================================================
-- 主渲染入口
-- ====================================================================
function M.DrawStageBoss(vg, x, y, enemy)
    local stage = enemy.bossStage or 1
    local w, h = enemy.width, enemy.height
    local c = enemy.color or {200, 50, 50}
    local ac = enemy.accentColor or {255, 150, 100}
    local cx, cy = x + w / 2, y + h / 2
    local t = enemy.flyPhase or 0
    local pulse = 1 + 0.1 * math.sin(t * 5)

    -- 隐身状态：半透明
    if enemy.stealthActive then
        nvgGlobalAlpha(vg, 0.2 + math.sin(t * 8) * 0.1)
    end

    -- 阶段转换白光闪烁
    if enemy.phaseTransitioning then
        local flash = math.sin(t * 20) * 0.5 + 0.5
        DrawGlow(vg, cx, cy, w * 1.5, 255, 255, 255, 200 * flash)
    end

    -- 外层光晕
    DrawGlow(vg, cx, cy, w * 0.9, c[1], c[2], c[3], 50)
    DrawGlow(vg, cx, cy, w * 0.6 * pulse, c[1], c[2], c[3], 80)

    -- 分发到具体BOSS渲染
    local drawFn = DRAW_FUNCS[stage]
    if drawFn then
        drawFn(vg, x, y, w, h, c, ac, cx, cy, t, pulse, enemy)
    end

    -- SA-X 克隆体激光（Boss 10 专用：单色单方向，从枪口发射）
    if enemy.cloneLaserActive and stage == 10 then
        local laserRange = 600
        local laserW = 18
        local laserTimer = enemy.cloneLaserTimer or 0
        local isRed = enemy.cloneLaserIsRed
        local RED = {255, 60, 60}
        local BLUE = {60, 120, 255}
        local lc = isRed and RED or BLUE

        -- 计算枪口位置（与 StageBoss.lua 的 GetCloneMuzzlePos 对应）
        local facingDir = (enemy.direction or 1) > 0 and 1 or -1
        local cloneAimAngle = enemy.cloneAimAngle or 0
        local muzzleX, muzzleY
        if cloneAimAngle == 45 then
            muzzleX = cx + facingDir * 20; muzzleY = y + 20 - 14
        elseif cloneAimAngle == 90 then
            muzzleX = cx + facingDir * 4; muzzleY = y + 20 - 20
        elseif cloneAimAngle == -45 then
            muzzleX = cx + facingDir * 20; muzzleY = y + 20 + 8
        else
            muzzleX = cx + facingDir * 24; muzzleY = y + 20 + 4
        end

        -- 计算方向向量
        local dirX, dirY
        if cloneAimAngle == 45 then
            local v = 0.7071; dirX = facingDir * v; dirY = -v
        elseif cloneAimAngle == 90 then
            dirX = 0; dirY = -1
        elseif cloneAimAngle == -45 then
            local v = 0.7071; dirX = facingDir * v; dirY = v
        else
            dirX = facingDir; dirY = 0
        end

        local laserAlpha = 255
        if laserTimer < 0.3 then
            laserAlpha = math.floor(255 * (laserTimer / 0.3) * (0.5 + 0.5 * math.sin(t * 30)))
        end
        local widthPulse = 1.0 + math.sin(t * 20) * 0.1
        local curLaserW = laserW * widthPulse

        -- 使用 nvgSave/Restore + 旋转来渲染任意角度激光
        nvgSave(vg)
        local laserAngle = math.atan(dirY, dirX)
        nvgTranslate(vg, muzzleX, muzzleY)
        nvgRotate(vg, laserAngle)

        -- 外层光晕
        local outerW = curLaserW * 2.5
        local outerGrad = nvgLinearGradient(vg, 0, 0, laserRange, 0,
            nvgRGBA(lc[1], lc[2], lc[3], math.floor(laserAlpha * 0.3)),
            nvgRGBA(lc[1], lc[2], lc[3], 0))
        nvgBeginPath(vg)
        nvgRect(vg, 0, -outerW / 2, laserRange, outerW)
        nvgFillPaint(vg, outerGrad)
        nvgFill(vg)

        -- 主激光束
        local mainGrad = nvgLinearGradient(vg, 0, 0, laserRange, 0,
            nvgRGBA(lc[1], lc[2], lc[3], laserAlpha),
            nvgRGBA(lc[1], lc[2], lc[3], 0))
        nvgBeginPath(vg)
        nvgRect(vg, 0, -curLaserW / 2, laserRange, curLaserW)
        nvgFillPaint(vg, mainGrad)
        nvgFill(vg)

        -- 中心高亮线
        nvgBeginPath(vg)
        nvgRect(vg, 0, -2.5, laserRange * 0.85, 5)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, math.floor(laserAlpha * 0.7)))
        nvgFill(vg)

        -- 激光电弧
        for i = 1, 6 do
            local jitter = math.sin(t * 25 + i * 3.7) * (curLaserW * 0.6)
            nvgBeginPath(vg)
            nvgCircle(vg, laserRange * (i / 7), jitter, 3)
            nvgFillColor(vg, nvgRGBA(math.min(255, lc[1] + 80), math.min(255, lc[2] + 80), math.min(255, lc[3] + 80), math.floor(laserAlpha * 0.5)))
            nvgFill(vg)
        end

        nvgRestore(vg)

        -- 枪口发射火花
        DrawGlow(vg, muzzleX, muzzleY, 12, lc[1], lc[2], lc[3], math.floor(laserAlpha * 0.6))
        nvgBeginPath(vg)
        nvgCircle(vg, muzzleX, muzzleY, 4)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, math.floor(laserAlpha * 0.8)))
        nvgFill(vg)
    end

    -- 护盾效果（通用）
    if enemy.shieldActive then
        local sp = math.sin((enemy.shieldTimer or 0) * 10) * 0.1 + 1
        DrawGlow(vg, cx, cy, w * 0.6 * sp, 100, 200, 255, 150)
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, w * 0.45 * sp)
        nvgStrokeColor(vg, nvgRGBA(100, 200, 255, 180))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    -- 恢复alpha
    if enemy.stealthActive then
        nvgGlobalAlpha(vg, 1.0)
    end
end

-- ====================================================================
-- BOSS 血量条（豪华版）
-- ====================================================================
function M.DrawStageBossHealthBar(vg, enemy, screenW, offsetY)
    if not enemy or enemy.dead then return end

    local bossName = enemy.bossName or "BOSS"
    local hpRatio = enemy.health / enemy.maxHealth
    local barW = 300
    local barH = 16
    local barX = (screenW - barW) / 2
    local barY = 24 + (offsetY or 0)

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX - 2, barY - 2, barW + 4, barH + 4, 4)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 180))
    nvgFill(vg)

    -- 血条
    local r = math.floor(255 * (1 - hpRatio) + 80 * hpRatio)
    local g = math.floor(60 * (1 - hpRatio) + 200 * hpRatio)
    local b = math.floor(60 * (1 - hpRatio) + 80 * hpRatio)
    local hpGrad = nvgLinearGradient(vg, barX, barY, barX + barW * hpRatio, barY,
        nvgRGBA(r, g, b, 255), nvgRGBA(r - 30, g - 20, b - 10, 255))
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX, barY, barW * hpRatio, barH, 3)
    nvgFillPaint(vg, hpGrad)
    nvgFill(vg)

    -- 高光条
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX, barY, barW * hpRatio, barH * 0.4, 3)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 40))
    nvgFill(vg)

    -- 边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX - 1, barY - 1, barW + 2, barH + 2, 4)
    nvgStrokeColor(vg, nvgRGBA(200, 200, 200, 200))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- BOSS名称
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 14)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_BOTTOM)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 230))
    nvgText(vg, screenW / 2, barY - 4, bossName)

    -- 阶段指示
    if enemy.phase and enemy.phase > 1 then
        nvgFontSize(vg, 11)
        nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(255, 200, 100, 220))
        nvgText(vg, barX + barW + 8, barY + barH / 2, "P" .. enemy.phase)
    end
end

-- ====================================================================
-- BOSS 出场警告动画
-- ====================================================================
function M.DrawBossWarning(vg, screenW, screenH, timer, duration, bossName)
    local progress = timer / duration
    if progress > 1 then return end

    -- 红色半透明遮罩
    local overlayAlpha = math.sin(progress * math.pi) * 80
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenW, screenH)
    nvgFillColor(vg, nvgRGBA(150, 0, 0, overlayAlpha))
    nvgFill(vg)

    -- 警告条纹（上下）
    local stripeH = 40
    local stripeAlpha = math.sin(progress * math.pi) * 200
    for _, sy in ipairs({screenH * 0.35, screenH * 0.55}) do
        nvgBeginPath(vg)
        nvgRect(vg, 0, sy, screenW, stripeH)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, stripeAlpha * 0.7))
        nvgFill(vg)

        -- 红黄交替条纹
        local stripeW = 30
        local scrollOffset = (timer * 200) % (stripeW * 2)
        for sx = -stripeW * 2, screenW + stripeW, stripeW * 2 do
            nvgBeginPath(vg)
            nvgMoveTo(vg, sx + scrollOffset, sy)
            nvgLineTo(vg, sx + stripeW + scrollOffset, sy)
            nvgLineTo(vg, sx + stripeW * 0.6 + scrollOffset, sy + stripeH)
            nvgLineTo(vg, sx - stripeW * 0.4 + scrollOffset, sy + stripeH)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(255, 200, 0, stripeAlpha * 0.3))
            nvgFill(vg)
        end
    end

    -- "WARNING" 文字
    if progress < 0.8 then
        local textAlpha = math.min(1, progress * 3) * 255
        local textScale = 0.8 + math.sin(timer * 8) * 0.05
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 36 * textScale)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(255, 50, 50, textAlpha))
        nvgText(vg, screenW / 2, screenH * 0.42, "!! WARNING !!")

        -- BOSS名称
        nvgFontSize(vg, 22)
        nvgFillColor(vg, nvgRGBA(255, 220, 100, textAlpha * 0.9))
        nvgText(vg, screenW / 2, screenH * 0.58, bossName or "BOSS")
    end
end

return M
