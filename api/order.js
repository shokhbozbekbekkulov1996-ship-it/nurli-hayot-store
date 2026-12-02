export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.BOT_TOKEN;
  const chatId = process.env.ADMIN_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ error: "Telegram bot is not configured yet." });
  }

  try {
    const { language, customerName, customerPhone, deliveryAddress, items, total } = req.body || {};
    if (!customerName || !customerPhone || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Please complete all order fields." });
    }

    const ru = language === "ru";
    const lines = items.map((item, i) =>
      `${i + 1}. ${item.name} × ${item.quantity} — ${Number(item.lineTotal).toLocaleString("ru-RU")} so'm`
    );
    const message = [
      ru ? "🛍 НОВЫЙ ЗАКАЗ — NURLI HAYOT" : "🛍 YANGI BUYURTMA — NURLI HAYOT",
      "",
      ...lines,
      "",
      `${ru ? "Итого" : "Jami"}: ${Number(total).toLocaleString("ru-RU")} so'm`,
      "",
      `${ru ? "Имя" : "Ism"}: ${customerName}`,
      `${ru ? "Телефон" : "Telefon"}: ${customerPhone}`,
      `${ru ? "Адрес доставки" : "Yetkazib berish manzili"}: ${deliveryAddress}`
    ].join("\n");

    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });
    const data = await tg.json();
    if (!tg.ok || !data.ok) {
      return res.status(502).json({ error: "Telegram could not deliver the order." });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: "Unexpected server error." });
  }
}
