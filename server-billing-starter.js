// Exemple de point d'entrée backend (Node.js / Express) pour vérifier un achat / abonnement
// Ne jamais faire confiance uniquement au navigateur (localStorage) pour valider un paiement réel.

const express = require('express');
const app = express();
app.use(express.json());

app.post('/api/billing/verify-subscription', async (req, res) => {
  const { provider, tokenOrSessionId, userId } = req.body;
  if (!provider || !tokenOrSessionId) {
    return res.status(400).json({ active: false, error: 'Paramètres de paiement manquants' });
  }
  return res.status(501).json({
    active: false,
    message: 'À connecter à vos clés API Stripe et/ou Google Play Developer API'
  });
});

app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  res.status(200).send('OK');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Billing verification server running on port ${PORT}`));
