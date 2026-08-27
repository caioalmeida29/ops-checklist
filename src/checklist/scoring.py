"""
Motor de nota do checklist de visita.

As regras que fazem a nota ser confiável (e que diferenciam a ferramenta de
uma planilha com PROCV):

- "Não se aplica" (N/A) sai do DENOMINADOR. Contar N/A como acerto inflaria a
  nota; contar como erro puniria a loja por algo que não existe nela (ex.:
  item de delivery numa loja que não tem delivery).
- Pilar com todas as perguntas N/A fica SEM NOTA (None), em vez de virar um
  falso 100% ou um falso 0%.
- Perguntas têm PESO: banheiro sujo não vale o mesmo que letreiro apagado.
- Nota oficial só sai de visita COMPLETA. Pergunta sem resposta bloqueia a
  nota: uma nota parcial esconderia justamente o que não foi verificado.
"""

from __future__ import annotations

META_PCT = 85.0            # meta de nota da visita
LIMIAR_CRITICO_PP = 15.0   # abaixo de (meta - 15) o pilar é crítico


def nota_ponderada(perguntas, valores):
    """Nota = soma dos pesos das conformes / soma dos pesos das aplicáveis.

    'valores' é um dict pergunta_id -> "sim" | "nao" | "na".
    Devolve None quando nenhuma pergunta é aplicável (tudo N/A).
    """
    aplicaveis = sum(p.peso for p in perguntas if valores.get(p.id) in ("sim", "nao"))
    if aplicaveis == 0:
        return None
    conformes = sum(p.peso for p in perguntas if valores.get(p.id) == "sim")
    return round(conformes / aplicaveis * 100, 1)


def notas_por_pilar(catalogo, valores):
    """dict pilar -> nota (ou None), na ordem em que os pilares aparecem."""
    pilares = {}
    for p in catalogo.values():
        pilares.setdefault(p.pilar, []).append(p)
    return {pilar: nota_ponderada(pergs, valores) for pilar, pergs in pilares.items()}


def classificar_pilar(nota):
    if nota is None:
        return "sem nota (tudo N/A)"
    if nota >= META_PCT:
        return "ok"
    if nota >= META_PCT - LIMIAR_CRITICO_PP:
        return "atenção"
    return "crítico"


def status_geral(nota) -> str:
    return "ACIMA DA META" if nota is not None and nota >= META_PCT else "ABAIXO DA META"
