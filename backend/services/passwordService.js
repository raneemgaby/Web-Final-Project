import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

const SCRYPT_OPTIONS = { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }; //Settings controlling computational and memory costs

export async function hashPassword(password) { //Generates a salt and hashes a password before storage
    const salt = randomBytes(16).toString("hex");
    const derivedKey = await scryptAsync( password, salt, KEY_LENGTH, SCRYPT_OPTIONS );
    const hash = derivedKey.toString("hex");
    return `${salt}:${hash}`;
}

export async function verifyPassword(password, storedPassword) { //Checks whether an entered password matches the stored password hash
    if (typeof storedPassword !== "string") {
        return false;
    }

    const [salt, hash] = storedPassword.split(":");

    if ( !/^[a-f0-9]{32}$/.test(salt || "") || !/^[a-f0-9]{128}$/.test(hash || "") ) {
        return false;
    }
    const storedHash = Buffer.from(hash, "hex");
    const derivedKey = await scryptAsync( password, salt, KEY_LENGTH, SCRYPT_OPTIONS );
    return timingSafeEqual(storedHash, derivedKey);
}