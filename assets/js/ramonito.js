/**
 * Ramonito Chat Widget Logic
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Le widget Ramonito ne s'affiche que sur l'espace membre (ou si l'utilisateur est connecté)
  const isMemberPage = document.body.dataset.protect !== undefined || window.location.pathname.includes('espace-membre');
  
  if (!isMemberPage) return; // On ne l'affiche que dans les pages membres pour le moment
  
  const member = window.ElRamon && window.ElRamon.Auth ? await window.ElRamon.Auth.getMember() : null;
  if (!member) return;

  // Création du widget HTML (Glassmorphism)
  const safeBananas = Number.isFinite(Number(member.bananas_balance)) ? Number(member.bananas_balance) : 0;
  const widgetHTML = `
    <div id="ramonito-widget" class="ramonito-widget-container">
      <div id="ramonito-chatbox" class="ramonito-chatbox hidden">
        <div class="ramonito-header">
          <div class="ramonito-title">🦜 Ramonito</div>
          <div class="ramonito-balance">
            <span id="ramonito-free-badge" class="badge-free hidden">Gratuit</span>
            <span id="ramonito-bananas-count">🍌 ${safeBananas}</span>
          </div>
          <button id="ramonito-voice" class="ramonito-voice-btn" aria-label="Parler à Ramonito" title="Parler à Ramonito">🎙️</button>
          <button id="ramonito-close" class="ramonito-close-btn" aria-label="Fermer Ramonito">&times;</button>
        </div>
        <div id="ramonito-messages" class="ramonito-messages">
          <div class="message assistant">Salut, moi c’est Ramonito 🦜 Je suis la mascotte du El Ramon Music Club. Tu as 3 questions gratuites, puis tu pourras utiliser tes bananes gagnées dans le jeu pour continuer à discuter avec moi 🍌☀️</div>
        </div>
        <section id="ramonito-voice-panel" class="ramonito-voice-panel hidden" aria-label="Conversation vocale avec Ramonito">
          <div class="ramonito-voice-panel-header">
            <strong>🎙️ Ramonito vocal</strong>
            <button id="ramonito-voice-close" class="ramonito-close-btn" aria-label="Fermer la conversation vocale">&times;</button>
          </div>
          <p>En démarrant, tu autoriseras ElevenLabs à utiliser ton microphone pendant la conversation (5 minutes maximum). Le chat texte reste disponible.</p>
          <button id="ramonito-voice-start" class="ramonito-voice-start-btn">Démarrer la conversation vocale</button>
          <p id="ramonito-voice-status" class="ramonito-voice-status" role="status" aria-live="polite"></p>
          <div id="ramonito-voice-mount" class="ramonito-voice-mount"></div>
        </section>
        <div class="ramonito-input-area">
          <input type="text" id="ramonito-input" placeholder="Pose ta question..." autocomplete="off" aria-label="Question pour Ramonito" maxlength="1000">
          <button id="ramonito-send" title="Envoyer" aria-label="Envoyer la question">💋</button>
        </div>
      </div>
      <button id="ramonito-toggle" class="ramonito-toggle-btn" aria-label="Ouvrir Ramonito">
        🦜
      </button>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', widgetHTML);

  // Styles (Glassmorphism)
  const style = document.createElement('style');
  style.textContent = `
    .ramonito-widget-container {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      font-family: 'Inter', sans-serif;
    }
    .ramonito-toggle-btn {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--turquoise), var(--orange-tropical, #FF8C00));
      border: 3px solid var(--yellow-sun, #FFD700);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      font-size: 1.8rem;
      cursor: grab;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s;
      margin-left: auto;
    }
    .ramonito-toggle-btn:hover {
      transform: scale(1.05);
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
    }
    .ramonito-chatbox {
      width: 320px;
      height: 400px;
      background: rgba(26, 15, 43, 0.95);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(0, 206, 209, 0.25);
      border-radius: 16px;
      margin-bottom: 16px;
      display: flex;
      flex-direction: column;
      box-shadow: 0 15px 50px rgba(0, 0, 0, 0.5);
      overflow: hidden;
      position: relative;
      transform-origin: bottom right;
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    .ramonito-chatbox.hidden {
      opacity: 0;
      transform: scale(0.8);
      pointer-events: none;
    }
    .ramonito-header {
      padding: 12px 16px;
      background: rgba(0, 0, 0, 0.3);
      border-bottom: 1px solid rgba(0, 206, 209, 0.2);
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: grab;
    }
    .ramonito-title {
      font-weight: 700;
      color: #FFF;
      font-size: 1.1rem;
    }
    .ramonito-balance {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .badge-free {
      background: #2ECC71;
      color: #FFF;
      font-size: 0.7rem;
      padding: 2px 6px;
      border-radius: 12px;
      font-weight: 600;
    }
    .badge-free.hidden {
      display: none;
    }
    #ramonito-bananas-count {
      color: var(--yellow-sun, #FFD700);
      font-weight: 700;
      font-size: 0.9rem;
    }
    .ramonito-close-btn {
      background: none;
      border: none;
      color: rgba(255,255,255,0.6);
      font-size: 1.5rem;
      cursor: pointer;
      transition: color 0.2s;
    }
    .ramonito-close-btn:hover {
      color: #FFF;
    }
    .ramonito-voice-btn {
      width: 34px;
      height: 34px;
      border: 1px solid rgba(0, 206, 209, 0.5);
      border-radius: 50%;
      background: rgba(0, 206, 209, 0.12);
      color: #FFF;
      cursor: pointer;
      font-size: 1rem;
      flex: 0 0 auto;
    }
    .ramonito-voice-btn:hover,
    .ramonito-voice-btn:focus-visible {
      background: rgba(0, 206, 209, 0.3);
      outline: 2px solid var(--yellow-sun, #FFD700);
      outline-offset: 2px;
    }
    .ramonito-voice-panel {
      position: absolute;
      inset: 57px 0 0;
      z-index: 5;
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 16px;
      overflow-y: auto;
      background: rgba(20, 12, 35, 0.99);
      color: #FFF;
    }
    .ramonito-voice-panel.hidden {
      display: none;
    }
    .ramonito-voice-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      color: var(--turquoise, #00CED1);
    }
    .ramonito-voice-panel p {
      margin: 0;
      color: rgba(255,255,255,0.78);
      font-size: 0.82rem;
      line-height: 1.45;
    }
    .ramonito-voice-start-btn {
      border: 0;
      border-radius: 10px;
      padding: 11px 14px;
      background: linear-gradient(135deg, var(--turquoise, #00CED1), #FF8C00);
      color: #101426;
      font-weight: 800;
      cursor: pointer;
    }
    .ramonito-voice-start-btn:disabled {
      opacity: 0.55;
      cursor: wait;
    }
    .ramonito-voice-status {
      min-height: 1.2em;
      text-align: center;
    }
    .ramonito-voice-mount {
      width: 100%;
      min-height: 320px;
    }
    .ramonito-voice-mount elevenlabs-convai {
      display: block;
      width: 100%;
      min-height: 320px;
      height: 320px;
    }
    .ramonito-messages {
      flex: 1;
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .ramonito-messages::-webkit-scrollbar {
      width: 6px;
    }
    .ramonito-messages::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 10px;
    }
    .message {
      max-width: 85%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 0.9rem;
      line-height: 1.4;
      animation: message-appear 0.3s ease forwards;
    }
    .message.assistant {
      background: rgba(0, 206, 209, 0.1);
      color: #E8F8F5;
      align-self: flex-start;
      border-bottom-left-radius: 2px;
      border-left: 3px solid var(--turquoise);
    }
    .message.user {
      background: rgba(255, 215, 0, 0.1);
      color: #FFF9C4;
      align-self: flex-end;
      border-bottom-right-radius: 2px;
      border-right: 3px solid var(--yellow-sun);
    }
    .message.error {
      background: rgba(229, 57, 53, 0.2);
      color: #FFCDD2;
      align-self: center;
      text-align: center;
      font-size: 0.85rem;
    }
    .ramonito-play-btn {
      display: block;
      background: var(--yellow-sun, #FFD700);
      color: #0f172a;
      text-align: center;
      padding: 10px;
      border-radius: 12px;
      font-weight: 700;
      text-decoration: none;
      margin-top: 10px;
      box-shadow: 0 4px 15px rgba(255, 215, 0, 0.3);
      transition: transform 0.2s, box-shadow 0.2s;
      align-self: center;
      width: 90%;
    }
    .ramonito-play-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(255, 215, 0, 0.5);
    }
    @keyframes message-appear {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .typing-indicator {
      display: flex;
      gap: 4px;
      padding: 10px 14px;
      background: rgba(0, 206, 209, 0.1);
      border-radius: 12px;
      border-bottom-left-radius: 2px;
      border-left: 3px solid var(--turquoise);
      width: fit-content;
      align-self: flex-start;
      margin-bottom: 10px;
    }
    .typing-dot {
      width: 6px;
      height: 6px;
      background: var(--turquoise);
      border-radius: 50%;
      animation: typing-bounce 1.4s infinite ease-in-out both;
    }
    .typing-dot:nth-child(1) { animation-delay: -0.32s; }
    .typing-dot:nth-child(2) { animation-delay: -0.16s; }
    @keyframes typing-bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1); }
    }
    .ramonito-input-area {
      padding: 12px;
      background: rgba(0, 0, 0, 0.2);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      gap: 10px;
    }
    .ramonito-input-area input {
      flex: 1;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: white;
      border-radius: 20px;
      padding: 10px 15px;
      outline: none;
      transition: border-color 0.2s;
    }
    .ramonito-input-area input:focus {
      border-color: var(--turquoise);
    }
    .ramonito-input-area button {
      background: var(--turquoise);
      color: #0f172a;
      border: none;
      width: 40px;
      height: 40px;
      min-width: 40px;
      border-radius: 50%;
      font-size: 1.25rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s, transform 0.1s;
    }
    .ramonito-input-area button:hover {
      background: var(--yellow-sun, #FFD700);
      transform: scale(1.05);
    }
    .ramonito-input-area button:disabled {
      background: rgba(255, 255, 255, 0.2);
      color: rgba(255, 255, 255, 0.5);
      cursor: not-allowed;
    }
    
    @media (max-width: 480px) {
      .ramonito-chatbox {
        width: calc(100vw - 40px);
        height: 60vh;
      }
    }
    
    .ramonito-product-card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(0, 206, 209, 0.2);
      border-radius: 12px;
      padding: 12px;
      margin-top: 10px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      animation: message-appear 0.3s ease forwards;
    }
    .ramonito-product-img {
      width: 100%;
      height: 100px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    .ramonito-product-title {
      font-weight: 700;
      color: #FFF;
      font-size: 0.88rem;
    }
    .ramonito-product-desc {
      font-size: 0.78rem;
      color: rgba(255, 255, 255, 0.7);
      line-height: 1.3;
    }
    .ramonito-product-disclosure {
      font-size: 0.875rem;
      color: rgba(255, 255, 255, 0.85);
      line-height: 1.2;
      font-style: italic;
    }
    .ramonito-product-btn {
      background: var(--turquoise);
      color: #0f172a;
      border: none;
      border-radius: 20px;
      padding: 6px 12px;
      font-size: 0.8rem;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
      text-decoration: none;
      transition: background 0.2s, transform 0.1s;
    }
    .ramonito-product-btn:hover {
      background: var(--yellow-sun, #FFD700);
      transform: scale(1.02);
    }
    .ramonito-product-btn:disabled {
      background: rgba(255, 255, 255, 0.15);
      color: rgba(255, 255, 255, 0.4);
      cursor: not-allowed;
    }
  `;
  document.head.appendChild(style);

  // Initialisation UI
  const toggleBtn = document.getElementById('ramonito-toggle');
  const closeBtn = document.getElementById('ramonito-close');
  const chatbox = document.getElementById('ramonito-chatbox');
  const messagesEl = document.getElementById('ramonito-messages');
  const inputEl = document.getElementById('ramonito-input');
  const sendBtn = document.getElementById('ramonito-send');
  const freeBadge = document.getElementById('ramonito-free-badge');
  const bananasCount = document.getElementById('ramonito-bananas-count');
  const voiceBtn = document.getElementById('ramonito-voice');
  const voicePanel = document.getElementById('ramonito-voice-panel');
  const voiceCloseBtn = document.getElementById('ramonito-voice-close');
  const voiceStartBtn = document.getElementById('ramonito-voice-start');
  const voiceStatus = document.getElementById('ramonito-voice-status');
  const voiceMount = document.getElementById('ramonito-voice-mount');

  let freeQuestionsUsed = member.free_questions_used || 0;
  let bananas = member.bananas_balance || 0;
  let chatHistory = [];
  let typingIndicator = null;
  let elevenLabsLoader = null;
  let voiceSessionTimer = null;

  function loadElevenLabsWidget() {
    if (customElements.get('elevenlabs-convai')) return Promise.resolve();
    if (elevenLabsLoader) return elevenLabsLoader;

    elevenLabsLoader = new Promise((resolve, reject) => {
      const existing = document.querySelector('script[data-elevenlabs-widget]');
      if (existing) {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', () => reject(new Error('Chargement vocal impossible')), { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed@0.17.1';
      script.async = true;
      script.dataset.elevenlabsWidget = 'true';
      script.addEventListener('load', resolve, { once: true });
      script.addEventListener('error', () => reject(new Error('Chargement vocal impossible')), { once: true });
      document.head.appendChild(script);
    });

    return elevenLabsLoader;
  }

  function closeVoicePanel() {
    if (voiceSessionTimer) {
      clearTimeout(voiceSessionTimer);
      voiceSessionTimer = null;
    }
    voiceMount.replaceChildren();
    voiceStartBtn.hidden = false;
    voiceStartBtn.disabled = false;
    voiceStatus.textContent = '';
    voicePanel.classList.add('hidden');
  }

  async function startVoiceConversation() {
    voiceStartBtn.disabled = true;
    voiceStatus.textContent = 'Préparation de la voix de Ramonito…';

    try {
      const session = await window.ElRamon.Auth.getSession();
      if (!session?.access_token) throw new Error('Ta session a expiré. Reconnecte-toi.');

      const response = await fetch('/elevenlabs-session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.signedUrl) {
        throw new Error(result.error || 'Ramonito vocal est indisponible.');
      }

      await loadElevenLabsWidget();
      const widget = document.createElement('elevenlabs-convai');
      widget.setAttribute('signed-url', result.signedUrl);
      widget.setAttribute('variant', 'full');
      widget.setAttribute('worklet-path-raw-audio-processor', '/assets/vendor/elevenlabs/rawAudioProcessor.js');
      widget.setAttribute('worklet-path-audio-concat-processor', '/assets/vendor/elevenlabs/audioConcatProcessor.js');
      widget.setAttribute('dismissible', 'false');
      widget.setAttribute('action-text', 'Parler à Ramonito');
      widget.setAttribute('start-call-text', 'Démarrer');
      widget.setAttribute('end-call-text', 'Terminer');
      widget.setAttribute('listening-text', 'Ramonito écoute…');
      widget.setAttribute('speaking-text', 'Ramonito parle…');
      widget.setAttribute('avatar-orb-color-1', '#00CED1');
      widget.setAttribute('avatar-orb-color-2', '#FFD700');
      voiceMount.replaceChildren(widget);
      voiceStartBtn.hidden = true;
      voiceStatus.textContent = 'Utilise le bouton du widget pour autoriser le microphone et commencer.';
      voiceSessionTimer = setTimeout(() => {
        closeVoicePanel();
      }, 5 * 60 * 1000);
    } catch (error) {
      voiceStatus.textContent = error.message || 'Ramonito vocal est momentanément indisponible.';
      voiceStartBtn.disabled = false;
    }
  }

  function updateBalanceUI() {
    let freeQuestionsLeft = Math.max(0, 3 - freeQuestionsUsed);
    if (freeQuestionsLeft > 0) {
      freeBadge.classList.remove('hidden');
      freeBadge.textContent = `${freeQuestionsLeft} Gratuit${freeQuestionsLeft > 1 ? 's' : ''}`;
    } else {
      freeBadge.classList.add('hidden');
    }
    bananasCount.textContent = `🍌 ${bananas}`;
    
    // Mettre à jour l'espace membre en background si on est dessus
    const memberBananasEl = document.getElementById('member-bananas');
    if (memberBananasEl) memberBananasEl.textContent = bananas;
  }

  updateBalanceUI();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      chatbox.classList.toggle('hidden');
      if (!chatbox.classList.contains('hidden')) {
        inputEl.focus();
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      closeVoicePanel();
      chatbox.classList.add('hidden');
    });
  }

  if (voiceBtn) {
    voiceBtn.addEventListener('click', () => {
      voicePanel.classList.remove('hidden');
      voiceStartBtn.focus();
    });
  }

  if (voiceCloseBtn) voiceCloseBtn.addEventListener('click', closeVoicePanel);
  if (voiceStartBtn) voiceStartBtn.addEventListener('click', startVoiceConversation);

  function addMessage(text, role) {
    const div = document.createElement('div');
    div.className = `message ${role}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    if (typingIndicator) return;
    typingIndicator = document.createElement('div');
    typingIndicator.className = 'typing-indicator';
    typingIndicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
    messagesEl.appendChild(typingIndicator);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function removeTyping() {
    if (typingIndicator) {
      typingIndicator.remove();
      typingIndicator = null;
    }
  }

  async function handleSend() {
    const text = inputEl.value.trim();
    if (!text) return;

    let freeQuestionsLeft = Math.max(0, 3 - freeQuestionsUsed);
    if (freeQuestionsLeft <= 0 && bananas < 1) {
      addMessage("Ton panier de bananes est vide 🍌 Va jouer au Perroquet Tropical pour en gagner, puis reviens me poser ta question 🦜☀️", 'assistant');
      inputEl.value = '';
      return;
    }

    // Afficher message utilisateur
    addMessage(text, 'user');
    chatHistory.push({ role: 'user', content: text });
    inputEl.value = '';
    
    // Désactiver l'input pendant le chargement
    inputEl.disabled = true;
    sendBtn.disabled = true;
    sendBtn.textContent = '💬';

    showTyping();

    try {
      const { data: sessionData } = await window.supabaseClient.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) {
        throw new Error("Session expirée");
      }
      
      const res = await fetch('/smart-task', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ question: text, history: chatHistory })
      });

      const result = await res.json();
      removeTyping();

      if (res.ok) {
        chatHistory.push({ role: 'assistant', content: result.answer });
        await addAssistantResponse(result);
        freeQuestionsUsed = result.free_questions_used;
        bananas = result.remaining_bananas;
        updateBalanceUI();
      } else {
        addMessage(result.error || result.message || "Erreur de connexion avec mon cerveau tropical !", 'assistant');
      }

    } catch (e) {
      removeTyping();
      addMessage("Erreur réseau, je ne t'ai pas entendu amigo !", 'assistant');
    } finally {
      inputEl.disabled = false;
      sendBtn.disabled = false;
      sendBtn.textContent = '💋';
      inputEl.focus();
    }
  }

  async function addAssistantResponse(result) {
    let text = result.answer;
    const matchedProducts = result.matched_products || [];
    
    // Rechercher les balises [PRODUCT:uuid] de façon ultra-robuste (tolère espaces/retours à la ligne)
    const productTagRegex = /\[PRODUCT:\s*([^\]\s]+)\s*\]/gi;
    const matches = [...text.matchAll(productTagRegex)];
    
    // Nettoyer toutes les balises du texte de réponse
    text = text.replace(productTagRegex, '').trim();
    
    // Afficher la bulle de texte épurée
    addMessage(text, 'assistant');
    
    // Si des produits ont été recommandés et sont présents dans matched_products
    for (const match of matches) {
      const productId = match[1].trim();
      const product = matchedProducts.find(p => p.id === productId);
      if (product) {
        // Créer la carte produit
        const card = document.createElement('div');
        card.className = 'ramonito-product-card';
        
        if (product.image_url) {
          const img = document.createElement('img');
          img.className = 'ramonito-product-img';
          img.src = product.image_url;
          img.alt = product.name;
          card.appendChild(img);
        }
        
        const title = document.createElement('div');
        title.className = 'ramonito-product-title';
        title.textContent = product.name;
        card.appendChild(title);
        
        if (product.description) {
          const desc = document.createElement('div');
          desc.className = 'ramonito-product-desc';
          desc.textContent = product.description;
          card.appendChild(desc);
        }
        
        if (product.disclosure || product.url) {
          const disc = document.createElement('div');
          disc.className = 'ramonito-product-disclosure';
          const amazonProduct = /amazon/i.test(product.merchant || product.disclosure || '') || /^https:\/\/(?:amzn\.to|amzlink\.to|(?:www\.)?amazon\.fr)\//i.test(product.url || '');
          disc.textContent = amazonProduct ? "Publicité — lien rémunéré par Amazon. En tant que Partenaire Amazon, je réalise un bénéfice sur les achats remplissant les conditions requises." : 'Publicité — lien rémunéré par le partenaire concerné.';
          card.appendChild(disc);
        }
        
        const btn = document.createElement('a');
        btn.className = 'ramonito-product-btn';
        btn.style.display = 'block';
        
        if (product.is_premium && product.banana_cost > 0) {
          // Vérifier si déjà débloqué
          let isUnlocked = false;
          try {
            const { data: unlocks, error } = await window.supabaseClient
              .from('affiliate_unlocks')
              .select('id')
              .eq('product_id', product.id)
              .eq('user_id', member.id);
            if (!error && unlocks && unlocks.length > 0) {
              isUnlocked = true;
            }
          } catch (e) {
            console.error("Erreur de vérification des déblocages", e);
          }
          
          if (isUnlocked) {
            setupBuyButton(btn, product.url);
          } else {
            btn.setAttribute('href', '#');
            btn.textContent = `Débloquer pour ${product.banana_cost} bananes 🍌`;
            btn.style.cursor = 'pointer';
            
            const handleUnlock = async (e) => {
              e.preventDefault();
              if (btn.classList.contains('disabled')) return;
              
              if (bananas < product.banana_cost) {
                if (window.ElRamon && window.ElRamon.Toast) {
                  window.ElRamon.Toast.show("Il te manque quelques bananes 🍌 Joue au jeu !", "error");
                } else {
                  alert("Il te manque quelques bananes 🍌");
                }
                return;
              }

              if (!confirm(`Souhaites-tu dépenser ${product.banana_cost} 🍌 pour débloquer le lien exclusif : ${product.name} ?`)) {
                return;
              }

              if (window.ElRamon && window.ElRamon.Toast) {
                window.ElRamon.Toast.show("Déblocage demandé... 🍌", "info");
              }
              
              btn.classList.add('disabled');
              btn.style.pointerEvents = 'none';
              btn.style.background = 'rgba(255,255,255,0.15)';
              btn.style.color = 'rgba(255,255,255,0.4)';
              btn.textContent = 'Déblocage...';
              
              try {
                const { data: sessionData } = await window.supabaseClient.auth.getSession();
                const token = sessionData?.session?.access_token;
                if (!token) {
                  throw new Error("Session expirée. Reconnecte-toi amigo !");
                }

                const unlockResp = await fetch('/unlock-affiliate-product', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                  },
                  body: JSON.stringify({ productId: product.id })
                });
                
                const responseText = await unlockResp.text();
                let unlockResult = {};
                if (responseText) {
                  try {
                    unlockResult = JSON.parse(responseText);
                  } catch (jsonErr) {
                    console.error("Erreur de parsing JSON serveur :", responseText);
                  }
                }
                
                if (unlockResp.ok && unlockResult.success) {
                  if (window.ElRamon && window.ElRamon.Toast) {
                    window.ElRamon.Toast.show("Produit débloqué ! 🍌", "success");
                  }
                  
                  // Déduire localement et mettre à jour l'affichage
                  bananas = unlockResult.bananasBalance !== undefined ? unlockResult.bananasBalance : (bananas - product.banana_cost);
                  updateBalanceUI();
                  
                  // Ajouter un libellé visuel de succès au-dessus du bouton
                  const successDiv = document.createElement('div');
                  successDiv.className = 'ramonito-product-disclosure';
                  successDiv.style.color = '#2ECC71';
                  successDiv.style.fontWeight = '700';
                  successDiv.style.textAlign = 'center';
                  successDiv.style.marginTop = '4px';
                  successDiv.textContent = '✅ Recommandation débloquée !';
                  if (btn.parentNode) {
                    btn.parentNode.insertBefore(successDiv, btn);
                  }

                  // Transformer le bouton vers le lien d'achat
                  setupBuyButton(btn, unlockResult.url);
                } else {
                  const errMsg = unlockResult.error || unlockResult.message || "Impossible de débloquer ce lien pour l'instant 🦜 Réessaie dans un moment.";
                  if (window.ElRamon && window.ElRamon.Toast) {
                    window.ElRamon.Toast.show(errMsg, "error");
                  }
                  addMessage(`🦜 Ramonito : ${errMsg}`, 'assistant');

                  btn.textContent = `Débloquer pour ${product.banana_cost} bananes 🍌`;
                  btn.classList.remove('disabled');
                  btn.style.pointerEvents = 'auto';
                  btn.style.background = 'var(--turquoise)';
                  btn.style.color = '#0f172a';
                }
              } catch (err) {
                console.error("Erreur d'exécution de handleUnlock :", err);
                const errMsg = err.message || "Erreur réseau, impossible de débloquer ce lien.";
                if (window.ElRamon && window.ElRamon.Toast) {
                  window.ElRamon.Toast.show(errMsg, "error");
                }
                addMessage(`🦜 Ramonito : ${errMsg}`, 'assistant');

                btn.textContent = `Débloquer pour ${product.banana_cost} bananes 🍌`;
                btn.classList.remove('disabled');
                btn.style.pointerEvents = 'auto';
                btn.style.background = 'var(--turquoise)';
                btn.style.color = '#0f172a';
              }
            };
            btn.onclick = handleUnlock;
          }
        } else {
          setupBuyButton(btn, product.url);
        }
        
        card.appendChild(btn);
        messagesEl.appendChild(card);
        messagesEl.scrollTop = messagesEl.scrollHeight;
      }
    }
  }

  function setupBuyButton(btnElement, url) {
    btnElement.textContent = 'Voir le produit 🦜';
    btnElement.style.background = 'var(--turquoise)';
    btnElement.style.color = '#0f172a';
    btnElement.style.pointerEvents = 'auto';
    btnElement.setAttribute('href', url);
    btnElement.setAttribute('target', '_blank');
    btnElement.setAttribute('rel', 'noopener sponsored nofollow');
    
    // Remplacer par un clone pour désactiver proprement tout click event d'unlock
    const newBtn = btnElement.cloneNode(true);
    newBtn.onclick = null;
    if (btnElement.parentNode) {
      btnElement.parentNode.replaceChild(newBtn, btnElement);
    }
  }

  // Drag logic
  const container = document.getElementById('ramonito-widget');
  const header = document.querySelector('.ramonito-header');
  
  let isDragging = false;
  let offsetX, offsetY;

  function onDragStart(e) {
    if (e.target === document.getElementById('ramonito-close')) return;
    isDragging = true;
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    const rect = container.getBoundingClientRect();
    offsetX = clientX - rect.left;
    offsetY = clientY - rect.top;
    
    document.addEventListener('mousemove', onDragMove, { passive: false });
    document.addEventListener('mouseup', onDragEnd);
    document.addEventListener('touchmove', onDragMove, { passive: false });
    document.addEventListener('touchend', onDragEnd);
  }

  function onDragMove(e) {
    if (!isDragging) return;
    e.preventDefault();
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    const clientY = e.type.includes('touch') ? e.touches[0].clientY : e.clientY;
    
    const newLeft = clientX - offsetX;
    const newTop = clientY - offsetY;
    
    const maxX = window.innerWidth - container.offsetWidth;
    const maxY = window.innerHeight - container.offsetHeight;
    
    container.style.right = 'auto';
    container.style.bottom = 'auto';
    container.style.left = Math.min(Math.max(0, newLeft), maxX) + 'px';
    container.style.top = Math.min(Math.max(0, newTop), maxY) + 'px';
  }

  function onDragEnd(e) {
    if (!isDragging) return;
    isDragging = false;
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
    document.removeEventListener('touchmove', onDragMove);
    document.removeEventListener('touchend', onDragEnd);
  }

  if (header) {
    header.addEventListener('mousedown', onDragStart);
    header.addEventListener('touchstart', onDragStart, { passive: true });
  }
  if (toggleBtn) {
    toggleBtn.addEventListener('mousedown', onDragStart);
    toggleBtn.addEventListener('touchstart', onDragStart, { passive: true });
  }

  if (sendBtn) {
    sendBtn.addEventListener('click', handleSend);
  }
  if (inputEl) {
    inputEl.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSend();
    });
  }
});
