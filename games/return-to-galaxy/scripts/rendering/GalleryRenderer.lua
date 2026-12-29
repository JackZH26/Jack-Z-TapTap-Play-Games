-- ========================================
-- GalleryRenderer.lua
-- 画廊关卡渲染模块（Stage 12 专用）
-- 深色博物馆风格：墙壁、金色画框、聚光灯、透视地板、铭牌
-- ========================================

local M = {}

-- 外部依赖（初始化时注入，与 BackgroundRenderer 相同模式）
local TILE_SIZE = 32
local SCREEN_WIDTH = 1280
local SCREEN_HEIGHT = 720
local getCameraX = nil
local getCameraY = nil
local getBgTime = nil
local getLevelWidth = nil
local getLevelHeight = nil

-- 画廊常量
local FRAME_WIDTH = 320        -- 画框宽度（16:9，放大）
local FRAME_HEIGHT = 180       -- 画框高度（放大）
local FRAME_SPACING = 140      -- 画框间距
local MARGIN_LEFT = 320        -- 左侧留白
local TOTAL_FRAMES = 78        -- 画框总数（1张原图 + 77张Animus立绘）
local FRAME_BORDER = 14        -- 画框总边框宽度
local MAT_BORDER = 10          -- 衬垫宽度

-- 画廊状态
local paintingImageHandle = 0  -- 第1帧：原始画作图片句柄
local animusImageHandles = {}  -- 第2~78帧：Animus 立绘图片句柄
local frameConfigs = {}        -- 预计算的画框位置
local galleryFont = -1         -- 铭牌字体
local initialized = false

-- ========================================
-- 初始化
-- ========================================
function M.Init(params)
    TILE_SIZE = params.TILE_SIZE or 32
    SCREEN_WIDTH = params.SCREEN_WIDTH or 1280
    SCREEN_HEIGHT = params.SCREEN_HEIGHT or 720
    getCameraX = params.getCameraX
    getCameraY = params.getCameraY
    getBgTime = params.getBgTime
    getLevelWidth = params.getLevelWidth
    getLevelHeight = params.getLevelHeight
end

-- ========================================
-- 画廊元素初始化（进入画廊关卡时调用）
-- ========================================
function M.InitGalleryElements(vg)
    if not vg then return end

    -- 加载第1帧原始画作（保留）
    paintingImageHandle = nvgCreateImage(vg, "image/gallery_painting.jpg", 0)
    if paintingImageHandle == 0 then
        print("[GalleryRenderer] WARNING: Failed to load gallery_painting.jpg")
    else
        print("[GalleryRenderer] Painting image loaded successfully")
    end

    -- 加载77张 Animus 立绘（第2~78帧）
    animusImageHandles = {}
    for i = 1, 77 do
        local path = string.format("image/Animus_%03d.png", i)
        local handle = nvgCreateImage(vg, path, 0)
        if handle == 0 then
            print(string.format("[GalleryRenderer] WARNING: Failed to load %s", path))
        end
        animusImageHandles[i] = handle
    end
    print(string.format("[GalleryRenderer] Loaded %d Animus images", #animusImageHandles))

    -- 创建铭牌字体
    galleryFont = nvgCreateFont(vg, "gallery_sans", "Fonts/MiSans-Regular.ttf")

    -- 预计算 78 个画框的世界坐标
    -- 画框悬挂在行 5-13 区域（下移），垂直居中
    local frameZoneTop = 4 * TILE_SIZE   -- 行5顶部 = 128px
    local frameZoneBottom = 13 * TILE_SIZE -- 行13底部 = 416px
    local frameZoneHeight = frameZoneBottom - frameZoneTop  -- 288px
    local frameY = frameZoneTop + (frameZoneHeight - FRAME_HEIGHT) / 2  -- 垂直居中

    frameConfigs = {}
    for i = 1, TOTAL_FRAMES do
        local frameX = MARGIN_LEFT + (i - 1) * (FRAME_WIDTH + FRAME_SPACING)
        table.insert(frameConfigs, {
            x = frameX,
            y = frameY,
            width = FRAME_WIDTH,
            height = FRAME_HEIGHT,
            index = i,
        })
    end

    initialized = true
    print(string.format("[GalleryRenderer] Initialized: %d frames, spacing=%d, margin=%d",
        TOTAL_FRAMES, FRAME_SPACING, MARGIN_LEFT))
end

-- ========================================
-- 资源清理（离开画廊关卡时调用）
-- ========================================
function M.CleanupImages(vg)
    if paintingImageHandle > 0 and vg then
        nvgDeleteImage(vg, paintingImageHandle)
        paintingImageHandle = 0
    end
    -- 清理所有 Animus 图片句柄
    if vg then
        for i = 1, #animusImageHandles do
            if animusImageHandles[i] and animusImageHandles[i] > 0 then
                nvgDeleteImage(vg, animusImageHandles[i])
            end
        end
    end
    animusImageHandles = {}
    frameConfigs = {}
    initialized = false
    print("[GalleryRenderer] Resources cleaned up")
end

-- ========================================
-- 主渲染入口
-- ========================================
function M.DrawGallery(vg)
    if not initialized or not vg then return end

    local camX = getCameraX and getCameraX() or 0
    local camY = getCameraY and getCameraY() or 0
    local bgTime = getBgTime and getBgTime() or 0
    local levelW = getLevelWidth and getLevelWidth() or 600
    local levelH = getLevelHeight and getLevelHeight() or 22

    local levelPixelW = levelW * TILE_SIZE
    local levelPixelH = levelH * TILE_SIZE

    -- 1. 画廊墙壁
    DrawGalleryWalls(vg, camX, camY, levelPixelW, levelPixelH)

    -- 2. 透视地板
    DrawPerspectiveFloor(vg, camX, camY, levelPixelW, levelPixelH)

    -- 3. 画框（含聚光灯、投影、铭牌）
    DrawGalleryFrames(vg, camX, camY, bgTime)
end

-- ========================================
-- 画廊墙壁
-- ========================================
function DrawGalleryWalls(vg, camX, camY, levelPixelW, levelPixelH)
    -- 可见区域
    local visLeft = camX
    local visRight = camX + SCREEN_WIDTH
    local visTop = camY
    local visBottom = camY + SCREEN_HEIGHT

    -- 墙壁区域：行 3~18（去掉顶部边界2行和底部边界2行+地面2行）
    local wallTop = 2 * TILE_SIZE - camY     -- 行3顶部
    local wallBottom = 18 * TILE_SIZE - camY  -- 行18底部（地面之前）

    -- 深色墙壁底色
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, wallTop, levelPixelW, wallBottom - wallTop)
    nvgFillColor(vg, nvgRGB(30, 25, 35))
    nvgFill(vg)

    -- 上墙面（行 3-4）：稍微浅一点
    local upperWallBottom = 4 * TILE_SIZE - camY
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, wallTop, levelPixelW, upperWallBottom - wallTop)
    nvgFillColor(vg, nvgRGB(35, 30, 40))
    nvgFill(vg)

    -- 天花板线脚（金色装饰线，行2-3交界）
    local crownY = wallTop
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, crownY - 2, levelPixelW, 6)
    nvgFillColor(vg, nvgRGB(160, 130, 60))
    nvgFill(vg)
    -- 线脚高光
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, crownY - 2, levelPixelW, 2)
    nvgFillColor(vg, nvgRGB(200, 170, 80))
    nvgFill(vg)
    -- 线脚阴影
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, crownY + 4, levelPixelW, 3)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 60))
    nvgFill(vg)

    -- 下墙面墙裙（行 12-16）：深木色
    local wainscotTop = 11 * TILE_SIZE - camY
    local wainscotBottom = 16 * TILE_SIZE - camY
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, wainscotTop, levelPixelW, wainscotBottom - wainscotTop)
    nvgFillColor(vg, nvgRGB(25, 20, 28))
    nvgFill(vg)

    -- 墙裙顶部装饰线（金色细线）
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, wainscotTop - 1, levelPixelW, 3)
    nvgFillColor(vg, nvgRGB(140, 110, 50))
    nvgFill(vg)

    -- 踢脚线（行 16-17 交界）
    local baseboardY = 16 * TILE_SIZE - camY
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, baseboardY - 1, levelPixelW, 5)
    nvgFillColor(vg, nvgRGB(50, 40, 45))
    nvgFill(vg)

    -- 天花板（行 1-2）：深色顶部边界
    local ceilBottom = 2 * TILE_SIZE - camY
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, 0 - camY, levelPixelW, ceilBottom - (0 - camY))
    nvgFillColor(vg, nvgRGB(15, 12, 18))
    nvgFill(vg)

    -- 底部边界（行 21-22）：深色底部
    local bottomTop = 20 * TILE_SIZE - camY
    local bottomEnd = 22 * TILE_SIZE - camY
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, bottomTop, levelPixelW, bottomEnd - bottomTop)
    nvgFillColor(vg, nvgRGB(15, 12, 18))
    nvgFill(vg)

    -- 左墙装饰柱（列 1-2）
    local leftWallRight = 2 * TILE_SIZE - camX
    if leftWallRight > 0 then
        nvgBeginPath(vg)
        nvgRect(vg, 0 - camX, wallTop, leftWallRight - (0 - camX), wallBottom - wallTop)
        nvgFillColor(vg, nvgRGB(20, 16, 22))
        nvgFill(vg)
        -- 左墙金色竖线
        nvgBeginPath(vg)
        nvgRect(vg, leftWallRight - 3, wallTop, 4, wallBottom - wallTop)
        nvgFillColor(vg, nvgRGB(140, 110, 50))
        nvgFill(vg)
    end

    -- 右墙装饰柱（列 width-1 到 width）
    local levelW = getLevelWidth and getLevelWidth() or 60
    local rightWallLeft = (levelW - 2) * TILE_SIZE - camX
    local rightWallRight = levelW * TILE_SIZE - camX
    if rightWallLeft < SCREEN_WIDTH then
        nvgBeginPath(vg)
        nvgRect(vg, rightWallLeft, wallTop, rightWallRight - rightWallLeft, wallBottom - wallTop)
        nvgFillColor(vg, nvgRGB(20, 16, 22))
        nvgFill(vg)
        -- 右墙金色竖线
        nvgBeginPath(vg)
        nvgRect(vg, rightWallLeft, wallTop, 4, wallBottom - wallTop)
        nvgFillColor(vg, nvgRGB(140, 110, 50))
        nvgFill(vg)
    end
end

-- ========================================
-- 透视地板（棋盘格大理石）
-- ========================================
function DrawPerspectiveFloor(vg, camX, camY, levelPixelW, levelPixelH)
    -- 地板区域：行 17-18（行 19-20 是实心碰撞瓦片，被地板覆盖）
    local floorTop = 16 * TILE_SIZE - camY
    local floorBottom = 20 * TILE_SIZE - camY  -- 覆盖到碰撞瓦片区域
    local floorHeight = floorBottom - floorTop

    -- 整体地板渐变（从上到下由浅到深，模拟纵深感）
    local topPaint = nvgLinearGradient(vg, 0, floorTop, 0, floorBottom,
        nvgRGB(55, 48, 58), nvgRGB(30, 25, 32))
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, floorTop, levelPixelW, floorHeight)
    nvgFillPaint(vg, topPaint)
    nvgFill(vg)

    -- 棋盘格花纹
    local tileW = 40  -- 棋盘格宽度
    local tileH = 20  -- 棋盘格高度（透视压缩）
    local startX = math.floor(camX / tileW) * tileW
    local endX = startX + SCREEN_WIDTH + tileW * 2

    for gx = startX, endX, tileW do
        for row = 0, math.ceil(floorHeight / tileH) do
            local gy = floorTop + row * tileH
            if gy < floorBottom then
                local col = math.floor(gx / tileW)
                local isLight = (col + row) % 2 == 0
                -- 透视：越远（靠上）越亮，越近（靠下）越暗
                local depthFactor = row / math.max(1, math.ceil(floorHeight / tileH))
                local baseBright = isLight and 60 or 40
                local bright = baseBright - math.floor(depthFactor * 15)

                nvgBeginPath(vg)
                local drawH = math.min(tileH, floorBottom - gy)
                nvgRect(vg, gx - camX, gy, tileW, drawH)
                nvgFillColor(vg, nvgRGBA(bright + 5, bright, bright + 8, 180))
                nvgFill(vg)
            end
        end
    end

    -- 地板前沿高光线（制造立体感）
    nvgBeginPath(vg)
    nvgRect(vg, 0 - camX, floorTop, levelPixelW, 2)
    nvgFillColor(vg, nvgRGBA(100, 90, 80, 100))
    nvgFill(vg)

    -- 透视引导线（纵向淡线，增强纵深）
    local lineSpacing = 120
    local lineStartX = math.floor(camX / lineSpacing) * lineSpacing
    for lx = lineStartX, lineStartX + SCREEN_WIDTH + lineSpacing, lineSpacing do
        nvgBeginPath(vg)
        nvgRect(vg, lx - camX, floorTop, 1, floorHeight)
        nvgFillColor(vg, nvgRGBA(80, 70, 75, 40))
        nvgFill(vg)
    end
end

-- ========================================
-- 画框渲染（含聚光灯、投影、铭牌）
-- ========================================
function DrawGalleryFrames(vg, camX, camY, bgTime)

    -- 视口裁剪：只渲染可见范围内的画框
    local visLeft = camX - FRAME_WIDTH - FRAME_BORDER * 2
    local visRight = camX + SCREEN_WIDTH + FRAME_WIDTH + FRAME_BORDER * 2

    for _, frame in ipairs(frameConfigs) do
        local fx = frame.x
        local fw = frame.width

        -- 快速裁剪
        if fx + fw >= visLeft and fx <= visRight then
            DrawSingleFrame(vg, frame, camX, camY, bgTime)
        end
    end
end

-- ========================================
-- 单个画框渲染
-- ========================================
function DrawSingleFrame(vg, frame, camX, camY, bgTime)
    local fx = frame.x - camX
    local fy = frame.y - camY
    local fw = frame.width
    local fh = frame.height
    local idx = frame.index

    -- 画框总区域（包含边框和衬垫）
    local totalX = fx - FRAME_BORDER - MAT_BORDER
    local totalY = fy - FRAME_BORDER - MAT_BORDER
    local totalW = fw + (FRAME_BORDER + MAT_BORDER) * 2
    local totalH = fh + (FRAME_BORDER + MAT_BORDER) * 2

    -- ---- 1. 聚光灯 ----
    local spotCX = fx + fw / 2
    local spotCY = fy - 60  -- 光源在画框上方
    local spotRadius = fw * 0.8
    -- 微弱脉动
    local pulse = 0.9 + 0.1 * math.sin(bgTime * 0.8 + idx * 0.5)

    local innerColor = nvgRGBA(255, 240, 200, math.floor(35 * pulse))
    local outerColor = nvgRGBA(255, 240, 200, 0)
    local spotPaint = nvgRadialGradient(vg, spotCX, spotCY, 10, spotRadius, innerColor, outerColor)
    nvgBeginPath(vg)
    nvgRect(vg, totalX - 40, fy - 80, totalW + 80, totalH + 100)
    nvgFillPaint(vg, spotPaint)
    nvgFill(vg)

    -- ---- 2. 投影 ----
    nvgBeginPath(vg)
    nvgRect(vg, totalX + 4, totalY + 5, totalW, totalH)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 70))
    nvgFill(vg)

    -- ---- 3. 多层金色画框 ----
    -- 外框（最深金色）
    nvgBeginPath(vg)
    nvgRect(vg, totalX, totalY, totalW, totalH)
    nvgFillColor(vg, nvgRGB(100, 75, 25))
    nvgFill(vg)

    -- 第二层（亮金色高光）
    nvgBeginPath(vg)
    nvgRect(vg, totalX + 3, totalY + 3, totalW - 6, totalH - 6)
    nvgFillColor(vg, nvgRGB(200, 170, 70))
    nvgFill(vg)

    -- 第三层（中间金色）
    nvgBeginPath(vg)
    nvgRect(vg, totalX + 6, totalY + 6, totalW - 12, totalH - 12)
    nvgFillColor(vg, nvgRGB(160, 130, 45))
    nvgFill(vg)

    -- 第四层（内嵌暗金/倒角阴影）
    nvgBeginPath(vg)
    nvgRect(vg, totalX + 9, totalY + 9, totalW - 18, totalH - 18)
    nvgFillColor(vg, nvgRGB(80, 60, 20))
    nvgFill(vg)

    -- ---- 4. 白色衬垫（mat） ----
    nvgBeginPath(vg)
    nvgRect(vg, fx - MAT_BORDER, fy - MAT_BORDER, fw + MAT_BORDER * 2, fh + MAT_BORDER * 2)
    nvgFillColor(vg, nvgRGB(235, 230, 220))
    nvgFill(vg)

    -- 衬垫内侧细阴影
    nvgBeginPath(vg)
    nvgRect(vg, fx - 1, fy - 1, fw + 2, fh + 2)
    nvgFillColor(vg, nvgRGBA(0, 0, 0, 30))
    nvgFill(vg)

    -- ---- 5. 图片 ----
    -- 第1帧用原始画作，第2~78帧用 Animus_001~077
    local imgHandle = nil
    if idx == 1 then
        imgHandle = paintingImageHandle
    else
        imgHandle = animusImageHandles[idx - 1]
    end

    if imgHandle and imgHandle > 0 then
        local imgPaint = nvgImagePattern(vg, fx, fy, fw, fh, 0, imgHandle, 1.0)
        nvgBeginPath(vg)
        nvgRect(vg, fx, fy, fw, fh)
        nvgFillPaint(vg, imgPaint)
        nvgFill(vg)
    end

    -- ---- 6. 铭牌 ----
    local plaqueW = 70
    local plaqueH = 20
    local plaqueX = fx + (fw - plaqueW) / 2
    local plaqueY = totalY + totalH + 10

    -- 铜牌背景
    nvgBeginPath(vg)
    nvgRoundedRect(vg, plaqueX, plaqueY, plaqueW, plaqueH, 3)
    nvgFillColor(vg, nvgRGB(160, 130, 60))
    nvgFill(vg)
    -- 铜牌高光
    nvgBeginPath(vg)
    nvgRoundedRect(vg, plaqueX, plaqueY, plaqueW, plaqueH / 2, 3)
    nvgFillColor(vg, nvgRGBA(200, 170, 80, 80))
    nvgFill(vg)
    -- 铭牌文字
    if galleryFont >= 0 then
        nvgFontFace(vg, "gallery_sans")
        nvgFontSize(vg, 11)
        nvgTextAlign(vg, NVG_ALIGN_CENTER + NVG_ALIGN_MIDDLE)
        nvgFillColor(vg, nvgRGB(40, 30, 15))
        nvgText(vg, plaqueX + plaqueW / 2, plaqueY + plaqueH / 2, string.format("No. %02d", idx))
    end

    -- ---- 7. 顶部射灯装饰 ----
    local lampW = 30
    local lampH = 8
    local lampX = fx + (fw - lampW) / 2
    local lampY = totalY - 14

    nvgBeginPath(vg)
    nvgRoundedRect(vg, lampX, lampY, lampW, lampH, 3)
    nvgFillColor(vg, nvgRGB(60, 55, 50))
    nvgFill(vg)
    -- 灯泡
    nvgBeginPath(vg)
    nvgCircle(vg, lampX + lampW / 2, lampY + lampH + 3, 4)
    nvgFillColor(vg, nvgRGBA(255, 230, 180, math.floor(180 * pulse)))
    nvgFill(vg)
end

return M
