-- HUDRenderer.lua
-- HUD 和游戏结束界面渲染模块（从 main.lua 拆分）

local M = {}

-- 安全区域偏移（适配 NO_BORDER 策略，避免被裁切）
local HUD_TOP_OFFSET = 0    -- 将由 main.lua 动态设置
local HUD_LEFT_OFFSET = 0   -- 左侧安全区偏移
local HUD_BOTTOM_OFFSET = 0 -- 底部安全区偏移
local HUD_RIGHT_OFFSET = 0  -- 右侧安全区偏移

-- 依赖注入
local COLORS, SCREEN_WIDTH, SCREEN_HEIGHT = nil, nil, nil
local getPlayer, getBgTime, getGameState, getScoreSystem = nil, nil, nil, nil
local getEnemies, getBossSpawnScore, getNextBossSpawnScore = nil, nil, nil
local getInventory, getEquipment, getAbilities, getPowerups = nil, nil, nil, nil
local getCombo, getComboTimer, getComboMultiplier = nil, nil, nil
local DrawGlow, BuffEffects = nil, nil
local GameUI, PhysicalToDesign, State, StageManager
local getInputState
local restartButtonRect = nil

function M.Init(params)
    COLORS = params.COLORS
    SCREEN_WIDTH = params.SCREEN_WIDTH
    SCREEN_HEIGHT = params.SCREEN_HEIGHT
    getPlayer = params.getPlayer
    getBgTime = params.getBgTime
    getGameState = params.getGameState
    getScoreSystem = params.getScoreSystem
    getEnemies = params.getEnemies
    getBossSpawnScore = params.getBossSpawnScore
    getNextBossSpawnScore = params.getNextBossSpawnScore
    getInventory = params.getInventory
    getEquipment = params.getEquipment
    getAbilities = params.getAbilities
    getPowerups = params.getPowerups
    getCombo = params.getCombo
    getComboTimer = params.getComboTimer
    getComboMultiplier = params.getComboMultiplier
    DrawGlow = params.DrawGlow
    BuffEffects = params.BuffEffects
    GameUI = params.GameUI
    PhysicalToDesign = params.PhysicalToDesign
    State = params.State
    StageManager = params.StageManager
    getInputState = params.getInputState
end

function M.GetRestartButtonRect()
    return restartButtonRect
end

-- 设置安全区域偏移（由 main.lua 根据屏幕比例动态计算）
function M.SetTopOffset(offset)
    HUD_TOP_OFFSET = offset or 0
end

function M.SetLeftOffset(offset)
    HUD_LEFT_OFFSET = offset or 0
end

function M.SetBottomOffset(offset)
    HUD_BOTTOM_OFFSET = offset or 0
end

function M.SetRightOffset(offset)
    HUD_RIGHT_OFFSET = offset or 0
end

function M.DrawHUD(vg)
    -- 更新声音按钮悬停状态
    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local mx, my = PhysicalToDesign(physicalX, physicalY)
    GameUI.soundButtonHovered = GameUI.IsSoundButtonHovered(mx, my)


    -- HUD背景（应用顶部安全区域偏移）
    nvgBeginPath(vg)
    nvgRect(vg, 0, HUD_TOP_OFFSET, SCREEN_WIDTH, 28)  -- 缩小50%
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 180))
    nvgFill(vg)

    -- ====================================================================
    -- 能量条（盾牌图标 + 刻度尺样式，每10点一个单元格）
    -- ====================================================================
    local shieldX = 10 + HUD_LEFT_OFFSET  -- 盾牌左边距（含安全区偏移）
    local shieldY = 6 + HUD_TOP_OFFSET  -- 盾牌上边距（应用偏移）
    local shieldW = 18       -- 盾牌宽度（缩小50%）
    local shieldH = 17       -- 盾牌高度（缩小50%）

    -- 盾牌外边框（深色描边）
    nvgBeginPath(vg)
    nvgMoveTo(vg, shieldX + shieldW/2, shieldY)                           -- 顶部中心
    nvgLineTo(vg, shieldX + shieldW, shieldY + shieldH * 0.25)            -- 右上角
    nvgLineTo(vg, shieldX + shieldW, shieldY + shieldH * 0.6)             -- 右侧
    nvgLineTo(vg, shieldX + shieldW/2, shieldY + shieldH)                 -- 底部尖角
    nvgLineTo(vg, shieldX, shieldY + shieldH * 0.6)                       -- 左侧
    nvgLineTo(vg, shieldX, shieldY + shieldH * 0.25)                      -- 左上角
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(20, 35, 25, 255))  -- 深墨绿色底
    nvgFill(vg)
    nvgStrokeColor(vg, nvgRGBA(60, 80, 50, 255))  -- 暗绿色描边
    nvgStrokeWidth(vg, 1)  -- 缩小50%
    nvgStroke(vg)

    -- 盾牌内部高光边框
    nvgBeginPath(vg)
    local inset = 1.5  -- 缩小50%
    nvgMoveTo(vg, shieldX + shieldW/2, shieldY + inset)
    nvgLineTo(vg, shieldX + shieldW - inset, shieldY + shieldH * 0.25 + inset * 0.5)
    nvgLineTo(vg, shieldX + shieldW - inset, shieldY + shieldH * 0.6 - inset * 0.3)
    nvgLineTo(vg, shieldX + shieldW/2, shieldY + shieldH - inset * 1.5)
    nvgLineTo(vg, shieldX + inset, shieldY + shieldH * 0.6 - inset * 0.3)
    nvgLineTo(vg, shieldX + inset, shieldY + shieldH * 0.25 + inset * 0.5)
    nvgClosePath(vg)
    nvgStrokeColor(vg, nvgRGBA(80, 120, 70, 180))  -- 浅绿色内边框
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 盾牌内数字（当前能量值）
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 9)  -- 缩小50%
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    local displayEnergy = math.floor(math.max(0, getPlayer().energy or 0))
    nvgText(vg, shieldX + shieldW/2, shieldY + shieldH * 0.45, string.format("%d", displayEnergy), nil)

    -- ====================================================================
    -- 刻度尺样式能量条（每10点一个单元格）
    -- ====================================================================
    local barX = shieldX + shieldW + 4   -- 刻度尺左边起始位置（缩小50%）
    local barY = 8 + HUD_TOP_OFFSET       -- 刻度尺上边距（应用偏移）
    local barH = 13                       -- 刻度尺高度（缩小50%）
    local cellCount = 10                  -- 单元格数量（每10点一个，共100点分10格）
    local cellW = 9                       -- 每个单元格宽度（缩小50%）
    local cellGap = 1                     -- 单元格间隔（缩小50%）
    local totalBarW = cellCount * cellW + (cellCount - 1) * cellGap

    -- 刻度尺整体背景（深棕色边框）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, barX - 2, barY - 2, totalBarW + 4, barH + 4, 2)
    nvgFillColor(vg, nvgRGBA(50, 35, 20, 255))
    nvgFill(vg)
    nvgStrokeColor(vg, nvgRGBA(80, 60, 30, 255))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 绘制每个单元格（防御性检查：确保 energy 不为负数）
    local energy = math.max(0, getPlayer().energy or 0)
    local filledCells = math.ceil(energy / 10)  -- 当前能量对应的满格数
    local partialFill = (energy % 10) / 10      -- 最后一格的填充比例
    if energy % 10 == 0 and energy > 0 then
        partialFill = 1.0  -- 整10时最后一格满
    end

    for i = 1, cellCount do
        local cellX = barX + (i - 1) * (cellW + cellGap)

        -- 单元格背景（深灰）
        nvgBeginPath(vg)
        nvgRect(vg, cellX, barY, cellW, barH)
        nvgFillColor(vg, nvgRGBA(30, 25, 20, 255))
        nvgFill(vg)

        -- 填充状态判断
        local fillRatio = 0
        if i < filledCells then
            fillRatio = 1.0  -- 完全填满
        elseif i == filledCells then
            fillRatio = partialFill  -- 部分填充
        end

        if fillRatio > 0 then
            -- 能量填充（金黄色渐变）
            local fillH = barH * fillRatio
            local fillY = barY + barH - fillH  -- 从底部向上填充

            -- 主填充色（金黄色）
            nvgBeginPath(vg)
            nvgRect(vg, cellX + 1, fillY, cellW - 2, fillH)

            -- 根据能量高低调整颜色
            local r, g, b
            if energy > 30 then
                -- 正常：金黄色
                r, g, b = 220, 180, 50
            elseif energy > 15 then
                -- 警告：橙色
                r, g, b = 255, 140, 40
            else
                -- 危险：红色
                r, g, b = 255, 80, 60
            end
            nvgFillColor(vg, nvgRGBA(r, g, b, 255))
            nvgFill(vg)

            -- 高光效果（顶部亮条）
            if fillRatio == 1.0 then
                nvgBeginPath(vg)
                nvgRect(vg, cellX + 2, barY + 2, cellW - 4, 4)
                nvgFillColor(vg, nvgRGBA(255, 240, 150, 180))
                nvgFill(vg)
            end
        end

        -- 单元格边框
        nvgBeginPath(vg)
        nvgRect(vg, cellX, barY, cellW, barH)
        nvgStrokeColor(vg, nvgRGBA(100, 80, 40, 200))
        nvgStrokeWidth(vg, 1)
        nvgStroke(vg)

        -- 刻度标记（每格底部小三角）
        if i < cellCount then
            nvgBeginPath(vg)
            local tickX = cellX + cellW + cellGap / 2
            nvgMoveTo(vg, tickX, barY + barH)
            nvgLineTo(vg, tickX - 2, barY + barH + 4)
            nvgLineTo(vg, tickX + 2, barY + barH + 4)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(80, 60, 30, 150))
            nvgFill(vg)
        end
    end

    -- 刻度尺顶部装饰线
    nvgBeginPath(vg)
    nvgMoveTo(vg, barX, barY - 2)
    nvgLineTo(vg, barX + totalBarW, barY - 2)
    nvgStrokeColor(vg, nvgRGBA(150, 120, 60, 200))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    -- 导弹数量（位置调整到能量条右侧，垂直对齐）
    local missileX = barX + totalBarW + 25
    local hudCenterY = barY + barH / 2  -- 与能量条垂直中心对齐
    local missileReady = getPlayer().currentWeapon == "missile" and getPlayer().missiles > 0

    -- 导弹就绪时的外发光效果
    if missileReady then
        local pulseAlpha = 80 + math.sin(getBgTime() * 6) * 40  -- 脉冲发光
        -- 背景发光
        nvgBeginPath(vg)
        nvgRoundedRect(vg, missileX - 8, barY - 4, 130, barH + 8, 6)
        nvgFillColor(vg, nvgRGBA(255, 80, 80, math.floor(pulseAlpha * 0.5)))
        nvgFill(vg)
        -- 边框发光
        nvgBeginPath(vg)
        nvgRoundedRect(vg, missileX - 8, barY - 4, 130, barH + 8, 6)
        nvgStrokeColor(vg, nvgRGBA(255, 100, 100, math.floor(pulseAlpha)))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)
    end

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 14)
    -- 就绪时文字高亮
    if missileReady then
        nvgFillColor(vg, nvgRGBA(255, 200, 200, 255))
    else
        nvgFillColor(vg, nvgRGBA(200, 200, 200, 255))
    end
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
    nvgText(vg, missileX, hudCenterY, "MISSILES", nil)

    -- 导弹图标
    nvgBeginPath(vg)
    nvgMoveTo(vg, missileX + 70, hudCenterY)
    nvgLineTo(vg, missileX + 80, hudCenterY - 5)
    nvgLineTo(vg, missileX + 90, hudCenterY)
    nvgLineTo(vg, missileX + 80, hudCenterY + 5)
    nvgClosePath(vg)
    -- 就绪时图标更亮
    if missileReady then
        nvgFillColor(vg, nvgRGBA(255, 120, 120, 255))
    else
        nvgFillColor(vg, nvgRGBA(COLORS.GLOW_RED[1], COLORS.GLOW_RED[2], COLORS.GLOW_RED[3], 255))
    end
    nvgFill(vg)

    -- 就绪时数字高亮
    if missileReady then
        nvgFillColor(vg, nvgRGBA(255, 200, 200, 255))
    else
        nvgFillColor(vg, nvgRGBA(200, 200, 200, 255))
    end
    nvgText(vg, missileX + 100, hudCenterY, string.format("%02d", math.floor(getPlayer().missiles or 0)), nil)

    -- ====================================================================
    -- 金币显示
    -- ====================================================================
    local goldX = missileX + 140
    nvgFontSize(vg, 14)
    nvgFillColor(vg, nvgRGBA(255, 215, 0, 255))  -- 金色
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
    nvgText(vg, goldX, hudCenterY, "💰", nil)
    nvgFillColor(vg, nvgRGBA(255, 220, 100, 255))
    nvgText(vg, goldX + 20, hudCenterY, string.format("%d", math.floor(getPlayer().gold or 0)), nil)

    -- ====================================================================
    -- 银河战士风格跳跃状态指示器（与能量条垂直居中对齐）
    -- 位置在屏幕中心右侧，避免与居中的关卡信息重叠
    -- ====================================================================
    local stateX = 720  -- 移到中心右侧（屏幕中心是640）
    local stateY = hudCenterY  -- 使用能量条中心线

    -- 状态图标背景（以hudCenterY为中心）
    local stateBgH = 16
    nvgBeginPath(vg)
    nvgRoundedRect(vg, stateX, hudCenterY - stateBgH/2, 120, stateBgH, 3)
    nvgFillColor(vg, nvgRGBA(20, 25, 35, 200))
    nvgFill(vg)

    -- 状态文字
    nvgFontSize(vg, 12)
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)

    local stateText = ""
    local stateColor = COLORS.GLOW_GREEN

    if getPlayer().isLedgeGrabbing then
        stateText = "◆ LEDGE GRAB"
        stateColor = COLORS.GLOW_GREEN
    elseif getPlayer().isLedgeClimbing then
        stateText = "▲ CLIMBING"
        stateColor = COLORS.GLOW_BLUE
    elseif getPlayer().isSpinJumping then
        stateText = "◎ SPIN JUMP"
        stateColor = COLORS.X_YELLOW
    elseif getPlayer().onWall then
        stateText = "▌ WALL SLIDE"
        stateColor = COLORS.SUIT_ORANGE
    elseif not getPlayer().onGround and getPlayer().vy < 0 then
        stateText = "↑ JUMPING"
        stateColor = COLORS.GLOW_BLUE
    elseif not getPlayer().onGround then
        stateText = "↓ FALLING"
        stateColor = COLORS.GLOW_RED
    else
        stateText = "● GROUNDED"
        stateColor = {100, 100, 100}
    end

    nvgFillColor(vg, nvgRGBA(stateColor[1], stateColor[2], stateColor[3], 255))
    nvgText(vg, stateX + 10, stateY, stateText, nil)

    -- 动作触发提示（紧跟状态文字后面，同一行）
    if getPlayer().lastAction ~= "" then
        nvgFontSize(vg, 11)
        nvgFillColor(vg, nvgRGBA(COLORS.VISOR[1], COLORS.VISOR[2], COLORS.VISOR[3], 220))
        nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
        nvgText(vg, stateX + 125, stateY, getPlayer().lastAction, nil)
    end

    -- ====================================================================
    -- 右上角区域 - 与能量条垂直居中对齐

    -- ====================================================================
    local rightMargin = 15

    -- 当前武器指示（最右边，与能量条居中对齐，应用右侧安全区偏移）
    local weaponText = getPlayer().currentWeapon == "beam" and "[BEAM]" or "[MISSILE]"
    local weaponColor = getPlayer().currentWeapon == "beam" and COLORS.GLOW_BLUE or COLORS.GLOW_RED
    nvgFontSize(vg, 12)
    nvgFillColor(vg, nvgRGBA(weaponColor[1], weaponColor[2], weaponColor[3], 255))
    nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_MIDDLE)
    nvgText(vg, SCREEN_WIDTH - rightMargin - HUD_RIGHT_OFFSET, hudCenterY, weaponText, nil)

    -- 计算武器文字宽度
    local weaponWidth = nvgTextBounds(vg, 0, 0, weaponText, nil)

    -- STAGE指示器（居中显示，关卡编号和名称在一行）
    -- 获取关卡名称
    local stageName = ""
    if StageManager and StageManager.GetStageName then
        stageName = StageManager.GetStageName(State.currentStage or 1) or ""
    end
    -- 组合关卡编号和名称为一行文本
    local stageText
    if stageName ~= "" then
        stageText = string.format("STAGE %d - %s", State.currentStage or 1, stageName)
    else
        stageText = string.format("STAGE %d", State.currentStage or 1)
    end

    -- 在屏幕中间偏上位置显示
    local stageX = SCREEN_WIDTH / 2
    nvgFontSize(vg, 12)
    nvgFillColor(vg, nvgRGBA(180, 200, 240, 220))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgText(vg, stageX, hudCenterY, stageText, nil)

    -- 计算STAGE文字宽度（用于后续布局，虽然居中显示不太需要）
    local stageWidth = nvgTextBounds(vg, 0, 0, stageText, nil)

    -- 积分显示（关卡信息左边，与能量条居中对齐）
local displayNickname="探索者"
    local scoreText = string.format("%s ★ SCORE: %d", displayNickname, math.floor(getPlayer().score or 0))

    -- 计算文本宽度用于背景
    local scoreTextWidth = nvgTextBounds(vg, 0, 0, scoreText, nil)
    -- 积分显示在关卡信息左侧（关卡居中，积分在其左边留出间距）
    local scoreBgX = stageX - stageWidth / 2 - 20 - scoreTextWidth - 10

    -- 积分背景（与能量条高度一致）
    nvgBeginPath(vg)
    nvgRoundedRect(vg, scoreBgX, hudCenterY - 8, scoreTextWidth + 16, 16, 3)
    nvgFillColor(vg, nvgRGBA(40, 20, 60, 220))
    nvgFill(vg)
    nvgStrokeColor(vg, nvgRGBA(180, 100, 255, 150))
    nvgStrokeWidth(vg, 1)
    nvgStroke(vg)

    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)

    nvgFillColor(vg, nvgRGBA(0, 220, 255, 255))
    local nicknameWidth = nvgTextBounds(vg, 0, 0, displayNickname, nil)
    nvgText(vg, scoreBgX + 5, hudCenterY, displayNickname, nil)
    -- 星星和分数部分
    nvgFillColor(vg, nvgRGBA(255, 220, 100, 255))
    nvgText(vg, scoreBgX + 5 + nicknameWidth + 5, hudCenterY, "★", nil)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgText(vg, scoreBgX + 5 + nicknameWidth + 20, hudCenterY, string.format("SCORE: %d", math.floor(getPlayer().score or 0)), nil)

    -- ====================================================================
    -- 路径提示箭头（第一关玩家长时间未向右探索时显示）
    -- ====================================================================
    if State.showPathHint then
        local t = getBgTime()
        -- 淡入动画（1秒淡入）
        local fadeIn = math.min(1.0, (t % 100))  -- 简化：始终显示
        -- 水平脉动偏移（箭头向右弹跳）
        local bounceX = math.sin(t * 3.0) * 10
        -- 透明度脉动
        local baseAlpha = 200 + math.sin(t * 2.0) * 55

        local hintCX = SCREEN_WIDTH * 0.65 + bounceX
        local hintCY = SCREEN_HEIGHT * 0.5

        -- 半透明背景胶囊
        nvgBeginPath(vg)
        nvgRoundedRect(vg, hintCX - 80, hintCY - 22, 160, 44, 22)
        nvgFillColor(vg, nvgRGBA(0, 0, 0, math.floor(baseAlpha * 0.45)))
        nvgFill(vg)
        nvgStrokeColor(vg, nvgRGBA(255, 200, 80, math.floor(baseAlpha * 0.5)))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)

        -- 文字 "向右探索"
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 20)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(255, 220, 100, math.floor(baseAlpha)))
        nvgText(vg, hintCX - 16, hintCY, "向右探索", nil)

        -- 右箭头三角形（大号，在文字右边）
        local arrowX = hintCX + 42
        local arrowSize = 12
        nvgBeginPath(vg)
        nvgMoveTo(vg, arrowX, hintCY - arrowSize)
        nvgLineTo(vg, arrowX + arrowSize * 1.2, hintCY)
        nvgLineTo(vg, arrowX, hintCY + arrowSize)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(255, 200, 80, math.floor(baseAlpha)))
        nvgFill(vg)

        -- 第二个小箭头（跟随动画，更远处半透明）
        local arrow2X = arrowX + 16
        local arrow2Alpha = math.floor(baseAlpha * 0.5)
        nvgBeginPath(vg)
        nvgMoveTo(vg, arrow2X, hintCY - arrowSize * 0.7)
        nvgLineTo(vg, arrow2X + arrowSize * 0.8, hintCY)
        nvgLineTo(vg, arrow2X, hintCY + arrowSize * 0.7)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(255, 200, 80, arrow2Alpha))
        nvgFill(vg)
    end

    -- 操作提示
    nvgFontSize(vg, 14)
    nvgFillColor(vg, nvgRGBA(150, 150, 150, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)

    -- 检测是否有手柄连接
    local hasGamepad = input:GetNumJoysticks() > 0
    local controlHint = ""
    if hasGamepad then
        controlHint = "🎮 左摇杆移动 | A跳跃/蹬墙跳/翻上边缘 | X射击 | B+X导弹 | 靠墙滑行可蹬墙跳 | 下落时自动抓边缘"
    else
        controlHint = "方向键/WASD移动 | 空格跳跃(靠墙=蹬墙跳) | 下落时自动抓边缘 | ↑翻上/↓放手 | J/Z射击 | 按住K+射击=导弹"
    end

end

function M.DrawGameOver(vg)
    -- 半透明遮罩
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 200))
    nvgFill(vg)

    nvgFontFace(vg, "sans")
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 安全区域偏移（适配 NO_BORDER 策略，避免顶部被裁剪）
    local safeOffsetY = math.max(80, HUD_TOP_OFFSET + 10)  -- 动态计算，确保在安全区域内

    -- 游戏结束文字
    nvgFontSize(vg, 48)
    nvgFillColor(vg, nvgRGBA(255, 50, 50, 255))
    nvgText(vg, SCREEN_WIDTH / 2, safeOffsetY + 30, "GAME OVER", nil)

    -- 当前积分显示
    nvgFontSize(vg, 28)
    nvgFillColor(vg, nvgRGBA(255, 220, 100, 255))
    local currentScore = (getPlayer() and getPlayer().score) or 0
    nvgText(vg, SCREEN_WIDTH / 2, safeOffsetY + 75, "本次积分: " .. tostring(currentScore), nil)

    -- 最高分
    local highScore = (getScoreSystem() and getScoreSystem().highScore) or 0
    if highScore > 0 then
        nvgFontSize(vg, 20)
        nvgFillColor(vg, nvgRGBA(180, 180, 180, 255))
        nvgText(vg, SCREEN_WIDTH / 2, safeOffsetY + 100, "最高分: " .. tostring(highScore), nil)
    end

    -- 排行榜标题
    local leaderboardY = safeOffsetY + 135
    nvgFontSize(vg, 24)
    nvgFillColor(vg, nvgRGBA(100, 200, 255, 255))
    nvgText(vg, SCREEN_WIDTH / 2, leaderboardY, "本机最佳记录", nil)

    leaderboardY = leaderboardY + 35

    if getScoreSystem().leaderboardLoading then
        nvgFontSize(vg, 18)
        nvgFillColor(vg, nvgRGBA(150, 150, 150, 255))
        nvgText(vg, SCREEN_WIDTH / 2, leaderboardY + 50, "加载中...", nil)
    elseif #getScoreSystem().rankList == 0 then
        nvgFontSize(vg, 18)
        nvgFillColor(vg, nvgRGBA(150, 150, 150, 255))
        nvgText(vg, SCREEN_WIDTH / 2, leaderboardY + 50, "暂无排行数据", nil)
    else
        -- 绘制排行榜背景
        local listWidth = 360
        local listHeight = #getScoreSystem().rankList * 28 + 16
        local listX = SCREEN_WIDTH / 2 - listWidth / 2

        nvgBeginPath(vg)
        nvgRoundedRect(vg, listX, leaderboardY, listWidth, listHeight, 8)
        nvgFillColor(vg, nvgRGBA(30, 40, 60, 220))
        nvgFill(vg)
        nvgStrokeColor(vg, nvgRGBA(80, 120, 180, 180))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)

        -- 绘制排行榜条目
        nvgFontSize(vg, 16)
        nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)

        for i, entry in ipairs(getScoreSystem().rankList) do
            local entryY = leaderboardY + 8 + (i - 1) * 28 + 14

            -- 排名颜色
            local rankColor
            if i == 1 then
                rankColor = {255, 215, 0}   -- 金色
            elseif i == 2 then
                rankColor = {192, 192, 192} -- 银色
            elseif i == 3 then
                rankColor = {205, 127, 50}  -- 铜色
            else
                rankColor = {150, 150, 150} -- 灰色
            end

            -- 如果是自己，高亮背景
            if entry.isMe then
                nvgBeginPath(vg)
                nvgRoundedRect(vg, listX + 4, entryY - 12, listWidth - 8, 24, 4)
                nvgFillColor(vg, nvgRGBA(60, 100, 160, 150))
                nvgFill(vg)
            end

            -- 排名
            nvgFillColor(vg, nvgRGBA(rankColor[1], rankColor[2], rankColor[3], 255))
            nvgText(vg, listX + 15, entryY, "#" .. entry.rank, nil)

            local displayName = entry.nickname or ("玩家" .. tostring(entry.playerId):sub(-4))
            local nameLen = 0
            local bp = 1
            while bp <= #displayName do
                local b = string.byte(displayName, bp)
                if b < 128 then bp = bp + 1
                elseif b < 224 then bp = bp + 2
                elseif b < 240 then bp = bp + 3
                else bp = bp + 4 end
                nameLen = nameLen + 1
            end
            if nameLen > 10 then
                -- UTF-8 safe substring: take first 9 chars
                local cc, bpos = 0, 1
                while bpos <= #displayName and cc < 9 do
                    local b2 = string.byte(displayName, bpos)
                    if b2 < 128 then bpos = bpos + 1
                    elseif b2 < 224 then bpos = bpos + 2
                    elseif b2 < 240 then bpos = bpos + 3
                    else bpos = bpos + 4 end
                    cc = cc + 1
                end
                displayName = string.sub(displayName, 1, bpos - 1) .. ".."
            end
            nvgFillColor(vg, entry.isMe and nvgRGBA(255, 255, 100, 255) or nvgRGBA(220, 220, 220, 255))
            nvgText(vg, listX + 55, entryY, displayName, nil)

            -- 最远关卡
            nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_MIDDLE)
            local stageText = (entry.maxStage and entry.maxStage > 0) and ("Stage " .. entry.maxStage) or "-"
            nvgFillColor(vg, nvgRGBA(120, 200, 255, 255))
            nvgFontSize(vg, 14)
            nvgText(vg, listX + listWidth - 100, entryY, stageText, nil)

            -- 分数
            nvgFontSize(vg, 16)
            nvgFillColor(vg, nvgRGBA(255, 220, 100, 255))
            nvgText(vg, listX + listWidth - 15, entryY, tostring(entry.score), nil)
            nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
        end

        leaderboardY = leaderboardY + listHeight + 10
    end

    -- 显示自己的排名（如果不在前10）
    if getScoreSystem().myRank and getScoreSystem().myRank > 10 then
        nvgFontSize(vg, 16)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGBA(180, 180, 180, 255))
        nvgText(vg, SCREEN_WIDTH / 2, leaderboardY + 20, "记录 #" .. getScoreSystem().myRank, nil)
        leaderboardY = leaderboardY + 30
    end

    -- ========== RESTART 按钮（像素风格，与启动界面 PRESS START 一致） ==========
    -- 放在排行榜下方，而不是固定在屏幕底部（避免 NO_BORDER 策略裁剪）
    local restartY = leaderboardY + 30
    local restartWidth = 280
    local restartHeight = 50
    local restartX = SCREEN_WIDTH / 2 - restartWidth / 2
    local restartTextY = restartY + restartHeight / 2
    local centerX = SCREEN_WIDTH / 2

    -- 保存按钮区域用于点击检测
    restartButtonRect = {x = restartX, y = restartY, w = restartWidth, h = restartHeight}

    -- 检测鼠标悬停
    local physicalX = input:GetMousePosition().x
    local physicalY = input:GetMousePosition().y
    local mx, my = PhysicalToDesign(physicalX, physicalY)
    restartButtonHovered = mx >= restartX and mx <= restartX + restartWidth and my >= restartY and my <= restartY + restartHeight

    -- 闪烁效果（使用 getBgTime() 作为动画时间）
    local flashAlpha = 180 + math.sin(getBgTime() * 3) * 75

    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 发光效果
    if restartButtonHovered then
        for i = 4, 1, -1 do
            nvgFontSize(vg, 32 + i * 3)
            nvgFillColor(vg, nvgRGBA(255, 150, 50, 50 - i * 10))
            nvgText(vg, centerX, restartTextY, "RESTART", nil)
        end
    else
        for i = 2, 1, -1 do
            nvgFontSize(vg, 32 + i * 2)
            nvgFillColor(vg, nvgRGBA(255, 180, 80, 20 - i * 5))
            nvgText(vg, centerX, restartTextY, "RESTART", nil)
        end
    end

    -- 文字本体（金色像素风格）
    nvgFontSize(vg, 32)
    if restartButtonHovered then
        -- Hover：更亮的金色
        nvgFillColor(vg, nvgRGB(255, 180, 50))
        nvgText(vg, centerX, restartTextY + 1, "RESTART", nil)
        nvgFillColor(vg, nvgRGB(255, 255, 180))
        nvgText(vg, centerX, restartTextY - 1, "RESTART", nil)
        nvgFillColor(vg, nvgRGB(255, 230, 100))
        nvgText(vg, centerX, restartTextY, "RESTART", nil)
    else
        -- 正常：带闪烁的金色
        nvgFillColor(vg, nvgRGBA(255, 200, 80, flashAlpha))
        nvgText(vg, centerX, restartTextY, "RESTART", nil)
    end

    -- PC 端显示快捷键提示
    local platform = GetPlatform()
    local isMobile = (platform == "Android" or platform == "iOS")
    if not isMobile then
        nvgFontSize(vg, 14)
        nvgFillColor(vg, nvgRGBA(150, 150, 150, 150))
        nvgText(vg, centerX, restartTextY + 35, "[R]", nil)
    end
end

return M