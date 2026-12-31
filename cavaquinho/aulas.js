// Curso do zero. n = acordes novos; raw = sequência da aula; song = música do app; sp = velocidade.
const rep=(p,k)=>Array(k).fill(p).join('\n');
const AULAS=[
{t:'Afine o instrumento',d:'Toque em cada corda na tela, ouça e gire a tarraxa até a sua soar igual. Sem isso, até o acorde certo sai estranho.',tun:1},
{t:'Seu primeiro acorde',d:'É o G, o acorde de Sol. Conte 1, 2, 3, 4 em voz alta e toque uma vez em cada número. A mão que bate não para.',n:['G'],raw:rep('G G G G',2),sp:.8},
{t:'A primeira troca',d:'Agora entra o D7. Comece a mexer os dedos no número 4, para chegar no próximo acorde junto com o 1.',n:['D7'],raw:rep('G D7 G D7',3),sp:.7},
{t:'Mais um acorde',d:'O C, acorde de Dó. Olhe o quadro "Depois vem" e já imagine o desenho antes da troca.',n:['C'],raw:rep('G C G C',3),sp:.7},
{t:'Três acordes juntos',d:'Com G, C e D7 você já acompanha muita música. Se errar, não pare: entre no próximo acorde.',n:[],raw:rep('G C D7 G',4),sp:.75},
{t:'O quadradinho',d:'Quatro acordes que giram sem parar, base de muito samba. Os novos são E7 e Am.',n:['E7','Am'],raw:rep('G E7 Am D7',4),sp:.6},
{t:'Sua primeira música, devagar',d:'"Café na Laje" usa os acordes que você já sabe, mais o G7 no fim do refrão. Siga a esteira e não se preocupe em cantar.',n:['G7'],song:'or1',sp:.6},
{t:'A mesma música, mais solta',d:'Um pouco mais rápido. Tente olhar menos para a mão e mais para a letra.',n:[],song:'or1',sp:.8},
{t:'No ritmo de verdade',d:'Velocidade normal, com a percussão junto. É assim que ela soa numa roda.',n:[],song:'or1',sp:1},
{t:'Segunda música',d:'"Domingo de Brasa" tem os mesmos acordes em outra ordem. Aqui você descobre que já sabe tocar mais de uma.',n:[],song:'or5',sp:.7}
].map((a,i)=>({...a,id:a.song||'au'+i}));
const AUS=AULAS.filter(a=>a.raw).map(a=>({id:a.id,name:a.t,artist:'Curso do zero',bpm:72,beats:4,raw:a.raw}));
