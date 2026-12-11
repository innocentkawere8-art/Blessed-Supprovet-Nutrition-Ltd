'use strict';

const tls = require('node:tls');

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Email delivery is not configured (${name} is missing).`);
  return value;
}

function smtpSend({ to, replyTo, subject, text }) {
  const host = requiredEnv('SMTP_HOST');
  const port = Number(process.env.SMTP_PORT || 465);
  const user = requiredEnv('SMTP_USER');
  const pass = requiredEnv('SMTP_PASS');
  const from = process.env.SMTP_FROM || user;
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('SMTP_PORT is invalid.');
  if (/[\r\n]/.test(from) || /[\r\n]/.test(to) || /[\r\n]/.test(replyTo)) throw new Error('Invalid email header value.');

  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port, servername: host, rejectUnauthorized: true });
    let buffer = '';
    let waiter = null;
    let ended = false;
    const timeout = setTimeout(() => socket.destroy(new Error('SMTP connection timed out.')), 20000);
    const cleanup = () => { clearTimeout(timeout); socket.removeAllListeners('data'); };
    const fail = error => { if (ended) return; ended = true; cleanup(); socket.destroy(); reject(error); };
    socket.on('error', fail);
    socket.on('data', chunk => {
      buffer += chunk.toString('utf8');
      if (waiter) {
        const lines = buffer.split('\r\n');
        const complete = lines.filter(line => /^\d{3} /.test(line));
        if (complete.length) {
          const response = complete[complete.length - 1];
          buffer = lines.slice(lines.lastIndexOf(response) + 1).join('\r\n');
          const current = waiter; waiter = null; current(response);
        }
      }
    });

    const response = () => new Promise((res, rej) => {
      if (waiter) return rej(new Error('SMTP response handler is busy.'));
      waiter = line => res(line);
      if (buffer) socket.emit('data', Buffer.from(''));
    });
    const command = async (line, expected) => {
      socket.write(`${line}\r\n`);
      const result = await response();
      if (!result.startsWith(String(expected))) throw new Error(`SMTP server rejected a command (${result.slice(0, 3)}).`);
      return result;
    };

    (async () => {
      try {
        await new Promise((res, rej) => { socket.once('secureConnect', res); socket.once('error', rej); });
        let greeting = await response();
        if (!greeting.startsWith('220')) throw new Error('SMTP server did not accept the connection.');
        await command('EHLO blessedsupprovetnutritionltd.com', 250);
        await command('AUTH LOGIN', 334);
        await command(Buffer.from(user).toString('base64'), 334);
        await command(Buffer.from(pass).toString('base64'), 235);
        await command(`MAIL FROM:<${from}>`, 250);
        await command(`RCPT TO:<${to}>`, 250);
        await command('DATA', 354);
        const safeSubject = subject.replace(/[\r\n]/g, ' ').slice(0, 180);
        const body = text.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..');
        const message = [
          `From: Blessed Supprovet Website <${from}>`,
          `To: ${to}`,
          `Reply-To: ${replyTo}`,
          `Subject: ${safeSubject}`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=UTF-8',
          'Content-Transfer-Encoding: 8bit',
          '', body, '.'
        ].join('\r\n');
        socket.write(`${message}\r\n`);
        const accepted = await response();
        if (!accepted.startsWith('250')) throw new Error(`SMTP server did not accept the email (${accepted.slice(0, 3)}).`);
        await command('QUIT', 221);
        ended = true; cleanup(); socket.end(); resolve();
      } catch (error) { fail(error); }
    })();
  });
}

module.exports = { smtpSend };
