"""Relatório da visita: o texto que, na solução original, ia para o Slack."""

from __future__ import annotations

from . import scoring
from .loader import Validacao


def _pct(v) -> str:
    return "sem nota" if v is None else f"{v:.1f}%".replace(".", ",")


def montar_relatorio(loja, data, catalogo, valida: Validacao, historico) -> str:
    valores = valida.valores
    L = []
    L.append("=" * 62)
    L.append(f"  Visita operacional | {loja} | {data}")
    L.append("=" * 62)

    todas = list(catalogo.values())
    geral = scoring.nota_ponderada(todas, valores)
    L.append("")
    L.append(f"Nota geral: {_pct(geral)}   meta {_pct(scoring.META_PCT)}: {scoring.status_geral(geral)}")

    L.append("")
    L.append("Por pilar:")
    for pilar, nota in scoring.notas_por_pilar(catalogo, valores).items():
        L.append(f"  {pilar:<14}{_pct(nota):>10}   {scoring.classificar_pilar(nota)}")

    nao_conformes = [p for p in todas if valores.get(p.id) == "nao"]
    if nao_conformes:
        L.append("")
        L.append("Itens não conformes:")
        for p in nao_conformes:
            obs = valida.obs.get(p.id, "")
            sufixo = f': "{obs}"' if obs else ""
            L.append(f"  • [{p.pilar}] {p.texto}{sufixo}")

    if historico:
        L.append("")
        L.append("Evolução da loja:")
        for d, nota in historico:
            L.append(f"  {d}  {_pct(nota)}")
        if geral is not None:
            delta = round(geral - historico[-1][1], 1)
            sinal = "+" if delta >= 0 else ""
            L.append(f"  {data}  {_pct(geral)}   ({sinal}{str(delta).replace('.', ',')} pp vs visita anterior)")
    return "\n".join(L)


def montar_bloqueio(loja, data, valida: Validacao) -> str:
    L = []
    L.append("=" * 62)
    L.append(f"  Visita operacional | {loja} | {data}")
    L.append("=" * 62)
    L.append("")
    L.append("NOTA OFICIAL NÃO GERADA.")
    if valida.erros:
        L.append("")
        L.append(f"Inconsistências nos dados ({len(valida.erros)}):")
        for e in valida.erros:
            L.append(f"  • {e}")
    if valida.pendentes:
        L.append("")
        L.append(f"Perguntas sem resposta ({len(valida.pendentes)}):")
        for p in valida.pendentes:
            L.append(f"  • [{p.pilar}] {p.texto}")
    L.append("")
    L.append("-> Uma nota parcial esconderia justamente o que não foi verificado.")
    L.append("   Complete a visita (ou corrija os dados) e gere a nota de novo.")
    return "\n".join(L)
