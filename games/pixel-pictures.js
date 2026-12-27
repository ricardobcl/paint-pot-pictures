// games/pixel-pictures.js: Pixel Pictures, color by number on a grid of squares. She picks a paint pot, then taps a
// square or drags a finger across them: only the squares that take that paint fill, and the others don't mind. The
// picture is a secret until it's done: on the shelf it's a blank grid with a "?", and how fine the grid is says how long
// it takes. One dot is 6 x 6 to 8 x 8, each square tinted with its paint; two is 9 x 9 to 11 x 11 and three 12 x 12 to
// 16 x 16, with numbers only, and the chosen paint's squares lit. Each square she paints is kept as she goes. All of it is plain elements and SVG, so there's nothing to draw again when the iPad
// drops its canvases.
// A second shelf has no numbers. On it are the pictures whose two sides are the same, with one side painted: she paints
// the other to match, any square in any paint, and it's done when the two are the same. And there are blank sheets, to
// draw what she likes, with a mirror that paints the other side too when it's on.
const store = gameStore('pixel-pictures');
let G = null;   // the game while it's built: its elements, the picture open, the fingers down

const LEVELS = [
  { n: 4, tint: true, label: { en: 'Big squares, already tinted', pt: 'Quadrados grandes, já com um pouco de cor' } },
  { n: 5, label: { en: 'More squares, with numbers', pt: 'Mais quadrados, com números' } },
  { n: 6, label: { en: 'Lots of little squares', pt: 'Muitos quadrados pequeninos' } },
];
const lvOf = (n) => LEVELS.find((l) => l.n === n) || LEVELS[0];

/* ---------- the pictures: rows of squares, a letter for each paint. The paints are numbered in the order they're listed;
   '.' is the background's. Each level's go from the shortest to the longest, as they do on the shelf. Her progress is kept square by square, so a picture's rows never change once it's out. ---------- */
const PICTURES = [
  { id: 'egg', lv: 4, name: { en: 'a fried egg', pt: 'um ovo estrelado' }, paints: { Y: '#FFC21F', W: '#FFFFFF', '.': '#EF6A5A' },
    rows: ['.WWW..', 'WWWWW.', 'WWYYWW', 'WWYYWW', '.WWWWW', '..WWW.'] },
  { id: 'apple', lv: 4, name: { en: 'an apple', pt: 'uma maçã' }, paints: { R: '#E8383D', W: '#FFFFFF', G: '#3FAE4A', '.': '#FFE08A' },
    rows: ['...GG.', '.RRGR.', 'RWRRRR', 'RWRRRR', 'RRRRRR', '.RR.R.'] },
  { id: 'smiley', lv: 4, name: { en: 'a happy face', pt: 'uma cara feliz' }, paints: { Y: '#FFD21F', K: '#2A3350', R: '#EF3E5C', '.': '#8BD36A' },
    rows: ['.YYYY.', 'YKYYKY', 'YYYYYY', 'YRYYRY', 'YYRRYY', '.YYYY.'] },
  { id: 'ghost', lv: 4, name: { en: 'a little ghost', pt: 'um fantasminha' }, paints: { W: '#FFFFFF', K: '#2A3350', P: '#FF9CC2', '.': '#8E7BE8' },
    rows: ['.WWWW.', 'WWWWWW', 'WKWWKW', 'WPWWPW', 'WWWWWW', 'W.WW.W'] },
  { id: 'sun', lv: 4, name: { en: 'the sun', pt: 'o sol' }, paints: { Y: '#FFD21F', O: '#FF7A1F', K: '#2A3350', '.': '#7CC8F5' },
    rows: ['O..O..O', '.YYYYY.', '.YKYKY.', 'OYYYYYO', '.KYYYK.', '.YKKKY.', 'O..O..O'] },
  { id: 'flower', lv: 4, name: { en: 'a flower', pt: 'uma flor' }, paints: { P: '#FF7FB6', Y: '#FFD21F', G: '#3FAE4A', '.': '#BFE6FB' },
    rows: ['.PP.PP.', 'PPPPPPP', '.PPYPP.', 'PPPPPPP', '.PPGPP.', 'GG.G.GG', '.GGGGG.'] },
  { id: 'house', lv: 4, name: { en: 'a house', pt: 'uma casa' }, paints: { R: '#E8383D', Y: '#FFE08A', B: '#4BA6E6', G: '#5DBB46', '.': '#CDEBFA' },
    rows: ['...R...', '..RRR..', '.RRRRR.', 'RRRRRRR', '.YBYBY.', '.YYYBY.', 'GGGGGGG'] },
  { id: 'sailboat', lv: 4, name: { en: 'a sailboat', pt: 'um barco à vela' }, paints: { R: '#EF3E5C', W: '#FFFFFF', N: '#A35F2C', S: '#2F7FD0', '.': '#A9DDF7' },
    rows: ['...N...', '..WNR..', '.WWNRR.', 'WWWNRRR', '...N...', '.NNNNN.', 'SSSSSSS'] },
  { id: 'heart', lv: 4, name: { en: 'a heart', pt: 'um coração' }, paints: { R: '#EF3E5C', W: '#FFFFFF', '.': '#FFD968' },
    rows: ['........', '.RR..RR.', 'RWWRRRRR', 'RWRRRRRR', 'RRRRRRRR', '.RRRRRR.', '..RRRR..', '...RR...'] },
  { id: 'duck', lv: 4, name: { en: 'a duck', pt: 'um pato' }, paints: { Y: '#FFD21F', O: '#FF8A1F', K: '#2A3350', '.': '#7CC8F5' },
    rows: ['..YYYY..', '..YKYY..', 'OOYYYY..', '...YY..Y', '.YYYYYYY', '.YYYYYYY', '..YYYYY.', '........'] },
  { id: 'mushroom', lv: 4, name: { en: 'a mushroom', pt: 'um cogumelo' }, paints: { R: '#E8383D', W: '#FFFFFF', C: '#F2C48D', '.': '#8BD36A' },
    rows: ['..RRRR..', '.RWWRRR.', 'RRWWRRWR', 'RRRRRRRR', 'RWRRWWRR', '...CC...', '...CC...', '..CCCC..'] },
  { id: 'fish', lv: 4, name: { en: 'a fish', pt: 'um peixe' }, paints: { O: '#FF8A1F', W: '#FFFFFF', K: '#2A3350', '.': '#5BB8EE' },
    rows: ['........', '..OWO..O', '.OOWOO.O', 'OKOWOOOO', 'OOOWOOOO', '.OOWOO.O', '..OWO..O', '........'] },
  { id: 'ice-cream', lv: 4, name: { en: 'an ice cream', pt: 'um gelado' }, paints: { P: '#FF8FB8', R: '#E8383D', C: '#F2B66D', D: '#C98B4E', '.': '#BFEBCF' },
    rows: ['...RR...', '..PPPP..', '.PPPPPP.', 'PPPPPPPP', '.CDCDCD.', '..DCDC..', '..CDCD..', '...DC...'] },
  { id: 'frog', lv: 4, name: { en: 'a frog', pt: 'uma rã' }, paints: { G: '#57C15A', W: '#FFFFFF', K: '#2A3350', R: '#EF3E5C', '.': '#8FD9F0' },
    rows: ['.WW..WW.', 'GWKGGKWG', 'GGGGGGGG', 'GGGGGGGG', 'GRGGGGRG', 'GGRRRRGG', '.GGGGGG.', 'GG.GG.GG'] },
  { id: 'present', lv: 4, name: { en: 'a present', pt: 'um presente' }, paints: { V: '#8E5CE6', Y: '#FFD21F', D: '#FF6FA5', '.': '#BFEBCF' },
    rows: ['.YY..YY.', '.Y.YY.Y.', 'DDDYYDDD', 'DDDYYDDD', '.VVYYVV.', '.VVYYVV.', '.VVYYVV.', '.VVYYVV.'] },
  { id: 'penguin', lv: 4, name: { en: 'a penguin', pt: 'um pinguim' }, paints: { K: '#2A3350', W: '#FFFFFF', O: '#FF8A1F', '.': '#8FD9F0' },
    rows: ['..KKKK..', '.KKKKKK.', '.KWKKWK.', '.KKOOKK.', 'KKWWWWKK', 'K.WWWW.K', '..WWWW..', '.OO..OO.'] },
  { id: 'owl', lv: 5, name: { en: 'an owl', pt: 'um mocho' }, paints: { B: '#A35F2C', W: '#FFFFFF', K: '#2A3350', O: '#FF8A1F', C: '#F2C48D', '.': '#5B6BC0' },
    rows: ['B.......B', 'BB.BBB.BB', 'BWWWBWWWB', 'BWKWBWKWB', 'BWWWOWWWB', 'BBBBOBBBB', 'BBCCCCCBB', '.BBCCCBB.', '..OO.OO..'] },
  { id: 'bee', lv: 5, name: { en: 'a bee', pt: 'uma abelha' }, paints: { Y: '#FFD21F', K: '#2A3350', W: '#FFFFFF', '.': '#FF9CC2' },
    rows: ['..K...K..', '...YYY...', '...KYK...', 'WWWYYYWWW', 'WWWKKKWWW', '.WWYYYWW.', '...KKK...', '...YYY...', '....K....'] },
  { id: 'crab', lv: 5, name: { en: 'a crab', pt: 'um caranguejo' }, paints: { R: '#EF4B3E', W: '#FFFFFF', K: '#2A3350', '.': '#FFE3A8' },
    rows: ['RR.....RR', 'R..W.W..R', 'RR.K.K.RR', '.RRRRRRR.', 'RRRRRRRRR', 'RRKRRRKRR', 'RRRKKKRRR', '.RRRRRRR.', 'R.R...R.R'] },
  { id: 'watermelon', lv: 5, name: { en: 'a slice of watermelon', pt: 'uma fatia de melancia' }, paints: { R: '#EF3E5C', K: '#2A3350', L: '#D8F2B0', G: '#2FAE58', '.': '#BFE6FB' },
    rows: ['....R....', '...RRR...', '...RKR...', '..RRRRR..', '..RKRRR..', '.RRRRKRR.', '.RRKRRRR.', 'LLLLLLLLL', 'GGGGGGGGG'] },
  { id: 'cat', lv: 5, name: { en: 'a cat', pt: 'um gato' }, paints: { O: '#FF9A3D', D: '#C8621B', P: '#FF8FB8', K: '#2A3350', W: '#FFFFFF', '.': '#B79CF2' },
    rows: ['O........O', 'OO......OO', 'OPO....OPO', 'OPPODDOPPO', 'OOOODDOOOO', 'OWKOOOOWKO', 'OKKOOOOKKO', 'DOOWPPWOOD', 'DOWWWWWWOD', '.OOWWWWOO.'] },
  { id: 'ladybug', lv: 5, name: { en: 'a ladybug', pt: 'uma joaninha' }, paints: { R: '#E8383D', K: '#2A3350', W: '#FFFFFF', '.': '#8BD36A' },
    rows: ['..K....K..', '...KKKK...', '..KWKKWK..', '.RRRKKRRR.', 'RRKRKKRKRR', 'RRRRKKRRRR', 'RKRRKKRRKR', 'RRRRKKRRRR', '.RKRKKRKR.', '..RRKKRR..'] },
  { id: 'strawberry', lv: 5, name: { en: 'a strawberry', pt: 'um morango' }, paints: { R: '#EF3E5C', G: '#3FAE4A', Y: '#FFE08A', '.': '#A9DDF7' },
    rows: ['....GG....', '.GG.GG.GG.', '..GGGGGG..', '.RRGGGGRR.', 'RRYRGGRYRR', 'RRRRRRRRRR', 'RYRRYRRYRR', '.RRRRRRRR.', '..RYRRYR..', '....RR....'] },
  { id: 'rocket', lv: 5, name: { en: 'a rocket', pt: 'um foguetão' }, paints: { W: '#FFFFFF', R: '#E8383D', B: '#5BC4F1', O: '#FF8A1F', Y: '#FFD21F', '.': '#3B4A8C' },
    rows: ['....RR....', '...RRRR...', '.Y.WWWW...', '...WBBW.Y.', '...WBBW...', '...WWWW...', '..RWWWWR..', '.RRWWWWRR.', '.R.OYYO.R.', '....OO....'] },
  { id: 'car', lv: 5, name: { en: 'a car', pt: 'um carro' }, paints: { R: '#E8383D', B: '#8CCBF2', K: '#2A3350', W: '#FFFFFF', Y: '#FFD21F', G: '#8A97AD', '.': '#8BD36A' },
    rows: ['..........', '...RRRR...', '..RBRBBR..', '..RBRBBBR.', 'RRRRRRRRRR', 'RRRRRRRRRY', 'RKKKRRKKKR', '.KWK..KWK.', '.KKK..KKK.', 'GGGGGGGGGG'] },
  { id: 'teddy', lv: 5, name: { en: 'a teddy bear', pt: 'um ursinho' }, paints: { B: '#B9763C', C: '#F8DDB0', P: '#FF9CC2', K: '#2A3350', '.': '#8FD9C8' },
    rows: ['.BB....BB.', 'BPPBBBBPPB', 'BPPBBBBPPB', '.BBBBBBBB.', 'BBKBBBBKBB', 'BBKBBBBKBB', 'BBBCCCCBBB', 'BBCCKKCCBB', '.BCCCCCCB.', '..BBBBBB..'] },
  { id: 'snowman', lv: 5, name: { en: 'a snowman', pt: 'um boneco de neve' }, paints: { W: '#FFFFFF', K: '#2A3350', O: '#FF8A1F', R: '#E8383D', '.': '#5BA6E0' },
    rows: ['...KKKK...', '...KKKK...', '..KKKKKK..', '...WWWW...', '..WKWWKW..', '..WWOOWW..', '..RRRRRR..', '.WWWWRRWW.', '.WWWWWRWW.', 'WWWWWWWWWW'] },
  { id: 'robot', lv: 5, name: { en: 'a robot', pt: 'um robô' }, paints: { G: '#9FB0C8', T: '#35BFB4', Y: '#FFD21F', K: '#2A3350', R: '#EF3E5C', '.': '#FFE3C2' },
    rows: ['....RR....', '....GG....', '.GGGGGGGG.', '.GYYGGYYG.', '.GYKGGKYG.', '.GGGGGGGG.', '.GGRRRRGG.', 'G.TTTTTT.G', 'GTTTYYTTTG', '..TT..TT..'] },
  { id: 'bunny', lv: 5, name: { en: 'a bunny', pt: 'um coelhinho' }, paints: { W: '#FFFFFF', P: '#FF9CC2', K: '#2A3350', '.': '#8BD36A' },
    rows: ['..WW...WW..', '..WPW.WPW..', '..WPW.WPW..', '..WPW.WPW..', '..WWWWWWW..', '.WWWWWWWWW.', '.WWKWWWKWW.', '.WWKWWWKWW.', '.WPWWPWWPW.', '.WWWPPPWWW.',
      '..WWWWWWW..'] },
  { id: 'turtle', lv: 5, name: { en: 'a turtle', pt: 'uma tartaruga' }, paints: { G: '#2F9E58', Y: '#C9DE4A', L: '#8FD36A', K: '#2A3350', S: '#FFE08A', '.': '#A9DDF7' },
    rows: ['...........', '..GGGG.....', '.GYGGYG....', 'GGYGGYGGLLL', 'GYGYYGYGLKL', 'GYGYYGYGLLL', 'GGYGGYGGLL.', 'LLLLLLLLL..', '.LL...LL...', '.LL...LL...',
      'SSSSSSSSSSS'] },
  { id: 'whale', lv: 5, name: { en: 'a whale', pt: 'uma baleia' }, paints: { B: '#3F7FD0', W: '#FFFFFF', K: '#1E2944', T: '#4CC3EC', '.': '#C9EBFB' },
    rows: ['.T.T.T.....', '..TTT......', '...T.......', '...T....B.B', '..BBBB..BBB', '.BBBBBB..B.', 'BBBBBBBBBB.', 'BBKBBBBBBB.', 'BBBBBBBBB..', 'WWWWWWBB...',
      'TTTTTTTTTTT'] },
  { id: 'dinosaur', lv: 5, name: { en: 'a dinosaur', pt: 'um dinossauro' }, paints: { G: '#57C15A', O: '#FF8A1F', C: '#D8F2B0', K: '#2A3350', N: '#B9763C', '.': '#A9DDF7' },
    rows: ['.GGGG......', 'GKGGGO.....', 'GGGGG......', '...GGO.....', '...GG.O.O..', '...GGGGGGO.', '..GGGGGGGGO', '..GCCCCGGGG', '..GCCCCGG.G', '..GG..GG...',
      'NNNNNNNNNNN'] },
  { id: 'panda', lv: 6, name: { en: 'a panda', pt: 'um panda' }, paints: { K: '#2A3350', W: '#FFFFFF', P: '#FF9CC2', G: '#2F9E58', '.': '#A8DE8B' },
    rows: ['.KK......KK.', 'KKKKWWWWKKKK', 'KKWWWWWWWWKK', '.WWWWWWWWWW.', '.WKKKWWKKKW.', 'WKKWKWWKWKKW', 'WKKKKWWKKKKW', 'WWKKWKKWKKWW', 'WPPWWWWWWPPW',
      '.WWWKWWKWWW.', 'G.WWWKKWWW.G', 'G.GWWWWWWG.G'] },
  { id: 'fox', lv: 6, name: { en: 'a fox', pt: 'uma raposa' }, paints: { O: '#FF8A2B', D: '#8A3F1D', W: '#FFFFFF', K: '#2A3350', '.': '#8FD0C0' },
    rows: ['D..........D', 'DD........DD', 'ODD......DDO', 'ODDOOOOOODDO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OOKKOOOOKKOO', 'WOKKOOOOKKOW', 'WWWOOOOOOWWW',
      '.WWWWOOWWWW.', '..WWWKKWWW..', '....WWWW....'] },
  { id: 'pineapple', lv: 6, name: { en: 'a pineapple', pt: 'um ananás' }, paints: { Y: '#FFD21F', O: '#E88A1A', G: '#57C15A', D: '#2B7F45', '.': '#FF9FB6' },
    rows: ['....G..G....', '..G.GGGG.G..', '..GGGDDGGG..', '....GDDG....', '...OOYYOO...', '..YOOYYOOY..', '..OYYOOYYO..', '..OYYOOYYO..', '..YOOYYOOY..',
      '..YOOYYOOY..', '..OYYOOYYO..', '...YYOOYY...'] },
  { id: 'butterfly', lv: 6, name: { en: 'a butterfly', pt: 'uma borboleta' }, paints: { V: '#8E5CE6', P: '#FF7FB6', Y: '#FFD21F', T: '#35BFB4', K: '#2A3350', '.': '#CBEBC0' },
    rows: ['...K.....K...', '.VV.K...K.VV.', 'VPPV.K.K.VPPV', 'VPPPV.K.VPPPV', 'VPYYPVKVPYYPV', 'VPYYPPKPPYYPV', '.VPPPPKPPPPV.', '..VVVVKVVVV..', '.VTTTTKTTTTV.',
      '.VTYYTKTYYTV.', '.VTYYTKTYYTV.', '..VTTVKVTTV..', '...VV...VV...'] },
  { id: 'castle', lv: 6, name: { en: 'a castle', pt: 'um castelo' }, paints: { P: '#FF9CC2', V: '#8E5CE6', Y: '#FFD21F', B: '#4BA6E6', K: '#A35F2C', G: '#5DBB46', '.': '#BFE6FB' },
    rows: ['......Y......', '.Y....V....Y.', '.V...VVV...V.', 'VVV.VVVVV.VVV', 'PPP..PPP..PPP', 'PBP..PBP..PBP', 'PPP..PBP..PPP', 'PPPP.PPP.PPPP', 'PPPPPPPPPPPPP',
      'PBPPPPKPPPPBP', 'PBPPPKKKPPPBP', 'PPPPPKKKPPPPP', 'GGGGGGGGGGGGG'] },
  { id: 'princess', lv: 6, name: { en: 'a princess', pt: 'uma princesa' }, paints: { H: '#8A4B2A', S: '#FCD3B4', Y: '#FFD21F', K: '#2A3350', P: '#FF6FA5', V: '#8E5CE6', '.': '#A9DDF7' },
    rows: ['...Y..Y..Y...', '...YY.Y.YY...', '...YYYYYYY...', '..HHHHHHHHH..', '.HHHSSSSSHHH.', '.HHSSSSSSSHH.', '.HHSKSSSKSHH.', '.HHSKSSSKSHH.', '.HHPSSSSSPHH.',
      '.HHSSPPPSSHH.', 'HHHHSSSSSHHHH', 'HH.VVVSVVV.HH', '..VVVVVVVVV..'] },
  { id: 'unicorn', lv: 6, name: { en: 'a unicorn', pt: 'um unicórnio' }, paints: { W: '#FFFFFF', Y: '#FFC91F', P: '#FF7FB6', V: '#8E5CE6', T: '#35BFB4', K: '#2A3350', '.': '#A9DDF7' },
    rows: ['.Y...........', '.YY...W......', '..YY.WWPP....', '...YWWWPPVV..', '...WWWWWPPVV.', '..WWWKWWWPPVT', '.WWWWWWWWPPVT', 'WWWWWWWWWWPVT', 'WPWWWWWWWWPVT',
      '.WWW.WWWWPPVT', '.....WWWWPVVT', '....WWWWWPVT.', '....WWWWWPPV.'] },
  { id: 'lion', lv: 6, name: { en: 'a lion', pt: 'um leão' }, paints: { B: '#B5651D', O: '#F08A24', Y: '#FFCF5C', W: '#FFF3D6', K: '#2A3350', P: '#F76C8A', '.': '#A8DE8B' },
    rows: ['....BBBBBB....', '..BBOOOOOOBB..', '.BOOOOOOOOOOB.', '.BYYOOOOOOYYB.', 'BOYYYYYYYYYYOB', 'BOYYYYYYYYYYOB', 'BOYKYYYYYYKYOB', 'BOYKYYYYYYKYOB',
      'BOYYYWKKWYYYOB', 'BOYYWWKKWWYYOB', '.BOYWWWWWWYOB.', '.BOOYWPPWYOOB.', '..BOOYYYYOOB..', '...BBBBBBBB...'] },
  { id: 'train', lv: 6, name: { en: 'a train', pt: 'um comboio' }, paints: { R: '#E8383D', K: '#2A3350', Y: '#FFD21F', B: '#3F7FD0', S: '#FFE9A8', W: '#FFFFFF', G: '#5DBB46', '.': '#8CCBF2' },
    rows: ['.WWW..........', 'WWWWWW........', '.WWWWW.BBBBBBB', '...W....RRRRR.', '..KKK...RSSSR.', '...K..Y.RSSSR.', '...K.YYYRSSSR.', '.BRRBRRRRRRRR.',
      'YBRRBRRRRRRRR.', '.BRRBRRRRRRRR.', '.KKKRKKKRKKKR.', 'KKYK.KYK.KYK..', '.KKK.KKK.KKK..', 'GGGGGGGGGGGGGG'] },
  { id: 'birthday-cake', lv: 6, name: { en: 'a birthday cake', pt: 'um bolo de anos' }, paints: { Y: '#FFD21F', B: '#4BA6E6', P: '#FF7FB6', R: '#E8383D', C: '#F6CF94', N: '#8A4B2A', W: '#FFFFFF', '.': '#C9B8F5' },
    rows: ['..Y..Y..Y..Y..', '..B..B..B..B..', '..B..B..B..B..', '.RPPRPPPPRPPR.', 'PPPPPPPPPPPPPP', 'PPPPPPPPPPPPPP', 'CPPCCPPPPCCPPC', 'CCPCCCPPCCCPCC',
      'CCCCCCCCCCCCCC', 'NNNNNNNNNNNNNN', 'CCCCCCCCCCCCCC', 'CCCCCCCCCCCCCC', 'WWWWWWWWWWWWWW', '..WWWWWWWWWW..'] },
  { id: 'parrot', lv: 6, name: { en: 'a parrot', pt: 'um papagaio' }, paints: { R: '#E8383D', Y: '#FFD21F', B: '#2F7FD0', W: '#FFFFFF', K: '#2A3350', N: '#A35F2C', G: '#57C15A', '.': '#BFEBCF' },
    rows: ['....RRRR....G.', '...RRRRRR..GGG', '..RRWWRRRR..G.', '.KKWKWRRRR....', 'KKKWWWRRRR....', 'KK.WWRRRRRR...', 'K..RRRRYYRR...', '...RRRRYYYBB..',
      '...RRRRYGGBBB.', '....RRRGGBBBB.', '....RRRRBBBBB.', 'NNNNKKNKKNNNNN', '.GG....RRRBB..', 'GGG.....RR.BB.'] },
  { id: 'balloon-ride', lv: 6, name: { en: 'a hot-air balloon', pt: 'um balão de ar quente' }, paints: { R: '#E8383D', Y: '#FFD21F', T: '#35BFB4', V: '#8E5CE6', N: '#A35F2C', W: '#FFFFFF', '.': '#8CCBF2' },
    rows: ['.....TRYYRT.....', 'WW.VTTRYYRTTV...', 'WWVVTRRYYRRTVV..', '.VVTTRYYYYRTTVV.', '.VVTTRYYYYRTTVV.', '.VVTTRYYYYRTTVV.', '.VVTTRYYYYRTTVV.',
      '..VVTRYYYYRTVV..', '...VTRRYYRRTV...', '....VTRYYRTV....', '.....TRYYRT.WWW.', '......N..N.WWWWW', '......N..N..WWW.', '.WWW..NNNN......', 'WWWWW.NNNN......',
      '................'] },
  { id: 'rainbow', lv: 6, name: { en: 'a rainbow', pt: 'um arco-íris' }, paints: { R: '#E8383D', O: '#FF8A1F', Y: '#FFD21F', G: '#57C15A', B: '#2F7FD0', V: '#8E5CE6', W: '#FFFFFF', '.': '#A9DDF7' },
    rows: ['YY..............', 'Y...............', '................', '......RRRR......', '....RROOOORR....', '..RROOYYYYOORR..', '.RROYYYGGYYYORR.',
      '.ROYYGGBBGGYYOR.', 'ROOYGBBVVBBGYOOR', 'ROYGBBV..VBBGYOR', 'RWWWBV....VBWWWR', 'WWWWWV....VWWWWW', 'WWWWWW....WWWWWW', '.WWWW......WWWW.', '..GG...GG...GG..',
      'GGGGGGGGGGGGGGGG'] },
  { id: 'pirate-ship', lv: 6, name: { en: 'a pirate ship', pt: 'um barco de piratas' }, paints: { N: '#A35F2C', K: '#2A3350', W: '#FFFFFF', R: '#E8383D', Y: '#FFD21F', S: '#2F7FD0', T: '#5CC8EE', '.': '#BFE6FB' },
    rows: ['.......KWKWK....', '.......KKWKK....', '.......KWKWK....', '.......K........', '..WWWWWWWWWWW...', '..RRRRRRRRRRR...', '..WWWWWWWWWWW...',
      '..RRRRRRRRRRR...', '...WWWWWWWWW....', '.......K........', 'NN.....K.....NNN', 'NNN....K....NNNN', 'NNNNNNNNNNNNNNN.', '.NNYNNYNNYNNYNN.', 'STNNNNNNNNNNNTSS',
      'SSTTSSTTSSTTSSTT'] },
  { id: 'mermaid', lv: 6, name: { en: 'a mermaid', pt: 'uma sereia' }, paints: { R: '#D9482B', S: '#FCD3B4', K: '#2A3350', P: '#FF7FB6', V: '#8E5CE6', T: '#1FA89C', L: '#C9F2A8', Y: '#FFD21F', '.': '#8CCBF2' },
    rows: ['.....RRRRR......', '....RRRRRRR.....', '...RYRRRRRRR....', '...RRSSSSSRR....', '...RSKSSSKSR....', '...RSKSSSKSR....', '...RPSSPSSPR....',
      '..RRRSSSSSRRR...', '..RRR.SSS.RRR...', '..RRSVVSVVSRR...', '..RRSSSSSSSRR...', '..RR.TLTLT.RR...', '.....TTLTLTT..T.', '......TLTLTTT.TT', '.......TTLTLTTTT',
      'Y........TTTT..T'] },
  { id: 'dragon', lv: 6, name: { en: 'a dragon', pt: 'um dragão' }, paints: { G: '#4DB85A', V: '#8E5CE6', O: '#FF8A1F', C: '#FFE08A', K: '#2A3350', R: '#EF3E5C', '.': '#CFE0FA' },
    rows: ['.....O.O........', '....GGGGG.......', '...GGKGGGO...V..', '.GGGGKGGG...VV..', 'GGGGGGGGGO.VVV..', 'GKGGGGGGG.VVVVV.', 'RRRGGGGGGOVVVVV.',
      '.GGG.GGGGVVVVVVV', '....CCGGGVVV.V.V', '...GCCGGGGV....V', '..GGCCCGGGGO....', '.....CCGGGGG..G.', '....CCCGGGGGO.GO', '....CCGGGGGGG.GG', '...GGGG.GGGGGGG.',
      '..GGGGG.GGGGG...'] },
];
// Each picture's colors, and each square's paint as an index into them.
const WHITE = [255, 255, 255], CLOUD = [96, 122, 170], INK = '#1E2944';
const blend = (a, b, f) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join()})`;
PICTURES.forEach((p) => {
  const keys = Object.keys(p.paints);
  p.size = p.rows.length;
  p.colors = keys.map((k) => p.paints[k]);
  p.sq = [...p.rows.join('')].map((k) => keys.indexOf(k));
  p.total = p.colors.map((c, t) => p.sq.filter((v) => v === t).length);
  const rgb = p.colors.map(hexRgb), pale = rgb.map((c) => lum(c) > 0.72);
  p.on = rgb.map((c) => (lum(c) > 0.227 ? INK : '#FFFFFF'));
  p.tint = rgb.map((c, t) => (pale[t] ? blend(WHITE, CLOUD, 0.08) : blend(WHITE, c, 0.24)));   // an empty square on the easiest level
  p.lit = rgb.map((c, t) => (pale[t] ? blend(WHITE, CLOUD, 0.24) : blend(WHITE, c, 0.4)));     // one that takes the chosen paint
  p.says = { en: `It's ${p.name.en}!`, pt: `É ${p.name.pt}!` };
});
// The second shelf: pictures to finish by their other side, and blank sheets. sq is what each square should be (-1: hers
// to say), given the ones painted already: the left half and the middle, or the right half on every other picture.
const twin = (k, n) => k - (k % n) + n - 1 - (k % n);
const HALVES = PICTURES.filter((p) => p.sq.every((t, k) => t === p.sq[twin(k, p.size)])).map((p, i) => {
  const given = p.sq.map((t, k) => (i % 2 ? k % p.size >= (p.size - 1) / 2 : k % p.size <= (p.size - 1) / 2));
  return { ...p, id: p.id + '-half', of: p.id, kind: 'half', given, total: p.colors.map((c, t) => p.sq.filter((v, k) => v === t && !given[k]).length),
    says: { en: 'Both sides are the same!', pt: 'Os dois lados estão iguais!' } };
});
const OWN_PAINTS = ['#E8383D', '#FF8A1F', '#FFD21F', '#8BD346', '#1FA35B', '#5BC4F1', '#2F6FD6', '#8E5CE6', '#FF7FB6', '#A35F2C', '#2B2630', '#FFFFFF'];
const SHEETS = [[4, 8], [5, 12], [6, 16]].flatMap(([lv, size]) => [1, 2, 3, 4].map((i) => ({
  id: `own-${lv}-${i}`, lv, size, kind: 'own', colors: OWN_PAINTS, on: OWN_PAINTS.map((c) => (lum(hexRgb(c)) > 0.227 ? INK : '#FFFFFF')),
  sq: Array(size * size).fill(-1), given: Array(size * size).fill(false), total: OWN_PAINTS.map(() => 0), name: { en: `Your sheet ${i}`, pt: `A tua folha ${i}` },
})));
const ALL = [...PICTURES, ...HALVES, ...SHEETS];
const byId = (id) => ALL.find((p) => p.id === id);
const ofLevel = (n) => (G.plain ? [...HALVES, ...SHEETS] : PICTURES).filter((p) => p.lv === n);

const WORDS = {
  pick: { en: 'What is hiding in the squares?', pt: 'O que se esconde nos quadradinhos?' },
  go: { en: 'Pick a paint, and fill in its squares!', pt: 'Escolhe uma tinta e pinta os quadradinhos dela!' },
  half: { en: 'Paint the other side, to make both sides the same!', pt: 'Pinta o outro lado, para os dois ficarem iguais!' },
  look: { en: 'Almost! Look for the squares that are different!', pt: 'Quase! Procura os quadradinhos que estão diferentes!' },
  own: { en: 'Draw anything you like, square by square!', pt: 'Desenha o que quiseres, quadradinho a quadradinho!' },
  plain: { en: 'Without numbers', pt: 'Sem números' },
  mirror: { en: 'Mirror', pt: 'Espelho' },
  halfOf: { en: 'Half of {n}', pt: 'Metade de {n}' },
  sheet: { en: 'Squares to color. Arrow keys pick a square, Enter colors it.', pt: 'Quadradinhos para pintar. As setas escolhem um, Enter pinta-o.' },
};

/* ---------- what's kept: the level, the squares painted in each picture ('0110…', or with no numbers a letter for each
   one's paint, '-ab…'), and the pictures she has finished ---------- */
const levelNow = () => lvOf(store.get('level', 4));
function squaresOf(p) {
  const v = store.get('p:' + p.id, ''), ok = typeof v === 'string' && v.length === p.sq.length && /^[01]+$/.test(v);
  return Uint8Array.from(p.sq, (t, k) => (ok && v[k] === '1' ? 1 : 0));
}
// With no numbers: the paint on each square, -1 for none; the ones given have theirs.
function paintsOf(p) {
  const v = store.get('p:' + p.id, ''), ok = typeof v === 'string' && v.length === p.sq.length;
  return p.sq.map((t, k) => { const c = ok ? v.charCodeAt(k) - 97 : -1; return p.given[k] ? t : c >= 0 && c < p.colors.length ? c : -1; });
}
const same = (p, cols) => p.kind === 'half' && p.sq.every((t, k) => cols[k] === t);
function finished() {
  if (!G.fin) {
    const v = store.get('done', []), list = Array.isArray(v) ? v : [];
    G.fin = new Set(ALL.filter((p) => p.kind !== 'own' && (list.includes(p.id) || (p.kind ? same(p, paintsOf(p)) : squaresOf(p).every((x) => x)))).map((p) => p.id));
  }
  return G.fin;
}
const saveSquares = () => store.set('p:' + G.p.id, G.col ? G.col.map((t) => (t < 0 ? '-' : String.fromCharCode(97 + t))).join('') : G.on.join(''));

/* ---------- the shelf: a secret on every tile until it's done ---------- */
// A picture as SVG, a rectangle for each run of squares of one paint.
function pictureArt(p) {
  let out = '';
  p.rows.forEach((row, y) => { for (const m of row.matchAll(/(.)\1*/g)) out += `<rect x="${m.index}" y="${y}" width="${m[0].length + 0.02}" height="1.02" fill="${p.paints[m[1]]}"/>`; });
  return `<svg viewBox="0 0 ${p.size} ${p.size}" aria-hidden="true">${out}</svg>`;
}
const ASK = ['#EF3E5C', '#2F9BD6', '#2FAE76', '#8E5CE6'], ICONS = ['#EF3E5C', '#4BA6E6', '#57C15A'];   // the "?"s, and the levels' little squares
const gridD = (n) => Array.from({ length: n - 1 }, (_, k) => `M${k + 1} 0V${n}M0 ${k + 1}H${n}`).join('');
const PENCIL = `<g transform="rotate(40 50 50)" stroke="#2A3350" stroke-width="3.4" stroke-linejoin="round"><path d="M42 26h16v38l-8 14-8-14z" fill="#FFCB3A"/><path d="M42 64h16l-8 14z" fill="#FFE3C2"/><path d="M42 18h16v10H42z" fill="#FF7FB6"/></g>`;
// One with no numbers: the squares as they are now, and the mirror down the middle, or a pencil on a sheet still blank.
function plainArt(p) {
  const n = p.size, cols = finished().has(p.id) ? p.sq : paintsOf(p);
  let out = '';
  cols.forEach((t, k) => { if (t >= 0) out += `<rect x="${k % n}" y="${Math.floor(k / n)}" width="1.02" height="1.02" fill="${p.colors[t]}"/>`; });
  return `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true"><rect width="${n}" height="${n}" fill="#F4F7FC"/><path d="${gridD(n)}" stroke="#C6D0E2" stroke-width="${n / 260}"/>${out}` +
    (p.kind === 'half' ? (finished().has(p.id) ? '' : `<path d="M${n / 2} 0V${n}" stroke="#fff" stroke-width="${n / 28}"/><path d="M${n / 2} 0V${n}" stroke="#2F6FD6" stroke-width="${n / 50}" stroke-dasharray="${n / 18} ${n / 26}"/>`)
      : out ? '' : `<g transform="scale(${n / 100})">${PENCIL}</g>`) + '</svg>';
}
function secretArt(p, i) {
  const n = p.size, d = gridD(n);
  return `<svg viewBox="0 0 ${n} ${n}" aria-hidden="true"><rect width="${n}" height="${n}" fill="#F4F7FC"/><path d="${d}" stroke="#C6D0E2" stroke-width="${n / 260}"/>
    <g transform="scale(${n / 100})"><path d="M35 39c0-9 6-15 15-15s15 6 15 14c0 11-15 11-15 24" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/><circle cx="50" cy="77" r="10" fill="#fff"/>
    <path d="M35 39c0-9 6-15 15-15s15 6 15 14c0 11-15 11-15 24" fill="none" stroke="${ASK[i % ASK.length]}" stroke-width="10" stroke-linecap="round"/><circle cx="50" cy="77" r="6" fill="${ASK[i % ASK.length]}"/></g></svg>`;
}
function showShelf() {
  leavePicture();
  G.p = null;
  G.view = 'shelf';
  G.lv = levelNow();
  G.done.hide();
  G.board.hidden = G.pots.hidden = true;
  G.shelf.hidden = false;
  renderShelf();
  renderBar();
  tell();
  layout();
  if (!G.saidPick) { G.saidPick = true; say(WORDS.pick); }
  armHint();
}
function renderShelf() {
  G.shelf.textContent = '';
  ofLevel(G.lv.n).forEach((p, i) => {
    const b = document.createElement('button'), fin = finished().has(p.id), n = fin || p.kind ? 0 : squaresOf(p).reduce((a, v) => a + v, 0);
    b.type = 'button';
    b.className = 'px-tile';
    b.dataset.pic = p.id;
    b.dataset.fin = fin ? '1' : '0';
    b.innerHTML = (p.kind ? plainArt(p) : fin ? pictureArt(p) : secretArt(p, i)) + (fin ? `<span class="px-star">${STAR}</span>` : '') +
      (n ? `<span class="px-meter"><i style="width:${Math.max(6, Math.round((n / p.sq.length) * 100))}%"></i></span>` : '');
    b.addEventListener('click', () => { sfx.hello((i * 2) % 10); go('pixel-pictures/' + p.id); });
    G.shelf.append(b);
  });
  words();
}

/* ---------- a picture ---------- */
function openPicture(p) {
  if (G.p !== p) { leavePicture(); G.done.hide(); }
  G.p = p;
  G.view = 'picture';
  G.lv = lvOf(p.lv);
  if (levelNow() !== G.lv) store.set('level', G.lv.n);
  G.shelf.hidden = true;
  G.board.hidden = false;
  G.plain = !!p.kind;
  store.set('plain', G.plain);
  G.board.classList.toggle('px-tint', !!G.lv.tint && !p.kind);
  G.board.classList.toggle('px-plain', !!p.kind);
  G.pots.classList.toggle('px-plain', !!p.kind);
  G.col = p.kind ? paintsOf(p) : null;
  G.on = p.kind ? G.col.map((t) => (t < 0 ? 0 : 1)) : squaresOf(p);
  showMirror();
  G.board.textContent = '';
  G.sq = p.sq.map((t, k) => {
    const s = document.createElement('i');
    s.className = 'px-sq';
    s.dataset.k = k;
    s.dataset.t = t;
    if (p.kind) s.classList.toggle('given', p.given[k]);
    else {
      s.textContent = t + 1;
      s.style.setProperty('--c', p.colors[t]);
      s.style.setProperty('--t', p.tint[t]);
      s.style.setProperty('--l', p.lit[t]);
    }
    G.board.append(s);
    return s;
  });
  G.pots.textContent = '';
  G.pot = p.colors.map((c, t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pot';
    b.setAttribute('role', 'radio');
    b.dataset.t = t;
    b.hidden = p.kind === 'half' && !p.total[t];   // only on the side already painted
    b.style.setProperty('--c', c);
    b.style.setProperty('--on', p.on[t]);
    b.innerHTML = `<span class="pot-in"><span class="pot-num">${p.kind ? '' : t + 1}</span>${ICON.check}</span>`;
    b.addEventListener('click', () => { if (performance.now() - G.potAt > 700) choose(t); });   // a keyboard: a finger's tap has chosen it already
    b.addEventListener('animationend', () => b.classList.remove('nudge'));
    G.pots.append(b);
    return b;
  });
  fresh();
  G.size = '';
  if (G.won) {
    // finished before, or left between the win and the celebration: as it was, and any sticker still owed pops up
    G.pots.hidden = true;
    G.done.show(p.says, false);
  } else if (!G.said[p.kind || 'go']) { G.said[p.kind || 'go'] = true; later(() => say(WORDS[p.kind || 'go']), 400); }
  renderBar();
  layout();
  if (!G.won) armHint(store.get(p.kind === 'half' ? 'taughtHalf' : 'taught', false) === true ? 12000 : p.kind ? 4200 : 1800);
}
// The counts, the chosen pot and every square, from G.on.
function fresh() {
  const p = G.p;
  if (G.col) { G.col.forEach((t, k) => colored(k, t)); countPlain(); } else {
    G.left = p.total.slice();
    p.sq.forEach((t, k) => { if (G.on[k]) G.left[t]--; G.sq[k].classList.toggle('on', !!G.on[k]); });
  }
  G.won = p.kind !== 'own' && G.left.every((n) => n === 0);
  G.sel = Math.max(0, G.left.findIndex((n) => n > 0));
  G.pots.hidden = G.won;
  G.cursor = -1;
  G.winks = 0;
  G.board.classList.toggle('won', G.won);
  light();
  paintPots();
}
function leavePicture() {
  letGoAll();
  disarm();
  stopTimers();
  if (G.sq) G.sq.forEach((s) => s.getAnimations().forEach((a) => a.cancel()));
}
// The squares waiting for the chosen paint are lit.
function light() {
  if (G.col) return;   // with no numbers, that's for her to see
  G.p.sq.forEach((t, k) => G.sq[k].classList.toggle('lit', !G.won && t === G.sel && !G.on[k]));
}
function paintPots() {
  G.pot.forEach((b, t) => {
    const done = G.left[t] === 0 && !G.col;   // with no numbers, a paint is never used up
    b.classList.toggle('is-done', done);
    b.disabled = done;
    b.setAttribute('aria-checked', String(!G.won && t === G.sel));
    b.setAttribute('aria-label', tr(UI.potN, { n: t + 1, state: G.p.kind === 'own' ? '' : done ? tr(UI.allDone) : tr(UI.nLeft, { n: G.left[t] }) }));
    b.style.setProperty('--p', G.col ? 1 : 1 - G.left[t] / G.p.total[t]);
  });
  tell();
}
// How things stand, for the tests.
function tell() {
  const d = G.el.stage.dataset;
  d.view = G.view;
  d.level = G.lv.n;
  d.shelf = G.plain ? 'plain' : 'numbers';
  for (const k of ['pic', 'sel', 'left', 'won']) delete d[k];
  if (G.view === 'picture') Object.assign(d, { pic: G.p.id, sel: G.sel, left: G.left.join(), won: G.won ? '1' : '' });
}

/* ---------- the pots ---------- */
function choose(t) {
  if (G.won || (!G.left[t] && !G.col)) return;
  disarm();
  armHint();
  sfx.pick(t);
  if (t === G.sel) { wink(); return; }
  G.sel = t;
  G.cursor = -1;
  light();
  paintPots();
}
const waiting = (t = G.sel) => G.p.sq.map((v, k) => (v === t && (G.col ? G.col[k] !== t : !G.on[k]) ? k : -1)).filter((k) => k >= 0);
// The chosen pot tapped again: one of its squares winks, another each time.
function wink() {
  const list = waiting();
  if (list.length) winkAt(list[(G.winks++ * 5) % list.length]);
}
function winkAt(k) {
  const s = G.sq[k];
  G.el.stage.dataset.wink = k;
  if (G.winking) G.winking.classList.remove('wink');
  clearTimeout(G.winkT);
  G.winking = s;
  s.classList.add('wink');
  G.winkT = later(() => s.classList.remove('wink'), 1500);
  if (!REDUCED) s.animate([{ scale: 1 }, { scale: 1.4 }, { scale: 1 }, { scale: 1.4 }, { scale: 1 }], { duration: 1100, easing: 'ease-in-out' });
}

/* ---------- painting ---------- */
// Paint square k, if it's waiting for paint t. Says whether it did.
function paint(k, t) {
  if (G.col) return paintPlain(k, t);
  if (G.won || k < 0 || G.on[k] || G.p.sq[k] !== t) return false;
  const s = G.sq[k];
  G.on[k] = 1;
  G.left[t]--;
  s.classList.add('on');
  s.classList.remove('lit', 'wink');
  if (!REDUCED) s.animate([{ scale: 0.55 }, { scale: 1.14, offset: 0.6 }, { scale: 1 }], { duration: 230, easing: 'ease-out' });
  return true;
}
// After a tap or a move painted some squares of paint t: kept, counted, heard, and the pot ticked or the picture won.
function painted(t, n = 0) {
  saveSquares();
  G.cursor = -1;
  const now = performance.now();
  if (now - G.lastPop > 65) { G.lastPop = now; sfx.pxDab(n); }
  if (G.col) { paintedPlain(); return; }
  if (G.left[t] === 0) {
    const next = G.left.map((v, i) => (i + t) % G.left.length).find((i) => G.left[i] > 0);
    sparkle(...mid(G.pot[t]));
    if (next === undefined) { win(); return; }
    later(sfx.chime, 150);
    if (t === G.sel) { G.sel = next; light(); }
  }
  paintPots();
  armHint();
}
/* with no numbers: any square takes any paint, and can be painted over */
// The square's color, as G.col has it; -1 is none.
function colored(k, t) {
  G.col[k] = t;
  G.on[k] = t < 0 ? 0 : 1;
  G.sq[k].classList.toggle('on', t >= 0);
  if (t >= 0) G.sq[k].style.setProperty('--c', G.p.colors[t]);
}
function countPlain() { G.left = G.p.colors.map((c, t) => (G.p.kind === 'own' ? 0 : waiting(t).length)); }
function paintPlain(k, t) {
  if (G.won || k < 0 || G.p.given[k] || G.col[k] === t) return false;
  for (const q of G.p.kind === 'own' && G.mirror ? new Set([k, twin(k, G.p.size)]) : [k]) {
    colored(q, t);
    G.sq[q].classList.remove('wink');
    if (!REDUCED) G.sq[q].animate([{ scale: t < 0 ? 1 : 0.55 }, { scale: t < 0 ? 0.7 : 1.14, offset: 0.6 }, { scale: 1 }], { duration: 230, easing: 'ease-out' });
  }
  return true;
}
function paintedPlain() {
  countPlain();
  if (G.p.kind === 'half') {
    clearTimeout(G.lookT);
    if (G.left.every((n) => n === 0)) { win(); return; }
    // every square painted, and some not the same: after a moment, one of them winks
    if (G.on.every((v) => v)) G.lookT = later(() => { say(WORDS.look); winkAt(G.p.sq.findIndex((t, k) => G.col[k] !== t)); }, 1800);
  }
  paintPots();
  armHint();
}
function squareAt(x, y) {
  const c = Math.floor(x / G.cell), r = Math.floor(y / G.cell), n = G.p.size;
  return c < 0 || r < 0 || c >= n || r >= n ? -1 : r * n + c;
}
// A tap: the square under it, or one waiting for the chosen paint that it just missed; else a soft "not here", and the
// pot that square wants wiggles.
function tapAt(x, y) {
  if (G.col) {
    const q = squareAt(x, y);
    if (q < 0) return;
    if (G.p.given[q]) { sfx.tap(); if (!REDUCED) G.sq[twin(q, G.p.size)].animate([{ scale: 1 }, { scale: 1.25 }, { scale: 1 }], { duration: 380, easing: 'ease-in-out' }); return; }   // its place on the other side answers
    if (paint(q, G.col[q] === G.sel ? -1 : G.sel)) painted(G.sel, q);   // the same paint again takes it off
    return;
  }
  let k = squareAt(x, y), best = Math.min(12, G.cell * 0.22);
  if (k < 0 || G.on[k] || G.p.sq[k] !== G.sel) {
    let near = -1;
    for (const q of waiting()) {
      const x0 = (q % G.p.size) * G.cell, y0 = Math.floor(q / G.p.size) * G.cell;
      const d = Math.hypot(Math.max(x0 - x, 0, x - x0 - G.cell), Math.max(y0 - y, 0, y - y0 - G.cell));
      if (d < best) { best = d; near = q; }
    }
    if (near >= 0) k = near;
  }
  if (paint(k, G.sel)) { painted(G.sel, G.on.reduce((a, v) => a + v, 0)); return; }
  if (k < 0 || G.on[k]) return;
  G.el.stage.dataset.wrong = (+G.el.stage.dataset.wrong || 0) + 1;
  sfx.oops();
  const pot = G.pot[G.p.sq[k]], s = G.sq[k];
  pot.classList.remove('nudge');
  void pot.offsetWidth;
  pot.classList.add('nudge');
  if (!REDUCED) s.animate([{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '7deg' }, { rotate: '0deg' }], { duration: 360, easing: 'ease-in-out' });
  armHint();
}

/* ---------- fingers. One paints at a time: a finger that slides paints every square on its way, from where it landed.
   One that lifts about where it landed was tapping, a square or a pot. A hand lying on the sheet does neither: it keeps
   still, stays long, or is broad; and if it slid as it landed, it gives way to the finger as soon as it rests. (The pots
   are tapped here too, not by their clicks: with a hand on the screen, a second finger's tap may not make one.) ---------- */
const SLOP = 9;          // how far a finger slides before it's painting, in px
const SLIDE = 24;        // one that slid less than this and painted nothing was tapping
const RESTED = 500;      // ms: one that kept still this long has to slide further, as a hand shifts while it rests
const PALM = 80;         // a touch this broad is a hand, in px
const broad = (e) => Math.max(e.width || 0, e.height || 0) > PALM;
const onBoard = (e) => { const r = G.board.getBoundingClientRect(); return [e.clientX - r.left - G.pad, e.clientY - r.top - G.pad]; };
function onDown(e) {
  if (G.view !== 'picture' || G.won || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (e.isPrimary) letGoAll();   // the first finger of a new touch: any other's lift got lost
  e.preventDefault();
  disarm();
  stopHint();
  try { G.el.stage.setPointerCapture(e.pointerId); } catch (err) { /* it works without */ }
  const [x, y] = onBoard(e), pot = e.target.closest('.pot');
  G.touch.forEach((q) => { q.alone = false; });
  G.touch.set(e.pointerId, { x, y, sx: x, sy: y, t0: performance.now(), moved: 0, alone: !G.touch.size, palm: false, far: false, pot: pot ? +pot.dataset.t : -1 });
}
function onMove(e) {
  const q = G.touch.get(e.pointerId);
  if (!q) return;
  const [x, y] = onBoard(e), now = performance.now(), id = e.pointerId;
  if (Math.hypot(x - q.sx, y - q.sy) > SLIDE) q.far = true;
  if (G.draw !== id) {
    if (broad(e)) q.palm = true;
    if (q.palm) return;
    if (q.pot >= 0) {   // slid off a pot, as if carrying its paint: it paints from here
      if (!q.far) return;
      if (q.pot !== G.sel) choose(q.pot);
      q.pot = -1;
      q.sx = x;
      q.sy = y;
    }
    const other = G.draw === null ? null : G.touch.get(G.draw);
    if (other && now - other.moved < 200) { q.sx = q.x = x; q.sy = q.y = y; return; }   // another finger is painting
    if (Math.hypot(x - q.sx, y - q.sy) < (now - q.t0 > RESTED ? SLOP * 4 : SLOP)) return;
    G.draw = id;
    G.stroke = { t: G.sel, n: 0 };   // it keeps its paint, even when that runs out and the next pot is chosen
    q.x = q.sx;
    q.y = q.sy;
  }
  q.moved = now;
  const S = G.stroke, d = Math.hypot(x - q.x, y - q.y), steps = Math.max(1, Math.ceil(d / (G.cell * 0.3)));
  let n = 0;
  for (let i = 0; i <= steps; i++) if (paint(squareAt(q.x + ((x - q.x) * i) / steps, q.y + ((y - q.y) * i) / steps), S.t)) n++;
  q.x = x;
  q.y = y;
  if (n) { S.n += n; painted(S.t, S.n); }
}
function onUp(e) {
  const q = G.touch.get(e.pointerId);
  if (!q) return;
  if (e.type === 'pointerup' && G.draw === e.pointerId) onMove(e);   // where it lifted: the last move may not have come
  if (!G.touch.delete(e.pointerId)) return;   // that last bit won the picture
  armHint();
  let drew = false;
  if (G.draw === e.pointerId) { G.draw = null; drew = G.stroke.n > 0; }
  if (e.type !== 'pointerup' || drew || q.far || q.palm || broad(e)) return;
  // the parts of a hand that land together aren't taps, so with others down it has to have landed apart from them
  const held = performance.now() - q.t0;
  if (q.alone ? held > 1500 : held > 600 || [...G.touch.values()].some((o) => Math.abs(o.t0 - q.t0) < 60)) return;
  if (q.pot >= 0) { G.potAt = performance.now(); choose(q.pot); } else tapAt(q.sx, q.sy);
}
function letGoAll() { G.touch.clear(); G.draw = null; G.stroke = null; }
// The arrow keys step through the squares waiting for the chosen paint, and Enter paints one.
function onKey(e) {
  if (G.view !== 'picture' || G.won) return;
  const list = G.col ? [...G.p.sq.keys()].filter((k) => !G.p.given[k]) : waiting(), at = list.indexOf(G.cursor), step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (step) {
    if (at >= 0) G.sq[G.cursor].classList.remove('wink');
    G.cursor = list[at < 0 ? 0 : (at + step + list.length) % list.length];
    G.sq[G.cursor].classList.add('wink');
  } else if (e.key === 'Enter' || e.key === ' ') { const k = at >= 0 ? G.cursor : list[0]; if (paint(k, G.sel)) painted(G.sel); if (G.col) G.cursor = k; }
  else return;
  e.preventDefault();
}

/* ---------- the end ---------- */
const STEP = 38;   // ms between one diagonal of the wave and the next
function win() {
  const p = G.p, n = p.size;
  G.won = true;
  letGoAll();
  stopHint();
  finished().add(p.id);
  store.set('done', [...finished()]);
  G.done.won();   // the sticker is hers now, even if she leaves before the panel shows
  G.board.classList.add('won');
  light();
  paintPots();
  renderBar();
  if (!REDUCED) {
    G.sq.forEach((s, k) => s.animate([{ scale: 1 }, { scale: 1.32, zIndex: 1 }, { scale: 0.94 }, { scale: 1 }], { duration: 420, delay: 250 + (Math.floor(k / n) + (k % n)) * STEP, easing: 'ease-in-out' }));
    for (let i = 0; i < 6; i++) later(() => sfx.pxWave(i), 250 + (i * (2 * n - 2) * STEP) / 5);
  }
  later(() => {
    G.pots.hidden = true;
    sfx.fanfare();
    confetti(p.colors);
    G.done.show(p.says);
    layout();
    later(() => say(p.says), 500);
  }, REDUCED ? 400 : 250 + (2 * n - 2) * STEP + 450);
}
// The next one she hasn't finished: of this level first, then of the ones after it, and round again.
function nextOne() {
  const of = G.p.kind === 'half' ? HALVES : PICTURES, i = of.indexOf(G.p), rest = [...of.slice(i + 1), ...of.slice(0, i)].filter((q) => !finished().has(q.id));
  return rest.find((q) => q.lv === G.p.lv) || rest[0] || null;
}
const nextWords = () => (G && G.p && G.p.kind !== 'own' && !nextOne() ? UI.allPictures : UI.nextPicture);
function clearPicture() {
  stopTimers();
  G.done.hide();
  G.on.fill(0);
  if (G.col) G.col = G.p.sq.map((t, k) => (G.p.given[k] ? t : -1));
  saveSquares();
  fresh();
  renderBar();
  layout();
  armHint();
}
/* starting again, from the bar or from the panel: tap twice, and not as a quick double tap */
function disarm() {
  if (!G.armed) return;
  clearTimeout(G.armT);
  G.armed.btn.classList.remove('armed');
  G.armed.lbl.textContent = tr(G.armed.words);
  G.armed = null;
}
function clearInTwo(btn, lbl, was) {
  if (G.view !== 'picture') return;
  if (G.armed && G.armed.btn === btn) {
    if (performance.now() - G.armed.at < 500) return;
    disarm();
    sfx.clear();
    clearPicture();
    return;
  }
  if (!G.on.some((v, k) => v && !(G.col && G.p.given[k]))) return;
  disarm();
  G.armed = { btn, lbl, words: was, at: performance.now() };
  btn.classList.add('armed');
  lbl.textContent = t('tapAgainClear');
  G.armT = setTimeout(disarm, 3000);
}

/* ---------- timers, and showing her how ---------- */
function later(f, ms) { const id = setTimeout(() => { G.timers.delete(id); f(); }, ms); G.timers.add(id); return id; }
function stopTimers() { G.timers.forEach((id) => clearTimeout(id)); G.timers.clear(); stopHint(); }
function stopHint() { clearTimeout(G.hint); G.hint = 0; hideHand(); }
// After a quiet spell, once: on the shelf, a hand taps the first secret; on a picture, it slides along the chosen paint's
// longest row of squares.
function armHint(ms = 12000) {
  clearTimeout(G.hint);
  G.hint = setTimeout(() => {
    if (!G.shown || G.touch.size || G.won) return;
    if (G.view === 'shelf') {
      const b = G.shelf.querySelector('.px-tile[data-fin="0"]');
      if (b && !finished().size && !G.hintedShelf) { G.hintedShelf = true; showHand({ tap: b }); }
      return;
    }
    if (G.p.kind === 'own') return;
    if (G.col) { showHalf(); return; }
    const n = G.p.size, list = new Set(waiting());
    let run = [];
    list.forEach((k) => {
      const r = [k];
      while ((r[r.length - 1] + 1) % n && list.has(r[r.length - 1] + 1)) r.push(r[r.length - 1] + 1);
      if (r.length > run.length) run = r;
    });
    if (!run.length) return;
    store.set('taught', true);
    const a = G.sq[run[0]], b = G.sq[run[run.length - 1]];
    showHand(run.length > 1 ? { drag: [a, b], size: 64 } : { tap: a, size: 64 });
    armLater();
  }, ms);
}
// A square still to match: the same one on the painted side winks, and the hand taps its paint, or its place.
function showHalf() {
  const k = [...G.p.sq.keys()].filter((q) => G.col[q] !== G.p.sq[q]).sort((a, b) => (G.p.sq[b] === G.sel) - (G.p.sq[a] === G.sel))[0];
  if (k === undefined) return;
  store.set('taughtHalf', true);
  winkAt(twin(k, G.p.size));
  showHand({ tap: G.p.sq[k] === G.sel ? G.sq[k] : G.pot[G.p.sq[k]], size: 64 });
  armLater();
}
// the first time, the hand comes early: it comes once more after a quiet spell, and no more
function armLater() { if (!G.again) { G.again = true; armHint(); } }

/* ---------- the bar: the levels on the shelf; on a picture, starting over, and the way back leads to the shelf ---------- */
function renderBar() {
  const pic = G.view === 'picture', a = G.back, lbl = a.querySelector('.lbl');
  G.sizes.hidden = G.plainBtn.hidden = pic;
  G.plainBtn.setAttribute('aria-pressed', String(!!G.plain));
  G.mirrorBtn.hidden = !pic || G.p.kind !== 'own';
  G.clear.hidden = !pic || G.won;
  if (!pic) {
    rankedSizes(G.sizes, LEVELS, G.lv.n, (x) => gridIcon(x.n - 1, x.n - 1, (r, c) => ICONS[(r + c) % 3]), (x) => tr(x.label), (n) => {
      store.set('level', n);
      showShelf();
    });
  }
  if (pic) {
    a.setAttribute('href', '#pixel-pictures');
    delete a.dataset.tAria;
    delete lbl.dataset.t;
    a.setAttribute('aria-label', t('allPictures'));
    lbl.textContent = t('pictures');
  } else {
    a.setAttribute('href', '#');
    a.dataset.tAria = 'allGames';
    lbl.dataset.t = 'games';
    a.setAttribute('aria-label', t('allGames'));
    lbl.textContent = t('games');
  }
  if (!G.armed) G.clear.querySelector('.lbl').textContent = t('startOver');
  G.clear.setAttribute('aria-label', t('startOver'));
  G.nextLbl.textContent = tr(nextWords());
}
// The mirror on a blank sheet, on or off, and the line down the middle of anything that has two sides.
function showMirror() {
  G.mirror = store.get('mirror', false) === true;
  G.mirrorBtn.setAttribute('aria-pressed', String(G.mirror));
  G.board.classList.toggle('px-two', G.p.kind === 'half' || (G.p.kind === 'own' && G.mirror));
}
function words() {
  [[G.plainBtn, WORDS.plain], [G.mirrorBtn, WORDS.mirror]].forEach(([b, w]) => { b.setAttribute('aria-label', tr(w)); b.title = tr(w); });
  G.board.setAttribute('aria-label', tr(WORDS.sheet));
  G.pots.setAttribute('aria-label', t('paintPots'));
  G.shelf.querySelectorAll('.px-tile').forEach((b, i) => { const p = byId(b.dataset.pic), name = tr(p.name); b.setAttribute('aria-label', p.kind === 'half' ? tr(WORDS.halfOf, { n: name }) : p.kind || b.dataset.fin === '1' ? name : `${t('mystery')} ${i + 1}`); });
}

/* ---------- laying out: the squares as big as fit, the pots under them, or beside them when the iPad is on its side ---------- */
function layout() {
  if (!G || !G.shown) return;
  const st = G.el.stage, W = st.clientWidth, H = st.clientHeight;
  if (W < 100 || H < 100) return;
  if (G.view === 'shelf') {
    // as few to a row as make them biggest, all of them in sight
    const gap = 18, n = G.shelf.children.length;
    let tile = 0, cols = 1;
    for (let c = 2; c <= n; c++) { const rows = Math.ceil(n / c), t = Math.floor(Math.min((W - 28 - gap * (c - 1)) / c, (H - 32 - gap * (rows - 1)) / rows, 260)); if (t > tile) { tile = t; cols = c; } }
    G.shelf.style.setProperty('--px-tile', tile + 'px');
    G.shelf.style.setProperty('--px-cols', cols);
    return;
  }
  const size = `${W} ${H} ${G.pots.hidden}`;
  if (G.size === size) return;
  G.size = size;
  letGoAll();   // where a finger is means another square now
  const p = G.p, all = G.pot.filter((b) => !b.hidden).length, lines = all > 9 ? 2 : 1, m = Math.ceil(all / lines), side = W > H * 1.05, gap = 12;
  const pot = Math.max(40, Math.min(72, Math.floor(((side ? H : W) - 28 - gap * (m - 1)) / m))), row = m * pot + (m - 1) * gap;
  const room = G.pots.hidden ? 0 : lines * (pot + gap) + 18;
  G.pad = 10;
  G.cell = Math.max(12, Math.floor((Math.min(side ? W - 16 - room : W - 8, side ? H - 12 : H - 12 - room) - 2 * G.pad) / p.size));
  const S = G.cell * p.size + 2 * G.pad, x = Math.round((W - S - (side ? room : 0)) / 2), y = Math.round((H - S - (side ? 0 : room)) / 2);
  G.board.style.translate = `${x}px ${y}px`;
  G.board.style.setProperty('--px-s', G.cell + 'px');
  G.board.style.setProperty('--px-n', p.size);
  Object.assign(G.pots.style, { [side ? 'height' : 'width']: row + 2 + 'px', [side ? 'width' : 'height']: 'auto', gridAutoFlow: side ? 'column' : 'row', [side ? 'gridTemplateRows' : 'gridTemplateColumns']: `repeat(${m}, ${pot}px)`, [side ? 'gridTemplateColumns' : 'gridTemplateRows']: 'none', translate: side ? `${x + S + 26}px ${Math.round((H - row) / 2)}px` : `${Math.round((W - row) / 2)}px ${y + S + 22}px` });
  G.pots.style.setProperty('--pot', pot + 'px');
  st.dataset.cell = G.cell;
}

/* ---------- the tile: a heart of squares, half of it painted ---------- */
const TILE = (() => {
  const rows = ['.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'], s = 15, x0 = 7.5, y0 = 16;
  let on = '', off = '';
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === '.') return;
    const done = c < 4, box = `<rect x="${x0 + c * s}" y="${y0 + r * s}" width="${s}" height="${s}" rx="2.5" fill="${ch === 'W' ? '#fff' : done ? '#EF3E5C' : '#fff'}"/>`;
    if (done) on += box; else off += box;
  }));
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="#2A3350" stroke-width="2.4" stroke-linejoin="round">${off}${on}</g>
    <g transform="rotate(-38 88 88)" ${INKLINE}><rect x="83" y="86" width="10" height="34" rx="5" fill="#C98B4E"/><rect x="81" y="76" width="14" height="11" rx="2.5" fill="#DCE4F2"/>
      <path d="M81 76h14c0-8-3-14-7-19-4 5-7 11-7 19z" fill="#EF3E5C"/></g></svg>`;
})();

// A butterfly of squares, one side painted and the other not; and a mirror's line with a square on each side.
const HALF_ICON = (() => {
  const rows = ['R...', 'RR.K', 'RYRK', '.RRK', 'RYRK', 'RR.K'], ink = { R: '#EF3E5C', Y: '#FFD21F', K: '#2A3350' };
  let out = '';
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') out += `<rect x="${4 + x * 4}" y="${8 + y * 4}" width="4" height="4" fill="${ink[ch]}"/><rect x="${32 - x * 4}" y="${8 + y * 4}" width="4" height="4" fill="#fff" stroke="#8A97AD" stroke-width=".8"/>`; }));
  return `<svg viewBox="0 0 40 40" aria-hidden="true">${out}<path d="M20 3V37" stroke="currentColor" stroke-width="2.4" stroke-dasharray="4 3"/></svg>`;
})();
const MIRROR_ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3V37" stroke="currentColor" stroke-width="2.6" stroke-dasharray="4 3"/><g fill="#5BC4F1" stroke="#2A3350" stroke-width="1.6"><rect x="4" y="9" width="11" height="11" rx="2"/><rect x="25" y="9" width="11" height="11" rx="2"/><g fill="#FFD21F"><rect x="4" y="21" width="11" height="11" rx="2"/><rect x="25" y="21" width="11" height="11" rx="2"/></g></g></svg>`;

const P = '#game-pixel-pictures';
addGame({
  id: 'pixel-pictures',
  name: { en: 'Pixel Pictures', pt: 'Quadradinhos' },
  tile: { color: '#D8F0FF', art: TILE },
  css: `
    ${P} .px-shelf { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--px-cols, 4), var(--px-tile, 160px)); gap: 18px; place-content: center; }
    ${P} .px-tile { position: relative; appearance: none; border: 0; padding: 8px; width: var(--px-tile, 160px); height: var(--px-tile, 160px); border-radius: 20px;
      background: var(--paper); box-shadow: var(--shadow); cursor: pointer; touch-action: manipulation; transition: scale .12s ease; }
    ${P} .px-tile:active { scale: .95; }
    ${P} .px-tile > svg { display: block; width: 100%; height: 100%; border-radius: 12px; }
    ${P} .px-star { position: absolute; right: -8px; top: -10px; width: 46px; height: 46px; color: var(--sun); filter: drop-shadow(0 2px 0 rgba(30, 41, 68, .35)); }
    ${P} .px-star svg { width: 100%; height: 100%; stroke: #2A3350; stroke-width: 1.4; }
    ${P} .px-meter { position: absolute; left: 18%; right: 18%; bottom: 8%; height: 14px; padding: 3px; border-radius: 9px; background: #fff; box-shadow: 0 0 0 2px #C6D0E2; }
    ${P} .px-meter i { display: block; height: 100%; border-radius: 6px; background: var(--sun); }
    ${P} .px-board { position: absolute; left: 0; top: 0; display: grid; grid-template-columns: repeat(var(--px-n), var(--px-s)); grid-auto-rows: var(--px-s); padding: 10px;
      border-radius: 16px; background: var(--paper); box-shadow: var(--shadow); cursor: pointer; -webkit-user-select: none; user-select: none; }
    ${P} .px-board:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
    ${P} .px-sq { position: relative; display: grid; place-items: center; pointer-events: none; font: 700 min(26px, calc(var(--px-s) * .44))/1 var(--font-body); color: #6A7489;
      background: #F4F7FC; box-shadow: inset 0 0 0 .5px rgba(30, 41, 68, .3); }
    ${P} .px-tint .px-sq { background: var(--t); color: #4F5D7C; }
    ${P} .px-sq.lit { background: var(--l); color: #1E2944; }
    ${P} .px-tint .px-sq.lit { box-shadow: inset 0 0 0 2px rgba(30, 41, 68, .4); }
    ${P} .px-board .px-sq.on { background: var(--c); color: transparent; border-radius: 14%;
      box-shadow: inset 0 0 0 .5px rgba(30, 41, 68, .22), inset 0 -3px 0 rgba(30, 41, 68, .1), inset 0 2px 0 rgba(255, 255, 255, .3); }
    ${P} .px-plain .px-sq { background: radial-gradient(circle, #AEBBD3 0 8%, transparent 10%) #E9EEF7; }   /* a dot in an empty one, or it would pass for white */
    ${P} .px-sq.wink { z-index: 2; border-radius: 14%; box-shadow: 0 0 0 4px var(--sun), 0 0 0 6px #1E2944; }
    ${P} .px-tint .px-sq.wink { box-shadow: 0 0 0 4px var(--sun), 0 0 0 6px #1E2944; }
    ${P} .px-pots { position: absolute; left: 0; top: 0; display: grid; gap: 12px; }
    ${P} .px-pots .pot[hidden] { display: none; }
    ${P} .px-two::after { content: ""; position: absolute; top: 4px; bottom: 4px; left: calc(50% - 2.5px); width: 5px; pointer-events: none; border-radius: 3px;
      background: repeating-linear-gradient(#2F6FD6 0 14px, #fff 14px 22px); box-shadow: 0 0 0 1.5px #fff; }
    ${P} .px-two.won::after { display: none; }
    ${P} :is(.px-plain-btn, .px-mirror-btn) svg { width: 38px; height: 38px; }
    ${P} :is(.px-plain-btn, .px-mirror-btn)[aria-pressed="true"] { background: var(--sun); color: var(--on-sun); }
    @media (max-width: 800px) { ${P} .game-tools .sizes { gap: 7px; } ${P} .bar { gap: 9px; } }
    ${P} .px-pots .pot { width: var(--pot); flex: none; touch-action: manipulation; }
    ${P} .px-clear .lbl { display: none; }
    ${P} .px-clear.armed .lbl { display: inline; }
    @media (max-width: 600px) { ${P} .bar-title h2 { visibility: hidden; } }
  `,
  sounds: {
    // a square painted: a little bubble and a soft note, which climbs along a stroke
    pxDab: (m, t0, n) => { bubble(m, t0, penta(n % 11) / 2, 0.07); mallet(m, t0 + 0.01, penta(n % 11), 0.12, 0.3); },
    // the wave over a finished picture
    pxWave: (m, t0, i) => { mallet(m, t0, major(i * 2), 0.1, 0.4); bell(m, t0 + 0.03, major(i * 2) * 2, 0.025, 0.5); },
  },
  build(el) {
    G = {
      el, shown: false, view: '', lv: LEVELS[0], p: null, on: null, sq: null, pot: [], left: [], sel: 0, won: false, fin: null, cell: 40, pad: 10, size: '', cursor: -1,
      touch: new Map(), draw: null, stroke: null, timers: new Set(), hint: 0, armed: null, armT: 0, lastPop: -Infinity, potAt: -Infinity, winks: 0, winking: null, winkT: 0,
    };
    G.back = el.bar.querySelector('a.has-lbl');
    el.stage.innerHTML = '<div class="px-shelf" hidden></div><div class="px-board" tabindex="0" role="group" hidden></div><div class="px-pots" role="radiogroup" hidden></div>';
    [G.shelf, G.board, G.pots] = el.stage.children;
    G.said = {};
    G.plain = store.get('plain', false) === true;
    // the shelf with no numbers, and the mirror on a blank sheet
    [G.plainBtn, G.mirrorBtn] = ['plain', 'mirror'].map((k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `btn icon px-${k}-btn`;
      b.innerHTML = k === 'plain' ? HALF_ICON : MIRROR_ICON;
      return b;
    });
    G.plainBtn.addEventListener('click', () => { sfx.tap(); G.plain = !G.plain; store.set('plain', G.plain); showShelf(); });
    G.mirrorBtn.addEventListener('click', () => { sfx.tap(); store.set('mirror', !G.mirror); showMirror(); });
    G.sizes = document.createElement('div');
    G.sizes.className = 'sizes';
    G.sizes.setAttribute('role', 'radiogroup');
    G.clear = document.createElement('button');
    G.clear.type = 'button';
    G.clear.className = 'btn px-clear';
    G.clear.hidden = true;
    G.clear.innerHTML = `${ICON.reset}<span class="lbl"></span>`;
    G.clear.addEventListener('click', () => clearInTwo(G.clear, G.clear.querySelector('.lbl'), UI.startOver));
    el.tools.append(G.sizes, G.plainBtn, G.mirrorBtn, G.clear);
    G.done = donePanel(el.tray, [
      { label: { get en() { return nextWords().en; }, get pt() { return nextWords().pt; } }, icon: 'arrow', primary: true, onClick: () => { const q = nextOne(); go(q ? 'pixel-pictures/' + q.id : 'pixel-pictures'); } },
      { label: UI.colorAgain, icon: 'reset', onClick: () => clearInTwo(again, again.querySelector('span'), UI.colorAgain) },
    ]);
    const [next, again] = G.done.el.querySelectorAll('.btn');
    G.nextLbl = next.querySelector('span');
    const st = el.stage;
    st.addEventListener('pointerdown', onDown);
    st.addEventListener('pointermove', onMove);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => st.addEventListener(type, onUp));
    G.board.addEventListener('keydown', onKey);
    words();
    onLang(() => { words(); if (!G.view) return; disarm(); renderBar(); if (G.p) paintPots(); });
  },
  show(arg) {
    G.shown = true;
    const p = byId(arg);
    if (p) openPicture(p); else showShelf();
  },
  hide() {
    leavePicture();
    G.shown = false;
  },
  layout,
  // every square is kept as it's painted: only the fingers have to be let go
  away() { letGoAll(); },
});
