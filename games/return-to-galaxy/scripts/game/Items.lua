--[[
    Items.lua - 道具和商店系统
    肉鸽风格的道具系统，支持6个装备槽和道具叠加
]]

local Config = require("scripts.game.Config")

local Items = {}

-- ====================================================================
-- 道具定义
-- ====================================================================

Items.TYPES = {
    -- 攻击类
    DAMAGE_UP = {
        id = "damage_up",
        name = "攻击强化",
        description = "攻击力+15%",
        icon = "⚔️",
        rarity = "common",
        price = 200,
        stackable = true,
        maxStack = 5,
        effect = function(player, stackCount)
            player.damageMultiplier = 1 + 0.15 * stackCount
        end,
    },
    FIRE_RATE = {
        id = "fire_rate",
        name = "射速提升",
        description = "射击间隔-20%",
        icon = "🔥",
        rarity = "common",
        price = 180,
        stackable = true,
        maxStack = 3,
        effect = function(player, stackCount)
            player.fireRateMultiplier = 1 - 0.2 * stackCount
        end,
    },
    PIERCING = {
        id = "piercing",
        name = "穿透射击",
        description = "子弹可穿透1个敌人",
        icon = "➡️",
        rarity = "rare",
        price = 350,
        stackable = true,
        maxStack = 3,
        effect = function(player, stackCount)
            player.piercingCount = stackCount
        end,
    },

    -- 防御类
    ARMOR = {
        id = "armor",
        name = "装甲强化",
        description = "受到伤害-10%",
        icon = "🛡️",
        rarity = "common",
        price = 200,
        stackable = true,
        maxStack = 5,
        effect = function(player, stackCount)
            player.damageReduction = 0.1 * stackCount
        end,
    },
    HEALTH_UP = {
        id = "health_up",
        name = "生命提升",
        description = "最大生命+25",
        icon = "❤️",
        rarity = "common",
        price = 220,
        stackable = true,
        maxStack = 4,
        effect = function(player, stackCount)
            player.maxHealth = Config.PLAYER_MAX_HEALTH + 25 * stackCount
        end,
    },
    REGEN = {
        id = "regen",
        name = "生命回复",
        description = "每秒恢复1点生命",
        icon = "💚",
        rarity = "rare",
        price = 300,
        stackable = true,
        maxStack = 3,
        effect = function(player, stackCount)
            player.healthRegen = stackCount
        end,
    },

    -- 移动类
    SPEED_BOOTS = {
        id = "speed_boots",
        name = "疾风之靴",
        description = "移动速度+10%",
        icon = "👟",
        rarity = "common",
        price = 150,
        stackable = true,
        maxStack = 5,
        effect = function(player, stackCount)
            player.speedMultiplier = 1 + 0.1 * stackCount
        end,
    },
    DOUBLE_JUMP = {
        id = "double_jump",
        name = "二段跳",
        description = "空中可再跳一次",
        icon = "🦅",
        rarity = "rare",
        price = 400,
        stackable = false,
        effect = function(player, stackCount)
            player.doubleJumpEnabled = true
        end,
    },
    WALL_CLIMB = {
        id = "wall_climb",
        name = "墙面攀爬",
        description = "墙壁滑行速度降低50%",
        icon = "🧗",
        rarity = "uncommon",
        price = 280,
        stackable = false,
        effect = function(player, stackCount)
            player.wallClimbEnabled = true
        end,
    },

    -- 特殊类
    VAMPIRE = {
        id = "vampire",
        name = "吸血",
        description = "击杀敌人回复10生命",
        icon = "🧛",
        rarity = "rare",
        price = 380,
        stackable = true,
        maxStack = 3,
        effect = function(player, stackCount)
            player.vampireHeal = 10 * stackCount
        end,
    },
    GOLD_MAGNET = {
        id = "gold_magnet",
        name = "金币磁铁",
        description = "金币获取+20%",
        icon = "🧲",
        rarity = "common",
        price = 250,
        stackable = true,
        maxStack = 5,
        effect = function(player, stackCount)
            player.goldMultiplier = 1 + 0.2 * stackCount
        end,
    },
    INVINCIBILITY = {
        id = "invincibility",
        name = "复活护盾",
        description = "复活无敌时间+1秒",
        icon = "✨",
        rarity = "uncommon",
        price = 300,
        stackable = true,
        maxStack = 3,
        effect = function(player, stackCount)
            player.respawnInvincibleBonus = stackCount
        end,
    },
}

-- 按稀有度分组
Items.BY_RARITY = {
    common = {},
    uncommon = {},
    rare = {},
    legendary = {},
}

-- 初始化分组
for id, item in pairs(Items.TYPES) do
    local rarity = item.rarity or "common"
    if Items.BY_RARITY[rarity] then
        table.insert(Items.BY_RARITY[rarity], item)
    end
end

-- ====================================================================
-- 商店系统
-- ====================================================================

--- 生成商店物品（3个随机道具）
---@param playerGold number 玩家金币
---@return table 商店物品列表
function Items.GenerateShopItems(playerGold)
    local shopItems = {}
    local usedIds = {}

    -- 概率权重：common 50%, uncommon 30%, rare 20%
    local rarityWeights = {
        {rarity = "common", weight = 50},
        {rarity = "uncommon", weight = 30},
        {rarity = "rare", weight = 20},
    }

    for i = 1, 3 do
        -- 随机选择稀有度
        local roll = math.random(1, 100)
        local cumWeight = 0
        local selectedRarity = "common"

        for _, rw in ipairs(rarityWeights) do
            cumWeight = cumWeight + rw.weight
            if roll <= cumWeight then
                selectedRarity = rw.rarity
                break
            end
        end

        -- 从该稀有度中随机选择
        local pool = Items.BY_RARITY[selectedRarity]
        if #pool > 0 then
            local attempts = 0
            local selected = nil

            while attempts < 10 do
                local item = pool[math.random(1, #pool)]
                if not usedIds[item.id] then
                    selected = item
                    usedIds[item.id] = true
                    break
                end
                attempts = attempts + 1
            end

            if selected then
                table.insert(shopItems, {
                    item = selected,
                    price = selected.price,
                    canAfford = playerGold >= selected.price,
                })
            end
        end
    end

    return shopItems
end

-- ====================================================================
-- 装备槽管理
-- ====================================================================

--- 检查玩家是否可以装备道具
---@param player table 玩家数据
---@param itemId string 道具ID
---@return boolean, string 是否可以装备, 原因
function Items.CanEquip(player, itemId)
    local item = Items.TYPES[string.upper(itemId)]
    if not item then
        return false, "未知道具"
    end

    local equipment = player.equipment or {}

    -- 检查是否已有该道具
    local existingSlot = nil
    for i, slot in ipairs(equipment) do
        if slot and slot.id == itemId then
            existingSlot = i
            break
        end
    end

    if existingSlot then
        -- 检查是否可叠加
        if item.stackable then
            local currentStack = equipment[existingSlot].stack or 1
            if currentStack >= (item.maxStack or 99) then
                return false, "已达到最大叠加数"
            end
        else
            return false, "该道具不可叠加"
        end
    else
        -- 检查是否有空槽位
        local emptySlot = nil
        for i = 1, 6 do
            if not equipment[i] then
                emptySlot = i
                break
            end
        end

        if not emptySlot then
            return false, "装备槽已满"
        end
    end

    return true, ""
end

--- 装备道具
---@param player table 玩家数据
---@param itemId string 道具ID
---@return boolean 是否成功
function Items.Equip(player, itemId)
    local canEquip, reason = Items.CanEquip(player, itemId)
    if not canEquip then
        print("[Items] Cannot equip:", reason)
        return false
    end

    local item = Items.TYPES[string.upper(itemId)]
    player.equipment = player.equipment or {}

    -- 检查是否已有该道具（叠加）
    for i, slot in ipairs(player.equipment) do
        if slot and slot.id == itemId then
            slot.stack = (slot.stack or 1) + 1
            Items.ApplyEffects(player)
            return true
        end
    end

    -- 找空槽位
    for i = 1, 6 do
        if not player.equipment[i] then
            player.equipment[i] = {
                id = itemId,
                stack = 1,
            }
            Items.ApplyEffects(player)
            return true
        end
    end

    return false
end

--- 应用所有装备效果
---@param player table 玩家数据
function Items.ApplyEffects(player)
    -- 重置所有属性到默认值
    player.damageMultiplier = 1
    player.fireRateMultiplier = 1
    player.piercingCount = 0
    player.damageReduction = 0
    player.maxHealth = Config.PLAYER_MAX_HEALTH
    player.healthRegen = 0
    player.speedMultiplier = 1
    player.doubleJumpEnabled = false
    player.wallClimbEnabled = false
    player.vampireHeal = 0
    player.goldMultiplier = 1
    player.respawnInvincibleBonus = 0

    -- 应用每个装备的效果
    for i, slot in ipairs(player.equipment or {}) do
        if slot then
            local item = Items.TYPES[string.upper(slot.id)]
            if item and item.effect then
                item.effect(player, slot.stack or 1)
            end
        end
    end
end

--- 获取道具信息
---@param itemId string 道具ID
---@return table|nil 道具信息
function Items.GetInfo(itemId)
    return Items.TYPES[string.upper(itemId)]
end

--- 获取玩家装备列表（用于显示）
---@param player table 玩家数据
---@return table 装备列表
function Items.GetEquipmentDisplay(player)
    local display = {}

    for i, slot in ipairs(player.equipment or {}) do
        if slot then
            local item = Items.TYPES[string.upper(slot.id)]
            if item then
                table.insert(display, {
                    slot = i,
                    id = slot.id,
                    name = item.name,
                    icon = item.icon,
                    description = item.description,
                    rarity = item.rarity,
                    stack = slot.stack or 1,
                    maxStack = item.maxStack or 1,
                })
            end
        end
    end

    return display
end

return Items
