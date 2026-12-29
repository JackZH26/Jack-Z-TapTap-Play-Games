GameKeys, GamePressed, GameMouse, GameTime = {}, {}, {x=-100,y=-100,down=false}, 0
KEY_LEFT=37; KEY_UP=38; KEY_RIGHT=39; KEY_DOWN=40; KEY_SPACE=32
KEY_ESCAPE=27; KEY_ENTER=13; KEY_A=65; KEY_D=68; KEY_W=87; KEY_S=83
KEY_J=74; KEY_Z=90; KEY_K=75; KEY_X=88; KEY_L=76; KEY_B=66; KEY_Y=89; KEY_R=82
MOUSEB_LEFT=1; MOUSEB_RIGHT=2; SOUND_MUSIC='Music'; SOUND_EFFECT='Effect'
NVG_ALIGN_LEFT=1; NVG_ALIGN_CENTER=2; NVG_ALIGN_RIGHT=4; NVG_ALIGN_TOP=8
NVG_ALIGN_MIDDLE=16; NVG_ALIGN_BOTTOM=32; NVG_ALIGN_BASELINE=64
NVG_CW=1; NVG_CCW=2; NVG_ROUND=1; NVG_BUTT=0; NVG_SQUARE=2
math.atan2=math.atan; math.pow=function(a,b) return a^b end; unpack=table.unpack
-- Colors are computed in Lua to avoid a host callback for every fill/stroke.
local colorCache,colorCount={},0
function nvgRGBA(r,g,b,a)
    local function byte(v) return math.max(0,math.min(255,math.floor(v+.5))) end
    local key=(byte(r)<<24)|(byte(g)<<16)|(byte(b)<<8)|byte(a or 255)
    local value=colorCache[key]
    if not value then
        value=string.format('#%08x',key)
        if colorCount>8192 then colorCache={};colorCount=0 end
        colorCache[key]=value;colorCount=colorCount+1
    end
    return value
end
function nvgRGB(r,g,b) return nvgRGBA(r,g,b,255) end
local random=math.random
math.random=function(a,b) if b then return random(math.floor(a),math.floor(b)) elseif a then return random(math.max(1,math.floor(a))) else return random() end end
os.clock=function() return GameTime end
function Variant(v) return {GetFloat=function() return v end,GetInt=function() return v end,GetString=function() return tostring(v) end,GetBool=function() return not not v end} end
function Vector2(x,y) return {x=x or 0,y=y or 0} end
function Vector3(x,y,z) return {x=x or 0,y=y or 0,z=z or 0} end
function Color(r,g,b,a) return {r=r,g=g,b=b,a=a or 1} end
function GetPlatform() return 'Web' end
function SampleStart() end
function Random(a,b) if b then return a+random()*(b-a) else return random()*(a or 1) end end
function Clamp(v,a,b) return math.min(b,math.max(a,v)) end
input={numTouches=0, mouseVisible=true}
function input:GetKeyDown(key) return GameKeys[key] or false end
function input:GetKeyPress(key) return GamePressed[key] or false end
function input:GetMousePosition() return GameMouse end
function input:GetMouseButtonDown(button) return button==1 and GameMouse.down end
function input:GetNumJoysticks() return 0 end
graphics={GetWidth=function() return GameViewWidth or 1280 end,GetHeight=function() return 720 end}
function GetGraphics() return graphics end
time={GetElapsedTime=function() return GameTime end}
engine={Exit=function() gamePause() end}
renderer={SetViewport=function() end}
Viewport={new=function() return {} end}
local audioId=0
local function node()
    local n={sources={}}
    function n:CreateChild() return node() end
    function n:CreateComponent(kind)
        if kind=='SoundSource' then
            audioId=audioId+1
            local id=audioId
            local s={gain=1,soundType='Effect'}
            function s:Play(sound) gameSound(id,sound.path,sound.looped or false,self.gain or 1) end
            function s:Stop() gameStopSound(id) end
            table.insert(self.sources,s); return s
        end
        return {SetOrthoSize=function() end}
    end
    function n:Remove() for _,s in ipairs(self.sources) do s:Stop() end end
    return n
end
Scene=node
cache={GetResource=function(self,kind,path) if kind=='Sound' and path~='audio/newbackground-atart.ogg' then return {path=path,looped=false,frequency=22050} end return nil end}
local events={}
function SubscribeToEvent(a,b,c)
    local name,handler=a,b
    if c then name,handler=b,c end
    events[name]=events[name] or {}; table.insert(events[name],handler)
end
function GameEmit(name,data) for _,f in ipairs(events[name] or {}) do if type(f)=='string' then _G[f](name,data) else f(name,data) end end end
function UnsubscribeFromEvent() end
GameHUD={Initialize=function() end,Shutdown=function() end,Create=function() return {} end}
VirtualControls={Initialize=function() end}
package.preload['LuaScripts/Utilities/Sample']=function() return {} end
package.preload['urhox-libs.UI.GameHUD']=function() return GameHUD end
package.preload['urhox-libs.UI.VirtualControls']=function() return VirtualControls end
LocalRecord=0
function GameSetRecord(best) LocalRecord=best end
function nvgCreate() return 1 end
function nvgDelete() end
function nvgCreateFont() return 1 end
function nvgFontFace() end
function nvgImageSize(vg,id) return gameImageWidth(id),gameImageHeight(id) end
function nvgDeleteImage() end
function nvgTextBoxBounds(vg,x,y,w,text)
    local height=gameTextHeight(w,text)
    return {[0]=x,[1]=y,[2]=x+w,[3]=y+height}
end