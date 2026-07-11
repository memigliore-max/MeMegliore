import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { email, goal, strengthLevel } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Since we are running in Vercel, we can try to get the host for the logo URL
    // Alternatively, we fallback to a hardcoded domain if known, but req.headers.host is reliable
    const protocol = req.headers['x-forwarded-proto'] || 'https';
    const host = req.headers.host || 'memigliore.com';
    const logoUrl = `${protocol}://${host}/assets/logo.png`;

    const { data, error } = await resend.emails.send({
      from: 'MeMigliore <federica.memigliore@gmail.com>',
      to: [email],
      subject: '🛡️ Il tuo piano MeMigliore è in fase di elaborazione',
      html: `
        <!DOCTYPE html>
        <html lang="it">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Il tuo piano MeMigliore è in fase di elaborazione</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              background-color: #070708;
              color: #ffffff;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: #121214;
              border: 1px solid #C8A96A;
              border-radius: 8px;
              overflow: hidden;
              margin-top: 40px;
              margin-bottom: 40px;
            }
            .header {
              text-align: center;
              padding: 40px 20px;
              background-color: #070708;
              border-bottom: 1px solid #1e293b;
            }
            .header img {
              max-width: 200px;
              height: auto;
            }
            .content {
              padding: 40px 30px;
              color: #e2e8f0;
              line-height: 1.6;
            }
            h1 {
              color: #C8A96A;
              font-size: 24px;
              margin-bottom: 20px;
              font-weight: 600;
              text-align: center;
            }
            p {
              margin-bottom: 20px;
              font-size: 16px;
            }
            .details-box {
              background-color: #070708;
              border-left: 4px solid #C8A96A;
              padding: 20px;
              margin: 30px 0;
              border-radius: 0 4px 4px 0;
            }
            .details-box p {
              margin: 5px 0;
              font-size: 15px;
            }
            .cta-container {
              text-align: center;
              margin-top: 40px;
              margin-bottom: 20px;
            }
            .cta-button {
              display: inline-block;
              background-color: #C8A96A;
              color: #070708;
              text-decoration: none;
              padding: 15px 30px;
              font-weight: bold;
              border-radius: 4px;
              font-size: 16px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .footer {
              text-align: center;
              padding: 20px;
              background-color: #070708;
              color: #64748b;
              font-size: 12px;
              border-top: 1px solid #1e293b;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <img src="${logoUrl}" alt="MeMigliore Logo">
            </div>
            <div class="content">
              <h1>Il tuo piano è in fase di elaborazione!</h1>
              <p>Ciao,</p>
              <p>Grazie per aver completato il quiz. Stiamo analizzando le tue risposte e il nostro sistema sta costruendo il programma su misura perfetto per te, progettato per farti raggiungere i tuoi obiettivi nel modo più efficace possibile.</p>
              
              <div class="details-box">
                <p><strong>🎯 Obiettivo Principale:</strong> ${goal || 'Non specificato'}</p>
                <p><strong>💪 Livello di Forza:</strong> ${strengthLevel || 'Non specificato'}</p>
              </div>

              <p>Il tuo profilo sta per essere finalizzato. Se non l'hai ancora fatto, puoi completare l'accesso al tuo piano personalizzato tornando alla pagina dei risultati.</p>
              
              <div class="cta-container">
                <a href="${protocol}://${host}/results" class="cta-button">Accedi al Tuo Piano</a>
              </div>
              
              <p>A presto,<br>Il team di <strong>MeMigliore</strong></p>
            </div>
            <div class="footer">
              &copy; ${new Date().getFullYear()} MeMigliore. Tutti i diritti riservati.<br>
              Progettato per calisthenics, fitness personalizzato e nutrizione flessibile di lusso.
            </div>
          </div>
        </body>
        </html>
      `
    });

    if (error) {
      console.error("Resend API Error:", error);
      return res.status(500).json({ message: 'Failed to send email', error });
    }

    return res.status(200).json({ message: 'Email sent successfully', data });
  } catch (error) {
    console.error("Server Error:", error);
    return res.status(500).json({ message: 'Internal Server Error' });
  }
}
