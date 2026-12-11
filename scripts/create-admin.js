'use strict';

require('dotenv').config();

const readline = require('node:readline');
const { openDatabase } = require('../backend/database');
const { hashPassword } = require('../backend/auth');

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, answer => {
    rl.close();
    resolve(answer.trim());
  }));
}

function askHidden(question) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      return reject(new Error('Run this command in the VS Code terminal so the password can be entered without being displayed.'));
    }

    let value = '';
    const finish = (error) => {
      input.removeListener('data', onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = chunk => {
      for (const character of chunk) {
        if (character === '\u0003') return finish(new Error('Admin setup cancelled.'));
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u007f' || character === '\b') value = value.slice(0, -1);
        else if (character >= ' ' && character !== '\u001b') value += character;
      }
    };

    process.stdout.write(question);
    input.setEncoding('utf8');
    input.setRawMode(true);
    input.resume();
    input.on('data', onData);
  });
}

async function main() {
  const email = (await ask('Administrator email: ')).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 160) {
    throw new Error('Enter a valid email address (maximum 160 characters).');
  }

  const password = await askHidden('Create a strong password (minimum 14 characters): ');
  if (password.length < 14 || password.length > 128) {
    throw new Error('The password must contain between 14 and 128 characters.');
  }
  const confirmation = await askHidden('Confirm the password: ');
  if (password !== confirmation) throw new Error('The passwords do not match. No account was created.');

  const { db } = openDatabase();
  try {
    const existing = db.prepare('SELECT id FROM admin_users WHERE email = ?').get(email);
    if (existing) throw new Error('An administrator with that email already exists.');
    const credentials = await hashPassword(password);
    db.prepare('INSERT INTO admin_users (email, password_salt, password_hash) VALUES (?, ?, ?)')
      .run(email, credentials.salt, credentials.hash);
    console.log('\nAdministrator account created successfully.');
    console.log('Open /admin in your browser to sign in.');
    console.log('The password was not saved in a file or displayed. Keep it in a trusted password manager.');
  } finally {
    db.close();
  }
}

main().catch(error => {
  console.error(`Admin setup stopped: ${error.message}`);
  process.exitCode = 1;
});
