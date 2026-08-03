
export function gerarUlid() {
    // Timestamp (48 bits)
    const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    let time = Date.now();
    let timestamp = "";

    for (let i = 0; i < 10; i++) {
        timestamp = ENCODING[time % 32] + timestamp;
        time = Math.floor(time / 32);
    }

    // Parte aleatória (80 bits = 16 caracteres)
    let random = "";
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    for (let i = 0; i < 16; i++) {
        random += ENCODING[bytes[i] % 32];
    }

    return timestamp + random;
}
