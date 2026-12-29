-- ========================================
-- CreditsRenderer.lua
-- 滚动致谢名单渲染模块（画廊关卡结尾）
-- 电影/游戏结尾风格：黑屏 -> 滚动致谢 -> 按钮停留
-- ========================================

local M = {}

-- 外部依赖
local SCREEN_WIDTH = 1280
local SCREEN_HEIGHT = 720
local getScene = nil  -- 获取 scene 的函数

-- 致谢状态
local creditsState = {
    active = false,        -- 致谢是否激活
    phase = "none",        -- "blackscreen" | "scrolling" | "finished"
    blackScreenTimer = 0,  -- 黑屏计时器
    blackScreenDuration = 0.4,  -- 黑屏持续时间（秒）
    scrollY = 0,           -- 当前滚动偏移（从屏幕底部开始向上滚）
    scrollSpeed = 80,      -- 滚动速度（像素/秒）
    totalHeight = 0,       -- 致谢内容总高度
    fadeAlpha = 0,         -- 黑屏淡入透明度
    buttonAction = nil,    -- 按钮点击结果: "restart" | "gallery" | nil
}

-- BGM
local creditsBgmNode = nil
local creditsBgmSource = nil

-- NVG 图片句柄
local creditsFont = -1
local initialized = false

-- 按钮状态
local BTN_WIDTH = 200
local BTN_HEIGHT = 50
local BTN_GAP = 40
local restartBtnRect = { x = 0, y = 0, w = BTN_WIDTH, h = BTN_HEIGHT }
local galleryBtnRect = { x = 0, y = 0, w = BTN_WIDTH, h = BTN_HEIGHT }
local restartHovered = false
local galleryHovered = false
local viewBottom = SCREEN_HEIGHT

local function ScrollEnd()
    return creditsState.totalHeight + viewBottom - restartBtnRect.y + 20
end

-- main.lua supplies the actual visible design rectangle, independently of the world camera.
-- One layout owns the drawn rectangles and the click/hover targets on both crop axes.
function M.SetVisibleBounds(left, top, width, height)
    viewBottom = top + height
    local gap = math.min(BTN_GAP, width * 0.08)
    local buttonWidth = math.min(BTN_WIDTH, (width * 0.9 - gap) / 2)
    local buttonHeight = math.min(BTN_HEIGHT, height * 0.2)
    local btnY = viewBottom - buttonHeight - math.min(60, height * 0.1)
    local centerX = left + width / 2
    restartBtnRect.x = centerX - buttonWidth - gap / 2
    galleryBtnRect.x = centerX + gap / 2
    restartBtnRect.y, restartBtnRect.w, restartBtnRect.h = btnY, buttonWidth, buttonHeight
    galleryBtnRect.y, galleryBtnRect.w, galleryBtnRect.h = btnY, buttonWidth, buttonHeight
    -- A finished page stays finished when resized, with the last credit above the buttons.
    if creditsState.phase == "finished" then creditsState.scrollY = ScrollEnd() end
end


-- 致谢内容定义
local creditsContent = {
    { type = "space", height = 80 },
    { type = "title", text = "重返银河", fontSize = 52 },
    { type = "space", height = 10 },
    { type = "subtitle", text = "Return to the Galaxy", fontSize = 32 },
    { type = "space", height = 30 },

    -- 致敬
    { type = "tribute_label", text = "特别致敬", fontSize = 22 },
    { type = "space", height = 6 },
    { type = "tribute", text = "《银河战士：融合》", fontSize = 28 },
    { type = "space", height = 50 },

    -- 分隔线
    { type = "divider" },
    { type = "space", height = 40 },

    -- 特别鸣谢
    { type = "section", text = "特别鸣谢 / Special Thanks" },
    { type = "space", height = 40 },

    { type = "highlight", text = "特别感谢所有喜爱和支持《伊瑟》的玩家们！", fontSize = 30 },
    { type = "space", height = 10 },
}

-- ========================================
-- 计算单个元素高度
-- ========================================
local function GetItemHeight(item)
    if item.type == "space" then return item.height
    elseif item.type == "title" then return (item.fontSize or 52) + 10
    elseif item.type == "subtitle" then return (item.fontSize or 36) + 10
    elseif item.type == "tribute_label" then return (item.fontSize or 22) + 6
    elseif item.type == "tribute" then return (item.fontSize or 28) + 10
    elseif item.type == "role" then return 28 + 8
    elseif item.type == "name" then return 36 + 8
    elseif item.type == "section" then return 36 + 10
    elseif item.type == "logo" then return (item.height or 100) + 10
    elseif item.type == "message" then return (item.fontSize or 32) + 10
    elseif item.type == "highlight" then return (item.fontSize or 30) + 14
    elseif item.type == "divider" then return 20
    end
    return 0
end

-- ========================================
-- 初始化
-- ========================================
function M.Init(params)
    SCREEN_WIDTH = params.SCREEN_WIDTH or 1280
    SCREEN_HEIGHT = params.SCREEN_HEIGHT or 720
    getScene = params.getScene
    M.SetVisibleBounds(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
end

-- ========================================
-- 初始化致谢资源（加载字体和图片）
-- ========================================
function M.InitCreditsElements(vg)
    if not vg then return end

    -- 字体
    creditsFont = nvgCreateFont(vg, "credits_sans", "Fonts/MiSans-Regular.ttf")

    -- 预计算总高度
    local total = 0
    for _, item in ipairs(creditsContent) do
        total = total + GetItemHeight(item)
    end
    creditsState.totalHeight = total

    initialized = true
    print(string.format("[CreditsRenderer] Initialized: totalHeight=%d", creditsState.totalHeight))
end

-- ========================================
-- 致谢BGM控制
-- ========================================
local function StartCreditsBGM()
    if creditsBgmSource then return end
    local bgm = cache:GetResource("Sound", "audio/music_1770686680295.ogg")
    local sc = getScene and getScene() or nil
    if bgm and sc then
        bgm.looped = true
        creditsBgmNode = sc:CreateChild("CreditsBGM")
        creditsBgmSource = creditsBgmNode:CreateComponent("SoundSource")
        creditsBgmSource.soundType = "Music"
        creditsBgmSource.gain = 0.35
        creditsBgmSource:Play(bgm)
        print("[CreditsRenderer] Credits BGM started")
    end
end

local function StopCreditsBGM()
    if creditsBgmSource then creditsBgmSource:Stop() end
    if creditsBgmNode then creditsBgmNode:Remove() end
    creditsBgmNode = nil
    creditsBgmSource = nil
end

-- ========================================
-- 启动致谢流程
-- ========================================
function M.Start()
    creditsState.active = true
    creditsState.phase = "blackscreen"
    creditsState.blackScreenTimer = 0
    creditsState.scrollY = 0
    creditsState.fadeAlpha = 0
    creditsState.buttonAction = nil
    restartHovered = false
    galleryHovered = false
    print("[CreditsRenderer] Credits sequence started")
end

-- ========================================
-- 停止/重置致谢
-- ========================================
function M.Stop()
    creditsState.active = false
    creditsState.phase = "none"
    creditsState.blackScreenTimer = 0
    creditsState.scrollY = 0
    creditsState.fadeAlpha = 0
    creditsState.buttonAction = nil
    StopCreditsBGM()
end

function M.IsActive()
    return creditsState.active
end

function M.IsFinished()
    return creditsState.phase == "finished"
end

--- 获取按钮点击结果: "restart" | "gallery" | nil
function M.GetButtonAction()
    local action = creditsState.buttonAction
    creditsState.buttonAction = nil
    return action
end

-- ========================================
-- 更新致谢（每帧调用）
-- ========================================
function M.Update(dt)
    if not creditsState.active then return end

    if creditsState.phase == "blackscreen" then
        creditsState.blackScreenTimer = creditsState.blackScreenTimer + dt
        creditsState.fadeAlpha = math.min(1.0, creditsState.blackScreenTimer / 0.3)
        if creditsState.blackScreenTimer >= creditsState.blackScreenDuration then
            creditsState.phase = "scrolling"
            creditsState.scrollY = 0
            -- 切换BGM：停止画廊BGM，播放致谢BGM
            StartCreditsBGM()
            print("[CreditsRenderer] Black screen done, starting scroll")
        end

    elseif creditsState.phase == "scrolling" then
        creditsState.scrollY = creditsState.scrollY + creditsState.scrollSpeed * dt
        -- Stop relative to the same visible bottom and button row used by drawing/hit testing.
        local stopPoint = ScrollEnd()
        if creditsState.scrollY >= stopPoint then
            creditsState.scrollY = stopPoint
            creditsState.phase = "finished"
            print("[CreditsRenderer] Credits scroll finished, showing buttons")
        end
    end
end

-- ========================================
-- 处理点击（由 main.lua 调用，传入设计坐标）
-- ========================================
function M.HandleClick(mx, my)
    if creditsState.phase ~= "finished" then return end

    if mx >= restartBtnRect.x and mx <= restartBtnRect.x + restartBtnRect.w
       and my >= restartBtnRect.y and my <= restartBtnRect.y + restartBtnRect.h then
        creditsState.buttonAction = "restart"
        print("[CreditsRenderer] RESTART button clicked")
    elseif mx >= galleryBtnRect.x and mx <= galleryBtnRect.x + galleryBtnRect.w
       and my >= galleryBtnRect.y and my <= galleryBtnRect.y + galleryBtnRect.h then
        creditsState.buttonAction = "gallery"
        print("[CreditsRenderer] Back to Gallery button clicked")
    end
end

-- ========================================
-- 更新悬停状态（由 main.lua 每帧调用）
-- ========================================
function M.UpdateHover(mx, my)
    if creditsState.phase ~= "finished" then
        restartHovered = false
        galleryHovered = false
        return
    end
    restartHovered = mx >= restartBtnRect.x and mx <= restartBtnRect.x + restartBtnRect.w
        and my >= restartBtnRect.y and my <= restartBtnRect.y + restartBtnRect.h
    galleryHovered = mx >= galleryBtnRect.x and mx <= galleryBtnRect.x + galleryBtnRect.w
        and my >= galleryBtnRect.y and my <= galleryBtnRect.y + galleryBtnRect.h
end

-- ========================================
-- 绘制按钮
-- ========================================
local function DrawButton(vg, rect, text, hovered)
    local r, g, b, a
    if hovered then
        r, g, b, a = 200, 170, 80, 255
    else
        r, g, b, a = 160, 140, 100, 200
    end

    -- 边框
    nvgBeginPath(vg)
    nvgRoundedRect(vg, rect.x, rect.y, rect.w, rect.h, 6)
    nvgStrokeColor(vg, nvgRGBA(r, g, b, a))
    nvgStrokeWidth(vg, hovered and 2.5 or 1.5)
    nvgStroke(vg)

    -- 背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, rect.x, rect.y, rect.w, rect.h, 6)
    nvgFillColor(vg, nvgRGBA(r, g, b, hovered and 40 or 20))
    nvgFill(vg)

    -- 文字
    nvgFontFace(vg, "credits_sans")
    nvgFontSize(vg, 22)
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
    nvgFillColor(vg, nvgRGBA(r, g, b, a))
    nvgText(vg, rect.x + rect.w / 2, rect.y + rect.h / 2, text)
end

-- ========================================
-- 渲染致谢（在 NanoVGRender 事件中调用）
-- ========================================
function M.Draw(vg)
    if not creditsState.active or not vg then return end

    -- 全屏黑色背景
    nvgBeginPath(vg)
    nvgRect(vg, 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, math.floor(creditsState.fadeAlpha * 255)))
    nvgFill(vg)

    if creditsState.phase == "blackscreen" then return end

    -- 设置字体
    nvgFontFace(vg, "credits_sans")
    nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)

    -- 滚动偏移
    local startY = viewBottom - creditsState.scrollY
    local y = startY
    local centerX = SCREEN_WIDTH / 2

    for _, item in ipairs(creditsContent) do
        local ih = GetItemHeight(item)

        if y + ih > -100 and y < SCREEN_HEIGHT + 100 then
            if item.type == "title" then
                local fs = item.fontSize or 52
                nvgFontSize(vg, fs)
                nvgFillColor(vg, nvgRGBA(255, 220, 120, 255))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "subtitle" then
                local fs = item.fontSize or 32
                nvgFontSize(vg, fs)
                nvgFillColor(vg, nvgRGBA(180, 190, 210, 220))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "tribute_label" then
                local fs = item.fontSize or 22
                nvgFontSize(vg, fs)
                nvgFillColor(vg, nvgRGBA(140, 140, 160, 180))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "tribute" then
                local fs = item.fontSize or 28
                nvgFontSize(vg, fs)
                nvgFillColor(vg, nvgRGBA(220, 200, 160, 240))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "role" then
                nvgFontSize(vg, 24)
                nvgFillColor(vg, nvgRGBA(160, 170, 200, 200))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "name" then
                nvgFontSize(vg, 30)
                nvgFillColor(vg, nvgRGBA(255, 255, 255, 255))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "section" then
                nvgFontSize(vg, 30)
                nvgFillColor(vg, nvgRGBA(255, 200, 80, 255))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "divider" then
                nvgBeginPath(vg)
                local lineW = 200
                nvgMoveTo(vg, centerX - lineW / 2, y + 10)
                nvgLineTo(vg, centerX + lineW / 2, y + 10)
                nvgStrokeColor(vg, nvgRGBA(160, 140, 100, 150))
                nvgStrokeWidth(vg, 1.5)
                nvgStroke(vg)

            elseif item.type == "logo" then
                local imgW = item.width or 128
                local imgH = item.height or 128
                local imgHandle = 0
                if imgHandle ~= 0 then
                    local pat = nvgImagePattern(vg, centerX - imgW / 2, y - imgH / 2, imgW, imgH, 0, imgHandle, 1.0)
                    nvgBeginPath(vg)
                    nvgRect(vg, centerX - imgW / 2, y - imgH / 2, imgW, imgH)
                    nvgFillPaint(vg, pat)
                    nvgFill(vg)
                end

            elseif item.type == "message" then
                local fs = item.fontSize or 32
                nvgFontSize(vg, fs)
                nvgFillColor(vg, nvgRGBA(255, 235, 180, 255))
                nvgText(vg, centerX, y, item.text)

            elseif item.type == "highlight" then
                local fs = item.fontSize or 30
                nvgFontSize(vg, fs)
                nvgFillColor(vg, nvgRGBA(255, 230, 60, 255))
                nvgText(vg, centerX, y, item.text)
            end
        end

        y = y + ih
    end

    -- 在 finished 阶段，固定在屏幕底部绘制按钮（不跟随滚动）
    if creditsState.phase == "finished" then
        DrawButton(vg, restartBtnRect, "RESTART", restartHovered)
        DrawButton(vg, galleryBtnRect, "回到画廊", galleryHovered)
    end
end

-- ========================================
-- 清理资源
-- ========================================
function M.CleanupImages(vg)
    if not vg then return end
    initialized = false
    M.Stop()
    print("[CreditsRenderer] Resources cleaned up")
end

return M