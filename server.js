import express from 'express';
import yahooFinance from 'yahoo-finance2';
import cors from 'cors';
import path from 'path';
import XLSX from 'xlsx';

const app = express();
app.use(cors());
app.use(express.json());

// Bypass para evitar que Yahoo detecte el bot
yahooFinance.setOptions({
    chartOptions: {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
});

app.get('/api/merval', async (req, res) => {
  const { ticker, tickerUsd } = req.query;
  try {
    const chartArs = await yahooFinance.chart(ticker, { period1: '2010-01-01', interval: '1d' });
    const lastQuote = chartArs.quotes[chartArs.quotes.length - 1];
    
    const priceArs = lastQuote.close;
    const athArs = Math.max(...chartArs.quotes.filter(q => q.high !== null).map(q => q.high));

    let priceUsd = null;
    let athUsd = null;

    if (tickerUsd && tickerUsd !== "undefined") {
      try {
        const chartUsd = await yahooFinance.chart(tickerUsd, { period1: '2010-01-01', interval: '1d' });
        const lastUsd = chartUsd.quotes[chartUsd.quotes.length - 1];
        priceUsd = lastUsd.close;
        athUsd = Math.max(...chartUsd.quotes.filter(q => q.high !== null).map(q => q.high));
      } catch (e) { console.warn(`Sin datos USD para ${ticker}`); }
    }

    res.json({ priceArs, priceUsd, athArs, athUsd });
  } catch (error) {
    console.error(`Error en ${ticker}:`, error.message);
    res.status(404).json({ error: "No data" });
  }
});

app.post('/api/export-excel', (req, res) => {
  const ws = XLSX.utils.json_to_sheet(req.body.data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Panel Data");
  XLSX.writeFile(wb, path.join(process.cwd(), 'Monitor_BYMA.xlsx'));
  res.json({ success: true });
});

app.listen(3000, () => console.log('📡 Server OK en puerto 3000'));