--[[
    StageManager.lua - 关卡切换管理器
    处理 Stage 之间的过渡和切换逻辑
    统一管理 12 个正式关卡
]]

local Config = require("scripts.game.Config")
local State = require("scripts.game.State")
local Level = require("scripts.game.Level")
local Physics = require("scripts.game.Physics")

local StageManager = {}

-- ====================================================================
-- 关卡配置
-- ====================================================================
StageManager.TOTAL_STAGES = 12  -- 总关卡数

-- ====================================================================
-- 过渡动画配置
-- ====================================================================
StageManager.TRANSITION_CONFIG = {
    FADE_OUT_DURATION = 1.0,    -- 淡出时间
    LOADING_DURATION = 0.5,     -- 加载时间
    FADE_IN_DURATION = 1.0,     -- 淡入时间
    STAGE_TITLE_DURATION = 2.0, -- 关卡标题显示时间
}

-- ====================================================================
-- 秘密出口信息
-- ====================================================================
StageManager.secretExit = nil  -- 当前关卡的秘密出口位置

-- ====================================================================
-- 当前关卡元数据
-- ====================================================================
StageManager.currentLevelData = nil

-- ====================================================================
-- 初始化
-- ====================================================================

--- 统一的关卡初始化入口
---@param stageIndex number 关卡索引 (1-12)
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return table, number, number 关卡数据, 实际宽度, 实际高度
function StageManager.InitStage(stageIndex, levelWidth, levelHeight)
    State.currentStage = stageIndex
    State.secretExitFound = false
    State.secretExitRevealed = false

    -- 使用默认尺寸（S8 使用加高布局）
    levelWidth = levelWidth or Level.DEFAULT_WIDTH
    levelHeight = levelHeight or Level.DEFAULT_HEIGHT
    if stageIndex == 6 then
        levelWidth = 180
        levelHeight = 20
    elseif stageIndex == 8 then
        levelHeight = 40
    elseif stageIndex == 12 then
        levelWidth = 1180  -- 画廊：超宽关卡容纳 78 幅放大画框
    end

    -- 获取关卡配置
    local stageConfig = Level.GetStageConfig(stageIndex)
    if not stageConfig then
        print(string.format("[StageManager] Warning: Stage %d not found, using stage 1", stageIndex))
        stageIndex = 1
        stageConfig = Level.GetStageConfig(1)
    end

    -- 生成关卡
    local level = Level.Generate(stageIndex, levelWidth, levelHeight)

    -- 第11关使用隐藏通道（不放置普通门），其他关卡放置普通出口门
    if stageIndex == 11 then
        -- Stage 11: 只有隐藏通道，需要炸弹+导弹+球形态才能通过
        StageManager.secretExit = Level.PlaceSecretPassage(level, levelWidth, levelHeight)
        print(string.format("[StageManager] Stage %d '%s' initialized with secret passage only (%dx%d)",
            stageIndex, stageConfig.name, levelWidth, levelHeight))
    elseif stageIndex < StageManager.TOTAL_STAGES then
        -- 普通关卡：放置出口门
        -- Stage 3: 门上移到 Y=13; Stage 8: 门在L6平台上方 Y=12; 其余下移2格
        local customDoorY = nil
        if stageIndex == 3 then customDoorY = 13
        elseif stageIndex == 6 then customDoorY = 17
        elseif stageIndex == 8 then customDoorY = 12
        else customDoorY = levelHeight - 2 end  -- 默认下移2格: groundY+1 = height-2
        Level.PlaceExitDoor(level, levelWidth, levelHeight, customDoorY)
        StageManager.secretExit = nil
        print(string.format("[StageManager] Stage %d '%s' initialized with exit door (%dx%d)",
            stageIndex, stageConfig.name, levelWidth, levelHeight))
    else
        -- 最后一关：无出口
        StageManager.secretExit = nil
        print(string.format("[StageManager] Stage %d '%s' initialized (final stage, no exit door) (%dx%d)",
            stageIndex, stageConfig.name, levelWidth, levelHeight))
    end

    -- 保存当前关卡数据
    StageManager.currentLevelData = {
        stageIndex = stageIndex,
        stageName = stageConfig.name,
        width = levelWidth,
        height = levelHeight,
    }

    -- Stage 6: 初始化可伸缩激光陷阱
    if stageIndex == 6 then
        local LaserTrap = require("scripts.game.LaserTrap")
        LaserTrap.Init(level, levelWidth, levelHeight)
    end

    return level, levelWidth, levelHeight
end

--- 获取当前关卡的出生点
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return table 出生点 {x, y}
function StageManager.GetSpawnPoint(levelWidth, levelHeight)
    levelWidth = levelWidth or Level.DEFAULT_WIDTH
    levelHeight = levelHeight or Level.DEFAULT_HEIGHT

    -- 通用出生点：左侧地面上方
    local groundY = levelHeight - 3
    local spawnX = 5 * Config.TILE_SIZE
    local spawnY = (groundY - 3) * Config.TILE_SIZE

    return { x = spawnX, y = spawnY }
end

--- 判断是否为有效关卡
---@param stageIndex number|nil 关卡索引
---@return boolean
function StageManager.IsValidStage(stageIndex)
    return stageIndex and stageIndex >= 1 and stageIndex <= StageManager.TOTAL_STAGES
end

-- ====================================================================
-- 过渡动画控制
-- ====================================================================

--- 开始过渡到下一关
---@param targetStage number 目标关卡
function StageManager.StartTransition(targetStage)
    State.stageTransition = {
        active = true,
        phase = "fadeOut",
        timer = 0,
        targetStage = targetStage,
        titleTimer = 0,
        showTitle = false,
    }

    print(string.format("[StageManager] Starting transition to Stage %d", targetStage))
end

--- 更新过渡动画
---@param dt number 时间步长
---@return boolean 是否仍在过渡中
function StageManager.UpdateTransition(dt)
    local trans = State.stageTransition
    if not trans or not trans.active then
        return false
    end

    trans.timer = trans.timer + dt

    if trans.phase == "fadeOut" then
        if trans.timer >= StageManager.TRANSITION_CONFIG.FADE_OUT_DURATION then
            trans.phase = "loading"
            trans.timer = 0
            print("[StageManager] Fade out complete, loading new stage...")
        end

    elseif trans.phase == "loading" then
        if trans.timer >= StageManager.TRANSITION_CONFIG.LOADING_DURATION then
            StageManager.ExecuteStageChange(trans.targetStage)
            trans.phase = "fadeIn"
            trans.timer = 0
            trans.showTitle = true
            trans.titleTimer = 0
            print("[StageManager] New stage loaded, fading in...")
        end

    elseif trans.phase == "fadeIn" then
        trans.titleTimer = trans.titleTimer + dt

        if trans.timer >= StageManager.TRANSITION_CONFIG.FADE_IN_DURATION then
            if trans.titleTimer >= StageManager.TRANSITION_CONFIG.STAGE_TITLE_DURATION then
                trans.active = false
                trans.phase = "none"
                trans.showTitle = false
                print("[StageManager] Transition complete!")
            end
        end
    end

    return trans.active
end

--- 设置关卡切换回调
---@param callback function(targetStage) 关卡切换回调
function StageManager.SetStageChangeCallback(callback)
    StageManager.stageChangeCallback = callback
end

--- 执行关卡切换
---@param targetStage number 目标关卡
function StageManager.ExecuteStageChange(targetStage)
    State.currentStage = targetStage
    State.secretExitFound = false
    State.secretExitRevealed = false

    if StageManager.stageChangeCallback then
        StageManager.stageChangeCallback(targetStage)
    else
        print("[StageManager] WARNING: No stage change callback registered!")
    end

    print(string.format("[StageManager] Stage %d transition executed", targetStage))
end

--- 获取当前过渡的黑屏透明度
---@return number 透明度 (0-1)
function StageManager.GetTransitionAlpha()
    local trans = State.stageTransition
    if not trans or not trans.active then
        return 0
    end

    if trans.phase == "fadeOut" then
        return math.min(1, trans.timer / StageManager.TRANSITION_CONFIG.FADE_OUT_DURATION)
    elseif trans.phase == "loading" then
        return 1
    elseif trans.phase == "fadeIn" then
        local fadeProgress = trans.timer / StageManager.TRANSITION_CONFIG.FADE_IN_DURATION
        return math.max(0, 1 - fadeProgress)
    end

    return 0
end

--- 获取关卡标题信息
---@return string|nil, string|nil, number 标题文本, 副标题, 透明度
function StageManager.GetStageTitle()
    local trans = State.stageTransition

    if trans and trans.active and trans.showTitle then
        local stageIndex = trans.targetStage
        local stageConfig = Level.GetStageConfig(stageIndex)
        local title = string.format("STAGE %d", stageIndex)
        local subtitle = stageConfig and stageConfig.name or "未知区域"

        local titleDuration = StageManager.TRANSITION_CONFIG.STAGE_TITLE_DURATION
        local fadeTime = 0.5
        local alpha = 1

        if trans.titleTimer < fadeTime then
            alpha = trans.titleTimer / fadeTime
        elseif trans.titleTimer > titleDuration - fadeTime then
            alpha = (titleDuration - trans.titleTimer) / fadeTime
        end

        return title, subtitle, math.max(0, math.min(1, alpha))
    end

    return nil, nil, 0
end

--- 获取指定关卡的名称
---@param stageIndex number 关卡索引
---@return string 关卡名称
function StageManager.GetStageName(stageIndex)
    local config = Level.GetStageConfig(stageIndex)
    return config and config.name or "未知区域"
end

-- ====================================================================
-- 秘密通道检测
-- ====================================================================

--- 检查玩家是否触发秘密通道
---@param player table 玩家数据
---@param level table 关卡数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean 是否触发
function StageManager.CheckSecretPassage(player, level, levelWidth, levelHeight)
    if not player.isMorphBall then
        return false
    end

    if State.stageTransition and State.stageTransition.active then
        return false
    end

    local triggered, tx, ty = Physics.CheckSecretPassage(
        level, player.x, player.y, player.width, player.height,
        levelWidth, levelHeight
    )

    if triggered then
        print(string.format("[StageManager] Secret passage triggered at (%d, %d)!", tx, ty))

        local nextStage = State.currentStage + 1
        if nextStage > StageManager.TOTAL_STAGES then
            print("[StageManager] Already at final stage!")
            return false
        end

        StageManager.StartTransition(nextStage)
        return true
    end

    return false
end

--- 检查隐藏瓦片是否被显露
---@param revealedTiles table 显露的瓦片列表
function StageManager.OnHiddenTilesRevealed(revealedTiles)
    if #revealedTiles > 0 then
        State.secretExitRevealed = true
        print(string.format("[StageManager] %d hidden tiles revealed!", #revealedTiles))
    end
end

-- ====================================================================
-- 门碰撞检测（关卡出口）
-- ====================================================================

--- 检查玩家是否触碰出口门
---@param player table 玩家数据
---@param level table 关卡数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@return boolean 是否触发
function StageManager.CheckDoorTransition(player, level, levelWidth, levelHeight)
    if State.stageTransition and State.stageTransition.active then
        return false
    end

    local triggered, tx, ty = Physics.CheckDoorCollision(
        level, player.x, player.y, player.width, player.height,
        levelWidth, levelHeight
    )

    if triggered then
        print(string.format("[StageManager] Door triggered at (%d, %d)!", tx, ty))

        local nextStage = State.currentStage + 1

        if nextStage > StageManager.TOTAL_STAGES then
            print("[StageManager] All stages completed!")
            return false
        end

        StageManager.StartTransition(nextStage)
        return true
    end

    return false
end

-- ====================================================================
-- 工具函数
-- ====================================================================

--- 获取当前关卡名称
---@return string 关卡名称
function StageManager.GetCurrentStageName()
    return StageManager.GetStageName(State.currentStage)
end

--- 获取当前关卡配色
---@return table 配色表
function StageManager.GetCurrentStageColors()
    -- Stage 12 使用特殊配色
    if State.currentStage == 12 then
        return Config.STAGE2_COLORS
    end
    return Config.COLORS
end

--- 是否正在过渡
---@return boolean
function StageManager.IsTransitioning()
    return State.stageTransition and State.stageTransition.active
end

--- 获取当前关卡的实际尺寸
---@return number, number 宽度, 高度
function StageManager.GetCurrentLevelSize()
    if StageManager.currentLevelData then
        return StageManager.currentLevelData.width, StageManager.currentLevelData.height
    end
    return Level.DEFAULT_WIDTH, Level.DEFAULT_HEIGHT
end

return StageManager
