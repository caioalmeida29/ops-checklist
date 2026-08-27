"""Validação: dado não confiável ou visita incompleta bloqueia a nota oficial."""

import os
import unittest

from checklist.loader import (
    carregar_catalogo,
    carregar_visita,
    validar,
)
from checklist.model import Resposta, Visita
from checklist.scoring import nota_ponderada

DATA = os.path.join(os.path.dirname(__file__), "..", "data")


def visita(respostas):
    return Visita("Loja X", "2026-08-15", respostas)


class TestValidacao(unittest.TestCase):
    def setUp(self):
        self.catalogo = carregar_catalogo(os.path.join(DATA, "checklist.csv"))

    def test_visita_completa_dos_dados_gera_nota_80(self):
        v = carregar_visita(os.path.join(DATA, "visita_completa.csv"))
        valida = validar(self.catalogo, v)
        self.assertTrue(valida.apta_para_nota)
        nota = nota_ponderada(list(self.catalogo.values()), valida.valores)
        self.assertEqual(nota, 80.0)

    def test_visita_incompleta_bloqueia(self):
        v = carregar_visita(os.path.join(DATA, "visita_incompleta.csv"))
        valida = validar(self.catalogo, v)
        self.assertFalse(valida.apta_para_nota)
        self.assertEqual({p.id for p in valida.pendentes}, {"P1", "P2"})

    def test_pergunta_inexistente_e_duplicada_bloqueiam(self):
        respostas = [
            Resposta("A1", "sim", ""),
            Resposta("A1", "nao", ""),      # duplicada
            Resposta("Z9", "sim", ""),      # não existe no catálogo
        ]
        valida = validar(self.catalogo, visita(respostas))
        self.assertFalse(valida.apta_para_nota)
        self.assertEqual(len(valida.erros), 2)

    def test_normalizacao_de_valores(self):
        # "não", "N/A" e variações viram o padrão sim/nao/na.
        v = carregar_visita(os.path.join(DATA, "visita_completa.csv"))
        valores = {r.pergunta_id: r.valor for r in v.respostas}
        self.assertEqual(valores["L2"], "nao")   # veio "não"
        self.assertEqual(valores["P3"], "na")    # veio "n/a"


if __name__ == "__main__":
    unittest.main()
