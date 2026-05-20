function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTimeBlock(label, block) {
  if (!block) return '';
  const b = typeof block === 'string' ? { activity: block, description: block } : block;
  return `
    <div class="time-block">
      <h4>${escapeHtml(label)} <span class="time">${escapeHtml(b.time || '')}</span></h4>
      <p class="activity"><strong>${escapeHtml(b.activity || '')}</strong></p>
      <p class="desc">${escapeHtml(b.description || '')}</p>
      <p class="meta">
        ${b.duration ? `<span>⏱ ${escapeHtml(b.duration)}</span>` : ''}
        ${b.price_usd != null ? `<span>💵 $${escapeHtml(b.price_usd)}</span>` : ''}
        ${b.rating ? `<span>★ ${escapeHtml(b.rating)}</span>` : ''}
      </p>
      ${b.tips ? `<p class="tips"><em>${escapeHtml(b.tips)}</em></p>` : ''}
    </div>
  `;
}

function collectHotels(itinerary) {
  const seen = new Set();
  const hotels = [];
  for (const day of itinerary || []) {
    const h = day.hotel;
    if (!h) continue;
    const name = typeof h === 'string' ? h : h.name;
    if (name && !seen.has(name)) {
      seen.add(name);
      hotels.push(typeof h === 'string' ? { name: h } : h);
    }
  }
  return hotels;
}

function collectRestaurants(itinerary) {
  const seen = new Set();
  const restaurants = [];
  for (const day of itinerary || []) {
    for (const r of day.restaurants || []) {
      const name = typeof r === 'string' ? r : r.name;
      if (name && !seen.has(name)) {
        seen.add(name);
        restaurants.push(typeof r === 'string' ? { name: r } : r);
      }
    }
  }
  return restaurants;
}

/**
 * @param {object} plan — full plan from POST /api/plan or stored plan
 */
export function buildPlanHtml(plan) {
  const city = plan.city || plan.destination || 'Travel';
  const days = plan.days || plan.total_days || plan.itinerary?.length || '—';
  const budget = plan.budget || '—';
  const generatedAt = plan.generated_at
    ? new Date(plan.generated_at).toLocaleDateString('en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-GB');

  const itinerary = plan.itinerary || plan.days || [];
  const generalTips = plan.general_tips || plan.tips || [];
  const estimatedTotal =
    plan.estimated_total_cost_usd ?? plan.estimatedBudget ?? plan.estimated_cost ?? '—';
  const transportTips = plan.transport_tips || '';

  const daySections = itinerary
    .map((day) => {
      const dayNum = day.day ?? '';
      const title = day.title || `Day ${dayNum}`;
      return `
        <section class="day-card">
          <h2>Day ${escapeHtml(dayNum)} — ${escapeHtml(title)}</h2>
          ${renderTimeBlock('Morning', day.morning)}
          ${renderTimeBlock('Afternoon', day.afternoon)}
          ${renderTimeBlock('Evening', day.evening)}
          ${
            day.hotel
              ? `<div class="inline-hotel"><strong>🏨 Hotel:</strong> ${
                  typeof day.hotel === 'string'
                    ? escapeHtml(day.hotel)
                    : escapeHtml(day.hotel.name)
                }</div>`
              : ''
          }
        </section>
      `;
    })
    .join('');

  const hotels = collectHotels(itinerary);
  const hotelSection =
    hotels.length > 0
      ? `
    <section class="section">
      <h2>Hotels</h2>
      <table>
        <thead><tr><th>Name</th><th>Rating</th><th>Price/night</th><th>Description</th></tr></thead>
        <tbody>
          ${hotels
            .map(
              (h) => `
            <tr>
              <td>${escapeHtml(h.name)}</td>
              <td>${escapeHtml(h.rating ?? h.stars ?? '—')}</td>
              <td>${h.price_usd_per_night != null ? `$${escapeHtml(h.price_usd_per_night)}` : escapeHtml(h.price_range || '—')}</td>
              <td>${escapeHtml(h.description || '')}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>`
      : '';

  const restaurants = collectRestaurants(itinerary);
  const restaurantSection =
    restaurants.length > 0
      ? `
    <section class="section">
      <h2>Restaurants</h2>
      <table>
        <thead><tr><th>Name</th><th>Cuisine</th><th>Rating</th><th>Price</th></tr></thead>
        <tbody>
          ${restaurants
            .map(
              (r) => `
            <tr>
              <td>${escapeHtml(r.name)}</td>
              <td>${escapeHtml(r.cuisine || '—')}</td>
              <td>${escapeHtml(r.rating ?? '—')}</td>
              <td>${r.price_usd != null ? `$${escapeHtml(r.price_usd)}` : '—'}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </section>`
      : '';

  const tipsSection =
    generalTips.length > 0
      ? `
    <section class="section">
      <h2>Cultural Tips</h2>
      <ul class="tips-list">
        ${generalTips.map((t) => `<li>${escapeHtml(typeof t === 'string' ? t : t.tip)}</li>`).join('')}
      </ul>
    </section>`
      : '';

  const costRows = itinerary
    .map((day) => {
      const morning = typeof day.morning === 'object' ? day.morning?.price_usd : 0;
      const afternoon = typeof day.afternoon === 'object' ? day.afternoon?.price_usd : 0;
      const evening = typeof day.evening === 'object' ? day.evening?.price_usd : 0;
      const hotel =
        typeof day.hotel === 'object' ? day.hotel?.price_usd_per_night : 0;
      const dayTotal =
        (Number(morning) || 0) +
        (Number(afternoon) || 0) +
        (Number(evening) || 0) +
        (Number(hotel) || 0);
      return `
        <tr>
          <td>Day ${escapeHtml(day.day)}</td>
          <td>$${morning || 0}</td>
          <td>$${afternoon || 0}</td>
          <td>$${evening || 0}</td>
          <td>$${hotel || 0}</td>
          <td><strong>$${dayTotal}</strong></td>
        </tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Travel Plan — ${escapeHtml(city)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Helvetica, Arial, sans-serif;
      color: #1e293b;
      line-height: 1.5;
      padding: 40px;
      font-size: 11pt;
    }
    .header {
      border-bottom: 3px solid #0284c7;
      padding-bottom: 20px;
      margin-bottom: 28px;
    }
    .header h1 { font-size: 28pt; color: #0369a1; margin-bottom: 8px; }
    .header .meta { color: #64748b; font-size: 10pt; }
    .header .meta span { margin-right: 20px; }
    .day-card {
      background: #f8fafc;
      border-left: 4px solid #0284c7;
      padding: 16px 20px;
      margin-bottom: 20px;
      page-break-inside: avoid;
    }
    .day-card h2 { font-size: 14pt; color: #0369a1; margin-bottom: 12px; }
    .time-block { margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0; }
    .time-block:last-child { border-bottom: none; }
    .time-block h4 { font-size: 11pt; color: #475569; margin-bottom: 4px; }
    .time-block .time { font-weight: normal; color: #94a3b8; font-size: 9pt; }
    .time-block .activity { font-size: 11pt; margin: 4px 0; }
    .time-block .desc { color: #475569; font-size: 10pt; }
    .time-block .meta { font-size: 9pt; color: #64748b; margin-top: 4px; }
    .time-block .meta span { margin-right: 12px; }
    .time-block .tips { font-size: 9pt; color: #0369a1; margin-top: 4px; }
    .inline-hotel { margin-top: 10px; font-size: 10pt; }
    .section { margin-top: 28px; page-break-inside: avoid; }
    .section h2 { font-size: 16pt; color: #0369a1; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; margin-bottom: 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 10pt; }
    th, td { border: 1px solid #e2e8f0; padding: 8px 10px; text-align: left; }
    th { background: #0284c7; color: white; }
    tr:nth-child(even) { background: #f1f5f9; }
    .tips-list { padding-left: 20px; }
    .tips-list li { margin-bottom: 6px; }
    .total-row { background: #e0f2fe !important; font-weight: bold; }
    .transport { background: #fffbeb; border: 1px solid #fcd34d; padding: 12px; border-radius: 6px; margin-top: 16px; font-size: 10pt; }
    .footer { margin-top: 40px; text-align: center; color: #94a3b8; font-size: 9pt; }
  </style>
</head>
<body>
  <header class="header">
    <h1>${escapeHtml(city)}</h1>
    <div class="meta">
      <span><strong>${escapeHtml(days)} days</strong></span>
      <span>Budget: <strong>${escapeHtml(budget)}</strong></span>
      <span>Generated: ${escapeHtml(generatedAt)}</span>
    </div>
  </header>

  <main>
    <h2 style="font-size:16pt;color:#0369a1;margin-bottom:16px;">Daily Itinerary</h2>
    ${daySections || '<p>No itinerary available.</p>'}

    ${hotelSection}
    ${restaurantSection}
    ${tipsSection}

    <section class="section">
      <h2>Estimated Costs</h2>
      <table>
        <thead>
          <tr>
            <th>Day</th>
            <th>Morning</th>
            <th>Afternoon</th>
            <th>Evening</th>
            <th>Hotel</th>
            <th>Day Total</th>
          </tr>
        </thead>
        <tbody>
          ${costRows}
          <tr class="total-row">
            <td colspan="5">Estimated total (USD)</td>
            <td><strong>$${escapeHtml(estimatedTotal)}</strong></td>
          </tr>
        </tbody>
      </table>
    </section>

    ${
      transportTips
        ? `<div class="transport"><strong>Transport tips:</strong> ${escapeHtml(transportTips)}</div>`
        : ''
    }
  </main>

  <footer class="footer">
    AI Travel Planner — Powered by AlemLLM, RAGFlow &amp; Langflow
  </footer>
</body>
</html>`;
}

export function buildPdfFilename(plan) {
  const city = (plan.city || plan.destination || 'trip')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
  const days = plan.days || plan.itinerary?.length || 0;
  return `travel-plan-${city}-${days}days.pdf`;
}
