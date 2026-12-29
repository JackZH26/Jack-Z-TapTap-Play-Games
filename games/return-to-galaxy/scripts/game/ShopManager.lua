--[[
    ShopManager.lua - Buff 商店管理
    处理商店的打开、关闭、购买逻辑
]]

local State = require("scripts.game.State")
local Buffs = require("scripts.game.Buffs")

local ShopManager = {}

-- 内部状态：标记是否需要刷新商店物品
local needsRefresh = true

-- ====================================================================
-- 商店控制
-- ====================================================================

--- 打开 Buff 商店
---@param player table 玩家数据
function ShopManager.OpenBuffShop(player)
    if State.buffShopOpen then return end

    return ShopManager._openShopInternal(player, false)
end

--- 打开 Boss 奖励商店（全部1金币，必须购买才能关闭）
---@param player table 玩家数据
function ShopManager.OpenBossRewardShop(player)
    if State.buffShopOpen then return end

    return ShopManager._openShopInternal(player, true)
end

--- 内部打开商店逻辑
---@param player table 玩家数据
function ShopManager._openShopInternal(player, bossReward)
    -- 初始化玩家 buff 数据
    Buffs.InitPlayer(player)

    -- 只有在需要刷新时才重新生成商品（首次打开或购买后）
    if bossReward or needsRefresh or #State.buffShopItems == 0 then
        -- 重置随机种子（避免被瓦片绘制的固定种子影响）
        math.randomseed(os.time() * 1000 + math.floor((os.clock() % 1) * 10000))
        -- 丢弃前几个值以增加随机性
        for i = 1, 5 do math.random() end

        -- 生成 3 个随机 buff
        State.buffShopItems = Buffs.GenerateShopItems(player.gold or 0, player.buffs or {})
        needsRefresh = false  -- 标记已刷新

        print("[ShopManager] Buff shop opened, generated", #State.buffShopItems, "new items")
        for i, item in ipairs(State.buffShopItems) do
            print(string.format("  [%d] %s (%s) - %d gold", i, item.buff.name, item.buff.rarity, item.price))
        end
    else
        -- 未刷新，更新 canAfford 状态（金币可能有变化）
        for _, item in ipairs(State.buffShopItems) do
            item.canAfford = (player.gold or 0) >= item.price
        end
        print("[ShopManager] Buff shop opened, showing existing", #State.buffShopItems, "items")
    end

    -- 所有首领入口（包括双子兜底）共用此检查；没有可购买奖励时不暂停。
    if #State.buffShopItems == 0 or (bossReward and (player.gold or 0) < 1) then
        ShopManager.CloseBuffShop(true)
        return false
    end

    if bossReward then
        for _, item in ipairs(State.buffShopItems) do
            item.originalPrice = item.price
            item.price = 1
            item.canAfford = true
        end
    end
    State.bossRewardShop = bossReward or false
    State.buffShopSelectedIndex = 1
    State.buffShopOpen = true
    return true
end

--- 关闭 Buff 商店
---@param force boolean 是否强制关闭（购买成功后内部调用）
function ShopManager.CloseBuffShop(force)
    -- Boss奖励模式下，只有购买成功后才能关闭（force=true）
    if State.bossRewardShop and not force then
        print("[ShopManager] Boss reward shop cannot be closed without purchasing!")
        return
    end

    State.buffShopOpen = false
    State.bossRewardShop = false
    -- 注意：不清空 buffShopItems，保留商品列表
    -- 这样玩家重新打开商店时会看到相同的 BUFF
    State.buffShopSelectedIndex = 1

    print("[ShopManager] Buff shop closed")
end

--- 切换 Buff 商店
---@param player table 玩家数据
function ShopManager.ToggleBuffShop(player)
    if State.buffShopOpen then
        ShopManager.CloseBuffShop()
    else
        ShopManager.OpenBuffShop(player)
    end
end

--- 重置商店状态（游戏重新开始时调用）
function ShopManager.Reset()
    State.buffShopOpen = false
    State.buffShopItems = {}
    State.buffShopSelectedIndex = 1
    State.bossRewardShop = false
    needsRefresh = true  -- 下次打开时重新生成
    print("[ShopManager] Shop state reset")
end

--- 购买选中的 Buff
---@param player table 玩家数据
---@param index number 选择的索引 (1-3)
---@return boolean 是否购买成功
function ShopManager.PurchaseBuff(player, index)
    if not State.buffShopOpen then return false end
    if index < 1 or index > #State.buffShopItems then return false end

    local shopItem = State.buffShopItems[index]
    if not shopItem then return false end

    -- 检查金币
    if (player.gold or 0) < shopItem.price then
        print("[ShopManager] Not enough gold:", player.gold, "<", shopItem.price)
        return false
    end

    -- 添加 Buff
    local success = Buffs.AddBuff(player, shopItem.buff.id)

    if success then
        player.gold = (player.gold or 0) - shopItem.price
        -- 显示购买成功提示
        State.purchaseNotification = {
            buffName = shopItem.buff.name,
            buffIcon = shopItem.buff.icon,
            timer = 2.0,  -- 显示2秒
        }

        print(string.format("[ShopManager] Purchased %s for %d gold",
            shopItem.buff.name, shopItem.price))

        -- 标记需要刷新商店（下次打开时生成新的 BUFF）
        needsRefresh = true

        -- 关闭商店（force=true，购买成功后强制关闭）
        ShopManager.CloseBuffShop(true)
        return true
    end

    return false
end

--- 刷新商店物品
---@param player table 玩家数据
function ShopManager.RefreshShopItems(player)
    if not State.buffShopOpen then return end

    needsRefresh = true
    return ShopManager._openShopInternal(player, State.bossRewardShop)
end

-- ====================================================================
-- 输入处理
-- ====================================================================

--- 处理商店输入
---@param player table 玩家数据
---@param key number 按键码
---@return boolean 是否消费了输入
function ShopManager.HandleInput(player, key)
    if not State.buffShopOpen then return false end

    -- ESC 或 B 关闭商店（Boss奖励模式下不允许）
    if key == KEY_ESCAPE or key == KEY_B then
        if State.bossRewardShop then
            print("[ShopManager] Must purchase a buff to close boss reward shop!")
            return true  -- 消费输入但不关闭
        end
        ShopManager.CloseBuffShop()
        return true
    end

    -- 数字键 1-3 购买
    if key == KEY_1 then
        ShopManager.PurchaseBuff(player, 1)
        return true
    elseif key == KEY_2 then
        ShopManager.PurchaseBuff(player, 2)
        return true
    elseif key == KEY_3 then
        ShopManager.PurchaseBuff(player, 3)
        return true
    end

    return false
end

--- 处理鼠标点击
---@param player table 玩家数据
---@param mouseX number 鼠标X
---@param mouseY number 鼠标Y
---@param screenWidth number 屏幕宽度
---@param screenHeight number 屏幕高度
---@return boolean 是否消费了点击
function ShopManager.HandleMouseClick(player, mouseX, mouseY, screenWidth, screenHeight)
    if not State.buffShopOpen then return false end

    -- 计算卡片区域
    local panelWidth = 700
    local panelHeight = 480
    local panelX = (screenWidth - panelWidth) / 2
    local panelY = (screenHeight - panelHeight) / 2

    local cardWidth = 200
    local cardHeight = 260
    local cardSpacing = 20
    local totalCardsWidth = 3 * cardWidth + 2 * cardSpacing
    local cardStartX = panelX + (panelWidth - totalCardsWidth) / 2
    local cardY = panelY + 125

    -- 检查点击了哪个卡片
    for i = 1, 3 do
        local cardX = cardStartX + (i - 1) * (cardWidth + cardSpacing)

        if mouseX >= cardX and mouseX <= cardX + cardWidth and
           mouseY >= cardY and mouseY <= cardY + cardHeight then
            ShopManager.PurchaseBuff(player, i)
            return true
        end
    end

    -- 点击面板外部关闭商店（Boss奖励模式下不允许）
    if mouseX < panelX or mouseX > panelX + panelWidth or
       mouseY < panelY or mouseY > panelY + panelHeight then
        if not State.bossRewardShop then
            ShopManager.CloseBuffShop()
        end
        return true
    end

    return true  -- 消费点击，防止穿透
end

-- ====================================================================
-- 更新
-- ====================================================================

--- 更新购买提示
---@param dt number 时间步长
function ShopManager.Update(dt)
    -- 更新购买成功提示
    if State.purchaseNotification then
        State.purchaseNotification.timer = State.purchaseNotification.timer - dt
        if State.purchaseNotification.timer <= 0 then
            State.purchaseNotification = nil
        end
    end
end

--- 检查游戏是否因商店而暂停
---@return boolean 是否暂停
function ShopManager.IsGamePaused()
    return State.buffShopOpen
end

return ShopManager
