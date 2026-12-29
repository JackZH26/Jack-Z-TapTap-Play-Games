-- ========================================
-- PlayerRenderer.lua
-- 玩家渲染模块（萨姆斯角色绘制）
-- ========================================

local M = {}

-- 外部依赖（初始化时注入）
local COLORS = nil
local getPlayer = nil
local getBgTime = nil
local WorldToScreen = nil
local DrawGlow = nil
local CreateParticles = nil
local BuffEffects = nil

-- ========================================
-- 初始化
-- ========================================
function M.Init(params)
    COLORS = params.COLORS
    getPlayer = params.getPlayer
    getBgTime = params.getBgTime
    WorldToScreen = params.WorldToScreen
    DrawGlow = params.DrawGlow
    CreateParticles = params.CreateParticles
    BuffEffects = params.BuffEffects
end

-- ========================================
-- 主绘制函数
-- ========================================
function M.DrawPlayer(vg)
    local player = getPlayer()
    local bgTime = getBgTime()

    -- 防御性检查：确保 player 对象及其关键属性存在
    if not player or not player.x or not player.y then return end

    local screenX, screenY = WorldToScreen(player.x, player.y)

    -- 无敌闪烁（防御性检查：确保 invincible 不为 nil）
    -- 冰冻状态下不闪烁，保持可见以显示冰冻效果
    local invincible = player.invincible or 0
    local isFrozen = (player.frozen or 0) > 0
    if invincible > 0 and not isFrozen and math.floor(invincible * 10) % 2 == 0 then
        return
    end

    -- 保存状态
    nvgSave(vg)

    -- 翻转处理
    local centerX = screenX + player.width / 2
    local centerY = screenY + player.height / 2
    nvgTranslate(vg, centerX, centerY)
    if player.facing < 0 then
        nvgScale(vg, -1, 1)
    end

    -- 旋转跳跃动画
    if player.isSpinJumping then
        nvgRotate(vg, player.spinRotation * math.pi / 180)
        local glowPulse = math.sin(bgTime * 15) * 0.3 + 0.7
        DrawGlow(vg, 0, 0, 35, COLORS.VISOR[1], COLORS.VISOR[2], COLORS.VISOR[3], 50 * glowPulse)
    end

    nvgTranslate(vg, -centerX, -centerY)

    -- 根据状态选择绘制函数
    if player.isMorphBall then
        M.DrawSamusSpinBall(vg, screenX, screenY, player, bgTime)
    elseif player.state == "ledge_grab" or player.state == "ledge_climb" then
        M.DrawSamusLedgeGrab(vg, screenX, screenY, player.state, player.ledgeClimbProgress, player, bgTime)
    elseif player.isSpinJumping then
        M.DrawSamusSpinBall(vg, screenX, screenY, player, bgTime)
    elseif player.state == "crouch" then
        M.DrawSamusCrouch(vg, screenX, screenY, player, bgTime)
    else
        M.DrawSamus(vg, screenX, screenY, player.state, player.animFrame, player, bgTime)
    end

    -- 绘制瞄准指示器
    if player.aimAngle ~= 0 and not player.isMorphBall and not player.isSpinJumping then
        M.DrawAimIndicator(vg, screenX, screenY, player)
    end

    nvgRestore(vg)

    -- Buff 视觉效果
    if BuffEffects then
        BuffEffects.DrawPlayerEffects(vg, player, screenX, screenY, bgTime)
    end
end

-- ========================================
-- 旋转跳跃时的蜷缩球形态
-- ========================================
function M.DrawSamusSpinBall(vg, x, y, player, bgTime)
    local C = COLORS
    local w = player.width
    local h = player.height

    local centerX = x + w / 2
    local centerY = y + h / 2
    local ballRadius = 18

    -- 外层能量光环
    local glowPulse = math.sin(bgTime * 12) * 0.3 + 0.7
    DrawGlow(vg, centerX, centerY, ballRadius * 2.5, C.VISOR[1], C.VISOR[2], C.VISOR[3], 60 * glowPulse)

    -- 球体主体
    local gradient = nvgRadialGradient(vg,
        centerX - 3, centerY - 3,
        0, ballRadius * 1.2,
        nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 255),
        nvgRGBA(C.SUIT_ORANGE_DARK[1], C.SUIT_ORANGE_DARK[2], C.SUIT_ORANGE_DARK[3], 255))
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, ballRadius)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 球体轮廓
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, ballRadius)
    nvgStrokeColor(vg, nvgRGBA(C.SUIT_ORANGE_DARK[1] - 20, C.SUIT_ORANGE_DARK[2] - 20, C.SUIT_ORANGE_DARK[3] - 20, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 旋转的装甲纹理线条
    local rotRad = player.spinRotation * math.pi / 180

    nvgSave(vg)
    nvgTranslate(vg, centerX, centerY)
    nvgRotate(vg, rotRad)

    -- 中间黄色装甲带
    nvgBeginPath(vg)
    nvgRect(vg, -ballRadius + 2, -3, ballRadius * 2 - 4, 6)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgFill(vg)

    -- 装甲带高光
    nvgBeginPath(vg)
    nvgRect(vg, -ballRadius + 4, -2, ballRadius * 2 - 8, 2)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW_LIGHT[1], C.SUIT_YELLOW_LIGHT[2], C.SUIT_YELLOW_LIGHT[3], 180))
    nvgFill(vg)

    nvgRestore(vg)

    -- 中心绿色能量核心
    local corePulse = math.sin(bgTime * 8) * 0.2 + 0.8
    DrawGlow(vg, centerX, centerY, 8, C.VISOR[1], C.VISOR[2], C.VISOR[3], 150 * corePulse)

    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, 4)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)

    -- 高光点
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 5, centerY - 5, 3)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 120))
    nvgFill(vg)

    -- 旋转时的运动模糊/残影效果
    local trailAlpha = 40
    for i = 1, 3 do
        local trailAngle = rotRad - i * 0.3
        local trailX = centerX + math.cos(trailAngle) * 3
        local trailY = centerY + math.sin(trailAngle) * 3
        nvgBeginPath(vg)
        nvgCircle(vg, trailX, trailY, ballRadius - i * 2)
        nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], trailAlpha - i * 10))
        nvgFill(vg)
    end

    -- 能量粒子轨迹
    for i = 0, 5 do
        local particleAngle = rotRad + i * math.pi / 3
        local particleDist = ballRadius + 4 + math.sin(bgTime * 10 + i) * 2
        local px = centerX + math.cos(particleAngle) * particleDist
        local py = centerY + math.sin(particleAngle) * particleDist

        nvgBeginPath(vg)
        nvgCircle(vg, px, py, 2)
        nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 150))
        nvgFill(vg)
    end
end

-- ========================================
-- 球体模式（Morph Ball）
-- ========================================
function M.DrawMorphBall(vg, x, y, player, bgTime)
    local C = COLORS

    local centerX = x + player.width / 2
    local centerY = y + player.height / 2
    local ballRadius = player.morphBallRadius

    -- 外层能量光环
    local glowPulse = math.sin(bgTime * 10) * 0.3 + 0.7
    DrawGlow(vg, centerX, centerY, ballRadius * 2.5, C.VISOR[1], C.VISOR[2], C.VISOR[3], 50 * glowPulse)

    -- 球体主体
    local gradient = nvgRadialGradient(vg,
        centerX - 2, centerY - 2,
        0, ballRadius * 1.3,
        nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 255),
        nvgRGBA(C.SUIT_ORANGE_DARK[1], C.SUIT_ORANGE_DARK[2], C.SUIT_ORANGE_DARK[3], 255))
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, ballRadius)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 球体轮廓
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, ballRadius)
    nvgStrokeColor(vg, nvgRGBA(C.SUIT_ORANGE_DARK[1] - 30, C.SUIT_ORANGE_DARK[2] - 30, C.SUIT_ORANGE_DARK[3] - 30, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 旋转的装甲纹理
    local rotRad = player.morphBallRotation * math.pi / 180

    nvgSave(vg)
    nvgTranslate(vg, centerX, centerY)
    nvgRotate(vg, rotRad)

    -- 中间黄色装甲带
    nvgBeginPath(vg)
    nvgRect(vg, -ballRadius + 2, -2, ballRadius * 2 - 4, 4)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgFill(vg)

    -- 垂直装甲带
    nvgBeginPath(vg)
    nvgRect(vg, -2, -ballRadius + 2, 4, ballRadius * 2 - 4)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 200))
    nvgFill(vg)

    nvgRestore(vg)

    -- 中心绿色能量核心
    local corePulse = math.sin(bgTime * 6) * 0.2 + 0.8
    DrawGlow(vg, centerX, centerY, 6, C.VISOR[1], C.VISOR[2], C.VISOR[3], 180 * corePulse)

    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, 3)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)

    -- 高光点
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 4, centerY - 4, 2)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 150))
    nvgFill(vg)

    -- 滚动时产生地面粒子
    if player.onGround and math.abs(player.vx) > 50 then
        local trailAlpha = math.min(80, math.abs(player.vx) / 3)
        for i = 1, 2 do
            local trailX = centerX - player.facing * (i * 4)
            nvgBeginPath(vg)
            nvgCircle(vg, trailX, centerY + ballRadius - 2, 2)
            nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], trailAlpha - i * 20))
            nvgFill(vg)
        end
    end

    -- 空中时显示能量轨迹
    if not player.onGround then
        for i = 0, 3 do
            local trailAngle = rotRad + i * math.pi / 2
            local trailDist = ballRadius + 3
            local px = centerX + math.cos(trailAngle) * trailDist
            local py = centerY + math.sin(trailAngle) * trailDist

            nvgBeginPath(vg)
            nvgCircle(vg, px, py, 1.5)
            nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 120))
            nvgFill(vg)
        end
    end
end

-- ========================================
-- 下蹲状态的萨姆斯
-- ========================================
function M.DrawSamusCrouch(vg, x, y, player, bgTime)
    local C = COLORS
    local w = player.width
    local h = player.crouchHeight

    local breathe = math.sin(bgTime * 2) * 0.3
    local centerX = x + w / 2
    local baseY = y

    -- 腿部（蜷缩状态）
    local legY = baseY + 20

    -- 左腿
    nvgBeginPath(vg)
    nvgMoveTo(vg, centerX - 8, legY)
    nvgLineTo(vg, centerX - 12, legY + 8)
    nvgLineTo(vg, centerX - 6, legY + 14)
    nvgStrokeColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgStrokeWidth(vg, 7)
    nvgLineCap(vg, NVG_ROUND)
    nvgStroke(vg)

    -- 左靴
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 15, legY + 10, 12, 8, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    -- 右腿
    nvgBeginPath(vg)
    nvgMoveTo(vg, centerX + 8, legY)
    nvgLineTo(vg, centerX + 12, legY + 8)
    nvgLineTo(vg, centerX + 6, legY + 14)
    nvgStrokeColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgStrokeWidth(vg, 7)
    nvgLineCap(vg, NVG_ROUND)
    nvgStroke(vg)

    -- 右靴
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX + 3, legY + 10, 12, 8, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    -- 躯干（压缩）
    local torsoY = baseY + 8 + breathe

    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 11, torsoY, 22, 14, 5)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    -- 躯干高光
    nvgBeginPath(vg)
    nvgRect(vg, centerX - 7, torsoY + 2, 14, 4)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    -- 胸甲绿色发光点
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, torsoY + 7, 2.5)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, centerX, torsoY + 7, 5, C.VISOR[1], C.VISOR[2], C.VISOR[3], 80)

    -- 肩甲（下压）
    local shoulderY = torsoY + 3

    -- 左肩甲
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 15, shoulderY + 4, 8)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 17, shoulderY + 2, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    -- 右肩甲
    nvgBeginPath(vg)
    nvgCircle(vg, centerX + 15, shoulderY + 4, 8)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, centerX + 13, shoulderY + 2, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    -- 手臂炮（前伸）
    local armY = torsoY + 5
    local armAngle = player.aimAngle * math.pi / 180

    nvgSave(vg)
    local armPivotX = centerX + 11
    nvgTranslate(vg, armPivotX, armY)
    nvgRotate(vg, -armAngle)
    nvgTranslate(vg, -armPivotX, -armY)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, armPivotX, armY - 4, 18, 9, 4)
    nvgFillColor(vg, nvgRGBA(C.SUIT_CYAN[1], C.SUIT_CYAN[2], C.SUIT_CYAN[3], 255))
    nvgFill(vg)

    -- 炮口发光
    local muzzleX = armPivotX + 16
    nvgBeginPath(vg)
    nvgCircle(vg, muzzleX, armY, 3.5)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, muzzleX, armY, 7, C.VISOR[1], C.VISOR[2], C.VISOR[3], 100)

    nvgRestore(vg)

    -- 头盔（低头姿势）
    local headY = baseY + breathe * 0.5

    nvgBeginPath(vg)
    nvgCircle(vg, centerX, headY + 7, 9)
    nvgFillColor(vg, nvgRGBA(C.SUIT_RED[1], C.SUIT_RED[2], C.SUIT_RED[3], 255))
    nvgFill(vg)

    -- 面罩（Y形发光）
    nvgBeginPath(vg)
    nvgMoveTo(vg, centerX - 4, headY + 5)
    nvgLineTo(vg, centerX, headY + 8)
    nvgLineTo(vg, centerX + 4, headY + 4)
    nvgMoveTo(vg, centerX, headY + 8)
    nvgLineTo(vg, centerX, headY + 13)
    nvgStrokeColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgStrokeWidth(vg, 2.5)
    nvgLineCap(vg, NVG_ROUND)
    nvgStroke(vg)

    DrawGlow(vg, centerX, headY + 8, 8, C.VISOR_GLOW[1], C.VISOR_GLOW[2], C.VISOR_GLOW[3], 80)
end

-- ========================================
-- 边缘攀爬状态的萨姆斯
-- ========================================
function M.DrawSamusLedgeGrab(vg, x, y, state, progress, player, bgTime)
    local C = COLORS
    local w = player.width
    local h = player.height

    local grabOffset = 0
    if state == "ledge_climb" then
        grabOffset = -progress * 26
    end

    local bodyY = y + grabOffset

    -- 手臂（抓住边缘）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + w/2 - 6, bodyY - 6, 18, 10, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    -- 头盔
    nvgBeginPath(vg)
    nvgCircle(vg, x + w/2, bodyY + 12, 10)
    nvgFillColor(vg, nvgRGBA(C.SUIT_RED[1], C.SUIT_RED[2], C.SUIT_RED[3], 255))
    nvgFill(vg)

    -- 面罩发光
    nvgBeginPath(vg)
    nvgCircle(vg, x + w/2, bodyY + 12, 4)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, x + w/2, bodyY + 12, 8, C.VISOR[1], C.VISOR[2], C.VISOR[3], 100)

    -- 躯干（悬挂姿势）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + w/2 - 10, bodyY + 18, 20, 22, 5)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    -- 腿（悬空摆动）
    local legSwing = math.sin(bgTime * 3) * 6

    -- 左腿
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + w/2 - 7, bodyY + 40)
    nvgLineTo(vg, x + w/2 - 9 + legSwing, bodyY + 60)
    nvgStrokeColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgStrokeWidth(vg, 7)
    nvgStroke(vg)

    -- 右腿
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + w/2 + 7, bodyY + 40)
    nvgLineTo(vg, x + w/2 + 9 - legSwing, bodyY + 60)
    nvgStrokeColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgStrokeWidth(vg, 7)
    nvgStroke(vg)

    -- 手臂炮（悬空）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + w/2 + 10, bodyY + 20, 12, 8, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_CYAN[1], C.SUIT_CYAN[2], C.SUIT_CYAN[3], 255))
    nvgFill(vg)

    -- 绿色能量指示
    DrawGlow(vg, x + w/2, bodyY + 25, 20, C.VISOR[1], C.VISOR[2], C.VISOR[3], 40)
end

-- ========================================
-- 标准萨姆斯绘制
-- ========================================
function M.DrawSamus(vg, x, y, state, frame, player, bgTime)
    local C = COLORS
    local w = player.width
    local h = player.height

    -- 动画偏移
    local breathe = math.sin(bgTime * 3) * 0.6
    local legOffset = 0
    local armBob = 0

    if state == "run" then
        legOffset = math.sin(frame * 1.8) * 8
        armBob = math.sin(frame * 1.8 + 1) * 4
    elseif state == "jump" then
        legOffset = 5
    elseif state == "fall" then
        legOffset = -5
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
    local leftLegOffset = legOffset
    local leftLegX = centerX - legSpacing

    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 4, legTop + leftLegOffset, 8, 8, 2)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 5, legTop + 7 + leftLegOffset, 10, 8, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 3, legTop + 8 + leftLegOffset, 4, 3, 1)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, leftLegX - 5, legTop + 14 + leftLegOffset, 12, 6, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, leftLegX + 4, legTop + 17 + leftLegOffset, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgEllipse(vg, leftLegX - 1, legTop + 15 + leftLegOffset, 3, 2)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 150))
    nvgFill(vg)

    -- 右腿
    local rightLegOffset = -legOffset
    local rightLegX = centerX + legSpacing

    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 4, legTop + rightLegOffset, 8, 8, 2)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 5, legTop + 7 + rightLegOffset, 10, 8, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 3, legTop + 8 + rightLegOffset, 4, 3, 1)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, rightLegX - 7, legTop + 14 + rightLegOffset, 12, 6, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, rightLegX + 2, legTop + 17 + rightLegOffset, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgEllipse(vg, rightLegX - 2, legTop + 15 + rightLegOffset, 3, 2)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 150))
    nvgFill(vg)

    -- ========== 躯干 ==========
    local tY = torsoTop + breathe

    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 7, tY + 4, 14, 6, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_YELLOW[1], C.SUIT_YELLOW[2], C.SUIT_YELLOW[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 9, tY - 2, 18, 10, 4)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - 5, tY, 10, 4, 2)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 200))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, centerX, tY + 3, 2.5)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, centerX, tY + 3, 5, C.VISOR[1], C.VISOR[2], C.VISOR[3], 100)

    -- ========== 肩甲 ==========
    local shoulderY = tY + 1

    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 11, shoulderY, shoulderSize)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 13, shoulderY - 2, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    local rShoulderX = centerX + 11
    local rShoulderY = shoulderY + armBob
    nvgBeginPath(vg)
    nvgCircle(vg, rShoulderX, rShoulderY, shoulderSize)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, rShoulderX - 2, rShoulderY - 2, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE_LIGHT[1], C.SUIT_ORANGE_LIGHT[2], C.SUIT_ORANGE_LIGHT[3], 180))
    nvgFill(vg)

    -- ========== 手臂炮 ==========
    local armY = tY - 4 + armBob
    local armAngle = 0

    if player.aimAngle == 45 then
        armY = tY - 10
        armAngle = -0.7
    elseif player.aimAngle == 90 then
        armY = tY - 14
        armAngle = -1.57
    elseif player.aimAngle == -45 then
        armY = tY + 4
        armAngle = 0.7
    elseif player.aimAngle == -90 then
        armY = tY + 8
        armAngle = 1.57
    end

    nvgSave(vg)
    local armPivotX = centerX + 8
    local armPivotY = armY + 4
    nvgTranslate(vg, armPivotX, armPivotY)
    nvgRotate(vg, armAngle)
    nvgTranslate(vg, -armPivotX, -armPivotY)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX + 8, armY, 16, 8, 4)
    nvgFillColor(vg, nvgRGBA(C.SUIT_CYAN[1], C.SUIT_CYAN[2], C.SUIT_CYAN[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX + 10, armY + 1, 8, 2, 1)
    nvgFillColor(vg, nvgRGBA(C.SUIT_CYAN_LIGHT[1], C.SUIT_CYAN_LIGHT[2], C.SUIT_CYAN_LIGHT[3], 200))
    nvgFill(vg)

    local muzzleGlow = math.sin(bgTime * 8) * 0.3 + 0.7
    nvgBeginPath(vg)
    nvgCircle(vg, centerX + 24, armY + 4, 3)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)
    DrawGlow(vg, centerX + 24, armY + 4, 6, C.VISOR[1], C.VISOR[2], C.VISOR[3], 100 * muzzleGlow)

    nvgRestore(vg)

    -- ========== 头盔 ==========
    local headY = y + 2 + breathe * 0.5

    nvgBeginPath(vg)
    nvgCircle(vg, centerX, headY + headRadius, headRadius)
    nvgFillColor(vg, nvgRGBA(C.SUIT_RED[1], C.SUIT_RED[2], C.SUIT_RED[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgEllipse(vg, centerX - 3, headY + 6, 5, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_RED_LIGHT[1], C.SUIT_RED_LIGHT[2], C.SUIT_RED_LIGHT[3], 180))
    nvgFill(vg)

    -- 面罩（Y形）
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
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)

    DrawGlow(vg, centerX, headY + 12, 10, C.VISOR_GLOW[1], C.VISOR_GLOW[2], C.VISOR_GLOW[3], 120)

    -- 头盔侧面装饰
    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 9, headY + 10, 3)
    nvgCircle(vg, centerX + 9, headY + 10, 3)
    nvgFillColor(vg, nvgRGBA(C.SUIT_ORANGE[1], C.SUIT_ORANGE[2], C.SUIT_ORANGE[3], 255))
    nvgFill(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, centerX - 9, headY + 10, 1.5)
    nvgCircle(vg, centerX + 9, headY + 10, 1.5)
    nvgFillColor(vg, nvgRGBA(C.VISOR[1], C.VISOR[2], C.VISOR[3], 255))
    nvgFill(vg)

    -- ========== 特效 ==========
    if state == "wall_slide" and CreateParticles then
        CreateParticles(x + w/2, y + h, C.SUIT_ORANGE_LIGHT, 1)
    end

    if state == "jump" and player.vy < -200 then
        DrawGlow(vg, x + w/2, y + h + 5, 12, C.VISOR[1], C.VISOR[2], C.VISOR[3], 100)
    end
end

-- ========================================
-- 瞄准指示器
-- ========================================
function M.DrawAimIndicator(vg, x, y, player)
    local cx = x + player.width / 2
    local cy = y + 15
    local length = 30

    local angle = player.aimAngle * math.pi / 180
    local endX = cx + math.cos(-angle + math.pi/2 * (1 - player.facing)) * length * player.facing
    local endY = cy - math.sin(-angle + math.pi/2 * (1 - player.facing)) * length

    if player.aimAngle == 90 then
        endX = cx
        endY = cy - length
    elseif player.aimAngle == -90 then
        endX = cx
        endY = cy + length
    elseif player.aimAngle == 45 then
        endX = cx + length * 0.707
        endY = cy - length * 0.707
    elseif player.aimAngle == -45 then
        endX = cx + length * 0.707
        endY = cy + length * 0.707
    end

    nvgBeginPath(vg)
    nvgMoveTo(vg, cx, cy)
    nvgLineTo(vg, endX, endY)
    nvgStrokeColor(vg, nvgRGBA(COLORS.GLOW_GREEN[1], COLORS.GLOW_GREEN[2], COLORS.GLOW_GREEN[3], 200))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    nvgBeginPath(vg)
    nvgCircle(vg, endX, endY, 3)
    nvgFillColor(vg, nvgRGBA(COLORS.GLOW_GREEN[1], COLORS.GLOW_GREEN[2], COLORS.GLOW_GREEN[3], 255))
    nvgFill(vg)
end

return M
