// Main process only. Bind ciphertext to its purpose and reject plaintext backends.
function nativeVault(storage,platform) {
  const linux=platform==='linux';
  async function access(operation) {
    try {
      if (linux) {
        if (!storage.isEncryptionAvailable() ||
            !['gnome_libsecret','kwallet','kwallet5','kwallet6'].includes(storage.getSelectedStorageBackend())) throw Error();
      } else if (!['win32','darwin'].includes(platform) || !await storage.isAsyncEncryptionAvailable()) throw Error();
      return await operation();
    } catch { throw Error('O cofre nativo está indisponível ou o registro não corresponde à seleção.'); }
  }
  return {
    seal:(binding,value)=>access(async()=>{
      const plain=JSON.stringify({binding,value});
      const bytes=linux?storage.encryptString(plain):await storage.encryptStringAsync(plain);
      if (!Buffer.isBuffer(bytes)||!bytes.length||bytes.includes(plain)) throw Error();
      return bytes.toString('base64');
    }),
    open:(binding,secret)=>access(async()=>{
      const bytes=Buffer.from(secret,'base64');
      const plain=linux?storage.decryptString(bytes):(await storage.decryptStringAsync(bytes)).result;
      const record=JSON.parse(plain);
      if(record.binding!==binding)throw Error();
      return record.value;
    })
  };
}
module.exports={nativeVault};
