'use strict'

;(() => {
  const BOOK = {
      shift: {
        ch: 1,
        shot: 'shift',
        name: ['西岸交班场', 'West depot'],
        mode: 'film:12',
        next: 'open',
        lines: [
          {
            who: 'H',
            text: [
              '师父，满满我去接。你送完这位，就收车吧。',
              "I'll pick Manman up. Call it a night after this fare.",
            ],
            test: '',
            shot: '',
            cue: 's7581f4bb09d9',
          },
          {
            who: '-',
            text: ['四十分钟后　　预约乘客 · 陆峥', 'Forty minutes later    Booking · Lu Zheng'],
            test: '',
            shot: 'lu',
            cue: '',
          },
        ],
        choices: [],
      },
      open: {
        ch: 1,
        shot: 'street',
        name: ['东渡口方向', 'East ferry terminal'],
        mode: 'road:95:town',
        next: 'answer',
        lines: [
          {
            who: 'L',
            text: ['师傅，把表打上。', 'Driver, start the meter.'],
            test: '',
            shot: '',
            cue: 's70662091dd7d',
          },
          {
            who: 'C',
            text: ['老陆，这趟我不收钱。', "Lu, this one's on me."],
            test: '',
            shot: '',
            cue: 's1b839de77183',
          },
          {
            who: 'L',
            text: ['上回也没收。', 'So was the last one.'],
            test: '',
            shot: '',
            cue: 'sc252d06e3f36',
          },
          {
            who: 'L',
            text: ['那趟车，坐了十七分钟。', 'Seventeen minutes in your cab.'],
            test: '',
            shot: '',
            cue: 's5e13649294a1',
          },
          {
            who: 'L',
            text: ['下了车，又坐了十一年牢。', 'Eleven years in prison after I got out.'],
            test: '',
            shot: '',
            cue: 's5a1c77773322',
          },
          {
            who: '-',
            text: ['表跳了第一个字。后排的人抬了一下眼。', 'The fare ticks up. The man behind me looks up.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['到东渡口，你敢当我闺女的面说吗？', "Will you say it to my daughter's face at the terminal?"],
            test: '',
            shot: '',
            cue: 's27374d42352b',
          },
          {
            who: 'C',
            text: ['十二年前，你从西岸上了我的车。', 'You got in my cab on the west bank twelve years ago.'],
            test: '',
            shot: '',
            cue: 's9102abb8ec89',
          },
          {
            who: 'C',
            text: ['我送你去接她。行了吧？', 'I drove you to pick her up. Good enough?'],
            test: '',
            shot: '',
            cue: 's266dad889ad0',
          },
          {
            who: 'L',
            text: ['还差一句。', 'One thing missing.'],
            test: '',
            shot: '',
            cue: 's7eb3cf21dab7',
          },
          {
            who: 'L',
            text: ['那天警察问你的时候，你说的什么？', 'What did you tell the police that day?'],
            test: '',
            shot: '',
            cue: 's9e4d4d1f8dec',
          },
          {
            who: 'C',
            text: ['空车。', 'Empty cab.'],
            test: '',
            shot: '',
            cue: 's8487d0eb50b8',
          },
          {
            who: '-',
            text: ['手机亮起　　妈 · 车载免提', 'Incoming call    Mum · Hands-free'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'G',
            text: [
              '守平，小禾怎么还没把满满送到店里啊？',
              "Shouping, why hasn't Xiaohe brought Manman to the shop yet?",
            ],
            test: '',
            shot: '',
            cue: 'scf2e910d557a',
          },
          {
            who: 'C',
            text: ['还没到？她比我早出门四十分钟。', 'Still not there? She left forty minutes before me.'],
            test: '',
            shot: '',
            cue: 's033ddb30b802',
          },
          {
            who: 'G',
            text: ['孩子刚发了这条。你听听。', 'Listen to what she just sent.'],
            test: '',
            shot: '',
            cue: 'sf631d5ffbc90',
          },
          {
            who: 'M',
            text: ['奶奶，我不去店里了。来接我的是陆……', "Grandma, I'm not coming to the shop. I'm with Mr. Lu…"],
            test: '',
            shot: '',
            cue: 's415f442d2084',
          },
          {
            who: 'M',
            text: ['山字旁，一个争。爸知道的。', 'His name has a mountain in it. Dad knows him.'],
            test: '',
            shot: '',
            cue: 'saea14964c741',
          },
          {
            who: 'L',
            text: ['陈师傅，我可一直在你车里。', "Chen, I've been right here the whole time."],
            test: '',
            shot: '',
            cue: 's2945a3aee981',
          },
          {
            who: 'C',
            text: [
              '妈，你先报警。把那条语音留着，我找小禾。',
              "Mum, call the police. Keep that message. I'll call Xiaohe.",
            ],
            test: '',
            shot: '',
            cue: 's9f7c9234ef2f',
          },
          {
            who: '-',
            text: [
              '沈禾没有接。第三声忙音后，满满的手表打了进来。',
              "Xiaohe doesn't pick up. On the third busy tone, Manman's watch calls.",
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'C',
            text: ['陈小满！你人在哪儿？', 'Chen Xiaoman! Where are you?'],
            test: '',
            shot: '',
            cue: 's551fa19757e7',
          },
          {
            who: 'M',
            text: ['爸，姐姐说，先问你一句。', 'Dad, she said to ask you something first.'],
            test: '',
            shot: '',
            cue: 's3ee5fd21188c',
          },
          {
            who: 'M',
            text: ['你现在车上有人吗？', 'Is there anyone in your cab right now?'],
            test: '',
            shot: '',
            cue: 's4489153156be',
          },
        ],
        choices: [],
      },
      answer: {
        ch: 1,
        shot: 'lu',
        name: ['桥头停车带', 'Bridge turnout'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: '-',
            text: [
              '计价器亮着。后排的人等着，电话那头也等着。',
              'The meter glows. The man behind me waits. So does my little girl.',
            ],
            test: '!eyeContact',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '我亲手打的表。镜子里，陆峥在等我亲口说他在。',
              'I started that meter. Lu meets my eyes in the mirror and waits for me to say he’s here.',
            ],
            test: 'eyeContact',
            shot: '',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'yes',
            text: ['有。陆峥叔叔就在车上。', 'Yes. Mr. Lu is right here.'],
            flags: 'openTruth',
            test: '',
          },
          {
            to: 'no',
            text: ['没有。爸一个人来接你。', "No. I'm coming alone."],
            flags: 'aloneSaid',
            test: '',
          },
        ],
      },
      yes: {
        ch: 1,
        shot: 'watch',
        name: ['电话那端', 'On the other end'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'C',
            text: ['有。陆峥叔叔就在车上。', 'Yes. Mr. Lu is right here.'],
            test: '',
            shot: '',
            cue: 'se244180992b7',
          },
          {
            who: '-',
            text: [
              '满满把表贴到耳朵边。她身旁的女人弯下了腰。',
              'Manman lifts her watch to her ear. A woman bends down beside her.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'H',
            text: ['师父，今天这句倒挺容易的。', 'That came easily enough today.'],
            test: '',
            shot: 'shen',
            cue: 's427c80b01f7c',
          },
          {
            who: 'L',
            text: ['小禾？', 'Xiaohe?'],
            test: '',
            shot: 'lu',
            cue: 'sf206b8837bf1',
          },
          {
            who: 'H',
            text: ['爸。让他自己说。', 'Dad. Let him say it.'],
            test: '',
            shot: 'watch',
            cue: 'sa2679c2c664d',
          },
        ],
        choices: [
          {
            to: 'hand',
            text: ['把免提交给陆峥', 'Let Lu speak to her'],
            flags: 'family',
            test: '',
          },
          {
            to: 'charge',
            text: ['我先说，那晚他坐过我的车', 'Tell her about the ride myself'],
            flags: 'told',
            test: '',
          },
        ],
      },
      no: {
        ch: 1,
        shot: 'phone',
        name: ['另一辆车', 'Another car'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'C',
            text: ['没有。爸一个人来接你。', "No. I'm coming alone."],
            test: '',
            shot: '',
            cue: 's58a8f05862dd',
          },
          {
            who: 'M',
            text: ['爸，我们在装汽车的船边上。', "Dad, we're by a boat that takes cars."],
            test: '',
            shot: '',
            cue: 'sb11f6615670b',
          },
          {
            who: 'M',
            text: ['它把嘴巴张开了。车子倒着往里开。', "Its mouth's open. Cars are backing into it."],
            test: '',
            shot: 'ferry',
            cue: 's235ac856979f',
          },
          {
            who: '-',
            text: ['后门开了。陆峥一只鞋踩进雨里。', 'The rear door opens. Lu steps into the rain.'],
            test: '',
            shot: 'ticket',
            cue: '',
          },
          {
            who: 'L',
            text: [
              '我下去。你见着孩子的时候，这句就是真的了。',
              "I'll get out. By the time you see her, it'll be true.",
            ],
            test: '',
            shot: '',
            cue: 's5e78cba88b5a',
          },
        ],
        choices: [
          {
            to: 'print',
            text: ['打印小票，让他带走', 'Print him a receipt'],
            flags: 'solo',
            test: '',
          },
          {
            to: 'stay',
            text: ['叫住他，把电话递过去', 'Call him back. Pass him the phone.'],
            flags: 'stayed',
            test: '',
          },
        ],
      },
      hand: {
        ch: 1,
        shot: 'lu',
        name: ['一声爸', "A father's voice"],
        mode: 'still',
        next: 'north',
        lines: [
          {
            who: 'L',
            text: ['小禾，先把孩子带到有人的地方。', 'Xiaohe, take her somewhere with people.'],
            test: '',
            shot: '',
            cue: 'sf2fbeb119a91',
          },
          {
            who: 'H',
            text: ['你不想问我，为什么让她念你的名字？', "Don't you want to know why I had her read your name?"],
            test: '',
            shot: '',
            cue: 'sf751a615b769',
          },
          {
            who: 'L',
            text: ['想。等我见到你再问。', "I do. I'll ask you in person."],
            test: '',
            shot: '',
            cue: 's01be7189a1a6',
          },
          {
            who: 'M',
            text: ['我看见穿制服的阿姨了。', 'I see a lady in a uniform.'],
            test: '',
            shot: 'watch',
            cue: 'sa3c84abbbd6d',
          },
          {
            who: 'H',
            text: ['好。爸，我带她过去。', "All right, Dad. I'll take her there."],
            test: '',
            shot: '',
            cue: 's0e6f3f695b23',
          },
          {
            who: '-',
            text: [
              '电话里响过三声钟，和十二年前一样。',
              'Three chimes over the phone. Just like twelve years ago.',
            ],
            test: '',
            shot: 'shelter09',
            cue: '',
          },
        ],
        choices: [],
      },
      charge: {
        ch: 1,
        shot: '9',
        name: ['谁付的钱', 'Who paid'],
        mode: 'still',
        next: 'north',
        lines: [
          {
            who: 'C',
            text: [
              '你爸说的是真的。我送他去东渡口接你。',
              'Your father told the truth. I drove him to the east terminal to meet you.',
            ],
            test: '',
            shot: '',
            cue: 's243d838fad8f',
          },
          {
            who: 'H',
            text: ['那天谁付的车钱？', 'Who paid for that ride?'],
            test: '',
            shot: 'shen',
            cue: 'sb7e915b93dcc',
          },
          {
            who: 'C',
            text: ['他没给钱。', "He didn't pay."],
            test: '',
            shot: '',
            cue: 's7cf92065cb9c',
          },
          {
            who: 'H',
            text: ['我没问我爸给没给。', "I didn't ask if Dad paid."],
            test: '',
            shot: '',
            cue: 's889ef2546fc1',
          },
          {
            who: '-',
            text: ['方向盘左边，旧排班牌磨白了一个角。', 'The corner of my shift tag has worn white.'],
            test: '',
            shot: '14',
            cue: '',
          },
          {
            who: 'H',
            text: [
              '我带满满去服务台。有人找我，我只回你。',
              "I'm taking Manman to the desk. I'll only take your calls.",
            ],
            test: '',
            shot: '',
            cue: 'sf6df4591ed1a',
          },
          {
            who: 'L',
            text: ['她没挂。听，三声钟。', "She's still there. Listen. Three chimes."],
            test: '',
            shot: 'lu',
            cue: 'se7584a3fe748',
          },
        ],
        choices: [],
      },
      print: {
        ch: 1,
        shot: 'ticket',
        name: ['第一张小票', 'First receipt'],
        mode: 'still',
        next: 'ramp',
        lines: [
          {
            who: '-',
            text: [
              '一截热纸卷起来。车号，时间，里程。没写乘客的名字。',
              "A warm curl of paper. Cab, time, distance. No passenger's name.",
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'C',
            text: ['拿着。证明今晚你上过我的车。', 'Take it. Proof you rode with me tonight.'],
            test: '',
            shot: '',
            cue: 'sb3becc768fef',
          },
          {
            who: 'L',
            text: ['它能证明车走了。人呢？', 'It proves the cab moved. What about me?'],
            test: '',
            shot: '',
            cue: 'sa6b1ce4d1f94',
          },
          {
            who: '-',
            text: ['他把小票展平，招停了后面一辆出租。', 'He smooths the slip and flags down the cab behind us.'],
            test: '',
            shot: '13',
            cue: '',
          },
          {
            who: 'L',
            text: ['别挂电话。她肯跟你说话，你就听着。', "Don't hang up. While she'll talk to you, listen."],
            test: '',
            shot: '',
            cue: 's598795afc3d8',
          },
          {
            who: '-',
            text: ['这回镜子里真的空了。', 'Now the mirror really is empty.'],
            test: '',
            shot: '2',
            cue: '',
          },
        ],
        choices: [],
      },
      stay: {
        ch: 1,
        shot: 'lu',
        name: ['回来坐', 'Stay in the cab'],
        mode: 'still',
        next: 'north',
        lines: [
          {
            who: 'C',
            text: ['老陆，等一下。她在听。', "Wait, Lu. She's listening."],
            test: '',
            shot: '',
            cue: 'sa1f0bf590e42',
          },
          {
            who: 'L',
            text: ['小姑娘，我叫陆峥。山字旁，一个争。', "My name's Lu Zheng. The one with the mountain."],
            test: '',
            shot: '',
            cue: 'sa76693119a73',
          },
          {
            who: 'M',
            text: ['那你怎么在我爸车上？', "Why are you in Dad's cab?"],
            test: '',
            shot: 'watch',
            cue: 's6382003e44ac',
          },
          {
            who: 'L',
            text: ['我也去接我闺女。', "I'm going to pick up my girl too."],
            test: '',
            shot: '',
            cue: 's67d1be369bce',
          },
          {
            who: '-',
            text: ['三声钟响。有人把电话挂了。', 'Three chimes. Someone hangs up.'],
            test: '',
            shot: 'mic10',
            cue: '',
          },
          {
            who: 'C',
            text: ['你把她吓着了。', 'You scared her.'],
            test: '',
            shot: '',
            cue: 's496c4636ffd4',
          },
          {
            who: 'L',
            text: ['你不也吓着我了？', 'You gave me a fright too.'],
            test: '',
            shot: '',
            cue: 'se1ede04e44b8',
          },
        ],
        choices: [],
      },
      north: {
        ch: 1,
        shot: 'street',
        name: ['桥北 · 客运线', 'North bridge · Passengers'],
        mode: 'road:29:north',
        next: 'split',
        lines: [
          {
            who: 'L',
            text: [
              '那三声我记得。东渡口，末班客船开闸。',
              'I know those chimes. Last passenger ferry at the east terminal.',
            ],
            test: '',
            shot: '',
            cue: 's33869dd74477',
          },
          {
            who: 'C',
            text: ['汽车过江也在那儿。', 'The car ferry leaves there too.'],
            test: '',
            shot: '',
            cue: 'sd76d28c4d485',
          },
          {
            who: 'L',
            text: [
              '汽渡按喇叭。人走的那边才敲钟。',
              'Car ferries use a horn. The chimes are for people on foot.',
            ],
            test: '',
            shot: '',
            cue: 's01e7ef9c0301',
          },
          {
            who: 'F',
            text: ['七号，听见回话。你妈来电话了。', 'Seven, come in. Your mother just called.'],
            test: '',
            shot: '',
            cue: 's7891ec355e51',
          },
          {
            who: 'C',
            text: ['师父，帮我找一下小禾。', 'Boss, help me find Xiaohe.'],
            test: '',
            shot: '',
            cue: 'sfbc5fa6cf5c3',
          },
          {
            who: 'F',
            text: [
              '知道。客运口在修路，注意右边的蓝灯。',
              'Got it. Roadworks by the terminal. Watch the blue lights on the right.',
            ],
            test: '',
            shot: '',
            cue: 's6e8981d42c2a',
          },
          {
            who: 'L',
            text: ['方海还管着这条线？', 'Fang Hai still runs this route?'],
            test: '',
            shot: '',
            cue: 's105f25197f0f',
          },
          {
            who: 'C',
            text: ['这儿的车，谁没喊过他一声师父。', 'Every driver here learned from him.'],
            test: '',
            shot: '',
            cue: 's3fb34e1ef39d',
          },
        ],
        choices: [],
      },
      ramp: {
        ch: 1,
        shot: 'street',
        name: ['南匝道 · 车渡线', 'South ramp · Vehicles'],
        mode: 'road:31:quay',
        next: 'queue',
        lines: [
          {
            who: 'M',
            text: [
              '爸，那条船上有三排车。中间空着。',
              "Dad, there are three rows of cars. The middle one's empty.",
            ],
            test: '',
            shot: '',
            cue: 's3a556f3c3cfe',
          },
          {
            who: 'C',
            text: ['看见卖票的窗口了吗？到窗口那边去。', 'Can you see the ticket window? Go there.'],
            test: '',
            shot: '',
            cue: 'sdcca869c4eb6',
          },
          {
            who: 'M',
            text: ['小禾姐在牵着我。', 'Xiaohe is holding my hand.'],
            test: '',
            shot: '',
            cue: 'se1e00745a2d0',
          },
          {
            who: 'C',
            text: ['把表给她。满满？', 'Let her talk to me. Manman?'],
            test: '',
            shot: '',
            cue: 'sb03b649ff65e',
          },
          {
            who: '-',
            text: ['通话结束。后面那辆出租车闪了两下灯。', 'Call ended. The cab behind flashes twice.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'F',
            text: ['七号，你后面是谁？', "Seven, who's behind you?"],
            test: '',
            shot: '',
            cue: 's07faeb0f4df8',
          },
          {
            who: 'C',
            text: ['一个要到东渡口接女儿的人。', 'A man on his way to pick up his daughter.'],
            test: '',
            shot: '',
            cue: 'sbc7e7ca92c09',
          },
          {
            who: 'F',
            text: ['别进排队的车道。靠左，送客车先过。', 'Stay out of the queue. Keep left for drop-off.'],
            test: '',
            shot: '',
            cue: 's18b18b6302ba',
          },
        ],
        choices: [],
      },
      split: {
        ch: 1,
        shot: 'mic10',
        name: ['岔道口', 'The fork'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'F',
            text: ['我可以替你叫开施工口。要不要等？', 'I can get them to open the service gate. Want to wait?'],
            test: '',
            shot: '',
            cue: 'sdb7f744b3e9e',
          },
          {
            who: 'L',
            text: ['从旧站走，我认路。', 'I know the old way.'],
            test: '',
            shot: '',
            cue: 's4e6b6bcea2df',
          },
        ],
        choices: [
          {
            to: 'gate',
            text: ['请方海打开施工口', 'Ask Fang to open the gate'],
            flags: 'favor',
            test: '!steerR',
          },
          {
            to: 'old',
            text: ['听陆峥的，沿旧站走', "Take Lu's old route"],
            flags: 'detour',
            test: '!steerL',
          },
        ],
      },
      queue: {
        ch: 1,
        shot: '13',
        name: ['后车来电', 'The cab behind'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'L',
            text: [
              '我是后车上的陆峥。你找的沈禾，是我女儿。',
              'Lu Zheng in the cab behind. Shen He is my daughter.',
            ],
            test: '',
            shot: '',
            cue: 's5deebb6aae7e',
          },
          {
            who: 'C',
            text: ['她随她妈姓？', "She took her mother's name?"],
            test: '',
            shot: '',
            cue: 'se4189189e0f1',
          },
          {
            who: 'L',
            text: [
              '对。她说，今晚坐一趟七号，她就肯见我。',
              "Yes. She said she'd see me if I rode in Seven tonight.",
            ],
            test: '',
            shot: 'ticket',
            cue: 's14bd4353a9c0',
          },
        ],
        choices: [
          {
            to: 'dock',
            text: ['让他留在后面，看清靠岸的船', 'Have him watch the ferry'],
            flags: 'lookout',
            test: '!steerR',
          },
          {
            to: 'radio',
            text: ['让他上车队频道找女儿', 'Ask him to call her on the radio'],
            flags: 'radio',
            test: '!steerL',
          },
        ],
      },
      gate: {
        ch: 2,
        shot: 'street',
        name: ['施工口 · 跟蓝灯', 'Service lane'],
        mode: 'road:24:works',
        next: 'gateStop',
        lines: [
          {
            who: 'C',
            text: ['师父，劳驾。我要过施工口。', 'Boss, could you get us through the works?'],
            test: '',
            shot: '',
            cue: 's830405c583ab',
          },
          {
            who: 'F',
            text: ['先把雨刷开快点，前面有车出来。', "Speed up the wipers. A truck's coming out."],
            test: '',
            shot: '',
            cue: 's7be5033bd8a5',
          },
          {
            who: 'L',
            text: ['你倒是挺听他的。', "You do as he says, don't you?"],
            test: '',
            shot: '',
            cue: 'sa41ff1d36581',
          },
          {
            who: 'C',
            text: ['头一天出车我就跟着他。', 'He taught me on my very first shift.'],
            test: '',
            shot: '',
            cue: 'sb74f93f300ed',
          },
          {
            who: 'F',
            text: [
              '小满最怕生人。让她去穿蓝衣服那位大姐那儿。',
              "Manman's wary of strangers. Send her to the lady in blue.",
            ],
            test: '',
            shot: '',
            cue: 's8df566acd0fd',
          },
          {
            who: 'L',
            text: ['他连你闺女怕什么都知道。', 'Even knows what scares your girl.'],
            test: '',
            shot: '',
            cue: 'sa11d671471b4',
          },
          {
            who: '-',
            text: ['蓝灯在右侧，栏杆抬起来了。', 'Blue lights on the right. The barrier lifts.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      gateStop: {
        ch: 2,
        shot: 'shelter09',
        name: ['门房', 'Gatehouse'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'F',
            text: ['让你后座那位也说句话。', 'Let your passenger say something.'],
            test: '',
            shot: '',
            cue: 's3b911e57992e',
          },
          {
            who: 'L',
            text: ['有人还记得我？', 'Someone remembers me?'],
            test: '',
            shot: 'lu',
            cue: 's81b8be4360c3',
          },
        ],
        choices: [
          {
            to: 'gTalk',
            text: ['让陆峥报姓名', 'Let Lu give his name'],
            flags: 'heardLu',
            test: '',
          },
          {
            to: 'gHide',
            text: ['先问孩子，别报乘客', 'Ask only about Manman'],
            flags: 'quietLu',
            test: '',
          },
        ],
      },
      gTalk: {
        ch: 2,
        shot: 'mic10',
        name: ['车队公频', 'Open channel'],
        mode: 'still',
        next: 'terminal',
        lines: [
          {
            who: 'L',
            text: ['方老板。九号，陆峥。', 'Mr. Fang. Nine here. Lu Zheng.'],
            test: '',
            shot: '',
            cue: 'sf9168a8ff018',
          },
          {
            who: '-',
            text: [
              '频道里只剩下雨声。远处的蓝灯忽然转了两圈。',
              'Rain on the line. Two turns of the blue beacon.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'F',
            text: ['老陆，车还开吗？', 'Lu. Still driving?'],
            test: '',
            shot: 'fang',
            cue: 'se855ca0ccdd1',
          },
          {
            who: 'L',
            text: ['今天坐车。', "I'm a passenger tonight."],
            test: '',
            shot: '',
            cue: 's973139bd75b3',
          },
          {
            who: 'C',
            text: ['他说九号的时候，你怎么不答应？', "Why didn't you answer when he said Nine?"],
            test: '',
            shot: '',
            cue: 's79ca480f3278',
          },
          {
            who: 'F',
            text: ['听成七号了。', 'Thought he said Seven.'],
            test: '',
            shot: '',
            cue: 'sab20e6497065',
          },
        ],
        choices: [],
      },
      gHide: {
        ch: 2,
        shot: 'mic10',
        name: ['替他回答', 'Speaking for him'],
        mode: 'still',
        next: 'terminal',
        lines: [
          {
            who: 'C',
            text: ['不方便。师父，有没有人看见满满？', 'Not now. Has anyone seen Manman?'],
            test: '',
            shot: '',
            cue: 's4ca6cdd25506',
          },
          {
            who: 'F',
            text: ['问到了。有个穿黄衣服的孩子在服务台。', 'A child in yellow at the information desk.'],
            test: '',
            shot: '',
            cue: 'sdbb96cf1bf5c',
          },
          {
            who: 'L',
            text: ['你刚才没替我说空车。', "You didn't say the cab was empty."],
            test: '',
            shot: 'lu',
            cue: 's067ff6fdd283',
          },
          {
            who: 'C',
            text: ['你也看见了。我没说。', "You heard me. I didn't."],
            test: '',
            shot: '',
            cue: 's39e2c075c089',
          },
          {
            who: 'L',
            text: ['可也没说我在。', "Didn't say I was here either."],
            test: '',
            shot: '',
            cue: 's0f23252e5606',
          },
        ],
        choices: [],
      },
      old: {
        ch: 2,
        shot: 'street',
        name: ['绕行 · 旧候船室', 'Old waiting hall'],
        mode: 'road:27:bank',
        next: 'oldStop',
        lines: [
          {
            who: 'C',
            text: ['你说怎么走，我照开。', "I'll take your directions."],
            test: '',
            shot: '',
            cue: 's9ed88fa7f76f',
          },
          {
            who: 'L',
            text: [
              '沿着路灯走。到了卖早点的棚子，松一点油门。',
              'Follow the lamps. Ease off by the breakfast stand.',
            ],
            test: '',
            shot: '',
            cue: 's68691844c8b4',
          },
          {
            who: 'C',
            text: ['那摊子拆了好几年了。', "That stand's been gone for years."],
            test: '',
            shot: '',
            cue: 's1b1690fd8326',
          },
          {
            who: 'L',
            text: [
              '那你找一排低窗。下雨的时候，全是热气。',
              'Look for low windows. They steam up when it rains.',
            ],
            test: '',
            shot: '',
            cue: 's2c203ef994ed',
          },
          {
            who: '-',
            text: ['车窗外的矮墙尽头，出现了一排明亮的窗户。', 'A row of lit windows at the end of the wall.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['看，店还开着。', 'See? Still open.'],
            test: '',
            shot: '',
            cue: 'sde04891fc2b8',
          },
          {
            who: 'F',
            text: [
              '七号，别走河边。海关楼下在倒车。',
              'Seven, stay off the quay. Vehicles reversing by Customs.',
            ],
            test: '',
            shot: '',
            cue: 's228d478b655a',
          },
        ],
        choices: [],
      },
      oldStop: {
        ch: 2,
        shot: 'shop0',
        name: ['三张凳子', 'Three stools'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'L',
            text: ['小禾以前等我，就坐最靠里的那一张。', 'Xiaohe used to wait for me on the far stool.'],
            test: '',
            shot: '',
            cue: 's684e833a673b',
          },
          {
            who: 'C',
            text: ['她没告诉过我。', 'She never told me.'],
            test: '',
            shot: '9',
            cue: 's6a1557139c55',
          },
        ],
        choices: [
          {
            to: 'oCall',
            text: ['把这家店的名字报给沈禾', 'Message Xiaohe the name of the shop'],
            flags: 'shop',
            test: '',
          },
          {
            to: 'oWait',
            text: ['请店里的人指路', 'Ask for directions'],
            flags: 'side',
            test: '',
          },
        ],
      },
      oCall: {
        ch: 2,
        shot: 'shop1',
        name: ['店里的人', 'Inside the shop'],
        mode: 'still',
        next: 'terminal',
        lines: [
          {
            who: '-',
            text: ['短信只写了店名。回电来得很快。', 'Just the shop name. She calls straight back.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'H',
            text: ['他还记得？', 'He remembers?'],
            test: '',
            shot: 'shen',
            cue: 'sff9819118c7a',
          },
          {
            who: 'L',
            text: ['你要甜豆浆，别烫。', 'Sweet soy milk. Not too hot.'],
            test: '',
            shot: '',
            cue: 's03d51280e425',
          },
          {
            who: 'H',
            text: [
              '爸，往店后面走。蓝制服的人来接我们了。',
              'Dad, come round the back. The lady in blue is here.',
            ],
            test: '',
            shot: '',
            cue: 's819d7cdfda62',
          },
          {
            who: '-',
            text: ['这一次，电话是她等父亲先挂的。', 'This time she waits for him to hang up.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      oWait: {
        ch: 2,
        shot: 'shop7',
        name: ['雨里的手势', 'A hand in the rain'],
        mode: 'still',
        next: 'terminal',
        lines: [
          {
            who: '-',
            text: [
              '店里人隔着玻璃指向东边。陆峥把窗户摇下来。',
              'A hand points east through the glass. Lu rolls down the window.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['老板娘，那边还能进站吗？', 'Can we still get in that way?'],
            test: '',
            shot: '',
            cue: 's6ac095310163',
          },
          {
            who: '-',
            text: [
              '女人认出了他。她把帘子掀起来，露出后面的站门。',
              'She recognizes him. Behind her curtain is the station gate.',
            ],
            test: '',
            shot: 'shelter09',
            cue: '',
          },
          {
            who: 'L',
            text: ['我还以为，这条街没人认识我了。', 'I thought everyone here had forgotten me.'],
            test: '',
            shot: '',
            cue: 'sef95c6db5603',
          },
        ],
        choices: [],
      },
      dock: {
        ch: 2,
        shot: 'street',
        name: ['三排车', 'Three lanes'],
        mode: 'road:28:quay',
        next: 'watchBoat',
        lines: [
          {
            who: 'C',
            text: ['老陆，帮我看看船上。', 'Lu, keep an eye on that boat for me.'],
            test: '',
            shot: '',
            cue: 's83c0e9aaad3c',
          },
          {
            who: 'L',
            text: [
              '左边五台。右边四台。中间在等大车。',
              'Five on the left. Four on the right. Space for a truck in the middle.',
            ],
            test: '',
            shot: '',
            cue: 's39712dcbd5ae',
          },
          {
            who: 'C',
            text: ['她说的那条。', "That's the one she meant."],
            test: '',
            shot: '',
            cue: 's891911238173',
          },
          {
            who: 'F',
            text: ['前面有灯在闪。那是渡工让你靠边。', 'Those flashing lights are the deckhand waving you over.'],
            test: '',
            shot: '',
            cue: 's058376f78e60',
          },
          {
            who: 'L',
            text: ['守平，靠边。别上船。', "Pull over, Shouping. Don't board."],
            test: '',
            shot: '',
            cue: 's08cdebc94e85',
          },
          {
            who: '-',
            text: ['船口最后一辆车倒进了舱。', 'The last car backs aboard.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      watchBoat: {
        ch: 2,
        shot: 'ferry',
        name: ['未登船', 'Still ashore'],
        mode: 'still',
        next: 'terminal',
        lines: [
          {
            who: '-',
            text: [
              '一排尾灯退出视野。还有一只黄袖子留在护栏后面。',
              'Tail lights slide away. One yellow sleeve stays behind the rail.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['船走了。她还在岸上。', "The boat's gone. She's ashore."],
            test: '',
            shot: 'bank17',
            cue: 's46a49087a982',
          },
          {
            who: 'H',
            text: ['爸，别喊了。她听见了。', 'Dad, stop shouting. She heard you.'],
            test: '',
            shot: 'watch',
            cue: 's9b6ac29cc1b8',
          },
          {
            who: 'M',
            text: ['爸爸，我以为你也在船上。', 'Dad, I thought you were on the boat too.'],
            test: '',
            shot: '',
            cue: 's0fad0399e3c6',
          },
          {
            who: 'C',
            text: ['我没走。你就在那儿等我。', "I'm here. Stay where you are."],
            test: '',
            shot: '',
            cue: 's3072d53c3ce7',
          },
        ],
        choices: [],
      },
      radio: {
        ch: 2,
        shot: 'street',
        name: ['十五频道', 'Channel fifteen'],
        mode: 'road:27:works',
        next: 'callBack',
        lines: [
          {
            who: 'C',
            text: ['借你那台车的对讲机，叫她一声。', 'Ask the driver for his radio. Call her.'],
            test: '',
            shot: '',
            cue: 'sa2597a418871',
          },
          {
            who: 'L',
            text: ['七号白班，七号白班。', 'Seven, day shift. Come in.'],
            test: '',
            shot: '',
            cue: 's38564dee7ad5',
          },
          {
            who: '-',
            text: ['电台里有人在替他转呼。', 'Other drivers relay his call.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: [
              '你教她，听见车号就得答应的吧？',
              'You taught her to answer when she hears her number, right?',
            ],
            test: '',
            shot: '',
            cue: 's1279d8cac5a8',
          },
          {
            who: 'C',
            text: ['我还教过她，自己的车不能借给别人。', 'I taught her never to lend anyone her cab.'],
            test: '',
            shot: '',
            cue: 's7a113dd7d0d0',
          },
          {
            who: 'F',
            text: ['白班下班了。用名字叫。', "Day shift's over. Use her name."],
            test: '',
            shot: '',
            cue: 's9cb4c90ad43d',
          },
          {
            who: 'L',
            text: ['小禾，是爸。', "Xiaohe, it's Dad."],
            test: '',
            shot: '',
            cue: 'sbf9c05b05b89',
          },
        ],
        choices: [],
      },
      callBack: {
        ch: 2,
        shot: 'watch',
        name: ['回话', 'An answer'],
        mode: 'still',
        next: 'terminal',
        lines: [
          {
            who: 'H',
            text: ['我没想到你真会叫我。', "I didn't think you'd actually call."],
            test: '',
            shot: '',
            cue: 'sf25d13e3a074',
          },
          {
            who: 'L',
            text: ['我也没想到你肯答应。', "I didn't think you'd answer."],
            test: '',
            shot: '',
            cue: 's6f4622d9642c',
          },
          {
            who: 'H',
            text: ['我已经告诉警察我们在哪儿了。', "I've told the police where we are."],
            test: '',
            shot: '',
            cue: 'sa4cc0e465ceb',
          },
          {
            who: 'C',
            text: ['现在把手表给满满。', 'Let me speak to Manman.'],
            test: '',
            shot: '9',
            cue: 's4e7942305063',
          },
          {
            who: 'M',
            text: ['爸，我在蓝衣服阿姨旁边。', "I'm with the lady in blue, Dad."],
            test: '',
            shot: '',
            cue: 's8d32ccc3fc16',
          },
        ],
        choices: [],
      },
      terminal: {
        ch: 2,
        shot: 'street',
        name: ['东岸服务台', 'East bank · Information'],
        mode: 'road:22:bank',
        next: 'meet',
        lines: [
          {
            who: 'F',
            text: ['七号，到服务台走东门。人我找到了。', "Seven, east gate for the desk. I've found them."],
            test: '',
            shot: '',
            cue: 'sd835e5ed547d',
          },
          {
            who: 'C',
            text: ['师父，谢谢。', 'Thanks, boss.'],
            test: '',
            shot: '',
            cue: 'sbd437c7097f4',
          },
          {
            who: 'L',
            text: ['小禾跟你学开车，多久了？', 'How long have you been teaching her?'],
            test: '',
            shot: '',
            cue: 's1e315ce5f230',
          },
          {
            who: 'C',
            text: [
              '半年。第一回交班她还问我，车上没人打不打表。',
              'Six months. First thing she asked was whether I ran the meter empty.',
            ],
            test: '',
            shot: '',
            cue: 'se532e05821f0',
          },
          {
            who: 'L',
            text: ['她一个字都没跟我提过。', 'She never said a word to me.'],
            test: '',
            shot: '',
            cue: 's787bfc46dab3',
          },
          {
            who: '-',
            text: ['玻璃窗后，黄雨衣站上了凳子。', 'A yellow raincoat climbs onto a stool behind the glass.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      meet: {
        ch: 2,
        shot: 'watch',
        name: ['让我重说', 'Let me say it again'],
        mode: 'film:14',
        next: 'desk',
        lines: [
          {
            who: 'M',
            text: ['爸，我刚才说错了。', 'Dad, I got it wrong.'],
            test: '',
            shot: '',
            cue: 's74ed7cc73ba5',
          },
          {
            who: 'M',
            text: ['能重说一遍吗？', 'Can I say it again?'],
            test: '',
            shot: '',
            cue: 's639f073e8394',
          },
          {
            who: 'C',
            text: ['能。', 'Yes.'],
            test: '',
            shot: '',
            cue: 's8359528804db',
          },
          {
            who: 'M',
            text: ['接我的是小禾姐。我都没见过陆叔叔。', "Xiaohe picked me up. I've never even seen Mr. Lu."],
            test: '',
            shot: 'wrist17',
            cue: 's8e14ff47837b',
          },
          {
            who: 'M',
            text: ['那三个字，是她写给我的。', 'She wrote his name down for me.'],
            test: '',
            shot: '',
            cue: 's21d4161514ae',
          },
        ],
        choices: [],
      },
      desk: {
        ch: 2,
        shot: 'lu',
        name: ['第一次见面', 'Their first meeting'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: '-',
            text: [
              '陆峥站在服务台外。满满第一次见到这个名字的主人。',
              'Outside the desk stands Lu. For the first time, Manman sees the man behind the name.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'M',
            text: ['那个叔叔，是不是在等我跟他说对不起？', 'Is he waiting for me to say sorry?'],
            test: '',
            shot: 'watch',
            cue: 'sb4d61211e155',
          },
          {
            who: 'C',
            text: ['他在等我。', "He's waiting for me."],
            test: '',
            shot: '9',
            cue: 's139c3e1828a9',
          },
        ],
        choices: [
          {
            to: 'seat',
            text: ['领满满过去，让她自己说', 'Let Manman speak for herself'],
            flags: 'child',
            test: '',
          },
          {
            to: 'father',
            text: ['我先把欠他的话说了', "I'll speak first"],
            flags: 'together',
            test: '',
          },
        ],
      },
      seat: {
        ch: 2,
        shot: 'wrist17',
        name: ['她自己的话', 'Her own words'],
        mode: 'still',
        next: 'past',
        lines: [
          {
            who: 'M',
            text: [
              '陆叔叔，我不认识你。我不该说是你接我的。',
              "Mr. Lu, I don't know you. I shouldn't have said you picked me up.",
            ],
            test: '',
            shot: '',
            cue: 's80a606677c89',
          },
          {
            who: 'L',
            text: ['有人教你这么说的？', 'Did someone tell you to say it?'],
            test: '',
            shot: 'lu',
            cue: 's1287ecb0b52e',
          },
          {
            who: 'M',
            text: ['嗯。我把纸给了警察阿姨。', 'Yes. I gave the paper to the policewoman.'],
            test: '',
            shot: '',
            cue: 'sdbd6e8c9a68d',
          },
          {
            who: 'L',
            text: ['那你做得比我认识的好些大人都强。', "You've done better than plenty of grown-ups I know."],
            test: '',
            shot: '',
            cue: 'se7b3aba2c0b7',
          },
          {
            who: 'C',
            text: ['满满，把凳子让给陆叔叔。', 'Manman, let Mr. Lu sit down.'],
            test: '',
            shot: '9',
            cue: 'se313ba9349c6',
          },
          {
            who: '-',
            text: [
              '我拉开椅子。十二年前，也有人替我拉过一回。',
              'I pull out a chair. Twelve years ago someone did that for me.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      father: {
        ch: 2,
        shot: '9',
        name: ['先听爸爸说', 'Let Dad speak'],
        mode: 'still',
        next: 'past',
        lines: [
          {
            who: 'C',
            text: [
              '满满，你想重说的那句话，爸爸也有一句。',
              "Manman, there's something I want to say again too.",
            ],
            test: '',
            shot: '',
            cue: 'sa8bde3481d16',
          },
          {
            who: 'M',
            text: ['现在说呀。', 'Then say it.'],
            test: '',
            shot: 'watch',
            cue: 's306f09baead1',
          },
          {
            who: 'C',
            text: [
              '陆峥，十二年前，那张问话的纸递过来，是我自己签的。',
              'Lu, twelve years ago, when they handed me that statement, I signed it myself.',
            ],
            test: '',
            shot: '',
            cue: 's66b9ccf6a2df',
          },
          {
            who: 'L',
            text: ['那就从那张纸讲起。', 'Start with that piece of paper.'],
            test: '',
            shot: 'lu',
            cue: 's3fd43f3b5d61',
          },
          {
            who: '-',
            text: [
              '杯子落在桌上。灯光变成十二年前的白色。',
              'A cup touches the desk. The light turns the white of twelve years ago.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      past: {
        ch: 3,
        shot: 'locker17',
        name: ['十二年前 · 西岸', 'Twelve years earlier · West bank'],
        mode: 'still',
        next: 'key',
        lines: [
          {
            who: 'F',
            text: ['再想想。你车上真没人？', 'Think again. Was your cab really empty?'],
            test: '',
            shot: '',
            cue: 's3e46b20f77ff',
          },
          {
            who: '-',
            text: [
              '一支笔滚到手边。隔着门，听见有人在喊九号。',
              'A pen rolls to my hand. Someone outside calls for Nine.',
            ],
            test: '',
            shot: 'ticket',
            cue: '',
          },
          {
            who: 'L',
            text: ['七号！捎我一段。', 'Seven! Give me a lift.'],
            test: '',
            shot: '',
            cue: 's007ec73cc686',
          },
          {
            who: '-',
            text: ['前一夜　　车行夜班箱', 'The night before · The night drop'],
            test: '',
            shot: '17',
            cue: '',
          },
          {
            who: 'L',
            text: ['替班的？我九号，陆峥。', "On relief? I'm Lu Zheng. I drive Nine."],
            test: '',
            shot: 'lu',
            cue: 's980dd54e563c',
          },
          {
            who: 'C',
            text: ['陈守平。去哪儿？', 'Chen Shouping. Where to?'],
            test: '',
            shot: '',
            cue: 's4b3bd3f4663a',
          },
          {
            who: 'L',
            text: ['东岸接闺女。', 'East bank. Picking up my daughter.'],
            test: '',
            shot: '',
            cue: 's8c5c40e0c081',
          },
        ],
        choices: [],
      },
      key: {
        ch: 3,
        shot: 'street',
        name: ['旧七号 · 离场', 'Old Seven · Pulling out'],
        mode: 'road:38:yard',
        next: 'nine',
        lines: [
          {
            who: 'L',
            text: ['等一下，我还车。', 'Wait, I need to clock out.'],
            test: '',
            shot: '',
            cue: 's2e753ff87b05',
          },
          {
            who: '-',
            text: ['铁箱响了一声。后门随即关上。', 'A clank from the metal box. The rear door shuts.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'C',
            text: ['你们都这么交车？', 'All of you leave the keys like that?'],
            test: '',
            shot: '',
            cue: 'sca77ac087227',
          },
          {
            who: 'L',
            text: ['交早了他扣钱，交晚了也扣。', 'Early or late, they dock your pay.'],
            test: '',
            shot: '',
            cue: 's779dec0a2ed6',
          },
          {
            who: 'L',
            text: ['瞧见那只钟了吗？我对着它扔。', 'See that clock? I drop them right on the dot.'],
            test: '',
            shot: '',
            cue: 'scbc6c8c9c0ff',
          },
          {
            who: 'C',
            text: ['我师父说，有一天这班能给我。', "My boss says I'll get this shift someday."],
            test: '',
            shot: '',
            cue: 'saa8ed1fa95d4',
          },
          {
            who: 'L',
            text: ['他还跟我说过能放星期天呢。', 'He promised me Sundays off.'],
            test: '',
            shot: '',
            cue: 's0569c452811c',
          },
          {
            who: '-',
            text: ['调度室熄了灯。夜班箱的门又开了。', 'The dispatch light goes out. The box opens again.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['表怎么没打？', "Didn't you start the meter?"],
            test: '',
            shot: '',
            cue: 's27ebe149b58d',
          },
          {
            who: 'C',
            text: ['自己人，打什么表。', "You're one of us. No charge."],
            test: '',
            shot: '',
            cue: 'se893dd82a416',
          },
        ],
        choices: [],
      },
      nine: {
        ch: 3,
        shot: 'fang',
        name: ['镜子里的九号', 'Nine in the mirror'],
        mode: 'film:10',
        next: 'oldBridge',
        lines: [
          {
            who: '-',
            text: [
              '你认出了师父。镜子里，方海的手伸向第二格。',
              'You recognise your boss. Fang reaches into slot two.',
            ],
            test: 'sawKey',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '那天出场时，后视镜里有一只手。方海打开了夜班箱。',
              'As you leave, a hand in the mirror. Fang opens the night drop.',
            ],
            test: '!sawKey',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: ['九号向西，七号向东。', 'Nine goes west. Seven goes east.'],
            test: '',
            shot: '17',
            cue: '',
          },
        ],
        choices: [],
      },
      oldBridge: {
        ch: 3,
        shot: 'street',
        name: ['十二年前 · 上桥', 'Twelve years earlier · Crossing'],
        mode: 'road:43:oldbridge',
        next: 'lost',
        lines: [
          {
            who: 'F',
            text: ['七号，刚才是谁在你车门口？', 'Seven, who was at your door?'],
            test: '',
            shot: '',
            cue: 's40a5a00f8260',
          },
          {
            who: 'C',
            text: ['陆师傅。', 'Mr. Lu.'],
            test: '',
            shot: '',
            cue: 's03e0ded720ca',
          },
          {
            who: 'F',
            text: [
              '我让你走一趟东渡口。接完了人，回来找我。',
              'Go to the east terminal. See me after your pickup.',
            ],
            test: '',
            shot: '',
            cue: 'se0090c120228',
          },
          {
            who: 'L',
            text: ['这趟有人订啊？', 'There a booking?'],
            test: '',
            shot: '',
            cue: 's101027a06485',
          },
          {
            who: 'C',
            text: ['那头常有人等车。', "There's always someone waiting over there."],
            test: '',
            shot: '',
            cue: 's278fcb32db9e',
          },
          {
            who: 'L',
            text: ['那我替你喊两声。', "I'll get you a fare."],
            test: '',
            shot: '',
            cue: 's1807bfab7175',
          },
          {
            who: '-',
            text: [
              '桥对面划过一串蓝光。电台里突然全是车号。',
              'Blue lights across the bridge. Call signs flood the radio.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'F',
            text: ['西岸票房出事了。各车别往回开。', "Trouble at the west ticket office. Don't come back."],
            test: '',
            shot: '',
            cue: 's37bffcf0ba7c',
          },
          {
            who: 'L',
            text: ['老马今晚守票房。停车，我打个电话。', "Ma's on the till tonight. Pull over, let me call."],
            test: '',
            shot: '',
            cue: 's0f2c1a323d93',
          },
          {
            who: 'C',
            text: ['桥上不能停。到了我给你找个电话。', "Can't stop here. There's a phone at the terminal."],
            test: '',
            shot: '',
            cue: 'sa9a5e8e1b8f4',
          },
        ],
        choices: [],
      },
      lost: {
        ch: 3,
        shot: 'bank17',
        name: ['十七分钟后', 'Seventeen minutes later'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'L',
            text: ['小禾！这边！', 'Xiaohe! Over here!'],
            test: '',
            shot: '',
            cue: 's8e42a27cbbb2',
          },
          {
            who: '-',
            text: [
              '一个扎马尾的小姑娘跑了过去。他没顾上替我喊客。',
              'A girl with a ponytail runs to him. He forgets about finding me a fare.',
            ],
            test: '',
            shot: 'puddle17',
            cue: '',
          },
          {
            who: '-',
            text: [
              '候船室的公用电话还亮着。陆峥腾出一只手指了指话筒。我手里的电台也响了。',
              'Lu points to the payphone in the waiting hall. My radio crackles.',
            ],
            test: '',
            shot: 'mic10',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'booth',
            text: ['给陆峥留个号码，催他去打电话', 'Give Lu my number and send him to the phone'],
            flags: 'booth',
            test: '',
          },
          {
            to: 'boss',
            text: ['先回方海的话，马上回场', 'Answer Fang and head straight back'],
            flags: 'boss',
            test: '',
          },
        ],
      },
      booth: {
        ch: 3,
        shot: 'street',
        name: ['旧夜回程 · 东站来电', 'Back across · The payphone'],
        mode: 'road:38:bank',
        next: 'station',
        lines: [
          {
            who: 'C',
            text: ['回程，电台点了九号七次。', 'On the way back, dispatch calls Nine seven times.'],
            test: '',
            shot: '',
            cue: 'sad7ff0d464d4',
          },
          {
            who: 'C',
            text: ['到第八次，有人说，老马在抢救。', 'The eighth time, they say Ma might not make it.'],
            test: '',
            shot: '',
            cue: 'sb4cfedce5d64',
          },
          {
            who: '-',
            text: ['刚才那部公用电话打过来了。', 'A call from the terminal payphone.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['小陈，你那边有人讲老马的事吗？', 'Chen, any word on Ma?'],
            test: '',
            shot: '',
            cue: 's85feef756423',
          },
          {
            who: 'C',
            text: ['你先别回去。你闺女呢？', "Don't go back yet. Where's your girl?"],
            test: '',
            shot: '',
            cue: 'sd52542c1e29f',
          },
          {
            who: 'L',
            text: ['在旁边。帮我攥着硬币呢。', 'Right here, holding the change for me.'],
            test: '',
            shot: '',
            cue: 's793fefee31e5',
          },
          {
            who: 'L',
            text: [
              '他们在找我的车。你帮我说一声，我在东岸。',
              "They're looking for my cab. Tell them I'm here on the east bank.",
            ],
            test: '',
            shot: '',
            cue: 's182e1999a3cb',
          },
          {
            who: 'C',
            text: ['我说了一个好字。', 'I said I would.'],
            test: '',
            shot: '',
            cue: 'saaa722aafecf',
          },
          {
            who: '-',
            text: [
              '电话断了。拇指停在送话键上，直到车行的灯出现在面前。',
              'The line cuts out. My thumb hovers over the talk key all the way to the depot.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      boss: {
        ch: 3,
        shot: 'street',
        name: ['旧夜回程 · 调度专线', 'Back across · Dispatch line'],
        mode: 'road:39:oldbridge',
        next: 'station',
        lines: [
          {
            who: 'C',
            text: ['回程，电台点了九号七次。', 'On the way back, dispatch calls Nine seven times.'],
            test: '',
            shot: '',
            cue: 'sad7ff0d464d4',
          },
          {
            who: 'C',
            text: ['到第八次，有人说，老马在抢救。', 'The eighth time, they say Ma might not make it.'],
            test: '',
            shot: '',
            cue: 'sb4cfedce5d64',
          },
          {
            who: 'F',
            text: ['小陈，切过来，就咱俩说。', 'Chen, switch over. Just us.'],
            test: '',
            shot: '',
            cue: 'sc218fe460100',
          },
          {
            who: 'C',
            text: ['师父，九号怎么了？', "What's happened to Nine?"],
            test: '',
            shot: '',
            cue: 's8e51828aaec7',
          },
          {
            who: 'F',
            text: ['你刚才说，陆峥在你车门口？', 'You said Lu was at your door?'],
            test: '',
            shot: '',
            cue: 's66c9c2201658',
          },
          {
            who: 'C',
            text: ['他去接女儿。', 'He went to pick up his daughter.'],
            test: '',
            shot: '',
            cue: 'sf8eb3ffa5868',
          },
          {
            who: 'F',
            text: [
              '有人问起来，别的不知道，就说他来问过路。',
              'If anyone asks, all you know is he asked for directions.',
            ],
            test: '',
            shot: '',
            cue: 'sfa10e87a6293',
          },
          {
            who: 'C',
            text: [
              '哪有开了十年车的，连渡口都找不到？',
              "Ten years driving here and he can't find the terminal?",
            ],
            test: '',
            shot: '',
            cue: 's863677fb64cf',
          },
          {
            who: 'F',
            text: ['所以叫你先来见我。', "That's why I want to see you first."],
            test: '',
            shot: '',
            cue: 'sa866c6b07336',
          },
          {
            who: '-',
            text: ['调度室的灯亮了。夜班箱开着。', 'The dispatch light goes on. The night drop is open.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      station: {
        ch: 3,
        shot: 'locker17',
        name: ['第二天 · 问话前', 'Next morning · Before the interview'],
        mode: 'still',
        next: 'deal',
        lines: [
          {
            who: 'C',
            text: ['师父，他们在陆师傅柜子里找到了钱。', "They found the money in Lu's locker."],
            test: '',
            shot: '',
            cue: 'sa41fbdb66d1f',
          },
          {
            who: 'F',
            text: ['票房的钱。接应的车也是九号。', 'From the till. Getaway car was Nine, too.'],
            test: '',
            shot: 'fang',
            cue: 's5424fdd436fc',
          },
          {
            who: 'C',
            text: ['不对啊，他那会儿在我车上。', 'He was riding with me.'],
            test: '',
            shot: '',
            cue: 's43bda2f53d09',
          },
          {
            who: 'F',
            text: ['你打表了吗？', 'Did you run the meter?'],
            test: '',
            shot: '',
            cue: 's3dc825f7147a',
          },
          {
            who: 'C',
            text: ['没。', 'No.'],
            test: '',
            shot: '',
            cue: 'sd69ce2b8b8fa',
          },
          {
            who: 'F',
            text: ['那就是一趟空车。', 'Then you drove empty.'],
            test: '',
            shot: '',
            cue: 'se6780e0077fb',
          },
          {
            who: 'C',
            text: ['可我是看着你把九号开出去的。', 'I saw you drive Nine away.'],
            test: '',
            shot: '9',
            cue: 's9f49ea8d628f',
          },
          {
            who: 'F',
            text: ['你看见了。还有谁看见了？', 'You saw me. Who else?'],
            test: '',
            shot: '',
            cue: 's0c5bf44a0ca8',
          },
        ],
        choices: [],
      },
      deal: {
        ch: 3,
        shot: 'ticket',
        name: ['固定夜班', 'Permanent nights'],
        mode: 'still',
        next: 'ink',
        lines: [
          {
            who: '-',
            text: [
              '方海把两张纸上下叠好。一张问话提纲，一张排班表。',
              'Fang lays out two sheets. Interview questions and a shift roster.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'F',
            text: ['替班，一月能有几天活？', 'How many days a month do you get on relief?'],
            test: '',
            shot: '',
            cue: 's564250de86d0',
          },
          {
            who: 'C',
            text: ['上月四天。', 'Four last month.'],
            test: '',
            shot: '',
            cue: 's8f57c9bb74f6',
          },
          {
            who: 'F',
            text: ['七号的夜班。今后都是你的。', 'Nights on Seven. Yours for good.'],
            test: '',
            shot: 'fang',
            cue: 's072b0bf628d3',
          },
          {
            who: 'C',
            text: ['他把笔递给我。', 'He gave me the pen.'],
            test: '',
            shot: 'ticket',
            cue: 'sbd69408c7cbe',
          },
          {
            who: 'C',
            text: ['我拿着它进了隔壁那间屋。', 'I took it with me into the next room.'],
            test: '',
            shot: '',
            cue: 's1a9c84f57173',
          },
          {
            who: 'C',
            text: ['在空车两个字下面，签了名。', 'I signed under the words “empty cab.”'],
            test: '',
            shot: '',
            cue: 'sddab188a7081',
          },
        ],
        choices: [],
      },
      ink: {
        ch: 3,
        shot: 'lu',
        name: ['今夜 · 东渡口', 'Tonight · East terminal'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'L',
            text: ['我的交车时间，后来晚了半个钟头。', 'My return time went back half an hour on paper.'],
            test: '',
            shot: '',
            cue: 'sd0785a34576d',
          },
          {
            who: 'L',
            text: ['我说去问七号。人家把你的签名拿给我看。', 'I said, ask Seven. They showed me your signature.'],
            test: '',
            shot: '',
            cue: 'sf41b4d25c68b',
          },
          {
            who: 'C',
            text: ['他们也给我看过，你按的手印。', 'They showed me your thumbprint too.'],
            test: '',
            shot: '9',
            cue: 'sd7f811c37697',
          },
          {
            who: 'L',
            text: ['那十七分钟，谁出的车钱？', 'Who paid for those seventeen minutes?'],
            test: '',
            shot: '',
            cue: 's8642b6cd3d08',
          },
        ],
        choices: [
          {
            to: 'paid',
            text: ['说出七号夜班的来历', 'Tell him what bought your silence'],
            flags: 'paid',
            test: '',
          },
          {
            to: 'ride',
            text: ['只承认他坐过七号', 'Only admit he rode in Seven'],
            flags: 'held',
            test: '',
          },
        ],
      },
      paid: {
        ch: 3,
        shot: '14',
        name: ['一趟车的价钱', 'The fare'],
        mode: 'still',
        next: 'point',
        lines: [
          {
            who: 'C',
            text: ['你女儿问对了。有人付过钱。', 'Your daughter had it right. Somebody paid.'],
            test: '',
            shot: '',
            cue: 'se0e36204ec08',
          },
          {
            who: 'C',
            text: ['方海给我排了十二年夜班。', 'Fang gave me twelve years of nights.'],
            test: '',
            shot: '',
            cue: 's3fbaa28c0f20',
          },
          {
            who: 'L',
            text: ['我在里头，每年过生日都算一回。', "Every birthday inside, I'd work it out."],
            test: '',
            shot: 'lu',
            cue: 'se42c985189cf',
          },
          {
            who: 'L',
            text: ['过桥多远，得给你几块。', 'The length of that bridge. What I owed you.'],
            test: '',
            shot: '',
            cue: 'saaf6b4e019a5',
          },
          {
            who: 'L',
            text: ['原来那趟车我坐不起。', "Turns out I couldn't afford the ride."],
            test: '',
            shot: '',
            cue: 'sfc05adc2c5ce',
          },
        ],
        choices: [],
      },
      ride: {
        ch: 3,
        shot: '9',
        name: ['话说一半', 'Half an answer'],
        mode: 'still',
        next: 'point',
        lines: [
          {
            who: 'C',
            text: ['当时你在七号。这句我愿意签字。', "You were in Seven. I'll sign that."],
            test: '',
            shot: '',
            cue: 'sb58bc32ab860',
          },
          {
            who: 'L',
            text: ['你刚才说过一遍了。', 'You said that already.'],
            test: '',
            shot: 'lu',
            cue: 's4af2c8f4731d',
          },
          {
            who: 'C',
            text: ['我还得靠这车吃饭。', 'That cab puts food on my table.'],
            test: '',
            shot: '',
            cue: 's92337509abc0',
          },
          {
            who: 'L',
            text: [
              '那就说说这车吧。固定夜班，你哪天接的？',
              "Then let's talk about the cab. When did you get nights?",
            ],
            test: '',
            shot: '',
            cue: 'sf36ce8d604ab',
          },
        ],
        choices: [],
      },
      point: {
        ch: 3,
        shot: 'watch',
        name: ['来接她的人', 'Her ride'],
        mode: 'still',
        next: 'castOff',
        lines: [
          {
            who: 'M',
            text: ['爸，小禾姐也有人来接了。', "Dad, someone's picking Xiaohe up too."],
            test: '',
            shot: '',
            cue: 'sbedb74a651b3',
          },
          {
            who: '-',
            text: [
              '服务台外，沈禾拉开副驾的门。驾驶座的人把船票递出车窗。',
              'Outside, Shen gets in beside the driver. He hands over a ferry ticket.',
            ],
            test: '',
            shot: 'shen',
            cue: '',
          },
          {
            who: 'L',
            text: [
              '她说过要找管交班的人，证明我几点还的车。',
              'She wanted the man on duty to confirm when I returned the cab.',
            ],
            test: '',
            shot: 'lu',
            cue: 's9e052e623915',
          },
          {
            who: 'L',
            text: ['那天，谁从箱里拿走了我的钥匙？你看见没有？', 'Who took my keys that night? Did you see?'],
            test: '',
            shot: '',
            cue: 's0657309ca3c6',
          },
          {
            who: 'C',
            text: ['看见了。', 'I did.'],
            test: '',
            shot: '9',
            cue: 's9a6355ce3ae5',
          },
          {
            who: 'L',
            text: ['谁？', 'Who?'],
            test: '',
            shot: '',
            cue: 's49a8ce1f92c7',
          },
          {
            who: 'C',
            text: ['刚接走你闺女那个。', 'The man who just picked up your daughter.'],
            test: '',
            shot: 'shen',
            cue: 's00eebd82ee86',
          },
        ],
        choices: [],
      },
      castOff: {
        ch: 3,
        shot: 'ferry',
        name: ['离岸', 'Cast off'],
        mode: 'film:13',
        next: 'crew',
        lines: [
          {
            who: 'H',
            text: ['师父，我去西岸一趟。方总肯签字了。', "I'm going west. Mr. Fang agreed to sign."],
            test: '',
            shot: '',
            cue: 'sbf2d6a21d9c8',
          },
          {
            who: 'C',
            text: ['你们开到哪儿了？', 'How far have you driven?'],
            test: '',
            shot: '',
            cue: 'sda2e1bad6514',
          },
          {
            who: 'H',
            text: ['我们没开。', "We haven't moved."],
            test: '',
            shot: 'shen',
            cue: 's64dfb3023287',
          },
          {
            who: 'H',
            text: ['可岸上那排路灯，怎么都在往后走？', 'Why are the lights on shore sliding backwards?'],
            test: '',
            shot: 'ferry',
            cue: 's275c5903f572',
          },
        ],
        choices: [],
      },
      crew: {
        ch: 3,
        shot: 'mic10',
        name: ['西岸接应', 'Meet her on the west bank'],
        mode: 'still',
        next: 'swap',
        lines: [
          {
            who: 'C',
            text: [
              '小禾，听我说。当年开走九号的人就在你旁边。',
              'Listen. The man who drove Nine away is sitting next to you.',
            ],
            test: '',
            shot: '',
            cue: 's0e933eb4860e',
          },
          {
            who: 'H',
            text: ['你看清了？', "You're sure?"],
            test: '',
            shot: '',
            cue: 's126fca5c8659',
          },
          {
            who: 'C',
            text: ['看清了。你去找船员，别单独跟他走。', "Yes. Find the crew. Don't leave with him alone."],
            test: '',
            shot: '',
            cue: 's795d2d0b0371',
          },
          {
            who: '-',
            text: [
              '守平把车和船的去向报给现场民警。西岸有人接应。',
              'Chen tells the officers about the car and ferry. Help will meet her.',
            ],
            test: '',
            shot: '7',
            cue: '',
          },
          {
            who: 'G',
            text: ['守平，我到服务台了。孩子我看着。', "I'm at the desk. I've got Manman."],
            test: '',
            shot: '',
            cue: 's9d51c5cbc7b3',
          },
          {
            who: 'M',
            text: ['爸爸，我把那张纸的事也说了。', 'Dad, I told them about the note too.'],
            test: 'child',
            shot: 'wrist17',
            cue: 's007f9402ba19',
          },
          {
            who: 'M',
            text: ['爸爸，我能自己再去说一遍。', 'Dad, I can tell them again myself.'],
            test: '!child',
            shot: 'wrist17',
            cue: 'sd6e74f6563c2',
          },
          {
            who: 'C',
            text: ['好，跟着奶奶。', 'Okay. Stay with Gran.'],
            test: '',
            shot: '',
            cue: 's0e6ee031f221',
          },
        ],
        choices: [],
      },
      swap: {
        ch: 3,
        shot: 'ticket',
        name: ['第二趟', 'Another fare'],
        mode: 'still',
        next: 'return',
        lines: [
          {
            who: '-',
            text: ['陆峥把那张小票交还给我。', 'Lu hands me back the receipt.'],
            test: 'solo',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '我替他拉开后门。他绕过我，把手搭上了前门。',
              'I open the rear door. He goes around to the front.',
            ],
            test: '!solo',
            shot: 'front',
            cue: '',
          },
          {
            who: 'L',
            text: ['到对岸多少钱？', 'How much to the other side?'],
            test: '',
            shot: 'front',
            cue: 's8275e02ba0f5',
          },
          {
            who: 'C',
            text: ['上车。我带你去接你闺女。', "Get in. Let's pick up your daughter."],
            test: '',
            shot: '',
            cue: 'sd703cf141986',
          },
          {
            who: '-',
            text: ['这次我自己按下了计价器。', 'This time I start the meter myself.'],
            test: '',
            shot: '14',
            cue: '',
          },
        ],
        choices: [],
      },
      return: {
        ch: 4,
        shot: 'street',
        name: ['七号回程 · 西岸方向', 'Seven heads west'],
        mode: 'road:39:bridge',
        next: 'dealPhone',
        lines: [
          {
            who: 'L',
            text: [
              '前面上桥。大车走水路，咱们能早到几分钟。',
              'Take the bridge. We can beat the ferry by a few minutes.',
            ],
            test: '',
            shot: '',
            cue: 's6292a6b81a0e',
          },
          {
            who: 'C',
            text: ['把你那边玻璃关上，听听电话。', 'Roll your window up. Listen.'],
            test: '',
            shot: '',
            cue: 's6680011d496b',
          },
          {
            who: 'H',
            text: ['师父，我看见穿救生衣的人了。', 'I can see someone in a life jacket.'],
            test: '',
            shot: '',
            cue: 's65c144193ead',
          },
          {
            who: 'C',
            text: ['过去。电话别挂。', 'Go to them. Stay on the line.'],
            test: '',
            shot: '',
            cue: 's3a55d3bba720',
          },
          {
            who: 'F',
            text: ['小禾，等一下。', 'Xiaohe. Just a moment.'],
            test: '',
            shot: '',
            cue: 's7143272f2e16',
          },
          {
            who: '-',
            text: ['车门开了。风扑进话筒。', 'A door opens. Wind hits the microphone.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: [
              '前面有个停车带。靠一下，让我跟她说。',
              "There's a turnout ahead. Pull in so I can talk to her.",
            ],
            test: '',
            shot: '',
            cue: 's90747be45ecb',
          },
          {
            who: 'C',
            text: [
              '车队都在公频上。我现在就能说出那个人。',
              "The fleet's listening. I can name him on air right now.",
            ],
            test: '',
            shot: '',
            cue: 's6a2ec4c510de',
          },
          {
            who: '-',
            text: ['免提还通着。远处传来两声汽笛。', 'The line stays open. Two ship horns in the distance.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      dealPhone: {
        ch: 4,
        shot: 'shen',
        name: ['汽渡 · 一笔交易', 'On the ferry · A trade'],
        mode: 'film:21',
        next: '',
        lines: [
          {
            who: 'F',
            text: ['你爸没开九号。我可以给他作证。', "Your dad wasn't driving Nine. I'll testify."],
            test: '',
            shot: '',
            cue: 'sf7a66ae8e963',
          },
          {
            who: 'H',
            text: ['你愿意签字？', "You'll put it in writing?"],
            test: '',
            shot: '',
            cue: 'sa73b1e3b1d56',
          },
          {
            who: 'F',
            text: ['愿意。你也帮我说句话。', 'Of course. Just say something for me in return.'],
            test: '',
            shot: 'fang',
            cue: 's062dfd4aa74a',
          },
          {
            who: '-',
            text: ['方海点开录音，把手机递给她。', 'Fang starts recording and holds out his phone.'],
            test: '',
            shot: 'shen',
            cue: '',
          },
          {
            who: 'F',
            text: ['就说你拿满满逼你师父改口。', 'Say you used the girl to make Chen change his story.'],
            test: '',
            shot: '',
            cue: 's7051c59c41f9',
          },
          {
            who: 'F',
            text: [
              '你爸坐过七号，是他为了哄你放人，现编的。',
              "That ride in Seven? He made it up so you'd let her go.",
            ],
            test: '',
            shot: '',
            cue: 's85c2a65820a8',
          },
          {
            who: 'H',
            text: ['我确实让满满撒谎了。', 'I did tell Manman to lie.'],
            test: '',
            shot: '',
            cue: 'seed7387644c0',
          },
          {
            who: 'F',
            text: ['那就接着说。', 'Keep going.'],
            test: '',
            shot: '',
            cue: 'sf6919e111823',
          },
          {
            who: 'H',
            text: ['后半句，我不知道。', "The rest, I don't know."],
            test: '',
            shot: '',
            cue: 's97d23974a8d3',
          },
        ],
        choices: [
          {
            to: 'call',
            text: ['靠边，让陆峥先说', 'Pull in and let Lu speak'],
            flags: 'luCall',
            test: '!onAir',
          },
          {
            to: 'broadcast',
            text: ['继续开，打开车队公频', 'Keep going and go on air'],
            flags: 'public',
            test: '!parked',
          },
        ],
      },
      call: {
        ch: 4,
        shot: 'front',
        name: ['桥头停车带 · 父亲', 'In the turnout · Her father'],
        mode: 'still',
        next: 'callRoad',
        lines: [
          {
            who: '-',
            text: [
              '我关小电台。副驾上的人把手机拿了起来。',
              'I turn down the radio. The man beside me takes the phone.',
            ],
            test: '!rear',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '这回后座真的空了。副驾上的陆峥接过电话。',
              'The back seat really is empty this time. Lu takes the call beside me.',
            ],
            test: 'rear',
            shot: 'front',
            cue: '',
          },
          {
            who: 'L',
            text: ['小禾。你教孩子说的那几句，你自己认。', 'Xiaohe. Own up to what you made her say.'],
            test: '',
            shot: '',
            cue: 's57a6cda8fb8c',
          },
          {
            who: 'L',
            text: ['剩下的，爸不用你换。', "Don't trade anything for me."],
            test: '',
            shot: '',
            cue: 's64e03c00b92a',
          },
          {
            who: 'H',
            text: ['爸，要是他真肯签呢？', 'Dad, what if he means it?'],
            test: 'family',
            shot: 'shen',
            cue: 's24577b396476',
          },
          {
            who: 'H',
            text: ['你都听见了？', 'You heard that?'],
            test: '!family',
            shot: 'shen',
            cue: 'sacbd9e4a45c7',
          },
          {
            who: 'L',
            text: ['我连你按电梯那声都听见了。上楼去吧。', 'I even heard you call the lift. Go on up.'],
            test: '',
            shot: '',
            cue: 's8a35c7086711',
          },
          {
            who: 'H',
            text: ['门开了。', "It's here."],
            test: '',
            shot: '',
            cue: 's0f17c7aaaf13',
          },
          {
            who: '-',
            text: ['电梯合上前，方海伸过来的手缩了回去。', 'Fang pulls his hand back as the doors close.'],
            test: '',
            shot: 'ferry',
            cue: '',
          },
        ],
        choices: [],
      },
      callRoad: {
        ch: 4,
        shot: 'street',
        name: ['江桥 · 私人通话', 'Crossing · A private call'],
        mode: 'road:34:bridge',
        next: 'first',
        lines: [
          {
            who: 'H',
            text: ['你怎么还跟他坐一辆车？', 'Why are you still in his cab?'],
            test: '',
            shot: '',
            cue: 'sa034714fdd8d',
          },
          {
            who: 'L',
            text: ['刚才换了个座。现在我坐前头。', "I moved. I'm in the front now."],
            test: '',
            shot: '',
            cue: 's6c15e4662b28',
          },
          {
            who: 'H',
            text: ['你还信他？', 'You still trust him?'],
            test: '',
            shot: '',
            cue: 's27827e8503c8',
          },
          {
            who: 'L',
            text: ['他跟我说了那张排班表的事。', 'He told me about the roster.'],
            test: 'paid',
            shot: '',
            cue: 'sfbe8d4abbb0d',
          },
          {
            who: 'L',
            text: ['我在等他说完呢。', "I'm waiting for the rest of his story."],
            test: '!paid',
            shot: '',
            cue: 's93d08efe1a1b',
          },
          {
            who: 'L',
            text: ['可我也想听你亲口说，为什么挑今晚。', 'But I want to hear from you. Why tonight?'],
            test: '',
            shot: '',
            cue: 'sad066a850000',
          },
          {
            who: 'H',
            text: [
              '明天我就换车了。今晚是我最后一回交班。',
              "I'm switching cabs tomorrow. This was our last changeover.",
            ],
            test: '',
            shot: '',
            cue: 's43b5a5918557',
          },
          {
            who: '-',
            text: [
              '电梯里的信号断了半秒。再接通时，沈禾已经走上甲板。',
              'We lose the signal in the lift. When it returns, Shen is on deck.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'H',
            text: ['我怕我还舍不得走。', "I was afraid I'd end up staying."],
            test: '',
            shot: '',
            cue: 's55db70a461c3',
          },
        ],
        choices: [],
      },
      first: {
        ch: 4,
        shot: 'front',
        name: ['她为什么学车', 'Why she took the job'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'H',
            text: [
              '我跟他跑了半年，他告诉过我怎么避开每一条堵路。',
              'Six months with him. He taught me every shortcut in town.',
            ],
            test: '',
            shot: 'shift',
            cue: 'safe2e2904d4b',
          },
          {
            who: 'H',
            text: ['就没告诉我，你当年坐在他车上。', 'He never once mentioned that ride.'],
            test: '',
            shot: 'shen',
            cue: 's75ec3bdf493c',
          },
        ],
        choices: [
          {
            to: 'early',
            text: ['告诉她，接到语音之前我就认了', 'Tell her I admitted it before the message'],
            flags: 'sequence',
            test: '',
          },
          {
            to: 'listen',
            text: ['把电话留给陆峥', 'Leave the call to Lu'],
            flags: 'listen',
            test: '',
          },
        ],
      },
      early: {
        ch: 4,
        shot: '9',
        name: ['更早的一句话', 'Before the call'],
        mode: 'still',
        next: 'lower',
        lines: [
          {
            who: 'C',
            text: ['你给奶奶发那条消息之前，我就认了。', 'I admitted it before you sent Gran that message.'],
            test: '',
            shot: '',
            cue: 's2f75e9581fa9',
          },
          {
            who: 'C',
            text: ['车里就我和你爸。', 'Just your dad and me.'],
            test: '',
            shot: '',
            cue: 's0c4e452d1fa6',
          },
          {
            who: 'H',
            text: ['他能替你证明，你能替他证明。', 'He can vouch for you and you can vouch for him.'],
            test: '',
            shot: 'shen',
            cue: 's836d807eeb73',
          },
          {
            who: 'H',
            text: ['可当时，为什么只有你那一句算数？', 'So why was your word the only one that counted?'],
            test: '',
            shot: '',
            cue: 's7edb3e299e26',
          },
          {
            who: 'C',
            text: ['我到岸去讲。', "I'll tell them when we get there."],
            test: '',
            shot: '',
            cue: 'sed69c783a5bf',
          },
        ],
        choices: [],
      },
      listen: {
        ch: 4,
        shot: 'front',
        name: ['不替她说', 'Her own account'],
        mode: 'still',
        next: 'lower',
        lines: [
          {
            who: 'L',
            text: [
              '让爸爸教你怎么说，跟你教那孩子有什么两样？',
              'If I give you the words, how am I different from you?',
            ],
            test: '',
            shot: '',
            cue: 's72b6db46907c',
          },
          {
            who: 'H',
            text: ['爸，我带她走的时候，连路都想好了。', 'Dad, I even planned the route when I took her.'],
            test: '',
            shot: 'watch',
            cue: 'sd86a093ef9d1',
          },
          {
            who: 'H',
            text: ['她哭那会儿，我才想到叫警察。', 'It took her crying for me to call the police.'],
            test: '',
            shot: '',
            cue: 'sf5c422ff084d',
          },
          {
            who: 'L',
            text: ['这两句都留着。', 'Tell them both of those things.'],
            test: '',
            shot: 'front',
            cue: 's7fec3b0e9a62',
          },
        ],
        choices: [],
      },
      lower: {
        ch: 4,
        shot: 'street',
        name: ['桥下 · 沿江支路', 'Below the bridge · Riverside lane'],
        mode: 'road:28:bank',
        next: 'landing',
        lines: [
          {
            who: 'H',
            text: ['船员在我旁边。他让我在这儿等。', "I'm with the crew. I'm to wait here."],
            test: '',
            shot: '',
            cue: 's49311d9d66eb',
          },
          {
            who: 'L',
            text: ['听他的。我在下面等你。', "Stay there. I'll be waiting below."],
            test: '',
            shot: '',
            cue: 's00cf52ad550c',
          },
          {
            who: 'C',
            text: ['到岸那边有两道门。', 'There are two gates on that side.'],
            test: '',
            shot: '',
            cue: 'scf36dd021785',
          },
          {
            who: 'L',
            text: ['沿江走。我女儿从人走的那道门出来。', "Take the river road. She'll use the pedestrian gate."],
            test: '',
            shot: '',
            cue: 'sf647095200c3',
          },
          {
            who: 'C',
            text: ['你怎么知道？', 'How do you know?'],
            test: '',
            shot: '',
            cue: 's07e9aa4be28f',
          },
          {
            who: '-',
            text: [
              '车渡引道上，一排车等着下船。我把车开到人行道边。',
              'Headlights queue on the car deck. I pull in by the walkway.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['我叫她别再上那辆车了。', 'I told her not to get back in that car.'],
            test: '',
            shot: '',
            cue: 's7cba11a0fb9b',
          },
        ],
        choices: [],
      },
      broadcast: {
        ch: 4,
        shot: 'mic10',
        name: ['十五频道 · 七号', 'Channel fifteen · Seven'],
        mode: 'still',
        next: 'airRoad',
        lines: [
          {
            who: 'C',
            text: ['七号呼叫。今晚值班的，帮我做个记录。', "Seven calling. If you're on duty, log this."],
            test: '',
            shot: '',
            cue: 's6a21aac222a1',
          },
          {
            who: '-',
            text: [
              '调度室里有人停下筷子。方海车里的电台亮了。',
              "Chopsticks pause at dispatch. Fang's radio lights up.",
            ],
            test: '',
            shot: '4',
            cue: '',
          },
          {
            who: 'C',
            text: [
              '十二年前，西岸的案子，陆峥在我车上。',
              'Twelve years ago, during the robbery, Lu rode in my cab.',
            ],
            test: '',
            shot: '',
            cue: 's04ac14119a10',
          },
          {
            who: 'C',
            text: ['我看见方海从夜班箱里拿走钥匙，开走九号。', 'I saw Fang take the keys and drive Nine away.'],
            test: '',
            shot: 'fang',
            cue: 's59db2269a408',
          },
          {
            who: 'H',
            text: ['师父？你早就知道？', 'You knew all this time?'],
            test: '',
            shot: 'shen',
            cue: 's0a45f08ef966',
          },
        ],
        choices: [],
      },
      airRoad: {
        ch: 4,
        shot: 'street',
        name: ['江桥 · 全车队在听', 'Crossing · All ears'],
        mode: 'road:32:bridge',
        next: 'price',
        lines: [
          {
            who: 'F',
            text: ['七号，你先找个地方停停。', 'Seven, pull over somewhere.'],
            test: '',
            shot: '',
            cue: 'saf4bec3127b9',
          },
          {
            who: 'C',
            text: ['我在开车。你说，我听。', "I'm driving. Go ahead, I'm listening."],
            test: '',
            shot: '',
            cue: 's6d54838a117c',
          },
          {
            who: 'F',
            text: [
              '你家丫头在人家手里，你说什么我都信。',
              "With your daughter in their hands, you'd say anything.",
            ],
            test: '',
            shot: '',
            cue: 'sd05e53f116e9',
          },
          {
            who: 'C',
            text: ['她早到奶奶身边了。', "She's been safe with Gran for a while now."],
            test: '',
            shot: '',
            cue: 's4c55613e5a8b',
          },
          {
            who: 'H',
            text: ['方总，我跟船员走。', "Mr. Fang, I'm going with the crew."],
            test: '',
            shot: '',
            cue: 's64567ab5ac0f',
          },
          {
            who: 'L',
            text: ['那你当年，收了多少？', 'So what did you get paid back then?'],
            test: '',
            shot: '',
            cue: 's3b53915a3ea5',
          },
          {
            who: '-',
            text: ['送话键按着。整个频道听到了陆峥的声音。', 'The talk key is still down. Everyone hears Lu.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      price: {
        ch: 4,
        shot: 'front',
        name: ['没松手', 'Still transmitting'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: '-',
            text: ['陆峥替我按住送话键。', 'Lu holds the talk key down for me.'],
            test: 'paid',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: ['陆峥把话筒转向了我。', 'Lu turns the microphone towards me.'],
            test: '!paid',
            shot: 'mic10',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'airPaid',
            text: ['把夜班合同也讲出来', 'Tell them about the night shift'],
            flags: 'airPaid',
            test: '',
          },
          {
            to: 'airLater',
            text: ['让车队保留当年的记录', 'Ask dispatch to keep the records'],
            flags: 'archive',
            test: '',
          },
        ],
      },
      airPaid: {
        ch: 4,
        shot: 'mic10',
        name: ['十二年的夜班', 'Twelve years of nights'],
        mode: 'still',
        next: 'upper',
        lines: [
          {
            who: 'C',
            text: ['四天零工，换成了每晚都有车开。', 'Four days of casual work became a cab every night.'],
            test: '',
            shot: '',
            cue: 'sb8cc808447e1',
          },
          {
            who: 'C',
            text: ['看看七号的夜班表，从哪天起写着陈守平。', 'Check when the name Chen first appears on nights.'],
            test: '',
            shot: '',
            cue: 'sbb8099a556a6',
          },
          {
            who: 'H',
            text: ['我签第一张白班表，还是你带我去的。', 'You took me to sign my first day roster.'],
            test: '',
            shot: 'shift',
            cue: 'sa5e2b5fef3a9',
          },
          {
            who: 'H',
            text: ['那天你怎么敢让我看？', 'How could you let me look?'],
            test: '',
            shot: '',
            cue: 's356a79363b12',
          },
        ],
        choices: [],
      },
      airLater: {
        ch: 4,
        shot: 'mic10',
        name: ['交班簿', 'The duty book'],
        mode: 'still',
        next: 'upper',
        lines: [
          {
            who: 'C',
            text: ['值班的，旧交班簿别动。等人来取。', 'Dispatch, leave the old duty books for the officers.'],
            test: '',
            shot: '',
            cue: 's4cf2d3080487',
          },
          {
            who: 'L',
            text: ['你跟我说的那句，怎么又省了？', 'Why leave out what you told me?'],
            test: 'paid',
            shot: 'front',
            cue: 's075b57dc90ba',
          },
          {
            who: 'L',
            text: ['七号，你的账倒是一直没报过。', "Seven, still haven't heard your figures."],
            test: '!paid',
            shot: 'front',
            cue: 's341f1b7e7020',
          },
          {
            who: 'F',
            text: ['记错就说记错。没人笑话你。', "Say you got it wrong. No one's going to laugh."],
            test: '',
            shot: '',
            cue: 's67cae77c5096',
          },
        ],
        choices: [],
      },
      upper: {
        ch: 4,
        shot: 'street',
        name: ['高架 · 车队入口', 'Overpass · Fleet entrance'],
        mode: 'road:29:works',
        next: 'landing',
        lines: [
          {
            who: 'F',
            text: [
              '惯例，夜班车直接进场。你知道该走哪边。',
              'Night cars go straight to the yard. You know the way.',
            ],
            test: '',
            shot: '',
            cue: 's158fb2fd01f2',
          },
          {
            who: 'C',
            text: ['今天不了。我到西岸接个人。', "Not tonight. I'm picking someone up on the west bank."],
            test: '',
            shot: '',
            cue: 's8ef806b78a50',
          },
          {
            who: 'H',
            text: ['我跟船员在一起。我们走客梯。', "I'm with the crew. We'll use the passenger stairs."],
            test: '',
            shot: '',
            cue: 'sa0279ff84220',
          },
          {
            who: 'L',
            text: ['她认得你的车。亮着灯。', 'She knows your cab. Leave the light on.'],
            test: '',
            shot: '',
            cue: 's4baa82ed933c',
          },
          {
            who: '-',
            text: ['车队频道依次响起七号的呼号。', 'One by one the drivers call for Seven.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      landing: {
        ch: 4,
        shot: 'ferry',
        name: ['同一片岸', 'The same shore'],
        mode: 'still',
        next: 'west',
        lines: [
          {
            who: '-',
            text: ['渡船靠岸时，两排车灯先后亮了起来。', 'The ferry docks. Two rows of headlights come on.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['十二年前，我下车往前跑。', 'Twelve years ago I got out and ran.'],
            test: '',
            shot: 'front',
            cue: 's45dc9ab0577c',
          },
          {
            who: 'L',
            text: [
              '以为谁先跑到，谁就是去接人的那个。',
              "I thought if I reached her first, I'd be the one picking her up.",
            ],
            test: '',
            shot: '',
            cue: 's8f02435e0c9c',
          },
          {
            who: '-',
            text: [
              '沈禾从客梯上下来。她身边站着两位船员。',
              'Shen comes down the stairs between two crew members.',
            ],
            test: '',
            shot: '11',
            cue: '',
          },
        ],
        choices: [],
      },
      west: {
        ch: 5,
        shot: 'street',
        name: ['西岸 · 接人', 'West bank · Pickup'],
        mode: 'road:32:quay',
        next: 'breath',
        lines: [
          {
            who: 'L',
            text: ['人行口往前一点。她在找这边的灯。', "Past the pedestrian gate. She's looking for our light."],
            test: '',
            shot: '',
            cue: 's12f144d836fc',
          },
          {
            who: 'H',
            text: ['我看见七号了。', 'I see Seven.'],
            test: '',
            shot: '',
            cue: 'sd76d66fbf618',
          },
          {
            who: 'C',
            text: ['车多。你站着别动。', 'Too many cars. Stay where you are.'],
            test: '',
            shot: '',
            cue: 'sca7f59893752',
          },
          {
            who: 'H',
            text: ['师父，你知道我为什么一开始敢找方海吗？', 'You know why I went to Fang in the first place?'],
            test: '',
            shot: '',
            cue: 's1e55a4dd3460',
          },
          {
            who: 'H',
            text: ['你说过，你这辈子最该谢谢的人就是他。', 'You said he was the man you owed everything to.'],
            test: '',
            shot: '',
            cue: 's1829f95a45c0',
          },
          {
            who: 'C',
            text: ['这句我倒没说假话。', 'That much was true.'],
            test: '',
            shot: '',
            cue: 's3e70819d637c',
          },
          {
            who: '-',
            text: [
              '一道车灯扫过。陆峥下车，父女俩隔着车顶看见了彼此。',
              'Headlights sweep by. Lu steps out. They see each other over the roof.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      breath: {
        ch: 5,
        shot: '11',
        name: ['隔着车顶', 'Across the roof'],
        mode: 'still',
        next: 'report',
        lines: [
          {
            who: 'H',
            text: ['爸，我带走那个小孩，你知道了吧？', 'You know I took that little girl, Dad?'],
            test: '',
            shot: '',
            cue: 's5885fc4c67a8',
          },
          {
            who: 'L',
            text: ['知道。我已经告诉警察了。', "Yes. I've told the police."],
            test: '',
            shot: 'lu',
            cue: 's15bc4487a9a1',
          },
          {
            who: 'H',
            text: ['你亲口说的？', 'You told them yourself?'],
            test: '',
            shot: '',
            cue: 'sd2093ed631b5',
          },
          {
            who: 'L',
            text: ['嗯。该我说的那部分。', 'Yes. The part I knew.'],
            test: '',
            shot: '',
            cue: 'sab61b6700fc2',
          },
          {
            who: 'H',
            text: ['那剩下的我去说。', "I'll tell them the rest."],
            test: '',
            shot: 'shen',
            cue: 'scdf2e5397f23',
          },
          {
            who: '-',
            text: [
              '方海的车被引到另一条通道。码头值班室亮着灯。',
              "Fang's car is guided into a separate lane. The dock office is lit.",
            ],
            test: '',
            shot: 'bank17',
            cue: '',
          },
        ],
        choices: [],
      },
      report: {
        ch: 5,
        shot: '3',
        name: ['值班室', 'Dock office'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'H',
            text: [
              '我没等到他改口，就把地址报出去了。',
              'I sent our location without waiting for him to change his answer.',
            ],
            test: '',
            shot: '',
            cue: 'sbbcbe0510c1d',
          },
          {
            who: 'H',
            text: [
              '我让满满念的那张纸，在东岸。你们可以去拿。',
              'The note I gave Manman is on the east bank. You can get it.',
            ],
            test: '',
            shot: 'watch',
            cue: 's8376aa8f722b',
          },
          {
            who: 'H',
            text: [
              '方海还让我说，我师父是为了换人，才编出那趟车。',
              'Fang wanted me to say Chen invented that ride to get her back.',
            ],
            test: '',
            shot: '',
            cue: 's1f00b7388f89',
          },
          {
            who: 'C',
            text: ['你怎么回的？', 'What was your answer?'],
            test: '',
            shot: '',
            cue: 'sb6f5d548b72b',
          },
          {
            who: 'H',
            text: ['我说我不知道。', "I said I didn't know."],
            test: '',
            shot: '',
            cue: 's23e6780d3eca',
          },
        ],
        choices: [
          {
            to: 'walk',
            text: ['沈禾留下说明，送陆峥去车队', 'Leave Shen with the crew and drive Lu'],
            flags: 'withLu',
            test: '',
          },
          {
            to: 'partner',
            text: ['带沈禾去取七号交班记录', "Take Shen to get Seven's records"],
            flags: 'withShen',
            test: '',
          },
        ],
      },
      walk: {
        ch: 5,
        shot: 'front',
        name: ['两个证人', 'Two witnesses'],
        mode: 'still',
        next: 'pair',
        lines: [
          {
            who: 'L',
            text: ['借我再坐一段，去车队取记录。', 'One last ride to the depot for the records.'],
            test: '',
            shot: '',
            cue: 's3d38c99fda57',
          },
          {
            who: 'C',
            text: ['这回打表吗？', 'Meter on?'],
            test: '',
            shot: '',
            cue: 'sb97c0d5bc228',
          },
          {
            who: 'L',
            text: ['打。别再替我省钱了。', "Yes. Don't save me any more money."],
            test: '',
            shot: '',
            cue: 'sb47979366204',
          },
          {
            who: 'H',
            text: ['我留在这里，跟他们说满满的事。', "I'll stay here and tell them about Manman."],
            test: '',
            shot: '11',
            cue: 's66a989033f89',
          },
        ],
        choices: [],
      },
      partner: {
        ch: 5,
        shot: 'shift',
        name: ['最后一次交班', 'The last changeover'],
        mode: 'still',
        next: 'team',
        lines: [
          {
            who: 'H',
            text: [
              '车号换过，班次的存根按年放。只有我还知道放哪儿。',
              "New cars, old shift slips. I know where they're kept.",
            ],
            test: '',
            shot: '',
            cue: 'sb8bf5c276a02',
          },
          {
            who: 'L',
            text: ['小禾，先把你带走小满的事说完。', 'Tell them everything about Manman first.'],
            test: '',
            shot: 'lu',
            cue: 's04103109a899',
          },
          {
            who: 'H',
            text: ['说完了。工作人员跟在咱们后面。', "I did. An officer's following us."],
            test: '',
            shot: '',
            cue: 's131255d20a70',
          },
          {
            who: 'H',
            text: [
              '师父，我还坐后边。跟学车那会儿一样。',
              "I'll sit in the back. Just like when I was learning.",
            ],
            test: '',
            shot: '',
            cue: 's52c4bdeea39f',
          },
        ],
        choices: [],
      },
      pair: {
        ch: 5,
        shot: 'street',
        name: ['车队方向 · 两个人', 'To the depot · Two men'],
        mode: 'road:33:yard',
        next: 'copy',
        lines: [
          {
            who: 'L',
            text: ['还留着我那张票吗？', 'Still got my receipt?'],
            test: 'solo',
            shot: '',
            cue: 'sbe754ccd5a3b',
          },
          {
            who: 'C',
            text: ['在遮阳板里。', 'In the visor.'],
            test: 'solo',
            shot: '',
            cue: 's9eaba4027b24',
          },
          {
            who: 'L',
            text: ['你当着孩子的面，说我在你车上。', 'You told your girl I was in your cab.'],
            test: 'openTruth',
            shot: '',
            cue: 'sda5b6306fcd9',
          },
          {
            who: 'L',
            text: ['你跟她说车上没人，我又坐回去了。', 'You said you were alone. I got back in anyway.'],
            test: 'stayed',
            shot: '',
            cue: 's980a63779736',
          },
          {
            who: 'C',
            text: ['你在服务台等谁？', 'Who were you waiting for at the desk?'],
            test: '',
            shot: '',
            cue: 'sb5b824233933',
          },
          {
            who: 'L',
            text: ['等那个小姑娘过来说，她没见过我。', "For the little girl to say she'd never seen me."],
            test: '',
            shot: '',
            cue: 'sf40ff4dd85f3',
          },
          {
            who: 'L',
            text: ['结果她真敢过来。', 'She came right up to me.'],
            test: 'child',
            shot: '',
            cue: 'sb24b4a326592',
          },
          {
            who: 'L',
            text: ['结果你先开了口。', 'And you spoke first.'],
            test: '!child',
            shot: '',
            cue: 'sa8667a91e2f8',
          },
          {
            who: '-',
            text: [
              '陆峥把窗降下来。对面那辆车里，有个和沈禾年纪相仿的司机。',
              'Lu rolls down his window. A driver about his daughter’s age passes us.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['我出狱那天，女儿在门口等过我。', 'My daughter waited outside when they released me.'],
            test: '',
            shot: '',
            cue: 's171c0a29bb78',
          },
          {
            who: 'L',
            text: [
              '后来她说，看我出来了，她就躲到了车里。',
              'She said when she saw me come out, she hid in her car.',
            ],
            test: '',
            shot: '',
            cue: 's68a7e1050995',
          },
          {
            who: 'C',
            text: ['她今天没躲。', "She didn't hide tonight."],
            test: '',
            shot: '',
            cue: 's039ef11749f7',
          },
        ],
        choices: [],
      },
      team: {
        ch: 5,
        shot: 'street',
        name: ['车队方向 · 徒弟', 'To the depot · My apprentice'],
        mode: 'road:34:town',
        next: 'copy',
        lines: [
          {
            who: 'H',
            text: [
              '没告诉你我爸是谁以前，我想着，先跟你学会开车。',
              'Before I told you who Dad was, I wanted to learn to drive.',
            ],
            test: '',
            shot: '',
            cue: 's20029681ad3f',
          },
          {
            who: 'C',
            text: ['那以后呢？', 'And then?'],
            test: '',
            shot: '',
            cue: 'sdde440bef62b',
          },
          {
            who: 'H',
            text: [
              '以后我看见你每天收车，都把零钱放在烟盒里。',
              'Then I watched you put the loose change in a cigarette box every night.',
            ],
            test: '',
            shot: '',
            cue: 's536dae33daa2',
          },
          {
            who: 'H',
            text: ['我爸当年也这样。', 'Dad used to do that.'],
            test: '',
            shot: '',
            cue: 's0731549def34',
          },
          {
            who: 'C',
            text: ['九号教给我的。', 'Nine taught me.'],
            test: '',
            shot: '',
            cue: 's7a4366cc1a9d',
          },
          {
            who: 'H',
            text: ['你们早就认识？', 'You knew him?'],
            test: '',
            shot: '',
            cue: 's29adabbecbaf',
          },
          {
            who: 'C',
            text: ['他带过我一趟。你爸可能都不记得了。', 'He showed me the ropes once. He probably forgot.'],
            test: '',
            shot: '',
            cue: 's34970c44171e',
          },
          {
            who: 'H',
            text: ['那你当年凭什么说车上没人？', 'How could you tell them the cab was empty?'],
            test: '',
            shot: '',
            cue: 'sc363575a47bd',
          },
          {
            who: 'C',
            text: ['前面就是我签字的地方。', "Just ahead. That's where I signed."],
            test: '',
            shot: '',
            cue: 'sea9d47a68057',
          },
        ],
        choices: [],
      },
      copy: {
        ch: 5,
        shot: 'locker17',
        name: ['留底', 'The carbon copy'],
        mode: 'still',
        next: 'before',
        lines: [
          {
            who: '-',
            text: [
              '值班员当着民警的面打开档案柜。那张排班表留了底。',
              "Dispatch opens the cabinet for the officers. There's a carbon copy.",
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '七号夜班，陈守平。生效日期是守平签字的第二天。',
              'Seven, nights, Chen Shouping. Effective the day after he signed.',
            ],
            test: '',
            shot: 'ticket',
            cue: '',
          },
          {
            who: 'H',
            text: [
              '我进门的时候你让我先看车，最后看人。',
              'You taught me to check the cab before I looked at the driver.',
            ],
            test: 'withShen',
            shot: 'shift',
            cue: 's123413ac28e4',
          },
          {
            who: 'L',
            text: ['这张纸等我，比你们等得都久。', 'That piece of paper waited longer than any of you.'],
            test: 'withLu',
            shot: 'front',
            cue: 's090302d1b988',
          },
          {
            who: '-',
            text: [
              '十二年前答应替他回的电话，到今天才算有了下文。',
              'Twelve years later, my promise at the payphone finally means something.',
            ],
            test: 'booth',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: [
              '原来，没到车行，方海就在教我怎么说了。',
              'I remember Fang coaching me on the road, before I even reached the depot.',
            ],
            test: 'boss',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: [
              '存根随记录带走。两岸的通话各有一份笔录。',
              'The copy goes with the other records. Calls from both banks are logged.',
            ],
            test: '',
            shot: '7',
            cue: '',
          },
        ],
        choices: [],
      },
      before: {
        ch: 5,
        shot: 'street',
        name: ['最后一程 · 询问室', 'Last ride · The interview'],
        mode: 'road:30:bank',
        next: 'write',
        lines: [
          {
            who: 'G',
            text: ['满满睡着了。你别急着往家赶。', "Manman's asleep. Don't rush home."],
            test: '',
            shot: '',
            cue: 's38859b7a891a',
          },
          {
            who: 'C',
            text: ['妈，我可能得换个活儿。', 'Ma, I might need a different job.'],
            test: '',
            shot: '',
            cue: 's4dbc8c48d413',
          },
          {
            who: 'G',
            text: ['你自己的事，别回来问孩子。', "That's your business. Don't come home and ask the child."],
            test: '',
            shot: '',
            cue: 's3c62ce98a569',
          },
          {
            who: '-',
            text: [
              '手机屏幕暗了下去。转过弯，就是当年做笔录的地方。',
              'The screen fades. Around the corner is the place I gave my statement.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'C',
            text: ['我那时候二十三岁。', 'I was twenty-three.'],
            test: '',
            shot: '',
            cue: 's8a7f02615a60',
          },
          {
            who: 'C',
            text: ['在这里坐了十分钟。', 'Ten minutes in that room.'],
            test: '',
            shot: '',
            cue: 'sa186576fc259',
          },
          {
            who: 'C',
            text: ['出来，七号就是我的了。', 'When I got out, Seven was mine.'],
            test: '',
            shot: '',
            cue: 's6d3e68d95758',
          },
        ],
        choices: [],
      },
      write: {
        ch: 5,
        shot: 'ticket',
        name: ['正式陈述', 'On the record'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: '-',
            text: ['十二年前，你在问话笔录上签过一次名。', 'Twelve years ago, you signed a statement here.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '众人听过的夜班交易，写不写都有人知道。',
              "The whole fleet heard about the deal. They won't forget.",
            ],
            test: 'airPaid',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: ['陆峥知道你拿过什么。他在隔壁等着。', "Lu knows what you got. He's waiting next door."],
            test: 'paid !airPaid',
            shot: 'lu',
            cue: '',
          },
          {
            who: '-',
            text: [
              '你在公频里说过的那句话，已经记进了值班簿。',
              'Your words on air are already in the duty log.',
            ],
            test: 'public !airPaid !paid',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: [
              '笔放在右手边。这一次，没人替你把话写好。',
              "The pen is on your right. This time nobody's written your words for you.",
            ],
            test: '',
            shot: 'ticket',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'full',
            text: ['全写。乘客、九号钥匙，还有换来的夜班', 'Sign it all. Lu, the keys and the night shift.'],
            flags: 'full',
            test: '',
          },
          {
            to: 'part',
            text: ['只签陆峥上过车，不解释夜班', 'Sign for the ride only. Leave out the deal.'],
            flags: 'part',
            test: '',
          },
          {
            to: 'deny',
            text: ['推回笔录，拒绝更正', 'Push the statement back unchanged'],
            flags: 'deny',
            test: '',
          },
        ],
      },
      full: {
        ch: 5,
        shot: '9',
        name: ['我拿过什么', 'What I took'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'C',
            text: [
              '我载过陆峥。方海取了钥匙，开走了九号。',
              'Lu rode with me. Fang took the keys and drove Nine away.',
            ],
            test: '',
            shot: '',
            cue: 's38c7eeec6f50',
          },
          {
            who: 'C',
            text: ['七号夜班，是我拿假话换的。', 'I bought nights on Seven with a lie.'],
            test: '',
            shot: '',
            cue: 'sffb7d752a3f2',
          },
          {
            who: '-',
            text: ['这一次，纸的两面都写满了。', 'This time the writing fills both sides.'],
            test: '',
            shot: 'ticket',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'e1',
            text: ['开门，叫陆峥进来', 'Open the door for Lu'],
            flags: '',
            test: 'luCall',
          },
          {
            to: 'e2',
            text: ['把七号钥匙留在桌上', "Leave Seven's keys on the table"],
            flags: '',
            test: 'public',
          },
        ],
      },
      part: {
        ch: 5,
        shot: '9',
        name: ['我只签这句', "I'll sign this much"],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'C',
            text: ['陆峥当时坐的车是七号。我愿意更正这一句。', 'Lu was in Seven. I will correct that much.'],
            test: '',
            shot: '',
            cue: 's7d49f0bb60d4',
          },
          {
            who: 'C',
            text: ['至于我得了什么，我没什么想说的。', "As to what I got, I've nothing to say."],
            test: '',
            shot: '',
            cue: 's50c812d739aa',
          },
          {
            who: '-',
            text: [
              '公频里的话仍在记录里。签名停在第一行。',
              'The radio log remains. My signature stops at the first line.',
            ],
            test: 'public',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: ['隔壁的脚步声停在门外。', 'Footsteps stop outside my door.'],
            test: 'luCall',
            shot: '3',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'e3',
            text: ['起身，往门口走', 'Get up and go to the door'],
            flags: '',
            test: 'luCall',
          },
          {
            to: 'e4',
            text: ['回交班场等白班', 'Wait at the depot for the day shift'],
            flags: '',
            test: 'public',
          },
        ],
      },
      deny: {
        ch: 5,
        shot: 'ticket',
        name: ['交白卷', 'Left blank'],
        mode: 'still',
        next: '',
        lines: [
          {
            who: 'C',
            text: ['我今天不签了。', "I won't sign today."],
            test: '',
            shot: '',
            cue: 'sd6049afada17',
          },
          {
            who: '-',
            text: [
              '只有纸被推了回去。陆峥和沈禾各自的笔录还在。',
              'Only the paper goes back. Lu and Shen have made their statements.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: ['那一晚的电台记录也还在。', 'The radio log survives as well.'],
            test: 'public',
            shot: 'mic10',
            cue: '',
          },
        ],
        choices: [
          {
            to: 'e5',
            text: ['去车边等他们', 'Wait for them at the cab'],
            flags: '',
            test: 'luCall',
          },
          {
            to: 'e6',
            text: ['回七号，打开电台', 'Return to Seven. Turn on the radio.'],
            flags: '',
            test: 'public',
          },
        ],
      },
      e1: {
        ch: 5,
        shot: '11',
        name: ['我来接你', 'My turn to pick you up'],
        mode: 'end:17',
        next: '',
        lines: [
          {
            who: '-',
            text: [
              '数月后，重查确认方海参与劫案。陆峥获判无罪，守平为假证承担后果。',
              "Months later, the new investigation confirms Fang's role. Lu is acquitted. Chen answers for his false statement.",
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '法院门外，沈禾来接父亲。陆峥习惯性地走到后车门。',
              'Outside court, Shen pulls up. Lu heads for the rear door out of habit.',
            ],
            test: '',
            shot: 'ticket',
            cue: '',
          },
          {
            who: 'H',
            text: ['爸，坐前头。', 'Dad. Sit up front.'],
            test: '',
            shot: 'front',
            cue: 's4a5af4fa5f0f',
          },
        ],
        choices: [],
      },
      e2: {
        ch: 5,
        shot: 'shift',
        name: ['收车', 'Off duty'],
        mode: 'end:17',
        next: '',
        lines: [
          {
            who: '-',
            text: [
              '重查确认方海参与劫案。陆峥获判无罪，守平为假证承担后果。',
              "The investigation confirms Fang's role. Lu is acquitted. Chen answers for his false statement.",
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: '-',
            text: [
              '交还七号那天，门口有人按了一声喇叭。',
              'The day I handed back Seven, someone sounded a horn outside.',
            ],
            test: '',
            shot: '13',
            cue: '',
          },
          {
            who: 'M',
            text: ['爸，奶奶叫的车。我给你留了个座。', 'Dad, Gran called a cab. I saved you a seat.'],
            test: '',
            shot: '0',
            cue: 'sf9bf8382713e',
          },
          {
            who: '-',
            text: ['这一次，回家的路从后排望出去。', 'This time I see the road home from the back.'],
            test: '',
            shot: '',
            cue: '',
          },
        ],
        choices: [],
      },
      e3: {
        ch: 5,
        shot: '3',
        name: ['到站', 'End of the line'],
        mode: 'end:15',
        next: '',
        lines: [
          {
            who: '-',
            text: [
              '案子还在查。父女俩并肩进了接待室。',
              'The investigation continues. Father and daughter enter the office side by side.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['守平，门我给你留着。', "Shouping, I'll hold the door for you."],
            test: '',
            shot: 'lu',
            cue: 'sff3fd4208e89',
          },
          {
            who: '-',
            text: ['我没动。门在我面前慢慢合上。', 'I stand still. The door slowly closes in front of me.'],
            test: '',
            shot: '7',
            cue: '',
          },
        ],
        choices: [],
      },
      e4: {
        ch: 5,
        shot: 'shift',
        name: ['夜班', 'Night shift'],
        mode: 'end:15',
        next: '',
        lines: [
          {
            who: 'H',
            text: ['明天白班，找别人接吧。', "Find someone else for tomorrow's day shift."],
            test: '',
            shot: '',
            cue: 'sd79ec69834f8',
          },
          {
            who: '-',
            text: [
              '沈禾把钥匙交回调度台。车队交出了当晚的记录。',
              'Shen returns her keys. Dispatch turns in the radio log.',
            ],
            test: '',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: [
              '调查还没结束。天亮了，七号没人来接。',
              'The case remains open. At dawn, no one comes for Seven.',
            ],
            test: '',
            shot: '13',
            cue: '',
          },
        ],
        choices: [],
      },
      e5: {
        ch: 5,
        shot: 'lu',
        name: ['另叫一辆', 'Another cab'],
        mode: 'end:15',
        next: '',
        lines: [
          {
            who: '-',
            text: [
              '陆峥说出了带走满满的人。沈禾没有替方海作证。',
              'Lu named the person who took Manman. Shen refused to speak for Fang.',
            ],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'L',
            text: ['小禾，咱们另叫一辆。', "Xiaohe, let's get another cab."],
            test: '',
            shot: '',
            cue: 'sf58554ae5a84',
          },
          {
            who: '-',
            text: [
              '案子还在查。我翻亮了空车灯，他们谁也没上来。',
              'The case is still open. I switch on the vacant light. Neither gets in.',
            ],
            test: '',
            shot: '14',
            cue: '',
          },
        ],
        choices: [],
      },
      e6: {
        ch: 5,
        shot: 'wrist17',
        name: ['空车', 'Empty Cab'],
        mode: 'end:16',
        next: '',
        lines: [
          {
            who: '-',
            text: ['天快亮时，工作人员再去问满满。', 'Just before dawn, an officer speaks to Manman again.'],
            test: '',
            shot: '',
            cue: '',
          },
          {
            who: 'M',
            text: ['刚才那句不对，我想重说。', 'I got that bit wrong. Can I say it again?'],
            test: '',
            shot: '',
            cue: 'sa794ec12fc12',
          },
          {
            who: '-',
            text: [
              '调查还在继续。电台有人问，七号，车上几个人？',
              'The inquiry goes on. Dispatch calls. Seven, how many in your cab?',
            ],
            test: '',
            shot: 'mic10',
            cue: '',
          },
          {
            who: '-',
            text: ['我看了很久后视镜。', 'I look at the mirror for a long time.'],
            test: '',
            shot: '2',
            cue: '',
          },
        ],
        choices: [],
      },
    },
    LEN = {
      s7581f4bb09d9: 4.309,
      s70662091dd7d: 1.39,
      s1b839de77183: 1.951,
      sc252d06e3f36: 1.024,
      s5e13649294a1: 1.834,
      s5a1c77773322: 2.24,
      s27374d42352b: 2.376,
      s9102abb8ec89: 3.245,
      s266dad889ad0: 2.183,
      s7eb3cf21dab7: 0.714,
      s9e4d4d1f8dec: 2.24,
      s8487d0eb50b8: 0.598,
      scf2e910d557a: 3.091,
      s033ddb30b802: 2.685,
      sf631d5ffbc90: 2.57,
      s415f442d2084: 3.69,
      saea14964c741: 3.458,
      s2945a3aee981: 2.125,
      s9f7c9234ef2f: 4.791,
      s551fa19757e7: 2.376,
      s3ee5fd21188c: 2.453,
      s4489153156be: 2.067,
      se244180992b7: 2.163,
      s427c80b01f7c: 2.685,
      sf206b8837bf1: 0.656,
      sa2679c2c664d: 1.682,
      s58a8f05862dd: 1.931,
      sb11f6615670b: 2.724,
      s235ac856979f: 2.956,
      s5e78cba88b5a: 3.632,
      sf2fbeb119a91: 2.474,
      sf751a615b769: 3.362,
      s01be7189a1a6: 2.318,
      sa3c84abbbd6d: 2.106,
      s0e6f3f695b23: 2.685,
      s243d838fad8f: 3.245,
      sb7e915b93dcc: 1.429,
      s7cf92065cb9c: 0.965,
      s889ef2546fc1: 1.39,
      sf6df4591ed1a: 4.135,
      se7584a3fe748: 2.183,
      sb3becc768fef: 2.685,
      sa6b1ce4d1f94: 2.26,
      s598795afc3d8: 3.072,
      sa1f0bf590e42: 2.859,
      sa76693119a73: 3.903,
      s6382003e44ac: 1.815,
      s67d1be369bce: 1.158,
      s496c4636ffd4: 1.024,
      se1ede04e44b8: 1.139,
      s33869dd74477: 3.17,
      sd76d28c4d485: 1.564,
      s01e7ef9c0301: 2.474,
      s7891ec355e51: 3.632,
      sfbc5fa6cf5c3: 2.183,
      s6e8981d42c2a: 4.289,
      s105f25197f0f: 1.468,
      s3fb34e1ef39d: 2.685,
      s3a556f3c3cfe: 3.574,
      sdcca869c4eb6: 3.072,
      se1e00745a2d0: 2.125,
      sb03b649ff65e: 1.874,
      s07faeb0f4df8: 2.24,
      sbc7e7ca92c09: 2.395,
      s18b18b6302ba: 4.309,
      sdb7f744b3e9e: 2.859,
      s4e6b6bcea2df: 1.564,
      s5deebb6aae7e: 3.245,
      se4189189e0f1: 1.021,
      s14bd4353a9c0: 3.864,
      s830405c583ab: 2.994,
      s7be5033bd8a5: 3.072,
      sa41ff1d36581: 1.062,
      sb74f93f300ed: 1.893,
      s8df566acd0fd: 4.811,
      sa11d671471b4: 1.564,
      s3b911e57992e: 1.893,
      s81b8be4360c3: 0.986,
      sf9168a8ff018: 2.646,
      se855ca0ccdd1: 2.125,
      s973139bd75b3: 0.85,
      s79ca480f3278: 2.434,
      sab20e6497065: 1.158,
      s4ca6cdd25506: 3.458,
      sdbb96cf1bf5c: 3.555,
      s067ff6fdd283: 1.545,
      s39e2c075c089: 2.125,
      s0f23252e5606: 1.024,
      s9ed88fa7f76f: 1.854,
      s68691844c8b4: 3.438,
      s1b1690fd8326: 1.603,
      s2c203ef994ed: 3.864,
      sde04891fc2b8: 1.815,
      s228d478b655a: 3.651,
      s684e833a673b: 2.511,
      s6a1557139c55: 1.024,
      sff9819118c7a: 0.791,
      s03d51280e425: 1.603,
      s819d7cdfda62: 3.883,
      s6ac095310163: 2.009,
      sef95c6db5603: 2.357,
      s83c0e9aaad3c: 2.299,
      s39712dcbd5ae: 3.323,
      s891911238173: 1.197,
      s058376f78e60: 3.438,
      s08cdebc94e85: 2.202,
      s46a49087a982: 1.7,
      s9b6ac29cc1b8: 2.627,
      s0fad0399e3c6: 2.531,
      s3072d53c3ce7: 1.951,
      sa2597a418871: 2.724,
      s38564dee7ad5: 2.009,
      s1279d8cac5a8: 2.357,
      s7a113dd7d0d0: 3.207,
      s9cb4c90ad43d: 2.453,
      sbf9c05b05b89: 1.429,
      sf25d13e3a074: 1.815,
      s6f4622d9642c: 1.757,
      sa4cc0e465ceb: 2.395,
      s4e7942305063: 1.313,
      s8d32ccc3fc16: 2.724,
      sd835e5ed547d: 3.632,
      sbd437c7097f4: 1.506,
      s1e315ce5f230: 1.989,
      se532e05821f0: 4.56,
      s787bfc46dab3: 1.468,
      s74ed7cc73ba5: 2.26,
      s639f073e8394: 1.583,
      s8359528804db: 0.598,
      s8e14ff47837b: 4.076,
      s21d4161514ae: 2.608,
      sb4d61211e155: 3.381,
      s139c3e1828a9: 0.676,
      s80a606677c89: 4.366,
      s1287ecb0b52e: 1.236,
      sdbd6e8c9a68d: 2.936,
      se7b3aba2c0b7: 2.163,
      se313ba9349c6: 2.55,
      sa8bde3481d16: 3.4,
      s306f09baead1: 1.352,
      s66b9ccf6a2df: 5.506,
      s3fd43f3b5d61: 1.468,
      s3e46b20f77ff: 2.627,
      s007ec73cc686: 1.487,
      s980dd54e563c: 2.202,
      s4b3bd3f4663a: 2.048,
      s8c5c40e0c081: 1.004,
      s2e753ff87b05: 1.158,
      sca77ac087227: 1.043,
      s779dec0a2ed6: 2.318,
      scbc6c8c9c0ff: 2.221,
      saa8ed1fa95d4: 2.782,
      s0569c452811c: 2.048,
      s27ebe149b58d: 0.986,
      se893dd82a416: 2.337,
      s40a5a00f8260: 2.873,
      s03e0ded720ca: 0.791,
      se0090c120228: 4.463,
      s101027a06485: 1.101,
      s278fcb32db9e: 1.622,
      s1807bfab7175: 1.178,
      s37bffcf0ba7c: 3.438,
      s0f2c1a323d93: 3.245,
      sa9a5e8e1b8f4: 3.226,
      s8e42a27cbbb2: 1.255,
      sad7ff0d464d4: 2.163,
      sb4cfedce5d64: 3.999,
      s85feef756423: 2.202,
      sd52542c1e29f: 2.474,
      s793fefee31e5: 1.912,
      s182e1999a3cb: 3.187,
      saaa722aafecf: 1.294,
      sc218fe460100: 2.839,
      s8e51828aaec7: 1.874,
      s66c9c2201658: 2.879,
      sf8eb3ffa5868: 1.062,
      sfa10e87a6293: 4.617,
      s863677fb64cf: 3.052,
      sa866c6b07336: 2.009,
      sa41fbdb66d1f: 3.11,
      s5424fdd436fc: 3.17,
      s43bda2f53d09: 2.588,
      s3dc825f7147a: 1.101,
      sd69ce2b8b8fa: 0.54,
      se6780e0077fb: 1.564,
      s9f49ea8d628f: 2.048,
      s0c5bf44a0ca8: 2.743,
      s564250de86d0: 2.318,
      s8f57c9bb74f6: 1.12,
      s072b0bf628d3: 2.82,
      sbd69408c7cbe: 1.043,
      s1a9c84f57173: 2.086,
      sddab188a7081: 2.666,
      sd0785a34576d: 2.395,
      sf41b4d25c68b: 2.994,
      sd7f811c37697: 2.414,
      s8642b6cd3d08: 2.106,
      se0e36204ec08: 2.299,
      s3fbaa28c0f20: 1.893,
      se42c985189cf: 2.608,
      saaf6b4e019a5: 1.951,
      sfc05adc2c5ce: 1.564,
      sb58bc32ab860: 3.033,
      s4af2c8f4731d: 1.139,
      s92337509abc0: 1.409,
      sf36ce8d604ab: 3.304,
      sbedb74a651b3: 2.685,
      s9e052e623915: 3.304,
      s0657309ca3c6: 3.574,
      s9a6355ce3ae5: 0.695,
      s49a8ce1f92c7: 0.463,
      s00eebd82ee86: 1.487,
      sbf2d6a21d9c8: 3.709,
      sda2e1bad6514: 1.043,
      s64dfb3023287: 0.753,
      s275c5903f572: 2.608,
      s0e933eb4860e: 4.85,
      s126fca5c8659: 0.753,
      s795d2d0b0371: 3.11,
      s9d51c5cbc7b3: 3.535,
      s007f9402ba19: 2.994,
      sd6e74f6563c2: 2.608,
      s0e6ee031f221: 1.506,
      s8275e02ba0f5: 1.12,
      sd703cf141986: 2.28,
      s6292a6b81a0e: 3.535,
      s6680011d496b: 2.337,
      s65c144193ead: 2.859,
      s3a55d3bba720: 1.931,
      s7143272f2e16: 1.719,
      s90747be45ecb: 2.782,
      s6a2ec4c510de: 3.13,
      sf7a66ae8e963: 2.762,
      sa73b1e3b1d56: 0.927,
      s062dfd4aa74a: 2.453,
      s7051c59c41f9: 2.492,
      s85c2a65820a8: 4.309,
      seed7387644c0: 1.622,
      sf6919e111823: 1.197,
      s97d23974a8d3: 1.854,
      s57a6cda8fb8c: 3.342,
      s64e03c00b92a: 1.951,
      s24577b396476: 2.588,
      sacbd9e4a45c7: 1.062,
      s8a35c7086711: 2.627,
      s0f17c7aaaf13: 0.81,
      sa034714fdd8d: 1.603,
      s6c15e4662b28: 2.627,
      s27827e8503c8: 0.772,
      sfbe8d4abbb0d: 1.682,
      s93d08efe1a1b: 1.082,
      sad066a850000: 2.859,
      s43b5a5918557: 3.477,
      s55db70a461c3: 1.371,
      safe2e2904d4b: 4.058,
      s75ec3bdf493c: 2.859,
      s2f75e9581fa9: 2.705,
      s0c4e452d1fa6: 1.603,
      s836d807eeb73: 2.511,
      s7edb3e299e26: 3.081,
      sed69c783a5bf: 1.043,
      s72b6db46907c: 2.994,
      sd86a093ef9d1: 3.593,
      sf5c422ff084d: 2.666,
      s7fec3b0e9a62: 1.004,
      s49311d9d66eb: 2.82,
      s00cf52ad550c: 1.847,
      scf36dd021785: 1.757,
      sf647095200c3: 2.936,
      s07e9aa4be28f: 0.753,
      s7cba11a0fb9b: 1.506,
      s6a21aac222a1: 3.13,
      s04ac14119a10: 3.962,
      s59db2269a408: 3.883,
      s0a45f08ef966: 2.086,
      saf4bec3127b9: 2.646,
      s6d54838a117c: 2.839,
      sd05e53f116e9: 3.651,
      s4c55613e5a8b: 1.429,
      s64567ab5ac0f: 2.086,
      s3b53915a3ea5: 1.603,
      sb8cc808447e1: 2.762,
      sbb8099a556a6: 3.962,
      sa5e2b5fef3a9: 2.801,
      s356a79363b12: 1.506,
      s4cf2d3080487: 3.962,
      s075b57dc90ba: 1.931,
      s341f1b7e7020: 2.202,
      s67cae77c5096: 2.879,
      s158fb2fd01f2: 3.709,
      s8ef806b78a50: 2.801,
      sa0279ff84220: 2.646,
      s4baa82ed933c: 2.067,
      s45dc9ab0577c: 2.24,
      s8f02435e0c9c: 3.362,
      s12f144d836fc: 2.511,
      sd76d66fbf618: 1.139,
      sca7f59893752: 1.757,
      s1e55a4dd3460: 3.748,
      s1829f95a45c0: 3.516,
      s3e70819d637c: 1.603,
      s5885fc4c67a8: 3.323,
      s15bc4487a9a1: 2.009,
      sd2093ed631b5: 0.965,
      sab61b6700fc2: 2.106,
      scdf2e5397f23: 2.144,
      sbbcbe0510c1d: 2.82,
      s8376aa8f722b: 4.289,
      s1f00b7388f89: 4.579,
      sb6f5d548b72b: 0.85,
      s23e6780d3eca: 0.89,
      s3d38c99fda57: 2.163,
      sb97c0d5bc228: 0.927,
      sb47979366204: 1.854,
      s66a989033f89: 2.627,
      sb8bf5c276a02: 5.333,
      s04103109a899: 3.052,
      s131255d20a70: 2.859,
      s52c4bdeea39f: 3.612,
      sbe754ccd5a3b: 1.429,
      s9eaba4027b24: 1.024,
      sda5b6306fcd9: 2.144,
      s980a63779736: 2.627,
      sb5b824233933: 1.255,
      sf40ff4dd85f3: 2.646,
      sb24b4a326592: 1.158,
      sa8667a91e2f8: 1.158,
      s171c0a29bb78: 2.782,
      s68a7e1050995: 2.936,
      s039ef11749f7: 1.12,
      s20029681ad3f: 4.095,
      sdde440bef62b: 0.83,
      s536dae33daa2: 3.555,
      s0731549def34: 1.12,
      s7a4366cc1a9d: 0.965,
      s29adabbecbaf: 1.062,
      s34970c44171e: 2.724,
      sc363575a47bd: 1.931,
      sea9d47a68057: 1.815,
      s123413ac28e4: 3.941,
      s090302d1b988: 2.26,
      s38859b7a891a: 2.299,
      s4dbc8c48d413: 2.202,
      s3c62ce98a569: 2.106,
      s8a7f02615a60: 1.294,
      sa186576fc259: 1.255,
      s6d3e68d95758: 1.874,
      s38c7eeec6f50: 3.787,
      sffb7d752a3f2: 2.492,
      s7d49f0bb60d4: 4.482,
      s50c812d739aa: 2.666,
      sd6049afada17: 0.965,
      s4a5af4fa5f0f: 1.7,
      sf9bf8382713e: 3.4,
      sff3fd4208e89: 1.989,
      sd79ec69834f8: 2.453,
      sf58554ae5a84: 1.834,
      sa794ec12fc12: 2.57,
      'note-child': 2.773,
    },
    ASSET = {}
  const $ = (id) => document.getElementById(id)
  const staged = {
    boot: [
      'sheet.webp',
      'street.jpg',
      'shift.mp4',
      'rain0.mp3',
      'engine0.mp3',
      's7581f4bb09d9.mp3',
      's70662091dd7d.mp3',
    ],
    road: [
      'nt-cab.webp',
      'nt-fronts.webp',
      'nt-hills.webp',
      'nt-lake.webp',
      'nt-mirror.webp',
      'nt-pierre.webp',
      'nt-places.webp',
      'nt-scrub.webp',
      'nt-studio.webp',
      'nt-tarmac.webp',
      'nt-verge.webp',
      'nt-village.webp',
    ],
    sizes: {
      '0.webp': 48472,
      '10.webp': 27972,
      '11.webp': 44522,
      '13.webp': 67752,
      '14.webp': 47028,
      '15.webp': 50618,
      '17.webp': 49152,
      '2.webp': 47918,
      '3.webp': 59934,
      '4.webp': 60506,
      '6.webp': 60404,
      '7.webp': 55456,
      '9.webp': 46794,
      'bag10.webp': 416092,
      'bank17.webp': 405236,
      'boat17.webp': 254878,
      'castOff.mp4': 381594,
      'dealPhone.mp4': 522073,
      'e1.mp4': 1603622,
      'e2.mp4': 1439449,
      'e3.mp4': 743829,
      'e4.mp4': 637553,
      'e5.mp4': 1243367,
      'e6.mp4': 2078456,
      'knot11.webp': 389900,
      'locker17.webp': 279846,
      'm1.mp3': 1850445,
      'm13.mp3': 661005,
      'm17.mp3': 361125,
      'm19.mp3': 361125,
      'm21.mp3': 601245,
      'm22.mp3': 601245,
      'm23.mp3': 601245,
      'm24.mp3': 601245,
      'm25.mp3': 601245,
      'm26.mp3': 601245,
      'm27.mp3': 601245,
      'meet.mp4': 596710,
      'mic10.webp': 287402,
      'nine.mp4': 1517636,
      'note-child.mp3': 28464,
      'nt-cab.webp': 28368,
      'nt-fronts.webp': 579440,
      'nt-hills.webp': 130048,
      'nt-lake.webp': 94574,
      'nt-mirror.webp': 30580,
      'nt-pierre.webp': 41810,
      'nt-places.webp': 364526,
      'nt-scrub.webp': 126362,
      'nt-studio.webp': 168932,
      'nt-tarmac.webp': 51888,
      'nt-verge.webp': 80670,
      'nt-village.webp': 153032,
      'paper17.webp': 272872,
      'pen17.webp': 218422,
      'pocket12.webp': 418950,
      'puddle17.webp': 422458,
      'roll17.webp': 465456,
      's007ec73cc686.mp3': 10989,
      's007f9402ba19.mp3': 21573,
      's00cf52ad550c.mp3': 13509,
      's00eebd82ee86.mp3': 10989,
      's01be7189a1a6.mp3': 16869,
      's01e7ef9c0301.mp3': 18045,
      's033ddb30b802.mp3': 19389,
      's039ef11749f7.mp3': 8469,
      's03d51280e425.mp3': 11829,
      's03e0ded720ca.mp3': 6117,
      's04103109a899.mp3': 22077,
      's04ac14119a10.mp3': 28461,
      's0569c452811c.mp3': 15021,
      's058376f78e60.mp3': 24765,
      's062dfd4aa74a.mp3': 17877,
      's0657309ca3c6.mp3': 25605,
      's067ff6fdd283.mp3': 11493,
      's072b0bf628d3.mp3': 20397,
      's0731549def34.mp3': 8469,
      's075b57dc90ba.mp3': 14181,
      's07e9aa4be28f.mp3': 5949,
      's07faeb0f4df8.mp3': 16365,
      's08cdebc94e85.mp3': 16029,
      's090302d1b988.mp3': 16533,
      's0a45f08ef966.mp3': 15189,
      's0c4e452d1fa6.mp3': 11829,
      's0c5bf44a0ca8.mp3': 19893,
      's0e6ee031f221.mp3': 11157,
      's0e6f3f695b23.mp3': 19389,
      's0e933eb4860e.mp3': 34677,
      's0f17c7aaaf13.mp3': 6285,
      's0f23252e5606.mp3': 7797,
      's0f2c1a323d93.mp3': 23421,
      's0fad0399e3c6.mp3': 18381,
      's101027a06485.mp3': 8301,
      's105f25197f0f.mp3': 10989,
      's123413ac28e4.mp3': 28293,
      's126fca5c8659.mp3': 5949,
      's1279d8cac5a8.mp3': 17205,
      's1287ecb0b52e.mp3': 9309,
      's12f144d836fc.mp3': 18213,
      's131255d20a70.mp3': 20733,
      's139c3e1828a9.mp3': 5445,
      's14bd4353a9c0.mp3': 27621,
      's158fb2fd01f2.mp3': 26613,
      's15bc4487a9a1.mp3': 14685,
      's171c0a29bb78.mp3': 20061,
      's1807bfab7175.mp3': 8973,
      's1829f95a45c0.mp3': 25269,
      's182e1999a3cb.mp3': 22917,
      's18b18b6302ba.mp3': 30813,
      's1a9c84f57173.mp3': 15189,
      's1b1690fd8326.mp3': 11829,
      's1b839de77183.mp3': 14349,
      's1e315ce5f230.mp3': 14517,
      's1e55a4dd3460.mp3': 26949,
      's1f00b7388f89.mp3': 32661,
      's20029681ad3f.mp3': 29301,
      's21d4161514ae.mp3': 18885,
      's228d478b655a.mp3': 26277,
      's235ac856979f.mp3': 21405,
      's23e6780d3eca.mp3': 6957,
      's243d838fad8f.mp3': 23421,
      's24577b396476.mp3': 18717,
      's266dad889ad0.mp3': 15861,
      's27374d42352b.mp3': 17205,
      's275c5903f572.mp3': 18885,
      's27827e8503c8.mp3': 6117,
      's278fcb32db9e.mp3': 11997,
      's27ebe149b58d.mp3': 7629,
      's2945a3aee981.mp3': 15525,
      's29adabbecbaf.mp3': 8133,
      's2c203ef994ed.mp3': 27621,
      's2e753ff87b05.mp3': 8805,
      's2f75e9581fa9.mp3': 19557,
      's306f09baead1.mp3': 10149,
      's3072d53c3ce7.mp3': 14349,
      's33869dd74477.mp3': 22917,
      's341f1b7e7020.mp3': 16029,
      's34970c44171e.mp3': 19725,
      's356a79363b12.mp3': 11157,
      's37bffcf0ba7c.mp3': 24765,
      's38564dee7ad5.mp3': 14685,
      's38859b7a891a.mp3': 16701,
      's38c7eeec6f50.mp3': 27117,
      's39712dcbd5ae.mp3': 23925,
      's39e2c075c089.mp3': 15525,
      's3a556f3c3cfe.mp3': 25605,
      's3a55d3bba720.mp3': 14181,
      's3b53915a3ea5.mp3': 11829,
      's3b911e57992e.mp3': 13845,
      's3c62ce98a569.mp3': 15357,
      's3d38c99fda57.mp3': 15861,
      's3dc825f7147a.mp3': 8301,
      's3e46b20f77ff.mp3': 19053,
      's3e70819d637c.mp3': 11829,
      's3ee5fd21188c.mp3': 17877,
      's3fb34e1ef39d.mp3': 19389,
      's3fbaa28c0f20.mp3': 13845,
      's3fd43f3b5d61.mp3': 10989,
      's40a5a00f8260.mp3': 20733,
      's415f442d2084.mp3': 26445,
      's427c80b01f7c.mp3': 19389,
      's43b5a5918557.mp3': 24933,
      's43bda2f53d09.mp3': 18717,
      's4489153156be.mp3': 15189,
      's45dc9ab0577c.mp3': 16365,
      's46a49087a982.mp3': 12501,
      's49311d9d66eb.mp3': 20397,
      's496c4636ffd4.mp3': 7797,
      's49a8ce1f92c7.mp3': 3933,
      's4a5af4fa5f0f.mp3': 12501,
      's4af2c8f4731d.mp3': 8637,
      's4b3bd3f4663a.mp3': 15021,
      's4baa82ed933c.mp3': 15189,
      's4c55613e5a8b.mp3': 10653,
      's4ca6cdd25506.mp3': 24933,
      's4cf2d3080487.mp3': 28461,
      's4dbc8c48d413.mp3': 16029,
      's4e6b6bcea2df.mp3': 11661,
      's4e7942305063.mp3': 9813,
      's50c812d739aa.mp3': 19389,
      's52c4bdeea39f.mp3': 25941,
      's536dae33daa2.mp3': 25605,
      's5424fdd436fc.mp3': 22917,
      's551fa19757e7.mp3': 17205,
      's55db70a461c3.mp3': 10317,
      's564250de86d0.mp3': 16869,
      's57a6cda8fb8c.mp3': 24093,
      's5885fc4c67a8.mp3': 23925,
      's58a8f05862dd.mp3': 14181,
      's598795afc3d8.mp3': 22077,
      's59db2269a408.mp3': 27789,
      's5a1c77773322.mp3': 16365,
      's5deebb6aae7e.mp3': 23421,
      's5e13649294a1.mp3': 13509,
      's5e78cba88b5a.mp3': 26109,
      's6292a6b81a0e.mp3': 25437,
      's6382003e44ac.mp3': 13341,
      's639f073e8394.mp3': 11661,
      's64567ab5ac0f.mp3': 15189,
      's64dfb3023287.mp3': 5949,
      's64e03c00b92a.mp3': 14349,
      's65c144193ead.mp3': 20733,
      's6680011d496b.mp3': 17037,
      's66a989033f89.mp3': 19053,
      's66b9ccf6a2df.mp3': 39213,
      's66c9c2201658.mp3': 20733,
      's67cae77c5096.mp3': 20733,
      's67d1be369bce.mp3': 8805,
      's684e833a673b.mp3': 18213,
      's68691844c8b4.mp3': 24765,
      's68a7e1050995.mp3': 21237,
      's6a1557139c55.mp3': 7797,
      's6a21aac222a1.mp3': 22581,
      's6a2ec4c510de.mp3': 22581,
      's6ac095310163.mp3': 14685,
      's6c15e4662b28.mp3': 19053,
      's6d3e68d95758.mp3': 13845,
      's6d54838a117c.mp3': 20565,
      's6e8981d42c2a.mp3': 30645,
      's6f4622d9642c.mp3': 13005,
      's7051c59c41f9.mp3': 18045,
      's7143272f2e16.mp3': 12669,
      's72b6db46907c.mp3': 21573,
      's74ed7cc73ba5.mp3': 16533,
      's75ec3bdf493c.mp3': 20733,
      's779dec0a2ed6.mp3': 16869,
      's787bfc46dab3.mp3': 10989,
      's7891ec355e51.mp3': 26109,
      's793fefee31e5.mp3': 14013,
      's795d2d0b0371.mp3': 22413,
      's79ca480f3278.mp3': 17709,
      's7a113dd7d0d0.mp3': 23085,
      's7a4366cc1a9d.mp3': 7461,
      's7be5033bd8a5.mp3': 22077,
      's7cba11a0fb9b.mp3': 11157,
      's7cf92065cb9c.mp3': 7461,
      's7d49f0bb60d4.mp3': 31989,
      's7eb3cf21dab7.mp3': 5613,
      's7edb3e299e26.mp3': 22245,
      's7fec3b0e9a62.mp3': 7629,
      's80a606677c89.mp3': 31149,
      's819d7cdfda62.mp3': 27789,
      's81b8be4360c3.mp3': 7629,
      's8275e02ba0f5.mp3': 8469,
      's830405c583ab.mp3': 21573,
      's8359528804db.mp3': 4773,
      's836d807eeb73.mp3': 18213,
      's8376aa8f722b.mp3': 30645,
      's83c0e9aaad3c.mp3': 16701,
      's8487d0eb50b8.mp3': 4773,
      's85c2a65820a8.mp3': 30813,
      's85feef756423.mp3': 16029,
      's863677fb64cf.mp3': 22077,
      's8642b6cd3d08.mp3': 15357,
      's889ef2546fc1.mp3': 10317,
      's891911238173.mp3': 8973,
      's8a35c7086711.mp3': 19053,
      's8a7f02615a60.mp3': 9645,
      's8c5c40e0c081.mp3': 7629,
      's8d32ccc3fc16.mp3': 19725,
      's8df566acd0fd.mp3': 34341,
      's8e14ff47837b.mp3': 29133,
      's8e42a27cbbb2.mp3': 9477,
      's8e51828aaec7.mp3': 13845,
      's8ef806b78a50.mp3': 20229,
      's8f02435e0c9c.mp3': 24261,
      's8f57c9bb74f6.mp3': 8469,
      's90747be45ecb.mp3': 20061,
      's9102abb8ec89.mp3': 23421,
      's92337509abc0.mp3': 10485,
      's93d08efe1a1b.mp3': 8301,
      's973139bd75b3.mp3': 6621,
      's97d23974a8d3.mp3': 13677,
      's980a63779736.mp3': 19053,
      's980dd54e563c.mp3': 16029,
      's9a6355ce3ae5.mp3': 5445,
      's9b6ac29cc1b8.mp3': 19053,
      's9cb4c90ad43d.mp3': 17877,
      's9d51c5cbc7b3.mp3': 25437,
      's9e052e623915.mp3': 23757,
      's9e4d4d1f8dec.mp3': 16365,
      's9eaba4027b24.mp3': 7797,
      's9ed88fa7f76f.mp3': 13677,
      's9f49ea8d628f.mp3': 15021,
      's9f7c9234ef2f.mp3': 34173,
      'sa0279ff84220.mp3': 19221,
      'sa034714fdd8d.mp3': 11829,
      'sa11d671471b4.mp3': 11661,
      'sa186576fc259.mp3': 9477,
      'sa1f0bf590e42.mp3': 20733,
      'sa2597a418871.mp3': 19725,
      'sa2679c2c664d.mp3': 12501,
      'sa3c84abbbd6d.mp3': 15357,
      'sa41fbdb66d1f.mp3': 22413,
      'sa41ff1d36581.mp3': 8133,
      'sa4cc0e465ceb.mp3': 17373,
      'sa5e2b5fef3a9.mp3': 20229,
      'sa6b1ce4d1f94.mp3': 16533,
      'sa73b1e3b1d56.mp3': 7125,
      'sa76693119a73.mp3': 27957,
      'sa794ec12fc12.mp3': 18717,
      'sa8667a91e2f8.mp3': 8805,
      'sa866c6b07336.mp3': 14685,
      'sa8bde3481d16.mp3': 24429,
      'sa9a5e8e1b8f4.mp3': 23253,
      'saa8ed1fa95d4.mp3': 20061,
      'saaa722aafecf.mp3': 9645,
      'saaf6b4e019a5.mp3': 14349,
      'sab20e6497065.mp3': 8805,
      'sab61b6700fc2.mp3': 15357,
      'sacbd9e4a45c7.mp3': 8133,
      'sad066a850000.mp3': 20733,
      'sad7ff0d464d4.mp3': 15861,
      'saea14964c741.mp3': 24933,
      'saf4bec3127b9.mp3': 19221,
      'safe2e2904d4b.mp3': 29133,
      'sb03b649ff65e.mp3': 13845,
      'sb11f6615670b.mp3': 19725,
      'sb24b4a326592.mp3': 8805,
      'sb3becc768fef.mp3': 19389,
      'sb47979366204.mp3': 13677,
      'sb4cfedce5d64.mp3': 28629,
      'sb4d61211e155.mp3': 24261,
      'sb58bc32ab860.mp3': 21909,
      'sb5b824233933.mp3': 9477,
      'sb6f5d548b72b.mp3': 6621,
      'sb74f93f300ed.mp3': 13845,
      'sb7e915b93dcc.mp3': 10653,
      'sb8bf5c276a02.mp3': 38037,
      'sb8cc808447e1.mp3': 20061,
      'sb97c0d5bc228.mp3': 7125,
      'sbb8099a556a6.mp3': 28461,
      'sbbcbe0510c1d.mp3': 20397,
      'sbc7e7ca92c09.mp3': 17373,
      'sbd437c7097f4.mp3': 11157,
      'sbd69408c7cbe.mp3': 7965,
      'sbe754ccd5a3b.mp3': 10653,
      'sbedb74a651b3.mp3': 19389,
      'sbf2d6a21d9c8.mp3': 26613,
      'sbf9c05b05b89.mp3': 10653,
      'sc218fe460100.mp3': 20565,
      'sc252d06e3f36.mp3': 7797,
      'sc363575a47bd.mp3': 14181,
      'sca77ac087227.mp3': 7965,
      'sca7f59893752.mp3': 13005,
      'scbc6c8c9c0ff.mp3': 16197,
      'scdf2e5397f23.mp3': 15693,
      'scf2e910d557a.mp3': 22245,
      'scf36dd021785.mp3': 13005,
      'sd05e53f116e9.mp3': 26277,
      'sd0785a34576d.mp3': 17373,
      'sd2093ed631b5.mp3': 7461,
      'sd52542c1e29f.mp3': 18045,
      'sd6049afada17.mp3': 7461,
      'sd69ce2b8b8fa.mp3': 4437,
      'sd6e74f6563c2.mp3': 18885,
      'sd703cf141986.mp3': 16533,
      'sd76d28c4d485.mp3': 11661,
      'sd76d66fbf618.mp3': 8637,
      'sd79ec69834f8.mp3': 17877,
      'sd7f811c37697.mp3': 17541,
      'sd835e5ed547d.mp3': 26109,
      'sd86a093ef9d1.mp3': 25773,
      'sda2e1bad6514.mp3': 7965,
      'sda5b6306fcd9.mp3': 15693,
      'sdb7f744b3e9e.mp3': 20733,
      'sdbb96cf1bf5c.mp3': 25605,
      'sdbd6e8c9a68d.mp3': 21237,
      'sdcca869c4eb6.mp3': 22077,
      'sddab188a7081.mp3': 19389,
      'sdde440bef62b.mp3': 6453,
      'sde04891fc2b8.mp3': 13341,
      'se0090c120228.mp3': 31821,
      'se0e36204ec08.mp3': 16701,
      'se1e00745a2d0.mp3': 15525,
      'se1ede04e44b8.mp3': 8637,
      'se244180992b7.mp3': 15861,
      'se313ba9349c6.mp3': 18549,
      'se4189189e0f1.mp3': 7797,
      'se42c985189cf.mp3': 18885,
      'se532e05821f0.mp3': 32493,
      'se6780e0077fb.mp3': 11661,
      'se7584a3fe748.mp3': 15861,
      'se7b3aba2c0b7.mp3': 15861,
      'se855ca0ccdd1.mp3': 15525,
      'se893dd82a416.mp3': 17037,
      'sea9d47a68057.mp3': 13341,
      'sed69c783a5bf.mp3': 7965,
      'seed7387644c0.mp3': 11997,
      'sef95c6db5603.mp3': 17205,
      'sf206b8837bf1.mp3': 5277,
      'sf25d13e3a074.mp3': 13341,
      'sf2fbeb119a91.mp3': 18045,
      'sf36ce8d604ab.mp3': 23757,
      'sf40ff4dd85f3.mp3': 19221,
      'sf41b4d25c68b.mp3': 21573,
      'sf58554ae5a84.mp3': 13509,
      'sf5c422ff084d.mp3': 19389,
      'sf631d5ffbc90.mp3': 18717,
      'sf647095200c3.mp3': 21237,
      'sf6919e111823.mp3': 8973,
      'sf6df4591ed1a.mp3': 29637,
      'sf751a615b769.mp3': 24261,
      'sf7a66ae8e963.mp3': 20061,
      'sf8eb3ffa5868.mp3': 8133,
      'sf9168a8ff018.mp3': 19221,
      'sf9bf8382713e.mp3': 24429,
      'sfa10e87a6293.mp3': 32997,
      'sfbc5fa6cf5c3.mp3': 15861,
      'sfbe8d4abbb0d.mp3': 12501,
      'sfc05adc2c5ce.mp3': 11661,
      'sff3fd4208e89.mp3': 14517,
      'sff9819118c7a.mp3': 6117,
      'sffb7d752a3f2.mp3': 18045,
      'shelter09.webp': 463130,
      'shop0.webp': 145674,
      'shop1.webp': 117392,
      'shop7.webp': 77756,
      'wrist17.webp': 251886,
    },
  }
  const isolated = staged && !1
  let initial = {}
  if (isolated) {
    try {
      initial = {} || {}
    } catch {}
  }
  const store = () =>
    isolated
      ? {
          getItem: (k) => initial[k] ?? null,
          setItem(k, v) {
            initial[k] = v
          },
        }
      : localStorage
  function get(k, f) {
    try {
      return JSON.parse(store().getItem(k)) ?? f
    } catch {
      return f
    }
  }
  function put(k, v) {
    const value = JSON.stringify(v)
    try {
      store().setItem(k, value)
    } catch {
      run && toast('存档空间不足', 'No room to save', 3)
    }
  }
  const urls = new Map(),
    src = (key) => {
      if (!ASSET[key]) {
        return 'media/' + key
      }
      if (urls.has(key)) {
        return urls.get(key)
      }
      const ext = key.split('.').pop(),
        b = atob(ASSET[key]),
        bytes = new Uint8Array(b.length)
      for (let i = 0; i < b.length; i++) {
        bytes[i] = b.charCodeAt(i)
      }
      const url = URL.createObjectURL(
        new Blob([bytes], {
          type: {
            jpg: 'image/jpeg',
            webp: 'image/webp',
            png: 'image/png',
            mp3: 'audio/mpeg',
            mp4: 'video/mp4',
            m4a: 'audio/mp4',
          }[ext],
        }),
      )
      urls.set(key, url)
      delete ASSET[key]
      return url
    }
  const fileUrl = (key) => urls.get(key) || src(key)
  const landscapeAdvice17 = (() => {
    const el = $('turn17'),
      key = 'empty-cab.landscape.v1'
    const restore = get(key, {}),
      state = {
        count: Math.max(0, Math.min(3, Number(restore?.count) || 0)),
        wide: !0 === restore?.wide,
      }
    let prompted = !1,
      inControl = !1,
      visible = !1,
      timer = 0
    function cancel() {
      clearTimeout(timer)
      timer = 0
      el.hidden = !0
    }
    function schedule() {
      if (inControl && visible && !document.hidden && !state.wide) {
        if (innerWidth > innerHeight) {
          cancel()
          state.wide = !0
          put(key, state)
        } else if (!(prompted || timer || state.count >= 3 || innerHeight === innerWidth)) {
          prompted = !0
          el.hidden = !1
          state.count++
          put(key, state)
          timer = setTimeout(() => {
            el.hidden = !0
            timer = 0
          }, 2850)
        }
      } else {
        cancel()
      }
    }
    addEventListener('resize', schedule)
    document.addEventListener('visibilitychange', schedule)
    addEventListener('pagehide', cancel)
    addEventListener('pageshow', schedule)
    addEventListener('storage', (e) => {
      if (e.key !== key) {
        return
      }
      const other = get(key, {})
      if (other?.wide) {
        state.wide = !0
        cancel()
      }
      state.count = Math.max(state.count, Number(other?.count) || 0)
    })
    return function setControl(human, on) {
      ;(human && on) || (prompted = !1)
      inControl = human
      visible = on
      schedule()
    }
  })()
  const PREF = 'empty-cab.v2.',
    SAVE = PREF + 'save',
    END = PREF + 'ends'
  staged &&
    (BOOK.curb = {
      ...BOOK.open,
      mode: 'curb',
      next: 'shift',
      lines: [BOOK.open.lines[0]],
    })
  const chapters = [
    [],
    ['请打表', 'Meter on'],
    ['白班司机', 'The day driver'],
    ['最贵的一趟车', 'The dearest ride'],
    ['换我来接', 'My turn to drive'],
    ['有人', 'Occupied'],
  ]
  const cast = {
    C: ['陈守平', 'Chen Shouping'],
    L: ['陆峥', 'Lu Zheng'],
    M: ['满满', 'Manman'],
    G: ['奶奶', 'Gran'],
    H: ['沈禾', 'Shen He'],
    F: ['方海', 'Fang Hai'],
    '-': ['', ''],
  }
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  let lang = get(PREF + 'language', 0) ? 1 : 0,
    muted = get(PREF + 'mute', !1)
  let kind = 'home',
    run = null,
    node = null,
    lines = [],
    at = 0,
    loading = !1,
    waiting = !1,
    remain = 0,
    elapsed = 0,
    cut = 0,
    road = null,
    localTime = 0,
    modal = '',
    lastAction = 0,
    tipTimer = 0
  let human = !0,
    videoId = '',
    pausedByPage = !1
  const keyframe = $('film'),
    T = (zh, en) => term(zh, en),
    B = (k, z, e) => ($(k).textContent = T(z, e)),
    txt = (pair) => T(pair[0], pair[1]),
    humanPlay = () => true,
    previewing = () => false
  const canPlay = () => humanPlay() && !document.hidden && !pausedByPage && !modal && !mediaGate.busy
  const listening = () =>
    running() || ('album' === modal && humanPlay() && !document.hidden && !pausedByPage && !mediaGate.busy)
  const running = () => !!run && canPlay() && 'home' !== kind && 'receipt' !== kind
  const match = (t) =>
    !t ||
    t
      .trim()
      .split(/ +/)
      .every((f) => (f.startsWith('!') ? !run.flags[f.slice(1)] : !!run.flags[f]))
  const test = (k) => !!run?.flags[k],
    mark = (f) => {
      for (let x of f.split(' ')) {
        x && (run.flags[x] = !0)
      }
    }
  const oldTrip = () => get('white-river-03', null),
    oldEnds = () => {
      const a = get('white-river-03ends', [])
      return Array.isArray(a) ? a.filter((s) => /^E[1-6]$/.test(s)) : []
    }
  const profile = () => {
    const x = get(SAVE, null)
    return x && Object.hasOwn(BOOK, x.id) && Array.isArray(x.history) && x.flags && x.stats?.chapter ? x : null
  }
  const endings = () => {
      const a = get(END, [])
      return Array.isArray(a) ? [...new Set(a.filter((k) => /^e[1-6]$/.test(k)))] : []
    },
    num = (n) => ('0' + n).slice(-2)
  function toast(zh, en, secs = 2) {
    $('flash').hidden = !1
    B('flash', zh, en)
    tipTimer = elapsed + secs
  }
  function timeStr(t) {
    return num(Math.floor(t / 60)) + ':' + num(Math.floor(t % 60))
  }
  function cleanControls() {
    releaseControls()
    $('event').hidden = !0
    $('tip').hidden = !0
    $('flash').hidden = !0
    look = ''
    until = 0
  }
  function labels() {
    document.documentElement.lang = lang ? 'en' : 'zh-CN'
    document.title = T('空车', 'Empty Cab')
    B('logo', '空车', 'Empty Cab')
    B('tagline', '雨夜行车录　·　十七分钟', 'A night fare   /   Seventeen minutes')
    B('byline', '女儿说，接走她的人叫陆峥。', 'My daughter says Lu picked her up.')
    const trip = profile(),
      finished = trip?.receipt
    $('play').textContent = finished
      ? T('查看小票', 'Receipts')
      : trip
        ? T('继续行程', 'Resume')
        : T('开始游戏', 'Start game')
    B('album', '旧案手记', 'Old case notes')
    !trip &&
      oldTrip()?.id &&
      B('byline', '旧版行程已保留。新故事从西岸交班开始。', 'Old fare saved. This story starts at the depot.')
    $('restart').hidden = !profile()
    B('restart', '重新开始', 'New game')
    B('language', 'EN', 'ZH')
    $('language').ariaLabel = T('English', 'Chinese')
    $('pause').ariaLabel = T('暂停', 'Pause')
    $('mute').ariaLabel = muted ? T('打开声音', 'Sound on') : T('关闭声音', 'Mute')
    $('soundIcon').setAttribute('d', muted ? 'M16 9l6 6m0-6-6 6' : 'M16 9q3 3 0 6M19 6q6 6 0 12')
    $('turn17').querySelector('span').textContent = T('建议横屏游玩', 'Best played in landscape')
    previewing() && ($('demo').textContent = previewLabel())
    $('glass').querySelector('span').textContent = T('看后视镜', 'Mirror')
    $('glass').ariaLabel = T('查看后排', 'Check the mirror')
    $('left').ariaLabel = T('向左', 'Steer left')
    $('right').ariaLabel = T('向右', 'Steer right')
    B('passenger', '看副驾', 'Front seat')
    B('brake', '刹车', 'Brake')
    B('gas', '加速', 'Gas')
    B('advance', '下一句', 'Next')
    if (run && node) {
      $('act').textContent = num(node.ch) + '   /   ' + txt(chapters[node.ch])
      $('where').textContent = txt(node.name)
      'shift' === run.id &&
        test('curbFare') &&
        B('where', '四十分钟前 · 西岸交班场', '40 min earlier · West depot')
      ;(road || 'curb' === kind) && roadHUD()
      showLine()
      waiting && choices()
    }
  }
  function menuButton(name, action, cls = '') {
    const b = document.createElement('button')
    b.textContent = name
    b.className = cls
    b.onclick = action
    $('options').append(b)
    return b
  }
  function panel(name) {
    modal = name
    releaseControls()
    $('panel').hidden = !name
    for (const k of ['cover', 'ride', 'dialog', 'pause', 'advance', 'mute', 'language']) {
      $(k).inert = !!name
    }
    sync()
    if (!name) {
      lastAction = elapsed
      return
    }
    const sheet = $('sheet')
    sheet.dataset.mode = name
    sheet.innerHTML =
      '<div class="kicker"></div><h2></h2><p></p><div class="notes"></div><div id="options"></div>'
    const header = (k, h, p = '', note = '') => {
      for (const [i, x] of [k, h, p, note].entries()) {
        sheet.children[i].textContent = x
        sheet.children[i].hidden = !x
      }
    }
    const back = () => panel(run ? ('receipt' === kind ? 'end' : 'pause') : '')
    if ('album' === name) {
      journal.show(header)
    } else if ('pause' === name) {
      header(
        txt(chapters[node.ch]),
        txt(node.name),
        'road' === kind
          ? T('左右转向，按住油门或刹车。轻触后视镜看后排。', 'Steer, hold gas or brake, and tap the mirror.')
          : T('对白会自动继续。需要做决定时，时间会停下。', 'Lines play automatically. Decisions wait for you.'),
      )
      menuButton(T('继续行程', 'Resume'), () => panel(''), 'gold')
      menuButton(T('重听这句', 'Replay this line'), () => {
        panel('')
        playLine(at, !0)
      }).disabled = waiting || !lines[at]?.cue
      menuButton(T('回到此前的选择', 'Revisit decisions'), () => panel('history')).disabled = !run.history.length
      menuButton(T('返回片名页', 'Save and exit'), () => {
        save()
        home()
      })
    } else if ('restart' === name) {
      header(
        T('七号车', 'Cab Seven'),
        T('重新出发？', 'Start over?'),
        T('替换当前行程，已看过的结局会保留。', 'Your current trip will be replaced. Endings will be kept.'),
      )
      menuButton(T('从交班开始', 'Start at the depot'), () => start(!1), 'gold')
      menuButton(T('返回', 'Back'), () => panel(''))
    } else if ('history' === name) {
      header(
        T('行车记录', 'Trip record'),
        T('回到一次选择', 'Revisit a decision'),
        T('之后的路可以重走，结局记录保留。', 'Continue from this point. Collected endings stay.'),
      )
      menuButton(T('返回', 'Back'), back, 'gold')
      run.history
        .slice()
        .reverse()
        .forEach((h, i) => {
          const b = menuButton(
            txt(BOOK[h.id].name) + '  ·  ' + txt(h.choice),
            () => rewind(run.history.length - 1 - i),
            'item',
          )
          b.dataset.key = num(BOOK[h.id].ch)
        })
    } else if ('end' === name) {
      const drive = run.stats.drive,
        total = drive + run.stats.other
      const a = run.flags.luCall
        ? T('桥头靠边，陆峥先开口', 'Pulled over. Lu spoke first.')
        : T('继续上桥，守平开公频', 'Kept driving. Chen went on air.')
      const b = test('full')
        ? T('签下全部证词', 'Full statement')
        : test('part')
          ? T('只签了乘车事实', 'Ride only')
          : T('没有签字', 'No signature')
      header(
        T('七号车　·　行程小票', 'Cab Seven   /   Receipt'),
        txt(node.name),
        a + '　' + b,
        T('已见结局 ', 'Endings ') +
          endings().length +
          ' / 6    ·    ' +
          T('行驶 ', 'Driving ') +
          timeStr(drive) +
          '    ·    ' +
          T('全程 ', 'Trip ') +
          timeStr(total),
      )
      const slips = document.createElement('div')
      slips.className = 'slips'
      for (let i = 1; i <= 6; i++) {
        const b = document.createElement('span'),
          id = 'e' + i,
          seen = endings().includes(id)
        b.textContent = num(i) + '  ' + (seen ? txt(BOOK[id].name) : T('未抵达', 'Unseen'))
        id === run.id && (b.className = 'current')
        slips.append(b)
      }
      sheet.insertBefore(slips, $('options'))
      const goal = document.createElement('p')
      goal.textContent =
        6 === endings().length
          ? T(
              '六张小票已收齐。试试在旧七号上从镜里看见谁拿走钥匙。',
              'All six collected. Look in the old mirror as the key changes hands.',
            )
          : endings().includes('e' + (Number(run.id[1]) % 2 ? Number(run.id[1]) + 1 : Number(run.id[1]) - 1))
            ? T('回到正式陈述，试试另一种签法。', 'Revisit the statement and sign differently.')
            : T(
                '重开七号回程。桥头换一次油门或刹车，再签同一份笔录。',
                'Revisit the return drive. Swap gas and brake at the bridge, then sign the same statement.',
              )
      sheet.insertBefore(goal, $('options'))
      run.history.length && menuButton(T('换条路走', 'Change a decision'), () => panel('history'), 'gold')
      menuButton(T('从交班开始', 'Start at the depot'), () => {
        home()
        start(!1)
      })
      menuButton(T('回看尾片', 'Replay this ending'), () => {
        journey.replay()
        panel('')
        enter(run.id)
      })
      menuButton(T('回片名页', 'Title screen'), home)
    }
    sheet.scrollTop = 0
  }
  function save() {
    if (!run || 'receipt' === kind || mediaGate.busy || journey.replaying || !node || run.id !== currentScene) {
      return
    }
    const r = road
      ? {
          ...road,
        }
      : null
    put(SAVE, {
      ...run,
      cursor: {
        at,
        road: r,
        waiting,
        localTime,
        played: keyframe.currentTime || 0,
      },
    })
  }
  let currentScene = ''
  function home() {
    mediaGate.reset()
    firstDrive.reset()
    currentScene = ''
    for (const k of ['cover', 'ride', 'dialog', 'pause', 'advance', 'mute', 'language']) {
      $(k).inert = !1
    }
    cut++
    modal = ''
    run = node = road = null
    kind = 'home'
    waiting = !1
    clearFilm()
    cleanControls()
    mix.clear()
    for (const k of ['scene', 'advance', 'panel', 'dialog', 'pause', 'ride']) {
      $(k).hidden = !0
    }
    $('app').className = 'home'
    $('cover').hidden = !1
    lens('bridge')
    labels()
  }
  function start(resume) {
    if (!humanPlay() || 'home' !== kind) {
      return
    }
    const imported = resume && profile()
    run =
      imported && BOOK[imported.id]
        ? imported
        : {
            id: staged ? 'curb' : 'shift',
            flags: {},
            history: [],
            stats: {
              drive: 0,
              other: 0,
              chapter: {},
            },
          }
    modal = ''
    $('panel').hidden = !0
    $('cover').hidden = !0
    for (const k of ['cover', 'ride', 'dialog', 'pause', 'advance', 'mute', 'language']) {
      $(k).inert = !1
    }
    if (run.receipt) {
      node = BOOK[run.id]
      kind = 'receipt'
      journey.replay()
      firstDrive.reset()
      lens('bridge')
      panel('end')
      return
    }
    journey.start(!!imported)
    mix.init()
    $('scene').hidden = !1
    $('pause').hidden = !1
    landscapeAdvice17(!0, !0)
    const cursor = run.cursor
    delete run.cursor
    enter(run.id, cursor)
  }
  function rewind(i) {
    const h = run.history[i]
    run.history.length = i
    delete run.receipt
    journey.start(!1)
    run.flags = {
      ...h.flags,
    }
    run.stats = structuredClone(h.stats)
    modal = ''
    $('panel').hidden = !0
    for (const k of ['ride', 'dialog', 'pause', 'advance', 'mute', 'language']) {
      $(k).inert = !1
    }
    $('pause').hidden = !1
    $('scene').hidden = !1
    enter(h.id)
  }
  function enter(id, cursor) {
    mediaGate.request(id, () => arrive(id, cursor))
  }
  function arrive(id, cursor) {
    currentScene = id
    cut++
    mix.stopVoice()
    clearFilm()
    cleanControls()
    waiting = !1
    loading = !1
    node = BOOK[id]
    run.id = id
    run.ch = node.ch
    'curb' === id && mark('curbFare')
    'answer' === id && test('manualMeter') && test('witness') && mark('eyeContact')
    lines = node.lines.filter((l) => match(l.test))
    kind = node.mode.split(':')[0]
    $('app').className = 'end' === kind ? 'film' : kind
    localTime = cursor?.localTime || 0
    road = 'road' === kind ? makeRoad(cursor?.road) : null
    if (road) {
      firstDrive.scenery()
      firstDrive.load()
    } else {
      firstDrive.reset()
    }
    $('ride').hidden = !road && 'curb' !== kind
    $('passenger').hidden = !(road && node.ch >= 4 && !['team', 'before'].includes(id))
    $('dialog').hidden = !1
    $('dialog').className = ''
    $('actions').hidden = !0
    $('advance').hidden = 'still' !== kind
    $('tip').hidden = !0
    lastAction = elapsed
    const startLine = 'open' === id && test('curbFare') ? 1 : 0
    at = clamp(cursor?.at ?? startLine, 0, lines.length - 1)
    lens(lines[at].shot || node.shot)
    mix.init()
    mix.score('end' === kind ? 'm' + (21 + Number(id[1])) : ['', 'm1', 'm13', 'm17', 'm21', 'm19'][run.ch])
    ;['film', 'end'].includes(kind) && film(id, cursor?.played || 0)
    labels()
    if (cursor?.waiting) {
      waiting = !0
      keyframe.hidden = !0
      videoId && keyframe.pause()
      choices()
    } else {
      playLine(at)
    }
    save()
    mediaGate.warm()
  }
  function clearFilm() {
    keyframe.ontimeupdate = null
    keyframe.onended = keyframe.onerror = keyframe.onloadedmetadata = null
    videoId = ''
    keyframe.pause()
    keyframe.hidden = !0
    keyframe.removeAttribute('src')
    keyframe.load()
  }
  function film(id, offset) {
    videoId = id
    keyframe.muted = !0
    keyframe.src = fileUrl(id + '.mp4')
    keyframe.hidden = !1
    'shift' === id &&
      (keyframe.ontimeupdate = () => {
        if (keyframe.currentTime >= 2.5 && firstDrive.available()) {
          keyframe.ontimeupdate = null
          firstDrive.load()
        }
      })
    keyframe.onloadedmetadata = () => {
      offset && videoId === id && (keyframe.currentTime = Math.min(offset, keyframe.duration))
    }
    keyframe.onended = () => {
      if (videoId === id) {
        keyframe.hidden = !0
        dirty = !0
      }
    }
    keyframe.onerror = () => {
      if (videoId === id && keyframe.getAttribute('src')) {
        keyframe.hidden = !0
        dirty = !0
        if ('file:' === location.protocol && !get(PREF + 'codec', !1)) {
          toast(
            '当前浏览器无法播放内嵌视频，请用分包版观看',
            'Embedded video unavailable. Open the folder edition.',
            5,
          )
          put(PREF + 'codec', !0)
        }
      }
    }
    running() && keyframe.play().catch(() => {})
  }
  function sync() {
    mediaGate.sync()
    const active = running()
    mix.sync()
    !videoId ||
      waiting ||
      keyframe.ended ||
      (active && keyframe.paused ? keyframe.play().catch(() => {}) : active || keyframe.pause())
    active || releaseControls()
  }
  function showLine() {
    const line = lines[at]
    if (line) {
      $('speaker').textContent = txt(cast[line.who])
      $('line').textContent = txt(line.text)
      $('dialog').classList.toggle('silent', '-' === line.who)
      $('advance').hidden = 'still' !== kind || waiting
    }
  }
  function onApproach() {
    if (!road || at !== lines.length - 2) {
      return !0
    }
    const l = lines[at + 1]
    const last = Math.max(
      l.cue ? 1.55 : 2.35,
      (LEN[l.cue] || 0) + 0.23,
      Math.max(0.165 * l.text[0].length, 0.046 * l.text[1].length) + 0.48,
    )
    return driveETA() <= last + 0.55
  }
  async function playLine(i, replay = !1) {
    const token = ++cut
    at = i
    loading = !0
    const l = lines[i]
    !road && l.shot && lens(l.shot)
    showLine()
    !replay && road && 'open' === run.id && [12, 20].includes(i) && mix.fx('phone')
    replay || road || !/三声钟/.test(l.text[0]) || mix.fx('bell')
    const duration = await mix.speak(l.cue)
    if (token !== cut) {
      return
    }
    loading = !1
    for (let j = i + 1; j < Math.min(i + 4, lines.length); j++) {
      mix.load(lines[j].cue)
    }
    const base = duration || LEN[l.cue] || 0
    const min = Math.max(0.165 * l.text[0].length, 0.046 * l.text[1].length)
    remain = Math.max(l.cue ? 1.55 : 2.35, base + 0.23, min + 0.48)
    'curb' === kind && (remain = Math.max(remain, 5 - localTime))
    if (road) {
      const later = lines.slice(i + 1)
      const rest = later.reduce(
        (t, l) =>
          t +
          Math.max(
            l.cue ? 1.55 : 2.35,
            (LEN[l.cue] || 0) + 0.23,
            Math.max(0.165 * l.text[0].length, 0.046 * l.text[1].length) + 0.48,
          ),
        0,
      )
      const available = driveETA()
      const gap = (available - rest - remain - 0.38) / (later.length || 1)
      later.length && (remain += clamp(gap, 0, l.cue ? 2.8 : 2.4))
    }
    !road && i && i % 3 === 0 && save()
  }
  function nextLine() {
    !running() ||
      waiting ||
      loading ||
      (at + 1 < lines.length ? playLine(at + 1) : road ? (remain = 0) : (videoId && !filmDone()) || finishScene())
  }
  function filmDone() {
    const wanted = Number(node.mode.split(':')[1])
    return !!(keyframe.ended || keyframe.error || localTime > wanted + 1.1)
  }
  function finishScene() {
    if (!waiting && running()) {
      if ('end' !== kind) {
        if (node.choices.length) {
          if (videoId) {
            keyframe.pause()
            keyframe.hidden = !0
            lens(lines[at].shot || node.shot)
          }
          waiting = !0
          lastAction = elapsed
          choices()
          save()
        } else {
          enter(node.next)
        }
      } else {
        if (!journey.replaying) {
          const seen = new Set(endings())
          seen.add(run.id)
          put(END, Array.from(seen))
          put(SAVE, {
            ...run,
            receipt: !0,
          })
          journey.end(run.id)
        }
        kind = 'receipt'
        $('dialog').hidden = !0
        keyframe.hidden = !0
        panel('end')
      }
    }
  }
  function choices() {
    const wrap = $('actions')
    wrap.replaceChildren()
    wrap.hidden = !1
    $('dialog').classList.add('decide')
    $('advance').hidden = !0
    const rows = node.choices.filter((c) => match(c.test))
    rows.forEach((choice, i) => {
      const b = document.createElement('button')
      b.textContent = txt(choice.text)
      b.dataset.key = num(i + 1)
      b.onclick = () => decide(choice)
      wrap.append(b)
    })
    $('dialog').scrollTop = 0
  }
  function decide(choice) {
    if (!running() || !waiting || !match(choice.test) || !node.choices.includes(choice)) {
      return
    }
    const h = {
      id: run.id,
      flags: {
        ...run.flags,
      },
      stats: structuredClone(run.stats),
      choice: choice.text,
    }
    if (['dealPhone', 'split', 'queue'].includes(run.id)) {
      const from = {
        dealPhone: 'return',
        split: 'north',
        queue: 'ramp',
      }[run.id]
      h.id = from
      for (const k of ['parked', 'onAir', 'steerL', 'steerR']) {
        delete h.flags[k]
      }
      run.preRoad && (h.stats = run.preRoad)
    }
    'answer' === run.id && 'yes' === choice.to && test('eyeContact')
    ;('split' !== run.id && 'queue' !== run.id) || test('steerL') || test('steerR')
    'dealPhone' === run.id && (test('parked') || test('onAir'))
    'write' === run.id && 'full' === choice.to && test('sawKey') && test('paid')
    run.history.push(h)
    mark(choice.flags)
    mix.fx('blip')
    enter(choice.to)
  }
  const mediaGate = (() => {
    const pending = new Map(),
      base = new Set(staged?.boot || []),
      tiles = staged?.road || []
    let hold = null,
      controller = new AbortController(),
      serial = 0
    const ready = (name) => !staged || base.has(name) || urls.has(name)
    const allowed = () => humanPlay() && !document.hidden && !pausedByPage && (!modal || 'album' === modal)
    const cancel = () => new DOMException('inactive', 'AbortError')
    const musicFor = (n) =>
      'm' + (n.mode.startsWith('end:') ? 21 + Number(n.id?.slice(1)) : ['', 1, 13, 17, 21, 19][n.ch]) + '.mp3'
    const still = (k) =>
      'phone' === k ? 'mic10.webp' : 'street' === k ? 'street.jpg' : cell.includes(k) ? 'sheet.webp' : k + '.webp'
    function assets(id) {
      if (!staged) {
        return []
      }
      if (id.startsWith('album:')) {
        return id
          .slice(6)
          .split('|')
          .map((x, i) => x + (i ? '.mp3' : '.webp'))
      }
      const s = BOOK[id],
        names = [still(s.shot)]
      s.mode.startsWith('road:') && names.push(...tiles, '11.webp')
      ;/^(film|end):/.test(s.mode) && names.push(id + '.mp4')
      for (const l of s.lines) {
        l.cue && names.push(l.cue + '.mp3')
        l.shot && names.push(still(l.shot))
      }
      'shift' !== id &&
        'curb' !== s.mode &&
        names.push(
          musicFor({
            ...s,
            id,
          }),
        )
      return [...new Set(names)]
    }
    function fetchOne(name) {
      if (ready(name)) {
        return Promise.resolve()
      }
      if (!allowed()) {
        return Promise.reject(cancel())
      }
      const signal = controller.signal
      if (pending.has(name)) {
        return pending.get(name)
      }
      const task = (async () => {
        let bytes
        {
          const r = await fetch('packs/' + name, {
            signal,
            redirect: 'error',
          })
          if (!r.ok) {
            throw Error('media ' + r.status)
          }
          bytes = await r.arrayBuffer()
        }
        if (signal.aborted) {
          throw cancel()
        }
        if (!bytes || bytes.byteLength !== staged.sizes[name]) {
          throw Error('media size')
        }
        const type = {
          mp3: 'audio/mpeg',
          mp4: 'video/mp4',
          jpg: 'image/jpeg',
          webp: 'image/webp',
        }[name.split('.').pop()]
        urls.set(
          name,
          URL.createObjectURL(
            new Blob([bytes], {
              type,
            }),
          ),
        )
      })()
      pending.set(name, task)
      const clean = () => {
        pending.get(name) === task && pending.delete(name)
      }
      task.then(clean, clean)
      return task
    }
    async function batch(names, limit = 5) {
      const queue = names.filter((k) => !ready(k))
      const signal = controller.signal
      await Promise.all(
        Array.from(
          {
            length: Math.min(limit, queue.length),
          },
          async function worker() {
            while (queue.length) {
              if (!allowed() || signal.aborted) {
                throw cancel()
              }
              await fetchOne(queue.shift())
            }
          },
        ),
      )
    }
    function warm() {
      if (!staged || hold || !allowed() || !run || !node || 'receipt' === kind || 'curb' === kind) {
        return
      }
      const names =
        'shift' === run.id
          ? ['m1.mp3', ...assets('open')]
          : node.next
            ? assets(node.next)
            : node.choices.filter((c) => match(c.test)).flatMap((c) => assets(c.to))
      'shift' !== run.id ||
        ready('m1.mp3') ||
        fetchOne('m1.mp3')
          .then(() => {
            'shift' === run?.id && mix.score('m1')
          })
          .catch(() => {})
      batch(names, 3).catch(() => {})
    }
    function paintGate(failed) {
      $('transfer').hidden = !hold
      $('retry').hidden = !failed
      $('leaveLoad').hidden = !failed
      B('retry', '重试', 'Retry')
      B('leaveLoad', '返回片名页', 'Title screen')
      B(
        'transferText',
        failed ? '路上信号中断，进度已保留' : '正在接收下一段行程',
        failed ? 'Connection lost. Your last stop is saved.' : 'Loading the next scene',
      )
    }
    function pump() {
      if (!hold || hold.busy || !allowed()) {
        return
      }
      const step = hold,
        token = ++serial
      step.busy = !0
      paintGate(!1)
      batch(step.names)
        .then(() => {
          if (token === serial && hold === step && allowed()) {
            hold = null
            paintGate(!1)
            step.done()
          }
        })
        .catch(() => {
          if (token === serial && hold === step) {
            step.busy = !1
            paintGate(!0)
          }
        })
    }
    function interrupt() {
      if (staged) {
        ++serial
        controller.abort()
        pending.clear()
        controller = new AbortController()
        hold && (hold.busy = !1)
      }
    }
    function reset() {
      interrupt()
      hold = null
      paintGate(!1)
    }
    $('retry').onclick = pump
    $('leaveLoad').onclick = () => {
      reset()
      home()
    }
    addEventListener('online', pump)
    return {
      request: function request(id, done) {
        if (!staged) {
          return done()
        }
        const names = assets(id)
        if (names.every(ready) && allowed()) {
          return done()
        }
        releaseControls()
        hold = {
          id,
          names,
          done,
          busy: !1,
        }
        mix.sync()
        pump()
      },
      ready,
      warm,
      sync: function syncGate() {
        staged && (allowed() ? (hold ? pump() : warm()) : interrupt())
      },
      reset,
      get busy() {
        return !!hold
      },
      paint: () => paintGate(!$('retry').hidden),
    }
  })()
  const journey = {
    replaying: !1,
    start() {
      this.replaying = !1
    },
    album() {
      this.replaying = !1
    },
    end() {
      this.replaying = !0
    },
    replay() {
      this.replaying = !0
    },
  }
  const dict = window.localText
  function term(zh, en) {
    if (!dict || !lang || 'zh-CN' === dict.lang) {
      return lang ? en : zh
    }
    let n = 2166136261
    for (const c of zh + '' + en) {
      n = Math.imul(n ^ c.codePointAt(0), 16777619)
    }
    const k = 'ui.t' + (n >>> 0).toString(36),
      value = dict.t(k)
    return !value || value === k || (/[一-鿿]/.test(value) && 'en' === dict.lang) ? en : value
  }
  function localeChanged() {
    if (dict) {
      lang = Number('zh-CN' !== dict.lang)
      labels()
      modal && panel(modal)
      mediaGate.busy && mediaGate.paint()
    }
  }
  if (dict) {
    dict.onLocaleChange(localeChanged)
    const saved = get(PREF + 'language', null)
    null == saved ||
      new URLSearchParams(location.search).get('lang') ||
      dict.setLocale(saved ? 'en' : 'zh-CN').catch(() => {})
    dict.ready.then(localeChanged).catch(() => {})
  }
  const journal = (() => {
    const key = PREF + 'notes'
    let page = '',
      step = 0,
      played = '',
      serial = 0
    const pages = {
      pole: [
        1,
        ['棚柱后的半步', 'Half a step'],
        [
          [
            'shelter09',
            '雨棚的柱子挡住了后车门。十点二十，我还能看见满满。',
            'The post hides the rear door. At 10:20 I still saw Manman.',
            '往旁边挪半步',
            'Step aside',
          ],
          [
            '2',
            '门开过，扣锁响了一次。从那时到我回头，有一小段我看不见。',
            'The latch clicked. Until I turned around there was a gap in my view.',
            '向接线员补报这段空白',
            'Report the gap and the latch',
            () => {},
          ],
        ],
      ],
      bag: [
        1,
        ['书包前袋', 'The front pocket'],
        [
          [
            'bag10',
            '拉链上系着她自己打的红绳。',
            'She tied the red cord to the zipper herself.',
            '沿红绳摸到第一个结',
            'Feel the first knot',
          ],
          [
            'knot11',
            '隔着手套，还能摸到金属环。',
            'Through my glove I can feel the metal ring.',
            '再摸一下金属环旁边',
            'Feel beside the ring',
          ],
          [
            'pocket12',
            '小结藏在大结后。前袋里还有一条她折的纸船。',
            'A second, smaller knot. A paper boat is tucked in front.',
            '告诉满满，两个结都找到了',
            'Tell Manman about both knots',
            () => {},
          ],
        ],
      ],
      paper: [
        2,
        ['纸扎铺的车', 'The paper cab'],
        [
          [
            '6',
            '旧候车站旁的店里，纸车门上也有一道划痕。',
            'At the old stop, even the paper taxi bears a scratch.',
            '把纸车翻过来',
            'Turn the paper cab over',
          ],
          [
            'paper17',
            '底下有张车票。背面画了两排座位。',
            'Underneath is a ticket with two rows of seats drawn on the back.',
            '留下手绘存根',
            'Keep the hand-drawn stub',
            () => {},
          ],
        ],
      ],
      ledger: [
        2,
        ['交班簿', 'The duty book'],
        [
          [
            '4',
            '登记页撕掉了，蓝色的字却透到了下一张。',
            'The top sheet is gone. Blue letters show through beneath it.',
            '取出复写联',
            'Take the carbon copy',
          ],
          [
            '7',
            '车队把两个站都填成了老站。',
            'Dispatch filed both stops under the old station.',
            '收好底联',
            'Keep the copy',
            () => {},
          ],
        ],
      ],
      tape: [
        3,
        ['画外音', 'Off camera'],
        [
          [
            'roll17',
            '暗房里挂着三条底片，最后一条拍到了站台的下沿。',
            'Three strips in the darkroom. The last shows the lower edge of the platform.',
            '取下第三条底片',
            'Take the third negative',
          ],
          [
            '10',
            '录音结尾还有车声，从头顶的路面传来。',
            'At the tail of the recording, traffic passes overhead.',
            '保留通话原件',
            'Keep the original recording',
            () => {},
          ],
        ],
      ],
      map: [
        4,
        ['站台下面', 'Under the platform'],
        [
          [
            '7',
            '旧站平面图上，斜坡通向下面一层。',
            'On the original map a ramp leads to a lower floor.',
            '展开车队底联',
            'Unfold the copy',
          ],
          [
            '4',
            '底联上的停车位在坡底。旧站有两层。',
            'The bay is at the foot of the ramp. The station has two levels.',
            '按原图核实下站位置',
            'Confirm the lower stop',
            () => {},
          ],
        ],
      ],
      glass: [
        5,
        ['验票声', 'Ticket check'],
        [
          [
            '2',
            '她说，来接我的人，都得验票。',
            'She had a ticket check for whoever came to get her.',
            '轻敲后窗',
            'Tap the rear window',
          ],
          ['2', '一声。', 'Once.', '再敲一下', 'Tap again'],
          [
            '2',
            '两下敲门，最后还少了一声。',
            'Two knocks. One last sound is missing.',
            '沿玻璃划下去',
            'Trace down the glass',
          ],
          [
            '2',
            '两短，一长。那边把整句还给了我。',
            'Two short knocks and a long scrape. Her reply matches.',
            '把最后一声也报给现场',
            'Report the last sound too',
            () => {},
          ],
        ],
      ],
      words: [
        5,
        ['第十下', 'The tenth count'],
        [
          [
            'pen17',
            '我放下车钥匙。还有一句得等她说完。',
            'I lay down the keys. One more thing to hear from her.',
            '等满满说完',
            'Listen to Manman',
          ],
          [
            '11',
            '满满　爸，说话要算话的。',
            'Manman    Dad, you have to keep your promises.',
            '签收补充记录',
            'Sign for the addendum',
            () => {},
            null,
            'note-child',
          ],
        ],
      ],
      boat: [
        5,
        ['五分钟', 'Five minutes'],
        [
          [
            'boat17',
            '她把纸船收回前袋。我第一次想起，答应她的五分钟有多长。',
            'She slips the boat back into her pocket. I remember the five minutes I promised.',
            '把车停到她身边',
            'Stop beside her',
          ],
          [
            '3',
            '我交出营运证，回来放了一束花。',
            'I surrendered my licence and came back with flowers.',
            '收下这张旧票',
            'Save this old ticket',
            () => {},
          ],
        ],
      ],
      home: [
        5,
        ['满载而归', 'A full cab'],
        [
          [
            'paper17',
            '我把漏下的证词补齐，在存根上画了两个座位。',
            'I complete my statement and draw two seats on the stub.',
            '等最后一位乘客',
            'Wait for one more passenger',
          ],
          [
            '15',
            '两个人都上了车。回家这趟，不用补钱。',
            'Both passengers are aboard. No extra fare on the way home.',
            '送他们回家',
            'Take them home',
            () => {},
          ],
        ],
      ],
    }
    const requires = {
      map: ['ledger'],
      boat: ['bag', 'words'],
      home: ['paper', 'map', 'words'],
    }
    const done = () => get(key, {})
    function open() {
      page = ''
      step = 0
      panel('album')
    }
    function close() {
      ++serial
      mix.clear()
      home()
    }
    function view(k, i) {
      const [ch, , items] = pages[k],
        item = items[i]
      mediaGate.request('album:' + item[0] + (item[7] ? '|' + item[7] : ''), () => {
        page = k
        step = i
        played = ''
        journey.album(ch)
        panel('album')
        'glass' === k && mix.fx(3 === i ? 'scratch' : 'tap')
        if (item[7]) {
          const id = ++serial
          played = 'pending'
          $('noteContinue').disabled = !0
          mix.speak(item[7]).then(() => {
            !(function listen() {
              if (id === serial && $('noteContinue')) {
                if (mix.active || !humanPlay() || document.hidden) {
                  return setTimeout(listen, 90)
                }
                played = item[7]
                $('noteContinue').disabled = !1
              }
            })()
          })
        }
      })
    }
    function next() {
      if (!humanPlay() || document.hidden || mediaGate.busy || 'pending' === played) {
        return
      }
      const items = pages[page][2],
        item = items[step]
      if (step < items.length - 1) {
        return view(page, step + 1)
      }
      item[5]()
      put(key, {
        ...done(),
        [page]: !0,
      })
      open()
    }
    return {
      open,
      show: function show(header) {
        if (page) {
          const [ch, title, items] = pages[page],
            item = items[step]
          header(num(ch) + '   /   ' + (step + 1) + ' · ' + items.length, txt(title), T(item[1], item[2]))
          const im = new Image()
          im.className = 'record'
          im.alt = txt(title)
          im.src = fileUrl(item[0] + '.webp')
          $('sheet').insertBefore(im, $('sheet').children[2])
          const b = menuButton(T(item[3], item[4]), next, 'gold')
          b.id = 'noteContinue'
          b.disabled = 'pending' === played
          menuButton(T('回到手记', 'Back to notes'), () => {
            ++serial
            mix.stopVoice()
            open()
          })
        } else {
          const a = done()
          header(
            T('七号车　·　旧版', 'Cab Seven   /   Archive'),
            T('旧案手记', 'Old case notes'),
            T(
              '旧故事的十段片刻，可单独翻阅。不会改写《十七分钟》的行程。',
              'Ten optional moments from the earlier story. Your current fare stays intact.',
            ),
            T('旧版小票 ', 'Old receipts ') + oldEnds().length + ' / 6',
          )
          menuButton(T('回片名页', 'Title screen'), close, 'gold')
          for (const [k, [ch, name]] of Object.entries(pages)) {
            const locked = requires[k]?.filter((t) => !a[t])
            const note = locked?.length
              ? ' · ' + T('先读', 'First read ') + txt(pages[locked[0]][1])
              : a[k]
                ? T('　已读', '   Read')
                : ''
            const b = menuButton(
              txt(name) + note,
              () => {
                mix.init()
                view(k, 0)
              },
              'item',
            )
            b.dataset.key = num(ch)
            b.disabled = !!locked?.length
          }
        }
      },
    }
  })()
  const canvas = $('world'),
    ctx = canvas.getContext('2d', {
      alpha: !0,
    }),
    frames = {},
    cell = 'lu ticket front shift watch shen fang ferry bridge'.split(' ')
  const aim = {
    bridge: 0.53,
    ticket: 0.43,
    front: 0.67,
    lu: 0.44,
    shen: 0.49,
    watch: 0.49,
    shift: 0.47,
    fang: 0.39,
    9: 0.6,
    11: 0.43,
    0: 0.53,
    14: 0.5,
    shop0: 0.5,
    ferry: 0.48,
    bank17: 0.56,
    mic10: 0.61,
  }
  let W,
    H,
    scale,
    view,
    dirty = !0,
    still = '',
    prevImg = '',
    fade = 0,
    look = '',
    until = 0
  function frame(k) {
    'phone' === k && (k = 'mic10')
    const index = cell.indexOf(k),
      file = index < 0 ? ('street' === k ? 'street.jpg' : k + '.webp') : 'sheet.webp'
    let im = frames[file]
    if (!im) {
      im = new Image()
      frames[file] = im
      im.onload = () => (dirty = !0)
      im.src = fileUrl(file)
    }
    if (!im.naturalWidth) {
      return null
    }
    const w = im.naturalWidth,
      h = im.naturalHeight
    return index < 0
      ? [im, 0, 0, w, h]
      : [im, ((index % 3) * w) / 3 + 2, (Math.floor(index / 3) * h) / 3 + 2, w / 3 - 4, h / 3 - 4]
  }
  function paint(k, x, y, w, h, cx = aim[k] ?? 0.5, cy = 0.47, zoom = 1) {
    let f = frame(k)
    if (!f) {
      return !1
    }
    const r = Math.min(f[3] / w, f[4] / h) / zoom,
      sw = w * r,
      sh = h * r
    const left = clamp(f[3] * cx - sw / 2, 0, f[3] - sw),
      top = clamp(f[4] * cy - sh / 2, 0, f[4] - sh)
    ctx.drawImage(f[0], f[1] + left, f[2] + top, sw, sh, x, y, w, h)
    return !0
  }
  function lens(k) {
    if (k !== still) {
      prevImg = 'street' === still ? '' : still
      still = k
      frame(k)
      fade = 0.21
      dirty = !0
    }
  }
  const cabInsets = {
    bottom: 0,
    top: 0,
  }
  function resize() {
    W = innerWidth
    H = innerHeight
    scale = Math.min(window.devicePixelRatio || 1, 1.65, 2000 / Math.max(W, H))
    canvas.width = Math.round(W * scale)
    canvas.height = Math.round(H * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    const portrait = W < H,
      w = Math.max(W, 1.77778 * H),
      h = 0.5625 * w
    const x = (W - w) * (portrait ? 0.646 : 0.54),
      y = 0.32 * (H - h)
    view = {
      w,
      h,
      x,
      y,
    }
    const safeTop = parseFloat(getComputedStyle(document.querySelector('header')).top) || 0
    cabInsets.bottom = parseFloat(getComputedStyle($('pedals')).bottom) || 0
    cabInsets.top = safeTop
    const left = clamp(x + 0.547 * w, 4, 0.79 * W),
      top = Math.max(portrait ? Math.max(safeTop + 55, W <= 360 ? 82 : 71) : safeTop, y + 0.075 * h)
    const navSpace = Math.max(74, W - left - 184)
    const width = Math.min(0.225 * w, W - left - 7, portrait ? W : navSpace),
      height = Math.max(38, Math.min(0.13 * h, 0.39 * width, portrait ? 0.135 * H : 100))
    Object.assign(view, {
      left,
      top,
      width,
      height,
    })
    $('tip').style.top = portrait ? Math.max(top + height + 98, 0.36 * H) + 'px' : top + height + 27 + 'px'
    Object.assign($('glass').style, {
      left: left + 'px',
      top: top + 'px',
      width: width + 'px',
      height: height + 'px',
    })
    for (const k of ['meter', 'passenger']) {
      $(k).style.top = portrait ? Math.max(top + height + 18, 0.23 * H) + 'px' : ''
    }
    dirty = !0
  }
  function back() {
    return !run || ['key', 'oldBridge'].includes(run.id)
      ? 'key' === run?.id && road?.progress >= 0.38
        ? 'fang'
        : 'lu'
      : ['booth', 'boss'].includes(run.id)
        ? 'empty'
        : 'team' === run.id
          ? '11'
          : run.ch >= 4 || (run.flags.solo && !['open', 'north'].includes(run.id))
            ? 'empty'
            : 'lu'
  }
  function roundBox(x, y, w, h, r) {
    ctx.beginPath()
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h)
  }
  function mirror() {
    const { left: x, top: y, width: w, height: h } = view
    const key = back()
    ctx.save()
    ctx.translate(x + 0.5 * w, y + 0.5 * h)
    ctx.rotate(-0.05)
    ctx.translate(0.5 * -w, 0.5 * -h)
    roundBox(0, 0, w, h, 0.22 * h)
    ctx.lineWidth = 7
    ctx.strokeStyle = '#15191a'
    ctx.stroke()
    ctx.clip()
    ctx.fillStyle = '#0b1115'
    ctx.fillRect(0, 0, w, h)
    'empty' !== key
      ? paint(key, 0, 0, w, h, 'fang' === key ? 0.39 : 0.48, 'fang' === key ? 0.4 : 0.32, 1.11)
      : firstDrive.mirrorIn(0, 0, w, h)
    ctx.fillStyle = '#23444036'
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }
  function drawRoad(dt) {
    const c = ctx
    if (firstDrive.draw(dt)) {
      mirror()
      if (look && until > elapsed) {
        const tall = W < H,
          ww = tall ? 0.91 * W : Math.min(0.47 * W, 0.93 * H),
          hh = 0.51 * ww
        const x = (W - ww) / 2,
          y = clamp(0.32 * (H - hh), 50, 0.36 * H)
        c.save()
        c.fillStyle = '#0008'
        c.fillRect(0, 0, W, H)
        c.shadowColor = '#000'
        c.shadowBlur = 18
        roundBox(x, y, ww, hh, 9)
        c.strokeStyle = '#ffdea190'
        c.lineWidth = 2
        c.stroke()
        c.clip()
        'vacant' === look ? firstDrive.mirrorIn(x, y, ww, hh) : paint(look, x, y, ww, hh)
        c.restore()
      }
    } else {
      paint('street', 0, 0, W, H, 0.64)
    }
  }
  function render(dt) {
    if ('road' === kind && road && !previewing()) {
      drawRoad(dt)
      return
    }
    previewing() && road && firstDrive.reset()
    if (!dirty && fade <= 0 && !previewing() && 'curb' !== kind) {
      return
    }
    dirty = !1
    if (previewing() || 'curb' === kind) {
      const demo = previewing(),
        t = demo ? demoTime : localTime
      const box = $(demo ? 'preview' : 'glass').getBoundingClientRect(),
        cx = box.x + 0.5 * box.width
      const w = demo ? Math.min(0.85 * box.width, 1.16 * H, 560) : box.width,
        h = demo ? 0.375 * w : box.height
      const x = cx - 0.5 * w,
        y = demo ? box.y + Math.max(6, 0.32 * box.height - 0.5 * h) : box.y
      ctx.globalAlpha = 1
      paint('street', 0, 0, W, H, 0.28, 0.68, 1.2 + 0.015 * t)
      ctx.save()
      ctx.fillStyle = '#030f19a6'
      ctx.fillRect(0, 0, W, H)
      ctx.translate(x + 0.5 * w, y + 0.5 * h)
      ctx.rotate(-0.05)
      roundBox(0.5 * -w, 0.5 * -h, w, h, 0.21 * h)
      ctx.lineWidth = 14
      ctx.strokeStyle = '#12171b'
      ctx.stroke()
      ctx.clip()
      paint('lu', 0.5 * -w, 0.5 * -h, w, h, 0.44, 0.38, 1.07 + 0.04 * Math.sin(t))
      ctx.restore()
      if (demo) {
        if (t < 2.17) {
          const u = clamp((t - 0.86) / 0.67, 0, 1)
          ctx.beginPath()
          ctx.arc(x + 0.63 * w, y + h * (1.68 - 1.11 * u), t > 1.55 ? 10 : 13, 0, 2 * Math.PI)
          ctx.fillStyle = '#fff'
          ctx.fill()
          return
        }
      } else {
        const zoomed = !!look && until > elapsed
        const caption = $('glass').querySelector('span')
        caption.hidden !== zoomed && (caption.hidden = zoomed)
        if (!zoomed) {
          return
        }
      }
      const passenger = !demo || t < 4.7
      paint(passenger ? 'lu' : 'ticket', 0, 0, W, H, passenger ? 0.48 : 0.53, 0.47, 1.04 + 0.019 * t)
      const g = ctx.createLinearGradient(0, 0.32 * H, 0, 0.87 * H)
      g.addColorStop(0, '#030f1800')
      g.addColorStop(1, '#030f18dc')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
      return
    }
    const key = still
    ctx.globalAlpha = 1
    if (!frame(key)) {
      return
    }
    const cover = 'home' === kind || previewing(),
      portrait = H > W
    function photo(k) {
      if (frame(k)) {
        if (portrait && !cover) {
          paint(k, 0, 0, W, H)
          ctx.fillStyle = '#071017d9'
          ctx.fillRect(0, 0, W, H)
          const height = Math.min(0.66 * H, 1.14 * W),
            y = 0.28 * (H - height)
          paint(k, 0, y, W, height)
          const g = ctx.createLinearGradient(0, y, 0, y + height)
          g.addColorStop(0, '#061117')
          g.addColorStop(0.13, '#06111700')
          g.addColorStop(0.74, '#06111700')
          g.addColorStop(1, '#061117')
          ctx.fillStyle = g
          ctx.fillRect(0, y, W, height)
        } else {
          paint(k, 0, 0, W, H, aim[k] ?? 0.5, portrait ? 0.65 : 0.48)
        }
      }
    }
    if (fade > 0 && prevImg && !previewing()) {
      photo(prevImg)
      ctx.globalAlpha = 1 - fade / 0.21
      fade = Math.max(0, fade - dt)
    } else {
      fade = 0
    }
    photo(key)
    ctx.globalAlpha = 1
  }
  function directMedia() {
    let speech = null,
      music = null,
      rain = null,
      engine = null,
      track = '',
      errors = 0
    const players = () => [rain, engine, music, speech].filter(Boolean)
    function play(x) {
      if (x && !x.ended && x.paused && listening()) {
        try {
          x.play()?.catch((e) => {
            'AbortError' !== e.name && errors++
          })
        } catch {
          errors++
        }
      }
    }
    function make(key, loop, gain) {
      const a = new Audio()
      a.preload = 'auto'
      a.src = fileUrl(key)
      a.loop = loop
      a.volume = gain
      a.muted = muted
      if (loop && a.volume > 0.18) {
        a.muted = !0
        a.dataset.noGain = '1'
      }
      return a
    }
    function stop(x) {
      if (x) {
        x.onended = x.onerror = null
        x.pause()
        x.removeAttribute('src')
        x.load()
      }
    }
    function sync() {
      for (const x of players()) {
        x.muted = muted || !!x.dataset.noGain
        listening() ? play(x) : x.pause()
      }
    }
    function stopVoice() {
      stop(speech)
      speech = null
    }
    return {
      init: function init() {
        if (!rain) {
          rain = make('rain0.mp3', !0, 0.022)
          engine = make('engine0.mp3', !0, 0.028)
        }
        sync()
      },
      score: function score(name) {
        engine && (engine.volume = 'road' === kind ? 0.028 : 0)
        if (mediaGate.ready(name + '.mp3') && track !== name) {
          stop(music)
          music = make(name + '.mp3', !0, 0.055)
          track = name
          play(music)
        }
      },
      sync,
      speak: async function speak(key) {
        stopVoice()
        if (!key || !LEN[key]) {
          return 0
        }
        const a = (speech = make(key + '.mp3', !1, 0.9))
        a.onerror = () => {
          if (speech === a) {
            speech = null
            errors++
          }
        }
        play(a)
        return LEN[key]
      },
      stopVoice,
      rev: function rev(speed) {
        engine &&
          Math.abs(engine.playbackRate - (0.86 + 0.005 * speed)) > 0.035 &&
          (engine.playbackRate = 0.86 + 0.005 * speed)
      },
      clear: function clear() {
        for (const a of players()) {
          stop(a)
        }
        rain = music = speech = engine = null
        track = ''
      },
      fx() {},
      load() {},
      blend() {},
      get active() {
        return !!speech && !speech.paused && !speech.error && !speech.ended && speech.readyState >= 2
      },
      get state() {
        return players().some((a) => !a.paused) ? 'running' : rain ? 'suspended' : 'none'
      },
      get errors() {
        return errors
      },
    }
  }
  const mix = (() => {
    const external = 'file:' === location.protocol && !ASSET['shift.mp4']
    if (external || (!window.AudioContext && !window.webkitAudioContext)) {
      return directMedia()
    }
    let ac,
      master,
      dialog,
      beds,
      live,
      engine,
      rain,
      enabled = !1,
      song = '',
      track = null,
      failures = 0,
      stamp = 0,
      rate = 0
    const cache = new Map()
    function decode(k) {
      if (!ac) {
        return Promise.resolve(null)
      }
      if (!cache.has(k)) {
        const ctl = new AbortController(),
          timeout = setTimeout(() => ctl.abort(), 9000)
        const job = fetch(fileUrl(k), {
          signal: ctl.signal,
        })
          .then((r) => {
            if (!r.ok) {
              throw Error(r.status)
            }
            return r.arrayBuffer()
          })
          .then((b) => ac.decodeAudioData(b))
          .catch(() => {
            failures++
            cache.delete(k)
            return null
          })
          .finally(() => clearTimeout(timeout))
        cache.set(k, job)
        if (cache.size > 46) {
          for (const [k0] of cache) {
            if (k0.startsWith('s') && k0 !== k) {
              cache.delete(k0)
              break
            }
          }
        }
      }
      return cache.get(k)
    }
    function gain(bus, x = 0) {
      let g = ac.createGain()
      g.gain.value = x
      g.connect(bus)
      return g
    }
    function set(g, v, t = 0.1) {
      if (g && ac) {
        g.gain.cancelScheduledValues(ac.currentTime)
        g.gain.setTargetAtTime(v, ac.currentTime, t)
      }
    }
    function sync() {
      if (ac) {
        enabled = listening()
        if (enabled) {
          'running' !== ac.state && ac.resume().catch(() => {})
          set(master, muted ? 0 : 0.91, 0.027)
        } else {
          'suspended' !== ac.state && ac.suspend().catch(() => {})
        }
      }
    }
    function stopVoice() {
      stamp++
      if (live) {
        const v = live
        live = null
        v.node.onended = null
        set(v.level, 0, 0.006)
        try {
          v.node.stop(ac.currentTime + 0.034)
        } catch {}
      }
    }
    function blend() {
      const driving = 'road' === kind,
        talk = !!live
      set(rain?.level, driving ? 0.024 : 0.03, 0.56)
      set(engine?.level, driving ? 0.037 : 0, 0.32)
      set(track?.level, talk ? 0.045 : 0.088, talk ? 0.075 : 0.64)
    }
    async function loop(name) {
      const b = await decode(name)
      if (!b) {
        return null
      }
      const n = ac.createBufferSource(),
        level = gain(beds)
      n.buffer = b
      n.loop = !0
      n.loopStart = 0.18
      n.loopEnd = b.duration
      n.connect(level)
      n.start(0, 0.18)
      return {
        node: n,
        level,
      }
    }
    return {
      init: function init() {
        if (!ac) {
          const A = window.AudioContext || window.webkitAudioContext
          if (!A) {
            return
          }
          ac = new A({
            latencyHint: 'interactive',
          })
          master = gain(ac.destination, 0)
          dialog = gain(master, 0.91)
          beds = gain(master, 0.92)
          loop('rain0.mp3').then((x) => {
            rain = x
            blend()
          })
          loop('engine0.mp3').then((x) => {
            engine = x
            blend()
          })
        }
        sync()
      },
      score: function score(name) {
        if (mediaGate.ready(name + '.mp3')) {
          if (ac && name !== song) {
            song = name
            loop(name + '.mp3').then((x) => {
              if (song === name) {
                if (track) {
                  set(track.level, 0, 0.34)
                  track.node.stop(ac.currentTime + 1.9)
                }
                track = x
                blend()
              } else {
                x?.node.stop()
              }
            })
          } else {
            blend()
          }
        } else {
          blend()
        }
      },
      sync,
      speak: async function speak(cue) {
        stopVoice()
        const id = stamp
        if (!cue || !ac || !LEN[cue]) {
          blend()
          return 0
        }
        const b = await decode(cue + '.mp3')
        if (!b || id !== stamp) {
          return 0
        }
        const node = ac.createBufferSource(),
          level = gain(dialog, 1)
        node.buffer = b
        node.connect(level)
        node.start()
        live = {
          node,
          level,
          at: ac.currentTime,
          stamp: id,
        }
        node.onended = () => {
          if (live?.node === node) {
            live = null
            blend()
          }
          level.disconnect()
        }
        blend()
        return b.duration
      },
      stopVoice,
      fx: function fx(name) {
        if (!ac || !listening() || muted) {
          return
        }
        const t = ac.currentTime
        if ('scratch' === name) {
          const b = ac.createBuffer(1, Math.round(0.45 * ac.sampleRate), ac.sampleRate),
            d = b.getChannelData(0)
          for (let i = 0; i < d.length; i++) {
            d[i] = 0.071 * (Math.random() - 0.5) * Math.sin((i / d.length) * Math.PI)
          }
          const n = ac.createBufferSource()
          n.buffer = b
          n.connect(beds)
          n.start()
          return
        }
        const tones =
          'tap' === name
            ? [285]
            : 'phone' === name
              ? [660, 880]
              : 'bell' === name
                ? [784, 784, 784]
                : 'blip' === name
                  ? [530]
                  : [250, 180]
        tones.forEach((h, i) => {
          const n = ac.createOscillator(),
            g = gain(beds),
            at = t + i * ('bell' === name ? 0.37 : 0.13)
          n.frequency.value = h
          n.connect(g)
          g.gain.setValueAtTime(0.0001, at)
          g.gain.exponentialRampToValueAtTime(0.032, at + 0.01)
          g.gain.exponentialRampToValueAtTime(0.0001, at + ('bell' === name ? 0.6 : 0.155))
          n.start(at)
          n.stop(at + 0.65)
        })
      },
      rev: function rev(speed, rpm = 710) {
        const target = 0.78 + 0.008 * speed + 0.00032 * clamp(rpm - 710 - 11 * speed, 0, 300)
        if (engine && !(Math.abs(target - rate) < 0.009)) {
          rate = target
          engine.node.playbackRate.setTargetAtTime(target, ac.currentTime, 0.22)
        }
      },
      clear: function clear() {
        stopVoice()
        song = ''
        if (track) {
          track.node.stop()
          track = null
        }
        sync()
      },
      blend,
      load: (k) => k && LEN[k] && decode(k + '.mp3'),
      get active() {
        return !!live && 'running' === ac.state
      },
      get state() {
        return ac?.state || 'none'
      },
      get errors() {
        return failures
      },
      get time() {
        return ac?.currentTime || 0
      },
    }
  })()
  let foot = 0,
    hand = 0,
    action = '',
    savedSecond = 0
  function gasOff() {
    foot = 0
    for (const k of ['gas', 'brake']) {
      $(k).classList.remove('on')
    }
  }
  function steerOff() {
    hand = 0
    for (const k of ['left', 'right']) {
      $(k).classList.remove('on')
    }
  }
  function makeRoad(cursor) {
    const [, duration, zone] = node.mode.split(':'),
      cruise = (['town', 'works', 'yard', 'bank'].includes(zone) ? 36 : 48) / 3.6
    cursor || (run.preRoad = structuredClone(run.stats))
    action = ''
    savedSecond = 0
    return {
      zone,
      cruise,
      total: Number(duration) * cruise,
      speed: 3.6 * cruise * 0.83,
      lane: 0,
      seconds: 0,
      progress: 0,
      steer: 0,
      lateral: 0,
      branchShift: 0,
      look: 0,
      bob: 0,
      roll: 0,
      pitch: 0,
      accel: 0,
      rpm: 1080,
      avoid: ['ramp', 'gate', 'oldBridge', 'west', 'upper'].includes(run.id) ? 1 : -1,
      passed: !1,
      hazard: 0,
      ...cursor,
      turnEnd: 0,
      powerEnd: 0,
    }
  }
  function roadAction() {
    if ('curb' === kind) {
      return test('meter') ? '' : 'meter'
    }
    const p = road.progress,
      id = run.id
    if ('open' === id) {
      if (p < 0.115 && !test('meter')) {
        return 'meter'
      }
      if (12 === at && !test('pickup')) {
        return 'pickup'
      }
      if (20 === at && !test('watch')) {
        return 'watch'
      }
    }
    return 'key' === id && p >= 0.38 && !test('sawKey')
      ? 'keys'
      : 'return' === id && p > 0.54 && !test('onAir') && !test('parked')
        ? 'turnout'
        : p > 0.68 && p < 0.88 && ['north', 'ramp'].includes(id) && !test('steerL') && !test('steerR')
          ? 'fork'
          : p > 0.82 && at >= lines.length - 2 && !['return', 'north', 'ramp'].includes(id) && !test('stop' + id)
            ? 'in'
            : 'gate' === id && p < 0.58 && !test('wiper')
              ? 'wiper'
              : ''
  }
  function lookAt(front = !1) {
    if (!running() || (!road && 'curb' !== kind)) {
      return
    }
    const key = front ? 'front' : back()
    look = 'empty' === key ? 'vacant' : key
    until = elapsed + 2.15
    lastAction = elapsed
    if ('fang' === key && !test('sawKey')) {
      mark('sawKey')
      toast('方海取走了九号钥匙', 'Fang took the keys to Nine.', 1.85)
    }
    'lu' !== key || ('open' !== run.id && 'curb' !== kind) || mark('witness')
    if ('curb' === kind) {
      roadHUD()
      save()
    }
    front && mark('front')
    front || 'return' !== run.id || mark('rear')
  }
  function eventBtn() {
    if (!running() || (!road && 'curb' !== kind)) {
      return
    }
    const a = roadAction()
    if ('keys' !== a) {
      if ('turnout' !== a && 'in' !== a) {
        if (a && 'fork' !== a) {
          'meter' === a && mark('manualMeter')
          mark(a)
          mix.fx('blip')
          lastAction = elapsed
          'curb' === kind && save()
          ;('pickup' !== a && 'watch' !== a) || loading || (remain = Math.min(0.28, remain))
          roadHUD()
        }
      } else {
        pedal(-1)
        gasOff()
      }
    } else {
      lookAt()
    }
  }
  function pedal(dir) {
    if (running() && road) {
      foot = dir
      lastAction = elapsed
      road.powerEnd = road.seconds + 0.29
      road.power = dir
      $(dir > 0 ? 'gas' : 'brake').classList.add('on')
      if ('turnout' === roadAction()) {
        mark(dir < 0 ? 'parked' : 'onAir')
        toast(
          dir < 0 ? '停靠带　·　电话给陆峥' : '主路　·　守平接通公频',
          dir < 0 ? 'Turnout · Lu takes the call' : 'Main lane · Chen goes on air',
        )
      } else {
        dir < 0 && 'in' === roadAction() && mark('stop' + run.id)
      }
      roadHUD()
    }
  }
  function steer(dir) {
    if (!running() || !road) {
      return
    }
    hand = dir
    lastAction = elapsed
    $(dir < 0 ? 'left' : 'right').classList.add('on')
    road.turnEnd = road.seconds + 0.38
    road.turn = dir
    const fork = ['north', 'ramp'].includes(run.id) && road.progress > 0.68 && road.progress < 0.88
    if (fork && ('fork' === roadAction() || (road.progress < 0.88 && test(dir < 0 ? 'steerR' : 'steerL')))) {
      delete run.flags.steerL
      delete run.flags.steerR
      mark(dir < 0 ? 'steerL' : 'steerR')
      const north = 'north' === run.id
      toast(
        dir < 0 ? (north ? '左线　施工口' : '让后车看住渡船') : north ? '右线　旧站' : '接入车队电台',
        dir < 0 ? (north ? 'Service lane' : 'Watch the ferry') : north ? 'Old station' : 'Fleet radio',
      )
      mix.fx('blip')
    }
  }
  function roadHUD() {
    const id = run.id,
      a = (action = roadAction())
    if ('curb' === kind) {
      $('event').classList.remove('ringing')
      $('event').hidden = 'meter' !== a
      B('event', '打表', 'Meter on')
      $('remain').textContent = test('meter') ? '¥ 8' : ''
      $('glass').querySelector('span').hidden = !1
      test('witness') && ($('glass').querySelector('span').textContent = T('陆峥在车里', 'Lu is in the cab'))
      return
    }
    const p = road.progress
    $('speed').textContent = String(Math.round(road.speed)).padStart(2, '0')
    $('meter').querySelector('i').style.transform = 'scaleX(' + p + ')'
    $('remain').textContent =
      ('open' === id && (test('meter') || p >= 0.115) ? '¥ 8  ·  ' : '') + Math.round(road.total * (1 - p)) + ' m'
    let tip = '',
      btn = ''
    'open' === id && p < 0.095
      ? (tip = T('左右转向　按住加速或刹车', 'Steer left or right · Hold gas or brake'))
      : 'open' === id &&
        p > 0.13 &&
        p < 0.21 &&
        !test('witness') &&
        (tip = T('点后视镜，看看后排的人', 'Tap the mirror to see your passenger'))
    'meter' === a && (btn = T('打表', 'Meter on'))
    'pickup' === a && (btn = T('妈妈来电 · 提前接听', 'Mum · Answer now'))
    'watch' === a && (btn = T('满满来电 · 提前接听', 'Manman · Answer now'))
    'keys' === a && (btn = T('看交班箱', 'Check the drop'))
    'wiper' === a && (btn = T('加快雨刷', 'Fast wipers'))
    if ('turnout' === a) {
      tip = T('刹车靠边，陆峥打电话　加速上桥，你开公频', 'Brake for Lu’s call · Gas to speak on air')
      btn = T('靠边接电话', 'Pull in for call')
    }
    'fork' === a &&
      (tip =
        'north' === id
          ? T('左转　施工口　　 右转　旧站', 'Left · Service lane     Right · Old station')
          : T('左线　盯住渡船　　 右线　呼叫车队', 'Left · Watch ferry     Right · Call fleet'))
    'in' === a && (btn = T('靠边停车', 'Pull over'))
    ;('north' === id || 'ramp' === id) &&
      p >= 0.68 &&
      (test('steerL')
        ? (tip =
            'north' === id
              ? T('已选左线　施工口', 'Left · Service lane')
              : T('已选左线　盯住渡船', 'Left · Watch ferry'))
        : test('steerR')
          ? (tip =
              'north' === id
                ? T('已选右线　旧站', 'Right · Old station')
                : T('已选右线　车队频道', 'Right · Dispatch'))
          : p >= 0.88 && (tip = T('未选道　停车后决定', 'No lane chosen · Decide at the stop')))
    road.hazard > 3 &&
      road.hazard < 71 &&
      !a &&
      (tip =
        1 === road.avoid
          ? T('右侧施工，向左避让', 'Roadworks · Keep left')
          : T('左侧施工，向右避让', 'Roadworks · Keep right'))
    'return' === id &&
      (test('parked') || test('onAir')) &&
      (tip = test('parked')
        ? T('准备靠边　·　陆峥先说', 'Pulling in · Lu speaks first')
        : T('继续过桥　·　守平先说', 'Crossing · Chen speaks first'))
    road.speed < 1 && foot < 0 && (tip = T('松开刹车继续', 'Release to move'))
    'return' === id &&
      p > 0.18 &&
      p < 0.29 &&
      !test('front') &&
      (tip = T('这回，他坐在你旁边', 'He’s beside you this time'))
    $('tip').hidden = !tip || !!(look && until > elapsed)
    $('glass').querySelector('span').hidden = until > elapsed
    $('tip').textContent !== tip && ($('tip').textContent = tip)
    const ringing = 'pickup' === a || 'watch' === a
    $('event').classList.toggle('ringing', ringing)
    ringing && $('event').style.setProperty('--timeLeft', Math.max(0, Math.min(1, remain / 4)).toFixed(3))
    $('event').hidden = !btn
    $('event').textContent !== btn && ($('event').textContent = btn)
    const pulling = test('stop' + id) || (test('parked') && 'return' === id)
    $('gas').textContent = T('加速', 'Gas')
    $('brake').textContent = pulling ? T('停靠', 'Stop') : T('刹车', 'Brake')
  }
  function pullingIn() {
    return test('stop' + run.id) || ('return' === run.id && test('parked'))
  }
  function arrivalBay() {
    return (
      pullingIn() ||
      ['open', 'gate', 'old', 'dock', 'terminal', 'west', 'pair', 'team', 'before', 'boss', 'booth'].includes(
        run.id,
      )
    )
  }
  function driveETA() {
    const left = road.total * (1 - road.progress)
    const pace = foot > 0 ? Math.min(60, 3.6 * road.cruise + 16) / 3.6 : road.cruise
    if (!arrivalBay()) {
      return left / pace
    }
    const speed = pullingIn() ? Math.min(pace, 24 / 3.6) : pace
    const limit = ((3.6 * speed) / 8.5) ** 2
    const remaining = Math.min(left, limit)
    const stop = (2 * Math.sqrt(remaining) * 3.6) / 8.5
    const near = pullingIn() ? Math.min(39, left) : left
    return stop + Math.max(0, near - limit) / speed + (left - near) / pace
  }
  function advanceCab(d, dt) {
    const { min, max, exp, sin, sqrt } = Math
    const z = d.total * d.progress,
      left = d.total - z,
      normal = 3.6 * d.cruise
    const curve = firstDrive.yaw(z + 14) - firstDrive.yaw(z)
    const bend = Math.abs(curve),
      ease = 1 - exp(4 * -dt)
    const command = foot || (d.seconds < d.powerEnd ? d.power : 0)
    const wheel = hand || (d.seconds < d.turnEnd ? d.turn : 0)
    const pull = pullingIn(),
      bay = arrivalBay()
    const gap = ('key' === run.id ? 0.27 : 0.49) * d.total - z
    const works = ['ramp', 'gate', 'oldBridge', 'west', 'upper', 'pair', 'team', 'key', 'open'].includes(run.id)
    d.hazard = works && gap > -7 && gap < 95 ? gap : 0
    const fork = ('north' === run.id || 'ramp' === run.id) && d.progress > 0.68
    fork && d.progress < 0.88 && !test('steerL') && !test('steerR') && hand && steer(hand)
    const side = fork ? (test('steerL') ? -1 : test('steerR') ? 1 : 0) : 0
    const verge = pull ? clamp((74 - left) / 49, 0, 1) : 0
    const targetLane = wheel ? 0.96 * wheel : side ? 0.17 * side : 1.04 * verge
    const forkVelocity = clamp(2.4 * ((side > 0 ? firstDrive.forkWidth(z) : 0) - d.branchShift), -1.83, 1.83)
    d.branchShift += forkVelocity * min(1, d.speed / 16) * dt
    const direction = wheel ? 2.35 : side || pull ? 1.36 : 0.92
    const vx = clamp((targetLane - d.lane) * direction, -1.66, 1.66)
    d.lateral += (vx - d.lateral) * (1 - exp(6.5 * -dt))
    const traction = min(1, d.speed / 23)
    d.lane = clamp(d.lane + d.lateral * traction * dt, -1.14, 1.14)
    let target = command < 0 ? 0 : command > 0 ? min(60, normal + 16) : normal
    const bendLimit = 60 - 190 * min(0.12, bend)
    target = min(target, bendLimit)
    works &&
      gap < 34 &&
      gap > -6 &&
      d.lane * d.avoid > -0.32 &&
      (target = min(target, 17 + 1.38 * max(0, gap - 8)))
    if (works && !d.passed && gap <= 4) {
      d.passed = !0
      d.lane * d.avoid <= -0.32
        ? mark('clear' + run.id)
        : gap >= 0 && d.speed > 12 && toast('减速通过施工区', 'Slow through roadworks', 1.1)
    }
    pull && left < 65 && (target = min(target, 24 + 0.69 * max(0, left - 32)))
    bay && (target = min(target, 8.5 * sqrt(max(0, left))))
    const desired = clamp(3.2 * (target - d.speed), command < 0 ? -27 : -14, command > 0 ? 13 : 8)
    d.accel += (desired - d.accel) * (1 - exp(-dt * (command < 0 ? 13 : 7)))
    const v0 = d.speed
    d.speed = clamp(v0 + clamp(d.accel * dt, -30 * dt, 13 * dt), 0, 62)
    if (command < 0 && d.speed < 0.55) {
      d.speed = 0
      d.accel = 0
    }
    d.braking = d.accel < -2.1 || command < 0
    d.progress = min(1, d.progress + ((v0 + d.speed) * dt) / 7.2 / d.total)
    if (d.progress >= 1 || (bay && d.total * (1 - d.progress) < 0.065)) {
      d.progress = 1
      d.speed = 0
      d.accel = 0
    }
    const turning = (d.lateral + forkVelocity) * traction
    d.look += (0.26 * curve + 0.039 * turning - d.look) * ease
    d.roll += (0.21 * curve + 0.012 * turning - d.roll) * ease
    d.steer += (clamp(1.29 * curve, -0.16, 0.16) + 0.136 * turning + 0.115 * wheel - d.steer) * ease
    d.bob =
      traction * (0.51 * sin(1.36 * z) + 0.76 * sin(0.53 * z) + 0.12 * sin(7 * z)) + 0.12 * sin(19 * d.seconds)
    d.pitch += (clamp(0.28 * d.accel, -6, 4) - d.pitch) * ease
    d.rpm += (710 + 11 * d.speed + 23 * max(0, d.accel) - d.rpm) * ease
    d.seconds += dt
  }
  function driveTick(dt) {
    const d = road
    for (let t = dt; t > 0; t -= 0.02) {
      advanceCab(d, Math.min(0.02, t))
    }
    'open' === run.id && d.progress > 0.115 && mark('meter')
    const finished = at === lines.length - 1 && remain <= 0 && !loading && !mix.active
    if (1 === d.progress && finished) {
      mix.rev(0)
      finishScene()
    } else {
      if (Math.floor(d.seconds / 4) > savedSecond) {
        savedSecond = Math.floor(d.seconds / 4)
        save()
      }
      roadHUD()
      mix.rev(d.speed, d.rpm)
    }
  }
  function hold(k, fn, end) {
    const b = $(k)
    b.addEventListener('pointerdown', (e) => {
      if (0 === e.button) {
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        fn()
      }
    })
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      b.addEventListener(ev, end)
    }
    b.addEventListener('click', (e) => {
      if (!e.detail) {
        fn()
        end()
      }
    })
  }
  hold('left', () => steer(-1), steerOff)
  hold('right', () => steer(1), steerOff)
  hold('gas', () => pedal(1), gasOff)
  hold('brake', () => pedal(-1), gasOff)
  $('glass').onclick = () => lookAt()
  $('passenger').onclick = () => lookAt(!0)
  $('event').onclick = eventBtn
  let swipe = null
  canvas.addEventListener('pointerdown', (e) => {
    if (road && running() && !swipe && 0 === e.button) {
      swipe = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        h: 0,
        v: 0,
        moved: !1,
      }
      canvas.setPointerCapture(e.pointerId)
    }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!swipe || swipe.id !== e.pointerId || !running() || !road) {
      return
    }
    const dx = e.clientX - swipe.x,
      dy = swipe.y - e.clientY
    const h = Math.abs(dx) > 28 ? Math.sign(dx) : 0,
      v = Math.abs(dy) > 29 ? Math.sign(dy) : 0
    if (h !== swipe.h) {
      swipe.h && steerOff()
      h && steer(h)
      swipe.h = h
    }
    if (v !== swipe.v) {
      swipe.v && gasOff()
      v && pedal(v)
      swipe.v = v
    }
    ;(h || v) && (swipe.moved = !0)
  })
  function releaseCab(e) {
    if (swipe && (!e || swipe.id === e.pointerId)) {
      swipe.h && steerOff()
      swipe.v && gasOff()
      'pointerup' === e?.type &&
        !swipe.moved &&
        firstDrive.hit(swipe.x, swipe.y) &&
        (['pickup', 'watch', 'meter'].includes(road && roadAction())
          ? eventBtn()
          : road && running() && toast(firstDrive.profile()[7], firstDrive.profile()[8], 1.4))
      swipe = null
    }
  }
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(k, releaseCab)
  }
  function releaseControls() {
    releaseCab()
    gasOff()
    steerOff()
    road && (road.turnEnd = road.powerEnd = 0)
  }
  const ROADS = {
    open: ['town', 'shop', 'high', 1.02, 0.85, 0.42, 1, '东渡口', 'East Ferry'],
    north: ['high', 'span', 'north', 0.72, 0.86, 0.5, 1, '客运入口', 'Passengers'],
    ramp: ['high', 'bank', 'pier', 1.22, 0.67, 0.58, 1, '车渡引道', 'Ferry Lane'],
    gate: ['works', 'works', 'depot', 0.79, 0.38, 0.84, -1, '施工便道', 'Works Access'],
    old: ['village', 'village', 'shop', 1.22, 0.75, 0.32, -1, '旧站早点', 'Breakfast'],
    dock: ['pier', 'pier', 'dock', 0.73, 0.32, 0.53, -1, '汽渡码头', 'Car Ferry'],
    radio: ['depot', 'works', 'north', 1.06, 0.41, 0.5, -1, '调度站', 'Dispatch'],
    terminal: ['bank', 'north', 'hall', 0.86, 0.45, 0.48, -1, '东岸服务台', 'Information'],
    key: ['yard', 'village', 'east', 1.1, 0.54, 0.56, -1, '七号车场', 'Cab Depot'],
    oldBridge: ['east', 'iron', 'village', 0.69, 1.06, 0.58, 1, '老江桥', 'Old Crossing'],
    booth: ['shop', 'iron', 'yard', 0.89, 0.91, 0.61, -1, '西岸公路', 'West Road'],
    boss: ['village', 'iron', 'depot', 1.0, 0.88, 0.62, -1, '夜班调度', 'Night Office'],
    return: ['north', 'east', 'span', 0.97, 0.8, 0.5, -1, '西岸方向', 'West Bank'],
    callRoad: ['span', 'span', 'bank', 0.53, 1.06, 0.44, -1, '沿江出口', 'Riverside'],
    lower: ['bank', 'bank', 'hall', 1.26, 0.58, 0.35, 1, '客运东门', 'Foot Passengers'],
    airRoad: ['span', 'span', 'high', 0.63, 0.92, 0.64, -1, '高架出口', 'Overpass'],
    upper: ['high', 'works', 'depot', 1.15, 0.85, 0.51, 1, '车队南门', 'Fleet Gate'],
    west: ['bank', 'pier', 'dock', 0.9, 0.32, 0.42, 1, '西岸码头', 'West Terminal'],
    pair: ['village', 'yard', 'depot', 1.17, 0.48, 0.27, 1, '车队大院', 'Taxi Yard'],
    team: ['shop', 'town', 'depot', 0.9, 0.65, 0.31, -1, '车队北门', 'North Gate'],
    before: ['depot', 'bank', 'hall', 1.02, 0.62, 0.2, -1, '西岸值班室', 'Duty Office'],
  }
  const firstDrive = (() => {
    const view = $('routeView'),
      hud = (function canvasHUD() {
        return document.getElementById('world')
      })(),
      c = hud.getContext('2d')
    let W = 1280,
      wide = !0,
      ready = !1,
      started = !1,
      failed = !1,
      lost = !1,
      mode = '',
      liveRoute = '',
      pathLength = 940,
      profile = ROADS.open,
      baseNoise = 0,
      layoutKey = '',
      langKey = -1
    const taxiText_line = (s) => s,
      pick = (a, b) => a + (b - a) * Math.random(),
      unit = (x) => clamp(x, 0, 1)
    const pack = 'cab mirror hills lake tarmac verge scrub pierre studio village places fronts'.split(' ')
    const old = () => ['key', 'oldBridge', 'booth', 'boss'].includes(liveRoute)
    const typeAt = (z) => profile[z < 0.26 * pathLength ? 0 : z < 0.72 * pathLength ? 1 : 2]
    const span = (t) => ['span', 'iron', 'high', 'east'].includes(t)
    const port = (t) => ['bank', 'pier', 'dock'].includes(t)
    const sign = () => profile[lang ? 8 : 7]
    const scenery = () => {
      const id = run?.id || 'open'
      if (ROADS[id]) {
        profile = ROADS[id]
        pathLength = road.total
        routeIndex = Object.keys(ROADS).indexOf(id) + 1
        liveRoute = id
      }
    }
    const { sin, cos, atan, abs, PI, sqrt, min, max, exp, floor } = Math,
      clamp = (x, a, b) => min(b, max(a, x))
    let seed = 893721
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    function canvas(w, h) {
      let c = document.createElement('canvas')
      c.width = w
      c.height = h
      return c
    }
    function circuit(fn, z) {
      z = ((z % 2112) + 2112) % 2112
      if (z < 1680) {
        return fn(z)
      }
      let k = (z - 1680) / 432
      k = k * k * (3 - 2 * k)
      return fn(z) * (1 - k) + fn(z - 2112) * k
    }
    let routeIndex = 0
    const bend = (z) =>
        profile[3] *
          (-8 * cos(z / 41 + 1.17 * routeIndex) +
            11 * sin(z / 77 - 0.8 * routeIndex) +
            23 * sin(z / 149 + routeIndex)) +
        ('ramp' === liveRoute ? 10 * sin(z / 38) : 0),
      climb = (z) => profile[4] * (0.88 * cos(z / 55) + 1.62 * sin(z / 107 + 0.41 * routeIndex)),
      path = (z) => circuit(bend, z),
      rise = (z) => circuit(climb, z),
      yaw = (z) => atan(0.5 * (path(z + 1) - path(z - 1))),
      bank = (x, a) => rise(a) + 0.19 * min(1, max(0, (abs(x) - 10) / 12)) * sin(0.129 * a + 0.11 * x)
    let gl
    const pics = {}
    let lakeTex
    let H = 1152,
      extra = 0
    let program,
      groundTexture,
      sprites,
      skyTex,
      carBatch,
      loc = {},
      scene = []
    function shader(type, src) {
      const s = gl.createShader(type)
      gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw Error(gl.getShaderInfoLog(s))
      }
      return s
    }
    function texture(c, wrap = !1) {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
      gl.generateMipmap(gl.TEXTURE_2D)
      for (let p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
        gl.texParameteri(gl.TEXTURE_2D, p, wrap ? gl.REPEAT : gl.CLAMP_TO_EDGE)
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      let an = gl.getExtension('EXT_texture_filter_anisotropic')
      an && gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4)
      return t
    }
    function initRenderer() {
      if (!gl) {
        throw Error(taxiText_line('需要支持 WebGL 2 的浏览器'))
      }
      program = gl.createProgram()
      gl.attachShader(
        program,
        shader(
          gl.VERTEX_SHADER,
          '\n layout(location=0) in vec3 pos;\n layout(location=1) in vec2 uv;\n layout(location=2) in vec3 info;\n uniform vec3 eye; uniform vec4 proj; uniform vec4 rot;\n uniform vec2 slope;uniform float tile;uniform float mirror; out vec2 v; out float d; out vec3 attr;out vec3 world;\n void main(){\n  v=uv; attr=info;world=pos;\n  if(info.x< -0.5){gl_Position=vec4(pos.xy,.99999,1.); d=0.;return;}\n  vec3 t=pos-eye;t.z+=tile;\n  if(mirror>.5){\n    float b=mod(pos.z,2112.),k=smoothstep(1680.,2112.,b);\n    float h=slope.x*(.88*cos(b/55.)+1.62*sin(b/107.+slope.y));\n    t.y=2.*h-pos.y-eye.y;\n  }\n  float z=t.z*rot.x+t.x*rot.y;\n  vec2 q=vec2(t.x*rot.x-t.z*rot.y,t.y);\n  q=vec2(q.x*rot.z-q.y*rot.w,q.y*rot.z+q.x*rot.w);\n  gl_Position=vec4(q*proj.xy+proj.zw*z,z*1.0005-.8,z);\n  d=z;\n }',
        ),
      )
      gl.attachShader(
        program,
        shader(
          gl.FRAGMENT_SHADER,
          "\n uniform sampler2D tex,noiseMap,sky,pavement,meadow,pierre,mirrorMap,fronts;\n uniform highp sampler2DShadow shadowMap;\n uniform vec4 sun;uniform vec2 climate;uniform vec4 haunt;uniform vec2 valley;\n uniform vec3 eye; uniform float mirror;\n uniform vec4 screen;\n in vec2 v; in float d; in vec3 attr; in vec3 world;\n out vec4 outColor;\n float noise2(vec2 p){return texture(noiseMap,p).r-.5;}\n float soft(float x,float a,float b){return smoothstep(a,b,x);}\n float band(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,x);}\n float gray(vec3 c){return dot(c,vec3(.22,.69,.09));}\n float lightAt(vec3 pos){\n  // Directional shadow atlas. Same basis as the light's depth pass.\n  vec2 q=pos.xz+vec2(.46,-2.65)*pos.y;\n  float stripe=clamp(floor((q.y+48.)/640.),0.,3.);\n  vec2 uv=vec2((q.x+64.)/128.,(q.y+56.-stripe*640.)/656.);\n  if(uv.x<=.003||uv.x>=.997)return 1.;\n  uv.x=(uv.x+stripe)*.25;\n  float z=.8-(pos.y+.13)/40.;\n  vec2 o=vec2(.49/2048.,.49/2048.);\n  return .25*(texture(shadowMap,vec3(uv+o,z))+texture(shadowMap,vec3(uv-o,z))+texture(shadowMap,vec3(uv+vec2(o.x,-o.y),z))+texture(shadowMap,vec3(uv+vec2(-o.x,o.y),z)));\n }\n vec3 terrain(float sunlit,vec2 frag,float flare){\n  float a=abs(v.x),z=v.y;\n  float n=noise2(v*.058),m=noise2(v*.46),g=noise2(v*.008);\n  float grain=noise2(v*.19);\n  float x=a+n*.08+m*.04+grain*.03;\n  float lane=abs(a-1.79);\n  vec2 tc=vec2(v.x*.114+.50,z*.057);\n  vec3 base=texture(pavement,tc).rgb;\n  float grit=gray(base)-.343;\n  vec3 asphalt=vec3(.32,.33,.349)+grit*1.1+.10*grain+.085*n+.048*m+.11*g+.07*noise2(v*vec2(.12,.003));\n  float tire=band(abs(lane-.84),.16,.16);\n  asphalt+=.017*band(lane,.55,.32)-.038*tire;\n  asphalt+=vec3(.13,.113,.085)*soft(x,3.52,4.);\n  float aa=clamp(fwidth(a)*.55,.006,.12);\n  float worn=a+n*.019+grain*.009;\n  float divider=sin((z-8.)/68.)>.5?band(worn,.071,aa)*smoothstep(.0,.12,3.-abs(mod(z,12.)-6.)):band(worn,.067,aa);\n  float marks=max(divider,band(abs(worn-3.46),.078,aa));\n  float wear=clamp(.87+grain*.61+n*.28+g*.31,0.,1.);\n  asphalt=mix(asphalt,mix(vec3(.99,.71,.25),vec3(.89,.87,.77),step(1.,a))+grain*.18,marks*wear);\n  vec3 soil=base*vec3(1.15,1.07,.91)+.14*g+.13*m;\n  vec3 grass=texture(meadow,v*.16).rgb;\n  vec3 wide=texture(meadow,world.zx*.038).rgb;\n  grass=mix(grass,wide,.42)+g*.12;\n  grass*=mix(vec3(.79,.86,.8),vec3(1.19,1.097,.855),smoothstep(-.1,.2,g+.2*sin(.5*a+.12*z)));\n  vec3 c=mix(asphalt,soil,soft(x,3.78,3.98));\n  c=mix(c,grass,soft(x+n*.47,4.07,4.39));\n  return c;\n }\n void main(){\n  vec2 frag=gl_FragCoord.xy*screen.xy;\n  vec2 toSun=(frag-vec2(screen.z,screen.w))*vec2(1.,screen.x/screen.y);\n  float flare=exp(-3.45*length(toSun))*(1.-climate.x);\n  float kind=attr.x;\n  if(kind<-.5){\n    float f=mirror>0.5?2.*sun.z-v.y:v.y;\n    vec2 p=vec2(sun.x+(v.x-.5)*sun.y,(f-sun.z)*sun.w+.85-.095*valley.x);\n    vec3 l=texture(sky,vec2(1.-abs(mod(p.x,2.)-1.),clamp(p.y,.001,.994))).rgb;\n    vec3 moon=vec3(.024,.054,.092)+gray(l)*vec3(.29,.48,.67);\n    vec3 skyLight=mix(l*1.16,moon,climate.x);\n    if(valley.x>.5)skyLight=l*vec3(.77,.95,.98);\n    skyLight=mix(skyLight,vec3(.22,.29,.32),valley.y*smoothstep(.31,.88,p.y));\n    outColor=vec4(skyLight,1.);return;\n  }\n  vec3 c; float alpha=1.;\n  if(kind>1.5&&kind<3.5){\n    float f=kind>2.5?1.-smoothstep(.1,1.,length(v)):texture(tex,v).a;\n    outColor=vec4(.041,.049,.065,f*attr.y*(1.-smoothstep(56.,121.,d)));return;\n  }\n  float sunlit=lightAt(world);\n  float dark=climate.x;\n  float lampZ=mod(world.z,48.)-24.;\n  float lampX=world.x-eye.x+4.86;\n  // Road markings and wet asphalt are in spline space.\n  if(kind<.5)lampX=v.x+2.74;\n  float pool=exp(-.029*lampZ*lampZ-.044*lampX*lampX);\n  float beamX=(frag.x-.47)*d*1.25;\n  float beam=1.-smoothstep(2.+.11*d,4.2+.18*d,abs(beamX));\n  beam*=1.-smoothstep(11.,52.,d);\n  beam*=1.-smoothstep(eye.y-.38,eye.y+.54,world.y);\n  beam*=1.+haunt.x*1.32;\n  pool+=exp(-.038*pow(abs(mod(world.z+23.,48.)-24.),2.)-.11*pow(abs((kind<.5?v.x:world.x-eye.x)-2.74),2.));\n  pool*=1.-haunt.y;\n  vec3 warm=mix(vec3(1.,.62,.31),vec3(.55,.83,.98),haunt.z);\n  vec3 ambient=mix(vec3(.54,.57,.68),vec3(.147,.209,.267),dark);\n  vec3 light=ambient*(.78+.37*sunlit)+vec3(.94,.94,.78)*beam*(.54+.34*dark)+warm*pool*1.38;\n  vec3 emit=vec3(0.);\n  if(kind<.5){\n   c=terrain(sunlit,frag,flare)*light;\n   if(haunt.w>.01){\n    float wave=sin(v.y*11.+noise2(v*.19)*6.);\n    c=mix(c,vec3(.028,.145,.18)+.05*wave+.155*beam,haunt.w*.67);\n   }\n   if(abs(v.x)<4.){\n    float n=noise2(v*vec2(.61,.91));\n    float wet=clamp(.45+.39*climate.y+noise2(v*.047)+n*.46,0.,1.);\n    vec3 reflected=textureLod(mirrorMap,frag+vec2(.009*n,.045*noise2(v*.29)),2.85-2.4*wet).rgb;\n    c=mix(c,reflected,(.085+.33*wet)*smoothstep(1.,13.,d));\n    c+=warm*pool*exp(-pow(abs(v.x+2.85)*1.14,2.))*(.33+n*.65)*wet;\n   }\n  }else if(kind<1.5){\n   vec4 f=texture(tex,v);\n   if(f.a<.39)discard;\n   alpha=smoothstep(.385,.54,f.a);\n   if(attr.z>15.5&&attr.z<17.5){\n    c=f.rgb*(vec3(.55,.63,.74)+.47*light);\n    alpha*=attr.y;\n   }else if(attr.z<16.&&v.y<.5&&abs(attr.z-3.)>.2&&abs(attr.z-6.)>.2){\n    c=mix(vec3(gray(f.rgb)),f.rgb,.62)*attr.y*light*vec3(.6,.77,.8);\n   }else{\n    float shine=smoothstep(.4,.88,f.r)*smoothstep(.08,.34,f.r-f.b);\n    if(abs(attr.z-12.)<.1||abs(attr.z-3.)<.1)shine=0.;\n    emit=f.rgb*shine*1.43;\n    c=f.rgb*attr.y*(light+vec3(.33,.38,.40));\n   }\n  }else if(kind<4.5)c=vec3(attr.y)*light;\n  else if(kind<5.5)c=mix(vec3(.2),vec3(.78,.84,.85),attr.y)*(light+.08);\n  else if(kind<6.5)c=texture(pierre,v).rgb*attr.y*light;\n  else if(kind>7.5){\n    if(kind<8.5){\n      // Primary finish + running lights. rgb is stored in the interpolated uv/luminance channels.\n      c=vec3(v,attr.y)*(.33+.77*light);\n      emit=vec3(v,attr.y)*attr.z;\n    }else if(kind<9.5){\n      vec4 f=texture(tex,v);\n      if(f.a<.46)discard;\n      c=f.rgb*(.36+light*.86)*attr.y;\n      emit=f.rgb*smoothstep(.44,.9,max(f.r,f.b))*attr.z;\n    }else if(kind<10.5){\n      float r=length(v);\n      if(r>1.)discard;\n      vec3 halo=attr.z<.5?vec3(1.,.66,.21):attr.z<1.5?vec3(.38,.77,1.):vec3(1.,.11,.028);\n      outColor=vec4(halo,(exp(-8.*r)*.94+.17*exp(-3.65*r))*attr.y*(1.-smoothstep(85.,174.,d)));return;\n    }else if(kind>12.5){\n      // Wet stone flags. Reflection breaks at the joints and the raised curb.\n      vec2 slabUV=v*vec2(1.9,1.27);\n      slabUV.y+=.5*mod(floor(slabUV.x),2.);\n      vec2 seam=abs(fract(slabUV)-.5);\n      float mortar=smoothstep(.43,.50,max(seam.x,seam.y))*(1.-smoothstep(8.,25.,d));\n      vec3 stone=texture(pierre,v*vec2(.24,.17)).rgb;\n      float pebble=noise2(v*.26),shine=smoothstep(-.3,.35,noise2(v*.021)+.41*pebble);\n      vec2 wobble=vec2(.005*pebble,.014*noise2(v*.63));\n      vec3 street=textureLod(mirrorMap,frag+wobble,2.25-shine).rgb;\n      c=(.134+.22*stone+.062*pebble)*(.29+light*.64);\n      c=mix(c,street,.13+shine*.35);\n      c*=(1.-.44*mortar)*(1.-.62*smoothstep(5.45,8.1,v.x));\n    }else if(kind>11.5){\n      // Facades are lit at capture. Only glass, bulbs and occupied rooms emit.\n      vec3 albedo=texture(fronts,v).rgb;\n      float level=max(albedo.g,albedo.r*.92);\n      float lamps=smoothstep(.38,.84,level);\n      float fleck=noise2(world.xz*vec2(.49,.59));\n      float grazing=pow(1.-clamp(abs(dot(normalize(cross(dFdx(world),dFdy(world))),normalize(world-eye))),0.,1.),3.);\n      c=albedo*attr.y*(vec3(.53,.60,.65)+light*.39+vec3(.024,.03,.034)*fleck);\n      c+=vec3(.03,.047,.059)*grazing*smoothstep(.19,.52,albedo.b)*climate.y;\n      emit=albedo*attr.z*lamps;\n    }else{\n      vec2 q=world.xz*vec2(.45,3.75);\n      float ripple=noise2(q)+noise2(q*.27)*.6;\n      c=vec3(.034,.114,.156)+ripple*.079;\n      c+=vec3(.89,.54,.24)*pow(max(0.,cos(.71*world.z+.65*ripple)),20.)*(.08+max(0.,ripple));\n    }\n  }\n  else{\n   float r=length(v);\n   if(r>1.)discard;\n   float strength=exp(-11.*r)+.19*exp(-4.65*r);\n   outColor=vec4(1.,.71+strength,.35+strength,clamp(strength*2.,0.,1.)*(1.-haunt.y)*(1.-smoothstep(96.,190.,d)));return;\n  }\n  float haze=1.-exp(-max(d-4.,0.)*mix(.004,.010,dark));\n  vec3 air=mix(vec3(.49,.38,.405),vec3(.092,.164,.20),dark);\n  c=mix(c,air,haze*.93)+emit*(1.-haze*.6);\n  c=mix(c,vec3(.24,.30,.34),valley.y*smoothstep(4.,86.,d));\n  alpha*=1.-smoothstep(205.,304.,d);\n  outColor=vec4(c,alpha);\n }",
        ),
      )
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw Error(gl.getProgramInfoLog(program))
      }
      gl.useProgram(program)
      for (let n of [
        'slope',
        'valley',
        'haunt',
        'tile',
        'climate',
        'eye',
        'proj',
        'rot',
        'sun',
        'tex',
        'noiseMap',
        'sky',
        'meadow',
        'pierre',
        'pavement',
        'mirrorMap',
        'fronts',
        'shadowMap',
        'mirror',
        'screen',
      ]) {
        loc[n] = gl.getUniformLocation(program, n)
      }
      let noise = canvas(512, 512),
        ct = noise.getContext('2d'),
        img = ct.createImageData(512, 512)
      for (let j = 0; j < img.data.length; j += 4) {
        img.data[j] = 255 * rand()
        img.data[j + 3] = 255
      }
      ct.putImageData(img, 0, 0)
      groundTexture = texture(noise, !0)
      skyTex = texture(pics.hills)
      lakeTex = texture(pics.lake)
      baseNoise = seed
      sprites = texture(atlas())
      langKey = lang
      const asphalt = texture(pics.tarmac, !0),
        meadow = texture(pics.scrub, !0),
        pierre = texture(pics.pierre, !0)
      for (let [i, n, t] of [
        [0, 'tex', sprites],
        [1, 'noiseMap', groundTexture],
        [2, 'sky', skyTex],
        [3, 'pavement', asphalt],
        [4, 'meadow', meadow],
        [7, 'pierre', pierre],
        [9, 'fronts', texture(pics.fronts)],
      ]) {
        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, t)
        gl.uniform1i(loc[n], i)
      }
      gl.enable(gl.BLEND)
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      backdrop = buffer([
        -1, -1, 0, 0, 1, -1, 0, 0, 1, -1, 0, 1, 1, -1, 0, 0, 1, 1, 0, 1, 0, -1, 0, 0, -1, -1, 0, 0, 1, -1, 0, 0,
        1, 1, 0, 1, 0, -1, 0, 0, -1, 1, 0, 0, 0, -1, 0, 0,
      ])
      carBatch = buffer([])
      lighting()
      initLens()
    }
    let reflection, mirrorFBO, shadowDepth, shadowProgram
    const MW = 384,
      MH = 320
    function target(unit, w, h, depth) {
      gl.activeTexture(gl.TEXTURE0 + unit)
      let tx = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tx)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        depth ? gl.DEPTH_COMPONENT16 : gl.RGBA8,
        w,
        h,
        0,
        depth ? gl.DEPTH_COMPONENT : gl.RGBA,
        depth ? gl.UNSIGNED_SHORT : gl.UNSIGNED_BYTE,
        null,
      )
      for (let p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
        gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE)
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, depth ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      depth && gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
      let fb = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        depth ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tx,
        0,
      )
      if (depth) {
        gl.drawBuffers([gl.NONE])
        gl.readBuffer(gl.NONE)
      } else {
        let rb = gl.createRenderbuffer()
        gl.bindRenderbuffer(gl.RENDERBUFFER, rb)
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb)
      }
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        throw Error('Lighting buffer unsupported')
      }
      return [tx, fb]
    }
    function drawShadow(m, S) {
      gl.useProgram(m)
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      for (let i = 0; i < 4; i++) {
        gl.viewport((S / 4) * i, 0, S / 4, S)
        gl.uniform1f(gl.getUniformLocation(m, 'stripe'), i)
        for (let b of scene) {
          b.s > 640 * i - 160 && b.s < 640 * i + 700 && draw(b.obj)
        }
      }
    }
    function lighting() {
      const S = 2048
      let fb
      ;[shadowDepth, fb] = target(5, S, S, !0)
      let m = (shadowProgram = gl.createProgram())
      gl.attachShader(
        m,
        shader(
          gl.VERTEX_SHADER,
          '\n layout(location=0) in vec3 pos;layout(location=1) in vec2 uv;layout(location=2) in vec3 info;\n uniform float stripe;out vec2 v;out float kind;\n void main(){\n  vec2 q=pos.xz+vec2(.46,-2.65)*pos.y;\n  gl_Position=vec4(q.x/64.,(q.y+56.-stripe*640.)/328.-1.,.6-pos.y/20.,1.);\n  v=uv;kind=info.x;\n }',
        ),
      )
      gl.attachShader(
        m,
        shader(
          gl.FRAGMENT_SHADER,
          '\n in vec2 v; in float kind; uniform sampler2D tex;\n void main(){if(kind<1.5&&texture(tex,v).a<.5)discard;}',
        ),
      )
      gl.linkProgram(m)
      if (!gl.getProgramParameter(m, gl.LINK_STATUS)) {
        throw Error(gl.getProgramInfoLog(m))
      }
      drawShadow(m, S)
      gl.useProgram(program)
      gl.uniform1i(loc.shadowMap, 5)
      ;[reflection, mirrorFBO] = target(6, MW, MH, !1)
      gl.uniform1i(loc.mirrorMap, 6)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.deleteFramebuffer(fb)
      gl.enable(gl.BLEND)
    }
    let lensProgram, lensFrame, lensLoc
    function initLens() {
      const p = (lensProgram = gl.createProgram())
      gl.attachShader(
        p,
        shader(
          gl.VERTEX_SHADER,
          '\n layout(location=0) in vec3 pos;out vec2 uv;\n void main(){gl_Position=vec4(pos.xy,0.,1.);uv=pos.xy*.5+.5;}',
        ),
      )
      gl.attachShader(
        p,
        shader(
          gl.FRAGMENT_SHADER,
          '\n uniform sampler2D frame;\n uniform vec4 lens;\n in vec2 uv;out vec4 color;\n float luminance(vec3 c){return dot(c,vec3(.22,.68,.1));}\n float random(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}\n void main(){\n  vec3 c=textureLod(frame,uv,0.).rgb;\n  vec3 avg=textureLod(frame,uv,1.1).rgb;\n  vec3 soft=textureLod(frame,uv,3.2).rgb;\n  vec3 glow=textureLod(frame,uv,5.).rgb;\n  float border=smoothstep(.04,.19,length(c-avg));\n  c=mix(c,avg,.10+border*.22);\n  vec2 dist=lens.xy-uv;float radius=length(dist*vec2(1.,lens.w/lens.z));\n  float exposure=smoothstep(.60,.93,luminance(textureLod(frame,lens.xy,4.).rgb));\n  // Integrate scattering along occluded light paths. A slight dither avoids radial bands.\n  float r=random(gl_FragCoord.xy);\n  c+=max(soft-.55,0.)*.26+max(glow-.38,0.)*.28;\n  // Subtle windshield dust is only visible near a bright light source.\n  float speck=smoothstep(.92,1.,random(floor(uv*vec2(355.,327.))));\n  c+=vec3(1.,.84,.68)*exposure*speck*.104*exp(-radius*6.);\n  c=mix(c,vec3(luminance(c)),.045);\n  c=(c-.28)*1.055+.278;\n  c+=vec3(.004,.017,.033)*(1.-smoothstep(.05,.5,c.g));\n  c*=1.-.32*dot(uv-.5,uv-.5);\n  c=min(c,vec3(.84))+.16*(1.-exp(-max(c-.84,vec3(0.))*6.3));\n  color=vec4(c+(r-.5)*.009,1.);\n }',
        ),
      )
      gl.linkProgram(p)
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw Error(gl.getProgramInfoLog(p))
      }
      gl.useProgram(p)
      gl.uniform1i(gl.getUniformLocation(p, 'frame'), 8)
      lensLoc = gl.getUniformLocation(p, 'lens')
      gl.activeTexture(gl.TEXTURE8)
      lensFrame = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, lensFrame)
      for (let e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
        gl.texParameteri(gl.TEXTURE_2D, e, gl.CLAMP_TO_EDGE)
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.useProgram(program)
    }
    let frameW, frameH
    function optics(x, y) {
      gl.activeTexture(gl.TEXTURE8)
      if (view.width !== frameW || view.height !== frameH) {
        frameW = view.width
        frameH = view.height
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, frameW, frameH, 0, gl.RGB, gl.UNSIGNED_BYTE, null)
      }
      gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, frameW, frameH)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.useProgram(lensProgram)
      gl.disable(gl.DEPTH_TEST)
      gl.uniform4f(lensLoc, x, y, frameW, frameH)
      draw(backdrop)
      gl.useProgram(program)
    }
    let backdrop
    let shadows = []
    const coords = []
    function atlas() {
      const sheet = canvas(3072, 2048),
        ctx = sheet.getContext('2d', {
          willReadFrequently: !0,
        })
      let foliage = [
        [0, 0, 357, 404],
        [432, 0, 637, 406],
        [721, 6, 1080, 405],
        [870, 0, 986, 264],
        [0, 429, 360, 702],
        [721, 424, 1080, 711],
        [530, 292, 793, 496],
        [361, 418, 719, 709],
      ]
      const houses = [
        [43, 1, 278, 149],
        [365, 2, 597, 147],
        [49, 151, 274, 282],
        [342, 148, 608, 281],
        [124, 284, 187, 426],
        [338, 281, 610, 425],
      ]
      for (let i = 0; i < 14; i++) {
        let studio = 3 === i || 6 === i,
          tree = i < 8 && !studio,
          [l, t, r, b] = studio
            ? 3 === i
              ? [25, 20, 151, 355]
              : [165, 3, 625, 355]
            : tree
              ? foliage[i]
              : houses[i - 8],
          x = (i % 4) * 512 + 8,
          y = 512 * floor(i / 4) + 8
        let fresh = tree
        let f = studio ? pics.studio : fresh ? pics.verge : pics.village,
          sc = f.width / (fresh ? 1080 : tree ? 1056 : 640)
        let w = Math.round(496 * min(1, (r - l) / (b - t))),
          h = Math.round(496 * min(1, (b - t) / (r - l)))
        ctx.drawImage(f, l * sc, t * sc, (r - l) * sc, (b - t) * sc, x, y, w, h)
        let im = ctx.getImageData(x, y, w, h),
          a = im.data
        for (let j = 0; j < a.length; j += 4) {
          let lo = min(a[j], a[j + 1], a[j + 2]),
            ch = max(a[j], a[j + 1], a[j + 2]) - lo
          let alpha = clamp(tree ? (247 - lo + 0.17 * ch) / 87 : (251 - lo) / 9, 0, 1)
          if (!tree) {
            let edge = a[j + 1] - max(a[j], a[j + 2])
            alpha = clamp(1 - (edge - 20) / 90, 0, 1)
            edge > 10 && (a[j + 1] = max(a[j], a[j + 2]) + 7)
          }
          if (alpha < 1 && tree) {
            for (let k = 0; k < 3; k++) {
              a[j + k] = max(0, a[j + k] - 213 * (1 - alpha))
            }
          }
          a[j + 3] = 255 * alpha
        }
        ctx.putImageData(im, x, y)
        coords.push([x, y, x + w, y + h])
      }
      coords.push([1029, 1541, 1531, 1763], [1541, 1541, 2043, 1763])
      coords.push(coords[8], coords[13])
      function keyed(pic, bounds, x, y, w, h) {
        let [l, t, r, b] = bounds,
          sc = pic.width / 640
        ctx.drawImage(pic, l * sc, t * sc, (r - l) * sc, (b - t) * sc, x, y, w, h)
        let im = ctx.getImageData(x, y, w, h),
          a = im.data
        for (let j = 0; j < a.length; j += 4) {
          let edge = a[j + 1] - max(a[j], a[j + 2])
          a[j + 3] = 255 * clamp((132 - edge) / 103, 0, 1)
          a[j + 1] -= max(0, edge - 20)
        }
        ctx.putImageData(im, x, y)
        coords.push([x, y, x + w, y + h])
      }
      for (let j = 0; j < 8; j++) {
        let l = (j % 2) * 320,
          t = 106.67 * floor(j / 2)
        keyed(
          pics.places,
          [l + 10, t + 0.7, l + 310, t + 105.6],
          2056 + (j % 2) * 512,
          8 + 208 * floor(j / 2),
          496,
          190,
        )
      }
      for (let j = 0; j < 8; j++) {
        const x = 2056 + (j % 4) * 250,
          y = 852 + 441 * floor(j / 4),
          w = 235,
          h = 424
        ctx.save()
        ctx.translate(x, y)
        ctx.fillStyle = ['#46525b', '#51636c', '#746b62', '#6e7677', '#334351', '#635b53', '#62727c', '#4a5a65'][
          j
        ]
        ctx.fillRect(0, 0, w, h)
        const cols = j % 2 ? 5 : 4
        for (let row = 0; row < 7; row++) {
          let y = 60 * row
          ctx.fillStyle = '#121c2482'
          ctx.fillRect(0, y, w, 8)
          ctx.fillStyle = '#93a2a485'
          ctx.fillRect(0, y + 1, w, 2)
          for (let i = 0; i < cols; i++) {
            const x = (i * w) / cols + 7,
              d = w / cols - 14
            ctx.fillStyle = '#121c22'
            ctx.fillRect(x - 2, y + 11, d + 4, 37)
            const lit = rand() > 0.59
            ctx.fillStyle = lit ? ['#fbca80', '#a9dced', '#f7b461', '#ffe3b4'][floor(4 * rand())] : '#263747'
            ctx.fillRect(x, y + 13, d, 31)
            ctx.fillStyle = '#101c2857'
            ctx.fillRect(x, y + 13, rand() * d * 0.7, 31)
            ctx.fillStyle = '#19262f'
            ctx.fillRect(x + 0.42 * d, y + 13, 2, 31)
            ctx.fillRect(x, y + 20, d, 2)
            if (rand() < 0.4) {
              ctx.fillStyle = '#17253089'
              ctx.fillRect(x, y + 34, d, 10)
              ctx.fillStyle = '#a9a293'
              ctx.fillRect(x - 3, y + 48, 0.6 * d, 7)
            }
          }
          if (j % 3 === 1) {
            ctx.fillStyle = '#0a1823'
            ctx.fillRect(0, y + 46, w, 3)
            for (let r = 0; r < 30; r++) {
              ctx.fillRect(8 * r, y + 34, 1, 15)
            }
          }
        }
        ctx.restore()
        coords.push([x, y, x + w, y + h])
      }
      signBoards(ctx, !0)
      lowerLevel(ctx)
      smallSigns(ctx, !0)
      atlasCanvas = sheet
      return sheet
    }
    function signBoards(ctx, initial) {
      for (let i = 0; i < 2; i++) {
        let x = 1024 + 512 * i
        ctx.save()
        ctx.translate(x, 1536)
        ctx.fillStyle = '#123647'
        ctx.fillRect(6, 6, 500, 220)
        ctx.strokeStyle = '#fff6ce'
        ctx.lineWidth = 6
        ctx.strokeRect(12, 12, 488, 208)
        ctx.textAlign = 'center'
        ctx.fillStyle = '#fff6ce'
        ctx.font = 'bold 80px sans-serif'
        ctx.fillText(i ? sign() : T('临江大道', 'RIVER ROAD'), 256, 90, 452)
        ctx.font = 'bold 45px sans-serif'
        ctx.fillText(i ? T('入口慢行', 'SLOW  DOWN') : T('东岸    /    西岸', 'EAST   /   WEST'), 256, 165, 454)
        ctx.restore()
      }
      const boards = [
        ['客运入口', 'PASSENGERS'],
        ['汽车渡口', 'CAR FERRY'],
        ['七号车队', 'CAB DEPOT'],
        ['通宵早点', 'NIGHT CAFE'],
        ['慢行施工', 'ROAD WORKS'],
        ['沿江大道', 'RIVER ROAD'],
        ['东岸', 'EAST BANK'],
        ['西岸', 'WEST BANK'],
      ]
      for (let j = 0; j < 8; j++) {
        let x = 2056 + (j % 4) * 252,
          y = 1755 + 140 * floor(j / 4)
        ctx.fillStyle = ['#145960', '#226984', '#0c4351', '#923d21', '#91501d', '#17566c', '#164c55', '#164c55'][
          j
        ]
        ctx.fillRect(x, y, 237, 111)
        ctx.lineWidth = 3
        ctx.strokeStyle = '#dddcc3'
        ctx.strokeRect(x + 4, y + 4, 229, 103)
        ctx.fillStyle = '#fff5cd'
        ctx.font = 'bold ' + (lang ? 29 : 42) + 'px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(txt(boards[j]), x + 118, y + 58, 218)
        initial && coords.push([x, y, x + 237, y + 111])
      }
      for (let j = 0; j < 4; j++) {
        let x = 1040 + (j % 2) * 498,
          y = 1780 + 121 * floor(j / 2)
        ctx.fillStyle = 1 === j ? '#bc8c30' : 2 === j ? '#8c402a' : '#13324a'
        ctx.fillRect(x, y, 474, 108)
        ctx.fillStyle = '#ffe4ab'
        ctx.font = 'bold 53px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(
          [
            sign(),
            T('出租车候客区', 'TAXI  STAND'),
            T('临 江 早 点', 'RIVER  CAFE'),
            T('旅客服务中心', 'FERRY  HALL'),
          ][j],
          x + 237,
          y + 71,
          448,
        )
        initial && coords.push([x, y, x + 474, y + 108])
      }
    }
    function lowerLevel(ctx) {
      for (let n = 0; n < 4; n++) {
        const x = 512 * n + 10,
          y = 1357
        ctx.save()
        ctx.translate(x, y)
        const g = ctx.createLinearGradient(0, 0, 0, 154)
        const palette = [
          ['#292827', '#a67647', '#42210e'],
          ['#080e16', '#408399', '#253341'],
          ['#25333d', '#435a62', '#152432'],
          ['#292a2c', '#fee3ac', '#39251d'],
        ][n]
        g.addColorStop(0, palette[0])
        g.addColorStop(0.57, palette[1])
        g.addColorStop(1, palette[2])
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 490, 154)
        if (0 === n) {
          ctx.drawImage(
            pics.village,
            0.618 * pics.village.width,
            0.176 * pics.village.height,
            0.232 * pics.village.width,
            0.152 * pics.village.height,
            0,
            0,
            490,
            154,
          )
          ctx.fillStyle = '#1c283b47'
          ctx.fillRect(0, 0, 490, 154)
        }
        if (2 === n) {
          for (let i = 0; i < 490; i += 13) {
            ctx.fillStyle = '#b9cfd41e'
            ctx.fillRect(i, 0, 3, 154)
            ctx.fillStyle = '#02060955'
            ctx.fillRect(i + 3, 0, 2, 154)
          }
          {
            const i = 196
            ctx.fillStyle = '#cedcdd'
            ctx.fillRect(i + 15, 39, 68, 45)
            ctx.fillStyle = '#b36227'
            ctx.beginPath()
            ctx.moveTo(i + 49, 42)
            ctx.lineTo(i + 25, 80)
            ctx.lineTo(i + 73, 80)
            ctx.closePath()
            ctx.fill()
            ctx.fillStyle = '#121c28'
            ctx.fillRect(i + 47, 52, 4, 14)
            ctx.fillRect(i + 47, 69, 4, 4)
          }
          for (let i = -1; i < 19; i++) {
            ctx.fillStyle = i % 2 ? '#e9a830' : '#16212d'
            ctx.beginPath()
            ctx.moveTo(30 * i, 114)
            ctx.lineTo(30 * i + 30, 114)
            ctx.lineTo(30 * i + 16, 136)
            ctx.lineTo(30 * i - 14, 136)
            ctx.fill()
          }
        } else {
          ctx.fillStyle = '#111e2c'
          if (n) {
            for (let j = 0; j < 7; j++) {
              const u = 79 * j + 8
              ctx.fillRect(u, 0, 4, 154)
              ctx.fillRect(u, 26, 73, 3)
              for (let a = 0; a < 15; a++) {
                ctx.fillStyle = rand() > 0.6 ? '#0b182570' : '#27313686'
                ctx.fillRect(u + 6 + 58 * rand(), 139 - 15 * rand(), 24 * rand(), 33 * rand() + 5)
              }
            }
          }
          for (let i = 0; i < 490; i += 125) {
            ctx.fillStyle = '#101622'
            ctx.fillRect(i, 0, 7, 154)
            ctx.fillStyle = '#5f6364'
            ctx.fillRect(i + 1, 0, 2, 154)
            ctx.fillStyle = 1 === n ? '#83d3df' : '#ffdfad'
            ctx.fillRect(i + 22, 12, 76, 3)
          }
          ctx.fillStyle = '#222528'
          ctx.fillRect(0, 102, 490, 4)
          ctx.fillRect(0, 147, 490, 7)
          ctx.fillStyle = '#dcdabc22'
          for (let i = 0; i < 4; i++) {
            ctx.beginPath()
            ctx.moveTo(125 * i + 10, 148)
            ctx.lineTo(125 * i + 33, 148)
            ctx.lineTo(125 * i + 116, 3)
            ctx.lineTo(125 * i + 94, 3)
            ctx.fill()
          }
        }
        ctx.restore()
        coords.push([x + 1, y + 1, x + 489, y + 153])
      }
    }
    function smallSigns(ctx, initial) {
      const names = [
        ['施工口', 'Service Lane'],
        ['旧站', 'Old Station'],
        ['车渡', 'Car Ferry'],
        ['车队', 'Dispatch'],
        ['金桥汽修', 'Garage'],
        ['西街药房', 'Pharmacy'],
        ['便民商店', 'Grocer'],
        ['夜航客栈', 'Night Inn'],
      ]
      for (let j = 0; j < 8; j++) {
        const x = j < 4 ? 520 + (j % 2) * 243 : 248 + (j % 2) * 130
        const y = j < 4 ? 1822 + 106 * floor(j / 2) : 1557 + 168 * floor((j - 4) / 2)
        const w = j < 4 ? 230 : 119,
          h = j < 4 ? 97 : 148
        ctx.fillStyle = ['#126377', '#126377', '#194a64', '#126377', '#743b25', '#136564', '#a74c2c', '#263d65'][
          j
        ]
        ctx.fillRect(x, y, w, h)
        ctx.strokeStyle = '#edd7ad'
        ctx.lineWidth = 2
        ctx.strokeRect(x + 4, y + 4, w - 8, h - 8)
        ctx.font = 'bold ' + (j < 4 ? (lang ? 31 : 49) : lang ? 23 : 37) + 'px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#ffefcc'
        if (j >= 4 && !lang) {
          ctx.fillText(names[j][0].slice(0, 2), x + 0.5 * w, y + 62, w - 16)
          ctx.fillText(names[j][0].slice(2), x + 0.5 * w, y + 107, w - 16)
        } else {
          ctx.fillText(txt(names[j]), x + 0.5 * w, y + 0.57 * h, w - 14)
        }
        initial && coords.push([x, y, x + w, y + h])
      }
    }
    function refreshSigns() {
      const ctx = atlasCanvas.getContext('2d')
      ctx.save()
      signBoards(ctx, !1)
      smallSigns(ctx, !1)
      ctx.restore()
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, sprites)
      const patch = ctx.getImageData(240, 1536, 2832, 512)
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 240, 1536, gl.RGBA, gl.UNSIGNED_BYTE, patch)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    function buffer(data, b) {
      b ||
        (b = {
          id: gl.createBuffer(),
        })
      gl.bindBuffer(gl.ARRAY_BUFFER, b.id)
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW)
      b.n = data.length / 8
      return b
    }
    function draw(b) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b.id)
      for (let i = 0; i < 3; i++) {
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i, 1 == i ? 2 : 3, gl.FLOAT, !1, 32, [0, 12, 20][i])
      }
      gl.drawArrays(gl.TRIANGLES, 0, b.n)
    }
    function quad(arr, a, b, c, d, uv, k, light = 1, blue = 1) {
      const [u, v, r, s] = uv
      arr.push(
        ...a,
        u,
        s,
        k,
        light,
        blue,
        ...b,
        r,
        s,
        k,
        light,
        blue,
        ...c,
        r,
        v,
        k,
        light,
        blue,
        ...a,
        u,
        s,
        k,
        light,
        blue,
        ...c,
        r,
        v,
        k,
        light,
        blue,
        ...d,
        u,
        v,
        k,
        light,
        blue,
      )
    }
    const hasFork = () => 'north' === liveRoute || 'ramp' === liveRoute
    function forkWidth(z) {
      if (!hasFork()) {
        return 0
      }
      const k = unit((z / pathLength - 0.66) / 0.245)
      return k * k * (3 - 2 * k) * 3.54
    }
    function pt(x, z, dy = 0) {
      return [path(z) + x + (x > 3.6 ? forkWidth(z) : 0), bank(x, z) + dy, z]
    }
    function pole(arr, x, z, w, h, shade = 0.31) {
      let p = pt(x, z)
      quad(arr, p, [p[0] + w, p[1], z], [p[0] + w, p[1] + h, z], [p[0], p[1] + h, z], [0, 0, 1, 1], 4, shade)
    }
    function oval(arr, x, z, w, l, f) {
      quad(
        arr,
        pt(x - w, z - l, 0.028),
        pt(x + w, z - l, 0.028),
        pt(x + w, z + l, 0.028),
        pt(x - w, z + l, 0.028),
        [-1, -1, 1, 1],
        3,
        f,
      )
    }
    function sprite(arr, shadow, i, x, z, w, h, br = 1, up = 0) {
      ;(0 !== i && 2 !== i) || (x = Math.sign(x) * max(abs(x), 4.3 + 0.55 * w))
      let p = pt(x, z, up),
        t = yaw(z) + (4 === i || 5 === i || 7 === i ? 0.85 * sin(41 * z + 1.65 * x) : 0),
        u = (w * cos(t)) / 2,
        v = (w * sin(t)) / 2
      let [a, b, c] = p,
        uv = coords[i].map((n, k) => n / (k % 2 ? 2048 : 3072))
      if (1 === i && sin(z) > 0.06) {
        uv[0] += 69 / 3072
        uv[2] -= 62 / 3072
        u *= 0.48
        v *= 0.48
      }
      i < 6 && 3 !== i && sin(1.157 * z) < 0 && ([uv[0], uv[2]] = [uv[2], uv[0]])
      quad(arr, [a - u, b, c + v], [a + u, b, c - v], [a + u, b + h, c - v], [a - u, b + h, c + v], uv, 1, br, i)
      if (shadow) {
        oval(shadow, x, z, 0.77 * w, 0.29 * w + 0.2, 0.64)
        if (i <= 4 || 6 == i) {
          const shift = 0.46 + 2.65 * Math.tan(yaw(z))
          abs(x + shift * h * 0.76 - 1.8) < 0.52 * w && h > 4 && shadows.push([z - 2.1 * h, 0.66 * w])
        }
      }
    }
    function rail(arr, s, side) {
      const shape = [
        [0.095, 0.43],
        [0.01, 0.484],
        [0.01, 0.54],
        [0.088, 0.592],
        [0.013, 0.65],
        [0.013, 0.714],
        [0.11, 0.766],
        [0.147, 0.766],
      ]
      const zinc = [0.21, 0.47, 0.92, 0.14, 0.49, 0.88, 1]
      for (let z = s; z < s + 48; z += 3) {
        const at = (i, q) => pt(side * (4.11 + shape[i][0]), q, shape[i][1])
        for (let i = 0; i < 7; i++) {
          quad(
            arr,
            at(i, z),
            at(i, z + 3),
            at(i + 1, z + 3),
            at(i + 1, z),
            [z, 0.08 * i, z + 3, 0.08 * i + 0.08],
            5,
            zinc[i],
          )
        }
        pole(arr, 4.29 * side - 0.06, z, 0.12, 0.73, 0.29)
        quad(
          arr,
          pt(4.29 * side, z - 0.06),
          pt(4.29 * side, z + 0.09),
          pt(4.29 * side, z + 0.09, 0.74),
          pt(4.29 * side, z - 0.06, 0.74),
          [0, 0, 1, 1],
          4,
          0.17,
        )
        if (z % 12 === 0) {
          pole(arr, 4.16 * side - 0.066, z, 0.13, 0.86, 0.19)
          quad(
            arr,
            pt(4.16 * side - 0.056, z - 0.02, 0.735),
            pt(4.16 * side + 0.056, z - 0.02, 0.735),
            pt(4.16 * side + 0.056, z - 0.02, 0.829),
            pt(4.16 * side - 0.056, z - 0.02, 0.829),
            [0, 0, 1, 1],
            4,
            0.97,
          )
        }
      }
    }
    function wall(arr, s, side) {
      const point = (z, x = 0, y = 1) =>
        pt(side * (5.12 + x), z, y * (0.96 + 0.12 * sin(0.21 * z) + 0.05 * sin(2.4 * z)))
      for (let z = s; z < s + 48; z += 1.5) {
        let end = z + 1.5
        quad(
          arr,
          point(z, 0, -0.19),
          point(end, 0, -0.19),
          point(end),
          point(z),
          [z / 3.2, 0, end / 3.2, 0.8],
          6,
          0.82,
        )
        quad(arr, point(z), point(end), point(end, 0.53), point(z, 0.53), [z / 3.2, 0, end / 3.2, 0.26], 6, 1.25)
      }
      for (let z of [s, s + 48]) {
        quad(arr, point(z, 0, -0.1), point(z, 0.53, -0.1), point(z, 0.53), point(z), [0, 0, 0.26, 0.8], 6, 0.76)
      }
    }
    const slab = [0.36, 0.37, 0.36],
      blueSteel = [0.18, 0.32, 0.4],
      metal = [0.38, 0.43, 0.47],
      darkPanel = [0.085, 0.13, 0.165],
      lit = [1, 0.79, 0.41],
      cyan = [0.27, 0.77, 0.99],
      red = [1, 0.122, 0.041],
      white = [0.84, 0.91, 0.91],
      amberLamp = [1, 0.5, 0.105]
    function paintFace(arr, a, b, d, e, col, glow = 0) {
      const [r, g, l] = col
      quad(arr, a, b, d, e, [r, g, r, g], 8, l, glow)
    }
    function skin(arr, a, b, d, e, key, strength = 0.76, g = 0.89) {
      const tile = coords[key].map((n, k) => n / (k % 2 ? 2048 : 3072))
      quad(arr, a, b, d, e, tile, 9, strength, g)
    }
    function beam(arr, x1, z1, y1, x2, z2, y2, w, col, glow = 0) {
      const a = pt(x1, z1, y1),
        b = pt(x2, z2, y2),
        vx = b[0] - a[0],
        vy = b[1] - a[1],
        vz = b[2] - a[2],
        den = Math.max(0.0001, Math.hypot(vx, vy, vz))
      const n = abs(vy) > abs(vx) ? [0.5 * w, 0, 0] : [0, 0.5 * w, 0]
      const m = abs(vz) > abs(vy) ? [0.5 * w, 0, 0] : [0, 0, 0.5 * w]
      const q = (p, d, k) => p.map((f, i) => f + d[i] * k)
      paintFace(arr, q(a, n, -1), q(b, n, -1), q(b, n, 1), q(a, n, 1), col, glow)
      ;(abs(vz) > 1 || den > 5) && paintFace(arr, q(a, m, -1), q(b, m, -1), q(b, m, 1), q(a, m, 1), col, glow)
    }
    function mass(arr, x, z, w, l, base, h, col, glow = 0) {
      const p = (i, j, k) => {
        const q = z + j * l * 0.5,
          u = x + i * w * 0.5
        return [path(q) + u + (x > 3.6 ? forkWidth(q) : 0), bank(u, q) + base + k * h, q]
      }
      let a = p(-1, -1, 0),
        b = p(1, -1, 0),
        d = p(1, -1, 1),
        e = p(-1, -1, 1)
      let f = p(-1, 1, 0),
        g = p(1, 1, 0),
        u = p(1, 1, 1),
        v = p(-1, 1, 1)
      paintFace(arr, a, b, d, e, col, glow)
      paintFace(arr, a, f, v, e, col, 0.82 * glow)
      paintFace(arr, b, g, u, d, col, 0.82 * glow)
      paintFace(arr, e, d, u, v, col, 0.45 * glow)
    }
    function glow(arr, x, z, y, size, power = 1, tint = 0) {
      const p = (a, b) => pt(x + size * a, z, y + size * b)
      quad(arr, p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), [-1, -1, 1, 1], 10, power, tint)
    }
    function billboard(arr, key, x, z, y, w, h) {
      const center = pt(x, z, y),
        p = (dx, dy) => [center[0] + dx, center[1] + dy, z]
      skin(arr, p(-w / 2, 0), p(w / 2, 0), p(w / 2, h), p(-w / 2, h), key, 0.95, 0.69)
    }
    function facadeUV(tile, flip = !1, rows = 1) {
      const x = (tile % 3) * 512,
        y = 341 * floor(tile / 3)
      const bottom = y + (tile >= 6 ? 300 : 335),
        l = (x + 8) / 1536,
        r = (x + 504) / 1536
      return [flip ? r : l, (bottom - (bottom - y - 7) * rows) / 1024, flip ? l : r, bottom / 1024]
    }
    function facade(arr, a, b, c, d, tile, tone = 1, emit = 0.55, flip = !1, crop = 1) {
      quad(arr, a, b, c, d, facadeUV(tile, flip, crop), 12, tone, emit)
    }
    function block(arr, side, x, z, w, d, h, key, shop) {
      const inner = side * x,
        outer = side * (x + w),
        front = z - 0.5 * d,
        far = z + 0.5 * d
      const n = floor(z / 16) + 13 * routeIndex + (side > 0 ? 5 : 0),
        lot = 17 * n + 11 * key
      const p = pt,
        base = shop ? 3.53 : -0.38
      const wall = old() ? [3, 0, 3, 1][n % 4] : [0, 1, 2, 3, 0, 2, 1][(n + floor(n / 4)) % 7]
      const floors = 2 === wall ? 4 : 3 === wall ? 2 : 3,
        level = 2 === wall ? 3.42 : 3.05
      const count = max(1, Math.round((h - base) / level)),
        roof = base + count * level
      const steel = [0.24, 0.29, 0.31],
        concrete = [0.32, 0.32, 0.3]
      for (let i = 0; i < count; i += floors) {
        const y = base + i * level,
          crop = min(1, (count - i) / floors),
          top = y + level * floors * crop
        const light = 0.31 + ((lot + 3 * i) % 5) * 0.108
        facade(
          arr,
          p(inner, front, y),
          p(outer, front, y),
          p(outer, front, top),
          p(inner, front, top),
          wall,
          0.77,
          0.63 * light,
          Boolean((n + i) % 2),
          crop,
        )
        facade(
          arr,
          p(inner, front, y),
          p(inner, far, y),
          p(inner, far, top),
          p(inner, front, top),
          wall,
          1.04,
          light,
          Boolean((key + i) % 2),
          crop,
        )
        beam(arr, inner - 0.04 * side, front, top, inner - 0.04 * side, far, top, 0.12, steel)
      }
      mass(arr, side * (x + 0.5 * w), z, w + 0.24, d + 0.22, roof, 0.21, steel)
      roof > 13 && mass(arr, side * (x + 0.5 * w), z, 0.54 * w, 0.5 * d, roof + 0.2, 1.55, darkPanel)
      if (!shop) {
        return
      }
      const near = inner - 0.14 * side
      const bay = (a, b, l, r, t, bright, flip) => {
        facade(
          arr,
          p(a, l, 0.14),
          p(b, r, 0.14),
          p(b, r, base),
          p(a, l, base),
          t,
          bright,
          8 === t ? 0.38 : 0.79,
          flip,
        )
      }
      const store = (side > 0 ? [6, 8, 7, 6, 5, 7, 8, 6] : [7, 5, 6, 8, 7, 6, 8, 5])[
        (floor(z / 16) + routeIndex + floor(z / 81)) % 8
      ]
      const other = 8 === store ? (n % 2 ? 6 : 7) : 8
      mass(arr, side * (x + 0.5 * w), z, w, d, -0.09, base + 0.09, darkPanel)
      const middle = front + d * (0.44 + (lot % 4) * 0.038)
      for (const [l, r, t] of [
        [front, middle, store],
        [middle, far, other],
      ]) {
        bay(near, near, l, r, t, 0.99, n % 2 === 0)
        mass(arr, near, l, 0.33, 0.24, 0.13, 3.49, steel)
        if (8 !== t) {
          const e = 7 === t ? 1.19 : 5 === t ? 0.68 : 0.87,
            tone = 6 === t ? [0.34, 0.128, 0.061] : 7 === t ? [0.056, 0.166, 0.26] : steel
          const face = near - side * e
          paintFace(arr, p(near, l, 3.46), p(near, r, 3.46), p(face, r, 3.05), p(face, l, 3.05), tone)
          mass(arr, face, 0.5 * (l + r), 0.125, r - l - 0.09, 2.91, 0.18, tone)
          beam(
            arr,
            face + 0.12 * side,
            l + 0.28,
            2.94,
            face + 0.12 * side,
            r - 0.29,
            2.94,
            0.039,
            6 === t ? lit : white,
            0.96,
          )
          for (const q of [l + 0.18, r - 0.18]) {
            beam(arr, near, q, 2.27, face, q, 3.02, 0.044, metal)
          }
        }
      }
      bay(inner, side * (x + 0.53 * w), front - 0.06, front - 0.06, other, 0.79, side > 0)
      bay(side * (x + 0.53 * w), outer, front - 0.06, front - 0.06, lot % 3 === 0 ? 7 : 8, 0.73, side > 0)
      mass(arr, inner - 0.33 * side, z, 0.65, d, 0.13, 0.13, concrete)
      mass(arr, near, front, 0.33, 0.26, 3.42, roof - 3.31, concrete)
      mass(arr, near - 0.18 * side, front + 0.25, 0.105, 0.12, 0.21, min(roof, 13.4) - 0.19, metal)
      const signId = 6 === store ? 44 : 7 === store ? 56 : 5 === store ? 57 : 54
      if ((side < 0 ? n % 4 < 2 : n % 4 === 0) && 8 !== store) {
        const x = near - 0.81 * side
        mass(arr, x, front + 0.12, 1.03, 0.21, 3.02, 1.36, darkPanel)
        44 === signId
          ? billboard(arr, 44, x, front - 0.095, 3.17, 2.58, 0.66)
          : billboard(arr, signId, x, front - 0.095, 3.06, 1, 1.29)
      }
    }
    function vessel(arr, side, z) {
      const x = 16.2 * side
      mass(arr, x, z, 16, 31, -1.15, 1.65, [0.19, 0.33, 0.34])
      mass(arr, x, z, 16.4, 31.5, 0.49, 0.25, [0.65, 0.59, 0.48])
      for (let j of [-1, 1]) {
        for (let i = -14; i <= 14; i += 7) {
          mass(arr, x + 7.4 * j, z + i, 0.28, 0.38, 0.6, 4.32, white)
        }
        mass(arr, x + 7.4 * j, z, 0.42, 30, 4.82, 0.3, white)
        mass(arr, x + 6.9 * j, z - 14, 0.29, 0.46, 4.88, 0.33, red, 2.5)
      }
      mass(arr, x, z, 15.3, 8, 4.9, 2.8, white)
      mass(arr, x, z, 15.6, 8.18, 5.94, 1.15, [0.42, 0.64, 0.74], 0.77)
      for (let k = -7; k <= 7; k += 2) {
        mass(arr, x + k, z - 4.15, 0.17, 0.22, 5.85, 1.4, darkPanel)
      }
      billboard(arr, 35, x, z - 4.27, 7.46, 6.3, 1.36)
      for (let j of [-1, 1]) {
        glow(arr, x + 7 * j, z - 14.28, 5.06, 1.53, 1.1, 2)
        beam(arr, x + 7.4 * j, z - 14.2, 4.92, x + 7.4 * j, z, 4.92, 0.14, lit, 1.47)
      }
      mass(arr, x, z - 2, 0.3, 0.29, 7.52, 4.6, white)
      mass(arr, x, z - 2, 0.28, 0.33, 12, 0.3, red, 2.2)
    }
    function lamp(arr, side, z, harbour) {
      const x = 4.48 * side,
        arm = 2.74 * side
      beam(arr, x, z, 0.05, x, z, 6.01, 0.12, metal)
      beam(arr, x, z, 5.4, arm, z, 5.96, 0.11, metal)
      mass(arr, arm, z, 0.85, 0.29, 5.81, 0.11, harbour ? cyan : lit, 1.98)
    }
    function portal(arr, z, iron) {
      for (const s of [-1, 1]) {
        const x = 4.64 * s,
          h = iron ? 6.15 : 13.8
        const tone = iron ? [0.34, 0.25, 0.21] : [0.47, 0.51, 0.56]
        mass(arr, x, z, 0.68, 1.1, 0, h, tone)
        mass(arr, 0.91 * x, z - 0.56, 0.08, 0.08, 0.12, h, iron ? amberLamp : cyan, 0.87)
        if (iron) {
          beam(arr, x, z, 6.1, x, z + 7.94, 0.58, 0.18, tone)
          beam(arr, x, z, 0.58, x, z + 7.94, 6.1, 0.18, tone)
        } else {
          for (let i = 1; i <= 4; i++) {
            beam(arr, x, z, h - 0.42 * i, x, z + 6 * i, 1, 0.067, white, 0.12)
            beam(arr, x, z, h - 0.42 * i, x, z - 6 * i, 1, 0.067, white, 0.12)
          }
          mass(arr, x, z, 0.21, 0.21, h, 0.37, red, 2)
        }
      }
      mass(arr, 0, z, 9.84, 0.96, iron ? 6 : 9.25, 0.4, iron ? metal : white)
      if (iron) {
        beam(arr, -4.1, z, 6.15, 4.1, z + 8, 6.15, 0.19, metal)
        beam(arr, 4.1, z, 6.15, -4.1, z + 8, 6.15, 0.19, metal)
      }
    }
    function cone(arr, x, z, tone = amberLamp) {
      mass(arr, x, z, 0.37, 0.42, 0, 0.09, darkPanel)
      for (let j = 0; j < 4; j++) {
        mass(arr, x, z, 0.3 - 0.052 * j, 0.3 - 0.052 * j, 0.09 + 0.142 * j, 0.148, 2 === j ? white : tone, 0.32)
      }
    }
    function streetSection(s, road, shadow, obj) {
      const t = typeAt(s + 24),
        over = span(t),
        water = port(t),
        waterSide = profile[6],
        town = ['town', 'shop', 'north', 'hall'].includes(t),
        work = 'works' === t,
        station = s + 48 >= pathLength && s < pathLength
      const land = 'depot' === t || 'yard' === t,
        past = old()
      for (const side of [-1, 1]) {
        const quay = water && side === waterSide
        if (over || quay) {
          rail(obj, s, side)
          if ('high' !== t) {
            for (let z = s; z < s + 48; z += 4) {
              const ocean = (x, z) => pt(side * x, z, -1.46)
              quad(obj, ocean(4.4, z), ocean(125, z), ocean(125, z + 4), ocean(4.4, z + 4), [0, 0, 1, 1], 11)
            }
          }
          if ('high' === t) {
            for (let j = 0; j < 3; j++) {
              block(obj, side, 16 + 19 * rand(), s + 16 * j, 14, 12, 5 + 22 * rand(), 26 + floor(8 * rand()), !1)
            }
          } else if ('dock' === t || ('pier' === t && s % 96 === 0)) {
            vessel(obj, side, s + 24)
          } else {
            for (let j = 0; j < 3; j++) {
              const x = side * (31 + 37 * rand()),
                z = s + 48 * rand()
              mass(obj, x, z, 1, 1, -1.2, 1.6, metal)
              mass(obj, x, z, 0.38, 0.36, 0.4, 0.25, 0 === j ? red : lit, 2)
            }
          }
          for (let j = 0; j < 6; j++) {
            const z = s + 8 * j
            beam(obj, 4.07 * side, z, 0.88, 4.07 * side, z + 8, 0.88, 0.055, 'iron' === t ? lit : cyan, 0.95)
            ;('pier' !== t && 'dock' !== t) ||
              mass(obj, 4.38 * side, z, 0.3, 0.32, 0, 1.41, j % 2 ? white : red, 0.53)
          }
        } else {
          for (let q = s; q < s + 48; q += 4) {
            const curb = (x, z) => pt(side * x, z, 0.126)
            quad(
              obj,
              curb(3.99, q),
              curb(8.86, q),
              curb(8.86, q + 4),
              curb(3.99, q + 4),
              [3.99, q + 4, 8.86, q],
              13,
            )
            beam(obj, 4 * side, q, 0.074, 4 * side, q + 4, 0.16, 0.142, q % 8 ? metal : slab)
          }
          if (town) {
            for (let j = 0; j < 3; j++) {
              const z = s + 8 + 16 * j
              const entry = (station && 1 === side && 1 === j) || ('hall' === t && 1 === j)
              if (entry) {
                mass(obj, 10 * side, z, 8, 15, 0, 4.91, blueSteel)
                for (let u = -7; u < 6; u += 7) {
                  const r = 5.91 * side
                  facade(
                    obj,
                    pt(r, z + u, 0.16),
                    pt(r, z + u + 7, 0.16),
                    pt(r, z + u + 7, 3.5),
                    pt(r, z + u, 3.5),
                    5,
                    1.04,
                    0.78,
                    0 === u,
                  )
                  for (let j = 0; j < 7; j += 2) {
                    mass(obj, r, z + u + j, 0.22, 0.17, 0, 3.51, metal)
                  }
                }
                const f = z - 7.54
                facade(
                  obj,
                  pt(6 * side, f, 0.15),
                  pt(14 * side, f, 0.15),
                  pt(14 * side, f, 3.49),
                  pt(6 * side, f, 3.49),
                  5,
                  0.91,
                  0.67,
                )
                mass(obj, 7.2 * side, z, 5.88, 15.42, 3.5, 0.45, metal)
                billboard(obj, 45, 7.15 * side, z - 7.75, 3.18, 5.42, 1.24)
              } else {
                'shop' === t && 1 === j
                  ? block(obj, side, 7.12, z, 8.24, 13.92, 7.1, 31, !0)
                  : block(
                      obj,
                      side,
                      6.42 + 2 * rand(),
                      z,
                      8.96,
                      11 + 3 * rand(),
                      8 + 3 * floor(rand() * (past ? 3 : 7)),
                      26 + floor(8 * rand()),
                      !0,
                    )
              }
            }
          } else if (land || work) {
            wall(obj, s, side)
            for (let j = 0; j < 2; j++) {
              const z = s + 24 * j + 9
              if (1 === j && land) {
                sprite(obj, shadow, 25, 11.55 * side, z, 11.6, 4.7, 1.23)
                billboard(obj, 36, 8.74 * side, z - 1, 3.32, 3.4, 1.26)
              } else {
                mass(obj, 13 * side, z, 12.8, 18, 0.05, 5.2, metal)
                mass(obj, 13 * side, z, 13.8, 19, 5.25, 0.4, blueSteel, 0.1)
                const r = 6.48 * side
                for (let j = 0; j < 3; j++) {
                  const f = z - 8.92 + 5.96 * j
                  facade(
                    obj,
                    pt(r, f, 0.17),
                    pt(r, f + 5.88, 0.17),
                    pt(r, f + 5.88, 4.91),
                    pt(r, f, 4.91),
                    (j + floor(z / 24)) % 3 ? 4 : 8,
                    0.96,
                    work ? 0.34 : 0.54,
                    1 === j,
                  )
                  mass(obj, r, f, 0.16, 0.22, 0, 4.96, blueSteel)
                  if (work) {
                    beam(obj, r, f, 4.02, r, f + 5.92, 4.02, 0.18, metal)
                    mass(obj, r, f + 2.9, 0.16, 1.55, 4.18, 0.11, cyan, 1.55)
                  }
                }
                const f = z - 9.06
                facade(
                  obj,
                  pt(6.52 * side, f, 0.15),
                  pt(19.5 * side, f, 0.15),
                  pt(19.5 * side, f, 5.23),
                  pt(6.52 * side, f, 5.23),
                  4,
                  0.82,
                  0.45,
                )
                if (work) {
                  for (let k = 0; k < 5; k++) {
                    mass(obj, 5.25 * side, z - 6 + 3 * k, 0.14, 0.18, 0.54, 4.16, blueSteel)
                    beam(obj, 5.25 * side, z - 6 + 3 * k, 1.1, 5.25 * side, z - 3 + 3 * k, 3.74, 0.095, slab)
                  }
                  if (s % 96 === 0 && 1 === j) {
                    const mast = 15 * side
                    mass(obj, mast, z, 0.36, 0.48, 0, 18.5, amberLamp)
                    beam(obj, mast, z, 17, 3.5 * side, z, 17, 0.38, amberLamp)
                    beam(obj, mast, z, 18.5, 3.5 * side, z, 17, 0.075, metal)
                    mass(obj, 4.9 * side, z, 0.06, 0.09, 9, 8, slab)
                    mass(obj, 4.9 * side, z, 0.33, 0.38, 9, 0.35, red, 1.29)
                  }
                }
              }
            }
          } else {
            for (let j = 0; j < 3; j++) {
              const z = s + 16 * j + 10
              const k =
                'village' === t
                  ? [8, 13, 9, 10][floor(4 * rand())]
                  : [18, 20, 21, 22, 23, 24][(routeIndex + floor(s / 48) + j) % 6]
              'village' === t && (j + floor(s / 48) + (side > 0 ? 1 : 0)) % 3 !== 0
                ? block(obj, side, 7.28, z, 8.12, 11.5, 8 === k ? 10 : 7, 28 + k, !0)
                : sprite(obj, shadow, k, 10.7 * side, z, k > 17 ? 11.8 : 10, k > 17 ? 4.8 : 5.65, 1.09, -0.04)
            }
          }
          for (let j = 0; j < 5; j++) {
            const z = s + 3 + 9.6 * j
            if (j % 2 === 0 && !work && (!town || (j + floor(s / 48) + side) % 3 === 0)) {
              const h = 5 + 4 * rand()
              sprite(obj, shadow, 0 === j ? 1 : 2, side * (6.8 + rand()), z, 0.74 * h, h, 0.87)
            }
            ;(!town || (2 === j && s % 96 === 0)) && sprite(obj, null, 7, 5.82 * side, z, 3.8, 0.96, 0.77)
            town || sprite(obj, shadow, j % 2 ? 2 : 0, side * (18 + 8 * rand()), z + 2, 12, 11, 1)
          }
        }
      }
      'span' === t && portal(obj, s + 14, !1)
      if ('iron' === t) {
        for (let i = 0; i < 6; i++) {
          portal(obj, s + 8 * i, !0)
        }
      }
      if (work) {
        for (let i = 0; i < 8; i++) {
          cone(obj, 3.41, s + 6 * i, amberLamp)
          i % 2 === 0 && mass(obj, 3.43, s + 6 * i, 0.23, 0.21, 0.72, 0.17, cyan, 2.4)
        }
      }
      if (['north', 'hall', 'pier', 'yard'].includes(t)) {
        for (let j = 0; j < 9; j++) {
          const x = 0.76 * j - 3.1
          paintFace(
            obj,
            pt(x, s + 28, 0.035),
            pt(x + 0.42, s + 28, 0.035),
            pt(x + 0.42, s + 31, 0.035),
            pt(x, s + 31, 0.035),
            white,
          )
        }
      }
      lamp(obj, -1, s + 24, water || work || over)
      lamp(obj, 1, s + 1, water || work || over)
      if ((s % 144 === 0 || 48 === s || station) && (!hasFork() || s + 30 < 0.68 * pathLength)) {
        const p = station ? pathLength - 12 : s + 30
        const key = station
          ? 15
          : 'works' === t
            ? 38
            : 'pier' === t || 'dock' === t
              ? 35
              : 'bank' === t
                ? 39
                : 'yard' === t || 'depot' === t
                  ? 36
                  : 'shop' === t
                    ? 37
                    : 'north' === t
                      ? 34
                      : 14
        const right = 3.91
        pole(obj, right, p, 0.115, 3.2, 0.64)
        billboard(obj, key, right, p - 0.21, 2.09, 3.1, 1.45)
      }
      if (
        !hasFork() &&
        ('north' === t || 'high' === t || 'pier' === t) &&
        s > 0.54 * pathLength &&
        s < 0.87 * pathLength
      ) {
        for (let x of [-4.39, 4.39]) {
          mass(obj, x, s + 9, 0.22, 0.3, 0, 5.75, blueSteel)
        }
        mass(obj, 0, s + 9, 9.24, 0.37, 5.42, 0.35, metal)
        billboard(obj, 'ramp' === liveRoute ? 35 : 'north' === liveRoute ? 38 : 42, 0, s + 8.73, 4.4, 5.45, 1.6)
      }
    }
    function section(s) {
      const road = [],
        obj = [],
        shadow = []
      const type = typeAt(s + 24)
      const xs = port(type)
        ? [-7, -4, -2, 0, 2, 4, 7]
        : span(type) && 'high' !== type
          ? [-4.35, -4, -2, 0, 2, 4, 4.35]
          : [-145, -47, -27, -14, -8, -4, -2, 0, 2, 4, 8, 14, 27, 47, 145]
      if (port(type)) {
        if (profile[6] > 0) {
          xs[xs.length - 1] = 4.41
          xs.unshift(-145, -45)
        } else {
          xs[0] = -4.41
          xs.push(45, 145)
        }
      }
      for (let z = s; z < s + 48; z += 2) {
        for (let i = 1; i < xs.length; i++) {
          const l = xs[i - 1],
            r = xs[i]
          const point = (x, q) => (4 === x && 4 === r ? [path(q) + x, rise(q), q] : pt(x, q))
          quad(road, point(l, z), point(r, z), point(r, z + 2), point(l, z + 2), [l, z + 2, r, z], 0)
          4 === r &&
            hasFork() &&
            forkWidth(z + 2) > 0 &&
            quad(road, point(4, z), pt(4, z), pt(4, z + 2), point(4, z + 2), [0.18, z + 2, 3.83, z], 0)
        }
      }
      streetSection(s, 0, shadow, obj)
      return {
        s,
        road: buffer(road),
        obj: buffer(obj),
        shadow: buffer(shadow),
      }
    }
    const rubber = [0.04, 0.052, 0.061]
    function vehicle(a, sh, lights, x, z, truck, tint) {
      const w = truck ? 1.04 : 0.91,
        h = truck ? 2.36 : 1.46
      const angle = yaw(z + 2),
        co = cos(angle),
        si = sin(angle),
        at = (i, j, k) => [path(z) + x + co * i + si * j, rise(z) + k, z + co * j - si * i]
      const part = (dx, dz, width, depth, y, height, tone, power = 0) => {
        const p = (u, v, h) => at(dx + u * width, dz + v * depth, y + h * height)
        const A = p(-0.5, -0.5, 0),
          B = p(0.5, -0.5, 0),
          C = p(0.5, -0.5, 1),
          D = p(-0.5, -0.5, 1)
        const E = p(-0.5, 0.5, 0),
          F = p(0.5, 0.5, 0),
          G = p(0.5, 0.5, 1),
          I = p(-0.5, 0.5, 1)
        paintFace(a, A, B, C, D, tone, power)
        paintFace(a, A, E, I, D, tone, 0.64 * power)
        paintFace(a, B, F, G, C, tone, 0.64 * power)
        paintFace(a, D, C, G, I, tone, 0.75 * power)
      }
      const tip = truck ? 0.98 : 0.71
      const silver = [0.55, 0.67, 0.74],
        night = [0.037, 0.087, 0.134]
      const strips = truck
        ? [
            [0, 0.9, tip],
            [0.24, 1, 1.23],
            [0.55, 0.94, 2.13],
            [0.78, 0.9, h],
            [2.14, 0.93, h],
            [2.45, 0.98, 0.94],
          ]
        : [
            [0, 0.75, 0.61],
            [0.18, 0.96, 0.736],
            [1.05, 1, 0.864],
            [1.82, 0.81, 1.411],
            [2.16, 0.794, 1.46],
            [2.96, 0.77, 1.43],
            [3.76, 0.928, 0.935],
            [4.29, 0.89, 0.835],
          ]
      const dark = tint.map((i) => 0.58 * i)
      const body = strips.map(([l, m, u]) => [
        at(-w * m, l, 0.215),
        at(-w * m, l, u - 0.095),
        at(-w * m * 0.91, l, u),
        at(0, l, u + 0.055),
        at(w * m * 0.91, l, u),
        at(w * m, l, u - 0.095),
        at(w * m, l, 0.215),
      ])
      for (let j = 1; j < body.length; j++) {
        const front = body[j - 1],
          back = body[j],
          glass = truck ? 2 === j : 3 === j || 6 === j
        for (let i = 1; i < 7; i++) {
          paintFace(
            a,
            front[i - 1],
            front[i],
            back[i],
            back[i - 1],
            glass && i >= 3 && i <= 4 ? night : 1 === i || 6 === i ? dark : tint,
            2 === i || 5 === i ? 0.13 : 0.01,
          )
        }
      }
      const front = body[0]
      paintFace(a, front[0], front[1], front[5], front[6], tint)
      paintFace(a, front[1], front[2], front[4], front[5], tint)
      oval(sh, x, z + 2, 1.28, truck ? 5 : 3.19, 0.81)
      if (truck) {
        const tone = [0.46, 0.52, 0.54]
        part(0, 4.53, 2.19, 4.21, 0.77, 2.16, tone)
        part(0, 4.53, 2.27, 4.23, 2.9, 0.093, silver)
        part(0, 4.53, 2.22, 4.23, 1.14, 0.14, tint, 0.24)
        part(0, 2.35, 1.65, 0.1, 2.56, 0.135, blueSteel)
        for (let i = 0; i < 6; i++) {
          part(0, 2.75 + 0.68 * i, 2.22, 0.043, 1.32, 1.56, metal)
        }
      }
      part(0, -0.04, 1.01 * w, 0.09, 0.36, 0.21, rubber)
      part(0, -0.047, 1.42 * w, 0.102, 0.25, 0.077, darkPanel)
      part(0, -0.078, 1.04 * w, 0.057, 0.54, 0.018, silver)
      part(0, -0.121, 0.39, 0.055, 0.315, 0.123, [0.063, 0.21, 0.39], 0.14)
      for (let j = 0; j < 3; j++) {
        part(0, -0.097, 0.8, 0.025, 0.403 + 0.044 * j, 0.011, metal)
      }
      for (const k of [-1, 1]) {
        for (const j of truck ? [0.78, 4.98, 5.96] : [0.77, 3.46]) {
          const radius = truck ? 0.38 : 0.31
          const rim = (i, r, edge) =>
            at(k * (w - 0.046 + edge), j + r * sin((PI * i) / 6), radius + r * cos((PI * i) / 6))
          for (let i = 0; i < 12; i++) {
            paintFace(
              a,
              rim(i, radius, -0.2),
              rim(i + 1, radius, -0.2),
              rim(i + 1, radius, 0.094),
              rim(i, radius, 0.094),
              rubber,
            )
            paintFace(
              a,
              rim(i, radius, 0.094),
              rim(i + 1, radius, 0.094),
              rim(i + 1, 0.57 * radius, 0.098),
              rim(i, 0.57 * radius, 0.098),
              rubber,
            )
            paintFace(
              a,
              rim(i, 0.57 * radius, 0.098),
              rim(i + 1, 0.57 * radius, 0.098),
              rim(i + 1, 0, 0.105),
              rim(i, 0, 0.105),
              i % 2 ? metal : blueSteel,
            )
          }
        }
        const u = w * k
        if (truck) {
          paintFace(a, at(u, 0.61, 1.39), at(u, 2.04, 1.39), at(u, 2.04, 2.08), at(u, 0.74, 2.08), night, 0.3)
        } else {
          for (let j = 0; j <= 1; j++) {
            paintFace(
              a,
              at(0.98 * u, 1.11 + 1.38 * j, 0.896),
              at(0.98 * u, 2.42 + 1.18 * j, 0.896),
              at(0.84 * u, 2.42 + 0.56 * j, 1.341),
              at(0.84 * u, 1.855 + 0.625 * j, 1.341),
              night,
              0.26,
            )
          }
        }
        part(k * w * 1.09, truck ? 0.24 : 1.33, 0.22, 0.15, truck ? 1.57 : 1, truck ? 0.4 : 0.128, dark)
        part(k * w * 0.607, -0.02, 0.385, 0.13, 0.481, 0.15, darkPanel)
        part(k * w * 0.613, -0.09, 0.31, 0.038, 0.506, 0.087, white, 2.4)
        part(k * w * 0.8, -0.05, 0.058, 0.124, 0.5, 0.08, amberLamp, 1.36)
        part(k * w * 0.6, -0.07, 0.099, 0.087, 0.256, 0.059, white, 0.92)
        const halo = (u, v) => at(k * w * 0.617 + 1.54 * u, -0.23, 0.55 + 1.54 * v)
        quad(lights, halo(-1, -1), halo(1, -1), halo(1, 1), halo(-1, 1), [-1, -1, 1, 1], 10, 1.07, truck ? 0 : 1)
      }
    }
    function dynamic(s, cars, sh, lights) {
      const interval = old() ? 142 : 101
      const clock = 9.2 * s.time
      const first = Math.floor((clock + s.z - 64 - 4 * routeIndex - 11) / interval)
      for (let j = first; j <= first + 3; j++) {
        const z = j * interval + 64 + 4 * routeIndex - clock
        z > s.z - 11 &&
          z < s.z + 136 &&
          vehicle(
            cars,
            sh,
            lights,
            -1.87,
            z,
            j % 4 === 2,
            j % 3 === 0 ? white : j % 3 === 1 ? blueSteel : [0.48, 0.19, 0.16],
          )
      }
      if (road.hazard) {
        for (let j = 0; j < 4; j++) {
          cone(cars, 1.66 + road.avoid * (0.83 + 0.19 * j), s.z + road.hazard + 2.2 * j)
        }
      }
      if ('gate' === run.id && road.progress < 0.91) {
        const z = 0.86 * pathLength
        const angle = unit((road.progress - 0.63) / 0.2) * PI * 0.425
        const polePoint = (t) => [3.84 - t * cos(angle), z, 0.95 + t * sin(angle)]
        mass(cars, 3.89, z, 0.4, 0.4, 0, 1.62, blueSteel)
        glow(cars, 3.88, z - 0.2, 1.79, 2, 1.7, 1)
        for (let k = 0; k < 9; k++) {
          beam(cars, ...polePoint(0.42 * k), ...polePoint(0.42 * (k + 1)), 0.17, k % 2 ? white : red, 0.36)
        }
      }
      if ('north' === run.id || 'ramp' === run.id) {
        const z = 0.926 * pathLength
        if (s.z < z + 18) {
          const choose = 'north' === run.id
          for (let x of [-4.2, 4.31]) {
            mass(cars, x, z, 0.21, 0.35, 0, 5.55, metal)
          }
          beam(cars, -4.2, z, 5.21, 4.31, z, 5.21, 0.33, metal)
          for (const dir of [-1, 1]) {
            const selected = test(dir < 0 ? 'steerL' : 'steerR')
            const x = 1.71 + (dir > 0 ? forkWidth(z) : 0)
            const f = (dx, dy) => [path(z) + x + dx, rise(z) + dy, z - 0.28]
            skin(
              cars,
              f(-1.57, 3.78),
              f(1.57, 3.78),
              f(1.57, 5.25),
              f(-1.57, 5.25),
              choose ? (dir < 0 ? 50 : 51) : dir < 0 ? 52 : 53,
              0.86,
              0.68,
            )
            paintFace(
              cars,
              f(-1.55, 3.52),
              f(1.55, 3.52),
              f(1.55, 3.68),
              f(-1.55, 3.68),
              selected ? cyan : metal,
              selected ? 2.38 : 0.08,
            )
          }
          for (let j = 0; j < 7; j++) {
            cone(cars, 3.35, z - 4 + 4.61 * j)
          }
        }
      }
    }
    function makeScene() {
      const id = run.id
      if (mode === id && langKey === lang) {
        return
      }
      refreshSigns()
      langKey = lang
      if (mode === id) {
        return
      }
      mode = id
      seed = 37687 + 8192 * routeIndex
      for (let b of scene) {
        for (let k of ['road', 'obj', 'shadow']) {
          gl.deleteBuffer(b[k].id)
        }
      }
      scene = []
      shadows.length = 0
      for (let z = 0; z < pathLength + 288; z += 48) {
        scene.push(section(z))
      }
      const fb = gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowDepth, 0)
      gl.drawBuffers([gl.NONE])
      gl.readBuffer(gl.NONE)
      drawShadow(shadowProgram, 2048)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.deleteFramebuffer(fb)
      gl.enable(gl.BLEND)
      gl.useProgram(program)
    }
    function render(st) {
      const z = st.z,
        t = yaw(z + 2) + st.look,
        a = st.roll,
        vh = H
      const f = wide ? clamp(0.57 * W, 518, 1000) : 0.915 * W,
        hy = (wide ? 0.427 * H : 0.401 * H) + ((rise(z + 6) - rise(z)) * f) / 6 + st.bob
      const hx = wide ? 0.483 * W : 0.5 * W
      gl.viewport(0, 0, view.width, view.height)
      gl.uniform3f(loc.eye, path(z) + 1.59 + st.x, rise(z) + 1.46, z)
      gl.uniform2f(loc.slope, profile[4], 0.41 * routeIndex)
      gl.uniform4f(loc.rot, cos(t), sin(t), cos(a), sin(a))
      gl.uniform4f(loc.proj, (2 * f) / W, (2 * f) / vh, (2 * hx) / W - 1, 1 - (2 * hy) / vh)
      const byWater = !old()
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, byWater ? lakeTex : skyTex)
      gl.uniform2f(loc.valley, byWater ? 1 : 0, old() ? 0.22 : 0.18 * profile[5])
      const ax = (byWater ? 0.55 : 0.422) + 0.421 * t,
        skySpan = wide ? (0.47 * W) / f : 0.52,
        skaly = byWater ? 0.9 : 1.01
      const sx = 0.5 + (0.371 - ax) / skySpan,
        sy = 1 - hy / vh + 0.406 / skaly
      gl.uniform4f(loc.sun, ax, skySpan, hy / vh, skaly)
      gl.uniform2f(loc.climate, st.night, st.wet)
      gl.uniform4f(loc.haunt, st.high || 0, 0, old() ? 0.04 : 'works' === typeAt(z) ? 0.97 : 0.23, 0)
      const nearby = scene.filter((b) => b.s > z - 86 && b.s < z + 320),
        next = scene.filter((b) => b.s + 2112 < z + 320)
      function pieces(key, far = 320) {
        for (let b of nearby) {
          b.s < z + far && draw(b[key])
        }
        if (next.length) {
          gl.uniform1f(loc.tile, 2112)
          for (let b of next) {
            b.s + 2112 < z + far && draw(b[key])
          }
          gl.uniform1f(loc.tile, 0)
        }
      }
      let cars = [],
        sh = [],
        lamps = []
      dynamic(st, cars, sh, lamps)
      buffer(cars, carBatch)
      gl.activeTexture(gl.TEXTURE6)
      gl.bindTexture(gl.TEXTURE_2D, skyTex)
      gl.bindFramebuffer(gl.FRAMEBUFFER, mirrorFBO)
      gl.viewport(0, 0, MW, MH)
      gl.uniform4f(loc.screen, 1 / MW, 1 / MH, sx, sy)
      gl.uniform1f(loc.mirror, 1)
      gl.disable(gl.DEPTH_TEST)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      draw(backdrop)
      gl.enable(gl.DEPTH_TEST)
      draw(carBatch)
      pieces('obj', 130)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.bindTexture(gl.TEXTURE_2D, reflection)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.viewport(0, 0, view.width, view.height)
      gl.uniform1f(loc.mirror, 0)
      gl.uniform4f(loc.screen, 1 / view.width, 1 / view.height, sx, sy)
      gl.disable(gl.DEPTH_TEST)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      draw(backdrop)
      gl.enable(gl.DEPTH_TEST)
      pieces('road')
      gl.depthMask(!1)
      pieces('shadow', 123)
      draw(buffer(sh, carBatch))
      gl.depthMask(!0)
      draw(buffer(cars, carBatch))
      pieces('obj')
      gl.depthMask(!1)
      for (let b of nearby) {
        for (let side of [-1, 1]) {
          const q = b.s + (side < 0 ? 24 : 1)
          if (q < z || q > z + 160) {
            continue
          }
          const t = typeAt(b.s + 24)
          glow(lamps, 2.74 * side, q - 0.23, 5.85, 3.01, 1.2, span(t) || port(t) || 'works' === t ? 1 : 0)
        }
      }
      draw(buffer(lamps, carBatch))
      gl.depthMask(!0)
      optics(sx, sy)
    }
    const sans = '"PingFang SC","Microsoft YaHei",sans-serif'
    function box(x, y, w, h, r, col, stroke) {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      if (col) {
        c.fillStyle = col
        c.fill()
      }
      if (stroke) {
        c.lineWidth = 1.6
        c.strokeStyle = stroke
        c.stroke()
      }
    }
    function line(x, y, u, v, w, col) {
      c.strokeStyle = col
      c.lineWidth = w
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(u, v)
      c.stroke()
    }
    function rim(cc, x, y, r, w, a, b, col) {
      cc.beginPath()
      cc.arc(x, y, r, a, b)
      cc.lineWidth = w
      cc.strokeStyle = col
      cc.stroke()
    }
    function faceFor(text, face) {
      return 'en' !== document.documentElement.lang
        ? face
        : '"Kaiti SC",KaiTi,STKaiti,"Songti SC",serif' === face
          ? 'Georgia,"Times New Roman",serif'
          : face === sans
            ? 'Arial,sans-serif'
            : face
    }
    function label(str, x, y, size, col = '#f6ecdb', weight = 500, align = 'center', face = sans, maxw = 630) {
      str = taxiText_line(str)
      c.textAlign = align
      c.textBaseline = 'middle'
      c.fillStyle = col
      c.font = weight + ' ' + size + 'px ' + faceFor(0, face)
      c.fillText(str, x, y, maxw)
    }
    function shade(y, h, start, end) {
      let g = c.createLinearGradient(0, y, 0, y + h)
      g.addColorStop(0, start)
      g.addColorStop(1, end)
      c.fillStyle = g
      c.fillRect(0, y, 648, h)
    }
    let shell
    function initCab() {
      let p = pics.cab
      shell = canvas(p.width, p.height)
      let k = shell.getContext('2d')
      k.drawImage(p, 0, 0)
      let im = k.getImageData(0, 0, p.width, Math.ceil(0.13 * p.height)),
        a = im.data
      for (let j = 0; j < a.length; j += 4) {
        let v = max(a[j], a[j + 2])
        if (a[j + 1] - v > 24) {
          a[j + 3] = clamp(255 - 1.52 * (a[j + 1] - v), 0, 255)
          a[j + 1] = v
        }
      }
      k.putImageData(im, 0, 0)
    }
    function dashboard(s) {
      c.save()
      c.translate(0, 0.31 * s.bob)
      c.beginPath()
      c.rect(0, 0, wide ? 464 : 449, 810)
      wide || c.rect(449, 445, 199, 365)
      c.clip()
      let img = () => c.drawImage(shell, 0, 0, 648, 810)
      img()
      c.save()
      let turn = 0.83 * s.steer
      c.translate(205, 328)
      c.rotate(turn)
      c.translate(-205, -328)
      c.clip(
        new Path2D(
          'M0 145L43 128L78 142 Q170 53 283 106 Q410 148 435 303 L450 320L459 366L431 430L393 464 Q323 590 165 574 Q60 550 0 464Z M95 193L107 291L278 265L370 319L386 294 Q339 82 117 171Z',
        ),
        'evenodd',
      )
      img()
      c.restore()
      box(205, 205, 67, 49, 12, '#110f0c')
      let angle = 2.73 + 0.021 * s.v
      line(239, 233, 239 + 53 * cos(angle), 233 + 47 * sin(angle), 3.5, '#ff992c')
      label(String(Math.round(s.v)), 239, 224, 27, '#ffd598', 700)
      label('km/h', 239, 244, 12, '#ffb25f')
      box(478, 487, 92, 40, 3, '#200f0c')
      c.shadowColor = '#f21'
      c.shadowBlur = 9
      label(
        (8 + 0.7 * Math.floor(run.stats.drive / 47)).toFixed(2),
        524,
        510,
        27,
        '#ff4323',
        600,
        'center',
        'monospace',
      )
      c.shadowBlur = 0
      c.globalAlpha = 0.11 + 0.14 * s.night
      shade(86, 530, '#011323', '#03070f')
      c.globalAlpha = 1
      let light = 0.16 * Math.exp(-((((s.z % 48) - 24) / 6) ** 2))
      if (light > 0.001) {
        c.globalAlpha = light
        shade(91, 479, '#ff9844', '#e8913a22')
        c.globalAlpha = 1
      }
      c.restore()
    }
    function mount(s) {
      c.save()
      box(-9, 180, 217, 66, 8, '#080a0b', '#414142')
      box(0, 0, 200, 399, 24, '#060707', '#667071')
      box(7, 7, 186, 382, 19, '#10191e', '#1d3037')
      phone(s)
      c.restore()
    }
    const beads = [],
      dropArt = canvas(42, 50)
    {
      const c = dropArt.getContext('2d')
      c.scale(1, 1.2)
      let g = c.createRadialGradient(19, 16, 3, 21, 21, 19)
      g.addColorStop(0, 'rgba(162,196,215,.02)')
      g.addColorStop(0.68, 'rgba(50,76,97,.22)')
      g.addColorStop(0.86, '#17294088')
      g.addColorStop(1, '#b1d0e323')
      c.fillStyle = g
      c.beginPath()
      c.arc(21, 21, 19, 0, 7)
      c.fill()
      rim(c, 21, 21, 13, 5, 0.86, 2.34, '#eefaffb0')
      rim(c, 21, 21, 15, 3, 3.8, 4.5, '#faffff97')
    }
    function weatherStep(s, dt) {
      s.rain = (s.n ? s.job.rain : 0.16 + 0.78 * s.night) * (0.9 + 0.1 * sin(0.65 * s.time))
      s.wet = 0.6 + 0.4 * s.rain
      let prev = s.swing
      if (s.rain > 0.08 || s.wiper > 0) {
        s.wiper
        s.wiper += dt * (s.fast ? 0.78 : 0.195 + 0.19 * s.rain)
        s.wiper >= 1 && (s.wiper = 0)
        s.swing = 0.5 * (1 - cos(2 * PI * s.wiper))
      }
      let count = s.rain * dt * 183
      for (let i = 0; i < floor(count + Math.random()) && beads.length < 550; i++) {
        beads.push({
          x: pick(0, 655),
          y: pick(52, extra + 434),
          size: 1.35 + Math.random() ** 3 * 7,
          age: 0,
          k: pick(0.5, 1.6),
        })
      }
      for (let i = beads.length - 1; i >= 0; i--) {
        let b = beads[i]
        b.age += dt
        if (b.size > 5) {
          b.y += dt * (b.size - 4) * b.k * 5
          b.x += dt * (0.75 * sin(0.2 * b.y) + s.lat) * 1.8
        }
        let gone = b.y > extra + 440 || b.age > 6 || s.rain < 0.04
        for (let pivot of [406, 730]) {
          let x = pivot - b.x,
            y = extra + 425 - b.y,
            d = Math.hypot(x, y),
            a = Math.atan2(y, x)
          d < 476 &&
            d > 48 &&
            a > 0.055 + 1.76 * min(prev, s.swing) &&
            a < 0.119 + 1.76 * max(prev, s.swing) &&
            (gone = !0)
        }
        gone && beads.splice(i, 1)
      }
    }
    function glass(c, s) {
      if (!(s.rain < 0.01 && 0 === s.swing)) {
        c.save()
        c.beginPath()
        c.rect(0, 0, 648, 445 + extra)
        c.clip()
        c.fillStyle = 'rgba(80,109,143,' + 0.056 * s.rain + ')'
        c.fillRect(0, 0, 648, 445 + extra)
        c.globalAlpha = 0.24 * s.rain
        c.lineWidth = 0.83
        c.beginPath()
        for (let i = 0; i < 156; i++) {
          let y = (s.time * (483 + (i % 7) * 29) + 117.47 * i) % (445 + extra),
            x = (153.75 * i + 2034 - 0.15 * y + 70 * sin(37 * i)) % 685
          c.moveTo(x, y)
          c.lineTo(x - 1.6, y + 7 + (i % 11))
        }
        c.strokeStyle = '#d0e5ff'
        c.stroke()
        c.globalAlpha = min(1, 2.5 * s.rain)
        for (let b of beads) {
          c.drawImage(dropArt, b.x - b.size / 2, b.y - b.size / 2, b.size, 1.22 * b.size)
        }
        c.globalAlpha = 1
        if (s.swing > 0 || s.rain > 0.04) {
          for (let pivot of [406, 730]) {
            c.save()
            c.translate(pivot, 425 + extra)
            c.rotate(0.087 + 1.76 * s.swing)
            c.lineCap = 'round'
            line(-46, 0, -475, 0, 8, '#11181f')
            line(-49, -3, -472, -3, 1, '#707d82')
            line(-10, 0, -168, 12, 12, '#11171b')
            line(-168, 12, -221, 0, 9, '#151b1e')
            line(-8, -3, -166, 8, 2, '#515961')
            c.fillStyle = '#252b31'
            c.fillRect(-234, -6, 28, 14)
            c.restore()
          }
        }
        c.restore()
      }
    }
    function rescue(s) {
      const f = wide ? 0.586 * W : 0.89 * W,
        van = 0.484 * W,
        h = H * (wide ? 0.427 : 0.401)
      const x = path(s.z) + 1.59 + s.x,
        a = yaw(s.z + 2) + s.look
      const at = (depth, u, y = 0) => [
        van + ((path(s.z + depth) - x + u - depth * Math.tan(a)) * f) / depth,
        h + ((1.46 - y + rise(s.z) - rise(s.z + depth)) * f) / depth,
      ]
      const sky = pics.lake
      if (sky?.naturalWidth) {
        c.drawImage(sky, 0.44 * -W - a * W * 0.68, 0.33 * -H, 1.97 * W, 0.99 * H)
      } else {
        c.fillStyle = '#0f202f'
        c.fillRect(0, 0, W, H)
      }
      c.fillStyle = '#1a2831'
      c.fillRect(0, h, W, H)
      function surf(pts, fill) {
        c.fillStyle = fill
        c.beginPath()
        for (const p of pts) {
          c.lineTo(...p)
        }
        c.closePath()
        c.fill()
      }
      const spacing = old() ? 142 : 101
      const firstCar = (64 + 4 * routeIndex - 9.2 * s.time + 32 * spacing) % spacing
      function frontage(tile, x, y, w, h) {
        if (!pics.fronts?.naturalWidth) {
          return
        }
        const [a, b, r, t] = facadeUV(tile)
        c.drawImage(pics.fronts, 1536 * a, 1024 * b, 1536 * (r - a), 1024 * (t - b), x, y, w, h)
        c.fillStyle = '#08172438'
        c.fillRect(x, y, w, h)
      }
      function decal(key, l, t, w, h) {
        if (!atlasCanvas || !coords[key]) {
          return
        }
        const [u, v, r, b] = coords[key]
        c.drawImage(atlasCanvas, u, v, r - u, b - v, l, t, w, h)
      }
      for (let z = floor(s.z) + 170; z > s.z + 0.6; z--) {
        const d = z - s.z,
          q = d + 1.06,
          sec = typeAt(z),
          extra = forkWidth(z)
        surf([at(q, -4), at(q, 4 + extra), at(d, 4 + extra), at(d, -4)], z % 2 ? '#303e47' : '#33424a')
        for (const side of [-1, 1]) {
          const u = 3.55 * side + (side > 0 ? extra : 0)
          surf([at(q, u), at(q, u + 0.095), at(d, u + 0.095), at(d, u)], '#c3bbb0')
          z % 11 < 6 && surf([at(q, -0.05), at(q, 0.05), at(d, 0.05), at(d, -0.05)], '#edb558')
          if (z % 17 === 0) {
            const [l, b] = at(d, u + 0.75 * side),
              [r, t] = at(d, u + 0.75 * side, 5)
            line(l, b, r, t, Math.max(1, (0.14 * f) / d), '#142332')
            line(r, t, r - (1.5 * side * f) / d, t, 3, '#ffe2ab')
            if (span(sec)) {
              line(l, b, ...at(q + 17, 4.3 * side, 0.92), 2, '#788a94')
            } else if (port(sec) && side === profile[6]) {
              if ('pier' === sec || 'dock' === sec) {
                const [x, y] = at(d, u + 12 * side, 0.8)
                decal(24, x - (6 * f) / d, y - (4 * f) / d, (12 * f) / d, (4 * f) / d)
              }
            } else {
              const [j, y] = at(d, u + 7 * side, 0.1),
                w = (10 * f) / d,
                pick = floor(z / 17) + (side > 0 ? routeIndex : 1)
              if (['shop', 'town', 'north', 'high', 'hall'].includes(sec)) {
                const tall = w * (0.68 + (pick % 3) * 0.13)
                for (let i = 0; i < 1 + (pick % 3); i++) {
                  frontage(pick % 4, j - w / 2, y - tall * (i + 1) - 0.31 * w, w, tall)
                }
                for (let i = 0; i < 2; i++) {
                  frontage(
                    'hall' === sec ? 5 : 6 + ((pick + i) % 3),
                    j - w / 2 + i * w * 0.5,
                    y - 0.31 * w,
                    0.5 * w,
                    0.31 * w,
                  )
                }
              } else {
                'works' === sec
                  ? decal(48, j - w / 2, y - 0.54 * w, w, 0.54 * w)
                  : decal(
                      'depot' === sec || 'yard' === sec
                        ? 25
                        : 'village' === sec
                          ? [8, 9, 13][pick % 3]
                          : 18 + (pick % 7),
                      j - w / 2,
                      y - 0.57 * w,
                      w,
                      0.57 * w,
                    )
              }
              decal(1, j - 0.32 * w, y - 0.74 * w, 0.23 * w, 0.74 * w)
            }
          }
        }
        if (road.hazard > 0 && Math.abs(d - road.hazard) < 0.5) {
          const mid = 1.6 + 0.84 * road.avoid
          surf([at(d, mid - 0.21), at(d, mid + 0.21), at(d, mid, 0.68)], '#ffab3c')
        }
        if ((z - floor(firstCar)) % spacing === 0 && d < 100) {
          const [j, y] = at(d, -1.84),
            w = (1.85 * f) / d
          box(j - 0.5 * w, y - 0.51 * w, w, 0.46 * w, 0.078 * w, '#344255')
          box(j - 0.412 * w, y - 0.758 * w, 0.818 * w, 0.31 * w, 0.082 * w, '#182a35', '#465766')
          for (const side of [-1, 1]) {
            const l = j + side * w * 0.365
            box(l - 0.09 * w, y - 0.32 * w, 0.18 * w, 0.073 * w, 2, '#fff2ce')
          }
        }
      }
    }
    function phone(s) {
      box(12, 11, 176, 374, 17, '#0a2228')
      c.save()
      c.beginPath()
      c.rect(14, 82, 172, 209)
      c.clip()
      c.fillStyle = '#1e3a40'
      c.fillRect(0, 75, 201, 230)
      for (let i = -1; i < 6; i++) {
        const z = ((road.total * road.progress * 0.7) % 53) + 53 * i
        line(0, z, 200, z + 52, 5, '#375158')
        line(z, 0, z - 60, 310, 6, '#375158')
      }
      for (const [thick, color] of [
        [18, '#08363c'],
        [10, '#64d1bd'],
      ]) {
        c.beginPath()
        for (let i = 0; i <= 200; i += 4) {
          const z = s.z + 0.82 * i
          const shift = test('steerR') ? forkWidth(z) - forkWidth(s.z) : 0
          const x = 98 + clamp(2.2 * (path(z) - path(s.z)) + 7 * shift, -75, 75)
          c.lineTo(x, 265 - i)
        }
        c.strokeStyle = color
        c.lineWidth = thick
        c.stroke()
      }
      c.restore()
      box(10, 10, 180, 76, 13, '#0a4a48')
      const chosen = hasFork() && (test('steerL') || test('steerR'))
      const dest =
        'north' === liveRoute
          ? test('steerL')
            ? T('施工口', 'Service Lane')
            : T('旧站', 'Old Station')
          : test('steerL')
            ? T('车渡', 'Car Ferry')
            : T('车队频道', 'Dispatch')
      label(chosen ? dest : sign(), 100, 46, lang ? 22 : 26, '#caffef', 700, 'center', sans, 154)
      c.beginPath()
      c.moveTo(100, 225)
      c.lineTo(120, 268)
      c.lineTo(100, 258)
      c.lineTo(80, 268)
      c.closePath()
      c.fillStyle = '#fee099'
      c.fill()
      const key = roadAction(),
        call = 'pickup' === key || 'watch' === key
      label(
        call ? T('接听', 'CALL') : String(Math.round(road.total * (1 - road.progress))) + ' m',
        100,
        332,
        34,
        call ? '#ffb25f' : '#85e0c5',
        700,
      )
      box(73, 363, 54, 4, 2, '#5e8487')
    }
    function frameCab(s) {
      const unit = W / 648,
        scale = wide ? Math.min(0.00157 * H, 0.00112 * W) : unit
      const x = wide ? Math.max(0, 0.215 * W - 205 * scale) : 0
      const y = wide ? 0.644 * H - 88 * scale : 0.624 * H - 67 * scale
      const hood = y + 91 * scale
      c.save()
      c.scale(W / 648, (hood + 3) / (445 + extra))
      glass(c, s)
      c.restore()
      const glassEdge = c.createLinearGradient(0, 0, W, 0)
      glassEdge.addColorStop(0, '#050d16')
      glassEdge.addColorStop(0.11, '#07132000')
      glassEdge.addColorStop(0.9, '#07132000')
      glassEdge.addColorStop(1, '#050d16d9')
      c.fillStyle = glassEdge
      c.fillRect(0, 0, W, hood)
      if (wide) {
        for (let d of [0, 1]) {
          c.save()
          if (d) {
            c.translate(W, 0)
            c.scale(-1, 1)
          }
          c.fillStyle = '#0c1218'
          c.beginPath()
          c.moveTo(0, 0.28 * H)
          c.lineTo(0.058 * W, hood + 1)
          c.lineTo(0, hood + 5)
          c.fill()
          c.restore()
        }
      }
      const g = c.createLinearGradient(0, hood - 10, 0, H)
      g.addColorStop(0, '#46525a')
      g.addColorStop(0.045, '#16212a')
      g.addColorStop(0.23, '#0b151c')
      g.addColorStop(0.8, '#13191c')
      g.addColorStop(1, '#070d12')
      c.fillStyle = g
      c.fillRect(0, hood - 4, W, H)
      if (wide) {
        const vx = 0.68 * W
        box(vx, hood + 35, 0.24 * W, 47, 9, '#090d11', '#334046')
        for (let i = 0; i < 5; i++) {
          line(vx + 5, hood + 41 + 8 * i, vx + 0.24 * W - 5, hood + 41 + 8 * i, 3, '#283139')
        }
        line(0, hood + 107, W, hood + 111, 3, '#3e3933')
        line(0, hood + 111, W, hood + 115, 2, '#090e12')
        box(0.77 * W, hood + 137, 0.088 * W, 26, 6, '#0c1115', '#273037')
      }
      c.save()
      c.translate(x, y)
      c.scale(scale, scale)
      shell && dashboard(s)
      c.restore()
      if (wide) {
        const e = x + 462 * scale
        const edge = c.createLinearGradient(e - 31, 0, e + 2, 0)
        edge.addColorStop(0, '#10191e00')
        edge.addColorStop(1, '#10191efb')
        c.fillStyle = edge
        c.fillRect(e - 31, hood, 34, H - hood)
        if (x > 0) {
          const l = c.createLinearGradient(x - 6, 0, x + 33, 0)
          l.addColorStop(0, '#0d151aff')
          l.addColorStop(1, '#0d151a00')
          c.fillStyle = l
          c.fillRect(x - 6, hood, 39, H - hood)
        }
      }
      const unitH = H / innerHeight,
        edge = H - cabInsets.bottom * unitH
      const maxY = wide
        ? Math.min(0.823 * H, edge - unitH * (innerHeight < 451 ? 75 : 96))
        : Math.min(
            0.732 * H,
            edge - unitH * (clamp(0.13 * innerWidth, 72, 110) + clamp(0.265 * innerWidth, 95, 150)),
          )
      const maxSize = wide ? Math.min(0.53, 0.00048 * W) : Math.min(0.81, 0.0007 * H)
      const topLimit = wide ? 0.408 * H : Math.min(0.51 * H, (cabInsets.top + 0.135 * innerHeight + 126) * unitH)
      const size = Math.max(0.21, Math.min(maxSize, (maxY - topLimit) / 399))
      const px = wide ? 0.67 * W : W - 200 * size - 23
      const py = maxY - 399 * size
      if (!wide) {
        const v = hood + 73
        box(447, hood, 201, 284, 8, '#141e27')
        box(461, v, 182, 91, 9, '#090f14', '#41484b')
        for (let j = 0; j < 7; j++) {
          line(471, v + 12 + 11 * j, 631, v + 12 + 11 * j, 4, '#2b353b')
        }
        box(461, v + 120, 182, 44, 4, '#0b1117')
        box(520, v + 134, 42, 4, 2, '#626357')
      }
      const mid = px + 100 * size,
        hinge = Math.max(hood + 10, maxY + 8)
      line(mid - 30, hinge + 3, mid + 32, hinge + 3, 12, '#05090b')
      line(mid, hinge, mid, maxY - 32 * size, 12, '#0b0e12')
      line(mid - 4, hinge, mid - 4, maxY - 32 * size, 2, '#4c5357')
      c.save()
      c.translate(px, py)
      c.scale(size, size)
      mount(s)
      c.restore()
      phoneZone = [px / W, py / H, (200 * size) / W, (399 * size) / H]
      const vignette = c.createLinearGradient(0, 0.79 * H, 0, H)
      vignette.addColorStop(0, '#05101300')
      vignette.addColorStop(1, '#04101a8a')
      c.fillStyle = vignette
      c.fillRect(0, 0.79 * H, W, 0.21 * H)
    }
    let phoneZone = [],
      atlasCanvas = null
    function setDisplay() {
      const w = innerWidth,
        h = innerHeight,
        wideNew = w >= h
      const id = w + 'x' + h + 'x' + hud.width
      if (layoutKey === id) {
        return
      }
      layoutKey = id
      wide = wideNew
      W = wide ? Math.round((720 * w) / h) : 648
      H = wide ? 720 : Math.round((648 * h) / w)
      extra = wide ? 7 : Math.max(12, 0.605 * H - 445)
      const ratio = Math.min(1.75, 1800 / W, 1440 / H, Math.max(0.62, hud.width / W))
      view.width = Math.round(W * ratio)
      view.height = Math.round(H * ratio)
      beads.length = 0
    }
    function stageGL() {
      if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 3072) {
        failed = !0
      } else {
        try {
          scene = []
          coords.length = 0
          shadows.length = 0
          frameW = frameH = 0
          seed = 893721
          mode = ''
          langKey = -1
          initRenderer()
          failed = !1
        } catch (error) {
          failed = !0
          console.error('Road GL', error.message)
        }
      }
    }
    async function load() {
      if (!started) {
        started = !0
        try {
          await Promise.all(
            pack.map(async (key) => {
              const url = fileUrl('nt-' + key + '.webp')
              for (let attempt = 0; attempt < 2; attempt++) {
                try {
                  const img = (pics[key] = new Image())
                  img.src = url
                  await img.decode()
                  return
                } catch (e) {
                  if (attempt) {
                    throw e
                  }
                }
              }
            }),
          )
          initCab()
          gl = view.getContext('webgl2', {
            alpha: !1,
            antialias: !0,
            preserveDrawingBuffer: !1,
            powerPreference: 'high-performance',
          })
          stageGL()
          if (failed && !atlasCanvas) {
            coords.length = 0
            atlasCanvas = atlas()
          }
          ready = !0
        } catch (error) {
          failed = !0
          console.error('Road artwork', error.message)
          if (pics.cab?.naturalWidth && !shell) {
            try {
              initCab()
            } catch {
              shell = null
            }
          }
          ready = !0
        }
      }
    }
    view.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      lost = !0
      view.hidden = !0
    })
    view.addEventListener('webglcontextrestored', () => {
      stageGL()
      lost = !1
    })
    function motion() {
      const z = road.progress * road.total,
        phase = road.seconds
      const s = {
        z,
        time: phase,
        v: road.speed,
        n: routeIndex,
        night: old() ? 0.895 : 0.98,
        job: {
          rain: profile[5],
        },
        swing: road.swing || 0,
        wiper: road.wiper || 0,
        wet: 0.84,
        rain: profile[5],
        fast: test('wiper') && 'gate' === run.id,
        lat: road.lane,
        x: road.lane + (road.branchShift || 0),
        look: road.look || 0,
        roll: road.roll || 0,
        steer: road.steer || 0,
        bob: (road.bob || 0) + (road.pitch || 0),
      }
      return s
    }
    return {
      load,
      available: () => pack.every((k) => mediaGate.ready('nt-' + k + '.webp')),
      forkWidth,
      draw: function drawCab(dt) {
        started || load()
        if (!ready) {
          return !1
        }
        scenery()
        setDisplay()
        const s = motion()
        const seconds = running()
          ? Math.min(0.12, Math.max(0, road.seconds - (road.rainStamp ?? road.seconds)))
          : 0
        weatherStep(s, seconds)
        road.wiper = s.wiper
        road.swing = s.swing
        road.rainStamp = road.seconds
        c.save()
        c.setTransform(hud.width / W, 0, 0, hud.height / H, 0, 0)
        c.clearRect(0, 0, W, H)
        if (!failed && !lost) {
          view.hidden = !1
          try {
            makeScene()
            render(s)
          } catch (err) {
            failed = !0
            console.error('Road scene', err.message)
          }
        }
        if (failed || lost) {
          view.hidden = !0
          rescue(s)
        }
        frameCab(s)
        c.restore()
        return !0
      },
      mirrorIn: function mirrorIn(x, y, w, h) {
        if (!pics.mirror?.naturalWidth) {
          return
        }
        const img = pics.mirror
        c.drawImage(img, 0, 0, img.width, 0.245 * img.height, x, y, w, h)
      },
      hit: function hit(x, y) {
        const [l, t, w, h] = phoneZone
        return x / innerWidth >= l && x / innerWidth <= l + w && y / innerHeight >= t && y / innerHeight <= t + h
      },
      scenery,
      yaw,
      profile: () => profile,
      reset: () => {
        beads.length = 0
        view.hidden = !0
      },
      get ready() {
        return ready
      },
    }
  })()
  let demoTime = 0,
    demoBeat = 0
  const previewLabel = () =>
    txt(
      [
        ['看一眼后排', 'Check the back seat'],
        ['陆峥在车里', 'Lu is in the cab'],
        ['十二年前的车票', 'A receipt from twelve years ago'],
      ][demoBeat],
    )
  function previewStep(dt) {
    demoTime = (demoTime + dt) % 6.1
    const beat = demoTime < 2.17 ? 0 : demoTime < 4.7 ? 1 : 2
    if (beat !== demoBeat) {
      demoBeat = beat
      $('demo').textContent = previewLabel()
    }
  }
  function leave() {
    save()
    sync()
  }
  addEventListener('pagehide', () => {
    pausedByPage = !0
    leave()
  })
  addEventListener('pageshow', () => {
    pausedByPage = !1
    sync()
    resize()
  })
  document.addEventListener('visibilitychange', () => {
    document.hidden ? leave() : sync()
  })
  addEventListener('resize', resize)
  addEventListener('blur', releaseControls)
  addEventListener('resize', releaseControls)
  addEventListener(
    'pointerdown',
    () => {
      false
      running() && 'running' !== mix.state && mix.init()
      lastAction = elapsed
    },
    {
      passive: !0,
    },
  )
  $('pause').onclick = () => {
    running() && panel('pause')
  }
  $('language').onclick = function flip() {
    lang = 1 - lang
    put(PREF + 'language', lang)
    labels()
    modal && panel(modal)
    dict && dict.setLocale(lang ? 'en' : 'zh-CN').catch(() => {})
  }
  $('mute').onclick = function mute() {
    muted = !muted
    put(PREF + 'mute', muted)
    labels()
    run && mix.init()
  }
  $('album').onclick = () => journal.open()
  $('play').onclick = () => start(!0)
  $('restart').onclick = () => panel('restart')
  $('advance').onclick = () => {
    'still' === kind && nextLine()
  }
  document.addEventListener('keydown', (e) => {
    if (e.repeat || !humanPlay()) {
      return
    }
    if ('Escape' === e.code) {
      'pause' === modal ? panel('') : running() && panel('pause')
      return
    }
    if (!running()) {
      return
    }
    if (waiting && /^[123]$/.test(e.key)) {
      return $('actions').children[Number(e.key) - 1]?.click()
    }
    if (['Space', 'Enter'].includes(e.code) && 'BUTTON' === e.target.tagName && !e.target.hidden) {
      return
    }
    if (!road && 'curb' !== kind) {
      'Space' === e.code && 'still' === kind && nextLine()
      return
    }
    const key = e.code
    const move = {
        KeyA: -1,
        KeyD: 1,
        ArrowLeft: -1,
        ArrowRight: 1,
      }[key],
      power = {
        KeyW: 1,
        KeyS: -1,
        ArrowUp: 1,
        ArrowDown: -1,
      }[key]
    if (move && road) {
      steer(move)
    } else if (power && road) {
      pedal(power)
    } else if ('KeyM' === key) {
      lookAt()
    } else {
      if ('Space' !== key) {
        return
      }
      eventBtn()
    }
    e.preventDefault()
  })
  document.addEventListener('keyup', (e) => {
    ;['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(e.code) && steerOff()
    ;['KeyS', 'KeyW', 'ArrowUp', 'ArrowDown'].includes(e.code) && gasOff()
  })
  let last = 0
  resize()
  home()
  requestAnimationFrame(function tick(now) {
    const dt = Math.max(0, Math.min(0.3, (now - last) / 1000))
    last = now
    previewing() && !document.hidden && previewStep(dt)
    if (running()) {
      elapsed += dt
      elapsed >= tipTimer && ($('flash').hidden = !0)
      if (!loading && (!waiting || elapsed - lastAction < 15)) {
        const stats = run.stats,
          chapter = (stats.chapter[node.ch] ??= {
            drive: 0,
            other: 0,
          })
        const category = road && road.speed > 1 ? 'drive' : 'other'
        stats[category] += dt
        chapter[category] += dt
        localTime += dt
      }
      road && !waiting && driveTick(dt)
      if (running() && !waiting && !loading && !mediaGate.busy) {
        remain -= dt
        remain <= 0 && !mix.active && (!road || at + 1 < lines.length) && onApproach() && nextLine()
      }
    }
    !document.hidden && (dirty || fade > 0 || road || 'curb' === kind || previewing()) && render(dt)
    requestAnimationFrame(tick)
  })
})()
