# Van een tekstopzet naar PowerPoint met scriptc

Maak een bewerkbare PPTX-presentatie van een opzet in een tekstbestand. Het programma `kantoor-pptx` werkt lokaal en heeft na het uitpakken geen Node.js, npm, account of cloudverbinding nodig.

## Downloaden en gebruiken

[Linux x86-64 downloaden](https://github.com/Jasonmohab-ali/gratis-presentaties/releases/download/v0.2.0/kantoor-pptx-linux-x64.tar.gz) · [SHA-256 ophalen](https://github.com/Jasonmohab-ali/gratis-presentaties/releases/download/v0.2.0/kantoor-pptx-linux-x64.sha256) · [Broncode](https://github.com/Jasonmohab-ali/gratis-presentaties/tree/v0.2.0/mcp/scriptc)

Deze versie is gebouwd voor Linux op x86-64 met glibc. De tests zijn uitgevoerd op Pop!_OS 24.04 LTS. Sla beide bestanden op in dezelfde map en open daar een terminal.

```sh
sha256sum -c kantoor-pptx-linux-x64.sha256
tar -xzf kantoor-pptx-linux-x64.tar.gz
cd kantoor-pptx-linux-x64
./kantoor-pptx voorbeeld.md Buurtmarkt.pptx
```

De grafische app kan deze invoer rechtstreeks openen. Kies **PPTX of tekst openen**. In het [Linux-pakket](https://github.com/Jasonmohab-ali/gratis-presentaties/releases/latest/download/gratis-presentaties.deb) zit ook het commando `kantoor-pptx`. Je kunt het losse programma in een eigen map uitpakken en zonder installatie gebruiken.

## Invoer

Gebruik UTF-8. Het voorbeeld in het archief heet [voorbeeld.md](mcp/scriptc/voorbeeld.md).

```text
# Buurtmarkt

- Welkom in het café
- Prijs € 12,50
## Programma

Iedereen is welkom.
```

Elke regel met `#` en een spatie of `##` en een spatie begint een dia. Gebruik `-` en een spatie aan het begin van een regel voor een opsomming. Zet tekst voor de eerste dia ook onder een kop. Houd de titel binnen 80 tekens en de inhoud binnen 9 regels en 480 tekens. Bekijk lange regels in de editor en verdeel ze zo nodig over twee dia’s. De grens is 100 dia’s.

Je mag maximaal 256 KiB tekst gebruiken. Geef een nieuwe uitvoernaam op. Met `-` lees je uit de standaardinvoer of schrijf je naar de standaarduitvoer. In dat laatste geval kiest de shell wat er met de uitvoer gebeurt. Gebruik een bestandsnaam als de omzetter moet controleren of de naam vrij is.

## Zelf bouwen vanuit de broncode

Gebruik een kopie van de repository of het [MCP-bronpakket](https://github.com/Jasonmohab-ali/gratis-presentaties/releases/download/v0.2.0/gratis-presentaties-mcp.tar.gz). Op Ubuntu heb je Node.js 24, npm, Clang en de gebruikelijke C-ontwikkelbestanden nodig voor de bouw. Werk vanuit de hoofdmap met `MCP.md`.

```sh
npm ci --prefix mcp/scriptc --include=dev --include=optional --ignore-scripts
npm run typecheck --prefix mcp/scriptc
npm run coverage --prefix mcp/scriptc
npm run build --prefix mcp/scriptc
npm test --prefix mcp/scriptc
mcp/scriptc/dist/kantoor-pptx --help
```

[scriptc 0.6.0](https://github.com/vercel-labs/scriptc/tree/v0.6.0) compileert de TypeScript-code met `--tier static-only` en `--node-islands off`. In `mcp/scriptc/dist` staan de executable en de licentieteksten van de runtime. De tests vergelijken de uitvoer van TypeScript en het native programma.

## Gebruik met de editor en MCP

De webapp en de grafische Linux-app voeren dezelfde omzetter uit in hun lokale webweergave. De Linux-app gebruikt [Vercel Labs Native](https://github.com/vercel-labs/native). De commandoregelversie is naar machinecode gecompileerd. In het geïnstalleerde Linux-pakket werkt ook `gratis-presentaties --omzetten voorbeeld.md Buurtmarkt.pptx` als het invoerbestand in de huidige map staat.

De [xmcp-server](MCP.md) blijft onder Node.js 24 draaien. Na de bouw vindt de functie `pptx_van_markdown` het native programma automatisch in `mcp/scriptc/dist`. De server geeft alleen de invoertekst door en bewaart de resulterende bytes onder een nieuwe naam in de gekozen werkmap. Als de executable ontbreekt, gebruikt de server dezelfde TypeScript-bron. Kijk in het antwoord bij `omzetter` of `scriptc` of `TypeScript` is gebruikt.
