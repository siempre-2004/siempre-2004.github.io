'use strict';

window.PortfolioFoxTrail = [
  {
    slug: 'echoes-of-silence',
    name: { zh: 'Echoes of Silence', en: 'Echoes of Silence' },
    arrival: {
      zh: '嘘，灯底下躺着一封信。',
      en: 'Psst. There’s a letter in that pool of light.'
    },
    clues: {
      zh: ['切换两张走廊图，看看你第一眼会看哪里。', '读信时留意那对数字，待会儿找抽屉用得上。'],
      en: ['Switch between the two hallway pictures and see where your eye goes first.', 'Keep those two numbers from the letter handy when you look for the drawer.']
    },
    next: {
      zh: '信里藏着一段回忆，隔壁那段藏在套娃里。',
      en: 'One memory tucked into a letter. Shall we find the one tucked into a nesting doll?'
    }
  },
  {
    slug: 'limbo',
    name: { zh: 'Limbo · 边缘世界', en: 'Limbo' },
    arrival: {
      zh: '我看见一个发光的小家伙了，是套娃！',
      en: 'See that little glow? It’s a nesting doll!'
    },
    clues: {
      zh: ['数数出口的空位，正好能放下四个套娃。', '走到喷泉边，竖起耳朵也能认路。'],
      en: ['Count the spaces at the exit. There’s one for each of the four dolls.', 'Listen by the fountain for another clue to the way.']
    },
    next: {
      zh: '把套娃送到门口，我们去看看谁在屋里甩钓竿。',
      en: 'Once the dolls are back at the door, let’s see who’s fishing indoors.'
    }
  },
  {
    slug: 'arcade',
    name: { zh: '双重身份的信使', en: 'The Dual-Hatted Courtier' },
    arrival: {
      zh: '咦，这根钓竿居然连着屏幕里的信使。',
      en: 'Oh! That fishing rod is hooked up to the courier on screen.'
    },
    clues: {
      zh: ['看试玩录像里拉钓竿的那只手，再看信使什么时候动。', '收对颜色时，留意桌上亮起来的那盏小灯。'],
      en: ['Watch the hand on the rod, then the moment the courier moves.', 'Keep an eye on the little light on the table when a player picks the right colour.']
    },
    next: {
      zh: '信使刚躲过守卫，去看看草原上的羊怎么躲狼？',
      en: 'The courier slips past guards. Shall we see how a sheep gets away from a wolf?'
    }
  },
  {
    slug: 'ai-prairie',
    name: { zh: 'AI Prairie · 狼羊生态', en: 'AI Prairie' },
    arrival: {
      zh: '跟上那只正在找草吃的羊，我们悄悄看。',
      en: 'Let’s pad along behind that sheep looking for grass.'
    },
    clues: {
      zh: ['狼一靠近，留意那只羊什么时候把目标从吃草换成逃跑。', '调试图里那条折线，就是它打算走的路。'],
      en: ['Watch for the moment the sheep gives up on lunch and runs from the wolf.', 'The bent line in the debug view shows the route it plans to take.']
    },
    next: {
      zh: '刚才是羊在格子里跑，下一站轮到镜头赶路。',
      en: 'We followed a sheep across this grid. On the next one, we’ll follow the camera.'
    }
  },
  {
    slug: 'skytiles',
    name: { zh: 'SkyTiles', en: 'SkyTiles' },
    arrival: {
      zh: '我守着画框边缘，你看哪一排瓦片先露头。',
      en: 'I’ll keep watch at the edge of the frame. Which row of tiles peeks in first?'
    },
    clues: {
      zh: ['对照按 C 前后的两张图，找找镜头能看到的范围。', '就算换了张地图，相机也得再按一次 C 才会解锁。'],
      en: ['Compare the pictures before and after pressing C to find the camera’s viewing limits.', 'Once the camera is locked, even changing maps won’t release it until you press C again.']
    },
    next: {
      zh: '把镜头放下，去桌上那张手绘地图找个港口吧。',
      en: 'Let’s leave the camera here and find a harbour on the hand-drawn map.'
    }
  },
  {
    slug: 'four-kingdoms',
    name: { zh: '四国桌游', en: 'Four Kingdoms' },
    arrival: {
      zh: '找到港口了，借这条近路得先有个盟友。',
      en: 'Found the harbour! We’ll need an ally to borrow that shortcut.'
    },
    clues: {
      zh: ['顺着盟友的港口走，看这条近路会把谁送到你家门口。', '看第二轮改动，结盟得等到第五回合。'],
      en: ['Trace the harbour route and see who could take that same shortcut to your doorstep.', 'In the second rules revision, alliances have to wait until turn five.']
    },
    next: {
      zh: '棋子快挨上了，去看看电脑怎么判断两个东西碰没碰到？',
      en: 'Those pieces almost touch. How would a computer know if they did?'
    }
  },
  {
    slug: 'mini-games',
    name: { zh: '小游戏与碰撞实验', en: 'Small Games & Collision Studies' },
    arrival: {
      zh: '这回换电脑当裁判，看看两块图形到底碰上没有。',
      en: 'The computer gets to referee this time. Did those two shapes touch?'
    },
    clues: {
      zh: ['把两个多边形投到同一条轴上，投影之间有空隙就没碰上。', '找找章鱼射击那张图，它的发射物也要逐帧检查有没有命中。'],
      en: ['Project both shapes onto the same axis. A gap between the intervals proves they’re apart.', 'Look for the octopus shooter. Its projectiles get checked for hits on every update.']
    },
    next: {
      zh: '借走刚才那条线，看看它能不能把整张网格带起来。',
      en: 'Let’s borrow a line and see if we can lift a whole patch of mesh with it.'
    }
  },
  {
    slug: 'mesh-editing',
    name: { zh: '曲线引导网格编辑', en: 'Curve-guided Mesh Editing' },
    arrival: {
      zh: '看，曲线一抬头，旁边的网格也跟着拱起来了。',
      en: 'Look at the curve lifting the mesh on either side of it.'
    },
    clues: {
      zh: ['瞧瞧最外圈，中间的曲线动了，边沿还要尽量留在原处。', '顺着曲线往两边看，相邻顶点的起伏得平顺地接起来。'],
      en: ['Watch the outer rim. As the middle curve moves, the solver tries to keep the edges put.', 'Follow the curve out to either side and see how neighbouring vertices share the bend.']
    },
    next: {
      zh: '绕了一圈啦，跟我回作品集看看灯下那封信？',
      en: 'We’ve made a full loop. Back to the portfolio and that letter in the lamplight?'
    }
  }
];
