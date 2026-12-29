--[[
    Buffs.lua - Archero 风格的 Buff 系统
    实现多重射击、弹射、元素效果等 buff
]]

local Config = require("scripts.game.Config")

local Buffs = {}

-- ====================================================================
-- Buff 定义 (参考 Archero)
-- ====================================================================

Buffs.TYPES = {
    -- ===== 传说级 (Legendary) - 改变战斗方式 =====

    MULTISHOT = {
        id = "multishot",
        name = "多重射击",
        description = "每次攻击发射2发子弹",
        icon = "buff_multishot_20260203022934.png",
        rarity = "legendary",
        price = 150,
        stackable = true,
        maxStack = 2,  -- 最多3发子弹
        tier = 0,      -- S级
    },

    RICOCHET = {
        id = "ricochet",
        name = "弹射",
        description = "子弹击中后弹向附近敌人(伤害-30%)",
        icon = "buff_ricochet_20260203023000.png",
        rarity = "legendary",
        price = 140,
        stackable = true,
        maxStack = 2,  -- 最多弹3次
        tier = 0,
    },

    -- ===== 稀有级 (Rare) - 元素/特殊效果 =====

    FIRE = {
        id = "fire",
        name = "火焰灼烧",
        description = "子弹附带持续燃烧,每秒造成5点伤害",
        icon = "buff_fire_20260203023049.png",
        rarity = "rare",
        price = 120,
        stackable = true,
        maxStack = 3,  -- 每层+5伤害/秒
        tier = 1,
    },

    ICE = {
        id = "ice",
        name = "冰霜减速",
        description = "击中敌人减速50%,持续2秒",
        icon = "buff_ice_20260203023111.png",
        rarity = "rare",
        price = 100,
        stackable = true,
        maxStack = 2,  -- 每层+25%减速
        tier = 1,
    },

    LIGHTNING = {
        id = "lightning",
        name = "闪电链",
        description = "击中时有30%几率触发闪电链",
        icon = "buff_lightning_20260203023428.png",
        rarity = "rare",
        price = 130,
        stackable = true,
        maxStack = 3,  -- 每层+15%几率
        tier = 1,
    },

    RAGE = {
        id = "rage",
        name = "狂暴",
        description = "血量越低攻击越高(最高+50%)",
        icon = "buff_rage_20260203023638.png",
        rarity = "rare",
        price = 110,
        stackable = true,
        maxStack = 2,  -- 每层+25%最大加成
        tier = 1,
    },

    -- ===== 普通级 (Common) - 基础强化 =====

    ATTACK_SPEED = {
        id = "attack_speed",
        name = "攻速强化",
        description = "射击间隔-17.5%",
        icon = "buff_attack_speed_20260203023746.png",
        rarity = "common",
        price = 90,
        stackable = true,
        maxStack = 3,  -- 最多-52.5%
        tier = 2,
    },

    PIERCING = {
        id = "piercing",
        name = "穿透射击",
        description = "子弹可穿透1个敌人",
        icon = "buff_piercing_20260203023822.png",
        rarity = "common",
        price = 95,
        stackable = true,
        maxStack = 3,
        tier = 2,
    },

    VAMPIRE = {
        id = "vampire",
        name = "吸血",
        description = "击杀敌人回复5点生命",
        icon = "buff_vampire_20260203023849.png",
        rarity = "common",
        price = 100,
        stackable = true,
        maxStack = 3,  -- 每层+5
        tier = 2,
    },

    SHIELD = {
        id = "shield",
        name = "护盾",
        description = "减少15%受到的伤害",
        icon = "buff_shield_20260203023913.png",
        rarity = "common",
        price = 85,
        stackable = true,
        maxStack = 4,  -- 最多-60%
        tier = 2,
    },
}

-- 按稀有度分组
Buffs.BY_RARITY = {
    common = {},
    uncommon = {},
    rare = {},
    legendary = {},
}

-- 初始化分组
for id, buff in pairs(Buffs.TYPES) do
    local rarity = buff.rarity or "common"
    if Buffs.BY_RARITY[rarity] then
        table.insert(Buffs.BY_RARITY[rarity], buff)
    end
end

-- ====================================================================
-- 商店系统
-- ====================================================================

--- 生成商店物品（3个随机 buff）
---@param playerGold number 玩家金币
---@param ownedBuffs table 玩家已拥有的 buff
---@return table 商店物品列表
function Buffs.GenerateShopItems(playerGold, ownedBuffs)
    local shopItems = {}
    ownedBuffs = ownedBuffs or {}

    -- 概率权重：common 50%, rare 35%, legendary 15%
    local rarityWeights = {
        {rarity = "common", weight = 50},
        {rarity = "rare", weight = 35},
        {rarity = "legendary", weight = 15},
    }

    -- 先筛选可升级商品，再按剩余稀有度权重抽取，不靠有限次重试碰运气。
    for _, rw in ipairs(rarityWeights) do
        rw.pool = {}
        for _, buff in ipairs(Buffs.BY_RARITY[rw.rarity]) do
            if (ownedBuffs[buff.id] or 0) < (buff.maxStack or 1) then
                table.insert(rw.pool, buff)
            end
        end
    end

    for i = 1, 3 do
        local totalWeight = 0
        for _, rw in ipairs(rarityWeights) do
            if #rw.pool > 0 then totalWeight = totalWeight + rw.weight end
        end
        if totalWeight == 0 then break end

        local roll = math.random(1, totalWeight)
        local selected
        for _, rw in ipairs(rarityWeights) do
            if #rw.pool > 0 then
                roll = roll - rw.weight
                if roll <= 0 then
                    selected = table.remove(rw.pool, math.random(1, #rw.pool))
                    break
                end
            end
        end

        if selected then
            -- 价格随叠加层数增加（每次升级 +80%，复利式）
            local owned = ownedBuffs[selected.id] or 0
            local priceMultiplier = math.pow(1.8, owned)  -- 1.8^0=1, 1.8^1=1.8, 1.8^2=3.24
            local finalPrice = math.floor(selected.price * priceMultiplier)

            table.insert(shopItems, {
                buff = selected,
                price = finalPrice,
                canAfford = playerGold >= finalPrice,
                currentStack = owned,
            })
        end
    end

    return shopItems
end

-- ====================================================================
-- Buff 管理
-- ====================================================================

--- 初始化玩家 buff 数据
---@param player table 玩家数据
function Buffs.InitPlayer(player)
    player.buffs = player.buffs or {}
    player.buffEffects = player.buffEffects or {}
    Buffs.RecalculateEffects(player)
end

--- 添加 buff 到玩家
---@param player table 玩家数据
---@param buffId string buff ID
---@return boolean 是否成功
function Buffs.AddBuff(player, buffId)
    local buffDef = Buffs.TYPES[string.upper(buffId)]
    if not buffDef then
        print("[Buffs] Unknown buff:", buffId)
        return false
    end

    player.buffs = player.buffs or {}
    local currentStack = player.buffs[buffDef.id] or 0
    local maxStack = buffDef.maxStack or 1

    if currentStack >= maxStack then
        print("[Buffs] Buff already at max stack:", buffDef.id)
        return false
    end

    player.buffs[buffDef.id] = currentStack + 1
    Buffs.RecalculateEffects(player)

    print(string.format("[Buffs] Added %s (stack: %d/%d)",
        buffDef.name, player.buffs[buffDef.id], maxStack))
    return true
end

--- 重新计算所有 buff 效果
---@param player table 玩家数据
function Buffs.RecalculateEffects(player)
    local effects = {
        -- 多重射击
        extraProjectiles = 0,
        -- 弹射
        ricochetCount = 0,
        ricochetDamageMultiplier = 1.0,
        -- 元素效果
        fireDamagePerSec = 0,
        fireDuration = 2.0,
        slowPercent = 0,
        slowDuration = 0,
        lightningChance = 0,
        lightningDamage = 0,
        -- 狂暴
        rageMaxBonus = 0,
        -- 攻速
        attackSpeedBonus = 0,
        -- 穿透
        piercingCount = 0,
        -- 吸血
        vampireHeal = 0,
        -- 护盾
        damageReduction = 0,
    }

    for buffId, stack in pairs(player.buffs or {}) do
        if stack > 0 then
            local buffDef = Buffs.TYPES[string.upper(buffId)]
            if buffDef then
                -- 根据 buff 类型计算效果
                if buffId == "multishot" then
                    effects.extraProjectiles = stack  -- 每层+1发

                elseif buffId == "ricochet" then
                    effects.ricochetCount = stack  -- 每层弹1次
                    effects.ricochetDamageMultiplier = 0.7  -- -30%伤害

                elseif buffId == "fire" then
                    effects.fireDamagePerSec = 5 * stack
                    effects.fireDuration = 2.0

                elseif buffId == "ice" then
                    effects.slowPercent = 50 + (stack - 1) * 25  -- 50%/75%
                    effects.slowDuration = 2.0

                elseif buffId == "lightning" then
                    effects.lightningChance = 30 + (stack - 1) * 15  -- 30%/45%/60%
                    effects.lightningDamage = 15  -- 固定伤害

                elseif buffId == "rage" then
                    effects.rageMaxBonus = 50 * stack  -- 50%/100% 最大加成

                elseif buffId == "attack_speed" then
                    effects.attackSpeedBonus = 17.5 * stack  -- 17.5%/35%/52.5%

                elseif buffId == "piercing" then
                    effects.piercingCount = stack

                elseif buffId == "vampire" then
                    effects.vampireHeal = 5 * stack

                elseif buffId == "shield" then
                    effects.damageReduction = 15 * stack  -- 15%/30%/45%/60%
                end
            end
        end
    end

    player.buffEffects = effects
end

--- 狂暴额外伤害比例，同时用于视觉强度。
---@param player table 玩家数据
---@return number 额外伤害比例
function Buffs.GetRageBonus(player)
    local effects = player.buffEffects or {}
    local maxEnergy = math.max(1, player.maxEnergy or 99)
    local healthPercent = math.max(0, math.min(1, (player.energy or maxEnergy) / maxEnergy))
    return (1 - healthPercent) * math.max(0, effects.rageMaxBonus or 0) / 100
end

--- 获取玩家当前攻击力倍率（考虑狂暴）
function Buffs.GetDamageMultiplier(player)
    return 1 + Buffs.GetRageBonus(player)
end

--- 获取玩家射击间隔倍率
---@param player table 玩家数据
---@return number 间隔倍率 (越小越快)
function Buffs.GetFireRateMultiplier(player)
    local effects = player.buffEffects or {}
    local bonus = effects.attackSpeedBonus or 0
    return math.max(0.25, 1 - bonus / 100)  -- 最少25%原间隔
end

--- 获取玩家伤害减免
---@param player table 玩家数据
---@return number 减免百分比 (0-1)
function Buffs.GetDamageReduction(player)
    local effects = player.buffEffects or {}
    local reduction = effects.damageReduction or 0
    return math.min(0.75, reduction / 100)  -- 最多75%减免
end

-- ====================================================================
-- Buff 信息查询
-- ====================================================================

--- 获取 buff 信息
---@param buffId string buff ID
---@return table|nil buff 定义
function Buffs.GetInfo(buffId)
    return Buffs.TYPES[string.upper(buffId)]
end

--- 获取玩家 buff 显示列表
---@param player table 玩家数据
---@return table buff 显示列表
function Buffs.GetBuffDisplay(player)
    local display = {}

    for buffId, stack in pairs(player.buffs or {}) do
        if stack > 0 then
            local buffDef = Buffs.TYPES[string.upper(buffId)]
            if buffDef then
                table.insert(display, {
                    id = buffId,
                    name = buffDef.name,
                    icon = buffDef.icon,
                    description = buffDef.description,
                    rarity = buffDef.rarity,
                    stack = stack,
                    maxStack = buffDef.maxStack or 1,
                })
            end
        end
    end

    -- 按层级排序
    table.sort(display, function(a, b)
        local tierA = (Buffs.TYPES[string.upper(a.id)] or {}).tier or 99
        local tierB = (Buffs.TYPES[string.upper(b.id)] or {}).tier or 99
        return tierA < tierB
    end)

    return display
end

--- 检查是否还有可购买的buff（未满级的buff）
---@param ownedBuffs table 玩家已拥有的 buff
---@return boolean 是否还有可购买的buff
function Buffs.HasAvailableBuffs(ownedBuffs)
    ownedBuffs = ownedBuffs or {}
    for _, buff in pairs(Buffs.TYPES) do
        local owned = ownedBuffs[buff.id] or 0
        local maxStack = buff.maxStack or 1
        if owned < maxStack then
            return true
        end
    end
    return false
end

--- 获取稀有度颜色 (RGB)
---@param rarity string 稀有度
---@return table {r, g, b}
function Buffs.GetRarityColor(rarity)
    if rarity == "legendary" then
        return {255, 180, 50}   -- 金色
    elseif rarity == "rare" then
        return {100, 150, 255}  -- 蓝色
    elseif rarity == "uncommon" then
        return {100, 200, 100}  -- 绿色
    else
        return {200, 200, 200}  -- 白色
    end
end

return Buffs
