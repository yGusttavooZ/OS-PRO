// Mensagens amigáveis (pt-BR) para os erros mais comuns do Firebase Auth.
// Nunca mostramos err.message cru: ele vem em inglês/técnico e, em alguns
// códigos, revelaria se um e-mail existe na base.
const MESSAGES = {
  // Credencial inválida: mesma mensagem para e-mail inexistente e senha
  // errada, para não revelar se a conta existe.
  "auth/invalid-credential": "E-mail ou senha inválidos. Confira os dados e tente de novo.",
  "auth/user-not-found": "E-mail ou senha inválidos. Confira os dados e tente de novo.",
  "auth/wrong-password": "E-mail ou senha inválidos. Confira os dados e tente de novo.",
  "auth/invalid-email": "Esse e-mail não parece válido. Confira e tente de novo.",
  "auth/user-disabled": "Esta conta foi desativada. Fale com o administrador da sua empresa.",
  "auth/too-many-requests":
    "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo — ou redefina sua senha.",
  "auth/network-request-failed":
    "Sem conexão com o servidor. Confira sua internet e tente de novo.",
  "auth/popup-closed-by-user": "A janela do Google foi fechada antes de concluir. Tente de novo quando quiser.",
  "auth/cancelled-popup-request": "A janela do Google foi fechada antes de concluir. Tente de novo quando quiser.",
  "auth/popup-blocked":
    "Seu navegador bloqueou a janela do Google. Permita pop-ups para este site e tente de novo.",
  "auth/account-exists-with-different-credential":
    "Este e-mail já tem conta com outro método de acesso. Entre com e-mail e senha.",
  "auth/operation-not-allowed": "Este método de acesso não está disponível no momento.",
  "auth/internal-error": "Algo deu errado do nosso lado. Tente de novo em instantes.",
};

export function friendlyAuthError(err, fallback = "Não foi possível entrar. Tente de novo.") {
  const code = err && typeof err === "object" ? err.code : undefined;
  return (code && MESSAGES[code]) || fallback;
}
