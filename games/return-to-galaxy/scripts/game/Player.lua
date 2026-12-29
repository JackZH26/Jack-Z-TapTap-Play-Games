--[[
    Player.lua - 玩家控制和状态管理
    处理玩家移动、跳跃、墙跳、边缘攀爬等
]]

local Config = require("scripts.game.Config")
local Physics = require("scripts.game.Physics")

local Player = {}

-- ====================================================================
-- 玩家状态更新
-- ====================================================================

--- 处理玩家输入
---@param player table 玩家数据
---@param inputState table 输入状态
---@param dt number 时间步长
function Player.HandleInput(player, inputState, dt)
    -- 死亡状态不处理输入
    if not player.isAlive then
        return
    end

    -- 边缘攀爬中不处理正常输入
    if player.isLedgeClimbing then
        return
    end

    -- 边缘抓取状态的输入处理
    if player.isLedgeGrabbing then
        Player.HandleLedgeGrabInput(player, inputState)
        return
    end

    -- ========================================
    -- 双击下键检测 → 形态球
    -- ========================================
    local downJustPressed = inputState.down and not inputState.prevDown
    if downJustPressed then
        local now = os.clock()
        if now - inputState.downTapTime < Config.DOUBLE_TAP_WINDOW then
            inputState.downTapCount = inputState.downTapCount + 1
        else
            inputState.downTapCount = 1
        end
        inputState.downTapTime = now

        -- 双击触发形态球切换
        if inputState.downTapCount >= 2 and player.onGround then
            player.wantsMorph = not player.isMorphBall
            inputState.downTapCount = 0
            player.lastAction = player.wantsMorph and "MORPH BALL" or "UNMORPH"
        end
    end
    inputState.prevDown = inputState.down

    -- ========================================
    -- 形态球状态处理
    -- ========================================
    if player.isMorphBall then
        Player.HandleMorphBallInput(player, inputState, dt)
        return
    end

    -- ========================================
    -- 蹲下状态处理
    -- ========================================
    player.wantsCrouch = inputState.down and player.onGround and not player.wantsMorph

    -- 蹲下时限制移动
    if player.isCrouching then
        Player.HandleCrouchMovement(player, inputState, dt)
    else
        Player.HandleNormalMovement(player, inputState, dt)
    end

    -- 瞄准角度
    if inputState.aim then
        if inputState.up then
            player.aimAngle = 45
        elseif inputState.down then
            player.aimAngle = -45
        end
    else
        if inputState.up and not inputState.left and not inputState.right then
            player.aimAngle = 90
        elseif inputState.down and not player.onGround then
            player.aimAngle = -90
        else
            player.aimAngle = 0
        end
    end

    -- 跳跃输入缓冲
    if inputState.jump and not inputState.prevJump then
        player.jumpBufferTime = Config.JUMP_BUFFER_TIME

        -- 蹲下状态按跳跃 → 站起来
        if player.isCrouching then
            player.wantsCrouch = false
        end
    end
    inputState.prevJump = inputState.jump
end

--- 处理形态球输入
---@param player table 玩家数据
---@param inputState table 输入状态
---@param dt number 时间步长
function Player.HandleMorphBallInput(player, inputState, dt)
    local targetSpeed = Config.MORPH_BALL_SPEED
    local acceleration = Config.PLAYER_ACCELERATION * 1.2  -- 球形加速更快

    -- 水平移动 (加速度模型)
    if inputState.left then
        player.vx = Player.ApplyAcceleration(player.vx, -targetSpeed, acceleration, dt)
        player.facing = -1
    elseif inputState.right then
        player.vx = Player.ApplyAcceleration(player.vx, targetSpeed, acceleration, dt)
        player.facing = 1
    else
        -- 摩擦减速
        player.vx = Player.ApplyFriction(player.vx, Config.PLAYER_FRICTION, dt)
    end

    -- 按上键或跳跃 → 解除形态球
    if inputState.up or (inputState.jump and not inputState.prevJump) then
        player.wantsMorph = false
        player.lastAction = "UNMORPH"
    end

    -- 形态球跳跃 (较弱)
    if inputState.jump and not inputState.prevJump then
        if player.onGround or player.coyoteTime > 0 then
            player.vy = -Config.MORPH_BALL_JUMP_SPEED
            player.coyoteTime = 0
            player.jumpBufferTime = 0
            player.onGround = false
            player.lastAction = "BALL JUMP"
        end
    end
    inputState.prevJump = inputState.jump
end

--- 处理蹲下时的移动 (缓慢移动)
---@param player table 玩家数据
---@param inputState table 输入状态
---@param dt number 时间步长
function Player.HandleCrouchMovement(player, inputState, dt)
    local crouchSpeed = Config.PLAYER_SPEED * 0.3  -- 蹲下时30%速度
    local acceleration = Config.PLAYER_ACCELERATION * 0.5

    if inputState.left then
        player.vx = Player.ApplyAcceleration(player.vx, -crouchSpeed, acceleration, dt)
        player.facing = -1
    elseif inputState.right then
        player.vx = Player.ApplyAcceleration(player.vx, crouchSpeed, acceleration, dt)
        player.facing = 1
    else
        player.vx = Player.ApplyFriction(player.vx, Config.PLAYER_FRICTION * 1.5, dt)
    end
end

--- 处理正常移动 (优化手感)
---@param player table 玩家数据
---@param inputState table 输入状态
---@param dt number 时间步长
function Player.HandleNormalMovement(player, inputState, dt)
    local targetSpeed = Config.PLAYER_SPEED
    local acceleration = player.onGround and Config.PLAYER_ACCELERATION or Config.PLAYER_AIR_ACCELERATION
    local friction = player.onGround and Config.PLAYER_FRICTION or Config.PLAYER_AIR_FRICTION

    -- 检测转向 (反方向输入)
    local isTurning = (inputState.left and player.vx > 0) or (inputState.right and player.vx < 0)
    if isTurning then
        acceleration = acceleration * Config.PLAYER_TURN_BOOST
    end

    if inputState.left then
        player.vx = Player.ApplyAcceleration(player.vx, -targetSpeed, acceleration, dt)
        player.facing = -1
    elseif inputState.right then
        player.vx = Player.ApplyAcceleration(player.vx, targetSpeed, acceleration, dt)
        player.facing = 1
    else
        -- 无输入时应用摩擦力
        player.vx = Player.ApplyFriction(player.vx, friction, dt)
    end
end

--- 应用加速度 (平滑加速到目标速度)
---@param currentSpeed number 当前速度
---@param targetSpeed number 目标速度
---@param acceleration number 加速度
---@param dt number 时间步长
---@return number 新速度
function Player.ApplyAcceleration(currentSpeed, targetSpeed, acceleration, dt)
    local diff = targetSpeed - currentSpeed
    local change = acceleration * dt

    if math.abs(diff) <= change then
        return targetSpeed
    elseif diff > 0 then
        return currentSpeed + change
    else
        return currentSpeed - change
    end
end

--- 应用摩擦力 (平滑减速到0)
---@param currentSpeed number 当前速度
---@param friction number 摩擦力
---@param dt number 时间步长
---@return number 新速度
function Player.ApplyFriction(currentSpeed, friction, dt)
    local reduction = friction * dt

    if math.abs(currentSpeed) <= reduction then
        return 0
    elseif currentSpeed > 0 then
        return currentSpeed - reduction
    else
        return currentSpeed + reduction
    end
end

--- 处理边缘抓取状态的输入
---@param player table 玩家数据
---@param inputState table 输入状态
function Player.HandleLedgeGrabInput(player, inputState)
    if inputState.up or inputState.jump then
        -- 翻上边缘
        player.isLedgeClimbing = true
        player.ledgeClimbTimer = 0.3
        player.lastAction = "LEDGE CLIMB"
    elseif inputState.down then
        -- 放手
        player.isLedgeGrabbing = false
        player.vy = 50
        player.lastAction = "DROP"
    end
end

--- 更新蹲下/形态球状态过渡
---@param player table 玩家数据
---@param dt number 时间步长
function Player.UpdateCrouchMorphTransition(player, dt)
    -- ========================================
    -- 形态球过渡
    -- ========================================
    if player.wantsMorph and not player.isMorphBall then
        -- 进入形态球
        player.morphTransition = player.morphTransition + dt / Config.MORPH_TRANSITION_TIME
        if player.morphTransition >= 1 then
            player.morphTransition = 1
            player.isMorphBall = true
            player.isCrouching = false
            -- 调整碰撞盒
            local oldHeight = player.height
            player.width = Config.MORPH_BALL_SIZE
            player.height = Config.MORPH_BALL_SIZE
            -- 调整位置防止卡入地面
            player.y = player.y + (oldHeight - player.height)
        end
    elseif not player.wantsMorph and player.isMorphBall then
        -- 退出形态球
        player.morphTransition = player.morphTransition - dt / Config.MORPH_TRANSITION_TIME
        if player.morphTransition <= 0 then
            player.morphTransition = 0
            player.isMorphBall = false
            -- 恢复碰撞盒
            local oldHeight = player.height
            player.width = Config.PLAYER_WIDTH
            player.height = Config.PLAYER_HEIGHT
            -- 调整位置
            player.y = player.y - (player.height - oldHeight)
        end
    end

    -- ========================================
    -- 蹲下过渡
    -- ========================================
    if not player.isMorphBall then
        if player.wantsCrouch and not player.isCrouching then
            -- 进入蹲下
            player.crouchTransition = player.crouchTransition + dt / Config.CROUCH_TRANSITION_TIME
            if player.crouchTransition >= 1 then
                player.crouchTransition = 1
                player.isCrouching = true
                -- 调整碰撞盒
                local oldHeight = player.height
                player.height = Config.CROUCH_HEIGHT
                player.y = player.y + (oldHeight - player.height)
            end
        elseif not player.wantsCrouch and player.isCrouching then
            -- 退出蹲下
            player.crouchTransition = player.crouchTransition - dt / Config.CROUCH_TRANSITION_TIME
            if player.crouchTransition <= 0 then
                player.crouchTransition = 0
                player.isCrouching = false
                -- 恢复碰撞盒
                local oldHeight = player.height
                player.height = Config.PLAYER_HEIGHT
                player.y = player.y - (player.height - oldHeight)
            end
        end
    end
end

--- 更新玩家物理
---@param player table 玩家数据
---@param level table 关卡数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
---@param inputState table 输入状态
---@param dt number 时间步长
function Player.UpdatePhysics(player, level, levelWidth, levelHeight, inputState, dt)
    -- 死亡状态
    if not player.isAlive then
        player.respawnTimer = player.respawnTimer - dt
        if player.respawnTimer <= 0 then
            Player.Respawn(player, levelWidth, levelHeight)
        end
        return
    end

    -- ========================================
    -- 蹲下/形态球状态过渡
    -- ========================================
    Player.UpdateCrouchMorphTransition(player, dt)

    -- 边缘攀爬动画
    if player.isLedgeClimbing then
        player.ledgeClimbTimer = player.ledgeClimbTimer - dt
        if player.ledgeClimbTimer <= 0 then
            -- 完成攀爬：精确站在平台表面上方
            player.isLedgeClimbing = false
            player.isLedgeGrabbing = false
            -- y: 边缘表面（ledgeY）减去角色高度，再留 1px 余量
            player.y = player.ledgeY - player.height - 1
            -- x: 站到平台内侧，确保在可行走区域
            local tileSize = Config.TILE_SIZE
            if player.ledgeDirection > 0 then
                -- 面朝右抓的边缘 → 站到边缘瓦片的中心偏左
                player.x = player.ledgeX + tileSize / 2 - player.width / 2
            else
                -- 面朝左抓的边缘 → 站到边缘瓦片的中心偏右
                player.x = player.ledgeX + tileSize / 2 - player.width / 2
            end
            player.vx = 0
            player.vy = 0
            player.onGround = true
        end
        return
    end

    -- 边缘抓取状态
    if player.isLedgeGrabbing then
        player.vx = 0
        player.vy = 0
        return
    end

    -- 更新土狼时间
    local wasOnGround = player.onGround

    -- 应用重力
    if not player.onWall then
        player.vy = player.vy + Config.GRAVITY * dt
    else
        -- 墙壁滑行
        player.vy = math.min(player.vy + Config.GRAVITY * dt * 0.3, Config.PLAYER_WALL_SLIDE_SPEED)
    end

    -- 速度限制
    player.vy = math.max(-1000, math.min(player.vy, 1000))

    -- 移动并检测碰撞
    local hitGround, hitWall = Physics.MoveEntity(level, player, dt, levelWidth, levelHeight)

    -- 更新地面状态
    player.onGround = Physics.CheckGroundCollision(level, player.x, player.y, player.width, player.height, levelWidth, levelHeight)

    -- 土狼时间
    if wasOnGround and not player.onGround and player.vy >= 0 then
        player.coyoteTime = Config.COYOTE_TIME
    elseif player.onGround then
        player.coyoteTime = 0
        player.isSpinJumping = false
    else
        player.coyoteTime = math.max(0, player.coyoteTime - dt)
    end

    -- 更新墙壁状态
    local leftWall = Physics.CheckWallCollision(level, player.x, player.y, player.width, player.height, -1, levelWidth, levelHeight)
    local rightWall = Physics.CheckWallCollision(level, player.x, player.y, player.width, player.height, 1, levelWidth, levelHeight)

    if not player.onGround and player.vy > 0 then
        if leftWall and inputState.left then
            player.onWall = true
            player.wallDirection = -1
        elseif rightWall and inputState.right then
            player.onWall = true
            player.wallDirection = 1
        else
            player.onWall = false
            player.wallDirection = 0
        end
    else
        player.onWall = false
        player.wallDirection = 0
    end

    -- 墙跳土狼时间
    if player.onWall then
        player.wallJumpCoyoteTime = Config.WALL_JUMP_COYOTE_TIME
        player.lastWallDirection = player.wallDirection
    else
        player.wallJumpCoyoteTime = math.max(0, player.wallJumpCoyoteTime - dt)
    end

    -- 边缘检测 (下落时，含形态球自动解除)
    if player.vy > 0 and not player.onGround and not player.onWall then
        -- 形态球状态下，用正常人形尺寸进行边缘检测（预判）
        local checkW = player.isMorphBall and Config.PLAYER_WIDTH or player.width
        local checkH = player.isMorphBall and Config.PLAYER_HEIGHT or player.height
        -- 形态球时修正检测 y 坐标：以球底部对齐人形底部
        local checkY = player.isMorphBall and (player.y + player.height - checkH) or player.y

        local canGrab, ledgeX, ledgeY = Physics.CheckLedgeGrab(
            level, player.x, checkY, checkW, checkH,
            player.facing, levelWidth, levelHeight
        )

        if canGrab then
            -- 如果是形态球，先自动解除
            if player.isMorphBall then
                player.isMorphBall = false
                player.wantsMorph = false
                player.morphTransition = 0
                local oldHeight = player.height
                player.width = Config.PLAYER_WIDTH
                player.height = Config.PLAYER_HEIGHT
                -- 以球底部为基准向上扩展人形碰撞盒
                player.y = player.y + oldHeight - player.height
            end

            player.isLedgeGrabbing = true
            player.isSpinJumping = false
            player.ledgeX = ledgeX
            player.ledgeY = ledgeY
            player.ledgeDirection = player.facing
            player.vx = 0
            player.vy = 0
            -- 将角色 y 对齐到边缘：手部（y+8）对齐到边缘表面上方
            player.y = ledgeY - player.height * 0.45
            player.lastAction = "LEDGE GRAB"
        end
    end

    -- 跳跃处理
    player.jumpBufferTime = math.max(0, player.jumpBufferTime - dt)

    if player.jumpBufferTime > 0 then
        if player.onGround or player.coyoteTime > 0 then
            -- 普通跳跃
            Player.Jump(player)
        elseif player.wallJumpCoyoteTime > 0 then
            -- 墙跳
            Player.WallJump(player)
        end
    end

    -- 无敌时间
    if player.invincible > 0 then
        player.invincible = math.max(0, player.invincible - dt)
    end

    -- 射击冷却
    if player.shootCooldown > 0 then
        player.shootCooldown = math.max(0, player.shootCooldown - dt)
    end

    -- 动画帧
    if player.onGround and math.abs(player.vx) > 10 then
        player.animFrame = player.animFrame + dt * 10
    end
end

--- 普通跳跃
---@param player table 玩家数据
function Player.Jump(player)
    player.vy = -Config.PLAYER_JUMP_SPEED
    player.coyoteTime = 0
    player.jumpBufferTime = 0
    player.onGround = false
    player.isSpinJumping = math.abs(player.vx) > 100
    player.lastAction = player.isSpinJumping and "SPIN JUMP" or "JUMP"
end

--- 墙跳
---@param player table 玩家数据
function Player.WallJump(player)
    player.vx = -player.lastWallDirection * Config.PLAYER_WALL_JUMP_SPEED_X
    player.vy = -Config.PLAYER_WALL_JUMP_SPEED_Y
    player.facing = -player.lastWallDirection
    player.onWall = false
    player.wallJumpCoyoteTime = 0
    player.jumpBufferTime = 0
    player.isSpinJumping = true
    player.lastAction = "WALL JUMP"
end

--- 玩家受伤
---@param player table 玩家数据
---@param damage number 伤害值
---@param attackerId number|nil 攻击者ID (多人模式)
---@return boolean 是否死亡
function Player.TakeDamage(player, damage, attackerId)
    if player.invincible > 0 or not player.isAlive then
        return false
    end

    player.energy = player.energy - damage
    player.invincible = 0.5

    if player.energy <= 0 then
        player.energy = 0
        player.isAlive = false
        player.respawnTimer = Config.RESPAWN_DELAY
        player.deaths = player.deaths + 1
        return true
    end

    return false
end

--- 玩家复活
---@param player table 玩家数据
---@param levelWidth number 关卡宽度
---@param levelHeight number 关卡高度
function Player.Respawn(player, levelWidth, levelHeight)
    player.isAlive = true
    player.energy = player.maxEnergy
    player.missiles = player.maxMissiles
    player.invincible = Config.RESPAWN_INVINCIBLE
    player.vx = 0
    player.vy = 0

    -- 随机出生点
    local spawnPoint = Config.SPAWN_POINTS[math.random(1, #Config.SPAWN_POINTS)]
    player.x = spawnPoint.x
    player.y = spawnPoint.y

    player.lastAction = "RESPAWN"
end

--- 玩家射击
---@param player table 玩家数据
---@return table|nil 投射物数据
function Player.Shoot(player)
    if player.shootCooldown > 0 or not player.isAlive then
        return nil
    end

    local projectile = {
        x = player.x + player.width / 2,
        y = player.y + player.height / 2,
        vx = 0,
        vy = 0,
        type = player.currentWeapon,
        ownerId = player.id,
        damage = 0,
    }

    -- 计算射击方向
    local angle = player.aimAngle * math.pi / 180
    local speed = player.currentWeapon == "beam" and Config.BEAM_SPEED or Config.MISSILE_SPEED

    if player.aimAngle == 90 then
        projectile.vx = 0
        projectile.vy = -speed
    elseif player.aimAngle == -90 then
        projectile.vx = 0
        projectile.vy = speed
    elseif player.aimAngle == 45 then
        projectile.vx = player.facing * speed * 0.707
        projectile.vy = -speed * 0.707
    elseif player.aimAngle == -45 then
        projectile.vx = player.facing * speed * 0.707
        projectile.vy = speed * 0.707
    else
        projectile.vx = player.facing * speed
        projectile.vy = 0
    end

    if player.currentWeapon == "beam" then
        projectile.damage = Config.BEAM_DAMAGE
        player.shootCooldown = 0.15
    else
        if player.missiles > 0 then
            player.missiles = player.missiles - 1
            projectile.damage = Config.MISSILE_DAMAGE
            player.shootCooldown = 0.5
        else
            return nil
        end
    end

    return projectile
end

--- 切换武器
---@param player table 玩家数据
function Player.SwitchWeapon(player)
    if player.currentWeapon == "beam" then
        player.currentWeapon = "missile"
    else
        player.currentWeapon = "beam"
    end
end

--- 获取玩家当前状态字符串 (用于动画)
---@param player table 玩家数据
---@return string 状态名称
function Player.GetStateString(player)
    if not player.isAlive then
        return "dead"
    elseif player.isLedgeGrabbing then
        return "ledge_grab"
    elseif player.isLedgeClimbing then
        return "ledge_climb"
    elseif player.isMorphBall then
        return "morph_ball"
    elseif player.isCrouching then
        return "crouch"
    elseif player.onWall then
        return "wall_slide"
    elseif player.isSpinJumping then
        return "spin_jump"
    elseif not player.onGround then
        if player.vy < 0 then
            return "jump"
        else
            return "fall"
        end
    elseif math.abs(player.vx) > 10 then
        return "run"
    else
        return "idle"
    end
end

--- 添加金币
---@param player table 玩家数据
---@param amount number 金币数量
function Player.AddGold(player, amount)
    player.gold = player.gold + amount
end

--- 检查是否可以开商店
---@param player table 玩家数据
---@return boolean 是否可以开商店
function Player.CanOpenShop(player)
    return player.gold >= Config.SHOP_THRESHOLD
end

return Player
