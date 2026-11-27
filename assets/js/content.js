(function (root) {
  'use strict';
  const C = root.InvitationCore;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function bindings(config) {
    const { groom, bride } = config.couple;
    const main = config.events.find(e => e.enabled && e.id === config.countdownEventId);
    return {
      initials: `${Array.from(groom.nickname)[0] || ''} / ${Array.from(bride.nickname)[0] || ''}`,
      coupleName: `${groom.nickname} & ${bride.nickname}`, groomName: groom.nickname, brideName: bride.nickname,
      groomFullName: groom.fullName || groom.nickname, brideFullName: bride.fullName || bride.nickname,
      groomParents: groom.parents, brideParents: bride.parents,
      mainDate: main ? C.eventDate(main.startAt, config) : 'Tanggal akan dikonfirmasi',
      ...config.text, branding: config.branding.label
    };
  }
  function events(config) {
    return config.events.filter(e => e.enabled).map((e, i) => {
      const maps = C.safeUrl(e.mapsUrl);
      return `<article class="event-card"><p class="event-index">${String(i + 1).padStart(2, '0')} / HARI BAHAGIA</p><h3>${escape(e.title)}</h3><p class="event-date">${escape(C.eventDate(e.startAt, config))}</p><p class="event-time">${escape(C.eventTime(e, config))}</p>${e.venue ? `<p class="venue">${escape(e.venue)}</p>` : ''}${e.address ? `<p class="address">${escape(e.address)}</p>` : ''}${maps ? `<a class="text-link" href="${escape(maps)}" target="_blank" rel="noopener noreferrer">Lihat Lokasi <span aria-hidden="true">↗</span></a>` : ''}</article>`;
    }).join('\n');
  }
  function musicCredit(config) {
    const credit = config.music?.credit;
    if (!config.music?.enabled || !config.music.src || !credit) return '';
    return `<a href="credits.html">Kredit</a>`;
  }
  function musicAttribution(config) {
    const credit = config.music?.credit;
    if (!config.music?.enabled || !config.music.src || !credit) return '';
    const link = (label, url) => C.safeUrl(url) ? `<a href="${escape(C.safeUrl(url))}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>` : escape(label);
    return `<p>${link(credit.title, credit.sourceUrl)}</p><p>${link(credit.artist, credit.artistUrl)}</p><p>Lisensi ${link(credit.license, credit.licenseUrl)}.</p><p>${escape(credit.changes)}</p>`;
  }
  function locations(config) {
    const seen = new Set();
    return config.events.filter(e => e.enabled).map(e => {
      const maps = C.safeUrl(e.mapsUrl);
      const embed = C.safeUrl(e.mapsEmbedUrl);
      if (!maps || !embed || seen.has(embed)) return '';
      const url = new URL(embed);
      if (!['www.google.com', 'maps.google.com'].includes(url.hostname) || !url.pathname.startsWith('/maps') || !(url.pathname.startsWith('/maps/embed') || url.searchParams.get('output') === 'embed')) return '';
      seen.add(embed);
      return `<article class="location-card"><div class="map-frame"><iframe title="Peta lokasi ${escape(e.venue)}" src="${escape(embed)}" width="640" height="360" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><div class="location-details"><h3>${escape(e.venue)}</h3><p>${escape(e.address)}</p><a class="button primary" href="${escape(maps)}" target="_blank" rel="noopener noreferrer">Buka Google Maps <span aria-hidden="true">↗</span></a></div></article>`;
    }).join('\n');
  }
  root.InvitationContent = { escape, bindings, events, musicCredit, musicAttribution, locations };
  if (typeof module !== 'undefined') module.exports = root.InvitationContent;
})(typeof window !== 'undefined' ? window : globalThis);
