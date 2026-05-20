import { useCallback } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { getCityDisplayName } from '../components/chat/constants.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatDayBlock(day) {
  const slots = ['morning', 'afternoon', 'evening'];
  let html = `<div style="margin-bottom:16px;padding:12px;border-left:3px solid #C9A96E;background:#0D1526;border-radius:8px">`;
  html += `<h3 style="color:#C9A96E;margin:0 0 8px;font-family:Georgia,serif">Day ${day.day} — ${escapeHtml(day.title || '')}</h3>`;
  for (const slot of slots) {
    const block = day[slot];
    if (!block?.activity) continue;
    html += `<p style="margin:4px 0;font-size:13px"><strong style="color:#C9A96E">${escapeHtml(block.time || slot)}</strong> ${escapeHtml(block.activity)}</p>`;
    if (block.description) {
      html += `<p style="margin:0 0 6px;font-size:12px;color:#8B9BB4">${escapeHtml(block.description)}</p>`;
    }
  }
  html += '</div>';
  return html;
}

export function usePDFExport() {
  const buildItineraryHtml = useCallback(({ plan, cityName, messages }) => {
    const city = plan?.city || cityName || 'Uzbekistan';
    const days = plan?.days || plan?.total_days || plan?.itinerary?.length || '—';
    const budget = plan?.budget || '—';
    const travelers = plan?.travelers || 2;
    const dateStr = new Date().toLocaleDateString('uz-UZ');
    const lastAssistant = [...(messages || [])]
      .reverse()
      .find((m) => m.role === 'assistant' && m.content && !m.isError);

    let bodyHtml = '';

    if (plan?.itinerary?.length) {
      bodyHtml = plan.itinerary.map(formatDayBlock).join('');
    } else if (lastAssistant?.content) {
      bodyHtml = `<pre style="white-space:pre-wrap;font-family:Inter,sans-serif;font-size:13px;line-height:1.6;color:#F5F0E8">${escapeHtml(lastAssistant.content)}</pre>`;
    }

    const tips = (plan?.general_tips || []).slice(0, 5);
    const tipsHtml = tips.length
      ? `<div style="margin-top:20px"><h3 style="color:#C9A96E;font-family:Georgia,serif">Cultural Tips</h3>${tips.map((t) => `<p style="font-size:12px;color:#8B9BB4">• ${escapeHtml(typeof t === 'string' ? t : t.tip)}</p>`).join('')}</div>`
      : '';

    return `
      <div style="font-family:Inter,sans-serif;color:#F5F0E8">
        <p style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C9A96E;margin:0">SafarAI</p>
        <h1 style="font-family:Georgia,serif;font-size:28px;color:#F5F0E8;margin:8px 0 4px">${escapeHtml(city)}</h1>
        <p style="font-size:13px;color:#8B9BB4;margin:0 0 16px">${dateStr}</p>
        <hr style="border:none;border-top:2px solid #C9A96E;margin:16px 0" />
        <p style="font-size:13px;color:#8B9BB4;margin-bottom:20px">
          ${days} days · Budget: ${escapeHtml(budget)} · ${travelers} travelers
          ${plan?.estimated_total_cost_usd != null ? ` · Est. $${plan.estimated_total_cost_usd}` : ''}
        </p>
        ${bodyHtml}
        ${tipsHtml}
        <hr style="border:none;border-top:1px solid #1E2D4A;margin:24px 0 12px" />
        <p style="text-align:center;font-size:11px;color:#4A5568">SafarAI — safartrip.uz</p>
      </div>
    `;
  }, []);

  const exportItineraryPDF = useCallback(
    async ({ plan, cityName, messages }) => {
      const element = document.getElementById('itinerary-content');
      if (!element) {
        throw new Error('Itinerary content not ready');
      }

      element.innerHTML = buildItineraryHtml({ plan, cityName, messages });

      const canvas = await html2canvas(element, {
        backgroundColor: '#080E1A',
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 10;
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = margin;

      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - margin * 2;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + margin;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
        heightLeft -= pageHeight - margin * 2;
      }

      const city = (plan?.city || cityName || 'trip').replace(/\s+/g, '_');
      const date = new Date().toISOString().slice(0, 10);
      pdf.save(`SafarAI_${city}_${date}.pdf`);
    },
    [buildItineraryHtml]
  );

  return { exportItineraryPDF, buildItineraryHtml };
}

export { getCityDisplayName };
