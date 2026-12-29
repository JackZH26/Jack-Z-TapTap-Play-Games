--[[
    GameUI.lua - 游戏UI渲染
    HUD、商店、结算界面
]]

local Config = require("scripts.game.Config")
local State = require("scripts.game.State")
local Items = require("scripts.game.Items")
local Buffs = require("scripts.game.Buffs")
local Shared = require("scripts.network.Shared")

local GameUI = {}

-- 安全区域偏移（适配 NO_BORDER 策略）
local SAFE_TOP = 0
local SAFE_BOTTOM = 0
local SAFE_LEFT = 0
local SAFE_RIGHT = 0

function GameUI.SetSafeAreaOffsets(top, bottom, left, right)
    SAFE_TOP = top or 0
    SAFE_BOTTOM = bottom or 0
    SAFE_LEFT = left or 0
    SAFE_RIGHT = right or 0
end

-- Buff 图标缓存 (NanoVG image handles)
GameUI.buffIconCache = {}

--- 获取或加载 Buff 图标
---@param vg userdata NanoVG上下文
---@param iconPath string 图标路径
---@return number|nil NanoVG图片句柄
local function GetBuffIcon(vg, iconPath)
    if not iconPath or iconPath == "" then return nil end

    -- 如果是 emoji（不是 .png 结尾），返回 nil
    if not string.match(iconPath, "%.png$") then
        return nil
    end

    -- 检查缓存
    if GameUI.buffIconCache[iconPath] then
        return GameUI.buffIconCache[iconPath]
    end

    -- 加载图片
    local img = nvgCreateImage(vg, iconPath, 0)
    if img and img > 0 then
        GameUI.buffIconCache[iconPath] = img
        return img
    end

    return nil
end

--- 绘制 Buff 图标（图片或 emoji 回退）
---@param vg userdata NanoVG上下文
---@param icon string 图标路径或 emoji
---@param cx number 中心X
---@param cy number 中心Y
---@param size number 图标尺寸
local function DrawBuffIcon(vg, icon, cx, cy, size)
    local img = GetBuffIcon(vg, icon)

    if img then
        -- 绘制图片
        local halfSize = size / 2
        local paint = nvgImagePattern(vg, cx - halfSize, cy - halfSize, size, size, 0, img, 1.0)
        nvgBeginPath(vg)
        nvgRoundedRect(vg, cx - halfSize, cy - halfSize, size, size, 4)
        nvgFillPaint(vg, paint)
        nvgFill(vg)
    else
        -- 回退到 emoji 文本
        nvgFontSize(vg, size * 0.8)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGB(255, 255, 255))
        nvgText(vg, cx, cy, icon or "?")
    end
end

-- 商店按钮状态
GameUI.shopButtonHovered = false
GameUI.shopButtonRect = {x = 0, y = 0, w = 0, h = 0}

-- 声音开关按钮状态
GameUI.soundButtonHovered = false
GameUI.soundButtonRect = {x = 0, y = 0, w = 0, h = 0}
GameUI.isMuted = false  -- 是否静音

-- ====================================================================
-- HUD渲染
-- ====================================================================

--- 绘制完整HUD
---@param vg userdata NanoVG上下文
---@param player table 玩家数据
---@param matchManager table 比赛管理器
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawHUD(vg, player, matchManager, screenWidth, screenHeight)
    if not player then return end

    -- 左上：血量和金币（应用安全区偏移）
    GameUI.DrawPlayerStats(vg, player, 20 + SAFE_LEFT, 20 + SAFE_TOP)

    -- 左上偏下：Buff 条
    GameUI.DrawBuffBar(vg, player, 20 + SAFE_LEFT, 75 + SAFE_TOP)

    -- 右上：商店按钮（应用右侧安全区偏移）
    GameUI.DrawShopButton(vg, player, screenWidth - 110 - SAFE_RIGHT, 60 + SAFE_TOP, screenWidth, screenHeight)

    -- 右上：声音开关按钮（应用右侧安全区偏移）
    GameUI.DrawSoundButton(vg, screenWidth - 60 - SAFE_RIGHT, 20 + SAFE_TOP)

    -- 右上：排行榜（在声音按钮下方，应用右侧安全区偏移）
    GameUI.DrawMiniLeaderboard(vg, matchManager, screenWidth - 20 - SAFE_RIGHT, 70 + SAFE_TOP)

    -- 顶部中央：计时器（应用顶部安全区偏移）
    if matchManager.phase == Shared.MATCH_PHASE.DEATHMATCH then
        GameUI.DrawMatchTimer(vg, matchManager.matchTimer, screenWidth / 2, 30 + SAFE_TOP)
    end

    -- 底部：装备栏（应用底部安全区偏移）
    GameUI.DrawEquipmentBar(vg, player, screenWidth / 2, screenHeight - 60 - SAFE_BOTTOM)

    -- 底部中央：阶段提示（应用底部安全区偏移）
    GameUI.DrawPhaseHint(vg, matchManager, player, screenWidth / 2, screenHeight - 100 - SAFE_BOTTOM)

    -- 死亡时的复活倒计时
    if player.isDead and player.respawnTimer then
        GameUI.DrawRespawnTimer(vg, player.respawnTimer, screenWidth / 2, screenHeight / 2)
    end
end

--- 绘制玩家状态（血量、金币）
function GameUI.DrawPlayerStats(vg, player, x, y)
    nvgFontFace(vg, "sans")

    -- 血条尺寸 (75%缩放)
    local barWidth = 150   -- 原200 * 0.75
    local barHeight = 15   -- 原20 * 0.75
    local padding = 1.5    -- 原2 * 0.75
    local cornerRadius = 3 -- 原4 * 0.75

    -- 血条背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y, barWidth, barHeight, cornerRadius)
    nvgFillColor(vg, nvgRGBA(40, 40, 40, 200))
    nvgFill(vg)

    -- 血条填充
    local healthRatio = (player.health or 0) / (player.maxHealth or Config.PLAYER_MAX_HEALTH)
    healthRatio = math.max(0, math.min(1, healthRatio))

    local healthColor = nvgRGB(50, 200, 50)
    if healthRatio < 0.3 then
        healthColor = nvgRGB(200, 50, 50)
    elseif healthRatio < 0.6 then
        healthColor = nvgRGB(200, 150, 50)
    end

    nvgBeginPath(vg)
    nvgRoundedRect(vg, x + padding, y + padding, (barWidth - padding * 2) * healthRatio, barHeight - padding * 2, cornerRadius - 1)
    nvgFillColor(vg, healthColor)
    nvgFill(vg)

    -- 血量文字
    nvgFontSize(vg, 11)  -- 原14 * 0.75
    nvgFillColor(vg, nvgRGB(255, 255, 255))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgText(vg, x + barWidth / 2, y + barHeight / 2, string.format("%d / %d",
        math.floor(player.health or 0), math.floor(player.maxHealth or Config.PLAYER_MAX_HEALTH)))

    -- 金币
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_TOP)
    nvgFontSize(vg, 14)  -- 原18 * 0.75
    nvgFillColor(vg, nvgRGB(255, 215, 0))
    nvgText(vg, x, y + 21, string.format("💰 %d", math.floor(player.gold or 0)))  -- 原28 * 0.75

    -- 击杀/死亡
    nvgFontSize(vg, 11)  -- 原14 * 0.75
    nvgFillColor(vg, nvgRGB(200, 200, 200))
    nvgText(vg, x, y + 38, string.format("击杀: %d  死亡: %d",   -- 原50 * 0.75
        math.floor(player.kills or 0), math.floor(player.deaths or 0)))
end

--- 绘制迷你排行榜
function GameUI.DrawMiniLeaderboard(vg, matchManager, x, y)
    if not matchManager or not matchManager.rankings then return end

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 14)
    nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_TOP)

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x - 140, y - 5, 150, 130, 6)
    nvgFillColor(vg, nvgRGBA(20, 20, 30, 200))
    nvgFill(vg)

    -- 标题
    nvgFillColor(vg, nvgRGB(255, 255, 255))
    nvgText(vg, x - 10, y, "排行榜")

    local offsetY = 20
    for i, entry in ipairs(matchManager.rankings) do
        if i > 6 then break end

        local isLocal = State.localPlayer and (entry.id == State.localPlayer.id)

        if isLocal then
            nvgFillColor(vg, nvgRGB(255, 255, 100))
        elseif entry.isAI then
            nvgFillColor(vg, nvgRGB(150, 150, 150))
        else
            nvgFillColor(vg, nvgRGB(200, 200, 200))
        end

        local rankText = string.format("%d. %s: %d", i, entry.name, math.floor(entry.kills or 0))
        nvgText(vg, x - 10, y + offsetY, rankText)
        offsetY = offsetY + 18
    end
end

--- 绘制比赛计时器
function GameUI.DrawMatchTimer(vg, timeLeft, x, y)
    local mins = math.floor(timeLeft / 60)
    local secs = math.floor(timeLeft) % 60

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 32)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x - 50, y - 20, 100, 40, 8)
    nvgFillColor(vg, nvgRGBA(20, 20, 30, 200))
    nvgFill(vg)

    -- 时间
    local timeColor = nvgRGB(255, 255, 255)
    if timeLeft <= 30 then
        timeColor = nvgRGB(255, 100, 100)
    elseif timeLeft <= 60 then
        timeColor = nvgRGB(255, 200, 100)
    end

    nvgFillColor(vg, timeColor)
    nvgText(vg, x, y, string.format("%d:%02d", mins, secs))
end

--- 绘制装备栏
function GameUI.DrawEquipmentBar(vg, player, x, y)
    local slotSize = 40
    local spacing = 8
    local totalWidth = 6 * slotSize + 5 * spacing
    local startX = x - totalWidth / 2

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, startX - 5, y - 5, totalWidth + 10, slotSize + 10, 6)
    nvgFillColor(vg, nvgRGBA(20, 20, 30, 180))
    nvgFill(vg)

    for i = 1, 6 do
        local slotX = startX + (i - 1) * (slotSize + spacing)
        local slot = player.equipment and player.equipment[i]

        -- 槽位背景
        nvgBeginPath(vg)
        nvgRoundedRect(vg, slotX, y, slotSize, slotSize, 4)
        nvgFillColor(vg, nvgRGBA(50, 50, 60, 200))
        nvgFill(vg)

        -- 槽位边框
        nvgStrokeColor(vg, nvgRGBA(80, 80, 100, 255))
        nvgStrokeWidth(vg, 2)
        nvgStroke(vg)

        if slot then
            local item = Items.GetInfo(slot.id)
            if item then
                -- 道具图标
                nvgFontSize(vg, 24)
                nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
                nvgFillColor(vg, nvgRGB(255, 255, 255))
                nvgText(vg, slotX + slotSize/2, y + slotSize/2, item.icon or "?")

                -- 叠加数量
                if slot.stack and slot.stack > 1 then
                    nvgFontSize(vg, 12)
                    nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_BOTTOM)
                    nvgFillColor(vg, nvgRGB(255, 255, 255))
                    nvgText(vg, slotX + slotSize - 2, y + slotSize - 2,
                        tostring(slot.stack))
                end
            end
        end
    end
end

--- 绘制阶段提示
function GameUI.DrawPhaseHint(vg, matchManager, player, x, y)
    local hint = nil
    local subHint = nil

    if matchManager.phase == Shared.MATCH_PHASE.WAITING then
        hint = "等待玩家加入..."
    elseif matchManager.phase == Shared.MATCH_PHASE.SOLO_LOBBY then
        if player and player.inSoloRoom then
            local room = matchManager.soloRooms and matchManager.soloRooms[player.id]
            if room then
                local timeLeft = math.max(0, Config.SOLO_LOBBY_TIMEOUT - room.timer)
                hint = "练手房间"
                if not room.bossSpawned then
                    subHint = string.format("%.0f秒后出现BOSS",
                        math.max(0, Config.BOSS_SPAWN_DELAY - room.timer))
                else
                    subHint = string.format("击败BOSS进入竞技场 (%.0f秒)", timeLeft)
                end
            end
        end
    elseif matchManager.phase == Shared.MATCH_PHASE.ARENA_WAITING then
        hint = "等待其他玩家进入竞技场..."
        if matchManager.firstArenaEntryTime then
            local timeUntilAI = Config.AI_FILL_DELAY -
                (matchManager.phaseTimer - matchManager.firstArenaEntryTime)
            if timeUntilAI > 0 then
                subHint = string.format("%.0f秒后AI填充空位", timeUntilAI)
            end
        end
    elseif matchManager.phase == Shared.MATCH_PHASE.RESULT then
        hint = "比赛结束!"
        subHint = "查看结算..."
    end

    if hint then
        nvgFontFace(vg, "sans")
        nvgFontSize(vg, 22)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGB(255, 255, 255))
        nvgText(vg, x, y, hint)

        if subHint then
            nvgFontSize(vg, 16)
            nvgFillColor(vg, nvgRGB(200, 200, 200))
            nvgText(vg, x, y + 25, subHint)
        end
    end
end

--- 绘制复活倒计时
function GameUI.DrawRespawnTimer(vg, respawnTimer, x, y)
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 48)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 背景
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, 60)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 180))
    nvgFill(vg)

    -- 倒计时
    nvgFillColor(vg, nvgRGB(255, 100, 100))
    nvgText(vg, x, y, string.format("%.0f", math.ceil(respawnTimer)))

    -- 提示
    nvgFontSize(vg, 18)
    nvgFillColor(vg, nvgRGB(200, 200, 200))
    nvgText(vg, x, y + 45, "复活中...")
end

-- ====================================================================
-- 商店界面
-- ====================================================================

--- 绘制商店界面
---@param vg userdata NanoVG上下文
---@param shopItems table 商店物品列表
---@param playerGold number 玩家金币
---@param selectedIndex number 选中索引
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawShop(vg, shopItems, playerGold, selectedIndex, screenWidth, screenHeight)
    -- 半透明背景
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenWidth, screenHeight)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 180))
    nvgFill(vg)

    local panelWidth = 600
    local panelHeight = 400
    local panelX = (screenWidth - panelWidth) / 2
    local panelY = (screenHeight - panelHeight) / 2

    -- 面板背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, panelX, panelY, panelWidth, panelHeight, 12)
    nvgFillColor(vg, nvgRGBA(30, 35, 50, 250))
    nvgFill(vg)

    -- 边框
    nvgStrokeColor(vg, nvgRGBA(100, 120, 180, 255))
    nvgStrokeWidth(vg, 3)
    nvgStroke(vg)

    -- 标题
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 28)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
    nvgFillColor(vg, nvgRGB(255, 255, 255))
    nvgText(vg, screenWidth / 2, panelY + 20, "🏪 商店")

    -- 金币显示
    nvgFontSize(vg, 20)
    nvgFillColor(vg, nvgRGB(255, 215, 0))
    nvgText(vg, screenWidth / 2, panelY + 55, string.format("💰 %d", math.floor(playerGold or 0)))

    -- 物品列表
    local itemStartY = panelY + 100
    local itemHeight = 80

    for i, shopItem in ipairs(shopItems) do
        local itemY = itemStartY + (i - 1) * (itemHeight + 10)
        local isSelected = (i == selectedIndex)
        local item = shopItem.item

        -- 物品背景
        nvgBeginPath(vg)
        nvgRoundedRect(vg, panelX + 20, itemY, panelWidth - 40, itemHeight, 8)

        if isSelected then
            nvgFillColor(vg, nvgRGBA(60, 80, 120, 255))
        else
            nvgFillColor(vg, nvgRGBA(40, 50, 70, 255))
        end
        nvgFill(vg)

        -- 边框
        if isSelected then
            nvgStrokeColor(vg, nvgRGBA(150, 180, 255, 255))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)
        end

        -- 图标
        nvgFontSize(vg, 36)
        nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGB(255, 255, 255))
        nvgText(vg, panelX + 40, itemY + itemHeight/2, item.icon or "?")

        -- 名称
        nvgFontSize(vg, 20)
        nvgFillColor(vg, GameUI.GetRarityColor(item.rarity))
        nvgText(vg, panelX + 90, itemY + 25, item.name)

        -- 描述
        nvgFontSize(vg, 14)
        nvgFillColor(vg, nvgRGB(180, 180, 180))
        nvgText(vg, panelX + 90, itemY + 50, item.description)

        -- 价格
        nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_MIDDLE)
        nvgFontSize(vg, 18)
        if shopItem.canAfford then
            nvgFillColor(vg, nvgRGB(255, 215, 0))
        else
            nvgFillColor(vg, nvgRGB(150, 100, 100))
        end
        nvgText(vg, panelX + panelWidth - 40, itemY + itemHeight/2,
            string.format("💰 %d", math.floor(shopItem.price or 0)))
    end

    -- 提示
    nvgFontSize(vg, 16)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_BOTTOM)
    nvgFillColor(vg, nvgRGB(150, 150, 150))
    nvgText(vg, screenWidth / 2, panelY + panelHeight - 20,
        "按 1/2/3 选择购买  |  按 ESC 关闭商店")
end

--- 获取稀有度颜色
function GameUI.GetRarityColor(rarity)
    if rarity == "common" then
        return nvgRGB(200, 200, 200)
    elseif rarity == "uncommon" then
        return nvgRGB(100, 200, 100)
    elseif rarity == "rare" then
        return nvgRGB(100, 150, 255)
    elseif rarity == "legendary" then
        return nvgRGB(255, 180, 50)
    end
    return nvgRGB(200, 200, 200)
end

-- ====================================================================
-- 结算界面
-- ====================================================================

--- 绘制结算界面
---@param vg userdata NanoVG上下文
---@param rankings table 排行榜
---@param localPlayerId number 本地玩家ID
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawResultScreen(vg, rankings, localPlayerId, screenWidth, screenHeight)
    -- 半透明背景
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenWidth, screenHeight)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 200))
    nvgFill(vg)

    local panelWidth = 500
    local panelHeight = 500
    local panelX = (screenWidth - panelWidth) / 2
    local panelY = (screenHeight - panelHeight) / 2

    -- 面板背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, panelX, panelY, panelWidth, panelHeight, 12)
    nvgFillColor(vg, nvgRGBA(25, 30, 45, 250))
    nvgFill(vg)

    -- 金色边框
    nvgStrokeColor(vg, nvgRGBA(200, 170, 100, 255))
    nvgStrokeWidth(vg, 3)
    nvgStroke(vg)

    -- 标题
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 32)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
    nvgFillColor(vg, nvgRGB(255, 215, 100))
    nvgText(vg, screenWidth / 2, panelY + 25, "🏆 比赛结束")

    -- 排行榜
    local startY = panelY + 80
    local rowHeight = 50

    for i, entry in ipairs(rankings) do
        if i > 6 then break end

        local rowY = startY + (i - 1) * rowHeight
        local isLocal = (entry.id == localPlayerId)

        -- 排名背景
        if i <= 3 then
            local bgAlpha = 150 - i * 30
            nvgBeginPath(vg)
            nvgRoundedRect(vg, panelX + 20, rowY, panelWidth - 40, rowHeight - 5, 6)
            if i == 1 then
                nvgFillColor(vg, nvgRGBA(200, 170, 50, bgAlpha))
            elseif i == 2 then
                nvgFillColor(vg, nvgRGBA(150, 150, 150, bgAlpha))
            else
                nvgFillColor(vg, nvgRGBA(150, 100, 50, bgAlpha))
            end
            nvgFill(vg)
        end

        -- 本地玩家高亮边框
        if isLocal then
            nvgBeginPath(vg)
            nvgRoundedRect(vg, panelX + 20, rowY, panelWidth - 40, rowHeight - 5, 6)
            nvgStrokeColor(vg, nvgRGBA(100, 200, 255, 255))
            nvgStrokeWidth(vg, 2)
            nvgStroke(vg)
        end

        -- 排名
        nvgFontSize(vg, 24)
        nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)

        local rankIcon = tostring(i)
        if i == 1 then rankIcon = "🥇"
        elseif i == 2 then rankIcon = "🥈"
        elseif i == 3 then rankIcon = "🥉"
        end

        nvgFillColor(vg, nvgRGB(255, 255, 255))
        nvgText(vg, panelX + 35, rowY + rowHeight/2, rankIcon)

        -- 名称
        nvgFontSize(vg, 20)
        if isLocal then
            nvgFillColor(vg, nvgRGB(100, 200, 255))
        elseif entry.isAI then
            nvgFillColor(vg, nvgRGB(150, 150, 150))
        else
            nvgFillColor(vg, nvgRGB(255, 255, 255))
        end
        nvgText(vg, panelX + 80, rowY + rowHeight/2, entry.name)

        -- 击杀/死亡
        nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_MIDDLE)
        nvgFontSize(vg, 18)
        nvgFillColor(vg, nvgRGB(200, 200, 200))
        nvgText(vg, panelX + panelWidth - 35, rowY + rowHeight/2,
            string.format("K:%d D:%d", math.floor(entry.kills or 0), math.floor(entry.deaths or 0)))
    end

    -- 本地玩家排名提示
    local localRank = 0
    for i, entry in ipairs(rankings) do
        if entry.id == localPlayerId then
            localRank = i
            break
        end
    end

    if localRank > 0 then
        nvgFontSize(vg, 22)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
        nvgFillColor(vg, nvgRGB(100, 200, 255))
        nvgText(vg, screenWidth / 2, panelY + panelHeight - 80,
            string.format("你的排名: 第 %d 名", localRank))
    end

    -- 提示
    nvgFontSize(vg, 16)
    nvgFillColor(vg, nvgRGB(150, 150, 150))
    nvgText(vg, screenWidth / 2, panelY + panelHeight - 30,
        "按任意键返回大厅...")
end

-- ====================================================================
-- Buff 系统 UI
-- ====================================================================

--- 绘制玩家 Buff 条
---@param vg userdata NanoVG上下文
---@param player table 玩家数据
---@param x number 起始X
---@param y number 起始Y
---@return number 占用高度（包含行间距），供屏幕层避让其他信息
function GameUI.DrawBuffBar(vg, player, x, y)
    local buffDisplay = Buffs.GetBuffDisplay(player)
    if #buffDisplay == 0 then return 0 end

    local iconSize = 28
    local spacing = 4
    local maxPerRow = 8

    for i, buff in ipairs(buffDisplay) do
        local col = (i - 1) % maxPerRow
        local row = math.floor((i - 1) / maxPerRow)
        local bx = x + col * (iconSize + spacing)
        local by = y + row * (iconSize + spacing)

        -- 背景
        local rarityColor = Buffs.GetRarityColor(buff.rarity)
        nvgBeginPath(vg)
        nvgRoundedRect(vg, bx, by, iconSize, iconSize, 4)
        nvgFillColor(vg, nvgRGBA(rarityColor[1], rarityColor[2], rarityColor[3], 40))
        nvgFill(vg)

        -- 边框
        nvgStrokeColor(vg, nvgRGBA(rarityColor[1], rarityColor[2], rarityColor[3], 180))
        nvgStrokeWidth(vg, 1.5)
        nvgStroke(vg)

        -- 图标 (使用图片或 emoji 回退)
        DrawBuffIcon(vg, buff.icon, bx + iconSize/2, by + iconSize/2, iconSize - 4)

        -- 叠加数量
        if buff.stack > 1 then
            nvgFontSize(vg, 10)
            nvgTextAlign(vg, NVG_ALIGN_RIGHT + NVG_ALIGN_BOTTOM)
            nvgFillColor(vg, nvgRGB(255, 255, 100))
            nvgText(vg, bx + iconSize - 2, by + iconSize - 1, "x" .. buff.stack)
        end
    end
    return math.ceil(#buffDisplay / maxPerRow) * (iconSize + spacing)
end

--- 绘制商店按钮
---@param vg userdata NanoVG上下文
---@param player table 玩家数据
---@param x number 位置X
---@param y number 位置Y
function GameUI.DrawShopButton(vg, player, x, y, screenWidth, screenHeight)
    local btnWidth = 100
    local btnHeight = 36

    -- 保存按钮区域供点击检测
    GameUI.shopButtonRect = {x = x, y = y, w = btnWidth, h = btnHeight}

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y, btnWidth, btnHeight, 6)

    if GameUI.shopButtonHovered then
        nvgFillColor(vg, nvgRGBA(80, 100, 140, 240))
    else
        nvgFillColor(vg, nvgRGBA(50, 60, 90, 220))
    end
    nvgFill(vg)

    -- 边框
    nvgStrokeColor(vg, nvgRGBA(100, 140, 200, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 图标和文字
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 16)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGB(255, 255, 255))
    nvgText(vg, x + btnWidth/2, y + btnHeight/2, "🏪 商店")

    -- 快捷键提示
    nvgFontSize(vg, 10)
    nvgFillColor(vg, nvgRGB(150, 150, 150))
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
    nvgText(vg, x + btnWidth/2, y + btnHeight + 2, "[B]")

    -- 红点提示：当前商店有 2 个以上可购买的 buff 时显示
    local affordableCount = 0
    local gold = player.gold or 0
    for _, item in ipairs(State.buffShopItems) do
        if gold >= item.price then
            affordableCount = affordableCount + 1
        end
    end
    if affordableCount >= 2 then
        local dotR = 6
        local dotX = x + btnWidth - 4
        local dotY = y + 4
        -- 红色圆点
        nvgBeginPath(vg)
        nvgCircle(vg, dotX, dotY, dotR)
        nvgFillColor(vg, nvgRGBA(255, 60, 60, 255))
        nvgFill(vg)
        -- 白色高光
        nvgBeginPath(vg)
        nvgCircle(vg, dotX - 1.5, dotY - 1.5, 2)
        nvgFillColor(vg, nvgRGBA(255, 255, 255, 180))
        nvgFill(vg)
    end
end

--- 检查商店按钮点击
---@param mouseX number 鼠标X
---@param mouseY number 鼠标Y
---@return boolean 是否在按钮上
function GameUI.IsShopButtonHovered(mouseX, mouseY)
    local r = GameUI.shopButtonRect
    return mouseX >= r.x and mouseX <= r.x + r.w and
           mouseY >= r.y and mouseY <= r.y + r.h
end

--- 绘制 Buff 商店界面
---@param vg userdata NanoVG上下文
---@param shopItems table 商店物品列表
---@param playerGold number 玩家金币
---@param selectedIndex number 选中索引 (1-3)
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawBuffShop(vg, shopItems, playerGold, selectedIndex, screenWidth, screenHeight)
    -- 半透明背景遮罩
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenWidth, screenHeight)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 180))
    nvgFill(vg)

    local panelWidth = 700
    local panelHeight = 480
    local panelX = (screenWidth - panelWidth) / 2
    local panelY = (screenHeight - panelHeight) / 2

    -- 面板背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, panelX, panelY, panelWidth, panelHeight, 16)
    nvgFillColor(vg, nvgRGBA(25, 30, 45, 250))
    nvgFill(vg)

    -- 渐变边框
    nvgStrokeColor(vg, nvgRGBA(100, 140, 200, 255))
    nvgStrokeWidth(vg, 3)
    nvgStroke(vg)

    -- 标题
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 32)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
    if State.bossRewardShop then
        nvgFillColor(vg, nvgRGB(255, 215, 50))
        nvgText(vg, screenWidth / 2, panelY + 20, "🎁 Boss 击杀奖励")
    else
        nvgFillColor(vg, nvgRGB(255, 255, 255))
        nvgText(vg, screenWidth / 2, panelY + 20, "🏪 Buff 商店")
    end

    -- 副标题
    nvgFontSize(vg, 16)
    if State.bossRewardShop then
        nvgFillColor(vg, nvgRGB(255, 230, 150))
        nvgText(vg, screenWidth / 2, panelY + 58, "恭喜击败 Boss！请选择一个 Buff 作为奖励（仅需1金币）")
    else
        nvgFillColor(vg, nvgRGB(180, 180, 180))
        nvgText(vg, screenWidth / 2, panelY + 58, "选择一个 Buff 来强化你的战斗能力")
    end

    -- 金币显示
    nvgFontSize(vg, 22)
    nvgFillColor(vg, nvgRGB(255, 215, 0))
    nvgText(vg, screenWidth / 2, panelY + 85, string.format("💰 %d", math.floor(playerGold or 0)))

    -- 物品卡片
    local cardWidth = 200
    local cardHeight = 260
    local cardSpacing = 20
    local totalCardsWidth = 3 * cardWidth + 2 * cardSpacing
    local cardStartX = panelX + (panelWidth - totalCardsWidth) / 2
    local cardY = panelY + 125

    for i, shopItem in ipairs(shopItems) do
        local cardX = cardStartX + (i - 1) * (cardWidth + cardSpacing)
        local isSelected = (i == selectedIndex)
        local buff = shopItem.buff
        local rarityColor = Buffs.GetRarityColor(buff.rarity)

        -- 卡片背景
        nvgBeginPath(vg)
        nvgRoundedRect(vg, cardX, cardY, cardWidth, cardHeight, 12)

        if isSelected then
            nvgFillColor(vg, nvgRGBA(60, 80, 120, 255))
        else
            nvgFillColor(vg, nvgRGBA(40, 50, 70, 255))
        end
        nvgFill(vg)

        -- 稀有度边框
        if isSelected then
            nvgStrokeColor(vg, nvgRGBA(255, 255, 255, 255))
            nvgStrokeWidth(vg, 3)
        else
            nvgStrokeColor(vg, nvgRGBA(rarityColor[1], rarityColor[2], rarityColor[3], 200))
            nvgStrokeWidth(vg, 2)
        end
        nvgStroke(vg)

        -- 稀有度标签
        local rarityText = ""
        if buff.rarity == "legendary" then
            rarityText = "传说"
        elseif buff.rarity == "rare" then
            rarityText = "稀有"
        else
            rarityText = "普通"
        end

        nvgFontSize(vg, 12)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
        nvgFillColor(vg, nvgRGBA(rarityColor[1], rarityColor[2], rarityColor[3], 255))
        nvgText(vg, cardX + cardWidth/2, cardY + 10, rarityText)

        -- 图标 (使用图片或 emoji 回退)
        DrawBuffIcon(vg, buff.icon, cardX + cardWidth/2, cardY + 70, 64)

        -- 名称
        nvgFontSize(vg, 20)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)
        nvgFillColor(vg, nvgRGBA(rarityColor[1], rarityColor[2], rarityColor[3], 255))
        nvgText(vg, cardX + cardWidth/2, cardY + 105, buff.name)

        -- 当前等级
        if shopItem.currentStack > 0 then
            nvgFontSize(vg, 12)
            nvgFillColor(vg, nvgRGB(150, 200, 255))
            nvgText(vg, cardX + cardWidth/2, cardY + 130,
                string.format("Lv.%d → Lv.%d", math.floor(shopItem.currentStack or 0), math.floor((shopItem.currentStack or 0) + 1)))
        end

        -- 描述
        nvgFontSize(vg, 14)
        nvgFillColor(vg, nvgRGB(200, 200, 200))
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_TOP)

        -- 简单的文字换行
        local desc = buff.description
        local maxWidth = cardWidth - 20
        local lineY = cardY + 155

        nvgText(vg, cardX + cardWidth/2, lineY, desc)

        -- 价格
        local priceY = cardY + cardHeight - 45
        nvgFontSize(vg, 20)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

        if shopItem.canAfford then
            nvgFillColor(vg, nvgRGB(255, 215, 0))
        else
            nvgFillColor(vg, nvgRGB(150, 100, 100))
        end
        nvgText(vg, cardX + cardWidth/2, priceY, string.format("💰 %d", math.floor(shopItem.price or 0)))

        -- 快捷键
        nvgFontSize(vg, 16)
        nvgFillColor(vg, nvgRGB(150, 150, 150))
        nvgText(vg, cardX + cardWidth/2, cardY + cardHeight - 18, string.format("[%d]", i))
    end

    -- 底部提示
    nvgFontSize(vg, 16)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_BOTTOM)
    if State.bossRewardShop then
        nvgFillColor(vg, nvgRGB(255, 230, 150))
        nvgText(vg, screenWidth / 2, panelY + panelHeight - 15,
            "按 1/2/3 或点击卡片选择一个 Buff  |  必须选择后才能继续游戏")
    else
        nvgFillColor(vg, nvgRGB(150, 150, 150))
        nvgText(vg, screenWidth / 2, panelY + panelHeight - 15,
            "按 1/2/3 选择购买  |  按 ESC 或 B 关闭商店  |  游戏已暂停")
    end
end

--- 绘制购买成功提示
---@param vg userdata NanoVG上下文
---@param buffName string buff名称
---@param buffIcon string buff图标
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawBuffPurchaseNotification(vg, buffName, buffIcon, alpha, screenWidth, screenHeight)
    if alpha <= 0 then return end

    local y = screenHeight / 3

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 28)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGBA(100, 255, 150, math.floor(alpha * 255)))
    nvgText(vg, screenWidth / 2, y, string.format("获得效果：%s", buffName))
end

-- ====================================================================
-- 声音开关按钮
-- ====================================================================

--- 绘制声音开关按钮
---@param vg userdata NanoVG上下文
---@param x number 位置X
---@param y number 位置Y
function GameUI.DrawSoundButton(vg, x, y)
    local btnSize = 40

    -- 保存按钮区域供点击检测
    GameUI.soundButtonRect = {x = x, y = y, w = btnSize, h = btnSize}

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y, btnSize, btnSize, 8)

    if GameUI.soundButtonHovered then
        nvgFillColor(vg, nvgRGBA(80, 100, 140, 240))
    else
        nvgFillColor(vg, nvgRGBA(40, 50, 70, 200))
    end
    nvgFill(vg)

    -- 边框
    nvgStrokeColor(vg, nvgRGBA(100, 140, 200, 255))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 图标
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 22)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGB(255, 255, 255))

    if GameUI.isMuted then
        nvgText(vg, x + btnSize/2, y + btnSize/2, "🔇")
    else
        nvgText(vg, x + btnSize/2, y + btnSize/2, "🔊")
    end
end

--- 检查声音按钮是否被悬停
---@param mouseX number 鼠标X
---@param mouseY number 鼠标Y
---@return boolean 是否在按钮上
function GameUI.IsSoundButtonHovered(mouseX, mouseY)
    local r = GameUI.soundButtonRect
    return mouseX >= r.x and mouseX <= r.x + r.w and
           mouseY >= r.y and mouseY <= r.y + r.h
end

--- 切换静音状态
---@return boolean 新的静音状态
function GameUI.ToggleMute()
    GameUI.isMuted = not GameUI.isMuted
    return GameUI.isMuted
end

--- 设置静音状态
---@param muted boolean 是否静音
function GameUI.SetMuted(muted)
    GameUI.isMuted = muted
end

--- 获取静音状态
---@return boolean 是否静音
function GameUI.IsMuted()
    return GameUI.isMuted
end

-- ====================================================================
-- Stage 过渡动画
-- ====================================================================

--- 绘制 Stage 过渡黑屏
---@param vg userdata NanoVG上下文
---@param alpha number 透明度 (0-1)
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawTransitionOverlay(vg, alpha, screenWidth, screenHeight)
    if alpha <= 0 then return end

    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, screenWidth, screenHeight)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, math.floor(alpha * 255)))
    nvgFill(vg)
end

--- 绘制 Stage 标题
---@param vg userdata NanoVG上下文
---@param title string 主标题 (如 "STAGE 2")
---@param subtitle string 副标题 (如 "生物实验室")
---@param alpha number 透明度 (0-1)
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawStageTitle(vg, title, subtitle, alpha, screenWidth, screenHeight)
    if not title or alpha <= 0 then return end

    local centerX = screenWidth / 2
    local centerY = screenHeight / 2
    local alphaInt = math.floor(alpha * 255)

    nvgFontFace(vg, "sans")
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 主标题
    nvgFontSize(vg, 72)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, alphaInt))
    nvgText(vg, centerX, centerY - 30, title)

    -- 副标题
    if subtitle and subtitle ~= "" then
        nvgFontSize(vg, 32)
        nvgFillColor(vg, nvgRGBA(200, 200, 200, alphaInt))
        nvgText(vg, centerX, centerY + 30, subtitle)
    end
end

--- 绘制当前 Stage 指示器 (左上角小标签)
---@param vg userdata NanoVG上下文
---@param currentStage number 当前 Stage
---@param x number 位置X
---@param y number 位置Y
function GameUI.DrawStageIndicator(vg, currentStage, x, y)
    local stageName = ""
    local stageColor = {100, 150, 200}

    if currentStage == 1 then
        stageName = "STAGE 1 - 太空站"
        stageColor = {100, 150, 200}  -- 蓝色
    elseif currentStage == 2 then
        stageName = "STAGE 2 - 生物实验室"
        stageColor = {80, 180, 100}   -- 绿色
    end

    -- 背景
    local textWidth = 150
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y, textWidth, 24, 4)
    nvgFillColor(vg, nvgRGBA(20, 25, 35, 200))
    nvgFill(vg)

    -- 左侧颜色条
    nvgBeginPath(vg)
    nvgRoundedRect(vg, x, y, 4, 24, 2)
    nvgFillColor(vg, nvgRGB(stageColor[1], stageColor[2], stageColor[3]))
    nvgFill(vg)

    -- 文字
    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 12)
    nvgTextAlign(vg, NVG_ALIGN_LEFT + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGB(200, 200, 200))
    nvgText(vg, x + 10, y + 12, stageName)
end

--- 绘制秘密出口提示 (当隐藏瓦片被显露时)
---@param vg userdata NanoVG上下文
---@param revealed boolean 是否已显露
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
function GameUI.DrawSecretExitHint(vg, revealed, screenWidth, screenHeight)
    if not revealed then return end

    local hintText = "发现秘密通道！使用形态球进入..."
    local pulseAlpha = 150 + math.floor(math.sin(State.gameTime * 3) * 50)

    nvgFontFace(vg, "sans")
    nvgFontSize(vg, 18)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGBA(255, 200, 100, pulseAlpha))
    -- 向下移动到安全区域，避免被 NO_BORDER 策略裁剪
    nvgText(vg, screenWidth / 2, 120, hintText)
end

return GameUI
