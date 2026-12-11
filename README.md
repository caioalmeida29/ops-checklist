# Visita Operacional

[![testes](https://github.com/caioalmeida29/ops-checklist/actions/workflows/testes.yml/badge.svg)](https://github.com/caioalmeida29/ops-checklist/actions/workflows/testes.yml)

Ferramenta que transforma a visita operacional a uma loja em informação
estruturada. Quem visita responde o checklist no celular ou no computador, a
nota sai na hora, os problemas ficam registrados com observação e a evolução
da loja vira histórico.

**[▶ Ver demonstração ao vivo](https://caioalmeida29.github.io/ops-checklist/app/)**
(abre no navegador, nada para instalar; o atalho "visita de exemplo" leva ao
resultado em 2 cliques)

## O problema que resolve

No processo manual, as informações da visita ficavam dispersas e era mais
difícil comparar resultados, acompanhar evolução e transformar os problemas
encontrados em um registro estruturado. A ferramenta padroniza esse fluxo: a
mesma visita gera nota contra a meta, registra os itens reprovados e produz um
relatório pronto para o time.

![Resultado da visita](docs/screenshots/tela-resultado.png)

## Como funciona

1. Selecione a unidade. Cada loja mostra a última visita e a nota.
2. Responda o checklist, dividido em pilares (atendimento, limpeza, estrutura,
   processos). Item reprovado abre campo de observação.
3. Conclua a visita. Se faltar resposta, a ferramenta aponta o que falta e não
   gera nota oficial.
4. O resultado mostra a nota geral e por pilar contra a meta, os itens não
   conformes com as observações e a evolução da loja nas visitas anteriores.
5. "Copiar relatório para o time" gera o texto pronto para enviar no canal da
   equipe.

## Principais funcionalidades

- Nota na hora, geral e por pilar, contra meta configurável.
- Itens "não se aplica" ficam fora do cálculo, sem inflar nem punir a nota.
- Perguntas com peso por gravidade.
- Visita incompleta não gera nota oficial: a ferramenta destaca as pendências.
- Histórico por loja com a evolução das notas.
- Relatório em texto pronto para enviar ao time.
- Interface responsiva para uso em desktop e celular.
- O checklist é configuração (perguntas, pilares, pesos), não código.

## Experimente (sem instalar nada)

- **Online:** [demonstração ao vivo](https://caioalmeida29.github.io/ops-checklist/app/).
- **Local:** clone o repositório e abra `app/index.html` no navegador (dois
  cliques no arquivo; funciona offline).

Dentro da visita, o atalho "Preencher com uma visita de exemplo" completa o
checklist e leva direto ao resultado.

## Mais telas

**Seleção de unidade:**

![Seleção de unidade](docs/screenshots/tela-unidades.png)

**Checklist em uso, com observação no item reprovado:**

![Checklist da visita](docs/screenshots/tela-checklist.png)

**No celular, onde a visita acontece:**

<img src="docs/screenshots/tela-mobile.png" width="320" alt="Versão mobile">

## Para quem quiser aprofundar

O motor de nota também existe isolado em Python, com CLI e testes:

```bash
PYTHONPATH=src python -m checklist                                   # visita completa
PYTHONPATH=src python -m checklist --visita data/visita_incompleta.csv  # bloqueada
PYTHONPATH=src python -m unittest discover -s tests -v               # 8 testes
```

Os testes cobrem as regras que fazem a nota ser confiável: N/A fora do
denominador, pilar todo N/A sem nota (nunca um falso 100%), peso por gravidade,
visita incompleta bloqueada e dados inconsistentes bloqueados. O racional de
cada regra está em [`docs/design.md`](docs/design.md).

No Windows PowerShell, use `$env:PYTHONPATH="src"` antes dos comandos.

```
ops-checklist/
├─ app/                            ← a ferramenta (abra index.html)
├─ src/checklist/                  ← motor de nota em Python, com CLI
├─ data/                           ← catálogo e visitas em CSV (usados pelo CLI)
├─ tests/                          ← unittest (stdlib), 8 testes
└─ docs/                           ← design.md e screenshots
```

## Nota

Reconstrução demonstrativa, com dados 100% fictícios, de uma ferramenta
profissional real utilizada por equipes de Operações e Qualidade de um grupo
de franquias. O sistema real opera com um catálogo maior (77 questões); a
estrutura é a mesma.
