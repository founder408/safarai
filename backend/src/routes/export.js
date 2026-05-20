import { Router } from 'express';
import htmlPdf from 'html-pdf-node';

const router = Router();

const PDF_TRANSLATIONS = {
  en: {
    days: 'days',
    day: 'Day',
    travelers: 'travelers',
    night: 'night',
    itinerary: 'Day-by-Day Itinerary',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    dinner: 'Dinner',
    hotels: 'Recommended Hotels',
    restaurants: 'Restaurants & Food',
    mustTry: 'Must try',
    culturalTips: 'Cultural Tips',
    transport: 'Getting Around',
  },
  ru: {
    days: 'дней',
    day: 'День',
    travelers: 'путешественников',
    night: 'ночь',
    itinerary: 'Маршрут по дням',
    morning: 'Утро',
    afternoon: 'День',
    evening: 'Вечер',
    dinner: 'Ужин',
    hotels: 'Рекомендуемые отели',
    restaurants: 'Рестораны и еда',
    mustTry: 'Попробуйте',
    culturalTips: 'Культурные советы',
    transport: 'Транспорт',
  },
};

function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function activityBlock(block, slotLabel, t) {
  if (!block) return '';
  const b = typeof block === 'string' ? { activity: block } : block;
  const tip = b.tip || b.tips;
  const price =
    b.price_usd != null && b.price_usd !== undefined ? ` · $${b.price_usd}` : '';
  const duration = b.duration ? `⏱ ${esc(b.duration)}` : '';

  return `
  <div class="activity">
    <div class="activity-time">${esc(b.time || '')} — ${esc(slotLabel)}</div>
    <div class="activity-name">${esc(b.activity || '')}</div>
    <div class="activity-desc">${esc(b.description || '')}</div>
    <div class="activity-meta">${duration}${price}</div>
    ${tip ? `<div class="tip-box">💡 ${esc(tip)}</div>` : ''}
  </div>`;
}

function normalizePlan(raw) {
  const plan = { ...raw };
  plan.total_days = plan.total_days || plan.days || plan.itinerary?.length || 0;
  plan.travelers = plan.travelers || 2;
  plan.country = plan.country || 'Central Asia';

  if (!plan.cultural_tips?.length && plan.general_tips?.length) {
    plan.cultural_tips = plan.general_tips.map((tip) =>
      typeof tip === 'string' ? { emoji: '💡', tip } : tip
    );
  }

  if (!plan.hotels?.length && plan.itinerary?.length) {
    const map = new Map();
    for (const day of plan.itinerary) {
      const h = day.hotel;
      if (!h) continue;
      const name = typeof h === 'string' ? h : h.name;
      if (name && !map.has(name)) {
        map.set(name, typeof h === 'string' ? { name: h } : h);
      }
    }
    plan.hotels = [...map.values()].map((h) => ({
      name: h.name,
      rating: h.rating ?? h.stars,
      price_per_night_usd: h.price_per_night_usd ?? h.price_usd_per_night,
      amenities: h.amenities,
      distance: h.distance ?? h.distance_to_center,
      description: h.description,
    }));
  }

  if (!plan.restaurants?.length && plan.itinerary?.length) {
    const map = new Map();
    for (const day of plan.itinerary) {
      for (const r of day.restaurants || []) {
        const name = typeof r === 'string' ? r : r.name;
        if (name && !map.has(name)) {
          map.set(name, typeof r === 'string' ? { name: r } : r);
        }
      }
      if (day.dinner?.restaurant) {
        map.set(day.dinner.restaurant, {
          name: day.dinner.restaurant,
          cuisine: day.dinner.cuisine,
          avg_price_usd: day.dinner.avg_price_usd,
          must_try: day.dinner.must_try,
        });
      }
    }
    plan.restaurants = [...map.values()].map((r) => ({
      name: r.name,
      cuisine: r.cuisine,
      avg_price_usd: r.avg_price_usd ?? r.price_usd,
      must_try: r.must_try,
      tip: r.tip,
    }));
  }

  if (!plan.transport && plan.transport_tips) {
    plan.transport = {
      getting_there: plan.transport_tips,
      local_transport: '',
      tips: '',
    };
  }

  return plan;
}

function buildPlanHtml(plan, lang) {
  const t = PDF_TRANSLATIONS[lang] || PDF_TRANSLATIONS.en;
  const p = normalizePlan(plan);

  const itineraryHtml = (p.itinerary || [])
    .map(
      (day) => `
<div class="day-card">
  <div class="day-header">${t.day} ${day.day} — ${esc(day.title || '')}</div>
  ${activityBlock(day.morning, t.morning, t)}
  ${activityBlock(day.afternoon, t.afternoon, t)}
  ${activityBlock(day.evening, t.evening, t)}
  ${
    day.dinner
      ? `
  <div class="activity">
    <div class="activity-time">🍽️ ${t.dinner}</div>
    <div class="activity-name">${esc(day.dinner.restaurant || '')}</div>
    <div class="activity-meta">${esc((day.dinner.must_try || []).join(', '))}${day.dinner.avg_price_usd != null ? ` · ~$${day.dinner.avg_price_usd}` : ''}</div>
  </div>`
      : ''
  }
</div>`
    )
    .join('');

  const hotelsHtml = (p.hotels || [])
    .map(
      (h) => `
<div class="hotel-card">
  <div style="display:flex;justify-content:space-between;align-items:start">
    <div>
      <div class="hotel-name">${esc(h.name)}</div>
      <div class="hotel-meta">⭐ ${esc(h.rating || '4.0')} · 📍 ${esc(h.distance || '')}</div>
      <div class="hotel-meta">${esc((h.amenities || []).join(' · '))}</div>
      <div class="hotel-meta">${esc(h.description || '')}</div>
    </div>
    <div class="hotel-price">$${esc(h.price_per_night_usd || '—')}<span style="font-size:11px;color:#999">/${t.night}</span></div>
  </div>
</div>`
    )
    .join('');

  const restaurantsHtml = (p.restaurants || [])
    .map(
      (r) => `
<div class="restaurant-row">
  <div class="rest-name">${esc(r.name)} <span style="font-size:11px;color:#888">· ${esc(r.cuisine || '')}</span></div>
  <div class="rest-meta">~$${esc(r.avg_price_usd || '—')} · ${t.mustTry}: ${esc((r.must_try || []).join(', '))}</div>
  ${r.tip ? `<div style="font-size:11px;color:#C9A96E">💡 ${esc(r.tip)}</div>` : ''}
</div>`
    )
    .join('');

  const tipsHtml = (p.cultural_tips || [])
    .map(
      (tip) =>
        `<div class="tip-box">${esc(tip.emoji || '💡')} ${esc(typeof tip === 'string' ? tip : tip.tip)}</div>`
    )
    .join('');

  const transportHtml = p.transport
    ? `
<div class="tip-box">🚆 ${esc(p.transport.getting_there || '')}</div>
<div class="tip-box">🚕 ${esc(p.transport.local_transport || '')}</div>
<div class="tip-box">💡 ${esc(p.transport.tips || '')}</div>`
    : '';

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Arial, sans-serif; background: #fff; color: #1a1a2e; padding: 40px; }
  .header { border-bottom: 3px solid #C9A96E; padding-bottom: 20px; margin-bottom: 30px; }
  .city { font-size: 36px; font-weight: bold; color: #1a1a2e; }
  .subtitle { font-size: 14px; color: #666; margin-top: 4px; }
  .stats { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
  .stat { background: #f5f5f5; padding: 8px 16px; border-radius: 20px; font-size: 13px; }
  .section-title { font-size: 20px; font-weight: bold; color: #C9A96E; margin: 24px 0 12px; border-left: 4px solid #C9A96E; padding-left: 12px; }
  .day-card { background: #f9f9f9; border-left: 4px solid #C9A96E; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
  .day-header { font-size: 16px; font-weight: bold; margin-bottom: 12px; color: #1a1a2e; }
  .activity { margin-bottom: 10px; padding-left: 12px; border-left: 2px solid #ddd; }
  .activity-time { font-size: 11px; color: #C9A96E; font-weight: bold; }
  .activity-name { font-size: 14px; font-weight: bold; margin: 2px 0; }
  .activity-desc { font-size: 12px; color: #555; }
  .activity-meta { font-size: 11px; color: #888; margin-top: 2px; }
  .tip-box { background: #fff8e7; border: 1px solid #C9A96E; border-radius: 6px; padding: 8px 12px; margin: 4px 0; font-size: 12px; }
  .hotel-card { border: 1px solid #ddd; border-radius: 8px; padding: 14px; margin-bottom: 12px; }
  .hotel-name { font-size: 15px; font-weight: bold; }
  .hotel-price { font-size: 18px; font-weight: bold; color: #C9A96E; }
  .hotel-meta { font-size: 12px; color: #666; margin-top: 4px; }
  .restaurant-row { padding: 10px 0; border-bottom: 1px solid #eee; }
  .rest-name { font-size: 14px; font-weight: bold; }
  .rest-meta { font-size: 12px; color: #666; }
  .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #ddd; text-align: center; font-size: 11px; color: #aaa; }
</style>
</head>
<body>
<div class="header">
  <div style="font-size:11px;color:#C9A96E;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px">SafarAI — Central Asia Travel Planner</div>
  <div class="city">${esc(p.city || 'Travel Plan')}</div>
  <div class="subtitle">${p.total_days} ${t.days} · ${esc(p.country)}</div>
  <div class="stats">
    <div class="stat">📅 ${p.total_days} ${t.days}</div>
    <div class="stat">💰 Est. $${esc(p.estimated_total_cost_usd ?? '—')}</div>
    <div class="stat">👥 ${p.travelers} ${t.travelers}</div>
    <div class="stat">🏷️ ${esc(p.budget || 'mid')}</div>
  </div>
</div>
${itineraryHtml ? `<div class="section-title">${t.itinerary}</div>${itineraryHtml}` : ''}
${hotelsHtml ? `<div class="section-title">${t.hotels}</div>${hotelsHtml}` : ''}
${restaurantsHtml ? `<div class="section-title">${t.restaurants}</div>${restaurantsHtml}` : ''}
${tipsHtml ? `<div class="section-title">${t.culturalTips}</div>${tipsHtml}` : ''}
${transportHtml ? `<div class="section-title">${t.transport}</div>${transportHtml}` : ''}
<div class="footer">
  <strong>SafarAI</strong> — AI-Powered Travel Planner for Central Asia<br>
  Generated on ${new Date().toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US')} · Powered by AlemLLM · RAGFlow · Langflow
</div>
</body>
</html>`;
}

const PDF_OPTIONS = {
  format: 'A4',
  margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' },
  printBackground: true,
};

router.post('/pdf', async (req, res) => {
  const { plan, lang = 'en' } = req.body;

  if (!plan || typeof plan !== 'object') {
    return res.status(400).json({ error: 'Plan data required' });
  }

  try {
    const html = buildPlanHtml(plan, lang);
    const pdfBuffer = await htmlPdf.generatePdf({ content: html }, PDF_OPTIONS);
    const city = (plan.city || 'trip').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    const days = plan.total_days || plan.days || '';
    const filename = `safarai-${city}-${days}days.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('[Export] PDF error:', err.message);
    res.status(500).json({ error: 'PDF export failed', details: err.message });
  }
});

router.post('/download', async (req, res) => {
  const { plan, format = 'json', lang = 'en' } = req.body;
  if (!plan) return res.status(400).json({ error: 'plan is required' });

  if (format === 'pdf') {
    try {
      const html = buildPlanHtml(plan, lang);
      const pdfBuffer = await htmlPdf.generatePdf({ content: html }, PDF_OPTIONS);
      const city = (plan.city || 'trip').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
      const days = plan.total_days || plan.days || '';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="safarai-${city}-${days}days.pdf"`);
      return res.send(pdfBuffer);
    } catch (err) {
      console.error('[Export] PDF error:', err.message);
      return res.status(500).json({ error: 'PDF export failed', details: err.message });
    }
  }

  res
    .setHeader('Content-Type', 'application/json')
    .setHeader('Content-Disposition', 'attachment; filename="travel-plan.json"')
    .send(JSON.stringify(plan, null, 2));
});

export default router;
