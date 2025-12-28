import express from 'express';
import yahooFinance from 'yahoo-finance2';
import cors from 'cors';

const app = express();
app.use(cors());

app.get('/api/merval', async (req, res) => {
  const { ticker, tickerUsd } = req.query;
  
  try {
    // 1. Datos de precios y volumen
    const quote = await yahooFinance.quote(ticker);
    
    // 2. Historia para ATH y Gráfico
    const historyData = await yahooFinance.chart(ticker, { period1: '1900-01-01', interval: '1mo' });
    
    // Filtrar nulos y calcular ATH real
    const validQuotes = historyData.quotes.filter(q => q.high !== null);
    const athArs = Math.max(...validQuotes.map(q => q.high));

    let priceUsd = null;
    let athUsd = null;

    if (tickerUsd && tickerUsd !== "undefined") {
      try {
        const qUsd = await yahooFinance.quote(tickerUsd);
        const hUsd = await yahooFinance.chart(tickerUsd, { period1: '1900-01-01', interval: '1mo' });
        priceUsd = qUsd.regularMarketPrice;
        athUsd = Math.max(...hUsd.quotes.filter(q => q.high !== null).map(q => q.high));
      } catch (e) {
        console.log(`⚠️ Sin ADR para ${ticker}`);
      }
    }

    console.log(`✅ Datos enviados para ${ticker}`);
    
    res.json({
      priceArs: quote.regularMarketPrice || 0,
      priceUsd: priceUsd,
      athArs: athArs || 0,
      athUsd: athUsd,
      volume: quote.regularMarketVolume || 0,
      history: validQuotes.slice(-24).map(q => ({
        date: q.date.toISOString().split('T')[0],
        price: q.close
      }))
    });

  } catch (error) {
    console.error(`❌ Error en ${ticker}:`, error.message);
    res.status(500).json({ error: "Error al obtener datos de Yahoo" });
  }
});

app.listen(3000, () => {
  console.log('------------------------------------');
  console.log('🚀 BACKEND CORRIENDO EN PUERTO 3000');
  console.log('------------------------------------');
});