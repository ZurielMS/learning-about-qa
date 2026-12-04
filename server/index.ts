import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { getDb } from './db.js';
import {
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  requireAuth,
  setSessionCookie,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.js';
import { createSandboxRouter } from './sandbox.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '1mb' }));

// Healthcheck for Render and local checks
app.get('/api/health', async (_req, res) => {
  try {
    const db = await getDb();
    res.json({ ok: true, db: db.kind, uptime: process.uptime() });
  } catch (err) {
    res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'DB error' });
  }
});

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, targetLevel } = req.body ?? {};
  const cleanName = typeof name === 'string' ? name.trim() : '';
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (cleanName.length < 2) {
    res.status(400).json({ error: 'Ingresa tu nombre (mínimo 2 caracteres).' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    return;
  }
  if (cleanPassword.length < 6) {
    res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    return;
  }

  try {
    const db = await getDb();
    const existing = await db.findUserByEmail(cleanEmail);
    if (existing) {
      res.status(409).json({ error: 'Ya existe una cuenta registrada con ese correo.' });
      return;
    }

    const user = await db.createUser({
      id: crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      password_hash: hashPassword(cleanPassword),
      target_level: typeof targetLevel === 'string' ? targetLevel : 'senior',
      created_at: new Date().toISOString(),
    });

    const token = createSessionToken(user.id, user.email);
    setSessionCookie(res, token);
    res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        targetLevel: user.target_level,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error al registrar.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const cleanPassword = typeof password === 'string' ? password : '';

  if (!cleanEmail || !cleanPassword) {
    res.status(400).json({ error: 'Ingresa tu correo y contraseña.' });
    return;
  }

  try {
    const db = await getDb();
    const user = await db.findUserByEmail(cleanEmail);
    if (!user || !verifyPassword(cleanPassword, user.password_hash)) {
      res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
      return;
    }

    const token = createSessionToken(user.id, user.email);
    setSessionCookie(res, token);
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        targetLevel: user.target_level,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error al iniciar sesión.' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const cleanEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    return;
  }
  if (cleanEmail === 'demo@learningqa.dev') {
    res.status(400).json({
      error: 'La cuenta demo pública no puede cambiar su contraseña. Registra tu propia cuenta para probar la recuperación.',
    });
    return;
  }

  try {
    const db = await getDb();
    const user = await db.findUserByEmail(cleanEmail);
    const resendKey = process.env.RESEND_API_KEY;

    if (!user) {
      if (resendKey) {
        res.json({
          ok: true,
          sentViaEmail: true,
          message: 'Si el correo está registrado, enviamos un código de recuperación.',
        });
        return;
      }
      res.status(404).json({ error: 'No encontramos ninguna cuenta registrada con ese correo.' });
      return;
    }

    const code = String(crypto.randomInt(100000, 999999));
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await db.createPasswordReset({
      id: crypto.randomUUID(),
      user_id: user.id,
      code_hash: codeHash,
      expires_at: expiresAt,
      created_at: new Date().toISOString(),
    });

    if (resendKey) {
      const fromEmail = process.env.RESEND_FROM || 'Learning About QA <onboarding@resend.dev>';
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [user.email],
          subject: 'Código de recuperación - Learning About QA',
          html: `<p>Hola ${user.name},</p><p>Tu código de recuperación es: <strong>${code}</strong></p><p>Expira en 15 minutos.</p>`,
        }),
      });
      if (!mailRes.ok) {
        res.status(502).json({ error: 'No se pudo enviar el correo de recuperación.' });
        return;
      }
      res.json({
        ok: true,
        sentViaEmail: true,
        message: 'Enviamos un código de 6 dígitos a tu correo electrónico.',
      });
      return;
    }

    res.json({
      ok: true,
      sentViaEmail: false,
      demoCode: code,
      message: 'Código generado (modo sin servidor SMTP configurado).',
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error generando recuperación.' });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  const cleanEmail = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const cleanCode = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
    return;
  }
  if (!/^\d{6}$/.test(cleanCode)) {
    res.status(400).json({ error: 'Ingresa el código de 6 dígitos.' });
    return;
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'La nueva contraseña debe tener al menos 6 caracteres.' });
    return;
  }

  try {
    const db = await getDb();
    const user = await db.findUserByEmail(cleanEmail);
    if (!user) {
      res.status(400).json({ error: 'Código inválido o expirado.' });
      return;
    }

    const codeHash = crypto.createHash('sha256').update(cleanCode).digest('hex');
    const valid = await db.consumePasswordReset(user.id, codeHash);
    if (!valid) {
      res.status(400).json({ error: 'El código es incorrecto o ya expiró. Solicita uno nuevo.' });
      return;
    }

    await db.updateUserPassword(user.id, hashPassword(newPassword));
    res.json({
      ok: true,
      message: '¡Contraseña actualizada! Ya puedes iniciar sesión con tu nueva contraseña.',
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error restableciendo contraseña.' });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const db = await getDb();
    const user = await db.findUserById(req.authUser!.id);
    if (!user) {
      clearSessionCookie(res);
      res.status(401).json({ error: 'Usuario no encontrado.' });
      return;
    }
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        targetLevel: user.target_level,
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error de sesión.' });
  }
});

// Progress routes (per authenticated user)
app.get('/api/progress', requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const db = await getDb();
    const rows = await db.getProgressByUser(req.authUser!.id);
    res.json({ items: rows });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error cargando progreso.' });
  }
});

app.put('/api/progress/:lessonId', requireAuth, async (req: AuthenticatedRequest, res) => {
  const rawLessonId = req.params.lessonId;
  const lessonId = Array.isArray(rawLessonId) ? rawLessonId[0] : rawLessonId;
  const { completed, exerciseCompleted, quizScore, notes } = req.body ?? {};

  if (!lessonId || lessonId.length > 100) {
    res.status(400).json({ error: 'lessonId inválido.' });
    return;
  }

  try {
    const db = await getDb();
    const existingList = await db.getProgressByUser(req.authUser!.id);
    const existing = existingList.find((item) => item.lesson_id === lessonId);

    const saved = await db.upsertProgress({
      user_id: req.authUser!.id,
      lesson_id: lessonId,
      completed: typeof completed === 'boolean' ? completed : existing?.completed ?? false,
      exercise_completed:
        typeof exerciseCompleted === 'boolean'
          ? exerciseCompleted
          : existing?.exercise_completed ?? false,
      quiz_score:
        typeof quizScore === 'number'
          ? Math.max(0, Math.min(100, Math.round(quizScore)))
          : existing?.quiz_score ?? null,
      notes: typeof notes === 'string' ? notes.slice(0, 4000) : existing?.notes ?? '',
    });

    res.json({ item: saved });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Error guardando progreso.' });
  }
});

// Interactive QA Sandbox APIs
app.use('/api/sandbox', createSandboxRouter());

// Serve built frontend in production (or whenever dist exists)
const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  const db = await getDb();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[server] Learning About QA corriendo en http://localhost:${PORT} (DB: ${db.kind})`);
  });
}

start().catch((err) => {
  console.error('[server] Error fatal al iniciar:', err);
  process.exit(1);
});
