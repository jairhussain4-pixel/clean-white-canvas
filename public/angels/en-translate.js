(function () {
  "use strict";
  var MAP = [
    ["Tu Sintonización Angélica ha sido iniciada con éxito", "Your Guardian Angel reading is ready"],
    ["Portal abierto por tiempo limitado", "Available for a limited time"],
    ["Escucha lo que tu corazón", "Listen to what your heart"],
    ["ya está gritando", "is already saying"],
    ["Sientes la presencia. Percibes las señales que se repiten. SABES que existe una Fuerza Protectora dormida a tu lado...", "You notice repeating signs. This reading is a quiet invitation to pause and reflect."],
    ["Descubrí un Ruido Vibracional en tu campo que está desviando tu energía hacia la escasez. Tu Ángel de la Guarda ha estado intentando entregarte una bendición durante años, pero choca con el \"ruido\" del día a día.", "Your Guardian Angel reading is ready. Take a quiet moment to continue."],
    ["Lo Que Vas a Recibir Hoy:", "What you receive today:"],
    ["Ritual de Sintonización Angélica (24h)", "Guardian Angel reading session"],
    ["Intervención Espiritual única, enfocada exclusivamente en tu frecuencia. 24 horas de atención dedicada en el altar de oración.", "A personal reading focused on your Guardian Angel Map and the included gifts."],
    ["Tu Mapa del Ángel de la Guarda (+80 páginas)", "Your Guardian Angel Map (80+ pages)"],
    ["El manual definitivo de tu vida, con el Ritual Secreto, tu Señal Maestra, el Código de la Abundancia y las 3 Lecciones de Luz.", "A personal map with your reading, reflection notes, and the included Light Lessons."],
    ["+ 5 Regalos Sagrados GRATIS", "+ 5 included gifts"],
    ["Bonos exclusivos para acelerar tu transformación espiritual", "Included materials for your reading"],
    ["Tus 5 Regalos Sagrados:", "Your 5 included gifts:"],
    ["El Códice de las Oraciones Inquebrantables", "The Unbroken Prayer Codex"],
    ["La secuencia sagrada de comandos que realinea tu frecuencia con la provisión del alto", "A prayer sequence for quiet reflection"],
    ["Audios Frecuenciales de Resonancia Divina", "Resonance audio tracks"],
    ["Frecuencias Hz puras que limpian los residuos de miedo y escasez de tu campo", "Audio tracks for a calm listening session"],
    ["Guía Completa de Angelología Práctica", "Complete Practical Angelology Guide"],
    ["La decodificación total de las Órdenes Celestiales y de los seres de luz", "A guide to the traditional angel orders and light beings"],
    ["El Traductor de Números Divinos", "The Divine Numbers Translator"],
    ["El manual definitivo para interpretar el 11:11, 777 y todos los códigos del cielo", "A guide for reflecting on 11:11, 777, and similar number patterns"],
    ["Guía del Tarot de los Ángeles", "Angel Tarot Guide"],
    ["Tu brújula de precisión para cada decisión importante de tu jornada", "A reflection guide for important decisions"],
    ["Transformaciones Reales:", "Reader notes:"],
    ['"¡Recibí un dinero que estaba trabado en la justicia hace 5 años, de la nada! ¡Es como si finalmente estuviera en la estación correcta!"', '"The reading gave me a quiet moment to pause and look at my next step."'],
    ['"En el segundo día después del Mapa, sentí un impulso de vitalidad. ¡Ese dolor que tenía desapareció!"', '"On the second day with the Map, I sat down with the reading and took notes."'],
    ['"Clara no pudo contener las lágrimas al ver el nombre de su ángel. Por primera vez, entendió los patrones que se repetían."', '"Clara paused when she saw the name of her angel and reread the patterns in the Map."'],
    ["Garantía del Alma Ligera - Riesgo CERO", "7-day refund window"],
    ["Si en 7 días no sientes tu energía desbloqueándose y ese peso saliendo de tus hombros... Si tu Ángel de la Guarda no se manifiesta a través de insights claros, sueños reveladores o sincronicidades... ", "If you are not satisfied within 7 days, you can request a refund. "],
    ["YO ASUMO EL RIESGO.", "You can ask for a refund."],
    ["Recibes el 100% de tu dinero de vuelta. Sin preguntas.", "Refund requests are handled by support."],
    ["Pago único · Convertido a tu moneda local", "One-time payment · Converted to your local currency"],
    ["97% DE DESCUENTO", "Limited offer"],
    ["Menos que un cafecito al día para activar tu protección divina", "One-time payment for your Guardian Angel Map"],
    ["Garantía 7 días", "7-day refund window"],
    ["Pago 100% Seguro", "Secure checkout"],
    ["Entrega en 48h", "Delivery within 48h"],
    ["9 personas", "9 people"],
    ["están disputando los últimos lugares en esta página ahora", "are viewing this page now"],
    ["Estás frente a una encrucijada espiritual", "You can choose how to continue"],
    ["Opción 1: Ignorar el Llamado", "Option 1: Leave the reading"],
    ['Volver a la rutina y seguir viviendo desconectado de tu fuerza protectora. Permitir que el "ruido" y la envidia saboteen tu abundancia, repitiendo los mismos ciclos de deuda y cansancio.', "Return to the daily routine and leave the reading for later."],
    ["Opción 2: Tomar la Mano de Tu Ángel", "Option 2: Continue with the Map"],
    ["Recibir tu Mapa del Ángel de la Guarda, despertar tu Sintonía y liberar el flujo de la verdadera prosperidad. Vivir protegido, en paz y con el dinero fluyendo naturalmente.", "Receive your Guardian Angel Map and continue the reading at your own pace."],
    ["Tu Ángel ya está ahí, a tu lado, en este exacto momento", "Your Guardian Angel reading is ready"],
    ['Está esperando solo un paso consciente tuyo: tu "Sí" para limpiar el canal y permitir que trabaje.', "Continue when you are ready to open the Map."],
    ["Un abrazo lleno de luz,", "With care,"],
    ["© 2025 Mahila Luz | Mapa del Ángel de la Guarda", "© 2025 Guardian Angel Map"],
    ["Mahila Luz", "Guardian Angel Map"],
    ["Este sitio no es parte de Facebook o Facebook Inc. FACEBOOK es una marca comercial de FACEBOOK, Inc.", "This site is not part of Facebook or Facebook Inc. FACEBOOK is a trademark of FACEBOOK, Inc."],
    ["Valor Total de Tu Protección:", "Today's price:"],
    ["lugares disponibles", "places left"],
    ["¿En cuánto tiempo recibo mi Mapa?", "When do I receive my Map?"],
    ["Una vez que tu pago sea confirmado, pido un plazo de hasta 48 horas. Es el tiempo que yo y mi equipo necesitamos para realizar el Ritual de Limpieza inicial y preparar tu Mapa personalizado.", "After payment is confirmed, delivery can take up to 48 hours while your personalized Map is prepared."],
    ["¿Funciona aunque no sea religiosa?", "Can I use this if I am not religious?"],
    ["Sí. Tu Ángel de la Guarda no depende de tu religión para existir — fue asignado a ti el día de tu nacimiento. El método funciona basado en la Ley de la Resonancia Espiritual.", "Yes. The reading is written as spiritual and inspirational material, not as a religious requirement."],
    ["¿Y si lo hago y no siento nada?", "What if I do not feel a change?"],
    ["En 21 años de jornada, nunca vi un caso donde el Ángel quedara en silencio cuando el canal fue limpiado. La respuesta vendrá. Y tienes mi Garantía de 7 días para probar sin riesgo.", "Results are not guaranteed. You can use the 7-day window to review the material."],
    ["QUIERO MI MAPA Y MIS 5 REGALOS", "I WANT MY MAP AND MY 5 GIFTS"],
    ["QUIERO ACTIVAR MI PROTECCIÓN AHORA", "I WANT TO ACTIVATE MY PROTECTION NOW"],
    ["Esta prueba de 30 segundos te revela tu Ángel de la Guarda y te sintoniza con él.", "This 30-second test reveals your Guardian Angel and attunes you to them."],
    ["✦ Prueba gratuita · menos de 1 minuto", "✦ Free test · under 1 minute"],
    ["¿Cuál es tu signo?", "What is your zodiac sign?"],
    ["¿Qué día naciste?", "What day were you born?"],
    ["¿En qué década naciste?", "What decade were you born in?"],
    ["¿En qué año naciste?", "What year were you born?"],
    ["¿Cuál es tu estado civil?", "What is your marital status?"],
    ["¿Cuál es tu mayor desafío en este momento?", "What is your biggest challenge right now?"],
    ["¿Cuál es tu género?", "What is your gender?"],
    ["¿Cuál es tu nombre?", "What is your name?"],
    ["¿Cuál es tu Email?", "What is your email?"],
    ["Tu nombre", "Your name"],
    ["Escribe tu nombre.", "Enter your name."],
    ["Escribe tu Email", "Enter your email"],
    ["Ingresa tu Email", "Enter your email"],
    ["Ver mi lectura →", "See my reading →"],
    ["🔒 Tu lectura es gratuita y tus datos están protegidos.", "🔒 Your reading is free and your data is protected."],
    ["Creando tu lectura...", "Creating your reading..."],
    ["Analizando tu signo y tu fecha de nacimiento", "Analyzing your sign and birth date"],
    ["Conectando con tu Ángel de la Guarda", "Connecting with your Guardian Angel"],
    ["Preparando tu lectura personal", "Preparing your personal reading"],
    ["Estamos preparando la lectura de tu ángel", "We are preparing your angel's reading"],
    ["No cierres esta página. En unos segundos comienza tu lectura.", "Do not close this page. Your reading begins in a few seconds."],
    ["Haz clic para continuar", "Click to continue"],
    ["Quiero descubrir mis fechas", "I want to discover my dates"],
    ["Privacidad Garantizada:", "Privacy Guaranteed:"],
    ["Tus respuestas son 100% anónimas y confidenciales.", "Your answers are 100% anonymous and confidential."],
    ["Más de 50.638 personas ya descubrieron cuál es su ángel a través de esta prueba.", "Over 50,638 people have already discovered their guardian angel through this test."],
    ["← Volver", "← Back"],
    ["< Volver", "< Back"],
    ["Pregunta ", "Question "],
    [" de 8", " of 8"],
    ["Sin sonido", "Muted"],
    ["Activar sonido", "Unmute"],
    ["Silenciar", "Mute"],
    ["Sonido", "Sound"],
    ["COMENZAR", "START"],
    ["Tauro", "Taurus"], ["Géminis", "Gemini"], ["Cáncer", "Cancer"],
    ["Escorpio", "Scorpio"], ["Sagitario", "Sagittarius"], ["Capricornio", "Capricorn"],
    ["Acuario", "Aquarius"], ["Piscis", "Pisces"],
    ["Casado(a)", "Married"], ["En una relación", "In a relationship"],
    ["Comprometido(a)", "Engaged"], ["Soltero(a)", "Single"],
    ["Separado(a)", "Separated"], ["Viudo(a)", "Widowed"],
    ["Vida Amorosa", "Love Life"], ["Finanzas", "Finances"],
    ["Salud", "Health"], ["Felicidad", "Happiness"],
    ["Masculino", "Male"], ["Femenino", "Female"],
    ["Enero", "January"], ["Febrero", "February"], ["Marzo", "March"], ["Abril", "April"],
    ["Mayo", "May"], ["Junio", "June"], ["Julio", "July"], ["Agosto", "August"],
    ["Septiembre", "September"], ["Octubre", "October"], ["Noviembre", "November"], ["Diciembre", "December"],
    ["Escribe tu", "Enter your"], ["correo electrónico", "email address"],
    ["para recibir el resto de tu", "to receive the rest of your"],
    ["lectura personalizada...", "personalized reading..."],
    [", tu lectura dejará de estar disponible pronto.", ", your reading will stop being available soon."],
    ["Esta es tu última oportunidad de ver hasta el final.", "This is your last chance to watch until the end."],
    ["Haz clic en el botón de abajo…", "Click the button below…"],
    ["¿Tu", "Is your"], ["Ángel", "Angel"], ["está tratando de hablarte?", "trying to speak to you?"],
    ["Mapa del Ángel de la Guarda", "Guardian Angel Map"],
    ["Pago único", "One-time payment"],
    ["Comprar ahora", "Buy Now"],
    ["Términos", "Terms"],
    ["Privacidad", "Privacy"],
    ["Soporte", "Support"],
    ["Atención:", "Note:"],
    ["Valor:", "Value:"],
    ["seg", "sec"],
    ["Solo ", "Only "]
  ];

  function translateStr(s) {
    if (!s || typeof s !== "string") return s;
    var out = s;
    for (var i = 0; i < MAP.length; i++) {
      if (out.indexOf(MAP[i][0]) !== -1) {
        out = out.split(MAP[i][0]).join(MAP[i][1]);
      }
    }
    return out;
  }

  function walk(root) {
    if (!root) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = tw.nextNode())) {
      var v = node.nodeValue;
      var nv = translateStr(v);
      if (nv !== v) node.nodeValue = nv;
    }
    if (root.querySelectorAll) {
      var inputs = root.querySelectorAll("input[placeholder], textarea[placeholder]");
      for (var j = 0; j < inputs.length; j++) {
        var ph = inputs[j].getAttribute("placeholder");
        var nph = translateStr(ph);
        if (nph !== ph) inputs[j].setAttribute("placeholder", nph);
      }
    }
  }

  function fixBrdPrice() {
    if (window.location.pathname.indexOf("/brd") < 0) return;
    var amount = document.querySelector(".price-amount");
    if (amount && String(amount.textContent || "").trim() === "19") {
      amount.textContent = "29";
    }
  }

  function start() {
    walk(document.body);
    fixBrdPrice();
    var obs = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === "characterData" && m.target) {
          var nv = translateStr(m.target.nodeValue);
          if (nv !== m.target.nodeValue) m.target.nodeValue = nv;
        } else if (m.addedNodes && m.addedNodes.length) {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var n = m.addedNodes[j];
            if (n.nodeType === 3) {
              var tv = translateStr(n.nodeValue);
              if (tv !== n.nodeValue) n.nodeValue = tv;
            } else if (n.nodeType === 1) {
              walk(n);
            }
          }
        }
      }
      fixBrdPrice();
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
