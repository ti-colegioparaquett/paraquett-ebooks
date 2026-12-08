# Notas do episódio — Conversas Paraquett, Episódio 1

## Meu filho só fica no quarto

Você bate na porta do quarto e a resposta é só um “hum”? Neste primeiro episódio do **Conversas Paraquett**, a diretora do Colégio Paraquett e um(a) convidado(a) conversam sobre o guia *Meu filho só fica no quarto*: por que crianças e adolescentes se fecham no quarto, como diferenciar uma fase de um sinal de alerta e o que a família pode testar ainda esta semana para se reaproximar, com menos brigas.

**Duração real:** 12min57s (777,4 s, medida com `ffprobe` no arquivo normalizado).

### Neste episódio

- Por que eles se fecham no quarto: crescimento, celular e outras causas possíveis.
- É fase ou é sinal de alerta? Olhar o conjunto: amizades, escola, sono, alimentação, humor e interesses.
- Comece por você: o teste de três dias para os adultos e o “cantinho do celular”.
- Como conversar sem brigar: frases que fecham e frases que abrem a porta.
- Dicas para atrair a atenção do seu filho, dentro e fora de casa.
- Combinados de celular em família: como criar junto, escrever e revisar.
- O plano de sete dias para a reaproximação.
- Quando procurar ajuda e onde buscar apoio.

### Para testar esta semana

- Escolha **uma** frase da coluna “abrem a porta” e use no próximo encontro com seu filho, sem cobrar resposta.
- Faça um convite curto: “Vem tomar um café comigo dez minutos?”.
- Combine um momento sem celular na mesa, para todos, inclusive os adultos.

### Onde buscar apoio (como citado no guia)

- Escola: coordenação e orientação educacional.
- Pediatra ou médico de família.
- SUS: UBS e CAPSi.
- Faculdades de psicologia com atendimento gratuito ou a preço social.
- **CVV:** ligação gratuita pelo **188**, 24 horas, ou cvv.org.br.
- **Emergência:** SAMU **192**.

*Este episódio traz orientações gerais e não substitui a avaliação de um profissional de saúde.*

### Fontes citadas no guia

Sociedade Brasileira de Pediatria: manual “Saúde de Crianças e Adolescentes na Era Digital” e documento “#Menos Telas #Mais Saúde – Atualização 2024” (sbp.com.br). Governo Federal: Guia sobre usos de dispositivos digitais por crianças e adolescentes (gov.br/secom). CVV – Centro de Valorização da Vida (cvv.org.br).

### Créditos

- Apresentação: Diretora do Colégio Paraquett e Convidado(a).
- Roteiro baseado no guia *Meu filho só fica no quarto*, uma publicação do Colégio Paraquett.
- Identidade sonora prevista: três notas suaves, timbre de piano, encerramento breve (ainda não incluída no áudio).

---

## Ficha técnica (uso interno, não publicar)

- **Status:** prévia. Revisão humana pendente.
- **Vozes:** vozes sintéticas locais do macOS (comando `say`), adequadas só como prévia, não como versão final:
  - Diretora: **Luciana** (pt-BR).
  - Convidado(a): **Eddy (Português (Brasil))** (pt-BR).
  - Não há pessoa real por trás das vozes. Para a versão final, gravar com as pessoas reais (com consentimento de voz registrado em `rights.voice_consent`) ou com outra voz autorizada.
- **Texto:** 1.894 palavras faladas (Diretora 1.448, Convidado(a) 446), 73 falas. Ritmo medido: cerca de 146 palavras por minuto.
- **Arquivos:**
  - `output/podcast/episodio-01.mp3`: saída do `studio.py` (loudnorm interno a −19 LUFS, 48 kHz, mono).
  - `output/podcast/episodio-01-normalizado.mp3`: normalizado com `ffmpeg loudnorm` a −16 LUFS (TP −1,5), 44,1 kHz, mono, 128 kb/s. Medido: −16,3 LUFS integrado, LRA 4,8 LU, pico verdadeiro −2,5 dBFS.
  - `output/podcast/amostra-4-falas.mp3`: amostra das 4 primeiras falas (54 s).
- **Pronúncia:** “Paraquett” é sintetizado como “Paraquete” (mapa `providers.pronunciations` em `project.json`; a transcrição mantém a grafia original). Confirmar com o colégio a pronúncia correta (“e” aberto ou fechado).
- **Validação:** os trechos marcados **[VALIDAR]** em `mapa-fontes.md` (sinais de alerta, critério de duas semanas, lista de crise, tempo de tela) precisam de revisão de pediatra ou psicólogo antes de publicar.
- **Comandos:**
  ```
  python3 .tools/editorial-studio/scripts/studio.py audio editorial/podcast/project.json editorial/podcast/dialogue.json output/podcast/episodio-01.mp3
  ffmpeg -i output/podcast/episodio-01.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 44100 -c:a libmp3lame -b:a 128k output/podcast/episodio-01-normalizado.mp3
  ffprobe -v error -show_entries format=duration -of csv=p=0 output/podcast/episodio-01-normalizado.mp3
  ```
