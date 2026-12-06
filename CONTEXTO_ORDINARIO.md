# Contexto para Implementação do Ordinário da Missa (*Ordo Missæ*)

Este documento serve de ponto de partida para uma nova sessão focada em adicionar o **Ordinário da Missa** ao aplicativo **Orationes**, preservando o contexto técnico e editorial sem precisar reexplicar do zero.

---

## 1. Objetivo
Incluir o **Ordinário da Missa** (*Ordo Missæ*), iniciando pela **Aspersão da Água Benta** (*Asperges me* / *Vidi aquam*), no projeto `orationes`.

---

## 2. Fontes e Estratégia de Texto
- **Latim:** Utilizar o texto oficial universal do ***Missale Romanum* (1962)**, mantendo a tipografia tradicional do repositório (acentuação tônica eclesiástica e ligaduras `æ`, `œ`). Não é necessário OCR para o latim.
- **Português e Notas Litúrgicas:** Seguir a tradução e os comentários do ***Missal Romano Quotidiano (Latim-Português)*** de **Dom Gaspar Lefebvre, O.S.B.** e os monges beneditinos de Santo André.
  - O usuário fornecerá o material em português por lotes pequenos de imagens (em `temp/`) ou via arquivos `.txt` gerados localmente com Tesseract (com as imagens previamente rotacionadas na vertical).
  - Para a primeira seção (*Aspersão da Água Benta*), já existem os arquivos de referência `temp/01.jpg` e `temp/01.txt`.

---

## 3. Nova Funcionalidade: Notas Explicativas em Modo Híbrido (`"type": "note"`)
O missal de Dom Gaspar Lefebvre contém explicações catequéticas e litúrgicas importantes ao lado das orações. Como o app usa layout em 2 colunas (`Latim | Português`) pensado também para celular, **não usaremos coluna lateral**.

Foi definido o **modo híbrido** usando um novo tipo de item (`"type": "note"`) ocupando a largura total da tabela (`colspan="2"`):
1. **Notas introdutórias / curtas (`collapsible: false` ou omitido):** exibidas diretamente em bloco editorial discreto (fonte levemente menor, cor suave `--subtext-color`, borda lateral ou fundo sutil), **visualmente distintas das rubricas** (que são vermelhas e indicam gestos rituais).
2. **Notas longas / teológicas (`collapsible: true`):** renderizadas dentro de `<details>` / `<summary>` para manter a tela limpa durante a celebração, permitindo expandir a explicação com um toque.

### Arquivos a atualizar para suportar `"type": "note"`
- `app.js`: adicionar o tratamento de `item.type === 'note'` em `renderPrayerView(data)` (respeitando `isSingle ? 1 : 2` no `colspan` e o idioma selecionado).
- `style.css`: estilizar `.liturgical-note` e `.liturgical-note-collapsible` (compatível com os temas Claro, Escuro e Automático).
- `tests/test_prayers_data.py`: incluir `'note'` em `valid_types` e validar seus campos obrigatórios em `test_json_validity_and_schema`.

---

## 4. Padrões Técnicos do Projeto
Para cada oração/módulo com ID `<id>`:
1. **Arquivos de dados:**
   - `data/latin/<id>.md`
   - `data/bilingual/<id>.md`
   - `data/prayers/<id>.json`
   - `data/prayers/<id>.js` (`window.ORATIONES_DATA.<id> = ...;`, obrigatoriamente idêntico ao `.json`)
2. **Integração no `index.html`:**
   - Card na tela inicial com `href="#<id>"`.
   - Tag `<script src="data/prayers/<id>.js?v=1.0.0"></script>` antes de `app.js`.
   - Sempre incrementar a query string `?v=...` em `index.html` ao alterar `app.js`, `style.css` ou algum `.js` de oração existente.
3. **Testes:**
   - Adicionar teste de renderização em `tests/app.test.js`.
   - Validar tudo com `npm test` (executa `vitest run` + `python3 -m unittest discover -s tests -v`).
4. **Git:** nunca commitar arquivos da pasta `temp/` (ignorada pelo `.gitignore`).

---

## 5. Próximos Passos Sugeridos na Nova Sessão
1. Implementar `"type": "note"` (modo híbrido) em `app.js`, `style.css` e `tests/test_prayers_data.py`.
2. Transcrever e estruturar a primeira etapa (ex.: **Aspersão da Água Benta** — `temp/01.jpg`).
3. Avançar por etapas nas seções do *Ordo Missæ* (Orações ao pé do altar, Missa dos Catecúmenos, Ofertório, Cânon Romano, Comunhão e Pós-Comunhão).
