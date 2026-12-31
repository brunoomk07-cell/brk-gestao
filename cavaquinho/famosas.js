// Índice de músicas conhecidas: só nome, artista e links para as páginas de origem. Sem letra nem cifra.
const CC='https://www.cifraclub.com.br/';
// tom da cifra; andamento em 2/4 publicado para a gravação (metade quando a fonte conta em dobro)
const TOM=['Bm','C','C','Gm','E','E','A','D','Bb','D'],BPM=[89,91,67.5,78,68,60,75.5,70.5,81,66.5];
const FAMOSAS=[
['Deixa Acontecer','Grupo Revelação','a5GguQmkQb8','revelacao/deixa-acontecer/'],
['Preciso Te Amar','Grupo Revelação','cOm78Ezo-5Y','revelacao/preciso-te-amar/'],
['Até Que Durou','Péricles','bLOWe4Quq4E','pericles/ate-que-durou/'],
['Cheia de Manias','Raça Negra','Db3Zzd5D-E8','raca-negra/cheia-de-manias/'],
['É Tarde Demais','Raça Negra','mZK0m7jMlZA','raca-negra/e-tarde-demais/'],
['Essa Tal Liberdade','Só Pra Contrariar','dnJ4Q_-3wms','so-pra-contrariar/essa-tal-liberdade/'],
['Telegrama','Exaltasamba','qbcdz-chTz4','exaltasamba-musicas/telegrama/'],
['Me Apaixonei Pela Pessoa Errada','Exaltasamba','0Yk65ER9nzo','exaltasamba-musicas/me-apaixonei-pela-pessoa-errada/'],
['Insegurança','Pixote','M3GSDYbyz44','pixote/inseguranca/'],
['Marrom Bombom','Os Morenos','4M_gSCUeCqI','os-morenos/marrom-bombom/']
].map(([name,artist,yt,p],i)=>({id:'fam'+i,name,artist,yt,url:CC+p,tom:TOM[i],bpm:BPM[i]}));
