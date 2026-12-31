// Índice de músicas conhecidas: só nome, artista e links para as páginas de origem. Sem letra nem cifra.
const CC='https://www.cifraclub.com.br/';
// tom informado na página da cifra; andamento contado em 2/4 (0 = não encontrado, a pessoa bate junto com o vídeo)
const TOM=['Bm','C','C','Gm','E','E','A','D','Bb','D'],BPM=[0,0,68,78,68,0,0,0,0,0];
const FAMOSAS=[
['Deixa Acontecer','Grupo Revelação','tKChV_aBLcc','revelacao/deixa-acontecer/'],
['Preciso Te Amar','Grupo Revelação','q7eGx1o91Hc','revelacao/preciso-te-amar/'],
['Até Que Durou','Péricles','T3Y6RRSDm4o','pericles/ate-que-durou/'],
['Cheia de Manias','Raça Negra','g7_nkn9PPb8','raca-negra/cheia-de-manias/'],
['É Tarde Demais','Raça Negra','huSQF_fLZpY','raca-negra/e-tarde-demais/'],
['Essa Tal Liberdade','Só Pra Contrariar','dnJ4Q_-3wms','so-pra-contrariar/essa-tal-liberdade/'],
['Telegrama','Exaltasamba','hBPjx0QF2xo','exaltasamba-musicas/telegrama/'],
['Me Apaixonei Pela Pessoa Errada','Exaltasamba','ObRr7ipQqqA','exaltasamba-musicas/me-apaixonei-pela-pessoa-errada/'],
['Insegurança','Pixote','WQyKuEsLpRY','pixote/inseguranca/'],
['Marrom Bombom','Os Morenos','4M_gSCUeCqI','os-morenos/marrom-bombom/']
].map(([name,artist,yt,p],i)=>({id:'fam'+i,name,artist,yt,url:CC+p,tom:TOM[i],bpm:BPM[i]}));
