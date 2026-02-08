function ipToInt(ip){
  const parts = String(ip).trim().split(".");
  if (parts.length !== 4) return null;

  const nums = parts.map(n => Number(n));
  if (nums.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return null;

  return (((nums[0] << 24) >>> 0) | (nums[1] << 16) | (nums[2] << 8) | nums[3]) >>> 0;
}

function intToIp(int){
  return [
    (int >>> 24) & 255,
    (int >>> 16) & 255,
    (int >>> 8) & 255,
    int & 255
  ].join(".");
}

function toBinary32(int){
  return (int >>> 0).toString(2).padStart(32, "0").match(/.{1,8}/g).join(".");
}

function detectarClase(ipStr){
  const primerOcteto = Number(String(ipStr).split(".")[0]);
  if (primerOcteto <= 127) return "A";
  if (primerOcteto <= 191) return "B";
  if (primerOcteto <= 223) return "C";
  if (primerOcteto <= 239) return "D (Multicast)";
  return "E (Reservada)";
}

function esPrivada(ipStr){
  const p = String(ipStr).split(".").map(Number);
  if (p[0] === 10) return true;
  if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return true;
  if (p[0] === 192 && p[1] === 168) return true;
  return false;
}

function maskToPrefix(maskInt){
  let seenZero = false;
  let ones = 0;

  for (let i = 31; i >= 0; i--){
    const bit = (maskInt >>> i) & 1;
    if (bit === 1){
      if (seenZero) return null;
      ones++;
    }else{
      seenZero = true;
    }
  }
  return ones;
}

document.getElementById("calcular").addEventListener("click", () => {
  const ip = document.getElementById("ip").value.trim();
  const mask = document.getElementById("mask").value.trim();

  const errorEl = document.getElementById("error");
  const resEl = document.getElementById("resultado");

  errorEl.textContent = "";
  resEl.innerHTML = "";

  const ipInt = ipToInt(ip);
  if (ipInt === null){
    errorEl.textContent = "IP inválida. Ejemplo: 192.168.1.10";
    return;
  }

  const maskInt = ipToInt(mask);
  if (maskInt === null){
    errorEl.textContent = "Máscara inválida. Ejemplo: 255.255.255.0";
    return;
  }

  const prefix = maskToPrefix(maskInt);
  if (prefix === null){
    errorEl.textContent = "La máscara no es válida (debe ser continua).";
    return;
  }

  const networkInt = (ipInt & maskInt) >>> 0;
  const broadcastInt = (networkInt | ((~maskInt) >>> 0)) >>> 0;

  const resultado = `
    <b>Clase:</b> ${detectarClase(ip)}<br>
    <b>Tipo de red:</b> ${esPrivada(ip) ? "Privada (RFC1918)" : "Pública"}<br>
    <b>Prefijo:</b> /${prefix}<br>
    <b>Máscara:</b> ${intToIp(maskInt)}<br><br>

    <b>Red (AND):</b> ${intToIp(networkInt)}<br>
    <b>Broadcast:</b> ${intToIp(broadcastInt)}<br><br>

    <b>Operación AND en binario:</b>
    <pre>
IP:     ${toBinary32(ipInt)}
MÁSCARA:${toBinary32(maskInt)}
RESULTADOS: ${toBinary32(networkInt)}
    </pre>
  `;

  resEl.innerHTML = resultado;
});
