/**
 * Geração do BR Code (Pix "copia e cola") conforme o padrão EMV® do Banco Central.
 * O texto gerado é colado no aplicativo do banco do cliente — não depende de QR externo.
 */

/** CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF) exigido pelo campo 63 do BR Code. */
function crc16CcittFalse(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Monta um campo TLV de 2 dígitos: tag + tamanho (2 dígitos) + valor. */
function tlv(tag: string, value: string): string {
  if (value.length > 99) {
    throw new Error(`Campo ${tag} excede o tamanho máximo permitido.`);
  }
  return `${tag}${String(value.length).padStart(2, '0')}${value}`;
}

function stripAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Converte uma exibição ("R$ 32,90") em valor Pix ("32.90"). Retorna null se vazio/zero. */
export function parseBrlAmount(display: string): string | null {
  const digits = display.replace(/\D/g, '');
  if (!digits) return null;
  const value = Number(digits) / 100;
  if (!Number.isFinite(value) || value <= 0) return null;
  return value.toFixed(2);
}

export function buildPixCopiaECola(input: {
  /** Chave Pix recebedora (telefone, e-mail, CPF/CNPJ ou chave aleatória). */
  key: string;
  /** Nome do recebedor (usa o nome da empresa cadastrado no painel). */
  receiverName: string;
  /** Cidade do recebedor (obrigatória no padrão EMV). */
  city: string;
  /** Valor já formatado em reais ("R$ 32,90"). Opcional: sem valor o Pix fica em aberto. */
  amountDisplay?: string;
  /** Identificador da transação (protocolo do pedido). */
  txid?: string;
}): string | null {
  const key = input.key.replace(/\s/g, '');
  const receiverName = stripAccents(input.receiverName)
    .replace(/[^\w\s&.-]/g, '')
    .trim()
    .slice(0, 25);
  const city = stripAccents(input.city)
    .replace(/[^\w\s&.-]/g, '')
    .trim()
    .slice(0, 15);

  if (!key || !receiverName || !city) return null;

  const merchantAccount = tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', key);

  let payload =
    tlv('00', '01') + // Payload Format Indicator
    tlv('26', merchantAccount) + // Merchant Account Information (GUI + chave)
    tlv('52', '0000') + // Merchant Category Code
    tlv('53', '986'); // Moeda: BRL

  const amount = input.amountDisplay ? parseBrlAmount(input.amountDisplay) : null;
  if (amount) {
    payload += tlv('54', amount);
  }

  payload +=
    tlv('58', 'BR') + // País
    tlv('59', receiverName) + // Nome do recebedor
    tlv('60', city); // Cidade do recebedor

  const txid =
    (input.txid || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 25) || 'PEDIDO';
  payload += tlv('62', tlv('05', txid)); // Additional Data Field (txid)

  payload += '6304'; // CRC16
  return payload + crc16CcittFalse(payload);
}
