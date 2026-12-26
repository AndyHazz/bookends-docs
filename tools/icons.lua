-- The Icons library's own lists, as the web builder's picker reads them.
-- Run again for a new Bookends: luajit tools/icons.lua <plugin dir> > docs/assets/icons.json
package.path = arg[1] .. "/?.lua;" .. package.path
local dummy; dummy = setmetatable({}, { __index = function() return dummy end, __call = function() return dummy end })
package.loaded["bookends_i18n"] = { gettext = function(t) return t end }
package.loaded["ffi/util"] = { template = function(t) return t end }
for _, n in ipairs{ "ffi/blitbuffer", "ui/widget/container/centercontainer", "datastorage", "device", "ui/widget/container/framecontainer", "ui/geometry", "menu.library_modal", "ui/widget/notification", "ui/size", "ui/uimanager", "ui/widget/verticalgroup", "ui/widget/verticalspan" } do package.loaded[n] = dummy end
package.loaded["libs/libkoreader-lfs"] = { attributes = function() end }
local Lib, Cat = require("menu.icons_library"), require("menu.icons_catalogue")
local function q(s) return '"' .. s:gsub('[%c"\\]', function(c) return ("\\u%04x"):format(c:byte()) end) .. '"' end
local out = {}
local function group(key, label)
    local items = {}
    for _, c in ipairs(Lib._itemList(key)) do
        items[#items + 1] = c.insert_value and c.insert_value ~= c.glyph and ("[%s,%s,%s]"):format(q(c.glyph), q(c.label), q(c.insert_value)) or ("[%s,%s]"):format(q(c.glyph), q(c.label))
    end
    out[#out + 1] = ('{"key":%s,"label":%s,"items":[\n%s\n]}'):format(q(key), q(label), table.concat(items, ",\n"))
end
for _, c in ipairs(Cat.CHIPS) do if c.key ~= "svg" then group(c.key, c.label) end end
print('{"groups":[' .. table.concat(out, ",\n") .. "]}")
