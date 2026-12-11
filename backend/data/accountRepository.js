import { randomInt } from "node:crypto";
import pool from "../database/connection.js";

function mapAccount(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    passengerId: row.passenger_id,
    title: row.title,
    Gender: row.gender,
    firstName: row.first_name,
    lastName: row.last_name,
    DateOfBirth: row.formatted_date_of_birth,
    Nationality: row.nationality,
    email: row.email,
    phone: row.phone,
    passwordHash: row.password_hash,
    acceptedTerms: row.accepted_terms,
    coinBalance: row.coin_balance,
    createdAt: row.created_at
  };
}

const accountColumns = `
  *, TO_CHAR(date_of_birth, 'DD/MM/YYYY') AS formatted_date_of_birth `;

export async function findAccountById(accountId) {
  const result = await pool.query( `SELECT ${accountColumns} FROM accounts WHERE id = $1`, [accountId] );
  return mapAccount(result.rows[0]);
}

export async function findAccountByEmail(email) {
  const result = await pool.query( `SELECT ${accountColumns} FROM accounts WHERE LOWER(email) = LOWER($1)`, [email] );
  return mapAccount(result.rows[0]);
}

export async function findAccountByPassengerId(passengerId) {
  const result = await pool.query( `SELECT ${accountColumns} FROM accounts WHERE passenger_id = $1`, [passengerId.toUpperCase()] );
  return mapAccount(result.rows[0]);
}

export async function createAccount(accountData) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const passengerId = `PAX-${randomInt(100000, 1000000)}`;

    try {
      const result = await pool.query( `INSERT INTO accounts ( passenger_id, title, gender, first_name, last_name, date_of_birth, nationality, email, phone, password_hash, accepted_terms )
        VALUES ( $1, $2, $3, $4, $5, TO_DATE($6, 'DD/MM/YYYY'), $7, $8, $9, $10, TRUE )
        RETURNING ${accountColumns}`,
        [
          passengerId,
          accountData.title,
          accountData.Gender,
          accountData.firstName,
          accountData.lastName,
          accountData.DateOfBirth,
          accountData.Nationality,
          accountData.email.trim().toLowerCase(),
          accountData.phone,
          accountData.passwordHash
        ]
      );
      return mapAccount(result.rows[0]);

    } catch (error) {
      if (error.code === "23505") {
        if (error.constraint === "accounts_email_unique") {
          return null;
        }

        if (error.constraint === "accounts_passenger_id_key") {
          continue;
        }
      }

      throw error;
    }
  }

  throw new Error("Unable to generate a unique Passenger ID.");
}

export async function updateAccountPassword( accountId, passwordHash ) {
  await pool.query( `UPDATE accounts SET password_hash = $1 WHERE id = $2`, [passwordHash, accountId] );
}

export async function updateAccountCoins( accountId, redeemedCoins, earnedCoins, database = pool ) {
  const result = await database.query(
    `UPDATE accounts
     SET coin_balance = coin_balance - $2 + $3
     WHERE id = $1
       AND coin_balance >= $2
     RETURNING coin_balance`,
    [accountId, redeemedCoins, earnedCoins]
  );

  return result.rows[0]?.coin_balance ?? null;
}