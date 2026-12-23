# Saldo — Painel pessoal de investimentos

Painel estático para publicar no Netlify. Não precisa de processo de build.

## Publicar no Netlify
1. Extraia `saldo-netlify.zip`.
2. Entre em https://app.netlify.com/ e faça login.
3. Arraste a pasta `painel-investimentos` para a área de deploy manual do Netlify.
4. Em **Site configuration → Environment variables**, adicione `BRAPI_TOKEN` com seu token da brapi.
5. Faça um novo deploy. A função segura `/.netlify/functions/quotes` consulta a API sem expor o token no navegador.

## Persistência: leia antes de usar
O site salva automaticamente no `localStorage` do navegador. Isso mantém os dados quando você fecha e abre o site novamente **no mesmo navegador e dispositivo**, desde que não limpe os dados do site.
- Para trocar de computador/navegador, use **Exportar backup** e depois **Importar backup**.
- O armazenamento local não é uma base de dados em nuvem e não sincroniza entre dispositivos. Para persistência multi-dispositivo, será necessário conectar um banco como Supabase e configurar credenciais/políticas.

## Cotações
Com `BRAPI_TOKEN` configurado no Netlify, o painel tenta consultar preços de ativos compatíveis a cada 10 segundos enquanto a página estiver aberta. A função intermediária mantém o token no servidor. A disponibilidade depende da cobertura, limites e regras do plano da API. Não é cotação garantidamente em tempo real. Criptomoedas e ativos não cobertos podem exigir integração própria ou atualização manual.

## Dados iniciais
A carteira inicia com os valores visíveis na planilha de referência:
- MXRF11: 130 cotas, preço de referência R$ 8,77, provento informado R$ 0,095/cota/mês.
- RZAG11: 100 cotas, preço de referência R$ 7,53, provento informado R$ 0,12/cota/mês.
- VGHF11, GARE11 e KNSC11: cadastrados sem quantidade, com os preços e proventos de referência exibidos na planilha.

**Atenção:** como a imagem não informa o preço médio real de aquisição, os ativos iniciais usam o preço atual como custo-base inicial. Edite o ativo e informe seu preço médio real para que lucro/prejuízo não fique distorcido. Proventos mensais são projeções com base nos valores digitados, não promessa de rendimento.

## Recursos
- Cadastro e edição de ativos.
- Compra/aporte e retirada/venda com validação de saldo de cotas.
- Cálculo de patrimônio, custo estimado, resultado e proventos mensais/anuais.
- Gráfico de distribuição da carteira.
- Histórico das movimentações.
- Salvamento automático local, exportação e importação de backup.
