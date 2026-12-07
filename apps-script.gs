// BrainWorks Treinos da Mente: gravação dos treinos numa planilha Google.
// 1) Troque a senha abaixo por uma senha sua (é a "senha de leitura" do Painel do profissional).
// 2) Salve, depois Implantar > Nova implantação > App da Web.
//    Executar como: Eu. Quem pode acessar: Qualquer pessoa.
// 3) Copie o endereço da implantação e cole em CFG.endpoint no index.html.
const SENHA = 'TROQUE-ESTA-SENHA';
const ABA = 'Registros';

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    sh.appendRow(['data_hora', 'paciente', 'area', 'modulo', 'nivel', 'duracao_s', 'acertos', 'tentativas', 'observacao']);
  }
  return sh;
}

// Corta o texto recebido e impede que a planilha o leia como fórmula.
function texto_(v, max) {
  const s = String(v || '').slice(0, max);
  return /^\s*[=+\-@]/.test(s) ? "'" + s : s;
}

// Recebe um treino concluído enviado pelo site do paciente.
function doPost(e) {
  try {
    const r = JSON.parse(e.postData.contents);
    aba_().appendRow([
      texto_(r.t, 40), texto_(r.p, 60), texto_(r.a, 60),
      texto_(r.m, 60), texto_(r.d, 20),
      Number(r.s) || 0, Number(r.k) || 0, Number(r.n) || 0, texto_(r.o, 80)
    ]);
  } catch (err) {}
  return ContentService.createTextOutput('ok');
}

// Entrega os registros ao Painel do profissional, só com a senha correta.
function doGet(e) {
  const saida = ContentService.createTextOutput().setMimeType(ContentService.MimeType.JSON);
  if (!e.parameter.token || e.parameter.token !== SENHA) {
    return saida.setContent(JSON.stringify({ erro: 'senha' }));
  }
  const v = aba_().getDataRange().getValues().slice(1);
  return saida.setContent(JSON.stringify(v.map(r => ({
    t: r[0], p: r[1], a: r[2], m: r[3], d: r[4], s: r[5], k: r[6], n: r[7], o: r[8]
  }))));
}
