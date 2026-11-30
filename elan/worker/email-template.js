/* Élan — modèles d'e-mails transactionnels (HTML responsive + texte brut).
   Aucune donnée de santé n'est incluse : uniquement la commande, la formule,
   la liste des cours et la licence signée en pièce jointe. */

export const CGV_URL = 'https://elan-fr.myshopify.com/pages/conditions-generales-de-vente';

export const CONTACT = Object.freeze({
  name: 'Ilan Ahmed-Ali',
  email: 'iale56173@gmail.com',
  phone: '07 65 87 18 98',
  address: '5 rue de la Porte de Buc',
  city: '78000 Versailles'
});

const GOLD = '#d9b46a';
const INK = '#e8e6e1';
const MUTED = '#9aa0a6';
const PANEL = '#111317';
const LINE = '#2a2d33';
const BG = '#08090b';

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

const FONTS = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&amp;family=Manrope:wght@400;500;600;700&amp;display=swap';
const FONTS_CSS = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Manrope:wght@400;500;600;700&display=swap';

const STYLE = `
  @import url('${FONTS_CSS}');
  body,table,td,a{font-family:Manrope,Arial,Helvetica,sans-serif}
  h1,h2,h3,.brand{font-family:Cinzel,Georgia,serif;letter-spacing:.02em}
  .wrap{max-width:600px;width:100%}
  .pad{padding:34px 30px}
  .brand{font-size:22px;font-weight:700;color:${GOLD}}
  .eyebrow{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:${GOLD};margin:16px 0 8px}
  h1{font-size:27px;line-height:1.25;color:${INK};margin:0 0 14px}
  h2{font-size:17px;color:${GOLD};margin:26px 0 12px}
  p{font-size:14px;line-height:1.65;color:${INK};margin:0 0 12px}
  .muted{color:${MUTED};font-size:12px}
  .card{background:${PANEL};border:1px solid ${LINE};border-radius:12px;padding:18px 20px;margin:18px 0}
  .kv{font-size:13px;color:${INK};padding:6px 0;border-bottom:1px solid ${LINE}}
  .kv:last-child{border-bottom:0}
  .kv b{color:${GOLD};font-weight:600}
  table.courses{width:100%;border-collapse:collapse;margin-top:6px}
  table.courses th{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:${GOLD};text-align:left;padding:8px 6px;border-bottom:1px solid ${LINE}}
  table.courses td{font-size:12px;color:${INK};line-height:1.5;padding:8px 6px;border-bottom:1px solid ${LINE};vertical-align:top}
  table.courses td.domain{color:${MUTED};white-space:nowrap}
  .btn{display:inline-block;background:${GOLD};color:${BG}!important;font-weight:700;font-size:14px;text-decoration:none;padding:14px 26px;border-radius:8px}
  .raw{word-break:break-all;font-size:12px;color:${GOLD}}
  .note{background:rgba(217,180,106,.07);border-left:3px solid ${GOLD};padding:12px 16px;margin:22px 0;border-radius:0 8px 8px 0}
  .footer{border-top:1px solid ${LINE};margin-top:28px;padding-top:18px;color:${MUTED};font-size:11px;line-height:1.6}
  a{color:${GOLD}}
  @media only screen and (max-width:620px){
    .pad{padding:24px 18px}
    h1{font-size:23px}
    table.courses th,table.courses td{font-size:11px;padding:7px 4px}
    table.courses td.domain{white-space:normal}
    .btn{display:block!important;text-align:center}
  }
`;

function layout(title, preheader, bodyHtml) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<link href="${FONTS}" rel="stylesheet">
<style>${STYLE}</style>
</head>
<body style="margin:0;padding:0;background:${BG};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BG};">
<tr><td align="center" style="padding:26px 12px;">
  <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;background:${PANEL};border:1px solid ${LINE};border-radius:14px;">
    <tr><td class="pad">
      <div class="brand">ÉLAN</div>
      ${bodyHtml}
      <div class="footer">
        <div>${esc(CONTACT.name)} · ${esc(CONTACT.email)} · ${esc(CONTACT.phone)}</div>
        <div>${esc(CONTACT.address)}, ${esc(CONTACT.city)}</div>
        <div style="margin-top:8px"><a href="${esc(CGV_URL)}">Conditions générales de vente</a></div>
        <div style="margin-top:8px">Message automatique suite à votre commande. Merci de ne pas répondre directement à cet e-mail.</div>
      </div>
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

function courseRows(courses) {
  return courses.map(course => `<tr>
    <td class="domain">${esc(course.domain)}</td>
    <td><strong style="font-weight:600">${esc(course.title)}</strong></td>
    <td class="domain">${esc(course.level)}</td>
  </tr>`).join('');
}

function recap(rows) {
  return `<table class="card" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows.map(([key, value]) =>
    `<tr><td class="kv"><b>${esc(key)}</b> : ${esc(value)}</td></tr>`).join('')}</table>`;
}

function contactBlock() {
  return `<p class="muted" style="margin-top:22px">
    Une question ? ${esc(CONTACT.name)} — ${esc(CONTACT.email)} — ${esc(CONTACT.phone)} —
    ${esc(CONTACT.address)}, ${esc(CONTACT.city)}.
  </p>`;
}

/** E-mail de confirmation d'achat (formule active). */
export function renderPurchaseEmail(ctx) {
  const {
    planName = '', planFullName = '', courses = [], price = '', date = '',
    orderId = '', orderNumber = '', orderNumberLabel = '', appUrl = '',
    licenseFilename = ''
  } = ctx;
  const subject = `Merci pour votre achat de la formule ${planName}`;
  const bodyHtml = `
    <p class="eyebrow">Commande confirmée</p>
    <h1>Merci pour votre achat !</h1>
    <p>Bonjour,</p>
    <p>Merci d'avoir choisi <strong style="color:${GOLD}">Élan ${esc(planName)}</strong>.
      Votre licence à vie est prête : elle débloque les cours et les fonctions de votre formule dans l'application.</p>
    <h2>Récapitulatif de votre commande</h2>
    ${recap([
      ['Formule', planFullName],
      ['Cours inclus', `${courses.length} cours`],
      ['Prix payé', price],
      ['Date', date],
      ['Numéro de commande', orderNumberLabel || orderNumber]
    ])}
    <h2>Les ${courses.length} cours inclus dans votre formule</h2>
    <table class="courses" role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><th>Domaine</th><th>Cours</th><th>Niveau</th></tr>
      ${courseRows(courses)}
    </table>
    <div class="note">
      <strong style="color:${GOLD}">Activer votre licence :</strong> ouvrez le fichier
      <strong>${esc(licenseFilename)}</strong> joint à cet e-mail, puis dans l'application Élan :
      <strong>Profil → Licence → Importer le fichier</strong>. La vérification se fait hors-ligne.
    </div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${GOLD}" style="border-radius:8px">
      <a class="btn" href="${esc(appUrl)}" style="display:inline-block;background:${GOLD};color:${BG};font-weight:700;font-size:14px;text-decoration:none;padding:14px 26px;border-radius:8px">Accéder à l'application Élan</a>
    </td></tr></table>
    <p class="raw" style="margin-top:10px">${esc(appUrl)}</p>
    <div class="note" style="margin-top:22px">
      <strong style="color:${GOLD}">L'application Élan est gratuite.</strong>
      Aucun abonnement, aucun renouvellement : votre achat est définitif. Vos séances, séries et notes
      restent sur votre appareil — aucune donnée d'entraînement n'est envoyée à un serveur.
    </div>
    ${contactBlock()}
    <p class="muted" style="margin-top:12px"><a href="${esc(CGV_URL)}">Consulter les conditions générales de vente</a></p>`;
  const text = [
    `Bonjour,`,
    ``,
    `Merci pour votre achat de la formule ${planName} (${planFullName}).`,
    `Votre licence à vie est prête et débloque les cours et les fonctions de votre formule dans l'application Élan.`,
    ``,
    `RÉCAPITULATIF DE VOTRE COMMANDE`,
    `- Formule : ${planFullName}`,
    `- Cours inclus : ${courses.length} cours`,
    `- Prix payé : ${price}`,
    `- Date : ${date}`,
    `- Numéro de commande : ${orderNumberLabel || orderNumber}`,
    ``,
    `LES ${courses.length} COURS INCLUS`,
    ...courses.map((c, i) => `${i + 1}. [${c.domain} · ${c.level}] ${c.title}`),
    ``,
    `ACTIVER VOTRE LICENCE`,
    `Ouvrez le fichier ${licenseFilename} joint à cet e-mail, puis dans l'application Élan : Profil → Licence → Importer le fichier.`,
    `La vérification se fait hors-ligne, sans compte en ligne.`,
    ``,
    `Accéder à l'application Élan : ${appUrl}`,
    ``,
    `L'application Élan est gratuite. Aucun abonnement, aucun renouvellement : votre achat est définitif.`,
    `Vos séances, séries et notes restent sur votre appareil : aucune donnée d'entraînement n'est envoyée à un serveur.`,
    ``,
    `Une question ? ${CONTACT.name} — ${CONTACT.email} — ${CONTACT.phone} — ${CONTACT.address}, ${CONTACT.city}`,
    `Conditions générales de vente : ${CGV_URL}`,
    ``,
    `Message automatique suite à votre commande.`
  ].join('\n');
  return { subject, html: layout(subject, `Votre licence ${planName} est prête`, bodyHtml), text };
}

/** E-mail de révocation (annulation / remboursement) avec période de grâce. */
export function renderCancellationEmail(ctx) {
  const {
    planName = '', planFullName = '', graceDate = '', orderId = '',
    licenseFilename = '', appUrl = ''
  } = ctx;
  const subject = `Votre licence Élan ${planName} a été annulée`;
  const bodyHtml = `
    <p class="eyebrow">Annulation de commande</p>
    <h1>Votre licence a été annulée</h1>
    <p>Bonjour,</p>
    <p>La commande <strong>${esc(orderId)}</strong> portant sur la formule
      <strong style="color:${GOLD}">Élan ${esc(planName)}</strong> a été annulée ou remboursée.</p>
    ${recap([
      ['Formule', planFullName],
      ['Numéro de commande', orderId],
      ["Accès conservé jusqu'au", graceDate]
    ])}
    <p>Vous conservez l'accès à votre formule jusqu'au <strong style="color:${GOLD}">${esc(graceDate)}</strong>.
      Passé ce délai, la licence jointe passe automatiquement en formule Départ.</p>
    <p>Pour appliquer ce changement, importez le fichier <strong>${esc(licenseFilename)}</strong> joint
      dans Élan : Profil → Licence → Importer le fichier.</p>
    <div class="note"><strong style="color:${GOLD}">Vos données restent intactes.</strong>
      L'annulation n'efface aucune séance, notes ou mesure enregistrée dans l'application :
      tout reste sur votre appareil.</div>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${GOLD}" style="border-radius:8px">
      <a class="btn" href="${esc(appUrl)}" style="display:inline-block;background:${GOLD};color:${BG};font-weight:700;font-size:14px;text-decoration:none;padding:14px 26px;border-radius:8px">Accéder à l'application Élan</a>
    </td></tr></table>
    <p class="raw" style="margin-top:10px">${esc(appUrl)}</p>
    ${contactBlock()}
    <p class="muted" style="margin-top:12px"><a href="${esc(CGV_URL)}">Consulter les conditions générales de vente</a></p>`;
  const text = [
    `Bonjour,`,
    ``,
    `Votre licence Élan ${planName} a été annulée suite à l'annulation ou au remboursement de la commande ${orderId}.`,
    ``,
    `- Formule : ${planFullName}`,
    `- Numéro de commande : ${orderId}`,
    `- Accès conservé jusqu'au : ${graceDate}`,
    ``,
    `Passé ce délai, la licence passe automatiquement en formule Départ. Importez le fichier ${licenseFilename} joint`,
    `dans Élan : Profil → Licence → Importer le fichier.`,
    ``,
    `Vos données restent intactes : aucune séance ni note n'est effacée de votre appareil.`,
    `Accéder à l'application Élan : ${appUrl}`,
    ``,
    `Une question ? ${CONTACT.name} — ${CONTACT.email} — ${CONTACT.phone} — ${CONTACT.address}, ${CONTACT.city}`,
    `Conditions générales de vente : ${CGV_URL}`,
    ``,
    `Message automatique suite à votre commande.`
  ].join('\n');
  return { subject, html: layout(subject, `Annulation de la commande ${orderId}`, bodyHtml), text };
}
