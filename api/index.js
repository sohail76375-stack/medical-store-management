const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');
const { promisify } = require('util');

const scrypt = promisify(crypto.scrypt);

const DATA_KEYS = new Set([
  'districtMedicineHospitals',
  'districtMedicineMedicines',
  'districtMedicineOutflows'
]);

const LEGACY_USERS_KEY = 'districtMedicineUsers';

function parseValue(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function normalizeUsername(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidUsername(value) {
  return /^[a-zA-Z0-9._-]{3,40}$/.test(String(value || '').trim());
}

function isValidCnic(value) {
  return /^\d{13}$/.test(String(value || '').trim());
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 64);

  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  if (typeof stored !== 'string') return false;

  if (!stored.startsWith('scrypt$')) {
    return stored === password;
  }

  const parts = stored.split('$');
  if (parts.length !== 3) return false;

  try {
    const salt = Buffer.from(parts[1], 'hex');
    const expected = Buffer.from(parts[2], 'hex');
    const actual = await scrypt(password, salt, expected.length);

    return expected.length === actual.length &&
      crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function getIdentifier(body) {
  return String(
    body?.username ??
    body?.cnic ??
    body?.identifier ??
    ''
  ).trim();
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');

  try {
    const url = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) {
      return res.status(500).json({
        error: 'Server configuration is missing.'
      });
    }

    const supabase = createClient(url, serviceKey);

    const requestPath = String(req.url || '').split('?')[0];

    const statePathMatch = requestPath.match(
      /\/api\/state\/([^/]+)\/?$/
    );

    const key =
      (req.query && req.query.key) ||
      (statePathMatch
        ? decodeURIComponent(statePathMatch[1])
        : undefined);

    // ACCOUNT CHECK

    if (req.method === 'POST' && key === 'check-account') {
      const identifier = getIdentifier(req.body);

      const byCnic = isValidCnic(identifier);
      const byUsername = isValidUsername(identifier);

      if (!byCnic && !byUsername) {
        return res.status(400).json({
          error: 'Enter a valid username.'
        });
      }

      let query = supabase
        .from('app_users')
        .select('id')
        .limit(1);

      query = byCnic
        ? query.eq('cnic', identifier)
        : query.ilike('username', normalizeUsername(identifier));

      const { data, error } = await query;

      if (error) throw error;

      let found = Boolean(data?.length);

      if (!found && byCnic) {
        const { data: legacyRows, error: legacyError } =
          await supabase
            .from('medical_store_state')
            .select('state_value')
            .eq('state_key', LEGACY_USERS_KEY)
            .limit(1);

        if (legacyError) throw legacyError;

        let users = legacyRows?.length
          ? parseValue(legacyRows[0].state_value)
          : [];

        if (typeof users === 'string') {
          users = parseValue(users);
        }

        found = Array.isArray(users) &&
          users.some(user =>
            String(user?.cnic || '').trim() === identifier
          );
      }

      if (!found) {
        return res.status(404).json({
          error: 'No account was found.'
        });
      }

      return res.status(200).json({
        ok: true,
        available: true
      });
    }

    // RESET PASSWORD

    if (req.method === 'POST' && key === 'reset-password') {
      const identifier = getIdentifier(req.body);
      const newPassword = req.body?.newPassword;

      const byCnic = isValidCnic(identifier);
      const byUsername = isValidUsername(identifier);

      if (
        (!byCnic && !byUsername) ||
        typeof newPassword !== 'string' ||
        newPassword.length < 6
      ) {
        return res.status(400).json({
          error: 'Enter a valid username and a new password of at least 6 characters.'
        });
      }

      let query = supabase
        .from('app_users')
        .select('id')
        .limit(1);

      query = byCnic
        ? query.eq('cnic', identifier)
        : query.ilike('username', normalizeUsername(identifier));

      const { data: accounts, error } = await query;

      if (error) throw error;

      if (accounts?.length) {
        const passwordHash = await hashPassword(newPassword);

        const { error: updateError } = await supabase
          .from('app_users')
          .update({ password_hash: passwordHash })
          .eq('id', accounts[0].id);

        if (updateError) throw updateError;

        return res.status(200).json({
          ok: true,
          message: 'Password reset successfully.'
        });
      }

      return res.status(404).json({
        error: 'No account was found.'
      });
    }

    // REGISTRATION - USERNAME BASED

    if (req.method === 'POST' && key === 'register') {
      const name = String(req.body?.name || '').trim();

      const username = normalizeUsername(
        req.body?.username
      );

      const password = req.body?.password;

      if (
        !name ||
        !isValidUsername(username) ||
        typeof password !== 'string' ||
        password.length < 6
      ) {
        return res.status(400).json({
          error: 'Enter a name, a valid username (3-40 characters), and a password of at least 6 characters.'
        });
      }

      const { data: existing, error: checkError } =
        await supabase
          .from('app_users')
          .select('id')
          .ilike('username', username)
          .limit(1);

      if (checkError) throw checkError;

      if (existing?.length) {
        return res.status(409).json({
          error: 'This username is already registered.'
        });
      }

      const passwordHash = await hashPassword(password);

      const { data: created, error: createError } =
        await supabase
          .from('app_users')
          .insert({
            name: name,
            username: username,
            cnic: null,
            password_hash: passwordHash
          })
          .select('id,name,username')
          .single();

      if (createError) {
        if (createError.code === '23505') {
          return res.status(409).json({
            error: 'This username is already registered.'
          });
        }

        throw createError;
      }

      return res.status(201).json({
        ok: true,
        user: {
          name: created.name,
          username: created.username
        }
      });
    }

    // LOGIN - USERNAME AND OLD CNIC COMPATIBILITY

    if (req.method === 'POST' && key === 'login') {
      const identifier = getIdentifier(req.body);
      const password = req.body?.password;

      const byCnic = isValidCnic(identifier);
      const byUsername = isValidUsername(identifier);

      if (
        (!byCnic && !byUsername) ||
        typeof password !== 'string' ||
        !password
      ) {
        return res.status(400).json({
          error: 'Enter a valid username and password.'
        });
      }

      let query = supabase
        .from('app_users')
        .select('id,name,username,cnic,password_hash')
        .limit(1);

      query = byCnic
        ? query.eq('cnic', identifier)
        : query.ilike('username', normalizeUsername(identifier));

      const { data: accounts, error } = await query;

      if (error) throw error;

      if (accounts?.length) {
        const account = accounts[0];

        if (!await verifyPassword(
          password,
          account.password_hash
        )) {
          return res.status(401).json({
            error: 'Incorrect username or password.'
          });
        }

        const user = {
          name: account.name
        };

        if (account.username) {
          user.username = account.username;
        }

        if (account.cnic) {
          user.cnic = String(account.cnic).trim();
        }

        return res.status(200).json({
          ok: true,
          user
        });
      }

      // Support older CNIC-based accounts.

      if (byCnic) {
        const { data: legacyRows, error: legacyError } =
          await supabase
            .from('medical_store_state')
            .select('state_value')
            .eq('state_key', LEGACY_USERS_KEY)
            .limit(1);

        if (legacyError) throw legacyError;

        let users = legacyRows?.length
          ? parseValue(legacyRows[0].state_value)
          : [];

        if (typeof users === 'string') {
          users = parseValue(users);
        }

        if (!Array.isArray(users)) {
          return res.status(500).json({
            error: 'Legacy account data has an unexpected format.'
          });
        }

        const index = users.findIndex(user =>
          String(user.cnic || '').trim() === identifier
        );

        if (index >= 0) {
          const legacyUser = users[index];

          const oldPassword =
            legacyUser.password ??
            legacyUser.password_hash;

          if (!await verifyPassword(password, oldPassword)) {
            return res.status(401).json({
              error: 'Incorrect username or password.'
            });
          }

          const passwordHash = await hashPassword(password);

          const legacyUsername =
            `user_${identifier.slice(-6)}`;

          const { data: created, error: createError } =
            await supabase
              .from('app_users')
              .insert({
                name: String(legacyUser.name || 'Store User'),
                username: legacyUsername,
                cnic: identifier,
                password_hash: passwordHash
              })
              .select('id,name,username,cnic')
              .single();

          if (createError) throw createError;

          const remainingUsers = users.filter(
            (_, i) => i !== index
          );

          const { error: cleanupError } = await supabase
            .from('medical_store_state')
            .update({ state_value: remainingUsers })
            .eq('state_key', LEGACY_USERS_KEY);

          if (cleanupError) {
            console.error(cleanupError.message);
          }

          return res.status(200).json({
            ok: true,
            user: {
              name: created.name,
              username: created.username,
              cnic: String(created.cnic).trim()
            }
          });
        }
      }

      return res.status(401).json({
        error: 'Incorrect username or password.'
      });
    }

    // CHANGE PASSWORD

    if (req.method === 'POST' && key === 'change-password') {
      const identifier = getIdentifier(req.body);

      const currentPassword = req.body?.currentPassword;
      const newPassword = req.body?.newPassword;

      const byCnic = isValidCnic(identifier);
      const byUsername = isValidUsername(identifier);

      if (
        (!byCnic && !byUsername) ||
        typeof currentPassword !== 'string' ||
        typeof newPassword !== 'string' ||
        newPassword.length < 6
      ) {
        return res.status(400).json({
          error: 'Enter your username, current password, and a new password of at least 6 characters.'
        });
      }

      let query = supabase
        .from('app_users')
        .select('id,password_hash')
        .limit(1);

      query = byCnic
        ? query.eq('cnic', identifier)
        : query.ilike('username', normalizeUsername(identifier));

      const { data: accounts, error } = await query;

      if (error) throw error;

      if (accounts?.length) {
        const account = accounts[0];

        if (!await verifyPassword(
          currentPassword,
          account.password_hash
        )) {
          return res.status(401).json({
            error: 'Your current password is incorrect.'
          });
        }

        const passwordHash = await hashPassword(newPassword);

        const { error: updateError } = await supabase
          .from('app_users')
          .update({ password_hash: passwordHash })
          .eq('id', account.id);

        if (updateError) throw updateError;

        return res.status(200).json({
          ok: true,
          message: 'Password updated.'
        });
      }

      return res.status(404).json({
        error: 'Account not found.'
      });
    }

    // GET SHARED MEDICINE STORE DATA

    if (req.method === 'GET' && !key) {
      const { data, error } = await supabase
        .from('medical_store_state')
        .select('state_key,state_value');

      if (error) throw error;

      const state = {};

      for (const row of data || []) {
        if (!DATA_KEYS.has(row.state_key)) continue;

        state[row.state_key] =
          typeof row.state_value === 'string'
            ? row.state_value
            : JSON.stringify(row.state_value);
      }

      return res.status(200).json(state);
    }

    // VALIDATE DATA KEY

    if (!DATA_KEYS.has(key)) {
      return res.status(400).json({
        error: 'Unsupported operation.'
      });
    }

    // SAVE SHARED DATA

    if (req.method === 'PUT') {
      if (typeof req.body?.value !== 'string') {
        return res.status(400).json({
          error: 'Invalid value.'
        });
      }

      let value;

      try {
        value = JSON.parse(req.body.value);
      } catch {
        return res.status(400).json({
          error: 'Invalid JSON.'
        });
      }

      const { data: existing, error: readError } =
        await supabase
          .from('medical_store_state')
          .select('state_key')
          .eq('state_key', key)
          .limit(1);

      if (readError) throw readError;

      let result;

      if (existing?.length) {
        result = await supabase
          .from('medical_store_state')
          .update({ state_value: value })
          .eq('state_key', key);
      } else {
        result = await supabase
          .from('medical_store_state')
          .insert({
            state_key: key,
            state_value: value
          });
      }

      if (result.error) throw result.error;

      return res.status(200).json({
        ok: true
      });
    }

    // DELETE DATA KEY

    if (req.method === 'DELETE') {
      const { error } = await supabase
        .from('medical_store_state')
        .delete()
        .eq('state_key', key);

      if (error) throw error;

      return res.status(200).json({
        ok: true
      });
    }

    res.setHeader('Allow', 'GET, POST, PUT, DELETE');

    return res.status(405).json({
      error: 'Method not allowed.'
    });

  } catch (error) {
    console.error('API error:', error.message);

    return res.status(500).json({
      error: 'The server could not complete the request.'
    });
  }
};
