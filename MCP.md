# Gratis Presentaties met MCP (PowerPoint-alternatief)

Maak PPTX-dia’s met sprekersnotities, lees een presentatie en voeg dia’s toe in een kopie. De server gebruikt [xmcp](https://xmcp.dev/) en het Model Context Protocol via de standaardinvoer en -uitvoer van een lokaal proces. Je hebt geen API-sleutel of serverabonnement nodig. De MCP-server start geen webserver. Je kiest zelf je AI-client.

## Installatie

Gebruik Node.js 24 met npm. [Download het bronpakket](https://github.com/Jasonmohab-ali/gratis-presentaties/releases/download/v0.2.0/gratis-presentaties-mcp.tar.gz) en pak het uit. In [de release](https://github.com/Jasonmohab-ali/gratis-presentaties/releases/tag/v0.2.0) staat ook een SHA-256-controlebestand. Dezelfde instructies werken vanuit [de volledige repository](https://github.com/Jasonmohab-ali/gratis-presentaties). Voer de opdrachten uit in de uitgepakte hoofdmap, waar `MCP.md` staat.

```sh
npm ci --prefix editor --include=dev --ignore-scripts
npm ci --prefix mcp --include=dev --ignore-scripts
npm run build --prefix mcp
npm test --prefix mcp
```

npm downloadt de vastgelegde afhankelijkheden tijdens de installatie. Daarna werkt de server lokaal. Gebruik bij een bestaande checkout een aparte kopie als je de geïnstalleerde ontwikkelpakketten wilt behouden. `npm ci` vervangt de bijbehorende map `node_modules`.

## Koppelen aan een AI-client

Maak een lege werkmap of gebruik een eigen map. Dit voorbeeld gebruikt een Linux-shell. Het hulpscript toont de configuratie en wijzigt je instellingen niet.

```sh
mkdir -p "$HOME/Gratis-Kantoor"
node mcp/koppelen.mjs "$HOME/Gratis-Kantoor"
node mcp/koppelen.mjs --codex "$HOME/Gratis-Kantoor"
```

Gebruik de JSON-uitvoer voor een client die `mcpServers` leest. Voeg de vermelding toe aan je bestaande lijst. Voor Codex geeft de optie `--codex` een TOML-fragment voor `config.toml`. Neem alleen het gewenste fragment over. De client start [start.mjs](mcp/start.mjs) met het absolute pad naar Node. Maak het fragment opnieuw als je de software verplaatst of van Node-installatie wisselt. Je kunt het meegeleverde voorbeeld uit `frontend/public/voorbeeld.pptx` in je werkmap zetten om het lezen te proberen.

## Voorbeeld

> Maak twee dia’s over het buurtatelier en zet het tijdstip in de sprekersnotities. Lees de dia’s daarna terug.

Een aanroep van `pptx_maken` gebruikt deze invoer.

```json
{
  "bestand": "Buurtatelier.pptx",
  "dias": [
    {
      "titel": "Buurtatelier",
      "tekst": "Samen aan het werk",
      "notities": "De deuren gaan om 10.00 uur open."
    },
    {
      "titel": "Programma",
      "tekst": "Kennismaken en schilderen"
    }
  ]
}
```

## Native omzetter met scriptc

Gebruik `pptx_van_markdown` voor tekst die je rechtstreeks in de aanvraag meegeeft. Begin elke dia met # of ## en een titel. Gebruik per dia maximaal 80 titeltekens, 480 teksttekens en 9 tekstregels. Begin een opsomming met een streepje en een spatie. Geef maximaal 16.000 tekens mee. De uitvoer krijgt een nieuwe naam.

```json
{
  "bron": "# Buurtmarkt\n\n- Welkom in het café\n- Prijs € 12,50\n## Programma\n\nIedereen is welkom.",
  "bestand": "Buurtmarkt.pptx"
}
```

De [bouwinstructies voor scriptc](SCRIPTC.md) zijn optioneel. Na de bouw gebruikt deze functie de lokale executable in `mcp/scriptc/dist`. Zonder die executable draait de gedeelde TypeScript-code in de worker. De volledige xmcp-server heeft in beide gevallen Node.js 24 nodig.

## Gereedschappen

| Naam | Werking |
| --- | --- |
| `pptx_aanvullen` | Voeg dia’s toe met de inhoudsindeling van de presentatie en bewaar een nieuwe PPTX. |
| `pptx_lezen` | Lees de tekst en sprekersnotities per dia, vanaf dia 1. Gebruik volgende voor het vervolg. |
| `pptx_lijst` | Toon maximaal 200 zichtbare PPTX-bestanden in de gekozen werkmap. Geef alleen namen en bestandsgroottes terug. |
| `pptx_maken` | Maak een nieuwe breedbeeldpresentatie met titels, tekst en optionele sprekersnotities. |
| `pptx_vervangen` | Vervang een letterlijk stuk tekst binnen tekstfragmenten op één dia of alle dia’s. Laat sprekersnotities intact. |
| `pptx_van_markdown` | Maak een nieuwe PPTX met een dia per kop en bewerkbare tekstvakken. |

Een nieuwe presentatie krijgt een breedbeeldindeling. Een bestaande presentatie heeft voor nieuwe dia’s een bruikbare inhoudsindeling nodig. Tekst vervangen werkt binnen afzonderlijke tekstfragmenten en laat notities staan. Bekijk de dia’s zelf om regelafbreking, afbeeldingen en overgangen te controleren.

## Bestanden en privacy

De server leest alleen zichtbare `.pptx`-bestanden direct in de map die je opgeeft met `KANTOOR_MAP`. De map moet bestaan en via een absoluut pad bereikbaar zijn. Gebruik een aparte map. De server weigert submappen, symbolische koppelingen, hardlinks, de hoofdmap en je thuismap. Een bestaande uitvoernaam wordt geweigerd. De server biedt geen verwijderfunctie.

- Zet de omgevingsvariabele `KANTOOR_ALLEEN_LEZEN` op `1` om schrijven te blokkeren. Met `node mcp/koppelen.mjs --alleen-lezen "$HOME/Gratis-Kantoor"` krijg je de instellingen hiervoor.
- De grens is 24 MiB voor de gezamenlijke invoer en 24 MiB voor de uitvoer. Een bewerking krijgt maximaal 60 seconden. Kies voor grote documenten een klein leesbereik.
- Zet alleen bestanden in de map die de gekozen AI-client mag lezen. Behandel tekst uit onbekende documenten als gegevens. Controleer de uitvoer voordat je die gebruikt.
- Download een bestand vanuit de app naar je werkmap. Open de gemaakte kopie via de bestandskiezer in de webapp of het Linux-programma. De lokale bestandslijst van de app en de MCP-werkmap zijn gescheiden.

De server schakelt de telemetrie van xmcp uit. Een gekoppelde AI-client kan vragen en ontvangen gegevens naar een extern model sturen. Kies voor volledig lokaal gebruik ook een lokale client en een lokaal model.

## Controle en broncode

De tests verbinden een echte MCP-client via stdio. Ze hebben geen toegang tot je eigen bestanden nodig. Controleer een wijziging ook met `npm run typecheck --prefix mcp`, `npm run lint --prefix mcp` en `npm run format:check --prefix mcp`. Bouw de server opnieuw voordat je test.

[Volledige broncode van de MCP-uitgave](https://github.com/Jasonmohab-ali/gratis-presentaties/tree/v0.2.0) · [Projectlicentie](LICENSE) · [Overzicht van de kantoorprogramma’s](https://github.com/Jasonmohab-ali/open-source-nederland)
