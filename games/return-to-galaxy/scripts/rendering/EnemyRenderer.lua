-- EnemyRenderer.lua
-- 敌人渲染模块（从 main.lua 拆分）

local M = {}
local StageBossRenderer = require "scripts.rendering.StageBossRenderer"

-- 依赖注入
local COLORS, ENEMY_TYPES = nil, nil
local getEnemies, getEnemyProjectiles, getPlayer, getBgTime = nil, nil, nil, nil
local WorldToScreen, DrawGlow, BuffEffects = nil, nil, nil

function M.Init(params)
    COLORS = params.COLORS
    ENEMY_TYPES = params.ENEMY_TYPES
    getEnemies = params.getEnemies
    getEnemyProjectiles = params.getEnemyProjectiles
    getPlayer = params.getPlayer
    getBgTime = params.getBgTime
    WorldToScreen = params.WorldToScreen
    DrawGlow = params.DrawGlow
    BuffEffects = params.BuffEffects
end

-- 内部辅助函数声明
local DrawEnemyByType, DrawWobblerEnemy, DrawCrawlerEnemy, DrawFlyerEnemy, DrawShooterEnemy
local DrawChargerEnemy, DrawBossGiantEnemy, DrawBossCoreEnemy, DrawScoreBoss
local DrawStomperEnemy, DrawCaterpillarEnemy, DrawArenaBoss
local DrawEnemyHealthBar

DrawEnemyByType = function(vg, enemy, screenX, screenY)
    if enemy.type == "wobbler" then
        DrawWobblerEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame)
    elseif enemy.type == "crawler" then
        DrawCrawlerEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame)
    elseif enemy.type == "flyer" then
        DrawFlyerEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame, enemy.flyPhase)
    elseif enemy.type == "shooter" then
        DrawShooterEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame)
    elseif enemy.type == "charger" then
        DrawChargerEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame, enemy.isCharging)
    elseif enemy.type == "boss_giant" then
        DrawBossGiantEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame, enemy)
    elseif enemy.type == "boss_core" then
        DrawBossCoreEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame, enemy)
    elseif enemy.type == "score_boss" then
        DrawScoreBoss(vg, screenX, screenY, enemy)
    elseif enemy.type == "stage_boss" then
        StageBossRenderer.DrawStageBoss(vg, screenX, screenY, enemy)
    elseif enemy.type == "stomper" then
        DrawStomperEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame, enemy)
    elseif enemy.type == "caterpillar" then
        DrawCaterpillarEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame, enemy)
    elseif enemy.type == "arena_boss" then
        DrawArenaBoss(vg, screenX, screenY, enemy)
    else
        DrawCrawlerEnemy(vg, screenX, screenY, enemy.width, enemy.height, enemy.animFrame)
    end
end

function M.DrawEnemies(vg)
    for _, enemy in ipairs(getEnemies()) do
        local screenX, screenY = WorldToScreen(enemy.x, enemy.y)
        local typeConfig = ENEMY_TYPES[enemy.type] or ENEMY_TYPES.crawler

        if enemy.dead then
            -- 死亡阶段：闪白效果
            if enemy.deathPhase == "flash" then
                local flashDuration = typeConfig.isBoss and 0.4 or 0.15
                local flashProgress = enemy.deathTimer / flashDuration
                local flashIntensity = math.sin(flashProgress * math.pi)

                -- 先绘制怪物
                DrawEnemyByType(vg, enemy, screenX, screenY)

                -- 叠加白色闪光
                local alpha = 200 + 55 * flashIntensity
                nvgBeginPath(vg)
                nvgRoundedRect(vg, screenX, screenY + 4, enemy.width, enemy.height - 4, 6)
                nvgFillColor(vg, nvgRGBA(255, 255, 255, alpha * flashIntensity))
                nvgFill(vg)

                -- 发光效果（BOSS更大）
                local glowSize = typeConfig.isBoss and 50 or 25
                DrawGlow(vg, screenX + enemy.width/2, screenY + enemy.height/2,
                        glowSize + 15 * flashIntensity, 255, 255, 255, 150 * flashIntensity)
            end
        elseif enemy.flashTime > 0 then
            -- 受伤闪烁
            DrawEnemyByType(vg, enemy, screenX, screenY)

            local alpha = (enemy.flashTime / 0.1) * 180
            nvgBeginPath(vg)
            nvgRoundedRect(vg, screenX, screenY + 4, enemy.width, enemy.height - 4, 6)
            nvgFillColor(vg, nvgRGBA(255, 255, 255, alpha))
            nvgFill(vg)
        else
            -- 正常状态
            DrawEnemyByType(vg, enemy, screenX, screenY)
        end

        -- 绘制血条（BOSS或受伤时显示，score_boss 有自己的豪华血条，跳过）
        if not enemy.dead and enemy.type ~= "score_boss" and enemy.health and enemy.maxHealth and (typeConfig.isBoss or enemy.health < enemy.maxHealth) then
            DrawEnemyHealthBar(vg, screenX, screenY, enemy.width, enemy.health, enemy.maxHealth, typeConfig.isBoss)
        end

        -- ========== Debuff 视觉效果 ==========
        if not enemy.dead then
            BuffEffects.DrawEnemyDebuffs(vg, enemy, screenX, screenY, getBgTime())
            BuffEffects.DrawDebuffIcons(vg, enemy, screenX, screenY)
        end
    end
end

-- 绘制敌人血条
DrawEnemyHealthBar = function(vg, x, y, width, health, maxHealth, isBoss)
    local barWidth = isBoss and width or math.min(width, 30)
    local barHeight = isBoss and 8 or 4
    local barX = x + (width - barWidth) / 2
    local barY = y - barHeight - 4

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX, barY, barWidth, barHeight, 2)
    nvgFillColor(vg, nvgRGBA(20, 20, 20, 200))
    nvgFill(vg)

    -- 血量
    local healthPercent = health / maxHealth
    local healthWidth = barWidth * healthPercent
    local r = math.floor(255 * (1 - healthPercent))
    local g = math.floor(200 * healthPercent)

    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX, barY, healthWidth, barHeight, 2)
    nvgFillColor(vg, nvgRGBA(r, g, 50, 255))
    nvgFill(vg)

    -- BOSS血条边框
    if isBoss then
        nvgBeginPath(vg)
        nvgRoundedRect(vg, barX, barY, barWidth, barHeight, 2)
        nvgStrokeColor(vg, nvgRGBA(255, 200, 100, 200))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)
    end
end

-- 摇摆虫绘制（圆润的果冻状小虫）
DrawWobblerEnemy = function(vg, x, y, w, h, frame)
    local c = ENEMY_TYPES.wobbler.color
    local wobble = math.sin(frame * 4) * 2

    -- 主体（椭圆果冻）
    nvgBeginPath(vg)
    nvgEllipse(vg, x + w/2, y + h/2 + wobble, w/2, h/2 - math.abs(wobble))
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 220))
    nvgFill(vg)

    -- 高光
    nvgBeginPath(vg)
    nvgEllipse(vg, x + w/2 - 2, y + h/3 + wobble, w/4, h/6)
    nvgFillColor(vg, nvgRGBA(c[1] + 60, c[2] + 60, c[3] + 60, 120))
    nvgFill(vg)

    -- 眼睛（两个小圆点）
    local eyeY = y + h/2 + wobble - 2
    nvgBeginPath(vg)
    nvgCircle(vg, x + w/3, eyeY, 3)
    nvgCircle(vg, x + w*2/3, eyeY, 3)
    nvgFillColor(vg, nvgRGBA(20, 20, 20, 255))
    nvgFill(vg)
end

-- 爬行者绘制
DrawCrawlerEnemy = function(vg, x, y, w, h, frame)
    local c = ENEMY_TYPES.crawler.color

    -- 主体
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y + 4, w, h - 4, 6)
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgFill(vg)

    -- 眼睛
    local eyeOffset = math.sin(frame * 2) * 2
    nvgBeginPath(vg)
    nvgCircle(vg, x + 8, y + 12 + eyeOffset, 4)
    nvgCircle(vg, x + 20, y + 12 + eyeOffset, 4)
    nvgFillColor(vg, nvgRGBA(COLORS.X_YELLOW[1], COLORS.X_YELLOW[2], COLORS.X_YELLOW[3], 255))
    nvgFill(vg)

    -- 眼睛发光
    DrawGlow(vg, x + 8, y + 12, 8, COLORS.X_YELLOW[1], COLORS.X_YELLOW[2], COLORS.X_YELLOW[3], 100)
    DrawGlow(vg, x + 20, y + 12, 8, COLORS.X_YELLOW[1], COLORS.X_YELLOW[2], COLORS.X_YELLOW[3], 100)

    -- 触须
    local legY = y + h
    local legOffset = math.sin(frame * 3) * 2
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + 4, legY)
    nvgLineTo(vg, x + 2, legY + 4 + legOffset)
    nvgMoveTo(vg, x + w - 4, legY)
    nvgLineTo(vg, x + w - 2, legY + 4 - legOffset)
    nvgStrokeColor(vg, nvgRGBA(c[1] - 20, c[2] - 10, c[3] - 20, 255))
    nvgStrokeWidth(vg, 3)
    nvgStroke(vg)
end

-- 飞行者绘制（翅膀飘动的生物）
DrawFlyerEnemy = function(vg, x, y, w, h, frame, flyPhase)
    local c = ENEMY_TYPES.flyer.color

    -- 翅膀动画
    local wingOffset = math.sin(flyPhase) * 8

    -- 左翅膀
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + w/2, y + h/2)
    nvgQuadTo(vg, x - 5, y + h/2 + wingOffset, x - 8, y + h/2)
    nvgQuadTo(vg, x - 5, y + h/2 - wingOffset, x + w/2, y + h/2)
    nvgFillColor(vg, nvgRGBA(c[1] + 40, c[2] + 40, c[3] + 40, 180))
    nvgFill(vg)

    -- 右翅膀
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + w/2, y + h/2)
    nvgQuadTo(vg, x + w + 5, y + h/2 - wingOffset, x + w + 8, y + h/2)
    nvgQuadTo(vg, x + w + 5, y + h/2 + wingOffset, x + w/2, y + h/2)
    nvgFillColor(vg, nvgRGBA(c[1] + 40, c[2] + 40, c[3] + 40, 180))
    nvgFill(vg)

    -- 主体（椭圆）
    nvgBeginPath(vg)
    nvgEllipse(vg, x + w/2, y + h/2, w/2, h/2)
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgFill(vg)

    -- 单眼
    nvgBeginPath(vg)
    nvgCircle(vg, x + w/2, y + h/3, 5)
    nvgFillColor(vg, nvgRGBA(255, 100, 100, 255))
    nvgFill(vg)
    DrawGlow(vg, x + w/2, y + h/3, 10, 255, 100, 100, 120)
end

-- 射击者绘制（炮塔形状）
DrawShooterEnemy = function(vg, x, y, w, h, frame)
    local c = ENEMY_TYPES.shooter.color

    -- 底座
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y + h * 0.4, w, h * 0.6, 4)
    nvgFillColor(vg, nvgRGBA(c[1] - 30, c[2] - 30, c[3] - 30, 255))
    nvgFill(vg)

    -- 炮塔主体
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 4, y + 4, w - 8, h * 0.5, 6)
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgFill(vg)

    -- 炮管
    nvgBeginPath(vg)
    nvgRect(vg, x + w - 4, y + h * 0.3, 10, 6)
    nvgFillColor(vg, nvgRGBA(80, 80, 80, 255))
    nvgFill(vg)

    -- 瞄准镜（发光）
    nvgBeginPath(vg)
    nvgCircle(vg, x + w/2, y + h * 0.25, 4)
    nvgFillColor(vg, nvgRGBA(255, 50, 50, 255))
    nvgFill(vg)
    DrawGlow(vg, x + w/2, y + h * 0.25, 8, 255, 50, 50, 150)
end

-- 冲锋者绘制（装甲虫）
DrawChargerEnemy = function(vg, x, y, w, h, frame, isCharging)
    local c = ENEMY_TYPES.charger.color

    -- 冲锋时发光
    if isCharging then
        DrawGlow(vg, x + w/2, y + h/2, w * 0.8, 255, 200, 100, 150)
    end

    -- 装甲外壳
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + w, y + h/2)
    nvgLineTo(vg, x + w - 8, y)
    nvgLineTo(vg, x + 8, y)
    nvgLineTo(vg, x, y + h/2)
    nvgLineTo(vg, x + 8, y + h)
    nvgLineTo(vg, x + w - 8, y + h)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgFill(vg)

    -- 装甲纹路
    nvgBeginPath(vg)
    nvgMoveTo(vg, x + 10, y + 4)
    nvgLineTo(vg, x + w - 10, y + 4)
    nvgMoveTo(vg, x + 10, y + h - 4)
    nvgLineTo(vg, x + w - 10, y + h - 4)
    nvgStrokeColor(vg, nvgRGBA(c[1] + 30, c[2] + 30, c[3] + 30, 200))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 眼睛
    local eyeX = isCharging and (x + w - 6) or (x + w/2 + 6)
    nvgBeginPath(vg)
    nvgCircle(vg, eyeX, y + h/2, 4)
    nvgFillColor(vg, nvgRGBA(255, isCharging and 50 or 200, 50, 255))
    nvgFill(vg)

    -- 腿
    local legOffset = math.sin(frame * 4) * 3
    for i = 0, 2 do
        local legX = x + 8 + i * 10
        nvgBeginPath(vg)
        nvgMoveTo(vg, legX, y + h)
        nvgLineTo(vg, legX - 3, y + h + 5 + legOffset * (i % 2 == 0 and 1 or -1))
        nvgStrokeColor(vg, nvgRGBA(c[1] - 20, c[2] - 20, c[3] - 20, 255))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)
    end
end

-- BOSS: 巨型爬虫绘制
DrawBossGiantEnemy = function(vg, x, y, w, h, frame, enemy)
    local c = ENEMY_TYPES.boss_giant.color

    -- 身体阴影/发光
    DrawGlow(vg, x + w/2, y + h/2, w * 0.6, c[1], c[2], c[3], 80)

    -- 主体
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y + 10, w, h - 10, 15)
    nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgFill(vg)

    -- 背部装甲
    for i = 0, 3 do
        local spineX = x + 15 + i * 18
        nvgBeginPath(vg)
        nvgMoveTo(vg, spineX, y + 10)
        nvgLineTo(vg, spineX - 6, y - 8)
        nvgLineTo(vg, spineX + 6, y - 8)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(c[1] + 20, c[2] + 20, c[3] + 20, 255))
        nvgFill(vg)
    end

    -- 多只眼睛
    local eyeY = y + 25
    for i = 0, 2 do
        local eyeX = x + 20 + i * 22
        local eyeOffset = math.sin(frame * 2 + i) * 2
        nvgBeginPath(vg)
        nvgCircle(vg, eyeX, eyeY + eyeOffset, 6)
        nvgFillColor(vg, nvgRGBA(COLORS.X_YELLOW[1], COLORS.X_YELLOW[2], COLORS.X_YELLOW[3], 255))
        nvgFill(vg)
        DrawGlow(vg, eyeX, eyeY, 12, COLORS.X_YELLOW[1], COLORS.X_YELLOW[2], COLORS.X_YELLOW[3], 100)
    end

    -- 大嘴
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 10, y + 35, w - 20, 15, 5)
    nvgFillColor(vg, nvgRGBA(40, 20, 50, 255))
    nvgFill(vg)

    -- 尖牙
    for i = 0, 4 do
        local toothX = x + 18 + i * 12
        nvgBeginPath(vg)
        nvgMoveTo(vg, toothX, y + 35)
        nvgLineTo(vg, toothX + 4, y + 42)
        nvgLineTo(vg, toothX - 4, y + 42)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(255, 255, 220, 255))
        nvgFill(vg)
    end

    -- 多条腿
    local legY = y + h
    for i = 0, 3 do
        local legX = x + 10 + i * 20
        local legOffset = math.sin(frame * 3 + i * 0.5) * 4
        nvgBeginPath(vg)
        nvgMoveTo(vg, legX, legY)
        nvgLineTo(vg, legX - 5, legY + 10 + legOffset)
        nvgLineTo(vg, legX + 5, legY + 10 - legOffset)
        nvgStrokeColor(vg, nvgRGBA(c[1] - 20, c[2] - 20, c[3] - 20, 255))
        nvgStrokeWidth(vg, 5)
        nvgStroke(vg)
    end

    -- 血量低于50%时显示愤怒效果
    if enemy.health < enemy.maxHealth * 0.5 then
        DrawGlow(vg, x + w/2, y + h/2, w * 0.4, 255, 50, 50, 100 + math.sin(frame * 5) * 50)
    end
end

-- BOSS: X核心绘制
DrawBossCoreEnemy = function(vg, x, y, w, h, frame, enemy)
    local c = ENEMY_TYPES.boss_core.color
    local cx = x + w/2
    local cy = y + h/2
    local pulse = math.sin(enemy.flyPhase) * 0.1 + 1

    -- 护盾效果
    if enemy.shieldActive then
        local shieldPulse = math.sin(enemy.shieldTimer * 10) * 0.1 + 1
        DrawGlow(vg, cx, cy, w * 0.8 * shieldPulse, 100, 200, 255, 150)

        -- 护盾环
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, w/2 + 5)
        nvgStrokeColor(vg, nvgRGBA(100, 200, 255, 200))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)
    end

    -- 外层光晕
    DrawGlow(vg, cx, cy, w * 0.7 * pulse, c[1], c[2], c[3], 100)

    -- 外壳（旋转的环）
    nvgSave(vg)
    nvgTranslate(vg, cx, cy)
    nvgRotate(vg, enemy.flyPhase * 0.5)

    -- 外环
    nvgBeginPath(vg)
    nvgCircle(vg, 0, 0, w/2 * pulse)
    nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
    nvgStrokeWidth(vg, 4)
    nvgStroke(vg)

    -- 内核
    nvgBeginPath(vg)
    nvgCircle(vg, 0, 0, w/3 * pulse)
    nvgFillColor(vg, nvgRGBA(c[1] + 50, c[2] + 50, c[3] + 50, 255))
    nvgFill(vg)

    -- 眼睛/核心
    nvgBeginPath(vg)
    nvgCircle(vg, 0, 0, w/6)
    nvgFillColor(vg, nvgRGBA(255, 255, 200, 255))
    nvgFill(vg)

    nvgRestore(vg)

    -- 旋转的能量球
    local orbitCount = 4
    for i = 1, orbitCount do
        local angle = enemy.flyPhase + (i / orbitCount) * math.pi * 2
        local orbX = cx + math.cos(angle) * w/2.5
        local orbY = cy + math.sin(angle) * h/2.5

        nvgBeginPath(vg)
        nvgCircle(vg, orbX, orbY, 5)
        nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 200))
        nvgFill(vg)
        DrawGlow(vg, orbX, orbY, 10, c[1], c[2], c[3], 150)
    end

    -- 血量低时核心变红
    if enemy.health < enemy.maxHealth * 0.3 then
        DrawGlow(vg, cx, cy, w * 0.3, 255, 50, 50, 150 + math.sin(frame * 8) * 50)
    end
end

-- 绘制分数触发的 BOSS（多弹幕技能 BOSS）
DrawScoreBoss = function(vg, x, y, enemy)
    local w = enemy.width
    local h = enemy.height
    local c = enemy.color or {200, 50, 50}
    local cx = x + w/2
    local cy = y + h/2

    -- 根据 BOSS 类型绘制不同外形
    local bossType = enemy.bossType or "scatter"
    local t = enemy.skillTimer or 0
    local pulse = 1 + 0.15 * math.sin(t * 5)
    local fastPulse = 1 + 0.08 * math.sin(t * 12)

    -- ★★★ 多层恐怖光晕效果 ★★★
    DrawGlow(vg, cx, cy, w * 1.2, c[1], c[2], c[3], 60)
    DrawGlow(vg, cx, cy, w * 0.8 * pulse, c[1], c[2], c[3], 100)
    DrawGlow(vg, cx, cy, w * 0.5, 255, 255, 255, 50)

    if bossType == "scatter" then
        -- ═══════════════════════════════════════════════════════
        -- ★★★ 深渊八爪魔 - 恐怖章鱼怪物 ★★★
        -- ═══════════════════════════════════════════════════════

        -- 8条蠕动触手
        local tentacleCount = 8
        for i = 1, tentacleCount do
            local baseAngle = (i / tentacleCount) * math.pi * 2 + t * 0.5
            local waveOffset = math.sin(t * 3 + i * 0.8) * 0.3

            nvgBeginPath(vg)
            nvgMoveTo(vg, cx, cy)

            -- 绘制弯曲触手（3段贝塞尔曲线）
            local len1, len2, len3 = w * 0.4, w * 0.7, w * 1.0
            local ang1 = baseAngle + waveOffset * 0.5
            local ang2 = baseAngle + waveOffset
            local ang3 = baseAngle + waveOffset * 1.5

            local x1 = cx + math.cos(ang1) * len1
            local y1 = cy + math.sin(ang1) * len1
            local x2 = cx + math.cos(ang2) * len2
            local y2 = cy + math.sin(ang2) * len2
            local x3 = cx + math.cos(ang3) * len3
            local y3 = cy + math.sin(ang3) * len3

            nvgQuadTo(vg, x1, y1, x2, y2)
            nvgQuadTo(vg, x2, y2, x3, y3)

            -- 触手渐变粗细
            local gradient = nvgLinearGradient(vg, cx, cy, x3, y3,
                nvgRGBA(c[1], c[2], c[3], 255),
                nvgRGBA(c[1] * 0.5, c[2] * 0.3, c[3] * 0.3, 200))
            nvgStrokeWidth(vg, 8 - i * 0.3)
            nvgStrokePaint(vg, gradient)
            nvgLineCap(vg, NVG_ROUND)
            nvgStroke(vg)

            -- 触手尖端吸盘
            nvgBeginPath(vg)
            nvgCircle(vg, x3, y3, 4)
            nvgFillColor(vg, nvgRGBA(180, 50, 80, 255))
            nvgFill(vg)
        end

        -- 中央恐怖身体 - 不规则团块
        nvgBeginPath(vg)
        for i = 0, 11 do
            local angle = (i / 12) * math.pi * 2
            local wobble = 1 + 0.15 * math.sin(t * 4 + i * 1.2)
            local radius = w * 0.35 * wobble
            local px = cx + math.cos(angle) * radius
            local py = cy + math.sin(angle) * radius
            if i == 0 then
                nvgMoveTo(vg, px, py)
            else
                nvgLineTo(vg, px, py)
            end
        end
        nvgClosePath(vg)
        local bodyGrad = nvgRadialGradient(vg, cx, cy, 0, w * 0.4,
            nvgRGBA(c[1], c[2], c[3], 255),
            nvgRGBA(c[1] * 0.4, 0, 0, 255))
        nvgFillPaint(vg, bodyGrad)
        nvgFill(vg)

        -- 恐怖大眼睛（追踪玩家）
        local eyeAngle = 0
        if getPlayer() and getPlayer().x and getPlayer().y then
            eyeAngle = math.atan2(getPlayer().y - enemy.y, getPlayer().x - enemy.x)
        end
        local eyeSize = w * 0.18

        -- 眼白（血丝）
        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, eyeSize)
        nvgFillColor(vg, nvgRGBA(255, 240, 220, 255))
        nvgFill(vg)

        -- 血丝
        for i = 1, 6 do
            local bloodAngle = (i / 6) * math.pi * 2 + t * 0.3
            nvgBeginPath(vg)
            nvgMoveTo(vg, cx, cy)
            local bx = cx + math.cos(bloodAngle) * eyeSize * 0.9
            local by = cy + math.sin(bloodAngle) * eyeSize * 0.9
            nvgLineTo(vg, bx, by)
            nvgStrokeColor(vg, nvgRGBA(200, 50, 50, 150))
            nvgStrokeWidth(vg, 1)
            nvgStroke(vg)
        end

        -- 瞳孔（跟随玩家）
        local pupilOffset = eyeSize * 0.3
        local pupilX = cx + math.cos(eyeAngle) * pupilOffset
        local pupilY = cy + math.sin(eyeAngle) * pupilOffset
        nvgBeginPath(vg)
        nvgCircle(vg, pupilX, pupilY, eyeSize * 0.6)
        nvgFillColor(vg, nvgRGBA(180, 30, 30, 255))
        nvgFill(vg)

        -- 瞳孔核心
        nvgBeginPath(vg)
        nvgCircle(vg, pupilX, pupilY, eyeSize * 0.25)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, 255))
        nvgFill(vg)

        -- 眼睛高光
        nvgBeginPath(vg)
        nvgCircle(vg, pupilX - eyeSize * 0.2, pupilY - eyeSize * 0.2, eyeSize * 0.15)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, 200))
        nvgFill(vg)

    elseif bossType == "dragon" then
        -- ═══════════════════════════════════════════════════════
        -- ★★★ 冰霜寒龙 - 冰晶巨龙 ★★★
        -- ═══════════════════════════════════════════════════════

        -- 环绕的冰晶粒子
        for i = 1, 12 do
            local crystalAngle = t * 1.5 + (i / 12) * math.pi * 2
            local crystalDist = w * 0.55 + math.sin(t * 3 + i) * 8
            local crystalX = cx + math.cos(crystalAngle) * crystalDist
            local crystalY = cy + math.sin(crystalAngle) * crystalDist * 0.6
            local crystalSize = 4 + math.sin(t * 5 + i * 2) * 2

            -- 冰晶发光
            DrawGlow(vg, crystalX, crystalY, crystalSize * 2, 150, 220, 255, 120)

            -- 冰晶菱形
            nvgBeginPath(vg)
            nvgMoveTo(vg, crystalX, crystalY - crystalSize)
            nvgLineTo(vg, crystalX + crystalSize * 0.6, crystalY)
            nvgLineTo(vg, crystalX, crystalY + crystalSize)
            nvgLineTo(vg, crystalX - crystalSize * 0.6, crystalY)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(200, 240, 255, 200))
            nvgFill(vg)
        end

        -- 寒气呼吸效果（底层）
        for layer = 3, 1, -1 do
            local breathOffset = layer * 6
            local breathAlpha = 40 - layer * 10

            nvgBeginPath(vg)
            nvgEllipse(vg, cx, cy + h * 0.1, w * 0.4 + breathOffset, h * 0.3 + breathOffset)
            nvgFillColor(vg, nvgRGBA(180, 230, 255, breathAlpha))
            nvgFill(vg)
        end

        -- 龙翼（左）
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - w * 0.15, cy - h * 0.1)
        nvgQuadTo(vg, cx - w * 0.5, cy - h * 0.5 + math.sin(t * 3) * 5,
                  cx - w * 0.6, cy - h * 0.2)
        nvgLineTo(vg, cx - w * 0.55, cy + h * 0.1)
        nvgQuadTo(vg, cx - w * 0.35, cy, cx - w * 0.15, cy + h * 0.1)
        nvgClosePath(vg)
        local wingGradL = nvgLinearGradient(vg, cx - w * 0.6, cy - h * 0.3, cx - w * 0.2, cy,
            nvgRGBA(40, 120, 200, 200), nvgRGBA(c[1], c[2], c[3], 255))
        nvgFillPaint(vg, wingGradL)
        nvgFill(vg)

        -- 龙翼（右）
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx + w * 0.15, cy - h * 0.1)
        nvgQuadTo(vg, cx + w * 0.5, cy - h * 0.5 + math.sin(t * 3 + 0.5) * 5,
                  cx + w * 0.6, cy - h * 0.2)
        nvgLineTo(vg, cx + w * 0.55, cy + h * 0.1)
        nvgQuadTo(vg, cx + w * 0.35, cy, cx + w * 0.15, cy + h * 0.1)
        nvgClosePath(vg)
        local wingGradR = nvgLinearGradient(vg, cx + w * 0.6, cy - h * 0.3, cx + w * 0.2, cy,
            nvgRGBA(40, 120, 200, 200), nvgRGBA(c[1], c[2], c[3], 255))
        nvgFillPaint(vg, wingGradR)
        nvgFill(vg)

        -- 龙身主体
        nvgBeginPath(vg)
        nvgEllipse(vg, cx, cy, w * 0.28, h * 0.35)
        local bodyGrad = nvgRadialGradient(vg, cx, cy - h * 0.1, 0, w * 0.35,
            nvgRGBA(150, 220, 255, 255), nvgRGBA(c[1], c[2], c[3], 255))
        nvgFillPaint(vg, bodyGrad)
        nvgFill(vg)

        -- 胸部冰晶纹路
        for i = 1, 3 do
            local lineY = cy - h * 0.15 + i * h * 0.12
            nvgBeginPath(vg)
            nvgMoveTo(vg, cx - w * 0.15, lineY)
            nvgLineTo(vg, cx, lineY + 4)
            nvgLineTo(vg, cx + w * 0.15, lineY)
            nvgStrokeColor(vg, nvgRGBA(220, 250, 255, 180))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)
        end

        -- 龙头
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - w * 0.12, cy - h * 0.3)
        nvgQuadTo(vg, cx, cy - h * 0.55, cx + w * 0.12, cy - h * 0.3)
        nvgQuadTo(vg, cx + w * 0.15, cy - h * 0.25, cx + w * 0.1, cy - h * 0.2)
        nvgLineTo(vg, cx - w * 0.1, cy - h * 0.2)
        nvgQuadTo(vg, cx - w * 0.15, cy - h * 0.25, cx - w * 0.12, cy - h * 0.3)
        nvgClosePath(vg)
        local headGrad = nvgLinearGradient(vg, cx, cy - h * 0.55, cx, cy - h * 0.2,
            nvgRGBA(200, 240, 255, 255), nvgRGBA(c[1], c[2], c[3], 255))
        nvgFillPaint(vg, headGrad)
        nvgFill(vg)

        -- 龙角（左右）
        for i = -1, 1, 2 do
            nvgBeginPath(vg)
            nvgMoveTo(vg, cx + i * w * 0.08, cy - h * 0.35)
            nvgLineTo(vg, cx + i * w * 0.2, cy - h * 0.65 + math.sin(t * 4) * 2)
            nvgLineTo(vg, cx + i * w * 0.12, cy - h * 0.4)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(220, 250, 255, 255))
            nvgFill(vg)
        end

        -- 龙眼（发光的冰蓝色）
        local eyeAngle = 0
        if getPlayer() and getPlayer().x and getPlayer().y then
            eyeAngle = math.atan2(getPlayer().y - enemy.y, getPlayer().x - enemy.x)
        end

        for i = -1, 1, 2 do
            local eyeX = cx + i * w * 0.06
            local eyeY = cy - h * 0.32
            local eyeSize = 6

            -- 眼睛发光
            DrawGlow(vg, eyeX, eyeY, eyeSize * 2, 100, 200, 255, 200)

            -- 眼白
            nvgBeginPath(vg)
            nvgEllipse(vg, eyeX, eyeY, eyeSize, eyeSize * 0.6)
            nvgFillColor(vg, nvgRGBA(230, 250, 255, 255))
            nvgFill(vg)

            -- 瞳孔
            local pupilDist = eyeSize * 0.2
            local px = eyeX + math.cos(eyeAngle) * pupilDist
            local py = eyeY + math.sin(eyeAngle) * pupilDist * 0.6

            nvgBeginPath(vg)
            nvgCircle(vg, px, py, eyeSize * 0.4)
            nvgFillColor(vg, nvgRGBA(20, 80, 150, 255))
            nvgFill(vg)

            -- 眼睛高光
            nvgBeginPath(vg)
            nvgCircle(vg, eyeX - 2, eyeY - 1, 2)
            nvgFillColor(vg, nvgRGBA(255, 255, 255, 230))
            nvgFill(vg)
        end

        -- 龙尾（底部延伸）
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - w * 0.08, cy + h * 0.3)
        nvgQuadTo(vg, cx - w * 0.15, cy + h * 0.5, cx - w * 0.25, cy + h * 0.45 + math.sin(t * 4) * 5)
        nvgLineTo(vg, cx - w * 0.2, cy + h * 0.4)
        nvgQuadTo(vg, cx - w * 0.1, cy + h * 0.35, cx + w * 0.08, cy + h * 0.3)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 230))
        nvgFill(vg)

    elseif bossType == "storm" then
        -- ═══════════════════════════════════════════════════════
        -- ★★★ 毁灭风暴核心 - 机械混沌体 ★★★
        -- ═══════════════════════════════════════════════════════

        -- 外层能量风暴环
        for ring = 1, 3 do
            local ringRadius = w * 0.3 + ring * 12
            local ringRot = t * (1.5 - ring * 0.3) * (ring % 2 == 0 and -1 or 1)
            local segments = 8 + ring * 2

            nvgSave(vg)
            nvgTranslate(vg, cx, cy)
            nvgRotate(vg, ringRot)

            -- 绘制分段环
            for i = 1, segments do
                local segAngle = (i / segments) * math.pi * 2
                local segLen = math.pi * 2 / segments * 0.7

                nvgBeginPath(vg)
                nvgArc(vg, 0, 0, ringRadius, segAngle, segAngle + segLen, NVG_CW)
                nvgStrokeWidth(vg, 4 - ring * 0.5)
                local alpha = 200 - ring * 40
                nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], alpha))
                nvgStroke(vg)
            end

            nvgRestore(vg)
        end

        -- 中层旋转齿轮组
        nvgSave(vg)
        nvgTranslate(vg, cx, cy)
        nvgRotate(vg, t * 2)

        -- 外齿轮
        nvgBeginPath(vg)
        local gearTeeth = 12
        for i = 0, gearTeeth * 2 - 1 do
            local angle = (i / (gearTeeth * 2)) * math.pi * 2
            local radius = (i % 2 == 0) and (w * 0.32 * pulse) or (w * 0.25 * pulse)
            local gx = math.cos(angle) * radius
            local gy = math.sin(angle) * radius
            if i == 0 then
                nvgMoveTo(vg, gx, gy)
            else
                nvgLineTo(vg, gx, gy)
            end
        end
        nvgClosePath(vg)
        local gearGrad = nvgRadialGradient(vg, 0, 0, 0, w * 0.35,
            nvgRGBA(255, 220, 100, 255),
            nvgRGBA(c[1], c[2], c[3], 255))
        nvgFillPaint(vg, gearGrad)
        nvgFill(vg)
        nvgStrokeColor(vg, nvgRGBA(80, 60, 20, 255))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)

        nvgRestore(vg)

        -- 内层逆向齿轮
        nvgSave(vg)
        nvgTranslate(vg, cx, cy)
        nvgRotate(vg, -t * 3.5)

        nvgBeginPath(vg)
        local innerTeeth = 8
        for i = 0, innerTeeth * 2 - 1 do
            local angle = (i / (innerTeeth * 2)) * math.pi * 2
            local radius = (i % 2 == 0) and (w * 0.2) or (w * 0.14)
            local gx = math.cos(angle) * radius
            local gy = math.sin(angle) * radius
            if i == 0 then
                nvgMoveTo(vg, gx, gy)
            else
                nvgLineTo(vg, gx, gy)
            end
        end
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(255, 200, 50, 255))
        nvgFill(vg)
        nvgStrokeColor(vg, nvgRGBA(100, 80, 30, 255))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)

        nvgRestore(vg)

        -- 核心能量球（脉动）
        DrawGlow(vg, cx, cy, w * 0.25 * fastPulse, 255, 255, 200, 200)

        nvgBeginPath(vg)
        nvgCircle(vg, cx, cy, w * 0.1 * fastPulse)
        local coreGrad = nvgRadialGradient(vg, cx, cy, 0, w * 0.12,
            nvgRGBA(255, 255, 255, 255),
            nvgRGBA(255, 200, 50, 255))
        nvgFillPaint(vg, coreGrad)
        nvgFill(vg)

        -- 周围高速旋转能量球
        local orbCount = 10
        for i = 1, orbCount do
            local orbAngle = t * 3 + (i / orbCount) * math.pi * 2
            local orbDist = w * 0.55 + math.sin(t * 5 + i) * 5
            local orbX = cx + math.cos(orbAngle) * orbDist
            local orbY = cy + math.sin(orbAngle) * orbDist
            local orbSize = 5 + math.sin(t * 8 + i * 2) * 2

            DrawGlow(vg, orbX, orbY, orbSize * 2, c[1], c[2], c[3], 150)

            nvgBeginPath(vg)
            nvgCircle(vg, orbX, orbY, orbSize)
            nvgFillColor(vg, nvgRGBA(255, 230, 150, 255))
            nvgFill(vg)
        end

        -- 闪电连接效果
        if math.random() < 0.3 then
            local lightningStart = math.random(1, orbCount)
            local lightningEnd = (lightningStart + math.random(2, 4)) % orbCount + 1

            local startAngle = t * 3 + (lightningStart / orbCount) * math.pi * 2
            local endAngle = t * 3 + (lightningEnd / orbCount) * math.pi * 2

            local sx = cx + math.cos(startAngle) * w * 0.55
            local sy = cy + math.sin(startAngle) * w * 0.55
            local ex = cx + math.cos(endAngle) * w * 0.55
            local ey = cy + math.sin(endAngle) * w * 0.55

            nvgBeginPath(vg)
            nvgMoveTo(vg, sx, sy)
            local mx = (sx + ex) / 2 + (math.random() - 0.5) * 20
            local my = (sy + ey) / 2 + (math.random() - 0.5) * 20
            nvgQuadTo(vg, mx, my, ex, ey)
            nvgStrokeColor(vg, nvgRGBA(255, 255, 200, 180))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)
        end

    elseif bossType == "shadow" then
        -- ═══════════════════════════════════════════════════════
        -- ★★★ 暗影刺客 - 幽暗潜行者 ★★★
        -- ═══════════════════════════════════════════════════════

        -- 暗影雾气效果
        for layer = 4, 1, -1 do
            local fogOffset = layer * 8
            local fogAlpha = 30 - layer * 5
            local fogPulse = 1 + math.sin(t * 2 + layer) * 0.1

            nvgBeginPath(vg)
            nvgEllipse(vg, cx, cy, w * 0.35 * fogPulse + fogOffset, h * 0.3 * fogPulse + fogOffset)
            nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], fogAlpha))
            nvgFill(vg)
        end

        -- 暗影残影（分身效果）
        for i = 1, 4 do
            local ghostOffset = math.sin(t * 3 + i * 1.5) * 15
            local ghostAlpha = 60 - i * 12
            local ghostX = cx + ghostOffset * (i % 2 == 0 and 1 or -1)
            local ghostY = cy + math.cos(t * 4 + i) * 5

            nvgBeginPath(vg)
            nvgEllipse(vg, ghostX, ghostY, w * 0.2, h * 0.28)
            nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], ghostAlpha))
            nvgFill(vg)
        end

        -- 刺客主体
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx, cy - h * 0.35)
        nvgQuadTo(vg, cx + w * 0.22, cy - h * 0.15, cx + w * 0.18, cy + h * 0.15)
        nvgLineTo(vg, cx + w * 0.08, cy + h * 0.35)
        nvgLineTo(vg, cx, cy + h * 0.2)
        nvgLineTo(vg, cx - w * 0.08, cy + h * 0.35)
        nvgLineTo(vg, cx - w * 0.18, cy + h * 0.15)
        nvgQuadTo(vg, cx - w * 0.22, cy - h * 0.15, cx, cy - h * 0.35)
        nvgClosePath(vg)
        local shadowGrad = nvgLinearGradient(vg, cx, cy - h * 0.35, cx, cy + h * 0.35,
            nvgRGBA(120, 80, 180, 255), nvgRGBA(40, 20, 60, 255))
        nvgFillPaint(vg, shadowGrad)
        nvgFill(vg)

        -- 披风飘动
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx - w * 0.15, cy)
        nvgQuadTo(vg, cx - w * 0.4, cy + h * 0.2 + math.sin(t * 4) * 10,
                  cx - w * 0.35, cy + h * 0.5)
        nvgLineTo(vg, cx - w * 0.05, cy + h * 0.2)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(60, 30, 100, 200))
        nvgFill(vg)

        nvgBeginPath(vg)
        nvgMoveTo(vg, cx + w * 0.15, cy)
        nvgQuadTo(vg, cx + w * 0.4, cy + h * 0.2 + math.sin(t * 4 + 0.5) * 10,
                  cx + w * 0.35, cy + h * 0.5)
        nvgLineTo(vg, cx + w * 0.05, cy + h * 0.2)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(60, 30, 100, 200))
        nvgFill(vg)

        -- 发光的眼睛（双眼）
        for i = -1, 1, 2 do
            local eyeX = cx + i * w * 0.06
            local eyeY = cy - h * 0.15

            DrawGlow(vg, eyeX, eyeY, 8, 200, 100, 255, 200)

            nvgBeginPath(vg)
            nvgEllipse(vg, eyeX, eyeY, 4, 3)
            nvgFillColor(vg, nvgRGBA(220, 150, 255, 255))
            nvgFill(vg)
        end

        -- 飞旋的匕首
        for i = 1, 3 do
            local bladeAngle = t * 4 + (i / 3) * math.pi * 2
            local bladeDist = w * 0.45
            local bladeX = cx + math.cos(bladeAngle) * bladeDist
            local bladeY = cy + math.sin(bladeAngle) * bladeDist * 0.6

            nvgSave(vg)
            nvgTranslate(vg, bladeX, bladeY)
            nvgRotate(vg, bladeAngle + math.pi / 2)

            nvgBeginPath(vg)
            nvgMoveTo(vg, 0, -8)
            nvgLineTo(vg, 3, 0)
            nvgLineTo(vg, 0, 8)
            nvgLineTo(vg, -3, 0)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(180, 150, 220, 230))
            nvgFill(vg)

            nvgRestore(vg)
        end

    elseif bossType == "lava" then
        -- ═══════════════════════════════════════════════════════
        -- ★★★ 熔岩巨兽 - 火焰泰坦 ★★★
        -- ═══════════════════════════════════════════════════════

        -- 熔岩滴落效果
        for i = 1, 6 do
            local dropX = cx + (i - 3.5) * w * 0.12
            local dropY = cy + h * 0.3 + math.abs(math.sin(t * 2 + i)) * 20
            local dropSize = 4 + math.sin(t * 3 + i * 2) * 2

            DrawGlow(vg, dropX, dropY, dropSize * 2, 255, 150, 50, 150)

            nvgBeginPath(vg)
            nvgCircle(vg, dropX, dropY, dropSize)
            nvgFillColor(vg, nvgRGBA(255, 200, 100, 200))
            nvgFill(vg)
        end

        -- 岩石外壳
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx, cy - h * 0.4)
        nvgQuadTo(vg, cx + w * 0.35, cy - h * 0.25, cx + w * 0.4, cy)
        nvgQuadTo(vg, cx + w * 0.35, cy + h * 0.35, cx, cy + h * 0.45)
        nvgQuadTo(vg, cx - w * 0.35, cy + h * 0.35, cx - w * 0.4, cy)
        nvgQuadTo(vg, cx - w * 0.35, cy - h * 0.25, cx, cy - h * 0.4)
        nvgClosePath(vg)
        local rockGrad = nvgLinearGradient(vg, cx, cy - h * 0.4, cx, cy + h * 0.4,
            nvgRGBA(80, 50, 40, 255), nvgRGBA(40, 25, 20, 255))
        nvgFillPaint(vg, rockGrad)
        nvgFill(vg)

        -- 裂纹发光（熔岩核心透出）
        for i = 1, 5 do
            local crackAngle = (i / 5) * math.pi * 2 + t * 0.3
            local crackLen = w * 0.2 + math.sin(t * 2 + i) * 5
            local startX = cx + math.cos(crackAngle) * w * 0.08
            local startY = cy + math.sin(crackAngle) * h * 0.08
            local endX = cx + math.cos(crackAngle) * crackLen
            local endY = cy + math.sin(crackAngle) * crackLen * 0.8

            nvgBeginPath(vg)
            nvgMoveTo(vg, startX, startY)
            local mx = (startX + endX) / 2 + (math.random() - 0.5) * 5
            local my = (startY + endY) / 2 + (math.random() - 0.5) * 5
            nvgQuadTo(vg, mx, my, endX, endY)
            nvgStrokeColor(vg, nvgRGBA(255, 150 + math.sin(t * 4 + i) * 50, 50, 200))
            nvgStrokeWidth(vg, 3)
            nvgStroke(vg)
        end

        -- 内核熔岩
        nvgBeginPath(vg)
        nvgEllipse(vg, cx, cy, w * 0.15, h * 0.18)
        local coreGrad = nvgRadialGradient(vg, cx, cy, 0, w * 0.2,
            nvgRGBA(255, 255, 200, 255), nvgRGBA(255, 100, 30, 255))
        nvgFillPaint(vg, coreGrad)
        nvgFill(vg)

        -- 火焰眼睛
        for i = -1, 1, 2 do
            local eyeX = cx + i * w * 0.12
            local eyeY = cy - h * 0.1

            DrawGlow(vg, eyeX, eyeY, 10, 255, 180, 50, 220)

            nvgBeginPath(vg)
            nvgMoveTo(vg, eyeX - 6, eyeY)
            nvgQuadTo(vg, eyeX, eyeY - 5, eyeX + 6, eyeY)
            nvgQuadTo(vg, eyeX, eyeY + 3, eyeX - 6, eyeY)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(255, 220, 100, 255))
            nvgFill(vg)
        end

        -- 头顶火焰
        for i = 1, 4 do
            local flameX = cx + (i - 2.5) * w * 0.08
            local flameH = 15 + math.sin(t * 6 + i * 2) * 8
            local flameY = cy - h * 0.35 - flameH / 2

            nvgBeginPath(vg)
            nvgMoveTo(vg, flameX - 5, cy - h * 0.3)
            nvgQuadTo(vg, flameX - 3, flameY, flameX, cy - h * 0.35 - flameH)
            nvgQuadTo(vg, flameX + 3, flameY, flameX + 5, cy - h * 0.3)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(255, 200, 50, 200))
            nvgFill(vg)
        end

    elseif bossType == "thunder" then
        -- ═══════════════════════════════════════════════════════
        -- ★★★ 雷霆领主 - 电弧风暴 ★★★
        -- ═══════════════════════════════════════════════════════

        -- 电弧环绕
        for i = 1, 6 do
            if math.random() < 0.5 then
                local arcAngle = t * 2 + (i / 6) * math.pi * 2
                local arcDist = w * 0.4 + math.random() * 10
                local sx = cx + math.cos(arcAngle) * arcDist
                local sy = cy + math.sin(arcAngle) * arcDist * 0.7
                local ex = cx + math.cos(arcAngle + 0.5) * (arcDist - 10)
                local ey = cy + math.sin(arcAngle + 0.5) * (arcDist - 10) * 0.7

                nvgBeginPath(vg)
                nvgMoveTo(vg, sx, sy)
                local mx = (sx + ex) / 2 + (math.random() - 0.5) * 15
                local my = (sy + ey) / 2 + (math.random() - 0.5) * 15
                nvgQuadTo(vg, mx, my, ex, ey)
                nvgStrokeColor(vg, nvgRGBA(200, 180, 255, 180))
                nvgStrokeWidth(vg, 2)
                nvgStroke(vg)
            end
        end

        -- 能量护盾
        nvgBeginPath(vg)
        nvgEllipse(vg, cx, cy, w * 0.35 * pulse, h * 0.4 * pulse)
        nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 100))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)

        -- 雷霆主体
        nvgBeginPath(vg)
        nvgMoveTo(vg, cx, cy - h * 0.38)
        nvgQuadTo(vg, cx + w * 0.28, cy - h * 0.2, cx + w * 0.25, cy + h * 0.1)
        nvgQuadTo(vg, cx + w * 0.15, cy + h * 0.35, cx, cy + h * 0.4)
        nvgQuadTo(vg, cx - w * 0.15, cy + h * 0.35, cx - w * 0.25, cy + h * 0.1)
        nvgQuadTo(vg, cx - w * 0.28, cy - h * 0.2, cx, cy - h * 0.38)
        nvgClosePath(vg)
        local thunderGrad = nvgLinearGradient(vg, cx, cy - h * 0.4, cx, cy + h * 0.4,
            nvgRGBA(200, 180, 255, 255), nvgRGBA(100, 60, 180, 255))
        nvgFillPaint(vg, thunderGrad)
        nvgFill(vg)

        -- 闪电符文
        for i = 1, 3 do
            local runeY = cy - h * 0.15 + i * h * 0.12
            local runeW = w * 0.12

            nvgBeginPath(vg)
            nvgMoveTo(vg, cx - runeW, runeY)
            nvgLineTo(vg, cx, runeY - 3)
            nvgLineTo(vg, cx + runeW, runeY)
            nvgStrokeColor(vg, nvgRGBA(255, 240, 180, 150 + math.sin(t * 5 + i) * 50))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)
        end

        -- 电能眼睛
        for i = -1, 1, 2 do
            local eyeX = cx + i * w * 0.08
            local eyeY = cy - h * 0.12

            DrawGlow(vg, eyeX, eyeY, 10, 200, 180, 255, 220)

            nvgBeginPath(vg)
            nvgCircle(vg, eyeX, eyeY, 5)
            nvgFillColor(vg, nvgRGBA(255, 255, 220, 255))
            nvgFill(vg)

            -- 电弧从眼睛射出
            if math.random() < 0.3 then
                nvgBeginPath(vg)
                nvgMoveTo(vg, eyeX, eyeY)
                nvgLineTo(vg, eyeX + i * 15 + math.random(-5, 5), eyeY + math.random(-8, 8))
                nvgStrokeColor(vg, nvgRGBA(200, 180, 255, 200))
                nvgStrokeWidth(vg, 1.5)
                nvgStroke(vg)
            end
        end

        -- 头顶电能球
        local crownY = cy - h * 0.35
        DrawGlow(vg, cx, crownY, 15, 200, 180, 255, 200)

        nvgBeginPath(vg)
        nvgCircle(vg, cx, crownY, 8 + math.sin(t * 6) * 2)
        local crownGrad = nvgRadialGradient(vg, cx, crownY, 0, 10,
            nvgRGBA(255, 255, 255, 255), nvgRGBA(c[1], c[2], c[3], 255))
        nvgFillPaint(vg, crownGrad)
        nvgFill(vg)
    end

    -- ═══════════════════════════════════════════════════════
    -- BOSS 名字显示（发光效果）
    -- ═══════════════════════════════════════════════════════
    if enemy.name then
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 16)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_BOTTOM)

        -- 文字阴影/发光
        nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 150))
        nvgText(vg, cx + 1, y - 14, enemy.name)
        nvgText(vg, cx - 1, y - 14, enemy.name)
        nvgText(vg, cx, y - 13, enemy.name)
        nvgText(vg, cx, y - 15, enemy.name)

        -- 主文字
        nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
        nvgText(vg, cx, y - 14, enemy.name)
    end

    -- ═══════════════════════════════════════════════════════
    -- 血量条（BOSS 专用豪华血条）
    -- ═══════════════════════════════════════════════════════
    local barWidth = w * 1.2
    local barHeight = 8
    local barX = cx - barWidth / 2
    local barY = y - 10

    -- 外框发光
    DrawGlow(vg, cx, barY + barHeight / 2, barWidth * 0.6, c[1], c[2], c[3], 80)

    -- 深色背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX - 3, barY - 3, barWidth + 6, barHeight + 6, 4)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 220))
    nvgFill(vg)

    -- 边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX - 2, barY - 2, barWidth + 4, barHeight + 4, 3)
    nvgStrokeColor(vg, nvgRGBA(c[1], c[2], c[3], 200))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)

    -- 血量渐变
    local healthRatio = enemy.health / enemy.maxHealth
    local healthGrad
    if healthRatio > 0.5 then
        healthGrad = nvgLinearGradient(vg, barX, barY, barX, barY + barHeight,
            nvgRGBA(150, 255, 150, 255), nvgRGBA(80, 200, 80, 255))
    elseif healthRatio > 0.25 then
        healthGrad = nvgLinearGradient(vg, barX, barY, barX, barY + barHeight,
            nvgRGBA(255, 230, 100, 255), nvgRGBA(255, 180, 50, 255))
    else
        healthGrad = nvgLinearGradient(vg, barX, barY, barX, barY + barHeight,
            nvgRGBA(255, 120, 120, 255), nvgRGBA(255, 60, 60, 255))
    end

    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX, barY, barWidth * healthRatio, barHeight, 2)
    nvgFillPaint(vg, healthGrad)
    nvgFill(vg)

    -- 血条高光
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX, barY, barWidth * healthRatio, barHeight * 0.4, 2)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 80))
    nvgFill(vg)
end

-- ====================================================================
-- 竞技场 BOSS 渲染 (Stage 8)
-- ====================================================================
DrawArenaBoss = function(vg, x, y, enemy)
    local w = enemy.width
    local h = enemy.height
    local c = enemy.color or {150, 30, 180}
    local cx = x + w / 2
    local cy = y + h / 2
    local t = enemy.flyPhase or 0
    local pulse = 1 + 0.12 * math.sin(t * 4)
    local healthRatio = enemy.health / enemy.maxHealth

    -- 多层暗紫色光晕
    DrawGlow(vg, cx, cy, w * 1.3 * pulse, c[1], c[2], c[3], 40)
    DrawGlow(vg, cx, cy, w * 0.9, c[1], c[2], c[3], 70)
    DrawGlow(vg, cx, cy, w * 0.5, 200, 100, 255, 50)

    -- 旋转裂隙光环（6道能量裂隙）
    local riftCount = 6
    for i = 1, riftCount do
        local angle = (i / riftCount) * math.pi * 2 + t * 1.5
        local len = w * 0.55 * pulse
        local x1 = cx + math.cos(angle) * w * 0.2
        local y1 = cy + math.sin(angle) * h * 0.2
        local x2 = cx + math.cos(angle) * len
        local y2 = cy + math.sin(angle) * len

        nvgBeginPath(vg)
        nvgMoveTo(vg, x1, y1)
        nvgLineTo(vg, x2, y2)
        local alpha = 180 + math.floor(math.sin(t * 6 + i) * 60)
        nvgStrokeColor(vg, nvgRGBA(180, 60, 255, alpha))
        nvgStrokeWidth(vg, 3)
        nvgStroke(vg)

        -- 裂隙端点光点
        DrawGlow(vg, x2, y2, 6, 220, 120, 255, alpha)
    end

    -- 核心菱形身体
    nvgBeginPath(vg)
    nvgMoveTo(vg, cx, cy - h * 0.35 * pulse)
    nvgLineTo(vg, cx + w * 0.35 * pulse, cy)
    nvgLineTo(vg, cx, cy + h * 0.35 * pulse)
    nvgLineTo(vg, cx - w * 0.35 * pulse, cy)
    nvgClosePath(vg)
    local bodyGrad = nvgLinearGradient(vg, cx, cy - h * 0.35, cx, cy + h * 0.35,
        nvgRGBA(100, 20, 140, 240), nvgRGBA(180, 50, 220, 200))
    nvgFillPaint(vg, bodyGrad)
    nvgFill(vg)

    -- 菱形边框
    nvgStrokeColor(vg, nvgRGBA(220, 140, 255, 200))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 中心邪眼
    local eyeR = w * 0.12
    nvgBeginPath(vg)
    nvgCircle(vg, cx, cy, eyeR)
    nvgFillColor(vg, nvgRGBA(255, 50, 80, 255))
    nvgFill(vg)
    DrawGlow(vg, cx, cy, eyeR * 2, 255, 50, 80, 120)

    -- 瞳孔（朝向玩家方向偏移）
    local pupilOffX = enemy.facingRight and (eyeR * 0.3) or (-eyeR * 0.3)
    nvgBeginPath(vg)
    nvgCircle(vg, cx + pupilOffX, cy, eyeR * 0.45)
    nvgFillColor(vg, nvgRGBA(40, 0, 20, 255))
    nvgFill(vg)

    -- 低血量时红色脉冲警告
    if healthRatio < 0.4 then
        local rage = math.sin(t * 10) * 0.5 + 0.5
        DrawGlow(vg, cx, cy, w * 0.7, 255, 30, 30, math.floor(60 * rage))
    end

    -- 闪现残影效果（闪现后短暂）
    local teleTimer = enemy.teleportTimer or 0
    if teleTimer < 0.5 then
        local fadeAlpha = math.floor((1 - teleTimer / 0.5) * 100)
        DrawGlow(vg, cx, cy, w * 0.8, 200, 100, 255, fadeAlpha)
    end
end

-- 绘制敌人弹幕
function M.DrawEnemyProjectiles(vg)
    for _, proj in ipairs(getEnemyProjectiles()) do
        local screenX, screenY = WorldToScreen(proj.x, proj.y)
        local c = proj.color or {255, 100, 100}
        local radius = proj.radius or 4  -- 使用弹幕自定义尺寸

        if proj.subtype == "hot_tile" then
            -- ★★★ 炽热瓦片弹幕（大猩猩Boss投掷）★★★
            local tileSize = radius * 2
            local halfSize = radius
            local t = proj.lifetime or 0

            -- 旋转效果（飞行中旋转）
            nvgSave(vg)
            nvgTranslate(vg, screenX, screenY)
            nvgRotate(vg, t * 6.0)

            -- 外层炽热光晕
            DrawGlow(vg, 0, 0, halfSize * 3, 255, 80, 20, 120)
            DrawGlow(vg, 0, 0, halfSize * 2, 255, 120, 40, 160)

            -- 瓦片本体（方形）
            local gradient = nvgLinearGradient(vg, -halfSize, -halfSize, halfSize, halfSize,
                nvgRGBA(255, 200, 80, 255),
                nvgRGBA(200, 50, 20, 255))
            nvgBeginPath(vg)
            nvgRect(vg, -halfSize, -halfSize, tileSize, tileSize)
            nvgFillPaint(vg, gradient)
            nvgFill(vg)

            -- 表面热纹（裂缝发光线条）
            nvgStrokeColor(vg, nvgRGBA(255, 255, 150, 200))
            nvgStrokeWidth(vg, 1.5)
            nvgBeginPath(vg)
            nvgMoveTo(vg, -halfSize * 0.6, -halfSize)
            nvgLineTo(vg, 0, 0)
            nvgLineTo(vg, halfSize, halfSize * 0.4)
            nvgStroke(vg)
            nvgBeginPath(vg)
            nvgMoveTo(vg, halfSize * 0.3, -halfSize)
            nvgLineTo(vg, -halfSize * 0.2, halfSize * 0.7)
            nvgStroke(vg)

            -- 白色高光边缘
            nvgBeginPath(vg)
            nvgRect(vg, -halfSize, -halfSize, tileSize, tileSize)
            nvgStrokeColor(vg, nvgRGBA(255, 255, 200, 180))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)

            -- 火星粒子拖尾效果
            local sparkCount = 3
            for s = 1, sparkCount do
                local angle = t * 4 + s * 2.1
                local dist = halfSize * (1.2 + math.sin(angle) * 0.5)
                local sx = math.cos(angle) * dist
                local sy = math.sin(angle) * dist
                nvgBeginPath(vg)
                nvgCircle(vg, sx, sy, 2)
                nvgFillColor(vg, nvgRGBA(255, 220, 100, 180))
                nvgFill(vg)
            end

            nvgRestore(vg)
        elseif proj.glow then
            -- ★★★ 增强版高亮发光效果（BOSS弹幕专用）★★★
            -- 外层大范围辉光
            DrawGlow(vg, screenX, screenY, radius * 4, c[1], c[2], c[3], 100)
            -- 中层强烈光晕
            DrawGlow(vg, screenX, screenY, radius * 2.5, c[1], c[2], c[3], 180)
            -- 内层核心光芒
            DrawGlow(vg, screenX, screenY, radius * 1.5, 255, 255, 255, 150)

            -- 弹幕核心 - 渐变填充
            local gradient = nvgRadialGradient(vg, screenX, screenY, 0, radius,
                nvgRGBA(255, 255, 255, 255),
                nvgRGBA(c[1], c[2], c[3], 255))
            nvgBeginPath(vg)
            nvgCircle(vg, screenX, screenY, radius)
            nvgFillPaint(vg, gradient)
            nvgFill(vg)

            -- 外环装饰
            nvgBeginPath(vg)
            nvgCircle(vg, screenX, screenY, radius * 1.2)
            nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 180))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)
        else
            -- 普通发光效果
            DrawGlow(vg, screenX, screenY, radius * 2.5, c[1], c[2], c[3], 180)

            -- 弹幕核心
            nvgBeginPath(vg)
            nvgCircle(vg, screenX, screenY, radius)
            nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 255))
            nvgFill(vg)

            -- 内核高光
            nvgBeginPath(vg)
            nvgCircle(vg, screenX, screenY, radius * 0.5)
            nvgFillColor(vg, nvgRGBA(255, 255, 255, 200))
            nvgFill(vg)
        end
    end
end

-- ====================================================================
-- 跳砸怪渲染（岩石质感的重型装甲怪物）
-- ====================================================================
DrawStomperEnemy = function(vg, x, y, w, h, frame, enemy)
    local stompState = enemy.stompState or "patrol"
    local baseColor = ENEMY_TYPES.stomper.color
    local r, g, b = baseColor[1], baseColor[2], baseColor[3]

    -- 根据状态调整颜色
    local bodyOffsetY = 0
    if stompState == "jump" then
        -- 上升中：身体压缩
        bodyOffsetY = -2
    elseif stompState == "stomp" then
        -- 下砸中：拉伸 + 红色警告
        r, g, b = 180, 60, 40
        bodyOffsetY = 2
    elseif stompState == "recover" then
        -- 恢复中：闪烁
        local flash = math.sin((enemy.stompRecoverTimer or 0) * 15)
        if flash > 0 then r, g, b = 160, 140, 120 end
    end

    -- 身体（厚重的矩形 + 圆角，像岩石块）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 2, y + bodyOffsetY + 4, w - 4, h - 4, 6)
    nvgFillColor(vg, nvgRGBA(r, g, b, 255))
    nvgFill(vg)

    -- 装甲纹理（横向条纹表示厚重感）
    for i = 0, 2 do
        nvgBeginPath(vg)
        local lineY = y + bodyOffsetY + 10 + i * 8
        nvgMoveTo(vg, x + 5, lineY)
        nvgLineTo(vg, x + w - 5, lineY)
        nvgStrokeColor(vg, nvgRGBA(r + 30, g + 30, b + 30, 150))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)
    end

    -- 装甲高光边缘
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + 2, y + bodyOffsetY + 4, w - 4, 4, 3)
    nvgFillColor(vg, nvgRGBA(r + 50, g + 50, b + 50, 120))
    nvgFill(vg)

    -- 眼睛（愤怒的红色小眼）
    local eyeY = y + bodyOffsetY + 10
    -- 左眼
    nvgBeginPath(vg)
    nvgCircle(vg, x + w * 0.3, eyeY, 3)
    nvgFillColor(vg, nvgRGBA(255, 60, 30, 255))
    nvgFill(vg)
    -- 右眼
    nvgBeginPath(vg)
    nvgCircle(vg, x + w * 0.7, eyeY, 3)
    nvgFillColor(vg, nvgRGBA(255, 60, 30, 255))
    nvgFill(vg)
    -- 眼睛发光
    DrawGlow(vg, x + w * 0.3, eyeY, 6, 255, 60, 30, 80)
    DrawGlow(vg, x + w * 0.7, eyeY, 6, 255, 60, 30, 80)

    -- 底部尖刺（砸地用的突起）
    for i = 0, 3 do
        nvgBeginPath(vg)
        local spikeX = x + 6 + i * (w - 12) / 3
        nvgMoveTo(vg, spikeX - 3, y + h)
        nvgLineTo(vg, spikeX, y + h + 4)
        nvgLineTo(vg, spikeX + 3, y + h)
        nvgFillColor(vg, nvgRGBA(r - 20, g - 20, b - 20, 255))
        nvgFill(vg)
    end

    -- 砸地时的震波视觉
    if stompState == "recover" then
        local recoverProgress = 1 - (enemy.stompRecoverTimer or 0) / 0.8
        local waveAlpha = math.max(0, 180 * (1 - recoverProgress))
        local waveRadius = 30 + recoverProgress * 50
        DrawGlow(vg, x + w / 2, y + h, waveRadius, 200, 150, 100, waveAlpha)
    end

    -- 装甲光泽标记（菱形图案表示免疫子弹）
    nvgBeginPath(vg)
    local cx, cy = x + w / 2, y + bodyOffsetY + h / 2 + 2
    nvgMoveTo(vg, cx, cy - 5)
    nvgLineTo(vg, cx + 4, cy)
    nvgLineTo(vg, cx, cy + 5)
    nvgLineTo(vg, cx - 4, cy)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(220, 200, 160, 180))
    nvgFill(vg)
end

-- ====================================================================
-- 毛毛虫怪渲染（蠕动的多节虫体）
-- ====================================================================
DrawCaterpillarEnemy = function(vg, x, y, w, h, frame, enemy)
    local baseColor = ENEMY_TYPES.caterpillar.color
    local r, g, b = baseColor[1], baseColor[2], baseColor[3]
    local isRushing = enemy.isRushing
    local wrigglePhase = enemy.wrigglePhase or 0
    local segments = 5  -- 身体节数
    local segW = w / segments

    -- 冲刺时变红
    if isRushing then
        r = math.min(255, r + 80)
        g = math.max(0, g - 40)
    end

    -- 绘制身体各节（每节有蠕动偏移）
    for i = 0, segments - 1 do
        local segX = x + i * segW
        local waveOffset = math.sin(wrigglePhase + i * 1.2) * (isRushing and 1.5 or 3)
        local segY = y + waveOffset

        -- 身体节的大小（中间大两头小）
        local sizeFactor = 1 - math.abs(i - segments / 2) / (segments / 2) * 0.3
        local segH = h * sizeFactor
        local segYOffset = (h - segH) / 2

        -- 节颜色（交替深浅）
        local colorShift = (i % 2 == 0) and 0 or 20

        -- 身体节
        nvgBeginPath(vg)
        nvgRoundedRect(vg, segX + 1, segY + segYOffset, segW - 2, segH, 4)
        nvgFillColor(vg, nvgRGBA(r + colorShift, g + colorShift, b + colorShift, 255))
        nvgFill(vg)

        -- 节的高光
        nvgBeginPath(vg)
        nvgRoundedRect(vg, segX + 2, segY + segYOffset, segW - 4, segH * 0.3, 2)
        nvgFillColor(vg, nvgRGBA(r + 40, g + 40, b + 20, 100))
        nvgFill(vg)

        -- 小腿（每节下方两个小点）
        if i > 0 and i < segments - 1 then
            local legPhase = math.sin(wrigglePhase * 2 + i * 0.8)
            nvgBeginPath(vg)
            nvgCircle(vg, segX + segW * 0.3, segY + segYOffset + segH + 1 + legPhase, 1.5)
            nvgFillColor(vg, nvgRGBA(r - 30, g - 30, b - 30, 200))
            nvgFill(vg)
            nvgBeginPath(vg)
            nvgCircle(vg, segX + segW * 0.7, segY + segYOffset + segH + 1 - legPhase, 1.5)
            nvgFillColor(vg, nvgRGBA(r - 30, g - 30, b - 30, 200))
            nvgFill(vg)
        end
    end

    -- 头部（第一节上方的触角和眼睛）
    local headX = x
    local headWave = math.sin(wrigglePhase) * (isRushing and 1.5 or 3)
    local headY = y + headWave
    local dir = (enemy.vx or 0) >= 0 and 1 or -1
    local eyeX = dir > 0 and (headX + segW * 0.6) or (headX + segW * 0.4)

    -- 眼睛
    nvgBeginPath(vg)
    nvgCircle(vg, eyeX, headY + h * 0.3, 3)
    nvgFillColor(vg, nvgRGBA(255, 255, 200, 255))
    nvgFill(vg)
    -- 瞳孔
    nvgBeginPath(vg)
    nvgCircle(vg, eyeX + dir * 1, headY + h * 0.3, 1.5)
    nvgFillColor(vg, nvgRGBA(20, 20, 20, 255))
    nvgFill(vg)

    -- 触角（头顶两根）
    local antBaseX = dir > 0 and (headX + segW * 0.5) or (headX + segW * 0.5)
    local antWave = math.sin(wrigglePhase * 1.5)
    -- 左触角
    nvgBeginPath(vg)
    nvgMoveTo(vg, antBaseX - 3, headY)
    nvgLineTo(vg, antBaseX - 6 + antWave * 2, headY - 8)
    nvgStrokeColor(vg, nvgRGBA(r + 20, g + 20, b, 255))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, antBaseX - 6 + antWave * 2, headY - 8, 2)
    nvgFillColor(vg, nvgRGBA(255, 200, 50, 255))
    nvgFill(vg)
    -- 右触角
    nvgBeginPath(vg)
    nvgMoveTo(vg, antBaseX + 3, headY)
    nvgLineTo(vg, antBaseX + 6 - antWave * 2, headY - 8)
    nvgStrokeColor(vg, nvgRGBA(r + 20, g + 20, b, 255))
    nvgStrokeWidth(vg, 1.5)
    nvgStroke(vg)
    nvgBeginPath(vg)
    nvgCircle(vg, antBaseX + 6 - antWave * 2, headY - 8, 2)
    nvgFillColor(vg, nvgRGBA(255, 200, 50, 255))
    nvgFill(vg)

    -- 冲刺时的速度线特效
    if isRushing then
        local tailX = dir > 0 and x or (x + w)
        for i = 1, 3 do
            local lineAlpha = 150 - i * 40
            nvgBeginPath(vg)
            nvgMoveTo(vg, tailX - dir * (i * 8), y + h * 0.3 + i * 3)
            nvgLineTo(vg, tailX - dir * (i * 8 + 10), y + h * 0.3 + i * 3)
            nvgStrokeColor(vg, nvgRGBA(255, 100, 50, lineAlpha))
            nvgStrokeWidth(vg, 1.5)
            nvgStroke(vg)
        end
    end

    -- 装甲光泽标记（小菱形，表示免疫子弹）
    local midSeg = math.floor(segments / 2)
    local markX = x + midSeg * segW + segW / 2
    local markWave = math.sin(wrigglePhase + midSeg * 1.2) * (isRushing and 1.5 or 3)
    local markY = y + markWave + h / 2
    nvgBeginPath(vg)
    nvgMoveTo(vg, markX, markY - 4)
    nvgLineTo(vg, markX + 3, markY)
    nvgLineTo(vg, markX, markY + 4)
    nvgLineTo(vg, markX - 3, markY)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(220, 200, 160, 150))
    nvgFill(vg)
end

return M
