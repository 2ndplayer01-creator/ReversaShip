# Produção local pública com Cloudflare Tunnel (experimental)

A integração foi verificada em testes locais, com HTTPS simulado. Ainda não foi homologada em um domínio público real. Comece com um site de teste, sem dados sensíveis. Não há telemetria adicionada pelo ReversaShip; ao ligar, o conector comunica-se com a Cloudflare e o app verifica o endereço HTTPS escolhido.

A produção local só serve arquivos estáticos já construídos e revisados. Não expõe o backend, as pastas de desenvolvimento ou o banco. O ReversaShip só inicia o conector quando você autoriza o domínio, a versão e a porta mostrados na tela.

## Antes de começar

- Coloque o `cloudflared.exe` oficial na pasta privada `cloudflare-tunnels` do perfil do ReversaShip. O app não executa arquivos encontrados no PATH e não instala o utilitário.
- Use um [túnel nomeado gerenciado localmente](https://developers.cloudflare.com/tunnel/features/locally-managed-tunnels/create-local-tunnel/), com um domínio dedicado. Configure o DNS para esse túnel pela Cloudflare. O ReversaShip não cria túnel, DNS ou credenciais na sua conta.
- Coloque **somente** o arquivo JSON de credencial desse túnel em `cloudflare-tunnels/<domínio>.json`, dentro do perfil privado do ReversaShip (mesma pasta de `workspace.json`). Por exemplo, `cloudflare-tunnels/site.exemplo.com.json`. Preserve as permissões do seu usuário Windows; não envie o arquivo para um repositório ou compartilhe-o. Não use token, certificado geral `cert.pem` ou pasta do projeto para isso.
- Não execute o mesmo túnel em outro serviço ou PC. O aplicativo só controla o processo que ele abriu.

## No ReversaShip

1. Em **Trabalho → Preparar deploy → Deploy local**, escreva `Cloudflare Tunnel` no campo do túnel. Ele começa em branco; **Me ajude a responder** continua opcional.
2. Prepare a pasta pública da versão com o domínio configurado e uma porta de produção exclusiva. Inicie o site no PC.
3. Em **Consultar acesso externo**, confira versão, serviço local e endereço HTTPS. Clique em **Autorizar e ligar túnel**.
4. O estado só exibe **ativo e verificado por HTTPS** se o domínio entregar uma prova temporária emitida pela revisão local autorizada. A configuração gerada publica somente esse domínio e responde 404 para as demais rotas de entrada. Se a verificação inicial falhar, o conector é desligado.
5. Antes de mudar a revisão ou desligar o site, desligue o túnel. Se o HTTPS deixar de responder, consulte o estado: o conector poderá estar em execução sem acesso confirmado. Desligar revoga imediatamente a rota da revisão e só confirma que o conector parou depois que o processo encerra. Sair do aplicativo revoga a rota e desliga o conector próprio; o cadastro DNS continua na Cloudflare.

Com Cloudflare Access ou outro controle na frente do site, a verificação anônima pode ser recusada. O app não envia credenciais HTTP nem desativa essas proteções. Nessa situação, não informa que o túnel está ativo.

