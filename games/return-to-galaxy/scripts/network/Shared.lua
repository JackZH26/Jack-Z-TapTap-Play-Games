--[[
    Shared.lua - 网络共享定义
    定义所有网络事件和共享数据结构
]]

local Shared = {}

-- ====================================================================
-- 网络事件定义
-- ====================================================================
Shared.EVENTS = {
    -- 连接管理
    CLIENT_READY = "MF_ClientReady",           -- 客户端准备就绪
    ASSIGN_PLAYER = "MF_AssignPlayer",         -- 分配玩家ID和颜色
    PLAYER_JOINED = "MF_PlayerJoined",         -- 玩家加入通知
    PLAYER_LEFT = "MF_PlayerLeft",             -- 玩家离开通知

    -- 玩家同步
    PLAYER_INPUT = "MF_PlayerInput",           -- 客户端输入上报
    PLAYER_STATE = "MF_PlayerState",           -- 服务端玩家状态广播
    PLAYER_POSITION = "MF_PlayerPosition",     -- 玩家位置更新
    PLAYER_ACTION = "MF_PlayerAction",         -- 玩家动作 (跳跃/射击等)

    -- 战斗同步
    PROJECTILE_SPAWN = "MF_ProjectileSpawn",   -- 生成投射物
    PROJECTILE_HIT = "MF_ProjectileHit",       -- 投射物命中
    PLAYER_DAMAGE = "MF_PlayerDamage",         -- 玩家受伤
    PLAYER_DEATH = "MF_PlayerDeath",           -- 玩家死亡
    PLAYER_RESPAWN = "MF_PlayerRespawn",       -- 玩家复活
    PLAYER_KILL = "MF_PlayerKill",             -- 击杀通知

    -- 敌人同步
    ENEMY_SPAWN = "MF_EnemySpawn",             -- 敌人生成
    ENEMY_STATE = "MF_EnemyState",             -- 敌人状态更新
    ENEMY_DEATH = "MF_EnemyDeath",             -- 敌人死亡

    -- 匹配流程
    MATCH_STATE = "MF_MatchState",             -- 比赛状态
    SOLO_LOBBY_READY = "MF_SoloLobbyReady",    -- 进入独立练手房间
    BOSS_SPAWN = "MF_BossSpawn",               -- 小BOSS生成
    BOSS_KILLED = "MF_BossKilled",             -- 击杀小BOSS
    ENTER_ARENA = "MF_EnterArena",             -- 进入正式房间
    MATCH_START = "MF_MatchStart",             -- 比赛开始
    MATCH_END = "MF_MatchEnd",                 -- 比赛结束
    MATCH_TIMER = "MF_MatchTimer",             -- 比赛倒计时

    -- 排行榜
    LEADERBOARD_UPDATE = "MF_LeaderboardUpdate", -- 排行榜更新

    -- 经济系统
    GOLD_UPDATE = "MF_GoldUpdate",             -- 金币更新
    SHOP_OPEN = "MF_ShopOpen",                 -- 打开商店
    SHOP_PURCHASE = "MF_ShopPurchase",         -- 购买道具
    ITEM_ACQUIRED = "MF_ItemAcquired",         -- 获得道具

    -- 关卡同步
    LEVEL_SYNC = "MF_LevelSync",               -- 关卡数据同步
    LEVEL_SELECT = "MF_LevelSelect",           -- 选择关卡

}

-- ====================================================================
-- 比赛阶段
-- ====================================================================
Shared.MATCH_PHASE = {
    WAITING = "waiting",           -- 等待玩家
    SOLO_LOBBY = "solo_lobby",     -- 独立练手房间
    BOSS_FIGHT = "boss_fight",     -- 小BOSS战斗
    TRANSITION = "transition",     -- 过场动画
    ARENA_WAITING = "arena_wait",  -- 等待其他玩家进入竞技场
    DEATHMATCH = "deathmatch",     -- 正式死亡竞技
    RESULT = "result",             -- 结算画面
}

-- ====================================================================
-- 玩家状态
-- ====================================================================
Shared.PLAYER_STATE = {
    IDLE = "idle",
    RUNNING = "run",
    JUMPING = "jump",
    FALLING = "fall",
    WALL_SLIDING = "wall_slide",
    LEDGE_GRABBING = "ledge_grab",
    CROUCHING = "crouch",
    MORPH_BALL = "morph_ball",
    DEAD = "dead",
    INVINCIBLE = "invincible",
}

-- ====================================================================
-- 服务端发送事件列表
-- ====================================================================
Shared.SERVER_EVENTS = {
    Shared.EVENTS.ASSIGN_PLAYER,
    Shared.EVENTS.PLAYER_JOINED,
    Shared.EVENTS.PLAYER_LEFT,
    Shared.EVENTS.PLAYER_STATE,
    Shared.EVENTS.PLAYER_POSITION,
    Shared.EVENTS.PROJECTILE_SPAWN,
    Shared.EVENTS.PROJECTILE_HIT,
    Shared.EVENTS.PLAYER_DAMAGE,
    Shared.EVENTS.PLAYER_DEATH,
    Shared.EVENTS.PLAYER_RESPAWN,
    Shared.EVENTS.PLAYER_KILL,
    Shared.EVENTS.ENEMY_SPAWN,
    Shared.EVENTS.ENEMY_STATE,
    Shared.EVENTS.ENEMY_DEATH,
    Shared.EVENTS.MATCH_STATE,
    Shared.EVENTS.BOSS_SPAWN,
    Shared.EVENTS.BOSS_KILLED,
    Shared.EVENTS.ENTER_ARENA,
    Shared.EVENTS.MATCH_START,
    Shared.EVENTS.MATCH_END,
    Shared.EVENTS.MATCH_TIMER,
    Shared.EVENTS.LEADERBOARD_UPDATE,
    Shared.EVENTS.GOLD_UPDATE,
    Shared.EVENTS.SHOP_OPEN,
    Shared.EVENTS.ITEM_ACQUIRED,
    Shared.EVENTS.LEVEL_SYNC,
    Shared.EVENTS.LEVEL_SELECT,
}

-- ====================================================================
-- 客户端发送事件列表
-- ====================================================================
Shared.CLIENT_EVENTS = {
    Shared.EVENTS.CLIENT_READY,
    Shared.EVENTS.PLAYER_INPUT,
    Shared.EVENTS.PLAYER_ACTION,
    Shared.EVENTS.BOSS_KILLED,
    Shared.EVENTS.SHOP_PURCHASE,
}

-- ====================================================================
-- 注册服务端事件
-- ====================================================================
function Shared.RegisterServerEvents()
    for _, eventName in ipairs(Shared.SERVER_EVENTS) do
        network:RegisterRemoteEvent(eventName)
    end
    print("[Shared] Registered " .. #Shared.SERVER_EVENTS .. " server events")
end

-- ====================================================================
-- 注册客户端事件
-- ====================================================================
function Shared.RegisterClientEvents()
    for _, eventName in ipairs(Shared.CLIENT_EVENTS) do
        network:RegisterRemoteEvent(eventName)
    end
    print("[Shared] Registered " .. #Shared.CLIENT_EVENTS .. " client events")
end

-- ====================================================================
-- 数据序列化工具
-- ====================================================================

--- 序列化玩家状态
---@param player table 玩家数据
---@return table 序列化后的数据
function Shared.SerializePlayerState(player)
    return {
        id = player.id,
        x = player.x,
        y = player.y,
        vx = player.vx,
        vy = player.vy,
        facing = player.facing,
        state = player.state,
        health = player.energy,
        colorIndex = player.colorIndex,
        invincible = player.invincible > 0,
    }
end

--- 反序列化玩家状态
---@param data table 序列化数据
---@param player table 玩家对象
function Shared.DeserializePlayerState(data, player)
    player.x = data.x
    player.y = data.y
    player.vx = data.vx
    player.vy = data.vy
    player.facing = data.facing
    player.state = data.state
    player.energy = data.health
    if data.invincible then
        player.invincible = 0.1
    end
end

--- 序列化输入状态
---@param inputState table 输入状态
---@return table 序列化后的数据
function Shared.SerializeInput(inputState)
    return {
        left = inputState.left,
        right = inputState.right,
        up = inputState.up,
        down = inputState.down,
        jump = inputState.jump,
        shoot = inputState.shoot,
        aim = inputState.aim,
    }
end

--- 序列化排行榜
---@param players table 玩家列表
---@return table 排行榜数据
function Shared.SerializeLeaderboard(players)
    local leaderboard = {}
    for _, player in ipairs(players) do
        table.insert(leaderboard, {
            id = player.id,
            name = player.name,
            kills = player.kills,
            deaths = player.deaths,
            gold = player.gold,
        })
    end
    -- 按击杀数排序
    table.sort(leaderboard, function(a, b)
        return a.kills > b.kills
    end)
    return leaderboard
end

return Shared