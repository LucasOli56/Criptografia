Criptografia (AES-GCM + PBKDF2)

Como usar

- Abra o arquivo `index.html` no seu navegador (não precisa de servidor).
- Digite uma senha segura.
- Para texto: cole no campo "Texto / Entrada" e clique em "Criptografar".
- O resultado aparece como base64 no campo direito — copie, salve ou envie.
- Para descriptografar: cole o base64 no campo direito, informe a senha e clique em "Descriptografar".
- Para arquivos: selecione um arquivo, clique em "Criptografar arquivo". O arquivo baixado conterá a representação base64.
- Para descriptografar um arquivo gerado por esta ferramenta, selecione-o e clique em "Descriptografar arquivo (base64)".

Observações de segurança

- Use senhas fortes e diferentes para cada uso.
- Este é um exemplo educativo: para produção, considere revisar parâmetros (iterações do PBKDF2), políticas de armazenamento de senhas e análise de ameaça.
