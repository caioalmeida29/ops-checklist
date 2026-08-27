"""
Leitura do catálogo de perguntas e das respostas de uma visita, com validação.

A validação é o guardrail: resposta para pergunta que não existe, resposta
duplicada ou valor fora do padrão significa que o dado da visita não é
confiável, e a nota oficial é bloqueada até resolver.
"""

from __future__ import annotations

import csv
import os
from dataclasses import dataclass, field

from .model import Pergunta, Resposta, Visita

VALORES_VALIDOS = {"sim", "nao", "na"}

_NORMALIZA = {
    "sim": "sim", "s": "sim", "ok": "sim", "conforme": "sim",
    "nao": "nao", "não": "nao", "n": "nao", "nc": "nao", "não conforme": "nao",
    "na": "na", "n/a": "na", "nao se aplica": "na", "não se aplica": "na",
}


def _norm_valor(v: str) -> str:
    return _NORMALIZA.get(str(v).strip().lower(), str(v).strip().lower())


def carregar_catalogo(caminho: str) -> dict:
    """CSV do catálogo -> dict id -> Pergunta (preserva a ordem do arquivo)."""
    if not os.path.exists(caminho):
        raise FileNotFoundError(f"Catálogo não encontrado: {caminho}")
    catalogo: dict = {}
    with open(caminho, newline="", encoding="utf-8") as f:
        for linha in csv.DictReader(f):
            pid = (linha.get("id") or "").strip()
            if not pid:
                continue
            catalogo[pid] = Pergunta(
                id=pid,
                pilar=(linha.get("pilar") or "").strip(),
                texto=(linha.get("pergunta") or "").strip(),
                peso=float(linha.get("peso") or 1),
            )
    return catalogo


def carregar_visita(caminho: str) -> Visita:
    if not os.path.exists(caminho):
        raise FileNotFoundError(f"Visita não encontrada: {caminho}")
    loja = data = ""
    respostas: list = []
    with open(caminho, newline="", encoding="utf-8") as f:
        for linha in csv.DictReader(f):
            loja = (linha.get("loja") or loja).strip()
            data = (linha.get("data") or data).strip()
            pid = (linha.get("pergunta_id") or "").strip()
            if not pid:
                continue
            respostas.append(
                Resposta(
                    pergunta_id=pid,
                    valor=_norm_valor(linha.get("resposta", "")),
                    observacao=(linha.get("observacao") or "").strip(),
                )
            )
    return Visita(loja=loja, data=data, respostas=respostas)


@dataclass
class Validacao:
    erros: list = field(default_factory=list)       # dados não confiáveis
    pendentes: list = field(default_factory=list)   # perguntas sem resposta
    valores: dict = field(default_factory=dict)     # id -> valor normalizado
    obs: dict = field(default_factory=dict)         # id -> observação

    @property
    def apta_para_nota(self) -> bool:
        return not self.erros and not self.pendentes


def validar(catalogo: dict, visita: Visita) -> Validacao:
    v = Validacao()
    for r in visita.respostas:
        if r.pergunta_id not in catalogo:
            v.erros.append(f"resposta para pergunta inexistente no catálogo: {r.pergunta_id}")
            continue
        if r.pergunta_id in v.valores:
            v.erros.append(f"resposta duplicada para a pergunta {r.pergunta_id}")
            continue
        if r.valor not in VALORES_VALIDOS:
            v.erros.append(f"valor inválido em {r.pergunta_id}: {r.valor!r} (use sim/nao/na)")
            continue
        v.valores[r.pergunta_id] = r.valor
        if r.observacao:
            v.obs[r.pergunta_id] = r.observacao
    v.pendentes = [p for pid, p in catalogo.items() if pid not in v.valores]
    return v


def carregar_historico(caminho: str, loja: str) -> list:
    """Histórico de notas da loja: lista de (data, nota) ordenada por data."""
    if not os.path.exists(caminho):
        return []
    linhas = []
    with open(caminho, newline="", encoding="utf-8") as f:
        for linha in csv.DictReader(f):
            if (linha.get("loja") or "").strip() == loja:
                linhas.append(((linha.get("data") or "").strip(), float(linha.get("nota") or 0)))
    return sorted(linhas)
