import { money, when } from './format';

// Shrinks text to fit the available width; as a last resort it ends with "…".
function fitText(g, text, maxWidth, startSize, weight) {
  for (let size = startSize; size >= 18; size -= 2) {
    g.font = `${weight} ${size}px sans-serif`;
    if (g.measureText(text).width <= maxWidth) return text;
  }
  let cut = text;
  while (cut.length > 1 && g.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

// Draws the ticket on a canvas and saves it as a PNG file.
export function downloadTicket({ id, eventName, venue, dateTime, tickets, totalPrice }) {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 340;
  const g = canvas.getContext('2d');

  g.fillStyle = '#0b1f4b';
  g.fillRect(0, 0, 900, 340);
  g.fillStyle = '#ff8a3d';
  g.fillRect(0, 0, 16, 340);
  g.fillStyle = '#2f6bff';
  g.fillRect(660, 0, 240, 340);

  g.fillStyle = '#ffffff';
  g.fillText(fitText(g, eventName, 590, 34, 'bold'), 48, 80);

  const rows = [['VENUE', venue], ['DATE', when(dateTime)], ['TICKETS', String(tickets)]];
  rows.forEach(([label, value], index) => {
    g.fillStyle = '#c9c2ff';
    g.font = '14px sans-serif';
    g.fillText(label, 48, 130 + index * 62);
    g.fillStyle = '#ffffff';
    g.fillText(fitText(g, value, 590, 22, 'normal'), 48, 156 + index * 62);
  });

  g.fillStyle = '#ffffff';
  g.font = '14px sans-serif';
  g.fillText('TOTAL PAID', 690, 130);
  g.font = 'bold 36px sans-serif';
  g.fillText(money(totalPrice), 690, 176);
  g.font = '14px sans-serif';
  g.fillText('BOOKING REF', 690, 250);
  g.font = 'bold 20px monospace';
  g.fillText(id.slice(0, 8).toUpperCase(), 690, 280);

  canvas.toBlob((blob) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `ticket-${id.slice(0, 8)}.png`;
    link.click();
    URL.revokeObjectURL(link.href);
  });
}
