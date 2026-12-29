"""Valida perguntas/*.json, gera perguntas.js e marca a versão dos ficheiros em index.html. Uso: python3 juntar.py"""
import hashlib
import json
import re
from pathlib import Path

AQUI = Path(__file__).resolve().parent
TEMAS = ["pomar", "horta", "vinha", "olival"]

todas = []
erros = []
for tema in TEMAS:
    for p in json.loads((AQUI / "perguntas" / (tema + ".json")).read_text(encoding="utf-8")):
        pid = p.get("id", "?")
        n = {"multipla": 4, "vf": 2}.get(p.get("tipo"))
        if not pid.startswith(tema + "-"):
            erros.append(pid + ": id não corresponde ao tema")
        if p.get("nivel") not in ("facil", "medio", "mestre"):
            erros.append(pid + ": nível inválido")
        if n is None or len(p["opcoes"]) != n or len(set(p["opcoes"])) != n:
            erros.append(pid + ": tipo ou opções inválidos")
        elif p["certa"] not in range(n):
            erros.append(pid + ": índice da resposta inválido")
        if not p.get("pergunta") or not p.get("explicacao"):
            erros.append(pid + ": falta a pergunta ou a explicação")
        if not p.get("cena"):
            erros.append(pid + ": falta a cena (ver nomes em bonecos.js)")
        todas.append(p)

if len({p["id"] for p in todas}) != len(todas):
    erros.append("há ids repetidos")
if erros:
    raise SystemExit("\n".join(erros))

linhas = ",\n".join("  " + json.dumps(p, ensure_ascii=False) for p in todas)
(AQUI / "perguntas.js").write_text(
    "// Gerado por juntar.py a partir de perguntas/*.json. Não editar à mão.\n"
    "const PERGUNTAS = [\n" + linhas + "\n];\n", encoding="utf-8")

# A versão no endereço obriga o navegador a ir buscar os ficheiros que mudaram.
def com_versao(m):
    return m[1] + "?v=" + hashlib.md5((AQUI / m[1]).read_bytes()).hexdigest()[:8] + '"'


pagina = AQUI / "index.html"
html = pagina.read_text(encoding="utf-8")
pagina.write_text(re.sub(r'([\w-]+\.(?:css|js))(?:\?v=\w+)?"', com_versao, html), encoding="utf-8")
print(len(todas), "perguntas")
