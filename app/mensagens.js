export const HOUR = 36e5;

// Meia-noite no horário do aparelho de quem abre a página.
export const start = new Date(2026, 11, 29, 15);
export const end = new Date(2027, 0, 1);
export const total = Math.round((end - start) / HOUR);

const lines = [
  'Newt, olha o relógio! O tempo está acabando.',
  'Mais uma hora foi embora, Newt. Corre!',
  'Tique-taque, Newt. O ano está fugindo.',
  'Newt, o ponteiro não espera ninguém!',
  'Ei, Newt! Piscou, passou uma hora.',
  'Newt, minhas orelhas já ouvem 2027 chegando.',
  'Sem moleza, Newt: 2026 está nas últimas.',
  'Newt, dei corda no relógio e ele só anda para a frente!',
  'Ainda dá tempo, Newt. Mas é cada vez menos!',
  'Newt, estou apontando para o relógio por um motivo.',
];

const special = {
  1: 'ÚLTIMA HORA, Newt! Agora é sério!',
  2: 'Só mais duas horas, Newt! Cadê a sua taça?',
  3: 'Três horas, Newt! Já escolheu a roupa?',
  6: 'Seis horas, Newt! Meu bigode está tremendo.',
  12: 'Meio dia de ano, Newt. Só isso!',
  24: 'Newt, este é o último dia do ano!',
  48: 'Dois dias, Newt. Nem um minuto a mais!',
};

const done = 'Newt, o tempo acabou. É oficial: você é gay';

export function message(h) {
  if (h <= 0) return done;
  return special[h] || lines[(total - h + lines.length * 9) % lines.length];
}

export function popupNote(h) {
  if (h <= 0) return 'O tempo de 2026 acabou.';
  const onTheHour = (end - Date.now()) % HOUR > HOUR - 6e4;
  if (h === total || onTheHour) {
    return `${h === 1 ? 'Falta 1 hora' : `Faltam ${h} horas`} para 1º de janeiro.`;
  }
  return h === 1
    ? 'Falta 1 hora ou menos para 1º de janeiro.'
    : `Menos de ${h} horas para 1º de janeiro.`;
}
