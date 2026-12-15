const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const JWT_SECRET = 'creme_galactico_chave_secreta_2026';
const DB_PATH = path.join(__dirname, 'database', 'db.json');

// Libera acesso do Front-end (React/Vite) e aceita imagens Base64 de até 10MB
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Funções auxiliares de leitura e escrita no db.json
function lerBanco() {
  const conteudo = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(conteudo);
}

function salvarBanco(dados) {
  fs.writeFileSync(DB_PATH, JSON.stringify(dados, null, 2), 'utf-8');
}

// Middleware para proteger rotas exclusivas de Administrador
function verificarAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ mensagem: 'Token não fornecido.' });
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ mensagem: 'Acesso restrito a administradores.' });
    }
    req.usuario = decoded;
    next();
  } catch {
    return res.status(401).json({ mensagem: 'Token inválido ou expirado.' });
  }
}

// ==========================================
// 1. ROTAS DE AUTENTICAÇÃO (/api/auth)
// ==========================================

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const banco = lerBanco();

  const emailLimpo = String(email || '').trim().toLowerCase();
  const usuario = banco.usuarios.find(
    (u) => u.email.toLowerCase() === emailLimpo && u.password === password
  );

  if (!usuario) {
    return res.status(401).json({ mensagem: 'E-mail ou senha inválidos.' });
  }

  const accessToken = jwt.sign(
    { id: usuario.id, email: usuario.email, role: usuario.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return res.json({
    accessToken,
    user: {
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      role: usuario.role,
    },
  });
});

app.post('/api/auth/register', (req, res) => {
  const {
    nome,
    email,
    senha,
    telefone,
    dataNascimento,
    cep,
    endereco,
    numero,
    bairro,
    complemento,
  } = req.body;

  const banco = lerBanco();
  const emailLimpo = String(email || '').trim().toLowerCase();

  const jaExiste = banco.usuarios.some(
    (u) => u.email.toLowerCase() === emailLimpo
  );

  if (jaExiste) {
    return res.status(400).json({ mensagem: 'Este e-mail já está cadastrado.' });
  }

  const novoUsuario = {
    id: Date.now(),
    nome: String(nome || '').trim(),
    email: emailLimpo,
    password: senha,
    role: 'cliente',
    telefone,
    dataNascimento,
    cep,
    endereco,
    numero,
    bairro,
    complemento,
  };

  banco.usuarios.push(novoUsuario);
  salvarBanco(banco);

  const accessToken = jwt.sign(
    { id: novoUsuario.id, email: novoUsuario.email, role: novoUsuario.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return res.status(201).json({
    accessToken,
    user: {
      id: novoUsuario.id,
      nome: novoUsuario.nome,
      email: novoUsuario.email,
      role: novoUsuario.role,
    },
  });
});

// ==========================================
// 2. ROTAS DE PRODUTOS (/api/produtos)
// ==========================================

app.get('/api/produtos', (req, res) => {
  const banco = lerBanco();
  return res.json(banco.produtos);
});

app.post('/api/produtos', verificarAdmin, (req, res) => {
  const {
    nome,
    preco,
    categoriaId,
    descricao,
    descricaoLonga,
    imagem,
    imagemBase64,
    alt,
  } = req.body;
  const banco = lerBanco();

  const nomeLimpo = String(nome || '').trim();

  const novoProduto = {
    id: Date.now(),
    nome: nomeLimpo,
    descricao: String(descricao || '').trim(),
    descricaoLonga: String(descricaoLonga || '').trim(),
    preco: String(preco || 'R$ 0,00'),
    imagem: imagem || imagemBase64 || '',
    alt: String(alt || nomeLimpo).trim(),
    categoriaId,
  };

  banco.produtos.push(novoProduto);
  salvarBanco(banco);

  return res.status(201).json(novoProduto);
});

app.delete('/api/produtos/:id', verificarAdmin, (req, res) => {
  const id = Number(req.params.id);
  const banco = lerBanco();

  const tamanhoAntes = banco.produtos.length;
  banco.produtos = banco.produtos.filter((p) => p.id !== id);

  if (banco.produtos.length === tamanhoAntes) {
    return res.status(404).json({ mensagem: 'Produto não encontrado.' });
  }

  salvarBanco(banco);
  return res.status(204).send();
});

// ==========================================
// 3. ROTAS DE PEDIDOS E AVALIAÇÕES
// ==========================================

app.post('/api/pedidos', (req, res) => {
  const { cliente, total, pagamento, itensResumo } = req.body;
  const banco = lerBanco();

  const novoPedido = {
    codigo: `CG-${Math.floor(1000 + Math.random() * 9000)}`,
    cliente,
    total,
    pagamento,
    itensResumo,
    status: 'Preparando na Nave',
    criadoEm: new Date().toISOString(),
  };

  banco.pedidos.push(novoPedido);
  salvarBanco(banco);

  return res.status(201).json(novoPedido);
});

app.get('/api/pedidos/ativo', (req, res) => {
  const banco = lerBanco();
  const ultimo = banco.pedidos[banco.pedidos.length - 1] || null;
  return res.json(ultimo);
});

app.get('/api/avaliacoes', (req, res) => {
  const banco = lerBanco();
  return res.json(banco.avaliacoes);
});

app.post('/api/avaliacoes', (req, res) => {
  const banco = lerBanco();
  const novaAvaliacao = {
    id: Date.now(),
    ...req.body,
    criadoEm: new Date().toISOString(),
  };

  banco.avaliacoes.push(novaAvaliacao);
  salvarBanco(banco);

  return res.status(201).json(novaAvaliacao);
});

app.put('/api/avaliacoes/:id', (req, res) => {
  const id = Number(req.params.id);
  const { nota, notaEntregador, texto, detalhe } = req.body;
  const banco = lerBanco();

  const indice = banco.avaliacoes.findIndex((a) => Number(a.id) === id);
  if (indice === -1) {
    return res.status(404).json({ mensagem: 'Avaliação não encontrada.' });
  }

  banco.avaliacoes[indice] = {
    ...banco.avaliacoes[indice],
    nota: Number(nota) || banco.avaliacoes[indice].nota,
    notaEntregador: notaEntregador
      ? Number(notaEntregador)
      : banco.avaliacoes[indice].notaEntregador,
    texto: texto || banco.avaliacoes[indice].texto,
    detalhe: detalhe || banco.avaliacoes[indice].detalhe,
    atualizadoEm: new Date().toISOString(),
  };

  salvarBanco(banco);
  return res.json(banco.avaliacoes[indice]);
});

app.delete('/api/avaliacoes/:id', (req, res) => {
  const id = Number(req.params.id);
  const banco = lerBanco();

  const tamanhoAntes = banco.avaliacoes.length;
  banco.avaliacoes = banco.avaliacoes.filter((a) => Number(a.id) !== id);

  if (banco.avaliacoes.length === tamanhoAntes) {
    return res.status(404).json({ mensagem: 'Avaliação não encontrada.' });
  }

  salvarBanco(banco);
  return res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`🚀 API Creme Galáctico rodando em http://localhost:${PORT}/api`);
});