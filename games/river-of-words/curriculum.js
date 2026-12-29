'use strict'

const RIVER_STORIES =
  '\n守株待兔|农人捡到一只撞树的兔子，天天守着树等，田里长满了草。|小宁偶然猜对一道题，以后只想靠猜。|小宁拿错了书，就把书换回来。|偶然遇到的好事，不能当成每次都管用的办法。\n画蛇添足|一个人最先画好蛇，又添上脚，结果别人先拿走了奖品。|画完晴天又添大雨，画面和题意不符。|在地图上标出北方，大家能认路了。|多余的一笔反而破坏了原来的意思。\n亡羊补牢|羊从破洞里跑了。主人补好羊圈，后来再没有丢羊。|作业本掉过一次，我就缝好了破书包。|我丢了铅笔，却一直怪桌子小。|出了问题及时补救，还来得及。\n刻舟求剑|剑掉进江里，有人在船边刻下记号。船靠岸后，他才从记号下去找剑。|船已经开远，他还指着船边说钥匙就在下面。|我在固定的树旁做记号，找回埋好的罐子。|船在走，江底的剑却没跟着走。\n揠苗助长|农人急着让禾苗长高，把苗一棵棵往上提。第二天，苗枯了。|急着让花开，就用手把花苞掰开。|天旱了，农人及时给苗浇水。|成长需要时间，强拉硬拽会伤了根。\n井底之蛙|井里的青蛙以为天只有井口那么大，听说大海辽阔，吃了一惊。|只见过一条小河，就说所有河都能一步跨过。|看了几本图册，又想去海边看潮水。|见到的只是一小部分，结论却下得太早。\n掩耳盗铃|有人想偷铃铛，怕别人听到响声，就捂住自己的耳朵。|我闭上眼，就以为别人也看不见我。|我轻轻关上门，让午睡的人休息。|自己听不到，别人仍然听得到。\n买椟还珠|商人给珍珠配了精美的木盒。买家留下盒子，把珍珠还给了他。|借书只挑封面漂亮的，连书名也不看。|读完一本书，再给它设计封面。|好看的包装吸引了目光，真正宝贵的东西反倒被忽略了。\n滥竽充数|不会吹竽的人混在乐队里装样子。等到要一个个独奏，他就逃走了。|合唱时只张嘴，轮到独唱便躲开了。|唱错一句，排练后请老师再教一遍。|混在人群中装会，到了独自上场就露出了破绽。\n自相矛盾|商人说自己的盾什么也刺不穿，又说自己的矛什么都能刺穿。|告示写着“全日开放”，下面又写“每日午间闭馆”。|公告说今天休息，明天开门。|两句话放在一起，没法同时成立。\n叶公好龙|叶公家里到处画着龙。真龙来看他，他却吓得跑了。|总说爱种菜，一见泥土就躲开，连试都不想试。|爱画鸟，也常去林子里观察。|嘴上说的喜欢，和实际做的事相差很远。\n熟能生巧|卖油翁把油从铜钱的小孔里倒进葫芦，钱上没沾一滴油。|天天练习运笔，后来一笔就能画出圆润的弧线。|第一次投球碰巧进了。|本领看起来神奇，背后是长久的练习。\n'
    .trim()
    .split('\n')
    .map((s) => s.split('|'))

const COURSE = (() => {
  const path = [],
    books = [],
    lookup = new Map(),
    limits = [8, 16, 24, 32, 41, 50]
  const poems = [
    [43, 4],
    [25, 10],
    [19, 20],
    [63, 1],
    [41],
    [17, 18],
    [40],
    [38],
    [73],
    [5, 6],
    [50],
    [9],
    [23, 35],
    [39, 26],
    [14],
    [33, 7],
    [29],
    [8, 11],
    [45],
    [66],
    [30, 31],
    [22],
    [68],
    [12],
    [55, 65],
    [15],
    [47],
    [49, 64],
    [3, 44],
    [34],
    [36],
    [2],
    [72],
    [32, 57],
    [27],
    [52, 54],
    [62],
    [13, 21],
    [42, 61, 69],
    [48],
    [58],
    [46],
    [71],
    [16, 51],
    [24, 37],
    [70],
    [53, 56],
    [28],
    [59, 60],
    [67, 74, 75],
  ]
  const tales = [21, 1, 23, 40, 37, 26, 34, 48, 16, 43, 33, 28, 38, 42, 45, 50]
  const legends = [2, 3, 6, 22, 5, 8, 11, 20, 27, 31, 41, 49]
  let extra = 0
  for (let v = 1; v <= 50; v++) {
    const i = v - 1,
      grade = limits.findIndex((x) => x >= v) + 1
    const book = {
      v,
      grade,
      lo: path.length,
      list: [],
      side: [],
    }
    books.push(book)
    const add = (k, id) => {
      const item = {
        key: k + id,
        k,
        id,
        v,
        at: path.length,
        row: book.list.length,
      }
      path.push(item)
      book.list.push(item)
      lookup.set(item.key, item)
    }
    const side = (k, id, row) => {
      const item = {
        key: k + id,
        k,
        id,
        v,
        side: !0,
        row,
        at: book.lo + row,
      }
      book.side.push(item)
      lookup.set(item.key, item)
    }
    const river = (n) => {
      v <= 6 && add('r', 7 * i + n)
    }
    const read = (n) => {
      v <= 3 && add('l', 17 * i + n)
    }
    const panel = (n) => add('p', 10 * i + n)
    const poem = (n) => {
      poems[i][n] && add('v', poems[i][n] - 1)
    }
    const more = () => {
      if (v < 9) {
        return
      }
      const ceiling = v <= 24 ? Math.floor((52 * (v - 8)) / 16) : 52 + Math.floor((151 * (v - 24)) / 26)
      extra < ceiling && add('e', extra++)
    }
    river(0)
    river(1)
    v > 6 && panel(0)
    add('z', i)
    read(1)
    river(2)
    v <= 6 && panel(0)
    read(2)
    read(3)
    river(3)
    more()
    panel(1)
    read(4)
    read(5)
    add('s', i)
    river(4)
    panel(2)
    read(6)
    read(7)
    more()
    poem(1)
    panel(3)
    read(8)
    read(9)
    river(5)
    more()
    add('q', i)
    panel(4)
    read(10)
    read(11)
    more()
    panel(5)
    river(6)
    poem(0)
    read(12)
    read(13)
    more()
    panel(6)
    read(14)
    read(15)
    panel(7)
    poem(2)
    more()
    read(16)
    read(17)
    panel(8)
    add('l', v + 51)
    panel(9)
    add('w', i)
    book.hi = path.length
    tales.includes(v) && side('t', tales.indexOf(v), 1)
    legends.includes(v) && side('i', legends.indexOf(v), tales.includes(v) ? 6 : 1)
    side('g', v, Math.floor(0.59 * book.list.length))
    1 === v && side('b', 0, 6)
    v <= 48 && side('a', i, book.list.length - 3)
  }
  return {
    path,
    books,
    lookup,
    limits,
  }
})()

function roadLabel(n) {
  const { k, id } = n
  const names = {
    r: ['舟', '行舟', 'Sail'],
    p: ['字', '五字开画', 'Five characters'],
    z: ['印', '转印组词', 'Word seal'],
    l: ['听', id > 51 ? '卷末听读' : '听句补字', 'Listen & fill'],
    v: ['诗', '古诗拼句', 'Poetry'],
    s: ['句', '连词成句', 'Make a sentence'],
    q: ['读', '读文找依据', 'Find evidence'],
    w: ['笔', '我来说写', 'Speak & write'],
    e: ['词', '词中认字', 'Word clues'],
    a: ['语', '成语拾贝', 'Sayings'],
    t: ['记', '故事', 'Story'],
    i: ['典', '典故', 'Fable'],
    g: ['画', '看图寻物', 'Picture hunt'],
    b: ['描', '描红', 'Tracing'],
  }
  const [glyph, zh, eng] = names[k]
  let name = T(zh, eng)
  't' === k && (name = JOURNAL[id].title[en() ? 1 : 0])
  'g' === k && (name = T('画里有字', 'Picture hunt'))
  'b' === k && (name = T('写个山字', 'Trace 山'))
  'i' === k && (name = RIVER_STORIES[id][0])
  'v' === k && (name = POEM_BANK[id][0].split('·')[0])
  'p' === k && (name = LEAVES.text.slice(5 * id, 5 * id + 5))
  'e' === k &&
    (name = EXTRA_WORDS.slice(5 * id, 5 * id + 5)
      .map((a) => a[0])
      .join(''))
  if ('r' === k) {
    const task = BOOK[Math.floor(id / 7)].steps[id % 7]
    const word = 'chain' === task.kind ? T('词语接龙', 'Word chain') : task.ans.join('')
    name = word.length > 7 ? word.slice(0, 6) + '…' : word
  }
  return {
    glyph,
    kind: T(zh, eng),
    name,
  }
}
