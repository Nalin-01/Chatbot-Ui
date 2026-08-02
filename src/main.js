import { 
  createIcons, 
  Search, 
  Home, 
  LayoutGrid, 
  Compass, 
  Clock, 
  Wallet, 
  MessageSquare, 
  ChevronDown, 
  Bot, 
  Zap, 
  Code2, 
  Palette, 
  MoreHorizontal, 
  Trash2, 
  Sparkles, 
  Download, 
  HelpCircle, 
  Paperclip, 
  Globe, 
  Mic, 
  Activity, 
  ArrowUp, 
  PieChart, 
  LineChart, 
  CreditCard, 
  ArrowRight, 
  ArrowLeft, 
  Settings, 
  LogOut, 
  X, 
  Wand2, 
  Image,
  Key,
  Check
} from 'lucide';
import { KineticGridEngine } from './kinetic-grid.js';
import { askGemini, getStoredApiKey, setStoredApiKey } from './gemini-api.js';

// Initialize Lucide icons
function initIcons() {
  createIcons({
    icons: {
      Search,
      Home,
      LayoutGrid,
      Compass,
      Clock,
      Wallet,
      MessageSquare,
      ChevronDown,
      Bot,
      Zap,
      Code2,
      Palette,
      MoreHorizontal,
      Trash2,
      Sparkles,
      Download,
      HelpCircle,
      Paperclip,
      Globe,
      Mic,
      Activity,
      ArrowUp,
      PieChart,
      LineChart,
      CreditCard,
      ArrowRight,
      ArrowLeft,
      Settings,
      LogOut,
      X,
      Wand2,
      Image
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initIcons();

  // Initialize Kinetic Grid Interactive Background
  const canvasEl = document.getElementById('kineticGridCanvas');
  if (canvasEl) {
    new KineticGridEngine(canvasEl, { globalColor: 'default' });
  }

  // Toast Notification Helper
  function showToast(message) {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // --- DROPDOWN CONTROLLERS ---
  const modelSelectorBtn = document.getElementById('modelSelectorBtn');
  const modelDropdown = document.getElementById('modelDropdown');
  const currentModelLabel = document.getElementById('currentModelLabel');

  const moreOptionsBtn = document.getElementById('moreOptionsBtn');
  const moreDropdown = document.getElementById('moreDropdown');

  const profileMenuBtn = document.getElementById('profileMenuBtn');
  const profileDropdown = document.getElementById('profileDropdown');

  function closeAllDropdowns() {
    modelDropdown?.classList.remove('show');
    moreDropdown?.classList.remove('show');
    profileDropdown?.classList.remove('show');
  }

  modelSelectorBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = modelDropdown.classList.contains('show');
    closeAllDropdowns();
    if (!isOpen) modelDropdown.classList.add('show');
  });

  moreOptionsBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = moreDropdown.classList.contains('show');
    closeAllDropdowns();
    if (!isOpen) moreDropdown.classList.add('show');
  });

  profileMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = profileDropdown.classList.contains('show');
    closeAllDropdowns();
    if (!isOpen) profileDropdown.classList.add('show');
  });

  document.addEventListener('click', () => closeAllDropdowns());

  // Model Selection handler
  document.querySelectorAll('.model-dropdown .dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.model-dropdown .dropdown-item').forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const modelName = item.dataset.model;
      if (currentModelLabel) currentModelLabel.textContent = modelName;
      showToast(`Model switched to ${modelName}`);
      closeAllDropdowns();
    });
  });

  // --- CHAT SEARCH FILTER ---
  const chatSearchInput = document.getElementById('chatSearchInput');
  chatSearchInput?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    document.querySelectorAll('.chat-item').forEach(chat => {
      const title = chat.querySelector('.chat-title')?.textContent.toLowerCase() || '';
      if (title.includes(query)) {
        chat.style.display = 'flex';
      } else {
        chat.style.display = 'none';
      }
    });
  });

  // Keyboard shortcut Cmd+K / Ctrl+K
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      chatSearchInput?.focus();
    }
  });

  // --- AMBIENT GLOW TOGGLE ---
  const radialGlow = document.querySelector('.radial-bg-glow');
  const toggleThemeGlow = document.getElementById('toggleThemeGlow');
  let glowEnabled = true;

  toggleThemeGlow?.addEventListener('click', (e) => {
    e.preventDefault();
    glowEnabled = !glowEnabled;
    if (radialGlow) {
      radialGlow.style.opacity = glowEnabled ? '1' : '0';
    }
    showToast(glowEnabled ? 'Ambient radial glow enabled' : 'Ambient radial glow disabled');
    closeAllDropdowns();
  });

  // --- VOICE & WAVEFORM BUTTON INTERACTION ---
  const voiceMicBtn = document.getElementById('voiceMicBtn');
  const audioWaveBtn = document.getElementById('audioWaveBtn');
  let isListening = false;

  voiceMicBtn?.addEventListener('click', () => {
    isListening = !isListening;
    if (isListening) {
      voiceMicBtn.classList.add('active');
      audioWaveBtn.classList.add('active');
      showToast('Listening... Speak now');
    } else {
      voiceMicBtn.classList.remove('active');
      audioWaveBtn.classList.remove('active');
      showToast('Voice input stopped');
    }
  });

  audioWaveBtn?.addEventListener('click', () => {
    audioWaveBtn.classList.toggle('active');
    const active = audioWaveBtn.classList.contains('active');
    showToast(active ? 'Audio spectrum visualizer active' : 'Spectrum paused');
  });

  // --- IMAGE GENERATOR MODAL ---
  const imageModal = document.getElementById('imageModal');
  const pillCreateImage = document.getElementById('pillCreateImage');
  const closeImageModal = document.getElementById('closeImageModal');
  const generateImageBtn = document.getElementById('generateImageBtn');
  const imagePromptInput = document.getElementById('imagePromptInput');
  const imageResultArea = document.getElementById('imageResultArea');

  pillCreateImage?.addEventListener('click', () => {
    imageModal?.classList.remove('hidden');
  });

  closeImageModal?.addEventListener('click', () => {
    imageModal?.classList.add('hidden');
  });

  document.querySelectorAll('.style-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      document.querySelectorAll('.style-tag').forEach(t => t.classList.remove('active'));
      tag.classList.add('active');
    });
  });

  generateImageBtn?.addEventListener('click', () => {
    const prompt = imagePromptInput?.value.trim() || 'Futuristic glowing AI hub with dark purple neon aesthetic';
    imageResultArea.innerHTML = `
      <div class="placeholder-box" style="padding: 20px; text-align: center;">
        <i data-lucide="sparkles" class="big-icon" style="animation: pulseOrb 1s infinite alternate; width:32px; height:32px;"></i>
        <span>Generating AI artwork for "${prompt}"...</span>
      </div>
    `;
    initIcons();

    setTimeout(() => {
      imageResultArea.innerHTML = `
        <div style="position:relative; width:100%; height:100%; display:flex; flex-direction:column; align-items:center;">
          <img src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80" alt="AI Art" style="width:100%; height:220px; object-fit:cover; border-radius:8px;" />
          <div style="margin-top:8px; font-size:0.75rem; color:#8E8E93;">Axora High-Res Render (1024x1024)</div>
        </div>
      `;
    }, 1500);
  });

  // --- SEARCH THE WEB PILL ---
  const pillSearchWeb = document.getElementById('pillSearchWeb');
  const mainChatInput = document.getElementById('mainChatInput');

  pillSearchWeb?.addEventListener('click', () => {
    if (mainChatInput) {
      mainChatInput.value = 'Search web: ' + mainChatInput.value;
      mainChatInput.focus();
    }
    showToast('Web search mode activated');
  });

  // --- CHAT SYSTEM INTERACTION ---
  const heroSection = document.getElementById('heroSection');
  const chatThreadSection = document.getElementById('chatThreadSection');
  const backToHomeBtn = document.getElementById('backToHomeBtn');
  const sendMessageBtn = document.getElementById('sendMessageBtn');
  const chatMessagesContainer = document.getElementById('chatMessagesContainer');
  const activeChatTopic = document.getElementById('activeChatTopic');

  const threadChatInput = document.getElementById('threadChatInput');
  const threadSendBtn = document.getElementById('threadSendBtn');

  function openChatView(topic, userPrompt) {
    heroSection?.classList.add('hidden');
    chatThreadSection?.classList.remove('hidden');
    if (activeChatTopic) activeChatTopic.textContent = topic;

    if (userPrompt) {
      addUserMessage(userPrompt);
      setTimeout(() => {
        addAiMessage(getAIResponseForPrompt(userPrompt));
      }, 700);
    }
  }

  backToHomeBtn?.addEventListener('click', () => {
    chatThreadSection?.classList.add('hidden');
    heroSection?.classList.remove('hidden');
  });

  function addUserMessage(text) {
    const row = document.createElement('div');
    row.className = 'msg-row user';
    row.innerHTML = `
      <div class="msg-avatar">JM</div>
      <div class="msg-bubble">${escapeHtml(text)}</div>
    `;
    chatMessagesContainer?.appendChild(row);
    scrollToBottom();
  }

  function addAiMessage(text) {
    const row = document.createElement('div');
    row.className = 'msg-row ai';
    row.innerHTML = `
      <div class="msg-avatar"><i data-lucide="sparkles"></i></div>
      <div class="msg-bubble">${text}</div>
    `;
    chatMessagesContainer?.appendChild(row);
    initIcons();
    scrollToBottom();
  }

  function scrollToBottom() {
    if (chatMessagesContainer) {
      chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
    }
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function handleSend(inputElement) {
    const text = inputElement?.value.trim();
    if (!text) return;
    inputElement.value = '';

    if (heroSection && !heroSection.classList.contains('hidden')) {
      openChatView(text.length > 30 ? text.substring(0, 30) + '...' : text, text);
    } else {
      addUserMessage(text);
      setTimeout(() => {
        addAiMessage(getAIResponseForPrompt(text));
      }, 700);
    }
  }

  sendMessageBtn?.addEventListener('click', () => handleSend(mainChatInput));
  mainChatInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(mainChatInput);
    }
  });

  threadSendBtn?.addEventListener('click', () => handleSend(threadChatInput));
  threadChatInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(threadChatInput);
    }
  });

  // Feature Cards Click Handler
  document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('click', () => {
      const prompt = card.dataset.prompt;
      const title = card.querySelector('.feature-title')?.textContent || 'Feature Insight';
      openChatView(title, prompt);
    });
  });

  // Chat History Item Click Handler
  document.querySelectorAll('.chat-item').forEach(item => {
    item.addEventListener('click', () => {
      const prompt = item.dataset.prompt;
      const title = item.querySelector('.chat-title')?.textContent || 'Chat History';
      openChatView(title, prompt);
    });
  });

  // Response Generator Mock
  function getAIResponseForPrompt(prompt) {
    const lower = prompt.toLowerCase();
    if (lower.includes('budget')) {
      return `
        <strong>Axora Smart Budget Strategy:</strong><br/>
        Here is a structured financial allocation breakdown tailored to your current lifestyle:<br/><br/>
        • <strong>Essentials (50%):</strong> Housing, Utilities, Groceries<br/>
        • <strong>Financial Goals (20%):</strong> High-yield Savings & Investments<br/>
        • <strong>Flexible Spending (30%):</strong> Dining out, Entertainment & Hobbies<br/><br/>
        <em>Would you like me to connect this with your linked accounts in the Wallet tab?</em>
      `;
    } else if (lower.includes('analytics')) {
      return `
        <strong>Executive Analytics Insights:</strong><br/>
        Based on real-time data processing, key operational metrics show:<br/><br/>
        • <strong>Revenue Velocity:</strong> +18.4% MoM acceleration<br/>
        • <strong>User Retention:</strong> 94.2% cohort retention at 30 days<br/>
        • <strong>Customer Acquisition Cost:</strong> Decreased by 12% via AI-optimized ad placement.<br/><br/>
        I can generate a downloadable PDF report upon request.
      `;
    } else if (lower.includes('spending')) {
      return `
        <strong>Spending Behavior Overview:</strong><br/>
        Your discretionary spending in the last 30 days is 8% lower than your historical average.<br/><br/>
        • Top Category: Software Subscriptions ($142.00)<br/>
        • Recommended Optimization: Consolidate redundant cloud tools to save ~$35/month.
      `;
    } else {
      return `
        I've processed your request regarding <strong>"${escapeHtml(prompt)}"</strong> using the <strong>${currentModelLabel?.textContent || 'AI Assistant'}</strong> engine.<br/><br/>
        Axora is ready to assist you further with code generation, data synthesis, or creative ideation. Let me know if you would like deeper insights or actionable next steps!
      `;
    }
  }

  // Clear Chat Option
  document.getElementById('clearChatBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    if (chatMessagesContainer) chatMessagesContainer.innerHTML = '';
    showToast('Conversation cleared');
    closeAllDropdowns();
  });

  // Attach File Option
  document.getElementById('attachBtn')?.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const preview = document.getElementById('attachmentPreview');
        if (preview) {
          preview.innerHTML = `
            <span class="action-pill compact">
              <i data-lucide="paperclip"></i> ${file.name.substring(0, 15)}...
            </span>
          `;
          initIcons();
        }
        showToast(`Attached file: ${file.name}`);
      }
    };
    input.click();
  });

  showToast('Welcome to Axora AI');
});
