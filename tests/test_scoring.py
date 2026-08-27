"""Motor de nota: regra do N/A, pesos, pilar todo N/A e classificação."""

import unittest

from checklist.model import Pergunta
from checklist.scoring import (
    classificar_pilar,
    nota_ponderada,
    notas_por_pilar,
    status_geral,
)


def perg(pid, pilar, peso=1.0):
    return Pergunta(pid, pilar, f"pergunta {pid}", peso)


class TestScoring(unittest.TestCase):
    def test_na_sai_do_denominador(self):
        # 2 sim + 1 N/A: nota é 100%, não 66,7% (N/A não pune) nem conta como acerto.
        perguntas = [perg("Q1", "P"), perg("Q2", "P"), perg("Q3", "P")]
        valores = {"Q1": "sim", "Q2": "sim", "Q3": "na"}
        self.assertEqual(nota_ponderada(perguntas, valores), 100.0)

    def test_peso_conta(self):
        # "não" numa pergunta de peso 2 derruba mais que numa de peso 1.
        perguntas = [perg("Q1", "P", peso=2), perg("Q2", "P", peso=1)]
        self.assertEqual(nota_ponderada(perguntas, {"Q1": "nao", "Q2": "sim"}), 33.3)
        self.assertEqual(nota_ponderada(perguntas, {"Q1": "sim", "Q2": "nao"}), 66.7)

    def test_pilar_todo_na_fica_sem_nota(self):
        perguntas = [perg("Q1", "P"), perg("Q2", "P")]
        self.assertIsNone(nota_ponderada(perguntas, {"Q1": "na", "Q2": "na"}))
        self.assertEqual(classificar_pilar(None), "sem nota (tudo N/A)")

    def test_notas_por_pilar_e_classificacao(self):
        catalogo = {
            "A1": perg("A1", "Atendimento"),
            "L1": perg("L1", "Limpeza"),
            "L2": perg("L2", "Limpeza"),
        }
        valores = {"A1": "sim", "L1": "nao", "L2": "sim"}
        notas = notas_por_pilar(catalogo, valores)
        self.assertEqual(notas["Atendimento"], 100.0)
        self.assertEqual(notas["Limpeza"], 50.0)
        self.assertEqual(classificar_pilar(100.0), "ok")
        self.assertEqual(classificar_pilar(75.0), "atenção")
        self.assertEqual(classificar_pilar(50.0), "crítico")
        self.assertEqual(status_geral(90.0), "ACIMA DA META")
        self.assertEqual(status_geral(80.0), "ABAIXO DA META")


if __name__ == "__main__":
    unittest.main()
