"""
Linha de comando da demonstração.

Uso:
    python -m checklist                                  (visita completa)
    python -m checklist --visita data/visita_incompleta.csv
"""

from __future__ import annotations

import argparse
import os
import sys

from .loader import carregar_catalogo, carregar_historico, carregar_visita, validar
from .report import montar_bloqueio, montar_relatorio

AQUI = os.path.dirname(os.path.abspath(__file__))
DATA_PADRAO = os.path.normpath(os.path.join(AQUI, "..", "..", "data"))


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Checklist de visita operacional: nota estruturada.")
    p.add_argument("--data", default=DATA_PADRAO, help="Pasta com catálogo e histórico.")
    p.add_argument("--visita", default=None, help="CSV da visita (padrão: visita_completa.csv).")
    args = p.parse_args(argv)

    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass

    catalogo = carregar_catalogo(os.path.join(args.data, "checklist.csv"))
    caminho_visita = args.visita or os.path.join(args.data, "visita_completa.csv")
    visita = carregar_visita(caminho_visita)
    valida = validar(catalogo, visita)

    if not valida.apta_para_nota:
        print(montar_bloqueio(visita.loja, visita.data, valida))
        print()
        return 1

    historico = carregar_historico(os.path.join(args.data, "historico.csv"), visita.loja)
    print(montar_relatorio(visita.loja, visita.data, catalogo, valida, historico))
    print()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
