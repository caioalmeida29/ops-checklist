"""Modelo: perguntas do catálogo e respostas de uma visita."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class Pergunta:
    id: str
    pilar: str
    texto: str
    peso: float


@dataclass
class Resposta:
    pergunta_id: str
    valor: str        # "sim" | "nao" | "na"
    observacao: str


@dataclass
class Visita:
    loja: str
    data: str
    respostas: list
