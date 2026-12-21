const toHex = byte => (`0${byte.toString(16)}`).slice(-2);

export const v4 = () => {
  const bytes = new Uint8Array(16);
  const cryptoObj = typeof crypto !== 'undefined' ? crypto : window.crypto;
  cryptoObj.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.prototype.map.call(bytes, toHex).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

export default { v4 };
