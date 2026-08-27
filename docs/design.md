# Desenho: de processo manual a ferramenta

## O ponto de partida

A visita operacional a uma loja era um processo manual: quem visitava anotava
o que via, e a avaliação não virava número comparável. Sem número, não há
meta, não há ranking entre lojas, não há evolução ao longo do tempo, e a
conversa com a loja vira opinião contra opinião.

## O que a ferramenta faz

1. **Estrutura a visita** num catálogo de perguntas por pilar (atendimento,
   limpeza, estrutura, processos), cada uma com peso.
2. **Calcula a nota na hora**, por pilar e geral, contra uma meta.
3. **Gera o relatório pronto** para o time: nota, itens não conformes com a
   observação de quem visitou, e a evolução da loja nas visitas anteriores.

A conversa com a loja muda de "achei o salão sujo" para "Limpeza está em 60%,
crítico, por estes dois itens; a loja subiu 4,5 pontos desde a última visita".

## As decisões de regra (onde mora o cuidado)

**N/A fora do denominador.** A decisão mais importante. Se "não se aplica"
contasse como acerto, uma loja sem delivery ganharia nota de graça no item de
delivery. Se contasse como erro, seria punida por algo que não existe nela. A
única leitura justa é tirar o item da conta.

**Pilar todo N/A fica sem nota.** Zero aplicáveis não é 100% nem 0%: é
"não há o que medir". Divisão por zero aqui não é um detalhe técnico, é uma
decisão de negócio disfarçada.

**Peso por pergunta.** Nem todo item tem a mesma gravidade. O peso deixa a
régua explícita e discutível, em vez de embutida na cabeça de quem visita.

**Nota oficial só de visita completa.** Uma visita pela metade gera um número
que parece oficial e esconde justamente o que não foi olhado. A ferramenta
bloqueia e lista as pendências.

**Dado inconsistente bloqueia.** Resposta duplicada ou resposta para pergunta
que não existe no catálogo indica erro de preenchimento ou de versão do
checklist. Nesses casos não dá para confiar em nenhum número da visita.

## O catálogo como configuração

As perguntas, pilares, pesos e a meta vivem em arquivos de dados, não no
código. Evoluir o checklist (o real tinha 77 questões e a meta subiu de 80%
para 85%) é editar o catálogo, sem tocar no motor.
