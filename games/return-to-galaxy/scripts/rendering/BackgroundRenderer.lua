-- ========================================
-- BackgroundRenderer.lua
-- 背景渲染模块（星空、星云、行星、飞行物体等）
-- ========================================

local M = {}

-- 模块私有状态
local bgStars = {}       -- 星星
local bgNebulae = {}     -- 星云
local bgPlanets = {}     -- 远景行星
local bgFlyingObjects = {} -- 动态飞行物体（彗星、飞船、卫星等）
local bgDustClouds = {}  -- 宇宙尘埃云
local bgStructures = {}  -- 科幻建筑/管道

-- Bio Lab 专用背景元素（太空实验室）
local bgLabStars = {}    -- 远景星星
local bgLabNebulae = {}  -- 星云
local bgLabPlanets = {}  -- 远景星球
local bgLabShips = {}    -- 飞船/卫星
local bgLabWindows = {}  -- 玻璃窗口（中景层）
local bgLabPlants = {}   -- 室内盆栽

-- 外部依赖（初始化时注入）
local COLORS = nil
local TILE_SIZE = nil
local SCREEN_WIDTH = nil
local SCREEN_HEIGHT = nil
local getCameraX = nil
local getCameraY = nil
local getBgTime = nil
local setBgTime = nil
local DrawGlow = nil
-- 使用 getter 函数获取动态关卡尺寸
local getLevelWidth = nil
local getLevelHeight = nil
-- 获取当前关卡风格
local getCurrentStyle = nil

-- 辅助函数：获取当前关卡尺寸
local function LEVEL_WIDTH()
    return getLevelWidth and getLevelWidth() or 60
end

local function LEVEL_HEIGHT()
    return getLevelHeight and getLevelHeight() or 22
end

-- ========================================
-- 初始化
-- ========================================
function M.Init(params)
    COLORS = params.COLORS
    TILE_SIZE = params.TILE_SIZE
    SCREEN_WIDTH = params.SCREEN_WIDTH
    SCREEN_HEIGHT = params.SCREEN_HEIGHT
    getCameraX = params.getCameraX
    getCameraY = params.getCameraY
    getBgTime = params.getBgTime
    setBgTime = params.setBgTime
    DrawGlow = params.DrawGlow
    -- 使用 getter 函数获取动态关卡尺寸
    getLevelWidth = params.getLevelWidth
    getLevelHeight = params.getLevelHeight
    -- 获取当前关卡风格
    getCurrentStyle = params.getCurrentStyle
end

-- ========================================
-- 背景元素初始化
-- ========================================
function M.InitBackgroundElements()
    bgStars = {}

    -- 获取当前关卡尺寸
    local levelW = LEVEL_WIDTH()
    local levelH = LEVEL_HEIGHT()

    -- 远景小星星（慢速）
    for i = 1, 80 do
        table.insert(bgStars, {
            x = math.random(0, levelW * TILE_SIZE),
            y = math.random(0, levelH * TILE_SIZE),
            size = 1,
            brightness = 80 + math.random(50),
            twinkleSpeed = 2 + math.random() * 3,
            twinkleOffset = math.random() * math.pi * 2,
            layer = 0.1,  -- 视差系数
        })
    end

    -- 中景星星
    for i = 1, 50 do
        table.insert(bgStars, {
            x = math.random(0, levelW * TILE_SIZE),
            y = math.random(0, levelH * TILE_SIZE),
            size = 2,
            brightness = 120 + math.random(80),
            twinkleSpeed = 3 + math.random() * 2,
            twinkleOffset = math.random() * math.pi * 2,
            layer = 0.3,
        })
    end

    -- 近景亮星
    for i = 1, 20 do
        table.insert(bgStars, {
            x = math.random(0, levelW * TILE_SIZE),
            y = math.random(0, levelH * TILE_SIZE),
            size = 3,
            brightness = 200 + math.random(55),
            twinkleSpeed = 4 + math.random() * 2,
            twinkleOffset = math.random() * math.pi * 2,
            layer = 0.5,
            hasGlow = true,
            color = math.random(3),  -- 1=白, 2=蓝, 3=红
        })
    end

    -- 生成星云
    bgNebulae = {}
    local nebulaColors = {
        {80, 40, 120, 40},   -- 紫色
        {40, 80, 120, 35},   -- 蓝色
        {120, 60, 80, 30},   -- 红紫色
        {60, 100, 80, 25},   -- 青绿色
    }

    for i = 1, 5 do
        table.insert(bgNebulae, {
            x = math.random(200, levelW * TILE_SIZE - 200),
            y = math.random(100, levelH * TILE_SIZE - 100),
            width = 150 + math.random(200),
            height = 80 + math.random(120),
            color = nebulaColors[math.random(#nebulaColors)],
            layer = 0.15,
            rotation = math.random() * math.pi * 2,
        })
    end

    -- 生成远景行星
    bgPlanets = {}
    table.insert(bgPlanets, {
        x = 600,
        y = 150,
        radius = 60,
        color = {60, 80, 100},     -- 基色
        ringColor = {100, 120, 140}, -- 光环
        hasRing = true,
        layer = 0.08,
    })

    table.insert(bgPlanets, {
        x = 1400,
        y = 200,
        radius = 35,
        color = {140, 80, 60},  -- 红色行星
        hasRing = false,
        layer = 0.12,
    })

    table.insert(bgPlanets, {
        x = 300,
        y = 400,
        radius = 25,
        color = {80, 100, 80},  -- 绿色小行星
        hasRing = false,
        layer = 0.2,
    })

    -- 生成科幻建筑/管道（远景装饰）
    bgStructures = {}

    -- 垂直管道
    for i = 1, 4 do
        table.insert(bgStructures, {
            type = "pipe_vertical",
            x = 200 + i * 400,
            y = 0,
            width = 20 + math.random(15),
            height = levelH * TILE_SIZE,
            color = {35, 45, 55},
            layer = 0.25,
        })
    end

    -- 水平管道
    for i = 1, 3 do
        table.insert(bgStructures, {
            type = "pipe_horizontal",
            x = 0,
            y = 150 + i * 180,
            width = levelW * TILE_SIZE,
            height = 15 + math.random(10),
            color = {30, 40, 50},
            layer = 0.2,
        })
    end

    -- 发光面板
    for i = 1, 6 do
        table.insert(bgStructures, {
            type = "panel",
            x = 100 + math.random(levelW * TILE_SIZE - 200),
            y = 100 + math.random(levelH * TILE_SIZE - 200),
            width = 30 + math.random(40),
            height = 20 + math.random(30),
            color = {40, 50, 60},
            glowColor = math.random(2) == 1 and COLORS.GLOW_GREEN or COLORS.GLOW_BLUE,
            layer = 0.35,
        })
    end

    -- 大型弥漫星云（更大、更淡）
    local diffuseNebulaColors = {
        {100, 60, 140, 25},   -- 淡紫色
        {60, 100, 160, 20},   -- 淡蓝色
        {140, 80, 100, 18},   -- 淡粉色
        {80, 120, 100, 22},   -- 淡青色
        {120, 100, 60, 20},   -- 淡金色
    }
    for i = 1, 8 do
        table.insert(bgNebulae, {
            x = math.random(0, levelW * TILE_SIZE),
            y = math.random(0, levelH * TILE_SIZE),
            width = 250 + math.random(300),
            height = 150 + math.random(200),
            color = diffuseNebulaColors[math.random(#diffuseNebulaColors)],
            layer = 0.08 + math.random() * 0.1,  -- 更远的层
            rotation = math.random() * math.pi * 2,
            isDiffuse = true,  -- 标记为弥漫型
        })
    end

    -- 宇宙尘埃云（飘动的淡色薄雾）
    bgDustClouds = {}
    for i = 1, 12 do
        table.insert(bgDustClouds, {
            x = math.random(0, levelW * TILE_SIZE * 2),
            y = math.random(0, levelH * TILE_SIZE),
            width = 100 + math.random(150),
            height = 40 + math.random(60),
            alpha = 15 + math.random(20),
            speed = 5 + math.random() * 10,  -- 缓慢飘动速度
            layer = 0.05 + math.random() * 0.1,
            colorType = math.random(3),  -- 1=白, 2=蓝, 3=紫
        })
    end

    -- 动态飞行物体（彗星、飞船、卫星）
    bgFlyingObjects = {}

    -- 彗星（随机方向飞过）
    for i = 1, 3 do
        table.insert(bgFlyingObjects, {
            type = "comet",
            x = -200,  -- 初始在屏幕外
            y = math.random(50, levelH * TILE_SIZE - 100),
            speed = 120 + math.random(100),
            angle = -0.2 + math.random() * 0.4,  -- 略微倾斜
            tailLength = 60 + math.random(80),
            size = 4 + math.random(6),
            color = math.random(3),  -- 1=白, 2=蓝, 3=金
            active = false,
            cooldown = math.random(8, 20),  -- 随机间隔出现
            timer = math.random() * 5,
            layer = 0.4 + math.random() * 0.3,
        })
    end

    -- 宇宙飞船（偶尔飞过）
    for i = 1, 2 do
        table.insert(bgFlyingObjects, {
            type = "spaceship",
            x = -100,
            y = math.random(80, 300),
            speed = 60 + math.random(50),
            direction = 1,  -- 1=向右, -1=向左
            size = 15 + math.random(15),
            shipType = math.random(3),  -- 不同飞船样式
            active = false,
            cooldown = math.random(15, 35),
            timer = math.random() * 10,
            layer = 0.25 + math.random() * 0.15,
            engineGlow = 0,  -- 引擎发光动画
        })
    end

    -- 卫星（缓慢移动）
    for i = 1, 2 do
        table.insert(bgFlyingObjects, {
            type = "satellite",
            x = -50,
            y = math.random(100, 250),
            speed = 15 + math.random(20),
            direction = math.random() > 0.5 and 1 or -1,
            size = 8 + math.random(8),
            rotation = 0,
            rotationSpeed = 0.3 + math.random() * 0.5,
            active = false,
            cooldown = math.random(20, 45),
            timer = math.random() * 15,
            layer = 0.2 + math.random() * 0.1,
            panelAngle = 0,  -- 太阳能板角度
        })
    end

    -- 流星群（快速小流星）
    for i = 1, 5 do
        table.insert(bgFlyingObjects, {
            type = "meteor",
            x = -20,
            y = math.random(0, levelH * TILE_SIZE),
            speed = 300 + math.random(200),
            angle = 0.5 + math.random() * 0.3,  -- 斜向下
            size = 2 + math.random(3),
            active = false,
            cooldown = math.random(3, 10),
            timer = math.random() * 3,
            layer = 0.5 + math.random() * 0.2,
        })
    end
end

-- ========================================
-- 绘制函数
-- ========================================

function M.DrawBackground(vg)
    local bgTime = getBgTime()
    setBgTime(GameTime)  -- 约60fps
    bgTime = getBgTime()

    local cameraX = getCameraX()
    local cameraY = getCameraY()

    -- 更新动态飞行物体
    -- Updated by the fixed simulation tick.

    -- 深空渐变背景
    local gradient = nvgLinearGradient(vg, 0, 0, 0, SCREEN_HEIGHT,
        nvgRGBA(5, 8, 15, 255),      -- 顶部：极深蓝黑
        nvgRGBA(15, 25, 40, 255))    -- 底部：深蓝
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 绘制宇宙尘埃云（最远层）
    M.DrawDustClouds(vg)

    -- 绘制星云（远层）
    M.DrawNebulae(vg)

    -- 绘制行星（远景）
    M.DrawPlanets(vg)

    -- 绘制动态飞行物体（彗星、飞船、卫星）
    M.DrawFlyingObjects(vg)

    -- 绘制科幻建筑/管道
    M.DrawStructures(vg)

    -- 绘制星星
    M.DrawStars(vg)

    -- 淡淡的扫描线效果（CRT风格）
    M.DrawScanlines(vg)
end

function M.DrawStars(vg)
    local cameraX = getCameraX()
    local cameraY = getCameraY()
    local bgTime = getBgTime()

    for _, star in ipairs(bgStars) do
        -- 视差位置计算
        local px = star.x - cameraX * star.layer
        local py = star.y - cameraY * star.layer

        -- 循环包裹
        px = px % (LEVEL_WIDTH() * TILE_SIZE)
        py = py % (LEVEL_HEIGHT() * TILE_SIZE)

        -- 只绘制屏幕内的星星
        if px > -20 and px < SCREEN_WIDTH + 20 and py > -20 and py < SCREEN_HEIGHT + 20 then
            -- 闪烁效果
            local twinkle = math.sin(bgTime * star.twinkleSpeed + star.twinkleOffset)
            local brightness = star.brightness + twinkle * 30
            brightness = math.max(50, math.min(255, brightness))

            if star.hasGlow then
                -- 有光晕的亮星
                local r, g, b = 255, 255, 255
                if star.color == 2 then r, g, b = 150, 200, 255  -- 蓝星
                elseif star.color == 3 then r, g, b = 255, 180, 150 end  -- 红星

                DrawGlow(vg, px, py, star.size * 4, r, g, b, brightness * 0.4)

                nvgBeginPath(vg)
                nvgCircle(vg, px, py, star.size)
                nvgFillColor(vg, nvgRGBA(r, g, b, brightness))
                nvgFill(vg)

                -- 十字光芒
                nvgStrokeColor(vg, nvgRGBA(r, g, b, brightness * 0.5))
                nvgStrokeWidth(vg, 1)
                local rayLen = star.size * 3 + twinkle * 2
                nvgBeginPath(vg)
                nvgMoveTo(vg, px - rayLen, py)
                nvgLineTo(vg, px + rayLen, py)
                nvgMoveTo(vg, px, py - rayLen)
                nvgLineTo(vg, px, py + rayLen)
                nvgStroke(vg)
            else
                -- 普通像素星星
                nvgBeginPath(vg)
                nvgRect(vg, px, py, star.size, star.size)
                nvgFillColor(vg, nvgRGBA(brightness, brightness, brightness + 20, 255))
                nvgFill(vg)
            end
        end
    end
end

function M.DrawNebulae(vg)
    local cameraX = getCameraX()
    local cameraY = getCameraY()

    for _, nebula in ipairs(bgNebulae) do
        local px = nebula.x - cameraX * nebula.layer
        local py = nebula.y - cameraY * nebula.layer

        -- 多层渐变模拟星云
        local c = nebula.color
        for i = 3, 1, -1 do
            local scale = i * 0.5
            local alpha = c[4] / i

            local grad = nvgRadialGradient(vg, px, py, 0, nebula.width * scale,
                nvgRGBA(c[1], c[2], c[3], alpha),
                nvgRGBA(c[1], c[2], c[3], 0))
            nvgBeginPath(vg)
            nvgEllipse(vg, px, py, nebula.width * scale, nebula.height * scale)
            nvgFillPaint(vg, grad)
            nvgFill(vg)
        end

        -- 添加一些"颗粒"效果
        math.randomseed(math.floor(nebula.x * 1000 + nebula.y))
        for i = 1, 8 do
            local ox = (math.random() - 0.5) * nebula.width * 0.8
            local oy = (math.random() - 0.5) * nebula.height * 0.8
            local particleSize = 20 + math.random(30)

            local grad = nvgRadialGradient(vg, px + ox, py + oy, 0, particleSize,
                nvgRGBA(c[1] + 30, c[2] + 30, c[3] + 30, c[4] * 0.7),
                nvgRGBA(c[1], c[2], c[3], 0))
            nvgBeginPath(vg)
            nvgCircle(vg, px + ox, py + oy, particleSize)
            nvgFillPaint(vg, grad)
            nvgFill(vg)
        end
    end
end

function M.DrawPlanets(vg)
    local cameraX = getCameraX()
    local cameraY = getCameraY()

    for _, planet in ipairs(bgPlanets) do
        local px = planet.x - cameraX * planet.layer
        local py = planet.y - cameraY * planet.layer

        local c = planet.color

        -- 行星光环（如果有）
        if planet.hasRing then
            local rc = planet.ringColor
            nvgSave(vg)
            nvgTranslate(vg, px, py)
            nvgScale(vg, 1, 0.3)  -- 扁平化

            nvgBeginPath(vg)
            nvgCircle(vg, 0, 0, planet.radius * 1.8)
            nvgStrokeColor(vg, nvgRGBA(rc[1], rc[2], rc[3], 60))
            nvgStrokeWidth(vg, 8)
            nvgStroke(vg)

            nvgBeginPath(vg)
            nvgCircle(vg, 0, 0, planet.radius * 1.6)
            nvgStrokeColor(vg, nvgRGBA(rc[1] + 20, rc[2] + 20, rc[3] + 20, 80))
            nvgStrokeWidth(vg, 4)
            nvgStroke(vg)

            nvgRestore(vg)
        end

        -- 行星主体渐变
        local gradient = nvgRadialGradient(vg,
            px - planet.radius * 0.3, py - planet.radius * 0.3,
            0, planet.radius * 1.5,
            nvgRGBA(c[1] + 40, c[2] + 40, c[3] + 40, 255),
            nvgRGBA(c[1] - 30, c[2] - 30, c[3] - 30, 255))
        nvgBeginPath(vg)
        nvgCircle(vg, px, py, planet.radius)
        nvgFillPaint(vg, gradient)
        nvgFill(vg)

        -- 行星表面纹理（像素风格条纹）
        nvgSave(vg)
        -- 创建圆形裁剪区域
        nvgBeginPath(vg)
        nvgCircle(vg, px, py, planet.radius)
        -- 使用scissor替代clip
        nvgScissor(vg, px - planet.radius, py - planet.radius,
                   planet.radius * 2, planet.radius * 2)

        for i = -3, 3 do
            local stripeY = py + i * planet.radius * 0.4
            local stripeAlpha = 30 + math.abs(i) * 10
            nvgBeginPath(vg)
            nvgRect(vg, px - planet.radius, stripeY, planet.radius * 2, 3)
            nvgFillColor(vg, nvgRGBA(c[1] - 20, c[2] - 20, c[3] - 20, stripeAlpha))
            nvgFill(vg)
        end
        nvgResetScissor(vg)
        nvgRestore(vg)

        -- 大气层光晕
        DrawGlow(vg, px, py, planet.radius * 1.3, c[1] + 50, c[2] + 50, c[3] + 80, 30)
    end
end

function M.DrawStructures(vg)
    local cameraX = getCameraX()
    local cameraY = getCameraY()
    local bgTime = getBgTime()

    for _, struct in ipairs(bgStructures) do
        local px = struct.x - cameraX * struct.layer
        local py = struct.y - cameraY * struct.layer
        local c = struct.color

        if struct.type == "pipe_vertical" then
            -- 垂直管道
            nvgBeginPath(vg)
            nvgRect(vg, px, py, struct.width, struct.height)
            nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 200))
            nvgFill(vg)

            -- 高光边
            nvgBeginPath(vg)
            nvgRect(vg, px, py, 2, struct.height)
            nvgFillColor(vg, nvgRGBA(c[1] + 30, c[2] + 30, c[3] + 30, 150))
            nvgFill(vg)

            -- 定期的环节
            for ringY = py, py + struct.height, 80 do
                nvgBeginPath(vg)
                nvgRect(vg, px - 3, ringY, struct.width + 6, 6)
                nvgFillColor(vg, nvgRGBA(c[1] + 15, c[2] + 15, c[3] + 15, 180))
                nvgFill(vg)
            end

        elseif struct.type == "pipe_horizontal" then
            -- 水平管道
            nvgBeginPath(vg)
            nvgRect(vg, px, py, struct.width, struct.height)
            nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 180))
            nvgFill(vg)

            -- 高光边
            nvgBeginPath(vg)
            nvgRect(vg, px, py, struct.width, 2)
            nvgFillColor(vg, nvgRGBA(c[1] + 25, c[2] + 25, c[3] + 25, 130))
            nvgFill(vg)

        elseif struct.type == "panel" then
            -- 发光面板
            nvgBeginPath(vg)
            nvgRoundedRect(vg, px, py, struct.width, struct.height, 3)
            nvgFillColor(vg, nvgRGBA(c[1], c[2], c[3], 220))
            nvgFill(vg)

            -- 内部发光区域
            local gc = struct.glowColor
            local pulse = math.sin(bgTime * 2 + px * 0.01) * 0.3 + 0.7

            nvgBeginPath(vg)
            nvgRoundedRect(vg, px + 4, py + 4, struct.width - 8, struct.height - 8, 2)
            nvgFillColor(vg, nvgRGBA(gc[1], gc[2], gc[3], 100 * pulse))
            nvgFill(vg)

            -- 外发光
            DrawGlow(vg, px + struct.width/2, py + struct.height/2,
                    struct.width * 0.8, gc[1], gc[2], gc[3], 40 * pulse)
        end
    end
end

function M.DrawScanlines(vg)
    -- CRT扫描线效果（很淡）
    nvgBeginPath(vg)
    for y = 0, SCREEN_HEIGHT, 4 do
        nvgRect(vg, 0, y, SCREEN_WIDTH, 1)
    end
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 15))
    nvgFill(vg)

    -- 边缘暗角
    local vignette = nvgRadialGradient(vg,
        SCREEN_WIDTH/2, SCREEN_HEIGHT/2,
        SCREEN_HEIGHT * 0.5, SCREEN_HEIGHT,
        nvgRGBA(0, 0, 0, 0),
        nvgRGBA(0, 0, 0, 80))
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillPaint(vg, vignette)
    nvgFill(vg)
end

function M.DrawDustClouds(vg)
    local cameraX = getCameraX()
    local cameraY = getCameraY()

    for _, cloud in ipairs(bgDustClouds) do
        local px = cloud.x - cameraX * cloud.layer
        local py = cloud.y - cameraY * cloud.layer

        -- 循环包裹
        px = px % (LEVEL_WIDTH() * TILE_SIZE * 2)

        if px > -cloud.width and px < SCREEN_WIDTH + cloud.width then
            local r, g, b = 180, 180, 200
            if cloud.colorType == 2 then r, g, b = 150, 180, 220
            elseif cloud.colorType == 3 then r, g, b = 180, 160, 200 end

            -- 多层薄雾效果
            for i = 2, 1, -1 do
                local scale = i * 0.6
                local alpha = cloud.alpha / i

                local grad = nvgRadialGradient(vg, px, py, 0, cloud.width * scale,
                    nvgRGBA(r, g, b, alpha),
                    nvgRGBA(r, g, b, 0))
                nvgBeginPath(vg)
                nvgEllipse(vg, px, py, cloud.width * scale, cloud.height * scale)
                nvgFillPaint(vg, grad)
                nvgFill(vg)
            end
        end
    end
end

-- ========================================
-- 动态飞行物体系统
-- ========================================

function M.UpdateFlyingObjects(dt)
    local worldWidth = LEVEL_WIDTH() * TILE_SIZE + 400
    local worldHeight = LEVEL_HEIGHT() * TILE_SIZE
    local bgTime = getBgTime()

    for _, obj in ipairs(bgFlyingObjects) do
        if obj.active then
            -- 根据类型更新位置
            if obj.type == "comet" or obj.type == "meteor" then
                obj.x = obj.x + math.cos(obj.angle) * obj.speed * dt
                obj.y = obj.y + math.sin(obj.angle) * obj.speed * dt

                -- 超出屏幕后重置
                if obj.x > worldWidth or obj.y > worldHeight + 100 then
                    obj.active = false
                    obj.cooldown = math.random(5, 15)
                    obj.timer = 0
                end

            elseif obj.type == "spaceship" then
                obj.x = obj.x + obj.speed * obj.direction * dt
                obj.engineGlow = (obj.engineGlow + dt * 8) % (math.pi * 2)

                -- 超出屏幕后重置
                if (obj.direction > 0 and obj.x > worldWidth) or
                   (obj.direction < 0 and obj.x < -150) then
                    obj.active = false
                    obj.cooldown = math.random(20, 40)
                    obj.timer = 0
                end

            elseif obj.type == "satellite" then
                obj.x = obj.x + obj.speed * obj.direction * dt
                obj.rotation = obj.rotation + obj.rotationSpeed * dt
                obj.panelAngle = math.sin(bgTime * 0.5) * 0.2

                -- 超出屏幕后重置
                if (obj.direction > 0 and obj.x > worldWidth) or
                   (obj.direction < 0 and obj.x < -100) then
                    obj.active = false
                    obj.cooldown = math.random(30, 60)
                    obj.timer = 0
                end
            end
        else
            -- 冷却计时
            obj.timer = obj.timer + dt
            if obj.timer >= obj.cooldown then
                -- 激活飞行物体
                obj.active = true
                obj.timer = 0

                -- 重置位置（从屏幕外开始）
                if obj.type == "comet" then
                    obj.x = -200
                    obj.y = math.random(50, worldHeight - 100)
                    obj.angle = -0.15 + math.random() * 0.3
                elseif obj.type == "meteor" then
                    obj.x = math.random(-50, worldWidth - 400)
                    obj.y = -30
                    obj.angle = 0.4 + math.random() * 0.4
                elseif obj.type == "spaceship" then
                    obj.direction = math.random() > 0.5 and 1 or -1
                    obj.x = obj.direction > 0 and -150 or (worldWidth + 50)
                    obj.y = math.random(60, 280)
                elseif obj.type == "satellite" then
                    obj.direction = math.random() > 0.5 and 1 or -1
                    obj.x = obj.direction > 0 and -100 or (worldWidth + 50)
                    obj.y = math.random(80, 220)
                end
            end
        end
    end

    -- 更新宇宙尘埃云位置
    for _, cloud in ipairs(bgDustClouds) do
        cloud.x = cloud.x - cloud.speed * dt
        -- 循环
        if cloud.x + cloud.width < 0 then
            cloud.x = worldWidth * 2 + math.random(200)
            cloud.y = math.random(0, worldHeight)
        end
    end
end

function M.DrawFlyingObjects(vg)
    local cameraX = getCameraX()
    local cameraY = getCameraY()

    for _, obj in ipairs(bgFlyingObjects) do
        if obj.active then
            -- 视差位置计算
            local px = obj.x - cameraX * obj.layer
            local py = obj.y - cameraY * obj.layer

            -- 只绘制屏幕内的
            if px > -200 and px < SCREEN_WIDTH + 200 and
               py > -100 and py < SCREEN_HEIGHT + 100 then

                if obj.type == "comet" then
                    M.DrawComet(vg, px, py, obj)
                elseif obj.type == "meteor" then
                    M.DrawMeteor(vg, px, py, obj)
                elseif obj.type == "spaceship" then
                    M.DrawSpaceship(vg, px, py, obj)
                elseif obj.type == "satellite" then
                    M.DrawSatellite(vg, px, py, obj)
                end
            end
        end
    end
end

function M.DrawComet(vg, x, y, comet)
    local size = comet.size
    local tailLen = comet.tailLength

    -- 彗星颜色
    local r, g, b = 255, 255, 255
    if comet.color == 2 then r, g, b = 150, 200, 255  -- 蓝色
    elseif comet.color == 3 then r, g, b = 255, 220, 150 end  -- 金色

    -- 彗尾（渐变拖尾）
    local tailAngle = comet.angle + math.pi
    local tailEndX = x + math.cos(tailAngle) * tailLen
    local tailEndY = y + math.sin(tailAngle) * tailLen

    -- 多层彗尾
    for i = 3, 1, -1 do
        local tailWidth = size * i * 0.8
        local alpha = 60 / i

        local grad = nvgLinearGradient(vg, x, y, tailEndX, tailEndY,
            nvgRGBA(r, g, b, alpha),
            nvgRGBA(r, g, b, 0))

        nvgBeginPath(vg)
        nvgMoveTo(vg, x, y - tailWidth/2)
        nvgLineTo(vg, tailEndX, tailEndY - tailWidth/4)
        nvgLineTo(vg, tailEndX, tailEndY + tailWidth/4)
        nvgLineTo(vg, x, y + tailWidth/2)
        nvgClosePath(vg)
        nvgFillPaint(vg, grad)
        nvgFill(vg)
    end

    -- 彗星核心发光
    DrawGlow(vg, x, y, size * 3, r, g, b, 100)

    -- 彗星核心
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, size)
    nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
    nvgFill(vg)
end

function M.DrawMeteor(vg, x, y, meteor)
    local size = meteor.size
    local tailLen = 20 + size * 5

    -- 流星尾迹
    local tailAngle = meteor.angle + math.pi
    local tailEndX = x + math.cos(tailAngle) * tailLen
    local tailEndY = y + math.sin(tailAngle) * tailLen

    local grad = nvgLinearGradient(vg, x, y, tailEndX, tailEndY,
        nvgRGBA(255, 200, 100, 200),
        nvgRGBA(255, 100, 50, 0))

    nvgBeginPath(vg)
    nvgMoveTo(vg, x, y)
    nvgLineTo(vg, tailEndX - size, tailEndY)
    nvgLineTo(vg, tailEndX + size, tailEndY)
    nvgClosePath(vg)
    nvgFillPaint(vg, grad)
    nvgFill(vg)

    -- 流星头部
    nvgBeginPath(vg)
    nvgCircle(vg, x, y, size)
    nvgFillColor(vg, nvgRGBA(255, 255, 200, 255))
    nvgFill(vg)
end

function M.DrawSpaceship(vg, x, y, ship)
    local size = ship.size
    local dir = ship.direction

    nvgSave(vg)
    nvgTranslate(vg, x, y)
    if dir < 0 then nvgScale(vg, -1, 1) end

    -- 根据飞船类型绘制不同样式
    if ship.shipType == 1 then
        -- 样式1: 银河联邦运输船
        -- 主体
        nvgBeginPath(vg)
        nvgRoundedRect(vg, -size, -size * 0.4, size * 2, size * 0.8, 3)
        nvgFillColor(vg, nvgRGBA(80, 90, 100, 220))
        nvgFill(vg)

        -- 驾驶舱
        nvgBeginPath(vg)
        nvgEllipse(vg, size * 0.6, 0, size * 0.4, size * 0.25)
        nvgFillColor(vg, nvgRGBA(100, 180, 220, 200))
        nvgFill(vg)

        -- 引擎发光
        local glow = math.abs(math.sin(ship.engineGlow)) * 0.5 + 0.5
        DrawGlow(vg, -size, 0, size * 0.5 * glow, 100, 150, 255, 150 * glow)

    elseif ship.shipType == 2 then
        -- 样式2: 太空海盗战斗机
        -- 主翼
        nvgBeginPath(vg)
        nvgMoveTo(vg, size, 0)
        nvgLineTo(vg, -size * 0.5, -size * 0.6)
        nvgLineTo(vg, -size, 0)
        nvgLineTo(vg, -size * 0.5, size * 0.6)
        nvgClosePath(vg)
        nvgFillColor(vg, nvgRGBA(100, 60, 80, 220))
        nvgFill(vg)

        -- 驾驶舱
        nvgBeginPath(vg)
        nvgCircle(vg, size * 0.3, 0, size * 0.2)
        nvgFillColor(vg, nvgRGBA(255, 100, 100, 180))
        nvgFill(vg)

        -- 引擎发光（红色）
        local glow = math.abs(math.sin(ship.engineGlow)) * 0.5 + 0.5
        DrawGlow(vg, -size, 0, size * 0.4 * glow, 255, 80, 50, 150 * glow)

    else
        -- 样式3: 货运飞船
        -- 货舱
        nvgBeginPath(vg)
        nvgRoundedRect(vg, -size * 0.8, -size * 0.5, size * 1.6, size, 2)
        nvgFillColor(vg, nvgRGBA(70, 80, 70, 220))
        nvgFill(vg)

        -- 驾驶舱
        nvgBeginPath(vg)
        nvgRoundedRect(vg, size * 0.5, -size * 0.3, size * 0.5, size * 0.6, 2)
        nvgFillColor(vg, nvgRGBA(100, 120, 100, 200))
        nvgFill(vg)

        -- 窗户
        nvgBeginPath(vg)
        nvgRect(vg, size * 0.6, -size * 0.15, size * 0.2, size * 0.3)
        nvgFillColor(vg, nvgRGBA(200, 220, 150, 180))
        nvgFill(vg)

        -- 引擎发光（绿色）
        local glow = math.abs(math.sin(ship.engineGlow)) * 0.5 + 0.5
        DrawGlow(vg, -size * 0.8, 0, size * 0.3 * glow, 100, 200, 100, 120 * glow)
    end

    nvgRestore(vg)
end

function M.DrawSatellite(vg, x, y, sat)
    local size = sat.size
    local bgTime = getBgTime()

    nvgSave(vg)
    nvgTranslate(vg, x, y)
    nvgRotate(vg, sat.rotation)

    -- 主体（六边形）
    nvgBeginPath(vg)
    for i = 0, 5 do
        local angle = i * math.pi / 3
        local px = math.cos(angle) * size * 0.5
        local py = math.sin(angle) * size * 0.5
        if i == 0 then nvgMoveTo(vg, px, py)
        else nvgLineTo(vg, px, py) end
    end
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(100, 110, 120, 220))
    nvgFill(vg)

    -- 太阳能板（两侧）
    nvgSave(vg)
    nvgRotate(vg, sat.panelAngle)

    -- 左板
    nvgBeginPath(vg)
    nvgRect(vg, -size * 2, -size * 0.3, size * 1.3, size * 0.6)
    nvgFillColor(vg, nvgRGBA(40, 60, 120, 200))
    nvgFill(vg)
    -- 网格线
    nvgStrokeColor(vg, nvgRGBA(80, 100, 160, 150))
    nvgStrokeWidth(vg, 1)
    for i = 1, 3 do
        nvgBeginPath(vg)
        nvgMoveTo(vg, -size * 2 + i * size * 0.35, -size * 0.3)
        nvgLineTo(vg, -size * 2 + i * size * 0.35, size * 0.3)
        nvgStroke(vg)
    end

    -- 右板
    nvgBeginPath(vg)
    nvgRect(vg, size * 0.7, -size * 0.3, size * 1.3, size * 0.6)
    nvgFillColor(vg, nvgRGBA(40, 60, 120, 200))
    nvgFill(vg)
    -- 网格线
    for i = 1, 3 do
        nvgBeginPath(vg)
        nvgMoveTo(vg, size * 0.7 + i * size * 0.35, -size * 0.3)
        nvgLineTo(vg, size * 0.7 + i * size * 0.35, size * 0.3)
        nvgStroke(vg)
    end

    nvgRestore(vg)

    -- 天线
    nvgBeginPath(vg)
    nvgMoveTo(vg, 0, -size * 0.5)
    nvgLineTo(vg, 0, -size * 1.2)
    nvgStrokeColor(vg, nvgRGBA(150, 150, 150, 200))
    nvgStrokeWidth(vg, 2)
    nvgStroke(vg)

    -- 天线顶端小球
    nvgBeginPath(vg)
    nvgCircle(vg, 0, -size * 1.2, 2)
    nvgFillColor(vg, nvgRGBA(255, 100, 100, 200))
    nvgFill(vg)

    -- 信号灯闪烁
    local blink = math.sin(bgTime * 3) > 0.5 and 1 or 0
    if blink == 1 then
        DrawGlow(vg, 0, -size * 1.2, 4, 255, 100, 100, 150)
    end

    nvgRestore(vg)
end

-- ========================================
-- Bio Lab 太空实验室背景系统（简洁版）
-- ========================================

-- 初始化 Bio Lab 背景元素
function M.InitBioLabBackgroundElements()
    local levelW = LEVEL_WIDTH()
    local levelH = LEVEL_HEIGHT()

    -- 远景星星
    bgLabStars = {}
    for i = 1, 60 do
        table.insert(bgLabStars, {
            x = math.random(0, levelW * TILE_SIZE),
            y = math.random(0, levelH * TILE_SIZE),
            size = math.random() * 1.8 + 0.4,
            brightness = 130 + math.random(100),
            twinkleSpeed = 1.5 + math.random() * 2,
            twinkleOffset = math.random() * math.pi * 2,
        })
    end

    -- 星云（2-3团彩色气体云）
    bgLabNebulae = {
        { x = 0.2, y = 0.35, r = 180, cr = 60, cg = 30, cb = 90, alpha = 35 },   -- 紫色星云
        { x = 0.7, y = 0.65, r = 140, cr = 20, cg = 50, cb = 80, alpha = 28 },   -- 蓝色星云
        { x = 0.45, y = 0.15, r = 110, cr = 70, cg = 30, cb = 40, alpha = 22 },  -- 红橙色星云
    }

    -- 远景星球（地球 + 一颗红色行星）
    bgLabPlanets = {
        { x = 0.78, y = 0.28, r = 65, cr = 80, cg = 140, cb = 190, type = "earth" },
        { x = 0.15, y = 0.7,  r = 30, cr = 160, cg = 90, cb = 60, type = "mars" },
    }

    -- 飞船/卫星（缓慢移动）
    bgLabShips = {
        { x = 0.3, y = 0.2, speed = 8, size = 1.0, angle = 25 },
        { x = 0.85, y = 0.55, speed = -5, size = 0.7, angle = -15 },
    }

    -- 3个大窗口，手动布局避免重叠
    bgLabWindows = {
        { baseX = 20,  baseY = 20,  w = 400, h = 280, cornerR = 10 },  -- 左
        { baseX = 460, baseY = 10,  w = 440, h = 260, cornerR = 10 },  -- 中
        { baseX = 940, baseY = 30,  w = 380, h = 300, cornerR = 10 },  -- 右
    }

    -- 室内盆栽（4株，放在墙壁中景上）
    bgLabPlants = {
        { baseX = 140,  baseY = 0, potW = 28, potH = 22, leafType = 1 },
        { baseX = 500,  baseY = 0, potW = 32, potH = 24, leafType = 2 },
        { baseX = 780,  baseY = 0, potW = 26, potH = 20, leafType = 3 },
        { baseX = 1020, baseY = 0, potW = 30, potH = 22, leafType = 1 },
    }

    print("[BackgroundRenderer] Bio Lab background initialized (space station)")
end

-- 绘制室内盆栽
local function DrawPottedPlant(vg, px, py, potW, potH, leafType, bgTime)
    -- 花盆（梯形陶盆）
    local potTop = potW * 0.9
    local potBot = potW * 0.65
    nvgBeginPath(vg)
    nvgMoveTo(vg, px - potTop / 2, py - potH)
    nvgLineTo(vg, px + potTop / 2, py - potH)
    nvgLineTo(vg, px + potBot / 2, py)
    nvgLineTo(vg, px - potBot / 2, py)
    nvgClosePath(vg)
    nvgFillColor(vg, nvgRGBA(120, 70, 45, 200))
    nvgFill(vg)
    -- 花盆边缘
    nvgBeginPath(vg)
    nvgRect(vg, px - potTop / 2 - 1, py - potH - 3, potTop + 2, 5)
    nvgFillColor(vg, nvgRGBA(140, 85, 55, 210))
    nvgFill(vg)
    -- 泥土
    nvgBeginPath(vg)
    nvgEllipse(vg, px, py - potH + 2, potTop * 0.38, 4)
    nvgFillColor(vg, nvgRGBA(60, 40, 25, 180))
    nvgFill(vg)

    -- 植物叶子
    local leafBase = py - potH - 2
    if leafType == 1 then
        -- 类型1：多肉/圆叶植物（3-4片圆叶）
        local leaves = { {-8, -18, 7}, {6, -22, 8}, {-3, -28, 6}, {10, -14, 6} }
        for _, lf in ipairs(leaves) do
            local sway = math.sin(bgTime * 0.8 + lf[1] * 0.3) * 1.5
            nvgBeginPath(vg)
            nvgEllipse(vg, px + lf[1] + sway, leafBase + lf[2], lf[3], lf[3] * 0.8)
            nvgFillColor(vg, nvgRGBA(50, 140, 60, 190))
            nvgFill(vg)
            -- 叶脉
            nvgBeginPath(vg)
            nvgEllipse(vg, px + lf[1] + sway, leafBase + lf[2], lf[3] * 0.5, lf[3] * 0.35)
            nvgFillColor(vg, nvgRGBA(70, 170, 75, 140))
            nvgFill(vg)
        end
    elseif leafType == 2 then
        -- 类型2：长叶植物（向上散开的叶片）
        local angles = { -0.7, -0.35, 0, 0.3, 0.65 }
        for _, ang in ipairs(angles) do
            local sway = math.sin(bgTime * 0.6 + ang * 5) * 2
            local lx = px + math.sin(ang) * 20 + sway
            local ly = leafBase - math.cos(ang) * 28 - 8
            nvgBeginPath(vg)
            nvgMoveTo(vg, px, leafBase)
            nvgQuadTo(vg, px + math.sin(ang) * 10, leafBase - 15, lx, ly)
            nvgQuadTo(vg, lx + 3, ly + 2, px + 2, leafBase)
            nvgFillColor(vg, nvgRGBA(40, 130, 55, 185))
            nvgFill(vg)
        end
    else
        -- 类型3：小树/灌木状（圆形树冠）
        local sway = math.sin(bgTime * 0.5) * 1
        -- 树干
        nvgBeginPath(vg)
        nvgRect(vg, px - 2, leafBase - 16, 4, 18)
        nvgFillColor(vg, nvgRGBA(90, 65, 40, 200))
        nvgFill(vg)
        -- 树冠
        nvgBeginPath(vg)
        nvgCircle(vg, px + sway, leafBase - 28, 14)
        nvgFillColor(vg, nvgRGBA(45, 120, 50, 180))
        nvgFill(vg)
        nvgBeginPath(vg)
        nvgCircle(vg, px - 7 + sway, leafBase - 22, 10)
        nvgFillColor(vg, nvgRGBA(50, 135, 55, 170))
        nvgFill(vg)
        nvgBeginPath(vg)
        nvgCircle(vg, px + 8 + sway, leafBase - 23, 11)
        nvgFillColor(vg, nvgRGBA(55, 140, 60, 175))
        nvgFill(vg)
    end
end

-- 绘制太空中的内容（供窗口裁切重用）
local function DrawSpaceContent(vg, bgTime, cameraX, cameraY, clipX, clipY, clipW, clipH)
    local worldW = LEVEL_WIDTH() * TILE_SIZE
    local worldH = LEVEL_HEIGHT() * TILE_SIZE

    -- 星云
    for _, neb in ipairs(bgLabNebulae) do
        local nx = SCREEN_WIDTH * neb.x - cameraX * 0.015
        local ny = SCREEN_HEIGHT * neb.y - cameraY * 0.015
        -- 星云缓慢呼吸
        local breathe = 1.0 + math.sin(bgTime * 0.3 + neb.x * 10) * 0.08
        local nr = neb.r * breathe

        if nx + nr > clipX and nx - nr < clipX + clipW and
           ny + nr > clipY and ny - nr < clipY + clipH then
            local nebGrad = nvgRadialGradient(vg, nx, ny, nr * 0.15, nr,
                nvgRGBA(neb.cr, neb.cg, neb.cb, neb.alpha),
                nvgRGBA(neb.cr, neb.cg, neb.cb, 0))
            nvgBeginPath(vg)
            nvgCircle(vg, nx, ny, nr)
            nvgFillPaint(vg, nebGrad)
            nvgFill(vg)
            -- 星云内核更亮
            local coreGrad = nvgRadialGradient(vg, nx, ny, 0, nr * 0.35,
                nvgRGBA(neb.cr + 40, neb.cg + 30, neb.cb + 30, math.floor(neb.alpha * 0.6)),
                nvgRGBA(neb.cr, neb.cg, neb.cb, 0))
            nvgBeginPath(vg)
            nvgCircle(vg, nx, ny, nr * 0.35)
            nvgFillPaint(vg, coreGrad)
            nvgFill(vg)
        end
    end

    -- 星星
    for _, star in ipairs(bgLabStars) do
        local sx = star.x - cameraX * 0.02
        local sy = star.y - cameraY * 0.02
        sx = ((sx % worldW) + worldW) % worldW
        sy = ((sy % worldH) + worldH) % worldH

        if sx >= clipX and sx <= clipX + clipW and sy >= clipY and sy <= clipY + clipH then
            local twinkle = math.sin(bgTime * star.twinkleSpeed + star.twinkleOffset)
            local b = math.floor(star.brightness + twinkle * 25)
            nvgBeginPath(vg)
            nvgCircle(vg, sx, sy, star.size)
            nvgFillColor(vg, nvgRGBA(b, b, math.min(255, b + 30), 220))
            nvgFill(vg)
        end
    end

    -- 星球
    for _, pl in ipairs(bgLabPlanets) do
        local plx = SCREEN_WIDTH * pl.x - cameraX * 0.01
        local ply = SCREEN_HEIGHT * pl.y - cameraY * 0.01

        if plx + pl.r * 1.6 > clipX and plx - pl.r * 1.6 < clipX + clipW and
           ply + pl.r * 1.6 > clipY and ply - pl.r * 1.6 < clipY + clipH then
            -- 光晕
            local glowG = nvgRadialGradient(vg, plx, ply, pl.r * 0.8, pl.r * 1.6,
                nvgRGBA(pl.cr, pl.cg, pl.cb, 25), nvgRGBA(pl.cr, pl.cg, pl.cb, 0))
            nvgBeginPath(vg)
            nvgCircle(vg, plx, ply, pl.r * 1.6)
            nvgFillPaint(vg, glowG)
            nvgFill(vg)
            -- 主体
            local bodyG = nvgRadialGradient(vg, plx - pl.r * 0.3, ply - pl.r * 0.3,
                0, pl.r, nvgRGBA(pl.cr, pl.cg, pl.cb, 150), nvgRGBA(math.floor(pl.cr * 0.3), math.floor(pl.cg * 0.4), math.floor(pl.cb * 0.5), 130))
            nvgBeginPath(vg)
            nvgCircle(vg, plx, ply, pl.r)
            nvgFillPaint(vg, bodyG)
            nvgFill(vg)
        end
    end

    -- 飞船/卫星（小三角形剪影缓慢平移）
    for _, ship in ipairs(bgLabShips) do
        local baseX = SCREEN_WIDTH * ship.x + bgTime * ship.speed
        local baseY = SCREEN_HEIGHT * ship.y - cameraY * 0.01
        -- 循环
        baseX = ((baseX % (SCREEN_WIDTH + 100)) + (SCREEN_WIDTH + 100)) % (SCREEN_WIDTH + 100) - 50

        if baseX > clipX - 20 and baseX < clipX + clipW + 20 and
           baseY > clipY - 20 and baseY < clipY + clipH + 20 then
            local s = 6 * ship.size
            local rad = math.rad(ship.angle)
            local cosA = math.cos(rad)
            local sinA = math.sin(rad)
            -- 飞船主体（小三角）
            nvgBeginPath(vg)
            nvgMoveTo(vg, baseX + cosA * s * 2, baseY + sinA * s * 2)         -- 船头
            nvgLineTo(vg, baseX - cosA * s + sinA * s, baseY - sinA * s - cosA * s)
            nvgLineTo(vg, baseX - cosA * s - sinA * s, baseY - sinA * s + cosA * s)
            nvgClosePath(vg)
            nvgFillColor(vg, nvgRGBA(160, 170, 190, 140))
            nvgFill(vg)
            -- 引擎光点
            nvgBeginPath(vg)
            nvgCircle(vg, baseX - cosA * s, baseY - sinA * s, 2 * ship.size)
            nvgFillColor(vg, nvgRGBA(100, 180, 255, math.floor(120 + math.sin(bgTime * 5) * 40)))
            nvgFill(vg)
        end
    end
end

-- 绘制 Bio Lab 背景（太空 + 玻璃窗中景层 + 盆栽）
function M.DrawBioLabBackground(vg)
    local bgTime = getBgTime()
    setBgTime(GameTime)
    bgTime = getBgTime()

    local cameraX = getCameraX()
    local cameraY = getCameraY()

    -- ========== 第1层：深空背景底色 ==========
    local gradient = nvgLinearGradient(vg, 0, 0, 0, SCREEN_HEIGHT,
        nvgRGBA(2, 4, 14, 255),
        nvgRGBA(6, 10, 24, 255))
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillPaint(vg, gradient)
    nvgFill(vg)

    -- 绘制完整太空内容（星云、星星、星球、飞船）
    DrawSpaceContent(vg, bgTime, cameraX, cameraY, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)

    -- ========== 第2层：金属墙壁（遮盖太空） ==========
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillColor(vg, nvgRGBA(18, 22, 32, 248))
    nvgFill(vg)

    -- 墙壁细微纹理（水平金属接缝）
    nvgStrokeWidth(vg, 0.5)
    nvgStrokeColor(vg, nvgRGBA(32, 38, 50, 50))
    local wallLineSpacing = 45
    local wallOffY = (-cameraY * 0.06) % wallLineSpacing
    for wy = wallOffY, SCREEN_HEIGHT, wallLineSpacing do
        nvgBeginPath(vg)
        nvgMoveTo(vg, 0, wy)
        nvgLineTo(vg, SCREEN_WIDTH, wy)
        nvgStroke(vg)
    end

    -- ========== 在墙壁上开窗，透出太空 ==========
    local wallParallax = 0.05
    for _, win in ipairs(bgLabWindows) do
        local wx = win.baseX - cameraX * wallParallax
        local wy = win.baseY - cameraY * wallParallax

        -- 只渲染屏幕内可见的窗口
        if wx > -win.w - 30 and wx < SCREEN_WIDTH + 30 and
           wy > -win.h - 30 and wy < SCREEN_HEIGHT + 30 then

            local cr = win.cornerR

            -- 在窗口区域重新绘制太空内容
            nvgSave(vg)
            nvgIntersectScissor(vg, wx, wy, win.w, win.h)

            -- 窗内太空底色
            local winGrad = nvgLinearGradient(vg, wx, wy, wx, wy + win.h,
                nvgRGBA(3, 6, 18, 255), nvgRGBA(7, 12, 28, 255))
            nvgBeginPath(vg)
            nvgRoundedRect(vg, wx, wy, win.w, win.h, cr)
            nvgFillPaint(vg, winGrad)
            nvgFill(vg)

            -- 重绘太空内容（裁切在窗口内）
            DrawSpaceContent(vg, bgTime, cameraX, cameraY, wx, wy, win.w, win.h)

            nvgRestore(vg)

            -- 玻璃反光
            local reflectGrad = nvgLinearGradient(vg, wx, wy, wx + win.w * 0.5, wy + win.h,
                nvgRGBA(120, 160, 210, 14), nvgRGBA(120, 160, 210, 0))
            nvgBeginPath(vg)
            nvgRoundedRect(vg, wx, wy, win.w, win.h, cr)
            nvgFillPaint(vg, reflectGrad)
            nvgFill(vg)

            -- 窗框内框
            nvgBeginPath(vg)
            nvgRoundedRect(vg, wx, wy, win.w, win.h, cr)
            nvgStrokeWidth(vg, 3.0)
            nvgStrokeColor(vg, nvgRGBA(45, 52, 68, 220))
            nvgStroke(vg)

            -- 窗框外层亮边
            nvgBeginPath(vg)
            nvgRoundedRect(vg, wx - 1, wy - 1, win.w + 2, win.h + 2, cr + 1)
            nvgStrokeWidth(vg, 1.0)
            nvgStrokeColor(vg, nvgRGBA(65, 75, 95, 90))
            nvgStroke(vg)

            -- 四角螺栓
            local boltR = 2.5
            local boltIn = 9
            local bolts = {
                { wx + boltIn, wy + boltIn },
                { wx + win.w - boltIn, wy + boltIn },
                { wx + boltIn, wy + win.h - boltIn },
                { wx + win.w - boltIn, wy + win.h - boltIn },
            }
            for _, bp in ipairs(bolts) do
                nvgBeginPath(vg)
                nvgCircle(vg, bp[1], bp[2], boltR)
                nvgFillColor(vg, nvgRGBA(50, 58, 72, 190))
                nvgFill(vg)
                nvgBeginPath(vg)
                nvgCircle(vg, bp[1], bp[2], boltR)
                nvgStrokeWidth(vg, 0.5)
                nvgStrokeColor(vg, nvgRGBA(75, 85, 105, 100))
                nvgStroke(vg)
            end

            -- 窗口周围淡淡的蓝光溢出（只在窗口外侧）
            local glowR = math.max(win.w, win.h) * 0.8
            local winCx = wx + win.w / 2
            local winCy = wy + win.h / 2
            local winGlow = nvgRadialGradient(vg, winCx, winCy, glowR * 0.3, glowR,
                nvgRGBA(30, 50, 90, 12), nvgRGBA(30, 50, 90, 0))
            nvgBeginPath(vg)
            nvgRect(vg, winCx - glowR, winCy - glowR, glowR * 2, glowR * 2)
            nvgFillPaint(vg, winGlow)
            nvgFill(vg)
        end
    end

    -- ========== 第3层：室内盆栽 ==========
    local plantParallax = 0.07
    for _, plant in ipairs(bgLabPlants) do
        local px = plant.baseX - cameraX * plantParallax
        -- 盆栽放在窗口下方区域
        local py = SCREEN_HEIGHT * 0.77 - cameraY * plantParallax

        -- 环绕
        local repeatW = SCREEN_WIDTH + 200
        px = ((px % repeatW) + repeatW) % repeatW - 50

        if px > -60 and px < SCREEN_WIDTH + 60 then
            DrawPottedPlant(vg, px, py, plant.potW, plant.potH, plant.leafType, bgTime)
        end
    end
end

return M
