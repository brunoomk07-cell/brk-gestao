// Curso do zero. n = acordes novos; raw = sequência da aula; song = música do app; sp = velocidade.
const rep=(p,k)=>Array(k).fill(p).join('\n');
const AULAS=[
{t:'Afine o instrumento',d:'Toque em cada corda na tela para ouvir o som certo. Depois toque a sua e gire a tarraxa até ficarem iguais.',tun:1},
{t:'Seu primeiro acorde',d:'É o G, o acorde de Sol. Ele é um presente: as quatro cordas soltas já formam o acorde. Toque no seu tempo, sem pressa.',n:['G'],raw:rep('G G G G',1),sp:.8,me:1},
{t:'A primeira troca',d:'Agora entra o D7, o primeiro com dedos. A mão só desce, uma vez em cada número, como você treinou. Mexa os dedos no 4 para chegar junto no 1.',n:['D7'],raw:rep('G D7 G D7',3),sp:.6,bt:0},
{t:'Mais um acorde',d:'O C, acorde de Dó. Olhe o quadro "Depois vem" e já imagine o desenho antes da troca.',n:['C'],raw:rep('G C G C',3),sp:.6,bt:0},
{t:'Três acordes juntos',d:'Com G, C e D7 você já acompanha muita música. Se errar, não pare: entre no próximo acorde.',n:[],raw:rep('G C D7 G',4),sp:.7,bt:1},
{t:'O quadradinho',d:'Quatro acordes que giram sem parar: é a volta mais usada no samba e no pagode. Os novos são E7 e Am.',n:['E7','Am'],raw:rep('G E7 Am D7',4),sp:.6,bt:0},
{t:'Sua primeira música',d:'"Café na Laje" usa os acordes que você já sabe, mais o G7 no fim do refrão. Devagar, sem se preocupar em cantar.',n:['G7'],song:'or1',sp:.6},
{t:'A mesma música, mais solta',d:'Um pouco mais rápido. Tente olhar menos para a mão e mais para a letra.',n:[],song:'or1',sp:.8},
{t:'A mesma música, na velocidade da roda',d:'Você já conhece "Café na Laje". Agora é na velocidade normal, com a percussão.',n:[],song:'or1',sp:1},
{t:'Segunda música',d:'"Domingo de Brasa" tem os mesmos acordes em outra ordem. Aqui você descobre que já sabe tocar mais de uma.',n:[],song:'or5',sp:.7},
{t:'Conheça o cavaquinho',d:'Oi! Pegue o seu cavaquinho. Eu mostro cada parte aqui e você acha no seu.',gm:'k1'},
{t:'A mão que bate',d:'Agora o ritmo: a contagem e a seta para baixo. Só isso por enquanto.',te:0,n:[],raw:rep('G G G G',1),sp:.8,bt:0,bpm:64},
{t:'Descer e subir',d:'A mão que desce precisa voltar. Hoje essa volta também vira som.',te:1,n:[],raw:rep('G G G G',1),sp:.8,bt:1,bpm:60},
{t:'Samba: primeira metade',d:'A batida do samba é uma frase comprida. Vamos aprender só o começo dela.',te:2,bpm:52},
{t:'Samba: segunda metade',d:'Agora o resto da frase, a parte que balança.',te:3,bpm:50},
{t:'Samba: batida inteira',d:'Juntando as duas metades. Primeiro só a mão, depois com o quadradinho.',te:4,n:[],raw:rep('G E7 Am D7',2),sp:.6,bpm:52},
{t:'Em e A7',d:'Dois dos acordes que mais aparecem nos pagodes famosos. Eles combinam com o que você já sabe.',n:['Em','A7'],raw:rep('Em A7 D7 G',3),sp:.6},
{t:'Quadradinho em Ré',d:'A mesma volta, começando no D. Os novos são D e B7.',n:['D','B7'],raw:rep('D B7 Em A7',4),sp:.6},
{t:'A e Bm',d:'Mais dois que aparecem toda hora na roda.',n:['A','Bm'],raw:rep('D A Bm G',3),sp:.6},
{t:'Quadradinho em Lá',d:'De novo a volta, agora no A. O novo é o F#7, um dos mais pedidos.',n:['F#7'],raw:rep('A F#7 Bm E7',4),sp:.6},
{t:'E e F#m',d:'Com estes dois você chega perto de muita música dos anos 90.',n:['E','F#m'],raw:rep('E F#m A B7',4),sp:.6},
{t:'Quadradinho em Dó',d:'A volta no C. Os novos são Dm e F.',n:['Dm','F'],raw:rep('C A7 Dm G7',3)+'\nF G7 C C',sp:.6},
{t:'Como ler o desenho do acorde',d:'Cordas, casas, bolinhas e números. Depois desta, você monta qualquer acorde sozinho.',des:1},
{t:'O molho: apertar e soltar',d:'Sabe aquele som seco que dá o balanço do pagode? Vou te mostrar de onde ele vem. É a mão esquerda.',te:5,n:[],raw:rep('G E7 Am D7',2),sp:.6,bt:5,bpm:60},
{t:'O molho na batida do samba',d:'Agora o toque seco entra no meio da batida. Esta é para treinar com calma, um pouco por dia.',te:6,nt:1,n:[],raw:rep('G E7 Am D7',3),sp:.6,bt:6},
{t:'Só as cordas graves',d:'Às vezes o cavaquinho toca só uma parte das cordas. Você vai separar as graves do resto.',te:7,n:[],raw:rep('G E7 Am D7',2),sp:.6,bt:7,bpm:62},
{t:'Partido alto: primeira metade',d:'Uma batida nova, com jeito de roda antiga. Começamos pela primeira parte.',te:8,bpm:52},
{t:'Partido alto inteiro',d:'Juntando tudo e tocando com a volta em Dó.',te:9,n:[],raw:rep('C A7 Dm G7',3),sp:.6,bt:9,bpm:52},
{t:'Como segurar',d:'Vou fazer cada movimento devagar. Você só precisa copiar.',pos:1}
].map((a,i)=>({...a,id:a.song||'au'+i}));
const AUS=AULAS.filter(a=>a.raw).map(a=>({id:a.id,name:a.t,artist:'Curso do zero',bpm:72,beats:4,raw:a.raw}));
