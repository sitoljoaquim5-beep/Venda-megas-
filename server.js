// ===== IMPORTS =====
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const multer = require('multer');
const fs = require('fs');

const app = express();

// ===== CONFIGURAÇÃO UPLOAD =====
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// ===== MIDDLEWARE =====
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use('/uploads', express.static('uploads'));

// ===== ARQUIVO DE PEDIDOS =====
const DATA_FILE = 'pedidos.json';
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]');

// ===== SENHA ADMIN =====
const ADMIN_PASSWORD = '1234'; // altera para uma senha segura

// ===== PÁGINA PRINCIPAL =====
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// ===== RECEBER PEDIDO =====
app.post('/pedido', upload.single('comprovativo'), (req, res) => {
  const pedidos = JSON.parse(fs.readFileSync(DATA_FILE));
  const novoPedido = {
    id: Date.now(),
    pacote: req.body.pacote,
    numero: req.body.numero,
    comprovativo: req.file ? req.file.filename : null,
    status: 'Em análise'
  };
  pedidos.push(novoPedido);
  fs.writeFileSync(DATA_FILE, JSON.stringify(pedidos, null, 2));
  res.send('<h2>Pedido enviado com sucesso ✅</h2><a href="/">Voltar</a>');
});

// ===== LOGIN ADMIN =====
app.get('/admin', (req, res) => {
  res.send(`
    <h2>Login Administrador</h2>
    <form method="POST" action="/admin">
      <input type="password" name="senha" placeholder="Senha do admin" required />
      <button type="submit">Entrar</button>
    </form>
  `);
});

app.post('/admin', (req, res) => {
  const senha = req.body.senha;
  if (senha === ADMIN_PASSWORD) {
    const pedidos = JSON.parse(fs.readFileSync(DATA_FILE));
    let html = '<h1>Painel do Administrador</h1>';

    pedidos.forEach(p => {
      html += `
        <div style="border:1px solid #ccc; padding:10px; margin:10px;">
          <p><b>Pacote:</b> ${p.pacote}</p>
          <p><b>Número:</b> ${p.numero}</p>
          <p><b>Status:</b> ${p.status}</p>
          ${p.comprovativo ? `<a href="/uploads/${p.comprovativo}" target="_blank">Ver comprovativo</a>` : ''}
        </div>
      `;
    });

    res.send(html);
  } else {
    res.send('<h2>Senha incorreta ❌</h2><a href="/admin">Tentar novamente</a>');
  }
});

// ===== INICIAR SERVIDOR =====
app.listen(3000, () => {
  console.log('Servidor rodando em http://localhost:3000');
});
