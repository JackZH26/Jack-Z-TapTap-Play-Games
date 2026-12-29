--[[
    BuffEffects.lua - Buff 视觉效果渲染
    为10种 Archero 风格 buff 提供游戏内视觉反馈
]]

local Buffs = require("scripts.game.Buffs")

local BuffEffects = {}

-- Buff 图标缓存 (NanoVG image handles)
BuffEffects.buffIconCache = {}

--- 获取或加载 Buff 图标
---@param vg userdata NanoVG上下文
---@param iconPath string 图标路径
---@return number|nil NanoVG图片句柄
local function GetBuffIcon(vg, iconPath)
    if not iconPath or iconPath == "" then return nil end
    if not string.match(iconPath, "%.png$") then return nil end

    if BuffEffects.buffIconCache[iconPath] then
        return BuffEffects.buffIconCache[iconPath]
    end

    local img = nvgCreateImage(vg, iconPath, 0)
    if img and img > 0 then
        BuffEffects.buffIconCache[iconPath] = img
        return img
    end
    return nil
end

--- 绘制 Buff 图标（图片或 emoji 回退）
local function DrawBuffIcon(vg, icon, cx, cy, size)
    local img = GetBuffIcon(vg, icon)
    if img then
        local halfSize = size / 2
        local paint = nvgImagePattern(vg, cx - halfSize, cy - halfSize, size, size, 0, img, 1.0)
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, halfSize)
        nvgFillPaint(vg, paint)
        nvgFill(vg)
    else
        nvgFillColor(vg, nvgRGB(255, 255, 255))
        nvgText(vg, cx, cy, icon or "?")
    end
end

-- 效果粒子存储
BuffEffects.particles = {}
BuffEffects.healPopups = {}      -- 吸血治疗弹出文字
BuffEffects.lightningChains = {} -- 闪电链效果

-- ====================================================================
-- 玩家 Buff 视觉效果
-- ====================================================================

--- 绘制玩家身上的 buff 效果
---@param vg userdata NanoVG上下文
---@param player table 玩家数据
---@param screenX number 屏幕X
---@param screenY number 屏幕Y
---@param bgTime number 时间
function BuffEffects.DrawPlayerEffects(vg, player, screenX, screenY, bgTime)
    local effects = player.buffEffects or {}
    local centerX = screenX + (player.width or 28) / 2
    local centerY = screenY + (player.height or 48) / 2

    -- ========== 护盾效果 ==========
    if effects.damageReduction and effects.damageReduction > 0 then
        BuffEffects.DrawShieldAura(vg, centerX, centerY, player, bgTime)
    end

    -- ========== 狂暴效果 ==========
    if effects.rageMaxBonus and effects.rageMaxBonus > 0 then
        BuffEffects.DrawRageEffect(vg, centerX, centerY, player, bgTime)
    end

    -- ========== 攻速强化效果 ==========
    if effects.attackSpeedBonus and effects.attackSpeedBonus > 0 then
        BuffEffects.DrawAttackSpeedEffect(vg, screenX, screenY, player, bgTime)
    end

    -- ========== 吸血效果 ==========
    if effects.vampireHeal and effects.vampireHeal > 0 then
        BuffEffects.DrawVampireIndicator(vg, screenX, screenY, player, bgTime)
    end

    -- ========== 冰冻效果（警灯怪蓝色激光） ==========
    if player.frozen and player.frozen > 0 then
        BuffEffects.DrawPlayerFreezeEffect(vg, centerX, centerY, player, bgTime)
    end
end

--- 绘制护盾光环
function BuffEffects.DrawShieldAura(vg, centerX, centerY, player, bgTime)
    local effects = player.buffEffects or {}
    local reduction = effects.damageReduction or 0
    local intensity = reduction / 60  -- 0-1 based on max 60% reduction

    -- 护盾半径随减伤等级增加
    local baseRadius = 30 + intensity * 10
    local pulseRadius = baseRadius + math.sin(bgTime * 3) * 3

    -- 外层光环
    local paint = nvgRadialGradient(vg, centerX, centerY, pulseRadius * 0.3, pulseRadius,
        nvgRGBA(100, 200, 255, math.floor(40 * intensity)),
        nvgRGBA(100, 200, 255, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, pulseRadius)
    nvgFillPaint(vg, paint)
    nvgFill(vg)

    -- 内层护盾边框
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, pulseRadius - 2)
    nvgStrokeColor(vg, nvgRGBA(150, 220, 255, math.floor(100 + 80 * math.sin(bgTime * 4))))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 护盾符文（旋转的六边形）
    nvgSave(vg)
    nvgTranslate(vg, centerX, centerY)
    nvgRotate(vg, bgTime * 0.5)

    nvgBeginPath(vg)
    local hexRadius = pulseRadius * 0.85
    for i = 0, 5 do
        local angle = i * math.pi / 3
        local hx = math.cos(angle) * hexRadius
        local hy = math.sin(angle) * hexRadius
        if i == 0 then
            nvgMoveTo(vg, hx, hy)
        else
            nvgLineTo(vg, hx, hy)
        end
    end
    nvgClosePath(vg)
    nvgStrokeColor(vg, nvgRGBA(100, 180, 255, math.floor(60 * intensity)))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    nvgRestore(vg)
end

--- 绘制狂暴效果
function BuffEffects.DrawRageEffect(vg, centerX, centerY, player, bgTime)
    -- 视觉强度与实际伤害使用同一个能量比例。
    local rageIntensity = Buffs.GetRageBonus(player)

    if rageIntensity > 0.1 then
        -- 红色怒火光环
        local pulseIntensity = 0.7 + math.sin(bgTime * 8) * 0.3
        local glowRadius = 25 + rageIntensity * 15

        local paint = nvgRadialGradient(vg, centerX, centerY, 0, glowRadius,
            nvgRGBA(255, 50, 50, math.floor(80 * rageIntensity * pulseIntensity)),
            nvgRGBA(255, 50, 50, 0))
        nvgBeginPath(vg)
        nvgCircle(vg, centerX, centerY, glowRadius)
        nvgFillPaint(vg, paint)
        nvgFill(vg)

        -- 火焰粒子效果
        for i = 1, 4 do
            local angle = bgTime * 2 + i * math.pi / 2
            local dist = 15 + math.sin(bgTime * 5 + i) * 5
            local fx = centerX + math.cos(angle) * dist
            local fy = centerY + math.sin(angle) * dist - math.sin(bgTime * 10 + i * 2) * 8

            local paint2 = nvgRadialGradient(vg, fx, fy, 0, 6,
                nvgRGBA(255, 150, 50, math.floor(150 * rageIntensity)),
                nvgRGBA(255, 50, 50, 0))
            nvgBeginPath(vg)
            nvgCircle(vg, fx, fy, 6)
            nvgFillPaint(vg, paint2)
            nvgFill(vg)
        end
    end
end

--- 绘制攻速强化效果
function BuffEffects.DrawAttackSpeedEffect(vg, screenX, screenY, player, bgTime)
    local effects = player.buffEffects or {}
    local speedBonus = effects.attackSpeedBonus or 0
    local intensity = speedBonus / 75  -- 0-1 based on max 75%

    -- 手臂炮周围的能量环
    local armX = screenX + (player.width or 28) + 5
    local armY = screenY + 22

    -- 多个旋转的能量环
    local ringCount = math.ceil(intensity * 3)
    for i = 1, ringCount do
        local angle = bgTime * (8 + i * 2) + i * math.pi / 3
        local radius = 8 + i * 2

        nvgBeginPath(vg)
        nvgArc(vg, armX, armY, radius, angle, angle + math.pi * 0.6, NVG_CW)
        nvgStrokeColor(vg, nvgRGBA(100, 200, 255, math.floor(150 - i * 30)))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    -- 炮口闪烁加速
    local flashSpeed = 4 + intensity * 8
    local flash = math.sin(bgTime * flashSpeed) * 0.5 + 0.5

    local paint = nvgRadialGradient(vg, armX + 12, armY, 0, 8,
        nvgRGBA(150, 230, 255, math.floor(100 * flash)),
        nvgRGBA(100, 200, 255, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, armX + 12, armY, 8)
    nvgFillPaint(vg, paint)
    nvgFill(vg)
end

--- 绘制吸血指示器
function BuffEffects.DrawVampireIndicator(vg, screenX, screenY, player, bgTime)
    -- 玩家脚下的暗红色符文
    local centerX = screenX + (player.width or 28) / 2
    local bottomY = screenY + (player.height or 48) + 5

    local pulseAlpha = 80 + math.sin(bgTime * 3) * 40

    -- 暗红色符文圆
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, bottomY, 12)
    nvgStrokeColor(vg, nvgRGBA(180, 50, 80, pulseAlpha))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- 内部十字
    nvgBeginPath(vg)
    nvgMoveTo(vg, centerX - 6, bottomY)
    nvgLineTo(vg, centerX + 6, bottomY)
    nvgMoveTo(vg, centerX, bottomY - 6)
    nvgLineTo(vg, centerX, bottomY + 6)
    nvgStrokeColor(vg, nvgRGBA(200, 60, 80, pulseAlpha))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)
end

--- 绘制玩家冰冻效果（被警灯怪蓝色激光命中）
function BuffEffects.DrawPlayerFreezeEffect(vg, centerX, centerY, player, bgTime)
    local w = player.width or 32
    local h = player.height or 64

    -- 冰冻强度（用于闪烁淡出效果）
    local frozenTime = player.frozen or 0
    local intensity = math.min(1.0, frozenTime / 1.0)  -- 最后1秒逐渐淡出

    -- 整体蓝色覆盖层
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - w/2 - 3, centerY - h/2 - 3, w + 6, h + 6, 5)
    nvgFillColor(vg, nvgRGBA(100, 160, 255, math.floor(80 * intensity)))
    nvgFill(vg)

    -- 冰晶边框（脉冲闪烁）
    local pulse = math.sin(bgTime * 6) * 0.3 + 0.7
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - w/2 - 3, centerY - h/2 - 3, w + 6, h + 6, 5)
    nvgStrokeColor(vg, nvgRGBA(160, 220, 255, math.floor(200 * intensity * pulse)))
    nvgStrokeWidth(vg, 2.5)
    nvgStroke(vg)

    -- 外层寒气光晕
    local glowGrad = nvgRadialGradient(vg,
        centerX, centerY, h * 0.3, h * 0.8,
        nvgRGBA(100, 180, 255, math.floor(40 * intensity)),
        nvgRGBA(100, 180, 255, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, centerX, centerY, h * 0.8)
    nvgFillPaint(vg, glowGrad)
    nvgFill(vg)

    -- 6颗旋转冰晶菱形粒子
    for i = 1, 6 do
        local angle = bgTime * 0.8 + i * math.pi / 3
        local dist = w * 0.5 + math.sin(bgTime * 2 + i) * 4
        local ix = centerX + math.cos(angle) * dist
        local iy = centerY + math.sin(angle) * dist * (h / w)  -- 椭圆分布
        local size = 4 + math.sin(bgTime * 3 + i * 1.5) * 1.5

        nvgBeginPath(vg)
        nvgMoveTo(vg, ix, iy - size)
        nvgLineTo(vg, ix + size * 0.6, iy)
        nvgLineTo(vg, ix, iy + size)
        nvgLineTo(vg, ix - size * 0.6, iy)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(180, 230, 255, math.floor(220 * intensity)))
        nvgFill(vg)
    end

    -- 底部碎冰散落效果
    for i = 1, 3 do
        local sparkle = math.sin(bgTime * 5 + i * 2.1)
        if sparkle > 0.3 then
            local sx = centerX - w/2 + (i / 4) * w
            local sy = centerY + h/2 + 2
            local sAlpha = math.floor((sparkle - 0.3) * 200 * intensity)
            nvgBeginPath(vg)
            nvgCircle(vg, sx, sy, 2)
            nvgFillColor(vg, nvgRGBA(200, 240, 255, sAlpha))
            nvgFill(vg)
        end
    end
end

-- ====================================================================
-- 投射物 Buff 视觉效果
-- ====================================================================

--- 绘制带 buff 效果的投射物
---@param vg userdata NanoVG上下文
---@param proj table 投射物数据
---@param screenX number 屏幕X
---@param screenY number 屏幕Y
---@param bgTime number 时间
function BuffEffects.DrawProjectileEffects(vg, proj, screenX, screenY, bgTime)
    local effects = proj.buffEffects or {}

    -- ========== 火焰效果 ==========
    if effects.fireDamagePerSec and effects.fireDamagePerSec > 0 then
        BuffEffects.DrawFireProjectile(vg, screenX, screenY, bgTime)
    end

    -- ========== 冰霜效果 ==========
    if effects.slowPercent and effects.slowPercent > 0 then
        BuffEffects.DrawIceProjectile(vg, screenX, screenY, bgTime)
    end

    -- ========== 闪电效果 ==========
    if effects.lightningChance and effects.lightningChance > 0 then
        BuffEffects.DrawLightningProjectile(vg, screenX, screenY, bgTime)
    end

    -- ========== 弹射效果 ==========
    if effects.ricochetCount and effects.ricochetCount > 0 then
        BuffEffects.DrawRicochetProjectile(vg, screenX, screenY, bgTime, effects.ricochetCount)
    end

    -- ========== 穿透效果 ==========
    if effects.piercingCount and effects.piercingCount > 0 then
        BuffEffects.DrawPiercingProjectile(vg, screenX, screenY, bgTime, effects.piercingCount)
    end
end

--- 火焰投射物效果
function BuffEffects.DrawFireProjectile(vg, screenX, screenY, bgTime)
    -- 火焰尾迹
    for i = 1, 5 do
        local trailX = screenX - i * 3
        local trailY = screenY + math.sin(bgTime * 15 + i) * 3
        local size = 6 - i
        local alpha = 200 - i * 35

        local paint = nvgRadialGradient(vg, trailX, trailY, 0, size,
            nvgRGBA(255, 150 - i * 20, 50, alpha),
            nvgRGBA(255, 100, 0, 0))
        nvgBeginPath(vg)
        nvgCircle(vg, trailX, trailY, size)
        nvgFillPaint(vg, paint)
        nvgFill(vg)
    end

    -- 火焰核心
    local paint = nvgRadialGradient(vg, screenX, screenY, 0, 10,
        nvgRGBA(255, 200, 100, 200),
        nvgRGBA(255, 100, 0, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, screenX, screenY, 10)
    nvgFillPaint(vg, paint)
    nvgFill(vg)
end

--- 冰霜投射物效果
function BuffEffects.DrawIceProjectile(vg, screenX, screenY, bgTime)
    -- 冰晶光芒
    local paint = nvgRadialGradient(vg, screenX, screenY, 0, 12,
        nvgRGBA(150, 220, 255, 180),
        nvgRGBA(100, 180, 255, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, screenX, screenY, 12)
    nvgFillPaint(vg, paint)
    nvgFill(vg)

    -- 冰晶尖刺
    nvgSave(vg)
    nvgTranslate(vg, screenX, screenY)
    nvgRotate(vg, bgTime * 2)

    for i = 0, 5 do
        local angle = i * math.pi / 3
        local length = 8 + math.sin(bgTime * 5 + i) * 2

        nvgBeginPath(vg)
        nvgMoveTo(vg, 0, 0)
        nvgLineTo(vg, math.cos(angle) * length, math.sin(angle) * length)
        nvgStrokeColor(vg, nvgRGBA(200, 240, 255, 180))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)
    end

    nvgRestore(vg)
end

--- 闪电投射物效果
function BuffEffects.DrawLightningProjectile(vg, screenX, screenY, bgTime)
    -- 电弧光芒
    local flash = math.sin(bgTime * 20) * 0.5 + 0.5
    local paint = nvgRadialGradient(vg, screenX, screenY, 0, 10,
        nvgRGBA(200, 200, 255, math.floor(150 + flash * 100)),
        nvgRGBA(150, 150, 255, 0))
    nvgBeginPath(vg)
    nvgCircle(vg, screenX, screenY, 10)
    nvgFillPaint(vg, paint)
    nvgFill(vg)

    -- 随机电弧
    nvgBeginPath(vg)
    for i = 1, 3 do
        local angle = bgTime * 10 + i * math.pi * 2 / 3
        local endX = screenX + math.cos(angle) * 12
        local endY = screenY + math.sin(angle) * 12
        local midX = (screenX + endX) / 2 + (math.random() - 0.5) * 8
        local midY = (screenY + endY) / 2 + (math.random() - 0.5) * 8

        nvgMoveTo(vg, screenX, screenY)
        nvgLineTo(vg, midX, midY)
        nvgLineTo(vg, endX, endY)
    end
    nvgStrokeColor(vg, nvgRGBA(200, 200, 255, math.floor(200 * flash)))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
end

--- 弹射投射物效果
function BuffEffects.DrawRicochetProjectile(vg, screenX, screenY, bgTime, ricochetCount)
    -- 弹射指示器（箭头环）
    local radius = 8 + ricochetCount * 2

    nvgSave(vg)
    nvgTranslate(vg, screenX, screenY)
    nvgRotate(vg, bgTime * 3)

    for i = 1, ricochetCount do
        local angle = i * math.pi * 2 / ricochetCount
        local ax = math.cos(angle) * radius
        local ay = math.sin(angle) * radius

        -- 小箭头
        nvgBeginPath(vg)
        nvgMoveTo(vg, ax, ay)
        nvgLineTo(vg, ax - 3, ay - 2)
        nvgLineTo(vg, ax - 3, ay + 2)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(255, 220, 100, 180))
        nvgFill(vg)
    end

    nvgRestore(vg)

    -- 外圈光环
    nvgBeginPath(vg)
    nvgCircle(vg, screenX, screenY, radius)
    nvgStrokeColor(vg, nvgRGBA(255, 200, 50, 100))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)
end

--- 穿透投射物效果
function BuffEffects.DrawPiercingProjectile(vg, screenX, screenY, bgTime, piercingCount)
    -- 穿透尾迹（更长的拖尾）
    local trailLength = 8 + piercingCount * 4

    for i = 1, trailLength do
        local trailX = screenX - i * 2
        local alpha = 180 - i * (180 / trailLength)
        local size = 4 - i * 0.2
        if size > 0 then
            nvgBeginPath(vg)
            nvgCircle(vg, trailX, screenY, size)
            nvgFillColor(vg, nvgRGBA(100, 200, 255, alpha))
            nvgFill(vg)
        end
    end

    -- 穿透标记（箭头形状）
    nvgBeginPath(vg)
    nvgMoveTo(vg, screenX + 6, screenY)
    nvgLineTo(vg, screenX, screenY - 3)
    nvgLineTo(vg, screenX, screenY + 3)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(150, 255, 200, 200))
    nvgFill(vg)
end

-- ====================================================================
-- 敌人 Debuff 视觉效果
-- ====================================================================

--- 绘制敌人身上的 debuff 效果
---@param vg userdata NanoVG上下文
---@param enemy table 敌人数据
---@param screenX number 屏幕X
---@param screenY number 屏幕Y
---@param bgTime number 时间
function BuffEffects.DrawEnemyDebuffs(vg, enemy, screenX, screenY, bgTime)
    local debuffs = enemy.debuffs or {}
    local centerX = screenX + (enemy.width or 28) / 2
    local centerY = screenY + (enemy.height or 28) / 2

    -- ========== 火焰灼烧效果 ==========
    if debuffs.fire then
        BuffEffects.DrawFireDebuff(vg, centerX, centerY, enemy, bgTime)
    end

    -- ========== 冰霜减速效果 ==========
    if debuffs.ice then
        BuffEffects.DrawIceDebuff(vg, centerX, centerY, enemy, bgTime)
    end

    -- ========== 闪电效果 ==========
    if enemy.lightningFlash and enemy.lightningFlash > 0 then
        BuffEffects.DrawLightningFlash(vg, screenX, screenY, enemy, bgTime)
    end
end

--- 火焰灼烧 debuff
function BuffEffects.DrawFireDebuff(vg, centerX, centerY, enemy, bgTime)
    local w = enemy.width or 28
    local h = enemy.height or 28

    -- 燃烧火焰粒子
    for i = 1, 6 do
        local offsetX = math.sin(bgTime * 8 + i * 1.2) * (w * 0.4)
        local offsetY = -math.abs(math.sin(bgTime * 12 + i)) * (h * 0.5) - 5
        local size = 5 + math.sin(bgTime * 10 + i * 0.8) * 2

        local paint = nvgRadialGradient(vg, centerX + offsetX, centerY + offsetY, 0, size,
            nvgRGBA(255, 180, 50, 200),
            nvgRGBA(255, 80, 0, 0))
        nvgBeginPath(vg)
        nvgCircle(vg, centerX + offsetX, centerY + offsetY, size)
        nvgFillPaint(vg, paint)
        nvgFill(vg)
    end

    -- 底部火焰基座
    local paint = nvgRadialGradient(vg, centerX, centerY + h * 0.3, 0, w * 0.5,
        nvgRGBA(255, 100, 50, 100),
        nvgRGBA(255, 50, 0, 0))
    nvgBeginPath(vg)
    nvgEllipse(vg, centerX, centerY + h * 0.3, w * 0.5, h * 0.3)
    nvgFillPaint(vg, paint)
    nvgFill(vg)
end

--- 冰霜减速 debuff
function BuffEffects.DrawIceDebuff(vg, centerX, centerY, enemy, bgTime)
    local w = enemy.width or 28
    local h = enemy.height or 28

    -- 冰冻覆盖层
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - w/2 - 2, centerY - h/2, w + 4, h, 4)
    nvgFillColor(vg, nvgRGBA(150, 200, 255, 60))
    nvgFill(vg)

    -- 冰晶边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, centerX - w/2 - 2, centerY - h/2, w + 4, h, 4)
    nvgStrokeColor(vg, nvgRGBA(180, 220, 255, 150))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 冰晶粒子
    for i = 1, 4 do
        local angle = bgTime * 0.5 + i * math.pi / 2
        local dist = w * 0.4
        local ix = centerX + math.cos(angle) * dist
        local iy = centerY + math.sin(angle) * dist

        nvgBeginPath(vg)
        nvgMoveTo(vg, ix, iy - 4)
        nvgLineTo(vg, ix + 3, iy)
        nvgLineTo(vg, ix, iy + 4)
        nvgLineTo(vg, ix - 3, iy)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(200, 240, 255, 180))
        nvgFill(vg)
    end
end

--- 闪电闪烁效果
function BuffEffects.DrawLightningFlash(vg, screenX, screenY, enemy, bgTime)
    local w = enemy.width or 28
    local h = enemy.height or 28
    local flash = enemy.lightningFlash or 0
    local alpha = math.floor(flash * 255 / 0.3)

    -- 全身闪电覆盖
    nvgBeginPath(vg)
    nvgRoundedRect(vg, screenX, screenY, w, h, 4)
    nvgFillColor(vg, nvgRGBA(200, 200, 255, alpha))
    nvgFill(vg)

    -- 电弧效果
    local centerX = screenX + w / 2
    local centerY = screenY + h / 2

    nvgBeginPath(vg)
    for i = 1, 4 do
        local angle = bgTime * 20 + i * math.pi / 2
        local endX = centerX + math.cos(angle) * (w * 0.6)
        local endY = centerY + math.sin(angle) * (h * 0.6)

        nvgMoveTo(vg, centerX, centerY)
        nvgLineTo(vg, endX, endY)
    end
    nvgStrokeColor(vg, nvgRGBA(255, 255, 255, alpha))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)
end

-- ====================================================================
-- 特殊效果
-- ====================================================================

--- 添加吸血治疗弹出效果
---@param x number 世界坐标X
---@param y number 世界坐标Y
---@param healAmount number 治疗量
function BuffEffects.AddHealPopup(x, y, healAmount)
    table.insert(BuffEffects.healPopups, {
        x = x,
        y = y,
        heal = healAmount,
        lifetime = 1.5,
        timer = 0,
    })
end

--- 添加闪电链效果
---@param fromX number 起点X
---@param fromY number 起点Y
---@param toX number 终点X
---@param toY number 终点Y
function BuffEffects.AddLightningChain(fromX, fromY, toX, toY)
    table.insert(BuffEffects.lightningChains, {
        fromX = fromX,
        fromY = fromY,
        toX = toX,
        toY = toY,
        lifetime = 0.3,
        timer = 0,
    })
end

--- 更新特效
---@param dt number 时间步长
function BuffEffects.Update(dt)
    -- 更新治疗弹出
    for i = #BuffEffects.healPopups, 1, -1 do
        local popup = BuffEffects.healPopups[i]
        popup.timer = popup.timer + dt
        popup.y = popup.y - 30 * dt  -- 向上飘动

        if popup.timer >= popup.lifetime then
            table.remove(BuffEffects.healPopups, i)
        end
    end

    -- 更新闪电链
    for i = #BuffEffects.lightningChains, 1, -1 do
        local chain = BuffEffects.lightningChains[i]
        chain.timer = chain.timer + dt

        if chain.timer >= chain.lifetime then
            table.remove(BuffEffects.lightningChains, i)
        end
    end
end

--- 绘制所有特效
---@param vg userdata NanoVG上下文
---@param cameraX number 相机X
---@param cameraY number 相机Y
---@param bgTime number 时间
function BuffEffects.DrawEffects(vg, cameraX, cameraY, bgTime)
    -- 绘制治疗弹出
    for _, popup in ipairs(BuffEffects.healPopups) do
        local screenX = popup.x - cameraX
        local screenY = popup.y - cameraY
        local alpha = 1 - (popup.timer / popup.lifetime)

        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 18)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(100, 255, 100, math.floor(alpha * 255)))
        nvgText(vg, screenX, screenY, "+" .. popup.heal)
    end

    -- 绘制闪电链
    for _, chain in ipairs(BuffEffects.lightningChains) do
        local fromSX = chain.fromX - cameraX
        local fromSY = chain.fromY - cameraY
        local toSX = chain.toX - cameraX
        local toSY = chain.toY - cameraY
        local alpha = 1 - (chain.timer / chain.lifetime)

        -- 绘制锯齿状闪电
        nvgBeginPath(vg)
        nvgMoveTo(vg, fromSX, fromSY)

        local segments = 5
        for i = 1, segments - 1 do
            local t = i / segments
            local midX = fromSX + (toSX - fromSX) * t + (math.random() - 0.5) * 20
            local midY = fromSY + (toSY - fromSY) * t + (math.random() - 0.5) * 20
            nvgLineTo(vg, midX, midY)
        end
        nvgLineTo(vg, toSX, toSY)

        nvgStrokeColor(vg, nvgRGBA(200, 200, 255, math.floor(alpha * 255)))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)

        -- 内部亮线
        nvgStrokeColor(vg, nvgRGBA(255, 255, 255, math.floor(alpha * 200)))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end
end

-- ====================================================================
-- Debuff 图标显示（敌人头顶）
-- ====================================================================

--- 绘制敌人头顶的 debuff 图标
---@param vg userdata NanoVG上下文
---@param enemy table 敌人数据
---@param screenX number 屏幕X
---@param screenY number 屏幕Y
function BuffEffects.DrawDebuffIcons(vg, enemy, screenX, screenY)
    local debuffs = enemy.debuffs or {}
    local iconSize = 16
    local spacing = 2
    local icons = {}

    if debuffs.fire then
        table.insert(icons, {icon = "🔥", color = {255, 100, 50}})
    end
    if debuffs.ice then
        table.insert(icons, {icon = "❄️", color = {100, 200, 255}})
    end
    if enemy.lightningFlash and enemy.lightningFlash > 0 then
        table.insert(icons, {icon = "⚡", color = {255, 255, 100}})
    end

    if #icons == 0 then return end

    local totalWidth = #icons * iconSize + (#icons - 1) * spacing
    local startX = screenX + (enemy.width or 28) / 2 - totalWidth / 2
    local iconY = screenY - 20

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 12)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    for i, iconData in ipairs(icons) do
        local ix = startX + (i - 1) * (iconSize + spacing) + iconSize / 2

        -- 图标背景
        nvgBeginPath(vg)
        nvgCircle(vg, ix, iconY, iconSize / 2 + 2)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, 150))
        nvgFill(vg)

        -- 图标 (使用图片或 emoji 回退)
        DrawBuffIcon(vg, iconData.icon, ix, iconY, iconSize)
    end
end

return BuffEffects
