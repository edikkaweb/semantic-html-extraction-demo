# Rejeu du 17 décembre 2026 · Replay of 17 December 2026

[Résultats · Results](evidence.json) · [Script](replay.py) · [Archive 1.2.1](../../originals/semantic-html-extraction-v1.2.1.zip) · [DOI](https://doi.org/10.5281/zenodo.22867103)

## Français

**82 verdicts sur 84 sont identiques à ceux de l’archive**, dont les 12 absences de texte de jusText. Les douze documents synthétiques passent chacun dans cinq extracteurs et deux convertisseurs. On compare les champs de relation et de statut, en excluant les extraits et empreintes de sortie. Des rendus différents peuvent donc recevoir le même verdict. Ce nombre ne mesure ni la qualité globale des outils ni leur performance sur le Web.

- **Tableau B en français et en anglais.** Trafilatura 2.2.0 marquait la légende seule. La version 2.4.0 marque aussi les quatre intitulés de colonnes en XML. Les sorties XML de A et B sont alors identiques. Dans un contrôle complémentaire, déplacer la ligne de cellules `td` du `thead` au `tbody` ramène le nombre d’intitulés marqués de quatre à zéro. La légende est exclue du décompte. Cette inférence ne crée aucune cellule `th` dans le HTML source.
- **Longueur et langue.** Le bloc le plus long compte 180 caractères en français et 171 en anglais. Dans les deux variantes de la réserve, on allonge le premier paragraphe à 200 caractères puis on ajoute uniquement un point. Avec les listes de mots courants de jusText 3.0.2, leur proportion dépasse 32 % dans ce paragraphe. À 200, aucune sortie. À 201, du texte dans les deux langues. Seule la sortie française contient le constat et la réserve en entier. La longueur seule ne garantit aucune conservation.

Les deux contrôles modifiés restent hors des 84 verdicts. L’archive reste intacte. Aucune page réelle, aucun service d’IA, aucun test de lecteur d’écran dans ce rejeu.

## English

**82 of 84 verdicts match the archive**, including 12 empty jusText results. Five extractors and two converters process each of the twelve synthetic documents. We compare relation and status fields, excluding excerpts and output hashes. Different outputs can therefore receive the same verdict. This count measures neither general tool quality nor performance on the web.

- **Table B in French and English.** Trafilatura 2.2.0 marked the caption alone. Version 2.4.0 also marks all four column labels in XML. A and B now produce identical XML. Moving the row of `td` cells from `thead` into `tbody` in a separate control reduces the marked label count from four to zero. We exclude the caption from this count. No `th` cells are added to the source HTML.
- **Length and language.** The longest block has 180 characters in French and 171 in English. In both caveat variants, we extend the first paragraph to 200 characters, then add just a full stop. The stopword density of this paragraph exceeds 32% with the jusText 3.0.2 language lists. At 200, the output is empty. At 201, both languages yield text. Only the French output includes the full claim and caveat. Length alone guarantees no retention.

The modified controls are separate from the 84 verdicts. The archive is unchanged. This replay covers no real pages, AI services or screen readers.

## Reproduire · Reproduce

Depuis la racine du dépôt, en shell POSIX. Versions utilisées lors du rejeu, Python 3.12.14 et Node 22.12.0. Seule l’installation des dépendances nécessite le réseau. Ces commandes restent indépendantes de la construction du site.

From the repository root in a POSIX shell. The replay used Python 3.12.14 and Node 22.12.0. Only dependency installation needs network access. The site build does not use these commands.

### 1. Contrôles complémentaires · Additional controls

```sh
WORK=$(mktemp -d)
python3 -m venv "$WORK/venv"
PY="$WORK/venv/bin/python"
"$PY" -m pip install -r docs/replay/requirements.txt
"$PY" docs/replay/replay.py --check
```

### 2. Les 84 verdicts · All 84 verdicts

Dans le même shell, après le contrôle du SHA-256 du ZIP à l’étape 1. Le programme de l’archive exécute deux fois les sept outils. Le fichier `results.json` produit reste local et peut contenir des chemins de machine.

In the same shell after step 1 has verified the ZIP SHA-256. The archived runner executes all seven tools twice. The generated `results.json` stays local and may contain local paths.

```sh
BASE=semantic-html-extraction-v1.2.1
"$PY" -m zipfile -e "originals/$BASE.zip" "$WORK"
RUNNER="$WORK/$BASE/reproduce"
(cd "$RUNNER" && npm ci --ignore-scripts --no-audit --no-fund)
SEMANTIC_OUTPUT_ROOT="$WORK/run" TRAFILATURA_PYTHON="$PY" MULTITOOL_PYTHON="$PY" \
  node "$RUNNER/run.mjs"
"$PY" docs/replay/replay.py --suite "$WORK/run/results.json" --check
```

Sans `--check`, le script affiche les mesures sans les confronter à `evidence.json`. Les versions détaillées de l’environnement Python figurent dans [requirements.txt](requirements.txt).

Without `--check`, the script prints the observations without comparing them with `evidence.json`. See [requirements.txt](requirements.txt) for the Python environment.
