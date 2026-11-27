// Betaalmethodes die geen KvK vereisen. Later kun je hier een provider (bv. Mollie/Stripe) toevoegen.
const eur = n => n.toFixed(2).replace('.', ',');

module.exports = {
  bank: {
    label: 'Bankoverschrijving',
    start: order => ({
      status: 'awaiting_payment',
      message: `Maak €${eur(order.total)} over naar ${process.env.BANK_IBAN || '(IBAN nog niet ingesteld)'} t.n.v. ${process.env.BANK_NAME || '(naam nog niet ingesteld)'} o.v.v. "Bestelling ${order.id}".`
    })
  },
  paypal: {
    label: 'PayPal',
    start: order => ({
      status: 'awaiting_payment',
      message: 'Rond je betaling af via PayPal.',
      url: process.env.PAYPAL_ME ? `https://paypal.me/${process.env.PAYPAL_ME}/${order.total.toFixed(2)}EUR` : null
    })
  }
};
