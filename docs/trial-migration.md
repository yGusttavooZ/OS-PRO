# Migração do vencimento dos períodos de teste

A aplicação passa a gravar a data de vencimento do teste em dois formatos:
- `trial_ends_at`: texto ISO, mantido para compatibilidade com a interface atual.
- `trial_ends_at_timestamp`: Timestamp do Firestore, usado pelas regras de segurança.

As empresas existentes devem receber o novo campo com o mesmo instante já armazenado em `trial_ends_at`. O script não recalcula nem prorroga o período.

## Sequência de implantação

1. Faça backup dos dados do Firestore.
2. Execute primeiro a prévia, sem gravar alterações:
   `npm run migrate:trial-timestamps`
3. Confira os IDs e datas exibidos e confirme que correspondem aos vencimentos existentes.
4. Com credenciais administrativas adequadas, execute a migração:
   `npm run migrate:trial-timestamps -- --apply`
5. Confirme no Firestore que todas as contas com `status: "trial"` possuem `trial_ends_at_timestamp`.
6. Somente então publique as regras do Firestore e a versão da aplicação que bloqueia testes vencidos.

O script não altera o status, o plano, o preço, os dados das empresas nem o valor de `trial_ends_at`. Ele apenas acrescenta o Timestamp equivalente. Contas sem uma data válida são informadas e fazem o script encerrar com erro, impedindo que uma prévia incompleta seja tratada como aprovação.

**Importante:** a migração não foi executada por esta alteração de código. Não publique as novas regras antes de concluí-la e verificar os registros, pois contas antigas sem o campo Timestamp perderão o acesso operacional.
